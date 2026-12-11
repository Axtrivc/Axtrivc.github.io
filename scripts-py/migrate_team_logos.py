#!/usr/bin/env python3
"""将历史足球日报的缺失本地队徽改为 ESPN CDN。"""

import argparse
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "source"
CDN = "https://a.espncdn.com/i/teamlogos/soccer/500/"
LOCAL = re.compile(r"/football/assets/logos/([0-9]+)\.png\b")
IMAGE = re.compile(r"""<img\b(?:[^>"']|"[^"]*"|'[^']*')*>""", re.IGNORECASE)


def migrate(text):
    def replace_url(match):
        if (SOURCE / match[0].lstrip("/")).is_file():
            return match[0]
        return f"{CDN}{match[1]}.png"

    def replace_tag(match):
        original = match[0]
        tag = LOCAL.sub(replace_url, original)
        if tag != original and not re.search(r"\breferrerpolicy\s*=", tag, re.IGNORECASE):
            tag = tag[:4] + ' referrerpolicy="no-referrer"' + tag[4:]
        return tag

    return LOCAL.sub(replace_url, IMAGE.sub(replace_tag, text))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="只检查，不写入")
    args = parser.parse_args()
    changes = 0
    for post in sorted((SOURCE / "_posts").glob("football-*.md")):
        original = post.read_bytes().decode("utf-8")
        updated = migrate(original)
        if original != updated:
            changes += 1
            if not args.check:
                post.write_bytes(updated.encode("utf-8"))
    print(f"{changes} 篇足球日报{'有待迁移' if args.check else '已迁移'}")
    return 1 if args.check and changes else 0


if __name__ == "__main__":
    raise SystemExit(main())
