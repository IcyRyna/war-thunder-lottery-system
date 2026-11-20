import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const source = await readFile(path.join(root, "public/client-sync.js"), "utf8");
const seed = (opened = 0) => ({ schemaVersion: 1, activeId: "save-1", slots: { "save-1": { id: "save-1", name: "存档 1", updatedAt: 1, state: { balance: 10000000, totalOpened: opened, totalSpent: opened * 60000, epicOrBetter: 0, records: [], inventory: [] } } } });
function serverState() { return { online: true, serviceEnabled: true, revision: 0, collection: null, username: "alice", putCount: 0, requests: [] }; }
async function client(server, cache = new Map()) {
  const elements = new Map(), events = new Map(), timers = new Map(), intervals = new Map();
  let nextTimer = 0, current = seed(), cloud;
  const element = id => {
    if (!elements.has(id)) elements.set(id, { textContent: "", value: "", hidden: false, disabled: false, handlers: {}, classList: { toggle() {} }, querySelector() { return this; }, addEventListener(name, action) { this.handlers[name] = action; } });
    return elements.get(id);
  };
  const fetch = async (url, options) => {
    server.requests.push(url);
    if (!server.online) throw new TypeError("Offline");
    let status = 200, data = {};
    if (url === "/api/health") data = { localOnly: false, serviceEnabled: server.serviceEnabled, saveSync: server.saveSync, ...server.seasonMeta };
    else if (!server.serviceEnabled) { status = 503; data = { error: '玩家服务已关闭', code: 'SERVICE_DISABLED' }; }
    else if (url === "/api/account/session") {
      if (server.username) data = { username: server.username };
      else { status = 401; data = { code: "AUTH_REQUIRED" }; }
    } else if (url === "/api/account/register") {
      server.username = JSON.parse(options.body).username;
      data = { username: server.username };
    } else if (url === "/api/account/logout") server.username = null;
    else if (url === "/api/saves/sync") {
      const payload = JSON.parse(options.body);
      server.lastSync = payload;
      data = { revision: ++server.revision, counts: server.syncCounts };
    } else if (url === "/api/saves" && options.method === "PUT") {
      server.putCount++;
      if (server.hold) await server.hold;
      const payload = JSON.parse(options.body);
      if (payload.expectedRevision !== server.revision) { status = 409; data = { error: "Conflict", code: "SAVE_CONFLICT" }; }
      else { server.collection = payload.collection; data = { collection: server.collection, revision: ++server.revision }; }
    } else if (url === "/api/saves") data = { collection: server.collection, revision: server.revision };
    else if (url === "/api/presence") data = { online: 1 };
    else if (url === "/api/announcement") data = { published: false };
    else if (url.startsWith("/api/leaderboard?")) data = server.seasonMeta;
    return { ok: status === 200, status, headers: { get: () => null }, json: async () => structuredClone(data) };
  };
  const window = { addEventListener: (name, action) => events.set(name, action), LotteryUI: { openDialog() {}, closeDialog() {} } };
  const scope = { window, document: { getElementById: element }, localStorage: { getItem: key => cache.get(key) ?? null, setItem: (key, value) => cache.set(key, value) }, fetch, AbortSignal, crypto: { randomUUID: () => "fixture-browser-session" }, Date, setInterval: (action, delay) => { intervals.set(++nextTimer, { action, delay }); return nextTimer; }, clearInterval: id => intervals.delete(id), setTimeout: action => { timers.set(++nextTimer, action); return nextTimer; }, clearTimeout: id => timers.delete(id) };
  runInNewContext(source, scope); cloud = window.LotteryCloud;
  const adapter = {
    storageAvailable: () => true,
    getCollection: () => structuredClone(current),
    getScopedCollection: () => { const data = cache.get(cloud.storageKey("saves")); return data ? JSON.parse(data) : null; },
    setCollection: value => { current = structuredClone(value); cache.set(cloud.storageKey("saves"), JSON.stringify(current)); },
    getProfile: () => ({ opened: current.slots["save-1"].state.totalOpened, spent: 0, epic: 0 }),
    renderLeaderboard() {}, toast() {}, updateAvailability() {}
  };
  await cloud.init(adapter);
  const change = opened => { adapter.setCollection(seed(opened)); cloud.markDirty(); };
  return { cloud, cache, element, current: () => current, change, events, intervals, timers };
}

test("新版同步只发送有变动的槽位和奖品行，并在一次请求中提交成绩", async () => {
  const server = serverState();
  server.saveSync = 1;
  server.revision = 1;
  server.collection = seed(1);
  const main = server.collection.slots["save-1"];
  main.state.records = [{ name: "旧奖励", time: 1 }];
  main.state.inventory = [{ name: "旧奖励", quantity: 1, time: 1 }];
  server.collection.slots.cold = { ...structuredClone(main), id: "cold" };
  server.syncCounts = { "save-1": [2, 1], cold: [1, 1] };
  const c = await client(server);
  const next = structuredClone(c.current());
  const nextState = next.slots["save-1"].state;
  nextState.records.unshift({ name: "新奖励", time: 2 });
  nextState.inventory[0].quantity = 2;
  c.cloud.replaceCollection(next);
  await c.cloud.flush();
  assert.deepEqual(Object.keys(server.lastSync.changes), ["save-1"]);
  assert.deepEqual(server.lastSync.changes["save-1"].state.records, { length: 2, offset: 1, edits: [[0, nextState.records[0]]] });
  assert.deepEqual(server.lastSync.changes["save-1"].state.inventory, nextState.inventory);
  assert.equal(server.lastSync.expectedRevision, 1);
  assert.equal(server.lastSync.score.opened, 1);
  assert.equal(server.requests.filter(route => route === "/api/saves/sync").length, 1);
  assert.ok(!server.requests.includes("/api/leaderboard"));
  assert.equal(server.putCount, 0);
});

test('关闭时只检查健康状态，不登录或同步，恢复后继续账号云存档', async () => {
  const server = serverState(); server.serviceEnabled = false; server.collection = seed(20); server.revision = 3;
  const c = await client(server);
  assert.equal(c.cloud.canPlay(), false); assert.equal(c.element('serviceClosedNotice').hidden, false);
  assert.deepEqual(server.requests, ['/api/health']); assert.equal(server.putCount, 0);
  assert.deepEqual([...c.intervals.values()].map(v => v.delay), [60000]);
  await c.cloud.checkService(); assert.equal(server.putCount, 0);
  server.serviceEnabled = true; await c.cloud.checkService();
  assert.equal(c.cloud.canPlay(), true); assert.equal(c.element('serviceClosedNotice').hidden, true);
  assert.equal(c.current().slots['save-1'].state.totalOpened, 20);
  assert.deepEqual([...c.intervals.values()].map(v => v.delay), [25000]);
});

test('在线关闭停止心跳和同步重试，重载与恢复保留未同步进度及冲突保护', async () => {
  const server = serverState(); server.collection = seed(10); server.revision = 1;
  const c = await client(server); c.change(15); server.serviceEnabled = false; await c.cloud.flush();
  assert.equal(c.cloud.canPlay(), false); assert.equal(c.timers.size, 0);
  assert.deepEqual([...c.intervals.values()].map(v => v.delay), [60000]);
  assert.equal(JSON.parse(c.cache.get('wt-cloud-meta:alice')).dirty, true);
  const resumed = await client(server, c.cache);
  assert.equal(resumed.current().slots['save-1'].state.totalOpened, 15);
  assert.equal(server.putCount, 0);
  server.serviceEnabled = true; server.collection = seed(20); server.revision = 2;
  await resumed.cloud.checkService(); await resumed.cloud.flush();
  assert.equal(resumed.element('cloudConflict').hidden, false);
  assert.equal(resumed.current().slots['save-1'].state.totalOpened, 15);
  assert.equal(server.collection.slots['save-1'].state.totalOpened, 20);
  assert.equal(server.putCount, 0);
});

test("首次登录优先云端，本地种子备份，不覆盖已有云存档", async () => {
  const server = serverState(); server.collection = seed(20); server.revision = 3;
  const c = await client(server);
  assert.equal(c.current().slots["save-1"].state.totalOpened, 20);
  assert.equal(server.putCount, 0);
  assert.equal(JSON.parse(c.cache.get("wt-save-backup:alice:before-cloud")).collection.slots["save-1"].state.totalOpened, 0);
});

test("已登录页面从排行榜发现换季后会重新读取云存档，旧赛季待同步进度留在原范围", async () => {
  const server = serverState(); server.collection = seed(20); server.revision = 3;
  const c = await client(server); c.change(25);
  server.seasonMeta = { currentSeason: 2, seasons: [{ id: 1, status: "sealed" }, { id: 2, status: "active" }] };
  server.collection = seed(1); server.revision = 4;
  await c.cloud.loadLeaderboard(1);
  assert.equal(c.cloud.currentSeason(), 2);
  assert.equal(c.current().slots["save-1"].state.totalOpened, 1);
  assert.equal(JSON.parse(c.cache.get("wt-cloud-meta:alice")).dirty, true);
  assert.equal(JSON.parse(c.cache.get("saves:account:alice")).slots["save-1"].state.totalOpened, 25);
  c.change(2);
  await c.cloud.flush();
  assert.equal(c.element("cloudConflict").hidden, true);
  assert.equal(server.collection.slots["save-1"].state.totalOpened, 2);
  assert.equal(server.revision, 5);
});

test("断网进度持久化，重新加载后恢复并重试同步", async () => {
  const server = serverState(); server.collection = seed(20); server.revision = 3;
  const c = await client(server); c.change(25); server.online = false; await c.cloud.flush();
  assert.equal(c.current().slots["save-1"].state.totalOpened, 25);
  assert.equal(JSON.parse(c.cache.get("wt-cloud-meta:alice")).dirty, true);
  server.online = true;
  const restored = await client(server, c.cache); await restored.cloud.flush();
  assert.equal(server.collection.slots["save-1"].state.totalOpened, 25);
  assert.equal(JSON.parse(c.cache.get("wt-cloud-meta:alice")).dirty, false);
});

test("跨设备冲突不自动覆盖，明确选择云端或本地后继续", async () => {
  const server = serverState(); server.collection = seed(10); server.revision = 1;
  const first = await client(server), second = await client(server);
  first.change(20); await first.cloud.flush();
  second.change(15); await second.cloud.flush();
  assert.equal(second.element("cloudConflict").hidden, false);
  assert.equal(server.collection.slots["save-1"].state.totalOpened, 20);
  await second.element("loadCloudButton").handlers.click();
  assert.equal(second.current().slots["save-1"].state.totalOpened, 20);
  assert.equal(second.element("cloudConflict").hidden, true);
  first.change(25); second.change(30); await first.cloud.flush(); await second.cloud.flush();
  await second.element("replaceCloudButton").handlers.click();
  assert.equal(server.collection.slots["save-1"].state.totalOpened, 30);
  assert.ok(second.cache.has("wt-save-backup:alice:conflict"));
});

test("同步串行运行，进行中的请求不会丢掉后续修改", async () => {
  const server = serverState(); server.collection = seed(1); server.revision = 1;
  const c = await client(server); c.change(2);
  let release; server.hold = new Promise(resolve => { release = resolve; });
  const inFlight = c.cloud.flush(); c.change(3);
  const duplicate = c.cloud.flush(); assert.equal(server.putCount, 1);
  release(); await Promise.all([inFlight, duplicate]); server.hold = null; await c.cloud.flush();
  assert.equal(server.putCount, 2); assert.equal(server.collection.slots["save-1"].state.totalOpened, 3);
});

test("浏览器存档刷新保留，切换与删除当前槽不会覆盖其他存档", async () => {
  const app = await readFile(path.join(root, "public/app.js"), "utf8");
  const cache = new Map(), native = { getItem: key => cache.get(key) ?? null, setItem: (key, value) => cache.set(key, value) };
  const fragments = [app.slice(app.indexOf("const CONFIG"), app.indexOf("const BOXES")), app.slice(app.indexOf("function browserStorage"), app.indexOf("function loadCustomOddsSettings")), app.slice(app.indexOf("function initialState"), app.indexOf("let renamingSaveId"))];
  function boot() {
    const scope = { window: { localStorage: native, LotteryCloud: { storageKey: key => key, markDirty() {} } }, Date, DEFAULT_BOX_ID: "military-survival-2026", compactInventory: items => items };
    runInNewContext(`let saveCollectionCache=null;let state;${fragments.join("\n")}\nwindow.api={loadSaveCollection,persistSaveCollection,readActiveSave,writeActiveSave};`, scope);
    return scope.window.api;
  }
  let api = boot(); const collection = api.loadSaveCollection();
  collection.slots["save-1"].state.totalOpened = 20;
  collection.slots["save-2"] = { id: "save-2", name: "存档 2", state: seed(5).slots["save-1"].state };
  collection.activeId = "save-2"; api.persistSaveCollection(collection);
  api = boot(); assert.equal(api.readActiveSave().totalOpened, 5);
  const stored = api.loadSaveCollection(); delete stored.slots["save-2"]; stored.activeId = "save-1"; api.persistSaveCollection(stored);
  assert.equal(boot().readActiveSave().totalOpened, 20);
});

test("游客跨标签共用 100 箱，失败不计数，第 100 箱正常交付", async () => {
  const server = serverState(); server.username = null;
  const first = await client(server);
  assert.equal(first.cloud.guestRemaining(), 100);
  assert.equal(await first.cloud.requestOpening(10, () => false), false);
  assert.equal(first.cloud.guestRemaining(), 100);
  const draw = c => (count, last) => {
    const opened = c.current().slots["save-1"].state.totalOpened + count;
    c.change(opened);
    assert.equal(last, opened === 100);
    return true;
  };
  for (let i = 0; i < 9; i++) await first.cloud.requestOpening(10, draw(first));
  const other = await client(server, first.cache);
  await first.cloud.requestOpening(7, draw(first));
  await other.cloud.requestOpening(10, draw(other));
  assert.equal(other.current().slots["save-1"].state.totalOpened, 100);
  assert.equal(first.cloud.guestRemaining(), 0);
  assert.equal(await first.cloud.requestOpening(1, () => assert.fail("已用完额度")), false);
  assert.match(first.element("accountReason").textContent, /100/);
  const restored = await client(server, first.cache);
  assert.equal(restored.cloud.guestRemaining(), 0);
  assert.equal(server.putCount, 0);
});

test("中文名注册承接最新游客进度，登录后解除游客额度，退出恢复游客记录", async () => {
  const server = serverState(); server.username = null;
  const c = await client(server);
  await c.cloud.requestOpening(8, n => { c.change(n); return true; });
  c.element("registerTab").handlers.click();
  assert.match(c.element("accountUsernameLabel").textContent, /中文名/);
  c.element("accountUsername").value = "银狮玩家";
  await c.element("accountForm").handlers.submit({preventDefault() {}});
  assert.equal(c.cloud.guestRemaining(), null);
  assert.equal(server.collection.slots["save-1"].state.totalOpened, 8);
  await c.cloud.requestOpening(10, n => { c.change(8 + n); return true; });
  await c.element("accountLogoutButton").handlers.click();
  assert.equal(c.cloud.guestRemaining(), 92);
  assert.equal(c.current().slots["save-1"].state.totalOpened, 8);
});

test("切换到 S2 赛季后：本地缓存按赛季隔离、游客重置 100 抽且 S1 脏缓存不污染 S2 云端", async () => {
  const server = serverState();
  server.username = null;
  server.currentSeason = 1;
  const cache = new Map();
  const s1Guest = await client({
    ...server,
    requests: [],
    username: null
  }, cache);
  // 模拟 S1 游客用完 100 抽并积累存档
  await s1Guest.cloud.requestOpening(100, (n) => { s1Guest.change(n); return true; });
  assert.equal(s1Guest.cloud.guestRemaining(), 0);
  assert.ok(cache.has("saves"));
  // 模拟已登录账号也在 S1 有未同步缓存
  cache.set("wt-cloud-meta:alice", JSON.stringify({ revision: 2, dirty: true }));
  cache.set("saves:account:alice", JSON.stringify(seed(99)));

  // 现在服务端开启 S2
  const scope = { window: { localStorage: { getItem: k => cache.get(k) ?? null, setItem: (k, v) => cache.set(k, v) }, addEventListener() {}, LotteryUI: { openDialog() {}, closeDialog() {} } }, document: { getElementById: (id) => ({ id, textContent: "", value: "", hidden: false, disabled: false, classList: { toggle() {} }, querySelector() { return this; }, addEventListener() {} }) }, AbortSignal, crypto: { randomUUID: () => "s2-session" }, Date, setInterval: () => 1, clearInterval() {}, setTimeout: () => 1, clearTimeout() {} };
  scope.fetch = async (url, options = {}) => {
    if (url === "/api/health") return { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ localOnly: false, serviceEnabled: true, currentSeason: 2, seasons: [{ id: 1, code: "S1", status: "sealed" }, { id: 2, code: "S2", status: "active" }] }) };
    if (url === "/api/account/session") return server.username ? { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ username: server.username }) } : { ok: false, status: 401, headers: { get: () => null }, json: async () => ({ code: "AUTH_REQUIRED" }) };
    if (url === "/api/saves" && options.method === "PUT") {
      const body = JSON.parse(options.body);
      server.collection = body.collection;
      server.revision++;
      return { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ collection: server.collection, revision: server.revision }) };
    }
    if (url === "/api/saves") return { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ collection: null, revision: 1 }) };
    return { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ online: 1, published: false }) };
  };
  runInNewContext(source, scope);
  let s2Current = seed(0);
  await scope.window.LotteryCloud.init({
    storageAvailable: () => true,
    createInitialCollection: () => seed(0),
    getCollection: () => structuredClone(s2Current),
    getScopedCollection: () => { const raw = cache.get(scope.window.LotteryCloud.storageKey("saves")); return raw ? JSON.parse(raw) : null; },
    setCollection: (value) => { s2Current = structuredClone(value); cache.set(scope.window.LotteryCloud.storageKey("saves"), JSON.stringify(s2Current)); },
    getProfile: () => ({ opened: 0, spent: 0, epic: 0 }),
    renderLeaderboard() {}, toast() {}, updateAvailability() {}
  });
  // S2 游客重获 100 抽且 S1 本地缓存保持原样未被篡改
  assert.equal(scope.window.LotteryCloud.currentSeason(), 2);
  assert.equal(scope.window.LotteryCloud.guestRemaining(), 100);
  assert.equal(JSON.parse(cache.get("saves")).slots["save-1"].state.totalOpened, 100);
  assert.equal(s2Current.slots["save-1"].state.totalOpened, 0);
});
