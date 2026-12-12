#!/usr/bin/env node
// 开发环境、Git 工作树与多 Harness（AGY + Codex）接手体检雷达。

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkRepository, resolveLayout } from "./check-repo.mjs";

const CODE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const layout = resolveLayout(CODE_ROOT);
const ROOT = layout.workspaceRoot;

function runCapture(cmd, args) {
  const res = spawnSync(cmd, args, { cwd: ROOT, encoding: "utf8" });
  return { ok: res.status === 0, stdout: (res.stdout || "").trim(), stderr: (res.stderr || "").trim() };
}

function parseNodeVersion(v) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)/.exec(v);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0];
}

function isNodeSupported(v) {
  const [maj, min] = parseNodeVersion(v);
  return maj > 22 || (maj === 22 && min >= 13);
}

console.log("=== 抽奖模拟器 · 开发环境与多 Harness 接手体检 (doctor) ===");

const nodeOk = isNodeSupported(process.version);
console.log(`[runtime] Node.js: ${process.version} (${nodeOk ? "满足 >=22.13" : "版本过低，要求 >=22.13"})`);

const releaseId = existsSync(path.join(CODE_ROOT, "RELEASE_ID"))
  ? readFileSync(path.join(CODE_ROOT, "RELEASE_ID"), "utf8").trim()
  : "(缺失)";
console.log(`[release] 当前 RELEASE_ID: ${releaseId} | 布局模式: ${layout.mode}`);

const py = runCapture("python", ["--version"]);
if (py.ok) {
  const deps = runCapture("python", [
    "-c",
    "import importlib.util as u; print(','.join(f'{n}:{\"ok\" if u.find_spec(n) else \"missing\"}' for n in ('PIL','resvg_py','fontTools')))"
  ]);
  console.log(`[python]  ${py.stdout || py.stderr} (${deps.ok ? deps.stdout : "依赖探测失败"})`);
} else {
  console.log("[python]  未检测到 python（仅重建缩略图/字体时需要，运行与测试不受影响）");
}

// 多 Harness 规则源与交接便签探测（AGY + Codex 共用 AGENTS.md）
const rootAgents = existsSync(path.join(ROOT, "AGENTS.md"));
const codeAgents = existsSync(path.join(CODE_ROOT, "AGENTS.md"));
const localOverride = existsSync(path.join(ROOT, "AGENTS.override.md"));
console.log(`[harness] 共享规则: 根 AGENTS.md(${rootAgents ? "就绪" : "缺失"}) | 核心源码/AGENTS.md(${codeAgents ? "就绪" : "缺失"}) | 本机覆盖(${localOverride ? "已启用" : "无"})`);

const handoffNote = path.join(ROOT, "HANDOFF.md");
if (existsSync(handoffNote)) {
  const st = statSync(handoffNote);
  const ageDays = Math.floor((Date.now() - st.mtimeMs) / 86_400_000);
  const staleTip = ageDays >= 3 ? ` [警告: 已 ${ageDays} 天未更新，如已过时请及时清理或删除]` : "";
  const preview = readFileSync(handoffNote, "utf8")
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .slice(0, 10);
  console.log(`[handoff] 检测到动态交接单（HANDOFF.md，更新于 ${st.mtime.toISOString().slice(0, 16).replace("T", " ")}）${staleTip}：`);
  for (const line of preview) console.log(`          ${line}`);
} else {
  console.log("[handoff] 根目录无 HANDOFF.md（当前无未完结交接事项）");
}

if (existsSync(path.join(ROOT, ".git"))) {
  const branch = runCapture("git", ["branch", "--show-current"]);
  const wt = runCapture("git", ["worktree", "list", "--porcelain"]);
  const wtCount = wt.ok ? wt.stdout.split(/\r?\n/).filter((l) => l.startsWith("worktree ")).length : 0;
  const hooks = runCapture("git", ["config", "--get", "core.hooksPath"]);
  const quotepath = runCapture("git", ["config", "--get", "core.quotepath"]);
  const status = runCapture("git", ["status", "--porcelain"]);
  const dirtyCount = status.ok && status.stdout ? status.stdout.split(/\r?\n/).length : 0;
  console.log(`[git]     分支: ${branch.stdout || "(detached)"} | 工作树数量: ${wtCount}${wtCount > 1 ? " (提示: 请及时清理多余 worktree)" : ""} | 未提交项: ${dirtyCount}`);
  console.log(`[git]     hooksPath: ${hooks.stdout || "(未配置，运行 node 核心源码/脚本/install-hooks.mjs 启用)"} | quotepath: ${quotepath.stdout || "default"}`);
} else {
  console.log("[git]     非 Git 源码目录（可能位于发布包解压环境）");
}

const localDataDir = path.join(ROOT, "本地数据");
const partitions = ["游戏解包素材", "离线工具", "发布包", "运行数据", "研究数据", "临时区"];
if (existsSync(localDataDir)) {
  const summary = partitions.map((name) => {
    const p = path.join(localDataDir, name);
    if (!existsSync(p)) return `${name}:缺失`;
    return `${name}(${readdirSync(p).length})`;
  });
  console.log(`[local]   本地数据分区: ${summary.join(" | ")}`);
}

const backupsDir = path.join(ROOT, "历史备份");
if (existsSync(backupsDir)) {
  console.log(`[backup]  历史备份归档数: ${readdirSync(backupsDir).length}`);
}

const repo = checkRepository(CODE_ROOT, { stagedOnly: false, checkSyntax: false });
if (repo.ok) {
  console.log(`[hygiene] 仓库结构合规（检查 ${repo.checkedCount} 个受管路径）`);
} else {
  console.error(`[hygiene] 发现 ${repo.errors.length} 项结构问题：`);
  for (const err of repo.errors) console.error(`  - ${err}`);
  process.exitCode = 1;
}

if (!nodeOk) process.exitCode = 1;
