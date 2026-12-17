"""足球日报新闻翻译与同源缩略图。"""

from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from io import BytesIO
import json
import os
from pathlib import Path
import re
from urllib.parse import urlsplit
from urllib.error import HTTPError
from urllib.request import HTTPRedirectHandler, Request, build_opener, urlopen


def _deepl(corpus, key):
    """DeepL: 免费版密钥以 :fx 结尾, 走 api-free; 其余走专业版接口。"""
    host = "api-free.deepl.com" if key.strip().endswith(":fx") else "api.deepl.com"
    request = Request(
        f"https://{host}/v2/translate",
        json.dumps({"text": corpus, "target_lang": "ZH-HANS", "source_lang": "EN"}).encode("utf-8"),
        {"Authorization": "DeepL-Auth-Key " + key.strip(), "Content-Type": "application/json"},
        method="POST",
    )
    with urlopen(request, timeout=15) as response:
        return [entry.get("text", "") for entry in json.load(response)["translations"]]


def _google(corpus):
    """无密钥兜底: Google 翻译网页版的公开接口, 逐条并发请求。
    被限流时返回的是 HTML 验证页, json 解析失败即视为整体失败。"""
    from urllib.parse import quote

    def one(text):
        url = ("https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q="
               + quote(text))
        with urlopen(Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=12) as response:
            data = json.load(response)
        return "".join(part[0] for part in data[0] if part and part[0])

    with ThreadPoolExecutor(max_workers=6) as pool:
        return list(pool.map(one, corpus))


def translate_news(items):
    """英文标题与摘要译成简体中文。有 DEEPL_API_KEY 用 DeepL, 没有或失败时用 Google 网页接口,
    都失败才保留原题并标「英」。每一步都在日志里写明结果, 便于在 Actions 里排查。"""
    key = os.environ.get("DEEPL_API_KEY", "")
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
    if not texts:
        return
    corpus = list(texts)[:50]
    engines = ([("DeepL", lambda: _deepl(corpus, key))] if key.strip() else []) + [("Google", lambda: _google(corpus))]
    if not key.strip():
        print("未配置 DEEPL_API_KEY，改用 Google 网页翻译接口。")
    for name, run in engines:
        try:
            result = run()
        except HTTPError as error:
            print(f"新闻翻译 {name} 失败：HTTP {error.code}")
            continue
        except (OSError, ValueError, KeyError, TypeError) as error:
            print(f"新闻翻译 {name} 失败：{type(error).__name__}")
            continue
        if len(result) != len(corpus):
            print(f"新闻翻译 {name} 返回条数不符，跳过。")
            continue
        done = 0
        for original, translated in zip(corpus, result):
            value = (translated or "").strip()
            if not value:
                continue
            done += 1
            for item, field in texts[original]:
                item[field] = value
                if field == "title":
                    item["english"] = False
        print(f"新闻翻译 {name}：{done}/{len(corpus)} 条。")
        return
    print("新闻翻译暂不可用，保留原题。")


def allowed_image(url):
    parsed = urlsplit(url)
    host = parsed.hostname or ""
    if parsed.scheme != "https" or parsed.username or parsed.password:
        return False
    # Sky / BBC 新闻图, ESPN 赛后头图与视频缩略图
    return (host.endswith(".365dm.com") or host in ("ichef.bbci.co.uk", "a.espncdn.com", "espnmedia-cdn.akamaized.net"))


class ImageRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not allowed_image(newurl):
            return None
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def news_thumbnails(items, directory, size=(640, 360)):
    """把外链图转成同源 WebP。size 不同的同一张图分开存, 失败时清空 image。"""
    root = Path(directory)

    def download(url):
        if not allowed_image(url):
            return url if urlsplit(url).scheme == "https" else ""
        key = url if size == (640, 360) else f"{url}#{size[0]}x{size[1]}"
        stub = sha256(key.encode("utf-8")).hexdigest()[:24] + ".webp"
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
                    image.thumbnail(size, Image.Resampling.LANCZOS)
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
