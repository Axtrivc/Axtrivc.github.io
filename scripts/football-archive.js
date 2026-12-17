// 足球栏目：/football/ 门面、/football/YYYY/MM/ 逐月归档，以及球队页的构建时快照。
// 工作流 B 维护。首页今日卡仍在 home-content.js（工作流 A），读日报 front matter 的 digest_* 字段。
const { stripHTML, unescapeHTML, url_for } = require('hexo-util');

const reportPath = /(?:^|\/)(football-(?:morning|evening)|github-daily|freebie-daily)-\d{4}-\d{2}-\d{2}(?:\.md|\/|$)/;
const icon = /[\u2600-\u27bf\u{1f300}-\u{1faff}\p{Emoji_Presentation}][\uFE0E\uFE0F\u{E0020}-\u{E007F}]*\u200D?|[\uFE0E\uFE0F]?\u20E3/gu;
const route = pathname => url_for.call(hexo, pathname);
const kind = post => reportPath.exec(post.source || post.path || '')?.[1] || '';
const byDate = (a, b) => b.date.valueOf() - a.date.valueOf();
const currentPosts = () => hexo.locals.get('posts').toArray().sort(byDate);
// 旧日报正文里的标题被转义过两次（&amp;#x27;），解到不再变化为止，输出时模板再统一转义一次
const codePoint = n => (n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '');
function decode(value) {
  let text = String(value || ''), previous;
  do {
    previous = text;
    text = unescapeHTML(text)
      .replace(/&#x([0-9a-f]{1,6});/gi, (m, hex) => codePoint(parseInt(hex, 16)))
      .replace(/&#(\d{1,7});/g, (m, dec) => codePoint(Number(dec)))
      .replace(/&nbsp;/g, ' ');
  } while (text !== previous);
  return text;
}
const text = html => decode(stripHTML(decode(html))).replace(/\s+/g, ' ').trim();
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
    data: { title: '足球日报 · ' + key.replace('/', '.'), reportMonth: key, description: key.replace('/', ' 年 ') + ' 月的足球早报与晚报归档。' }
  }))
);

const englishHeadline = value => /[a-z]{2}/i.test(value) && !/\p{Script=Han}/u.test(value);
const headlineKey = value => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const sameHeadline = (left, right) => left && right && (
  (left.key && left.key === right.key) || headlineKey(left.title) === headlineKey(right.title)
);
// 中文译题：新一期写在 front matter 的 digest_title_zh；旧期由 scripts-py/football_titles_zh.py 按原题指纹
// （与下面 headlineKey 同算法）补译进 source/_data/football_titles_zh.json
const translations = () => hexo.locals.get('data').football_titles_zh || {};
function localized(headline) {
  if (!headline.english) return headline;
  const cache = translations();
  const zh = cache[headlineKey(headline.title)] || (headline.key && cache[headline.key]);
  return zh ? { title: zh, key: headline.key, english: false, original: headline.title } : headline;
}

function archiveHeadlines(post) {
  const items = [];
  const lead = title(post.digest_title);
  if (lead) {
    const zh = title(post.digest_title_zh);
    const english = post.digest_title_english ?? englishHeadline(lead);
    items.push(zh && english ? { title: zh, key: post.digest_title_key, english: false, original: lead }
      : { title: lead, key: post.digest_title_key || headlineKey(lead), english });
  }
  const marker = /<span class="fm-lang">\s*英\s*<\/span>/i;
  const headlines = /<div class="fm-t[12]">([\s\S]*?)<\/div>|<p class="wc-news-title">([\s\S]*?)<\/p>/gi;
  for (const [, fotmob, worldCup] of (post.content || '').matchAll(headlines)) {
    const raw = fotmob || worldCup;
    const value = title(raw.replace(marker, ''));
    const headline = { title: value, key: headlineKey(value), english: marker.test(raw) || englishHeadline(value) };
    if (value && !items.some(item => sameHeadline(item, headline))) items.push(headline);
    if (items.length >= 4) break;
  }
  if (!items.length) {
    const value = title(reportTitle(post));
    items.push({ title: value, key: headlineKey(value), english: englishHeadline(value) });
  }
  return items.map(localized);
}

function archiveEditions(posts) {
  const issues = posts.map(post => {
    const morning = kind(post).endsWith('morning');
    return { name: morning ? '早报' : '晚报', short: morning ? '早' : '晚', href: route(post.path), morning, post, headlines: archiveHeadlines(post) };
  }).sort((a, b) => Number(b.morning) - Number(a.morning));
  const morningLead = issues.find(issue => issue.morning)?.headlines[0];
  return issues.map(issue => {
    const lead = issue.headlines[0];
    const headline = !issue.morning && sameHeadline(lead, morningLead)
      ? issue.headlines.slice(1).find(candidate => !sameHeadline(candidate, morningLead)) || lead
      : lead;
    return { name: issue.name, short: issue.short, href: issue.href, morning: issue.morning, post: issue.post,
      title: headline.title, english: headline.english };
  });
}

// 头版缩略：新一期读 digest_lead（第 4.3 节契约），旧期从 digest_scores 第一场退回英文队名
function leadOf(post) {
  const lead = post.digest_lead;
  if (lead && typeof lead === 'object' && lead.home && lead.away) return { ...lead, chinese: true };
  const first = (post.digest_scores || [])[0];
  if (!first || !first.teams) return null;
  const [home, away] = String(first.teams).split(/\s+[–-]\s+/);
  return home && away ? { home, away, score: first.score, status: 'ft', competition: '', chinese: false } : null;
}

const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
hexo.extend.helper.register('magazine_football', page => {
  const posts = currentPosts();
  const months = reportMonths(posts);
  const key = page.reportMonth || months.keys().next().value || '';
  const days = new Map();
  for (const post of months.get(key) || []) {
    const date = post.date.format('YYYY-MM-DD');
    if (!days.has(date)) days.set(date, []);
    days.get(date).push(post);
  }
  const issues = posts.filter(post => kind(post).startsWith('football-'));
  const latest = issues[0];
  let front = null;
  if (latest) {
    const sameDay = issues.filter(post => post.date.format('YYYY-MM-DD') === latest.date.format('YYYY-MM-DD'));
    const editions = archiveEditions(sameDay);
    const current = editions.find(edition => edition.post === latest) || editions[0];
    front = {
      date: latest.date.format('MM.DD'), weekday: weekdays[latest.date.day()], edition: current.name,
      href: current.href, title: current.title, english: current.english,
      lead: leadOf(latest), matches: latest.digest_match_count, news: latest.digest_news_count,
      editions: editions.map(({ name, href }) => ({ name, href })),
      next: (latest.digest_next || []).slice(0, 2)
    };
  }
  return {
    key, label: key.replace('/', '.'), year: key.slice(0, 4), month: key.slice(5),
    months: Array.from(months, ([month, list]) => ({
      key: month, label: month.replace('/', '.'), short: month.slice(5), year: month.slice(0, 4),
      href: route('football/' + month + '/'), count: list.length, current: month === key
    })).reverse(),
    days: Array.from(days, ([date, list]) => {
      const editions = archiveEditions(list);
      const primary = editions.find(edition => !edition.morning) || editions[0];
      const day = list[0].date;
      return { date, label: day.format('MM.DD'), weekday: weekdays[day.day()], title: primary.title, english: primary.english,
        href: primary.href, editions: editions.map(({ name, short, href, title: t, english }) => ({ name, short, href, title: t, english })) };
    }),
    monthCount: (months.get(key) || []).length,
    total: issues.length,
    front,
    teams: followed
  };
});

// ==================== 球队页：构建时读同源快照，直接输出完整 HTML ====================
const fs = require('node:fs');
const nodePath = require('node:path');
const TeamView = require('../source/js/team-dynamic.js');

const dataDir = () => nodePath.join(hexo.source_dir, 'football', 'data');
const snapshotCache = new Map();
function readSnapshot(slug) {
  const file = nodePath.join(dataDir(), slug + '.json');
  let stat;
  try { stat = fs.statSync(file); } catch (error) { return null; }
  const hit = snapshotCache.get(file);
  if (hit && hit.mtime === stat.mtimeMs) return hit.data;
  let data = null;
  try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (error) { data = null; }
  snapshotCache.set(file, { mtime: stat.mtimeMs, data });
  return data;
}
function localCrests() {
  try {
    return new Set(fs.readdirSync(nodePath.join(hexo.source_dir, 'football', 'assets', 'crests'))
      .filter(file => file.endsWith('.webp')).map(file => file.slice(0, -5)));
  } catch (error) { return new Set(); }
}
function missingCrests() {
  // ESPN 没有队徽的球队（快照下载时 404），页面只留占位，不再外链
  try {
    return new Set(JSON.parse(fs.readFileSync(nodePath.join(hexo.source_dir, 'football', 'assets', 'crests', 'missing.json'), 'utf8')).map(String));
  } catch (error) { return new Set(); }
}
const pageSlug = page => nodePath.basename(page.source || page.path || '', '.html');
const calendarYear = /^(usa\.|fifa\.|uefa\.nations|uefa\.euro)/;
function fallbackSources(team, now = new Date()) {
  // 快照缺失时前端按页面配置直连 ESPN：本赛季已赛 + 未赛 + 积分榜
  const parts = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Shanghai', year: 'numeric', month: 'numeric' }).formatToParts(now);
  const year = Number(parts.find(p => p.type === 'year').value), month = Number(parts.find(p => p.type === 'month').value);
  const season = league => calendarYear.test(league) || month >= 7 ? year : year - 1;
  const site = 'https://site.api.espn.com/apis/site/v2/sports/soccer/';
  const leagues = [...new Set([team.league, ...(team.scheduleLeagues || [])])];
  return {
    schedule: leagues.flatMap(league => [
      site + league + '/teams/' + team.teamId + '/schedule?season=' + season(league),
      site + league + '/teams/' + team.teamId + '/schedule?fixture=true'
    ]),
    standings: 'https://site.web.api.espn.com/apis/v2/sports/soccer/' + team.league + '/standings?season=' + season(team.league)
  };
}
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');

hexo.extend.helper.register('team_page', function (page) {
  const slug = pageSlug(page);
  const snap = readSnapshot(slug);
  const crests = localCrests();
  const ics = snap && snap.next && !snap.live ? '/football/data/' + slug + '-next.ics' : '';
  const missing = missingCrests();
  const ctx = { crests, missing, ics };
  const base = snap || { id: String(page.team.teamId), name: page.title, league_zh: page.team.leagueName };
  const ids = new Set();
  if (snap) {
    [snap.live, ...(snap.upcoming || []), ...(snap.recent || [])].filter(Boolean).forEach(m => ids.add(m.opp.id));
    ((snap.table || {}).rows || []).forEach(r => ids.add(r.id));
  }
  return {
    slug, snap,
    stamp: snap ? TeamView.stamp(snap.updated) : '',
    groupLabel: snap && snap.table ? [TeamView.groupZh(snap.table.group), snap.table.label ? snap.table.label + ' 赛季' : ''].filter(Boolean).join(' · ') : '',
    sections: {
      figures: snap ? TeamView.figures(snap) : '',
      next: TeamView.next(snap || Object.assign({}, base, { upcoming: undefined }), ctx),
      form: TeamView.form(base, ctx),
      season: TeamView.season(base),
      table: TeamView.table(base, ctx),
      squad: TeamView.squad(base),
      news: TeamView.news(base)
    },
    config: json({
      slug, teamId: String(page.team.teamId), name: page.title, league: page.team.leagueName,
      updated: snap ? snap.updated : null,
      sources: snap && snap.sources ? snap.sources : fallbackSources(page.team),
      crests: [...ids].filter(id => crests.has(id)),
      missing: [...ids].filter(id => missing.has(id)),
      ics
    })
  };
});

// 球队页前端补数据时用的中文队名表，以及「加入日历」的 .ics
hexo.extend.generator.register('football-team-data', locals => {
  const routes = [{ path: 'football/data/team-names.json', data: JSON.stringify(locals.data.team_names || {}) }];
  const stampIcs = date => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const icsText = value => String(value || '').replace(/[\\;,]/g, ch => '\\' + ch).replace(/\r?\n/g, ' ');
  for (const [, slug, name] of followed) {
    const snap = readSnapshot(slug);
    const m = snap && !snap.live && snap.next;
    const start = m && new Date(m.date);
    if (!start || Number.isNaN(start.getTime())) continue;
    const end = new Date(start.getTime() + 2 * 3600 * 1000);
    const home = m.home ? name : m.opp.name, away = m.home ? m.opp.name : name;
    const summary = home + ' vs ' + away + ' · ' + m.comp_zh + (m.round ? ' ' + m.round : '');
    routes.push({
      path: 'football/data/' + slug + '-next.ics',
      data: ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//axtrivc.cv//football//ZH', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
        'UID:espn-' + icsText(m.id) + '@axtrivc.cv', 'DTSTAMP:' + stampIcs(new Date(snap.updated)), 'DTSTART:' + stampIcs(start),
        'DTEND:' + stampIcs(end), 'SUMMARY:' + icsText(summary), m.venue ? 'LOCATION:' + icsText(m.venue) : '',
        m.link ? 'URL:' + m.link : '', 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n') + '\r\n'
    });
  }
  return routes;
});

hexo.extend.helper.register('football_teams', () => {
  const file = nodePath.join(dataDir(), 'teams.json');
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (error) { return null; }
});
