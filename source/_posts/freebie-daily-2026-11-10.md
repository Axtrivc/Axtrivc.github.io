---
title: 白嫖日报 · 2026年11月10日 星期二
date: 2026-11-10 08:00:00
tags:
  - 白嫖日报
  - 免费试用
categories:
  - 白嫖日报
---

> 🆓 免费薅羊毛日报 · 记录当天新发现的免费 VPS / GPU / AI 额度 / 域名 / 工具试用。部分条目尚未实际验证，领取前请自行核对是否需要绑卡或手机验证；免费规则随时可能变化，以官网为准。

今日新增 **12** 条。

## 免费GPU

### Kaggle 免费 GPU

Kaggle Team Bot 发来 Account Ban：自动审查抓到笔记本「Chroma1-HD-ComfyUI-无审核生图」违反社区规则/条款（性暗示或露骨内容 NSFW），内容取消发布 + 账号封禁，申诉后另有决定除外。Chroma 笔记本和 VoxCPM2 笔记本随账号一起没了，第 1 张已生成的图没下载下来；每周 30h GPU 额度作废。不要马上注册新号绕过，Kaggle 会关联封号。 最新：账号已解封（我登录验证通过）、违规内容已删、账号已清空为 0 内容，Kaggle API 已配好（kaggle.json + CLI 2.2.5，认证通过），后续 GPU 渲染可走 Kaggle。

✅ 已到手

### modelscope-gpu-guide（魔搭免费 GPU 部署脚本）

@mingzi206 1h 帖。GitHub mingzi206-gh/modelscope-gpu-guide 已核实存在，公开仓库、MIT 协议，建于 2026-11-10，2 stars。内容：用 ModelScope 免费 GPU（A10 24GB）部署 GGUF 模型并接回本地 Agent 的跨平台脚本，含独立聊天客户端、可选 Magpie 集成； 最新：基于 2026-11-09 实测部署 Gemma 4 31B ARA Heretic Q4_K_M，README 明确新整理脚本只做了本地验证、未重跑 GPU 全流程。免费下载、无注册、无绑卡。

🔍 跟进中 · 来源：@mingzi206 2026-11-10 帖 · [官网](https://github.com/mingzi206-gh/modelscope-gpu-guide)

## 云主机

### Uppcoder 免费容器

扫帖试：@gaoyy9 23:54 帖称“免费容器 4 核8G，还剩300 多个”。初步核实通过：官网定价页写明免费 Spark 档无时限、免绑卡。GitHub OAuth 失败：授权页按钮一直禁用（且按钮账号名 Eudoraja1 与页面账号 Axtrivc 不一致），点了 Cancel 未授权；改走 emailtick.com 临时邮箱注册成功，验证信约 6 分钟后到达，点链接验证通过，全程 $0、未绑卡、未手机验证、未走 Google 登录。 最新：NodeLoc 11-24 整理重申免费档（首个 Stack 免费、2G 内存/2G 硬盘、GitHub 注册免绑卡、常驻不休眠、支持 SSH 与外网二级域名），并明确条款严禁代理、VPN、隧道或挖矿（违规即封）——不能用来跑 xray 节点，只适合常规 Web/API/反代；

✅ 已到手

### Railway 免费 VM（ssh railway.new）

Railway 官网 free-vm 页已核实：2 vCPU/2GB，约1.4 秒开机，无需注册、无需绑卡，SSH key 即登录；预装 Claude Code、Codex、OpenCode、Cursor CLI、Grok、pi 等；60 分钟搭建窗口，24 小时内认领，过期机器连文件一起删；名额满时临时关门。我的 VM 上 ssh 直连被运行时代理重置，未实际开出机器，待从 box 或我自己电脑再试。

🔍 跟进中 · 来源：@Lovislexus · [官网](https://railway.com/free-vm)

## 免费主机

### free-hosting.org 免费虚拟主机

@gaoyy9 帖。官网称终身免费、免绑卡。临时邮箱注册成功、邮箱验证通过，$0。主机账号 alextest20261110.yzz.me 仪表盘 ACTIVE（1/3）；限额 5GB 磁盘、无限流量、5 万点击/月、3 万 inodes、1 MySQL(500MB)、1 FTP、1 邮箱、1 SSL、PHP 8.2；服务器185.27.134.148，iFastNet 后端。帖子说的“虚拟机”实为共享 cPanel 主机。当时子域名 DNS 未传播、测试页打不开、cPanel 未进。 最新：主站突然恢复（HTTPS 200），第二账号实测成功：临时邮箱注册、邮箱激活链接、reCAPTCHA 一轮选车，$0、免绑卡、免手机；主机账号 testhost1111.yzz.me（yzzme_43410528，IP ）ACTIVE，cPanel 已进：Plan hostn、5GB 磁盘、不限流量…

✅ 已到手

## 试用额度

### Agent Router 免费 GPT 中转站

走邀请链接注册得 $50 额度（=1 亿 Token），不走链接 $25；每天签到再得 $25；无充值入口 最新：初步核实：@ShuaiMaLong 11-10 日报 → t.me/xanllu/203539 → NodeLoc 原帖（asen，unlisted）。站名 Agent Router，域名 ps.air-outer.com，仅 GitHub OAuth 注册，无绑卡/无手机验证/无充值入口。

🔍 跟进中 · 来源：@ShuaiMaLong 2026-11-10 AI 羊毛日报 · [官网](https://ps.air-outer.com/register?aff=vXv1)

### GLaDOS 免费试用（机场节点）

帖子称新号 10G 流量 + 14 天体验，教育邮箱验证 200G，每日签到续杯；官网首页无定价/注册细节（登录墙后），绑卡与手机验证门槛未核实 最新：@gaoyy9 14:28 帖（未覆盖到）。帖子称台湾中华电信家宽节点、给 Claude/ChatGPT/Google 独立分流，新号 10G+14 天、教育邮箱 200G、签到续杯近似永久免费。

🔍 跟进中 · 来源：@gaoyy9 2026-11-10 帖 · [官网](https://glados.cloud)

## 其他

### 网易叭哥说 AI 语音输入法

网易有道 AI 语音输入 Agent，官方终身免费、无字数额度；Mac/Windows 客户端 最新：初步核实通过：网易有道 2026-09-08 推出（澎湃、91hym、PC 下载网等多源印证），官网 bug.youdao.com。官方口径终身免费、无付费订阅、无应用内购买、无字数额度；Mac/Windows 客户端，iOS 尚在 TestFlight、Android 已上应用宝；

🔍 跟进中 · 来源：@yyyole（沐阳）2026-11-10 帖 · [官网](https://bug.youdao.com)

### Magpie 本地 AI 网关

MIT 开源本地网关，macOS/Windows/Linux；本机 :3425，统一 60+ Agent 的模型配置 最新：初步核实通过：GitHub yetone/magpie 已核实存在，公开仓库、MIT 协议、约 33k stars（2026-11-10 实查）、创建 2026-09-23，官网 usemagpie.ai。

🔍 跟进中 · 来源：@mingzi206 2026-11-10 帖 · [官网](https://github.com/yetone/magpie)

### Scrapling 免费开源爬虫框架

BSD-3-Clause 开源 Python 爬虫框架，约 100K stars，v0.5.1；无注册、无绑卡、无手机验证 最新：@laobaishare 15:19 帖。初步核实通过：GitHub D4Vinci/Scrapling 已核实存在，BSD-3-Clause，约 100K stars，v0.5.1（2026-11-04 发布），免费下载、无注册、无绑卡、无手机验证。

✅ 已到手 · 来源：@laobaishare 2026-11-10 帖 · [官网](https://github.com/D4Vinci/Scrapling)

### AntiFox AI 自主渗透测试平台

AGPL-3.0 开源，多智能体自主渗透测试平台（二次开发自 ARTEX），Docker 一键部署，需 PostgreSQL + 自备 LLM API Key 最新：@mingzi206 约 16:21 帖。初步核实：GitHub AntiFox-AI/antifox 已核实存在，公开仓库、AGPL-3.0，创建 2026-10-09，233 stars、121 forks、6 个 release。免费下载、无注册、无绑卡、无手机验证。

🔍 跟进中 · 来源：@mingzi206 2026-11-10 帖 · [官网](https://github.com/AntiFox-AI/antifox)

### GestaltX 国行 iPhone 解 eSIM 限制

@gaoyy9 约 18:34 帖，称国行 iPhone 全程不用电脑、用 GestaltX 解除 eSIM 限制。初步核实：GitHub huamidev/GestaltX v1.0.4 发布页已核实存在（免费下载、无注册、无绑卡、无手机验证，ad-hoc 签名 IPA 侧载安装）；但 eSIM 解锁的说法在发布页正文里未见对应说明，只在帖子教程里，未独立验证。 最新：注意：这是 MobileGestalt 系统参数编辑工具，改的是手机系统能力标识，浏览器测不了，要我自己 iPhone 侧载才行，改错有搞坏系统功能的风险。未下载、未实测，等我决定是否要试。

🔍 跟进中 · 来源：@gaoyy9 2026-11-10 帖 · [官网](https://github.com/huamidev/GestaltX/releases/tag/v1.0.4)

---

*数据来源：个人白嫖追踪板记录。*
