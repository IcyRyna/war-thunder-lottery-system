# 项目开发与多 Harness 协作规约（AGENTS.md）

本文件为《战争雷霆抽箱模拟器》仓库的工程基建红线与 **Antigravity（AGY）+ OpenAI Codex** 双 Harness 统一协作宪章。AGY 与 Codex 均原生自动加载根目录 `AGENTS.md` 与子目录 `核心源码/AGENTS.md`，**严禁在根目录另建 `.codex/`、`.antigravity/`、`.agent/`、`.agents/`、`.serena/` 等私有配置目录**。

## 1. 全中文极简目录红线（强制门禁）

根目录与 `核心源码/` 均实施严格白名单管理，由 `核心源码/脚本/check-repo.mjs` 和 `核心源码/脚本/git钩子/pre-commit` 自动守卫：

| 目录 | 内部结构 | 是否入 Git |
| :--- | :--- | :---: |
| `核心源码/` | `前端/`（含 `assets/`）、`后端/`（含 `模块/`）、`脚本/`（含 `研究/`、`git钩子/`）、`测试/`（含 `辅助/`）、`运维/`（含 `nginx/`、`systemd/`）、`AGENTS.md`、`RELEASE_ID`、`env.example`、`package.json` | 是 |
| `项目文档/` | `预览图/*.webp`、`架构说明.md`、`开发手册.md`、`变更日志.md`、`维护交接.md` | 是 |
| `本地数据/` | `游戏解包素材/`（`图集/配置/界面/图片/语言/贴图/图层`）、`离线工具/`、`发布包/`、`运行数据/`、`研究数据/`、`临时区/` | 否 |
| `历史备份/` | 历史清理压缩归档（`*.tar.gz`） | 否 |

根目录仅允许保留 5 个必要基础文件：`.gitignore`、`.gitattributes`、`AGENTS.md`、`package.json`、`README.md`。

**严禁行为**：
1. **严禁在根目录或 `核心源码/` 下新建任何白名单外的文件夹或零散文件**（包括临时核对目录、英文重复目录等）。
2. **严禁在 `核心源码/前端/assets/` 与 `项目文档/预览图/*.webp` 之外存放任何图片或截图**。
3. **严禁把临时脚本、浏览器回归脚本、`.jsonl` 结果、压测日志、抓包 HTML 放在受管目录**——它们**唯一的合法落脚点是 `本地数据/临时区/`**。
4. **严禁将密钥（`.env`）、账号数据库（`*.sqlite*`）、备份归档（`*.tar.gz`）或本机临时覆盖（`AGENTS.override.md`）提交到 Git**。

## 2. AGY + Codex 多 Harness 无缝切换协议

1. **切入接手必跑一条命令**：无论从 AGY 切到 Codex 还是反向切换，开始干活前先运行：
   ```bash
   node 核心源码/脚本/doctor.mjs
   ```
   它会在 1 秒内汇报：Node/Python 环境、Git 分支、工作树数量、未提交改动、仓库合规状态，以及是否存在上一任 Harness 留下的 `本地数据/临时区/交接便签.md`。
2. **跨 Harness 交接断点**：
   - 阶段性完成任务时：先跑 `node 核心源码/脚本/check-all.mjs`，确认全绿后尽量做成干净提交。
   - 若任务未完结就要切换另一个 Harness：将“当前目标 / 已改文件 / 下一步 / 待验证项”写入 **`本地数据/临时区/交接便签.md`**（Git 自动忽略，且 `clean-local.mjs` 默认保护该文件，传入 `--all` 才清除）。
3. **跨 Shell 统一命令习惯**：
   - 本仓库在 Windows PowerShell 5.1、Git Bash、Linux 服务器均可运行；日常工程操作一律优先调用 **`node 核心源码/脚本/...`**，避免依赖 `npm` PATH 或 Shell 专属语法（如在 PowerShell 5.1 写 `&&`）。
4. **Worktree 隔离纪律**：
   - AGY 与 Codex 均支持独立 Worktree。日常开发默认直接在主工作树 `master` 分支进行；若确需开启临时 Worktree 做隔离实验，合并后必须立即移除多余工作树并保持 `git worktree list` 仅为 1 个主工作树。
5. **本机个性化覆盖**：
   - 如需临时给单个 Harness 附加私人偏好，可在本机根目录使用 `AGENTS.override.md`（已被 `.gitignore` 与 `check-repo.mjs` 拦截不入库）。

## 3. 改动后必走流程

1. **只改后端 / 脚本 / 文档 / 测试**：
   - 运行 `node 核心源码/脚本/check-all.mjs`（仓库卫生门禁 + 全量单元测试 + 前端缓存版本校验）。
2. **改了 `核心源码/前端/` 下任意受管 JS/CSS/HTML**：
   - 先运行 `node 核心源码/脚本/stamp-version.mjs` 刷新 `?v=` 版本、`RELEASE_ID`、`sw.js` 缓存清单和 `核心源码/脚本/.version-stamp.json`。
   - 再运行 `node 核心源码/脚本/check-all.mjs` 确认全部通过。
3. **改了概率模型或交付研究口径**：
   - 严禁把视频检索覆盖量混入概率样本分母。
   - 必须同步更新 `核心源码/测试/probability-profiles.test.mjs`、`delivery-rules.test.mjs`、`sample-statistics.test.mjs` 与 `README.md`。
4. **发布打包**：
   - 运行 `node 核心源码/脚本/pack-release.mjs`（输出至 `本地数据/发布包/`）。详见 [项目文档/开发手册.md](项目文档/开发手册.md) 与 [核心源码/运维/README.md](核心源码/运维/README.md)。
