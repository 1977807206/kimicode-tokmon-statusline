# Tokmon 状态栏 · KimiCode+ 桌面版

在 Kimi Code Desktop 输入框下方显示一条细状态栏：官方额度、本会话 token 与缓存命中率、实时 TPS、费用、上下文占用、权限模式、模型、工作区、Git 分支和后台任务。

![状态栏预览](docs/preview.png)

## 安装

需要 Kimi Code Desktop 1.x 和 KimiCode+ 0.2.24 及以上。

打开 Kimi Code 的「设置 → 插件 → KimiCode+ → 安装本地增强插件」，选本仓库目录，或下载 [Releases](https://github.com/1977807206/kimicode-tokmon-statusline/releases) 里的 zip 后选压缩包，确认能力清单并启用。

显示项、汇率与费用单价在「设置 → 插件 → KimiCode+ → Tokmon 状态栏 → 设置」里调整（支持手动定价、供应商价格映射、渠道套餐内计 0 和模型名称映射）。价格库内置在插件中，需要更新时运行 `scripts/update-prices.mjs` 重新抓取并升级版本。

## 功能

| 段 | 说明 |
| --- | --- |
| 权限模式 | `MANUAL` 灰、`YOLO` 蓝、`AUTO` 红 |
| 模型·思考强度 | 如 `Kimi K3.1 Pro·Kimi Code·high` |
| 上下文 | `ctx 212.9k/1M 20.3%`，占比 <30% 绿、30-60% 蓝、60-90% 琥珀、≥90% 红 |
| 模式徽标 | `PLAN` / `SWARM` / `TOWER` |
| 官方额度 | `5h`、`7d`、月：6 格进度条、百分比、重置倒计时；按消耗速度线性外推提前变色预警（窗口前 10% 或用量低于 3% 的积累期不外推），满额显示 `⚠`（7d 低占用自动收起可在设置开启） |
| 本会话 token | `32.6M 95.1%`：整段会话（含子代理）的累计 token 与缓存命中率，点击看明细 |
| 费用 | `≈¥75.08`；统一按人民币单价表估算（支持美元显示），不使用 Magpie 金额；自动归并同模型别名与快照名、按供应商区分价格，未公开价记为未计价 |
| 实时 TPS | 最近 3 分钟内最近 5 次已测速请求的中位数，生成中脉冲；超 3 分钟无新样本变灰保留上次值；点击看子代理速度 |
| 后台任务 | 有任务运行时显示 `⚙ N` |
| 工作区与会话名 | `D:/kimicode  Kimi+ 状态栏插件` |
| Git 分支 | `⎇ main`，非 Git 目录隐藏 |

相邻元素用 1px 竖线分隔。窗口变窄时状态栏自动换行，显示时会把输入框上移。

点击任意段落会在状态栏上方弹出同风格详情卡片。点击 5h、7d 或月任意额度段会弹出三窗口对比合并卡（含进度、剩余、重置时间与节奏预测），点击 token、费用或 TPS 任意一段会弹出主代理/子代理左右对比的合并卡（含各自速度、token 明细与按模型拆分的费用）。再点一次该段、点击面板外部或按 `Esc` 关闭，卡片数据随状态栏实时刷新。

## 来源与许可

移植自 [OrderG-X/kimi-quota-statusline](https://github.com/OrderG-X/kimi-quota-statusline)（MIT，基线 commit `9c51fe1`），并针对 KimiCode+ 插件体系重写实现。版权与来源见 [LICENSE](LICENSE)、[NOTICE](NOTICE)。
