import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const source = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
test("离线缓存包含首页当前版本的全部脚本和样式", async () => {
  const html = await readFile(new URL("../public/index.html", import.meta.url), "utf8");
  const refs = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css)\?v=[^"]+)"/g)].map(match => "./" + match[1]);
  const cached = new Set(JSON.parse(source.match(/const PRECACHE = (\[[\s\S]*?\]);/)[1]));
  assert.ok(refs.length > 0);
  for (const url of refs) assert.ok(cached.has(url), url);
});
test("离线缓存只接管主站页面，API、后台和未知路径不污染首页", () => {
  const handlers = {};
  runInNewContext(source, { URL, self: { location: { origin: "https://fixture.example" }, addEventListener: (name, action) => { handlers[name] = action; } } });
  for (const pathname of ["/api/saves", "/api/admin/users", "/admin", "/admin.html", "/admin.js", "/admin.css", "/service-status.js", "/unknown"]) {
    let intercepted = false;
    handlers.fetch({ request: { method: "GET", url: `https://fixture.example${pathname}`, mode: pathname.endsWith(".js") || pathname.endsWith(".css") ? "no-cors" : "navigate" }, respondWith() { intercepted = true; } });
    assert.equal(intercepted, false, pathname);
  }
});

test('关闭提示页直接显示网络 503，不缓存也不回退到已缓存的抽奖首页', async () => {
  const handlers = {}; let writes = 0, matches = 0;
  const closed = { ok: false, status: 503, headers: { get: key => key === 'content-type' ? 'text/html' : 'disabled' }, clone() { return this; } };
  runInNewContext(source, { URL, self: { location: { origin: 'https://fixture.example' }, addEventListener: (name, action) => { handlers[name] = action; } }, fetch: async () => closed, caches: { open: async () => ({ put: async () => writes++, match: async () => matches++ }) } });
  let response; handlers.fetch({ request: { method: 'GET', url: 'https://fixture.example/', mode: 'navigate' }, respondWith(promise) { response = promise; } });
  assert.equal((await response).status, 503); assert.equal(writes, 0); assert.equal(matches, 0);
});

test("更新只清理本应用旧缓存，不删除其他应用缓存", async () => {
  const handlers = {}, deleted = [];
  const scope = { self: { addEventListener: (name, action) => { handlers[name] = action; }, clients: { claim: async () => {} } }, caches: { keys: async () => ["silver-box-old", "another-app-cache"], delete: async name => deleted.push(name) } };
  runInNewContext(source, scope);
  let done; handlers.activate({ waitUntil: promise => { done = promise; } }); await done;
  assert.deepEqual(deleted, ["silver-box-old"]);
});
