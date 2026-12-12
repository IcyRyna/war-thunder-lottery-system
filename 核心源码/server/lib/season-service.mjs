import { Worker } from "node:worker_threads";
import { HttpError } from "./http.mjs";
import {
  jsonText,
  parseJson,
  runTransaction,
  safeProfile,
  safeStoredReward
} from "./account-store.mjs";

const SEASON_STATE_KEY = "season_state_v1";
const RARITY_ORDER = { common: 0, rare: 1, epic: 2, legendary: 3 };

function defaultSeasonState() {
  return {
    currentSeason: 1,
    seasons: [
      { id: 1, code: "S1", name: "S1 赛季", status: "active", startedAt: null, sealedAt: null }
    ]
  };
}

function higherRarity(a, b) {
  const rankA = a && a in RARITY_ORDER ? RARITY_ORDER[a] : -1;
  const rankB = b && b in RARITY_ORDER ? RARITY_ORDER[b] : -1;
  return rankB > rankA ? b : (rankA >= 0 ? a : null);
}

function mergeArchivedItem(stacks, rawItem) {
  const safe = safeStoredReward(rawItem);
  if (!safe) return;
  const { quantity, time, ...fields } = safe;
  const identity = jsonText(fields);
  const previous = stacks.get(identity);
  if (previous) {
    previous.quantity = Math.min(1_000_000, previous.quantity + quantity);
    previous.time = Math.max(previous.time, time);
  } else {
    stacks.set(identity, safe);
  }
}

export function aggregateAccountSeason(profileJson, extraJson) {
  const rawProfile = parseJson(profileJson, {});
  const extra = typeof extraJson === "string" ? parseJson(extraJson, {}) : extraJson;
  const rawSlots = extra?.saveCollection?.slots;
  const slots = rawSlots && typeof rawSlots === "object" && !Array.isArray(rawSlots) ? Object.values(rawSlots) : null;
  const stacks = new Map();

  if (slots && slots.length) {
    let opened = 0;
    let spent = 0;
    let epic = 0;
    let bestRarity = null;
    let balanceTotal = 0;
    let slotCount = 0;
    for (const slot of slots) {
      const state = slot?.state;
      if (!state || typeof state !== "object" || Array.isArray(state)) continue;
      slotCount++;
      opened += Math.max(0, Math.floor(Number(state.totalOpened) || 0));
      spent += Math.max(0, Math.floor(Number(state.totalSpent) || 0));
      epic += Math.max(0, Math.floor(Number(state.epicOrBetter) || 0));
      balanceTotal += Math.max(0, Math.floor(Number(state.balance) || 0));
      bestRarity = higherRarity(bestRarity, state.bestRarity);
      for (const item of Array.isArray(state.inventory) ? state.inventory : []) {
        mergeArchivedItem(stacks, item);
        bestRarity = higherRarity(bestRarity, item?.rarity);
      }
    }
    // Keep legacy top-level profile counts if saves were cleared/partial while profile held higher stats.
    const profile = safeProfile({ stats: rawProfile?.stats ?? rawProfile });
    opened = Math.max(opened, profile.opened);
    spent = Math.max(spent, profile.spent);
    epic = Math.max(epic, profile.epic);
    return {
      opened,
      spent,
      epic,
      bestRarity,
      slotCount,
      balanceTotal,
      inventory: [...stacks.values()]
    };
  }

  const profile = safeProfile(rawProfile);
  let bestRarity = null;
  for (const item of profile.inventory) {
    mergeArchivedItem(stacks, { ...item, displayName: item.name });
    bestRarity = higherRarity(bestRarity, item?.rarity);
  }
  return {
    opened: profile.opened,
    spent: profile.spent,
    epic: profile.epic,
    bestRarity,
    slotCount: 0,
    balanceTotal: 0,
    inventory: [...stacks.values()]
  };
}

function readSeasonState(database) {
  const row = database.prepare("SELECT value FROM account_meta WHERE key = ?").get(SEASON_STATE_KEY);
  if (!row?.value) return defaultSeasonState();
  const parsed = parseJson(row.value, null);
  if (!parsed || !Number.isSafeInteger(parsed.currentSeason) || !Array.isArray(parsed.seasons) || !parsed.seasons.length) {
    return defaultSeasonState();
  }
  return parsed;
}

export class SeasonService {
  constructor(accounts, leaderboard) {
    this.accounts = accounts;
    this.leaderboard = leaderboard;
    this.database = accounts.database;
    this.cachedState = null;
    this.rolloverJob = null;
    this.rolloverPending = null;
    this.rolloverRankings = null;
    this.activeWrites = 0;
    this.writesDrained = null;
  }

  isRollingOver() {
    return this.rolloverJob?.status === "running" || this.rolloverPending !== null;
  }

  state() {
    if (!this.cachedState) this.cachedState = readSeasonState(this.database);
    return structuredClone(this.cachedState);
  }

  assertWritableSeason(requestedSeason) {
    if (requestedSeason === undefined || requestedSeason === null || requestedSeason === "") return;
    const seasonNumber = Number(requestedSeason);
    const { currentSeason } = this.state();
    if (!Number.isSafeInteger(seasonNumber) || seasonNumber !== currentSeason) {
      throw new HttpError(409, "当前赛季已切换，请刷新页面进入新赛季", "SEASON_CHANGED");
    }
  }

  leaderboardFor(requestedSeason, now = Date.now()) {
    const currentState = this.state();
    const targetSeason = requestedSeason === undefined || requestedSeason === null || requestedSeason === ""
      ? currentState.currentSeason
      : Number(requestedSeason);
    const seasonMeta = Number.isSafeInteger(targetSeason)
      ? currentState.seasons.find((entry) => entry.id === targetSeason)
      : null;
    if (!seasonMeta) {
      throw new HttpError(404, "赛季排行榜不存在", "SEASON_NOT_FOUND");
    }
    if (targetSeason === currentState.currentSeason && seasonMeta.status === "active") {
      return {
        ...(this.rolloverRankings ?? this.leaderboard.rankings(now)),
        season: targetSeason,
        status: "active",
        readonly: false,
        sealedAt: null,
        currentSeason: currentState.currentSeason,
        seasons: currentState.seasons
      };
    }
    const archived = this.leaderboard.archivedRankings(targetSeason);
    if (!archived) {
      throw new HttpError(404, "该赛季封存榜单不存在", "SEASON_NOT_FOUND");
    }
    return {
      ...archived,
      currentSeason: currentState.currentSeason,
      seasons: currentState.seasons
    };
  }

  async playerArchive(accountKey, requestedSeason) {
    const currentState = this.state();
    const seasonId = requestedSeason === undefined || requestedSeason === null || requestedSeason === ""
      ? (currentState.seasons.find((entry) => entry.status === "sealed")?.id ?? 0)
      : Number(requestedSeason);
    const seasonMeta = Number.isSafeInteger(seasonId)
      ? currentState.seasons.find((entry) => entry.id === seasonId)
      : null;
    if (!seasonMeta) {
      throw new HttpError(404, "该赛季记录不存在", "SEASON_NOT_FOUND");
    }
    if (seasonMeta.status !== "sealed") {
      throw new HttpError(400, "当前赛季尚未封存", "SEASON_ACTIVE");
    }
    return this.accounts.exclusively(async () => {
      const row = this.database.prepare(`
        SELECT opened, spent, epic, best_rarity, slot_count, balance_total, inventory_json, sealed_at
        FROM season_archives WHERE season = ? AND account_key = ?
      `).get(seasonId, accountKey);
      const fallbackSealedAt = seasonMeta.sealedAt ? new Date(seasonMeta.sealedAt).toISOString() : null;
      if (!row) {
        return {
          exists: false,
          season: seasonId,
          status: "sealed",
          readonly: true,
          sealedAt: fallbackSealedAt,
          summary: { opened: 0, spent: 0, epic: 0, bestRarity: null, slotCount: 0, balanceTotal: 0 },
          inventory: []
        };
      }
      return {
        exists: true,
        season: seasonId,
        status: "sealed",
        readonly: true,
        sealedAt: new Date(Number(row.sealed_at) || seasonMeta.sealedAt || 0).toISOString(),
        summary: {
          opened: Number(row.opened) || 0,
          spent: Number(row.spent) || 0,
          epic: Number(row.epic) || 0,
          bestRarity: row.best_rarity || null,
          slotCount: Number(row.slot_count) || 0,
          balanceTotal: Number(row.balance_total) || 0
        },
        inventory: parseJson(row.inventory_json, [])
      };
    });
  }

  async adminUserArchive(accountKey, requestedSeason) {
    const currentState = this.state();
    const seasonId = Number(requestedSeason);
    const seasonMeta = Number.isSafeInteger(seasonId)
      ? currentState.seasons.find((entry) => entry.id === seasonId && entry.status === "sealed")
      : null;
    if (!seasonMeta) {
      throw new HttpError(404, "该赛季封存记录不存在", "SEASON_NOT_FOUND");
    }
    return this.accounts.exclusively(async () => {
      const user = this.database.prepare("SELECT key, username FROM accounts WHERE key = ?").get(String(accountKey ?? ""));
      if (!user) throw new HttpError(404, "Account not found", "NOT_FOUND");
      const archive = await Promise.resolve(this.database.prepare(`
        SELECT opened, spent, epic, best_rarity, slot_count, balance_total, inventory_json, sealed_at
        FROM season_archives WHERE season = ? AND account_key = ?
      `).get(seasonId, user.key));
      const inventory = archive ? parseJson(archive.inventory_json, []) : [];
      return {
        key: user.key,
        username: user.username,
        season: seasonId,
        readonly: true,
        exists: Boolean(archive),
        sealedAt: new Date(Number(archive?.sealed_at || seasonMeta.sealedAt || 0)).toISOString(),
        profile: {
          opened: Number(archive?.opened) || 0,
          spent: Number(archive?.spent) || 0,
          epic: Number(archive?.epic) || 0,
          bestRarity: archive?.best_rarity || null,
          slotCount: Number(archive?.slot_count) || 0,
          inventory
        }
      };
    });
  }

  async adminOverview() {
    const currentState = this.state();
    return this.accounts.exclusively(async () => {
      const totalAccounts = Number(this.database.prepare("SELECT count(*) AS c FROM accounts").get()?.c) || 0;
      const activeLeaderboardPlayers = Number(this.database.prepare("SELECT count(*) AS c FROM leaderboard").get()?.c) || 0;
      const qualifiedLeaderboardPlayers = Number(this.database.prepare("SELECT count(*) AS c FROM leaderboard WHERE opened >= 1000 AND epic > 0").get()?.c) || 0;
      return {
        ...currentState,
        nextSeason: currentState.currentSeason + 1,
        nextSeasonCode: `S${currentState.currentSeason + 1}`,
        totalAccounts,
        activeLeaderboardPlayers,
        qualifiedLeaderboardPlayers,
        rolloverJob: this.rolloverJob ? structuredClone(this.rolloverJob) : null
      };
    });
  }

  async runWrite(operation) {
    if (this.isRollingOver()) {
      const error = new HttpError(503, "正在进行赛季封存切换，请稍候刷新重试", "ROLLOVER_IN_PROGRESS");
      error.retryAfter = 3;
      throw error;
    }
    this.activeWrites++;
    try {
      return await operation();
    } finally {
      if (--this.activeWrites === 0) this.writesDrained?.();
    }
  }

  whenIdle() {
    return this.rolloverPending?.catch(() => {});
  }

  startRollover(options) {
    const { job } = this.launchRollover(options, Date.now());
    return { accepted: true, ...job };
  }

  async rollover(options, now = Date.now()) {
    return this.launchRollover(options, now).completion;
  }

  launchRollover({ expectedSeason, confirmCode } = {}, now) {
    if (this.isRollingOver()) {
      throw new HttpError(409, "赛季封存切换正在进行中，请等待完成", "ROLLOVER_IN_PROGRESS");
    }
    const { currentSeason } = this.state();
    if (!Number.isSafeInteger(expectedSeason) || expectedSeason !== currentSeason) {
      throw new HttpError(409, "当前赛季状态已变化，请刷新后再操作", "SEASON_CONFLICT");
    }
    const targetSeason = currentSeason + 1;
    const expectedConfirm = `S${targetSeason}`;
    if (String(confirmCode ?? "").trim().toUpperCase() !== expectedConfirm) {
      throw new HttpError(400, `请输入 ${expectedConfirm} 以确认封存当前赛季并开启新赛季`, "INVALID_CONFIRMATION");
    }
    const job = {
      status: "running", fromSeason: currentSeason, targetSeason,
      startedAt: new Date(now).toISOString()
    };
    this.rolloverJob = job;
    const completion = this.runRollover({ expectedSeason, expectedConfirm, now }, (result) => {
      this.rolloverJob = {
        ...job, status: "completed", completedAt: new Date().toISOString(),
        sealedAccounts: result.sealedAccounts, sealedLeaderboardPlayers: result.sealedLeaderboardPlayers, sealedAt: result.sealedAt
      };
    }).catch((error) => {
      this.rolloverJob = { ...job, status: "failed", error: error?.message || "赛季切换失败" };
      throw error;
    }).finally(() => {
      this.rolloverPending = null;
    });
    completion.catch(() => {}); // The asynchronous HTTP entry point returns before the worker settles.
    this.rolloverPending = completion;
    return { job, completion };
  }

  async runRollover(options, publish) {
    if (this.activeWrites) {
      await new Promise((resolve) => { this.writesDrained = resolve; });
      this.writesDrained = null;
    }
    this.rolloverRankings = this.leaderboard.rankings(options.now);
    let snapshotOpen = false;
    const releaseSnapshot = () => {
      if (!snapshotOpen) return;
      this.database.exec("ROLLBACK");
      snapshotOpen = false;
      this.cachedState = null;
      this.leaderboard.resetCache();
    };
    try {
      this.database.exec("BEGIN");
      snapshotOpen = true;
      readSeasonState(this.database); // Establish the WAL read snapshot before starting the writer.
      return await archiveInWorker({ ...options, file: this.accounts.databaseFile }, (result) => {
        releaseSnapshot();
        this.cachedState = { currentSeason: result.currentSeason, seasons: result.seasons };
        this.rolloverRankings = { players: 0, shipped: [], rate: [], updatedAt: result.sealedAt };
        publish(result);
      });
    } finally {
      releaseSnapshot();
      this.rolloverRankings = null;
    }
  }
}

function archiveInWorker(data, publish) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./season-rollover-worker.mjs", import.meta.url), { workerData: data });
    let result, failure;
    worker.once("message", (message) => {
      if (message.error) {
        failure = Object.assign(new Error(message.error.message), message.error);
        return;
      }
      try {
        publish(message.result);
        result = message.result;
      } catch (error) {
        failure = error;
      } finally {
        worker.postMessage("checkpoint");
      }
    });
    worker.once("error", (error) => { failure = error; });
    worker.once("exit", (code) => {
      if (result) resolve(result);
      else reject(failure ?? new Error(`赛季封存线程未返回结果，退出码 ${code}`));
    });
  });
}

export function archiveSeason(database, leaderboard, { expectedSeason, expectedConfirm, now }) {
  const nextSeason = expectedSeason + 1;
  return runTransaction(database, () => {
    const liveState = readSeasonState(database);
    if (liveState.currentSeason !== expectedSeason) {
      throw new HttpError(409, "当前赛季已完成切换，请刷新页面", "SEASON_CONFLICT");
    }
    const fromSeason = liveState.currentSeason;
    const leaderboardSnapshot = leaderboard.rankings(now);
    const allLeaderboardEntries = leaderboard.snapshotEntries();

    database.prepare(`
      INSERT INTO archived_leaderboards (season, players, shipped_json, rate_json, all_entries_json, sealed_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      fromSeason,
      leaderboardSnapshot.players,
      jsonText(leaderboardSnapshot.shipped, []),
      jsonText(leaderboardSnapshot.rate, []),
      jsonText(allLeaderboardEntries, []),
      now
    );
    database.exec("DELETE FROM leaderboard;");

    const insertArchive = database.prepare(`
      INSERT OR IGNORE INTO season_archives (
        season, account_key, opened, spent, epic, best_rarity, slot_count, balance_total, inventory_json, sealed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const updateAccount = database.prepare(`
      UPDATE accounts SET profile_json = ?, extra_json = ?, updated_at = ? WHERE key = ?
    `);
    const emptyProfileJson = jsonText(safeProfile());

    let sealedAccounts = 0;
    for (const row of database.prepare("SELECT key, profile_json, extra_json FROM accounts").iterate()) {
      const extra = parseJson(row.extra_json, {});
      const aggregated = aggregateAccountSeason(row.profile_json, extra);
      insertArchive.run(
        fromSeason,
        row.key,
        aggregated.opened,
        aggregated.spent,
        aggregated.epic,
        aggregated.bestRarity,
        aggregated.slotCount,
        aggregated.balanceTotal,
        jsonText(aggregated.inventory, []),
        now
      );
      delete extra.saveCollection;
      delete extra.saveIndex;
      delete extra.saveFormat;
      delete extra.saveRequestId;
      extra.saveRevision = Math.max((Number(extra.saveRevision) || 0) + 1, 1);
      extra.saveSeason = nextSeason;
      updateAccount.run(emptyProfileJson, jsonText(extra, {}), now, row.key);
      sealedAccounts++;
    }

    const nextSeasons = liveState.seasons.map((entry) => (
      entry.id === fromSeason
        ? { ...entry, status: "sealed", sealedAt: now }
        : entry
    ));
    nextSeasons.push({
      id: nextSeason,
      code: expectedConfirm,
      name: `${expectedConfirm} 赛季`,
      status: "active",
      startedAt: now,
      sealedAt: null
    });
    const nextState = { currentSeason: nextSeason, seasons: nextSeasons };
    database.prepare("INSERT OR REPLACE INTO account_meta (key, value) VALUES (?, ?)")
      .run(SEASON_STATE_KEY, jsonText(nextState));

    return {
      ...nextState,
      sealedAccounts,
      sealedLeaderboardPlayers: leaderboardSnapshot.players,
      sealedAt: new Date(now).toISOString()
    };
  });
}
