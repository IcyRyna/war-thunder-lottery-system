import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig } from "./config.mjs";
import { AccountStore } from "./lib/account-store.mjs";
import { readJson, writeJsonAtomic } from "./lib/atomic-json.mjs";
import { withFileLock } from "./lib/file-lock.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const config = loadConfig({ root });
const stateFile = path.join(config.sharedDataDir, "schema-state.json");
const lockFile = path.join(config.sharedDataDir, ".locks", "migration.lock");
await mkdir(config.sharedDataDir, { recursive: true });

await withFileLock(lockFile, async () => {
  const state = await readJson(stateFile, { schemaVersion: 0, migrations: [] });
  const migrations = [
    { version: 1, name: "initialize-shared-json-storage" },
    { version: 2, name: "account-store-sqlite-wal" }
  ];
  for (const migration of migrations) {
    if (state.schemaVersion >= migration.version) continue;
    state.schemaVersion = migration.version;
    state.migrations.push({ ...migration, appliedAt: new Date().toISOString(), releaseId: config.releaseId });
  }
  await writeJsonAtomic(stateFile, state);
});

// The old service may still be writing accounts.json while a release is staged.
// Build the database here, then let the new service import JSON after switchover.
const accounts = new AccountStore(config.sharedDataDir, { migrateLegacyJson: false });
accounts.close();

console.log("Shared data migrations complete");
