# 核心源码开发边界（AGY + Codex 作用域规则）

当你在 `核心源码/` 内修改代码时，请遵守以下补充约束：

- **运行时**：Node.js `>= 22.13`，原生 ESM（`"type": "module"`），零第三方 npm 运行依赖（内置 `node:sqlite` 与 `node:test`）。
- **前端路径稳定性**：`核心源码/前端/assets/` 对应线上 HTTP `/assets/` 与 nginx `X-Silver-Box-Sendfile`，不得改名 `assets/` 目录。
- **前端资源盖章**：修改 `前端/` 下受管 HTML/CSS/JS 后必须运行 `node 脚本/stamp-version.mjs`（在 `核心源码/` 下）或 `node 核心源码/脚本/stamp-version.mjs`（在仓库根）。
- **测试验证**：在 `核心源码/` 下直接运行 `node --test`，或在仓库根运行 `node 核心源码/脚本/check-all.mjs`。
- **双包同步**：新增或修改 `package.json` 中的 `scripts` 或 `engines` 时，必须同时保持根目录 `package.json` 与 `核心源码/package.json` 一致（`check-repo.mjs` 自动校验）。
