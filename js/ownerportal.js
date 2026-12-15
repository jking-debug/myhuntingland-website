/* The PROPERTY OWNER account is a high-level overview. The bulk of the work lives in the MANAGER account.
   Owner sees: Overview, Listings (the AI listing writer, when spots are open), Property updates (adds to the ranch record),
   Money, Documents, and Manager and access. Everything else (applications, members, dues reminders, crew, tasks, work days)
   is in the manager account. An owner who manages their own members can open the manager account from the sidebar;
   an owner who handed it to a manager can look at the manager's account (prototype "See what <manager> sees"). */
(function () {
  const first = function (n) { return String(n || '').trim().split(/\s+/)[0] || 'there'; };
  const isOwner = function () { const a = A.S.acct; return !!(a && a.registered && a.who === 'owner' && !A.S.sim && A.S.ranch); };
  const mgr = function () { return A.S.managerInfo || null; };
  const NAV = [['overview', 'Overview', 'grid'], ['listings', 'Listings', 'spark'], ['ranchinfo', 'Property updates', 'upload'], ['money', 'Money', 'dollar'], ['ownerdocs', 'Documents', 'file'], ['access', 'Manager and access', 'users']];
  const OWN = {};

  /* ---------- Overview ---------- */
  OWN.overview = function (opts) {
    const S = A.S, r = S.ranch, d = duesStats(), pend = pendingApps().length, m = (opts && opts.m) || mgr(), oname = (opts && opts.ownerName) || S.acct.name;
    const listing = S.published ? (r.open > 0 ? ['Live', 'b-ok'] : ['Full, removed', 'b-mute']) : ['Not listed', 'b-warn'];
    const who = m ? esc(m.name) : 'You';
    const next = m
      ? '<div class="next"><span class="ico">' + ic('users', 20) + '</span><div class="grow"><strong>' + esc(m.name) + ' manages your hunters and your myhuntingland.com account.</strong><div class="small muted">Applications, hunters, dues and your crew run in their account. This page is your overview.</div></div><button type="button" class="btn btn-yellow" data-act="own-peek">See what ' + esc(first(m.name)) + ' sees ' + ic('arrow', 16) + '</button></div>'
      : '<div class="next"><span class="ico">' + ic('users', 20) + '</span><div class="grow"><strong>You manage your own hunters.</strong><div class="small muted">' + (pend ? pend + ' application' + (pend > 1 ? 's are' : ' is') + ' waiting in your manager account.' : 'Applications, dues, your crew and work days are in your manager account.') + '</div></div><button type="button" class="btn btn-yellow" data-act="own-tools">Open manager account ' + ic('arrow', 16) + '</button></div>';
    const q = [['spark', 'Create or edit a listing', r.open > 0 ? r.open + ' open positions. Let AI draft it' : 'No open positions right now', 'manager-listings'],
      ['upload', 'Add property updates', 'New blinds, acreage, game or photos', 'manager-ranchinfo'],
      ['dollar', 'See your money', 'Dues collected and your plan', 'manager-money'],
      ['users', 'Manager and access', m ? esc(m.name) + ' manages hunters' : 'You manage hunters', 'manager-access']];
    return pagehead('Welcome back, ' + esc(first(oname)), esc(r.name) + ' · ' + r.acres.toLocaleString('en-US') + ' acres · ' + esc(r.county) + ' County, TX') + next +
      '<div class="kpis"><div class="kpi"><div class="k">Hunters</div><div class="v">' + S.members.length + '<span class="small muted" style="font-weight:500"> of ' + r.capacity + '</span></div><div class="s">' + r.open + ' open positions</div></div>' +
      '<div class="kpi"><div class="k">2027 dues collected</div><div class="v">' + money(d.collected) + '</div><div class="meter mt8" aria-hidden="true"><i style="width:' + d.pct + '%"></i></div><div class="s mt8">' + d.pct + '% of ' + money(d.expected) + '</div></div>' +
      '<div class="kpi"><div class="k">Pending applications</div><div class="v">' + pend + '</div><div class="s">' + (m ? esc(first(m.name)) + ' reviews them' : 'In your manager account') + '</div></div>' +
      '<div class="kpi"><div class="k">Marketplace listing</div><div class="v" style="font-size:22px;padding-top:6px"><span class="badge ' + listing[1] + '">' + listing[0] + '</span></div><div class="s mt8">' + (S.published ? 'Updates as spots fill' : 'No inquiries yet') + '</div></div></div>' +
      '<div class="grid2 mgr-two"><div class="card"><h3>What you can do here</h3><div class="muted small">The owner tools. The day-to-day work is in the manager account.</div><div class="mq-grid mt8">' +
      q.map(function (x) { return '<button type="button" class="mq" data-act="go" data-id="' + x[3] + '"><span class="mq-i">' + ic(x[0], 20) + '</span><span class="mq-t"><b>' + x[1] + '</b><small>' + x[2] + '</small></span></button>'; }).join('') + '</div></div>' +
      '<div class="card"><h3>Recent activity</h3><div class="muted small">What has happened lately.</div><ul class="feed mgr-feed mt8">' + S.activity.slice(0, 6).map(function (a) { const ik = /paid|payment|dues/i.test(a.txt) ? 'dollar' : /announce|posted/i.test(a.txt) ? 'mega' : /applic/i.test(a.txt) ? 'users' : 'bell'; return '<li><span class="mf-i">' + ic(ik, 16) + '</span><span class="mf-b"><span>' + esc(a.txt) + '</span><small class="t">' + esc(a.t) + '</small></span></li>'; }).join('') + '</ul></div></div>' +
      '<div class="note note-blue mt16">' + ic('info', 18) + '<span>' + who + ' handle' + (m ? 's' : '') + ' applications, hunters, dues reminders, the crew, tasks and work days in the manager account. You can always create listings and add property updates from here.</span></div>';
  };

  A.ownerOverviewHtml = function (m, ownerName) { return OWN.overview({ m: m, ownerName: ownerName }); };

  /* ---------- Money ---------- */
  OWN.money = function () {
    const d = duesStats(), M = A.S.members, c = function (s) { return M.filter(function (x) { return x.status === s; }).length; };
    return pagehead('Money', 'The big picture for ' + esc(A.S.ranch.name) + '.') +
      '<div class="kpis"><div class="kpi"><div class="k">2027 dues collected</div><div class="v">' + money(d.collected) + '</div><div class="s">' + d.pct + '% of ' + money(d.expected) + '</div></div>' +
      '<div class="kpi"><div class="k">Still to collect</div><div class="v">' + money(d.expected - d.collected) + '</div><div class="s">' + d.unpaid.length + ' hunters unpaid</div></div>' +
      '<div class="kpi"><div class="k">Hunters</div><div class="v">' + M.length + '</div><div class="s">' + A.S.ranch.open + ' spots open</div></div>' +
      (A.S.acct.billedTo ? '<div class="kpi"><div class="k">The plan</div><div class="v" style="font-size:22px;padding-top:6px">Paid by ' + esc(first(A.S.acct.billedTo)) + '</div><div class="s">You pay nothing to view or add listings</div></div></div>' : '<div class="kpi"><div class="k">Your plan</div><div class="v">' + money(PRICING.month) + '<span class="small muted" style="font-weight:500"> / month</span></div><div class="s">Plus 10% of dues for hunters found through MyHuntingLand</div></div></div>') +
      '<div class="card mt16"><h3>Dues by status</h3><div class="muted small">Counts only. Names, reminders and payments are in the manager account.</div><div class="row row-wrap mt8">' +
      '<span class="badge b-ok">' + ic('check', 13) + ' Paid ' + c('paid') + '</span><span class="badge b-warn">Due ' + c('due') + '</span><span class="badge b-bad">Overdue ' + c('overdue') + '</span><span class="badge b-info">Agreement sent ' + c('agreement') + '</span></div></div>' +
      '<div class="note note-yellow mt16">' + ic('info', 18) + '<span>Prices and fees are placeholders until they are final and reviewed by an attorney.</span></div>';
  };

  /* ---------- Documents ---------- */
  OWN.ownerdocs = function () {
    const a = A.S.acct, M = A.S.members, signed = M.filter(function (x) { return x.status !== 'agreement'; }).length;
    const row = function (t, sub, badge) { return '<tr><td><strong>' + t + '</strong><div class="small muted">' + sub + '</div></td><td>' + badge + '</td></tr>'; };
    return pagehead('Documents', 'The paperwork that matters to you as the owner.') +
      '<div class="card"><table class="tbl"><thead><tr><th>Document</th><th>Status</th></tr></thead><tbody>' +
      row('Platform Agreement', 'Signed by ' + esc(a.name) + (a.nca && a.nca.at ? ' on ' + esc(fmtD(a.nca.at)) : ''), '<span class="badge b-ok">' + ic('check', 13) + ' Signed</span>') +
      row('Property owner', esc(A.S.ranch.legalName || a.name) + (A.S.ranch.ownerNickname ? ' (“' + esc(A.S.ranch.ownerNickname) + '” to your hunters)' : '') + ' is named as the landowner on lease agreements', '<span class="badge b-ok">On file</span>') +
      row('Membership agreements', signed + ' of ' + M.length + ' signed. The manager sends and tracks them.', signed === M.length ? '<span class="badge b-ok">All signed</span>' : '<span class="badge b-warn">' + (M.length - signed) + ' waiting</span>') +
      row('Property rules and waiver', 'The template every hunter signs before hunting', '<span class="badge b-ok">In use</span>') + '</tbody></table></div>' +
      '<div class="note note-blue mt16">' + ic('info', 18) + '<span>Every signed copy is stored for both you and the manager. All agreement wording is a draft until an attorney reviews it.</span></div>';
  };

  /* ---------- Manager and access ---------- */
  OWN.access = function () {
    const m = mgr(), a = A.S.acct;
    const who = m
      ? '<div class="card"><h3>' + esc(m.name) + ' manages your hunters</h3><p class="muted">' + esc(m.email) + (m.since ? ' · since ' + esc(fmtD(m.since)) : '') + '</p><p>They have their own myhuntingland.com login. The ' + money(PRICING.month) + ' a month plan stays on your account, and you can see everything they set up.</p><div class="row row-wrap mt8"><button type="button" class="btn btn-yellow" data-act="own-peek">See what ' + esc(first(m.name)) + ' sees</button><button type="button" class="btn" data-act="own-change">Change manager</button></div></div>'
      : '<div class="card"><h3>You manage your own hunters</h3><p class="muted">You run applications, hunters, dues and your crew from the manager account.</p><div class="row row-wrap mt8"><button type="button" class="btn btn-yellow" data-act="own-tools">Open manager account</button><button type="button" class="btn" data-act="own-change">Hand it to someone else</button></div></div>';
    const li = function (t) { return '<li>' + ic('check', 14) + ' ' + t + '</li>'; };
    return pagehead('Manager and access', 'Who runs your myhuntingland.com account and what each of you can do.') + who +
      '<div class="grid2 mt16"><div class="card"><h3>' + (m ? esc(first(m.name)) : 'The manager account') + ' can</h3><ul class="clean small mt8" style="list-style:none;padding:0;margin:8px 0 0">' + [li('Review applications and send agreements'), li('Manage hunters, dues and reminders'), li('Run the crew, tasks, work days and the roster'), li('Create listings and add property updates')].join('') + '</ul></div>' +
      '<div class="card"><h3>You, as the owner, can</h3><ul class="clean small mt8" style="list-style:none;padding:0;margin:8px 0 0">' + [li('See the overview, money and documents'), li('Create listings with AI when spots are open'), li('Add property updates to the ranch record'), li(m ? 'Change who manages your hunters' : 'Hand the manager account to someone else')].join('') + '</ul></div></div>' +
      '<div class="note note-blue mt16">' + ic('info', 18) + '<span>Signed in as ' + esc(a.name) + ' (' + esc(a.email) + ').</span></div>';
  };

  /* ---------- the shell ---------- */
  const _shell = A.shell.manager;
  A.shell.manager = function () {
    if (!isOwner()) return _shell.apply(this, arguments);
    const S = A.S, m = mgr();
    if (S.ownerTools) {
      let h = _shell.apply(this, arguments);
      h = h.replace('<button type="button" class="n"', '<button type="button" class="n" data-act="own-back">' + ic('grid', 20) + ' Owner overview</button><button type="button" class="n"');
      if (S.ownerPeek && m) h = h.replace('<main class="main">', '<main class="main"><div class="note note-yellow mb16">' + ic('info', 18) + '<span class="grow"><strong>You are looking at ' + esc(m.name) + '’s manager account.</strong> In the real product this is a view-only look.</span><button type="button" class="btn btn-sm" data-act="own-back">Back to my overview</button></div>');
      return h;
    }
    const cur0 = A.route.split('-')[1] || 'overview', cur = NAV.some(function (n) { return n[0] === cur0; }) ? cur0 : 'overview';
    const views = Object.assign({}, A.views.manager, OWN);
    const side = '<nav class="side" aria-label="Property owner navigation"><div class="logo-row">' + logo(true) + '</div>' +
      '<div style="padding:0 12px 12px"><div style="color:#9FB8A7;font-size:12px;text-transform:uppercase;letter-spacing:.05em;font-weight:700">Property</div><div style="color:#fff;font-weight:700">' + esc(S.ranch.name) + '</div></div>' +
      NAV.map(function (n) { return '<button type="button" class="n" data-act="go" data-id="manager-' + n[0] + '"' + (cur === n[0] ? ' aria-current="page"' : '') + '>' + ic(n[2], 20) + ' ' + n[1] + '</button>'; }).join('') +
      (m ? '' : '<button type="button" class="n" data-act="own-tools">' + ic('tool', 20) + ' Manager account</button>') +
      '<div class="who"><strong style="color:#fff">' + esc(S.acct.name) + '</strong><br>Property owner · ' + esc(S.ranch.county || 'Texas') + ' County, TX</div></nav>';
    return '<div class="portal">' + side + '<main class="main"><div class="mgrtop">' + A.bellHtml('manager') + '</div>' + (views[cur] || OWN.overview)() + '</main></div>';
  };

  A.ACT['own-tools'] = function () { A.S.ownerTools = true; A.S.ownerPeek = false; A.go('manager-dashboard'); };
  A.ACT['own-peek'] = function () { A.S.ownerTools = true; A.S.ownerPeek = true; A.go('manager-dashboard'); };
  A.ACT['own-back'] = function () { A.S.ownerTools = false; A.S.ownerPeek = false; A.go('manager-overview'); };
  A.ACT['own-change'] = function () { A.toast('Choosing a different manager is in your account settings in Version 1. (Simulated.)'); };

  /* remember who the manager is once they finish the registration */
  const _sb = A.ACT['sim-back'];
  if (_sb) A.ACT['sim-back'] = function () {
    const hf = A.S.handoffFrom, done = !!(A.S.acct && A.S.acct.registered);
    _sb.apply(this, arguments);
    if (hf && done && A.S) { A.S.managerInfo = { name: hf.mgr.name, email: hf.mgr.email, phone: hf.mgr.phone || '', since: TODAY_S }; A.S.ownerTools = false; A.S.ownerPeek = false; A.go('manager-overview'); A.render(false); }
  };
})();
