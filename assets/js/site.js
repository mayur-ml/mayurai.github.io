/* mayurai.com: page behaviour. No libraries. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

  /* Navigation: mark the section being read. The bar itself is in pill-nav.js. ---- */
  const sections = $$('main > section');

  let current = null, queued = false;
  const locate = () => {
    queued = false;
    const line = innerHeight * 0.35;
    let now = sections[0];
    for (const s of sections) if (s.getBoundingClientRect().top <= line) now = s;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) now = sections[sections.length - 1];
    if (now === current) return;
    current = now;
    window.pillNav?.setActive('#' + now.id);
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(locate); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  locate();

  /* Home: drag between the edge map and the photograph ---------------------- */
  const valley = $('#valley'), divider = $('#divider');
  let split = innerWidth <= 760 ? 47 : 58;
  const setSplit = (v) => {
    split = Math.min(100, Math.max(0, v));
    valley.style.animation = 'none';
    valley.style.setProperty('--split', split + '%');
    divider.setAttribute('aria-valuenow', Math.round(split));
    divider.setAttribute('aria-valuetext', Math.round(split) + ' percent edge map');
  };
  divider.setAttribute('aria-valuenow', split);
  divider.setAttribute('aria-valuetext', split + ' percent edge map');
  valley.addEventListener('pointerdown', (e) => {
    if (e.button || (e.pointerType !== 'mouse' && !e.target.closest('.divider'))) return;
    e.preventDefault();
    divider.focus({ preventScroll: true });
    const r = valley.getBoundingClientRect();
    const move = (ev) => setSplit((ev.clientX - r.left) / r.width * 100);
    move(e);
    valley.setPointerCapture(e.pointerId);
    valley.addEventListener('pointermove', move);
    const end = () => valley.removeEventListener('pointermove', move);
    valley.addEventListener('pointerup', end, { once: true });
    valley.addEventListener('pointercancel', end, { once: true });
  });
  divider.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -4, ArrowDown: -4, ArrowRight: 4, ArrowUp: 4, PageDown: -20, PageUp: 20 }[e.key];
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? 100 : step && split + step;
    if (to === undefined) return;
    e.preventDefault();
    setSplit(to);
  });

  /* Pictures that draw in once, the first time they are seen ----------------- */
  const seen = new IntersectionObserver((items) => items.forEach((i) => {
    if (i.isIntersecting) { i.target.classList.add('is-seen'); seen.unobserve(i.target); }
  }), { threshold: 0.15 });
  $$('.wipe').forEach((n) => seen.observe(n));

  /* Experience ---------------------------------------------------------------- */
  const strata = $('#strata'), blocks = $$('.stratum', strata);
  const today = new Date();
  const month = (ym) => { if (ym === 'now') return today.getFullYear() * 12 + today.getMonth(); const [y, m] = ym.split('-'); return y * 12 + (m - 1); };
  blocks.forEach((b) => b.style.setProperty('--months', Math.max(1, month(b.dataset.to) - month(b.dataset.from))));

  const openRole = (b) => blocks.forEach((x) => {
    x.setAttribute('aria-expanded', x === b);
    document.getElementById(x.getAttribute('aria-controls')).classList.toggle('is-open', x === b);
  });
  blocks.forEach((b) => b.addEventListener('click', () => {
    const before = b.getBoundingClientRect().top;
    openRole(b);
    // On a phone, closing the panel above would otherwise move the tapped block.
    scrollBy({ top: b.getBoundingClientRect().top - before, behavior: 'instant' });
  }));
  strata.addEventListener('keydown', (e) => {
    const i = blocks.indexOf(e.target), d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (i < 0 || !d || !blocks[i + d]) return;
    e.preventDefault();
    blocks[i + d].focus();
    blocks[i + d].click();
  });
  openRole(blocks[0]);

  // Year marks: January of each year, placed inside the block that contains it.
  const drawYears = () => {
    $$('.year-tick', strata).forEach((n) => n.remove());
    if (matchMedia('(max-width: 900px)').matches) return;
    const top = strata.getBoundingClientRect().top;
    for (let y = today.getFullYear(); y > 2022; y--) {
      const b = blocks.find((x) => month(x.dataset.from) <= y * 12 && month(x.dataset.to) >= y * 12);
      if (!b) continue;
      const r = b.getBoundingClientRect(), a = month(b.dataset.from), z = Math.max(a + 1, month(b.dataset.to));
      const tick = el('li', { className: 'year-tick', textContent: y });
      tick.setAttribute('aria-hidden', 'true');
      tick.style.cssText = `display:block;top:${r.top - top + r.height * (z - y * 12) / (z - a)}px`;
      strata.append(tick);
    }
  };
  drawYears();
  addEventListener('resize', drawYears);

  /* Expertise: show where a skill was used -------------------------------------- */
  const label = (id) => {
    const n = document.getElementById(id);
    return n.dataset.name || $('.stratum-org', n).textContent;
  };
  // Opens whatever is hiding the target before the browser scrolls to it.
  const reveal = (id) => {
    const n = document.getElementById(id);
    if (!n) return;
    if (n.matches('.stratum')) openRole(n);
    if (n.matches('details')) n.open = true;
    if (n.hidden) filter('all');
  };
  $$('.skill-row').forEach((row) => {
    const used = el('div', { className: 'used' });
    used.setAttribute('role', 'status');
    row.append(used);
    const buttons = $$('li[data-used]', row).map((li) => {
      const b = el('button', { type: 'button', textContent: li.textContent });
      b.setAttribute('aria-expanded', 'false');
      li.replaceChildren(b);
      b.addEventListener('click', () => {
        const open = b.getAttribute('aria-expanded') === 'false';
        buttons.forEach((x) => x.setAttribute('aria-expanded', open && x === b));
        used.replaceChildren();
        if (!open) return;
        const list = el('ul');
        li.dataset.used.split(' ').forEach((id) => {
          const a = el('a', { href: '#' + id, textContent: label(id) });
          a.addEventListener('click', () => reveal(id));
          list.append(el('li', {}, a));
        });
        used.append(`${b.textContent} in:`, list);
      });
      return b;
    });
  });

  /* Projects ---------------------------------------------------------------------- */
  const filters = $$('#filters button'), works = $$('#works > *');
  function filter(kind) {
    filters.forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === kind));
    works.forEach((w) => { w.hidden = kind !== 'all' && w.dataset.kind !== kind; });
  }
  filters.forEach((b) => b.addEventListener('click', () => filter(b.dataset.filter)));

  // The working figures load once the page itself is ready, before anyone scrolls
  // that far, so the page never changes height in the middle of a jump.
  const loadFigures = () => document.head.append(el('script', { src: 'assets/js/figures.js' }));
  if (document.readyState === 'complete') loadFigures();
  else addEventListener('load', loadFigures, { once: true });

  /* Photography --------------------------------------------------------------------- */
  const DIR = 'assets/imgs/photography/';
  const photos = (window.PHOTOGRAPHY || []).filter((p) => p.src);
  const path = (p, w) => DIR + encodeURI(w ? p.src.replace(/\.[^.]+$/, `-${w}.webp`) : p.src);
  const picture = (p, sizes, lazy) => {
    const img = el('img', { alt: p.alt || p.title || '', decoding: 'async' });
    if (lazy) img.loading = 'lazy';
    if (p.widths && p.widths.length) {
      img.sizes = sizes;
      img.srcset = p.widths.map((w) => `${path(p, w)} ${w}w`).join(', ');
      img.src = path(p, p.widths[Math.min(1, p.widths.length - 1)]);
    } else img.src = path(p);
    return img;
  };
  const details = (p) => [p.caption, p.location, p.date].filter(Boolean);

  const list = el('ul', { className: 'plates' });
  photos.forEach((p, i) => {
    const frame = el('span', { className: 'plate-frame' }, picture(p, '(max-width: 760px) 100vw, 66vw', true));
    const b = el('button', { type: 'button', className: 'plate' }, frame);
    b.setAttribute('aria-label', `View full screen: ${p.title || p.alt || 'photograph ' + (i + 1)}`);
    if (p.title || details(p).length) {
      const note = el('span', { className: 'plate-note' });
      if (p.title) note.append(p.title);
      details(p).forEach((d) => note.append(el('span', { textContent: d })));
      b.append(note);
    }
    b.addEventListener('click', () => show(i, b));
    list.append(el('li', { className: 'shape-' + (p.shape || 'wide') }, b));
  });
  list.id = 'plates';
  $('#plates').replaceWith(list);

  /* The carousel. It needs WebGL 2; without it, the grid of plates above stays. */
  const CAROUSEL = {
    preset: 'liquid',
    intro: 'deal',
    cardHeight: 0.6,
    gap: 12,
    squeeze: 0.2,
    focusOnClick: true,
    fit: 'natural', // each photo keeps its own shape; 'landscape' crops them all to 4:3
    radius: 0,
    lensWidth: 0.53,
    lensHeight: 1.18,
    tilt: 62,
    roundness: 0.67,
    bend: 0.34,
    reach: 0.38,
    curl: 'twist',
    dispersion: 0.45,
    liquid: 0.59,
    followCursor: true,
    autoplay: true,
    interval: 4,
    // true would make the mouse wheel turn the carousel instead of scrolling the
    // page, which traps visitors here. Sideways scrolling works either way.
    captureWheel: false,
  };
  const reel = $('#reel'), reelBar = $('#reel-bar');
  const buildReel = async () => {
    let on = 0, playing = CAROUSEL.autoplay && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const title = $('#reel-title'), live = $('#reel-live'), play = $('#reel-play');
    const name = (i) => [photos[i].title, ...details(photos[i])].filter(Boolean).join(', ');
    const items = photos.map((p) => ({ src: path(p, p.widths && p.widths[innerWidth > 760 ? Math.min(1, p.widths.length - 1) : 0]) }));
    reel.hidden = reelBar.hidden = false;
    const engine = window.createFlexCarousel(reel, items, { ...CAROUSEL, autoplay: playing }, {
      onChange: (i, byHand) => {
        on = i;
        const n = name(i), count = `${i + 1} of ${photos.length}`;
        const text = n ? `${n} (${count})` : count;
        title.textContent = text;
        if (byHand) live.textContent = n ? text : `${photos[i].alt} (${count})`;
      },
    });
    if (!engine) { reel.hidden = reelBar.hidden = true; return; }
    list.hidden = true;
    const label = () => { play.textContent = playing ? 'Pause' : 'Play'; };
    label();
    play.addEventListener('click', () => { playing = !playing; engine.set({ autoplay: playing }); label(); });
    $('#reel-prev').addEventListener('click', () => engine.move(-1));
    $('#reel-next').addEventListener('click', () => engine.move(1));
    const full = $('#reel-full');
    full.addEventListener('click', () => show(on, full));
  };
  // Opened by double-click, the browser won't let WebGL read local photographs.
  const blocked = location.protocol === 'file:';
  if (photos.length > 1 && !blocked && window.WebGL2RenderingContext) {
    reel.hidden = reelBar.hidden = false; // hold the space so the page doesn't jump
    list.hidden = true;
    const giveUp = () => { reel.hidden = reelBar.hidden = true; list.hidden = false; };
    const soon = new IntersectionObserver((items) => {
      if (!items.some((i) => i.isIntersecting)) return;
      soon.disconnect();
      const s = el('script', { src: 'assets/js/carousel.min.js' });
      s.onload = () => buildReel().then(() => { if (reel.hidden) giveUp(); }, giveUp);
      s.onerror = giveUp;
      document.head.append(s);
    }, { rootMargin: '1200px' });
    soon.observe(reel);
  }

  const box = $('#lightbox'), stage = $('#lightbox-stage'), caption = $('#lightbox-caption');
  let at = 0, opener = null;
  const draw = () => {
    const p = photos[at];
    stage.replaceChildren(picture(p, '100vw'));
    const words = [p.title, ...details(p)].filter(Boolean).join(', '), count = `${at + 1} of ${photos.length}`;
    caption.textContent = words ? `${words} (${count})` : count;
    const next = photos[(at + 1) % photos.length];
    picture(next, '100vw');
  };
  const show = (i, from) => { at = i; opener = from; draw(); box.showModal(); document.documentElement.style.overflow = 'hidden'; };
  const go = (d) => { at = (at + d + photos.length) % photos.length; draw(); };
  $('#lightbox-prev').addEventListener('click', () => go(-1));
  $('#lightbox-next').addEventListener('click', () => go(1));
  $('#lightbox-close').addEventListener('click', () => box.close());
  box.addEventListener('close', () => { document.documentElement.style.overflow = ''; stage.replaceChildren(); opener?.focus(); });
  box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
  let startX = null;
  stage.addEventListener('pointerdown', (e) => { startX = e.isPrimary ? e.clientX : null; });
  stage.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  });
  stage.addEventListener('dragstart', (e) => e.preventDefault());

  /* Contact -------------------------------------------------------------------------- */
  const copy = $('#copy-mail');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('myringole@gmail.com'); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'Select the address to copy it'; }
    setTimeout(() => { copy.textContent = 'Copy'; }, 2500);
  });
  const form = $('#contact-form'), status = $('#form-status'), send = $('button', form);
  // The sling replaces the plain button, which stays in the page (hidden) so that
  // pressing Enter in a field still sends.
  const sling = window.createSling && window.createSling({
    label: 'Send message',
    padColor: '#f5f5f5',
    iconColor: '#18181b',
    accentColor: '#f5f5f5',
    wellColor: '#27272a',
    bandColor: '#52525b',
    size: 54,
    strokeWidth: 3,
    armAt: 96,
    maxPull: 260,
    launchSpeed: 2600,
    recoil: 0.3,
    flight: 120,
    particles: 80,
    spread: 135,
    axis: 'any',
    tapSends: true,
    canSend: () => form.reportValidity(),
    onSend: () => form.requestSubmit(),
  });
  if (sling) {
    const words = el('span', { className: 'send-words' }, el('b', { textContent: 'Send message' }), 'Pull back and let go, or just tap.');
    send.hidden = true;
    send.before(el('div', { className: 'send-row' }, sling.element, words));
  }
  const busy = (v) => { send.disabled = v; sling?.setDisabled(v); };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (send.disabled) return;
    busy(true);
    status.textContent = 'Sending your message.';
    try {
      const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status);
      form.reset();
      status.textContent = 'Message sent.';
    } catch {
      status.textContent = 'The message was not sent. Check your connection and try again, or email myringole@gmail.com.';
    }
    busy(false);
  });

  $('#year').textContent = today.getFullYear();
  if (location.hash.length > 1) reveal(decodeURIComponent(location.hash.slice(1)));
})();
