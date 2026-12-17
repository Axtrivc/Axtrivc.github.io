(() => {
  const dialog = document.getElementById('site-search');
  if (!dialog) return;
  const query = document.getElementById('search-query');
  const resultList = document.getElementById('search-results');
  const status = document.getElementById('search-summary');
  const pages = document.getElementById('search-pages');
  const aliases = [['巴萨', '巴塞罗那'], ['曼城', '曼彻斯特城'], ['皇马', '皇家马德里'], ['西语', '西班牙语']];
  const types = { post: '原创', lesson: '课文', team: '球队', daily: '日报' };
  const weight = { team: 3, post: 2, lesson: 2, daily: 0 };
  const pageSize = 8;
  let store;
  let results = [];
  let page = 0;
  let active = -1;
  let pending = false;
  let terms = [];

  const text = (node, name) => node.querySelector(name)?.textContent || '';
  const label = (tag, value, className) => {
    const node = document.createElement(tag);
    node.textContent = value;
    if (className) node.className = className;
    return node;
  };
  // 高亮命中的词：只拼文本节点，不写 innerHTML。
  const highlight = (tag, value) => {
    const node = document.createElement(tag);
    const lower = value.toLowerCase();
    let at = 0;
    while (at < value.length) {
      let best = -1, size = 0;
      for (const term of terms) {
        const found = lower.indexOf(term, at);
        if (found >= 0 && (best < 0 || found < best)) { best = found; size = term.length; }
      }
      if (best < 0) break;
      if (best > at) node.append(value.slice(at, best));
      node.append(label('mark', value.slice(best, best + size)));
      at = best + size;
    }
    node.append(value.slice(at));
    return node;
  };

  async function load() {
    const response = await fetch('/search.xml');
    if (!response.ok) throw new Error('search index unavailable');
    const index = new DOMParser().parseFromString(await response.text(), 'application/xml');
    if (index.querySelector('parsererror')) throw new Error('invalid search XML');
    return [...index.querySelectorAll('entry')].flatMap(node => {
      const url = new URL(text(node, 'url'), location.origin);
      if (url.origin !== location.origin) return [];
      const type = text(node, 'type') || (url.pathname.startsWith('/football/teams/') ? 'team' : 'post');
      return [{ title: text(node, 'title'), body: text(node, 'content'), url, type, date: text(node, 'date') }];
    });
  }

  const links = () => [...resultList.querySelectorAll('a')];
  function select(index, scroll = true) {
    const items = links();
    active = items.length ? (index + items.length) % items.length : -1;
    items.forEach((link, i) => link.setAttribute('aria-selected', String(i === active)));
    if (active >= 0) {
      query.setAttribute('aria-activedescendant', items[active].id);
      if (scroll) items[active].scrollIntoView({ block: 'nearest' });
    } else {
      query.removeAttribute('aria-activedescendant');
    }
  }

  function render(next, moveFocus) {
    page = next;
    const count = Math.ceil(results.length / pageSize);
    status.textContent = results.length
      ? results.length + ' 条结果' + (count > 1 ? ' · 第 ' + (page + 1) + ' / ' + count + ' 页' : '')
      : '没有找到「' + query.value.trim() + '」。可以换个词，或者从下面的栏目进去。';
    resultList.replaceChildren();
    results.slice(page * pageSize, (page + 1) * pageSize).forEach((hit, i) => {
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.id = 'search-hit-' + i;
      link.href = hit.entry.url.href;
      link.setAttribute('role', 'option');
      link.append(label('span', types[hit.entry.type] || '页面', 'ds-pill' + (hit.entry.type === 'daily' ? ' is-outline' : ' is-accent')));
      const heading = highlight('strong', hit.entry.title);
      if (hit.entry.date) heading.append(' ', label('time', hit.entry.date.slice(5).replace('-', '.'), 'mono search-date'));
      link.append(heading);
      if (hit.entry.body) {
        const start = Math.max(hit.position - 28, 0);
        const excerpt = hit.entry.body.slice(start, start + 120);
        link.append(highlight('p', (start ? '…' : '') + excerpt + (start + 120 < hit.entry.body.length ? '…' : '')));
      }
      row.append(link);
      resultList.append(row);
    });
    resultList.setAttribute('role', 'listbox');
    pages.replaceChildren();
    if (count > 1) {
      for (const [caption, destination] of [['上一页', page - 1], ['下一页', page + 1]]) {
        const button = label('button', caption);
        button.type = 'button';
        button.disabled = destination < 0 || destination >= count;
        button.addEventListener('click', () => render(destination, true));
        pages.append(button);
      }
    }
    select(results.length ? 0 : -1, false);
    if (moveFocus) query.focus();
  }

  function search() {
    if (!store) return;
    const words = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) {
      status.textContent = '';
      results = [];
      terms = [];
      resultList.replaceChildren();
      pages.replaceChildren();
      select(-1);
      return;
    }
    const groups = words.map(term => aliases.find(group => group.includes(term)) || [term]);
    terms = groups.flat().map(term => term.toLowerCase());
    results = store.flatMap(entry => {
      const title = entry.title.toLowerCase();
      const body = entry.body.toLowerCase();
      if (!groups.every(group => group.some(term => title.includes(term) || body.includes(term)))) return [];
      const positions = terms.map(term => body.indexOf(term)).filter(pos => pos >= 0);
      const inTitle = groups.every(group => group.some(term => title.includes(term)));
      const priority = (weight[entry.type] ?? 1) + (inTitle ? 4 : 0);
      return [{ entry, priority, position: positions.length ? Math.min(...positions) : 0 }];
    }).sort((a, b) => b.priority - a.priority || (b.entry.date || '').localeCompare(a.entry.date || ''));
    render(0, false);
  }

  async function start() {
    if (store) { search(); return; }
    if (pending) return;
    pending = true;
    status.textContent = '正在载入搜索索引…';
    try {
      store = await load();
      search();
    } catch {
      status.textContent = '搜索索引暂时不可用，重新打开搜索可重试。';
    } finally {
      pending = false;
    }
  }
  dialog.addEventListener('dialog-open', start);
  query.addEventListener('input', search);
  query.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      select(active + (event.key === 'ArrowDown' ? 1 : -1));
    } else if (event.key === 'Enter' && active >= 0) {
      event.preventDefault();
      links()[active]?.click();
    }
  });
})();
