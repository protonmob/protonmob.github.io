'use strict';
(() => {
  const art = document.querySelector('[data-partnership-art]');
  const hero = document.querySelector('.hero');
  if (!art || !hero) return;
  const white = art.querySelector('.ribbon-white');
  const blue = art.querySelector('.ribbon-blue');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let scheduled = false;
  let observing = false;
  let frame = 0;

  function draw() {
    scheduled = false;
    if (reduced.matches) {
      white.removeAttribute('transform');
      blue.removeAttribute('transform');
      return;
    }
    const rect = hero.getBoundingClientRect();
    const distance = Math.min(360, rect.height * .45);
    const progress = Math.min(1, Math.max(0, -rect.top / distance));
    const gap = 1 - progress;
    white.setAttribute('transform', `translate(${-42 * gap} ${-73 * gap})`);
    blue.setAttribute('transform', `translate(${42 * gap} ${73 * gap})`);
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    frame = requestAnimationFrame(draw);
  }
  function preference() {
    if (reduced.matches) {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observing = false;
      cancelAnimationFrame(frame);
      scheduled = false;
      draw();
    } else if (!observing) {
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      observing = true;
      draw();
    }
  }
  reduced.addEventListener('change', preference);
  preference();
})();
