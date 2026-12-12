<div align="center">

<img src="核心源码/public/assets/silver-lion-coin.png" alt="银狮徽章" width="96" />

# 战争雷霆 · 银狮补给箱模拟器

**《战争雷霆》全 11 种银狮箱概率模拟器 · 公开样本研究台账 · 零依赖全栈云存档**

<p>
  <a href="https://box.gjntool.xyz"><img src="https://img.shields.io/badge/%E7%BA%BF%E4%B8%8A%E4%BD%93%E9%AA%8C-box.gjntool.xyz-C89B3C?style=for-the-badge" alt="线上体验" /></a>
  <img src="https://img.shields.io/badge/%E5%BD%93%E5%89%8D%E7%89%88%E6%9C%AC-silver--box--20261120--8-2F3E2E?style=for-the-badge" alt="当前版本" />
  <img src="https://img.shields.io/badge/Node.js-%3E%3D22.13-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/SQLite-%E5%86%85%E7%BD%AE%E9%9B%B6%E4%BE%9D%E8%B5%96-0F4C81?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/%E8%87%AA%E5%8A%A8%E5%8C%96%E6%B5%8B%E8%AF%95-64%20Passing-2EA043?style=for-the-badge" alt="测试通过" />
</p>

<p>
  <a href="#-11-种银狮补给箱图鉴">补给箱图鉴</a> ·
  <a href="#-核心特性">核心特性</a> ·
  <a href="#-快速启动">快速启动</a> ·
  <a href="#-系统架构与目录">系统架构</a> ·
  <a href="#-概率模型与样本研究口径">概率与样本研究</a> ·
  <a href="#-工程文档导航">工程文档</a>
</p>

</div>

---

> [!NOTE]
> 这是一个面向《战争雷霆》玩家的非官方娱乐与概率研究模拟器，电脑端与手机端共用同一套响应式界面，**不会产生任何游戏内物品**。所有概率拆分均基于公开样本统计，并非官方公布的真实掉率。

## 📦 11 种银狮补给箱图鉴

支持随箱子切换的官方舞台背景、专属载具/收藏品内容指纹缩略图、同名变体来源标注与官方允许的交付形态（直接入库 / 兑换券 / 混合分流）。

<div align="center">
<table>
  <tr>
    <td align="center" width="16%">
      <img src="核心源码/public/assets/military-survival-kit.png" width="76" alt="军事生存套件" /><br />
      <strong>军事生存套件</strong><br /><sub>2026 当季</sub>
    </td>
    <td align="center" width="16%">
      <img src="核心源码/public/assets/horseshoe-icon.png" width="76" alt="马蹄铁箱" /><br />
      <strong>马蹄铁箱</strong><br /><sub>2026</sub>
    </td>
    <td align="center" width="16%">
      <img src="核心源码/public/assets/football-icon.png" width="76" alt="坦克足球箱" /><br />
      <strong>坦克足球箱</strong><br /><sub>2026</sub>
    </td>
    <td align="center" width="16%">
      <img src="核心源码/public/assets/cupcake-icon.png" width="76" alt="纸杯蛋糕箱" /><br />
      <strong>纸杯蛋糕箱</strong><br /><sub>2025</sub>
    </td>
    <td align="center" width="16%">
      <img src="核心源码/public/assets/watermelon-icon.png" width="76" alt="西瓜箱" /><br />
      <strong>西瓜箱</strong><br /><sub>2025</sub>
    </td>
    <td align="center" width="16%">
      <img src="核心源码/public/assets/infantry-box.png" width="76" alt="步兵箱" /><br />
      <strong>步兵箱</strong><br /><sub>2025</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="核心源码/public/assets/snake-box.png" width="76" alt="灵蛇箱" /><br />
      <strong>灵蛇箱</strong><br /><sub>蛇年限定</sub>
    </td>
    <td align="center">
      <img src="核心源码/public/assets/snow-box.png" width="76" alt="雪球箱" /><br />
      <strong>雪球箱</strong><br /><sub>冬季限定</sub>
    </td>
    <td align="center">
      <img src="核心源码/public/assets/travel-box.png" width="76" alt="旅行箱" /><br />
      <strong>旅行箱</strong><br /><sub>夏季限定</sub>
    </td>
    <td align="center">
      <img src="核心源码/public/assets/toolbox-box.png" width="76" alt="工具箱" /><br />
      <strong>工具箱</strong><br /><sub>活动限定</sub>
    </td>
    <td align="center">
      <img src="核心源码/public/assets/dragon-box-official.png" width="76" alt="巨龙箱" /><br />
      <strong>巨龙箱</strong><br /><sub>龙年限定</sub>
    </td>
    <td align="center">
      <img src="核心源码/public/assets/silver-lion-coin.png" width="64" alt="全奖池研究" /><br />
      <strong>全奖池覆盖</strong><br /><sub>11 箱完整核验</sub>
    </td>
  </tr>
</table>
</div>

## ✨ 核心特性

| 维度 | 核心能力 |
| :--- | :--- |
| **交互与多端体验** | Win11 风格暖色控件与随箱切换的官方舞台背景；开箱、仓库、存档、概率、排行榜独立视图；宽屏十连一排十件、移动端自适应无溢出；全部 PVP 入口与旧配置已彻底移除。 |
| **云存档与冲突保护** | 5 个独立存档槽位，支持增量同步（`POST /api/saves/sync`）与幂等 `requestId`；登录优先读云端并保留本地“同步前备份”；断网留存待同步队列，跨设备版本冲突明确选择不静默覆盖。 |
| **赛季隔离与封存** | 当前 S2 运行中，S1 仓库与排行榜已封存为只读视图；后台换季由工作线程执行封存，期间排空在途写入并保持读取可用。 |
| **自定义爆率沙盒** | 每个箱子独立配置默认模型与自定义各大类概率（自动归一化为 100%），记录按账号与赛季保存在本地浏览器，不污染正式云存档与排行榜。 |
| **管理后台与服务开关** | 主站管理入口仅对经服务端鉴权的管理员下发；内置“玩家服务开关”（持久化至 `service-state.json`），关闭时主站返回轻量 503 提示页、排空在途请求并保留后台恢复能力。 |
| **极致轻量与零依赖** | 仅需 Node.js `>= 22.13`（原生 ESM + 内置 `node:sqlite` + 内置 `node:test`），无 `node_modules` 第三方运行依赖；单进程低内存 + nginx 内容指纹静态加速。 |

## 🚀 快速启动

> [!TIP]
> 运行前只需 **Node.js `>= 22.13`**，无需执行 `npm install`。下方所有命令均支持 `npm run ...` 或直接使用 `node` 运行。

### 1. 本地模式（纯浏览器存档）

```bash
npm start
# 或：node 核心源码/scripts/start-local.mjs
```

启动后访问 `http://127.0.0.1:3001`（同时输出局域网地址供手机同一 Wi-Fi 访问）。抽奖记录、五个存档和自定义爆率保存在当前浏览器中。

### 2. 联网模式（账号、云存档、排行榜与管理后台）

```bash
# 首次先检查环境并启用 Git 提交门禁
node 核心源码/scripts/doctor.mjs
node 核心源码/scripts/install-hooks.mjs

# 启动联网服务（示例将数据目录指向 本地数据/运行数据/）
# 可参考 核心源码/env.example 配置环境变量，管理员摘要用 admin-credentials.mjs 生成
npm run start:online
```

### 3. 工程门禁与发布打包

| 任务 | 推荐命令 | 说明 |
| :--- | :--- | :--- |
| **一键全量门禁** | `node 核心源码/scripts/check-all.mjs` | 串联仓库卫生门禁 + 64 项单元测试 + 前端版本盖章校验 |
| **前端资源盖章** | `node 核心源码/scripts/stamp-version.mjs` | 改完 `核心源码/public/` 后刷新 `?v=`、`RELEASE_ID` 与 `sw.js` |
| **环境与结构体检** | `node 核心源码/scripts/doctor.mjs` | 检查 Node/Python、Git 工作树与 `本地数据/` 中文分区状态 |
| **清理本地临时区** | `node 核心源码/scripts/clean-local.mjs --apply` | 清空 `本地数据/临时区/` 与旧发布包（永久保护游戏解包素材） |
| **生成生产发布包** | `node 核心源码/scripts/pack-release.mjs` | 自动盖章并门禁，输出不含数据与密钥的标准包至 `本地数据/发布包/` |

## 🏗️ 系统架构与目录

```mermaid
flowchart LR
    U["浏览器 / 手机端 PWA"] --> N["Nginx 反向代理"]
    N -- "/assets/ 内容指纹不可变缓存" --> A["静态缩略图与官方素材"]
    N -- "动态页面与 /api/*" --> S["Node.js 单进程服务 :3011"]
    S --> DB[("内置 SQLite\n账号 / 云存档 / 排行榜")]
    S --> SW["服务总开关\nservice-state.json"]
    S --> W["换季封存工作线程\nS1 只读快照 / S2 运行"]
```

仓库顶层实行**极简中文白名单分区**（由 `核心源码/scripts/check-repo.mjs` 与 `pre-commit` 自动守卫）：

```text
抽奖模拟器/
├── 核心源码/        # 完整可发布的程序源码（public / server / scripts / tests / ops / RELEASE_ID）
├── 项目文档/        # 全中文工程文档（架构说明 / 开发手册 / 变更日志 / 维护交接）
├── 本地数据/        # [不入 Git] 游戏解包素材 / 离线工具 / 发布包 / 运行数据 / 研究数据 / 临时区
├── 历史备份/        # [不入 Git] 历史清理归档（*.tar.gz）
├── AGENTS.md        # 项目级开发与 AI 代理协作红线
├── package.json     # 根目录一键脚本入口
└── README.md        # 项目主页（本文件）
```

## 📊 概率模型与样本研究口径

> [!IMPORTANT]
> 程序严格隔离“官方奖池”“完整分类样本”“跨箱结构化基线”与“视频检索覆盖量”四类数据。**公开视频标题/银狮花费折算的覆盖量绝不进入概率分母**，且任何样本拆分均非官方公布的真实掉率。

### 核心统计口径一览

| 数据层级 | 当前锁定数值 | 口径定位与用途 |
| :--- | :--- | :--- |
| **跨箱结构化基线** | `8,260` 箱（载具 `32` 次，约 `0.39%`） | 2026 年 4 月公开批次截图逐项大类统计；Booster 类内 RP/银狮拆分借用 `11,331` 箱完整分类表观察比例，不改变 Booster 总概率 |
| **全箱视频检索覆盖量** | 截至 2026-09-01 登记 `167` 条视频，合计 `≥ 92,021` 箱 | **仅作检索覆盖量展示，严禁混入概率分母** |
| **军事生存套件覆盖量** | 登记 `27` 条视频，折算 `≥ 22,504` 箱 | **仅作覆盖量展示，严禁混入概率分母** |
| **军事箱载具交付严格主样本** | `10` 直接入库 / `7` 兑换券（`17` 事件 / `5` 来源组） | 条件点估计 `58.8% / 41.2%`；兑换券 Wilson 95% 区间约 `21.6%–64.0%`（样本仍偏少） |

<details>
<summary><strong>📖 展开查看完整概率分层规则与兑换券/入库核验细则</strong></summary>

### 四类数据边界
- **官方奖池**：只负责确认该箱能出现哪些奖励，以及奖励允许以兑换券、直接入库或混合形式交付。
- **本箱完整样本**：公开结果表的分类合计与箱数一致、并且载具类别单独记录时，优先作为该箱的默认模拟模型。
- **跨箱结构化基线**：当前基线来自 2026 年 4 月公开的 8,260 箱批次截图统计。它提供逐项大类计数，载具为 32 次（约 0.39%）；来源把 Booster 合并，因此程序只借用 11,331 箱完整分类表的 RP/银狮增益观察比例进行类内拆分，不改变 Booster 总概率。
- **视频、交叉验证与交付记录**：按“严格主样本 / 补充证据 / 排除记录”分层，并用独立来源组去重；程序不会把可能重叠的来源相加成一个样本总数。概率面板把“概率模型”“样本统计”“兑换券 / 入库”和“来源”分开显示；8,260 箱基线会连同原始分类和该口径说明一并展示。

### 兑换券与入库核验口径
奖励记录会同时保存官方允许的交付形式和本次模拟的实际交付结果。当前箱严格主样本为 10 次直接入库、7 张兑换券（17 个逐项核验事件、5 个独立来源组），即条件点估计 58.8% / 41.2%；Wilson 95% 区间为兑换券约 21.6%–64.0%，样本仍然偏少。

- **逐项核验公开视频**：约 3,400 箱（Fanatical Freeman）8 个事件、约 1,166 箱（wujek 2260）3 个事件，每个视频各为一个来源组，只用原始语言字幕中明确说出交付形态的事件，且事件载具必须属于本箱奖池（NETIS Play 视频中的 И-29 兑换券因 I-29 不在本箱奖池而被剔除）。
- **重复载具与自报数据排除规则**：多个来源交叉确认：已拥有的载具开箱后一律折算 100 万银狮且无券，此类重复转化不能揭示券/库反事实，不进入分流样本；玩家自报的批量券数（如 wujek 自述全片 9 张载具券）因无法逐项核对不计入。
- **补充证据边界**：510 箱统计图中的单帧结果、公开视频单帧、未提供载具名称的累计记录等只进入补充证据，不改变主模型；头像、装饰、贴花兑换券也不进入载具券率。
- **混合分流回退**：官方标注“仅直接入库”的载具始终直接入库，不参与混合分流。没有可靠拆分样本时，混合载具才使用 50% / 50% 保守回退。

</details>

<details>
<summary><strong>🔌 展开查看云存档接口、玩家服务开关与缩略图重建说明</strong></summary>

### 同步与会话协议
- 会话期限为 30 天，每个账号最多同时保留 10 个会话，注销仅使当前会话立即失效；首次升级后旧会话需要重新登录，账号、密码和存档保留。
- 核心接口：`GET /api/saves` 返回 `{ collection, revision }`，`PUT /api/saves` 接收 `{ collection, expectedRevision }`（冲突返回 `409`，缺版本返回 `428`），增量同步使用 `POST /api/saves/sync`；新增 `POST /api/admin/logout`；错误统一返回 `{ error, code }`。

### 玩家服务开关
- 管理员登录 `/admin` 后默认进入“服务开关”。关闭时主站返回轻量提示页（HTTP `503`、`no-store`），阻断玩家登录、云存档、排行榜和在线心跳；后台、退出账号和健康检查（`serviceEnabled: false`、状态仍为 `ok`）保持可用。
- 接口：`GET /api/admin/service` 返回 `{ enabled, revision, updatedAt }`，`PUT /api/admin/service` 接收 `{ enabled, expectedRevision }`（缺版本 `428`，并发冲突 `409`）。开关持久化至 `SHARED_DATA_DIR/service-state.json`，重启、发布与回滚均保持状态。

### 低配运行与缩略图重建
- 生产使用单 Node 进程：在线人数按最近心跳在内存中过期；排行榜首次启动从原 `leaderboard.json` 事务导入 SQLite 并按索引取前 20 名；后台分页每次读 50 个账号。
- 缩略图在开发机生成：用 `wt_ext_cli` 的 `unpack_vromf --format Raw` 将游戏 `tex.vromfs.bin`、`images.vromfs.bin`、`atlases.vromfs.bin` 展开到 `本地数据/游戏解包素材/`，再用 Python、Pillow（支持 AVIF）与 `resvg-py` 运行 `核心源码/scripts/build-reward-thumbnails.py`，按内容指纹输出 WebP。详见 [项目文档/开发手册.md](项目文档/开发手册.md)。

</details>

## 📚 工程文档导航

| 文档 | 说明 |
| :--- | :--- |
| [AGENTS.md](AGENTS.md) | 项目开发与 AI 协作红线、目录白名单、改动必走门禁 |
| [项目文档/架构说明.md](项目文档/架构说明.md) | 仓库极简中文分层、前后端模块职责与生产部署拓扑 |
| [项目文档/开发手册.md](项目文档/开发手册.md) | 本地与联机调试、命令速查、缩略图/字体重建与发版清单 |
| [项目文档/变更日志.md](项目文档/变更日志.md) | 历史版本迭代、压测性能对比与生产备份快照台账 |
| [项目文档/维护交接.md](项目文档/维护交接.md) | 当前线上运行基线、赛季状态与历史清理归档索引 |
| [核心源码/ops/README.md](核心源码/ops/README.md) | 生产服务器 nginx / systemd 配置、发布部署与安全回滚手册 |
