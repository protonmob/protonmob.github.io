(() => {
  const videos = [...document.querySelectorAll('video')];
  const motionButton = document.querySelector('.motion-toggle');
  const motionLabel = document.querySelector('.motion-label');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const inView = new Set();
  let paused = false;

  const updateVideos = () => {
    const shouldPause = paused || reducedMotion.matches || document.hidden;
    videos.forEach(video => {
      if (shouldPause || !inView.has(video)) {
        video.pause();
      } else if (video.paused) {
        const attempt = video.play();
        if (attempt) attempt.catch(() => { /* The poster remains visible if playback is unavailable. */ });
      }
    });
    motionButton.setAttribute('aria-pressed', String(paused || reducedMotion.matches));
    motionLabel.textContent = reducedMotion.matches ? 'Motion reduced' : paused ? 'Play motion' : 'Pause motion';
    motionButton.disabled = reducedMotion.matches;
  };

  if ('IntersectionObserver' in window) {
    motionButton.hidden = false;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio >= .15) inView.add(entry.target);
        else inView.delete(entry.target);
      });
      updateVideos();
    }, { threshold: [0, .15] });
    videos.forEach(video => {
      video.muted = true;
      observer.observe(video);
    });
    motionButton.addEventListener('click', () => {
      paused = !paused;
      updateVideos();
    });
    reducedMotion.addEventListener('change', updateVideos);
    document.addEventListener('visibilitychange', updateVideos);
    updateVideos();
  }

  const board = document.querySelector('.carousel-board');
  const spreadButton = document.querySelector('.spread-button');
  const spreadLabel = document.querySelector('.spread-label');
  const pages = document.querySelector('.post-pages');
  const hint = document.querySelector('.post-hint');
  let expanded = false;

  const updateBoard = () => {
    board.classList.toggle('is-stacked', !expanded);
    spreadButton.setAttribute('aria-expanded', String(expanded));
    spreadLabel.textContent = expanded ? 'Stack the post' : 'Spread the post';
    hint.textContent = expanded ? 'Scroll through the post →' : 'One app. A whole story.';
    pages.setAttribute('aria-label', expanded ? 'TriNav’s posted carousel, all five slides. Scroll horizontally to see every slide.' : 'TriNav’s posted carousel, stacked. Use Spread the post to view all five slides.');
    // Only the exposed first slide is available to assistive technology while stacked.
    pages.querySelectorAll('.post-page').forEach((page, index) => {
      if (!expanded && index > 0) page.setAttribute('aria-hidden', 'true');
      else page.removeAttribute('aria-hidden');
    });
  };

  spreadButton.hidden = false;
  spreadButton.addEventListener('click', () => {
    expanded = !expanded;
    pages.scrollLeft = 0;
    updateBoard();
  });
  updateBoard();
})();
