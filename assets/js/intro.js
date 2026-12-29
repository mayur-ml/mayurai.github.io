/* The opening screen: a card on a lanyard, then the site.
   Shown once per browser tab session. A link to a section (mayurai.com/#projects)
   goes straight there. Add ?intro to the address to force it. */
(() => {
  'use strict';
  const root = document.documentElement;
  const intro = document.getElementById('intro');
  const behind = document.querySelectorAll('.skip, .bar, #main, .foot');
  const stage = document.getElementById('intro-card');
  const DIR = 'assets/imgs/intro/';
  let destroy = null, open = false, script = null;

  // Everything about the card can be changed here.
  const CARD = {
    frontImage: DIR + 'card-front.png',
    backImage: DIR + 'card-back.webp',
    strapImage: DIR + 'band.webp',
    imageFit: 'cover',
    cardColor: '#ffffff',
    orientation: 'portrait',
    finish: 'metallic',
    cornerRadius: 1,
    strapColor: '#111111',
    strapWidth: 0.65,
    metal: 'gold',
    gravity: 1.95,
    damping: 0.5,
    elasticity: 0.2,
    breeze: 1,
    interactive: true,
    intro: true,
    // Fits the card to the screen: centred on phones, smaller on narrow tablets.
    forWidth: (w, h) => w > 760
      ? { anchor: 'right', size: Math.min(0.66, Math.max(0.4, 0.42 * w / h)), strapLength: 0.3 }
      : { anchor: 'center', size: 0.64, strapLength: 0.3 },
  };

  const plain = () => {
    if (!stage.firstChild) stage.append(Object.assign(new Image(), { src: CARD.frontImage, alt: '', className: 'intro-plain' }));
  };
  const hang = () => {
    if (!open || destroy) return;
    destroy = window.createLanyard(stage, CARD);
    if (!destroy) plain();
  };
  const show = () => {
    open = true;
    root.classList.add('intro');
    root.classList.remove('intro-leaving');
    behind.forEach((n) => { n.inert = true; });
    // Opened by double-click, the browser won't let WebGL read local images.
    if (location.protocol === 'file:') return plain();
    if (window.createLanyard) return hang();
    if (script) return;
    script = document.createElement('script');
    script.src = 'assets/js/lanyard.min.js';
    script.onload = hang;
    script.onerror = plain;
    document.head.append(script);
  };
  const leave = () => {
    if (!open) return;
    open = false;
    try { sessionStorage.setItem('intro-seen', '1'); } catch { /* private mode: it just shows again */ }
    behind.forEach((n) => { n.inert = false; });
    scrollTo({ top: 0, behavior: 'instant' });
    root.classList.add('intro-leaving');
    const done = () => {
      if (open) return;
      root.classList.remove('intro', 'intro-leaving');
      destroy?.();
      destroy = null;
      stage.replaceChildren();
    };
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(done, still ? 0 : 900);
    document.querySelector('.bar-name').focus({ preventScroll: true, focusVisible: false });
  };

  intro.querySelectorAll('[data-enter]').forEach((b) => b.addEventListener('click', leave));
  addEventListener('keydown', (e) => { if (open && e.key === 'Escape') leave(); });
  // Scrolling down, or swiping up anywhere but on the card, also enters.
  intro.addEventListener('wheel', (e) => { if (e.deltaY > 24) leave(); }, { passive: true });
  let y = null;
  intro.addEventListener('touchstart', (e) => { y = e.defaultPrevented ? null : e.touches[0].clientY; }, { passive: true });
  intro.addEventListener('touchend', (e) => { if (y !== null && y - e.changedTouches[0].clientY > 60) leave(); y = null; }, { passive: true });
  document.getElementById('replay-intro').addEventListener('click', () => { show(); intro.querySelector('[data-enter]').focus({ preventScroll: true, focusVisible: false }); });

  if (root.classList.contains('intro')) show();
})();
