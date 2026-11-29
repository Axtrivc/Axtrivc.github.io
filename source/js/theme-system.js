/* Axtrivc's Blog — data-theme engine and accessible theme picker. */
(function () {
  'use strict';

  var STORAGE_KEY_THEME = 'axtrivc_theme_v2';
  var STORAGE_KEY_SYSTEM = 'axtrivc_theme_follow_system';
  var DEFAULT_THEME = 'claude';
  var LEGACY_IDS = {
    'wechat-classic': 'claude',
    'lake-blue': 'notion',
    'haze-blue': 'vercel',
    'beige-lite': 'claude',
    'lemon-indigo': 'stripe'
  };
  var THEMES = {
    claude: {
      name: 'Claude', description: '暖纸编辑', mode: 'light',
      colors: ['#FAF8F5', '#FFFFFF', '#F1EDE6', '#B84A2E']
    },
    notion: {
      name: 'Notion', description: '静谧笔记', mode: 'light',
      colors: ['#FFFFFF', '#FBFBFA', '#F3F2EE', '#2383E2']
    },
    vercel: {
      name: 'Vercel', description: '极简黑白', mode: 'light',
      colors: ['#FFFFFF', '#F4F4F5', '#09090B', '#71717A']
    },
    linear: {
      name: 'Linear', description: '极夜工程', mode: 'dark',
      colors: ['#0B0D11', '#13161C', '#1B2029', '#7C82FF']
    },
    supabase: {
      name: 'Supabase', description: '翡翠终端', mode: 'dark',
      colors: ['#111111', '#191919', '#232323', '#3ECF8E']
    },
    stripe: {
      name: 'Stripe', description: '暮紫精致', mode: 'dark',
      colors: ['#0A1022', '#121B36', '#8C85FF', '#00D4FF']
    }
  };
  var ORDER = ['claude', 'notion', 'vercel', 'linear', 'supabase', 'stripe'];
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var currentFilter = 'all';
  var currentTheme = DEFAULT_THEME;
  var followSystem = false;
  var lastFocus = null;

  function storageGet(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function storageSet(key, value) {
    try { localStorage.setItem(key, value); } catch (_) { /* Storage may be disabled. */ }
  }
  function normalizeTheme(id) {
    id = LEGACY_IDS[id] || id;
    return THEMES[id] ? id : DEFAULT_THEME;
  }
  function systemTheme() { return media && media.matches ? 'linear' : 'claude'; }

  function applyTheme(id, options) {
    options = options || {};
    currentTheme = normalizeTheme(id);
    var theme = THEMES[currentTheme];
    var root = document.documentElement;
    root.setAttribute('data-theme', currentTheme);
    root.setAttribute('data-theme-mode', theme.mode);
    root.style.colorScheme = theme.mode;
    if (document.body) {
      document.body.setAttribute('data-theme', currentTheme);
      document.body.setAttribute('data-theme-custom', currentTheme);
    }
    if (options.persist) storageSet(STORAGE_KEY_THEME, currentTheme);
    updatePanelState();
    var detail = { id: currentTheme, mode: theme.mode, theme: theme, followSystem: followSystem };
    window.dispatchEvent(new CustomEvent('themechange', { detail: detail }));
    window.dispatchEvent(new CustomEvent('axtrivc:theme-change', { detail: detail }));
  }

  function setFollowSystem(enabled, persist) {
    followSystem = Boolean(enabled);
    if (persist !== false) storageSet(STORAGE_KEY_SYSTEM, followSystem ? '1' : '0');
    updatePanelState();
    if (followSystem) applyTheme(systemTheme());
  }

  function create(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function buildPanel() {
    if (document.getElementById('theme-panel')) return;
    var overlay = create('div');
    overlay.id = 'theme-overlay';
    overlay.hidden = true;
    overlay.addEventListener('click', closePanel);

    var panel = create('section');
    panel.id = 'theme-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'theme-panel-title');
    panel.hidden = true;

    var header = create('div', 'panel-header');
    var titleWrap = create('div');
    var title = create('h2', 'panel-title', '外观主题');
    title.id = 'theme-panel-title';
    titleWrap.appendChild(title);
    titleWrap.appendChild(create('p', 'panel-subtitle', '配色、字体与表面层级同步切换'));
    var close = create('button', 'panel-close');
    close.type = 'button';
    close.id = 'theme-panel-close';
    close.setAttribute('aria-label', '关闭主题面板');
    close.title = '关闭（Esc）';
    close.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    close.addEventListener('click', closePanel);
    header.appendChild(titleWrap);
    header.appendChild(close);
    panel.appendChild(header);

    var tools = create('div', 'theme-panel-tools');
    var filters = create('div', 'theme-filters');
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', '筛选主题');
    [['all', '全部'], ['light', '浅色'], ['dark', '深色']].forEach(function (entry) {
      var button = create('button', 'theme-filter', entry[1]);
      button.type = 'button';
      button.dataset.filter = entry[0];
      button.setAttribute('aria-pressed', entry[0] === currentFilter ? 'true' : 'false');
      button.addEventListener('click', function () {
        currentFilter = entry[0];
        filters.querySelectorAll('button').forEach(function (item) {
          item.setAttribute('aria-pressed', item === button ? 'true' : 'false');
        });
        updateFilter();
      });
      filters.appendChild(button);
    });
    tools.appendChild(filters);
    panel.appendChild(tools);

    var grid = create('div', 'theme-grid');
    grid.id = 'theme-grid';
    ORDER.forEach(function (id) {
      var theme = THEMES[id];
      var card = create('button', 'theme-option');
      card.type = 'button';
      card.dataset.themeId = id;
      card.dataset.mode = theme.mode;
      card.setAttribute('aria-label', theme.name + '，' + theme.description);
      var preview = create('span', 'theme-preview');
      preview.style.backgroundColor = theme.colors[0];
      var surface = create('span', 'theme-preview-surface');
      surface.style.backgroundColor = theme.colors[1];
      var line = create('span', 'theme-preview-line');
      line.style.backgroundColor = theme.colors[2];
      var dot = create('span', 'theme-preview-accent');
      dot.style.backgroundColor = theme.colors[3];
      surface.appendChild(line);
      surface.appendChild(dot);
      preview.appendChild(surface);
      card.appendChild(preview);
      var meta = create('span', 'theme-option-meta');
      meta.appendChild(create('span', 'theme-name', theme.name));
      meta.appendChild(create('span', 'theme-description', theme.description));
      card.appendChild(meta);
      card.addEventListener('click', function () { selectTheme(id); });
      grid.appendChild(card);
    });
    panel.appendChild(grid);

    var footer = create('div', 'theme-panel-footer');
    var follow = create('button', 'theme-follow');
    follow.type = 'button';
    follow.id = 'theme-follow-system';
    follow.setAttribute('role', 'switch');
    follow.setAttribute('aria-checked', 'false');
    var followText = create('span');
    followText.appendChild(create('strong', '', '跟随系统'));
    followText.appendChild(create('small', '', '浅色 Claude · 深色 Linear'));
    var switchTrack = create('span', 'theme-switch-track');
    switchTrack.appendChild(create('span', 'theme-switch-thumb'));
    follow.appendChild(followText);
    follow.appendChild(switchTrack);
    follow.addEventListener('click', function () { setFollowSystem(!followSystem); });
    footer.appendChild(follow);
    panel.appendChild(footer);

    document.body.appendChild(overlay);
    document.body.appendChild(panel);
    updatePanelState();
  }

  function updateFilter() {
    document.querySelectorAll('#theme-grid .theme-option').forEach(function (card) {
      card.hidden = currentFilter !== 'all' && card.dataset.mode !== currentFilter;
    });
  }

  function updatePanelState() {
    var panel = document.getElementById('theme-panel');
    if (!panel) return;
    panel.querySelectorAll('.theme-option').forEach(function (card) {
      var active = card.dataset.themeId === currentTheme;
      card.classList.toggle('active', active);
      card.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    var follow = document.getElementById('theme-follow-system');
    if (follow) {
      follow.setAttribute('aria-checked', followSystem ? 'true' : 'false');
      follow.classList.toggle('active', followSystem);
    }
  }

  function openPanel() {
    buildPanel();
    lastFocus = document.activeElement;
    var overlay = document.getElementById('theme-overlay');
    var panel = document.getElementById('theme-panel');
    overlay.hidden = false;
    panel.hidden = false;
    requestAnimationFrame(function () {
      overlay.classList.add('show');
      panel.classList.add('show');
    });
    document.body.classList.add('theme-panel-open');
    updateFilter();
    updatePanelState();
    var selected = panel.querySelector('.theme-option.active:not([hidden])');
    (selected || document.getElementById('theme-panel-close')).focus();
  }

  function closePanel() {
    var overlay = document.getElementById('theme-overlay');
    var panel = document.getElementById('theme-panel');
    if (!panel || panel.hidden) return;
    panel.classList.remove('show');
    if (overlay) overlay.classList.remove('show');
    panel.hidden = true;
    if (overlay) overlay.hidden = true;
    document.body.classList.remove('theme-panel-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function togglePanel() {
    var panel = document.getElementById('theme-panel');
    if (panel && !panel.hidden) closePanel(); else openPanel();
  }

  function selectTheme(id) {
    setFollowSystem(false);
    applyTheme(id, { persist: true });
  }

  function makeThemeButton(id, sidebar) {
    var button = create(sidebar ? 'a' : 'button', 'site-page theme-trigger');
    if (sidebar) {
      button.href = '#theme-panel';
    } else {
      button.type = 'button';
    }
    button.id = id;
    button.setAttribute('aria-label', '切换主题');
    button.title = '切换主题';
    button.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.3-2.1-.8-1.2-.1-2.9 1.5-2.9H17a4 4 0 0 0 4-4c0-5-4-9-9-9Z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="7.5" cy="11.5" r="1" fill="currentColor"/><circle cx="10" cy="7.5" r="1" fill="currentColor"/><circle cx="15" cy="7.5" r="1" fill="currentColor"/></svg><span>主题切换</span>';
    button.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      if (sidebar) {
        document.body.classList.remove('open-sidebar');
        var sidebarEl = document.getElementById('sidebar');
        var mask = document.getElementById('menu-mask');
        if (sidebarEl) sidebarEl.classList.remove('open');
        if (mask) mask.style.display = 'none';
      }
      openPanel();
    });
    return button;
  }

  function setupNavButtons() {
    var menus = document.querySelector('#page-header #menus');
    if (menus && !document.getElementById('nav-theme-trigger')) {
      var control = create('div');
      control.id = 'nav-theme-control';
      control.appendChild(makeThemeButton('nav-theme-trigger', false));
      menus.appendChild(control);
    }
    var sideMenus = document.querySelector('#sidebar-menus .menus_items');
    if (sideMenus && !document.getElementById('sidebar-theme-trigger')) {
      var item = create('div', 'menus_item');
      item.appendChild(makeThemeButton('sidebar-theme-trigger', true));
      sideMenus.appendChild(item);
    }
  }

  function trapFocus(event) {
    var panel = document.getElementById('theme-panel');
    if (!panel || panel.hidden || event.key !== 'Tab') return;
    var focusable = Array.prototype.slice.call(panel.querySelectorAll('button:not([hidden]), a[href], input:not([disabled])'));
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  }

  function init() {
    setupNavButtons();
    applyTheme(currentTheme);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closePanel();
      trapFocus(event);
      var target = event.target;
      var typing = target && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable);
      if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
        var search = document.querySelector('#search-button .site-page');
        if (search) { event.preventDefault(); search.click(); }
      }
    });
    if (media) {
      var onSystemChange = function () { if (followSystem) applyTheme(systemTheme()); };
      if (media.addEventListener) media.addEventListener('change', onSystemChange);
      else if (media.addListener) media.addListener(onSystemChange);
    }
    window.addEventListener('storage', function (event) {
      if (event.key === STORAGE_KEY_SYSTEM) {
        followSystem = event.newValue === '1';
        if (followSystem) applyTheme(systemTheme());
        updatePanelState();
      } else if (event.key === STORAGE_KEY_THEME && event.newValue && !followSystem) {
        applyTheme(event.newValue);
      }
    });
  }

  followSystem = storageGet(STORAGE_KEY_SYSTEM) === '1';
  currentTheme = followSystem ? systemTheme() : normalizeTheme(storageGet(STORAGE_KEY_THEME) || DEFAULT_THEME);
  document.documentElement.setAttribute('data-theme', currentTheme);
  document.documentElement.setAttribute('data-theme-mode', THEMES[currentTheme].mode);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.AxtrivcTheme = {
    apply: function (id) { selectTheme(id); },
    current: function () { return currentTheme; },
    themes: THEMES,
    open: openPanel,
    close: closePanel
  };
})();
