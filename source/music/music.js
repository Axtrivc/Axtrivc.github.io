/* 音乐页：点封面在页面上方的固定播放区载入 Spotify，同一时间只保留一个 iframe。
   工作流 D 维护，由 magazine.js 的音乐卡段整体剪切而来。播放区高度固定，载入时版面不跳动。
   无脚本时每个封面都是 Spotify 外链。 */
(() => {
  const section = document.querySelector('[data-music]');
  if (!section) return;
  const stage = section.querySelector('[data-music-stage]');
  const head = section.querySelector('[data-music-head]');
  const label = section.querySelector('[data-music-label]');
  const cover = section.querySelector('[data-music-cover]');
  const player = section.querySelector('[data-music-player]');
  const close = section.querySelector('[data-music-close]');
  const compact = matchMedia('(max-width: 767px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const controls = [...document.querySelectorAll('[data-spotify]')];
  const tiles = controls.filter(control => control.closest('.music-item'));
  const leadCover = cover.getAttribute('src');
  let current = '';

  tiles.forEach(tile => {
    tile.setAttribute('role', 'button');
    tile.setAttribute('aria-pressed', 'false');
    tile.setAttribute('aria-label', '播放' + tile.dataset.title);
  });

  // 与 magazine.js 的迷你播放条各存一份，互不共享。
  function play(container, id, title, height, type = 'playlist') {
    if (!/^[A-Za-z0-9]{22}$/.test(id)) return false;
    const frame = document.createElement('iframe');
    frame.src = 'https://open.spotify.com/embed/' + (type === 'track' ? 'track' : 'playlist') + '/' + id;
    frame.title = title + ' · Spotify 播放器';
    frame.height = height;
    frame.loading = 'eager';
    frame.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    frame.referrerPolicy = 'no-referrer';
    container.replaceChildren(frame);
    return true;
  }

  function swapCover(src) {
    if (cover.getAttribute('src') === src) return;
    if (reduced.matches) {
      cover.src = src;
      return;
    }
    cover.classList.add('is-swapping');
    setTimeout(() => {
      cover.src = src;
      cover.decode?.().catch(() => {}).finally(() => cover.classList.remove('is-swapping'));
    }, 160);
  }

  function stop() {
    current = '';
    player.replaceChildren();
    stage.removeAttribute('data-playing');
    head.removeAttribute('data-playing');
    label.textContent = '推荐';
    tiles.forEach(tile => tile.setAttribute('aria-pressed', 'false'));
    swapCover(leadCover);
  }

  function start(control) {
    const { spotify: id, spotifyType: type, title } = control.dataset;
    if (!play(player, id, title, compact.matches ? '152' : '352', type)) return;
    current = id;
    stage.setAttribute('data-playing', '');
    head.setAttribute('data-playing', '');
    label.textContent = '正在播放 · ' + title;
    tiles.forEach(tile => tile.setAttribute('aria-pressed', String(tile.dataset.spotify === id)));
    swapCover(control.dataset.cover);
    const top = head.getBoundingClientRect().top;
    if (top < 0 || top > innerHeight * .6) {
      head.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
    }
  }

  controls.forEach(control => control.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
    event.preventDefault();
    if (current === control.dataset.spotify) stop();
    else start(control);
  }));
  tiles.forEach(tile => tile.addEventListener('keydown', event => {
    if (event.key !== ' ') return;
    event.preventDefault();
    tile.click();
  }));
  close.addEventListener('click', () => {
    const playing = tiles.find(tile => tile.getAttribute('aria-pressed') === 'true');
    stop();
    (playing || section.querySelector('.music-stage-info [data-spotify]')).focus({ preventScroll: true });
  });
  compact.addEventListener('change', () => {
    const frame = player.querySelector('iframe');
    if (frame) frame.height = compact.matches ? '152' : '352';
  });
})();
