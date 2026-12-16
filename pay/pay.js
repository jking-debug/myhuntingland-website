/* Hunt pay link page: https://myhuntingland.com/pay/<token>
 * Opened from a pay link in an email or text. No account is needed: the private token is the key.
 * The page calls two database functions only:
 *   hunt_pay_open(p_token) -> the booking, the itemized receipt and what is due on this link
 *   hunt_pay_test(p_token) -> records a TEST payment (only while payments are in test mode), returns the same
 * Amounts, status and test mode all come from the database. The key below is Supabase's publishable key,
 * meant for web pages; it can only call what the database lets anonymous visitors call.
 */
(function () {
  'use strict';
  var API = 'https://tmgfoaqknkbssxjfdhxk.supabase.co/rest/v1/rpc/';
  var KEY = 'sb_publishable_AMLkuiWiWsyhIvNrxC2Y0A_50US1HiR';
  var TOKEN = /^[0-9a-f]{32}$/;

  function $(id) { return document.getElementById(id); }
  function show(id) { ['loading', 'invalid', 'error', 'pay'].forEach(function (s) { $(s).hidden = s !== id; }); }
  function text(id, t) { $(id).textContent = t == null ? '' : String(t); }

  function findToken() {
    var q = (new URLSearchParams(location.search).get('t') || '').toLowerCase();
    if (TOKEN.test(q)) return q;
    var m = location.pathname.match(/\/pay\/([0-9a-fA-F]{32})\/?$/);
    return m ? m[1].toLowerCase() : null;
  }

  function rpc(name, body) {
    return fetch(API + name, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY },
      body: JSON.stringify(body), referrerPolicy: 'no-referrer', cache: 'no-store'
    }).then(function (res) {
      return res.text().then(function (t) {
        var data = null;
        try { data = t ? JSON.parse(t) : null; } catch (e) { data = null; }
        if (!res.ok) { var err = new Error((data && data.message) || 'Request failed'); err.status = res.status; throw err; }
        return data;
      });
    });
  }

  function money(c) { return '$' + (Math.round(Number(c) || 0) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function day(d) {
    var p = String(d || '').split('-'); if (p.length !== 3) return '';
    var dt = new Date(+p[0], +p[1] - 1, +p[2]);
    return DAYS[dt.getDay()] + ' ' + MONTHS[+p[1] - 1] + ' ' + (+p[2]);
  }
  function range(a, b) { return !b || a === b ? day(a) : day(a) + ' to ' + day(b); }
  function stamp(ts) {
    var d = new Date(ts); if (isNaN(d)) return '';
    return d.toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }) + ' Central';
  }
  function row(table, label, amount, cls) {
    var tr = document.createElement('tr'); if (cls) tr.className = cls;
    var a = document.createElement('td'); a.textContent = label;
    var b = document.createElement('td'); b.className = 'amt'; b.textContent = amount;
    tr.appendChild(a); tr.appendChild(b); table.appendChild(tr);
  }

  function feeName(f) {
    var n = String(f.name || 'Harvest fee'), sp = String(f.species || '');
    return sp && n.toLowerCase().indexOf(sp.toLowerCase()) < 0 ? n + ' (' + sp + ')' : n;
  }

  var token = findToken();
  var p = null;
  var KIND = { deposit: 'Deposit', balance: 'Balance', harvest: 'Harvest fees', addon: 'Add-on payment' };

  function render(justPaid) {
    show('pay');
    $('testBanner').hidden = !p.test_mode;
    text('eyebrow', p.outfit);
    text('title', (KIND[p.kind] || 'Payment') + ' for booking ' + String(p.ref).replace(/-/g, '\u2011'));
    text('sub', p['package']);
    document.title = (KIND[p.kind] || 'Payment') + ' | ' + p.outfit + ' | myhuntingland.com';
    text('dates', range(p.starts_on, p.ends_on));
    text('party', p.hunters + ' hunter' + (p.hunters > 1 ? 's' : '') + (p.nights ? ', ' + p.nights + ' night' + (p.nights > 1 ? 's' : '') : ''));

    var lines = $('lines'); lines.textContent = '';
    (p.lines || []).forEach(function (l) { row(lines, l.label + (Number(l.qty) > 1 ? ' x ' + l.qty : ''), money(l.amount_cents)); });
    var totals = $('totals'); totals.textContent = '';
    row(totals, 'Trip total', money(p.total_cents), 'total');
    var taxLine = (p.lines || []).some(function (l) { return l.kind === 'tax'; });
    if (p.tax_cents && !taxLine) row(totals, 'Includes lodging tax', money(p.tax_cents));
    row(totals, 'Paid so far', money(p.paid_cents));
    if (p.total_cents - p.paid_cents > 0) row(totals, 'Left on the trip' + (p.balance_due_on ? ', due ' + day(p.balance_due_on) : ''), money(p.total_cents - p.paid_cents));
    var hv = p.harvest_charges || [];
    var harvest = $('harvest'); harvest.textContent = '';
    $('harvestBox').hidden = !hv.length;
    hv.forEach(function (h) { row(harvest, feeName(h) + (h.paid_at ? ' (paid)' : ''), money(h.amount_cents)); });
    var poss = (p.kind === 'harvest' ? [] : (p.possible_harvest_fees || []));
    $('harvestPossible').hidden = !poss.length;
    if (poss.length) text('harvestPossible', 'Fees only if you harvest: ' + poss.map(function (f) { return feeName(f) + ' ' + money(f.amount_cents); }).join('; '));
    var terms = p.deposit_terms && p.deposit_terms.text;
    $('terms').hidden = !terms; if (terms) text('terms', 'Deposit terms: ' + terms);

    text('amountLabel', p.status === 'paid' ? 'Paid' : 'Pay now');
    text('amount', money(p.amount_cents));
    var when = p.status === 'open' && p.expires_at ? 'Pay by ' + stamp(p.expires_at) + ' to keep your spot.' : (p.status === 'open' && p.due_on ? 'Due ' + day(p.due_on) + '.' : '');
    $('when').hidden = !when; text('when', when);
    var note = p.kind === 'harvest' && p.total_cents - p.paid_cents > 0 ? 'This pays only the harvest fees. Your trip balance of ' + money(p.total_cents - p.paid_cents) + ' is separate.'
      : p.kind === 'addon' && p.status === 'open' ? 'This pays for what you added to your trip, the part asked now. Anything left of it is part of your trip balance.' : '';
    $('kindNote').hidden = !note; text('kindNote', note);

    $('policyCard').hidden = !(p.policy && p.status === 'open');
    text('policyTitle', 'Policy from ' + p.outfit); text('policy', p.policy);

    var open = p.status === 'open';
    $('payArea').hidden = !(open && p.test_mode);
    $('notLive').hidden = !(open && !p.test_mode); text('notLiveOutfit', p.outfit);
    text('payBtn', 'Record test payment of ' + money(p.amount_cents));
    $('paidCard').hidden = p.status !== 'paid';
    if (p.status === 'paid') {
      text('paidTitle', (justPaid ? 'Thank you. ' : '') + (p.kind === 'deposit' ? (p.booking_status === 'confirmed' ? 'Your hunt is confirmed.' : 'Deposit paid.') : p.kind === 'harvest' ? 'Harvest fees paid.' : p.kind === 'addon' ? 'Add-on paid.' : 'Balance paid.'));
      text('paidLine', p.outfit + ' has been told. A receipt is on its way to your email.');
    }
    $('closedCard').hidden = open || p.status === 'paid';
    text('closedLine', p.status === 'expired' ? 'This link expired and the dates were released. Ask ' + p.outfit + ' for a new link.' : 'This link is no longer active. Ask ' + p.outfit + ' for a new one.');
  }

  function load() {
    if (!token) { show('invalid'); return; }
    show('loading');
    rpc('hunt_pay_open', { p_token: token }).then(function (r) {
      if (!r) { show('invalid'); return; }
      p = r; render(false);
    }).catch(function (e) { if (e.status === 400 || e.status === 404) show('invalid'); else show('error'); });
  }

  $('retry').addEventListener('click', load);
  var busy = false;
  $('payBtn').addEventListener('click', function () {
    if (busy) return;
    busy = true; $('payBtn').disabled = true; text('payBtn', 'Recording...'); text('err', '');
    rpc('hunt_pay_test', { p_token: token }).then(function (r) {
      if (r) p = r;
      render(true);
      $('paidCard').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }).catch(function (e) {
      text('err', e && e.status && e.status < 500 && e.message ? e.message : 'Something went wrong. Check your connection and try again.');
    }).then(function () { busy = false; $('payBtn').disabled = false; if (p && p.status === 'open') text('payBtn', 'Record test payment of ' + money(p.amount_cents)); });
  });

  load();
})();
