#!/usr/bin/env node
// 安全清理本机临时产物与过期发布包。
// 默认仅演练（--dry-run），传入 --apply 才执行删除；默认保护 本地数据/临时区/交接便签.md（加 --all 一并清理）。

import { existsSync, readdirSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolveLayout } from "./check-repo.mjs";

const CODE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = resolveLayout(CODE_ROOT).workspaceRoot;
const args = process.argv.slice(2);
const apply = args.includes("--apply");
const includeAll = args.includes("--all");
const keepFlagIdx = args.indexOf("--keep-releases");
const keepReleases = keepFlagIdx >= 0 ? Math.max(0, Number(args[keepFlagIdx + 1] || 2)) : 2;

const PROTECTED_DIRS = [
  "本地数据/游戏解包素材",
  "本地数据/离线工具",
  "本地数据/研究数据",
  "本地数据/运行数据",
  "历史备份",
  ...(includeAll ? [] : ["本地数据/临时区/交接便签.md"])
];

function sizeBytes(targetPath) {
  const st = statSync(targetPath);
  if (!st.isDirectory()) return st.size;
  let total = 0;
  for (const entry of readdirSync(targetPath, { withFileTypes: true })) {
    total += sizeBytes(path.join(targetPath, entry.name));
  }
  return total;
}

function formatMB(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const candidates = [];

// 1. 本地数据/临时区 下临时产物（默认保护跨 Harness 交接便签.md）
const tmpDir = path.join(ROOT, "本地数据", "临时区");
if (existsSync(tmpDir)) {
  for (const entry of readdirSync(tmpDir)) {
    if (!includeAll && entry === "交接便签.md") continue;
    const full = path.join(tmpDir, entry);
    candidates.push({ path: full, reason: "临时实验/截图产物", bytes: sizeBytes(full) });
  }
}

// 2. 本地数据/发布包 超出保留数量的旧发布包
const releasesDir = path.join(ROOT, "本地数据", "发布包");
if (existsSync(releasesDir)) {
  const archives = readdirSync(releasesDir)
    .filter((name) => name.endsWith(".tar.gz"))
    .map((name) => {
      const full = path.join(releasesDir, name);
      return { name, full, mtimeMs: statSync(full).mtimeMs, bytes: statSync(full).size };
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs);
  for (const old of archives.slice(keepReleases)) {
    candidates.push({ path: old.full, reason: `超出保留上限(${keepReleases})的旧发布包`, bytes: old.bytes });
  }
}

// 3. 根目录遗留的 *.log / *.tmp
for (const entry of readdirSync(ROOT, { withFileTypes: true })) {
  if (!entry.isFile()) continue;
  if (/\.(log|tmp)$/i.test(entry.name)) {
    const full = path.join(ROOT, entry.name);
    candidates.push({ path: full, reason: "根目录临时日志/临时文件", bytes: statSync(full).size });
  }
}

console.log(`[clean-local] 模式: ${apply ? "执行清理 (--apply)" : "演练预览 (--dry-run)"}`);
console.log(`[clean-local] 已保护路径: ${PROTECTED_DIRS.join(", ")}`);

if (candidates.length === 0) {
  console.log("[clean-local] 没有需要清理的临时文件或过期发布包。");
  process.exit(0);
}

let totalBytes = 0;
for (const item of candidates) {
  totalBytes += item.bytes;
  const rel = path.relative(ROOT, item.path).replace(/\\/g, "/");
  console.log(`  ${apply ? "[删除]" : "[待删]"} ${rel} (${formatMB(item.bytes)}) — ${item.reason}`);
  if (apply) {
    rmSync(item.path, { recursive: true, force: true });
  }
}

console.log(`[clean-local] 共 ${candidates.length} 项，合计 ${formatMB(totalBytes)}${apply ? "（已清理）" : "（传入 --apply 执行清理）"}`);
