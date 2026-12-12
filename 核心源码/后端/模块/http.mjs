import { isIP } from "node:net";

export class HttpError extends Error {
  constructor(statusCode, message, code = "REQUEST_FAILED") { super(message); this.statusCode = statusCode; this.code = code; }
}
export function json(res, status, body, headers = {}) {
  const data = JSON.stringify(body);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Content-Length": Buffer.byteLength(data), ...headers });
  res.end(data);
}
export async function jsonBody(req, maxBytes) {
  if (!String(req.headers["content-type"] || "").toLowerCase().startsWith("application/json")) throw new HttpError(415, "请求需要使用 JSON", "JSON_REQUIRED");
  if (Number(req.headers["content-length"]) > maxBytes) throw new HttpError(413, "请求内容过大", "BODY_TOO_LARGE");
  let length = 0;
  const chunks = [];
  for await (const chunk of req) {
    length += chunk.length;
    if (length > maxBytes) throw new HttpError(413, "请求内容过大", "BODY_TOO_LARGE");
    chunks.push(chunk);
  }
  let value;
  try { value = JSON.parse((chunks.length === 1 ? chunks[0] : Buffer.concat(chunks, length)).toString("utf8")); } catch { throw new HttpError(400, "JSON 格式无效", "INVALID_JSON"); }
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new HttpError(400, "请求内容必须是对象", "INVALID_BODY");
  return value;
}
function normalizedIp(value) { const ip = String(value || "").trim().replace(/^::ffff:/i, ""); return isIP(ip) ? ip : ""; }
export function trustedProxy(req, config) { return config.trustedProxies.includes(normalizedIp(req.socket.remoteAddress)); }
export function clientIp(req, config) {
  const peer = normalizedIp(req.socket.remoteAddress);
  if (!trustedProxy(req, config)) return peer;
  // Start at the nearest proxy; arbitrary user-supplied prefixes are not trusted.
  const chain = String(req.headers["x-forwarded-for"] || "").split(",").map(normalizedIp);
  for (let i = chain.length - 1; i >= 0; i--) { if (!chain[i]) return peer; if (!config.trustedProxies.includes(chain[i])) return chain[i]; }
  return peer;
}
export function sessionPayload(req) {
  const part = String(req.headers.cookie || "").split(";").find((entry) => entry.trim().startsWith("wt_silver_box_session="));
  if (!part || part.length > 1100) return null;
  try {
    const data = JSON.parse(Buffer.from(decodeURIComponent(part.trim().slice("wt_silver_box_session=".length)), "base64url").toString("utf8"));
    if (typeof data.username !== "string" || typeof data.token !== "string" || data.username.length > 24 || data.token.length > 256) return null;
    return { username: data.username, token: data.token };
  } catch { return null; }
}
export function sessionCookie(req, config, account, clear = false) {
  const value = clear ? "" : Buffer.from(JSON.stringify({ username: account.username, token: account.token })).toString("base64url");
  const secure = req.socket.encrypted || (trustedProxy(req, config) && String(req.headers["x-forwarded-proto"]).split(",")[0].trim() === "https");
  return `wt_silver_box_session=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${clear ? 0 : 2592000}${secure ? "; Secure" : ""}`;
}
export function adminSessionToken(req) {
  const part = String(req.headers.cookie || "").split(";").find((entry) => entry.trim().startsWith("wt_silver_box_admin_session="));
  if (!part || part.length > 512) return "";
  try {
    const token = decodeURIComponent(part.trim().slice("wt_silver_box_admin_session=".length));
    return /^[a-zA-Z0-9_-]{16,256}$/.test(token) ? token : "";
  } catch { return ""; }
}
export function adminSessionCookie(req, config, token, clear = false) {
  const value = clear ? "" : encodeURIComponent(String(token || ""));
  const secure = req.socket.encrypted || (trustedProxy(req, config) && String(req.headers["x-forwarded-proto"]).split(",")[0].trim() === "https");
  return `wt_silver_box_admin_session=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${clear ? 0 : 28800}${secure ? "; Secure" : ""}`;
}
export function requireSameOrigin(req) {
  if (!req.headers.origin) return;
  try { if (new URL(req.headers.origin).host === req.headers.host) return; } catch { /* Reject malformed origins. */ }
  throw new HttpError(403, "请从本站提交操作", "ORIGIN_REJECTED");
}
export class RateLimiter {
  constructor(maxEntries = 10000) { this.entries = new Map(); this.maxEntries = maxEntries; this.windows = new Map(); }
  consume(key, maxRequests, windowMs, now = Date.now()) {
    // Fixed-duration windows expire in insertion order.
    for (const [duration, bucket] of this.windows) {
      for (const [name, expiry] of bucket) {
        if (expiry > now) break;
        bucket.delete(name);
        this.entries.delete(name);
      }
      if (!bucket.size) this.windows.delete(duration);
    }
    let entry = this.entries.get(key);
    if (!entry) {
      if (this.entries.size >= this.maxEntries) throw new HttpError(503, "服务繁忙，请稍后重试", "RATE_CAPACITY");
      entry = { count: 0, resetAt: now + windowMs }; this.entries.set(key, entry);
      if (!this.windows.has(windowMs)) this.windows.set(windowMs, new Map());
      this.windows.get(windowMs).set(key, entry.resetAt);
    }
    if (++entry.count > maxRequests) { const error = new HttpError(429, "操作过于频繁，请稍后重试", "RATE_LIMITED"); error.retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000)); throw error; }
  }
}
