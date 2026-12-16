/* Lease manager portal: two sections, each with its own sidebar.
   1. Hunters: finding, approving, billing and talking to hunters and members.
   2. Employees: the crew, their tasks, work orders, supplies, hours and messages.
   Also: every "ranch" in the manager portal reads "property" (never touching a ranch's own name). */

const MGR_SECTIONS = {
  hunters: {
    label: 'Hunters', icon: 'target', home: 'dashboard', name: 'Hunters',
    groups: [[null, ['dashboard', 'todo']], ['Find hunters', ['listings', 'dayhunts', 'applications']], ['Your hunters', ['members', 'roster', 'requests', 'harvest', 'workdays', 'announcements']], ['The property', ['ranchinfo', 'map', 'documents', 'owner', 'expenses']], ['Earn', ['referrals']]]
  },
  staff: {
    label: 'Employees', icon: 'users', home: 'staffhome', name: 'Employees',
    groups: [[null, ['staffhome', 'todo']], ['People', ['team', 'messages', 'timesheets']], ['Work', ['tasks', 'issues', 'supplies']]]
  }
};
const MGR_SEC_OF = {}; Object.keys(MGR_SECTIONS).forEach(function (k) { MGR_SECTIONS[k].groups.forEach(function (g) { g[1].forEach(function (p) { if (p !== 'todo') MGR_SEC_OF[p] = k; }); }); });
MGR_SEC_OF.payments = 'hunters';
const MGR_STAFF_GO = ['manager-messages', 'manager-tasks', 'manager-issues', 'manager-supplies', 'manager-timesheets', 'manager-team', 'manager-staffhome'];
let _mgrSec = 'hunters'; const _mgrLast = {};
function curSec() { return _mgrSec; }
function mgrPage() { return (A.route || '').split('-')[1] || 'dashboard'; }
function propCount() { return A.S && A.S.pf ? A.S.pf.order.length : 1; }
/* Which properties the manager is looking at: one, some, or all. Default is all. */
function propScope() { const pf = A.S && A.S.pf; if (!pf) return null; const s = (pf.scope || pf.order).filter(function (id) { return pf.order.indexOf(id) >= 0; }); return s.length ? s : pf.order.slice(); }
function scopedStates() { const sc = propScope(); return allRanchStates().filter(function (st) { return !sc || sc.indexOf(st.ranch.id) >= 0; }); }
function scopeLabel() { const pf = A.S.pf, sc = propScope(); return sc.length === pf.order.length ? 'All properties' : sc.length === 1 ? pf.names ? pf.names[sc[0]] : allRanchStates().filter(function (st) { return st.ranch.id === sc[0]; })[0].ranch.name : sc.length + ' of ' + pf.order.length + ' properties'; }
let _keepScope = false, _pswOpen = false;
const _switchRanch = switchRanch;
switchRanch = function (id, route) { if (!_keepScope && A.S.pf) A.S.pf.scope = [id]; return _switchRanch(id, route); };
function applyScope(sc) {
  const pf = A.S.pf, page = mgrPage(), per = page === 'portfolio' ? 'manager-dashboard' : A.route; pf.scope = sc;
  if (sc.length === 1) { if (sc[0] !== A.S.ranch.id) { _keepScope = true; try { switchRanch(sc[0], per); } finally { _keepScope = false; } } else A.go(per); return; }
  if (sc.indexOf(A.S.ranch.id) < 0) { _keepScope = true; try { switchRanch(sc[0], 'manager-portfolio'); } finally { _keepScope = false; } } else A.go('manager-portfolio');
}
A.ACT['prop-menu'] = function () { _pswOpen = !_pswOpen; A.render(false); };
A.ACT['prop-done'] = function () { _pswOpen = false; A.render(false); };
A.ACT['prop-all'] = function () { applyScope(A.S.pf.order.slice()); };
A.ACT['prop-toggle'] = function (t) {
  const sc = propScope().slice(), id = t.dataset.id, i = sc.indexOf(id);
  if (i >= 0) { if (sc.length === 1) { A.toast('Keep at least one property selected.'); return; } sc.splice(i, 1); } else sc.push(id);
  applyScope(sc);
};
document.addEventListener('click', function (e) { if (_pswOpen && !(e.target.closest && e.target.closest('.psw'))) { _pswOpen = false; A.render(false); } });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && _pswOpen) { _pswOpen = false; A.render(false); } });

/* ---------- Employees home ---------- */
function mgrStaffHome() {
  const S = A.S, ppl = staffPeople(), T = S.tasks || [], open = T.filter(function (t) { return t.status !== 'done'; }), late = open.filter(function (t) { return t.due < TODAY_S; });
  const wo = (S.wo || []).filter(function (w) { return w.status !== 'done'; }), un = wo.filter(function (w) { return !w.to; }), low = (S.supplies || []).filter(function (x) { return x.qty <= x.min; });
  const unread = typeof chatTotalMgr === 'function' ? chatTotalMgr() : 0, on = ppl.filter(function (p) { return p.inAt != null; });
  const kp = '<div class="kpis"><div class="kpi"><div class="k">On your crew</div><div class="v">' + ppl.length + '</div><div class="s">' + on.length + ' clocked in now</div></div>' +
    '<div class="kpi"><div class="k">Open tasks</div><div class="v">' + open.length + '</div><div class="s">' + (late.length ? '<span style="color:var(--red)">' + late.length + ' overdue</span>' : 'All on track') + '</div></div>' +
    '<div class="kpi"><div class="k">Open work orders</div><div class="v">' + wo.length + '</div><div class="s">' + (un.length ? un.length + ' with no one assigned' : 'All assigned') + '</div></div>' +
    '<div class="kpi"><div class="k">Supplies running low</div><div class="v">' + low.length + '</div><div class="s">' + (low.length ? esc(low.slice(0, 2).map(function (x) { return x.name; }).join(', ')) : 'Stocked') + '</div></div></div>';
  const rows = ppl.map(function (p) {
    const mine = open.filter(function (t) { return t.to === p.id; }).length;
    return '<tr><th scope="row"><strong>' + esc(p.name) + '</strong><div class="small muted">' + esc(p.role) + '</div></th><td>' + (p.inAt != null ? '<span class="badge b-ok">In since ' + fmtMin(p.inAt) + '</span>' : '<span class="badge b-mute">Off the clock</span>') + '</td><td>' + mine + ' open</td>' +
      '<td><button type="button" class="btn btn-sm" data-act="go" data-id="manager-messages">Message</button></td></tr>';
  }).join('');
  const crew = '<div class="card"><h3>Your crew right now</h3>' + (ppl.length ? '<div class="tblwrap mt8"><table class="tbl"><thead><tr><th scope="col">Person</th><th scope="col">Status</th><th scope="col">Tasks</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="small muted">Nobody has joined your team yet.</p>') + '</div>';
  const link = function (id, icn, t, sub, n) { return '<button type="button" class="btn qlink" data-act="go" data-id="manager-' + id + '">' + ic(icn, 18) + '<span class="grow"><strong>' + t + '</strong><span class="small muted">' + sub + '</span></span>' + (n ? '<span class="cnt">' + n + '</span>' : '') + '</button>'; };
  const quick = '<div class="card"><h3>Jump to</h3><div class="qlinks mt8">' + link('tasks', 'tool', 'Tasks', 'Assign work to the crew', late.length || '') + link('issues', 'info', 'Work orders', 'Repairs and problems', un.length || '') + link('messages', 'chat', 'Team messages', 'Talk to one person or everyone', unread || '') +
    link('timesheets', 'clock', 'Timesheets', 'Hours and approvals', '') + link('supplies', 'broom', 'Supplies', 'What is running low', low.length || '') + link('team', 'users', 'Team', 'People, seats and schedule', '') + '</div></div>';
  return pagehead('Employees', 'Your crew, their work and their hours at ' + (propCount() > 1 ? 'your properties' : esc(S.ranch.name)) + '.', '<button type="button" class="btn btn-primary" data-act="team-invite">' + ic('plus', 16) + ' Invite a team hunter</button>') + kp + '<div class="grid2 mt16">' + crew + quick + '</div>';
}
A.views.manager.staffhome = mgrStaffHome;

/* ---------- sidebar: two sections ---------- */
const _shellSections = A.shell.manager;
A.shell.manager = function () {
  const page = mgrPage(); if (page === 'portfolio' && A.S.pf && propScope().length < 2) A.S.pf.scope = A.S.pf.order.slice();
  if (MGR_SEC_OF[page]) { _mgrSec = MGR_SEC_OF[page]; _mgrLast[_mgrSec] = A.route; }
  const h = _shellSections(), m = h.match(/<nav class="side"[^>]*>([\s\S]*?)<\/nav>/); if (!m) return h;
  const inner = m[1], first = inner.indexOf('<button type="button" class="n"'); if (first < 0) return h;
  let head = inner.slice(0, first); const rest = inner.slice(first), btn = {}, re = /<button type="button" class="n"[^>]*>[\s\S]*?<\/button>/g; let x;
  while ((x = re.exec(rest))) { const id = (x[0].match(/data-id="manager-([a-z]+)"/) || [])[1]; if (id) btn[id] = x[0]; else if (x[0].indexOf('add-ranch') > 0) btn.__add = x[0]; }
  if (btn.members) { if (page === 'payments' && btn.members.indexOf('aria-current') < 0) btn.members = btn.members.replace('data-act="go"', 'data-act="go" aria-current="page"'); }
  const who = (rest.match(/<div class="who">[\s\S]*?<\/div>/) || [''])[0], many = propCount() > 1;
  const cnt = function (html) { let n = 0; (html || '').replace(/class="cnt"[^>]*>(\d+)/g, function (_, v) { n += +v; }); return n; };
  const secCount = function (k) { let n = 0; MGR_SECTIONS[k].groups.forEach(function (g) { g[1].forEach(function (p) { if (p !== 'todo') n += cnt(btn[p]); }); }); return n; };
  /* property switcher */
  if (many) {
    const pf = A.S.pf, sc = propScope(), all = sc.length === pf.order.length, sts = allRanchStates();
    const row = function (id, label, on, act) { return '<button type="button" class="psw-opt" role="menuitemcheckbox" aria-checked="' + on + '" data-act="' + act + '"' + (id ? ' data-id="' + id + '"' : '') + '><span class="psw-box' + (on ? ' on' : '') + '" aria-hidden="true">' + (on ? ic('check', 14) : '') + '</span>' + esc(label) + '</button>'; };
    head = head.replace(/<div class="rsw">[\s\S]*?<\/div>/, '<div class="rsw psw"><div class="psw-l" id="psw-l">Properties (' + pf.order.length + ')</div><button type="button" class="psw-btn" data-act="prop-menu" aria-haspopup="true" aria-expanded="' + _pswOpen + '" aria-labelledby="psw-l psw-v"><span id="psw-v">' + esc(sts.length && sc.length === 1 ? sts.filter(function (st) { return st.ranch.id === sc[0]; })[0].ranch.name : all ? 'All properties' : sc.length + ' of ' + pf.order.length + ' properties') + '</span>' + ic('chev', 16) + '</button>' +
      (_pswOpen ? '<div class="psw-panel" role="menu" aria-label="Choose which properties to see">' + row('', 'All properties', all, 'prop-all') + sts.map(function (st) { return row(st.ranch.id, st.ranch.name, sc.indexOf(st.ranch.id) >= 0, 'prop-toggle'); }).join('') + '<button type="button" class="btn btn-sm btn-primary psw-done" data-act="prop-done">Done</button></div>' : '') + '</div>');
  } else {
    head = head.replace(/<div style="padding:0 12px 12px">[\s\S]*?<\/div><\/div>/, '<div class="rsw"><div class="rsw-l">Property</div><div class="rsw-n">' + esc(A.S.ranch.name) + '</div></div>');
  }
  const sw = '<div class="secsw" role="group" aria-label="Manager sections">' + Object.keys(MGR_SECTIONS).map(function (k) {
    const S = MGR_SECTIONS[k], n = secCount(k);
    return '<button type="button" data-act="mgr-sec" data-id="' + k + '" aria-pressed="' + (_mgrSec === k) + '">' + ic(S.icon, 18) + '<span>' + S.label + '</span>' + (n ? '<i class="secn" aria-label="' + n + ' need attention">' + n + '</i>' : '') + '</button>';
  }).join('') + '</div>';
  const sec = MGR_SECTIONS[_mgrSec];
  const sc2 = many ? propScope() : null, ovAll = sc2 && sc2.length === propCount();
  let nav = (many && sc2.length > 1 && btn.portfolio ? btn.portfolio.replace('All properties', ovAll ? 'All properties' : 'Selected properties') : '');
  sec.groups.forEach(function (g) {
    const items = g[1].filter(function (p) { return btn[p]; }); if (!items.length) return;
    if (g[0]) nav += '<div class="navgrp">' + g[0] + '</div>';
    nav += items.map(function (p) { return btn[p]; }).join('');
  });
  nav += '<div class="navgrp">Account</div>' + (btn.billing || '') + (btn.__add || '');
  const out = '<nav class="side" aria-label="Lease manager navigation">' + head + sw + nav + who + '</nav>';
  let res = h.replace(m[0], out);
  if (many && sc2.length > 1 && ['portfolio', 'todo', 'billing'].indexOf(page) < 0) {
    const sts = scopedStates(), strip = '<div class="ctxbar" role="group" aria-label="Property you are working in"><span>Working in</span>' + sts.map(function (st) { const on = st.ranch.id === A.S.ranch.id; return '<button type="button" class="ctx-chip' + (on ? ' on' : '') + '" data-act="ranch-open" data-id="' + st.ranch.id + '" data-route="' + A.route + '" aria-pressed="' + on + '">' + esc(st.ranch.name) + '</button>'; }).join('') + '</div>';
    res = res.replace('<main class="main"><div class="mgrtop">', '<main class="main">' + strip + '<div class="mgrtop">');
  }
  if (page === 'members' || page === 'payments') {
    const tabs = '<div class="tabs mb16" role="group" aria-label="Hunters and payments" style="margin-bottom:16px"><button type="button" data-act="go" data-id="manager-members" aria-pressed="' + (page === 'members') + '">People and dues</button><button type="button" data-act="go" data-id="manager-payments" aria-pressed="' + (page === 'payments') + '">All payments</button></div>';
    res = res.replace(/(<div class="pagehead">[\s\S]*?<\/div>(?:<div class="row row-wrap">[\s\S]*?<\/div>)?<\/div>)/, '$1' + tabs);
  }
  return res;
};
A.ACT['mgr-sec'] = function (t) {
  const k = t.dataset.id; if (!MGR_SECTIONS[k]) return; _mgrSec = k;
  A.go(_mgrLast[k] || ('manager-' + MGR_SECTIONS[k].home));
};
/* property dropdown: "All properties" opens the portfolio */
const _rsw = A.CHG['ranch-switch'];
A.CHG['ranch-switch'] = function (t) { if (t.value === '__all') { A.go('manager-portfolio'); return; } _rsw(t); if (mgrPage() === 'portfolio') A.go('manager-dashboard'); };

/* ---------- "ranch" reads "property" in the manager portal ---------- */
const PROP_SKIP = '.protobar, .foot-note, textarea, script, style, [data-keep], .guide, #guide';
function propertyize(root) {
  const names = []; try { allRanchStates().forEach(function (st) { if (st.ranch && st.ranch.name) names.push(st.ranch.name); }); } catch (e) { names.push(A.S.ranch.name); }
  if (A.S.reg && A.S.reg.ranch) names.push(A.S.reg.ranch); /* a property name being typed in registration */
  names.sort(function (a, b) { return b.length - a.length; });
  const fix = function (s) {
    if (!/ranch/i.test(s)) return s; const keep = [];
    names.forEach(function (n) { s = s.split(n).join('\u0001' + (keep.push(n) - 1) + '\u0001'); });
    s = s.replace(/\bRanches\b/g, 'Properties').replace(/\branches\b/g, 'properties').replace(/\bRanch\b/g, 'Property').replace(/\branch\b/g, 'property');
    return s.replace(/\u0001(\d+)\u0001/g, function (_, i) { return keep[+i]; });
  };
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { const p = n.parentElement; return p && !p.closest(PROP_SKIP) && /ranch/i.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
  const list = []; while (w.nextNode()) list.push(w.currentNode); list.forEach(function (n) { const p = n.parentElement; if (p && p.tagName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', n.nodeValue); n.nodeValue = fix(n.nodeValue); });
  root.querySelectorAll('[aria-label],[title],[placeholder]').forEach(function (el) { if (el.closest(PROP_SKIP)) return; ['aria-label', 'title', 'placeholder'].forEach(function (a) { const v = el.getAttribute(a); if (v && /ranch/i.test(v)) el.setAttribute(a, fix(v)); }); });
}
window.propertyize = propertyize;
const _renderProp = A.render;
A.render = function (top) { _renderProp(top); if (A.persona() === 'manager') { const app = document.getElementById('app'); if (app) propertyize(app); } };
const _toastProp = A.toast;
A.toast = function (msg, label, route) { if (A.persona() === 'manager' && typeof msg === 'string') { const d = document.createElement('div'); d.textContent = msg; propertyize(d); msg = d.textContent; } return _toastProp(msg, label, route); };
