"""首页河谷的浏览器回归检查。先构建并运行 node serve.js。"""

from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:4000/"
MONITOR = """
(() => {
  window.stats = { contexts: 0, draws: 0, fast: false, workers: 0 };
  const c = HTMLCanvasElement.prototype, context = c.getContext;
  c.getContext = function(kind, ...args) {
    if (this.id === "asciiRiver" && kind.includes("webgl")) stats.contexts++;
    return context.call(this, kind, ...args);
  };
  const gl = WebGLRenderingContext.prototype;
  const source = gl.shaderSource, draw = gl.drawArrays;
  gl.shaderSource = function(shader, text) {
    if (text.includes("#define u_canyonMaxSteps")) stats.fast = true;
    return source.call(this, shader, text);
  };
  gl.drawArrays = function(...args) {
    if (this.canvas.id === "asciiRiver" && !this.getParameter(this.FRAMEBUFFER_BINDING)) {
      if (stats.draws++ === 0) {
        const p = this.getParameter(this.CURRENT_PROGRAM);
        const value = key => this.getUniform(p, this.getUniformLocation(p, key));
        stats.first = [value("u_boot"), value("u_reveal"), value("u_tod")];
        stats.covered = heroStill.classList.contains("is-shown");
      }
    }
    return draw.apply(this, args);
  };
  window.Worker = class extends Worker {
    constructor(...args) {
      super(...args);
      this.addEventListener("message", e => { if (e.data instanceof Uint8Array) stats.workers++; });
    }
  };
})();
"""


def stopped(page):
    page.wait_for_timeout(300)
    frames = page.evaluate("stats.draws")
    caption = page.locator("#hero h1")
    assert caption.get_attribute("data-playing") is None
    text = caption.inner_text()
    page.wait_for_timeout(450)
    assert page.evaluate("stats.draws") == frames
    assert caption.inner_text() == text
    return frames


def wait_live(page):
    page.wait_for_function("""window.__riverLive && stats.draws >= 2 &&
        !heroStill.classList.contains("is-shown") && !document.querySelector(".hero-motion").hidden""",
        timeout=90_000)


def check(browser, mobile):
    width, height = (390, 844) if mobile else (1536, 864)
    theme = "dark" if mobile else "light"
    page = browser.new_page(viewport={"width": width, "height": height}, color_scheme=theme,
                            reduced_motion="reduce", has_touch=mobile)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script(MONITOR)
    page.goto(URL + "?riverLive", wait_until="load")
    page.wait_for_timeout(350)
    assert page.evaluate("stats.contexts === 0 && heroStill.naturalWidth > 0")
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    caption = page.locator("#hero h1")
    assert caption.inner_text() == "热爱可抵\n岁月漫长"
    assert caption.get_attribute("data-playing") is None
    assert page.locator(".hero-motion").is_hidden()
    poster = page.evaluate("heroStill.currentSrc.split('/').pop()")
    assert poster == ("night-mobile.webp" if mobile else "intro-desktop.webp")
    print(f"{width}×{height}  reduced motion: 0 contexts, {poster}")
    # 另一条启动路径模拟 Worker 被 CSP 禁止，应回退到同一份同步地形。
    if mobile:
        page.evaluate("() => { window.Worker = class { constructor() { throw new Error('blocked') } } }")
    page.emulate_media(reduced_motion="no-preference")
    wait_live(page)
    metrics = page.evaluate("stats")
    assert metrics["covered"] and metrics["first"] == [0, 1, 0 if mobile else 405 / 1440], metrics
    assert metrics["fast"] and metrics["workers"] == (0 if mobile else 1), metrics
    print(f"{width}×{height}  first WebGL frame {metrics}")
    button = page.locator(".hero-motion")
    button.focus()
    page.keyboard.press("Space")
    assert button.get_attribute("aria-label") == "继续动画"
    frames = stopped(page)
    page.keyboard.press("Enter")
    page.wait_for_function(f"stats.draws > {frames}")
    page.evaluate("""() => {
      const spacer = document.createElement('div');
      spacer.style.height = '1500px';
      document.body.append(spacer);
      scrollTo(0, document.body.scrollHeight);
    }""")
    page.wait_for_function("hero.getBoundingClientRect().bottom < 0")
    frames = stopped(page)
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_function(f"stats.draws > {frames}")
    page.emulate_media(color_scheme="light" if mobile else "dark")
    page.wait_for_function("riverHeroState().tod > 0.27" if mobile else "riverHeroState().tod < 0.01")
    page.emulate_media(reduced_motion="reduce")
    page.wait_for_function('heroStill.classList.contains("is-shown") && heroStill.naturalWidth > 0')
    frames = stopped(page)
    page.emulate_media(reduced_motion="no-preference")
    wait_live(page)
    assert page.evaluate("stats.draws") > frames
    page.evaluate("""() => {
      window.loss = asciiRiver.getContext('webgl').getExtension('WEBGL_lose_context');
      loss.loseContext();
    }""")
    page.wait_for_function("heroStill.classList.contains('is-shown')")
    page.wait_for_timeout(500)
    page.evaluate("loss.restoreContext()")
    wait_live(page)
    print(f"{width}×{height}  WebGL context restored")
    page.evaluate("riverFreezeHero()")
    page.wait_for_function("asciiRiver.hidden && heroStill.naturalWidth > 0")
    expected = "intro-mobile.webp" if mobile else "night-desktop.webp"
    assert page.evaluate("heroStill.currentSrc").endswith(expected)
    # The low-power background must not retire the typewriter or its controls.
    assert button.is_visible()
    page.wait_for_function("document.querySelector('#hero [data-caret=hold]')", timeout=8500)
    complete = caption.inner_text()
    page.wait_for_function("t => document.querySelector('#hero h1').innerText !== t", arg=complete, timeout=5000)
    button.focus()
    page.keyboard.press("Space")
    stopped(page)
    assert not errors, errors
    print(f"{width}×{height}  keyboard, visibility, theme, reduced motion and typing after GPU release passed")
    page.close()


def main():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            channel="msedge", args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        )
        for mobile in (False, True):
            check(browser, mobile)
        browser.close()


if __name__ == "__main__":
    main()
