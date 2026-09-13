import { appendFile, mkdir, readdir, rm, stat } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { loadConfig } from "../server/config.mjs";
import { readJson, writeJsonAtomic } from "../server/lib/atomic-json.mjs";
import { SharedLease } from "./lease.mjs";

const config = loadConfig({ root: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..") });
const dataDir = config.sharedDataDir;
const stateFile = path.join(dataDir, "sync-state.json");
const logDir = path.join(dataDir, "logs");
const logFile = path.join(logDir, "sync.jsonl");
const heartbeatFile = path.join(dataDir, "worker-heartbeat.json");
const enabled = String(process.env.WORKER_ENABLED ?? "false").toLowerCase() === "true";
const heartbeatMs = Math.max(20, Math.min(30, Number(process.env.WORKER_HEARTBEAT_SECONDS ?? 25))) * 1000;
const incrementalMs = Math.max(60, Number(process.env.SYNC_INCREMENTAL_INTERVAL_SECONDS ?? 60)) * 1000;
const statusMs = Math.max(3600, Number(process.env.SYNC_STATUS_INTERVAL_SECONDS ?? 3600)) * 1000;
const timeoutMs = Math.max(1000, Number(process.env.SYNC_TIMEOUT_SECONDS ?? 30) * 1000);
const maxRetries = Math.max(0, Math.min(8, Number(process.env.SYNC_MAX_RETRIES ?? 3)));
const maxPages = Math.max(1, Math.min(100, Number(process.env.SYNC_MAX_PAGES ?? 10)));
const retentionMs = Math.max(1, Number(process.env.SYNC_RETENTION_DAYS ?? 30)) * 86_400_000;
const ownerId = `${process.pid}-${randomUUID()}`;
const lease = new SharedLease(dataDir, "external-sync", ownerId, heartbeatMs * 3);
let stopped = false;

await mkdir(logDir, { recursive: true });
await mkdir(path.join(dataDir, ".locks"), { recursive: true });
await mkdir(path.join(dataDir, "leases"), { recursive: true });

const sleep = (ms, signal) => new Promise((resolve) => {
  const timer = setTimeout(resolve, ms);
  signal?.addEventListener("abort", () => { clearTimeout(timer); resolve(); }, { once: true });
});

async function log(event, details = {}) {
  await appendFile(logFile, `${JSON.stringify({ time: new Date().toISOString(), event, ...details })}\n`, "utf8");
}

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`HTTP ${response.status} from ${url}`);
  return response.json();
}

async function retry(operation, signal) {
  let error;
  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try { return await operation(attempt); } catch (candidate) {
      error = candidate;
      if (signal.aborted || attempt === maxRetries) break;
      await sleep(Math.min(10_000, 500 * (2 ** attempt)) + Math.floor(Math.random() * 250), signal);
    }
  }
  throw error;
}

async function syncSource(source, state, signal) {
  let cursor = state.cursors?.[source] ?? "";
  let pages = 0;
  do {
    const separator = source.includes("?") ? "&" : "?";
    const url = `${source}${separator}limit=100${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`;
    const payload = await retry(() => fetchJson(url, signal), signal);
    cursor = String(payload.nextCursor ?? payload.next_cursor ?? "");
    pages += 1;
    if (!cursor || pages >= maxPages) break;
  } while (!signal.aborted);
  state.cursors = { ...(state.cursors ?? {}), [source]: cursor };
  return pages;
}

async function runSync(mode) {
  if (!enabled || !(await lease.acquire())) return;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(new Error("Sync timeout")), timeoutMs);
  const renew = setInterval(() => lease.renew().catch((error) => log("lease_renew_failure", { error: error.message })), heartbeatMs);
  try {
    const state = await readJson(stateFile, { cursors: {}, lastSuccessAt: null, lastErrorAt: null, failures: 0 });
    const sources = String(process.env.SYNC_SOURCE_URLS ?? "").split(",").map((value) => value.trim()).filter(Boolean);
    let pages = 0;
    for (const source of sources) pages += await syncSource(source, state, controller.signal);
    state.lastSuccessAt = new Date().toISOString(); state.lastMode = mode; state.lastPages = pages; state.failures = 0;
    await writeJsonAtomic(stateFile, state);
    if (mode === "status") await log("sync_success", { mode, pages });
  } catch (error) {
    const state = await readJson(stateFile, { cursors: {}, failures: 0 });
    state.lastErrorAt = new Date().toISOString(); state.failures = Number(state.failures ?? 0) + 1;
    await writeJsonAtomic(stateFile, state);
    await log("sync_failure", { mode, error: error.message });
  } finally {
    clearTimeout(timeout); clearInterval(renew); await lease.release();
    await sleep(2000);
  }
}

async function cleanup() {
  const cutoff = Date.now() - retentionMs;
  for (const entry of await readdir(logDir, { withFileTypes: true })) {
    if (!entry.isFile() || entry.name === "sync.jsonl") continue;
    const file = path.join(logDir, entry.name);
    if ((await stat(file)).mtimeMs < cutoff) await rm(file, { force: true });
  }
}

process.once("SIGTERM", () => { stopped = true; });
process.once("SIGINT", () => { stopped = true; });

let nextIncremental = 0;
let nextStatus = Date.now() + statusMs;
let nextCleanup = 0;
while (!stopped) {
  const now = Date.now();
  await writeJsonAtomic(heartbeatFile, { ownerId, enabled, pid: process.pid, time: new Date().toISOString() });
  if (enabled && now >= nextIncremental) { await runSync("incremental"); nextIncremental = Date.now() + incrementalMs; }
  if (enabled && now >= nextStatus) { await runSync("status"); nextStatus = Date.now() + statusMs; }
  if (now >= nextCleanup) { await cleanup(); nextCleanup = Date.now() + 86_400_000; }
  await sleep(heartbeatMs);
}
await lease.release();
