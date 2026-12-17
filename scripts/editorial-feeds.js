const fs = require('node:fs');
const path = require('node:path');
const { url_for } = require('hexo-util');

const automated = /(?:^|\/)(?:football-(?:morning|evening)|github-daily|freebie-daily)-\d{4}-\d{2}-\d{2}\.md$/;
const football = /(?:^|\/)football-(?:morning|evening)-\d{4}-\d{2}-\d{2}\.md$/;
const site = hexo.config.url;
// Feed 与 sitemap 的转义：XML 只需五个字符（escapeHTML 会把 / 写成 &#x2F;）。
// 文本字段先把已有实体还原再转义，避免 &amp;#x27; 这类二次转义；HTML 载荷原样转义一次。
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
const decode = text => text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, code) => {
  if (code[0] !== '#') return NAMED[code.toLowerCase()] ?? all;
  const point = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
  return Number.isFinite(point) && point <= 0x10ffff ? String.fromCodePoint(point) : all;
});
const XML_CHARS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };
const escapeXML = text => text.replace(/[&<>"']/g, c => XML_CHARS[c]);
const xml = value => escapeXML(decode(String(value || '')));
// Hexo 的 escapeHTML 把 / 写成 &#x2F;（标题锚点 title 等），进 Feed 前还原成 /，避免载荷里出现 &amp;#x2F;。
const xmlHTML = value => escapeXML(String(value || '').replace(/&#x2F;/gi, '/'));
const date = time => time?.toISOString();
const absolute = uri => new URL(url_for.call(hexo, uri).replace(/index\.html$/, ''), site).href;
const dateOrder = (a, b) => b.date.valueOf() - a.date.valueOf();
const clean = source => String(source || '').replace(/<(?:style|script)\b[^>]*>[\s\S]*?<\/(?:style|script)>/gi, '');

hexo.extend.generator.register('sitemap', locals => {
  const columns = ['', 'articles/', 'espanol/', 'football/', 'tools/', 'music/'];
  if (locals.pages.toArray().some(page => page.path === 'about/index.html')) columns.push('about/');
  const teams = fs.readdirSync(path.join(hexo.source_dir, 'football', 'teams'))
    .filter(file => file.endsWith('.html')).map(file => 'football/teams/' + file);
  const articles = locals.posts.toArray().filter(post => !automated.test(post.source || '') && post.noindex !== true);
  const entries = [
    ...columns.concat(teams).map(uri => ({ url: absolute(uri) })),
    ...(locals.espanol_units || []).map(uri => ({ url: absolute(uri) })),
    ...articles.map(post => ({ url: absolute(post.path), modified: date(post.updated || post.date) }))
  ];
  return { path: 'sitemap.xml', data: '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.map(item => '<url><loc>' + xml(item.url) + '</loc>' +
      (item.modified ? '<lastmod>' + item.modified + '</lastmod>' : '') + '</url>').join('\n') +
    '\n</urlset>\n' };
});

// 足球 Feed 只给摘要：全文每期 30~60 KB，20 期就超过 1 MB。
function feed(posts, self, title, full = true) {
  const siteUrl = absolute('');
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="zh-CN">\n' +
    '<id>' + xml(absolute(self)) + '</id><title>' + xml(title) + '</title>' +
    '<author><name>' + xml(hexo.config.author) + '</name></author>' +
    '<link rel="alternate" href="' + xml(siteUrl) + '"/>' +
    '<link rel="self" href="' + xml(absolute(self)) + '"/>' +
    '<updated>' + (posts.length ? date(posts[0].updated || posts[0].date) : '1970-01-01T00:00:00Z') + '</updated>\n' +
    posts.map(post => {
      const href = xml(absolute(post.path));
      return '<entry><id>' + href + '</id><link href="' + href + '"/><title>' +
        xml(post.title) + '</title><published>' + date(post.date) + '</published><updated>' +
        date(post.updated || post.date) + '</updated><summary type="text">' +
        xml(post.description || post.excerpt) + '</summary>' +
        (full ? '<content type="html">' + xmlHTML(clean(post.content)) + '</content>' : '') + '</entry>';
    }).join('\n') + '\n</feed>\n';
}

hexo.extend.generator.register('atom', locals => {
  const posts = locals.posts.toArray().sort(dateOrder);
  const original = posts.filter(post => !automated.test(post.source || '') && post.noindex !== true).slice(0, 20);
  const matches = posts.filter(post => football.test(post.source || '')).slice(0, 20);
  return [
    { path: 'atom.xml', data: feed(original, 'atom.xml', hexo.config.title) },
    { path: 'football.xml', data: feed(matches, 'football.xml', '足球日报', false) }
  ];
});

hexo.extend.filter.register('after_render:html', html => {
  return html.replace(/<img\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi, tag => {
    let image = tag;
    if (!/\balt\s*=/i.test(image)) image = image.replace(/^<img/i, '<img alt=""');
    if (/\bfetchpriority\s*=\s*["']?high/i.test(image)) return image;
    const lazy = /\bloading\s*=/i.test(image)
      ? image.replace(/\bloading\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i, 'loading="lazy"')
      : image.replace(/^<img/i, '<img loading="lazy"');
    return lazy;
  });
});
