"""从站点现用字符生成同源 WOFF2。pip install -r scripts-py/requirements-fonts.txt。"""

import argparse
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


def subsets(cache):
    featured = set(range(32, 255)) | {0x2192, 0x2022, 0x2212}
    all_used = set(featured)
    posts = ROOT / "source" / "_posts"
    daily = ("football-", "github-daily-", "freebie-daily-")
    daily_posts = sorted((f for f in posts.glob("*.md") if f.name.startswith(daily)),
                         key=lambda f: f.stem[-10:], reverse=True)
    for file in posts.glob("*.md"):
        if file not in daily_posts:
            all_used |= chars(file)
            front = file.read_text(encoding="utf-8").split("\n---", 1)[0]
            featured.update(map(ord, front))
    for file in daily_posts[:5]:
        front = file.read_text(encoding="utf-8").split("\n---", 1)[0]
        featured.update(map(ord, front))
    for directory in ("themes/dusk/layout", "source/espanol", "source/football/teams",
                      "source/tools", "source/music", "source/guestbook"):
        for file in (ROOT / directory).rglob("*"):
            if file.suffix in (".html", ".ejs", ".js", ".md"):
                selected = chars(file)
                all_used |= selected
                if file.name in {"layout.ejs", "index.ejs", "post.ejs"} and "layout" in file.parts:
                    featured |= selected
    all_used |= featured
    groups = [
        ("Noto Serif SC", "noto-dusk", "500 600", ensure("noto.ttf", cache), [featured, all_used - featured]),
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
