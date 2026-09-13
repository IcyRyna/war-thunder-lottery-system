import { mkdir, open, readFile, rm, stat } from "node:fs/promises";
import path from "node:path";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function withFileLock(lockFile, operation, options = {}) {
  const timeoutMs = options.timeoutMs ?? 3000;
  const staleMs = options.staleMs ?? 60_000;
  const started = Date.now();
  await mkdir(path.dirname(lockFile), { recursive: true });

  while (true) {
    let handle;
    try {
      handle = await open(lockFile, "wx", 0o600);
      await handle.writeFile(JSON.stringify({ pid: process.pid, acquiredAt: new Date().toISOString() }));
      await handle.close();
      try {
        return await operation();
      } finally {
        await rm(lockFile, { force: true });
      }
    } catch (error) {
      if (handle) await handle.close().catch(() => {});
      if (error.code !== "EEXIST") throw error;
      try {
        const details = JSON.parse(await readFile(lockFile, "utf8"));
        const age = Date.now() - Date.parse(details.acquiredAt);
        if (Number.isFinite(age) && age > staleMs) {
          await rm(lockFile, { force: true });
          continue;
        }
      } catch {
        const info = await stat(lockFile).catch(() => null);
        if (info && Date.now() - info.mtimeMs > staleMs) {
          await rm(lockFile, { force: true });
          continue;
        }
      }
      if (Date.now() - started >= timeoutMs) throw new Error(`Timed out acquiring lock: ${lockFile}`);
      await sleep(50 + Math.floor(Math.random() * 75));
    }
  }
}
