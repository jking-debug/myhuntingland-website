/* "List your land" flow. Registering a property only happens inside a manager account:
   List your land > create a manager account > start the plan and pay > register the property in the account > AI Listing (set hunters and details, review, publish).
   A.S.acct = { name, email, role, paid, card, registered }. The account lives on the state, so it survives the ranch record being built. */

const ACCT_STEPS = ['Create account', 'Plan and payment', 'Register property', 'AI listing'];
const HOST_STEPS = ['Create account', 'Get paid', 'Register property and hunt', 'Review and publish'];
function acctSteps() { const ac = A.S.acct; return ac && ac.kind === 'host' ? HOST_STEPS : ACCT_STEPS; }
function acctOf() { return A.S.acct || null; }
function acctStage() { const ac = acctOf(); return !ac ? 0 : !ac.paid ? 1 : !ac.registered ? 2 : 3; }
function firstName(n) { return String(n || 'there').trim().split(' ')[0]; }

/* ---------- entry points ---------- */
A.ACT['rg-start'] = function () {
  const ac = acctOf();
  if (!ac) { const a = authSt(); a.tab = 'up'; a.role = 'manager'; a.intent = 'list'; A.openModal('signin', {}); return; }
  if (ac.registered) { if (A.ACT['add-ranch']) A.ACT['add-ranch'](); else A.go('manager-dashboard'); return; }
  A.go(ac.paid ? 'manager-register' : 'manager-plan');
};
A.ACT['rg-sample'] = function () {
  A.S.acct = { name: 'Rene Vargas', email: 'rene@example.com', role: 'manager', paid: false, card: null, registered: false };
  A.S.reg = newReg(); const R = A.S.reg;
  R.quick = 'Rancho Bonito: 2,400 acres of low-fence brush country in Webb County near Laredo. Whitetail, javelina, quail and hogs, plus axis deer and nilgai. Lodge with electricity, a skinning shed and a water well. We have 3 open memberships at $5,200 per year for the 2027 season.';
  R.name = 'Rene Vargas'; R.email = 'rene@example.com'; R.phone = '(361) 555-0144'; R.ranch = 'Rancho Bonito'; R.existing = 9;
  quickFill(R.quick); R.step = 0;
  A.go('manager-plan'); A.toast('Sample manager account created. Start the plan, then register the property inside your account.');
};
A.ACT['acct-open'] = function () {
  const ac = acctOf(); if (!ac && A.S.user) { A.go('member-home'); return; } if (!ac) { A.ACT.signin(); return; }
  A.go(!ac.paid ? 'manager-plan' : !ac.registered ? 'manager-register' : 'manager-dashboard');
};
A.ACT['acct-skip'] = function () { A.S.acct = null; A.S.reg = null; A.go('manager-dashboard'); A.toast('Showing the sample manager portal.'); };

/* ---------- sign-up modal: manager account for "List your land" ---------- */
const _signinModal = A.modals.signin;
A.modals.signin = function () {
  const m = _signinModal(), a = authSt();
  if (!a.intent || a.tab !== 'up') return m;
  let h = m.html;
  const dh = a.intent === 'dayhost';
  h = h.replace(/<h3 id="mtitle" class="auth-h">[\s\S]*?<\/p>/, dh ? '<h3 id="mtitle" class="auth-h">Create your day hunt host account</h3><p class="auth-sub">Step 1 of 4. Next you set up payouts, then register your property and first hunt inside your account.</p>' : '<h3 id="mtitle" class="auth-h">Create your manager account</h3><p class="auth-sub">Step 1 of 4. Next you start your plan, then register your property inside your account.</p>');
  h = h.replace(/<div class="auth-tabs"[\s\S]*?<\/div>(?=<div class="auth-roles")/, '').replace(/<div class="auth-roles"[\s\S]*?<\/div>(?=<div class="auth-form")/, '');
  h = h.replace('Create manager account', 'Create account and continue').replace('Create host account', 'Create account and continue');
  return { html: h, wide: m.wide };
};
['signin', 'signup'].forEach(function (k) { const f = A.ACT[k]; A.ACT[k] = function (t) { authSt().intent = null; return f(t); }; });
A.ACT['auth-go'] = function () {
  const a = authSt(), up = a.tab === 'up', err = document.getElementById('auth-err'), email = A.val('au-email'), pw = A.val('au-pw'), nm = A.val('au-name');
  const bad = function (m) { if (err) err.textContent = m; };
  if (up && !nm) { bad('Add your name.'); return; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { bad('Enter a valid email address.'); return; }
  if (up && pw.length < 8) { bad('Choose a password with at least 8 characters.'); return; }
  if (up && !document.getElementById('au-terms').checked) { bad('Please agree to the Terms and Privacy Policy.'); return; }
  const kind = a.role === 'host' || a.intent === 'dayhost' ? 'host' : 'manager', ac = acctOf();
  A.S.modal = null; a.name = ''; a.email = ''; a.intent = null;
  if (a.role === 'manager' || kind === 'host') {
    if (up) {
      A.S.acct = { name: nm, email: email, role: kind, kind: kind, paid: false, card: null, registered: false };
      A.S.reg = newReg(); A.S.reg.name = nm; A.S.reg.email = email;
      A.go('manager-plan'); A.toast(kind === 'host' ? 'Account created (prototype). Next: set up payouts, then register your property and first hunt.' : 'Account created (prototype). Next: start your plan, then register your property.'); return;
    }
    if (ac && ac.email.toLowerCase() === email.toLowerCase()) {
      if (!ac.registered) { A.go(ac.paid ? 'manager-register' : 'manager-plan'); A.toast('Welcome back. Pick up where you left off.'); return; }
      A.go('manager-dashboard'); A.toast('Signed in (prototype).'); return;
    }
    if (!ac) A.S.acct = { name: 'Rene Vargas', email: email, role: 'manager', kind: 'manager', paid: true, card: null, registered: true };
    A.go('manager-dashboard'); A.toast('Signed in (prototype). Sample data is shown.'); return;
  }
  A.S.user = { name: nm || email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }), email: email, role: 'member' };
  A.go('member-home');
  A.toast(up ? 'Account created (prototype). Sample data is shown.' : 'Signed in (prototype). Sample data is shown.');
};
A.ACT['auth-tab'] = (function (f) { return function (t) { const a = authSt(); if (t.dataset.id === 'in') { if (a.role === 'host') a.role = 'manager'; a.intent = null; } return f(t); }; })(A.ACT['auth-tab']);

/* the header shows who is signed in: one account button that opens a small menu */
const _marketHeader = marketHeader;
const whoAmI = function () { const ac = acctOf(), u = A.S.user; return ac ? { name: ac.name, email: ac.email, kind: 'manager' } : u ? { name: u.name, email: u.email, kind: 'member' } : null; };
marketHeader = function () {
  let h = _marketHeader(); const w = whoAmI();
  if (!w) return h;
  const ac = acctOf(), ini = String(w.name || '?').split(/\s+/).map(function (x) { return x[0]; }).slice(0, 2).join('').toUpperCase(), first = String(w.name || '').split(/\s+/)[0], open = !!A.S.acctMenu;
  const reg = !!(ac && ac.registered), setup = !!(ac && !reg);
  const it = function (act, icon, label, extra) { return '<button type="button" role="menuitem" class="acct-it' + (extra || '') + '" data-act="' + act + '">' + ic(icon, 18) + '<span>' + label + '</span></button>'; };
  const menu = open ? '<div class="acct-pop" role="menu" aria-label="Account"><div class="acct-id"><strong>' + esc(w.name) + '</strong><span class="small muted">' + esc(w.email || '') + '</span><span class="badge b-ok">' + (ac ? 'Lease manager' : 'Hunter') + '</span></div>' +
    it('acct-open', setup ? 'arrow' : 'grid', setup ? 'Continue setup' : ac ? 'My dashboard' : 'My dashboard') +
    (reg ? it('rg-start', 'plus', 'Register another property') + '<button type="button" role="menuitem" class="acct-it" data-act="go" data-id="manager-billing">' + ic('card', 18) + '<span>Plan and billing</span></button>' : '') +
    (w.kind === 'member' ? it('acct-find', 'search', 'Find a lease') : '') +
    '<div class="acct-sep" role="separator"></div>' + it('signout', 'back', 'Log out', ' acct-out') + '</div>' : '';
  if (ac && typeof hpPill === 'function') { try { h = h.replace(hpPill(), ''); } catch (e) { /* ignore */ } }
  return h.replace(/<button type="button" class="btn btn-sm hdr-up"[\s\S]*?<\/button><button type="button" class="btn btn-sm btn-yellow" data-act="signin"[\s\S]*?<\/button>/,
    '<div class="acct-menu"><button type="button" class="acct-btn" data-act="acct-menu" aria-haspopup="menu" aria-expanded="' + open + '" aria-label="Account menu for ' + esc(w.name) + '"><span class="hdr-av" aria-hidden="true">' + esc(ini) + '</span><span class="hdr-nm">' + esc(first) + '</span>' + ic('chev', 16) + '</button>' + menu + '</div>');
};
A.ACT['acct-menu'] = function () { A.S.acctMenu = !A.S.acctMenu; A.render(false); };
A.ACT['acct-find'] = function () { A.go('market-search'); };
A.ACT.signout = function () { A.S.user = null; A.S.acct = null; A.S.reg = null; A.go('market-search'); A.toast('Logged out.'); };
/* close the menu on any outside click, Escape, or choosing an item */
document.addEventListener('click', function (e) {
  if (!A.S || !A.S.acctMenu) return; const t = e.target, btn = t.closest && t.closest('[data-act="acct-menu"]'); if (btn) return;
  A.S.acctMenu = false; const pop = document.querySelector('.acct-pop'); if (pop) pop.remove(); const b = document.querySelector('.acct-btn'); if (b) b.setAttribute('aria-expanded', 'false');
}, true);
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && A.S && A.S.acctMenu) { A.S.acctMenu = false; A.render(false); const b = document.querySelector('.acct-btn'); if (b) b.focus(); } });

/* ---------- route guard: account steps are in order, and the portal opens once the property is registered ---------- */
(function () {
  const baseRender = A.render;
  A.render = function (toTop) {
    const ac = acctOf(); let r = A.route;
    if (r === 'market-register') r = 'manager-register';
    if (r === 'market-subscribe') r = 'manager-plan';
    if (r === 'manager-plan' || r === 'manager-register') {
      if (!ac) { if (!(A.S.addingRanch && r === 'manager-register')) r = 'market-managers'; } /* a signed-in manager adding a property stays in the dashboard */
      else if (!ac.paid) r = 'manager-plan';
      else if (!ac.registered) r = 'manager-register';
      else if (r === 'manager-plan' || !A.S.addingRanch) r = 'manager-dashboard';
    } else if (ac && !ac.registered && /^manager-/.test(r)) r = ac.paid ? 'manager-register' : 'manager-plan';
    if (r !== A.route) { A.route = r; try { location.hash = r; } catch (e) { /* ignore */ } }
    return baseRender.call(A, toTop);
  };
})();

/* ---------- the account shell: portal frame with the setup steps ---------- */
function acctBar(i) {
  return '<ol class="rg-steps acct-bar" aria-label="Setup steps">' + acctSteps().map(function (s, n) { return '<li class="' + (n === i ? 'on' : n < i ? 'done' : '') + '"' + (n === i ? ' aria-current="step"' : '') + '><span class="dot">' + (n < i ? ic('check', 14) : n + 1) + '</span><span class="lbl">' + s + '</span></li>'; }).join('') + '</ol>';
}
function acctShell(inner) {
  const ac = acctOf(), st = acctStage();
  const steps = acctSteps().map(function (s, n) {
    return '<li class="' + (n === st ? 'on' : n < st ? 'done' : '') + '"><span class="dot">' + (n < st ? ic('check', 13) : n + 1) + '</span><span>' + s + '</span></li>';
  }).join('');
  const side = '<nav class="side acct-side" aria-label="Account setup"><div class="logo-row">' + logo(true) + '</div>' +
    '<div class="acct-who"><span class="av" aria-hidden="true">' + esc(initials(ac.name || 'M')) + '</span><div><strong>' + esc(ac.name) + '</strong><small>' + esc(ac.email) + '</small></div></div>' +
    '<div class="acct-h">Set up your account</div><ol class="acct-list">' + steps + '</ol>' +
    '<div class="acct-lock">' + ic('shield', 16) + '<span>Your portal opens as soon as your property is registered.</span></div>' +
    '<button type="button" class="n acct-skip" data-act="acct-skip">Skip to the sample portal</button>' +
    '<div class="who"><strong style="color:#fff">' + esc(ac.name) + '</strong><br>' + (ac.kind === 'host' ? 'Day hunt host account' : 'Lease manager account') + '</div></nav>';
  return '<div class="portal acct-portal">' + side + '<main class="main" id="main">' + inner + '</main></div>';
}

/* ---------- step 2: plan and payment ---------- */
function planView() {
  const ac = acctOf(), p = PRICING.month;
  return acctBar(1) + '<div class="pagehead"><div><h1>Start your plan</h1><p>Welcome, ' + esc(firstName(ac.name)) + '. One plan per property covers your listing, the AI listing writer and the manager portal. Cancel any time.</p></div></div>' +
    '<div class="note note-blue mb16">' + ic('home', 18) + '<span><strong>Next, register your property.</strong> We recommend doing it right after this step. Your dashboard and AI listing open as soon as it is saved, and it takes about 5 minutes. Have your acreage, county, game and photos handy.</span></div>' +
    ncaBox(ac) + '<div class="grid2 acct-pay"><div>' + planBox() + '</div>' +
    '<div class="card"><h3>Payment</h3><div class="acct-sum"><div class="row between"><span>' + PRICING.planName + ', 1 property</span><span>' + money(p) + ' / month</span></div><div class="row between acct-due"><strong>Due today</strong><strong>' + money(p) + '</strong></div></div>' +
    '<p class="small muted">Prototype only: use the test card 4242 4242 4242 4242. Nothing is charged or stored.</p>' +
    '<div class="field"><label class="f" for="pl-name">Name on card</label><input id="pl-name" type="text" autocomplete="cc-name" value="' + esc(ac.name) + '"></div>' +
    '<div class="field"><label class="f" for="pl-n">Card number</label><input id="pl-n" type="text" inputmode="numeric" autocomplete="cc-number" placeholder="4242 4242 4242 4242"></div>' +
    '<div class="grid3"><div class="field"><label class="f" for="pl-e">Expires</label><input id="pl-e" type="text" placeholder="MM/YY" autocomplete="cc-exp"></div><div class="field"><label class="f" for="pl-c">CVC</label><input id="pl-c" type="text" inputmode="numeric" placeholder="123" autocomplete="cc-csc"></div><div class="field"><label class="f" for="pl-z">ZIP</label><input id="pl-z" type="text" inputmode="numeric" autocomplete="postal-code"></div></div>' +
    '<label class="check"><input type="checkbox" id="pl-terms"> I agree to the MyHuntingLand terms and the plan pricing, including ' + PRICING.placementPct + '% of first-season dues and ' + PRICING.placementRenewalPct + '% of each renewal on hunters found through MyHuntingLand.</label>' +
    '<div id="pl-err" class="small err-t mt8" role="alert"></div>' +
    '<button type="button" class="btn btn-yellow btn-lg btn-block mt8" data-act="plan-pay">Pay ' + money(p) + ' and continue</button>' +
    '<p class="xs muted mt8">' + ic('shield', 13) + ' Next you register your property inside your account.</p></div></div>';
}
A.ACT['plan-pay'] = function () {
  const n = (A.val('pl-n') || '').replace(/\D/g, ''), e = A.val('pl-e'), c = (A.val('pl-c') || '').replace(/\D/g, ''), z = A.val('pl-z'), err = document.getElementById('pl-err');
  const terms = document.getElementById('pl-terms'), ac = acctOf();
  const ne = ncaSign(ac); if (ne) { const ee = document.getElementById('nca-err'); if (ee) ee.textContent = ne; if (err) err.textContent = 'Sign the Platform Agreement above to continue.'; return; }
  const bad = !A.val('pl-name') ? 'Add the name on the card.' : !/^\d{13,19}$/.test(n) || !luhn(n) ? 'Enter a valid card number (test: 4242 4242 4242 4242).' : !/^(0[1-9]|1[0-2])\/\d{2}$/.test(e) ? 'Enter the expiry as MM/YY.' : (2000 + parseInt(e.slice(3), 10)) * 12 + parseInt(e.slice(0, 2), 10) < 2026 * 12 + 12 ? 'That card has expired. Use a card that has not.' : !/^\d{3,4}$/.test(c) ? 'Enter the 3 or 4 digit security code.' : !/^\d{5}$/.test(z) ? 'Enter your 5 digit ZIP.' : !(terms && terms.checked) ? 'Please agree to the terms to continue.' : '';
  if (bad) { if (err) err.textContent = bad; return; }
  ac.paid = true; ac.card = { last4: n.slice(-4), brand: cardBrand(n) };
  A.go('manager-register');
};

/* ---------- step 3: register the property, inside the account ---------- */
function registerView() {
  const ac = acctOf() || {}, R = reg();
  if (!R.name) R.name = ac.name; if (!R.email) R.email = ac.email;
  const adding = !!A.S.addingRanch;
  const head = adding
    ? '<div class="note note-blue mb16">' + ic('fence', 18) + '<span class="grow"><strong>Adding another property to your account.</strong> Your contact details and card on file carry over, and your team can be given access afterward.</span></div>'
    : '<div class="acct-crumb">Step 3 of 4 · Register your property</div>';
  return head + viewRegister();
}
const _mgrShellAcct = A.shell.manager;
A.shell.manager = function () {
  const ac = acctOf();
  if (!ac && A.S.addingRanch && A.route === 'manager-register') return _mgrShellAcct().replace(/<main class="main"[^>]*>[\s\S]*<\/main><\/div>$/, '<main class="main" id="main">' + registerView() + '</main></div>');
  if (ac && A.route === 'manager-plan') return acctShell(planView());
  if (ac && A.route === 'manager-register') {
    if (A.S.addingRanch && ac.registered) return _mgrShellAcct().replace(/<main class="main">[\s\S]*<\/main><\/div>$/, '<main class="main" id="main">' + registerView() + '</main></div>');
    return acctShell(registerView());
  }
  return _mgrShellAcct();
};

/* ---------- step 4: guided AI listing ---------- */
function guideBanner() {
  const S = A.S, d = S.draft, r = S.ranch, done = d && d.stage === 'done', busy = d && (d.stage === 'loading' || d.stage === 'streaming');
  const steps = [['Account', 1], ['Plan', 1], ['Property registered', 1], ['Build your listing', 0]];
  const head = done ? 'Review and edit your listing' : busy ? 'Writing your listing' : 'Last step: build your listing for ' + esc(r.name);
  const txt = done ? 'Change anything you like in the headline and description. When it reads right, approve it and publish it to the marketplace.'
    : 'Tell us how many hunters you want and check the details that matter. AI writes the listing from the property profile you just saved, so nothing is retyped. You review and edit the draft before anything goes live.';
  return '<div class="card guide-ban mb16" role="region" aria-label="Setup guide"><ol class="rg-steps gb-steps" aria-label="Setup progress">' + steps.map(function (s, n) {
    return '<li class="' + (s[1] ? 'done' : 'on') + '"' + (!s[1] ? ' aria-current="step"' : '') + '><span class="dot">' + (s[1] ? ic('check', 14) : 4) + '</span><span class="lbl">' + s[0] + '</span></li>'; }).join('') + '</ol>' +
    '<div class="row between row-wrap"><div class="grow"><h2>' + head + '</h2><p class="muted mb0">' + txt + '</p></div><button type="button" class="btn btn-ghost btn-sm" data-act="guide-skip">Skip for now</button></div>' +
    (done || busy ? '' : '<ol class="gb-list"><li><b>Hunters wanted and price.</b> How many open positions, and what each hunter pays.</li><li><b>Guests, lease terms and requirements.</b> Who can come along, how long a lease runs, what you ask of hunters.</li><li><b>Anything new this season.</b> Blinds, feeders, roads, game, anything hunters should know.</li><li><b>Generate, review, publish.</b> Edit the AI draft and photos, then approve.</li></ol>') + '</div>';
}
const _listingsGuide = A.views.manager.listings;
A.views.manager.listings = function () {
  let h = (_listingsGuide || mgrListings)();
  const S = A.S;
  if (S.justLive && S.published) {
    const i = h.indexOf('<div class="pagehead">'), j = h.indexOf('</div></div>', i) + 12;
    return h.slice(0, j) + '<div class="card live-ban mb16" role="status"><div class="row between row-wrap"><div class="row"><span class="ico-ok">' + ic('check', 22) + '</span><div><h2>Your listing is live</h2><p class="muted mb0">Hunters can find ' + esc(S.ranch.name) + ' on the marketplace now. Applications will show up in your dashboard.</p></div></div><button type="button" class="btn btn-ghost btn-sm" data-act="live-dismiss">Dismiss</button></div>' +
      '<div class="row row-wrap mt16"><button type="button" class="btn btn-primary" data-act="go" data-id="market-listing-' + ownListingId() + '">View on marketplace</button><button type="button" class="btn" data-act="open-invite">' + ic('users', 16) + ' Invite my hunters</button><button type="button" class="btn" data-act="go" data-id="manager-dashboard">Go to my dashboard</button></div></div>' + h.slice(j);
  }
  if (!S.guide || S.published) return h;
  h = h.replace('<h3>What is new this season?</h3><p class="small muted">Only the details that change. Everything else comes from your property profile.</p>', '<h3>How many hunters do you want?</h3><p class="small muted">Set these first. Everything else comes from the property profile you just registered.</p>')
    .replace('<label class="f" for="g-n">Open positions</label>', '<label class="f" for="g-n">Hunters wanted (open positions)</label>');
  const i = h.indexOf('<div class="pagehead">'), j = h.indexOf('</div></div>', i) + 12;
  return h.slice(0, j) + guideBanner() + h.slice(j);
};
A.ACT['guide-skip'] = function () { A.S.guide = null; A.go('manager-dashboard'); A.toast('You can build your listing any time from Listings.'); };
const _publishGuide = A.ACT.publish;
A.ACT.publish = function () {
  const was = A.S.published; _publishGuide();
  if (A.S.published && !was && A.S.guide) { A.S.guide = null; A.S.justLive = true; A.render(false); }
};

/* =====================================================================
   The List your land page: the whole process in one place, with one clear button.
   ===================================================================== */
const MG_STEPS = [
  ['users', 'Create your manager account', '1 minute', 'Your name, email and a password. This is your sign-in for everything that follows.', null],
  ['card', 'Start your plan', '1 minute', 'One plan per property, ' + '$' + PRICING.month + ' a month. It covers your listing, the AI listing writer and the whole manager portal. Cancel any time.', null],
  ['home', 'Register your property inside your account', '5 minutes', 'We recommend doing this first, right after you sign up. Everything else starts from it.', ['Name, county, nearest town and acreage', 'Game on the property, exotics, fencing and amenities', 'Lodge or cabin, photos', 'Your lease program: open positions, price, annual or seasonal, guests, lease length', 'Tip: paste a description of the land and we fill in the form for you']],
  ['spark', 'Review your AI listing', '2 minutes', 'After you register we take you straight to AI Listing. Tell it how many hunters you want and check the details that matter. AI writes the listing, you edit it, then approve and publish.', ['How many hunters or groups you want, and the price', 'Start date, lease length and who hunters can bring', 'Requirements, and anything new this season', 'Nothing goes live until you approve it']],
  ['check', 'Hunters and groups apply, you run it from the dashboard', 'Ongoing', 'Approve in one click, send agreements for e-signature and collect dues online. Hunters, rosters and paperwork live in the same portal.', null]
];
const MG_READY = ['Acreage, county and nearest town', 'Game you hunt, and any exotics', 'Lodge, cabin, water, power and other amenities', '3 to 6 photos (the prototype uses samples)', 'How many spots are open and what each hunter pays', 'Your guest policy and any requirements for hunters'];
const MG_GET = [
  ['spark', 'AI listings', 'Instant listing from your property profile, any time you need a hunter or a group.'], ['users', 'Applications', 'Approve in one click and send the agreement for e-signature.'],
  ['dollar', 'Hunters and dues', 'Collect dues online, send reminders, see who has paid.'], ['calendar', 'Roster and guest passes', 'Who is on the property, check-ins and guest rules.'],
  ['tool', 'Work days and tasks', 'Schedule work days and assign jobs to your crew.'], ['target', 'Harvest log', 'Hunters log harvests, you see the season at a glance.'],
  ['file', 'Documents', 'Agreements, waivers and property rules in one place.'], ['fence', 'More than one property', 'One login for every property you own or manage.']
];
const MG_FAQ = [
  ['Do I have to register my property before I can list it?', 'Yes. Your property record is what the AI listing is written from, so registration comes first. It also happens inside your account, never on the public site. Right after you sign up and start your plan we take you straight to it.'],
  ['Why do I pay before I register?', 'Your plan covers the property you register, so the account and plan are set up first. You see the price before you pay, and you can cancel any time.'],
  ['I only want to fill a few open spots. Is that okay?', 'Yes. Tell us how many spots are open and the price. AI builds the listing for just those spots. You can also lease the whole property to one group.'],
  ['I already have hunters. Can I bring them?', 'Yes. Invite them from your dashboard. Hunters you invite yourself carry no fee. The ' + PRICING.placementPct + '% first-season and ' + PRICING.placementRenewalPct + '% renewal fee only applies to hunters MyHuntingLand finds you.'],
  ['Can I register more than one property?', 'Yes. Add more from your dashboard. Each property has its own hunters, dues and listing, and its own monthly plan. Your card and team carry over.'],
  ['What do hunters see?', 'Your listing with photos, game, amenities, price and open spots. Hunters browse summaries free and open 3 full listings free, then pay their own plan. They never pay you through us for browsing.'],
  ['Can I change things after I register?', 'Everything. Edit the property, change the price, add photos or unpublish the listing from your dashboard at any time.']
];
function mgNav(stage) {
  const ac = acctOf();
  if (!ac) return '';
  const lab = ['', 'Start your plan', 'Register your property', 'Open your dashboard'][stage];
  return '<div class="mg-status" role="status"><span class="mg-st-i">' + ic(stage === 3 ? 'check' : 'info', 18) + '</span><span class="grow"><strong>' + (stage === 3 ? 'You are signed in as ' + esc(ac.name) + '.' : 'Welcome back, ' + esc(firstName(ac.name)) + '. You are on step ' + (stage + 1) + ' of 4.') + '</strong> ' +
    (stage === 3 ? 'Your property is registered.' : 'Next: ' + lab.toLowerCase() + '.') + '</span><button type="button" class="btn btn-sm btn-yellow" data-act="acct-open">' + lab + ' ' + ic('arrow', 15) + '</button></div>';
}
function mgBtns(big) {
  const st = acctStage(), cls = big ? ' btn-lg' : '';
  if (st === 0) return '<button type="button" class="btn btn-yellow' + cls + '" data-act="rg-start">Register your property</button>' + (big ? '' : '<button type="button" class="btn' + cls + '" data-act="mg-signin">I already have an account</button>');
  if (st < 3) return '<button type="button" class="btn btn-yellow' + cls + '" data-act="acct-open">' + (st === 1 ? 'Continue: start your plan' : 'Continue: register your property') + '</button>';
  return '<button type="button" class="btn btn-yellow' + cls + '" data-act="acct-open">Open my dashboard</button><button type="button" class="btn btn-light' + cls + '" data-act="rg-start">Register another property</button>';
}
viewManagers = function () {
  const st = acctStage();
  const steps = MG_STEPS.map(function (s, i) {
    return '<li class="mg-step"><span class="mg-n">' + (i + 1) + '</span><div class="mg-sb"><div class="row row-wrap" style="gap:10px"><span class="ico-sq">' + ic(s[0], 20) + '</span><h3>' + s[1] + '</h3><span class="badge b-mute">' + s[2] + '</span></div><p class="muted">' + s[3] + '</p>' +
      (s[4] ? '<ul class="mg-bul">' + s[4].map(function (b) { return '<li>' + ic('check', 14) + '<span>' + b + '</span></li>'; }).join('') + '</ul>' : '') + '</div></li>';
  }).join('');
  return '<main id="main"><section class="mg-hero mg-owner"><div class="wrap"><div class="kicker">For lease managers and landowners</div><h1>Register your property. Fill your lease. Run it from one place.</h1><p class="lead">Create a manager account, register your land in it, and let AI write your listing. Then get hunters and whole groups on annual and seasonal leases and day hunts, and manage hunters, dues, rosters and paperwork in the same portal.</p>' +
    '<div class="row row-wrap">' + mgBtns(true) + '</div><p class="small mg-sub">About 10 minutes from sign-up to a live listing. Register your property first, then your dashboard and AI listing open.</p></div></section>' +
    '<div class="wrap">' + mgNav(st) + '</div>' +
    '<section class="wrap mg-how"><h2>How it works, start to finish</h2><p class="muted">Five steps. Steps 1 to 3 are the setup, step 4 is your first listing, and step 5 is running the lease.</p><ol class="mg-steps mt16">' + steps + '</ol></section>' +
    '<section class="wrap mg-ready"><div class="grid2 mg-two"><div class="card"><h3>Have this handy before you register</h3><p class="small muted">You can change all of it later. Nothing here is required to sign up.</p><ul class="mg-bul mt8">' + MG_READY.map(function (b) { return '<li>' + ic('check', 14) + '<span>' + b + '</span></li>'; }).join('') + '</ul></div>' +
    '<div class="card"><h3>What opens in your dashboard</h3><p class="small muted">As soon as your property is registered.</p><ul class="mg-get mt8">' + MG_GET.map(function (g) { return '<li><span class="mg-gi">' + ic(g[0], 18) + '</span><span><b>' + g[1] + '</b><small>' + g[2] + '</small></span></li>'; }).join('') + '</ul></div></div></section>' +
    '<section class="wrap mg-price"><h2>Simple pricing for property owners</h2><p class="muted">One plan per property covers your listing, the AI listing writer and the portal. We take a percentage of dues only for hunters we find you. Hunters pay their own subscription.</p><div class="mt16">' + planBox() + '</div><p class="xs muted mt8">' + PRICING.notes + '</p></section>' +
    '<section class="wrap mg-faq"><h2>Questions from property owners</h2><div class="mt16">' + MG_FAQ.map(function (q) { return '<details class="faq"><summary>' + q[0] + '</summary><p class="muted">' + q[1] + '</p></details>'; }).join('') + '</div></section>' +
    '<section class="mg-final"><div class="wrap"><h2>Ready? Register your property.</h2><p>Create your account, start your plan, register your land, and your AI listing is two minutes away.</p><div class="row row-wrap">' + mgBtns(false) + '</div></div></section></main>';
};
A.ACT['mg-signin'] = function () { const a = authSt(); a.tab = 'in'; a.role = 'manager'; a.intent = null; A.openModal('signin', {}); };

/* the account shell: way back to the marketplace and a sign out */
const _acctShell = acctShell;
acctShell = function (inner) {
  let h = _acctShell(inner);
  return h.replace('<button type="button" class="n acct-skip"', '<button type="button" class="n acct-alt" data-act="go" data-id="market-search">' + ic('search', 16) + ' Browse the marketplace</button><button type="button" class="n acct-alt" data-act="acct-signout">' + ic('back', 16) + ' Sign out</button><button type="button" class="n acct-skip"');
};
A.ACT['acct-signout'] = function () { A.S = SEED(); A.go('market-search'); A.toast('Signed out. Your account setup is saved when you sign back in (prototype: sample data is shown).'); };

A.ACT['live-dismiss'] = function () { A.S.justLive = false; A.render(false); };
