# 交接说明 · 战争雷霆银狮补给箱模拟器

生成时间：2026-09-14
源项目：`C:\Users\Craneno\Documents\ChatGPT\抽奖小助手`
封装目的：本项目暂停开发，此包可交给任何 agent / 开发者继续任务。

---

## 1. 项目一句话

本地运行的《战争雷霆》银狮补给箱（SL Box）非官方概率模拟器：电脑 + 手机同一套响应式页面，支持按箱自定义爆率；核心研究成果是把载具奖励的交付形态拆成 **兑换券（Coupon）/ 直接入库** 分别统计，并把视频覆盖量、结构化结果表、逐项交付证据分层管理，严禁混算。

## 2. 运行方式

- 需要 Node.js ≥ 20，零 npm 依赖：`npm start`（即 `node scripts/start-local.mjs`）
- 电脑：`http://127.0.0.1:3001`；手机同 Wi-Fi 用启动窗口打印的局域网地址
- 本地模式下服务器只发静态文件 + `/api/health`；抽奖记录、仓库、存档、自定义爆率全部存浏览器 localStorage，不需要账号 / 数据库 / 外网
- 可选的联网模式（服务器部署）冻结但保留：`ops/`（nginx、systemd、运维脚本）、`server/`（账号 / 存档 / 排行 / 管理接口）、`worker/`（同步 worker），环境变量见 `env.example`；`WORKER_ENABLED=false`、PVP 相关默认关闭

## 3. 目录地图（前端无构建系统，原生 JS）

| 路径 | 作用 |
| --- | --- |
| `public/index.html` | 页面入口；**浏览器缓存版本号 `?v=YYYYMMDD-N` 集中在这里**，改任何 js/css 都要同步升级 |
| `public/app.js` | 主 UI 与逻辑（箱子定义、开箱、仓库、概率面板、来源面板渲染） |
| `public/styles.css` / `mobile-overrides.css` | 样式与手机端覆盖 |
| `public/delivery-rules.js` | 官方交付规则表（`"vehicle|名称": "direct" / "mixed" / "coupon"`），由官方公告页生成；military 箱继承 travel 的载具规则并覆盖 |
| `public/sample-statistics.js` | **研究台账**：视频登记（youtubeSample）、结构化结果表（resultSheet）、交付证据（BOX_DELIVERY_EVIDENCE）、视频核验记录（BOX_VIDEO_AUDITS）、researchNote |
| `public/probability-profiles.js` | 概率引擎：从台账自动聚合交付拆分（严格/补充/排除分层、独立来源组去重、Wilson 95% 区间、池级映射） |
| `public/pools.js` `seasonal-pools.js` `reward-catalog.js` 等 | 奖池与奖励定义 |
| `server/` `worker/` `ops/` | 联网模式与部署（默认冻结） |
| `.local-data/`（git 忽略） | 研究产物：`military-forum-posts.json`、`military-forum-matches.json`、论坛/视频截图、`subs/*.vtt` 字幕证据、`yt-dlp/` 工具（bin/yt-dlp.exe 是 zipapp 启动器，配便携 python 使用） |

## 4. 当前状态（截至 2026-09-13）

- 浏览器缓存版本：`20260913-27`；git `master` 共 3 个提交（初始 → 补样本 → 交接文档）
- 默认箱 = 军事生存套件（`military-survival-2026`），官方 62 辆车：IS-7 传奇大奖 + 14 辆仅直接入库 + 47 辆可券可库（mixed）
- **严格交付样本（mixed-eligible scope）：10 直接入库 / 7 兑换券 = 17 个逐项核验事件，5 个独立来源组**；条件点估计 58.8% / 41.2%，兑换券 Wilson 95% 区间 21.6%–64.0%
- 严格来源组构成：
  | 来源组 | 直接入库 | 兑换券 | 证据 |
  | --- | --- | --- | --- |
  | Fanatical Freeman（约 3,400 箱，英文字幕） | 6 | 2 | transcript-confirmed |
  | wujek 2260（约 1,166 箱，波兰语字幕） | 0 | 3 | transcript-confirmed |
  | 官方活动页评论（约 500 箱 / 约 250 箱，两条独立自报） | 3 | 2 | player-report |
  | 论坛 qpranger（约 600 箱；1 条为仅入库载具，不入 mixed scope） | 1 | 0 | forum-report |
- 补充证据层：ThunderWar 2,141 箱 PBM-5A 直接入库（视频单帧）、510 箱统计图 F4D-1（单帧）等
- 研究覆盖量：27 条登记视频 ≥ 22,504 箱（仅登记，不进分母）；8,260 箱跨箱结构化基线为概率默认模型

## 5. 方法论红线（继续开发必须遵守）

1. 视频标题 / 花费折算的箱数只是**检索覆盖登记**，绝不进入概率分母
2. 交付拆分只收「明确说出/显示 兑换券 或 直接入库」的逐项事件；按 `independenceGroup` 去重，分层 strict / supplementary / excluded
3. **重复转化机制**：已拥有的载具开箱后一律折算 100 万银狮且不给券（4 个来源交叉确认）。这类记录无法揭示"若未拥有会出券还是入库"的反事实，**不得计入任何一侧**
4. 头像、装饰、贴花的兑换券不进载具券率；官方标注"仅直接入库"的载具永远直接入库，不参与分流
5. 分母是条件化的：mixed-eligible scope 只统计"可出券"载具
6. 所有统计由 `probability-profiles.js` 从台账自动计算，**代码里不许硬编码统计数字**（README 文字描述除外）
7. 视频结论必须给出来源时间戳（研究笔记和 record.note 里），可复核

## 6. 补样本的标准流程（已工具化）

1. 拉字幕：`npm run research:fetch -- --registered`（或 `npm run research:fetch -- <视频ID>...`）
   - 自动走 Firefox cookie、落到 `.local-data/subs/`；YouTube 有机器人检测，Edge 运行中会锁库失败，默认 firefox
2. 扫描候选：`npm run research:scan -- [--box military-survival-2026] [视频ID...]`
   - 输出 Markdown 报告到 `.local-data/research/`：载具名（含 F14 等短别名）+ 各语言「券/入库」关键词的带时间戳命中
   - **报告只是候选**：已验证能召回全部人工核验事件（WZ141-1、F-14A、Maxim Gorky、F4D-1、AUBL/74、P-43A-1…），但会有短别名误报（如 Grant/gran、SDKFZ 系列互相碰撞），需人工回看上下文
3. 人工逐条确认时间戳上下文 → 交付形态 + 是否已拥有（重复转化）+ 载具是否属于本箱奖池（I-29 事故的教训）
4. 通过验证 → 在 `sample-statistics.js` 的 `BOX_DELIVERY_EVIDENCE["military-survival-2026"]` 里加 `deliveryEvidenceRecord`：`statisticalRole: "strict"`、`scope: "mixed-eligible"`、独立 `independenceGroup`、note 写清时间戳证据与排除项
5. 同步加 `BOX_VIDEO_AUDITS` 记录 + 更新对应 `youtubeSample` 条目的 `auditStatus` / `note`（状态标签映射在 `app.js` 的 `videoAuditStatusLabel` / `videoAuditMetadataLabel`，新状态必须补标签，否则页面显示"待核验"）
6. `npm test` —— 统计口径有回归锁（严格记录清单、聚合数、Wilson 区间），新增样本后测试会失败，按提示同步更新 tests/ 与 README 数字
7. `npm run version:stamp` 升缓存版本号；浏览器实测（概率 → 来源页：严格样本计数、核验标签无"待核验"字样；兑换券 / 入库页拆分面板）
8. 更新 README 交付拆分段落

## 7. 已完成 / 待办

已完成：本地化（电脑+手机一套页面）、自定义爆率、券/库交付拆分统计、8,260 箱跨箱基线、27 条视频登记、严格交付事件台账、来源分层展示、统计引擎回归测试（`npm test`）、缓存版本号自动盖章（`npm run version:stamp`）、PWA（可安装/离线，`manifest.json` + `sw.js`，版本随盖章联动）、存档重命名/导出/导入/删除、多行本地排行榜、样本采集管线（`npm run research:fetch` / `research:scan`）。

待办 / 可选方向：
- 用管线继续补逐项可核验的新样本（当前区间 21.6%–64.0% 仍宽；采集完成后人工核验入库）
- 关注后续新赛季箱子，新箱上架时同步 `delivery-rules.js` 与奖池定义
- 已核验为"无解说/证据不足"的视频，若未来需要可人工看视频补单帧证据（进补充层）
- 联网模式（ops/）可部署但冻结；启用前必修：admin 登录无限流、XFF 头可伪造绕过限流、logout 不失效 token、env.example 旧路径；worker 是只拉不存的空壳
- styles.css 移动端 case-panel 规则存在多轮补丁叠加（720/760 双断点是有意设计），重构需配多宽度视觉回归

## 8. 环境与坑

- 开发机：Windows + Git Bash；Node 24 实测可用（要求 ≥20）
- 波兰语字幕里 `KM` = 机枪（ciężki karabin maszynowy），"kupon na km rosyjski" 无法确认是载具，勿计入
- 俄语 ASR 会把 И-29 写成 "и 29"、把装饰枪写成"М1 卡宾/加兰德"
- 无构建系统：改 JS 保存即生效（记得升 `?v=` 缓存号）
- 旧原型（desktop/mobile 分离版，已被本项目取代）在 `C:\Users\Craneno\Documents\Codex\2026-08-07\k\lottery-system`，仅供参考，不在本包内

## 9. 包内清单与排除项

包含：完整工作树（含 `.git` 全部历史）、`HANDOFF.md`、`.local-data` 研究产物（论坛记录 JSON、截图、`subs/` 字幕证据、yt-dlp 工具）。
排除：`accounts.sqlite*`（本地开发账号库，服务器启动会自动重建）、`local-server*.log`（运行日志）、临时文件。

—— 包外如有 `.zcode` 会话记录、Codex 会话（`C:\Users\Craneno\.codex\sessions\2026\08\30\rollout-2026-08-30T11-07-50-*.jsonl` 是本项目的主线开发会话），需要回溯完整开发对话时可查阅。
