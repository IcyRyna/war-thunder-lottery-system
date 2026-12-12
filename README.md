<div align="center">

<br />

<img src="核心源码/public/assets/silver-lion-coin.png" alt="银狮补给站" width="72" />

# 战争雷霆 · 银狮补给箱模拟器

<sub>11 种官方银狮箱 · 公开样本概率研究 · 零依赖全栈云存档 · 响应式多端界面</sub>

<br />

<p>
  <a href="https://box.gjntool.xyz"><img src="https://img.shields.io/badge/Live-box.gjntool.xyz-B8860B?style=flat-square" alt="在线体验" /></a>
  <img src="https://img.shields.io/badge/Version-silver--box--20261120--8-1F2937?style=flat-square" alt="当前版本" />
  <img src="https://img.shields.io/badge/Runtime-Node.js%20%3E%3D22.13%20%2B%20SQLite-2D6A4F?style=flat-square" alt="运行时" />
  <img src="https://img.shields.io/badge/Dependencies-Zero-374151?style=flat-square" alt="零依赖" />
  <img src="https://img.shields.io/badge/Tests-64%20Passing-2D6A4F?style=flat-square" alt="自动化测试" />
</p>

<p>
  <a href="#界面预览">界面预览</a> &nbsp;·&nbsp;
  <a href="#11-种银狮补给箱">补给箱图鉴</a> &nbsp;·&nbsp;
  <a href="#快速启动">快速启动</a> &nbsp;·&nbsp;
  <a href="#图库与概率数据索引">数据与图库</a> &nbsp;·&nbsp;
  <a href="#概率模型与样本口径">概率口径</a> &nbsp;·&nbsp;
  <a href="#文档导航">工程文档</a>
</p>

<br />

<img src="项目文档/预览图/桌面端开箱主界面.webp" alt="银狮补给站桌面端开箱主界面" width="100%" />

</div>

<br />

## 界面预览

采用克制的 Win11 暖白极简控件搭配随箱切换的官方舞台背景，电脑端与手机端共用同一套响应式页面，开箱、仓库、存档、概率与排行榜彼此独立、信息层级清晰。

<div align="center">
<table>
  <tr>
    <td align="center" width="50%">
      <img src="项目文档/预览图/桌面端开箱主界面.webp" alt="开箱舞台与统计面板" width="100%" /><br />
      <sub><strong>开箱舞台</strong> — 11 种补给箱切换、官方背景舞台与实时补给统计</sub>
    </td>
    <td align="center" width="50%">
      <img src="项目文档/预览图/补给箱概率与明细.webp" alt="补给箱模拟概率与明细" width="100%" /><br />
      <sub><strong>概率与明细</strong> — 稀有度分布、模拟概率与可展开奖池图鉴</sub>
    </td>
  </tr>
</table>
</div>

## 11 种银狮补给箱

完整收录 11 种历史与当季银狮箱的官方奖池、专属图稿变体及交付形态规则（直接入库 / 兑换券 / 混合分流）。

<div align="center">
<table>
  <tr>
    <td align="center" width="16.6%">
      <img src="核心源码/public/assets/military-survival-kit.png" width="68" alt="军事生存套件" /><br />
      <sub><strong>军事生存套件</strong></sub>
    </td>
    <td align="center" width="16.6%">
      <img src="核心源码/public/assets/football-icon.png" width="68" alt="核橄榄球" /><br />
      <sub><strong>核橄榄球</strong></sub>
    </td>
    <td align="center" width="16.6%">
      <img src="核心源码/public/assets/horseshoe-icon.png" width="68" alt="马蹄袋" /><br />
      <sub><strong>马蹄袋</strong></sub>
    </td>
    <td align="center" width="16.6%">
      <img src="核心源码/public/assets/cupcake-icon.png" width="68" alt="节日纸杯蛋糕" /><br />
      <sub><strong>节日纸杯蛋糕</strong></sub>
    </td>
    <td align="center" width="16.6%">
      <img src="核心源码/public/assets/watermelon-icon.png" width="68" alt="爆炸西瓜" /><br />
      <sub><strong>爆炸西瓜</strong></sub>
    </td>
    <td align="center" width="16.6%">
      <img src="核心源码/public/assets/infantry-box.png" width="68" alt="步兵背包" /><br />
      <sub><strong>步兵背包</strong></sub>
    </td>
  </tr>
</table>
<table>
  <tr>
    <td align="center" width="20%">
      <img src="核心源码/public/assets/snake-box.png" width="68" alt="蛇年宝箱" /><br />
      <sub><strong>蛇年宝箱</strong></sub>
    </td>
    <td align="center" width="20%">
      <img src="核心源码/public/assets/snow-box.png" width="68" alt="雪球" /><br />
      <sub><strong>雪球</strong></sub>
    </td>
    <td align="center" width="20%">
      <img src="核心源码/public/assets/travel-box.png" width="68" alt="旅行箱" /><br />
      <sub><strong>旅行箱</strong></sub>
    </td>
    <td align="center" width="20%">
      <img src="核心源码/public/assets/toolbox-box.png" width="68" alt="工具箱" /><br />
      <sub><strong>工具箱</strong></sub>
    </td>
    <td align="center" width="20%">
      <img src="核心源码/public/assets/dragon-box-official.png" width="68" alt="巨龙宝箱" /><br />
      <sub><strong>巨龙宝箱</strong></sub>
    </td>
  </tr>
</table>
</div>

## 核心设计

| 模块 | 设计要点 |
| :--- | :--- |
| **零依赖单进程全栈** | 仅依赖 Node.js `>= 22.13`（原生 ESM + 内置 `node:sqlite` + 内置 `node:test`），无第三方 npm 运行依赖，轻量低内存。 |
| **五槽云存档与冲突保护** | 支持本地离线与多账号联机双模式；增量同步（`POST /api/saves/sync`）、幂等 `requestId`、断网队列与跨设备冲突确认。 |
| **赛季隔离与只读封存** | 历史赛季（S1）库存与榜单通过后台工作线程封存为只读视图，新赛季（S2）独立记账；自定义爆率本地沙盒隔离。 |
| **管理后台与服务开关** | 管理员入口经服务端鉴权后下发；支持按需暂停玩家服务（返回轻量 503 并排空在途请求），重启与升级保持状态。 |

## 快速启动

无需 `npm install`，安装 Node.js `>= 22.13` 即可直接运行：

```bash
# 本地模式（纯浏览器存档，访问 http://127.0.0.1:3001）
node 核心源码/scripts/start-local.mjs

# 联网模式（账号、云存档、排行榜与 /admin 后台，配置模板见 核心源码/env.example）
node 核心源码/server/server.mjs

# 一键全量门禁（目录卫生检查 + 64 项单元测试 + 前端缓存版本校验）
node 核心源码/scripts/check-all.mjs
```

<details>
<summary>更多工程命令（体检、版本盖章、清理与生产打包）</summary>

| 目的 | 命令 |
| :--- | :--- |
| 开发环境与结构体检 | `node 核心源码/scripts/doctor.mjs` |
| 启用 Git 提交前自动门禁 | `node 核心源码/scripts/install-hooks.mjs` |
| 修改前端后刷新缓存版本号 | `node 核心源码/scripts/stamp-version.mjs` |
| 清空本地临时区与过期发布包 | `node 核心源码/scripts/clean-local.mjs --apply` |
| 生成生产部署发布包 | `node 核心源码/scripts/pack-release.mjs` |
| 生成管理员密码摘要 | `node 核心源码/scripts/admin-credentials.mjs` |

</details>

## 图库与概率数据索引

本仓库同时可作为《战争雷霆》银狮箱静态图库与公开概率研究数据源，供其他项目直接拉取复用：

| 数据 / 资产类型 | 仓库路径 | 规模 / 内容 |
| :--- | :--- | :--- |
| **奖励内容指纹缩略图** | `核心源码/public/assets/thumbnails/` | `962` 张 `.webp` 缩略图（SHA-256 内容指纹命名） |
| **载具 / 收藏品 / 头像原图** | `核心源码/public/assets/{vehicles,collectibles,profiles}/` | 载具 `248` · 收藏品 `557` · 头像框 `78` |
| **增益 / 指令 / 合同图标** | `核心源码/public/assets/{boosters,booster-official,official-orders,official-wagers}/` | 共 `84` 张官方图标与组件 |
| **概率模型与样本台账** | `核心源码/public/{probability-profiles,sample-statistics,delivery-rules}.js` | 跨箱基线、各箱默认模型、视频台账与券/库规则 |
| **奖池与图稿映射表** | `核心源码/public/{pools,seasonal-pools,reward-thumbnails,reward-media-verified}.js` | 11 箱奖池清单及 `assetPath -> thumbnail` 精确映射 |

<details>
<summary>Node.js 快速读取示例（零依赖解析概率与缩略图映射）</summary>

```js
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const window = {};
for (const file of ["reward-thumbnails.js", "probability-profiles.js", "delivery-rules.js"]) {
  runInNewContext(readFileSync(`核心源码/public/${file}`, "utf8"), { window });
}
console.log("缩略图条目数:", Object.keys(window.REWARD_THUMBNAILS).length);
```

</details>

## 概率模型与样本口径

> [!IMPORTANT]
> 程序严格区分官方奖池、完整分类样本、跨箱基线与视频检索覆盖量。**公开视频标题或银狮花费折算的覆盖量绝不进入概率分母**，任何样本拆分均不代表官方公布的真实概率。

| 指标 | 当前锁定口径 | 说明 |
| :--- | :--- | :--- |
| **跨箱结构化基线** | `8,260` 箱（载具 `32` 次，约 `0.39%`） | 2026-04 公开批次逐项大类统计；Booster 类内 RP/银狮拆分借用 `11,331` 箱完整表比例，不改变总概率 |
| **全箱视频覆盖量** | `167` 条公开视频，合计 `≥ 92,021` 箱 | 截至 2026-09-01；仅作检索覆盖量展示，不入分母 |
| **军事生存套件覆盖量** | `27` 条视频，折算 `≥ 22,504` 箱 | 仅作检索覆盖量展示，不入分母 |
| **军事箱交付严格主样本** | `10` 直接入库 / `7` 兑换券（`17` 事件 / `5` 来源组） | 条件点估计 `58.8% / 41.2%`；兑换券 Wilson 95% 区间 `21.6%–64.0%` |

<details>
<summary>展开查看完整研究方法论、视频核验细则与接口协议</summary>

### 四类数据分层
- **官方奖池**：确认箱内可出现奖励清单及官方允许的交付形式（兑换券 / 直接入库 / 混合）。
- **本箱完整样本**：公开结果表分类合计与总箱数一致且载具单独记录时，优先作为该箱默认模型。
- **跨箱结构化基线**：基于 2026 年 4 月 8,260 箱公开批次截图统计；Booster 合并项借用 11,331 箱完整分类表的 RP/银狮增益观察比例做类内拆分。
- **视频与交付台账**：按“严格主样本 / 补充证据 / 排除记录”分层，以独立来源组去重，避免重叠来源相加；概率面板分四栏独立展示。

### 兑换券与入库核验细则
- **逐项核验公开视频**：约 3,400 箱（Fanatical Freeman）8 个事件、约 1,166 箱（wujek 2260）3 个事件，每个视频计为一个独立来源组；仅采信原始语言字幕明确说出交付形态且载具确属本箱奖池的事件（NETIS Play 视频中的 И-29 兑换券因 I-29 不在本箱奖池已剔除）。
- **排除规则**：已拥有载具一律折算 100 万银狮且无券，不能揭示券/库反事实，不入分流样本；玩家自报批量券数（如 wujek 自述全片 9 张）因无法逐项核对不计入。
- **补充与回退**：510 箱统计图单帧、公开视频单帧、无载具名累计记录仅进入补充证据；头像、装饰、贴花兑换券不入载具券率；官方标注“仅直接入库”的载具始终直接入库；无可靠拆分样本时混合载具采用 50% / 50% 保守回退。

### 同步协议、服务开关与缩略图重建
- **云存档与会话**：会话 30 天有效，单账号最多保留 10 会话，注销立即失效；`GET /api/saves` 返回 `{ collection, revision }`，`PUT /api/saves` 接收 `{ collection, expectedRevision }`（冲突 `409`、缺版本 `428`），增量同步使用 `POST /api/saves/sync`，统一错误格式 `{ error, code }`。
- **玩家服务开关**：`GET / PUT /api/admin/service`（管理员鉴权 + 修订号并发保护），关闭时主站返回 HTTP `503` 与 `no-store`，排空已接受的玩家请求，状态持久化至 `SHARED_DATA_DIR/service-state.json`，`/api/health` 保持 `ok` 并报告 `serviceEnabled: false`。
- **缩略图离线构建**：使用 `wt_ext_cli` 展开 `tex.vromfs.bin`、`images.vromfs.bin`、`atlases.vromfs.bin` 至 `本地数据/游戏解包素材/`，通过 Python（Pillow + `resvg-py`）运行 `核心源码/scripts/build-reward-thumbnails.py` 输出内容指纹 WebP。

</details>

## 系统拓扑

```mermaid
flowchart LR
    C["桌面 / 移动浏览器"] --> N["Nginx"]
    N -- "/assets/ 内容指纹缓存" --> A["静态缩略图与素材"]
    N -- "页面与 /api/*" --> S["Node.js 单进程 :3011"]
    S --> DB[("内置 SQLite")]
    S --> SW["服务开关状态"]
    S --> WK["换季封存工作线程"]
```

## 文档导航

| 文档 | 内容 |
| :--- | :--- |
| [AGENTS.md](AGENTS.md) | 目录白名单红线、改动必走门禁与协作规约 |
| [项目文档/架构说明.md](项目文档/架构说明.md) | 极简中文顶层分层、模块职责与生产打包映射 |
| [项目文档/开发手册.md](项目文档/开发手册.md) | 联机调试、命令速查、缩略图/字体重建与发版流程 |
| [项目文档/变更日志.md](项目文档/变更日志.md) | 历史版本里程碑与服务端压测性能台账 |
| [项目文档/维护交接.md](项目文档/维护交接.md) | 当前运行基线、赛季状态与本地归档索引 |
| [核心源码/ops/README.md](核心源码/ops/README.md) | nginx / systemd 生产配置、部署与安全回滚手册 |

---

<div align="center">
<sub>非官方《战争雷霆》娱乐与概率研究模拟器，不会产生任何游戏内物品。</sub>
</div>
