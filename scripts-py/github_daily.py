#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
GitHub 日报生成器
=================
把指定日期(北京时间)自己在 GitHub 上所有仓库的提交,汇总成一篇中文日报文章,
写入 source/_posts/github-daily-YYYY-MM-DD.md。

用法:
    python scripts-py/github_daily.py [YYYY-MM-DD]
    不传日期时默认"昨天"(北京时间)——工作流在北京 0 点跑,正好总结刚过去的一天。

数据源: GitHub Search Commits API + 近期 PushEvent 活跃分支补查，代码内按北京
日期精确过滤并按仓库+完整 SHA 去重。Token 优先级为 GH_ACTIVITY_TOKEN(PAT) >
GH_TOKEN(本地兼容) > GITHUB_TOKEN；PAT 才能覆盖其有权限的私有仓库。
"""

import json
import os
import re
import socket
import sys
import tempfile
import time
import urllib.request
import urllib.error
import urllib.parse
from datetime import datetime, timedelta, timezone, date
from pathlib import Path

POSTS_DIR = os.environ.get("POSTS_DIR", str(Path(__file__).resolve().parent.parent / "source" / "_posts"))
GITHUB_USER = os.environ.get("GITHUB_USER", "Axtrivc")
BEIJING = timezone(timedelta(hours=8))
GITHUB_API_ORIGIN = "https://api.github.com"

TYPE_LABELS = {
    "feat": "新功能",
    "fix": "修复",
    "docs": "文档",
    "style": "样式",
    "refactor": "重构",
    "perf": "性能",
    "test": "测试",
    "build": "构建",
    "ci": "CI",
    "chore": "杂项",
    "other": "其他",
}
# 日报、球队和 freebie 等自动任务的提交，即使挂在本人账号下也不算当天的人工提交。
AUTOMATED_MESSAGE = re.compile(
    r"^(?:feat\(freebie\)|chore\((?:football|github|freebie|daily)\))"
    r"|白嫖日报|自动更新|\[skip ci\]|^Merge (?:branch|pull request|remote-tracking)",
    re.IGNORECASE,
)
TYPE_ORDER = ["feat", "fix", "perf", "refactor", "style", "docs", "test", "build", "ci", "chore", "other"]

WEEKDAYS = "一二三四五六日"


def beijing_day_bounds(target: date):
    """北京自然日对应的 UTC 半开区间 [start, end)。"""
    start_utc = datetime.combine(target - timedelta(days=1), datetime.min.time(), tzinfo=timezone.utc).replace(hour=16)
    end_utc = datetime.combine(target, datetime.min.time(), tzinfo=timezone.utc).replace(hour=16)
    return start_utc, end_utc


def github_auth_headers():
    """PAT 优先于 workflow token；日志只返回变量名，绝不返回凭据值。"""
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "github-daily-bot",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    for name in ("GH_ACTIVITY_TOKEN", "GH_TOKEN", "GITHUB_TOKEN"):
        token = os.environ.get(name)
        if token:
            headers["Authorization"] = f"Bearer {token}"
            return headers, name
    return headers, "无（仅公开数据）"


def validate_github_api_url(url: str):
    """只允许 GitHub API 的 HTTP(S) URL，拒绝凭据、localhost 与非 API 主机。"""
    parsed = urllib.parse.urlparse(url)
    host = (parsed.hostname or "").lower().rstrip(".")
    if parsed.scheme not in ("http", "https") or host != "api.github.com":
        raise ValueError(f"拒绝非 GitHub API 请求地址: {parsed.scheme}://{host or '<empty>'}")
    if parsed.username or parsed.password:
        raise ValueError("GitHub API URL 不得内嵌凭据")


def github_api_get(url: str, headers: dict, optional: bool = False):
    """GitHub API GET，带 ≤3 次重试；optional 分支失效时仅告警并跳过。"""
    validate_github_api_url(url)
    for attempt in range(1, 4):
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=30) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", "replace")[:300]
            if optional and e.code in (404, 409, 422):
                print(f"⚠️ 活跃分支已失效或不可读(HTTP {e.code})，跳过该分支", file=sys.stderr)
                return None
            if e.code >= 500 and attempt < 3:
                print(f"GitHub API HTTP {e.code},第 {attempt} 次失败,重试中…", file=sys.stderr)
                time.sleep(2 * attempt)
                continue
            print(f"GitHub API 请求失败(已尝试 {attempt} 次): HTTP {e.code} {body}", file=sys.stderr)
            sys.exit(1)
        except (urllib.error.URLError, socket.timeout) as e:
            if attempt < 3:
                print(f"GitHub API 网络错误({e}),第 {attempt} 次失败,重试中…", file=sys.stderr)
                time.sleep(2 * attempt)
                continue
            print(f"GitHub API 请求失败(已尝试 {attempt} 次): {e}", file=sys.stderr)
            sys.exit(1)


def is_actions_bot_commit(item: dict) -> bool:
    """作者或提交者是任意 [bot] 账号（github-actions、dependabot 等）。"""
    commit = item.get("commit") or {}
    identities = []
    for holder in (item.get("author"), item.get("committer"),
                   commit.get("author"), commit.get("committer")):
        if isinstance(holder, dict):
            identities.extend(str(holder.get(key) or "").lower() for key in ("login", "name", "type"))
    return any(identity.endswith("[bot]") or identity == "bot" for identity in identities)


def is_automated_message(message: str) -> bool:
    return AUTOMATED_MESSAGE.search((message or "").strip()) is not None


def normalize_commit(item: dict, target: date, repo_full_name: str = None):
    """统一 Search/分支 commits 响应，按北京日期过滤并剔除自动提交。"""
    if is_actions_bot_commit(item):
        return None
    c = item.get("commit") or {}
    committer = c.get("committer") or {}
    raw_date = committer.get("date")
    sha = str(item.get("sha") or "")
    if not raw_date or not sha:
        return None
    try:
        dt = datetime.fromisoformat(raw_date.replace("Z", "+00:00")).astimezone(BEIJING)
    except (TypeError, ValueError):
        return None
    if dt.date() != target:
        return None

    repository = item.get("repository") or {}
    full_name = repo_full_name or repository.get("full_name")
    if not full_name:
        return None
    repo_url = repository.get("html_url") or f"https://github.com/{full_name}"
    msg = ((c.get("message") or "").splitlines() or [""])[0].strip() or "（无提交说明）"
    if is_automated_message(msg):
        return None
    return {
        "repo": full_name,
        "repo_short": full_name.rsplit("/", 1)[-1],
        "repo_url": repo_url,
        "sha": sha[:7],
        "full_sha": sha,
        "url": item.get("html_url") or f"{repo_url}/commit/{sha}",
        "time": dt,
        "message": msg,
        "type": parse_type(msg),
    }


def search_commits(user: str, target: date, headers: dict) -> list:
    """Search Commits 主路径（默认分支；PAT 可覆盖其有权限的私有仓库）。"""
    start_utc, end_utc = beijing_day_bounds(target)
    commits = []
    total_count = 0
    for page in range(1, 4):  # 3 页（300 条）上限防失控
        params = urllib.parse.urlencode({
            "q": f"author:{user} committer-date:{start_utc:%Y-%m-%dT%H:%M:%SZ}..{end_utc:%Y-%m-%dT%H:%M:%SZ}",
            "sort": "committer-date", "order": "asc", "per_page": 100, "page": page,
        })
        data = github_api_get(f"{GITHUB_API_ORIGIN}/search/commits?{params}", headers)
        total_count = max(total_count, data.get("total_count", 0))
        items = data.get("items") or []
        if not items:
            break
        for item in items:
            normalized = normalize_commit(item, target)
            if normalized:
                commits.append(normalized)
        if len(items) < 100:
            break
    if total_count > 300:
        print(f"⚠️ Search 命中 {total_count} 条，超出 3 页翻页上限，结果可能被截断", file=sys.stderr)
    return commits


def recent_push_branches(user: str, target: date, headers: dict):
    """从近期 PushEvent 找活跃分支；不按 push 日上界截断，覆盖延迟推送的旧提交。"""
    start_utc, _ = beijing_day_bounds(target)
    branches = set()
    user_path = urllib.parse.quote(user, safe="")
    for page in range(1, 4):
        events = github_api_get(
            f"{GITHUB_API_ORIGIN}/users/{user_path}/events?per_page=100&page={page}",
            headers, optional=True)
        if not events:
            break
        for event in events:
            if event.get("type") != "PushEvent":
                continue
            try:
                created = datetime.fromisoformat(event["created_at"].replace("Z", "+00:00"))
            except (KeyError, TypeError, ValueError):
                continue
            if created < start_utc:
                continue
            full_name = (event.get("repo") or {}).get("name") or ""
            ref = (event.get("payload") or {}).get("ref") or ""
            if full_name.count("/") == 1 and ref.startswith("refs/heads/"):
                branches.add((full_name, ref[len("refs/heads/"):]))
        if len(events) < 100:
            break
    return sorted(branches)


def commits_from_active_branches(user: str, target: date, headers: dict) -> list:
    """补查 Search 不覆盖的非默认分支，仍按 committer 北京日期精确过滤。"""
    start_utc, end_utc = beijing_day_bounds(target)
    branches = recent_push_branches(user, target, headers)
    print(f"近期 PushEvent 定位到 {len(branches)} 个活跃分支")
    commits = []
    for full_name, branch in branches:
        repo_path = urllib.parse.quote(full_name, safe="/")
        for page in range(1, 4):
            params = urllib.parse.urlencode({
                "sha": branch, "author": user,
                "since": f"{start_utc:%Y-%m-%dT%H:%M:%SZ}",
                "until": f"{end_utc:%Y-%m-%dT%H:%M:%SZ}",
                "per_page": 100, "page": page,
            })
            items = github_api_get(
                f"{GITHUB_API_ORIGIN}/repos/{repo_path}/commits?{params}",
                headers, optional=True)
            if not items:
                break
            for item in items:
                normalized = normalize_commit(item, target, repo_full_name=full_name)
                if normalized:
                    commits.append(normalized)
            if len(items) < 100:
                break
    return commits


def collect_commits(user: str, target: date, headers: dict):
    """合并两个来源，同一提交出现在多个分支时只统计一次。"""
    searched = search_commits(user, target, headers)
    print(f"Search Commits 命中(过滤后): {len(searched)} 条")
    supplemented = commits_from_active_branches(user, target, headers)
    commits = {}
    for commit in searched + supplemented:
        commits[(commit["repo"], commit["full_sha"])] = commit
    added = len(commits) - len({(c["repo"], c["full_sha"]) for c in searched})
    print(f"活跃分支补充新增: {added} 条；最终去重命中: {len(commits)} 条")
    return sorted(commits.values(), key=lambda x: x["time"])


def parse_type(msg: str) -> str:
    m = re.match(r"^(\w+)(\(.+?\))?!?:", msg)
    if m and m.group(1).lower() in TYPE_LABELS:
        return m.group(1).lower()
    return "other"


def type_summary(commits: list) -> str:
    """一个仓库的提交类型概览,如 '3 修复、2 新功能'"""
    counts = {}
    for c in commits:
        counts[c["type"]] = counts.get(c["type"], 0) + 1
    parts = []
    for t in TYPE_ORDER:
        if t in counts:
            label = TYPE_LABELS[t]
            parts.append(f"{counts[t]} {label}")
    return "、".join(parts)


def render(target: date, commits: list) -> str:
    weekday = WEEKDAYS[target.weekday()]
    date_cn = f"{target.year}年{target.month}月{target.day}日"
    # 短标题：桌面一行放得下；完整日期在 date 字段和正文里。
    title = f"GitHub 日报 · {target.month}月{target.day}日"

    # 按仓库分组,提交数降序
    repos = {}
    for c in commits:
        repos.setdefault(c["repo"], []).append(c)
    ordered = sorted(repos.values(), key=lambda lst: (-len(lst), lst[0]["repo"]))

    total = len(commits)
    n_repos = len(ordered)
    repo_names = "、".join(lst[0]["repo_short"] for lst in ordered)
    excerpt = f"{date_cn}（星期{weekday}）共 {total} 次提交，涉及 {n_repos} 个仓库：{repo_names}"

    lines = []
    lines.append("---")
    lines.append(f"title: {title}")
    lines.append(f"date: {target.isoformat()} 23:59:00")
    lines.append(f"excerpt: {excerpt}")
    lines.append(f"description: {excerpt}")
    lines.append("tags:")
    lines.append("  - GitHub")
    lines.append("  - 开发日志")
    lines.append("  - 自动化")
    lines.append("categories:")
    lines.append("  - GitHub 日报")
    lines.append("---")
    lines.append("")

    # 概览
    lines.append("## 概览")
    lines.append("")
    lines.append(f"{date_cn}（北京时间）共向 {n_repos} 个仓库推送 {total} 次提交，自动任务的提交不计入。")
    lines.append("")
    lines.append("| 仓库 | 提交数 | 主要内容 |")
    lines.append("| --- | --- | --- |")
    for lst in ordered:
        c0 = lst[0]
        lines.append(f"| [{c0['repo']}]({c0['repo_url']}) | {len(lst)} | {type_summary(lst)} |")
    lines.append("")

    # 每个仓库一节
    for lst in ordered:
        c0 = lst[0]
        lines.append(f"## {c0['repo']}")
        lines.append("")
        by_type = {}
        for c in lst:
            by_type.setdefault(c["type"], []).append(c)
        for t in TYPE_ORDER:
            if t not in by_type:
                continue
            lines.append(f"### {TYPE_LABELS[t]}")
            lines.append("")
            for c in by_type[t]:
                lines.append(f"- `{c['time'].strftime('%H:%M')}` [{c['message']}]({c['url']}) `{c['sha']}`")
            lines.append("")

    lines.append("---")
    lines.append("")
    lines.append("> 每日 0 点（北京时间）由 GitHub Actions 汇总，数据来自 GitHub Search API 与近期活跃分支。")
    lines.append("")
    return "\n".join(lines)


def atomic_write_text(path, content):
    """原子写: 先写同目录临时文件再 os.replace (Windows/POSIX 均原子),
    防止生成中途崩溃 (CI cancel/OOM) 留下截断/空文件被自动 commit 上线。
    照搬 football_daily_v2.py 的同名实现。"""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=str(path.parent), suffix='.tmp')
    try:
        with os.fdopen(fd, 'w', encoding='utf-8', newline='') as f:
            f.write(content)
        os.replace(tmp, path)
    except BaseException:
        try:
            os.unlink(tmp)
        except OSError:
            pass
        raise


def export_report_date(target: date):
    output = os.environ.get("GITHUB_OUTPUT")
    if not output:
        return
    runner_temp = Path(os.environ.get("RUNNER_TEMP", tempfile.gettempdir())).resolve()
    output_path = Path(output).resolve()
    try:
        output_path.relative_to(runner_temp)
    except ValueError:
        raise ValueError("GITHUB_OUTPUT 必须位于 RUNNER_TEMP 内")
    with output_path.open("a", encoding="utf-8", newline="") as f:
        f.write(f"report_date={target.isoformat()}\n")


def main():
    if len(sys.argv) > 1 and sys.argv[1].strip():
        target = date.fromisoformat(sys.argv[1].strip())
    else:
        target = (datetime.now(BEIJING) - timedelta(days=1)).date()

    out = os.path.join(POSTS_DIR, f"github-daily-{target.isoformat()}.md")
    export_report_date(target)
    if os.path.isfile(out):
        print(f"{out} 已存在，跳过重复生成。")
        return

    headers, token_source = github_auth_headers()
    start_utc, end_utc = beijing_day_bounds(target)
    print(f"Token 来源: {token_source}")
    print(f"查询北京时间区间: {start_utc.astimezone(BEIJING):%Y-%m-%d %H:%M:%S} → "
          f"{end_utc.astimezone(BEIJING):%Y-%m-%d %H:%M:%S} (左闭右开)")
    print(f"对应 UTC 区间: {start_utc:%Y-%m-%d %H:%M:%SZ} → {end_utc:%Y-%m-%d %H:%M:%SZ}")
    print(f"汇总 {GITHUB_USER} 在 {target}(北京时间)的提交…")
    commits = collect_commits(GITHUB_USER, target, headers)

    if not commits:
        print("Search 与近期 PushEvent 分支补充均为 0；当天没有人工提交，不发刊。")
        return

    md = render(target, commits)
    atomic_write_text(out, md)
    print(f"已写入 {out}")


if __name__ == "__main__":
    main()
