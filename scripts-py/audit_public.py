"""验证 public/ 的内部链接、图片和页面结构。"""

import argparse
import html
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
import xml.etree.ElementTree as ET


SITE = "https://axtrivc.com"
HOSTS = {"axtrivc.com", "www.axtrivc.com", "axtrivc.github.io", "www.axtrivc.github.io"}


SCRIPTS = re.compile(r"<script\b[^>]*>[\s\S]*?</script\s*>", re.I)
MUSIC_BUTTON = re.compile(r"(<button\b[^>]*\bdata-mini-player\b[^>]*>)♪(</button>)", re.I)
ICONS = re.compile(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B50]")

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
    return int(bool(broken or (args.strict and (wrong_h1 or missing_alt or pages_with_icons))))


if __name__ == "__main__":
    raise SystemExit(main())
