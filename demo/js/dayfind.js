/* Find a day hunt: its own section of the marketplace, separate from annual and seasonal leases. */

function spotsLeft(l, date) {
  if (!l.mine) return l.maxHunters || 0;
  const taken = (A.S.dayBookings || []).filter(function (b) { return b.offer === l.id && b.date === date && b.status !== 'declined'; }).reduce(function (t, b) { return t + b.n; }, 0);
  return Math.max(0, (l.maxHunters || 0) - taken);
}

(function () {
  const baseSeed = SEED;
  SEED = function () {
    const s = baseSeed();
    s.fd = { home: false, guests: false, term: 'day', from: '', to: '', range: '', counties: [], mapView: null, mapTool: 'pan', countyOpen: false, cdq: '', species: [], tile: '', exo: false, style: '', hunters: 1, price: 'any', sort: 'soon' };
    return s;
  };

  const TILES = [
    { id: 'deer', label: 'Whitetail deer', sub: 'Blinds, guides, classic Texas', emoji: '🦌', icon: 'target', species: ['Whitetail'] },
    { id: 'hog', label: 'Hog', sub: 'Day and night hunts, no season limit', emoji: '🐗', icon: 'shield', species: ['Hog'] },
    { id: 'dove', label: 'Dove', sub: 'Shaded stands and half-day hunts', emoji: '🕊️', icon: 'spark', species: ['Dove'] },
    { id: 'quail', label: 'Quail', sub: 'Bird dogs and walk-up hunts', emoji: '🐦', icon: 'spark', species: ['Quail'] },
    { id: 'water', label: 'Ducks', sub: 'Ducks over water', emoji: '🦆', icon: 'map', species: ['Duck'] },
    { id: 'exotic', label: 'Exotics', sub: 'Axis, blackbuck, aoudad, nilgai and more', emoji: '🐐', icon: 'tree', exo: true },
    { id: 'coyote', label: 'Coyote', sub: 'Predator calling', emoji: '🐺', icon: 'shield', species: ['Coyote'] },
    { id: 'bobcat', label: 'Bobcat', sub: 'Predator calling', emoji: '🐱', icon: 'shield', species: ['Bobcat'] },
    { id: 'gator', label: 'Alligator', sub: 'Guided marsh and bayou hunts', emoji: '🐊', icon: 'target', species: ['Alligator'] }
  ];

  function pool() { return allListings().filter(function (l) { return termOf(l) === 'day' && A.listingOpen(l) > 0; }); }
  function futureDates(l) { return (l.dates || []).filter(function (d) { return d >= TODAY_S; }).sort(); }
  function weekend(off) {
    const dow = pd(TODAY_S).getDay(), sat = addDays(TODAY_S, ((6 - dow + 7) % 7) + 7 * off);
    return [sat, addDays(sat, 1)];
  }
  function rangeFor(id) {
    if (id === 'weekend') return weekend(0);
    if (id === 'next') return weekend(1);
    if (id === '30') return [TODAY_S, addDays(TODAY_S, 30)];
    return ['', ''];
  }
  /* Filter predicate; skipDate lets the calendar count hunts per day under all the other filters. */
  function passes(l, skipDate) {
    const f = A.S.fd;
    if (f.counties.length && f.counties.indexOf(countyOf(l)) < 0) return false;
    if ((f.regions || []).length && f.regions.indexOf(REGION_OF[countyOf(l)]) < 0) return false; /* a region picked on the map or in the Region list narrows the list too */
    if (f.species.length && !f.species.some(function (x) { return l.species.indexOf(x) >= 0; })) return false;
    if (f.exo && !(l.exotics || []).length) return false;
    if ((f.exoList || []).length && !exoMatch(f.exoList, l.exotics)) return false;
    if (f.style && (l.guided ? 'Guided' : 'Self-guided') !== f.style) return false;
    if (f.home && !l.home && lodgingOf(l) === 'none') return false;
    if (f.guests && !guestsAllowed(l)) return false;
    if (f.premium && !isPrem(l)) return false;
    if (!priceOk(l, f.price)) return false;
    if (!skipDate && !matchDates(l).length) return false;
    return true;
  }
  function matchDates(l) {
    const f = A.S.fd;
    return futureDates(l).filter(function (d) { return (!f.from || d >= f.from) && (!f.to || d <= f.to) && spotsLeft(l, d) >= f.hunters; });
  }
  /* Day hunts matching every filter except where: the map's number circles count these, so they always add up to the list. */
  A.dhMatchAnywhere = function () {
    const f = A.S.fd, c = f.counties, r = f.regions; f.counties = []; f.regions = [];
    try { return pool().filter(function (l) { return passes(l, false); }); } finally { f.counties = c; f.regions = r; }
  };
  function results() {
    const f = A.S.fd, L = pool().filter(function (l) { return passes(l, false); });
    L.sort(function (a, b) {
      if (f.sort === 'price') return a.price - b.price;
      if (f.sort === 'size') return b.maxHunters - a.maxHunters;
      return (matchDates(a)[0] || '9') < (matchDates(b)[0] || '9') ? -1 : 1;
    });
    return featFirst(L);
  }
  function dayCounts() {
    const c = {}, f = A.S.fd;
    pool().filter(function (l) { return passes(l, true); }).forEach(function (l) {
      futureDates(l).forEach(function (d) { if (spotsLeft(l, d) >= f.hunters) c[d] = (c[d] || 0) + 1; });
    });
    return c;
  }
  const fdate = function (d) { return fmtD(d); };
  const filtersActive = function () { const f = A.S.fd; return f.guests || f.home || f.from || f.counties.length || f.species.length || f.exo || (f.exoList || []).length || f.style || f.price !== 'any' || f.hunters > 1; };

  /* ---------- date picker: a calendar that opens under the Date field; click one day, or click a start and an end day ---------- */
  function monthStart() { const f = A.S.fd; return f.calMonth || TODAY_S.slice(0, 8) + '01'; }
  function shortD(d) { const x = pd(d); return MONS[x.getMonth()].slice(0, 3) + ' ' + x.getDate(); }
  function dateLabel() { const f = A.S.fd; return !f.from ? 'Any date' : f.from === f.to ? fdate(f.from) : shortD(f.from) + ' to ' + shortD(f.to); }
  function dateDropHtml() {
    const f = A.S.fd, open = !!f.dateOpen;
    return '<div class="sdrop dsel"><label id="dhDateL">Date</label><button type="button" class="sdrop-btn" data-act="dh-datetoggle" aria-haspopup="dialog" aria-expanded="' + open + '" aria-labelledby="dhDateL dhDateV"><span id="dhDateV">' + dateLabel() + '</span>' + ic('calendar', 16) + '</button>' + (open ? datePanelHtml() : '') + '</div>';
  }
  function datePanelHtml() {
    const f = A.S.fd, m0 = monthStart(), C = dayCounts(), first = pd(m0), lead = first.getDay(), dim = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const title = first.toLocaleString('en-US', { month: 'long', year: 'numeric' }), canPrev = m0 > TODAY_S.slice(0, 8) + '01';
    let cells = ''; for (let i = 0; i < lead; i++) cells += '<span></span>';
    for (let n = 1; n <= dim; n++) {
      const d = m0.slice(0, 8) + (n < 10 ? '0' : '') + n, past = d < TODAY_S, c = C[d] || 0, inR = f.from && d >= f.from && d <= f.to, edge = f.from && (d === f.from || d === f.to);
      cells += '<button type="button" class="cal-cell' + (inR ? ' on' : '') + (edge ? ' edge' : '') + (c ? ' has' : '') + (d === TODAY_S ? ' today' : '') + '"' + (past ? ' disabled' : '') + ' data-act="dh-pick" data-id="' + d + '" aria-pressed="' + !!inR + '" aria-label="' + fmtLong(d) + (c ? ': ' + c + ' hunt' + (c === 1 ? '' : 's') + ' open' : '') + '"><span class="cd">' + n + '</span>' + (c ? '<span class="cn">' + c + '</span>' : '') + '</button>';
    }
    return '<div class="sdrop-panel dpanel" role="dialog" aria-label="Choose dates">' +
      '<div class="row between"><button type="button" class="btn btn-ghost btn-sm" data-act="dh-month" data-id="-1"' + (canPrev ? '' : ' disabled') + ' aria-label="Previous month">' + ic('back', 16) + '</button><strong>' + title + '</strong><button type="button" class="btn btn-ghost btn-sm" data-act="dh-month" data-id="1" aria-label="Next month">' + ic('arrow', 16) + '</button></div>' +
      '<div class="cal-dows mt8">' + DOWS.map(function (d) { return '<span>' + d.slice(0, 2) + '</span>'; }).join('') + '</div><div class="cal-grid dgrid">' + cells + '</div>' +
      '<p class="small muted mt8 mb0">' + (f.picking ? 'Now click the last day of your hunt, or click the same day again for one day.' : 'Click a day. For more than one day, click the first and last day.') + '</p>' +
      '<div class="row between mt8"><span class="small"><strong>' + dateLabel() + '</strong></span><span class="row"><button type="button" class="btn btn-sm" data-act="dh-dateclear">Clear</button><button type="button" class="btn btn-sm btn-primary" data-act="dh-datedone">Done</button></span></div></div>';
  }
  A.ACT['dh-datetoggle'] = function () { const f = A.S.fd; f.dateOpen = !f.dateOpen; f.picking = false; if (f.dateOpen && f.from) f.calMonth = f.from.slice(0, 8) + '01'; A.render(false); };
  A.ACT['dh-month'] = function (t) { const f = A.S.fd, d = pd(monthStart()), n = new Date(d.getFullYear(), d.getMonth() + parseInt(t.dataset.id, 10), 1); f.calMonth = n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-01'; A.render(false); };
  A.ACT['dh-pick'] = function (t) {
    const f = A.S.fd, d = t.dataset.id; f.range = '';
    if (f.picking && d >= f.from) { f.to = d; f.picking = false; } else { f.from = f.to = d; f.picking = true; }
    A.render(false);
  };
  A.ACT['dh-dateclear'] = function () { const f = A.S.fd; f.from = f.to = ''; f.range = ''; f.picking = false; A.render(false); };
  A.ACT['dh-datedone'] = function () { const f = A.S.fd; f.dateOpen = false; f.picking = false; A.render(false); };
  document.addEventListener('click', function (e) { const f = A.S && A.S.fd; if (f && f.dateOpen && e.target.closest && !e.target.closest('.dsel')) { f.dateOpen = false; f.picking = false; A.render(false); } });
  document.addEventListener('keydown', function (e) { const f = A.S && A.S.fd; if (e.key === 'Escape' && f && f.dateOpen) { f.dateOpen = false; f.picking = false; A.render(false); } });

  /* ---------- sections ---------- */
  function searchHtml() {
    const f = A.S.fd, one = f.from && f.from === f.to;
    const opt = function (v, t, cur) { return '<option value="' + v + '"' + (String(cur) === String(v) ? ' selected' : '') + '>' + t + '</option>'; };
    const game = f.exo && !f.species.length ? '__exotic' : f.species.length === 1 ? f.species[0] : '';
    const chip = function (id, label) { return '<button type="button" class="rchip" data-act="dh-range" data-id="' + id + '" aria-pressed="' + (f.range === id || (id === 'any' && !f.from)) + '">' + label + '</button>'; };
    return '<div class="searchbar dh-search" role="search">' +
      dateDropHtml() +
      countyDropHtml() +
      gameDropHtml(true) +
      '<div><label for="dhHunters">Hunters</label><select id="dhHunters" data-chg="dh-hunters">' + [1, 2, 3, 4, 5].map(function (n) { return opt(n, n === 5 ? '5+ hunters' : n + (n === 1 ? ' hunter' : ' hunters'), f.hunters); }).join('') + '</select></div>' +
      '<div><label for="dhStyle">Hunt style</label><select id="dhStyle" data-chg="dh-style">' + opt('', 'Any style', f.style) + opt('Guided', 'Guided', f.style) + opt('Self-guided', 'Self-guided', f.style) + '</select></div>' +
      '<div><label for="dhPrice">Price per day</label><select id="dhPrice" data-chg="dh-price">' + priceOptions('day').map(function (o) { return opt(o[0], o[1], f.price); }).join('') + '</select></div>' +
      '<div class="sb-foot"><div class="rchips" role="group" aria-label="Quick filters"><span class="small muted">When:</span>' + chip('weekend', 'This weekend') + chip('next', 'Next weekend') + chip('30', 'Next 30 days') + chip('any', 'Any date') + '<span class="rsep"></span><button type="button" class="rchip" data-act="dh-flag" data-id="guests" aria-pressed="' + !!f.guests + '">' + ic('users', 14) + ' Guests allowed</button><button type="button" class="rchip" data-act="dh-flag" data-id="home" aria-pressed="' + !!f.home + '">' + ic('home', 14) + ' Lodging</button><button type="button" class="rchip" data-act="dh-flag" data-id="premium" aria-pressed="' + !!f.premium + '">' + ic('shield', 14) + ' Premium</button></div>' +
      '<button type="button" class="btn btn-yellow" data-act="dh-scroll">' + ic('search', 18) + ' Search day hunts</button></div></div>';
  }

  function calendarHtml() {
    const f = A.S.fd, C = dayCounts(), start = addDays(TODAY_S, -pd(TODAY_S).getDay());
    let cells = '';
    for (let i = 0; i < 35; i++) {
      const d = addDays(start, i), past = d < TODAY_S, n = C[d] || 0, on = f.from && d >= f.from && d <= f.to, dt = pd(d);
      const first = dt.getDate() === 1 || i === 0;
      cells += '<button type="button" class="cal-cell' + (on ? ' on' : '') + (n ? ' has' : '') + (d === TODAY_S ? ' today' : '') + '"' + (past || !n ? ' disabled' : '') + ' data-act="dh-day" data-id="' + d + '" aria-pressed="' + !!on + '" aria-label="' + fdate(d) + ': ' + (n ? n + ' day hunts available' : 'none available') + '">' +
        (first ? '<span class="cm">' + MONS[dt.getMonth()].slice(0, 3) + '</span>' : '') + '<span class="cd">' + dt.getDate() + '</span>' + (n ? '<span class="cn">' + n + '</span>' : '') + '</button>';
    }
    return '<div class="dhcard"><div class="row between row-wrap"><h3>Pick a date</h3><span class="small muted">Numbers show hunts open that day' + (f.hunters > 1 ? ' for ' + (f.hunters >= 5 ? '5+' : f.hunters) + ' hunters' : '') + '</span></div>' +
      '<div class="cal-dows">' + DOWS.map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div><div class="cal-grid">' + cells + '</div></div>';
  }
  function tilesHtml() {
    const f = A.S.fd, P = pool();
    const cnt = function (t) { return P.filter(function (l) { return t.exo ? (l.exotics || []).length : l.species.some(function (x) { return t.species.indexOf(x) >= 0; }); }).length; };
    return '<div class="dhcard"><h3>Browse by species</h3><div class="tiles">' + TILES.filter(function (t) { return cnt(t) > 0 || f.tile === t.id; }).map(function (t) {
      const n = cnt(t);
      return '<button type="button" class="tile' + (f.tile === t.id ? ' on' : '') + '" data-act="dh-tile" data-id="' + t.id + '" aria-pressed="' + (f.tile === t.id) + '"><span class="ti" aria-hidden="true">' + t.emoji + '</span><span class="tt"><strong>' + t.label + '</strong></span><span class="tn">' + n + '</span></button>';
    }).join('') + '</div></div>';
  }
  function chipsHtml() {
    const f = A.S.fd, out = [];
    const c = function (key, label) { out.push('<button type="button" class="fchip" data-act="dh-remove" data-id="' + key + '" aria-label="Remove filter ' + esc(label) + '">' + esc(label) + ' ' + ic('x', 12) + '</button>'); };
    if (f.from) c('date', f.from === f.to ? fdate(f.from) : fdate(f.from) + ' to ' + fdate(f.to));
    if (f.counties.length) c('counties', countyLabel());
    if (f.tile) c('tile', TILES.filter(function (t) { return t.id === f.tile; })[0].label); else if (f.species.length) c('species', f.species.map(gameLabel).join(', ')); else if (f.exo) c('exo', 'Exotic game');
    if ((f.exoList || []).length) c('exoList', f.exoList.join(', '));
    if (f.style) c('style', f.style);
    if (f.price !== 'any') c('price', priceOptions('day').filter(function (o) { return o[0] === f.price; })[0][1]);
    if (f.hunters > 1) c('hunters', f.hunters >= 5 ? '5+ hunters' : f.hunters + ' hunters');
    if (f.guests) c('guests', 'Guests allowed');
    if (f.home) c('home', 'Lodging');
    if (f.premium) c('premium', 'Premium only');
    return out.length ? '<div class="fchips"><span class="small muted">Showing:</span>' + out.join('') + '<button type="button" class="linkbtn" data-act="dh-clear">Clear all</button></div>' : '';
  }
  function dayCard(l) {
    const f = A.S.fd, md = matchDates(l), all = futureDates(l), show = (md.length ? md : all).slice(0, 3), fav = A.S.favs.indexOf(l.id) >= 0;
    return '<article class="lcard dcard' + (isFeat(l) ? ' is-feat' : '') + (isPrem(l) ? ' is-prem' : '') + '" id="dcard-' + l.id + '"><div class="img">' + scene(l.pal + l.id, l.scene, { label: l.name + ' illustration' }) +
      '<div class="badges"><span class="badge tbadge t-day">' + (l.guided ? 'Guided' : 'Self-guided') + '</span>' + promoBadges(l) + '<span class="badge">Up to ' + l.maxHunters + ' hunters</span></div>' +
      '<button type="button" class="fav" data-act="fav" data-id="' + l.id + '" aria-pressed="' + fav + '" aria-label="Save ' + esc(l.name) + ' to favorites">' + ic('heart', 20) + '</button></div>' +
      '<div class="body"><h3><a href="#market-listing-' + l.id + '" data-act="open-listing" data-id="' + l.id + '">' + esc(l.name) + '</a></h3>' +
      '<div class="muted small">' + ic('pin', 14) + ' ' + l.town + ', ' + countyOf(l) + ' County · ' + esc(driveTxt(l)) + '</div>' +
      '<div class="small"><strong>' + esc(l.huntType) + '</strong>' + (huntDays(l) > 1 || lodgingLabel(l) ? ' · ' + [huntDays(l) > 1 ? lengthLabel(l) : '', lodgingLabel(l)].filter(Boolean).join(' · ') : '') + '</div><div class="small muted">' + (l.guided ? 'Guide: ' : 'Host: ') + esc(ensureDay(l).guide.name) + '</div>' +
      tagsHtml(l) + keyFeatures(l) +
      '<div class="dates"><div class="small muted">' + (md.length && (f.from) ? 'Open on your dates' : 'Next dates') + '</div><div class="chips">' + show.map(function (d) { return '<span class="chip chip-date">' + fdate(d) + ' <b>' + spotsLeft(l, d) + '</b></span>'; }).join('') + ((md.length || all.length) > show.length ? '<span class="chip chip-plain">+' + ((md.length ? md : all).length - show.length) + ' more</span>' : '') + '</div></div>' +
      '<div class="foot">' + dayFromPrice(l) + '<span class="small muted">' + (l.includes || []).slice(0, 1).join('') + ((l.includes || []).length > 1 ? ' +' + (l.includes.length - 1) : '') + ' included</span></div></div></article>';
  }
  function resultsHtml() {
    const f = A.S.fd, L = results(), P = pool(), counties = {};
    L.forEach(function (l) { counties[countyOf(l)] = 1; });
    return '<section class="wrap dh-results" id="dhResults"><div class="results-head"><div class="grow"><h2 style="font-size:24px" id="count">' + L.length + ' day hunt' + (L.length === 1 ? '' : 's') + ' open in ' + (f.counties.length ? countyLabel() : (f.regions || []).length ? f.regions.map(function (r) { return REGION_BY[r].name; }).join(', ') : 'Texas') + '</h2>' +
      '<div class="muted small">' + L.length + ' of ' + P.length + ' offerings' + (L.length ? ' across ' + Object.keys(counties).length + ' count' + (Object.keys(counties).length === 1 ? 'y' : 'ies') : '') + '. Sample data.</div></div>' +
      '<label class="sr" for="dhSort">Sort</label><select id="dhSort" data-chg="dh-sort" style="width:auto">' + [['soon', 'Soonest date'], ['price', 'Price, low to high'], ['size', 'Largest group']].map(function (o) { return '<option value="' + o[0] + '"' + (f.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
      chipsHtml() + featNote(L) +
      (L.length ? '<div class="cards">' + L.map(dayCard).join('') + '</div>' : '<div class="empty"><h3>No day hunts match those choices</h3><p>Try a different date or fewer filters. New dates are added by properties all the time.</p><button type="button" class="btn btn-primary" data-act="dh-clear">Clear filters</button></div>') + '</section>';
  }
  function howHtml() {
    const step = function (n, t, b) { return '<div class="card"><div class="hn">' + n + '</div><strong>' + t + '</strong><p class="small muted mb0">' + b + '</p></div>'; };
    return '<section class="wrap dh-how"><h2>How a day hunt works</h2><div class="grid3 mt16">' +
      step(1, 'Pick a date and a hunt', 'Filter by date, county, game and group size. Every date shown has room for your party.') +
      step(2, 'Book and pay online', 'Choose a start date and your party size, then pay a 20% deposit (or the full price) by card. The cancellation policy is shown before you pay.') +
      step(3, 'Get your code, sign, and hunt', 'We email a confirmation code, the hunt details and a calendar invite, plus a link to sign any paperwork. No membership, no annual agreement.') + '</div></section>';
  }
  function faqHtml() {
    const q = [
      ['What is included?', 'Each listing shows what comes with the hunt, such as a guide, field dressing, meals or shaded stands. Bring your own license, gear and ammunition unless the listing says otherwise.'],
      ['Do I need a license?', 'A valid Texas hunting license is generally required, and hunter education may apply. The property tells you what it needs when it confirms. Check Texas Parks and Wildlife rules before you go.'],
      ['When am I charged?', 'When you book. Every day hunt takes a 20% deposit by card, or you can pay in full. The balance is due when the guide says. Some guides approve each request first; then your card is only held until they confirm. (Sample flow; no real charges in the prototype.)'],
      ['What if I need to cancel?', 'The 20% deposit is never refundable, and you cannot cancel within 30 days of the hunt. Cancel earlier and you lose only the deposit. If the guide cancels or declines, you always get a full refund.'],
      ['Can I bring kids or guests?', 'Choose the number of hunters when you book. Youth and non-hunting guests are decided by each property; ask in your note when you request.']
    ];
    return '<section class="wrap dh-faq"><h2>Questions hunters ask</h2><div class="faqs mt16">' + q.map(function (x, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary>' + x[0] + '</summary><p>' + x[1] + '</p></details>'; }).join('') + '</div></section>';
  }
  function hostHtml() {
    return '<section class="wrap"><div class="hostcta"><div class="grow"><h2>Own or manage a property?</h2><p>Sell single-day hunts without running a lease program. Pick your dates and price, set a group size, and confirm each request in one place.</p></div>' +
      '<div class="row row-wrap"><button type="button" class="btn btn-yellow" data-act="go" data-id="market-dayhosts">' + ic('plus', 16) + ' List your day hunts</button><button type="button" class="btn btn-ghost-light" data-act="go" data-id="market-search">Looking for a lease instead?</button></div></div></section>';
  }

  window.viewDayHunts = function () {
    const f = A.S.fd, P = pool(), cnt = {};
    P.forEach(function (l) { cnt[countyOf(l)] = 1; });
    return '<section class="hero dh-hero"><div class="wrap"><div class="kicker">Texas day hunts</div><h1>Book a Day Hunt, Guided Day Hunt, or Hunt with Lodging</h1><p class="lead">Day hunts are booked one day at a time: pick a date, pick your hunters, and go. No membership and no annual agreement.</p><h2 class="sr">Search day hunts</h2>' +
      
      searchHtml() + '</div></section>' +
      '<section class="dh-band"><div class="wrap dh-grid"><div class="dh-map">' + texasMapHtml() + '</div><div class="dh-side">' + tilesHtml() + '</div></div></section>' +
      resultsHtml() + howHtml() + faqHtml() + hostHtml();
  };

  /* ---------- actions ---------- */
  const go = function () { A.render(false); };
  A.CHG['dh-date'] = function (t) { const f = A.S.fd; f.from = f.to = t.value || ''; f.range = ''; go(); };
  A.CHG['dh-gcb'] = function (t) { const f = A.S.fd, v = t.dataset.v, i = f.species.indexOf(v); f.tile = ''; if (t.checked && i < 0) f.species.push(v); else if (!t.checked && i >= 0) f.species.splice(i, 1); go(); };
  A.CHG['dh-gexo'] = function (t) { const f = A.S.fd, v = t.dataset.v; f.exoList = f.exoList || []; const i = f.exoList.indexOf(v); f.tile = ''; if (t.checked && i < 0) f.exoList.push(v); else if (!t.checked && i >= 0) f.exoList.splice(i, 1); go(); };
  A.CHG['dh-game'] = function (t) { const f = A.S.fd; f.tile = ''; f.exo = t.value === '__exotic'; f.species = t.value && t.value !== '__exotic' ? [t.value] : []; go(); };
  A.CHG['dh-hunters'] = function (t) { A.S.fd.hunters = parseInt(t.value, 10) || 1; go(); };
  A.CHG['dh-style'] = function (t) { A.S.fd.style = t.value; go(); };
  A.CHG['dh-price'] = function (t) { A.S.fd.price = t.value; go(); };
  A.CHG['dh-sort'] = function (t) { A.S.fd.sort = t.value; go(); };
  A.ACT['dh-range'] = function (t) { const f = A.S.fd, r = rangeFor(t.dataset.id); f.range = t.dataset.id === 'any' ? '' : t.dataset.id; f.from = r[0]; f.to = r[1]; go(); };
  A.ACT['dh-day'] = function (t) { const f = A.S.fd, d = t.dataset.id; if (f.from === d && f.to === d) { f.from = f.to = ''; } else { f.from = f.to = d; } f.range = ''; go(); };
  A.ACT['dh-tile'] = function (t) {
    const f = A.S.fd, tile = TILES.filter(function (x) { return x.id === t.dataset.id; })[0];
    if (f.tile === tile.id) { f.tile = ''; f.species = []; f.exo = false; } else { f.tile = tile.id; f.species = (tile.species || []).slice(); f.exo = !!tile.exo; }
    go(); const r = document.getElementById('dhResults'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  A.ACT['dh-remove'] = function (t) {
    const f = A.S.fd, k = t.dataset.id;
    if (k === 'date') { f.from = f.to = ''; f.range = ''; } else if (k === 'counties') f.counties = []; else if (k === 'tile' || k === 'species' || k === 'exo') { f.tile = ''; f.species = []; f.exo = false; }
    else if (k === 'exoList') f.exoList = []; else if (k === 'style') f.style = ''; else if (k === 'price') f.price = 'any'; else if (k === 'hunters') f.hunters = 1; else if (k === 'guests') f.guests = false; else if (k === 'home') f.home = false; else if (k === 'premium') f.premium = false;
    go();
  };
  A.ACT['dh-clear'] = function () { const f = A.S.fd; f.from = f.to = ''; f.range = ''; f.counties = []; f.species = []; f.exoList = []; f.tile = ''; f.exo = false; f.style = ''; f.price = 'any'; f.hunters = 1; f.guests = false; f.home = false; f.premium = false; go(); };
  A.ACT['dh-flag'] = function (t) { const f = A.S.fd; f[t.dataset.id] = !f[t.dataset.id]; go(); };
  A.ACT['dh-scroll'] = function () { const r = document.getElementById('dhResults'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
})();
