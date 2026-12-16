/* Texas county map: scroll to zoom, drag to move, drag a box (button or Shift+drag) to select counties. */
(function () {
  /* Labels: one size for every county on screen, never larger than fits inside the smallest county in view.
     If that size would be too small to read, no county labels show at all. Once labels show, every county in view has one, fully inside its borders. */
  const LABEL_MAX = 16, LABEL_MIN = 10, LABEL_SMALL = 6.5, LABEL_SMALL_MAX = 11, BADGE_PX = 14, WPP_FALLBACK = 0.62;
  const GEO = {}, cv = document.createElement('canvas').getContext('2d');
  const wpp = function (name) { try { cv.font = '700 100px Figtree, Arial, sans-serif'; return cv.measureText(name).width / 100 || name.length * WPP_FALLBACK; } catch (e) { return name.length * WPP_FALLBACK; } };
  const inPoly = function (x, y, p) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const inCounty = function (g, x, y) { for (let i = 0; i < g.polys.length; i++) if (inPoly(x, y, g.polys[i])) return true; return false; };
  const rectIn = function (g, cx, cy, w, h) { const xs = [-0.5, -0.25, 0, 0.25, 0.5], ys = [-0.5, 0, 0.5]; for (let i = 0; i < xs.length; i++) for (let j = 0; j < ys.length; j++) if (!inCounty(g, cx + xs[i] * w, cy + ys[j] * h)) return false; return true; };
  const geo = function (name) {
    if (GEO[name]) return GEO[name];
    const d = TX_PATHS[name]; if (!d) return null;
    const polys = d.split('M').filter(Boolean).map(function (s) { return s.replace(/Z/g, '').split('L').map(function (p) { return p.split(',').map(Number); }); });
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; polys.forEach(function (p) { p.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); });
    const g = { polys: polys, w: wpp(name) * 1.06, bx: [x0, x1], by: [y0, y1] };
    /* best spot: the point where the widest label of this name fits (largest height), searched on a grid */
    const asp = g.w / 1.2, mid = TX_CENTERS[name] && inCounty(g, TX_CENTERS[name][0], TX_CENTERS[name][1]) ? TX_CENTERS[name] : [(x0 + x1) / 2, (y0 + y1) / 2];
    const cands = [mid]; for (let i = 1; i <= 9; i++) for (let j = 1; j <= 9; j++) cands.push([x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * j / 10]);
    const scored = [];
    cands.forEach(function (c) {
      if (!inCounty(g, c[0], c[1])) return; let lo = 0, hi = Math.min(y1 - y0, (x1 - x0) / asp);
      for (let k = 0; k < 9; k++) { const h = (lo + hi) / 2; if (rectIn(g, c[0], c[1], h * asp, h)) lo = h; else hi = h; }
      scored.push({ x: c[0], y: c[1], h: lo });
    });
    /* among spots that fit (nearly) the biggest label, take the one closest to the middle of the county */
    let top = 0; scored.forEach(function (c) { top = Math.max(top, c.h); });
    let best = { x: mid[0], y: mid[1], h: 0 }, bd = 1e9;
    scored.forEach(function (c) { if (c.h >= top * 0.96) { const d = Math.hypot(c.x - mid[0], c.y - mid[1]); if (d < bd) { bd = d; best = c; } } });
    g.best = best; return (GEO[name] = g);
  };
  /* largest font (px) for this county's name at its best spot, given screen pixels per map unit */
  const fitPx = function (name, ppu, shiftPx) {
    const g = geo(name); if (!g) return 0; let lo = 0, hi = LABEL_MAX + 2;
    for (let k = 0; k < 7; k++) { const f = (lo + hi) / 2; if (rectIn(g, g.best.x, g.best.y + shiftPx / ppu, (g.w * f + 5) / ppu, (f * 1.25 + 3) / ppu)) lo = f; else hi = f; }
    return lo;
  };
  /* Count badges keep a fixed pixel size, so nearby ones are pushed apart until no two touch (a thin line shows where each really is). */
  const placeBadges = function (svg, ppu, pos) {
    const bs = [].slice.call(svg.querySelectorAll('.stbadge')), r = BADGE_PX * 1.05, minD = 2 * r + 5;
    svg.querySelectorAll('.stlead').forEach(function (n) { n.remove(); });
    const P = bs.map(function (g, i) { const c = g.querySelector('circle'), p = pos[g.dataset.c] || { x: +c.dataset.cx, y: +c.dataset.cy }; return { g: g, ox: p.x, oy: p.y, x: p.x * ppu, y: p.y * ppu, i: i }; });
    for (let pass = 0; pass < 60; pass++) {
      let moved = false;
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        let dx = P[j].x - P[i].x, dy = P[j].y - P[i].y, d = Math.hypot(dx, dy);
        if (d >= minD) continue; moved = true;
        if (d < 0.01) { const a = (i * 2.4 + j) % 6.28; dx = Math.cos(a); dy = Math.sin(a); d = 1; }
        const push = (minD - d) / 2 + 0.2, ux = dx / d, uy = dy / d;
        P[i].x -= ux * push; P[i].y -= uy * push; P[j].x += ux * push; P[j].y += uy * push;
      }
      if (!moved) break;
    }
    P.forEach(function (q) {
      const x = q.x / ppu, y = q.y / ppu, c = q.g.querySelector('circle'), t = q.g.querySelector('text');
      c.setAttribute('r', r / ppu); c.setAttribute('cx', x); c.setAttribute('cy', y); t.style.fontSize = BADGE_PX / ppu + 'px'; t.setAttribute('x', x); t.setAttribute('y', y + BADGE_PX * 0.36 / ppu);
      if (Math.hypot(x - q.ox, y - q.oy) * ppu > r + 2) {
        const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); ln.setAttribute('class', 'stlead'); ln.setAttribute('x1', q.ox); ln.setAttribute('y1', q.oy); ln.setAttribute('x2', x); ln.setAttribute('y2', y); ln.setAttribute('pointer-events', 'none'); ln.style.strokeWidth = 1.5 / ppu + 'px'; q.g.parentNode.insertBefore(ln, q.g);
      }
    });
  };
  /* Price pins (Map page): fixed pixel size, each sits just above the real spot (small dot); overlapping pins are nudged apart. */
  const placePins = function (svg, ppu) {
    const ps = [].slice.call(svg.querySelectorAll('.lpin')); if (!ps.length) return;
    const H = 28, T = 5, P = ps.map(function (g) { const t = g.querySelector('text').textContent; return { g: g, ox: +g.dataset.cx * ppu, oy: +g.dataset.cy * ppu, w: t.length * 8.3 + 20, x: +g.dataset.cx * ppu, y: +g.dataset.cy * ppu - H / 2 - 9 }; });
    for (let pass = 0; pass < 80; pass++) {
      let moved = false;
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        const dx = P[j].x - P[i].x, dy = P[j].y - P[i].y, ox = (P[i].w + P[j].w) / 2 + 3 - Math.abs(dx), oy = H + 3 - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue; moved = true;
        if (oy <= ox) { const m = oy / 2 + 0.3, sg = dy >= 0 ? 1 : -1; P[i].y -= sg * m; P[j].y += sg * m; } else { const m = ox / 2 + 0.3, sg = dx >= 0 ? 1 : -1; P[i].x -= sg * m; P[j].x += sg * m; }
      }
      if (!moved) break;
    }
    P.forEach(function (q) {
      const g = q.g, r = g.querySelector('rect'), t = g.querySelector('text'), d = g.querySelector('circle'), l = g.querySelector('line'), u = 1 / ppu;
      r.setAttribute('x', (q.x - q.w / 2) * u); r.setAttribute('y', (q.y - H / 2) * u); r.setAttribute('width', q.w * u); r.setAttribute('height', H * u); r.setAttribute('rx', 6 * u); r.setAttribute('ry', 6 * u);
      t.style.fontSize = 15 * u + 'px'; t.setAttribute('x', q.x * u); t.setAttribute('y', (q.y + 5.2) * u);
      d.setAttribute('cx', q.ox * u); d.setAttribute('cy', q.oy * u); d.setAttribute('r', 3.2 * u);
      l.setAttribute('x1', q.ox * u); l.setAttribute('y1', q.oy * u); l.setAttribute('x2', q.x * u); l.setAttribute('y2', (q.y + H / 2) * u); l.style.strokeWidth = 1.5 * u + 'px'; r.style.strokeWidth = 1.2 * u + 'px';
    });
    ps.filter(function (g) { return g.classList.contains('on'); }).forEach(function (g) { g.parentNode.appendChild(g); });
  };
  const txFixLite = function (svg, ppu) { placeBadges(svg, ppu, {}); placePins(svg, ppu); };
  const txFix = function (lite) {
    document.querySelectorAll('svg.txmap').forEach(function (svg) {
      const vb = svg.getAttribute('viewBox').split(' ').map(Number), ppu = svg.getBoundingClientRect().width / vb[2]; if (!ppu || !isFinite(ppu)) return;
      txFixLite(svg, ppu); if (lite) return;
      const labs = [].slice.call(svg.querySelectorAll('.clab')); if (!labs.length) return;
      const SHIFT_LIVE = -9; let fs = LABEL_MAX;
      const own = {}, shiftOf = {}; labs.forEach(function (t) { const n = t.dataset.c; let sh = t.dataset.live ? SHIFT_LIVE : 0, f0 = fitPx(n, ppu, sh); if (t.dataset.live && f0 < LABEL_SMALL) { sh = 0; f0 = fitPx(n, ppu, 0); } own[n] = f0; shiftOf[n] = sh; fs = Math.min(fs, f0); });
      /* One size for every label when it is readable. When a region is zoomed to fit the map, many counties are small, so each county then gets the largest name that fits inside its own borders (no smaller than LABEL_SMALL px); a county too tiny for that stays unlabeled until you zoom further. */
      const uniform = fs >= LABEL_MIN && !labs.some(function (t) { return shiftOf[t.dataset.c] === 0 && t.dataset.live; });
      const livePos = {}; let shown = 0;
      labs.forEach(function (t) {
        let sz = uniform ? fs : Math.min(own[t.dataset.c], LABEL_SMALL_MAX); const forced = !uniform && t.dataset.live && sz < LABEL_SMALL; if (forced) sz = LABEL_SMALL; /* counties with open leases always keep their name */ const show = forced || sz >= (uniform ? LABEL_MIN : LABEL_SMALL);
        t.style.display = show ? '' : 'none'; if (!show) return; shown++;
        const g = geo(t.dataset.c), live = !!t.dataset.live, cy = g.best.y + (shiftOf[t.dataset.c] || (forced ? 9 : 0)) / ppu;
        t.style.fontSize = sz / ppu + 'px'; t.style.strokeWidth = (sz > 11.5 ? 3 : 2.2) / ppu + 'px'; t.setAttribute('x', g.best.x); t.setAttribute('y', cy + 0.36 * sz / ppu);
        if (live) livePos[t.dataset.c] = { x: g.best.x, y: shiftOf[t.dataset.c] ? cy + (0.6 * sz + 15) / ppu : g.best.y - 4 / ppu };
      });
      if (shown) placeBadges(svg, ppu, livePos);
      /* A name that would be cut off by the edge of the map is left out (that county is only partly in view). */
      const sb = svg.getBoundingClientRect();
      labs.forEach(function (t) { if (t.style.display === 'none') return; const r = t.getBoundingClientRect(); if (r.left < sb.left + 1 || r.right > sb.right - 1 || r.top < sb.top + 1 || r.bottom > sb.bottom - 1) t.style.display = 'none'; });
    });
  };
  const _renderTx = A.render; A.render = function (top) { _renderTx(top); txFix(); };
  window.addEventListener('resize', function () { txFix(); }); window.txFix = txFix; setTimeout(txFix, 0);
  const VW = 800, VH = 750;
  const view = function () { const f = curF(); return f.mapView || (f.mapView = { x: 0, y: 0, w: VW, h: VH }); };
  const clamp = function (v) { v.w = Math.max(VW / 14, Math.min(VW, v.w)); v.h = v.w * VH / VW; v.x = Math.max(0, Math.min(VW - v.w, v.x)); v.y = Math.max(0, Math.min(VH - v.h, v.y)); };
  const setVB = function (svg, v) { svg.setAttribute('viewBox', v.x.toFixed(1) + ' ' + v.y.toFixed(1) + ' ' + v.w.toFixed(1) + ' ' + v.h.toFixed(1)); };
  const toUser = function (svg, e) { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return { x: p.x, y: p.y }; };
  let timer = null, drag = null, suppress = false;
  const later = function () { clearTimeout(timer); timer = setTimeout(function () { A.render(false); }, 140); };
  const inside = function (d, c) {
    if (d.mode === 'box') return c[0] >= Math.min(d.a.x, d.b.x) && c[0] <= Math.max(d.a.x, d.b.x) && c[1] >= Math.min(d.a.y, d.b.y) && c[1] <= Math.max(d.a.y, d.b.y);
    const r = Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y); return Math.hypot(c[0] - d.a.x, c[1] - d.a.y) <= r;
  };
  const names = function (d) { return Object.keys(TX_CENTERS).filter(function (n) { return !d.locked[n] && inside(d, TX_CENTERS[n]); }); };
  const overlay = function (d) {
    let el = d.svg.querySelector('#txsel');
    if (!el) { el = document.createElementNS('http://www.w3.org/2000/svg', d.mode === 'box' ? 'rect' : 'circle'); el.id = 'txsel'; el.setAttribute('class', 'txsel'); el.setAttribute('pointer-events', 'none'); d.svg.appendChild(el); }
    if (d.mode === 'box') { el.setAttribute('x', Math.min(d.a.x, d.b.x)); el.setAttribute('y', Math.min(d.a.y, d.b.y)); el.setAttribute('width', Math.abs(d.b.x - d.a.x)); el.setAttribute('height', Math.abs(d.b.y - d.a.y)); }
    else { el.setAttribute('cx', d.a.x); el.setAttribute('cy', d.a.y); el.setAttribute('r', Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y)); }
    const hit = {}; names(d).forEach(function (n) { hit[n] = 1; });
    d.svg.querySelectorAll('.cty').forEach(function (p) { p.classList.toggle('pre', !!hit[p.dataset.id]); });
  };
  /* Smooth zoom: wheel and buttons set a target width; a short ease moves the view toward it, keeping the point under the cursor fixed. */
  let zt = null, raf = 0;
  const step = function () {
    raf = 0; if (!zt) return; const v = view(), svg = zt.svg;
    v.w += (zt.w - v.w) * 0.18; if (Math.abs(zt.w - v.w) < zt.w * 0.004) v.w = zt.w;
    v.h = v.w * VH / VW;
    if (zt.c) { const cx = v.x + v.w / 2 + (zt.c.x - (v.x + v.w / 2)) * 0.18, cy = v.y + v.h / 2 + (zt.c.y - (v.y + v.h / 2)) * 0.18; v.x = cx - v.w / 2; v.y = cy - v.h / 2; }
    else { v.x = zt.p.x - zt.fx * v.w; v.y = zt.p.y - zt.fy * v.h; }
    clamp(v); setVB(svg, v); txFix(true);
    if (v.w === zt.w && (!zt.c || Math.hypot(zt.c.x - (v.x + v.w / 2), zt.c.y - (v.y + v.h / 2)) < 1.5)) { zt = null; later(); } else raf = requestAnimationFrame(step);
  };
  const zoomTo = function (svg, w, p) {
    const v = view(); w = Math.max(VW / 14, Math.min(VW, w));
    zt = { svg: svg, w: w, p: p, fx: (p.x - v.x) / v.w, fy: (p.y - v.y) / v.h }; clearTimeout(timer); svg.classList.add('zooming'); if (!raf) raf = requestAnimationFrame(step);
  };
  document.addEventListener('wheel', function (e) {
    const svg = e.target.closest && e.target.closest('svg.txmap'); if (!svg) return;
    if (e.ctrlKey || e.metaKey) return; /* pinch or Ctrl/Cmd + scroll is the browser's page zoom: leave it alone */
    e.preventDefault();
    const v = view(), p = toUser(svg, e), dy = Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode === 1 ? 33 : 1))), base = zt ? zt.w : v.w;
    zoomTo(svg, base * Math.exp(dy * 0.0016), p);
  }, { passive: false });
  /* Keyboard: plain + / - / 0 zoom the map when the search map is on screen (Ctrl/Cmd + / - stays the browser's own page zoom). */
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tg = e.target, tag = tg && tg.tagName; if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tg && tg.isContentEditable)) return;
    const arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (arrow && tg && tg.closest && tg.closest('svg.txmap')) { /* only while the map itself has focus, so the arrow keys still scroll the page */
      const v = view(); if (v.w >= VW - 1) return; e.preventDefault(); v.x += arrow[0] * v.w * 0.2; v.y += arrow[1] * v.h * 0.2; clamp(v); A.render(false); return;
    }
    const k = e.key, id = (k === '+' || k === '=') ? 'in' : (k === '-' || k === '_') ? 'out' : k === '0' ? 'reset' : null;
    if (!id || !document.querySelector('svg.txmap')) return;
    e.preventDefault(); A.ACT['map-zoom']({ dataset: { id: id } });
  });
  A.ACT['map-zoom'] = function (t) {
    const svg = document.querySelector('svg.txmap'), v = view(), id = t.dataset.id; if (!svg) return;
    const c = { x: v.x + v.w / 2, y: v.y + v.h / 2 };
    zoomTo(svg, id === 'reset' ? VW : id === 'in' ? v.w / 1.5 : v.w * 1.5, c);
  };
  /* Drag-to-select: every county the pointer passes over is switched on (or off, if the drag started on a selected county). */
  const touch = function (d, el) {
    if (!el || !el.classList || !el.classList.contains('cty') || el.classList.contains('rgl')) return; const id = el.dataset.id; if (!id || d.touched[id]) return;
    d.touched[id] = 1; el.classList.add(d.adding ? 'pre' : 'rm');
  };
  const paintTo = function (d, x, y) {
    const dx = x - d.last.x, dy = y - d.last.y, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 4));
    for (let i = 1; i <= n; i++) touch(d, document.elementFromPoint(d.last.x + dx * i / n, d.last.y + dy * i / n));
    d.last = { x: x, y: y };
  };
  document.addEventListener('pointerdown', function (e) {
    const svg = e.target.closest && e.target.closest('svg.txmap'); if (!svg || e.button !== 0) return;
    const v = view(), box = e.shiftKey, first = e.target.closest && e.target.closest('path.cty'), paint = !box && !e.altKey && (curF().mapTool === 'pick') && !!first; /* default: dragging moves the map. With Drag to select turned on, a drag that starts on a county paints a selection. */
    const locked = {}; svg.querySelectorAll('.cty.rgl').forEach(function (p) { locked[p.dataset.cid] = 1; });
    drag = { svg: svg, locked: locked, onRegion: !!(first && first.classList.contains('rgl')), mode: box ? 'box' : paint ? 'paint' : 'pan', remove: false, touched: {}, adding: !(first && curF().counties.indexOf(first.dataset.id) >= 0), last: { x: e.clientX, y: e.clientY }, sx: e.clientX, sy: e.clientY, moved: false, a: toUser(svg, e), b: toUser(svg, e), v0: { x: v.x, y: v.y, w: v.w, h: v.h }, id: e.pointerId };
  });
  document.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved) { if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 5) return; drag.moved = true; try { drag.svg.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } if (drag.mode === 'paint') { drag.last = { x: drag.sx, y: drag.sy }; touch(drag, document.elementFromPoint(drag.sx, drag.sy)); } }
    if (drag.mode === 'paint') { paintTo(drag, e.clientX, e.clientY); return; }
    if (drag.mode === 'pan') {
      const rect = drag.svg.getBoundingClientRect(), upp = drag.v0.w / Math.min(rect.width, rect.height * VW / VH), v = view();
      v.x = drag.v0.x - (e.clientX - drag.sx) * upp; v.y = drag.v0.y - (e.clientY - drag.sy) * upp; clamp(v); setVB(drag.svg, v);
    } else { drag.b = toUser(drag.svg, e); overlay(drag); }
  });
  const finish = function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (!d.moved) return;
    suppress = true; setTimeout(function () { suppress = false; }, 50);
    if (d.mode === 'pan') { later(); return; }
    if (d.mode === 'paint') {
      const f = curF(), ids = Object.keys(d.touched); ids.forEach(function (n) { const i = f.counties.indexOf(n); if (d.adding) { if (i < 0 && inRegions(f, n)) f.counties.push(n); } else if (i >= 0) f.counties.splice(i, 1); });
      A.render(false); A.toast(ids.length ? (d.adding ? 'Selected ' : 'Removed ') + ids.length + ' count' + (ids.length > 1 ? 'ies' : 'y') + '. Showing ' + document.getElementById('count').textContent.split(' open')[0] + '.' : d.onRegion ? 'Click a region to zoom into it, then pick counties.' : 'Drag across counties to select them.'); return;
    }
    d.b = toUser(d.svg, e); const hit = names(d), f = curF();
    hit.forEach(function (n) { const i = f.counties.indexOf(n); if (d.remove) { if (i >= 0) f.counties.splice(i, 1); } else if (i < 0 && inRegions(f, n)) f.counties.push(n); });
    if (f.mapTool === 'box') f.mapTool = 'pick';
    A.render(false);
    A.toast(hit.length ? (d.remove ? 'Removed ' : 'Selected ') + hit.length + ' count' + (hit.length > 1 ? 'ies' : 'y') + '. Showing ' + document.getElementById('count').textContent.split(' open')[0] + '.' : 'No counties inside that area. Try a larger shape.');
  };
  document.addEventListener('pointerup', finish);
  document.addEventListener('pointercancel', function (e) { if (drag && e.pointerId === drag.id) { drag = null; A.render(false); } });
  document.addEventListener('click', function (e) { if (suppress) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);

  /* Region mode: hover lights up the whole region and shows its name; clicking zooms into it. */
  let tip = null, hovRg = '';
  const mkTip = function () { if (!tip) { tip = document.createElement('div'); tip.className = 'rgtip'; document.body.appendChild(tip); } return tip; };
  const unhover = function () { hovRg = ''; document.querySelectorAll('.cty.rghov').forEach(function (n) { n.classList.remove('rghov'); }); if (tip) tip.style.display = 'none'; };
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    const el = e.target.closest && e.target.closest('path.cty.rgl');
    if (!el || drag) { if (hovRg) unhover(); return; }
    const id = el.dataset.rg, r = REGION_BY[id]; if (!r) return;
    if (id !== hovRg) {
      unhover(); hovRg = id; el.ownerSVGElement.querySelectorAll('.cty.rgl[data-rg="' + id + '"]').forEach(function (n) { n.classList.add('rghov'); });
      const N = typeof regionCounts === 'function' ? regionCounts()[id] : 0, t = mkTip();
      t.innerHTML = '<b>' + r.name + '</b><span>' + r.sub + '</span><em>' + (N ? N + ' open listing' + (N > 1 ? 's' : '') + ' · ' : '') + 'Click to zoom in</em>'; t.style.display = 'block';
    }
    const t = mkTip(); t.style.left = Math.min(window.innerWidth - 250, e.clientX + 16) + 'px'; t.style.top = (e.clientY + 18) + 'px';
  });
  document.addEventListener('pointerleave', function (e) { if (e.target === document) unhover(); }, true);
  /* Choosing a region (map click, legend chip or dropdown) zooms the map to fit it; All of Texas zooms back out. */
  const rgBox = {};
  const boxOf = function (id) {
    if (rgBox[id]) return rgBox[id]; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    REGION_BY[id].counties.forEach(function (n) { const d = TX_PATHS[n]; if (!d) return; const nums = d.match(/-?\d+\.?\d*/g).map(Number); for (let i = 0; i + 1 < nums.length; i += 2) { x0 = Math.min(x0, nums[i]); x1 = Math.max(x1, nums[i]); y0 = Math.min(y0, nums[i + 1]); y1 = Math.max(y1, nums[i + 1]); } });
    return (rgBox[id] = { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 });
  };
  const focusRegion = function (svg, id) {
    const v = view();
    if (!id || id === 'All' || !REGION_BY[id]) { zt = { svg: svg, w: VW, c: { x: VW / 2, y: VH / 2 } }; }
    else { const b = boxOf(id), w = Math.max(VW / 14, Math.min(VW, Math.max(b.w * 1.18, b.h * 1.18 * VW / VH))), h = w * VH / VW, x = Math.max(0, Math.min(VW - w, b.cx - w / 2)), y = Math.max(0, Math.min(VH - h, b.cy - h / 2)); zt = { svg: svg, w: w, c: { x: x + w / 2, y: y + h / 2 } }; }
    clearTimeout(timer); svg.classList.add('zooming'); if (!raf) raf = requestAnimationFrame(step);
  };
  const _renderRg = A.render;
  /* The hero map opens into a larger panel whenever it is zoomed in or a region/county is chosen. */
  const syncBig = function () {
    const hc = document.querySelector('.hero-combo.tx'); if (!hc) return; const f = curF();
    const big = !!((f.region && f.region !== 'All') || (f.regions && f.regions.length) || (f.counties && f.counties.length) || (f.mapView && f.mapView.w < VW * 0.9));
    if (hc.classList.contains('map-big') !== big) { hc.classList.toggle('map-big', big); txFix(); }
  };
  A.render = function (top) {
    unhover(); _renderRg(top); syncBig();
    const f = curF(), svg = document.querySelector('svg.txmap'); if (!svg) return;
    if (f.rgSeen === undefined) { f.rgSeen = f.region || 'All'; return; }
    if (f.rgSeen !== (f.region || 'All')) { f.rgSeen = f.region || 'All'; focusRegion(svg, f.rgSeen); }
  };
})();
