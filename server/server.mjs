import { createReadStream } from "node:fs";
import { access, mkdir, stat } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig } from "./config.mjs";
import { PresenceStore } from "./lib/presence-store.mjs";
import { LeaderboardStore } from "./lib/leaderboard-store.mjs";
import { AccountStore } from "./lib/account-store.mjs";
import { AnnouncementStore } from "./lib/announcement-store.mjs";
import { IpGeoStore } from "./lib/ip-geo-store.mjs";

const config = loadConfig({ root: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..") });
const localOnly = config.localOnly;
if (!localOnly) await mkdir(config.sharedDataDir, { recursive: true });
const presence = localOnly ? null : new PresenceStore(config.sharedDataDir, config.onlineTtlMs);
const leaderboard = localOnly ? null : new LeaderboardStore(config.sharedDataDir);
const accounts = localOnly ? null : new AccountStore(config.sharedDataDir);
const announcements = localOnly ? null : new AnnouncementStore(config.sharedDataDir);
const ipGeo = localOnly ? null : new IpGeoStore(config.sharedDataDir);
const startedAt = Date.now();
const mime = Object.freeze({
  ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml", ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon", ".woff2": "font/woff2", ".ttf": "font/ttf"
});
const rateWindows = new Map();
let activeProfileWrites = 0;

function json(res, status, body, headers = {}) {
  const data = JSON.stringify(body);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Content-Length": Buffer.byteLength(data), ...headers });
  res.end(data);
}

function clientIp(req) {
  const forwarded = String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim();
  return (forwarded || req.socket.remoteAddress || "").slice(0, 64);
}

function adminToken(req) { return String(req.headers["x-admin-token"] ?? ""); }

function cookieValues(req) {
  const source = String(req.headers.cookie ?? "");
  return Object.fromEntries(source.split(";").map((part) => {
    const separator = part.indexOf("=");
    if (separator < 1) return ["", ""];
    const key = part.slice(0, separator).trim();
    try { return [key, decodeURIComponent(part.slice(separator + 1).trim())]; }
    catch { return [key, ""]; }
  }).filter(([key]) => key));
}

function accountSessionPayload(req) {
  const encoded = cookieValues(req).wt_silver_box_session;
  if (!encoded || encoded.length > 1024) return null;
  try {
    const value = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!value || typeof value !== "object") return null;
    return { username: String(value.username ?? ""), token: String(value.token ?? "") };
  } catch {
    return null;
  }
}

function accountHeaderPayload(req) {
  const username = String(req.headers["x-account-username"] ?? "");
  const token = String(req.headers["x-account-token"] ?? "");
  return username && token ? { username, token } : null;
}

function accountSessionCookie(req, account) {
  const payload = Buffer.from(JSON.stringify({ username: account.username, token: account.token }), "utf8").toString("base64url");
  const secure = String(req.headers["x-forwarded-proto"] ?? "").split(",")[0].trim().toLowerCase() === "https" ? "; Secure" : "";
  return `wt_silver_box_session=${payload}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${secure}`;
}

async function authenticatedAccount(req, payload = null) {
  const supplied = payload && typeof payload === "object" ? { username: payload.username, token: payload.token } : null;
  if (supplied?.username && supplied?.token) return accounts.authenticate(supplied);
  const session = accountSessionPayload(req) || accountHeaderPayload(req);
  if (!session) throw Object.assign(new Error("Authentication required"), { statusCode: 401 });
  return accounts.authenticate(session);
}

function limit(req, name, maxRequests, windowMs, identity = clientIp(req)) {
  const now = Date.now();
  const key = `${name}:${String(identity).slice(0, 160)}`;
  const entry = rateWindows.get(key);
  if (!entry || entry.resetAt <= now) {
    rateWindows.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }
  entry.count += 1;
  if (entry.count > maxRequests) throw Object.assign(new Error("Too many requests"), { statusCode: 429 });
}

async function body(req) {
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > config.bodyLimitBytes) throw Object.assign(new Error("Request body too large"), { statusCode: 413 });
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

async function jsonBody(req) {
  const source = await body(req);
  try {
    return JSON.parse(source || "{}");
  } catch {
    throw Object.assign(new Error("Invalid JSON body"), { statusCode: 400 });
  }
}

async function serveStatic(req, res, url) {
  const requested = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname === "/admin" ? "/admin.html" : url.pathname);
  const root = path.resolve(config.publicDir);
  const target = path.resolve(root, `.${requested}`);
  if (target !== root && !target.startsWith(`${root}${path.sep}`)) return json(res, 403, { error: "Forbidden" });
  let file = target;
  try { await stat(file); } catch (error) {
    if (error.code !== "ENOENT") throw error;
    // Asset URLs are concrete files. Returning the application shell here
    // turns a missing image into a misleading HTML 200 response, which hides
    // broken prize mappings from both browsers and release audits.
    if (requested === "/assets" || requested.startsWith("/assets/")) return json(res, 404, { error: "Asset not found" });
    file = path.join(root, "index.html");
  }
  const info = await stat(file);
  if (!info.isFile()) return json(res, 404, { error: "Not found" });
  const ext = path.extname(file).toLowerCase();
  const immutable = /\.(?:js|css|png|jpg|jpeg|svg|webp|avif|woff2?|ttf)$/.test(ext) && url.searchParams.has("v");
  res.writeHead(200, { "Content-Type": mime[ext] ?? "application/octet-stream", "Content-Length": info.size, "Cache-Control": immutable ? "public, max-age=604800, immutable" : "no-store" });
  if (req.method === "HEAD") return res.end();
  createReadStream(file).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
    if (req.method === "GET" && url.pathname === "/api/health") {
      let databaseAvailable = false;
      if (!localOnly) {
        databaseAvailable = true;
        try { await access(config.sharedDataDir); } catch { databaseAvailable = false; }
      }
      const healthy = localOnly || databaseAvailable;
      return json(res, healthy ? 200 : 503, { status: healthy ? "ok" : "degraded", serverTime: new Date().toISOString(), databaseAvailable, localOnly, releaseId: config.releaseId, uptime: Math.floor((Date.now() - startedAt) / 1000) });
    }
    if (localOnly && url.pathname.startsWith("/api/")) return json(res, 404, { error: "Local mode does not expose API routes" });
    if (req.method === "GET" && url.pathname === "/api/presence") return json(res, 200, { online: await presence.count() });
    if (req.method === "GET" && url.pathname === "/api/announcement") return json(res, 200, await announcements.current());
    if (req.method === "POST" && url.pathname === "/api/presence") {
      limit(req, "presence", 30, 60_000);
      const payload = JSON.parse(await body(req) || "{}");
      return json(res, 200, { online: await presence.heartbeat(String(payload.sessionId ?? "")) });
    }
    if (req.method === "POST" && url.pathname === "/api/account/register") {
      limit(req, "register", 6, 15 * 60_000);
      const created = await accounts.register(JSON.parse(await body(req) || "{}"));
      return json(res, 201, created, { "Set-Cookie": accountSessionCookie(req, created) });
    }
    if (req.method === "POST" && url.pathname === "/api/account/login") {
      limit(req, "login", 20, 5 * 60_000);
      const loggedIn = await accounts.login(JSON.parse(await body(req) || "{}"));
      return json(res, 200, loggedIn, { "Set-Cookie": accountSessionCookie(req, loggedIn) });
    }
    if (req.method === "GET" && url.pathname === "/api/account/session") {
      const account = await authenticatedAccount(req);
      const session = accountSessionPayload(req);
      const responseHeaders = session ? {} : { "Set-Cookie": accountSessionCookie(req, accountHeaderPayload(req)) };
      return json(res, 200, { username: account.username, cookieSession: Boolean(session) }, responseHeaders);
    }
    if (req.method === "POST" && url.pathname === "/api/account/logout") {
      return json(res, 200, { ok: true }, { "Set-Cookie": "wt_silver_box_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0" });
    }
    if (req.method === "GET" && url.pathname === "/api/saves") {
      const account = await authenticatedAccount(req);
      return json(res, 200, { collection: await accounts.saveCollectionFor(account) });
    }
    if (req.method === "PUT" && url.pathname === "/api/saves") {
      limit(req, "save-write", 24, 60_000);
      if (activeProfileWrites >= config.profileWriteQueueLimit) {
        throw Object.assign(new Error("Save synchronization is busy; retry shortly"), { statusCode: 503 });
      }
      activeProfileWrites += 1;
      try {
        const payload = JSON.parse(await body(req) || "{}");
        const account = await authenticatedAccount(req, payload);
        return json(res, 200, { collection: await accounts.saveCollection(account, payload.collection, clientIp(req)) });
      } finally {
        activeProfileWrites -= 1;
      }
    }
    if (req.method === "GET" && url.pathname === "/api/leaderboard") return json(res, 200, await leaderboard.rankings());
    if (req.method === "POST" && url.pathname === "/api/leaderboard") {
      limit(req, "leaderboard-write", 18, 60_000);
      if (activeProfileWrites >= config.profileWriteQueueLimit) {
        throw Object.assign(new Error("Profile synchronization is busy; retry shortly"), { statusCode: 503 });
      }
      activeProfileWrites += 1;
      try {
        const payload = JSON.parse(await body(req) || "{}");
        const account = await authenticatedAccount(req, payload);
        const profile = await accounts.updateProfile(account, payload.profile, clientIp(req));
        return json(res, 200, await leaderboard.submit({ ...payload, username: profile.username }));
      } finally {
        activeProfileWrites -= 1;
      }
    }
    if (req.method === "POST" && url.pathname === "/api/admin/login") {
      const payload = JSON.parse(await body(req) || "{}");
      return json(res, 200, await accounts.adminLogin(payload.password, { salt: config.adminPasswordSalt, hash: config.adminPasswordHash }));
    }
    if (req.method === "GET" && url.pathname === "/api/admin/users") {
      await accounts.requireAdmin(adminToken(req));
      return json(res, 200, { users: await accounts.adminUsers(ipGeo) });
    }
    if (req.method === "GET" && url.pathname === "/api/admin/users/inventory") {
      await accounts.requireAdmin(adminToken(req));
      return json(res, 200, { user: await accounts.adminUserInventory(url.searchParams.get("key")) });
    }
    if (req.method === "POST" && url.pathname === "/api/admin/users/ban") {
      await accounts.requireAdmin(adminToken(req));
      const payload = JSON.parse(await body(req) || "{}");
      return json(res, 200, await accounts.setBan(String(payload.key ?? ""), Boolean(payload.banned)));
    }
    if (req.method === "GET" && url.pathname === "/api/admin/announcement") {
      await accounts.requireAdmin(adminToken(req));
      return json(res, 200, await announcements.read());
    }
    if (req.method === "POST" && url.pathname === "/api/admin/announcement") {
      await accounts.requireAdmin(adminToken(req));
      return json(res, 200, await announcements.update(JSON.parse(await body(req) || "{}")));
    }
    if (url.pathname.startsWith("/api/")) return json(res, 404, { error: "Not found" });
    if (req.method !== "GET" && req.method !== "HEAD") return json(res, 405, { error: "Method not allowed" });
    return await serveStatic(req, res, url);
  } catch (error) {
    const status = Number.isInteger(error.statusCode) ? error.statusCode : 500;
    if (!res.headersSent) json(res, status, { error: status === 500 ? "Internal server error" : error.message });
    else res.destroy();
    if (status >= 500) console.error(`[server] ${error.stack ?? error}`);
  }
});

server.listen(config.port, config.host, () => console.log(`silver-box ${config.releaseId} listening on ${config.host}:${config.port}`));
function stop(signal) {
  server.close(() => {
    accounts?.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
  console.log(`[server] ${signal}, shutting down`);
}
process.once("SIGTERM", () => stop("SIGTERM"));
process.once("SIGINT", () => stop("SIGINT"));
