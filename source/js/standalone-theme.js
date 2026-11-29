/* Standalone pages share the main site's data-theme contract. */
(function () {
  'use strict';

  var STORAGE_KEY_THEME = 'axtrivc_theme_v2';
  var STORAGE_KEY_SYSTEM = 'axtrivc_theme_follow_system';
  var MODES = { claude: 'light', notion: 'light', vercel: 'light', linear: 'dark', supabase: 'dark', stripe: 'dark' };
  var LEGACY = { 'wechat-classic': 'claude', 'lake-blue': 'notion', 'haze-blue': 'vercel', 'beige-lite': 'claude', 'lemon-indigo': 'stripe' };
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function get(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function set(key, value) {
    try { localStorage.setItem(key, value); } catch (_) { /* Storage may be disabled. */ }
  }
  function normalize(id) {
    id = LEGACY[id] || id;
    return MODES[id] ? id : 'claude';
  }
  function followingSystem() { return get(STORAGE_KEY_SYSTEM) === '1'; }
  function current() {
    if (followingSystem()) return media && media.matches ? 'linear' : 'claude';
    return normalize(get(STORAGE_KEY_THEME) || 'claude');
  }

  function apply(id, persist) {
    id = normalize(id);
    if (persist) {
      set(STORAGE_KEY_THEME, id);
      set(STORAGE_KEY_SYSTEM, '0');
    }
    var mode = MODES[id];
    document.documentElement.setAttribute('data-theme', id);
    document.documentElement.setAttribute('data-theme-mode', mode);
    document.documentElement.style.colorScheme = mode;
    if (document.body) {
      document.body.setAttribute('data-theme', id);
      document.body.setAttribute('data-theme-custom', id);
    }
    var detail = { id: id, mode: mode, followSystem: followingSystem() };
    window.dispatchEvent(new CustomEvent('themechange', { detail: detail }));
    window.dispatchEvent(new CustomEvent('axtrivc:theme-change', { detail: detail }));
  }

  apply(current());
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { apply(current()); });
  }
  window.addEventListener('storage', function (event) {
    if (event.key === STORAGE_KEY_THEME || event.key === STORAGE_KEY_SYSTEM) apply(current());
  });
  if (media) {
    var onChange = function () { if (followingSystem()) apply(current()); };
    if (media.addEventListener) media.addEventListener('change', onChange);
    else if (media.addListener) media.addListener(onChange);
  }

  window.AxtrivcStandaloneTheme = {
    apply: function (id) { apply(id, true); },
    current: current,
    themes: MODES
  };
})();
