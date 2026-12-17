/* Referral links from the app: /r/<code> -> 404.html sends them to /r/?c=<code>. Shows the code only; never calls a server. */
(function () {
  'use strict';
  var c = new URLSearchParams(location.search).get('c');
  if (!c || !/^[A-Za-z0-9]{4,16}$/.test(c)) return;
  var code = c.toLowerCase();
  document.getElementById('code').textContent = code;
  document.getElementById('codebox').hidden = false;
  document.getElementById('nocode').hidden = true;
  document.getElementById('mail').href = 'mailto:support@myhuntingland.com?subject=' + encodeURIComponent('My referral ' + code) +
    '&body=' + encodeURIComponent('Hi, I was referred to MyHuntingLand. The referral code is ' + code + '.');
})();
