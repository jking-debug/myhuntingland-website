/* List your day hunt: a lighter host account for guides, outfitters and landowners who sell day hunts without running a lease.
   Flow: List your day hunt page > create host account > sign the Platform Agreement and connect payouts (no monthly fee) > register property and first hunt > review and publish.
   A host who also manages a lease upgrades to the full manager account (Add a lease program). */

const isHost = function () { const a = A.S.acct; return !!(a && a.kind === 'host'); };
const DH_TYPES = ['Guided whitetail hunt', 'Guided hog hunt', 'Guided whitetail and hog hunt', 'Exotic hunt', 'Dove hunt', 'Duck hunt', 'Quail hunt', 'Turkey hunt', 'Alligator hunt', 'Predator hunt', 'Other day hunt'];
const DH_INCL = ['Guide', 'Field dressing', 'Meals', 'Lodging', 'Game processing', 'Blinds and feeders', 'Transportation on the property', 'Hunting license help'];

/* ---------- the page ---------- */
const DH_STEPS = [
  ['users', 'Create your host account', '1 minute', 'Your name, email and a password. No monthly fee to host.', null],
  ['card', 'Sign the agreement and set up payouts', '2 minutes', 'Sign the Platform Agreement electronically and connect your bank through Stripe. Guests pay by card, and you are paid out after the hunt.', ['10% of each hunt is taken from your payout. Guests pay no platform fee on top', 'Repeat guests cost you less to host here: ' + PRICING.repeatPct + '% instead of ' + PRICING.dayPct + '%', 'Guests you already have and invite with your own link: ' + PRICING.ownPct + '%, and they stay yours']],
  ['home', 'Register your property and your first hunt', '6 minutes', 'Inside your account. Paste a description of the land and we fill in the form. Then describe your first hunt.', ['Property: name, county, acreage, game, fencing, amenities, photos', 'Hunt: type, guided or self-guided, price per hunter, group size, length, lodging, what is included', 'Dates: add them one by one or let us add the next Saturdays']],
  ['spark', 'Review your AI-written listing and publish', '2 minutes', 'We write the listing from your property and hunt. You edit it, polish your guide profile, prices by date, payment settings and paperwork, then approve and publish.', ['Set a fixed price or price by date and weekend', 'Choose instant booking or approve each request', 'Waivers and rules are signed online by every hunter', 'Nothing goes live until you approve it']],
  ['check', 'Guests book and pay, you confirm and guide', 'Ongoing', 'Hunters book a date and pay a 20% deposit by card. You confirm (or it books instantly), they sign the paperwork, and you both get calendar invites and reminders.', null]
];
const DH_READY = ['Your property name, county, acreage and nearest town', 'Game you hunt and any exotics', 'What the hunt includes: guide, meals, lodging, field dressing', 'Your price per hunter and how many hunters you take', 'A few dates you want to sell first', '3 to 6 photos (the prototype uses samples)'];
const DH_GET = [
  ['calendar', 'Booking calendar', 'Guests pick an open date. Spots update as they fill.'], ['dollar', 'Price by date', 'One price, or different prices for weekends and peak days.'],
  ['card', 'Deposits and payouts', 'Cards charged for you. Paid out after the hunt.'], ['users', 'Instant or approved booking', 'Choose whether to confirm each request yourself.'],
  ['file', 'Waivers e-signed', 'Every hunter signs before they arrive.'], ['mail', 'Guest messages and invites', 'Messages stay on the platform. Calendar invites go out automatically.'],
  ['shield', 'Protected guests', 'Guests you meet here are protected for ' + PRICING.ncaYears + ' years, with repeat bookings at ' + PRICING.repeatPct + '%.'], ['fence', 'Add a lease program later', 'Run hunters and dues too with the full manager account.']
];
const DH_FAQ = [
  ['Do I pay anything to list?', 'No monthly fee. We take ' + PRICING.dayPct + '% of each hunt from your payout. Guests pay no platform fee on top of the hunt price. Card processing fees from the payment provider are separate and still to be decided.'],
  ['What is the Platform Agreement?', 'An electronic agreement you sign when you join. In short: guests you meet through MyHuntingLand are protected for ' + PRICING.ncaYears + ' years, and you agree to keep their bookings and repeat hunts on the platform during that time. Guests you already have are never covered. You can read the full text before you sign.'],
  ['Why would I keep repeat guests on the platform?', 'Because it costs you less. A repeat guest booking through MyHuntingLand costs you ' + PRICING.repeatPct + '% instead of ' + PRICING.dayPct + '%, and you get payment protection, signed waivers, a calendar and rebooking tools. Guests you bring with your own link pay ' + PRICING.ownPct + '%.'],
  ['When do I see a guest\'s phone and email?', 'Once their booking is confirmed. Until then, messages go through MyHuntingLand and any phone numbers, emails or links are removed. The same goes for your contact details.'],
  ['What if I also lease to hunters?', 'Then use the Lease manager account. It includes day hunts, hunters, dues, rosters and agreements, for the monthly plan. A day hunt host can upgrade any time from the portal.'],
  ['Can I be a guide on someone else\'s property?', 'Yes. List the hunts you run and tell us the property name and county. Make sure you have the landowner\'s permission to hunt there.'],
  ['What do guests pay and when?', 'A 20% deposit by card when they book (or the full price if they choose). The balance is due when you set it. The deposit is not refundable, guests cannot cancel inside 30 days of the hunt, and if you cancel or decline they are refunded in full.']
];
function dhStage() { const a = A.S.acct; return !a || a.kind !== 'host' ? 0 : !a.paid ? 1 : !a.registered ? 2 : 3; }
function dhNav() {
  const a = A.S.acct; if (!a) return '';
  if (a.kind === 'manager') return '<div class="mg-status" role="status"><span class="mg-st-i">' + ic('info', 18) + '</span><span class="grow"><strong>You have a lease manager account.</strong> Day hunts are part of it. ' + (a.registered ? 'Open Day hunts in your portal to add a hunt.' : 'Finish your setup, then add day hunts.') + '</span><button type="button" class="btn btn-sm btn-yellow" data-act="dh-start">' + (a.registered ? 'Open Day hunts' : 'Continue setup') + '</button></div>';
  const st = dhStage(), lab = ['', 'Set up payouts', 'Register property and hunt', 'Open your host portal'][st];
  return '<div class="mg-status" role="status"><span class="mg-st-i">' + ic(st === 3 ? 'check' : 'info', 18) + '</span><span class="grow"><strong>' + (st === 3 ? 'You are signed in as ' + esc(a.name) + '.' : 'Welcome back, ' + esc(firstName(a.name)) + '. You are on step ' + (st + 1) + ' of 4.') + '</strong> ' + (st === 3 ? 'Your host account is ready.' : 'Next: ' + lab.toLowerCase() + '.') + '</span><button type="button" class="btn btn-sm btn-yellow" data-act="dh-start">' + lab + ' ' + ic('arrow', 15) + '</button></div>';
}
function dhBtns(big) {
  const a = A.S.acct, cls = big ? ' btn-lg' : '';
  if (!a) return '<button type="button" class="btn btn-yellow' + cls + '" data-act="dh-start">List your day hunts</button>' + (big ? '' : '<button type="button" class="btn' + cls + '" data-act="mg-signin">I already have an account</button>');
  if (a.kind === 'manager') return '<button type="button" class="btn btn-yellow' + cls + '" data-act="dh-start">' + (a.registered ? 'Add day hunts in my portal' : 'Continue setup') + '</button>';
  const st = dhStage();
  return '<button type="button" class="btn btn-yellow' + cls + '" data-act="dh-start">' + (st === 1 ? 'Continue: set up payouts' : st === 2 ? 'Continue: register your property and hunt' : 'Open my host portal') + '</button>';
}
function viewDayHosts() {
  const steps = DH_STEPS.map(function (s, i) {
    return '<li class="mg-step"><span class="mg-n">' + (i + 1) + '</span><div class="mg-sb"><div class="row row-wrap" style="gap:10px"><span class="ico-sq">' + ic(s[0], 20) + '</span><h3>' + s[1] + '</h3><span class="badge b-mute">' + s[2] + '</span></div><p class="muted">' + s[3] + '</p>' +
      (s[4] ? '<ul class="mg-bul">' + s[4].map(function (b) { return '<li>' + ic('check', 14) + '<span>' + b + '</span></li>'; }).join('') + '</ul>' : '') + '</div></li>';
  }).join('');
  const ex = 350 * 2, fee = Math.round(ex * PRICING.dayPct / 100), rep = Math.round(ex * PRICING.repeatPct / 100), own = Math.round(ex * PRICING.ownPct / 100);
  return '<main id="main"><section class="mg-hero dh-host-hero mg-dayhost"><div class="wrap"><div class="kicker">For guides, outfitters and landowners</div><h1>List your day hunts. Fill your calendar.</h1><p class="lead">Sell single-day and multi-day hunts without running a lease. Pick your dates and price, guests book and pay online, and you get paid after the hunt. No monthly fee.</p>' +
    '<div class="row row-wrap">' + dhBtns(true) + '</div><p class="small mg-sub">About 10 minutes from sign-up to a live listing. ' + PRICING.dayPct + '% of each hunt, taken from your payout, and nothing else.</p></div></section>' +
    '<div class="wrap">' + dhNav() + '</div>' +
    '<section class="wrap mg-how"><h2>How it works, start to finish</h2><p class="muted">Five steps. You register your property and first hunt inside your account, and we take you straight to your listing.</p><ol class="mg-steps mt16">' + steps + '</ol></section>' +
    '<section class="wrap mg-ready"><div class="grid2 mg-two"><div class="card"><h3>Have this handy before you register</h3><p class="small muted">You can change all of it later.</p><ul class="mg-bul mt8">' + DH_READY.map(function (b) { return '<li>' + ic('check', 14) + '<span>' + b + '</span></li>'; }).join('') + '</ul></div>' +
    '<div class="card"><h3>What you get in your host portal</h3><ul class="mg-get mt8">' + DH_GET.map(function (g) { return '<li><span class="mg-gi">' + ic(g[0], 18) + '</span><span><b>' + g[1] + '</b><small>' + g[2] + '</small></span></li>'; }).join('') + '</ul></div></div></section>' +
    '<section class="wrap mg-price"><h2>Simple pricing for day hunt hosts</h2><p class="muted">No monthly fee and nothing to list. You pay only when a guest books.</p>' +
    '<div class="plan mt16"><div class="plan-h"><div><strong>Day hunt host</strong><div class="small muted">Pay only when you get a booking.</div></div><div class="plan-p"><b>' + PRICING.dayPct + '%</b><span>of each hunt, from your payout</span></div></div><ul class="plan-l">' +
    '<li>' + ic('check', 15) + '<span><strong>No monthly fee.</strong> Listing, the booking calendar, guest messages, waivers and the AI listing writer are included.</span></li>' +
    '<li>' + ic('check', 15) + '<span><strong>Repeat guests are cheaper:</strong> ' + PRICING.repeatPct + '% instead of ' + PRICING.dayPct + '% when a guest you met here books again through MyHuntingLand.</span></li>' +
    '<li>' + ic('check', 15) + '<span><strong>Your own guests are cheaper still:</strong> ' + PRICING.ownPct + '% when you invite people you already know with your personal link. They stay yours.</span></li>' +
    '<li>' + ic('check', 15) + '<span>Guests pay no platform fee on top of the hunt price.</span></li></ul>' +
    '<div class="plan-free">' + ic('dollar', 18) + '<span><strong>Example:</strong> 2 hunters at $350 is ' + money(ex) + '. New guest: you keep ' + money(ex - fee) + '. Repeat guest: you keep ' + money(ex - rep) + '. Your own guest through your link: you keep ' + money(ex - own) + '.</span></div></div><p class="xs muted mt8">' + PRICING.notes + '</p></section>' +
    '<section class="wrap"><div class="card nca-teaser"><div class="row"><span class="ico-sq">' + ic('shield', 22) + '</span><div class="grow"><h3>How we keep it fair for hosts and guests</h3><p class="muted mb0">When you join you sign a short electronic Platform Agreement. Guests you meet through MyHuntingLand are protected for ' + PRICING.ncaYears + ' years, and you agree to keep their bookings and repeat hunts on the platform in that time. In return you get protected payments, signed waivers, a calendar and cheaper repeat bookings. Guests you already have are never covered. Direct phone numbers and emails stay hidden on both sides until a booking is confirmed.</p></div><button type="button" class="btn btn-sm" data-act="nca-view" data-kind="host">Read the agreement</button></div></div></section>' +
    '<section class="wrap mg-faq"><h2>Questions from hosts</h2><div class="mt16">' + DH_FAQ.map(function (q) { return '<details class="faq"><summary>' + q[0] + '</summary><p class="muted">' + q[1] + '</p></details>'; }).join('') + '</div></section>' +
    '<section class="mg-final"><div class="wrap"><h2>Ready? List your day hunts.</h2><p>Create your account, sign the agreement, register your land and your first hunt, and your listing is two minutes away.</p><div class="row row-wrap">' + dhBtns(false) + '</div><p class="small" style="margin-top:14px">Also lease to hunters? <button type="button" class="linkbtn linkbtn-light" data-act="go" data-id="market-managers">List your land instead</button></p></div></section></main>';
}
const _shellMarketDH = A.shell.market;
A.shell.market = function () {
  if (A.route === 'market-dayhosts') return marketHeader() + viewDayHosts();
  return _shellMarketDH();
};
A.ACT['dh-start'] = function () {
  const a = A.S.acct;
  if (!a) { const x = authSt(); x.tab = 'up'; x.role = 'host'; x.intent = 'dayhost'; A.openModal('signin', {}); return; }
  if (a.kind === 'manager') { A.go(a.registered ? 'manager-dayhunts' : (a.paid ? 'manager-register' : 'manager-plan')); return; }
  A.go(dhStage() === 1 ? 'manager-plan' : dhStage() === 2 ? 'manager-register' : 'manager-dashboard');
};
/* a host account that presses List your land is sent to the upgrade page */
const _rgStartDH = A.ACT['rg-start'];
A.ACT['rg-start'] = function () {
  const a = A.S.acct;
  if (a && a.kind === 'host') { if (a.registered) { A.go('manager-upgrade'); A.toast('You have a day hunt host account. Add a lease program to manage hunters too.'); } else A.toast('Finish your host setup first. You can add a lease program afterward.'); return; }
  _rgStartDH();
};

/* ---------- step 2 for hosts: the agreement and payouts ---------- */
const _planViewDH = planView;
planView = function () {
  const a = acctOf();
  if (!a || a.kind !== 'host') return _planViewDH();
  const ex = 700, fee = Math.round(ex * PRICING.dayPct / 100);
  return acctBar(1) + '<div class="pagehead"><div><h1>Get paid</h1><p>Welcome, ' + esc(firstName(a.name)) + '. No monthly fee. Sign the agreement and connect your payouts, then register your property and first hunt.</p></div></div>' +
    '<div class="note note-blue mb16">' + ic('home', 18) + '<span><strong>Next, register your property and first hunt.</strong> It takes about 6 minutes and opens your listing.</span></div>' +
    ncaBox(a) + '<div class="grid2 acct-pay"><div class="card"><h3>What you pay</h3><div class="plan-p mt8"><b>' + PRICING.dayPct + '%</b><span> of each hunt, taken from your payout</span></div><ul class="plan-l"><li>' + ic('check', 15) + '<span>No monthly fee and nothing to list.</span></li><li>' + ic('check', 15) + '<span>Guests pay no platform fee on top of the price.</span></li><li>' + ic('check', 15) + '<span>Repeat guests: ' + PRICING.repeatPct + '%. Your own guests through your link: ' + PRICING.ownPct + '%.</span></li></ul>' +
    '<div class="plan-free">' + ic('dollar', 18) + '<span><strong>Example:</strong> a ' + money(ex) + ' booking pays you ' + money(ex - fee) + ' after the ' + money(fee) + ' fee.</span></div></div>' +
    '<div class="card"><h3>Payout account</h3><p class="small muted">In the real product you connect your bank securely through Stripe, and payouts arrive after each hunt. Prototype: press Connect to simulate it. No bank details are collected or stored.</p>' +
    '<div class="field"><label class="f" for="ho-name">Name on the payout account</label><input id="ho-name" type="text" value="' + esc(a.name) + '"></div>' +
    '<label class="check"><input type="checkbox" id="ho-terms"> I agree to the MyHuntingLand terms and the ' + PRICING.dayPct + '% day hunt fee.</label><div id="ho-err" class="small err-t mt8" role="alert"></div>' +
    '<button type="button" class="btn btn-yellow btn-lg btn-block mt8" data-act="host-connect">' + ic('card', 18) + ' Connect payouts and continue</button></div></div>';
};
A.ACT['host-connect'] = function () {
  const a = acctOf(), err = document.getElementById('ho-err'), ne = ncaSign(a);
  if (ne) { const e = document.getElementById('nca-err'); if (e) e.textContent = ne; if (err) err.textContent = 'Sign the Platform Agreement above to continue.'; return; }
  if (!A.val('ho-name')) { if (err) err.textContent = 'Add the name on the payout account.'; return; }
  const t = document.getElementById('ho-terms'); if (!(t && t.checked)) { if (err) err.textContent = 'Please agree to the terms and the day hunt fee.'; return; }
  a.paid = true; a.payout = { name: A.val('ho-name'), last4: '6789', at: TODAY_S };
  A.go('manager-register'); A.toast('Payouts connected (prototype). Now register your property and first hunt.');
};

/* ---------- step 3 for hosts: property and first hunt ---------- */
const _newRegDH = newReg;
newReg = function () {
  return Object.assign(_newRegDH(), { dayType: 'Guided whitetail and hog hunt', dayGuided: 'true', dayPrice: 350, dayMax: 4, dayDays: 1, dayLodging: 'none', dayIncl: ['Guide', 'Field dressing'], dayDates: [], dayApproval: 'instant', dayDesc: '', dayGuideName: '', dayYears: 5, dayBio: '' });
};
const _stepBarDH = stepBar;
stepBar = function (i) {
  if (!isHost()) return _stepBarDH(i);
  const keep = REG_STEPS[2]; REG_STEPS[2] = 'Your first day hunt';
  try { return _stepBarDH(i); } finally { REG_STEPS[2] = keep; }
};
const guidedYes = function (R) { return R.dayGuided === true || R.dayGuided === 'true'; };
const _validDH = validStep;
validStep = function (n) {
  if (!isHost()) return _validDH(n);
  if (n === 2) {
    const R = reg(), fut = (R.dayDates || []).filter(function (d) { return d >= TODAY_S; });
    if (!(parseInt(R.dayPrice, 10) > 0)) return 'Enter the price per hunter per day.';
    if (!(parseInt(R.dayMax, 10) > 0)) return 'Enter how many hunters you take on a day.';
    if (!fut.length) return 'Add at least one future hunt date. Use the quick buttons or pick a date.';
  }
  if (n === 3) return '';
  return n === 0 || n === 1 ? _validDH(n) : '';
};
function dayWhen(R) { const d = (R.dayDates || []).length; return d + ' date' + (d === 1 ? '' : 's'); }
function genDayText(R) {
  const n = parseInt(R.dayMax, 10) || 1, days = parseInt(R.dayDays, 10) || 1, price = money(parseInt(R.dayPrice, 10) || 0), g = guidedYes(R);
  const sp = listJoin((R.species || []).map(gameLabel).map(function (x) { return String(x).toLowerCase(); })), ex = (R.exotics || []).length ? ', plus exotics including ' + listJoin(R.exotics.map(function (x) { return x.toLowerCase(); })) : '';
  const inc = (R.dayIncl || []).length ? 'Included: ' + listJoin((R.dayIncl || []).map(function (x) { return x.toLowerCase(); })) + '.' : '';
  const lodge = R.dayLodging === 'included' ? ' Lodging is included.' : R.dayLodging === 'available' ? ' Lodging is available.' : '';
  const where = parseInt(R.acres, 10).toLocaleString('en-US') + '-acre ' + String(R.fence || 'low fence').toLowerCase() + ' property in ' + R.county + ' County near ' + R.town + ', Texas';
  return R.dayType + ' at ' + R.ranch + ': ' + days + '-day hunts for up to ' + n + ' hunter' + (n === 1 ? '' : 's') + ' at ' + price + ' per hunter per day.\n\n' +
    (g ? 'Your guide takes you out' : 'This hunt is self-guided; your host walks every party to the field') + ' on a ' + where + (sp ? ', home to ' + sp + ex : '') + '. ' + inc + lodge + '\n\n' +
    'Pick an open date, pay a 20% deposit by card, and sign the waiver online. ' + (R.dayApproval === 'manual' ? 'The host confirms each request.' : 'Bookings confirm instantly.');
}
const _regStep2DH = regStep2;
regStep2 = function (R) {
  if (!isHost()) return _regStep2DH(R);
  const dates = (R.dayDates || []).slice().sort();
  return '<div class="card"><h3>Your first day hunt</h3><p class="small muted">You can add more hunts, dates and prices from your portal any time.</p>' +
    '<div class="grid2">' + rgSel('dh-type', 'Type of hunt', 'dayType', DH_TYPES, R.dayType) + rgSel('dh-guided', 'Who takes guests out?', 'dayGuided', [['true', 'A guide takes guests out'], ['false', 'Self-guided: I host and walk guests to the field']], String(R.dayGuided)) + '</div>' +
    '<div class="grid3">' + rgIn('dh-price', 'Price per hunter per day ($)', 'dayPrice', R.dayPrice, 'number', '', ' min="1" step="25"') + rgIn('dh-max', 'Hunters per day (maximum)', 'dayMax', R.dayMax, 'number', '', ' min="1" max="20"') + rgSel('dh-days', 'Hunt length', 'dayDays', [[1, '1 day'], [2, '2 days'], [3, '3 days'], [4, '4 days'], [5, '5 days']], R.dayDays) + '</div>' +
    '<div class="grid2">' + rgSel('dh-lodge', 'Lodging', 'dayLodging', [['none', 'No lodging'], ['available', 'Lodging available'], ['included', 'Lodging included']], R.dayLodging) + rgSel('dh-appr', 'Booking style', 'dayApproval', [['instant', 'Instant booking'], ['manual', 'I approve each request']], R.dayApproval) + '</div>' +
    '<h4 class="mt16">What is included</h4>' + rgChecks('dayIncl', DH_INCL, R.dayIncl) + '</div>' +
    '<div class="card mt16"><h3>Hunt dates</h3><p class="small muted">Guests book one of these start dates. Add as many as you like now and more later.</p>' +
    '<div class="row row-wrap"><button type="button" class="btn btn-sm" data-act="dh-r-quick" data-id="4">' + ic('plus', 14) + ' Next 4 Saturdays</button><button type="button" class="btn btn-sm" data-act="dh-r-quick" data-id="8">' + ic('plus', 14) + ' Next 8 Saturdays</button><label class="sr" for="dh-newdate">Add a date</label><input id="dh-newdate" type="date" min="' + TODAY_S + '" style="width:auto"><button type="button" class="btn btn-sm" data-act="dh-r-adddate">' + ic('plus', 14) + ' Add date</button></div>' +
    '<div class="chips mt8" aria-live="polite">' + (dates.length ? dates.map(function (d) { return '<span class="chip chip-plain">' + fmtD(d) + ' <button type="button" class="chipx" data-act="dh-r-rmdate" data-id="' + d + '" aria-label="Remove ' + fmtD(d) + '">×</button></span>'; }).join('') : '<span class="small muted">No dates yet.</span>') + '</div></div>' +
    '<div class="card mt16"><h3>About you, the guide or host</h3><div class="grid2">' + rgIn('dh-gname', 'Name guests will see', 'dayGuideName', R.dayGuideName || R.name, 'text') + rgIn('dh-yrs', 'Years guiding or hosting', 'dayYears', R.dayYears, 'number', '', ' min="0"') + '</div>' +
    rgIn('dh-phone', 'Mobile for booking alerts (hidden from guests until a booking is confirmed)', 'phone', R.phone, 'tel', '', ' autocomplete="tel"') + '<div class="field"><label class="f" for="dh-bio">Short bio (optional)</label><textarea id="dh-bio" rows="3" data-inp="rg-in" data-k="dayBio" placeholder="Years on the property, what guests can expect">' + esc(R.dayBio) + '</textarea></div></div>' +
    '<div class="card mt16"><div class="row between row-wrap"><h3>Listing description</h3><button type="button" class="btn btn-sm btn-yellow" data-act="dh-r-ai">' + ic('spark', 14) + ' Write it with AI</button></div><p class="small muted">AI writes it from your property and hunt. Edit anything. Leave it blank and we write it when you save.</p>' +
    '<div class="field"><label class="f sr" for="dh-desc">Listing description</label><textarea id="dh-desc" rows="6" data-inp="rg-in" data-k="dayDesc">' + esc(R.dayDesc) + '</textarea></div></div>';
};
A.ACT['dh-r-quick'] = function (t) {
  const R = reg(), n = parseInt(t.dataset.id, 10), dow = pd(TODAY_S).getDay(); let d = addDays(TODAY_S, ((6 - dow + 7) % 7) || 7);
  for (let i = 0; i < n; i++) { if (R.dayDates.indexOf(d) < 0) R.dayDates.push(d); d = addDays(d, 7); }
  R.err = ''; A.render(false);
};
A.ACT['dh-r-adddate'] = function () {
  const R = reg(), d = A.val('dh-newdate');
  if (!d || d < TODAY_S) { R.err = 'Pick a future date to add.'; A.render(false); return; }
  if (R.dayDates.indexOf(d) < 0) R.dayDates.push(d); R.err = ''; A.render(false);
};
A.ACT['dh-r-rmdate'] = function (t) { const R = reg(); R.dayDates = R.dayDates.filter(function (x) { return x !== t.dataset.id; }); A.render(false); };
A.ACT['dh-r-ai'] = function () { const R = reg(); R.dayDesc = genDayText(R); A.render(false); A.toast('Written from your property and hunt. Edit anything.'); };

const _regStep3DH = regStep3;
regStep3 = function (R) {
  if (!isHost()) return _regStep3DH(R);
  const price = parseInt(R.dayPrice, 10) || 0, fee = Math.round(price * PRICING.dayPct / 100);
  return '<div class="card"><h3>Check your details</h3>' +
    reviewRow('Property', esc(R.ranch) + ' · ' + esc(R.town) + ', ' + esc(R.county) + ' County · ' + Number(R.acres).toLocaleString('en-US') + ' acres', 0) +
    reviewRow('Game', R.species.map(gameLabel).join(', ') + (R.exotics.length ? ' · exotics: ' + R.exotics.join(', ') : ''), 1) +
    reviewRow('Amenities', esc(R.fence) + (R.homeKind !== 'None' ? ' · ' + esc(R.homeKind) : '') + (R.amen.length ? ' · ' + R.amen.join(', ') : '') + ' · ' + R.photos.length + ' photos', 1) +
    reviewRow('Day hunt', esc(R.dayType) + ' · ' + (guidedYes(R) ? 'guided' : 'self-guided') + ' · ' + money(price) + ' per hunter per day · up to ' + (parseInt(R.dayMax, 10) || 0) + ' hunters · ' + (parseInt(R.dayDays, 10) || 1) + '-day · ' + dayWhen(R) + ' · ' + (R.dayApproval === 'manual' ? 'you approve each request' : 'instant booking'), 2) + '</div>' +
    '<div class="card mt16"><h4>How you are paid</h4><p class="small mb0">Guests pay a 20% deposit by card when they book. You are paid out after the hunt. On a ' + money(price) + ' hunter you keep ' + money(price - fee) + ' after the ' + PRICING.dayPct + '% fee. Repeat guests cost you ' + PRICING.repeatPct + '%.</p></div>' +
    '<div class="card mt16"><h4>What happens next</h4><ol class="rg-next"><li>Your property and hunt are saved to your host account.</li><li>We take you straight to <strong>Day hunts</strong>, where you review your AI-written listing and polish your guide profile, prices by date, payment settings and paperwork.</li><li>You approve it and publish. Guests can book that day.</li></ol></div>';
};
const _viewRegDH = viewRegister;
viewRegister = function () {
  const h = _viewRegDH();
  return isHost() ? h.replace('<h1>Register your property</h1>', '<h1>Register your property and first hunt</h1>').replace('Save property and write my listing', 'Save and review my day hunt') : h;
};
const _rgFinishDH = A.ACT['rg-finish'];
A.ACT['rg-finish'] = function () {
  if (!isHost()) return _rgFinishDH();
  const R = reg(), e = validStep(0) || validStep(1) || validStep(2); if (e) { R.err = e; A.render(false); return; }
  const c = TX_CENTERS[R.county] || [483, 662], town = R.town.trim();
  TOWNS[town] = TOWNS[town] || { county: R.county, lat: +(36.5 - c[1] / 750 * 10.7).toFixed(2), lon: +(-106.6 + c[0] / 800 * 13.1).toFixed(2) };
  const home = R.homeKind === 'None' ? null : { kind: R.homeKind, sleeps: parseInt(R.sleeps, 10) || 6, baths: 1, note: R.homeKind + ' on the property.' };
  const s = SEED(); s.reg = null; s.fresh = true; s.members = []; s.apps = [];
  ['visits', 'checkins', 'checkLog', 'workdays', 'guests', 'harvests', 'expenses', 'cleanings', 'dayBookings', 'outbox'].forEach(function (k) { if (Array.isArray(s[k])) s[k] = []; });
  s.gb = {}; if (s.notifs) s.notifs.manager = [];
  s.ranch = { id: 'r1', name: R.ranch.trim(), town: town, county: R.county, acres: parseInt(R.acres, 10), capacity: 0, open: 0, existing: 0, species: R.species.slice(), exotics: R.exotics.slice(),
    amen: R.amen.filter(function (x) { return !(home && x === 'Lodge'); }).concat(home ? [home.kind + ' (sleeps ' + home.sleeps + ')'] : []), amenFilter: R.amen.slice(), fence: R.fence, season: R.season, photos: R.photos.length, price: 4200,
    home: home, guests: { policy: 'no' }, lease: { min: 1, max: null, group: 1, note: '' }, manager: R.name.trim(), email: R.email.trim(), phone: R.phone, role: 'Day hunt host', wants: { seasonal: false, day: true }, term: 'annual', sz: { name: '', dates: '' } };
  const max = parseInt(R.dayMax, 10) || 1, days = parseInt(R.dayDays, 10) || 1, g = guidedYes(R), price = parseInt(R.dayPrice, 10);
  const off = { id: 300, mine: true, term: 'day', published: false, name: R.ranch.trim() + ' Day Hunts', town: town, acres: parseInt(R.acres, 10), price: price, type: 'Individual', open: max, total: max, maxHunters: max, guided: g, huntType: R.dayType,
    dates: R.dayDates.filter(function (d) { return d >= TODAY_S; }).sort(), includes: R.dayIncl.slice(), species: R.species.slice(), exotics: R.exotics.slice(), amen: R.amen.slice(), fence: R.fence, season: 'Day hunts on listed dates', avail: 'See dates',
    days: 1, huntDays: days, lodging: R.dayLodging, pal: 2, scene: 'blind', dx: 0, dy: 3, desc: R.dayDesc && R.dayDesc.trim() ? R.dayDesc : genDayText(R), guests: { policy: 'no' }, home: home };
  off.dg = { guide: { name: (R.dayGuideName || R.name).trim(), role: g ? 'Guide' : 'Property host', years: parseInt(R.dayYears, 10) || 0, bio: R.dayBio || '', certs: [], phone: R.phone || '', email: R.email.trim(), website: '' },
    pricing: { mode: 'fixed', weekend: 0, dates: {} }, pay: { mode: 'deposit', pct: DAY_PCT, refundable: false, refundDays: 0, cancelDays: DAY_CANCEL, balance: 'arrival', approval: R.dayApproval },
    times: 'Meet at the main gate before sunrise. Details are sent when your booking is confirmed.', bring: DG_BRING.slice(), paper: ['waiver', 'rules'] };
  s.dayOffers = [off]; s.dayBookings = []; s.published = false; s.draft = null; s.fees = [];
  s.activity = [{ t: 'Just now', txt: 'Property and day hunt registered: ' + R.ranch.trim() }];
  const ac = A.S.acct; s.plan = { start: TODAY_S, trialEnds: TODAY_S, card: null };
  s.acct = Object.assign({}, ac, { registered: true, slug: R.ranch.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') });
  delete s.pf; if (A.teamFresh) { A.teamFresh(s, A.S); const nm = R.name.trim(); if (s.team && s.team[0]) s.team[0].name = nm; if (s.board && s.board[0]) s.board[0].from = nm; }
  s.dguide = { from: 'register' };
  A.S = s; A.log('Day hunt host registered'); A.go('manager-dayhunts'); A.toast(s.ranch.name + ' is registered. Last step: review your day hunt and publish.');
};

/* ---------- the host portal ---------- */
const HOST_NAV = [['dashboard', 'Overview', 'grid'], ['dayhunts', 'Day hunts and bookings', 'target'], ['payouts', 'Payouts and guests', 'dollar'], ['upgrade', 'Add a lease program', 'fence']];
const pendingHost = function () { return (A.S.dayBookings || []).filter(function (b) { return b.status === 'pending'; }).length; };
const offerOne = function () { return (A.S.dayOffers || [])[0]; };
function bookingTotal(b) { const o = (A.S.dayOffers || []).filter(function (x) { return x.id === b.offer; })[0]; return b.total != null ? b.total : (o ? dayPrice(o, b.date) * b.n * huntDays(o) : 0); }
function bookingPct(b, idx, list) {
  if (b.own) return PRICING.ownPct;
  const e = String(b.email || '').toLowerCase(); const earlier = list.slice(idx + 1).some(function (x) { return String(x.email || '').toLowerCase() === e && x.status !== 'declined'; });
  return earlier ? PRICING.repeatPct : PRICING.dayPct;
}
function hostRows() {
  const list = (A.S.dayBookings || []).filter(function (b) { return b.status !== 'declined'; });
  return list.map(function (b, i) { const total = bookingTotal(b), pct = bookingPct(b, i, list), fee = Math.round(total * pct / 100); return { b: b, total: total, pct: pct, fee: fee, net: total - fee }; });
}
function hostOverview() {
  const S = A.S, o = offerOne(), rows = hostRows(), conf = rows.filter(function (r) { return r.b.status === 'confirmed'; });
  const hunters = conf.reduce(function (t, r) { return t + r.b.n; }, 0), net = conf.reduce(function (t, r) { return t + r.net; }, 0), pend = pendingHost();
  const up = (S.dayOffers || []).reduce(function (t, x) { return t + (x.dates || []).filter(function (d) { return d >= TODAY_S; }).length; }, 0);
  let next;
  if (o && !o.published) next = '<div class="next"><span class="ico">' + ic('spark', 20) + '</span><div class="grow"><strong>Your day hunt is not live yet.</strong><div class="small muted">Review your AI-written listing, then approve and publish it.</div></div><button type="button" class="btn btn-yellow" data-act="go" data-id="manager-dayhunts">Review and publish ' + ic('arrow', 16) + '</button></div>';
  else if (pend) next = '<div class="next"><span class="ico">' + ic('users', 20) + '</span><div class="grow"><strong>' + pend + ' booking request' + (pend > 1 ? 's' : '') + ' waiting for your reply.</strong><div class="small muted">Confirm or decline from day hunts and bookings.</div></div><button type="button" class="btn btn-yellow" data-act="go" data-id="manager-dayhunts">Review requests ' + ic('arrow', 16) + '</button></div>';
  else next = '<div class="next"><span class="ico">' + ic('check', 20) + '</span><div class="grow"><strong>You are all caught up.</strong><div class="small muted">Add dates or share your personal link with guests you already know.</div></div></div>';
  return pagehead('Welcome, ' + esc(firstName(S.acct.name)), esc(S.ranch.name) + ' · ' + S.ranch.acres.toLocaleString('en-US') + ' acres · ' + esc(S.ranch.county) + ' County, TX') + next +
    '<div class="kpis"><div class="kpi"><div class="k">Needs a reply</div><div class="v">' + pend + '</div><div class="s">Booking requests</div></div><div class="kpi"><div class="k">Confirmed hunters</div><div class="v">' + hunters + '</div><div class="s">Across upcoming hunts</div></div>' +
    '<div class="kpi"><div class="k">Your payout so far</div><div class="v">' + money(net) + '</div><div class="s">After the platform fee</div></div><div class="kpi"><div class="k">Open dates</div><div class="v">' + up + '</div><div class="s">Guests can book now</div></div></div>' +
    '<div class="grid2 mgr-two"><div class="card"><h3>Quick actions</h3><div class="muted small">The jobs you do most.</div><div class="mq-grid mt8">' +
    [['pen', 'Edit hunt, prices and payment', 'Guide profile, calendar and paperwork', 'dh-edit', o ? o.id : ''], ['calendar', 'Add a hunt or dates', 'Another offering or more days', 'dh-new', ''], ['users', 'Review bookings' + (pend ? ' (' + pend + ')' : ''), 'Confirm or decline', 'go', 'manager-dayhunts'], ['mail', 'Share your booking link', 'For guests you already know: ' + PRICING.ownPct + '% rate', 'host-link', '']].map(function (q) {
      return '<button type="button" class="mq" data-act="' + q[3] + '"' + (q[4] !== '' ? ' data-id="' + q[4] + '"' : '') + '><span class="mq-i">' + ic(q[0], 20) + '</span><span class="mq-t"><b>' + q[1] + '</b><small>' + q[2] + '</small></span></button>'; }).join('') + '</div></div>' +
    '<div class="card"><h3>Recent activity</h3><div class="muted small">What has happened lately.</div><ul class="feed mgr-feed mt8">' + S.activity.slice(0, 6).map(function (a) { return '<li><span class="mf-i">' + ic('bell', 16) + '</span><span>' + esc(a.txt) + '<small class="muted"> · ' + esc(a.t) + '</small></span></li>'; }).join('') + '</ul></div></div>';
}
A.ACT['host-link'] = function () { const slug = (A.S.acct && A.S.acct.slug) || 'your-property'; A.toast('Your personal link: myhuntingland.com/book/' + slug + '. Guests you already know book through it at the ' + PRICING.ownPct + '% rate and stay yours.'); };
function hostPayouts() {
  const S = A.S, a = S.acct, rows = hostRows(), conf = rows.filter(function (r) { return r.b.status === 'confirmed'; });
  const gross = conf.reduce(function (t, r) { return t + r.total; }, 0), fee = conf.reduce(function (t, r) { return t + r.fee; }, 0);
  const seen = {}, guests = []; (S.dayBookings || []).filter(function (b) { return b.status === 'confirmed'; }).forEach(function (b) { const k = String(b.email).toLowerCase(); if (!seen[k]) { seen[k] = 1; guests.push(b); } });
  return pagehead('Payouts and guests', 'You are paid out after each hunt. ' + PRICING.dayPct + '% platform fee on new guests, ' + PRICING.repeatPct + '% on repeat guests, ' + PRICING.ownPct + '% on guests you bring with your own link.') +
    '<div class="kpis"><div class="kpi"><div class="k">Confirmed bookings</div><div class="v">' + money(gross) + '</div><div class="s">' + conf.length + ' booking' + (conf.length === 1 ? '' : 's') + '</div></div><div class="kpi"><div class="k">Platform fees</div><div class="v">' + money(fee) + '</div><div class="s">Taken from payouts</div></div><div class="kpi"><div class="k">Your payout</div><div class="v">' + money(gross - fee) + '</div><div class="s">Paid after each hunt</div></div><div class="kpi"><div class="k">Payout account</div><div class="v" style="font-size:20px;padding-top:8px"><span class="badge b-ok">' + ic('check', 13) + ' Connected</span></div><div class="s mt8">Stripe, ending ' + esc((a.payout && a.payout.last4) || '6789') + ' (simulated)</div></div></div>' +
    '<div class="card mt16"><h3>Bookings and payouts</h3>' + (rows.length ? '<div class="tblwrap"><table class="tbl"><thead><tr><th>Guest</th><th>Hunt date</th><th>Total</th><th>Fee</th><th>You receive</th><th>Status</th></tr></thead><tbody>' + rows.map(function (r) {
      const b = r.b, st = b.status === 'pending' ? '<span class="badge b-warn">Awaiting your reply</span>' : b.date < TODAY_S ? '<span class="badge b-ok">Paid out</span>' : '<span class="badge b-info">Pays out after the hunt</span>';
      return '<tr><td><strong>' + esc(b.name) + '</strong></td><td class="nowrap">' + fmtD(b.date) + '</td><td>' + money(r.total) + '</td><td>' + money(r.fee) + ' <span class="small muted">(' + r.pct + '%)</span></td><td><strong>' + money(r.net) + '</strong></td><td>' + st + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="small muted mb0">No bookings yet. Publish your hunt and share your link.</p>') + '</div>' +
    '<div class="card mt16"><h3>Invite guests back</h3><p class="small muted">Rebooking through MyHuntingLand costs you ' + PRICING.repeatPct + '% instead of ' + PRICING.dayPct + '%, and the guest keeps their paperwork and payment protection.</p>' + (guests.length ? guests.map(function (b) {
      return '<div class="row between row-wrap" style="padding:8px 0;border-top:1px solid var(--line)"><div><strong>' + esc(b.name) + '</strong><div class="small muted">Last hunt ' + fmtD(b.date) + '</div></div><button type="button" class="btn btn-sm" data-act="host-invback" data-id="' + esc(b.name) + '">' + ic('mail', 14) + ' Invite back</button></div>'; }).join('') : '<p class="small muted mb0">Guests appear here after their first confirmed hunt.</p>') + '</div>' + ledgerCard();
}
A.ACT['host-invback'] = function (t) { A.toast('Invitation sent to ' + t.dataset.id + ' through MyHuntingLand with your next open dates. Rebooking here costs you ' + PRICING.repeatPct + '%.'); A.log('Invited ' + t.dataset.id + ' back'); };
function hostUpgrade() {
  const a = A.S.acct;
  return pagehead('Add a lease program', 'Run hunters, dues, rosters and agreements too. Your day hunts stay exactly as they are.') +
    '<div class="card"><div class="row between row-wrap"><div><h3>Lease manager plan</h3><div class="small muted">Includes everything in your host account.</div></div><div class="plan-p"><b>' + money(PRICING.month) + '</b><span> / month per property</span></div></div>' +
    '<ul class="mg-bul mt8">' + ['Hunters and annual dues, collected online', 'Applications, agreements and e-signature', 'Roster, guest passes, work days, harvest log and documents', 'AI lease listings: say how many hunters you want and it writes the listing', PRICING.placementPct + '% of first-season dues and ' + PRICING.placementRenewalPct + '% of each renewal, only for hunters found through MyHuntingLand. Hunters you invite yourself carry no fee', 'Your day hunt fees stay the same'].map(function (b) { return '<li>' + ic('check', 14) + '<span>' + b + '</span></li>'; }).join('') + '</ul>' +
    '<div class="note note-blue mt16">' + ic('shield', 18) + '<span>You will sign the lease version of the Platform Agreement. It covers renewals as well as day hunts, with the same ' + PRICING.ncaYears + '-year protection per guest and hunter.</span></div>' +
    '<div class="row row-wrap mt16"><button type="button" class="btn btn-yellow btn-lg" data-act="host-upgrade">Start the Lease manager plan</button></div></div>';
}
A.ACT['host-upgrade'] = function () {
  const a = A.S.acct; a.kind = 'manager'; a.role = 'manager'; a.upgrading = true; a.paid = false; a.hostNca = a.nca; a.nca = null;
  A.go('manager-plan'); A.toast('Start the Lease manager plan. Your day hunts stay as they are.');
};
function hostDayHunts() {
  const base = A.views.manager.dayhuntsBase();
  const S = A.S, o = offerOne();
  if (!S.dguide || !o) return base;
  if (o.published) return base;
  const i = base.indexOf('</div></div>', base.indexOf('<div class="pagehead">')) + 12;
  const steps = [['Account', 1], ['Payouts', 1], ['Property and hunt registered', 1], ['Review and publish', 0]];
  const ban = '<div class="card guide-ban mb16" role="region" aria-label="Setup guide"><ol class="rg-steps gb-steps" aria-label="Setup progress">' + steps.map(function (s) {
    return '<li class="' + (s[1] ? 'done' : 'on') + '"' + (!s[1] ? ' aria-current="step"' : '') + '><span class="dot">' + (s[1] ? ic('check', 14) : 4) + '</span><span class="lbl">' + s[0] + '</span></li>'; }).join('') + '</ol>' +
    '<div class="row between row-wrap"><div class="grow"><h2>Last step: review your day hunt and publish</h2><p class="muted mb0">We wrote your listing from your property and hunt. Edit it, polish the details below, then approve it.</p></div><button type="button" class="btn btn-ghost btn-sm" data-act="dguide-skip">Skip for now</button></div>' +
    '<div class="field mt16"><label class="f" for="dg-desc">Listing description (edit anything)</label><textarea id="dg-desc" rows="7" data-inp="dh-desc">' + esc(o.desc) + '</textarea></div>' +
    '<div class="row row-wrap"><button type="button" class="btn btn-sm" data-act="dh-regen">' + ic('spark', 14) + ' Write it again with AI</button><button type="button" class="btn btn-sm" data-act="dh-edit" data-id="' + o.id + '">' + ic('pen', 14) + ' Guide profile, prices by date, payment and paperwork</button></div>' +
    '<ol class="gb-list"><li><b>Guide profile.</b> Name, bio and certifications guests see.</li><li><b>Prices.</b> One fixed price, or different prices for weekends and peak days.</li><li><b>Payment and paperwork.</b> Booking style, balance timing, waivers and rules.</li><li><b>Approve and publish.</b> Guests can book as soon as you do.</li></ol>' +
    '<div class="row row-wrap mt16"><button type="button" class="btn btn-yellow btn-lg" data-act="dh-publish" data-id="' + o.id + '">Approve and publish</button><button type="button" class="btn" data-act="go" data-id="market-listing-' + o.id + '">Preview listing</button></div></div>';
  return base.slice(0, i) + ban + base.slice(i);
}
A.CHG['dh-desc'] = function (t) { const o = offerOne(); if (o) o.desc = t.value; };
A.ACT['dh-regen'] = function () {
  const o = offerOne(), S = A.S, r = S.ranch; if (!o) return;
  const R = { dayType: o.huntType, dayMax: o.maxHunters, dayDays: huntDays(o), dayPrice: o.price, dayGuided: o.guided ? 'true' : 'false', species: o.species, exotics: o.exotics, dayIncl: o.includes, dayLodging: lodgingOf(o), acres: r.acres, fence: r.fence, county: r.county, town: r.town, ranch: r.name, dayApproval: (o.dg && o.dg.pay.approval) || 'instant' };
  o.desc = genDayText(R); A.render(false); A.toast('Rewritten from your current hunt details.');
};
A.ACT['dh-publish'] = function (t) {
  const o = offerOne(); if (!o) return;
  if (!(o.dates || []).filter(function (d) { return d >= TODAY_S; }).length) { A.toast('Add at least one future date before you publish.'); return; }
  o.published = true; A.S.dguide = null; A.S.justLive = true; A.log('Day hunt published to the marketplace'); A.render(false);
  A.toast('Your day hunt is live. Guests can book it now.', 'View on marketplace', 'market-listing-' + o.id);
};
A.ACT['dguide-skip'] = function () { A.S.dguide = null; A.go('manager-dashboard'); A.toast('You can publish any time from day hunts and bookings.'); };
A.ACT['dh-toggle'] = (function (f) { return function (t) { const o = offerOne(); const was = o && o.published; f(t); if (isHost() && o && !was && o.published) { A.S.dguide = null; A.S.justLive = true; A.render(false); } }; })(A.ACT['dh-toggle']);

const liveBanner = function () {
  const S = A.S, o = offerOne();
  return '<div class="card live-ban mb16" role="status"><div class="row between row-wrap"><div class="row"><span class="ico-ok">' + ic('check', 22) + '</span><div><h2>Your day hunt is live</h2><p class="muted mb0">Guests can find ' + esc(o ? o.name : S.ranch.name) + ' under Find a day hunt and book it now.</p></div></div><button type="button" class="btn btn-ghost btn-sm" data-act="live-dismiss">Dismiss</button></div>' +
    '<div class="row row-wrap mt16"><button type="button" class="btn btn-primary" data-act="go" data-id="market-listing-' + (o ? o.id : '') + '">View on marketplace</button><button type="button" class="btn" data-act="host-link">' + ic('mail', 16) + ' Get my booking link</button><button type="button" class="btn" data-act="go" data-id="manager-payouts">See payouts</button></div></div>';
};
function hostShell(inner) {
  const S = A.S, a = S.acct, cur = A.route.split('-')[1] || 'dashboard', pend = pendingHost();
  const side = '<nav class="side" aria-label="Day hunt host navigation"><div class="logo-row">' + logo(true) + '</div>' +
    '<div style="padding:0 12px 12px"><div style="color:#9FB8A7;font-size:12px;text-transform:uppercase;letter-spacing:.05em;font-weight:700">Day hunt host</div><div style="color:#fff;font-weight:700">' + esc(S.ranch.name) + '</div></div>' +
    HOST_NAV.map(function (n) { return '<button type="button" class="n" data-act="go" data-id="manager-' + n[0] + '"' + (cur === n[0] ? ' aria-current="page"' : '') + '>' + ic(n[2], 20) + ' ' + n[1] + (n[0] === 'dayhunts' && pend ? '<span class="cnt" aria-label="' + pend + ' pending">' + pend + '</span>' : '') + '</button>'; }).join('') +
    '<button type="button" class="n acct-alt" data-act="go" data-id="market-dayhunts">' + ic('search', 16) + ' Find a day hunt</button><button type="button" class="n acct-alt" data-act="acct-signout">' + ic('back', 16) + ' Sign out</button>' +
    '<div class="who"><strong style="color:#fff">' + esc(a.name) + '</strong><br>Day hunt host · ' + esc(S.ranch.town) + ', TX</div></nav>';
  return '<div class="portal">' + side + '<main class="main" id="main"><div class="mgrtop">' + A.bellHtml('manager') + '</div>' + (S.justLive && cur !== 'upgrade' ? liveBanner() : '') + inner + '</main></div>';
}
(function () {
  A.views.manager.dayhuntsBase = A.views.manager.dayhunts;
  const _shell = A.shell.manager;
  A.shell.manager = function () {
    const a = A.S.acct;
    if (!a || a.kind !== 'host' || !a.registered) return _shell();
    const cur = A.route.split('-')[1] || 'dashboard';
    const view = cur === 'dayhunts' ? hostDayHunts : cur === 'payouts' ? hostPayouts : cur === 'upgrade' ? hostUpgrade : hostOverview;
    return hostShell(view());
  };
  /* any other manager page sends a host back to the overview */
  const baseRender = A.render;
  A.render = function (toTop) {
    const a = A.S.acct;
    if (a && a.kind === 'host' && a.registered && /^manager-/.test(A.route) && ['dashboard', 'dayhunts', 'payouts', 'upgrade', 'referrals'].indexOf(A.route.split('-')[1]) < 0) { A.route = 'manager-dashboard'; try { location.hash = A.route; } catch (e) { /* ignore */ } }
    return baseRender.call(A, toTop);
  };
})();
A.ACT['live-dismiss'] = function () { A.S.justLive = false; A.render(false); };

/* finishing the upgrade: the host pays the plan and the lease side opens with a guided AI listing */
(function () {
  const _pay = A.ACT['plan-pay'];
  A.ACT['plan-pay'] = function () {
    const a = acctOf(), wasUp = a && a.upgrading;
    _pay();
    if (wasUp && a.paid) {
      a.upgrading = false; const S = A.S; S.fresh = true; S.ranch.role = 'Owner'; S.plan = { start: TODAY_S, trialEnds: TODAY_S, card: a.card };
      S.draft = { stage: 'form', tone: 'Professional', n: 2, price: S.ranch.price, avail: 'Jan 1, 2027', mode: 'members', gprice: '', req: 'Hunter education certificate required. Hunters sign the property rules and liability waiver.', extra: '', title: '', body: '', photos: [0, 1, 2] };
      S.guide = { from: 'upgrade' }; A.go('manager-listings'); A.toast('Lease manager plan started. Build your lease listing: say how many hunters you want.');
    }
  };
})();

/* new day hunts added later use this property's details, not the sample ones */
(function () {
  const _new = A.modals.dhnew;
  A.modals.dhnew = function () { const m = _new(); const r = A.S.ranch; if (A.S.fresh || isHost()) m.html = m.html.split('Dos Arroyos').join(esc(r.name.replace(/ Ranch$/, ''))); return m; };
  const _save = A.ACT['dh-save'];
  A.ACT['dh-save'] = function () {
    const S = A.S, n0 = (S.dayOffers || []).length; _save();
    if (!(S.fresh || isHost()) || (S.dayOffers || []).length <= n0) return;
    const o = S.dayOffers[S.dayOffers.length - 1], r = S.ranch, ids = S.dayOffers.map(function (x) { return x.id; });
    o.id = Math.max.apply(null, ids.slice(0, -1).concat([299])) + 1; o.town = r.town; o.acres = r.acres; o.fence = r.fence; o.amen = r.amen.slice(); o.exotics = (r.exotics || []).slice(); o.home = r.home; o.guests = { policy: 'no' };
    o.desc = o.huntType + ' at ' + r.name + ', booked by start date. The host confirms each request by email.';
    const first = (S.dayOffers[0] && S.dayOffers[0].dg) ? S.dayOffers[0].dg : null;
    o.dg = first ? JSON.parse(JSON.stringify(first)) : null; if (o.dg) o.dg.pricing = { mode: 'fixed', weekend: 0, dates: {} }; if (!o.dg) delete o.dg;
    A.render(false);
  };
})();

/* the day hunts page shows the hosting link and the find page sends hosts here */
A.ACT['dh-host-cta'] = function () { A.go('market-dayhosts'); };
