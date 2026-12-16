/* Notifications for the member and manager portals: bell, panel, full page and delivery preferences. */

Object.assign(ICON_PATHS, {
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  broom: '<path d="M15 3l6 6M13 9l3 3-6.5 6.5C7.5 20.5 4.5 20.5 3 19.5c1-2 1-5 3-7z"/>',
  login: '<path d="M14 4h5v16h-5M9 8l-4 4 4 4M5 12h10"/>',
  logout: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',
  tool: '<path d="M14.5 6.5a4 4 0 0 0 5 5L9 22l-4-4L15.5 7.5z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  left: '<path d="M15 6l-6 6 6 6"/>'
});

const NOTIF_CATS = ['Payments and dues', 'Applications and hunters', 'Visits and check-ins', 'Guest passes', 'Harvests', 'Work days and tasks', 'Messages and announcements', 'Service requests', 'Day hunt bookings'];
const NOTIF_ICON = { 'Payments and dues': 'dollar', 'Applications and hunters': 'users', 'Visits and check-ins': 'calendar', 'Guest passes': 'users', 'Harvests': 'target', 'Work days and tasks': 'tool', 'Messages and announcements': 'mega', 'Service requests': 'broom', 'Day hunt bookings': 'target' };

(function () {
  const baseSeed = SEED;
  SEED = function () {
    const s = baseSeed();
    const prefs = function () { const p = {}; NOTIF_CATS.forEach(function (c) { p[c] = { email: true, text: /Payments|Guest|Service|Work/.test(c) }; }); return p; };
    s.notifs = {
      manager: [
        { id: 'nm1', cat: 'Applications and hunters', title: 'Jordan Pike applied for a position', body: 'Party of 1, referred by Wes Calloway. Review and approve to send the agreement.', route: 'manager-applications', t: '2 days ago', read: false, via: ['Email'] },
        { id: 'nm2', cat: 'Payments and dues', title: 'Hank Doyle is 12 days past due', body: '2026 dues are overdue. You can send a reminder from Hunters and dues.', route: 'manager-members', t: '2 days ago', read: false, via: ['Email', 'Text'] },
        { id: 'nm3', cat: 'Visits and check-ins', title: 'Marcus Delgado checked in at North Pasture Blind', body: 'Checked in at 5:10 AM. Tom Hartley checked in at Creek Bottom Blind at 5:35 AM.', route: 'manager-roster', t: 'Today', read: true, via: [] }
      ],
      member: [
        { id: 'nb1', cat: 'Payments and dues', title: 'Your 2027 membership agreement is ready to sign', body: 'Review the terms and sign online. It takes about a minute.', route: 'member-documents', t: '3 days ago', read: false, via: ['Email', 'Text'] },
        { id: 'nb2', cat: 'Messages and announcements', title: 'Feeder refill weekend, Dec 5 and 6', body: 'Rene posted an announcement. Meet at the lodge at 7 AM.', route: 'member-messages', t: 'Nov 20', read: true, via: ['Email'] },
        { id: 'nb3', cat: 'Messages and announcements', title: 'New trail camera photos from the North Feeder', body: 'A buck and a doe were captured this morning.', route: 'member-cameras', t: 'Today', read: false, via: [] }
      ]
    };
    s.notifPrefs = { manager: prefs(), member: prefs() };
    s.notifOpen = null; s.notifFilter = 'all';
    s.flags.notified = false;
    return s;
  };
})();

A.notify = function (who, cat, title, body, route) {
  const S = A.S, p = S.notifPrefs[who][cat] || { email: false, text: false };
  const via = []; if (p.email) via.push('Email'); if (p.text) via.push('Text');
  S.notifs[who].unshift({ id: 'n' + Date.now() + Math.random().toString(36).slice(2, 5), cat: cat, title: title, body: body || '', route: route, t: 'Just now', read: false, via: via });
};
A.unread = function (who) { return A.S.notifs[who].filter(function (n) { return !n.read; }).length; };

A.bellHtml = function (who) {
  const S = A.S, n = A.unread(who), open = S.notifOpen === who;
  let h = '<div class="notif-wrap"><button type="button" class="bell" data-act="notif-toggle" data-id="' + who + '" aria-expanded="' + open + '" aria-label="Notifications, ' + n + ' unread">' + ic('bell', 20) + (n ? '<span class="bellcnt">' + n + '</span>' : '') + '</button>';
  if (open) {
    const list = S.notifs[who].slice(0, 6);
    h += '<div class="notif-pop" role="region" aria-label="Recent notifications"><div class="row between np-head"><strong>Notifications</strong><button type="button" class="btn btn-ghost btn-sm" data-act="notif-readall" data-id="' + who + '">Mark all read</button></div>' +
      (list.length ? list.map(function (x) { return notifItem(x, who, true); }).join('') : '<div class="empty" style="border:0">You are all caught up.</div>') +
      '<div class="np-foot"><button type="button" class="btn btn-block btn-sm" data-act="go" data-id="' + who + '-notifications">See all notifications ' + ic('arrow', 14) + '</button></div></div>';
  }
  return h + '</div>';
};
function notifItem(x, who, compact) {
  return '<div class="notif' + (x.read ? '' : ' unread') + '"><button type="button" class="nbody" data-act="notif-open" data-who="' + who + '" data-id="' + x.id + '"><span class="nico">' + ic(NOTIF_ICON[x.cat] || 'bell', 18) + '</span><span class="grow"><strong>' + esc(x.title) + '</strong>' +
    (compact ? '' : '<span class="nb">' + esc(x.body) + '</span>') + '<span class="nmeta">' + esc(x.t) + ' · ' + esc(x.cat) + (x.via.length ? ' · Also sent by ' + x.via.join(' and ').toLowerCase() : '') + '</span></span>' + (x.read ? '' : '<span class="dot" aria-label="Unread"></span>') + '</button>' +
    (compact ? '' : '<button type="button" class="btn btn-ghost btn-sm" data-act="notif-toggle-read" data-who="' + who + '" data-id="' + x.id + '">' + (x.read ? 'Mark unread' : 'Mark read') + '</button>') + '</div>';
}
function notifFind(who, id) { return A.S.notifs[who].filter(function (n) { return n.id === id; })[0]; }

A.ACT['notif-toggle'] = function (t) { const S = A.S, w = t.dataset.id; S.notifOpen = S.notifOpen === w ? null : w; A.render(false); };
A.ACT['notif-readall'] = function (t) { A.S.notifs[t.dataset.id].forEach(function (n) { n.read = true; }); A.render(false); };
A.ACT['notif-open'] = function (t) {
  const n = notifFind(t.dataset.who, t.dataset.id); if (!n) return;
  n.read = true; A.S.notifOpen = null;
  if (n.route) A.go(n.route); else A.render(false);
};
A.ACT['notif-toggle-read'] = function (t) { const n = notifFind(t.dataset.who, t.dataset.id); if (n) { n.read = !n.read; A.render(false); } };
A.ACT['notif-filter'] = function (t) { A.S.notifFilter = t.dataset.id; A.render(false); };
document.addEventListener('click', function (e) {
  if (A.S && A.S.notifOpen && !e.target.closest('.notif-wrap')) { A.S.notifOpen = null; A.render(false); }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && A.S && A.S.notifOpen) { A.S.notifOpen = null; A.render(false); } });

A.CHG.nprefs = function (t) {
  const w = t.dataset.who, c = t.dataset.cat, ch = t.dataset.ch;
  A.S.notifPrefs[w][c][ch] = t.checked;
  A.toast('Preference saved.');
};

function notifPage(who) {
  const S = A.S, f = S.notifFilter, all = S.notifs[who], list = all.filter(function (n) { return f === 'all' || !n.read; });
  if (who === 'manager') A.flag('notified');
  const mgr = who === 'manager';
  return pagehead('Notifications', mgr ? 'Everything that needs your attention on the property, in one place.' : 'Updates from your property manager and your account.',
    '<button type="button" class="btn btn-sm" data-act="notif-readall" data-id="' + who + '">Mark all read</button>') +
    '<div class="tabs" role="group" aria-label="Filter notifications"><button type="button" data-act="notif-filter" data-id="all" aria-pressed="' + (f === 'all') + '">All (' + all.length + ')</button><button type="button" data-act="notif-filter" data-id="unread" aria-pressed="' + (f === 'unread') + '">Unread (' + A.unread(who) + ')</button></div>' +
    '<div class="card">' + (list.length ? list.map(function (n) { return notifItem(n, who, false); }).join('') : '<div class="empty" style="border:0">' + (f === 'unread' ? 'No unread notifications.' : 'No notifications yet.') + '</div>') + '</div>' +
    '<div class="card mt16"><h3>Delivery preferences</h3><p class="small muted">In-app notifications are always on. Choose where else you want to hear about each type of update. Prototype only: no email or text is actually sent.</p><div class="tblwrap"><table class="tbl"><thead><tr><th>Type of update</th><th>In app</th><th>Email</th><th>Text</th></tr></thead><tbody>' +
    NOTIF_CATS.map(function (c) {
      const p = S.notifPrefs[who][c];
      return '<tr><td>' + ic(NOTIF_ICON[c], 16) + ' ' + c + '</td><td><span class="badge b-ok">On</span></td>' +
        '<td><label class="check" style="min-height:0;padding:0"><input type="checkbox" data-chg="nprefs" data-who="' + who + '" data-cat="' + c + '" data-ch="email"' + (p.email ? ' checked' : '') + ' aria-label="Email for ' + c + '"></label></td>' +
        '<td><label class="check" style="min-height:0;padding:0"><input type="checkbox" data-chg="nprefs" data-who="' + who + '" data-cat="' + c + '" data-ch="text"' + (p.text ? ' checked' : '') + ' aria-label="Text for ' + c + '"></label></td></tr>';
    }).join('') + '</tbody></table></div></div>';
}
A.views.member.notifications = function () { return notifPage('member'); };
A.views.manager.notifications = function () { return notifPage('manager'); };
