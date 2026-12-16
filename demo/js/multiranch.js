/* Multi-ranch accounts.
   One manager login can own and run several ranches. The active ranch is A.S; the others are parked whole states in A.S.pf.parked.
   Hunters see every published ranch on the marketplace. Staff seats are counted per person across all of a manager's ranches. */

PRICING.seatAdmin = 19;   // per month: co-manager or office user with full manager tools (placeholder)
PRICING.seatStaff = 9;    // per month: field staff user (placeholder)

const SHARED_KEYS = ['f', 'view', 'selPin', 'favs', 'alerts', 'flags', 'guideOpen', 'fd', 'appTab', 'camFilter', 'notifFilter'];
const MGR_FALLBACK = { name: 'Rene Vargas', email: 'rene@example.com', phone: '(361) 555-0144', role: 'Owner' };

function ranchNum(r) { return parseInt(String((r && r.id) || 'r1').slice(1), 10) || 1; }
function withState(st, fn) { const keep = A.S; A.S = st; try { return fn(); } finally { A.S = keep; } }
function allRanchStates() {
  const pf = A.S.pf; if (!pf) return [A.S];
  return pf.order.map(function (id) { return id === A.S.ranch.id ? A.S : pf.parked[id]; }).filter(Boolean);
}
function mgrIdentity() { const r = A.S.ranch; return { name: r.manager || MGR_FALLBACK.name, email: r.email || MGR_FALLBACK.email, phone: r.phone || MGR_FALLBACK.phone, role: r.role || MGR_FALLBACK.role }; }

/* ---------- seed: the demo account has two ranches ---------- */
(function () {
  const baseSeed = SEED;
  SEED = function () {
    const s = baseSeed();
    s.ranch.id = 'r1';
    s.pf = { next: 3, order: ['r1', 'r2'], parked: {} };
    const t = baseSeed();
    ['visits', 'checkins', 'checkLog', 'workdays', 'guests', 'harvests', 'expenses', 'cleanings', 'dayBookings', 'outbox'].forEach(function (k) { if (Array.isArray(t[k])) t[k] = []; });
    t.gb = {}; t.apps = [];
    t.members = s.members.slice(1, 8).map(function (m, i) { return Object.assign({}, m, { id: 'm' + (i + 1), dues: 3600, status: i === 4 ? 'due' : 'paid' }); });
    t.apps = [{ id: 'a2-1', name: 'Garrett Boone', party: 2, group: 'Boone Brothers', email: 'garrett.boone@example.com', when: 'Yesterday', via: 'Marketplace', note: 'Two brothers, hunt every year in La Salle County. Looking for a two-year lease.', ref: '', status: 'pending', lengthYrs: 2 }];
    t.ranch = Object.assign({}, t.ranch, { id: 'r2', name: 'Los Olmos Ranch', town: 'Cotulla', county: 'La Salle', acres: 2300, capacity: 9, open: 2, existing: 7,
      species: ['Whitetail', 'Hog', 'Javelina', 'Dove'], exotics: ['Nilgai'], amen: ['Lodge (sleeps 8)', 'Electricity', 'Water', 'Feeders'], amenFilter: ['Lodge', 'Electricity', 'Water well'],
      fence: 'Low fence', price: 3600, season: 'General season through spring', photos: 5, term: 'annual' });
    t.published = true; t.draft = { title: 'Los Olmos Ranch: 2 annual memberships open near Cotulla', body: 'Los Olmos is a 2,300-acre low-fence property in La Salle County with whitetail, hogs and javelina. Hunters share a bunkhouse lodge, a skinning shed and a water well.\n\nRequirements: hunter education and a signed liability waiver.', price: 3600, avail: 'Jan 1, 2027', stage: 'done', photos: [0, 1, 2] };
    t.plan = { start: '2026-11-25', trialEnds: addDays('2026-11-25', PRICING.trialDays), card: null }; t.fees = [];
    t.activity = [{ t: 'Yesterday', txt: 'Garrett Boone and 1 other applied from the marketplace' }];
    t.notifs.manager = s.notifs.manager; t.notifPrefs.manager = s.notifPrefs.manager;
    s.pf.parked.r2 = t;
    return s;
  };
})();

/* ---------- listings: every published ranch is on the marketplace ---------- */
const _olMulti = ownListing;
ownListing = function () { const l = _olMulti(); l.id = 99 + ranchNum(A.S.ranch); l.ranchId = A.S.ranch.id; return l; };
function ownListingId() { return 99 + ranchNum(A.S.ranch); }
const _alMulti = allListings;
allListings = function () {
  const out = _alMulti().slice(), pf = A.S.pf;
  if (!pf) return out;
  Object.keys(pf.parked).forEach(function (id) {
    const st = pf.parked[id]; if (!st.published) return;
    const l = withState(st, ownListing); l.own = false; l.open = st.ranch.open; out.push(l);
  });
  return out;
};
const _saMulti = A.ACT['submit-apply'];
A.ACT['submit-apply'] = function (t) {
  const l = findListing(t.dataset.id), pf = A.S.pf;
  if (!l || !l.ranchId || l.own || !pf || !pf.parked[l.ranchId]) { _saMulti(t); return; }
  const name = A.val('apName'), email = A.val('apEmail');
  if (!name || !/.+@.+\..+/.test(email)) { A.toast('Add your name and a valid email to send the application.'); return; }
  const party = parseInt(A.val('apParty'), 10) || 1, len = parseInt(A.val('apLen'), 10) || 0, grp = (A.val('apGroup') || '').trim();
  if (party > groupCap(l)) { A.toast('This lease can place a group of up to ' + groupCap(l) + '. Lower the party size or pick a bigger lease.'); return; }
  const st = pf.parked[l.ranchId];
  st.apps.unshift({ id: 'a' + Date.now(), name: name, party: party, group: grp, email: email, when: 'Just now', via: 'Marketplace', note: A.val('apMsg'), ref: '', status: 'pending', lengthYrs: termOf(l) === 'annual' ? len : 0, season: '' });
  A.notify('manager', 'Applications and hunters', name + ' applied to ' + l.name, 'Party of ' + party + ' via the marketplace. Open ' + l.name + ' to review.', 'manager-portfolio');
  A.S.modal = null; A.render(false);
  A.toast('Application sent to ' + l.name + '. Their manager sees it under Applications.', 'See all properties', 'manager-portfolio');
};

/* ---------- switching ---------- */
function switchRanch(id, route) {
  const cur = A.S, pf = cur.pf; if (!pf || id === cur.ranch.id || !pf.parked[id]) return;
  const nxt = pf.parked[id]; delete pf.parked[id]; pf.parked[cur.ranch.id] = cur;
  SHARED_KEYS.forEach(function (k) { nxt[k] = cur[k]; });
  nxt.notifs.manager = cur.notifs.manager; nxt.notifPrefs.manager = cur.notifPrefs.manager;
  if (cur.plan && nxt.plan) nxt.plan.card = cur.plan.card;
  nxt.modal = null; nxt.notifOpen = null; delete cur.pf; nxt.pf = pf; A.S = nxt;
  if (A.afterSwitch) A.afterSwitch(cur, nxt);
  A.go(route || A.route);
}
A.CHG['ranch-switch'] = function (t) { switchRanch(t.value); A.toast('Now managing ' + A.S.ranch.name + '.'); };
A.ACT['ranch-open'] = function (t) { switchRanch(t.dataset.id, t.dataset.route || 'manager-dashboard'); };

/* ---------- add another ranch ---------- */
A.ACT['add-ranch'] = function () {
  const S = A.S, m = mgrIdentity(), R = newReg();
  R.name = m.name; R.email = m.email; R.phone = m.phone; R.role = m.role;
  S.addingRanch = true; S.reg = R; A.go('manager-register');
};
const _rgBack = A.ACT['rg-back'];
A.ACT['rg-back'] = function () {
  if (A.S.addingRanch && reg().step === 0) { A.S.addingRanch = false; A.S.reg = null; A.go('manager-portfolio'); return; }
  _rgBack();
};
const _rgFinish = A.ACT['rg-finish'];
A.ACT['rg-finish'] = function () {
  const prev = A.S;
  if (!prev.addingRanch || !prev.pf) { _rgFinish(); return; }
  const goReal = A.go, toastReal = A.toast; let dest = null; A.go = function (r) { dest = r; }; A.toast = function () {};
  try { _rgFinish(); } finally { A.go = goReal; A.toast = toastReal; }
  const nxt = A.S; if (nxt === prev) return;
  const pf = prev.pf, id = 'r' + pf.next; pf.next += 1; nxt.ranch.id = id; pf.order.push(id);
  pf.parked[prev.ranch.id] = prev; delete prev.pf; prev.addingRanch = false;
  SHARED_KEYS.forEach(function (k) { nxt[k] = prev[k]; });
  nxt.notifs.manager = prev.notifs.manager; nxt.notifPrefs.manager = prev.notifPrefs.manager;
  if (prev.plan && prev.plan.card) nxt.plan.card = prev.plan.card;
  nxt.pf = pf; nxt.addingRanch = false;
  if (A.teamFresh) A.teamFresh(nxt, prev);
  A.go(dest || 'manager-welcome');
  A.toast(nxt.ranch.name + ' was added to your account. Your card on file carries over.');
};
const _shellMktMulti = A.shell.market;
A.shell.market = function () {
  const h = _shellMktMulti();
  if (A.route !== 'market-register' || !A.S.addingRanch) return h;
  return h.replace('<div class="rg-head">', '<div class="note note-blue mb16" style="margin-bottom:16px">' + ic('fence', 18) + '<span class="grow"><strong>Adding another property to your account.</strong> Your name, contact details and card on file carry over, and your team can be given access afterward.</span></div><div class="rg-head">');
};

/* ---------- portfolio page ---------- */
function ranchStats(st) {
  return withState(st, function () {
    const d = duesStats(), r = st.ranch, T = st.tasks || [], today = TODAY_S;
    return { id: r.id, name: r.name, county: r.county, town: r.town, acres: r.acres, members: st.members.length, cap: r.capacity, open: r.open, pend: pendingApps().length,
      collected: d.collected, expected: d.expected, pct: d.pct, unpaid: d.unpaid.length, published: st.published,
      staff: (st.team || []).filter(function (p) { return p.status === 'active' && p.seat !== 'owner'; }).length,
      tasks: T.filter(function (x) { return x.status !== 'done'; }).length, late: T.filter(function (x) { return x.status !== 'done' && x.due < today; }).length,
      wo: (st.wo || []).filter(function (x) { return x.status !== 'done'; }).length,
      low: (st.supplies || []).filter(function (x) { return x.qty <= x.min; }).length, trialEnds: st.plan ? st.plan.trialEnds : '', lid: 99 + ranchNum(r) };
  });
}
function portfolioView() {
  const rows = (typeof scopedStates === 'function' ? scopedStates() : allRanchStates()).map(ranchStats), act = A.S.ranch.id;
  const sum = function (k) { return rows.reduce(function (s, r) { return s + r[k]; }, 0); };
  const seats = A.seatSummary ? A.seatSummary() : { people: 0 };
  const attention = [];
  rows.forEach(function (r) {
    if (r.pend) attention.push([r.name, r.pend + ' application' + (r.pend > 1 ? 's' : '') + ' waiting for review', 'users', r.id, 'manager-applications']);
    if (r.unpaid) attention.push([r.name, r.unpaid + ' hunter' + (r.unpaid > 1 ? 's have' : ' has') + ' not paid dues', 'dollar', r.id, 'manager-members']);
    if (r.late) attention.push([r.name, r.late + ' task' + (r.late > 1 ? 's are' : ' is') + ' past due', 'tool', r.id, 'manager-tasks']);
    if (r.low) attention.push([r.name, r.low + ' supply item' + (r.low > 1 ? 's are' : ' is') + ' low', 'broom', r.id, 'manager-supplies']);
  });
  const kp = '<div class="kpis"><div class="kpi"><div class="k">Properties</div><div class="v">' + rows.length + '</div><div class="s">' + sum('acres').toLocaleString('en-US') + ' acres in all</div></div>' +
    '<div class="kpi"><div class="k">Hunters</div><div class="v">' + sum('members') + '</div><div class="s">' + sum('open') + ' open positions</div></div>' +
    '<div class="kpi"><div class="k">2027 dues collected</div><div class="v">' + money(sum('collected')) + '</div><div class="s">of ' + money(sum('expected')) + ' expected</div></div>' +
    '<div class="kpi"><div class="k">People on your team</div><div class="v">' + seats.people + '</div><div class="s">One seat per person, even across properties</div></div></div>';
  const table = '<div class="card"><h3>Your properties</h3><div class="tblwrap mt8"><table class="tbl"><thead><tr><th scope="col">Property</th><th scope="col">Hunters</th><th scope="col">Dues</th><th scope="col">Open</th><th scope="col">Team</th><th scope="col">Needs you</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>' +
    rows.map(function (r) {
      const need = [r.pend ? r.pend + ' applications' : '', r.late ? r.late + ' late tasks' : '', r.wo ? r.wo + ' work orders' : ''].filter(Boolean).join(', ') || 'All clear';
      return '<tr><td><strong>' + esc(r.name) + '</strong>' + (r.id === act ? ' <span class="badge b-ok">Viewing now</span>' : '') + '<div class="small muted">' + esc(r.town) + ', ' + esc(r.county) + ' County · ' + r.acres.toLocaleString('en-US') + ' acres</div></td>' +
        '<td>' + r.members + ' of ' + r.cap + '</td><td>' + r.pct + '%<div class="meter mt8" aria-hidden="true" style="width:90px"><i style="width:' + r.pct + '%"></i></div></td><td>' + r.open + (r.published ? ' <span class="badge b-ok">Listed</span>' : ' <span class="badge b-warn">Not listed</span>') + '</td>' +
        '<td>' + r.staff + ' staff</td><td class="small">' + esc(need) + '</td>' +
        '<td><div class="row row-wrap"><button type="button" class="btn btn-sm btn-primary" data-act="ranch-open" data-id="' + r.id + '">' + (r.id === act ? 'Dashboard' : 'Open') + '<span class="sr"> ' + esc(r.name) + '</span></button>' +
        (r.published ? '<button type="button" class="btn btn-sm" data-act="go" data-id="market-listing-' + r.lid + '">Listing<span class="sr"> for ' + esc(r.name) + '</span></button>' : '') + '</div></td></tr>';
    }).join('') + '</tbody></table></div></div>';
  const need = '<div class="card"><h3>Needs attention across your properties</h3>' + (attention.length ? '<ul class="feed mt8">' + attention.map(function (a) {
    return '<li><span class="nico" aria-hidden="true">' + ic(a[2], 18) + '</span><div class="grow"><strong>' + esc(a[0]) + '</strong><div class="small muted">' + esc(a[1]) + '</div></div><button type="button" class="btn btn-sm" data-act="ranch-open" data-id="' + a[3] + '" data-route="' + a[4] + '">Open</button></li>'; }).join('') + '</ul>' : '<p class="small muted mt8">Nothing needs you right now.</p>') + '</div>';
  const add = '<div class="card"><h3>Run more than one property</h3><p class="small muted">One login covers every property you own or manage. Each property has its own hunters, dues and listing, and its own $25 monthly plan, listing included. Your payment card and your team carry across.</p>' +
    '<div class="row row-wrap mt8"><button type="button" class="btn btn-yellow" data-act="add-ranch">' + ic('plus', 16) + ' Add another property</button><button type="button" class="btn" data-act="go" data-id="manager-team">' + ic('users', 16) + ' Manage your team</button></div></div>';
  return pagehead('All properties', 'Everything you run, in one view. Switch properties from the menu on the left at any time.') + kp + table + '<div class="grid2 mt16">' + need + add + '</div>';
}
MGR_NAV.splice(0, 0, ['portfolio', 'All properties', 'fence']);
A.views.manager.portfolio = portfolioView;

/* ---------- sidebar: ranch switcher ---------- */
const _mgrShellMulti = A.shell.manager;
A.shell.manager = function () {
  let h = _mgrShellMulti();
  const pf = A.S.pf; if (!pf || pf.order.length < 2) return h;
  const opts = allRanchStates().map(function (st) { return '<option value="' + st.ranch.id + '"' + (st.ranch.id === A.S.ranch.id ? ' selected' : '') + '>' + esc(st.ranch.name) + '</option>'; }).join('');
  return h.replace(/<div style="padding:0 12px 12px"><div style="color:#9FB8A7[^>]*>Property<\/div><div style="color:#fff;font-weight:700">[\s\S]*?<\/div><\/div>/,
    '<div class="rsw"><label for="rsw-sel">Property (' + pf.order.length + ')</label><select id="rsw-sel" data-chg="ranch-switch" aria-label="Switch property">' + opts + '</select></div>');
};

/* guided demo: the listing id depends on which ranch is active */
A.guideSteps.forEach(function (s) { if (s.k === 'applied') s.go = function () { return A.S.published ? 'market-listing-' + ownListingId() : 'market-search'; }; });
