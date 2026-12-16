'use strict';
// The home page is a static Framer export whose React code redraws it, so the
// link to /publishing/ is added here after it has drawn (and again if it
// redraws, e.g. when the phone menu opens) instead of in the exported markup.
(() => {
  const HREF = '/publishing/';

  function addMenuLink() {
    for (const faq of document.querySelectorAll('#main a[href$="#faq"]')) {
      const item = faq.closest('[data-framer-component-type="RichTextContainer"]');
      const menu = item && item.parentElement;
      if (!menu || menu.querySelector(`a[href="${HREF}"]`)) continue;
      if (!/About Us/.test(menu.textContent.replace(/\s+/g, ' '))) continue;
      const copy = item.cloneNode(true);
      const link = copy.querySelector('a');
      link.href = HREF;
      link.textContent = 'Publishing';
      menu.prepend(copy);
    }
  }

  function addBand() {
    if (document.getElementById('publishing-band')) return;
    const app = [...document.querySelectorAll('#main section')].find(s => /Word Widget/.test(s.textContent));
    const title = app && app.previousElementSibling;
    if (!title) return;
    const band = document.createElement('section');
    band.id = 'publishing-band';
    band.innerHTML = `<h2>App Publishing</h2>
      <p>Already have an app? We also work with independent developers as their publishing partner, from the store page to advertising and social content.</p>
      <a href="${HREF}">See how publishing works</a>`;
    title.before(band);
  }

  const style = document.createElement('style');
  style.textContent = `
    #publishing-band{box-sizing:border-box;width:100%;max-width:720px;margin:0 auto;padding:0 24px;text-align:center;color:#fff;font-family:Montserrat,"Montserrat Placeholder",sans-serif}
    #publishing-band h2{margin:0 0 18px;font-size:clamp(35px,4vw,54px);line-height:1.2;letter-spacing:-1px;font-weight:700}
    #publishing-band p{margin:0 0 30px;font-size:17px;line-height:1.5;color:rgba(255,255,255,.82)}
    #publishing-band a{display:inline-block;padding:15px 27px;border:1px solid rgba(255,255,255,.28);border-radius:40px;color:#fff;font-size:16px;text-decoration:none}
    #publishing-band a:hover,#publishing-band a:focus-visible{border-color:#fff}`;
  document.head.append(style);

  let queued = false;
  const run = () => { queued = false; addMenuLink(); addBand(); };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  // React takes over the exported markup after load; adding nodes before that would make it redraw the page.
  addEventListener('load', () => setTimeout(() => {
    run();
    new MutationObserver(queue).observe(document.getElementById('main'), { childList: true, subtree: true });
  }, 600));
})();
