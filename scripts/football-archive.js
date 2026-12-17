// 足球日报逐月归档（/football/、/football/YYYY/MM/）的生成器与模板助手。
// 工作流 B 维护；由 home-content.js 原样拆出，首页今日卡仍在 home-content.js。
const { stripHTML, unescapeHTML, url_for } = require('hexo-util');

const reportPath = /(?:^|\/)(football-(?:morning|evening)|github-daily|freebie-daily)-\d{4}-\d{2}-\d{2}(?:\.md|\/|$)/;
const icon = /[\u2600-\u27bf\u{1f300}-\u{1faff}\p{Emoji_Presentation}][\uFE0E\uFE0F\u{E0020}-\u{E007F}]*\u200D?|[\uFE0E\uFE0F]?\u20E3/gu;
const route = pathname => url_for.call(hexo, pathname);
const kind = post => reportPath.exec(post.source || post.path || '')?.[1] || '';
const byDate = (a, b) => b.date.valueOf() - a.date.valueOf();
const currentPosts = () => hexo.locals.get('posts').toArray().sort(byDate);
const text = html => unescapeHTML(stripHTML(String(html || ''))).replace(/\s+/g, ' ').trim();
const title = raw => text(raw).replace(icon, '').trim();
const summaryText = post => text(post.description || post.excerpt || '');
const reportTitle = post => text(post.digest_title) || summaryText(post).split(/[·•]/)[0].trim() || title(post.title);

const followed = [
  ['83', 'barcelona', '巴塞罗那'], ['164', 'spain', '西班牙'], ['382', 'mancity', '曼城'],
  ['360', 'manutd', '曼联'], ['359', 'arsenal', '阿森纳'], ['132', 'bayern', '拜仁'],
  ['160', 'psg', '巴黎'], ['2572', 'como', '科莫'], ['20232', 'miami', '迈阿密国际']
];

function reportMonths(posts) {
  const months = new Map();
  for (const post of posts) {
    if (!kind(post).startsWith('football-')) continue;
    const key = post.date.format('YYYY/MM');
    if (!months.has(key)) months.set(key, []);
    months.get(key).push(post);
  }
  return months;
}

hexo.extend.generator.register('football-archive', locals =>
  Array.from(reportMonths(locals.posts.toArray().sort(byDate)).keys(), key => ({
    path: 'football/' + key + '/index.html',
    layout: 'football',
    data: { title: '足球日报', reportMonth: key }
  }))
);

const englishHeadline = value => /[a-z]{2}/i.test(value) && !/\p{Script=Han}/u.test(value);
const headlineKey = value => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const sameHeadline = (left, right) => left && right && (
  (left.key && left.key === right.key) || headlineKey(left.title) === headlineKey(right.title)
);

function archiveHeadlines(post) {
  const items = [];
  const lead = title(post.digest_title);
  if (lead) {
    items.push({ title: lead, key: post.digest_title_key, english: post.digest_title_english ?? englishHeadline(lead) });
  }
  const marker = /<span class="fm-lang">\s*英\s*<\/span>/i;
  const headlines = /<div class="fm-t[12]">([\s\S]*?)<\/div>|<p class="wc-news-title">([\s\S]*?)<\/p>/gi;
  for (const [, fotmob, worldCup] of (post.content || '').matchAll(headlines)) {
    const raw = fotmob || worldCup;
    const value = title(raw.replace(marker, ''));
    const headline = { title: value, english: marker.test(raw) || englishHeadline(value) };
    if (value && !items.some(item => sameHeadline(item, headline))) items.push(headline);
  }
  if (!items.length) {
    const value = title(reportTitle(post));
    items.push({ title: value, english: englishHeadline(value) });
  }
  return items;
}

function archiveEditions(posts) {
  const issues = posts.map(post => {
    const morning = kind(post).endsWith('morning');
    return { name: morning ? '早报' : '晚报', href: route(post.path), morning, headlines: archiveHeadlines(post) };
  });
  const morningLead = issues.find(issue => issue.morning)?.headlines[0];
  return issues.map(({ name, href, morning, headlines }) => {
    const lead = headlines[0];
    const headline = !morning && sameHeadline(lead, morningLead)
      ? headlines.slice(1).find(candidate => !sameHeadline(candidate, morningLead)) || lead
      : lead;
    return { name, href, title: headline.title, english: headline.english };
  });
}
hexo.extend.helper.register('magazine_football', page => {
  const months = reportMonths(currentPosts());
  const key = page.reportMonth || months.keys().next().value || '';
  const days = new Map();
  for (const post of months.get(key) || []) {
    const date = post.date.format('MM.DD');
    if (!days.has(date)) days.set(date, []);
    days.get(date).push(post);
  }
  return {
    label: key.replace('/', '.'),
    months: Array.from(months.keys(), month => ({ label: month.replace('/', '.'), href: route('football/' + month + '/') })),
    days: Array.from(days, ([label, posts]) => ({ label, editions: archiveEditions(posts) })),
    teams: followed
  };
});
