/* Hunter and member plan.
   Free: browse every listing summary (cards, select photos, key facts) and open 3 full listings.
   Subscription: unlimited full listing views, plus 5 contacts to ranches a month.
   Credits: $5 each, one credit = one more contact, bought on top of the subscription.
   A contact is one application, seat request or question sent to a ranch. Day hunts are never gated.
   All prices are placeholders to be decided. */
const HP = { freeViews: 3, plan: 19, planContacts: 5, credit: 5 };
function hp() { return A.S.hp = A.S.hp || { plan: null, used: 0, viewed: [], credits: 0, log: [], pending: null }; }
function hpViewsLeft() { return Math.max(0, HP.freeViews - hp().viewed.length); }
function hpPlanLeft() { return hp().plan ? Math.max(0, HP.planContacts - hp().used) : 0; }
function hpLeft() { return hp().plan ? hpPlanLeft() + hp().credits : 0; }
function hpUse(what) {
  const s = hp(); let src;
  if (hpPlanLeft() > 0) { s.used++; src = 'Plan'; } else { s.credits--; src = 'Credit'; }
  s.log.unshift({ when: TODAY_S, what: what, src: src });
  const p = document.querySelector('.hp-pill'); if (p) p.innerHTML = hpPillText();
}
function hpPillText() { return ic('card', 15) + ' <span>' + (hp().plan ? hpLeft() + ' contacts' : hpViewsLeft() + (hpViewsLeft() === 1 ? ' free view' : ' free views')) + '</span>'; }
function hpPill() {
  const s = hp(), out = s.plan ? hpLeft() < 1 : hpViewsLeft() < 1;
  if (!s.plan && out) return ''; /* free views used up: the tag goes away */
  return '<button type="button" class="hp-pill' + (out ? ' hp-out' : '') + '" data-act="hp-open" aria-label="Your plan: ' + (s.plan ? hpLeft() + ' contacts left' : hpViewsLeft() + (hpViewsLeft() === 1 ? ' free listing view left' : ' free listing views left')) + '" title="' + (s.plan ? 'Contacts left this month, including credits' : 'Free full-listing views left') + '. Click to see your plan.">' + hpPillText() + '</button>';
}

/* contacts: application, seat request, question */
function hpGate(key, what, modalType, skip) {
  const orig = A.ACT[key];
  A.ACT[key] = function (t) {
    if (skip && skip(t)) return orig(t);
    if (hpLeft() < 1) { hp().pending = { type: modalType, id: t.dataset.id }; A.openModal('hpplan', { need: hp().plan ? 'contacts' : 'plan' }); return; }
    orig(t);
    if (!A.S.modal) hpUse(what);
  };
}
hpGate('submit-apply', 'Application', 'apply');
hpGate('submit-book', 'Seat request', 'book', function (t) { const l = findListing(t.dataset.id); return !l || termOf(l) === 'day'; });
hpGate('send-q', 'Question to a property', 'ask', null);
A.ACT['send-q'] = (function (g) { return function (t) { if (!t.dataset.id) { const m = A.S.modal; t = { dataset: { id: m && m.data && m.data.id } }; } return g(t); }; })(A.ACT['send-q']);

function hpWrapModal(type, act, skipDay) {
  const o = A.modals[type];
  A.modals[type] = function (d) {
    const r = o(d);
    if (skipDay) { const l = findListing(d.id); if (!l || termOf(l) === 'day') return r; }
    const s = hp(), n = hpLeft();
    const note = '<div class="note ' + (n ? 'note-blue' : 'note-warn') + ' hp-note">' + ic('info', 18) + '<span>' + (n ? 'Sending this uses 1 contact. You have <strong>' + n + '</strong> left this month.' : s.plan ? 'You are out of contacts. You can add credits ($' + HP.credit + ' each) when you send this.' : 'Contacting a property needs a plan. You will be asked to subscribe when you send this.') + '</span></div>';
    r.html = r.html.replace(new RegExp('(<div class="row[^"]*">\\s*<button type="button" class="btn btn-primary" data-act="' + act + '")'), note + '$1');
    return r;
  };
}
hpWrapModal('apply', 'submit-apply', false);
hpWrapModal('book', 'submit-book', true);
hpWrapModal('ask', 'send-q', false);

/* full listing views: summaries on cards are always free */
const _shellHp = A.shell.market;
A.shell.market = function () {
  const parts = A.route.split('-');
  if (parts[1] === 'listing') {
    const l = findListing(parts[2]), s = hp();
    if (l && !l.own && !l.mine && termOf(l) !== 'day' && !s.plan && s.viewed.indexOf(l.id) < 0) {
      if (hpViewsLeft() > 0) s.viewed.push(l.id);
      else return marketHeader() + hpLocked(l);
    }
  }
  return _shellHp();
};
function hpLocked(l) {
  const county = TOWNS[l.town] ? TOWNS[l.town].county + ' County' : '';
  return '<main id="main" class="wrap hp-lock"><nav class="small" aria-label="Back"><a href="#market-search" data-act="go" data-id="market-search">&larr; Back to all leases</a></nav>' +
    '<div class="card hp-sum"><span class="badge tbadge t-' + termOf(l) + '">' + TERM_META[termOf(l)].label + '</span><h1>' + esc(l.name) + '</h1>' +
    '<div class="muted">' + ic('pin', 14) + ' ' + esc(l.town) + (county ? ', ' + county : '') + ' · ' + l.acres.toLocaleString('en-US') + ' acres · ' + money(l.price) + priceUnit(l) + '</div>' + tagsHtml(l) + '</div>' +
    '<div class="card hp-wall"><h2>' + ic('shield', 22) + ' You have used your ' + HP.freeViews + ' free full listings</h2>' +
    '<p>Summaries on the search page stay free. Subscribe to open every listing in full: the photo gallery, full description, rules, lodge and amenities, map and availability. Your plan also lets you contact ' + HP.planContacts + ' properties a month.</p>' +
    '<div class="row row-wrap"><button type="button" class="btn btn-primary btn-lg" data-act="hp-sub">Subscribe for ' + money(HP.plan) + ' / month</button><button type="button" class="btn btn-lg" data-act="hp-open">See plan details</button></div>' +
    '<p class="xs muted mt16">Placeholder price. This prototype charges nothing.</p></div></main>';
}

A.modals.hpplan = function (d) {
  const s = hp(), pl = s.plan;
  const title = d.need === 'plan' ? 'Subscribe to contact a property' : d.need === 'contacts' ? 'You are out of contacts this month' : 'Your plan';
  const lead = d.need === 'plan' ? 'A contact is one application, seat request or question sent to a property. Your plan includes ' + HP.planContacts + ' a month.' : d.need === 'contacts' ? 'Add credits to contact more properties. One credit is one contact.' : 'A contact is one application, seat request or question sent to a property. Browsing summaries and booking day hunts are always free.';
  const meter = '<div class="hp-meter"><div class="hp-big"><b>' + (pl ? hpLeft() : hpViewsLeft()) + '</b><span>' + (pl ? 'contacts left' : 'free listing views left') + '</span></div><ul class="hp-brk">' +
    '<li><span>Full listing views</span><b>' + (pl ? 'Unlimited' : hpViewsLeft() + ' of ' + HP.freeViews + ' free left') + '</b></li>' +
    '<li><span>Plan contacts this month</span><b>' + (pl ? hpPlanLeft() + ' of ' + HP.planContacts : 'No plan') + '</b></li>' +
    '<li><span>Credits ($' + HP.credit + ' each)</span><b>' + s.credits + '</b></li></ul></div>';
  const planCard = '<div class="hp-card"><div><h4>Hunter plan</h4><p class="small muted">Unlimited full listings, ' + HP.planContacts + ' contacts a month, and the hunter portal for any lease you join.' + (pl ? ' Active, renews ' + fmtD(pl.renews) + '.' : '') + '</p></div>' +
    '<div class="hp-act"><div class="hp-price"><b>' + money(HP.plan) + '</b><span>/ month</span></div>' + (pl ? '<button type="button" class="btn btn-sm" data-act="hp-cancel">Cancel plan</button>' : '<button type="button" class="btn btn-primary" data-act="hp-sub">Subscribe</button>') + '</div></div>';
  const dis = pl ? '' : ' disabled';
  const credCard = '<div class="hp-card"><div><h4>Add-on credits</h4><p class="small muted">' + money(HP.credit) + ' per credit, one credit per contact. Used after your ' + HP.planContacts + ' plan contacts run out. Credits do not expire.' + (pl ? '' : ' Credits are added on top of a plan.') + '</p></div>' +
    '<div class="hp-act hp-packs">' + [1, 3, 5].map(function (n) { return '<button type="button" class="btn btn-primary btn-sm" data-act="hp-credit" data-n="' + n + '"' + dis + '>+' + n + ' · ' + money(n * HP.credit) + '</button>'; }).join('') + '</div></div>';
  const log = s.log.length ? '<h4 class="mt16">Recent contacts</h4><ul class="hp-log">' + s.log.slice(0, 5).map(function (x) { return '<li><span>' + esc(x.what) + '</span><span class="muted">' + fmtD(x.when) + ' · ' + x.src + '</span></li>'; }).join('') + '</ul>' : '';
  return { html: '<h3 id="mtitle">' + title + '</h3><p class="muted">' + lead + '</p>' + meter + planCard + credCard + log +
    '<p class="xs muted mt16">Placeholder prices. This prototype charges nothing. Lease dues are paid to the property, not to MyHuntingLand.</p>' +
    '<div class="row mt16"><button type="button" class="btn" data-act="close-modal">' + (d.need ? 'Not now' : 'Close') + '</button></div>' };
};
A.ACT['hp-open'] = function () { A.openModal('hpplan', {}); };
function hpAfter(msg) {
  const s = hp(), p = s.pending;
  if (p) { s.pending = null; A.openModal(p.type, { id: p.id }); A.toast(msg + ' Now send it.'); }
  else if (A.S.modal) { A.openModal('hpplan', {}); A.toast(msg); }
  else { A.render(false); A.toast(msg); }
}
A.ACT['hp-sub'] = function () { const s = hp(); s.plan = { start: TODAY_S, renews: addDays(TODAY_S, 30) }; s.used = 0; hpAfter('Subscribed. Full listings are unlocked and you have ' + HP.planContacts + ' contacts this month.'); };
A.ACT['hp-credit'] = function (t) { const n = parseInt(t.dataset.n, 10) || 1; hp().credits += n; hpAfter(n + ' credit' + (n === 1 ? '' : 's') + ' added for ' + money(n * HP.credit) + '.'); };
A.ACT['hp-cancel'] = function () { hp().plan = null; A.openModal('hpplan', {}); A.toast('Plan cancelled. Your credits stay.'); };

/* member portal: show the plan under the home page */
const _memShellHp = A.shell.member;
A.shell.member = function () {
  const h = _memShellHp(), pl = hp().plan;
  return h.replace('</main>', '<div class="note note-blue mt24" style="margin-top:28px">' + ic('shield', 18) + '<span><strong>Your plan.</strong> ' + (pl ? 'Hunter plan, active until ' + fmtD(pl.renews) + '. <strong>' + hpLeft() + '</strong> contacts left this month.' : 'Subscribe to a hunter plan to keep using the hunter portal and to contact properties.') + ' <button type="button" class="linkbtn" data-act="hp-open">Manage plan</button></span></div></main>');
};
