/* 站内小工具：目录与面板切换、GPA、倒计时、番茄钟、单位换算、颜色取值、JSON。
   工作流 D 维护。全部在本地运行；无脚本时六个工具按顺序完整显示。 */
(() => {
  const root = document.querySelector('[data-tools]');
  if (!root) return;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pageTitle = document.title;

  /* ---------- 目录与面板 ---------- */
  const panels = $$('.tool', root);
  const links = $$('[data-tool-link]', root);
  const ids = panels.map(panel => panel.id);
  const narrow = matchMedia('(max-width: 767px)');
  root.classList.add('tools-js');

  function show(id, { focus = false, scroll = false } = {}) {
    if (!ids.includes(id)) id = ids[0];
    panels.forEach(panel => panel.classList.toggle('is-current', panel.id === id));
    links.forEach(link => {
      if (link.dataset.toolLink === id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    const panel = document.getElementById(id);
    if (scroll && narrow.matches) panel.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
    if (focus) {
      const heading = $('h2', panel);
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }

  links.forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    const id = link.dataset.toolLink;
    history.replaceState(null, '', '#' + id);
    show(id, { focus: true, scroll: true });
  }));
  $$('.tool-back', root).forEach(back => back.addEventListener('click', event => {
    event.preventDefault();
    const current = links.find(link => link.hasAttribute('aria-current')) || links[0];
    current.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'center' });
    current.focus({ preventScroll: true });
  }));
  addEventListener('hashchange', () => show(location.hash.slice(1), { scroll: true }));
  show(location.hash.slice(1));
  if (ids.includes(location.hash.slice(1)) && !narrow.matches) {
    requestAnimationFrame(() => scrollTo({ top: 0 }));
  }

  /* ---------- 通用：复制与数值刷新 ---------- */
  function tick(output) {
    if (reduced.matches) return;
    output.classList.remove('is-tick');
    void output.offsetWidth;
    output.classList.add('is-tick');
  }

  root.addEventListener('click', async event => {
    const button = event.target.closest('[data-copy-from]');
    if (!button || button.disabled) return;
    const source = $(button.dataset.copyFrom, root);
    const text = source ? source.textContent.trim() : '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(source);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      document.execCommand('copy');
      selection.removeAllRanges();
    }
    button.setAttribute('data-copied', '');
    clearTimeout(button.copyTimer);
    button.copyTimer = setTimeout(() => button.removeAttribute('data-copied'), 1400);
  });

  /* ---------- 01 GPA ---------- */
  const gpaBody = $('[data-gpa-body]', root);
  const gpaTemplate = $('[data-gpa-template]', root);
  const gpaResult = $('[data-gpa-result]', root);
  const gpaValue = $('[data-gpa-value]', root);
  const gpaDetail = $('[data-gpa-detail]', root);
  const gpaCopy = $('[data-copy-from="[data-gpa-value]"]', root);
  const point = grade => grade >= 90 ? 4 : grade >= 85 ? 3.7 : grade >= 82 ? 3.3 : grade >= 78 ? 3
    : grade >= 75 ? 2.7 : grade >= 72 ? 2.3 : grade >= 68 ? 2 : grade >= 64 ? 1.5 : grade >= 60 ? 1 : 0;
  const number = input => {
    const value = Number.parseFloat(String(input.value).replace(',', '.'));
    return Number.isFinite(value) ? value : NaN;
  };

  function calcGpa() {
    let weighted = 0;
    let credits = 0;
    let courses = 0;
    $$('tr', gpaBody).forEach(row => {
      const grade = number($('[data-gpa-grade]', row));
      const credit = number($('[data-gpa-credit]', row));
      const cell = $('[data-gpa-point]', row);
      const valid = grade >= 0 && grade <= 100 && credit > 0;
      cell.textContent = grade >= 0 && grade <= 100 ? point(grade).toFixed(1) : '—';
      if (!valid) return;
      weighted += point(grade) * credit;
      credits += credit;
      courses += 1;
    });
    const empty = credits === 0;
    gpaResult.toggleAttribute('data-empty', empty);
    gpaCopy.disabled = empty;
    const next = empty ? '—' : (weighted / credits).toFixed(2);
    if (gpaValue.textContent !== next) {
      gpaValue.textContent = next;
      if (!empty) tick(gpaValue);
    }
    gpaDetail.textContent = empty ? '填入成绩后自动计算' : `${courses} 门课 · 共 ${+credits.toFixed(1)} 学分`;
  }

  gpaBody.addEventListener('input', calcGpa);
  gpaBody.addEventListener('click', event => {
    const remove = event.target.closest('[data-gpa-remove]');
    if (!remove) return;
    const row = remove.closest('tr');
    const next = row.nextElementSibling || row.previousElementSibling;
    row.remove();
    calcGpa();
    (next ? $('input', next) : $('[data-gpa-add]', root)).focus();
  });
  $('[data-gpa-add]', root).addEventListener('click', () => {
    const row = gpaTemplate.content.firstElementChild.cloneNode(true);
    gpaBody.append(row);
    $('input', row).focus();
    row.addEventListener('animationend', () => row.classList.remove('is-new'), { once: true });
  });
  $('[data-gpa-clear]', root).addEventListener('click', () => {
    $$('[data-gpa-grade]', gpaBody).forEach(input => { input.value = ''; });
    calcGpa();
  });
  calcGpa();

  /* ---------- 02 倒计时 ---------- */
  const cdForm = $('[data-cd-form]', root);
  const cdTitle = $('[data-cd-title]', root);
  const cdGrid = $('[data-cd-grid]', root);
  const cdError = $('[data-cd-error]', root);
  const cdParts = Object.fromEntries($$('[data-cd]', root).map(el => [el.dataset.cd, el]));
  const springFestival = ['2027-02-06', '2028-01-26', '2029-02-13', '2030-02-03', '2031-01-23', '2032-02-11'];
  const iso = day => [day.getFullYear(), String(day.getMonth() + 1).padStart(2, '0'), String(day.getDate()).padStart(2, '0')].join('-');
  const nextYearly = (month, date) => {
    const now = new Date();
    const candidate = new Date(now.getFullYear(), month - 1, date);
    if (candidate <= now) candidate.setFullYear(candidate.getFullYear() + 1);
    return iso(candidate);
  };
  const presets = {
    'new-year': () => ['元旦', nextYearly(1, 1)],
    spring: () => ['春节', springFestival.find(day => new Date(day + 'T00:00:00') > new Date()) || springFestival.at(-1)],
    gaokao: () => ['高考', nextYearly(6, 7)]
  };
  let cdTimer = 0;
  let cdTarget = 0;
  let cdName = '';

  function cdRender() {
    const diff = cdTarget - Date.now();
    if (diff <= 0) {
      Object.values(cdParts).forEach(el => { el.textContent = el.dataset.cd === 'd' ? '0' : '00'; });
      cdTitle.textContent = cdName + ' · 已经到了';
      clearInterval(cdTimer);
      cdTimer = 0;
      return;
    }
    const values = {
      d: Math.floor(diff / 864e5),
      h: Math.floor(diff % 864e5 / 36e5),
      m: Math.floor(diff % 36e5 / 6e4),
      s: Math.floor(diff % 6e4 / 1e3)
    };
    for (const [key, value] of Object.entries(values)) {
      const text = key === 'd' ? String(value) : String(value).padStart(2, '0');
      if (cdParts[key].textContent !== text) cdParts[key].textContent = text;
    }
  }

  function cdStart(name, date) {
    cdError.hidden = true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      cdError.textContent = '先选一个日期。';
      cdError.hidden = false;
      return;
    }
    cdName = name.trim() || '倒计时';
    cdTarget = new Date(date + 'T00:00:00').getTime();
    cdTitle.textContent = cdName + ' · ' + date.replaceAll('-', '.');
    cdTitle.hidden = false;
    cdGrid.hidden = false;
    clearInterval(cdTimer);
    cdRender();
    if (cdTarget > Date.now()) cdTimer = setInterval(cdRender, 1000);
  }

  cdForm.addEventListener('submit', event => {
    event.preventDefault();
    cdStart(cdForm.elements.name.value, cdForm.elements.date.value);
  });
  $$('[data-cd-preset]', root).forEach(button => button.addEventListener('click', () => {
    const [name, date] = presets[button.dataset.cdPreset]();
    cdForm.elements.name.value = name;
    cdForm.elements.date.value = date;
    cdStart(name, date);
  }));
  cdForm.elements.date.value = presets['new-year']()[1];

  /* ---------- 03 番茄钟 ---------- */
  const FOCUS = 25 * 60;
  const BREAK = 5 * 60;
  const ring = $('[data-pomo-ring]', root);
  const bar = $('[data-pomo-bar]', root);
  const timeOut = $('[data-pomo-time]', root);
  const toggle = $('[data-pomo-toggle]', root);
  const status = $('[data-pomo-status]', root);
  const countOut = $('[data-pomo-count]', root);
  const circumference = 2 * Math.PI * 56;
  const countKey = 'tools_pomodoro_' + iso(new Date());
  let mode = 'focus';
  let remaining = FOCUS;
  let endsAt = 0;
  let pomoTimer = 0;
  let count = Number(localStorage.getItem(countKey)) || 0;
  bar.style.strokeDasharray = String(circumference);
  countOut.textContent = String(count);

  function pomoRender() {
    const minutes = String(Math.floor(remaining / 60)).padStart(2, '0');
    const seconds = String(remaining % 60).padStart(2, '0');
    timeOut.firstChild.nodeValue = minutes + ':' + seconds;
    $('[data-pomo-mode]', root).textContent = mode === 'focus' ? '专注' : '休息';
    ring.dataset.mode = mode;
    const total = mode === 'focus' ? FOCUS : BREAK;
    bar.style.strokeDashoffset = String(circumference * (1 - remaining / total));
    document.title = pomoTimer ? `${minutes}:${seconds} · ${mode === 'focus' ? '专注' : '休息'} · ${pageTitle}` : pageTitle;
  }

  function pomoStop(label) {
    clearInterval(pomoTimer);
    pomoTimer = 0;
    toggle.textContent = label;
    pomoRender();
  }

  function pomoSwitch(finished) {
    if (finished && mode === 'focus') {
      count += 1;
      countOut.textContent = String(count);
      try { localStorage.setItem(countKey, String(count)); } catch {}
    }
    mode = mode === 'focus' ? 'break' : 'focus';
    remaining = mode === 'focus' ? FOCUS : BREAK;
    status.textContent = mode === 'break' ? (finished ? '完成一个番茄，起来走走。' : '进入休息。') : '休息结束，开始下一段。';
    pomoStop(mode === 'focus' ? '开始专注' : '开始休息');
  }

  function pomoTick() {
    remaining = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
    pomoRender();
    if (remaining === 0) pomoSwitch(true);
  }

  toggle.addEventListener('click', () => {
    if (pomoTimer) {
      status.textContent = '已暂停。';
      pomoStop('继续');
      return;
    }
    endsAt = Date.now() + remaining * 1000;
    status.textContent = mode === 'focus' ? '专注中，手机先放一边。' : '休息中。';
    toggle.textContent = '暂停';
    pomoTimer = setInterval(pomoTick, 250);
    pomoRender();
  });
  $('[data-pomo-reset]', root).addEventListener('click', () => {
    mode = 'focus';
    remaining = FOCUS;
    status.textContent = '准备好就开始。';
    pomoStop('开始专注');
  });
  $('[data-pomo-skip]', root).addEventListener('click', () => pomoSwitch(false));
  pomoRender();

  /* ---------- 04 单位换算 ---------- */
  const UNITS = {
    length: [['米', 'm', 1], ['千米', 'km', 1000], ['厘米', 'cm', .01], ['毫米', 'mm', .001], ['英寸', 'in', .0254], ['英尺', 'ft', .3048], ['英里', 'mi', 1609.344], ['海里', 'nmi', 1852]],
    weight: [['千克', 'kg', 1], ['克', 'g', .001], ['毫克', 'mg', 1e-6], ['吨', 't', 1000], ['斤', '斤', .5], ['磅', 'lb', .45359237], ['盎司', 'oz', .028349523125]],
    temp: [['摄氏度', '°C'], ['华氏度', '°F'], ['开尔文', 'K']],
    area: [['平方米', 'm²', 1], ['平方千米', 'km²', 1e6], ['公顷', 'ha', 1e4], ['亩', '亩', 10000 / 15], ['平方英尺', 'ft²', .09290304], ['英亩', 'ac', 4046.8564224]]
  };
  const convType = $('[data-conv-type]', root);
  const convValue = $('[data-conv-value]', root);
  const convFrom = $('[data-conv-from]', root);
  const convTo = $('[data-conv-to]', root);
  const convOut = $('[data-conv-out]', root);
  const convDetail = $('[data-conv-detail]', root);
  const convResult = $('[data-conv-result]', root);
  const convCopy = $('[data-copy-from="[data-conv-out]"]', root);
  const convSwap = $('[data-conv-swap]', root);

  function convOptions() {
    const units = UNITS[convType.value];
    const options = units.map(([name, symbol], index) => new Option(name === symbol ? name : `${name} (${symbol})`, String(index)));
    convFrom.replaceChildren(...options);
    convTo.replaceChildren(...options.map(option => option.cloneNode(true)));
    convTo.selectedIndex = 1;
    convert();
  }

  function convert() {
    const units = UNITS[convType.value];
    const value = number(convValue);
    const from = Number(convFrom.value);
    const to = Number(convTo.value);
    if (!Number.isFinite(value)) {
      convOut.textContent = '—';
      convDetail.innerHTML = '&nbsp;';
      convResult.setAttribute('data-empty', '');
      convCopy.disabled = true;
      return;
    }
    let result;
    if (convType.value === 'temp') {
      const celsius = from === 0 ? value : from === 1 ? (value - 32) * 5 / 9 : value - 273.15;
      result = to === 0 ? celsius : to === 1 ? celsius * 9 / 5 + 32 : celsius + 273.15;
    } else {
      result = value * units[from][2] / units[to][2];
    }
    const text = String(Number.parseFloat(result.toPrecision(10)));
    if (convOut.textContent !== text) {
      convOut.textContent = text;
      tick(convOut);
    }
    convDetail.textContent = `${value} ${units[from][1]} = ${text} ${units[to][1]}`;
    convResult.removeAttribute('data-empty');
    convCopy.disabled = false;
  }

  convType.addEventListener('change', convOptions);
  [convValue, convFrom, convTo].forEach(el => el.addEventListener('input', convert));
  convSwap.addEventListener('click', () => {
    [convFrom.value, convTo.value] = [convTo.value, convFrom.value];
    convSwap.classList.toggle('is-spun');
    convert();
  });
  convOptions();

  /* ---------- 05 颜色 ---------- */
  const picker = $('[data-color-picker]', root);
  const hexInput = $('[data-color-hex]', root);
  const swatch = $('[data-color-swatch]', root);
  const outs = Object.fromEntries($$('[data-color-out]', root).map(el => [el.dataset.colorOut, el]));

  function normalizeHex(raw) {
    const value = String(raw || '').trim().replace(/^#?/, '#').toLowerCase();
    if (/^#[0-9a-f]{3}$/.test(value)) return '#' + [...value.slice(1)].map(c => c + c).join('');
    return /^#[0-9a-f]{6}$/.test(value) ? value : '';
  }

  function siteAccent() {
    const probe = document.createElement('span');
    probe.style.color = 'var(--accent)';
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    const parts = (color.match(/\d+(\.\d+)?/g) || []).map(Number);
    const [r, g, b] = color.startsWith('color(') ? parts.map(v => v * 255) : parts;
    if (![r, g, b].every(Number.isFinite)) return '';
    return '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  }

  function setColor(hex, from) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const [rr, gg, bb] = [r, g, b].map(v => v / 255);
    const max = Math.max(rr, gg, bb);
    const min = Math.min(rr, gg, bb);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > .5 ? d / (2 - max - min) : d / (max + min);
      h = max === rr ? (gg - bb) / d + (gg < bb ? 6 : 0) : max === gg ? (bb - rr) / d + 2 : (rr - gg) / d + 4;
      h /= 6;
    }
    swatch.style.setProperty('--swatch', hex);
    if (from !== 'picker') picker.value = hex;
    if (from !== 'hex') hexInput.value = hex;
    outs.hex.textContent = hex.toUpperCase();
    outs.rgb.textContent = `rgb(${r}, ${g}, ${b})`;
    outs.hsl.textContent = `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  }

  picker.addEventListener('input', () => setColor(picker.value, 'picker'));
  hexInput.addEventListener('input', () => {
    const hex = normalizeHex(hexInput.value);
    hexInput.setAttribute('aria-invalid', String(!hex && hexInput.value.trim() !== ''));
    if (hex) setColor(hex, 'hex');
  });
  setColor(normalizeHex(siteAccent()) || '#808080');

  /* ---------- 06 JSON ---------- */
  const jsonIn = $('[data-json-in]', root);
  const jsonOut = $('[data-json-out]', root);
  const jsonError = $('[data-json-error]', root);
  const jsonCopy = $('[data-copy-from="[data-json-out]"]', root);

  function formatJson(pretty) {
    const input = jsonIn.value.trim();
    jsonError.hidden = true;
    if (!input) {
      jsonOut.textContent = '结果会显示在这里';
      jsonOut.setAttribute('data-empty', '');
      jsonCopy.disabled = true;
      return;
    }
    try {
      const data = JSON.parse(input);
      jsonOut.textContent = pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data);
      jsonOut.removeAttribute('data-empty');
      jsonCopy.disabled = false;
    } catch (error) {
      jsonError.textContent = 'JSON 格式有误：' + error.message;
      jsonError.hidden = false;
      jsonOut.textContent = '无法解析';
      jsonOut.setAttribute('data-empty', '');
      jsonCopy.disabled = true;
    }
  }

  $$('[data-json]', root).forEach(button => button.addEventListener('click', () => formatJson(button.dataset.json === 'pretty')));
})();
