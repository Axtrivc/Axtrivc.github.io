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

// 头版缩略（/football/「最新一期」）。顺序与生成器 pick_lead_match 一致：
// 关注队已赛 > 主流赛事已赛 > 关注队待赛 > 主流赛事待赛 > 关注队快照里的下一场 > 其余已赛 > 其余待赛。
// 新一期读 digest_lead（第 4.3 节契约）；旧期没有，就从正文的比分板里解析，再用 team_names.yml 换成中文队名。
const LEAD_WEIGHT = {
  欧冠: 10, 世界杯: 10, 欧洲杯: 9, 英超: 8, 西甲: 8, 意甲: 7, 德甲: 7, 欧联: 7, 法甲: 6, 欧国联: 6,
  足总杯: 5, 联赛杯: 5, 国王杯: 5, 意大利杯: 4, 德国杯: 4, 法国杯: 4, 欧协联: 4,
  美职联: 3, MLS: 3, 沙特联: 1, 中超: 1, 国际友谊赛: 1, 友谊赛: 1
};
const MAJOR_WEIGHT = 6;
const followedIds = new Set(followed.map(([id]) => id));
const zhNames = () => hexo.locals.get('data').team_names || {};
const zhName = (id, fallback) => (followed.find(([fid]) => fid === String(id)) || [])[2] || zhNames()[String(id)] || fallback || '';
const han = value => /\p{Script=Han}/u.test(value || '');
const compWeight = competition => LEAD_WEIGHT[String(competition || '').split(/\s*·\s*/)[0].trim()] || 0;

// 旧期（v7）正文里的比分板：栏目标题 → 联赛标题 → 一行一场
function boardMatches(post) {
  const content = post.content || '';
  const marks = /<div class="fm-sec-title">([^<]*)|<div class="fm-league">(?:<img[^>]*>)?<span>([^<]*)<\/span>|<div class="fm-m">|<div class="fm-card">/g;
  const tokens = [...content.matchAll(marks)];
  const out = [];
  let section = '', league = '';
  tokens.forEach((token, index) => {
    if (token[1] !== undefined) { section = token[1].trim(); return; }
    if (token[2] !== undefined) { league = token[2].trim(); return; }
    if (!token[0].includes('fm-m')) return;
    const chunk = content.slice(token.index, index + 1 < tokens.length ? tokens[index + 1].index : undefined);
    const centre = chunk.indexOf('class="fm-c"');
    if (centre < 0) return;
    const side = part => ({
      id: (/(?:teamlogos\/soccer\/500|football\/assets\/(?:logos|crests))\/(\d+)\.(?:png|webp)/.exec(part) || [])[1] || '',
      name: text((/<span class="nm">([^<]*)<\/span>/.exec(part) || [])[1] || '')
    });
    const home = side(chunk.slice(0, centre)), away = side(chunk.slice(centre));
    if (!home.name || !away.name) return;
    const score = /class="fm-score">\s*(\d+)\s*-\s*(\d+)/.exec(chunk);
    const time = /class="fm-time">\s*(\d{1,2}):(\d{2})/.exec(chunk);
    const date = /class="fm-mdate">\s*(\d{1,2})\/(\d{1,2})/.exec(chunk);
    let kickoff = '';
    if (time) {
      const day = post.date.clone().utcOffset(480).add(/明晨/.test(section) ? 1 : 0, 'day');
      const pad = n => String(n).padStart(2, '0');
      const ymd = date ? day.format('YYYY') + '-' + pad(date[1]) + '-' + pad(date[2]) : day.format('YYYY-MM-DD');
      kickoff = ymd + 'T' + pad(time[1]) + ':' + time[2] + ':00+08:00';
    }
    out.push({
      home_id: home.id, away_id: away.id, home_en: home.name, away_en: away.name,
      score: score ? score[1] + '-' + score[2] : '',
      status: score ? (/fm-pulse|fm-live/.test(chunk) ? 'live' : 'ft') : 'up',
      kickoff, competition: league,
      followed: followedIds.has(home.id) || followedIds.has(away.id)
    });
  });
  return out;
}

function withNames(lead) {
  const home = zhName(lead.home_id, lead.home || lead.home_en), away = zhName(lead.away_id, lead.away || lead.away_en);
  return { ...lead, home, away, chinese: han(home) && han(away) };
}

function snapshotLead(teams, after) {
  // 本期没有关注队、也没有主流赛事时，换成关注队里最近的下一场
  const start = after.valueOf();
  const next = ((teams && teams.teams) || [])
    .filter(row => row.next && row.next.kickoff && Date.parse(row.next.kickoff) > start)
    .sort((a, b) => Date.parse(a.next.kickoff) - Date.parse(b.next.kickoff))[0];
  if (!next) return null;
  const home = next.next.home;
  return withNames({
    home_id: home ? next.id : next.next.opponent_id, away_id: home ? next.next.opponent_id : next.id,
    home: home ? next.name : next.next.opponent, away: home ? next.next.opponent : next.name,
    score: '', status: next.next.live ? 'live' : 'up', kickoff: next.next.kickoff,
    competition: [next.next.competition, '关注队下一场'].filter(Boolean).join(' · '), followed: true, fromSnapshot: true
  });
}

function pickLead(candidates) {
  const latest = list => list.sort((a, b) => String(b.kickoff).localeCompare(String(a.kickoff)))[0];
  const best = list => list.sort((a, b) => compWeight(b.competition) - compWeight(a.competition))[0];
  const done = candidates.filter(m => m.status !== 'up'), up = candidates.filter(m => m.status === 'up');
  const major = m => compWeight(m.competition) >= MAJOR_WEIGHT;
  const soonest = list => list.sort((a, b) => String(a.kickoff).localeCompare(String(b.kickoff)))[0];
  return (done.some(m => m.followed) && latest(done.filter(m => m.followed)))
    || (done.some(major) && best(done.filter(major)))
    || (up.some(m => m.followed) && soonest(up.filter(m => m.followed)))
    || (up.some(major) && best(up.filter(major)))
    || null;
}

function leadOf(post, teams) {
  const given = post.digest_lead;
  const candidates = given && typeof given === 'object' && given.home && given.away
    ? [{ ...given, followed: given.followed ?? (followedIds.has(String(given.home_id)) || followedIds.has(String(given.away_id))) }]
    : boardMatches(post);
  const picked = pickLead(candidates.slice());
  if (picked) return withNames(picked);
  const fallback = snapshotLead(teams, post.date);
  if (fallback) return fallback;
  const rest = candidates.filter(m => m.status !== 'up');
  const any = rest.sort((a, b) => compWeight(b.competition) - compWeight(a.competition))[0] || candidates[0];
  if (any) return withNames(any);
  // 正文也解析不到时，退回 digest_scores 第一场的英文队名
  const first = (post.digest_scores || [])[0];
  if (!first || !first.teams) return null;
  const [home, away] = String(first.teams).split(/\s+[–-]\s+/);
  return home && away ? { home, away, score: String(first.score || '').replace(/–/g, '-'), status: 'ft', competition: '', chinese: false } : null;
}

// 头条：英文原题没有译文时，优先 digest_title_zh，其次同一期里第一条中文标题
function frontHeadline(post, current) {
  if (!current.english) return { title: current.title, english: false };
  const zh = title(post.digest_title_zh);
  if (zh) return { title: zh, english: false };
  const chinese = archiveHeadlines(post).find(item => !item.english && han(item.title));
  return chinese ? { title: chinese.title, english: false } : { title: current.title, english: true };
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
    const headline = frontHeadline(latest, current);
    const crests = localCrests();
    const lead = leadOf(latest, readTeams());
    if (lead) {
      // 队徽：关注队用本地 logos，其余用快照缓存的同源 crests，没有就不放图
      const crest = id => !id ? '' : followedIds.has(String(id)) ? '/football/assets/logos/' + id + '.png'
        : crests.has(String(id)) ? '/football/assets/crests/' + id + '.webp' : '';
      lead.home_crest = crest(lead.home_id);
      lead.away_crest = crest(lead.away_id);
    }
    front = {
      date: latest.date.format('MM.DD'), weekday: weekdays[latest.date.day()], edition: current.name,
      href: current.href, title: headline.title, english: headline.english,
      lead, matches: latest.digest_match_count, news: latest.digest_news_count,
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
      news: TeamView.news(base),
      archive: seasonArchive(readSeason(slug), snap)
    },
    subscribe: calendarSubscribe(slug),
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

// ==================== 赛程订阅：/football/calendar/<slug>.ics 与 all.ics ====================
// 每次构建从快照生成（team-snapshot 工作流拉完数据就重新构建部署），日历应用按 REFRESH-INTERVAL 定期回来取。
// UID 用 ESPN 比赛 id，改期后同一场比赛在日历里原地更新；时间一律写北京时间（TZID=Asia/Shanghai）。
const SITE_HOST = () => String(hexo.config.url || 'https://axtrivc.cv').replace(/\/+$/, '');
const calendarPath = slug => 'football/calendar/' + slug + '.ics';
const icsText = value => String(value || '').replace(/[\\;,]/g, ch => '\\' + ch).replace(/\r?\n/g, '\\n');
const icsUtc = date => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
function icsLocal(date) {
  // 北京时间没有夏令时，直接加 8 小时取 UTC 字段
  const d = new Date(date.getTime() + 8 * 3600 * 1000);
  return d.toISOString().slice(0, 19).replace(/[-:]/g, '');
}
function icsFold(line) {
  // RFC 5545：每行不超过 75 个八位组，续行以一个空格开头；按字符切，不切断 UTF-8
  const out = [];
  let current = '', size = 0;
  for (const ch of line) {
    const bytes = Buffer.byteLength(ch, 'utf8');
    if (size + bytes > (out.length ? 74 : 75)) { out.push(current); current = ''; size = 0; }
    current += ch; size += bytes;
  }
  out.push(current);
  return out.join('\r\n ');
}
const BEIJING_TZ = ['BEGIN:VTIMEZONE', 'TZID:Asia/Shanghai', 'X-LIC-LOCATION:Asia/Shanghai', 'BEGIN:STANDARD',
  'DTSTART:19700101T000000', 'TZOFFSETFROM:+0800', 'TZOFFSETTO:+0800', 'TZNAME:CST', 'END:STANDARD', 'END:VTIMEZONE'];
const pad2 = n => String(n).padStart(2, '0');

function fixturesOf(slug) {
  const snap = readSnapshot(slug);
  if (!snap) return { snap: null, list: [] };
  const list = [snap.live, ...(snap.calendar || snap.upcoming || [])].filter(Boolean);
  const seen = new Set();
  return { snap, list: list.filter(m => m.id && !seen.has(m.id) && seen.add(m.id) && !Number.isNaN(new Date(m.date).getTime())) };
}

function calendarEvent(m, name, stamp) {
  const start = new Date(m.date), end = new Date(start.getTime() + 2 * 3600 * 1000);
  const home = m.home ? name : m.opp.name, away = m.home ? m.opp.name : name;
  const comp = [m.comp_zh, m.round].filter(Boolean).join(' ');
  const bj = new Date(start.getTime() + 8 * 3600 * 1000);
  const local = (bj.getUTCMonth() + 1) + ' 月 ' + bj.getUTCDate() + ' 日 ' + pad2(bj.getUTCHours()) + ':' + pad2(bj.getUTCMinutes());
  const description = [comp, (m.home ? name + '主场' : name + '客场'), '北京时间 ' + local, m.link ? 'ESPN：' + m.link : ''].filter(Boolean).join('\n');
  return [
    'BEGIN:VEVENT',
    'UID:espn-' + icsText(m.id) + '@axtrivc.cv',
    'DTSTAMP:' + icsUtc(stamp),
    'DTSTART;TZID=Asia/Shanghai:' + icsLocal(start),
    'DTEND;TZID=Asia/Shanghai:' + icsLocal(end),
    'SUMMARY:' + icsText(home + ' vs ' + away + (comp ? ' · ' + comp : '')),
    m.venue ? 'LOCATION:' + icsText(m.venue) : '',
    'DESCRIPTION:' + icsText(description),
    m.link ? 'URL:' + m.link : '',
    'CATEGORIES:' + icsText(m.comp_zh || '足球'),
    'STATUS:' + (m.state === 'off' ? 'TENTATIVE' : 'CONFIRMED'),
    'TRANSP:TRANSPARENT',
    'END:VEVENT'
  ].filter(Boolean);
}

function calendarFile(title, description, events) {
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//axtrivc.cv//足球赛程//ZH', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:' + icsText(title), 'X-WR-CALDESC:' + icsText(description), 'X-WR-TIMEZONE:Asia/Shanghai',
    'REFRESH-INTERVAL;VALUE=DURATION:PT6H', 'X-PUBLISHED-TTL:PT6H', ...BEIJING_TZ, ...events, 'END:VCALENDAR']
    .map(icsFold).join('\r\n') + '\r\n';
}

// 球队页前端补数据时用的中文队名表、赛程订阅，以及「加入日历」的单场 .ics
hexo.extend.generator.register('football-team-data', locals => {
  const routes = [{ path: 'football/data/team-names.json', data: JSON.stringify(locals.data.team_names || {}) }];
  const all = new Map();
  let newest = 0;
  for (const [, slug, name] of followed) {
    const { snap, list } = fixturesOf(slug);
    if (!snap) continue;
    const stamp = new Date(snap.updated);
    const safeStamp = Number.isNaN(stamp.getTime()) ? new Date(0) : stamp;
    newest = Math.max(newest, safeStamp.getTime());
    const events = list.map(m => calendarEvent(m, name, safeStamp));
    list.forEach((m, i) => { if (!all.has(m.id)) all.set(m.id, { date: new Date(m.date).getTime(), lines: events[i] }); });
    routes.push({ path: calendarPath(slug), data: calendarFile(name + ' · 赛程', name + '接下来的比赛，北京时间。来自 axtrivc.cv，每 3 小时同步 ESPN。', events.flat()) });
    const m = !snap.live && snap.next;
    if (m && !Number.isNaN(new Date(m.date).getTime())) {
      routes.push({ path: 'football/data/' + slug + '-next.ics', data: calendarFile(name + ' · 下一场', name + '的下一场比赛', calendarEvent(m, name, safeStamp)) });
    }
  }
  const merged = [...all.values()].sort((a, b) => a.date - b.date).flatMap(item => item.lines);
  routes.push({ path: calendarPath('all'), data: calendarFile('关注球队 · 赛程', '关注的 9 支球队接下来的比赛，北京时间。来自 axtrivc.cv，每 3 小时同步 ESPN。', merged) });
  return routes;
});

// 「订阅赛程」控件：webcal:// 一键订阅、复制 https 链接、直接下载。没有脚本时复制按钮隐藏，其余照常可用。
const escHtml = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
function calendarSubscribe(slug) {
  const https = SITE_HOST() + '/' + calendarPath(slug);
  const webcal = https.replace(/^https?:/, 'webcal:');
  const label = slug === 'all' ? '9 支关注球队' : ((followed.find(([, s]) => s === slug) || [])[2] || slug);
  const id = 'cal-' + slug;
  return '<details class="fb-cal">'
    + '<summary><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14" rx="2"></rect><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"></path></svg>订阅赛程</summary>'
    + '<div class="fb-cal-panel">'
    + '<p class="fb-cal-note">把' + (/^\d/.test(label) ? ' ' : '') + escHtml(label) + '接下来的比赛加进手机或电脑日历，北京时间，随数据快照每 3 小时更新。</p>'
    + '<label class="fb-cal-label" for="' + id + '">订阅地址</label>'
    + '<div class="fb-cal-row"><input class="fb-cal-url" id="' + id + '" type="text" value="' + escHtml(https) + '" readonly spellcheck="false">'
    + '<button class="fb-cal-copy" type="button" data-copy="#' + id + '" hidden>复制链接</button></div>'
    + '<p class="fb-cal-actions"><a class="fb-cal-open" href="' + escHtml(webcal) + '">在日历应用中订阅</a>'
    + '<a class="fb-cal-file" href="/' + calendarPath(slug) + '" download>下载 .ics</a></p>'
    + '</div></details>';
}
hexo.extend.helper.register('calendar_subscribe', calendarSubscribe);

// ==================== 赛季档案：积分走势与赛果（data/season/<slug>.json，快照每次运行累积） ====================
function readSeason(slug) {
  try { return JSON.parse(fs.readFileSync(nodePath.join(dataDir(), 'season', slug + '.json'), 'utf8')); } catch (error) { return null; }
}
const POINTS = { W: 3, D: 1, L: 0 };
const RESULT_ZH = { W: ['w', '胜'], D: ['d', '平'], L: ['l', '负'] };
function seasonArchive(archive, snap) {
  const label = archive && archive.current;
  const season = label && archive.seasons && archive.seasons[label];
  const matches = (season && season.matches) || [];
  if (!matches.length) return '';
  const league = season.league;
  // 积分走势只算本联赛；美职联季后赛也挂在 usa.1 下，按积分榜的已赛场次截断
  let league_games = matches.filter(m => m.comp === league && POINTS[m.result] != null);
  const played = snap && snap.summary && snap.summary.played;
  if (played && league_games.length > played) league_games = league_games.slice(0, played);
  let total = 0;
  const points = league_games.map(m => (total += POINTS[m.result]));
  const W = 480, H = 176, L = 30, R = 8, T = 10, B = 26;
  let chart = '';
  if (points.length >= 2) {
    const n = points.length, step = n * 3 > 60 ? 20 : 10, max = Math.ceil(n * 3 / step) * step;
    const x = i => L + (W - L - R) * (n === 1 ? 0 : i / (n - 1));
    const y = v => T + (H - T - B) * (1 - v / max);
    const fixed = v => Math.round(v * 10) / 10;
    const ticks = Array.from({ length: max / step + 1 }, (_, i) => i * step);
    const pace = 'M' + fixed(x(0)) + ' ' + fixed(y(3)) + 'L' + fixed(x(n - 1)) + ' ' + fixed(y(n * 3));
    const line = points.map((v, i) => (i ? 'L' : 'M') + fixed(x(i)) + ' ' + fixed(y(v))).join('');
    const area = line + 'L' + fixed(x(n - 1)) + ' ' + fixed(y(0)) + 'L' + fixed(x(0)) + ' ' + fixed(y(0)) + 'Z';
    const lastX = fixed(x(n - 1)), lastY = fixed(y(points[n - 1]));
    const avg = (points[n - 1] / n).toFixed(2);
    chart = '<figure class="tsa-chart">'
      + '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="tsa-cap">'
      + ticks.map(v => '<line class="tsa-grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + fixed(y(v)) + '" y2="' + fixed(y(v)) + '"></line>'
        + '<text class="tsa-tick" x="' + (L - 8) + '" y="' + fixed(y(v) + 4) + '" text-anchor="end">' + v + '</text>').join('')
      + '<path class="tsa-pace" d="' + pace + '"></path>'
      + '<path class="tsa-area" d="' + area + '"></path>'
      + '<path class="tsa-line" d="' + line + '"></path>'
      + points.map((v, i) => '<circle class="tsa-dot is-' + RESULT_ZH[league_games[i].result][0] + '" cx="' + fixed(x(i)) + '" cy="' + fixed(y(v)) + '" r="2.6"></circle>').join('')
      + '<circle class="tsa-last" cx="' + lastX + '" cy="' + lastY + '" r="4.2"></circle>'
      + '<text class="tsa-tick" x="' + L + '" y="' + (H - 6) + '">第 1 轮</text>'
      + '<text class="tsa-tick" x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end">第 ' + n + ' 轮</text>'
      + '</svg>'
      + '<figcaption id="tsa-cap"><b>' + points[n - 1] + '</b> 分 · ' + n + ' 轮 · 场均 ' + avg + ' 分<span>虚线为全胜进度</span></figcaption>'
      + '</figure>';
  }
  const rows = matches.slice().reverse().map(m => {
    const w = TeamView.when(m.date) || {};
    const [cls, text] = RESULT_ZH[m.result] || ['d', '平'];
    const scoreText = m.gf == null || m.ga == null ? '' : m.gf + '–' + m.ga;
    const comp = escHtml([m.comp_zh, m.round].filter(Boolean).join(' · '));
    const opp = '<span class="tsa-opp"><em>' + (m.home ? '主' : '客') + '</em>' + escHtml((m.opp || {}).name || '') + '</span>';
    const cells = '<time datetime="' + escHtml(m.date) + '">' + escHtml(w.md || '') + '</time><span class="tsa-comp">' + comp + '</span>' + opp
      + '<b class="tsa-score">' + escHtml(scoreText) + (m.pens ? '<small>点 ' + escHtml(m.pens) + '</small>' : '') + '</b>'
      + '<span class="tsa-mark is-' + cls + '">' + text + '</span>';
    const link = m.link && /^https:\/\/([a-z0-9-]+\.)*espn\.com\//i.test(m.link) ? m.link : '';
    return '<li>' + (link ? '<a href="' + escHtml(link) + '" target="_blank" rel="noopener noreferrer">' + cells + '</a>' : '<div>' + cells + '</div>') + '</li>';
  });
  const tally = { W: 0, D: 0, L: 0 };
  matches.forEach(m => { if (tally[m.result] != null) tally[m.result]++; });
  const head = '<p class="tsa-tally">全部赛事 ' + matches.length + ' 场<span class="t-dot" aria-hidden="true">·</span>'
    + tally.W + ' 胜 ' + tally.D + ' 平 ' + tally.L + ' 负</p>';
  const first = rows.slice(0, 6).join(''), rest = rows.slice(6).join('');
  const list = '<ol class="tsa-list">' + first + '</ol>'
    + (rest ? '<details class="tsa-more"><summary>更早的 ' + (rows.length - 6) + ' 场</summary><ol class="tsa-list">' + rest + '</ol></details>' : '');
  return '<div class="tsa' + (chart ? '' : ' is-list-only') + '">' + chart + '<div class="tsa-results">' + head + list + '</div></div>';
}

function readTeams() {
  try { return JSON.parse(fs.readFileSync(nodePath.join(dataDir(), 'teams.json'), 'utf8')); } catch (error) { return null; }
}
hexo.extend.helper.register('football_teams', readTeams);
