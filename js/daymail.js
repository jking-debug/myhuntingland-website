/* Day hunts, part 3: confirmation email with code and calendar invite, the guest's booking page (opened from the email link), and e-signing paperwork. */

const DOC_DEFS = {
  waiver: { title: 'Hunting liability waiver and release', body: [
    'I understand that hunting involves risks, including injury from firearms, vehicles, weather, terrain and wildlife. I choose to take part and accept those risks.',
    'I will follow Texas Parks and Wildlife rules and all instructions from the guide and the property. I hold a valid hunting license and, if required, proof of hunter education.',
    'I release the landowner, the guide and MyHuntingLand from claims arising from my hunt, except for gross negligence or intentional harm.',
    'I confirm that I am 18 or older, or that a parent or guardian is signing and will be present for any youth hunter.'] },
  rules: { title: 'Property rules and safety acknowledgment', body: [
    'Treat every firearm as loaded. Keep muzzles pointed in a safe direction and fingers off triggers until ready to shoot.',
    'Stay on marked roads and in assigned stands or blinds. Close every gate behind you. Do not cross fence lines.',
    'No alcohol while hunting. No shooting from or across roads, and no shots toward buildings, livestock or other hunters.',
    'Field dress only where the guide directs. Pack out your trash. Report any injury or damage to the guide right away.'] }
};
function bookingListing(b) { return findListing(b.offer) || (A.S.dayOffers || []).filter(function (o) { return o.id === b.offer; })[0] || (A.S.listings || []).filter(function (o) { return o.id === b.offer; })[0]; }
function paperLeft(b) { return (b.docs || []).length ? b.sigs.filter(function (x) { return !x; }).length : 0; }
function paperDone(b) { return b.sigs.filter(Boolean).length; }
function paperBadge(b) {
  if (!(b.docs || []).length) return '<span class="badge b-mute">None needed</span>';
  return paperLeft(b) === 0 ? '<span class="badge b-ok">' + ic('check', 13) + ' All signed</span>' : '<span class="badge b-warn">Signed ' + paperDone(b) + ' of ' + b.n + '</span>';
}
/* ---------- the hunt contract: issued to the hunter's portal once the hunt is confirmed and paid for ---------- */
function contractOn(b) { return !!b.contract; }
function contractLeft(b) { return b.contract && !b.contract.signed ? 1 : 0; }
function issueContract(b) {
  const g = ensureDay(bookingListing(b));
  if (!b.contract && g.pay.mode !== 'request' && b.status === 'confirmed') b.contract = { sent: TODAY_S, signed: null };
}
function contractBadge(b) {
  if (b.status === 'declined') return '<span class="badge b-mute">None</span>';
  if (b.contract) return b.contract.signed ? '<span class="badge b-ok">' + ic('check', 13) + ' Signed</span>' : '<span class="badge b-warn">Sent, not signed</span>';
  return ensureDay(bookingListing(b)).pay.mode === 'request' ? '<span class="badge b-mute">None</span>' : '<span class="badge b-mute">Sent on confirm</span>';
}
function contractBody(b) {
  const l = bookingListing(b), g = ensureDay(l), pay = g.pay, G = g.guide, C = TOWNS[l.town].county;
  const dep = pay.mode === 'full' || b.full || b.balance === 0;
  return [
    'This hunt agreement is between ' + b.name + ' (the Hunter, signing for the party of ' + b.n + ') and ' + G.name + ' (the ' + (l.guided ? 'Guide' : 'Host') + '). The hunt is booked through MyHuntingLand under confirmation code ' + b.ref + '.',
    'The hunt: ' + l.huntType + ' at ' + l.name + ', ' + l.town + ', ' + C + ' County, Texas. ' + spanLong(l, b.date) + ' (' + lengthLabel(l) + '). ' + b.n + ' hunter' + (b.n > 1 ? 's' : '') + '. ' + (l.guided ? 'Guided.' : 'Self-guided.') + (lodgingLabel(l) ? ' ' + lodgingLabel(l) + '.' : '') + ' Included: ' + ((l.includes || []).join(', ') || 'see the listing') + '. Meeting time and place: ' + g.times,
    'Price and payment: the hunt total is ' + money(b.total) + '. ' + (dep ? 'It was paid in full when booked.' : 'A ' + pay.pct + '% deposit of ' + money(b.paid) + ' was paid when booked. The balance of ' + money(b.balance) + ' is due ' + balanceWhen(l) + '.'),
    'Deposit and cancellation: the ' + (dep ? 'deposit portion' : 'deposit') + ' is not refundable. The Hunter cannot cancel within ' + pay.cancelDays + ' days of the hunt, and the full price is owed after that point. If the ' + (l.guided ? 'Guide' : 'Host') + ' cancels or declines, the Hunter receives a full refund of everything paid.',
    'Laws and safety: every hunter will hold a valid Texas hunting license and any required hunter education proof, will follow Texas Parks and Wildlife rules and the ' + (l.guided ? 'Guide' : 'Host') + '’s instructions, and will sign the liability waiver and property rules before the hunt.',
    'The exact location, gate code and directions are sent after this agreement is signed and the hunt is confirmed. Texas law governs this agreement. By typing a name below, the Hunter signs electronically and agrees to these terms for the whole party.'
  ];
}
function portalUrl(b) { return 'myhuntingland.example/trip/' + b.ref; }
function partyOf(b, i) { return (b.party && b.party[i]) || (i === 0 ? { name: b.name, email: b.email, phone: b.phone } : {}); }
function sendEmail(b, kind, slot) {
  A.S.outbox = A.S.outbox || [];
  A.S.outbox.unshift({ id: 'em' + Date.now() + A.S.outbox.length, bid: b.id, kind: kind, slot: slot, to: slot ? partyOf(b, slot).email : b.email });
  if (kind !== 'invite') b.emailKind = kind;
}
/* Each added hunter gets their own email to create an account and sign. Sent once the hunt is confirmed. */
function sendInvites(b) {
  if (b.status !== 'confirmed') return 0;
  b.invited = b.invited || {}; let k = 0;
  (b.party || []).forEach(function (m, i) { if (i > 0 && m && m.email && !b.invited[i] && !b.sigs[i]) { b.invited[i] = TODAY_S; sendEmail(b, 'invite', i); k++; } });
  return k;
}
function guestAcct(email) { return (A.S.accts || {})[String(email || '').toLowerCase()]; }
function icsHref(b) {
  const l = bookingListing(b), g = ensureDay(l), ds = b.date.replace(/-/g, ''), de = addDays(b.date, 1).replace(/-/g, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MyHuntingLand//Day hunt//EN', 'METHOD:REQUEST', 'BEGIN:VEVENT', 'UID:' + b.ref + '@myhuntingland.example', 'DTSTAMP:20261125T000000Z',
    'DTSTART;VALUE=DATE:' + ds, 'DTEND;VALUE=DATE:' + de, 'SUMMARY:Day hunt at ' + l.name, 'LOCATION:' + esc(l.town) + ' TX (gate code and directions in your booking page)',
    'DESCRIPTION:Confirmation ' + b.ref + '. ' + b.n + ' hunter(s). Guide ' + g.guide.name + ' ' + g.guide.phone + '. ' + g.times.replace(/,/g, ';') + ' Manage your booking: ' + portalUrl(b),
    'ORGANIZER;CN=' + g.guide.name + ':mailto:' + g.guide.email, 'ATTENDEE;CN=' + b.name + ';RSVP=FALSE:mailto:' + b.email, 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Day hunt tomorrow at ' + l.name, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
}
function emailSubject(b, kind, slot) {
  const l = bookingListing(b);
  return kind === 'invite' ? esc(b.name.split(' ')[0]) + ' added you to a hunt at ' + l.name + ' · Create your account and sign'
    : kind === 'confirmed' ? 'Confirmed: day hunt at ' + l.name + ', ' + fmtD(b.date) + ' · Code ' + b.ref
    : kind === 'received' ? 'Request received: ' + l.name + ', ' + fmtD(b.date) + ' · Code ' + b.ref
    : kind === 'reminder' ? 'Reminder: sign your ' + (contractLeft(b) ? 'hunt contract' + (paperLeft(b) ? ' and paperwork' : '') : 'paperwork') + ' for ' + fmtD(b.date) + ' · Code ' + b.ref
    : 'Update on your day hunt request at ' + l.name;
}
function emailHtml(b, kind, slot) {
  const l = bookingListing(b), g = ensureDay(l), G = g.guide, pay = g.pay, need = (b.docs || []).length > 0, online = pay.mode !== 'request', first = b.name.split(' ')[0];
  const rows = function (a) { return '<table class="eml-t">' + a.map(function (r) { return '<tr><td class="ek">' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</table>'; };
  const sign = need ? '<div class="eml-sign"><strong>' + (kind === 'received' ? 'Save time: sign your paperwork now' : 'One more step: sign your paperwork') + '</strong><p>' + (b.docs.length === 2 ? 'A liability waiver and the property rules' : DOC_DEFS[b.docs[0]].title) + '. It takes about two minutes. ' + (b.n > 1 ? 'Each of the other ' + (b.n - 1) + ' hunter' + (b.n > 2 ? 's' : '') + ' signs from their own account. ' + ((b.party || []).some(function (m, i) { return i > 0 && m && m.email; }) ? 'We emailed each hunter you added. ' : 'Add their contact info in your portal and we will email them an invite. ') : '') + 'Required before you hunt.</p>' +
    '<button type="button" class="eml-btn" data-act="email-sign" data-id="' + b.id + '">' + ic('pen', 16) + ' Sign your paperwork</button><div class="eml-url">' + portalUrl(b) + '?sign=1</div></div>' : '<div class="eml-sign ok"><strong>No paperwork needed</strong><p>This guide does not require any signed forms for this hunt.</p></div>';
  const cblock = b.contract && !b.contract.signed ? '<div class="eml-sign eml-contract"><strong>Your hunt contract is ready to sign</strong><p>The contract for your ' + fmtD(b.date) + ' hunt is waiting in your booking portal. Open the portal with the button below, review it and sign it online. It takes about two minutes and is required to keep your date.</p>' +
    '<button type="button" class="eml-btn" data-act="email-contract" data-id="' + b.id + '">' + ic('pen', 16) + ' Go to my portal and sign the contract</button><div class="eml-url">' + portalUrl(b) + '?contract=1</div></div>' : b.contract ? '<div class="eml-sign ok"><strong>Hunt contract signed</strong><p>A signed copy is saved in your booking portal.</p></div>' : '';
  const details = [['Hunt', esc(l.name) + '<br><span class="muted">' + esc(l.huntType) + '</span>'], [huntDays(l) > 1 ? 'Dates' : 'Date', spanLong(l, b.date)], ['Hunters', b.n],
    ['Meet', esc(g.times)], [l.guided ? 'Guide' : 'Host', esc(G.name) + ', ' + esc(G.role.toLowerCase())], ['Contact', esc(G.phone) + ' · ' + esc(G.email)], ['Where', esc(l.town) + ', ' + esc(TOWNS[l.town].county) + ' County. Gate code and directions are in your booking page.'], ['Included', esc((l.includes || []).join(', '))]];
  const money2 = online ? [['Paid', b.payState === 'held' ? money(b.paid) + ' (card on hold until confirmed)' : money(b.paid) + (b.brand ? ' (' + b.brand + ' ••' + b.last4 + ')' : '')], ['Balance', b.balance > 0 ? money(b.balance) + ', ' + balanceWhen(l) : 'None, paid in full'], ['Refunds', esc(refundText(l, b.date))]] : [['Payment', 'Pay ' + esc(G.name.split(' ')[0]) + ' directly: ' + money(b.total)]];
  const frame = function (title, intro, body) {
    return '<div class="eml-body"><div class="eml-brand">' + ic('map', 18) + ' MyHuntingLand</div><h2>' + title + '</h2><p>' + intro + '</p>' + body + '<div class="eml-foot">Questions? Reply to this email or call ' + esc(G.name.split(' ')[0]) + ' at ' + esc(G.phone) + '.<br>Prototype email. Nothing was actually sent.</div></div>';
  };
  const code = '<div class="eml-code"><span>Confirmation code</span><strong>' + b.ref + '</strong></div>';
  if (kind === 'invite') {
    const m = partyOf(b, slot), docs = b.docs.length === 2 ? 'a liability waiver and the property rules' : DOC_DEFS[b.docs[0]].title;
    return frame('You are invited to a hunt', 'Hi ' + esc((m.name || 'there').split(' ')[0]) + ', ' + esc(b.name) + ' added you to a hunt at ' + esc(l.name) + ' on ' + fmtLong(b.date) + '.',
      rows([['Hunt', esc(l.name) + '<br><span class="muted">' + esc(l.huntType) + '</span>'], [huntDays(l) > 1 ? 'Dates' : 'Date', spanLong(l, b.date)], ['Meet', esc(g.times)], [l.guided ? 'Guide' : 'Host', esc(G.name)]]) +
      '<div class="eml-sign"><strong>Create your free account to sign</strong><p>Every hunter signs ' + docs + ' before the hunt. You need a MyHuntingLand account to sign, so the button below takes you to create one. It takes about two minutes.</p>' +
      '<button type="button" class="eml-btn" data-act="email-invite" data-id="' + b.id + '" data-slot="' + slot + '">' + ic('pen', 16) + ' Create my account and sign</button><div class="eml-url">' + portalUrl(b) + '/hunter/' + slot + '</div></div>');
  }
  if (kind === 'declined') return frame('Your request was declined', 'Hi ' + esc(first) + ', ' + esc(G.name) + ' is not able to host you on ' + fmtLong(b.date) + '.', '<p>' + (b.paid ? '<strong>' + money(b.paid) + ' has been refunded in full</strong> to your card' + (b.last4 ? ' ending ' + b.last4 : '') + '. It can take 5 to 10 business days to show up.' : 'You were not charged.') + '</p><button type="button" class="eml-btn" data-act="go" data-id="market-dayhunts">Find another day hunt</button>');
  if (kind === 'reminder') return frame(contractLeft(b) ? (paperLeft(b) ? 'Please sign your contract and paperwork' : 'Please sign your hunt contract') : 'Please sign your paperwork', 'Hi ' + esc(first) + ', your hunt on ' + fmtLong(b.date) + ' is coming up' + (contractLeft(b) ? ', and your hunt contract is still waiting for your signature' : '') + (paperLeft(b) ? (contractLeft(b) ? '. Also, ' : ', and ') + paperLeft(b) + ' of ' + b.n + ' hunters still need to sign their paperwork' : '') + '.', code + cblock + (need || !cblock ? sign : ''));
  if (kind === 'received') return frame('Request received', 'Hi ' + esc(first) + ', we sent your request to ' + esc(G.name) + '. ' + (online ? 'Your card is on hold for ' + money(b.paid) + ' and is only charged when ' + esc(G.name.split(' ')[0]) + ' confirms. If the request is declined, the hold is released.' : 'You will hear back by email.'), code + rows(details.slice(0, 4)) + (online ? '<div class="eml-sign ok"><strong>Your hunt contract comes next</strong><p>Once ' + esc(G.name.split(' ')[0]) + ' confirms, we put your hunt contract in your booking portal and email you a button to sign it.</p></div>' : '') + sign);
  return frame('You are booked', 'Hi ' + esc(first) + ', ' + esc(G.name) + ' confirmed your day hunt. Keep this email: your code is how the property finds you at the gate.',
    code + rows(details) + '<h3>Payment</h3>' + rows(money2) +
    '<div class="eml-cal"><div>' + ic('calendar', 22) + '</div><div class="grow"><strong>Calendar invite attached</strong><div class="small muted">With a one-day-before reminder.</div></div><a class="eml-btn alt" download="day-hunt-' + b.ref + '.ics" href="' + icsHref(b) + '">Add to calendar</a></div>' + cblock + (need || !cblock ? sign : '') +
    '<h3>What to bring</h3><ul class="dg-list">' + g.bring.map(function (x) { return '<li>' + ic('check', 14) + ' ' + esc(x) + '</li>'; }).join('') + '</ul>');
}
A.modals.emailview = function (d) {
  const r = A.S.gb[d.id], b = r.b, kind = d.kind || b.emailKind || 'confirmed', G = ensureDay(bookingListing(b)).guide, rc = kind === 'invite' ? partyOf(b, d.slot) : { name: b.name, email: b.email };
  return { wide: true, html: '<div class="eml"><div class="eml-head"><div><span class="k">From</span> MyHuntingLand bookings &lt;bookings@myhuntingland.example&gt;</div><div><span class="k">To</span> ' + esc(rc.name) + ' &lt;' + esc(rc.email) + '&gt;</div>' +
    '<div><span class="k">Subject</span> <strong>' + (kind === 'invite' ? emailSubject(b, kind, d.slot) : esc(emailSubject(b, kind))) + '</strong></div><div><span class="k">Date</span> Nov 25, 2026</div>' +
    ((kind === 'confirmed') ? '<div class="eml-att"><span class="k">Attached</span> <a download="day-hunt-' + b.ref + '.ics" href="' + icsHref(b) + '">' + ic('calendar', 14) + ' day-hunt-' + b.ref + '.ics</a> <span class="muted small">(calendar invite)</span></div>' : '') + '</div>' + emailHtml(b, kind, d.slot) + '</div>' +
    '<div class="row mt16"><button type="button" class="btn" data-act="close-modal">Close</button>' + (kind === 'invite' ? '' : '<button type="button" class="btn btn-ghost" data-act="email-portal" data-id="' + b.id + '">Open my booking page</button>') + '</div>' };
};
A.ACT['email-open'] = function (t) { A.openModal('emailview', { id: t.dataset.id }); };
A.ACT['dh-email'] = function (t) { A.openModal('emailview', { id: t.dataset.id }); };
A.ACT['email-portal'] = function (t) { A.go('market-booking-' + t.dataset.id); };
/* The link in the email: opens the booking page and puts the signing screen up right away. */
A.ACT['email-sign'] = function (t) { const id = t.dataset.id; A.S.openSign = id; A.go('market-booking-' + id); };
A.ACT['email-invite'] = function (t) { A.go('market-invite-' + t.dataset.id + '-' + t.dataset.slot); };
A.ACT['email-contract'] = function (t) { const id = t.dataset.id; A.S.openContract = id; A.go('market-booking-' + id); };
A.ACT['dh-remind'] = function (t) {
  const b = A.S.gb[t.dataset.id].b; sendEmail(b, 'reminder'); A.toast('Reminder emailed to ' + b.email + '. ' + (contractLeft(b) ? 'The hunt contract is not signed yet' + (paperLeft(b) ? ', and ' : '.') : '') + (paperLeft(b) ? paperLeft(b) + ' of ' + b.n + ' hunters still need to sign.' : ''));
};
A.ACT['bk-resend'] = function (t) {
  const b = A.S.gb[t.dataset.id].b, k = b.status === 'declined' ? 'declined' : b.status === 'confirmed' ? 'confirmed' : 'received';
  sendEmail(b, k); A.toast('Confirmation email sent again to ' + b.email + '.'); A.openModal('emailview', { id: b.id, kind: k });
};

/* ---------- the guest's booking page ---------- */
function viewBooking(id) {
  const r = (A.S.gb || {})[id];
  if (!r) return '<div class="wrap"><div class="empty"><h3>We can’t find that booking</h3><p>Open the link from your confirmation email again, or contact the guide.</p><button type="button" class="btn btn-primary" data-act="go" data-id="market-dayhunts">Find a day hunt</button></div></div>';
  const b = r.b, l = bookingListing(b), g = ensureDay(l), G = g.guide, pay = g.pay, online = pay.mode !== 'request', left = paperLeft(b), need = (b.docs || []).length > 0, conf = b.status === 'confirmed', dec = b.status === 'declined';
  const ctl = contractLeft(b);
  if (A.S.openContract === id) { A.S.openContract = null; if (ctl && !dec) A.afterRender = function () { A.openModal('contractsign', { id: id }); }; }
  if (A.S.openSign === id) { A.S.openSign = null; if (left && !dec) A.afterRender = function () { A.openModal('docsign', { id: id }); }; }
  const row = function (k, v) { return '<div class="bk-row"><span class="k">' + k + '</span><span>' + v + '</span></div>'; };
  const stat = conf ? '<span class="badge b-ok">' + ic('check', 13) + ' Confirmed</span>' : dec ? '<span class="badge b-bad">Declined</span>' : '<span class="badge b-warn">Waiting for ' + esc(G.name.split(' ')[0]) + ' to confirm</span>';
  const slots = b.sigs.map(function (s, i) {
    const m = partyOf(b, i), nm = s ? s.name : (m.name || 'Hunter ' + (i + 1) + (i === 0 ? ' (you)' : ''));
    let sub, act = '';
    if (s) sub = 'Signed ' + fmtLong(s.at);
    else if (i === 0) { sub = 'Needs to sign'; act = dec ? '' : '<button type="button" class="btn btn-sm btn-primary" data-act="bk-sign" data-id="' + b.id + '">Sign</button>'; }
    else if (m.email) { sub = (b.invited && b.invited[i] ? 'Invite emailed to ' + esc(m.email) + ' on ' + fmtD(b.invited[i]) : esc(m.email) + ' · invite goes out when the hunt is confirmed') + '. They create an account to sign.'; act = dec ? '' : '<button type="button" class="btn btn-sm" data-act="pa-resend" data-id="' + b.id + '" data-slot="' + i + '">' + (b.invited && b.invited[i] ? 'Resend invite' : 'Edit') + '</button>'; }
    else { sub = 'No contact info yet. Add it so we can email them an invite.'; act = dec ? '' : '<button type="button" class="btn btn-sm btn-primary" data-act="pa-add" data-id="' + b.id + '" data-slot="' + i + '">Add contact info</button>'; }
    return '<div class="bk-slot' + (s ? ' ok' : '') + '"><span class="avatar" aria-hidden="true">' + (s ? ic('check', 16) : (i + 1)) + '</span><div class="grow"><strong>' + esc(nm) + '</strong><div class="small muted">' + sub + '</div></div>' + act + '</div>';
  }).join('');
  return '<div class="wrap bk"><div class="bk-ribbon">' + ic('lock', 16) + ' You opened this from your confirmation email, so you are signed in to your MyHuntingLand account. Other hunters in your party sign from their own accounts.</div>' +
    '<div class="row between row-wrap mt16"><div><div class="small muted">Day hunt booking</div><h1 style="font-size:32px">' + esc(l.name) + '</h1><div class="muted">' + fmtLong(b.date) + ' · ' + b.n + ' hunter' + (b.n > 1 ? 's' : '') + ' ' + stat + '</div></div><div class="dg-code compact"><div class="small muted">Confirmation code</div><div class="code">' + b.ref + '</div></div></div>' +
    (ctl && !dec ? '<div class="note note-warn mt16" role="alert">' + ic('pen', 18) + '<span class="grow"><strong>Your hunt contract is ready to sign.</strong> It was sent to this portal when your hunt was confirmed, and we emailed you a button that brings you here.</span><button type="button" class="btn btn-primary btn-sm" data-act="ct-sign" data-id="' + b.id + '">Review and sign</button></div>' : '') +
    (need && !dec ? (left ? (!b.sigs[0] ? '<div class="note note-warn mt16" role="alert">' + ic('pen', 18) + '<span class="grow"><strong>Sign your paperwork before your hunt.</strong> ' + left + ' of ' + b.n + ' hunter' + (b.n > 1 ? 's still need' : ' still needs') + ' to sign.</span><button type="button" class="btn btn-primary btn-sm" data-act="bk-sign" data-id="' + b.id + '">Sign now</button></div>' : '<div class="note note-blue mt16">' + ic('info', 18) + '<span><strong>You are signed.</strong> ' + left + ' other hunter' + (left > 1 ? 's still need' : ' still needs') + ' to sign from their own account.</span></div>') : '<div class="note note-green mt16">' + ic('check', 18) + '<span><strong>Paperwork complete.</strong> Every hunter has signed. See you on ' + fmtD(b.date) + '.</span></div>') : '') +
    (b.status === 'pending' ? '<div class="note note-blue mt16">' + ic('info', 18) + '<span>' + esc(G.name) + ' has your request' + (online ? ' and your card is on hold for ' + money(b.paid) : '') + '. You will get an email with your calendar invite as soon as it is confirmed.</span></div>' : '') +
    '<div class="grid2 mt16"><div class="card"><h3>Hunt details</h3>' +
    row('Hunt', esc(l.huntType)) + row(huntDays(l) > 1 ? 'Dates' : 'Date', spanLong(l, b.date)) + row('Meet', esc(g.times)) + row('Where', esc(l.town) + ', ' + esc(TOWNS[l.town].county) + ' County') + row('Gate and directions', conf ? 'Your guide sends the gate code and directions here before the hunt.' : 'Shared once your hunt is confirmed.') + row('Included', esc((l.includes || []).join(', '))) +
    '<div class="row row-wrap mt16">' + (conf ? '<a class="btn btn-primary btn-sm" download="day-hunt-' + b.ref + '.ics" href="' + icsHref(b) + '">' + ic('calendar', 14) + ' Add to my calendar</a>' : '') + '<button type="button" class="btn btn-sm" data-act="bk-resend" data-id="' + b.id + '">' + ic('mail', 14) + ' Email me this again</button></div></div>' +
    '<div class="card"><h3>Payment</h3>' + (online ? row('Hunt total', money(b.total)) + row(b.payState === 'held' ? 'Card on hold' : b.payState === 'refunded' ? 'Refunded' : 'Paid', '<strong>' + money(b.paid) + '</strong>' + (b.brand ? ' · ' + b.brand + ' ••' + b.last4 : '')) + row('Balance', dec ? 'None' : b.balance > 0 ? money(b.balance) + ', ' + balanceWhen(l) : 'None, paid in full') : row('Pay the guide directly', money(b.total))) +
    '<p class="small muted mt8 mb0"><span class="dg-ic">' + ic('shield', 14) + '</span> ' + esc(refundText(l, b.date)) + '</p></div></div>' +
    (online && !dec ? '<div class="card mt16"><div class="row between row-wrap"><h3>Hunt contract</h3>' + contractBadge(b) + '</div>' + (b.contract ? (b.contract.signed ? '<p class="small muted">Signed by ' + esc(b.contract.signed.name) + ' on ' + fmtLong(b.contract.signed.at) + '. A signed copy was emailed to you and stays here.</p><button type="button" class="btn btn-sm" data-act="ct-view" data-id="' + b.id + '">' + ic('info', 14) + ' View signed contract</button>' : '<p class="small muted">Sent to this portal on ' + fmtLong(b.contract.sent) + ' and by email. It covers the hunt, the price, your deposit and the cancellation terms. Sign once for your whole party.</p><button type="button" class="btn btn-sm btn-primary" data-act="ct-sign" data-id="' + b.id + '">' + ic('pen', 14) + ' Review and sign the contract</button>') : '<p class="small muted mb0">Your contract is sent here, with an email button to sign it, as soon as ' + esc(G.name.split(' ')[0]) + ' confirms your request.</p>') + '</div>' : '') +
    '<div class="card mt16"><div class="row between row-wrap"><h3>Paperwork</h3>' + paperBadge(b) + '</div>' + (need ? '<p class="small muted">' + b.docs.map(function (k) { return esc(DOC_DEFS[k].title); }).join(' and ') + '. Each hunter signs their own copy from their own free account, so add the other hunters’ contact info and we email them an invite.</p><div class="bk-slots">' + slots + '</div>' : '<p class="muted mb0">No paperwork is needed for this hunt.</p>') + '</div>' +
    '<div class="grid2 mt16"><div class="card"><h3>' + (l.guided ? 'Your guide' : 'Your host') + '</h3><div class="dg-g1"><span class="avatar dg-av" aria-hidden="true">' + initials(G.name) + '</span><div><div class="dg-gname">' + esc(G.name) + '</div><div class="small muted">' + esc(G.role) + '</div></div></div><div class="dg-contact" style="border:0;padding:0;margin-top:10px"><a class="dg-ct" href="tel:' + esc(G.phone.replace(/[^0-9+]/g, '')) + '">' + ic('mail', 16) + ' ' + esc(G.phone) + '</a><a class="dg-ct" href="mailto:' + esc(G.email) + '">' + ic('mail', 16) + ' ' + esc(G.email) + '</a></div></div>' +
    '<div class="card"><h3>What to bring</h3><ul class="dg-list">' + g.bring.map(function (x) { return '<li>' + ic('check', 14) + ' ' + esc(x) + '</li>'; }).join('') + '</ul></div></div>' +
    '<div class="row mt24"><button type="button" class="btn" data-act="go" data-id="market-dayhunts">' + ic('back', 16) + ' Find another day hunt</button></div></div>';
}
const baseShellMarket = A.shell.market;
A.shell.market = function () {
  const parts = A.route.split('-');
  if (parts[1] === 'booking') return marketHeader() + viewBooking(parts.slice(2).join('-'));
  return baseShellMarket();
};

/* ---------- e-signing ---------- */
A.modals.docsign = function (d) {
  const b = A.S.gb[d.id].b, l = bookingListing(b);
  if (d.done) {
    const left = paperLeft(b);
    return { html: '<div class="dg-done"><span class="dg-ok">' + ic('check', 28) + '</span><h3 id="mtitle">Signed</h3><p class="muted">Thank you. A copy of what you signed is on its way to ' + esc(b.email) + '. (Simulated.)</p></div>' +
      '<div class="note ' + (left ? 'note-warn' : 'note-green') + '">' + ic(left ? 'pen' : 'check', 18) + '<span>' + (left ? paperDone(b) + ' of ' + b.n + ' hunters have signed. ' + left + (left === 1 ? ' more still needs to sign from their own account before ' : ' more still need to sign from their own accounts before ') + fmtD(b.date) + '.' : 'Every hunter in your party has signed. You are all set for ' + fmtD(b.date) + '.') + '</span></div>' +
      '<div class="row row-wrap mt16"><button type="button" class="btn btn-primary" data-act="ds-close">Done</button></div>' };
  }
  const open = d.only != null ? (b.sigs[d.only] ? [] : [d.only]) : (b.sigs[0] ? [] : [0]);
  const slot = open[0];
  return { wide: true, html: '<h3 id="mtitle">Sign your paperwork</h3><p class="muted">' + esc(l.name) + ' · ' + fmtLong(b.date) + ' · Code ' + b.ref + '</p>' +
    '<div class="ds-docs">' + b.docs.map(function (k) { const x = DOC_DEFS[k]; return '<div class="ds-doc"><h4>' + esc(x.title) + '</h4>' + x.body.map(function (p, i) { return '<p><b>' + (i + 1) + '.</b> ' + esc(p) + '</p>'; }).join('') + '</div>'; }).join('') + '</div>' +
    '<p class="xs muted mt8">Sample wording for the prototype. Have an attorney review the real waiver and property rules before launch.</p>' +
    '<div class="grid2 mt16"><div class="field"><label class="f" for="dsSlot">Signing for</label><select id="dsSlot" data-chg="ds-slot">' + open.map(function (i) { return '<option value="' + i + '"' + (i === slot ? ' selected' : '') + '>' + esc(partyOf(b, i).name || 'Hunter ' + (i + 1)) + (i === 0 ? ' (you)' : '') + '</option>'; }).join('') + '</select></div>' +
    '<div class="field"><label class="f" for="dsName">Type your full legal name to sign</label><input id="dsName" type="text" value="' + esc(partyOf(b, slot).name || '') + '" autocomplete="name" placeholder="First and last name"></div></div>' +
    '<label class="check"><input type="checkbox" id="dsAgree"> <span>I have read ' + (b.docs.length > 1 ? 'both documents' : 'this document') + ' and agree to sign electronically. My typed name is my signature.</span></label>' +
    '<div class="row mt16"><button type="button" class="btn btn-primary" data-act="ds-submit" data-id="' + b.id + '">' + ic('pen', 16) + ' Sign ' + b.docs.length + ' document' + (b.docs.length > 1 ? 's' : '') + '</button><button type="button" class="btn" data-act="close-modal">Later</button></div>' };
};
A.CHG['ds-slot'] = function (t) { const b = A.S.gb[A.S.modal.data.id].b, el = document.getElementById('dsName'); if (el) el.value = partyOf(b, parseInt(t.value, 10)).name || ''; };
A.ACT['bk-sign'] = function (t) { A.openModal('docsign', { id: t.dataset.id }); };
A.ACT['ds-submit'] = function (t) {
  const b = A.S.gb[t.dataset.id].b, l = bookingListing(b), name = A.val('dsName'), slot = parseInt(A.val('dsSlot'), 10) || 0;
  if (name.split(/\s+/).filter(Boolean).length < 2) { A.toast('Type your first and last name to sign.'); return; }
  if (!document.getElementById('dsAgree').checked) { A.toast('Check the box to agree to sign electronically.'); return; }
  b.sigs[slot] = { name: name, at: TODAY_S }; if (!(b.party && b.party[slot] && b.party[slot].name)) { b.party = b.party || []; b.party[slot] = Object.assign({}, partyOf(b, slot), { name: name }); }
  A.log(name + ' signed paperwork for the ' + fmtD(b.date) + ' day hunt');
  if (l.mine) A.notify('manager', 'Day hunt bookings', name + ' signed the paperwork', paperDone(b) + ' of ' + b.n + ' hunters have signed for ' + fmtD(b.date) + ' at ' + l.name + '.', 'manager-dayhunts');
  const only = A.S.modal.data.only; A.openModal('docsign', { id: b.id, done: true, only: only });
};


/* ---------- signing the hunt contract ---------- */
A.modals.contractsign = function (d) {
  const b = A.S.gb[d.id].b, l = bookingListing(b), c = b.contract || {};
  if (d.done) return { html: '<div class="dg-done"><span class="dg-ok">' + ic('check', 28) + '</span><h3 id="mtitle">Contract signed</h3><p class="muted">Thank you. A signed copy is saved in your booking portal and emailed to ' + esc(b.email) + '. (Simulated.)</p></div>' +
    '<div class="note note-green">' + ic('check', 18) + '<span>' + esc(l.name) + ' on ' + fmtD(b.date) + ' is locked in.' + (paperLeft(b) ? ' ' + paperLeft(b) + ' of ' + b.n + ' hunters still need to sign their waiver and property rules.' : '') + '</span></div>' +
    '<div class="row row-wrap mt16">' + (paperLeft(b) ? '<button type="button" class="btn btn-primary" data-act="bk-sign" data-id="' + b.id + '">' + ic('pen', 16) + ' Sign waiver and rules</button>' : '') + '<button type="button" class="btn' + (paperLeft(b) ? '' : ' btn-primary') + '" data-act="close-modal">Done</button></div>' };
  const body = '<div class="ds-docs"><div class="ds-doc"><h4>Day hunt agreement</h4>' + contractBody(b).map(function (p, i) { return '<p><b>' + (i + 1) + '.</b> ' + esc(p) + '</p>'; }).join('') + '</div></div>' +
    '<p class="xs muted mt8">Sample wording for the prototype. Have an attorney review the real contract before launch.</p>';
  if (c.signed) return { wide: true, html: '<h3 id="mtitle">Your hunt contract</h3><p class="muted">' + esc(l.name) + ' · ' + fmtLong(b.date) + ' · Code ' + b.ref + '</p>' + body +
    '<div class="note note-green mt16">' + ic('check', 18) + '<span>Signed electronically by <strong>' + esc(c.signed.name) + '</strong> on ' + fmtLong(c.signed.at) + '.</span></div><div class="row mt16"><button type="button" class="btn btn-primary" data-act="close-modal">Close</button></div>' };
  return { wide: true, html: '<h3 id="mtitle">Review and sign your hunt contract</h3><p class="muted">' + esc(l.name) + ' · ' + fmtLong(b.date) + ' · Code ' + b.ref + '</p>' + body +
    '<div class="field mt16"><label class="f" for="ctName">Type your full legal name to sign</label><input id="ctName" type="text" value="' + esc(b.name) + '" autocomplete="name" placeholder="First and last name"></div>' +
    '<label class="check"><input type="checkbox" id="ctAgree"> <span>I have read this contract and agree to sign it electronically for my whole party. My typed name is my signature.</span></label>' +
    '<div class="row mt16"><button type="button" class="btn btn-primary" data-act="ct-submit" data-id="' + b.id + '">' + ic('pen', 16) + ' Sign the contract</button><button type="button" class="btn" data-act="close-modal">Later</button></div>' };
};
A.ACT['ct-sign'] = function (t) { A.openModal('contractsign', { id: t.dataset.id }); };
A.ACT['ct-view'] = function (t) { A.openModal('contractsign', { id: t.dataset.id }); };
A.ACT['ct-submit'] = function (t) {
  const b = A.S.gb[t.dataset.id].b, l = bookingListing(b), name = A.val('ctName');
  if (name.split(/\s+/).filter(Boolean).length < 2) { A.toast('Type your first and last name to sign.'); return; }
  if (!document.getElementById('ctAgree').checked) { A.toast('Check the box to agree to sign electronically.'); return; }
  b.contract.signed = { name: name, at: TODAY_S };
  A.log(name + ' signed the hunt contract for the ' + fmtD(b.date) + ' day hunt');
  if (l.mine) A.notify('manager', 'Day hunt bookings', name + ' signed the hunt contract', 'The contract for ' + fmtD(b.date) + ' at ' + l.name + ' is signed.', 'manager-dayhunts');
  A.openModal('contractsign', { id: b.id, done: true });
};

A.ACT['ds-close'] = function () { A.closeModal(); };

/* ---------- add or edit another hunter's contact info (optional) ---------- */
A.modals.partyadd = function (d) {
  const b = A.S.gb[d.id].b, m = partyOf(b, d.slot), invited = b.invited && b.invited[d.slot];
  return { html: '<h3 id="mtitle">Hunter ' + (d.slot + 1) + ': contact info</h3><p class="muted">We email this hunter a link to create a free account and sign their own waiver and property rules. ' + (b.status === 'confirmed' ? 'The invite goes out right away.' : 'The invite goes out once the guide confirms.') + '</p>' +
    '<div class="field"><label class="f" for="paName">Full name</label><input id="paName" type="text" value="' + esc(m.name || '') + '" autocomplete="off"></div>' +
    '<div class="grid2"><div class="field"><label class="f" for="paEmail">Email</label><input id="paEmail" type="email" value="' + esc(m.email || '') + '" autocomplete="off"></div><div class="field"><label class="f" for="paPhone">Mobile phone (optional)</label><input id="paPhone" type="tel" value="' + esc(m.phone || '') + '" autocomplete="off"></div></div>' +
    '<div class="row mt16"><button type="button" class="btn btn-primary" data-act="pa-save" data-id="' + b.id + '" data-slot="' + d.slot + '">' + (invited ? 'Save and resend invite' : 'Save') + '</button><button type="button" class="btn" data-act="close-modal">Cancel</button></div>' };
};
A.ACT['pa-add'] = function (t) { A.openModal('partyadd', { id: t.dataset.id, slot: parseInt(t.dataset.slot, 10) }); };
A.ACT['pa-resend'] = function (t) {
  const b = A.S.gb[t.dataset.id].b, i = parseInt(t.dataset.slot, 10);
  if (b.invited && b.invited[i]) { sendEmail(b, 'invite', i); A.toast('Invite sent again to ' + partyOf(b, i).email + '.'); A.openModal('emailview', { id: b.id, kind: 'invite', slot: i }); }
  else A.openModal('partyadd', { id: b.id, slot: i });
};
A.ACT['pa-save'] = function (t) {
  const b = A.S.gb[t.dataset.id].b, i = parseInt(t.dataset.slot, 10), name = A.val('paName'), email = A.val('paEmail');
  if (!name) { A.toast('Add the hunter’s name.'); return; }
  if (!/.+@.+\..+/.test(email)) { A.toast('Add a valid email so we can send the invite.'); return; }
  b.party = b.party || []; const was = b.invited && b.invited[i];
  b.party[i] = { name: name, email: email, phone: A.val('paPhone') };
  if (was) { b.invited[i] = null; }
  const k = sendInvites(b); A.closeModal();
  A.toast(k ? 'Invite emailed to ' + email + '.' : 'Saved. The invite goes out once the hunt is confirmed.');
};

/* ---------- the page an invited hunter lands on: create an account, then sign ---------- */
function viewInvite(id, slot) {
  const r = (A.S.gb || {})[id], i = parseInt(slot, 10);
  if (!r || !(i > 0)) return '<div class="wrap"><div class="empty"><h3>We can’t find that invitation</h3><p>Open the button in your invitation email again, or ask the hunter who invited you.</p></div></div>';
  const b = r.b, l = bookingListing(b), g = ensureDay(l), G = g.guide, m = partyOf(b, i), acct = guestAcct(m.email), me = (A.S.acctNow || '') === String(m.email).toLowerCase(), s = b.sigs[i];
  const row = function (k, v) { return '<div class="bk-row"><span class="k">' + k + '</span><span>' + v + '</span></div>'; };
  const docs = b.docs.length === 2 ? 'liability waiver and property rules' : (b.docs.length ? DOC_DEFS[b.docs[0]].title.toLowerCase() : '');
  let step;
  if (s) step = '<div class="note note-green mt16">' + ic('check', 18) + '<span><strong>You are all set.</strong> You signed on ' + fmtLong(s.at) + '. The guide will send the gate code and directions to the person who booked.</span></div>';
  else if (!b.docs.length) step = '<div class="note note-green mt16">' + ic('check', 18) + '<span>No paperwork is needed for this hunt.</span></div>';
  else if (!acct) step = '<div class="card mt16"><h3>Step 1: create your free account</h3><p class="muted">You need an account to sign the ' + esc(docs) + '. It also keeps your signed copies in one place.</p>' +
    '<div class="field"><label class="f" for="ivName">Your name</label><input id="ivName" type="text" value="' + esc(m.name || '') + '" autocomplete="name"></div><div class="grid2"><div class="field"><label class="f" for="ivEmail">Email</label><input id="ivEmail" type="email" value="' + esc(m.email) + '" readonly></div><div class="field"><label class="f" for="ivPw">Create a password</label><input id="ivPw" type="password" autocomplete="new-password" placeholder="At least 8 characters"></div></div>' +
    '<button type="button" class="btn btn-primary" data-act="inv-create" data-id="' + b.id + '" data-slot="' + i + '">Create my account</button></div>';
  else if (!me) step = '<div class="card mt16"><h3>Step 1: sign in</h3><p class="muted">You already have a MyHuntingLand account with ' + esc(m.email) + '.</p><div class="field"><label class="f" for="ivPw2">Password</label><input id="ivPw2" type="password" autocomplete="current-password" placeholder="Any password works in the prototype"></div><button type="button" class="btn btn-primary" data-act="inv-signin" data-id="' + b.id + '" data-slot="' + i + '">Sign in</button></div>';
  else step = '<div class="card mt16"><h3>Step 2: sign your paperwork</h3><p class="muted">' + esc(docs.charAt(0).toUpperCase() + docs.slice(1)) + '. It takes about two minutes and is required before you hunt.</p><button type="button" class="btn btn-primary" data-act="inv-sign" data-id="' + b.id + '" data-slot="' + i + '">' + ic('pen', 16) + ' Review and sign</button></div>';
  return '<div class="wrap bk"><div class="bk-ribbon">' + ic('lock', 16) + ' ' + esc(b.name) + ' added you to this hunt. Only you can sign for yourself.</div>' +
    '<div class="mt16"><div class="small muted">You are invited to a day hunt</div><h1 style="font-size:32px">' + esc(l.name) + '</h1><div class="muted">' + fmtLong(b.date) + ' · ' + esc(l.town) + ', ' + esc(TOWNS[l.town].county) + ' County</div></div>' + step +
    '<div class="card mt16"><h3>Hunt details</h3>' + row('Hunt', esc(l.huntType)) + row('Booked by', esc(b.name)) + row(l.guided ? 'Guide' : 'Host', esc(G.name)) + row('Meet', esc(g.times)) + '</div></div>';
}
A.ACT['inv-create'] = function (t) {
  const b = A.S.gb[t.dataset.id].b, i = parseInt(t.dataset.slot, 10), m = partyOf(b, i), name = A.val('ivName'), pw = A.val('ivPw');
  if (name.split(/\s+/).filter(Boolean).length < 2) { A.toast('Add your first and last name.'); return; }
  if (pw.length < 8) { A.toast('Choose a password with at least 8 characters.'); return; }
  A.S.accts = A.S.accts || {}; A.S.accts[String(m.email).toLowerCase()] = { name: name }; A.S.acctNow = String(m.email).toLowerCase();
  b.party[i] = Object.assign({}, m, { name: name }); A.log(name + ' created an account to sign for the ' + fmtD(b.date) + ' day hunt'); A.render(false); A.toast('Account created. Now sign your paperwork.');
};
A.ACT['inv-signin'] = function (t) { const b = A.S.gb[t.dataset.id].b, m = partyOf(b, parseInt(t.dataset.slot, 10)); A.S.acctNow = String(m.email).toLowerCase(); A.render(false); };
A.ACT['inv-sign'] = function (t) { A.openModal('docsign', { id: t.dataset.id, only: parseInt(t.dataset.slot, 10) }); };
const baseShellMarket2 = A.shell.market;
A.shell.market = function () {
  const parts = A.route.split('-');
  if (parts[1] === 'invite') return marketHeader() + viewInvite(parts[2], parts[3]);
  return baseShellMarket2();
};
