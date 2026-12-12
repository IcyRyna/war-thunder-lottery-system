# 项目开发与协作规约（AGENTS.md）

本文件为《战争雷霆抽箱模拟器》仓库的工程基建红线，适用于所有开发者与 AI 编程代理。任何功能开发、缺陷修复、页面回归或数据研究都必须严格遵守。

## 1. 极简中文顶层结构红线（强制门禁）

根目录实施严格白名单管理（**禁止平铺散落、禁止新建额外顶级文件夹**），由 `核心源码/scripts/check-repo.mjs` 和 `核心源码/scripts/githooks/pre-commit` 自动守卫：

| 顶层目录 | 用途 | 是否入 Git |
|---|---|---|
| `核心源码/` | 完整可发布程序源码（内含 `public/`、`server/`、`scripts/`、`tests/`、`ops/`、`RELEASE_ID`、`env.example`、`package.json`） | 是 |
| `项目文档/` | 架构说明、开发手册、变更日志、维护交接（全部中文文档） | 是 |
| `本地数据/` | 本机专用工作区（`游戏解包素材/`、`离线工具/`、`发布包/`、`运行数据/`、`研究数据/`、`临时区/`） | 否 |
| `历史备份/` | 历史清理压缩归档（`*.tar.gz`） | 否 |

根目录仅允许保留 5 个必要基础文件：`.gitignore`、`.gitattributes`、`AGENTS.md`、`package.json`、`README.md`。

**严禁行为**：
1. **严禁在根目录新建任何额外文件夹或零散文件**（包括临时中文核对目录如 `素材核对/`、`临时测试/`、`工作树核对/` 等）。
2. **严禁在 `核心源码/public/assets/` 与 `项目文档/预览图/*.webp` 之外存放任何图片或截图**（`*.png`、`*.jpg`、`*.webp` 等）。
3. **严禁把临时脚本、浏览器回归脚本、`.jsonl` 结果、压测日志、抓包 HTML 放在受管目录**——它们**唯一的合法落脚点是 `本地数据/临时区/`**。
4. **严禁将密钥（`.env`）、账号数据库（`*.sqlite*`）、备份归档（`*.tar.gz`）提交到 Git**。

## 2. 技术与线上兼容约束

- **运行时**：Node.js `>= 22.13`（原生 ESM `"type": "module"` + 内置 `node:sqlite` + 内置 `node:test`）。
- **零第三方 npm 运行依赖**：不引入 `node_modules` 与打包器，保持轻量单进程与低内存占用。
- **线上部署兼容**：`核心源码/` 内部保持 `public/`、`server/`、`scripts/`、`ops/`、`tests/` 路径稳定；`pack-release.mjs` 从 `核心源码/` 直接打包，生成的发布包与生产服务器 `/opt/抽奖小助手/` 的 nginx、systemd 和部署脚本 100% 兼容。

## 3. 改动后必走流程

1. **只改后端 / 脚本 / 文档 / 测试**：
   - 运行 `node 核心源码/scripts/check-all.mjs`（依次执行仓库卫生门禁、全量单元测试、前端缓存版本校验）。
2. **改了 `核心源码/public/` 下任意受管 JS/CSS/HTML**：
   - 先运行 `node 核心源码/scripts/stamp-version.mjs` 刷新 `?v=` 版本、`RELEASE_ID`、`sw.js` 缓存清单和 `scripts/.version-stamp.json`。
   - 再运行 `node 核心源码/scripts/check-all.mjs` 确认全部通过。
3. **改了概率模型或交付研究口径**：
   - 不得把视频检索覆盖量混入概率样本分母。
   - 必须同步更新 `核心源码/tests/probability-profiles.test.mjs`、`delivery-rules.test.mjs`、`sample-statistics.test.mjs` 与 `README.md`。
4. **发布打包**：
   - 运行 `node 核心源码/scripts/pack-release.mjs`（自动执行盖章 + 仓库门禁，并在 `本地数据/发布包/` 生成发布包）。
   - 详见 [项目文档/开发手册.md](项目文档/开发手册.md) 与 [核心源码/ops/README.md](核心源码/ops/README.md)。

## 4. Git 与工作树纪律

- 日常开发默认在主工作树与 `master` 分支进行；若确需使用独立分支或 `git worktree`，合并后必须及时清理多余工作树与临时分支。
- 首次克隆或切换环境后执行 `node 核心源码/scripts/install-hooks.mjs` 启用仓库 `pre-commit` 钩子。
- 定期运行 `node 核心源码/scripts/doctor.mjs` 体检环境，运行 `node 核心源码/scripts/clean-local.mjs --apply` 清空 `本地数据/临时区/`。
