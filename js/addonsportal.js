/* Add-ons after the sale: what a member owns, and what the manager sees.
   Member portal "Add-ons": an inventory of every right they bought ("You can take 1 blackbuck"), what is left, and a store to buy more.
   Manager "Add-ons": who bought what and when, what is still to be hunted, awaiting-payment items, and the price list members buy from.
   Members page: a column showing each member's add-ons. The harvest log uses up a right when a member logs that animal.
   A purchase: { id, mid, name, aid, item, game, take, qty, unit, total, when, used, paid, log: [{ date, qty }] }. */

const AO_PRESETS = [
  { id: 'axisb', name: 'Axis buck', short: 'Axis', game: ['Axis deer'], price: 1800, unit: 'animal', max: 2, desc: 'Mature axis buck.' },
  { id: 'axisd', name: 'Axis doe', short: 'Axis doe', game: ['Axis deer'], price: 500, unit: 'animal', max: 4, desc: 'Management doe.' },
  { id: 'blackbuck', name: 'Blackbuck antelope', short: 'Blackbuck', game: ['Blackbuck antelope'], price: 2500, unit: 'animal', max: 2, desc: 'Mature blackbuck. Limited number each year.' },
  { id: 'aoudadr', name: 'Aoudad ram', short: 'Aoudad', game: ['Aoudad'], price: 1600, unit: 'animal', max: 1, desc: 'Mature aoudad ram.' },
  { id: 'fallowb', name: 'Fallow buck', short: 'Fallow', game: ['Fallow deer'], price: 2200, unit: 'animal', max: 1, desc: 'Fallow buck.' },
  { id: 'nilgai', name: 'Nilgai bull', short: 'Nilgai', game: ['Nilgai'], price: 2800, unit: 'animal', max: 1, desc: 'Nilgai bull.' },
  { id: 'doe', name: 'Extra whitetail doe tags', short: 'Extra does', game: [], take: 'Whitetail', price: 300, unit: 'tag', max: 3, desc: 'Take more does than the base lease allows.' },
  { id: 'buck', name: 'Extra whitetail buck tag', short: 'Extra buck', game: [], take: 'Whitetail', price: 2500, unit: 'tag', max: 1, desc: 'A second mature whitetail buck.' },
  { id: 'gdoe', name: 'Doe for a guest', short: 'Guest doe', game: [], take: 'Whitetail', approval: true, price: 250, unit: 'tag', max: 2, desc: 'A doe for a guest who hunts with you. Tell the manager who the guest is.' },
  { id: 'cull', name: 'Cull buck for a guest', short: 'Cull buck', game: [], take: 'Whitetail', approval: true, price: 600, unit: 'tag', max: 2, desc: 'A management buck chosen with the manager.' },
  { id: 'trophy', name: 'Trophy buck upgrade', short: 'Trophy buck', game: [], take: 'Whitetail', approval: true, price: 3500, unit: 'tag', max: 1, desc: 'A buck from the trophy age class. Approved case by case.' },
  { id: 'quail', name: 'Quail hunting rights', short: 'Quail rights', game: ['Quail'], price: 900, unit: 'yr', max: 1, desc: 'Hunt the quail coveys, November through February.' },
  { id: 'guest', name: 'Guest hunt passes', short: 'Guest passes', game: [], take: '', price: 150, unit: 'pack', max: 4, desc: 'A pack of two guest hunting days.' }
];
function aoTake(a) { return a.take != null ? a.take : ((a.game && a.game[0]) || ''); }
function aoCat() { return (A.S.ranch.addons = A.S.ranch.addons || []); }
function aoBuys() { return (A.S.addonBuys = A.S.addonBuys || []); }
function aoLeft(b) { return b.qty - (b.used || 0); }
function aoMine(mid) { return aoBuys().filter(function (b) { return b.mid === (mid || ME.id); }); }
function aoMemberName(mid) { const m = A.S.members.filter(function (x) { return x.id === mid; })[0]; return m ? m.name : 'Hunter'; }
function aoQtyLabel(a, n) { const w = { animal: ['animal', 'animals'], tag: ['tag', 'tags'], hunt: ['hunt', 'hunts'], pack: ['pack', 'packs'], yr: ['season', 'seasons'] }[a.unit] || ['', '']; return n + ' ' + (n === 1 ? w[0] : w[1]); }
function aoPlural(item, q) { const w = item.toLowerCase(); return q === 1 || /(antelope|deer|sheep)$/.test(w) ? w : w + 's'; }
function aoCart() { return (A.S.aoCart = A.S.aoCart || {}); }
function aoHeld(aid) { return aoMine().filter(function (b) { return b.aid === aid; }).reduce(function (s, b) { return s + b.qty; }, 0); }
function aoCartLines() { return aoCat().filter(function (a) { return a.active !== false && aoCart()[a.id] > 0; }).map(function (a) { const q = aoCart()[a.id]; return { a: a, q: q, t: a.price * q }; }); }
function aoNotes() { return (A.S.aoNote = A.S.aoNote || {}); }
function aoCartTotal() { return aoCartLines().reduce(function (s, x) { return s + x.t; }, 0); }
function aoBuyRecord(mid, a, q, paid, note) {
  const r = { id: 'ab' + Date.now() + a.id + Math.floor(Math.random() * 99), mid: mid, name: aoMemberName(mid), aid: a.id, item: a.name, game: (a.game || [])[0] || '', take: aoTake(a), qty: q, unit: a.price, total: a.price * q, when: TODAY_S, used: 0, paid: paid, log: [], note: note || '' };
  if (a.approval) { r.paid = false; r.approval = 'pending'; }
  return r;
}
function aoPendingApproval(b) { return b.approval === 'pending'; }
function aoStatus(b) {
  if (b.approval === 'pending') return '<span class="badge b-warn">Waiting for approval</span>';
  if (b.approval === 'declined') return '<span class="badge b-bad">Declined</span>';
  if (!b.paid && b.approval === 'approved') return '<span class="badge b-info">Approved, pay to confirm</span>';
  if (!b.paid) return '<span class="badge b-warn">Awaiting payment</span>';
  return aoLeft(b) > 0 ? '<span class="badge b-ok">' + aoLeft(b) + ' of ' + b.qty + ' left</span>' : '<span class="badge b-mute">All taken</span>';
}
function aoChips(mid) {
  const bs = aoMine(mid).filter(function (b) { return b.approval !== 'declined'; }); if (!bs.length) return '<span class="muted small">None</span>';
  return '<div class="ao-chips">' + bs.map(function (b) { return '<span class="chip chip-exotic" title="' + esc(b.item + ' × ' + b.qty + ', ' + (b.paid ? money(b.total) + ' paid' : 'awaiting payment') + ', ' + aoLeft(b) + ' left') + '">' + esc(b.item) + ' × ' + b.qty + (b.paid ? '' : b.approval === 'pending' ? ' (needs approval)' : ' (unpaid)') + '</span>'; }).join('') + '</div>';
}

/* ---------- member portal ---------- */
MEM_NAV.splice(3, 0, ['addons', 'Add-ons', 'plus']);
A.views.member.addons = function () {
  const S = A.S, mine = aoMine().filter(function (b) { return b.paid || true; }), paid = mine.filter(function (b) { return b.paid; });
  const left = paid.reduce(function (s, b) { return s + aoLeft(b); }, 0), took = paid.reduce(function (s, b) { return s + (b.used || 0); }, 0), spent = paid.reduce(function (s, b) { return s + b.total; }, 0);
  const cat = aoCat().filter(function (a) { return a.active !== false; }), lines = aoCartLines(), total = aoCartTotal();
  const apprLines = lines.filter(function (x) { return x.a.approval; }), payNow = lines.filter(function (x) { return !x.a.approval; }).reduce(function (s2, x) { return s2 + x.t; }, 0);
  return pagehead('Add-ons', 'Extra animals and hunting rights you bought on top of your membership. They are yours for the season and tracked here.') +
    '<div class="kpis"><div class="kpi"><div class="k">Rights you hold</div><div class="v">' + left + '</div><div class="s">Not yet taken</div></div><div class="kpi"><div class="k">Taken so far</div><div class="v">' + took + '</div><div class="s">This season</div></div><div class="kpi"><div class="k">Spent on add-ons</div><div class="v">' + money(spent) + '</div><div class="s">Paid online</div></div></div>' +
    '<div class="card"><h3>Your add-ons</h3>' + (mine.length
      ? '<div class="ao-inv">' +
        mine.slice().sort(function (a, b) { return a.when < b.when ? 1 : -1; }).map(function (b) {
          const a = aoCat().filter(function (x) { return x.id === b.aid; })[0] || { unit: 'animal' };
          const ate = (b.log || []).map(function (l) { return fmtD(l.date); }).join(', ');
          const get = a.unit === 'animal' ? 'The right to take ' + b.qty + ' ' + aoPlural(b.item, b.qty) : aoQtyLabel(a, b.qty);
          const act = b.paid && aoLeft(b) > 0 && b.take ? '<button type="button" class="btn btn-sm" data-act="ao-log" data-id="' + b.id + '">' + ic('target', 14) + ' Log harvest</button>' : !b.paid && b.approval === 'approved' ? '<button type="button" class="btn btn-sm btn-primary" data-act="ao-payone" data-id="' + b.id + '">Pay ' + money(b.total) + '</button>' : '';
          return '<div class="ao-item"><div class="ao-main"><div class="ao-name">' + esc(b.item) + (b.game ? ' <span class="chip chip-exotic ao-game">' + esc(b.game) + '</span>' : '') + '</div><div class="small">' + esc(get) + '</div>' +
            (b.note ? '<div class="xs muted">For: ' + esc(b.note) + '</div>' : '') + (ate ? '<div class="xs muted">Taken ' + esc(ate) + '</div>' : '') + '<div class="xs muted">' + (b.paid ? 'Bought ' + fmtD(b.when) : 'Requested ' + fmtD(b.when)) + '</div></div>' +
            '<div class="ao-state"><div class="ao-price">' + (b.paid ? money(b.total) + ' paid' : '<span class="muted">' + money(b.total) + (b.approval === 'pending' ? ' if approved' : b.approval === 'declined' ? ' (not charged)' : ' due') + '</span>') + '</div>' + aoStatus(b) + (b.approval === 'declined' && b.reason ? '<div class="xs muted">' + esc(b.reason) + '</div>' : '') + (act ? '<div>' + act + '</div>' : '') + '</div></div>';
        }).join('') + '</div>'
      : '<p class="muted mt8">You have not bought any add-ons yet. Browse what the property offers below.</p>') + '</div>' +
    '<div class="card mt16"><div class="row between row-wrap"><h3>Buy more</h3><span class="badge b-info">Paid once, tracked here and by the manager</span></div>' +
    (cat.length ? '<p class="small muted mt8">Choose what you want. Each purchase becomes a right in your inventory above, and the property manager sees it right away.</p><div class="ao-list">' + cat.map(function (a) {
      const room = Math.max(0, a.max - aoHeld(a.id)), q = aoCart()[a.id] || 0, id = 'mao-' + a.id;
      const ctl = room <= 0 ? '<span class="small muted">You hold the most allowed</span>' : room === 1
        ? '<label class="check ao-add"><input type="checkbox" id="' + id + '" data-chg="mao-qty" data-aid="' + a.id + '"' + (q ? ' checked' : '') + '> Add</label>'
        : '<label class="sr" for="' + id + '">' + esc(a.name) + ' quantity</label><select id="' + id + '" data-chg="mao-qty" data-aid="' + a.id + '">' + Array.from({ length: room + 1 }, function (_, i) { return '<option value="' + i + '"' + (i === q ? ' selected' : '') + '>' + (i === 0 ? 'None' : aoQtyLabel(a, i)) + '</option>'; }).join('') + '</select>';
      return '<div class="ao-row' + (q ? ' on' : '') + '"><div class="ao-main"><div class="ao-name">' + esc(a.name) + (a.game && a.game.length ? ' <span class="chip chip-exotic ao-game">' + esc(a.game.join(', ')) + '</span>' : '') + (a.approval ? ' <span class="badge b-warn ao-appr">Needs manager approval</span>' : '') + '</div><div class="small muted">' + esc(a.desc) + (aoHeld(a.id) ? ' You hold ' + aoHeld(a.id) + '.' : '') + '</div>' + (a.approval && q ? '<div class="field mt8"><label class="f" for="aon-' + a.id + '">Who is it for? (guest name or reason)</label><input id="aon-' + a.id + '" type="text" value="' + esc(aoNotes()[a.id] || '') + '" placeholder="e.g. my brother Chris" data-chg="mao-note" data-aid="' + a.id + '"></div>' : '') + '</div><div class="ao-buy"><div class="ao-price">' + aoPriceText(a) + '</div>' + ctl + '</div></div>';
    }).join('') + '</div>' +
    '<div class="ao-paybar"><div><strong>' + (lines.length ? (payNow ? money(payNow) + ' to pay now' : 'Sending for approval') : 'Nothing selected') + '</strong><div class="small muted">' + (lines.length ? esc(lines.filter(function (x) { return !x.a.approval; }).map(function (x) { return (x.a.max > 1 ? x.q + ' × ' : '') + x.a.name; }).join(', ')) + (apprLines.length ? (payNow ? ' · ' : '') + 'Needs approval: ' + esc(apprLines.map(function (x) { return (x.a.max > 1 ? x.q + ' × ' : '') + x.a.name; }).join(', ')) + ' (' + money(apprLines.reduce(function (s2, x) { return s2 + x.t; }, 0)) + ', charged only if approved)' : '') : 'Pick add-ons above to see your total.') + '</div></div><button type="button" class="btn btn-primary" data-act="ao-pay"' + (lines.length ? '' : ' disabled') + '>' + ic(payNow ? 'card' : 'check', 16) + (payNow ? ' Review and pay' : ' Review and send') + '</button></div>'
      : '<p class="muted mt8">This property has no add-ons for sale right now.</p>') + '</div>';
};
A.CHG['mao-qty'] = function (t) {
  aoCart()[t.dataset.aid] = t.type === 'checkbox' ? (t.checked ? 1 : 0) : (parseInt(t.value, 10) || 0);
  A.render(false); const e = document.getElementById(t.id); if (e) e.focus({ preventScroll: true });
};
A.CHG['mao-note'] = function (t) { aoNotes()[t.dataset.aid] = t.value; };
A.ACT['ao-pay'] = function () { if (aoCartLines().length) A.openModal('aopay'); };
A.modals.aopay = function () {
  const lines = aoCartLines(), now = lines.filter(function (x) { return !x.a.approval; }), appr = lines.filter(function (x) { return x.a.approval; }), total = now.reduce(function (s2, x) { return s2 + x.t; }, 0);
  const rows = function (l2) { return l2.map(function (x) { return '<tr><td>' + esc(x.a.name) + (x.a.max > 1 ? ' × ' + x.q : '') + (aoNotes()[x.a.id] ? '<div class="xs muted">For: ' + esc(aoNotes()[x.a.id]) + '</div>' : '') + '</td><td style="text-align:right">' + money(x.t) + '</td></tr>'; }).join(''); };
  return { html: '<h3 id="mtitle">' + (now.length ? 'Pay for your add-ons' : 'Send for approval') + '</h3><p class="muted">' + esc(A.S.ranch.name) + ' · ' + esc(ME.name) + '</p>' +
    (now.length ? '<table class="tbl"><tbody>' + rows(now) + '<tr><td><strong>Total today</strong></td><td style="text-align:right"><strong>' + money(total) + '</strong></td></tr></tbody></table>' +
    '<fieldset style="border:0;padding:0;margin:16px 0 0"><legend class="f" style="font-weight:700;font-size:14px">Payment method</legend><label class="check"><input type="radio" name="aopm" checked> ' + ic('card', 18) + ' Card on file, Visa ending 4242</label><label class="check"><input type="radio" name="aopm"> ' + ic('bank', 18) + ' Bank transfer (ACH)</label></fieldset>' : '') +
    (appr.length ? '<h4 class="mt16">Sent to the manager for approval</h4><table class="tbl"><tbody>' + rows(appr) + '</tbody></table><div class="note note-blue mt8">' + ic('info', 18) + '<span>You are not charged for these now. If the manager approves, you get a message and can pay from your Add-ons page. If not, nothing is charged.</span></div>' : '') +
    '<div class="note note-blue mt16">' + ic('info', 18) + '<span>Prototype only. No payment is taken.</span></div>' +
    '<div class="row mt16"><button type="button" class="btn btn-primary" data-act="ao-confirm">' + (now.length ? 'Pay ' + money(total) + (appr.length ? ' and send request' : '') : 'Send request') + '</button><button type="button" class="btn" data-act="close-modal">Cancel</button></div>' };
};
A.ACT['ao-confirm'] = function () {
  const lines = aoCartLines(); if (!lines.length) return;
  const now = lines.filter(function (x) { return !x.a.approval; }), appr = lines.filter(function (x) { return x.a.approval; }), total = now.reduce(function (s2, x) { return s2 + x.t; }, 0);
  const nm = function (l2) { return l2.map(function (x) { return (x.a.max > 1 ? x.q + ' × ' : '') + x.a.name; }).join(', '); };
  now.forEach(function (x) { aoBuys().push(aoBuyRecord(ME.id, x.a, x.q, true)); });
  appr.forEach(function (x) { aoBuys().push(aoBuyRecord(ME.id, x.a, x.q, false, aoNotes()[x.a.id])); });
  A.S.aoCart = {}; A.S.aoNote = {}; A.S.modal = null;
  A.log(ME.name + (now.length ? ' bought add-ons: ' + nm(now) : '') + (appr.length ? ' requested approval: ' + nm(appr) : ''));
  if (now.length) {
    A.notify('manager', 'Payments and dues', ME.name + ' bought add-ons: ' + nm(now), money(total) + ' received online. It is on the Add-ons page and counted toward the harvest plan.', 'manager-addons');
    A.notify('member', 'Payments and dues', 'Add-ons purchased: ' + nm(now), money(total) + ' paid. It is in your Add-ons inventory.', 'member-addons');
  }
  if (appr.length) {
    A.notify('manager', 'Requests', ME.name + ' needs approval: ' + nm(appr), 'Open Add-ons to approve or decline. Nothing is charged unless you approve.', 'manager-addons');
    A.notify('member', 'Requests', 'Request sent: ' + nm(appr), 'Rene will approve or decline. You are charged only if approved.', 'member-addons');
  }
  A.render(false);
  A.toast((now.length ? 'Paid. ' + nm(now) + ' is in your Add-ons inventory. ' : '') + (appr.length ? 'Sent for approval: ' + nm(appr) + '.' : ''), 'See manager view', 'manager-addons');
};
A.ACT['ao-payone'] = function (t) {
  const b = aoBuys().filter(function (x) { return x.id === t.dataset.id; })[0]; if (!b) return;
  b.paid = true; A.log(ME.name + ' paid ' + money(b.total) + ' for approved ' + b.item);
  A.notify('manager', 'Payments and dues', ME.name + ' paid for ' + b.item, money(b.total) + ' received. It is now in their inventory.', 'manager-addons');
  A.render(false); A.toast('Paid. ' + b.item + ' is now in your inventory.', 'See manager view', 'manager-addons');
};
A.ACT['ao-log'] = function (t) {
  const b = aoBuys().filter(function (x) { return x.id === t.dataset.id; })[0]; if (!b) return;
  A.S.aoPreset = b.take; A.go('member-harvest');
};

/* Harvest log: exotics the member holds rights for appear in the species list, and logging one uses up a right. */
const _memHarvest = A.views.member.harvest;
A.views.member.harvest = function () {
  let h = _memHarvest();
  const ex = (A.S.ranch.exotics || []).slice(), pre = A.S.aoPreset; A.S.aoPreset = null;
  const extra = ex.filter(function (x) { return SPECIES.indexOf(x) < 0; }).map(function (x) { return '<option value="' + esc(x) + '"' + (pre === x ? ' selected' : '') + '>' + esc(x) + (aoMine().some(function (b) { return b.take === x && b.paid && aoLeft(b) > 0; }) ? ' (add-on)' : '') + '</option>'; }).join('');
  h = h.replace(/(<select id="hSpecies"[^>]*>[\s\S]*?)(<\/select>)/, function (m, a, b) { let body = a; if (pre && SPECIES.indexOf(pre) >= 0) body = body.replace(' selected', '').replace('value="' + pre + '"', 'value="' + pre + '" selected'); return body + extra + b; });
  const mineLeft = aoMine().filter(function (b) { return b.paid && aoLeft(b) > 0 && b.take; });
  if (mineLeft.length) h = h.replace('<div class="grid2"><div class="card"><h3>Log a harvest</h3>', '<div class="note note-blue mb16" style="margin-bottom:16px">' + ic('check', 18) + '<span><strong>Your add-ons:</strong> ' + esc(mineLeft.map(function (b) { return aoLeft(b) + ' × ' + b.item; }).join(', ')) + ' still to take. Log the animal here and it comes off your count.</span></div><div class="grid2"><div class="card"><h3>Log a harvest</h3>');
  return h;
};
const _harvestSave = A.ACT['harvest-save'];
A.ACT['harvest-save'] = function () {
  const sp = A.val('hSpecies'), q = parseInt(A.val('hQty'), 10) || 0, d = A.val('hDate');
  const exotic = (A.S.ranch.exotics || []).indexOf(sp) >= 0 && SPECIES.indexOf(sp) < 0;
  const rights = aoMine().filter(function (b) { return b.paid && b.take === sp && aoLeft(b) > 0; });
  const have = rights.reduce(function (s, b) { return s + aoLeft(b); }, 0);
  if (exotic && q > 0 && have < q) { A.toast(have ? 'You hold the right to take ' + have + ' ' + sp.toLowerCase() + '. Buy another add-on first.' : 'You do not hold an add-on for ' + sp.toLowerCase() + ' yet. Buy one under Add-ons first.', 'Open Add-ons', 'member-addons'); return; }
  const before = A.S.harvests.length;
  _harvestSave();
  if (A.S.harvests.length > before && q > 0) {
    let n = q; rights.forEach(function (b) { if (n <= 0) return; const use = Math.min(n, aoLeft(b)); b.used = (b.used || 0) + use; (b.log = b.log || []).push({ date: d, qty: use }); n -= use; });
    if (q > n) A.notify('manager', 'Harvests', ME.name + ' used ' + (q - n) + ' add-on right' + (q - n > 1 ? 's' : '') + ' (' + sp.toLowerCase() + ')', 'Counted against the ' + sp.toLowerCase() + ' they bought. ' + (have - (q - n)) + ' left.', 'manager-addons');
    A.render(false);
  }
};

/* ---------- manager: Add-ons page ---------- */
MGR_NAV.push(['addons', 'Add-ons', 'plus']);
MGR_SECTIONS.hunters.groups[2][1].splice(MGR_SECTIONS.hunters.groups[2][1].indexOf('members') + 1, 0, 'addons'); MGR_SEC_OF.addons = 'hunters';
A.views.manager.addons = function () {
  const S = A.S, bs = aoBuys(), paid = bs.filter(function (b) { return b.paid; }), cat = aoCat();
  const rev = paid.reduce(function (s, b) { return s + b.total; }, 0), sold = paid.reduce(function (s, b) { return s + b.qty; }, 0), left = paid.reduce(function (s, b) { return s + aoLeft(b); }, 0);
  const pend = bs.filter(aoPendingApproval), owed = bs.filter(function (b) { return !b.paid && b.approval !== 'pending' && b.approval !== 'declined'; }).reduce(function (s, b) { return s + b.total; }, 0);
  const buyers = {}; bs.forEach(function (b) { buyers[b.mid] = 1; });
  const flt = S.aoFilter || 'all', games = ['all'].concat(Object.keys(bs.reduce(function (o, b) { o[b.item] = 1; return o; }, {})));
  const list = bs.filter(function (b) { return flt === 'all' || b.item === flt; }).slice().sort(function (a, b) { return a.when < b.when ? 1 : -1; });
  const preset = AO_PRESETS.filter(function (p) { return !cat.some(function (c) { return c.id === p.id; }); });
  return pagehead('Add-ons', 'Extras hunters buy on top of dues: exotic animals, extra tags and passes. See who paid for what and what is still to be hunted.') +
    '<div class="kpis"><div class="kpi"><div class="k">Add-on revenue</div><div class="v">' + money(rev) + '</div><div class="s">' + paid.length + ' purchase' + (paid.length === 1 ? '' : 's') + ' paid</div></div><div class="kpi"><div class="k">Rights sold</div><div class="v">' + sold + '</div><div class="s">' + Object.keys(buyers).length + ' hunter' + (Object.keys(buyers).length === 1 ? '' : 's') + ' buying</div></div><div class="kpi"><div class="k">Still to be hunted</div><div class="v">' + left + '</div><div class="s">Animals and tags not yet taken</div></div><div class="kpi"><div class="k">Awaiting payment</div><div class="v">' + money(owed) + '</div><div class="s">' + (pend.length ? pend.length + ' need your approval' : 'Approved or from applications') + '</div></div></div>' +
    (pend.length ? '<div class="card ao-queue"><div class="row between row-wrap"><h3>' + ic('bell', 18) + ' Needs your approval</h3><span class="badge b-warn">' + pend.length + ' waiting</span></div><p class="small muted mt8">Hunters cannot hold these until you approve. Nothing is charged unless you do.</p>' + pend.map(function (b) {
      return '<div class="ao-req"><div class="ao-main"><div><strong>' + esc(aoMemberName(b.mid)) + '</strong> wants <strong>' + (b.qty > 1 ? b.qty + ' × ' : '') + esc(b.item) + '</strong> <span class="muted">· ' + money(b.total) + ' if approved</span></div>' + (b.note ? '<div class="small">For: ' + esc(b.note) + '</div>' : '<div class="small muted">No reason given.</div>') + '<div class="xs muted">Requested ' + fmtD(b.when) + '</div></div><div class="row row-wrap"><button type="button" class="btn btn-primary btn-sm" data-act="ao-approve" data-id="' + b.id + '">' + ic('check', 14) + ' Approve</button><button type="button" class="btn btn-sm" data-act="ao-decline" data-id="' + b.id + '">Decline</button></div></div>';
    }).join('') + '</div>' : '') +
    '<div class="card"><h3>Who bought what</h3>' + (bs.length ? '<div class="tabs mt8" role="group" aria-label="Filter by add-on">' + games.map(function (g) { return '<button type="button" data-act="ao-filter" data-id="' + esc(g) + '" aria-pressed="' + (flt === g) + '">' + (g === 'all' ? 'All add-ons' : esc(g)) + '</button>'; }).join('') + '</div>' +
      '<div class="tblwrap mt8"><table class="tbl"><thead><tr><th>Hunter</th><th>Add-on</th><th>Qty</th><th>Paid</th><th>Bought</th><th>Status</th><th><span class="sr">Actions</span></th></tr></thead><tbody>' +
      list.map(function (b) {
        return '<tr><td><div class="row"><span class="avatar" aria-hidden="true" style="width:30px;height:30px;font-size:12px">' + initials(aoMemberName(b.mid)) + '</span><strong>' + esc(aoMemberName(b.mid)) + '</strong></div></td><td><strong>' + esc(b.item) + '</strong>' + (b.game ? ' <span class="chip chip-exotic ao-game">' + esc(b.game) + '</span>' : '') + '</td><td>' + b.qty + '</td><td>' + (b.paid ? money(b.total) : '<span class="muted">' + money(b.total) + (b.approval === 'pending' ? ' if approved' : b.approval === 'declined' ? '' : ' due') + '</span>') + '</td><td>' + fmtD(b.when) + '</td>' +
          '<td>' + aoStatus(b) + (b.note ? '<div class="xs muted">For: ' + esc(b.note) + '</div>' : '') + ((b.log || []).length ? '<div class="xs muted">Taken ' + esc(b.log.map(function (l) { return fmtD(l.date); }).join(', ')) + '</div>' : '') + '</td>' +
          '<td><div class="row row-wrap">' + (b.approval === 'pending' ? '<button type="button" class="btn btn-sm btn-primary" data-act="ao-approve" data-id="' + b.id + '">Approve</button><button type="button" class="btn btn-sm" data-act="ao-decline" data-id="' + b.id + '">Decline</button>' : b.approval === 'declined' ? '' : !b.paid ? '<button type="button" class="btn btn-sm" data-act="ao-markpaid" data-id="' + b.id + '">Mark paid</button>' : aoLeft(b) > 0 && b.take ? '<button type="button" class="btn btn-sm" data-act="ao-take" data-id="' + b.id + '">Mark one taken</button>' : '') + '</div></td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="muted mt8">No add-ons sold yet. Hunters buy them from their portal, or request them when they apply.</p>') + '</div>' +
    '<div class="card mt16"><div class="row between row-wrap"><h3>What hunters can buy</h3><span class="small muted">Shown on your listing and in every hunter portal</span></div>' +
    (cat.length ? '<div class="tblwrap mt8"><table class="tbl"><thead><tr><th>Add-on</th><th>Price</th><th>Most per hunter</th><th>Approval</th><th>On sale</th></tr></thead><tbody>' + cat.map(function (a) {
      return '<tr><td><strong>' + esc(a.name) + '</strong>' + (a.game && a.game.length ? ' <span class="chip chip-exotic ao-game">' + esc(a.game.join(', ')) + '</span>' : '') + '<div class="xs muted">' + esc(a.desc) + '</div></td>' +
        '<td><label class="sr" for="aop-' + a.id + '">Price for ' + esc(a.name) + '</label><input id="aop-' + a.id + '" type="number" min="0" step="50" value="' + a.price + '" data-chg="ao-cat" data-k="price" data-aid="' + a.id + '" style="width:110px"> <span class="xs muted">' + esc((AO_UNIT[a.unit] || '').trim()) + '</span></td>' +
        '<td><label class="sr" for="aom-' + a.id + '">Most per hunter for ' + esc(a.name) + '</label><select id="aom-' + a.id + '" data-chg="ao-cat" data-k="max" data-aid="' + a.id + '" style="width:80px">' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<option' + (n === a.max ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></td>' +
        '<td><label class="check"><input type="checkbox" data-chg="ao-cat" data-k="approval" data-aid="' + a.id + '"' + (a.approval ? ' checked' : '') + '> I approve each one</label></td><td><label class="check"><input type="checkbox" data-chg="ao-cat" data-k="active" data-aid="' + a.id + '"' + (a.active !== false ? ' checked' : '') + '> On sale</label></td></tr>';
    }).join('') + '</tbody></table></div>' : '<p class="muted mt8">Nothing for sale yet. Add your first add-on below.</p>') +
    (preset.length ? '<div class="row row-wrap mt16"><label class="sr" for="aoPreset">Add an add-on</label><select id="aoPreset" style="width:auto;min-width:240px">' + preset.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + ' · ' + money(p.price) + (AO_UNIT[p.unit] || '') + '</option>'; }).join('') + '</select><button type="button" class="btn" data-act="ao-add">' + ic('plus', 16) + ' Add to my list</button></div>' : '') +
    '<p class="xs muted mt8 mb0">Prices here are sample numbers. Set what each add-on costs for your property. Hunters buy by the animal, tag or pass and the right is prepaid for the season.</p></div>';
};
A.ACT['ao-filter'] = function (t) { A.S.aoFilter = t.dataset.id; A.render(false); };
A.CHG['ao-cat'] = function (t) {
  const a = aoCat().filter(function (x) { return x.id === t.dataset.aid; })[0]; if (!a) return;
  const k = t.dataset.k; a[k] = (k === 'active' || k === 'approval') ? t.checked : (parseInt(t.value, 10) || 0); A.render(false);
};
A.ACT['ao-add'] = function () {
  const id = A.val('aoPreset'), p = AO_PRESETS.filter(function (x) { return x.id === id; })[0]; if (!p) return;
  aoCat().push(Object.assign({}, p, { active: true })); A.render(false); A.toast(p.name + ' added. It now shows on your listing and in hunter portals.');
};
A.ACT['ao-take'] = function (t) {
  const b = aoBuys().filter(function (x) { return x.id === t.dataset.id; })[0]; if (!b || aoLeft(b) <= 0) return;
  b.used = (b.used || 0) + 1; (b.log = b.log || []).push({ date: TODAY_S, qty: 1 });
  A.log(aoMemberName(b.mid) + ': ' + b.item + ' marked taken');
  if (b.mid === ME.id) A.notify('member', 'Harvests', 'Rene marked your ' + b.item.toLowerCase() + ' as taken', aoLeft(b) + ' of ' + b.qty + ' left on this add-on.', 'member-addons');
  A.render(false); A.toast(b.item + ' marked taken for ' + aoMemberName(b.mid) + '.');
};
A.ACT['ao-approve'] = function (t) {
  const b = aoBuys().filter(function (x) { return x.id === t.dataset.id; })[0]; if (!b) return;
  b.approval = 'approved'; A.log(b.item + ' approved for ' + aoMemberName(b.mid));
  if (b.mid === ME.id) A.notify('member', 'Requests', 'Approved: ' + b.item, 'Rene approved it. Pay ' + money(b.total) + ' on your Add-ons page to add it to your inventory.', 'member-addons');
  A.render(false); A.toast('Approved. ' + aoMemberName(b.mid) + ' can now pay ' + money(b.total) + ' to confirm it.');
};
A.ACT['ao-decline'] = function (t) {
  const b = aoBuys().filter(function (x) { return x.id === t.dataset.id; })[0]; if (!b) return;
  b.approval = 'declined'; b.reason = 'The manager declined this request.'; A.log(b.item + ' declined for ' + aoMemberName(b.mid));
  if (b.mid === ME.id) A.notify('member', 'Requests', 'Declined: ' + b.item, 'Nothing was charged. Message Rene if you want to talk it over.', 'member-addons');
  A.render(false); A.toast('Declined. Nothing was charged and the hunter is told.');
};
A.ACT['ao-markpaid'] = function (t) {
  const b = aoBuys().filter(function (x) { return x.id === t.dataset.id; })[0]; if (!b) return;
  b.paid = true; A.log(aoMemberName(b.mid) + ' paid ' + money(b.total) + ' for ' + b.item); A.render(false); A.toast('Marked paid. ' + aoMemberName(b.mid) + ' now holds ' + b.item.toLowerCase() + '.');
};

/* Members page: show each member's add-ons. */
const _mgrMembers = mgrMembers;
mgrMembers = function () {
  let h = _mgrMembers();
  if (!aoBuys().length) return h;
  h = h.replace('<th>Dues</th>', '<th>Dues</th><th>Add-ons</th>');
  const ids = A.S.members.map(function (m) { return m.id; });
  let i = 0;
  h = h.replace(/(<td>Individual · since \d+<\/td><td>\$[\d,]+<\/td>)/g, function (m0) { const mid = ids[i++]; return m0.replace(/(<td>\$[\d,]+<\/td>)$/, '$1<td>' + aoChips(mid) + '</td>'); });
  return h;
};
A.views.manager.members = function () { return mgrMembers(); };

/* Applications: add-ons the hunter chose carry to the manager and become unpaid items when the application is approved. */
const _approveAO = A.ACT.approve;
A.ACT.approve = function (t) {
  const S = A.S, a = S.apps.filter(function (x) { return x.id === t.dataset.id; })[0], n0 = S.members.length;
  _approveAO(t);
  if (a && a.addonSel && S.members.length > n0) {
    const mid = S.members[S.members.length - 1].id;
    a.addonSel.forEach(function (s) { const c = aoCat().filter(function (x) { return x.id === s.aid; })[0]; if (c) aoBuys().push(aoBuyRecord(mid, c, s.qty, false)); });
    A.render(false);
  }
};

/* The manager's own listing carries the price list. */
const _ownListingAO = ownListing;
ownListing = function () { const l = _ownListingAO(); l.addons = aoCat().filter(function (a) { return a.active !== false; }).map(function (a) { return Object.assign({}, a); }); return l; };

/* ---------- sample data: Dos Arroyos ---------- */
(function () {
  const baseSeed = SEED;
  SEED = function () {
    const s = baseSeed(), pick = function (id, over) { return Object.assign({}, AO_PRESETS.filter(function (p) { return p.id === id; })[0], { active: true }, over || {}); };
    s.ranch.addons = [pick('axisb'), pick('axisd'), pick('blackbuck'), pick('doe'), pick('gdoe'), pick('cull')];
    const mk = function (id, mid, name, aid, qty, when, used, log) { const a = s.ranch.addons.filter(function (x) { return x.id === aid; })[0]; return { id: id, mid: mid, name: name, aid: aid, item: a.name, game: (a.game || [])[0] || '', take: a.take != null ? a.take : (a.game || [])[0] || '', qty: qty, unit: a.price, total: a.price * qty, when: when, used: used, paid: true, log: log || [] }; };
    s.addonBuys = [
      mk('ab1', 'm2', 'Marcus Delgado', 'blackbuck', 1, '2026-11-12', 0),
      mk('ab2', 'm3', 'Tom Hartley', 'axisb', 2, '2026-10-30', 1, [{ date: '2026-11-21', qty: 1 }]),
      mk('ab3', 'm1', 'Alex Rivera', 'axisd', 2, '2026-11-18', 0),
      mk('ab4', 'm6', 'Priya Nair', 'doe', 2, '2026-11-05', 0),
      mk('ab5', 'm7', 'Wes Calloway', 'axisb', 1, '2026-11-22', 0)
    ];
    /* Requests that need the manager: a guest's cull buck (waiting) and a guest's doe (approved, not paid yet). */
    const rq = function (id, mid, name, aid, qty, when, state, note) { const b = mk(id, mid, name, aid, qty, when, 0); b.paid = false; b.approval = state; b.note = note; return b; };
    s.addonBuys.push(rq('ab6', 'm3', 'Tom Hartley', 'cull', 1, '2026-11-24', 'pending', 'My brother Mike, first deer hunt, wants a mature cull buck'));
    s.addonBuys.push(rq('ab7', 'm1', 'Alex Rivera', 'gdoe', 1, '2026-11-23', 'approved', 'Chris, my brother-in-law, hunting with me Dec 12'));
    s.aoCart = {}; s.aoFilter = 'all';
    return s;
  };
})();
