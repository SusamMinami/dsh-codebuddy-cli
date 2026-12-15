# CodeBuddy CLI + TRAE 本机扩展

范围：现有 `dsh-codebuddy-cli` 插件；保留 `llm-codebuddy-cli` 条目和上游版本
`0.4.15`，不声明新的上游发行版。兼容目标为 DSH `0.3.0-rc.2` 和宿主 React 19。

## 使用

在本机 TRAE 国内版登录，然后打开 DSH 的 CodeBuddy CLI 插件面板：

- 账号页下方原登录按钮旁选择 `TRAE 国内版`，点击添加账号。插件校验本机
  已登录凭据并存入原账号卡片列表；添加其他 TRAE 账号时，先在 TRAE 切换登录。
  CodeBuddy 仍使用原 OAuth 登录。TRAE 当前未接入独立浏览器 OAuth。
- 在账号卡片点击“设为当前”切换账号。可选模型和积分统计仅显示当前账号；
  两种提供方各用自身协议，目录与选择按账号隔离。
- TRAE 模型全部、部分和不提供模型三种状态均可保存。
  会话右下角选择器汇总所有已保存账号的已选模型，名称附带账号来源；
  同名模型按账号区分，选中后使用所属账号的凭据，不改变管理页当前账号。
  CodeBuddy/TRAE 保留各自提供方；已有会话的原模型标识继续兼容。
  会话底栏积分、积分包明细与刷新跟随所选模型的所属账号；快速切换时旧响应
  不覆盖新账号，账号已删除或提供方不匹配时不回退到管理页账号余额。
- 复用原设置页的自动签到开关与时间，统一调度所有已保存账号；
  没有 TRAE 专属签到设置。原设置默认关闭，已有选择保持。
- “查看全部积分包”直接进入积分统计页的积分明细区域。非当前卡片先设为当前，
  再跳转，保持统计只属于当前账号。该动作不再打开弹窗。
- TRAE 提供真实余额与积分包，但接口未提供按日、模型及请求的消费明细；
  缺失的统计显示为 `—`，不伪造零消费。
- 积分统计复用右上角刷新按钮，刷新统计并重读账号余额；页签内不再重复放按钮。
  长模型名称可悬停查看全文；底部批量签到完成后显示“已签到”，按钮文字保持单行。

目录读取或模型偏好改变时，先使适配器缓存失效，再发出宿主
`llm/models-updated` 通知；会话选择器据此重新读取目录。
本机六模式的旧选择器另有提供方过滤名单，需包含 `trae`；
[固定构建补丁](https://github.com/SusamMinami/SVNmate/blob/main/dsh-integrations/patch-trae-model-selector.py)
保留其他过滤规则并备份。
其他机器按自身选择器实现合并，不以此放开 Worker 的模型路由。

仅 DSH 运行时执行：原设置的本地时间到达后统一签到，错过时在启动后补签。
TRAE 协议按北京时间划分奖励日期。成功、服务器已签到及设备当日已参与均不重复领取；
失败从五分钟开始退避，手动重试前再次核对服务器状态。自动调度每日尝试一次，
不额外开启独立分钟级签到循环。保留真实设备身份，不更换设备号规避服务器限制。
断网、未登录和服务器未开放签到会显示对应状态。

账号统一保存在原 `.codebuddy-cli-accounts.json`；旧 TRAE 登录自动迁入，
不改变原当前账号。模型选择存于对应账号，原 TRAE 模型偏好首次迁移后不再写入。
TRAE 每账号签到状态文件前缀为 `codebuddy-trae.checkin.`，位于 DSH 用户目录；
兼容读取此前单账号签到状态，避免升级当天重复领取。账号凭据只在主机读取，
前端和日志不接收 Token。TRAE 国内个人通道是本次接入范围。

## 开源参考与许可

| 项目 | 借鉴 | 决策 |
| --- | --- | --- |
| [dsh-connect-trae](https://github.com/fu827707013/dsh-connect-trae) | TS 登录读取、真实设备身份、签到、模型目录、流式模型适配 | 固定 revision `be34d371d9ceac875e21cb0828e96b0ac62af1ed`，只引入协议依赖闭包 |
| [trae2api-dsh](https://github.com/FuSheng-cs/Trae2api-dsh) | Python 代理与协议处理 | 参考，不新增独立 Python 服务 |
| [trae-agent](https://github.com/bytedance/trae-agent) | 通用 CLI agent | BYOK 路线不提供本次所需账号签到 |

`vendor/trae/UPSTREAM.json` 记录固定来源和文件清单；MIT 原许可保留在
`vendor/trae/LICENSE`。CodeBuddy 上游许可保留在根 `LICENSE`。
本次自有实现为 `src/trae-*` 与原账号/模型/积分页面的增量。
`src/account-adapter.ts` 汇总账号选择并固定请求归属，`src/codebuddy-accounts.ts`
及 TRAE 服务创建各账号的独立协议实例。目录按账号缓存五分钟，单账号目录失败
不隐藏其他账号；未勾选模型不出现在新选择器中，已有会话仍可解析原模型。
`src/account-model-route.ts` 为宿主与浏览器共享纯路由解析；底栏通过原状态端点的
`account` / `provider` 查询读取所属账号的余额与目录，管理页无参数读取保持当前账号语义。

## 开发与交接

工作目录为本目录。与宿主相同版本的 `@deepseek-ai/dsh-*` peer 必须可解析；
部分内部客户端包不在 npm 公共镜像发布，可从相同官方 DSH 安装包的
`dsh/node_modules` 提供开发依赖，不能安装名称相近但接口不同的包代替。
个人 Fork 已移除锁定旧宿主 SDK 的 pnpm 锁文件；从相同 rc.2 宿主准备依赖后
重新生成，不使用旧锁冻结安装。Fork 同时保存已验证构建，推送不会发布 npm 包。

```powershell
npm run typecheck
npm test
npm run build
```

构建输出为 ESM 主机入口和宿主 `window.__ModuleLoader__` 客户端入口。
安装时只替换该插件的 `src`、`lib`、许可和 manifest，并保留已有 profile 条目。
升级前备份原插件；失败时恢复同一组文件并正常重启 DSH。
真实付费模型请求与跨机安装须单独验收，普通测试只使用本地模拟响应。
