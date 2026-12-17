/* 球队页前端：页面已由构建时快照输出完整 HTML，这里只做三件事。
   1. 下一场倒计时、积分榜「展开全表」、坏图隐藏；
   2. 快照过旧（超过 30 分钟且这期间有比赛开球，或超过 6 小时）或比赛进行中时，向 ESPN 补一次赛程与积分榜，
      只替换「下一场 / 近况 / 赛季 / 积分榜」和报头数字，失败就保留快照并标注数据时间；
   3. 比赛进行中且页面可见时每 2 分钟再补一次。没有脚本时页面内容完整。 */
(function () {
  'use strict';
  const View = window.TeamView;
  const configNode = document.getElementById('team-config');
  if (!View || !configNode) return;
  let cfg;
  try { cfg = JSON.parse(configNode.textContent); } catch (error) { return; }

  const STALE = 30 * 60000, VERY_STALE = 6 * 3600000, LIVE_POLL = 2 * 60000;
  const $part = name => document.querySelector('[data-team-part="' + name + '"]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 坏图：队徽加载失败只留空位 ---------- */
  document.addEventListener('error', event => {
    const img = event.target;
    if (img && img.tagName === 'IMG' && img.closest('.team')) img.classList.add('is-broken');
  }, true);

  /* ---------- 倒计时 ---------- */
  function countdown() {
    document.querySelectorAll('.tn-count[data-kickoff]').forEach(node => {
      const left = new Date(node.dataset.kickoff).getTime() - Date.now();
      if (Number.isNaN(left)) return;
      if (left <= 0) { node.textContent = '已开球'; node.hidden = false; return; }
      const d = Math.floor(left / 86400000), h = Math.floor(left % 86400000 / 3600000), m = Math.floor(left % 3600000 / 60000);
      node.textContent = '还有 ' + (d ? d + ' 天 ' + h + ' 小时' : h ? h + ' 小时 ' + m + ' 分' : m + ' 分钟');
      node.hidden = false;
    });
  }

  /* ---------- 积分榜紧凑 / 全表 ---------- */
  function bindTable() {
    const table = document.querySelector('.tt.is-compactable');
    const button = document.querySelector('[data-table-toggle]');
    if (!table || !button) return;
    const label = button.textContent;
    table.classList.add('is-compact');
    button.hidden = false;
    button.addEventListener('click', () => {
      const open = table.classList.toggle('is-compact') === false;
      button.setAttribute('aria-expanded', String(open));
      button.textContent = open ? '收起' : label;
    });
  }

  /* ---------- 向 ESPN 补数据 ---------- */
  async function fetchJSON(url, tries) {
    for (let attempt = 0; attempt < tries; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      try {
        const response = await fetch(url, { signal: controller.signal, credentials: 'omit' });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return await response.json();
      } catch (error) {
        if (attempt + 1 >= tries) throw error;
        await new Promise(resolve => setTimeout(resolve, 2500));
      } finally {
        clearTimeout(timer);
      }
    }
    return null;
  }
  const allowed = url => /^https:\/\/site(\.web)?\.api\.espn\.com\//.test(url);

  let snapshot = null, names = null, inFlight = null, liveTimer = null;
  function setStamp(text) {
    const node = document.querySelector('[data-team-stamp]');
    if (node) node.textContent = text;
  }
  function stampLine(iso, extra) {
    const node = document.querySelector('[data-team-stamp]');
    if (!node) return;
    node.textContent = '';
    node.append(extra || '数据截至 ');
    const time = document.createElement('time');
    time.dateTime = iso;
    time.textContent = View.stamp(iso);
    node.append(time, ' 北京时间');
    const dot = document.createElement('span');
    dot.className = 't-dot'; dot.setAttribute('aria-hidden', 'true'); dot.textContent = '·';
    node.append(dot, '来源 ESPN');
  }

  function needsRefresh(now) {
    if (!cfg.updated) return true;
    const age = now - new Date(cfg.updated).getTime();
    if (Number.isNaN(age) || age > VERY_STALE) return true;
    if (document.querySelector('.tn-board.is-live')) return true;
    const kick = document.querySelector('.tn-count[data-kickoff]');
    const kickoff = kick ? new Date(kick.dataset.kickoff).getTime() : NaN;
    return age > STALE && !Number.isNaN(kickoff) && now >= kickoff - 10 * 60000;
  }

  async function refresh() {
    if (inFlight || document.visibilityState === 'hidden') return inFlight;
    inFlight = (async () => {
      const sources = cfg.sources || {};
      const [snap, nameMap] = await Promise.all([
        snapshot || fetchJSON('/football/data/' + cfg.slug + '.json', 1).catch(() => null),
        names || fetchJSON('/football/data/team-names.json', 1).catch(() => ({}))
      ]);
      snapshot = snap || { id: cfg.teamId, name: cfg.name, league_zh: cfg.league, squad: [], news: [] };
      names = nameMap || {};
      const urls = (sources.schedule || []).filter(allowed);
      const results = await Promise.allSettled(urls.map(url => fetchJSON(url, 2)));
      const payloads = results.filter(r => r.status === 'fulfilled' && r.value).map(r => r.value);
      if (!payloads.length) throw new Error('ESPN 赛程不可用');
      const now = Date.now();
      const split = View.splitEvents(View.mergeEvents(payloads, cfg.teamId, names), now);
      const next = Object.assign({}, snapshot, { live: split.live, next: split.upcoming[0] || null, upcoming: split.upcoming });
      // 已赛只增不减：补来的本赛季场次不够 5 场时用快照里的上赛季场次补齐
      const seen = new Set(split.recent.map(m => m.id));
      next.recent = split.recent.concat((snapshot.recent || []).filter(m => !seen.has(m.id))).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
      next.form = View.formString(next.recent);
      if (sources.standings && allowed(sources.standings)) {
        try {
          const table = View.parseStandings(await fetchJSON(sources.standings, 2), cfg.teamId, names);
          if (table) { next.table = Object.assign({}, snapshot.table || {}, table); next.summary = View.summaryFromTable(next.table); }
        } catch (error) { /* 积分榜失败时保留快照 */ }
      }
      render(next);
      snapshot = next;
      cfg.updated = new Date(now).toISOString();
      stampLine(cfg.updated, '已实时更新 · 数据截至 ');
      schedule();
    })().catch(() => {
      if (cfg.updated) stampLine(cfg.updated, '实时数据暂时取不到 · 数据截至 ');
      else setStamp('数据暂时没加载出来，稍后刷新页面再试');
    }).finally(() => { inFlight = null; });
    return inFlight;
  }

  function swap(name, html) {
    const node = $part(name);
    if (!node || node.innerHTML === html) return;
    node.innerHTML = html;
    if (!reduced.matches) { node.classList.remove('is-updated'); void node.offsetWidth; node.classList.add('is-updated'); }
  }
  function render(snap) {
    const ctx = { crests: new Set(cfg.crests || []), missing: new Set(cfg.missing || []), ics: snap.live ? '' : cfg.ics };
    swap('figures', View.figures(snap));
    swap('next', View.next(snap, ctx));
    swap('form', View.form(snap, ctx));
    swap('season', View.season(snap));
    swap('table', View.table(snap, ctx));
    const head = document.getElementById('team-next');
    if (head) head.textContent = snap.live ? '正在进行' : '下一场';
    countdown();
    bindTable();
  }

  function schedule() {
    clearTimeout(liveTimer);
    if (document.querySelector('.tn-board.is-live')) liveTimer = setTimeout(refresh, LIVE_POLL);
  }

  countdown();
  setInterval(countdown, 30000);
  bindTable();
  if (needsRefresh(Date.now())) refresh();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && needsRefresh(Date.now())) refresh();
  });
})();
