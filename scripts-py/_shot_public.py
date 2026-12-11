"""截图 Hexo public/ 的页面。预览服务使用 node serve.js。"""

import argparse
import os
from datetime import datetime, timezone, timedelta
from pathlib import Path

from playwright.sync_api import sync_playwright


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("legacy", nargs="*")
    parser.add_argument("--path", action="append", help="站内路径，可重复")
    parser.add_argument("--output", type=Path, default=Path(os.getenv("BACKUP_DIR", "D:/WorkBuddy-Outputs/Football-Daily")))
    parser.add_argument("--base", default="http://127.0.0.1:4000")
    parser.add_argument("--dark", action="store_true")
    parser.add_argument("--reduce-motion", action="store_true")
    parser.add_argument("--full-page", action="store_true")
    parser.add_argument("--menu", action="store_true", help="另截一次已展开的手机导航")
    args = parser.parse_args()

    args.output.mkdir(parents=True, exist_ok=True)
    paths = args.path
    if paths is None:
        today = datetime.now(timezone(timedelta(hours=8))).date().isoformat()
        date = next((arg for arg in args.legacy if "-" in arg), today)
        dates_path = date.replace("-", "/")
        editions = [arg for arg in args.legacy if arg in ("morning", "evening")] or ["morning"]
        paths = [f"/{dates_path}/football-{edition}-{date}/" for edition in editions]
        args.full_page = True

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="msedge")
        for route in paths:
            label = route.strip("/").split("/")[-1].removesuffix(".html") or "home"
            for width, height in ((1536, 864), (390, 844)):
                page = browser.new_page(
                    viewport={"width": width, "height": height},
                    color_scheme="dark" if args.dark else "light",
                    reduced_motion="reduce" if args.reduce_motion else "no-preference",
                    has_touch=width < 500,
                )
                response = page.goto(args.base.rstrip("/") + route, wait_until="domcontentloaded")
                if response is None or not response.ok:
                    raise RuntimeError(f"无法访问 {route}: {getattr(response, 'status', None)}")
                page.evaluate("Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 3500))])")
                if args.full_page:
                    page.evaluate("""async () => {
                      for (let y = innerHeight; y < document.body.scrollHeight; y += innerHeight) {
                        window.scrollTo(0, y);
                        await new Promise(r => setTimeout(r, 1200));
                      }
                      window.scrollTo(0, 0);
                    }""")
                page.wait_for_timeout(400)
                out = args.output / f"{label}-{width}x{height}.png"
                page.screenshot(path=out, full_page=args.full_page, timeout=15000)
                metrics = page.evaluate("({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth, h1: document.querySelectorAll('h1').length })")
                print(f"{out}: {metrics}")
                if args.menu and width == 390:
                    page.get_by_role("button", name="打开菜单").click()
                    page.screenshot(path=args.output / f"{label}-{width}x{height}-menu.png")
                page.close()
        browser.close()


if __name__ == "__main__":
    main()
