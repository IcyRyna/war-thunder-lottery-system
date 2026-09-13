import path from "node:path";
import { readJson, writeJsonAtomic } from "./atomic-json.mjs";
import { withFileLock } from "./file-lock.mjs";

export class PresenceStore {
  constructor(dataDir, ttlMs) {
    this.file = path.join(dataDir, "presence.json");
    this.lock = path.join(dataDir, ".locks", "presence.lock");
    this.ttlMs = ttlMs;
  }

  async heartbeat(sessionId, now = Date.now()) {
    if (!/^[a-zA-Z0-9_-]{12,96}$/.test(sessionId)) throw new Error("Invalid session id");
    return withFileLock(this.lock, async () => {
      const entries = await readJson(this.file, {});
      const active = Object.fromEntries(Object.entries(entries).filter(([, seen]) => Number(seen) > now - this.ttlMs));
      active[sessionId] = now;
      await writeJsonAtomic(this.file, active);
      return Object.keys(active).length;
    });
  }

  async count(now = Date.now()) {
    return withFileLock(this.lock, async () => {
      const entries = await readJson(this.file, {});
      const active = Object.fromEntries(Object.entries(entries).filter(([, seen]) => Number(seen) > now - this.ttlMs));
      if (Object.keys(active).length !== Object.keys(entries).length) await writeJsonAtomic(this.file, active);
      return Object.keys(active).length;
    });
  }
}
