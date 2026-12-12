"""从构建后的 WebGL 首帧导出首页的四张 WebP。先构建并运行 node serve.js。"""

import argparse
import base64
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]

# 仅在本地浏览器中替换启动调用。生产脚本不暴露录制入口，也不用读取 GPU 像素。
EXPORT = """
window.readyToExport = () => lowSpecMode ||
  ((!fullProg || prog === fullProg) && skyProgs.cloud && skyProgs.aur);
window.exportFrame = (size) => {
  const [w, h] = size;
  canvas.width = w;
  canvas.height = sceneHDev = h;
  gl.viewport(0, 0, w, h);
  sizeSkyTargets(w, h);
  setU2f("res", U.res, w, h);
  gl.uniform1f(U.sceneH, h);
  todTransitionTS = -1;
  setU1f("tod", U.tod, todFrac(0));
  setU1f("aurHue", U.aurHue, auroraHue);
  setU1f("aurSpeed", U.aurSpeed, auroraSpeed);
  skyTick = 0;
  draw(0);
  if (gl.getError() !== gl.NO_ERROR) throw new Error("WebGL frame export failed");
  return canvas.toDataURL("image/webp", 0.88);
};
return;
"""


def capture(browser, source, mobile, target):
    viewport = (390, 844) if mobile else (1536, 864)
    # 参考卡片为 362×388 和 812×768，以更高分辨率导出，保留相同纵横比。
    size = (724, 776) if mobile else (1015, 960)
    device = "mobile" if mobile else "desktop"
    page = browser.new_page(
        viewport=dict(zip(("width", "height"), viewport)),
        has_touch=mobile, color_scheme="light", reduced_motion="no-preference",
    )
    gate = "lowSpecMode = lowSpecMode || Boolean(perfVetoReason());"
    start = "goLive();\nif (cardMode) heroRevealDone = true;"
    if source.count(gate) != 1 or source.count(start) != 1:
        raise RuntimeError("Hero 启动入口已改动，请检查构建产物和首帧导出脚本。")
    local = source.replace(gate, f"lowSpecMode = {str(mobile).lower()};").replace(start, EXPORT)
    page.route("**/hero/river-hero.js", lambda route: route.fulfill(
        status=200, content_type="application/javascript", body=local,
    ))
    page.goto("http://127.0.0.1:4000/?riverLive", wait_until="domcontentloaded")
    page.wait_for_function("window.readyToExport && !!readyToExport()", timeout=120_000)
    for theme, name in (("light", "intro"), ("dark", "night")):
        page.emulate_media(color_scheme=theme)
        page.wait_for_function("theme => document.documentElement.dataset.theme === theme", arg=theme)
        url = page.evaluate("size => exportFrame(size)", size)
        if not url.startswith("data:image/webp;base64,"):
            raise RuntimeError("浏览器无法导出 WebP")
        file = target / f"{name}-{device}.webp"
        file.write_bytes(base64.b64decode(url.split(",", 1)[1]))
        print(f"{file.name}  {size[0]}×{size[1]}  {file.stat().st_size} B")
    page.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "source" / "hero")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    source = (ROOT / "public/hero/river-hero.js").read_text(encoding="utf-8")
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            channel="msedge", args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        )
        for mobile in (False, True):
            capture(browser, source, mobile, args.output)
        browser.close()


if __name__ == "__main__":
    main()
