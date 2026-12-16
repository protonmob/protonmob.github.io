(() => {
  'use strict';
  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 1001px)');
  const story = document.querySelector('.story');
  const stage = document.querySelector('.story-stage');
  const videos = [...document.querySelectorAll('video')];
  const motionButtons = [...document.querySelectorAll('.motion-toggle')];
  const inView = new Set();
  let manuallyPaused = false;
  let scheduled = false;
  const clamp = value => Math.max(0, Math.min(1, value));
  const segment = (p, start, end) => clamp((p - start) / (end - start));
  const ease = value => 1 - Math.pow(1 - value, 3);

  function updateStory() {
    scheduled = false;
    if (!desktop.matches || reduceMotion.matches) return;
    const box = story.getBoundingClientRect();
    const progress = clamp(-box.top / (box.height - innerHeight));
    const intro = segment(progress, .03, .24);
    const gathering = ease(segment(progress, .12, .78));
    stage.style.setProperty('--intro-opacity', 1 - intro);
    stage.style.setProperty('--intro-shift', intro * 65);
    stage.style.setProperty('--intro-visibility', intro > .98 ? 'hidden' : 'visible');
    document.querySelector('.opening').inert = intro > .98;
    stage.style.setProperty('--gather-opacity', segment(progress, .2, .38));
    stage.style.setProperty('--heading-shift', (1 - segment(progress, .2, .38)) * 30);
    stage.style.setProperty('--core-x', -22 * gathering);
    stage.style.setProperty('--core-y', 14 * gathering);
    [['store', .16, .5, 350], ['compare', .28, .63, 400], ['post', .38, .74, 300], ['switch', .46, .84, 500]].forEach(([name, start, end, distance]) => {
      const p = ease(segment(progress, start, end));
      stage.style.setProperty(`--${name}-opacity`, p);
      stage.style.setProperty(`--${name}-shift`, (1 - p) * distance);
    });
    stage.classList.toggle('has-gathered', progress > .25);
    syncVideos();
  }

  function requestStoryUpdate() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(updateStory);
    }
  }

  function syncVideos() {
    for (const video of videos) {
      const piece = video.closest('.scene-piece');
      const visible = inView.has(video) && (!piece || parseFloat(getComputedStyle(piece).opacity) > .25);
      const shouldPlay = visible && !document.hidden && !reduceMotion.matches && !manuallyPaused;
      if (shouldPlay && video.paused) video.play().catch(() => {});
      else if (!shouldPlay && !video.paused) video.pause();
    }
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= .15) inView.add(entry.target);
        else inView.delete(entry.target);
      }
      syncVideos();
    }, { threshold: [0, .15, .5] });
    videos.forEach(video => { video.muted = true; observer.observe(video); });
  }

  function configureMotion() {
    const useScroll = desktop.matches && !reduceMotion.matches;
    root.classList.toggle('scroll-story', useScroll);
    if (!useScroll) {
      stage.removeAttribute('style');
      document.querySelector('.opening').inert = false;
    }
    motionButtons.forEach(button => { button.hidden = reduceMotion.matches; });
    updateStory();
    syncVideos();
  }

  motionButtons.forEach(button => button.addEventListener('click', () => {
    manuallyPaused = !manuallyPaused;
    motionButtons.forEach(control => { control.textContent = manuallyPaused ? 'Play videos' : 'Pause videos'; });
    syncVideos();
  }));
  document.addEventListener('visibilitychange', syncVideos);
  window.addEventListener('scroll', requestStoryUpdate, { passive: true });
  window.addEventListener('resize', requestStoryUpdate, { passive: true });
  desktop.addEventListener('change', configureMotion);
  reduceMotion.addEventListener('change', configureMotion);
  configureMotion();

  const carousel = document.querySelector('.carousel');
  const slides = [...carousel.querySelectorAll('figure')];
  const previous = document.querySelector('.previous');
  const next = document.querySelector('.next');
  const status = document.querySelector('.slide-status');
  let currentSlide = 0;
  function updateCarousel() {
    const style = getComputedStyle(carousel);
    const start = carousel.getBoundingClientRect().left + parseFloat(style.paddingLeft);
    currentSlide = slides.reduce((nearest, slide, i) => Math.abs(slide.getBoundingClientRect().left - start) < Math.abs(slides[nearest].getBoundingClientRect().left - start) ? i : nearest, 0);
    const atEnd = carousel.scrollLeft >= carousel.scrollWidth - carousel.clientWidth - 3;
    previous.disabled = carousel.scrollLeft <= 3;
    next.disabled = atEnd;
    status.textContent = `${atEnd ? slides.length : currentSlide + 1} / ${slides.length}`;
  }
  function moveCarousel(direction) {
    const target = slides[Math.max(0, Math.min(slides.length - 1, currentSlide + direction))];
    const left = target.offsetLeft - carousel.offsetLeft - parseFloat(getComputedStyle(carousel).paddingLeft);
    carousel.scrollTo({ left, behavior: reduceMotion.matches ? 'instant' : 'smooth' });
  }
  previous.addEventListener('click', () => moveCarousel(-1));
  next.addEventListener('click', () => moveCarousel(1));
  carousel.addEventListener('scroll', updateCarousel, { passive: true });
  carousel.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      moveCarousel(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  document.querySelector('.carousel-controls').hidden = false;
  window.addEventListener('resize', updateCarousel, { passive: true });
  updateCarousel();
})();
