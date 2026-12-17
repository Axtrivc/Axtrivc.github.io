/* Giscus 设置。工作流 D 维护。
   1. 留言板分类写死在 source/guestbook/index.html（分类 ID 本来就是公开信息，和 post.ejs 一样）。
      如需改用单独的 Guestbook 分类，可同时设置环境变量 GISCUS_GUESTBOOK_CATEGORY 与
      GISCUS_GUESTBOOK_ID，构建时替换；只设一个不生效，避免分类名与 ID 不匹配。
   2. giscus 主题 CSS 在 iframe 里加载，读不到站点的 tokens.css。这里在构建时从 tokens.css
      取出浅色与夜色两套原始色值，生成 /css/giscus-light.css 与 /css/giscus-dark.css，
      源码里不写任何色值，令牌改了主题自动跟着变。 */
const fs = require('node:fs');
const path = require('node:path');
const { escapeHTML } = require('hexo-util');

const overrideCategory = process.env.GISCUS_GUESTBOOK_CATEGORY || '';
const overrideId = process.env.GISCUS_GUESTBOOK_ID || '';

hexo.extend.filter.register('after_render:html', html => {
  if (!overrideCategory || !overrideId || !html.includes('data-term="guestbook"')) return html;
  return html.replace(/<div class="gb-frame" data-comments="[^"]*" data-category-id="[^"]*"/,
    '<div class="gb-frame" data-comments="' + escapeHTML(overrideCategory) + '" data-category-id="' + escapeHTML(overrideId) + '"');
});

/** 读出 tokens.css 中某个选择器（不在 @media 内）的全部自定义属性声明。 */
function declarations(css, selector) {
  const out = [];
  let depth = 0;
  let index = 0;
  while (index < css.length) {
    const open = css.indexOf('{', index);
    if (open < 0) break;
    const head = css.slice(index, open).replace(/\/\*[\s\S]*?\*\//g, '').trim();
    // 找到与之匹配的右括号
    let level = 1;
    let cursor = open + 1;
    while (cursor < css.length && level) {
      if (css[cursor] === '{') level += 1;
      else if (css[cursor] === '}') level -= 1;
      cursor += 1;
    }
    const body = css.slice(open + 1, cursor - 1);
    if (depth === 0 && head === selector) {
      body.replace(/\/\*[\s\S]*?\*\//g, '').split(';').forEach(part => {
        const line = part.trim();
        if (line.startsWith('--') || line.startsWith('color-scheme')) out.push(line);
      });
    }
    index = cursor;
  }
  return out;
}

// giscus 变量到站点语义令牌。只用 tokens.css 的语义名。
const MAP = {
  '--color-fg-default': 'var(--fg)',
  '--color-fg-muted': 'var(--fg-2)',
  '--color-fg-subtle': 'var(--fg-3)',
  '--color-fg-on-emphasis': 'var(--on-accent)',
  '--color-accent-fg': 'var(--accent-fg)',
  '--color-accent-emphasis': 'var(--accent)',
  '--color-accent-muted': 'var(--accent-line)',
  '--color-accent-subtle': 'var(--accent-soft)',
  '--color-canvas-default': 'var(--bg)',
  '--color-canvas-overlay': 'var(--bg-raised)',
  '--color-canvas-inset': 'var(--bg-sunk)',
  '--color-canvas-subtle': 'var(--bg-sunk)',
  '--color-border-default': 'var(--line)',
  '--color-border-muted': 'var(--line-soft)',
  '--color-neutral-muted': 'var(--bg-hover)',
  '--color-neutral-subtle': 'var(--bg-hover)',
  '--color-btn-text': 'var(--fg)',
  '--color-btn-bg': 'var(--bg)',
  '--color-btn-border': 'var(--line)',
  '--color-btn-hover-bg': 'var(--bg-hover)',
  '--color-btn-hover-border': 'var(--line)',
  '--color-btn-active-bg': 'var(--bg-press)',
  '--color-btn-selected-bg': 'var(--bg-press)',
  '--color-btn-primary-text': 'var(--fg-inverse)',
  '--color-btn-primary-bg': 'var(--bg-inverse)',
  '--color-btn-primary-border': 'var(--bg-inverse)',
  '--color-btn-primary-hover-bg': 'color-mix(in srgb, var(--bg-inverse) 86%, var(--bg))',
  '--color-btn-primary-hover-border': 'var(--bg-inverse)',
  '--color-btn-primary-disabled-text': 'var(--fg-3)',
  '--color-btn-primary-disabled-bg': 'var(--bg-sunk)',
  '--color-btn-primary-disabled-border': 'var(--line)',
  '--color-danger-fg': 'var(--signal-negative)',
  '--color-success-fg': 'var(--signal-positive)',
  '--color-attention-fg': 'var(--fg-2)',
  '--color-social-reaction-bg-hover': 'var(--bg-hover)',
  '--color-social-reaction-bg-reacted-hover': 'var(--accent-soft)',
  '--color-segmented-control-bg': 'var(--bg-sunk)',
  '--color-segmented-control-button-bg': 'var(--bg)',
  '--color-segmented-control-button-selected-border': 'var(--line)',
  '--color-prettylights-syntax-comment': 'var(--fg-3)',
  '--color-prettylights-syntax-constant': 'var(--accent-fg)',
  '--color-prettylights-syntax-entity': 'var(--accent-fg)',
  '--color-prettylights-syntax-keyword': 'var(--signal-negative)',
  '--color-prettylights-syntax-string': 'var(--fg-2)',
  '--color-prettylights-syntax-variable': 'var(--fg)'
};

const RULES = `
main { font-family: var(--sans); }
.gsc-main, .gsc-comment-box, .gsc-comment, .gsc-reply-box, .gsc-comment-box-tabs { font-family: var(--sans); }
.gsc-comment-box, .gsc-comment > div, .gsc-reply-box { border-radius: var(--r-sm); }
.gsc-comment-box-textarea, .gsc-comment-box-preview { font-size: var(--fs-md); }
.gsc-comment-box-textarea:focus { outline: 2px solid var(--focus-ring); outline-offset: -1px; box-shadow: none; }
.btn { border-radius: var(--r-pill); font-weight: 500; }
.btn-primary { box-shadow: none; }
.gsc-header { border-bottom: 2px solid var(--line-strong); }
.gsc-left-header, .gsc-comments-count { font-family: var(--mono); font-size: 12px; letter-spacing: .04em; color: var(--fg-3); }
.gsc-comment-author-avatar img { border-radius: var(--r-pill); }
.gsc-comment-author .link-primary, .gsc-comment-author a { color: var(--fg); font-weight: 600; }
.gsc-comment-content a, .markdown a { color: var(--accent-fg); text-underline-offset: 3px; }
.gsc-comment-content code, .markdown code { background: var(--bg-sunk); border-radius: var(--r-xs); font-family: var(--mono); }
.gsc-timeline::before { background: var(--line); }
.gsc-powered-by, .gsc-powered-by a { color: var(--fg-3); font-family: var(--mono); font-size: 11px; }
`.trim();

function themeCss(css, dark) {
  const base = declarations(css, ':root');
  const night = dark ? declarations(css, ':root[data-theme-mode="dark"]') : [];
  const own = Object.entries(MAP).map(([name, value]) => `${name}: ${value}`);
  return '/* 由 scripts/giscus-settings.js 从 tokens.css 生成，请勿手改。 */\n'
    + ':root, main {\n  ' + [...base, ...night].join(';\n  ') + ';\n  ' + own.join(';\n  ') + ';\n}\n' + RULES + '\n';
}

hexo.extend.generator.register('giscus-themes', () => {
  const file = path.join(hexo.source_dir, 'css', 'tokens.css');
  const css = fs.readFileSync(file, 'utf8');
  return [
    { path: 'css/giscus-light.css', data: themeCss(css, false) },
    { path: 'css/giscus-dark.css', data: themeCss(css, true) }
  ];
});
