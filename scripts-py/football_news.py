"""足球日报新闻翻译与同源缩略图。"""

from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from io import BytesIO
import json
import os
from pathlib import Path
import re
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener, urlopen


def translate_news(items):
    key = os.environ.get("DEEPL_API_KEY")
    texts = {}
    for item in items:
        item["english"] = bool(item.get("title") and not re.search(r"[\u3400-\u9fff]", item["title"]))
        source_summary = item.pop("summary", "")
        if not item["english"]:
            item["summary"] = source_summary
            continue
        if item["title"]:
            texts.setdefault(item["title"], []).append((item, "title"))
        if source_summary:
            texts.setdefault(source_summary, []).append((item, "summary"))
    if not key or not texts:
        return
    corpus = list(texts)
    request = Request(
        "https://api-free.deepl.com/v2/translate",
        json.dumps({"text": corpus[:50], "target_lang": "ZH-HANS"}).encode("utf-8"),
        {"Authorization": "DeepL-Auth-Key " + key, "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urlopen(request, timeout=12) as response:
            result = json.load(response)["translations"]
        if len(result) != len(corpus[:50]):
            return
        for original, translated in zip(corpus, result):
            value = translated.get("text", "").strip()
            if not value:
                continue
            for item, field in texts[original]:
                item[field] = value
                if field == "title":
                    item["english"] = False
    except (OSError, ValueError, KeyError, TypeError):
        print("新闻翻译暂不可用，保留原题。")


def allowed_image(url):
    parsed = urlsplit(url)
    host = parsed.hostname or ""
    return parsed.scheme == "https" and (host.endswith(".365dm.com") or host == "ichef.bbci.co.uk")


class ImageRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not allowed_image(newurl):
            return None
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def news_thumbnails(items, directory):
    root = Path(directory)

    def download(url):
        if not allowed_image(url):
            return url if urlsplit(url).scheme == "https" else ""
        stub = sha256(url.encode("utf-8")).hexdigest()[:24] + ".webp"
        destination = root / stub
        if not destination.is_file():
            try:
                from PIL import Image, ImageOps
            except ImportError:
                return ''
            try:
                request = Request(url, headers={"User-Agent": "Mozilla/5.0"})
                with build_opener(ImageRedirect()).open(request, timeout=5) as response:
                    data = response.read(4_000_001)
                if len(data) > 4_000_000:
                    return ""
                with Image.open(BytesIO(data)) as source:
                    image = ImageOps.exif_transpose(source)
                    image.thumbnail((640, 360), Image.Resampling.LANCZOS)
                    image = image.convert("RGB")
                    root.mkdir(parents=True, exist_ok=True)
                    image.save(destination, "WEBP", quality=78)
            except (OSError, ValueError, Image.DecompressionBombError):
                return ""
        return "/football/assets/news/" + stub

    urls = {item["image"] for item in items if item.get("image")}
    with ThreadPoolExecutor(max_workers=6) as executor:
        converted = dict(zip(urls, executor.map(download, urls)))
    for item in items:
        item["image"] = converted.get(item.get("image"), "")
