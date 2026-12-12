# 部署与回滚

本项目继续使用现有 nginx + systemd 主站服务，生产目录为 `/opt/抽奖小助手`，服务名为 `war-thunder-silver-box.service`，监听端口为 3011。

## 服务器目录

服务器在项目根目录保存正在使用的部署脚本 `ops/`。执行发布和回滚时使用这里的脚本。当前代码入口为 `current/`，各版本保存在 `releases/`，账号与玩家存档位于 `shared/data/accounts.sqlite`，服务使用 `shared/.env`。

站点专用配置存放在 `system/nginx/` 和 `system/systemd/`，系统配置目录通过符号链接读取。证书由主域名统一续期，程序日志用 `journalctl -u war-thunder-silver-box.service` 查看。

`backups/` 保存原有备份。`归档/旧静态站/` 保存早期静态站，`归档/发布记录/` 按版本保存增量包、哈希清单与测试日志。旧路径 `/opt/war-thunder-silver-box` 指向项目根目录，供历史发布脚本和备份使用。

## 当前发布基线

- **线上版本**：`silver-box-20261120-8`（https://box.gjntool.xyz），S2 运行中，S1 只读封存。
- **最近发布前快照**：`/opt/抽奖小助手/backups/20261120T100656Z-silver-box-20261120-8`。
- **完整历史版本与快照目录**：见 [项目文档/变更日志.md](../../项目文档/变更日志.md)。
- 早期服务开关上线前完整备份：`/opt/抽奖小助手/backups/production-before-20261001.tar.gz` 与 `/opt/抽奖小助手/backups/20260930T223739Z-silver-box-20261001-6`。

## 配置

1. 服务器使用 Node.js ≥22.13；`node:sqlite` 为内置功能，无第三方 npm 依赖。
2. 将 `env.example` 的有效配置写入 `shared/.env`，权限 600。设置 `LOCAL_ONLY=false`、`SHARED_DATA_DIR=/opt/抽奖小助手/shared/data`、`TRUSTED_PROXIES=127.0.0.1,::1`。
3. 删除旧 `RELEASE_ID` 环境覆盖，版本由发布包的 RELEASE_ID 文件读取。删除旧 PVP / RAID 环境变量，停用其独立服务；未使用的外部同步 worker 已从源码及发布包移除，初始化和部署仅保留停用旧 worker 的兼容步骤。
4. 使用 `npm run admin:credentials` 生成管理员盐和密码摘要；写入环境文件。不要把明文密码或生产数据放进发布包。
5. nginx 的管理页面及 `/sw.js` 使用 no-store；静态版本资源可缓存，API 不缓存。

## 发布

本地执行 `node 核心源码/脚本/check-all.mjs` 与 `node 核心源码/脚本/pack-release.mjs`。发布包位于 `本地数据/发布包`，包含 `前端`、`后端`、`脚本`、`运维`、`测试` 和运行配置，不包含 `.git`、研究缓存、账号库或密钥。

首次升级到全中文目录结构发布包时，先将发布包内的 `运维/deploy-release.sh` 同步到 `/opt/抽奖小助手/ops/`，再运行：

`sudo bash ops/deploy-release.sh /absolute/path/silver-box-VERSION.tar.gz`

脚本在新目录运行测试和版本检查，停止主站后备份完整 `shared/data`、环境文件、nginx 与 systemd 配置，清理旧 PVP / RAID 环境覆盖，执行 `后端/migrate.mjs --apply` 幂等迁移，同步更新 nginx 与 systemd 单元配置并执行 `systemctl daemon-reload`，切换 `current` 软链接，再检查健康接口。备份路径会输出。测试、迁移或健康检查失败会明确报错；迁移失败时服务保持停止，避免继续写入不确定的数据。发布脚本只停用现有 worker，不修改其他项目服务。

旧会话需要重新登录。旧 JSON 账号可导入 SQLite，密码和存档保留；迁移可重复执行。主站启动会自动完成必要的会话迁移。单独执行 `node 后端/migrate.mjs` 只准备结构，`node 后端/migrate.mjs --apply` 完成数据迁移，执行后旧会话失效。

验收：首页、11 种箱子、登录、开箱、五个云存档、仓库券库标记、概率四个资料页、排行榜、后台玩家管理及公告发布。生产健康接口应为 status=ok、localOnly=false，并报告新 releaseId。

## 按需关闭和恢复

访问 `https://box.gjntool.xyz/admin`，用原管理员密码登录，在“服务开关”修改并保存。关闭不修改现有公告，不注销玩家，不删除账号或存档；管理后台始终可用。关闭操作等待已接受的玩家请求结束；其他管理员同时修改时会提示刷新当前状态，不会默默覆盖。

持久状态文件为 `/opt/抽奖小助手/shared/data/service-state.json`，备份 shared/data 时包含它。没有该文件默认开启。服务关闭后 `/api/health` 仍为 200，`status=ok` 且 `serviceEnabled=false`，代表后台控制服务健康。主站返回 503 和 `Retry-After: 60`；玩家 API 返回 `SERVICE_DISABLED`。不应将此 503 当作部署故障自动重启或强行开启。

已打开的新版页面收到关闭响应后暂停 25 秒心跳和云存档重试，只每分钟查询一次健康状态；恢复后重新读会话并继续同步，原有存档冲突规则仍生效。新访客只下载轻量提示页与检查脚本。Node.js 继续提供后台，节约的是玩家请求、文件与数据库读写和主站资源传输，不是完全停止进程。

## 回滚

`sudo bash ops/rollback-release.sh /opt/抽奖小助手/backups/BACKUP_DIRECTORY`

脚本停止服务，将新版数据保留到 failed-* 目录，恢复发布前数据和环境，切回旧版本后启动。回滚恢复的是发布前快照，发布后的进度保留在 failed-* 目录，需在确认数据格式后单独处理；不会静默合并。
