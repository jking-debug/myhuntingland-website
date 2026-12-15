/* Referral program. Anyone with an account (owner, manager, hunter, day hunt host) gets a personal link and code.
   They refer a property, a hunter or a day hunt host. When the referred account pays, the referrer earns a fee, paid into their bank online.
   Every portal has a "Refer and earn" page to track who was invited, who joined, what was earned and what was paid.
   All amounts are placeholders for the prototype and need a business decision and attorney review. */
(function () {
  const REF = { property: 100, host: 50, hunter: 10, holdDays: 30 };
  const TYPES = { property: ['A property or lease', 'Registers a property and pays the first month of the plan'], host: ['A day hunt host', 'Gets their first confirmed day hunt booking'], hunter: ['A hunter', 'Buys a hunter plan'] };
  const STAGES = ['invited', 'signed', 'registered', 'earned', 'paid'];
  const STAGE_LABEL = { invited: 'Invited', signed: 'Signed up', registered: 'Registered', earned: 'Earned', paid: 'Paid' };
  const BADGE = { invited: 'b-mute', signed: 'b-info', registered: 'b-info', earned: 'b-warn', paid: 'b-ok' };
  const NEXT_NOTE = {
    invited: 'They opened your link and created an account.',
    signed: 'They finished registering.',
    registered: 'Their first payment came through, so the fee is earned. It is paid after a hold period.',
    earned: 'The hold period ended and the fee was paid to your bank.'
  };
  const d2 = function (s) { return new Date(s + 'T12:00:00Z'); };
  const lbl = function (s) { return s ? d2(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : ''; };
  const plus = function (s, n) { const d = d2(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

  function st() {
    if (!A.S.ref) {
      A.S.ref = {
        bank: 'Chase ••6021', payoutOk: true,
        items: [
          { id: 'rf1', who: 'Hollis Ranch', sub: 'Kerr County', type: 'property', stage: 'paid', fee: 100, invited: '2026-09-12', earned: '2026-10-03', paid: '2026-11-02' },
          { id: 'rf2', who: 'Dos Equis Land & Cattle', sub: 'Webb County', type: 'property', stage: 'earned', fee: 100, invited: '2026-10-20', earned: '2026-11-18' },
          { id: 'rf3', who: 'Maria Santos', sub: 'Hunter', type: 'hunter', stage: 'earned', fee: 10, invited: '2026-11-14', earned: '2026-11-21' },
          { id: 'rf4', who: 'Bar-T Outfitters', sub: 'Day hunts near Uvalde', type: 'host', stage: 'registered', fee: 0, invited: '2026-11-10' },
          { id: 'rf5', who: 'Pecos Bend Ranch', sub: 'Reeves County', type: 'property', stage: 'signed', fee: 0, invited: '2026-11-19' },
          { id: 'rf6', who: 'J. Whitaker', sub: 'whitaker@example.com', type: 'property', stage: 'invited', fee: 0, invited: '2026-11-23' }
        ]
      };
    }
    return A.S.ref;
  }
  const viewerName = function (kind) {
    const a = A.S.acct;
    if (kind === 'member') return (A.S.user && A.S.user.name) || 'Alex Rivera';
    if (a && a.name) return a.name;
    try { return mgrIdentity().name; } catch (e) { return 'Rene Vargas'; }
  };
  const codeOf = function (name) { const p = String(name).trim().toLowerCase().split(/\s+/); let h = 0; String(name).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) % 9973; }); return (p[0] || 'me') + '-' + ((p[1] || 'x')[0]) + h.toString(36).slice(0, 3); };
  const linkOf = function (kind) { return 'myhuntingland.com/r/' + codeOf(viewerName(kind)); };
  const feeOf = function (i) { return i.fee || REF[i.type]; };
  const sum = function (list, f) { return list.reduce(function (n, i) { return n + f(i); }, 0); };
  const payOn = function (i) { return plus(i.earned, REF.holdDays); };
  A.refStats = function () {
    const it = st().items, e = it.filter(function (i) { return i.stage === 'earned'; }), p = it.filter(function (i) { return i.stage === 'paid'; }), o = it.filter(function (i) { return i.stage !== 'earned' && i.stage !== 'paid'; });
    return { n: it.length, joined: it.filter(function (i) { return i.stage !== 'invited'; }).length, earned: sum(e, feeOf), paid: sum(p, feeOf), open: o.length, potential: sum(o, function (i) { return REF[i.type]; }) };
  };

  /* ---------- the page inside each portal ---------- */
  function refView(kind) {
    const S = st(), it = S.items, k = A.refStats(), link = linkOf(kind);
    const feeRows = Object.keys(TYPES).map(function (t) { return '<tr><td><strong>' + TYPES[t][0] + '</strong><div class="small muted">' + TYPES[t][1] + '</div></td><td><strong>' + money(REF[t]) + '</strong></td></tr>'; }).join('');
    const rows = it.map(function (i) {
      const fee = i.stage === 'earned' || i.stage === 'paid' ? '<strong>' + money(feeOf(i)) + '</strong>' : '<span class="muted">' + money(REF[i.type]) + ' when they pay</span>';
      const when = i.stage === 'paid' ? 'Paid ' + lbl(i.paid) : i.stage === 'earned' ? 'Pays ' + lbl(payOn(i)) : 'Invited ' + lbl(i.invited);
      const acts = (i.stage === 'invited' ? '<button type="button" class="btn btn-sm" data-act="ref-remind" data-id="' + i.id + '">Remind</button> ' : '') +
        (i.stage !== 'paid' ? '<button type="button" class="linkbtn xs" data-act="ref-step" data-id="' + i.id + '">Simulate next step</button>' : '');
      return '<tr><td><strong>' + esc(i.who) + '</strong><div class="small muted">' + esc(i.sub) + '</div></td><td>' + esc(TYPES[i.type][0]) + '</td><td><span class="badge ' + BADGE[i.stage] + '">' + STAGE_LABEL[i.stage] + '</span></td><td>' + fee + '</td><td class="small">' + when + '</td><td>' + acts + '</td></tr>';
    }).join('');
    const hist = it.filter(function (i) { return i.stage === 'paid'; }).sort(function (a, b) { return a.paid < b.paid ? 1 : -1; });
    const upcoming = it.filter(function (i) { return i.stage === 'earned'; }).sort(function (a, b) { return payOn(a) < payOn(b) ? -1 : 1; });
    const hrows = upcoming.map(function (i) { return '<tr><td>' + lbl(payOn(i)) + '</td><td>' + esc(i.who) + '</td><td><strong>' + money(feeOf(i)) + '</strong></td><td><span class="badge b-warn">Scheduled</span></td></tr>'; }).join('') +
      hist.map(function (i) { return '<tr><td>' + lbl(i.paid) + '</td><td>' + esc(i.who) + '</td><td><strong>' + money(feeOf(i)) + '</strong></td><td><span class="badge b-ok">' + ic('check', 12) + ' Paid to ' + esc(S.bank) + '</span></td></tr>'; }).join('');
    return pagehead('Refer and earn', 'Send us a property, a hunter or a day hunt host. When they join and pay, you earn a fee, paid straight into your bank account.', '<button type="button" class="btn btn-primary" data-act="ref-invite">' + ic('plus', 16) + ' Invite someone</button>') +
      (S.payoutOk ? '<div class="note note-blue mb16">' + ic('card', 18) + '<span>Referral fees are paid to <strong>' + esc(S.bank) + '</strong>, ' + REF.holdDays + ' days after the referred account pays. <button type="button" class="linkbtn" data-act="ref-bank">Change account</button></span></div>' :
        '<div class="note note-yellow mb16">' + ic('card', 18) + '<span><strong>Connect your bank to get paid.</strong> Fees you earn wait here until you do. <button type="button" class="linkbtn" data-act="ref-bank">Connect payouts</button></span></div>') +
      '<div class="kpis"><div class="kpi"><div class="k">People referred</div><div class="v">' + k.n + '</div><div class="s">' + k.joined + ' joined</div></div>' +
      '<div class="kpi"><div class="k">Earned, not yet paid</div><div class="v">' + money(k.earned) + '</div><div class="s">Paid after the ' + REF.holdDays + ' day hold</div></div>' +
      '<div class="kpi"><div class="k">Paid to you</div><div class="v">' + money(k.paid) + '</div><div class="s">To ' + esc(S.bank) + '</div></div>' +
      '<div class="kpi"><div class="k">Still in progress</div><div class="v">' + money(k.potential) + '</div><div class="s">' + k.open + ' referral' + (k.open === 1 ? '' : 's') + ' to come</div></div></div>' +
      '<div class="grid2 mt16"><div class="card"><h3>Your referral link</h3><p class="small muted">Share it anywhere. Anyone who signs up through it is tracked to you automatically.</p>' +
      '<div class="mgr-link"><span class="mono" id="ref-link">' + esc(link) + '</span><button type="button" class="btn btn-sm" data-act="ref-copy">Copy link</button></div>' +
      '<div class="row row-wrap mt8"><button type="button" class="btn btn-yellow" data-act="ref-invite">Invite by email</button><button type="button" class="btn" data-act="ref-landing">See what they see</button></div>' +
      '<p class="xs muted mt8">Your referral code is <strong>' + esc(codeOf(viewerName(kind))) + '</strong>. People can also type it into the registration form.</p></div>' +
      '<div class="card"><h3>What you earn</h3><div class="tblwrap mt8"><table class="tbl"><thead><tr><th>When you refer</th><th>You earn</th></tr></thead><tbody>' + feeRows + '</tbody></table></div><p class="xs muted mt8">One fee per referred account. No fee for referring yourself. Placeholder amounts.</p></div></div>' +
      '<div class="card mt16"><h3>Your referrals</h3><div class="tblwrap mt8"><table class="tbl"><thead><tr><th>Who</th><th>Type</th><th>Status</th><th>Fee</th><th>Date</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="xs muted mt8">Invited, Signed up, Registered, Earned, Paid: that is the path every referral takes. Prototype: "Simulate next step" moves a referral forward so you can see each stage.</p></div>' +
      '<div class="card mt16"><h3>Payouts</h3>' + (hrows ? '<div class="tblwrap mt8"><table class="tbl"><thead><tr><th>Date</th><th>For</th><th>Amount</th><th>Status</th></tr></thead><tbody>' + hrows + '</tbody></table></div>' : '<p class="muted">No payouts yet. Your first one arrives ' + REF.holdDays + ' days after your first referral pays.</p>') +
      '<p class="xs muted mt8">Prototype: no real money moves. In the real product payouts go to your bank through Stripe and you get a year-end statement for your taxes.</p></div>';
  }
  A.views.manager.referrals = function () { return refView('manager'); };
  A.views.member.referrals = function () { return refView('member'); };

  /* nav entries in the three portals */
  MGR_NAV.push(['referrals', 'Refer and earn', 'dollar']);
  if (typeof _navOrder !== 'undefined') { const i = _navOrder.indexOf('payments'); _navOrder.splice(i < 0 ? _navOrder.length : i + 1, 0, 'referrals'); MGR_NAV.sort(function (a, b) { const x = _navOrder.indexOf(a[0]), y = _navOrder.indexOf(b[0]); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); }); }
  MEM_NAV.push(['referrals', 'Refer and earn', 'dollar']);
  HOST_NAV.push(['referrals', 'Refer and earn', 'dollar']);
  const _shell = A.shell.manager;
  A.shell.manager = function () {
    const a = A.S.acct;
    if (a && a.kind === 'host' && a.registered && A.route === 'manager-referrals') return hostShell(refView('host'));
    return _shell.apply(this, arguments);
  };

  /* small teaser on each home screen */
  const teaser = function (kind) {
    const k = A.refStats();
    return '<div class="card mt24 ref-tease"><div class="row between row-wrap"><div><h3>Refer and earn</h3><p class="muted mb0">Know a landowner, a hunter or a guide? Earn up to ' + money(REF.property) + ' for each property you send us.' + (k.earned + k.paid ? ' You have earned ' + money(k.earned + k.paid) + ' so far.' : '') + '</p></div>' +
      '<button type="button" class="btn btn-yellow" data-act="go" data-id="' + (kind === 'member' ? 'member' : 'manager') + '-referrals">Open referrals</button></div></div>';
  };
  const _dash = A.views.manager.dashboard;
  A.views.manager.dashboard = function () { return _dash.apply(this, arguments) + teaser('manager'); };
  const _mh = A.views.member.home;
  A.views.member.home = function () { return _mh.apply(this, arguments) + teaser('member'); };

  /* ---------- actions ---------- */
  const kindNow = function () { return /^member-/.test(A.route) ? 'member' : A.S.acct && A.S.acct.kind === 'host' ? 'host' : 'manager'; };
  A.ACT['ref-copy'] = function () {
    const t = 'https://' + linkOf(kindNow());
    try { if (navigator.clipboard) navigator.clipboard.writeText(t); } catch (e) { /* ignore */ }
    A.toast('Link copied. Share it anywhere.');
  };
  A.ACT['ref-remind'] = function (t) { const i = st().items.filter(function (x) { return x.id === t.dataset.id; })[0]; if (i) A.toast('Reminder sent to ' + i.who + '.'); };
  A.ACT['ref-bank'] = function () { const S = st(); S.payoutOk = true; S.bank = 'Chase ••6021'; A.render(false); A.toast('Payout account saved (prototype). In the real product you connect your bank securely through Stripe.'); };
  A.ACT['ref-landing'] = function () { A.go('market-ref-' + codeOf(viewerName(kindNow()))); };
  A.ACT['ref-step'] = function (t) {
    const i = st().items.filter(function (x) { return x.id === t.dataset.id; })[0]; if (!i || i.stage === 'paid') return;
    const was = i.stage; i.stage = STAGES[STAGES.indexOf(i.stage) + 1];
    if (i.stage === 'earned') { i.fee = REF[i.type]; i.earned = TODAY_S; }
    if (i.stage === 'paid') { i.paid = TODAY_S; }
    A.render(false); A.toast(i.who + ': ' + NEXT_NOTE[was]);
  };
  A.modals.refinvite = function () {
    const opts = Object.keys(TYPES).map(function (t) { return '<option value="' + t + '">' + TYPES[t][0] + ' (you earn ' + money(REF[t]) + ')</option>'; }).join('');
    return { html: '<h3 id="mtitle">Invite someone</h3><p class="muted">We email them your invitation. They sign up through your link, so the referral is tracked to you.</p>' +
      '<div class="field"><label class="f" for="ri-type">Who are you inviting?</label><select id="ri-type">' + opts + '</select></div>' +
      '<div class="grid2"><div class="field"><label class="f" for="ri-name">Their name or property</label><input id="ri-name" type="text" placeholder="Walt Hollis or Hollis Ranch"></div><div class="field"><label class="f" for="ri-email">Their email</label><input id="ri-email" type="email" placeholder="walt@example.com"></div></div>' +
      '<div class="field"><label class="f" for="ri-note">A personal note (optional)</label><textarea id="ri-note" rows="3" placeholder="Walt, this is the site I use to lease my ranch and manage the hunters."></textarea></div>' +
      '<div id="ri-err" class="small err-t" role="alert"></div><div class="modal-actions"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-act="ref-send">Send invitation</button></div>' };
  };
  A.ACT['ref-invite'] = function () { A.openModal('refinvite', {}); };
  A.ACT['ref-send'] = function () {
    const nm = (A.val('ri-name') || '').replace(/[<>]/g, '').trim(), em = (A.val('ri-email') || '').trim(), ty = A.val('ri-type') || 'property', err = document.getElementById('ri-err');
    if (!nm) { if (err) err.textContent = 'Add their name or the property name.'; return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { if (err) err.textContent = 'Add a valid email address.'; return; }
    const S = st(); S.items.unshift({ id: 'rf' + Date.now(), who: nm, sub: em, type: ty, stage: 'invited', fee: 0, invited: TODAY_S });
    A.S.modal = null; A.render(false); A.toast('Invitation sent to ' + em + '. You can follow it on this page.');
  };

  /* ---------- public pages ---------- */
  function referPage() {
    const signed = !!(A.S.acct || A.S.user), k = kindNowPublic();
    const steps = [['1', 'Share your link', 'Every account gets a personal link and code. Send it to a landowner, a hunting buddy or a guide, or invite them by email.'], ['2', 'They join and pay', 'They create an account and register a property, book a plan or sell a day hunt. You can watch each step.'], ['3', 'You get paid', 'The fee goes to your bank account online. No invoices to send and nothing to chase.']];
    return '<main id="main" class="wrap"><div class="pagehead" style="margin-top:28px"><div><h1>Refer and earn</h1><p>Know someone with hunting land, or someone who hunts? Send them to MyHuntingLand and earn a fee when they join and pay.</p></div></div>' +
      '<div class="grid3">' + steps.map(function (s) { return '<div class="card"><span class="ico-sq">' + s[0] + '</span><h3 class="mt8">' + s[1] + '</h3><p class="muted mb0">' + s[2] + '</p></div>'; }).join('') + '</div>' +
      '<div class="card mt16"><h3>What you earn</h3><div class="tblwrap mt8"><table class="tbl"><thead><tr><th>When you refer</th><th>You earn</th></tr></thead><tbody>' + Object.keys(TYPES).map(function (t) { return '<tr><td><strong>' + TYPES[t][0] + '</strong><div class="small muted">' + TYPES[t][1] + '</div></td><td><strong>' + money(REF[t]) + '</strong></td></tr>'; }).join('') + '</tbody></table></div>' +
      '<p class="xs muted mt8">Anyone with a free account can refer: landowners, lease managers, hunters, outfitters and neighbors. Fees are paid ' + REF.holdDays + ' days after the referred account pays. Placeholder amounts. Referral program terms apply and are subject to attorney review.</p></div>' +
      '<div class="row row-wrap mt16">' + (signed ? '<button type="button" class="btn btn-yellow btn-lg" data-act="go" data-id="' + k + '-referrals">Open my referral dashboard</button>' : '<button type="button" class="btn btn-yellow btn-lg" data-act="ref-join">Create a free account to get my link</button>') + '</div></main>';
  }
  const kindNowPublic = function () { return A.S.user && !A.S.acct ? 'member' : 'manager'; };
  A.ACT['ref-join'] = function () { const a = authSt(); a.tab = 'up'; a.role = 'member'; a.intent = null; A.openModal('signin', {}); };

  function landing(code) {
    const mine = code === codeOf(viewerName(kindNow())), nm = mine ? viewerName(kindNow()) : 'A friend';
    A.S.refBy = { code: code, name: nm };
    const card = function (t, d, act) { return '<div class="card"><h3>' + t + '</h3><p class="muted">' + d + '</p><button type="button" class="btn btn-yellow" data-act="' + act + '">Get started</button></div>'; };
    return '<main id="main" class="wrap"><div class="card" style="max-width:760px;margin:24px auto"><span class="ico-sq">' + ic('users', 22) + '</span><h1 class="h2 mt8">' + esc(nm) + ' invited you to MyHuntingLand</h1>' +
      '<p class="mhl-line" style="margin-top:8px">An online marketplace for hunting leases and day hunts, with integrated hunter and lease management tools.</p><p class="muted">Pick what fits you. ' + esc(nm.split(' ')[0]) + ' gets credit when you join.</p>' +
      '<div class="grid2">' + card('I own hunting land', 'Register your property, write a listing with AI and find hunters. Manage it yourself or hand it to a manager.', 'ref-go-owner') + card('I am a hunter', 'Find a lease or a day hunt in Texas. Free to browse and join.', 'ref-go-hunter') + '</div>' +
      '<p class="xs muted mt8">Referral code <strong>' + esc(code) + '</strong> is added to your registration automatically.</p></div></main>';
  }
  A.ACT['ref-go-owner'] = function () { const a = authSt(); a.tab = 'up'; a.role = 'owner'; a.intent = null; A.openModal('signin', {}); };
  A.ACT['ref-go-hunter'] = function () { const a = authSt(); a.tab = 'up'; a.role = 'member'; a.intent = null; A.openModal('signin', {}); };

  const _market = A.shell.market;
  A.shell.market = function () {
    const parts = A.route.split('-');
    if (parts[1] === 'refer') return marketHeader() + referPage();
    if (parts[1] === 'ref' && parts[2]) {
      const sa = A.S.acct, su = A.S.user; A.S.acct = null; A.S.user = null; let head;
      try { head = marketHeader(); } finally { A.S.acct = sa; A.S.user = su; }
      return head + landing(parts.slice(2).join('-'));
    }
    return _market.apply(this, arguments);
  };
  const _foot = A.footer;
  A.footer = function () { return _foot.apply(this, arguments).replace('<button type="button" data-act="go" data-id="market-help">Help center</button>', '<button type="button" data-act="go" data-id="market-refer">Refer and earn</button><button type="button" data-act="go" data-id="market-help">Help center</button>'); };
})();
