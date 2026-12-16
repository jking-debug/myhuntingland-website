/* Day hunts: manager offerings and bookings. Extends the seed and the manager portal. */
(function () {
  const baseSeed = SEED;
  SEED = function () {
    const s = baseSeed();
    s.dayOffers = [{
      id: 200, mine: true, term: 'day', published: true, name: 'Dos Arroyos Day Hunts', town: 'Hebbronville', acres: 1850, price: 250, type: 'Individual',
      open: 4, total: 4, maxHunters: 4, guided: true, huntType: 'Guided whitetail and hog hunt',
      dates: ['2026-11-28', '2026-12-05', '2026-12-12', '2026-12-19'], includes: ['Guide', 'Field dressing', 'Coffee and breakfast tacos'],
      species: ['Whitetail', 'Hog', 'Quail'], exotics: ['Axis deer', 'Blackbuck antelope'], amen: ['Lodge', 'Electricity'],
      fence: 'Low fence', season: 'Day hunts on open Saturdays', avail: 'Saturdays', days: 1, pal: 1, scene: 'blind', dx: 0, dy: 3,
      desc: 'Guided day hunts on the Dos Arroyos property for guests who are not hunters. Meet at the main gate before sunrise; your guide puts you in a prepared blind and handles field dressing.'
    }];
    s.dayBookings = [
      { id: 'db1', offer: 200, name: 'Chris Ortega', email: 'chris.ortega@example.com', date: '2026-11-28', n: 2, note: 'Father and son, first hog hunt.', status: 'pending', when: '2 days ago' },
      { id: 'db2', offer: 200, name: 'Brandon Pruitt', email: 'b.pruitt@example.com', date: '2026-12-05', n: 1, note: '', status: 'pending', when: 'Yesterday' },
      { id: 'db3', offer: 200, name: 'Amy and Luke Fenner', email: 'fenners@example.com', date: '2026-12-12', n: 3, note: 'Bringing our own rifles.', status: 'confirmed', when: '4 days ago' }
    ];
    s.notifs.manager.unshift({ id: 'nm-dh1', cat: 'Day hunt bookings', title: 'Chris Ortega requested a day hunt', body: '2 hunters on Sat, Nov 28. Confirm or decline from day hunts.', route: 'manager-dayhunts', t: '2 days ago', read: false, via: ['Email'] });
    Object.keys(s.notifs).forEach(function (w) { (s.notifs[w] || []); });
    if (s.notifPrefs) { ['manager', 'member'].forEach(function (w) { if (s.notifPrefs[w] && !s.notifPrefs[w]['Day hunt bookings']) s.notifPrefs[w]['Day hunt bookings'] = { email: true, text: false }; }); }
    return s;
  };

  const baseAll = allListings;
  allListings = function () { return baseAll().concat((A.S.dayOffers || []).filter(function (o) { return o.published; })); };

  MGR_NAV.splice(2, 0, ['dayhunts', 'Day hunts', 'target']);
  function pendingDay() { return (A.S.dayBookings || []).filter(function (b) { return b.status === 'pending'; }).length; }
  A.navBadge = function (k) { const n = k === 'dayhunts' ? pendingDay() : 0; return n ? '<span class="cnt" aria-label="' + n + ' pending">' + n + '</span>' : ''; };

  function offerOf(id) { return (A.S.dayOffers || []).filter(function (o) { return o.id === id; })[0]; }
  function statusB(b) { return b.status === 'confirmed' ? '<span class="badge b-ok">' + ic('check', 13) + ' Confirmed</span>' : b.status === 'declined' ? '<span class="badge b-bad">Declined</span>' : '<span class="badge b-warn">Needs a reply</span>'; }

  A.views.manager.dayhunts = function () {
    const S = A.S, B = S.dayBookings || [], O = S.dayOffers || [];
    const conf = B.filter(function (b) { return b.status === 'confirmed'; });
    const rev = conf.reduce(function (t, b) { const o = offerOf(b.offer); return t + (o ? o.price * b.n : 0); }, 0);
    const hunters = conf.reduce(function (t, b) { return t + b.n; }, 0);
    return pagehead('Day hunts', 'Sell day hunts to anyone, not only your hunters. A hunt can run one day or several, with or without lodging. These show in their own day hunts section on the marketplace, separate from annual and seasonal leases.', '<button type="button" class="btn btn-primary" data-act="dh-new">' + ic('plus', 16) + ' New day hunt offering</button>') +
      '<div class="kpis"><div class="kpi"><div class="k">Needs a reply</div><div class="v">' + pendingDay() + '</div><div class="s">Booking requests</div></div><div class="kpi"><div class="k">Confirmed hunters</div><div class="v">' + hunters + '</div><div class="s">Across all dates</div></div><div class="kpi"><div class="k">Confirmed revenue</div><div class="v">' + money(rev) + '</div><div class="s">Day hunts only</div></div></div>' +
      '<h3 class="mt24">Your offerings</h3>' + (O.length ? O.map(function (o) {
        return '<div class="card mt8"><div class="row between row-wrap"><div><strong>' + esc(o.name) + '</strong> <span class="badge tbadge t-day">Day hunt</span> ' + (o.published ? '<span class="badge b-ok">Live on marketplace</span>' : '<span class="badge">Paused</span>') +
          '<div class="small muted mt8">' + esc(o.huntType) + ' · ' + money(o.price) + ' per hunter per day · up to ' + o.maxHunters + ' hunters · ' + (o.guided ? 'guided' : 'self-guided') + '</div>' +
          '<div class="chips mt8">' + o.dates.slice().sort().map(function (d) { return '<span class="chip chip-plain">' + fmtD(d) + '</span>'; }).join('') + '</div></div>' +
          '<div class="row row-wrap"><button type="button" class="btn btn-sm" data-act="go" data-id="market-listing-' + o.id + '">View in marketplace</button><button type="button" class="btn btn-sm" data-act="dh-toggle" data-id="' + o.id + '">' + (o.published ? 'Pause listing' : 'Publish listing') + '</button></div></div></div>';
      }).join('') : '<div class="empty"><h3>No day hunt offerings yet</h3><p>Create one to sell single-day hunts.</p></div>') +
      '<h3 class="mt24">Booking requests</h3>' + (B.length ? '<div class="card"><div class="tblwrap"><table class="tbl"><thead><tr><th>Guest</th><th>Hunt</th><th>Date</th><th>Hunters</th><th>Total</th><th>Status</th><th><span class="sr">Actions</span></th></tr></thead><tbody>' +
        B.map(function (b) {
          const o = offerOf(b.offer);
          return '<tr><td><strong>' + esc(b.name) + '</strong><div class="small muted">' + esc(b.email) + (b.note ? ' · ' + esc(b.note) : '') + '</div></td><td>' + esc(o ? o.name : '') + '</td><td>' + fmtD(b.date) + '</td><td>' + b.n + '</td><td>' + money(o ? o.price * b.n : 0) + '</td><td>' + statusB(b) + '</td><td>' +
            (b.status === 'pending' ? '<button type="button" class="btn btn-sm btn-primary" data-act="dh-confirm" data-id="' + b.id + '">Confirm</button> <button type="button" class="btn btn-sm" data-act="dh-decline" data-id="' + b.id + '">Decline</button>' : '') + '</td></tr>';
        }).join('') + '</tbody></table></div></div>' : '<div class="empty"><h3>No booking requests yet</h3></div>');
  };

  A.dayBookingAdd = function (l, b) {
    const S = A.S, o = offerOf(l.id); if (!o) return;
    if (b.n > spotsLeft(l, b.when)) { A.toast('Not enough spots left on that date.'); return; }
    S.dayBookings.unshift({ id: 'db' + Date.now(), offer: o.id, name: b.name, email: b.email, date: b.when, n: b.n, note: b.note || '', status: 'pending', intro: TODAY_S, when: 'Just now' });
    A.flag('dayBooked');
    A.notify('manager', 'Day hunt bookings', b.name + ' requested a day hunt', b.n + ' hunter' + (b.n > 1 ? 's' : '') + ' on ' + fmtD(b.when) + ' at ' + o.name + '. Confirm or decline from day hunts.', 'manager-dayhunts');
    S.modal = null; A.render(false);
    A.toast('Request sent. The property sees it under day hunts.', 'See manager view', 'manager-dayhunts');
  };
  function setStatus(id, st) {
    const b = A.S.dayBookings.filter(function (x) { return x.id === id; })[0]; if (!b) return;
    b.status = st; A.log((st === 'confirmed' ? 'Confirmed' : 'Declined') + ' day hunt for ' + b.name); A.render(false);
    A.toast(st === 'confirmed' ? 'Confirmed. ' + b.name + ' gets an email with gate details.' : 'Declined. ' + b.name + ' is told the date is not available.');
  }
  A.ACT['dh-confirm'] = function (t) { setStatus(t.dataset.id, 'confirmed'); };
  A.ACT['dh-decline'] = function (t) { setStatus(t.dataset.id, 'declined'); };
  A.ACT['dh-toggle'] = function (t) { const o = offerOf(parseInt(t.dataset.id, 10)); o.published = !o.published; A.render(false); A.toast(o.published ? 'Day hunts are live on the marketplace.' : 'Listing paused. It is hidden from the marketplace.'); };
  A.ACT['dh-new'] = function () { A.openModal('dhnew'); };
  A.modals.dhnew = function () {
    return { html: '<h3 id="mtitle">New day hunt offering</h3><p class="muted">Guests book a start date. A hunt can run one day or several, with or without lodging. Every booking takes a 20% non-refundable deposit, and guests cannot cancel within 30 days of the hunt.</p>' +
      '<div class="field"><label class="f" for="dhName">Offering name</label><input id="dhName" type="text" value="Dos Arroyos Dove and Quail Day"></div>' +
      '<div class="field"><label class="f" for="dhType">Hunt type</label><input id="dhType" type="text" value="Self-guided dove and quail hunt"></div>' +
      '<div class="grid3" style="gap:12px"><div class="field"><label class="f" for="dhPrice">Price per hunter per day</label><input id="dhPrice" type="number" min="25" value="250"></div><div class="field"><label class="f" for="dhMax">Max hunters per day</label><input id="dhMax" type="number" min="1" max="20" value="6"></div><div class="field"><label class="f" for="dhGuide">Guide</label><select id="dhGuide"><option value="no">Self-guided</option><option value="yes">Guided</option></select></div></div>' +
      '<div class="grid2" style="gap:12px"><div class="field"><label class="f" for="dhDate">First date</label><input id="dhDate" type="date" min="' + TODAY_S + '" value="' + addDays(TODAY_S, 10) + '"></div><div class="field"><label class="f" for="dhRep">Repeat</label><select id="dhRep"><option value="0">This date only</option><option value="4">Same day each week, 4 weeks</option><option value="8">Same day each week, 8 weeks</option></select></div></div>' +
      '<div class="grid2" style="gap:12px"><div class="field"><label class="f" for="dhLen">Hunt length (days)</label><input id="dhLen" type="number" min="1" max="14" value="1"></div><div class="field"><label class="f" for="dhLodge">Lodging</label><select id="dhLodge"><option value="none">No lodging</option><option value="available">Lodging available</option><option value="included">Lodging included</option></select></div></div>' +
      '<div class="field"><label class="f" for="dhInc">What is included (separate with commas)</label><input id="dhInc" type="text" value="Shaded stands, Water and ice"></div>' +
      '<div class="field"><label class="f" for="dhSp">Game (separate with commas)</label><input id="dhSp" type="text" value="Dove, Quail"></div>' +
      '<div class="row mt16"><button type="button" class="btn btn-primary" data-act="dh-save">Publish to day hunts</button><button type="button" class="btn" data-act="close-modal">Cancel</button></div>' };
  };
  A.ACT['dh-save'] = function () {
    const name = A.val('dhName'), price = parseInt(A.val('dhPrice'), 10), max = parseInt(A.val('dhMax'), 10), d0 = A.val('dhDate'), rep = parseInt(A.val('dhRep'), 10) || 0;
    if (!name || !(price > 0) || !(max > 0) || !d0 || d0 < TODAY_S) { A.toast('Add a name, a price, a hunter limit and a future first date.'); return; }
    const dates = [d0]; for (let i = 1; i <= rep; i++) dates.push(addDays(d0, i * 7));
    const list = function (id) { return A.val(id).split(',').map(function (x) { return x.trim(); }).filter(Boolean); };
    const o = { id: 200 + A.S.dayOffers.length + Math.floor(Math.random() * 1), mine: true, term: 'day', published: true, name: name, town: 'Hebbronville', acres: 1850, price: price, type: 'Individual', open: max, total: max, maxHunters: max,
      huntDays: Math.max(1, Math.min(14, parseInt(A.val('dhLen'), 10) || 1)), lodging: A.val('dhLodge') || 'none', guided: A.val('dhGuide') === 'yes', huntType: A.val('dhType') || 'Day hunt', dates: dates, includes: list('dhInc'), species: list('dhSp').length ? list('dhSp') : ['Whitetail'], exotics: ['Axis deer', 'Blackbuck antelope'], amen: ['Electricity'],
      fence: 'Low fence', season: 'Day hunts on listed dates', avail: 'See dates', days: 1, pal: 4, scene: 'oak', dx: 3, dy: -2, desc: 'Day hunts on the Dos Arroyos property, booked by start date. The property confirms each request by email.' };
    A.S.dayOffers.push(o); A.flag('dayOffered'); A.S.modal = null; A.render(false);
    A.toast('Published. It appears in the day hunts section of the marketplace.', 'View', 'market-listing-' + o.id);
  };
})();
