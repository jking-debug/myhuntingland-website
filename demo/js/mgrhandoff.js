/* Owner hands the property to a manager. The owner enters the property basics, then sends the manager a link. The manager
   creates their own login, finishes game and amenities, lease program and the listing, and ends up in the manager portal.
   Prototype: one browser holds both people, so "Open the link as the manager" switches the view and "Back to owner view" switches back. */
(function () {
  const reg0 = function () { return A.S.reg; };
  const tok = function () { return 'jk' + Math.random().toString(36).slice(2, 8); };
  const isHost = function () { return !!(A.S.acct && A.S.acct.kind === 'host'); };
  const canDelegate = function (R) { return R.role === 'Owner' && !isHost() && !(A.S.acct && A.S.acct.registered) && !A.S.sim; };
  const first = function (n) { return String(n || '').trim().split(/\s+/)[0] || 'there'; };
  const link = function (h) { return 'myhuntingland.com/join/' + h.token; };

  /* ---- the question on the registration form ---- */
  A.mgrBox = function (R) {
    if (!canDelegate(R)) return '';
    const other = R.mgr === 'other';
    const opt = function (id, t, d) { return '<button type="button" class="rg-mgr-opt' + (R.mgr === id || (!R.mgr && id === 'self') ? ' on' : '') + '" data-act="mgr-pick" data-id="' + id + '" aria-pressed="' + (R.mgr === id || (!R.mgr && id === 'self')) + '"><span class="rg-mgr-dot"></span><span><strong>' + t + '</strong><span class="small muted">' + d + '</span></span></button>'; };
    return '<div class="rg-mgr"><h4>Who will manage your hunters on myhuntingland.com?</h4><p class="small muted">This person runs your myhuntingland.com account: the listing, applications, hunters and dues.</p>' +
      '<div class="rg-mgr-opts">' + opt('self', 'I will manage my hunters myself', 'You finish the registration and write the listing now.') + opt('other', 'Someone else will manage them', 'You enter the property basics. We send them a link to create their own myhuntingland.com login and finish the rest.') + '</div>' +
      (other ? '<div class="grid3 mt8">' + rgIn('rg-mgrname', 'Manager’s name', 'mgrName', R.mgrName || '', 'text', 'Maria Gonzales') + rgIn('rg-mgremail', 'Manager’s email', 'mgrEmail', R.mgrEmail || '', 'email', 'maria@example.com') + rgIn('rg-mgrphone', 'Mobile (optional)', 'mgrPhone', R.mgrPhone || '', 'tel', '(361) 555-0100') + '</div>' +
        '<div class="note note-blue mt8">' + ic('info', 18) + '<span>They get their own login. The ' + money(PRICING.month) + ' a month plan stays on your account, and you can see everything they set up.</span></div>' : '') + '</div>';
  };
  A.ACT['mgr-pick'] = function (t) { const R = reg0(); R.mgr = t.dataset.id; R.err = ''; A.render(false); };

  /* ---- Continue on step 1 becomes "Send to the manager" ---- */
  const _next = A.ACT['rg-next'];
  A.ACT['rg-next'] = function () {
    const R = reg0();
    if (R.step === 0 && R.mgr === 'other' && canDelegate(R)) {
      let e = validStep(0);
      if (!e && !String(R.mgrName || '').trim()) e = 'Add the manager’s name.';
      if (!e && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(R.mgrEmail || '').trim())) e = 'Add a valid email for the manager so we can send the link.';
      if (!e && String(R.mgrEmail).trim().toLowerCase() === String(R.email || '').trim().toLowerCase()) e = 'That is your own email. Choose “I will manage my hunters myself” instead.';
      if (e) { R.err = e; A.render(false); return; }
      if (R.checking) return;
      if (A.nrm(R.town) !== R.cityCheckedFor) { A.cityCheck(R, function () { A.ACT['rg-next'](); }); return; }
      R.err = '';
      const snap = JSON.parse(JSON.stringify(R)); snap.err = ''; snap.checking = false;
      A.S.handoff = { token: tok(), status: 'sent', sentAt: TODAY_S, ranchName: R.ranch.trim(), owner: { name: R.name, email: R.email }, mgr: { name: R.mgrName.trim(), email: R.mgrEmail.trim(), phone: String(R.mgrPhone || '').trim() }, reg: snap };
      A.log('Invitation sent to ' + R.mgrName.trim() + ' to manage ' + R.ranch.trim());
      A.render(false); A.openModal('mgrsent', {});
      return;
    }
    return _next.apply(this, arguments);
  };
  const _vr = viewRegister;
  viewRegister = function () {
    const R = reg0(); let h = _vr.apply(this, arguments);
    if (canDelegate(R) && R.mgr === 'other' && R.step === 0) {
      h = h.replace('data-act="rg-next">Continue</button>', 'data-act="rg-next">Send to ' + esc(first(R.mgrName) === 'there' ? 'my manager' : first(R.mgrName)) + ' ' + ic('arrow', 16) + '</button>');
      h = h.replace('<h2 class="sr">', '<div class="note note-blue mt16">' + ic('users', 18) + '<span>You only fill in this page. <strong>' + esc(first(R.mgrName) === 'there' ? 'Your manager' : R.mgrName.trim()) + '</strong> completes game and amenities, the lease program and the listing in their own account.</span></div><h2 class="sr">');
    }
    if (A.S.sim === 'manager' && A.S.handoffFrom && R.step === 1) {
      const hf = A.S.handoffFrom;
      h = h.replace('<h2 class="sr">', '<div class="note note-green mt16">' + ic('check', 18) + '<span class="grow"><strong>' + esc(hf.owner.name) + ' already entered the property basics.</strong> Finish game and amenities, the lease program and the review. <button type="button" class="linkbtn" data-act="rg-edit" data-id="0">See the basics</button></span></div><h2 class="sr">');
    }
    return h;
  };

  /* ---- what the owner sees afterward, until the manager is done ---- */
  const _rv = registerView;
  registerView = function () {
    const hf = A.S.handoff, ac = A.S.acct || {};
    if (hf && hf.status !== 'done' && !ac.registered && !A.S.sim) return waitView(hf);
    return _rv.apply(this, arguments);
  };
  function waitView(hf) {
    const acc = hf.status === 'accepted', m = hf.mgr;
    const step = function (done, txt, sub) { return '<li class="' + (done ? 'ok' : '') + '"><span class="dot">' + (done ? ic('check', 14) : '') + '</span><span><strong>' + txt + '</strong>' + (sub ? '<span class="small muted block">' + sub + '</span>' : '') + '</span></li>'; };
    return '<div class="rg" id="main"><div class="rg-head"><h1>' + (acc ? esc(m.name) + ' is finishing ' + esc(hf.ranchName) : 'Waiting for ' + esc(m.name) + ' to finish ' + esc(hf.ranchName)) + '</h1><p class="muted">' + (acc ? 'They created their own login on ' + esc(fmtD(hf.acceptedAt)) + ' and are completing the registration.' : 'We emailed the link to ' + esc(m.email) + '. Nothing else is needed from you.') + '</p></div>' +
      '<div class="card"><ol class="mgr-steps">' + step(true, 'You entered the property basics', esc(hf.ranchName) + ' · ' + esc(hf.reg.county) + ' County · ' + esc(hf.reg.acres) + ' acres') +
      step(true, 'Invitation sent to ' + esc(m.name), esc(m.email) + ' · ' + esc(fmtD(hf.sentAt))) +
      step(acc, esc(first(m.name)) + ' creates their own login', acc ? 'Done ' + esc(fmtD(hf.acceptedAt)) : 'Opens the link, then signs up or signs in') +
      step(false, esc(first(m.name)) + ' finishes game, amenities, lease program and the listing', 'Then the manager portal opens for both of you') + '</ol></div>' +
      '<div class="card mt16"><h3>Invitation link</h3><div class="mgr-link"><code>' + esc(link(hf)) + '</code><button type="button" class="btn btn-sm" data-act="mgr-copy">Copy link</button></div>' +
      '<div class="row row-wrap mt8"><button type="button" class="btn btn-sm" data-act="mgr-resend">Send it again</button><button type="button" class="btn btn-sm" data-act="mgr-change">Use a different manager</button><button type="button" class="btn btn-sm" data-act="mgr-self">I will manage my hunters myself instead</button></div></div>' +
      '<div class="note note-yellow mt16">' + ic('play', 18) + '<span class="grow"><strong>Prototype:</strong> see what ' + esc(first(m.name)) + ' sees when they open the link.</span><button type="button" class="btn btn-sm btn-yellow" data-act="mgr-sim">Open the link as ' + esc(first(m.name)) + '</button></div></div>';
  }
  A.ACT['mgr-copy'] = function () { const h = A.S.handoff; try { navigator.clipboard.writeText('https://' + link(h)); } catch (e) { /* ignore */ } A.toast('Link copied.'); };
  A.ACT['mgr-resend'] = function () { A.toast('Invitation sent again to ' + A.S.handoff.mgr.email + '. (Simulated.)'); };
  A.ACT['mgr-change'] = function () { const h = A.S.handoff, R = reg0(); A.S.handoff = null; R.step = 0; R.mgr = 'other'; A.go('manager-register'); A.toast('Choose a different manager and send the link again. The old link no longer works.'); };
  A.ACT['mgr-self'] = function () { const h = A.S.handoff; A.S.handoff = null; const R = reg0(); R.mgr = 'self'; R.step = 1; A.go('manager-register'); A.toast('You are the manager. Finish the registration. The old link no longer works.'); };

  /* ---- email the manager gets, shown right after sending ---- */
  A.modals.mgrsent = function () {
    const h = A.S.handoff, m = h.mgr, o = h.owner;
    return { html: '<div style="text-align:center"><span class="ico-ok">' + ic('mail', 24) + '</span></div><h3 id="mtitle" style="text-align:center;margin-top:10px">Link sent to ' + esc(m.name) + '</h3>' +
      '<p class="muted" style="text-align:center">They create their own login, finish the rest of the registration, and the portal opens for them.</p>' +
      '<div class="eml mt8"><div class="small muted">To: ' + esc(m.email) + '</div><div><strong>' + esc(o.name) + ' asked you to manage ' + esc(h.ranchName) + ' on MyHuntingLand</strong></div>' +
      '<p class="small">Hi ' + esc(first(m.name)) + ', ' + esc(o.name) + ' entered the basics for ' + esc(h.ranchName) + ' (' + esc(h.reg.county) + ' County). Create your login to finish game and amenities, the lease program and the listing. It takes about 3 minutes.</p>' +
      '<span class="eml-btn">Open my invitation</span></div>' +
      '<div class="mgr-link mt8"><code>' + esc(link(h)) + '</code><button type="button" class="btn btn-sm" data-act="mgr-copy">Copy link</button></div>' +
      '<div class="row mt16 row-wrap"><button type="button" class="btn btn-yellow" data-act="mgr-sim">Open the link as ' + esc(first(m.name)) + ' (prototype)</button><button type="button" class="btn" data-act="close-modal">Done</button></div>' };
  };

  /* ---- the manager's page: the link lands here ---- */
  A.ACT['mgr-sim'] = function () { A.S.modal = null; A.go('market-join-' + (A.S.handoff ? A.S.handoff.token : 'x')); };
  const _shellMarket = A.shell.market;
  A.shell.market = function () {
    const parts = A.route.split('-');
    if (parts[1] === 'join') {
      const sa = A.S.acct, su = A.S.user; A.S.acct = null; A.S.user = null; let head;
      try { head = marketHeader(); } finally { A.S.acct = sa; A.S.user = su; }
      return head + joinView();
    }
    return _shellMarket();
  };
  function joinView() {
    const hf = A.S.handoff, tab = A.S.joinTab || 'new';
    if (!hf) return '<main id="main" class="wrap"><div class="card mt24" style="max-width:560px;margin:24px auto"><h1 class="h2">This invitation is no longer active</h1><p class="muted">The owner may have changed managers or finished the registration themselves. Ask them to send a new link.</p><button type="button" class="btn btn-primary" data-act="go" data-id="market-search">Go to the marketplace</button></div></main>';
    const o = hf.owner, r = hf.reg, m = hf.mgr, near = A.nearLine ? A.nearLine(r) : '';
    return '<main id="main" class="wrap"><div class="card" style="max-width:600px;margin:24px auto">' +
      '<span class="ico-sq">' + ic('fence', 22) + '</span><h1 class="h2 mt8">' + esc(o.name) + ' asked you to manage ' + esc(hf.ranchName) + '</h1>' +
      '<p class="muted">' + esc(o.name) + ' entered the property basics. Create your own login to finish the rest. It takes about 3 minutes.</p>' +
      '<div class="mgr-prop"><strong>' + esc(hf.ranchName) + '</strong><span class="small muted">' + esc(r.town) + ', ' + esc(r.county) + ' County · ' + esc(r.acres) + ' acres' + (near ? ' · ' + esc(near) : '') + '</span></div>' +
      '<div class="auth-tabs mt16" role="tablist"><button type="button" role="tab" aria-selected="' + (tab === 'new') + '" class="' + (tab === 'new' ? 'on' : '') + '" data-act="join-tab" data-id="new">Create my login</button><button type="button" role="tab" aria-selected="' + (tab === 'have') + '" class="' + (tab === 'have' ? 'on' : '') + '" data-act="join-tab" data-id="have">I already have a login</button></div>' +
      '<div class="auth-form mt8">' + (tab === 'new' ? '<div class="field"><label class="f" for="jn-name">Your name</label><input id="jn-name" type="text" value="' + esc(m.name) + '" autocomplete="name"></div>' : '') +
      '<div class="field"><label class="f" for="jn-email">Email</label><input id="jn-email" type="email" value="' + esc(m.email) + '" autocomplete="email"></div>' +
      '<div class="field"><label class="f" for="jn-pw">' + (tab === 'new' ? 'Choose a password (8 or more characters)' : 'Password') + '</label><input id="jn-pw" type="password" autocomplete="' + (tab === 'new' ? 'new-password' : 'current-password') + '"></div>' +
      (tab === 'new' ? '<label class="check"><input type="checkbox" id="jn-terms"> I agree to the Terms, the Privacy Policy and the Platform Agreement for managing this property</label>' : '') +
      '<div class="small" id="jn-err" role="alert" style="color:var(--bad,#b42318);min-height:18px"></div>' +
      '<button type="button" class="btn btn-primary" data-act="join-go">' + (tab === 'new' ? 'Create my login and continue' : 'Sign in and continue') + ' ' + ic('arrow', 16) + '</button></div>' +
      '<div class="note note-blue mt16">' + ic('card', 18) + '<span>' + esc(o.name) + ' pays for the plan (' + money(PRICING.month) + ' a month). You pay nothing to manage this property.</span></div>' +
      '<div class="row mt8"><button type="button" class="linkbtn" data-act="join-back">Back to the owner’s screen (prototype)</button></div></div></main>';
  }
  A.ACT['join-tab'] = function (t) { A.S.joinTab = t.dataset.id; A.render(false); };
  A.ACT['join-back'] = function () { A.go('manager-register'); };
  A.ACT['join-go'] = function () {
    const hf = A.S.handoff, tab = A.S.joinTab || 'new', err = document.getElementById('jn-err'), bad = function (x) { if (err) err.textContent = x; };
    const em = A.val('jn-email'), pw = (document.getElementById('jn-pw') || {}).value || '', nm = tab === 'new' ? A.val('jn-name') : hf.mgr.name;
    if (tab === 'new' && !nm) return bad('Add your name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return bad('Enter a valid email address.');
    if (tab === 'new' && pw.length < 8) return bad('Choose a password with at least 8 characters.');
    if (tab === 'have' && !pw) return bad('Enter your password.');
    if (tab === 'new' && !document.getElementById('jn-terms').checked) return bad('Please agree to the Terms, the Privacy Policy and the Platform Agreement.');
    A._ownerStash = JSON.stringify(A.S, function (k, v) { return k === 'modal' ? undefined : v; });
    hf.status = 'accepted'; hf.acceptedAt = TODAY_S; hf.mgr.name = nm; hf.mgr.email = em;
    const R = Object.assign(newReg(), JSON.parse(JSON.stringify(hf.reg)), { name: nm, email: em, phone: hf.mgr.phone || '', role: 'Property manager', mgr: 'self', step: 1, err: '', checking: false });
    A.S.sim = 'manager'; A.S.handoffFrom = JSON.parse(JSON.stringify(hf)); A.S.handoff = null;
    A.S.acct = { name: nm, email: em, role: 'manager', kind: 'manager', paid: true, card: null, billedTo: hf.owner.name, registered: false, nca: { name: nm, at: TODAY_S } };
    A.S.reg = R; A.S.user = null;
    A.go('manager-register'); A.toast('Welcome, ' + first(nm) + '. Your login is ready. ' + hf.owner.name + ' already entered the property basics.');
  };

  /* ---- when the manager finishes: keep the manager view, mark it done ---- */
  const _fin = A.ACT['rg-finish'];
  A.ACT['rg-finish'] = function () {
    const keep = { sim: A.S.sim, hf: A.S.handoffFrom, st: A._ownerStash }, wasSim = A.S.sim === 'manager';
    _fin.apply(this, arguments);
    if (wasSim && A.S && A.S.acct && A.S.acct.registered) {
      A.S.sim = keep.sim; A.S.handoffFrom = keep.hf; if (A.S.handoffFrom) A.S.handoffFrom.status = 'done';
      if (A.S.ranch) A.S.ranch.owner = { name: keep.hf.owner.name, email: keep.hf.owner.email };
      if (A.S.modal && A.S.modal.type === 'regmore') A.S.modal = null;
      A.render(false);
    }
  };

  /* ---- prototype bar: switch back to the owner ---- */
  const _pb = A.protobar;
  A.protobar = function () {
    const h = _pb.apply(this, arguments);
    if (A.S.sim !== 'manager' || !A.S.handoffFrom) return h;
    return h.replace('<span class="sp"></span>', '<span class="pb-sim">Viewing as ' + esc(first(A.S.acct && A.S.acct.name)) + ' (manager)</span><button type="button" class="pb-btn pb-reg" data-act="sim-back">Back to ' + esc(first(A.S.handoffFrom.owner.name)) + '’s view</button><span class="sp"></span>');
  };
  A.ACT['sim-back'] = function () {
    const mgr = A.S, hf = mgr.handoffFrom, done = !!(mgr.acct && mgr.acct.registered);
    const s = SEED(), st = JSON.parse(A._ownerStash || '{}');
    if (done) { /* the owner now sees the finished property in their own account */
      Object.keys(mgr).forEach(function (k) { s[k] = mgr[k]; });
      s.sim = null; s.handoffFrom = null; s.handoff = null; s.reg = null;
      s.acct = Object.assign({}, st.acct || {}, { registered: true, paid: true });
      s.modal = null; A.S = s; A.go('manager-dashboard'); A.toast(first(hf.owner.name) + ', ' + hf.mgr.name + ' finished the registration. The property is in your account.');
    } else {
      Object.keys(st).forEach(function (k) { s[k] = st[k]; });
      s.modal = null; s.sim = null; if (s.handoff) { s.handoff.status = 'accepted'; s.handoff.acceptedAt = TODAY_S; }
      A.S = s; A.go('manager-register'); A.toast('Back to the owner view. ' + hf.mgr.name + ' has created a login and is finishing the registration.');
    }
  };
})();
