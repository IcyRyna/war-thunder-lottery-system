import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { once } from "node:events";
import { scryptSync } from "node:crypto";
import { runInNewContext } from "node:vm";
import { createApplication } from "../server/server.mjs";
import { AccountStore, SESSION_TTL_MS } from "../server/lib/account-store.mjs";
import { RateLimiter, clientIp, sessionCookie } from "../server/lib/http.mjs";

const root = path.resolve(import.meta.dirname, "..");
const password = "Fixture-Password-2026";
const salt = Buffer.from("admin-fixture-salt");
const collection = (count = 1) => ({ schemaVersion: 1, activeId: "save-1", slots: Object.fromEntries(Array.from({ length: count }, (_, i) => {
  const id = `save-${i + 1}`;
  const item = { name: "F-14A IRIAF", displayName: "F-14A IRIAF", category: "vehicle", rarity: "epic", boxId: "military-survival-2026", delivery: "mixed", deliveryOutcome: "coupon", image: "vehicles/f14a.png", quantity: 1, time: 1 };
  return [id, { id, name: `存档 ${i + 1}`, updatedAt: 1, state: { balance: 10000000, totalOpened: 1, totalSpent: 60000, epicOrBetter: 1, selectedBox: "military-survival-2026", records: [item], inventory: [item] } }];
})) });
async function fixture(t, localOnly = false) {
  const dir = await mkdtemp(path.join(tmpdir(), "silver-box-test-"));
  const app = await createApplication({ root, sharedDataDir: dir, localOnly, trustedProxies: [], adminPasswordSalt: salt.toString("base64url"), adminPasswordHash: scryptSync(password, salt, 32).toString("base64url") });
  app.server.listen(0, "127.0.0.1"); await once(app.server, "listening");
  t.after(async () => {
    await app.stores.seasons?.whenIdle();
    app.server.closeAllConnections();
    await new Promise(resolve => app.server.close(resolve));
    await rm(dir, { recursive: true, force: true });
  });
  const url = `http://127.0.0.1:${app.server.address().port}`;
  const request = async (route, body, headers = {}, method = body === undefined ? "GET" : "POST") => {
    const response = await fetch(url + route, { method, headers: { "Content-Type": "application/json", ...headers }, ...(body === undefined ? {} : { body: typeof body === "string" ? body : JSON.stringify(body) }) });
    const data = await response.json(); return { response, data };
  };
  return { ...app, dir, request, url };
}

test("管理员服务开关要求认证、版本与同源请求，冲突不能覆盖", async t => {
  const f = await fixture(t);
  assert.equal((await f.request('/api/admin/service')).response.status, 401);
  assert.equal((await f.request('/api/admin/service', { enabled: false, expectedRevision: 0 }, {}, 'PUT')).response.status, 401);
  const login = await f.request('/api/admin/login', { password });
  const headers = { 'X-Admin-Token': login.data.token };
  assert.deepEqual((await f.request('/api/admin/service', undefined, headers)).data, { enabled: true, revision: 0, updatedAt: 0 });
  for (const [body, status] of [[{ enabled: false }, 428], [{ enabled: 'false', expectedRevision: 0 }, 400], [{ enabled: false, expectedRevision: -1 }, 400], ['{', 400]]) {
    assert.equal((await f.request('/api/admin/service', body, headers, 'PUT')).response.status, status);
  }
  assert.equal((await f.request('/api/admin/service', { enabled: false, expectedRevision: 0 }, { ...headers, Origin: 'https://another.example' }, 'PUT')).response.status, 403);
  const results = await Promise.all([false, false].map(enabled => f.request('/api/admin/service', { enabled, expectedRevision: 0 }, headers, 'PUT')));
  assert.deepEqual(results.map(r => r.response.status).sort(), [200, 409]);
  const state = (await f.request('/api/admin/service', undefined, headers)).data;
  assert.equal(state.enabled, false); assert.equal(state.revision, 1);
  assert.equal((await f.request('/api/admin/service', { enabled: false, expectedRevision: 1 }, headers, 'PUT')).data.revision, 1);
  await f.request('/api/admin/logout', {}, headers);
  assert.equal((await f.request('/api/admin/service', { enabled: true, expectedRevision: 1 }, headers, 'PUT')).response.status, 401);
});

test("关闭阻断玩家与主站资源，后台仍可用，恢复保留会话和五存档", async t => {
  const f = await fixture(t);
  const registered = await f.request('/api/account/register', { username: '服务开关玩家', password });
  const player = { Cookie: registered.response.headers.get('set-cookie').split(';')[0] };
  const saved = (await f.request('/api/saves', { collection: collection(5), expectedRevision: 0 }, player, 'PUT')).data;
  const admin = { 'X-Admin-Token': (await f.request('/api/admin/login', { password })).data.token };
  await f.request('/api/admin/announcement', { title: '原有公告', message: '开关不得修改这段公告', published: true }, admin);
  const closed = await f.request('/api/admin/service', { enabled: false, expectedRevision: 0 }, admin, 'PUT');
  assert.equal(closed.response.status, 200); assert.equal(closed.data.enabled, false);
  const health = await f.request('/api/health');
  assert.equal(health.response.status, 200); assert.equal(health.data.serviceEnabled, false); assert.equal(health.data.status, 'ok');
  for (const [route, body, method] of [['/api/presence'], ['/api/presence', { sessionId: 'fixture-session-id' }], ['/api/account/session'], ['/api/account/register', { username: '关闭后注册', password }], ['/api/account/login', { username: '服务开关玩家', password }], ['/api/saves'], ['/api/saves', { collection: collection(), expectedRevision: 1 }, 'PUT'], ['/api/leaderboard'], ['/api/leaderboard', { opened: 1000, spent: 60000000, epic: 1 }], ['/api/announcement']]) {
    const result = await f.request(route, body, player, method);
    assert.equal(result.response.status, 503, route); assert.equal(result.data.code, 'SERVICE_DISABLED'); assert.equal(result.response.headers.get('retry-after'), '60');
  }
  for (const route of ['/', '/index.html']) {
    const response = await fetch(f.url + route);
    assert.equal(response.status, 503); assert.match(response.headers.get('content-type'), /text\/html/);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const html = await response.text(); assert.match(html, /玩家服务已关闭/); assert.doesNotMatch(html, /app\.js/);
  }
  const head = await fetch(f.url + '/', { method: 'HEAD' }); assert.equal(head.status, 503); assert.equal(await head.text(), '');
  assert.equal((await f.request('/app.js')).response.status, 503);
  assert.equal((await f.request('/assets/missing.png')).response.status, 404);
  assert.equal((await f.request('/api/unknown')).response.status, 404);
  for (const route of ['/admin', '/admin.html', '/admin.js', '/admin.css', '/theme.css', '/service-status.js']) assert.equal((await fetch(f.url + route)).status, 200, route);
  assert.equal((await f.request('/api/admin/users', undefined, admin)).data.users.length, 1);
  assert.equal((await f.request('/api/admin/announcement', undefined, admin)).data.message, '开关不得修改这段公告');
  const freshAdmin = await f.request('/api/admin/login', { password }); assert.equal(freshAdmin.response.status, 200);
  assert.equal(JSON.parse(await readFile(path.join(f.dir, 'service-state.json'), 'utf8')).enabled, false);
  await f.request('/api/admin/service', { enabled: true, expectedRevision: 1 }, admin, 'PUT');
  assert.equal((await f.request('/api/health')).data.serviceEnabled, true);
  assert.deepEqual((await f.request('/api/saves', undefined, player)).data, saved);
  assert.equal((await f.request('/api/account/session', undefined, player)).data.username, '服务开关玩家');
  assert.equal((await fetch(f.url + '/')).status, 200);
});

test("关闭等待已接受的玩家请求完成，并立即拒绝新的玩家请求", async t => {
  const f = await fixture(t);
  const admin = { 'X-Admin-Token': (await f.request('/api/admin/login', { password })).data.token };
  let entered, release;
  const started = new Promise(resolve => { entered = resolve; });
  const held = new Promise(resolve => { release = resolve; });
  f.stores.presence.heartbeat = async () => { entered(); await held; return 1; };
  const accepted = f.request('/api/presence', { sessionId: 'fixture-session-id' }); await started;
  t.after(() => release());
  let acknowledged = false;
  const closing = f.request('/api/admin/service', { enabled: false, expectedRevision: 0 }, admin, 'PUT').then(result => { acknowledged = true; return result; });
  for (let attempt = 0; attempt < 100 && f.stores.service.isEnabled(); attempt++) await new Promise(resolve => setTimeout(resolve, 5));
  assert.equal(f.stores.service.isEnabled(), false); assert.equal(acknowledged, false);
  assert.equal((await f.request('/api/presence')).response.status, 503);
  release(); assert.equal((await accepted).response.status, 200); assert.equal((await closing).response.status, 200);
});

test("账号会话使用摘要，期限 30 天，注销后旧 Cookie 失效", async t => {
  const f = await fixture(t);
  const registered = await f.request("/api/account/register", { username: "测试玩家", password });
  assert.equal(registered.response.status, 201);
  assert.equal(registered.data.token, undefined);
  const cookie = registered.response.headers.get("set-cookie").split(";")[0];
  assert.match(registered.response.headers.get("set-cookie"), /HttpOnly; SameSite=Lax; Max-Age=2592000/);
  assert.equal((await f.request("/api/account/session", undefined, { Cookie: cookie })).data.username, "测试玩家");
  const user = f.stores.accounts.database.prepare("SELECT * FROM accounts").get();
  assert.match(user.token_digest, /^[a-f0-9]{64}$/);
  assert.ok(Math.abs(user.token_expires_at - user.created_at - SESSION_TTL_MS) < 100);
  await f.request("/api/account/logout", {}, { Cookie: cookie });
  assert.equal((await f.request("/api/account/session", undefined, { Cookie: cookie })).response.status, 401);
  const logged = await f.request("/api/account/login", { username: "测试玩家", password });
  f.stores.accounts.database.exec("UPDATE player_sessions SET expires_at = 1");
  assert.equal((await f.request("/api/account/session", undefined, { Cookie: logged.response.headers.get("set-cookie").split(";")[0] })).response.status, 401);
});

test("多设备会话可同时登录，退出只撤销当前设备且存档冲突受保护", async t => {
  const f = await fixture(t);
  const registered = await f.request("/api/account/register", { username: "多设备玩家", password });
  const first = { Cookie: registered.response.headers.get("set-cookie").split(";")[0] };
  const logged = await f.request("/api/account/login", { username: "多设备玩家", password });
  const second = { Cookie: logged.response.headers.get("set-cookie").split(";")[0] };
  assert.equal((await f.request("/api/account/session", undefined, first)).response.status, 200);
  assert.equal((await f.request("/api/account/session", undefined, second)).response.status, 200);
  assert.equal((await f.request("/api/saves", { collection: collection(), expectedRevision: 0 }, first, "PUT")).response.status, 200);
  assert.equal((await f.request("/api/saves", { collection: collection(), expectedRevision: 0 }, second, "PUT")).response.status, 409);
  await f.request("/api/account/logout", {}, first);
  assert.equal((await f.request("/api/account/session", undefined, first)).response.status, 401);
  assert.equal((await f.request("/api/account/session", undefined, second)).response.status, 200);
});

test("云存档五槽往返保留券库结果，并拒绝缺版本与并发覆盖", async t => {
  const f = await fixture(t);
  const account = await f.request("/api/account/register", { username: "存档玩家", password });
  const headers = { Cookie: account.response.headers.get("set-cookie").split(";")[0] };
  assert.deepEqual((await f.request("/api/saves", undefined, headers)).data, { collection: null, revision: 0 });
  assert.equal((await f.request("/api/saves", { collection: collection() }, headers, "PUT")).response.status, 428);
  const saved = await f.request("/api/saves", { collection: collection(5), expectedRevision: 0 }, headers, "PUT");
  assert.equal(saved.response.status, 200); assert.equal(saved.data.revision, 1);
  assert.equal(Object.keys(saved.data.collection.slots).length, 5);
  assert.equal(saved.data.collection.slots["save-1"].state.inventory[0].deliveryOutcome, "coupon");
  const inventory = (await f.stores.accounts.adminUserInventory("存档玩家")).profile.inventory;
  assert.equal(inventory.length, 1); assert.equal(inventory[0].quantity, 5);
  const compact = { ...headers, "X-Silver-Box-Compact": "1" };
  const concurrency = await Promise.all([1, 2].map(() => f.request("/api/saves", { collection: collection(5), expectedRevision: 1 }, compact, "PUT")));
  assert.deepEqual(concurrency.map(result => result.response.status).sort(), [200, 409]);
  const accepted = concurrency.find(result => result.response.ok);
  assert.deepEqual(accepted.data, { revision: 2 });
  assert.equal(accepted.response.headers.get("x-silver-box-season"), "1");
  assert.deepEqual((await f.request("/api/saves", undefined, headers)).data, { collection: saved.data.collection, revision: 2 });
  assert.equal((await f.request("/api/saves", { collection: collection(6), expectedRevision: 2 }, headers, "PUT")).response.status, 400);
  const second = await f.request("/api/account/register", { username: "另一个玩家", password });
  assert.equal((await f.request("/api/saves", undefined, { Cookie: second.response.headers.get("set-cookie").split(";")[0] })).data.collection, null);
});

test("增量同步只改目标槽位，并与排行榜原子提交", async t => {
  const f = await fixture(t);
  const registered = await f.request("/api/account/register", { username: "增量玩家", password });
  const headers = { Cookie: registered.response.headers.get("set-cookie").split(";")[0] };
  const initial = await f.request("/api/saves", { collection: collection(2), expectedRevision: 0 }, headers, "PUT");
  // Reproduce a cloud save written by the previous release before the format marker existed.
  f.stores.accounts.database.prepare("UPDATE accounts SET extra_json = json_remove(extra_json, '$.saveFormat') WHERE key = ?").run("增量玩家");
  const slots = initial.data.collection.slots;
  const slot = slots["save-1"];
  const reward = { ...slot.state.records[0], time: 2 };
  const payload = {
    expectedRevision: 1, season: 1, activeId: slot.id, slotIds: [slot.id, "save-2"],
    changes: {
      [slot.id]: { ...slot, state: {
        ...slot.state, totalOpened: 1_000,
        records: { length: 2, offset: 1, edits: [[0, reward]] },
        inventory: { length: 1, offset: 0, edits: [[0, { ...reward, quantity: 2 }]] }
      } }
    },
    score: { opened: 1_000, spent: 60_000_000, epic: 1 }
  };
  const accepted = await f.request("/api/saves/sync", payload, headers);
  assert.equal(accepted.response.status, 200);
  assert.deepEqual(accepted.data, { revision: 2, counts: { "save-1": [2, 1], "save-2": [1, 1] } });
  const current = (await f.request("/api/saves", undefined, headers)).data;
  assert.deepEqual(current.collection.slots["save-2"], slots["save-2"]);
  assert.deepEqual(current.collection.slots[slot.id].state.records.map(item => item.time), [2, 1]);
  assert.equal(current.collection.slots[slot.id].state.inventory[0].quantity, 2);
  assert.equal((await f.request("/api/leaderboard")).data.shipped[0].epic, 1);
  assert.equal((await f.request("/api/saves/sync", payload, headers)).data.code, "SAVE_CONFLICT");
  assert.equal((await f.request("/api/saves/sync", { ...payload, expectedRevision: 2, season: 2 }, headers)).data.code, "SEASON_CHANGED");

  const bad = structuredClone(payload);
  bad.expectedRevision = 2;
  bad.changes[slot.id].state.records = { length: 4, offset: 1, edits: [] };
  assert.equal((await f.request("/api/saves/sync", bad, headers)).response.status, 400);
  const board = f.stores.leaderboard;
  const record = board.record.bind(board);
  board.record = (score, now) => {
    record(score, now);
    throw new Error("fixture leaderboard write failure");
  };
  const next = { ...payload, changes: {}, expectedRevision: 2, score: { ...payload.score, epic: 2 } };
  assert.equal((await f.request("/api/saves/sync", next, headers)).response.status, 500);
  assert.deepEqual((await f.request("/api/saves", undefined, headers)).data, current);
  assert.equal((await f.request("/api/leaderboard")).data.shipped[0].epic, 1);
  board.record = record;
  const excluded = await f.request("/api/saves/sync", {
    ...next, activeId: "save-2", slotIds: ["save-2"], score: { ...next.score, customOddsEnabled: true }
  }, headers);
  assert.equal(excluded.response.status, 200);
  assert.equal((await f.request("/api/leaderboard")).data.shipped[0].epic, 1);
  const afterRemoval = (await f.request("/api/saves", undefined, headers)).data;
  assert.deepEqual(afterRemoval.collection, { ...current.collection, activeId: "save-2", slots: { "save-2": slots["save-2"] } });
  // An older release can write the same-sized slot while leaving the index metadata in place.
  const previousBuildSave = structuredClone(afterRemoval.collection);
  previousBuildSave.slots["save-2"].state.inventory[0].quantity = 8;
  f.stores.accounts.database.prepare(`
    UPDATE accounts SET extra_json = json_set(extra_json, '$.saveCollection', json(?), '$.saveRevision', ?)
    WHERE key = ?
  `).run(JSON.stringify(previousBuildSave), 4, "增量玩家");
  const resumed = await f.request("/api/saves/sync", {
    ...next, changes: {}, expectedRevision: 4, activeId: "save-2", slotIds: ["save-2"]
  }, headers);
  assert.equal(resumed.data.revision, 5);
  assert.deepEqual((await f.request("/api/saves", undefined, headers)).data.collection, previousBuildSave);
});

test("云存档回执丢失后可重发同一请求，后来写入仍触发冲突", async t => {
  const f = await fixture(t);
  const registered = await f.request("/api/account/register", { username: "回执玩家", password });
  const headers = { Cookie: registered.response.headers.get("set-cookie").split(";")[0] };
  const original = collection();
  const requestId = "fixture-save-receipt-01";
  const payload = {
    requestId, expectedRevision: 0, season: 1, activeId: original.activeId, slotIds: [original.activeId],
    changes: original.slots, score: { opened: 1000, spent: 60_000_000, epic: 1 }
  };
  const first = await f.request("/api/saves/sync", payload, headers);
  assert.equal(first.response.status, 200);
  const saved = (await f.request("/api/saves", undefined, headers)).data;
  assert.equal(saved.revision, 1);
  assert.equal(saved.saveRequestId, requestId);
  const record = f.stores.leaderboard.record;
  f.stores.leaderboard.record = () => assert.fail("重发回执不应重复写入排行榜");
  const replay = await f.request("/api/saves/sync", payload, headers);
  f.stores.leaderboard.record = record;
  assert.equal(replay.response.status, 200);
  assert.deepEqual(replay.data, first.data);
  assert.deepEqual((await f.request("/api/saves", undefined, headers)).data, saved);
  assert.equal((await f.request("/api/saves", { collection: collection(2), expectedRevision: 1 }, headers, "PUT")).response.status, 200);
  assert.equal((await f.request("/api/saves/sync", payload, headers)).data.code, "SAVE_CONFLICT");
});

test("注册校验、无效 JSON、跨站请求、未知资源和本地模式", async t => {
  const f = await fixture(t);
  assert.equal((await f.request("/api/account/register", "{" )).response.status, 400);
  assert.equal((await f.request("/api/account/register", [])).response.status, 400);
  assert.equal((await f.request("/api/account/register", `{"data":"${"x".repeat(1048576)}"}`)).response.status, 413);
  assert.equal((await f.request("/api/account/register", { username: "短", password: "short" })).response.status, 400);
  assert.equal((await f.request("/api/account/register", {}, { Origin: "https://another.example" })).response.status, 403);
  assert.equal((await f.request("/assets/missing.png")).response.status, 404);
  assert.equal((await f.request("/missing.js")).response.status, 404);
  assert.equal((await f.request("/api/unknown")).response.status, 404);
  assert.equal((await f.request("/pvp-duel")).response.status, 404);
  const local = await fixture(t, true);
  assert.equal((await local.request("/api/health")).data.localOnly, true);
  assert.equal((await local.request("/api/saves")).response.status, 404);
});

test("管理员可发布公告、检索仓库和封禁，退出令牌失效且登录有限流", async t => {
  const f = await fixture(t);
  await f.request("/api/account/register", { username: "后台玩家", password });
  const login = await f.request("/api/admin/login", { password }); assert.equal(login.response.status, 200);
  const headers = { "X-Admin-Token": login.data.token };
  const users = (await f.request("/api/admin/users", undefined, headers)).data.users;
  assert.equal(users.length, 1);
  assert.equal((await f.request(`/api/admin/users/inventory?key=${encodeURIComponent(users[0].key)}`, undefined, headers)).response.status, 200);
  assert.equal((await f.request("/api/admin/users/ban", { key: users[0].key, banned: true }, headers)).response.status, 200);
  assert.equal((await f.request("/api/account/login", { username: "后台玩家", password })).response.status, 403);
  await f.request("/api/admin/users/ban", { key: users[0].key, banned: false }, headers);
  assert.equal((await f.request("/api/announcement")).data.published, false);
  await f.request("/api/admin/announcement", { title: "测试公告", message: "预览环境消息", published: true }, headers);
  assert.equal((await f.request("/api/announcement")).data.message, "预览环境消息");
  await f.request("/api/admin/announcement", { title: "测试公告", message: "预览环境消息", published: false }, headers);
  assert.equal((await f.request("/api/announcement")).data.message, "");
  await f.request("/api/admin/logout", {}, headers);
  assert.equal((await f.request("/api/admin/users", undefined, headers)).response.status, 401);
  for (let i = 0; i < 10; i++) await f.request("/api/admin/login", { password: "Wrong-Password-2026" });
  const limited = await f.request("/api/admin/login", { password });
  assert.equal(limited.response.status, 429); assert.ok(Number(limited.response.headers.get("retry-after")) > 0);
});

test("排行榜提交正常，IP 伪造不能绕过限流，过期窗口被清理", async t => {
  const f = await fixture(t);
  const registered = await f.request("/api/account/register", { username: "排行榜玩家", password });
  const headers = { Cookie: registered.response.headers.get("set-cookie").split(";")[0] };
  const compact = { ...headers, "X-Silver-Box-Compact": "1" };
  const payload = { opened: 1000, spent: 60000000, epic: 10 };
  const submitted = await f.request("/api/leaderboard", payload, compact);
  assert.deepEqual(submitted.data, { ok: true });
  assert.equal(f.stores.leaderboard.cached, null);
  const highest = await f.request("/api/leaderboard");
  assert.equal(highest.data.shipped[0].epic, 10);
  const full = await f.request("/api/leaderboard", payload, headers);
  assert.equal(full.response.status, 200);
  assert.equal(full.data.shipped[0].epic, 10);
  assert.equal(full.data.rate.length, 1);
  const riggedUser = await f.request("/api/account/register", { username: "自定义玩家", password });
  const riggedHeaders = { Cookie: riggedUser.response.headers.get("set-cookie").split(";")[0], "X-Silver-Box-Compact": "1" };
  const riggedRes = await f.request("/api/leaderboard", { opened: 5000, spent: 300000000, epic: 5000, customOddsEnabled: true }, riggedHeaders);
  assert.equal(riggedRes.response.status, 200); assert.equal(riggedRes.data.excludedByCustomOdds, true);
  assert.equal((await f.request("/api/leaderboard")).data.shipped.length, 1);
  assert.equal((await f.request("/api/leaderboard", { opened: -1, spent: 0, epic: 0 }, headers)).response.status, 400);
  const req = { socket: { remoteAddress: "::ffff:127.0.0.1" }, headers: { "x-forwarded-for": "1.1.1.1, 2.2.2.2", "x-forwarded-proto": "https" } };
  assert.equal(clientIp(req, { trustedProxies: [] }), "127.0.0.1");
  assert.equal(clientIp(req, { trustedProxies: ["127.0.0.1"] }), "2.2.2.2");
  assert.doesNotMatch(sessionCookie(req, { trustedProxies: [] }, { username: "x", token: "y" }), /Secure/);
  const limiter = new RateLimiter(2);
  limiter.consume("a", 1, 100, 0); assert.throws(() => limiter.consume("a", 1, 100, 1), { statusCode: 429 });
  limiter.consume("b", 1, 100, 101); assert.equal(limiter.entries.size, 1);
});

test("旧 JSON 账号迁移保留密码和存档，可重复打开且旧会话失效", async t => {
  const dir = await mkdtemp(path.join(tmpdir(), "silver-box-migration-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const user = { username: "旧玩家", passwordSalt: salt.toString("base64url"), passwordHash: scryptSync(password, salt, 32).toString("base64url"), tokenDigest: Buffer.from("old-token").toString("base64url"), saveCollection: collection(5), profile: { opened: 1000, spent: 60000000, epic: 4 } };
  await writeFile(path.join(dir, "accounts.json"), JSON.stringify({ users: { "旧玩家": user } }));
  for (let attempt = 0; attempt < 2; attempt++) {
    const store = new AccountStore(dir);
    try {
      const account = await store.login({ username: "旧玩家", password });
      const auth = await store.authenticate(account);
      assert.equal(Object.keys((await store.saveCollectionFor(auth)).collection.slots).length, 5);
      await assert.rejects(store.authenticate({ username: "旧玩家", token: "old-token" }), { statusCode: 401 });
    } finally { store.close(); }
  }
});

test("开箱异常不扣费，成功一次性记账且保留交付形态", async () => {
  const scope = {}; runInNewContext(await readFile(path.join(root, "public/opening-transaction.js"), "utf8"), scope);
  const state = collection().slots["save-1"].state;
  const original = structuredClone(state);
  const ranks = { common: { rank: 0 }, rare: { rank: 1 }, epic: { rank: 2 }, legendary: { rank: 3 } };
  let draws = 0;
  assert.throws(() => scope.LotteryOpening.calculateOpening(state, 10, () => { if (++draws === 4) throw new Error("Empty pool"); return original.inventory[0]; }, ranks));
  assert.deepEqual(state, original);
  const result = scope.LotteryOpening.calculateOpening(state, 1, () => original.inventory[0], ranks);
  assert.equal(result.next.balance, state.balance - 60000); assert.equal(result.next.inventory[0].deliveryOutcome, "coupon"); assert.deepEqual(state, original);
  const custom = scope.LotteryOpening.calculateOpening(result.next, 5, () => original.inventory[0], ranks, 60000, 2, { excludeFromLeaderboard: true });
  assert.equal(custom.next.totalOpened, 7); assert.equal(custom.next.epicOrBetter, 7);
  assert.equal(custom.next.rankedOpened, 2); assert.equal(custom.next.rankedEpic, 2); assert.equal(custom.next.customOddsOpened, 5);
});

test("缓存账号键标准化且各账号隔离", async () => {
  const scope = { window: {}, document: {}, crypto: { randomUUID: () => "fixture-session-id" } };
  runInNewContext(await readFile(path.join(root, "public/client-sync.js"), "utf8"), scope);
  assert.equal(scope.window.LotteryCloud.scopedKey("saves", " Alice "), scope.window.LotteryCloud.scopedKey("saves", "alice"));
  assert.notEqual(scope.window.LotteryCloud.scopedKey("saves", "alice"), scope.window.LotteryCloud.scopedKey("saves", "bob"));
  assert.equal(scope.window.LotteryCloud.scopedKey("saves", ""), "saves");
});

test("管理员开启 S2 并封存 S1：排行榜与玩家库存只读隔离、禁止篡改且永不过期", async t => {
  const f = await fixture(t);
  const aliceReg = await f.request("/api/account/register", { username: "S1老兵A", password });
  const alice = { Cookie: aliceReg.response.headers.get("set-cookie").split(";")[0] };
  const bobReg = await f.request("/api/account/register", { username: "S1老兵B", password });
  const bob = { Cookie: bobReg.response.headers.get("set-cookie").split(";")[0] };
  await f.request("/api/saves", { collection: collection(3), expectedRevision: 0 }, alice, "PUT");
  await f.request("/api/leaderboard", { opened: 1200, spent: 72000000, epic: 12, profile: { inventory: collection(1).slots["save-1"].state.inventory } }, alice);
  await f.request("/api/leaderboard", { opened: 1500, spent: 90000000, epic: 9, profile: { inventory: [] } }, bob);

  // 未封存前访问 S1 归档返回 400
  assert.equal((await f.request("/api/warehouse/archive?season=1", undefined, alice)).response.status, 400);
  // S1 健康接口应反映第 1 赛季
  const health1 = await f.request("/api/health");
  assert.equal(health1.data.currentSeason, 1);

  const adminLogin = await f.request("/api/admin/login", { password });
  const admin = { "X-Admin-Token": adminLogin.data.token };
  const overview1 = await f.request("/api/admin/seasons", undefined, admin);
  assert.equal(overview1.response.status, 200);
  assert.equal(overview1.data.currentSeason, 1);
  assert.equal(overview1.data.totalAccounts, 2);
  assert.equal(overview1.data.qualifiedLeaderboardPlayers, 2);

  // 确认词不对拒绝执行；未授权玩家无法触发
  assert.equal((await f.request("/api/admin/seasons/rollover", { expectedSeason: 1, confirmCode: "WRONG" }, admin)).response.status, 400);
  assert.equal((await f.request("/api/admin/seasons/rollover", { expectedSeason: 1, confirmCode: "S2" }, alice)).response.status, 401);

  // 执行 S1 -> S2 封存切换
  const rolled = await f.request("/api/admin/seasons/rollover", { expectedSeason: 1, confirmCode: "S2" }, admin);
  assert.equal(rolled.response.status, 200);
  assert.equal(rolled.data.currentSeason, 2);
  assert.equal(rolled.data.sealedAccounts, 2);
  assert.equal(rolled.data.sealedLeaderboardPlayers, 2);

  // 重复以旧赛季请求切换应 409 冲突
  assert.equal((await f.request("/api/admin/seasons/rollover", { expectedSeason: 1, confirmCode: "S2" }, admin)).response.status, 409);

  // S2 活跃榜单归零，S1 封存榜单保留且 readonly=true
  const lb2 = await f.request("/api/leaderboard");
  assert.equal(lb2.data.season, 2); assert.equal(lb2.data.readonly, false); assert.equal(lb2.data.players, 0); assert.equal(lb2.data.shipped.length, 0);
  const lb1 = await f.request("/api/leaderboard?season=1");
  assert.equal(lb1.data.season, 1); assert.equal(lb1.data.readonly, true); assert.equal(lb1.data.status, "sealed"); assert.equal(lb1.data.shipped.length, 2);

  // 超过 90 天清理活跃榜后，S1 封存榜依然完好
  f.stores.leaderboard.prune(Date.now() + 365 * 86400000);
  assert.equal((await f.request("/api/leaderboard?season=1")).data.shipped.length, 2);

  // 旧赛季 S1 请求写入存档/榜单被拒绝 409 SEASON_CHANGED，且旧版本 0 也被拒绝
  assert.equal((await f.request("/api/saves", { collection: collection(1), expectedRevision: 1, season: 1 }, alice, "PUT")).data.code, "SEASON_CHANGED");
  assert.equal((await f.request("/api/saves", { collection: collection(1), expectedRevision: 0 }, bob, "PUT")).response.status, 409);
  assert.equal((await f.request("/api/leaderboard", { opened: 2000, spent: 120000000, epic: 20, season: 1 }, alice)).data.code, "SEASON_CHANGED");

  // S2 玩家存档已清空初始化，可在新 revision 正常写 S2 数据并上 S2 榜
  const saves2 = await f.request("/api/saves", undefined, alice);
  assert.equal(saves2.data.collection, null);
  assert.ok(saves2.data.revision >= 1);
  assert.equal((await f.request("/api/saves", { collection: collection(1), expectedRevision: saves2.data.revision, season: 2 }, alice, "PUT")).response.status, 200);
  assert.equal((await f.request("/api/leaderboard", { opened: 1000, spent: 60000000, epic: 5, season: 2 }, alice)).response.status, 200);
  assert.equal((await f.request("/api/leaderboard")).data.shipped.length, 1);
  // S1 榜单丝毫未变
  assert.equal((await f.request("/api/leaderboard?season=1")).data.shipped[0].epic, 12);

  // S1 玩家仓库归档保留 S1 全部 3 个存档合并后的数据（3 台 F-14A，1 份统计）且与 S2 完全隔离
  const archiveAlice = await f.request("/api/warehouse/archive?season=1", undefined, alice);
  assert.equal(archiveAlice.response.status, 200);
  assert.equal(archiveAlice.data.readonly, true);
  assert.equal(archiveAlice.data.exists, true);
  assert.equal(archiveAlice.data.summary.opened, 1200);
  assert.equal(archiveAlice.data.inventory[0].quantity, 3);
  assert.equal((await f.request("/api/admin/users/inventory?key=s1老兵a&season=1", undefined, admin)).data.user.profile.inventory[0].quantity, 3);

  // S2 开启后新注册玩家查看 S1 返回 exists=false
  const newbieReg = await f.request("/api/account/register", { username: "S2萌新", password });
  const newbie = { Cookie: newbieReg.response.headers.get("set-cookie").split(";")[0] };
  const archiveNewbie = await f.request("/api/warehouse/archive?season=1", undefined, newbie);
  assert.equal(archiveNewbie.response.status, 200);
  assert.equal(archiveNewbie.data.exists, false);
  assert.equal(archiveNewbie.data.inventory.length, 0);

  // 后台异步模式（async: true）触发 S2->S3 应立即返回 202，并在随后轮询完成
  const asyncRollover = await f.request("/api/admin/seasons/rollover", { expectedSeason: 2, confirmCode: "S3", async: true }, admin);
  assert.equal(asyncRollover.response.status, 202);
  assert.equal(asyncRollover.data.accepted, true);
  let settled = null;
  for (let i = 0; i < 40; i++) {
    await new Promise((resolve) => setTimeout(resolve, 25));
    const statusRes = await f.request("/api/admin/seasons", undefined, admin);
    if (statusRes.data.currentSeason === 3) { settled = statusRes.data; break; }
  }
  assert.ok(settled);
  assert.equal(settled.rolloverJob?.status, "completed");
});

test("封存等已接受的写入，读取继续可用，线程失败后恢复写入", { timeout: 10_000 }, async t => {
  const f = await fixture(t);
  const registered = await f.request("/api/account/register", { username: "封存用户", password });
  const player = { Cookie: registered.response.headers.get("set-cookie").split(";")[0] };
  const login = await f.request("/api/admin/login", { password });
  const admin = { "X-Admin-Token": login.data.token };
  const data = { collection: collection(), expectedRevision: 0, season: 1 };
  data.collection.slots["save-1"].state.totalOpened = 6;
  const entered = Promise.withResolvers(), resume = Promise.withResolvers();
  const accounts = f.stores.accounts;
  const saveCollection = accounts.saveCollection.bind(accounts);
  accounts.saveCollection = async (...args) => {
    entered.resolve();
    await resume.promise;
    return saveCollection(...args);
  };
  const saving = f.request("/api/saves", data, player, "PUT");
  try {
    await entered.promise;
    const options = { expectedSeason: 1, confirmCode: "S2", async: true };
    const accepted = await f.request("/api/admin/seasons/rollover", options, admin);
    assert.equal(accepted.response.status, 202);
    assert.equal((await f.request("/api/health")).data.currentSeason, 1);
    assert.equal((await f.request("/api/leaderboard")).response.status, 200);
    assert.equal((await f.request("/api/admin/seasons", undefined, admin)).data.rolloverJob.status, "running");
    assert.equal((await f.request("/api/admin/seasons/rollover", options, admin)).response.status, 409);
    const blocked = await f.request("/api/saves", data, player, "PUT");
    assert.equal(blocked.response.status, 503);
    assert.equal(blocked.data.code, "ROLLOVER_IN_PROGRESS");
    assert.equal(blocked.response.headers.get("retry-after"), "3");
  } finally {
    resume.resolve();
  }
  assert.equal((await saving).response.status, 200);
  await f.stores.seasons.whenIdle();
  const archived = await f.request("/api/warehouse/archive?season=1", undefined, player);
  assert.equal(archived.data.summary.opened, 6);
  assert.equal((await f.request("/api/health")).data.currentSeason, 2);

  accounts.database.exec(`
    CREATE TRIGGER reject_archive BEFORE INSERT ON season_archives
    BEGIN SELECT RAISE(ABORT, 'fixture archive failure'); END;
  `);
  const second = await f.request("/api/admin/seasons/rollover", { expectedSeason: 2, confirmCode: "S3", async: true }, admin);
  assert.equal(second.response.status, 202);
  await f.stores.seasons.whenIdle();
  const overview = (await f.request("/api/admin/seasons", undefined, admin)).data;
  assert.equal(overview.currentSeason, 2);
  assert.equal(overview.rolloverJob.status, "failed");
  assert.match(overview.rolloverJob.error, /fixture archive failure/);
  const saves = (await f.request("/api/saves", undefined, player)).data;
  assert.equal((await f.request("/api/saves", { ...data, season: 2, expectedRevision: saves.revision }, player, "PUT")).response.status, 200);
});

test("管理后台入口仅对管理员可见，普通玩家与首页源码完全不可见", async t => {
  const f = await fixture(t);
  const homeHtml = await (await fetch(f.url + "/")).text();
  assert.doesNotMatch(homeHtml, /\/admin/);
  assert.equal((await f.request("/api/health")).data.adminEntry, undefined);

  const playerReg = await f.request("/api/account/register", { username: "普通玩家", password });
  const playerCookie = { Cookie: playerReg.response.headers.get("set-cookie").split(";")[0] };
  assert.equal(playerReg.data.adminEntry, undefined);
  assert.equal((await f.request("/api/account/session", undefined, playerCookie)).data.adminEntry, undefined);
  assert.equal((await f.request("/api/health", undefined, playerCookie)).data.adminEntry, undefined);

  const adminUserReg = await f.request("/api/account/register", { username: "admin", password });
  const adminUserCookie = { Cookie: adminUserReg.response.headers.get("set-cookie").split(";")[0] };
  assert.equal(adminUserReg.data.adminEntry, "/admin");
  assert.equal((await f.request("/api/account/session", undefined, adminUserCookie)).data.adminEntry, "/admin");
  assert.equal((await f.request("/api/health", undefined, adminUserCookie)).data.adminEntry, "/admin");
  assert.equal((await f.request("/api/account/logout", {}, adminUserCookie)).data.adminEntry, undefined);

  const adminLogin = await f.request("/api/admin/login", { password });
  const adminCookieHeader = adminLogin.response.headers.get("set-cookie");
  assert.match(adminCookieHeader, /wt_silver_box_admin_session=.*; Path=\/; HttpOnly; SameSite=Lax/);
  const adminCookie = { Cookie: adminCookieHeader.split(";")[0] };
  assert.equal((await f.request("/api/health", undefined, adminCookie)).data.adminEntry, "/admin");
  assert.equal((await f.request("/api/admin/service", undefined, adminCookie)).response.status, 200);
  const adminLogout = await f.request("/api/admin/logout", {}, adminCookie);
  assert.match(adminLogout.response.headers.get("set-cookie"), /Max-Age=0/);
  assert.equal((await f.request("/api/health", undefined, adminCookie)).data.adminEntry, undefined);
});
