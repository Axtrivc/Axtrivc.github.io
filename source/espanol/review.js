// 西语词汇复习（间隔重复）。由 /js/lesson.js 在复习页按需 import()，
// 再只加载有待复习卡片的那几个等级的数据（/espanol/data/<等级>.js）。
// 盒子 0–6 对应下次间隔 0、1、2、4、7、15、30 天：记得升一盒，模糊原地明天再来，忘了回到第 1 盒、本轮末尾再出现一次。
const INTERVALS = [0, 1, 2, 4, 7, 15, 30];
const SESSION_SIZE = 20;
const ICON_SAY = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9.5h3.2L12 5.8v12.4l-4.8-3.7H4z"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6"/><path d="M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/></svg>';

export async function start(stage, api) {
  const { readReview, writeReview, localDay, say, speech, updateProgress, touchStreak } = api;
  const escapeHTML = text => String(text).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const addDays = (day, n) => {
    const [y, m, d] = day.split('-').map(Number);
    const date = new Date(y, m - 1, d + n);
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
  };
  const shortDay = day => day.slice(5).replace('-', '.');

  const data = readReview();
  const keys = Object.keys(data.cards);
  if (!keys.length) {
    stage.innerHTML = '<div class="es-empty"><p>还没有要复习的词。</p><p>通过任一单元的测验后，这个单元的词汇会自动加入复习。</p>'
      + '<p><a class="es-button" href="/espanol/">去课程地图</a></p></div>';
    return;
  }

  // 只加载需要的等级。
  const levels = [...new Set(keys.map(key => key.slice(0, 2)))].filter(level => /^[abc][12]$/.test(level));
  const modules = await Promise.all(levels.map(level => import('/espanol/data/' + level + '.js').then(m => [level, m.default]).catch(() => [level, null])));
  const lookup = new Map();
  for (const [, course] of modules) {
    if (!course) continue;
    for (const unit of course.units) {
      for (const word of unit.learn?.vocab || []) lookup.set(unit.id + '|' + word.es, { word, unit, level: course.level });
    }
  }
  // 课程改版后不存在的词从复习里移除。
  let pruned = false;
  for (const key of keys) if (!lookup.has(key) && modules.every(([, c]) => c)) { delete data.cards[key]; pruned = true; }
  if (pruned) writeReview(data);

  const today = localDay();
  const all = Object.entries(data.cards).filter(([key]) => lookup.has(key));
  const due = all.filter(([, card]) => card.due <= today).sort((a, b) => a[1].due.localeCompare(b[1].due) || a[1].box - b[1].box);

  const summary = { 3: 0, 2: 0, 1: 0 };
  let queue = [];
  let current = null;
  let revealed = false;

  function idle() {
    const next = all.map(([, card]) => card.due).filter(day => day > today).sort()[0];
    stage.innerHTML = '<div class="es-empty"><p>今天的复习已经完成。</p>'
      + '<p>共有 ' + all.length + ' 个词在复习中' + (next ? '，下一批在 ' + shortDay(next) + '。' : '。') + '</p>'
      + '<p><button type="button" class="es-button is-quiet" data-ahead>提前复习 10 个词</button> <a class="es-button" href="/espanol/">回到课程地图</a></p></div>';
    stage.querySelector('[data-ahead]').addEventListener('click', () => {
      const ahead = all.filter(([, card]) => card.due > today).sort((a, b) => a[1].due.localeCompare(b[1].due)).slice(0, 10);
      begin(ahead);
    });
  }

  function begin(entries) {
    queue = entries.slice(0, SESSION_SIZE).map(([key]) => key);
    if (!queue.length) { idle(); return; }
    stage.dataset.total = queue.length;
    next(true);
  }

  function next(first) {
    current = queue.shift();
    revealed = false;
    if (!current) { finish(); return; }
    const { word, unit, level } = lookup.get(current);
    const done = Number(stage.dataset.total) - queue.length - 1;
    stage.innerHTML = '<div class="es-card" data-state="front">'
      + '<div class="es-card-bar"><span>' + escapeHTML(level + ' · ' + unit.title) + '</span><span>' + (done + 1) + ' / ' + stage.dataset.total + '</span></div>'
      + '<p class="es-card-word" lang="es" tabindex="-1">' + escapeHTML(word.es) + '</p>'
      + (speech.supported ? '<p class="es-card-say"><button type="button" class="es-button is-quiet" data-play>' + ICON_SAY + '朗读</button></p>' : '')
      + '<div class="es-card-back" hidden><p class="es-card-zh">' + escapeHTML(word.zh) + '</p>'
      + (word.ex ? '<p class="es-card-ex" lang="es">' + escapeHTML(word.ex) + '</p>' : '') + '</div>'
      + '<div class="es-card-actions">'
      + '<button type="button" class="es-button" data-show>显示释义</button>'
      + '<div class="es-grades" role="group" aria-label="想起来了吗" hidden>'
      + '<button type="button" class="es-grade" data-grade="1"><kbd>1</kbd>忘了</button>'
      + '<button type="button" class="es-grade" data-grade="2"><kbd>2</kbd>模糊</button>'
      + '<button type="button" class="es-grade" data-grade="3"><kbd>3</kbd>记得</button>'
      + '</div></div></div>';
    if (!first) stage.querySelector('.es-card-word').focus({ preventScroll: true });
  }

  function show() {
    if (revealed || !current) return;
    revealed = true;
    const card = stage.querySelector('.es-card');
    card.dataset.state = 'back';
    card.querySelector('.es-card-back').hidden = false;
    card.querySelector('[data-show]').hidden = true;
    card.querySelector('.es-grades').hidden = false;
    card.querySelector('[data-grade="3"]').focus({ preventScroll: true });
  }

  function grade(score) {
    if (!revealed || !current) return;
    const card = data.cards[current];
    card.seen = (card.seen || 0) + 1;
    if (score === 3) {
      card.box = Math.min(INTERVALS.length - 1, (card.box || 0) + 1);
      card.due = addDays(today, INTERVALS[card.box]);
    } else if (score === 2) {
      card.box = Math.max(1, card.box || 0);
      card.due = addDays(today, 1);
    } else {
      card.box = 1;
      card.due = addDays(today, 1);
      if (!queue.includes(current) && !card.requeued) { queue.push(current); card.requeued = true; stage.dataset.total = Number(stage.dataset.total) + 1; }
    }
    if (score !== 1) delete card.requeued;
    summary[score]++;
    writeReview(data);
    updateProgress(touchStreak);
    next(false);
  }

  function finish() {
    Object.values(data.cards).forEach(card => delete card.requeued);
    writeReview(data);
    const upcoming = Object.values(data.cards).map(card => card.due).filter(day => day > today).sort()[0];
    stage.innerHTML = '<div class="es-empty es-review-done"><h2 class="es-review-done-title" tabindex="-1">这一轮复习完了</h2>'
      + '<dl class="es-figures is-compact">'
      + '<div class="es-figure"><dt>记得</dt><dd>' + summary[3] + '</dd></div>'
      + '<div class="es-figure"><dt>模糊</dt><dd>' + summary[2] + '</dd></div>'
      + '<div class="es-figure"><dt>忘了</dt><dd>' + summary[1] + '</dd></div></dl>'
      + (upcoming ? '<p>下一批在 ' + shortDay(upcoming) + '。</p>' : '')
      + '<p><a class="es-button" href="/espanol/">回到课程地图</a></p></div>';
    stage.querySelector('.es-review-done-title').focus({ preventScroll: true });
  }

  stage.addEventListener('click', event => {
    if (event.target.closest('[data-show]')) show();
    const button = event.target.closest('[data-grade]');
    if (button) grade(Number(button.dataset.grade));
    if (event.target.closest('[data-play]') && current) say(lookup.get(current).word.es, event.target.closest('[data-play]'));
  });
  document.addEventListener('keydown', event => {
    if (!current || event.altKey || event.ctrlKey || event.metaKey || event.target.matches('input, textarea')) return;
    if (event.key === ' ' && !revealed) { event.preventDefault(); show(); }
    else if (/^[123]$/.test(event.key) && revealed) { event.preventDefault(); grade(Number(event.key)); }
    else if (event.key.toLowerCase() === 'p' && speech.supported) say(lookup.get(current).word.es, stage.querySelector('[data-play]'));
  });

  if (due.length) begin(due);
  else idle();
}
