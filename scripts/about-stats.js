/* 关于页的数字与「最近写的」列表在构建时从站点数据算出，不写死。工作流 D 维护。
   source/about/index.html 里用 <!--about:xxx--> 占位。 */
const { url_for } = require('hexo-util');
const escapeHTML = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const report = /(?:^|\/)(football-(?:morning|evening)|github-daily|freebie-daily)-\d{4}-\d{2}-\d{2}(?:\.md|\/|$)/;
const kind = post => report.exec(post.source || post.path || '')?.[1] || '';

hexo.extend.filter.register('after_render:html', html => {
  if (!html.includes('<!--about:')) return html;
  const posts = hexo.locals.get('posts').toArray().sort((a, b) => b.date - a.date);
  const originals = posts.filter(post => !kind(post));
  const football = posts.filter(post => kind(post).startsWith('football-')).length;
  const teams = hexo.locals.get('pages').toArray()
    .filter(page => /^football\/teams\/[^/]+\.html$/.test(page.source || '')).length;
  const first = posts.reduce((min, post) => Math.min(min, post.date.valueOf()), Date.now());
  const days = Math.max(1, Math.floor((Date.now() - first) / 864e5) + 1);
  const recent = originals.slice(0, 5).map(post => {
    const href = url_for.call(hexo, post.path);
    return '<li><a href="' + escapeHTML(href) + '"><time class="pg-num" datetime="' + post.date.format('YYYY-MM-DD') + '">'
      + post.date.format('YYYY.MM') + '</time><strong>' + escapeHTML(String(post.title || '')) + '</strong>'
      + '<span class="pg-arrow" aria-hidden="true">→</span></a></li>';
  }).join('');
  const values = { originals: originals.length, football, teams, days, recent };
  return html.replace(/<!--about:(\w+)-->/g, (match, key) => key in values ? String(values[key]) : match);
});
