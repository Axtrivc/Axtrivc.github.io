// 西语课文（_posts/espanol-*）与学习中心（/espanol/）的交互。工作流 C 维护。
// 只做渐进增强：没有脚本时，课程地图、单元内容和测验答案（<details>）都完整可读。
//
// 本地存储约定（首页「此刻 · 在学」只读这两个键）：
//   espanol_progress  v2 { v:2, units:{ "a1-01":{ done, section, quizBest, at } }, streak:{ days, last:"YYYY-MM-DD" } }
//                     旧版 v1 是 { A1:[1,0,…], A2:[…] }，读取时自动迁移。
//   espanol_review    v1 { v:1, cards:{ "a1-01|hola":{ box, due:"YYYY-MM-DD", seen } } }  复习卡片
//   espanol_rate      朗读语速，"0.7" | "0.9" | "1.1"，课文与学习中心共用
(() => {
  'use strict';

  const KEY = 'espanol_progress';
  const REVIEW_KEY = 'espanol_review';
  const RATE_KEY = 'espanol_rate';
  const RATES = ['0.7', '0.9', '1.1'];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const pad = n => String(n).padStart(2, '0');
  const ICON_SAY = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9.5h3.2L12 5.8v12.4l-4.8-3.7H4z"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6"/><path d="M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/></svg>';

  // ───────────── 存储 ─────────────
  const safe = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); return true; } catch { return false; } }
  };
  const localDay = (offset = 0) => {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  };
  const empty = () => ({ v: 2, units: {}, streak: { days: 0, last: null } });

  function migrate(data) {
    const state = empty();
    for (const [level, marks] of Object.entries(data || {})) {
      if (!/^[abc][12]$/i.test(level) || !Array.isArray(marks)) continue;
      marks.forEach((mark, i) => {
        if (mark) state.units[level.toLowerCase() + '-' + pad(i + 1)] = { done: true, section: null, quizBest: null, at: 0 };
      });
    }
    return state;
  }

  function readProgress() {
    const raw = safe.get(KEY);
    if (!raw) return empty();
    let data;
    try { data = JSON.parse(raw); } catch { return empty(); }
    if (!data || typeof data !== 'object') return empty();
    if (data.v !== 2) {
      const state = migrate(data);
      safe.set(KEY, JSON.stringify(state));
      return state;
    }
    data.units = data.units && typeof data.units === 'object' ? data.units : {};
    data.streak = data.streak && typeof data.streak === 'object' ? data.streak : { days: 0, last: null };
    return data;
  }

  function updateProgress(change) {
    const state = readProgress();
    change(state);
    safe.set(KEY, JSON.stringify(state));
    dispatchEvent(new CustomEvent('espanolprogress', { detail: state }));
    return state;
  }

  // 有学习动作（答题、复习、朗读）的那天计入连续天数。
  function touchStreak(state) {
    const today = localDay();
    if (state.streak.last === today) return;
    state.streak.days = state.streak.last === localDay(-1) ? (state.streak.days || 0) + 1 : 1;
    state.streak.last = today;
  }
  const currentStreak = state => (state.streak.last === localDay() || state.streak.last === localDay(-1)) ? state.streak.days || 0 : 0;
  const unitEntry = (state, id) => (state.units[id] ||= { done: false, section: null, quizBest: null, at: 0 });

  function readReview() {
    try {
      const data = JSON.parse(safe.get(REVIEW_KEY) || 'null');
      if (data && data.v === 1 && data.cards && typeof data.cards === 'object') return data;
    } catch { /* 损坏的数据按空处理 */ }
    return { v: 1, cards: {} };
  }
  const writeReview = data => safe.set(REVIEW_KEY, JSON.stringify(data));
  const dueCount = () => Object.values(readReview().cards).filter(card => card.due <= localDay()).length;

  function enrol(unit, words) {
    const data = readReview();
    let added = 0;
    for (const word of words) {
      const key = unit + '|' + word;
      if (data.cards[key]) continue;
      data.cards[key] = { box: 0, due: localDay(), seen: 0 };
      added++;
    }
    writeReview(data);
    return added;
  }

  // ───────────── 朗读 ─────────────
  const speech = {
    supported: 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function',
    rate: RATES.includes(safe.get(RATE_KEY)) ? safe.get(RATE_KEY) : '0.9',
    voice: null,
    active: null
  };
  function pickVoice() {
    if (!speech.supported) return;
    const voices = speechSynthesis.getVoices();
    speech.voice = voices.find(v => /^es[-_]ES/i.test(v.lang)) || voices.find(v => /^es\b/i.test(v.lang)) || null;
    root.toggleAttribute('data-es-novoice', voices.length > 0 && !speech.voice);
  }
  if (speech.supported) {
    pickVoice();
    speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
  } else {
    root.setAttribute('data-es-speech', 'off');
  }

  // 朗读用的纯文本：「/」「·」分隔的几种说法依次读、中间停顿；去掉括注、中文说明、
  // 「+ inf.」之类的句型占位、阴阳性后缀「/a」和省略号。与 source/espanol/_course/render.js 中的同名函数保持一致。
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

  function say(text, element) {
    text = speakable(text);
    if (!speech.supported || !text) return;
    speechSynthesis.cancel();
    speech.active?.removeAttribute('data-speaking');
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = speech.voice?.lang || 'es-ES';
    if (speech.voice) utterance.voice = speech.voice;
    utterance.rate = Number(speech.rate);
    if (element) {
      speech.active = element;
      element.setAttribute('data-speaking', '');
      const done = () => { element.removeAttribute('data-speaking'); if (speech.active === element) speech.active = null; };
      utterance.onend = done;
      utterance.onerror = done;
      setTimeout(done, 8000);
    }
    speechSynthesis.speak(utterance);
  }

  function setRate(value) {
    if (!RATES.includes(value)) return;
    speech.rate = value;
    safe.set(RATE_KEY, value);
    document.querySelectorAll('[data-es-rate] [data-rate]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.rate === value)));
  }
  function initRate(scope = document) {
    scope.querySelectorAll('[data-es-rate]').forEach(group => {
      if (!speech.supported) return;
      group.hidden = false;
      group.querySelectorAll('[data-rate]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.rate === speech.rate)));
    });
  }
  function rateControl() {
    const group = document.createElement('div');
    group.className = 'es-rate';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', '朗读语速');
    group.setAttribute('data-es-rate', '');
    group.innerHTML = '<span class="es-rate-label">语速</span>' + [['0.7', '慢'], ['0.9', '常'], ['1.1', '快']]
      .map(([value, name]) => '<button type="button" data-rate="' + value + '" aria-pressed="false">' + name + '</button>').join('');
    return group;
  }
  function sayButton(text, label = '朗读') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'es-say';
    button.dataset.say = text;
    button.setAttribute('aria-label', label + '：' + text);
    button.innerHTML = ICON_SAY;
    return button;
  }

  document.addEventListener('click', event => {
    const rate = event.target.closest('[data-es-rate] [data-rate]');
    if (rate) { setRate(rate.dataset.rate); return; }
    const target = event.target.closest('[data-say]');
    if (!target) return;
    if (!speech.supported) return;
    say(target.dataset.say, target);
    if (target.closest('[data-es-page], [data-spanish-lesson]')) updateProgress(touchStreak);
  });

  // ───────────── 课文页 ─────────────
  // 课文 Markdown 表格的西语列可以点读；对话行后加朗读按钮；手机上把语速工具移到导语下方。
  const lesson = document.querySelector('[data-spanish-lesson]');
  if (lesson) {
    const tools = document.querySelector('.lesson-tools');
    if (tools) {
      tools.querySelector('[data-speech-rate]')?.remove();
      const hint = tools.querySelector('p');
      if (hint) hint.textContent = speech.supported ? '点带下划线的例词或朗读按钮听发音。' : '这个浏览器不支持朗读，内容照常可读。';
      if (speech.supported) tools.append(rateControl());
      tools.classList.add('is-ready');
      const head = document.querySelector('.post-head');
      const anchor = head?.querySelector('.post-meta');
      const narrow = matchMedia('(max-width: 1199px)');
      const home = tools.parentElement;
      const next = tools.nextSibling;
      const place = () => {
        if (narrow.matches && anchor) anchor.after(tools);
        else if (tools.parentElement !== home) home.insertBefore(tools, next);
      };
      place();
      narrow.addEventListener('change', place);
    }
    initRate();

    const wordColumn = /^(例词|西语|动词|习语)$/;
    const sentenceColumn = /^(例句|变位|-er 变位|-ir 变位|hablar|comer|vivir|不定过去时|现在完成时|yo 变位)$/;
    const spanishPart = text => text.split(/[（(\u4e00-\u9fff]/)[0].replace(/\s+/g, ' ').trim();
    const isSpanish = text => text.length > 1 && /[a-záéíóúüñ]/i.test(text) && /^[\p{Script=Latin}\p{P}\s\d]+$/u.test(text);
    if (speech.supported) {
      lesson.querySelectorAll('table').forEach(table => {
        const headers = [...table.querySelectorAll('thead th')].map(th => th.textContent.trim());
        table.querySelectorAll('tbody tr').forEach(row => {
          [...row.cells].forEach((cell, column) => {
            const header = headers[column] || '';
            const text = spanishPart(cell.textContent);
            if (!isSpanish(text)) return;
            if (wordColumn.test(header)) {
              const button = document.createElement('button');
              button.type = 'button';
              button.className = 'es-word';
              button.dataset.say = text.split(/\s\/\s/)[0];
              button.setAttribute('aria-label', '朗读：' + button.dataset.say);
              button.append(...cell.childNodes);
              cell.append(button);
            } else if (sentenceColumn.test(header)) {
              cell.append(sayButton(text));
            }
          });
        });
      });
      // 对话：<strong>人名：</strong> 西语<br><span class="lesson-zh">中文</span>
      lesson.querySelectorAll('p').forEach(paragraph => {
        const zh = paragraph.querySelector('.lesson-zh');
        const lead = paragraph.firstElementChild;
        if (!zh || !lead || lead.tagName !== 'STRONG') return;
        const br = zh.previousElementSibling?.tagName === 'BR' ? zh.previousElementSibling : null;
        let text = '';
        for (let node = lead.nextSibling; node && node !== br && node !== zh; node = node.nextSibling) text += node.textContent;
        text = text.trim();
        if (isSpanish(text)) (br || zh).before(sayButton(text));
      });
    }
  }

  // ───────────── 学习中心公共 ─────────────
  const page = document.querySelector('[data-es-page]');
  if (!page) return;
  initRate();
  const hint = document.querySelector('[data-es-hint]');
  if (hint && !speech.supported) hint.textContent = '这个浏览器不支持朗读，内容照常可读。';

  const STATUS = { done: ['已学', 'is-done'], doing: ['学习中', 'is-doing'], todo: ['未开始', 'is-todo'] };
  function statusOf(state, id) {
    const entry = state.units[id];
    return entry?.done ? 'done' : entry ? 'doing' : 'todo';
  }
  function paintStatus(state) {
    document.querySelectorAll('[data-es-status]').forEach(el => {
      const [label, cls] = STATUS[statusOf(state, el.dataset.esStatus)];
      el.textContent = label;
      el.className = 'es-status ' + cls;
    });
  }

  // 只出现一次的逐行入场：只给载入时已经在视口里的行播放（最多 8 行带延迟），
  // 视口外的行保持原样，不会因为没滚到、锚点跳转或整页截图而停在透明状态。
  // 用 Web Animations 的 fill: backwards，动画结束或被取消后元素自然回到可见。
  function reveal(lists) {
    if (reduceMotion.matches || typeof Element.prototype.animate !== 'function') return;
    let n = 0;
    for (const list of lists) {
      for (const item of list.children) {
        const box = item.getBoundingClientRect();
        if (box.bottom <= 0 || box.top >= innerHeight) continue;
        item.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }],
          { duration: 320, delay: Math.min(n, 7) * 40, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
        if (++n >= 8) return;
      }
    }
  }

  // ───────────── 课程地图 ─────────────
  if (page.dataset.esPage === 'hub') {
    const total = Number(page.dataset.esTotal) || 40;
    // 进度只存在本机，没有脚本时读不到：计数默认 hidden，脚本运行后才显示。
    page.querySelectorAll('[data-es-progress]').forEach(el => { el.hidden = false; });
    const paint = state => {
      paintStatus(state);
      const done = Object.entries(state.units).filter(([, entry]) => entry.done);
      const set = (name, value) => { const el = page.querySelector('[data-es-fig="' + name + '"]'); if (el) el.textContent = value; };
      set('done', done.length);
      set('due', dueCount());
      set('streak', currentStreak(state));
      const last = Object.entries(state.units).filter(([, e]) => e.at).sort((a, b) => b[1].at - a[1].at)[0];
      const link = page.querySelector('[data-es-fig="last"]');
      if (link && last) {
        const row = document.getElementById(last[0]);
        const titleText = row?.querySelector('.es-unit-title')?.textContent || '';
        link.href = '/espanol/' + last[0] + '/';
        link.textContent = last[0].toUpperCase().replace('-', ' · ') + ' ' + titleText;
      }
      page.querySelectorAll('[data-es-meter]').forEach(meter => {
        const level = meter.dataset.esMeter;
        const rows = page.querySelectorAll('#level-' + level + ' [data-es-status]');
        const count = [...rows].filter(el => state.units[el.dataset.esStatus]?.done).length;
        meter.style.setProperty('--p', rows.length ? count / rows.length : 0);
        const label = page.querySelector('[data-es-count="' + level + '"]');
        if (label) label.textContent = count;
      });
      page.setAttribute('data-es-done', done.length >= total ? 'all' : String(done.length));
    };
    // 每日一词：构建时写的是构建那天的词，这里按访客当天的北京日期换成对应的词（数据随页面附带 15 天）。
    const daily = page.querySelector('[data-es-daily]');
    if (daily) {
      try {
        const days = JSON.parse(daily.querySelector('[data-es-daily-data]').textContent);
        const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
        const entry = days[today];
        const stamp = daily.querySelector('[data-es-daily-day]');
        if (entry && stamp && stamp.dateTime !== today) {
          const set = (selector, value) => { const el = daily.querySelector(selector); if (el) el.textContent = value; };
          set('[data-es-daily-es]', entry.es);
          set('[data-es-daily-zh]', entry.zh);
          set('[data-es-daily-ex]', entry.ex);
          const from = daily.querySelector('[data-es-daily-from]');
          if (from) { from.textContent = entry.from; from.href = entry.href; }
          const buttons = daily.querySelectorAll('.es-say');
          [[buttons[0], entry.say, '朗读'], [buttons[1], entry.sayEx, '朗读例句']].forEach(([button, text, label]) => {
            if (!button || !text) return;
            button.dataset.say = text;
            button.setAttribute('aria-label', label + '：' + text);
          });
          stamp.dateTime = today;
          stamp.textContent = today.slice(5).replace('-', '.');
        }
      } catch { /* 数据缺失时保留构建时的词 */ }
    }

    paint(readProgress());
    addEventListener('espanolprogress', event => paint(event.detail));
    addEventListener('storage', event => { if (event.key === KEY || event.key === REVIEW_KEY) paint(readProgress()); });
    addEventListener('pageshow', event => { if (event.persisted) paint(readProgress()); });
    reveal([...page.querySelectorAll('[data-es-reveal]')]);

    // 等级导航吸顶后才补分隔线：在它上方放一个 1px 哨兵，哨兵滚出顶栏就算吸顶。
    const tabs = page.querySelector('.es-levels');
    if (tabs && 'IntersectionObserver' in window) {
      const sentinel = document.createElement('div');
      sentinel.setAttribute('aria-hidden', 'true');
      sentinel.style.height = '1px';
      tabs.before(sentinel);
      const headerH = parseFloat(getComputedStyle(root).getPropertyValue('--header-h')) || 64;
      new IntersectionObserver(([entry]) => tabs.classList.toggle('is-stuck', !entry.isIntersecting && entry.boundingClientRect.top < headerH + 1),
        { rootMargin: '-' + Math.round(headerH) + 'px 0px 0px 0px' }).observe(sentinel);
    }

    // 等级导航：滚动到哪一级就标出哪一级。
    const links = [...page.querySelectorAll('[data-es-level]')];
    const levels = links.map(link => document.getElementById('level-' + link.dataset.esLevel)).filter(Boolean);
    if ('IntersectionObserver' in window && levels.length) {
      const visible = new Map();
      const spy = new IntersectionObserver(entries => {
        entries.forEach(entry => visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0));
        const current = levels.find(level => visible.get(level.id) > 0) || (scrollY < levels[0].offsetTop ? levels[0] : null);
        if (!current) return;
        links.forEach(link => {
          if (current && 'level-' + link.dataset.esLevel === current.id) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      }, { rootMargin: '-30% 0px -55% 0px', threshold: [0, 0.01] });
      levels.forEach(level => spy.observe(level));
    }
    return;
  }

  // ───────────── 复习页 ─────────────
  if (page.dataset.esPage === 'review') {
    const stage = page.querySelector('[data-es-review]');
    import('/espanol/review.js').then(module => module.start(stage, {
      readReview, writeReview, localDay, say, speech, updateProgress, touchStreak, reduceMotion, speakable
    })).catch(() => {
      stage.innerHTML = '<p class="es-empty">复习模块没有加载出来，请刷新页面再试。</p>';
    });
    return;
  }

  // ───────────── 单元页 ─────────────
  const unitId = page.dataset.esUnit;
  const state = updateProgress(s => { unitEntry(s, unitId).at = Date.now(); });
  paintStatus(state);
  addEventListener('espanolprogress', event => paintStatus(event.detail));

  // 本单元目录：跟随滚动；记下最近读到的小节。
  const tocLinks = [...page.querySelectorAll('[data-es-toc]')];
  const sections = [...page.querySelectorAll('[data-es-section]')];
  if ('IntersectionObserver' in window && sections.length) {
    let saveTimer = 0;
    const seen = new Map();
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => seen.set(entry.target, entry.isIntersecting));
      const current = sections.find(section => seen.get(section));
      if (!current) return;
      tocLinks.forEach(link => {
        if (link.dataset.esToc === current.dataset.esSection) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => updateProgress(s => { unitEntry(s, unitId).section = current.dataset.esSection; }), 800);
    }, { rootMargin: '-25% 0px -60% 0px' });
    sections.forEach(section => spy.observe(section));
  }

  // 词汇自测：遮住中文，点一下再看。
  const cover = page.querySelector('[data-es-cover]');
  const vocab = page.querySelector('[data-es-vocab]');
  if (cover && vocab) {
    cover.hidden = false;
    const zhCells = [...vocab.querySelectorAll('[data-es-zh]')];
    const reveal1 = cell => { cell.setAttribute('data-shown', ''); cell.removeAttribute('tabindex'); cell.removeAttribute('role'); cell.removeAttribute('aria-label'); };
    cover.addEventListener('click', () => {
      const on = cover.getAttribute('aria-pressed') !== 'true';
      cover.setAttribute('aria-pressed', String(on));
      cover.textContent = on ? '显示全部中文' : '遮住中文自测';
      vocab.classList.toggle('is-covered', on);
      zhCells.forEach(cell => {
        cell.removeAttribute('data-shown');
        if (on) { cell.tabIndex = 0; cell.setAttribute('role', 'button'); cell.setAttribute('aria-label', '显示中文释义'); }
        else reveal1(cell);
      });
    });
    vocab.addEventListener('click', event => {
      const cell = event.target.closest('[data-es-zh]');
      if (cell && vocab.classList.contains('is-covered')) reveal1(cell);
    });
    vocab.addEventListener('keydown', event => {
      const cell = event.target.closest('[data-es-zh]');
      if (cell && vocab.classList.contains('is-covered') && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); reveal1(cell); }
    });
  }

  // ───────────── 测验 ─────────────
  const quizRoot = page.querySelector('[data-es-quiz]');
  if (quizRoot) initQuiz(quizRoot);

  function normalise(text) {
    return String(text).normalize('NFC').toLowerCase()
      .replace(/[¿?¡!.,;:…"'“”‘’()（）。，、？！：；「」—–-]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  const bare = text => normalise(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  function initQuiz(rootEl) {
    const questions = [...rootEl.querySelectorAll('.es-q')].map(item => {
      const base = {
        type: item.dataset.type,
        text: item.querySelector('.es-q-text').textContent,
        explain: item.dataset.explain || ''
      };
      if (base.type === 'choice') {
        const options = [...item.querySelectorAll('.es-q-options > li')].map(li => li.textContent);
        return Object.assign(base, { options, answer: Number(item.dataset.answer) });
      }
      return Object.assign(base, { accept: JSON.parse(item.dataset.accept || '[]') });
    });
    if (!questions.length) return;
    const pass = Math.ceil(questions.length * Number(rootEl.dataset.pass || 0.6));
    const staticList = rootEl.querySelector('.es-quiz-static');
    staticList.hidden = true;

    const panel = document.createElement('div');
    panel.className = 'es-quiz-panel';
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', '本单元测验');
    rootEl.append(panel);

    let run;
    const shuffle = list => {
      const order = list.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      return order;
    };
    const start = focus => {
      run = { index: 0, score: 0, results: [], orders: questions.map(q => q.type === 'choice' ? shuffle(q.options) : null) };
      renderQuestion(focus);
    };

    const track = () => '<ol class="es-quiz-track" aria-hidden="true">' + questions.map((_, i) =>
      '<li' + (run.results[i] ? ' data-state="' + (run.results[i].ok ? 'right' : 'wrong') + '"' : i === run.index ? ' data-state="now"' : '') + '></li>').join('') + '</ol>';

    function renderQuestion(focus) {
      const q = questions[run.index];
      const qid = 'q-' + rootEl.dataset.esQuiz + '-' + run.index;
      let html = '<div class="es-quiz-bar"><span>第 ' + (run.index + 1) + ' 题 / 共 ' + questions.length + '</span>' + track()
        + '<span>答对 ' + run.score + '</span></div>'
        + '<p class="es-quiz-q" id="' + qid + '" tabindex="-1">' + escapeHTML(q.text) + '</p>';
      if (q.type === 'choice') {
        html += '<div class="es-opts" role="group" aria-labelledby="' + qid + '">' + run.orders[run.index].map((k, i) =>
          '<button type="button" class="es-opt" data-k="' + k + '"><span class="es-opt-key" aria-hidden="true">' + 'ABCD'[i] + '</span><span class="es-opt-text">' + escapeHTML(q.options[k]) + '</span><span class="es-opt-mark" aria-hidden="true"></span></button>').join('') + '</div>';
      } else {
        html += '<form class="es-fill" novalidate><label class="es-vh" for="' + qid + '-input">你的答案</label>'
          + '<input class="es-input" id="' + qid + '-input" type="text" lang="es" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="输入答案">'
          + '<button type="submit" class="es-button">提交</button></form>'
          + '<div class="es-accents" role="group" aria-label="插入特殊字符">' + ['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', '¿', '¡'].map(ch => '<button type="button" data-ch="' + ch + '" aria-label="插入 ' + ch + '">' + ch + '</button>').join('') + '</div>';
      }
      html += '<div class="es-feedback" role="status" aria-live="polite"></div>'
        + '<div class="es-quiz-actions"><button type="button" class="es-button" data-next hidden>' + (run.index + 1 < questions.length ? '下一题' : '看结果') + '</button></div>';
      panel.innerHTML = html;
      panel.dataset.state = 'asking';
      if (focus) panel.querySelector(q.type === 'choice' ? '.es-quiz-q' : '.es-input').focus({ preventScroll: true });
    }

    function answer(ok, given, note) {
      const q = questions[run.index];
      if (ok) run.score++;
      const right = q.type === 'choice' ? q.options[q.answer] : q.accept[0];
      run.results[run.index] = { ok, given, right };
      const feedback = panel.querySelector('.es-feedback');
      feedback.dataset.state = ok ? 'right' : 'wrong';
      feedback.innerHTML = '<strong>' + (ok ? (note || '正确。') : '不对。正确答案：' + escapeHTML(right)) + '</strong>'
        + (q.explain ? '<span>' + escapeHTML(q.explain) + '</span>' : '');
      panel.querySelector('.es-quiz-track').outerHTML = track();
      panel.querySelector('.es-quiz-bar > span:last-child').textContent = '答对 ' + run.score;
      panel.dataset.state = 'answered';
      const next = panel.querySelector('[data-next]');
      next.hidden = false;
      next.focus({ preventScroll: true });
      updateProgress(touchStreak);
    }

    panel.addEventListener('click', event => {
      const option = event.target.closest('.es-opt');
      if (option && panel.dataset.state === 'asking') {
        const q = questions[run.index];
        const k = Number(option.dataset.k);
        const ok = k === q.answer;
        panel.querySelectorAll('.es-opt').forEach(button => {
          button.setAttribute('aria-disabled', 'true');
          if (Number(button.dataset.k) === q.answer) button.dataset.state = 'right';
        });
        if (!ok) option.dataset.state = 'wrong';
        option.setAttribute('aria-pressed', 'true');
        answer(ok, q.options[k]);
        return;
      }
      const ch = event.target.closest('[data-ch]');
      if (ch) {
        const input = panel.querySelector('.es-input');
        if (!input || input.disabled) return;
        const start = input.selectionStart ?? input.value.length;
        const end = input.selectionEnd ?? input.value.length;
        input.setRangeText(ch.dataset.ch, start, end, 'end');
        input.focus();
        return;
      }
      if (event.target.closest('[data-next]')) {
        run.index++;
        if (run.index < questions.length) renderQuestion(true);
        else finish();
        return;
      }
      if (event.target.closest('[data-restart]')) start(true);
    });

    panel.addEventListener('submit', event => {
      event.preventDefault();
      if (panel.dataset.state !== 'asking') return;
      const input = panel.querySelector('.es-input');
      const given = input.value.trim();
      if (!given) { input.focus(); return; }
      const q = questions[run.index];
      const exact = q.accept.some(item => normalise(item) === normalise(given));
      const loose = !exact && q.accept.some(item => bare(item) === bare(given));
      input.disabled = true;
      input.dataset.state = exact || loose ? 'right' : 'wrong';
      panel.querySelectorAll('[data-ch], .es-fill button').forEach(button => { button.disabled = true; });
      answer(exact || loose, given, loose ? '基本正确，注意重音和 ñ：' + q.accept[0] : '');
    });

    // 键盘：A–D 或 1–4 选择选项。
    panel.addEventListener('keydown', event => {
      if (panel.dataset.state !== 'asking' || event.target.matches('input') || event.altKey || event.ctrlKey || event.metaKey) return;
      const index = 'abcd'.indexOf(event.key.toLowerCase()) >= 0 ? 'abcd'.indexOf(event.key.toLowerCase()) : '1234'.indexOf(event.key);
      const option = panel.querySelectorAll('.es-opt')[index];
      if (option) { event.preventDefault(); option.click(); }
    });

    function finish() {
      const unit = rootEl.dataset.esQuiz;
      const passed = run.score >= pass;
      let added = 0;
      const after = updateProgress(s => {
        const entry = unitEntry(s, unit);
        entry.quizBest = Math.max(entry.quizBest || 0, run.score);
        entry.at = Date.now();
        if (passed) entry.done = true;
      });
      if (passed) {
        const words = [...page.querySelectorAll('.es-vocab-es > span[lang="es"]')].map(el => el.textContent.trim()).filter(Boolean);
        added = enrol(unit, words);
      }
      const best = after.units[unit].quizBest;
      const wrong = run.results.map((r, i) => ({ r, q: questions[i] })).filter(item => !item.r.ok);
      const nextUnit = page.querySelector('.es-pager-next');
      let html = '<div class="es-quiz-result" data-passed="' + passed + '">'
        + '<h3 class="es-quiz-result-title" tabindex="-1">' + (passed ? '通过' : '还差 ' + (pass - run.score) + ' 题') + '</h3>'
        + '<p class="es-quiz-big"><span data-count="' + run.score + '">' + run.score + '</span><small> / ' + questions.length + '</small></p>'
        + '<p class="es-quiz-msg">' + (passed
          ? '本单元已记为已学' + (added ? '，' + added + ' 个词加入了复习。' : '。')
          : '答对 ' + pass + ' 题记为已学。看一遍错题，再试一次。') + '</p>'
        + '<p class="es-quiz-best">最佳成绩 ' + best + ' / ' + questions.length + '</p>';
      if (wrong.length) {
        html += '<h4 class="es-sub">错题回看</h4><ol class="es-wrong">' + wrong.map(({ r, q }) =>
          '<li><p class="es-wrong-q">' + escapeHTML(q.text) + '</p><p><span class="es-wrong-k">你的答案</span>' + escapeHTML(r.given) + '</p>'
          + '<p><span class="es-wrong-k">正确答案</span><strong>' + escapeHTML(r.right) + '</strong></p>'
          + (q.explain ? '<p class="es-wrong-x">' + escapeHTML(q.explain) + '</p>' : '') + '</li>').join('') + '</ol>';
      }
      html += '<div class="es-quiz-actions"><button type="button" class="es-button is-quiet" data-restart>再测一次</button>'
        + (passed && added ? '<a class="es-button is-quiet" href="/espanol/review/">去复习</a>' : '')
        + (nextUnit ? '<a class="es-button" href="' + nextUnit.getAttribute('href') + '">' + escapeHTML(nextUnit.querySelector('span')?.textContent ? '下一单元：' + nextUnit.querySelector('span').textContent : '回到课程地图') + '</a>' : '')
        + '</div></div>';
      panel.innerHTML = html;
      panel.dataset.state = 'done';
      panel.querySelector('.es-quiz-result-title').focus({ preventScroll: false });
      countUp(panel.querySelector('[data-count]'));
    }

    start(false);
  }

  function countUp(el) {
    if (!el || reduceMotion.matches) return;
    const target = Number(el.dataset.count);
    const begin = performance.now();
    const step = now => {
      const t = Math.min(1, (now - begin) / 560);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(step);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  }

  function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }
})();
