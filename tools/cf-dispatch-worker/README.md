# 日报调度 Worker

| 任务 | UTC | 北京时间 |
| --- | --- | --- |
| 足球早报 | 22:20 | 次日 06:20 |
| 足球晚报 | 10:15 | 当日 18:15 |
| GitHub 日报 | 16:10 | 次日 00:10，汇总前一天 |

1. 在 GitHub 创建 fine-grained PAT，仓库只选 `Axtrivc/Axtrivc.github.io`，赋予 `Actions: Read and write`。
2. 确认两份工作流已推送到 `main`，进入 `tools/cf-dispatch-worker/`。
3. 登录目标 Cloudflare 账号，把 PAT 通过交互提示写进 Worker 的 secret。

```sh
npx wrangler login
npx wrangler secret put GH_TOKEN
npx wrangler deploy
```

发布后在 Worker 的 Cron Triggers 核对上表，并在 GitHub Actions 检查 `workflow_dispatch` 运行。Worker 以计划触发时间确定刊期。GitHub 的旧定时表达式保留，排队后仍按运行创建时间回推至最近计划刊期。

可在 GitHub Actions 手动指定 `edition` 和北京日期 `date`。脚本遇到已有同一期会跳过。历史补刊需要当时的资讯快照，实时 RSS 无法重建过去的新闻版面。

[Cloudflare Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/) · [GitHub workflow dispatch](https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event)
