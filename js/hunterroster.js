/* Hunter roster: the manager keeps a list of each hunter's family (spouse, kids, relatives) and common guests.
   Who can be listed depends on the lease's guest policy: No guests, Family only, or Guests welcome (with a limit per hunter).
   The schedule (visits and stands) stays on the second tab. Waiver wording is a draft until an attorney reviews it. */
(function () {
  const REL = [['spouse', 'Spouse or partner', 'family'], ['child', 'Child', 'family'], ['parent', 'Parent', 'family'], ['sibling', 'Brother or sister', 'family'], ['relative', 'Other family', 'family'], ['friend', 'Friend or guest', 'guest']];
  const relOf = function (id) { return REL.filter(function (r) { return r[0] === id; })[0] || REL[5]; };
  const isFam = function (p) { return relOf(p.rel)[2] === 'family'; };
  const polId = function () { return (A.S.ranch && A.S.ranch.guests && A.S.ranch.guests.policy) || 'no'; };
  const gOf = function () { return Object.assign({ policy: 'no', present: false, hunt: false, fee: 0, max: 0, note: '' }, (A.S.ranch && A.S.ranch.guests) || {}); };
  const allowedRel = function (relId) { const pid = polId(), fam = relOf(relId)[2] === 'family'; return pid === 'yes' || (pid === 'family' && fam); };
  const people = function () { return (A.S.people || []).filter(function (p) { return memById(p.hid); }); };
  const hname = function (id) { return typeof memName === 'function' ? memName(id) : 'Hunter'; };
  const guestCount = function (hid, skipId) { return people().filter(function (p) { return p.hid === hid && !isFam(p) && p.id !== skipId; }).length; };
  const FILT = [['all', 'Everyone'], ['family', 'Family'], ['kids', 'Kids under 18'], ['regular', 'Regular guests'], ['waiver', 'Needs waiver']];
  const st = function () { const s = A.S; if (!s.rsf) s.rsf = { f: 'all', hid: '' }; return s.rsf; };
  const first = function (n) { return String(n || '').trim().split(/\s+/)[0] || 'them'; };

  /* ---- sample people for the sample property ---- */
  const _seed = SEED;
  SEED = function () {
    const s = _seed.apply(this, arguments);
    s.people = [
      { id: 'pp1', hid: 'm1', name: 'Jenna Rivera', rel: 'spouse', age: 38, hunts: false, regular: false, w: 'signed', note: 'Rides along and helps in camp.', visits: 4 },
      { id: 'pp2', hid: 'm1', name: 'Mason Rivera', rel: 'child', age: 12, hunts: true, regular: false, w: 'signed', note: 'Youth hunter, always with Alex.', visits: 3 },
      { id: 'pp3', hid: 'm1', name: 'Lily Rivera', rel: 'child', age: 8, hunts: false, regular: false, w: 'needed', note: '', visits: 1 },
      { id: 'pp4', hid: 'm2', name: 'Eli Delgado', rel: 'child', age: 15, hunts: true, regular: false, w: 'signed', note: 'Hunter education card on file.', visits: 5 },
      { id: 'pp5', hid: 'm3', name: 'Ray Pruitt', rel: 'friend', age: 52, hunts: true, regular: true, w: 'signed', note: 'Hunts with Tom most weekends.', visits: 9 },
      { id: 'pp6', hid: 'm3', name: 'Dale Whitmore', rel: 'friend', age: 47, hunts: true, regular: true, w: 'sent', note: '', visits: 3 },
      { id: 'pp7', hid: 'm6', name: 'Arjun Nair', rel: 'sibling', age: 29, hunts: false, regular: false, w: 'signed', note: '', visits: 2 },
      { id: 'pp8', hid: 'm7', name: 'Kyle Calloway', rel: 'child', age: 17, hunts: true, regular: false, w: 'signed', note: 'Hunter education card on file.', visits: 6 }
    ];
    if (s.ranch && !s.ranch.guests) s.ranch.guests = { policy: 'yes', present: true, hunt: true, fee: 50, max: 2, note: 'Guests hunt with their host and sign the waiver.' };
    return s;
  };

  /* ---- the Roster page: two tabs ---- */
  const _roster = A.views.manager.roster;
  A.views.manager.roster = function () {
    const tab = A.S.rosterTab || 'people';
    const tabs = '<div class="tabs mb16" role="group" aria-label="Roster views" style="margin-bottom:16px"><button type="button" data-act="rs-tab" data-id="people" aria-pressed="' + (tab === 'people') + '">Hunters and guests</button><button type="button" data-act="rs-tab" data-id="schedule" aria-pressed="' + (tab === 'schedule') + '">Schedule</button></div>';
    if (tab === 'schedule') { const h = _roster.apply(this, arguments), i = h.indexOf('<div class="grid2"'); return i < 0 ? tabs + h : h.slice(0, i) + tabs + h.slice(i); }
    return peopleView(tabs);
  };
  A.ACT['rs-tab'] = function (t) { A.S.rosterTab = t.dataset.id; A.render(false); };

  function polBox() {
    const g = gOf(), pid = g.policy;
    const chip = function (id, label) { return '<button type="button" data-act="rs-pol" data-id="' + id + '" aria-pressed="' + (pid === id) + '">' + label + '</button>'; };
    const desc = GUEST_POLICIES.filter(function (p) { return p.id === pid; })[0].desc;
    let more = '';
    if (pid !== 'no') more = '<div class="row row-wrap mt8 small muted"><span>' + (g.present ? 'A hunter must be on the property.' : 'The hunter does not need to be there.') + '</span><span>' + (g.hunt ? 'Guests may hunt.' : 'Guests do not hunt.') + '</span><span>' + (g.fee ? money(g.fee) + ' per guest per day.' : 'No guest fee.') + '</span></div>';
    if (pid === 'yes') more += '<div class="row row-wrap mt8" style="align-items:center"><label class="f" for="rs-max" style="margin:0">Friends and guests allowed per hunter</label><select id="rs-max" data-chg="rs-max" style="width:auto;min-height:36px">' + [0, 1, 2, 3, 4, 5, 6].map(function (n) { return '<option value="' + n + '"' + ((g.max || 0) === n ? ' selected' : '') + '>' + (n === 0 ? 'No limit' : n) + '</option>'; }).join('') + '</select></div>';
    return '<div class="card"><h3>Guest policy for this lease</h3><p class="muted small">Your roster follows this policy. It is also what hunters see on your listing.</p><div class="tabs mt8" role="group" aria-label="Guest policy">' + chip('no', 'No guests') + chip('family', 'Family only') + chip('yes', 'Guests welcome') + '</div><p class="small mt8">' + esc(desc) + '</p>' + more + '</div>';
  }
  A.ACT['rs-pol'] = function (t) {
    const id = t.dataset.id, g = gOf(), def = { no: { policy: 'no', present: false, hunt: false, fee: 0, max: 0 }, family: { policy: 'family', present: true, hunt: false, fee: 0, max: 2 }, yes: { policy: 'yes', present: true, hunt: true, fee: g.fee || 0, max: g.max || 2 } };
    A.S.ranch.guests = Object.assign({}, g, def[id]);
    A.log('Guest policy changed to ' + GUEST_POLICIES.filter(function (p) { return p.id === id; })[0].label);
    A.render(false); A.toast('Guest policy: ' + GUEST_POLICIES.filter(function (p) { return p.id === id; })[0].label + '. The roster and your listing follow it.');
  };
  A.CHG['rs-max'] = function (t) { A.S.ranch.guests = Object.assign({}, gOf(), { max: parseInt(t.value, 10) || 0 }); A.render(false); };

  function wBadge(p) {
    const minor = p.age != null && p.age < 18;
    if (p.w === 'signed') return '<span class="badge b-ok">' + ic('check', 13) + (minor ? ' Guardian signed' : ' Waiver signed') + '</span>';
    if (p.w === 'sent') return '<span class="badge b-info">Waiver sent</span>';
    return '<span class="badge b-warn">' + (minor ? 'Needs guardian waiver' : 'Needs waiver') + '</span>';
  }
  function personRow(p) {
    const rl = relOf(p.rel), minor = p.age != null && p.age < 18, ok = allowedRel(p.rel);
    const acts = (p.w === 'needed' ? '<button type="button" class="btn btn-sm" data-act="rs-wsend" data-id="' + p.id + '">Send waiver</button>' : p.w === 'sent' ? '<button type="button" class="btn btn-sm" data-act="rs-wsign" data-id="' + p.id + '">Mark signed</button>' : '') +
      '<button type="button" class="btn btn-sm btn-ghost" data-act="rs-edit" data-id="' + p.id + '">Edit</button><button type="button" class="btn btn-sm btn-ghost" data-act="rs-del" data-id="' + p.id + '" aria-label="Remove ' + esc(p.name) + '">Remove</button>';
    return '<li class="rs-p"><div class="grow"><strong>' + esc(p.name) + '</strong> <span class="small muted">' + esc(rl[1]) + (p.age != null ? ', age ' + p.age : '') + '</span>' +
      '<div class="row row-wrap mt8" style="gap:6px">' + (minor ? '<span class="badge b-mute">Under 18</span>' : '') + (p.regular ? '<span class="badge b-info">Regular guest' + (p.visits ? ' · ' + p.visits + ' visits' : '') + '</span>' : '') + (p.hunts ? '<span class="badge b-mute">Hunts</span>' : '<span class="badge b-mute">Does not hunt</span>') + wBadge(p) + (!ok ? '<span class="badge b-bad">Not allowed under this policy</span>' : '') + '</div>' +
      (p.note ? '<div class="small muted mt8">' + esc(p.note) + '</div>' : '') + '</div><div class="row row-wrap" style="gap:6px;justify-content:flex-end">' + acts + '</div></li>';
  }

  function peopleView(tabs) {
    const S = A.S, g = gOf(), pid = g.policy, f = st(), all = people();
    const ppl = all.filter(function (p) {
      if (f.hid && p.hid !== f.hid) return false;
      return f.f === 'all' ? true : f.f === 'family' ? isFam(p) : f.f === 'kids' ? (p.age != null && p.age < 18) : f.f === 'regular' ? !!p.regular : p.w !== 'signed';
    });
    const kids = all.filter(function (p) { return p.age != null && p.age < 18; }).length, reg = all.filter(function (p) { return p.regular; }).length, need = all.filter(function (p) { return p.w !== 'signed'; }).length;
    const head = pagehead('Roster', 'Your hunters and the family and guests they bring.', '<button type="button" class="btn btn-primary" data-act="rs-add"' + (pid === 'no' ? ' disabled aria-disabled="true"' : '') + '>' + ic('plus', 16) + ' Add a person</button>') + tabs + polBox();
    if (pid === 'no') {
      return head + '<div class="note note-blue mt16">' + ic('info', 18) + '<span><strong>This lease does not allow guests.</strong> Only the hunters on the lease hunt or visit, so there is no family or guest list to keep. Choose Family only or Guests welcome above to start one.</span></div>' +
        '<div class="card mt16"><h3>Hunters on the lease (' + S.members.length + ')</h3><div class="tblwrap mt8"><table class="tbl"><thead><tr><th>Hunter</th><th>Since</th><th>Dues</th></tr></thead><tbody>' + S.members.map(function (m) { return '<tr><td><strong>' + esc(m.name) + '</strong></td><td>' + (m.since || '') + '</td><td>' + (m.status === 'paid' ? '<span class="badge b-ok">Paid</span>' : '<span class="badge b-warn">Due</span>') + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
    }
    const kpi = function (k, v, s) { return '<div class="kpi"><div class="k">' + k + '</div><div class="v">' + v + '</div><div class="s">' + s + '</div></div>'; };
    const kp = '<div class="kpis mt16">' + kpi('Hunters', S.members.length, 'on the lease') + kpi('Family listed', all.filter(isFam).length, kids + ' under 18') + kpi('Regular guests', reg, pid === 'yes' ? (g.max ? 'up to ' + g.max + ' per hunter' : 'no limit') : 'not allowed on this lease') + kpi('Waivers needed', need, need ? 'send or mark signed' : 'all signed') + '</div>';
    const chips = '<div class="row row-wrap mt16" style="align-items:center;gap:8px"><div class="tabs" role="group" aria-label="Filter the roster">' + FILT.filter(function (x) { return pid === 'yes' || x[0] !== 'regular'; }).map(function (x) { return '<button type="button" data-act="rs-filter" data-id="' + x[0] + '" aria-pressed="' + (f.f === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<label class="sr" for="rs-h">Show one hunter</label><select id="rs-h" data-chg="rs-hunter" style="width:auto;min-height:36px"><option value="">All hunters</option>' + S.members.map(function (m) { return '<option value="' + m.id + '"' + (f.hid === m.id ? ' selected' : '') + '>' + esc(m.name) + '</option>'; }).join('') + '</select></div>';
    const withPpl = S.members.filter(function (m) { return ppl.some(function (p) { return p.hid === m.id; }); });
    const groups = withPpl.map(function (m) {
      const mine = ppl.filter(function (p) { return p.hid === m.id; }), gc = guestCount(m.id);
      return '<div class="card mt16"><div class="row between row-wrap"><div><h3>' + esc(m.name) + '</h3><div class="small muted">' + mine.length + (mine.length === 1 ? ' person' : ' people') + ' listed' + (pid === 'yes' && g.max ? ' · ' + gc + ' of ' + g.max + ' guest spots used' : '') + '</div></div><button type="button" class="btn btn-sm" data-act="rs-add" data-id="' + m.id + '">' + ic('plus', 14) + ' Add for ' + esc(first(m.name)) + '</button></div><ul class="feed mt8" style="list-style:none;padding:0">' + mine.map(personRow).join('') + '</ul></div>';
    }).join('');
    const none = S.members.filter(function (m) { return !all.some(function (p) { return p.hid === m.id; }); });
    const empty = f.f === 'all' && !f.hid ? (none.length ? '<div class="card mt16"><h3>No family or guests listed yet</h3><p class="muted small">Add anyone these hunters bring, so you know who is on the property.</p><div class="chips mt8">' + none.map(function (m) { return '<button type="button" class="chip" data-act="rs-add" data-id="' + m.id + '">' + ic('plus', 12) + ' ' + esc(m.name) + '</button>'; }).join('') + '</div></div>' : '') : '';
    return head + kp + chips + (groups || '<div class="card mt16"><p class="muted">No one matches this filter.</p></div>') + empty +
      '<div class="note note-blue mt16">' + ic('info', 18) + '<span>Every adult signs the waiver, and a hunter signs for their kids. Youth hunting rules vary, so check them for your property. Waiver wording is a draft until an attorney reviews it.</span></div>';
  }
  A.ACT['rs-filter'] = function (t) { st().f = t.dataset.id; A.render(false); };
  A.CHG['rs-hunter'] = function (t) { st().hid = t.value; A.render(false); };

  /* ---- add or edit a person ---- */
  A.modals.rsperson = function (d) {
    const S = A.S, p = (d && d.id && (S.people || []).filter(function (x) { return x.id === d.id; })[0]) || null, pid = polId(), g = gOf();
    const hid = p ? p.hid : (d && d.hid) || (S.members[0] || {}).id;
    const rels = REL.filter(function (r) { return allowedRel(r[0]) || (p && p.rel === r[0]); });
    const cb = function (id, label, on) { return '<label class="check"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + '> ' + label + '</label>'; };
    return { wide: true, html: '<h3 id="mtitle">' + (p ? 'Edit ' + esc(p.name) : 'Add a person') + '</h3><p class="muted small">' + (pid === 'family' ? 'This lease is Family only, so you can add spouse, kids and relatives.' : 'This lease welcomes family and guests' + (g.max ? ', up to ' + g.max + ' friends or guests per hunter' : '') + '.') + '</p>' +
      '<div class="grid2"><div class="field"><label class="f" for="rp-name">Name</label><input id="rp-name" type="text" autocomplete="off" value="' + esc(p ? p.name : '') + '"></div>' +
      '<div class="field"><label class="f" for="rp-hid">Whose family or guest</label><select id="rp-hid">' + S.members.map(function (m) { return '<option value="' + m.id + '"' + (m.id === hid ? ' selected' : '') + '>' + esc(m.name) + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="grid2"><div class="field"><label class="f" for="rp-rel">Relationship</label><select id="rp-rel">' + rels.map(function (r) { return '<option value="' + r[0] + '"' + (p && p.rel === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label class="f" for="rp-age">Age (needed for kids)</label><input id="rp-age" type="number" min="0" max="110" value="' + (p && p.age != null ? p.age : '') + '"></div></div>' +
      '<div class="field"><label class="f" for="rp-note">Note (optional)</label><input id="rp-note" type="text" autocomplete="off" value="' + esc(p ? p.note || '' : '') + '" placeholder="Hunter education card on file, hunts with Alex"></div>' +
      (g.hunt || (p && p.hunts) ? cb('rp-hunts', 'Hunts on the property', p ? p.hunts : false) : '<p class="small muted">Guests on this lease do not hunt. Youth hunters are listed as hunting only if the hunter signs for them in the waiver.</p>' + cb('rp-hunts', 'Youth hunter (hunts with the hunter)', p ? p.hunts : false)) +
      (pid === 'yes' ? cb('rp-reg', 'Regular guest (comes often)', p ? p.regular : false) : '') +
      (p ? '' : cb('rp-send', 'Send the waiver now (a hunter signs for kids)', true)) +
      '<div class="small" id="rp-err" role="alert" style="color:var(--bad,#b42318);min-height:18px"></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-act="rs-save" data-id="' + (p ? p.id : '') + '">' + (p ? 'Save' : 'Add to roster') + '</button></div>' };
  };
  A.ACT['rs-add'] = function (t) { if (polId() === 'no') { A.toast('This lease does not allow guests. Change the guest policy first.'); return; } A.openModal('rsperson', { hid: t && t.dataset ? t.dataset.id : '' }); };
  A.ACT['rs-edit'] = function (t) { A.openModal('rsperson', { id: t.dataset.id }); };
  A.ACT['rs-save'] = function (t) {
    const S = A.S, id = t.dataset.id, err = document.getElementById('rp-err'), bad = function (x) { if (err) err.textContent = x; };
    const name = A.val('rp-name'), hid = A.val('rp-hid'), rel = A.val('rp-rel'), ageRaw = A.val('rp-age'), note = A.val('rp-note');
    const age = ageRaw === '' ? null : parseInt(ageRaw, 10), hunts = !!(document.getElementById('rp-hunts') || {}).checked, regular = !!(document.getElementById('rp-reg') || {}).checked, send = !!(document.getElementById('rp-send') || {}).checked;
    if (!name) return bad('Add the person’s name.');
    if (!memById(hid)) return bad('Choose whose family or guest this is.');
    if (!allowedRel(rel)) return bad('This lease’s guest policy does not allow that. Change the policy above first.');
    if (rel === 'child' && age == null) return bad('Add the child’s age.');
    if (age != null && (isNaN(age) || age < 0 || age > 110)) return bad('Enter a valid age.');
    const g = gOf();
    if (relOf(rel)[2] === 'guest' && g.max && guestCount(hid, id) >= g.max) return bad(hname(hid) + ' already has ' + g.max + ' friends or guests, the limit on this lease. Raise the limit or remove one first.');
    if (!S.people) S.people = [];
    if (id) {
      const p = S.people.filter(function (x) { return x.id === id; })[0];
      if (p) Object.assign(p, { name: name, hid: hid, rel: rel, age: age, note: note, hunts: hunts, regular: regular && relOf(rel)[2] === 'guest' });
      A.S.modal = null; A.render(false); A.toast('Saved.'); return;
    }
    const minor = age != null && age < 18;
    S.people.push({ id: 'pp' + Date.now(), hid: hid, name: name, rel: rel, age: age, hunts: hunts, regular: regular && relOf(rel)[2] === 'guest', w: send ? 'sent' : 'needed', note: note, visits: 0 });
    A.log('Roster: added ' + name + ' for ' + hname(hid));
    A.S.modal = null; A.render(false);
    A.toast(send ? 'Added. The waiver was sent to ' + (minor ? hname(hid) + ' to sign as guardian' : name) + '. (Simulated.)' : 'Added to ' + first(hname(hid)) + '’s list.');
  };
  A.ACT['rs-del'] = function (t) { const S = A.S, p = (S.people || []).filter(function (x) { return x.id === t.dataset.id; })[0]; if (!p) return; S.people = S.people.filter(function (x) { return x.id !== p.id; }); A.render(false); A.toast(p.name + ' was removed from the roster.'); };
  A.ACT['rs-wsend'] = function (t) { const p = (A.S.people || []).filter(function (x) { return x.id === t.dataset.id; })[0]; if (!p) return; p.w = 'sent'; A.render(false); A.toast('Waiver sent' + (p.age != null && p.age < 18 ? ' to ' + hname(p.hid) + ' to sign as guardian' : ' to ' + p.name) + '. (Simulated.)'); };
  A.ACT['rs-wsign'] = function (t) { const p = (A.S.people || []).filter(function (x) { return x.id === t.dataset.id; })[0]; if (!p) return; p.w = 'signed'; A.render(false); A.toast('Marked as signed. (Simulated.)'); };
})();
