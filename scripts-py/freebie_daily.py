"""发布白嫖日报表格：JSON 生成、Muse 自由格式规整、隐私清理与发布检查。"""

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
    r"Axtrivc\s+Lee|姓名\s*[:：]?\s*[A-Z][a-z]+|(?:已保存|已登录?的?|已登)\s*(?:GitHub\s*)?会话|会话已恢复|"
    r"GitHub\s*(?:会话|账号|profile)|Axtrivc\s*(?:profile|会话|验证|授权)|"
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


ICONS = re.compile(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B50\uFE0F]")
LIMIT = 15
MAX_BODY = 4000  # 正文字数上限：15 行表格加导语，远低于旧版 2–3 万字的长文
HEADER = ["| 名称 | 额度 | 门槛 | 来源 |", "| --- | --- | --- | --- |"]
NOTE = "规则随时可能变化，领取前以官网为准。"
TABLE_ROW = re.compile(r"^\|(?!\s*-{3})(?!\s*名称\s*\|).*\|\s*$", re.M)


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


def domain(link):
    """链接文字只留主域名（help.aliyun.com → aliyun.com），窄列里不至于断成两行。"""
    labels = urlsplit(link).netloc.lower().split(":")[0].split(".")
    keep = 3 if len(labels) >= 3 and labels[-2] in {"com", "net", "org", "edu", "gov", "co", "ac"} else 2
    return ".".join(labels[-keep:])


def row(name, quota, terms, link):
    """一行四列，可见文字连同来源最多约 80 字。"""
    name, quota, terms = shortened(name, 28), shortened(quota or "详见来源", 24), shortened(terms or "未核实", 26)
    source = f"[{domain(link)}](<{link}>)" if link else "—"
    return f"| {name} | {quota} | {terms} | {source} |"


def short_title(head_lines):
    """「白嫖日报 · 2026年12月16日 星期三」改成「白嫖日报 · 12月16日」，手机一行放得下。"""
    out = []
    for line in head_lines:
        if line.startswith("title:"):
            day = re.search(r"(\d{4})[-年](\d{1,2})[-月](\d{1,2})", line)
            if day:
                line = f"title: 白嫖日报 · {int(day.group(2))}月{int(day.group(3))}日"
        out.append(line)
    return out


def render(head_lines, entries, total=None):
    """entries 为 (名称, 额度, 门槛, 链接)，已过隐私筛选；最多 LIMIT 行。"""
    entries = entries[:LIMIT]
    if not entries:
        raise ValueError("没有可公开发布的条目")
    total = len(entries) if total is None else total
    listed = f"表中列出 {len(entries)} 条" if total > len(entries) else "全部列在表中"
    summary = f"当天新发现 {total} 条免费额度与试用，{listed}。"
    head = [line for line in short_title(head_lines) if not line.startswith("description:")]
    head.insert(2 if len(head) >= 2 else len(head), "description: " + json.dumps(summary, ensure_ascii=False))
    return "\n".join(["---", *head, "---", "", *HEADER, *(row(*entry) for entry in entries), "", NOTE, ""])


def make_report(records, day):
    if not isinstance(records, list):
        raise ValueError("输入应为条目数组")
    entries, names = [], []
    for data in records:
        if not isinstance(data, dict):
            continue
        name, quota, terms = (cell(data.get(field)) for field in ("name", "quota", "requirements"))
        link = public_url(data.get("url"))
        if not name or not link or private(" ".join([name, quota, terms])) or name in names:
            continue
        names.append(name)
        entries.append((name, quota, terms, link))
    if not entries:
        raise ValueError("输入没有可公开发布的条目")
    head = [f"title: 白嫖日报 · {day.isoformat()}", f"date: {day.isoformat()} 08:00:00",
            "categories:", "  - 白嫖日报", "tags:", "  - 免费试用"]
    return render(head, entries, len(entries))


# ---- Muse 自由格式 Markdown → 表格 ----
AMOUNT = re.compile(
    r"(?:[$¥￥€]\s?\d[\d,.]*\s*[KkMm]?|\d[\d,.]*\s*(?:万|亿)?\s*(?:GB|TB|MB|GiB|核|小时|计算时|CU|个月|天|年|次|积分|美元|元|"
    r"[Tt]okens?|[Cc]redits?|分钟))(?:\s*(?:额度|免费|试用|代金券))?")
NOT = r"(?<![未无不免没需非])"
TERMS = [
    ("须绑卡", re.compile(NOT + r"(?:须|需|要|必须|需要)\s*(?:先\s*)?绑卡|绑卡验证|绑卡激活|add a payment method|credit card required|requires? (?:a )?credit card", re.I)),
    ("免绑卡", re.compile(r"免绑卡|无需绑卡|不需绑卡|不用绑卡|无需信用卡|no credit card", re.I)),
    ("实名认证", re.compile(NOT + r"实名")),
    ("手机验证", re.compile(NOT + r"(?:手机号|手机验证|短信验证)")),
    ("工作邮箱", re.compile(r"工作邮箱|企业邮箱|公司邮箱")),
    ("需申请审核", re.compile(NOT + r"(?:人工审核|申请审核|滚动审核|审核通过)")),
    ("邀请码", re.compile(NOT + r"邀请码")),
]
LINK = re.compile(r"\[(?:官网|官方|链接|来源|文档|定价|[^\]]{0,20})\]\((https?://[^)\s]+)\)")
BARE_LINK = re.compile(r"https?://[^\s<>)\]】。，；]+")


def plain(text):
    text = ICONS.sub("", text)
    text = re.sub(r"[*`_]{1,3}", "", text)
    return re.sub(r"\s+", " ", text).strip()


def split_heading(heading):
    """返回 (名称, 额度, 括注)。括注里有数量才算额度，否则交给门槛识别。"""
    heading = plain(heading)
    note = ""
    match = re.search(r"\s*[（(]([^（）()]+)[）)]\s*$", heading)
    if match and match.start() > 0:
        heading, note = heading[:match.start()].strip(), match.group(1).strip()
    if note and AMOUNT.search(note):
        return heading, note, note
    amount = AMOUNT.search(heading)
    return heading, amount.group(0).strip() if amount else "", note


def requirements(body):
    found = []
    for label, pattern in TERMS:
        if label == "免绑卡" and "须绑卡" in found:
            continue
        # 「是否绑卡/手机验证未核实」这类存疑说法不算门槛。
        if any(not re.search(r"未核实|未知|未明|待核实", body[m.end():m.end() + 10])
               for m in pattern.finditer(body)):
            found.append(label)
    return "、".join(found[:2]) or "未核实"


def entry_link(body):
    for raw in [*LINK.findall(body), *BARE_LINK.findall(body)]:
        link = public_url(raw.rstrip(".,"))
        if link:
            return link
    return ""


def parse_free_form(markdown):
    """返回 (front matter 行, 条目列表)。条目为 Muse 的 ### 小节。"""
    if not markdown.startswith("---\n"):
        raise ValueError("缺少 front matter")
    head, body = markdown[4:].split("\n---\n", 1)
    entries, names = [], set()
    for section in re.split(r"(?=^###\s)", body, flags=re.M)[1:]:
        heading, _, text = section.partition("\n")
        name, quota, note = split_heading(heading.lstrip("#"))
        name, quota = cell(name), cell(quota)
        if not name or shortened(name, 28) in names or private(heading):
            continue
        names.add(shortened(name, 28))
        link = entry_link(text)
        entries.append((name, cell(quota), requirements(plain(note + " " + text)), link))
    head_lines = [line for line in head.splitlines() if line.strip() and not private(line)]
    return head_lines, entries


def is_normalized(markdown):
    return HEADER[0] in markdown and not re.search(r"^###\s", markdown, re.M)


def normalize(markdown):
    if is_normalized(markdown):
        return markdown
    head_lines, entries = parse_free_form(markdown)
    # 有官网链接的条目优先，其余保持原顺序。
    ordered = [e for e in entries if e[3]] + [e for e in entries if not e[3]]
    return render(head_lines, ordered, len(entries))


def problems(markdown):
    """--check 用：返回这篇已发布日报违反约定的地方。"""
    found = []
    body = markdown.split("\n---\n", 1)[-1]
    if not is_normalized(markdown):
        found.append("不是四列表格")
    rows = len(TABLE_ROW.findall(body))
    if rows > LIMIT:
        found.append(f"表格 {rows} 行，超过 {LIMIT}")
    if len(body) > MAX_BODY:
        found.append(f"正文 {len(body)} 字，超过 {MAX_BODY}")
    if ICONS.search(markdown):
        found.append("含 emoji")
    if private(markdown):
        found.append("含个人信息")
    return found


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
    action.add_argument("--normalize", nargs="*", type=Path, metavar="MD",
                        help="把 Muse 的自由格式日报改写成 15 行四列表格；不给文件时处理全部白嫖日报")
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

    files = sorted(POSTS.glob("freebie-daily-*.md"))
    if args.normalize is not None:
        edits = 0
        for file in args.normalize or files:
            old = file.read_text(encoding="utf-8")
            new = normalize(old)
            if new != old:
                edits += 1
                file.write_text(new, encoding="utf-8", newline="\n")
        print(f"已改写 {edits} 篇白嫖日报为表格")
        return 0

    if args.check:
        bad = 0
        for file in files:
            issues = problems(file.read_text(encoding="utf-8"))
            if issues:
                bad += 1
                print(f"{file.name}: {'；'.join(issues)}")
        print(f"{bad} 篇白嫖日报不符合约定（共 {len(files)} 篇）")
        return int(bad > 0)

    edits = 0
    for file in files:
        old = file.read_text(encoding="utf-8")
        new = clean_history(old)
        if old != new:
            edits += 1
            file.write_text(new, encoding="utf-8", newline="\n")
    print(f"已清理 {edits} 篇历史白嫖日报")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
