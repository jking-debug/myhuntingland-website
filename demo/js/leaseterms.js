/* Lease length and group leasing: data, tags, filters, detail section, apply flow and manager side. */
const LEASE_YEARS = [[0, 'Any length'], [2, 'Multi-year (2+ years)'], [3, '3+ years'], [5, '5+ years']];
const GROUP_SIZES = [[0, 'Any group size'], [3, 'Group of 3+'], [4, 'Group of 4+'], [6, 'Group of 6+'], [8, 'Group of 8+']];

function leaseOf(l) { return l.lease || null; }
function isFull(l) { return l.type === 'Full property'; }
/* How many hunter spots a lease has open: 1, 2 (meaning 2 or more), or all (the whole ranch goes to one group). */
function spotKind(l) { return isFull(l) ? 'all' : A.listingOpen(l) >= 2 ? '2' : '1'; }
/* Largest group the ranch can place together right now: as many hunters as there are open positions. */
function groupCap(l) {
  const x = leaseOf(l); if (!x || termOf(l) === 'day') return 0;
  return isFull(l) ? (x.group || A.listingOpen(l) || 1) : Math.max(1, A.listingOpen(l));
}
/* The longest lease is optional: no maximum is stored as max: null. */
function hasMax(x) { return x && x.max != null && x.max !== '' && x.max > 0; }
function maxYears(x) { return hasMax(x) ? x.max : Math.min(10, x.min + 4); }
function yrs(n) { return n + (n === 1 ? ' year' : ' years'); }
function lengthText(l) {
  const x = leaseOf(l), T = termOf(l); if (!x || T === 'day') return '';
  if (T === 'seasonal') return (l.sz && l.sz.name) || 'One season';
  if (!hasMax(x)) return 'From ' + yrs(x.min);
  return x.min === x.max ? yrs(x.min) + ' term' : x.min + ' to ' + x.max + ' year terms';
}
function lengthTag(l) {
  const t = lengthText(l); if (!t) return '';
  const x = leaseOf(l), long = termOf(l) === 'annual' && (!hasMax(x) || x.max >= 3);
  return '<span class="tag tag-len' + (long ? ' long' : '') + '" title="Lease length options">' + ic('calendar', 14) + ' ' + esc(t) + '</span>';
}
function groupTag(l) {
  const c = groupCap(l); if (termOf(l) === 'day' || !leaseOf(l)) return '';
  if (isFull(l)) return ''; /* the card image badge already says Whole group */
  if (c < 2) return '<span class="tag tag-solo" title="This lease places one hunter at a time">Individuals</span>';
  return '<span class="tag tag-group" title="The manager can place a group together">' + ic('users', 14) + ' ' + (isFull(l) ? 'Whole group' : 'Groups up to ' + c) + '</span>';
}
const baseTagsHtml = tagsHtml;
tagsHtml = function (l) {
  const base = baseTagsHtml(l), extra = groupTag(l); /* lease length lives inside the listing, not on the card */
  return extra ? (/<\/div>$/.test(base) ? base.replace(/<\/div>$/, extra + '</div>') : base + '<div class="tags2">' + extra + '</div>') : base;
};

function leaseSection(l) {
  const x = leaseOf(l), T = termOf(l); if (!x || T === 'day') return '';
  const c = groupCap(l), full = isFull(l);
  let len;
  if (T === 'seasonal') {
    len = '<div class="hgv">' + esc(lengthText(l)) + '</div><div class="small">' + esc((l.sz && l.sz.dates) || '') + '. One seasonal agreement covers the whole season. Ask the manager about renewing for the next season.</div>';
  } else {
    const open = !hasMax(x), opts = []; for (let y = x.min; y <= maxYears(x); y++) opts.push(y);
    const choose = open ? 'The manager sets a minimum of ' + yrs(x.min) + ' and is open to longer terms. Tell them how long you want when you apply.'
      : 'Choose ' + (opts.length > 1 ? (opts.length > 4 ? opts[0] + ' to ' + opts[opts.length - 1] + ' years' : opts.slice(0, -1).join(', ') + ' or ' + opts[opts.length - 1] + ' years') : 'a ' + yrs(x.min) + ' term') + ' when you apply.' + (x.max > 1 ? ' Your rate is held for the term you pick.' : ' Renews each year with the manager’s approval.');
    len = '<div class="hgv">' + esc(lengthText(l)) + '</div><div class="small">' + choose + '</div>';
  }
  const grp = c >= 2
    ? '<div class="hgv">' + (full ? 'Lease it with your whole group' : 'Groups up to ' + c + ' hunters') + '</div><div class="small">' + (full ? 'The full property goes to one group for the whole term. Up to ' + c + ' hunters can be on the lease.' : 'The manager can hold ' + c + ' positions together so your group hunts as one.') + '</div>' + (x.note ? '<p class="small muted mb0 mt8">' + esc(x.note) + '</p>' : '') +
      '<button type="button" class="btn btn-sm mt8" data-act="apply-group" data-id="' + l.id + '">' + ic('users', 14) + ' ' + (T === 'seasonal' ? 'Request for my group' : 'Apply with my group') + '</button>'
    : '<div class="hgv">One hunter at a time</div><div class="small muted">Only ' + A.listingOpen(l) + ' position' + (A.listingOpen(l) === 1 ? ' is' : 's are') + ' open now, so this lease can’t place a group together. Larger groups should look for leases with more open positions.</div>';
  return '<div class="sect hg"><h3>' + (T === 'seasonal' ? 'Season and groups' : 'Lease length and groups') + '</h3><div class="grid2 mt8">' +
    '<div class="hgcard has"><div class="hgh">' + ic('calendar', 20) + '<strong>Lease length</strong></div>' + len + '</div>' +
    '<div class="hgcard' + (c >= 2 ? ' has grp' : '') + '"><div class="hgh">' + ic('users', 20) + '<strong>Group leasing</strong></div>' + grp + '</div></div></div>';
}
function leaseSide(l) {
  const t = lengthText(l); if (!t) return '';
  const c = groupCap(l);
  return '<div class="small mt8">' + ic('calendar', 14) + ' <strong>' + esc(t) + '</strong>' + (c >= 2 ? ' · ' + ic('users', 14) + ' groups up to ' + c : '') + '</div>';
}

/* ---------- filters ---------- */
function leaseCounts() {
  const c = { len: { 2: 0, 3: 0, 5: 0 }, grp: { 3: 0, 4: 0, 6: 0, 8: 0 }, sp: { 1: 0, 2: 0, all: 0 }, ly: { 1: 0, 2: 0 } };
  allListings().forEach(function (l) {
    if (A.listingOpen(l) <= 0 || !termIs(l, A.S.f.term) || !leaseOf(l)) return;
    const x = l.lease; [2, 3, 5].forEach(function (n) { if (termOf(l) === 'annual' && (!hasMax(x) || x.max >= n)) c.len[n]++; });
    [3, 4, 6, 8].forEach(function (n) { if (groupCap(l) >= n) c.grp[n]++; });
    c.sp[spotKind(l)]++; if (lenOk(l, '1')) c.ly[1]++; if (lenOk(l, '2')) c.ly[2]++;
  });
  return c;
}
function leaseGroupFilters(f) {
  const C = leaseCounts();
  const opts = function (list, cur, counts) { return list.map(function (o) { return '<option value="' + o[0] + '"' + (cur === o[0] ? ' selected' : '') + '>' + o[1] + (o[0] ? ' (' + counts[o[0]] + ')' : '') + '</option>'; }).join(''); };
  return (f.term !== 'day' ? '<h4>Lease length</h4>' + [['1', 'Single year', C.ly[1]], ['2', '2+ years', C.ly[2]]].map(function (o) { return '<label class="check"><input type="checkbox" data-chg="f-len" data-k="' + o[0] + '"' + ((f.lenSel || []).indexOf(o[0]) >= 0 ? ' checked' : '') + '> <span class="grow">' + o[1] + '</span><span class="exo-n">' + o[2] + '</span></label>'; }).join('') : '') +
    '<h4>Hunter spots available</h4>' + [['1', '1', C.sp[1]], ['2', '2+', C.sp[2]], ['all', 'Whole property', C.sp.all]].map(function (o) { return '<label class="check"><input type="checkbox" data-chg="f-spots" data-k="' + o[0] + '"' + ((f.spots || []).indexOf(o[0]) >= 0 ? ' checked' : '') + '> <span class="grow">' + o[1] + '</span><span class="exo-n">' + o[2] + '</span></label>'; }).join('');
}
/* Lease length: Single year = a one-year (or one-season) term is offered; 2+ years = the ranch offers terms longer than one year. */
function lenOk(l, k) { const x = leaseOf(l); if (!x || termOf(l) === 'day') return false; if (termOf(l) === 'seasonal') return k === '1'; return k === '1' ? x.min <= 1 : (!hasMax(x) || x.max >= 2); }
A.CHG['f-len'] = function (t) { const f = A.S.f, a = (f.lenSel || []).slice(), k = t.dataset.k, i = a.indexOf(k); if (t.checked && i < 0) a.push(k); if (!t.checked && i >= 0) a.splice(i, 1); f.lenSel = a; A.render(false); };
A.CHG['f-spots'] = function (t) { const f = A.S.f, a = (f.spots || []).slice(), k = t.dataset.k, i = a.indexOf(k); if (t.checked && i < 0) a.push(k); if (!t.checked && i >= 0) a.splice(i, 1); f.spots = a; A.render(false); };
A.ACT['q-groups'] = function () { A.S.f.groupMin = A.S.f.groupMin >= 3 ? 0 : 3; A.render(false); };
A.ACT['q-entire'] = function () { const f = A.S.f; f.spots = (f.spots || []).length === 1 && f.spots[0] === 'all' ? [] : ['all']; A.render(false); };
A.ACT['q-group4'] = function () { A.S.f.groupMin = A.S.f.groupMin >= 4 ? 0 : 4; A.render(false); };
A.ACT['q-long'] = function () { A.S.f.lenSel = (A.S.f.lenSel || []).indexOf('2') >= 0 ? [] : ['2']; A.render(false); };
A.ACT['group-band'] = function () { const f = A.S.f; f.groupMin = Math.max(f.groupMin || 0, 4); A.render(false); const r = document.getElementById('results'); if (r) r.scrollIntoView({ behavior: 'smooth' }); };
function groupBand() {
  const f = A.S.f; if (f.term === 'day') return '';
  return '<div class="grpband"><div class="gb-ic">' + ic('users', 26) + '</div><div class="grow"><strong>Hunting with a group?</strong><div class="small">Lease a whole property, or hold several spots together, for one season or several years. See only the leases that can fit your crew.</div></div>' +
    '<button type="button" class="btn btn-primary btn-sm" data-act="group-band">' + ic('users', 16) + ' Show group leases</button>' + (f.groupMin ? '<button type="button" class="btn btn-sm" data-act="q-groups">Clear</button>' : '') + '</div>';
}

/* ---------- apply with a group ---------- */
const baseApplyModal = A.modals.apply;
A.modals.apply = function (d) {
  const l = findListing(d.id), r = baseApplyModal(d), x = leaseOf(l);
  if (!x) return r;
  const cap = groupCap(l), T = termOf(l), full = isFull(l);
  const max = Math.max(1, Math.min(cap, 12));
  let popts = ''; for (let i = 1; i <= max; i++) popts += '<option' + (d.group && i === (full ? Math.min(6, max) : max) ? ' selected' : '') + '>' + i + '</option>';
  let html = r.html.replace(/<select id="apParty">[\s\S]*?<\/select>/, '<select id="apParty" data-chg="ap-party">' + popts + '</select>');
  let lopts = '';
  if (T === 'annual') { for (let y = x.min; y <= maxYears(x); y++) lopts += '<option value="' + y + '"' + (d.group && y === maxYears(x) ? ' selected' : '') + '>' + yrs(y) + '</option>'; }
  else { lopts = '<option value="0">' + esc(lengthText(l)) + (l.sz ? ' · ' + esc(l.sz.dates) : '') + '</option>'; }
  const block = '<div class="grid2"><div class="field"><label class="f" for="apLen">' + (T === 'seasonal' ? 'Season' : 'Lease length you want') + '</label><select id="apLen">' + lopts + '</select></div>' +
    '<div class="field"><label class="f" for="apGroup">Group or club name (optional)</label><input id="apGroup" type="text" placeholder="Example: Creek Bottom Hunting Club" value="' + (d.group ? 'Brooks Family Hunting Group' : '') + '"></div></div>' +
    '<div class="note note-blue" id="apGroupNote">' + ic('users', 18) + '<span>' + (cap >= 2 ? 'Up to ' + cap + ' hunters can apply together here. The manager holds your positions while the group signs. Every hunter signs the agreement.' : 'This lease places one hunter at a time.') + '</span></div>';
  html = html.replace('<div class="field"><label class="f" for="apMsg">', block + '<div class="field"><label class="f" for="apMsg">');
  return { html: html };
};
A.ACT['apply-group'] = function (t) { A.openModal('apply', { id: t.dataset.id, group: true }); };

const baseSubmitApply = A.ACT['submit-apply'];
A.ACT['submit-apply'] = function (t) {
  const l = findListing(t.dataset.id), x = leaseOf(l);
  const party = parseInt(A.val('apParty'), 10) || 1, len = parseInt(A.val('apLen'), 10) || 0, grp = (A.val('apGroup') || '').trim();
  if (x && party > groupCap(l)) { A.toast('This lease can place a group of up to ' + groupCap(l) + '. Lower the party size or pick a bigger lease.'); return; }
  const n0 = A.S.apps.length;
  baseSubmitApply(t);
  if (l.own && A.S.apps.length > n0) {
    const a = A.S.apps[0]; a.group = grp; a.lengthYrs = termOf(l) === 'annual' ? len : 0; a.season = termOf(l) === 'seasonal' ? l.sz.name : '';
    if (party > 1) A.notify('manager', 'Applications and hunters', 'A group of ' + party + ' applied together', (grp || a.name) + ' wants ' + party + ' positions' + (a.lengthYrs ? ' for ' + yrs(a.lengthYrs) : '') + '. Review in Applications.', 'manager-applications');
  }
};

/* ---------- manager side ---------- */
function appTerms(a) {
  const bits = [];
  if (a.party > 1) bits.push('<span class="tag tag-group">' + ic('users', 14) + ' Group of ' + a.party + (a.group ? ' · ' + esc(a.group) : '') + '</span>');
  if (a.lengthYrs) bits.push('<span class="tag tag-len' + (a.lengthYrs >= 3 ? ' long' : '') + '">' + ic('calendar', 14) + ' Wants ' + yrs(a.lengthYrs) + '</span>');
  if (a.season) bits.push('<span class="tag tag-len">' + ic('calendar', 14) + ' ' + esc(a.season) + '</span>');
  return bits.length ? '<div class="tags2 mt8">' + bits.join('') + '</div>' : '';
}
A.CHG['lease-set'] = function (t) {
  const k = t.dataset.k, r = A.S.ranch; r.lease = r.lease || { min: 1, max: 3, group: 4 };
  if (k === 'max' && t.value === '') r.lease.max = null; else r.lease[k] = parseInt(t.value, 10) || 1;
  if (hasMax(r.lease) && r.lease.max < r.lease.min) { if (k === 'min') r.lease.max = r.lease.min; else r.lease.min = r.lease.max; }
  A.render(false);
};
const SEASON_NAMES = ['Archery season', 'General deer season', 'Late general season', 'Spring turkey season', 'Dove and quail season', 'Full fall season'];
A.CHG['season-set'] = function (t) { const r = A.S.ranch; r.sz = r.sz || { name: SEASON_NAMES[1], dates: '' }; r.sz[t.dataset.k] = t.value; };
function leaseDraftFields() {
  const x = A.S.ranch.lease || { min: 1, max: 3, group: 4 };
  if (A.S.ranch.term === 'seasonal') {
    const z = A.S.ranch.sz || { name: SEASON_NAMES[1], dates: '' };
    return '<div class="grid2"><div class="field"><label class="f" for="g-sname">Season</label><select id="g-sname" data-chg="season-set" data-k="name">' + SEASON_NAMES.map(function (n) { return '<option' + (n === z.name ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label class="f" for="g-sdates">Season dates</label><input id="g-sdates" type="text" value="' + esc(z.dates) + '" placeholder="Oct 2, 2027 to Jan 16, 2028" data-inp="season-set" data-k="dates"></div></div>';
  }
  const sel = function (k, lo, hi, cur, suffix) { let o = ''; for (let i = lo; i <= hi; i++) o += '<option value="' + i + '"' + (i === cur ? ' selected' : '') + '>' + i + suffix(i) + '</option>'; return o; };
  return '<div class="grid2"><div class="field"><label class="f" for="g-lmin">Shortest lease (years), required</label><select id="g-lmin" data-chg="lease-set" data-k="min">' + sel('min', 1, 10, x.min, function (i) { return i === 1 ? ' year' : ' years'; }) + '</select></div>' +
    '<div class="field"><label class="f" for="g-lmax">Longest lease (years), optional</label><select id="g-lmax" data-chg="lease-set" data-k="max"><option value=""' + (hasMax(x) ? '' : ' selected') + '>No maximum</option>' + sel('max', 1, 10, x.max, function (i) { return i === 1 ? ' year' : ' years'; }) + '</select></div></div>';
}

/* ---------- sample data ---------- */
(function () {
  const L = {
    1: { min: 1, max: 3, group: 4, note: 'Multi-year memberships keep the same rate for the full term.' },
    2: { min: 1, max: 5, group: 2 },
    3: { min: 1, max: 1, group: 3, note: 'One-year memberships. Groups of up to three can share one application.' },
    4: { min: 3, max: 10, group: 12, note: 'Built for a hunting club or family group. The lessee manages their own roster and guests.' },
    5: { min: 1, max: 2, group: 5, note: 'A good fit for a crew of friends. Up to five can join together.' },
    6: { min: 1, max: 3, group: 2 },
    7: { min: 2, max: 5, group: 3, note: 'Two-year minimum. Long-term hunters get first choice of stands each season.' },
    8: { min: 1, max: 1, group: 6, note: 'Large property with room for a big group. Six spots can be held together.' },
    9: { group: 3 }, 10: { group: 2 }, 16: { group: 4 }, 17: { group: 2 }, 18: { group: 3 }
  };
  const baseSeed = SEED;
  SEED = function () {
    const s = baseSeed();
    (s.listings || []).forEach(function (l) { if (L[l.id]) l.lease = L[l.id]; });
    s.ranch.lease = { min: 1, max: 3, group: 6, note: 'Hunters and groups welcome. Larger groups can be placed together when more positions open.' };
    s.f.leaseMin = 0; s.f.lenSel = []; s.f.groupMin = 0; s.f.spots = [];
    (s.apps || []).forEach(function (a) { if (a.id === 'a1') a.lengthYrs = 3; });
    s.apps.push({ id: 'a9', name: 'Mike Rutledge', party: 4, group: 'Rutledge Family Hunting Club', lengthYrs: 3, email: 'mike.rutledge@example.com', when: '1 day ago', via: 'Marketplace',
      note: 'Four of us have hunted together for eight years and want a three-year lease we can all be on. Everyone is hunter ed certified.', ref: '', status: 'pending' });
    return s;
  };
})();

/* A group needs all of its positions at once. */
const baseApprove = A.ACT.approve;
A.ACT.approve = function (t) {
  const S = A.S, a = S.apps.filter(function (x) { return x.id === t.dataset.id; })[0];
  if (a && a.party > 1 && S.ranch.open < a.party) { A.toast('This group needs ' + a.party + ' positions and you have ' + S.ranch.open + ' open. Open more positions on the Listings page first.'); return; }
  const n = a ? a.party : 1, before = S.ranch.open;
  baseApprove(t);
  if (a && a.status === 'approved' && n > 1) { S.ranch.open = Math.max(0, before - n); A.render(false); A.toast('Group of ' + n + ' approved. ' + n + ' positions filled and the agreement went to the group lead. ' + S.ranch.open + ' left.'); }
};
