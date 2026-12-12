const { execFileSync } = require('node:child_process');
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

function editorialMarkup(markup) {
  const places = { '🥇': '1', '🥈': '2', '🥉': '3' };
  return markup.split(/(<script\b[^>]*>[\s\S]*?<\/script\s*>)/gi).map((part, index) => {
    if (index % 2) return part;
    return part
      .replace(/(<span class="wc-scorer-rank">)([🥇🥈🥉])(<\/span>)/gu, (_, open, rank, close) => open + places[rank] + close)
      .replace(icon, '');
  }).join('');
}

function beijingMonth() {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit'
  }).formatToParts(new Date());
  return parts.find(part => part.type === 'year').value + '.' + parts.find(part => part.type === 'month').value;
}

function series(post) {
  const slug = /(?:^|\/)espanol-([abc][1-2])-(\d+)-/.exec(post.source || post.path || '');
  if (!slug) return null;
  return { level: slug[1].toUpperCase(), number: Number(slug[2]), padded: slug[2] };
}

function summary(post) {
  const item = series(post);
  const date = post.date;
  const short = item && title(post.title).split(/[：:]/).at(-1);
  return {
    title: item ? '西班牙语 ' + item.level + '｜' + short : title(post.title),
    category: item ? '西语' : names(post)[0] || '文章',
    tags: tags(post), href: route(post.path),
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

function summaryText(post) {
  return text(post.description || post.excerpt || '');
}

// Use Shanghai calendar dates regardless of the build machine's time zone.
const beijingTime = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
const dayMs = 86400000;
const dayKey = date => Date.parse(beijingTime.format(date.valueOf()).slice(0, 10)) / dayMs;

function lastCommit() {
  try {
    const stamp = execFileSync('git', ['log', '-1', '--format=%ct'], {
      cwd: hexo.base_dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']
    }).trim();
    if (!/^\d+$/.test(stamp)) return '';
    const hours = Math.max(0, Math.floor((Date.now() - Number(stamp) * 1000) / 3600000));
    return hours + ' 小时前提交';
  } catch {
    return '';
  }
}

function updateRiver(posts) {
  const today = dayKey(new Date());
  const date = new Date(today * dayMs);
  const monday = today - (date.getUTCDay() + 6) % 7;
  const counts = new Map();
  let reports = 0, originals = 0;
  for (const post of posts) {
    const day = dayKey(post.date);
    if (day > today) continue;
    counts.set(day, (counts.get(day) || 0) + 1);
    if (day >= monday) {
      if (kind(post)) reports++;
      else originals++;
    }
  }
  const end = counts.has(today) ? today : today - 1;
  let streak = 0;
  while (counts.has(end - streak)) streak++;

  // Seven consecutive days per column, ending today. The streak can span
  // more days than are visible in either layout.
  const weeks = 36, compactWeeks = 18;
  const start = today - weeks * 7 + 1;
  const cells = Array.from({ length: weeks * 7 }, (_, i) => {
    const day = start + i;
    const count = counts.get(day) || 0;
    return { iso: new Date(day * dayMs).toISOString().slice(0, 10), count,
      level: count >= 4 ? 3 : Math.min(count, 2) };
  });
  const months = Array(weeks).fill('');
  cells.forEach(({ iso }, i) => {
    const month = Number(iso.slice(5, 7));
    if ((!i || iso.endsWith('-01')) && (date.getUTCMonth() + 1 - month) % 2 === 0) {
      months[Math.floor(i / 7)] = month + '月';
    }
  });
  const summary = n => {
    const total = cells.slice(-n * 7).reduce((sum, cell) => sum + cell.count, 0);
    return '近 ' + n + ' 周共 ' + total + ' 篇，连续 ' + streak + ' 天';
  };
  return { cells, months, weeks, compactWeeks, reports, originals, streak,
    summary: summary(weeks), compactSummary: summary(compactWeeks) };
}

function updated(post) {
  if (!post) return { date: '', iso: '' };
  const time = beijingTime.format(post.date.valueOf());
  return { date: time.slice(5, 10).replace('-', '.') + ' · ' + time.slice(11) + ' 更新',
    iso: new Date(post.date.valueOf()).toISOString() };
}

function reportTitle(post) {
  return text(post.digest_title) || summaryText(post).split(/[·•]/)[0].trim() || title(post.title);
}

// Older editions have no digest_scores. Only read completed games from
// their own match rows, never another day's results.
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

function homeReport(post) {
  if (!post) return { ...updated(), title: '等待下一期日报', scores: [], href: '/football/' };
  const games = Array.isArray(post.digest_scores) ? post.digest_scores : legacyScores(post);
  const scores = games.map(game => {
    const [home, away] = text(game.teams).split(/\s+[–—-]\s+/);
    return { home, away, score: text(game.score).replace(/\s*[-–—:]\s*/, ' : ') };
  }).filter(game => game.home && game.away && game.score).slice(0, 4);
  const total = post.digest_match_count;
  const remaining = limit => Number.isInteger(total) && total >= scores.length
    ? total - Math.min(limit, scores.length) : null;
  return { ...updated(post), title: reportTitle(post), scores, href: route(post.path),
    remaining: remaining(4), compactRemaining: remaining(3) };
}

hexo.extend.generator.register('index', () => ({
  path: 'index.html', layout: ['index'], data: { magazineHome: true, title: '首页', path: '' }
}));
hexo.extend.generator.register('magazine-articles', () => ({
  path: 'articles/index.html', layout: ['articles'], data: { title: '文章', path: 'articles/' }
}));
hexo.extend.generator.register('magazine-404', () => ({
  path: '404.html', layout: ['404'], data: { title: '这一页走丢了', path: '404.html' }
}));
hexo.extend.helper.register('magazine_title', title);
hexo.extend.helper.register('magazine_body', editorialMarkup);

hexo.extend.helper.register('magazine_home', () => {
  const posts = currentPosts();
  const original = posts.filter(post => !kind(post));
  const morning = posts.find(post => kind(post) === 'football-morning');
  const evening = posts.find(post => kind(post) === 'football-evening');
  const github = posts.find(post => kind(post) === 'github-daily');
  const archive = hexo.locals.get('categories').findOne({ name: 'GitHub 日报' });
  const archiveUrl = archive ? route(archive.path) : '/articles/';
  return {
    count: posts.length, month: beijingMonth(),
    recent: original.slice(0, 4).map(summary), years: groupYears(original),
    lastCommit: lastCommit(), river: updateRiver(posts),
    morning: homeReport(morning), evening: homeReport(evening),
    latest: evening && (!morning || byDate(evening, morning) < 0) ? 'evening' : 'morning',
    github: github ? {
      title: summaryText(github) || title(github.title), ...updated(github),
      href: route(github.path), archive: archiveUrl
    } : { title: '等待下一期日报', ...updated(), href: archiveUrl, archive: archiveUrl }
  };
});

hexo.extend.helper.register('magazine_library', page => {
  const filtered = !!(page.category || page.tag);
  const items = filtered ? page.posts?.toArray() || [] : currentPosts().filter(post => !kind(post));
  const years = groupYears(items);
  const categories = new Set();
  const allTags = new Set();
  for (const { posts } of years) {
    posts.forEach(post => { categories.add(post.category); post.tags.forEach(tag => allTags.add(tag)); });
  }
  return {
    title: title(page.category || page.tag || page.title || '文章'),
    filtered, years, categories: [...categories], tags: [...allTags]
  };
});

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
  if (!football) content = content.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, match => '<div class="table-scroll">' + match + '</div>');
  const iso = page.date.format('YYYY-MM-DD');
  return {
    title: lesson ? title(page.title).split(/[：:]/).at(-1) : title(page.title),
    kicker: lesson ? '西语 · ' + lesson.level + ' · 第 ' + lesson.padded + ' 课' : title(names(page)[0] || '文章'),
    description, iso, date: page.date.format('YYYY.MM.DD'), series: lesson, daily, football, content,
    minutes: Math.max(1, Math.ceil(text(content.replace(/<style[\s\S]*?<\/style>/gi, '')).length / 380)),
    prev: position >= 0 && neighbors[position + 1] ? summary(neighbors[position + 1]) : null,
    next: position > 0 ? summary(neighbors[position - 1]) : null
  };
});

hexo.extend.helper.register('magazine_section', page => {
  const source = page.source || page.path || '';
  if (series(page) || source.startsWith('espanol/')) return 'espanol';
  if (kind(page).startsWith('football-') || source.startsWith('football/')) return 'football';
  return /^(tools|music|guestbook)\//.exec(source)?.[1] || 'articles';
});

hexo.extend.helper.register('magazine_meta', page => {
  const canonical = new URL(route(page.magazineHome ? '' : page.path || '').replace(/index\.html$/, ''), hexo.config.url).href;
  return {
    canonical, title: title(page.title || hexo.config.title),
    description: title(page.description || page.excerpt || hexo.config.description).slice(0, 180),
    noindex: !!kind(page) || page.noindex === true
  };
});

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
