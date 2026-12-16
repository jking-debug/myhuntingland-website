/* Outfitter document signing page.
 * A hunter opens this from the private link in their email or text (https://myhuntingland.com/d/<token>).
 * No account is needed. The page only calls two database functions that take the private token:
 *   doc_sign_get(p_token)          -> the outfitter's own document, the booking dates, and whether it is signed
 *   doc_sign_sign(p_token, p_name) -> records the typed name and time on the server ('ok' or 'already')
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
    var m = location.pathname.match(/\/d\/([0-9a-f-]{36})\/?$/i);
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
    $('title').textContent = w.title;
    $('eyebrow').textContent = w.outfit;
    document.title = w.title + ' | ' + w.outfit + ' | myhuntingland.com';
    $('intro').textContent = w.outfit + ' asks you to read and sign this before your hunt (booking ' + w.ref + ', ' + shortDate(w.starts_on) + (w.ends_on !== w.starts_on ? ' to ' + shortDate(w.ends_on) : '') + ').';

    // The outfitter's document, shown exactly as they wrote it. textContent, never HTML.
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
    rpc('doc_sign_get', { p_token: token }).then(function (row) {
      if (!row) { show('invalid'); return; }
      w = row;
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
    if (!$('agree').checked) { err.textContent = 'Check the box to confirm you have read the document.'; return; }
    if (name.length < 3 || !/[A-Za-z]/.test(name)) { err.textContent = 'Type your full name to sign.'; $('typed').focus(); return; }
    busy = true; $('signBtn').disabled = true; $('signBtn').textContent = 'Signing...';
    rpc('doc_sign_sign', { p_token: token, p_name: name }).then(function (result) {
      // Show what the server recorded, not what the browser thinks.
      return rpc('doc_sign_get', { p_token: token }).then(function (row) {
        if (row) w = row;
        render(result === 'ok');
        $('signedCard').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }).catch(function (e) {
      err.textContent = e && e.status && e.status < 500 && e.message ? e.message : 'Something went wrong. Check your connection and try again.';
    }).then(function () {
      busy = false; $('signBtn').disabled = false; $('signBtn').textContent = 'Sign';
    });
  });

  load();
})();
