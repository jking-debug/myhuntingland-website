// Coming-soon email signup. Calls one public database function (mailing_list_signup); it can only add, never read.
(function () {
  var API = 'https://tmgfoaqknkbssxjfdhxk.supabase.co/rest/v1/rpc/mailing_list_signup';
  var KEY = 'sb_publishable_AMLkuiWiWsyhIvNrxC2Y0A_50US1HiR';
  var f = document.getElementById('soonform');
  var go = document.getElementById('notifybtn');
  if (go) go.addEventListener('click', function (e) {
    var t = document.getElementById('notify'); if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(function () { if (f) f.elements.email.focus({ preventScroll: true }); }, 450);
    history.replaceState(null, '', '#notify');
  });
  if (!f) return;
  var note = document.getElementById('soonnote');
  function say(msg, bad) { note.textContent = msg; note.className = 'note' + (bad ? ' err' : ''); }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = f.elements.email.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { say('That email address does not look right. Please check it.', true); return; }
    if (!f.elements.consent.checked) { say('Please tick the box to agree to receive our emails.', true); return; }
    var btn = f.querySelector('button'); btn.disabled = true; say('One moment...');
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY },
      body: JSON.stringify({ p_email: email, p_first_name: f.elements.first.value, p_interest: f.elements.interest.value || null, p_source: 'coming-soon', p_website: f.elements.website.value }) })
      .then(function (r) { if (!r.ok) throw new Error('bad'); return r.json(); })
      .then(function (res) {
        if (res === 'ok') { var n = f.elements.first.value.trim(); say('You are on the list' + (n ? ', ' + n : '') + '. Thank you! We will email you when we launch. You can unsubscribe from any email.'); f.reset(); }
        else if (res === 'busy') say('We are getting a lot of requests right now. Please try again in a few minutes.', true);
        else say('That email address does not look right. Please check it.', true);
      })
      .catch(function () { say('Something went wrong. Please try again, or write to support@myhuntingland.com.', true); })
      .then(function () { btn.disabled = false; });
  });
})();
