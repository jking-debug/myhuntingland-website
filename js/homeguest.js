/* Home on the property and guest policy: data, tags and helpers used on cards, detail pages and filters. */
const GUEST_POLICIES = [
  { id: 'no', label: 'No guests', short: 'No guests', desc: 'Only hunters on the lease hunt or visit. No guests of any kind.' },
  { id: 'family', label: 'Family only', short: 'Family only', desc: 'Spouse, children and immediate family may come along. Friends and other guests are not allowed.' },
  { id: 'yes', label: 'Guests welcome', short: 'Guests welcome', desc: 'Family and friends are welcome, within the limits below.' }
];
function guestPolicy(l) { const id = (l.guests || {}).policy || 'no'; return GUEST_POLICIES.filter(function (p) { return p.id === id; })[0]; }
function guestsAllowed(l) { return guestPolicy(l).id !== 'no'; }
function guestOf(l) { const g = l.guests || {}; return { policy: g.policy || 'no', present: !!g.present, hunt: !!g.hunt, fee: g.fee || 0, max: g.max || 0, note: g.note || '' }; }
/* Short detail shown inside the tag, for example "Family only · hunter present". */
function guestBit(l) {
  const g = guestOf(l); if (g.policy === 'no') return '';
  return g.fee > 0 ? money(g.fee) + '/guest' : g.present ? 'hunter present' : 'no fee';
}
function homeTag(l) {
  const h = l.home; if (!h) return '';
  return '<span class="tag tag-home" title="' + esc(h.kind + ' on the property' + (h.sleeps ? ', sleeps ' + h.sleeps : '')) + '">' + ic('home', 14) + ' ' + esc(h.kind) + (h.sleeps ? ' · sleeps ' + h.sleeps : '') + '</span>';
}
function guestTag(l) {
  const p = guestPolicy(l), g = guestOf(l), bit = guestBit(l);
  const tip = p.desc + (g.policy !== 'no' ? ' ' + (g.present ? 'A hunter must be on the property.' : 'The hunter does not need to be there.') + ' ' + (g.hunt ? 'Guests may hunt.' : 'Guests do not hunt.') + (g.fee ? ' ' + money(g.fee) + ' per guest per day.' : '') : '');
  return '<span class="tag tag-guest g-' + p.id + '" title="' + esc(tip) + '">' + ic('users', 14) + ' ' + esc(p.short) + '</span>'; /* no guest price on the card; it is inside the listing */
}
function tagsHtml(l) { return '<div class="tags2">' + homeTag(l) + (l.home ? '' : '<span class="tag tag-nohome">No home on site</span>') + guestTag(l) + '</div>'; }
function homeGuestSection(l) {
  const h = l.home, g = guestOf(l), p = guestPolicy(l), rv = (l.amen || []).indexOf('RV hookups') >= 0, on = g.policy !== 'no';
  const rows = on ? '<div class="gl"><div><span>Who</span><strong>' + (g.policy === 'family' ? 'Family only' : 'Family and friends') + '</strong></div>' +
    '<div><span>Hunter present?</span><strong>' + (g.present ? 'Required' : 'Not required') + '</strong></div>' +
    '<div><span>Guests may hunt?</span><strong>' + (g.hunt ? 'Yes' : 'No, non-hunting only') + '</strong></div>' +
    '<div><span>Cost</span><strong>' + (g.fee ? money(g.fee) + ' per guest per day' : 'No guest fee') + '</strong></div>' +
    (g.max ? '<div><span>At one time</span><strong>Up to ' + g.max + ' guest' + (g.max > 1 ? 's' : '') + '</strong></div>' : '') + '</div>' : '';
  return '<div class="sect hg"><h3>Home and guests</h3><div class="grid2 mt8">' +
    '<div class="hgcard' + (h ? ' has' : '') + '"><div class="hgh">' + ic('home', 20) + '<strong>Home on the property</strong></div>' +
    (h ? '<div class="hgv">' + esc(h.kind) + '</div><div class="small">Sleeps ' + h.sleeps + (h.baths ? ' · ' + h.baths + ' bath' + (h.baths > 1 ? 's' : '') : '') + '</div>' + (h.note ? '<p class="small muted mb0 mt8">' + esc(h.note) + '</p>' : '')
      : '<div class="hgv">No home or lodge</div><p class="small muted mb0 mt8">There is no house on this property.' + (rv ? ' RV hookups are available.' : '') + '</p>') + '</div>' +
    '<div class="hgcard g-' + p.id + '"><div class="hgh">' + ic('users', 20) + '<strong>Guest policy</strong></div><div class="hgv">' + esc(p.label) + '</div><div class="small">' + esc(p.desc) + '</div>' + rows +
    (g.note ? '<p class="small muted mb0 mt8">' + esc(g.note) + '</p>' : '') + (on && g.fee ? '<p class="xs muted mb0 mt8">Guests also sign a waiver before they arrive.</p>' : '') + '</div></div></div>';
}
function homeCounts() {
  const c = { home: 0, family: 0, yes: 0, hunt: 0, alone: 0, free: 0, pNo: 0, pFam: 0, pYes: 0 };
  allListings().forEach(function (l) {
    if (A.listingOpen(l) <= 0 || !termIs(l, A.S.f.term)) return;
    const g = guestOf(l); if (l.home) c.home++; if (g.policy === 'no') c.pNo++; else if (g.policy === 'family') c.pFam++; else c.pYes++;
    if (g.policy !== 'no') { c.family++; if (g.hunt) c.hunt++; if (!g.present) c.alone++; if (!g.fee) c.free++; }
    if (g.policy === 'yes') c.yes++;
  });
  return c;
}
function homeGuestFilters(f) {
  const C = homeCounts(), ck = function (k, label, n) { return '<label class="check"><input type="checkbox" data-chg="f-gflag" data-k="' + k + '"' + (f[k] ? ' checked' : '') + '> <span class="grow">' + label + '</span><span class="exo-n">' + n + '</span></label>'; };
  return    '<h4>Guests</h4>' + [['family', 'Yes - Family Only', C.pFam], ['yes', 'Yes - Friends &amp; Family', C.pYes]].map(function (o) { return '<label class="check"><input type="checkbox" data-chg="f-gpol" data-k="' + o[0] + '"' + ((f.guestPol || []).indexOf(o[0]) >= 0 ? ' checked' : '') + '> <span class="grow">' + o[1] + '</span><span class="exo-n">' + o[2] + '</span></label>'; }).join('') +
    '';
}
A.CHG['f-home'] = function (t) { A.S.f.home = t.checked; A.render(false); };
A.ACT['q-home'] = function () { A.S.f.home = !A.S.f.home; A.render(false); };
A.CHG['f-gpol'] = function (t) { const f = A.S.f, a = (f.guestPol || []).slice(), k = t.dataset.k, i = a.indexOf(k); if (t.checked && i < 0) a.push(k); if (!t.checked && i >= 0) a.splice(i, 1); f.guestPol = a; A.render(false); };
/* Quick chips: Can bring family = family or friends allowed; Can bring guests = friends and family. */
function guestChip(f, k) { const a = f.guestPol || []; return k === 'family' ? (a.length === 2 && a.indexOf('family') >= 0 && a.indexOf('yes') >= 0) : (a.length === 1 && a[0] === 'yes'); }
A.CHG['f-gflag'] = function (t) { A.S.f[t.dataset.k] = t.checked; A.render(false); };
A.ACT['q-guests'] = function () { const f = A.S.f; f.guestPol = guestChip(f, 'family') ? [] : ['family', 'yes']; A.render(false); };
A.ACT['q-guests2'] = function () { const f = A.S.f; f.guestPol = guestChip(f, 'yes') ? [] : ['yes']; A.render(false); };

(function () {
  const H = {
    1: { kind: 'Lodge', sleeps: 8, baths: 2, note: 'Shared lodge with bunks, a full kitchen and a covered porch.' },
    2: { kind: 'Lodge', sleeps: 6, baths: 2, note: 'Shared lodge. Bring your own bedding.' },
    4: { kind: 'Property house', sleeps: 12, baths: 3, note: 'The full property house goes with the lease.' },
    6: { kind: 'Lodge', sleeps: 6, baths: 1, note: 'Small lodge with a kitchenette.' },
    7: { kind: 'Lodge', sleeps: 10, baths: 3, note: 'Large lodge with a game room and cleaning station.' },
    9: { kind: 'Lodge', sleeps: 6, baths: 2, note: 'Shared lodge for the season.' },
    10: { kind: 'Cabin', sleeps: 4, baths: 1, note: 'Private cabin for the season.' },
    17: { kind: 'Lodge', sleeps: 8, baths: 2, note: 'Lodge with a kitchen and two bunk rooms.' },
    13: { kind: 'Lodge', sleeps: 6, baths: 2, note: 'Lodge for meals and rest. Overnight stays by request.' },
    15: { kind: 'Cabin', sleeps: 4, baths: 1, note: 'Cabin for rest breaks and lunch. Overnight stays by request.' },
    200: { kind: 'Lodge', sleeps: 10, baths: 3, note: 'Breakfast tacos are served at the lodge before the hunt.' }
  };
  const Y = function (o) { o.policy = 'yes'; return o; }, F = function (o) { o.policy = 'family'; return o; };
  const G = {
    1: Y({ present: false, hunt: true, fee: 40, max: 2, note: 'Guests need a pass and a signed waiver. The hunter does not need to be on the property.' }),
    2: Y({ present: true, hunt: false, fee: 0, max: 2, note: 'Guests ride along with a hunter and do not hunt.' }), 3: { policy: 'no' },
    4: Y({ present: false, hunt: true, fee: 0, max: 6, note: 'The lessee can host family and friends.' }),
    5: Y({ present: false, hunt: true, fee: 35, max: 2 }), 6: F({ present: true, hunt: false, fee: 0, max: 1 }), 7: Y({ present: false, hunt: true, fee: 50, max: 3 }), 8: { policy: 'no' },
    9: F({ present: true, hunt: false, fee: 0, max: 2 }), 10: { policy: 'no' }, 16: Y({ present: false, hunt: true, fee: 30, max: 1 }), 17: F({ present: true, hunt: true, fee: 0, max: 2, note: 'Family can hunt when you are with them.' }), 18: Y({ present: true, hunt: true, fee: 0, max: 3 }),
    11: F({ present: true, hunt: false, fee: 0, max: 1, note: 'One non-hunting family hunter per hunter may ride along.' }), 12: F({ present: false, hunt: false, fee: 0, max: 4, note: 'Non-hunting family are welcome.' }),
    13: Y({ present: false, hunt: true, fee: 60, max: 2, note: 'Guest hunters pay the day rate on a pass.' }), 14: { policy: 'no' }, 15: F({ present: true, hunt: false, fee: 0, max: 2 }),
    200: F({ present: true, hunt: false, fee: 0, max: 2, note: 'Non-hunting family may ride along with a hunter.' })
  };
  const baseSeed = SEED;
  SEED = function () {
    const s = baseSeed();
    const put = function (l) { if (H[l.id]) l.home = H[l.id]; l.guests = G[l.id] || { policy: 'no' }; };
    (s.listings || []).forEach(put); (s.dayOffers || []).forEach(put);
    s.ranch.home = { kind: 'Lodge', sleeps: 10, baths: 3, note: 'Shared lodge with bunks, kitchen and a skinning shed next door.' };
    s.ranch.guests = Y({ present: false, hunt: true, fee: 25, max: 2, note: 'Hunters request passes in the portal. Guests sign a waiver before they arrive.' });
    s.f.home = false; s.f.homeMin = 0; s.f.guestPol = []; s.f.gHunt = false; s.f.gAlone = false; s.f.gFree = false;
    s.fd.home = false; s.fd.guests = false;
    return s;
  };
})();

/* Guest policy editor used by the listing draft and the day hunt editor. */
function guestEditor(g, tgt) {
  g = g || { policy: 'no' }; const on = g.policy && g.policy !== 'no', at = ' data-chg="guest-set" data-t="' + tgt + '"';
  const sel = '<div class="field"><label class="f" for="ge-' + tgt + '">Who can hunters bring?</label><select id="ge-' + tgt + '"' + at + ' data-k="policy">' + GUEST_POLICIES.map(function (p) { return '<option value="' + p.id + '"' + (g.policy === p.id ? ' selected' : '') + '>' + p.label + '</option>'; }).join('') + '</select><div class="xs muted mt8">No guests, family only (spouse, kids, immediate family), or family and friends.</div></div>';
  if (!on || tgt === 'ranch') return sel; /* the ranch listing keeps just the policy; day hunts keep the full editor */
  return sel + '<div class="grid2"><label class="check"><input type="checkbox"' + at + ' data-k="present"' + (g.present ? ' checked' : '') + '> Hunter must be on the property</label><label class="check"><input type="checkbox"' + at + ' data-k="hunt"' + (g.hunt ? ' checked' : '') + '> Guests may hunt</label></div>' +
    '<div class="grid2"><div class="field"><label class="f" for="ge-fee-' + tgt + '">Guest fee per day ($, 0 for none)</label><input id="ge-fee-' + tgt + '" type="number" min="0" value="' + (g.fee || 0) + '"' + at + ' data-k="fee" data-num="1"></div>' +
    '<div class="field"><label class="f" for="ge-max-' + tgt + '">Most guests at one time</label><input id="ge-max-' + tgt + '" type="number" min="1" max="20" value="' + (g.max || 2) + '"' + at + ' data-k="max" data-num="1"></div></div>';
}
A.CHG['guest-set'] = function (t) {
  const m = A.S.modal, tgt = t.dataset.t, o = tgt === 'ranch' ? A.S.ranch : (A.S.dayOffers || []).filter(function (x) { return String(x.id) === tgt; })[0]; if (!o) return;
  const g = o.guests = o.guests || { policy: 'no' }, k = t.dataset.k;
  g[k] = t.type === 'checkbox' ? t.checked : t.dataset.num ? Math.max(0, parseInt(t.value, 10) || 0) : t.value;
  if (k === 'policy' && g.policy !== 'no') { if (g.max == null) g.max = 2; if (g.fee == null) g.fee = 0; }
  const mod = document.querySelector('.modal'), y = mod ? mod.scrollTop : 0;
  if (m) A.afterRender = function () { const n = document.querySelector('.modal'); if (n) n.scrollTop = y; };
  A.render(false);
};
