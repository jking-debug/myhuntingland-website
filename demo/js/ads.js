/* Ads and sponsorships.
   Sample sponsors only (fictional, labeled "Sponsored"). A relevance matcher scores every ad against the property or reader,
   shows the single best one (or none), and always lets the person see why and hide it.
   Placements: listing page, search results, member home, owner dashboard, and newsletters / summary emails only.
   Never in receipts, security, billing, agreements, booking or message emails. One ad per page, one per email. */
(function () {
  /* ADS_ENABLED: set to true to bring the sample ads, the ad settings box and the footer Ads link back. */
  const ADS_ENABLED = false;
  const st = function () { const s = A.S; if (!s.ads) s.ads = { on: true, hidden: [], why: null, play: { region: 'south', species: ['Whitetail', 'Hog'], term: 'annual', acres: 2000, who: 'hunter' }, sample: 0 }; return s.ads; };

  /* tiny pictograms, 64x64, drawn with strokes */
  const ART = {
    feeder: '<rect x="21" y="12" width="22" height="24" rx="5"/><path d="M26 36l-4 17M38 36l4 17M32 36v8M26 44h12"/>',
    scope: '<rect x="6" y="26" width="52" height="12" rx="6"/><circle cx="14" cy="32" r="8"/><path d="M30 26v-6h8v6M46 38v6h-6"/>',
    blind: '<rect x="14" y="12" width="36" height="22" rx="2"/><path d="M14 20h36M20 34l-5 20M44 34l5 20M24 44h16M26 24h12"/>',
    boot: '<path d="M22 10h15v20l14 7v11H22z"/><path d="M22 48h29M22 18h15"/>',
    utv: '<path d="M7 42V31h13l6-11h17l8 12v10z"/><circle cx="19" cy="44" r="6"/><circle cx="46" cy="44" r="6"/><path d="M26 20v11"/>',
    camera: '<rect x="11" y="20" width="42" height="28" rx="4"/><circle cx="32" cy="34" r="8"/><path d="M19 20v-5h11"/><circle cx="46" cy="27" r="1.5"/>',
    duck: '<path d="M8 44q6-7 12 0t12 0 12 0 12 0"/><path d="M14 36c0-9 7-14 15-14 3 0 5-2 5-5 0-3 2-5 5-5s5 3 4 6l6 4-7 1c0 8-6 13-14 13z"/>',
    bird: '<path d="M8 36c9-1 14-11 22-11 6 0 10 4 12 8l12-3-9 9c-3 8-10 12-18 12-10 0-17-6-19-15z"/><path d="M42 33h.01"/>',
    land: '<path d="M8 32L32 12l24 20M14 28v24h36V28M27 52V38h10v14"/>',
    shield: '<path d="M32 9l19 7v14c0 13-8 21-19 25-11-4-19-12-19-25V16z"/><path d="M23 32l7 7 12-14"/>',
    cooler: '<rect x="10" y="24" width="44" height="26" rx="3"/><path d="M10 33h44M25 24v-7h14v7M32 33v10"/>',
    rifle: '<path d="M5 38h36l7-7h11M17 38l-3 13M29 38v-9h12"/><path d="M5 34h8"/>',
    antler: '<path d="M32 52V31M32 35c-8 0-15-5-17-16M32 35c8 0 15-5 17-16M21 27c-5-2-7-7-7-13M43 27c5-2 7-7 7-13M32 31c-2-5-2-9 0-14"/>',
    knife: '<path d="M10 50L40 12c4 2 8 6 10 12L20 54z"/><path d="M14 46l6 6"/>'
  };
  const REG = { plains: 'the Panhandle and Plains', north: 'North Texas', east: 'East Texas', farwest: 'Far West Texas', bigcountry: 'the Big Country', central: 'Central Texas', hill: 'the Hill Country', gulf: 'the Houston and coastal plains', segulf: 'the Southeast Texas coast', coast: 'the South Texas coast', south: 'South Texas' };
  const ALL = Object.keys(REG);

  /* Each sample ad: sponsor, headline, line, button, pictogram, two colors, and what it is relevant to.
     r = regions, sp = species, ex = exotics on the property, t = lease types, min/max = acres, m = best months (1-12), c = counties, who = hunter | owner | both */
  const AD = [
    { id: 'a1', cat: 'Feeders', sp0: 'Brushline Feeders', h: 'Feeders built for South Texas brush', s: 'Spin and gravity models with heavy legs that stand up to hogs and heat. Ships to Cotulla, Hebbronville, Kingsville.', cta: 'See feeders', art: 'feeder', c1: '#C9822B', c2: '#8A4F14', r: ['south', 'coast', 'central'], sp: ['Whitetail', 'Hog', 'Javelina', 'Quail'], t: ['annual', 'seasonal'], who: 'both', m: [6, 7, 8, 9, 10] },
    { id: 'a2', cat: 'Blinds', sp0: 'Cedar Ridge Blinds', h: 'Elevated box blinds, set up in a day', s: 'Insulated, quiet-latch windows, delivered and anchored on your lease.', cta: 'Browse blinds', art: 'blind', c1: '#5E7B4A', c2: '#2F4A2A', r: ['hill', 'central', 'north', 'bigcountry', 'east'], sp: ['Whitetail', 'Turkey'], t: ['annual', 'seasonal'], who: 'both', m: [7, 8, 9, 10] },
    { id: 'a3', cat: 'Optics', sp0: 'Caprock Optics', h: 'Glass for the long shots', s: 'Flat-country scopes and rangefinders for Panhandle and Trans-Pecos distances.', cta: 'Shop optics', art: 'scope', c1: '#6A7FA0', c2: '#2D3F5E', r: ['plains', 'farwest', 'bigcountry'], sp: ['Mule deer', 'Elk', 'Whitetail'], t: ['annual', 'seasonal', 'day'], who: 'hunter', m: [8, 9, 10, 11] },
    { id: 'a4', cat: 'Night hog gear', sp0: 'Nightfall Thermal', h: 'Thermal scopes for hog control', s: 'See the whole sounder before they see you. Rental units available by the weekend.', cta: 'Rent or buy', art: 'scope', c1: '#4B4A63', c2: '#1F1E33', r: ALL, sp: ['Hog', 'Coyote', 'Bobcat'], t: ['annual', 'seasonal', 'day'], who: 'both', m: [] },
    { id: 'a5', cat: 'Waterfowl', sp0: 'Marshline Decoys', h: 'Duck season, ready by the water', s: 'Decoy spreads, waders and blind covers for coastal marsh and rice-field hunts.', cta: 'Shop waterfowl', art: 'duck', c1: '#3E8D93', c2: '#1B4F5A', r: ['coast', 'segulf', 'gulf', 'east'], sp: ['Duck', 'Alligator'], t: ['annual', 'seasonal', 'day'], who: 'hunter', m: [10, 11, 12, 1] },
    { id: 'a6', cat: 'Dove', sp0: 'Opening Day Supply', h: 'Dove fields, sorted', s: 'Shells, spinning-wing decoys, stools and coolers for opener weekend.', cta: 'Get ready', art: 'bird', c1: '#B98E3E', c2: '#7A5A1A', r: ALL, sp: ['Dove'], t: ['seasonal', 'day', 'annual'], who: 'hunter', m: [8, 9, 10] },
    { id: 'a7', cat: 'Trail cameras', sp0: 'Greenstripe Cams', h: 'Know what is walking your lease', s: 'Cellular trail cameras that send photos to your phone, with a free month of service.', cta: 'See cameras', art: 'camera', c1: '#4F7D5C', c2: '#24442F', r: ALL, sp: ['Whitetail', 'Mule deer', 'Elk', 'Turkey', 'Hog'], t: ['annual', 'seasonal'], who: 'both', m: [5, 6, 7, 8, 9] },
    { id: 'a8', cat: 'Land loans', sp0: 'Lone Star Ag Credit', h: 'Own hunting land? Ask about a land loan', s: 'Local lenders who understand leases, exotics and wildlife valuations. No obligation.', cta: 'Talk to a lender', art: 'land', c1: '#7B6A4B', c2: '#3E3322', r: ALL, sp: [], t: ['annual'], min: 1000, who: 'owner', m: [] },
    { id: 'a9', cat: 'Game processing', sp0: 'Hill Country Processing', h: 'Meat cut, wrapped and ready', s: 'Drop your deer or hog and pick it up by the weekend. Cold storage at Cotulla and Kerrville.', cta: 'Find a processor', art: 'cooler', c1: '#A8483A', c2: '#5E1F18', r: ['hill', 'central', 'south', 'north', 'bigcountry'], sp: ['Whitetail', 'Hog', 'Mule deer', 'Elk'], t: ['day', 'seasonal'], who: 'hunter', m: [10, 11, 12, 1] },
    { id: 'a10', cat: 'Insurance', sp0: 'Prairie Mutual (sample)', h: 'Liability coverage for leased land', s: 'Lease and hunting-liability policies for landowners and hunting clubs. Quotes in minutes.', cta: 'Get a quote', art: 'shield', c1: '#4A6E8F', c2: '#1F3B57', r: ALL, sp: [], t: ['annual', 'seasonal'], who: 'owner', m: [] },
    { id: 'a11', cat: 'Boots', sp0: 'Thornback Boots', h: 'Boots for thick country', s: 'Snake-resistant, waterproof and quiet. Made for mesquite, huisache and sand.', cta: 'Shop boots', art: 'boot', c1: '#8B5E34', c2: '#4A2E14', r: ['south', 'coast', 'east', 'segulf', 'gulf'], sp: ['Hog', 'Javelina', 'Whitetail', 'Quail', 'Alligator'], t: ['annual', 'seasonal', 'day'], who: 'hunter', m: [] },
    { id: 'a12', cat: 'Ranch UTVs', sp0: 'Mesquite Motors', h: 'Side-by-sides for big acreage', s: 'Seats six, hauls feed, and gets to the back pasture. Financing for hunting clubs.', cta: 'See UTVs', art: 'utv', c1: '#6D7A3A', c2: '#37401C', r: ALL, sp: [], t: ['annual'], min: 2000, who: 'owner', m: [] },
    { id: 'a13', cat: 'Trans-Pecos gear', sp0: 'Davis Mountain Outfitters', h: 'Mountain-ready for elk and mule deer', s: 'Layers, packs and game bags that work from 3,000 to 8,000 feet.', cta: 'Shop mountain gear', art: 'antler', c1: '#9A6B4D', c2: '#4F3322', r: ['farwest', 'plains'], sp: ['Elk', 'Mule deer'], ex: ['Aoudad', 'Gemsbok', 'Texas dall sheep'], t: ['annual', 'seasonal', 'day'], who: 'hunter', m: [9, 10, 11, 12] },
    { id: 'a14', cat: 'Rifles and ammo', sp0: 'Brasada Arms (licensed dealer)', h: 'Ranch rifles, fitted and zeroed', s: 'Licensed Texas dealer. Transfers go through a licensed dealer. Must be of legal age to buy.', cta: 'See in-store', art: 'rifle', c1: '#6E6A60', c2: '#34322C', r: ['south', 'central', 'hill', 'bigcountry', 'plains'], sp: ['Whitetail', 'Hog', 'Mule deer', 'Javelina', 'Coyote'], t: ['annual', 'seasonal'], who: 'hunter', m: [9, 10, 11] },
    { id: 'a15', cat: 'Exotics', sp0: 'Axis and Oryx Supply', h: 'Feed and cover made for exotics', s: 'Protein mixes and high-fence feeders sized for axis, blackbuck and oryx.', cta: 'See exotic feed', art: 'feeder', c1: '#8F7B3A', c2: '#4F4219', r: ['south', 'hill', 'central', 'bigcountry'], sp: [], ex: ['Axis deer', 'Blackbuck antelope', 'Aoudad', 'Nilgai', 'Gemsbok', 'Fallow deer', 'Sika deer', 'Red stag', 'Scimitar oryx', 'Texas dall sheep'], t: ['annual', 'seasonal'], who: 'both', m: [] },
    { id: 'a16', cat: 'Knives and care', sp0: 'Riverbend Knife Co.', h: 'A field knife that earns its place', s: 'Skinning and caping sets with a lifetime edge guarantee.', cta: 'See knives', art: 'knife', c1: '#7D7F86', c2: '#3A3C44', r: ALL, sp: ['Whitetail', 'Hog', 'Elk', 'Mule deer', 'Javelina'], t: ['day'], who: 'hunter', m: [10, 11, 12] },
    { id: 'a17', cat: 'Quail', sp0: 'Coveyline Dog Supply', h: 'Bird-dog gear for quail country', s: 'Vests, GPS collars and boots for working a covey across brush.', cta: 'Shop bird-dog gear', art: 'bird', c1: '#A87D45', c2: '#5A3D1B', r: ['south', 'plains', 'bigcountry', 'north', 'coast'], sp: ['Quail'], t: ['annual', 'seasonal', 'day'], who: 'hunter', m: [10, 11, 12, 1] }
  ];

  function ctxOf(l, who) {
    const ct = typeof l.county === 'string' ? l.county : countyOf(l);
    return { county: ct, region: REGION_OF[ct] || '', species: l.species || [], exotics: l.exotics || [], acres: l.acres || 0, term: l.term || (l.type ? termOf(l) : 'annual'), fence: l.fence || '', who: who || 'hunter', name: l.name || '' };
  }
  const MONTH = 11; /* prototype today is late November */

  /* The relevance matcher. Returns { score, why[] }. In production this is a model plus rules; here it is a transparent scoring pass. */
  function score(ad, c) {
    let s = 0; const why = [];
    if (ad.who !== 'both' && ad.who !== c.who && !(ad.who === 'hunter' && c.who === 'member')) return { score: -1, why: [] };
    if (ad.who === 'both' || ad.who === c.who) s += 0;
    if (c.region && ad.r.indexOf(c.region) >= 0 && ad.r.length < ALL.length) { s += 4; why.push('it is made for ' + REG[c.region]); }
    else if (c.region && ad.r.indexOf(c.region) >= 0) { s += 1; }
    else if (c.region && ad.r.length < ALL.length) { s -= 3; }
    const sp = (c.species || []).filter(function (x) { return ad.sp.indexOf(x) >= 0; });
    if (sp.length) { s += Math.min(6, sp.length * 3); why.push('the property has ' + sp.slice(0, 2).map(function (x) { return x.toLowerCase(); }).join(' and ')); }
    const ex = (c.exotics || []).filter(function (x) { return (ad.ex || []).indexOf(x) >= 0; });
    if (ex.length) { s += 3; why.push('it has ' + ex[0].toLowerCase()); }
    if (ad.sp.length && !sp.length && !ex.length) s -= 2;
    if (c.term && ad.t.indexOf(c.term) >= 0) s += 1; else if (c.term) s -= 2;
    if (ad.min && c.acres >= ad.min) { s += 2; why.push('the property is ' + c.acres.toLocaleString('en-US') + ' acres'); } else if (ad.min) s -= 4;
    if (ad.m && ad.m.length && ad.m.indexOf(MONTH) >= 0) { s += 1; why.push('it is the right time of year'); }
    return { score: s, why: why };
  }
  /* pen = how many times each ad is already showing on other pages this visit; each repeat costs 3 points so the same ad does not follow you around */
  function rank(c, pen) {
    const S = st();
    return AD.map(function (ad) { const r = score(ad, c); return { ad: ad, score: r.score, why: r.why, adj: r.score - 3 * ((pen || {})[ad.id] || 0) }; })
      .filter(function (x) { return x.score >= 4 && S.hidden.indexOf(x.ad.id) < 0; })
      .sort(function (a, b) { return b.adj - a.adj || (a.ad.id < b.ad.id ? -1 : 1); });
  }
  A.adRank = rank; A.adCtx = ctxOf;
  /* key = the page slot. A slot keeps the ad it was given for the visit (so re-rendering never flips it), unless the person hides it. */
  function pick(c, key) {
    const S = st(); if (!ADS_ENABLED || !S.on) return null;
    if (!key) { return rank(c)[0] || null; }
    S.pin = S.pin || {};
    const cur = S.pin[key];
    if (cur && S.hidden.indexOf(cur) < 0) { const a = rank(c).filter(function (x) { return x.ad.id === cur; })[0]; if (a) return a; }
    const pen = {}; Object.keys(S.pin).forEach(function (k) { if (k !== key && S.hidden.indexOf(S.pin[k]) < 0) pen[S.pin[k]] = (pen[S.pin[k]] || 0) + 1; });
    const x = rank(c, pen)[0] || null; if (x) S.pin[key] = x.ad.id; else delete S.pin[key];
    return x;
  }

  function reasonText(x, c) {
    const bits = x.why.slice(0, 3);
    const place = c.county ? c.county + ' County' : (c.region ? REG[c.region] : 'this area');
    return 'Shown because ' + (bits.length ? bits.join(', ') : 'it fits this area') + (c.county ? ' (' + place + ')' : '') + '. We do not use your messages, payments or exact location. You can hide this ad or turn ads off in your email preferences.';
  }
  function svg(a) { return '<svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ART[a.art] + '</svg>'; }

  /* one ad, as a quiet native card */
  function adHtml(x, c, cls) {
    const a = x.ad, S = st();
    return '<aside class="ad ' + (cls || '') + '" aria-label="Sponsored: ' + esc(a.sp0) + '" data-ad="' + a.id + '">' +
      '<div class="ad-art" style="background:linear-gradient(135deg,' + a.c1 + ',' + a.c2 + ')">' + svg(a) + '</div>' +
      '<div class="ad-tx"><div class="ad-lb"><span>Sponsored</span> · ' + esc(a.sp0) + '</div><strong class="ad-h">' + esc(a.h) + '</strong><p class="ad-s">' + esc(a.s) + '</p>' +
      '<div class="ad-row"><button type="button" class="ad-cta" data-act="ad-click" data-id="' + a.id + '">' + esc(a.cta) + '</button>' +
      '<button type="button" class="linkbtn ad-mini" data-act="ad-why" data-id="' + a.id + '" aria-expanded="' + (S.why === a.id) + '">Why this ad</button>' +
      '<button type="button" class="linkbtn ad-mini" data-act="ad-hide" data-id="' + a.id + '">Not relevant</button></div>' +
      (S.why === a.id ? '<p class="ad-why">' + esc(reasonText(x, c)) + '</p>' : '') + '</div></aside>';
  }
  const slot = function (c, cls, key) { const x = pick(c, key); return x ? adHtml(x, c, cls) : ''; };

  A.ACT['ad-why'] = function (t) { const S = st(); S.why = S.why === t.dataset.id ? null : t.dataset.id; A.render(false); };
  A.ACT['ad-hide'] = function (t) { const S = st(); if (S.hidden.indexOf(t.dataset.id) < 0) S.hidden.push(t.dataset.id); S.why = null; A.render(false); A.toast('Got it. We will not show that one again.'); };
  A.ACT['ad-click'] = function (t) { const a = AD.filter(function (x) { return x.id === t.dataset.id; })[0]; A.toast((a ? a.sp0 : 'The sponsor') + ' would open in a new tab. Sample ad in the prototype.'); };
  A.CHG['ad-on'] = function (t) { st().on = t.checked; A.render(false); A.toast(t.checked ? 'Relevant offers are on.' : 'Ads are off.'); };
  A.ACT['ad-reset'] = function () { st().hidden = []; A.render(false); A.toast('Hidden ads are back in rotation.'); };

  /* ---------- placements ---------- */
  /* 1. listing page: end of the main column */
  const _vl = viewListing;
  viewListing = function (id) {
    const h = _vl.apply(this, arguments), l = findListing(id); if (!l) return h;
    const ad = slot(ctxOf(l, 'hunter'), 'ad-listing mt24', 'listing-' + l.id);
    return ad ? h.replace('</div><aside>', function () { return ad + '</div><aside>'; }) : h;
  };
  /* 2. search results: one native ad after the fourth card, only when there are at least five results */
  const searchCtx = function () {
    const f = A.S.f, L = filtered(), cnt = {}, spc = {};
    L.forEach(function (l) { const r = REGION_OF[countyOf(l)]; if (r) cnt[r] = (cnt[r] || 0) + 1; (l.species || []).forEach(function (s) { spc[s] = (spc[s] || 0) + 1; }); });
    const top = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0] || '';
    const sp = (f.species && f.species.length) ? f.species : Object.keys(spc).sort(function (a, b) { return spc[b] - spc[a]; }).slice(0, 2);
    return { county: (f.counties && f.counties.length === 1) ? f.counties[0] : '', region: (f.regions && f.regions.length === 1) ? f.regions[0] : top, species: sp, exotics: f.exotics || [], acres: 0, term: f.term, who: 'hunter' };
  };
  const _rh = resultsHtml;
  resultsHtml = function () {
    const h = _rh.apply(this, arguments); if (A.route === 'market-map') return h;
    const parts = h.split('<article class="lcard'); if (parts.length < 6) return h;
    const ad = slot(searchCtx(), 'ad-inline', 'search-' + A.S.f.term); if (!ad) return h;
    return parts.slice(0, 5).join('<article class="lcard') + ad + '<article class="lcard' + parts.slice(5).join('<article class="lcard');
  };
  /* 3 and 4. member home and owner dashboard, just above Refer and earn */
  const homeAd = function (who) { const r = A.S.ranch, c = { county: r.county, region: REGION_OF[r.county], species: r.species, exotics: r.exotics || [], acres: r.acres, term: 'annual', who: who }; return slot(c, 'ad-home mt24', 'home-' + who); };
  const _mh = A.views.member.home;
  A.views.member.home = function () { const h = _mh.apply(this, arguments), ad = homeAd('hunter'); return ad ? h.replace('<div class="card mt24 ref-tease">', function () { return ad + '<div class="card mt24 ref-tease">'; }) : h; };
  const _md = A.views.manager.dashboard;
  A.views.manager.dashboard = function () { const h = _md.apply(this, arguments), ad = homeAd('owner'); return ad ? h.replace('<div class="card mt24 ref-tease">', function () { return ad + '<div class="card mt24 ref-tease">'; }) : h; };

  /* 5. emails: newsletters and summaries only */
  const SAMPLE = [
    { name: 'A South Texas whitetail and hog hunter', county: 'La Salle', region: 'south', species: ['Whitetail', 'Hog', 'Javelina'], exotics: [], acres: 2400, term: 'annual', who: 'hunter' },
    { name: 'A Panhandle mule deer and elk hunter', county: 'Dallam', region: 'plains', species: ['Mule deer', 'Elk'], exotics: [], acres: 5000, term: 'seasonal', who: 'hunter' },
    { name: 'A Gulf Coast duck hunter', county: 'Chambers', region: 'segulf', species: ['Duck'], exotics: [], acres: 800, term: 'day', who: 'hunter' },
    { name: 'A Hill Country turkey hunter', county: 'Kerr', region: 'hill', species: ['Turkey', 'Whitetail'], exotics: ['Axis deer'], acres: 1200, term: 'seasonal', who: 'hunter' },
    { name: 'A Panhandle rancher with 6,000 acres and mule deer', county: 'Dallam', region: 'plains', species: ['Mule deer', 'Elk'], exotics: ['Aoudad'], acres: 6000, term: 'annual', who: 'owner' },
    { name: 'A landowner with 3,000 acres near Hebbronville', county: 'Jim Hogg', region: 'south', species: ['Whitetail', 'Quail'], exotics: ['Axis deer'], acres: 3000, term: 'annual', who: 'owner' }
  ];
  const _em = A.modals.emailprev;
  A.modals.emailprev = function (d) {
    const m = _em.apply(this, arguments); if (!m || !m.html) return m;
    const kind = (d && d.id && /^e(22|23|30|31|32|33|34)$/.test(d.id)) ? 'ad' : 'none';
    let html = m.html;
    if (kind === 'ad') {
      const S = st();
      const owner = /^e22$/.test(d.id) || /To: (Owners|Managers|Landowners|Lease managers)/i.test(m.html), pool = SAMPLE.filter(function (x) { return (x.who === 'owner') === owner; }), cc = pool[S.sample % pool.length];
      const x = pick(cc), ad = x ? adHtml(x, cc, 'ad-email') : '';
      html = html.replace('<div class="em-ft">', function () { return '<div class="em-adwrap">' + (ad || '<p class="xs muted">No ad this time: nothing was relevant enough, so the slot stays empty.</p>') + '</div><div class="em-ft">'; });
      html = html.replace('<div class="modal-actions">', function () { return '<div class="note note-blue mt8">' + ic('spark', 18) + '<span><strong>One matched ad.</strong> Sample reader: ' + esc(cc.name) + '. <button type="button" class="linkbtn" data-act="ad-reader" data-id="' + d.id + '">Try another reader</button> · <button type="button" class="linkbtn" data-act="go" data-id="market-ads">How ads work</button></span></div><div class="modal-actions">'; });
    } else {
      html = html.replace('<div class="modal-actions">', function () { return '<p class="xs muted mt8">No ads in this email. Ads never appear in receipts, security, billing, agreement, booking, message or outreach emails.</p><div class="modal-actions">'; });
    }
    return { html: html };
  };
  A.ACT['ad-reader'] = function (t) { st().sample++; A.openModal('emailprev', { id: t.dataset.id }); };

  /* ad preferences on the email preference page */
  const _gp = A.shell.market;
  A.shell.market = function () {
    const p = A.route.split('-')[1];
    if (p === 'ads' && ADS_ENABLED) return marketHeader() + adsPage();
    const h = _gp.apply(this, arguments);
    if (p === 'emailprefs' && ADS_ENABLED) {
      const S = st();
      return h.replace('<div class="row row-wrap mt16"><button type="button" class="btn" data-act="mp-unsub">', function () {
        return '<h3 class="mt24" style="font-size:18px">Ads</h3><label class="check ps-chk"><input type="checkbox" data-chg="ad-on"' + (S.on ? ' checked' : '') + '><span><strong>Show relevant offers from partners</strong><br><span class="small muted">One quiet, clearly labeled ad on some pages and in newsletters, matched to the land you look at. Turn it off any time.</span></span></label>' +
          (S.hidden.length ? '<div class="small muted mt8">' + S.hidden.length + ' hidden. <button type="button" class="linkbtn" data-act="ad-reset">Show them again</button></div>' : '') +
          '<div class="row row-wrap mt16"><button type="button" class="btn" data-act="mp-unsub">';
      });
    }
    return h;
  };

  /* ---------- the "how ads work" page, with a matcher you can play with ---------- */
  A.CHG['adp-set'] = function (t) {
    const P = st().play, k = t.dataset.k;
    if (k === 'species') { const v = t.dataset.v, i = P.species.indexOf(v); if (t.checked && i < 0) P.species.push(v); if (!t.checked && i >= 0) P.species.splice(i, 1); }
    else if (k === 'acres') P.acres = +t.value || 0; else P[k] = t.value;
    A.render(false);
  };
  function adsPage() {
    const P = st().play, c = { county: '', region: P.region, species: P.species, exotics: [], acres: P.acres, term: P.term, who: P.who };
    const R = rank(c), win = R[0];
    const opt = function (v, l, cur) { return '<option value="' + v + '"' + (cur === v ? ' selected' : '') + '>' + l + '</option>'; };
    return '<main id="main" class="wrap"><section class="mt24"><div class="kicker">Ads and sponsorships</div><h1 class="h2">Relevant, quiet, and never in the way</h1>' +
      '<p class="lead muted" style="max-width:720px">Ads are how guns, gear and services reach hunters who can actually use them. They must fit the land, the game and the season, look like part of the page, and be easy to hide. These are sample sponsors, not real brands.</p></section>' +
      '<div class="grid3 mt16">' +
      '<div class="card"><h3>Matched, not blasted</h3><p class="small muted mb0">Every ad is scored against the property: region, county, game, exotics, acreage, lease type and time of year. A Panhandle elk hunter does not see a duck-decoy ad. If nothing scores well enough, the slot stays empty.</p></div>' +
      '<div class="card"><h3>Few places, one at a time</h3><p class="small muted mb0">One ad on a lease page, one inside search results (after the fourth lease, and only with five or more results), one on a home screen, and one in newsletters and summary emails. Never in receipts, security, billing, agreements, bookings or messages.</p></div>' +
      '<div class="card"><h3>You are in control</h3><p class="small muted mb0">Each ad says Sponsored, shows why you are seeing it, and can be hidden. Ads can be turned off in email preferences. We never use messages, payments or exact locations.</p></div></div>' +
      '<div class="card mt24"><h3>Try the matcher</h3><p class="small muted">Pick a property and see which sample ad wins, and why. Change the region or game and watch it move.</p>' +
      '<div class="adgrid mt8"><div><label for="adp-r">Region</label><select id="adp-r" data-chg="adp-set" data-k="region">' + ALL.map(function (r) { return opt(r, REG[r].replace(/^the /, '').replace(/^./, function (x) { return x.toUpperCase(); }), P.region); }).join('') + '</select></div>' +
      '<div><label for="adp-t">Lease type</label><select id="adp-t" data-chg="adp-set" data-k="term">' + opt('annual', 'Annual lease', P.term) + opt('seasonal', 'Seasonal lease', P.term) + opt('day', 'Day hunt', P.term) + '</select></div>' +
      '<div><label for="adp-a">Acres</label><select id="adp-a" data-chg="adp-set" data-k="acres">' + [500, 1200, 2000, 3500, 6000].map(function (n) { return opt(String(n), n.toLocaleString('en-US'), String(P.acres)); }).join('') + '</select></div>' +
      '<div><label for="adp-w">Reader</label><select id="adp-w" data-chg="adp-set" data-k="who">' + opt('hunter', 'Hunter', P.who) + opt('owner', 'Landowner or manager', P.who) + '</select></div></div>' +
      '<div class="chips mt16" role="group" aria-label="Game on the property">' + SPECIES.map(function (s) { return '<label class="chip" style="cursor:pointer"><input type="checkbox" data-chg="adp-set" data-k="species" data-v="' + s + '"' + (P.species.indexOf(s) >= 0 ? ' checked' : '') + '> ' + s + '</label>'; }).join('') + '</div>' +
      '<div class="mt16">' + (win ? adHtml(win, c, 'ad-home') : '<div class="note">' + ic('info', 18) + '<span>No ad scored high enough, so nothing would be shown here. That is on purpose.</span></div>') + '</div>' +
      '<h4 class="mt24">Ranking for this property</h4><div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Sponsor</th><th>Type</th><th>Score</th><th>Why</th></tr></thead><tbody>' +
      AD.map(function (a) { const r = score(a, c); return { a: a, r: r }; }).sort(function (x, y) { return y.r.score - x.r.score; }).slice(0, 8).map(function (x) { return '<tr><td>' + esc(x.a.sp0) + '</td><td>' + esc(x.a.cat) + '</td><td><strong>' + x.r.score + '</strong>' + (x.r.score >= 4 ? '' : ' <span class="muted small">(too low)</span>') + '</td><td class="small muted">' + esc(x.r.why.join(', ') || 'Not a fit') + '</td></tr>'; }).join('') + '</tbody></table></div></div>' +
      '<div class="card mt24"><h3>Rules for sponsors</h3><ul class="small"><li>Firearms, ammunition and optics ads come only from licensed dealers, are age-gated, and never show a price for a gun that must transfer through a dealer.</li><li>No ads for anything illegal to hunt with in Texas, and no ads aimed at minors.</li><li>Every sponsor is reviewed before launch. Sponsors pay for placement; they do not buy leases, rankings or reviews.</li><li>Prototype: all sponsors here are made up. Attorney review is needed for the sponsor agreement, firearm-ad rules and email consent before this goes live.</li></ul></div></main>';
  }
  const _ft = A.footer;
  A.footer = function () { if (!ADS_ENABLED) return _ft.apply(this, arguments); return _ft.apply(this, arguments).replace('<button type="button" data-act="go" data-id="market-emailsys">Email system</button>', '<button type="button" data-act="go" data-id="market-emailsys">Email system</button><button type="button" data-act="go" data-id="market-ads">Ads</button>'); };
})();
