import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const stamp = spawnSync(process.execPath, [path.join(root, "scripts/stamp-version.mjs")], { cwd: root, stdio: "inherit" });
if (stamp.status !== 0) throw new Error("Version stamping failed");
const release = (await readFile(path.join(root, "RELEASE_ID"), "utf8")).trim();
if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,80}$/.test(release)) throw new Error("Invalid release ID");
const outputDir = path.join(root, ".local-data", "releases");
await mkdir(outputDir, { recursive: true });
const archive = path.join(outputDir, `${release}.tar.gz`);
const result = spawnSync("tar", ["-czf", path.relative(root, archive), "public", "server", "scripts", "ops", "tests", "package.json", "README.md", "HANDOFF.md", ".gitattributes", ".gitignore", "env.example", "RELEASE_ID"], { cwd: root, stdio: "inherit" });
if (result.error) throw new Error(`tar is required: ${result.error.message}`);
if (result.status !== 0) throw new Error("Release packaging failed");
console.log(`Release archive: ${archive}`);
