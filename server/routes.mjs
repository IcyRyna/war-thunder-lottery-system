import { HttpError, RateLimiter, adminSessionCookie, adminSessionToken, clientIp, json, jsonBody, requireSameOrigin, sessionCookie, sessionPayload } from "./lib/http.mjs";

export function createApiHandler(config, stores) {
  const { accounts, presence, leaderboard, announcements, ipGeo, service, seasons } = stores;
  const playerRoutes = new Set(["GET /api/presence", "POST /api/presence", "GET /api/announcement", "GET /api/seasons", "GET /api/warehouse/archive", "POST /api/account/register", "POST /api/account/login", "GET /api/account/session", "GET /api/saves", "PUT /api/saves", "POST /api/saves/sync", "GET /api/leaderboard", "POST /api/leaderboard"]);
  const databaseWrites = new Set([
    "POST /api/account/register", "POST /api/account/login", "POST /api/account/logout",
    "PUT /api/saves", "POST /api/saves/sync", "POST /api/leaderboard",
    "POST /api/admin/login", "POST /api/admin/logout", "POST /api/admin/users/ban"
  ]);
  const limiter = new RateLimiter();
  const startedAt = Date.now();
  let activeWrites = 0;
  const databaseProbe = accounts?.database.prepare("SELECT 1 FROM account_meta LIMIT 1");
  const limited = (req, name, max, duration, identity = clientIp(req, config)) => limiter.consume(`${name}:${identity}`, max, duration);
  const read = (req) => jsonBody(req, config.bodyLimitBytes);
  const authenticate = async (req) => { const payload = sessionPayload(req); if (!payload) throw new HttpError(401, "请先登录", "AUTH_REQUIRED"); return accounts.authenticate(payload); };
  const admin = (req) => accounts.requireAdmin(String(req.headers["x-admin-token"] || adminSessionToken(req) || ""));
  const isAdminAccount = (account) => Boolean(account && Array.isArray(config.adminUsernames) && config.adminUsernames.includes(account.key));
  const adminEntryFor = async (req, verifiedAccount = null) => {
    const adminCookie = adminSessionToken(req);
    if (adminCookie && await accounts.hasAdminSession(adminCookie)) return "/admin";
    let account = verifiedAccount;
    if (!account && sessionPayload(req)) {
      try { account = await authenticate(req); } catch { account = null; }
    }
    return isAdminAccount(account) ? "/admin" : "";
  };
  const write = async (operation) => {
    if (activeWrites >= config.profileWriteQueueLimit) throw new HttpError(503, "同步繁忙，请稍后重试", "WRITE_CAPACITY");
    activeWrites++; try { return await operation(); } finally { activeWrites--; }
  };
  async function dispatch(req, res, url) {
    const route = `${req.method} ${url.pathname}`;
    const compact = req.headers["x-silver-box-compact"] === "1";
    if (route === "GET /api/health") {
      let databaseAvailable = !config.localOnly;
      if (databaseAvailable) try { databaseProbe.get(); } catch { databaseAvailable = false; }
      const healthy = config.localOnly || databaseAvailable;
      const seasonState = !config.localOnly && seasons ? seasons.state() : { currentSeason: 1, seasons: [{ id: 1, code: "S1", name: "S1 赛季", status: "active", startedAt: null, sealedAt: null }] };
      const adminEntry = !config.localOnly && databaseAvailable ? await adminEntryFor(req) : "";
      const body = { status: healthy ? "ok" : "degraded", localOnly: config.localOnly, databaseAvailable, serviceEnabled: config.localOnly || service.isEnabled(), releaseId: config.releaseId, currentSeason: seasonState.currentSeason, seasons: seasonState.seasons, serverTime: new Date().toISOString(), uptime: Math.floor((Date.now() - startedAt) / 1000) };
      if (!config.localOnly) body.saveSync = 1;
      if (adminEntry) body.adminEntry = adminEntry;
      return json(res, healthy ? 200 : 503, body);
    }
    if (config.localOnly) throw new HttpError(404, "本地模式未启用联网接口", "LOCAL_ONLY");
    if (!["GET", "HEAD"].includes(req.method)) requireSameOrigin(req);
    switch (route) {
      case "GET /api/presence": return json(res, 200, { online: await presence.count() });
      case "POST /api/presence": {
        limited(req, "presence", 30, 60000); const payload = await read(req);
        if (!/^[a-zA-Z0-9_-]{12,96}$/.test(String(payload.sessionId || ""))) throw new HttpError(400, "Invalid session id", "INVALID_SESSION_ID");
        return json(res, 200, { online: await presence.heartbeat(payload.sessionId) });
      }
      case "GET /api/announcement": return json(res, 200, await announcements.current());
      case "GET /api/seasons": return json(res, 200, seasons.state());
      case "POST /api/account/register":
      case "POST /api/account/login": {
        const registration = route.endsWith("register");
        limited(req, registration ? "register" : "login", registration ? 6 : 20, registration ? 900000 : 300000);
        const account = await accounts[registration ? "register" : "login"](await read(req));
        const adminEntry = await adminEntryFor(req, await accounts.authenticate(account).catch(() => null));
        const payload = { username: account.username };
        if (adminEntry) payload.adminEntry = adminEntry;
        return json(res, registration ? 201 : 200, payload, { "Set-Cookie": sessionCookie(req, config, account) });
      }
      case "GET /api/account/session": {
        const account = await authenticate(req);
        const adminEntry = await adminEntryFor(req, account);
        const payload = { username: account.username, cookieSession: true };
        if (adminEntry) payload.adminEntry = adminEntry;
        return json(res, 200, payload);
      }
      case "POST /api/account/logout": {
        await accounts.logout(sessionPayload(req));
        const adminCookie = adminSessionToken(req);
        const adminEntry = adminCookie && await accounts.hasAdminSession(adminCookie) ? "/admin" : "";
        const payload = { ok: true };
        if (adminEntry) payload.adminEntry = adminEntry;
        return json(res, 200, payload, { "Set-Cookie": sessionCookie(req, config, null, true) });
      }
      case "GET /api/saves": {
        const account = await authenticate(req);
        return json(res, 200, await accounts.saveCollectionFor(account), { "X-Silver-Box-Season": String(seasons.state().currentSeason) });
      }
      case "PUT /api/saves": {
        const account = await authenticate(req); limited(req, "saves", 24, 60000, account.key); return write(async () => {
          const payload = await read(req);
          seasons.assertWritableSeason(payload.season);
          const saved = await accounts.saveCollection(account, payload.collection, clientIp(req, config), payload.expectedRevision);
          return json(res, 200, compact ? { revision: saved.revision } : saved, { "X-Silver-Box-Season": String(seasons.state().currentSeason) });
        });
      }
      case "POST /api/saves/sync": {
        const account = await authenticate(req);
        limited(req, "saves", 24, 60000, account.key);
        return write(async () => {
          const payload = await read(req);
          const beforeWrite = () => seasons.assertWritableSeason(payload.season);
          const scoreForWrite = () => {
            try {
              limited(req, "leaderboard", 18, 60000, account.key);
              return leaderboard.validate({ ...payload.score, username: account.username });
            } catch (error) {
              // A rejected score must not block a valid cloud save.
              if (error.statusCode !== 400 && error.code !== "RATE_LIMITED" && error.code !== "RATE_CAPACITY") throw error;
              return null;
            }
          };
          const saved = await accounts.syncCollection(account, payload, {
            ip: clientIp(req, config), beforeWrite, leaderboard, scoreForWrite, excluded: payload.score?.customOddsEnabled === true
          });
          return json(res, 200, saved, { "X-Silver-Box-Season": String(seasons.state().currentSeason) });
        });
      }
      case "GET /api/warehouse/archive": {
        const account = await authenticate(req);
        return json(res, 200, await seasons.playerArchive(account.key, url.searchParams.get("season")));
      }
      case "GET /api/leaderboard": return json(res, 200, seasons.leaderboardFor(url.searchParams.get("season")));
      case "POST /api/leaderboard": {
        const account = await authenticate(req); limited(req, "leaderboard", 18, 60000, account.key); const payload = await read(req);
        seasons.assertWritableSeason(payload.season);
        const next = leaderboard.validate({ ...payload, username: account.username });
        return write(async () => {
          await accounts.updateProfile(account, { ...next, inventory: payload.profile?.inventory || [] }, clientIp(req, config));
          const excluded = payload.customOddsEnabled === true;
          if (!excluded) leaderboard.record(next);
          const result = compact ? { ok: true } : seasons.leaderboardFor();
          if (excluded) result.excludedByCustomOdds = true;
          return json(res, 200, result);
        });
      }
      case "POST /api/admin/login": {
        limited(req, "admin-login", 10, 300000);
        const payload = await read(req);
        const session = await accounts.adminLogin(payload.password, { salt: config.adminPasswordSalt, hash: config.adminPasswordHash });
        return json(res, 200, session, { "Set-Cookie": adminSessionCookie(req, config, session.token) });
      }
      case "POST /api/admin/logout": {
        await accounts.adminLogout(req.headers["x-admin-token"]);
        const cookieToken = adminSessionToken(req);
        if (cookieToken) await accounts.adminLogout(cookieToken);
        return json(res, 200, { ok: true }, { "Set-Cookie": adminSessionCookie(req, config, null, true) });
      }
      case "GET /api/admin/service": { await admin(req); return json(res, 200, service.current()); }
      case "PUT /api/admin/service": {
        await admin(req); limited(req, "admin-service", 20, 60000);
        const payload = await read(req);
        return json(res, 200, await service.setEnabled(payload.enabled, payload.expectedRevision));
      }
      case "GET /api/admin/users": {
        await admin(req);
        if (!url.searchParams.has("offset")) return json(res, 200, { users: await accounts.adminUsers(ipGeo) });
        const offset = Number(url.searchParams.get("offset"));
        const status = url.searchParams.get("status") || "all";
        if (!Number.isSafeInteger(offset) || offset < 0 || !["all", "active", "banned"].includes(status)) throw new HttpError(400, "无效的分页参数");
        return json(res, 200, await accounts.adminUsers(ipGeo, { offset, limit: 50, status, query: (url.searchParams.get("q") || "").slice(0, 64) }));
      }
      case "GET /api/admin/users/inventory": {
        await admin(req);
        const key = url.searchParams.get("key");
        const seasonParam = url.searchParams.get("season");
        const currentSeason = seasons.state().currentSeason;
        if (seasonParam !== null && seasonParam !== "" && Number(seasonParam) !== currentSeason) {
          return json(res, 200, { user: await seasons.adminUserArchive(key, seasonParam), ...seasons.state() });
        }
        return json(res, 200, { user: await accounts.adminUserInventory(key), ...seasons.state() });
      }
      case "GET /api/admin/seasons": {
        await admin(req);
        return json(res, 200, await seasons.adminOverview());
      }
      case "POST /api/admin/seasons/rollover": {
        await admin(req);
        limited(req, "admin-season-rollover", 6, 300000);
        const payload = await read(req);
        if (payload.async === true) {
          return json(res, 202, seasons.startRollover({
            expectedSeason: Number(payload.expectedSeason),
            confirmCode: payload.confirmCode
          }));
        }
        return write(async () => json(res, 200, await seasons.rollover({
          expectedSeason: Number(payload.expectedSeason),
          confirmCode: payload.confirmCode
        })));
      }
      case "POST /api/admin/users/ban": {
        await admin(req); const payload = await read(req);
        if (typeof payload.key !== "string" || typeof payload.banned !== "boolean") throw new HttpError(400, "Invalid ban request", "INVALID_BODY");
        return json(res, 200, await accounts.setBan(payload.key, payload.banned));
      }
      case "GET /api/admin/announcement": { await admin(req); return json(res, 200, await announcements.read()); }
      case "POST /api/admin/announcement": {
        await admin(req); const payload = await read(req);
        if (typeof payload.title !== "string" || payload.title.length > 80 || typeof payload.message !== "string" || payload.message.length > 500 || typeof payload.published !== "boolean") throw new HttpError(400, "公告内容无效", "INVALID_ANNOUNCEMENT");
        return json(res, 200, await announcements.update(payload));
      }
      default: throw new HttpError(404, "接口不存在", "NOT_FOUND");
    }
  }
  return (req, res, url) => {
    if (config.localOnly) return dispatch(req, res, url);
    const route = `${req.method} ${url.pathname}`;
    const operation = databaseWrites.has(route)
      ? () => seasons.runWrite(() => dispatch(req, res, url))
      : () => dispatch(req, res, url);
    return playerRoutes.has(route) ? service.runPlayer(operation) : operation();
  };
}
