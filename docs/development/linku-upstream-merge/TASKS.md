# Link-U / WuKongIM 上游合并任务（2026-10-04）

技术依据：合并前 `d348b27d1` 的 Link-U 实现、共同基线 `1ac8af380`、待合并上游 `354902caa`，以及对应模块的 FLOW、可执行契约和现有测试。

## 保留契约

- 保留链卿 HTTP 接口、无损消息序号、精确未读、签名好友发送鉴权。
- 保留凭据轮换与同终端接管的区分、持久凭据围栏、设备级 CMD 游标及准备指令静默行为。
- 保留 WebHook 持久 outbox、投递元数据、推送设备策略与 WKProto v6 失败回包封套。
- 合并上游会话目录、消息更新/事件同步、CMD 绑定、MQTT、备份迁移、终端撤销及工具链等改动；适配交叉契约，不以整文件覆盖业务实现。
- 编译、单元/集成及真实子进程 E2E 分别记录。真实链卿客户端、推送供应商与生产集群不作为本机通过项。

## 子任务

- [x] M01：审计全部冲突、冻结父提交和初始冲突备份，记录业务保留清单。
- [x] M02：解决运行时代码及存储/协议兼容冲突，保留双方能力并通过编译与相关测试。
- [x] M03：解决配置、文档、工作流、Web/Demo 及构建产物冲突，完成适用契约检查。
- [x] M04：运行全范围 Go 门禁及关键真实进程回归，记录结果与外部门禁。
- [x] M05：提交完整合并并推送 origin/main，验证双方父提交可达和远端一致。

# Link-U / WuKongIM 上游合并任务 · 第二轮（v3.0.0，2026-12-01）

技术依据：本仓 `main` `4c45af400`（fork 独有提交 897）、共同基线 `354902caa`、待合并上游 `fbc58b05b`（`v3.0.0-2-gfbc58b05b`，上游独有提交 437），以及上游 3.0.0 的 48 条产品 API 合同（`https://docs.githubim.com/contracts/product-http.openapi.json`）。

## 保留契约（第二轮复核）

- 产品 HTTP v3 的 Link-U 独有接口：`channel/whitelist_add`、`channel/whitelist_remove`、`channel/whitelist_remove_all`、`channel/expire`、denylist 与 subscriber 系列。
- Presence 凭据围栏与 wire 版本：`W K V P 3` / `W K V R 3`、op 9–13、`CredentialVersion`/`LoginSessionID`/`CredentialExpiresAt`、route 准入与 owner route 恢复。
- 精确未读回执、签名好友发送鉴权、WebHook 持久 outbox、WKProto v6 失败封套、设备级 CMD 游标。
- 适配上游 3.0.0 新增的有界恢复/generation 编解码、会话目录、MQTT、备份迁移、工具链与站点契约；不以整文件覆盖业务实现。

## 子任务

- [x] M06：审计 100 个冲突、冻结双方父提交、记录 fork 契约与 wire 兼容决策。
- [x] M07：解决运行时代码与 wire 兼容冲突，补齐上游新编解码中的 fork 字段。
- [x] M08：解决配置、文档、工作流、站点与构建产物冲突，记录 Manager 认证收紧的影响面。
- [x] M09：运行全范围 Go 门禁、站点门禁与 FLOW 契约，11 条首轮失败收敛为 0。
- [x] M10：提交 v3.0.0 合并并推送 origin/main，验证双父提交可达与远端一致。
- [x] M11：编译并拉起本地单机集群，完成产品 API、业务链路、Manager 与网关协议冒烟。

## 子任务（第三轮：JSSDK 整合与两端切换，2026-12-01）

- [x] M12：把两端 `src/imSDK` 的定制合并进 `WuKongIMJSSDK`（基线 `533a60c`），保留 v6/持久入站/多实例/重连契约，并保留上游 message editing、EVENT 能力；`dev` `05fa793`、`2f45163`。
- [x] M13：两端改为 `file:` 本地依赖、删除私有副本（mobile 96 TS/TSX + 16 cjs、desktop 6 模块），审计 3.0.0 产品 API 与 SDK 用法，结论见 `workLog/M13.md`。
