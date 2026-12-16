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
      <p>The best app nobody knows is still an app nobody knows. If you’ve built a good one, we’ll help people find it.</p>
      <a href="${HREF}">See how publishing works</a>`;
    title.before(band);
  }

  // The export's contact page was an unedited template, and its in-page links
  // point at ids that do not exist: send both where they should go.
  const heading = text => [...document.querySelectorAll('#main h1, #main h2')].find(h => h.offsetParent && h.textContent.trim() === text);
  const target = href => (/contact$/.test(href) ? '/contact/' : /#:uTrHOqYco$|#aboutus$/.test(href) ? heading('What We Do') : /#reference$/.test(href) ? heading('References') : null);
  window.addEventListener('click', event => {
    const link = event.target.closest && event.target.closest('#main a[href]');
    const to = link && target(link.getAttribute('href'));
    if (!to) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (typeof to === 'string') { location.href = to; return; }
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: to.getBoundingClientRect().top + scrollY - 110, behavior: calm ? 'auto' : 'smooth' });
  }, true);

  function addFooterLinks() {
    if (document.getElementById('home-legal')) return;
    const links = document.createElement('nav');
    links.id = 'home-legal';
    links.setAttribute('aria-label', 'Legal');
    links.innerHTML = '<a href="/publishing/#studio">ProtonMob Studio</a><a href="/privacy/">Privacy Policy</a><a href="/terms/">Terms of Service</a>';
    document.getElementById('main').after(links);
  }

  const style = document.createElement('style');
  style.textContent = `
    #publishing-band{box-sizing:border-box;width:100%;max-width:720px;margin:0 auto;padding:0 24px;text-align:center;color:#fff;font-family:Montserrat,"Montserrat Placeholder",sans-serif}
    #publishing-band h2{margin:0 0 18px;font-size:clamp(35px,4vw,54px);line-height:1.2;letter-spacing:-1px;font-weight:700}
    #publishing-band p{margin:0 0 30px;font-size:17px;line-height:1.5;color:rgba(255,255,255,.82)}
    #publishing-band a{display:inline-block;padding:15px 27px;border:1px solid rgba(255,255,255,.28);border-radius:40px;color:#fff;font-size:16px;text-decoration:none}
    #home-legal{display:flex;flex-wrap:wrap;justify-content:center;gap:12px 30px;padding:26px 20px 40px;background:#020710;font:15px Montserrat,sans-serif}
    #home-legal a{color:#c9ccd2;text-decoration:none}
    #home-legal a:hover,#home-legal a:focus-visible{color:#fff;text-decoration:underline;text-underline-offset:4px}
    @media(max-width:809px){#main .framer-50vwba,#main .framer-50vwba p{width:auto!important;max-width:calc(100vw - 48px)!important;white-space:normal!important}}
    #publishing-band a:hover,#publishing-band a:focus-visible{border-color:#fff}`;
  document.head.append(style);

  let queued = false;
  const run = () => { queued = false; addMenuLink(); addBand(); addFooterLinks(); };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  // React takes over the exported markup after load; adding nodes before that would make it redraw the page.
  addEventListener('load', () => setTimeout(() => {
    run();
    new MutationObserver(queue).observe(document.getElementById('main'), { childList: true, subtree: true });
  }, 600));
})();
