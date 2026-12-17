// 站内搜索索引 /search.xml（工作流 A 维护）。
// 每条带 <type>：post 原创、lesson 课文、team 球队、daily 日报。日报只收最近 30 天，
// 原创和球队页始终全量；整体不超过 400 KB。
const { escapeHTML, stripHTML, unescapeHTML, url_for } = require('hexo-util');
const path = require('node:path');

const MAX_BYTES = 400000;
const DAILY_DAYS = 30;
const REPORT = /^(?:football-(?:morning|evening)|github-daily|freebie-daily)-\d{4}-\d{2}-\d{2}$/;
const LESSON = /^espanol-[abc][12]-\d+-/;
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

function entry(type, title, content, url, date) {
  const [t, c, u] = [title, content, url].map(escapeHTML);
  return '<entry><type>' + type + '</type><title>' + t + '</title><content>' + c + '</content><url>' + u + '</url>' +
    (date ? '<date>' + date + '</date>' : '') + '</entry>\n';
}

function indexSummary(post) {
  const description = text(post.description || post.excerpt);
  return [...description].slice(0, 140).join('');
}

hexo.extend.generator.register('xml', function (locals) {
  const url = pathname => url_for.call(this, pathname);
  const items = locals.posts.sort('-date').toArray();
  const cutoff = Date.now() - DAILY_DAYS * 86400000;
  const daily = [];
  const entries = [];
  for (const post of items) {
    const slug = post.slug || path.basename(post.source || '', '.md');
    const date = post.date.format('YYYY-MM-DD');
    if (REPORT.test(slug)) {
      if (post.date.valueOf() >= cutoff) daily.push(post);
    } else {
      entries.push(entry(LESSON.test(slug) ? 'lesson' : 'post', text(post.title), text(post.content), url(post.path), date));
    }
  }

  for (const page of locals.pages.toArray()) {
    if (!page.team) continue;
    const title = text(page.title);
    const names = aliases.filter(group => group.some(alias => title.includes(alias))).flat();
    const extra = [page.team.subtitle, ...(page.team.keywords || [])].filter(Boolean);
    entries.push(entry('team', title, ['赛程、积分榜、新闻和阵容', ...names, ...extra].join(' '), url(page.path)));
  }

  let size = Buffer.byteLength(WRAPPER.join('') + entries.join(''));
  if (size > MAX_BYTES) throw new Error('原创正文和球队索引已经超过 400 KB');
  for (const post of daily) {
    const title = text(post.title);
    const href = url(post.path);
    const date = post.date.format('YYYY-MM-DD');
    let item = entry('daily', title, indexSummary(post), href, date);
    if (size + Buffer.byteLength(item) > MAX_BYTES) item = entry('daily', title, '', href, date);
    const length = Buffer.byteLength(item);
    if (size + length > MAX_BYTES) break;
    size += length;
    entries.push(item);
  }
  hexo.log.info('搜索索引 %s B，%d 条（日报只收近 %d 天）', size, entries.length, DAILY_DAYS);
  return { path: this.config.search.path, data: WRAPPER[0] + entries.join('') + WRAPPER[1] };
});
