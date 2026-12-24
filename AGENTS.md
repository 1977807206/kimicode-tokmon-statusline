# 仓库工作约定（Tokmon 状态栏）

本文件只适用于本仓库（`tokmon-statusline`，KimiCode+ / KimiCode+ 桌面增强插件）的开发与维护工作，不推广到其他项目。

## 仓库结构与代码修改纪律

- `plugin.json`：插件清单（ID `local.tokmon-statusline`，入口 `renderer.js` 与 `settings.js`，声明能力与最低核心版本）。
- `renderer.js`：运行在 Kimi Code 渲染进程沙箱中的状态栏与详情卡逻辑。
- `settings.js`：插件设置页 UI 与显示开关。
- `scripts/price-core-body.js`：共享计费核心源码（不含 `BUILTIN_PRICES` 数据本身）。
- `scripts/update-prices.mjs`：维护者手动抓取价格并同步共享核心到两个入口文件的脚本。

**共享计费核心铁律**：`renderer.js` 与 `settings.js` 里 `/* PRICE_CORE_START */ ... /* PRICE_CORE_END */` 之间的 `TokmonPriceCore` 代码块由脚本生成。改计费逻辑只能改 `scripts/price-core-body.js`，然后运行 `node scripts/update-prices.mjs` 同步，绝不直接改入口文件里的嵌入块。

## 价格更新与运行时约束

- 插件运行时只在本地回环或宿主核心取数，绝不在运行时在线拉取 models.dev 或外部价格接口。
- 内置价格库不做自动更新、不做 Windows 计划任务。只在用户明确提出更新价格时，由维护者或 agent 手动运行 `node scripts/update-prices.mjs` 抓取官方价格与 models.dev，然后随插件版本发布。
- 费用一律按人民币单价表独立估算，不采用 Magpie 金额字段。Magpie 本机接口只用于补全 `magpie/` 路由的 token 四项与渠道信息。
- 功能、交互或价格口径发生变化时，同步更新 `README.md`（概览表相关行）和 `docs/manual.md`（详细口径），保持文档与代码一致。

## README 与展示图约定

- **根目录 `README.md` 保持简明扼要**：面向首次打开 GitHub 仓库的用户，只保留一句话定位、预览图、安装与升级入口、核心功能表、到详细说明书 `docs/manual.md` 的链接、来源与许可。详细参数、算法和边界写进 `docs/manual.md`，不要堆进根 README。
- 根 README 里给普通用户看的说明要与安装包内容匹配：正式 Release 的 zip 只包含运行必需文件，不包含 `scripts/` 目录，因此不要在面向用户的安装说明里写「运行脚本更新价格」。
- **展示图不能过时**：`docs/preview.png` 必须反映当前最新版本的界面与功能状态，功能或卡片样式大改后需要同步换图。
- **展示图内容重点**：优先展示核心功能详情卡片（如合并用量卡、额度卡与重置卡等当前主打能力），同时画面里要保留底部的状态栏本体横条，让读者一眼看到卡片与状态栏的对应关系。
- **背景隐私清理**：截图或合成展示图必须裁掉或抹除背景中的具体会话正文、附件预览内容、个人姓名学号等隐私信息，使用干净背景，只保留状态栏和卡片作为主体。

## 对外发布与版本号纪律

发布规则属于对外分发纪律，与 README 文档写作规则分开判断：

- **正式 Release 必须配插件 zip 安装包**：只有正式发布的 Release 才要求提供可供用户直接下载安装的工具包。每次发正式 Release 都必须上传 zip 资产，保证用户下载 zip 后能在「设置 → 插件 → KimiCode+ → 安装本地增强插件」里直接安装。
- **zip 打包范围**：只包含 `plugin.json`、`renderer.js`、`settings.js`、`README.md`、`LICENSE`、`NOTICE`、`docs/preview.png`。`AGENTS.md` 与 `scripts/` 属于仓库维护文件，不打进给最终用户的安装 zip。
- **升版本号与发 Release 的条件**：只有代码逻辑、功能、配置行为、界面交互或内置价格库发生变化（影响用户实际使用）时才递增 `plugin.json` 的 `version`、打对应 tag 并发布正式 Release。内置价格库更新属于实质数据变更，应升版本并发 Release。
- **纯文档改动不发版**：仅修改 `README.md`、`docs/manual.md`、`AGENTS.md`、注释说明或替换 `docs/preview.png` 展示图等非功能性内容时，直接提交并推送到 `main` 分支，**不递增版本号、不打 tag、不创建或更新 Release**（已有 Release 里附带的 zip 也不因纯文档改动重打包替换）。
- 发版操作前先用 `git diff <上一 Release tag>` 或查看提交列表核实本次改动范围确属实质变更，再执行 bump、commit、tag、打包上传与 Release 创建。

## Git 与 GitHub 推送备注

- 本机网络访问 `github.com:443` 偶发超时，而 `api.github.com` 与 `uploads.github.com` 通常稳定（curl 可加 `--ssl-no-revoke`）。
- `git push` 若因连接超时失败，可改用 GitHub Git Database REST API 推送（上传 blob → 建 tree → 用本地原始 commit message bytes 建 commit 以保持 SHA 一致 → PATCH `refs/heads/main` → 本地 `git update-ref refs/remotes/origin/main <sha>` 对齐）。凭据通过 `git credential fill` 读取，绝不打印或写入文件。
- 普通文档改动 commit 前缀用 `docs:`，功能用 `feat:`，修复用 `fix:`，风格与现有提交历史保持一致。
