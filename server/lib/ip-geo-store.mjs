import path from "node:path";
import { readJson, writeJsonAtomic } from "./atomic-json.mjs";

const CACHE_MS = 1000 * 60 * 60 * 24 * 30;
const PRIVATE_IP = /^(?:127\.|10\.|0\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.)/;
const IPV4 = /^(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;

function fallback(ip, error = "") { return { ip, country: "", region: "", city: "", label: "未知地区", updatedAt: Date.now(), error }; }
function normalize(ip, payload) {
  const country = String(payload?.country ?? "").slice(0, 80);
  const region = String(payload?.region ?? "").slice(0, 80);
  const city = String(payload?.city ?? "").slice(0, 80);
  const label = [country, region, city].filter(Boolean).join(" · ") || "未知地区";
  return { ip, country, region, city, label, updatedAt: Date.now(), error: "" };
}

export class IpGeoStore {
  constructor(dataDir, options = {}) {
    this.file = path.join(dataDir, "ip-geo.json");
    this.fetch = options.fetch ?? globalThis.fetch;
    this.pending = new Set();
    this.queue = [];
    this.running = false;
    this.data = null;
    this.readPromise = null;
    this.maxQueue = options.maxQueue ?? 100;
  }

  async read() {
    if (this.data) return this.data;
    this.readPromise ??= readJson(this.file, { entries: {} }).then((data) => {
      data.entries ??= {};
      this.data = data;
      return data;
    }).finally(() => { this.readPromise = null; });
    return this.readPromise;
  }

  validIp(ip) { return IPV4.test(ip) && !PRIVATE_IP.test(ip); }

  async lookup(ip) {
    const data = await this.read();
    const cached = data.entries[ip];
    if (cached && Number(cached.updatedAt) > Date.now() - CACHE_MS) return cached;
    if (!this.validIp(ip)) return fallback(ip, "private-or-invalid");
    this.enqueue(ip);
    return cached || { ip, country: "", region: "", city: "", label: "正在解析", updatedAt: 0, pending: true };
  }

  enqueue(ip) {
    if (this.pending.has(ip) || this.queue.length >= this.maxQueue) return;
    this.pending.add(ip);
    this.queue.push(ip);
    void this.drain();
  }

  async drain() {
    if (this.running) return;
    this.running = true;
    try {
      while (this.queue.length) {
        const ip = this.queue.shift();
        try {
          const response = await this.fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, { signal: AbortSignal.timeout(3000), headers: { Accept: "application/json" } });
          const payload = response.ok ? await response.json() : null;
          const entry = payload?.success === false ? fallback(ip, "provider-failed") : normalize(ip, payload);
          const data = await this.read();
          data.entries[ip] = entry;
          await writeJsonAtomic(this.file, data);
        } catch {
          const data = await this.read();
          data.entries[ip] = fallback(ip, "lookup-failed");
          await writeJsonAtomic(this.file, data);
        } finally {
          this.pending.delete(ip);
        }
        await new Promise((resolve) => setTimeout(resolve, 350));
      }
    } finally { this.running = false; }
  }
}
