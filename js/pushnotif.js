/* Phone notifications, built the way the best social apps do it, but tuned to what matters on a hunting property.
   1. Every notification gets a PRIORITY (urgent, important, helpful) so we only buzz the phone for what deserves it.
   2. It names who, what and when, and carries a one-tap action (Review, Reply, Pay now).
   3. Quiet hours hold the non-urgent ones until morning; a daily summary collects the rest.
   4. Similar low-priority updates are grouped into one ("Marcus checked in, and 2 more").
   5. Every notification shows how it reached you and lets you mute that kind with one tap.
   Prototype: the banners and phone preview below show what a real push looks like. No real push, text or email is sent. */
(function () {
  const PRI = { urgent: ['Urgent', 'b-bad'], important: ['Important', 'b-warn'], helpful: ['Helpful', 'b-mute'] };
  const PUSH_DEFAULT = /Payments|Applications|Day hunt|Service|Requests|Messages/;
  const ACTION = {
    'Payments and dues': { manager: ['Send a reminder', 'manager-members'], member: ['Pay now', 'member-home'] },
    'Applications and hunters': ['Review application'], 'Day hunt bookings': ['Review booking'], 'Messages and announcements': ['Reply'],
    'Service requests': ['Approve or decline'], 'Requests': ['Approve or decline'], 'Harvests': ['See the harvest'], 'Visits and check-ins': ['See who is here'],
    'Work days and tasks': ['Open work days'], 'Guest passes': ['Review pass'], 'Team and schedule': ['Review']
  };
  const hr12 = function (h) { h = ((h % 24) + 24) % 24; return (h % 12 || 12) + (h < 12 ? ' AM' : ' PM'); };

  A.priOf = function (n) {
    if (n.pri) return n.pri;
    const t = (n.title + ' ' + (n.body || '')).toLowerCase();
    if (/past due|overdue|failed|expires|expiring|cancel|needs approval|within 24|urgent|emergency|safety/.test(t)) return 'urgent';
    if (/^(Payments and dues|Applications and members|Day hunt bookings|Service requests|Requests)$/.test(n.cat) || /sent you a message/.test(t)) return 'important';
    return 'helpful';
  };
  const cfg = function (who) {
    const S = A.S; if (!S.push) S.push = { device: true, phone: '(361) 555-0144', sim2am: false };
    if (!S.push[who]) S.push[who] = { on: true, quiet: true, from: 21, to: 5, urgentThrough: true, digest: true, digestAt: 7, escalate: true };
    return S.push[who];
  };
  const catPref = function (who, cat) { const p = (A.S.notifPrefs && A.S.notifPrefs[who] && A.S.notifPrefs[who][cat]) || {}; return p; };
  const pushOn = function (who, cat, pri) { const p = catPref(who, cat); if (pri === 'urgent') return true; return p.push === undefined ? PUSH_DEFAULT.test(cat) : !!p.push; };
  const inQuiet = function (c) { const h = A.S.push.sim2am ? 2 : 16.5; return c.quiet && (c.from > c.to ? (h >= c.from || h < c.to) : (h >= c.from && h < c.to)); };
  function decide(who, n) {
    const c = cfg(who), out = { push: false, line: '' }; const pri = n.pri;
    if (!c.on || !A.S.push.device) { out.line = 'In the app only. Phone alerts are off.'; return out; }
    if (pushOn(who, n.cat, pri)) {
      if (inQuiet(c) && !(pri === 'urgent' && c.urgentThrough)) out.line = 'Held until ' + hr12(c.to) + ' (quiet hours). It is in your ' + hr12(c.digestAt) + ' summary too.';
      else { out.push = true; out.line = 'Sent to your phone' + ((n.via || []).indexOf('Text') >= 0 ? ' and by text' : '') + (pri === 'urgent' && c.escalate ? '. We text you if it is still unread in 2 hours.' : '.'); }
    } else out.line = c.digest ? 'Not sent to your phone. It is in your ' + hr12(c.digestAt) + ' summary.' : 'In the app only.';
    return out;
  }

  /* ---- the engine: priority, delivery, grouping, banner ---- */
  const _notify = A.notify;
  const fire = function (who, cat, title, body, route, opts) {
    opts = opts || {}; const list = A.S.notifs && A.S.notifs[who];
    if (!list || !A.S.notifPrefs[who]) return _notify.call(A, who, cat, title, body, route);
    const pri = opts.pri || A.priOf({ cat: cat, title: title, body: body }), prev = list[0];
    if (!opts.force && pri === 'helpful' && prev && !prev.read && prev.cat === cat && prev.route === route && prev.pri === 'helpful') {
      prev.parts = prev.parts || [{ title: prev.title, body: prev.body }]; prev.parts.unshift({ title: title, body: body });
      prev.title = title + ', and ' + (prev.parts.length - 1) + ' more'; prev.body = prev.parts.map(function (p) { return p.title; }).slice(0, 3).join(' · '); prev.t = 'Just now'; prev.grouped = prev.parts.length;
      return;
    }
    _notify.call(A, who, cat, title, body, route);
    const n = list[0]; n.pri = pri; const d = decide(who, n); n.delivery = d.line; n.pushed = d.push;
    if (d.push) A.pushBanner(n, who);
  };
  A.notify = function (who, cat, title, body, route) { return fire(who, cat, title, body, route); };

  /* ---- the banner that slides in, like a real phone push ---- */
  const actOf = function (n, who) { const a = ACTION[n.cat]; const v = a && !Array.isArray(a) ? a[who] : a; return v || ['Open']; };
  A.pushBanner = function (n, who) {
    let st = document.getElementById('pushstack'); if (!st) { st = document.createElement('div'); st.id = 'pushstack'; st.setAttribute('aria-live', 'polite'); document.body.appendChild(st); }
    const a = actOf(n, who), el = document.createElement('div'); el.className = 'pushb pri-' + n.pri;
    el.innerHTML = '<div class="pb-ico">' + ic('bell', 18) + '</div><div class="pb-main"><div class="pb-top"><strong>MyHuntingLand</strong><span>now</span></div><div class="pb-t">' + esc(n.title) + '</div><div class="pb-b">' + esc(n.body || '') + '</div>' +
      '<div class="pb-act"><button type="button" data-pushgo="1">' + esc(a[0]) + '</button><button type="button" data-pushx="1">Dismiss</button></div></div>';
    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-pushx]')) { el.remove(); return; }
      el.remove(); n.read = true; if (n.route) A.go(n.route); else A.render(false);
    });
    st.appendChild(el); while (st.children.length > 3) st.firstChild.remove();
    setTimeout(function () { el.classList.add('out'); setTimeout(function () { el.remove(); }, 400); }, 8000);
  };

  /* ---- each notification: importance, delivery line, one-tap action, mute ---- */
  const _item = notifItem;
  notifItem = function (x, who, compact) {
    x.pri = A.priOf(x); const p = PRI[x.pri];
    let h = _item.call(this, x, who, compact).replace('<span class="nmeta">', '<span class="nmeta"><span class="badge ' + p[1] + '">' + p[0] + '</span> ');
    if (compact) return h;
    const a = actOf(x, who);
    const extra = '<div class="nx">' + (x.delivery ? '<div class="small muted">' + ic('bell', 13) + ' ' + esc(x.delivery) + '</div>' : '') +
      '<div class="row row-wrap mt8"><button type="button" class="btn btn-sm btn-primary" data-act="notif-open" data-who="' + who + '" data-id="' + x.id + '">' + esc(a[0]) + '</button>' +
      '<button type="button" class="btn btn-sm" data-act="push-mute" data-who="' + who + '" data-id="' + x.id + '">Fewer like this</button><button type="button" class="btn btn-ghost btn-sm" data-act="push-snooze" data-who="' + who + '" data-id="' + x.id + '">Snooze 1 day</button></div></div>';
    return h.replace('<div class="notif', '<div class="notif nx-on').replace(/<\/div>$/, extra + '</div>');
  };
  A.ACT['push-mute'] = function (t) {
    const n = notifFind(t.dataset.who, t.dataset.id); if (!n) return;
    const p = catPref(t.dataset.who, n.cat); if (n.pri === 'urgent') { A.toast('Urgent alerts always reach you. We only buzz your phone for ones that matter.'); return; }
    p.push = false; A.render(false); A.toast('Done. We will stop buzzing your phone about "' + n.cat.toLowerCase() + '". They still show here and in your summary.');
  };
  A.ACT['push-snooze'] = function (t) { const n = notifFind(t.dataset.who, t.dataset.id); if (n) { n.read = true; A.render(false); A.toast('Snoozed. We will remind you tomorrow morning.'); } };

  /* ---- settings, phone preview and test buttons on the Notifications page ---- */
  const matrix = function (who) {
    return '<table class="tbl"><thead><tr><th>Type of update</th><th>Usually</th><th>Phone</th><th>Text</th><th>Email</th></tr></thead><tbody>' + NOTIF_CATS.map(function (c) {
      const p = catPref(who, c), usual = PUSH_DEFAULT.test(c) ? 'important' : 'helpful';
      const cb = function (ch, on) { return '<td><label class="check" style="min-height:0;padding:0"><input type="checkbox" data-chg="nprefs" data-who="' + who + '" data-cat="' + c + '" data-ch="' + ch + '"' + (on ? ' checked' : '') + ' aria-label="' + ch + ' for ' + c + '"></label></td>'; };
      return '<tr><td>' + ic(NOTIF_ICON[c] || 'bell', 16) + ' ' + c + '</td><td><span class="badge ' + PRI[usual][1] + '">' + PRI[usual][0] + '</span></td>' + cb('push', p.push === undefined ? PUSH_DEFAULT.test(c) : p.push) + cb('text', p.text) + cb('email', p.email) + '</tr>';
    }).join('') + '</tbody></table>';
  };
  const hourSel = function (id, k, v, opts) { return '<select id="' + id + '" data-chg="pushcfg" data-k="' + k + '" aria-label="' + id + '">' + opts.map(function (h) { return '<option value="' + h + '"' + (h === v ? ' selected' : '') + '>' + hr12(h) + '</option>'; }).join('') + '</select>'; };
  const chk = function (k, on, label, sub) { return '<label class="check ps-chk"><input type="checkbox" data-chg="pushcfg" data-k="' + k + '"' + (on ? ' checked' : '') + '><span><strong>' + label + '</strong>' + (sub ? '<br><span class="small muted">' + sub + '</span>' : '') + '</span></label>'; };
  A.CHG.pushcfg = function (t) {
    const who = /^member-/.test(A.route) ? 'member' : 'manager', c = cfg(who), k = t.dataset.k;
    if (k === 'device') A.S.push.device = t.checked; else if (k === 'sim2am') A.S.push.sim2am = t.checked;
    else if (t.type === 'checkbox') c[k] = t.checked; else c[k] = parseInt(t.value, 10);
    A.render(false); A.toast('Saved.');
  };
  const hours = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
  function phoneMock(who) {
    const items = A.S.notifs[who].slice(0, 3);
    return '<div class="phone" aria-label="Preview of notifications on a phone lock screen"><div class="ph-time">2:24</div><div class="ph-date">Wed Dec 2</div>' + items.map(function (n) {
      n.pri = A.priOf(n); const a = actOf(n, who);
      return '<div class="ph-card pri-' + n.pri + '"><div class="pb-ico">' + ic('bell', 16) + '</div><div class="pb-main"><div class="pb-top"><strong>MyHuntingLand</strong><span>' + (n.t === 'Just now' ? 'now' : esc(n.t)) + '</span></div><div class="pb-t">' + esc(n.title) + '</div><div class="pb-b">' + esc(n.body || '') + '</div><div class="pb-act"><span>' + esc(a[0]) + '</span></div></div></div>';
    }).join('') + '</div>';
  }
  function digestText(who) {
    const un = A.S.notifs[who].filter(function (n) { return !n.read; }), by = {}; un.forEach(function (n) { by[A.priOf(n)] = (by[A.priOf(n)] || 0) + 1; });
    const nm = who === 'manager' ? 'Rene' : 'Alex';
    return 'Good morning, ' + nm + '. ' + (un.length ? (by.urgent ? by.urgent + ' thing' + (by.urgent > 1 ? 's' : '') + ' need you today. ' : '') + (by.important ? by.important + ' important update' + (by.important > 1 ? 's' : '') + ' waiting. ' : '') + (by.helpful ? by.helpful + ' other update' + (by.helpful > 1 ? 's' : '') + ' for when you have a minute.' : '') : 'You are all caught up.');
  }
  function settings(who) {
    const c = cfg(who), S = A.S.push;
    return '<div class="card mt16" id="push-settings"><h3>' + ic('bell', 18) + ' How we notify you</h3>' +
      '<p class="muted">We only buzz your phone for what matters, and we say exactly who, what and when so you can act from the lock screen. Everything else waits in the app and in one morning summary.</p>' +
      '<div class="grid3 ps-tiers"><div class="ps-tier"><span class="badge b-bad">Urgent</span><p class="small">Money overdue, a request about to expire, anything unsafe. Reaches your phone right away, even in quiet hours if you allow it.</p></div>' +
      '<div class="ps-tier"><span class="badge b-warn">Important</span><p class="small">A new application, a booking, a payment, a message from a person. Phone alert, held for morning during quiet hours.</p></div>' +
      '<div class="ps-tier"><span class="badge b-mute">Helpful</span><p class="small">Check-ins, harvests, announcements. In the app and your summary. Similar ones are grouped into one.</p></div></div>' +
      '<div class="grid2 mt16"><div>' + chk('on', c.on, 'Phone alerts', 'Install the MyHuntingLand app or add it to your Home Screen, then tap Allow.') +
      '<label class="check ps-chk"><input type="checkbox" data-chg="pushcfg" data-k="device"' + (S.device ? ' checked' : '') + '><span><strong>This phone is connected</strong><br><span class="small muted">iPhone · text messages go to ' + esc(S.phone) + '</span></span></label>' +
      chk('escalate', c.escalate, 'Do not let urgent ones slip', 'If an urgent alert is still unread after 2 hours, we also send a text.') + '</div>' +
      '<div>' + chk('quiet', c.quiet, 'Quiet hours', 'Non-urgent alerts wait until morning.') + '<div class="row ps-hours"><span>From</span>' + hourSel('ps-from', 'from', c.from, hours) + '<span>to</span>' + hourSel('ps-to', 'to', c.to, hours) + '</div>' +
      chk('urgentThrough', c.urgentThrough, 'Let urgent alerts through', 'Overdue money or safety can still wake you.') + chk('digest', c.digest, 'Daily summary', 'One message with everything else.') + '<div class="row ps-hours"><span>Send it at</span>' + hourSel('ps-dg', 'digestAt', c.digestAt, [5, 6, 7, 8, 9, 10, 12, 17, 18]) + '</div></div></div>' +
      '<h4 class="mt16">Pick what reaches your phone</h4>' + '<div class="tblwrap">' + matrix(who) + '</div><p class="xs muted mt8">Urgent alerts always come through. Turn a type off here, or tap "Fewer like this" on any notification above.</p>' +
      '<div class="grid2 mt16"><div><h4>See it on a phone</h4><p class="small muted">This is how your latest notifications look on a lock screen.</p>' + phoneMock(who) + '</div>' +
      '<div><h4>Try it</h4><p class="small muted">Send yourself a test. A banner slides in like a real push.</p><div class="row row-wrap"><button type="button" class="btn btn-sm" data-act="push-test" data-id="urgent">Urgent</button><button type="button" class="btn btn-sm" data-act="push-test" data-id="important">Important</button><button type="button" class="btn btn-sm" data-act="push-test" data-id="helpful">Helpful</button></div>' +
      '<label class="check mt8"><input type="checkbox" data-chg="pushcfg" data-k="sim2am"' + (S.sim2am ? ' checked' : '') + '> Pretend it is 2 AM to see quiet hours work</label>' +
      '<div class="note note-blue mt16">' + ic('mail', 18) + '<span><strong>Your ' + hr12(c.digestAt) + ' summary.</strong> ' + esc(digestText(who)) + '</span></div></div></div>' +
      '<p class="xs muted mt8">Prototype: no real push, text or email is sent.</p></div>';
  }
  const _np = notifPage;
  notifPage = function (who) { return _np.call(this, who).replace(/<div class="card mt16"><h3>Delivery preferences<\/h3>[\s\S]*$/, '') + settings(who); };
  const SAMPLES = {
    manager: { urgent: ['Payments and dues', 'Hank Doyle is 12 days past due', '$2,400 in 2026 dues is overdue. Send a reminder now.', 'manager-members'], important: ['Applications and hunters', 'Jordan Pike applied for a position', 'Party of 2, referred by Wes Calloway. Reply within 24 hours to keep the spot.', 'manager-applications'], helpful: ['Visits and check-ins', 'Marcus Delgado checked in at North Pasture Blind', 'Checked in at 5:10 AM.', 'manager-roster'] },
    member: { urgent: ['Payments and dues', 'Your 2027 dues are past due', '$5,200 was due Jan 15. Pay now to keep your spot on the lease.', 'member-home'], important: ['Messages and announcements', 'Rene sent you a message', 'The gate code changes Dec 1. New code inside.', 'member-messages'], helpful: ['Harvests', 'Tom Hartley logged a doe', 'Creek Bottom Blind, this morning.', 'member-harvest'] }
  };
  A.ACT['push-test'] = function (t) {
    const who = /^member-/.test(A.route) ? 'member' : 'manager', s = SAMPLES[who][t.dataset.id];
    fire(who, s[0], s[1], s[2], s[3], { pri: t.dataset.id, force: true });
    A.render(false);
    const n = A.S.notifs[who][0];
    if (!n.pushed) A.toast(n.delivery);
  };
})();
