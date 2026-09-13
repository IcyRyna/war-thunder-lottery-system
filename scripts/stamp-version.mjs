#!/usr/bin/env node
// 版本号自动盖章：public 下被 index.html 引用的 js/css 一律使用统一缓存版本号。
// 检测到文件内容变化时自动递归 YYYYMMDD-N 版本并重写引用，替代手工改 ?v=。
// 用法：
//   node scripts/stamp-version.mjs            # 有变化才升版本
//   node scripts/stamp-version.mjs --set 20260914-28   # 强制指定版本
//   node scripts/stamp-version.mjs --check    # 只检查，不写入（有变化退出码 1）

import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(ROOT, "public");
const INDEX = path.join(PUBLIC, "index.html");
const STATE_FILE = path.join(ROOT, "scripts", ".version-stamp.json");
const SW_FILE = path.join(PUBLIC, "sw.js");

const args = process.argv.slice(2);
const setFlag = args.includes("--set") ? args[args.indexOf("--set") + 1] : null;
const checkOnly = args.includes("--check");
const VERSION_RE = /^\d{8}-\d+$/;

function listPublicFiles(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name === "assets" && false) continue; // assets 里的图标不参与版本号
      listPublicFiles(full, out);
    } else if (/\.(js|css|json|svg|png|jpg|webp|ttf)$/i.test(name)) {
      out.push(full);
    }
  }
  return out;
}

function sha256(file) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

function todayStamp() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}${m}${day}`;
}

const html = readFileSync(INDEX, "utf8");

// 1. 收集 index.html 引用的本地资源（相对路径，不含外链）
const refRe = /(src|href)="([^"#:]+?)(\?v=[^"]*)?"/g;
const referenced = [];
let match;
while ((match = refRe.exec(html)) !== null) {
  const target = match[2];
  if (/^(https?:)?\/\//.test(target) || target.startsWith("#") || target.startsWith("data:")) continue;
  referenced.push(target);
}

// 2. 参与版本号监测的文件：index.html 引用的 js/css + manifest.json / mobile-overrides.css
//    （index.html 与 sw.js 是盖章产物，不参与指纹，否则会自激循环）
const watched = new Set();
for (const rel of referenced) {
  if (/\.(js|css)$/i.test(rel)) watched.add(path.join(PUBLIC, rel));
}
for (const extra of ["manifest.json", "mobile-overrides.css", "assets/app-icon-192.png", "assets/app-icon-512.png", "assets/app-icon-maskable-512.png", "assets/app-icon-180.png"]) {
  const full = path.join(PUBLIC, extra);
  if (existsSync(full)) watched.add(full);
}
for (const file of watched) {
  if (!existsSync(file)) {
    console.error(`[stamp] 引用的文件不存在: ${path.relative(ROOT, file)}`);
    process.exit(1);
  }
}

// 3. 计算内容指纹，与上次盖章状态比较
const hashes = {};
for (const file of [...watched].sort()) {
  hashes[path.relative(PUBLIC, file).replace(/\\/g, "/")] = sha256(file);
}

let state = null;
if (existsSync(STATE_FILE)) {
  try {
    state = JSON.parse(readFileSync(STATE_FILE, "utf8"));
  } catch {
    state = null;
  }
}

let version;
if (setFlag) {
  if (!VERSION_RE.test(setFlag)) {
    console.error(`[stamp] --set 需要YYYYMMDD-N 格式，收到: ${setFlag}`);
    process.exit(1);
  }
  version = setFlag;
} else if (state && state.version && state.hashes) {
  const changed = Object.keys({ ...state.hashes, ...hashes }).some(
    (key) => state.hashes[key] !== hashes[key]
  );
  if (!changed) {
    console.log(`[stamp] 无变化，保持版本 ${state.version}`);
    process.exit(0);
  }
  const [prevDate, prevN] = state.version.split("-");
  const today = todayStamp();
  version = prevDate === today ? `${today}-${Number(prevN) + 1}` : `${today}-1`;
} else {
  version = `${todayStamp()}-1`;
}

if (!checkOnly) {
  // 4. 重写 index.html：所有本地 js/css 引用统一为新版本号；没有 ?v= 的补上
  let out = html;
  out = out.replace(/(src|href)="([^"#:]+?)\?v=[^"]*"/g, (full, attr, target) => {
    if (/^(https?:)?\/\//.test(target)) return full;
    return `${attr}="${target}?v=${version}"`;
  });
  out = out.replace(/(src|href)="(\/[^"#:]+?|(?!\w+:)[^"#:\/][^"#:]*?)\.(js|css)"/gi, (full, attr, target, ext) => {
    if (/^(https?:)?\/\//.test(target)) return full;
    return `${attr}="${target}.${ext}?v=${version}"`;
  });
  writeFileSync(INDEX, out);

  // 5. 同步 service worker 的缓存版本与 PRECACHE 清单
  if (existsSync(SW_FILE)) {
    let sw = readFileSync(SW_FILE, "utf8");
    sw = sw.replace(/const CACHE_VERSION = "[^"]*";/, `const CACHE_VERSION = "${version}";`);
    const versionedRefs = referenced
      .filter((rel) => /\.(js|css)$/i.test(rel))
      .map((rel) => `  "./${rel}?v=${version}"`);
    const precacheList = [
      '  "./"',
      '  "./index.html"',
      '  "./manifest.json"',
      ...versionedRefs,
      '  "./assets/war-thunder-logo.svg"',
      '  "./assets/app-icon-192.png"',
      '  "./assets/app-icon-512.png"',
      '  "./assets/app-icon-maskable-512.png"'
    ].join(",\n");
    sw = sw.replace(
      /\/\* PRECACHE-BEGIN[\s\S]*?\/\* PRECACHE-END \*\/\n/,
      `/* PRECACHE-BEGIN（由 stamp-version.mjs 依据 index.html 自动重写） */\nconst PRECACHE = [\n${precacheList}\n];\n/* PRECACHE-END */\n`
    );
    writeFileSync(SW_FILE, sw);
  }

  writeFileSync(STATE_FILE, `${JSON.stringify({ version, hashes }, null, 2)}\n`);
  console.log(`[stamp] 已盖章 ${version}（${Object.keys(hashes).length} 个受管文件）`);
} else {
  console.log(`[stamp] 需要升版本 → ${version}（当前 ${state ? state.version : "未盖章"}）`);
  process.exit(1);
}
