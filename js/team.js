/* Team and staff, manager side.
   A ranch manager can invite employees. Each person gets their own staff portal (see staffportal.js) and a seat that is billed per person:
   the owner is included in the ranch plan, co-managers and office users are manager seats, everyone else is a field staff seat. */

const NOW_MIN = 16 * 60 + 30;   // the prototype's "now": 4:30 PM on TODAY_S
const ROLES = {
  'Co-manager':       { seat: 'admin', perms: { assign: 1, contacts: 1, supplies: 1, harvest: 1 }, blurb: 'Full manager tools. Can open the manager portal.' },
  'Office and books': { seat: 'admin', perms: { assign: 1, contacts: 1, supplies: 1, harvest: 0 }, blurb: 'Hunters, dues, schedules and paperwork.' },
  'Foreman':          { seat: 'staff', perms: { assign: 1, contacts: 1, supplies: 1, harvest: 1 }, blurb: 'Runs the crew day to day.' },
  'Property hand':       { seat: 'staff', perms: { assign: 0, contacts: 0, supplies: 0, harvest: 0 }, blurb: 'Feeders, fences, water and repairs.' },
  'Guide':            { seat: 'staff', perms: { assign: 0, contacts: 1, supplies: 0, harvest: 1 }, blurb: 'Day hunts and guest check-in.' },
  'Housekeeping':     { seat: 'staff', perms: { assign: 0, contacts: 0, supplies: 1, harvest: 0 }, blurb: 'Lodge turnovers and service requests.' }
};
const PERM_LABELS = { assign: 'Create and assign tasks', contacts: 'See hunter and guest contact info', supplies: 'Order and receive supplies', harvest: 'Check in harvests' };
const SHIFTS = { off: ['Off', ''], early: ['Early', '5a to 1p'], day: ['Day', '7a to 3p'], late: ['Late', '12p to 8p'], call: ['On call', 'Phone on'] };
const SHIFT_ORDER = ['off', 'early', 'day', 'late', 'call'];
const TASK_CATS = ['Feeders', 'Water', 'Maintenance', 'Lodge', 'Gate', 'Wildlife', 'Admin'];
const TASK_TEMPLATES = [
  { title: 'Water trough and tank check', cat: 'Water', rec: 'daily', pin: 'p9', pri: 'normal', note: 'Check float valves, look for leaks, note tank levels.' },
  { title: 'Feeder rounds: check timers, batteries and levels', cat: 'Feeders', rec: 'daily', pin: '', pri: 'normal', note: 'Log every refill under Rounds.' },
  { title: 'Gate and lock check', cat: 'Gate', rec: 'daily', pin: 'p17', pri: 'normal', note: 'Main and back gate locked, signage in place.' },
  { title: 'Swap trail camera SD cards', cat: 'Wildlife', rec: 'weekly', pin: 'p13', pri: 'normal', note: 'Swap all four cameras and upload the photos.' },
  { title: 'Lodge turnover clean', cat: 'Lodge', rec: 'none', pin: '', pri: 'normal', note: 'Bedding, floors, kitchen, trash, water heater pilot.' },
  { title: 'Skinning shed wash-down', cat: 'Lodge', rec: 'weekly', pin: '', pri: 'low', note: 'Hose down, sanitize tables, haul scraps.' },
  { title: 'Road and low-water crossing check', cat: 'Maintenance', rec: 'weekly', pin: '', pri: 'normal', note: 'Look for washouts after rain.' },
  { title: 'Hog trap check', cat: 'Wildlife', rec: 'daily', pin: '', pri: 'normal', note: '' }
];
const SOPS = [
  { id: 's1', title: 'Gate and visitor rules', body: 'Every visitor signs in at the gate box or the app. Check that a guest has a signed waiver before they enter. The back gate stays locked unless the manager says otherwise.' },
  { id: 's2', title: 'Emergency plan', body: 'Call 911 first, then the manager. Give dispatch the county road and the nearest pin name from the property map. Radio channel 2 is the property channel. First aid kits are in the lodge and each work truck.' },
  { id: 's3', title: 'Feeder fill procedure', body: 'Log every fill under Rounds. Check the battery and timer each time. Protein feed goes in the east plot feeder only. One 50 lb bag per feeder on a normal round.' },
  { id: 's4', title: 'Snake, heat and wildlife safety', body: 'Carry water, wear boots and snake chaps in brush, and never reach where you cannot see. Tell someone where you are working. Stop work when the heat index passes 105.' },
  { id: 's5', title: 'Lodge turnover checklist', body: 'Strip and wash bedding, mop, empty trash, restock soap and paper goods, check the water heater pilot, and photograph the kitchen before locking up.' }
];

NOTIF_CATS.push('Tasks and work orders', 'Team and schedule');
NOTIF_ICON['Tasks and work orders'] = 'tool'; NOTIF_ICON['Team and schedule'] = 'users';
Object.assign(ICON_PATHS, { feeder: ICON_PATHS.feeder || '<rect x="8" y="3" width="8" height="9" rx="2"/><path d="M12 12v4M9 21l3-5 3 5"/>' });

/* ---------- helpers ---------- */
function team(st) { return (st || A.S).team || []; }
function personById(id, st) { return team(st).filter(function (p) { return p.id === id; })[0]; }
function staffPeople() { return team().filter(function (p) { return p.seat !== 'owner' && p.status === 'active'; }); }
function viewer() { const S = A.S; return personById(S.viewStaff) || staffPeople()[0] || null; }
function canDo(p, k) { return !!p && (p.seat === 'owner' || p.seat === 'admin' || (p.perms && p.perms[k])); }
function firstName(n) { return String(n || '').split(' ')[0]; }
function fmtMin(m) { const h = Math.floor(m / 60) % 24, mm = m % 60; return ((h % 12) || 12) + ':' + String(mm).padStart(2, '0') + ' ' + (h < 12 ? 'AM' : 'PM'); }
function hrsText(min) { return Math.floor(min / 60) + 'h ' + String(Math.round(min % 60)).padStart(2, '0') + 'm'; }
function weekDates() { const mon = addDays(TODAY_S, -2), a = []; for (let i = 0; i < 7; i++) a.push(addDays(mon, i)); return a; }
function minutesOn(p, date) {
  let m = (A.S.clock || []).filter(function (c) { return c.pid === p.id && c.date === date; }).reduce(function (s, c) { return s + (c.out - c.inn); }, 0);
  if (date === TODAY_S && p.inAt != null) m += Math.max(0, NOW_MIN - p.inAt);
  return m;
}
function nextUid() { const S = A.S; S.nextU = (S.nextU || 20) + 1; return 'U' + Date.now().toString(36) + S.nextU; }
function seatLabel(p) { return p.seat === 'owner' ? 'Owner · included' : p.seat === 'admin' ? 'Manager seat · ' + money(PRICING.seatAdmin) + '/mo' : 'Staff seat · ' + money(PRICING.seatStaff) + '/mo'; }
function ranchesOfUid(uid) { return allRanchStates().filter(function (st) { return team(st).some(function (p) { return p.uid === uid; }); }).map(function (st) { return st.ranch.name; }); }
A.seatSummary = function () {
  const seen = {}, pend = {}; let admin = 0, staff = 0, owners = 0;
  allRanchStates().forEach(function (st) {
    team(st).forEach(function (p) {
      if (p.status === 'invited') { pend[p.uid] = 1; return; }
      if (seen[p.uid]) return; seen[p.uid] = 1;
      if (p.seat === 'admin') admin++; else if (p.seat === 'staff') staff++; else owners++;
    });
  });
  return { admin: admin, staff: staff, owners: owners, pending: Object.keys(pend).length, people: admin + staff + owners, monthly: admin * PRICING.seatAdmin + staff * PRICING.seatStaff };
};
function notifyStaff(pid, cat, title, body, route) {
  const S = A.S; S.staffNotifs = S.staffNotifs || {};
  const arr = S.staffNotifs[pid] = S.staffNotifs[pid] || [];
  arr.unshift({ id: 'ns' + Date.now() + Math.random().toString(36).slice(2, 5), cat: cat, title: title, body: body || '', route: route || 'staff-today', t: 'Just now', read: false, via: [] });
  if (S.viewStaff === pid) S.notifs.staff = arr;
}
function setViewer(id) { const S = A.S; S.viewStaff = id; S.staffNotifs = S.staffNotifs || {}; S.notifs.staff = S.staffNotifs[id] = S.staffNotifs[id] || []; }
function badge(cls, txt) { return '<span class="badge ' + cls + '">' + txt + '</span>'; }

/* ---------- seed ---------- */
function mkPerson(id, uid, name, role, extra) {
  const r = ROLES[role] || { seat: 'staff', perms: {} };
  return Object.assign({ id: id, uid: uid, name: name, role: role, seat: r.seat, perms: Object.assign({}, r.perms), email: name.toLowerCase().replace(/[^a-z ]/g, '').split(' ').join('.') + '@example.com', phone: '(361) 555-01' + (40 + parseInt(id.slice(1), 10)), status: 'active', since: 2022, inAt: null, rate: 17 }, extra || {});
}
function baseRounds() {
  return { p6: { level: 20, checked: '2026-11-25' }, p7: { level: 55, checked: '2026-11-25' }, p8: { level: 80, checked: '2026-11-24' }, p9: { level: 30, checked: '2026-11-24' }, p10: { level: 65, checked: '2026-11-24' },
    p1: { checked: '2026-11-24' }, p2: { checked: '2026-11-23' }, p3: { checked: '2026-11-24' }, p4: { checked: '2026-11-22' }, p5: { checked: '2026-11-21' }, p11: { checked: '2026-11-24' }, p12: { checked: '2026-11-20' }, p13: { checked: '2026-11-19' }, p14: { checked: '2026-11-19' }, p15: { checked: '2026-11-19' }, p16: { checked: '2026-11-19' } };
}
function baseSupplies() {
  return [
    { id: 'sp1', name: 'Protein feed', unit: '50 lb bags', qty: 22, min: 12, par: 40, req: false }, { id: 'sp2', name: 'Corn for feeders', unit: '50 lb bags', qty: 9, min: 10, par: 30, req: false },
    { id: 'sp3', name: 'Diesel for trucks and UTVs', unit: 'gallons', qty: 38, min: 20, par: 60, req: false }, { id: 'sp4', name: 'Feeder batteries, 12V', unit: 'batteries', qty: 6, min: 4, par: 12, req: false },
    { id: 'sp5', name: 'Lodge propane', unit: '% in tank', qty: 62, min: 30, par: 90, req: false }, { id: 'sp6', name: 'Trash bags and paper goods', unit: 'boxes', qty: 4, min: 2, par: 8, req: false }
  ];
}
function baseGates() { return { p17: { locked: true, by: 'Carlos Mendoza', at: '6:40 AM' }, p18: { locked: true, by: 'Tito Garza', at: 'Nov 24, 5:15 PM' } }; }
function seedTeam(s, kind) {
  const T = TODAY_S, d1 = addDays(T, -2), d2 = addDays(T, -1);
  s.nextU = 20; s.teamTab = 'people'; s.tkFilter = 'all'; s.woFilter = 'open'; s.supTab = 'all'; s.tsApproved = false;
  s.rounds = baseRounds(); s.supplies = baseSupplies(); s.gates = baseGates(); s.timeoff = [];
  if (kind === 'r2') {
    s.team = [mkPerson('u1', 'U1', 'Rene Vargas', 'Owner', { seat: 'owner', perms: { assign: 1, contacts: 1, supplies: 1, harvest: 1 }, since: 2018, rate: 0 }), mkPerson('u2', 'U2', 'Carlos Mendoza', 'Foreman', { since: 2019, rate: 24, inAt: null }), mkPerson('u8', 'U8', 'Beto Salazar', 'Property hand', { since: 2024, rate: 16, inAt: 8 * 60 + 15 })];
    s.tasks = [
      { id: 'tk1', title: 'Fix water line at the bunkhouse', desc: 'Slow leak under the sink.', to: 'u8', pin: '', due: T, pri: 'high', status: 'doing', cat: 'Maintenance', rec: 'none', by: 'u1', notes: [] },
      { id: 'tk2', title: 'Refill all feeders', desc: '', to: 'u2', pin: '', due: addDays(T, 1), pri: 'normal', status: 'todo', cat: 'Feeders', rec: 'none', by: 'u1', notes: [] }
    ];
    s.wo = [{ id: 'wo1', title: 'Bunkhouse water line leak', pin: '', pri: 'high', status: 'doing', to: 'u8', by: 'u1', created: d2, note: 'Slow leak under the kitchen sink.', cost: 0 }];
    s.clock = [{ id: 'c1', pid: 'u8', date: d2, inn: 8 * 60, out: 16 * 60 + 40 }, { id: 'c2', pid: 'u2', date: d2, inn: 7 * 60 + 30, out: 15 * 60 + 30 }];
    s.sched = { u2: ['off', 'day', 'day', 'day', 'day', 'off', 'off'], u8: ['day', 'day', 'day', 'day', 'day', 'day', 'off'] };
    s.board = [{ id: 'b1', from: 'Rene Vargas', role: 'Owner', text: 'Welcome to Los Olmos. Carlos splits his week between here and Dos Arroyos. Post anything the crew needs to know here.', when: 'Nov 22, 2026', pin: true }];
    s.acks = { s1: ['U1', 'U2', 'U8'], s2: ['U1', 'U2', 'U8'] };
    s.viewStaff = 'u2'; s.staffNotifs = { u2: [], u8: [] };
  } else {
    s.team = [
      mkPerson('u1', 'U1', 'Rene Vargas', 'Owner', { seat: 'owner', perms: { assign: 1, contacts: 1, supplies: 1, harvest: 1 }, since: 2018, rate: 0 }),
      mkPerson('u2', 'U2', 'Carlos Mendoza', 'Foreman', { since: 2019, rate: 24, inAt: 7 * 60 + 48 }),
      mkPerson('u3', 'U3', 'Rosa Ortega', 'Housekeeping', { since: 2021, rate: 16 }),
      mkPerson('u4', 'U4', 'Tito Garza', 'Property hand', { since: 2022, rate: 17, inAt: 6 * 60 + 31 }),
      mkPerson('u5', 'U5', 'Danny Cruz', 'Guide', { since: 2023, rate: 22 }),
      mkPerson('u6', 'U6', 'Maria Salinas', 'Office and books', { since: 2020, rate: 26, inAt: 8 * 60 + 5 }),
      mkPerson('u7', 'U7', 'Luis Peña', 'Property hand', { status: 'invited', since: 2026, rate: 16 })
    ];
    s.tasks = [
      { id: 'tk1', title: 'Replace the motor on the North Feeder', desc: 'Motor jams at night. New motor is in the shop.', to: 'u4', pin: 'p6', due: T, pri: 'high', status: 'doing', cat: 'Feeders', rec: 'none', by: 'u2', notes: [{ by: 'Tito Garza', text: 'Pulled the old motor. Gears are stripped.', when: 'Today, 11:20 AM' }] },
      { id: 'tk2', title: 'Water trough and tank check', desc: 'Float valves, leaks, tank levels.', to: 'any', pin: 'p9', due: T, pri: 'normal', status: 'todo', cat: 'Water', rec: 'daily', by: 'u2', notes: [] },
      { id: 'tk3', title: 'Fix the loose latch on the Back Gate', desc: 'Latch drops open in wind.', to: 'u4', pin: 'p18', due: addDays(T, -1), pri: 'high', status: 'todo', cat: 'Gate', rec: 'none', by: 'u1', notes: [] },
      { id: 'tk4', title: 'Lodge turnover for the Nov 28 hunters', desc: 'Wes Calloway and Sam Whitaker arrive Saturday.', to: 'u3', pin: '', due: addDays(T, 2), pri: 'normal', status: 'todo', cat: 'Lodge', rec: 'none', by: 'u2', notes: [] },
      { id: 'tk5', title: 'Reprogram the Main Gate keypad for Dec 1', desc: 'New code arrives from Rene on Nov 30.', to: 'u2', pin: 'p17', due: addDays(T, 5), pri: 'normal', status: 'todo', cat: 'Gate', rec: 'none', by: 'u1', notes: [] },
      { id: 'tk6', title: 'Swap trail camera SD cards', desc: '', to: 'u2', pin: 'p13', due: addDays(T, 1), pri: 'normal', status: 'todo', cat: 'Wildlife', rec: 'weekly', by: 'u1', notes: [] },
      { id: 'tk7', title: 'Haul 12 bags of protein from Hebbronville Feed & Supply', desc: 'Order is paid. Ask for the tractor-supply receipt.', to: 'u4', pin: '', due: addDays(T, 1), pri: 'normal', status: 'todo', cat: 'Feeders', rec: 'none', by: 'u2', notes: [] },
      { id: 'tk8', title: 'Skinning shed wash-down after the weekend', desc: '', to: 'u3', pin: '', due: addDays(T, 4), pri: 'low', status: 'todo', cat: 'Lodge', rec: 'weekly', by: 'u2', notes: [] },
      { id: 'tk9', title: 'Pack supplies for Feeder Refill Weekend', desc: 'Gloves, funnels, lunch coolers, extra batteries.', to: 'u6', pin: '', due: addDays(T, 9), pri: 'normal', status: 'todo', cat: 'Admin', rec: 'none', by: 'u1', notes: [] },
      { id: 'tk10', title: 'Grade the east boundary road', desc: '', to: 'u4', pin: 'p12', due: d2, pri: 'normal', status: 'done', cat: 'Maintenance', rec: 'none', by: 'u2', notes: [], doneAt: 'Yesterday' }
    ];
    s.wo = [
      { id: 'wo1', title: 'North Feeder motor jams at night', pin: 'p6', pri: 'high', status: 'doing', to: 'u4', by: 'u2', created: addDays(T, -2), note: 'Cameras show the feeder is not dropping corn after midnight.', cost: 0 },
      { id: 'wo2', title: 'Back Gate latch is loose', pin: 'p18', pri: 'normal', status: 'open', to: '', by: 'u4', created: d2, note: 'Wind pushes it open.', cost: 0 },
      { id: 'wo3', title: 'Lodge water heater pilot keeps going out', pin: '', pri: 'high', status: 'assigned', to: 'u2', by: 'u3', created: addDays(T, -3), note: 'Third time this month. May need a new thermocouple.', cost: 0 },
      { id: 'wo4', title: 'Creek Bottom Blind step board cracked', pin: 'p2', pri: 'normal', status: 'done', to: 'u4', by: 'u2', created: addDays(T, -6), note: '', cost: 35 }
    ];
    s.clock = [];
    const hist = { u2: [d1, d2], u4: [d1, d2], u6: [d1, d2], u3: [d2], u5: [] };
    Object.keys(hist).forEach(function (pid) { hist[pid].forEach(function (d, i) { s.clock.push({ id: 'c' + pid + i, pid: pid, date: d, inn: (pid === 'u6' ? 8 * 60 : pid === 'u3' ? 8 * 60 + 30 : 6 * 60 + 40 + i * 10), out: (pid === 'u6' ? 17 * 60 : pid === 'u3' ? 16 * 60 + 30 : 15 * 60 + 20 + i * 15) }); }); });
    s.sched = { u2: ['day', 'day', 'day', 'day', 'day', 'early', 'off'], u3: ['off', 'day', 'day', 'day', 'day', 'day', 'off'], u4: ['day', 'day', 'day', 'day', 'day', 'off', 'off'], u5: ['off', 'off', 'late', 'late', 'day', 'day', 'day'], u6: ['day', 'day', 'day', 'day', 'day', 'off', 'off'] };
    s.board = [
      { id: 'b1', from: 'Rene Vargas', role: 'Owner', text: 'Gate code changes Dec 1. Reprogram the Main Gate keypad on Nov 30. I will text the new code that morning.', when: 'Nov 22, 2026', pin: true },
      { id: 'b2', from: 'Carlos Mendoza', role: 'Foreman', text: 'North side feeder rounds are done. The North Feeder is still jamming, Tito is on the motor.', when: 'Today, 10:05 AM', pin: false },
      { id: 'b3', from: 'Rosa Ortega', role: 'Housekeeping', text: 'Lodge is clean for the weekend. We need two more boxes of trash bags.', when: 'Nov 24, 2026', pin: false }
    ];
    s.acks = { s1: ['U1', 'U2', 'U3', 'U4', 'U5', 'U6'], s2: ['U1', 'U2', 'U3', 'U4', 'U5'], s3: ['U1', 'U2', 'U4'], s4: ['U1', 'U2', 'U4', 'U5'], s5: ['U1', 'U3'] };
    s.timeoff = [{ id: 'to1', pid: 'u5', from: addDays(T, 12), to: addDays(T, 13), why: 'Family trip', status: 'pending' }];
    s.viewStaff = 'u2';
    s.staffNotifs = {
      u2: [{ id: 'ns1', cat: 'Tasks and work orders', title: 'Rene assigned you: Reprogram the Main Gate keypad', body: 'Due Dec 1. The new code arrives on Nov 30.', route: 'staff-tasks', t: 'Yesterday', read: false, via: [] }, { id: 'ns2', cat: 'Team and schedule', title: 'Your schedule for this week was updated', body: 'You are on the early shift Saturday.', route: 'staff-clock', t: '2 days ago', read: true, via: [] }],
      u4: [{ id: 'ns3', cat: 'Tasks and work orders', title: 'New work order: North Feeder motor', body: 'High priority. Assigned to you.', route: 'staff-issues', t: '2 days ago', read: false, via: [] }], u3: [], u5: [], u6: []
    };
  }
  s.notifs.staff = s.staffNotifs[s.viewStaff];
  s.notifPrefs.staff = {}; NOTIF_CATS.forEach(function (c) { s.notifPrefs.staff[c] = { email: false, text: /Tasks|Team/.test(c) }; });
  NOTIF_CATS.forEach(function (c) { ['manager', 'member'].forEach(function (w) { if (s.notifPrefs[w] && !s.notifPrefs[w][c]) s.notifPrefs[w][c] = { email: true, text: false }; }); });
}
(function () {
  const baseSeed = SEED;
  SEED = function () {
    const s = baseSeed();
    seedTeam(s, 'r1');
    if (s.pf && s.pf.parked.r2) {
      const t = s.pf.parked.r2; t.notifs = Object.assign({}, t.notifs, { member: [] }); seedTeam(t, 'r2');
      t.notifs.manager = s.notifs.manager; t.notifPrefs.manager = s.notifPrefs.manager;
    }
    s.notifs.manager.unshift({ id: 'nm-team1', cat: 'Tasks and work orders', title: 'Tito Garza reported a loose Back Gate latch', body: 'Normal priority. Assign it from Work orders.', route: 'manager-issues', t: 'Yesterday', read: false, via: [] });
    return s;
  };
})();
/* a newly added ranch starts with just the owner and clean operating data */
A.teamFresh = function (nxt, prev) {
  const own = team(prev).filter(function (p) { return p.seat === 'owner'; })[0] || mkPerson('u1', 'U1', MGR_FALLBACK.name, 'Owner', { seat: 'owner' });
  const keepN = nxt.notifs.manager, keepP = nxt.notifPrefs.manager;
  seedTeam(nxt, 'r1');
  nxt.team = [Object.assign({}, own, { id: 'u1', inAt: null })]; nxt.tasks = []; nxt.wo = []; nxt.clock = []; nxt.sched = {}; nxt.acks = {}; nxt.timeoff = []; nxt.viewStaff = ''; nxt.staffNotifs = {}; nxt.notifs.staff = [];
  nxt.board = [{ id: 'b1', from: own.name, role: 'Owner', text: 'Welcome to the team board. Post anything your crew needs to know.', when: 'Just now', pin: true }];
  nxt.gates = {}; nxt.supplies = baseSupplies(); nxt.notifs.manager = keepN; nxt.notifPrefs.manager = keepP;
};
A.afterSwitch = function (cur, nxt) {
  const who = personById(cur.viewStaff, cur), same = who && team(nxt).filter(function (p) { return p.uid === who.uid; })[0];
  if (same) nxt.viewStaff = same.id; else if (!personById(nxt.viewStaff, nxt)) { const f = team(nxt).filter(function (p) { return p.seat !== 'owner' && p.status === 'active'; })[0]; nxt.viewStaff = f ? f.id : ''; }
  nxt.staffNotifs = nxt.staffNotifs || {}; nxt.notifs.staff = nxt.staffNotifs[nxt.viewStaff] = nxt.staffNotifs[nxt.viewStaff] || [];
};

/* ---------- tasks (shared card, used by manager and staff) ---------- */
function taskSort(a, b) { return (a.pri === 'high' ? 0 : 1) - (b.pri === 'high' ? 0 : 1) || (a.due < b.due ? -1 : a.due > b.due ? 1 : 0); }
function assigneeText(t) { const p = t.to && t.to !== 'any' ? personById(t.to) : null; return p ? p.name : 'Anyone on the crew'; }
function taskCard(t, mode) {
  const late = t.status !== 'done' && t.due < TODAY_S, pin = t.pin ? pinById(t.pin) : null, me0 = viewer();
  const unassigned = !t.to || t.to === 'any';
  let acts = '';
  if (t.status === 'todo') acts = '<button type="button" class="btn btn-sm" data-act="task-move" data-id="' + t.id + '" data-v="doing">Start</button><button type="button" class="btn btn-sm btn-primary" data-act="task-move" data-id="' + t.id + '" data-v="done">Done</button>';
  else if (t.status === 'doing') acts = '<button type="button" class="btn btn-sm btn-primary" data-act="task-move" data-id="' + t.id + '" data-v="done">Done</button><button type="button" class="btn btn-sm btn-ghost" data-act="task-move" data-id="' + t.id + '" data-v="todo">Back to to-do</button>';
  else acts = '<button type="button" class="btn btn-sm btn-ghost" data-act="task-move" data-id="' + t.id + '" data-v="todo">Reopen</button>';
  acts += '<button type="button" class="btn btn-sm btn-ghost" data-act="task-note" data-id="' + t.id + '">' + ic('chat', 14) + ' Note<span class="sr"> on ' + esc(t.title) + '</span></button>';
  if (mode === 'staff' && unassigned && t.status !== 'done') acts = '<button type="button" class="btn btn-sm btn-yellow" data-act="task-claim" data-id="' + t.id + '">Take this task</button>' + acts;
  const last = (t.notes || []).slice(-1)[0];
  const assign = mode === 'mgr' ? '<label class="tk-as small muted" for="as-' + t.id + '">Assigned to</label><select id="as-' + t.id + '" data-chg="task-assign" data-id="' + t.id + '"><option value="any"' + (unassigned ? ' selected' : '') + '>Anyone on the crew</option>' + team().filter(function (p) { return p.status === 'active'; }).map(function (p) { return '<option value="' + p.id + '"' + (t.to === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' : '<div class="small muted">' + ic('user', 13) + ' ' + (t.to === (me0 && me0.id) ? 'You' : esc(assigneeText(t))) + '</div>';
  return '<li class="tk pri-' + t.pri + (t.status === 'done' ? ' isdone' : '') + '"><div class="row between"><strong class="tk-t">' + esc(t.title) + '</strong>' + (t.pri === 'high' ? badge('b-bad', 'High') : t.pri === 'low' ? badge('b-mute', 'Low') : '') + '</div>' +
    '<div class="small ' + (late ? 'late' : 'muted') + '">' + (late ? 'Overdue, was due ' + fmtD(t.due) : t.status === 'done' ? 'Done ' + esc(t.doneAt || '') : t.due === TODAY_S ? 'Due today' : 'Due ' + fmtD(t.due)) + (t.rec && t.rec !== 'none' ? ' · Repeats ' + t.rec : '') + '</div>' +
    '<div class="tk-tags">' + badge('b-info', esc(t.cat)) + (pin ? '<span class="chip chip-plain">' + ic('pin', 13) + ' ' + esc(pin.name) + '</span>' : '') + '</div>' + (t.desc ? '<p class="small mt8 mb0">' + esc(t.desc) + '</p>' : '') +
    (last ? '<p class="tk-note small mt8 mb0"><strong>' + esc(firstName(last.by)) + ':</strong> ' + esc(last.text) + '</p>' : '') + assign + '<div class="row row-wrap tk-acts">' + acts + '</div></li>';
}
function taskBoard(list, mode) {
  const cols = [['todo', 'To do'], ['doing', 'In progress'], ['done', 'Done']];
  return '<div class="tk-cols">' + cols.map(function (c) {
    const L = list.filter(function (t) { return t.status === c[0]; }).sort(taskSort);
    return '<section class="tk-col" aria-label="' + c[1] + '"><h3>' + c[1] + ' <span class="cnt2">' + L.length + '</span></h3>' + (L.length ? '<ul class="tk-list">' + L.map(function (t) { return taskCard(t, mode); }).join('') + '</ul>' : '<div class="tk-empty small muted">Nothing here.</div>') + '</section>';
  }).join('') + '</div>';
}
A.ACT['task-move'] = function (t) {
  const S = A.S, k = S.tasks.filter(function (x) { return x.id === t.dataset.id; })[0]; if (!k) return;
  const v = t.dataset.v, mine = viewer(), isStaff = A.persona() === 'staff', who = isStaff && mine ? mine.name : mgrIdentity().name;
  k.status = v; if (v === 'done') k.doneAt = 'Today, ' + fmtMin(NOW_MIN);
  if (v === 'done' && k.rec && k.rec !== 'none') {
    const nd = addDays(k.due < TODAY_S ? TODAY_S : k.due, k.rec === 'daily' ? 1 : 7);
    S.tasks.push(Object.assign({}, k, { id: 'tk' + Date.now(), status: 'todo', due: nd, notes: [], doneAt: '' }));
    A.toast('Done. The next one is scheduled for ' + fmtD(nd) + '.');
  } else A.toast(v === 'done' ? 'Marked done.' : v === 'doing' ? 'Started.' : 'Moved back to to-do.');
  if (isStaff && v === 'done') A.notify('manager', 'Tasks and work orders', who + ' finished: ' + k.title, '', 'manager-tasks');
  A.render(false);
};
A.ACT['task-claim'] = function (t) {
  const k = A.S.tasks.filter(function (x) { return x.id === t.dataset.id; })[0], me0 = viewer(); if (!k || !me0) return;
  k.to = me0.id; A.notify('manager', 'Tasks and work orders', me0.name + ' took: ' + k.title, '', 'manager-tasks'); A.render(false); A.toast('It is yours now.');
};
A.CHG['task-assign'] = function (t) {
  const k = A.S.tasks.filter(function (x) { return x.id === t.dataset.id; })[0]; if (!k) return;
  k.to = t.value; if (t.value !== 'any') notifyStaff(t.value, 'Tasks and work orders', mgrIdentity().name.split(' ')[0] + ' assigned you: ' + k.title, 'Due ' + fmtD(k.due) + '.', 'staff-tasks');
  A.render(false); A.toast(t.value === 'any' ? 'Open to the whole crew.' : 'Assigned to ' + firstName(assigneeText(k)) + '. They were notified.');
};
A.ACT['task-note'] = function (t) { A.openModal('tasknote', { id: t.dataset.id }); };
A.modals.tasknote = function (d) {
  const k = A.S.tasks.filter(function (x) { return x.id === d.id; })[0];
  return { html: '<h3 id="mtitle">Add a note</h3><p class="muted">' + esc(k ? k.title : '') + '</p><div class="field"><label class="f" for="tn-t">Note for the team</label><textarea id="tn-t" rows="3" placeholder="What you found, what you did, what is left."></textarea></div><label class="check"><input type="checkbox" id="tn-p"> Attach a sample photo</label><div id="tn-e" class="small err-t" role="alert"></div>' +
    '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-act="tasknote-save" data-id="' + d.id + '">Save note</button></div>' };
};
A.ACT['tasknote-save'] = function (t) {
  const txt = A.val('tn-t'), k = A.S.tasks.filter(function (x) { return x.id === t.dataset.id; })[0];
  if (!txt) { document.getElementById('tn-e').textContent = 'Write a short note first.'; return; }
  const mine = viewer(), isStaff = A.persona() === 'staff';
  (k.notes = k.notes || []).push({ by: isStaff && mine ? mine.name : mgrIdentity().name, text: txt + (document.getElementById('tn-p').checked ? ' (photo attached)' : ''), when: 'Today, ' + fmtMin(NOW_MIN) });
  A.S.modal = null; A.render(false); A.toast('Note added.');
};
A.modals.newtask = function (d) {
  const people = team().filter(function (p) { return p.status === 'active'; }), tpl = d.tpl || {};
  const pins = A.S.pins.filter(function (p) { return p.type !== 'camera'; });
  return { html: '<h3 id="mtitle">New task</h3>' +
    '<div class="field"><label class="f" for="nt-t">What needs doing</label><input id="nt-t" type="text" value="' + esc(tpl.title || '') + '" placeholder="Example: Refill the East Plot feeder"></div>' +
    '<div class="field"><label class="f" for="nt-d">Details (optional)</label><textarea id="nt-d" rows="2">' + esc(tpl.note || '') + '</textarea></div>' +
    '<div class="grid2"><div class="field"><label class="f" for="nt-a">Assign to</label><select id="nt-a"><option value="any">Anyone on the crew</option>' + people.map(function (p) { return '<option value="' + p.id + '"' + (d.to === p.id ? ' selected' : '') + '>' + esc(p.name) + ' (' + esc(p.role) + ')</option>'; }).join('') + '</select></div>' +
    '<div class="field"><label class="f" for="nt-w">Where</label><select id="nt-w"><option value="">No specific spot</option>' + pins.map(function (p) { return '<option value="' + p.id + '"' + (tpl.pin === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></div></div>' +
    '<div class="grid3"><div class="field"><label class="f" for="nt-due">Due date</label><input id="nt-due" type="date" value="' + TODAY_S + '"></div>' +
    '<div class="field"><label class="f" for="nt-p">Priority</label><select id="nt-p">' + [['normal', 'Normal'], ['high', 'High'], ['low', 'Low']].map(function (o) { return '<option value="' + o[0] + '"' + (tpl.pri === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
    '<div class="field"><label class="f" for="nt-r">Repeats</label><select id="nt-r">' + [['none', 'Does not repeat'], ['daily', 'Every day'], ['weekly', 'Every week']].map(function (o) { return '<option value="' + o[0] + '"' + (tpl.rec === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div></div>' +
    '<div class="field"><label class="f" for="nt-c">Category</label><select id="nt-c">' + TASK_CATS.map(function (c) { return '<option' + (tpl.cat === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div><div id="nt-e" class="small err-t" role="alert"></div>' +
    '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-act="newtask-save">Create task</button></div>', wide: true };
};
A.ACT['task-new'] = function () { A.openModal('newtask', {}); };
A.ACT['task-tpl'] = function () { A.openModal('tpl', {}); };
A.modals.tpl = function () {
  return { html: '<h3 id="mtitle">Start from a template</h3><p class="muted">Common property jobs. Pick one, then set who does it and when.</p><ul class="feed">' + TASK_TEMPLATES.map(function (x, i) {
    return '<li><div class="grow"><strong>' + esc(x.title) + '</strong><div class="small muted">' + esc(x.cat) + (x.rec !== 'none' ? ' · repeats ' + x.rec : '') + '</div></div><button type="button" class="btn btn-sm" data-act="tpl-pick" data-id="' + i + '">Use</button></li>'; }).join('') + '</ul><div class="modal-actions"><button type="button" class="btn btn-ghost" data-act="close-modal">Close</button></div>', wide: true };
};
A.ACT['tpl-pick'] = function (t) { A.openModal('newtask', { tpl: TASK_TEMPLATES[+t.dataset.id] }); };
A.ACT['newtask-save'] = function () {
  const title = A.val('nt-t'), due = A.val('nt-due'), e = document.getElementById('nt-e');
  if (!title) { e.textContent = 'Give the task a name.'; return; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(due)) { e.textContent = 'Choose a due date.'; return; }
  const S = A.S, to = A.val('nt-a'), isStaff = A.persona() === 'staff', mine = viewer();
  S.tasks.push({ id: 'tk' + Date.now(), title: title, desc: A.val('nt-d'), to: to, pin: A.val('nt-w'), due: due, pri: A.val('nt-p'), status: 'todo', cat: A.val('nt-c'), rec: A.val('nt-r'), by: isStaff && mine ? mine.id : 'u1', notes: [] });
  if (to !== 'any') notifyStaff(to, 'Tasks and work orders', (isStaff && mine ? firstName(mine.name) : firstName(mgrIdentity().name)) + ' assigned you: ' + title, 'Due ' + fmtD(due) + '.', 'staff-tasks');
  S.modal = null; A.render(false); A.toast('Task created' + (to !== 'any' ? ' and sent to ' + firstName(assigneeText(S.tasks[S.tasks.length - 1])) + '.' : '.'));
};
A.CHG['tk-filter'] = function (t) { A.S.tkFilter = t.value; A.render(false); };

function mgrTasks() {
  const S = A.S, F = S.tkFilter || 'all', all = S.tasks, list = all.filter(function (t) { return F === 'all' || (F === 'any' ? (!t.to || t.to === 'any') : t.to === F); });
  const open = all.filter(function (t) { return t.status !== 'done'; }), late = open.filter(function (t) { return t.due < TODAY_S; }), today = open.filter(function (t) { return t.due === TODAY_S; });
  const kp = '<div class="kpis"><div class="kpi"><div class="k">Open tasks</div><div class="v">' + open.length + '</div><div class="s">' + all.filter(function (t) { return t.status === 'doing'; }).length + ' in progress</div></div>' +
    '<div class="kpi"><div class="k">Due today</div><div class="v">' + today.length + '</div><div class="s">' + fmtD(TODAY_S) + '</div></div>' +
    '<div class="kpi"><div class="k">Overdue</div><div class="v"' + (late.length ? ' style="color:var(--red)"' : '') + '>' + late.length + '</div><div class="s">' + (late.length ? 'Needs a nudge' : 'On track') + '</div></div>' +
    '<div class="kpi"><div class="k">Done this week</div><div class="v">' + all.filter(function (t) { return t.status === 'done'; }).length + '</div><div class="s">Repeating jobs come back on their own</div></div></div>';
  const sel = '<div class="row row-wrap mb16" style="margin-bottom:16px"><label class="small muted" for="tk-f">Show</label><select id="tk-f" data-chg="tk-filter" style="width:auto;min-width:200px"><option value="all">Everyone\'s tasks</option><option value="any"' + (F === 'any' ? ' selected' : '') + '>Unassigned</option>' + team().filter(function (p) { return p.status === 'active'; }).map(function (p) { return '<option value="' + p.id + '"' + (F === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></div>';
  return pagehead('Tasks', 'Assign work to your crew. They see it on their phone and mark it done.',
    '<button type="button" class="btn" data-act="task-tpl">' + ic('list', 16) + ' From a template</button><button type="button" class="btn btn-primary" data-act="task-new">' + ic('plus', 16) + ' New task</button>') + kp + sel + taskBoard(list, 'mgr');
}

/* ---------- work orders ---------- */
const WO_STATUS = { open: ['Open', 'b-warn'], assigned: ['Assigned', 'b-info'], doing: ['In progress', 'b-info'], done: ['Done', 'b-ok'] };
function woCard(w, mode) {
  const pin = w.pin ? pinById(w.pin) : null, by = personById(w.by), st = WO_STATUS[w.status], who = w.to ? personById(w.to) : null, me0 = viewer();
  let acts = '';
  if (w.status !== 'done') {
    if (mode === 'staff' && !w.to) acts += '<button type="button" class="btn btn-sm btn-yellow" data-act="wo-take" data-id="' + w.id + '">Take it</button>';
    if (w.status !== 'doing') acts += '<button type="button" class="btn btn-sm" data-act="wo-step" data-id="' + w.id + '" data-v="doing">Start</button>';
    acts += '<button type="button" class="btn btn-sm btn-primary" data-act="wo-done" data-id="' + w.id + '">Mark done</button>';
  } else acts = '<button type="button" class="btn btn-sm btn-ghost" data-act="wo-step" data-id="' + w.id + '" data-v="open">Reopen</button>';
  const assign = mode === 'mgr' && w.status !== 'done' ? '<label class="tk-as small muted" for="wa-' + w.id + '">Assigned to</label><select id="wa-' + w.id + '" data-chg="wo-assign" data-id="' + w.id + '"><option value="">Nobody yet</option>' + team().filter(function (p) { return p.status === 'active'; }).map(function (p) { return '<option value="' + p.id + '"' + (w.to === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' : '<div class="small muted">' + ic('user', 13) + ' ' + (who ? (me0 && who.id === me0.id ? 'You' : esc(who.name)) : 'Not assigned yet') + '</div>';
  return '<li class="tk pri-' + w.pri + (w.status === 'done' ? ' isdone' : '') + '"><div class="row between"><strong class="tk-t">' + esc(w.title) + '</strong>' + badge(st[1], st[0]) + '</div>' +
    '<div class="small muted">Reported ' + fmtD(w.created) + (by ? ' by ' + esc(by.name) : '') + '</div><div class="tk-tags">' + (w.pri === 'high' ? badge('b-bad', 'High priority') : '') + (pin ? '<span class="chip chip-plain">' + ic('pin', 13) + ' ' + esc(pin.name) + '</span>' : '') + (w.cost ? '<span class="chip chip-plain">' + money(w.cost) + ' spent</span>' : '') + '</div>' +
    (w.note ? '<p class="small mt8 mb0">' + esc(w.note) + '</p>' : '') + assign + '<div class="row row-wrap tk-acts">' + acts + '</div></li>';
}
A.CHG['wo-assign'] = function (t) {
  const w = A.S.wo.filter(function (x) { return x.id === t.dataset.id; })[0]; if (!w) return;
  w.to = t.value; if (t.value && w.status === 'open') w.status = 'assigned';
  if (t.value) notifyStaff(t.value, 'Tasks and work orders', 'Work order for you: ' + w.title, w.pri === 'high' ? 'High priority.' : '', 'staff-issues');
  A.render(false); A.toast(t.value ? 'Assigned. They were notified.' : 'Unassigned.');
};
A.ACT['wo-take'] = function (t) { const w = A.S.wo.filter(function (x) { return x.id === t.dataset.id; })[0], m = viewer(); if (!w || !m) return; w.to = m.id; if (w.status === 'open') w.status = 'assigned'; A.notify('manager', 'Tasks and work orders', m.name + ' took the work order: ' + w.title, '', 'manager-issues'); A.render(false); A.toast('It is yours now.'); };
A.ACT['wo-step'] = function (t) { const w = A.S.wo.filter(function (x) { return x.id === t.dataset.id; })[0]; if (!w) return; w.status = t.dataset.v; A.render(false); A.toast('Updated to ' + WO_STATUS[w.status][0].toLowerCase() + '.'); };
A.ACT['wo-done'] = function (t) { A.openModal('wodone', { id: t.dataset.id }); };
A.modals.wodone = function (d) {
  const w = A.S.wo.filter(function (x) { return x.id === d.id; })[0];
  return { html: '<h3 id="mtitle">Finish this work order</h3><p class="muted">' + esc(w ? w.title : '') + '</p><div class="field"><label class="f" for="wd-c">What did it cost? (optional)</label><input id="wd-c" type="number" min="0" step="1" inputmode="decimal" placeholder="0"></div>' +
    '<label class="check"><input type="checkbox" id="wd-e" checked> Add it to property expenses as a repair</label><div class="field mt8"><label class="f" for="wd-n">What was done (optional)</label><input id="wd-n" type="text"></div>' +
    '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-act="wodone-save" data-id="' + d.id + '">Mark done</button></div>' };
};
A.ACT['wodone-save'] = function (t) {
  const S = A.S, w = S.wo.filter(function (x) { return x.id === t.dataset.id; })[0]; if (!w) return;
  const cost = Math.max(0, parseFloat(A.val('wd-c')) || 0), add = document.getElementById('wd-e').checked, n = A.val('wd-n');
  w.status = 'done'; w.cost = cost; if (n) w.note = (w.note ? w.note + ' ' : '') + 'Fix: ' + n;
  if (cost > 0 && add) S.expenses.unshift({ id: 'e' + Date.now(), date: TODAY_S, cat: 'Feeder and blind repairs', desc: w.title, amt: cost, vendor: 'Work order' });
  if (A.persona() === 'staff') A.notify('manager', 'Tasks and work orders', (viewer() ? viewer().name : 'A teammate') + ' finished: ' + w.title, cost ? money(cost) + ' recorded.' : '', 'manager-issues');
  S.modal = null; A.render(false); A.toast('Work order closed' + (cost > 0 && add ? ' and ' + money(cost) + ' added to expenses.' : '.'));
};
A.ACT['wo-new'] = function () { A.openModal('newwo', {}); };
A.modals.newwo = function (d) {
  return { html: '<h3 id="mtitle">Report an issue</h3><p class="muted">A broken feeder, a gate, a leak. It goes to the manager and the crew right away.</p><div class="field"><label class="f" for="wn-t">What is wrong</label><input id="wn-t" type="text" placeholder="Example: East Plot feeder is not dropping corn"></div>' +
    '<div class="grid2"><div class="field"><label class="f" for="wn-w">Where</label><select id="wn-w"><option value="">Not at a mapped spot</option>' + A.S.pins.map(function (p) { return '<option value="' + p.id + '"' + (d.pin === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></div>' +
    '<div class="field"><label class="f" for="wn-p">How urgent</label><select id="wn-p"><option value="normal">Normal</option><option value="high">High: safety or season-critical</option></select></div></div>' +
    '<div class="field"><label class="f" for="wn-n">Details (optional)</label><textarea id="wn-n" rows="2"></textarea></div><label class="check"><input type="checkbox" id="wn-ph"> Attach a sample photo</label><div id="wn-e" class="small err-t" role="alert"></div>' +
    '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-act="wonew-save">Send report</button></div>' };
};
A.ACT['wonew-save'] = function () {
  const t = A.val('wn-t'); if (!t) { document.getElementById('wn-e').textContent = 'Say what is wrong.'; return; }
  const S = A.S, isStaff = A.persona() === 'staff', m = viewer(), pri = A.val('wn-p');
  S.wo.unshift({ id: 'wo' + Date.now(), title: t, pin: A.val('wn-w'), pri: pri, status: 'open', to: '', by: isStaff && m ? m.id : 'u1', created: TODAY_S, note: A.val('wn-n') + (document.getElementById('wn-ph').checked ? ' (photo attached)' : ''), cost: 0 });
  if (isStaff) A.notify('manager', 'Tasks and work orders', (m ? m.name : 'A teammate') + ' reported: ' + t, pri === 'high' ? 'High priority. Assign it from Work orders.' : 'Assign it from Work orders.', 'manager-issues');
  S.modal = null; A.render(false); A.toast('Report sent.');
};
A.CHG['wo-filter'] = function (t) { A.S.woFilter = t.value; A.render(false); };
function mgrIssues() {
  const S = A.S, F = S.woFilter || 'open', list = S.wo.filter(function (w) { return F === 'all' || w.status !== 'done'; });
  const open = S.wo.filter(function (w) { return w.status !== 'done'; }), reqs = (S.cleanings || []).filter(function (c) { return c.status !== 'done'; });
  return pagehead('Work orders', 'Repairs and problems your crew and hunters report, from first report to the receipt.', '<button type="button" class="btn btn-primary" data-act="wo-new">' + ic('plus', 16) + ' Report an issue</button>') +
    '<div class="kpis"><div class="kpi"><div class="k">Open</div><div class="v">' + open.length + '</div><div class="s">' + open.filter(function (w) { return w.pri === 'high'; }).length + ' high priority</div></div><div class="kpi"><div class="k">Unassigned</div><div class="v">' + open.filter(function (w) { return !w.to; }).length + '</div><div class="s">Need an owner</div></div>' +
    '<div class="kpi"><div class="k">Spent on repairs</div><div class="v">' + money(S.wo.reduce(function (s, w) { return s + (w.cost || 0); }, 0)) + '</div><div class="s">Added to expenses</div></div><div class="kpi"><div class="k">Hunter service requests</div><div class="v">' + reqs.length + '</div><div class="s"><button type="button" class="btn btn-ghost btn-sm" data-act="go" data-id="manager-requests">Open requests</button></div></div></div>' +
    '<div class="row row-wrap mb16" style="margin-bottom:16px"><label class="small muted" for="wo-f">Show</label><select id="wo-f" data-chg="wo-filter" style="width:auto;min-width:180px"><option value="open"' + (F === 'open' ? ' selected' : '') + '>Open work orders</option><option value="all"' + (F === 'all' ? ' selected' : '') + '>All, including done</option></select></div>' +
    (list.length ? '<ul class="tk-list wo-grid">' + list.map(function (w) { return woCard(w, 'mgr'); }).join('') + '</ul>' : '<div class="empty">No open work orders. Nice.</div>');
}

/* ---------- supplies ---------- */
function supplyRows(mode) {
  const me0 = viewer(), can = mode === 'mgr' || canDo(me0, 'supplies');
  return '<div class="card"><div class="tblwrap"><table class="tbl"><thead><tr><th scope="col">Item</th><th scope="col">On hand</th><th scope="col">Restock at</th><th scope="col">Status</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>' + A.S.supplies.map(function (x) {
    const low = x.qty <= x.min;
    return '<tr><td><strong>' + esc(x.name) + '</strong><div class="small muted">' + esc(x.unit) + '</div></td><td><div class="row"><button type="button" class="btn btn-sm btn-icon" data-act="sup-adj" data-id="' + x.id + '" data-v="-1" aria-label="Used one, ' + esc(x.name) + '">−</button><strong class="qty">' + x.qty + '</strong><button type="button" class="btn btn-sm btn-icon" data-act="sup-adj" data-id="' + x.id + '" data-v="1" aria-label="Add one, ' + esc(x.name) + '">+</button></div></td><td>' + x.min + '</td>' +
      '<td>' + (x.req ? badge('b-info', 'Restock requested') : low ? badge('b-bad', 'Low') : badge('b-ok', 'OK')) + '</td><td><div class="row row-wrap">' +
      (!x.req && (low || mode === 'staff') ? '<button type="button" class="btn btn-sm' + (low ? ' btn-yellow' : '') + '" data-act="sup-req" data-id="' + x.id + '">Request restock</button>' : '') +
      (x.req && can ? '<button type="button" class="btn btn-sm btn-primary" data-act="sup-recv" data-id="' + x.id + '">Mark received</button>' : '') + '</div></td></tr>';
  }).join('') + '</tbody></table></div></div>';
}
A.ACT['sup-adj'] = function (t) { const x = A.S.supplies.filter(function (s) { return s.id === t.dataset.id; })[0]; if (!x) return; x.qty = Math.max(0, x.qty + parseInt(t.dataset.v, 10)); A.render(false); };
A.ACT['sup-req'] = function (t) {
  const x = A.S.supplies.filter(function (s) { return s.id === t.dataset.id; })[0]; if (!x) return; x.req = true;
  if (A.persona() === 'staff') A.notify('manager', 'Tasks and work orders', (viewer() ? firstName(viewer().name) : 'Crew') + ' asked to restock ' + x.name, 'Down to ' + x.qty + ' ' + x.unit + '. Restock to ' + x.par + '.', 'manager-supplies');
  A.render(false); A.toast('Restock requested.');
};
A.ACT['sup-recv'] = function (t) { const x = A.S.supplies.filter(function (s) { return s.id === t.dataset.id; })[0]; if (!x) return; x.qty = x.par; x.req = false; A.render(false); A.toast(x.name + ' restocked to ' + x.par + '.'); };
function mgrSupplies() {
  const L = A.S.supplies.filter(function (x) { return x.qty <= x.min; }).length;
  return pagehead('Supplies', 'Feed, fuel, batteries and lodge goods. Your crew adjusts counts as they use things and asks for a restock before you run out.') +
    (L ? '<div class="note mb16" style="margin-bottom:16px">' + ic('info', 18) + '<span><strong>' + L + ' item' + (L > 1 ? 's are' : ' is') + ' at or below the restock level.</strong></span></div>' : '') + supplyRows('mgr');
}

/* ---------- timesheets ---------- */
function mgrTimesheets() {
  const S = A.S, days = weekDates(), ppl = team().filter(function (p) { return p.seat !== 'owner' && p.status === 'active'; });
  let totalMin = 0, totalCost = 0;
  const rows = ppl.map(function (p) {
    const mins = days.map(function (d) { return minutesOn(p, d); }), tot = mins.reduce(function (a, b) { return a + b; }, 0), ot = Math.max(0, tot - 40 * 60), reg = tot - ot, cost = reg / 60 * (p.rate || 0) + ot / 60 * (p.rate || 0) * 1.5;
    totalMin += tot; totalCost += cost;
    return '<tr><th scope="row"><strong>' + esc(p.name) + '</strong><div class="small muted">' + esc(p.role) + (p.inAt != null ? ' · ' + badge('b-ok', 'In since ' + fmtMin(p.inAt)) : '') + '</div></th>' + mins.map(function (m) { return '<td class="num">' + (m ? (m / 60).toFixed(1) : '<span class="muted">·</span>') + '</td>'; }).join('') + '<td class="num"><strong>' + (tot / 60).toFixed(1) + '</strong>' + (ot ? '<div class="small late">' + (ot / 60).toFixed(1) + ' overtime</div>' : '') + '</td><td class="num">' + money(cost) + '</td></tr>';
  }).join('');
  return pagehead('Timesheets', 'Hours from your crew\'s time clock for the week of ' + fmtD(days[0]) + '.', '<button type="button" class="btn" data-act="ts-export">' + ic('file', 16) + ' Download CSV</button><button type="button" class="btn btn-primary" data-act="ts-approve"' + (S.tsApproved ? ' disabled' : '') + '>' + ic('check', 16) + ' ' + (S.tsApproved ? 'Week approved' : 'Approve the week') + '</button>') +
    '<div class="kpis"><div class="kpi"><div class="k">Clocked in now</div><div class="v">' + ppl.filter(function (p) { return p.inAt != null; }).length + '<span class="small muted" style="font-weight:500"> of ' + ppl.length + '</span></div><div class="s">Right now</div></div><div class="kpi"><div class="k">Hours this week</div><div class="v">' + (totalMin / 60).toFixed(0) + '</div><div class="s">So far</div></div>' +
    '<div class="kpi"><div class="k">Estimated labor</div><div class="v">' + money(totalCost) + '</div><div class="s">Time and a half over 40 hours</div></div><div class="kpi"><div class="k">Time-off requests</div><div class="v">' + (S.timeoff || []).filter(function (x) { return x.status === 'pending'; }).length + '</div><div class="s">Waiting on you, see Team</div></div></div>' +
    '<div class="card"><div class="tblwrap"><table class="tbl ts"><thead><tr><th scope="col">Person</th>' + days.map(function (d) { return '<th scope="col" class="num">' + DOWS[pd(d).getDay()] + '<div class="small" style="text-transform:none;letter-spacing:0">' + pd(d).getDate() + '</div></th>'; }).join('') + '<th scope="col" class="num">Total</th><th scope="col" class="num">Est. pay</th></tr></thead><tbody>' + rows + '</tbody></table></div><p class="xs muted mt8 mb0">Prototype: time clock entries are sample data. Pay is an estimate from each person\'s hourly rate, not payroll.</p></div>';
}
A.ACT['ts-approve'] = function () { const S = A.S; S.tsApproved = true; staffPeople().forEach(function (p) { notifyStaff(p.id, 'Team and schedule', 'Your hours for this week were approved', '', 'staff-clock'); }); A.render(false); A.toast('Week approved. Your crew was notified.'); };
A.ACT['ts-export'] = function () {
  const days = weekDates(); let csv = 'Name,Role,Rate,' + days.join(',') + ',Total hours\n';
  staffPeople().forEach(function (p) { const m = days.map(function (d) { return (minutesOn(p, d) / 60).toFixed(2); }); csv += '"' + p.name + '","' + p.role + '",' + p.rate + ',' + m.join(',') + ',' + (days.reduce(function (s, d) { return s + minutesOn(p, d); }, 0) / 60).toFixed(2) + '\n'; });
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'timesheets-' + days[0] + '.csv'; document.body.appendChild(a); a.click(); a.remove(); } catch (e) { /* ignore */ }
  A.toast('Timesheet CSV downloaded.');
};

/* ---------- team page: people, schedule, board ---------- */
A.ACT['team-tab'] = function (t) { A.S.teamTab = t.dataset.id; A.render(false); };
function peopleTab() {
  const S = A.S, seats = A.seatSummary(), ppl = team(), act = ppl.filter(function (p) { return p.status === 'active' && p.seat !== 'owner'; });
  const ackPct = act.length ? Math.round(act.reduce(function (s, p) { return s + SOPS.filter(function (x) { return (S.acks[x.id] || []).indexOf(p.uid) >= 0; }).length; }, 0) / (act.length * SOPS.length) * 100) : 0;
  const kp = '<div class="kpis"><div class="kpi"><div class="k">On this property</div><div class="v">' + act.length + '</div><div class="s">' + ppl.filter(function (p) { return p.status === 'invited'; }).length + ' invited, not joined</div></div>' +
    '<div class="kpi"><div class="k">Clocked in now</div><div class="v">' + act.filter(function (p) { return p.inAt != null; }).length + '</div><div class="s">Of ' + act.length + '</div></div>' +
    '<div class="kpi"><div class="k">Seats on your account</div><div class="v">' + money(seats.monthly) + '<span class="small muted" style="font-weight:500">/mo</span></div><div class="s">' + seats.admin + ' manager · ' + seats.staff + ' staff · all properties</div></div>' +
    '<div class="kpi"><div class="k">Playbook read</div><div class="v">' + ackPct + '%</div><div class="meter mt8" aria-hidden="true"><i style="width:' + ackPct + '%"></i></div></div></div>';
  const rows = ppl.map(function (p) {
    const acks = SOPS.filter(function (x) { return (S.acks[x.id] || []).indexOf(p.uid) >= 0; }).length, others = ranchesOfUid(p.uid), today = p.status === 'invited' ? badge('b-warn', 'Invited') : p.inAt != null ? badge('b-ok', 'In since ' + fmtMin(p.inAt)) : badge('b-mute', 'Not in');
    return '<tr><th scope="row"><div class="row"><span class="avatar" aria-hidden="true" style="width:36px;height:36px;font-size:13px">' + esc(initials(p.name)) + '</span><div><strong>' + esc(p.name) + '</strong><div class="small muted">' + esc(p.role) + '</div></div></div></th>' +
      '<td>' + (p.status === 'invited' ? badge('b-warn', 'Pending · not billed yet') : p.seat === 'owner' ? badge('b-ok', 'Owner · included') : p.seat === 'admin' ? badge('b-info', 'Manager seat · ' + money(PRICING.seatAdmin)) : badge('b-mute', 'Staff seat · ' + money(PRICING.seatStaff))) + '</td>' +
      '<td class="small">' + others.map(esc).join('<br>') + '</td><td>' + today + '</td><td>' + (p.seat === 'owner' ? '<span class="muted">·</span>' : acks + ' of ' + SOPS.length) + '</td>' +
      '<td><div class="row row-wrap">' + (p.status === 'invited' ? '<button type="button" class="btn btn-sm btn-yellow" data-act="team-accept" data-id="' + p.id + '">Simulate accept<span class="sr"> for ' + esc(p.name) + '</span></button>' : (p.seat !== 'owner' ? '<button type="button" class="btn btn-sm" data-act="team-view" data-id="' + p.id + '">Their portal<span class="sr"> for ' + esc(p.name) + '</span></button>' : '')) +
      (p.seat !== 'owner' ? '<button type="button" class="btn btn-sm btn-ghost" data-act="team-edit" data-id="' + p.id + '">Edit<span class="sr"> ' + esc(p.name) + '</span></button>' : '') + '</div></td></tr>';
  }).join('');
  return kp + '<div class="card"><div class="tblwrap"><table class="tbl"><thead><tr><th scope="col">Person</th><th scope="col">Seat</th><th scope="col">Works at</th><th scope="col">Today</th><th scope="col">Playbook</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
    '<div class="card mt16"><h3>How team seats are billed</h3><p class="small muted">You pay for the people who use MyHuntingLand with you. Hunters pay their own plan. Placeholder prices, still to be decided.</p><div class="grid3 mt8">' +
    '<div><strong>' + money(PRICING.seatAdmin) + ' / month</strong><div class="small muted">Manager seat. Co-managers and office users with full manager tools.</div></div><div><strong>' + money(PRICING.seatStaff) + ' / month</strong><div class="small muted">Staff seat. Foremen, hands, guides and housekeeping with their own phone portal.</div></div><div><strong>Included</strong><div class="small muted">You, the owner, are covered by the property plan. Everything is free during each property\'s ' + PRICING.trialDays + '-day trial.</div></div></div></div>';
}
function scheduleTab() {
  const S = A.S, days = weekDates(), ppl = team().filter(function (p) { return p.seat !== 'owner' && p.status === 'active'; }), pend = (S.timeoff || []).filter(function (x) { return x.status === 'pending'; });
  const head = '<th scope="col">Person</th>' + days.map(function (d) { return '<th scope="col" class="num">' + DOWS[pd(d).getDay()] + ' ' + pd(d).getDate() + '</th>'; }).join('');
  const rows = ppl.map(function (p) {
    const w = S.sched[p.id] || ['off', 'off', 'off', 'off', 'off', 'off', 'off'];
    return '<tr><th scope="row"><strong>' + esc(p.name) + '</strong><div class="small muted">' + esc(p.role) + '</div></th>' + w.map(function (c, i) { return '<td><button type="button" class="shift sh-' + c + '" data-act="sched-cycle" data-id="' + p.id + '" data-d="' + i + '" aria-label="' + esc(p.name) + ', ' + DOWS[pd(days[i]).getDay()] + ': ' + SHIFTS[c][0] + '. Press to change.">' + SHIFTS[c][0] + (SHIFTS[c][1] ? '<span>' + SHIFTS[c][1] + '</span>' : '') + '</button></td>'; }).join('') + '</tr>';
  }).join('');
  const reqs = '<div class="card mt16"><h3>Time-off requests</h3>' + (S.timeoff.length ? '<ul class="feed mt8">' + S.timeoff.map(function (x) { const p = personById(x.pid); return '<li><div class="grow"><strong>' + esc(p ? p.name : 'Team hunter') + '</strong><div class="small muted">' + fmtD(x.from) + (x.to !== x.from ? ' to ' + fmtD(x.to) : '') + (x.why ? ' · ' + esc(x.why) : '') + '</div></div>' + (x.status === 'pending' ? '<div class="row"><button type="button" class="btn btn-sm btn-primary" data-act="to-decide" data-id="' + x.id + '" data-v="approved">Approve</button><button type="button" class="btn btn-sm" data-act="to-decide" data-id="' + x.id + '" data-v="declined">Decline</button></div>' : badge(x.status === 'approved' ? 'b-ok' : 'b-mute', x.status === 'approved' ? 'Approved' : 'Declined')) + '</li>'; }).join('') + '</ul>' : '<p class="small muted mt8">No requests.</p>') + (pend.length ? '' : '') + '</div>';
  return '<div class="card"><h3>Week of ' + fmtD(days[0]) + '</h3><p class="small muted">Press a cell to change the shift. Your crew sees their own week on their phone and is notified when it changes.</p><div class="tblwrap mt8"><table class="tbl sched"><thead><tr>' + head + '</tr></thead><tbody>' + (rows || '<tr><td colspan="8" class="muted">Invite a team hunter to build a schedule.</td></tr>') + '</tbody></table></div></div>' + reqs;
}
A.ACT['sched-cycle'] = function (t) {
  const S = A.S, id = t.dataset.id, i = +t.dataset.d; S.sched[id] = S.sched[id] || ['off', 'off', 'off', 'off', 'off', 'off', 'off'];
  const cur = S.sched[id][i], nx = SHIFT_ORDER[(SHIFT_ORDER.indexOf(cur) + 1) % SHIFT_ORDER.length]; S.sched[id][i] = nx;
  notifyStaff(id, 'Team and schedule', 'Your schedule changed', DOWS[pd(weekDates()[i]).getDay()] + ' is now ' + SHIFTS[nx][0].toLowerCase() + '.', 'staff-clock');
  A.render(false);
};
A.ACT['to-decide'] = function (t) { const x = A.S.timeoff.filter(function (o) { return o.id === t.dataset.id; })[0]; if (!x) return; x.status = t.dataset.v; notifyStaff(x.pid, 'Team and schedule', 'Your time off was ' + x.status, fmtD(x.from) + (x.to !== x.from ? ' to ' + fmtD(x.to) : ''), 'staff-clock'); A.render(false); A.toast('Time off ' + x.status + '. They were notified.'); };
function boardHtml(who) {
  const S = A.S, posts = S.board.slice().sort(function (a, b) { return (b.pin ? 1 : 0) - (a.pin ? 1 : 0); });
  return '<div class="card"><label class="f" for="tb-t">Post to the team</label><div class="row"><input id="tb-t" type="text" placeholder="Gate code, weather, schedule changes, a thank-you" style="flex:1"><button type="button" class="btn btn-primary" data-act="tboard-post">Post</button></div>' +
    (who === 'manager' ? '<label class="check mt8"><input type="checkbox" id="tb-pin"> Pin to the top</label>' : '') + '</div><div class="card mt16"><ul class="feed">' + posts.map(function (b) {
      return '<li><span class="avatar" aria-hidden="true" style="width:36px;height:36px;font-size:13px">' + esc(initials(b.from)) + '</span><div class="grow"><strong>' + esc(b.from) + '</strong> <span class="small muted">' + esc(b.role) + ' · ' + esc(b.when) + '</span>' + (b.pin ? ' ' + badge('b-warn', ic('pin', 12) + ' Pinned') : '') + '<p class="mt8 mb0">' + esc(b.text) + '</p></div>' + (who === 'manager' ? '<button type="button" class="btn btn-sm btn-ghost" data-act="tboard-pin" data-id="' + b.id + '">' + (b.pin ? 'Unpin' : 'Pin') + '</button>' : '') + '</li>'; }).join('') + '</ul></div>';
}
A.ACT['tboard-post'] = function () {
  const txt = A.val('tb-t'); if (!txt) { A.toast('Write a message first.'); return; }
  const S = A.S, isStaff = A.persona() === 'staff', m = viewer(), pin = !!(document.getElementById('tb-pin') && document.getElementById('tb-pin').checked);
  S.board.unshift({ id: 'b' + Date.now(), from: isStaff && m ? m.name : mgrIdentity().name, role: isStaff && m ? m.role : 'Owner', text: txt, when: 'Just now', pin: pin });
  if (isStaff) A.notify('manager', 'Messages and announcements', (m ? m.name : 'A teammate') + ' posted on the team board', txt.length > 90 ? txt.slice(0, 90) + '…' : txt, 'manager-team');
  else staffPeople().forEach(function (p) { notifyStaff(p.id, 'Messages and announcements', mgrIdentity().name.split(' ')[0] + ' posted on the team board', txt.length > 90 ? txt.slice(0, 90) + '…' : txt, 'staff-board'); });
  A.render(false); A.toast('Posted to the team.');
};
A.ACT['tboard-pin'] = function (t) { const b = A.S.board.filter(function (x) { return x.id === t.dataset.id; })[0]; if (b) { b.pin = !b.pin; A.render(false); } };
function mgrTeam() {
  const S = A.S, tab = S.teamTab || 'people', tabs = [['people', 'People and seats'], ['schedule', 'Schedule'], ['board', 'Team board']];
  const body = tab === 'schedule' ? scheduleTab() : tab === 'board' ? boardHtml('manager') : peopleTab();
  return pagehead('Team', 'The people who work for you on ' + (A.S.pf && A.S.pf.order.length > 1 ? 'your properties' : esc(S.ranch.name)) + '. Each gets their own portal on their phone.', '<button type="button" class="btn btn-primary" data-act="team-invite">' + ic('plus', 16) + ' Invite a team hunter</button>') +
    '<div class="tabs" role="group" aria-label="Team sections">' + tabs.map(function (x) { return '<button type="button" data-act="team-tab" data-id="' + x[0] + '" aria-pressed="' + (tab === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' + body;
}
A.ACT['team-view'] = function (t) { setViewer(t.dataset.id); A.go('staff-today'); };
A.ACT['team-accept'] = function (t) { const p = personById(t.dataset.id); if (!p) return; allRanchStates().forEach(function (st) { team(st).forEach(function (q) { if (q.uid === p.uid) q.status = 'active'; }); }); A.notify('manager', 'Applications and hunters', p.name + ' joined your team', 'Their ' + (p.seat === 'admin' ? 'manager' : 'staff') + ' seat is now active.', 'manager-team'); A.render(false); A.toast(p.name + ' accepted the invite. Their seat is now billed.'); };

/* invite and edit */
function permChecks(prefix, perms) { return Object.keys(PERM_LABELS).map(function (k) { return '<label class="check"><input type="checkbox" id="' + prefix + k + '"' + (perms[k] ? ' checked' : '') + '> ' + PERM_LABELS[k] + '</label>'; }).join(''); }
A.ACT['team-invite'] = function () { A.openModal('teaminvite', {}); };
A.modals.teaminvite = function () {
  const rs = allRanchStates();
  return { html: '<h3 id="mtitle">Invite a team hunter</h3><p class="muted">They get a text and an email with a link. No app to download. Their seat is billed once they join.</p>' +
    '<div class="grid2"><div class="field"><label class="f" for="iv-n">Full name</label><input id="iv-n" type="text" autocomplete="off"></div><div class="field"><label class="f" for="iv-r">Role</label><select id="iv-r" data-chg="invite-role">' + Object.keys(ROLES).map(function (r) { return '<option>' + r + '</option>'; }).join('') + '</select></div></div>' +
    '<div class="grid2"><div class="field"><label class="f" for="iv-e">Email</label><input id="iv-e" type="email" autocomplete="off"></div><div class="field"><label class="f" for="iv-p">Mobile (for text alerts)</label><input id="iv-p" type="tel" autocomplete="off"></div></div>' +
    '<p class="small muted" id="iv-blurb" style="margin-top:-4px">' + ROLES['Co-manager'].blurb + '</p>' +
    '<fieldset class="fset"><legend>What they can do</legend>' + permChecks('iv-p-', ROLES['Co-manager'].perms) + '</fieldset>' +
    (rs.length > 1 ? '<fieldset class="fset"><legend>Which properties</legend>' + rs.map(function (st) { return '<label class="check"><input type="checkbox" class="iv-rch" value="' + st.ranch.id + '"' + (st.ranch.id === A.S.ranch.id ? ' checked' : '') + '> ' + esc(st.ranch.name) + '</label>'; }).join('') + '<p class="xs muted mb0">One seat per person, however many of your properties they work at.</p></fieldset>' : '') +
    '<div class="note note-blue" id="iv-price">' + ic('dollar', 18) + '<span></span></div><div id="iv-e2" class="small err-t" role="alert"></div>' +
    '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-act="tinvite-send">Send invite</button></div>', wide: true };
};
function invitePrice() {
  const r = ROLES[A.val('iv-r')] || ROLES['Property hand'], el = document.querySelector('#iv-price span'); if (!el) return;
  el.textContent = (r.seat === 'admin' ? 'Manager seat: ' + money(PRICING.seatAdmin) : 'Staff seat: ' + money(PRICING.seatStaff)) + ' per month once they join.';
}
A.CHG['invite-role'] = function (t) {
  const r = ROLES[t.value]; Object.keys(PERM_LABELS).forEach(function (k) { const c = document.getElementById('iv-p-' + k); if (c) c.checked = !!r.perms[k]; });
  document.getElementById('iv-blurb').textContent = r.blurb; invitePrice();
};
const _openModal = A.openModal;
A.openModal = function (type, data) { _openModal(type, data); if (type === 'teaminvite') { document.getElementById('iv-r').value = 'Property hand'; A.CHG['invite-role'](document.getElementById('iv-r')); } };
A.ACT['tinvite-send'] = function () {
  const name = A.val('iv-n'), email = A.val('iv-e'), phone = A.val('iv-p'), role = A.val('iv-r'), err = document.getElementById('iv-e2');
  if (!name) { err.textContent = 'Add their name.'; return; }
  if (!/.+@.+\..+/.test(email) && phone.replace(/\D/g, '').length < 10) { err.textContent = 'Add an email address or a 10-digit mobile number so they can get the invite.'; return; }
  const perms = {}; Object.keys(PERM_LABELS).forEach(function (k) { perms[k] = document.getElementById('iv-p-' + k).checked; });
  let ids = Array.prototype.slice.call(document.querySelectorAll('.iv-rch')).filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
  if (!document.querySelector('.iv-rch')) ids = [A.S.ranch.id]; if (!ids.length) { err.textContent = 'Choose at least one property.'; return; }
  const uid = nextUid(), r = ROLES[role];
  ids.forEach(function (rid) {
    const st = allRanchStates().filter(function (x) { return x.ranch.id === rid; })[0]; if (!st) return;
    const n = team(st).length + 1; let id = 'u' + n; while (personById(id, st)) id = id + 'x';
    team(st).push({ id: id, uid: uid, name: name, role: role, seat: r.seat, perms: Object.assign({}, perms), email: email, phone: phone, status: 'invited', since: 2026, inAt: null, rate: r.seat === 'admin' ? 22 : 16 });
  });
  A.S.modal = null; A.S.teamTab = 'people'; A.render(false); A.toast('Invite sent to ' + name + ' by ' + (phone ? 'text' : 'email') + (/.+@.+\..+/.test(email) && phone ? ' and email' : '') + '. Prototype: nothing is actually sent.');
};
A.ACT['team-edit'] = function (t) { A.openModal('editstaff', { id: t.dataset.id }); };
A.modals.editstaff = function (d) {
  const p = personById(d.id) || { name: '', role: 'Property hand', perms: {}, rate: 0 };
  return { html: '<h3 id="mtitle">' + esc(p.name) + '</h3><div class="grid2"><div class="field"><label class="f" for="ed-r">Role</label><select id="ed-r">' + Object.keys(ROLES).map(function (r) { return '<option' + (r === p.role ? ' selected' : '') + '>' + r + '</option>'; }).join('') + '</select></div><div class="field"><label class="f" for="ed-rate">Hourly rate ($)</label><input id="ed-rate" type="number" min="0" step="0.5" value="' + (p.rate || 0) + '"></div></div>' +
    '<p class="small muted" style="margin-top:-4px">Changing the role can change the seat: manager seats are ' + money(PRICING.seatAdmin) + ' and staff seats ' + money(PRICING.seatStaff) + ' a month.</p><fieldset class="fset"><legend>What they can do</legend>' + permChecks('ed-p-', p.perms || {}) + '</fieldset>' +
    '<p class="xs muted">Access to other properties is set from each property. Removing someone here only removes them from ' + esc(A.S.ranch.name) + '.</p>' +
    '<div class="modal-actions"><button type="button" class="btn btn-danger" data-act="team-remove" data-id="' + d.id + '">Remove from this property</button><span class="sp"></span><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-act="team-save" data-id="' + d.id + '">Save</button></div>' };
};
A.ACT['team-save'] = function (t) {
  const p = personById(t.dataset.id); if (!p) return; const role = A.val('ed-r'), r = ROLES[role], perms = {};
  Object.keys(PERM_LABELS).forEach(function (k) { perms[k] = document.getElementById('ed-p-' + k).checked; });
  allRanchStates().forEach(function (st) { team(st).forEach(function (q) { if (q.uid === p.uid) { q.role = role; q.seat = r.seat; q.rate = parseFloat(A.val('ed-rate')) || 0; } }); });
  p.perms = perms; A.S.modal = null; A.render(false); notifyStaff(p.id, 'Team and schedule', 'Your role is now ' + role, '', 'staff-today'); A.toast('Saved.');
};
A.ACT['team-remove'] = function (t) {
  const S = A.S, p = personById(t.dataset.id); if (!p) return;
  S.team = S.team.filter(function (q) { return q.id !== p.id; }); S.tasks.forEach(function (k) { if (k.to === p.id) k.to = 'any'; }); S.wo.forEach(function (w) { if (w.to === p.id && w.status !== 'done') { w.to = ''; w.status = 'open'; } });
  delete S.sched[p.id]; if (S.viewStaff === p.id) { const f = staffPeople()[0]; setViewer(f ? f.id : ''); }
  S.modal = null; A.log(p.name + ' removed from the team'); A.render(false); A.toast(p.name + ' was removed. Their open tasks are open to the crew.');
};

/* ---------- wire into the manager portal ---------- */
MGR_NAV.push(['team', 'Team', 'users'], ['tasks', 'Tasks', 'tool'], ['issues', 'Work orders', 'info'], ['timesheets', 'Timesheets', 'clock'], ['supplies', 'Supplies', 'broom']);
const _navOrder = ['portfolio', 'dashboard', 'listings', 'dayhunts', 'applications', 'members', 'roster', 'workdays', 'harvest', 'expenses', 'requests', 'announcements', 'map', 'documents', 'team', 'tasks', 'issues', 'timesheets', 'supplies', 'billing'];
MGR_NAV.sort(function (a, b) { const i = _navOrder.indexOf(a[0]), j = _navOrder.indexOf(b[0]); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });
A.views.manager.team = mgrTeam; A.views.manager.tasks = mgrTasks; A.views.manager.issues = mgrIssues; A.views.manager.timesheets = mgrTimesheets; A.views.manager.supplies = mgrSupplies;
const _mgrShellTeam = A.shell.manager;
A.shell.manager = function () {
  let h = _mgrShellTeam(); const n = A.S.wo.filter(function (w) { return w.status === 'open'; }).length, tk = A.S.tasks.filter(function (x) { return x.status !== 'done' && x.due < TODAY_S; }).length;
  h = h.replace('<button type="button" class="n" data-act="go" data-id="manager-team"', '<div class="navgrp">Team and operations</div><button type="button" class="n" data-act="go" data-id="manager-team"');
  if (tk) h = h.replace(/(data-id="manager-tasks"[^>]*>[\s\S]*?Tasks)/, '$1<span class="cnt" aria-label="' + tk + ' overdue">' + tk + '</span>');
  if (n) h = h.replace(/(data-id="manager-issues"[^>]*>[\s\S]*?Work orders)/, '$1<span class="cnt" aria-label="' + n + ' open">' + n + '</span>');
  return h;
};
A.views.manager.notifications = function () { return notifPage('manager'); };

/* dashboard: team today */
const _dashTeam = A.views.manager.dashboard || mgrDashboard;
A.views.manager.dashboard = function () {
  const S = A.S, act = staffPeople(), inn = act.filter(function (p) { return p.inAt != null; }), open = S.tasks.filter(function (t) { return t.status !== 'done'; }), late = open.filter(function (t) { return t.due < TODAY_S; }), wo = S.wo.filter(function (w) { return w.status !== 'done'; }), low = S.supplies.filter(function (x) { return x.qty <= x.min; });
  const card = '<div class="card mt16"><div class="row between row-wrap"><h3>Team today</h3><button type="button" class="btn btn-sm" data-act="go" data-id="manager-team">' + ic('users', 14) + ' Open team</button></div>' +
    '<div class="kpis mt8" style="margin-bottom:0"><div class="kpi"><div class="k">Clocked in</div><div class="v">' + inn.length + '<span class="small muted" style="font-weight:500"> of ' + act.length + '</span></div><div class="s">' + (inn.length ? inn.map(function (p) { return esc(firstName(p.name)); }).join(', ') : 'Nobody yet') + '</div></div>' +
    '<div class="kpi"><div class="k">Open tasks</div><div class="v">' + open.length + '</div><div class="s">' + (late.length ? '<span class="late">' + late.length + ' overdue</span>' : 'None overdue') + '</div></div>' +
    '<div class="kpi"><div class="k">Work orders</div><div class="v">' + wo.length + '</div><div class="s">' + wo.filter(function (w) { return !w.to; }).length + ' unassigned</div></div>' +
    '<div class="kpi"><div class="k">Low supplies</div><div class="v">' + low.length + '</div><div class="s">' + (low.length ? esc(low.map(function (x) { return x.name; }).join(', ')) : 'All stocked') + '</div></div></div></div>';
  return _dashTeam(); /* the crew summary now lives on the Employees section home */
};

/* billing: seats */
const _billTeam = A.views.manager.billing;
A.views.manager.billing = function () {
  let h = _billTeam(); const seats = A.seatSummary(), rs = allRanchStates(), n = rs.length;
  const plan = n * PRICING.month, total = plan + seats.monthly;
  const card = '<div class="card mt16"><h3>Your estimated monthly bill</h3><p class="small muted">This is the monthly plan for each property, listing included, plus seats.</p><div class="tblwrap"><table class="tbl"><tbody>' +
    '<tr><td>Property plan<div class="small muted">' + rs.map(function (st) { return esc(st.ranch.name) + ''; }).join('<br>') + '</div></td><td class="num">' + n + ' × ' + money(PRICING.month) + '</td><td class="num"><strong>' + money(plan) + '</strong></td></tr>' +
    '<tr><td>Manager seats<div class="small muted">Co-managers and office users</div></td><td class="num">' + seats.admin + ' × ' + money(PRICING.seatAdmin) + '</td><td class="num"><strong>' + money(seats.admin * PRICING.seatAdmin) + '</strong></td></tr>' +
    '<tr><td>Staff seats<div class="small muted">Foremen, hands, guides, housekeeping · one seat per person across all your properties</div></td><td class="num">' + seats.staff + ' × ' + money(PRICING.seatStaff) + '</td><td class="num"><strong>' + money(seats.staff * PRICING.seatStaff) + '</strong></td></tr>' +
    '<tr><td><strong>Total per month</strong>' + (seats.pending ? '<div class="small muted">' + seats.pending + ' invited ' + (seats.pending === 1 ? 'person is' : 'people are') + ' not billed until they join</div>' : '') + '</td><td></td><td class="num"><strong>' + money(total) + '</strong></td></tr></tbody></table></div>' +
    '<p class="xs muted mt8 mb0">You, the owner, are included. Hunters pay their own subscription plan. Placeholder prices.</p></div>';
  h = h.replace('<div class="card mt16"><h3>Who pays what</h3>', card + '<div class="card mt16"><h3>Who pays what</h3>');
  return h.replace('<tr><td><strong>Guides and day hunts</strong>', '<tr><td><strong>Co-managers and office users</strong></td><td>Full manager tools across your properties</td><td>' + money(PRICING.seatAdmin) + ' / month each</td></tr><tr><td><strong>Field staff</strong></td><td>Their own phone portal: tasks, rounds, gate, time clock</td><td>' + money(PRICING.seatStaff) + ' / month each, one seat per person</td></tr><tr><td><strong>Guides and day hunts</strong>');
};
