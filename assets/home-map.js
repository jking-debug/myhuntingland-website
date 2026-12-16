/* Home page map: every open sample listing by region. All listings show until a type is picked. */
(function () {
  var svg = document.getElementById('hm-svg'), side = document.getElementById('hm-side'), tip = document.getElementById('hm-tip');
  if (!svg || typeof TX_PATHS === 'undefined' || typeof TX_REGIONS === 'undefined' || typeof HOME_LISTINGS === 'undefined') return;
  var NS = 'http://www.w3.org/2000/svg', kind = 'all', sel = null;
  var KIND = { lease: 'Hunting lease', day: 'Day hunt', lodging: 'Lodging hunt' };
  var PLURAL = { all: 'open listings', lease: 'hunting leases', day: 'day hunts', lodging: 'lodging hunts' };
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function box(d) {
    var n = d.match(/-?\d+\.?\d*/g).map(Number), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (var i = 0; i + 1 < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); }
    return [(x0 + x1) / 2, (y0 + y1) / 2];
  }
  function shown() { return HOME_LISTINGS.filter(function (l) { return kind === 'all' || l.kind === kind; }); }
  function byRegion() {
    var m = {}; shown().forEach(function (l) { var r = REGION_OF[l.county]; if (r) (m[r] = m[r] || []).push(l); }); return m;
  }
  /* region centers: average of county centers */
  var center = {};
  TX_REGIONS.forEach(function (r) {
    var sx = 0, sy = 0, n = 0;
    r.counties.forEach(function (c) { if (TX_PATHS[c]) { var p = box(TX_PATHS[c]); sx += p[0]; sy += p[1]; n++; } });
    center[r.id] = [sx / n, sy / n];
  });
  center.south && (center.south[1] += 8);
  /* draw counties once */
  var gC = document.createElementNS(NS, 'g'), gN = document.createElementNS(NS, 'g'), paths = {};
  Object.keys(TX_PATHS).forEach(function (c) {
    var r = REGION_OF[c], p = document.createElementNS(NS, 'path');
    p.setAttribute('d', TX_PATHS[c]); p.setAttribute('class', 'hm-c'); p.dataset.r = r || '';
    p.style.fill = r ? REGION_BY[r].color : '#c9c3b4';
    gC.appendChild(p); (paths[r] = paths[r] || []).push(p);
  });
  svg.appendChild(gC); svg.appendChild(gN);
  function draw() {
    var m = byRegion(), list = shown();
    document.querySelectorAll('.hm-chips button').forEach(function (b) {
      var k = b.dataset.k; b.setAttribute('aria-pressed', k === kind ? 'true' : 'false');
      b.querySelector('b').textContent = HOME_LISTINGS.filter(function (l) { return k === 'all' || l.kind === k; }).length;
    });
    Object.keys(paths).forEach(function (r) {
      var on = !!m[r]; paths[r].forEach(function (p) { p.classList.toggle('dim', !on); p.classList.toggle('sel', sel === r); });
    });
    gN.innerHTML = '';
    TX_REGIONS.forEach(function (r) {
      var n = (m[r.id] || []).length; if (!n) return;
      var c = center[r.id], g = document.createElementNS(NS, 'g'), k = Math.min(2.2, Math.max(1, 560 / (svg.getBoundingClientRect().width || 560))), rad = (n > 9 ? 21 : 18) * k;
      g.setAttribute('class', 'hm-n' + (sel === r.id ? ' sel' : '')); g.dataset.r = r.id; g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
      g.setAttribute('aria-label', r.name + ': ' + n + ' ' + PLURAL[kind]);
      g.innerHTML = '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + rad + '"/><text x="' + c[0] + '" y="' + (c[1] + 6 * k) + '" font-size="' + (17 * k) + '">' + n + '</text>';
      gN.appendChild(g);
    });
    if (sel && m[sel]) {
      var R = REGION_BY[sel], items = m[sel];
      side.innerHTML = '<button type="button" class="hm-back">All regions</button><h3>' + esc(R.name) + '</h3><p class="hm-count">' + items.length + ' ' + PLURAL[kind] + '</p><ul class="hm-list">' +
        items.map(function (l) {
          return '<li><a href="/demo/#market-listing-' + encodeURIComponent(l.id) + '"><span class="hm-k hm-' + l.kind + '">' + KIND[l.kind] + '</span><strong>' + esc(l.name) + '</strong><small>' + esc(l.town) + ', ' + esc(l.county) + ' County' + (l.acres ? ' · ' + Number(l.acres).toLocaleString() + ' acres' : '') + '</small></a></li>';
        }).join('') + '</ul>';
    } else {
      sel = null;
      var regs = TX_REGIONS.filter(function (r) { return m[r.id]; }).sort(function (a, b) { return m[b.id].length - m[a.id].length; });
      side.innerHTML = '<h3>' + list.length + ' ' + PLURAL[kind] + '</h3><p class="hm-count">Pick a region to see what is open there.</p><ul class="hm-regs">' +
        regs.map(function (r) { return '<li><button type="button" data-r="' + r.id + '"><i data-c="' + r.color + '"></i>' + esc(r.name) + '<b>' + m[r.id].length + '</b></button></li>'; }).join('') + '</ul>' +
        '<div class="hm-go"><a class="btn btn-primary" href="/demo/#market-search">Find a lease</a><a class="btn btn-ghost" href="/demo/#market-dayhunts">Find a day hunt</a></div>';
      side.querySelectorAll('i[data-c]').forEach(function (i) { i.style.background = i.dataset.c; });
    }
  }
  function pick(r) { sel = (sel === r) ? null : r; draw(); }
  document.querySelectorAll('.hm-chips button').forEach(function (b) { b.addEventListener('click', function () { kind = b.dataset.k; if (sel && !byRegion()[sel]) sel = null; draw(); }); });
  svg.addEventListener('click', function (e) { var t = e.target.closest('[data-r]'); if (t && t.dataset.r && byRegion()[t.dataset.r]) pick(t.dataset.r); });
  svg.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.r) { e.preventDefault(); pick(e.target.dataset.r); } });
  side.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.classList.contains('hm-back')) { sel = null; draw(); } else if (b.dataset.r) pick(b.dataset.r); });
  svg.addEventListener('mousemove', function (e) {
    var t = e.target.closest('[data-r]'); if (!t || !t.dataset.r) { tip.hidden = true; return; }
    var r = REGION_BY[t.dataset.r], n = (byRegion()[r.id] || []).length, wrap = svg.parentNode.getBoundingClientRect();
    tip.innerHTML = '<b>' + esc(r.name) + '</b><span>' + (n ? n + ' ' + PLURAL[kind] + ' · click to see them' : 'Nothing open here yet') + '</span>';
    tip.hidden = false; tip.style.left = (e.clientX - wrap.left + 14) + 'px'; tip.style.top = (e.clientY - wrap.top + 14) + 'px';
  });
  svg.addEventListener('mouseleave', function () { tip.hidden = true; });
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(draw, 150); });
  draw();
})();
