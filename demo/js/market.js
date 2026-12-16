/* Public marketplace (hunter-facing). */

function ownListing() {
  const S = A.S, r = S.ranch, d = S.draft || {};
  return {
    id: 100, own: true, name: r.name, town: r.town, drive: r.drive, driveMin: r.driveMin, cityIsTown: r.cityIsTown, city: r.city, cityMiles: r.cityMiles, cityMin: r.cityMin, acres: r.acres, price: d.price || r.price, type: 'Individual',
    open: r.open, total: r.capacity, species: r.species, exotics: r.exotics || [],
    amen: ['Lodge', 'Electricity', 'Water'], fence: r.fence, season: r.season,
    avail: d.avail || 'Jan 1, 2027', days: 0, pal: 1, scene: 'windmill', dx: 0, dy: 0,
    desc: d.body || '', headline: d.title || '', home: r.home, guests: r.guests, lease: r.lease,
    featuredUntil: r.featuredUntil || '', premium: r.premium === 'approved'
  };
}
/* ---------- Featured (paid placement) and Premium (top-tier, reviewed) ---------- */
function isFeat(l) { return !!l.featuredUntil && l.featuredUntil >= TODAY_S; }
function isPrem(l) { return l.premium === true || l.premium === 'approved'; }
function promoBadges(l) {
  return (isFeat(l) ? '<span class="badge b-feat">' + ic('spark', 13) + ' Featured</span>' : '') + (isPrem(l) ? '<span class="badge b-prem">' + ic('shield', 13) + ' Premium</span>' : '');
}
function featFirst(L) { return L.filter(isFeat).concat(L.filter(function (l) { return !isFeat(l); })); }
function featNote(L) { return L.some(isFeat) ? '<p class="small muted feat-note mb0">' + ic('spark', 13) + ' Featured listings are paid placements and appear first. Premium listings are reviewed by MyHuntingLand.</p>' : ''; }
/* ---------- nationwide state map (tile grid) ---------- */
const US_TILES = [
  ['AK','Alaska',0,0],['ME','Maine',11,0],
  ['VT','Vermont',10,1],['NH','New Hampshire',11,1],
  ['WA','Washington',0,2],['ID','Idaho',1,2],['MT','Montana',2,2],['ND','North Dakota',3,2],['MN','Minnesota',4,2],['IL','Illinois',5,2],['WI','Wisconsin',6,2],['MI','Michigan',7,2],['NY','New York',8,2],['MA','Massachusetts',9,2],['RI','Rhode Island',10,2],
  ['OR','Oregon',0,3],['NV','Nevada',1,3],['WY','Wyoming',2,3],['SD','South Dakota',3,3],['IA','Iowa',4,3],['IN','Indiana',5,3],['OH','Ohio',6,3],['PA','Pennsylvania',7,3],['NJ','New Jersey',8,3],['CT','Connecticut',9,3],
  ['CA','California',0,4],['UT','Utah',1,4],['CO','Colorado',2,4],['NE','Nebraska',3,4],['MO','Missouri',4,4],['KY','Kentucky',5,4],['WV','West Virginia',6,4],['VA','Virginia',7,4],['MD','Maryland',8,4],['DE','Delaware',9,4],
  ['AZ','Arizona',1,5],['NM','New Mexico',2,5],['KS','Kansas',3,5],['AR','Arkansas',4,5],['TN','Tennessee',5,5],['NC','North Carolina',6,5],['SC','South Carolina',7,5],
  ['OK','Oklahoma',3,6],['LA','Louisiana',4,6],['MS','Mississippi',5,6],['AL','Alabama',6,6],['GA','Georgia',7,6],
  ['HI','Hawaii',0,7],['TX','Texas',3,7],['FL','Florida',8,7]
];
function stateOf(l) { return l.state || 'TX'; }
function stateName(ab) { return US_TILES.filter(function (t) { return t[0] === ab; })[0][1]; }
function stateCounts() {
  const c = {}; allListings().forEach(function (l) { if (A.listingOpen(l) > 0 && termIs(l, A.S.f.term)) c[stateOf(l)] = (c[stateOf(l)] || 0) + 1; }); return c;
}
function stateLabel() {
  if (A.S.f.counties.length && !A.S.f.states.length) return countyLabel();
  const st = A.S.f.states.map(stateName);
  return !st.length ? 'Texas' : st.length === 1 ? st[0] : st.length === 2 ? st[0] + ' and ' + st[1] : st.length + ' states';
}
function curF() { return A.route === 'market-dayhunts' ? A.S.fd : A.S.f; }
/* driving distance from the nearest town; sample listings without one get a steady made-up figure */
function driveOf(l) { return l.drive != null && l.drive !== '' ? +l.drive : 3 + ((+l.id || 1) * 5) % 19; }
function driveTxt(l) { const d = driveOf(l); return d ? d + ' mi from ' + l.town : 'In town'; }
function countyOf(l) { return (TOWNS[l.town] || {}).county || ''; }
/* Open listings per county for the map's number circles, the County list and the Region list.
   They follow every filter except where (county, region, town), so a circle's number is exactly what the list shows once you pick that county. */
function mapListings() {
  const f = curF();
  if (f === A.S.fd && typeof A.dhMatchAnywhere === 'function') return A.dhMatchAnywhere();
  if (f !== A.S.f || typeof filtered !== 'function') return allListings().filter(function (l) { return A.listingOpen(l) > 0 && termIs(l, f.term); });
  const keep = { counties: f.counties, regions: f.regions, region: f.region, town: f.town };
  f.counties = []; f.regions = []; f.region = 'All'; f.town = 'All';
  try { return filtered(); } finally { f.counties = keep.counties; f.regions = keep.regions; f.region = keep.region; f.town = keep.town; }
}
function countyCounts() {
  const c = {}; mapListings().forEach(function (l) { const k = countyOf(l); if (k) c[k] = (c[k] || 0) + 1; }); return c;
}
function countyLabel() {
  const k = curF().counties;
  return k.length === 1 ? k[0] + ' County' : k.length === 2 ? k[0] + ' and ' + k[1] + ' counties' : k.length + ' counties';
}
function mapView() { const f = curF(); return f.mapView || (f.mapView = { x: 0, y: 0, w: 800, h: 750 }); }
const _txBoxes = {};
function txBox(n) {
  if (_txBoxes[n]) return _txBoxes[n]; const d = TX_PATHS[n]; if (!d) return null;
  const nums = d.match(/-?\d+\.?\d*/g).map(Number); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i + 1 < nums.length; i += 2) { x0 = Math.min(x0, nums[i]); x1 = Math.max(x1, nums[i]); y0 = Math.min(y0, nums[i + 1]); y1 = Math.max(y1, nums[i + 1]); }
  return (_txBoxes[n] = { w: x1 - x0, h: y1 - y0 });
}
const COUNTY_K = 1.3;
function texasMapHtml(compact, extra, page) {
  const f = curF(), C = countyCounts(), sel = f.counties, v = mapView(), u = v.w / 800, k = 1 / u, tool = f.mapTool || 'pan';
  const inView = function (c) { return c[0] >= v.x - 10 && c[0] <= v.x + v.w + 10 && c[1] >= v.y - 10 && c[1] <= v.y + v.h + 10; };
  const coarse = A.coarse(), rgTab = {}, RN = regionCounts();
  const paths = Object.keys(TX_PATHS).map(function (n) {
    const on = sel.indexOf(n) >= 0, c = C[n] || 0;
    const rg = regionOfCounty(n), focus = f.region && f.region !== 'All' ? f.region : '', rsel = fRegions(f), dim = rsel.length && (!rg || rsel.indexOf(rg.id) < 0);
    /* Zoomed out, the map works by region: hover lights up the whole region and a click zooms into it. Counties open up once the map is zoomed in some, or inside the region you picked. */
    const rl = rg && k < COUNTY_K && rg.id !== focus, cls = 'cty' + (on ? ' on' : '') + (c ? ' live' : '') + (dim ? ' dim' : '') + (rl ? ' rgl' : '') + '"' + (rg ? ' style="--rc:' + rg.color + '" data-rg="' + rg.id + '"' : '');
    /* Keyboard: one Tab stop per region when zoomed out; zoomed in, a Tab stop for each county in view that has listings or is picked (the County list covers the rest). Enter or Space picks. */
    if (rl) { const first = !rgTab[rg.id]; rgTab[rg.id] = 1; return '<path class="' + cls + ' d="' + TX_PATHS[n] + '" data-act="region-focus" data-id="' + rg.id + '" data-cid="' + esc(n) + '" role="button" tabindex="' + (first ? 0 : -1) + '" aria-label="' + esc(rg.name) + ' region' + (RN[rg.id] ? ', ' + RN[rg.id] + ' open' : '') + '. ' + (coarse ? 'Tap' : 'Click') + ' to zoom in and choose counties."></path>'; }
    const tab = (on || c) && TX_CENTERS[n] && inView(TX_CENTERS[n]) && !dim;
    return '<path class="' + cls + ' d="' + TX_PATHS[n] + '" data-act="county-toggle" data-id="' + esc(n) + '" role="button" tabindex="' + (tab ? 0 : -1) + '" aria-pressed="' + on + '" aria-label="' + esc(n) + ' County, ' + (c ? c + ' open ' + TERM_META[f.term].noun : 'none yet') + '"></path>';
  }).join('');
  /* Number circles: how many open listings match your other filters in that county. Point at one to light up its county; click or tap it to pick that county (the list then shows exactly that many). */
  const rsel0 = fRegions(f), noun1 = TERM_META[f.term].noun;
  const badges = page ? '' : Object.keys(C).sort(function (a, b) { return C[a] - C[b]; }).map(function (n) {
    const c = TX_CENTERS[n]; if (!c) return ''; const on = sel.indexOf(n) >= 0, out = rsel0.length && !inRegions(f, n);
    return '<g class="stbadge' + (on ? ' on' : '') + (out ? ' dim' : '') + '" data-c="' + esc(n) + '" data-act="county-badge" data-id="' + esc(n) + '" role="button" tabindex="' + (out ? -1 : 0) + '" aria-pressed="' + on + '" aria-label="' + esc(n) + ' County, ' + C[n] + ' open ' + (C[n] === 1 ? noun1.replace(/s$/, '') : noun1) + '. ' + (on ? 'Selected. Activate to remove.' : 'Activate to show them.') + '"><circle class="sb-hit" data-cx="' + c[0] + '" data-cy="' + c[1] + '" cx="' + c[0] + '" cy="' + c[1] + '" r="8"/><text data-cx="' + c[0] + '" data-cy="' + c[1] + '" x="' + c[0] + '" y="' + c[1] + '" text-anchor="middle" pointer-events="none">' + C[n] + '</text></g>';
  }).join('');
  /* Label and badge sizes are set in screen pixels after the map is drawn (txFix in mapzoom.js), because the map is drawn at a different size than its 800-unit canvas. */
  const labels = k >= COUNTY_K ? Object.keys(TX_CENTERS).filter(function (n) { return inView(TX_CENTERS[n]) && !C[n] && txBox(n); }).map(function (n) { const c = TX_CENTERS[n], b = txBox(n); return '<text class="clab" data-c="' + esc(n) + '" data-cx="' + c[0] + '" data-cy="' + c[1] + '" x="' + c[0] + '" y="' + c[1] + '" text-anchor="middle" pointer-events="none">' + esc(n) + '</text>'; }).join('') : '';
  const labelsLive = k >= COUNTY_K ? Object.keys(C).filter(function (n) { return inRegions(f, n); }).map(function (n) { const c = TX_CENTERS[n]; return c && inView(c) ? '<text class="clab live" data-live="1" data-c="' + esc(n) + '" data-cx="' + c[0] + '" data-cy="' + c[1] + '" x="' + c[0] + '" y="' + c[1] + '" text-anchor="middle" pointer-events="none">' + esc(n) + '</text>' : ''; }).join('') : '';
  const live = Object.keys(C).filter(function (n) { return inRegions(f, n); }).sort(function (a, b) { return C[b] - C[a] || (a < b ? -1 : 1); });
  const tb = function (id, label, icn) { return '<button type="button" class="mtbtn" data-act="map-tool" data-id="' + id + '" aria-pressed="' + (tool === id) + '">' + ic(icn, 15) + ' ' + label + '</button>'; };
  const zoomedOut = k < COUNTY_K && !(f.region && f.region !== 'All');
  const hint = '<div class="small smap-sub maphint">' + (coarse
    ? (zoomedOut ? 'Tap a region to zoom into it, or a number to see those listings. Pinch with two fingers to zoom; one finger scrolls the page.' : 'Tap a county or a number to pick it. Use two fingers to move or zoom the map; one finger scrolls the page.')
    : (zoomedOut ? 'Click a region to zoom into it, or a number to see those listings. Scroll over the map to zoom, drag to move it.' : 'Click a county or a number to pick it. Drag to move the map, scroll to zoom. Turn on Drag to select to paint several counties, or hold Shift and drag a box.')) + '</div>';
  const fit = v.w < 799 ? '<button type="button" class="mtbtn mtfit" data-act="map-zoom" data-id="reset" title="Zoom out to all of Texas (keeps your picks)" aria-label="Zoom out to all of Texas"><span class="mt-long">All of </span>Texas</button>' : '';
  if (page) return '<div class="txwrap pagemap"><div class="maptools" role="toolbar" aria-label="Map tools">' + tb('pick', 'Drag to select', 'target') + '<span class="mtsp"></span><button type="button" class="mtbtn mtz" data-act="map-zoom" data-id="out" aria-label="Zoom out">−</button><button type="button" class="mtbtn mtz" data-act="map-zoom" data-id="in" aria-label="Zoom in">+</button>' + fit + '<button type="button" class="mtbtn mtclear" data-act="map-reset" title="Clear selected counties and reset the zoom">' + ic('x', 14) + ' Clear<span class="mt-long"> map</span>' + (sel.length ? ' (' + sel.length + ')' : '') + '</button></div>' +
    '<svg class="txmap tool-' + tool + '" viewBox="' + v.x.toFixed(1) + ' ' + v.y.toFixed(1) + ' ' + v.w.toFixed(1) + ' ' + v.h.toFixed(1) + '" role="group" aria-label="Map of Texas with open leases. Click a price to see the lease, drag to move, scroll to zoom.">' + '<path class="txout" d="' + TX_OUTLINE + '"/>' + paths + labels + labelsLive + '<g id="lpins">' + pinsSvg(page.L) + '</g></svg><div id="mpPop" class="mp-pop-wrap">' + popHtml(page.L) + '</div></div>';
  return '<div class="smap" role="group" aria-label="Choose Texas counties"><div class="smap-head"><div></div>' +
    '<div class="row row-wrap">' +
    '<button type="button" class="btn btn-sm smap-clear" data-act="map-mode" data-id="us">View all states</button></div></div>' +
    '<div class="smap-body"><div class="txwrap"><div class="maptools" role="toolbar" aria-label="Map tools">' +
    tb('pick', 'Drag to select', 'target') + '<span class="mtsp"></span><button type="button" class="mtbtn mtz" data-act="map-zoom" data-id="out" aria-label="Zoom out">−</button><button type="button" class="mtbtn mtz" data-act="map-zoom" data-id="in" aria-label="Zoom in">+</button>' + fit + '<button type="button" class="mtbtn mtclear" data-act="map-reset" title="Clear selected counties and reset the zoom">' + ic('x', 14) + ' Clear<span class="mt-long"> map</span>' + (sel.length ? ' (' + sel.length + ')' : '') + '</button></div>' +
    '<svg class="txmap tool-' + tool + '" viewBox="' + v.x.toFixed(1) + ' ' + v.y.toFixed(1) + ' ' + v.w.toFixed(1) + ' ' + v.h.toFixed(1) + '" role="group" aria-label="Map of Texas counties. Drag across counties to select them, scroll to zoom, or tap a single county.">' + '<path class="txout" d="' + TX_OUTLINE + '"/>' + paths + labels + badges + labelsLive + '</svg>' +
    (compact ? '' : hint) + '</div><div class="smap-side">' + (compact ? hint : '') +
    '<div class="smap-sel"><div class="small smap-sub">' + (sel.length ? sel.length + ' count' + (sel.length > 1 ? 'ies' : 'y') + ' selected' : '') + '</div>' +
    (sel.length ? '<div class="chips smap-chips mt8" aria-label="Selected counties">' + sel.slice(0, 5).map(function (n) { return '<button type="button" class="schip" data-act="county-toggle" data-id="' + esc(n) + '" aria-label="Remove ' + esc(n) + ' County">' + esc(n) + ' ' + ic('x', 12) + '</button>'; }).join('') + (sel.length > 5 ? '<span class="schip-more" title="' + esc(sel.slice(5).join(', ')) + '">+' + (sel.length - 5) + ' more</span>' : '') + '</div>' : '') + '</div>' + (extra || '') +
    '</div></div></div>';
}
function countyDropHtml() {
  const f = curF(), C = countyCounts(), sel = f.counties, open = f.countyOpen, q = (f.cdq || '').toLowerCase();
  const names = Object.keys(TX_PATHS).filter(function (n) { return inRegions(f, n) && C[n]; }).sort();
  const live = names.filter(function (n) { return C[n]; }).sort(function (a, b) { return C[b] - C[a] || (a < b ? -1 : 1); });
  const rest = [];
  const lbl = !sel.length ? 'Any county' : sel.length === 1 ? sel[0] : sel[0] + ' +' + (sel.length - 1);
  const row = function (n) { return '<label class="check" data-n="' + esc(n.toLowerCase()) + '"' + (q && n.toLowerCase().indexOf(q) < 0 ? ' style="display:none"' : '') + '><input type="checkbox" data-f="county:' + esc(n) + '"' + (sel.indexOf(n) >= 0 ? ' checked' : '') + '><span class="grow">' + esc(n) + '</span>' + (C[n] ? '<span class="exo-n">' + C[n] + '</span>' : '') + '</label>'; };
  return '<div class="cdrop sdrop"><label for="hcounty">County</label><button type="button" id="hcounty" class="sdrop-btn" data-act="counties-menu" aria-expanded="' + !!open + '" aria-controls="cdPanel"><span>' + esc(lbl) + '</span>' + ic('chev', 16) + '</button>' +
    (open ? '<div class="sdrop-panel" id="cdPanel" role="group" aria-label="Choose counties">' + (names.length > 8 ? '<label class="sr" for="cdSearch">Search counties</label><input id="cdSearch" type="search" placeholder="Search ' + names.length + ' counties" value="' + esc(f.cdq || '') + '" autocomplete="off">' : '') +
      '<div class="small muted" style="padding:6px 4px 4px">Counties with open ' + TERM_META[f.term].noun + '. Pick one or more.</div><div id="cdList">' + (live.length ? live.map(row).join('') : '<div class="small muted" style="padding:8px 4px">No counties with listings here yet.</div>') + '</div>' +
      (sel.length ? '<button type="button" class="btn btn-sm btn-block mt8" data-act="counties-clear">Clear counties</button>' : '') + '</div>' : '') + '</div>';
}
/* Game dropdown: pick one or more species with checkboxes (white boxes, black check), same look as the County list.
   day=true builds the day-hunt version, which keeps its own state and change handlers. */
function gameDropHtml(day) {
  const f = day ? A.S.fd : curF(), C = day ? {} : gameCounts(), open = f.gameOpen, EX = MAIN_EXOTICS.concat(['Other']), XC = day ? {} : exoticCounts().count;
  const sel = f.species, exSel = (day ? f.exoList : f.exotics) || [];
  const picks = sel.map(gameLabel).concat(exSel);
  const lbl = !picks.length ? 'Any game' : picks.length === 1 ? picks[0] : picks[0] + ' +' + (picks.length - 1);
  const ordered = SPECIES.slice().sort(function (a, b) { return (C[b] || 0) - (C[a] || 0); });
  const row = function (sp) {
    const on = sel.indexOf(sp) >= 0, attr = day ? 'data-chg="dh-gcb" data-v="' + esc(sp) + '"' : 'data-f="species:' + esc(sp) + '"';
    return '<label class="check"><input type="checkbox" ' + attr + (on ? ' checked' : '') + '><span class="grow">' + esc(gameLabel(sp)) + '</span>' + (C[sp] ? '<span class="exo-n">' + C[sp] + '</span>' : '') + '</label>';
  };
  const exRow = function (x) {
    const on = exSel.indexOf(x) >= 0, attr = day ? 'data-chg="dh-gexo" data-v="' + esc(x) + '"' : 'data-f="exotic:' + esc(x) + '"';
    return '<label class="check"><input type="checkbox" ' + attr + (on ? ' checked' : '') + '><span class="grow">' + esc(x) + '</span>' + (XC[x] ? '<span class="exo-n">' + XC[x] + '</span>' : '') + '</label>';
  };
  return '<div class="sdrop gdrop"><label for="' + (day ? 'dhGame' : 'hgame') + '">Game</label><button type="button" id="' + (day ? 'dhGame' : 'hgame') + '" class="sdrop-btn" data-act="game-menu"' + (day ? ' data-d="1"' : '') + ' aria-expanded="' + !!open + '" aria-controls="gdPanel"><span>' + esc(lbl) + '</span>' + ic('chev', 16) + '</button>' +
    (open ? '<div class="sdrop-panel" id="gdPanel" role="group" aria-label="Choose game"><div class="small muted" style="padding:2px 4px 4px">Pick one or more. Leases show if they have any you pick.</div>' +
      ordered.map(row).join('') + '<div class="sdrop-sep">Exotics</div>' + EX.map(exRow).join('') +
      (picks.length ? '<button type="button" class="btn btn-sm btn-block mt8" data-act="game-clear"' + (day ? ' data-d="1"' : '') + '>Clear game</button>' : '') + '</div>' : '') + '</div>';
}
A.ACT['game-menu'] = function (t) { const f = t.dataset.d ? A.S.fd : curF(); f.gameOpen = !f.gameOpen; f.stateOpen = false; f.countyOpen = false; f.regionOpen = ''; A.render(false); };
A.ACT['game-clear'] = function (t) { const f = t.dataset.d ? A.S.fd : curF(); f.species = []; if (t.dataset.d) { f.exo = false; f.exoList = []; f.tile = ''; } else f.exotics = []; A.render(false); };
A.ACT['counties-menu'] = function () { const f = curF(); f.countyOpen = !f.countyOpen; f.stateOpen = false; f.gameOpen = false; f.regionOpen = ''; A.render(false); const i = document.getElementById('cdSearch'); if (i) i.focus(); };
A.ACT['map-tool'] = function () { const f = curF(); f.mapTool = f.mapTool === 'pick' ? 'pan' : 'pick'; A.render(false); };
A.ACT['map-zoom'] = function (t) {
  const v = mapView(), id = t.dataset.id;
  if (id === 'reset') { v.x = 0; v.y = 0; v.w = 800; v.h = 750; }
  else { const fct = id === 'in' ? 1.6 : 1 / 1.6, cx = v.x + v.w / 2, cy = v.y + v.h / 2; v.w = Math.max(800 / 14, Math.min(800, v.w / fct)); v.h = v.w * 750 / 800; v.x = Math.max(0, Math.min(800 - v.w, cx - v.w / 2)); v.y = Math.max(0, Math.min(750 - v.h, cy - v.h / 2)); }
  A.render(false);
};
function mapSectionHtml(compact, extra) { return curF().mapMode === 'us' ? stateMapHtml() : texasMapHtml(compact, extra); }
A.ACT['county-toggle'] = function (t) { const f = curF(), a = t.dataset.id, i = f.counties.indexOf(a); if (i < 0 && !inRegions(f, a)) { A.toast('That county is outside the region you picked.'); return; } if (i >= 0) f.counties.splice(i, 1); else f.counties.push(a); A.render(false); };
A.ACT['counties-clear'] = function () { curF().counties = []; A.render(false); };
A.ACT['map-reset'] = function () { const f = curF(); f.counties = []; f.mapBig = false; f.mapView = A.route === 'market-map' ? fitView() : null; setRegions(f, []); f.mapTool = 'pan'; f.countyOpen = false; f.cdq = ''; A.S.selPin = null; A.render(false); A.toast('Map cleared. Showing all of Texas.'); };
A.ACT['map-mode'] = function (t) { curF().mapMode = t.dataset.id; A.render(false); };
function stateMapHtml() {
  const f = A.S.f, C = stateCounts(), sel = f.states;
  const paths = Object.keys(US_PATHS).map(function (a) {
    const on = sel.indexOf(a) >= 0, n = C[a] || 0, nm = stateName(a);
    return '<path class="st' + (on ? ' on' : '') + (n ? ' live' : '') + '" d="' + US_PATHS[a] + '" data-act="state-toggle" data-id="' + a + '" role="button" tabindex="0" aria-pressed="' + on + '" aria-label="' + nm + ', ' + (n ? n + ' open ' + TERM_META[f.term].noun : 'none yet, coming soon') + '"><title>' + nm + (n ? ': ' + n + ' open' : ': coming soon') + '</title></path>';
  }).join('');
  const badges = Object.keys(C).map(function (a) { const c = US_CENTERS[a]; return c ? '<g class="stbadge" pointer-events="none"><circle cx="' + c[0] + '" cy="' + c[1] + '" r="15"/><text x="' + c[0] + '" y="' + (c[1] + 5) + '" text-anchor="middle">' + C[a] + '</text></g>' : ''; }).join('');
  const small = ['VT', 'NH', 'MA', 'RI', 'CT', 'NJ', 'DE', 'MD'].map(function (a) {
    const on = sel.indexOf(a) >= 0;
    return '<button type="button" class="smallst' + (on ? ' on' : '') + '" data-act="state-toggle" data-id="' + a + '" aria-pressed="' + on + '" aria-label="' + stateName(a) + '">' + a + '</button>';
  }).join('');
  const none = sel.filter(function (a) { return !C[a]; });
  return '<div class="smap" role="group" aria-label="Choose states"><div class="smap-head"><div><strong>Choose your states</strong> <span class="badge b-v2">Nationwide version (V2) preview</span>' +
    '<div class="small smap-sub">Part of the nationwide leasing and property sales version. Texas is live first; other states open as property managers join.</div></div>' +
    '<div class="row row-wrap">' + (sel.length ? '<button type="button" class="btn btn-sm smap-clear" data-act="states-clear">Clear states</button>' : '') + '<button type="button" class="btn btn-sm smap-clear" data-act="map-mode" data-id="tx">Back to Texas counties</button></div></div>' +
    '<div class="smap-body"><div><svg class="usmap" viewBox="' + US_VIEW + '" role="group" aria-label="Map of the United States">' + paths + badges + '</svg>' +
    '</div><div class="smap-side">' +
    '<div class="smap-sel"><div class="small smap-sub">' + (sel.length ? sel.length + ' state' + (sel.length > 1 ? 's' : '') + ' selected' : 'No states selected yet. Pick as many as you like.') + '</div>' +
    (sel.length ? '<div class="chips smap-chips mt8" aria-label="Selected states">' + sel.map(function (a) { return '<button type="button" class="schip" data-act="state-toggle" data-id="' + a + '" aria-label="Remove ' + stateName(a) + '">' + stateName(a) + ' ' + ic('x', 12) + '</button>'; }).join('') + '</div>' : '') + '</div>' +
    (none.length ? '<div class="smap-note">' + ic('bell', 16) + '<span>No ' + TERM_META[f.term].noun + ' are listed yet in ' + none.map(stateName).join(', ') + '. We are launching state by state. <button type="button" class="linkbtn" data-act="alert">Get alerts when they open</button></span></div>' : '') +
    '<div class="smallrow"><span class="small smap-sub">Small states:</span>' + small + '</div><div class="legend smap-legend"><span><i class="lg live"></i>Open (number shown)</span><span><i class="lg on"></i>Selected</span><span><i class="lg"></i>Coming soon</span></div>' +
    '</div></div></div>';
}
A.ACT['state-toggle'] = function (t) {
  const f = A.S.f, a = t.dataset.id, i = f.states.indexOf(a);
  if (i >= 0) f.states.splice(i, 1); else f.states.push(a);
  A.render(false);
};
A.ACT['states-clear'] = function () { A.S.f.states = []; A.render(false); };

function termOf(l) { return l.term || 'annual'; }
/* The search page lists annual and seasonal leases together ('lease'); every card carries an Annual or Seasonal tag. Day hunts have their own page. */
function termIs(l, t) { const x = termOf(l); return t === 'lease' ? (x === 'annual' || x === 'seasonal') : x === t; }
function priceOptions(term, long) {
  if (term === 'lease') return [['any', 'Any price'], ['lu2', 'Under $2,000'], ['l5', '$2,000 to $5,000'], ['l15', '$5,000 to $15,000'], ['l50', '$15,000 to $50,000'], ['l50u', '$50,000 and up']];
  if (term === 'seasonal') return [['any', 'Any price'], ['mu15', 'Under $2,000 / season'], ['mm', '$2,000 to $3,500 / season'], ['mo', 'Over $3,500 / season']];
  if (term === 'day') return [['any', 'Any price'], ['du200', 'Under $500 / day'], ['dm', '$500 to $1,000 / day'], ['do', 'Over $1,000 / day']];
  return [['any', 'Any price'], ['p5', '$0 to $5,000'], ['p15', '$5,000 to $15,000'], ['p50', '$15,000 to $50,000'], ['p100', '$50,000 to $100,000'], ['p100u', '$100,000 and up']];
}
function priceLabel(term) { return term === 'seasonal' ? 'Season price' : term === 'day' ? 'Price per day' : term === 'lease' ? 'Price' : 'Annual price'; }
function priceOk(l, p) {
  if (p === 'any') return true;
  const x = l.price;
  switch (p) {
    case 'p5': return x <= 5000; case 'p15': return x > 5000 && x <= 15000; case 'p50': return x > 15000 && x <= 50000; case 'p100': return x > 50000 && x <= 100000; case 'p100u': return x > 100000;
    case 'lu2': return x < 2000; case 'l5': return x >= 2000 && x <= 5000; case 'l15': return x > 5000 && x <= 15000; case 'l50': return x > 15000 && x <= 50000; case 'l50u': return x > 50000;
    case 'mu15': return x < 2000; case 'mm': return x >= 2000 && x <= 3500; case 'mo': return x > 3500;
    case 'du200': return x < 500; case 'dm': return x >= 500 && x <= 1000; case 'do': return x > 1000;
  }
  return true;
}
function priceUnit(l) { const t = termOf(l); return t === 'annual' ? ' / yr' + (l.type === 'Full property' ? ' for the whole group' : ' per person') : TERM_META[t].unit; }
function termCounts() {
  const c = { annual: 0, seasonal: 0, day: 0 }; allListings().forEach(function (l) { if (A.listingOpen(l) > 0) c[termOf(l)]++; }); return c;
}
function nextDate(l) { const d = (l.dates || []).filter(function (x) { return x >= TODAY_S; }).sort()[0]; return d || ''; }
function allListings() { return A.S.published ? [ownListing()].concat(A.S.listings) : A.S.listings; }
function findListing(id) { return allListings().filter(function (l) { return String(l.id) === String(id); })[0]; }

function filtered() {
  const f = A.S.f;
  let L = allListings().filter(function (l) {
    if (A.listingOpen(l) <= 0) return false;
    if (!termIs(l, f.term)) return false;
    if ((f.lt || []).length && f.term !== 'day' && f.lt.indexOf(termOf(l)) < 0) return false;
    if (f.states.length && f.states.indexOf(stateOf(l)) < 0) return false;
    if (f.counties.length && f.counties.indexOf(countyOf(l)) < 0) return false;
    if (f.home && !l.home) return false;
    if (f.homeMin && !(l.home && l.home.sleeps >= f.homeMin)) return false;
    if ((f.guestPol || []).length && f.guestPol.indexOf(guestPolicy(l).id) < 0) return false;
    if (f.gHunt && !(guestsAllowed(l) && guestOf(l).hunt)) return false;
    if (f.gAlone && !(guestsAllowed(l) && !guestOf(l).present)) return false;
    if (f.gFree && !(guestsAllowed(l) && !guestOf(l).fee)) return false;
    if ((f.lenSel || []).length && f.term !== 'day' && !f.lenSel.some(function (k) { return lenOk(l, k); })) return false;
    if (f.groupMin && f.term !== 'day' && groupCap(l) < f.groupMin) return false;
    if ((f.spots || []).length && f.term !== 'day' && f.spots.indexOf(spotKind(l)) < 0) return false;
    if (f.addons && !aoHas(l)) return false;
    if (f.premium && !isPrem(l)) return false;
    if (f.town !== 'All' && l.town !== f.town) return false;
    if (fRegions(f).length && fRegions(f).indexOf(REGION_OF[countyOf(l)]) < 0) return false;
    if (f.q) { const q = f.q.toLowerCase(); if ((l.name + ' ' + esc(l.town) + ' ' + TOWNS[l.town].county).toLowerCase().indexOf(q) < 0) return false; }
    if (f.species.length && !f.species.some(function (s) { return l.species.indexOf(s) >= 0; })) return false;
    if (f.exotics.length && !exoMatch(f.exotics, l.exotics)) return false;
    if (f.amen.length && !f.amen.every(function (a) { return l.amen.indexOf(a) >= 0; })) return false;
    if (f.term !== 'day' && f.types.length && !memberKinds(l).some(function (k) { return f.types.indexOf(k) >= 0; })) return false;
    if (f.term === 'day') {
      if (f.date && (l.dates || []).indexOf(f.date) < 0) return false;
      if (f.style.length && f.style.indexOf(l.guided ? 'Guided' : 'Self-guided') < 0) return false;
    }
    if (f.acres && l.acres < f.acres) return false;
    if (f.acresMax && l.acres > f.acresMax) return false;
    if (f.term !== 'day' && ((f.priceMin && l.price < f.priceMin) || (f.priceMax && l.price > f.priceMax))) return false;
    if (!priceOk(l, f.price)) return false;
    return true;
  });
  L = L.slice().sort(function (a, b) {
    if (f.sort === 'price') return a.price - b.price;
    if (f.sort === 'acres') return b.acres - a.acres;
    return a.days - b.days;
  });
  return featFirst(L);
}

/* ---------- header ---------- */
function marketHeader() {
  const parts = A.route.split('-'), lst = parts[1] === 'listing' ? findListing(parts[2]) : null;
  const isDay = A.route === 'market-dayhunts' || (lst && termOf(lst) === 'day');
  const cur = function (on) { return on ? ' aria-current="page"' : ''; };
  const onList = A.route.indexOf('market-managers') === 0 || A.route.indexOf('market-register') === 0;
  const onDayList = A.route === 'market-dayhosts';
  return '<header class="hdr"><div class="wrap">' +
    '<a href="#market-search" data-act="go" data-id="market-search" aria-label="MyHuntingLand home">' + logo() + '</a>' +
    '<nav class="nav" aria-label="Main"><a href="#market-search" data-act="go" data-id="market-search"' + cur(!isDay && !onList && !onDayList) + '>Find a lease</a>' +
    '<a href="#market-dayhunts" data-act="go" data-id="market-dayhunts" class="nav-day"' + cur(isDay) + '>Find a day hunt</a>' +
    '<button type="button" data-act="go" data-id="market-managers"' + cur(onList) + '>List your land</button>' +
    '<button type="button" data-act="go" data-id="market-dayhosts"' + cur(onDayList) + '>List your day hunts</button>' +
    '</nav>' +
    '<span class="sp"></span>' + (typeof hpPill === 'function' ? hpPill() : '') +
    '<button type="button" class="btn btn-sm hdr-up" data-act="signup">Create account</button><button type="button" class="btn btn-sm btn-yellow" data-act="signin" aria-label="Hunter or manager sign in">Sign in</button></div></header>';
}
function authSt() { return A.S.auth = A.S.auth || { tab: 'in', role: 'member', name: '', email: '' }; }
A.ACT.signin = function (t) { const a = authSt(); a.tab = 'in'; A.openModal('signin', {}); };
A.ACT.signup = function () { const a = authSt(); a.tab = 'up'; A.openModal('signin', {}); };
A.ACT['auth-tab'] = function (t) { authSt().tab = t.dataset.id; A.render(false); };
A.ACT['auth-role'] = function (t) { authSt().role = t.dataset.id; A.render(false); };
A.CHG['auth-name'] = function (t) { authSt().name = t.value; };
A.CHG['auth-email'] = function (t) { authSt().email = t.value; };
A.ACT['auth-go'] = function () {
  const a = authSt(), up = a.tab === 'up', err = document.getElementById('auth-err'), email = A.val('au-email'), pw = A.val('au-pw'), nm = A.val('au-name');
  const bad = function (m) { if (err) err.textContent = m; };
  if (up && !nm) { bad('Add your name.'); return; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { bad('Enter a valid email address.'); return; }
  if (up && pw.length < 8) { bad('Choose a password with at least 8 characters.'); return; }
  if (up && !document.getElementById('au-terms').checked) { bad('Please agree to the Terms and Privacy Policy.'); return; }
  A.S.modal = null; a.name = ''; a.email = '';
  if (up && a.role === 'manager') { A.go('market-register'); A.toast('Account created (prototype). Now tell us about your property.'); return; }
  A.go(a.role === 'manager' ? 'manager-dashboard' : 'member-home');
  A.toast(up ? 'Account created (prototype). Sample data is shown.' : 'Signed in (prototype). Sample data is shown.');
};
A.modals.signin = function () {
  const a = authSt(), up = a.tab === 'up', roles = [['member', 'users', 'Hunter', 'Hunters on a lease: visits, guest passes, harvest log and dues.'], ['manager', 'home', 'Manager', 'Lease managers: register your property first, then listings, hunters, dues and day hunts.']];
  if (up) roles.push(['host', 'target', 'Day hunt host', 'Sell day hunts without running a lease. 10% of each hunt, no monthly fee.']);
  return { html: '<div class="auth"><div class="auth-logo">' + logo(false) + '</div>' +
    '<h3 id="mtitle" class="auth-h">' + (up ? 'Create your account' : 'Welcome back') + '</h3><p class="auth-sub">' + (up ? 'Free to start. Pick how you will use MyHuntingLand.' : 'Sign in to your MyHuntingLand portal.') + '</p>' +
    '<div class="auth-tabs" role="tablist"><button type="button" role="tab" aria-selected="' + !up + '" class="' + (!up ? 'on' : '') + '" data-act="auth-tab" data-id="in">Sign in</button><button type="button" role="tab" aria-selected="' + up + '" class="' + (up ? 'on' : '') + '" data-act="auth-tab" data-id="up">Create account</button></div>' +
    '<div class="auth-roles" role="radiogroup" aria-label="I am a">' + roles.map(function (r) {
      return '<button type="button" role="radio" aria-checked="' + (a.role === r[0]) + '" class="auth-role' + (a.role === r[0] ? ' on' : '') + '" data-act="auth-role" data-id="' + r[0] + '"><span class="ar-i">' + ic(r[1], 22) + '</span><span class="ar-t"><b>' + r[2] + '</b><small>' + r[3] + '</small></span><span class="ar-c" aria-hidden="true">' + ic('check', 14) + '</span></button>';
    }).join('') + '</div>' +
    '<div class="auth-form">' + (up ? '<div class="field"><label class="f" for="au-name">Full name</label><input id="au-name" type="text" autocomplete="name" data-inp="auth-name" value="' + esc(a.name) + '"></div>' : '') +
    '<div class="field"><label class="f" for="au-email">Email</label><input id="au-email" type="email" autocomplete="email" data-inp="auth-email" value="' + esc(a.email) + '" placeholder="you@example.com"></div>' +
    '<div class="field"><label class="f" for="au-pw">Password' + (up ? ' (8 or more characters)' : '') + '</label><input id="au-pw" type="password" autocomplete="' + (up ? 'new-password' : 'current-password') + '"></div>' +
    (up ? '<label class="check"><input type="checkbox" id="au-terms"> I agree to the Terms and Privacy Policy</label>' : '<div class="auth-forgot"><a href="#" data-act="auth-forgot">Forgot your password?</a></div>') +
    '<div id="auth-err" class="small err-t" role="alert"></div>' +
    '<button type="button" class="btn btn-primary btn-lg btn-block" data-act="auth-go">' + (up ? 'Create ' + (a.role === 'manager' ? 'manager' : a.role === 'host' ? 'host' : 'hunter') + ' account' : 'Sign in as ' + (a.role === 'manager' ? 'manager' : 'hunter')) + '</button></div>' +
    '<p class="auth-note">' + ic('info', 14) + ' Prototype: real accounts arrive with the build. Any email works and opens sample data.</p>' +
    '<p class="auth-switch">' + (up ? 'Already have an account? <button type="button" class="linkbtn" data-act="auth-tab" data-id="in">Sign in</button>' : 'New here? <button type="button" class="linkbtn" data-act="auth-tab" data-id="up">Create an account</button>') + '</p>' +
    '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button></div></div>' };
};
A.ACT['auth-forgot'] = function () { A.toast('In the real app we email you a reset link.'); };

/* ---------- search page ---------- */
/* The three named exotics in the Game list; "Other" means any exotic that is not one of these. */
const MAIN_EXOTICS = ['Axis deer', 'Nilgai', 'Aoudad'];
function exoMatch(picked, has) { has = has || []; return picked.some(function (x) { return x === 'Other' ? has.some(function (e) { return MAIN_EXOTICS.indexOf(e) < 0; }) : has.indexOf(x) >= 0; }); }
function exoticCounts() {
  const c = {}, open = allListings().filter(function (l) { return A.listingOpen(l) > 0 && termIs(l, A.S.f.term); });
  open.forEach(function (l) { (l.exotics || []).forEach(function (x) { c[x] = (c[x] || 0) + 1; }); });
  const names = Object.keys(c).sort(function (a, b) { return c[b] - c[a] || (a < b ? -1 : 1); });
  c.Other = open.filter(function (l) { return (l.exotics || []).some(function (x) { return MAIN_EXOTICS.indexOf(x) < 0; }); }).length;
  return { names: names, count: c, anyLeases: open.filter(function (l) { return (l.exotics || []).length; }).length };
}
function exoticHtml(pfx) {
  pfx = pfx || ''; const f = A.S.f, E = exoticCounts(), open = f.exoticOpen, n = f.exotics.length;
  return '<div class="exo"><button type="button" class="exo-btn" data-act="exotic-toggle" aria-expanded="' + open + '" aria-controls="' + pfx + 'exoPanel">' +
    '<span>Exotics' + (n ? ' <span class="badge b-info">' + n + ' selected</span>' : '') + '</span><span class="exo-meta">' + E.anyLeases + ' leases ' + ic('chev', 16) + '</span></button>' +
    (open ? '<div class="exo-panel" id="' + pfx + 'exoPanel" role="group" aria-label="Exotic game on the property">' +
      (E.anyLeases ? MAIN_EXOTICS.concat(['Other']).map(function (x) {
        return '<label class="check"><input type="checkbox" data-f="exotic:' + x + '"' + (f.exotics.indexOf(x) >= 0 ? ' checked' : '') + '><span class="grow">' + x + '</span><span class="exo-n" aria-label="' + (E.count[x] || 0) + ' leases">' + (E.count[x] || 0) + '</span></label>';
      }).join('') + '<div class="xs muted mt8">Number of open leases with each exotic. Shows leases with any you select. From each property’s listed game.</div>' : '<div class="small muted">No exotic game listed on open leases.</div>') + '</div>' : '') + '</div>';
}
/* Game list in the Filters column: the main picks first, then Exotics, then Other (a drop-down of every other species). */
const GAME_TOP = ['Whitetail', 'Duck', 'Quail'];
function otherGameHtml() {
  const f = A.S.f, C = gameCounts(), open = f.otherOpen, rest = SPECIES.filter(function (x) { return GAME_TOP.indexOf(x) < 0; }), n = rest.filter(function (x) { return f.species.indexOf(x) >= 0; }).length;
  return '<div class="exo"><button type="button" class="exo-btn" data-act="other-toggle" aria-expanded="' + !!open + '" aria-controls="otherGamePanel"><span>Other game' + (n ? ' <span class="badge b-info">' + n + ' selected</span>' : '') + '</span><span class="exo-meta">' + ic('chev', 16) + '</span></button>' +
    (open ? '<div class="exo-panel" id="otherGamePanel" role="group" aria-label="Other game">' + rest.map(function (x) {
      return '<label class="check"><input type="checkbox" data-f="species:' + x + '"' + (f.species.indexOf(x) >= 0 ? ' checked' : '') + '><span class="grow">' + gameLabel(x) + '</span><span class="exo-n">' + (C[x] || 0) + '</span></label>';
    }).join('') + '</div>' : '') + '</div>';
}
A.ACT['other-toggle'] = function () { A.S.f.otherOpen = !A.S.f.otherOpen; A.render(false); };
function gameCounts() {
  const c = {}; allListings().forEach(function (l) { if (A.listingOpen(l) > 0 && termIs(l, A.S.f.term)) (l.species || []).forEach(function (x) { c[x] = (c[x] || 0) + 1; }); }); return c;
}
function stateDropHtml() {
  const f = A.S.f, C = stateCounts(), sel = f.states, open = f.stateOpen;
  const all = US_TILES.map(function (t) { return t[0]; });
  const byName = function (a, b) { return stateName(a) < stateName(b) ? -1 : 1; };
  const live = all.filter(function (a) { return C[a]; }).sort(byName), rest = all.filter(function (a) { return !C[a]; }).sort(byName);
  const lbl = !sel.length ? 'Any state' : sel.length === 1 ? stateName(sel[0]) : stateName(sel[0]) + ' +' + (sel.length - 1);
  const row = function (a) { return '<label class="check"><input type="checkbox" data-f="state:' + a + '"' + (sel.indexOf(a) >= 0 ? ' checked' : '') + '><span class="grow">' + stateName(a) + '</span>' + (C[a] ? '<span class="exo-n">' + C[a] + '</span>' : '<span class="xs muted">Soon</span>') + '</label>'; };
  return '<div class="sdrop"><label for="hstate">State</label><button type="button" id="hstate" class="sdrop-btn" data-act="states-menu" aria-expanded="' + !!open + '" aria-controls="sdPanel"><span>' + lbl + '</span>' + ic('chev', 16) + '</button>' +
    (open ? '<div class="sdrop-panel" id="sdPanel" role="group" aria-label="Choose states"><div class="small muted" style="padding:2px 4px 6px">Pick one or more. Numbers show open ' + TERM_META[f.term].noun + '.</div>' + live.map(row).join('') + '<div class="sdrop-sep">Launching soon</div>' + rest.map(row).join('') +
      (sel.length ? '<button type="button" class="btn btn-sm btn-block mt8" data-act="states-clear">Clear states</button>' : '') + '</div>' : '') + '</div>';
}
function moreCount() { const f = A.S.f; return f.species.length + f.exotics.length + f.amen.length + (f.home ? 1 : 0) + (f.homeMin ? 1 : 0) + ((f.guestPol || []).length ? 1 : 0) + (f.gHunt ? 1 : 0) + (f.gAlone ? 1 : 0) + (f.gFree ? 1 : 0) + ((f.lenSel || []).length ? 1 : 0) + (f.groupMin ? 1 : 0) + ((f.spots || []).length ? 1 : 0) + (f.addons ? 1 : 0); }
function morePanelHtml() {
  const f = A.S.f, G = gameCounts();
  return '<div class="morepanel" id="morePanel"><div class="mp-col"><h4>Game on the property <span class="xs muted">Shows leases with any you pick</span></h4><div class="mp-grid">' +
    SPECIES.map(function (x) { const n = G[x] || 0; return '<label class="check' + (n ? '' : ' dim') + '"><input type="checkbox" data-f="species:' + x + '"' + (f.species.indexOf(x) >= 0 ? ' checked' : '') + '><span class="grow">' + gameLabel(x) + '</span><span class="exo-n">' + n + '</span></label>'; }).join('') + '</div>' +
    '<div class="mt8">' + exoticHtml('mp-') + '</div></div>' +
    '<div class="mp-col"><h4>Home and guests</h4><div class="mp-hg">' + homeGuestFilters(f) + leaseGroupFilters(f) + '</div><h4 class="mt16">Add-ons</h4><label class="check"><input type="checkbox" data-chg="f-addons"' + (f.addons ? ' checked' : '') + '> Only leases with add-ons <span class="muted small">(quail, extra deer, exotics)</span></label><h4 class="mt16">Amenities</h4><div class="mp-grid">' + AMENITIES.map(function (a) { return '<label class="check"><input type="checkbox" data-f="amen:' + a + '"' + (f.amen.indexOf(a) >= 0 ? ' checked' : '') + '> ' + a + '</label>'; }).join('') + '</div>' +
    (moreCount() ? '<button type="button" class="btn btn-sm mt16" data-act="more-clear">Clear these filters</button>' : '') + '</div></div>';
}
A.ACT['states-menu'] = function () { A.S.f.stateOpen = !A.S.f.stateOpen; A.S.f.countyOpen = false; A.S.f.gameOpen = false; A.S.f.regionOpen = ''; A.render(false); };
A.ACT['map-hide'] = function () { curF().mapHide = !curF().mapHide; A.render(false); };
A.ACT['filters-toggle'] = function () { curF().fOpen = !curF().fOpen; A.render(false); };
A.ACT['q-addons'] = function () { curF().addons = !curF().addons; A.render(false); };
A.ACT['more-toggle'] = function () { A.S.f.moreOpen = !A.S.f.moreOpen; A.render(false); };
A.ACT['more-clear'] = function () { const f = A.S.f; f.species = []; f.exotics = []; f.amen = []; f.home = false; f.homeMin = 0; f.guestPol = []; f.spots = []; f.gHunt = f.gAlone = f.gFree = false; f.lenSel = []; f.groupMin = 0; f.addons = false; A.render(false); };
document.addEventListener('click', function (e) {
  const f = A.S && curF(); if (!f || !e.target.closest) return; let ch = false;
  if (f.stateOpen && !e.target.closest('.sdrop:not(.cdrop):not(.gdrop)')) { f.stateOpen = false; ch = true; }
  if (f.countyOpen && !e.target.closest('.cdrop')) { f.countyOpen = false; ch = true; }
  if (f.gameOpen && !e.target.closest('.gdrop')) { f.gameOpen = false; ch = true; }
  if (f.regionOpen && !e.target.closest('.rgdrop')) { f.regionOpen = ''; ch = true; }
  if (ch) A.render(false);
});
document.addEventListener('input', function (e) {
  if (!e.target || e.target.id !== 'cdSearch') return;
  const q = e.target.value.toLowerCase(); curF().cdq = e.target.value;
  document.querySelectorAll('#cdList label[data-n]').forEach(function (l) { l.style.display = !q || l.dataset.n.indexOf(q) >= 0 ? '' : 'none'; });
});
/* Regions are multi-select. f.regions is the list; f.region stays in sync as the single region when exactly one is picked (the map zooms to it), otherwise 'All'. */
function fRegions(f) { return f.regions || []; }
/* with regions picked, only counties inside them are offered */
function inRegions(f, county) { const r = fRegions(f); return !r.length || r.indexOf(REGION_OF[county]) >= 0; }
function setRegions(f, arr) { f.regions = arr.slice(); f.region = arr.length === 1 ? arr[0] : 'All'; f.counties = (f.counties || []).filter(function (c) { return inRegions(f, c); }); }
function regionCounts() { const C = countyCounts(), o = {}; Object.keys(C).forEach(function (c) { const r = REGION_OF[c]; if (r) o[r] = (o[r] || 0) + C[c]; }); return o; }
function regionOptions(sel) {
  const N = regionCounts();
  return ['<option value="All"' + (!sel || sel === 'All' ? ' selected' : '') + '>Any region</option>'].concat(TX_REGIONS.map(function (r) {
    return '<option value="' + r.id + '"' + (sel === r.id ? ' selected' : '') + '>' + esc(r.name) + (N[r.id] ? ' (' + N[r.id] + ' open)' : '') + '</option>';
  })).join('');
}
/* Region dropdown: tick one or more regions. Pointing at a row lights that region up on the map (see rgdropdown.js). */
function regionDropHtml(where) {
  const f = curF(), N = regionCounts(), sel = fRegions(f), open = f.regionOpen === where, id = where === 'hero' ? 'htown' : 'ftown';
  const names = sel.map(function (x) { return REGION_BY[x].name; });
  const lbl = !names.length ? 'Any region' : names.length === 1 ? names[0] : names[0] + ' +' + (names.length - 1);
  const ordered = TX_REGIONS.slice().sort(function (a, b) { return (N[b.id] || 0) - (N[a.id] || 0); });
  const row = function (r) { return '<label class="check rgrow" data-rg="' + r.id + '"><input type="checkbox" data-f="rg:' + r.id + '"' + (sel.indexOf(r.id) >= 0 ? ' checked' : '') + '><i class="rgdot" style="background:' + r.color + '"></i><span class="grow">' + esc(r.name) + '</span>' + (N[r.id] ? '<span class="exo-n">' + N[r.id] + '</span>' : '') + '</label>'; };
  return '<div class="sdrop rgdrop"><label for="' + id + '"' + (where === 'side' ? ' class="sr"' : '') + '>Region</label><button type="button" id="' + id + '" class="sdrop-btn" data-act="region-menu" data-w="' + where + '" aria-expanded="' + open + '" aria-controls="rgPanel-' + where + '"><span>' + esc(lbl) + '</span>' + ic('chev', 16) + '</button>' +
    (open ? '<div class="sdrop-panel" id="rgPanel-' + where + '" role="group" aria-label="Choose regions"><div class="small muted" style="padding:2px 4px 4px">Pick one or more. Point at a region to see it on the map.</div>' + ordered.map(row).join('') +
      (sel.length ? '<button type="button" class="btn btn-sm btn-block mt8" data-act="region-pick" data-id="All">Clear regions</button>' : '') + '</div>' : '') + '</div>';
}
A.ACT['region-menu'] = function (t) { const f = curF(); f.regionOpen = f.regionOpen === t.dataset.w ? '' : t.dataset.w; f.countyOpen = f.stateOpen = f.gameOpen = false; A.render(false); };
function regionLegend() {
  const f = curF(), N = regionCounts();
  return '<div class="reg-leg"><div class="small smap-sub" style="margin-bottom:6px">Regions <span class="muted">(tap to search one)</span></div><div class="reg-chips">' + TX_REGIONS.map(function (r) {
    const on = fRegions(f).indexOf(r.id) >= 0;
    return '<button type="button" class="reg-chip' + (on ? ' on' : '') + (N[r.id] ? '' : ' none') + '" data-act="region-pick" data-id="' + r.id + '" aria-pressed="' + on + '"><i style="background:' + r.color + '"></i>' + esc(r.name) + (N[r.id] ? ' <b>' + N[r.id] + '</b>' : '') + '</button>';
  }).join('') + '</div>' + (fRegions(f).length ? '<button type="button" class="btn btn-sm mt8" data-act="region-pick" data-id="All">Clear region</button>' : '') + '</div>';
}
A.ACT['region-focus'] = function (t) { const f = curF(); setRegions(f, [t.dataset.id]); A.render(false); };
A.ACT['region-pick'] = function (t) {
  const f = curF(), id = t.dataset.id, cur = fRegions(f).slice(), i = cur.indexOf(id);
  if (id === 'All') setRegions(f, []); else { if (i >= 0) cur.splice(i, 1); else cur.push(id); setRegions(f, cur); }
  A.render(false);
};
function townOptions(sel) {
  return ['<option value="All"' + (sel === 'All' ? ' selected' : '') + '>All of Texas</option>'].concat(Object.keys(TOWNS).map(function (t) {
    return '<option value="' + esc(t) + '"' + (sel === t ? ' selected' : '') + '>' + esc(t) + ', ' + esc(TOWNS[t].county) + ' County</option>';
  })).join('');
}

/* Membership types a hunter can search for: Individual, Multiple Members (2+ together), Entire Group (whole ranch). */
const MEMBER_KINDS = [
  { id: 'individual', label: 'Individual', sub: 'Join as one hunter', icon: 'user' },
  { id: 'multiple', label: 'Multiple Hunters', sub: '2+ hunters together', icon: 'users' },
  { id: 'entire', label: 'Whole property', sub: 'Lease the whole property', icon: 'fence' }
];
function memberKinds(l) {
  if (l.type === 'Full property') return ['entire'];
  const k = ['individual'];
  if (typeof groupCap === 'function' && groupCap(l) >= 2) k.push('multiple');
  return k;
}
function memberCounts() {
  const c = { individual: 0, multiple: 0, entire: 0 };
  allListings().forEach(function (l) { if (!termIs(l, A.S.f.term) || A.listingOpen(l) <= 0) return; memberKinds(l).forEach(function (k) { c[k]++; }); });
  return c;
}
/* Min / Max fields for price and acreage: type digits, results update as you type. */
function rngHtml(kind, f, pre) {
  const kmin = kind === 'price' ? 'priceMin' : 'acres', kmax = kind === 'price' ? 'priceMax' : 'acresMax', lbl = kind === 'price' ? 'price' : 'acres', ph = kind === 'price' ? ['$ Min', '$ Max'] : ['Min', 'Max'];
  const v = function (n) { return n ? Number(n).toLocaleString('en-US') : ''; };
  return '<div class="rng"><input type="text" inputmode="numeric" autocomplete="off" id="' + pre + kmin + '" data-inp="f-rng" data-k="' + kmin + '" placeholder="' + ph[0] + '" value="' + v(f[kmin]) + '" aria-label="Minimum ' + lbl + '"><span class="rng-to" aria-hidden="true">to</span><input type="text" inputmode="numeric" autocomplete="off" id="' + pre + kmax + '" data-inp="f-rng" data-k="' + kmax + '" placeholder="' + ph[1] + '" value="' + v(f[kmax]) + '" aria-label="Maximum ' + lbl + '"></div>';
}
A.CHG['f-rng'] = function (t) {
  const f = A.S.f, k = t.dataset.k, n = parseInt(String(t.value).replace(/\D/g, ''), 10) || 0; f[k] = n;
  document.querySelectorAll('[data-k="' + k + '"]').forEach(function (x) { if (x !== t) x.value = n ? n.toLocaleString('en-US') : ''; });
  if (A.refreshSearch) A.refreshSearch();
};
function leaseTypeHtml(f) {
  const c = { annual: 0, seasonal: 0 }; allListings().forEach(function (l) { if (A.listingOpen(l) > 0 && c[termOf(l)] !== undefined) c[termOf(l)]++; });
  return '<h4>Lease type</h4>' + [['annual', 'Annual lease'], ['seasonal', 'Seasonal lease']].map(function (o) { return '<label class="check"><input type="checkbox" data-chg="f-lt" data-k="' + o[0] + '"' + ((f.lt || []).indexOf(o[0]) >= 0 ? ' checked' : '') + '> <span class="grow">' + o[1] + '</span><span class="exo-n">' + c[o[0]] + '</span></label>'; }).join('');
}
A.CHG['f-lt'] = function (t) { const f = A.S.f, a = (f.lt || []).slice(), k = t.dataset.k, i = a.indexOf(k); if (t.checked && i < 0) a.push(k); if (!t.checked && i >= 0) a.splice(i, 1); f.lt = a; A.render(false); };
function membershipHtml(f) {
  const C = memberCounts();
  return '<h4>Membership</h4><div class="mship" role="group" aria-label="Membership type">' + MEMBER_KINDS.map(function (m) {
    const on = f.types.indexOf(m.id) >= 0;
    return '<label class="mtile' + (on ? ' on' : '') + (C[m.id] ? '' : ' none') + '"><input type="checkbox" class="sr" data-f="type:' + m.id + '"' + (on ? ' checked' : '') + '>' +
      '<span class="mt-ic">' + ic(m.icon, 18) + '</span><span class="mt-tx"><b>' + m.label + '</b><small>' + m.sub + '</small></span><span class="mt-n" aria-label="' + C[m.id] + ' open">' + C[m.id] + '</span></label>';
  }).join('') + '</div>';
}
function filtersHtml() {
  const f = A.S.f;
  const chk = function (key, val, on) { return '<label class="check"><input type="checkbox" data-f="' + key + ':' + val + '"' + (on ? ' checked' : '') + '> ' + val + '</label>'; };
  return '<aside class="filters" aria-label="Filters"><h2 class="sr">Search filters</h2><div class="row between"><h3 style="font-size:16px">' + ic('sliders', 16) + ' Filters</h3><button type="button" class="btn btn-ghost btn-sm" data-act="clear-filters">Clear</button></div>' +
    '<h4>Search</h4><label class="sr" for="q">Search by property or town</label><input id="q" type="search" data-f="q" placeholder="Ranch, town or county" value="' + esc(f.q) + '">' +
    '<label class="check mt16"><input type="checkbox" data-chg="f-premium"' + (f.premium ? ' checked' : '') + '> ' + ic('shield', 14) + ' Premium listings only</label>' +
    (f.term === 'day' ? '<h4>Hunt date</h4><label class="sr" for="fdate">Hunt date</label><input id="fdate" type="date" data-f="date" min="' + TODAY_S + '" value="' + f.date + '"><h4>Hunt style</h4>' + chk('style', 'Guided', f.style.indexOf('Guided') >= 0) + chk('style', 'Self-guided', f.style.indexOf('Self-guided') >= 0) : '') +
    (f.term === 'day' ? '<h4>' + priceLabel(f.term) + '</h4><label class="sr" for="fprice">' + priceLabel(f.term) + '</label><select id="fprice" data-f="price">' + priceOptions(f.term, true).map(function (o) { return '<option value="' + o[0] + '"' + (f.price === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' : '<h4>Price</h4>' + rngHtml('price', f, 'f') + '') +
    '<h4>Acreage</h4>' + rngHtml('acres', f, 'f') +
    '<h4>Game</h4>' + GAME_TOP.map(function (s) { const n = gameCounts()[s] || 0; return '<label class="check"><input type="checkbox" data-f="species:' + s + '"' + (f.species.indexOf(s) >= 0 ? ' checked' : '') + '> <span class="grow">' + gameLabel(s) + '</span><span class="exo-n">' + n + '</span></label>'; }).join('') + exoticHtml() + otherGameHtml() +
    homeGuestFilters(f) + leaseGroupFilters(f) + '<h4>Amenities</h4>' + AMENITIES.map(function (s) { return chk('amen', s, f.amen.indexOf(s) >= 0); }).join('') + '</aside>';
}

function keyFeatures(l) {
  const pick = ['Pool', 'RV hookups', 'Water', 'Electricity'].filter(function (a) { return (l.amen || []).indexOf(a) >= 0; }).slice(0, 3);
  return pick.length ? '<div class="keyf">' + pick.map(function (a) { return '<span class="kf">' + ic('check', 12) + ' ' + a + '</span>'; }).join('') + '</div>' : '';
}
function cardHtml(l) {
  const o = A.listingOpen(l), fav = A.S.favs.indexOf(l.id) >= 0, full = l.type === 'Full property';
  return '<article class="lcard' + (A.S.selPin === l.id ? ' sel' : '') + (isFeat(l) ? ' is-feat' : '') + (isPrem(l) ? ' is-prem' : '') + '" id="card-' + l.id + '">' +
    '<div class="img">' + (l.gallery && l.gallery[0] ? '<img src="' + l.gallery[0].url + '" alt="Photo of ' + esc(l.name) + '">' : scene(l.pal + l.id, l.scene, { label: l.name + ' illustration' })) + (l.updated ? '<span class="upd-tag">Updated ' + esc(l.updated) + '</span>' : '') +
    '<div class="badges"><span class="badge tbadge t-' + termOf(l) + '">' + TERM_META[termOf(l)].label + '</span>' + promoBadges(l) + (l.days <= 3 ? '<span class="badge b-warn">New</span>' : '') + '<span class="badge">' + (termOf(l) === 'day' ? 'Up to ' + l.maxHunters + ' hunters' : full ? 'Whole group' : o + ' open') + '</span></div>' +
    '<button type="button" class="fav" data-act="fav" data-id="' + l.id + '" aria-pressed="' + fav + '" aria-label="Save ' + esc(l.name) + ' to favorites">' + ic('heart', 20) + '</button></div>' +
    '<div class="body"><h3><a href="#market-listing-' + l.id + '" data-act="open-listing" data-id="' + l.id + '">' + esc(l.name) + '</a></h3>' +
    '<div class="muted small">' + ic('pin', 14) + ' ' + esc(l.town) + ', ' + TOWNS[l.town].county + ' County · ' + esc(driveTxt(l)) + '</div>' + tagsHtml(l) +
    '<div class="facts"><span>' + ic('tree', 14) + ' ' + l.acres.toLocaleString('en-US') + ' acres</span><span>' + l.fence + '</span>' + (termOf(l) === 'day' ? '<span>' + (l.guided ? 'Guided' : 'Self-guided') + '</span>' : '') + '</div>' +
    keyFeatures(l) + aoCardLine(l) +
    '<div class="foot"><div class="price">' + (aoHas(l) ? '<span class="pfrom">From</span> ' : '') + money(l.price) + '<small>' + priceUnit(l) + '</small></div><span class="small muted">' + (termOf(l) === 'day' ? (nextDate(l) ? 'Next: ' + fmtD(nextDate(l)) : 'No dates open') : termOf(l) === 'monthly' ? o + ' spots open' : full ? 'From ' + l.avail : o + ' of ' + l.total + ' open') + '</span></div></div></article>';
}

function pinPos(l) {
  const t = TOWNS[l.town], xy = mapXY(t.lat + l.dy * 0.012, t.lon + l.dx * 0.012);
  return 'left:' + (xy[0] / MAP_W * 100).toFixed(2) + '%;top:' + (xy[1] / MAP_H * 100).toFixed(2) + '%';
}
function pinLabel(l) { const t = termOf(l); return t === 'day' ? '$' + l.price + '/day' : t === 'seasonal' ? '$' + (l.price / 1000).toFixed(1) + 'k/season' : l.type === 'Full property' ? '$' + Math.round(l.price / 1000) + 'k group' : (aoHas(l) ? 'from ' : '') + '$' + (l.price / 1000).toFixed(1) + 'k'; }
function mapHtml(L) {
  const sel = L.filter(function (l) { return l.id === A.S.selPin; })[0];
  return '<div><div class="mapwrap">' + txMapSvg() +
    L.map(function (l) { return '<button type="button" class="mpin" style="' + pinPos(l) + '" data-act="pin-sel" data-id="' + l.id + '" aria-pressed="' + (A.S.selPin === l.id) + '" aria-label="' + esc(l.name) + ', ' + pinLabel(l) + '">' + pinLabel(l) + '</button>'; }).join('') +
    '<div class="maplegend">Schematic map. Locations are approximate.</div></div>' +
    (sel ? '<div class="mini-sel"><div class="t">' + scene(sel.pal + sel.id, sel.scene, { label: '' }) + '</div><div class="grow"><strong>' + esc(sel.name) + '</strong><div class="small muted">' + sel.town + ' · ' + sel.acres.toLocaleString('en-US') + ' acres · ' + (aoHas(sel) ? 'From ' : '') + money(sel.price) + (termOf(sel) === 'annual' ? (sel.type === 'Full property' ? ' whole group' : ' per person') : '') + '</div></div><button type="button" class="btn btn-sm btn-primary" data-act="open-listing" data-id="' + sel.id + '">View</button></div>' : '') + '</div>';
}

function resultsHtml() {
  const L = filtered();
  if (!L.length) return '<div class="empty"><h3>No ' + TERM_META[A.S.f.term].noun + ' match these filters</h3><p>' + (A.S.f.states.length && A.S.f.states.every(function (a) { return !stateCounts()[a]; }) ? 'Nothing is listed yet in ' + stateLabel() + ', but we are launching state by state. Add Texas to see current leases, or save a search and we will email you when one opens.' : 'Try a wider region or fewer filters, or save a search and we will email you when one is listed.') + '</p><button type="button" class="btn" data-act="clear-filters">Clear filters</button> <button type="button" class="btn btn-primary" data-act="alert">Save this search</button></div>';
  if (A.route === 'market-map') return featNote(L) + '<div class="cards mp-cards">' + L.map(cardHtml).join('') + '</div>';
  if (A.S.view === 'map') return '<div class="split"><div>' + featNote(L) + '<div class="cards">' + L.map(cardHtml).join('') + '</div></div>' + mapHtml(L) + '</div>';
  return featNote(L) + '<div class="cards">' + L.map(cardHtml).join('') + '</div>';
}
A.refreshSearch = function () {
  const pane = document.getElementById('resultsPane'); if (!pane) return;
  pane.innerHTML = resultsHtml();
  const c = document.getElementById('count'); if (c) c.textContent = countText(filtered().length) + ' open in ' + stateLabel();
  const g = document.getElementById('lpins'); if (g) { const L = filtered(); g.innerHTML = pinsSvg(L); const pp = document.getElementById('mpPop'); if (pp) pp.innerHTML = popHtml(L); if (window.txFix) window.txFix(true); }
};
/* ---------- Map page: a full-screen map with price pins beside the list ---------- */
/* Map view that fits every open lease with some room around it. */
function fitView() {
  const P = allListings().filter(function (l) { return A.listingOpen(l) > 0 && termIs(l, A.S.f.term); }).map(pinXY).filter(Boolean); if (!P.length) return { x: 0, y: 0, w: 800, h: 750 };
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; P.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
  const pad = 45, w = Math.max(x1 - x0 + 2 * pad, (y1 - y0 + 2 * pad) * 800 / 750, 800 / 14), h = w * 750 / 800;
  return { x: Math.max(0, Math.min(800 - w, (x0 + x1) / 2 - w / 2)), y: Math.max(0, Math.min(750 - h, (y0 + y1) / 2 - h / 2)), w: Math.min(w, 800), h: Math.min(h, 750) };
}
function pinShort(l) { const t = termOf(l), k = function (n) { return '$' + (n >= 10000 ? Math.round(n / 1000) : (Math.round(n / 100) / 10)) + 'k'; }; return l.type === 'Full property' ? k(l.price) + ' group' : (aoHas(l) ? 'from ' : '') + k(l.price) + (t === 'seasonal' ? '/season' : ''); }
function pinXY(l) { const c = TX_CENTERS[countyOf(l)]; return c ? [c[0] + (l.dx || 0) * 0.9, c[1] + (l.dy || 0) * 0.9] : null; }
function pinsSvg(L) {
  const sel = A.S.selPin;
  return (L || []).map(function (l) {
    const p = pinXY(l); if (!p) return '';
    return '<g class="lpin t-' + termOf(l) + (sel === l.id ? ' on' : '') + '" data-act="pin-sel" data-id="' + l.id + '" data-cx="' + p[0].toFixed(1) + '" data-cy="' + p[1].toFixed(1) + '" role="button" tabindex="0" aria-label="' + esc(l.name) + ', ' + esc(pinShort(l)) + '"><line class="lp-ln"/><circle class="lp-dot" r="3"/><rect class="lp-box"/><text class="lp-t" text-anchor="middle">' + esc(pinShort(l)) + '</text></g>';
  }).join('');
}
function popHtml(L) {
  const sel = (L || []).filter(function (l) { return l.id === A.S.selPin; })[0]; if (!sel) return '';
  return '<div class="mp-pop"><div class="t">' + (sel.gallery && sel.gallery[0] ? '<img src="' + sel.gallery[0].url + '" alt="">' : scene(sel.pal + sel.id, sel.scene, { label: '' })) + '</div><div class="grow"><span class="badge tbadge t-' + termOf(sel) + '">' + TERM_META[termOf(sel)].label + '</span><strong>' + esc(sel.name) + '</strong><div class="small muted">' + esc(sel.town) + ' · ' + sel.acres.toLocaleString('en-US') + ' acres</div><div class="mp-price">' + (aoHas(sel) ? '<span class="pfrom">From</span> ' : '') + money(sel.price) + '<small>' + priceUnit(sel) + '</small></div></div>' +
    '<button type="button" class="btn btn-sm btn-primary" data-act="open-listing" data-id="' + sel.id + '">View lease</button><button type="button" class="mp-x" data-act="pin-clear" aria-label="Close preview">' + ic('x', 14) + '</button></div>';
}
A.ACT['pin-clear'] = function () { A.S.selPin = null; A.refreshSearch(); };
A.ACT['mp-lt'] = function (t) { const f = A.S.f, a = (f.lt || []).slice(), i = a.indexOf(t.dataset.id); if (i >= 0) a.splice(i, 1); else a.push(t.dataset.id); f.lt = a; A.render(false); };
A.ACT['mp-filters'] = function () { A.S.f.mpFilters = !A.S.f.mpFilters; A.render(false); };
function viewMapPage() {
  const S = A.S, f = S.f, L = filtered(), n = moreCount();
  const chip = function (act, id, label, on) { return '<button type="button" class="rchip" data-act="' + act + '" data-id="' + id + '" aria-pressed="' + on + '">' + label + '</button>'; };
  return '<section class="mp" aria-label="Map search"><div class="mp-bar"><div class="mp-fields">' + regionDropHtml('side') +
    '<div class="mp-rng"><span class="mp-lbl">Price</span>' + rngHtml('price', f, 'm') + '</div>' +
    '<button type="button" class="rchip" data-act="q-home" aria-pressed="' + !!f.home + '">' + ic('home', 14) + ' Home on property</button>' +
    '<button type="button" class="rchip" data-act="q-guests" aria-pressed="' + guestChip(f, 'family') + '">' + ic('users', 14) + ' Can bring family</button>' +
    '<button type="button" class="rchip" data-act="q-guests2" aria-pressed="' + guestChip(f, 'yes') + '">' + ic('users', 14) + ' Can bring guests</button>' +
    '<button type="button" class="rchip" data-act="q-entire" aria-pressed="' + ((f.spots || []).length === 1 && f.spots[0] === 'all') + '">' + ic('users', 14) + ' Whole property</button>' +
    '<button type="button" class="btn btn-sm" data-act="mp-filters" aria-expanded="' + !!f.mpFilters + '">' + ic('sliders', 16) + ' All filters' + (n ? ' <span class="badge b-info">' + n + '</span>' : '') + '</button></div>' +
    '<div class="mp-right"><h2 id="count">' + countText(L.length) + ' open in ' + stateLabel() + '</h2><button type="button" class="btn btn-sm btn-alert" data-act="alert">' + ic('bell', 16) + ' Save search and get alerts</button>' +
    '<div class="view-toggle" role="group" aria-label="Results view"><button type="button" data-act="view" data-id="list" aria-pressed="false">' + ic('list', 16) + ' List</button><button type="button" data-act="view" data-id="map" aria-pressed="true">' + ic('map', 16) + ' Map</button></div></div></div>' +
    '<div class="mp-body"><div class="mp-list" id="mpList"><div id="resultsPane">' + resultsHtml() + '</div></div><div class="mp-map">' + texasMapHtml(false, '', { L: L }) + '</div></div>' +
    (f.mpFilters ? '<div class="mp-drawer-back" data-act="mp-filters"></div><div class="mp-drawer">' + filtersHtml() + '<button type="button" class="btn btn-primary btn-block mp-done" data-act="mp-filters">Show ' + countText(L.length) + '</button></div>' : '') + '</section>';
}

function termPickHtml() {
  return '<div class="termpick" role="group" aria-label="Looking for a single day?"><button type="button" class="termlink" data-act="go" data-id="market-dayhunts">' + ic('target', 16) + ' Looking for a single day? <strong>Find a day hunt</strong> ' + ic('arrow', 14) + '</button></div>';
}
function termTabsHtml() {
  const f = A.S.f, C = termCounts();
  return '<div class="termtabs" role="tablist" aria-label="Listing type">' + ['annual', 'seasonal'].map(function (t) {
    return '<button type="button" role="tab" data-act="term-set" data-id="' + t + '" aria-selected="' + (f.term === t) + '"><span class="tt-name">' + TERM_META[t].plural + '</span><span class="tt-sub">' + C[t] + ' open · priced ' + TERM_META[t].unitWord + '</span></button>';
  }).join('') + '</div>';
}
A.ACT['term-set'] = function (t) {
  const f = A.S.f; if (t.dataset.id === 'day') { A.go('market-dayhunts'); return; } if (f.term === t.dataset.id) { const r = document.getElementById('results'); if (r) r.scrollIntoView({ behavior: 'smooth' }); return; }
  f.term = t.dataset.id; f.price = 'any'; f.date = ''; f.style = []; f.types = []; f.exotics = []; f.exoticOpen = false; A.S.selPin = null; A.render(false);
};
function openStripHtml(L) {
  const f = A.S.f, n = L.length, show = L.slice(0, 4);
  if (!n) return '';
  return '<section class="openstrip" aria-label="Leases open now"><div class="wrap"><div class="row between row-wrap"><h2 style="font-size:22px">Open now: ' + show.length + ' of ' + n + ' ' + TERM_META[f.term].noun + '</h2>' +
    '<button type="button" class="btn btn-sm" data-act="scroll-results">See all ' + n + ' with filters</button></div><div class="strip">' +
    show.map(function (l) { return cardHtml(l).replace('id="card-', 'id="scard-'); }).join('') + '</div></div></section>';
}
function countText(n) { const noun = TERM_META[A.S.f.term].noun.replace(/^annual /, ''); return n + ' ' + (n === 1 ? noun.replace(/leases$/, 'lease').replace(/hunts$/, 'hunt') : noun); }
function heroHow() {
  const st = [['search', 'Find a lease', 'Filter by county, game, price and group size.'], ['mail', 'Apply online', 'The manager replies by email and text.'], ['check', 'Sign and pay online', 'E-sign the agreement and pay dues by card or bank.']];
  return '<div class="hero-how" aria-label="How it works"><div class="hh-title">How it works</div><ol>' + st.map(function (x, i) {
    return '<li><span class="hh-n">' + (i + 1) + '</span><span class="hh-t"><b>' + x[1] + '</b><small>' + x[2] + '</small></span></li>';
  }).join('') + '</ol><div class="hh-note">' + ic('shield', 15) + ' Summaries are free. Open 3 full listings free, then a plan unlocks them all, with $5 credits for extra contacts.</div></div>';
}
function homeBand(hasAlert) {
  return '<section class="home-band" aria-label="More ways to use MyHuntingLand"><div class="hb-card hb-b"><h3>Not seeing the right lease?</h3><p>Save this search and we will email you the day a matching lease opens.</p><button type="button" class="btn" data-act="alert">' + ic('bell', 16) + (hasAlert ? ' Alert is on' : ' Get alerts') + '</button></div></section>';
}
function viewSearch() {
  const S = A.S, f = S.f, n = filtered().length;
  const hasAlert = S.alerts.length > 0;
  return '<section class="hero"><div class="wrap"><div class="kicker">Texas hunting leases</div><h1>' + ({ lease: 'Find your next hunting lease in Texas', annual: 'Find your next hunting lease in Texas', seasonal: 'Lease a hunting season in Texas', day: 'Book a day hunt in Texas' })[f.term] + '</h1>' +
    '<p class="lead">' + ({ lease: 'Browse current annual and seasonal leases from property managers across Texas, then apply online.', annual: 'Browse current annual leases from property managers across Texas, then apply online.', seasonal: 'Seasonal leases give you a spot on a property for one hunting season, with a seasonal agreement and no annual commitment.', day: 'Day hunts are booked one day at a time: pick a date, pick your hunters, and go. No membership and no annual agreement.' })[f.term] + '</p>' +
    (f.mapMode === 'us' ? termPickHtml() : '') +
    '<div class="hero-combo' + (f.mapMode === 'us' ? '' : ' tx' + (A.mapIsBig && A.mapIsBig() ? ' map-big' : '')) + '"><div class="searchbar" role="search">' + regionDropHtml('hero') +
    countyDropHtml() + (f.mapMode === 'us' ? stateDropHtml() : '') +
    '<div><label for="hpriceMin">' + priceLabel(f.term) + '</label>' + (f.term === 'day' ? '<select id="hprice" data-f="price">' + priceOptions(f.term, false).map(function (o) { return '<option value="' + o[0] + '"' + (f.price === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' : rngHtml('price', f, 'h')) + '</div>' +
    '<div><label for="hacres">Acres</label>' + rngHtml('acres', f, 'h') + '</div>' +
    (f.mapMode === 'us' ? '' : '<div class="sb-day">' + termPickHtml() + '</div>') +
    '<div class="sb-foot"><div class="rchips"><button type="button" class="rchip" data-act="q-home" aria-pressed="' + !!f.home + '">' + ic('home', 14) + ' Home on property</button><button type="button" class="rchip" data-act="q-guests" aria-pressed="' + guestChip(f, 'family') + '">' + ic('users', 14) + ' Can bring family</button>' + '<button type="button" class="rchip" data-act="q-guests2" aria-pressed="' + guestChip(f, 'yes') + '">' + ic('users', 14) + ' Can bring guests</button>' + (f.term !== 'day' ? '<button type="button" class="rchip" data-act="q-entire" aria-pressed="' + ((f.spots || []).length === 1 && f.spots[0] === 'all') + '">' + ic('users', 14) + ' Whole property</button>' : '') + '<button type="button" class="btn sb-more" data-act="more-toggle" aria-expanded="' + !!f.moreOpen + '" aria-controls="morePanel">' + ic('sliders', 16) + ' More filters' + (moreCount() ? ' <span class="badge b-info">' + moreCount() + '</span>' : '') + '</button></div>' +
    '<button type="button" class="btn btn-yellow" data-act="scroll-results">' + ic('search', 18) + ' Search ' + TERM_META[f.term].noun + '</button></div>' +
    (f.moreOpen ? morePanelHtml() : '') + '</div>' +
    mapSectionHtml(false, heroHow()) + '</div>' +
    '</div></section>' +
    '<div class="wrap" id="results"><div class="results-layout">' + filtersHtml() +
    '<div><div class="results-head"><div class="grow"><h2 style="font-size:22px" id="count">' + countText(n) + ' open in ' + stateLabel() + '</h2><div class="muted small">' + TERM_META[f.term].blurb + ' Sample data.</div></div>' +
    '<label class="sr" for="fsort">Sort</label><select id="fsort" data-f="sort" style="width:auto">' + [['new', 'Newest'], ['price', 'Price, low to high'], ['acres', 'Acreage, high to low']].map(function (o) { return '<option value="' + o[0] + '"' + (f.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
    '<button type="button" class="btn btn-sm' + (hasAlert ? '' : ' btn-primary') + '" data-act="alert">' + ic('bell', 16) + (hasAlert ? ' Alert on' : ' Save search and get alerts') + '</button>' +
    '<div class="view-toggle" role="group" aria-label="Results view"><button type="button" data-act="view" data-id="list" aria-pressed="' + (S.view === 'list') + '">' + ic('list', 16) + ' List</button><button type="button" data-act="view" data-id="map" aria-pressed="' + (S.view === 'map') + '">' + ic('map', 16) + ' Map</button></div></div>' +
    '<div id="resultsPane">' + resultsHtml() + '</div>' + homeBand(hasAlert) + '</div></div></div>';
}

A.CHG.f = function (t) {
  const f = curF(), k = t.dataset.f;
  if (k === 'q') return;
  if (k === 'region' || k === 'town' || k === 'price' || k === 'sort' || k === 'date') f[k] = t.value;
  else if (k === 'acres') f.acres = +t.value;
  else if (k.indexOf('rg:') === 0) { const id = k.slice(3), cur = fRegions(f).slice(), i = cur.indexOf(id); if (t.checked && i < 0) cur.push(id); else if (!t.checked && i >= 0) cur.splice(i, 1); setRegions(f, cur); }
  else if (k === 'exoticAny') { f.exotics = t.checked ? exoticCounts().names.slice() : []; }
  else if (k === 'hero-species') {
    f.species = t.value && t.value !== '__exotic' ? [t.value] : [];
    if (t.value === '__exotic') { f.exotics = exoticCounts().names.slice(); f.exoticOpen = true; } else f.exotics = [];
  }
  else if (k.indexOf(':') > 0) {
    const p = k.split(':'), key = p[0] === 'type' ? 'types' : p[0] === 'exotic' ? 'exotics' : p[0] === 'state' ? 'states' : p[0] === 'county' ? 'counties' : p[0], v = p[1], i = f[key].indexOf(v);
    if (t.checked && i < 0) f[key].push(v); else if (!t.checked && i >= 0) f[key].splice(i, 1);
  }
  const sp = document.getElementById('sdPanel'), st = sp ? sp.scrollTop : 0, cp = document.getElementById('cdPanel'), ct = cp ? cp.scrollTop : 0;
  A.render(false);
  const sp2 = document.getElementById('sdPanel'); if (sp2) sp2.scrollTop = st; const cp2 = document.getElementById('cdPanel'); if (cp2) cp2.scrollTop = ct;
};
A.ACT['exotic-toggle'] = function () { A.S.f.exoticOpen = !A.S.f.exoticOpen; A.render(false); };
A.ACT['clear-filters'] = function () { A.S.f = { q: '', counties: [], mapMode: A.S.f.mapMode, mapView: A.S.f.mapView, mapTool: A.S.f.mapTool, countyOpen: false, cdq: '', moreOpen: A.S.f.moreOpen, stateOpen: false, term: A.S.f.term, lt: [], date: '', style: [], town: 'All', region: 'All', regions: [], addons: false, states: [], species: [], exotics: [], exoticOpen: false, amen: [], price: 'any', acres: 0, acresMax: 0, priceMin: 0, priceMax: 0, types: [], sort: 'new', home: false, homeMin: 0, guestPol: [], spots: [], gHunt: false, gAlone: false, gFree: false, lenSel: [], groupMin: 0 }; A.S.selPin = null; A.render(false); };
A.ACT.view = function (t) { A.S.view = 'list'; if (t.dataset.id === 'map') { A.S.f.mapView = fitView(); A.go('market-map'); } else if (A.route === 'market-map') A.go('market-search'); else A.render(false); };
A.ACT['scroll-results'] = function () { const r = document.getElementById('results'); if (r) r.scrollIntoView({ behavior: 'smooth' }); };
A.ACT['pin-sel'] = function (t) {
  A.S.selPin = +t.dataset.id; A.refreshSearch();
  const c = document.getElementById('card-' + t.dataset.id); if (c) c.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
};
A.ACT.fav = function (t) {
  const id = +t.dataset.id, i = A.S.favs.indexOf(id);
  if (i >= 0) A.S.favs.splice(i, 1); else { A.S.favs.push(id); A.toast('Saved to your favorites.'); }
  A.render(false);
};
A.ACT['open-listing'] = function (t) { A.go('market-listing-' + t.dataset.id); };

/* ---------- alerts modal ---------- */
A.modals.alert = function () {
  const f = A.S.f;
  const parts = [];
  if (f.states.length) parts.push(f.states.map(stateName).join(', ')); if (f.counties.length) parts.push(countyLabel()); if (f.town !== 'All') parts.push(f.town); if (fRegions(f).length) parts.push(fRegions(f).map(function (id) { return REGION_BY[id].name; }).join(' / ') + (fRegions(f).length === 1 ? ' region' : ' regions')); if (f.species.length) parts.push(f.species.join(', ')); if (f.exotics.length) parts.push('Exotic: ' + f.exotics.join(', ')); if (f.types.length) parts.push(f.types.map(function (k) { return MEMBER_KINDS.filter(function (m) { return m.id === k; })[0].label; }).join(' / '));
  return { html: '<h3 id="mtitle">Get alerts for new leases</h3><p class="muted">We will email you when a new lease matches this search' + (parts.length ? ' (' + esc(parts.join(' · ')) + ')' : ' (all of Texas)') + '. You can change or stop alerts any time.</p>' +
    '<div class="field"><label class="f" for="alertEmail">Email</label><input id="alertEmail" type="email" placeholder="you@example.com" autocomplete="email"></div>' +
    '<label class="check"><input type="checkbox" id="alertText"> Also text me (optional)</label>' +
    '<div class="row mt16"><button type="button" class="btn btn-primary" data-act="save-alert">Save alert</button><button type="button" class="btn" data-act="close-modal">Cancel</button></div>' };
};
A.ACT.alert = function () { A.openModal('alert'); };
A.ACT['save-alert'] = function () {
  const e = A.val('alertEmail');
  if (!/.+@.+\..+/.test(e)) { A.toast('Enter an email address to save the alert.'); return; }
  A.S.alerts.push({ email: e, f: JSON.parse(JSON.stringify(A.S.f)) });
  A.S.modal = null; A.render(false); A.toast('Alert saved. We will email you when a matching lease is listed.');
};

/* ---------- listing detail ---------- */
function viewListing(id) {
  const l = findListing(id);
  if (!l) { return '<div class="wrap"><div class="empty mt24"><h3>That lease is no longer listed</h3><p>It may have been filled. Browse the current leases instead.</p><button type="button" class="btn btn-primary" data-act="go" data-id="market-search">Back to search</button></div></div>'; }
  const o = A.listingOpen(l), full = l.type === 'Full property', filled = l.total - o;
  const t = TOWNS[l.town];
  const xy = mapXY(t.lat + l.dy * 0.012, t.lon + l.dx * 0.012);
  const ph = { id: 'ph1', when: 'Nov 24 · 5:41 AM', temp: '46°F', subject: 'buck' };
  const T = termOf(l), others = allListings().filter(function (x) { return x.id !== l.id && A.listingOpen(x) > 0 && termOf(x) === T; }).slice(0, 3);
  const amIc = { 'Lodge': 'home', 'RV hookups': 'pin', 'Electricity': 'spark', 'Water': 'info', 'Pool': 'spark' };
  return '<div class="wrap"><div class="crumb"><button type="button" class="btn btn-ghost btn-sm" data-act="go" data-id="' + (T === 'day' ? 'market-dayhunts' : 'market-search') + '">' + ic('back', 16) + ' All ' + (T === 'day' ? 'day hunts' : TERM_META[T].noun) + '</button></div>' +
    lbGallery(l) +
    '<div class="detail"><div>' +
    '<div class="row row-wrap"><h1 style="font-size:34px">' + esc(l.name) + '</h1><span class="badge tbadge t-' + T + '">' + TERM_META[T].label + '</span>' + promoBadges(l) + (l.days <= 3 ? '<span class="badge b-warn">New</span>' : '') + '</div><h2 class="sr">Listing details</h2>' +
    '<div class="muted mt8">' + ic('pin', 16) + ' ' + esc(l.town) + ', ' + t.county + ' County, Texas · ' + esc(driveTxt(l)) + ' · approximate location</div>' + '<div class="mt8">' + tagsHtml(l) + '</div>' +
    (isPrem(l) ? '<div class="note prem-note mt16">' + ic('shield', 18) + '<span><strong>Premium listing.</strong> MyHuntingLand reviewed this property for top-tier habitat, lodging or amenities, and photo quality.</span></div>' : '') +
    (l.headline ? '<p class="mt16" style="font-size:18px;font-weight:600">' + esc(l.headline) + '</p>' : '') +
    '<div class="statgrid"><div class="stat"><div class="k">Acreage</div><div class="v">' + l.acres.toLocaleString('en-US') + '</div></div><div class="stat"><div class="k">' + (T !== 'annual' ? 'Per hunter' : full ? 'Whole group' : aoHas(l) ? 'Base, per person' : 'Per person') + '</div><div class="v">' + money(l.price) + '<span class="small muted" style="font-weight:500">' + (T === 'day' ? ' /day' : T === 'seasonal' ? ' /season' : ' /yr') + '</span></div></div><div class="stat"><div class="k">' + (T === 'day' ? 'Max party' : 'Open') + '</div><div class="v">' + (T === 'day' ? l.maxHunters + ' hunters' : full ? '1 property' : o + ' of ' + l.total) + '</div></div><div class="stat"><div class="k">Fence</div><div class="v" style="font-size:17px">' + l.fence + '</div></div></div>' +
    deckCard(l) + '<div class="sect"><div class="row between row-wrap"><h3>About this lease</h3></div>' + seeMore('lease' + l.id, '<p class="mt8">' + esc(l.desc) + '</p>', (l.desc || '').length) +
    '<p class="muted small">Season: ' + esc(l.season) + '. ' + (T === 'annual' ? 'Memberships begin ' + l.avail + '.' : T === 'seasonal' ? 'The ' + ((l.sz && l.sz.name) || 'season').toLowerCase() + ' runs ' + ((l.sz && l.sz.dates) || l.avail) + '.' : 'Dates are listed below.') + '</p></div>' +
    (T === 'day' ? '<div class="sect"><h3>This is a day hunt</h3><p class="small muted">' + esc(l.huntType) + '. ' + (l.guided ? 'A guide is included.' : 'No guide: you hunt on your own.') + ' ' + (huntDays(l) > 1 ? 'This hunt runs ' + huntDays(l) + ' days' + (lodgingLabel(l) ? ' and ' + lodgingLabel(l).toLowerCase() : '') + '. ' : (lodgingLabel(l) ? lodgingLabel(l) + '. ' : '')) + 'You book a start date, with no membership and no annual agreement.</p><h4>Available dates</h4><div class="chips mt8">' + (l.dates || []).filter(function (d) { return d >= TODAY_S; }).map(function (d) { const sp = spotsLeft(l, d); return '<button type="button" class="chip datechip' + (A.S.fd && A.S.fd.from === d && A.S.fd.to === d ? ' sel' : '') + (sp ? '' : ' full') + '" data-act="book" data-id="' + l.id + '" data-date="' + d + '"' + (sp ? '' : ' disabled') + '>' + fmtD(d) + ' <span class="small">' + (sp ? sp + ' spot' + (sp > 1 ? 's' : '') : 'Full') + '</span></button>'; }).join('') + '</div><h4 class="mt16">Included</h4><div class="chips mt8">' + (l.includes || []).map(function (x) { return '<span class="chip chip-plain">' + ic('check', 14) + ' ' + esc(x) + '</span>'; }).join('') + '</div></div>' : '') +
    aoSection(l) + '<div class="sect"><h3>Game</h3><div class="chips">' + l.species.map(function (s) { return '<span class="chip">' + s + (aoGames(l)[s] ? ' <em class="ao-tag">add-on</em>' : '') + '</span>'; }).join('') + '</div>' +
    ((l.exotics || []).length ? '<h4 class="mt16">Exotic game on this property</h4><div class="chips mt8">' + l.exotics.map(function (x) { return '<span class="chip chip-exotic">' + x + (aoGames(l)[x] ? ' <em class="ao-tag">add-on</em>' : '') + '</span>'; }).join('') + '</div>' : '<p class="small muted mt8 mb0">No exotic game listed.</p>') + '</div>' +
    homeGuestSection(l) + leaseSection(l) + '<div class="sect"><h3>Amenities</h3><div class="chips">' + l.amen.map(function (s) { return '<span class="chip chip-plain">' + ic(amIc[s] || 'check', 14) + ' ' + s + '</span>'; }).join('') + '</div></div>' +
    '<div class="sect"><h3>Location</h3>' + countyMiniMap(l) +
    '<div class="note note-blue mt8">' + ic('lock', 18) + '<span>Exact location, gate information, and the property map are shared after your application is approved.</span></div></div>' +
    '<div class="sect"><h3>How it works</h3>' + (T === 'day' ? '<div class="grid3"><div class="card"><strong>1. Pick a date</strong><p class="small muted mb0">Choose an open date and how many hunters.</p></div><div class="card"><strong>2. Request the booking</strong><p class="small muted mb0">The property confirms by email. Nothing is charged until confirmed.</p></div><div class="card"><strong>3. Hunt</strong><p class="small muted mb0">Meet at the gate at the time the property sends.</p></div></div>' : T === 'seasonal' ? '<div class="grid3"><div class="card"><strong>1. Request a spot</strong><p class="small muted mb0">Pick how many hunters. The season and price are already set.</p></div><div class="card"><strong>2. Sign the seasonal agreement</strong><p class="small muted mb0">The manager confirms and sends a short agreement for this season.</p></div><div class="card"><strong>3. Hunt the season</strong><p class="small muted mb0">Ask the manager about renewing for the next season.</p></div></div>' : '<div class="grid3"><div class="card"><strong>1. Apply</strong><p class="small muted mb0">Send a short application to the manager.</p></div><div class="card"><strong>2. Sign and pay online</strong><p class="small muted mb0">Sign the agreement and pay dues by bank transfer or card.</p></div><div class="card"><strong>3. Hunt</strong><p class="small muted mb0">Use your hunter portal for maps, trail cameras, and property news.</p></div></div>') + '</div>' +
    (others.length ? '<div class="sect"><h3>Other leases nearby</h3><div class="cards cards-sm">' + others.map(cardHtml).join('') + '</div></div>' : '') +
    '</div><aside><div class="sticky-card"><div class="price" style="font-size:28px">' + (aoHas(l) ? '<span class="pfrom">From</span> ' : '') + money(l.price) + '<small>' + (T === 'day' ? ' / day per hunter' : T === 'seasonal' ? ' / season per hunter' : ' / year' + (full ? ' for the whole group' : ' per person')) + '</small></div>' +
    '<div class="small muted mt8">' + (T === 'day' ? 'Day hunt · ' + (l.guided ? 'guided' : 'self-guided') + ' · up to ' + l.maxHunters + ' hunters' : T === 'seasonal' ? 'Seasonal lease · ' + ((l.sz && l.sz.name) || '') : 'Annual ' + (full ? 'full-property lease' : 'membership') + ' · begins ' + l.avail) + '</div>' +
    (T === 'day' ? '<div class="mt16 small"><strong>Next open date: ' + (nextDate(l) ? fmtD(nextDate(l)) : 'none') + '</strong></div>' : '<div class="mt16"><div class="row between small"><strong>' + (full ? '1 full-property lease available' : o + ' of ' + l.total + ' positions open') + '</strong>' + (full ? '' : '<span class="muted">' + filled + ' filled</span>') + '</div>' + (full ? '' : '<div class="meter mt8" aria-hidden="true"><i style="width:' + (filled / l.total * 100) + '%"></i></div>') + '</div>') +
    aoSide(l) + leaseSide(l) +
    '<button type="button" class="btn btn-primary btn-block mt16" data-act="' + (T === 'annual' ? 'apply' : 'book') + '" data-id="' + l.id + '">' + (T === 'day' ? 'Book a day hunt' : T === 'seasonal' ? 'Request a seasonal spot' : full ? 'Request this lease' : 'Apply for membership') + '</button>' +
    '<button type="button" class="btn btn-block mt8" data-act="ask" data-id="' + l.id + '">' + ic('mail', 16) + ' Message the manager</button>' +
    '<button type="button" class="btn btn-block mt8" data-act="fav" data-id="' + l.id + '" aria-pressed="' + (A.S.favs.indexOf(l.id) >= 0) + '">' + ic('heart', 16) + (A.S.favs.indexOf(l.id) >= 0 ? ' Saved' : ' Save to favorites') + '</button>' +
    '<p class="small muted mt16 mb0">' + (T === 'annual' ? 'Applying uses 1 of your contacts. The manager reviews your application and sends the agreement for e-signature.' : T === 'day' ? 'Booking a day hunt does not use a contact.' : 'Requesting uses 1 of your contacts. Nothing is charged until the property confirms.') + '</p></div></aside></div>' + mobileBar(l) + '</div>';
}

A.modals.apply = function (d) {
  const l = findListing(d.id);
  return { html: '<h3 id="mtitle">' + (l.type === 'Full property' ? 'Request' : 'Apply to join') + ' ' + esc(l.name) + '</h3><p class="muted">Your application goes to the lease manager. Nothing is charged until you are approved and sign the agreement.</p>' +
    '<div class="grid2"><div class="field"><label class="f" for="apName">Full name</label><input id="apName" type="text" value="Taylor Brooks" autocomplete="name"></div><div class="field"><label class="f" for="apEmail">Email</label><input id="apEmail" type="email" value="taylor.brooks@example.com" autocomplete="email"></div></div>' +
    '<div class="grid2"><div class="field"><label class="f" for="apParty">Hunters in your party</label><select id="apParty"><option>1</option><option>2</option><option>3</option><option>4 or more</option></select></div><div class="field"><label class="f" for="apExp">Experience</label><select id="apExp"><option>First lease</option><option selected>2 to 5 years leasing</option><option>6+ years leasing</option></select></div></div>' +
    '<div class="field"><label class="f" for="apMsg">Message to the manager</label><textarea id="apMsg">I hunt whitetail and quail each season, hold a hunter education certificate, and am looking for a long-term lease with a good group. Happy to provide references.</textarea></div>' +
    aoModalBlock(l) + '<label class="check mt16"><input type="checkbox" id="apTerms"> <span>' + HT_LABEL + '</span></label><div class="row mt16"><button type="button" class="btn btn-primary" data-act="submit-apply" data-id="' + l.id + '">Send application</button><button type="button" class="btn" data-act="close-modal">Cancel</button></div>' };
};
A.ACT.apply = function (t) { A.openModal('apply', { id: t.dataset.id }); };
A.ACT['submit-apply'] = function (t) {
  const l = findListing(t.dataset.id), name = A.val('apName'), email = A.val('apEmail');
  if (!name || !/.+@.+\..+/.test(email)) { A.toast('Add your name and a valid email to send the application.'); return; }
  if (!document.getElementById('apTerms').checked) { A.toast('Please agree to the booking terms to send your application.'); return; }
  const party = A.val('apParty'), msg = maskContacts(A.val('apMsg'));
  if (l.own) {
    A.S.apps.unshift({ id: 'a' + Date.now(), name: name, party: parseInt(party, 10) || 1, email: email, when: 'Just now', via: 'Marketplace', note: msg, ref: '', status: 'pending', addonSel: aoPicked(l).map(function (a) { return { aid: a.id, qty: aoQty(l, a.id) }; }) });
    A.flag('applied');
    A.notify('manager', 'Applications and hunters', name + ' applied for a position', 'Party of ' + (parseInt(party, 10) || 1) + ' via the marketplace.' + (aoPicked(l).length ? ' Wants add-ons: ' + aoSummaryText(l) + '.' : '') + ' Review and approve to send the agreement.', 'manager-applications');
    A.S.modal = null; A.render(false);
    A.toast('Application sent. The manager sees it under Applications.', 'See manager view', 'manager-applications');
  } else {
    A.S.modal = null; A.render(false);
    A.toast('Application sent to ' + l.name + (aoPicked(l).length ? ' with add-ons: ' + aoSummaryText(l) + ' (est. ' + money(l.price + aoExtra(l)) + ' first year)' : '') + ' (demo only, not delivered anywhere).');
  }
};
A.modals.book = function (d) {
  const l = findListing(d.id), T = termOf(l);
  const dates = (l.dates || []).filter(function (x) { return x >= TODAY_S && (T !== 'day' || spotsLeft(l, x) > 0); });
  const season = l.sz || { name: 'Season', dates: '' };
  const dateField = T === 'day' ? '<div class="field"><label class="f" for="bkDate">Hunt date</label><select id="bkDate">' + dates.map(function (x) { return '<option value="' + x + '"' + (x === (d.date || (A.S.fd && A.S.fd.from)) ? ' selected' : '') + '>' + fmtD(x) + ' · ' + spotsLeft(l, x) + ' spots</option>'; }).join('') + '</select></div>' :
    '<div class="field"><label class="f" for="bkDate">Season</label><select id="bkDate"><option value="' + esc(season.name) + '">' + esc(season.name) + ' · ' + esc(season.dates) + '</option></select></div>';
  const maxH = T === 'day' ? l.maxHunters : Math.max(1, Math.min(groupCap(l), 6, A.listingOpen(l)));
  const lenField = '<div class="field"><label class="f" for="bkN">Hunters</label><select id="bkN" data-chg="book-calc">' + Array.from({ length: maxH }, function (_, i) { return '<option' + (T === 'day' && i + 1 === ((A.S.fd && A.S.fd.hunters) || 1) ? ' selected' : '') + '>' + (i + 1) + '</option>'; }).join('') + '</select></div>';
  return { html: '<h3 id="mtitle">' + (T === 'day' ? 'Book a day hunt at ' : 'Request a seasonal spot at ') + esc(l.name) + '</h3><p class="muted">' + (T === 'day' ? 'The property confirms your date by email. Nothing is charged until confirmed.' : 'The manager confirms and sends a seasonal agreement to sign. Nothing is charged until then.') + '</p>' +
    '<div class="grid2"><div class="field"><label class="f" for="bkName">Full name</label><input id="bkName" type="text" value="Taylor Brooks" autocomplete="name"></div><div class="field"><label class="f" for="bkEmail">Email</label><input id="bkEmail" type="email" value="taylor.brooks@example.com" autocomplete="email"></div></div>' +
    '<div class="grid2">' + dateField + lenField + '</div>' +
    '<div class="field"><label class="f" for="bkMsg">Note to the property (optional)</label><textarea id="bkMsg"></textarea><div class="xs muted mt8">' + SHIELD_NOTE + '</div></div><label class="check"><input type="checkbox" id="bkTerms"> <span>' + HT_LABEL + '</span></label>' +
    '<div class="note note-blue" id="bkTotal" aria-live="polite">' + ic('info', 18) + '<span>' + bookTotalText(l, T === 'day' ? Math.min(l.maxHunters, (A.S.fd && A.S.fd.hunters) || 1) : 1, 1) + '</span></div>' +
    '<div class="row mt16"><button type="button" class="btn btn-primary" data-act="submit-book" data-id="' + l.id + '">' + (T === 'day' ? 'Request this date' : 'Send request') + '</button><button type="button" class="btn" data-act="close-modal">Cancel</button></div>' };
};
function bookTotalText(l, n, h) {
  const T = termOf(l);
  return T === 'day' ? n + ' hunter' + (n > 1 ? 's' : '') + ' × ' + money(l.price) + ' = <strong>' + money(n * l.price) + '</strong> total, paid after the property confirms.' : n + ' hunter' + (n > 1 ? 's' : '') + ' × ' + money(l.price) + ' per season = <strong>' + money(n * l.price) + '</strong> for the season, billed after the manager confirms.';
}
A.CHG['book-calc'] = function () {
  const l = findListing(A.S.modal.data.id), T = termOf(l), n = parseInt(A.val('bkN'), 10) || 1, h = 1;
  const el = document.getElementById('bkTotal'); if (el) el.lastElementChild.innerHTML = bookTotalText(l, n, h);
};
A.ACT.book = function (t) { A.openModal('book', { id: t.dataset.id, date: t.dataset.date || '' }); };
A.ACT['submit-book'] = function (t) {
  const l = findListing(t.dataset.id), T = termOf(l), name = A.val('bkName'), email = A.val('bkEmail');
  if (!name || !/.+@.+\..+/.test(email)) { A.toast('Add your name and a valid email to send the request.'); return; }
  if (!document.getElementById('bkTerms').checked) { A.toast('Please agree to the booking terms to send your request.'); return; }
  const n = parseInt(A.val('bkN'), 10) || 1, h = 1, when = A.val('bkDate');
  if (T === 'day' && n > spotsLeft(l, when)) { A.toast('Only ' + spotsLeft(l, when) + ' spot' + (spotsLeft(l, when) === 1 ? '' : 's') + ' left on ' + fmtD(when) + '. Choose fewer hunters or another date.'); return; }
  if (l.mine && A.dayBookingAdd) { A.dayBookingAdd(l, { name: name, email: email, when: when, n: n, h: h, note: maskContacts(A.val('bkMsg')) }); return; }
  A.S.modal = null; A.render(false);
  A.toast('Request sent to ' + l.name + ' (demo only, not delivered anywhere).');
};
A.modals.ask = function (d) {
  const l = findListing(d.id);
  return { html: '<h3 id="mtitle">Ask the manager about ' + esc(l.name) + '</h3>' +
    '<div class="field"><label class="f" for="qEmail">Your email</label><input id="qEmail" type="email" value="taylor.brooks@example.com"></div>' +
    '<div class="field"><label class="f" for="qMsg">Question</label><textarea id="qMsg">Is the lodge available during archery season, and do hunters need to bring their own feed for blinds?</textarea></div>' +
    '<div class="row"><button type="button" class="btn btn-primary" data-act="send-q">Send question</button><button type="button" class="btn" data-act="close-modal">Cancel</button></div>' };
};
A.ACT.ask = function (t) { A.openModal('ask', { id: t.dataset.id }); };
A.ACT['send-q'] = function () { A.S.modal = null; A.render(false); A.toast('Question sent. Replies arrive by email.'); };

A.shell.market = function () {
  const parts = A.route.split('-');
  const body = parts[1] === 'listing' ? viewListing(parts[2]) : parts[1] === 'dayhunts' ? viewDayHunts() : parts[1] === 'map' ? viewMapPage() : viewSearch();
  return marketHeader() + body;
};
document.addEventListener('keydown', function (e) {
  const t = e.target; if (!(e.key === 'Enter' || e.key === ' ') || !t || !t.classList) return;
  if (t.classList.contains('st') || t.classList.contains('cty') || t.classList.contains('stbadge') || t.classList.contains('lpin') || t.classList.contains('lclus')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
});
