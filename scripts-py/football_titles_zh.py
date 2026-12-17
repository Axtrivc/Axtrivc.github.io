"""旧日报头条的中文译题缓存：source/_data/football_titles_zh.json。

足球归档（scripts/football-archive.js）每天显示一条头条。新一期由生成器写 digest_title_zh，
旧期（约 500 篇，正文只读不改写）的英文原题由本脚本补译，按原题指纹存成 {指纹: 中文}。
指纹与 football-archive.js 的 headlineKey() 一致：NFKC、小写、只留字母和数字。

用法：
  python scripts-py/football_titles_zh.py            # 补译缺的，默认每次最多 200 条
  python scripts-py/football_titles_zh.py --limit 0  # 不限条数
  python scripts-py/football_titles_zh.py --dry-run  # 只统计，不翻译、不写盘
有 DEEPL_API_KEY 用 DeepL，否则用 Google 网页接口（football_news.py 的同一套引擎）。
"""

from __future__ import annotations

import argparse
import html
import json
import os
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
POSTS = ROOT / 'source' / '_posts'
CACHE = ROOT / 'source' / '_data' / 'football_titles_zh.json'
sys.path.insert(0, str(Path(__file__).resolve().parent))

ICON = re.compile('[\u2600-\u27bf\U0001f300-\U0001faff][\ufe0e\ufe0f]*\u200d?|[\ufe0e\ufe0f]?\u20e3')
MARKER = re.compile(r'<span class="fm-lang">\s*英\s*</span>', re.I)
HEADLINES = re.compile(r'<div class="fm-t[12]">([\s\S]*?)</div>|<p class="wc-news-title">([\s\S]*?)</p>', re.I)
TAG = re.compile(r'<[^>]+>')
PER_POST = 3  # 归档最多从一期里取到第三条（晚报与早报头条重复时顺延）


def decode(value: str) -> str:
    """旧正文被转义过两次（&amp;#x27;），解到不再变化为止。"""
    text, previous = str(value or ''), None
    while text != previous:
        previous, text = text, html.unescape(text)
    return text


def clean(raw: str) -> str:
    text = decode(TAG.sub('', decode(raw)))
    return ICON.sub('', re.sub(r'\s+', ' ', text)).strip()


def headline_key(value: str) -> str:
    """与 football-archive.js 的 headlineKey 保持一致。"""
    text = unicodedata.normalize('NFKC', value).lower()
    return ''.join(ch for ch in text if unicodedata.category(ch)[0] in 'LN')


def is_english(value: str) -> bool:
    return bool(re.search(r'[a-z]{2}', value, re.I)) and not re.search(r'[\u3400-\u9fff]', value)


def front_matter(text: str) -> tuple[dict, str]:
    if not text.startswith('---'):
        return {}, text
    end = text.find('\n---', 3)
    if end < 0:
        return {}, text
    meta = {}
    for line in text[3:end].splitlines():
        match = re.match(r'^(digest_title(?:_zh)?):\s*(.*)$', line)
        if match:
            raw = match[2].strip()
            try:
                meta[match[1]] = json.loads(raw) if raw.startswith('"') else raw.strip("'")
            except ValueError:
                meta[match[1]] = raw.strip('"\'')
    return meta, text[end + 4:]


def post_headlines(text: str) -> list[str]:
    """一期日报里归档可能用到的英文头条，顺序与 archiveHeadlines() 相同。"""
    meta, body = front_matter(text)
    items: list[str] = []
    lead = clean(meta.get('digest_title', ''))
    if lead and not clean(meta.get('digest_title_zh', '')):
        items.append(lead)
    for fotmob, world_cup in HEADLINES.findall(body):
        value = clean(MARKER.sub('', fotmob or world_cup))
        if value and all(headline_key(value) != headline_key(x) for x in items):
            items.append(value)
        if len(items) >= PER_POST:
            break
    return [x for x in items if is_english(x)]


def collect(posts_dir: Path = POSTS) -> dict[str, str]:
    """{指纹: 英文原题}，按日期新到旧，新期优先译。"""
    found: dict[str, str] = {}
    for path in sorted(posts_dir.glob('football-*.md'), reverse=True):
        for title in post_headlines(path.read_text(encoding='utf-8')):
            found.setdefault(headline_key(title), title)
    return found


def load_cache(path: Path = CACHE) -> dict[str, str]:
    try:
        data = json.loads(path.read_text(encoding='utf-8'))
        return {str(k): str(v) for k, v in data.items() if v}
    except (OSError, ValueError):
        return {}


def save_cache(cache: dict[str, str], path: Path = CACHE) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix('.tmp')
    tmp.write_text(json.dumps(dict(sorted(cache.items())), ensure_ascii=False, indent=0) + '\n', encoding='utf-8')
    os.replace(tmp, path)


def translate(titles: list[str]) -> list[str]:
    """分批翻译；返回与输入等长的列表，失败的位置为空串。"""
    from football_news import _deepl, _google  # 与日报新闻同一套引擎
    key = os.environ.get('DEEPL_API_KEY', '').strip()
    out: list[str] = []
    for start in range(0, len(titles), 40):
        batch = titles[start:start + 40]
        result = None
        for name, run in ([('DeepL', lambda: _deepl(batch, key))] if key else []) + [('Google', lambda: _google(batch))]:
            try:
                result = run()
            except Exception as error:  # noqa: BLE001 翻译失败只影响「英」角标
                print(f'  {name} 失败：{type(error).__name__}')
                continue
            if len(result) == len(batch):
                break
            result = None
        out.extend((r or '').strip() if result else '' for r in (result or batch))
        print(f'  已译 {min(start + 40, len(titles))}/{len(titles)}', flush=True)
    return out


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    parser.add_argument('--limit', type=int, default=200, help='本次最多补译多少条，0 为不限')
    parser.add_argument('--dry-run', action='store_true')
    args = parser.parse_args(argv)
    cache = load_cache()
    pending = [(k, t) for k, t in collect().items() if k not in cache]
    print(f'英文头条 {len(pending) + len(cache)} 条，已有译题 {len(cache)}，待译 {len(pending)}')
    if args.limit:
        pending = pending[:args.limit]
    if args.dry_run or not pending:
        return 0
    added = 0
    for (key, _), zh in zip(pending, translate([t for _, t in pending])):
        if zh and re.search(r'[\u3400-\u9fff]', zh):
            cache[key] = zh
            added += 1
    save_cache(cache)
    print(f'新增译题 {added} 条 → {CACHE.relative_to(ROOT)}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
