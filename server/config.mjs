import path from "node:path";
import { existsSync, readFileSync } from "node:fs";

function integer(name, fallback, min, max) {
  const value = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

function boolean(name, fallback) {
  const value = String(process.env[name] ?? "").trim().toLowerCase();
  if (!value) return fallback;
  if (["1", "true", "yes", "on"].includes(value)) return true;
  if (["0", "false", "no", "off"].includes(value)) return false;
  return fallback;
}

export function loadConfig(overrides = {}) {
  const root = path.resolve(overrides.root ?? process.cwd());
  const requestedSurface = String(overrides.surface ?? process.env.LOTTERY_SURFACE ?? "desktop").trim().toLowerCase();
  const surface = requestedSurface === "mobile" ? "mobile" : "desktop";
  const surfaceRoot = path.join(root, surface);
  const defaultPublicDir = existsSync(surfaceRoot) ? surfaceRoot : path.join(root, "public");
  let fileReleaseId = "development";
  try { fileReleaseId = readFileSync(path.join(root, "RELEASE_ID"), "utf8").trim() || fileReleaseId; } catch { /* Local development has no release file. */ }
  return {
    root,
    surface,
    publicDir: path.resolve(overrides.publicDir ?? process.env.PUBLIC_DIR ?? defaultPublicDir),
    sharedDataDir: path.resolve(overrides.sharedDataDir ?? process.env.SHARED_DATA_DIR ?? path.join(root, "shared", "data")),
    localOnly: overrides.localOnly ?? boolean("LOCAL_ONLY", false),
    production: overrides.production ?? process.env.NODE_ENV === "production",
    host: overrides.host ?? process.env.HOST ?? "127.0.0.1",
    port: overrides.port ?? integer("PORT", 3001, 1, 65535),
    releaseId: overrides.releaseId ?? (fileReleaseId !== "development" ? fileReleaseId : process.env.RELEASE_ID ?? fileReleaseId),
    onlineTtlMs: integer("ONLINE_TTL_SECONDS", 45, 15, 600) * 1000,
    bodyLimitBytes: integer("BODY_LIMIT_BYTES", 1_048_576, 1024, 10_485_760),
    profileWriteQueueLimit: integer("PROFILE_WRITE_QUEUE_LIMIT", 6, 1, 100),
    trustedProxies: overrides.trustedProxies ?? String(process.env.TRUSTED_PROXIES ?? "").split(",").map((value) => value.trim()).filter(Boolean),
    adminPasswordSalt: overrides.adminPasswordSalt ?? process.env.ADMIN_PASSWORD_SALT ?? "",
    adminPasswordHash: overrides.adminPasswordHash ?? process.env.ADMIN_PASSWORD_HASH ?? "",
    adminUsernames: (overrides.adminUsernames ?? String(process.env.ADMIN_USERNAMES ?? "admin").split(","))
      .map((value) => String(value || "").normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim())
      .filter(Boolean)
  };
}
