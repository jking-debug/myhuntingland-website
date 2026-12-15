/* "Needs attention": a prioritized list (High, Medium, Low) of things to add or fix.
   Built from live data on both dashboards, so it empties as the work gets done.
   People can also add their own items. */

const PRI = { high: ['High', 'b-bad', 0], mid: ['Medium', 'b-warn', 1], low: ['Low', 'b-mute', 2] };
function todoList(who) { const S = A.S; if (!S.todo) S.todo = { manager: [], member: [] }; if (!S.todo[who]) S.todo[who] = []; return S.todo[who]; }
const plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : many); };

function managerItems() {
  const S = A.S, r = S.ranch, out = [], add = function (pri, title, why, go, btn, act) { out.push({ pri: pri, title: title, why: why, go: go, act: act, btn: btn }); };
  const pend = S.apps.filter(function (a) { return a.status === 'pending'; }).length, over = S.members.filter(function (m) { return m.status === 'overdue'; }).length, due = S.members.filter(function (m) { return m.status === 'due'; }).length, agr = S.members.filter(function (m) { return m.status === 'agreement'; }).length;
  const lateTasks = (S.tasks || []).filter(function (t) { return t.status !== 'done' && t.due < TODAY_S; }), hiWo = (S.wo || []).filter(function (w) { return w.status !== 'done' && w.pri === 'high'; }), unWo = (S.wo || []).filter(function (w) { return w.status !== 'done' && !w.to; });
  const low = (S.supplies || []).filter(function (x) { return x.qty <= x.min; });
  if (pend) add('high', plural(pend, 'application is', 'applications are') + ' waiting for your review', 'Applicants are waiting on you. Approve to send the agreement.', 'manager-applications', 'Review');
  if (over) add('high', plural(over, 'hunter is', 'hunters are') + ' overdue on dues', 'Send a reminder or a payment link today.', 'manager-payments', 'Open payments');
  if (!S.published && r.open > 0) add('high', 'You have ' + plural(r.open, 'open position', 'open positions') + ' and no live listing', 'Hunters cannot find or apply to you until a listing is published.', 'manager-listings', 'Create listing');
  hiWo.forEach(function (w) { add('high', 'High priority work order: ' + w.title, w.to ? 'Assigned and in progress. Check on it.' : 'Nobody is assigned yet.', 'manager-issues', 'Open'); });
  if (lateTasks.length) add('high', plural(lateTasks.length, 'task is', 'tasks are') + ' overdue', lateTasks.slice(0, 2).map(function (t) { return t.title; }).join('; '), 'manager-tasks', 'Open tasks');
  if (typeof chatTotalMgr === 'function' && chatTotalMgr()) add('mid', plural(chatTotalMgr(), 'unread crew message', 'unread crew messages'), 'Your crew is waiting on an answer.', 'manager-messages', 'Reply');
  if (due) add('mid', plural(due, 'hunter has', 'hunters have') + ' not paid 2027 dues', 'Early-bird pricing ends Dec 31. A reminder helps.', 'manager-payments', 'Send reminders');
  if (agr) add('mid', plural(agr, 'agreement is', 'agreements are') + ' waiting for a signature', 'Hunters cannot start until they sign.', 'manager-documents', 'See documents');
  if (unWo.length) add('mid', plural(unWo.length, 'work order has', 'work orders have') + ' no one assigned', unWo.slice(0, 2).map(function (w) { return w.title; }).join('; '), 'manager-issues', 'Assign');
  if (low.length) add('mid', plural(low.length, 'supply is', 'supplies are') + ' running low', low.slice(0, 3).map(function (x) { return x.name; }).join(', '), 'manager-supplies', 'Order');
  const seq = (r.updates && r.updates.length) ? r.updates[0].seq : 0;
  if (S.published && S.draft && S.draft.stage === 'done' && seq > (S.draft.upSeq || 0)) add('mid', 'Your listing text is behind your property record', 'You added property updates after the AI wrote it. Rewrite to include them.', 'manager-listings', 'Review listing');
  if ((r.photos || 0) < 8) add('low', 'Add more photos of the property (' + (r.photos || 0) + ' on file)', 'Hunters decide faster with more pictures.', 'manager-ranchinfo', 'Add photos');
  if (!(r.updates && r.updates.length)) add('low', 'Add this season\'s news to your property record', 'New blinds, acreage, game or a new price? Add it once and the marketplace and AI listing pick it up.', 'manager-ranchinfo', 'Add update');
  if (!S.published && r.open === 0) add('low', 'Nothing to list right now', 'When a spot opens, create a listing and it is live in minutes.', 'manager-listings', 'Listings');
  out.forEach(function (x) { x.sec = typeof MGR_STAFF_GO !== 'undefined' && MGR_STAFF_GO.indexOf(x.go) >= 0 ? 'staff' : 'hunters'; });
  return typeof curSec === 'function' ? out.filter(function (x) { return x.sec === curSec(); }) : out;
}
function memberItems() {
  const S = A.S, out = [], add = function (pri, title, why, go, btn, act) { out.push({ pri: pri, title: title, why: why, go: go, act: act, btn: btn }); };
  const myVisits = S.visits.filter(function (v) { return v.mid === ME.id && addDays(v.date, v.days - 1) >= TODAY_S; });
  const tasks = typeof myTasks === 'function' ? myTasks().filter(function (x) { return !x.t.done; }) : [];
  const unread = S.announcements.filter(function (a) { return a.isNew; }).length;
  if (!S.agreementSigned) add('high', 'Sign your 2027 membership agreement', 'Takes about a minute. You cannot book visits until it is signed.', '', 'Review and sign', 'sign');
  if (!S.paidAlex) add('mid', 'Pay your 2027 dues', 'Pay by Dec 31 to save ' + money(4200 - EARLY_PRICE) + ' with the early-bird rate. Due Jan 15.', '', 'Pay now', 'pay');
  if (!myVisits.length) add('mid', 'Book your next visit', 'You have no visit on the calendar yet.', '', 'Book a visit', 'visit-new');
  if (tasks.length) add('mid', plural(tasks.length, 'work-day task is', 'work-day tasks are') + ' assigned to you', tasks.slice(0, 2).map(function (x) { return x.t.text; }).join('; '), 'member-home', 'See tasks');
  if (unread) add('mid', plural(unread, 'new message', 'new messages') + ' from the property', 'Read the latest announcement.', 'member-messages', 'Read');
  if (!S.harvests.some(function (h) { return h.mid === ME.id; })) add('low', 'Log your harvest when you have one', 'Required by property rules within 24 hours.', 'member-harvest', 'Open harvest log');
  add('low', 'Look over the property rules and map', 'A quick read before your next trip keeps everyone safe.', 'member-documents', 'Open documents');
  return out;
}

function attnCard(who, auto) {
  const man = todoList(who).filter(function (t) { return !t.done && (who !== 'manager' || !t.sec || typeof curSec !== 'function' || t.sec === curSec()); }).map(function (t) { return { pri: t.pri, title: t.text, why: 'Added by you', manual: t.id }; });
  const all = auto.concat(man).sort(function (a, b) { return PRI[a.pri][2] - PRI[b.pri][2]; });
  const cnt = function (p) { return all.filter(function (x) { return x.pri === p; }).length; };
  const showAll = A.S.attnAll && A.S.attnAll[who], list = showAll ? all : all.slice(0, 6);
  const row = function (x) {
    return '<li class="attn-row"><span class="badge ' + PRI[x.pri][1] + '">' + PRI[x.pri][0] + '</span><div class="grow"><strong>' + esc(x.title) + '</strong><div class="small muted">' + esc(x.why) + '</div></div>' +
      (x.manual ? '<button type="button" class="btn btn-sm" data-act="attn-done" data-who="' + who + '" data-id="' + x.manual + '">' + ic('check', 14) + ' Done</button>' : x.act ? '<button type="button" class="btn btn-sm" data-act="' + x.act + '">' + esc(x.btn) + '</button>' : '<button type="button" class="btn btn-sm" data-act="go" data-id="' + x.go + '">' + esc(x.btn) + '</button>') + '</li>';
  };
  return '<div class="card attn mb16"><div class="row between row-wrap"><div><h3>' + (who === 'manager' ? 'Needs your attention' : 'Your to-do list') + '</h3><div class="small muted">Things to add or fix, most urgent first.</div></div><div class="row"><span class="badge b-bad">High ' + cnt('high') + '</span><span class="badge b-warn">Medium ' + cnt('mid') + '</span><span class="badge b-mute">Low ' + cnt('low') + '</span></div></div>' +
    (list.length ? '<ul class="attn-list mt8">' + list.map(row).join('') + '</ul>' : '<div class="note note-green mt16">' + ic('check', 16) + '<span>Nothing needs attention. You are all caught up.</span></div>') +
    (all.length > 6 ? '<button type="button" class="btn btn-ghost btn-sm mt8" data-act="attn-more" data-who="' + who + '">' + (showAll ? 'Show fewer' : 'Show all ' + all.length) + '</button>' : '') +
    '<div class="attn-add mt16"><label class="sr" for="at-' + who + '">Add your own item</label><input id="at-' + who + '" type="text" placeholder="Add your own item, for example: replace gate chain" data-inp="attn-text"><select id="ap-' + who + '" aria-label="Priority"><option value="high">High</option><option value="mid" selected>Medium</option><option value="low">Low</option></select><button type="button" class="btn btn-primary btn-sm" data-act="attn-add" data-who="' + who + '">Add</button></div></div>';
}
A.CHG['attn-text'] = function () { };
A.ACT['attn-add'] = function (t) {
  const who = t.dataset.who, txt = (A.val('at-' + who) || '').replace(/[<>]/g, ''); if (!txt) { A.toast('Type what needs to be added or fixed.'); return; }
  const sel = document.getElementById('ar-' + who), tgt = sel && sel.value && sel.value !== A.S.ranch.id && A.S.pf && A.S.pf.parked[sel.value] ? A.S.pf.parked[sel.value] : A.S;
  withState(tgt, function () { todoList(who); }); tgt.todo = tgt.todo || { manager: [], member: [] }; (tgt.todo[who] = tgt.todo[who] || []).push({ id: 't' + Date.now(), text: txt, pri: A.val('ap-' + who) || 'mid', done: false, sec: who === 'manager' && typeof curSec === 'function' ? curSec() : '' }); A.render(false); A.toast('Added to your list.');
};
A.ACT['attn-done'] = function (t) { const st = t.dataset.rid && A.S.pf && A.S.pf.parked[t.dataset.rid] ? A.S.pf.parked[t.dataset.rid] : A.S, it = withState(st, function () { return todoList(t.dataset.who); }).filter(function (x) { return x.id === t.dataset.id; })[0]; if (it) it.done = true; A.render(false); A.toast('Marked done.'); };
A.ACT['attn-more'] = function (t) { const S = A.S; S.attnAll = S.attnAll || {}; S.attnAll[t.dataset.who] = !S.attnAll[t.dataset.who]; A.render(false); };

/* Manager: the list lives on its own To-do page (not the ranch home page). The sidebar shows how many High items are open. */
/* Every property's items, grouped by property (the To-do list is sorted by ranch). */
function todoGroups() {
  const act = A.S;
  return (typeof scopedStates === 'function' ? scopedStates() : allRanchStates()).map(function (st) {
    return withState(st, function () {
      const man = todoList('manager').filter(function (t) { return !t.done && (!t.sec || t.sec === curSec()); }).map(function (t) { return { pri: t.pri, title: t.text, why: 'Added by you', manual: t.id }; });
      const all = managerItems().concat(man).sort(function (a, b) { return PRI[a.pri][2] - PRI[b.pri][2]; });
      return { id: st.ranch.id, name: st.ranch.name, items: all, active: st === act };
    });
  });
}
function attnRow(x, rid, active) {
  const btn = x.manual ? '<button type="button" class="btn btn-sm" data-act="attn-done" data-who="manager" data-rid="' + rid + '" data-id="' + x.manual + '">' + ic('check', 14) + ' Done</button>'
    : active ? '<button type="button" class="btn btn-sm" data-act="go" data-id="' + x.go + '">' + esc(x.btn) + '</button>'
    : '<button type="button" class="btn btn-sm" data-act="ranch-open" data-id="' + rid + '" data-route="' + x.go + '">' + esc(x.btn) + '</button>';
  return '<li class="attn-row"><span class="badge ' + PRI[x.pri][1] + '">' + PRI[x.pri][0] + '</span><div class="grow"><strong>' + esc(x.title) + '</strong><div class="small muted">' + esc(x.why) + '</div></div>' + btn + '</li>';
}
function mgrTodo() {
  const G = todoGroups(), many = G.length > 1, total = G.reduce(function (n, g) { return n + g.items.length; }, 0);
  const sub = (curSec() === 'staff' ? 'Everything to add or fix with your employees' : 'Everything to add or fix with your hunters') + (many ? ', sorted by property' : '') + ', most urgent first. ' + (total ? '' : 'You are all caught up.');
  if (!many) return pagehead('To-do list', sub) + attnCard('manager', managerItems());
  const cnt = function (p) { return G.reduce(function (n, g) { return n + g.items.filter(function (x) { return x.pri === p; }).length; }, 0); };
  const cards = G.map(function (g) {
    const hi = g.items.filter(function (x) { return x.pri === 'high'; }).length;
    return '<div class="card attn mb16"><div class="row between row-wrap"><div><h3>' + esc(g.name) + (g.active ? ' <span class="badge b-ok">Viewing now</span>' : '') + '</h3><div class="small muted">' + (g.items.length ? g.items.length + ' item' + (g.items.length > 1 ? 's' : '') + (hi ? ', ' + hi + ' high priority' : '') : 'Nothing needs attention here.') + '</div></div>' +
      (g.active ? '' : '<button type="button" class="btn btn-sm" data-act="ranch-open" data-id="' + g.id + '" data-route="manager-' + (curSec() === 'staff' ? 'staffhome' : 'dashboard') + '">Open ' + esc(g.name) + '</button>') + '</div>' +
      (g.items.length ? '<ul class="attn-list mt8">' + g.items.map(function (x) { return attnRow(x, g.id, g.active); }).join('') + '</ul>' : '<div class="note note-green mt16">' + ic('check', 16) + '<span>All caught up.</span></div>') + '</div>';
  }).join('');
  const add = '<div class="card attn"><h3>Add your own item</h3><div class="attn-add mt8"><label class="sr" for="ar-manager">Property</label><select id="ar-manager" aria-label="Property">' + G.map(function (g) { return '<option value="' + g.id + '"' + (g.active ? ' selected' : '') + '>' + esc(g.name) + '</option>'; }).join('') + '</select>' +
    '<label class="sr" for="at-manager">Add your own item</label><input id="at-manager" type="text" placeholder="Add your own item, for example: replace gate chain" data-inp="attn-text"><select id="ap-manager" aria-label="Priority"><option value="high">High</option><option value="mid" selected>Medium</option><option value="low">Low</option></select><button type="button" class="btn btn-primary btn-sm" data-act="attn-add" data-who="manager">Add</button></div></div>';
  return pagehead('To-do list', sub, '<span class="badge b-bad">High ' + cnt('high') + '</span><span class="badge b-warn">Medium ' + cnt('mid') + '</span><span class="badge b-mute">Low ' + cnt('low') + '</span>') + cards + add;
}
A.views.manager.todo = mgrTodo;
MGR_NAV.push(['todo', 'To-do list', 'check']);
if (typeof _navOrder !== 'undefined') { _navOrder.splice(_navOrder.indexOf('dashboard') + 1, 0, 'todo'); MGR_NAV.sort(function (a, b) { const x = _navOrder.indexOf(a[0]), y = _navOrder.indexOf(b[0]); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); }); }
const _shellTodo = A.shell.manager;
A.shell.manager = function () {
  let h = _shellTodo(); const hi = todoGroups().reduce(function (n, g) { return n + g.items.filter(function (x) { return x.pri === 'high'; }).length; }, 0);
  if (hi) h = h.replace(/(data-id="manager-todo"[^>]*>[\s\S]*?To-do list)/, '$1<span class="cnt" aria-label="' + hi + ' high priority">' + hi + '</span>');
  return h;
};
const _memAttn = A.views.member.home || memHome;
A.views.member.home = function () {
  const h = _memAttn(), card = attnCard('member', memberItems()), i = h.indexOf('<div class="grid2 mt24">');
  return i >= 0 ? h.slice(0, i) + '<div class="mt24">' + card + '</div>' + h.slice(i) : card + h;
};
