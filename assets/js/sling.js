/* The send button. Pull it back and let go, or tap it. The SlingButton React
   component, converted to plain JavaScript: same geometry, limits and particles.
   createSling(settings) returns { element, setDisabled }.
     canSend()  asked just before launch; return false to stop it
     onSend()   runs when it launches */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const GAP = 4, FINGER_MAX = 3000, HAND_MAX = 6000, CANCEL = 0.5, POWER_CAP = 1.5, DOT_MS = 300;
  const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const rubberband = (o, dim, c = 0.55) => (o * dim * c) / (dim + c * Math.abs(o));

  window.createSling = (options) => {
    const o = {
      padColor: '#f5f5f5', iconColor: '#18181b', accentColor: '#f5f5f5', wellColor: '#27272a', bandColor: '#52525b',
      size: 56, strokeWidth: 3, armAt: 48, maxPull: 160, launchSpeed: 2600, recoil: 0.2, flight: 120,
      particles: 14, spread: 60, axis: 'any', tapSends: true, label: 'Send', canSend: () => true, onSend: () => {},
      ...options,
    };
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const { size, strokeWidth } = o;
    const R = o.maxPull, ARM = Math.min(o.armAt, 0.8 * R);
    const wellR = size / 2 + GAP + strokeWidth, padR = size / 2 - strokeWidth / 2, H = wellR + strokeWidth + 2;

    /* Elements */
    const root = document.createElement('span');
    root.className = 'sling-button';
    const vars = { size: size + 'px', svg: 2 * H + 'px', pad: o.padColor, icon: o.iconColor, accent: o.accentColor, well: o.wellColor, band: o.bandColor, stroke: strokeWidth + 'px', dot: Math.max(6, Math.round(size / 7)) + 'px' };
    for (const k in vars) root.style.setProperty('--sl-' + k, vars[k]);
    const guideDots = [1, 0.72, 0.46, 0.24].map((a, i) => `<circle cx="${i * size * 0.18}" r="${Math.max(1.3, size * 0.035)}" opacity="${a}"/>`).join('');
    const icon = Math.round(size * 0.4);
    root.innerHTML = `
      <svg class="sling-button__fx" viewBox="${-H} ${-H} ${2 * H} ${2 * H}" aria-hidden="true">
        <g data-guide fill="var(--sl-accent)" style="opacity:0">${guideDots}</g>
        <g data-fx style="opacity:0"><path data-band class="sling-button__band"/><path data-hot class="sling-button__band sling-button__band--hot"/></g>
        <circle class="sling-button__well" r="${wellR}"/>
        <circle data-arc class="sling-button__arc" r="${wellR}" pathLength="1" stroke-dasharray="0 1" style="opacity:0"/>
      </svg>
      ${'<span class="sling-button__dot" aria-hidden="true"></span>'.repeat(Math.max(0, Math.round(o.particles)))}
      <span class="sling-button__move"><button type="button" class="sling-button__pad"><span class="sling-button__face"><span class="sling-button__icon">
        <svg xmlns="${NS}" width="${icon}" height="${icon}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7"/></svg>
      </span></span></button></span>`;
    const $ = (s) => root.querySelector(s);
    const pad = $('.sling-button__pad'), moveEl = $('.sling-button__move'), iconEl = $('.sling-button__icon');
    const band = $('[data-band]'), hot = $('[data-hot]'), arc = $('[data-arc]'), fx = $('[data-fx]'), guide = $('[data-guide]');
    const dots = [...root.querySelectorAll('.sling-button__dot')];
    pad.setAttribute('aria-label', o.label);

    /* State */
    let x = 0, y = 0, dir = { ux: 0, uy: -1 }, grip = null, armed = false, disabled = false;
    let power = 0, dotPending = false, dotTimer = 0, paintQueued = false, spring = 0;
    const flag = (el, name, on) => el.toggleAttribute('data-' + name, on);
    const setArmed = (v) => { armed = v; flag(root, 'armed', v); flag(pad, 'armed', v); };
    const moveTo = (nx, ny) => {
      x = nx; y = ny;
      moveEl.style.transform = `translate(${x}px, ${y}px)`;
      if (!paintQueued) { paintQueued = true; requestAnimationFrame(paint); }
    };
    const back = () => Math.atan2(-dir.uy, -dir.ux);

    const relaxIcon = () => {
      iconEl.style.transition = still.matches ? 'none' : `transform 360ms ${EASE_OUT}`;
      iconEl.style.transform = 'rotate(0deg)';
    };
    const launchDots = () => {
      dotPending = false;
      clearTimeout(dotTimer);
      relaxIcon();
      const base = back(), cone = o.spread * Math.PI / 180, push = 0.85 + 0.35 * power;
      dots.forEach((dot, i) => {
        const lead = i === 0;
        const angle = base + (lead ? 0 : (Math.random() + Math.random() - 1) * (cone / 2));
        const cx = Math.cos(angle), cy = Math.sin(angle);
        const reach = (lead ? o.flight : o.flight * (0.3 + Math.random())) * push;
        const drift = lead ? 0 : (Math.random() - 0.5) * o.flight * 0.4;
        const scale = lead ? 1 : 0.3 + Math.random() * 0.6;
        const shrink = lead ? 0.6 : scale * (0.2 + Math.random() * 0.4);
        const duration = lead ? DOT_MS : DOT_MS * (0.7 + Math.random()), delay = lead ? 0 : Math.random() * 70, to = wellR + reach;
        dot.animate([
          { transform: `translate(${cx * wellR}px, ${cy * wellR}px) scale(${scale})` },
          { transform: `translate(${cx * to - cy * drift}px, ${cy * to + cx * drift}px) scale(${shrink})` },
        ], { duration, delay, easing: EASE_OUT });
        dot.animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: 0.55 }, { opacity: 0, offset: 1 }], { duration, delay });
      });
    };

    function paint() {
      paintQueued = false;
      const { ux, uy } = dir, proj = x * ux + y * uy, p = clamp(proj / ARM, 0, 1), dist = Math.hypot(x, y);
      let d = '';
      if (dist > 0.5) {
        const a = Math.atan2(y, x), b = Math.acos(clamp((wellR - padR) / dist, -1, 1));
        d = [a + b, a - b].map((t) => {
          const cx = Math.cos(t), cy = Math.sin(t);
          return `M${(wellR * cx).toFixed(2)},${(wellR * cy).toFixed(2)}L${(x + padR * cx).toFixed(2)},${(y + padR * cy).toFixed(2)}`;
        }).join('');
      }
      const deg = back() * 180 / Math.PI;
      band.setAttribute('d', d);
      hot.setAttribute('d', d);
      hot.style.opacity = p;
      fx.style.opacity = clamp(proj / 6, 0, 1);
      arc.setAttribute('stroke-dasharray', `${p} ${1 - p}`);
      arc.setAttribute('stroke-dashoffset', p / 2);
      arc.style.opacity = p > 0.01 ? 1 : 0;
      arc.setAttribute('transform', `rotate(${deg})`);
      guide.style.opacity = grip && !still.matches ? p : 0;
      guide.setAttribute('transform', `rotate(${deg}) translate(${wellR + 9}) scale(${0.65 + p * 0.35})`);
      if (grip) {
        iconEl.style.transition = 'none';
        iconEl.style.transform = `rotate(${(deg + 90) * clamp(dist / 12, 0, 1)}deg)`;
      }
      if (dotPending && proj <= size / 4) launchDots();
    }

    // A damped spring back to the centre: about 0.4 s, overshooting by `recoil`.
    const settle = (vx, vy) => {
      if (still.matches) return moveTo(0, 0);
      const z = clamp(1 - o.recoil, 0.05, 0.999), w = 6.9 / (z * 0.4), wd = w * Math.sqrt(1 - z * z);
      const x0 = x, y0 = y, bx = (vx + z * w * x0) / wd, by = (vy + z * w * y0) / wd, t0 = performance.now();
      const tick = (now) => {
        const t = Math.max(0, now - t0) / 1000, e = Math.exp(-z * w * t), c = Math.cos(wd * t), s = Math.sin(wd * t);
        if (t > 0.65) { spring = 0; return moveTo(0, 0); }
        moveTo(e * (x0 * c + bx * s), e * (y0 * c + by * s));
        spring = requestAnimationFrame(tick);
      };
      spring = requestAnimationFrame(tick);
    };

    const flash = () => {
      flag(root, 'sent', true);
      clearTimeout(dotTimer);
      dotTimer = setTimeout(() => flag(root, 'sent', false), 200);
    };
    const tap = () => {
      if (!o.canSend()) return;
      dir = { ux: 0, uy: 1 };
      power = 0;
      if (still.matches) flash(); else launchDots();
      o.onSend();
    };

    const release = (id, cancelled) => {
      const g = grip;
      if (!g || g.id !== id) return;
      grip = null;
      guide.style.opacity = 0;
      if (pad.hasPointerCapture(id)) pad.releasePointerCapture(id);
      const wasArmed = armed, { ux, uy } = dir, p = Math.hypot(x, y) / ARM;
      flag(pad, 'held', false);
      setArmed(false);
      if (!g.moved) {
        relaxIcon();
        moveTo(0, 0);
        if (o.tapSends && !cancelled && !disabled) tap();
        return;
      }
      let vx = 0, vy = 0;
      if (!cancelled && g.hist.length > 1) {
        const a = g.hist[0], b = g.hist[g.hist.length - 1], dt = b.t - a.t;
        if (dt > 0 && performance.now() - b.t < 50) { vx = (b.x - a.x) / dt * 1000; vy = (b.y - a.y) / dt * 1000; }
      }
      const fm = Math.hypot(vx, vy);
      if (fm > FINGER_MAX) { vx *= FINGER_MAX / fm; vy *= FINGER_MAX / fm; }
      const fire = wasArmed && !cancelled && !disabled && o.canSend();
      const launch = fire ? o.launchSpeed * Math.min(p, POWER_CAP) : CANCEL * o.launchSpeed * Math.min(p, 1);
      let v0x = vx - ux * launch, v0y = vy - uy * launch;
      const m = Math.hypot(v0x, v0y);
      if (m > HAND_MAX) { v0x *= HAND_MAX / m; v0y *= HAND_MAX / m; }
      if (!fire || still.matches) relaxIcon();
      if (fire) {
        if (still.matches) flash();
        else {
          power = clamp((Math.min(p, POWER_CAP) - 1) / (POWER_CAP - 1), 0, 1);
          dotPending = true;
          dotTimer = setTimeout(launchDots, 150);
        }
        o.onSend();
      }
      settle(v0x, v0y);
    };

    pad.addEventListener('pointerdown', (e) => {
      if (disabled || grip || e.button !== 0) return;
      if (dotPending) launchDots();
      cancelAnimationFrame(spring);
      const now = Math.hypot(x, y), held = Math.min(now, 0.95 * R), raw = now > 0.5 ? R * held / (R - held) : 0;
      grip = {
        id: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false, hist: [],
        from: now > 0.5 ? { x: raw * x / now, y: raw * y / now } : { x: 0, y: 0 },
        slop: e.pointerType === 'touch' ? 8 : 4,
      };
      pad.setPointerCapture(e.pointerId);
      flag(pad, 'held', true);
    });
    pad.addEventListener('pointermove', (e) => {
      const g = grip;
      if (!g || g.id !== e.pointerId) return;
      const dx = e.clientX - g.startX, dy = e.clientY - g.startY;
      let rx = g.from.x + dx, ry = g.from.y + dy;
      if (o.axis === 'horizontal') ry = rubberband(ry, size / 4);
      else if (o.axis === 'vertical') rx = rubberband(rx, size / 4);
      if (!g.moved && Math.hypot(dx, dy) > g.slop) g.moved = true;
      const raw = Math.hypot(rx, ry);
      if (raw < 0.01) { g.hist = []; setArmed(false); return moveTo(0, 0); }
      const d = R * raw / (R + raw);
      dir = { ux: rx / raw, uy: ry / raw };
      moveTo(d * dir.ux, d * dir.uy);
      const t = performance.now();
      g.hist.push({ x, y, t });
      while (g.hist.length > 4 || t - g.hist[0].t > 80) g.hist.shift();
      if ((d >= ARM) !== armed) setArmed(d >= ARM);
    });
    pad.addEventListener('pointerup', (e) => release(e.pointerId, false));
    pad.addEventListener('pointercancel', (e) => release(e.pointerId, true));
    pad.addEventListener('lostpointercapture', (e) => release(e.pointerId, true));
    pad.addEventListener('keydown', (e) => { if (e.key === 'Escape' && grip) release(grip.id, true); });
    // Keyboard and screen reader presses arrive as a click with no pointer.
    pad.addEventListener('click', (e) => { if (e.detail === 0 && !disabled && !grip) tap(); });

    return {
      element: root,
      setDisabled: (v) => { disabled = v; if (v) pad.setAttribute('aria-disabled', 'true'); else pad.removeAttribute('aria-disabled'); },
    };
  };
})();
