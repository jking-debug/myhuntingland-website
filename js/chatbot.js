/* MyHuntingLand assistant: a floating help chat on every page. Answers from the Help center and product knowledge, points to the right screen, and hands off to a person. */
(function () {
  const CB = { open: false, msgs: [], typing: false, seededFor: '', handoff: false, id: 0 };
  const esc2 = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  const P = function () { const p = A.persona(); return (p === 'solo') ? 'manager' : (p === 'staff') ? 'staff' : p; };
  const noun = function () { return P() === 'manager' ? 'property' : 'ranch'; };
  const go = function (label, route) { return '<button type="button" class="cb-link" data-act="cb-go" data-id="' + route + '">' + esc2(label) + ' ' + '›</button>'; };

  const CHIPS = {
    market: ['How do I find a lease?', 'What does it cost me?', 'How do day hunts work?', 'I manage a property'],
    manager: ['How do I create a listing?', 'Lease the whole property to one group', 'Where is my to-do list?', 'How do I add an employee?'],
    staff: ['How do I clock in?', 'Where are my tasks?', 'Message my manager'],
    member: ['How do I pay my dues?', 'How do I bring a guest?', 'Where do I log a harvest?', 'Message the manager'],
    agent: ['How do I send a lease?', 'When am I paid?', 'Why do leases stay on MyHuntingLand?']
  };
  const HELLO = {
    market: 'Hi, I am the MyHuntingLand assistant. We are an online marketplace for hunting leases and day hunts, with integrated hunter and lease management tools. Ask me about finding a lease, applying, day hunts, or listing your property.',
    manager: 'Hi, I am the MyHuntingLand assistant. I can help you list a property, manage hunters and employees, or find a setting.',
    staff: 'Hi, I am the MyHuntingLand assistant. I can help with your tasks, hours and messages.',
    member: 'Hi, I am the MyHuntingLand assistant. I can help with dues, guests, visits and your harvest log.',
    agent: 'Hi, I am the MyHuntingLand assistant. I can help you send leases to hunters, follow where each hunter is, and understand your commissions.'
  };

  /* intents: first match wins. Each answer is plain text plus optional shortcut buttons. */
  const INTENTS = [
    [/add.?ons?\b|extra (tags?|does?|bucks?)|exotic (rights|animal)|blackbuck|axis (buck|doe)|quail rights/i, function () { return P() === 'manager' ? { t: 'Add-ons are extras hunters buy on top of dues, such as an axis buck, a blackbuck, extra doe tags or quail rights. Under Add-ons you set the price list, see who bought what and what is still to be hunted. Hunters see a "From" price on your listing with the add-ons beside it, and every purchase lands in the hunter\'s portal.', go: [['Open Add-ons', 'manager-addons']] } : P() === 'member' ? { t: 'Your Add-ons page lists every animal and right you bought and how many are left. Buy more there. When you take the animal, log it in your Harvest log and it comes off your count.', go: [['Open Add-ons', 'member-addons'], ['Harvest log', 'member-harvest']] } : { t: 'Some leases sell add-ons on top of the base price, such as exotic animals, extra deer tags and quail rights. The "From" price is the minimum you pay. Pick add-ons on the lease page and the box on the right shows your total.', go: [] }; }],
    [/(human|person|someone|agent|call|phone|support|contact|talk to)/i, function () { CB.handoff = true; return { t: 'Happy to get a person. Leave a short note below and the MyHuntingLand team will reply by email. For anything urgent at the property, call your property manager directly.', handoff: true }; }],
    [/(whole|entire|all of the) (ranch|property)|one group|new group|full.?ranch|lease the (whole|entire)/i, function () { return { t: 'Yes. In Listings, under "Who is this lease for?", choose Entire property to one group. You enter one total price for the whole group per year, and the group runs its own roster and guests. Individual memberships use open positions and a price per hunter instead.', go: [['Open Listings', 'manager-listings']] }; }],
    [/(create|make|write|post|publish|start).*(listing)|list (my|a|the) (ranch|property)|register/i, function () { return P() === 'manager' ? { t: 'Open Listings. Set how many hunters you want and confirm what is new, press Generate listing with AI, edit anything, then Approve and publish. Nothing goes live until you approve it. To add another property, use Add another property in the sidebar.', go: [['Open Listings', 'manager-listings']] } : { t: 'Choose List your land at the top and press Register your property. You create a manager account, start your plan, then register your property inside your account. After that we take you straight to AI Listing, where you say how many hunters you want, review the draft, and publish.', go: [['List your land', 'market-managers']] }; }],
    [/(document|paperwork|w-?4|i-?9|waiver|agreement|sign(ed|ing)?\b|handbook|direct deposit)/i, function () {
      const p = P();
      if (A.persona() === 'solo') return { t: 'Your lease paperwork is under Documents in your own-lease workspace.', go: [['Open Documents', 'solo-docs']] };
      if (p === 'staff') return { t: 'Your paperwork is under Documents: tax form, direct deposit, handbook and safety sign-off. Anything marked Needs you has a button on its row.', go: [['Open Documents', 'staff-docs']] };
      if (p === 'member') return { t: 'Your membership agreement and the property rules are under Documents. A signed copy is saved there for you and your manager.', go: [['Open Documents', 'member-documents']] };
      if (p === 'manager') return { t: 'Property documents and hunter agreements live under Documents in the Hunters section. Your crew\'s tax forms and acknowledgments are under Employee paperwork in the Employees section.', go: [['Property documents', 'manager-documents'], ['Employee paperwork', 'manager-empdocs']] };
      return null;
    }],
    [/(commission|send a lease|when am i paid|stay on myhuntingland|become an agent|agent portal)/i, function () { return { t: 'Agents send open leases to hunters from Properties. MyHuntingLand emails the invite with your name on it. You earn ' + (PRICING.placementPct * PRICING.agentSharePct / 100) + '% of first-season dues and ' + (PRICING.placementRenewalPct * PRICING.agentSharePct / 100) + '% of each renewal, paid ' + PRICING.agentHoldDays + ' days after the dues are collected. Contact details stay private so leases and payments stay on MyHuntingLand.' }; }],
    [/(to.?do|todo|needs attention|attention|what needs)/i, function () { return { t: 'The To-do list shows what to add or fix, sorted by property, with High, Medium and Low priority. You can add your own items too.', go: [['Open To-do list', 'manager-todo']] }; }],
    [/(employee|staff|crew|worker|hire|invite)/i, function () { return { t: 'Open the Employees section. Invite people by text or email, assign tasks and work orders, message them and approve their hours. They get a simple portal on their phone.', go: [['Open Employees', 'manager-team']] }; }],
    [/(hunter|member|roster|applic)/i, function () { return P() === 'manager' ? { t: 'The Hunters section has your applications, hunters, roster, payments and messages. Approving an application sends the agreement automatically.', go: [['Applications', 'manager-applications'], ['Hunters', 'manager-members']] } : null; }],
    [/(pay|dues|invoice|card|refund|receipt|billing)/i, function () { return P() === 'member' ? { t: 'Your dues and receipts are on your Home page. Payments go through a payment processor, and a card hold is released when the property confirms your spot.', go: [['Open Home', 'member-home']] } : P() === 'manager' ? { t: 'Hunters and their dues are under Hunters, on the Payments tab. Your own MyHuntingLand billing is in Billing.', go: [['Hunters', 'manager-members'], ['Billing', 'manager-billing']] } : { t: 'Browsing summaries is free and you can open 3 full listings free. After that a hunter plan unlocks every listing and includes 5 contacts a month, and extra contacts are $5 credits. If you are approved you pay the lease dues to the property. Card numbers never sit on the property\'s computer.' }; }],
    [/(price|pricing|how much|cost|fee|subscription|trial)/i, function () { return P() === 'manager' ? { t: 'To list your land you create a manager account and start your plan, about $25 a month per property, which includes your listing and the AI listing writer. MyHuntingLand also takes 10% of first-season dues and 5% of each renewal, only for hunters found through the marketplace. Day hunt only? A host account has no monthly fee and MyHuntingLand takes 10% of each hunt. Hunters pay for their own subscription plan. You see the price before you pay.', go: [['Open Billing', 'manager-billing']] } : { t: 'Browsing summaries is free and you can open 3 full listings free. After that a hunter plan unlocks every listing and includes 5 contacts a month, and extra contacts are $5 credits. If you are approved you also pay the lease dues to the property. Each listing shows its price per year, per season or per day. Hosts and managers pay MyHuntingLand, never the guest, on top of the hunt price.' }; }],
    [/(host|list|sell|offer).*(day hunt|day-hunt|hunts)|day hunt host/i, function () { return { t: 'List your day hunts from a day hunt Host account: no monthly fee, 10% of each hunt from your payout. You sign a short agreement, connect payouts, register your property and first hunt, review the AI-written listing and publish. If you also lease to hunters, use the Lease manager account instead.', go: [['List your day hunts', 'market-dayhosts']] }; }],
    [/(agreement|circumvent|go around|off the platform|outside the platform|protected|3.?year|three.?year|non.?circ|nca)/i, function () { return { t: 'Hosts and managers sign a short Platform Agreement. Guests and hunters you meet through MyHuntingLand are protected for 3 years: bookings and renewals stay on the platform, and repeat guests cost you less here. People you already have, or invite with your own link, are never covered. Phone numbers and emails stay hidden until a booking is confirmed. The wording is a draft that needs an attorney.' }; }],
    [/(day hunt|day-hunt|daily|single day|one day|guided)/i, function () { return { t: 'Day hunts are single-day hunts booked from a property calendar. You pick an open date and party size, the property confirms, and nothing is charged until it does. They are listed separately from annual and seasonal leases.', go: [['Browse day hunts', 'market-dayhunts']] }; }],
    [/(map|region|county|counties|zoom|search|find|browse)/i, function () { return { t: 'Click a region on the Texas map to zoom in, then click a county or drag across several. Results update right away. You can also filter by game, price, lease length and group size.', go: [['Search leases', 'market-search']] }; }],
    [/(guest|bring|friend|family|kid)/i, function () { return { t: 'Each property sets who hunters may bring: no guests, family only, or other guests. The listing and your hunter portal show the rule. Request a guest pass from the portal if guests are allowed.' }; }],
    [/(harvest|log|photo|deer|buck|hog)/i, function () { return P() === 'member' ? { t: 'Open Harvest log, tap Log a harvest, add species, date and an optional photo.', go: [['Harvest log', 'member-harvest']] } : P() === 'manager' ? { t: 'Harvests hunters log appear under Harvest and in your activity feed.', go: [['Harvest', 'manager-harvest']] } : null; }],
    [/(visit|check.?in|arrive|schedule|calendar)/i, function () { return P() === 'member' ? { t: 'Plan or check in to a visit from Visits. The manager sees who is on the property.', go: [['Visits', 'member-visits']] } : null; }],
    [/(message|chat|ask the manager)/i, function () { return P() === 'member' ? { t: 'Open Messages to write to your manager.', go: [['Messages', 'member-messages']] } : P() === 'manager' ? { t: 'Messages are in the Hunters section for hunters and the Employees section for your crew.', go: [['Messages', 'manager-messages']] } : { t: 'On any listing, press Message the manager. They reply by email and text.' }; }],
    [/(secure|safe|privacy|data|location|gate)/i, function () { return { t: 'Exact locations and gate information are shared only after the manager approves you. Card numbers are handled by the payment processor. See the Privacy page for details.', go: [['Privacy', 'market-privacy']] }; }],
    [/^(hi|hello|hey|thanks|thank you|ok|okay)\b/i, function () { return { t: /thank/i.test(arguments[0] || '') ? 'You are welcome.' : 'Hi. What can I help with?' }; }]
  ];
  function faq(q) {
    if (typeof HELP_FAQ === 'undefined') return null;
    const words = q.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 3; });
    if (!words.length) return null;
    let best = null, bs = 0;
    HELP_FAQ.forEach(function (g) { g[1].forEach(function (f) { const h = (f[0] + ' ' + f[1]).toLowerCase(); let sc = 0; words.forEach(function (w) { if (h.indexOf(w) >= 0) sc += f[0].toLowerCase().indexOf(w) >= 0 ? 2 : 1; }); if (sc > bs) { bs = sc; best = f; } }); });
    return bs >= 3 ? { t: best[1], go: [['More in Help center', 'market-help']] } : null;
  }
  function answer(q) {
    for (let i = 0; i < INTENTS.length; i++) { if (INTENTS[i][0].test(q)) { const r = INTENTS[i][1](q); if (r) return r; } }
    return faq(q) || { t: 'I am not sure about that one. Try the Help center, or leave a note for the team.', go: [['Help center', 'market-help']], offer: true };
  }
  function fix(h) { if (P() === 'manager') { const d = document.createElement('div'); d.innerHTML = h; if (typeof propertyize === 'function') propertyize(d); return d.innerHTML; } return h; }
  function say(from, html) { CB.msgs.push({ id: ++CB.id, from: from, html: html }); }
  function reply(q) {
    const a = answer(q); CB.typing = true; paint();
    setTimeout(function () {
      CB.typing = false;
      say('bot', '<p>' + esc2(a.t) + '</p>' + (a.go ? '<div class="cb-links">' + a.go.map(function (g) { return go(g[0], g[1]); }).join('') + '</div>' : '') +
        (a.offer ? '<div class="cb-links"><button type="button" class="cb-link" data-act="cb-human">Leave a note for the team ›</button></div>' : '') +
        (a.handoff ? '<div class="cb-ho"><label class="sr" for="cb-note">Your note</label><textarea id="cb-note" rows="3" placeholder="What do you need help with?"></textarea><input id="cb-mail" type="email" placeholder="Your email" autocomplete="email"><button type="button" class="btn btn-primary btn-sm" data-act="cb-send-note">Send to the team</button></div>' : ''));
      paint();
    }, 450);
  }
  function seed() {
    const p = P(); if (CB.seededFor === p) return; CB.seededFor = p; CB.msgs = []; say('bot', '<p>' + esc2(HELLO[p]) + '</p>');
  }
  function root() {
    let r = document.getElementById('chatbot');
    if (!r) {
      r = document.createElement('div'); r.id = 'chatbot'; document.body.appendChild(r);
      r.addEventListener('keydown', function (e) { if (e.key === 'Escape' && CB.open) { CB.open = false; paint(); const b = document.getElementById('cb-launch'); if (b) b.focus(); } });
      r.addEventListener('submit', function (e) { e.preventDefault(); const i = document.getElementById('cb-in'), q = i.value.trim(); if (!q) return; i.value = ''; ask(q); });
    }
    return r;
  }
  function ask(q) { say('me', '<p>' + esc2(q) + '</p>'); reply(q); }
  function paint() {
    seed(); const r = root(), keep = document.getElementById('cb-in'), val = keep ? keep.value : '', hadFocus = keep && document.activeElement === keep;
    const note = document.getElementById('cb-note'), nv = note ? note.value : '', mv = (document.getElementById('cb-mail') || {}).value || '';
    const chips = CB.msgs.length <= 2 ? '<div class="cb-chips">' + CHIPS[P()].map(function (c) { return '<button type="button" class="cb-chip" data-act="cb-ask" data-q="' + esc2(c) + '">' + esc2(fix(c)) + '</button>'; }).join('') + '</div>' : '';
    r.innerHTML = '<button type="button" id="cb-launch" class="cb-launch" data-act="cb-toggle" aria-expanded="' + CB.open + '" aria-controls="cb-panel" aria-label="' + (CB.open ? 'Close assistant' : 'Open assistant') + '">' + (CB.open ? '<span aria-hidden="true">×</span>' : '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg><span class="cb-lt">Ask us</span>') + '</button>' +
      (CB.open ? '<section id="cb-panel" class="cb-panel" role="dialog" aria-label="MyHuntingLand assistant"><header class="cb-head"><div><strong>MyHuntingLand assistant</strong><div class="cb-sub">AI answers · a person can step in</div></div><button type="button" class="cb-x" data-act="cb-toggle" aria-label="Close assistant">×</button></header>' +
        '<div class="cb-log" id="cb-log" role="log" aria-live="polite">' + CB.msgs.map(function (m) { return '<div class="cb-m cb-' + m.from + '">' + fix(m.html) + '</div>'; }).join('') + (CB.typing ? '<div class="cb-m cb-bot cb-typing" aria-label="Assistant is typing"><i></i><i></i><i></i></div>' : '') + '</div>' + chips +
        '<form class="cb-form" id="cb-form"><label class="sr" for="cb-in">Type your question</label><input id="cb-in" type="text" autocomplete="off" placeholder="Type your question" maxlength="300"><button type="submit" class="btn btn-primary btn-sm" aria-label="Send">Send</button></form>' +
        '<div class="cb-foot">AI can make mistakes. <button type="button" class="cb-link" data-act="cb-human">Talk to a person</button></div></section>' : '');
    const i = document.getElementById('cb-in'); if (i) { i.value = val; if (hadFocus) i.focus(); }
    const n2 = document.getElementById('cb-note'); if (n2) n2.value = nv; const m2 = document.getElementById('cb-mail'); if (m2) m2.value = mv;
    const lg = document.getElementById('cb-log'); if (lg) lg.scrollTop = lg.scrollHeight;
  }
  A.chatSay = function (t) { seed(); say('bot', '<p>' + esc2(t) + '</p>'); CB.open = true; paint(); };
  A.ACT['cb-toggle'] = function () { CB.open = !CB.open; paint(); if (CB.open) { const i = document.getElementById('cb-in'); if (i) i.focus(); } };
  A.ACT['cb-ask'] = function (t) { ask(t.dataset.q); };
  A.ACT['cb-go'] = function (t) { A.go(t.dataset.id); };
  A.ACT['cb-human'] = function () { say('me', '<p>Talk to a person</p>'); reply('human'); };
  A.ACT['cb-send-note'] = function () {
    const n = (document.getElementById('cb-note') || {}).value || '', m = (document.getElementById('cb-mail') || {}).value || '';
    if (!n.trim()) { A.toast('Add a short note first.'); return; }
    if (m && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) { A.toast('Check the email address.'); return; }
    CB.msgs = CB.msgs.filter(function (x) { return x.html.indexOf('cb-ho') < 0; });
    say('bot', '<p>Sent. The team will reply' + (m ? ' to ' + esc2(m) : ' here in the app') + ' within one business day.</p>'); paint();
  };
  /* repaint on persona change and keep the widget out of the way of toasts */
  const _r = A.render;
  A.render = function () { const o = _r.apply(this, arguments); paint(); return o; };
  window.addEventListener('DOMContentLoaded', paint);
  if (document.readyState !== 'loading') setTimeout(paint, 0);
})();
