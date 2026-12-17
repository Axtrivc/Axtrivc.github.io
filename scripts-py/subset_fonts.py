"""从站点现用字符生成同源 WOFF2。pip install -r scripts-py/requirements-fonts.txt。"""

import argparse
import ast
from pathlib import Path
from tempfile import gettempdir
from urllib.request import urlopen

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "source" / "fonts"
SOURCES = {
    "noto.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf",
    "jetbrains.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf",
    "instrument.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/instrumentserif/InstrumentSerif-Regular.ttf",
    "OFL-NotoSerifSC.txt": "https://raw.githubusercontent.com/google/fonts/main/ofl/notoserifsc/OFL.txt",
    "OFL-JetBrainsMono.txt": "https://raw.githubusercontent.com/google/fonts/main/ofl/jetbrainsmono/OFL.txt",
    "OFL-InstrumentSerif.txt": "https://raw.githubusercontent.com/google/fonts/main/ofl/instrumentserif/OFL.txt"
}


def ensure(name, cache):
    file = cache / name
    if not file.exists():
        with urlopen(SOURCES[name], timeout=45) as response:
            file.write_bytes(response.read())
    return file


def chars(file):
    return set(ord(character) for character in file.read_text(encoding="utf-8") if character.isprintable())


def literal_chars(file):
    """Python 源码里会输出到页面的字符串字面量, 不含注释与文档字符串。"""
    tree = ast.parse(file.read_text(encoding="utf-8"))
    docs = {id(node.body[0].value) for node in ast.walk(tree)
            if isinstance(node, (ast.Module, ast.FunctionDef, ast.ClassDef)) and node.body
            and isinstance(node.body[0], ast.Expr) and isinstance(node.body[0].value, ast.Constant)}
    text = "".join(node.value for node in ast.walk(tree)
                   if isinstance(node, ast.Constant) and isinstance(node.value, str) and id(node) not in docs)
    return set(ord(character) for character in text if character.isprintable())


def subsets(cache):
    featured = set(range(32, 127)) | {0x2192, 0x2022, 0x2212}
    # 球员与队名的拉丁字母变音 (João、Mönchengladbach) 和足球日报生成器里的固定栏目字,
    # 日报正文不进子集, 这两类仍用宋体显示, 不能落到系统字体
    all_used = set(featured) | set(range(0xA0, 0x180))
    all_used |= literal_chars(ROOT / "scripts-py" / "football_daily_v2.py")
    posts = ROOT / "source" / "_posts"
    daily = ("football-", "github-daily-", "freebie-daily-")
    daily_posts = sorted((f for f in posts.glob("*.md") if f.name.startswith(daily)),
                         key=lambda f: (f.stem[-10:], "-evening-" in f.stem), reverse=True)
    for file in posts.glob("*.md"):
        if file not in daily_posts:
            all_used |= chars(file)
            front = file.read_text(encoding="utf-8").split("\n---", 1)[0]
            # Only the post titles appear in the home archive.
            for line in front.splitlines():
                if line.startswith("title:"):
                    featured.update(map(ord, line))
    for file in daily_posts[:5]:
        front = file.read_text(encoding="utf-8").split("\n---", 1)[0]
        all_used.update(map(ord, front))
    # Only the two latest magazine headlines use the serif face on the home page.
    for prefix in ("football-", "github-daily-"):
        file = next((f for f in daily_posts if f.name.startswith(prefix)), None)
        if file:
            front = file.read_text(encoding="utf-8").split("\n---", 1)[0]
            keys = ("digest_title:", "description:", "title:")
            headline = next((s for key in keys for s in front.splitlines() if s.startswith(key)), "")
            featured.update(map(ord, headline))
    # scripts/ 生成首页、文章库和归档的固定文字；source/about 为关于页
    for directory in ("themes/dusk/layout", "scripts", "source/espanol", "source/football/teams",
                      "source/tools", "source/music", "source/about"):
        for file in (ROOT / directory).rglob("*"):
            if file.suffix in (".html", ".ejs", ".js", ".md"):
                selected = chars(file)
                all_used |= selected
                if file == ROOT / "themes/dusk/layout/index.ejs":
                    featured |= selected
    # lesson.js 在课文页和学习中心里写入固定文案（语速、朗读、测验反馈），也用宋体
    all_used |= chars(ROOT / "source/js/lesson.js")
    # Opening lines share the first paint font. The rest of the deck gets
    # its own range so a new phrase won't pull in the article font.
    phrases = (ROOT / "source/_data/hero.yml").read_text(encoding="utf-8")
    opening, more = phrases.split("\nmore:", 1)
    featured.update(map(ord, opening))
    rotating = set(map(ord, more)) - featured
    all_used |= featured | rotating
    groups = [
        ("Noto Serif SC", "noto-dusk", "500 600", ensure("noto.ttf", cache),
         [featured, all_used - featured - rotating, rotating]),
        ("JetBrains Mono", "jetbrains-mono", "400", ensure("jetbrains.ttf", cache), [all_used]),
        ("Instrument Serif", "instrument-serif", "400", ensure("instrument.ttf", cache), [set(map(ord, "Axtrivc."))]),
    ]

    blocks = []
    for family, prefix, weight, source, partitions in groups:
        for n, points in enumerate(partitions):
            font = TTFont(source, recalcTimestamp=False)
            available = points & font.getBestCmap().keys()
            if not available:
                continue
            if prefix == "jetbrains-mono":
                font = instantiateVariableFont(font, {"wght": 400}, inplace=True)
            options = subset.Options()
            options.flavor = "woff2"
            sub = subset.Subsetter(options=options)
            sub.populate(unicodes=available)
            sub.subset(font)
            if prefix == "noto-dusk":
                font = instantiateVariableFont(font, {"wght": (500, 600)}, inplace=True)
            filename = f"{prefix}-{n}.woff2"
            font.flavor = "woff2"
            font.save(OUT / filename)
            ranges = []
            numbers = sorted(available)
            start = previous = numbers[0]
            for number in numbers[1:]:
                if number != previous + 1:
                    ranges.append(f"U+{start:X}" if start == previous else f"U+{start:X}-{previous:X}")
                    start = number
                previous = number
            ranges.append(f"U+{start:X}" if start == previous else f"U+{start:X}-{previous:X}")
            ranges = ",".join(ranges)
            blocks.append(f"""@font-face {{
  font-family: "{family}";
  src: url("./{filename}") format("woff2");
  font-style: normal;
  font-weight: {weight};
  font-display: swap;
  unicode-range: {ranges};
}}""")
            print(f"{filename}: {(OUT / filename).stat().st_size} B, {len(available)} glyphs")
    (OUT / "fonts.css").write_text("\n\n".join(blocks) + "\n", encoding="utf-8", newline="\n")
    for name in SOURCES:
        if name.endswith(".txt"):
            license_text = ensure(name, cache).read_text(encoding="utf-8")
            (OUT / name).write_text("\n".join(line.rstrip() for line in license_text.splitlines()) + "\n", encoding="utf-8", newline="\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path, default=Path(gettempdir()) / "axtrivc-font-input")
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    subsets(args.cache)


if __name__ == "__main__":
    main()
