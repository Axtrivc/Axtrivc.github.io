(() => {
  const origin = 'https://giscus.app';
  const repo = 'Axtrivc/Axtrivc.github.io';

  function theme() {
    const mode = document.documentElement.dataset.themeMode === 'dark' ? 'dark' : 'light';
    return 'https://axtrivc.com/css/giscus-' + mode + '.css';
  }

  function mount(section) {
    const { comments: category, categoryId, term } = section.dataset;
    const placeholder = section.querySelector('[data-comment-status]');
    if (!categoryId) return;
    const script = document.createElement('script');
    script.src = origin + '/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    Object.assign(script.dataset, {
      repo, repoId: 'R_kgDOR4BwAA', category, categoryId,
      mapping: term ? 'specific' : 'pathname', term: term || '',
      strict: '1', reactionsEnabled: '0', inputPosition: 'top',
      theme: theme(), lang: 'zh-CN', loading: 'lazy'
    });
    script.onerror = () => { if (placeholder) placeholder.hidden = false; };
    if (placeholder) placeholder.hidden = true;
    section.append(script);
  }

  const seen = new WeakSet();
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      mount(target);
    });
  }, { rootMargin: '240px' });

  function start() {
    document.querySelectorAll('[data-comments]').forEach(section => {
      if (seen.has(section)) return;
      seen.add(section);
      observer.observe(section);
    });
  }

  window.addEventListener('themechange', () => {
    document.querySelectorAll('iframe.giscus-frame').forEach(frame => {
      frame.contentWindow?.postMessage({ giscus: { setConfig: { theme: theme() } } }, origin);
    });
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  window.addEventListener('pjax:complete', start);
})();
