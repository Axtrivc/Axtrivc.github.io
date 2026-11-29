---
title: 白嫖日报 · 2026年11月13日 星期五
date: 2026-11-13 08:00:00
tags:
  - 白嫖日报
  - 免费试用
categories:
  - 白嫖日报
---

> 🆓 免费薅羊毛日报 · 记录当天新发现的免费 VPS / GPU / AI 额度 / 域名 / 工具试用。部分条目尚未实际验证，领取前请自行核对是否需要绑卡或手机验证；免费规则随时可能变化，以官网为准。

今日新增 **14** 条。

## 免费GPU

### Qwen-Image-2.1 本地部署（无甲完全体）

@mingzi206 约 01:48 帖，本地部署阿里 Qwen-Image-2.1，称“无甲完全体”，附 HF 量化仓库 abenzerps/Qwen-Image-2.1-Turbo-Quantized。免费开源本地部署，非限时试用，无注册、无绑卡、无手机验证。未下载、未实测：需本地 GPU/内存跑图，等我决定是否要试。与、id 43（无过滤本地模型）同类。 最新：@mingzi206 21:55 再发同一模型：4.4GB 无审查量化版（DiT 权重），移除云端敏感词拦截，本地单机免费 T2I+图像编辑，支持 ComfyUI GGUF，称下载量已超 37,000 次；

🔍 跟进中

### MiniMax-H3-Image 量化版本地部署

开源量化版生图模型，本地部署；Q4_K_M 10.78GB（建议 12GB 显存），Q2_K 6.4GB（画质偏糊），Q8_0 73.8GB；原模型 68.65GB 最新：@mingzi206 约 19:33 帖。免费开源模型，无注册、无绑卡，HF 量化仓库可直接下载本地跑；未实测部署。类似板上 Qwen-Image-2.1 本地部署（id 68）一类。

🔍 跟进中 · 来源：@mingzi206 2026-11-13 帖 · [官网](https://huggingface.co/models?other=base_model:quantized:MiniMaxAI/MiniMax-H3-Image)

## 云主机

### Instabox 免费云电脑

@gaoyy9 帖 Instabox 免费云电脑（免邀请码）。初步核实通过：定价页 FREE $0/月，1 台、4 vCPU/8GiB/20GiB 持久盘、5 快照、每月 100GiB 出站；闲置 30 分钟自动暂停，单次最长 120 分钟起随使用延长至 480 分钟、到顶后冷却期（409 machine_cooldown）；无截止日（2026-12-01 后同时只能运行 1 个免费沙盒）。 最新：改走邮箱注册路径再试——官网首页现写“$25 Free Credits”“Free 4 vCPU / 8 GiB RAM”，但 WorkOS 注册/登录页仍只有 Google/GitHub 两个按钮，无任何邮箱注册入口，合规路径不存在，未创建账号/机器，$0。

🔍 跟进中

### Cloudzyro 免费云主机

Launch 免费档：1 vCPU / 512MB / 月流量 100GB，超流量只降速到 2 Mbit/s、不断线、不收费；免费绑定自有域名 + 送 cloudzyro.app 子域名；5 个回滚版本、单次上传 100MB、2 万文件；可商用、无试用期 最新：@gaoyy9 约 19:20 帖。初步核实通过（官网定价页逐项吻合，静态站永不休眠；动态应用在免费档是否不休眠官网说法不一致，帖子的“永不休眠”只对静态站有把握）。

✅ 已到手 · 来源：@gaoyy9 2026-11-13 帖 · [官网](https://cloudzyro.com)

## 试用额度

### AMD Token Lab 免费 API

免费 1000 万 points，密钥 30 天有效，限速 20 次/分钟，OpenAI 兼容 API 最新：初步核实：免费档真实、无绑卡说明，帖子称实测 10–30 tok/s。但领取要走 AMD AI 开发者计划账号——同一注册入口 2026-11-08 被 AMD 边缘拦截（4 次提交全失败，我自己电脑也失败），我已放弃该计划。这次未实际尝试，等我决定是否重开 AMD 这条线。

🔍 跟进中 · 来源：@ShuaiMaLong 2026-11-13 AI 羊毛日报 · [官网](https://notebooks.amd.com/tokenlab)

### JetBrains Junie Lite 免费 AI 编程模型

初步核实通过：Junie 官网称免费模型常驻每个 JetBrains 账号，无试用、无绑卡；帖子称底层 Qwen3.6。 最新：实际尝试失败：JetBrains 注册第一步直接拒收全部 3 个临时邮箱（emailtick、mail.tm、temp-mail.org ），均提示“We couldn't verify this email address. Please use a different one.”；

🔍 跟进中

### Bolt.new 免费档

临时邮箱注册被 Cloudflare Turnstile 人机验证挡住——点三次复选框均失败（一次无反应、两次显示 Verification failed），Sign up 按钮始终禁用，未提交注册，未建号、$0、未绑卡、未手机验证。免费档每天 30 万 token/每月上限 100 万未核对。 最新：手动验证：设备浏览器未接通，按规矩未重试；仍待我电脑 Chrome 可用时再试一次。

🔍 跟进中

### YouArt AI 图片/视频生成

两次临时邮箱注册均被拒：youart.ai 明确报错临时邮箱域名不支持（googlemail.com、chuwel.com 均拒），emailtick 自定义域名验证码服务端持续拒绝正确读数；未建号、未花钱（$0）、未用 Gmail、未绑卡、未手机验证。新用户积分 125 还是 40、图片模型 Free Mode 均未核对。只剩 Google 登录一条路，需我决定是否用 Gmail 走 Google 登录再试。

🔍 跟进中 · 来源：@yyyole 2026-11-12 帖 · [官网](https://youart.ai)

### Gemini 4 Hydrogen（Gemini Web Auto 模式免费体验）

@mingzi206 约 12:48 帖称 Gemini 4 Hydrogen 已进 Antigravity 和 Gemini Web，免费用户通过 Gemini Web 的 Auto 模式就能直接体验，帖内无链接。未实际尝试：浏览器里的 Google 已退出登录，领用/体验需我自己登录 Gemini Web，或我决定后再试。无绑卡/手机验证说明。 最新：@ShuaiMaLong 约 18:30 帖称 11 月 30 日起 Antigravity 里免费/Plus/试用 Pro 将不能再用 Gemini 4 Hydrogen，只剩 3.8 Flash，想继续用高速模型得开付费 Pro；

🔍 跟进中

### Devin SWE-2 限时免费（Desktop/CLI）

@ShuaiMaLong 约 19:01 帖。初步核实：核心属实——官网 11-12 博客称 Desktop/CLI 免费 SWE-2 是 Teams/Pro/Max 永久组成部分，Teams 用户每人 2 个并发免费会话；定价页 Free 档 $0，轻量配额、模型受限、SWE-2 为 Slow，并非帖子说的“随便用不耗额度”。 最新：涛哥 AI 工作站 11/26 日报（核查 14:40）确认 SWE-2 Flash 免费 11 月 30 日到期，与 @ShuaiMaLong 帖子说的 11/30 一致；此前官网未核实到该日期，此次仍为日报口径，未独立核实官网。到期日 2026-11-30。

🔍 跟进中 · 到期：2026-11-30

## 其他

### 16 个免费接码平台合集

含 5sim 免费区、Grizzly SMS 免费号、SMS24 无需注册等；帖子提醒公共号码不要用于重要账号。未逐个试，仅作资源记录；接码号只适合收一次性验证码，重要账号别用。

🔍 跟进中 · 来源：@gaoyy9 2026-11-13 帖

### modern-web-guidance 官方免费技能包

@mingzi206 约 19:01 帖。免费开源工具，无注册、无绑卡，npx 一条命令安装，给 Claude Code/Codex/Antigravity CLI 等编程助手补现代 Web 开发规范（表单/动画/模态框/Passkey 等）；帖子称 Antigravity CLI 54%→95%、Claude Code 50%→92%、Codex 51%→86%，为帖子说法未独立验证。未安装实测。 最新：@ShuaiMaLong 约 22:31 又发一次同款，称登顶 GitHub 日榜第 1、准确率 57%→88%（与 11-13 帖的数字说法不同，未独立验证）；仓库实测 stars 16,945（帖子说的 1220+ 严重低估），Apache-2.0，2026-03-23 建库。

🔍 跟进中

### RustDesk 免费开源远程桌面

@Aisiverto 2026-11-13 约 20:02 帖。免费开源远程桌面（TeamViewer 平替）：客户端 + Server OSS 均 AGPL-3.0，免费、无费用、无期限，不用注册、无绑卡、无手机验证。自搭服务器就两个小程序：hbbs 管寻址、hbbr 做中继，开 TCP 21115-21117 加 UDP 21116，会话端到端加密；自搭后数据不经过第三方（默认不配置则走官方公共服务器）。网页控制台/账号/2FA/集中管理属付费 Pro 服务器，不在免费范围。 最新：未实测部署：需一台小服务器跑 hbbs/hbbr + 各端装客户端。

🔍 跟进中 · 来源：@Aisiverto

### Obscura 免费开源无头浏览器

@gaoyy9 约 21:53 帖推荐，仓库 github.com/h4ckf0r0day/obscura 已核实：公开仓库，Apache-2.0，34,801 stars，创建于 2026-04-13，19 个 releases。Rust 重写的无头浏览器，面向 AI Agent 与爬虫：单二进制、无需 Chromium，内存 30MB、二进制约 70MiB、页面加载 85ms，支持 CDP、Puppeteer/Playwright、MCP，有截图/PDF/CDP 服务器功能，内置反检测与追踪拦截（stealth… 最新：开源引擎声明永久无功能门控，托管版 Obscura Cloud 在排队中。免费开源、无需注册、无绑卡、无手机验证，未实测部署。

🔍 跟进中 · 来源：@gaoyy9

---

*数据来源：个人白嫖追踪板记录。*
