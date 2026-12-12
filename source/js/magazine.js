(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.getElementById('asciiRiver');
  if (canvas) {
    // Native picture selection handles first paint. A saved manual choice
    // (including changes in another tab) takes precedence over the OS.
    const hero = canvas.parentElement;
    const nightSources = hero.querySelectorAll('source[data-night]');
    const syncStill = () => {
      const dark = document.documentElement.dataset.theme === 'dark';
      nightSources.forEach(source => {
        const media = dark ? source.dataset.night : 'not all';
        if (source.media !== media) source.media = media;
      });
    };
    syncStill();
    window.addEventListener('themechange', syncStill);

    // One control for both layers, even when WebGL falls back to the still.
    const button = hero.querySelector('.hero-motion');
    button.hidden = reducedMotion.matches;
    reducedMotion.addEventListener('change', event => { button.hidden = event.matches; });
    button.addEventListener('click', () => {
      const paused = button.toggleAttribute('data-paused');
      button.setAttribute('aria-label', paused ? '继续动画' : '暂停动画');
      hero.dispatchEvent(new Event('heropausechange'));
    });

    const params = new URLSearchParams(location.search);
    let requested = false;
    const loadHero = () => {
      if (requested || reducedMotion.matches || params.has('riverStatic')) return;
      requested = true;
      // Software-only browsers keep the preloaded still without downloading
      // the shaders. The scene reuses this same WebGL context.
      const gl = canvas.getContext('webgl', {
        antialias: false, alpha: false, failIfMajorPerformanceCaveat: !params.has('riverLive')
      });
      if (!gl) {
        canvas.hidden = true;
        window.__riverLive = false;
        return;
      }
      import('/hero/river-hero.js').catch(console.error);
    };
    const queueHero = () => {
      if (requested || reducedMotion.matches) return;
      if ('requestIdleCallback' in window) requestIdleCallback(loadHero, { timeout: 1600 });
      else requestAnimationFrame(loadHero);
    };
    reducedMotion.addEventListener('change', queueHero);
    if (document.readyState === 'complete') queueHero();
    else addEventListener('load', queueHero, { once: true });
  }
  const dialogTriggers = new WeakMap();
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.addEventListener('close', () => dialogTriggers.get(dialog)?.focus());
    dialog.addEventListener('click', event => {
      if (event.target.closest('[data-close-dialog]')) dialog.close();
      if (event.target === dialog) {
        const bounds = dialog.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
      }
    });
  });
  document.querySelectorAll('[data-open-dialog]').forEach(button => {
    button.addEventListener('click', () => {
      const dialog = document.getElementById(button.dataset.openDialog);
      dialogTriggers.set(dialog, button);
      dialog.showModal();
      if (dialog.id === 'site-search') {
        import('/js/magazine-search.js').then(() => {
          dialog.dispatchEvent(new Event('dialog-open'));
        }).catch(() => {
          document.getElementById('search-summary').textContent = '搜索暂时不可用，重新打开可重试。';
        });
      }
    });
  });

  const river = document.querySelector('.river-grid');
  if (river) {
    const summary = river.getAttribute('aria-label');
    const compact = matchMedia('(max-width: 767px)');
    const syncSummary = () => river.setAttribute('aria-label', compact.matches ? river.dataset.compactLabel : summary);
    compact.addEventListener('change', syncSummary);
    syncSummary();
  }

  const daily = document.querySelector('[data-today]');
  if (daily) {
    const options = [...daily.querySelectorAll('[role="tab"]')];
    const heading = daily.querySelector('[data-today-label]');
    const select = (tab, focus) => {
      for (const option of options) {
        const panel = document.getElementById(option.getAttribute('aria-controls'));
        option.setAttribute('aria-selected', String(option === tab));
        panel.hidden = option !== tab;
        if (option === tab) {
          heading.textContent = panel.dataset.label;
          heading.dateTime = panel.dataset.iso;
        }
      }
      if (focus) tab.focus();
    };
    options.forEach((button, i) => {
      button.addEventListener('click', () => select(button));
      button.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const step = event.key === 'ArrowLeft' ? -1 : 1;
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1
          : (i + step + options.length) % options.length;
        select(options[next], true);
      });
    });
  }

  const filters = [...document.querySelectorAll('select[data-list-filter]')];
  if (filters.length) {
    const years = [...document.querySelectorAll('[data-article-year]')];
    const update = () => {
      const opts = Object.fromEntries(filters.map(field => [field.dataset.listFilter, field.value]));
      for (const year of years) {
        const label = year.querySelector('h2').textContent;
        const rows = [...year.querySelectorAll('[data-list-post]')];
        rows.forEach(row => {
          row.hidden = !!((opts.year && opts.year !== label) ||
            (opts.category && opts.category !== row.dataset.category) ||
            (opts.tag && !row.dataset.tags.split('|').includes(opts.tag)));
        });
        year.hidden = rows.every(row => row.hidden);
      }
      document.querySelector('[data-list-empty]').hidden = !years.every(year => year.hidden);
    };
    filters.forEach(filter => filter.addEventListener('change', update));
    update();
  }

  const progress = document.querySelector('.reading-progress div');
  const article = document.querySelector('#article-container');
  const links = [...document.querySelectorAll('.post-toc a, .toc-compact a')];
  if (progress && article) {
    const headings = [...article.querySelectorAll('h2[id], h3[id]')];
    let scheduled = false;
    const update = () => {
      scheduled = false;
      const bounds = article.getBoundingClientRect();
      const start = Math.max(bounds.top + scrollY - 120, 0);
      const end = Math.max(start + 1, bounds.bottom + scrollY - innerHeight + 40);
      progress.style.width = Math.max(0, Math.min(100, (scrollY - start) / (end - start) * 100)) + '%';
      const active = headings.findLast(heading => heading.getBoundingClientRect().top <= 134) || headings[0];
      links.forEach(link => {
        if (active && decodeURIComponent(link.hash.slice(1)) === active.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    };
    const queueUpdate = () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(update);
    };
    addEventListener('scroll', queueUpdate, { passive: true });
    addEventListener('resize', queueUpdate);
    update();
  }

  const lesson = document.querySelector('[data-spanish-lesson]');
  if (lesson && 'speechSynthesis' in window) {
    let slow = false;
    const rate = document.querySelector('[data-speech-rate]');
    rate.addEventListener('click', () => {
      slow = !slow;
      rate.textContent = slow ? '语速 · 慢' : '语速 · 常';
      rate.setAttribute('aria-pressed', String(slow));
    });
    lesson.querySelectorAll('table').forEach(table => {
      const headers = [...table.querySelectorAll('thead th')];
      const column = headers.findIndex(header => /例词/.test(header.textContent));
      if (column < 0) return;
      table.classList.add('pronunciation-table');
      table.querySelectorAll('tbody tr').forEach(row => {
        const cell = row.cells[column];
        if (!cell) return;
        const word = cell.textContent.trim().split(/[（(]/)[0].trim();
        if (!word || !/^[\p{Script=Latin}\s'’-]+$/u.test(word)) return;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'say-word';
        button.setAttribute('aria-label', '播放发音 ' + word);
        button.append(...cell.childNodes);
        cell.append(button);
        button.addEventListener('click', () => {
          const speech = new SpeechSynthesisUtterance(word);
          speech.lang = 'es-ES';
          speech.rate = slow ? 0.72 : 1;
          speechSynthesis.cancel();
          speechSynthesis.speak(speech);
        });
      });
    });
  }

  function play(container, id, label, height, type = 'playlist') {
    if (!/^[A-Za-z0-9]{22}$/.test(id)) return;
    const player = document.createElement('iframe');
    player.src = 'https://open.spotify.com/embed/' + (type === 'track' ? 'track' : 'playlist') + '/' + id;
    player.title = label;
    player.height = height;
    player.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    player.referrerPolicy = 'no-referrer';
    container.replaceChildren(player);
  }

  const playerButton = document.querySelector('[data-mini-player]');
  if (playerButton) {

    const dock = playerButton.closest('.mini-music');
    const summaries = [...document.querySelectorAll('.home-river, .today-card')];
    const mobile = matchMedia('(max-width: 767px)');
    let scrollTimer;
    const updateLauncher = () => {
      const button = playerButton.getBoundingClientRect();
      const overlaps = mobile.matches && summaries.some(section => {
        const card = section.getBoundingClientRect();
        return button.left < card.right && button.right > card.left
          && button.top < card.bottom && button.bottom > card.top;
      });
      dock.toggleAttribute('data-hide-launcher', overlaps);
    };
    addEventListener('scroll', () => {
      if (!mobile.matches) return;
      dock.setAttribute('data-hide-launcher', '');
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(updateLauncher, 180);
    }, { passive: true });
    addEventListener('resize', updateLauncher);
    addEventListener('load', updateLauncher, { once: true });
    document.fonts.ready.then(updateLauncher);
    if (summaries.length) {
      const observer = new ResizeObserver(updateLauncher);
      summaries.forEach(section => observer.observe(section));
    }
    updateLauncher();
    const player = document.getElementById('mini-player');
    const panel = player.querySelector('[data-spotify-player]');
    const toggle = open => {
      player.hidden = !open;
      playerButton.setAttribute('aria-expanded', String(open));
      playerButton.setAttribute('aria-label', open ? '收起音乐播放条' : '展开音乐播放条');
      if (open) play(panel, '6T6g0jNwBR1YLNfCO5miEo', 'Axtrivc 的歌单', '152');
      else panel.replaceChildren();
    };
    playerButton.addEventListener('click', () => toggle(player.hidden));
    player.querySelector('[data-close-player]').addEventListener('click', () => {
      toggle(false);
      playerButton.focus();
    });
  }

  document.querySelectorAll('[data-spotify]').forEach(button => {
    button.addEventListener('click', () => {
      const container = button.closest('article').querySelector('[data-spotify-player]');
      const open = button.getAttribute('aria-expanded') !== 'true';
      document.querySelectorAll('.music-cards [data-spotify-player]').forEach(place => place.replaceChildren());
      document.querySelectorAll('[data-spotify]').forEach(control => control.setAttribute('aria-expanded', 'false'));
      if (open) {
        button.setAttribute('aria-expanded', 'true');
        play(container, button.dataset.spotify, button.dataset.title, '352', button.dataset.spotifyType);
      }
    });
  });
})();
