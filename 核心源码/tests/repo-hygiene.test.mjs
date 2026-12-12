import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkRepository } from "../scripts/check-repo.mjs";

const CODE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function createWorkspaceFixture() {
  const root = await mkdtemp(path.join(tmpdir(), "silver-ws-hygiene-"));
  const code = path.join(root, "核心源码");
  await mkdir(path.join(code, "public", "assets"), { recursive: true });
  await mkdir(path.join(code, "server"), { recursive: true });
  await mkdir(path.join(code, "scripts"), { recursive: true });
  await mkdir(path.join(code, "tests"), { recursive: true });
  await mkdir(path.join(root, "项目文档"), { recursive: true });
  await writeFile(path.join(root, "AGENTS.md"), "# rules\n");
  await writeFile(path.join(root, "README.md"), "# readme\n");
  await writeFile(path.join(root, "package.json"), JSON.stringify({ name: "ws", type: "module" }) + "\n");
  await writeFile(path.join(code, "package.json"), JSON.stringify({ name: "code", type: "module" }) + "\n");
  await writeFile(path.join(code, "RELEASE_ID"), "silver-box-20261212-1\n");
  await writeFile(path.join(code, "scripts", ".version-stamp.json"), JSON.stringify({ version: "20261212-1", hashes: {} }) + "\n");
  return { root, code };
}

async function createReleaseFixture() {
  const dir = await mkdtemp(path.join(tmpdir(), "silver-rel-hygiene-"));
  await mkdir(path.join(dir, "public", "assets"), { recursive: true });
  await mkdir(path.join(dir, "server"), { recursive: true });
  await mkdir(path.join(dir, "scripts"), { recursive: true });
  await mkdir(path.join(dir, "tests"), { recursive: true });
  await writeFile(path.join(dir, "package.json"), JSON.stringify({ name: "rel", type: "module" }) + "\n");
  await writeFile(path.join(dir, "RELEASE_ID"), "silver-box-20261212-1\n");
  await writeFile(path.join(dir, "scripts", ".version-stamp.json"), JSON.stringify({ version: "20261212-1", hashes: {} }) + "\n");
  return dir;
}

test("当前仓库结构、中文顶层白名单与版本一致性通过卫生门禁", () => {
  const result = checkRepository(CODE_ROOT, { stagedOnly: false, checkSyntax: false });
  assert.equal(result.ok, true, `仓库卫生门禁失败:\n${result.errors.join("\n")}`);
  assert.ok(result.checkedCount > 0);
});

test("开发仓库模式可拦截根目录爆开目录、越界截图、敏感文件与版本失配", async (t) => {
  const { root, code } = await createWorkspaceFixture();
  t.after(() => rm(root, { recursive: true, force: true }));

  assert.equal(checkRepository(code, { stagedOnly: false, checkSyntax: false }).ok, true);

  await mkdir(path.join(root, "素材核对"), { recursive: true });
  await writeFile(path.join(root, "项目文档", "screenshot.png"), "fake-png");
  await writeFile(path.join(code, "server", "leak.sqlite"), "fake-db");
  await writeFile(path.join(code, "scripts", "result.jsonl"), "{}\n");
  await writeFile(path.join(code, "RELEASE_ID"), "silver-box-20261212-9\n");

  const bad = checkRepository(code, { stagedOnly: false, checkSyntax: false });
  assert.equal(bad.ok, false);
  const joined = bad.errors.join("\n");
  assert.match(joined, /素材核对/);
  assert.match(joined, /项目文档\/screenshot\.png/);
  assert.match(joined, /核心源码\/server\/leak\.sqlite/);
  assert.match(joined, /核心源码\/scripts\/result\.jsonl/);
  assert.match(joined, /不一致/);
});

test("生产发布包单层模式（无外层中文目录与 .git）也能独立通过卫生门禁", async (t) => {
  const dir = await createReleaseFixture();
  t.after(() => rm(dir, { recursive: true, force: true }));

  const res = checkRepository(dir, { stagedOnly: false, checkSyntax: false });
  assert.equal(res.ok, true, res.errors.join("\n"));
  assert.equal(res.mode, "release");
});
