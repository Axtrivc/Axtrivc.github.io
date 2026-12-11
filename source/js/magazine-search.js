(() => {
  const dialog = document.getElementById('site-search');
  if (!dialog) return;
  const query = document.getElementById('search-query');
  const resultList = document.getElementById('search-results');
  const status = document.getElementById('search-summary');
  const pages = document.getElementById('search-pages');
  const aliases = [['巴萨', '巴塞罗那'], ['曼城', '曼彻斯特城'], ['皇马', '皇家马德里'], ['西语', '西班牙语']];
  const pageSize = 8;
  let store;
  let results = [];
  let pending = false;

  const text = (node, name) => node.querySelector(name)?.textContent || '';
  const label = (tag, value) => {
    const node = document.createElement(tag);
    node.textContent = value;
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
      return [{ title: text(node, 'title'), body: text(node, 'content'), url }];
    });
  }
  function render(page, moveFocus) {
    const count = Math.ceil(results.length / pageSize);
    status.textContent = results.length ? results.length + ' 条结果 · 第 ' + (page + 1) + ' / ' + count + ' 页' : '没有匹配结果';
    resultList.replaceChildren();
    for (const hit of results.slice(page * pageSize, (page + 1) * pageSize)) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.href = hit.entry.url.href;
      link.append(label('strong', hit.entry.title));
      if (hit.entry.body) {
        const start = Math.max(hit.position - 28, 0);
        const excerpt = hit.entry.body.slice(start, start + 132);
        link.append(label('p', (start ? '…' : '') + excerpt + (start + 132 < hit.entry.body.length ? '…' : '')));
      }
      row.append(link);
      resultList.append(row);
    }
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
    if (moveFocus) status.focus();
  }
  function search() {
    if (!store) return;
    const terms = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!terms.length) {
      status.textContent = '';
      resultList.replaceChildren();
      pages.replaceChildren();
      return;
    }
    const groups = terms.map(term => aliases.find(group => group.includes(term)) || [term]);
    results = store.flatMap(entry => {
      const title = entry.title.toLowerCase();
      const body = entry.body.toLowerCase();
      if (!groups.every(group => group.some(term => title.includes(term) || body.includes(term)))) return [];
      const positions = groups.flat().map(term => body.indexOf(term)).filter(pos => pos >= 0);
      const priority = Number(entry.url.pathname.startsWith('/football/teams/')) * 2 +
        Number(groups.every(group => group.some(term => title.includes(term))));
      return [{ entry, priority, position: positions.length ? Math.min(...positions) : 0 }];
    }).sort((a, b) => b.priority - a.priority);
    render(0, false);
  }

  async function start() {
    if (store || pending) return;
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
})();
