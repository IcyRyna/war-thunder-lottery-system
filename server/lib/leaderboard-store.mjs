import path from "node:path";
import { readJson, writeJsonAtomic } from "./atomic-json.mjs";
import { withFileLock } from "./file-lock.mjs";

const USERNAME_PATTERN = /^[\p{L}\p{N}_ -]{2,18}$/u;
const MAX_OPENED = 10_000_000;
const MAX_SPENT = 1_000_000_000_000_000;
const MAX_EPIC = 10_000_000;

function nonNegativeInteger(value, maximum) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > maximum) return null;
  return parsed;
}

function publicPlayer(player) {
  const characters = [...String(player.username ?? "")];
  const username = characters.length <= 2 ? `${characters[0] ?? "*"}***${characters.at(-1) ?? "*"}` : `${characters[0]}***${characters.at(-1)}`;
  return {
    username,
    opened: player.opened,
    spent: player.spent,
    epic: player.epic,
    rate: player.opened ? player.epic / player.opened : 0,
    updatedAt: player.updatedAt
  };
}

export class LeaderboardStore {
  constructor(dataDir, options = {}) {
    this.file = path.join(dataDir, "leaderboard.json");
    this.lock = path.join(dataDir, ".locks", "leaderboard.lock");
    this.limit = options.limit ?? 20;
    this.ttlMs = options.ttlMs ?? 1000 * 60 * 60 * 24 * 90;
  }

  validate(payload) {
    const username = String(payload?.username ?? "");
    const opened = nonNegativeInteger(payload?.opened, MAX_OPENED);
    const spent = nonNegativeInteger(payload?.spent, MAX_SPENT);
    const epic = nonNegativeInteger(payload?.epic, MAX_EPIC);
    if (!USERNAME_PATTERN.test(username) || opened === null || spent === null || epic === null || epic > opened) {
      throw Object.assign(new Error("Invalid leaderboard payload"), { statusCode: 400 });
    }
    return { username, opened, spent, epic };
  }

  async submit(payload, now = Date.now()) {
    const next = this.validate(payload);
    return withFileLock(this.lock, async () => {
      const stored = await readJson(this.file, { players: {} });
      const players = stored.players && typeof stored.players === "object" ? stored.players : {};
      for (const [id, player] of Object.entries(players)) {
        if (!player || Number(player.updatedAt) < now - this.ttlMs) delete players[id];
      }
      const previous = players[next.username];
      // A stale tab must not overwrite higher progress already reported by the same browser.
      players[next.username] = {
        username: next.username,
        opened: Math.max(previous?.opened ?? 0, next.opened),
        spent: Math.max(previous?.spent ?? 0, next.spent),
        epic: Math.max(previous?.epic ?? 0, next.epic),
        updatedAt: now
      };
      await writeJsonAtomic(this.file, { players });
      return this.rankingsFromPlayers(players);
    });
  }

  async rankings(now = Date.now()) {
    return withFileLock(this.lock, async () => {
      const stored = await readJson(this.file, { players: {} });
      const players = stored.players && typeof stored.players === "object" ? stored.players : {};
      let changed = false;
      for (const [id, player] of Object.entries(players)) {
        if (!player || Number(player.updatedAt) < now - this.ttlMs) { delete players[id]; changed = true; }
      }
      if (changed) await writeJsonAtomic(this.file, { players });
      return this.rankingsFromPlayers(players);
    });
  }

  rankingsFromPlayers(players) {
    const entries = Object.values(players).filter((player) => USERNAME_PATTERN.test(String(player?.username ?? ""))).map(publicPlayer);
    const shipped = entries
      .filter((player) => player.opened >= 1000 && player.epic > 0)
      .sort((a, b) => b.epic - a.epic || b.spent - a.spent || b.opened - a.opened || a.username.localeCompare(b.username))
      .slice(0, this.limit);
    const rate = entries
      .filter((player) => player.opened >= 1000 && player.epic > 0)
      .sort((a, b) => b.rate - a.rate || b.epic - a.epic || b.opened - a.opened || a.username.localeCompare(b.username))
      .slice(0, this.limit);
    return { updatedAt: new Date().toISOString(), players: entries.length, shipped, rate };
  }
}
