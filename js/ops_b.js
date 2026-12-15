/* Operations features, part 2: harvest log and reports, expenses and budget, ranch board, cleaning requests, dashboards. */

const CLEAN_SERVICES = [
  { id: 'lodge', name: 'Lodge turnover clean', price: 85, desc: 'Kitchen, bathrooms, floors and bedding reset after your stay.' },
  { id: 'shed', name: 'Skinning shed wash-down', price: 60, desc: 'Hose-down, sanitize tables and haul away scraps.' },
  { id: 'linen', name: 'Linen and towel refresh', price: 40, desc: 'Fresh sheets and towels for the next group.' }
];
const EXP_CATS = ['Feed and protein', 'Feeder and blind repairs', 'Property taxes', 'Insurance', 'Utilities', 'Lodge supplies and cleaning'];

(function () {
  const baseSeed = SEED;
  SEED = function () {
    const s = baseSeed();
    s.harvests = [
      { id: 'h1', mid: 'm2', date: '2026-11-07', species: 'Whitetail', qty: 1, detail: 'Buck, 8 point', stand: 'p1' },
      { id: 'h2', mid: 'm3', date: '2026-11-08', species: 'Whitetail', qty: 1, detail: 'Doe', stand: 'p2' },
      { id: 'h3', mid: 'm7', date: '2026-11-08', species: 'Whitetail', qty: 1, detail: 'Buck, 9 point', stand: 'p3' },
      { id: 'h4', mid: 'm5', date: '2026-11-10', species: 'Hog', qty: 2, detail: 'Two sows', stand: 'p4' },
      { id: 'h5', mid: 'm6', date: '2026-11-14', species: 'Whitetail', qty: 1, detail: 'Doe', stand: 'p5' },
      { id: 'h6', mid: 'm4', date: '2026-11-14', species: 'Hog', qty: 1, detail: 'Boar', stand: 'p4' },
      { id: 'h7', mid: 'm1', date: '2026-11-15', species: 'Whitetail', qty: 1, detail: 'Doe', stand: 'p2' },
      { id: 'h8', mid: 'm8', date: '2026-11-17', species: 'Dove', qty: 12, detail: 'Limit of 12', stand: 'any' },
      { id: 'h9', mid: 'm10', date: '2026-11-19', species: 'Javelina', qty: 1, detail: '', stand: 'p5' },
      { id: 'h10', mid: 'm11', date: '2026-11-21', species: 'Whitetail', qty: 1, detail: 'Buck, 7 point', stand: 'p3' },
      { id: 'h11', mid: 'm14', date: '2026-11-22', species: 'Hog', qty: 1, detail: 'Sow', stand: 'p4' }
    ];
    s.hFilter = 'all';
    s.expenses = [
      { id: 'e1', date: '2026-11-02', cat: 'Feed and protein', desc: 'Protein feed, 20 bags', amt: 1480, vendor: 'Hebbronville Feed & Supply' },
      { id: 'e2', date: '2026-10-14', cat: 'Feed and protein', desc: 'Protein feed, 28 bags', amt: 2100, vendor: 'Hebbronville Feed & Supply' },
      { id: 'e3', date: '2026-09-20', cat: 'Feed and protein', desc: 'Corn for feeders', amt: 1900, vendor: 'Hebbronville Feed & Supply' },
      { id: 'e4', date: '2026-08-30', cat: 'Feed and protein', desc: 'Food plot seed and fertilizer', amt: 1920, vendor: 'South Texas Seed Co.' },
      { id: 'e5', date: '2026-11-05', cat: 'Feeder and blind repairs', desc: 'Feeder motor replacements', amt: 640, vendor: 'Feeder Parts Direct' },
      { id: 'e6', date: '2026-10-02', cat: 'Feeder and blind repairs', desc: 'Lumber and hardware for two blinds', amt: 1250, vendor: 'Jim Hogg Lumber' },
      { id: 'e7', date: '2026-09-08', cat: 'Feeder and blind repairs', desc: 'Water well pump repair', amt: 1260, vendor: 'Brush Country Pump Service' },
      { id: 'e8', date: '2026-01-10', cat: 'Insurance', desc: 'Liability policy, annual premium', amt: 6500, vendor: 'Lone Star Ranch Insurance' },
      { id: 'e9', date: '2026-10-28', cat: 'Utilities', desc: 'Lodge electric and water, October', amt: 310, vendor: 'Co-op Electric' },
      { id: 'e10', date: '2026-09-28', cat: 'Utilities', desc: 'Lodge electric and water, September', amt: 350, vendor: 'Co-op Electric' },
      { id: 'e11', date: '2026-08-28', cat: 'Utilities', desc: 'Lodge electric and water, August', amt: 420, vendor: 'Co-op Electric' },
      { id: 'e12', date: '2026-07-28', cat: 'Utilities', desc: 'Lodge electric and water, July', amt: 520, vendor: 'Co-op Electric' },
      { id: 'e13', date: '2026-06-28', cat: 'Utilities', desc: 'Lodge electric and water, June', amt: 550, vendor: 'Co-op Electric' },
      { id: 'e14', date: '2026-10-20', cat: 'Lodge supplies and cleaning', desc: 'Paper goods, soap, trash bags', amt: 450, vendor: 'Hebbronville Feed & Supply' },
      { id: 'e15', date: '2026-09-15', cat: 'Lodge supplies and cleaning', desc: 'Mattress covers and linens', amt: 380, vendor: 'Home goods store' },
      { id: 'e16', date: '2026-08-12', cat: 'Lodge supplies and cleaning', desc: 'Deep clean before season', amt: 270, vendor: 'Rosa’s Property Cleaning' }
    ];
    s.budget = { 'Feed and protein': 12000, 'Feeder and blind repairs': 5000, 'Property taxes': 9000, 'Insurance': 6500, 'Utilities': 4000, 'Lodge supplies and cleaning': 3000 };
    s.msgs = [
      { id: 'b1', from: 'Wes Calloway', role: 'member', text: 'Heard a good buck on the east plot at dawn. The cameras should catch him this week.', when: 'Nov 24, 2026' },
      { id: 'b2', from: 'Rene Vargas', role: 'manager', text: 'Gate code changes Dec 1. I will send the new code to everyone the day before.', when: 'Nov 22, 2026' },
      { id: 'b3', from: 'Marcus Delgado', role: 'member', text: 'Anyone want to split a trailer load of protein feed for the east feeders?', when: 'Nov 21, 2026' },
      { id: 'b4', from: 'Priya Nair', role: 'member', text: 'Thanks to everyone who helped reset the South Tank blind last weekend.', when: 'Nov 16, 2026' }
    ];
    s.msgTab = 'ann';
    s.cleanings = [];
    s.cardOnFile = true;
    s.flags.harvest = false; s.flags.cleaning = false;
    return s;
  };
})();

function harvestTotals(list) {
  const t = {}; list.forEach(function (h) { t[h.species] = (t[h.species] || 0) + h.qty; });
  return Object.keys(t).map(function (k) { return [k, t[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
}
function barList(rows, total) {
  const max = rows.reduce(function (m, r) { return Math.max(m, r[1]); }, 1);
  return '<div class="bars">' + rows.map(function (r) { return '<div class="bar"><span class="bl">' + esc(r[0]) + '</span><span class="bt" aria-hidden="true"><i style="width:' + Math.round(r[1] / max * 100) + '%"></i></span><span class="bv">' + r[1] + '</span></div>'; }).join('') + '</div>';
}

/* ---------- member harvest log ---------- */
A.views.member.harvest = function () {
  const S = A.S, mine = S.harvests.filter(function (h) { return h.mid === ME.id; }), tot = harvestTotals(S.harvests);
  const standOpts = [['any', 'Walking or other']].concat(STAND_IDS.map(function (id) { return [id, standName(id)]; }));
  return pagehead('Harvest log', 'Record what you take so the property can manage the herd and the season.') +
    '<div class="grid2"><div class="card"><h3>Log a harvest</h3><div class="grid2" style="gap:12px;margin-top:8px"><div class="field"><label class="f" for="hDate">Date</label><input id="hDate" type="date" value="' + TODAY_S + '" max="' + TODAY_S + '"></div>' +
    '<div class="field"><label class="f" for="hSpecies">Species</label>' + sel('hSpecies', SPECIES.map(function (x) { return [x, x]; }), 'Whitetail') + '</div></div>' +
    '<div class="grid2" style="gap:12px"><div class="field"><label class="f" for="hQty">How many</label><input id="hQty" type="number" min="1" max="30" value="1"></div><div class="field"><label class="f" for="hStand">Where</label>' + sel('hStand', standOpts, 'any') + '</div></div>' +
    '<div class="field"><label class="f" for="hDetail">Details (optional)</label><input id="hDetail" type="text" placeholder="Buck, 8 point"></div>' +
    '<button type="button" class="btn btn-primary" data-act="harvest-save">' + ic('check', 16) + ' Save harvest</button></div>' +
    '<div class="card"><h3>Property totals, 2026-27 season</h3><p class="small muted">All hunters combined. Updated as harvests are logged.</p>' + barList(tot) + '</div></div>' +
    '<div class="card mt16"><h3>Your harvests</h3>' + (mine.length ? '<div class="tblwrap mt8"><table class="tbl"><thead><tr><th>Date</th><th>Species</th><th>Qty</th><th>Where</th><th>Details</th></tr></thead><tbody>' + mine.sort(function (a, b) { return a.date < b.date ? 1 : -1; }).map(function (h) { return '<tr><td>' + fmtD(h.date) + '</td><td>' + h.species + '</td><td>' + h.qty + '</td><td>' + standName(h.stand) + '</td><td class="muted">' + esc(h.detail) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted small mt8">No harvests logged yet this season.</p>') + '</div>';
};
A.ACT['harvest-save'] = function () {
  const S = A.S, d = A.val('hDate'), q = parseInt(A.val('hQty'), 10);
  if (!d || d > TODAY_S) { A.toast('Choose today or an earlier date.'); return; }
  if (!q || q < 1) { A.toast('Enter how many.'); return; }
  const sp = A.val('hSpecies'), st = A.val('hStand');
  S.harvests.push({ id: 'h' + Date.now(), mid: ME.id, date: d, species: sp, qty: q, detail: A.val('hDetail'), stand: st });
  A.flag('harvest'); A.log(ME.name + ' logged a harvest: ' + q + ' ' + sp);
  A.notify('manager', 'Harvests', ME.name + ' logged ' + q + ' ' + sp.toLowerCase(), standName(st) + ' on ' + fmtD(d) + (A.val('hDetail') ? '. ' + A.val('hDetail') + '.' : '.'), 'manager-harvest');
  A.render(false); A.toast('Harvest saved. The property manager’s report is updated.', 'See manager view', 'manager-harvest');
};

/* ---------- manager harvest report ---------- */
A.views.manager.harvest = function () {
  const S = A.S, f = S.hFilter, all = S.harvests, list = all.filter(function (h) { return f === 'all' || h.species === f; });
  const tot = harvestTotals(list), sum = list.reduce(function (s, h) { return s + h.qty; }, 0);
  const byStand = {}; list.forEach(function (h) { const n = standName(h.stand); byStand[n] = (byStand[n] || 0) + h.qty; });
  const stands = Object.keys(byStand).map(function (k) { return [k, byStand[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 6);
  const byMem = {}; list.forEach(function (h) { byMem[h.mid] = (byMem[h.mid] || 0) + h.qty; });
  const hunters = Object.keys(byMem).length, species = ['all'].concat(harvestTotals(all).map(function (x) { return x[0]; }));
  return pagehead('Harvest reports', '2026-27 season. Totals by species, stand and hunter, from what hunters log.', '<button type="button" class="btn btn-sm" data-act="harvest-copy">' + ic('file', 14) + ' Copy summary</button>') +
    '<div class="tabs" role="group" aria-label="Filter by species">' + species.map(function (x) { return '<button type="button" data-act="h-filter" data-id="' + x + '" aria-pressed="' + (f === x) + '">' + (x === 'all' ? 'All game' : x) + '</button>'; }).join('') + '</div>' +
    '<div class="kpis"><div class="kpi"><div class="k">Harvested</div><div class="v">' + sum + '</div><div class="s">' + list.length + ' log entries</div></div><div class="kpi"><div class="k">Hunters hunting</div><div class="v">' + hunters + '</div><div class="s">of ' + S.members.length + ' hunters</div></div>' +
    '<div class="kpi"><div class="k">Top stand</div><div class="v" style="font-size:20px;padding-top:6px">' + (stands[0] ? esc(stands[0][0]) : 'None') + '</div><div class="s">' + (stands[0] ? stands[0][1] + ' harvested' : '') + '</div></div>' +
    '<div class="kpi"><div class="k">Last logged</div><div class="v" style="font-size:20px;padding-top:6px">' + (list.length ? fmtD(list.map(function (h) { return h.date; }).sort().pop()) : 'None') + '</div><div class="s">&nbsp;</div></div></div>' +
    '<div class="grid2"><div class="card"><h3>By species</h3>' + barList(tot) + '</div><div class="card"><h3>By stand</h3>' + barList(stands) + '</div></div>' +
    '<div class="card mt16"><h3>All entries</h3><div class="tblwrap mt8"><table class="tbl"><thead><tr><th>Date</th><th>Hunter</th><th>Species</th><th>Qty</th><th>Stand</th><th>Details</th></tr></thead><tbody>' +
    list.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).map(function (h) { return '<tr><td>' + fmtD(h.date) + '</td><td>' + esc(memName(h.mid)) + '</td><td>' + h.species + '</td><td>' + h.qty + '</td><td>' + standName(h.stand) + '</td><td class="muted">' + esc(h.detail) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
};
A.ACT['h-filter'] = function (t) { A.S.hFilter = t.dataset.id; A.render(false); };
A.ACT['harvest-copy'] = function () {
  const S = A.S, tot = harvestTotals(S.harvests), txt = 'Dos Arroyos Ranch, 2026-27 harvest summary: ' + tot.map(function (r) { return r[1] + ' ' + r[0].toLowerCase(); }).join(', ') + '.';
  try { navigator.clipboard.writeText(txt).then(function () { A.toast('Summary copied.'); }, function () { A.toast(txt); }); } catch (e) { A.toast(txt); }
};

/* ---------- manager expenses and budget ---------- */
function spentBy(cat) { return A.S.expenses.filter(function (e) { return e.cat === cat; }).reduce(function (s, e) { return s + e.amt; }, 0); }
A.views.manager.expenses = function () {
  const S = A.S, d = duesStats(), spent = S.expenses.reduce(function (s, e) { return s + e.amt; }, 0), budget = EXP_CATS.reduce(function (s, c) { return s + (S.budget[c] || 0); }, 0), n = S.members.length;
  return pagehead('Expenses and budget', 'Track what the property spends against the budget, and what it costs per hunter.', '<button type="button" class="btn btn-primary" data-act="exp-new">' + ic('plus', 16) + ' Add expense</button>') +
    '<div class="kpis"><div class="kpi"><div class="k">Spent this year</div><div class="v">' + money(spent) + '</div><div class="meter mt8" aria-hidden="true"><i style="width:' + Math.min(100, Math.round(spent / budget * 100)) + '%"></i></div><div class="s mt8">' + Math.round(spent / budget * 100) + '% of ' + money(budget) + ' budget</div></div>' +
    '<div class="kpi"><div class="k">Budget remaining</div><div class="v">' + money(Math.max(0, budget - spent)) + '</div><div class="s">' + (spent > budget ? 'Over budget' : 'Still available') + '</div></div>' +
    '<div class="kpi"><div class="k">Cost per hunter</div><div class="v">' + money(spent / n) + '</div><div class="s">' + n + ' hunters so far</div></div>' +
    '<div class="kpi"><div class="k">Dues collected</div><div class="v">' + money(d.collected) + '</div><div class="s">' + (d.collected >= spent ? 'Covers spending to date' : 'Behind spending by ' + money(spent - d.collected)) + '</div></div></div>' +
    '<div class="card"><h3>Budget by category</h3><p class="small muted">Edit a budget amount and the bars update.</p><div class="tblwrap mt8"><table class="tbl"><thead><tr><th>Category</th><th>Budget</th><th>Spent</th><th style="min-width:200px">Progress</th></tr></thead><tbody>' +
    EXP_CATS.map(function (c) {
      const b = S.budget[c] || 0, sp = spentBy(c), pct = b ? Math.round(sp / b * 100) : 0;
      return '<tr><td>' + c + '</td><td><input type="number" min="0" step="100" value="' + b + '" data-chg="budget" data-cat="' + c + '" style="width:110px;min-height:36px;padding:4px 8px" aria-label="Budget for ' + c + '"></td><td>' + money(sp) + '</td><td><div class="meter" aria-hidden="true"><i style="width:' + Math.min(100, pct) + '%;' + (sp > b ? 'background:var(--red)' : '') + '"></i></div><div class="xs muted mt8">' + (sp > b ? 'Over by ' + money(sp - b) : pct + '% used') + '</div></td></tr>';
    }).join('') + '</tbody></table></div></div>' +
    '<div class="card mt16"><h3>Recent expenses</h3><div class="tblwrap mt8"><table class="tbl"><thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Vendor</th><th>Amount</th></tr></thead><tbody>' +
    S.expenses.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 12).map(function (e) { return '<tr><td>' + fmtD(e.date) + '</td><td>' + e.cat + '</td><td>' + esc(e.desc) + '</td><td class="muted">' + esc(e.vendor) + '</td><td>' + money(e.amt) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
};
A.CHG.budget = function (t) { A.S.budget[t.dataset.cat] = Math.max(0, parseInt(t.value, 10) || 0); A.render(false); };
A.modals.exp = function () {
  return { html: '<h3 id="mtitle">Add an expense</h3>' +
    '<div class="field mt8"><label class="f" for="xDesc">Description</label><input id="xDesc" type="text" placeholder="Protein feed, 20 bags"></div>' +
    '<div class="grid2" style="gap:12px"><div class="field"><label class="f" for="xAmt">Amount ($)</label><input id="xAmt" type="number" min="1" step="1" placeholder="0"></div><div class="field"><label class="f" for="xDate">Date</label><input id="xDate" type="date" value="' + TODAY_S + '"></div></div>' +
    '<div class="field"><label class="f" for="xCat">Category</label>' + sel('xCat', EXP_CATS.map(function (c) { return [c, c]; }), 'Feed and protein') + '</div>' +
    '<div class="field"><label class="f" for="xVendor">Vendor (optional)</label><input id="xVendor" type="text"></div>' +
    '<div class="row"><button type="button" class="btn btn-primary" data-act="exp-save">Save expense</button><button type="button" class="btn" data-act="close-modal">Cancel</button></div>' };
};
A.ACT['exp-new'] = function () { A.openModal('exp'); };
A.ACT['exp-save'] = function () {
  const desc = A.val('xDesc'), amt = parseInt(A.val('xAmt'), 10);
  if (!desc || !amt || amt < 1) { A.toast('Add a description and an amount.'); return; }
  A.S.expenses.push({ id: 'e' + Date.now(), date: A.val('xDate') || TODAY_S, cat: A.val('xCat'), desc: desc, amt: amt, vendor: A.val('xVendor') || 'Not listed' });
  A.log('Expense added: ' + desc + ' (' + money(amt) + ')'); A.S.modal = null; A.render(false); A.toast('Expense saved.');
};

/* ---------- ranch board (messages) ---------- */
function boardCard(who) {
  const S = A.S;
  return '<div class="card"><h3>Property board</h3><p class="small muted">A shared message board for hunters and the manager. Posting notifies the other side.</p>' +
    '<div class="field mt8"><label class="f" for="bdText">Write a message</label><textarea id="bdText" style="min-height:72px" placeholder="Share a sighting, offer a ride, ask a question"></textarea></div>' +
    '<button type="button" class="btn btn-primary btn-sm" data-act="board-post" data-id="' + who + '">' + ic('paper', 14) + ' Post message</button>' +
    '<ul class="feed mt16">' + S.msgs.map(function (m) { return '<li><span class="avatar" aria-hidden="true" style="width:34px;height:34px;font-size:12px">' + initials(m.from) + '</span><div class="grow"><strong>' + esc(m.from) + '</strong> ' + (m.role === 'manager' ? '<span class="badge b-info">Manager</span>' : '') + '<span class="small muted"> · ' + esc(m.when) + '</span><p class="mt8 mb0">' + esc(m.text) + '</p></div></li>'; }).join('') + '</ul></div>';
}
A.ACT['board-post'] = function (t) {
  const v = A.val('bdText'), who = t.dataset.id; if (!v) { A.toast('Write a message first.'); return; }
  A.S.msgs.unshift({ id: 'b' + Date.now(), from: who === 'manager' ? 'Rene Vargas' : ME.name, role: who, text: v, when: 'Just now' });
  A.notify(who === 'manager' ? 'member' : 'manager', 'Messages and announcements', (who === 'manager' ? 'Rene Vargas' : ME.name) + ' posted on the property board', v.length > 90 ? v.slice(0, 90) + '…' : v, who === 'manager' ? 'member-messages' : 'manager-announcements');
  A.render(false); A.toast('Message posted to the property board.');
};
A.views.member.messages = function () {
  const t = A.S.msgTab, tab = function (id, label) { return '<button type="button" data-act="msg-tab" data-id="' + id + '" aria-pressed="' + (t === id) + '">' + label + '</button>'; };
  const unread = A.S.announcements.filter(function (a) { return a.isNew; }).length;
  return pagehead('Messages', 'Announcements from the manager and the hunter message board.', t === 'ann' ? '<button type="button" class="btn btn-sm" data-act="read-all">Mark all read</button>' : '') +
    '<div class="tabs" role="group" aria-label="Message type">' + tab('ann', 'Announcements' + (unread ? ' (' + unread + ' new)' : '')) + tab('board', 'Property board') + '</div>' +
    (t === 'ann' ? A.S.announcements.map(function (a) { return '<div class="card"><div class="row between row-wrap"><h3>' + esc(a.title) + '</h3>' + (a.isNew ? '<span class="badge b-warn">New</span>' : '') + '</div><div class="small muted">' + esc(a.when) + ' · Rene Vargas</div><p class="mt8 mb0">' + esc(a.body) + '</p></div>'; }).join('') : boardCard('member'));
};
A.views.member.announcements = function () { A.S.msgTab = 'ann'; return A.views.member.messages(); };
A.ACT['msg-tab'] = function (t) { A.S.msgTab = t.dataset.id; A.render(false); };
A.views.manager.announcements = function () { return mgrAnnouncements().replace('Announcements</h2>', 'Announcements and messages</h2>') + '<div class="mt16">' + boardCard('manager') + '</div>'; };

/* ---------- member services: cleaning on one tap ---------- */
function cleanStatus(c) {
  const m = { requested: ['b-warn', 'Requested'], scheduled: ['b-info', 'Crew confirmed'], done: ['b-ok', 'Done'] }[c.status];
  return '<span class="badge ' + m[0] + '">' + m[1] + '</span>';
}
A.views.member.services = function () {
  const S = A.S, mine = S.cleanings.filter(function (c) { return c.mid === ME.id; });
  return pagehead('Services', 'Request property services in one tap. Your request goes straight to the cleaning crew and the manager.') +
    '<div class="duecard"><div class="row between row-wrap"><div><h3>' + ic('broom', 20) + ' Need the lodge cleaned?</h3><p class="muted mb0">One tap, one confirmation. The crew is messaged right away and the manager is notified.</p></div>' +
    '<button type="button" class="btn btn-yellow" data-act="clean-open" data-id="lodge">' + ic('broom', 18) + ' Request cleaning</button></div></div>' +
    '<div class="grid2 mt16"><div class="card"><h3>Services you can request</h3><ul class="feed mt8">' + CLEAN_SERVICES.map(function (x) { return '<li><div class="grow"><strong>' + x.name + '</strong><div class="small muted">' + x.desc + '</div></div><div class="nowrap"><strong>' + money(x.price) + '</strong><div class="xs muted">sample price</div></div><button type="button" class="btn btn-sm" data-act="clean-open" data-id="' + x.id + '">Request</button></li>'; }).join('') + '</ul></div>' +
    '<div class="card"><h3>Payment method on file</h3>' + (S.cardOnFile ? '<div class="row mt8"><span class="avatar" aria-hidden="true">' + ic('card', 20) + '</span><div class="grow"><strong>Visa ending 4242</strong><div class="small muted">Sample card for the prototype. Optional: you can also pay later.</div></div></div><button type="button" class="btn btn-sm mt16" data-act="card-toggle">Remove card</button>' : '<p class="muted small mt8">No card on file. Add one to pay for services in one tap, or choose to pay later when you request.</p><button type="button" class="btn btn-primary btn-sm" data-act="card-toggle">' + ic('plus', 14) + ' Add sample card</button>') + '</div></div>' +
    '<div class="card mt16"><h3>Your requests</h3>' + (mine.length ? '<ul class="feed mt8">' + mine.map(function (c) { return '<li><div class="grow"><strong>' + esc(c.service) + '</strong> ' + cleanStatus(c) + '<div class="small muted">For ' + fmtD(c.date) + ' · ' + money(c.price) + ' · ' + (c.pay === 'card' ? 'paid with card on file' : 'billed to your account') + '</div>' + (c.notes ? '<div class="small">' + esc(c.notes) + '</div>' : '') + '</div></li>'; }).join('') + '</ul>' : '<p class="muted small mt8">No requests yet.</p>') + '</div>';
};
A.ACT['card-toggle'] = function () { A.S.cardOnFile = !A.S.cardOnFile; A.render(false); A.toast(A.S.cardOnFile ? 'Sample card added.' : 'Card removed.'); };
A.modals.clean = function (d) {
  const S = A.S, svc = CLEAN_SERVICES.filter(function (x) { return x.id === d.id; })[0] || CLEAN_SERVICES[0], mine = S.visits.filter(function (v) { return v.mid === ME.id && v.date >= TODAY_S; })[0];
  const dflt = mine ? addDays(mine.date, mine.days) : addDays(TODAY_S, 3);
  return { html: '<h3 id="mtitle">Confirm cleaning request</h3><p class="muted">Review and confirm. The cleaning crew is messaged as soon as you confirm.</p>' +
    '<div class="field"><label class="f" for="clSvc">Service</label>' + sel('clSvc', CLEAN_SERVICES.map(function (x) { return [x.id, x.name + ' · ' + money(x.price)]; }), svc.id) + '</div>' +
    '<div class="field"><label class="f" for="clDate">Clean on or after</label><input id="clDate" type="date" value="' + dflt + '" min="' + TODAY_S + '"></div>' +
    '<div class="field"><label class="f" for="clNotes">Note for the crew (optional)</label><input id="clNotes" type="text" placeholder="Extra trash to haul, ice machine needs cleaning"></div>' +
    '<fieldset style="border:0;padding:0;margin:8px 0 0"><legend class="f" style="font-weight:700;font-size:14px">Payment (optional)</legend>' +
    '<label class="check"><input type="radio" name="clPay" value="card"' + (S.cardOnFile ? ' checked' : ' disabled') + '> ' + ic('card', 18) + ' Pay now with card on file' + (S.cardOnFile ? ' (Visa ending 4242)' : ' (none on file)') + '</label>' +
    '<label class="check"><input type="radio" name="clPay" value="later"' + (S.cardOnFile ? '' : ' checked') + '> ' + ic('receipt', 18) + ' Bill to my account, pay later</label></fieldset>' +
    '<div class="note note-blue mt16">' + ic('info', 18) + '<span>Prototype only. No message is sent and no card is charged. Prices are samples; the property will set its own.</span></div>' +
    '<div class="row mt16"><button type="button" class="btn btn-primary" data-act="clean-confirm">' + ic('check', 16) + ' Confirm and message the crew</button><button type="button" class="btn" data-act="close-modal">Cancel</button></div>' };
};
A.ACT['clean-open'] = function (t) { A.openModal('clean', { id: t.dataset.id }); };
A.ACT['clean-confirm'] = function () {
  const S = A.S, svc = CLEAN_SERVICES.filter(function (x) { return x.id === A.val('clSvc'); })[0], date = A.val('clDate'), r = document.querySelector('input[name="clPay"]:checked');
  if (!date || date < TODAY_S) { A.toast('Choose today or a future date.'); return; }
  const pay = r ? r.value : 'later';
  S.cleanings.unshift({ id: 'c' + Date.now(), mid: ME.id, service: svc.name, price: svc.price, date: date, notes: A.val('clNotes'), pay: pay, status: 'requested' });
  A.flag('cleaning'); A.log(ME.name + ' requested: ' + svc.name);
  A.notify('manager', 'Service requests', ME.name + ' requested a ' + svc.name.toLowerCase(), 'On or after ' + fmtD(date) + '. ' + (pay === 'card' ? 'Paid with card on file (' + money(svc.price) + ').' : 'Billed to the hunter’s account (' + money(svc.price) + ').'), 'manager-requests');
  S.modal = null; A.render(false); A.toast('Request sent to the cleaning crew' + (pay === 'card' ? ' and ' + money(svc.price) + ' paid with your card on file.' : '.'), 'See manager view', 'manager-requests');
};

/* ---------- manager Requests: guest passes and service requests ---------- */
function pendingRequests() { return A.S.guests.filter(function (g) { return g.status === 'pending'; }).length + A.S.cleanings.filter(function (c) { return c.status === 'requested'; }).length; }
A.views.manager.requests = function () {
  const S = A.S;
  return pagehead('Requests', 'Approve guest passes and manage service requests from hunters.') +
    '<div class="card"><h3>Guest passes</h3>' + (S.guests.length ? '<ul class="feed mt8">' + S.guests.map(function (g) {
      return '<li><span class="avatar" aria-hidden="true" style="width:34px;height:34px;font-size:12px">' + initials(g.guest) + '</span><div class="grow"><strong>' + esc(g.guest) + '</strong> <span class="muted small">guest of ' + esc(memName(g.mid)) + '</span><div class="small muted">' + fmtD(g.date) + ' · ' + g.days + ' day' + (g.days > 1 ? 's' : '') + (g.note ? ' · ' + esc(g.note) : '') + '</div><div class="mt8">' + guestStatus(g) + '</div></div>' +
        (g.status === 'pending' ? '<div class="row row-wrap"><button type="button" class="btn btn-primary btn-sm" data-act="guest-decide" data-v="approve" data-id="' + g.id + '">' + ic('check', 14) + ' Approve</button><button type="button" class="btn btn-sm" data-act="guest-decide" data-v="deny" data-id="' + g.id + '">Decline</button></div>' : '') + '</li>';
    }).join('') + '</ul>' : '<p class="muted small mt8">No guest passes requested.</p>') + '</div>' +
    '<div class="card mt16"><h3>Cleaning and service requests</h3>' + (S.cleanings.length ? '<ul class="feed mt8">' + S.cleanings.map(function (c) {
      return '<li><span class="avatar" aria-hidden="true">' + ic('broom', 18) + '</span><div class="grow"><strong>' + esc(c.service) + '</strong> <span class="muted small">for ' + esc(memName(c.mid)) + '</span> ' + cleanStatus(c) + '<div class="small muted">On or after ' + fmtD(c.date) + ' · ' + money(c.price) + ' · ' + (c.pay === 'card' ? 'paid by card on file' : 'bill to account') + '</div>' + (c.notes ? '<div class="small">' + esc(c.notes) + '</div>' : '') + '</div>' +
        '<div class="row row-wrap">' + (c.status === 'requested' ? '<button type="button" class="btn btn-primary btn-sm" data-act="clean-step" data-id="' + c.id + '" data-v="scheduled">Confirm crew</button>' : c.status === 'scheduled' ? '<button type="button" class="btn btn-primary btn-sm" data-act="clean-step" data-id="' + c.id + '" data-v="done">Mark done</button>' : '') + '</div></li>';
    }).join('') + '</ul>' : '<p class="muted small mt8">No service requests yet. They appear here when a hunter requests cleaning.</p>') + '</div>';
};
A.ACT['clean-step'] = function (t) {
  const c = A.S.cleanings.filter(function (x) { return x.id === t.dataset.id; })[0]; c.status = t.dataset.v;
  if (c.mid === ME.id) A.notify('member', 'Service requests', t.dataset.v === 'scheduled' ? 'Your cleaning is confirmed' : 'Your cleaning is done', c.service + (t.dataset.v === 'scheduled' ? ' will be done on or after ' + fmtD(c.date) + '.' : ' is finished and the lodge is ready.'), 'member-services');
  A.render(false); A.toast(t.dataset.v === 'scheduled' ? 'Crew confirmed. The hunter was notified.' : 'Marked done. The hunter was notified.');
};

/* ---------- dashboards ---------- */
function myTasks() {
  const out = []; A.S.workdays.forEach(function (w) { w.tasks.forEach(function (t) { if (t.who === ME.id) out.push({ w: w, t: t }); }); }); return out;
}
A.CHG['mytask'] = function (t) {
  const w = A.S.workdays.filter(function (x) { return x.id === t.dataset.w; })[0], k = w.tasks.filter(function (x) { return x.id === t.dataset.t; })[0]; k.done = t.checked;
  if (t.checked) A.notify('manager', 'Work days and tasks', ME.name + ' finished a task', k.text + ' (' + w.title + ').', 'manager-workdays');
  A.render(false);
};
A.memHomeExtras = function () {
  const S = A.S, mine = checkedIn(ME.id), next = S.visits.filter(function (v) { return v.mid === ME.id && addDays(v.date, v.days - 1) >= TODAY_S; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
  const w = S.workdays.filter(function (x) { return x.date >= TODAY_S; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0], tasks = myTasks().filter(function (x) { return !x.t.done; });
  return '<div class="qa qa4 mt24"><button type="button" class="btn ' + (mine ? 'btn-primary' : '') + '" data-act="' + (mine ? 'checkout' : 'checkin-open') + '">' + ic(mine ? 'logout' : 'login', 18) + (mine ? ' Check out' : ' Check in') + '</button>' +
    '<button type="button" class="btn" data-act="visit-new">' + ic('calendar', 18) + ' Book a visit</button><button type="button" class="btn" data-act="go" data-id="member-harvest">' + ic('target', 18) + ' Log a harvest</button><button type="button" class="btn" data-act="clean-open" data-id="lodge">' + ic('broom', 18) + ' Request cleaning</button></div>' +
    '<div class="grid2 mt16"><div class="card"><h3>' + ic('calendar', 18) + ' Your next visit</h3>' + (next ? '<p class="mt8 mb0"><strong>' + fmtD(next.date) + '</strong> for ' + next.days + ' days<br><span class="muted">' + standName(next.stand) + (next.note ? ' · ' + esc(next.note) : '') + '</span></p><button type="button" class="btn btn-sm mt16" data-act="go" data-id="member-visits">Open calendar</button>' : '<p class="muted mt8">You have nothing scheduled.</p><button type="button" class="btn btn-sm" data-act="visit-new">Book a visit</button>') + '</div>' +
    onRanchHtml('member') + '</div>' +
    '<div class="grid2 mt16"><div class="card"><h3>' + ic('tool', 18) + ' Work days and your tasks</h3>' + (w ? '<p class="mt8"><strong>' + esc(w.title) + '</strong><br><span class="muted small">' + fmtLong(w.date) + ' · ' + w.time + '</span></p><div class="row"><span class="small">Are you coming?</span><button type="button" class="btn btn-sm' + (w.rsvp[ME.id] === 'yes' ? ' btn-primary' : '') + '" data-act="rsvp" data-id="' + w.id + '" data-v="yes">Yes</button><button type="button" class="btn btn-sm' + (w.rsvp[ME.id] === 'no' ? ' btn-primary' : '') + '" data-act="rsvp" data-id="' + w.id + '" data-v="no">No</button></div>' : '<p class="muted small mt8">No work days planned.</p>') +
    (tasks.length ? '<h4 class="mt16">Assigned to you</h4>' + tasks.map(function (x) { return '<label class="check"><input type="checkbox" data-chg="mytask" data-w="' + x.w.id + '" data-t="' + x.t.id + '"> ' + esc(x.t.text) + '</label>'; }).join('') : '') + '</div>' +
    '<div class="card"><h3>' + ic('chat', 18) + ' Property board</h3><ul class="feed mt8">' + S.msgs.slice(0, 2).map(function (m) { return '<li><div class="grow"><strong>' + esc(m.from) + '</strong> <span class="small muted">' + esc(m.when) + '</span><div class="small">' + esc(m.text) + '</div></div></li>'; }).join('') + '</ul><button type="button" class="btn btn-sm mt8" data-act="go" data-id="member-messages">Open messages</button></div></div>';
};
A.mgrDashExtras = function () {
  const S = A.S, spent = S.expenses.reduce(function (s, e) { return s + e.amt; }, 0), budget = EXP_CATS.reduce(function (s, c) { return s + (S.budget[c] || 0); }, 0);
  const week = S.visits.filter(function (v) { return addDays(v.date, v.days - 1) >= TODAY_S && v.date <= addDays(TODAY_S, 7); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  const w = S.workdays.filter(function (x) { return x.date >= TODAY_S; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
  const tot = harvestTotals(S.harvests), reqs = pendingRequests();
  return '<div class="grid2 mt16">' + onRanchHtml('manager') +
    '<div class="card"><div class="row between"><h3>' + ic('calendar', 18) + ' Coming this week</h3><button type="button" class="btn btn-ghost btn-sm" data-act="go" data-id="manager-roster">Roster ' + ic('arrow', 14) + '</button></div>' +
    (week.length ? '<ul class="feed mt8">' + week.slice(0, 5).map(function (v) { return '<li><span class="t">' + fmtD(v.date) + '</span><span><strong>' + esc(memName(v.mid)) + '</strong> · ' + standName(v.stand) + '</span></li>'; }).join('') + '</ul>' : '<p class="muted small mt8">No visits scheduled in the next 7 days.</p>') + '</div></div>' +
    '<div class="grid2 mt16"><div class="card"><div class="row between"><h3>' + ic('tool', 18) + ' Next work day</h3><button type="button" class="btn btn-ghost btn-sm" data-act="go" data-id="manager-workdays">Open ' + ic('arrow', 14) + '</button></div>' +
    (w ? '<p class="mt8 mb0"><strong>' + esc(w.title) + '</strong><br><span class="muted small">' + fmtLong(w.date) + ' · ' + w.time + '</span></p><div class="chips mt8"><span class="badge b-ok">' + rsvpCount(w).yes + ' going</span><span class="badge b-mute">' + w.tasks.filter(function (t) { return t.done; }).length + ' of ' + w.tasks.length + ' tasks done</span></div>' : '<p class="muted small mt8">No work days planned.</p>') + '</div>' +
    '<div class="card"><div class="row between"><h3>' + ic('chart', 18) + ' Season and budget</h3><button type="button" class="btn btn-ghost btn-sm" data-act="go" data-id="manager-harvest">Reports ' + ic('arrow', 14) + '</button></div>' +
    '<p class="mt8 mb0">' + (tot.length ? tot.slice(0, 3).map(function (r) { return '<strong>' + r[1] + '</strong> ' + r[0].toLowerCase(); }).join(' · ') : 'No harvests logged yet.') + '</p><div class="meter mt16" aria-hidden="true"><i style="width:' + Math.min(100, Math.round(spent / budget * 100)) + '%"></i></div><div class="small muted mt8">' + money(spent) + ' spent of ' + money(budget) + ' budget' + (reqs ? ' · <strong>' + reqs + ' request' + (reqs > 1 ? 's' : '') + ' waiting</strong>' : '') + '</div></div></div>';
};
A.views.manager.dashboard = function () { return mgrDashboard() + A.mgrDashExtras(); };

/* ---------- guided demo steps ---------- */
A.guideSteps.push(
  { k: 'checkedin', title: 'Hunter checks in to the property', sub: 'Pick a stand. The manager sees who is on the property and gets notified.', go: function () { A.S.visitTab = 'checkin'; return 'member-visits'; } },
  { k: 'harvest', title: 'Hunter logs a harvest', sub: 'It lands in the manager’s harvest report right away.', go: function () { return 'member-harvest'; } },
  { k: 'cleaning', title: 'Hunter requests cleaning in one tap', sub: 'Confirm, optionally pay with the card on file, and the crew is messaged.', go: function () { return 'member-services'; } },
  { k: 'notified', title: 'Manager reviews notifications', sub: 'Every request, payment and check-in shows up in the bell.', go: function () { return 'manager-notifications'; } }
);
