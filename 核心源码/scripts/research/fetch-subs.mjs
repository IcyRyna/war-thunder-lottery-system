#!/usr/bin/env node
// 批量拉取 YouTube 视频自动字幕（研究采样第一步）。
// 用法：
//   node scripts/research/fetch-subs.mjs <视频ID或URL>...      # 指定视频
//   node scripts/research/fetch-subs.mjs --registered          # 拉取台账中登记的全部视频
//   node scripts/research/fetch-subs.mjs --registered --box military-survival-2026
// 选项：
//   --browser firefox       cookie 来源浏览器（默认 firefox；Edge 运行中会锁库失败）
//   --langs "en.*,pl,ru"    字幕语言（默认 "en.*,pl,ru,hu,de,es,fr,pt,uk"）
//   --delay 2000            每个视频之间的间隔毫秒数
// 字幕落到 本地数据/研究数据/字幕/<视频ID>.<lang>.vtt

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CODE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const WORKSPACE_ROOT = path.basename(CODE_ROOT) === "核心源码" ? path.dirname(CODE_ROOT) : CODE_ROOT;
const SUBS_DIR = path.join(WORKSPACE_ROOT, "本地数据", "研究数据", "字幕");
const SAMPLE_STATS = path.join(CODE_ROOT, "public", "sample-statistics.js");

const args = process.argv.slice(2);
function option(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
}
const browser = option("--browser", "firefox");
const langs = option("--langs", "en.*,pl,ru,hu,de,es,fr,pt,uk");
const delayMs = Number(option("--delay", "2000"));

function ytdlpPath() {
  const candidates = [
    process.env.YTDLP_PATH,
    path.join(WORKSPACE_ROOT, "本地数据", "离线工具", "yt-dlp", "bin", "yt-dlp.exe"),
    "yt-dlp"
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (candidate.includes(path.sep) || candidate.includes("/")) {
      if (existsSync(candidate)) return candidate;
    } else {
      return candidate; // 交给 PATH 解析
    }
  }
  console.error("找不到 yt-dlp：设置 YTDLP_PATH 或把 yt-dlp 放到 本地数据/离线工具/yt-dlp/bin/");
  process.exit(1);
}

function registeredVideoIds(boxId) {
  const src = readFileSync(SAMPLE_STATS, "utf8");
  const ids = [];
  const re = /youtubeSample\("([^"]+)"/g;
  let match;
  while ((match = re.exec(src)) !== null) ids.push(match[1]);
  if (boxId) {
    // 粗过滤：只保留军事箱台账段内的 ID（台账按箱子分段，段以 boxKey 出现为界）
    const boxStart = src.indexOf(`"${boxId}"`);
    const boxEnd = src.indexOf("deliveryEvidenceRecord = ", boxStart) > 0
      ? src.indexOf("const deliveryEvidenceRecord", boxStart)
      : src.length;
    const section = src.slice(boxStart, boxEnd);
    const scoped = [];
    const re2 = /youtubeSample\("([^"]+)"/g;
    while ((match = re2.exec(section)) !== null) scoped.push(match[1]);
    return scoped;
  }
  return ids;
}

function existingSubs() {
  if (!existsSync(SUBS_DIR)) return new Set();
  return new Set(readdirSync(SUBS_DIR).map((name) => name.replace(/\.[a-z-]+(\.orig)?\.vtt$/i, "").replace(/\.vtt$/i, "")));
}

const videoArgs = [];
let registered = false;
let boxId = null;
for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--browser" || arg === "--langs" || arg === "--delay") { i += 1; continue; }
  if (arg === "--registered") { registered = true; continue; }
  if (arg === "--box") { boxId = args[++i]; continue; }
  videoArgs.push(arg.replace(/^https:\/\/www\.youtube\.com\/watch\?v=/, ""));
}
if (registered) videoArgs.push(...registeredVideoIds(boxId));
if (!videoArgs.length) {
  console.error("没有指定视频。用法：node scripts/research/fetch-subs.mjs <视频ID>... | --registered [--box <boxId>]");
  process.exit(1);
}

mkdirSync(SUBS_DIR, { recursive: true });
const have = existingSubs();
const ytdlp = ytdlpPath();
let ok = 0;
for (let i = 0; i < videoArgs.length; i += 1) {
  const id = videoArgs[i];
  if (have.has(id)) {
    console.log(`[${i + 1}/${videoArgs.length}] ${id} 已有字幕，跳过`);
    continue;
  }
  const result = spawnSync(ytdlp, [
    "--cookies-from-browser", browser,
    "--skip-download",
    "--write-auto-subs",
    "--sub-langs", langs,
    "--sub-format", "vtt",
    "-o", path.join(SUBS_DIR, "%(id)s"),
    `https://www.youtube.com/watch?v=${id}`
  ], { encoding: "utf8", timeout: 180000 });
  const files = existsSync(SUBS_DIR) ? readdirSync(SUBS_DIR).filter((name) => name.startsWith(id)) : [];
  if (result.status === 0 && files.length) {
    ok += 1;
    console.log(`[${i + 1}/${videoArgs.length}] ${id} ✓ (${files.join(", ")})`);
  } else {
    const reason = String(result.stderr || "").split("\n").filter((line) => line.startsWith("ERROR")).join(" | ").slice(0, 200);
    console.log(`[${i + 1}/${videoArgs.length}] ${id} ✗ ${reason || "无字幕轨或下载失败"}`);
  }
  if (i < videoArgs.length - 1) await new Promise((resolve) => setTimeout(resolve, delayMs));
}
console.log(`完成：新拉取 ${ok}/${videoArgs.length} 个视频的字幕 → ${path.relative(ROOT, SUBS_DIR)}`);
