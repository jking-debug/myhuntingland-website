/* Featured Listing / Featured Day Hunt (paid placement, 30 days) and Premium listings (top-tier, reviewed by MyHuntingLand).
   Featured: sorted first and badged, limited spots per county. Premium: a quality designation earned by review, not bought.
   Payments are simulated in the prototype. */
(function () {
  const baseSeed = SEED;
  SEED = function () {
    const s = baseSeed(), set = function (id, o) { s.listings.forEach(function (l) { if (l.id === id) Object.assign(l, o); }); };
    set(2, { featuredUntil: '2027-01-10' }); set(5, { featuredUntil: '2026-12-28' });
    set(4, { premium: true }); set(1, { premium: true });
    set(11, { featuredUntil: '2026-12-20' }); set(12, { featuredUntil: '2027-01-05' }); set(13, { premium: true, featuredUntil: '2026-12-30' });
    return s;
  };

  const dayKind = function (l) { return termOf(l) === 'day'; };
  function featCount(l) { return allListings().filter(function (x) { return !x.own || true; }).filter(function (x) { return x.id !== l.id && isFeat(x) && dayKind(x) === dayKind(l) && countyOf(x) === countyOf(l); }).length; }
  const spotsFree = function (l) { return Math.max(0, PRICING.featSlots - featCount(l)); };
  const fee = function (l) { return dayKind(l) ? PRICING.featDay : PRICING.featLease; };
  const label = function (l) { return dayKind(l) ? 'Featured day hunt' : 'Featured listing'; };
  const noun = function (l) { return dayKind(l) ? 'day hunt' : 'listing'; };
  /* the thing being promoted: the manager's own lease listing (stored on ranch) or a day hunt offering (stored on the offering) */
  function target(kind, id) {
    if (kind === 'lease') return { l: ownListing(), store: A.S.ranch };
    const o = (A.S.dayOffers || []).filter(function (x) { return String(x.id) === String(id); })[0];
    return o ? { l: o, store: o } : null;
  }
  const shortD = function (d) { return fmtD(d); };

  function promoRow(kind, id, name) {
    const t = target(kind, id); if (!t) return '';
    const l = t.l, st = t.store, feat = isFeat(l), prem = st.premium === 'approved' || st.premium === true, pend = st.premium === 'pending';
    const free = spotsFree(l);
    return '<div class="promo-row"><div class="promo-h"><strong>' + esc(name) + '</strong>' + promoBadges(l) + '</div><div class="grid2 mt8">' +
      '<div class="promo-box"><div class="row between row-wrap"><strong>' + ic('spark', 16) + ' ' + label(l) + '</strong><span class="small"><b>' + money(fee(l)) + '</b> / 30 days</span></div>' +
      '<p class="small muted mt8">Your ' + noun(l) + ' is shown first in search results with a Featured badge. Only ' + PRICING.featSlots + ' ' + (dayKind(l) ? 'day hunts' : 'listings') + ' can be featured at a time in each county, so it stands out.</p>' +
      '<div class="small">' + (feat ? '<strong>' + (PRICING.featSlots - free) + ' of ' + PRICING.featSlots + '</strong> featured spots in use' : '<strong>' + free + ' of ' + PRICING.featSlots + '</strong> spots open') + ' in ' + esc(countyOf(l)) + ' County</div>' +
      (feat ? '<div class="small mt8">' + ic('check', 14) + ' Featured until <strong>' + shortD(l.featuredUntil) + '</strong></div>' : '') +
      '<div class="row row-wrap mt8"><button type="button" class="btn btn-sm btn-yellow" data-act="feat-open" data-kind="' + kind + '" data-id="' + id + '"' + (!feat && !free ? ' disabled' : '') + '>' + (feat ? 'Add 30 more days' : 'Feature this ' + noun(l)) + '</button>' + (feat ? '<button type="button" class="btn btn-sm" data-act="feat-stop" data-kind="' + kind + '" data-id="' + id + '">Stop featuring</button>' : '') + '</div>' +
      (!feat && !free ? '<div class="xs muted mt8">All spots are taken in your county right now. Check back when a featured listing ends.</div>' : '') + '</div>' +
      '<div class="promo-box"><div class="row between row-wrap"><strong>' + ic('shield', 16) + ' Premium listing</strong><span class="small"><b>No charge</b>, by review</span></div>' +
      '<p class="small muted mt8">Premium is for top-notch and luxury properties. MyHuntingLand reviews the property and listing, then adds a Premium badge and a Premium filter for hunters. You cannot buy it.</p>' +
      (prem ? '<div class="small">' + ic('check', 14) + ' <strong>Approved.</strong> Your Premium badge is live.</div>' :
        pend ? '<div class="small"><span class="badge b-warn">In review</span> We reply within 3 business days.</div><div class="mt8"><button type="button" class="btn btn-ghost btn-sm" data-act="prem-demo" data-kind="' + kind + '" data-id="' + id + '">Prototype: approve as staff</button></div>' :
        '<div class="row row-wrap mt8"><button type="button" class="btn btn-sm btn-primary" data-act="prem-open" data-kind="' + kind + '" data-id="' + id + '">Request a Premium review</button></div>') + '</div></div></div>';
  }
  const section = function (title, sub, rows) {
    return '<div class="card promo mt24" id="promo"><h3>' + title + '</h3><p class="small muted">' + sub + '</p>' + rows + '<div class="note mt16">' + ic('info', 18) + '<span>Featured placement is paid advertising and is labeled as Featured. It never changes a listing\'s reviews, availability or terms. Payments are simulated in the prototype and prices are placeholders.</span></div></div>';
  };

  /* lease manager: Listings page, once the listing is live */
  const _lst = A.views.manager.listings;
  A.views.manager.listings = function () {
    const h = _lst(), S = A.S;
    if (!S.published) return h;
    const sec = section('Promote your listing', 'Two ways to stand out in search: a paid featured listing, and a Premium badge for top-tier properties.', promoRow('lease', 'own', S.ranch.name));
    const mk = '<div class="mt24"><div class="steps">', i = h.indexOf(mk);
    return i < 0 ? h + sec : h.slice(0, i) + sec.replace('mt24', 'mt16') + h.slice(i);
  };
  /* day hunts: manager and host views */
  const dayPromo = function () {
    const O = (A.S.dayOffers || []).filter(function (o) { return o.published; });
    if (!O.length) return '';
    return section('Promote your day hunts', 'Get more bookings with a paid featured day hunt, or ask for a Premium badge if your hunt is top-notch or luxury.', O.map(function (o) { return promoRow('day', o.id, o.name); }).join(''));
  };
  const _dh = A.views.manager.dayhunts;
  A.views.manager.dayhunts = function () { return _dh() + dayPromo(); };
  const _hdh = hostDayHunts;
  hostDayHunts = function () { return _hdh() + dayPromo(); };

  /* modals */
  A.modals.featbuy = function (d) {
    const t = target(d.kind, d.id), l = t.l, feat = isFeat(l), start = feat ? l.featuredUntil : TODAY_S, until = addDays(start, 30);
    return { html: '<h3 id="mtitle">' + label(l) + '</h3><p class="muted">' + esc(l.name) + ' goes to the top of search results in ' + esc(countyOf(l)) + ' County with a Featured badge for 30 days.</p>' +
      '<div class="acct-sum"><div class="row between"><span>' + label(l) + ', 30 days</span><strong>' + money(fee(l)) + '</strong></div><div class="row between small muted"><span>' + (feat ? 'Now ends ' + shortD(l.featuredUntil) : 'Starts today') + '</span><span>Featured until ' + shortD(until) + '</span></div></div>' +
      '<div class="note note-blue mt16">' + ic('card', 18) + '<span>Simulated payment. No card is charged in the prototype. It does not renew by itself.</span></div>' +
      '<div class="row mt16"><button type="button" class="btn btn-yellow" data-act="feat-pay" data-kind="' + d.kind + '" data-id="' + d.id + '">Pay ' + money(fee(l)) + ' and feature</button><button type="button" class="btn" data-act="close-modal">Cancel</button></div>' };
  };
  A.modals.premreq = function (d) {
    const t = target(d.kind, d.id), l = t.l;
    const crit = ['Standout property: habitat, game quality or acreage well above the norm', 'Lodging or amenities that guests would call high-end, such as a lodge, a guide staff or a full-service camp', 'At least 6 sharp, current photos', 'A complete listing with clear terms and honest availability', 'A clean record on the platform'];
    return { html: '<h3 id="mtitle">Request a Premium review</h3><p class="muted">Premium marks the top of the marketplace. We look at ' + esc(l.name) + ' against these points:</p>' +
      '<ul class="mg-bul mt8">' + crit.map(function (c) { return '<li>' + ic('check', 14) + '<span>' + c + '</span></li>'; }).join('') + '</ul>' +
      '<div class="field mt16"><label class="f" for="premNote">What makes this property top-notch? <span class="muted">(optional)</span></label><textarea id="premNote" placeholder="Example: Fully guided hunts, a 6-bedroom lodge with a chef, and mature trophy whitetail management."></textarea></div>' +
      '<p class="small muted">There is no fee. We reply within 3 business days and may ask for more photos.</p>' +
      '<div class="row mt16"><button type="button" class="btn btn-primary" data-act="prem-send" data-kind="' + d.kind + '" data-id="' + d.id + '">Submit for review</button><button type="button" class="btn" data-act="close-modal">Cancel</button></div>' };
  };
  A.ACT['feat-open'] = function (t) { A.openModal('featbuy', { kind: t.dataset.kind, id: t.dataset.id }); };
  A.ACT['prem-open'] = function (t) { A.openModal('premreq', { kind: t.dataset.kind, id: t.dataset.id }); };
  A.ACT['feat-pay'] = function (t) {
    const x = target(t.dataset.kind, t.dataset.id); if (!x) return;
    const l = x.l, was = isFeat(l);
    if (!was && !spotsFree(l)) { A.toast('Every featured spot in ' + countyOf(l) + ' County is taken right now.'); A.closeModal(); return; }
    x.store.featuredUntil = addDays(was ? l.featuredUntil : TODAY_S, 30);
    A.S.modal = null; A.log(label(l) + ' purchased for ' + x.l.name + ' (' + money(fee(l)) + ')'); A.render(false);
    A.toast(label(l) + ' is on until ' + shortD(x.store.featuredUntil) + '.', 'See it on the marketplace', dayKind(l) ? 'market-dayhunts' : 'market-search');
  };
  A.ACT['feat-stop'] = function (t) {
    const x = target(t.dataset.kind, t.dataset.id); if (!x) return;
    x.store.featuredUntil = ''; A.log('Stopped featuring ' + x.l.name); A.render(false); A.toast('Featured placement stopped. No refund for unused days in the prototype.');
  };
  A.ACT['prem-send'] = function (t) {
    const x = target(t.dataset.kind, t.dataset.id); if (!x) return;
    x.store.premium = 'pending'; A.S.modal = null; A.log('Premium review requested for ' + x.l.name); A.render(false);
    A.toast('Sent. We review Premium requests within 3 business days.');
  };
  A.ACT['prem-demo'] = function (t) {
    const x = target(t.dataset.kind, t.dataset.id); if (!x) return;
    x.store.premium = 'approved'; A.log('Premium badge approved for ' + x.l.name); A.render(false); A.toast('Approved. The Premium badge is live on your listing.');
  };
  A.CHG['f-premium'] = function (t) { A.S.f.premium = t.checked; A.render(false); };
})();
