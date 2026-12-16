---
title: 白嫖日报 · 2026年12月14日 星期一
date: 2026-12-14 08:00:00
tags:
  - 白嫖日报
  - 免费试用
categories:
  - 白嫖日报
---

> 🆓 免费薅羊毛日报 · 记录当天新发现的免费 VPS / GPU / AI 额度 / 域名 / 工具试用。部分条目尚未实际验证，领取前请自行核对是否需要绑卡或手机验证；免费规则随时可能变化，以官网为准。

今日新增 **47** 条。

## 云主机

### Railway Free 每月 $5 用量额度（免绑卡）

试用约 2026-12-05 到期，未用额度不结转；按我 2026-12-04 决定不升级、降到 Free，4 个节点已停。没升级、没绑卡、没花钱。 最新：多家 12-04–12-13 核查引用 Railway 官方定价页/changelog 核实，Free 档 12-04 起每月用量额度由 $1 涨到 $5、免绑卡、按月重置不结转，1 项目/3 服务/每服务 1vCPU 0.5GB，闲置 5–10 分钟睡眠；新号另有 30 天一次性 $5 试用。

🔍 跟进中

### HyperVM (hypervm.sh) 免注册 15 分钟 microVM

初步核实（未实际尝试，未连 SSH）：@Lovislexus 帖称不用注册绑卡、SSH 直连开机，1 核（算力受限）/128MB/Firecracker microVM、每次 15 分钟、持久化付费。第三方 AGI Hunt 称其为免费开源 Firecracker VM 服务（底层 harmont-dev/hyper，MIT，早期阶段）。规格与 15 分钟上限仅帖子口径，官网未独立核实；只适合临时沙盒，不是长期 VPS。

🔍 跟进中 · 来源：@Lovislexus

### 腾讯 WorkBuddy 召唤轻量云专家领 1 个月服务器

初步核实（未实际尝试）：@xizi415 称 WorkBuddy 个人版召唤「腾讯轻量云专家」完成授权与一次对话，可 0 元领 2 核2G4M 轻量机 1 个月（北上广，限量 900 台，截止 12-31）。腾讯云开发者社区官方活动文核实同口径：新购 0 元 2 核2G4M 1 个月 900 台、续费档各 50 台、活动至 2026-12-31、仅限 WorkBuddy 个人版。口径冲突：第三方称该活动 11-13 已收官、900 台为每日名额，与官方文 12-31 截止不一致，未裁决。 最新：须腾讯云账号+实名（国内云惯例），按规则未实际尝试。花费 $0。另：腾讯云免费体验馆轻量试用（个人 2 核2G 1 个月，须实名）同日多帖再推，与本活动资格相互独立。

🔍 跟进中 · 到期：2026-12-31 · 来源：@xizi415 2026-12-14 汇总帖 · [官网](https://developer.cloud.tencent.com/article/2727729)

### smol machines 云端 microVM $100 额度

新号一次性 $100 额度，免绑卡最多 4 台、每台至多 4 vCPU 最新：初步核实：@777iiikk 21:46 帖称邮箱注册送 $100、不用绑信用卡、可开 4 核 8G 实例，未绑卡最多 4 台，闲置自动休眠。官网定价页核实：新账号一次性 $100.00 免费额度（预付余额、不按月重置、用剩保留），标准档无月费；

🔍 跟进中 · 来源：@777iiikk 2026-12-14 帖 · [官网](https://www.smolmachines.com/pricing)

## 免费主机

### NexaCloud 免费容器托管（每月 100GB/100 万请求）

更新：政策已变，永久免费档取消，改为 7 天免费试用、须绑银行卡，之后 $4.99/月、超限自动升 Pro $18/月；条款明文禁止代理/VPN（含 Xray/VLESS/Trojan/sing-box）。原记录：官网曾称 $0 forever、免绑卡、5 项目、每月 100 万请求+100GB。按绑卡即停规矩标 ended，未绑卡、未试。来源 @Leo_zhang2018、@GloriaBrook6 实测 Deploy 被拦。

🔍 跟进中

### Framer 免费档 500 AI credits+免费域名建站

初步核实，未实际尝试。多家引用官网定价核实：Free $0，500 AI credits（每月刷新 vs 一次性口径冲突，未裁决）、Framer 子域名、带宽 5GB 与 1GB 两口径冲突、自定义域名须付费档；绑卡要求官网未明示。付费 Basic $10/月（年付）起。

🔍 跟进中 · 来源：@StanXheX

### Blitz Cloud 免费托管 5 应用/512MB

欧盟服务器，免绑卡，30 分钟无访问休眠 最新：新记：@tutuMochi 17:58 帖称长期免费免绑卡、送子域名。官网 blitz.cloud 核实（12-02 更新页）：免费版 0 EUR 无到期日、免绑卡，5 个应用共享 512MB 内存、10GB 存储、1 个托管数据库、自动 HTTPS、免费子域名，服务器在欧盟（德国 BlitzWor…

🔍 跟进中 · 来源：@tutuMochi · [官网](https://blitz.cloud/guides/free-app-hosting/)

### TiDB Cloud Starter 免费数据库

MySQL 兼容，每组织 5 个免费实例，各 5GiB 行存+5GiB 列存+每月 5000 万 RU，免绑卡 最新：新记，初步核实：TiDB 官方文档核实 Starter 免费档免绑卡，每组织最多 5 个免费 MySQL 兼容实例，每实例 5GiB 行存储+5GiB 列存储+每月 5000 万 Request Units，闲置缩到零；超额后新连接被拒/限流，设消费上限绑卡才继续计费，不会 surprise 扣费。

🔍 跟进中 · 来源：@JMkernt 2026-12-14 19:51 帖 · [官网](https://docs.tidb.io/tidbcloud/select-cluster-tier/)

## 免费域名

### DigitalPlat FreeDomain 免费二级域名

.dpdns.org/.us.kg/.qzz.io 等共享后缀二级域名，默认每账号 1 个、365 天 最新：初步核实：@0xKillCoin 21:26 帖推荐 FreeDomain 免费二级域名（.dpdns.org、.us.kg、.qzz.io），DNS 可自选指向 Cloudflare。

🔍 跟进中 · 来源：@0xKillCoin 2026-12-14 帖 · [官网](https://github.com/DigitalPlatDev/FreeDomain)

## 试用额度

### PolyAI Dialog-RSN-1 API $100 免费额度

免费试用，详情见来源。

🔍 跟进中

### Voicegain 新账号 $50 语音 API 额度

初步核实（未实际尝试）：@jhl880617 羊毛日报帖称新账号送 $50、免绑卡、约 69 小时转写。官网 developers 页核实：邮箱密码或 Google 注册、免绑卡、注册送 $50 平台额度，Cloud 按 $0.00020/秒计费（约 $0.72/小时）。第三方称企业邮箱给 $50、普通邮箱只给 $5，口径冲突未核实；额度有效期官网未写。主打英文等语言，中文识别质量未测。

🔍 跟进中 · 来源：@jhl880617 · [官网](https://www.voicegain.ai/developers)

### Vaaya 免费 LLM API 每天 20 万 Token

初步核实（未实际尝试）：@jhl880617 帖称每天 20 万 Token、GitHub 满 90 天领 Key、免绑卡。官网 free-llm-api 与条款核实：200,000 Token/天、30 RPM、IST 午夜重置，4 个免费模型（GPT-OSS 120B/20B、DeepSeek V4 Flash、Gemma 4 26B），一人一 Key、GitHub 须满 90 天、免绑卡。重要门槛：条款明文免费模型不在中国大陆提供，国内直连大概率不可用，未实测。

🔍 跟进中 · 来源：@jhl880617 · [官网](https://vaaya.ai/free-llm-api)

### Ahacut 新账号 3,000 免费试用 credits（免绑卡）

初步核实，未实际尝试。官网定价页核实：新账号送 3,000 trial credits、免绑卡（多数国家）、无水印、试用单次渲染上限 60 秒，约够 1 分钟成片（40 credits/秒+80/图）；官方称试用 credits 不过期。付费 $9/月起。把旁白/字幕转 B-roll 动效轨，云渲染、失败自动退款。注册方式/临时邮箱可用性未实测。

🔍 跟进中 · 来源：@StanXheX · [官网](https://ahacut.com/pricing/)

### Felo 免费档（专业搜索每天 5 次+200 credits/天）

初步核实，未实际尝试。多家引用官网定价核实：免费档免绑卡，日常高速搜索不限量、专业搜索每天 5 次、文件分析每天 3 次，新用户限时赠 200 credits/天（当日过期、不结转，截止未公布）；不含 API/AI Slides/高级模型。Pro $14.99/月。注册方式未实测。

🔍 跟进中 · 来源：@StanXheX

### 千问办公 QwenWork 免费版（注册 2000 积分+每日 100）

初步核实，未实际尝试。阿里云开发者社区多篇核实：个人免费版 0 元，注册赠 2000 积分（90 天有效，另有 300 积分口径冲突）、每日登录送 100 积分、1GB 云盘、可发布 5 个网页；无每月基础积分。阿里云账号登录，是否须手机号/实名未核实，未试。

🔍 跟进中 · 来源：@aloneyue1988

### Intern AI 免费 API 每月 9000 万 Token

初步核实，未实际尝试。第三方清单（2026-12-13 核实）称上海 AI Lab Intern AI 免费档 90M tokens/月（3M/天）、30 RPM、300k TPM、256K 上下文，免绑卡建 key 即用；官网未直接核实该数字，注册是否须手机号/微信未核实。另有书生端砚 Token Plan 每月 10 墨点口径，可能是不同入口，未裁决。

🔍 跟进中 · 来源：@wuyu6663

### Resemble AI Builder's Grant $500–$30,000 额度

$500–$30,000 平台额度，批准后 12 个月内用完；仅限检测/水印/身份 API 最新：新记：@lightstar119941 10:12 帖称 Resemble Builder's Grant $500–$30,000、12 个月。官网 resemble.ai/start/builders-grant-startup-program 核实：额度 $500–$30,000 按用例/阶段…

🔍 跟进中 · 来源：@lightstar119941 · [官网](https://www.resemble.ai/start/builders-grant-startup-program)

### Keiki 初创计划 $500 额度+1 个月 iMessage 号码

初步核实（@linkeverythingy 羊毛日报）：perq.sh 12-12 核实官网 onkeiki.com/startups 口径：$500 平台额度+首月免费 iMessage 专线，限成立 10 年内、有在线软件产品网站的公司，填表申请、团队数日内邮件回复；无截止日。用户为个人/高三、无公司主体，大概率不符合资格，未申请。另官网 llms.txt 称共享 iMessage 线有免绑卡免费档（每 agent 收发各 5 条），量极小。花费 $0，未绑卡/手机验证。

🔍 跟进中 · 来源：@linkeverythingy · [官网](https://onkeiki.com/startups)

### TTSMaker 免费版每周 20,000 字符配音

初步核实（@zshjzls 帖）：多家 12 月引用官网定价页核实 Free $0：每周 20,000 字符、单次上限约 500 字符（随音色变）、带广告+验证码、无 API、30 分钟历史；帖称 Pro $13.99/月 30 万字符与官网年付价 Lite $9.99/月口径不同（月付 vs 年付）。商用许可页被指渲染无条款，商用前需再核。未实际尝试（沿用暂停上手试用决定），花费 $0，未绑卡/手机验证。

🔍 跟进中 · 来源：@zshjzls

### VModel 注册送 $10 额度

初步核实（未实际尝试）：@btcup99 福利日报称注册送 $10，图像/视频/文本模型都能用。独立搜索核实：VModel API 定价文档 Free Credits 写新用户注册送 $10、免绑卡、全模型通用（aifree.dev 11-29 人工核实、12-13 监测无变化；aiymao 引官方文档同口径），余额不足服务暂停、手动充值。 最新：注册赠额有效期官方未写（另有 credits 永不过期说法指的是购买的 credit packs，是否含赠额未核实）；注册方式（邮箱/GitHub/Google）与临时邮箱可用性未核实。花费 $0。

🔍 跟进中 · 来源：@btcup99 2026-12-14 福利日报

### MAIA 7 天免费试用（免绑卡，须工作邮箱）

初步核实（未实际尝试）：@jhl880617 称 7 天免费试用免绑卡、可试旗舰模型。官网 getmaia.ai 定价页核实：Try MAIA free for 7 days、no credit card、Sign-up requires a work email address（面向企业，个人免费邮箱会被拦）。用户有自有域名，理论上可用域名邮箱注册，但试用额度/模型清单官网定价页未写死，帖子所称模型未独立核实；临时邮箱路线走不通。花费 $0。

🔍 跟进中 · 来源：@jhl880617 2026-12-14 帖 · [官网](https://www.getmaia.ai/en/pricing/)

### Frank AI Researcher 免费档（每月 60 分钟语音访谈）

初步核实，未实际尝试。官网定价页核实：Free 免绑卡，每月 60 语音分钟（600 credits，含 225 注册 credits），约 6 次 10 分钟访谈，含情感/主题分析，MCP 免费档也含；credits 月重置不结转。面向有自有客户的团队做 AI 访谈，用户暂无此场景，价值低。花费 $0。

🔍 跟进中 · 来源：@StanXheX 2026-12-14 羊毛汇总 · [官网](https://www.hifrank.ai/pricing)

### CreonAI 免费建站（500 credits，每日 150）

初步核实，未实际尝试。官网核实：免绑卡，确认邮箱得 500 credits（Google/GitHub 登录即时到账），之后每日最多 150、每月 800 credits；免费站最多 5 个、creonos.co.uk 子域名、带角标、发布 7 天后休眠（文件可下载自托管）。帖称免注册试建站+2 次修改、24 小时有效，官网未核到该口径。花费 $0。

🔍 跟进中 · 来源：@StanXheX 2026-12-14 羊毛汇总 · [官网](https://www.creonai.io/)

### Sarvam AI 新号送 ₹100 免费额度（不过期）

新记（@ShuaiMilo 17:27 帖）。官网定价页 sarvam.ai/api-pricing 核实：注册送 ₹100 免费额度、额度不过期自动结转、全 API 共用同一余额；Pay as you go ₹0/月无月费，额度用完接口报错、不充值不扣钱。费率：Bulbul V4 Flash TTS ₹2/千字（₹100 约合成 5 万字）、语音转写 ₹0.49/分钟（约 200 分钟）。主场是语音与印度语系，纯聊天不适合当主力。注册方式/是否绑卡/临时邮箱可用性未核实，未实际尝试（上手试用暂停中）。花费 $0。

🔍 跟进中 · 来源：@ShuaiMilo 2026-12-14 帖 · [官网](https://www.sarvam.ai/api-pricing)

### HeyGen HyperFrames Studio 免费档（新号 5,000 credits）

新记（@hiton_apple 16:56 帖）。hyperframes.studio 官方页核实：Studio Free $0，网页新账号一次性送 5,000 credits 给内置 Agent，每月 3 条 AI 视频片段，本机导出不限次；开源引擎 Apache 2.0、本机渲染免账号。云端导出免费档是否包含口径冲突（官网功能页未列、第三方称不含，另一第三方称每月 5 次），未裁决。Pro $25/月与 HeyGen 本体套餐分开计。注册须 HeyGen 免费账号，绑卡情况未核实，未实际尝试（上手试用暂停中）。 最新：与 id 757 HeyGen 免费档每月 3 条试片是不同产品线。花费 $0。

🔍 跟进中 · 来源：@hiton_apple 2026-12-14 帖 · [官网](https://hyperframes.studio/features)

### Databricks Free Edition 永久免费 + 试用最高 $400

Free Edition 每日限额；试用天数 28 vs 14 口径冲突 最新：新记：@lightstar119941 18:00 帖称最高 $400、28 天全功能试用。官网文档（docs.databricks.com GCP 版）核实两档：Free trial 面向企业评估、最高 $400 额度、28 天有效；

🔍 跟进中 · 来源：@lightstar119941 · [官网](https://docs.databricks.com/gcp/en/getting-started/free-trial-vs-free-edition)

### Suno 免费版每日 50 credits

约 10 首/天，v6-mini，非商用、无下载 最新：新记：@zaihexx 18:30 帖称官方免费计划每日 50 积分免绑卡。多家引用 Suno 官网定价/帮助中心核实（12-02 至 12-12 查）：免费版 50 credits/天（约 10 首，v6-mini 模型）、UTC 每日重置不结转、免绑卡；

🔍 跟进中 · 来源：@zaihexx

### Sign-Speak IRIS 5 黑客松免费 100 分钟 API

初步核实，未实际尝试，花费 $0。官网核实：IRIS 5 Hackathon 12-16 08:00 ET 开放 API，注册者得 100 分钟免费 API（未用完保留在账号），12-31 23:59 ET 截止提交，奖金池 $7,500，18 岁以上，报名只需姓名/邮箱/居住国、无需付费。手语识别转英文，属小众 API，要参赛做原型才有意义。

🔍 跟进中 · 到期：2026-12-31 · 来源：@cy666cy666 晚间羊毛汇总（X 帖 2026-12-14 19:40） · [官网](https://www.sign-speak.com/hackathon)

### 海螺 AI 新人 150 点欢迎额度（3 天过期）

初步核实，未实际尝试，花费 $0。帖称注册送 150 点、约 4 条 5 秒视频、免绑卡、3 天内用完。独立搜索多家引用官网条款核实：一次性欢迎包、发放后 3 天过期、每人一份、不续、免费下载带水印；150 点数字来自官网横幅/实测引用，条款本身未写数字。要用再注册，别提前开号浪费 3 天窗口。

🔍 跟进中 · 来源：@chanshuyixia（X 帖 2026-12-14 19:21） · [官网](https://x.com/chanshuyixia/status/2132435683012710673)

### Leonardo AI 免费版每日 150 tokens

免费档每天 150 Fast Tokens，24 小时重置不结转，免绑卡；仅 Auto 模型、作品公开 最新：新记，初步核实：多家 12 月初引用 Leonardo 官网定价页核实，Free $0、每天 150 Fast Tokens、每日重置不结转、免绑卡。坑：只能 Auto 模型、无第三方模型、作品默认公开（有来源称 Private Mode 现已开放给免费档，口径冲突未裁决）、视频烧 token 快…

🔍 跟进中 · 来源：@lightstar119941 2026-12-14 20:10 帖 · [官网](https://leonardo.ai/pricing)

### Waypoint 500 credits+每日 50

给 AI 接 2000+ 工具的 MCP 连接器，注册送 500 credits 后每天 50，首月最多约 $20，免绑卡 最新：新记，初步核实：Waypoint 官网 11-30 早期访问公告核实，500 免费 credits（连上第一个 AI 给 100、首次调用再给 400）+之后每天 50，1 credit=1 美分，首月最多约 $20，免绑卡无订阅；工具按结果计费多为 1-2 美分。

🔍 跟进中 · 来源：@LUMOSNET 2026-12-14 20:20 日报 · [官网](https://waypoint.ing/blog/early-access)

### Runware 企业邮箱注册送 $2

图/视频/3D/LLM 按量 API，企业邮箱注册送 $2 测试额度，免绑卡；个人邮箱大概率不给 最新：新记，初步核实：Runware 官网定价页核实，企业邮箱新用户送 $2 免费 credits、免绑卡，无订阅按量计费（FLUX schnell 约 $0.0019/张，$2 约 1000 张；贵模型烧得快）。坑：须企业/工作邮箱，Gmail 等个人邮箱和临时邮箱大概率拿不到；余额不过期为第三方口径。

🔍 跟进中 · 来源：@LUMOSNET 2026-12-14 20:20 日报 · [官网](https://runware.ai/pricing?category=3d)

### BytePlus ModelArk 新用户免费 Token 包

每 LLM 50 万免费 Token（合计超 1000 万）+ Seedream 每模型 200 图 + Seedance 200 万视频 Token 最新：初步核实：@jhl880617 21:51 羊毛日报称免绑卡、不过期，须企业信息、地区不含中国大陆。有 Free Tokens Only 模式防超额扣费。门槛冲突：条款写企业信息，文档又提身份验证过的个人账号，个人开发者是否合格未实测；可用地区排除美国/中国大陆/俄罗斯。未实际尝试，花费 $0。

🔍 跟进中 · 来源：@jhl880617 2026-12-14 帖

### Mubert 免费版每月 25 首配乐

免费版每月 25 次生成、5 次 MP3 下载，非商用、带水印须署名 最新：官网定价口径核实：Free/Ambassador $0，每月 25 tracks、固定时长、MP3、每月 5 次下载，非商用、带可听水印且须署名；Creator 年付约 $11.67/月仍非商用，商用从 Pro $39/月起。许可页与定价页数字有出入（旧 Business 档），以定价页为准。

🔍 跟进中 · 来源：@zshjzls 2026-12-14 帖 · [官网](https://mubert.com/blog/mubert-vs-suno)

### Lebrel 免费档每天 20 对话+20 生图

免费档每天 20 条对话（带联网搜索）+ 20 张站内生图 最新：独立核实：免费账号每天 20 条自有模型对话+20 张站内图，视频/Quality 图按件付费，付费档 $17/月起；注意其付费试用条款写明试用须绑卡确认、到期自动扣费，别误点试用。未实际尝试，花费 $0。

🔍 跟进中 · 来源：@jhl880617 2026-12-14 帖 · [官网](https://www.lebrel.ai/docs)

### Granola 学生免费 12 个月 Business

学生免费 12 个月 Business（$14/月），仅美/英/加认可大学在读 最新：@jhl880617 羊毛日报称限量、仅美/英/加认可大学在读学生、须上传学生证。官网 students 页核实：限时名额，美/英/加认可大学在读学生上传学生证申请，12 个月 Business 免费（标价 $14/用户/月），须用学术邮箱且不可转移到个人邮箱，审核通过后还要在 Settings>B…

🔍 跟进中 · 来源：@jhl880617 2026-12-14 帖 · [官网](https://www.granola.ai/students)

### MoWave 新组织送 $5 API 额度（30 天过期）

初步核实：官网定价/文档核实，Free 档新账号建组织并验邮箱后一次性送 $5（lima-1/lima-1-pro，30 天过期、每人每组织一次），免绑卡；但官方明说临时/别名邮箱、云服务器或商用 VPN 注册不给额度，与临时邮箱规则冲突，要领须用真实邮箱且走干净网络。Free 限 10 次/分、1000 次/天，每次调用最少计 500 token。未注册未实测，花费 $0。

🔍 跟进中 · 来源：@lightstar119941 · [官网](https://mowaveone.com/pricing)

### AIHubMix 免费模型（未充值 10 次试用）

初步核实：帖子称 Google/GitHub 登录注册到账 $2（此前 $5 已缩）；第三方清单口径冲突——免绑卡注册，未充值前免费模型共享 10 次试用（不过期），充值 ≥$1 后才解锁每日约 100 次/1M token 免费模型额度。属商业 API 中转聚合，额度随时可撤；不充值就只有 10 次。未注册未实测，花费 $0。

🔍 跟进中 · 来源：@fanfankp

### ChatPDF 免费版（每天 2 份 PDF，免注册）

初步核实：多家 11–12 月核查口径一致，免费版每天 2 份文件、每份最多 120 页/10MB，免注册可用；每日消息数 20 vs 50 两口径冲突。官网无公开定价页，Plus 价格只在升级弹窗显示。未上传文件未实测，花费 $0。

🔍 跟进中 · 来源：@jojeangsaing

### Workato Free 一次性 50,000 credits

初步核实，未实际尝试。官网 workato.com/free 核实：Free $0/月、一次性 50,000 credits（不按月续）、免绑卡；第三方称可邮箱/Google/GitHub/Office 365 注册。Pro $100/月起（官网口径）。花费 $0。

🔍 跟进中 · 来源：@OnyxBuilds_666 · [官网](https://www.workato.com/free)

## 其他

### KnowRoaming 免费 2GB 全球 eSIM

初步核实（未实际尝试）：@hodu382759 与 @ShuaiMilo 帖称填姓名邮箱确认即领 2GB 全球流量、无绑卡字段。官网 traveloffer 页核实有免费 2GB 全球计划、确认邮箱后发到邮箱；同站另有多个 1GB 免费页，2GB 可能是特定入口口径，截止日期页面未写。国行手机多不支持 eSIM，需支持 eSIM 的设备才能装，未实测领取。 最新：@lwssfxhj 称 0 元激活、免绑卡、有效期 365 天（与 帖子 5 天口径冲突，未裁决）；@yttySs 称领取认 IP、环境不对可能领不到。仍未实际尝试，花费 $0。

🔍 跟进中 · 来源：@ShuaiMilo · [官网](https://www.knowroaming.com/traveloffer)

### NetBird 免费版（5 用户/100 台设备组网）

初步核实，未实际尝试。官方文档核实：Cloud Free €0，最多 5 用户、100 台机器，含点对点加密、访问控制、路由、私有 DNS；Team €6/用户/月。开源可自建。自有设备间组网用，不换出口 IP。注册方式/绑卡情况未在账号内实测；我已有 Tailscale 类需求未定，先记着。花费 $0。

🔍 跟进中 · 来源：@octopusaia 2026-12-14 帖 · [官网](https://docs.netbird.io/manage/settings/plans-and-billing)

### Termark SSH 客户端免费版

初步核实，未实际尝试。帖称移动端完全免费、付费限制和内购全移除；官网定价页核实与之冲突：核心 SSH/SFTP 免费，但 PRO 仍在卖（年付 $19 买一送一至 12-19、终身 $49），高级功能/加密同步要 PRO。iOS 已上架、安卓 beta。按官网口径记，帖子说法未证实。花费 $0。

🔍 跟进中 · 来源：@fanfankp 2026-12-14 羊毛汇总 · [官网](https://www.termark.app/pricing)

### BrightBean Studio 免费托管版

开源社媒排期台，免费托管版不限工作区/成员/渠道，免绑卡；不支持 X 最新：新记，初步核实：AGPL-3.0 开源，免费托管版 brightbean.xyz/studio 免绑卡、不限组织/工作区/成员/渠道，管 10+ 平台排期审批发布（含 Instagram/Threads/YouTube/TikTok 等，不含 X）。

🔍 跟进中 · 来源：@lyrichu001 2026-12-14 20:03 帖 · [官网](https://brightbean.xyz/studio)

### Omni-Reason Platform 非商用研究免费

视频理解/生成模型托管平台+CLI，非商用研究免费，须注册登录；免费额度数字未公布 最新：新记，初步核实：PyPI 包 omni-reason 与平台 API 页核实，Platform 对非商用研究免费，pip install omni-reason 后登录即可在云端生成视频（不用本地 48GB 显存），Apache-2.0；数据/Bench 下载须申请批准。

🔍 跟进中 · 来源：@superfang119 2026-12-14 20:49 帖 · [官网](https://platform.omni-reason.com/api/)

### 墨译 InkTrans 本地免费翻译插件

Chrome 本地 AI 翻译插件，永久免费开源、无账号无 API Key 最新：@litutu0208 帖：自研翻译插件上架 Chrome 商店，完全本地运行，不用注册账号、不用 API Key、不用 Ollama，支持 Chrome 原生翻译和 WebGPU 本地模型（Qwen3 0.6B/混元 HY-MT1.5 1.8B/TranslateGemma 4B），永久免费、开源…

🔍 跟进中 · 来源：@litutu0208 2026-12-14 帖

### GigSky × Visa 免费 eSIM（按卡等级 1–100GB）

初步核实：GigSky 官网博客（12-11 更新）核实与 Visa 合作，亚洲发卡 1–100GB、美洲 1–10GB/7–15 天，175 国，须在 GigSky App 里填卡号查资格；帖子称 Infinite 25GB/365 天、Signature 3GB/15 天，与官网美洲口径（Infinite 多为 3GB/15 天、Signature 1GB/15 天）冲突，以 App 查卡结果为准。纯流量无号码收不了短信。用户是否有合格 Visa 卡未知，未填卡未实测，花费 $0。

🔍 跟进中 · 来源：@fanfankp · [官网](https://www.gigsky.com/blog/the-top-esim-trial-you-should-try-first)

---

*数据来源：个人白嫖追踪板记录。*
