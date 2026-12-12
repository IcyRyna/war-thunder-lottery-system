import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { resolveLayout } from "./check-repo.mjs";

const codeRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const layout = resolveLayout(codeRoot);

const stamp = spawnSync(process.execPath, [path.join(codeRoot, "scripts/stamp-version.mjs")], { cwd: codeRoot, stdio: "inherit" });
if (stamp.status !== 0) throw new Error("Version stamping failed");

const repoCheck = spawnSync(process.execPath, [path.join(codeRoot, "scripts/check-repo.mjs")], { cwd: codeRoot, stdio: "inherit" });
if (repoCheck.status !== 0) throw new Error("Repository hygiene check failed");

const release = (await readFile(path.join(codeRoot, "RELEASE_ID"), "utf8")).trim();
if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,80}$/.test(release)) throw new Error("Invalid release ID");

const outputDir = path.join(layout.workspaceRoot, "本地数据", "发布包");
await mkdir(outputDir, { recursive: true });
const archive = path.join(outputDir, `${release}.tar.gz`);

const entries = ["public", "server", "scripts", "ops", "tests", "package.json", "env.example", "RELEASE_ID"];
const result = spawnSync("tar", ["-czf", archive, ...entries], { cwd: codeRoot, stdio: "inherit" });
if (result.error) throw new Error(`tar is required: ${result.error.message}`);
if (result.status !== 0) throw new Error("Release packaging failed");
console.log(`Release archive: ${archive}`);
