---
title: 白嫖日报 · 2026年11月17日 星期二
date: 2026-11-17 08:00:00
tags:
  - 白嫖日报
  - 免费试用
categories:
  - 白嫖日报
---

> 🆓 免费薅羊毛日报 · 记录当天新发现的免费 VPS / GPU / AI 额度 / 域名 / 工具试用。部分条目尚未实际验证，领取前请自行核对是否需要绑卡或手机验证；免费规则随时可能变化，以官网为准。

今日新增 **12** 条。

## 云主机

### AgentScope QwenPaw 免费试用空间

@gaoyy9 当日 12:03 帖，用 QwenPaw 免费试用空间（阿里云新加坡容器）搭新加坡 vmess 节点（自动装 Xray + Cloudflare 隧道）。初步核实通过：官网首页已核实“Beta is live — sign up for your free trial space”“Get 200 Credits on your first successful QwenPaw deployment”；注册页只要求邮箱+验证码+密码，无绑卡/手机/实名/阿里云账号字段； 最新：同一 12:03 帖的评论区有人质疑流量/时长限制以及该用法是否符合平台条款，官方条款未再核实；注册卡点不变，仍等我给闲置邮箱。

🔍 跟进中

## 免费域名

### DNSHE 免费二级域名 + Cloud Mail 自建域名邮箱

@mingzi206 约 19:23 帖：dnshe.com 免费二级域名 + 开源 Cloud Mail + Cloudflare 免费 Worker/D1/KV，半小时搭带独立后台的私人邮箱。初步核实通过：DNSHE（my.dnshe.com）为新加坡青年公益团队运营的免费域名+DNS 服务，GitHub dnshe/DNSHE-FreeDomains 约 23K stars，后缀 us.ci/cc.cd/de5.net/bot.cd 等，每账号 3 个免费域名、部分后缀 10 年有效，仅邮箱注册、无绑卡； 最新：@mingzi206 约 19:47 再发 DNSHE 后续帖（0 成本手搓无别名专属域名邮箱）：部分免费后缀无法接入 Cloudflare，实测「.ccwu.cc」可正常托管激活。注册成功后选后缀时优先试 .ccwu.cc。

🔍 跟进中

## 试用额度

### Cloudflare Workers 免费版

扫帖试过：官网定价页已核实（developers.cloudflare.com/workers/platform/pricing，2026-11-13 更新），原文 By default, users have access to the Workers Free plan，免费档每天 10 万次请求、每次 10ms CPU，与帖子一致，定价页本身不要求绑卡。 最新：赛博鸡蛋 2026-11-20 期核实 Workers AI 每日免费 10,000 Neurons（UTC 零点重置），属同一 Workers 免费档，免费版与付费版均含；注册仍卡在同一 Turnstile 验证，未重试，状态不变。

🔍 跟进中

### Muse Token 抽奖第五期（25人×100亿）

@ShuaiMaLong 新帖：抽 25 人、每人 100 亿 Muse Token；参与需关注+转发点赞+评论区留 Muse 邀请码，抽中按邀请码充值到账；开奖截止时间帖内未提。须我自己 X 号操作，助手代办不了。往期：第一期 5 人×300 亿、第三期 10 人×100 亿、第四期 20 人×100 亿（，约 2026-11-17 07:56 开奖）。

🔍 跟进中 · 来源：@ShuaiMaLong

### Gemini 网页版 + MCP 榨干（预告）

@Aisiverto 约 12:30 帖。Gemini 网页版已支持 MCP，配合定时任务可把网页版当 Codex/反重力用；作者说看留言热情后出教程。目前只是预告，暂无具体领取或操作方法，等教程出来再看。$0 花费。 最新：教程已出（@Aisiverto 约 12:54 帖《如何把 Gemini 网页版榨干》）：定时任务（每天定时读研报、邮件、新闻）+ MCP，把免费 Gemini 打造成全天候个人助理。仍是方法帖，无新领取入口，我已有 Gemini/AI Studio 可用，继续跟进。

🔍 跟进中

### Gemini API 免费额度整理

@Aisiverto 约 12:01 帖，Gemini API 免费额度大整理（信息帖，非新领取入口）。免费层可用：Gemini 4 Hydrogen、3.8 Flash、3.6 Flash、3.5 Flash-Lite、3.1 Flash-Lite、2.5 Flash、2.5 Pro、Embedding、Gemma 4；不可用：4 Carbon、4 Argon、3.1 Pro Preview、Nano Banana 出图系列。帖子提醒免费层内容会被拿去改进产品；太平洋时间零点（北京时间 16:00）刷新。 最新：@Aisiverto 约 12:54 同主题整理帖仍在时间线顶部，免费模型清单与 12:01 帖一致，无新增内容。

🔍 跟进中

## 其他

### zmxoo.xyz 免费节点订阅

免费公开节点订阅，无需注册、无需付费、无需绑卡 最新：扫帖试过：网站标题 Global Access - 免费 Clash/小火箭节点订阅，页面显示服务正常、长期维护、公益免费订阅。订阅链接已取到：Clash https://tian.zmxoo.xyz/subapi，Shadowrocket https://tian.zmxoo.xyz/linkap…

🔍 跟进中 · 来源：@gaoyy9 2026-11-17 帖 · [官网](https://zmxoo.xyz)

### 阿里 open-code-review（AI 代码审查 CLI）

@mingzi206 当日 10:47 帖。初步核实通过：GitHub alibaba/open-code-review 已核实真实存在，Apache-2.0 免费开源，约 52.9K stars；npm install -g @alibaba-group/open-code-review，全局命令 ocr；自动解析 Diff 逐行批注，拦截空指针、并发死锁、XSS、SQL 注入等；200 个真实 PR 基准 Token 消耗约 Claude Code 的 1/9。无注册、无绑卡、无手机验证。 最新：注意：需自备 OpenAI/Anthropic 兼容 API 才能跑审查（也支持本地 Ollama/vLLM），可接我已有的免费额度（如 Perch AI 免费 Starter）试。未在我电脑上安装试用，等我决定。$0 花费。

🔍 跟进中 · 来源：@mingzi206 2026-11-17 帖

### Heretic（免训练改造大模型）

AGPL-3.0 开源，GitHub p-e-w/heretic，约 40.8k stars 最新：@gaoyy9 约 10:50 帖。免训练改造本地大模型：可移除审查、抑制废话、减少谄媚，配置文件设定目标行为；支持 Ollama / llama.cpp / MLX / vLLM / SGLang / TGI / LM Studio 及云端 API 模型。

🔍 跟进中 · 来源：@gaoyy9 2026-11-17 约 10:50 帖 · [官网](https://github.com/p-e-w/heretic)

### TokenEconomizer（Claude Code/Codex 省 token 工具）

@mingzi206 约 13:33 帖，开源免费工具，号称 Claude Code 省 18.4% token、Codex 省 14.6% token。初步核实：开源免费，无注册、无绑卡、无手机验证，无需实际尝试注册。注意：用户目前不用 Claude Code（账号已停用）也不用 Codex，暂无可实测的场景，优先级低，先记着。$0 花费。

🔍 跟进中 · 来源：@mingzi206 2026-11-17 约 13:33 帖 · [官网](https://x.com/mingzi206/status/2122563310642196634)

### Cloudflare R2 免费额度

@Aisiverto 约 16:31 帖。初步核实通过：Cloudflare 官方定价页已核实（developers.cloudflare.com/r2/pricing/，2026-10-30 更新）——免费档每月 10 GB-month 标准存储、100 万次 A 类操作、1000 万次 B 类操作、出口流量免费；仅标准存储享免费档，低频访问（Infrequent Access）不享。注册只需邮箱、无绑卡。 最新：未实际尝试：需 Cloudflare 账号，注册要过 Turnstile；同一验证在 Cloudflare Workers 注册时两浏览器累计 5 次全部重置、到不了表单，门未变，不重试；等我在自己浏览器下过验证或改天再试。

🔍 跟进中 · 来源：@Aisiverto

### Every free uncensored AI model on the internet（103 款无审查模型聚合）

@mingzi206 约 15:54 帖。已核实站点真实存在：uncensored-ai-free.pages.dev，作者 qwinsi / uncensored-ai，免费收录 103 款无审查开源模型，可按显卡/Mac 显存和用途筛选、附 UGI 排行榜跑分，每个模型给 Ollama 一键运行命令（如 ollama run hf.co/...），本地离线运行，成本 $0。无需注册、无绑卡、无手机验证。纯目录站，无需实际尝试；与板上 id 21/43 同类。

🔍 跟进中 · 来源：@mingzi206 2026-11-17 15:54 帖 · [官网](https://uncensored-ai-free.pages.dev/)

---

*数据来源：个人白嫖追踪板记录。*
