const { escapeHTML, stripHTML, unescapeHTML, url_for } = require('hexo-util');
const fs = require('node:fs');
const path = require('node:path');

const MAX_BYTES = 400000;
const REPORT = /^(?:football-(?:morning|evening)|github-daily|freebie-daily)-\d{4}-\d{2}-\d{2}$/;
const WRAPPER = ['<?xml version="1.0" encoding="UTF-8"?>\n<search>\n', '</search>\n'];
const aliases = [
  ['巴萨', '巴塞罗那'],
  ['曼城', '曼彻斯特城'],
  ['皇马', '皇家马德里'],
  ['西语', '西班牙语']
];

function text(html) {
  return unescapeHTML(stripHTML(String(html || '')
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(?:p|div|h[1-6]|li|td)>|<br\s*\/?>/gi, ' ')))
    .replace(/\s+/g, ' ').trim();
}

function entry(title, content, url) {
  const [t, c, u] = [title, content, url].map(escapeHTML);
  return '<entry><title>' + t + '</title><content>' + c + '</content><url>' + u + '</url></entry>\n';
}

function indexSummary(post) {
  const description = text(post.description || post.excerpt);
  return [...description].slice(0, 140).join('');
}

hexo.extend.generator.register('xml', function (locals) {
  const url = pathname => url_for.call(this, pathname);
  const items = locals.posts.sort('-date').toArray();
  const daily = [];
  const entries = [];
  for (const post of items) {
    const slug = post.slug || path.basename(post.source || '', '.md');
    if (REPORT.test(slug)) {
      daily.push(post);
    } else {
      entries.push(entry(text(post.title), text(post.content), url(post.path)));
    }
  }

  const directory = path.join(this.source_dir, 'football', 'teams');
  for (const name of fs.readdirSync(directory).filter(name => name.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(directory, name), 'utf8');
    const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
    if (!heading) continue;
    const title = text(heading[1]);
    const names = aliases.filter(group => group.some(alias => title.includes(alias))).flat();
    entries.push(entry(title + ' · 球队', ['赛程、积分榜、新闻和阵容', ...names].join(' '), url('football/teams/' + name)));
  }

  let size = Buffer.byteLength(WRAPPER.join('') + entries.join(''));
  if (size > MAX_BYTES) throw new Error('原创正文和球队索引已经超过 400 KB');
  for (const post of daily) {
    const title = text(post.title);
    const href = url(post.path);
    let item = entry(title, indexSummary(post), href);
    if (size + Buffer.byteLength(item) > MAX_BYTES) item = entry(title, '', href);
    const length = Buffer.byteLength(item);
    if (size + length > MAX_BYTES) break;
    size += length;
    entries.push(item);
  }
  hexo.log.info('搜索索引 %s B，%d 条', size, entries.length);
  return { path: this.config.search.path, data: WRAPPER[0] + entries.join('') + WRAPPER[1] };
});
