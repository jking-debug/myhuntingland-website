/* Lease add-ons.
   A lease has a base price (the minimum you pay). Some leases also sell extras on top of it: quail hunting rights,
   extra deer tags, a set number of exotic animals (axis, blackbuck, aoudad, fallow), guided hunts.
   Every add-on is optional and priced separately. The marketplace always leads with the base price ("From $4,200"),
   shows which add-ons exist, and lets a hunter build an estimate on the lease page that carries into the application.
   l.addons = [{ id, name, short, game: [...], price, unit: 'yr' | 'animal' | 'hunt' | 'tag' | 'pack', max, desc }]
   max = 1 is a simple on/off add-on; max > 1 is "how many" (animals, hunts, tags). */

/* Hill Country towns for the sample leases. */
TOWNS['Fredericksburg'] = { county: 'Gillespie', lat: 30.27, lon: -98.87 };
TOWNS['Kerrville'] = { county: 'Kerr', lat: 30.05, lon: -99.14 };
TOWNS['Bandera'] = { county: 'Bandera', lat: 29.73, lon: -99.07 };
TOWNS['Llano'] = { county: 'Llano', lat: 30.76, lon: -98.68 };

const AO_UNIT = { yr: ' per year', animal: ' per animal', hunt: ' per hunt', tag: ' per tag', pack: ' per pack' };
function aoList(l) { return (l && l.addons) || []; }
function aoHas(l) { return aoList(l).length > 0; }
function aoGames(l) { const g = {}; aoList(l).forEach(function (a) { (a.game || []).forEach(function (x) { g[x] = 1; }); }); return g; }
function aoSel(l) { A.S.addonSel = A.S.addonSel || {}; return (A.S.addonSel[l.id] = A.S.addonSel[l.id] || {}); }
function aoQty(l, id) { return aoSel(l)[id] || 0; }
function aoPicked(l) { return aoList(l).filter(function (a) { return aoQty(l, a.id) > 0; }); }
function aoExtra(l) { return aoPicked(l).reduce(function (s, a) { return s + a.price * aoQty(l, a.id); }, 0); }
function aoPriceText(a) { return '+' + money(a.price) + (AO_UNIT[a.unit] || ''); }
function aoLow(l) { return aoList(l).reduce(function (m, a) { return Math.min(m, a.price); }, Infinity); }
function aoCardLine(l) {
  if (!aoHas(l)) return '';
  const seen = {}, names = [];
  aoList(l).forEach(function (a) { const n = a.game && a.game.length ? a.game[0].split(' ')[0] : (a.short || a.name); if (!seen[n]) { seen[n] = 1; names.push(n); } });
  const shown = names.slice(0, 4);
  return '<div class="ao-line">' + ic('plus', 14) + '<span><strong>Add-ons:</strong> ' + shown.map(esc).join(' · ') + (names.length > 4 ? ' +' + (names.length - 4) + ' more' : '') + '</span></div>';
}
function aoBaseIncludes(l) {
  const g = aoGames(l), all = (l.species || []).concat(l.exotics || []);
  return all.filter(function (x) { return !g[x]; }).map(gameLabel);
}
function aoRow(l, a) {
  const q = aoQty(l, a.id), id = 'ao-' + a.id;
  const ctl = a.max > 1
    ? '<label class="sr" for="' + id + '">' + esc(a.name) + ' quantity</label><select id="' + id + '" data-chg="ao-qty" data-id="' + l.id + '" data-aid="' + a.id + '">' +
      Array.from({ length: a.max + 1 }, function (_, i) { return '<option value="' + i + '"' + (i === q ? ' selected' : '') + '>' + (i === 0 ? 'None' : i + (a.unit === 'animal' ? (i > 1 ? ' animals' : ' animal') : a.unit === 'hunt' ? (i > 1 ? ' hunts' : ' hunt') : a.unit === 'pack' ? (i > 1 ? ' packs' : ' pack') : a.unit === 'tag' ? (i > 1 ? ' tags' : ' tag') : '')) + '</option>'; }).join('') + '</select>'
    : '<label class="check ao-add"><input type="checkbox" id="' + id + '" data-chg="ao-qty" data-id="' + l.id + '" data-aid="' + a.id + '"' + (q ? ' checked' : '') + '> Add</label>';
  return '<div class="ao-row' + (q ? ' on' : '') + '"><div class="ao-main"><div class="ao-name">' + esc(a.name) + (a.game && a.game.length ? ' <span class="chip chip-exotic ao-game">' + esc(a.game.map(gameLabel).join(', ')) + '</span>' : '') + (a.approval ? ' <span class="badge b-warn ao-appr">Needs manager approval</span>' : '') + '</div><div class="small muted">' + esc(a.desc) + (a.approval ? ' The manager decides. You are only charged if it is approved.' : '') + '</div></div>' +
    '<div class="ao-buy"><div class="ao-price">' + aoPriceText(a) + '</div>' + ctl + '</div></div>';
}
function aoGroupedList(l) {
  const list = aoList(l), keys = [], by = {};
  list.forEach(function (a) { const k = (a.game && a.game[0]) ? gameLabel(a.game[0]) : 'Tags and extras'; if (!by[k]) { by[k] = []; keys.push(k); } by[k].push(a); });
  keys.sort(function (a, b) { return (a === 'Tags and extras') - (b === 'Tags and extras'); });
  if (list.length < 4 || keys.length < 2) return '<div class="ao-list">' + list.map(function (a) { return aoRow(l, a); }).join('') + '</div>';
  return '<div class="ao-list">' + keys.map(function (k) { return '<div class="ao-grp">' + esc(k) + '</div>' + by[k].map(function (a) { return aoRow(l, a); }).join(''); }).join('') + '</div>';
}
function aoSection(l) {
  if (!aoHas(l)) return '';
  const inc = aoBaseIncludes(l);
  return '<div class="sect ao-sect" id="addons"><div class="row between row-wrap"><h3>Add-ons</h3><span class="badge b-info">Optional, priced separately</span></div>' +
    '<p class="mt8">The base lease is <strong>' + money(l.price) + ' ' + (l.type === 'Full property' ? 'for the whole group' : 'per person') + ' per year</strong>' + (inc.length ? ' and includes ' + inc.join(', ').toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); }) + '.' : '.') + ' Add only what you want. Your estimate updates as you choose and goes with your application.</p>' +
    aoGroupedList(l) +
    '<p class="xs muted mt8 mb0">Add-ons are bought with the lease and paid with the agreement. Bucks and rams cost several times what does and ewes cost. The manager confirms the terms, including any unused rights, in the agreement.</p></div>';
}
function aoSide(l) {
  if (!aoHas(l)) return '';
  const p = aoPicked(l);
  if (!p.length) return '<div class="ao-side"><div class="small"><strong>Add-ons available</strong> from ' + money(aoLow(l)) + '</div><a class="small" href="#addons" data-act="ao-jump">See add-ons</a></div>';
  return '<div class="ao-side on"><div class="small"><strong>Your estimate</strong></div><div class="ao-sum">' +
    '<div class="row between small"><span>Base lease</span><span>' + money(l.price) + '</span></div>' +
    p.map(function (a) { const q = aoQty(l, a.id); return '<div class="row between small"><span>' + esc(a.name) + (a.max > 1 ? ' × ' + q : '') + (a.approval ? ' <em class="ao-tag">if approved</em>' : '') + '</span><span>' + money(a.price * q) + '</span></div>'; }).join('') +
    '<div class="row between ao-total"><span>First-year total</span><span>' + money(l.price + aoExtra(l)) + '</span></div></div>' + (p.some(function (a) { return a.approval; }) ? '<div class="xs muted mt8">Items marked "if approved" are only charged when the manager approves them.</div>' : '') + '</div>';
}
function aoSummaryText(l) {
  const p = aoPicked(l); if (!p.length) return '';
  return p.map(function (a) { const q = aoQty(l, a.id); return (a.max > 1 ? q + ' × ' : '') + a.name; }).join(', ');
}
function aoModalBlock(l) {
  if (!aoHas(l)) return '';
  const p = aoPicked(l);
  return '<div class="ao-modal">' + (p.length
    ? '<strong>Add-ons you selected</strong><div class="small mt8">' + esc(aoSummaryText(l)) + '</div><div class="row between mt8"><span class="small muted">Base ' + money(l.price) + ' + add-ons ' + money(aoExtra(l)) + '</span><strong>' + money(l.price + aoExtra(l)) + ' first year</strong></div>'
    : '<strong>No add-ons selected</strong><div class="small muted mt8">Base lease ' + money(l.price) + '. You can add ' + aoList(l).map(function (a) { return (a.short || a.name).toLowerCase(); }).slice(0, 3).join(', ') + ' later by asking the manager.</div>') + '</div>';
}
A.CHG['ao-qty'] = function (t) {
  const l = findListing(t.dataset.id); if (!l) return;
  aoSel(l)[t.dataset.aid] = t.type === 'checkbox' ? (t.checked ? 1 : 0) : (parseInt(t.value, 10) || 0);
  A.render(false);
  const e = document.getElementById(t.id); if (e) e.focus({ preventScroll: true });
};
A.ACT['ao-jump'] = function () { const e = document.getElementById('addons'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
A.CHG['f-addons'] = function (t) { A.S.f.addons = t.checked; A.render(false); };

/* ---------- sample leases with add-ons ---------- */
(function () {
  const FAM = { policy: 'family', present: true, hunt: false, fee: 0, max: 2, note: 'Non-hunting family may ride along with a hunter.' };
  const NEW = [
    /* South Texas: quail add-ons */
    { id: 20, term: 'annual', name: 'Perdiz Ridge Ranch', town: 'Hebbronville', acres: 2600, price: 3800, type: 'Individual', open: 5, total: 12,
      species: ['Whitetail', 'Hog', 'Dove', 'Quail'], exotics: [], amen: ['Electricity', 'Water'],
      fence: 'Low fence', season: 'General season', avail: 'Jan 1, 2027', days: 4, pal: 2, scene: 'feeder', dx: 9, dy: 5,
      desc: 'Open brush country with native bunchgrass strips that hold wild bobwhite. The base lease covers whitetail, hog and dove. Quail hunting is sold as an add-on so the coveys are not over-hunted.',
      lease: { min: 1, max: 3, group: 4 }, guests: FAM,
      addons: [
        { id: 'quail', name: 'Quail hunting rights', short: 'Quail rights', game: ['Quail'], price: 950, unit: 'yr', max: 1, desc: 'Hunt the wild bobwhite coveys on the north pastures, November through February. Up to 12 hunts a season.' },
        { id: 'qguest', name: 'Guest quail days', short: 'Guest quail days', game: ['Quail'], price: 400, unit: 'pack', max: 3, desc: 'A pack of four guest days for friends or family. Requires the quail rights add-on.' }
      ] },
    { id: 21, term: 'annual', name: 'Cuatro Coveys Ranch', town: 'Falfurrias', acres: 3400, price: 4600, type: 'Individual', open: 3, total: 10,
      species: ['Whitetail', 'Turkey', 'Hog', 'Dove', 'Quail'], exotics: [], amen: ['Lodge', 'Electricity', 'Water', 'RV hookups'],
      fence: 'Low fence', season: 'Archery through spring turkey', avail: 'Jan 15, 2027', days: 8, pal: 5, scene: 'oak', dx: -9, dy: 7,
      desc: 'A managed quail property on sandy soil south of Falfurrias, with a lodge and a kennel run on site. Hunters hunt whitetail and turkey under the base lease; the quail program is an optional season pass with guided hunts available.',
      lease: { min: 1, max: 2, group: 3 }, guests: FAM,
      addons: [
        { id: 'qpass', name: 'Quail season pass', short: 'Quail pass', game: ['Quail'], price: 1400, unit: 'yr', max: 1, desc: 'Unlimited quail hunts on the managed covey ground, November through February. Bring your own dogs or rent the property kennel.' },
        { id: 'qguide', name: 'Guided quail hunt', short: 'Guided hunts', game: ['Quail'], price: 350, unit: 'hunt', max: 4, desc: 'A half-day hunt with a guide and pointers. Choose how many you want.' },
        { id: 'doe', name: 'Extra doe tags', short: 'Extra does', game: [], price: 300, unit: 'tag', max: 3, desc: 'Take more does than the base lease allows to help with herd balance.' }
      ] },
    /* Hill Country: exotic add-ons. Several species per ranch, priced the way ranches really do it:
       a trophy male costs several times what a management female or cull animal costs. */
    { id: 22, term: 'annual', name: 'Pedernales Bend Ranch', town: 'Fredericksburg', acres: 1850, price: 4200, type: 'Individual', open: 4, total: 10,
      species: ['Whitetail', 'Turkey', 'Hog'], exotics: ['Axis deer', 'Fallow deer', 'Blackbuck antelope'], amen: ['Lodge', 'Electricity', 'Water'],
      fence: 'High fence', season: 'Archery through spring turkey', avail: 'Jan 1, 2027', days: 6, pal: 1, scene: 'oak', dx: 7, dy: -4,
      desc: 'High-fence Hill Country property along the Pedernales with live oak, limestone ledges and a stone lodge. Whitetail, turkey and hog come with the base lease. Axis, fallow and blackbuck share the property and are sold as add-ons, with management does priced well below mature bucks.',
      lease: { min: 1, max: 3, group: 4 }, guests: FAM,
      addons: [
        { id: 'axisb', name: 'Axis buck', short: 'Axis', game: ['Axis deer'], price: 2200, unit: 'animal', max: 2, desc: 'Mature axis buck. Hunted in the summer and fall rut windows.' },
        { id: 'axisd', name: 'Axis doe', short: 'Axis doe', game: ['Axis deer'], price: 600, unit: 'animal', max: 4, desc: 'Management doe, good freezer meat. Helps keep the herd in balance.' },
        { id: 'fallowb', name: 'Fallow buck', short: 'Fallow', game: ['Fallow deer'], price: 2400, unit: 'animal', max: 1, desc: 'Palmate fallow buck from the south pasture herd.' },
        { id: 'blackbuck', name: 'Blackbuck antelope', short: 'Blackbuck', game: ['Blackbuck antelope'], price: 2600, unit: 'animal', max: 1, desc: 'Mature blackbuck on the open meadow ground. Limited number each year.' }
      ] },
    { id: 23, term: 'annual', name: 'Cypress Creek Hunting Retreat', town: 'Kerrville', acres: 2900, price: 5800, type: 'Individual', open: 3, total: 8,
      species: ['Whitetail', 'Turkey', 'Hog'], exotics: ['Axis deer', 'Blackbuck antelope', 'Aoudad', 'Fallow deer'], amen: ['Lodge', 'Electricity', 'Water', 'Pool'],
      fence: 'High fence', season: 'General season', avail: 'Feb 1, 2027', days: 10, pal: 3, scene: 'blind', dx: -6, dy: 6,
      desc: 'A premium high-fence retreat outside Kerrville with four exotic species on the same ground: axis, blackbuck, aoudad and fallow. Hunters pick only the animals they want instead of paying for the whole herd.',
      lease: { min: 1, max: 5, group: 4, note: 'Small membership of eight. Add exotics each year as you need them.' }, guests: FAM,
      addons: [
        { id: 'axisb', name: 'Axis buck', short: 'Axis', game: ['Axis deer'], price: 2400, unit: 'animal', max: 2, desc: 'Mature axis buck.' },
        { id: 'axisd', name: 'Axis doe', short: 'Axis doe', game: ['Axis deer'], price: 650, unit: 'animal', max: 4, desc: 'Management doe.' },
        { id: 'blackbuck', name: 'Blackbuck antelope', short: 'Blackbuck', game: ['Blackbuck antelope'], price: 2800, unit: 'animal', max: 2, desc: 'Mature blackbuck. Limited number each year.' },
        { id: 'aoudadr', name: 'Aoudad ram', short: 'Aoudad', game: ['Aoudad'], price: 1900, unit: 'animal', max: 1, desc: 'Mature ram on the canyon ledges. A guide is recommended.' },
        { id: 'aoudade', name: 'Aoudad ewe', short: 'Aoudad ewe', game: ['Aoudad'], price: 600, unit: 'animal', max: 2, desc: 'Management ewe.' },
        { id: 'fallowb', name: 'Fallow buck', short: 'Fallow', game: ['Fallow deer'], price: 2400, unit: 'animal', max: 1, desc: 'Fallow buck from the managed herd.' },
        { id: 'fallowd', name: 'Fallow doe', short: 'Fallow doe', game: ['Fallow deer'], price: 800, unit: 'animal', max: 3, desc: 'Management doe.' }
      ] },
    { id: 24, term: 'annual', name: 'Verde Canyon Ranch', town: 'Bandera', acres: 3600, price: 3600, type: 'Individual', open: 6, total: 16,
      species: ['Whitetail', 'Hog', 'Dove'], exotics: ['Aoudad', 'Axis deer'], amen: ['Electricity', 'Water'],
      fence: 'Low fence', season: 'General season', avail: 'Dec 15, 2026', days: 11, pal: 0, scene: 'windmill', dx: 8, dy: 6,
      desc: 'Rugged low-fence canyon property near Bandera. A lower base price gets you whitetail, hog and dove. Free-ranging aoudad and axis come and go across the canyons, and you can buy the right to take them, plus extra does.',
      lease: { min: 1, max: 3, group: 6 }, guests: FAM,
      addons: [
        { id: 'aoudadr', name: 'Aoudad ram', short: 'Aoudad', game: ['Aoudad'], price: 1500, unit: 'animal', max: 1, desc: 'Free-range ram. Not guaranteed, they move across neighboring properties.' },
        { id: 'aoudade', name: 'Aoudad ewe', short: 'Aoudad ewe', game: ['Aoudad'], price: 450, unit: 'animal', max: 2, desc: 'Free-range ewe.' },
        { id: 'axisb', name: 'Axis buck', short: 'Axis', game: ['Axis deer'], price: 1700, unit: 'animal', max: 1, desc: 'Free-range axis buck. Fair chase on low fence.' },
        { id: 'axisd', name: 'Axis doe', short: 'Axis doe', game: ['Axis deer'], price: 450, unit: 'animal', max: 3, desc: 'Free-range doe.' },
        { id: 'doe', name: 'Extra whitetail doe tags', short: 'Extra does', game: [], price: 250, unit: 'tag', max: 4, desc: 'Take additional does beyond the base allowance.' }
      ] },
    { id: 25, term: 'annual', name: 'Llano River Ranch', town: 'Llano', acres: 2200, price: 4900, type: 'Individual', open: 2, total: 8,
      species: ['Whitetail', 'Turkey', 'Hog'], exotics: ['Blackbuck antelope', 'Fallow deer', 'Axis deer'], amen: ['Lodge', 'Electricity', 'Water'],
      fence: 'High fence', season: 'Archery through spring turkey', avail: 'Jan 1, 2027', days: 12, pal: 4, scene: 'tank', dx: -5, dy: -7,
      desc: 'Granite country on the Llano River with a high-fence herd of blackbuck, fallow and axis. Add the species you want, and upgrade to a second whitetail buck if you hunt for trophy quality.',
      lease: { min: 1, max: 2, group: 3 }, guests: FAM,
      addons: [
        { id: 'blackbuck', name: 'Blackbuck antelope', short: 'Blackbuck', game: ['Blackbuck antelope'], price: 2500, unit: 'animal', max: 2, desc: 'Mature blackbuck from the river flats.' },
        { id: 'fallowb', name: 'Fallow buck', short: 'Fallow', game: ['Fallow deer'], price: 2200, unit: 'animal', max: 1, desc: 'Fallow buck.' },
        { id: 'fallowd', name: 'Fallow doe', short: 'Fallow doe', game: ['Fallow deer'], price: 750, unit: 'animal', max: 2, desc: 'Management doe.' },
        { id: 'axisb', name: 'Axis buck', short: 'Axis', game: ['Axis deer'], price: 2000, unit: 'animal', max: 1, desc: 'Mature axis buck.' },
        { id: 'axisd', name: 'Axis doe', short: 'Axis doe', game: ['Axis deer'], price: 550, unit: 'animal', max: 3, desc: 'Management doe.' },
        { id: 'buck', name: 'Extra whitetail buck tag', short: 'Extra buck', game: [], price: 2500, unit: 'tag', max: 1, desc: 'A second mature whitetail buck for the season.' }
      ] },
    /* Whitetail ranches: add-ons that need the manager's approval (a doe or cull buck for a guest, a trophy upgrade). */
    { id: 26, term: 'annual', name: 'Sendero Blanco Ranch', town: 'Encinal', acres: 2750, price: 4400, type: 'Individual', open: 4, total: 12,
      species: ['Whitetail', 'Hog', 'Dove'], exotics: [], amen: ['Lodge', 'Electricity', 'Water'],
      fence: 'Low fence', season: 'General season', avail: 'Jan 1, 2027', days: 5, pal: 1, scene: 'blind', dx: -7, dy: 9,
      desc: 'A whitetail-managed property with a strict harvest plan: one buck and a set number of does per hunter. Extra animals for a guest or for herd management are handled as add-ons, and some need the manager to approve them first.',
      lease: { min: 1, max: 3, group: 4 }, guests: { policy: 'yes', present: false, hunt: true, fee: 50, max: 2, note: 'Guest hunters pay a small day fee and sign the waiver.' },
      addons: [
        { id: 'gdoe', name: 'Doe for a guest', short: 'Guest doe', game: [], take: 'Whitetail', approval: true, price: 250, unit: 'tag', max: 2, desc: 'A doe for a guest who hunts with you. Tell the manager who the guest is.' },
        { id: 'cull', name: 'Cull buck for a guest', short: 'Cull buck', game: [], take: 'Whitetail', approval: true, price: 600, unit: 'tag', max: 1, desc: 'A management buck chosen with the manager. Only bucks the manager marks as cull.' },
        { id: 'doe', name: 'Extra doe tags', short: 'Extra does', game: [], take: 'Whitetail', price: 300, unit: 'tag', max: 3, desc: 'More does for yourself. No approval needed.' }
      ] },
    { id: 27, term: 'annual', name: 'Los Venados Ranch', town: 'Falfurrias', acres: 3300, price: 5200, type: 'Individual', open: 3, total: 10,
      species: ['Whitetail', 'Turkey', 'Hog'], exotics: [], amen: ['Lodge', 'Electricity', 'Water', 'RV hookups'],
      fence: 'High fence', season: 'Archery through spring turkey', avail: 'Jan 10, 2027', days: 7, pal: 3, scene: 'feeder', dx: 8, dy: -8,
      desc: 'High-fence whitetail management with an annual deer survey. Each hunter takes one mature buck under the base lease. Trophy upgrades and cull bucks are sold as add-ons and are approved one at a time after the manager reviews the survey.',
      lease: { min: 1, max: 5, group: 3 }, guests: { policy: 'family', present: true, hunt: false, fee: 0, max: 2, note: 'Non-hunting family may ride along with a hunter.' },
      addons: [
        { id: 'trophy', name: 'Trophy buck upgrade (140 class)', short: 'Trophy buck', game: [], take: 'Whitetail', approval: true, price: 3500, unit: 'tag', max: 1, desc: 'Take a buck from the trophy age class. Approved case by case after the deer survey.' },
        { id: 'cull', name: 'Management cull buck', short: 'Cull buck', game: [], take: 'Whitetail', approval: true, price: 500, unit: 'tag', max: 2, desc: 'Cull a buck the manager has identified. Can be for you or a guest.' },
        { id: 'doe', name: 'Extra doe tags', short: 'Extra does', game: [], take: 'Whitetail', price: 300, unit: 'tag', max: 4, desc: 'More does to help herd balance. No approval needed.' }
      ] }
  ];
  const baseSeed = SEED;
  SEED = function () {
    const s = baseSeed();
    NEW.forEach(function (l) { s.listings.push(JSON.parse(JSON.stringify(l))); });
    s.f.addons = false;
    s.addonSel = {};
    return s;
  };
})();

/* Location map for the lease page: the real county, zoomed, with a small Texas inset.
   The county name is sized and placed so it always stays inside the county outline. */
function mmRings(d) {
  const rings = [];
  d.split('M').forEach(function (seg) {
    if (!seg) return;
    const pts = seg.replace(/Z/g, '').split('L').map(function (q) { const a = q.split(','); return [parseFloat(a[0]), parseFloat(a[1])]; }).filter(function (p) { return !isNaN(p[0]) && !isNaN(p[1]); });
    if (pts.length > 2) rings.push(pts);
  });
  return rings;
}
/* the stretch of a horizontal (axis 0) or vertical (axis 1) line through (cx, cy) that is inside the county */
function mmChord(rings, cx, cy, vert) {
  const along = vert ? cx : cy, across = vert ? cy : cx, xs = [];
  rings.forEach(function (r) {
    for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length], a0 = vert ? a[0] : a[1], b0 = vert ? b[0] : b[1], a1 = vert ? a[1] : a[0], b1 = vert ? b[1] : b[0];
      if ((a0 <= along && b0 > along) || (b0 <= along && a0 > along)) xs.push(a1 + (along - a0) / (b0 - a0) * (b1 - a1));
    }
  });
  xs.sort(function (p, q) { return p - q; });
  for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i] <= across && across <= xs[i + 1]) return [xs[i], xs[i + 1]];
  return [across, across];
}
function mmLabel(county, c) {
  const rings = mmRings(TX_PATHS[county]), full = county + ' County', ratio = 0.63;
  let best = null;
  [[full], [county, 'County']].forEach(function (lines) {
    const longest = Math.max.apply(null, lines.map(function (x) { return x.length; }));
    for (let fs = 11; fs >= 1.6; fs -= 0.2) {
      const blockH = fs * 1.1 * lines.length, textW = longest * fs * ratio;
      let ok = true;
      for (let k = 0; k <= 6 && ok; k++) {
        const y = c[1] - blockH / 2 + blockH * k / 6, ch = mmChord(rings, c[0], y, false);
        if (Math.min(c[0] - ch[0], ch[1] - c[0]) * 2 < textW * 1.08) ok = false;
      }
      for (let k = 0; k <= 4 && ok; k++) {
        const x = c[0] - textW / 2 + textW * k / 4, cv = mmChord(rings, x, c[1], true);
        if (cv[1] - cv[0] < blockH * 1.1 || cv[0] > c[1] - blockH / 2 || cv[1] < c[1] + blockH / 2) ok = false;
      }
      if (ok) { if (!best || fs > best.fs + 0.25) best = { fs: fs, lines: lines }; break; }
    }
  });
  if (!best) best = { fs: 1.6, lines: [county] };
  return best;
}
function mmBox(county) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  mmRings(TX_PATHS[county]).forEach(function (r) { r.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); });
  return { w: x1 - x0, h: y1 - y0 };
}
function mmFrame(county) {
  const c = TX_CENTERS[county], lab = mmLabel(county, c), bb = mmBox(county);
  const w0 = Math.max(bb.w / 0.62, bb.h * 1.5625 / 0.62), w = Math.max(36, Math.min(260, Math.max(60, Math.min(Math.max(w0, bb.h / 0.33), lab.fs / 0.03)))), h = w * 0.64;
  return { c: c, lab: lab, w: w, h: h };
}
function countyMiniMap(l) {
  const t = TOWNS[l.town] || {}, c = TX_CENTERS[t.county];
  if (!c) return '<div class="minimap">' + txMapSvg() + '</div>';
  const fr = mmFrame(t.county), lab = fr.lab, w = fr.w, h = fr.h;
  const names = Object.keys(TX_PATHS).sort(function (a, b) { return (a === t.county) - (b === t.county); });
  const paths = names.map(function (n) { return '<path class="mm-cty' + (n === t.county ? ' on' : '') + '" d="' + TX_PATHS[n] + '"/>'; }).join('');
  const lh = lab.fs * 1.1, y0 = c[1] - lh * (lab.lines.length - 1) / 2 + lab.fs * 0.35;
  const text = lab.lines.map(function (ln, k) { return '<text class="mm-lab" x="' + c[0] + '" y="' + (y0 + k * lh).toFixed(1) + '" text-anchor="middle" style="font-size:' + lab.fs.toFixed(2) + 'px;stroke-width:' + (lab.fs * 0.07).toFixed(2) + 'px">' + esc(ln) + '</text>'; }).join('');
  return '<div class="minimap mm-county"><svg viewBox="' + (c[0] - w / 2).toFixed(1) + ' ' + (c[1] - h / 2).toFixed(1) + ' ' + w.toFixed(1) + ' ' + h.toFixed(1) + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Map showing ' + esc(t.county) + ' County, Texas, where this lease is">' + paths + text + '</svg>' +
    '<div class="mm-inset" aria-hidden="true"><svg viewBox="' + TX_VIEW + '"><path d="' + TX_OUTLINE + '" fill="#EDE8D8" stroke="#B9AF95" stroke-width="3"/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="16" fill="#E8A200" stroke="#14231A" stroke-width="4"/></svg></div></div>';
}
/* Phone: price and the main button stay at the bottom of the lease page. */
function mobileBar(l) {
  const T = termOf(l), full = l.type === 'Full property', act = T === 'annual' ? 'apply' : 'book';
  const label = T === 'day' ? 'Book a day hunt' : T === 'seasonal' ? 'Request a spot' : full ? 'Request this lease' : 'Apply';
  const est = aoPicked(l).length ? '<div class="xs muted">Est. ' + money(l.price + aoExtra(l)) + ' with add-ons</div>' : '';
  return '<div class="mbar"><div><div class="mb-k">' + (aoHas(l) ? 'From' : full ? 'Whole group' : 'Price') + '</div><div><strong>' + money(l.price) + '</strong> <small>' + esc(priceUnit(l).replace(/^ \/ /, '/ ')) + '</small></div>' + est + '</div><button type="button" class="btn btn-primary" data-act="' + act + '" data-id="' + l.id + '">' + label + '</button></div>';
}
