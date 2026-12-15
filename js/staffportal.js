/* Ranch staff portal: the employee's own view, built for a phone.
   Each person sees their day: clock, tasks, feeder rounds, gate and arrivals, issues, supplies, schedule, team board and playbook.
   What they can do depends on their role and the permissions the manager gave them. */

const STAFF_NAV = [
  ['today', 'Today', 'home'], ['tasks', 'My tasks', 'tool'], ['rounds', 'Rounds', 'feeder'], ['gate', 'Gate and arrivals', 'fence'], ['issues', 'Issues', 'info'], ['harvest', 'Harvest check-in', 'target', 'harvest'],
  ['supplies', 'Supplies', 'broom'], ['clock', 'Time clock', 'clock'], ['board', 'Team board', 'chat'], ['playbook', 'Playbook', 'shield']
];

/* ---------- persona plumbing ---------- */
const _personaS = A.persona;
A.persona = function () { return A.route.indexOf('staff') === 0 ? 'staff' : _personaS(); };
const _protoS = A.protobar;
A.protobar = function () {
  const h = _protoS(), on = A.persona() === 'staff', n = A.unread ? A.unread('staff') : 0;
  const b = '<button type="button" data-act="persona" data-id="staff" aria-pressed="' + on + '">Property staff' + (n ? ' <span class="pbcnt" aria-label="' + n + ' unread">' + n + '</span>' : '') + '</button>';
  return h.replace('</div><span class="sp"></span>', b + '</div><span class="sp"></span>');
};
const _personaAct = A.ACT.persona;
A.ACT.persona = function (t) { if (t.dataset.id === 'staff') { const v = viewer(); if (v) setViewer(v.id); A.go('staff-today'); } else _personaAct(t); };
const _renderS = A.render;
A.render = function (toTop) {
  _renderS(toTop); if (A.persona() === 'staff') document.title = 'MyHuntingLand prototype: Property staff portal';
  document.querySelectorAll('.tblwrap').forEach(function (el, i) { if (el.scrollWidth > el.clientWidth + 1) { const h = el.closest('.card') && el.closest('.card').querySelector('h3'); el.tabIndex = 0; el.setAttribute('role', 'region'); el.setAttribute('aria-label', (h ? h.textContent.trim() : 'Table') + ' table ' + (i + 1) + ', scrolls sideways'); } });
};
A.CHG['staff-view'] = function (t) { setViewer(t.value); A.render(false); A.toast('Now viewing as ' + personById(t.value).name + '.'); };

/* ---------- shell ---------- */
A.views.staff = {};
A.shell.staff = function () {
  const S = A.S, cur = A.route.split('-')[1] || 'today', m = viewer();
  if (!m) {
    return '<main class="wrap" style="padding:48px 20px"><div class="empty"><h2>No staff yet</h2><p>Invite your crew from the manager portal and each person gets their own portal here.</p><button type="button" class="btn btn-primary" data-act="go" data-id="manager-team">Invite your team</button></div></main>';
  }
  const nav = STAFF_NAV.filter(function (n) { return !n[3] || canDo(m, n[3]); });
  const mineOpen = S.tasks.filter(function (t) { return t.status !== 'done' && t.to === m.id && t.due <= TODAY_S; }).length, issues = S.wo.filter(function (w) { return w.status !== 'done' && w.to === m.id; }).length;
  const pf = S.pf, ranchBlock = pf && pf.order.length > 1 ?
    '<div class="rsw"><label for="rsw-sel">Property</label><select id="rsw-sel" data-chg="ranch-switch" aria-label="Switch property">' + allRanchStates().map(function (st) { return '<option value="' + st.ranch.id + '"' + (st.ranch.id === S.ranch.id ? ' selected' : '') + '>' + esc(st.ranch.name) + '</option>'; }).join('') + '</select></div>' :
    '<div style="padding:0 12px 12px"><div style="color:#9FB8A7;font-size:12px;text-transform:uppercase;letter-spacing:.05em;font-weight:700">Property</div><div style="color:#fff;font-weight:700">' + esc(S.ranch.name) + '</div></div>';
  const side = '<nav class="side" aria-label="Property staff navigation"><div class="logo-row">' + logo(true) + '</div>' + ranchBlock +
    nav.map(function (n) {
      return '<button type="button" class="n" data-act="go" data-id="staff-' + n[0] + '"' + (cur === n[0] ? ' aria-current="page"' : '') + '>' + ic(n[2], 20) + ' ' + n[1] + (n[0] === 'tasks' && mineOpen ? '<span class="cnt" aria-label="' + mineOpen + ' due">' + mineOpen + '</span>' : '') + (n[0] === 'issues' && issues ? '<span class="cnt" aria-label="' + issues + ' assigned to you">' + issues + '</span>' : '') + '</button>';
    }).join('') + '<div class="who"><strong style="color:#fff">' + esc(m.name) + '</strong><br>' + esc(m.role) + ' · ' + esc(S.ranch.name) + '</div></nav>';
  const top = '<div class="mgrtop stafftop"><div class="demo-as"><label for="vs-sel" class="small">Demo: view as</label><select id="vs-sel" data-chg="staff-view">' + staffPeople().map(function (p) { return '<option value="' + p.id + '"' + (p.id === m.id ? ' selected' : '') + '>' + esc(p.name) + ' · ' + esc(p.role) + '</option>'; }).join('') + '</select></div>' +
    (m.seat === 'admin' ? '<button type="button" class="btn btn-sm" data-act="go" data-id="manager-dashboard">Open manager view</button>' : '') + A.bellHtml('staff') + '</div>';
  const views = A.views.staff, inner = (views[cur] || views.today)();
  return '<div class="portal">' + side + '<main class="main">' + top + inner + '</main></div>';
};

/* ---------- today ---------- */
function shiftToday(m) { const w = A.S.sched[m.id] || []; return w[weekDates().indexOf(TODAY_S)] || 'off'; }
function clockCard(m) {
  const inn = m.inAt != null, sh = SHIFTS[shiftToday(m)];
  return '<div class="clockcard' + (inn ? ' on' : '') + '"><div><div class="small">' + (inn ? 'Clocked in since ' + fmtMin(m.inAt) : 'Not clocked in') + '</div><div class="big">' + (inn ? hrsText(NOW_MIN - m.inAt) : '0h 00m') + '</div><div class="small">Today: ' + sh[0] + (sh[1] ? ' · ' + sh[1] : '') + '</div></div>' +
    '<button type="button" class="btn btn-lg ' + (inn ? 'btn-light' : 'btn-yellow') + '" data-act="clock-toggle">' + ic('clock', 18) + ' ' + (inn ? 'Clock out' : 'Clock in') + '</button></div>';
}
A.ACT['clock-toggle'] = function () {
  const S = A.S, m = viewer(); if (!m) return;
  if (m.inAt == null) { m.inAt = NOW_MIN; A.render(false); A.toast('Clocked in at ' + fmtMin(NOW_MIN) + '.'); return; }
  const out = Math.max(NOW_MIN, m.inAt + 240); S.clock.push({ id: 'c' + Date.now(), pid: m.id, date: TODAY_S, inn: m.inAt, out: out });
  const mins = out - m.inAt; m.inAt = null; A.render(false); A.toast('Clocked out. ' + hrsText(mins) + ' logged for today.');
};
function daysSince(d) { return d ? Math.round((pd(TODAY_S) - pd(d)) / 86400000) : 99; }
function stFeeders() { return A.S.pins.filter(function (p) { return p.type === 'feeder'; }); }
function weatherCard() {
  return '<div class="card wx"><div class="row between row-wrap"><h3>' + ic('map', 18) + ' ' + esc(A.S.ranch.town) + ' area, today</h3><span class="xs muted">Sample weather</span></div><div class="wxrow"><div><strong class="wxt">71°F</strong><div class="small muted">Sunny, wind SE 9 mph</div></div><div><strong>5:38 PM</strong><div class="small muted">Sunset</div></div><div><strong>38°F Friday</strong><div class="small muted">Cold front arrives Thursday night</div></div><div><strong>Good</strong><div class="small muted">Feeders: run the timers before the front</div></div></div></div>';
}
function stToday() {
  const S = A.S, m = viewer(), w = weekDates(), ix = w.indexOf(TODAY_S);
  const mine = S.tasks.filter(function (t) { return t.status !== 'done' && (t.to === m.id || t.to === 'any' || !t.to) && t.due <= TODAY_S; }).sort(taskSort);
  const low = stFeeders().filter(function (p) { return (S.rounds[p.id] || { level: 100 }).level <= 25; }), lowS = S.supplies.filter(function (x) { return x.qty <= x.min; });
  const late = S.tasks.filter(function (t) { return t.status !== 'done' && t.to === m.id && t.due < TODAY_S; }), hi = S.wo.filter(function (x) { return x.status !== 'done' && x.pri === 'high'; });
  const arrivals = S.visits.filter(function (v) { return visitDays(v).indexOf(TODAY_S) >= 0; });
  const inNow = S.checkins.length;
  const alerts = [];
  low.forEach(function (p) { alerts.push([p.name + ' is at ' + S.rounds[p.id].level + '%', 'Log a refill under Rounds.', 'staff-rounds']); });
  lowS.forEach(function (x) { alerts.push([x.name + ' is low', x.qty + ' ' + x.unit + ' left.', 'staff-supplies']); });
  late.forEach(function (t) { alerts.push(['Overdue: ' + t.title, 'Was due ' + fmtD(t.due) + '.', 'staff-tasks']); });
  hi.forEach(function (x) { alerts.push(['High priority: ' + x.title, x.to ? 'Assigned to ' + esc((personById(x.to) || { name: 'the crew' }).name) + '.' : 'Nobody has taken it yet.', 'staff-issues']); });
  const kp = '<div class="kpis"><div class="kpi"><div class="k">My tasks due</div><div class="v">' + mine.length + '</div><div class="s">Today and overdue</div></div><div class="kpi"><div class="k">Feeders low</div><div class="v">' + low.length + '</div><div class="s">At 25% or less</div></div>' +
    '<div class="kpi"><div class="k">On the property now</div><div class="v">' + inNow + '</div><div class="s">' + arrivals.length + ' hunting today</div></div><div class="kpi"><div class="k">Open issues</div><div class="v">' + S.wo.filter(function (x) { return x.status !== 'done'; }).length + '</div><div class="s">' + hi.length + ' high priority</div></div></div>';
  const qa = [['wo-new', 'Report an issue', 'info', 'act'], ['staff-rounds', 'Log a feeder fill', 'feeder', 'go'], ['staff-gate', 'Gate and arrivals', 'fence', 'go'], ['staff-board', 'Post to the team', 'chat', 'go'], ['staff-supplies', 'Request supplies', 'broom', 'go'], ['to-open', 'Request time off', 'calendar', 'act']];
  const qaH = '<div class="qa">' + qa.map(function (q) { return '<button type="button" class="qa-b" data-act="' + (q[3] === 'go' ? 'go' : q[0]) + '"' + (q[3] === 'go' ? ' data-id="' + q[0] + '"' : '') + '>' + ic(q[2], 24) + '<span>' + q[1] + '</span></button>'; }).join('') + '</div>';
  const taskList = '<div class="card"><div class="row between row-wrap"><h3>Your list for today</h3><button type="button" class="btn btn-ghost btn-sm" data-act="go" data-id="staff-tasks">All my tasks ' + ic('arrow', 14) + '</button></div>' + (mine.length ? '<ul class="feed mt8">' + mine.slice(0, 5).map(function (t) {
    const pin = t.pin ? pinById(t.pin) : null;
    return '<li><div class="grow"><strong>' + esc(t.title) + '</strong><div class="small ' + (t.due < TODAY_S ? 'late' : 'muted') + '">' + (t.due < TODAY_S ? 'Overdue · ' : '') + esc(t.cat) + (pin ? ' · ' + esc(pin.name) : '') + (t.to === 'any' || !t.to ? ' · open to anyone' : '') + '</div></div><button type="button" class="btn btn-sm btn-primary" data-act="task-move" data-id="' + t.id + '" data-v="done">Done<span class="sr"> with ' + esc(t.title) + '</span></button></li>'; }).join('') + '</ul>' : '<p class="small muted mt8">You are all caught up. Check the team board or lend a hand under My tasks.</p>') + '</div>';
  const arr = '<div class="card"><div class="row between row-wrap"><h3>Hunters on the property today</h3><button type="button" class="btn btn-ghost btn-sm" data-act="go" data-id="staff-gate">Gate ' + ic('arrow', 14) + '</button></div>' + (arrivals.length ? '<ul class="feed mt8">' + arrivals.map(function (v) {
    const here = S.checkins.some(function (c) { return c.mid === v.mid; });
    return '<li><div class="grow"><strong>' + esc(memName(v.mid)) + '</strong><div class="small muted">' + esc(standName(v.stand)) + ' · through ' + fmtD(visitDays(v).slice(-1)[0]) + '</div></div>' + (here ? badge('b-ok', 'On the property') : badge('b-warn', 'Expected')) + '</li>'; }).join('') + '</ul>' : '<p class="small muted mt8">Nobody is scheduled today.</p>') + '</div>';
  let extra = '';
  if (m.role === 'Guide') {
    const dh = (S.dayBookings || []).filter(function (b) { return b.date >= TODAY_S; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    extra = '<div class="card mt16"><h3>' + ic('target', 18) + ' Your day hunts</h3>' + (dh.length ? '<ul class="feed mt8">' + dh.map(function (b) { return '<li><div class="grow"><strong>' + esc(b.name) + '</strong><div class="small muted">' + fmtD(b.date) + ' · ' + b.n + ' hunter' + (b.n > 1 ? 's' : '') + (b.note ? ' · ' + esc(b.note) : '') + '</div></div>' + (b.status === 'confirmed' ? badge('b-ok', 'Confirmed') : badge('b-warn', 'Pending')) + '</li>'; }).join('') + '</ul>' : '<p class="small muted mt8">No day hunts booked.</p>') + '</div>';
  } else if (m.role === 'Housekeeping') {
    const cl = (S.cleanings || []).filter(function (c) { return c.status !== 'done'; });
    extra = '<div class="card mt16"><h3>' + ic('broom', 18) + ' Lodge and service requests</h3>' + (cl.length ? '<ul class="feed mt8">' + cl.map(function (c) { return '<li><div class="grow"><strong>' + esc(c.service) + '</strong><div class="small muted">Requested for ' + fmtD(c.date) + '</div></div>' + (c.status === 'requested' ? '<button type="button" class="btn btn-sm btn-primary" data-act="clean-step" data-id="' + c.id + '" data-v="scheduled">Confirm crew</button>' : '<button type="button" class="btn btn-sm btn-primary" data-act="clean-step" data-id="' + c.id + '" data-v="done">Mark done</button>') + '</li>'; }).join('') + '</ul>' : '<p class="small muted mt8">No requests from hunters. Upcoming arrivals: ' + (S.visits.filter(function (v) { return v.date > TODAY_S && v.date <= addDays(TODAY_S, 4); }).map(function (v) { return esc(memName(v.mid)) + ' on ' + fmtD(v.date); }).join(', ') || 'none this week') + '.</p>') + '</div>';
  } else if (canDo(m, 'assign')) {
    const inn = staffPeople().filter(function (p) { return p.inAt != null; });
    extra = '<div class="card mt16"><h3>' + ic('users', 18) + ' Your crew right now</h3><p class="small mt8 mb0">' + (inn.length ? inn.map(function (p) { return '<strong>' + esc(p.name) + '</strong> since ' + fmtMin(p.inAt); }).join(' · ') : 'Nobody is clocked in.') + '</p><div class="row row-wrap mt8"><button type="button" class="btn btn-sm" data-act="task-new">' + ic('plus', 14) + ' Assign a task</button><button type="button" class="btn btn-sm" data-act="go" data-id="staff-tasks">See everyone\'s tasks</button></div></div>';
  }
  const pin = S.board.filter(function (b) { return b.pin; })[0];
  const weekStrip = '<div class="card mt16"><h3>Your week</h3><div class="wkstrip mt8">' + w.map(function (d, i) { const c = (S.sched[m.id] || [])[i] || 'off'; return '<div class="wkd' + (i === ix ? ' today' : '') + '"><span class="small muted">' + DOWS[pd(d).getDay()] + ' ' + pd(d).getDate() + '</span><strong class="sh-' + c + '">' + SHIFTS[c][0] + '</strong></div>'; }).join('') + '</div></div>';
  const hr = new Date().getHours();
  return pagehead('Hello, ' + esc(firstName(m.name)), esc(m.role) + ' · ' + esc(S.ranch.name) + ' · ' + fmtD(TODAY_S)) + clockCard(m) +
    (pin ? '<div class="note note-blue" style="margin:16px 0">' + ic('chat', 18) + '<span class="grow"><strong>' + esc(pin.from) + ' (pinned):</strong> ' + esc(pin.text) + '</span></div>' : '') +
    qaH + kp + (alerts.length ? '<div class="card mb16" style="margin-bottom:16px"><h3>' + ic('bell', 18) + ' Needs attention</h3><ul class="feed mt8">' + alerts.slice(0, 5).map(function (a) { return '<li><div class="grow"><strong>' + esc(a[0]) + '</strong><div class="small muted">' + esc(a[1]) + '</div></div><button type="button" class="btn btn-sm" data-act="go" data-id="' + a[2] + '">Open</button></li>'; }).join('') + '</ul></div>' : '') +
    '<div class="grid2">' + taskList + arr + '</div>' + extra + '<div class="grid2 mt16">' + weatherCard() + weekStrip.replace('card mt16', 'card') + '</div>';
}
A.views.staff.today = stToday;

/* ---------- my tasks ---------- */
A.CHG['st-filter'] = function (t) { A.S.stFilter = t.value; A.render(false); };
A.views.staff.tasks = function () {
  const S = A.S, m = viewer(), F = S.stFilter || 'mine', canAll = canDo(m, 'assign');
  const list = S.tasks.filter(function (t) { return F === 'all' ? true : F === 'open' ? (!t.to || t.to === 'any') : t.to === m.id; });
  const open = S.tasks.filter(function (t) { return (!t.to || t.to === 'any') && t.status !== 'done'; }).length;
  return pagehead('My tasks', F === 'mine' ? 'What is assigned to you. Start it, add a note, mark it done.' : F === 'open' ? 'Jobs open to anyone. Take one to make it yours.' : 'Every task on the property.', canAll ? '<button type="button" class="btn btn-primary" data-act="task-new">' + ic('plus', 16) + ' New task</button>' : '') +
    '<div class="row row-wrap mb16" style="margin-bottom:16px"><label class="small muted" for="st-f">Show</label><select id="st-f" data-chg="st-filter" style="width:auto;min-width:220px"><option value="mine"' + (F === 'mine' ? ' selected' : '') + '>Assigned to me</option><option value="open"' + (F === 'open' ? ' selected' : '') + '>Open to anyone (' + open + ')</option>' + (canAll ? '<option value="all"' + (F === 'all' ? ' selected' : '') + '>Everyone\'s tasks</option>' : '') + '</select></div>' + taskBoard(list, 'staff');
};

/* ---------- rounds ---------- */
A.CHG['rd-level'] = function (t) { const r = A.S.rounds[t.dataset.id] = A.S.rounds[t.dataset.id] || {}; r.level = parseInt(t.value, 10); r.checked = TODAY_S; A.render(false); A.toast('Level saved.'); };
A.ACT['rd-fill'] = function (t) {
  const S = A.S, p = pinById(t.dataset.id), r = S.rounds[p.id] = S.rounds[p.id] || {}, m = viewer(), feed = S.supplies.filter(function (x) { return x.id === (p.id === 'p8' ? 'sp1' : 'sp2'); })[0];
  r.level = 100; r.checked = TODAY_S; r.lastFill = 'Today ' + fmtMin(NOW_MIN) + (m ? ' by ' + firstName(m.name) : '');
  let msg = p.name + ' filled to 100%.';
  if (feed) { const was = feed.qty; feed.qty = Math.max(0, feed.qty - 1); msg += ' One bag of ' + feed.name.toLowerCase() + ' used, ' + feed.qty + ' left.'; if (was > feed.min && feed.qty <= feed.min) { A.notify('manager', 'Tasks and work orders', feed.name + ' is low', 'Down to ' + feed.qty + ' ' + feed.unit + ' after a refill at ' + p.name + '.', 'manager-supplies'); msg += ' The manager was told it is low.'; } }
  A.render(false); A.toast(msg);
};
A.ACT['rd-check'] = function (t) { const r = A.S.rounds[t.dataset.id] = A.S.rounds[t.dataset.id] || {}; r.checked = TODAY_S; A.render(false); A.toast('Marked checked today.'); };
A.ACT['rd-problem'] = function (t) { A.openModal('newwo', { pin: t.dataset.id }); };
A.views.staff.rounds = function () {
  const S = A.S, fd = stFeeders(), others = S.pins.filter(function (p) { return p.type !== 'feeder' && p.type !== 'gate'; });
  const doneToday = fd.concat(others).filter(function (p) { return (S.rounds[p.id] || {}).checked === TODAY_S; }).length, total = fd.length + others.length;
  const when = function (d) { const n = daysSince(d); return n === 0 ? 'Checked today' : n === 1 ? 'Checked yesterday' : d ? 'Checked ' + n + ' days ago' : 'Never checked'; };
  const feeders = fd.map(function (p) {
    const r = S.rounds[p.id] || { level: 100 }, lv = r.level == null ? 100 : r.level, low = lv <= 25;
    return '<div class="card fcard' + (low ? ' low' : '') + '"><div class="row between"><h3>' + esc(p.name) + '</h3>' + (low ? badge('b-bad', 'Low') : lv <= 50 ? badge('b-warn', 'Half') : badge('b-ok', 'Good')) + '</div>' +
      '<div class="lvl mt8" role="img" aria-label="' + lv + ' percent full"><i style="height:' + lv + '%"></i><b>' + lv + '%</b></div><div class="small muted mt8">' + when(r.checked) + (r.lastFill ? ' · Last fill: ' + esc(r.lastFill) : '') + '</div>' +
      '<div class="field mt8"><label class="f" for="lv-' + p.id + '">Level</label><select id="lv-' + p.id + '" data-chg="rd-level" data-id="' + p.id + '">' + [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100].map(function (v) { return '<option value="' + v + '"' + (v === lv ? ' selected' : '') + '>' + v + '%</option>'; }).join('') + '</select></div>' +
      '<div class="row row-wrap"><button type="button" class="btn btn-primary btn-sm" data-act="rd-fill" data-id="' + p.id + '">' + ic('check', 14) + ' Log refill</button><button type="button" class="btn btn-sm" data-act="rd-problem" data-id="' + p.id + '">Report a problem</button></div></div>';
  }).join('');
  const rows = others.map(function (p) {
    const r = S.rounds[p.id] || {};
    return '<tr><td><strong>' + esc(p.name) + '</strong><div class="small muted">' + esc(({ blind: 'Blind', stand: 'Stand', camera: 'Trail camera' })[p.type] || p.type) + '</div></td><td>' + (r.checked === TODAY_S ? badge('b-ok', 'Checked today') : '<span class="small muted">' + when(r.checked) + '</span>') + '</td><td><div class="row row-wrap">' + (r.checked === TODAY_S ? '' : '<button type="button" class="btn btn-sm btn-primary" data-act="rd-check" data-id="' + p.id + '">Mark checked<span class="sr"> at ' + esc(p.name) + '</span></button>') + '<button type="button" class="btn btn-sm" data-act="rd-problem" data-id="' + p.id + '">Report a problem<span class="sr"> at ' + esc(p.name) + '</span></button></div></td></tr>';
  }).join('');
  return pagehead('Rounds', 'Feeders, blinds, stands and cameras. A refill here updates feed counts and tells the manager when you run low.') +
    '<div class="card mb16" style="margin-bottom:16px"><div class="row between"><strong>Today\'s rounds</strong><span class="small muted">' + doneToday + ' of ' + total + ' checked</span></div><div class="meter mt8" aria-hidden="true"><i style="width:' + Math.round(doneToday / total * 100) + '%"></i></div></div>' +
    '<h2 class="h3">Feeders</h2><div class="fgrid">' + feeders + '</div><div class="card mt24"><h3>Blinds, stands and cameras</h3><div class="tblwrap mt8"><table class="tbl"><thead><tr><th scope="col">Spot</th><th scope="col">Last check</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
};

/* ---------- gate and arrivals ---------- */
A.ACT['gate-lock'] = function (t) {
  const S = A.S, g = S.gates[t.dataset.id] = S.gates[t.dataset.id] || { locked: true }, m = viewer();
  g.locked = !g.locked; g.by = m ? m.name : 'Staff'; g.at = fmtMin(NOW_MIN); A.render(false); A.toast(pinById(t.dataset.id).name + (g.locked ? ' locked.' : ' unlocked. Remember to lock it again.'));
};
A.ACT['gate-in'] = function (t) {
  const S = A.S, v = S.visits.filter(function (x) { return x.id === t.dataset.id; })[0]; if (!v) return;
  const taken = S.checkins.map(function (c) { return c.stand; }); let stand = v.stand; if (stand === 'any') stand = STAND_IDS.filter(function (x) { return taken.indexOf(x) < 0; })[0] || 'p1';
  S.checkins.push({ mid: v.mid, stand: stand, time: fmtMin(NOW_MIN), guests: 0 });
  A.notify('manager', 'Visits and check-ins', memName(v.mid) + ' was checked in at ' + standName(stand), 'Checked in at ' + fmtMin(NOW_MIN) + ' by ' + (viewer() ? viewer().name : 'staff') + '.', 'manager-roster');
  A.render(false); A.toast(memName(v.mid) + ' checked in at ' + standName(stand) + '.');
};
A.ACT['gate-out'] = function (t) {
  const S = A.S, i = S.checkins.map(function (c) { return c.mid; }).indexOf(t.dataset.id); if (i < 0) return; const c = S.checkins.splice(i, 1)[0];
  S.checkLog.unshift({ name: memName(c.mid), stand: c.stand, date: 'Nov 25', inn: c.time, out: fmtMin(NOW_MIN) }); A.render(false); A.toast(memName(c.mid) + ' checked out.');
};
A.ACT['gate-verify'] = function (t) { const g = A.S.guests.filter(function (x) { return x.id === t.dataset.id; })[0]; if (g) { g.verified = !g.verified; A.render(false); A.toast(g.verified ? 'ID verified for ' + g.guest + '.' : 'Verification cleared.'); } };
A.views.staff.gate = function () {
  const S = A.S, m = viewer(), contacts = canDo(m, 'contacts');
  const gates = S.pins.filter(function (p) { return p.type === 'gate'; }).map(function (p) {
    const g = S.gates[p.id] || { locked: true };
    return '<div class="card gcard ' + (g.locked ? 'locked' : 'open') + '"><div class="row between"><h3>' + esc(p.name) + '</h3>' + (g.locked ? badge('b-ok', ic('lock', 12) + ' Locked') : badge('b-warn', 'Unlocked')) + '</div><div class="small muted mt8">' + (g.by ? 'Last changed by ' + esc(g.by) + ' · ' + esc(g.at) : 'No changes logged') + '</div><button type="button" class="btn btn-block mt8" data-act="gate-lock" data-id="' + p.id + '">' + (g.locked ? 'Unlock the gate' : 'Lock the gate') + '</button></div>';
  }).join('');
  const expected = S.visits.filter(function (v) { return visitDays(v).indexOf(TODAY_S) >= 0 && !S.checkins.some(function (c) { return c.mid === v.mid; }); });
  const tomorrow = S.visits.filter(function (v) { return v.date === addDays(TODAY_S, 1); });
  const mem = function (id) { const x = memById(id); return contacts && x ? '<div class="small muted">' + esc(x.email) + '</div>' : ''; };
  const here = '<div class="card"><h3>On the property now (' + S.checkins.length + ')</h3>' + (S.checkins.length ? '<ul class="feed mt8">' + S.checkins.map(function (c) { return '<li><div class="grow"><strong>' + esc(memName(c.mid)) + '</strong><div class="small muted">' + esc(standName(c.stand)) + ' · in at ' + esc(c.time) + (c.guests ? ' · ' + c.guests + ' guest' + (c.guests > 1 ? 's' : '') : '') + '</div>' + mem(c.mid) + '</div><button type="button" class="btn btn-sm" data-act="gate-out" data-id="' + c.mid + '" aria-label="Check out ' + esc(memName(c.mid)) + '">Check out</button></li>'; }).join('') + '</ul>' : '<p class="small muted mt8">Nobody is checked in.</p>') + '</div>';
  const exp = '<div class="card"><h3>Expected today (' + expected.length + ')</h3>' + (expected.length ? '<ul class="feed mt8">' + expected.map(function (v) { return '<li><div class="grow"><strong>' + esc(memName(v.mid)) + '</strong><div class="small muted">' + esc(standName(v.stand)) + (v.note ? ' · ' + esc(v.note) : '') + '</div>' + mem(v.mid) + '</div><button type="button" class="btn btn-sm btn-primary" data-act="gate-in" data-id="' + v.id + '" aria-label="Check in ' + esc(memName(v.mid)) + '">Check in</button></li>'; }).join('') + '</ul>' : '<p class="small muted mt8">Everyone expected is here.</p>') +
    (tomorrow.length ? '<h4 class="mt16">Tomorrow</h4><p class="small mb0">' + tomorrow.map(function (v) { return esc(memName(v.mid)) + ' (' + esc(standName(v.stand)) + ')'; }).join(' · ') + '</p>' : '') + '</div>';
  const guests = '<div class="card mt16"><h3>Guest passes to verify</h3>' + (S.guests.length ? '<ul class="feed mt8">' + S.guests.map(function (g) { return '<li><div class="grow"><strong>' + esc(g.guest) + '</strong><div class="small muted">Guest of ' + esc(memName(g.mid)) + ' · ' + fmtD(g.date) + ' · ' + (g.status === 'approved' ? 'approved' : 'waiting on the manager') + '</div></div>' + (g.waiver === 'signed' ? badge('b-ok', 'Waiver signed') : badge('b-warn', 'No waiver')) + (g.status === 'approved' ? '<button type="button" class="btn btn-sm" data-act="gate-verify" data-id="' + g.id + '" aria-pressed="' + !!g.verified + '">' + (g.verified ? 'ID verified' : 'Verify ID') + '</button>' : '') + '</li>'; }).join('') + '</ul>' : '<p class="small muted mt8">No guest passes.</p>') + '</div>';
  const log = '<div class="card mt16"><h3>Gate log</h3><div class="tblwrap mt8"><table class="tbl"><thead><tr><th scope="col">Who</th><th scope="col">Stand</th><th scope="col">Date</th><th scope="col">In</th><th scope="col">Out</th></tr></thead><tbody>' + S.checkLog.slice(0, 6).map(function (l) { return '<tr><td>' + esc(l.name) + '</td><td>' + esc(standName(l.stand)) + '</td><td>' + esc(l.date) + '</td><td>' + esc(l.inn) + '</td><td>' + esc(l.out) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
  return pagehead('Gate and arrivals', 'Lock the gates, check hunters in and out, and verify guests.') + (contacts ? '' : '<div class="note mb16" style="margin-bottom:16px">' + ic('lock', 18) + '<span>Hunter contact details are limited to foremen and guides.</span></div>') + '<div class="grid2 gates">' + gates + '</div><div class="grid2 mt16">' + here + exp + '</div>' + guests + log;
};

/* ---------- issues ---------- */
A.views.staff.issues = function () {
  const S = A.S, m = viewer(), open = S.wo.filter(function (w) { return w.status !== 'done'; }).sort(function (a, b) { return (a.pri === 'high' ? 0 : 1) - (b.pri === 'high' ? 0 : 1); }), done = S.wo.filter(function (w) { return w.status === 'done'; }).slice(0, 3);
  const reqs = (S.cleanings || []).filter(function (c) { return c.status !== 'done'; });
  return pagehead('Issues', 'Report what is broken. Take one on, work it, and close it with what it cost.', '<button type="button" class="btn btn-primary" data-act="wo-new">' + ic('plus', 16) + ' Report an issue</button>') +
    (open.length ? '<ul class="tk-list wo-grid">' + open.map(function (w) { return woCard(w, 'staff'); }).join('') + '</ul>' : '<div class="empty">No open issues.</div>') +
    (reqs.length ? '<div class="card mt24"><h3>Hunter service requests</h3><ul class="feed mt8">' + reqs.map(function (c) { return '<li><div class="grow"><strong>' + esc(c.service) + '</strong><div class="small muted">' + esc(memName(c.mid)) + ' · ' + fmtD(c.date) + '</div></div><button type="button" class="btn btn-sm btn-primary" data-act="clean-step" data-id="' + c.id + '" data-v="' + (c.status === 'requested' ? 'scheduled' : 'done') + '">' + (c.status === 'requested' ? 'Confirm crew' : 'Mark done') + '</button></li>'; }).join('') + '</ul></div>' : '') +
    (done.length ? '<h2 class="h3 mt24">Recently fixed</h2><ul class="tk-list wo-grid">' + done.map(function (w) { return woCard(w, 'staff'); }).join('') + '</ul>' : '');
};

/* ---------- supplies ---------- */
A.views.staff.supplies = function () {
  const m = viewer();
  return pagehead('Supplies', 'Tap minus when you use something. Ask for a restock before it runs out.') + supplyRows('staff') + (canDo(m, 'supplies') ? '' : '<p class="xs muted mt8">Foremen and housekeeping can mark a delivery received.</p>');
};

/* ---------- time clock ---------- */
A.ACT['to-open'] = function () { A.openModal('timeoff', {}); };
A.modals.timeoff = function () {
  return { html: '<h3 id="mtitle">Request time off</h3><p class="muted">Your manager approves it and you get a notification.</p><div class="grid2"><div class="field"><label class="f" for="to-f">First day</label><input id="to-f" type="date" value="' + addDays(TODAY_S, 7) + '"></div><div class="field"><label class="f" for="to-t">Last day</label><input id="to-t" type="date" value="' + addDays(TODAY_S, 7) + '"></div></div>' +
    '<div class="field"><label class="f" for="to-w">Reason (optional)</label><input id="to-w" type="text"></div><div id="to-e" class="small err-t" role="alert"></div><div class="modal-actions"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-act="to-send">Send request</button></div>' };
};
A.ACT['to-send'] = function () {
  const f = A.val('to-f'), t = A.val('to-t'), m = viewer(), e = document.getElementById('to-e');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f) || !/^\d{4}-\d{2}-\d{2}$/.test(t)) { e.textContent = 'Choose both dates.'; return; }
  if (t < f) { e.textContent = 'The last day cannot be before the first day.'; return; }
  A.S.timeoff.push({ id: 'to' + Date.now(), pid: m.id, from: f, to: t, why: A.val('to-w'), status: 'pending' });
  A.notify('manager', 'Team and schedule', m.name + ' requested time off', fmtD(f) + (t !== f ? ' to ' + fmtD(t) : '') + '. Approve under Team, Schedule.', 'manager-team');
  A.S.modal = null; A.render(false); A.toast('Request sent to your manager.');
};
A.views.staff.clock = function () {
  const S = A.S, m = viewer(), days = weekDates(), sched = S.sched[m.id] || [];
  const mins = days.map(function (d) { return minutesOn(m, d); }), tot = mins.reduce(function (a, b) { return a + b; }, 0), ot = Math.max(0, tot - 40 * 60), mine = S.timeoff.filter(function (x) { return x.pid === m.id; });
  return pagehead('Time clock', 'Your hours and your schedule. The manager approves the week.') + clockCard(m) +
    '<div class="kpis mt16"><div class="kpi"><div class="k">Hours this week</div><div class="v">' + (tot / 60).toFixed(1) + '</div><div class="s">' + (ot ? '<span class="late">' + (ot / 60).toFixed(1) + ' overtime</span>' : (Math.max(0, 40 - tot / 60)).toFixed(1) + ' to 40') + '</div></div><div class="kpi"><div class="k">Week status</div><div class="v" style="font-size:22px;padding-top:6px">' + (S.tsApproved ? badge('b-ok', 'Approved') : badge('b-warn', 'In progress')) + '</div><div class="s mt8">Manager approves on Sunday</div></div></div>' +
    '<div class="card"><h3>This week</h3><div class="tblwrap mt8"><table class="tbl ts"><thead><tr><th scope="col">Day</th>' + days.map(function (d) { return '<th scope="col" class="num">' + DOWS[pd(d).getDay()] + ' ' + pd(d).getDate() + '</th>'; }).join('') + '</tr></thead><tbody><tr><th scope="row">Scheduled</th>' + days.map(function (d, i) { const c = sched[i] || 'off'; return '<td class="num"><span class="small sh-' + c + '">' + SHIFTS[c][0] + '</span></td>'; }).join('') + '</tr><tr><th scope="row">Worked</th>' + mins.map(function (x) { return '<td class="num">' + (x ? hrsText(x) : '<span class="muted">·</span>') + '</td>'; }).join('') + '</tr></tbody></table></div><p class="xs muted mt8 mb0">Prototype: sample times. Clock out logs a sample shift.</p></div>' +
    '<div class="card mt16"><div class="row between row-wrap"><h3>Time off</h3><button type="button" class="btn btn-sm" data-act="to-open">' + ic('calendar', 14) + ' Request time off</button></div>' + (mine.length ? '<ul class="feed mt8">' + mine.map(function (x) { return '<li><div class="grow"><strong>' + fmtD(x.from) + (x.to !== x.from ? ' to ' + fmtD(x.to) : '') + '</strong><div class="small muted">' + esc(x.why || 'No reason given') + '</div></div>' + (x.status === 'pending' ? badge('b-warn', 'Waiting') : x.status === 'approved' ? badge('b-ok', 'Approved') : badge('b-mute', 'Declined')) + '</li>'; }).join('') + '</ul>' : '<p class="small muted mt8">No requests.</p>') + '</div>';
};

/* ---------- board, playbook, harvest ---------- */
A.views.staff.board = function () {
  const inn = staffPeople().filter(function (p) { return p.inAt != null; });
  return pagehead('Team board', 'Messages for everyone who works on the property.') + '<div class="grid2" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)"><div>' + boardHtml('staff') + '</div><div class="card"><h3>On the clock now</h3>' + (inn.length ? '<ul class="feed mt8">' + inn.map(function (p) { return '<li><span class="avatar" aria-hidden="true" style="width:32px;height:32px;font-size:12px">' + esc(initials(p.name)) + '</span><div class="grow"><strong>' + esc(p.name) + '</strong><div class="small muted">' + esc(p.role) + ' · since ' + fmtMin(p.inAt) + '</div></div></li>'; }).join('') + '</ul>' : '<p class="small muted mt8">Nobody is clocked in.</p>') + '</div></div>';
};
A.ACT['sop-ack'] = function (t) { const S = A.S, m = viewer(), a = S.acks[t.dataset.id] = S.acks[t.dataset.id] || []; if (a.indexOf(m.uid) < 0) a.push(m.uid); A.render(false); A.toast('Thanks. Saved as read.'); };
A.views.staff.playbook = function () {
  const S = A.S, m = viewer(), n = SOPS.filter(function (x) { return (S.acks[x.id] || []).indexOf(m.uid) >= 0; }).length, own = team().filter(function (p) { return p.seat === 'owner'; })[0];
  return pagehead('Playbook', 'The property rules and procedures. Read each one and tap that you have read it.') +
    '<div class="card mb16" style="margin-bottom:16px"><div class="row between"><strong>Your progress</strong><span class="small muted">' + n + ' of ' + SOPS.length + ' read</span></div><div class="meter mt8" aria-hidden="true"><i style="width:' + Math.round(n / SOPS.length * 100) + '%"></i></div></div>' +
    '<div class="sops">' + SOPS.map(function (x) { const ok = (S.acks[x.id] || []).indexOf(m.uid) >= 0; return '<div class="card sop"><div class="row between"><h3>' + esc(x.title) + '</h3>' + (ok ? badge('b-ok', ic('check', 12) + ' Read') : badge('b-warn', 'Not read')) + '</div><p class="mt8">' + esc(x.body) + '</p>' + (ok ? '' : '<button type="button" class="btn btn-sm btn-primary" data-act="sop-ack" data-id="' + x.id + '">I have read this<span class="sr">: ' + esc(x.title) + '</span></button>') + '</div>'; }).join('') + '</div>' +
    '<div class="card mt16"><h3>' + ic('shield', 18) + ' Emergency contacts</h3><p class="mt8 mb0"><strong>Emergency:</strong> 911, then your manager<br><strong>' + esc(own ? own.name : 'Manager') + ':</strong> ' + esc(own ? own.phone : '') + '<br><strong>Property radio:</strong> channel 2<br><strong>Nearest hospital:</strong> shown on the property map</p></div>';
};
A.views.staff.harvest = function () {
  const S = A.S, m = viewer(), today = S.harvests.filter(function (h) { return h.date === TODAY_S; });
  if (!canDo(m, 'harvest')) return pagehead('Harvest check-in', '') + '<div class="empty">Harvest check-in is turned on for foremen and guides. Ask your manager for access.</div>';
  const sp = S.ranch.species.concat(['Dove', 'Hog', 'Javelina']).filter(function (x, i, a) { return a.indexOf(x) === i; });
  return pagehead('Harvest check-in', 'Record a harvest at the skinning shed. It lands in the hunter\'s harvest log and the manager\'s report.') +
    '<div class="grid2"><div class="card"><h3>Log a harvest</h3><div class="field"><label class="f" for="hv-m">Hunter</label><select id="hv-m">' + S.members.map(function (x) { return '<option value="' + x.id + '">' + esc(x.name) + '</option>'; }).join('') + '</select></div>' +
    '<div class="grid2"><div class="field"><label class="f" for="hv-s">Species</label><select id="hv-s">' + sp.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select></div><div class="field"><label class="f" for="hv-q">How many</label><input id="hv-q" type="number" min="1" max="30" value="1"></div></div>' +
    '<div class="field"><label class="f" for="hv-d">Details</label><input id="hv-d" type="text" placeholder="Buck, 8 point"></div><div class="grid2"><div class="field"><label class="f" for="hv-w">Weight (lb, optional)</label><input id="hv-w" type="number" min="0"></div><div class="field"><label class="f" for="hv-t">Tag number (optional)</label><input id="hv-t" type="text"></div></div>' +
    '<div class="field"><label class="f" for="hv-st">Where</label><select id="hv-st"><option value="any">Not recorded</option>' + STAND_IDS.map(function (id) { return '<option value="' + id + '">' + esc(standName(id)) + '</option>'; }).join('') + '</select></div><div id="hv-e" class="small err-t" role="alert"></div><button type="button" class="btn btn-primary" data-act="hv-save">Save harvest</button></div>' +
    '<div class="card"><h3>Logged today (' + today.length + ')</h3>' + (today.length ? '<ul class="feed mt8">' + today.map(function (h) { return '<li><div class="grow"><strong>' + esc(memName(h.mid)) + '</strong><div class="small muted">' + h.qty + ' ' + esc(h.species.toLowerCase()) + (h.detail ? ' · ' + esc(h.detail) : '') + '</div></div></li>'; }).join('') + '</ul>' : '<p class="small muted mt8">Nothing logged yet today. Season total: ' + S.harvests.length + ' entries.</p>') + '</div></div>';
};
A.ACT['hv-save'] = function () {
  const S = A.S, q = parseInt(A.val('hv-q'), 10), e = document.getElementById('hv-e');
  if (!q || q < 1) { e.textContent = 'Enter how many.'; return; }
  const w = A.val('hv-w'), tag = A.val('hv-t'), det = [A.val('hv-d'), w ? w + ' lb' : '', tag ? 'tag ' + tag : ''].filter(Boolean).join(' · '), mid = A.val('hv-m'), sp = A.val('hv-s');
  S.harvests.unshift({ id: 'h' + Date.now(), mid: mid, date: TODAY_S, species: sp, qty: q, detail: det, stand: A.val('hv-st') });
  A.notify('manager', 'Harvests', memName(mid) + ': ' + q + ' ' + sp.toLowerCase() + ' checked in', 'Logged by ' + viewer().name + '.', 'manager-harvest');
  if (mid === ME.id) A.notify('member', 'Harvests', 'Your harvest was checked in', q + ' ' + sp.toLowerCase() + ' was recorded at the shed.', 'member-harvest');
  A.render(false); A.toast('Harvest saved for ' + memName(mid) + '.');
};
A.views.staff.notifications = function () { return notifPage('staff'); };
