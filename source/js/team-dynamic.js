/* 球队页视图（TeamView）：构建时与浏览器共用的一份渲染代码。
   - Hexo（scripts/football-archive.js）在构建时 require 本文件，用同源快照 /football/data/<slug>.json 直接输出 HTML；
   - 浏览器里 team-page.js 用同一组函数，把 ESPN 的增量数据换算成快照结构后，只替换变化的栏目。
   本文件只产出字符串，不碰 DOM，也不发请求。栏目标题等固定文案写在 team.ejs 里（宋体子集只收模板里的字）。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TeamView = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const TZ = 'Asia/Shanghai';
  const ESPN_LOGO = 'https://a.espncdn.com/i/teamlogos/soccer/500/';
  const FOLLOWED = new Set(['83', '164', '382', '360', '359', '132', '160', '2572', '20232']);
  const COMP_ZH = {
    'eng.1': '英超', 'esp.1': '西甲', 'ger.1': '德甲', 'ita.1': '意甲', 'fra.1': '法甲', 'usa.1': '美职联',
    'uefa.champions': '欧冠', 'uefa.europa': '欧联', 'uefa.europa.conf': '欧协联', 'eng.fa': '足总杯',
    'eng.league_cup': '联赛杯', 'esp.copa_del_rey': '国王杯', 'esp.super_cup': '西超杯', 'ger.dfb_pokal': '德国杯',
    'ger.super_cup': '德超杯', 'fra.coupe_de_france': '法国杯', 'fra.super_cup': '法超杯', 'ita.coppa_italia': '意大利杯',
    'uefa.super_cup': '欧超杯', 'fifa.intercontinental_cup': '洲际杯', 'fifa.cwc': '世俱杯', 'fifa.world': '世界杯',
    'uefa.euro': '欧洲杯', 'uefa.nations': '欧国联', 'fifa.friendly': '友谊赛', 'uefa.euroq': '欧预赛',
    'concacaf.champions': '中北美冠军杯', 'concacaf.leagues.cup': '联赛杯'
  };
  const LEAGUES = new Set(['eng.1', 'esp.1', 'ger.1', 'ita.1', 'fra.1', 'usa.1']);
  const ROUND_ZH = [
    ['round of 64', '64 强'], ['round of 32', '32 强'], ['round of 16', '16 强'], ['quarterfinal', '1/4 决赛'],
    ['quarter-final', '1/4 决赛'], ['semifinal', '半决赛'], ['semi-final', '半决赛'], ['third place', '季军赛'],
    ['final', '决赛'], ['league phase', '联赛阶段'], ['group stage', '小组赛'], ['knockout round playoff', '附加赛'],
    ['playoff', '附加赛'], ['round one', '首轮']
  ];
  const RESULT = { W: ['w', '胜'], D: ['d', '平'], L: ['l', '负'] };
  const POS = [['G', '门将'], ['D', '后卫'], ['M', '中场'], ['F', '前锋']];

  /* ---------- 基础 ---------- */
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, ch =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  }
  function safeLink(url) {
    try {
      const u = new URL(url);
      return u.protocol === 'https:' && (u.hostname === 'espn.com' || u.hostname.endsWith('.espn.com')) ? u.href : '';
    } catch (error) { return ''; }
  }
  function toInt(value) {
    if (value && typeof value === 'object') value = value.value != null ? value.value : value.displayValue;
    const n = parseInt(value, 10);
    return Number.isNaN(n) ? null : n;
  }
  const fmt = new Intl.DateTimeFormat('zh-CN', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  function when(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    const p = {};
    fmt.formatToParts(d).forEach(part => { p[part.type] = part.value; });
    return { md: p.month + '.' + p.day, wd: p.weekday, hm: p.hour + ':' + p.minute, ymd: p.year + '-' + p.month + '-' + p.day, time: d.getTime() };
  }
  function signed(n) { return n > 0 ? '+' + n : String(n == null ? 0 : n).replace('-', '−'); }
  function groupZh(name) {
    if (!name) return '';
    const g = /group\s+([a-z0-9]+)/i.exec(name);
    if (g) return g[1].toUpperCase() + ' 组';
    if (/eastern/i.test(name)) return '东部';
    if (/western/i.test(name)) return '西部';
    return '';
  }

  /* ---------- ESPN → 快照结构（与 scripts-py/team_snapshot.py 同口径，浏览器补数据时用） ---------- */
  function roundZh(name, league) {
    if (LEAGUES.has(league)) return '';
    const low = String(name || '').toLowerCase();
    const hit = ROUND_ZH.find(([key]) => low.includes(key));
    return hit ? hit[1] : '';
  }
  function parseEvent(raw, teamId, names) {
    const comp = (raw.competitions || [])[0] || {};
    const type = ((raw.status || comp.status || {}).type) || {};
    const sides = {};
    (comp.competitors || []).forEach(c => {
      const team = c.team || {};
      sides[c.homeAway] = {
        id: String(team.id || ''), nameEn: team.shortDisplayName || team.displayName || '?', abbr: team.abbreviation || '',
        score: toInt(c.score), pens: toInt(c.shootoutScore)
      };
    });
    const home = sides.home, away = sides.away;
    if (!home || !away || ![home.id, away.id].includes(String(teamId))) return null;
    const mineHome = home.id === String(teamId);
    const mine = mineHome ? home : away, opp = mineHome ? away : home;
    const league = (raw.league || {}).slug || '';
    let state = type.state || 'pre';
    if (/POSTPONED|CANCEL|SUSPEND/i.test(type.name || '')) state = 'off';
    const match = {
      id: String(raw.id || comp.id || ''), date: raw.date || comp.date || '', comp: league,
      comp_zh: COMP_ZH[league] || (raw.league || {}).name || '', round: roundZh((raw.seasonType || {}).name, league),
      state, home: mineHome,
      opp: { id: opp.id, name: (names && names[opp.id]) || opp.nameEn, name_en: opp.nameEn, abbr: opp.abbr },
      venue: (comp.venue || {}).fullName || '',
      link: safeLink(((raw.links || []).find(l => l.href) || {}).href)
    };
    if (state === 'post' || state === 'in') {
      match.gf = mine.score; match.ga = opp.score;
      if (state === 'post' && mine.score != null && opp.score != null) {
        match.result = mine.score > opp.score ? 'W' : mine.score < opp.score ? 'L' : 'D';
        if (mine.pens != null && opp.pens != null) match.pens = mine.pens + '-' + opp.pens;
      }
      if (state === 'in') match.clock = ((comp.status || raw.status || {}).displayClock) || '';
    }
    return match;
  }
  function mergeEvents(payloads, teamId, names) {
    const seen = new Map();
    payloads.forEach(data => ((data && data.events) || []).forEach(raw => {
      let m = null;
      try { m = parseEvent(raw, teamId, names); } catch (error) { m = null; }
      if (m && m.id && !seen.has(m.id) && !Number.isNaN(new Date(m.date).getTime())) seen.set(m.id, m);
    }));
    return [...seen.values()].sort((a, b) => new Date(a.date) - new Date(b.date));
  }
  function splitEvents(events, now) {
    const live = events.find(m => m.state === 'in') || null;
    const done = events.filter(m => m.state === 'post' && m.result).reverse().slice(0, 5);
    const future = events.filter(m => m.state === 'pre' && new Date(m.date).getTime() > now - 5 * 60000).slice(0, 5);
    return { live, recent: done, upcoming: future };
  }
  function formString(recent) { return recent.slice().reverse().map(m => m.result).join(''); }
  function parseStandings(data, teamId, names) {
    const pick = ((data && data.children) || []).find(child =>
      (((child || {}).standings || {}).entries || []).some(e => String((e.team || {}).id) === String(teamId)));
    if (!pick) return null;
    const rows = ((pick.standings || {}).entries || []).map((e, index) => {
      const team = e.team || {};
      const s = {};
      (e.stats || []).forEach(stat => { s[stat.name] = stat.displayValue !== '' && stat.displayValue != null ? stat.displayValue : stat.value; });
      const id = String(team.id || '');
      return {
        rank: toInt(s.rank) || index + 1, id, name: (names && names[id]) || team.shortDisplayName || team.displayName || '?',
        name_en: team.shortDisplayName || team.displayName || '?', played: toInt(s.gamesPlayed) || 0,
        won: toInt(s.wins) || 0, drawn: toInt(s.ties) || 0, lost: toInt(s.losses) || 0,
        gf: toInt(s.pointsFor) || 0, ga: toInt(s.pointsAgainst) || 0,
        gd: toInt(String(s.pointDifferential || '0').replace('+', '')) || 0, points: toInt(s.points) || 0,
        me: id === String(teamId)
      };
    }).sort((a, b) => a.rank - b.rank);
    return { title: data.name || '', group: pick.name || '', rows };
  }
  function summaryFromTable(table) {
    const me = ((table && table.rows) || []).find(r => r.me);
    if (!me) return null;
    return { rank: me.rank, points: me.points, played: me.played, won: me.won, drawn: me.drawn, lost: me.lost,
      gf: me.gf, ga: me.ga, gd: me.gd, of: table.rows.length };
  }

  /* ---------- 渲染零件 ---------- */
  function crest(ctx, id, size, extra) {
    const tid = String(id || '');
    let src = '';
    if (FOLLOWED.has(tid)) src = '/football/assets/logos/' + tid + '.png';
    else if (ctx && ctx.crests && ctx.crests.has(tid)) src = '/football/assets/crests/' + tid + '.webp';
    else if (/^\d+$/.test(tid) && !(ctx && ctx.missing && ctx.missing.has(tid))) src = ESPN_LOGO + tid + '.png';
    const img = src ? '<img src="' + esc(src) + '" alt="" width="' + size + '" height="' + size + '" loading="lazy" decoding="async"' +
      (src.startsWith('https:') ? ' referrerpolicy="no-referrer"' : '') + '>' : '';
    return '<span class="t-crest' + (extra ? ' ' + extra : '') + '" style="--s:' + size + 'px" aria-hidden="true">' + img + '</span>';
  }
  function venueTag(m) { return m.home ? '主' : '客'; }
  function score(m) { return m.gf == null || m.ga == null ? '' : m.gf + '–' + m.ga; }
  function compLabel(m) { return esc(m.comp_zh) + (m.round ? ' · ' + esc(m.round) : ''); }
  function empty(text) { return '<p class="t-empty">' + esc(text) + '</p>'; }

  /* 报头数字条 */
  function figures(snap) {
    const s = snap.summary;
    const table = snap.table || {};
    const label = (snap.league_zh || '') + (groupZh(table.group) ? ' ' + groupZh(table.group) : '');
    if (!s) return '';
    const cells = [
      [s.rank, '排名', label + ' · 共 ' + s.of + ' 队'],
      [s.points, '积分', s.played ? '场均 ' + (s.points / s.played).toFixed(2) : ''],
      [s.played, '场次', s.won + ' 胜 ' + s.drawn + ' 平 ' + s.lost + ' 负'],
      [signed(s.gd), '净胜球', '进 ' + s.gf + ' · 失 ' + s.ga]
    ];
    return cells.map(([value, name, note]) =>
      '<div><b>' + esc(value) + '</b><span>' + name + '<small>' + esc(note) + '</small></span></div>').join('');
  }

  /* 下一场（进行中优先） */
  function next(snap, ctx) {
    const live = snap.live;
    const m = live || snap.next;
    if (!m) return empty(snap.upcoming === undefined ? '赛程暂时没加载出来。' : '暂无已公布的赛程，新赛程公布后这里会自动更新。');
    const t = when(m.date) || {};
    const me = { id: snap.id, name: snap.name };
    const opp = m.opp;
    const left = m.home ? me : opp, right = m.home ? opp : me;
    const side = (team, tag, isMe) => '<div class="tn-side' + (isMe ? ' is-me' : '') + '">' + crest(ctx, team.id, 64, 'is-xl') +
      '<b class="tn-name">' + esc(team.name) + '</b><span class="tn-tag">' + tag + '</span></div>';
    let center;
    if (live) {
      const home = m.home ? m.gf : m.ga, away = m.home ? m.ga : m.gf;
      center = '<div class="tn-center is-live"><span class="t-pill is-live"><i></i>进行中' + (m.clock ? ' ' + esc(m.clock) : '') + '</span>' +
        '<b class="tn-score">' + esc(home == null ? '–' : home) + '<i>–</i>' + esc(away == null ? '–' : away) + '</b></div>';
    } else {
      center = '<div class="tn-center"><time class="tn-hm" datetime="' + esc(m.date) + '">' + esc(t.hm || '--:--') + '</time>' +
        '<small>' + esc((t.md || '') + ' ' + (t.wd || '')) + ' · 北京时间</small>' +
        '<span class="tn-count" data-kickoff="' + esc(m.date) + '" hidden></span></div>';
    }
    const meta = [compLabel(m)];
    if (m.venue) meta.push('<span>' + esc(m.venue) + '</span>');
    if (!live && ctx && ctx.ics) meta.push('<a class="t-link" href="' + esc(ctx.ics) + '" download>加入日历</a>');
    if (m.link) meta.push('<a class="t-link" href="' + esc(m.link) + '" target="_blank" rel="noopener noreferrer">ESPN ' + (live ? '直播' : '赛前') + '</a>');
    let html = '<div class="tn-board' + (live ? ' is-live' : '') + '">' + side(left, '主场', m.home ? true : false) + center +
      side(right, '客场', m.home ? false : true) + '</div><p class="tn-meta">' + meta.join('<span class="t-dot" aria-hidden="true">·</span>') + '</p>';
    const later = (snap.upcoming || []).filter(u => u.id !== m.id).slice(0, 4);
    if (later.length) {
      html += '<ol class="tn-list" aria-label="之后的赛程">' + later.map(u => {
        const w = when(u.date) || {};
        return '<li><time datetime="' + esc(u.date) + '">' + esc((w.md || '') + ' ' + (w.wd || '')) + '</time>' +
          '<span class="t-comp">' + compLabel(u) + '</span>' +
          '<span class="tn-vs"><em>' + venueTag(u) + '</em>' + crest(ctx, u.opp.id, 20) + '<span>' + esc(u.opp.name) + '</span></span>' +
          '<span class="tn-at">' + esc(w.hm || '') + '</span></li>';
      }).join('') + '</ol>';
    }
    return html;
  }

  /* 近况：近 5 场，旧→新 */
  function form(snap, ctx) {
    const recent = (snap.recent || []).slice().reverse();
    if (!recent.length) return empty('本赛季还没有已完赛的比赛。');
    return '<ol class="tf-strip">' + recent.map(m => {
      const [cls, text] = RESULT[m.result] || ['d', '平'];
      const w = when(m.date) || {};
      const body = '<span class="tf-mark">' + text + '</span><b class="tf-score">' + esc(score(m)) +
        (m.pens ? '<small>点球 ' + esc(m.pens) + '</small>' : '') + '</b>' +
        '<span class="tf-opp">' + crest(ctx, m.opp.id, 18) + '<span>' + esc(m.opp.name) + '</span></span>' +
        '<small class="tf-meta">' + esc(w.md || '') + ' · ' + venueTag(m) + ' · ' + compLabel(m) + '</small>';
      const label = text + ' ' + score(m) + ' ' + m.opp.name;
      return '<li class="tf is-' + cls + '">' + (m.link
        ? '<a href="' + esc(m.link) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(label) + '，ESPN 详情">' + body + '</a>'
        : '<div>' + body + '</div>') + '</li>';
    }).join('') + '</ol>';
  }

  /* 赛季：战绩条 + 射手榜 */
  function season(snap) {
    const s = snap.summary;
    const scorers = snap.scorers || [];
    let left = '';
    if (s && s.played) {
      const pct = n => (n / s.played * 100).toFixed(1) + '%';
      left = '<div class="ts-record"><div class="ts-bar" role="img" aria-label="' + s.won + ' 胜 ' + s.drawn + ' 平 ' + s.lost + ' 负">' +
        '<i class="w" style="--v:' + pct(s.won) + '"></i><i class="d" style="--v:' + pct(s.drawn) + '"></i><i class="l" style="--v:' + pct(s.lost) + '"></i></div>' +
        '<dl class="ts-nums"><div><dt>胜</dt><dd>' + s.won + '</dd></div><div><dt>平</dt><dd>' + s.drawn + '</dd></div><div><dt>负</dt><dd>' + s.lost + '</dd></div>' +
        '<div><dt>进球</dt><dd>' + s.gf + '</dd></div><div><dt>失球</dt><dd>' + s.ga + '</dd></div><div><dt>场均进球</dt><dd>' + (s.gf / s.played).toFixed(1) + '</dd></div></dl></div>';
    }
    let right = '';
    if (scorers.length) {
      right = '<div class="ts-scorers"><h3 class="t-sub">射手榜</h3><ol>' + scorers.map((p, i) =>
        '<li><span class="ts-idx">' + (i + 1) + '</span><span class="ts-name">' + esc(p.name) + '</span>' +
        '<span class="ts-g' + (p.goals ? '' : ' is-zero') + '"><b>' + p.goals + '</b> 球</span>' +
        '<span class="ts-a' + (p.assists ? '' : ' is-zero') + '">' + p.assists + ' 助</span></li>').join('') + '</ol></div>';
    }
    if (!left && !right) return empty('赛季数据暂时没加载出来。');
    return '<div class="ts-grid">' + (left || '<div></div>') + right + '</div>';
  }

  /* 积分榜：默认紧凑（前 4 + 本队上下 2），无脚本时显示全表 */
  function table(snap, ctx) {
    const t = snap.table;
    if (!t || !(t.rows || []).length) return empty('积分榜暂时没加载出来。');
    const meIndex = t.rows.findIndex(r => r.me);
    const keep = (r, i) => i < 4 || (meIndex >= 0 && Math.abs(i - meIndex) <= 2);
    const compact = t.rows.length > 10;
    const rows = t.rows.map((r, i) => '<tr class="' + (r.me ? 'is-me' : '') + (compact && !keep(r, i) ? ' is-extra' : '') +
      (compact && i > 0 && keep(r, i) && !keep(t.rows[i - 1], i - 1) ? ' is-gap' : '') + '">' +
      '<td class="tt-rank">' + r.rank + '</td>' +
      '<th scope="row" class="tt-team">' + crest(ctx, r.id, 18) + '<span>' + esc(r.name) + '</span></th>' +
      '<td>' + r.played + '</td><td class="tt-opt">' + r.won + '</td><td class="tt-opt">' + r.drawn + '</td><td class="tt-opt">' + r.lost + '</td>' +
      '<td class="tt-opt tt-goals">' + r.gf + ':' + r.ga + '</td><td class="tt-opt' + (r.gd === 0 ? ' is-zero' : '') + '">' + esc(signed(r.gd)) + '</td>' +
      '<td class="tt-pts">' + r.points + '</td></tr>').join('');
    return '<div class="table-scroll tt-wrap" tabindex="0" role="region" aria-label="积分榜"><table class="tt' + (compact ? ' is-compactable' : '') + '">' +
      '<thead><tr><th scope="col" class="tt-rank">#</th><th scope="col" class="tt-team">球队</th><th scope="col">场</th>' +
      '<th scope="col" class="tt-opt">胜</th><th scope="col" class="tt-opt">平</th><th scope="col" class="tt-opt">负</th>' +
      '<th scope="col" class="tt-opt">进:失</th><th scope="col" class="tt-opt">净</th><th scope="col" class="tt-pts">分</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>' +
      (compact ? '<button class="t-button" type="button" data-table-toggle hidden aria-expanded="false">展开全表 · ' + t.rows.length + ' 队</button>' : '');
  }

  /* 阵容：按位置四栏 */
  function squad(snap) {
    const players = snap.squad || [];
    if (!players.length) return empty('球员数据暂时没加载出来。');
    const best = Math.max(0, ...players.map(p => p.goals));
    const cols = POS.map(([code, label]) => {
      const list = players.filter(p => p.pos === code);
      if (!list.length) return '';
      return '<div class="tq-col"><h3 class="t-sub">' + label + '<small>' + list.length + ' 人</small></h3><ol>' +
        '<li class="tq-head" aria-hidden="true"><span>#</span><span></span><span>场</span><span>球</span><span>助</span></li>' + list.map(p =>
        '<li class="' + (best && p.goals === best ? 'is-top' : '') + (p.apps ? '' : ' is-bench') + '">' +
        '<span class="tq-no">' + esc(p.jersey || '–') + '</span>' +
        '<span class="tq-name" title="' + esc(p.name) + '">' + esc(p.name.length > 15 && p.short ? p.short : p.name) + (p.injured ? '<em class="tq-inj">伤</em>' : '') + '</span>' +
        '<span class="tq-n' + (p.apps ? '' : ' is-zero') + '" title="出场">' + p.apps + '</span>' +
        '<span class="tq-n' + (p.goals ? '' : ' is-zero') + '" title="进球">' + p.goals + '</span>' +
        '<span class="tq-n' + (p.assists ? '' : ' is-zero') + '" title="助攻">' + p.assists + '</span></li>').join('') + '</ol></div>';
    }).join('');
    return '<div class="tq-grid">' + cols + '</div>';
  }

  /* 资讯：一大四小，排字版（不外链图片） */
  function news(snap) {
    const items = (snap.news || []).slice(0, 5);
    if (!items.length) return empty('最近没有本队相关的新闻。');
    const meta = item => {
      const w = when(item.published);
      return '<span class="tw-meta">' + esc(item.source || 'ESPN') + (w ? ' · <time datetime="' + esc(item.published) + '">' + esc(w.md + ' ' + w.hm) + '</time>' : '') +
        (item.english ? ' · <span class="tw-en">英文原文</span>' : '') + '</span>';
    };
    const lang = item => item.english ? ' lang="en"' : '';
    const [lead, ...rest] = items;
    let html = '<a class="tw-lead" href="' + esc(lead.link) + '" target="_blank" rel="noopener noreferrer">' +
      '<span class="t-kicker">头条</span><b class="tw-title"' + lang(lead) + '>' + esc(lead.title) + '</b>' +
      (lead.summary ? '<span class="tw-sum"' + lang(lead) + '>' + esc(lead.summary) + '</span>' : '') + meta(lead) + '</a>';
    if (rest.length) {
      html += '<ol class="tw-list">' + rest.map((item, i) => '<li><a href="' + esc(item.link) + '" target="_blank" rel="noopener noreferrer">' +
        '<span class="tw-idx">' + String(i + 2).padStart(2, '0') + '</span><span class="tw-body"><b class="tw-title"' + lang(item) + '>' + esc(item.title) + '</b>' +
        meta(item) + '</span></a></li>').join('') + '</ol>';
    }
    return html;
  }

  function stamp(iso) {
    const w = when(iso);
    return w ? w.md + ' ' + w.hm : '';
  }

  return {
    esc, when, stamp, signed, groupZh, crest,
    parseEvent, mergeEvents, splitEvents, formString, parseStandings, summaryFromTable,
    figures, next, form, season, table, squad, news
  };
});
