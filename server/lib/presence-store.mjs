export class PresenceStore {
  #sessions = new Map();

  constructor(ttlMs) { this.ttlMs = ttlMs; }

  heartbeat(sessionId, now = performance.now()) {
    if (!/^[a-zA-Z0-9_-]{12,96}$/.test(sessionId)) throw new Error("Invalid session id");
    // Refresh insertion order so expired sessions are always at the front.
    this.#sessions.delete(sessionId);
    this.#sessions.set(sessionId, now);
    return this.count(now);
  }

  count(now = performance.now()) {
    for (const [id, seen] of this.#sessions) {
      if (seen > now - this.ttlMs) break;
      this.#sessions.delete(id);
    }
    return this.#sessions.size;
  }
}

