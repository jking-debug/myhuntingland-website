/* Guided tours on the real screens.
   A moving pointer, a spotlight and short notes walk the person through the actual pages, like a screen recording that plays itself.
   First visit: one welcome tour across the main pages. After that, a short tour the first time each remaining page opens.
   When all are done the "Getting started" box disappears and the AI assistant is the place for help. */
(function () {
  const KEY = 'mhl_tut_v3';
  let ST = {}; try { ST = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { ST = {}; }
  const save = function () { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { /* storage can be unavailable */ } };
  /* Automated test browsers skip tours unless ?tour is in the address. */
  const AUTO = !navigator.webdriver || /[?&]tour/.test(location.search);
  const reduce = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  const e2 = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  const wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  const who = function () { return A.persona(); };
  const rec = function (p) { return ST[p] || (ST[p] = { w: 0, pages: {}, done: 0 }); };

  /* ---------- the scripts ---------- */
  /* find: plain text = the smallest matching heading, button or label (a heading highlights its whole card); '@css' = a selector. */
  const WELCOME = {
    manager: {
      intro: 'You will see the real screens, a moving pointer and short notes. It takes about two minutes and you can pause, skip ahead or leave at any time.',
      covers: ['manager-dashboard', 'manager-listings', 'manager-applications', 'manager-members', 'manager-staffhome', 'manager-todo'],
      steps: [
        { route: 'manager-dashboard', find: '@main .pagehead', title: 'Your dashboard', text: 'This is home base for your property. Everything starts here.' },
        { find: '@main .kpis', title: 'Your key numbers', text: 'Open positions, dues collected, pending applications and your marketplace listing, all in one row.' },
        { find: 'Quick actions', title: 'Quick actions', text: 'The jobs you do most are one click away: write a listing, review applications, remind hunters and post news.' },
        { find: '@.secsw', title: 'Two sections', text: 'Hunters is everything about your hunters and leases. Employees is your crew, their tasks and their hours. Each has its own menu.' },
        { find: '@nav.side [data-id="manager-listings"]', title: 'Fill your lease', text: 'Listings is where you reach hunters on the marketplace.' },
        { route: 'manager-listings', find: '@main .field:has([data-act="lease-mode"])', title: 'Who is the lease for?', text: 'Lease individual spots at a price per hunter, or lease the entire property to one new group for one total price.' },
        { find: 'Generate listing with AI', title: 'Let the AI write it', text: 'It writes your listing from your property profile. You edit anything and approve it before it goes live.' },
        { route: 'manager-applications', find: '@.appcard', title: 'Applications', text: 'Hunters apply here with a note and party size. Approve and the agreement goes out for e-signature automatically.' },
        { route: 'manager-members', find: '@main .kpis', title: 'Hunters and dues', text: 'Dues collected, who is overdue and how many hunters you have. The list below shows who has paid. Remind everyone behind in one click.' },
        { route: 'manager-staffhome', find: 'Your crew right now', title: 'Your employees', text: 'The Employees section shows who is working, open tasks, work orders and low supplies.' },
        { route: 'manager-todo', find: '@main .card', title: 'Your to-do list', text: 'What needs attention is sorted by property with High, Medium and Low priority. You can add your own items too.' },
        { find: '@#cb-launch', title: 'Help is always here', text: 'That is the tour. If you get stuck, ask the assistant in this corner. It answers questions and takes you to the right screen.' }
      ]
    },
    member: {
      intro: 'You will see the real screens, a moving pointer and short notes. It takes about a minute and a half and you can pause, skip ahead or leave at any time.',
      covers: ['member-home', 'member-visits', 'member-harvest', 'member-messages'],
      steps: [
        { route: 'member-home', find: 'Welcome back', title: 'Your home page', text: 'Welcome. This is your hunter portal for the property.' },
        { find: 'Your to-do list', title: 'What needs you', text: 'Anything to pay, sign or add shows up here first.' },
        { find: '2027 membership dues', title: 'Pay your dues', text: 'See what you owe and when. Pay by bank transfer or card.' },
        { find: '2027 membership agreement', title: 'Sign your agreement', text: 'Review and sign online. A signed copy is saved to your documents.' },
        { find: '@nav [data-id="member-visits"]', title: 'Plan your visits', text: 'Add your hunting dates so your manager knows who is on the property.' },
        { route: 'member-visits', find: 'Check in and out', title: 'Check in and out', text: 'Check in when you arrive and out when you leave. You can also request guest passes.' },
        { route: 'member-harvest', find: 'Log a harvest', title: 'Log your harvest', text: 'Record the species, date and an optional photo after each hunt.' },
        { route: 'member-messages', find: '@main .tabs', title: 'Messages and news', text: 'Announcements and the property board are here. Write to your manager from this page.' },
        { find: '@#cb-launch', title: 'Help is always here', text: 'That is the tour. Ask the assistant in this corner any time.' }
      ]
    },
    market: {
      intro: 'You will see the real screens, a moving pointer and short notes. It takes about a minute and you can pause, skip ahead or leave at any time.',
      covers: ['market-search', 'market-listing'],
      steps: [
        { route: 'market-search', find: '@main .hero .wrap > h1', title: 'Find a hunting lease', text: 'Search Texas hunting leases. Searching and applying are free.' },
        { find: '@!.hero svg', title: 'Start with the map', text: 'Click a region to zoom in, then pick a county, or drag across several counties.' },
        { find: '@.filters', title: 'Narrow it down', text: 'Filter by game, price, lease length and group size. Results update right away.' },
        { find: '@.cards .lcard', title: 'Open a listing', text: 'Each card shows the price and what is open. Save the ones you like with the heart.' },
        { route: 'market-listing-1', find: 'Lease length and groups', title: 'Check the details', text: 'Read the price, lease length and rules before you apply.' },
        { find: 'Message the manager', title: 'Message the manager', text: 'Have a question before you apply? Message the listing manager right from the listing. They reply by email and text, and your contact details stay private until you book.' },
        { find: 'Apply for membership', title: 'Apply online', text: 'Choose your party size and send your request. The manager replies by email and text. You pay nothing until you are approved.' },
        { find: '@#cb-launch', title: 'Help is always here', text: 'That is the tour. Ask the assistant in this corner any time.' }
      ]
    },
    staff: {
      intro: 'You will see the real screens, a moving pointer and short notes. It takes under a minute.',
      covers: ['staff-today'],
      steps: [
        { route: 'staff-today', find: '@main .pagehead', title: 'Your day', text: 'Welcome. This page is your day at a glance.' },
        { find: 'Needs attention', title: 'Needs attention', text: 'Urgent items from your manager show up here first.' },
        { find: 'Your list for today', title: 'Your list', text: 'Tap a task when you finish it. Your manager sees it right away.' },
        { find: 'Clock out', title: 'Time clock', text: 'Clock in and out here so your hours are ready for approval.' },
        { find: '@#cb-launch', title: 'Help is always here', text: 'Ask the assistant in this corner any time.' }
      ]
    }
  };
  /* short tours, each shown once the first time that page opens */
  const PAGES = {
    manager: [
      { key: 'manager-empdocs', label: 'Employee paperwork', steps: [
        { find: '@main table', title: 'Who has turned in what', text: 'Each row is a person. Green means done, yellow means missing. Press Remind to nudge someone by email and text.' },
        { find: '@main [data-act="empdoc-remind-all"]', title: 'Remind everyone', text: 'One click reminds every person who still has paperwork open.' }] },
      { key: 'manager-dayhunts', label: 'Day hunts', steps: [
        { find: 'Your offerings', title: 'Your day hunts', text: 'Each offering is a hunt you sell to guests who are not hunters, with its own price, spots and guide.' },
        { find: 'New day hunt offering', title: 'Add an offering', text: 'Set dates, spots and price. Hunters book and sign online.' },
        { find: 'Booking requests', title: 'Booking requests', text: 'Confirm or decline each request here. Guests get an email with the meeting time.' }] },
      { key: 'manager-roster', label: 'Roster', steps: [
        { find: 'Guest policy for this lease', title: 'Your guest policy', text: 'Choose No guests, Family only or Guests welcome. The roster follows it, and hunters see it on your listing.' },
        { find: 'Add a person', title: 'Family and guests', text: 'List each hunter\u2019s spouse, kids and regular guests, and whose they are. Kids and guests each get a waiver.' },
        { find: 'Schedule', title: 'Schedule tab', text: 'Switch here to see who is on the property now, add a visit and plan stands.' }] },
      { key: 'manager-ranchinfo', label: 'Property updates', steps: [
        { find: 'Add new information', title: 'Add what is new', text: 'Type what changed in your own words, or add photos and documents. We find the facts for you.' },
        { find: 'Where your updates go', title: 'One entry, three places', text: 'It updates your property record, your marketplace page and your next AI listing.' },
        { find: 'Update history', title: 'History', text: 'Every update is kept so you can see what changed and when.' }] },
      { key: 'manager-team', label: 'Team', steps: [
        { find: 'Invite a team hunter', title: 'Invite your people', text: 'Add employees by text or email. They get a simple portal on their phone.' },
        { find: '@main table', title: 'Your people', text: 'See each person, their seat, where they work and what they can do. Open their portal or edit anything.' },
        { find: 'How team seats are billed', title: 'Seats', text: 'See how team seats are billed before you add more people.' }] },
      { key: 'manager-tasks', label: 'Tasks', steps: [
        { find: 'TO DO', title: 'Assign the work', text: 'Tasks move from To do to In progress to Done as your crew works.' },
        { find: 'New task', title: 'New task', text: 'Give each task a person and a due date. Start from a template to save time.' },
        { find: '@main button[data-act="task-note"]', title: 'Notes and photos', text: 'Your crew adds notes when they finish, so you know what was done.' }] },
      { key: 'manager-timesheets', label: 'Timesheets', steps: [
        { find: '@main table', title: 'Hours by person', text: 'Hours your crew clocked, by person and day.' },
        { find: 'Approve the week', title: 'Approve the week', text: 'Approve hours in one click when the week looks right.' },
        { find: 'Download CSV', title: 'Download', text: 'Export hours to a spreadsheet for payroll.' }] }
    ],
    member: [
      { key: 'member-services', label: 'Services', steps: [
        { find: 'Services you can request', title: 'Request a service', text: 'Ask for things like lodge cleaning or extra help. The manager is notified right away.' },
        { find: 'Payment method on file', title: 'Payment method', text: 'Save a card once so paid services take one tap.' },
        { find: 'Your requests', title: 'Your requests', text: 'Track each request until it is done.' }] },
      { key: 'member-documents', label: 'Documents', steps: [
        { find: '@main table', title: 'Your documents', text: 'Your agreement and the property rules are stored here, with their status.' },
        { find: '@main button[data-act]', title: 'Sign online', text: 'Documents waiting for you have a Sign button. A signed copy is saved for both sides.' }] },
      { key: 'member-map', label: 'Property map', steps: [
        { find: 'Legend', title: 'Read the map', text: 'Blinds, feeders, stands and gates are marked with letters. The legend explains each one.' },
        { find: 'Pin details', title: 'Pin details', text: 'Tap a pin to see its details and directions.' }] },
      { key: 'member-cameras', label: 'Trail cameras', steps: [
        { find: 'All cameras', title: 'Pick a camera', text: 'Filter photos by camera, or see them all together.' },
        { find: '@main .cam-night, @main img', title: 'Fresh photos', text: 'Recent photos with the time and temperature, so you can plan your hunt.' }] }
    ],
    market: [
      { key: 'market-dayhunts', label: 'Day hunts', steps: [
        { find: 'Browse by species', title: 'Pick a species', text: 'Day hunts are single days. Start with the animal you want to hunt.' },
        { find: '@.filters, @main form', title: 'Choose a date', text: 'Filter by county and date. Only hunts with open dates show.' },
        { find: 'How a day hunt works', title: 'How it works', text: 'Pick a date, request it, and the property confirms. Nothing is charged until it does.' }] }
    ],
    staff: [
      { key: 'staff-docs', label: 'Documents', steps: [
        { find: '@main table', title: 'Your paperwork', text: 'Tax forms, direct deposit and signed acknowledgments. Anything that needs you has a button on its row.' },
        { find: '@main [data-act="empdoc-do"]', title: 'Finish it here', text: 'Read and sign or fill out the form on your phone. A copy is saved and your manager is told.' }] }
    ]
  };

  /* ---------- finding things on the real page ---------- */
  function vis(e) { if (!e || !e.getClientRects().length) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }
  function findOne(spec) {
    if (spec.slice(0, 2) === '@!') { const all = [].slice.call(document.querySelectorAll(spec.slice(2))).filter(vis); all.sort(function (a, b) { const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return rb.width * rb.height - ra.width * ra.height; }); return all[0] || null; }
    if (spec[0] === '@') { const parts = spec.split(/,\s*(?=@)/); for (let i = 0; i < parts.length; i++) { const el = [].slice.call(document.querySelectorAll(parts[i].replace(/^@/, ''))).filter(vis)[0]; if (el) return el; } return null; }
    const t = spec.toLowerCase();
    const c = [].slice.call(document.querySelectorAll('main h1,main h2,main h3,main h4,main button,main a,main label,main th,main strong,main summary,main .k,main span,main div')).filter(function (e) { return vis(e) && e.textContent.toLowerCase().indexOf(t) >= 0 && !e.closest('#tour,#chatbot,.protobar,.guide'); });
    c.sort(function (a, b) { return a.textContent.length - b.textContent.length; });
    const e = c[0]; if (!e) return null;
    if (/^(H[1-4]|TH|STRONG|LABEL|SUMMARY)$/.test(e.tagName) || e.classList.contains('k')) return boxOf(e);
    return e;
  }
  /* A heading stands for the panel it titles: climb to the nearest visible box (border, shadow, tinted or image background) that is clearly bigger than the heading. */
  function boxOf(h) {
    const hr = h.getBoundingClientRect(), main = h.closest('main') || document.body, mr = main.getBoundingClientRect();
    let n = h.parentElement, best = null;
    for (let i = 0; i < 7 && n && n !== main && n !== document.body; i++, n = n.parentElement) {
      const r = n.getBoundingClientRect(), cs = getComputedStyle(n);
      if (r.width > mr.width * 0.97 && r.height > innerHeight * 0.9) break;
      const bordered = parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none' || parseFloat(cs.borderLeftWidth) > 0 && cs.borderLeftStyle !== 'none';
      const shadow = cs.boxShadow && cs.boxShadow !== 'none';
      const bgc = cs.backgroundColor.match(/[\d.]+/g) || [], tinted = bgc.length >= 3 && (bgc.length < 4 || +bgc[3] > 0.5) && !(+bgc[0] > 248 && +bgc[1] > 246 && +bgc[2] > 240);
      const img = cs.backgroundImage !== 'none';
      const bigger = r.height >= hr.height * 1.8 || r.width >= hr.width * 1.6;
      if ((bordered || shadow || tinted || img) && bigger && r.width >= 120) { best = n; break; }
    }
    return best || h.parentElement || h;
  }
  function find(spec) { return spec ? findOne(spec) : null; }

  /* ---------- the tour player ---------- */
  const T = { active: false, steps: [], i: 0, playing: true, tok: 0, timer: null, kind: '', p: '', key: '', start: 0, dwell: 0, left: 0, startRoute: '', el: null };
  const el$ = function (id) { return document.getElementById(id); };
  function ensureUI() {
    if (el$('tour')) return;
    const d = document.createElement('div'); d.id = 'tour';
    d.innerHTML = '<div id="tour-shield"></div><div id="tour-spot" aria-hidden="true"></div>' +
      '<div id="tour-note" role="status" aria-live="polite"><div class="tn-h"><span class="tn-n"></span><strong class="tn-t"></strong></div><p class="tn-p"></p></div>' +
      '<div id="tour-cursor" aria-hidden="true"><svg width="30" height="34" viewBox="0 0 30 34"><path d="M3 2l22 15-9.5 1.8L21 29l-4.6 2.2L11 21l-8 6z" fill="#fff" stroke="#14301e" stroke-width="2" stroke-linejoin="round"/></svg><i class="tc-rip"></i></div>' +
      '<div id="tour-bar" role="group" aria-label="Tour controls"><button type="button" data-tour="back" aria-label="Previous step">◀</button><button type="button" data-tour="play" class="tb-play" aria-label="Pause tour">❚❚</button><button type="button" data-tour="next" aria-label="Next step">▶</button>' +
      '<div class="tb-mid"><div class="tb-lab"></div><div class="tb-track"><i></i></div></div><button type="button" data-tour="exit" class="tb-exit">Skip tour</button></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      const b = e.target.closest('[data-tour]'); if (!b) return; e.stopPropagation();
      const a = b.dataset.tour;
      if (a === 'play') { T.playing ? pause() : resume(); }
      else if (a === 'next') { T.i >= T.steps.length - 1 ? endTour(true) : go(T.i + 1); }
      else if (a === 'back') { if (T.i > 0) go(T.i - 1); }
      else if (a === 'exit') { endTour(false); }
    });
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', layout);
  }
  function onKey(e) {
    if (!T.active) return;
    if (e.key === 'Escape') { e.preventDefault(); endTour(false); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); T.i >= T.steps.length - 1 ? endTour(true) : go(T.i + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); if (T.i > 0) go(T.i - 1); }
    else if (e.key === ' ' && !e.target.closest('#tour-bar')) { e.preventDefault(); T.playing ? pause() : resume(); }
  }
  function scrollToY(y, ms) {
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight); y = Math.max(0, Math.min(max, y));
    const y0 = scrollY; if (reduce() || Math.abs(y - y0) < 4) { window.scrollTo(0, y); return Promise.resolve(); }
    return new Promise(function (res) { const t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; window.scrollTo(0, y0 + (y - y0) * e); if (k < 1) requestAnimationFrame(f); else res(); })(t0); });
  }
  function cursorPoint(r) {
    if (r.height < 90) return [r.left + Math.min(r.width * 0.5, 160), r.top + r.height * 0.55];
    return [r.left + Math.min(r.width * 0.35, 240), r.top + Math.min(r.height * 0.3, 70)];
  }
  function layout() {
    if (!T.active) return;
    const S = T.steps[T.i], spot = el$('tour-spot'), note = el$('tour-note'), cur = el$('tour-cursor'); if (!S || !spot) return;
    const el = find(S.find) || T.el; T.el = el;
    const vw = innerWidth, vh = innerHeight, mobile = vw < 700;
    let r = null;
    if (el && vis(el)) {
      r = el.getBoundingClientRect();
      const pad = 8; spot.style.cssText = 'opacity:1;left:' + (r.left - pad) + 'px;top:' + (r.top - pad) + 'px;width:' + (r.width + pad * 2) + 'px;height:' + (r.height + pad * 2) + 'px';
      const pt = cursorPoint(r); cur.style.transform = 'translate(' + Math.round(pt[0]) + 'px,' + Math.round(pt[1]) + 'px)';
    } else { spot.style.opacity = '0'; cur.style.transform = 'translate(' + Math.round(vw * 0.5) + 'px,' + Math.round(vh * 0.45) + 'px)'; }
    const w = mobile ? vw - 24 : Math.min(340, vw - 24), h = note.offsetHeight || 120;
    let x, y;
    if (mobile) { x = 12; y = vh - h - 84; }
    else if (!r) { x = (vw - w) / 2; y = vh * 0.3; }
    else {
      const fits = [
        [r.right + 20, r.top, r.right + 20 + w <= vw - 12],
        [r.left - 20 - w, r.top, r.left - 20 - w >= 12],
        [Math.min(Math.max(r.left, 12), vw - w - 12), r.bottom + 18, r.bottom + 18 + h <= vh - 84],
        [Math.min(Math.max(r.left, 12), vw - w - 12), r.top - 18 - h, r.top - 18 - h >= 12]
      ];
      const f = fits.filter(function (q) { return q[2]; })[0];
      if (f) { x = f[0]; y = f[1]; } else { x = Math.max(12, Math.min(vw - w - 12, r.right - w - 20)); y = Math.max(70, r.top + 20); }
      y = Math.max(70, Math.min(y, vh - h - 84));
    }
    note.style.width = w + 'px'; note.style.left = Math.round(x) + 'px'; note.style.top = Math.round(y) + 'px';
  }
  function setBar() {
    const lab = document.querySelector('.tb-lab'); if (lab) lab.textContent = (T.kind === 'welcome' ? 'Welcome tour' : 'Page tour') + ' · step ' + (T.i + 1) + ' of ' + T.steps.length;
    const b = document.querySelector('[data-tour="back"]'); if (b) b.disabled = T.i === 0;
    const n = document.querySelector('[data-tour="next"]'); if (n) { n.textContent = T.i >= T.steps.length - 1 ? 'Finish' : '▶'; n.classList.toggle('wide', T.i >= T.steps.length - 1); n.setAttribute('aria-label', T.i >= T.steps.length - 1 ? 'Finish tour' : 'Next step'); }
    const p = document.querySelector('[data-tour="play"]'); if (p) { p.textContent = T.playing ? '❚❚' : '▶'; p.setAttribute('aria-label', T.playing ? 'Pause tour' : 'Play tour'); }
  }
  function fill(ms, from) {
    const f = document.querySelector('.tb-track i'); if (!f) return;
    f.style.transition = 'none'; f.style.width = from + '%'; void f.offsetWidth;
    if (ms > 0) { f.style.transition = 'width ' + ms + 'ms linear'; f.style.width = '100%'; }
  }
  function schedule(ms) {
    clearTimeout(T.timer); T.start = performance.now(); T.left = ms;
    if (!T.playing) { fill(0, T.dwell ? (1 - ms / T.dwell) * 100 : 0); return; }
    fill(ms, T.dwell ? (1 - ms / T.dwell) * 100 : 0);
    T.timer = setTimeout(function () { T.i >= T.steps.length - 1 ? endTour(true) : go(T.i + 1); }, ms);
  }
  function pause() { T.playing = false; clearTimeout(T.timer); T.left = Math.max(0, T.left - (performance.now() - T.start)); const f = document.querySelector('.tb-track i'); if (f) { const pct = f.getBoundingClientRect().width / (f.parentNode.getBoundingClientRect().width || 1) * 100; f.style.transition = 'none'; f.style.width = pct + '%'; } setBar(); }
  function resume() { T.playing = true; setBar(); const pct = T.dwell ? (1 - T.left / T.dwell) * 100 : 0; clearTimeout(T.timer); T.start = performance.now(); fill(T.left, pct); T.timer = setTimeout(function () { T.i >= T.steps.length - 1 ? endTour(true) : go(T.i + 1); }, T.left); }
  async function go(i) {
    const tok = ++T.tok; T.i = i; const S = T.steps[i]; clearTimeout(T.timer);
    const note = el$('tour-note'), cur = el$('tour-cursor'); note.classList.remove('on'); setBar(); fill(0, 0);
    if (S.route && A.route !== S.route) { A.go(S.route); await wait(420); if (tok !== T.tok) return; }
    else if (T.i === 0) { window.scrollTo(0, 0); }
    let el = find(S.find); T.el = el;
    if (el) {
      const r0 = el.getBoundingClientRect(), vh = innerHeight, mobile = innerWidth < 700;
      const want = mobile ? 90 : Math.max(90, (vh - Math.min(r0.height, vh * 0.55)) * 0.32);
      if (r0.top < 70 || r0.bottom > vh - 90 || Math.abs(r0.top - want) > vh * 0.45) await scrollToY(r0.top + scrollY - want, 650);
      if (tok !== T.tok) return;
      el = find(S.find) || el; T.el = el;
    }
    layout(); /* spotlight and pointer glide to the target */
    await wait(reduce() ? 0 : 750); if (tok !== T.tok) return;
    note.querySelector('.tn-n').textContent = (i + 1) + '/' + T.steps.length; note.querySelector('.tn-t').textContent = S.title; note.querySelector('.tn-p').textContent = S.text;
    layout(); note.classList.add('on');
    cur.classList.remove('click'); void cur.offsetWidth; if (el && !reduce()) cur.classList.add('click');
    T.dwell = Math.min(9500, Math.max(4200, 2600 + S.text.length * 48)); schedule(T.dwell);
  }
  function startTour(kind, steps, opts) {
    if (T.active) cleanup();
    ensureUI(); Object.assign(T, { active: true, kind: kind, steps: steps, i: 0, playing: !reduce(), tok: T.tok + 1, p: who(), key: opts.key || '', startRoute: A.route });
    document.body.classList.add('touring'); document.documentElement.style.scrollBehavior = 'auto';
    el$('tour').classList.add('on'); A.S.guideOpen = false;
    const ex = document.querySelector('.tb-exit'); if (ex) ex.textContent = kind === 'welcome' ? 'Skip tour' : 'Skip tips';
    const c = el$('tour-cursor'); c.style.transform = 'translate(' + (innerWidth - 90) + 'px,' + (innerHeight - 90) + 'px)';
    go(0);
  }
  function cleanup() { clearTimeout(T.timer); T.tok++; T.active = false; const t = el$('tour'); if (t) t.remove(); document.body.classList.remove('touring'); document.documentElement.style.scrollBehavior = ''; document.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', layout); }
  function endTour(completed) {
    const kind = T.kind, p = T.p, start = T.startRoute; cleanup();
    const r = rec(p);
    if (kind === 'welcome') { r.w = 1; if (completed) (WELCOME[p].covers || []).forEach(function (k) { r.pages[k] = 1; }); save(); if (A.route !== start) A.go(start); else A.render(false); }
    else { save(); A.render(false); }
    if (isDone(p) && !r.done) finish(p);
  }

  /* ---------- progress ---------- */
  function pages(p) { return PAGES[p] || []; }
  function pkey() { const r = A.route || ''; return /^market-listing-/.test(r) ? 'market-listing' : r; }
  function counts(p) { const r = rec(p), pg = pages(p), n = (r.w ? 1 : 0) + pg.filter(function (x) { return r.pages[x.key]; }).length; return { n: n, total: 1 + pg.length }; }
  function isDone(p) { const r = rec(p); return !!r.done || (!!r.w && pages(p).every(function (x) { return r.pages[x.key]; })); }
  function finish(p) {
    const r = rec(p); if (r.done) return; r.done = 1; save();
    A.toast('Tutorials complete. Ask the assistant in the corner any time you need help.');
    if (A.chatSay) A.chatSay('You have finished the tutorials. From here, just ask me anything about MyHuntingLand and I will point you to the right screen.');
  }

  /* ---------- the welcome card ---------- */
  function openWelcome(p) {
    if (el$('tutwelcome')) return;
    const W = WELCOME[p], r = document.createElement('div'); r.id = 'tutwelcome';
    r.innerHTML = '<div class="tw-back"><div class="tw tw-sm" role="dialog" aria-modal="true" aria-labelledby="tw-t"><div class="tw-ic" aria-hidden="true">▶</div><h2 id="tw-t">Welcome to MyHuntingLand</h2><p>' + e2(W.intro) + '</p>' +
      '<div class="tw-nav" style="justify-content:center;flex-direction:column;gap:8px"><button type="button" class="btn btn-primary btn-lg" data-act="tut-start">Start the guided tour</button><button type="button" class="tw-skip" data-act="tut-later">Skip for now</button></div></div></div>';
    document.body.appendChild(r); const b = r.querySelector('[data-act="tut-start"]'); if (b) b.focus({ preventScroll: true });
    r.addEventListener('keydown', function (e) { if (e.key === 'Escape') A.ACT['tut-later'](); });
  }
  function closeWelcome() { const r = el$('tutwelcome'); if (r) r.remove(); }
  A.ACT['tut-start'] = function () { const p = who(); closeWelcome(); startTour('welcome', WELCOME[p].steps, {}); };
  A.ACT['tut-later'] = function () { const p = who(); closeWelcome(); rec(p).w = 1; save(); if (isDone(p)) finish(p); A.render(false); };
  A.ACT['tut-open'] = function () { const p = who(); A.S.guideOpen = false; A.render(false); startTour('welcome', WELCOME[p].steps, {}); };
  A.ACT['tut-page'] = function (t) {
    const p = who(), pg = pages(p).filter(function (x) { return x.key === t.dataset.id; })[0]; if (!pg) return;
    A.S.guideOpen = false;
    if (A.route !== pg.key) A.go(pg.key);
    setTimeout(function () { startTour('page', pg.steps, { key: pg.key }); }, 450);
  };
  A.ACT['tut-skipall'] = function () { const p = who(); rec(p).w = 1; pages(p).forEach(function (x) { rec(p).pages[x.key] = 1; }); save(); if (T.active) cleanup(); closeWelcome(); finish(p); A.render(false); };
  A.ACT['tut-hideflow'] = function () { rec(who()).flowHidden = 1; save(); A.S.guideOpen = false; A.render(false); };
  A.ACT['tut-restart'] = function () { ST = {}; save(); A.S.guideOpen = false; A.toast('Tutorials restarted.'); A.render(false); };

  /* ---------- the Getting started box (replaces the prototype's Guided demo box) ---------- */
  const _gh = A.guideHtml;
  /* The helper button is only shown where it helps:
     1) a screen that is the next unfinished step of the lease walk-through (a workflow shown for the first time).
     A page's own first-time tour starts by itself the first time the page opens, so it needs no button.
     Everywhere else (sign-up and setup screens, pages already toured, pages with no tour) there is no button. */
  function guideCtx(p) {
    if (T.active || el$('tutwelcome') || A.S.modal) return null;
    const r = rec(p);
    /* A page's own first-time tour starts by itself (see the render hook), so it needs no button. */
    if (r.flowHidden) return null;
    if (A.guideSteps) {
      const nx = A.guideSteps.filter(function (s) { return !A.S.flags[s.k]; })[0];
      if (nx && !(A.S.acct && !A.S.acct.registered) && nx.go() === A.route) return { kind: 'flow', step: nx };
    }
    return null;
  }
  A.guideCtx = function () { return guideCtx(who()); };
  A.guideHtml = function () {
    const p = who(), ctx = guideCtx(p);
    if (!ctx) return '';
    let h = '<button type="button" class="btn btn-yellow guide-fab" data-act="guide" aria-expanded="' + A.S.guideOpen + '">' + ic('play', 16) + '<span class="fl"> How this works</span></button>';
    if (A.S.guideOpen) {
      h += '<div class="guide" role="region" aria-label="Lease walk-through"><h3>Follow one lease from listing to paid hunter</h3><p class="small muted">Each step jumps to the right screen. This box goes away when you finish.</p>';
      A.guideSteps.forEach(function (s, i) { const d = A.S.flags[s.k]; h += '<div class="gstep' + (d ? ' done' : '') + '"><span class="no">' + (d ? ic('check', 14) : i + 1) + '</span><div class="grow"><strong>' + s.title + '</strong><div class="small muted">' + s.sub + '</div><button type="button" class="btn btn-sm mt8" data-act="guide-go" data-id="' + i + '">' + (d ? 'Revisit' : 'Go to step') + ' ' + ic('arrow', 14) + '</button></div></div>'; });
      h += '<div class="row row-wrap mt16"><button type="button" class="btn btn-ghost btn-sm" data-act="tut-hideflow">Hide the walk-through</button></div></div>';
    }
    return h;
  };
  const _reset = A.ACT.reset; A.ACT.reset = function () { ST = {}; save(); if (T.active) cleanup(); closeWelcome(); _reset.apply(this, arguments); };

  /* ---------- hook into every render ---------- */
  let pend = 0;
  const _render = A.render;
  A.render = function () {
    const o = _render.apply(this, arguments);
    if (!AUTO) return o;
    if (T.active) { setTimeout(layout, 30); return o; }
    const p = who(); if (!WELCOME[p]) return o;
    if (!rec(p).w && !isDone(p)) { if (!A.S.modal) openWelcome(p); return o; }
    const k = pkey(), pg = pages(p).filter(function (x) { return x.key === k; })[0];
    if (pg && !rec(p).pages[k] && !el$('tutwelcome') && !A.S.modal && !pend) {
      pend = 1; const route = A.route;
      setTimeout(function () { pend = 0; if (T.active || A.route !== route || rec(p).pages[k] || A.S.modal || who() !== p) return; rec(p).pages[k] = 1; save(); startTour('page', pg.steps, { key: k }); }, 650);
    }
    return o;
  };
  window.__mhlTut = { reset: function () { ST = {}; save(); } };
})();
