# Tokmon 状态栏 · KimiCode+ 桌面版

在 Kimi Code Desktop 对话输入框下方显示一条细状态栏：官方额度、本会话 Token、实时 TPS、按模型费用、上下文占用、权限模式、模型·思考强度、工作区与会话名、Git 分支和后台任务数。

![状态栏预览](docs/statusline.png)

## 来源与致谢

本插件移植自开源项目 **[OrderG-X/kimi-quota-statusline](https://github.com/OrderG-X/kimi-quota-statusline)**（MIT License，作者 OrderG-X / Copyright (c) 2026 guo，适配基线 commit [`9c51fe1`](https://github.com/OrderG-X/kimi-quota-statusline/commit/9c51fe10f4a8a095e337b0ea5df294bc5ab68fe6)）。

原项目是面向 Kimi Code CLI 的状态栏插件。本仓库保留其状态栏布局思路、5h / 7d / 月额度 6 格进度与绿/黄/红阈值、TPS 口径及主要信息段，并针对 Kimi Code Desktop 的 KimiCode+ 插件体系重写实现：

- 以 KimiCode+ 插件（`apiVersion: 2`，`ui:floating` + `ui:settings`）挂载到官方输入框下方
- 数据来自 KimiCode+ 核心接口与官方前端状态（`quota.balances`、`cache.turns`、pinia stores）
- 费用段改为读取本地 Magpie 使用记录，按模型匹配逐次费用汇总；非 Magpie 路由模型按 K3 单价保底估算
- 新增：元素配色与分隔竖线、上下文四档配色、英文权限模式、工作区 + 会话名显示、完整的设置开关页

上游版权与许可原文见本仓库 [LICENSE](LICENSE)，来源声明见 [NOTICE](NOTICE)。

## 功能

| 段 | 内容 | 来源 |
| --- | --- | --- |
| 权限模式 | `MANUAL`（灰）/ `YOLO`（品牌蓝）/ `AUTO`（红） | 官方 `kimi.permissions` |
| 模型·思考强度 | 如 `DeepSeek V4.1 Flash·high` | `kimi.sessions` / `kimi.models` / `kimi.mode` |
| 上下文 | `ctx 141.6k/1M 13.5%`，按占比变色：<30% 绿、30–60% 品牌蓝、60–90% 琥珀、≥90% 红 | 官方 session `usage` |
| 模式徽标 | `PLAN` / `SWARM` / `TOWER` | 官方 `kimi.mode` |
| 官方额度条 | `5h` / `7d` / 月：6 格已用进度 + 百分比 + 重置倒计时 | 核心 `quota.balances` |
| 本会话 Token | 最近至多 100 步主代理累计 | 核心 `cache.turns` |
| 费用 | `≈¥0.197`（有未计价调用时带 `+`），按模型从本地 Magpie 汇总 | 本地 Magpie `/v1/magpie/usage/requests` |
| 实时 TPS | 按 Magpie 口径取本会话已测速请求各自速度的中位数，生成中脉冲 | 核心 `cache.turns` 的 `speed` 字段 |
| 后台任务 | 有运行中任务时显示 `⚙ N` | 官方 `kimi.tasks` |
| 工作区与会话名 | `D:/kimicode  Kimi+ 状态栏插件`（路径后两个空格，会话名品牌蓝） | 官方 session `cwd` / `title` |
| Git 分支 | `⎇ <branch>`（非 Git 目录隐藏） | 核心 `workspace.worktrees` |

相邻元素以 1px 小竖线分隔。状态栏宽度限制在当前聊天窗格（`.con`）内：窗口变窄或打开右侧面板/侧边聊天时自动换行成两行乃至三行，不会跨出当前聊天窗格；状态栏显示时会按实际高度动态增加官方 `.composer` 底部内边距，把输入框上移，避免遮挡。

## 安装

要求：Kimi Code Desktop 1.x、KimiCode+ 0.2.24 及以上。

1. 打开 Kimi Code「设置 → 插件 → KimiCode+」。
2. 点击「安装本地增强插件」→「选择文件夹」，选中本仓库根目录（或下载/打包成 `.zip` 后选择压缩包）。
3. 核对能力清单（`metrics:read`、`ui:floating`、`ui:settings`、`workspace:read`、`storage`、`net:127.0.0.1`、`net:localhost`），确认后安装并启用。
4. 设置入口：**设置 → 插件 → KimiCode+ → Tokmon 状态栏 → 设置 ›**，可分别开关显示状态栏、官方额度、本会话 Token、实时速度、费用、模型、上下文、会话权限、模式徽标、目录/会话名、Git 分支、后台任务。

## 费用口径

- 每 20 秒通过 `net:127.0.0.1` 读取本地 Magpie：`GET {magpieBaseUrl}/v1/magpie/usage/requests?period=7d&limit=500`，默认 `http://127.0.0.1:3425`，地址来自核心 `quota.balances.magpie.baseUrl`。
- 对本会话每个主代理步骤，按输入/缓存/输出 token 数、模型名与时间匹配 Magpie 请求行并累加该行 `cost`（Magpie 已按供应商/模型单价计算）。
- 非 Magpie 路由模型按 K3 开放平台单价保底估算：输入 ¥20、缓存读 ¥2、缓存写 ¥20、输出 ¥100 每百万 token；Magpie 不可用时不伪造 Magpie 模型费用。

## 已知限制

- `cache.turns` 单次最多返回 100 步，Token / 费用 / TPS 基于最近至多 100 步主代理记录。
- 金额为 Magpie 记录或模型单价的等值参考；未计价调用计入次数并加 `+`。
- 本仓库是第三方本地增强插件形态，交由 KimiCode+ 官方内置需要作者按官方签名发布流程重新打包与收录。

## 许可

[MIT License](LICENSE) · 版权归属与上游来源见 [NOTICE](NOTICE)。
