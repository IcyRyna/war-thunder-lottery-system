#!/usr/bin/env node
// 扫描本地字幕，找出「载具名 + 兑换券/直接入库」的候选交付事件（研究采样第二步）。
// 用法：
//   node scripts/research/scan-subs.mjs                 # 扫描 .local-data/subs 下全部字幕
//   node scripts/research/scan-subs.mjs <视频ID>...     # 只扫指定视频
// 选项：
//   --box military-survival-2026   载具奖池来源（默认军事生存套件，从 public/app.js 提取）
// 输出：本地数据/研究数据/扫描报告/scan-<时间戳>.md
// 注意：报告只是候选清单，写入严格样本前必须人工回看时间戳上下文并核对奖池归属。

import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CODE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const WORKSPACE_ROOT = path.basename(CODE_ROOT) === "核心源码" ? path.dirname(CODE_ROOT) : CODE_ROOT;
const SUBS_DIR = path.join(WORKSPACE_ROOT, "本地数据", "研究数据", "字幕");
const RESEARCH_DIR = path.join(WORKSPACE_ROOT, "本地数据", "研究数据", "扫描报告");

const args = process.argv.slice(2);
const boxIndex = args.indexOf("--box");
const BOX_ID = boxIndex >= 0 ? args[boxIndex + 1] : "military-survival-2026";
const onlyIds = args.filter((arg, i) => !arg.startsWith("--") && !(boxIndex >= 0 && i === boxIndex + 1));

// ---- 从 public/app.js 提取箱子的载具奖池（含 ...BOX_POOLS.travel.vehicles 展开） ----
function extractPool(boxId) {
  const src = readFileSync(path.join(CODE_ROOT, "public", "app.js"), "utf8");
  const boxes = {};
  const re = /id:\s*"([a-z0-9-]+)"[\s\S]*?vehicles:\s*\[([\s\S]*?)\]\n/g;
  let match;
  while ((match = re.exec(src)) !== null) {
    boxes[match[1]] = match[2];
  }
  const resolve = (body, depth = 0) => {
    if (depth > 3) return [];
    const items = [];
    const parts = body.split(",");
    for (const part of parts) {
      const trimmed = part.trim().replace(/^"|"$/g, "");
      if (!trimmed) continue;
      const spread = trimmed.match(/^\.\.\.BOX_POOLS\.([a-z0-9-]+)\.vehicles$/);
      if (spread) items.push(...resolve(boxes[spread[1]] ?? "", depth + 1));
      else items.push(trimmed);
    }
    return items;
  };
  if (!boxes[boxId]) {
    console.error(`在 public/app.js 里找不到箱子 ${boxId} 的奖池`);
    process.exit(1);
  }
  return [...new Set(resolve(boxes[boxId]))];
}

// ---- VTT 解析：去重滚动字幕，输出 [秒, 文本] ----
function parseVtt(text) {
  const cues = [];
  let current = null;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    const m = line.match(/^(\d+):(\d+):(\d+\.\d+) --> /);
    if (m) {
      current = { t: Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]), text: "" };
      cues.push(current);
      continue;
    }
    if (!current || !line || /^(WEBVTT|Kind:|Language:)/.test(line)) continue;
    current.text += ` ${line.replace(/<[^>]+>/g, "")}`;
  }
  const merged = [];
  for (const cue of cues) {
    const clean = cue.text.replace(/\s+/g, " ").trim();
    if (clean && (!merged.length || merged[merged.length - 1].text !== clean)) {
      merged.push({ t: cue.t, text: clean });
    }
  }
  return merged;
}

const normalize = (value) => String(value).toLowerCase().replace(/[\s\-_.–—]/g, "");

const COUPON_RE = [
  /\bcoupons?\b/i, /\bvouchers?\b/i,
  /\bkupon[a-ząćęłńóśźż]*\b/i,
  /купон[a-zа-яё]*/i,
  /\bgutschein/i, /\bcup[óo]m?\b/i
];
const DIRECT_RE = [
  /to (?:my |the )?(?:garage|hangar|account)/i,
  /straight (?:to|into)/i, /\bdirectly into/i,
  /no coupon/i, /didn['’]t (?:get|see) [^.]{0,20}coupon/i, /not .{0,10}coupon/i,
  /\bhangar\b/i, /\bna koncie\b/i, /\bbez kuponu\b/i, /\bnie ma kuponu\b/i,
  /\bангар[ае]?\b/i, /\bна счёт\b/i, /\bбез купона\b/i, /\bне купон\b/i,
  /\bgarázs\b/i, /\bkupon nélkül\b/i
];

// ---- 主流程 ----
const pool = extractPool(BOX_ID);
// 为每辆载具生成匹配别名：全名 + 首个字母数字 token 的递减前缀（口播常说短名，如 F-14A IRIAF → f14）
function aliasesFor(name) {
  const norm = normalize(name);
  const aliases = new Set([norm]);
  const firstToken = normalize(name.split(/[\s(（]+/)[0]);
  for (let len = firstToken.length; len >= 3; len -= 1) {
    aliases.add(firstToken.slice(0, len));
  }
  return [...aliases].filter((alias) => alias.length >= 3);
}
const poolNorm = pool.map((name) => ({ name, aliases: aliasesFor(name) }));

if (!existsSync(SUBS_DIR)) {
  console.error(`字幕目录不存在：${SUBS_DIR}，先跑 fetch-subs.mjs`);
  process.exit(1);
}
const files = readdirSync(SUBS_DIR).filter((name) => name.endsWith(".vtt"));
const grouped = new Map();
for (const file of files) {
  const id = file.replace(/\.[a-z-]+(\.orig)?\.vtt$/i, "").replace(/\.vtt$/i, "");
  if (onlyIds.length && !onlyIds.includes(id)) continue;
  if (!grouped.has(id)) grouped.set(id, []);
  grouped.get(id).push(path.join(SUBS_DIR, file));
}

const fmt = (t) => `${Math.floor(t / 3600)}:${String(Math.floor((t % 3600) / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

let report = `# 字幕候选事件扫描报告\n\n- 生成时间：${new Date().toISOString()}\n- 奖池：${BOX_ID}（${pool.length} 辆载具）\n- 扫描视频：${grouped.size} 个\n\n> 报告仅为候选清单。写入严格样本前必须：① 人工回看时间戳上下文确认交付形态；② 确认未拥有（重复转化不算）；③ 确认载具属于本箱奖池。\n`;

let hitTotal = 0;
for (const [id, paths] of [...grouped.entries()].sort()) {
  const hits = [];
  for (const filePath of paths) {
    const lang = path.basename(filePath, ".vtt");
    const cues = parseVtt(readFileSync(filePath, "utf8"));
    const normCues = cues.map((cue) => ({ ...cue, norm: normalize(cue.text) }));
    for (let i = 0; i < normCues.length; i += 1) {
      const context = normCues.slice(Math.max(0, i - 1), i + 2).map((cue) => cue.text).join(" ");
      for (const vehicle of poolNorm) {
        if (!vehicle.aliases.some((alias) => normCues[i].norm.includes(alias))) continue;
        const coupon = COUPON_RE.some((re) => re.test(context));
        const direct = DIRECT_RE.some((re) => re.test(context));
        if (!coupon && !direct) continue;
        hits.push({
          t: cues[i].t, vehicle: vehicle.name, lang: lang.replace(id, "") || "?",
          form: coupon && direct ? "coupon?+direct?" : coupon ? "coupon?" : "direct?",
          context
        });
      }
    }
  }
  // 同一载具 ±120 秒内的命中去重
  const deduped = [];
  for (const hit of hits.sort((a, b) => a.t - b.t)) {
    if (!deduped.some((seen) => seen.vehicle === hit.vehicle && Math.abs(seen.t - hit.t) < 120)) {
      deduped.push(hit);
    }
  }
  if (!deduped.length) continue;
  hitTotal += deduped.length;
  report += `\n## ${id}\n\n`;
  for (const hit of deduped) {
    report += `- **[${fmt(hit.t)}] ${hit.vehicle} → ${hit.form}**（${hit.lang}）\n  - ${hit.context.slice(0, 260)}\n`;
  }
}

if (!hitTotal) report += "\n（无候选命中）\n";
mkdirSync(RESEARCH_DIR, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const outPath = path.join(RESEARCH_DIR, `scan-${stamp}.md`);
writeFileSync(outPath, report);
console.log(`扫描完成：${grouped.size} 个视频，${hitTotal} 个候选事件 → ${path.relative(ROOT, outPath)}`);
