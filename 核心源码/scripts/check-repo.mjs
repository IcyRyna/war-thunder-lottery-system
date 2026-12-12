#!/usr/bin/env node
// 仓库结构与工程卫生门禁（自动兼容“中文顶层开发仓库”与“独立生产发布包”两种布局）。
// 用法：
//   node 核心源码/scripts/check-repo.mjs            # 全量检查目录白名单、敏感文件、版本一致性与语法
//   node 核心源码/scripts/check-repo.mjs --staged   # 仅检查 Git 暂存区变更（供 pre-commit 调用）

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

export const ALLOWED_WORKSPACE_ROOT_DIRS = new Set([
  ".git",
  "核心源码",
  "项目文档",
  "本地数据",
  "历史备份",
  "shared"
]);

export const ALLOWED_WORKSPACE_ROOT_FILES = new Set([
  ".gitattributes",
  ".gitignore",
  "AGENTS.md",
  "README.md",
  "package.json"
]);

export const ALLOWED_CODE_ROOT_DIRS = new Set([
  "ops",
  "public",
  "scripts",
  "server",
  "tests"
]);

export const ALLOWED_CODE_ROOT_FILES = new Set([
  ".editorconfig",
  "RELEASE_ID",
  "env.example",
  "package.json"
]);

const FORBIDDEN_FILE_PATTERNS = [
  { re: /(^|\/)\.env(\..+)?$/i, reason: "禁止提交环境密钥文件（配置模板请使用 核心源码/env.example）" },
  { re: /\.sqlite(-wal|-shm)?$/i, reason: "禁止提交 SQLite 数据库文件（本地联机数据请放 本地数据/运行数据/）" },
  { re: /\.(log|tmp|bak|orig)$/i, reason: "禁止提交日志或临时文件（请放 本地数据/临时区/）" },
  { re: /\.(tar\.gz|tgz|zip|7z|rar)$/i, reason: "禁止提交压缩归档文件（历史备份放 历史备份/，发布包放 本地数据/发布包/）" },
  { re: /\.jsonl$/i, reason: "禁止提交临时回归结果文件（请放 本地数据/临时区/）" },
  { re: /\.(pem|key|p12|pfx)$/i, reason: "禁止提交私钥或证书文件" }
];
const IMAGE_EXT_RE = /\.(png|jpe?g|webp|avif|gif|bmp)$/i;
const RELEASE_ID_RE = /^silver-box-(\d{8}-\d+)$/;

function toPosix(relPath) {
  return relPath.replace(/\\/g, "/");
}

export function resolveLayout(startDir) {
  const abs = path.resolve(startDir);
  if (existsSync(path.join(abs, "核心源码", "public"))) {
    return {
      mode: "workspace",
      workspaceRoot: abs,
      codeRoot: path.join(abs, "核心源码"),
      codePrefix: "核心源码/"
    };
  }
  const parent = path.dirname(abs);
  if (path.basename(abs) === "核心源码" && existsSync(path.join(parent, "AGENTS.md"))) {
    return {
      mode: "workspace",
      workspaceRoot: parent,
      codeRoot: abs,
      codePrefix: "核心源码/"
    };
  }
  return {
    mode: "release",
    workspaceRoot: abs,
    codeRoot: abs,
    codePrefix: ""
  };
}

function walkFiles(baseDir, subDirs) {
  const results = [];
  for (const dir of subDirs) {
    const abs = path.join(baseDir, dir);
    if (!existsSync(abs)) continue;
    const stack = [abs];
    while (stack.length > 0) {
      const current = stack.pop();
      for (const entry of readdirSync(current, { withFileTypes: true })) {
        if (entry.name === "__pycache__" || entry.name === "node_modules") {
          results.push(toPosix(path.relative(baseDir, path.join(current, entry.name))));
          continue;
        }
        const full = path.join(current, entry.name);
        if (entry.isDirectory()) {
          stack.push(full);
        } else {
          results.push(toPosix(path.relative(baseDir, full)));
        }
      }
    }
  }
  return results;
}

function checkForbiddenPath(relPath, layout, errors) {
  const normalized = toPosix(relPath);
  const parts = normalized.split("/");

  if (layout.mode === "workspace") {
    if (parts.length === 1) {
      if (!ALLOWED_WORKSPACE_ROOT_FILES.has(parts[0]) && !ALLOWED_WORKSPACE_ROOT_DIRS.has(parts[0])) {
        errors.push(`根目录出现未登记条目 "${parts[0]}"（临时文件请放 本地数据/临时区/）`);
      }
    } else if (!ALLOWED_WORKSPACE_ROOT_DIRS.has(parts[0])) {
      errors.push(`根目录出现未登记目录 "${parts[0]}/"（只允许 核心源码/、项目文档/、本地数据/、历史备份/）`);
    }
  } else {
    if (parts.length === 1) {
      if (!ALLOWED_CODE_ROOT_FILES.has(parts[0]) && !ALLOWED_CODE_ROOT_DIRS.has(parts[0])) {
        errors.push(`发布包根目录出现未登记条目 "${parts[0]}"`);
      }
    } else if (!ALLOWED_CODE_ROOT_DIRS.has(parts[0])) {
      errors.push(`发布包根目录出现未登记目录 "${parts[0]}/"`);
    }
  }

  for (const rule of FORBIDDEN_FILE_PATTERNS) {
    if (rule.re.test(normalized)) {
      errors.push(`${normalized}: ${rule.reason}`);
    }
  }

  const assetsPrefix = `${layout.codePrefix}public/assets/`;
  const isDocPreviewWebp = layout.mode === "workspace" && /^项目文档\/预览图\/[^/]+\.webp$/i.test(normalized);
  if (IMAGE_EXT_RE.test(normalized) && !normalized.startsWith(assetsPrefix) && !isDocPreviewWebp) {
    errors.push(`${normalized}: 仅允许在 ${assetsPrefix}（或 项目文档/预览图/*.webp）存放图片（临时验收截图请放 本地数据/临时区/）`);
  }

  if (normalized.includes("__pycache__") || normalized.endsWith(".pyc")) {
    errors.push(`${normalized}: 禁止保留 Python 缓存文件`);
  }
}

function checkMjsSyntax(baseDir, files, errors) {
  const mjsFiles = files.filter((rel) => rel.endsWith(".mjs") && existsSync(path.join(baseDir, rel)));
  for (const rel of mjsFiles) {
    const res = spawnSync(process.execPath, ["--check", path.join(baseDir, rel)], { encoding: "utf8" });
    if (res.status !== 0) {
      const detail = (res.stderr || res.stdout || "语法错误").trim().split(/\r?\n/)[0];
      errors.push(`${rel}: ESM 语法检查失败 (${detail})`);
    }
  }
}

function getStagedFiles(repoRoot) {
  const res = spawnSync("git", ["-c", "core.quotepath=false", "diff", "--cached", "--name-only", "--diff-filter=ACMR"], {
    cwd: repoRoot,
    encoding: "utf8"
  });
  if (res.status !== 0) {
    throw new Error(`无法读取 Git 暂存区: ${(res.stderr || "").trim()}`);
  }
  return res.stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function checkRepository(startDir, options = {}) {
  const { stagedOnly = false, checkSyntax = true } = options;
  const layout = resolveLayout(startDir);
  const errors = [];
  const warnings = [];

  // 1. 目录白名单校验
  if (layout.mode === "workspace") {
    for (const entry of readdirSync(layout.workspaceRoot, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!ALLOWED_WORKSPACE_ROOT_DIRS.has(entry.name)) {
          errors.push(`根目录出现未登记目录 "${entry.name}/"（请归入中文主目录或移至 本地数据/临时区/）`);
        }
      } else if (!ALLOWED_WORKSPACE_ROOT_FILES.has(entry.name)) {
        errors.push(`根目录出现未登记文件 "${entry.name}"（文档放 项目文档/，临时文件放 本地数据/临时区/）`);
      }
    }
  }

  for (const entry of readdirSync(layout.codeRoot, { withFileTypes: true })) {
    const label = layout.mode === "workspace" ? "核心源码/" : "发布包根目录";
    if (entry.isDirectory()) {
      if (!ALLOWED_CODE_ROOT_DIRS.has(entry.name)) {
        errors.push(`${label} 出现未登记目录 "${entry.name}/"`);
      }
    } else if (!ALLOWED_CODE_ROOT_FILES.has(entry.name)) {
      errors.push(`${label} 出现未登记文件 "${entry.name}"`);
    }
  }

  // 2. package.json 与版本一致性
  for (const pkgPath of new Set([path.join(layout.workspaceRoot, "package.json"), path.join(layout.codeRoot, "package.json")])) {
    if (!existsSync(pkgPath)) {
      errors.push(`缺少 ${toPosix(path.relative(layout.workspaceRoot, pkgPath)) || "package.json"}`);
    } else {
      try {
        const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
        if (pkg.type !== "module") errors.push(`${toPosix(path.relative(layout.workspaceRoot, pkgPath))} 必须保持 type=module`);
      } catch (error) {
        errors.push(`package.json 解析失败: ${error.message}`);
      }
    }
  }

  const releaseIdPath = path.join(layout.codeRoot, "RELEASE_ID");
  const stampStatePath = path.join(layout.codeRoot, "scripts", ".version-stamp.json");
  if (existsSync(releaseIdPath)) {
    const releaseId = readFileSync(releaseIdPath, "utf8").trim();
    const match = RELEASE_ID_RE.exec(releaseId);
    if (!match) {
      errors.push(`RELEASE_ID 格式非法: "${releaseId}"（应为 silver-box-YYYYMMDD-N）`);
    } else if (existsSync(stampStatePath)) {
      try {
        const stamp = JSON.parse(readFileSync(stampStatePath, "utf8"));
        if (stamp.version && stamp.version !== match[1]) {
          errors.push(`RELEASE_ID (${match[1]}) 与 scripts/.version-stamp.json (${stamp.version}) 不一致，请运行版本盖章脚本`);
        }
      } catch (error) {
        errors.push(`scripts/.version-stamp.json 解析失败: ${error.message}`);
      }
    }
  } else {
    errors.push(`缺少 ${layout.codePrefix}RELEASE_ID`);
  }

  // 3. 文件级规则与语法检查
  const managedDirs = layout.mode === "workspace"
    ? ["核心源码", "项目文档"]
    : ["ops", "public", "scripts", "server", "tests"];
  const targetFiles = stagedOnly
    ? getStagedFiles(layout.workspaceRoot)
    : walkFiles(layout.workspaceRoot, managedDirs);

  for (const rel of targetFiles) {
    checkForbiddenPath(rel, layout, errors);
  }

  if (checkSyntax) {
    checkMjsSyntax(layout.workspaceRoot, targetFiles, errors);
  }

  // 4. 暂存区含前端资源时自动检查版本盖章
  const publicPrefix = `${layout.codePrefix}public/`;
  if (stagedOnly && targetFiles.some((rel) => rel.startsWith(publicPrefix))) {
    const stampCheck = spawnSync(process.execPath, [path.join(layout.codeRoot, "scripts", "stamp-version.mjs"), "--check"], {
      cwd: layout.codeRoot,
      encoding: "utf8"
    });
    if (stampCheck.status !== 0) {
      errors.push(`本次暂存包含 ${publicPrefix} 资源变更，但尚未盖章，请运行: node ${layout.codePrefix}scripts/stamp-version.mjs`);
    }
  }

  return {
    ok: errors.length === 0,
    mode: layout.mode,
    checkedCount: targetFiles.length,
    errors,
    warnings
  };
}

function main() {
  const codeRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const args = new Set(process.argv.slice(2));
  const stagedOnly = args.has("--staged");
  const skipSyntax = args.has("--no-syntax");

  const result = checkRepository(codeRoot, { stagedOnly, checkSyntax: !skipSyntax });
  for (const warning of result.warnings) {
    console.warn(`[repo-check] 警告: ${warning}`);
  }
  if (!result.ok) {
    console.error(`[repo-check] 检查未通过（共 ${result.errors.length} 项问题）：`);
    for (const err of result.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }
  const modeLabel = stagedOnly ? "暂存区" : result.mode === "workspace" ? "中文开发仓库" : "发布包";
  console.log(`[repo-check] 通过（${modeLabel}检查 ${result.checkedCount} 个受管路径，目录白名单与版本一致性正常）`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
