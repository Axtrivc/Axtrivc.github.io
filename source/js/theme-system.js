(() => {
  const key = 'axtrivc_appearance';
  const media = matchMedia('(prefers-color-scheme: dark)');
  const modes = ['system', 'light', 'dark'];
  const labels = { system: '跟随系统', light: '纸面', dark: '夜色' };
  const darkLegacy = ['linear', 'supabase', 'stripe', 'dark', 'night'];
  let choice = 'system';

  function readChoice() {
    try {
      const saved = localStorage.getItem(key);
      if (modes.includes(saved)) return saved;
      const old = localStorage.getItem('axtrivc_theme_v2');
      if (!old || localStorage.getItem('axtrivc_theme_follow_system') === '1') return 'system';
      return darkLegacy.includes(old) ? 'dark' : 'light';
    } catch {
      return 'system';
    }
  }

  function apply() {
    const mode = choice === 'system' ? (media.matches ? 'dark' : 'light') : choice;
    const root = document.documentElement;
    root.dataset.theme = mode;
    root.dataset.themeMode = mode;
    document.querySelectorAll('[data-theme-button]').forEach(button => {
      const next = modes[(modes.indexOf(choice) + 1) % modes.length];
      button.setAttribute('aria-label', '主题：' + labels[choice] + '，切换至' + labels[next]);
      button.title = '主题：' + labels[choice];
      button.dataset.mode = mode;
    });
    window.dispatchEvent(new CustomEvent('themechange', {
      detail: { id: mode, mode, followSystem: choice === 'system' }
    }));
  }

  choice = readChoice();
  apply();
  document.addEventListener('DOMContentLoaded', apply);
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-theme-button]')) return;
    choice = modes[(modes.indexOf(choice) + 1) % modes.length];
    try { localStorage.setItem(key, choice); } catch {}
    apply();
  });
  media.addEventListener('change', () => { if (choice === 'system') apply(); });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      choice = readChoice();
      apply();
    }
  });
})();
