---
title: 白嫖日报 · 2026年11月20日 星期五
date: 2026-11-20 08:00:00
tags:
  - 白嫖日报
  - 免费试用
categories:
  - 白嫖日报
---

> 🆓 免费薅羊毛日报 · 记录当天新发现的免费 VPS / GPU / AI 额度 / 域名 / 工具试用。部分条目尚未实际验证，领取前请自行核对是否需要绑卡或手机验证；免费规则随时可能变化，以官网为准。

今日新增 **9** 条。

## 免费GPU

### Modal Starter 每月 $30 免费算力

网页搜索（Medium 免费 GPU 汇总）带出。初步核实通过：官网定价页 modal.com/pricing 已核实——Starter $0/月，每月 $30 免费算力（Functions 与 Sandboxes 按秒计的 CPU/内存/GPU 时间，Volumes 含最高 1 TiB 免费，另含 3 席位、100 containers + 10 GPU 并发、每月 1 TiB 免费出站）；FAQ 写明无需预购额度、可设 Workspace budget 限支出。 最新：定价页再核实（当日抓取）：Starter $0/月、每月 $30 免费算力仍在；第三方 rangka 2026-11-08 文称 Modal 要求绑支付方式、额度用完自动扣费，与官网表述不一致，未独立核实。

🔍 跟进中

### SageMaker Studio Lab 免费 GPU

免费 T4 每天 4 小时 + CPU 每天 8 小时，15GB 持久存储；无需 AWS 账号、无需绑卡 最新：初步核实通过（AWS 官方博客 + 多方核验）：完全免费，邮箱即可申请，不用 AWS 账号、不用绑卡；两道门：① 账号申请需 AWS 人工审核（通常几小时到 5 个工作日），批准链接 7 天内有效——临时邮箱不适用（批准邮件几天后才到），需用能收信的邮箱；

🔍 跟进中 · 来源：dev.to 免费 GPU 汇总 2026-11-20 · [官网](https://studiolab.sagemaker.aws/)

### Hugging Face ZeroGPU 免费推理

初步核实通过（dev.to 免费 GPU 汇总，引 2026-11-14 各官方页核验）：HF Spaces 免费档每天有共享 GPU 推理额度（RTX Pro 6000 Blackwell 半卡/满卡），单次调用默认 60 秒；PRO 免费档 8 倍。注册可用邮箱或 GitHub OAuth，无需绑卡、无需手机验证。注意：只是推理额度、共享排队，不是独占 GPU 会话，不能当 Kaggle/Colab 那种持久算力用；价值有限，已有 Kaggle 每周 30h 的情况下优先度低。

🔍 跟进中

## 云主机

### Kamatera $100 免费试用 30 天

30 天试用，1 台服务器（配置价值上限 $100）、1TB 流量、NVMe SSD；30 天从账号激活起算 最新：网页搜索发现的新条目。已实际尝试：用 emailtick.com 一次性邮箱注册成功，邮箱验证链接 + 邮箱 2FA 验证码均通过，登入控制台；卡在第 2 步 Add Billing Profile——要求填姓名、地址、城市、邮编、国家/州和电话号码（Phone），按规矩停下，未填任何字段。

🔍 跟进中 · 来源：网页搜索 bestusavps.com / thecomparer.works · [官网](https://www.kamatera.com/free-trial/)

## 免费主机

### Unikraft Cloud 免费 Hobby 档

初步核实通过：@gaoyy9 约 00:44 文章《在 Unikraft Cloud 上部署 Xray 节点（VLESS + WebSocket + TLS）》，注册链接 console.unikraft.com。第三方定价页核实 Hobby 档 $0/月永久免费、无卡：2 运行实例、2 vCPU、4GiB 内存、5 待机实例、8GiB 存储；节点含法兰克福、新加坡。注意：帖子正文未直接写“免费领取”，属部署教程；这次未实际尝试，排队等白天再试注册（临时邮箱优先，禁 Google 登录、禁绑卡/手机）。 最新：console.unikraft.com/auth/signin 只有 GitHub OAuth 和 Google OAuth 两个按钮，无邮箱/密码注册入口，/auth/signup 返回 404。临时邮箱本次未用上，未建账号、未设密码、$0。

🔍 跟进中

### Altare 免费云服务器（Always Free）

@gaoyy9 约 00:01 帖，6 GiB 内存 + 10 GiB 磁盘、支持 SSH，console.altare.gg。初步核实通过：官网与文档核实 Always Free 永久免费（6GB/150% CPU/10GB/最多 4 台服务器，全部标准地区），Plus $7.99/月可选、无需购买。 最新：jzbk.net 11-24 文章重推同一 offer，称前几天网站被挤爆无法开通、现在恢复正常；另称可用 Discord 账号直接快捷登录注册。Discord 绑定门槛未变，仍等我决定，状态不变。

🔍 跟进中

## 试用额度

### Together AI Ternary Bonsai 27B 免费调用

改用网页搜索发现赛博鸡蛋 2026-11-20 期推荐。初步核实通过：Together 官网定价页核实 Ternary Bonsai 27B 输入 Free、输出 Free（cached 同 Free），模型页确认 PrismML 出品、27B 参数、262K 上下文、Serverless，模型 ID：PRISM-ML/TERNARY-BONSAI-27B，端点 https://api.together.ai/v1/chat/completions，定价页未写截止日期。 最新：赛博鸡蛋当日核验仍把 Bonsai 27B 列为输入输出均 Free、无截止日，定价口径未变；仍等我决定 GitHub OAuth。

🔍 跟进中

### Lumenfall 注册送 $1 免费额度

赛博鸡蛋 2026-11-20 期带出。初步核实通过：官网定价页 lumenfall.ai/pricing 已核实——多处写明 $1 free credit、No card needed、Create an account in seconds、$1 credit lands immediately；模型 104 个（图像 94、视频 11），含 Nano Banana Pro、GPT Image 1.5/2、FLUX、Seedream、Wan 2.6，走单一 OpenAI 兼容接口。 最新：$1 额度有效期定价页未写，未核实。未实际尝试：注册页只提供 Google / GitHub OAuth，邮箱注册当前暂限（Email signup is temporarily limited），无手机号入口；GitHub OAuth 未点，Google 登录禁碰。

🔍 跟进中 · 来源：赛博鸡蛋 2026-11-20 期

### Daytona $200 免费算力

新增：Daytona 沙盒平台，新账号 $200 一次性免费算力、无需绑卡（官网定价页，多家第三方 10-11 月核对一致）；免费额度不能用于 GPU 沙盒，按秒计费、2vCPU/4GB 约 $0.1656/小时；Tier 1 邮箱验证（10 vCPU），有效期在钱包内显示、未核实。 最新：实际尝试过一次：浏览器 + EmailTick 临时邮箱注册，daytona.io 首页正常（显示 $200 in free compute included），auth.daytona.io 注册页提交密码时被拦，红字提示 Access blocked, please contact suppor…

🔍 跟进中 · 来源：that.promo / Daytona 官网定价页

---

*数据来源：个人白嫖追踪板记录。*
