"""验证 public/ 的内部链接、图片和页面结构。"""

import argparse
import html
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
import xml.etree.ElementTree as ET


SITE = "https://axtrivc.cv"
HOSTS = {"axtrivc.cv", "www.axtrivc.cv", "axtrivc.github.io", "www.axtrivc.github.io"}


SCRIPTS = re.compile(r"<script\b[^>]*>[\s\S]*?</script\s*>", re.I)
MUSIC_BUTTON = re.compile(r"(<button\b[^>]*\bdata-mini-player\b[^>]*>)♪(</button>)", re.I)
ICONS = re.compile(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B50]")
# 转义两次的实体：页面上会露出 &#x27; 之类的字面量
DOUBLE_ESCAPED = re.compile(r"&amp;(?:#x?[0-9a-fA-F]+|amp|quot|lt|gt|apos|nbsp);")
NOINDEX = re.compile(r"<meta\s+name=[\"']robots[\"']\s+content=[\"'][^\"']*noindex", re.I)
# 日报类文章：不进 sitemap，页面 noindex
AUTOMATED = re.compile(r"/\d{4}/\d{2}/\d{2}/(?:football-(?:morning|evening|daily)|github-daily|freebie-daily)[^/]*/")
SITEMAP_EXCLUDED = re.compile(r"/(?:tags|categories|archives|page|guestbook|admin|posts)/|/404\.html$|/dev/")
FOOTBALL_FEED_MAX = 200 * 1024

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.references = set()
        self.h1 = 0
        self.no_alt = 0

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == "h1":
            self.h1 += 1
        if tag == "img" and "alt" not in attrs:
            self.no_alt += 1
        for key in ("src", "href", "data-lazy-src"):
            value = attrs.get(key)
            if value and (key != "href" or tag in {"a", "link"}):
                self.references.add(value)
        if tag in {"img", "source"} and attrs.get("srcset", "").startswith(("https:", "/", ".")):
            self.references.update(part.strip().split()[0] for part in attrs["srcset"].split(",") if part.strip())


def local_file(root, url):
    raw = unquote(urlsplit(url).path)
    requested = (root / raw.lstrip("/")).resolve()
    if not requested.is_relative_to(root):
        return None
    return requested / "index.html" if requested.is_dir() else requested


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--public", type=Path, default=Path("public"))
    parser.add_argument("--strict", action="store_true")
    args = parser.parse_args()
    root = args.public.resolve()
    all_pages = sorted(root.rglob("*.html"))
    if not all_pages:
        raise SystemExit("public/ 不含 HTML")
    sitemap = ET.parse(root / "sitemap.xml")
    locations = [element.text for element in sitemap.findall(".//{*}loc")]
    broken = {}
    wrong_h1 = []
    missing_alt = []
    pages_with_icons = []
    for url in locations:
        target = local_file(root, url)
        if not target or not target.is_file():
            broken[url] = "sitemap.xml"
    for file in all_pages:
        relative = file.relative_to(root).as_posix()
        page = Page()
        markup = file.read_text(encoding="utf-8")
        page.feed(markup)
        public_markup = SCRIPTS.sub("", markup)
        public_markup = MUSIC_BUTTON.sub(r"\1\2", public_markup)
        icons = ICONS.findall(html.unescape(public_markup))
        if icons:
            pages_with_icons.append((relative, icons))
        if page.h1 != 1:
            wrong_h1.append((relative, page.h1))
        if page.no_alt:
            missing_alt.append((relative, page.no_alt))
        for ref in page.references:
            if ref.startswith("#"):
                continue
            url = urljoin(SITE + "/" + relative, ref)
            parts = urlsplit(url)
            if parts.scheme not in {"http", "https"} or parts.hostname not in HOSTS:
                continue
            target = local_file(root, url)
            if target is None or not target.is_file():
                broken.setdefault(unquote(parts.path), relative)
    # 输出里不能有转义两次的实体（HTML、Feed、搜索索引）
    double_escaped = []
    for file in sorted([*all_pages, *root.rglob("*.xml"), *root.rglob("search*.json")]):
        text = SCRIPTS.sub("", file.read_text(encoding="utf-8", errors="replace"))
        if file.suffix == ".xml":
            # <content type="html"> 是转义一次的 HTML，里面的 &amp;#x2F; 解码后是合法实体
            text = re.sub(r"<content\b[^>]*>[\s\S]*?</content>", "", text)
        hits = DOUBLE_ESCAPED.findall(text)
        if hits:
            double_escaped.append((file.relative_to(root).as_posix(), len(hits), hits[0]))
    # sitemap 只收原创、栏目首页与球队页，并且都不能是 noindex
    sitemap_scope = []
    for url in locations:
        path = urlsplit(url).path
        if AUTOMATED.search(path) or SITEMAP_EXCLUDED.search(path):
            sitemap_scope.append((url, "excluded type"))
            continue
        target = local_file(root, url)
        if target and target.is_file() and NOINDEX.search(target.read_text(encoding="utf-8")):
            sitemap_scope.append((url, "page is noindex"))
    # 必须 noindex 的页面：标签与分类分页、/archives/、日报
    must_noindex = []
    for file in all_pages:
        relative = file.relative_to(root).as_posix()
        needs = (re.match(r"(?:tags|categories)/.+/page/\d+/", relative) or relative.startswith("archives/")
                 or AUTOMATED.search("/" + relative))
        if needs and not NOINDEX.search(file.read_text(encoding="utf-8")):
            must_noindex.append(relative)
    # football.xml 只放摘要
    feed_issues = []
    feed = root / "football.xml"
    if not feed.is_file():
        feed_issues.append("football.xml missing")
    else:
        size = feed.stat().st_size
        if size > FOOTBALL_FEED_MAX:
            feed_issues.append(f"football.xml {size} bytes > {FOOTBALL_FEED_MAX}")
        if re.search(r"<content\b", feed.read_text(encoding="utf-8")):
            feed_issues.append("football.xml carries <content> (full text)")
    print(f"Sitemap {len(locations)} URLs, HTML {len(all_pages)} pages, internal 404 {len(broken)}, H1 mismatch {len(wrong_h1)}, pages missing image alt {len(missing_alt)}")
    print(f"HTML emoji outside scripts and the music button: {sum(len(icons) for _, icons in pages_with_icons)} in {len(pages_with_icons)} pages")
    for href, origin in sorted(broken.items())[:30]:
        print(f"404 {href} <- {origin}")
    for path, count in wrong_h1[:8]:
        print(f"H1={count} {path}")
    for path, count in missing_alt[:8]:
        print(f"ALT={count} {path}")
    for path, icons in pages_with_icons[:8]:
        codes = " ".join(f"U+{ord(icon):04X}" for icon in sorted(set(icons)))
        print(f"EMOJI {path}: {codes}")
    print(f"Double-escaped entities: {sum(n for _, n, _ in double_escaped)} in {len(double_escaped)} files; "
          f"sitemap out of scope {len(sitemap_scope)}; pages missing noindex {len(must_noindex)}; football.xml issues {len(feed_issues)}")
    for path, count, sample in double_escaped[:8]:
        print(f"ENTITY x{count} {path}: {sample}")
    for url, why in sitemap_scope[:8]:
        print(f"SITEMAP {why}: {url}")
    for path in must_noindex[:8]:
        print(f"NOINDEX missing {path}")
    for issue in feed_issues:
        print(f"FEED {issue}")
    seo = double_escaped or sitemap_scope or must_noindex or feed_issues
    return int(bool(broken or (args.strict and (wrong_h1 or missing_alt or pages_with_icons or seo))))


if __name__ == "__main__":
    raise SystemExit(main())
