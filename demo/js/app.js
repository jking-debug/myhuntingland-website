/* Core: state, router, event delegation, shared chrome (prototype bar, modal, toast, guide). */

const A = { S: null, route: 'market-search', ACT: {}, CHG: {}, shell: {}, modals: {}, views: { member: {}, manager: {} } };

const esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
const money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
const initials = function (n) { return n.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2); };

A.start = function () {
  A.S = SEED();
  A.route = (location.hash || '').replace('#', '') || 'market-search';
  if (/^solo/.test(A.route)) { A.route = 'market-search'; try { location.hash = 'market-search'; } catch (e) { /* ignore */ } } /* the personal lease dashboard was removed */
  window.addEventListener('hashchange', function () {
    let r = (location.hash || '').replace('#', '');
    if (/^solo/.test(r)) { r = 'market-search'; try { location.hash = r; } catch (e) { /* ignore */ } }
    if (r && r !== A.route) { A.route = r; A.render(true); }
  });
  document.addEventListener('click', A.onClick);
  document.addEventListener('change', A.onChange);
  document.addEventListener('input', A.onInput);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && A.S.modal) A.closeModal(); });
  A.render(true);
};

A.persona = function () {
  return A.route.indexOf('manager') === 0 ? 'manager' : A.route.indexOf('member') === 0 ? 'member' : 'market';
};
A.go = function (r) {
  A.route = r;
  try { location.hash = r; } catch (e) { /* ignore */ }
  A.S.modal = null;
  A.render(true);
};
A.flag = function (k) { A.S.flags[k] = true; };
A.log = function (txt) { A.S.activity.unshift({ t: 'Just now', txt: txt }); };
A.listingOpen = function (l) { return l.own ? A.S.ranch.open : l.open; };

/* ---------- render ---------- */
A.focusKey = function () {
  const a = document.activeElement;
  if (!a || a === document.body || !a.dataset) return null;
  if (a.dataset.f) return '[data-f="' + a.dataset.f + '"]';
  if (a.dataset.act) return '[data-act="' + a.dataset.act + '"]' + (a.dataset.id ? '[data-id="' + a.dataset.id + '"]' : '');
  if (a.dataset.chg) return '[data-chg="' + a.dataset.chg + '"]';
  return null;
};
A.render = function (toTop) {
  const y = window.scrollY, fk = toTop ? null : A.focusKey();
  const p = A.persona();
  let body = A.shell[p]();
  if (p === 'market' && body.indexOf('<main') < 0) { const i = body.indexOf('</header>'); if (i > 0) body = body.slice(0, i + 9) + '<main id="main">' + body.slice(i + 9) + '</main>'; }
  document.getElementById('app').innerHTML = A.protobar() + body + A.footer() + A.guideHtml() + A.modalHtml();
  window.scrollTo(0, toTop ? 0 : y);
  if (fk) { const el = document.querySelector(fk); if (el) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } } }
  if (A.afterRender) { const f = A.afterRender; A.afterRender = null; f(); }
  document.title = 'MyHuntingLand prototype: ' + ({ market: 'Marketplace', manager: 'Lease manager portal', member: 'Hunter portal' })[p];
};

A.protobar = function () {
  const p = A.persona();
  const b = function (id, label) { const n = (id !== 'market' && A.unread) ? A.unread(id) : 0; return '<button type="button" data-act="persona" data-id="' + id + '" aria-pressed="' + (p === id) + '">' + label + (n ? ' <span class="pbcnt" aria-label="' + n + ' unread notifications">' + n + '</span>' : '') + '</button>'; };
  return '<div class="protobar" role="region" aria-label="Prototype controls">' +
    '<span class="tag">Demo · sample properties · <a href="/" style="color:inherit;text-decoration:underline">Back to myhuntingland.com</a></span>' +
    '<div class="seg" role="group" aria-label="Choose which experience to view">' + b('market', 'Hunter: marketplace') + b('manager', 'Lease manager') + b('member', 'Hunter: my lease') + '</div>' +
    '<span class="sp"></span><button type="button" class="pb-btn" data-act="reset">Reset demo</button></div>';
};
A.footer = function () {
  return '<footer class="foot-note">This is a demo of MyHuntingLand. Every property, person, price and picture here is sample content, not a real listing, and no payment is taken.</footer>';
};

/* ---------- events ---------- */
A.onClick = function (e) {
  const t = e.target.closest('[data-act]');
  if (!t) { if (e.target.classList && e.target.classList.contains('mback')) A.closeModal(); return; }
  const fn = A.ACT[t.dataset.act];
  if (fn) { e.preventDefault(); fn(t, e); }
};
A.onChange = function (e) {
  const t = e.target;
  if (t.dataset && t.dataset.f && A.CHG.f) { A.CHG.f(t); return; }
  if (t.dataset && t.dataset.chg && A.CHG[t.dataset.chg]) A.CHG[t.dataset.chg](t, e);
};
A.onInput = function (e) {
  const t = e.target;
  if (t.dataset && t.dataset.f === 'q') { A.S.f.q = t.value; A.refreshSearch && A.refreshSearch(); }
  else if (t.dataset && t.dataset.inp && A.CHG[t.dataset.inp]) A.CHG[t.dataset.inp](t, e);
};

/* ---------- toast ---------- */
A.toast = function (msg, label, route) {
  const box = document.getElementById('toasts');
  const d = document.createElement('div');
  d.className = 'toast'; d.setAttribute('role', 'status');
  d.innerHTML = '<span>' + esc(msg) + '</span>' + (label ? '<button type="button">' + esc(label) + '</button>' : '');
  if (label) d.querySelector('button').onclick = function () { d.remove(); A.go(route); };
  while (box.children.length >= 2) box.removeChild(box.firstChild);
  box.appendChild(d);
  setTimeout(function () { if (d.parentNode) d.remove(); }, 6500);
};

/* ---------- modal ---------- */
A.openModal = function (type, data) { A.S.modal = { type: type, data: data || {} }; A.render(false); const m = document.querySelector('.modal'); if (m) { const f = m.querySelector('input,select,textarea,button.btn-primary'); if (f) f.focus({ preventScroll: true }); } };
A.closeModal = function () { A.S.modal = null; A.render(false); };
A.modalHtml = function () {
  const m = A.S.modal;
  if (!m || !A.modals[m.type]) return '';
  const inner = A.modals[m.type](m.data);
  return '<div class="mback" role="presentation"><div class="modal' + (inner.wide ? ' wide' : '') + '" role="dialog" aria-modal="true" aria-labelledby="mtitle">' +
    '<button type="button" class="x" data-act="close-modal" aria-label="Close dialog">' + ic('x', 18) + '</button>' + inner.html + '</div></div>';
};
A.ACT['close-modal'] = function () { A.closeModal(); };
A.val = function (id) { const el = document.getElementById(id); return el ? el.value.trim() : ''; };

/* ---------- prototype bar actions ---------- */
A.ACT.persona = function (t) {
  const id = t.dataset.id;
  A.go(id === 'market' ? 'market-search' : id === 'manager' ? 'manager-dashboard' : 'member-home');
};
A.ACT.go = function (t) { A.go(t.dataset.id); };
A.ACT.reset = function () {
  const open = A.S.guideOpen;
  A.S = SEED(); A.S.guideOpen = open;
  A.go('market-search');
  A.toast('Demo reset. All sample data is back to its starting state.');
};

/* ---------- guided demo ---------- */
A.guideSteps = [
  { k: 'published', title: 'Manager creates a listing with AI', sub: 'Enter a few details and MyHuntingLand drafts the listing from the property profile.', go: function () { return 'manager-listings'; } },
  { k: 'applied', title: 'A hunter finds the lease and applies', sub: 'Open the new listing on the marketplace and apply for a membership.', go: function () { return A.S.published ? 'market-listing-100' : 'market-search'; } },
  { k: 'approved', title: 'Manager approves the application', sub: 'Approve, send the agreement, and watch open positions update.', go: function () { return 'manager-applications'; } },
  { k: 'paid', title: 'Hunter pays dues online', sub: 'Pay by bank transfer or card; the manager dashboard updates.', go: function () { return 'member-home'; } },
  { k: 'signed', title: 'Hunter signs the 2027 agreement', sub: 'The e-signature is stored as a signed copy for both sides.', go: function () { return 'member-documents'; } },
  { k: 'announced', title: 'Manager posts an announcement', sub: 'It shows up in every hunter portal.', go: function () { return 'manager-announcements'; } }
];
A.guideHtml = function () {
  const done = A.guideSteps.filter(function (s) { return A.S.flags[s.k]; }).length;
  let h = '<button type="button" class="btn btn-yellow guide-fab" data-act="guide" aria-expanded="' + A.S.guideOpen + '">' + ic('play', 16) + '<span class="fl"> Guided demo</span> <span class="badge b-mute">' + done + '/' + A.guideSteps.length + '</span></button>';
  if (A.S.guideOpen) {
    h += '<div class="guide" role="region" aria-label="Guided demo"><h3>Walk through the product</h3><p class="small muted">Follow one lease from listing to paid hunter. Each step jumps to the right screen.</p>';
    A.guideSteps.forEach(function (s, i) {
      const d = A.S.flags[s.k];
      h += '<div class="gstep' + (d ? ' done' : '') + '"><span class="no">' + (d ? ic('check', 14) : i + 1) + '</span><div class="grow"><strong>' + s.title + '</strong><div class="small muted">' + s.sub + '</div>' +
        '<button type="button" class="btn btn-sm mt8" data-act="guide-go" data-id="' + i + '">' + (d ? 'Revisit' : 'Go to step') + ' ' + ic('arrow', 14) + '</button></div></div>';
    });
    h += '</div>';
  }
  return h;
};
A.ACT.guide = function () { A.S.guideOpen = !A.S.guideOpen; A.render(false); };
A.ACT['guide-go'] = function (t) {
  const s = A.guideSteps[+t.dataset.id];
  if (s.k === 'applied' && !A.S.published) A.toast('Publish the listing in step 1 first, then it will appear on the marketplace.');
  const r = s.go(); A.S.guideOpen = true; A.go(r);
};
