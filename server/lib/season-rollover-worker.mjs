import { once } from "node:events";
import { DatabaseSync } from "node:sqlite";
import { parentPort, workerData } from "node:worker_threads";
import { LeaderboardStore } from "./leaderboard-store.mjs";
import { archiveSeason } from "./season-service.mjs";

let database;
let committed = false;
try {
  database = new DatabaseSync(workerData.file);
  database.exec("PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON; PRAGMA synchronous = NORMAL;");
  const result = archiveSeason(database, new LeaderboardStore(database), workerData);
  committed = true;
  const snapshotReleased = once(parentPort, "message");
  parentPort.postMessage({ result });
  await snapshotReleased;
  database.exec("PRAGMA wal_checkpoint(PASSIVE)");
} catch (error) {
  if (committed) console.error(`[rollover] WAL checkpoint: ${error.message}`);
  else parentPort.postMessage({ error: { message: error.message, code: error.code, statusCode: error.statusCode } });
} finally {
  database?.close();
}
