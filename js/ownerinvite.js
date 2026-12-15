/* A MANAGER can add the property owner and send them a link to create their own owner account.
   The owner gets the high-level overview (ownerportal.js). The manager keeps the bulk tools.
   Status on ranch.owner: none -> 'invited' -> 'active'. All sending is simulated in the prototype. */
(function () {
  const first = function (n) { return String(n || '').trim().split(/\s+/)[0] || 'there'; };
  const own = function () { return (A.S.ranch && A.S.ranch.owner) || null; };
  const status = function (o) { return !o ? 'none' : (o.status || (o.invited ? 'invited' : 'none')); };
  const tok = function (o) { return o.token || (o.token = Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 6)); };
  const link = function (o) { return 'myhuntingland.com/owner/' + tok(o); };
  const mgrName = function () { return (A.S.acct && A.S.acct.name) || 'Rene Vargas'; };
  const mgrEmail = function () { return (A.S.acct && A.S.acct.email) || 'rene@example.com'; };

  /* ---- nav item for managers ---- */
  if (typeof MGR_NAV !== 'undefined' && !MGR_NAV.some(function (n) { return n[0] === 'owner'; })) MGR_NAV.splice(MGR_NAV.length - 1, 0, ['owner', 'Property owner', 'fence']);

  /* ---- the manager's page ---- */
  A.views.manager.owner = function () {
    const S = A.S, a = S.acct, o = own(), st = status(o), r = S.ranch;
    if (a && a.who === 'owner') return pagehead('Property owner', 'You are the owner of ' + esc(r.name) + '.') + '<div class="card"><p>This account is the owner account. Use <strong>Manager and access</strong> to see who manages your hunters.</p></div>';
    const badge = st === 'active' ? '<span class="badge b-ok">' + ic('check', 13) + ' Active</span>' : st === 'invited' ? '<span class="badge b-warn">Invite sent</span>' : '<span class="badge b-mute" style="white-space:nowrap">Not added</span>';
    let card;
    if (st === 'none') {
      card = '<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:12px"><div><h3>No owner added yet</h3><p class="muted">Add the property owner and we email them a link to create their own owner account. It is free for them. You stay in charge of hunters, dues and day-to-day work.</p></div>' + badge + '</div><div class="row row-wrap mt8"><button type="button" class="btn btn-yellow" data-act="oi-open">' + ic('plus', 16) + ' Add the property owner</button></div></div>';
    } else {
      card = '<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:12px"><div><h3>' + esc(o.name) + '</h3><p class="muted">' + esc(o.email) + (o.phone ? ' · ' + esc(o.phone) : '') + '</p>' +
        '<p class="small muted">' + (st === 'active' ? 'Owner account active' + (o.acceptedAt ? ' since ' + esc(fmtD(o.acceptedAt)) : '') + '.' : 'Invite sent' + (o.sentAt ? ' ' + esc(fmtD(o.sentAt)) : '') + '. The link works until they create their account.') + '</p></div>' + badge + '</div>' +
        '<div class="row row-wrap mt8">' + (st === 'invited' ? '<button type="button" class="btn btn-yellow" data-act="oi-resend">Send the link again</button><button type="button" class="btn" data-act="oi-copy">Copy link</button><button type="button" class="btn" data-act="oi-sim">Open the link as ' + esc(first(o.name)) + ' (prototype)</button>' : '<button type="button" class="btn btn-yellow" data-act="oi-preview">See what ' + esc(first(o.name)) + ' sees</button><button type="button" class="btn" data-act="oi-sim">Open ' + esc(first(o.name)) + '’s account (prototype)</button>') +
        (st === 'invited' ? '<button type="button" class="btn" data-act="oi-preview">Preview the owner view</button>' : '') + '<button type="button" class="btn btn-ghost" data-act="oi-open">Edit details</button></div></div>';
    }
    const li = function (t) { return '<li>' + ic('check', 14) + ' ' + t + '</li>'; };
    return pagehead('Property owner', 'Give the landowner a clear, high-level view of ' + esc(r.name) + '. You keep the day-to-day tools.') + card +
      '<div class="grid2 mt16"><div class="card"><h3>The owner can</h3><ul class="clean small mt8" style="list-style:none;padding:0;margin:8px 0 0">' + [li('See an overview: hunters, dues collected, open positions, activity'), li('See money and documents at a high level'), li('Create listings with AI when spots are open'), li('Add property updates to the ranch record')].join('') + '</ul></div>' +
      '<div class="card"><h3>Stays in your manager account</h3><ul class="clean small mt8" style="list-style:none;padding:0;margin:8px 0 0">' + [li('Applications, hunters and dues reminders'), li('Roster, work days, harvest and expenses'), li('Requests, announcements and the property map'), li('Your crew and who has access')].join('') + '</ul></div></div>' +
      '<div class="note note-blue mt16">' + ic('info', 18) + '<span>The plan stays billed to your account. The owner pays nothing to view. Agreement wording is a draft until an attorney reviews it.</span></div>';
  };

  /* ---- add / edit the owner ---- */
  A.modals.ownerinvite = function () {
    const o = own() || {};
    return { wide: true, html: '<h3 id="mtitle">' + (o.name ? 'Owner details' : 'Add the property owner') + '</h3><p class="muted">We email them a link to create their own owner account. They see the overview, money and documents, and can add listings and property updates.</p>' +
      '<div class="grid2"><div class="field"><label class="f" for="oi-name">Owner’s name</label><input id="oi-name" type="text" autocomplete="off" value="' + esc(o.name || '') + '" placeholder="Walt Hollis"></div><div class="field"><label class="f" for="oi-email">Owner’s email</label><input id="oi-email" type="email" autocomplete="off" value="' + esc(o.email || '') + '" placeholder="walt@example.com"></div></div>' +
      '<div class="field"><label class="f" for="oi-phone">Mobile (optional, for text alerts)</label><input id="oi-phone" type="tel" autocomplete="off" value="' + esc(o.phone || '') + '"></div>' +
      '<label class="check"><input type="checkbox" id="oi-ok"' + (o.authorized ? ' checked' : '') + '> I am authorized by the owner to manage this property and invite them</label>' +
      '<div class="small" id="oi-err" role="alert" style="color:var(--bad,#b42318);min-height:18px"></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-act="oi-send">' + (o.name ? 'Save and send link' : 'Send the link') + '</button></div>' };
  };
  A.ACT['oi-open'] = function () { A.openModal('ownerinvite'); };
  A.ACT['oi-send'] = function () {
    const err = document.getElementById('oi-err'), bad = function (x) { if (err) err.textContent = x; };
    const nm = A.val('oi-name'), em = A.val('oi-email'), ph = A.val('oi-phone'), ok = !!(document.getElementById('oi-ok') || {}).checked;
    if (!nm) return bad('Add the owner’s name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return bad('Enter a valid email address.');
    if (!ok) return bad('Confirm that the owner has authorized you.');
    const prev = own() || {};
    A.S.ranch.owner = Object.assign({}, prev, { name: nm, email: em, phone: ph, authorized: true, invited: true, status: 'invited', sentAt: TODAY_S, token: null });
    tok(A.S.ranch.owner);
    A.log('Owner invited: ' + nm);
    A.openModal('ownersent');
  };
  A.modals.ownersent = function () {
    const o = own(), r = A.S.ranch, who = mgrName();
    return { html: '<div style="text-align:center"><span class="ico-ok">' + ic('mail', 24) + '</span></div><h3 id="mtitle" style="text-align:center;margin-top:10px">Link sent to ' + esc(o.name) + '</h3>' +
      '<p class="muted" style="text-align:center">They create their own login. Their owner account opens with an overview of ' + esc(r.name) + '.</p>' +
      '<div class="eml mt8"><div class="small muted">To: ' + esc(o.email) + '</div><div><strong>' + esc(who) + ' set up ' + esc(r.name) + ' on MyHuntingLand</strong></div>' +
      '<p class="small">Hi ' + esc(first(o.name)) + ', ' + esc(who) + ' manages your hunting lease program on MyHuntingLand. Create your owner account to see hunters, dues and activity at a glance, add listings when spots open, and add property updates. It takes about 2 minutes and costs you nothing.</p><span class="eml-btn">Create my owner account</span></div>' +
      '<div class="mgr-link mt8"><code>' + esc(link(o)) + '</code><button type="button" class="btn btn-sm" data-act="oi-copy">Copy link</button></div>' +
      '<div class="row mt16 row-wrap"><button type="button" class="btn btn-yellow" data-act="oi-sim">Open the link as ' + esc(first(o.name)) + ' (prototype)</button><button type="button" class="btn" data-act="close-modal">Done</button></div>' };
  };
  A.ACT['oi-copy'] = function () { const o = own(); if (!o) return; try { navigator.clipboard.writeText('https://' + link(o)); } catch (e) { /* ignore */ } A.toast('Link copied.'); };
  A.ACT['oi-resend'] = function () { const o = own(); if (!o) return; o.sentAt = TODAY_S; A.toast('Link sent again to ' + o.email + '. (Simulated.)'); A.render(false); };

  /* ---- preview what the owner sees (read only) ---- */
  A.modals.ownerpreview = function () {
    const o = own(), body = A.ownerOverviewHtml ? A.ownerOverviewHtml({ name: mgrName() }, o ? o.name : 'Owner') : '';
    return { wide: true, html: '<h3 id="mtitle">What ' + esc(o ? first(o.name) : 'the owner') + ' sees</h3><p class="small muted">A read-only preview of the owner overview.</p><div style="pointer-events:none;max-height:62vh;overflow:auto;border:1px solid var(--line,#e3dccb);border-radius:12px;padding:8px 18px;background:#fff">' + body + '</div><div class="modal-actions"><button type="button" class="btn btn-primary" data-act="close-modal">Close</button></div>' };
  };
  A.ACT['oi-preview'] = function () { A.openModal('ownerpreview'); };

  /* ---- the owner's page: the link lands here ---- */
  A.ACT['oi-sim'] = function () { const o = own(); if (!o) return; A.S.modal = null; A.go('market-owner-' + tok(o)); };
  const _shellMarket = A.shell.market;
  A.shell.market = function () {
    const parts = A.route.split('-');
    if (parts[1] === 'owner') {
      const sa = A.S.acct, su = A.S.user; A.S.acct = null; A.S.user = null; let head;
      try { head = marketHeader(); } finally { A.S.acct = sa; A.S.user = su; }
      return head + ownerJoinView();
    }
    return _shellMarket.apply(this, arguments);
  };
  function ownerJoinView() {
    const o = own(), r = A.S.ranch, tab = A.S.oiTab || 'new';
    if (!o || status(o) === 'none') return '<main id="main" class="wrap"><div class="card mt24" style="max-width:560px;margin:24px auto"><h1 class="h2">This invitation is no longer active</h1><p class="muted">Ask your manager to send a new link.</p><button type="button" class="btn btn-primary" data-act="go" data-id="market-search">Go to the marketplace</button></div></main>';
    const mgrNm = mgrName();
    return '<main id="main" class="wrap"><div class="card" style="max-width:600px;margin:24px auto">' +
      '<span class="ico-sq">' + ic('fence', 22) + '</span><h1 class="h2 mt8">' + esc(mgrNm) + ' set up ' + esc(r.name) + ' for you</h1>' +
      '<p class="muted">Create your owner account to see how your property is doing, add listings when spots open, and add property updates. It takes about 2 minutes.</p>' +
      '<div class="mgr-prop"><strong>' + esc(r.name) + '</strong><span class="small muted">' + esc(r.county) + ' County · ' + esc(r.acres) + ' acres</span></div>' +
      '<div class="auth-tabs mt16" role="tablist"><button type="button" role="tab" aria-selected="' + (tab === 'new') + '" class="' + (tab === 'new' ? 'on' : '') + '" data-act="oi-tab" data-id="new">Create my login</button><button type="button" role="tab" aria-selected="' + (tab === 'have') + '" class="' + (tab === 'have' ? 'on' : '') + '" data-act="oi-tab" data-id="have">I already have a login</button></div>' +
      '<div class="auth-form mt8">' + (tab === 'new' ? '<div class="field"><label class="f" for="oj-name">Your name</label><input id="oj-name" type="text" value="' + esc(o.name) + '" autocomplete="name"></div>' : '') +
      '<div class="field"><label class="f" for="oj-email">Email</label><input id="oj-email" type="email" value="' + esc(o.email) + '" autocomplete="email"></div>' +
      '<div class="field"><label class="f" for="oj-pw">' + (tab === 'new' ? 'Choose a password (8 or more characters)' : 'Password') + '</label><input id="oj-pw" type="password" autocomplete="' + (tab === 'new' ? 'new-password' : 'current-password') + '"></div>' +
      (tab === 'new' ? '<label class="check"><input type="checkbox" id="oj-terms"> I agree to the Terms, the Privacy Policy and the Platform Agreement as the property owner</label>' : '') +
      '<div class="small" id="oj-err" role="alert" style="color:var(--bad,#b42318);min-height:18px"></div>' +
      '<button type="button" class="btn btn-primary" data-act="oi-go">' + (tab === 'new' ? 'Create my owner account' : 'Sign in') + ' ' + ic('arrow', 16) + '</button></div>' +
      '<div class="note note-blue mt16">' + ic('card', 18) + '<span>' + esc(mgrNm) + ' pays for the plan. You pay nothing to view your property or add listings and updates.</span></div>' +
      '<div class="row mt8"><button type="button" class="linkbtn" data-act="oi-back">Back to the manager’s screen (prototype)</button></div></div></main>';
  }
  A.ACT['oi-tab'] = function (t) { A.S.oiTab = t.dataset.id; A.render(false); };
  A.ACT['oi-back'] = function () { A.go('manager-owner'); };
  A.ACT['oi-go'] = function () {
    const o = own(), tab = A.S.oiTab || 'new', err = document.getElementById('oj-err'), bad = function (x) { if (err) err.textContent = x; };
    const em = A.val('oj-email'), pw = (document.getElementById('oj-pw') || {}).value || '', nm = tab === 'new' ? A.val('oj-name') : o.name;
    if (tab === 'new' && !nm) return bad('Add your name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return bad('Enter a valid email address.');
    if (tab === 'new' && pw.length < 8) return bad('Choose a password with at least 8 characters.');
    if (tab === 'have' && !pw) return bad('Enter your password.');
    if (tab === 'new' && !(document.getElementById('oj-terms') || {}).checked) return bad('Please agree to the Terms, the Privacy Policy and the Platform Agreement.');
    const mgrAcct = A.S.acct || { name: mgrName(), email: mgrEmail() };
    A._mgrAcct = A.S.acct || null; A._mgrBack = true; A._mgrInfoBefore = A.S.managerInfo || null;
    o.status = 'active'; o.acceptedAt = TODAY_S; o.name = nm; o.email = em;
    A.S.managerInfo = { name: mgrAcct.name, email: mgrAcct.email, phone: '', since: TODAY_S };
    A.S.acct = { name: nm, email: em, role: 'manager', kind: 'manager', who: 'owner', paid: true, card: null, billedTo: mgrAcct.name, registered: true, nca: { name: nm, at: TODAY_S } };
    A.S.ownerTools = false; A.S.ownerPeek = false; A.S.user = null;
    A.go('manager-overview'); A.toast('Welcome, ' + first(nm) + '. Your owner account is ready.');
  };

  /* ---- owner reached via the link: a way back to the manager's screen (prototype only) ---- */
  A.ACT['oi-return'] = function () {
    if (!A._mgrBack) return;
    A.S.acct = A._mgrAcct; A.S.managerInfo = A._mgrInfoBefore; A._mgrAcct = null; A._mgrBack = false; A.S.ownerTools = false; A.S.ownerPeek = false;
    A.go('manager-owner'); A.toast('Back in the manager account. The owner now shows as Active.');
  };
  const _shell = A.shell.manager;
  A.shell.manager = function () {
    let h = _shell.apply(this, arguments);
    const a = A.S.acct;
    if (a && a.who === 'owner') h = h.replace(/<button type="button" class="n"[^>]*data-id="manager-owner"[^>]*>[\s\S]*?<\/button>/, '');
    if (a && a.who === 'owner' && A._mgrBack) h = h.replace('<main class="main">', '<main class="main"><div class="note note-yellow mb16">' + ic('info', 18) + '<span class="grow"><strong>Prototype:</strong> you are looking at the owner account ' + esc(a.name) + ' just created.</span><button type="button" class="btn btn-sm" data-act="oi-return">Back to the manager’s screen</button></div>');
    return h;
  };
})();
