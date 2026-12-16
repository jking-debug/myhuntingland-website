/* Two different registrations: a PROPERTY OWNER and a LEASE MANAGER.
   Owner: owns the land, names the lease, and can hand the myhuntingland.com account and member management to someone else (mgrhandoff.js).
   Manager: runs a property for a landowner, so we collect the landowner and an authorization before they can list it.
   Both have their own button in the prototype bar and their own choice on the sign-up screen. */
(function () {
  A.regWho = function (R) { return !R || !R.role || R.role === 'Owner' ? 'owner' : 'manager'; };

  /* ---- extra block on the property step ---- */
  const refField = function (R) {
    if (R.refCode === undefined && A.S.refBy) R.refCode = A.S.refBy.code;
    return '<div class="rg-ref">' + rgIn('rg-ref', 'Referral code (optional)', 'refCode', R.refCode || '', 'text', 'Were you referred by someone? Enter their code') + '</div>';
  };
  A.whoBox = function (R) {
    if (A.S.sim) return '';
    if (A.regWho(R) === 'owner') {
      return '<div class="rg-land"><div class="grid2">' + rgIn('rg-legal', 'Property owner', 'legalName', R.legalName || '', 'text', 'You, your LLC or your family name') + rgIn('rg-nick', 'Nickname (optional)', 'nickname', R.nickname || '', 'text', 'Mr. Walt, the Hollis family') + '</div>' +
        '<p class="xs muted" style="margin:-6px 0 12px">The property owner is the landowner named on your lease agreements. Leave it blank to use your own name. The nickname is optional: a name your hunters know you by, like “Mr. Walt”. Your full name stays on agreements.</p></div>' + refField(R);
    }
    return '<div class="rg-mgr rg-land"><h4>The landowner</h4><p class="small muted">Tell us who owns the property. They are named on the lease agreements, and we invite them to view the property once you register.</p>' +
      '<div class="grid3">' + rgIn('rg-ownername', 'Landowner’s name', 'ownerName', R.ownerName || '', 'text', 'Walt Hollis') + rgIn('rg-owneremail', 'Landowner’s email', 'ownerEmail', R.ownerEmail || '', 'email', 'walt@example.com') + rgIn('rg-ownerphone', 'Landowner’s mobile (optional)', 'ownerPhone', R.ownerPhone || '', 'tel', '(361) 555-0100') + '</div>' +
      '<label class="check"><input type="checkbox" data-chg="rg-bool" data-k="ownerOk"' + (R.ownerOk ? ' checked' : '') + '> I am authorized by the landowner to list and lease this property</label>' +
      '<div class="note note-blue mt8">' + ic('info', 18) + '<span>You are registering as the lease manager. The ' + money(PRICING.month) + ' a month plan is billed to you, and the landowner is not charged.</span></div></div>' + refField(R);
  };
  const _vs = validStep;
  validStep = function (n) {
    const e = _vs.apply(this, arguments); if (e) return e;
    const R = reg(); if (n !== 0 || A.regWho(R) !== 'manager' || A.S.sim) return e;
    if (!String(R.ownerName || '').trim()) return 'Add the landowner’s name.';
    if (!/^\S+@\S+\.\S+$/.test(String(R.ownerEmail || '').trim())) return 'Add the landowner’s email so we can invite them.';
    if (!R.ownerOk) return 'Confirm that the landowner has authorized you to list this property.';
    return e;
  };

  /* ---- page heading, badge and review row ---- */
  const _vr = viewRegister;
  viewRegister = function () {
    let h = _vr.apply(this, arguments); const R = reg(), w = A.regWho(R);
    if (R.step === 0 || R.step === 3 || true) {
      const chip = '<div class="rg-who rg-who-' + w + '">' + ic(w === 'owner' ? 'fence' : 'home', 16) + ' ' + (w === 'owner' ? 'Property owner registration' : 'Lease manager registration') + '</div>';
      h = h.replace('<ol class="rg-steps"', chip + '<ol class="rg-steps"');
    }
    if (!A.S.addingRanch) h = h.replace('Register your property</h1>', (w === 'owner' ? 'Register your property' : 'Register the property you manage') + '</h1>');
    h = h.replace(/<p class="muted">About five minutes\.[^<]*<\/p>/, '<p class="muted">' + (w === 'owner' ? 'You own the land. ' : 'You run leases for a landowner. ') + 'About five minutes. It is saved to your account and you can change everything later.</p>');
    if (R.step === 3 && w === 'manager' && !A.S.sim && R.ownerName) h = h.replace('<h3>Check your details</h3>', '<h3>Check your details</h3>' + reviewRow('Landowner', esc(R.ownerName) + ' · ' + esc(R.ownerEmail), 0));
    if (R.step === 3 && w === 'owner' && !A.S.sim && (String(R.legalName || '').trim() || String(R.nickname || '').trim())) h = h.replace('<h3>Check your details</h3>', '<h3>Check your details</h3>' + reviewRow('Property owner', esc(String(R.legalName || '').trim() || 'You') + (String(R.nickname || '').trim() ? ' · known as “' + esc(String(R.nickname).trim()) + '”' : ''), 0));
    return h;
  };

  /* ---- keep the landowner and referral code on the saved property ---- */
  const _fin = A.ACT['rg-finish'];
  A.ACT['rg-finish'] = function () {
    const R = A.S.reg, snap = R ? { who: A.regWho(R), name: String(R.ranch || '').trim(), on: R.ownerName, oe: R.ownerEmail, op: R.ownerPhone, lg: R.legalName, nk: R.nickname, rc: R.refCode } : null, sim = A.S.sim;
    _fin.apply(this, arguments);
    if (!snap || !A.S.ranch || A.S.ranch.name !== snap.name) return;
    if (snap.who === 'manager' && !sim && snap.on) A.S.ranch.owner = { name: snap.on, email: snap.oe, phone: snap.op || '', authorized: true, invited: true };
    if (snap.who === 'owner' && snap.lg) A.S.ranch.legalName = snap.lg;
    if (snap.who === 'owner' && snap.nk && String(snap.nk).trim()) A.S.ranch.ownerNickname = String(snap.nk).trim();
    if (snap.rc) A.S.ranch.refCode = snap.rc;
    if (A.S.acct && !A.S.acct.who && !sim) A.S.acct.who = snap.who;
  };

  /* ---- plan page and sidebar wording ---- */
  const _pv = planView;
  planView = function () {
    const h = _pv.apply(this, arguments), ac = A.S.acct;
    if (!ac || ac.who !== 'manager') return h;
    return h.replace('<div class="note note-blue mb16">', '<div class="note note-yellow mb16">' + ic('info', 18) + '<span><strong>You are registering as the lease manager.</strong> The plan is billed to you. In the next step we ask for the landowner’s name and email, and for your authorization to list their property.</span></div><div class="note note-blue mb16">');
  };
  const _sm = A.shell.manager;
  A.shell.manager = function () {
    const h = _sm.apply(this, arguments), ac = A.S.acct;
    return ac && ac.who === 'owner' ? h.replace(/Lease manager account/g, 'Property owner account') : h;
  };

  /* ---- prototype bar: one button for each registration ---- */
  const _pb = A.protobar;
  A.protobar = function () {
    return _pb.apply(this, arguments).replace('<button type="button" class="pb-btn pb-reg" data-act="try-reg">Try registration</button>',
      '<button type="button" class="pb-btn pb-reg" data-act="try-reg-owner">Register as owner</button><button type="button" class="pb-btn pb-reg" data-act="try-reg-manager">Register as manager</button>');
  };
  const startAs = function (who) {
    const ac = A.S.acct, role = who === 'owner' ? 'Owner' : 'Property manager';
    if (ac && ac.registered) { A.ACT['add-ranch'](); if (A.S.reg) A.S.reg.role = role; A.render(false); A.toast('Adding a property as a ' + (who === 'owner' ? 'property owner' : 'lease manager') + '.'); return; }
    if (ac && A.S.reg && A.regWho(A.S.reg) === who) { A.go(ac.paid ? 'manager-register' : 'manager-plan'); return; }
    const nm = who === 'owner' ? 'Rene Vargas' : 'Maria Gonzales', em = who === 'owner' ? 'rene@example.com' : 'maria@example.com';
    A.S.acct = { name: nm, email: em, role: 'manager', kind: 'manager', who: who, paid: true, card: { last4: '4242', brand: 'Visa' }, registered: false, nca: { name: nm, at: TODAY_S } };
    A.S.reg = newReg(); A.S.reg.name = nm; A.S.reg.email = em; A.S.reg.phone = '(361) 555-0144'; A.S.reg.role = role; A.S.addingRanch = false;
    A.go('manager-register');
  };
  A.ACT['try-reg-owner'] = function () { startAs('owner'); };
  A.ACT['try-reg-manager'] = function () { startAs('manager'); };
  A.ACT['try-reg'] = A.ACT['try-reg-owner'];

  /* ---- sign-up screen: owner and manager are two choices ---- */
  const roleBtn = function (a, id, icon, title, sub) {
    return '<button type="button" role="radio" aria-checked="' + (a.role === id) + '" class="auth-role' + (a.role === id ? ' on' : '') + '" data-act="auth-role" data-id="' + id + '"><span class="ar-i">' + ic(icon, 22) + '</span><span class="ar-t"><b>' + title + '</b><small>' + sub + '</small></span><span class="ar-c" aria-hidden="true">' + ic('check', 14) + '</span></button>';
  };
  const _si = A.modals.signin;
  A.modals.signin = function () {
    const r = _si.apply(this, arguments), a = authSt(); if (!r || !r.html || a.tab !== 'up') return r;
    let h = r.html.replace(/<button type="button" role="radio" aria-checked="(?:true|false)" class="auth-role(?: on)?" data-act="auth-role" data-id="manager">[\s\S]*?<\/button>/, function () {
      return roleBtn(a, 'owner', 'fence', 'Property owner', 'You own the land. Register it, then manage it yourself or hand it to a manager.') + roleBtn(a, 'manager', 'home', 'Lease manager', 'You run a property for a landowner: listing, hunters, dues and day hunts.');
    });
    if (a.role === 'owner') h = h.replace('Create hunter account', 'Create owner account');
    if (a.role === 'owner') h = h.replace('Create your manager account', 'Create your property owner account');
    return Object.assign({}, r, { html: h });
  };
  const _tab = A.ACT['auth-tab'];
  A.ACT['auth-tab'] = function (t) { const a = authSt(); if (t.dataset.id === 'in' && a.role === 'owner') a.role = 'manager'; return _tab.apply(this, arguments); };
  const _go = A.ACT['auth-go'];
  A.ACT['auth-go'] = function () {
    const a = authSt(); let who = null;
    if (a.tab === 'up') { if (a.role === 'owner') { who = 'owner'; a.role = 'manager'; } else if (a.role === 'manager') who = 'manager'; }
    _go.apply(this, arguments);
    if (who === 'owner' && A.S.modal) a.role = 'owner';
    if (who && A.S.acct && A.S.acct.who === undefined && !A.S.acct.registered && A.S.reg) { A.S.acct.who = who; A.S.reg.role = who === 'owner' ? 'Owner' : 'Property manager'; }
  };
  const _start = A.ACT['rg-start'];
  A.ACT['rg-start'] = function () { _start.apply(this, arguments); const a = authSt(); if (!A.S.acct && a.intent === 'list') { a.role = 'owner'; A.render(false); } };
})();
