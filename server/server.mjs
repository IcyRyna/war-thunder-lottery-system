import { createReadStream } from "node:fs";
import { mkdir, stat, readFile } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig } from "./config.mjs";
import { AccountStore } from "./lib/account-store.mjs";
import { AnnouncementStore } from "./lib/announcement-store.mjs";
import { PresenceStore } from "./lib/presence-store.mjs";
import { LeaderboardStore } from "./lib/leaderboard-store.mjs";
import { IpGeoStore } from "./lib/ip-geo-store.mjs";
import { ServiceControl, serviceDisabledError } from "./lib/service-control.mjs";
import { SeasonService } from "./lib/season-service.mjs";
import { HttpError, json } from "./lib/http.mjs";
import { createApiHandler } from "./routes.mjs";

const mime = { ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
const controlAssets = new Set(["/reward-thumbnails.js", "/reward-art.js", "/admin.html", "/admin.js", "/admin.css", "/theme.css", "/icons.js", "/assets/fonts/noto-sans-sc-ui.woff2", "/assets/war-thunder-logo.svg", "/sw.js", "/service-status.js"]);
async function serveStatic(req, res, url, config, service, maintenance) {
  if (!["GET", "HEAD"].includes(req.method)) throw new HttpError(405, "Method not allowed", "METHOD_NOT_ALLOWED");
  let requested;
  try { requested = decodeURIComponent(url.pathname); } catch { throw new HttpError(400, "Invalid path", "INVALID_PATH"); }
  if (requested === "/") requested = "/index.html";
  if (requested === "/admin") requested = "/admin.html";
  const root = path.resolve(config.publicDir);
  const file = path.resolve(root, `.${requested}`);
  if (!file.startsWith(`${root}${path.sep}`) || requested.includes("\0") || requested.includes("\\")) throw new HttpError(403, "Forbidden", "FORBIDDEN");
  if (service && !service.isEnabled() && requested === "/index.html") {
    res.writeHead(503, { "Content-Type": "text/html; charset=utf-8", "Content-Length": maintenance.length, "Cache-Control": "no-store", "Retry-After": "60", "X-Silver-Box-Service": "disabled" });
    return res.end(req.method === "HEAD" ? undefined : maintenance);
  }
  // nginx streams public art after the same service gate as direct Node requests.
  if (config.production && req.headers["x-silver-box-sendfile"] === "1" &&
      /^\/assets\/(?:[\w-]+\/)*[\w.-]+\.(?:avif|webp|png|jpe?g|svg|woff2)$/i.test(requested)) {
    if (service && !service.isEnabled() && !controlAssets.has(requested)) throw serviceDisabledError();
    res.writeHead(200, { "X-Accel-Redirect": "/_silver_box_media" + requested.slice(7) });
    return res.end();
  }
  let info;
  try { info = await stat(file); } catch (error) { if (error.code === "ENOENT" || error.code === "ENOTDIR") throw new HttpError(404, "文件不存在", "NOT_FOUND"); throw error; }
  if (!info.isFile()) throw new HttpError(404, "文件不存在", "NOT_FOUND");
  if (service && !service.isEnabled() && !controlAssets.has(requested)) throw serviceDisabledError();
  const ext = path.extname(file).toLowerCase();
  const immutable = config.production && ext !== ".html" && ext !== ".json" && !requested.includes("admin") && !["/sw.js", "/service-status.js"].includes(requested) && url.searchParams.has("v");
  res.writeHead(200, { "Content-Type": mime[ext] || "application/octet-stream", "Content-Length": info.size, "Cache-Control": immutable ? "public, max-age=604800, immutable" : "no-store" });
  if (req.method === "HEAD") return res.end();
  const stream = createReadStream(file); stream.on("error", () => res.destroy()); res.on("close", () => stream.destroy()); stream.pipe(res);
}
export async function createApplication(overrides = {}) {
  const config = loadConfig(overrides);
  if (!config.localOnly) await mkdir(config.sharedDataDir, { recursive: true });
  const service = config.localOnly ? null : await ServiceControl.open(config.sharedDataDir);
  const maintenance = config.localOnly ? null : await readFile(new URL("../public/maintenance.html", import.meta.url));
  const accounts = config.localOnly ? null : new AccountStore(config.sharedDataDir);
  const leaderboard = config.localOnly ? null : await LeaderboardStore.open(accounts.database, config.sharedDataDir);
  const seasons = config.localOnly ? null : new SeasonService(accounts, leaderboard);
  const stores = config.localOnly ? {} : { accounts, service, announcements: new AnnouncementStore(config.sharedDataDir), presence: new PresenceStore(config.onlineTtlMs), leaderboard, seasons, ipGeo: new IpGeoStore(config.sharedDataDir) };
  const handleApi = createApiHandler(config, stores);
  const server = http.createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff"); res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin"); res.setHeader("X-Frame-Options", "SAMEORIGIN");
    try { const url = new URL(req.url || "/", "http://localhost"); if (url.pathname.startsWith("/api/")) return await handleApi(req, res, url); await serveStatic(req, res, url, config, service, maintenance); }
    catch (error) {
      const status = Number.isInteger(error.statusCode) ? error.statusCode : 500;
      if (!res.headersSent) json(res, status, { error: status === 500 ? "服务暂时不可用，请稍后重试" : error.message, code: error.code || (status === 401 ? "AUTH_REQUIRED" : status === 400 ? "INVALID_BODY" : "REQUEST_FAILED") }, error.retryAfter ? { "Retry-After": String(error.retryAfter) } : {});
      else res.destroy();
      if (status >= 500 && !["SERVICE_DISABLED", "ROLLOVER_IN_PROGRESS"].includes(error.code)) console.error(`[server] ${error.message}`);
    }
  });
  server.requestTimeout = 120000; server.headersTimeout = 10000;
  server.on("close", () => {
    const pending = seasons?.whenIdle();
    if (pending) void pending.then(() => accounts.close());
    else accounts?.close();
  });
  return { server, config, stores };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const { server, config, stores } = await createApplication({ root });
  server.listen(config.port, config.host, () => console.log(`silver-box ${config.releaseId} listening on http://${config.host}:${config.port} (${config.localOnly ? "local" : "online"})`));
  for (const signal of ["SIGTERM", "SIGINT"]) process.once(signal, () => {
    server.close(async () => { await stores.seasons?.whenIdle(); process.exit(0); });
    server.closeIdleConnections();
    setTimeout(() => process.exit(1), 5000).unref();
  });
}
