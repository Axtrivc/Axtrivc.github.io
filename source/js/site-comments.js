/* Giscus 评论与留言板。工作流 D 维护。
   容器写 data-comments（分类名）、data-category-id，可选 data-term（specific 映射）。
   进入视口才加载；状态写在容器的 data-state 上：loading / ready / error，样式按状态显示骨架或退路。
   文章评论区里的 [data-comment-status] 在加载期间隐藏，出错时恢复显示。 */
(() => {
  const origin = 'https://giscus.app';
  const repo = 'Axtrivc/Axtrivc.github.io';
  const repoId = 'R_kgDOR4BwAA';
  const TIMEOUT = 15000;
  // 讨论帖尚未创建时 giscus 也会报这一条，此时输入框照常可用，不算失败。
  const harmless = /discussion not found/i;
  const states = new WeakMap();

  function theme() {
    const mode = document.documentElement.dataset.themeMode === 'dark' ? 'dark' : 'light';
    return 'https://axtrivc.cv/css/giscus-' + mode + '.css';
  }

  function setState(section, state) {
    section.dataset.state = state;
    const placeholder = section.querySelector('[data-comment-status]');
    if (placeholder) placeholder.hidden = state !== 'error';
  }

  // 超时只在尚未就绪时判为失败；giscus 明确报错（未安装应用、分类不存在等）时总是切到退路。
  function fail(section, force = false) {
    const record = states.get(section);
    if (!record || (record.ready && !force)) return;
    clearTimeout(record.timer);
    record.ready = false;
    record.failed = true;
    setState(section, 'error');
  }

  function mount(section) {
    const { comments: category, categoryId, term } = section.dataset;
    if (!category || !categoryId) return;
    section.querySelectorAll('.giscus, script[src^="' + origin + '"]').forEach(node => node.remove());
    const host = document.createElement('div');
    host.className = 'giscus';
    const script = document.createElement('script');
    script.src = origin + '/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    Object.assign(script.dataset, {
      repo, repoId, category, categoryId,
      mapping: term ? 'specific' : 'pathname', term: term || '',
      strict: '1', reactionsEnabled: '0', emitMetadata: '1', inputPosition: 'top',
      theme: theme(), lang: 'zh-CN', loading: 'lazy'
    });
    const record = { ready: false, timer: setTimeout(() => fail(section), TIMEOUT) };
    states.set(section, record);
    script.onerror = () => fail(section);
    setState(section, 'loading');
    section.append(host, script);
  }

  addEventListener('message', event => {
    if (event.origin !== origin || !event.data || typeof event.data.giscus !== 'object') return;
    const frame = [...document.querySelectorAll('iframe.giscus-frame')].find(item => item.contentWindow === event.source);
    const section = frame && frame.closest('[data-comments]');
    const record = section && states.get(section);
    if (!record) return;
    const { error } = event.data.giscus;
    if (error && !harmless.test(String(error))) {
      fail(section, true);
      return;
    }
    if (!record.ready && !record.failed) {
      record.ready = true;
      clearTimeout(record.timer);
      setState(section, 'ready');
    }
  });

  const seen = new WeakSet();
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      mount(target);
    });
  }, { rootMargin: '240px' }) : null;

  function start() {
    document.querySelectorAll('[data-comments]').forEach(section => {
      if (seen.has(section)) return;
      seen.add(section);
      if (section.dataset.categoryId) setState(section, 'loading');
      if (observer) observer.observe(section);
      else mount(section);
    });
  }

  document.addEventListener('click', event => {
    const retry = event.target.closest('[data-comment-retry]');
    const section = retry && retry.closest('[data-comments]');
    if (section) mount(section);
  });

  addEventListener('themechange', () => {
    document.querySelectorAll('iframe.giscus-frame').forEach(frame => {
      frame.contentWindow?.postMessage({ giscus: { setConfig: { theme: theme() } } }, origin);
    });
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  addEventListener('pjax:complete', start);
})();
