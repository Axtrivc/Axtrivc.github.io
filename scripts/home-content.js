// 首页、文章库、分类与标签索引、文章页的模板数据（工作流 A 维护）。
// 只在构建时运行；运行时的相对时间、学习进度由 magazine.js 在客户端补上。
const fs = require('node:fs');
const path = require('node:path');
const { stripHTML, unescapeHTML, url_for } = require('hexo-util');

const reportPath = /(?:^|\/)(football-(?:morning|evening)|github-daily|freebie-daily)-\d{4}-\d{2}-\d{2}(?:\.md|\/|$)/;
const icon = /[\u2600-\u27bf\u{1f300}-\u{1faff}\p{Emoji_Presentation}][\uFE0E\uFE0F\u{E0020}-\u{E007F}]*\u200D?|[\uFE0E\uFE0F]?\u20E3/gu;
const route = pathname => url_for.call(hexo, pathname);
const names = post => post.categories?.toArray().map(entry => entry.name) || [];
const tags = post => post.tags?.toArray().map(entry => entry.name) || [];
const kind = post => reportPath.exec(post.source || post.path || '')?.[1] || '';
const byDate = (a, b) => b.date.valueOf() - a.date.valueOf();
const currentPosts = () => hexo.locals.get('posts').toArray().sort(byDate);
const text = html => unescapeHTML(stripHTML(String(html || ''))).replace(/\s+/g, ' ').trim();
const title = raw => text(raw).replace(icon, '').trim();
const english = value => /[a-z]{3}/i.test(value) && !/\p{Script=Han}/u.test(value);

const TOOLHUB = { url: 'https://axtrivc.com', repo: 'Axtrivc/toolhub', name: 'ToolHub' };
const AUTO = {
  'football-morning': { id: 'football', name: '足球日报', href: '/football/', desc: '早晚两份，关注 9 支球队' },
  'football-evening': { id: 'football', name: '足球日报', href: '/football/', desc: '早晚两份，关注 9 支球队' },
  'github-daily': { id: 'github', name: 'GitHub 日报', category: 'GitHub 日报', desc: '前一天的代码提交汇总' },
  'freebie-daily': { id: 'freebie', name: '白嫖日报', category: '白嫖日报', desc: '免费额度与试用活动' }
};
const FOLLOWED = {
  barcelona: '巴塞罗那', spain: '西班牙', mancity: '曼城', manutd: '曼联', arsenal: '阿森纳',
  bayern: '拜仁', psg: '巴黎', como: '科莫', miami: '迈阿密国际'
};

function editorialMarkup(markup) {
  const places = { '🥇': '1', '🥈': '2', '🥉': '3' };
  return markup.split(/(<script\b[^>]*>[\s\S]*?<\/script\s*>)/gi).map((part, index) => {
    if (index % 2) return part;
    return part
      .replace(/(<span class="wc-scorer-rank">)([🥇🥈🥉])(<\/span>)/gu, (_, open, rank, close) => open + places[rank] + close)
      .replace(icon, '');
  }).join('');
}

// ---------------------------------------------------------------- 时间
// 构建机可能不在北京时区，日期一律按北京日历计算。
const beijing = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
const dayMs = 86400000;
const stamp = value => beijing.format(value.valueOf());   // "2026-12-17 08:00"
const dayKey = value => Date.parse(stamp(value).slice(0, 10)) / dayMs;
const short = value => stamp(value).slice(5, 10).replace('-', '.');

// digest_lead.kickoff / digest_next.kickoff 可能是 ISO，也可能是
// "Mon 2026-12-21 12:30 AM CST (UTC+08:00)" 这种带时区说明的写法。
function kickoff(raw) {
  if (!raw) return null;
  const value = String(raw);
  const human = /(\d{4}-\d{2}-\d{2})\s+(\d{1,2}):(\d{2})\s*([AP]M)?[^(]*(?:\(UTC([+-]\d{2}):?(\d{2})\))?/i.exec(value);
  if (human) {
    let hour = Number(human[2]) % 12;
    if (!human[4]) hour = Number(human[2]);
    else if (/pm/i.test(human[4])) hour += 12;
    const offset = human[5] ? human[5] + ':' + human[6] : '+08:00';
    const date = new Date(human[1] + 'T' + String(hour).padStart(2, '0') + ':' + human[3] + ':00' + offset);
    if (!Number.isNaN(date.valueOf())) return date;
  }
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? null : date;
}
const kickoffLabel = date => date ? stamp(date).slice(5).replace('-', '.') : '';

// ---------------------------------------------------------------- 构建时数据
// ToolHub 最近一次人工提交：构建时读 GitHub API，排除机器人；失败就不显示时间。
let toolhubCommit = null;
hexo.extend.filter.register('before_generate', async () => {
  if (toolhubCommit !== null || process.env.HARK_OFFLINE) return;
  toolhubCommit = false;
  try {
    const headers = { 'user-agent': 'axtrivc-blog-build', accept: 'application/vnd.github+json' };
    const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
    if (token) headers.authorization = 'Bearer ' + token;
    const response = await fetch('https://api.github.com/repos/' + TOOLHUB.repo + '/commits?per_page=30',
      { headers, signal: AbortSignal.timeout(6000) });
    if (!response.ok) throw new Error(String(response.status));
    const commits = await response.json();
    const human = commits.find(item => {
      const author = item.author?.login || item.commit?.author?.name || '';
      return item.author?.type !== 'Bot' && !/\[bot\]$|^github-actions|dependabot/i.test(author);
    });
    if (human) {
      toolhubCommit = {
        at: human.commit.committer?.date || human.commit.author?.date,
        message: human.commit.message.split('\n')[0].replace(/\s*\(#\d+\)$/, '')
      };
    }
  } catch (error) {
    hexo.log.warn('ToolHub 提交时间读取失败，首页不显示时间：%s', error.message);
  }
});

const readSource = file => {
  try { return fs.readFileSync(path.join(hexo.source_dir, file), 'utf8'); } catch { return ''; }
};

// 学习中心单元数：从课程数据里数单元 id；数据格式变了数不到就不显示数字。
let unitCache;
function courseUnits() {
  if (unitCache) return unitCache;
  const levels = {};
  let dir = [];
  try { dir = fs.readdirSync(path.join(hexo.source_dir, 'espanol', 'data')); } catch {}
  for (const file of dir) {
    for (const [, level, number] of readSource('espanol/data/' + file).matchAll(/\bid\s*:\s*['"]([abc][12])-(\d+)['"]/gi)) {
      (levels[level.toUpperCase()] ||= new Set()).add(Number(number));
    }
  }
  const total = Object.values(levels).reduce((sum, set) => sum + set.size, 0);
  unitCache = { total, levels: Object.fromEntries(Object.entries(levels).map(([key, set]) => [key, set.size])) };
  return unitCache;
}

function playlistCount() {
  return new Set(Array.from(readSource('music/index.html').matchAll(/data-spotify="([A-Za-z0-9]{22})"/g), m => m[1])).size;
}

// /football/data/teams.json 由工作流 B 产出；不存在就当没有。
function teamSnapshot() {
  try { return JSON.parse(readSource('football/data/teams.json')) || null; } catch { return null; }
}

const pageExists = target => hexo.locals.get('pages').toArray().some(page => page.path === target);

// ---------------------------------------------------------------- 文章摘要
function series(post) {
  const slug = /(?:^|\/)espanol-([abc][1-2])-(\d+)-/.exec(post.source || post.path || '');
  if (!slug) return null;
  return { level: slug[1].toUpperCase(), number: Number(slug[2]), padded: slug[2] };
}

function postType(post) {
  if (series(post)) return { id: 'lesson', label: '西语课文' };
  const category = names(post)[0] || '随笔';
  return { id: 'c-' + category, label: category === '生活' ? '随笔' : category };
}

function summary(post) {
  const item = series(post);
  const date = post.date;
  const lesson = item && title(post.title).split(/[：:]/).at(-1);
  const type = postType(post);
  return {
    title: item ? '西班牙语 ' + item.level + '｜' + lesson : title(post.title),
    category: item ? '西语' : type.label, type: type.id, typeLabel: type.label,
    tags: tags(post), href: route(post.path), auto: !!kind(post),
    iso: date.format('YYYY-MM-DD'), date: date.format('MM.DD'), year: date.format('YYYY')
  };
}

function groupYears(posts) {
  const years = new Map();
  for (const item of posts.map(summary)) {
    if (!years.has(item.year)) years.set(item.year, []);
    years.get(item.year).push(item);
  }
  return Array.from(years, ([label, items]) => ({ label, posts: items }));
}

const summaryText = post => text(post.description || post.excerpt || '');

// ---------------------------------------------------------------- 首页：此刻
function nowStrip(posts) {
  const data = hexo.locals.get('data') || {};
  const listen = (data.now || []).find(item => item.label === '在听');
  const lessons = posts.filter(series);
  const latestLesson = lessons[0];
  const units = courseUnits();
  const cells = [];
  cells.push({
    id: 'learn', label: '在学', href: '/espanol/',
    title: latestLesson ? '西语 ' + series(latestLesson).level + ' · ' + title(latestLesson.title).split(/[：:]/).at(-1) : '西班牙语',
    note: units.total ? '学习中心 ' + units.total + ' 单元' : '学习中心'
  });
  const fresh = listen?.updated && (Date.now() - Date.parse(listen.updated)) / dayMs <= 30;
  const playlists = playlistCount();
  cells.push(fresh
    ? { id: 'listen', label: '在听', title: listen.title, note: listen.note, href: listen.href || '/music/', play: true }
    : { id: 'listen', label: '歌单', title: '我的歌单', note: playlists ? playlists + ' 个歌单' : 'Spotify', href: '/music/', play: true });
  cells.push({
    id: 'make', label: '在做', title: TOOLHUB.name, href: TOOLHUB.url, external: true,
    note: '在线工具站', at: toolhubCommit ? toolhubCommit.at : '', message: toolhubCommit ? toolhubCommit.message : ''
  });
  return cells;
}

// ---------------------------------------------------------------- 首页：更新河道
// 12 周 × 7 天。原创与课文才上强调色，日报只占一条细线色，读得出「写了什么」。
function updateRiver(posts, weeks = 12, compactWeeks = 6) {
  const today = dayKey(new Date());
  const counts = new Map();
  for (const post of posts) {
    const day = dayKey(post.date);
    if (day > today) continue;
    const entry = counts.get(day) || { auto: 0, own: 0 };
    if (kind(post)) entry.auto++;
    else entry.own++;
    counts.set(day, entry);
  }
  const end = counts.has(today) ? today : today - 1;
  let streak = 0;
  while (counts.has(end - streak)) streak++;
  // 列从周一开始，最后一列是本周
  const weekday = (new Date(today * dayMs).getUTCDay() + 6) % 7;
  const start = today - weekday - (weeks - 1) * 7;
  const cells = Array.from({ length: weeks * 7 }, (_, i) => {
    const day = start + i;
    const entry = counts.get(day) || { auto: 0, own: 0 };
    const iso = new Date(day * dayMs).toISOString().slice(0, 10);
    return { iso, future: day > today, own: entry.own, auto: entry.auto,
      level: entry.own ? 'own' : entry.auto ? 'auto' : 'none' };
  });
  const originals = posts.filter(post => !kind(post));
  const last = originals[0];
  const ownCount = n => cells.slice(-n * 7).reduce((sum, cell) => sum + cell.own, 0);
  const autoCount = n => cells.slice(-n * 7).reduce((sum, cell) => sum + cell.auto, 0);
  const label = n => '近 ' + n + ' 周：原创 ' + ownCount(n) + ' 篇，自动日报 ' + autoCount(n) + ' 期，连续更新 ' + streak + ' 天';
  return {
    cells, weeks, compactWeeks, streak, lastOwn: last ? short(last.date) : '',
    lastOwnIso: last ? last.date.format('YYYY-MM-DD') : '',
    summary: label(weeks), compactSummary: label(compactWeeks)
  };
}

// ---------------------------------------------------------------- 首页：今日
// 契约见 PLAN §4.3：digest_title_zh / digest_lead / digest_next 都是可选字段，旧期降级。
const statusLabel = { ft: '完场', live: '进行中', up: '未开赛' };
function splitTeams(value) {
  const [home, away] = text(value).split(/\s+[–—-]\s+/);
  return { home, away };
}
const scoreText = value => text(value).replace(/\s*[-–—:]\s*/, '-');

function legacyScores(post) {
  const scores = [];
  for (const row of (post.content || '').split('<div class="fm-m">').slice(1)) {
    const teams = Array.from(row.matchAll(/<span class="nm">([^<]+)<\/span>/g), m => text(m[1]));
    const score = row.match(/class="fm-score">\s*(\d+\s*[-–:]\s*\d+)\s*</);
    if (teams.length === 2 && score) scores.push({ teams: teams.join(' – '), score: score[1] });
    if (scores.length === 4) break;
  }
  return scores;
}

function updated(post) {
  if (!post) return { date: '', iso: '' };
  return { date: short(post.date) + ' · ' + stamp(post.date).slice(11), iso: new Date(post.date.valueOf()).toISOString() };
}

function nextFixtures(post) {
  const list = Array.isArray(post?.digest_next) ? post.digest_next : [];
  let items = list.map(item => {
    const date = kickoff(item.kickoff);
    return { team: text(item.team), slug: item.slug, opponent: text(item.opponent), home: item.home !== false,
      competition: text(item.competition), date, when: kickoffLabel(date) };
  });
  if (!items.length) {
    const snapshot = teamSnapshot();
    items = (snapshot?.teams || []).filter(team => team.next?.kickoff).map(team => {
      const date = kickoff(team.next.kickoff);
      return { team: FOLLOWED[team.slug] || text(team.name), slug: team.slug, opponent: text(team.next.opponent),
        home: team.next.home !== false, competition: text(team.next.competition), date, when: kickoffLabel(date) };
    });
  }
  return items.filter(item => item.team && item.opponent && item.date && item.date > Date.now() - 3 * 3600000)
    .sort((a, b) => a.date - b.date).slice(0, 2)
    .map(item => ({ ...item, href: item.slug && FOLLOWED[item.slug] ? route('football/teams/' + item.slug + '.html') : '' }));
}

function homeReport(post) {
  if (!post) return { ...updated(), title: '等待下一期日报', english: false, scores: [], next: [], href: '/football/' };
  const zh = text(post.digest_title_zh);
  const raw = text(post.digest_title) || summaryText(post).split(/[·•]/)[0].trim() || title(post.title);
  const headline = zh || raw;
  const games = (Array.isArray(post.digest_scores) ? post.digest_scores : legacyScores(post)).map(game => ({
    ...splitTeams(game.teams), score: scoreText(game.score)
  })).filter(game => game.home && game.away && game.score);
  let lead = null;
  const source = post.digest_lead;
  if (source && source.home && source.away) {
    const date = kickoff(source.kickoff);
    lead = { home: text(source.home), away: text(source.away), score: source.score ? scoreText(source.score) : '',
      status: statusLabel[source.status] ? source.status : (source.score ? 'ft' : 'up'),
      competition: text(source.competition), when: kickoffLabel(date), followed: !!source.followed };
  }
  // 旧期没有 digest_lead：不把随便哪一场放大成头版，只列比分。
  if (lead) lead.statusLabel = statusLabel[lead.status];
  const others = games.filter(game => !lead || game.home !== lead.home || game.away !== lead.away).slice(0, 3);
  const total = Number.isInteger(post.digest_match_count) ? post.digest_match_count : null;
  return {
    ...updated(post), title: headline, english: !zh && (post.digest_title_english ?? english(headline)),
    lead, scores: others, next: nextFixtures(post), href: route(post.path),
    matches: total, news: Number.isInteger(post.digest_news_count) ? post.digest_news_count : null
  };
}

// ---------------------------------------------------------------- 生成器
hexo.extend.generator.register('index', () => ({
  path: 'index.html', layout: ['index'], data: { magazineHome: true, title: '首页', path: '' }
}));
hexo.extend.generator.register('magazine-articles', () => ({
  path: 'articles/index.html', layout: ['articles'], data: { title: '文章', path: 'articles/', library: true }
}));
hexo.extend.generator.register('magazine-404', () => ({
  path: '404.html', layout: ['404'], data: { title: '这一页走丢了', path: '404.html' }
}));

// /archives/ 与 /articles/ 内容重复：覆盖 hexo-generator-archive，只留跳转页。
// 旧的逐年、逐月地址也各留一个跳转页，书签不至于 404。
hexo.extend.generator.register('archive', locals => {
  const targets = new Set(['archives/']);
  for (const post of locals.posts.toArray()) {
    targets.add('archives/' + post.date.format('YYYY') + '/');
    targets.add('archives/' + post.date.format('YYYY/MM') + '/');
  }
  return Array.from(targets, target => ({
    path: target + 'index.html', layout: ['redirect'],
    data: { title: '文章', path: target, redirect: '/articles/', noindex: true }
  }));
});

hexo.extend.helper.register('magazine_title', title);
hexo.extend.helper.register('magazine_body', editorialMarkup);

// ---------------------------------------------------------------- 首页
hexo.extend.helper.register('magazine_home', () => {
  const posts = currentPosts();
  const original = posts.filter(post => !kind(post));
  const morning = posts.find(post => kind(post) === 'football-morning');
  const evening = posts.find(post => kind(post) === 'football-evening');
  const github = posts.find(post => kind(post) === 'github-daily');
  const ghCategory = hexo.locals.get('categories').findOne({ name: 'GitHub 日报' });
  const ghArchive = ghCategory ? route(ghCategory.path) : '/articles/#auto';
  const units = courseUnits();
  const lessons = original.filter(series).length;
  const playlists = playlistCount();
  const latest = evening && (!morning || byDate(evening, morning) < 0) ? 'evening' : 'morning';
  const today = homeReport(latest === 'evening' ? evening : morning);
  return {
    originals: original.length, reports: posts.length - original.length,
    month: stamp(new Date()).slice(0, 7).replace('-', '.'),
    now: nowStrip(posts), recent: original.slice(0, 6).map(summary), river: updateRiver(posts),
    morning: homeReport(morning), evening: homeReport(evening), latest,
    github: github ? {
      title: summaryText(github) || title(github.title), ...updated(github), href: route(github.path), archive: ghArchive
    } : { title: '等待下一期日报', ...updated(), href: ghArchive, archive: ghArchive },
    // 栏目索引的固定文案写在 index.ejs（字体子集脚本只扫描模板），这里只给实时信息。
    live: {
      espanol: [units.total ? units.total + ' 单元' : '', lessons ? lessons + ' 篇课文' : ''].filter(Boolean).join(' · '),
      football: [today.matches != null ? '最新一期 ' + today.matches + ' 场' : '',
        today.next[0] ? today.next[0].team + ' ' + today.next[0].when + ' 对 ' + today.next[0].opponent : ''].filter(Boolean).join(' · '),
      tools: '',
      music: playlists ? playlists + ' 个歌单' : ''
    },
    toolhub: TOOLHUB.url
  };
});

// ---------------------------------------------------------------- 外壳
hexo.extend.helper.register('magazine_shell', () => {
  const units = courseUnits();
  const playlists = playlistCount();
  const about = pageExists('about/index.html');
  const nav = [
    { name: '文章', href: '/articles/', id: 'articles', desc: '随笔与西语课文' },
    { name: '西语', href: '/espanol/', id: 'espanol', desc: units.total ? 'A1 到 C1 · ' + units.total + ' 单元' : 'A1 到 C1' },
    { name: '足球', href: '/football/', id: 'football', desc: '早晚两份 · 关注 9 队' },
    { name: '工具', href: '/tools/', id: 'tools', desc: '浏览器本地运行的小工具' },
    { name: '音乐', href: '/music/', id: 'music', desc: playlists ? playlists + ' 个 Spotify 歌单' : 'Spotify 歌单' },
    { name: '留言', href: '/guestbook/', id: 'guestbook', desc: '用 GitHub 登录即可留言' }
  ];
  if (about) nav.push({ name: '关于', href: '/about/', id: 'about', desc: '这个站和我', secondary: true });
  return { nav, about, built: stamp(new Date()), builtIso: new Date().toISOString(), toolhub: TOOLHUB.url };
});

// ---------------------------------------------------------------- 文章库
function autoColumns(posts) {
  const groups = new Map();
  for (const post of posts) {
    const meta = AUTO[kind(post)];
    if (!meta) continue;
    if (!groups.has(meta.id)) groups.set(meta.id, { ...meta, count: 0, latest: post });
    groups.get(meta.id).count++;
  }
  return ['football', 'github', 'freebie'].filter(id => groups.has(id)).map(id => {
    const group = groups.get(id);
    const category = group.category && hexo.locals.get('categories').findOne({ name: group.category });
    return {
      id, name: group.name, desc: group.desc, count: group.count, href: group.href || (category ? route(category.path) : '/articles/'),
      latest: { edition: { 'football-morning': '早报', 'football-evening': '晚报' }[kind(group.latest)] || '', href: route(group.latest.path),
        date: short(group.latest.date), iso: group.latest.date.format('YYYY-MM-DD') }
    };
  });
}

function taxonomy(type) {
  const list = hexo.locals.get(type === 'tags' ? 'tags' : 'categories').toArray().map(entry => {
    const posts = entry.posts.toArray();
    const own = posts.filter(post => !kind(post)).length;
    return { name: entry.name, href: route(entry.path), count: posts.length, own, auto: own === 0 };
  }).filter(entry => entry.count);
  return list.sort((a, b) => (a.auto - b.auto) || (b.own - a.own) || (b.count - a.count) || a.name.localeCompare(b.name, 'zh'));
}

hexo.extend.helper.register('magazine_taxonomy', taxonomy);

hexo.extend.helper.register('magazine_library', page => {
  const filtered = !!(page.category || page.tag);
  const all = currentPosts();
  const items = filtered ? page.posts?.toArray() || [] : all.filter(post => !kind(post));
  const years = groupYears(items);
  const types = new Map();
  for (const { posts } of years) {
    posts.forEach(post => {
      const type = types.get(post.type) || { id: post.type, label: post.typeLabel, count: 0 };
      type.count++;
      types.set(post.type, type);
    });
  }
  let entry = null;
  if (page.category) entry = hexo.locals.get('categories').findOne({ name: page.category });
  if (page.tag) entry = hexo.locals.get('tags').findOne({ name: page.tag });
  const total = entry ? entry.posts.length : items.length;
  const autoOnly = filtered && items.length > 0 && items.every(post => kind(post));
  return {
    title: title(page.category || page.tag || page.title || '文章'),
    eyebrow: page.category ? '分类' : page.tag ? '标签' : '文章库',
    filtered, years, total, autoOnly, count: items.length,
    types: [...types.values()].sort((a, b) => b.count - a.count),
    auto: filtered ? [] : autoColumns(all),
    current: page.current || 1, pages: page.total || 1
  };
});

// ---------------------------------------------------------------- 文章页
hexo.extend.helper.register('magazine_article', page => {
  const report = kind(page);
  const football = report.startsWith('football-');
  const daily = !!report;
  const lesson = series(page);
  const entries = currentPosts().filter(post => kind(post) === report);
  const neighbors = lesson ? entries.filter(post => series(post)?.level === lesson.level)
    .sort((a, b) => series(b).number - series(a).number) : entries;
  const position = neighbors.findIndex(post => post.path === page.path);
  const firstQuote = page.content?.match(/<blockquote>\s*<p>([\s\S]*?)<\/p>\s*<\/blockquote>/i);
  const description = title(page.description || (lesson ? firstQuote?.[1] : page.excerpt));
  let content = editorialMarkup(page.content || '')
    .replace(/<h1\b([^>]*)>([\s\S]*?)<\/h1>/gi, (_, attrs, body) => football
      ? '<div class="fm-issue-title">' + title(body) + '</div>' : '<h2' + attrs + '>' + body + '</h2>');
  if (lesson && firstQuote) content = content.replace(firstQuote[0], '');
  if (!football) content = content.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, match => '<div class="table-scroll" tabindex="0" role="region" aria-label="表格，可横向滚动">' + match + '</div>');
  const iso = page.date.format('YYYY-MM-DD');
  const plain = text(content.replace(/<(style|script)[\s\S]*?<\/\1>/gi, ''));
  const chars = (plain.match(/[\p{Script=Han}]/gu) || []).length + (plain.match(/[A-Za-zÀ-ÿ0-9]+/g) || []).length;
  const units = courseUnits();
  const unit = typeof page.unit === 'string' && /^[abc][12]-\d+$/i.test(page.unit) ? page.unit.toLowerCase() : '';
  const pick = post => post && { ...summary(post), full: short(post.date) };
  return {
    title: lesson ? title(page.title).split(/[：:]/).at(-1) : title(page.title),
    kicker: lesson ? '西语 · ' + lesson.level + ' · 第 ' + lesson.padded + ' 课' : title(names(page)[0] || '文章'),
    description, iso, date: page.date.format('YYYY.MM.DD'), series: lesson, daily, football, content,
    seriesTotal: lesson ? units.levels[lesson.level] || 0 : 0,
    unit: unit ? { id: unit, label: unit.toUpperCase().replace('-', ' · ') } : null,
    chars, minutes: Math.max(1, Math.ceil(plain.length / 380)),
    modified: page.updated ? page.updated.toISOString() : page.date.toISOString(), published: page.date.toISOString(),
    prev: position >= 0 && neighbors[position + 1] ? pick(neighbors[position + 1]) : null,
    next: position > 0 ? pick(neighbors[position - 1]) : null
  };
});

hexo.extend.helper.register('magazine_section', page => {
  const source = page.source || page.path || '';
  if (series(page) || source.startsWith('espanol/')) return 'espanol';
  const report = kind(page);
  if (report.startsWith('football-') || source.startsWith('football/')) return 'football';
  if (report) return 'auto';            // GitHub 与白嫖日报：文章库的「自动栏目」，不高亮「文章」
  const match = /^(tools|music|guestbook|about)\//.exec(source)?.[1];
  if (match) return match;
  if (page.magazineHome || page.path === '404.html') return '';
  return 'articles';
});

// SEO：日报、日报类分类与标签、标签分页、跳转页一律 noindex；/archives/ 的 canonical 指 /articles/。
hexo.extend.helper.register('magazine_meta', page => {
  let target = page.magazineHome ? '' : page.path || '';
  if (page.redirect) target = page.redirect.replace(/^\//, '');
  const canonical = new URL(route(target).replace(/index\.html$/, ''), hexo.config.url).href;
  let noindex = !!kind(page) || page.noindex === true;
  if (page.category || page.tag) {
    const entry = page.category ? hexo.locals.get('categories').findOne({ name: page.category })
      : hexo.locals.get('tags').findOne({ name: page.tag });
    const own = entry ? entry.posts.toArray().filter(post => !kind(post)).length : 0;
    if (!own || (page.current && page.current > 1)) noindex = true;
  }
  if ((page.library || page.base) && page.current > 1) noindex = true;
  return {
    canonical, title: title(page.title || hexo.config.title),
    description: title(page.description || page.excerpt || hexo.config.description).slice(0, 180),
    noindex
  };
});
