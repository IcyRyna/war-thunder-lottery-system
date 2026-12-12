#!/usr/bin/env node
// 启用项目内置 Git 钩子目录（核心源码/scripts/githooks）。

import { chmodSync, existsSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolveLayout } from "./check-repo.mjs";

const CODE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const layout = resolveLayout(CODE_ROOT);
const ROOT = layout.workspaceRoot;
const hooksRel = layout.mode === "workspace" ? "核心源码/scripts/githooks" : "scripts/githooks";
const hookFile = path.join(ROOT, hooksRel, "pre-commit");

if (!existsSync(path.join(ROOT, ".git"))) {
  console.error("[hooks] 当前目录不是 Git 仓库，跳过配置。");
  process.exit(1);
}
if (!existsSync(hookFile)) {
  console.error(`[hooks] 未找到 ${hooksRel}/pre-commit`);
  process.exit(1);
}

try {
  chmodSync(hookFile, 0o755);
} catch {
  // Windows 文件系统忽略 POSIX 权限位。
}

const res = spawnSync("git", ["config", "core.hooksPath", hooksRel], { cwd: ROOT, stdio: "inherit" });
if (res.status !== 0) {
  console.error("[hooks] 设置 core.hooksPath 失败");
  process.exit(res.status ?? 1);
}

spawnSync("git", ["config", "core.quotepath", "false"], { cwd: ROOT, stdio: "inherit" });

console.log(`[hooks] 已启用仓库 Git hooks：core.hooksPath = ${hooksRel}（已开启中文路径直接显示）`);
