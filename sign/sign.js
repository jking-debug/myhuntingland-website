/* Guest waiver signing page.
 * A guest opens this from the private link in their email (https://myhuntingland.com/sign/<token>).
 * No account is needed. The page only calls two database functions that take the private token:
 *   guest_waiver_get(p_token)          -> the ranch's own waiver, the guest's name and dates, and whether it is signed
 *   guest_waiver_sign(p_token, p_name) -> records the typed name and time on the server ('signed' or 'already')
 * Everything is decided by the database. The key below is Supabase's publishable (public) key, which is meant to be
 * in web pages; it can only call what the database allows anonymous visitors to call.
 */
(function () {
  'use strict';
  var API = 'https://tmgfoaqknkbssxjfdhxk.supabase.co/rest/v1/rpc/';
  var KEY = 'sb_publishable_AMLkuiWiWsyhIvNrxC2Y0A_50US1HiR';
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  function $(id) { return document.getElementById(id); }
  function show(id) { ['loading', 'invalid', 'error', 'waiver'].forEach(function (s) { $(s).hidden = s !== id; }); }

  function findToken() {
    var q = new URLSearchParams(location.search).get('t');
    if (q && UUID.test(q)) return q.toLowerCase();
    var m = location.pathname.match(/\/sign\/([0-9a-f-]{36})\/?$/i);
    if (m && UUID.test(m[1])) return m[1].toLowerCase();
    return null;
  }

  function rpc(name, body) {
    return fetch(API + name, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY },
      body: JSON.stringify(body),
      referrerPolicy: 'no-referrer',
      cache: 'no-store'
    }).then(function (res) {
      return res.text().then(function (t) {
        var data = null;
        try { data = t ? JSON.parse(t) : null; } catch (e) { data = null; }
        if (!res.ok) { var err = new Error((data && data.message) || 'Request failed'); err.status = res.status; throw err; }
        return data;
      });
    });
  }

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function shortDate(d) { var p = String(d || '').split('-'); return p.length === 3 ? MONTHS[+p[1] - 1] + ' ' + (+p[2]) : ''; }
  function longStamp(ts) {
    var d = new Date(ts);
    if (isNaN(d)) return '';
    return d.toLocaleString('en-US', { month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
  }

  var token = findToken();
  var w = null;

  function render(justSigned) {
    show('waiver');
    $('title').textContent = 'Sign the waiver for ' + w.ranch_name;
    document.title = 'Guest waiver for ' + w.ranch_name + ' | myhuntingland.com';
    $('intro').textContent = w.guest_name + ', ' + (w.host_name || 'a hunter') + ' listed you as a guest at ' + w.ranch_name +
      ' (' + shortDate(w.start_date) + ' to ' + shortDate(w.end_date) + '). ' + w.ranch_name +
      ' asks every guest to read and sign its own waiver before arriving.';

    // The ranch's waiver, shown exactly as the ranch wrote it. textContent, never HTML.
    if (w.doc_text) { $('docText').textContent = w.doc_text; $('docTextCard').hidden = false; }
    if (w.doc_url && /^https:\/\//i.test(w.doc_url)) {
      $('docUrl').href = w.doc_url; $('docUrlPrint').textContent = 'Document: ' + w.doc_url; $('docUrlCard').hidden = false;
    }

    var signed = !!w.signed_at;
    $('signForm').hidden = signed;
    $('signedCard').hidden = !signed;
    if (signed) {
      $('signedTitle').textContent = justSigned ? 'Signed. Thank you.' : 'Already signed.';
      $('signedLine').textContent = 'Signed by ' + w.signed_name + ' on ' + longStamp(w.signed_at) + '.';
    }
  }

  function load() {
    if (!token) { show('invalid'); return; }
    show('loading');
    rpc('guest_waiver_get', { p_token: token }).then(function (rows) {
      if (!rows || !rows.length) { show('invalid'); return; }
      w = rows[0];
      render(false);
    }).catch(function (e) {
      if (e.status === 400 || e.status === 404) show('invalid'); else show('error');
    });
  }

  $('retry').addEventListener('click', load);
  $('printBtn').addEventListener('click', function () { window.print(); });

  var busy = false;
  $('signForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (busy) return;
    var name = $('typed').value.trim().replace(/\s+/g, ' ');
    var err = $('err');
    err.textContent = '';
    if (!$('agree').checked) { err.textContent = 'Check the box to confirm you have read the waiver.'; return; }
    if (name.length < 3 || !/[A-Za-z]/.test(name)) { err.textContent = 'Type your full name to sign.'; $('typed').focus(); return; }
    busy = true; $('signBtn').disabled = true; $('signBtn').textContent = 'Signing...';
    rpc('guest_waiver_sign', { p_token: token, p_name: name }).then(function (result) {
      // Show what the server recorded, not what the browser thinks.
      return rpc('guest_waiver_get', { p_token: token }).then(function (rows) {
        if (rows && rows.length) w = rows[0];
        render(result === 'signed');
        $('signedCard').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }).catch(function (e) {
      err.textContent = e && e.status && e.status < 500 && e.message ? e.message : 'Something went wrong. Check your connection and try again.';
    }).then(function () {
      busy = false; $('signBtn').disabled = false; $('signBtn').textContent = 'Sign the waiver';
    });
  });

  load();
})();
