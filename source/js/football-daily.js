/* 足球日报微交互: 只给 .fd 加类名与比分滚轮, 无脚本或减少动态效果时内容原样显示。 */
(() => {
  const root = document.querySelector('.fd');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!root || reduced.matches || !('IntersectionObserver' in window) || !root.animate) return;

  const sections = [...root.querySelectorAll('[data-fd-reveal]')];
  for (const section of sections) {
    section.querySelectorAll('.fd-comp, .fd-news-grid, .fd-stories, .fd-clubs, .fd-events, .fd-srows').forEach(group => {
      [...group.children].forEach((el, i) => el.style.setProperty('--i', Math.min(i, 10)));
    });
    section.querySelectorAll('.fd-sbar i').forEach((el, i) => el.style.setProperty('--i', Math.floor(i / 2)));
  }

  root.classList.add('fd-motion');
  const fold = innerHeight * 0.92;
  for (const section of sections) {
    if (section.getBoundingClientRect().top > fold) section.classList.add('fd-pending');
  }

  // 比分滚轮: 参照 UI Moments 的 Odometer, 数字条从 0 滚到终值, 宽高不变
  function roll(el, delay) {
    const to = Number(el.dataset.fdTo);
    if (!Number.isInteger(to) || to < 1 || to > 9) return;
    const strip = document.createElement('span');
    strip.className = 'fd-strip';
    strip.setAttribute('aria-hidden', 'true');
    for (let digit = 0; digit <= to; digit++) {
      const cell = document.createElement('span');
      cell.textContent = digit;
      strip.append(cell);
    }
    el.textContent = '';
    el.append(strip);
    el.classList.add('is-rolling');
    const end = `translateY(${-to * 1.04}em)`;
    strip.style.transform = end;
    const motion = strip.animate([{ transform: 'translateY(0)' }, { transform: end }], {
      duration: 700 + to * 120, delay, easing: 'cubic-bezier(.25, 1.25, .45, 1)', fill: 'backwards',
    });
    motion.onfinish = () => {
      el.classList.remove('is-rolling');
      el.textContent = String(to);
    };
  }

  function play(section) {
    if (section.classList.contains('fd-pending')) {
      section.classList.remove('fd-pending');
      section.classList.add('fd-enter');
    }
    requestAnimationFrame(() => requestAnimationFrame(() => section.classList.add('is-drawn')));
    section.querySelectorAll('.fd-num[data-fd-to]').forEach((el, i) => roll(el, 150 + i * 140));
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      play(entry.target);
    }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  sections.forEach(section => observer.observe(section));

  // 播放中切换为减少动态效果: 立即还原完整静态内容
  reduced.addEventListener?.('change', event => {
    if (!event.matches) return;
    observer.disconnect();
    root.classList.remove('fd-motion');
    root.getAnimations?.({ subtree: true }).forEach(animation => animation.finish());
    sections.forEach(section => section.classList.remove('fd-pending'));
  });
})();
