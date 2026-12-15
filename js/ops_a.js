/* Operations features, part 1: shared helpers, calendar and roster, check in and out, guest passes, work days and tasks. */

const TODAY_S = '2026-11-25', NOW_LABEL = '4:30 PM';
const MONS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOWS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
function pd(s) { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
function ds(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function addDays(s, n) { const d = pd(s); d.setDate(d.getDate() + n); return ds(d); }
function fmtD(s) { const d = pd(s); return DOWS[d.getDay()] + ', ' + MONS[d.getMonth()].slice(0, 3) + ' ' + d.getDate(); }
function fmtLong(s) { const d = pd(s); return MONS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear(); }
const ME = { id: 'm1', name: 'Alex Rivera' };
function memById(id) { return A.S.members.filter(function (m) { return m.id === id; })[0]; }
function memName(id) { const m = memById(id); return m ? m.name : 'Hunter'; }
function pinById(id) { return A.S.pins.filter(function (p) { return p.id === id; })[0]; }
function standName(id) { if (!id || id === 'any') return 'Any stand'; const p = pinById(id); return p ? p.name : 'Stand'; }
const STAND_IDS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p11', 'p12'];
function visitDays(v) { const a = []; for (let i = 0; i < v.days; i++) a.push(addDays(v.date, i)); return a; }
function visitConflict(stand, start, days, exceptId) {
  if (!stand || stand === 'any') return null;
  const mine = []; for (let i = 0; i < days; i++) mine.push(addDays(start, i));
  return A.S.visits.filter(function (v) { return v.id !== exceptId && v.stand === stand && visitDays(v).some(function (d) { return mine.indexOf(d) >= 0; }); })[0] || null;
}
function sel(id, opts, cur, extra) {
  return '<select id="' + id + '"' + (extra || '') + '>' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(cur) ? ' selected' : '') + (o[2] ? ' disabled' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
}
function standOptions(withAny, takenMap) {
  const o = withAny ? [['any', 'Any stand (manager assigns)']] : [];
  STAND_IDS.forEach(function (id) { const t = takenMap && takenMap[id]; o.push([id, standName(id) + (t ? ' (taken by ' + t + ')' : ''), !!t]); });
  return o;
}

(function () {
  const baseSeed = SEED;
  SEED = function () {
    const s = baseSeed();
    s.visits = [
      { id: 'v0a', mid: 'm2', date: '2026-11-24', days: 3, stand: 'p1', note: 'Opening-week hunt' },
      { id: 'v0b', mid: 'm3', date: '2026-11-25', days: 2, stand: 'p2', note: '' },
      { id: 'v1', mid: 'm7', date: '2026-11-28', days: 2, stand: 'p3', note: '' },
      { id: 'v2', mid: 'm5', date: '2026-11-28', days: 1, stand: 'any', note: '' },
      { id: 'v3', mid: 'm6', date: '2026-12-04', days: 3, stand: 'p5', note: 'Arriving after work on Friday' },
      { id: 'v4', mid: 'm10', date: '2026-12-05', days: 2, stand: 'any', note: 'Here for the work day' },
      { id: 'v5', mid: 'm1', date: '2026-12-05', days: 2, stand: 'p1', note: 'Work day, then hunting Sunday' },
      { id: 'v6', mid: 'm8', date: '2026-12-12', days: 2, stand: 'p4', note: '' },
      { id: 'v7', mid: 'm4', date: '2026-12-12', days: 2, stand: 'p1', note: '' },
      { id: 'v8', mid: 'm11', date: '2026-12-19', days: 3, stand: 'p2', note: 'Bringing my daughter' },
      { id: 'v9', mid: 'm14', date: '2026-12-26', days: 4, stand: 'p11', note: '' }
    ];
    s.checkins = [
      { mid: 'm2', stand: 'p1', time: '5:10 AM', guests: 0 },
      { mid: 'm3', stand: 'p2', time: '5:35 AM', guests: 0 }
    ];
    s.checkLog = [
      { name: 'Wes Calloway', stand: 'p3', date: 'Nov 22', inn: '5:20 AM', out: '11:40 AM' },
      { name: 'Sam Whitaker', stand: 'p4', date: 'Nov 21', inn: '4:50 PM', out: '8:15 PM' },
      { name: 'Alex Rivera', stand: 'p2', date: 'Nov 15', inn: '5:45 AM', out: '10:30 AM' }
    ];
    s.workdays = [
      { id: 'w1', title: 'Feeder refill weekend', date: '2026-12-05', time: '7:00 AM', notes: 'Meet at the lodge. Lunch is on the property.',
        rsvp: { m2: 'yes', m3: 'yes', m7: 'yes', m10: 'yes', m6: 'yes', m5: 'no' },
        tasks: [
          { id: 't1', text: 'Refill North and Creek feeders', who: 'm2', done: false },
          { id: 't2', text: 'Refill East Plot and South Tank feeders', who: 'm3', done: false },
          { id: 't3', text: 'Check feeder timers and batteries', who: 'm7', done: true },
          { id: 't4', text: 'Haul protein feed from the feed store', who: 'm10', done: false },
          { id: 't5', text: 'Clean the skinning shed', who: 'm1', done: false }
        ] },
      { id: 'w2', title: 'Blind repair day', date: '2027-01-09', time: '8:00 AM', notes: 'Bring gloves and a drill if you have one.', rsvp: { m4: 'yes' },
        tasks: [{ id: 't6', text: 'Replace window latches on the elevated blinds', who: '', done: false }, { id: 't7', text: 'Reseal the Creek Bottom Blind roof', who: 'm4', done: false }] }
    ];
    s.guests = [
      { id: 'g1', mid: 'm2', guest: 'Luis Delgado', date: '2026-12-12', days: 2, status: 'pending', waiver: 'none', note: 'My brother, first time on the property.' },
      { id: 'g2', mid: 'm6', guest: 'Anika Nair', date: '2026-12-19', days: 1, status: 'approved', waiver: 'signed', note: '' }
    ];
    s.cal = { y: 2026, m: 10, sel: TODAY_S };
    s.visitTab = 'calendar';
    s.flags.checkedin = false;
    return s;
  };
})();

/* ---------- calendar ---------- */
function dayInfo(d) {
  const S = A.S;
  return {
    visits: S.visits.filter(function (v) { return visitDays(v).indexOf(d) >= 0; }),
    work: S.workdays.filter(function (w) { return w.date === d; })[0],
    guests: S.guests.filter(function (g) { return g.status === 'approved' && g.date <= d && d < addDays(g.date, g.days); })
  };
}
function calendarHtml(who) {
  const S = A.S, c = S.cal, first = new Date(c.y, c.m, 1), startDow = first.getDay(), nDays = new Date(c.y, c.m + 1, 0).getDate();
  let cells = '';
  for (let i = 0; i < startDow; i++) cells += '<div class="cal-blank"></div>';
  for (let d = 1; d <= nDays; d++) {
    const key = c.y + '-' + String(c.m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0'), info = dayInfo(key);
    const n = info.visits.length, mine = info.visits.some(function (v) { return v.mid === ME.id; });
    cells += '<button type="button" class="cal-day' + (key === TODAY_S ? ' today' : '') + (key === c.sel ? ' sel' : '') + '" data-act="cal-day" data-id="' + key + '" aria-label="' + fmtD(key) + ': ' + n + ' hunters coming' + (info.work ? ', work day' : '') + '" aria-pressed="' + (key === c.sel) + '"><span class="dn">' + d + '</span>' +
      (info.work ? '<span class="ctag work">Work day</span>' : '') + (n ? '<span class="ctag' + (mine && who === 'member' ? ' mine' : '') + '">' + n + ' coming</span>' : '') + (info.guests.length ? '<span class="ctag guest">+' + info.guests.length + ' guest</span>' : '') + '</button>';
  }
  return '<div class="card"><div class="row between"><h3>' + MONS[c.m] + ' ' + c.y + '</h3><div class="row"><button type="button" class="btn btn-sm" data-act="cal-nav" data-id="-1" aria-label="Previous month">' + ic('left', 16) + '</button><button type="button" class="btn btn-sm" data-act="cal-nav" data-id="1" aria-label="Next month">' + ic('chev', 16) + '</button></div></div>' +
    '<div class="cal mt8" role="group" aria-label="Property calendar">' + DOWS.map(function (x) { return '<div class="cal-h">' + x + '</div>'; }).join('') + cells + '</div>' +
    '<div class="legend mt8"><span><i style="background:#2C6A4A"></i>Hunters coming</span><span><i style="background:#F2B632;color:#14231A"></i>Work day</span><span><i style="background:#2B5F8A"></i>Guest</span></div></div>';
}
function dayDetail(who) {
  const S = A.S, d = S.cal.sel, info = dayInfo(d), past = d < TODAY_S;
  let h = '<div class="card"><h3>' + fmtLong(d) + '</h3><div class="small muted">' + fmtD(d).split(',')[0] + (d === TODAY_S ? ' · Today' : '') + '</div>';
  if (info.work) {
    const w = info.work, mine = w.rsvp[ME.id];
    h += '<div class="note mt16">' + ic('tool', 18) + '<div class="grow"><strong>' + esc(w.title) + '</strong> · ' + w.time + '<div class="small">' + esc(w.notes) + '</div>' +
      (who === 'member' ? '<div class="row mt8"><span class="small">Are you coming?</span><button type="button" class="btn btn-sm' + (mine === 'yes' ? ' btn-primary' : '') + '" data-act="rsvp" data-id="' + w.id + '" data-v="yes" aria-pressed="' + (mine === 'yes') + '">Yes</button><button type="button" class="btn btn-sm' + (mine === 'no' ? ' btn-primary' : '') + '" data-act="rsvp" data-id="' + w.id + '" data-v="no" aria-pressed="' + (mine === 'no') + '">No</button></div>' :
        '<div class="small mt8">' + rsvpCount(w).yes + ' going · <button type="button" class="btn btn-ghost btn-sm" data-act="go" data-id="manager-workdays">Open work days</button></div>') + '</div></div>';
  }
  h += '<h4 class="mt16">Who is coming out (' + info.visits.length + ')</h4>';
  h += info.visits.length ? '<ul class="feed">' + info.visits.map(function (v) {
    const own = v.mid === ME.id;
    return '<li><span class="avatar" aria-hidden="true" style="width:32px;height:32px;font-size:12px">' + initials(memName(v.mid)) + '</span><div class="grow"><strong>' + esc(memName(v.mid)) + '</strong>' + (own && who === 'member' ? ' <span class="badge b-info">You</span>' : '') + '<div class="small muted">' + standName(v.stand) + ' · ' + v.days + ' day' + (v.days > 1 ? 's' : '') + ' from ' + fmtD(v.date) + (v.note ? ' · ' + esc(v.note) : '') + '</div></div>' +
      ((own && who === 'member') || who === 'manager' ? '<button type="button" class="btn btn-sm btn-danger" data-act="visit-del" data-id="' + v.id + '" aria-label="Cancel visit for ' + esc(memName(v.mid)) + '">Cancel</button>' : '') + '</li>';
  }).join('') + '</ul>' : '<p class="muted small">No one is scheduled. The property is quiet.</p>';
  if (info.guests.length) h += '<h4 class="mt8">Guests</h4><ul class="feed">' + info.guests.map(function (g) { return '<li><div class="grow"><strong>' + esc(g.guest) + '</strong><div class="small muted">Guest of ' + esc(memName(g.mid)) + ' · waiver ' + (g.waiver === 'signed' ? 'signed' : 'pending') + '</div></div></li>'; }).join('') + '</ul>';
  h += past ? '' : '<button type="button" class="btn btn-primary btn-block mt16" data-act="visit-new">' + ic('plus', 16) + ' ' + (who === 'member' ? 'Book a visit for this day' : 'Add a visit for this day') + '</button>';
  return h + '</div>';
}
function rsvpCount(w) { const v = Object.keys(w.rsvp).map(function (k) { return w.rsvp[k]; }); return { yes: v.filter(function (x) { return x === 'yes'; }).length, no: v.filter(function (x) { return x === 'no'; }).length }; }
A.ACT['cal-day'] = function (t) { A.S.cal.sel = t.dataset.id; A.render(false); };
A.ACT['cal-nav'] = function (t) { const c = A.S.cal, d = new Date(c.y, c.m + (+t.dataset.id), 1); c.y = d.getFullYear(); c.m = d.getMonth(); A.render(false); };
A.ACT.rsvp = function (t) {
  const w = A.S.workdays.filter(function (x) { return x.id === t.dataset.id; })[0]; w.rsvp[ME.id] = t.dataset.v;
  A.notify('manager', 'Work days and tasks', ME.name + (t.dataset.v === 'yes' ? ' is coming to ' : ' cannot make ') + w.title, rsvpCount(w).yes + ' hunters have said yes so far.', 'manager-workdays');
  A.render(false); A.toast('Thanks. Your answer was sent to the property manager.');
};

/* ---------- visit booking ---------- */
A.modals.visit = function (d) {
  const S = A.S, mgr = d.who === 'manager', start = S.cal.sel < TODAY_S ? TODAY_S : S.cal.sel;
  return { html: '<h3 id="mtitle">' + (mgr ? 'Add a visit' : 'Book a visit') + '</h3><p class="muted">Pick the days and a stand. If a stand is already booked those days, you will see who has it.</p>' +
    (mgr ? '<div class="field"><label class="f" for="vMember">Hunter</label>' + sel('vMember', S.members.map(function (m) { return [m.id, m.name]; }), ME.id) + '</div>' : '') +
    '<div class="grid2" style="gap:12px"><div class="field"><label class="f" for="vDate">Arrive on</label><input id="vDate" type="date" value="' + start + '" min="' + TODAY_S + '"></div>' +
    '<div class="field"><label class="f" for="vDays">Number of days</label>' + sel('vDays', [1, 2, 3, 4, 5, 6, 7].map(function (n) { return [n, n + (n === 1 ? ' day' : ' days')]; }), 2) + '</div></div>' +
    '<div class="field"><label class="f" for="vStand">Blind or stand</label>' + sel('vStand', standOptions(true), 'any') + '</div>' +
    '<div class="field"><label class="f" for="vNote">Note for the manager (optional)</label><input id="vNote" type="text" placeholder="Arriving late, bringing a guest"></div>' +
    '<div class="row"><button type="button" class="btn btn-primary" data-act="visit-save" data-who="' + d.who + '">Save visit</button><button type="button" class="btn" data-act="close-modal">Cancel</button></div>' };
};
A.ACT['visit-new'] = function () { A.openModal('visit', { who: A.persona() }); };
A.ACT['visit-save'] = function (t) {
  const S = A.S, mgr = t.dataset.who === 'manager', mid = mgr ? A.val('vMember') : ME.id, date = A.val('vDate'), days = parseInt(A.val('vDays'), 10) || 1, stand = A.val('vStand');
  if (!date || date < TODAY_S) { A.toast('Choose today or a future date.'); return; }
  const c = visitConflict(stand, date, days);
  if (c) { A.toast(standName(stand) + ' is booked by ' + memName(c.mid) + ' on ' + fmtD(c.date) + '. Pick another stand or day.'); return; }
  S.visits.push({ id: 'v' + Date.now(), mid: mid, date: date, days: days, stand: stand, note: A.val('vNote') });
  S.cal.sel = date; const d = pd(date); S.cal.y = d.getFullYear(); S.cal.m = d.getMonth();
  if (!mgr) A.notify('manager', 'Visits and check-ins', ME.name + ' booked ' + fmtD(date) + ' for ' + days + ' day' + (days > 1 ? 's' : ''), standName(stand) + '.', 'manager-roster');
  else if (mid === ME.id) A.notify('member', 'Visits and check-ins', 'The manager booked you for ' + fmtD(date), standName(stand) + ' for ' + days + ' day' + (days > 1 ? 's' : '') + '.', 'member-visits');
  A.log(memName(mid) + ' scheduled a visit on ' + fmtD(date));
  S.modal = null; A.render(false); A.toast('Visit saved for ' + fmtD(date) + '.');
};
A.ACT['visit-del'] = function (t) {
  const S = A.S, v = S.visits.filter(function (x) { return x.id === t.dataset.id; })[0]; if (!v) return;
  S.visits = S.visits.filter(function (x) { return x.id !== v.id; });
  if (A.persona() === 'member') A.notify('manager', 'Visits and check-ins', ME.name + ' canceled the visit on ' + fmtD(v.date), '', 'manager-roster');
  A.render(false); A.toast('Visit canceled.');
};

/* ---------- check in and out ---------- */
function checkedIn(mid) { return A.S.checkins.filter(function (c) { return c.mid === mid; })[0]; }
function onRanchHtml(who) {
  const L = A.S.checkins;
  return '<div class="card"><div class="row between"><h3>' + ic('pin', 18) + ' On the property now</h3><span class="badge ' + (L.length ? 'b-ok' : 'b-mute') + '">' + L.length + ' checked in</span></div>' +
    (L.length ? '<ul class="feed mt8">' + L.map(function (c) { return '<li><span class="avatar" aria-hidden="true" style="width:32px;height:32px;font-size:12px">' + initials(memName(c.mid)) + '</span><div class="grow"><strong>' + esc(memName(c.mid)) + '</strong><div class="small muted">' + standName(c.stand) + ' · since ' + c.time + (c.guests ? ' · ' + c.guests + ' guest' + (c.guests > 1 ? 's' : '') : '') + '</div></div>' +
      (who === 'manager' ? '<button type="button" class="btn btn-sm" data-act="force-out" data-id="' + c.mid + '">Check out</button>' : '') + '</li>'; }).join('') + '</ul>' : '<p class="muted small mt8">Nobody is checked in. The property is empty.</p>') + '</div>';
}
function checkinTab() {
  const S = A.S, mine = checkedIn(ME.id);
  return '<div class="grid2"><div class="card ' + (mine ? '' : '') + '" style="' + (mine ? 'border-color:#9CCB9C' : '') + '"><h3>' + (mine ? 'You are checked in' : 'Check in to the property') + '</h3>' +
    (mine ? '<p class="muted">' + standName(mine.stand) + ' since ' + mine.time + (mine.guests ? ' with ' + mine.guests + ' guest' + (mine.guests > 1 ? 's' : '') : '') + '. Check out when you leave so everyone knows the property is clear.</p><button type="button" class="btn btn-primary btn-block" data-act="checkout">' + ic('logout', 18) + ' Check out</button>' :
      '<p class="muted">Let the manager and other hunters know you are on the property and which stand you are hunting. It is a safety feature as much as a convenience.</p><button type="button" class="btn btn-primary btn-block" data-act="checkin-open">' + ic('login', 18) + ' Check in now</button>') + '</div>' + onRanchHtml('member') + '</div>' +
    '<div class="card mt16"><h3>Recent check-ins</h3><div class="tblwrap mt8"><table class="tbl"><thead><tr><th>Hunter</th><th>Stand</th><th>Date</th><th>In</th><th>Out</th></tr></thead><tbody>' +
    S.checkLog.map(function (c) { return '<tr><td>' + esc(c.name) + '</td><td>' + standName(c.stand) + '</td><td>' + c.date + '</td><td>' + c.inn + '</td><td>' + c.out + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
}
A.modals.checkin = function () {
  const taken = {}; A.S.checkins.forEach(function (c) { taken[c.stand] = memName(c.mid); });
  const o = standOptions(false, taken); o.unshift(['walk', 'Walking or no specific stand']);
  return { html: '<h3 id="mtitle">Check in</h3><p class="muted">Tell everyone where you are hunting today. Stands that are occupied are disabled.</p>' +
    '<div class="field"><label class="f" for="ciStand">Stand</label>' + sel('ciStand', o, 'walk') + '</div>' +
    '<div class="field"><label class="f" for="ciGuests">Guests with you</label>' + sel('ciGuests', [0, 1, 2].map(function (n) { return [n, n === 0 ? 'None' : n + (n === 1 ? ' guest' : ' guests')]; }), 0) + '</div>' +
    '<label class="check"><input type="checkbox" id="ciRules"> I have the gate closed behind me and will follow the property rules.</label>' +
    '<div class="row mt16"><button type="button" class="btn btn-primary" data-act="checkin-save">' + ic('check', 16) + ' Check in at ' + NOW_LABEL + '</button><button type="button" class="btn" data-act="close-modal">Cancel</button></div>' };
};
A.ACT['checkin-open'] = function () { A.openModal('checkin'); };
A.ACT['checkin-save'] = function () {
  const S = A.S, r = document.getElementById('ciRules');
  if (!r || !r.checked) { A.toast('Please confirm the gate and rules checkbox to check in.'); return; }
  const stand = A.val('ciStand'), g = parseInt(A.val('ciGuests'), 10) || 0;
  S.checkins.push({ mid: ME.id, stand: stand, time: NOW_LABEL, guests: g });
  A.flag('checkedin'); A.log(ME.name + ' checked in' + (stand !== 'walk' ? ' at ' + standName(stand) : ''));
  A.notify('manager', 'Visits and check-ins', ME.name + ' checked in' + (stand !== 'walk' ? ' at ' + standName(stand) : ''), 'Checked in at ' + NOW_LABEL + (g ? ' with ' + g + ' guest' + (g > 1 ? 's' : '') : '') + '.', 'manager-roster');
  S.modal = null; A.render(false); A.toast('Checked in. The manager and hunters can see you are on the property.', 'See manager view', 'manager-roster');
};
function doOut(mid, byManager) {
  const S = A.S, c = checkedIn(mid); if (!c) return;
  S.checkins = S.checkins.filter(function (x) { return x.mid !== mid; });
  S.checkLog.unshift({ name: memName(mid), stand: c.stand, date: 'Nov 25', inn: c.time, out: NOW_LABEL });
  if (!byManager) A.notify('manager', 'Visits and check-ins', memName(mid) + ' checked out', 'Left the property at ' + NOW_LABEL + '.', 'manager-roster');
  else if (mid === ME.id) A.notify('member', 'Visits and check-ins', 'The manager checked you out', 'You were still checked in at the end of the day.', 'member-visits');
  A.log(memName(mid) + ' checked out');
}
A.ACT.checkout = function () {
  doOut(ME.id, false); A.render(false); A.toast('Checked out. Safe travels.', 'Log a harvest', 'member-harvest');
};
A.ACT['force-out'] = function (t) { doOut(t.dataset.id, true); A.render(false); A.toast(memName(t.dataset.id) + ' checked out.'); };

/* ---------- guest passes ---------- */
function guestStatus(g) {
  if (g.status === 'pending') return '<span class="badge b-warn">Waiting for approval</span>';
  if (g.status === 'denied') return '<span class="badge b-bad">Not approved</span>';
  return '<span class="badge b-ok">' + ic('check', 13) + ' Approved</span> ' + (g.waiver === 'signed' ? '<span class="badge b-ok">Waiver signed</span>' : '<span class="badge b-info">Waiver sent to guest</span>');
}
function guestsTab() {
  const S = A.S, mine = S.guests.filter(function (g) { return g.mid === ME.id; });
  return '<div class="grid2"><div class="card"><h3>Request a guest pass</h3><p class="muted small">Guests must hunt with you and sign the liability waiver. The manager approves each pass.</p>' +
    '<div class="field"><label class="f" for="gName">Guest full name</label><input id="gName" type="text" placeholder="First and last name"></div>' +
    '<div class="grid2" style="gap:12px"><div class="field"><label class="f" for="gDate">Date</label><input id="gDate" type="date" value="' + addDays(TODAY_S, 14) + '" min="' + TODAY_S + '"></div><div class="field"><label class="f" for="gDays">Days</label>' + sel('gDays', [1, 2, 3].map(function (n) { return [n, n + (n === 1 ? ' day' : ' days')]; }), 1) + '</div></div>' +
    '<div class="field"><label class="f" for="gNote">Note (optional)</label><input id="gNote" type="text" placeholder="Relationship, experience, anything the manager should know"></div>' +
    '<button type="button" class="btn btn-primary" data-act="guest-req">' + ic('paper', 16) + ' Send request</button></div>' +
    '<div class="card"><h3>Your guest passes</h3>' + (mine.length ? '<ul class="feed mt8">' + mine.map(function (g) {
      return '<li><div class="grow"><strong>' + esc(g.guest) + '</strong><div class="small muted">' + fmtD(g.date) + ' · ' + g.days + ' day' + (g.days > 1 ? 's' : '') + '</div><div class="mt8">' + guestStatus(g) + '</div>' +
        (g.status === 'approved' && g.waiver !== 'signed' ? '<button type="button" class="btn btn-sm mt8" data-act="waiver-sign" data-id="' + g.id + '">' + ic('pen', 14) + ' Simulate guest signing the waiver</button>' : '') + '</div></li>';
    }).join('') + '</ul>' : '<p class="muted small mt8">No guest passes yet.</p>') + '</div></div>';
}
ICON_PATHS.paper = '<path d="M21 3L3 10.5l7 3 3 7z"/><path d="M10 13.5L21 3"/>';
A.ACT['guest-req'] = function () {
  const n = A.val('gName'), d = A.val('gDate'), days = parseInt(A.val('gDays'), 10) || 1;
  if (n.length < 3) { A.toast('Add your guest’s full name.'); return; }
  if (!d || d < TODAY_S) { A.toast('Choose today or a future date.'); return; }
  A.S.guests.unshift({ id: 'g' + Date.now(), mid: ME.id, guest: n, date: d, days: days, status: 'pending', waiver: 'none', note: A.val('gNote') });
  A.notify('manager', 'Guest passes', ME.name + ' requested a guest pass for ' + n, fmtD(d) + ' for ' + days + ' day' + (days > 1 ? 's' : '') + '.', 'manager-requests');
  A.render(false); A.toast('Request sent. You will be notified when the manager decides.', 'See manager view', 'manager-requests');
};
A.ACT['waiver-sign'] = function (t) {
  const g = A.S.guests.filter(function (x) { return x.id === t.dataset.id; })[0]; g.waiver = 'signed';
  A.notify('manager', 'Guest passes', g.guest + ' signed the guest waiver', 'Guest of ' + memName(g.mid) + ' on ' + fmtD(g.date) + '.', 'manager-requests');
  A.render(false); A.toast('Waiver signed. A copy is saved with the manager.');
};
A.ACT['guest-decide'] = function (t) {
  const g = A.S.guests.filter(function (x) { return x.id === t.dataset.id; })[0], ok = t.dataset.v === 'approve';
  g.status = ok ? 'approved' : 'denied'; if (ok) g.waiver = 'sent';
  if (g.mid === ME.id) A.notify('member', 'Guest passes', ok ? 'Your guest pass for ' + g.guest + ' was approved' : 'Your guest pass for ' + g.guest + ' was not approved', ok ? 'A waiver was sent to your guest to sign before ' + fmtD(g.date) + '.' : 'Contact Rene if you have questions.', 'member-visits');
  A.log('Guest pass ' + (ok ? 'approved' : 'denied') + ' for ' + g.guest);
  A.render(false); A.toast('Guest pass ' + (ok ? 'approved. A waiver was sent to the guest.' : 'declined.'));
};

/* ---------- member Visits page ---------- */
A.views.member.visits = function () {
  const S = A.S, t = S.visitTab;
  const tab = function (id, label) { return '<button type="button" data-act="visit-tab" data-id="' + id + '" aria-pressed="' + (t === id) + '">' + label + '</button>'; };
  return pagehead('Visits', 'Book your days, check in when you arrive, and bring guests.') +
    '<div class="tabs" role="group" aria-label="Visit tools">' + tab('calendar', 'Calendar') + tab('checkin', 'Check in and out') + tab('guests', 'Guest passes') + '</div>' +
    (t === 'calendar' ? '<div class="grid2" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)">' + calendarHtml('member') + dayDetail('member') + '</div>' : t === 'checkin' ? checkinTab() : guestsTab());
};
A.ACT['visit-tab'] = function (t) { A.S.visitTab = t.dataset.id; A.render(false); };

/* ---------- manager Roster page ---------- */
A.views.manager.roster = function () {
  const S = A.S, up = S.visits.filter(function (v) { return addDays(v.date, v.days - 1) >= TODAY_S; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  return pagehead('Roster and schedule', 'See who is on the property, who is coming, and which stands are booked.', '<button type="button" class="btn btn-primary" data-act="visit-new">' + ic('plus', 16) + ' Add a visit</button>') +
    '<div class="grid2" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)">' + calendarHtml('manager') + '<div>' + onRanchHtml('manager') + '</div></div>' +
    '<div class="mt16">' + dayDetail('manager') + '</div>' +
    '<div class="card mt16"><h3>Upcoming visits</h3><div class="tblwrap mt8"><table class="tbl"><thead><tr><th>Hunter</th><th>Arrives</th><th>Days</th><th>Stand</th><th>Note</th></tr></thead><tbody>' +
    up.map(function (v) { return '<tr><td><strong>' + esc(memName(v.mid)) + '</strong></td><td>' + fmtD(v.date) + (v.date <= TODAY_S ? ' <span class="badge b-ok">Here now</span>' : '') + '</td><td>' + v.days + '</td><td>' + standName(v.stand) + '</td><td class="muted">' + esc(v.note || '') + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
};

/* ---------- manager Work days ---------- */
function workCard(w) {
  const S = A.S, rc = rsvpCount(w), going = Object.keys(w.rsvp).filter(function (k) { return w.rsvp[k] === 'yes'; });
  const done = w.tasks.filter(function (t) { return t.done; }).length;
  return '<div class="card"><div class="row between row-wrap"><div><h3>' + esc(w.title) + '</h3><div class="small muted">' + fmtLong(w.date) + ' · ' + w.time + '</div></div><div class="row"><span class="badge b-ok">' + rc.yes + ' going</span><span class="badge b-mute">' + rc.no + ' not going</span><span class="badge b-warn">' + (S.members.length - rc.yes - rc.no) + ' no reply</span></div></div>' +
    '<p class="small mt8">' + esc(w.notes) + '</p>' + (going.length ? '<div class="chips mt8">' + going.map(function (k) { return '<span class="chip chip-plain">' + esc(memName(k)) + '</span>'; }).join('') + '</div>' : '') +
    '<h4 class="mt16">Tasks (' + done + ' of ' + w.tasks.length + ' done)</h4><div class="meter mt8" aria-hidden="true"><i style="width:' + (w.tasks.length ? Math.round(done / w.tasks.length * 100) : 0) + '%"></i></div>' +
    '<ul class="feed mt8">' + w.tasks.map(function (t) {
      return '<li><label class="check" style="min-height:0"><input type="checkbox" data-chg="task-done" data-w="' + w.id + '" data-t="' + t.id + '"' + (t.done ? ' checked' : '') + ' aria-label="Mark done: ' + esc(t.text) + '"><span' + (t.done ? ' style="text-decoration:line-through;color:var(--muted)"' : '') + '>' + esc(t.text) + '</span></label><span class="grow"></span>' +
        '<select data-chg="task-who" data-w="' + w.id + '" data-t="' + t.id + '" style="width:190px;min-height:36px;padding:4px 8px" aria-label="Assign task: ' + esc(t.text) + '"><option value="">Unassigned</option>' + S.members.map(function (m) { return '<option value="' + m.id + '"' + (t.who === m.id ? ' selected' : '') + '>' + esc(m.name) + '</option>'; }).join('') + '</select></li>';
    }).join('') + '</ul>' +
    '<div class="row mt8"><input type="text" id="tk-' + w.id + '" placeholder="Add a task" aria-label="New task for ' + esc(w.title) + '"><button type="button" class="btn" data-act="task-add" data-id="' + w.id + '">' + ic('plus', 16) + ' Add</button></div></div>';
}
A.views.manager.workdays = function () {
  return pagehead('Work days and tasks', 'Plan work days, assign jobs and see who is coming. Hunters are notified automatically.', '<button type="button" class="btn btn-primary" data-act="wd-new">' + ic('plus', 16) + ' New work day</button>') +
    A.S.workdays.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(workCard).join('');
};
A.CHG['task-done'] = function (t) {
  const w = A.S.workdays.filter(function (x) { return x.id === t.dataset.w; })[0], k = w.tasks.filter(function (x) { return x.id === t.dataset.t; })[0]; k.done = t.checked; A.render(false);
};
A.CHG['task-who'] = function (t) {
  const w = A.S.workdays.filter(function (x) { return x.id === t.dataset.w; })[0], k = w.tasks.filter(function (x) { return x.id === t.dataset.t; })[0]; k.who = t.value;
  if (t.value === ME.id) A.notify('member', 'Work days and tasks', 'You were assigned a task: ' + k.text, w.title + ' on ' + fmtD(w.date) + '.', 'member-home');
  A.render(false); A.toast(t.value ? 'Assigned to ' + memName(t.value) + '.' : 'Task unassigned.');
};
A.ACT['task-add'] = function (t) {
  const w = A.S.workdays.filter(function (x) { return x.id === t.dataset.id; })[0], v = A.val('tk-' + w.id);
  if (!v) { A.toast('Type a task first.'); return; }
  w.tasks.push({ id: 't' + Date.now(), text: v, who: '', done: false }); A.render(false);
};
A.modals.wd = function () {
  return { html: '<h3 id="mtitle">New work day</h3><p class="muted">Hunters get a notification and can answer yes or no.</p>' +
    '<div class="field"><label class="f" for="wdTitle">Title</label><input id="wdTitle" type="text" placeholder="Feeder repair day"></div>' +
    '<div class="grid2" style="gap:12px"><div class="field"><label class="f" for="wdDate">Date</label><input id="wdDate" type="date" value="' + addDays(TODAY_S, 21) + '" min="' + TODAY_S + '"></div><div class="field"><label class="f" for="wdTime">Start time</label>' + sel('wdTime', ['7:00 AM', '8:00 AM', '9:00 AM', '1:00 PM'].map(function (x) { return [x, x]; }), '8:00 AM') + '</div></div>' +
    '<div class="field"><label class="f" for="wdNotes">Notes</label><textarea id="wdNotes" placeholder="Where to meet, what to bring"></textarea></div>' +
    '<div class="row"><button type="button" class="btn btn-primary" data-act="wd-save">Create and notify hunters</button><button type="button" class="btn" data-act="close-modal">Cancel</button></div>' };
};
A.ACT['wd-new'] = function () { A.openModal('wd'); };
A.ACT['wd-save'] = function () {
  const t = A.val('wdTitle'), d = A.val('wdDate');
  if (!t || !d || d < TODAY_S) { A.toast('Add a title and a future date.'); return; }
  A.S.workdays.push({ id: 'w' + Date.now(), title: t, date: d, time: A.val('wdTime'), notes: A.val('wdNotes') || 'Details to follow.', rsvp: {}, tasks: [] });
  A.notify('member', 'Work days and tasks', 'New work day: ' + t, fmtD(d) + ' at ' + A.val('wdTime') + '. Let the manager know if you can come.', 'member-visits');
  A.log('Work day created: ' + t); A.S.modal = null; A.render(false); A.toast('Work day created. Hunters were notified.');
};
