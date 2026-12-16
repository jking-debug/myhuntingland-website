/* Team messages: the main line between the ranch manager and each employee, plus "message everyone".
   Messages notify the other side (bell, plus email or text per their settings), show unread counts, and
   sit alongside tasks, work orders and the team board so nothing has to go through personal text threads. */

const CHAT_SEED = { u2: [['mgr', 'Carlos, the new Main Gate code arrives Nov 30. Please reprogram the keypad before Dec 1.', 1, 1], ['u2', 'Got it. I will do it Monday morning and confirm here.', 0, 1]], u4: [['mgr', 'The Back Gate latch is a day late. Can you get to it first thing tomorrow?', 1, 0]] };
(function () {
  const baseSeed = SEED;
  SEED = function () {
    const s = baseSeed(); s.chat = {}; s.chatAll = [];
    (s.team || []).forEach(function (p) { const m = CHAT_SEED[p.id]; if (m) s.chat[p.id] = m.map(function (x, i) { return { id: 'cs' + p.id + i, from: x[0], text: x[1], when: i === 0 ? 'Yesterday' : 'Today', rm: !!x[2], rs: !!x[3] }; }); });
    return s;
  };
})();

function chatOf(pid) { const S = A.S; if (!S.chat) S.chat = {}; return S.chat[pid] || (S.chat[pid] = []); }
const chatUnreadMgr = function (pid) { return chatOf(pid).filter(function (m) { return m.from !== 'mgr' && !m.rm; }).length; };
const chatUnreadStaff = function (pid) { return chatOf(pid).filter(function (m) { return m.from === 'mgr' && !m.rs; }).length; };
function chatTotalMgr() { return staffPeople().reduce(function (s, p) { return s + chatUnreadMgr(p.id); }, 0); }
function chatSel() { const S = A.S, ppl = staffPeople(); if (S.chatSel === 'all' || (S.chatSel && ppl.some(function (p) { return p.id === S.chatSel; }))) return S.chatSel; const u = ppl.filter(function (p) { return chatUnreadMgr(p.id); })[0] || ppl[0]; return u ? u.id : 'all'; }
const trunc = function (t) { return t.length > 90 ? t.slice(0, 90) + '…' : t; };
function bubbles(list, meIs) {
  return list.length ? list.map(function (m) { const mine = m.from === meIs; return '<div class="bub' + (mine ? ' me' : '') + '"><div class="small bub-h">' + (m.bc ? '<span class="badge b-info">To everyone</span> ' : '') + esc(m.when) + '</div>' + esc(m.text) + '</div>'; }).join('') : '<p class="muted small">No messages yet. Say hello below.</p>';
}

/* ---------- manager ---------- */
A.views.manager.messages = function () {
  const S = A.S, ppl = staffPeople(), sel = chatSel();
  if (!ppl.length) return pagehead('Team messages', 'Your main line to the crew.') + '<div class="empty"><h3>No team hunters yet</h3><p>Invite your crew and every message lands here.</p><button type="button" class="btn btn-primary" data-act="go" data-id="manager-team">Invite your team</button></div>';
  const row = function (id, name, sub, n, on) { return '<button type="button" class="chat-row' + (on ? ' on' : '') + '" data-act="cm-sel" data-id="' + id + '"' + (on ? ' aria-current="true"' : '') + '><span class="avatar" aria-hidden="true" style="width:36px;height:36px;font-size:13px">' + esc(initials(name)) + '</span><span class="grow"><strong>' + esc(name) + '</strong><span class="small muted block">' + esc(sub) + '</span></span>' + (n ? '<span class="cnt" aria-label="' + n + ' unread">' + n + '</span>' : '') + '</button>'; };
  const list = '<div class="card chat-list"><h3>People</h3>' + row('all', 'Everyone on the crew', 'Send one message to all ' + ppl.length, 0, sel === 'all') +
    ppl.map(function (p) { const t = chatOf(p.id), last = t[t.length - 1]; return row(p.id, p.name, last ? (last.from === 'mgr' ? 'You: ' : '') + trunc(last.text).slice(0, 38) : p.role, chatUnreadMgr(p.id), sel === p.id); }).join('') + '</div>';
  const who = sel === 'all' ? null : ppl.filter(function (p) { return p.id === sel; })[0];
  const thread = sel === 'all' ? (S.chatAll || []).slice().reverse() : chatOf(sel);
  const head = sel === 'all' ? '<h3>Message everyone</h3><p class="small muted mb0">Goes to every crew hunter\'s Messages tab and notifies them. Good for weather, gate codes and schedule changes.</p>' : '<h3>' + esc(who.name) + '</h3><p class="small muted mb0">' + esc(who.role) + ' · replies come back here and in your bell.</p>';
  const pane = '<div class="card chat-pane">' + head + '<div class="msgs mt16" id="cm-msgs" tabindex="0" aria-label="Conversation">' + bubbles(thread, 'mgr') + '</div>' +
    '<div class="field mt16"><label class="f" for="cm-t">' + (sel === 'all' ? 'Message to the whole crew' : 'Message to ' + esc(firstName(who.name))) + '</label><textarea id="cm-t" rows="2" data-inp="cm-draft" placeholder="Type here. Tasks and work orders you assign also notify the crew."></textarea></div><div class="row row-wrap"><button type="button" class="btn btn-primary" data-act="cm-send">' + ic('chat', 16) + ' Send</button><button type="button" class="btn" data-act="go" data-id="manager-tasks">Assign a task instead</button></div></div>';
  return pagehead('Team messages', 'The main way you and your crew talk. No more personal text threads, and nothing gets lost.') + '<div class="chat">' + list + pane + '</div>';
};
A.CHG['cm-draft'] = function () { };
A.ACT['cm-sel'] = function (t) { A.S.chatSel = t.dataset.id; chatOf(t.dataset.id).forEach(function (m) { if (m.from !== 'mgr') m.rm = true; }); A.render(false); const e = document.getElementById('cm-msgs'); if (e) e.scrollTop = e.scrollHeight; };
A.ACT['cm-send'] = function () {
  const txt = (A.val('cm-t') || '').replace(/[<>]/g, ''); if (!txt) { A.toast('Type a message first.'); return; }
  const S = A.S, sel = chatSel(), me = firstName(mgrIdentity().name);
  if (sel === 'all') {
    const ppl = staffPeople(); S.chatAll = S.chatAll || []; S.chatAll.unshift({ id: 'ca' + Date.now(), from: 'mgr', text: txt, when: 'Just now' });
    ppl.forEach(function (p) { chatOf(p.id).push({ id: 'c' + Date.now() + p.id, from: 'mgr', text: txt, when: 'Just now', rm: true, rs: false, bc: true }); notifyStaff(p.id, 'Messages and announcements', me + ' messaged the whole crew', trunc(txt), 'staff-messages'); });
    A.log('Message sent to the whole crew'); A.render(false); A.toast('Sent to all ' + ppl.length + ' crew hunters.');
  } else {
    chatOf(sel).push({ id: 'c' + Date.now(), from: 'mgr', text: txt, when: 'Just now', rm: true, rs: false });
    notifyStaff(sel, 'Messages and announcements', me + ' sent you a message', trunc(txt), 'staff-messages');
    A.log('Message sent to ' + personById(sel).name); A.render(false); A.toast('Sent. ' + firstName(personById(sel).name) + ' is notified.');
  }
  const e = document.getElementById('cm-msgs'); if (e) e.scrollTop = e.scrollHeight;
};

/* ---------- staff ---------- */
A.views.staff.messages = function () {
  const m = viewer(), S = A.S, t = chatOf(m.id), mgr = mgrIdentity();
  return pagehead('Messages', 'Your direct line to ' + esc(mgr.name) + '. Use this instead of text or phone calls so the whole property has one record.') +
    '<div class="card chat-pane"><div class="row between row-wrap"><h3>' + esc(mgr.name) + '</h3><div class="row"><button type="button" class="btn btn-sm" data-act="go" data-id="staff-board">Team board</button></div></div><div class="msgs mt16" id="cm-msgs" tabindex="0" aria-label="Conversation">' + bubbles(t, m.id) + '</div>' +
    '<div class="field mt16"><label class="f" for="sm-t">Message to ' + esc(firstName(mgr.name)) + '</label><textarea id="sm-t" rows="2" placeholder="Questions, updates, a photo of a problem, anything the manager should know"></textarea></div><button type="button" class="btn btn-primary" data-act="sm-send">' + ic('chat', 16) + ' Send</button></div>';
};
A.ACT['sm-send'] = function () {
  const txt = (A.val('sm-t') || '').replace(/[<>]/g, ''), m = viewer(); if (!txt || !m) { A.toast('Type a message first.'); return; }
  chatOf(m.id).push({ id: 'c' + Date.now(), from: m.id, text: txt, when: 'Just now', rm: false, rs: true });
  A.notify('manager', 'Messages and announcements', m.name + ' sent you a message', trunc(txt), 'manager-messages');
  A.render(false); A.toast('Sent to ' + firstName(mgrIdentity().name) + '.'); const e = document.getElementById('cm-msgs'); if (e) e.scrollTop = e.scrollHeight;
};

/* mark as read when a thread is open, add nav badges */
const _shellMgrChat = A.shell.manager;
A.shell.manager = function () {
  if (A.route === 'manager-messages') { const sel = chatSel(); if (sel !== 'all') chatOf(sel).forEach(function (m) { if (m.from !== 'mgr') m.rm = true; }); }
  const n = chatTotalMgr(), h = _shellMgrChat();
  return n ? h.replace(/(data-id="manager-messages"[^>]*>[\s\S]*?Team messages)/, '$1<span class="cnt" aria-label="' + n + ' unread">' + n + '</span>') : h;
};
const _shellStaffChat = A.shell.staff;
A.shell.staff = function () {
  const m = viewer(); if (m && A.route === 'staff-messages') chatOf(m.id).forEach(function (x) { if (x.from === 'mgr') x.rs = true; });
  const n = m ? chatUnreadStaff(m.id) : 0, h = _shellStaffChat();
  return n ? h.replace(/(data-id="staff-messages"[^>]*>[\s\S]*?Messages)/, '$1<span class="cnt" aria-label="' + n + ' unread">' + n + '</span>') : h;
};
const _todayChat = A.views.staff.today;
A.views.staff.today = function () {
  const m = viewer(), n = m ? chatUnreadStaff(m.id) : 0, h = _todayChat();
  if (!n) return h;
  const bar = '<div class="note note-blue mb16">' + ic('chat', 18) + '<span><strong>' + n + ' new message' + (n === 1 ? '' : 's') + ' from ' + esc(firstName(mgrIdentity().name)) + '.</strong> <button type="button" class="linkbtn" data-act="go" data-id="staff-messages">Read and reply</button></span></div>';
  return h.replace(/(<div class="pagehead">[\s\S]*?<\/div><\/div>)/, '$1' + bar);
};
STAFF_NAV.splice(1, 0, ['messages', 'Messages', 'chat']);
MGR_NAV.push(['messages', 'Team messages', 'chat']);
_navOrder.splice(_navOrder.indexOf('team') + 1, 0, 'messages');
MGR_NAV.sort(function (a, b) { const i = _navOrder.indexOf(a[0]), j = _navOrder.indexOf(b[0]); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });
/* the team board and task assignments already notify the crew; link them to the same place */
A.views.manager.team = (function (base) { return function () { const h = base(); return h.replace(/(<div class="pagehead">[\s\S]*?<\/div><\/div>)/, '$1<div class="note note-blue mb16">' + ic('chat', 18) + '<span>Use <button type="button" class="linkbtn" data-act="go" data-id="manager-messages">Team messages</button> to talk to one person or the whole crew.</span></div>'); }; })(A.views.manager.team);

/* ---------- payments (manager) ---------- */
function payRows() {
  const S = A.S, rows = [];
  S.members.forEach(function (m) { rows.push({ who: m.name, what: '2027 membership dues', amt: m.dues, st: m.status === 'paid' ? 'paid' : m.status === 'overdue' ? 'overdue' : m.status === 'agreement' ? 'pending' : 'due', id: m.id, kind: 'dues', via: m.status === 'paid' ? 'Online' : '' }); });
  (S.dayBookings || []).forEach(function (b) { const l = (typeof findListing === 'function' && findListing(b.offer)) || {}; rows.push({ who: b.name, what: 'Day hunt' + (l.name ? ': ' + l.name : ''), amt: b.paid || b.total || 0, st: b.payState === 'paid' ? 'paid' : b.payState === 'held' ? 'held' : b.payState === 'refunded' ? 'refunded' : 'due', id: b.id, kind: 'day', via: 'Card' }); });
  (S.cleanings || []).forEach(function (c) { rows.push({ who: memName(c.mid), what: c.service, amt: c.price, st: c.pay === 'card' || c.pay === 'paid' ? 'paid' : 'due', id: c.id, kind: 'svc', via: c.pay === 'card' ? 'Card on file' : '' }); });
  return rows;
}
A.views.manager.payments = function () {
  const rows = payRows(), sum = function (st) { return rows.filter(function (r) { return r.st === st; }).reduce(function (s, r) { return s + r.amt; }, 0); };
  const open = rows.filter(function (r) { return r.st === 'due' || r.st === 'overdue'; }), overdue = rows.filter(function (r) { return r.st === 'overdue'; });
  const badgeFor = { paid: '<span class="badge b-ok">Paid</span>', due: '<span class="badge b-warn">Due</span>', overdue: '<span class="badge b-bad">Overdue</span>', held: '<span class="badge b-info">Card on hold</span>', pending: '<span class="badge b-info">Agreement sent</span>', refunded: '<span class="badge b-mute">Refunded</span>' };
  return pagehead('Payments', 'Everything hunters and guests pay online, in one place. No checks to chase.', '<button type="button" class="btn btn-primary" data-act="remind-all">' + ic('bell', 16) + ' Remind everyone who owes' + (open.length ? ' (' + open.length + ')' : '') + '</button>') +
    '<div class="kpis"><div class="kpi"><div class="k">Collected online</div><div class="v">' + money(sum('paid')) + '</div><div class="s">Dues, day hunts and services</div></div><div class="kpi"><div class="k">Still owed</div><div class="v">' + money(sum('due') + sum('overdue')) + '</div><div class="s">' + open.length + ' payment' + (open.length === 1 ? '' : 's') + '</div></div><div class="kpi"><div class="k">Overdue</div><div class="v">' + overdue.length + '</div><div class="s">' + (overdue.length ? 'Send a reminder now' : 'None') + '</div></div><div class="kpi"><div class="k">Card holds</div><div class="v">' + money(sum('held')) + '</div><div class="s">Released when you confirm</div></div></div>' +
    '<div class="card"><h3>All payments</h3><div class="tblwrap mt8"><table class="tbl"><thead><tr><th>Who</th><th>For</th><th>Amount</th><th>Status</th><th></th></tr></thead><tbody>' + rows.map(function (r) {
      return '<tr><td><strong>' + esc(r.who) + '</strong></td><td>' + esc(r.what) + '</td><td>' + money(r.amt) + '</td><td>' + badgeFor[r.st] + (r.via ? ' <span class="small muted">' + r.via + '</span>' : '') + '</td><td>' + (r.st === 'due' || r.st === 'overdue' ? '<div class="row row-wrap"><button type="button" class="btn btn-sm" data-act="pay-link" data-id="' + esc(r.who) + '">Send payment link</button>' + (r.kind === 'dues' ? '<button type="button" class="btn btn-ghost btn-sm" data-act="mark-paid" data-id="' + r.id + '">Mark paid (cash or check)</button>' : '') + '</div>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
    '<p class="xs muted mt8">Prototype: no real money moves. In the real product hunters and guests pay by card or bank transfer and the money goes to the property.</p></div>';
};
A.ACT['pay-link'] = function (t) { A.log('Payment link sent to ' + t.dataset.id); A.toast('Payment link sent to ' + t.dataset.id + ' by email and text.'); };
MGR_NAV.push(['payments', 'Payments', 'card']); _navOrder.splice(_navOrder.indexOf('members') + 1, 0, 'payments');
MGR_NAV.sort(function (a, b) { const i = _navOrder.indexOf(a[0]), j = _navOrder.indexOf(b[0]); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });
