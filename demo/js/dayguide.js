/* Day hunts, part 2: full detail pages, guide profile and contact, price by date, online checkout with deposit, and the guide's editor. */

/* ---------- sample profile, pricing and payment settings ---------- */
const DG_SEED = {
  11: { guide: { name: 'Ray Villarreal', role: 'Lead guide', years: 18, bio: 'Ray grew up on the brush properties around Encinal and has guided hog and whitetail hunts on Mesquite Flats for eighteen seasons. He sets each blind for the wind and talks you through the shot.', certs: ['Hunter education instructor', 'First aid and CPR'], phone: '(830) 555-0142', email: 'ray@mesquiteflats.example', website: 'mesquiteflats.example' },
    pricing: { mode: 'calendar', weekend: 0, dates: { '2026-11-28': 3000, '2026-11-29': 3000, '2027-01-02': 3000 } },
    pay: { mode: 'deposit', pct: 30, refundable: true, refundDays: 7, balance: 'arrival', approval: 'instant' },
    times: 'Morning hunts meet at the Encinal gate at 5:30 AM. Evening hunts meet at 3:00 PM. You are back at the truck by noon, or after dark for evening hunts.' },
  12: { guide: { name: 'Delia Sanchez', role: 'Property host', years: 12, bio: 'Delia runs the Cuervo Draw bird hunts. There is no guide on this hunt, but Delia walks every party to the field, points out the stands and checks in by radio during the morning.', certs: ['Hunter education instructor'], phone: '(361) 555-0118', email: 'delia@cuervodraw.example', website: 'cuervodraw.example' },
    pricing: { mode: 'fixed', weekend: 0, dates: {} },
    pay: { mode: 'full', pct: 100, refundable: true, refundDays: 3, balance: 'arrival', approval: 'instant' },
    times: 'Doves fly best from first light until about 10 AM and again before dusk. Gate opens one hour before legal shooting time.' },
  13: { guide: { name: 'Marisol Cantu', role: 'Head guide and outfitter', years: 22, bio: 'Marisol has outfitted exotic hunts near Kingsville for twenty-two years. She keeps groups to two hunters so every hunter gets her full attention, and the lodge kitchen sends meals to the field.', certs: ['Licensed outfitter', 'Hunter education instructor', 'First aid and CPR'], phone: '(361) 555-0177', email: 'marisol@blackbuckbasin.example', website: 'blackbuckbasin.example' },
    pricing: { mode: 'calendar', weekend: 0, dates: { '2026-12-19': 5000, '2026-12-20': 5000 } },
    pay: { mode: 'deposit', pct: 50, refundable: false, refundDays: 0, balance: '7d', approval: 'manual' },
    times: 'Hunts start at first light with breakfast at the lodge. A midday meal is served, and evening hunts are available by request. Plan for a full day.' },
  14: { guide: { name: 'Dale Whitaker', role: 'Hog guide', years: 14, bio: 'Dale has guided hog hunts on the Brush Country property for fourteen years. He runs the bait sites, reads the wind and puts you where the hogs come in.', certs: ['First aid and CPR'], phone: '(830) 555-0163', email: 'dale@brushcountryhogs.example', website: 'brushcountryhogs.example' },
    pricing: { mode: 'calendar', weekend: 750, dates: {} },
    pay: { mode: 'deposit', pct: 25, refundable: false, refundDays: 0, balance: 'arrival', approval: 'instant' },
    times: 'Meet at the barn one hour before dusk. The hunt runs until about 10 PM. Friday hunts are priced lower than Saturday hunts.' },
  15: { guide: { name: 'Tom Garza', role: 'Guide', years: 9, bio: 'Tom guides whitetail hunts on the Riviera bottoms, where the cover is thick and the deer move early. He is happy to take first-time hunters.', certs: ['Hunter education instructor'], phone: '(361) 555-0131', email: 'tom@rivierabottoms.example', website: 'rivierabottoms.example' },
    pricing: { mode: 'fixed', weekend: 0, dates: {} },
    pay: { mode: 'deposit', pct: 25, refundable: true, refundDays: 10, balance: 'arrival', approval: 'instant' },
    times: 'Morning hunts meet at the property gate at 6:00 AM. Evening hunts meet at 2:30 PM.' },
  19: { guide: { name: 'Cody Broussard', role: 'Head guide and outfitter', years: 16, bio: 'Cody has guided alligator hunts in the Anahuac marsh for sixteen seasons. He runs the boat, sets the lines and handles the tagging and processing so you can focus on the hunt.', certs: ['Licensed outfitter', 'First aid and CPR'], phone: '(409) 555-0126', email: 'cody@anahuacgators.example', website: 'anahuacgators.example' },
    pricing: { mode: 'calendar', weekend: 0, dates: { '2027-09-10': 5000, '2027-09-11': 5000, '2027-09-12': 5000 } },
    pay: { mode: 'deposit', pct: 50, refundable: true, refundDays: 14, balance: '7d', approval: 'manual' },
    times: 'Hunts run at night. Meet at the boat ramp at dusk and plan to be out until the early morning hours. Dress for mosquitoes and wet weather.' },
  200: { guide: { name: 'Eli Moreno', role: 'Head guide', years: 15, bio: 'Eli has guided hunts on the Dos Arroyos property for fifteen seasons. He knows every blind and every trail, and he handles field dressing so you can head home with your meat ready to go.', certs: ['Hunter education instructor', 'First aid and CPR'], phone: '(361) 555-0190', email: 'eli@dosarroyos.example', website: 'dosarroyos.example' },
    pricing: { mode: 'calendar', weekend: 0, dates: { '2026-11-28': 750 } },
    pay: { mode: 'deposit', pct: 25, refundable: true, refundDays: 7, balance: 'arrival', approval: 'manual' },
    times: 'Meet at the main gate before sunrise. Breakfast tacos are served at the lodge. Hunts wrap up by late morning, and evening hunts are available on request.' }
};
const DG_PAPER = { 19: ['waiver', 'rules'], 11: ['waiver', 'rules'], 12: ['rules'], 13: ['waiver', 'rules'], 14: ['waiver'], 15: ['waiver', 'rules'], 200: ['waiver', 'rules'] };
const DG_BRING = ['Valid Texas hunting license and hunter education card', 'Rifle and ammunition, or ask about rentals', 'Warm layers and boots that can get wet', 'Water, snacks and a hat'];
const DG_SHOTS = [['', 'Main blind'], ['oak', 'Oak motte at first light'], ['tank', 'Stock tank'], ['feeder', 'Feeder site'], ['windmill', 'Windmill pasture'], ['blind', 'Second blind']];

/* Platform policy for every day hunt: a 20% deposit that is never refundable, and no cancelling within 30 days of the hunt. */
const DAY_PCT = 20, DAY_CANCEL = 30;
function huntDays(l) { return Math.max(1, parseInt(l.huntDays, 10) || 1); }
function lodgingOf(l) { return l.lodging === 'included' || l.lodging === 'available' ? l.lodging : 'none'; }
function lastDay(l, date) { return addDays(date, huntDays(l) - 1); }
function spanShort(l, date) { return huntDays(l) > 1 ? fmtD(date) + ' to ' + fmtD(lastDay(l, date)) : fmtD(date); }
function spanLong(l, date) { return huntDays(l) > 1 ? fmtLong(date) + ' to ' + fmtLong(lastDay(l, date)) : fmtLong(date); }
function lengthLabel(l) { const n = huntDays(l); return n > 1 ? n + '-day hunt' : '1-day hunt'; }
function lodgingLabel(l) { const k = lodgingOf(l); return k === 'included' ? 'Lodging included' : k === 'available' ? 'Lodging available' : ''; }
function ensureDay(l) {
  if (l.dg) return l.dg;
  const d = DG_SEED[l.id] || DG_SEED[200];
  const copy = function (o) { return JSON.parse(JSON.stringify(o)); };
  l.dg = { guide: copy(d.guide), pricing: copy(d.pricing), pay: { mode: 'deposit', pct: DAY_PCT, refundable: false, refundDays: 0, cancelDays: DAY_CANCEL, balance: d.pay.balance === '7d' ? '7d' : 'arrival', approval: d.pay.approval }, times: d.times, bring: DG_BRING.slice(), paper: (DG_PAPER[l.id] || ['waiver', 'rules']).slice() };
  if (!DG_SEED[l.id]) { l.dg.pricing = { mode: 'fixed', weekend: 0, dates: {} }; l.dg.times = 'Meet at the main gate before sunrise. Details are sent when your booking is confirmed.'; }
  return l.dg;
}
function fut(l) { return (l.dates || []).filter(function (d) { return d >= TODAY_S; }).sort(); }
function openDates(l) { return fut(l).filter(function (d) { return spotsLeft(l, d) > 0; }); }
function isWeekend(date) { const w = pd(date).getDay(); return w === 0 || w === 6; }
function dayPrice(l, date) {
  const p = ensureDay(l).pricing;
  if (p.mode === 'calendar' && date) {
    if (p.dates[date] != null) return p.dates[date];
    if (p.weekend && isWeekend(date)) return p.weekend;
  }
  return l.price;
}
function priceSpan(l) {
  const ds = fut(l); if (!ds.length) return [l.price, l.price];
  const v = ds.map(function (d) { return dayPrice(l, d); });
  return [Math.min.apply(null, v), Math.max.apply(null, v)];
}
function dayFromPrice(l) {
  const s = priceSpan(l);
  return '<div class="price">' + (s[0] !== s[1] ? '<span class="from">From </span>' : '') + money(s[0]) + '<small> / day per hunter' + (huntDays(l) > 1 ? ' · ' + huntDays(l) + ' days' : '') + '</small></div>';
}
/* What the guest owes today and later. opt: 'dep' or 'full'. */
function payPlan(l, date, n, opt) {
  const pay = ensureDay(l).pay, total = dayPrice(l, date) * n * huntDays(l);
  if (pay.mode === 'request') return { total: total, dep: 0, bal: total, online: false, full: false };
  let dep = pay.mode === 'full' || opt === 'full' ? total : Math.min(total, Math.round(total * pay.pct / 100));
  return { total: total, dep: dep, bal: total - dep, online: true, full: dep === total };
}
function balanceWhen(l) { return ensureDay(l).pay.balance === '7d' ? '7 days before the hunt' : 'on arrival'; }
function refundText(l, date) {
  const pay = ensureDay(l).pay, cut = date ? addDays(date, -pay.cancelDays) : '', lock = date ? (cut <= TODAY_S ? ' (this hunt is already inside that window)' : ' (cancellations close ' + fmtLong(cut) + ')') : '';
  return 'A ' + pay.pct + '% deposit is due when you book and it is never refundable. You cannot cancel within ' + pay.cancelDays + ' days of the hunt' + lock + ', so the full price is owed after that. If the guide cancels or declines, you get a full refund.';
}
function payTags(l) {
  const pay = ensureDay(l).pay, lg = lodgingLabel(l);
  return '<span class="tag tag-pay">' + ic('card', 14) + ' Pay online · ' + pay.pct + '% deposit, non-refundable</span>' +
    (huntDays(l) > 1 ? '<span class="tag tag-pay">' + ic('calendar', 14) + ' ' + lengthLabel(l) + '</span>' : '') + (lg ? '<span class="tag tag-ref">' + ic('home', 14) + ' ' + lg + '</span>' : '');
}
const baseTags2 = tagsHtml;
tagsHtml = function (l) {
  const b = baseTags2(l); if (termOf(l) !== 'day') return b;
  const t = payTags(l); return t ? b + '<div class="tags2 tags-lease">' + t + '</div>' : b;
};

/* ---------- booking state on the detail page ---------- */
function bst(l) {
  A.S.dgb = A.S.dgb || {}; A.S.dgm = A.S.dgm || {}; A.S.dgi = A.S.dgi || {};
  const ok = openDates(l); let s = A.S.dgb[l.id];
  if (!s) s = A.S.dgb[l.id] = { date: '', n: Math.min(l.maxHunters || 1, (A.S.fd && A.S.fd.hunters) || 1), opt: 'dep' };
  const want = (A.S.fd && A.S.fd.from) || '';
  if (!s.date || ok.indexOf(s.date) < 0) s.date = want && ok.indexOf(want) >= 0 ? want : (ok[0] || '');
  const cap = s.date ? spotsLeft(l, s.date) : 0; if (s.n > cap) s.n = Math.max(1, cap);
  return s;
}
A.CHG['dg-date'] = function (t) { A.S.dgb[t.dataset.id].date = t.value; A.S.dgm[t.dataset.id] = t.value.slice(0, 7); A.render(false); };
A.CHG['dg-n'] = function (t) { A.S.dgb[t.dataset.id].n = parseInt(t.value, 10) || 1; A.render(false); };
A.CHG['dg-opt'] = function (t) { A.S.dgb[t.dataset.id].opt = t.value; A.render(false); };
A.ACT['dg-pick'] = function (t) { const s = A.S.dgb[t.dataset.id]; s.date = t.dataset.date; A.S.dgm[t.dataset.id] = t.dataset.date.slice(0, 7); A.render(false); };
A.ACT['dg-month'] = function (t) { const id = t.dataset.id; A.S.dgm[id] = t.dataset.m; A.render(false); };
A.ACT['dg-photo'] = function (t) { const L = DG_SHOTS.length, id = t.dataset.id; let i = parseInt(t.dataset.i, 10); i = (i + L) % L; A.S.dgi[id] = i; A.render(false); };
A.ACT['sample-site'] = function () { A.toast('Sample website. Each guide links to their own site here.'); };

/* ---------- gallery ---------- */
function galleryHtml(l) {
  const i = (A.S.dgi || {})[l.id] || 0, sh = DG_SHOTS[i];
  const big = scene(l.pal + l.id + i, sh[0] || l.scene, { label: sh[1] + ' at ' + l.name });
  const thumbs = DG_SHOTS.map(function (x, k) {
    return '<button type="button" class="dg-th' + (k === i ? ' on' : '') + '" data-act="dg-photo" data-id="' + l.id + '" data-i="' + k + '" aria-label="Show photo ' + (k + 1) + ': ' + x[1] + '" aria-pressed="' + (k === i) + '">' + scene(l.pal + l.id + k, x[0] || l.scene, { label: x[1] }) + '</button>';
  }).join('');
  return '<div class="dg-gal"><div class="dg-main">' + big + '<button type="button" class="gal-hit" data-act="ph-open" data-id="' + l.id + '" data-i="' + i + '" aria-label="Open this photo in a larger view"></button>' + '<button type="button" class="dg-arrow l" data-act="dg-photo" data-id="' + l.id + '" data-i="' + (i - 1) + '" aria-label="Previous photo">' + ic('back', 20) + '</button>' +
    '<button type="button" class="dg-arrow r" data-act="dg-photo" data-id="' + l.id + '" data-i="' + (i + 1) + '" aria-label="Next photo"><span style="display:inline-block;transform:scaleX(-1)">' + ic('back', 20) + '</span></button>' +
    '<div class="dg-cap"><strong>' + esc(sh[1]) + '</strong><span>' + (i + 1) + ' of ' + DG_SHOTS.length + '</span></div></div><div class="dg-thumbs">' + thumbs + '</div>' +
    '<div class="xs muted mt8">Illustrations stand in for photos in this prototype. Guides upload their own photos from the day hunts page.</div></div>';
}

/* ---------- calendar with prices ---------- */
function calHtml(l, s) {
  const ds = fut(l); if (!ds.length) return '<div class="empty" style="border:0">No dates are open right now.</div>';
  const months = []; ds.forEach(function (d) { const m = d.slice(0, 7); if (months.indexOf(m) < 0) months.push(m); });
  let cur = A.S.dgm[l.id] || (s.date || ds[0]).slice(0, 7); if (months.indexOf(cur) < 0) cur = months[0];
  const y = +cur.slice(0, 4), mo = +cur.slice(5, 7), first = new Date(y, mo - 1, 1).getDay(), days = new Date(y, mo, 0).getDate();
  const prices = ds.map(function (d) { return dayPrice(l, d); }), minP = Math.min.apply(null, prices), idx = months.indexOf(cur);
  let cells = DOWS.map(function (d) { return '<div class="dgc-h">' + d + '</div>'; }).join('');
  for (let k = 0; k < first; k++) cells += '<div class="dgc-e"></div>';
  for (let d = 1; d <= days; d++) {
    const date = cur + '-' + String(d).padStart(2, '0'), off = (l.dates || []).indexOf(date) < 0 || date < TODAY_S;
    if (off) { cells += '<div class="dgc off"><span class="dn">' + d + '</span></div>'; continue; }
    const sp = spotsLeft(l, date), p = dayPrice(l, date), sel = s.date === date;
    if (sp <= 0) { cells += '<div class="dgc full"><span class="dn">' + d + '</span><span class="ds">Full</span></div>'; continue; }
    cells += '<button type="button" class="dgc on' + (sel ? ' sel' : '') + (p > minP ? ' hi' : '') + '" data-act="dg-pick" data-id="' + l.id + '" data-date="' + date + '" aria-pressed="' + sel + '" aria-label="' + fmtD(date) + ', ' + money(p) + ' per hunter, ' + sp + ' spot' + (sp > 1 ? 's' : '') + ' left"><span class="dn">' + d + '</span><span class="dp">' + money(p) + '</span><span class="ds">' + (sp === 1 ? 'Last spot' : sp + ' left') + '</span></button>';
  }
  const pr = ensureDay(l).pricing, sp0 = priceSpan(l);
  return '<div class="dgcal"><div class="dgc-bar"><button type="button" class="btn btn-sm" data-act="dg-month" data-id="' + l.id + '" data-m="' + (months[idx - 1] || cur) + '"' + (idx === 0 ? ' disabled' : '') + ' aria-label="Previous month">' + ic('back', 16) + '</button><strong>' + MONS[mo - 1] + ' ' + y + '</strong>' +
    '<button type="button" class="btn btn-sm" data-act="dg-month" data-id="' + l.id + '" data-m="' + (months[idx + 1] || cur) + '"' + (idx === months.length - 1 ? ' disabled' : '') + ' aria-label="Next month"><span style="display:inline-block;transform:scaleX(-1)">' + ic('back', 16) + '</span></button></div>' +
    '<div class="dgc-grid">' + cells + '</div><div class="dgc-leg"><span><i class="lg on"></i> Open</span><span><i class="lg sel"></i> Your date</span><span><i class="lg hi"></i> Higher price</span><span><i class="lg off"></i> Not offered or full</span></div></div>' +
    '<p class="small muted mt8 mb0">' + (pr.mode === 'fixed' ? 'Fixed price: ' + money(l.price) + ' per hunter, every day.' : 'Prices vary by date: ' + (sp0[0] === sp0[1] ? money(sp0[0]) : money(sp0[0]) + ' to ' + money(sp0[1])) + ' per hunter. The price shown on each date is what you pay.') + '</p>';
}

/* ---------- guide and contact ---------- */
function guideCard(l) {
  const g = ensureDay(l).guide, hosted = l.guided;
  return '<div class="sect"><h3>' + (hosted ? 'Your guide' : 'Your host') + '</h3><div class="dg-guide"><div><div class="dg-g1"><span class="avatar dg-av" aria-hidden="true">' + initials(g.name) + '</span><div><div class="dg-gname">' + esc(g.name) + '</div><div class="small muted">' + esc(g.role) + ' · ' + g.years + ' years' + (hosted ? ' guiding' : ' hosting') + '</div></div></div>' +
    '<p class="mt8">' + esc(g.bio) + '</p>' + (g.certs && g.certs.length ? '<div class="chips mt8">' + g.certs.map(function (c) { return '<span class="chip chip-plain">' + ic('shield', 14) + ' ' + esc(c) + '</span>'; }).join('') + '</div>' : '') + '</div></div>' +
    '<div class="dg-contact"><h4>Contact ' + esc(g.name.split(' ')[0]) + '</h4>' +
    '<a class="dg-ct" href="tel:' + esc(g.phone.replace(/[^0-9+]/g, '')) + '">' + ic('mail', 16) + ' ' + esc(g.phone) + '</a>' +
    '<a class="dg-ct" href="mailto:' + esc(g.email) + '">' + ic('mail', 16) + ' ' + esc(g.email) + '</a>' +
    '<a class="dg-ct" href="#" data-act="sample-site">' + ic('map', 16) + ' ' + esc(g.website) + '</a>' +
    '<button type="button" class="btn btn-sm mt8" data-act="ask" data-id="' + l.id + '">' + ic('mail', 16) + ' Send a message</button></div></div>';
}

/* ---------- payment policy block ---------- */
function policyBlock(l, s) {
  const pay = ensureDay(l).pay;
  const ex = payPlan(l, s.date, 1, 'dep');
  return '<div class="sect"><h3>Payment and cancellation</h3><div class="grid3 mt8">' +
    '<div class="hgcard has"><div class="hgh">' + ic('card', 20) + '<strong>Pay online</strong></div><div class="hgv">' + pay.pct + '% deposit</div><div class="small">Pay a ' + pay.pct + '% deposit by card when you book, or pay in full if you prefer. Example: ' + money(ex.dep) + ' today for one hunter.</div></div>' +
    '<div class="hgcard"><div class="hgh">' + ic('shield', 20) + '<strong>Cancellation</strong></div><div class="hgv">Deposit is non-refundable</div><div class="small">' + esc(refundText(l, s.date)) + '</div></div>' +
    '<div class="hgcard"><div class="hgh">' + ic('dollar', 20) + '<strong>Balance</strong></div><div class="hgv">' + ('Due ' + balanceWhen(l)) + '</div><div class="small">' + (pay.approval === 'manual' ? 'This guide approves each request. Your card is only held until the guide confirms.' : 'Instant booking. Your date is confirmed as soon as you pay.') + '</div></div></div></div>';
}

/* ---------- sidebar ---------- */
function sideCard(l, s) {
  const pay = ensureDay(l).pay, g = ensureDay(l).guide, ok = openDates(l);
  if (!ok.length) return '<aside><div class="sticky-card"><div class="price" style="font-size:24px">No open dates</div><p class="small muted">All listed dates are full or past. Message ' + esc(g.name.split(' ')[0]) + ' to ask about new dates.</p><button type="button" class="btn btn-block" data-act="ask" data-id="' + l.id + '">' + ic('mail', 16) + ' Ask about dates</button></div></aside>';
  const p = payPlan(l, s.date, s.n, s.opt), unit = dayPrice(l, s.date), cap = spotsLeft(l, s.date), fav = A.S.favs.indexOf(l.id) >= 0;
  const row = function (k, v, b) { return '<div class="dg-row' + (b ? ' b' : '') + '"><span>' + k + '</span><span>' + v + '</span></div>'; };
  return '<aside><div class="sticky-card"><div class="price" style="font-size:28px">' + money(unit) + '<small> / hunter per day' + (huntDays(l) > 1 ? ', ' + lengthLabel(l) : '') + '</small></div>' +
    '<div class="small muted mt8">' + (l.guided ? 'Guided' : 'Self-guided') + (lodgingLabel(l) ? ' · ' + lodgingLabel(l) : '') + ' · ' + cap + ' spot' + (cap === 1 ? '' : 's') + ' left</div>' +
    '<div class="field mt16"><label class="f" for="dgDate">' + (huntDays(l) > 1 ? 'Start date' : 'Date') + '</label><select id="dgDate" data-chg="dg-date" data-id="' + l.id + '">' + ok.map(function (d) { return '<option value="' + d + '"' + (d === s.date ? ' selected' : '') + '>' + spanShort(l, d) + ' · ' + money(dayPrice(l, d)) + '/day · ' + spotsLeft(l, d) + ' left</option>'; }).join('') + '</select></div>' +
    '<div class="field"><label class="f" for="dgN">Hunters</label><select id="dgN" data-chg="dg-n" data-id="' + l.id + '">' + Array.from({ length: cap }, function (_, i) { return '<option' + (i + 1 === s.n ? ' selected' : '') + '>' + (i + 1) + '</option>'; }).join('') + '</select></div>' +
    '<div class="dg-sum">' + row(s.n + ' hunter' + (s.n > 1 ? 's' : '') + ' × ' + money(unit) + (huntDays(l) > 1 ? ' × ' + huntDays(l) + ' days' : ''), money(p.total)) + (p.online ? row('Due today' + (p.full ? '' : ' (' + pay.pct + '% deposit)'), '<strong>' + money(p.dep) + '</strong>', true) + (p.bal > 0 ? row('Balance, ' + balanceWhen(l), money(p.bal)) : '') : row('Pay the guide directly', money(p.total), true)) + '</div>' +
    (p.online && pay.mode === 'deposit' ? '<label class="check mt8"><input type="checkbox" data-chg="dg-opt" data-id="' + l.id + '" value="' + (s.opt === 'full' ? 'dep' : 'full') + '"' + (s.opt === 'full' ? ' checked' : '') + '> <span>Pay in full today instead (' + money(p.total) + ')</span></label>' : '') +
    '<p class="small muted mt8"><span class="dg-ic">' + ic('shield', 14) + '</span> ' + esc(refundText(l, s.date)) + '</p>' +
    '<button type="button" class="btn btn-primary btn-block mt16" data-act="book" data-id="' + l.id + '" data-date="' + s.date + '">' + (p.online ? ic('card', 18) + ' Book and pay ' + money(p.dep) + (p.full ? '' : ' deposit') : 'Request this date') + '</button>' +
    '<button type="button" class="btn btn-block mt8" data-act="ask" data-id="' + l.id + '">' + ic('mail', 16) + ' Ask ' + esc(g.name.split(' ')[0]) + ' a question</button>' +
    '<button type="button" class="btn btn-block mt8" data-act="fav" data-id="' + l.id + '" aria-pressed="' + fav + '">' + ic('heart', 16) + (fav ? ' Saved' : ' Save to favorites') + '</button>' +
    '<p class="small muted mt16 mb0">' + (p.online ? 'Pay by card on the next step. ' + (pay.approval === 'manual' ? 'The guide confirms your request before your card is charged.' : 'Your date is confirmed instantly.') : 'The guide replies by email.') + '</p></div></aside>';
}

/* Long text is clamped with a See more button. */
function seeMore(key, html, len) {
  if (len < 260) return html;
  const open = (A.S.more || {})[key];
  return '<div class="clamp-more' + (open ? ' open' : '') + '">' + html + '</div><button type="button" class="see-more" data-act="see-more" data-key="' + key + '" aria-expanded="' + !!open + '">' + (open ? 'See less' : 'See more') + '</button>';
}
A.ACT['see-more'] = function (t) { A.S.more = A.S.more || {}; A.S.more[t.dataset.key] = !A.S.more[t.dataset.key]; A.render(false); };
/* ---------- the day hunt detail page ---------- */
function viewDayListing(l) {
  const g = ensureDay(l), s = bst(l), t = TOWNS[l.town], sp = priceSpan(l);
  const amIc = { 'Lodge': 'home', 'RV hookups': 'pin', 'Electricity': 'spark', 'Water': 'info', 'Pool': 'spark' };
  return '<div class="wrap"><div class="crumb"><button type="button" class="btn btn-ghost btn-sm" data-act="go" data-id="market-dayhunts">' + ic('back', 16) + ' All day hunts</button></div>' +
    galleryHtml(l) +
    '<div class="detail"><div>' +
    '<div class="row row-wrap"><h1 style="font-size:34px">' + esc(l.name) + '</h1><span class="badge tbadge t-day">Day hunt</span></div><h2 class="sr">Day hunt details</h2>' +
    '<div class="muted mt8">' + ic('pin', 16) + ' ' + esc(l.town) + ', ' + t.county + ' County, Texas · exact location shared after you book</div><div class="mt8">' + tagsHtml(l) + '</div>' +
    '<p class="mt16" style="font-size:18px;font-weight:600">' + esc(l.huntType) + ' with ' + esc(g.guide.name) + '</p>' +
    '<div class="statgrid"><div class="stat"><div class="k">Acreage</div><div class="v">' + l.acres.toLocaleString('en-US') + '</div></div><div class="stat"><div class="k">Per hunter</div><div class="v">' + (sp[0] === sp[1] ? money(sp[0]) : money(sp[0]) + '+') + '<span class="small muted" style="font-weight:500"> /day</span></div></div><div class="stat"><div class="k">Group size</div><div class="v">Up to ' + l.maxHunters + '</div></div><div class="stat"><div class="k">Style</div><div class="v">' + (l.guided ? 'Guided' : 'Self-guided') + '</div></div></div>' +
    deckCard(l) + '<div class="sect"><h3>The hunt</h3>' + seeMore('hunt' + l.id, '<p class="mt8">' + esc(l.desc) + '</p><p class="small muted">' + esc(g.times) + '</p>', (l.desc + ' ' + g.times).length) +
    '<h4 class="mt16">What is included</h4><div class="chips mt8">' + (l.includes || []).map(function (x) { return '<span class="chip chip-plain">' + ic('check', 14) + ' ' + esc(x) + '</span>'; }).join('') + '</div>' +
    '<h4 class="mt16">Game</h4><div class="chips mt8">' + l.species.map(function (x) { return '<span class="chip">' + x + '</span>'; }).join('') + (l.exotics || []).map(function (x) { return '<span class="chip chip-exotic">' + x + '</span>'; }).join('') + '</div></div>' +
    '<div class="sect"><div class="row between row-wrap"><h3>Availability and pricing</h3><span class="small muted">Tap a date to choose it</span></div><div class="mt8">' + calHtml(l, s) + '</div></div>' +
    guideCard(l) + policyBlock(l, s) + homeGuestSection(l) +
    '<div class="sect"><h3>What to bring</h3><ul class="dg-list">' + g.bring.map(function (x) { return '<li>' + ic('check', 14) + ' ' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
    '<div class="sect"><h3>Location</h3>' + countyMiniMap(l) + '<div class="note note-blue mt8">' + ic('lock', 18) + '<span>The map shows ' + esc(t.county) + ' County, near ' + esc(l.town) + '. The exact location, gate code and directions are sent after your booking is confirmed.</span></div></div>' +
    '<div class="sect"><h3>Amenities</h3><div class="chips">' + l.amen.map(function (x) { return '<span class="chip chip-plain">' + ic(amIc[x] || 'check', 14) + ' ' + x + '</span>'; }).join('') + '</div></div>' +
    '</div>' + sideCard(l, s) + '</div></div>';
}
const baseViewListing = viewListing;
viewListing = function (id) { const l = findListing(id); return l && termOf(l) === 'day' ? viewDayListing(l) : baseViewListing(id); };

/* ---------- checkout ---------- */
function cardBrand(num) {
  const d = num.replace(/\D/g, '');
  if (/^4/.test(d)) return 'Visa'; if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard'; if (/^3[47]/.test(d)) return 'Amex'; if (/^(6011|65)/.test(d)) return 'Discover'; return '';
}
function luhn(num) {
  const d = num.replace(/\D/g, ''); if (d.length < 13 || d.length > 19) return false;
  let sum = 0, alt = false; for (let i = d.length - 1; i >= 0; i--) { let n = +d[i]; if (alt) { n *= 2; if (n > 9) n -= 9; } sum += n; alt = !alt; } return sum % 10 === 0;
}
function coRead() {
  const l = findListing(A.S.modal.data.id), date = A.val('coDate'), n = parseInt(A.val('coN'), 10) || 1, r = document.querySelector('input[name="coopt"]:checked');
  return { l: l, date: date, n: n, opt: r ? r.value : 'dep' };
}
function coSumHtml(l, date, n, opt) {
  const p = payPlan(l, date, n, opt), pay = ensureDay(l).pay, unit = dayPrice(l, date);
  const row = function (k, v, b) { return '<div class="dg-row' + (b ? ' b' : '') + '"><span>' + k + '</span><span>' + v + '</span></div>'; };
  return row(esc(l.name), '') + row(spanLong(l, date) + ' · ' + n + ' hunter' + (n > 1 ? 's' : '') + ' × ' + money(unit) + (huntDays(l) > 1 ? ' × ' + huntDays(l) + ' days' : ''), money(p.total)) +
    (p.online ? row('Due today', '<strong>' + money(p.dep) + '</strong>', true) + (p.bal > 0 ? row('Balance, ' + balanceWhen(l), money(p.bal)) : '') : row('Pay the guide directly', money(p.total), true)) +
    '<p class="small muted mt8 mb0"><span class="dg-ic">' + ic('shield', 14) + '</span> ' + esc(refundText(l, date)) + (pay.approval === 'manual' && p.online ? ' Your card is only held until the guide confirms.' : '') + '</p>';
}
function coPaint() {
  const c = coRead(), cap = spotsLeft(c.l, c.date), nEl = document.getElementById('coN');
  if (nEl && nEl.options.length !== cap) { const cur = Math.min(c.n, cap); nEl.innerHTML = Array.from({ length: cap }, function (_, i) { return '<option' + (i + 1 === cur ? ' selected' : '') + '>' + (i + 1) + '</option>'; }).join(''); c.n = cur; }
  const pb = document.getElementById('coParty'); if (pb) { pb.hidden = c.n < 2; for (let i = 1; i < 12; i++) { const r = document.getElementById('coPm' + i); if (r) r.hidden = i >= c.n; } }
  const sum = document.getElementById('coSum'); if (sum) sum.innerHTML = coSumHtml(c.l, c.date, c.n, c.opt);
  const p = payPlan(c.l, c.date, c.n, c.opt), b = document.getElementById('coBtn');
  if (b) b.innerHTML = p.online ? ic('card', 18) + ' ' + (ensureDay(c.l).pay.approval === 'manual' ? 'Send request, hold ' : 'Pay ') + money(p.dep) + (p.full ? '' : ' deposit') + (ensureDay(c.l).pay.approval === 'manual' ? '' : ' and book') : 'Send booking request';
  const o1 = document.getElementById('coOptDep'), o2 = document.getElementById('coOptFull'); if (o1) o1.textContent = money(payPlan(c.l, c.date, c.n, 'dep').dep); if (o2) o2.textContent = money(p.total);
}
A.CHG['co-calc'] = function () { coPaint(); };
A.CHG['co-card'] = function (t) {
  const d = t.value.replace(/\D/g, '').slice(0, 16); t.value = d.replace(/(.{4})/g, '$1 ').trim();
  const b = document.getElementById('coBrand'); if (b) b.textContent = cardBrand(d);
};
A.CHG['co-exp'] = function (t) { let d = t.value.replace(/\D/g, '').slice(0, 4); if (d.length > 2) d = d.slice(0, 2) + '/' + d.slice(2); t.value = d; };
function partyBlock(l, n) {
  const cap = spotsLeft(l, openDates(l)[0] || ''), max = Math.max(cap, 8);
  const rows = Array.from({ length: max - 1 }, function (_, k) {
    const i = k + 1;
    return '<div class="co-pm" id="coPm' + i + '"' + (i >= n ? ' hidden' : '') + '><div class="co-pmh">Hunter ' + (i + 1) + '</div><div class="grid3" style="gap:12px"><div class="field"><label class="f" for="coHn' + i + '">Full name</label><input id="coHn' + i + '" type="text" autocomplete="off"></div><div class="field"><label class="f" for="coHe' + i + '">Email</label><input id="coHe' + i + '" type="email" autocomplete="off"></div><div class="field"><label class="f" for="coHp' + i + '">Mobile phone</label><input id="coHp' + i + '" type="tel" autocomplete="off"></div></div></div>';
  }).join('');
  return '<fieldset class="dg-opts co-party" id="coParty"' + (n < 2 ? ' hidden' : '') + '><legend class="f">Other hunters in your party (optional)</legend><p class="muted mb0">Add their contact info and we email each hunter a link to create a free account and sign their own waiver and property rules. You can also add them later from your booking page.</p>' + rows + '</fieldset>';
}
A.modals.daycheckout = function (d) {
  const l = findListing(d.id), g = ensureDay(l), s = bst(l), pay = g.pay;
  const ok = openDates(l), date = d.date && ok.indexOf(d.date) >= 0 ? d.date : s.date, n = Math.min(s.n, spotsLeft(l, date)) || 1, opt = s.opt;
  const online = pay.mode !== 'request', p = payPlan(l, date, n, opt);
  const field = function (id, label, val, extra) { return '<div class="field"><label class="f" for="' + id + '">' + label + '</label><input id="' + id + '" type="text" value="' + esc(val) + '" ' + (extra || '') + '></div>'; };
  const card = online ? '<div class="cardbox"><div class="row between"><strong>' + ic('card', 18) + ' Pay by card</strong><span class="xs muted">Visa · Mastercard · Amex · Discover</span></div>' +
    '<div class="field mt8"><label class="f" for="coHolder">Name on card</label><input id="coHolder" type="text" value="Taylor Brooks" autocomplete="cc-name"></div>' +
    '<div class="field"><label class="f" for="coCard">Card number</label><div class="ccfield"><input id="coCard" type="text" value="4242 4242 4242 4242" inputmode="numeric" autocomplete="cc-number" placeholder="1234 1234 1234 1234" maxlength="19" data-inp="co-card"><span id="coBrand" class="ccb">Visa</span></div></div>' +
    '<div class="grid3" style="gap:12px"><div class="field"><label class="f" for="coExp">Expires</label><input id="coExp" type="text" value="12/29" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/YY" maxlength="5" data-inp="co-exp"></div><div class="field"><label class="f" for="coCvc">CVC</label><input id="coCvc" type="text" value="123" inputmode="numeric" autocomplete="cc-csc" maxlength="4"></div><div class="field"><label class="f" for="coZip">ZIP</label><input id="coZip" type="text" value="78501" inputmode="numeric" autocomplete="postal-code" maxlength="5"></div></div>' +
    '<div class="note note-blue">' + ic('lock', 18) + '<span>Prototype only: a test card is filled in and no money moves. In the real product, card details go straight to the payment processor (Stripe) and never touch MyHuntingLand servers.</span></div></div>' : '';
  const optBlock = online && pay.mode === 'deposit' ? '<fieldset class="dg-opts"><legend class="f">How much do you want to pay today?</legend>' +
    '<label class="check"><input type="radio" name="coopt" value="dep" data-chg="co-calc"' + (opt !== 'full' ? ' checked' : '') + '> <span class="grow">Pay the ' + pay.pct + '% deposit</span><strong id="coOptDep">' + money(payPlan(l, date, n, 'dep').dep) + '</strong></label>' +
    '<label class="check"><input type="radio" name="coopt" value="full" data-chg="co-calc"' + (opt === 'full' ? ' checked' : '') + '> <span class="grow">Pay in full</span><strong id="coOptFull">' + money(payPlan(l, date, n, 'full').dep) + '</strong></label></fieldset>' : '';
  return { wide: true, html: '<h3 id="mtitle">' + (online ? 'Book and pay: ' : 'Request: ') + esc(l.name) + '</h3><p class="muted">' + (l.guided ? 'Guided' : 'Self-guided') + ' hunt with ' + esc(g.guide.name) + '</p>' +
    '<div class="co-grid"><div>' +
    '<div class="grid2">' + field('coName', 'Full name', 'Taylor Brooks', 'autocomplete="name"') + field('coEmail', 'Email', 'taylor.brooks@example.com', 'type="email" autocomplete="email"') + '</div>' +
    '<div class="grid3" style="gap:12px">' + field('coPhone', 'Mobile phone', '(956) 555-0114', 'type="tel" autocomplete="tel"') +
    '<div class="field"><label class="f" for="coDate">Date</label><select id="coDate" data-chg="co-calc">' + ok.map(function (x) { return '<option value="' + x + '"' + (x === date ? ' selected' : '') + '>' + fmtD(x) + ' · ' + money(dayPrice(l, x)) + '</option>'; }).join('') + '</select></div>' +
    '<div class="field"><label class="f" for="coN">Hunters</label><select id="coN" data-chg="co-calc">' + Array.from({ length: spotsLeft(l, date) }, function (_, i) { return '<option' + (i + 1 === n ? ' selected' : '') + '>' + (i + 1) + '</option>'; }).join('') + '</select></div></div>' +
    '<div class="field"><label class="f" for="coNote">Note to ' + esc(g.guide.name.split(' ')[0]) + ' (optional)</label><textarea id="coNote" placeholder="Hunting experience, ages of youth hunters, anything the guide should know" style="min-height:64px"></textarea><div class="xs muted mt8">' + SHIELD_NOTE + '</div></div>' +
    optBlock + partyBlock(l, n) + card +
    '<label class="check mt16"><input type="checkbox" id="coAgree"> <span>I agree to the property rules, the hunting waiver and the cancellation policy above. ' + HT_LABEL + '</span></label></div>' +
    '<div><div class="co-sum"><h4>Your booking</h4><div id="coSum">' + coSumHtml(l, date, n, opt) + '</div></div></div></div>' +
    '<div class="row mt16"><button type="button" class="btn btn-primary" id="coBtn" data-act="co-pay" data-id="' + l.id + '">' + (online ? ic('card', 18) + ' ' + (pay.approval === 'manual' ? 'Send request, hold ' : 'Pay ') + money(p.dep) + (p.full ? '' : ' deposit') + (pay.approval === 'manual' ? '' : ' and book') : 'Send booking request') + '</button><button type="button" class="btn" data-act="close-modal">Cancel</button></div>' };
};
const baseBook = A.ACT.book;
A.ACT.book = function (t) {
  const l = findListing(t.dataset.id);
  if (l && termOf(l) === 'day') { bst(l); A.openModal('daycheckout', { id: l.id, date: t.dataset.date || '' }); return; }
  baseBook(t);
};
function bad(id, msg) { const el = document.getElementById(id); if (el) { el.setAttribute('aria-invalid', 'true'); try { el.focus(); } catch (e) {} } A.toast(msg); }
A.ACT['co-pay'] = function (t) {
  const c = coRead(), l = c.l, g = ensureDay(l), pay = g.pay, online = pay.mode !== 'request';
  ['coName', 'coEmail', 'coCard', 'coExp', 'coCvc', 'coZip', 'coHolder'].forEach(function (id) { const el = document.getElementById(id); if (el) el.removeAttribute('aria-invalid'); });
  const name = A.val('coName'), email = A.val('coEmail');
  if (!name) return bad('coName', 'Add your name.');
  if (!/.+@.+\..+/.test(email)) return bad('coEmail', 'Add a valid email so the receipt can reach you.');
  if (c.n > spotsLeft(l, c.date)) return bad('coN', 'Only ' + spotsLeft(l, c.date) + ' spot' + (spotsLeft(l, c.date) === 1 ? '' : 's') + ' left on that date.');
  let last4 = '', brand = '';
  if (online) {
    const num = A.val('coCard'), exp = A.val('coExp'), cvc = A.val('coCvc'), zip = A.val('coZip');
    brand = cardBrand(num);
    if (!A.val('coHolder')) return bad('coHolder', 'Add the name on the card.');
    if (!luhn(num)) return bad('coCard', 'That card number does not look right. Check the digits.');
    const m = /^(\d\d)\/(\d\d)$/.exec(exp);
    if (!m || +m[1] < 1 || +m[1] > 12 || (2000 + +m[2]) * 12 + +m[1] < 2026 * 12 + 11) return bad('coExp', 'That card is expired or the date is not valid (use MM/YY).');
    if (!/^\d{3,4}$/.test(cvc) || (brand !== 'Amex' && cvc.length !== 3)) return bad('coCvc', 'Check the security code.');
    if (!/^\d{5}$/.test(zip)) return bad('coZip', 'Add the 5-digit billing ZIP.');
    last4 = num.replace(/\D/g, '').slice(-4);
  }
  const party = [{ name: name, email: email, phone: A.val('coPhone') }];
  for (let i = 1; i < c.n; i++) {
    const pn = A.val('coHn' + i), pe = A.val('coHe' + i), pp = A.val('coHp' + i);
    if (pn || pe) {
      if (!pn) return bad('coHn' + i, 'Add a name for hunter ' + (i + 1) + ', or clear their email.');
      if (!/.+@.+\..+/.test(pe)) return bad('coHe' + i, 'Add a valid email for hunter ' + (i + 1) + ' so we can send their invite.');
    }
    party.push({ name: pn, email: pe, phone: pp });
  }
  if (!document.getElementById('coAgree').checked) return bad('coAgree', 'Check the box to agree to the rules, waiver, cancellation policy and booking terms.');
  const p = payPlan(l, c.date, c.n, c.opt), manual = pay.approval === 'manual', ref = 'MHL-D-' + String(Date.now()).slice(-6);
  const b = { id: 'db' + Date.now(), ref: ref, offer: l.id, name: name, email: email, phone: A.val('coPhone'), date: c.date, n: c.n, note: maskContacts(A.val('coNote')), intro: TODAY_S, when: 'Just now',
    status: !online ? 'pending' : manual ? 'pending' : 'confirmed', total: p.total, paid: p.dep, balance: p.bal, payState: !online ? 'none' : manual ? 'held' : 'paid', last4: last4, brand: brand, full: p.full,
    refundable: false, refundUntil: '', cancelBy: addDays(c.date, -pay.cancelDays), days: huntDays(l), docs: g.paper.slice(), sigs: Array.from({ length: c.n }, function () { return null; }), contract: null, party: party, invited: {} };
  issueContract(b); sendInvites(b);
  A.S.gb = A.S.gb || {}; A.S.gb[b.id] = { b: b, listing: l.id };
  if (l.mine) {
    A.S.dayBookings.unshift(b); A.flag('dayBooked');
    A.notify('manager', 'Day hunt bookings', name + (online ? (manual ? ' requested a day hunt and put a card on hold' : ' booked and paid ' + money(b.paid)) : ' requested a day hunt'),
      c.n + ' hunter' + (c.n > 1 ? 's' : '') + ' on ' + fmtD(c.date) + ' at ' + l.name + '. ' + (online ? (manual ? money(b.paid) + ' is on hold until you confirm.' : money(b.paid) + ' paid online' + (b.balance ? ', ' + money(b.balance) + ' due ' + balanceWhen(l) + '.' : ', paid in full.')) : 'No online payment.'), 'manager-dayhunts');
  }
  sendEmail(b, b.status === 'confirmed' ? 'confirmed' : 'received');
  A.openModal('dayreceipt', { id: b.id });
};

A.modals.dayreceipt = function (d) {
  const r = A.S.gb[d.id], b = r.b, l = findListing(r.listing), g = ensureDay(l), pay = g.pay, online = pay.mode !== 'request', manual = pay.approval === 'manual';
  const row = function (k, v, bold) { return '<div class="dg-row' + (bold ? ' b' : '') + '"><span>' + k + '</span><span>' + v + '</span></div>'; };
  const head = !online ? ['Request sent', 'Nothing was charged. ' + g.guide.name.split(' ')[0] + ' will reply by email.'] : manual ? ['Request sent', 'Your card is on hold for ' + money(b.paid) + '. You are only charged when ' + g.guide.name.split(' ')[0] + ' confirms. If the request is declined the hold is released.'] : ['You are booked', 'Your date is confirmed.'];
  const need = b.docs.length > 0, ctr = !!b.contract;
  return { html: '<div class="dg-done"><span class="dg-ok">' + ic('check', 28) + '</span><h3 id="mtitle">' + head[0] + '</h3><p class="muted">' + esc(head[1]) + '</p></div>' +
    '<div class="dg-code"><div class="small muted">Your confirmation code</div><div class="code">' + b.ref + '</div></div>' +
    '<div class="co-sum">' + row(esc(l.name), '') + row(fmtLong(b.date), b.n + ' hunter' + (b.n > 1 ? 's' : '')) + row('Hunt total', money(b.total)) +
    (online ? row(manual ? 'Card on hold' : 'Paid today' + (b.brand ? ' (' + b.brand + ' ••' + b.last4 + ')' : ''), '<strong>' + money(b.paid) + '</strong>', true) + (b.balance > 0 ? row('Balance, ' + balanceWhen(l), money(b.balance)) : row('Balance', 'None, paid in full')) : row('Pay the guide directly', money(b.total), true)) + '</div>' +
    '<div class="note note-green mt16">' + ic('mail', 18) + '<span><strong>We emailed ' + esc(b.email) + '.</strong> ' + (b.status === 'confirmed' ? 'It has your confirmation code, the hunt details, a calendar invite' + (ctr ? ', and a button to open your portal and sign your hunt contract.' : need ? ' and a link to sign your paperwork.' : '.') : 'You get a second email with the calendar invite' + (need ? ' and paperwork link' : '') + ' as soon as the guide confirms.') + ' (Simulated: open it below.)</span></div>' +
    '<div class="row row-wrap mt16"><button type="button" class="btn btn-primary" data-act="email-open" data-id="' + b.id + '">' + ic('mail', 16) + ' Open the confirmation email</button>' + (ctr ? '<button type="button" class="btn" data-act="email-contract" data-id="' + b.id + '">' + ic('pen', 16) + ' Sign hunt contract now</button>' : '') + (need ? '<button type="button" class="btn" data-act="email-sign" data-id="' + b.id + '">' + ic('pen', 16) + ' Sign paperwork now</button>' : '') + '<button type="button" class="btn btn-ghost" data-act="close-modal">Done</button></div>' };
};

/* ---------- manager: bookings, payments and the offering editor ---------- */
(function () {
  const baseSeed = SEED;
  SEED = function () {
    const s = baseSeed();
    (s.dayOffers || []).forEach(ensureDay); (s.listings || []).forEach(function (l) { if (termOf(l) === 'day') ensureDay(l); });
    const L = {}; (s.dayOffers || []).forEach(function (o) { L[o.id] = o; });
    const st = { db1: ['held', 'pending'], db2: ['held', 'pending'], db3: ['paid', 'confirmed'] };
    (s.dayBookings || []).forEach(function (b) {
      const o = L[b.offer], p = payPlan(o, b.date, b.n, 'dep');
      b.total = p.total; b.paid = p.dep; b.balance = p.bal; b.payState = st[b.id][0]; b.status = st[b.id][1]; b.last4 = b.id === 'db3' ? '1881' : '4242'; b.brand = b.id === 'db3' ? 'Mastercard' : 'Visa'; b.ref = 'MHL-D-' + (400100 + +b.id.slice(2)); b.docs = ensureDay(o).paper.slice();
      if (b.status === 'confirmed') b.contract = { sent: '2026-11-21', signed: { name: 'Amy Fenner', at: '2026-11-22' } };
      b.sigs = Array.from({ length: b.n }, function (_, i) { return b.id === 'db3' && i < 2 ? { name: i === 0 ? 'Amy Fenner' : 'Luke Fenner', at: '2026-11-22' } : null; });
    });
    s.gb = {}; (s.dayBookings || []).forEach(function (b) { s.gb[b.id] = { b: b, listing: b.offer }; });
    s.outbox = [];
    return s;
  };
  function offerOf(id) { return (A.S.dayOffers || []).filter(function (o) { return o.id === id; })[0]; }
  function pendingDay() { return (A.S.dayBookings || []).filter(function (b) { return b.status === 'pending'; }).length; }
  function payBadge(b) {
    if (b.payState === 'paid') return '<span class="badge b-ok">Paid ' + money(b.paid) + '</span>';
    if (b.payState === 'held') return '<span class="badge b-warn">Card on hold ' + money(b.paid) + '</span>';
    if (b.payState === 'refunded') return '<span class="badge b-mute">Refunded ' + money(b.paid) + '</span>';
    return '<span class="badge b-mute">No online payment</span>';
  }
  function statusB(b) { return b.status === 'confirmed' ? '<span class="badge b-ok">' + ic('check', 13) + ' Confirmed</span>' : b.status === 'declined' ? '<span class="badge b-bad">Declined</span>' : '<span class="badge b-warn">Needs a reply</span>'; }
  function priceSummary(o) { const s = priceSpan(o), m = ensureDay(o).pricing.mode; return m === 'fixed' ? money(o.price) + ' fixed per hunter' : (s[0] === s[1] ? money(s[0]) : money(s[0]) + ' to ' + money(s[1])) + ' per hunter, priced by date'; }
  function paySummary(o) { const p = ensureDay(o).pay; return p.mode === 'request' ? 'No online payment' : (p.mode === 'full' ? 'Pay in full online' : p.pct + '% deposit online') + (p.refundable ? ', refundable up to ' + p.refundDays + ' days before' : ', non-refundable') + ', ' + (p.approval === 'manual' ? 'you approve each request' : 'instant booking'); }

  A.views.manager.dayhunts = function () {
    const S = A.S, B = S.dayBookings || [], O = S.dayOffers || [], live = B.filter(function (b) { return b.status !== 'declined'; });
    const paid = live.reduce(function (t, b) { return t + (b.payState === 'paid' ? b.paid : 0); }, 0), hold = live.reduce(function (t, b) { return t + (b.payState === 'held' ? b.paid : 0); }, 0);
    const due = live.reduce(function (t, b) { return t + (b.balance || 0); }, 0), hunters = B.filter(function (b) { return b.status === 'confirmed'; }).reduce(function (t, b) { return t + b.n; }, 0);
    return pagehead('Day hunts', 'Sell day hunts to anyone, not only your hunters. A hunt can run one day or several, with or without lodging. Set your own prices by date, collect deposits by card, and keep your guide profile and photos current.', '<button type="button" class="btn btn-primary" data-act="dh-new">' + ic('plus', 16) + ' New day hunt offering</button>') +
      '<div class="kpis"><div class="kpi"><div class="k">Needs a reply</div><div class="v">' + pendingDay() + '</div><div class="s">Booking requests</div></div><div class="kpi"><div class="k">Paid online</div><div class="v">' + money(paid) + '</div><div class="s">Deposits and payments collected</div></div><div class="kpi"><div class="k">Cards on hold</div><div class="v">' + money(hold) + '</div><div class="s">Charged when you confirm</div></div><div class="kpi"><div class="k">Balances due</div><div class="v">' + money(due) + '</div><div class="s">Across active bookings</div></div></div>' +
      '<div class="note note-blue mt16">' + ic('card', 18) + '<span>Guests pay by card when they book. In the real product, payouts go to your bank account through Stripe, and refunds follow the policy you set on each offering. Payments are simulated in this prototype.</span></div>' +
      '<h3 class="mt24">Your offerings</h3>' + (O.length ? O.map(function (o) {
        ensureDay(o); const g = o.dg.guide;
        return '<div class="card mt8"><div class="row between row-wrap"><div class="grow"><strong>' + esc(o.name) + '</strong> <span class="badge tbadge t-day">Day hunt</span> ' + (o.published ? '<span class="badge b-ok">Live on marketplace</span>' : '<span class="badge">Paused</span>') +
          '<div class="small muted mt8">' + esc(o.huntType) + ' · up to ' + o.maxHunters + ' hunters · ' + (o.guided ? 'guided by ' : 'hosted by ') + esc(g.name) + '</div>' +
          '<div class="small mt8">' + ic('dollar', 14) + ' ' + esc(priceSummary(o)) + '</div><div class="small">' + ic('card', 14) + ' ' + esc(paySummary(o)) + '</div>' +
          '<div class="chips mt8">' + o.dates.slice().sort().map(function (d) { return '<span class="chip chip-plain">' + fmtD(d) + ' · ' + money(dayPrice(o, d)) + '</span>'; }).join('') + '</div></div>' +
          '<div class="row row-wrap"><button type="button" class="btn btn-sm btn-primary" data-act="dh-edit" data-id="' + o.id + '">' + ic('pen', 14) + ' Edit guide, prices and payment</button><button type="button" class="btn btn-sm" data-act="go" data-id="market-listing-' + o.id + '">View in marketplace</button><button type="button" class="btn btn-sm" data-act="dh-toggle" data-id="' + o.id + '">' + (o.published ? 'Pause listing' : 'Publish listing') + '</button></div></div></div>';
      }).join('') : '<div class="empty"><h3>No day hunt offerings yet</h3><p>Create one to sell single-day hunts.</p></div>') +
      '<h3 class="mt24">Booking requests</h3>' + (B.length ? '<div class="card"><div class="tblwrap"><table class="tbl"><thead><tr><th>Guest</th><th>Date</th><th>Hunters</th><th>Total</th><th>Payment</th><th>Paperwork</th><th>Status</th></tr></thead><tbody>' +
        B.map(function (b) {
          const o = offerOf(b.offer);
          return '<tr><td><strong>' + esc(b.name) + '</strong><div class="small muted">' + esc(b.email) + (b.phone ? ' · ' + esc(b.phone) : '') + (b.note ? ' · ' + esc(b.note) : '') + '</div>' + ((b.party || []).filter(function (m, i) { return i > 0 && m && m.name; }).length ? '<div class="xs muted">Party: ' + b.party.filter(function (m, i) { return i > 0 && m && m.name; }).map(function (m) { return esc(m.name); }).join(', ') + '</div>' : '') + (b.ref ? '<div class="xs muted">' + b.ref + (o ? ' · ' + esc(o.name) : '') + '</div>' : '') + '</td><td class="nowrap">' + fmtD(b.date) + '</td><td>' + b.n + '</td><td>' + money(b.total != null ? b.total : (o ? dayPrice(o, b.date) * b.n : 0)) + '</td><td>' + payBadge(b) + (b.status === 'declined' ? '' : '<div class="xs muted mt8">Balance ' + money(b.balance || 0) + '</div>') + '</td><td>' + paperBadge(b) + '<div class="mt8">' + contractBadge(b) + '</div></td><td>' + statusB(b) + '</td></tr><tr class="act-row"><td colspan="7" class="dg-act">' +
            (b.status === 'confirmed' && (paperLeft(b) || contractLeft(b)) ? '<button type="button" class="btn btn-sm" data-act="dh-remind" data-id="' + b.id + '">Remind to sign</button> ' : '') +
            '<button type="button" class="btn btn-ghost btn-sm" data-act="dh-email" data-id="' + b.id + '">Email</button><button type="button" class="btn btn-ghost btn-sm" data-act="go" data-id="market-booking-' + b.id + '">Guest page</button> ' +
            (b.status === 'pending' ? '<button type="button" class="btn btn-sm btn-primary" data-act="dh-confirm" data-id="' + b.id + '">Confirm</button> <button type="button" class="btn btn-sm" data-act="dh-decline" data-id="' + b.id + '">Decline</button>' : '') + '</td></tr>';
        }).join('') + '</tbody></table></div></div>' : '<div class="empty"><h3>No booking requests yet</h3></div>');
  };
  function setStatus(id, st) {
    const b = A.S.dayBookings.filter(function (x) { return x.id === id; })[0]; if (!b) return;
    b.status = st;
    if (st === 'confirmed' && b.payState === 'held') b.payState = 'paid';
    if (st === 'confirmed') { issueContract(b); sendInvites(b); }
    if (st === 'declined' && (b.payState === 'held' || b.payState === 'paid')) b.payState = 'refunded';
    A.log((st === 'confirmed' ? 'Confirmed' : 'Declined') + ' day hunt for ' + b.name); sendEmail(b, st === 'confirmed' ? 'confirmed' : 'declined'); A.render(false);
    A.toast(st === 'confirmed' ? 'Confirmed. ' + b.name + (b.paid ? ' was charged ' + money(b.paid) + ' and' : '') + ' got an email with a calendar invite' + (b.contract ? ' and a button to sign the hunt contract in their portal' : (b.docs && b.docs.length ? ' and a link to sign paperwork' : '')) + '.' : 'Declined. ' + b.name + (b.paid ? ' is refunded ' + money(b.paid) + ' in full' : ' is told the date is not available') + '.');
  }
  A.ACT['dh-confirm'] = function (t) { setStatus(t.dataset.id, 'confirmed'); };
  A.ACT['dh-decline'] = function (t) { setStatus(t.dataset.id, 'declined'); };
  A.navBadge = function (k) { const n = k === 'dayhunts' ? pendingDay() : 0; return n ? '<span class="cnt" aria-label="' + n + ' pending">' + n + '</span>' : ''; };

  /* ----- editor ----- */
  function reModal() { const m = document.querySelector('.modal'), y = m ? m.scrollTop : 0; A.afterRender = function () { const n = document.querySelector('.modal'); if (n) n.scrollTop = y; }; A.render(false); }
  function getO() { return offerOf(A.S.modal.data.id); }
  function setPath(o, path, v) { const k = path.split('.'); let r = o; for (let i = 0; i < k.length - 1; i++) r = r[k[i]]; r[k[k.length - 1]] = v; }
  A.CHG['dg-set'] = function (t, e) {
    const o = getO(); if (!o) return; ensureDay(o);
    let v = t.type === 'checkbox' ? t.checked : t.value;
    if (t.dataset.num) v = Math.max(0, parseInt(v, 10) || 0);
    if (t.dataset.bool) v = v === 'true';
    if (t.dataset.certs) v = String(v).split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    setPath(o, t.dataset.p, v);
    if (t.dataset.p === 'maxHunters') { o.open = o.total = v || 1; o.maxHunters = v || 1; }
    if (t.dataset.re && e && e.type === 'change') reModal();
  };
  A.CHG['dg-dateprice'] = function (t) {
    const o = getO(), p = ensureDay(o).pricing, date = t.dataset.date, v = parseInt(t.value, 10) || 0, dflt = p.weekend && isWeekend(date) ? p.weekend : o.price;
    if (!v || v === dflt) delete p.dates[date]; else p.dates[date] = v;
    reModal();
  };
  A.ACT['dg-adddate'] = function () {
    const o = getO(), d = A.val('dgNewDate'); if (!d || d < TODAY_S) { A.toast('Pick a future date to add.'); return; }
    if (o.dates.indexOf(d) >= 0) { A.toast('That date is already on your calendar.'); return; }
    o.dates.push(d); o.dates.sort(); reModal(); A.toast(fmtD(d) + ' added. It is live on your listing.');
  };
  A.ACT['dg-rmdate'] = function (t) {
    const o = getO(), d = t.dataset.date, taken = (A.S.dayBookings || []).some(function (b) { return b.offer === o.id && b.date === d && b.status !== 'declined'; });
    if (taken) { A.toast('That date has bookings. Decline or move them first.'); return; }
    o.dates = o.dates.filter(function (x) { return x !== d; }); delete o.dg.pricing.dates[d]; reModal();
  };
  A.CHG['dg-paper'] = function (t) { const o = getO(), p = ensureDay(o).paper, k = t.dataset.k, i = p.indexOf(k); if (t.checked && i < 0) p.push(k); else if (!t.checked && i >= 0) p.splice(i, 1); };
  A.ACT['dg-photo-add'] = function () { A.toast('Photo upload is simulated in the prototype. Guides add real photos here.'); };
  A.ACT['dh-edit'] = function (t) { A.openModal('dhedit', { id: parseInt(t.dataset.id, 10) }); };
  A.ACT['dh-edit-done'] = function () { const o = getO(); A.S.modal = null; A.render(false); A.toast('Saved. Your changes are live on ' + (o ? o.name : 'the listing') + '.', 'View', 'market-listing-' + (o ? o.id : '')); };
  A.modals.dhedit = function (d) {
    const o = offerOf(d.id), g = ensureDay(o), G = g.guide, P = g.pricing, pay = g.pay;
    const inp = function (id, label, p, val, o2) { o2 = o2 || {}; return '<div class="field"><label class="f" for="' + id + '">' + label + '</label><input id="' + id + '" type="' + (o2.type || 'text') + '" value="' + esc(val) + '" data-inp="dg-set" data-p="' + p + '"' + (o2.num ? ' data-num="1" min="0"' : '') + (o2.certs ? ' data-certs="1"' : '') + '></div>'; };
    const sel = function (id, label, p, opts, cur, extra) { return '<div class="field"><label class="f" for="' + id + '">' + label + '</label><select id="' + id + '" data-chg="dg-set" data-p="' + p + '" ' + (extra || '') + '>' + opts.map(function (x) { return '<option value="' + x[0] + '"' + (String(x[0]) === String(cur) ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>'; };
    const dates = o.dates.slice().sort().filter(function (x) { return x >= TODAY_S; });
    const dateRows = dates.map(function (x) {
      const eff = dayPrice(o, x), custom = P.mode === 'calendar';
      return '<tr><td><strong>' + fmtD(x) + '</strong></td><td>' + spotsLeft(o, x) + ' of ' + o.maxHunters + ' open</td><td>' + (custom ? '<label class="sr" for="dp' + x + '">Price for ' + fmtD(x) + '</label><span class="dg-money">$<input id="dp' + x + '" type="number" min="0" value="' + eff + '" data-chg="dg-dateprice" data-date="' + x + '"></span>' + (P.dates[x] != null ? ' <span class="badge">Custom</span>' : '') : money(eff)) + '</td><td><button type="button" class="btn btn-ghost btn-sm" data-act="dg-rmdate" data-date="' + x + '" aria-label="Remove ' + fmtD(x) + '">' + ic('x', 14) + '</button></td></tr>';
    }).join('');
    const ex = payPlan(o, dates[0] || TODAY_S, 1, 'dep');
    const preview = 'Guests pay a ' + pay.pct + '% deposit (' + money(ex.dep) + ' on a ' + money(ex.total) + ' hunt), or can choose to pay in full, by card. Balance ' + balanceWhen(o) + '. ' + refundText(o, dates[0]) + (pay.approval === 'manual' ? ' You approve each request; cards are only held until you confirm.' : ' Dates are confirmed instantly.');
    return { wide: true, html: '<h3 id="mtitle">Edit: ' + esc(o.name) + '</h3><p class="muted">Changes save as you type and show up on your marketplace listing right away.</p>' +
      '<div class="dg-ed"><h4>Guide profile and contact</h4><p class="small muted">Hunters see this on your listing so they can reach you.</p>' +
      '<div class="grid2">' + inp('eG1', 'Guide or host name', 'dg.guide.name', G.name) + inp('eG2', 'Role', 'dg.guide.role', G.role) + '</div>' +
      '<div class="grid2">' + inp('eG3', 'Years guiding', 'dg.guide.years', G.years, { type: 'number', num: 1 }) + inp('eG4', 'Certifications (separate with commas)', 'dg.guide.certs', (G.certs || []).join(', '), { certs: 1 }) + '</div>' +
      '<div class="field"><label class="f" for="eG5">About you</label><textarea id="eG5" data-inp="dg-set" data-p="dg.guide.bio">' + esc(G.bio) + '</textarea></div>' +
      '<div class="grid3" style="gap:12px">' + inp('eG6', 'Phone', 'dg.guide.phone', G.phone) + inp('eG7', 'Email', 'dg.guide.email', G.email) + inp('eG8', 'Website', 'dg.guide.website', G.website) + '</div>' +
      '<div class="field"><label class="f" for="eG9">When and where to meet</label><textarea id="eG9" data-inp="dg-set" data-p="dg.times" style="min-height:64px">' + esc(g.times) + '</textarea></div>' +
      '<h4 class="mt24">Pricing and calendar</h4>' +
      '<fieldset class="dg-opts"><legend class="f">How do you price your hunts?</legend>' +
      '<label class="check"><input type="radio" name="pmode" data-chg="dg-set" data-p="dg.pricing.mode" value="fixed" data-re="1"' + (P.mode === 'fixed' ? ' checked' : '') + '> <span class="grow"><strong>One fixed price</strong><br><span class="small muted">Every date costs the same.</span></span></label>' +
      '<label class="check"><input type="radio" name="pmode" data-chg="dg-set" data-p="dg.pricing.mode" value="calendar" data-re="1"' + (P.mode === 'calendar' ? ' checked' : '') + '> <span class="grow"><strong>Price by date on the calendar</strong><br><span class="small muted">Charge more for weekends, holidays or peak days.</span></span></label></fieldset>' +
      '<div class="grid3" style="gap:12px">' + inp('eP1', 'Standard price per hunter ($)', 'price', o.price, { type: 'number', num: 1 }) + (P.mode === 'calendar' ? inp('eP2', 'Weekend price (Sat and Sun, $)', 'dg.pricing.weekend', P.weekend || '', { type: 'number', num: 1 }) : '<div></div>') + inp('eP3', 'Hunters per day (max)', 'maxHunters', o.maxHunters, { type: 'number', num: 1 }) + '</div>' +
      '<div class="grid2" style="gap:12px">' + inp('eP4', 'Hunt length (days)', 'huntDays', huntDays(o), { type: 'number', num: 1 }) + sel('eP5', 'Lodging', 'lodging', [['none', 'No lodging'], ['available', 'Lodging available'], ['included', 'Lodging included']], lodgingOf(o), 'data-re="1"') + '</div>' +
      '<p class="small muted">Prices are per hunter per day. A hunt that runs more than one day is booked by its start date, and the total is the price times the number of days.</p>' +
      (P.mode === 'calendar' ? '<p class="small muted">Leave the weekend price at 0 to use the standard price. Change any date below to set a price just for that day.</p>' : '') +
      '<div class="tblwrap mt8"><table class="tbl"><thead><tr><th>Date</th><th>Spots</th><th>Price per hunter</th><th><span class="sr">Remove</span></th></tr></thead><tbody>' + (dateRows || '<tr><td colspan="4" class="muted">No upcoming dates. Add one below.</td></tr>') + '</tbody></table></div>' +
      '<div class="row row-wrap mt8"><label class="sr" for="dgNewDate">New hunt date</label><input id="dgNewDate" type="date" min="' + TODAY_S + '" style="width:auto"><button type="button" class="btn btn-sm" data-act="dg-adddate">' + ic('plus', 14) + ' Add date</button></div>' +
      '<h4 class="mt24">Payment and cancellation</h4>' +
      '<div class="note note-blue">' + ic('shield', 18) + '<span><strong>Set by MyHuntingLand for every day hunt:</strong> guests pay a ' + pay.pct + '% deposit by card when they book. The deposit is never refundable, and guests cannot cancel within ' + pay.cancelDays + ' days of the hunt.</span></div>' +
      '<div class="grid2 mt8">' + sel('eY5', 'Balance is due', 'dg.pay.balance', [['arrival', 'On arrival'], ['7d', '7 days before the hunt']], pay.balance, 'data-re="1"') + sel('eY6', 'Booking style', 'dg.pay.approval', [['instant', 'Instant booking'], ['manual', 'I approve each request first']], pay.approval, 'data-re="1"') + '</div>' +
      '<div class="note note-blue">' + ic('info', 18) + '<span><strong>What hunters see:</strong> ' + esc(preview) + ' If you cancel or decline, guests are always refunded in full.</span></div>' +
      '<h4 class="mt24">Guests</h4>' + guestEditor(o.guests, String(o.id)) +
      '<h4 class="mt24">Paperwork guests sign</h4><p class="small muted">Guests get a link in their confirmation email and sign online. Each hunter in the party signs.</p>' +
      '<label class="check"><input type="checkbox" data-chg="dg-paper" data-k="waiver"' + (g.paper.indexOf('waiver') >= 0 ? ' checked' : '') + '> Hunting liability waiver</label><label class="check"><input type="checkbox" data-chg="dg-paper" data-k="rules"' + (g.paper.indexOf('rules') >= 0 ? ' checked' : '') + '> Property rules acknowledgment</label>' +
      '<h4 class="mt24">Photos</h4><div class="dg-edph">' + DG_SHOTS.map(function (x, k) { return '<div class="dg-eth">' + scene(o.pal + o.id + k, x[0] || o.scene, { label: x[1] }) + '<span>' + esc(x[1]) + '</span></div>'; }).join('') + '<button type="button" class="dg-eth add" data-act="dg-photo-add">' + ic('upload', 20) + '<span>Add photos</span></button></div></div>' +
      '<div class="row mt16"><button type="button" class="btn btn-primary" data-act="dh-edit-done">Save and close</button><button type="button" class="btn" data-act="go" data-id="market-listing-' + o.id + '">Preview listing</button></div>' };
  };
})();
