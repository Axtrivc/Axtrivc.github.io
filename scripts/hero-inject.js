/**
 * Hero 注入 v13「单 pipeline + 原生滚动」(2026-06-27)
 *
 * 基于 river.ai 性能分析重写：
 *   ✅ 单 GPU pipeline（shader rAF，无第二个 rAF）
 *   ✅ 原生滚动（无 wheel/touch/keyboard hijack）
 *   ✅ 零 CSS 变量 transform（无 calc() 每帧重算）
 *   ✅ hero 绝对定位 100dvh + main margin-top 100dvh
 *   ✅ scrollY >= vh（hero 完全滚出视口）→ hero-released → hero display:none
 *   ✅ body 深蓝兜底，防止下滑过程中露出白色背景
 *   ✅ 滚回顶部 → hero 重新显示
 *
 * 保留：
 *   - hero shader（river-hero.js 自己的 rAF，40fps cap）
 *   - nav 透明背景 + 白字（hero 阶段）
 *   - nav 主题色（released 阶段）
 *   - widget 隐藏/显示切换
 *   - 左下角 typed 副标题（纯 CSS animation，无 setTimeout）
 */
const fs = require('fs');
const path = require('path');

// 构建期取 git 短哈希做 river-hero.js 版本号 (与 footer-river-inject.js 同一做法,
// cache-bust.js 同思路), git 不可用(如解压源码包构建)时降级为时间戳兜底
const HERO_JS_VER = (function () {
  try {
    return require('child_process').execSync('git rev-parse --short HEAD',
      { cwd: hexo.base_dir, encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] }).trim();
  } catch (e) {
    return String(Date.now());
  }
})();

// 剥离预览壳的 .tod-debug 调参面板(id="debugBar"): 面板是 source/hero/index.html
// 预览壳专用的渲染调参工具, 不能随 hero section 原样注入线上首页 —— hero-released
// 后无 display:none 兜底, 会以 fixed 定位露出且可点, 访客拉满参数可卡死会话。
// 只动注入产物(预览壳本体不动); 面板内部嵌套 div, 用 <div>/</div> 配对计数定位
// 结束标签, 勿改成非贪婪正则一刀切(会截断在首个 </div> 上误伤相邻节点)。
function stripTodDebugPanel(sectionHtml) {
  const openMatch = sectionHtml.match(/<div\b[^>]*\btod-debug\b[^>]*>/);
  if (!openMatch) return sectionHtml;
  const divTag = /<\/?div\b[^>]*>/g; // [^>]*> 让 m[0] 吃完整标签(含右尖括号), 勿只配 </div 剩个 '>'
  divTag.lastIndex = openMatch.index + openMatch[0].length;
  let depth = 1;
  let closeEnd = -1;
  let m;
  while ((m = divTag.exec(sectionHtml)) !== null) {
    depth += m[0].charCodeAt(1) === 47 ? -1 : 1; // 47 = '/', 即 </div
    if (depth === 0) {
      closeEnd = m.index + m[0].length;
      break;
    }
  }
  if (closeEnd < 0) {
    hexo.log.warn('[hero-inject] .tod-debug 未找到配对结束标签, 本次注入保留原样, 需人工检查');
    return sectionHtml;
  }
  // 连同行首缩进与行尾换行一并剥掉, 避免注入产物里留空行
  let start = openMatch.index;
  while (start > 0 && (sectionHtml.charCodeAt(start - 1) === 32 || sectionHtml.charCodeAt(start - 1) === 9)) start--;
  let end = closeEnd;
  if (sectionHtml.charCodeAt(end) === 13 && sectionHtml.charCodeAt(end + 1) === 10) end += 2;
  else if (sectionHtml.charCodeAt(end) === 10) end += 1;
  return sectionHtml.slice(0, start) + sectionHtml.slice(end);
}

hexo.extend.filter.register('after_render:html', function (data) {
  if (!data || typeof data !== 'string') return data;

  if (data.indexOf('id="asciiRiver"') !== -1) return data;

  const hasFullPage = data.indexOf('full_page') !== -1;

  const canonicalMatch = data.match(/canonical["']?\s*href=["']([^"']+)["']/);
  if (!canonicalMatch) {
    // 门槛静默失败可见化: 首页特征命中但 canonical 缺失时, 在构建日志留痕
    if (hasFullPage) hexo.log.warn('[hero-inject] 跳过注入: 页面含 full_page 首页特征, 但未匹配到 canonical 链接');
    return data;
  }
  const canonical = canonicalMatch[1];
  // 支持自定义域 axtrivc.com 与旧 github.io 域(绑定主域名后 canonical 变为 axtrivc.com,必须放行)
  // 左边界限定协议/域名起点, 防止 evil-axtrivc.com 这类同后缀域名误放行
  if (!/(?:^|\/\/)(?:www\.)?(?:axtrivc\.github\.io|axtrivc\.com)\/(?:index\.html)?$/.test(canonical)) {
    if (hasFullPage) hexo.log.warn('[hero-inject] 跳过注入: 页面含 full_page 首页特征, 但 canonical 不是首页: ' + canonical);
    return data;
  }

  if (!hasFullPage) return data;
  if (data.indexOf('</header>') === -1 || data.indexOf('</head>') === -1 || data.indexOf('</body>') === -1) return data;

  const heroHtmlPath = path.join(hexo.source_dir, 'hero', 'index.html');
  if (!fs.existsSync(heroHtmlPath)) {
    hexo.log.warn('[hero-inject] source/hero/index.html not found');
    return data;
  }
  const heroSrc = fs.readFileSync(heroHtmlPath, 'utf8');

  const sectionMatch = heroSrc.match(/<section class="hero"[\s\S]*?<\/section>/);
  if (!sectionMatch) return data;
  const heroSection = stripTodDebugPanel(sectionMatch[0])
    .replace('src="hero-static.webp"', 'src="/hero/hero-static.webp"');

  const styleMatch = heroSrc.match(/<style>([\s\S]*?)<\/style>/);
  let heroCss = styleMatch ? styleMatch[1] : '';

  heroCss = heroCss
    .replace(/^\s*html,\s*body\s*\{[^}]*\}\s*$/gm, '')
    .replace(/^\s*\*,\s*\*::before,\s*\*::after\s*\{[^}]*\}\s*$/gm, '');

  // ═══════════════════════════════════════════════════════════════
  // v13 CSS：零 CSS 变量、零 calc() transform、零 hijack
  // ═══════════════════════════════════════════════════════════════
  heroCss += `

/* ══ v13 单 pipeline + 原生滚动 ══
 * hero-shell: 绝对定位 100dvh, z-index 0 (背景层)
 * main: margin-top 100dvh, z-index 1 (前景层, 白底)
 * nav: fixed top, z-index 1200 (overlay)
 * 无 CSS 变量, 无 calc() transform, 无 hijack
 * ═════════════════════════════════════════════════════════════ */

/* hero-shell：绝对定位占 100dvh + 尾部溶解区(--hero-tail)，在文档流中 */
.hero-shell {
  position: relative;
  top: auto;
  left: auto;
  width: 100%;
  height: calc(100dvh + var(--hero-tail, 240px));
  overflow: hidden;
  background: #0E2F7E;
  margin: 0;
  padding: 0;
  z-index: 0;
  pointer-events: none;
}
.hero-shell > section.hero {
  position: relative;
  height: 100%;
  width: 100%;
  overflow: hidden;
  /* 底色由 index.html 的 .hero 规则提供: 场景深蓝 → 尾部 --page-bg 渐变,
     作为 placeholder/still 羽化后的兜底, 与 canvas 尾部溶白同色无阶跃 */
}
.hero-shell, .hero-shell * {
  font-family: -apple-system, BlinkMacSystemFont, "Inter Tight", "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* ── hero 底部 → 页面内容 渐进过渡 v9（2026-08-07）──
 * v9: 过渡并入 hero 动画本体 —— canvas 向下延伸 --hero-tail(见 source/hero/
 * index.html :root), 尾部在 river-hero.js shader 内溶解到 --page-bg(smoothstep,
 * 底部 = 纯页面色)。不再有独立渐变带/桥接层/取样逻辑, 结构上不存在两个渲染面
 * 的接边。placeholder/still 的羽化兜底 mask 在 index.html(渐隐露 .hero 底色渐变)。 */

/* canvas：独立 GPU 层 */
.hero-shell canvas.hero-ascii {
  transform: translateZ(0);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

/* hero 内部文字：静态定位，无 transform 动画；bottom 抬高 --hero-tail 避开尾部溶解区 */
.hero-text {
  position: absolute;
  bottom: calc(var(--hero-tail, 240px) + clamp(20px, 4vw, 56px));
  left: clamp(20px, 4vw, 56px);
  right: clamp(20px, 4vw, 56px);
  z-index: 3;
  pointer-events: none;
  color: rgba(255, 255, 255, 0.95);
}

/* ── main：紧跟 hero 下方，z-index 1，底色跟随主题页面色 --page-bg ── */
body.hero-page-active main {
  position: relative;
  z-index: 1;
  margin-top: 0;
  background: var(--page-bg, #faf8f5);
}
body.hero-released .hero-shell {
  pointer-events: none !important;
}
body.hero-released main {
  margin-top: 0;
  background: var(--page-bg, #faf8f5);
}

/* ── 2026-06-30 修复：覆盖 butterfly 的 #web_bg 白底 ──
   真因：butterfly 主题注入 <div id="web_bg" style="background:#FFFFFF; position:fixed; z-index:-1">，
   它在 body 和内容之间，遮住 body 的深蓝色。任何 hero ↔ main 过渡缝隙、亚像素间隙都暴露 #FFFFFF。
   修复：hero 阶段把 #web_bg 改成深蓝，与 body 同色；离开 hero 阶段恢复白色（正常浏览）。 */
body.hero-page-active #web_bg {
  background-color: #0E2F7E !important;
}
body.hero-released #web_bg {
  background-color: var(--page-bg, #FAF8F5) !important;
}

/* ── nav：hero 阶段透明 + 白字 ── */
body.hero-page-active #nav,
body.hero-page-active #page-header.full_page #nav {
  opacity: 1 !important;
  visibility: visible !important;
  display: flex !important;
  flex-direction: row !important;
  justify-content: space-between !important;
  position: fixed !important;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  z-index: 1200;
  background: transparent !important;
  background-image: none !important;
  box-shadow: none !important;
  padding: 0 20px;
  align-items: center;
  transform: translateZ(0);
}
body.hero-page-active #nav a,
body.hero-page-active #nav .site-name,
body.hero-page-active #nav a.site-page,
body.hero-page-active #nav span.site-page,
body.hero-page-active #nav #toggle-menu,
body.hero-page-active #nav .menus a,
body.hero-page-active #nav .menus_item a {
  color: rgba(255, 255, 255, 0.92) !important;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.55), 0 0 12px rgba(80, 180, 130, 0.25);
  transition: color 0.2s ease;
}
body.hero-page-active #nav a:hover,
body.hero-page-active #nav span.site-page:hover,
body.hero-page-active #nav .menus a:hover {
  color: var(--theme-accent-current, #07C160) !important;
  text-shadow: 0 0 14px color-mix(in srgb, var(--theme-accent-current, #07C160) 60%, transparent);
}

/* hero 阶段隐藏 page-header banner */
body.hero-page-active #page-header.full_page {
  position: relative;
  height: 0;
  overflow: hidden;
}
body.hero-page-active #page-header.full_page #site-info,
body.hero-page-active #page-header.full_page #scroll-down,
body.hero-page-active #site-info,
body.hero-page-active #scroll-down {
  display: none !important;
}
body.hero-released #page-header.full_page {
  height: auto;
  overflow: visible;
}
body.hero-released #site-info,
body.hero-released #scroll-down {
  display: block !important;
}

/* nav 内 logo */
body.hero-page-active #blog-info,
body.hero-page-active #nav #blog-info {
  display: flex !important;
  visibility: visible !important;
  opacity: 1 !important;
  flex-shrink: 0;
  margin-right: 20px;
  position: relative;
  left: 0;
}
body.hero-page-active #blog-info .site-name,
body.hero-page-active #blog-info a,
body.hero-page-active #nav .site-name {
  color: #ffffff !important;
  font-weight: 700 !important;
  text-shadow: 0 1px 2px rgba(0,0,0,0.3) !important;
}
body.hero-page-active #menus {
  display: flex !important;
  align-items: center;
  background: transparent !important;
  height: 60px;
  visibility: visible !important;
  opacity: 1 !important;
  pointer-events: auto !important;
}

/* ── hero 阶段隐藏 fixed widget ── */
body.hero-page-active:not(.hero-released) #music-bar,
body.hero-page-active:not(.hero-released) #music-panel,
body.hero-page-active:not(.hero-released) #rightside,
body.hero-page-active:not(.hero-released) #go-up,
body.hero-page-active:not(.hero-released) #rightside-config,
body.hero-page-active:not(.hero-released) #axtrivc-fab,
body.hero-page-active:not(.hero-released) .fab-publish,
body.hero-page-active:not(.hero-released) #announcement-bg,
body.hero-page-active:not(.hero-released) .announcement,
body.hero-page-active:not(.hero-released) .card-announcement {
  opacity: 0 !important;
  visibility: hidden !important;
  pointer-events: none !important;
}

/* 释放后：恢复 widget */
body.hero-released #music-bar,
body.hero-released #music-panel.show,
body.hero-released #rightside,
body.hero-released #axtrivc-fab {
  opacity: 1 !important;
  visibility: visible !important;
  pointer-events: auto !important;
}

/* 释放后：nav 恢复主题色 */
body.hero-released #nav,
body.hero-released #page-header.full_page #nav {
  background: var(--theme-nav-current, rgba(255, 255, 255, 0.94)) !important;
  background-image: none !important;
}
body.hero-released #nav a,
body.hero-released #nav .site-name,
body.hero-released #nav a.site-page,
body.hero-released #nav span.site-page,
body.hero-released #nav #toggle-menu {
  color: var(--theme-nav-text-current, var(--theme-text-current, #1a1a1a)) !important;
  text-shadow: none !important;
}

/* 主列表外壳透明；卡片与侧栏保留当前主题的表面、边框和阴影。 */
body.hero-page-active #recent-posts {
  background: transparent !important;
}

body.hero-page-active {
  background: #0E2F7E;
  overflow-x: hidden;
  overflow-y: auto;
}
body.hero-released {
  background: var(--page-bg, #faf8f5);
}

/* ── 左下角 typed 副标题（纯 CSS animation，无 setTimeout） ── */
.hero-typed-wrap {
  position: absolute;
  left: clamp(20px, 4vw, 56px);
  bottom: calc(var(--hero-tail, 240px) + clamp(8px, 1.6vw, 22px));
  z-index: 5;
  color: rgba(255, 255, 255, 0.88);
  font-family: -apple-system, "PingFang SC", "Microsoft YaHei", "Noto Serif SC", serif;
  font-size: 15px;
  font-weight: 300;
  letter-spacing: 0.04em;
  pointer-events: none;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.6), 0 0 14px rgba(80, 180, 130, 0.22);
  max-width: 56ch;
}
.hero-typed-wrap .hero-typed-prefix {
  color: color-mix(in srgb, var(--theme-accent-current, #07C160) 85%, transparent);
  margin-right: 0.4em;
  font-weight: 400;
}
.hero-typed-wrap .hero-typed-cursor {
  display: inline-block;
  width: 2px;
  height: 1.1em;
  margin-left: 2px;
  background: color-mix(in srgb, var(--theme-accent-current, #07C160) 95%, transparent);
  vertical-align: -0.15em;
  animation: heroTypedBlink 1.05s steps(2, start) infinite;
  box-shadow: 0 0 8px color-mix(in srgb, var(--theme-accent-current, #07C160) 55%, transparent);
}
@keyframes heroTypedBlink {
  0%, 100% { opacity: 1; }
  50%      { opacity: 0; }
}
@media (max-width: 768px) {
  .hero-typed-wrap { left: 16px; bottom: calc(var(--hero-tail, 240px) + 18px); font-size: 13px; max-width: 70vw; }
}

/* ══ v13.1 动效收尾(2026-08-28) ══
 * ① hero→released 状态切换不再硬切: nav 底色/字色、body/#web_bg 背景、
 *    挂件(音乐条/rightside)透明度全部带过渡。这些都是场景上方的遮罩层,
 *    不触碰 shader 输出,尾部溶解边界(硬约束)不受影响。
 * ② 滚动离场: 开始滚动(scrollY>60)后 body.hero-leaving,typed 文案与
 *    .hero-text 渐隐上浮、滚动提示光线同步淡出;回顶(scrollY<=60)恢复。
 * ③ 滚动提示光线: 场景底部居中一条竖光带循环下滑,纯 CSS 动画,
 *    prefers-reduced-motion 直接不渲染。 */

body.hero-page-active {
  transition: background-color .5s ease;
}
body.hero-page-active #web_bg {
  transition: background-color .5s ease;
}
body.hero-page-active #nav {
  transition: background-color .45s ease, box-shadow .45s ease;
}
body.hero-page-active #nav a,
body.hero-page-active #nav .site-name,
body.hero-page-active #nav a.site-page,
body.hero-page-active #nav span.site-page {
  transition: color .25s ease, text-shadow .25s ease;
}
body.hero-page-active #rightside,
body.hero-page-active #music-bar {
  transition: opacity .45s ease, visibility .45s ease;
}

/* 滚动离场渐隐 */
.hero-typed-wrap {
  transition: opacity .5s ease, translate .5s ease;
}
body.hero-leaving .hero-typed-wrap {
  opacity: 0;
  translate: 0 12px;
}
.hero-text {
  transition: opacity .5s ease;
}
body.hero-leaving .hero-text {
  opacity: 0;
}

/* 底部滚动提示光线 */
.hero-scroll-hint {
  position: absolute;
  left: 50%;
  bottom: calc(var(--hero-tail, 240px) + 30px);
  width: 1px;
  height: 54px;
  margin-left: -0.5px;
  z-index: 5;
  pointer-events: none;
  background: rgba(255, 255, 255, 0.16);
  border-radius: 1px;
  overflow: hidden;
  transition: opacity .45s ease;
}
.hero-scroll-hint::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 42%;
  border-radius: 1px;
  background: linear-gradient(180deg,
    transparent,
    rgba(255, 255, 255, 0.85) 45%,
    rgba(125, 235, 170, 0.95) 82%,
    transparent);
  transform: translateY(-110%);
  animation: heroScrollHint 2.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
}
@keyframes heroScrollHint {
  0%   { transform: translateY(-110%); }
  62%  { transform: translateY(260%); }
  100% { transform: translateY(260%); }
}
body.hero-leaving .hero-scroll-hint {
  opacity: 0;
}
@media (max-width: 768px) {
  /* 窄屏隐藏: typed 文案最长 70vw,长句会伸到屏幕中线,
     居中的提示线会被误读成打字光标;触屏不缺下滑暗示 */
  .hero-scroll-hint { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .hero-scroll-hint { display: none; }
  .hero-typed-wrap { transition: none; }
  .hero-typed-cursor { animation: none; }
}
`;

  const heroStyleTag = `<style id="hero-inline-css">\n${heroCss}\n</style>`;
  let content = data.replace('</head>', heroStyleTag + '\n</head>');

  // ═══════════════════════════════════════════════════════════════
  // typed 副标题 HTML（打字逻辑在下方 heroJs, 分阶段 setTimeout 控速）
  // ═══════════════════════════════════════════════════════════════
  const typedHtml = `
<div class="hero-scroll-hint" aria-hidden="true"></div>
<div class="hero-typed-wrap" id="hero-typed-wrap" aria-hidden="true">
  <span class="hero-typed-prefix">// </span><span class="hero-typed-text" id="hero-typed-text"></span><span class="hero-typed-cursor"></span>
</div>
`;

  const heroWrapped = `<div class="hero-shell">\n${heroSection}\n${typedHtml}\n</div>`;

  content = content.replace(
    '</header>',
    '</header>\n\n' + heroWrapped + '\n'
  );

  // ═══════════════════════════════════════════════════════════════
  // v13 极简 JS：原生滚动 + scroll 监听切换 hero-released
  // 无 hijack, 无 RAF, 无 preventDefault
  // ═══════════════════════════════════════════════════════════════
  const heroJs = `
<script>
(function() {
  'use strict';
  var body = document.body;
  var vh = window.innerHeight;
  var released = false;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // typed 副标题（分阶段 setTimeout: 打字 150ms/字, 停留 1s, 删除 70ms/字）
  // 文案池 90 条不重复, 每次访问洗牌随机播放, 一轮播完前不重复
  var lines = [
    '水满则溢，月盈则亏',
    '行到水穷处,坐看云起时',
    '欲穷千里目,更上一层楼',
    '人生若只如初见,何事秋风悲画扇',
    '山重水复疑无路,柳暗花明又一村',
    '海内存知己,天涯若比邻',
    '长风破浪会有时,直挂云帆济沧海',
    '会当凌绝顶,一览众山小',
    '天生我材必有用,千金散尽还复来',
    '仰天大笑出门去,我辈岂是蓬蒿人',
    '竹杖芒鞋轻胜马,一蓑烟雨任平生',
    '且将新火试新茶,诗酒趁年华',
    '人间有味是清欢',
    '一点浩然气,千里快哉风',
    '落霞与孤鹜齐飞,秋水共长天一色',
    '星垂平野阔,月涌大江流',
    '大漠孤烟直,长河落日圆',
    '春江潮水连海平,海上明月共潮生',
    '青山依旧在,几度夕阳红',
    '采菊东篱下,悠然见南山',
    '纸上得来终觉浅,绝知此事要躬行',
    '问渠那得清如许,为有源头活水来',
    '不畏浮云遮望眼,自缘身在最高层',
    '沉舟侧畔千帆过,病树前头万木春',
    '千淘万漉虽辛苦,吹尽狂沙始到金',
    '千磨万击还坚劲,任尔东西南北风',
    '不要人夸好颜色,只留清气满乾坤',
    '等闲识得东风面,万紫千红总是春',
    '沾衣欲湿杏花雨,吹面不寒杨柳风',
    '窗含西岭千秋雪,门泊东吴万里船',
    '劝君更尽一杯酒,西出阳关无故人',
    '桃花潭水深千尺,不及汪伦送我情',
    '孤帆远影碧空尽,唯见长江天际流',
    '明月松间照,清泉石上流',
    '人闲桂花落,夜静春山空',
    '夜来风雨声,花落知多少',
    '路漫漫其修远兮,吾将上下而求索',
    '莫愁前路无知己,天下谁人不识君',
    '读书不觉已春深,一寸光阴一寸金',
    '黑发不知勤学早,白首方悔读书迟',
    '少年易老学难成,一寸光阴不可轻',
    '梅须逊雪三分白,雪却输梅一段香',
    '小舟从此逝,江海寄余生',
    '此中有真意,欲辨已忘言',
    '古今多少事,都付笑谈中',
    '两个黄鹂鸣翠柳,一行白鹭上青天',
    '独在异乡为异客,每逢佳节倍思亲',
    '春眠不觉晓,处处闻啼鸟',
    '抽刀断水水更流,举杯消愁愁更愁',
    '三更灯火五更鸡,正是男儿读书时',
    '记录生活,分享思考',
    '生活不止眼前的代码,还有远方的诗和球场',
    '记录每一个灵光乍现的瞬间',
    '保持热爱,奔赴山海',
    '种一棵树最好的时间是十年前,其次是现在',
    '人生没有白走的路,每一步都算数',
    '愿你出走半生,归来仍是少年',
    '心之所向,素履以往',
    '生如逆旅,一苇以航',
    '凡是过往,皆为序章',
    '星光不问赶路人,时光不负有心人',
    '少年不惧岁月长,彼方尚有荣光在',
    '知足且坚定,温柔且上进',
    '把日子过成诗,把代码写成歌',
    '在代码与足球之间,找到生活的平衡',
    '凌晨的 bug 和清晨的球场,都是青春',
    '足球是圆的,一切皆有可能',
    '不到终场哨响,绝不轻言放弃',
    '每一个不曾起舞的日子,都是对生命的辜负',
    '慢慢来,比较快',
    '今天的 bug,是明天的经验',
    '先让它跑起来,再让它跑得好',
    '代码如诗,简洁即美',
    'Hola, mundo. 你好,世界',
    '¡Vamos! 加油!',
    'El fútbol es vida. 足球即生活',
    'Poco a poco, se va lejos. 慢慢来,走得远',
    '塞翁失马,焉知非福',
    '西语、代码、足球,三倍的快乐',
    '一天一行代码,一天一个单词',
    '把每一篇博客,都当作写给未来的信',
    '少年心事当拏云',
    '热爱可抵岁月漫长',
    '自律给我自由',
    '跑起来,就有风',
    '山高路远,看世界,也找自己',
    '风物长宜放眼量',
    '永远相信美好的事情即将发生'
  ].map(function (line) { return line.replace(/,/g, '，'); });
  var el = document.getElementById('hero-typed-text');
  if (el && reduceMotion) {
    el.textContent = lines[0];
  }
  if (el && !reduceMotion) {
    // Fisher-Yates 洗牌: 每轮顺序随机且不重复
    for (var i = lines.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = lines[i]; lines[i] = lines[j]; lines[j] = tmp;
    }
    var li = 0, ci = 0;
    var TYPE_MS = 150, DELETE_MS = 70, HOLD_MS = 1000, GAP_MS = 600;
    function typeLine() {
      var line = lines[li % lines.length];
      if (ci <= line.length) {
        el.textContent = line.slice(0, ci);
        ci++;
        setTimeout(typeLine, TYPE_MS);
      } else {
        setTimeout(eraseLine, HOLD_MS);
      }
    }
    function eraseLine() {
      if (ci >= 0) {
        el.textContent = lines[li % lines.length].slice(0, ci);
        ci--;
        setTimeout(eraseLine, DELETE_MS);
      } else {
        li++;
        ci = 0; // 修复：eraseLine 退出时 ci=-1，若不重置，typeLine 首帧会执行
                // line.slice(0, -1)，导致新行【末字被砍的全文】闪现一帧再清空。
                // 重置为 0 后，typeLine 首帧为 slice(0,0)=""，干净地从头逐字。
        setTimeout(typeLine, GAP_MS);
      }
    }
    typeLine();
  }


  // scroll 监听：scrollY >= vh（hero 完全滚出视口）→ released
  // 修复：原 0.5vh 触发太早，hero display:none 后 main 还没到 viewport 顶部，
  // 中间露出 body 白色背景。改为 hero 完全滚出才释放，并用 body 深蓝兜底。
  // v13.1: scrollY>60 → hero-leaving,typed 文案与滚动提示光线渐隐离场,
  // 回顶(<=60)恢复;bfcache/恢复滚动位置由初始 onScroll() 同步一次兜底。
  var leaving = false;
  function onScroll() {
    var sy = window.scrollY;
    if (!leaving && sy > 60) {
      leaving = true;
      body.classList.add('hero-leaving');
    } else if (leaving && sy <= 60) {
      leaving = false;
      body.classList.remove('hero-leaving');
    }
    if (!released && sy >= vh) {
      released = true;
      body.classList.add('hero-released');
    } else if (released && sy < 50) {
      released = false;
      body.classList.remove('hero-released');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function() {
    vh = window.innerHeight;
  }, { passive: true });
  // 浏览器恢复滚动位置 / bfcache 返回时, 页面可能一加载就在 hero 之下:
  // 立即同步一次状态, 避免 hero-page-active 残留 (透明 nav/深蓝背景) 直到手动滚动
  onScroll();
  window.addEventListener('pageshow', onScroll);
})();
</script>
`;

  const scriptMatch = heroSrc.match(/<script src="river-hero\.js"[^>]*><\/script>/);
  const heroScriptTag = scriptMatch ? scriptMatch[0].replace('src="river-hero.js"', 'src="/hero/river-hero.js?v=' + HERO_JS_VER + '"') : '';

  // 定位必须用原始标签 scriptMatch[0] — heroScriptTag 是改写后的版本, 在源文件里找不到
  const afterScriptIdx = scriptMatch
    ? heroSrc.indexOf(scriptMatch[0]) + scriptMatch[0].length
    : 0;
  const inlineScriptMatch = heroSrc.slice(afterScriptIdx).match(/<script>[\s\S]*?<\/script>/);
  // .tod-debug 面板已从注入产物剥离, 预览壳内联脚本对 #dbgToggle 的绑定没有空值
  // 守卫, 直接注入会在首页抛 TypeError 并杀死其后的静态打字机兜底 —— 注入前补上。
  // (bindSlider 自带 if (!el || !lab) return; 点击回调里的 dbgGrid 随按钮一起消失,
  // 不会被触达; 只改注入产物, 预览壳脚本不动)
  const heroInitScript = inlineScriptMatch
    ? inlineScriptMatch[0].replace(
        "document.getElementById('dbgToggle').addEventListener",
        "var __dbgToggle = document.getElementById('dbgToggle'); if (__dbgToggle) __dbgToggle.addEventListener"
      )
    : '';

  const heroScripts = heroScriptTag + '\n' + heroInitScript + heroJs;
  content = content.replace('</body>', heroScripts + '\n</body>');

  // mobile sidebar fix
  const sidebarFix = `
<script>
(function () {
  function bindMobileSidebar() {
    var toggleMenu = document.getElementById('toggle-menu');
    var sidebar = document.getElementById('sidebar-menus');
    var menuMask = document.getElementById('menu-mask');
    if (!toggleMenu || !sidebar) return;
    if (toggleMenu.dataset.heroFixed) return;
    toggleMenu.dataset.heroFixed = '1';
    toggleMenu.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      sidebar.classList.add('open');
      if (menuMask) {
        menuMask.style.cssText = 'display:block;animation:to_show 0.5s';
      }
      document.body.style.overflow = 'hidden';
    });
    if (menuMask) {
      menuMask.addEventListener('click', function () {
        sidebar.classList.remove('open');
        menuMask.style.cssText = 'animation:to_hide 0.5s';
        setTimeout(function () { menuMask.style.cssText = ''; }, 500);
        document.body.style.overflow = '';
      });
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindMobileSidebar);
  } else {
    bindMobileSidebar();
  }
  setTimeout(bindMobileSidebar, 500);
})();
</script>
`;
  content = content.replace('</body>', sidebarFix + '\n</body>');

  // 给 body 加 class hero-page-active:
  // body 已有 class 属性(双/单引号)则合并进去, 否则新增 class 属性 ——
  // 直接拼接会产生两个 class 属性, 浏览器只认第一个, hero-page-active 会被静默丢弃
  // (当前 Butterfly 输出裸 <body>, 主题一旦给 body 加 class 就触发)。
  // 非全局正则 + String.replace 仍只替换首个 <body>, 首页语义不变。
  content = content.replace(/<body([^>]*)>/, function (match, attrs) {
    if (/class\s*=\s*"/.test(attrs)) {
      return '<body' + attrs.replace(/class\s*=\s*"([^"]*)"/, function (cm, cls) {
        return 'class="' + (cls ? cls + ' ' : '') + 'hero-page-active"';
      }) + '>';
    }
    if (/class\s*=\s*'/.test(attrs)) {
      return '<body' + attrs.replace(/class\s*=\s*'([^']*)'/, function (cm, cls) {
        return "class='" + (cls ? cls + ' ' : '') + "hero-page-active'";
      }) + '>';
    }
    return '<body' + attrs + ' class="hero-page-active">';
  });

  hexo.log.info('[hero-inject] ✅ v13 单 pipeline + 原生滚动: ' + canonical);
  return content;
});

// Butterfly 的 lazyload 会在较晚的 after_render 阶段把 Hero 静帧也改成
// 1x1 占位图。静帧同时承担弱设备兜底和 GPU 预热，必须在最终 HTML 中保持
// 真实 eager 资源；这里只还原这一张图，不影响文章与侧栏的延迟加载。
hexo.extend.filter.register('after_render:html', function (data) {
  if (!data || typeof data !== 'string' || data.indexOf('id="heroStill"') === -1) return data;
  return data.replace(/<img\b(?=[^>]*\bid=["']heroStill["'])[^>]*>/, function (image) {
    return image
      .replace(/\sdata-lazy-src=(["']).*?\1/, '')
      .replace(/\ssrc=(["']).*?\1/, ' src="/hero/hero-static.webp"')
      .replace(/\sloading=(["']).*?\1/, ' loading="eager"');
  });
}, 100);
