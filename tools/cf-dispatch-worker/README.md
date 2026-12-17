# 日报调度 Worker

GitHub 的 `schedule` 高峰期常晚到 30–90 分钟，所以由 Cloudflare Cron Trigger 准点调用 `workflow_dispatch`。GitHub 里的旧定时表达式保留作兜底：生成器遇到同日期同一期已存在就跳过，不会重复发刊。

| 任务 | Worker cron（UTC） | 北京时间 | 调用的工作流 |
| --- | --- | --- | --- |
| 足球早报 | `20 22 * * *` | 次日 06:20 | `football-daily.yml`，`edition=morning` |
| 足球晚报 | `15 10 * * *` | 当日 18:15 | `football-daily.yml`，`edition=evening` |
| GitHub 日报 | `10 16 * * *` | 次日 00:10，汇总前一天 | `github-daily.yml` |

Worker 用 Cron 的计划触发时间（`scheduledTime`）推算北京刊期，即使执行晚了几秒也不会跨日。球队快照 `team-snapshot.yml` 只走 GitHub schedule（每 3 小时一次，晚一点无妨），不占 Worker 的触发器。

## 部署（一次性，约 5 分钟）

需要 Node.js 22.19 或更高。wrangler 版本钉在 `package.json`（4.175.0），用 `npm ci` 安装，不要用全局的 wrangler。

1. **建 GitHub 令牌**：GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token。
   - Repository access：Only select repositories → `Axtrivc/Axtrivc.github.io`
   - Permissions → Repository permissions → **Actions: Read and write**（其余保持 No access）
   - 有效期按需选，到期前回到第 4 步重写 secret 即可。
2. **确认工作流在 main 上**：`football-daily.yml` 与 `github-daily.yml` 都已推送到 `main`，且都带 `workflow_dispatch` 输入（`edition`、`date`）。
3. **安装并登录**（在仓库根目录执行）：
   ```sh
   cd tools/cf-dispatch-worker
   npm ci
   npx wrangler login          # 浏览器里授权目标 Cloudflare 账号
   npx wrangler whoami         # 确认账号正确
   npm run check               # 等于 wrangler deploy --dry-run，只打包不发布
   ```
4. **发布**：
   ```sh
   npm run deploy              # 等于 wrangler deploy
   ```
   输出里应列出三条 schedule：`20 22 * * *`、`15 10 * * *`、`10 16 * * *`。
   先发布、后写令牌：中间若碰上触发时间，Worker 只会报 `GH_TOKEN is missing`，不会发刊。
5. **写入令牌**（交互输入，不会进 shell 历史）：
   ```sh
   npx wrangler secret put GH_TOKEN
   ```
   secret 写入即生效，不需要再发布一次。
6. **核对**：
   - Cloudflare 控制台 → Workers & Pages → `axtrivc-daily-dispatch` → Settings → Triggers，三条 Cron 与上表一致。
   - 同一页面的 Cron Triggers 可以手动「Trigger」一次；或 `npm run tail` 看日志，成功时打印 `Dispatched football-daily.yml 2026-… morning`。
   - GitHub → Actions，确认出现一次由 `workflow_dispatch` 发起的运行。

`wrangler.toml` 设了 `workers_dev = false`、`preview_urls = false`：Worker 只有计划触发，没有公开网址。

## 维护

- **换令牌**：重复第 5 步，无需重新发布。
- **改时间**：同时改 `wrangler.toml` 的 `crons` 与 `worker.mjs` 里的 `switch` 分支，再 `npm run deploy`。
- **补刊**：GitHub Actions 手动运行 `Football Daily Update v2`，指定 `edition` 与北京日期 `date`。已有同一期会跳过。历史补刊需要当时的资讯快照，实时 RSS 无法重建过去的新闻版面。
- **升级 wrangler**：改 `package.json` 里的版本号后 `npm install`，提交新的 `package-lock.json`。

参考：[Cloudflare Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/) · [GitHub workflow dispatch](https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event)
