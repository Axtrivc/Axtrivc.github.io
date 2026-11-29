/* ============================================================
   Axtrivc's Blog — Music Bar (Spotify 嵌入播放器)
   从 _config.butterfly.yml 的 inject.bottom 段抽离
   ============================================================ */
(function () {
  'use strict';

  // 播放器配置（如需更换歌单，改这里）
  var SPOTIFY_PLAYLIST_ID = '6T6g0jNwBR1YLNfCO5miEo';
  var SPOTIFY_EMBED_URL = 'https://open.spotify.com/embed/playlist/' + SPOTIFY_PLAYLIST_ID + '?utm_source=generator&theme=0';
  var EMBED_TIMEOUT_MS = 15000;

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  function makeEmbedPlaceholder(className, text) {
    var element = document.createElement('div');
    element.className = className;
    if (text) {
      element.setAttribute('role', 'status');
      element.textContent = text;
    } else {
      element.setAttribute('aria-hidden', 'true');
    }
    return element;
  }

  // 公共骨架：迷你栏与 /music/ 页面共用状态、样式和超时降级。
  function watchEmbed(container, iframe, waitForVisibility) {
    if (!container || !iframe || container.dataset.spotifyEmbedReady === 'true') return;
    container.dataset.spotifyEmbedReady = 'true';
    container.setAttribute('aria-busy', 'true');

    var timer = null;
    var observer = null;
    var loaded = false;

    function clearWatchers() {
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
      if (observer) {
        observer.disconnect();
        observer = null;
      }
    }

    function markLoaded() {
      loaded = true;
      clearWatchers();
      container.classList.remove('is-timeout');
      container.classList.add('is-loaded');
      iframe.classList.add('is-loaded');
      container.setAttribute('aria-busy', 'false');
    }

    function showStaticFallback() {
      if (loaded) return;
      clearWatchers();
      container.classList.remove('is-loaded');
      container.classList.add('is-timeout');
      iframe.classList.remove('is-loaded');
      container.setAttribute('aria-busy', 'false');
    }

    function armTimeout() {
      if (loaded || timer !== null || container.classList.contains('is-timeout')) return;
      timer = window.setTimeout(showStaticFallback, EMBED_TIMEOUT_MS);
    }

    // 必须先绑定，再由调用方设置 src；否则极快加载时可能丢状态。
    iframe.addEventListener('load', markLoaded);
    iframe.addEventListener('error', showStaticFallback);

    // display:none 的分类播放器尚未进入 lazy-load 流程，不应提前计时。
    if (waitForVisibility && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i += 1) {
          if (entries[i].isIntersecting) {
            armTimeout();
            if (observer) {
              observer.disconnect();
              observer = null;
            }
            break;
          }
        }
      }, { rootMargin: '300px 0px' });
      observer.observe(container);
    } else {
      armTimeout();
    }
  }

  function enhancePageEmbeds() {
    // /music/ 的静态 iframe 先包成统一容器，再复用迷你栏的加载状态。
    var frames = document.querySelectorAll('.featured-card-body > iframe, .panel-embed > iframe');
    for (var i = 0; i < frames.length; i += 1) {
      var frame = frames[i];
      var wrapper = document.createElement('div');
      wrapper.className = 'spotify-embed';
      wrapper.style.setProperty('--spotify-embed-height', (frame.getAttribute('height') || '352') + 'px');
      frame.parentNode.insertBefore(wrapper, frame);
      wrapper.appendChild(frame);
      wrapper.appendChild(makeEmbedPlaceholder('spotify-embed-skeleton'));
      wrapper.appendChild(makeEmbedPlaceholder(
        'spotify-embed-fallback',
        'Spotify 暂时无法加载，请检查网络后重试。'
      ));
    }

    var containers = document.querySelectorAll('.spotify-embed');
    for (var j = 0; j < containers.length; j += 1) {
      var container = containers[j];
      if (container.id === 'player-embed-container') continue;
      var iframe = container.querySelector('iframe');
      if (iframe) watchEmbed(container, iframe, true);
    }
  }

  // 此脚本位于页面底部，立即绑定可赶上缓存命中的 iframe load。
  enhancePageEmbeds();

  ready(function () {
    var panel = document.getElementById('music-panel');
    var embedContainer = document.getElementById('player-embed-container');
    var btnToggle = document.getElementById('btn-toggle');
    var btnClose = document.getElementById('btn-close');
    var btnBarClose = document.getElementById('btn-bar-close');
    var launcher = document.getElementById('music-launcher');
    var btnLauncher = document.getElementById('btn-launcher');
    var iconUp = document.getElementById('icon-up');
    var vinyl = document.getElementById('vinyl-icon');
    var barSub = document.querySelector('.bar-sub');
    var btnLink = document.getElementById('btn-link');

    var bar = document.getElementById('music-bar');
    if (!panel || !embedContainer || !bar) return;

    enhancePageEmbeds();

    // iframe 延迟到首次展开面板时才注入（避免每个页面加载都拉 Spotify embed）
    var iframeInjected = false;
    function ensureIframe() {
      if (iframeInjected) return;
      iframeInjected = true;

      // 先落 352px 骨架，再创建 iframe，展开时不会闪过空白面板。
      embedContainer.classList.add('spotify-embed', 'spotify-embed--bar');
      embedContainer.style.setProperty('--spotify-embed-height', '352px');
      embedContainer.setAttribute('aria-busy', 'true');
      embedContainer.appendChild(makeEmbedPlaceholder('spotify-embed-skeleton'));
      embedContainer.appendChild(makeEmbedPlaceholder(
        'spotify-embed-fallback',
        'Spotify 暂时无法加载，请检查网络后重试。'
      ));

      var iframe = document.createElement('iframe');
      iframe.height = '352';
      iframe.frameBorder = '0';
      iframe.loading = 'lazy';
      iframe.title = 'Spotify 背景音乐播放器';
      iframe.setAttribute('allow', 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture');
      embedContainer.appendChild(iframe);

      // watchEmbed 内部先绑 load/error；src 必须最后设置。
      watchEmbed(embedContainer, iframe, false);
      iframe.src = SPOTIFY_EMBED_URL;
    }

    // 以 DOM 实际状态为准，避免 panelOpen 变量与 UI 不同步
    function isOpen() { return panel.classList.contains('show'); }

    function openPlayer() {
      ensureIframe();
      panel.classList.add('show');
      panel.setAttribute('aria-hidden', 'false');
      if (btnToggle) btnToggle.setAttribute('aria-expanded', 'true');
      if (iconUp) iconUp.innerHTML = '<path d="M6 9l6 6 6-6"/>';
      if (barSub) barSub.textContent = '点击播放 ♪';
    }

    function closePlayer() {
      panel.classList.remove('show');
      panel.setAttribute('aria-hidden', 'true');
      if (btnToggle) btnToggle.setAttribute('aria-expanded', 'false');
      if (iconUp) iconUp.innerHTML = '<path d="M18 15l-6-6-6 6"/>';
    }

    function togglePlayer() {
      if (isOpen()) closePlayer(); else openPlayer();
    }

    panel.setAttribute('aria-hidden', isOpen() ? 'false' : 'true');
    if (btnToggle) btnToggle.setAttribute('aria-expanded', isOpen() ? 'true' : 'false');
    if (btnToggle) btnToggle.addEventListener('click', function (e) { e.stopPropagation(); togglePlayer(); });
    // 关闭按钮：始终执行关闭，绝不反向打开
    if (btnClose) btnClose.addEventListener('click', function (e) { e.stopPropagation(); closePlayer(); });

    // 隐藏整个音乐栏（用户主动收起）+ 显示左下角迷你 launcher
    if (btnBarClose) btnBarClose.addEventListener('click', function (e) {
      e.stopPropagation();
      closePlayer();
      bar.style.display = 'none';
      if (launcher) launcher.hidden = false;
      try { sessionStorage.setItem('axtrivc_musicbar_hidden', '1'); } catch (_) {}
    });

    // launcher 按钮：恢复音乐栏
    if (btnLauncher) btnLauncher.addEventListener('click', function (e) {
      e.stopPropagation();
      bar.style.display = '';
      if (launcher) launcher.hidden = true;
      try { sessionStorage.removeItem('axtrivc_musicbar_hidden'); } catch (_) {}
    });

    // 启动时恢复用户上次的选择（本次会话内有效）
    try {
      if (sessionStorage.getItem('axtrivc_musicbar_hidden') === '1') {
        bar.style.display = 'none';
        if (launcher) launcher.hidden = false;
      }
    } catch (_) {}

    // 外链按钮
    if (btnLink) {
      btnLink.addEventListener('click', function () {
        window.open('https://open.spotify.com/playlist/' + SPOTIFY_PLAYLIST_ID, '_blank');
      });
    }

    // 监听 Spotify embed 的播放状态消息
    window.addEventListener('message', function (e) {
      // 只接受 open.spotify.com 的消息（严格等值, 防止 evil-spotify.com 等仿冒域）
      if (e.origin !== 'https://open.spotify.com') return;
      if (e.data && e.data.type === 'SPOTIFY_FRAME_MESSAGE') {
        try {
          var payload = typeof e.data.payload === 'string' ? JSON.parse(e.data.payload) : e.data.payload;
          if (payload && payload.data && payload.data.is_playing !== undefined) {
            if (payload.data.is_playing) {
              if (vinyl) { vinyl.classList.add('playing'); vinyl.textContent = '🎶'; }
              if (barSub) barSub.textContent = '正在播放...';
            } else {
              if (vinyl) { vinyl.classList.remove('playing'); vinyl.textContent = '🎵'; }
              if (barSub) barSub.textContent = '已暂停';
            }
          }
        } catch (err) {}
      }
    });

    // 点击面板与音乐栏以外的区域关闭
    document.addEventListener('click', function (e) {
      if (isOpen() && !panel.contains(e.target) && !bar.contains(e.target)) {
        closePlayer();
      }
    });
  });
})();
