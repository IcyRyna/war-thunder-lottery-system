import path from "node:path";
import { readJson, writeJsonAtomic } from "./atomic-json.mjs";

const EMPTY = Object.freeze({ id: "", title: "", message: "", published: false, updatedAt: 0 });
const PUBLIC_CACHE_MS = 5000;

function cleanText(value, maximum) {
  return String(value ?? "").replace(/\r\n?/g, "\n").trim().slice(0, maximum);
}

export class AnnouncementStore {
  constructor(dataDir) {
    this.file = path.join(dataDir, "announcement.json");
    this.pending = Promise.resolve();
    this.publicCache = null;
  }

  async exclusively(operation) {
    let release;
    const previous = this.pending;
    this.pending = new Promise((resolve) => { release = resolve; });
    await previous;
    try { return await operation(); } finally { release(); }
  }

  async read() {
    const value = await readJson(this.file, EMPTY);
    return {
      id: String(value?.id ?? ""),
      title: cleanText(value?.title, 80),
      message: cleanText(value?.message, 500),
      published: Boolean(value?.published),
      updatedAt: Math.max(0, Number(value?.updatedAt) || 0)
    };
  }

  async current() {
    const now = performance.now();
    if (!this.publicCache || now >= this.publicCache.expiresAt) {
      const value = this.read().then((item) => item.published && item.message ? item : EMPTY);
      this.publicCache = { value, expiresAt: now + PUBLIC_CACHE_MS };
    }
    const cache = this.publicCache;
    try {
      return { ...await cache.value };
    } catch (error) {
      if (this.publicCache === cache) this.publicCache = null;
      throw error;
    }
  }

  async update(payload, now = Date.now()) {
    return this.exclusively(async () => {
      const title = cleanText(payload?.title, 80);
      const message = cleanText(payload?.message, 500);
      const published = Boolean(payload?.published) && Boolean(message);
      const next = { id: `${now}-${Math.random().toString(36).slice(2, 8)}`, title, message, published, updatedAt: now };
      await writeJsonAtomic(this.file, next);
      this.publicCache = null;
      return next;
    });
  }
}
