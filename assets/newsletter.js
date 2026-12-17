// Newsletter signup (home page) and one-click unsubscribe (/unsubscribe/?t=token).
// Calls two public database functions; no other data is sent.
(function () {
  var API = 'https://tmgfoaqknkbssxjfdhxk.supabase.co/rest/v1/rpc/';
  var KEY = 'sb_publishable_AMLkuiWiWsyhIvNrxC2Y0A_50US1HiR';
  function rpc(fn, body) {
    return fetch(API + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error('bad'); return r.json(); });
  }
  var f = document.getElementById('nlform');
  if (f) f.elements.email.addEventListener('input', function () { document.getElementById('nlnote').textContent = ''; });
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault();
    var note = document.getElementById('nlnote'), btn = f.querySelector('button');
    btn.disabled = true; note.textContent = 'One moment...';
    rpc('mailing_list_subscribe', { p_email: f.elements.email.value, p_source: 'website' })
      .then(function (ok) {
        note.textContent = ok ? 'You are on the list. Thank you. You can unsubscribe from any email.' : 'That email address does not look right. Please check it.';
        if (ok) f.reset();
      })
      .catch(function () { note.textContent = 'Something went wrong. Please try again, or write to support@myhuntingland.com.'; })
      .then(function () { btn.disabled = false; });
  });
  var u = document.getElementById('unsubbtn');
  if (u) {
    var t = new URLSearchParams(location.search).get('t') || '';
    var out = document.getElementById('unsubnote');
    if (!/^[0-9a-f]{32}$/.test(t)) { u.hidden = true; var intro = document.getElementById('unsubintro'); if (intro) intro.hidden = true; out.textContent = 'This unsubscribe link is not valid. Write to support@myhuntingland.com and we will remove you.'; }
    u.addEventListener('click', function () {
      u.disabled = true; out.textContent = 'One moment...';
      rpc('marketing_unsubscribe', { p_token: t })
        .then(function (ok) { u.hidden = true; out.textContent = ok ? 'You are unsubscribed from newsletters. Account and booking emails will keep coming.' : 'We could not find that subscription. It may already be removed. Write to support@myhuntingland.com if you still get emails.'; })
        .catch(function () { u.disabled = false; out.textContent = 'Something went wrong. Please try again.'; });
    });
  }
})();
