---
title: 白嫖日报 · 2026年11月11日 星期三
date: 2026-11-11 08:00:00
tags:
  - 白嫖日报
  - 免费试用
categories:
  - 白嫖日报
---

> 🆓 免费薅羊毛日报 · 记录当天新发现的免费 VPS / GPU / AI 额度 / 域名 / 工具试用。部分条目尚未实际验证，领取前请自行核对是否需要绑卡或手机验证；免费规则随时可能变化，以官网为准。

今日新增 **8** 条。

## 免费GPU

### Qwen 家族无审查本地模型合集（Huihui/HauhauCS/DavidAU）

@mingzi206 约16:43 帖。初步核实通过：Hugging Face 上 Huihui、HauhauCS、DavidAU 的 Qwen 家族无审查/abliterated 模型真实存在且下载量高（如 Huihui-Qwen3.8-27B-abliterated-GGUF 约324 万下载），GGUF 格式，8GB 入门卡到24GB 工作站可跑；免费下载、无注册、无绑卡、无手机验证。未下载、未实测；与（Gemma 4 31B 无过滤版）同类不同家族。按既往规则：仅供成人虚构内容测试，不用真人、不碰未成年人。 最新：@mingzi206 约17:17 帖新增同家族 Qwen3-Coder-30B-A3B-abliterated（huihui-ai，HF 页面已核实存在，另有 ollama 版 huihui_ai/qwen3-coder-abliterated），帖称可本地写逆向脚本/PoC；

🔍 跟进中

## 云主机

### Grok Bot 云电脑试用

纯 CPU 云电脑（社区实测 8 核/16GB/128GB），MLH 活动送的 $8 试用 最新：@gaoyy9 约 12:49 帖提醒，Premium 套餐只挂 1 个采集任务，3 天就把一周额度干到 96%——周额度烧得很快，别挂重任务。

🔍 跟进中 · 到期：2026-12-11 · 来源：@gaoyy9 2026-11-16 约 12:49 帖

## 其他

### ntfy 开源推送服务

Apache-2.0 开源推送服务，35,467 stars；免费版 ntfy.sh 无需注册，一行 curl 就能把通知推到手机 App；可自托管 最新：@Aisiverto 约 10:44 帖介绍 ntfy（备份完成、证书快过期、磁盘快满时一行 curl 推送通知，手机 App 立刻收到）。初步核实通过：GitHub binwiederhier/ntfy 已核实存在，公开仓库、Apache-2.0（双授权 GPLv2）、35,467 stars、创…

🔍 跟进中 · 来源：@Aisiverto 2026-11-11 帖 · [官网](https://github.com/binwiederhier/ntfy)

### OpenMediaVault 免费开源 NAS 系统

GPL-3.0 开源 NAS 系统，无付费档；需自备硬件（旧电脑+硬盘或树莓派），最低 1GB 内存/4GB 系统盘 最新：@Aisiverto 约 14:15 帖介绍。初步核实通过：GPL-3.0 免费开源、无付费档、无注册、无绑卡、无手机验证；Debian 系 NAS 系统，网页管理，支持 SMB/NFS/FTP/rsync、软件 RAID；当前稳定版 8.x。帖子未给链接。

🔍 跟进中 · 来源：@Aisiverto 2026-11-11 帖 · [官网](https://www.openmediavault.org)

### Obscura 开源 Rust 无头浏览器

@mingzi206 约12:49 帖。初步核实通过：GitHub h4ckf0r0day/obscura 已核实存在，Apache-2.0，约3.2 万 stars；纯 Rust 无头浏览器，内置 V8、走 CDP 协议，可替代 Chromium 接 Puppeteer/Playwright，带反检测；免费下载、无注册、无绑卡、无手机验证。未下载、未实测：自托管使用，需本地下载预编译二进制或编译；托管版 Obscura Cloud 尚在等候名单。等我决定是否要试。

🔍 跟进中 · 来源：@mingzi206 2026-11-11 帖 · [官网](https://github.com/h4ckf0r0day/obscura)

### Kavita 免费开源阅读服务器

GPL-3.0 开源阅读服务器；12,100 stars，2020 年建仓，78 个 release；Docker 一个容器、默认 5000 端口；有在线 demo（demo.kavitareader.com） 最新：@Aisiverto 约 17:32 帖。初步核实通过：GitHub Kareadita/Kavita 已核实存在，公开仓库、GPL-3.0、12,100 stars；漫画（CBR/CBZ）、电子书（EPUB/PDF）、轻小说库，进度按用户记、换设备接着看，手机阅读器走 OPDS；

🔍 跟进中 · 来源：@Aisiverto 2026-11-11 帖 · [官网](https://github.com/Kareadita/Kavita)

### Cobalt 免费开源下载工具

AGPL-3.0 开源下载工具，约 46k stars；cobalt.tools 在线免注册，粘贴链接下载，支持 20+ 平台；可自托管 Docker 最新：@laobaishare 约 19:39 帖。初步核实通过：GitHub imputnet/cobalt 已核实存在，AGPL-3.0，约 46k stars、4k forks；

🔍 跟进中 · 来源：@laobaishare 2026-11-11 帖 · [官网](https://github.com/imputnet/cobalt)

### Kronos 免费开源 K 线基础模型

@laobaishare 约 22:35 帖。初步核实通过：GitHub shiyu-coder/Kronos 已核实存在，MIT 协议，约 46,900 stars（2026-11-05 核查）；清华团队，论文 arXiv 2508.02739，已被 AAAI 2026 接收；把 K 线（OHLCV）转成 token 做下一根预测，训练数据 45 家交易所、超 120 亿根 K 线； 最新：mini 4.1M / small 24.7M / base 102.3M 三档权重在 HF 公开，large 499.2M 未放出；Python 3.10+，pip 装依赖即可在自己笔记本上跑。免费下载、无注册、无绑卡、无手机验证。

🔍 跟进中 · 来源：@laobaishare 2026-11-11 帖

---

*数据来源：个人白嫖追踪板记录。*
