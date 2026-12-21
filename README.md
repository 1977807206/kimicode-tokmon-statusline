# Tokmon 状态栏 · KimiCode+ 桌面版

在 Kimi Code Desktop 对话输入框下方显示一条细状态栏：官方额度、本会话 Token、实时 TPS、按模型费用、上下文占用、权限模式、模型·思考强度、工作区与会话名、Git 分支和后台任务数。

![状态栏预览](docs/statusline.png)

## 来源与致谢

本插件移植自开源项目 **[OrderG-X/kimi-quota-statusline](https://github.com/OrderG-X/kimi-quota-statusline)**（MIT License，作者 OrderG-X / Copyright (c) 2026 guo，适配基线 commit [`9c51fe1`](https://github.com/OrderG-X/kimi-quota-statusline/commit/9c51fe10f4a8a095e337b0ea5df294bc5ab68fe6)）。

原项目是面向 Kimi Code CLI 的状态栏插件。本仓库保留其状态栏布局思路、5h / 7d / 月额度 6 格进度与绿/黄/红阈值、TPS 口径及主要信息段，并针对 Kimi Code Desktop 的 KimiCode+ 插件体系重写实现：

- 以 KimiCode+ 插件（`apiVersion: 2`，`ui:floating` + `ui:settings`）挂载到官方输入框下方
- 数据来自 KimiCode+ 核心接口与官方前端状态（`quota.balances`、`cache.turns`、pinia stores）
- 费用段改用插件内置的可编辑模型单价表估算（USD / 百万 token × 汇率），初始单价取自本地 Magpie 的 models.dev 价格目录与调用记录；不依赖本地 Magpie 即可工作，没有单价的调用标记为“未计价”
- 新增：元素配色与分隔竖线、上下文四档配色、英文权限模式、工作区 + 会话名显示、模型单价表单与完整的设置页

上游版权与许可原文见本仓库 [LICENSE](LICENSE)，来源声明见 [NOTICE](NOTICE)。

## 功能

| 段 | 内容 | 来源 |
| --- | --- | --- |
| 权限模式 | `MANUAL`（灰）/ `YOLO`（品牌蓝）/ `AUTO`（红） | 官方 `kimi.permissions` |
| 模型·思考强度 | 如 `DeepSeek V4.1 Flash·high` | `kimi.sessions` / `kimi.models` / `kimi.mode` |
| 上下文 | `ctx 141.6k/1M 13.5%`，按占比变色：<30% 绿、30–60% 品牌蓝、60–90% 琥珀、≥90% 红 | 官方 session `usage` |
| 模式徽标 | `PLAN` / `SWARM` / `TOWER` | 官方 `kimi.mode` |
| 官方额度条 | `5h` / `7d` / 月：6 格已用进度 + 百分比 + 重置倒计时 | 核心 `quota.balances` |
| 本会话 Token | `10.11M 93.4%`：整段会话（主代理+子代理）累计 token 与缓存命中率；悬停显示输入/缓存读/缓存写/输出与明细 | 核心 `cache.turns`（按 `before` 游标翻页取全量），匹配到本地 Magpie 时用其真实缓存拆分 |
| 费用 | `≈¥1.21`（有未计价调用时带 `+`；全都没有单价时显示 `未计价`） | 优先本地 Magpie 实际费用（分页取全量记录）；未匹配按内置模型单价表（可在设置页编辑，USD/百万 token × 汇率） |
| 实时 TPS | 按 Magpie 口径取最近 10 次已测速请求各自速度的中位数（外层仅主代理；子代理速度在悬停提示中显示），生成中脉冲 | 核心 `cache.turns` 的 `speed` 字段 |
| 后台任务 | 有运行中任务时显示 `⚙ N` | 官方 `kimi.tasks` |
| 工作区与会话名 | `D:/kimicode  Kimi+ 状态栏插件`（路径后两个空格，会话名品牌蓝） | 官方 session `cwd` / `title` |
| Git 分支 | `⎇ <branch>`（非 Git 目录隐藏） | 核心 `workspace.worktrees` |

相邻元素以 1px 小竖线分隔。状态栏宽度限制在当前聊天窗格（`.con`）内：窗口变窄或打开右侧面板/侧边聊天时自动换行成两行乃至三行，不会跨出当前聊天窗格；状态栏显示时会按实际高度动态增加官方 `.composer` 底部内边距，把输入框上移，避免遮挡。

## 安装

要求：Kimi Code Desktop 1.x、KimiCode+ 0.2.24 及以上。

1. 打开 Kimi Code「设置 → 插件 → KimiCode+」。
2. 点击「安装本地增强插件」→「选择文件夹」，选中本仓库根目录；或从 [Releases](https://github.com/1977807206/kimicode-tokmon-statusline/releases) 下载 `tokmon-statusline-<版本>.zip` 后选择压缩包（压缩包根目录即 `plugin.json`）。
3. 核对能力清单（`metrics:read`、`ui:floating`、`ui:settings`、`workspace:read`、`storage`、`net:127.0.0.1`、`net:localhost`），确认后安装并启用。
4. 设置入口：**设置 → 插件 → KimiCode+ → Tokmon 状态栏 → 设置 ›**。上方可分别开关显示状态栏、官方额度、本会话 Token、实时速度、费用、模型、上下文、会话权限、模式徽标、目录/会话名、Git 分支、后台任务；下方「模型单价表」可编辑模型单价与汇率、增删模型、恢复默认，或从本地 Magpie 用量记录更新单价。

## 模型单价与费用口径

- 插件内置初始模型单价表（USD / 百万 token），取值来自本地 Magpie 的 models.dev 价格目录与实际调用记录：`k3.1-pro` 输入 2 / 缓存读 0.2 / 缓存写 2 / 输出 10；`kimi-k3.1-pro` 同价；`k3`、`kimi-k3` 3 / 0.3 / 3 / 15；`deepseek-v4.1-flash` 0.15 / 0.003 / 0 / 0.6（峰谷规则 `DeepSeek`）；`kimi-k2.6` 0.95 / 0.16 / 0 / 4；`kimi-k2.5` 0.6 / 0.1 / 0 / 3；`kimi-for-coding`、`kimi-k2.8-preview` 1.8056 / 0.1806 / 0 / 3.1481（K2.8 估价：输入按 K3.1 Pro，缓存读按 K3.1 Pro，输出按 K3.1 Pro 的 1/3）。
- 有本地 Magpie 且匹配到实际请求时优先使用 Magpie 的实际数据：费用用其 `cost`（已按调用时间计入峰谷价），token 拆分与缓存命中率用其 `in/cache_read/cache_write/out`（修正 Kimi Code 对部分路由不上报缓存字段的情况）；未匹配到 Magpie 或没有本地 Magpie 时，按本会话 `cache.turns` 每个步骤查单价估算：`(输入 × input + 缓存读 × cacheRead + 缓存写 × cacheWrite + 输出 × output) / 1e6` 得到美元，再乘以 USD→CNY 汇率（默认 7.2，可在设置修改）累加。模型名依次按完整名、去掉 `magpie/` 前缀、末段名匹配。
- 峰谷价：单价表中的四项价格为基准价（非峰时价），按步骤时间 `step.at` 判断峰时并整套 ×2。可选规则与 Magpie 一致：`DeepSeek` = 北京时间周一至周五 09:00–12:00、14:00–18:00（中国法定节假日除外）；`工作日` = 同样时段但不排除中国法定节假日；`Ollama` = UTC 周一至周五 12:00–18:00；`无` = 全天同一价格。设置页每行可单独选择规则。
- 没有配置单价的模型（如 `kimi-for-coding` 订阅模型）不会套用其他模型价格：状态栏显示 `未计价`（有已计价模型时显示 `≈¥… +`），悬停提示写明“其中 N 次调用没有已知价格，未计价”。
- 设置页「从 Magpie 更新」按钮会读取本地 Magpie 最近 30 天的已计价请求记录，分别按「无 / DeepSeek / 工作日 / Ollama」四种峰谷规则做最小二乘拟合，自动识别该模型使用平峰价还是峰谷价，并把基准价与识别出的峰谷规则写回表单；没有安装 Magpie 时该按钮只提示连接失败，其余功能不受影响。
- 仓库已固化上述初始单价，没有安装/运行 Magpie 也能完整显示费用估算；若 KimiCode+ 的步骤记录没有上报缓存字段且没有本地 Magpie 可匹配，价格表估算会按输入价偏高。

## 已知限制

- `cache.turns` 单次最多返回 100 步，插件按 `before` 游标翻页取整段会话（上限 60 页即 6000 步，超过时悬停提示会注明）；首次加载后仅增量取最新一页。
- Kimi Code 对部分路由（如 `magpie/auto/deepseek-v4.1-flash`）写出的 usage 中 `inputCacheRead=0`、`inputOther` 为总输入；插件会优先用匹配到的本地 Magpie 行还原真实缓存拆分与费用，未匹配到的仍按原数据估算。
- 金额为按模型单价表与汇率换算的等值参考；未计价调用计入次数并在金额后加 `+`，没有单价的模型不会猜测价格。
- 本仓库是第三方本地增强插件形态，交由 KimiCode+ 官方内置需要作者按官方签名发布流程重新打包与收录。

## 许可

[MIT License](LICENSE) · 版权归属与上游来源见 [NOTICE](NOTICE)。
