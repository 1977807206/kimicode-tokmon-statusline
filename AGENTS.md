# 仓库工作约定与实例参数（Tokmon 状态栏）

本文件只适用于本仓库（`tokmon-statusline`，KimiCode+ 桌面增强插件）。README、展示图与对外发版的通用规则遵循用户级技能 `github-docs-release`（跨 GitHub 项目通用），以下给出本仓库的具体参数、实例映射与特有工程纪律。

## 本仓库打包参数与 Release 资产命名

- 版本号唯一来源：`plugin.json` 的 `version` 字段，正式 tag 为 `v<version>`（例如 `v1.9.0`）。
- Release zip 资产命名：`tokmon-statusline-<version>.zip`（tag 带 `v`，zip 文件名不带 `v`，例如 `tokmon-statusline-1.9.0.zip`）。
- **zip 内只包含这 7 个文件**（保持相对路径）：`plugin.json`、`renderer.js`、`settings.js`、`README.md`、`LICENSE`、`NOTICE`、`docs/preview.png`。
- `AGENTS.md`、`docs/manual.md`、`scripts/` 目录均属于仓库阅读或维护文件，不打进最终用户安装 zip。注意 `docs/manual.md` 在线上仓库供阅读，根 README 里链接 `docs/manual.md` 在 GitHub 网页上有效，zip 内用户阅读离线 README 时点该相对链接找不到文件属于已知现象，根 README 链接文字按在线仓库阅读场景撰写即可。

## 本仓库 README 与展示图实例参数

- 根目录 `README.md` 固定模块：标题与定位一句话 → `docs/preview.png` 预览图 → 安装（zip 与源码目录两种方式）→ 链接到 `[详细使用说明书](docs/manual.md)` 的加粗链接 → 设置简述 → 功能简表与点击交互两段简述 → 来源与许可。插件描述与安装段中的 `KimiCode+` 占位符必须原样保留，不能替换。
- 详细说明书路径固定为 `docs/manual.md`，保持独立成稿并链接回 `../README.md`。
- **展示图文件路径**：`docs/preview.png`（由 README 顶部 `![...](docs/preview.png)` 引用）。
- **本仓库产品本体与核心亮点的具体映射**：
  - 产品本体 = 底部的**完整状态栏横条**（必须清晰可读、包含 `5h`/月额度、token、费用、TPS 等主要段，不能裁掉状态栏只留卡片）。
  - 核心亮点 = 当前主打的详情卡片组合（当前为「官方额度对比卡（顶部含套餐名徽章如 Allegretto、底部含额度重置卡区块）」与「用量·费用·速度合并卡（主代理蓝点 / 子代理紫点左右对比）」）。后续主打功能变化时同步调整展示重点。
- **隐私清理范围**：截图与拼图背景中不得出现具体会话正文、用户上传的图片或附件预览内容、真实姓名学号、个人文件正文等。优先用模拟数据渲染卡片或在干净会话上截图后合成。

## 本仓库结构与共享计费代码铁律

- `plugin.json`：插件清单（ID `local.tokmon-statusline`，`minCoreVersion` `0.2.24`，声明能力与入口）。
- `renderer.js`：状态栏、额度卡、合并卡、重置卡与主/子代理统计渲染逻辑。
- `settings.js`：设置页开关与计费价格表单。
- `scripts/price-core-body.js`：共享计费核心源码（不含 `BUILTIN_PRICES` 数据本身）。
- `scripts/update-prices.mjs`：维护者手动抓价并注入共享核心的脚本。

**共享计费核心铁律**：`renderer.js` 与 `settings.js` 里 `/* PRICE_CORE_START */ ... /* PRICE_CORE_END */` 之间的 `TokmonPriceCore` 代码块由 `scripts/update-prices.mjs` 自动生成。改模型归一、价格解析、渠道映射或手动规则逻辑时，只能修改 `scripts/price-core-body.js` 后运行 `node scripts/update-prices.mjs` 同步到两个入口文件，绝不直接改入口文件里的嵌入块。

## 本仓库价格与运行时数据约束

- 运行时网络请求只发往本机回环或宿主核心本地接口，绝不在运行时在线拉取 models.dev 或外部价格网站，也不做后台价格自动更新或系统计划任务。
- 内置价格库只在用户明确提出更新时，由维护者或 agent 手动执行 `node scripts/update-prices.mjs` 重新抓取，作为内置数据变更升版本发 Release。
- 费用一律按本插件内置人民币单价表与手动规则估算，不使用 Magpie 金额字段。本机 Magpie 接口（默认 `http://127.0.0.1:3425`）只用于补全 `magpie/` 路由的 token 四项（`in`、`cache_read`、`cache_write`、`out`）与渠道/域名/实际模型字段，Magpie 不可用时回退核心 `cache.turns` 数据。
- 额度重置卡只做只读 GET 查询（`/api/v1/oauth/quota-reset-cards`），绝不调用使用重置卡的 `/use` 接口。
- 功能、交互、阈值或价格口径变化时，同步核对 `README.md` 简表和 `docs/manual.md` 对应章节。

## Git 提交与 GitHub 推送备注

- 提交前缀风格：`feat:`（功能）、`fix:`（修复）、`docs:`（纯文档与展示图）、`chore:`（工程杂项），单行中文摘要说明改动点，与现有提交历史保持一致。
- 本机网络访问 `github.com:443` 偶发超时，而 `api.github.com` 与 `uploads.github.com` 通常稳定（curl 加 `--ssl-no-revoke`）。上传 Release 资产直接用 `uploads.github.com` 的 Release assets 端点。
- `git push` 若因连接超时失败，可改用 GitHub Git Database REST API 推送（上传 blob → 建 tree → 用 `git cat-file commit <sha>` 解析出的原始 author/committer 与原始 message bytes 建 commit 以保持本地与远端 commit SHA 一致 → PATCH `refs/heads/main` → 本地 `git update-ref refs/remotes/origin/main <sha>` 对齐）。凭据通过 `git credential fill` 读取，绝不打印 token 或写入文件，Python 子进程输出显式按 `utf-8` 解码。
