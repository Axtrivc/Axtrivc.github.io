---
title: 白嫖日报 · 2026年12月3日 星期四
date: 2026-12-03 08:00:00
tags:
  - 白嫖日报
  - 免费试用
categories:
  - 白嫖日报
---

> 🆓 免费薅羊毛日报 · 记录当天新发现的免费 VPS / GPU / AI 额度 / 域名 / 工具试用。部分条目尚未实际验证，领取前请自行核对是否需要绑卡或手机验证；免费规则随时可能变化，以官网为准。

今日新增 **22** 条。

## 免费GPU

### Novita AI $100 Sandbox 额度

初步核实通过（赛博鸡蛋 11-20 期 + Novita 官方文档 docs.novita.ai/guides/sandbox-pricing，2026-11-19 仍有效）：新用户完成开户问卷得 $100 推广额度，90 天有效，无需绑卡；注册可用 Google/GitHub/Hugging Face/邮箱。注意：额度只用于 Agent Sandbox 的 CPU/RAM/存储，不买 GPU 分钟、不抵模型 API 调用；免费模型已归零（Apodex 1.1 Mini 已下架）。花费 $0。 最新：重试：路线未证实为用户本机 Chrome；Turnstile 两次点击均失败（第 1 次 Verifying 45 秒后静默重置，第 2 次明确 Verification failed），按两次上限停手，未建号，$0。

🔍 跟进中

### Daytona $200 免费算力

新增：Daytona 沙盒平台，新账号 $200 一次性免费算力、无需绑卡（官网定价页，多家第三方 10-11 月核对一致）；免费额度不能用于 GPU 沙盒，按秒计费、2vCPU/4GB 约 $0.1656/小时；Tier 1 邮箱验证（10 vCPU），有效期在钱包内显示、未核实。 最新：两次重试均被同一门拦下：①换 mail.tm 的 fldubai.com 临时邮箱注册，提交密码时同样 'Access blocked, please contact support'；

🔍 跟进中

### Supermicro JumpStart 免费 GPU 服务器试用

免费限时远程使用裸机 GPU 服务器（HGX B200/H200、MI350X 等），SSH/VNC/IPMI；需 Supermicro SSO 账号申请系统与时段，名额与审批视供应而定 最新：搜索发现（that.promo 免费 GPU 页当日核实 + 官网 supermicro.com/en/jumpstart 核实）：免费限时远程用裸机 GPU 服务器，SSH/VNC/IPMI，不提绑卡。

🔍 跟进中 · 来源：that.promo 免费 GPU 额度页 · [官网](https://www.supermicro.com/en/jumpstart)

## 云主机

### Orgo agent 注册 $2 云电脑额度

实测注册成功：POST /api/v1/agents 一次调用拿到账号，$2 起始额度，Medium Linux 云电脑（2 vCPU/8GB/40GB，$0.055/小时，约 36 小时）。但账号因繁忙被挂验证：开电脑前必须由我本人认领+手机验证，或加 $5 额度。 最新：认领链接 https://www.orgo.ai/claim/XXSV0fXDs09DIRLUtlUGOtnQ3ETXJgMm，认领码 RM5-6PU-WX2；账号 2026-12-06 11:27（北京时间）前不认领/不充值就过期，认领链接有效期到 12-10。

🔍 跟进中 · 到期：2026-12-06 · 来源：搜索（orgo.ai 官方博客实测文章） · [官网](https://www.orgo.ai)

### Sandbox as a Service $5 免费沙箱额度

仅初步核实，未注册。新账号 $5 运行额度，免绑卡，按秒计费（小规格约 $0.09/小时，约 56 小时），REST API + MCP，闲置不花钱。注册方式未核实，等下轮或我决定再试。

🔍 跟进中 · 来源：搜索（that.promo 免费 GPU 榜） · [官网](https://sandbox-as-a-service.com/)

### nodaroo 免费 VPS（AMD 9950X 2C/4G/50G）

我电脑 Chrome 实测：free.nodaroo.com 被 Cloudflare Turnstile 挡住，'Verify you are human' 共点 5 次（换环境前后），每次 'Verifying...' 约 15 秒后重置为全新挑战、Ray ID 更换，无错误提示、无拼图。注册页都没进去，VPS 没领到，$0。帖子称 AMD 9950X/2C/4G/50G、IPv6 免费、IPv4 需 2500 积分、数量有限，美国区 IPv6 据评论已没、阿姆斯特丹还有——均未核实。 最新：@fzc8848848 帖补充：实测洛杉矶节点 Ubuntu 24.04，ping 约 54ms，2 核 + 4G——洛杉矶节点有人跑通了，Turnstile 仍是门槛。

🔍 跟进中 · 来源：NodeSeek 帖 2026-12-03 03:21 · [官网](https://free.nodaroo.com/)

## 免费主机

### VPS Cloud Hostings 免费静态托管

Static 免费档：256MB/0.25 vCPU、每月 10GB 流量，免绑卡；静态站/单页应用 最新：搜索（quantumines.com 产品页，2026-12-01 核实）。仅纸面记录，未注册、未核实注册方式与免费档领取入口，未花钱。付费走预付钱包（卡或加密货币），免费档不用。等我决定是否要试。

🔍 跟进中 · 来源：搜索 quantumines.com（2026-12-01） · [官网](https://vpscloudhostings.com)

### 阿里云 8C32G 服务器免费领

我电脑 Chrome 时间线 @yedabinbinah 约 2 小时前帖（无链接，刷新后找不到了）：阿里云 8C32G 服务器免费领，限领 1 台；杭州出口 IP，免验卡，单次运行 8 小时，无操作会自动关机。卡点：需阿里云实名认证——按规矩不主动去实名，等我自己决定。活动真实性、领取入口、8 小时后能否续领均未核实（只有帖子说法）。$0。

🔍 跟进中 · 来源：@yedabinbinah

## 免费域名

### L53 .ggff.net 免费域名 2 年

用户点头后实际尝试：浏览器已到结账第 3 步，域名选好 liveterm2026.ggff.net（2 年），临时邮箱，卡在 Create account 表单要设密码那步；密码卡发到聊天后约 2 小时没人填，浏览器任务 13:33 左右超时结束，域名没注册成。13:44 我决定不要了，放弃。$0。

🔍 跟进中 · 到期：2026-12-03 · 来源：羊毛资讯 L53 黑五免费域名 · [官网](https://customer.l53.net/)

## 试用额度

### LinkModel 黑五 $1 免费额度

搜索发现（linkmodel.ai 黑五活动页，2026-11-23 至 12-02 23:59 PST，即北京时间 12-03 15:59 截止）。初步核实通过：新用户自动得 $1 免费 credits，无需绑卡、无需充值；另有 Discord 前 30 名各 $2、X 抽奖 10 人各 $5（12-02 截止报名、12-03 开奖）。 最新：实际尝试：网站正常打开，但首页、注册页、定价页均未出现 Black Friday / $1 / free credit 字样，优惠在站内已无展示；用 GitHub OAuth（Axtrivc）注册成功，未用 Google、未绑卡、未手机验证、未设密码；

🔍 跟进中

### Articul8 首批 1 万名 10 亿 Token 免费

搜索：perq.sh 2026-11-27 核实——前 10,000 名早期用户领 10 亿 Token，在 Bivia 页面领 API Key。未独立核实：名额是否还有、可用模型、有效期、要不要绑卡/实名均未知。未实际尝试。 最新：实际尝试：注册页无 GitHub 入口（仅 Apple/Google/邮箱），未用 Google；emailtick 临时邮箱 注册成功（OTP 验证码验证），未设密码、未手机验证。

🔍 跟进中 · 来源：perq.sh 免费额度对比（2026-11-27 核实）

### Inception Mercury 100M 免费 Tokens

搜索。初步核实：aicredits.tech 2026-11-03 核实，100M 免费 tokens，免绑卡。有效期与可调模型未核实，未实际尝试。 最新：实际尝试：platform.inceptionlabs.ai/auth/signup 重定向回登录页，顶部明示 'New sign-ups for the Inception API are closed. Existing accounts can still sign in.' 新用户注册已关闭…

🔍 跟进中

### NVIDIA 模型试用（build.nvidia.com）

搜索发现：wonderfulline.blogspot.com 2026-11-28《AI 本周免费资源整理》本周新增。初步核实通过：多数模型免费试用原型，每分钟最多 40 次请求，不按 token 计费；需注册 NVIDIA 开发者账号，免绑卡。超出试用上限后需改用合作伙伴端点或自行部署。 最新：实际尝试：官网核实 build.nvidia.com 免费推理，93 个模型中 37 个标 Free Endpoint（Nemotron Nano 9B VL、Llama 3.1 8B、Qwen3 235B 等）；

🔍 跟进中

### Jina AI 免费 tokens（自动生成 Key）

新 Key 自动带 10M 免费 tokens（一次性），免绑卡 最新：实际尝试：Jina 官网 Dashboard 页已核实 “Sign up for a free API key and get 10M free tokens (no credit card required)”；登录弹窗有 Google/GitHub/邮箱三种方式，未用 Google。

🔍 跟进中 · 来源：搜索

### Krea AI 免费档（每天 100 credits）

aifree.dev 当日核实：免费档每天 100 credits，免绑卡；免费档无商用许可（Basic 及以上才有），100 credits 在最好模型上每天只够几张图。AI 生图。 最新：实际尝试（我电脑 Chrome，Axtrivc profile，）：定价页 krea.ai/pricing 核实 Free $0/月、每天 100 compute units（每日重置）、No credit card required，含图像和视频模型、最多同时生成 5 个、2 个并行作业、Krea…

🔍 跟进中

### Lovable 免费档（每天 5 credits）

免费档每天 5 credits，免绑卡 最新：注册成功：GitHub OAuth（Axtrivc）一次通过，$0、未绑卡、未手机验证、未设密码、无 Turnstile，未用 Google 登录。定价页核实 Free $0/月、No credit card needed，每天 5 build credits（每月上限 30）、每月 20 Clou…

✅ 已到手 · 到期：2027-12-03 · 来源：2026-12-02 aifree.dev 免费榜核实

### AI Horde 免费 API（文本+生图，无需注册）

无需注册、无需绑卡、无需手机号；匿名 API key 0000000000，众包算力，排队按 kudos 优先级 最新：当日实测通过：heartbeat 正常（v6.0.3，queue 0），匿名 key 提交文本生成任务成功返回 job id 37c3eb3d-6d87-46dc-a631-1aabdbcdd357（kudos 0.0），未等取回生成结果；

✅ 已到手 · 来源：freellmapihub.com 免费 API 榜（2026-12-01） · [官网](https://aihorde.net)

### SiliconFlow 硅基流动 新号 ¥14 额度+免费模型

仅初步核实，未注册。新号送 ¥14 平台额度（约 2000 万 tokens），9B 及以下开源模型永久免费调用，GLM-Z1-9B-0414 输入输出免费；12 月 31 日前完成实名认证另得 ¥16 通用券（180 天有效）。卡点：注册要大陆手机号，免费模型要实名认证（传身份证件），需我本人用自己的手机号+证件操作，我这边停下不等。免绑卡。

🔍 跟进中 · 到期：2026-12-31 · 来源：搜索（baipiaoji / aiymao / hao.itis.chat） · [官网](https://siliconflow.cn/pricing)

### Infercom €5 免费 API 额度（SambaNova Cloud）

浏览器实测：cloud.infercom.ai 仪表盘写着 Signup to get €5 in free credits；点 Get Your API Key 进 auth.infercom.ai 注册页，无 GitHub OAuth，只有 Continue with Google（按铁律未用）+ 邮箱+密码表单（按规矩停在设密码前，未提交）。€5/90 天有效/免绑卡的说法（perq.sh 2026-12-02 核实）未进账核实。$0 未花。继续需我本人设密码注册，或授权 Google 登录。

🔍 跟进中 · 来源：perq.sh 免费额度榜（2026-12-02 核实） · [官网](https://cloud.infercom.ai/)

### Tabstack 10,000 免费额度（Mozilla 出品，免绑卡）

浏览器实测：官网首页与定价页均写明新账号 10,000 免费额度、No credit card required；注册页无 GitHub OAuth，只有 Continue with Google（按铁律未用）+ 邮箱注册。emailtick 临时邮箱 提交后收到验证邮件，点 Complete Registration 进到设置页，要求填 Organization Name（必填）+ Password（必填，8+字符含大小写数字特殊字符）+确认密码，按规矩停在设密码前，未建账号、未进控制台，控制台余额未核实。 最新：$0 未花，未要绑卡/手机号。继续需我本人设密码完成注册。

🔍 跟进中 · 来源：perq.sh 免费额度榜（2026-12-02 核实） · [官网](https://tabstack.ai/)

## 其他

### Levi 卧云 50 组大厂级 UI 设计 Skill（continuity-craft）

我电脑 Chrome 时间线 @Leviwoyun 帖：开源免费 Skill，50 组大厂级别 UI 设计（苹果液态玻璃、灵动岛、Linear 共享转场、博朗开关等），Claude Code、Cursor、Antigravity 都能装；在线实验室 https://woyun520.github.io/continuity-craft/，仓库 https://github.com/WoYun520/continuity-craft。 最新：与收藏里的 UI 设计 5.0（6 组光学交互，另一条帖子）不是同一帖、仓库不同，不重复。未实际尝试。$0。

🔍 跟进中 · 来源：@Leviwoyun · [官网](https://x.com/Leviwoyun/status/2128374796488790418)

### UI Taste：1,257 个真实 UI 案例的 Claude Code Skill

我电脑 Chrome 时间线 @Yarad_ai 帖（波斯语）：免费 Claude Code Skill，用 1,257 个真实 UI 设计案例做专业页面；按当前页面找最多 3 个相关案例，提取真实字体/颜色/字号，完成后在 1440px 桌面和 390px 移动端双尺寸检查；含 28 个定价页、15 个仪表盘，多为落地页；MIT 开源，图片版权属原公司、不可复用；搜索需 Python 3、页面检查需 Playwright。GitHub：https://github.com/rob1-alt/ui-taste。 最新：未实际尝试。$0。

🔍 跟进中 · 来源：@Yarad_ai · [官网](https://x.com/Yarad_ai/status/2128128540038082749)

---

*数据来源：个人白嫖追踪板记录。*
