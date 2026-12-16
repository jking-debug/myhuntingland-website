/* Agent portal (prototype, sample data).
   Agents are lease middlemen: they bring hunters onto leases listed on MyHuntingLand and are paid a share of the
   placement fee MyHuntingLand already charges the lister. The lister pays nothing extra for an agent.
   Rules mirrored from the real app and database (the server decides; this page only shows it):
   - Placement fee: PRICING.placementPct of first-season dues, PRICING.placementRenewalPct of each renewal.
   - The agent gets PRICING.agentSharePct of that fee, payable PRICING.agentHoldDays after the dues are collected.
   - Agents never see a lister's or hunter's phone or email. Invites go out from MyHuntingLand.
   - MyHuntingLand never writes leases. The hunter signs the lister's own lease on the platform. */

/* Rates live in PRICING (onboard.js): placementPct, placementRenewalPct, agentSharePct, agentHoldDays. */
const AG_FIRST = function () { return PRICING.placementPct * PRICING.agentSharePct / 100; };
const AG_RENEW = function () { return PRICING.placementRenewalPct * PRICING.agentSharePct / 100; };
const pctTxt = function (n) { return (Math.round(n * 10) / 10) + '%'; };

/* ---------- sample state ---------- */
(function () {
  const base = SEED;
  SEED = function () {
    const s = base();
    s.notifs = s.notifs || {}; s.notifs.agent = []; s.notifPrefs = s.notifPrefs || {}; s.notifPrefs.agent = { account: { email: true, text: false } };
    s.agentsAllowed = true;
    s.agent = {
      status: 'approved', name: 'Dave Montes', code: 'DAVE-4821', counties: 'La Salle, Webb, Dimmit',
      hunters: [
        { id: 'h1', name: 'Travis Hale', listing: 1, stage: 'paid', since: '2025-06-12' },
        { id: 'h2', name: 'Marcus Reyes', listing: 2, stage: 'lease_sent', since: '2026-10-30' },
        { id: 'h3', name: 'Cody Brandt', listing: 1, stage: 'applied', since: '2026-11-14' },
        { id: 'h4', name: 'Luis Ortega', listing: 3, stage: 'invited', since: '2026-11-21' }
      ],
      ledger: [
        { id: 'c1', who: 'Travis H.', ranch: 'Caliche Creek Ranch', season: 'first', year: 2025, dues: 4800, earned: '2025-06-20', paid: '2025-07-25' },
        { id: 'c2', who: 'Travis H.', ranch: 'Caliche Creek Ranch', season: 'renewal', year: 2026, dues: 4800, earned: '2026-11-10', paid: null }
      ]
    };
    return s;
  };
})();

const AG_STAGES = [
  ['invited', 'Invited'], ['signed_up', 'Signed up'], ['applied', 'Applied'], ['approved', 'Approved'],
  ['lease_sent', 'Lease sent'], ['lease_signed', 'Lease signed'], ['paid', 'Dues paid']
];
const agStageIx = function (k) { for (let i = 0; i < AG_STAGES.length; i++) if (AG_STAGES[i][0] === k) return i; return 0; };
const agRow = function (c) {
  const pct = c.season === 'first' ? PRICING.placementPct : PRICING.placementRenewalPct, fee = Math.round(c.dues * pct / 100);
  return { pct: pct, fee: fee, amt: Math.round(fee * PRICING.agentSharePct / 100), payable: addDays(c.earned, PRICING.agentHoldDays) };
};
const agLeases = function () { return allListings().filter(function (l) { return l.term && A.listingOpen(l) > 0 && !l.dayOnly; }); };

/* ---------- public page: Become an agent ---------- */
function viewAgentsPublic() {
  const ex = 4800, f1 = ex * PRICING.placementPct / 100, f2 = ex * PRICING.placementRenewalPct / 100;
  const a1 = f1 * PRICING.agentSharePct / 100, a2 = f2 * PRICING.agentSharePct / 100;
  const st = A.S.agent && A.S.agent.applied;
  const steps = [
    ['users', 'Apply as an agent', 'Your name, the counties you work and how you find hunters. Sign the agent terms by typing your name.'],
    ['shield', 'We review and approve you', 'MyHuntingLand approves each agent by hand. You hear back by email.'],
    ['mail', 'Send hunters a lease', 'Pick an open lease and enter the hunter\'s name and email. MyHuntingLand sends the invite with your name on it.'],
    ['file', 'The hunter applies and signs', 'They sign up, apply, and sign the lister\'s own lease on MyHuntingLand. You follow each step in your portal.'],
    ['dollar', 'You are paid when dues are paid', 'Your commission is earned when the hunter\'s dues are collected, and paid ' + PRICING.agentHoldDays + ' days later. It repeats each season they renew.']
  ].map(function (s, i) { return '<li class="mg-step"><span class="mg-n">' + (i + 1) + '</span><div class="mg-sb"><div class="row row-wrap" style="gap:10px"><span class="ico-sq">' + ic(s[0], 20) + '</span><h3>' + s[1] + '</h3></div><p class="muted">' + s[2] + '</p></div></li>'; }).join('');
  const faq = [
    ['Who pays me?', 'MyHuntingLand. Your commission is a share of the placement fee MyHuntingLand already charges the property. The property and the hunter pay nothing extra because of you.'],
    ['How much do I earn?', pctTxt(AG_FIRST()) + ' of the hunter\'s first-season dues, and ' + pctTxt(AG_RENEW()) + ' of the dues each season they renew. That is half of our ' + PRICING.placementPct + '% first-season and ' + PRICING.placementRenewalPct + '% renewal placement fee.'],
    ['When is a hunter mine?', 'When they create their hunter account from your invite link, within a year of the invite. Hunters who already have an account are not credited to anyone.'],
    ['Do I get the lister\'s or hunter\'s phone number?', 'No. Everyone talks through MyHuntingLand, and phone numbers, emails and links are removed from messages. That keeps the lease, the payments and your commission on the platform.'],
    ['Do I write the lease?', 'No. Nobody at MyHuntingLand writes leases. The hunter signs the property\'s own lease on the platform.'],
    ['Can a property opt out?', 'Yes. Each property chooses whether agents can send its lease. Only open leases that allow agents show in your portal.']
  ].map(function (q) { return '<details class="faq"><summary>' + q[0] + '</summary><p class="muted">' + q[1] + '</p></details>'; }).join('');
  const cta = st ? '<button type="button" class="btn btn-yellow btn-lg" data-act="go" data-id="agent-home">Open my agent portal</button>' : '<button type="button" class="btn btn-yellow btn-lg" data-act="ag-apply">Apply as an agent</button>';
  return '<main id="main"><section class="mg-hero mg-agents"><div class="wrap"><div class="kicker">For lease agents and hunting lease brokers</div><h1>Put hunters on leases. Get paid every season.</h1>' +
    '<p class="lead">Send hunters open leases from properties on MyHuntingLand. When their dues are paid, you earn ' + pctTxt(AG_FIRST()) + ' of the first season and ' + pctTxt(AG_RENEW()) + ' of every renewal.</p>' +
    '<div class="row row-wrap">' + cta + '</div><p class="small mg-sub">Free to join. Agents are approved by MyHuntingLand.</p></div></section>' +
    '<section class="wrap mg-how"><h2>How it works</h2><ol class="mg-steps mt16">' + steps + '</ol></section>' +
    '<section class="wrap mg-price"><h2>What you earn, for one hunter</h2><p class="muted">Example: a lease with ' + money(ex) + ' of yearly dues.</p>' +
    '<div class="tblwrap mt16"><table class="tbl"><thead><tr><th>Season</th><th>MyHuntingLand placement fee</th><th>Your share (' + PRICING.agentSharePct + '%)</th></tr></thead><tbody>' +
    '<tr><td><strong>First season</strong></td><td>' + PRICING.placementPct + '% = ' + money(f1) + '</td><td><strong>' + money(a1) + '</strong></td></tr>' +
    '<tr><td><strong>Each renewal</strong></td><td>' + PRICING.placementRenewalPct + '% = ' + money(f2) + '</td><td><strong>' + money(a2) + '</strong> a year</td></tr></tbody></table></div>' +
    '<p class="xs muted mt8">Paid ' + PRICING.agentHoldDays + ' days after the dues are collected. Placeholder rates until launch; final terms are in the agent agreement.</p></section>' +
    '<section class="wrap mg-faq"><h2>Questions from agents</h2><div class="mt16">' + faq + '</div></section></main>';
}

/* ---------- apply ---------- */
A.ACT['ag-apply'] = function () { A.openModal('agapply'); };
A.modals.agapply = function () {
  return { html: '<h3 id="mtitle">Apply as an agent</h3><p class="muted">MyHuntingLand reviews every agent. Prototype only: nothing is sent.</p>' +
    '<div class="field"><label class="f" for="ag-name">Your full name</label><input id="ag-name" type="text" autocomplete="name" value="Dave Montes"></div>' +
    '<div class="field"><label class="f" for="ag-cty">Counties you work</label><input id="ag-cty" type="text" value="La Salle, Webb, Dimmit"></div>' +
    '<div class="field"><label class="f" for="ag-how">How do you find hunters?</label><textarea id="ag-how" rows="3">Word of mouth, deer camps and my hunting club list.</textarea></div>' +
    '<div class="card mt8" style="max-height:140px;overflow:auto"><strong>Agent terms (draft, attorney review pending)</strong><p class="small muted">You introduce hunters to leases listed on MyHuntingLand. You do not write, change or sign leases for anyone. You do not ask for or share contact details to take a lease off the platform. Your commission is a share of the MyHuntingLand placement fee, earned when dues are collected and paid after ' + PRICING.agentHoldDays + ' days. MyHuntingLand can suspend an agent at any time, and unpaid commissions on hunters taken off the platform are void. You are responsible for any license your state requires.</p></div>' +
    '<div class="field mt8"><label class="f" for="ag-sign">Type your full name to sign</label><input id="ag-sign" type="text" autocomplete="off"></div>' +
    '<div id="ag-err" class="small err-t" role="alert"></div>' +
    '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-act="ag-apply-send">Sign and apply</button></div>' };
};
A.ACT['ag-apply-send'] = function () {
  const n = A.val('ag-name'), sg = A.val('ag-sign'), err = document.getElementById('ag-err');
  const bad = !n ? 'Enter your name.' : !A.val('ag-cty') ? 'Enter at least one county.' : sg.toLowerCase() !== n.toLowerCase() ? 'Type your name exactly as above to sign.' : '';
  if (bad) { if (err) err.textContent = bad; return; }
  const S = A.S; S.agent.name = n; S.agent.counties = A.val('ag-cty'); S.agent.status = 'pending'; S.agent.applied = true; S.modal = null;
  A.go('agent-home'); A.toast('Application sent. MyHuntingLand reviews it and emails you.');
};
A.ACT['ag-proto-approve'] = function () {
  A.S.agent.status = 'approved'; A.notify && A.notify('agent', 'account', 'You are approved', 'You can send hunters open leases now.', 'agent-properties');
  A.render(false); A.toast('Approved (prototype shortcut for the admin step).');
};

/* ---------- invite ---------- */
A.ACT['ag-invite'] = function (t) { A.openModal('aginvite', { id: t.dataset.id }); };
A.modals.aginvite = function (d) {
  const l = findListing(d.id);
  return { html: '<h3 id="mtitle">Send ' + esc(l ? l.name : 'this lease') + ' to a hunter</h3><p class="muted">MyHuntingLand emails the hunter a link with your name on it. When they create their account from it, they are yours for a year.</p>' +
    '<div class="field"><label class="f" for="ai-n">Hunter\'s name</label><input id="ai-n" type="text" autocomplete="off"></div>' +
    '<div class="field"><label class="f" for="ai-e">Hunter\'s email</label><input id="ai-e" type="email" autocomplete="off"></div>' +
    '<div id="ai-err" class="small err-t" role="alert"></div>' +
    '<p class="xs muted">While testing, every invite goes to josh@myhuntingland.com marked "test email".</p>' +
    '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-act="ag-invite-send" data-id="' + esc(String(d.id)) + '">Send invite</button></div>' };
};
A.ACT['ag-invite-send'] = function (t) {
  const n = A.val('ai-n'), e = A.val('ai-e'), err = document.getElementById('ai-err');
  const bad = !n ? 'Enter the hunter\'s name.' : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) ? 'Enter a valid email.' : '';
  if (bad) { if (err) err.textContent = bad; return; }
  const S = A.S; S.agent.hunters.unshift({ id: 'h' + Date.now(), name: n, listing: Number(t.dataset.id), stage: 'invited', since: TODAY_S });
  S.modal = null; A.render(false); A.toast('Invite sent to ' + n + '. Test mode: it went to josh@myhuntingland.com.', 'My hunters', 'agent-hunters');
};

/* ---------- portal pages ---------- */
const AG_NAV = [['home', 'Home', 'home'], ['properties', 'Properties', 'map'], ['hunters', 'My hunters', 'users'], ['earnings', 'Earnings', 'dollar'], ['terms', 'Agent terms', 'file']];
function agTotals() {
  const L = A.S.agent.ledger.map(function (c) { return [c, agRow(c)]; });
  const sum = function (f) { return L.filter(f).reduce(function (s, x) { return s + x[1].amt; }, 0); };
  return { paid: sum(function (x) { return x[0].paid; }), held: sum(function (x) { return !x[0].paid && x[1].payable > TODAY_S; }), due: sum(function (x) { return !x[0].paid && x[1].payable <= TODAY_S; }) };
}
function agRateCard() {
  return '<div class="card mt16"><h3>Your rate</h3><p class="mb0">' + pctTxt(AG_FIRST()) + ' of first-season dues, then ' + pctTxt(AG_RENEW()) + ' of each renewal, paid ' + PRICING.agentHoldDays + ' days after the hunter\'s dues are collected. MyHuntingLand pays you from its own placement fee (' + PRICING.placementPct + '% / ' + PRICING.placementRenewalPct + '%).</p></div>';
}
function agHome() {
  const g = A.S.agent;
  if (g.status === 'pending') return pagehead('Your application is in review', 'MyHuntingLand reviews every agent by hand. You get an email when you are approved.') +
    '<div class="card"><p>Counties: <strong>' + esc(g.counties) + '</strong></p><p class="small muted mb0">Agent terms signed by ' + esc(g.name) + '.</p>' +
    '<button type="button" class="btn btn-sm mt16" data-act="ag-proto-approve">Prototype: approve this agent</button></div>' + agRateCard();
  if (g.status === 'suspended') return pagehead('Your agent account is paused', 'Contact support@myhuntingland.com. Commissions already earned are still reviewed.');
  const t = agTotals(), nudge = g.hunters.filter(function (h) { return ['invited', 'signed_up', 'lease_sent'].indexOf(h.stage) >= 0; });
  const kp = '<div class="kpis"><div class="kpi"><div class="k">Paid to you</div><div class="v">' + money(t.paid) + '</div><div class="s">All time</div></div>' +
    '<div class="kpi"><div class="k">On hold</div><div class="v">' + money(t.held) + '</div><div class="s">Payable ' + PRICING.agentHoldDays + ' days after dues</div></div>' +
    '<div class="kpi"><div class="k">My hunters</div><div class="v">' + g.hunters.length + '</div><div class="s">' + g.hunters.filter(function (h) { return h.stage === 'paid'; }).length + ' on a lease</div></div>' +
    '<div class="kpi"><div class="k">Open leases</div><div class="v">' + agLeases().length + '</div><div class="s">You can send now</div></div></div>';
  const nd = '<div class="card mt16"><h3>Needs a nudge</h3>' + (nudge.length ? '<ul class="plain">' + nudge.map(function (h) { const l = findListing(h.listing); return '<li class="row between row-wrap" style="padding:8px 0;border-bottom:1px solid var(--line,#e5dccb)"><span><strong>' + esc(h.name) + '</strong> · ' + esc(l ? l.name : '') + '</span><span class="badge b-warn">' + AG_STAGES[agStageIx(h.stage)][1] + '</span></li>'; }).join('') + '</ul>' : '<p class="muted mb0">Nobody is stuck right now.</p>') + '</div>';
  return pagehead('Welcome back, ' + esc(firstName(g.name)), 'Your agent code is ' + esc(g.code) + '.', '<button type="button" class="btn btn-primary" data-act="go" data-id="agent-properties">' + ic('plus', 16) + ' Send a lease</button>') + kp + nd + agRateCard();
}
function agProperties() {
  const L = agLeases();
  const rows = L.map(function (l) {
    return '<div class="card mb16"><div class="row between row-wrap"><div><h3 class="mb0">' + esc(l.name) + '</h3><div class="small muted">' + esc(l.town) + ', TX · ' + (l.acres || '').toLocaleString() + ' acres · ' + A.listingOpen(l) + ' open of ' + (l.total || '?') + '</div>' +
      '<div class="small mt8">' + money(l.price) + ' a year · you earn ' + money(Math.round(l.price * AG_FIRST() / 100)) + ' first season, ' + money(Math.round(l.price * AG_RENEW() / 100)) + ' each renewal</div></div>' +
      '<div class="row"><button type="button" class="btn btn-ghost btn-sm" data-act="go" data-id="market-listing-' + l.id + '">View listing</button><button type="button" class="btn btn-primary btn-sm" data-act="ag-invite" data-id="' + l.id + '">' + ic('mail', 14) + ' Send to a hunter</button></div></div></div>';
  }).join('');
  return pagehead('Properties', 'Open leases whose properties allow MyHuntingLand agents. You never see the lister\'s contact details; everyone talks through MyHuntingLand.') + (rows || '<div class="card"><p class="muted mb0">No open leases allow agents right now.</p></div>');
}
function agHunters() {
  const H = A.S.agent.hunters;
  const rows = H.map(function (h) {
    const l = findListing(h.listing), ix = agStageIx(h.stage), pct = Math.round(ix / (AG_STAGES.length - 1) * 100);
    return '<tr><td><strong>' + esc(h.name) + '</strong><div class="small muted">Since ' + fmtD(h.since) + '</div></td><td>' + esc(l ? l.name : '') + '</td>' +
      '<td style="min-width:180px"><div class="small">' + AG_STAGES[ix][1] + '</div><div style="height:6px;background:#e9e0cf;border-radius:4px;margin-top:4px"><div style="height:6px;width:' + pct + '%;background:#7a5a2f;border-radius:4px"></div></div></td></tr>';
  }).join('');
  return pagehead('My hunters', 'Hunters who created their account from your invite. Their contact details stay private; you see where each one is.') +
    '<div class="card"><div class="tblwrap"><table class="tbl"><thead><tr><th>Hunter</th><th>Lease</th><th>Where they are</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
}
function agEarnings() {
  const t = agTotals(), L = A.S.agent.ledger;
  const rows = L.slice().reverse().map(function (c) {
    const r = agRow(c), st = c.paid ? '<span class="badge b-ok">Paid ' + fmtD(c.paid) + '</span>' : r.payable > TODAY_S ? '<span class="badge b-warn">On hold until ' + fmtD(r.payable) + '</span>' : '<span class="badge b-info">Payable</span>';
    return '<tr><td><strong>' + esc(c.who) + '</strong><div class="small muted">' + esc(c.ranch) + '</div></td><td>' + (c.season === 'first' ? 'First season' : 'Renewal') + ' ' + c.year + '</td><td>' + money(c.dues) + '</td><td>' + r.pct + '% = ' + money(r.fee) + '</td><td><strong>' + money(r.amt) + '</strong></td><td>' + st + '</td></tr>';
  }).join('');
  return pagehead('Earnings', 'Earned when a hunter\'s dues are collected. Paid ' + PRICING.agentHoldDays + ' days later.') +
    '<div class="kpis"><div class="kpi"><div class="k">Paid</div><div class="v">' + money(t.paid) + '</div></div><div class="kpi"><div class="k">On hold</div><div class="v">' + money(t.held) + '</div></div><div class="kpi"><div class="k">Payable now</div><div class="v">' + money(t.due) + '</div></div></div>' +
    '<div class="card mt16"><div class="tblwrap"><table class="tbl"><thead><tr><th>Hunter</th><th>Season</th><th>Dues</th><th>Placement fee</th><th>You (' + PRICING.agentSharePct + '%)</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="xs muted mt8">Payouts are made by MyHuntingLand by hand during testing. A commission is voided if the dues are refunded.</p></div>';
}
function agTerms() {
  return pagehead('Agent terms', 'Draft for attorney review. Signed by ' + esc(A.S.agent.name) + '.') +
    '<div class="card"><ol class="small"><li>You introduce hunters to leases listed on MyHuntingLand. You never write, change or sign a lease for anyone; the hunter signs the property\'s own lease on MyHuntingLand.</li>' +
    '<li>You do not ask for, share or use contact details to move a lease, a payment or a renewal off MyHuntingLand.</li>' +
    '<li>A hunter is credited to you when they create their account from your invite link within 365 days. Existing accounts are not credited.</li>' +
    '<li>Your commission is ' + PRICING.agentSharePct + '% of the MyHuntingLand placement fee: ' + PRICING.placementPct + '% of first-season dues and ' + PRICING.placementRenewalPct + '% of each renewal. It is earned when dues are collected and paid ' + PRICING.agentHoldDays + ' days later.</li>' +
    '<li>Refunded dues void the commission. MyHuntingLand can pause or end an agent account at any time.</li>' +
    '<li>You are responsible for any license or registration your state requires.</li></ol></div>';
}
function agentShell() {
  const S = A.S, g = S.agent, cur = A.route.split('-')[1] || 'home';
  const nav = g.status === 'approved' ? AG_NAV : [AG_NAV[0], AG_NAV[4]];
  const side = '<nav class="side" aria-label="Agent navigation"><div class="logo-row">' + logo(true) + '</div>' +
    '<div style="padding:0 12px 12px"><div style="color:#d8c7a3;font-size:12px;text-transform:uppercase;letter-spacing:.05em;font-weight:700">Agent</div><div style="color:#fff;font-weight:700">' + esc(g.name) + '</div></div>' +
    nav.map(function (n) { return '<button type="button" class="n" data-act="go" data-id="agent-' + n[0] + '"' + (cur === n[0] ? ' aria-current="page"' : '') + '>' + ic(n[2], 20) + ' ' + n[1] + '</button>'; }).join('') +
    '<button type="button" class="n acct-alt" data-act="go" data-id="market-search">' + ic('search', 16) + ' Marketplace</button>' +
    '<div class="who"><strong style="color:#fff">' + esc(g.name) + '</strong><br>' + (g.status === 'approved' ? 'Approved agent' : g.status === 'pending' ? 'In review' : 'Paused') + ' · ' + esc(g.counties) + '</div></nav>';
  const allowed = nav.some(function (n) { return n[0] === cur; });
  const view = !allowed ? agHome : cur === 'properties' ? agProperties : cur === 'hunters' ? agHunters : cur === 'earnings' ? agEarnings : cur === 'terms' ? agTerms : agHome;
  return '<div class="portal">' + side + '<main class="main" id="main"><div class="mgrtop">' + A.bellHtml('agent') + '</div>' + view() + '</main></div>';
}

/* ---------- wiring: persona, shells, protobar, footer, title ---------- */
(function () {
  const _persona = A.persona;
  A.persona = function () { return A.route.indexOf('agent-') === 0 ? 'agent' : _persona(); };
  A.shell.agent = agentShell;
  const _mk = A.shell.market;
  A.shell.market = function () { return A.route === 'market-agents' ? marketHeader() + viewAgentsPublic() : _mk.apply(this, arguments); };
  const _pb = A.protobar;
  A.protobar = function () {
    const h = _pb.apply(this, arguments), p = A.persona(), n = A.unread('agent');
    const btn = '<button type="button" data-act="persona" data-id="agent" aria-pressed="' + (p === 'agent') + '">Agent' + (n ? ' <span class="pbcnt" aria-label="' + n + ' unread notifications">' + n + '</span>' : '') + '</button>';
    const i = h.indexOf('class="seg"'), j = i < 0 ? -1 : h.indexOf('</div>', i);
    return j < 0 ? h : h.slice(0, j) + btn + h.slice(j);
  };
  const _ap = A.ACT.persona;
  A.ACT.persona = function (t) { if (t.dataset.id === 'agent') { A.go('agent-home'); return; } _ap(t); };
  const _ft = A.footer;
  const AG_LINK = '<button type="button" data-act="go" data-id="market-agents">Become an agent</button>';
  A.footer = function () {
    const h = _ft.apply(this, arguments), nav = '<nav class="foot-links" aria-label="Footer">';
    return h.indexOf(nav) >= 0 ? h.replace(nav, nav + AG_LINK) : h.replace('</footer>', nav + AG_LINK + '</nav></footer>');
  };
  const _r = A.render;
  A.render = function () { const out = _r.apply(this, arguments); if (A.persona() === 'agent') document.title = 'MyHuntingLand prototype: Agent portal'; return out; };
})();

/* ---------- lister side: allow agents, and the billing table row ---------- */
A.ACT['ag-allow'] = function () { A.S.agentsAllowed = !A.S.agentsAllowed; A.render(false); A.toast(A.S.agentsAllowed ? 'MyHuntingLand agents can send your open leases to hunters.' : 'Agents can no longer send your leases. Hunters they already brought stay on.'); };
(function () {
  const _bill = A.views.manager.billing;
  A.views.manager.billing = function () {
    const on = A.S.agentsAllowed;
    const card = '<div class="card mt16"><div class="row between row-wrap"><div><h3>MyHuntingLand agents</h3><p class="small muted mb0">Approved agents can send your open leases to hunters they know. It costs you nothing extra: the agent is paid from MyHuntingLand\'s placement fee. Agents never get your phone or email.</p></div>' +
      '<button type="button" class="btn btn-sm" data-act="ag-allow" aria-pressed="' + on + '">' + (on ? 'Allowed · turn off' : 'Off · allow agents') + '</button></div></div>';
    return _bill() + card;
  };
})();
