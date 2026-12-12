(() => {
  const hero = document.getElementById('hero');
  const title = hero.querySelector('[data-phrases]');
  const [top, bottom] = title.children;
  const { opening, more } = JSON.parse(title.dataset.phrases);
  const phrases = [...opening, ...more];
  const button = hero.querySelector('.hero-motion');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const TYPE = 150, ERASE = 70, HOLD = 2600, GAP = 450;

  function shuffle(lines) {
    for (let i = lines.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [lines[i], lines[j]] = [lines[j], lines[i]];
    }
    return lines;
  }

  // Only the first draw is limited to the glyphs shipped with the first paint.
  let current = opening[Math.floor(Math.random() * opening.length)];
  let deck = shuffle(phrases.filter(line => line !== current));
  function advance() {
    if (!deck.length) {
      deck = shuffle(phrases.slice());
      if (deck.at(-1) === current) deck.unshift(deck.pop());
    }
    current = deck.pop();
  }

  let count = 0, erasing = false;
  let reduced = motion.matches, visible = !('IntersectionObserver' in window), active = true;
  let timer = null, due = 0, remaining = 0;
  function schedule(delay) {
    due = performance.now() + delay;
    timer = setTimeout(tick, delay);
  }
  function tick() {
    const [a, b] = current.split('|');
    count += erasing ? -1 : 1;
    const second = count > a.length;
    top.textContent = a.slice(0, count);
    bottom.textContent = b.slice(0, Math.max(0, count - a.length));
    const full = count === a.length + b.length;
    (second ? top : bottom).removeAttribute('data-caret');
    (second ? bottom : top).dataset.caret = full ? 'hold' : 'type';

    let delay = erasing ? ERASE : (count === a.length ? 320 : TYPE);
    if (full) {
      erasing = true;
      delay = HOLD;
    } else if (!count) {
      advance();
      erasing = false;
      delay = GAP;
    }
    schedule(delay);
  }

  function sync() {
    const playing = !reduced && active && visible && !document.hidden && !button.hasAttribute('data-paused');
    title.toggleAttribute('data-playing', playing);
    if (playing && timer === null) schedule(remaining);
    if (!playing && timer !== null) {
      clearTimeout(timer);
      timer = null;
      remaining = Math.max(0, due - performance.now());
    }
  }

  motion.addEventListener('change', event => {
    reduced = event.matches;
    sync();
    if (reduced) {
      [top.textContent, bottom.textContent] = current.split('|');
      count = top.textContent.length + bottom.textContent.length;
      erasing = true;
      remaining = HOLD;
    }
  });
  hero.addEventListener('heropausechange', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { active = false; sync(); });
  window.addEventListener('pageshow', () => { active = true; sync(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries.at(-1).isIntersecting;
      sync();
    }).observe(hero);
  }
  sync();
})();
