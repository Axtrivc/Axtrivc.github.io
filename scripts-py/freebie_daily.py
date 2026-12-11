"""发布白嫖日报表格，或清理旧版日报正文中的个人信息。"""

import argparse
from datetime import date, datetime, timedelta, timezone
import html
import json
import re
from pathlib import Path
from urllib.parse import quote, urlsplit, urlunsplit

POSTS = Path(__file__).resolve().parents[1] / "source/_posts"
PRIVATE = re.compile(
    r"用户不符|封号|封禁|禁封|申诉|个人账号|账号异常|账号被|小号|"
    r"(?:用户名|邮箱地址|^[\s>*-]*(?:账号|账户|邮箱))\s*[:：=]|"
    r"本人(?:\s*\d{4}-\d{2}-\d{2})?\s*(?:说|反馈|测试)|不主动重试|等他开口|先不搞了|已存草稿|内部追踪|"
    r"account (?:ban(?:ned)?|suspend(?:ed)?|appeal)|"
    r"(?<![A-Z0-9._%+-])[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|"
    r"(?<!\w)@[a-z0-9_][a-z0-9_.-]{2,}",
    re.IGNORECASE | re.MULTILINE,
)
KAGGLE_URL = re.compile(r"https?://(?:www\.)?kaggle\.com[^\s<>)\]】。，；]*", re.IGNORECASE)
PROFILE_URL = re.compile(r"https?://(?:www\.)?[^/\s]+/(?:users?|profiles?)/[^\s<>)\]】。，；]+", re.IGNORECASE)


def kaggle_profile(url):
    path = urlsplit(url.rstrip("/")).path.strip("/")
    return bool(path and path.split("/")[0].lower() not in {
        "competitions", "datasets", "code", "models", "learn", "docs", "tpu", "settings", "discussion"
    })


def private(value):
    text = html.unescape(str(value or ""))
    return (PRIVATE.search(text) is not None
            or PROFILE_URL.search(text) is not None
            or any(kaggle_profile(url) for url in KAGGLE_URL.findall(text)))


def cell(value):
    return str(value or "").replace("\r", " ").replace("\n", " ").strip().replace("|", r"\|").replace("<", "﹤").replace(">", "﹥")


def shortened(value, count):
    return value if len(value) <= count else value[:count - 1].rstrip() + "…"


def public_url(raw):
    try:
        link = urlsplit(str(raw or ""))
        if link.scheme not in {"http", "https"} or not link.netloc or link.username or link.password:
            return ""
        if private(raw):
            return ""
        return urlunsplit((link.scheme, link.netloc, quote(link.path, safe="/:%"), "", ""))
    except ValueError:
        return ""


def make_report(records, day):
    if not isinstance(records, list):
        raise ValueError("输入应为条目数组")
    rows = []
    names = []
    for data in records:
        if not isinstance(data, dict):
            continue
        name, quota, terms = (cell(data.get(field)) for field in ("name", "quota", "requirements"))
        link = public_url(data.get("url"))
        if not name or not link or private(" ".join([name, quota, terms])) or name in names:
            continue
        # 可见表格内容连同「打开」最多 80 字。
        name, quota, terms = shortened(name, 28), shortened(quota or "详见链接", 24), shortened(terms or "详见链接", 26)
        names.append(name)
        rows.append(f"| {name} | {quota} | {terms} | [打开](<{link}>) |")
        if len(rows) == 15:
            break
    if not rows:
        raise ValueError("输入没有可公开发布的条目")
    summary = " · ".join(names[:5])
    return "\n".join([
        "---", f"title: 白嫖日报 · {day.isoformat()}", f"date: {day.isoformat()} 08:00:00",
        "description: " + json.dumps(summary, ensure_ascii=False),
        "categories:", "  - 白嫖日报", "tags:", "  - 免费试用", "---", "",
        "| 名称 | 额度 | 门槛 | 链接 |", "| --- | --- | --- | --- |",
        *rows, "",
    ])


def clean_history(markdown):
    parts = markdown.split("\n---\n", 1)
    if len(parts) < 2:
        return "\n\n".join(part for part in markdown.split("\n\n") if not private(part))
    head, body = parts
    # 标题和分类作为公共导航保留。带隐私细节的摘要字段整行删除。
    head = "\n".join(line for line in head.splitlines() if not private(line))
    sections = re.split(r"(?=^#{2,6}\s)", body, flags=re.M)
    kept = []
    for section in sections:
        if not private(section):
            kept.append(section)
            continue
        heading = section.split("\n", 1)[0]
        # 账号事件属于同一个故事时，整节删除以免保留关联细节；其他条目仅移除命中隐私的段落。
        kaggle_incident = re.search(r"kaggle", section, re.I) and re.search(r"封号|封禁|禁封|申诉|account (?:ban|suspend|appeal)", section, re.I)
        if private(heading) or kaggle_incident:
            continue
        cleaned = "\n\n".join(block for block in section.split("\n\n") if not private(block))
        if cleaned:
            kept.append(cleaned.rstrip() + "\n\n")
    cleaned = "".join(kept)
    return head + "\n---\n" + cleaned.rstrip() + "\n"


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    action = cli.add_mutually_exclusive_group(required=True)
    action.add_argument("--input", type=Path, help="JSON 条目文件")
    action.add_argument("--clean-history", action="store_true")
    action.add_argument("--check", action="store_true")
    cli.add_argument("--date", type=date.fromisoformat,
                     default=datetime.now(timezone(timedelta(hours=8))).date())
    args = cli.parse_args()
    if args.input is not None:
        data = json.loads(args.input.read_text(encoding="utf-8"))
        report = make_report(data, args.date)
        destination = POSTS / f"freebie-daily-{args.date.isoformat()}.md"
        try:
            with destination.open("x", encoding="utf-8", newline="\n") as output:
                output.write(report)
        except FileExistsError:
            print(f"{destination.name} 已存在，跳过。")
        return 0

    edits = 0
    for file in sorted(POSTS.glob("freebie-daily-*.md")):
        old = file.read_text(encoding="utf-8")
        new = clean_history(old)
        if old == new:
            continue
        edits += 1
        if not args.check:
            file.write_text(new, encoding="utf-8", newline="\n")
    action = "待清理" if args.check else "已清理"
    print(f"{action} {edits} 篇历史白嫖日报")
    return int(args.check and edits > 0)


if __name__ == "__main__":
    raise SystemExit(main())
