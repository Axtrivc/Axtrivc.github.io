---
title: 白嫖日报 · 2026年12月20日 星期日
date: 2026-12-20 08:00:00
tags:
  - 白嫖日报
  - 免费试用
categories:
  - 白嫖日报
---

> 🆓 免费薅羊毛日报 · 记录当天新发现的免费 VPS / GPU / AI 额度 / 域名 / 工具试用。部分条目尚未实际验证，领取前请自行核对是否需要绑卡或手机验证；免费规则随时可能变化，以官网为准。

今日新增 **31** 条。

## 免费GPU

### Modal Starter 每月 $30 免费算力

官网定价页核实：Starter $0/月、每月 $30 免费算力（Functions/Sandboxes 按秒计 CPU/内存/GPU，Volumes 最高 1 TiB 免费，3 席位、100 containers + 10 GPU 并发、每月 1 TiB 免费出站）；$30 不覆盖 Model APIs，API 按 token 从第一次请求计费；超额按量付费，须设 Workspace budget 上限。 最新：@TinyLabPro 13:26 帖称每月领 $30 免费 H100，GitHub 登录后须先绑卡、没绑卡只有 $1、绑卡后才 $30，绑卡有 $0.50 测试扣款，支持银联卡——与实测 $1 口径吻合，$30 实为绑卡门，按不绑卡规则不试（帖子口径，未登录核实）。花费 $0。

🔍 跟进中

## 云主机

### Offstage 云 Mac 沙箱新号送 $5 免绑卡

发现（@TinyLabPro 实测帖）。官方文档/定价口径核实：新个人账号送 $5 免费额度、免绑卡，约够 4.5 小时 Mac Studio M5 Max 沙箱（$1.10/小时按秒计费、预付费不倒扣）；macOS 27 + Xcode，控制台建的是无头终端、GUI 桌面走 API，沙箱最长 24 小时、闲置 10 分钟自动关、关后文件清空。注册须邮箱验证（未验证不能建沙盒/API key），临时邮箱接受度未核实，这次未注册未试。花费 $0。

🔍 跟进中 · 来源：@TinyLabPro · [官网](https://offstage.cloud/)

### TotHost Flappy Santa 圣诞游戏兑 credit/VPS

圣诞小游戏攒券兑 TotHost credit/VPS 券，榜首送 K24 VPS 1 个月 最新：新帖，官网活动页核实：2026-12-20 至 2027-01-01 玩 Flappy Santa，每局每 10 分里程碑得 1 券，可兑 $1/$2.50 credit、随机 $0.10–$5 credit 或 VPS 5 折券，榜首得 K24 VPS 1 个月（2 核4G40G，价值 $8.28…

🔍 跟进中 · 到期：2027-01-01 · 来源：@cy666cy666 · [官网](https://tothost.vn/totnews-khuyen-mai/flappy-santa)

### Freestyle Free 每月 200 vCPU-hours VM

Free $0/月，200 vCPU-hours+400 GiB-hours 内存+50GB 流量，硬上限不超额扣费 最新：@tutuMochi 41 家云平台清单帖提及，独立搜索核实官网定价页：Free 每月含 200 vCPU-hours、400 GiB-hours 内存、60000 GiB-hours 存储、50GB 流量，月重置，Free 为硬上限、超额停机不扣费，最多 10 并发 VM、单机最大 4vCPU/8…

🔍 跟进中 · 来源：@tutuMochi 2026-12-20 帖 · [官网](https://www.freestyle.sh/pricing)

## 免费主机

### SnapDeploy 免费版 4 个容器免绑卡

@bhjygv 免费服务器清单帖提及，独立搜索引官网文档核实——免费档每账号最多 4 个容器（512MB RAM/0.25 vCPU，AWS Fargate），每月 100 container-hours（只计醒着时间、每月刷新），5 次部署/12 小时（每天最多 10 次，失败也计），闲置 15 分钟自动休眠、访问约 60–90 秒唤醒，免费 SSL；邮箱或 GitHub 注册、免绑卡、无试用倒计时。自定义域名/WebSocket 须 Always-On（$12/月/容器起）。 最新：注册门（临时邮箱接受度）未核实，未实际尝试，花费 $0。

🔍 跟进中 · 来源：@bhjygv · [官网](https://snapdeploy.dev/docs/free-tier)

### Reverhost 免费档 5 容器 + Postgres + S3

新记（@vago2027 17:23 帖）：常驻 $0/月免费档，官网定价页核实免绑卡、无到期日：5 个 app 容器（各 256MB RAM/0.5 CPU）+ 5 个 Postgres（各 128MB）+ 5 个 S3 桶（各 256MB）+ 每月 150 分钟构建（超额 $1/100 分钟，勿超）；1 小时无流量休眠、单区。注册门（邮箱/GitHub/是否手机验证）未核实，未实际尝试。花费 $0。

🔍 跟进中 · 来源：@vago2027 · [官网](https://reverhost.com/pricing)

### Aiven 免费档 PostgreSQL/OpenSearch/Valkey 免绑卡

@NkaNkOMG 帖；官网 free-tier 页核实：无试用期、免绑卡、不会自动扣费，每种服务每账号 1 个免费实例。PostgreSQL 1GB 存储/1GB RAM，OpenSearch 20GB 存储/4GB RAM/最多 20 shards，Valkey 1GB RAM；Kafka 免费档 2027-01-16 退役，MySQL 免费档已退役。闲置会被关机（可再开），不能选云/区域，单节点无高可用。注册门（临时邮箱/GitHub/Google）未核实，未实际尝试。花费 $0。

🔍 跟进中 · 来源：@NkaNkOMG 2026-12-20 帖 · [官网](https://aiven.io/free-tier)

## 免费域名

### GitHub Student Pack Namecheap .me 免费域名 1 年 + SSL

帖称学生包里 Namecheap .me 免费 1 年+1 年 SSL 仍在，DigitalOcean $200 已下架。独立搜索多家 2026-09 至 12 月核查印证：.me+SSL 免费 1 年、DigitalOcean 2026-07-31 截止兑换/08-01 额度过期。门槛：须 GitHub Student Developer Pack 学生验证（13+ 在读，含高中口径为第三方转述官方文档），属身份验证/申请类，未替申请、未领。 最新：警告：免费年后自动续费（第三方口径约 $15/年 bundle），领了要关自动续费/设提醒，重要站别绑死。花费 $0。

🔍 跟进中 · 来源：@NkaNkOMG 2026-12-20 帖

## 试用额度

### Xmax AI X2.2 实时视频新号送 600 credits

新记（纸面，未实际尝试）：@gigitlm 00:35 帖称 X2.2 实时改直播画面，最高 1080p 约 $6/小时、Flash 720p 约 $3/小时，按连接时长秒计费，新账号送 600 credits（够 X2.2 约 10 分钟、Flash 约 20 分钟）。独立搜索核实：PR Newswire 2026-12-19 Xmax AI 官方公告同口径（600 free credits、platform.xmax.ai 可用）；计费从实时连接建立即开始（第三方评测引文档），用时注意及时断开。 最新：注册门（邮箱/GitHub/Google、是否绑卡/手机验证、临时邮箱接受度）未核实，未注册，花费 $0。

🔍 跟进中 · 来源：@gigitlm

### Murf AI 新号 $10 API 免费额度免绑卡

@jhl880617 08:07 帖称新号免绑卡送 $10 语音 API 额度。独立搜索核实 Murf 官方定价页：API Free Trial 免绑卡、$10 FREE for API calls、可用全部 API 端点，超额转按量付费（TTS $0.01/千字起、STT $0.12/小时）；$10 是一次性还是每月官方口径有冲突（FAQ 称注册时给、计划卡有每月说法），未裁决。注册门（临时邮箱接受度）未核实，未实际尝试，花费 $0。

🔍 跟进中 · 来源：@jhl880617 · [官网](https://murf.ai/pricing)

### OpenRouter INTELLECT-4 免费版（1M 上下文，50 次/天）

初步核实，未实际尝试，花费 $0。多帖（@TangT8611 09:00、@StanXheX 09:04、@chenYijl 09:43 等）称 Prime Intellect INTELLECT-4（284B MoE/激活 13B）12-19 上 OpenRouter 免费层，模型 ID prime-intellect/intellect-4:free，输入输出 $0、1,048,576 上下文、最大输出 131,072、支持工具调用。 最新：独立搜索核实同口径（引用 OpenRouter 模型页/限速文档的第三方 12-19 记录）：免费限速 20 次/分钟、累计购满 $10 前 50 次/天、之后 1,000 次/天；无公布截止日。免费层会收集交互轨迹训练下一版，私密代码/客户数据别走。

🔍 跟进中 · 来源：@TangT8611 2026-12-20

### AxForge 每 30 天 300 万免费 Token（须绑卡验证）

发现（@StanXheX 清单帖称不绑卡）。独立核实官方首页/条款：新账号每 30 天含 300 万 serverless Token（Qwen3.8、GLM-5.3-Flash、MiMo 等，OpenAI 兼容 api.axforge.ai/v1），但解锁须先过 Stripe 绑卡验证（card check，不扣费、每张卡 12 个月内只能解锁一次、预付卡不行）——与帖子「不绑卡」说法冲突，以官方为准。按铁律要绑卡就停，这次未注册未绑卡。花费 $0。

🔍 跟进中 · 来源：@StanXheX · [官网](https://axforge.ai/)

### fal 免费账号 Nano Banana 3 5 张图 + HappyWan 2 条视频

初步核实，未实际尝试，花费 $0。@Lengyunoi 12:15 帖；fal 官方页核实：登录免费 fal 账号在 fal Create 内得 5 张 Nano Banana 3 图片 + 2 条 HappyWan 视频，非 API 额度、非每日刷新；免费账号额度未写截止日。付费计划加赠口径冲突：官方页搜索摘要称 12-21 前在计划内、额度用到 2027-01-31，第三方称 12-14 前——免费账号不涉及。注册方式（邮箱/GitHub、临时邮箱接受度、是否绑卡）未核实，动手前先确认。

🔍 跟进中 · 来源：@Lengyunoi 2026-12-20 12:15 帖 · [官网](https://fal.ai/nano-banana-3)

### EnConvert 公测免费每月 500 次转换

公测 Founding 档每月 500 ops，网页/文件转 Markdown 等 最新：新帖，官网定价页核实：beta 期间 Founding $0、免绑卡，每月 500 ops 跨全部端点，5MB 文件上限、产物保留 1 小时，含 MCP/REST；公测结束时间官网未写。注册方式、临时邮箱接受度、是否要手机验证未核实，未注册未试，花费 $0。

🔍 跟进中 · 来源：@yttySs · [官网](https://www.enconvert.com/pricing)

### Chainstack Developer 免费每月 300 万请求

Developer 永久免费档每月 300 万 RU、25 RPS、1 节点 最新：新帖，官网定价页核实：Developer $0 永久档（非试用）、免绑卡，每月 300 万 request units、25 RPS、1 节点，普通请求 1 RU、archive/debug/trace 2 RU；超额价目表列 $20/100 万 RU，启用前须确认不会自动扣费。

🔍 跟进中 · 来源：@zzcdsg11 · [官网](https://chainstack.com/pricing/?tab=add-ons)

### OpenHands × micro1 申请 $100 免费额度

填表申请审批后 $100 编程 Agent 额度，交互数据分享给 micro1 训练 最新：新帖，官网活动页核实：须填表介绍自己和用途、审批通过才发 $100 OpenHands credits，非即时到账；属申请类，按规矩不用临时邮箱、未替用户申请，等我用自己的邮箱决定，花费 $0。

🔍 跟进中 · 来源：@StanXheX · [官网](https://www.openhands.dev/freetokens)

### Viyou AI 每日签到送积分

每日签到积分，首日 180、连签 7 天累计 710 最新：新帖，官网签到说明核实：首日签到 180 积分、连签 7 天累计 710 积分，一张图约 150 积分，官网称账号活跃则免费积分不过期。注册方式、临时邮箱接受度、是否要手机验证未核实，未注册未签到，花费 $0。

🔍 跟进中 · 来源：@yttySs · [官网](https://viyou.ai/th/blogs/viyouai-checkin-refer-friends-alive.html)

### CLōD 免费 API 每天 50 次/200K Token + 5 图 3 视频

发现（@MUMUAI66 帖）。官网 clod.io/pricing 与 free-cheap-ai 页核实：免绑卡注册，免费文本模型每天 50 次、200K Token（单次上限输入 8000/输出 2000），同一把 key 每天另有 5 张免费图、3 条免费视频，另有终身 5 张 premium 图；免费请求不扣费、到限报错；免费模型名单以 models 页当期标注为准。注册门（临时邮箱/GitHub/Google）未核实，未注册未试。花费 $0。

🔍 跟进中 · 来源：@MUMUAI66 · [官网](https://clod.io/pricing)

### ACE Music 免费档 + ACE-Step v1.5 不限量生歌

扫到（@GreatSage2026 16:20 帖）。官网定价页核实：Free $0/月、共享队列、上传音频上限 10 分钟；ACE-Step v1.5 例外——不限量生成、MP3 免费下载、含商用权；其他模型免费档无下载、无商用权。每日额度口径冲突：官网定价页现显示 4 首/天，第三方 11 月核查为 20 credits/天约 10 首，未裁决。注册门（邮箱/GitHub/Google、临时邮箱接受度）未核实，未注册、未试。花费 $0。

🔍 跟进中 · 来源：@GreatSage2026 · [官网](https://acemusic.ai/pricing/)

### OnlineCompiler.io 免费版每月 10 万次代码运行

扫到（@ShuaiMilo 16:22 帖）。官网定价页核实：Free $0/月、每月 100,000 次运行（或 10,000 次 10 测试判题）、4 并发、60 次提交/分钟、46 种语言、含商用、免绑卡，超额停跑不自动扣费，含 MCP。卡点：官网 llms.txt 写明拿 Key 须 Google 登录（sign in with Google），按铁律未登录 Google、未注册、未试；等我决定是否自己登录领 Key。花费 $0。

🔍 跟进中 · 来源：@ShuaiMilo · [官网](https://onlinecompiler.io/pricing)

### @gaoyy9 Ultra 20x 额度实验招募 3 人（免费独立 API Key）

@gaoyy9 19:48 帖称招 3 人在 24 小时内挑战用完 Ultra 20x 额度，额度由他出、项目自定，免费提供独立 API Key，实时围观消耗与进度、观众可投票；第一期仅 3 人、按项目选人，报名后须在评论区回复验证码。属选拔/申请类，未替报名；帖内仅 t.co 短链，未走短链，报名站与 Ultra 指哪家、Key 限额/有效期均未核实。花费 $0。 最新：@gaoyy9 连发称人员已满、网站刚搭建、今天算测试，下次再来。本期招募已满，改 ended。

🔍 跟进中

### 一加/vivo/iQOO 海外机型 Google AI Pro 免费 3 个月

帖称一加 13s/Nord 5/15/15R、vivo X300 FE/X300 Ultra/X500 系列/X Fold6、iQOO 16/16R 等海外版机型可领 Google AI Pro 3 个月。独立搜索核实：iQOO 马来站活动页写 AI Pro 3 个月免费、2027-10-02 前购买激活并兑换；一加口径须指定海外型号代码、国行机型不含，且须 Google Payments 合格付款方式、到期自动续费。用户 iQOO Neo 11 至尊版不在名单内，未试、未登录 Google。花费 $0。

🔍 跟进中 · 来源：@Ot44157 2026-12-20 帖

## 其他

### GOG 限免《Circle Empires》领了永久入库

初步核实，未动手领，花费 $0。@yttySs 09:14、@chenYijl 09:43 帖称 GOG 冬促限免《Circle Empires》；独立搜索多家 12-18/19 报道核实：原价 $8.99、72 小时限免至 2026-12-21 14:00 UTC（北京时间 22:00），登录 GOG 账号在首页横幅 Add to library 领取、永久入库、DRM-free，领取即同意收营销邮件（可退订），免绑卡。帖子写的 12-21 22:00 截止与 UTC 换算一致。 最新：未登录 GOG、未领取，等我自己决定是否领。

🔍 跟进中 · 到期：2026-12-21 · 来源：@chenYijl 2026-12-20

### Nstbrowser 免费版指纹浏览器（500 环境，30 次启动/天）

初步核实，未实际尝试，花费 $0。@half_of_snow 09:24 指纹浏览器清单称 Nstbrowser 免费档 500 个独立环境、每天 30 次免费启动。独立搜索核实（多家引用官网定价页 2026 年 10–12 月记录）：Free $0/月、500 profiles、30 次标准启动/天、3 个团队成员、含 API、不含免费代理流量；超额启动按 $0.01/次从预付 credit 扣——注意超量会真扣费，别超 30 次。官网首页/下载页对免费档另有更大口径，与定价页冲突，以定价页为准。 最新：注册方式与临时邮箱门未核实，未注册未下载。同帖另列 AdsPower 免费 2 环境、BitBrowser 10 环境/50 次启动、GoLogin 3 环境+7 天试用等，未逐个核实未另记。

🔍 跟进中 · 来源：@half_of_snow 2026-12-20

### GhostTunnel 免费 IPv6 隧道 3 条（/64）

发现（@tyiiopple 5 家免费 IPv6 隧道实测帖，Route64 id 1165、GetIP id 1042 已在板）。帖子口径：tb.cushell.com，无固定流量、英国/波兰/美国节点、/64 前缀、每人免费 3 条，注册需邮箱验证，表单填客户端 IPv4，WireGuard 配置保留 PresharedKey、删 PostUp/PostDown，配 DNS64+MTU 1280 可通 X。官网未独立核实、临时邮箱接受度未核实，这次未注册未试。公益服务随时限速停服，别当主力。花费 $0。

🔍 跟进中 · 来源：@tyiiopple

### Freemail.hu 匈牙利免费邮箱 10GB（老域名）

初步核实，未实际尝试，花费 $0。@nmyx888 12:08 帖称无需手机号、填备用邮箱+算术验证码+激活链接，已有过 Gemini Team 注册验证案例（帖子口径，未独立复现；Gemini Team 本身须绑卡，见 id 865，不跟）。独立搜索核实：匈牙利老牌免费邮箱 @freemail.hu，10GB 空间，支持 IMAP/POP3/SMTP，90 天不登录删信。注册门（备用邮箱是否接受临时邮箱、地区限制）未核实；匈牙利语界面。价值在老域名邮箱可过部分域名邮箱验证，动手前先确认注册门。

🔍 跟进中 · 来源：@nmyx888 2026-12-20 12:08 帖

### Rast Sound Mad Filter 2 圣诞限免完整版（原价 €79）

完整版限免约三周，VST3/AAX，Win10+/macOS12+，结账总价须为 0 最新：@Lengyunoi 帖提及，独立搜索多家报道核实：Rast Sound 圣诞送完整版（非试用，原价 €79），活动约三周（12-19 起，约至 2027-01-09，确切截止未核官网）。

🔍 跟进中 · 到期：2027-01-09 · 来源：@Lengyunoi 2026-12-20 帖

### Namecheap Private Email 企业邮箱 30 天免费试用免绑卡

@xuzhenai 帖；官网核实：Launch 1 个邮箱 5GB、10 个别名，30 天免费试用、不用信用卡，试用转年付续费 $14.88/年，试用算首次购买、转付费后不能用首年优惠码；每 Namecheap 账号 Launch 试用限 5 次，.tk/.ml/.ga/.cf/.gq/.za.com 域名不参加。须自有域名配 MX；试用期每小时发信上限等细节为第三方口径。注册门未核实，未实际尝试，不要的记得试用结束前取消。花费 $0。

🔍 跟进中 · 来源：@xuzhenai 2026-12-20 帖 · [官网](https://www.namecheap.com/hosting/email/)

### SwifDoo PDF Pro 圣诞限免 6 个月 + 21 款软件

@dandinggamalan 合集帖；独立搜索核实 SwifDoo 官方圣诞页（swifdoo.com/campaign/2026-christmas）PDF Pro 6 个月免费、21 款合作 Windows 软件按日解锁，全部礼盒 2026-12-28 前可领。领法：装 Windows 版、免费账号登录后激活（帖子口径兑换码在官方页公开，未走帖内短链、未用码激活）；6 个月后回落免费版。注册门（临时邮箱能否注册）未核实，未实际尝试。花费 $0。

🔍 跟进中 · 到期：2026-12-28 · 来源：@dandinggamalan · [官网](https://www.swifdoo.com/campaign/2026-christmas)

### Steam《Vampire Party》限免永久入库

@NkaNkOMG 合集帖；独立搜索多家报道核实 poncle 新作 12-18 上架、Steam 限免永久入库，截止 2026-12-20 16:00 UTC（北京时间 12-21 00:00），原价 $1.99，仅 Windows，限免副本不掉交易卡、不可赠送。须本人 Steam 账号领取，未替领（发现时距截止约 1 小时）。花费 $0。

🔍 跟进中 · 到期：2026-12-21 · 来源：@NkaNkOMG

### Epic 圣诞限免《Graveyard Keeper》守墓人

日报帖称 Epic 假日每日限免接力，北京时间 2026-12-21 00:00–12-22 00:00 免费领《Graveyard Keeper》，领后永久入库；独立搜索报道印证为圣诞活动第五款、接替《1000xRESIST》（今晚 24:00 截止）。未动手领（须本人 Epic 账号登录）。花费 $0。

🔍 跟进中 · 到期：2026-12-22 · 来源：@yuanxiao9428 2026-12-20 日报帖

---

*数据来源：个人白嫖追踪板记录。*
