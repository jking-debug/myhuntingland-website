/* Keeping relationships on the platform.
   1) A signed electronic Platform and Non-Circumvention Agreement for hosts and managers (protection period per guest, placeholder 3 years, 5 is the other option).
   2) Hunter and guest booking terms accepted at checkout and on every application.
   3) Contact details stay hidden until a booking is confirmed; messages go through the platform and phone numbers, emails and links are removed.
   4) A lower fee for repeat guests, so staying on the platform is cheaper than leaving.
   5) A ledger of protected guests with the date each one is protected until.
   All wording is placeholder and needs attorney review before launch. */

PRICING.ncaYears = 3;      // protection period per guest, in years (3 recommended, 5 is the alternative)
PRICING.repeatPct = 5;     // day hunt fee on repeat guests (first booking is PRICING.dayPct)
PRICING.ownPct = 3;        // day hunt fee on guests the host brings with their own link
const NCA_VERSION = 'Draft 1 (placeholder wording, attorney review required)';

function ncaClauses(kind) {
  const y = PRICING.ncaYears, host = kind === 'host';
  const what = host ? 'day hunt, lodging or other hunting service' : 'lease, renewal, seasonal hunt, day hunt or other hunting service';
  return [
    ['Protected Guests', 'A "Protected Guest" is any hunter, group or hunter you first meet through MyHuntingLand: an inquiry, message, application, booking or listing contact that leads to a relationship with you. Each Protected Guest is protected for ' + y + ' years from the date of that first introduction. The period is extended by another ' + y + ' years each time a booking, lease, renewal or payment with that guest goes through MyHuntingLand.'],
    ['Guests you already have', 'People you hunted with or sold to before you joined are never Protected Guests. Neither is anyone you invite with your own personal link before they have used MyHuntingLand. Those guests stay yours. When they book through your link they pay a reduced ' + PRICING.ownPct + '% platform rate' + (host ? '.' : ', and hunters you invite yourself carry no success fee.')],
    ['No circumvention', 'During the protection period you will not ' + (host ? 'book, sell' : 'lease, renew, book, sell') + ' or accept payment for any ' + what + ' with a Protected Guest outside MyHuntingLand, and you will not ask, encourage or help a Protected Guest to do so. That includes sharing phone numbers, emails or websites to move a booking off the platform, and telling a guest to "book direct".'],
    ['Fees continue', 'You will pay the platform fees on every ' + what + ' with a Protected Guest for the whole protection period, whether it is arranged through MyHuntingLand or not. If a Protected Guest is dealt with outside the platform, you owe the fees we would have earned over the protection period, estimated from that guest\'s earlier bookings, plus the reasonable cost of collecting them.'],
    ['Contact details stay private', 'Until a booking is confirmed, guests\' phone numbers, emails and other direct contact details stay hidden from you, and yours stay hidden from them. You will not collect, scrape or work around that. Messages go through MyHuntingLand.'],
    ['Records and audit', 'We may check booking and payment records that relate to Protected Guests to confirm this agreement is being followed. You will answer reasonable requests for that information.'],
    ['What you get in return', 'Payments and deposits collected and held for you, refunds and cancellations handled by one policy, signed waivers and agreements on file, a calendar and guest emails, rebooking and renewal tools, and a ' + PRICING.repeatPct + '% repeat-guest fee ' + (host ? 'instead of ' + PRICING.dayPct + '%' : 'on day hunts instead of ' + PRICING.dayPct + '%') + '.'],
    ['Term', 'This agreement lasts while your account is open and for as long as any protection period is still running. Texas law applies. Final wording will be reviewed by an attorney before launch.']
  ];
}
function ncaPlain(kind) {
  const y = PRICING.ncaYears;
  return ['Guests you meet through MyHuntingLand are protected for ' + y + ' years. The clock restarts ' + y + ' years from each booking or renewal that goes through the platform.',
    'You agree to keep their bookings' + (kind === 'host' ? '' : ', renewals') + ' and payments on MyHuntingLand during that time, and not to move them off the platform.',
    'Guests you already have, and anyone you invite with your own link, are yours. They are never covered, and they pay a lower ' + PRICING.ownPct + '% rate through your link.',
    'Repeat guests cost less to host here (' + PRICING.repeatPct + '% on day hunts instead of ' + PRICING.dayPct + '%), so staying on the platform is cheaper than leaving.',
    'Contact details stay hidden on both sides until a booking is confirmed.'];
}
A.modals.nca = function (d) {
  const ac = A.S.acct, kind = (d && d.kind) || (ac && ac.kind === 'host' ? 'host' : 'manager');
  return { wide: true, html: '<h3 id="mtitle">Platform and Non-Circumvention Agreement</h3><p class="small muted">' + NCA_VERSION + (ac && ac.nca ? ' · Signed by ' + esc(ac.nca.name) + ' on ' + fmtD(ac.nca.at) + ' (' + ac.nca.years + '-year protection)' : '') + '</p>' +
    '<ol class="nca-list">' + ncaClauses(kind).map(function (c, i) { return '<li><b>' + (i + 1) + '. ' + c[0] + '.</b> ' + esc(c[1]) + '</li>'; }).join('') + '</ol>' +
    '<div class="modal-actions"><button type="button" class="btn btn-primary" data-act="close-modal">Close</button></div>' };
};
A.ACT['nca-view'] = function (t) { A.openModal('nca', { kind: t && t.dataset ? t.dataset.kind : '' }); };

function ncaBox(ac) {
  const kind = ac.kind === 'host' ? 'host' : 'manager';
  if (ac.nca) {
    return '<div class="card nca nca-ok mb16"><div class="row between row-wrap"><div class="row"><span class="ico-ok">' + ic('check', 22) + '</span><div><h3>Platform Agreement signed</h3><div class="small muted">Signed electronically by ' + esc(ac.nca.name) + ' on ' + fmtD(ac.nca.at) + '. Protection period: ' + ac.nca.years + ' years per guest.</div></div></div><button type="button" class="btn btn-sm" data-act="nca-view" data-kind="' + kind + '">View agreement</button></div></div>';
  }
  return '<div class="card nca mb16"><div class="row between row-wrap"><h3>' + ic('shield', 20) + ' Sign your Platform Agreement</h3><span class="badge b-warn">Required</span></div>' +
    '<p class="small muted">Plain-language summary. The full agreement is one click away.</p><ul class="mg-bul mt8">' + ncaPlain(kind).map(function (b) { return '<li>' + ic('check', 14) + '<span>' + b + '</span></li>'; }).join('') + '</ul>' +
    '<button type="button" class="linkbtn mt8" data-act="nca-view" data-kind="' + kind + '">Read the full agreement</button>' +
    '<div class="grid2 mt16"><div class="field"><label class="f" for="nca-name">Type your full name to sign</label><input id="nca-name" type="text" autocomplete="name" placeholder="' + esc(ac.name) + '"></div><div class="field"><label class="f">Date</label><input type="text" value="' + fmtD(TODAY_S) + '" disabled></div></div>' +
    '<label class="check"><input type="checkbox" id="nca-agree"> I have read the agreement and I agree to it, including the ' + PRICING.ncaYears + '-year protection period per guest.</label>' +
    '<div id="nca-err" class="small err-t mt8" role="alert"></div></div>';
}
/* returns an error message, or signs the agreement on the account and returns '' */
function ncaSign(ac) {
  if (ac.nca) return '';
  const nm = (A.val('nca-name') || '').toLowerCase().replace(/\s+/g, ' '), want = String(ac.name || '').toLowerCase().replace(/\s+/g, ' ');
  const agree = document.getElementById('nca-agree');
  if (!(agree && agree.checked)) return 'Check the box to agree to the Platform Agreement.';
  if (!nm || nm !== want) return 'Type your full name exactly as it appears on your account (' + ac.name + ') to sign.';
  ac.nca = { name: ac.name, at: TODAY_S, years: PRICING.ncaYears, version: NCA_VERSION, kind: ac.kind === 'host' ? 'host' : 'manager' };
  return '';
}

/* ---------- hunter and guest booking terms ---------- */
A.modals.hterms = function () {
  const y = PRICING.ncaYears;
  return { html: '<h3 id="mtitle">MyHuntingLand booking terms</h3><p class="small muted">' + NCA_VERSION + '</p><ol class="nca-list">' +
    '<li><b>1. Keep it on MyHuntingLand.</b> For ' + y + ' years from the day you first meet a property or guide here, you agree to book, renew and pay for hunts and leases with them through MyHuntingLand, and not to arrange them directly to avoid the platform.</li>' +
    '<li><b>2. Why it is worth it.</b> Your deposit and payments are protected, you get a full refund if the host cancels or declines, your signed waivers and agreements are kept on file, you can rebook in one click, and repeat hunts with the same host cost the host less to run.</li>' +
    '<li><b>3. You pay no platform fee on a day hunt.</b> The price you see is the price you pay.</li>' +
    '<li><b>4. Contact details.</b> Direct phone numbers and emails are shared once your booking is confirmed. Until then, message through MyHuntingLand.</li>' +
    '<li><b>5. If someone asks you to go around the platform,</b> tell us from the Help center. It protects your payment and your spot.</li></ol>' +
    '<div class="modal-actions"><button type="button" class="btn btn-primary" data-act="close-modal">Close</button></div>' };
};
A.ACT['hterms-view'] = function () { A.openModal('hterms', {}); };
const HT_LABEL = 'I agree to the <button type="button" class="linkbtn" data-act="hterms-view">MyHuntingLand booking terms</button>, including keeping bookings and renewals with properties I meet here on MyHuntingLand for ' + PRICING.ncaYears + ' years.';

/* ---------- messages: contact details are removed ---------- */
function maskContacts(t) {
  return String(t == null ? '' : t)
    .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '[email hidden]')
    .replace(/(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g, '[phone hidden]')
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, '[link hidden]');
}
const hasContact = function (t) { return maskContacts(t) !== String(t == null ? '' : t); };
const SHIELD_NOTE = 'For everyone\'s protection, phone numbers, emails and links are removed from messages until a booking is confirmed.';
const _sendQ = A.ACT['send-q'];
A.ACT['send-q'] = function (t) {
  const el = document.getElementById('qMsg'), raw = el ? el.value : '', d = A.S.modal && A.S.modal.data, l = d ? findListing(d.id) : null;
  if (!raw.trim()) { A.toast('Write your question first.'); return; }
  const msg = maskContacts(raw); if (el) el.value = msg;
  const wasOpen = !!A.S.modal; _sendQ(t);
  if (wasOpen && !A.S.modal) {
    if (l && (l.own || l.mine)) A.notify('manager', l.mine ? 'Day hunt bookings' : 'Applications and hunters', 'A hunter asked about ' + l.name, msg, l.mine ? 'manager-dayhunts' : 'manager-applications');
    A.toast('Message sent through MyHuntingLand. Replies arrive here and by email.' + (hasContact(raw) ? ' We removed contact details. ' + SHIELD_NOTE : ''));
  }
};
const _askModal = A.modals.ask;
A.modals.ask = function (d) {
  const m = _askModal(d), l = findListing(d.id), host = l && termOf(l) === 'day' ? 'the host' : 'the manager';
  m.html = m.html.replace('Ask the manager about', 'Message ' + host + ' about').replace('<div class="row"><button type="button" class="btn btn-primary" data-act="send-q">', '<p class="xs muted">' + ic('shield', 13) + ' ' + SHIELD_NOTE + '</p><div class="row"><button type="button" class="btn btn-primary" data-act="send-q">').replace('Send question', 'Send message');
  return m;
};
/* the guide's direct contact details are shared once a booking is confirmed */
function bookedWith(l) { return Object.keys(A.S.gb || {}).some(function (k) { const g = A.S.gb[k]; return g && g.listing === l.id && g.b && g.b.status === 'confirmed'; }); }
(function () {
  const _gc = guideCard;
  guideCard = function (l) {
    let h = _gc(l);
    if (bookedWith(l)) return h;
    const g = ensureDay(l).guide, first = esc(String(g.name || 'the host').split(' ')[0]);
    return h.replace(/<div class="dg-contact">[\s\S]*?<\/button><\/div>/, '<div class="dg-contact"><h4>Contact ' + first + '</h4><div class="dg-lock">' + ic('shield', 18) + '<span>Direct phone, email and website are shared once your booking is confirmed. Message ' + first + ' here until then.</span></div><button type="button" class="btn btn-sm mt8" data-act="ask" data-id="' + l.id + '">' + ic('mail', 16) + ' Message ' + first + '</button></div>');
  };
})();

/* ---------- ledger of protected guests ---------- */
function protectedRows() {
  const S = A.S, y = PRICING.ncaYears, seen = {}, rows = [];
  const add = function (name, email, date, via) {
    const k = String(email || name).toLowerCase(); if (seen[k]) { seen[k].n += 1; return; }
    const r = { name: name, email: email, intro: date, via: via, n: 1 }; seen[k] = r; rows.push(r);
  };
  (S.fees || []).forEach(function (f) { add(f.who, f.who, f.date || TODAY_S, 'Lease'); });
  (S.dayBookings || []).filter(function (b) { return b.status !== 'declined'; }).slice().reverse().forEach(function (b) { add(b.name, b.email, b.intro || TODAY_S, 'Day hunt'); });
  rows.forEach(function (r) { r.until = addDays(r.intro, Math.round(365.25 * y)); });
  return rows;
}
function ledgerCard() {
  const ac = A.S.acct, rows = protectedRows(), y = PRICING.ncaYears;
  return '<div class="card mt16"><div class="row between row-wrap"><div><h3>' + ic('shield', 20) + ' Protected guests</h3><div class="small muted">Everyone you meet through MyHuntingLand is protected for ' + y + ' years from the first introduction, and the period extends ' + y + ' years with each booking or renewal that goes through the platform. Guests you already had are never listed here.</div></div>' +
    '<button type="button" class="btn btn-sm" data-act="nca-view" data-kind="' + (ac && ac.kind === 'host' ? 'host' : 'manager') + '">' + (ac && ac.nca ? 'View signed agreement' : 'View agreement') + '</button></div>' +
    (ac && ac.nca ? '<p class="small mt8 mb0">' + ic('check', 14) + ' Signed by ' + esc(ac.nca.name) + (ac.nca.at ? ' on ' + fmtD(ac.nca.at) : '') + '.</p>' : '') +
    (rows.length ? '<div class="tblwrap mt8"><table class="tbl"><thead><tr><th>Guest</th><th>Type</th><th>Introduced</th><th>Protected until</th><th>Through the platform</th></tr></thead><tbody>' + rows.map(function (r) {
      return '<tr><td><strong>' + esc(r.name) + '</strong></td><td>' + r.via + '</td><td class="nowrap">' + fmtD(r.intro) + '</td><td class="nowrap">' + fmtD(r.until) + '</td><td>' + r.n + ' booking' + (r.n === 1 ? '' : 's') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="small muted mt8 mb0">No guests yet. They appear here the moment someone books or applies.</p>') +
    '<p class="xs muted mt8">' + ic('info', 12) + ' Placeholder terms. Final wording needs attorney review.</p></div>';
}
(function () {
  const _b = A.views.manager.billing;
  if (_b) A.views.manager.billing = function () { return _b() + ledgerCard(); };
})();
