import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { promisify } from "node:util";
import { sanitizeUsername } from "./nickname.mjs";

const scrypt = promisify(scryptCallback);
const USERNAME_KEY = /^[\p{L}\p{N}_ -]{2,24}$/u;
const PASSWORD_MIN_LENGTH = 8;
const LEGACY_IMPORT_KEY = "legacy-accounts-json-import-v1";
const LEGACY_EXTRA_KEY = "legacy-accounts-json-top-level-v1";
const MAX_SAVE_SLOTS = 5;
const MAX_SAVE_RECORDS = 100;
const MAX_SAVE_INVENTORY = 5_000;
const MAX_SAVE_COLLECTION_BYTES = 900_000;
const SAVE_FORMAT = 1;
const INDEXED_SAVE_FORMAT = 2;
const SAVE_INDEX_PREFIX = '{"saveIndex":';
const SAVE_COLLECTION_FIELD = ',"saveCollection":';
const SAVE_SLOT_ID = /^[a-zA-Z0-9_-]{1,64}$/;
const MAX_MONEY_VALUE = 999_999_999_999;
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const RARITY_VALUES = new Set(["common", "rare", "epic", "legendary"]);
const CATEGORY_VALUES = new Set(["currency", "consumable", "vehicle", "collectible", "other"]);

function userKey(username) { return username.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim(); }
function passwordValue(value) {
  const password = String(value ?? "");
  if (password.length < PASSWORD_MIN_LENGTH || password.length > 128) throw Object.assign(new Error("Invalid credentials"), { statusCode: 400 });
  return password;
}
async function passwordHash(password, salt) { return Buffer.from(await scrypt(password, salt, 32)); }
function tokenDigest(token) { return createHash("sha256").update(token).digest("hex"); }
export function safeProfile(profile) {
  const stats = profile?.stats ?? profile ?? {};
  const inventory = Array.isArray(profile?.inventory) ? profile.inventory.slice(0, 200) : [];
  return {
    opened: Math.max(0, Math.floor(Number(stats.opened) || 0)),
    spent: Math.max(0, Math.floor(Number(stats.spent) || 0)),
    epic: Math.max(0, Math.floor(Number(stats.epic) || 0)),
    inventory: inventory.map((item) => ({
      name: String(item?.name ?? "").slice(0, 160), category: String(item?.category ?? "other").slice(0, 32),
      rarity: String(item?.rarity ?? "common").slice(0, 32), image: String(item?.image ?? "").slice(0, 500), rewardType: String(item?.rewardType ?? "").slice(0, 32),
      delivery: ["direct", "mixed", "coupon"].includes(item?.delivery) ? item.delivery : null,
      deliveryOutcome: ["direct", "coupon"].includes(item?.deliveryOutcome) ? item.deliveryOutcome : null,
      quantity: Math.max(1, Math.min(1_000_000, Math.floor(Number(item?.quantity) || 1)))
    })).filter((item) => item.name)
  };
}

function saveText(value, maxLength = 160) {
  return String(value ?? "").trim().slice(0, maxLength);
}

function saveInteger(value, fallback = 0, min = 0, max = Number.MAX_SAFE_INTEGER) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(parsed)));
}

function safeAssetPath(value, maxLength = 500) {
  const pathValue = saveText(value, maxLength);
  return /^(?!.*(?:^|[\\/])\.\.(?:[\\/]|$))(?![a-z][a-z\d+.-]*:)[a-zA-Z0-9_./-]+(?:\?v=[a-zA-Z0-9_-]{1,128})?$/.test(pathValue) ? pathValue : "";
}

export function safeStoredReward(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const name = saveText(value.name, 160);
  if (!name) return null;
  const rarity = RARITY_VALUES.has(value.rarity) ? value.rarity : "common";
  const category = CATEGORY_VALUES.has(value.category) ? value.category : "other";
  // Stored image paths are always served as local assets. Do not persist data
  // URLs or external URLs that could become an unbounded/user-controlled asset.
  const safeImage = safeAssetPath(value.image);
  return {
    name,
    displayName: saveText(value.displayName, 160) || name,
    image: safeImage,
    fit: value.fit === "contain" ? "contain" : "cover",
    rarity,
    category,
    silver: value.silver === null || value.silver === undefined ? null : saveInteger(value.silver, 0, 0, MAX_MONEY_VALUE),
    boxId: saveText(value.boxId, 64),
    stackKey: saveText(value.stackKey, 160) || null,
    boosterType: value.boosterType === "sl" || value.boosterType === "rp" ? value.boosterType : null,
    boosterPercent: value.boosterPercent === null || value.boosterPercent === undefined ? null : saveInteger(value.boosterPercent, 0, 0, 100_000),
    orderIcon: safeAssetPath(value.orderIcon) || null,
    wagerIcon: safeAssetPath(value.wagerIcon) || null,
    wagerCount: value.wagerCount === null || value.wagerCount === undefined ? null : saveInteger(value.wagerCount, 0, 0, 100_000),
    detail: saveText(value.detail, 1_000) || null,
    rewardType: saveText(value.rewardType, 32) || null,
    delivery: saveText(value.delivery, 32) || null,
    deliveryOutcome: ["direct", "coupon"].includes(value.deliveryOutcome) ? value.deliveryOutcome : null,
    quantity: saveInteger(value.quantity, 1, 1, 1_000_000),
    time: saveInteger(value.time, 0, 0, Number.MAX_SAFE_INTEGER)
  };
}

function safeRewardList(value, previous, limit) {
  if (value === undefined) return [];
  if (Array.isArray(value)) return value.length <= limit ? value.map(safeStoredReward).filter(Boolean) : null;
  if (!Array.isArray(previous) || !value || typeof value !== "object") return null;
  const { length, offset, edits } = value;
  if (!Number.isInteger(length) || length < 0 || length > limit ||
      !Number.isInteger(offset) || offset < 0 || offset > length || !Array.isArray(edits) || edits.length > length) return null;
  const result = new Array(length);
  for (let i = offset; i < length && i - offset < previous.length; i++) result[i] = previous[i - offset];
  let last = -1;
  for (const edit of edits) {
    if (!Array.isArray(edit) || edit.length !== 2) return null;
    const [index, reward] = edit;
    if (!Number.isInteger(index) || index <= last || index >= length) return null;
    const item = safeStoredReward(reward);
    if (!item) return null;
    result[index] = item;
    last = index;
  }
  for (const item of result) if (!item) return null;
  return result;
}

function safeSaveState(value, previous) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  for (const key of ["balance", "totalOpened", "totalSpent", "epicOrBetter"]) {
    if (value[key] !== undefined && (!Number.isSafeInteger(value[key]) || value[key] < 0)) return null;
  }
  if (Number(value.balance) > MAX_MONEY_VALUE || Number(value.totalSpent) > MAX_MONEY_VALUE) return null;
  const records = safeRewardList(value.records, previous?.records, MAX_SAVE_RECORDS);
  const inventory = safeRewardList(value.inventory, previous?.inventory, MAX_SAVE_INVENTORY);
  if (!records || !inventory) return null;
  const savedState = {
    balance: saveInteger(value.balance, 10_000_000, 0, MAX_MONEY_VALUE),
    totalOpened: saveInteger(value.totalOpened, 0, 0, Number.MAX_SAFE_INTEGER),
    totalSpent: saveInteger(value.totalSpent, 0, 0, MAX_MONEY_VALUE),
    epicOrBetter: saveInteger(value.epicOrBetter, 0, 0, Number.MAX_SAFE_INTEGER),
    bestRarity: RARITY_VALUES.has(value.bestRarity) ? value.bestRarity : null,
    sound: value.sound !== false,
    selectedBox: saveText(value.selectedBox, 64) || "dragon",
    records,
    inventory
  };
  if (Number.isSafeInteger(value.rankedOpened) && value.rankedOpened >= 0) savedState.rankedOpened = saveInteger(value.rankedOpened, 0, 0, Number.MAX_SAFE_INTEGER);
  if (Number.isSafeInteger(value.rankedSpent) && value.rankedSpent >= 0) savedState.rankedSpent = saveInteger(value.rankedSpent, 0, 0, MAX_MONEY_VALUE);
  if (Number.isSafeInteger(value.rankedEpic) && value.rankedEpic >= 0) savedState.rankedEpic = saveInteger(value.rankedEpic, 0, 0, Number.MAX_SAFE_INTEGER);
  if (Number.isSafeInteger(value.customOddsOpened) && value.customOddsOpened >= 0) savedState.customOddsOpened = saveInteger(value.customOddsOpened, 0, 0, Number.MAX_SAFE_INTEGER);
  return savedState;
}

function safeSaveSlot(id, slot, previous) {
  if (!SAVE_SLOT_ID.test(id) || !slot || typeof slot !== "object" || Array.isArray(slot)) return null;
  const state = safeSaveState(slot.state, previous?.state);
  return state && { id, name: saveText(slot.name, 48) || id, updatedAt: saveInteger(slot.updatedAt, 0, 0, Number.MAX_SAFE_INTEGER), state };
}

function encodeSaveCollection(entries, requestedActiveId, encoded) {
  if (!entries.length || entries.length > MAX_SAVE_SLOTS || entries.some(([, slot]) => !slot)) return null;
  const slots = Object.fromEntries(entries);
  const activeId = String(requestedActiveId ?? "").trim();
  const collection = {
    schemaVersion: 1,
    activeId: Object.hasOwn(slots, activeId) ? activeId : entries[0][0],
    slots
  };
  const json = JSON.stringify(collection);
  if (Buffer.byteLength(json) > MAX_SAVE_COLLECTION_BYTES) return null;
  if (encoded) encoded.json = json;
  return collection;
}

export function safeSaveCollection(value, encoded) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const slots = value.slots;
  if (!slots || typeof slots !== "object" || Array.isArray(slots)) return null;
  const sourceEntries = Object.entries(slots);
  if (sourceEntries.length > MAX_SAVE_SLOTS) return null;
  const entries = sourceEntries.map(([id, slot]) => {
    const key = saveText(id, 64);
    return [key, safeSaveSlot(key, slot)];
  });
  return encodeSaveCollection(entries, value.activeId, encoded);
}

function encodeSlot(slot) {
  return { json: JSON.stringify(slot), counts: [slot.state.records.length, slot.state.inventory.length] };
}

function storedSaveCollection(extra) {
  return extra.saveFormat === SAVE_FORMAT || extra.saveFormat === INDEXED_SAVE_FORMAT
    ? extra.saveCollection ?? null : safeSaveCollection(extra.saveCollection);
}

function readIndexedSave(text) {
  if (!text.startsWith(SAVE_INDEX_PREFIX)) return null;
  const field = text.indexOf(SAVE_COLLECTION_FIELD, SAVE_INDEX_PREFIX.length);
  if (field < 0) return null;
  const index = parseJson(text.slice(SAVE_INDEX_PREFIX.length, field), null);
  if (!Number.isSafeInteger(index?.length) || index.length < 1 || index.length > MAX_SAVE_COLLECTION_BYTES ||
      !Array.isArray(index.slots) || !index.slots.length || index.slots.length > MAX_SAVE_SLOTS) return null;
  const start = field + SAVE_COLLECTION_FIELD.length;
  const end = start + index.length;
  if (text[end] !== "," || text[end - 1] !== "}") return null;
  const extra = parseJson("{" + text.slice(end + 1), null);
  // The revision in the metadata changes even when an older build writes an equally long collection.
  if (extra?.saveFormat !== INDEXED_SAVE_FORMAT || extra.saveRevision !== index.revision) return null;
  const previous = new Map();
  for (const slot of index.slots) {
    if (!Array.isArray(slot) || slot.length !== 5) return null;
    const [id, offset, length, records, inventory] = slot;
    if (typeof id !== "string" || !SAVE_SLOT_ID.test(id) || previous.has(id) ||
        !Number.isSafeInteger(offset) || !Number.isSafeInteger(length) ||
        offset < 0 || length < 2 || offset + length > index.length ||
        text[start + offset] !== "{" || text[start + offset + length - 1] !== "}") return null;
    previous.set(id, { json: text.slice(start + offset, start + offset + length), counts: [records, inventory] });
  }
  return { extra, previous };
}

function readSaveForChanges(text) {
  const indexed = readIndexedSave(text);
  if (indexed) return indexed;
  const extra = parseJson(text, {}) ?? {};
  const slots = storedSaveCollection(extra)?.slots ?? {};
  return { extra, previous: new Map(Object.entries(slots).map(([id, slot]) => [id, encodeSlot(slot)])) };
}

function applySaveChanges(payload, { extra, previous }, revision) {
  const { slotIds, activeId, changes } = payload;
  if (!Array.isArray(slotIds) || slotIds.length < 1 || slotIds.length > MAX_SAVE_SLOTS ||
      new Set(slotIds).size !== slotIds.length || !slotIds.every(id => typeof id === "string" && SAVE_SLOT_ID.test(id)) ||
      typeof activeId !== "string" || !slotIds.includes(activeId) ||
      !changes || typeof changes !== "object" || Array.isArray(changes) ||
      Object.keys(changes).some(id => !slotIds.includes(id))) return null;
  let json = `{"schemaVersion":1,"activeId":${JSON.stringify(activeId)},"slots":{`;
  const index = [], counts = new Map();
  for (const id of slotIds) {
    let slot = previous.get(id);
    if (Object.hasOwn(changes, id)) {
      const changed = safeSaveSlot(id, changes[id], slot && parseJson(slot.json, null));
      if (!changed) return null;
      slot = encodeSlot(changed);
    }
    if (!slot) return null;
    if (index.length) json += ",";
    json += JSON.stringify(id) + ":";
    index.push([id, json.length, slot.json.length, ...slot.counts]);
    json += slot.json;
    counts.set(id, slot.counts);
  }
  json += "}}";
  if (Buffer.byteLength(json) > MAX_SAVE_COLLECTION_BYTES) return null;
  const header = JSON.stringify({ revision, length: json.length, slots: index });
  const metadata = JSON.stringify({
    ...withoutKeys(extra, ["saveCollection", "saveIndex", "saveRequestId"]),
    saveRevision: revision, saveFormat: INDEXED_SAVE_FORMAT,
    ...(payload.requestId ? { saveRequestId: payload.requestId } : {})
  });
  const extraJson = SAVE_INDEX_PREFIX + header + SAVE_COLLECTION_FIELD + json + "," + metadata.slice(1);
  return { extraJson, counts: Object.fromEntries(counts) };
}

function checkExpectedRevision(expected) {
  if (expected === undefined) throw Object.assign(new Error("请刷新页面后同步存档"), { statusCode: 428, code: "SAVE_REVISION_REQUIRED" });
  if (!Number.isSafeInteger(expected) || expected < 0) throw Object.assign(new Error("Invalid save revision"), { statusCode: 400 });
}

function nextSaveRevision(actual, expected) {
  const revision = Number(actual) || 0;
  if (revision !== expected) throw Object.assign(new Error("云端存档已经更新，请选择保留的版本"), { statusCode: 409, code: "SAVE_CONFLICT" });
  return revision + 1;
}

export function jsonText(value, fallback = {}) {
  try {
    return JSON.stringify(value ?? fallback);
  } catch {
    return JSON.stringify(fallback);
  }
}

export function parseJson(value, fallback = {}) {
  try {
    return JSON.parse(String(value));
  } catch {
    return structuredClone(fallback);
  }
}

function sqliteValue(value) {
  return typeof value === "string" || typeof value === "number" || typeof value === "bigint" ? value : null;
}

export function withoutKeys(value, keys) {
  const copy = value && typeof value === "object" && !Array.isArray(value) ? { ...value } : {};
  for (const key of keys) delete copy[key];
  return copy;
}

function rowToUser(row) {
  const user = {
    ...parseJson(row.extra_json),
    username: row.username,
    passwordSalt: row.password_salt,
    passwordHash: row.password_hash,
    tokenDigest: row.token_digest,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastIp: row.last_ip,
    profile: parseJson(row.profile_json, safeProfile())
  };
  if (row.banned_at !== null) user.bannedAt = row.banned_at;
  return user;
}

export function runTransaction(database, operation) {
  database.exec("BEGIN IMMEDIATE");
  try {
    const result = operation();
    database.exec("COMMIT");
    return result;
  } catch (error) {
    try { database.exec("ROLLBACK"); } catch { /* Preserve the original error. */ }
    throw error;
  }
}

function initializeSchema(database) {
  database.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA busy_timeout = 5000;
    PRAGMA foreign_keys = ON;
    PRAGMA wal_autocheckpoint = 1000;
    CREATE TABLE IF NOT EXISTS account_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS accounts (
      key TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      token_digest TEXT NOT NULL DEFAULT '',
      created_at,
      updated_at,
      last_ip TEXT NOT NULL DEFAULT '',
      banned_at,
      profile_json TEXT NOT NULL,
      extra_json TEXT NOT NULL DEFAULT '{}'
    );
    CREATE INDEX IF NOT EXISTS accounts_updated_at_idx ON accounts(updated_at DESC);
    CREATE TABLE IF NOT EXISTS admin_sessions (
      digest TEXT PRIMARY KEY,
      expires_at NOT NULL,
      extra_json TEXT NOT NULL DEFAULT '{}'
    );
    CREATE INDEX IF NOT EXISTS admin_sessions_expires_at_idx ON admin_sessions(expires_at);
  `);
  if (!database.prepare("PRAGMA table_info(accounts)").all().some((column) => column.name === "token_expires_at")) {
    database.exec("ALTER TABLE accounts ADD COLUMN token_expires_at INTEGER NOT NULL DEFAULT 0");
  }
  database.exec(`CREATE TABLE IF NOT EXISTS player_sessions (
    digest TEXT PRIMARY KEY, account_key TEXT NOT NULL REFERENCES accounts(key) ON DELETE CASCADE,
    created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL
  ); CREATE INDEX IF NOT EXISTS player_sessions_account_idx ON player_sessions(account_key);
  CREATE INDEX IF NOT EXISTS player_sessions_expiry_idx ON player_sessions(expires_at);
  CREATE TABLE IF NOT EXISTS archived_leaderboards (
    season INTEGER PRIMARY KEY,
    players INTEGER NOT NULL,
    shipped_json TEXT NOT NULL,
    rate_json TEXT NOT NULL,
    all_entries_json TEXT NOT NULL DEFAULT '[]',
    sealed_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS season_archives (
    season INTEGER NOT NULL,
    account_key TEXT NOT NULL REFERENCES accounts(key) ON DELETE CASCADE,
    opened INTEGER NOT NULL DEFAULT 0,
    spent INTEGER NOT NULL DEFAULT 0,
    epic INTEGER NOT NULL DEFAULT 0,
    best_rarity TEXT,
    slot_count INTEGER NOT NULL DEFAULT 0,
    balance_total INTEGER NOT NULL DEFAULT 0,
    inventory_json TEXT NOT NULL,
    sealed_at INTEGER NOT NULL,
    PRIMARY KEY (season, account_key)
  );`);
}

function migrateSessions(database) {
  const key = "multi-device-expiring-sessions-v3";
  if (database.prepare("SELECT 1 FROM account_meta WHERE key = ?").get(key)) return;
  runTransaction(database, () => {
    database.exec("UPDATE accounts SET token_digest = '', token_expires_at = 0; DELETE FROM admin_sessions; DELETE FROM player_sessions;");
    database.prepare("INSERT INTO account_meta (key, value) VALUES (?, ?)").run(key, new Date().toISOString());
  });
}

function insertPlayerSession(database, key, token, now) {
  database.prepare("DELETE FROM player_sessions WHERE expires_at <= ?").run(now);
  database.prepare("INSERT INTO player_sessions (digest, account_key, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .run(tokenDigest(token), key, now, now + SESSION_TTL_MS);
  database.prepare("DELETE FROM player_sessions WHERE digest IN (SELECT digest FROM player_sessions WHERE account_key = ? ORDER BY created_at DESC, rowid DESC LIMIT -1 OFFSET 10)").run(key);
}

function restrictDatabaseFiles(databaseFile) {
  for (const file of [databaseFile, `${databaseFile}-wal`, `${databaseFile}-shm`]) {
    if (existsSync(file)) chmodSync(file, 0o600);
  }
}

function insertUser(database, key, user, conflict = "IGNORE") {
  const known = ["username", "passwordSalt", "passwordHash", "tokenDigest", "createdAt", "updatedAt", "lastIp", "bannedAt", "profile"];
  database.prepare(`
    INSERT OR ${conflict} INTO accounts (
      key, username, password_salt, password_hash, token_digest,
      created_at, updated_at, last_ip, banned_at, profile_json, extra_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(key), String(user?.username ?? key), String(user?.passwordSalt ?? ""), String(user?.passwordHash ?? ""),
    String(user?.tokenDigest ?? ""), sqliteValue(user?.createdAt), sqliteValue(user?.updatedAt), String(user?.lastIp ?? ""),
    sqliteValue(user?.bannedAt), jsonText(user?.profile, safeProfile()), jsonText(withoutKeys(user, known))
  );
}

function insertAdminSession(database, digest, session, conflict = "IGNORE") {
  database.prepare(`INSERT OR ${conflict} INTO admin_sessions (digest, expires_at, extra_json) VALUES (?, ?, ?)`)
    .run(String(digest), sqliteValue(session?.expiresAt) ?? 0, jsonText(withoutKeys(session, ["expiresAt"])));
}

function migrateLegacyJson(database, file) {
  if (database.prepare("SELECT 1 FROM account_meta WHERE key = ?").get(LEGACY_IMPORT_KEY)) return;

  let legacy = { users: {} };
  let sourceExists = false;
  if (existsSync(file)) {
    sourceExists = true;
    const source = readFileSync(file, "utf8");
    legacy = JSON.parse(source);
    if (!legacy || typeof legacy !== "object" || Array.isArray(legacy)) throw new Error(`Invalid legacy account store: ${file}`);
    try { copyFileSync(file, `${file}.pre-sqlite.bak`, 1); } catch (error) { if (error.code !== "EEXIST") throw error; }
  }

  runTransaction(database, () => {
    if (database.prepare("SELECT 1 FROM account_meta WHERE key = ?").get(LEGACY_IMPORT_KEY)) return;
    for (const [key, user] of Object.entries(legacy.users ?? {})) insertUser(database, key, user);
    for (const [digest, session] of Object.entries(legacy.adminSessions ?? {})) insertAdminSession(database, digest, session);
    const topLevel = withoutKeys(legacy, ["users", "adminSessions"]);
    database.prepare("INSERT OR REPLACE INTO account_meta (key, value) VALUES (?, ?)").run(LEGACY_EXTRA_KEY, jsonText(topLevel));
    database.prepare("INSERT INTO account_meta (key, value) VALUES (?, ?)").run(LEGACY_IMPORT_KEY, jsonText({
      importedAt: new Date().toISOString(), sourceExists,
      users: Object.keys(legacy.users ?? {}).length,
      adminSessions: Object.keys(legacy.adminSessions ?? {}).length
    }));
  });
}

export class AccountStore {
  constructor(dataDir, options = {}) {
    mkdirSync(dataDir, { recursive: true });
    this.file = path.join(dataDir, "accounts.json");
    this.databaseFile = path.join(dataDir, "accounts.sqlite");
    this.pending = Promise.resolve();
    this.database = new DatabaseSync(this.databaseFile);
    initializeSchema(this.database);
    if (options.migrateLegacyJson !== false) {
      migrateLegacyJson(this.database, this.file);
      migrateSessions(this.database);
    }
    restrictDatabaseFiles(this.databaseFile);
  }

  close() {
    if (!this.database) return;
    this.database.close();
    restrictDatabaseFiles(this.databaseFile);
    this.database = null;
  }

  async exclusively(operation) {
    let release;
    const previous = this.pending;
    this.pending = new Promise((resolve) => { release = resolve; });
    await previous;
    try {
      return await operation();
    } finally {
      release();
    }
  }

  async read() {
    const topLevel = parseJson(this.database.prepare("SELECT value FROM account_meta WHERE key = ?").get(LEGACY_EXTRA_KEY)?.value, {});
    const users = Object.create(null);
    for (const row of this.database.prepare("SELECT * FROM accounts").all()) users[row.key] = rowToUser(row);
    const sessions = Object.create(null);
    for (const row of this.database.prepare("SELECT * FROM admin_sessions").all()) {
      sessions[row.digest] = { ...parseJson(row.extra_json), expiresAt: row.expires_at };
    }
    const data = { ...topLevel, users };
    if (Object.keys(sessions).length) data.adminSessions = sessions;
    return data;
  }

  async commit(data) {
    return runTransaction(this.database, () => {
      this.database.exec("DELETE FROM accounts; DELETE FROM admin_sessions;");
      for (const [key, user] of Object.entries(data?.users ?? {})) insertUser(this.database, key, user, "REPLACE");
      for (const [digest, session] of Object.entries(data?.adminSessions ?? {})) insertAdminSession(this.database, digest, session, "REPLACE");
      this.database.prepare("INSERT OR REPLACE INTO account_meta (key, value) VALUES (?, ?)")
        .run(LEGACY_EXTRA_KEY, jsonText(withoutKeys(data, ["users", "adminSessions"])));
    });
  }

  async register(payload, now = Date.now()) {
    const username = sanitizeUsername(payload?.username);
    const key = userKey(username);
    if (!USERNAME_KEY.test(key)) throw Object.assign(new Error("Invalid username"), { statusCode: 400 });
    const password = passwordValue(payload?.password);
    const salt = randomBytes(16);
    const hash = (await passwordHash(password, salt)).toString("base64url");
    return this.exclusively(async () => {
      if (this.database.prepare("SELECT 1 FROM accounts WHERE key = ?").get(key)) throw Object.assign(new Error("Username unavailable"), { statusCode: 409 });
      const token = randomBytes(32).toString("base64url");
      const user = {
        username,
        passwordSalt: salt.toString("base64url"),
        passwordHash: hash,
        tokenDigest: tokenDigest(token),
        createdAt: now,
        updatedAt: now,
        lastIp: "",
        profile: safeProfile()
      };
      try {
        runTransaction(this.database, () => {
        insertUser(this.database, key, user, "ABORT");
        this.database.prepare("UPDATE accounts SET token_expires_at = ? WHERE key = ?").run(now + SESSION_TTL_MS, key);
        insertPlayerSession(this.database, key, token, now);
        });
      } catch (error) {
        if (String(error?.message).includes("UNIQUE constraint failed")) throw Object.assign(new Error("Username unavailable"), { statusCode: 409 });
        throw error;
      }
      return { username, token };
    });
  }

  async login(payload, now = Date.now()) {
    const username = sanitizeUsername(payload?.username);
    const password = passwordValue(payload?.password);
    const key = userKey(username);
    const user = this.database.prepare("SELECT username,password_salt,password_hash FROM accounts WHERE key = ?").get(key);
      if (!user) throw Object.assign(new Error("Invalid credentials"), { statusCode: 401 });
      const actual = await passwordHash(password, Buffer.from(user.password_salt, "base64url"));
      const expected = Buffer.from(user.password_hash, "base64url");
      if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) throw Object.assign(new Error("Invalid credentials"), { statusCode: 401 });
    return this.exclusively(async () => {
      const current = this.database.prepare("SELECT banned_at FROM accounts WHERE key = ?").get(key);
      if (!current) throw Object.assign(new Error("Invalid credentials"), { statusCode: 401 });
      if (current.banned_at) throw Object.assign(new Error("Account suspended"), { statusCode: 403 });
      const token = randomBytes(32).toString("base64url");
      runTransaction(this.database, () => {
      this.database.prepare("UPDATE accounts SET token_digest = ?, token_expires_at = ?, updated_at = ? WHERE key = ?").run(tokenDigest(token), now + SESSION_TTL_MS, now, key);
      insertPlayerSession(this.database, key, token, now);
      });
      return { username: user.username, token };
    });
  }

  async authenticate(payload, now = Date.now()) {
    const username = sanitizeUsername(payload?.username);
    const token = String(payload?.token ?? "");
    if (!token || token.length > 256) throw Object.assign(new Error("Authentication required"), { statusCode: 401 });
    const key = userKey(username);
    this.sessionLookup ??= this.database.prepare(`
      SELECT a.username, a.banned_at FROM player_sessions s JOIN accounts a ON a.key=s.account_key
      WHERE s.digest=? AND s.account_key=? AND s.expires_at>?
    `);
    const row = this.sessionLookup.get(tokenDigest(token), key, now);
    if (!row) throw Object.assign(new Error("Authentication required"), { statusCode: 401 });
    if (row.banned_at) throw Object.assign(new Error("Account suspended"), { statusCode: 403 });
    return { username: row.username, key };
  }

  async logout(payload) {
    if (!payload?.username || !payload?.token) return;
    return this.exclusively(async () => {
      this.database.prepare("DELETE FROM player_sessions WHERE account_key = ? AND digest = ?")
        .run(userKey(payload.username), tokenDigest(String(payload.token)));
    });
  }

  async updateProfile(account, profile, ip, now = Date.now()) {
    const safeIp = String(ip ?? "").slice(0, 64);
    const nextProfile = safeProfile(profile);
    return this.exclusively(() => {
      this.updateProfileStatement ??= this.database.prepare(`
        UPDATE accounts SET last_ip = ?, profile_json = ?, updated_at = ?
        WHERE key = ? AND banned_at IS NULL
        RETURNING username
      `);
      const user = this.updateProfileStatement.get(safeIp, jsonText(nextProfile), now, account.key);
      if (!user) throw Object.assign(new Error("Account suspended"), { statusCode: 403 });
      return { username: user.username, ...nextProfile };
    });
  }

  async saveCollection(account, collection, ip, expectedRevision, now = Date.now()) {
    checkExpectedRevision(expectedRevision);
    const encoded = {};
    const nextCollection = safeSaveCollection(collection, encoded);
    if (!nextCollection) throw Object.assign(new Error("Invalid save collection"), { statusCode: 400 });
    return this.exclusively(() => {
      this.saveRevisionLookup ??= this.database.prepare("SELECT json_extract(extra_json, '$.saveRevision') AS revision, banned_at FROM accounts WHERE key = ?");
      return runTransaction(this.database, () => {
        const row = this.saveRevisionLookup.get(account.key);
        if (!row || row.banned_at) throw Object.assign(new Error("Account suspended"), { statusCode: 403 });
        const revision = nextSaveRevision(row.revision, expectedRevision);
        this.writeSavedCollection(account.key, encoded.json, revision, ip, now);
        return { collection: nextCollection, revision };
      });
    });
  }

  writeSavedCollection(key, json, revision, ip, now, profile = null) {
    this.saveCollectionStatement ??= this.database.prepare(`
      UPDATE accounts SET last_ip = ?, updated_at = ?, profile_json = COALESCE(?, profile_json),
        extra_json = json_set(json_remove(extra_json, '$.saveIndex', '$.saveRequestId'), '$.saveCollection', json(?), '$.saveRevision', ?, '$.saveFormat', ?)
      WHERE key = ? AND banned_at IS NULL
    `);
    const result = this.saveCollectionStatement.run(String(ip ?? "").slice(0, 64), now, profile, json, revision, SAVE_FORMAT, key);
    if (Number(result.changes) === 0) throw Object.assign(new Error("Account suspended"), { statusCode: 403 });
  }

  async syncCollection(account, payload, { ip, beforeWrite, leaderboard, scoreForWrite, excluded }, now = Date.now()) {
    checkExpectedRevision(payload.expectedRevision);
    if (payload.requestId !== undefined && (typeof payload.requestId !== "string" || !/^[a-zA-Z0-9_-]{16,96}$/.test(payload.requestId))) {
      throw Object.assign(new Error("Invalid save request ID"), { statusCode: 400 });
    }
    return this.exclusively(() => {
      beforeWrite();
      this.syncSaveLookup ??= this.database.prepare("SELECT extra_json, banned_at FROM accounts WHERE key = ?");
      this.syncSaveUpdate ??= this.database.prepare(`
        UPDATE accounts SET last_ip = ?, updated_at = ?, profile_json = COALESCE(?, profile_json), extra_json = ?
        WHERE key = ? AND banned_at IS NULL
      `);
      let leaderboardTouched = false;
      try {
        return runTransaction(this.database, () => {
          const row = this.syncSaveLookup.get(account.key);
          if (!row || row.banned_at) throw Object.assign(new Error("Account suspended"), { statusCode: 403 });
          const base = readSaveForChanges(row.extra_json);
          if (payload.requestId && payload.requestId === base.extra.saveRequestId &&
              base.extra.saveRevision === payload.expectedRevision + 1) {
            const counts = Object.fromEntries(Array.from(base.previous, ([id, slot]) => [id, slot.counts]));
            return { revision: base.extra.saveRevision, counts };
          }
          const revision = nextSaveRevision(base.extra.saveRevision, payload.expectedRevision);
          const collection = applySaveChanges(payload, base, revision);
          if (!collection) throw Object.assign(new Error("Invalid save collection"), { statusCode: 400 });
          const score = scoreForWrite();
          const profile = score ? jsonText(safeProfile(score)) : null;
          const result = this.syncSaveUpdate.run(String(ip ?? "").slice(0, 64), now, profile, collection.extraJson, account.key);
          if (Number(result.changes) === 0) throw Object.assign(new Error("Account suspended"), { statusCode: 403 });
          if (score && !excluded) {
            leaderboardTouched = true;
            leaderboard.record(score, now);
          }
          return { revision, counts: collection.counts };
        });
      } catch (error) {
        if (leaderboardTouched) leaderboard.resetCache();
        throw error;
      }
    });
  }

  async saveCollectionFor(account) {
    return this.exclusively(async () => {
      this.saveCollectionLookup ??= this.database.prepare("SELECT extra_json FROM accounts WHERE key = ?");
      const row = this.saveCollectionLookup.get(account.key);
      if (!row) throw Object.assign(new Error("Authentication required"), { statusCode: 401 });
      const extra = parseJson(row.extra_json, {}) ?? {};
      const collection = storedSaveCollection(extra);
      return {
        collection, revision: Number(extra.saveRevision) || 0,
        ...(extra.saveRequestId ? { saveRequestId: extra.saveRequestId } : {})
      };
    });
  }

  async adminLogin(password, credentials, now = Date.now()) {
    if (!credentials.salt || !credentials.hash) throw Object.assign(new Error("Admin access is not configured"), { statusCode: 503 });
    const actual = await passwordHash(passwordValue(password), Buffer.from(credentials.salt, "base64url"));
    const expected = Buffer.from(credentials.hash, "base64url");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) throw Object.assign(new Error("Invalid credentials"), { statusCode: 401 });
    const token = randomBytes(32).toString("base64url");
    const expiresAt = now + 1000 * 60 * 60 * 8;
    return this.exclusively(async () => {
      runTransaction(this.database, () => {
        this.database.prepare("DELETE FROM admin_sessions WHERE expires_at <= ?").run(now);
        this.database.prepare("INSERT OR REPLACE INTO admin_sessions (digest, expires_at, extra_json) VALUES (?, ?, '{}')")
          .run(tokenDigest(token), expiresAt);
      });
      return { token, expiresAt: new Date(expiresAt).toISOString() };
    });
  }

  async hasAdminSession(token, now = Date.now()) {
    if (!token || String(token).length > 256) return false;
    const digest = tokenDigest(String(token));
    return this.exclusively(async () => {
      const session = this.database.prepare("SELECT expires_at FROM admin_sessions WHERE digest = ?").get(digest);
      return Boolean(session && Number(session.expires_at) > now);
    });
  }

  async requireAdmin(token, now = Date.now()) {
    const digest = tokenDigest(String(token ?? ""));
    return this.exclusively(async () => {
      const session = this.database.prepare("SELECT expires_at FROM admin_sessions WHERE digest = ?").get(digest);
      if (!session || Number(session.expires_at) <= now) throw Object.assign(new Error("Admin authentication required"), { statusCode: 401 });
      return true;
    });
  }

  async adminLogout(token) {
    return this.exclusively(async () => {
      this.database.prepare("DELETE FROM admin_sessions WHERE digest = ?").run(tokenDigest(String(token ?? "")));
    });
  }

  async adminUsers(geoStore = null, page = null) {
    const where = page ? "WHERE instr(key, ?) > 0 AND (? = 'all' OR (banned_at IS NOT NULL) = (? = 'banned'))" : "";
    const args = page ? [userKey(page.query), page.status, page.status] : [];
    const { rows, total } = await this.exclusively(() => {
      const rows = this.database.prepare(`
        SELECT key, username, last_ip, banned_at, created_at, updated_at,
          CAST(COALESCE(json_extract(profile_json, '$.opened'), json_extract(profile_json, '$.stats.opened'), 0) AS INTEGER) AS opened,
          CAST(COALESCE(json_extract(profile_json, '$.spent'), json_extract(profile_json, '$.stats.spent'), 0) AS INTEGER) AS spent,
          CAST(COALESCE(json_extract(profile_json, '$.epic'), json_extract(profile_json, '$.stats.epic'), 0) AS INTEGER) AS epic,
          COALESCE((SELECT SUM(json_array_length(value, '$.state.inventory')) FROM json_each(accounts.extra_json, '$.saveCollection.slots')), json_array_length(profile_json, '$.inventory'), 0) AS inventory_count
        FROM accounts ${where} ORDER BY updated_at DESC, rowid DESC ${page ? "LIMIT ? OFFSET ?" : ""}
      `).all(...args, ...(page ? [page.limit, page.offset] : []));
      const total = page ? this.database.prepare(`SELECT count(*) AS total FROM accounts ${where}`).get(...args).total : null;
      return { rows, total };
    });
    const users = await Promise.all(rows.map(async (row) => ({
      key: row.key, username: row.username, lastIp: row.last_ip || "", bannedAt: row.banned_at || null,
      ipGeo: row.last_ip && geoStore ? await geoStore.lookup(row.last_ip) : null,
      profile: {
        opened: Number(row.opened) || 0, spent: Number(row.spent) || 0,
        epic: Number(row.epic) || 0, inventoryCount: Number(row.inventory_count) || 0
      },
      createdAt: row.created_at, updatedAt: row.updated_at
    })));
    return page ? { users, total } : users;
  }

  async adminUserInventory(key) {
    return this.exclusively(async () => {
      const row = this.database.prepare("SELECT key, username, profile_json, extra_json FROM accounts WHERE key = ?").get(String(key ?? ""));
      if (!row) throw Object.assign(new Error("Account not found"), { statusCode: 404 });
      const collection = safeSaveCollection(parseJson(row.extra_json).saveCollection);
      const profile = safeProfile(parseJson(row.profile_json, safeProfile()));
      if (collection) {
        const inventory = new Map();
        for (const item of Object.values(collection.slots).flatMap(slot => slot.state.inventory)) {
          const identity = jsonText(withoutKeys(item, ["quantity", "time"]));
          const previous = inventory.get(identity);
          inventory.set(identity, previous ? { ...previous, quantity: previous.quantity + item.quantity } : { ...item });
        }
        profile.inventory = [...inventory.values()];
      }
      return { key: row.key, username: row.username, profile };
    });
  }

  async setBan(key, banned, now = Date.now()) {
    return this.exclusively(async () => {
      const result = this.database.prepare("UPDATE accounts SET banned_at = ?, updated_at = ? WHERE key = ?")
        .run(banned ? now : null, now, key);
      if (Number(result.changes) === 0) throw Object.assign(new Error("Account not found"), { statusCode: 404 });
      if (banned) this.database.prepare("DELETE FROM player_sessions WHERE account_key = ?").run(key);
      return { key, banned: Boolean(banned) };
    });
  }
}
