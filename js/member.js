/* Hunting lease member portal. */

const MEM_NAV = [['home', 'Home', 'home'], ['visits', 'Visits', 'calendar'], ['harvest', 'Harvest log', 'target'], ['messages', 'Messages', 'chat'], ['services', 'Services', 'broom'], ['documents', 'Documents', 'file'], ['map', 'Property map', 'map'], ['cameras', 'Trail cameras', 'camera']];
const MEM_PAST = [
  { date: 'Jan 8, 2026', desc: '2026 membership dues', amt: 4000, method: 'Bank transfer' },
  { date: 'Jan 12, 2025', desc: '2025 membership dues', amt: 3800, method: 'Bank transfer' }
];
const EARLY_PRICE = 3950;

A.shell.member = function () {
  const S = A.S, cur = A.route.split('-')[1] || 'home';
  const views = Object.assign({ home: memHome, documents: memDocuments, map: memMap, cameras: memCameras, announcements: memAnnouncements }, A.views.member);
  const unread = S.announcements.filter(function (a) { return a.isNew; }).length;
  const curNav = cur === 'announcements' ? 'messages' : cur;
  const side = '<nav class="side" aria-label="Hunter navigation"><div class="logo-row"><a href="#member-home" data-act="go" data-id="member-home" aria-label="MyHuntingLand hunter home">' + logo(true) + '</a></div>' +
    '<div class="ranchblk" style="padding:0 12px 12px"><div style="color:#9FB8A7;font-size:12px;text-transform:uppercase;letter-spacing:.05em;font-weight:700">Your property</div><div style="color:#fff;font-weight:700">' + esc(S.ranch.name) + '</div></div>' +
    MEM_NAV.map(function (n) {
      return '<button type="button" class="n" data-act="go" data-id="member-' + n[0] + '"' + (curNav === n[0] ? ' aria-current="page"' : '') + '>' + ic(n[2], 20) + ' ' + n[1] + (n[0] === 'messages' && unread ? '<span class="cnt" aria-label="' + unread + ' new">' + unread + '</span>' : '') + '</button>';
    }).join('') +
    '<div class="who"><strong style="color:#fff">Alex Rivera</strong><br>Hunter · ' + esc(S.ranch.name) + '</div></nav>';
  const inner = (views[cur] || memHome)();
  return '<div class="portal">' + side + '<main class="main"><div class="mgrtop">' + A.bellHtml('member') + '</div>' + (inner.indexOf('<h1') < 0 ? '<h1 class="sr">Hunter portal</h1>' : '') + inner + '</main></div>';
};

function duesCard() {
  const S = A.S;
  if (S.paidAlex) {
    return '<div class="card" style="border-color:#9CCB9C"><span class="badge b-ok">' + ic('check', 13) + ' Paid</span><h3 class="mt8">2027 dues paid</h3><p class="muted mb0">Thank you. ' + money(EARLY_PRICE) + ' received ' + TODAY_LABEL + ' with the early-bird rate. Your receipt is in payment history.</p></div>';
  }
  return '<div class="duecard"><div class="row between row-wrap"><span class="badge b-warn">Due Jan 15, 2027</span><span class="badge b-info">Early-bird until Dec 31</span></div>' +
    '<h3 class="mt8">2027 membership dues</h3><div class="row row-wrap mt8" style="align-items:baseline"><span class="price" style="font-size:30px">' + money(EARLY_PRICE) + '</span><span class="muted"><s>' + money(4200) + '</s> early-bird rate</span></div>' +
    '<p class="small muted mt8">Pay by bank transfer or card. Your payment is recorded for the property manager right away.</p>' +
    '<button type="button" class="btn btn-primary btn-block" data-act="pay">' + ic('card', 18) + ' Pay dues now</button></div>';
}
function agreementCard() {
  const S = A.S;
  if (S.agreementSigned) return '<div class="card" style="border-color:#9CCB9C"><span class="badge b-ok">' + ic('check', 13) + ' Signed</span><h3 class="mt8">2027 membership agreement</h3><p class="muted mb0">Signed ' + TODAY_LABEL + '. A copy is saved under Documents and with the property manager.</p></div>';
  return '<div class="card"><span class="badge b-warn">Needs your signature</span><h3 class="mt8">2027 membership agreement</h3><p class="muted">Review the terms and property rules, then sign online. It takes about a minute.</p><button type="button" class="btn btn-primary" data-act="sign">' + ic('pen', 16) + ' Review and sign</button></div>';
}
function payHistory() {
  const S = A.S;
  const rows = (S.paidAlex ? [{ date: TODAY_LABEL, desc: '2027 membership dues (early-bird)', amt: EARLY_PRICE, method: 'Online payment' }] : []).concat(MEM_PAST);
  return '<div class="card"><h3>Payment history</h3><div class="tblwrap mt8"><table class="tbl"><thead><tr><th>Date</th><th>Description</th><th>Method</th><th>Amount</th></tr></thead><tbody>' +
    rows.map(function (r) { return '<tr><td>' + r.date + '</td><td>' + r.desc + '</td><td>' + r.method + '</td><td>' + money(r.amt) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
}
function memHome() {
  const S = A.S, r = S.ranch, latest = S.announcements[0];
  return '<div class="mhero"><div class="txt"><span class="chip" style="background:rgba(255,255,255,.16);color:#fff;align-self:flex-start">Hunter since 2023</span><h2>Welcome back, Alex</h2><p>' + esc(r.name) + ' · ' + esc(r.town) + ', TX</p><p>' + r.acres.toLocaleString('en-US') + ' acres · ' + esc(r.season) + '</p></div><div class="img-fill">' + scene(1, 'windmill', { label: 'Dos Arroyos Ranch illustration' }) + '</div></div>' +
    '<div class="grid2 mt24">' + duesCard() + agreementCard() + '</div>' + A.memHomeExtras() +
    '<div class="grid2 mt16"><div class="card"><div class="row between"><h3>Latest from the property</h3><button type="button" class="btn btn-ghost btn-sm" data-act="go" data-id="member-messages">All ' + ic('arrow', 14) + '</button></div>' +
    '<div class="mt8"><strong>' + esc(latest.title) + '</strong> ' + (latest.isNew ? '<span class="badge b-warn">New</span>' : '') + '<div class="small muted">' + esc(latest.when) + '</div><p class="mt8 mb0">' + esc(latest.body) + '</p></div></div>' +
    '<div class="card"><h3>Quick links</h3><div class="col mt8"><button type="button" class="btn" data-act="go" data-id="member-map">' + ic('map', 18) + ' Property map: blinds, feeders, stands</button><button type="button" class="btn" data-act="go" data-id="member-cameras">' + ic('camera', 18) + ' Latest trail camera photos</button><button type="button" class="btn" data-act="go" data-id="member-documents">' + ic('file', 18) + ' Rules, waiver, and documents</button></div></div></div>' +
    '<div class="mt16">' + payHistory() + '</div>' +
    '<div class="grid2 mt16"><div class="card"><h3>' + ic('shield', 18) + ' Emergency information</h3><p class="mt8 mb0"><strong>Property manager:</strong> Rene Vargas, (555) 010-0142<br><strong>Nearest hospital:</strong> shown on the property map<br><strong>Gate and address:</strong> see Main Gate on the property map</p></div>' +
    '<div class="card"><h3>' + ic('bell', 18) + ' Recent notifications</h3><ul class="feed mt8">' + S.notifs.member.slice(0, 3).map(function (n) { return '<li><div class="grow"><strong>' + esc(n.title) + '</strong>' + (n.read ? '' : ' <span class="badge b-warn">New</span>') + '<div class="small muted">' + esc(n.t) + '</div></div></li>'; }).join('') + '</ul><button type="button" class="btn btn-sm mt8" data-act="go" data-id="member-notifications">See all</button></div></div>';
}

/* ---------- pay ---------- */
A.modals.pay = function (d) {
  return { html: '<h3 id="mtitle">Pay 2027 membership dues</h3><p class="muted">' + esc(A.S.ranch.name) + ' · Individual membership</p>' +
    '<table class="tbl"><tbody><tr><td>2027 membership dues</td><td style="text-align:right">' + money(4200) + '</td></tr><tr><td>Early-bird credit (pay by Dec 31)</td><td style="text-align:right;color:var(--green-d)">−' + money(4200 - EARLY_PRICE) + '</td></tr><tr><td><strong>Total today</strong></td><td style="text-align:right"><strong>' + money(EARLY_PRICE) + '</strong></td></tr></tbody></table>' +
    '<fieldset style="border:0;padding:0;margin:16px 0 0"><legend class="f" style="font-weight:700;font-size:14px">Payment method</legend>' +
    '<label class="check"><input type="radio" name="pm" value="ach" checked> ' + ic('bank', 18) + ' Bank transfer (ACH), recommended for annual dues</label>' +
    '<label class="check"><input type="radio" name="pm" value="card"> ' + ic('card', 18) + ' Credit or debit card</label></fieldset>' +
    '<div class="note note-blue mt16">' + ic('info', 18) + '<span>Prototype only. No payment is taken. Processing fees and who pays them are still to be decided (see the PRD revenue section).</span></div>' +
    '<div class="row mt16"><button type="button" class="btn btn-primary" data-act="confirm-pay">Pay ' + money(EARLY_PRICE) + '</button><button type="button" class="btn" data-act="close-modal">Cancel</button></div>' };
};
A.ACT.pay = function () { A.openModal('pay'); };
A.ACT['confirm-pay'] = function () {
  const m = A.S.members.filter(function (x) { return x.id === 'm1'; })[0];
  m.status = 'paid'; m.dues = EARLY_PRICE; A.S.paidAlex = true; A.flag('paid'); A.log('Alex Rivera paid 2027 dues online');
  A.notify('manager', 'Payments and dues', 'Alex Rivera paid 2027 dues', money(EARLY_PRICE) + ' received online (early-bird rate).', 'manager-members');
  A.notify('member', 'Payments and dues', 'Payment received: ' + money(EARLY_PRICE), 'Thank you. Your receipt is in payment history.', 'member-home');
  A.S.modal = null; A.render(false);
  A.toast('Payment received. The property manager’s dashboard is updated.', 'See manager view', 'manager-members');
};

/* ---------- sign ---------- */
A.modals.sign = function () {
  return { html: '<h3 id="mtitle">2027 membership agreement</h3><p class="muted">' + esc(A.S.ranch.name) + ' · Individual membership · Alex Rivera</p>' +
    '<div class="card" style="background:var(--paper)"><ul class="small" style="margin:0;padding-left:18px"><li>Membership term: 2027 season, annual dues of ' + money(4200) + ' (early-bird rate applies if paid by Dec 31).</li><li>Hunters follow the property rules, sign in at the gate, and report harvests to the manager.</li><li>Includes the liability waiver and insurance acknowledgment.</li><li>Sample text only. Final agreement templates are reviewed by counsel.</li></ul></div>' +
    '<label class="check mt16"><input type="checkbox" id="sgAgree"> I have read and agree to the agreement, the property rules, and the liability waiver.</label>' +
    '<div class="field mt8"><label class="f" for="sgName">Type your full name to sign</label><input id="sgName" type="text" placeholder="Alex Rivera" data-inp="sgprev" autocomplete="off"></div>' +
    '<div class="sigline" id="sgPrev" aria-live="polite">&nbsp;</div><div class="xs muted mt8">Signed electronically on ' + TODAY_LABEL + '. A copy is stored for you and the property manager.</div>' +
    '<div class="row mt16"><button type="button" class="btn btn-primary" data-act="confirm-sign">' + ic('pen', 16) + ' Sign agreement</button><button type="button" class="btn" data-act="close-modal">Cancel</button></div>' };
};
A.CHG.sgprev = function (t) { const p = document.getElementById('sgPrev'); if (p) p.textContent = t.value || ' '; };
A.ACT.sign = function () { A.openModal('sign'); };
A.ACT['confirm-sign'] = function () {
  const a = document.getElementById('sgAgree'), n = A.val('sgName');
  if (!a || !a.checked) { A.toast('Check the box to confirm you have read the agreement.'); return; }
  if (n.length < 3) { A.toast('Type your full name to sign.'); return; }
  A.S.agreementSigned = true; A.flag('signed'); A.log('Alex Rivera signed the 2027 membership agreement');
  A.notify('manager', 'Applications and hunters', 'Alex Rivera signed the 2027 agreement', 'A signed copy is saved under Documents.', 'manager-documents');
  A.S.modal = null; A.render(false);
  A.toast('Signed. A copy is saved under Documents.', 'See manager view', 'manager-documents');
};

/* ---------- documents, map, cameras, announcements ---------- */
function memDocuments() {
  const S = A.S;
  const row = function (name, right, sub) { return '<div class="docrow"><div class="docname">' + ic('file', 18) + '<div><strong>' + name + '</strong>' + (sub ? '<div class="small muted">' + sub + '</div>' : '') + '</div></div><div class="docright">' + right + '</div></div>'; };
  return pagehead('Documents', 'Your agreement, the property rules, and shared documents.') +
    '<div class="card docs">' +
    row('2027 membership agreement', S.agreementSigned ? '<span class="badge b-ok">' + ic('check', 13) + ' Signed ' + TODAY_LABEL + '</span>' : '<span class="badge b-warn">Needs your signature</span><button type="button" class="btn btn-sm btn-primary" data-act="sign">Review and sign</button>', 'Your membership terms for the 2027 season') +
    S.docs.filter(function (d) { return d.kind !== 'Agreement'; }).map(function (d) { return row(esc(d.name), '<span class="small muted">Updated ' + d.updated + '</span>', ''); }).join('') +
    '</div>';
}
function memMap() {
  return pagehead('Property map', 'Blinds, feeders, stands, cameras, and gates at ' + esc(A.S.ranch.name) + '. Tap a pin for details.') +
    '<div class="grid2" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)"><div>' + ranchMapHtml() + '<div class="card mt16">' + mapControls() + '</div></div><div>' + pinPanel(false) +
    '<div class="card"><h3>Legend</h3><div class="legend mt8">' + Object.keys(PIN_META).map(function (k) { const m = PIN_META[k]; return '<span><i style="background:' + m.color + '">' + m.letter + '</i>' + m.label + '</span>'; }).join('') + '</div></div></div></div>';
}
function memCameras() {
  const S = A.S, f = S.camFilter;
  const list = S.photos.filter(function (p) { return f === 'all' || p.cam === f; });
  const camName = function (id) { return S.cams.filter(function (c) { return c.id === id; })[0].name; };
  return pagehead('Trail cameras', 'Latest photos from the property cameras, newest first.') +
    '<div class="tabs" role="group" aria-label="Filter by camera"><button type="button" data-act="cam-f" data-id="all" aria-pressed="' + (f === 'all') + '">All cameras</button>' + S.cams.map(function (c) { return '<button type="button" data-act="cam-f" data-id="' + c.id + '" aria-pressed="' + (f === c.id) + '">' + c.name + '</button>'; }).join('') + '</div>' +
    '<div class="camgrid">' + list.map(function (p) { return '<div><button type="button" class="camcell" data-act="cam-open" data-id="' + p.id + '" aria-label="Open photo from ' + camName(p.cam) + ', ' + p.when + '">' + camShot(p) + '</button><div class="small muted mt8">' + camName(p.cam) + '</div></div>'; }).join('') + '</div>' +
    '<p class="small muted mt16">Sample illustrations stand in for trail camera photos.</p>';
}
A.ACT['cam-f'] = function (t) { A.S.camFilter = t.dataset.id; A.render(false); };
A.modals.cam = function (d) {
  const p = A.S.photos.filter(function (x) { return x.id === d.id; })[0], c = A.S.cams.filter(function (x) { return x.id === p.cam; })[0];
  return { wide: true, html: '<h3 id="mtitle">' + c.name + '</h3><p class="muted">' + p.when + ' · ' + p.temp + '</p>' + camShot(p, true) + '<div class="row mt16"><button type="button" class="btn" data-act="close-modal">Close</button></div>' };
};
A.ACT['cam-open'] = function (t) { A.openModal('cam', { id: t.dataset.id }); };
function memAnnouncements() {
  const S = A.S;
  return pagehead('Announcements', 'News and reminders from your property manager.', '<button type="button" class="btn btn-sm" data-act="read-all">Mark all read</button>') +
    S.announcements.map(function (a) {
      return '<div class="card"><div class="row between row-wrap"><h3>' + esc(a.title) + '</h3>' + (a.isNew ? '<span class="badge b-warn">New</span>' : '') + '</div><div class="small muted">' + esc(a.when) + ' · Rene Vargas</div><p class="mt8 mb0">' + esc(a.body) + '</p></div>';
    }).join('');
}
A.ACT['read-all'] = function () { A.S.announcements.forEach(function (a) { a.isNew = false; }); A.render(false); };
