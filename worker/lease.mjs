import path from "node:path";
import { readJson, writeJsonAtomic } from "../server/lib/atomic-json.mjs";
import { withFileLock } from "../server/lib/file-lock.mjs";

export class SharedLease {
  constructor(dataDir, name, ownerId, ttlMs) {
    this.file = path.join(dataDir, "leases", `${name}.json`);
    this.lock = path.join(dataDir, ".locks", `${name}-lease.lock`);
    this.ownerId = ownerId;
    this.ttlMs = ttlMs;
  }

  async acquire(now = Date.now()) {
    return withFileLock(this.lock, async () => {
      const lease = await readJson(this.file, { ownerId: null, expiresAt: 0 });
      if (lease.ownerId && lease.ownerId !== this.ownerId && Number(lease.expiresAt) > now) return false;
      await writeJsonAtomic(this.file, { ownerId: this.ownerId, acquiredAt: now, renewedAt: now, expiresAt: now + this.ttlMs });
      return true;
    });
  }

  async renew(now = Date.now()) {
    return withFileLock(this.lock, async () => {
      const lease = await readJson(this.file, { ownerId: null, expiresAt: 0 });
      if (lease.ownerId !== this.ownerId) return false;
      await writeJsonAtomic(this.file, { ...lease, renewedAt: now, expiresAt: now + this.ttlMs });
      return true;
    });
  }

  async release() {
    return withFileLock(this.lock, async () => {
      const lease = await readJson(this.file, { ownerId: null, expiresAt: 0 });
      if (lease.ownerId === this.ownerId) await writeJsonAtomic(this.file, { ownerId: null, expiresAt: 0 });
    });
  }
}
