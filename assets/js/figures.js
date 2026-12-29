/* Four working figures for the projects section. Each one computes the real
   arithmetic behind an idea in the project; none of them is output from a repo. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const C = { text: '#e9e6dc', muted: '#a3a9a5', line: '#3a4143', dusk: '#e6b24a', river: '#7fa79a', ground: '#15181a' };
  const svg = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.append(n);
    return n;
  };
  const mount = (name, viewBox, title, foot) => {
    const host = document.querySelector(`[data-figure="${name}"]`);
    const s = svg('svg', { viewBox, role: 'group', 'aria-label': title });
    const f = document.createElement('div');
    f.className = 'fig-foot';
    f.innerHTML = foot;
    host.replaceChildren(s, f);
    return { s, f };
  };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // Drag with a pointer or the arrow keys. onMove receives a change in viewBox units.
  const draggable = (node, s, onMove) => {
    node.classList.add('grab');
    node.setAttribute('tabindex', '0');
    node.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      node.focus({ preventScroll: true });
      node.setPointerCapture(e.pointerId);
      const k = s.viewBox.baseVal.width / s.getBoundingClientRect().width;
      let x = e.clientX, y = e.clientY;
      const move = (ev) => { onMove((ev.clientX - x) * k, (ev.clientY - y) * k); x = ev.clientX; y = ev.clientY; };
      node.addEventListener('pointermove', move);
      const end = () => node.removeEventListener('pointermove', move);
      node.addEventListener('pointerup', end, { once: true });
      node.addEventListener('pointercancel', end, { once: true });
    });
    node.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return;
      e.preventDefault();
      onMove(d[0] * 12, d[1] * 12);
    });
  };

  /* LLaMA: rotary positional embeddings ------------------------------------- */
  (() => {
    const { s, f } = mount('rope', '0 0 800 520', 'Rotary positional embedding: eight pairs of dimensions, each turning at its own speed',
      `<label>Token position <input type="range" min="0" max="256" value="24"><output>24</output></label>
       <p>RoPE turns each pair of dimensions by an angle that depends on position. Early pairs spin fast, later ones barely move.</p>`);
    const dials = [];
    const R = 74, d = 16;
    for (let i = 0; i < d / 2; i++) {
      const cx = 115 + (i % 4) * 190, cy = 140 + Math.floor(i / 4) * 235;
      svg('circle', { cx, cy, r: R, fill: 'none', stroke: C.line, 'stroke-width': 1.5 }, s);
      const arc = svg('path', { fill: C.dusk, 'fill-opacity': .16 }, s);
      svg('line', { x1: cx, y1: cy, x2: cx + R, y2: cy, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '3 5' }, s);
      const hand = svg('line', { x1: cx, y1: cy, stroke: C.dusk, 'stroke-width': 4 }, s);
      const tip = svg('circle', { r: 7, fill: C.dusk }, s);
      const t = svg('text', { x: cx, y: cy + R + 34, 'text-anchor': 'middle', 'font-size': 20 }, s);
      dials.push({ cx, cy, arc, hand, tip, t, theta: 10000 ** (-2 * i / d) });
    }
    const input = f.querySelector('input'), out = f.querySelector('output');
    const draw = () => {
      const pos = +input.value;
      out.textContent = pos;
      dials.forEach((k) => {
        const full = pos * k.theta, a = full % (2 * Math.PI);
        const x = k.cx + R * Math.cos(a), y = k.cy - R * Math.sin(a);
        k.hand.setAttribute('x2', x); k.hand.setAttribute('y2', y);
        k.tip.setAttribute('cx', x); k.tip.setAttribute('cy', y);
        k.arc.setAttribute('d', full >= 2 * Math.PI
          ? `M${k.cx - R},${k.cy}a${R},${R} 0 1 0 ${2 * R},0a${R},${R} 0 1 0 ${-2 * R},0`
          : `M${k.cx},${k.cy}L${k.cx + R},${k.cy}A${R},${R} 0 ${a > Math.PI ? 1 : 0} 0 ${x},${y}Z`);
        const turns = full / (2 * Math.PI);
        k.t.textContent = turns >= 1 ? `${turns.toFixed(1)} turns` : `${(full * 180 / Math.PI).toFixed(full < .2 ? 1 : 0)}°`;
      });
    };
    input.addEventListener('input', draw);
    draw();
  })();

  /* Transformer: scaled dot-product attention over positional encodings -------- */
  (() => {
    const words = ['Attention', 'is', 'all', 'you', 'need'];
    const { s, f } = mount('attention', '0 0 800 500', 'Self-attention between the five words of Attention is all you need',
      `<label><input type="checkbox"> Causal mask</label>
       <p>Choose a word to see where it attends. Softmax of scaled dot products, using sinusoidal positional encodings alone and no trained weights.</p>`);
    const D = 32;
    const pe = words.map((_, p) => Array.from({ length: D }, (_, i) => {
      const w = p / 10000 ** (2 * Math.floor(i / 2) / D);
      return i % 2 ? Math.cos(w) : Math.sin(w);
    }));
    const X = [115, 285, 400, 525, 675], TOP = 385;
    const arcs = svg('g', {}, s);
    let sel = 0;
    const mask = f.querySelector('input');
    const nodes = words.map((w, i) => {
      const g = svg('g', { role: 'button', tabindex: 0, 'aria-label': `Show attention from “${w}”`, style: 'cursor:pointer' }, s);
      svg('rect', { x: X[i] - 60, y: TOP - 14, width: 120, height: 104, fill: 'transparent' }, g);
      const t = svg('text', { x: X[i], y: TOP + 32, 'text-anchor': 'middle', 'font-size': 32 }, g);
      t.textContent = w;
      const v = svg('text', { x: X[i], y: TOP + 68, 'text-anchor': 'middle', 'font-size': 22 }, g);
      const pick = () => { sel = i; draw(); };
      g.addEventListener('click', pick);
      g.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pick(); });
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
      return { g, t, v };
    });
    function draw() {
      const score = pe.map((k, j) => mask.checked && j > sel ? -Infinity : pe[sel].reduce((a, q, n) => a + q * k[n], 0) / Math.sqrt(D));
      const ex = score.map(Math.exp), sum = ex.reduce((a, b) => a + b, 0), w = ex.map((e) => e / sum);
      arcs.replaceChildren();
      w.forEach((a, j) => {
        nodes[j].v.textContent = a.toFixed(2);
        nodes[j].t.style.fill = j === sel ? C.dusk : a ? C.text : C.line;
        nodes[j].v.style.fill = a ? C.muted : C.line;
        nodes[j].g.setAttribute('aria-pressed', j === sel);
        if (!a) return;
        const x1 = X[sel], x2 = X[j], h = j === sel ? 95 : 60 + Math.abs(x2 - x1) * .72;
        const path = j === sel
          ? `M${x1 - 14},${TOP}C${x1 - 62},${TOP - h} ${x1 + 62},${TOP - h} ${x1 + 14},${TOP}`
          : `M${x1},${TOP}C${x1},${TOP - h} ${x2},${TOP - h} ${x2},${TOP}`;
        svg('path', { d: path, fill: 'none', stroke: j === sel ? C.dusk : C.text, 'stroke-width': 1 + a * 34, 'stroke-opacity': .9 }, arcs);
      });
    }
    mask.addEventListener('change', draw);
    draw();
  })();

  /* YOLO: intersection over union on the valley photograph ----------------------- */
  (() => {
    const W = 1600, H = 720, OFF = 215; // the visible band of the 1600 x 961 photograph
    const small = matchMedia('(max-width: 760px)').matches;
    const view = small ? '880 0 720 720' : `0 0 ${W} ${H}`;
    const { s, f } = mount('iou', view, 'Intersection over union: a draggable predicted box over a photograph',
      `<span>IoU <output></output></span>
       <p>Drag the yellow box onto the green one, a reference box placed by hand. The marked grid cell holds the box centre, so in YOLO that cell would make the prediction.</p>`);
    const photo = svg('image', { x: 0, y: -OFF, width: 1600, height: 961 }, s);
    const near = new IntersectionObserver((items) => {
      if (!items.some((i) => i.isIntersecting)) return;
      near.disconnect();
      photo.setAttribute('href', 'assets/imgs/site/valley-photo-1600.webp');
    }, { rootMargin: '800px' });
    near.observe(s);
    svg('rect', { width: W, height: H, fill: C.ground, 'fill-opacity': .38 }, s);
    const gx = small ? 880 : 0, gw = small ? 720 : W, S = 7, cw = gw / S, ch = H / S;
    for (let i = 1; i < S; i++) {
      svg('line', { x1: gx + i * cw, x2: gx + i * cw, y1: 0, y2: H, stroke: C.text, 'stroke-opacity': .28 }, s);
      svg('line', { y1: i * ch, y2: i * ch, x1: gx, x2: gx + gw, stroke: C.text, 'stroke-opacity': .28 }, s);
    }
    const ref = { x: 1005, y: 195, w: 450, h: 515 };
    const cell = svg('rect', { width: cw, height: ch, fill: C.dusk, 'fill-opacity': .28 }, s);
    svg('rect', { x: ref.x, y: ref.y, width: ref.w, height: ref.h, fill: 'none', stroke: C.river, 'stroke-width': 5 }, s);
    const over = svg('rect', { fill: C.river, 'fill-opacity': .3 }, s);
    const p = small ? { x: 900, y: 60, w: 430, h: 490 } : { x: 760, y: 90, w: 430, h: 490 };
    const g = svg('g', { role: 'application', 'aria-label': 'Predicted box. Use the arrow keys to move it.' }, s);
    const box = svg('rect', { class: 'focus', width: p.w, height: p.h, fill: C.dusk, 'fill-opacity': .07, stroke: C.dusk, 'stroke-width': 4 }, g);
    const tag = svg('rect', { width: 150, height: 44, fill: C.dusk }, g);
    const text = svg('text', { 'font-size': 30, 'font-weight': 600, style: `fill:${C.ground}` }, g);
    const out = f.querySelector('output');
    const draw = () => {
      box.setAttribute('x', p.x); box.setAttribute('y', p.y);
      tag.setAttribute('x', p.x - 2); tag.setAttribute('y', p.y - 2);
      text.setAttribute('x', p.x + 12); text.setAttribute('y', p.y + 32);
      const x1 = Math.max(p.x, ref.x), y1 = Math.max(p.y, ref.y);
      const iw = Math.max(0, Math.min(p.x + p.w, ref.x + ref.w) - x1), ih = Math.max(0, Math.min(p.y + p.h, ref.y + ref.h) - y1);
      over.setAttribute('x', x1); over.setAttribute('y', y1); over.setAttribute('width', iw); over.setAttribute('height', ih);
      const i = iw * ih, iou = i / (p.w * p.h + ref.w * ref.h - i);
      out.textContent = iou.toFixed(2);
      text.textContent = `IoU ${iou.toFixed(2)}`;
      cell.setAttribute('x', gx + clamp(Math.floor((p.x + p.w / 2 - gx) / cw), 0, S - 1) * cw);
      cell.setAttribute('y', clamp(Math.floor((p.y + p.h / 2) / ch), 0, S - 1) * ch);
    };
    draggable(g, s, (dx, dy) => { p.x = clamp(p.x + dx, gx, gx + gw - p.w); p.y = clamp(p.y + dy, 0, H - p.h); draw(); });
    draw();
  })();

  /* RAG: nearest-neighbour retrieval ------------------------------------------------ */
  (() => {
    const { s, f } = mount('retrieval', '0 0 700 520', 'Retrieval: a draggable question among document chunks',
      `<label>Chunks to retrieve <input type="range" min="1" max="8" value="3"><output>3</output></label>
       <p>Drag the question. The closest chunks are the ones passed on as context. These points are made up and flattened to two dimensions.</p>`);
    let seed = 7;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const centres = [[150, 130], [520, 110], [360, 290], [130, 400], [570, 400]];
    const docs = Array.from({ length: 60 }, (_, i) => {
      const [cx, cy] = centres[i % 5], r = 18 + 78 * rnd(), a = 2 * Math.PI * rnd();
      return { x: clamp(cx + r * Math.cos(a) * 1.25, 20, 680), y: clamp(cy + r * Math.sin(a), 20, 500) };
    });
    const lines = svg('g', { stroke: C.dusk, 'stroke-width': 2 }, s);
    docs.forEach((d) => { d.n = svg('rect', { x: d.x - 6, y: d.y - 8, width: 12, height: 16 }, s); });
    const q = { x: 420, y: 200 };
    const g = svg('g', { role: 'application', 'aria-label': 'Question. Use the arrow keys to move it.' }, s);
    svg('circle', { r: 34, fill: 'transparent' }, g);
    svg('circle', { class: 'focus', r: 15, fill: C.dusk, stroke: C.text, 'stroke-width': 2 }, g);
    const t = svg('text', { x: 24, y: 8, 'font-size': 24, style: `fill:${C.text};paint-order:stroke;stroke:#1d2123;stroke-width:8px` }, g);
    t.textContent = 'Question';
    const k = f.querySelector('input'), out = f.querySelector('output');
    const draw = () => {
      out.textContent = k.value;
      g.setAttribute('transform', `translate(${q.x} ${q.y})`);
      t.setAttribute('x', q.x > 560 ? -24 : 24);
      t.setAttribute('text-anchor', q.x > 560 ? 'end' : 'start');
      const near = [...docs].sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y)).slice(0, +k.value);
      lines.replaceChildren(...near.map((d) => svg('line', { x1: q.x, y1: q.y, x2: d.x, y2: d.y })));
      docs.forEach((d) => { d.n.setAttribute('fill', near.includes(d) ? C.dusk : C.river); d.n.setAttribute('fill-opacity', near.includes(d) ? 1 : .55); });
    };
    draggable(g, s, (dx, dy) => { q.x = clamp(q.x + dx, 20, 680); q.y = clamp(q.y + dy, 20, 500); draw(); });
    k.addEventListener('input', draw);
    draw();
  })();
})();
