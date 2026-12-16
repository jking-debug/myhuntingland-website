/* Invite links from the app and from emails land here:
 *   /join/<hunter code or agent invite token>  -> 404.html sends them to /join/?c=<value>
 *   /manage/<property id>                      -> 404.html sends them to /join/?m=<value>
 * The app has no public address yet, so this page shows the code and lets the person send it to support.
 * It only reads the address bar and never calls a server. */
(function () {
  'use strict';
  var p = new URLSearchParams(location.search);
  var c = p.get('c'), m = p.get('m');
  var raw = c || m;
  if (!raw || !/^[A-Za-z0-9-]{3,64}$/.test(raw)) return;
  var code = /^[0-9a-f-]{36}$/i.test(raw) ? raw.toLowerCase() : raw.toUpperCase();
  var kind = m ? 'Manager invitation' : 'Invitation';
  document.getElementById('kind').textContent = kind;
  if (m) document.getElementById('title').textContent = "You're invited to manage a property on MyHuntingLand";
  document.getElementById('code').textContent = code;
  document.getElementById('codebox').hidden = false;
  document.getElementById('nocode').hidden = true;
  document.getElementById('mail').href = 'mailto:support@myhuntingland.com?subject=' +
    encodeURIComponent(kind + ' ' + code) + '&body=' + encodeURIComponent('Hi, I was invited to MyHuntingLand. My code is ' + code + '.');
})();
