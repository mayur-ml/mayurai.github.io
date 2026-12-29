/* The floating navigation. The PillNav React component (pill items, fill hover,
   pill indicator, split layout, glass), converted to plain JavaScript. The links
   live in index.html; this adds the fill, the menu for narrow screens and the
   entrance. window.pillNav.setActive('#about') marks a section. */
(() => {
  'use strict';
  const root = document.getElementById('pill-nav');
  const bar = root.querySelector('.pill-nav__bar'), list = root.querySelector('.pill-nav__list');
  const slots = [...root.querySelectorAll('.pill-nav__slot')], items = slots.map((s) => s.firstElementChild);
  const logo = root.querySelector('.pill-nav__logo'), mark = root.querySelector('.pill-nav__mark');
  const cv = root.querySelector('.bar-cv'), toggle = root.querySelector('.pill-nav__toggle');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const span = (cls, text = '') => {
    const n = document.createElement('span');
    n.className = cls;
    n.textContent = text;
    n.setAttribute('aria-hidden', 'true');
    return n;
  };

  /* The fill: a circle that rises from the bottom edge while the label rolls over */
  items.forEach((a, i) => {
    a.prepend(span('pill-nav__fill'));
    a.append(span('pill-nav__face-alt', a.textContent));
    const lit = (on) => slots[i].toggleAttribute('data-hover', on);
    slots[i].addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') lit(true); });
    slots[i].addEventListener('pointerleave', () => lit(false));
    a.addEventListener('focus', () => lit(a.matches(':focus-visible')));
    a.addEventListener('blur', () => lit(false));
  });

  /* The menu for narrow screens */
  const panel = document.createElement('nav');
  panel.id = 'menu-panel';
  panel.className = 'pill-nav__panel pill-nav__surface';
  panel.setAttribute('aria-label', 'Main');
  panel.hidden = true;
  const menu = document.createElement('ul');
  const rows = items.map((a) => {
    const li = document.createElement('li'), row = document.createElement('a');
    row.className = 'pill-nav__row';
    row.href = a.getAttribute('href');
    row.textContent = a.querySelector('.pill-nav__face').textContent;
    li.append(row);
    menu.append(li);
    return row;
  });
  panel.append(menu);
  root.append(panel);

  let open = false, running = [];
  const setOpen = (next) => {
    if (next === open) return;
    open = next;
    root.toggleAttribute('data-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    running.forEach((a) => { a.onfinish = null; a.cancel(); });
    running = [];
    panel.hidden = false;
    menu.inert = !open;
    if (still.matches) { panel.hidden = !open; return; }
    const w = panel.offsetWidth, h = panel.offsetHeight, head = toggle.offsetHeight;
    const small = `inset(0px 0px ${Math.max(0, h - head)}px ${Math.max(0, w - head)}px round ${head / 2}px)`, full = 'inset(0px 0px 0px 0px round 24px)';
    if (open) {
      running.push(panel.animate([{ clipPath: small }, { clipPath: full }], { duration: 560, easing: EASE_OUT }));
      rows.forEach((r, i) => running.push(r.animate(
        [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }],
        { duration: 420, delay: 90 + i * 40, easing: EASE_OUT, fill: 'backwards' })));
    } else {
      const morph = panel.animate([{ clipPath: full }, { clipPath: small }], { duration: 380, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' });
      morph.onfinish = () => { panel.hidden = true; running.forEach((a) => a.cancel()); running = []; };
      running.push(morph);
      rows.forEach((r) => running.push(r.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' })));
    }
  };
  toggle.addEventListener('click', () => setOpen(!open));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('pointerdown', (e) => { if (open && !root.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', (e) => { if (open && e.key === 'Escape') { setOpen(false); toggle.focus(); } });
  root.addEventListener('focusout', (e) => { if (open && e.relatedTarget && !root.contains(e.relatedTarget)) setOpen(false); });

  /* Collapse when the pills no longer fit beside the logo and the CV button */
  const fit = () => {
    slots.forEach((s) => {
      const reach = Math.ceil(2 * Math.sqrt((s.offsetWidth / 2) ** 2 + s.offsetHeight ** 2)) + 2;
      s.style.setProperty('--pn-fill', reach + 'px');
    });
    const need = logo.offsetWidth + list.scrollWidth + 8 + cv.offsetWidth + 16;
    const collapsed = need > root.clientWidth;
    root.toggleAttribute('data-collapsed', collapsed);
    if (!collapsed) setOpen(false);
  };
  new ResizeObserver(fit).observe(root);
  fit();
  document.fonts?.ready.then(fit);

  /* Logo spin on hover */
  logo.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch' || still.matches || mark.getAnimations().length) return;
    mark.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.25, 1)' });
  });

  /* Entrance: at load, or once the lanyard intro has been left */
  const enter = () => {
    if (still.matches) return;
    const pop = (n, delay) => n.animate([{ opacity: 0, transform: 'scale(0.6)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'backwards' });
    pop(logo, 0);
    pop(cv, 120);
    if (root.hasAttribute('data-collapsed')) { pop(toggle, 180); return; }
    const w = bar.offsetWidth, h = bar.offsetHeight;
    bar.animate([{ clipPath: `inset(0px ${Math.max(0, w - h)}px 0px 0px round ${h / 2}px)` }, { clipPath: `inset(0px 0px 0px 0px round ${h / 2}px)` }], { duration: 760, delay: 90, easing: EASE_OUT, fill: 'backwards' });
    slots.forEach((s, i) => s.animate([{ opacity: 0, transform: 'translateX(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 200 + i * 50, easing: EASE_OUT, fill: 'backwards' }));
  };
  const page = document.documentElement;
  if (page.classList.contains('intro')) {
    const watch = new MutationObserver(() => {
      if (page.classList.contains('intro') && !page.classList.contains('intro-leaving')) return;
      watch.disconnect();
      enter();
    });
    watch.observe(page, { attributeFilter: ['class'] });
  } else enter();

  window.pillNav = {
    setActive: (href) => [...items, ...rows].forEach((a) => {
      const on = a.getAttribute('href') === href;
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      if (a.parentElement.matches('.pill-nav__slot')) a.parentElement.toggleAttribute('data-on', on);
    }),
  };
})();
