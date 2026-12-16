/* Texas county map: zoom (scroll, trackpad pinch, two-finger pinch, + / − buttons), move (drag, or two fingers on a phone), pick regions, counties and number circles.
   Scrolling the page never gets stuck on the map: a scroll that starts off the map keeps scrolling the page, and scrolling down on a map that is already all the way out scrolls the page.
   On phones one finger always scrolls the page (and taps pick); two fingers move and zoom the map, so pinching no longer zooms the whole website. */
(function () {
  A.coarse = function () { try { return matchMedia('(hover: none) and (pointer: coarse)').matches; } catch (e) { return false; } };
  /* Labels: one size for every county on screen, never larger than fits inside the smallest county in view.
     If that size would be too small to read, no county labels show at all. Once labels show, every county in view has one, fully inside its borders. */
  const LABEL_MAX = 16, LABEL_MIN = 10, LABEL_SMALL = 6.5, LABEL_SMALL_MAX = 11, BADGE_PX = A.coarse() ? 15 : 14, WPP_FALLBACK = 0.62;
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
  /* Number circles keep a fixed pixel size, so nearby ones are pushed apart until no two touch (a thin line shows where each really is).
     Returns where each circle ended up (map units) so county names can stay clear of them. */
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
    return P.map(function (q) {
      const x = q.x / ppu, y = q.y / ppu, c = q.g.querySelector('circle'), t = q.g.querySelector('text');
      c.setAttribute('r', r / ppu); c.setAttribute('cx', x); c.setAttribute('cy', y); t.style.fontSize = BADGE_PX / ppu + 'px'; t.setAttribute('x', x); t.setAttribute('y', y + BADGE_PX * 0.36 / ppu);
      if (Math.hypot(x - q.ox, y - q.oy) * ppu > r + 2) {
        const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); ln.setAttribute('class', 'stlead'); ln.setAttribute('x1', q.ox); ln.setAttribute('y1', q.oy); ln.setAttribute('x2', x); ln.setAttribute('y2', y); ln.setAttribute('pointer-events', 'none'); ln.style.strokeWidth = 1.5 / ppu + 'px'; q.g.parentNode.insertBefore(ln, q.g);
      }
      return { x: x, y: y, r: (r + 3) / ppu };
    });
  };
  /* Price pins (Map page): fixed pixel size, each sits just above its real spot (small dot).
     Pins that would overlap at this zoom are gathered into one numbered circle; click or tap it to zoom in until they separate.
     At the closest zoom nothing is gathered, overlapping pins are nudged apart instead. */
  const PIN_H = 28, NOCLUS_W = 800 / 7, SVGNS = 'http://www.w3.org/2000/svg';
  const pinW = function (g) { return g.querySelector('text').textContent.length * 8.3 + 20; };
  const placePins = function (svg, ppu) {
    const layer = svg.querySelector('#lpins'); if (!layer) return [];
    layer.querySelectorAll('.lclus').forEach(function (n) { n.remove(); });
    const ps = [].slice.call(layer.querySelectorAll('.lpin')); if (!ps.length) return [];
    const H = PIN_H, v = view(), atMax = v.w <= NOCLUS_W + 0.5; /* zoomed in this close, pins are nudged apart instead of gathered */
    const A0 = ps.map(function (g) { g.style.display = ''; return { g: g, id: g.dataset.id, ux: +g.dataset.cx, uy: +g.dataset.cy, ox: +g.dataset.cx * ppu, oy: +g.dataset.cy * ppu, w: pinW(g), on: g.classList.contains('on') }; });
    /* group pins whose price tags would overlap (the selected pin always stays on its own) */
    const par = A0.map(function (q, i) { return i; }), root = function (i) { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
    if (!atMax) for (let i = 0; i < A0.length; i++) for (let j = i + 1; j < A0.length; j++) {
      const a = A0[i], b = A0[j]; if (a.on || b.on) continue;
      if (Math.abs(a.ox - b.ox) < (a.w + b.w) / 2 + 4 && Math.abs(a.oy - b.oy) < H + 4) par[root(i)] = root(j);
    }
    const groups = {}; A0.forEach(function (q, i) { (groups[root(i)] = groups[root(i)] || []).push(q); });
    const P = [], clusters = [];
    Object.keys(groups).forEach(function (k) {
      const m = groups[k];
      if (m.length === 1) { const q = m[0]; P.push({ g: q.g, ox: q.ox, oy: q.oy, w: q.w, x: q.ox, y: q.oy - H / 2 - 9 }); return; }
      m.forEach(function (q) { q.g.style.display = 'none'; });
      let sx = 0, sy = 0; m.forEach(function (q) { sx += q.ox; sy += q.oy; });
      clusters.push({ m: m, x: sx / m.length, y: sy / m.length });
    });
    for (let pass = 0; pass < 80; pass++) {
      let moved = false;
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        const dx = P[j].x - P[i].x, dy = P[j].y - P[i].y, ox = (P[i].w + P[j].w) / 2 + 3 - Math.abs(dx), oy = H + 3 - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue; moved = true;
        if (oy <= ox) { const mv = oy / 2 + 0.3, sg = dy >= 0 ? 1 : -1; P[i].y -= sg * mv; P[j].y += sg * mv; } else { const mv = ox / 2 + 0.3, sg = dx >= 0 ? 1 : -1; P[i].x -= sg * mv; P[j].x += sg * mv; }
      }
      if (!moved) break;
    }
    const u = 1 / ppu;
    P.forEach(function (q) {
      const g = q.g, r = g.querySelector('rect'), t = g.querySelector('text'), d = g.querySelector('circle'), l = g.querySelector('line');
      r.setAttribute('x', (q.x - q.w / 2) * u); r.setAttribute('y', (q.y - H / 2) * u); r.setAttribute('width', q.w * u); r.setAttribute('height', H * u); r.setAttribute('rx', 6 * u); r.setAttribute('ry', 6 * u);
      t.style.fontSize = 15 * u + 'px'; t.setAttribute('x', q.x * u); t.setAttribute('y', (q.y + 5.2) * u);
      d.setAttribute('cx', q.ox * u); d.setAttribute('cy', q.oy * u); d.setAttribute('r', 3.2 * u);
      l.setAttribute('x1', q.ox * u); l.setAttribute('y1', q.oy * u); l.setAttribute('x2', q.x * u); l.setAttribute('y2', (q.y + H / 2) * u); l.style.strokeWidth = 1.5 * u + 'px'; r.style.strokeWidth = 1.2 * u + 'px';
      /* a spot dot that would land on another pin's price tag is left out (its line still points to the spot) */
      d.style.display = P.some(function (o) { return o !== q && Math.abs(o.x - q.ox) < o.w / 2 + 3 && Math.abs(o.y - q.oy) < H / 2 + 3; }) ? 'none' : '';
    });
    const noun = (TERM_META[A.S.f.term] || {}).noun || 'leases';
    clusters.forEach(function (c) {
      const n = c.m.length, rad = (n < 10 ? 17 : 20), g = document.createElementNS(SVGNS, 'g');
      g.setAttribute('class', 'lclus'); g.setAttribute('data-act', 'clus-zoom'); g.setAttribute('data-ids', c.m.map(function (q) { return q.id; }).join(','));
      g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0'); g.setAttribute('aria-label', n + ' ' + noun + ' here. Activate to zoom in and see each one.');
      g.innerHTML = '<circle class="lc-ring" cx="' + c.x * u + '" cy="' + c.y * u + '" r="' + (rad + 5) * u + '"/><circle class="lc-dot" cx="' + c.x * u + '" cy="' + c.y * u + '" r="' + rad * u + '" style="stroke-width:' + 2.5 * u + 'px"/><text class="lc-t" x="' + c.x * u + '" y="' + (c.y + 5.4) * u + '" text-anchor="middle" pointer-events="none" style="font-size:' + 15 * u + 'px">' + n + '</text>';
      layer.insertBefore(g, layer.firstChild);
    });
    ps.filter(function (g) { return g.classList.contains('on'); }).forEach(function (g) { layer.appendChild(g); });
    const hot = document.querySelector('.mp-cards .lcard:hover'); if (hot) markPin(hot.id.replace('card-', ''));
    return clusters.map(function (c) { return { x: c.x * u, y: c.y * u, r: 24 * u }; });
  };
  /* light up a pin (or the numbered circle holding it) while its card in the list is pointed at */
  const markPin = function (id) {
    document.querySelectorAll('.lpin.hot, .lclus.hot').forEach(function (g) { g.classList.remove('hot'); });
    if (!id) return; const s = String(id);
    document.querySelectorAll('.lpin').forEach(function (g) { if (g.dataset.id === s && g.style.display !== 'none') { g.classList.add('hot'); g.parentNode.appendChild(g); } });
    document.querySelectorAll('.lclus').forEach(function (g) { if (g.dataset.ids.split(',').indexOf(s) >= 0) g.classList.add('hot'); });
  };
  A.markPin = markPin;
  const txFixLite = function (svg, ppu) { return placeBadges(svg, ppu, {}).concat(placePins(svg, ppu)); };
  const txFix = function (lite) {
    document.querySelectorAll('svg.txmap').forEach(function (svg) {
      const vb = svg.getAttribute('viewBox').split(' ').map(Number), rc = svg.getBoundingClientRect(), ppu = Math.min(rc.width / vb[2], rc.height / vb[3] || 1e9); if (!ppu || !isFinite(ppu)) return;
      if (lite) { txFixLite(svg, ppu); return; }
      placePins(svg, ppu);
      const labs = [].slice.call(svg.querySelectorAll('.clab')); if (!labs.length) { placeBadges(svg, ppu, {}); return; }
      const SHIFT_LIVE = -9; let fs = LABEL_MAX;
      const own = {}, shiftOf = {}; labs.forEach(function (t) { const n = t.dataset.c; let sh = t.dataset.live ? SHIFT_LIVE : 0, f0 = fitPx(n, ppu, sh); if (t.dataset.live && f0 < LABEL_SMALL) { sh = 0; f0 = fitPx(n, ppu, 0); } own[n] = f0; shiftOf[n] = sh; fs = Math.min(fs, f0); });
      /* One size for every label when it is readable. When a region is zoomed to fit the map, many counties are small, so each county then gets the largest name that fits inside its own borders (no smaller than LABEL_SMALL px); a county too tiny for that stays unlabeled until you zoom further. */
      const uniform = fs >= LABEL_MIN && !labs.some(function (t) { return shiftOf[t.dataset.c] === 0 && t.dataset.live; });
      const livePos = {}, box = {};
      labs.forEach(function (t) {
        let sz = uniform ? fs : Math.min(own[t.dataset.c], LABEL_SMALL_MAX); const forced = !uniform && t.dataset.live && sz < LABEL_SMALL; if (forced) sz = LABEL_SMALL; /* counties with open leases always keep their name */ const show = forced || sz >= (uniform ? LABEL_MIN : LABEL_SMALL);
        t.style.display = show ? '' : 'none'; if (!show) return;
        const g = geo(t.dataset.c), live = !!t.dataset.live, cy = g.best.y + (shiftOf[t.dataset.c] || (forced ? 9 : 0)) / ppu;
        t.style.fontSize = sz / ppu + 'px'; t.style.strokeWidth = (sz > 11.5 ? 3 : 2.2) / ppu + 'px'; t.setAttribute('x', g.best.x); t.setAttribute('y', cy + 0.36 * sz / ppu);
        box[t.dataset.c] = { x: g.best.x, y: cy, hw: (g.w * sz / 1.06 / 2 + 1) / ppu, hh: (sz * 0.62) / ppu };
        if (live) livePos[t.dataset.c] = { x: g.best.x, y: shiftOf[t.dataset.c] ? cy + (0.6 * sz + 15) / ppu : g.best.y - 4 / ppu };
      });
      const spots = placeBadges(svg, ppu, livePos).concat([].slice.call(svg.querySelectorAll('.lpin')).filter(function (g) { return g.style.display !== 'none'; }).map(function (g) { const r = g.querySelector('rect'); return { rx: +r.getAttribute('x'), ry: +r.getAttribute('y'), rw: +r.getAttribute('width'), rh: +r.getAttribute('height') }; }));
      /* A name that would sit under a number circle or a price pin, or be cut off by the edge of the map, is left out (point at the county to see its name). */
      const x0 = vb[0], y0 = vb[1], x1 = vb[0] + vb[2], y1 = vb[1] + vb[3];
      labs.forEach(function (t) {
        if (t.style.display === 'none') return; const b = box[t.dataset.c]; if (!b) return;
        if (b.x - b.hw < x0 || b.x + b.hw > x1 || b.y - b.hh < y0 || b.y + b.hh > y1) { t.style.display = 'none'; return; }
        const hit = spots.some(function (s) {
          if (s.rw != null) return b.x + b.hw > s.rx && b.x - b.hw < s.rx + s.rw && b.y + b.hh > s.ry && b.y - b.hh < s.ry + s.rh;
          const dx = Math.max(Math.abs(s.x - b.x) - b.hw, 0), dy = Math.max(Math.abs(s.y - b.y) - b.hh, 0); return dx * dx + dy * dy < s.r * s.r;
        });
        if (hit) t.style.display = 'none';
      });
    });
  };
  const _renderTx = A.render; A.render = function (top) { _renderTx(top); txFix(); };
  let rzT = null; window.addEventListener('resize', function () { clearTimeout(rzT); rzT = setTimeout(function () { txFix(); }, 80); }); window.txFix = txFix; setTimeout(txFix, 0);

  const VW = 800, VH = 750, MINW = VW / 14;
  const view = function () { const f = curF(); return f.mapView || (f.mapView = { x: 0, y: 0, w: VW, h: VH }); };
  const clamp = function (v) { v.w = Math.max(MINW, Math.min(VW, v.w)); v.h = v.w * VH / VW; v.x = Math.max(0, Math.min(VW - v.w, v.x)); v.y = Math.max(0, Math.min(VH - v.h, v.y)); };
  const setVB = function (svg, v) { svg.setAttribute('viewBox', v.x.toFixed(2) + ' ' + v.y.toFixed(2) + ' ' + v.w.toFixed(2) + ' ' + v.h.toFixed(2)); };
  const toUser = function (svg, e) { const p = new DOMPoint(e.clientX != null ? e.clientX : e.x, e.clientY != null ? e.clientY : e.y).matrixTransform(svg.getScreenCTM().inverse()); return { x: p.x, y: p.y }; };
  const mapSvg = function () { return document.querySelector('svg.txmap'); };

  /* ---------- redraw only the map (not the whole page) after a zoom or move ---------- */
  let lastPt = null; /* where the mouse last was, so hover highlights come back after a redraw */
  const refreshMap = function () {
    const svg = mapSvg(); if (!svg || typeof texasMapHtml !== 'function') { A.render(false); return; }
    const wrap = svg.closest('.txwrap'), page = !!(wrap && wrap.classList.contains('pagemap'));
    const tmp = document.createElement('div'); tmp.innerHTML = texasMapHtml(false, '', page ? { L: filtered() } : undefined);
    const nsvg = tmp.querySelector('svg.txmap'); if (!nsvg || !wrap) { A.render(false); return; }
    const fk = A.focusKey ? A.focusKey() : null;
    svg.replaceWith(nsvg);
    const ot = wrap.querySelector('.maptools'), nt = tmp.querySelector('.maptools'); if (ot && nt) ot.replaceWith(nt);
    const oh = wrap.parentNode.querySelector('.maphint'), nh = tmp.querySelector('.maphint'); if (oh && nh) oh.replaceWith(nh);
    if (fk) { const el = document.querySelector(fk); if (el) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } } }
    syncBig(lastPt, true); txFix(); rehover();
  };
  A.refreshMap = refreshMap;
  let timer = null, drag = null, suppress = false;
  const later = function () { clearTimeout(timer); timer = setTimeout(refreshMap, 120); };
  const quiet = function (ms) { suppress = true; clearTimeout(quiet.t); quiet.t = setTimeout(function () { suppress = false; }, ms || 60); };

  /* ---------- the hero map opens into a wider panel when you zoom in or pick a region or county ---------- */
  const wantBig = function () { const f = curF(); return !!((f.region && f.region !== 'All') || (f.regions && f.regions.length) || (f.counties && f.counties.length) || f.mapBig); };
  A.mapIsBig = wantBig;
  /* Growing or shrinking keeps the map's scale and the spot under the pointer where they were, so nothing jumps while you zoom: the bigger panel just shows more around it. */
  const syncBig = function (anchor, settle) {
    const hc = document.querySelector('.hero-combo.tx'); if (!hc) return false;
    const big = wantBig(); if (hc.classList.contains('map-big') === big) return false;
    if (!big && !settle) return false; /* only shrink once a gesture has ended */
    const svg = hc.querySelector('svg.txmap'), r0 = svg ? svg.getBoundingClientRect() : null;
    hc.classList.toggle('map-big', big);
    if (svg && r0 && r0.width) {
      const r1 = svg.getBoundingClientRect(), v = view(), full = v.w >= VW - 0.5;
      const ax = anchor ? anchor.x : r0.left + r0.width / 2, ay = anchor ? anchor.y : r0.top + r0.height / 2;
      const ux = v.x + (ax - r0.left) / r0.width * v.w, uy = v.y + (ay - r0.top) / r0.height * v.h;
      let rx = (ax - r1.left) / r1.width, ry = (ay - r1.top) / r1.height; if (rx < 0 || rx > 1 || ry < 0 || ry > 1) { rx = (ax - r0.left) / r0.width; ry = (ay - r0.top) / r0.height; }
      if (!full) {
        /* same scale if the map has room to show more around; near the edge of Texas, zoom in just enough that the spot under the pointer can stay put */
        let w = Math.min(VW, v.w * r1.width / r0.width); const k = VH / VW, e = 1e-6;
        w = Math.min(w, ux / Math.max(rx, e), (VW - ux) / Math.max(1 - rx, e), uy / Math.max(ry, e) / k, (VH - uy) / Math.max(1 - ry, e) / k);
        v.w = Math.max(MINW, w); v.h = v.w * k;
      }
      v.x = ux - rx * v.w; v.y = uy - ry * v.h; clamp(v); setVB(svg, v);
    }
    txFix(true); return true;
  };

  /* ---------- smooth zoom: wheel, pinch and buttons set a target; a short ease moves the view there ---------- */
  let zt = null, raf = 0;
  const step = function () {
    raf = 0; if (!zt) return; const v = view(), svg = mapSvg(); if (!svg) { zt = null; return; }
    v.w += (zt.w - v.w) * 0.22; if (Math.abs(zt.w - v.w) < zt.w * 0.004) v.w = zt.w;
    v.h = v.w * VH / VW;
    if (zt.c) { const cx = v.x + v.w / 2 + (zt.c.x - (v.x + v.w / 2)) * 0.22, cy = v.y + v.h / 2 + (zt.c.y - (v.y + v.h / 2)) * 0.22; v.x = cx - v.w / 2; v.y = cy - v.h / 2; }
    else { setVB(svg, v); const u = toUser(svg, zt.s); v.x += zt.p.x - u.x; v.y += zt.p.y - u.y; } /* keep the spot under the pointer fixed */
    clamp(v); setVB(svg, v); txFix(true);
    zt.n = (zt.n || 0) + 1;
    if (zt.n > 120 || (v.w === zt.w && (!zt.c || Math.hypot(zt.c.x - (v.x + v.w / 2), zt.c.y - (v.y + v.h / 2)) < 1))) { zt = null; if (v.w >= VW - 0.5 && !curF().counties.length) curF().mapBig = false; later(); } else raf = requestAnimationFrame(step);
  };
  const run = function (svg) { clearTimeout(timer); svg.classList.add('zooming'); if (!raf) raf = requestAnimationFrame(step); };
  /* zoom toward width w, keeping the map spot under screen point s where it is */
  const zoomTo = function (svg, w, s) {
    w = Math.max(MINW, Math.min(VW, w));
    if (w < VW * 0.6) curF().mapBig = true; /* the panel opens up once this zoom settles (see refreshMap), so nothing moves under the pointer mid-zoom */
    zt = { w: w, s: s, p: toUser(svg, s) }; run(svg);
  };
  /* zoom to width w centred on map point c */
  const zoomCenter = function (svg, w, c) {
    w = Math.max(MINW, Math.min(VW, w)); if (w < VW * 0.6) curF().mapBig = true;
    const h = w * VH / VW; /* aim for a centre the view can actually reach, so the ease always finishes */
    zt = { w: w, c: { x: Math.max(w / 2, Math.min(VW - w / 2, c.x)), y: Math.max(h / 2, Math.min(VH - h / 2, c.y)) }, n: 0 }; run(svg);
  };

  /* Wheel and trackpad. Plain scroll zooms the map, a trackpad pinch (which arrives as Ctrl + scroll) zooms the map too.
     A scroll that began off the map keeps scrolling the page, and scrolling down on a map that is all the way out scrolls the page. */
  let pageWheelAt = -1e9, mapWheelAt = -1e9;
  document.addEventListener('wheel', function (e) {
    const svg = e.target.closest && e.target.closest('svg.txmap');
    if (!svg) { pageWheelAt = e.timeStamp; return; }
    const pinchy = e.ctrlKey; /* trackpad pinch */
    if (!pinchy && e.timeStamp - pageWheelAt < 400) { pageWheelAt = e.timeStamp; return; } /* page scroll in progress: let it carry on over the map */
    const dyRaw = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1);
    if (!pinchy && Math.abs(e.deltaX) > Math.abs(dyRaw) * 1.2) { pageWheelAt = e.timeStamp; return; } /* sideways swipe: not a zoom */
    const v = view(), outward = dyRaw > 0, lockedToMap = e.timeStamp - mapWheelAt < 300;
    if (!pinchy && outward && !lockedToMap && !zt && v.w >= VW - 0.5) { pageWheelAt = e.timeStamp; return; } /* already all the way out: scroll the page */
    e.preventDefault(); mapWheelAt = e.timeStamp;
    const dy = Math.max(-60, Math.min(60, dyRaw)), base = zt ? zt.w : v.w;
    zoomTo(svg, base * Math.exp(dy * (pinchy ? 0.012 : 0.0018)), { x: e.clientX, y: e.clientY });
  }, { passive: false });
  /* Safari's own trackpad pinch over the map should zoom the map, not the page */
  ['gesturestart', 'gesturechange'].forEach(function (k) { document.addEventListener(k, function (e) { if (e.target && e.target.closest && e.target.closest('svg.txmap')) e.preventDefault(); }, { passive: false }); });

  /* Keyboard: arrow keys move the map while it has focus; plain + / − / 0 zoom it while it is on screen (Ctrl or Cmd + / − stays the browser's page zoom). */
  const onScreen = function (svg) { const r = svg.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tg = e.target, tag = tg && tg.tagName; if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tg && tg.isContentEditable)) return;
    const arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (arrow && tg && tg.closest && tg.closest('svg.txmap')) { /* only while the map itself has focus, so the arrow keys still scroll the page */
      const v = view(); if (v.w >= VW - 1) return; e.preventDefault(); v.x += arrow[0] * v.w * 0.2; v.y += arrow[1] * v.h * 0.2; clamp(v); setVB(mapSvg(), v); later(); return;
    }
    const k = e.key, id = (k === '+' || k === '=') ? 'in' : (k === '-' || k === '_') ? 'out' : k === '0' ? 'reset' : null;
    const svg = mapSvg(); if (!id || !svg || !onScreen(svg)) return;
    e.preventDefault(); A.ACT['map-zoom']({ dataset: { id: id } });
  });
  A.ACT['map-zoom'] = function (t) {
    const svg = mapSvg(), v = view(), id = t.dataset.id; if (!svg) return;
    if (id === 'reset') { curF().mapBig = !!curF().counties.length; zoomCenter(svg, VW, { x: VW / 2, y: VH / 2 }); return; }
    const r = svg.getBoundingClientRect(), base = zt ? zt.w : v.w;
    zoomTo(svg, id === 'in' ? base / 1.6 : base * 1.6, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };

  /* ---------- mouse and pen: drag moves the map; with Drag to select on, a drag paints counties; Shift + drag draws a box ---------- */
  const inside = function (d, c) {
    if (d.mode === 'box') return c[0] >= Math.min(d.a.x, d.b.x) && c[0] <= Math.max(d.a.x, d.b.x) && c[1] >= Math.min(d.a.y, d.b.y) && c[1] <= Math.max(d.a.y, d.b.y);
    const r = Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y); return Math.hypot(c[0] - d.a.x, c[1] - d.a.y) <= r;
  };
  const names = function (d) { return Object.keys(TX_CENTERS).filter(function (n) { return !d.locked[n] && inside(d, TX_CENTERS[n]); }); };
  const overlay = function (d) {
    let el = d.svg.querySelector('#txsel');
    if (!el) { el = document.createElementNS(SVGNS, d.mode === 'box' ? 'rect' : 'circle'); el.id = 'txsel'; el.setAttribute('class', 'txsel'); el.setAttribute('pointer-events', 'none'); d.svg.appendChild(el); }
    if (d.mode === 'box') { el.setAttribute('x', Math.min(d.a.x, d.b.x)); el.setAttribute('y', Math.min(d.a.y, d.b.y)); el.setAttribute('width', Math.abs(d.b.x - d.a.x)); el.setAttribute('height', Math.abs(d.b.y - d.a.y)); }
    else { el.setAttribute('cx', d.a.x); el.setAttribute('cy', d.a.y); el.setAttribute('r', Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y)); }
    const hit = {}; names(d).forEach(function (n) { hit[n] = 1; });
    d.svg.querySelectorAll('.cty').forEach(function (p) { p.classList.toggle('pre', !!hit[p.dataset.id]); });
  };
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
    const svg = e.target.closest && e.target.closest('svg.txmap'); if (!svg || e.button !== 0 || pinch) return;
    const v = view(), box = e.shiftKey, first = e.target.closest && e.target.closest('path.cty'), paint = !box && !e.altKey && (curF().mapTool === 'pick') && !!first;
    if (e.pointerType === 'touch' && !paint) return; /* on touch screens one finger scrolls the page and taps pick; two fingers move the map (see below) */
    if (e.target.closest('.lpin, .lclus, .stbadge') && !box) { /* a press on a pin or number may still turn into a drag of the map */ }
    const locked = {}; svg.querySelectorAll('.cty.rgl').forEach(function (p) { locked[p.dataset.cid] = 1; });
    drag = { svg: svg, locked: locked, onRegion: !!(first && first.classList.contains('rgl')), mode: box ? 'box' : paint ? 'paint' : 'pan', remove: false, touched: {}, adding: !(first && curF().counties.indexOf(first.dataset.id) >= 0), last: { x: e.clientX, y: e.clientY }, sx: e.clientX, sy: e.clientY, moved: false, a: toUser(svg, e), b: toUser(svg, e), v0: { x: v.x, y: v.y, w: v.w, h: v.h }, id: e.pointerId };
  });
  document.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 5) return;
      if (drag.mode === 'pan' && drag.v0.w >= VW - 0.5) { drag = null; return; } /* nothing to move when the whole state is in view */
      drag.moved = true; unhover(); try { drag.svg.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
      if (drag.mode === 'paint') { drag.last = { x: drag.sx, y: drag.sy }; touch(drag, document.elementFromPoint(drag.sx, drag.sy)); }
    }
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
    quiet(60);
    if (d.mode === 'pan') { later(); return; }
    if (d.mode === 'paint') {
      const f = curF(), ids = Object.keys(d.touched); ids.forEach(function (n) { const i = f.counties.indexOf(n); if (d.adding) { if (i < 0 && inRegions(f, n)) f.counties.push(n); } else if (i >= 0) f.counties.splice(i, 1); });
      A.render(false); A.toast(ids.length ? (d.adding ? 'Selected ' : 'Removed ') + ids.length + ' count' + (ids.length > 1 ? 'ies' : 'y') + '. Showing ' + countNow() + '.' : d.onRegion ? 'Click a region to zoom into it, then pick counties.' : 'Drag across counties to select them.'); return;
    }
    d.b = toUser(d.svg, e); const hit = names(d), f = curF();
    hit.forEach(function (n) { const i = f.counties.indexOf(n); if (d.remove) { if (i >= 0) f.counties.splice(i, 1); } else if (i < 0 && inRegions(f, n)) f.counties.push(n); });
    if (f.mapTool === 'box') f.mapTool = 'pick';
    A.render(false);
    A.toast(hit.length ? (d.remove ? 'Removed ' : 'Selected ') + hit.length + ' count' + (hit.length > 1 ? 'ies' : 'y') + '. Showing ' + countNow() + '.' : 'No counties inside that area. Try a larger shape.');
  };
  const countNow = function () { const c = document.getElementById('count'); return c ? c.textContent.split(' open')[0] : ''; };
  document.addEventListener('pointerup', finish);
  document.addEventListener('pointercancel', function (e) { if (drag && e.pointerId === drag.id) { const d = drag; drag = null; if (d.moved && d.mode !== 'pan') refreshMap(); else if (d.moved) later(); } });
  document.addEventListener('click', function (e) { if (suppress) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);

  /* ---------- touch: two fingers move and pinch-zoom the map; one finger is left to scroll the page ---------- */
  let pinch = null, hint2 = null, hint2T = null;
  const two = function (ts) { const a = ts[0], b = ts[1]; return { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2, d: Math.max(10, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)) }; };
  document.addEventListener('touchstart', function (e) {
    const svg = e.target.closest && e.target.closest('svg.txmap'); if (!svg || e.touches.length < 2) return;
    e.preventDefault(); drag = null; zt = null; unhover();
    const m = two(e.touches); pinch = { svg: svg, m: m }; svg.classList.add('zooming');
    if (m.d && !curF().mapBig) { /* phones show the map full width already; this only matters on wide touch screens */ }
  }, { passive: false });
  document.addEventListener('touchmove', function (e) {
    if (pinch) {
      if (e.touches.length < 2) return; e.preventDefault();
      const svg = pinch.svg, m = two(e.touches), v = view(), up = toUser(svg, pinch.m);
      v.w = Math.max(MINW, Math.min(VW, v.w * pinch.m.d / m.d)); v.h = v.w * VH / VW; setVB(svg, v);
      const u = toUser(svg, m); v.x += up.x - u.x; v.y += up.y - u.y; clamp(v); setVB(svg, v);
      if (v.w < VW * 0.6) curF().mapBig = true;
      pinch.m = m; txFix(true); return;
    }
    if (e.touches.length !== 1) return;
    const svg = e.target.closest && e.target.closest('svg.txmap'); if (!svg || curF().mapTool === 'pick' || view().w >= VW - 0.5) return;
    /* one finger on a zoomed-in map scrolls the page: say once in a while how to move the map instead */
    if (!hint2) { hint2 = document.createElement('div'); hint2.className = 'map2f'; hint2.setAttribute('aria-hidden', 'true'); hint2.textContent = 'Use two fingers to move or zoom the map'; document.body.appendChild(hint2); }
    const r = svg.getBoundingClientRect(); hint2.style.left = (r.left + r.width / 2) + 'px'; hint2.style.top = (r.top + Math.min(r.height, innerHeight - r.top) / 2) + 'px'; hint2.classList.add('show');
    clearTimeout(hint2T); hint2T = setTimeout(function () { hint2.classList.remove('show'); }, 1300);
  }, { passive: false });
  const endPinch = function (e) { if (!pinch || e.touches.length >= 2) return; pinch = null; quiet(400); later(); };
  document.addEventListener('touchend', endPinch); document.addEventListener('touchcancel', endPinch);

  /* ---------- hover and focus: regions light up as a whole when zoomed out; a number circle lights up its county, and a county its circle ---------- */
  let tip = null, hovKey = '';
  const mkTip = function () { if (!tip) { tip = document.createElement('div'); tip.className = 'rgtip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); } return tip; };
  const unhover = function () {
    hovKey = ''; document.querySelectorAll('.cty.rghov, .cty.bhl, .stbadge.hl').forEach(function (n) { n.classList.remove('rghov', 'bhl', 'hl'); });
    document.querySelectorAll('.bhl-ring').forEach(function (n) { n.remove(); }); if (tip) tip.style.display = 'none';
  };
  const ctyPath = function (svg, n) { return svg.querySelector('path.cty[data-id="' + CSS.escape(n) + '"], path.cty[data-cid="' + CSS.escape(n) + '"]'); };
  const ring = function (svg, p) { /* an outline of the county drawn above its neighbours, so its whole border shows */
    if (!p) return; const r = document.createElementNS(SVGNS, 'path'); r.setAttribute('class', 'bhl-ring'); r.setAttribute('d', p.getAttribute('d')); r.setAttribute('pointer-events', 'none');
    const before = svg.querySelector('.clab, .stlead, .stbadge, #lpins'); svg.insertBefore(r, before);
  };
  const noun = function (n) { const w = TERM_META[curF().term].noun; return n === 1 ? w.replace(/leases$/, 'lease').replace(/hunts$/, 'hunt') : w; };
  const placeTip = function (x, y) { const t = mkTip(); t.style.left = Math.max(8, Math.min(innerWidth - 250, x + 16)) + 'px'; t.style.top = Math.min(innerHeight - 90, y + 18) + 'px'; };
  const hoverAt = function (el, x, y) {
    if (!el || !el.closest || drag || pinch) { if (hovKey) unhover(); return; }
    const badge = el.closest('.stbadge'), reg = el.closest('path.cty.rgl'), cty = !reg && el.closest('path.cty');
    const key = badge ? 'b:' + badge.dataset.c : reg ? 'r:' + reg.dataset.rg : cty ? 'c:' + cty.dataset.id : '';
    if (!key) { if (hovKey) unhover(); return; }
    if (key !== hovKey) {
      unhover(); hovKey = key; const svg = el.ownerSVGElement || el.closest('svg'), t = mkTip();
      if (badge) {
        const n = badge.dataset.c, c = +badge.querySelector('text').textContent, p = ctyPath(svg, n), on = curF().counties.indexOf(n) >= 0;
        badge.classList.add('hl'); if (p) p.classList.add('bhl'); ring(svg, p);
        t.innerHTML = '<b>' + esc(n) + ' County</b><span>' + c + ' open ' + noun(c) + '</span><em>' + (badge.classList.contains('dim') ? 'Outside the region you picked' : on ? 'Selected. Click to remove' : 'Click to show ' + (c === 1 ? 'it' : 'them')) + '</em>'; t.style.display = 'block';
      } else if (reg) {
        const id = reg.dataset.rg, r = REGION_BY[id]; if (!r) return;
        svg.querySelectorAll('.cty.rgl[data-rg="' + id + '"]').forEach(function (n) { n.classList.add('rghov'); });
        const N = typeof regionCounts === 'function' ? regionCounts()[id] : 0;
        t.innerHTML = '<b>' + r.name + '</b><span>' + r.sub + '</span><em>' + (N ? N + ' open ' + noun(N) + ' · ' : '') + 'Click to zoom in</em>'; t.style.display = 'block';
      } else {
        const n = cty.dataset.id, b = svg.querySelector('.stbadge[data-c="' + CSS.escape(n) + '"]'); if (b) b.classList.add('hl');
        const c = (typeof countyCounts === 'function' ? countyCounts()[n] : 0) || 0, on = curF().counties.indexOf(n) >= 0, out = cty.classList.contains('dim');
        t.innerHTML = '<b>' + esc(n) + ' County</b><span>' + (c ? c + ' open ' + noun(c) : 'Nothing open here yet') + '</span>' + (out ? '<em>Outside the region you picked</em>' : on ? '<em>Selected. Click to remove</em>' : c ? '<em>Click to select</em>' : ''); t.style.display = 'block';
      }
    }
    placeTip(x, y);
  };
  const rehover = function () { if (lastPt) hoverAt(document.elementFromPoint(lastPt.x, lastPt.y), lastPt.x, lastPt.y); };
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return; lastPt = { x: e.clientX, y: e.clientY };
    hoverAt(e.target, e.clientX, e.clientY);
  });
  document.addEventListener('pointerleave', function (e) { if (e.target === document) { lastPt = null; unhover(); } }, true);
  document.addEventListener('scroll', function () { if (hovKey) unhover(); lastPt = null; }, { passive: true });
  /* keyboard focus gets the same highlight as pointing */
  document.addEventListener('focusin', function (e) {
    const el = e.target; if (!el.closest || !el.closest('svg.txmap')) return;
    if (!el.matches('.stbadge, path.cty') || !el.matches(':focus-visible')) return; const r = el.getBoundingClientRect(); /* keyboard only, not taps */ hoverAt(el, r.left + r.width / 2, r.top + r.height / 2);
  });
  document.addEventListener('focusout', function (e) { if (e.target.closest && e.target.closest('svg.txmap')) unhover(); });

  /* ---------- clicking a number circle picks its county and brings it close; clicking a pin cluster zooms until its pins separate ---------- */
  A.ACT['county-badge'] = function (t) {
    const f = curF(), n = t.dataset.id, i = f.counties.indexOf(n);
    if (i < 0 && !inRegions(f, n)) { A.toast(n + ' County is outside the region you picked. Clear the region to add it.'); return; }
    if (i >= 0) { f.counties.splice(i, 1); A.render(false); A.toast('Removed ' + n + ' County. Showing ' + countNow() + '.'); return; }
    f.counties.push(n); f.mapBig = true; A.render(false);
    const svg = mapSvg(), c = TX_CENTERS[n], v = view(); if (!svg || !c) return;
    const w = Math.min(v.w, VW / (COUNTY_K * 1.35)), visible = c[0] > v.x + v.w * 0.1 && c[0] < v.x + v.w * 0.9 && c[1] > v.y + v.h * 0.1 && c[1] < v.y + v.h * 0.9;
    if (v.w > w + 1 || !visible) zoomCenter(svg, w, { x: c[0], y: c[1] });
    A.toast('Showing ' + countNow() + ' in ' + n + ' County. Click its number again to remove it.');
  };
  A.ACT['clus-zoom'] = function (t) {
    const svg = mapSvg(); if (!svg) return; const ids = t.dataset.ids.split(','), ppu = svg.getBoundingClientRect().width / view().w;
    const m = ids.map(function (id) { const g = svg.querySelector('.lpin[data-id="' + id + '"]'); return g ? { x: +g.dataset.cx, y: +g.dataset.cy, w: pinW(g) } : null; }).filter(Boolean); if (!m.length) return;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, need = 0; m.forEach(function (q) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); });
    /* how close we must zoom for every pair to stop overlapping */
    for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) { const dx = Math.abs(m[i].x - m[j].x), dy = Math.abs(m[i].y - m[j].y), px = dx ? ((m[i].w + m[j].w) / 2 + 6) / dx : 1e9, py = dy ? (PIN_H + 6) / dy : 1e9; need = Math.max(need, Math.min(px, py)); }
    const rect = svg.getBoundingClientRect(), wPx = Math.min(rect.width, rect.height * VW / VH), v = view();
    let w = need ? wPx / need : MINW; w = Math.max(NOCLUS_W, Math.min(w, Math.max((x1 - x0) * 1.5, (y1 - y0) * 1.5 * VW / VH, MINW), v.w / 1.4));
    zoomCenter(svg, w, { x: (x0 + x1) / 2, y: (y0 + y1) / 2 - 6 });
  };

  /* Choosing a region (map click, legend chip or dropdown) zooms the map to fit it; All of Texas zooms back out. */
  const rgBox = {};
  const boxOf = function (id) {
    if (rgBox[id]) return rgBox[id]; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    REGION_BY[id].counties.forEach(function (n) { const d = TX_PATHS[n]; if (!d) return; const nums = d.match(/-?\d+\.?\d*/g).map(Number); for (let i = 0; i + 1 < nums.length; i += 2) { x0 = Math.min(x0, nums[i]); x1 = Math.max(x1, nums[i]); y0 = Math.min(y0, nums[i + 1]); y1 = Math.max(y1, nums[i + 1]); } });
    return (rgBox[id] = { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 });
  };
  const focusRegion = function (svg, id) {
    if (!id || id === 'All' || !REGION_BY[id]) { zoomCenter(svg, VW, { x: VW / 2, y: VH / 2 }); return; }
    const b = boxOf(id), w = Math.max(MINW, Math.min(VW, Math.max(b.w * 1.12, b.h * 1.12 * VW / VH))), h = w * VH / VW, x = Math.max(0, Math.min(VW - w, b.cx - w / 2)), y = Math.max(0, Math.min(VH - h, b.cy - h / 2));
    zoomCenter(svg, w, { x: x + w / 2, y: y + h / 2 });
  };
  const _renderRg = A.render;
  A.render = function (top) {
    unhover(); _renderRg(top); syncBig(null, true);
    const f = curF(), svg = mapSvg(); if (!svg) return;
    if (zt) run(svg); /* a zoom that was running carries on in the redrawn map */
    if (f.rgSeen === undefined) { f.rgSeen = f.region || 'All'; } else if (f.rgSeen !== (f.region || 'All')) { f.rgSeen = f.region || 'All'; focusRegion(svg, f.rgSeen); }
    rehover();
  };
})();
