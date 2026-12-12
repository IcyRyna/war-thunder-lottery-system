#!/usr/bin/env node
// 一键执行全部工程门禁：仓库卫生检查 -> 全量单元测试 -> 前端版本盖章检查。

import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const CODE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const steps = [
  { name: "仓库结构与卫生门禁", args: ["scripts/check-repo.mjs"] },
  { name: "全量单元测试", args: ["--test"] },
  { name: "前端缓存版本校验", args: ["scripts/stamp-version.mjs", "--check"] }
];

for (const step of steps) {
  console.log(`\n=== [check] ${step.name} ===`);
  const res = spawnSync(process.execPath, step.args, { cwd: CODE_ROOT, stdio: "inherit" });
  if (res.status !== 0) {
    console.error(`\n[check] 失败于阶段：${step.name}（退出码 ${res.status ?? 1}）`);
    process.exit(res.status ?? 1);
  }
}

console.log("\n=== [check] 全部门禁已通过 ===");
