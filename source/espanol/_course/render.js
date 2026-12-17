'use strict';
// 西语学习中心的服务端渲染（由 scripts/espanol-course.js 在构建时调用）。
// 课程地图、40 个单元页、复习页都在构建时输出完整 HTML：没有 JavaScript 也能读全部内容，
// 测验答案收在 <details> 里。lesson.js 只做增强：发音、进度、测验交互和复习。

const LEVEL_IDS = ['a1', 'a2', 'b1', 'b2', 'c1'];
const SECTION_NAMES = { phonetics: '发音', dialogue: '对话', grammar: '语法', note: '要点', vocab: '词汇', quiz: '测验' };
const PASS = 0.6;

const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const attr = esc;
const pad = n => String(n).padStart(2, '0');
const unitHref = id => '/espanol/' + id + '/';

// 朗读用的纯文本：「/」「·」分隔的几种说法依次读、中间停顿；去掉括注、中文说明、
// 「+ inf.」之类的句型占位、阴阳性后缀「/a」和省略号。与 lesson.js 中的同名函数保持一致。
function speakable(text) {
  return String(text || '')
    .split(/\s\/\s|\s·\s/)
    .map(part => part
      .replace(/[（(][^）)]*[）)]/g, ' ')
      .replace(/\s*\+\s*(?:inf\.|subj\.|gerundio|participio|deporte|[\u3400-\u9fff]).*$/, '')
      .replace(/\s*\+\s*/g, ' ')
      .replace(/[\u3400-\u9fff\u3000-\u303f\uff00-\uffef]+/g, ' ')
      .replace(/([^\s/]+)\/[^\s/]+/g, '$1')
      .replace(/\s*(?:\.\.\.|…)\s*(?=[?!.,;:]|$)/g, '')
      .replace(/\s*(?:\.\.\.|…)\s*/g, ', ')
      .replace(/\s+([?!.,;:])/g, '$1')
      .replace(/\s+/g, ' ')
      .trim())
    .filter(Boolean)
    .join(', ');
}
const hasLatin = text => /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ¿¡]/.test(text);

// 没有脚本时朗读按钮、语速、骨架屏都没有用，直接隐藏（内容本身仍完整可读）。
const NOSCRIPT = '<noscript><style>.es-say, .es-tools, .es-skeleton, .es-review-help { display: none !important; }</style></noscript>';
const ICON_SAY = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9.5h3.2L12 5.8v12.4l-4.8-3.7H4z"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6"/><path d="M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/></svg>';
const ICON_ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

function sayButton(text, label) {
  const say = speakable(text);
  if (!say || say.length < 3 || !hasLatin(say)) return '';
  return '<button type="button" class="es-say" data-say="' + attr(say) + '" aria-label="' + attr((label || '朗读') + '：' + say) + '">' + ICON_SAY + '</button>';
}

function rateControl() {
  return '<div class="es-rate" role="group" aria-label="朗读语速" data-es-rate hidden>'
    + '<span class="es-rate-label">语速</span>'
    + [['0.7', '慢'], ['0.9', '常'], ['1.1', '快']].map(([value, name]) =>
      '<button type="button" data-rate="' + value + '" aria-pressed="' + (value === '0.9') + '">' + name + '</button>').join('')
    + '</div>';
}

function levelMeta(level) {
  return { id: level.level.toLowerCase(), name: level.level, title: level.title, summary: level.summary, count: level.units.length };
}

function courseIndex(levels) {
  const units = [];
  for (const id of LEVEL_IDS) {
    const level = levels[id];
    if (!level) continue;
    level.units.forEach((unit, index) => units.push({
      id: unit.id, level: level.level, levelTitle: level.title, number: index + 1,
      total: level.units.length, title: unit.title, summary: unit.summary
    }));
  }
  return units;
}

// ───────────────────────── 每日一词 ─────────────────────────
// 从课程词汇里按北京日期确定地选一个词：同一天全站同一个词，连续 N 天（N 为词汇数）不重复。
// 构建时写入当天的词；另附之后 14 天的词，页面打开时按访客当天的北京日期换上，构建隔夜也不会过期。
const DAY_MS = 86400000;
const EPOCH = Date.UTC(2026, 0, 1);
function beijingDay(date = new Date()) {
  const d = new Date(date.getTime() + 8 * 3600000);
  return d.toISOString().slice(0, 10);
}
function vocabPool(levels) {
  const seen = new Set();
  const pool = [];
  for (const id of LEVEL_IDS) {
    const level = levels[id];
    if (!level) continue;
    level.units.forEach((unit, index) => {
      for (const word of (unit.learn && unit.learn.vocab) || []) {
        const key = String(word.es || '').trim().toLowerCase();
        if (!key || !word.zh || seen.has(key)) continue;
        seen.add(key);
        pool.push({ es: word.es, zh: word.zh, ex: word.ex || '', unit: unit.id, level: level.level, number: index + 1, title: unit.title });
      }
    });
  }
  return pool;
}
function gcd(a, b) { return b ? gcd(b, a % b) : a; }
function dailyIndex(day, size) {
  const n = Math.round((Date.parse(day + 'T00:00:00Z') - EPOCH) / DAY_MS);
  let step = 97;
  while (gcd(step, size) !== 1) step++;
  return (((n * step) % size) + size) % size;
}
function dailyWord(levels, day) {
  const pool = vocabPool(levels);
  return pool.length ? pool[dailyIndex(day, pool.length)] : null;
}
function dailyEntry(word, day) {
  return {
    day, es: word.es, zh: word.zh, ex: word.ex,
    say: speakable(word.es), sayEx: word.ex ? speakable(word.ex) : '',
    href: unitHref(word.unit), from: word.level + ' · ' + pad(word.number) + ' ' + word.title
  };
}
function renderDaily(levels, today = new Date()) {
  const day = beijingDay(today);
  const word = dailyWord(levels, day);
  if (!word) return '';
  const upcoming = {};
  for (let i = 0; i < 15; i++) {
    const next = beijingDay(new Date(today.getTime() + i * DAY_MS));
    upcoming[next] = dailyEntry(dailyWord(levels, next), next);
  }
  const entry = upcoming[day];
  const json = JSON.stringify(upcoming).replace(/</g, '\\u003c');
  return '<section class="es-daily" aria-labelledby="es-daily-title" data-es-daily>'
    + '<header class="es-head"><h2 id="es-daily-title">每日一词</h2><span class="es-head-aside"><time data-es-daily-day datetime="' + day + '">' + day.slice(5).replace('-', '.') + '</time> · 北京时间</span></header>'
    + '<div class="es-daily-body">'
    + '<p class="es-daily-word"><span lang="es" data-es-daily-es>' + esc(entry.es) + '</span>' + sayButton(entry.es) + '</p>'
    + '<p class="es-daily-zh" data-es-daily-zh>' + esc(entry.zh) + '</p>'
    + (entry.ex ? '<p class="es-daily-ex"><span lang="es" data-es-daily-ex>' + esc(entry.ex) + '</span>' + sayButton(entry.ex, '朗读例句') + '</p>' : '')
    + '<p class="es-daily-from">出自 <a href="' + attr(entry.href) + '" data-es-daily-from>' + esc(entry.from) + '</a></p>'
    + '</div>'
    + '<script type="application/json" data-es-daily-data>' + json + '</script>'
    + '</section>';
}

// ───────────────────────── 课程地图 ─────────────────────────
function renderHub(levels, lessons) {
  const index = courseIndex(levels);
  const total = index.length;
  const byUnit = new Map(lessons.map(lesson => [lesson.unit, lesson]));
  let html = '<div class="es-page es-hub" data-es-page="hub" data-es-total="' + total + '">';
  html += '<header class="es-masthead">'
    + '<p class="es-kicker"><span>西语</span><span>学习中心</span></p>'
    + '<h1>西班牙语</h1>'
    + '<p class="es-lede">从字母发音到 C1 书面语，' + total + ' 个单元按欧洲语言共同参考框架（CEFR）的 A1 到 C1 排列。每个单元有讲解、词汇、对话和测验，学习进度只保存在这台设备上。</p>'
    + '</header>';

  html += '<dl class="es-figures" aria-label="学习概况" data-es-progress hidden>'
    + figure('已学单元', '<span data-es-fig="done">0</span><small> / ' + total + '</small>')
    + figure('待复习', '<span data-es-fig="due">0</span><small> 个词</small>')
    + figure('连续学习', '<span data-es-fig="streak">0</span><small> 天</small>')
    + figure('上次学到', '<a href="' + unitHref(index[0].id) + '" data-es-fig="last">从 A1 · 01 开始</a>', 'is-link')
    + '</dl>';

  html += renderDaily(levels);

  html += '<nav class="es-levels" aria-label="课程等级"><ol>';
  for (const id of LEVEL_IDS) {
    const level = levels[id];
    if (!level) continue;
    html += '<li><a href="#level-' + id + '" data-es-level="' + id + '">'
      + '<span class="es-levels-name">' + esc(level.level) + '</span>'
      + '<span class="es-levels-title">' + esc(level.title) + '</span>'
      + '<span class="es-meter" aria-hidden="true" data-es-progress hidden><i data-es-meter="' + id + '"></i></span>'
      + '<span class="es-levels-count" data-es-progress hidden><span data-es-count="' + id + '">0</span> / ' + level.units.length + '</span>'
      + '</a></li>';
  }
  html += '</ol></nav>';

  for (const id of LEVEL_IDS) {
    const level = levels[id];
    if (!level) continue;
    html += '<section class="es-level" id="level-' + id + '" aria-labelledby="level-' + id + '-title">'
      + '<header class="es-head"><h2 id="level-' + id + '-title"><span class="es-head-code">' + esc(level.level) + '</span>' + esc(level.title) + '</h2>'
      + '<span class="es-head-aside">' + level.units.length + ' 个单元</span></header>'
      + '<p class="es-level-summary">' + esc(level.summary) + '</p>'
      + '<ol class="es-units" data-es-reveal>';
    level.units.forEach((unit, i) => {
      const lesson = byUnit.get(unit.id);
      html += '<li class="es-unit-row" id="' + unit.id + '"><a href="' + unitHref(unit.id) + '">'
        + '<span class="es-unit-num">' + pad(i + 1) + '</span>'
        + '<span class="es-unit-text"><span class="es-unit-title">' + esc(unit.title) + '</span>'
        + '<span class="es-unit-summary">' + esc(unit.summary) + (lesson ? '<span class="es-tag">有讲义</span>' : '') + '</span></span>'
        + '<span class="es-status" data-es-status="' + unit.id + '"></span>'
        + '</a></li>';
    });
    html += '</ol></section>';
  }

  if (lessons.length) {
    html += '<section class="es-level es-handouts" aria-labelledby="handouts-title">'
      + '<header class="es-head"><h2 id="handouts-title">课文讲义</h2><span class="es-head-aside">' + lessons.length + ' 篇</span></header>'
      + '<p class="es-level-summary">讲义是单元的长文版本，例子更多，适合先读一遍再做测验。</p>'
      + '<ol class="es-units es-handout-list">';
    for (const lesson of lessons) {
      const unit = index.find(item => item.id === lesson.unit);
      html += '<li class="es-unit-row"><a href="' + attr(lesson.href) + '">'
        + '<span class="es-unit-num">' + esc(unit ? unit.level + '·' + pad(unit.number) : '') + '</span>'
        + '<span class="es-unit-text"><span class="es-unit-title">' + esc(lesson.short) + '</span>'
        + '<span class="es-unit-summary">' + esc(lesson.description || ('对应单元：' + (unit ? unit.title : lesson.unit))) + '</span></span>'
        + '<span class="es-date">' + esc(lesson.date) + '</span>'
        + '</a></li>';
    }
    html += '</ol></section>';
  }

  html += '<section class="es-level es-review-cta" aria-labelledby="review-title">'
    + '<header class="es-head"><h2 id="review-title">复习</h2><span class="es-head-aside">间隔重复</span></header>'
    + '<p class="es-level-summary">通过单元测验后，这个单元的词汇会进入复习。答对的词隔几天再出现，答错的词第二天再来。</p>'
    + '<p class="es-review-cta-action"><a class="es-button" href="/espanol/review/">开始复习' + ICON_ARROW + '</a></p>'
    + '</section>';
  html += '</div>';
  return html;
}

function figure(label, value, extra) {
  return '<div class="es-figure' + (extra ? ' ' + extra : '') + '"><dt>' + label + '</dt><dd>' + value + '</dd></div>';
}

// ───────────────────────── 单元页 ─────────────────────────
function renderUnit(level, unit, position, neighbours, lesson) {
  const L = unit.learn || {};
  const sections = [];
  if (L.phonetics?.length) sections.push(['phonetics', '发音', L.phonetics.length + ' 个', renderPhonetics(L.phonetics)]);
  if (L.dialogue?.length) sections.push(['dialogue', '对话', L.dialogue.length + ' 句', renderDialogue(L.dialogue)]);
  if (L.grammar?.rows?.length) sections.push(['grammar', L.grammar.title ? '语法 · ' + L.grammar.title : '语法', '', renderGrammar(L.grammar)]);
  if (L.note) sections.push(['note', '要点', '', '<p class="es-keypoint">' + esc(L.note) + '</p>']);
  if (L.vocab?.length) sections.push(['vocab', '词汇', L.vocab.length + ' 个', renderVocab(L.vocab)]);
  if (unit.quiz?.length) sections.push(['quiz', '测验', unit.quiz.length + ' 题 · 答对 ' + Math.ceil(unit.quiz.length * PASS) + ' 题记为已学', renderQuiz(unit)]);

  const toc = sections.map(([key, name]) => '<li><a href="#u-' + key + '" data-es-toc="' + key + '">' + esc(name.split(' · ')[0]) + '</a></li>').join('');
  let html = NOSCRIPT + '<div class="es-unit" data-es-page="unit" data-es-unit="' + unit.id + '" data-es-level="' + level.level.toLowerCase() + '">';
  html += '<header class="es-unit-head">'
    + '<p class="es-kicker"><a href="/espanol/">西语</a><a href="/espanol/#level-' + level.level.toLowerCase() + '">' + esc(level.level + ' ' + level.title) + '</a><span>第 ' + pad(position) + ' 单元 / 共 ' + level.units.length + '</span></p>'
    + '<h1>' + esc(unit.title) + '</h1>'
    + '<p class="es-lede">' + esc(unit.summary) + '</p>'
    + '<p class="es-unit-meta"><span class="es-status" data-es-status="' + unit.id + '"></span>'
    + (lesson ? '<a href="' + attr(lesson.href) + '">读讲义：' + esc(lesson.short) + ICON_ARROW + '</a>' : '')
    + '</p></header>';
  html += '<nav class="es-toc" aria-label="本单元"><p class="es-toc-label">本单元</p><ol>' + toc + '</ol></nav>';
  html += '<aside class="es-tools" aria-label="朗读"><p class="es-tools-hint" data-es-hint>点带' + '<span class="es-tools-icon">' + ICON_SAY + '</span>' + '的西语可以听发音。</p>' + rateControl() + '</aside>';
  html += '<div class="es-body">';
  for (const [key, name, aside, body] of sections) {
    html += '<section class="es-sec es-sec-' + key + '" id="u-' + key + '" data-es-section="' + key + '" aria-labelledby="u-' + key + '-title">'
      + '<header class="es-head"><h2 id="u-' + key + '-title">' + esc(name) + '</h2>' + (aside ? '<span class="es-head-aside">' + esc(aside) + '</span>' : '') + '</header>'
      + body + '</section>';
  }
  html += '</div>';
  const [prev, next] = neighbours;
  html += '<nav class="es-pager" aria-label="相邻单元">'
    + (prev ? '<a class="es-pager-prev" href="' + unitHref(prev.id) + '"><small>上一单元 · ' + esc(prev.level + ' ' + pad(prev.number)) + '</small><span>' + esc(prev.title) + '</span></a>' : '<span></span>')
    + (next ? '<a class="es-pager-next" href="' + unitHref(next.id) + '"><small>下一单元 · ' + esc(next.level + ' ' + pad(next.number)) + '</small><span>' + esc(next.title) + '</span></a>' : '<a class="es-pager-next" href="/espanol/"><small>全部学完</small><span>回到课程地图</span></a>')
    + '</nav>';
  html += '</div>';
  return html;
}

function renderPhonetics(items) {
  return '<ul class="es-letters">' + items.map(p => {
    const label = p.letter + '，读 ' + p.ipa + '，例词 ' + p.es + '，' + p.zh;
    return '<li><button type="button" class="es-letter" data-say="' + attr(speakable(p.es)) + '" aria-label="' + attr(label) + '">'
      + '<span class="es-letter-glyph" lang="es">' + esc(p.letter) + '</span>'
      + '<span class="es-letter-name" lang="es">' + esc(p.name) + '</span>'
      + '<span class="es-letter-ipa">' + esc(p.ipa) + '</span>'
      + '<span class="es-letter-ex"><span lang="es">' + esc(p.es) + '</span> ' + esc(p.zh) + '</span>'
      + (p.tip ? '<span class="es-letter-tip">' + esc(p.tip) + '</span>' : '')
      + '</button></li>';
  }).join('') + '</ul>';
}

function renderDialogue(lines) {
  return '<ol class="es-dialogue">' + lines.map(line => {
    const es = line.es || line.text || '';
    return '<li><span class="es-role">' + esc(line.role || '') + '</span>'
      + '<div class="es-line"><p class="es-line-es" lang="es">' + esc(es) + sayButton(es) + '</p>'
      + (line.zh ? '<p class="es-line-zh">' + esc(line.zh) + '</p>' : '') + '</div></li>';
  }).join('') + '</ol>';
}

function renderGrammar(grammar) {
  const [head, ...rows] = grammar.rows;
  let html = '<div class="table-scroll es-table-wrap" tabindex="0" role="region" aria-label="' + attr(grammar.title || '语法表') + '"><table class="es-table"><thead><tr>'
    + head.map(cell => '<th scope="col">' + esc(cell) + '</th>').join('') + '</tr></thead><tbody>';
  for (const row of rows) {
    html += '<tr>' + row.map((cell, i) => i === 0 ? '<th scope="row">' + esc(cell) + '</th>' : '<td>' + esc(cell) + '</td>').join('') + '</tr>';
  }
  html += '</tbody></table></div>';
  if (grammar.note) html += '<p class="es-keypoint">' + esc(grammar.note) + '</p>';
  return html;
}

function renderVocab(items) {
  return '<div class="es-vocab-tools"><button type="button" class="es-chip" data-es-cover aria-pressed="false" hidden>遮住中文自测</button></div>'
    + '<ul class="es-vocab" data-es-vocab>' + items.map(v => '<li>'
      + '<p class="es-vocab-es"><span lang="es">' + esc(v.es) + '</span>' + sayButton(v.es) + '</p>'
      + '<p class="es-vocab-zh" data-es-zh>' + esc(v.zh) + '</p>'
      + (v.ex ? '<p class="es-vocab-ex"><span lang="es">' + esc(v.ex) + '</span>' + sayButton(v.ex, '朗读例句') + '</p>' : '')
      + '</li>').join('') + '</ul>';
}

const LETTERS = 'ABCD';
function renderQuiz(unit) {
  let html = '<div class="es-quiz" data-es-quiz="' + unit.id + '" data-pass="' + PASS + '">';
  html += '<ol class="es-quiz-static">';
  unit.quiz.forEach((q, i) => {
    const accept = q.type === 'fill' ? [q.answer, ...(q.accept || [])] : null;
    html += '<li class="es-q" data-type="' + q.type + '"'
      + (q.type === 'choice' ? ' data-answer="' + q.answer + '"' : ' data-accept="' + attr(JSON.stringify(accept)) + '"')
      + ' data-explain="' + attr(q.explain || '') + '">'
      + '<p class="es-q-text">' + esc(q.q) + '</p>';
    if (q.type === 'choice') {
      html += '<ol class="es-q-options">' + q.options.map((option, k) => '<li data-letter="' + LETTERS[k] + '">' + esc(option) + '</li>').join('') + '</ol>';
    } else {
      html += '<p class="es-q-fill">填空作答</p>';
    }
    const answer = q.type === 'choice' ? LETTERS[q.answer] + ' · ' + q.options[q.answer] : q.answer;
    html += '<details class="es-q-answer"><summary>看答案</summary><p><strong>' + esc(answer) + '</strong>' + (q.explain ? '　' + esc(q.explain) : '') + '</p></details>';
    html += '</li>';
  });
  html += '</ol></div>';
  return html;
}

// ───────────────────────── 复习页 ─────────────────────────
function renderReview(levels) {
  const total = courseIndex(levels).length;
  return NOSCRIPT + '<div class="es-page es-review" data-es-page="review">'
    + '<header class="es-masthead">'
    + '<p class="es-kicker"><a href="/espanol/">西语</a><span>复习</span></p>'
    + '<h1>复习</h1>'
    + '<p class="es-lede">间隔重复：想得起来的词隔得越来越久再出现，想不起来的词明天再来。通过任一单元测验后，这个单元的词汇就会加入这里。</p>'
    + '</header>'
    + '<div class="es-review-stage" data-es-review aria-live="polite">'
    + '<noscript><div class="es-empty"><p>复习需要启用 JavaScript。</p><p>所有词汇也可以在<a href="/espanol/">课程地图</a>的 ' + total + ' 个单元页里直接阅读。</p></div></noscript>'
    + '<p class="es-empty es-skeleton" aria-hidden="true"><span></span><span></span><span></span></p>'
    + '</div>'
    + '<aside class="es-review-help"><h2 class="es-sub">键盘</h2><ul>'
    + '<li><kbd>空格</kbd> 显示释义</li><li><kbd>1</kbd> 忘了</li><li><kbd>2</kbd> 模糊</li><li><kbd>3</kbd> 记得</li><li><kbd>P</kbd> 朗读</li>'
    + '</ul>' + rateControl() + '</aside>'
    + '</div>';
}

module.exports = { LEVEL_IDS, PASS, courseIndex, renderHub, renderUnit, renderReview, renderDaily, dailyWord, vocabPool, beijingDay, levelMeta, speakable, pad };
