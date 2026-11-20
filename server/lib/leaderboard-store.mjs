import path from "node:path";
import { readJson } from "./atomic-json.mjs";

const USERNAME_PATTERN = /^[\p{L}\p{N}_ -]{2,18}$/u;
const ACTIVE = "opened >= 1000 AND epic > 0";
const ORDERS = {
  shipped: ["epic", "spent", "opened"],
  rate: ["rate", "epic", "opened"]
};
const DESC = columns => columns.map(column => column + " DESC").join(", ");
const mask = name => {
  const chars = [...name];
  return chars[0] + "***" + chars.at(-1);
};

export class LeaderboardStore {
  static async open(database, dataDir) {
    database.exec(`
      CREATE TABLE IF NOT EXISTS leaderboard (
        username TEXT PRIMARY KEY, opened INTEGER NOT NULL, epic INTEGER NOT NULL,
        spent INTEGER NOT NULL, updatedAt INTEGER NOT NULL,
        rate REAL GENERATED ALWAYS AS (CASE WHEN opened > 0 THEN 1.0 * epic / opened ELSE 0 END) VIRTUAL
      );
      CREATE INDEX IF NOT EXISTS leaderboard_expiry ON leaderboard(updatedAt);
      CREATE TABLE IF NOT EXISTS archived_leaderboards (
        season INTEGER PRIMARY KEY,
        players INTEGER NOT NULL,
        shipped_json TEXT NOT NULL,
        rate_json TEXT NOT NULL,
        all_entries_json TEXT NOT NULL DEFAULT '[]',
        sealed_at INTEGER NOT NULL
      );
    `);
    for (const [name, columns] of Object.entries(ORDERS)) {
      database.exec(`CREATE INDEX IF NOT EXISTS leaderboard_${name} ON leaderboard(${DESC(columns)}) WHERE ${ACTIVE}`);
    }
    const store = new LeaderboardStore(database);
    const version = "leaderboard-json-import-v1";
    const imported = database.prepare("SELECT 1 FROM account_meta WHERE key=?");
    if (!imported.get(version)) {
      const legacy = await readJson(path.join(dataDir, "leaderboard.json"), { players: {} });
      if (!legacy.players || typeof legacy.players !== "object" || Array.isArray(legacy.players)) throw new Error("Invalid leaderboard.json");
      database.exec("BEGIN IMMEDIATE");
      try {
        if (!imported.get(version)) {
          for (const player of Object.values(legacy.players)) {
            if (!player || !USERNAME_PATTERN.test(player.username)) continue;
            const { username, opened, spent, epic } = store.validate(player);
            if (!Number.isSafeInteger(player.updatedAt)) throw new Error("Invalid leaderboard timestamp");
            store.upsert.run(username, opened, spent, epic, player.updatedAt);
          }
          database.prepare("INSERT INTO account_meta(key,value) VALUES (?,?)").run(version, new Date().toISOString());
        }
        database.exec("COMMIT");
      } catch (error) {
        database.exec("ROLLBACK");
        throw error;
      }
    }
    return store;
  }

  constructor(database) {
    this.ttl = 90 * 86400000;
    this.upsert = database.prepare(`
      INSERT INTO leaderboard(username,opened,spent,epic,updatedAt) VALUES(?,?,?,?,?)
      ON CONFLICT(username) DO UPDATE SET opened=max(opened,excluded.opened),
        epic=max(epic,excluded.epic), spent=max(spent,excluded.spent), updatedAt=excluded.updatedAt
    `);
    this.expire = database.prepare("DELETE FROM leaderboard WHERE updatedAt < ?");
    this.count = database.prepare("SELECT count(*) AS n FROM leaderboard");
    this.oldest = database.prepare("SELECT min(updatedAt) AS t FROM leaderboard");
    this.archivedLookup = database.prepare("SELECT season, players, shipped_json, rate_json, sealed_at FROM archived_leaderboards WHERE season = ?");
    this.allEntries = database.prepare("SELECT username, opened, spent, epic, updatedAt, rate FROM leaderboard ORDER BY epic DESC, spent DESC, opened DESC");
    this.boards = Object.fromEntries(Object.entries(ORDERS).map(([name, columns]) => [
      name, database.prepare(`SELECT username,opened,spent,epic,updatedAt,rate FROM leaderboard WHERE ${ACTIVE} ORDER BY ${DESC(columns)}`)
    ]));
    this.nextExpiry = 0;
    this.cached = null;
  }

  resetCache() {
    this.nextExpiry = 0;
    this.cached = null;
  }

  snapshotEntries() {
    return this.allEntries.all();
  }

  archivedRankings(season) {
    const row = this.archivedLookup.get(season);
    if (!row) return null;
    const sealedAt = new Date(Number(row.sealed_at) || 0).toISOString();
    return {
      season: Number(row.season),
      status: "sealed",
      readonly: true,
      sealedAt,
      players: Number(row.players) || 0,
      shipped: JSON.parse(row.shipped_json || "[]"),
      rate: JSON.parse(row.rate_json || "[]"),
      updatedAt: sealedAt
    };
  }

  validate(payload) {
    const username = String(payload?.username ?? "");
    const opened = Number(payload?.opened), spent = Number(payload?.spent), epic = Number(payload?.epic);
    if (!USERNAME_PATTERN.test(username) || ![opened, spent, epic].every(n => Number.isSafeInteger(n) && n >= 0)
        || opened > 10000000 || spent > 1e15 || epic > opened) {
      throw Object.assign(new Error("Invalid leaderboard payload"), { statusCode: 400 });
    }
    return { username, opened, spent, epic };
  }

  prune(now) {
    if (now < this.nextExpiry) return;
    this.expire.run(now - this.ttl);
    const first = this.oldest.get().t;
    this.nextExpiry = first === null ? Infinity : first + this.ttl + 1;
    this.cached = null;
  }

  record(payload, now = Date.now()) {
    const { username, opened, spent, epic } = this.validate(payload);
    this.prune(now);
    this.upsert.run(username, opened, spent, epic, now);
    this.nextExpiry = Math.min(this.nextExpiry, now + this.ttl + 1);
    this.cached = null;
  }

  submit(payload, now = Date.now()) {
    this.record(payload, now);
    return this.rankings(now);
  }

  top(name) {
    const fields = ORDERS[name];
    const result = [];
    let tied = [];
    const flush = () => {
      tied.sort((a, b) => a.username.localeCompare(b.username));
      result.push(...tied.slice(0, 20 - result.length));
    };
    // Read the boundary tie group too, preserving the original masked-name tie break.
    for (const row of this.boards[name].iterate()) {
      if (tied.length && fields.some(field => tied[0][field] !== row[field])) {
        flush();
        if (result.length === 20) return result;
        tied = [];
      }
      row.username = mask(row.username);
      tied.push(row);
    }
    flush();
    return result;
  }

  rankings(now = Date.now()) {
    this.prune(now);
    this.cached ??= { players: this.count.get().n, shipped: this.top("shipped"), rate: this.top("rate") };
    return { ...this.cached, updatedAt: new Date(now).toISOString() };
  }
}
