#!/usr/bin/env bash
set -euo pipefail

# 日报与 Pages 部署已串行。常规手动推送如果抢先更新 main，则保留双方提交再推。
for attempt in 1 2 3; do
  if git fetch --no-tags origin main && git merge --no-edit FETCH_HEAD && git push origin HEAD:refs/heads/main; then
    exit 0
  fi
  if git rev-parse --quiet --verify MERGE_HEAD >/dev/null; then
    echo '::error::日报与 main 修改了相同内容，重新运行以使用最新源码。'
    exit 1
  fi
  if [ "$attempt" != 3 ]; then
    sleep 5
  fi
done
echo '::error::日报推送三次均失败。'
exit 1
