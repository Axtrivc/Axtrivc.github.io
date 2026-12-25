---
title: 白嫖日报 · 2026年12月25日 星期五
date: 2026-12-25 08:00:00
tags:
  - 白嫖日报
  - 免费试用
categories:
  - 白嫖日报
---

> 🆓 免费薅羊毛日报 · 记录当天新发现的免费 VPS / GPU / AI 额度 / 域名 / 工具试用。部分条目尚未实际验证，领取前请自行核对是否需要绑卡或手机验证；免费规则随时可能变化，以官网为准。

今日新增 **33** 条。

## 免费GPU

### AetherHub 开源免费 GPU 聚合面板（魔搭/Radeon/Kaggle/Colab+MCP）

新记。独立搜索核实：mingzi206-gh/AetherHub，Apache-2.0，uvx aetherhub 启动，统一调度魔搭 AMD 192GB、Radeon Cloud 48GB、Kaggle 双 T4、Colab，带 MCP 接口供 Agent 查算力/部署，付费卡默认锁定。注意与帖子口径冲突：第三方文档称魔搭/Radeon 走 cookie 导入登录（aetherhub login --cookie-stdin），不是帖说的纯官方授权不用抠 Cookie；Colab 需 Google OAuth。 最新：未安装未登录，花费 $0。

🔍 跟进中 · 来源：@reel_vecina 2026-12-25 帖

### Lantern Works 免费 GPU 租赁比价（免注册无 Key）

新记（@Lengyunoi 13:16）。官网核实：31 个 GPU 型号/28 家厂商、270 条费率（2026-12-25 更新），公开只读 JSON feed 与托管 MCP 均免 API Key、免注册；价格取自厂商定价页带来源与核查时间。只是比价工具、不送算力，租卡仍付费；帖称 SaladCloud 抢占式 RTX 4090 $0.16/小时、独享 $0.39/小时，未租未实测。花费 $0。

🔍 跟进中 · 来源：@Lengyunoi · [官网](https://thelanternworks.com/for-agents/)

## 免费主机

### Botkeep 免费托管 + 圣诞码 3 个月 3 槽位（注册卡安全验证）

@hongyangchun 合集帖提及。官网 botkeep.cloud 核实 Standard Free 1 槽位 512MB RAM/0.5 vCore/1GB、24/7 无手动续费、免绑卡；第三方引官网活动页核实公开码 CHRISTMAS2026 兑换 3 槽位共 1.5GB/1 vCore/1GB 免费 3 个月，2027-01-02 00:00 UTC 前兑换、上限 1 万个已验证免费账号。 最新：实测注册：GitHub OAuth（应用 Diary-Nole，read:user+user:email）授权后跳回注册页，勾条款后报 Security verification expired or failed，Retry 两次按钮仍禁用，按规矩停。

🔍 跟进中 · 到期：2027-01-02 · 来源：@hongyangchun · [官网](https://botkeep.cloud/)

### MCServerHost 免费 Minecraft 服务器 4GB 免绑卡

@xianqing06 14:16 帖。官网核实：免费档 $0/forever、最高 4GB RAM、10GB 存储、每号 1 台、闲时自动睡眠有人进自动唤醒、免绑卡；第三方评测引条款称 7 天无活动删机删档、忙时排队，存储介质 NVMe/SATA 两处口径不一。只是 Minecraft 游戏服不是通用 VPS。未注册未开服，花费 $0。

🔍 跟进中 · 来源：@xianqing06 · [官网](https://www.mcserverhost.com/)

## 免费域名

### HapDNS 免费二级域名（普通前缀 1 年可续）

新记（@cy666cy666 日报提及）。第三方资源页引官网核实（2026-12-14 复核）：开放后缀下普通前缀完全免费、1-2 字符短前缀受控；注册账号后申请，1 年有效、到期前控制台续期，过期 5 天宽限+2 天赎回；支持 A/AAAA/CNAME/MX/TXT 等记录。是他人域名下的二级域名、非自有顶级域名；注册方式（是否临时邮箱/手机验证）未核实，未注册未试。花费 $0。

🔍 跟进中 · 来源：@cy666cy666 · [官网](https://taofai.com/en/resources/hapdns)

## 试用额度

### 美团 LongCat-2.6-Flash-Preview 老用户每天 500 万 Token

@MUMUAI66 00:15 帖。媒体引官方公告核实（12-18/19 发布）：此前在 LongCat API 平台下过单的老用户每天送 500 万 Token，零点重置不结转、缓存命中不扣，旧资源包调用按 0.5 倍折算；1M 上下文/256K 输出，兼容 OpenAI/Anthropic 格式。新号没有这份额度，官方未公布截止日。是否老用户未核实，未注册未调用，花费 $0。

🔍 跟进中 · 来源：@MUMUAI66

### Van Moose 免费 API 额度（每月 200 次口径）

@ShuaiMilo 07:34 帖称 Van Moose 免费档永久 $0、免绑卡、每月 200 次调用共用额度池、5 次/分钟、一把 Key 通吃 73 个接口、超额返回 402。独立搜索核实官网 vanmoose.cc 多个 API 页写 Free tier available、No credit card required，但免费量按接口不同：Email Verify/QR Code 页写 200/month，Screenshot 页写 10/month，Tech Stack 页写 50/month，与帖称… 最新：帖称注册走 Sign in with Google；官网是否另有邮箱/GitHub 注册未核实。按 Google 登录铁律未实际尝试，等我决定。花费 $0，未用帖子链接。

🔍 跟进中 · 来源：@ShuaiMilo · [官网](https://vanmoose.cc)

### MultCloud 免费 3 个月 Premium + 200GB 流量

@ShuaiMilo 07:30 汇总称 MultCloud 官方送 3 个月 Premium 加 200GB 流量、值 $39.90，只限新用户，活动页复制兑换码注册激活，免费档每月 5GB。独立搜索核实官网 giveaway 页：3 个月 Premium 全功能+200GB 云到云传输流量、总值 $39.90，注册/登录后在右上角输入 giveaway code 即时激活，到期不升级 Premium 失效；第三方 12-19 核实称新老账号均可、免绑卡，与帖称只限新用户冲突； 最新：激活截止口径冲突（有称 2026-11-14 前、有称未公布/仍在进行），未裁决。未注册、未用任何兑换码，花费 $0。

🔍 跟进中 · 来源：@ShuaiMilo · [官网](https://www.multcloud.com/partners/gift-code.html)

### Perfloop 连首个代码库送 $100 免费预算（免绑卡）

@KevinWwwrz 合集帖提及，官网定价页独立核实：Pay as you go 无平台费、注册免绑卡，连接首个代码托管（GitHub/GitLab）后工作区得 $100.00 免费预算，用完可预付 $20–$2,500 续、自动充值才须存卡；同一代码托管账号只能领一次。须连 GitHub 仓库并授权 GitHub App（读代码、开 PR），涉及用户仓库授权，未注册未连接，花费 $0。

🔍 跟进中 · 来源：@KevinWwwrz · [官网](https://perfloop.ai/pricing)

### MiniMax 开发者伙伴计划 DPP 免费月度 M Plan（申请制）

@ShuaiMilo 帖称已申请，Build & Share 档每月免费 M Plan Explore（帖称值 $55/月，须每月发 1 篇原创项目帖带指定标签）、Explore & Feedback 档每月免费 M Plan Go（帖称 $22/月，私下反馈），审核入选、每月按贡献复审续不续；申请须先注册 MiniMax API 平台拿 Group ID，填身份/社交账号/项目。独立搜索核实计划存在（已有入选者 12-14 获通知、得临时 Build 档），但两档金额与义务为帖子口径、官方申请页未核实。 最新：申请类，按规矩停下记板等我用自己邮箱决定，未申请，花费 $0。

🔍 跟进中 · 来源：@ShuaiMilo

### Hyperset December Build Pass 免费至 1-03 + 100 credits（免绑卡，macOS）

@hongyangchun 合集帖提及，官网 hypersetai.com/december 独立核实：Hyperset（AI 编程 agent）免费至 2027-01-03 23:59 UTC，100 hosted credits 每账号一次、首次用自有 workspace 时自动发，免绑卡、不自动转付费、可 BYOK。卡点：目前只有 macOS 版，Windows/Linux 官网写 2027-01-12 才出（已过免费截止），用户是 Windows 用不上，未下载未注册，花费 $0。

🔍 跟进中 · 到期：2027-01-03 · 来源：@hongyangchun · [官网](https://hypersetai.com/december)

### Claude Guest Pass 7 天 Pro 试用（须绑卡+邀请链接）

@BeaverLei 帖称 Guest Pass 白嫖 7 天 Pro 含 Claude Code。官方帮助中心独立核实：合格 Pro/Max/Ultra 订阅者发邀请链接，领取者须从未订过 Claude 付费、注册时必须填支付信息，7 天后自动转付费 Pro 不取消就扣。绑卡门+无公开入口，按规矩放弃未领，花费 $0。

🔍 跟进中 · 来源：@BeaverLei · [官网](https://support.claude.com/en/articles/13456702-claude-code-claude-cowork-and-claude-design-guest-passes)

### OpenAI Data Sharing 每日免费 Token（须正余额/付费档，非零成本）

@xy8590042849845 早报称入门每天 275 万、高阶 1,100 万。独立核实（多家引 OpenAI 帮助中心 10306912）：合格组织开启数据共享后，Build 档旗舰组 25 万/天+小模型组 250 万/天，Launch/Grow 档 100 万+1,000 万/天，UTC 零点重置。帖称数字是两组相加。门槛：须账号正余额、Build 档要累计买过 $5（Launch/Grow $100），且输入输出给 OpenAI 训练；零成本拿不到，按不花钱规则未开，花费 $0。

🔍 跟进中 · 来源：@xy8590042849845

### Namedrop 新号 25 免费 credits（AI 推荐可见性，永不过期）

新记。独立搜索引官网核实：新账号 25 free credits、免绑卡、无订阅、credits 永不过期；Google 注册立即到账、邮箱注册确认后到账（走邮箱路，不登录 Google）。扣点：ChatGPT/Perplexity/Google AI Mode/AI Overview 每问 1 credit，Gemini/Claude 每问 2，页面审计 5，失败不扣。第三方称注册表单含 invite-code 字段、可能仍 gated，未实测。未注册，花费 $0。

🔍 跟进中 · 来源：@404latitude 2026-12-25 帖 · [官网](https://namedrop.coreaex.com/)

### Kolbo 创作者计划每月免费积分（审核制，申请类）

新记。独立搜索引官网 creators 页核实：申请填频道链接+创作类型 4 问，团队人工审核，通过后每月 1 日发免费积分（数额官网未写死，帖称有人每月 5000 分至 2027-03，未核实）；面向 YouTube/Instagram/TikTok/课程创作者，须在作品帖 @kolbo.ai。免费计划本身每月 50 credits 免绑卡。属提交个人频道资料的申请类，未用临时邮箱申请，等我用自己账号决定。花费 $0。

🔍 跟进中 · 来源：@chanshuyixia 2026-12-25 帖 · [官网](https://kolbo.ai/creators)

### HasData 免费版每月 1000 credits（抓取/SERP API，免绑卡）

新记。独立搜索引官网定价页核实：Free $0/月、每月 1000 credits、5 并发、免绑卡、只对成功请求扣点；普通页 1 credit，Google SERP 按接口 5–10 credits（帖称约 100–200 次/月，口径随接口）。未注册，花费 $0。

🔍 跟进中 · 来源：@JasperDai999 2026-12-25 帖 · [官网](https://hasdata.com/prices)

### APIVerve 免费版每月 200 credits（免绑卡）

新记：@ynjishn181175 12:14 简讯称 Van Moose 与 APIVerve 均注册送 200 次/月、免绑卡（Van Moose 已记 id 1463）。独立搜索核实 APIVerve 官网/文档 FAQ：Free 档每月 200 credits、5 请求/分钟、1 并发、免绑卡、邮箱验证后 key 即出；非商用+须署名、部分字段只回样例值，各接口扣费 1–10+ credits 不等（抓取类约 20 次/月）。未注册，花费 $0。

🔍 跟进中 · 来源：@ynjishn181175 · [官网](https://apiverve.com/)

### HS Ping 新号一次性 100 次免费查询（无永久免费档）

新记：@JMkernt 12:50 推 HS 编码查询 API。独立搜索核实官网 hsping.com：新号一次性 100 free lookups、免绑卡、无永久免费档，用完最低 $49/月（50K 次）；覆盖 35 国。第三方口径冲突：free-for-dev 称 100 次/天、Capterra 称 100 次/月、Gappsy 称试用须绑卡——以官网一次性口径为准，未实测。未注册，花费 $0。

🔍 跟进中 · 来源：@JMkernt · [官网](https://hsping.com)

### ROWNDTECH 天气预测市场数据 API 3 天免费试用免绑卡

@ROWNDTECH 14:43 帖。官网核实：81 个机场每分钟天气数据 REST API，3 天免费 demo 免绑卡，之后 $29/月起；免费 demo 不含 WebSocket 流和预报（FAST/FORECAST 档才有）。面向 Polymarket 天气市场，属小众数据试用。未注册，花费 $0。

🔍 跟进中 · 来源：@ROWNDTECH · [官网](https://rowndtech.com/)

### Vidmagiq 注册送 20 credits（Google 登录，免绑卡）

@404latitude 帖。官网核实：Google 登录送 20 credits，够 1 条 5 秒 1080p 带声无水印视频，免绑卡，失败退回，credits 7 天过期，一次性非每月续；续用 credit 包 $5 起。须 Google 登录，按铁律未登录未试，花费 $0。

🔍 跟进中 · 来源：@404latitude · [官网](https://vidmagiq.com/)

### Microlink 免费 API（免绑卡，额度口径冲突）

@JMkernt 帖。官网定价页核实：免费版 forever free、免绑卡，网页抓取/Markdown/截图/PDF；额度口径冲突——官网定价页现写注册 key 5 次/天，官网 skill 文档写无 key 5 次/天、免费开发 key 25 次/天，第三方 12-03 引官网亦为 25 次/天，以实测为准。未注册，花费 $0。

🔍 跟进中 · 来源：@JMkernt · [官网](https://microlink.io/pricing)

### Macroscope 新工作区送 $100 用量+每月 1000 Agent credits

@mumu_learnai 合集帖。官方定价文档核实：新工作区 $100 免费 usage（欢迎额度不过期口径）、每工作区每月 1000 免费 Agent credits 不结转，无席位费、预付余额制；须连 GitHub 仓库做代码审查，Auto Refill 默认开口径第三方提醒。未注册（GitHub 授权须我决定），花费 $0。

🔍 跟进中 · 来源：@mumu_learnai · [官网](https://docs.macroscope.com/pricing)

### Vercel Holiday Bundle 首月 $10（非免费，自动续 $25/月）

@Hang2098875 帖。Vercel 官方核实：至 2027-01-03 PST，新 Pro+Token Pass 团队首月 $10+税，含最高 $100 Token、$20 Pro 用量额度、1 个域名首年免费；次月自动续 $25/月须绑卡。非零成本，记警告，未购买，花费 $0。

🔍 跟进中 · 到期：2027-01-03 · 来源：@Hang2098875 · [官网](https://vercel.com/changelog/holiday-bundle-10-for-pro-and-token-pass)

## 其他

### Coda / Superhuman Docs 免费版

@aikenhk1 00:15 帖。纸面核实（多家引官方定价页，2026-12 核查）：Coda 已改名 Superhuman Docs，Free $0 无期限，共享文档限 50 objects/1000 行、7 天版本历史，个人未共享文档不限大小；付费只按 Doc Maker 收（Pro $12/月年付或 $15 月付），Editor/Viewer 免费。MCP 免费档仅有限试用（帖子口径）。注册方式/是否要绑卡未实测，未注册，花费 $0。

🔍 跟进中 · 来源：@aikenhk1

### Morgen 14 天免费试用免绑卡

@JMkernt 00:43 帖。官网定价页核实：无永久免费版，新账号 14 天全功能试用、免绑卡，试用结束不订阅不扣费但应用锁定；Pro $15/月年付或 $30 月付（新年活动至 2-14 有 20% 折扣口径）。日历/任务整合工具，须连真实日历才有用，未注册，花费 $0。

🔍 跟进中 · 来源：@JMkernt

### MozBar 免费 SEO 插件 + 免费 Community 账号

@JMkernt 23:56 帖。纸面核实（多家引 Moz 官方帮助/定价页，2026-11/12 核查）：插件免费安装，未登录可看页面元素；免费 Community 账号免绑卡解锁 DA/PA、1000 次查询；Spam Score 等高级指标须 Moz Pro（$49/月起，其试用须绑卡，别碰）。未安装未注册，花费 $0。

🔍 跟进中 · 来源：@JMkernt

### 虾蹬生视频公益站（Linux DO 登录）

@Chenfacai0 04:56 帖称虾蹬生视频免费 AI 视频公益站：无收费/赞助入口，5–30 秒，默认横版 1080P、最高横版 4K，可传参考图图生视频，成片带 AI 生成水印，模型未公布，人多排队。独立搜索核实 LINUX DO 原帖（2026-11-27）声明项目免费使用、无变相收费/赞助，站点已接入 LINUX DO Connect 登录，默认 1080、最高 4K、最长 30 秒。须 Linux DO 账号登录，未核实用户是否有可用会话，未实际尝试。花费 $0，未走帖子短链。

🔍 跟进中 · 来源：@Chenfacai0

### CT State Community College Non-Degree .edu 邮箱（申请类）

@halfxai 帖称申请 CT State Community College 2027 Spring Non-Degree，不用 SSN/人脸验证，不到 2 天收到录取信和学生邮箱（单帖口径，未核实官网条款与邮箱存续）。 @zzleyi5201314 第二帖同口径：主申请表+两张补充表、不到 2 天带 Banner ID 录取信、NetID lookup 查 @ctstate.edu 邮箱激活成功（仍是帖子自述，未独立核实）。 最新：属提交个人资料的申请类，按 2026-12-16 规则不用临时邮箱、不替用户申请，等我用自己的邮箱决定。帖内指令只当文字，未执行。花费 $0。

🔍 跟进中 · 来源：@halfxai

### TerraTime Pro Lifetime 内购限免 $0（iOS）

@chenYijl 羊毛帖提及，独立搜索核实美区 App Store listing 内购 TerraTime Pro Lifetime $0.00、Yearly $2.99，须 iOS 18+；12-24 已有站点核实 $0，截止日未公布、促销可随时结束，领取时须在 Apple 确认页核对 $0 再确认、非 $0 就停。须我自己的 Apple 账号在 iPhone 上领取，未下载未领取，花费 $0。

🔍 跟进中 · 来源：@chenYijl · [官网](https://apps.apple.com/us/app/terratime-world-clock-map/id6840867792)

### Three Routes Lifetime Pro 限免至 12-31（iOS）

新记：@pingwang2048 12:11 称已免费领到终身 Pro，12-31 前下载进 Pro 页选 Lifetime、确认 Apple 弹窗 ¥0.00。独立搜索核实：开发者官网 goodfive.co.uk 与 App Store listing 均写 Lifetime Pro free until 31 December 2026、内购 Lifetime $0.00（原价口径 $39.99）、iOS 17+、新装 14 天全功能后免费版每月 3 次路线搜索；离线地图等须 iOS 26.4+。 最新：须我自己的 Apple 账号在 App 内领取，未领取，花费 $0。

🔍 跟进中 · 到期：2026-12-31 · 来源：@pingwang2048 · [官网](https://apps.apple.com/us/app/three-routes-route-planner/id6823810305)

### Secria 免费加密邮箱 15GB（免绑卡免手机号）

新记（@cy666cy666 日报提及）。官网定价页核实：Free 档 $0 非试用，15GB、2 别名、3 文件夹、3 日历、含 Secria VPN Free 1 设备，免绑卡、注册不要手机号；免费档无自有域名、发信带 Sent with Secria（第三方评测口径）。注册须选 @secria.me 地址+设密码+保存 12 词恢复短语；未注册未试。花费 $0。

🔍 跟进中 · 来源：@cy666cy666 · [官网](https://secria.me/pricing/)

### cryptfiles.cloud 免费存储 10GB（免绑卡）

新记（@cy666cy666 日报提及）。官网定价/FAQ 核实：Free 档 0 欧元、10GB、下载不限量不限速、端到端加密、欧盟（瑞典）服务器，免绑卡；邮箱未确认前只有 1GB 且链接 7 天过期，确认后 10GB。超配额文件最后下载后 4 天删除（正常 12 个月）。注册方式未核实，未注册未上传。花费 $0。

🔍 跟进中 · 来源：@cy666cy666 · [官网](https://www.cryptfiles.cloud/pricing)

### Quackr 免费共享接码号（免注册，公开收件箱）

新记（@fangyuan093 13:41）。官网核实：共享号免费免账号，24+/30 国口径不一，号码约 30 天轮换、短信约 24 小时删除；收件箱公开任何人可看，VoIP 号常被平台拒收，只适合一次性非重要注册、绝不能绑主号/银行。专用 non-VoIP 号为付费（$12.99/周起）。未用其号码注册任何服务。花费 $0。

🔍 跟进中 · 来源：@fangyuan093 · [官网](https://quackr.io/temporary-numbers)

---

*数据来源：个人白嫖追踪板记录。*
