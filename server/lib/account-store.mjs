import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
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
const MAX_MONEY_VALUE = 999_999_999_999;
const RARITY_VALUES = new Set(["common", "rare", "epic", "legendary"]);
const CATEGORY_VALUES = new Set(["currency", "consumable", "vehicle", "collectible", "other"]);

function userKey(username) { return username.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim(); }
function passwordValue(value) {
  const password = String(value ?? "");
  if (password.length < PASSWORD_MIN_LENGTH || password.length > 128) throw Object.assign(new Error("Invalid credentials"), { statusCode: 400 });
  return password;
}
async function passwordHash(password, salt) { return Buffer.from(await scrypt(password, salt, 32)); }
function tokenDigest(token) { return Buffer.from(token, "utf8").toString("base64url"); }
function safeProfile(profile) {
  const stats = profile?.stats ?? profile ?? {};
  const inventory = Array.isArray(profile?.inventory) ? profile.inventory.slice(0, 200) : [];
  return {
    opened: Math.max(0, Math.floor(Number(stats.opened) || 0)),
    spent: Math.max(0, Math.floor(Number(stats.spent) || 0)),
    epic: Math.max(0, Math.floor(Number(stats.epic) || 0)),
    inventory: inventory.map((item) => ({
      name: String(item?.name ?? "").slice(0, 160), category: String(item?.category ?? "other").slice(0, 32),
      rarity: String(item?.rarity ?? "common").slice(0, 32), image: String(item?.image ?? "").slice(0, 500), rewardType: String(item?.rewardType ?? "").slice(0, 32),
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

function safeStoredReward(value) {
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
    quantity: saveInteger(value.quantity, 1, 1, 1_000_000),
    time: saveInteger(value.time, 0, 0, Number.MAX_SAFE_INTEGER)
  };
}

function safeSaveState(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  if (Array.isArray(value.records) && value.records.length > MAX_SAVE_RECORDS) return null;
  if (Array.isArray(value.inventory) && value.inventory.length > MAX_SAVE_INVENTORY) return null;
  const records = Array.isArray(value.records) ? value.records.map(safeStoredReward).filter(Boolean) : [];
  const inventory = Array.isArray(value.inventory) ? value.inventory.map(safeStoredReward).filter(Boolean) : [];
  return {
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
}

function safeSaveCollection(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const slots = value.slots;
  if (!slots || typeof slots !== "object" || Array.isArray(slots)) return null;
  const sourceEntries = Object.entries(slots);
  if (sourceEntries.length > MAX_SAVE_SLOTS) return null;
  const entries = sourceEntries
    .map(([id, slot]) => {
      const slotId = saveText(id, 64);
      if (!slotId || !slot || typeof slot !== "object" || Array.isArray(slot)) return null;
      const name = saveText(slot.name, 48) || slotId;
      const state = safeSaveState(slot.state);
      if (!state) return null;
      return [slotId, {
        id: slotId,
        name,
        updatedAt: saveInteger(slot.updatedAt, 0, 0, Number.MAX_SAFE_INTEGER),
        state
      }];
    })
    .filter(Boolean);
  if (!entries.length) return null;
  const normalizedSlots = Object.fromEntries(entries);
  const requestedActiveId = String(value.activeId ?? "").trim();
  const collection = {
    schemaVersion: 1,
    activeId: normalizedSlots[requestedActiveId] ? requestedActiveId : entries[0][0],
    slots: normalizedSlots
  };
  return Buffer.byteLength(JSON.stringify(collection), "utf8") <= MAX_SAVE_COLLECTION_BYTES ? collection : null;
}

function jsonText(value, fallback = {}) {
  try {
    return JSON.stringify(value ?? fallback);
  } catch {
    return JSON.stringify(fallback);
  }
}

function parseJson(value, fallback = {}) {
  try {
    return JSON.parse(String(value));
  } catch {
    return structuredClone(fallback);
  }
}

function sqliteValue(value) {
  return typeof value === "string" || typeof value === "number" || typeof value === "bigint" ? value : null;
}

function withoutKeys(value, keys) {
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

function runTransaction(database, operation) {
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
    if (options.migrateLegacyJson !== false) migrateLegacyJson(this.database, this.file);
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
    const users = {};
    for (const row of this.database.prepare("SELECT * FROM accounts").all()) users[row.key] = rowToUser(row);
    const sessions = {};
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
    return this.exclusively(async () => {
      if (this.database.prepare("SELECT 1 FROM accounts WHERE key = ?").get(key)) throw Object.assign(new Error("Username unavailable"), { statusCode: 409 });
      const salt = randomBytes(16);
      const token = randomBytes(32).toString("base64url");
      const user = {
        username,
        passwordSalt: salt.toString("base64url"),
        passwordHash: (await passwordHash(password, salt)).toString("base64url"),
        tokenDigest: tokenDigest(token),
        createdAt: now,
        updatedAt: now,
        lastIp: "",
        profile: safeProfile()
      };
      try {
        insertUser(this.database, key, user, "ABORT");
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
    return this.exclusively(async () => {
      const user = this.database.prepare("SELECT * FROM accounts WHERE key = ?").get(key);
      if (!user) throw Object.assign(new Error("Invalid credentials"), { statusCode: 401 });
      const actual = await passwordHash(password, Buffer.from(user.password_salt, "base64url"));
      const expected = Buffer.from(user.password_hash, "base64url");
      if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) throw Object.assign(new Error("Invalid credentials"), { statusCode: 401 });
      const token = randomBytes(32).toString("base64url");
      this.database.prepare("UPDATE accounts SET token_digest = ?, updated_at = ? WHERE key = ?").run(tokenDigest(token), now, key);
      return { username: user.username, token };
    });
  }

  async authenticate(payload) {
    const username = sanitizeUsername(payload?.username);
    const token = String(payload?.token ?? "");
    if (!token || token.length > 256) throw Object.assign(new Error("Authentication required"), { statusCode: 401 });
    return this.exclusively(async () => {
      const key = userKey(username);
      const user = this.database.prepare("SELECT username, token_digest, banned_at FROM accounts WHERE key = ?").get(key);
      const expected = user?.token_digest ? Buffer.from(user.token_digest, "utf8") : Buffer.alloc(0);
      const actual = Buffer.from(tokenDigest(token), "utf8");
      if (!user || actual.length !== expected.length || !timingSafeEqual(actual, expected)) throw Object.assign(new Error("Authentication required"), { statusCode: 401 });
      if (user.banned_at) throw Object.assign(new Error("Account suspended"), { statusCode: 403 });
      return { username: user.username, key };
    });
  }

  async updateProfile(account, profile, ip, now = Date.now()) {
    const safeIp = String(ip ?? "").slice(0, 64);
    const nextProfile = safeProfile(profile);
    return this.exclusively(async () => {
      const result = this.database.prepare(`
        UPDATE accounts SET last_ip = ?, profile_json = ?, updated_at = ?
        WHERE key = ? AND banned_at IS NULL
      `).run(safeIp, jsonText(nextProfile), now, account.key);
      if (Number(result.changes) === 0) throw Object.assign(new Error("Account suspended"), { statusCode: 403 });
      const user = this.database.prepare("SELECT username FROM accounts WHERE key = ?").get(account.key);
      return { username: user.username, ...nextProfile };
    });
  }

  async saveCollection(account, collection, ip, now = Date.now()) {
    const nextCollection = safeSaveCollection(collection);
    if (!nextCollection) throw Object.assign(new Error("Invalid save collection"), { statusCode: 400 });
    const safeIp = String(ip ?? "").slice(0, 64);
    return this.exclusively(async () => {
      const result = this.database.prepare(`
        UPDATE accounts SET last_ip = ?, extra_json = json_set(extra_json, '$.saveCollection', json(?)), updated_at = ?
        WHERE key = ? AND banned_at IS NULL
      `).run(safeIp, jsonText(nextCollection), now, account.key);
      if (Number(result.changes) === 0) throw Object.assign(new Error("Account suspended"), { statusCode: 403 });
      return nextCollection;
    });
  }

  async saveCollectionFor(account) {
    return this.exclusively(async () => {
      const row = this.database.prepare("SELECT extra_json FROM accounts WHERE key = ?").get(account.key);
      if (!row) throw Object.assign(new Error("Authentication required"), { statusCode: 401 });
      return safeSaveCollection(parseJson(row.extra_json, {}).saveCollection);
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

  async requireAdmin(token, now = Date.now()) {
    const digest = tokenDigest(String(token ?? ""));
    return this.exclusively(async () => {
      const session = this.database.prepare("SELECT expires_at FROM admin_sessions WHERE digest = ?").get(digest);
      if (!session || Number(session.expires_at) <= now) throw Object.assign(new Error("Admin authentication required"), { statusCode: 401 });
      return true;
    });
  }

  async adminUsers(geoStore = null) {
    return this.exclusively(async () => {
      const rows = this.database.prepare(`
        SELECT key, username, last_ip, banned_at, created_at, updated_at,
          CAST(COALESCE(json_extract(profile_json, '$.opened'), json_extract(profile_json, '$.stats.opened'), 0) AS INTEGER) AS opened,
          CAST(COALESCE(json_extract(profile_json, '$.spent'), json_extract(profile_json, '$.stats.spent'), 0) AS INTEGER) AS spent,
          CAST(COALESCE(json_extract(profile_json, '$.epic'), json_extract(profile_json, '$.stats.epic'), 0) AS INTEGER) AS epic,
          COALESCE(json_array_length(profile_json, '$.inventory'), 0) AS inventory_count
        FROM accounts ORDER BY updated_at DESC
      `).all();
      return Promise.all(rows.map(async (row) => ({
        key: row.key, username: row.username, lastIp: row.last_ip || "", bannedAt: row.banned_at || null,
        ipGeo: row.last_ip && geoStore ? await geoStore.lookup(row.last_ip) : null,
        profile: {
          opened: Number(row.opened) || 0, spent: Number(row.spent) || 0,
          epic: Number(row.epic) || 0, inventoryCount: Number(row.inventory_count) || 0
        },
        createdAt: row.created_at, updatedAt: row.updated_at
      })));
    });
  }

  async adminUserInventory(key) {
    return this.exclusively(async () => {
      const row = this.database.prepare("SELECT key, username, profile_json FROM accounts WHERE key = ?").get(String(key ?? ""));
      if (!row) throw Object.assign(new Error("Account not found"), { statusCode: 404 });
      return { key: row.key, username: row.username, profile: safeProfile(parseJson(row.profile_json, safeProfile())) };
    });
  }

  async setBan(key, banned, now = Date.now()) {
    return this.exclusively(async () => {
      const result = this.database.prepare("UPDATE accounts SET banned_at = ?, updated_at = ? WHERE key = ?")
        .run(banned ? now : null, now, key);
      if (Number(result.changes) === 0) throw Object.assign(new Error("Account not found"), { statusCode: 404 });
      return { key, banned: Boolean(banned) };
    });
  }
}
