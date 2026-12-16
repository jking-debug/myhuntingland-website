/* Launch polish: Help, Terms and Privacy pages, a real footer, and a clean view without the prototype controls. */

const HELP_FAQ = [
  ['For hunters', [
    ['Does it cost anything to look for a lease?', 'Browsing listing summaries is free, and you can open 3 full listings free. After that a hunter plan unlocks every listing in full and includes 5 contacts with properties a month. Extra contacts are $5 each in credits (placeholder prices: $19 a month for the plan). Day hunt booking does not use contacts. If you join a lease you also pay the lease dues to the property.'],
    ['How do I apply?', 'Open a listing, choose your party size and how long you want to lease, and send the application. The property manager replies by email and text. If approved, you sign the agreement online and pay dues to confirm your spot.'],
    ['What is the difference between annual, seasonal and day hunts?', 'Annual leases run for a full year. Seasonal leases cover a single hunting season. Day hunts are single-day or short guided hunts booked from a property calendar. They are kept in separate sections so you never mix them up.'],
    ['How do I use the map?', 'Click a region to zoom in, then click a county or drag across several counties. The results update right away. Scroll or use the plus and minus buttons to zoom.'],
    ['Is my payment safe?', 'Payments are handled by a payment processor, and card numbers never sit on the property\'s computer. A card hold is released when the property confirms your spot.']]],
  ['For day hunt hosts', [
    ['How do I list day hunts?', 'Choose List your day hunts at the top. You create a free host account, sign the Platform Agreement, connect payouts, then register your property and first hunt. We write the listing; you edit it, set prices and payment, and publish.'],
    ['What does it cost?', 'No monthly fee. MyHuntingLand takes 10% of each hunt from your payout, 5% on repeat guests and 3% on guests you invite with your own link. Guests pay no platform fee on top.'],
    ['What is the Platform Agreement?', 'A short electronic agreement. Guests you meet here are protected for 3 years: you keep their bookings and repeat hunts on MyHuntingLand, and in return you get payments, waivers, a calendar and lower fees. Guests you already have are never covered. Phone numbers and emails stay hidden until a booking is confirmed. (Draft wording; an attorney should review it.)'],
    ['I also lease to hunters. Which account?', 'Use the Lease manager account. It includes day hunts. A host account can upgrade to it any time.']]],
  ['For lease managers', [
    ['How do I list my property?', 'Choose List your land at the top and press Register your property. You create a manager account, start your plan, then register the property inside your account (paste a few lines and we fill in the form). We then take you to AI Listing: say how many hunters you want, review and edit the draft, and publish.'],
    ['Who pays MyHuntingLand?', 'To list your land you create a manager account and start your plan, about $25 a month per property. That covers your listing, the AI listing writer and the manager portal. MyHuntingLand also takes 10% of first-season dues and 5% of each renewal, only for hunters found through the marketplace. Hunters pay a subscription plan, plus $5 credits for extra contacts. You see the price before you pay, and you register the property inside your account.'],
    ['Can I run more than one property?', 'Yes. One login covers every property you own or manage. Use the Properties picker at the top of the sidebar to see one, some or all of them.'],
    ['How do I manage my crew?', 'Open the Employees section. Invite people by text or email, assign tasks and work orders, message them, and approve their hours. They get their own simple portal on their phone.'],
    ['Where do I see what needs doing?', 'The To-do list shows what to add or fix, sorted by property, with High, Medium and Low priority. You can add your own items.']]]
];
function helpPage() {
  const open = A.S.helpOpen || '';
  return '<main id="main" class="wrap"><div class="pagehead" style="margin-top:28px"><div><h1>Help center</h1><p>Short answers to the questions we hear most.</p></div></div>' +
    HELP_FAQ.map(function (g) {
      return '<section class="card mb16" style="margin-bottom:16px"><h3>' + esc(g[0]) + '</h3>' + g[1].map(function (q, i) {
        const id = g[0] + i;
        return '<details class="faq"' + (open === id ? ' open' : '') + '><summary>' + esc(q[0]) + '</summary><p>' + esc(q[1]) + '</p></details>';
      }).join('') + '</section>';
    }).join('') +
    '<section class="card mb16" style="margin-bottom:16px"><h3>Ask the assistant</h3><p class="muted">The chat button in the bottom-right corner answers questions and points you to the right screen.</p><button type="button" class="btn btn-sm" data-act="tut-restart">Replay the welcome tutorial</button></section>' +
    '<section class="card"><h3>Still need help?</h3><p class="muted">Email <a href="mailto:support@myhuntingland.com">support@myhuntingland.com</a>. We reply as quickly as we can.</p></section></main>';
}
function legalPage(kind) {
  const terms = kind === 'terms';
  const S = terms ? [
    ['Who we are', 'MyHuntingLand is an online marketplace for hunting leases and day hunts, with integrated hunter and lease management tools. We connect hunters with people who lease hunting land, and help lease managers run their properties. We are not a party to any lease between a hunter and a landowner.'],
    ['Accounts', 'You must give accurate information and keep your sign-in private. You are responsible for what happens under your account.'],
    ['Leases and hunting', 'Each lease is an agreement between the hunter and the landowner or manager. Hunters must follow Texas hunting laws, hold the required licenses and hunter education, and follow the rules of each property. Landowners and managers are responsible for the accuracy of their listings.'],
    ['Payments and fees', 'Browsing summaries is free and hunters can open 3 full listings free. Then a subscription unlocks every listing and includes 5 contacts a month, and extra contacts are $5 credits. Lease managers and day hunt hosts sign a Platform Agreement that keeps bookings and renewals on MyHuntingLand for 3 years per guest. Lease managers pay the fees shown in their Billing page. Payments are processed by a third-party payment provider. Dues are paid to the property.'],
    ['Safety and conduct', 'Hunting is dangerous. Do not post anything unlawful, misleading or harmful. We may remove listings or accounts that break these terms.'],
    ['Limits', 'The service is provided as is. To the extent the law allows, MyHuntingLand is not liable for injuries, losses or disputes arising from a hunt or a lease.'],
    ['Changes and contact', 'We may update these terms and will post the date of the latest version here. Questions: support@myhuntingland.com.']
  ] : [
    ['What we collect', 'Information you give us (name, email, phone, property and lease details), payment details handled by our payment provider, and basic usage data such as pages visited.'],
    ['How we use it', 'To run the marketplace, send the messages you ask for (applications, reminders, receipts), process payments, keep the service secure and improve it.'],
    ['Who sees it', 'A property manager sees an application you send to that property. Other hunters see only what a manager or you choose to share. We do not sell your personal information.'],
    ['Text and email', 'We send transactional messages such as applications, agreements, reminders and receipts. You can change these in your notification settings.'],
    ['Your choices', 'You can view, correct or delete your information, and close your account, by emailing support@myhuntingland.com.'],
    ['Security', 'We use industry-standard protections. No system is perfectly secure, so keep your sign-in private.']
  ];
  return '<main id="main" class="wrap"><div class="pagehead" style="margin-top:28px"><div><h1>' + (terms ? 'Terms of use' : 'Privacy policy') + '</h1><p>Plain-language draft for launch.</p></div></div>' +
    '<div class="note note-warn" role="note"><span><strong>Draft.</strong> Have a Texas attorney review this text before the public launch.</span></div>' +
    '<section class="card mt16">' + S.map(function (x) { return '<h3 style="margin-top:14px">' + esc(x[0]) + '</h3><p class="muted">' + esc(x[1]) + '</p>'; }).join('') + '</section></main>';
}
const _shellLaunch = A.shell.market;
A.shell.market = function () {
  const p = (A.route.split('-')[1] || '');
  if (p === 'help') return marketHeader() + helpPage();
  if (p === 'terms' || p === 'privacy') return marketHeader() + legalPage(p);
  return _shellLaunch();
};
A.footer = function () {
  return '<footer class="foot-note"><nav class="foot-links" aria-label="Footer"><button type="button" data-act="go" data-id="market-help">Help center</button><button type="button" data-act="go" data-id="market-terms">Terms</button><button type="button" data-act="go" data-id="market-privacy">Privacy</button><a href="mailto:support@myhuntingland.com">Contact</a></nav>' +
    '<span>MyHuntingLand prototype. Properties, people, prices and artwork are fictional sample content for review. Nothing here is a live listing or a real payment.</span></footer>';
};

/* clean view: hide the prototype controls (for showing the product the way customers will see it) */
let _clean = false;
const _protobar = A.protobar;
A.protobar = function () { return _clean ? '<button type="button" class="pb-show" data-act="clean-off">Show prototype controls</button>' : _protobar().replace('<span class="sp"></span>', '<span class="sp"></span>' + (window.MHLZoom ? MHLZoom.html() : '') + '<button type="button" class="pb-btn" data-act="clean-on">Clean view</button>'); };
A.ACT['clean-on'] = function () { _clean = true; document.body.classList.add('clean'); A.render(false); };
A.ACT['clean-off'] = function () { _clean = false; document.body.classList.remove('clean'); A.render(false); };
