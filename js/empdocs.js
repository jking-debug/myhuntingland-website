/* Employee paperwork: a Documents page in the staff portal and an Employee paperwork page in the manager's Employees section. */

const EMP_DOCS = [
  { k: 'handbook', name: 'Employee handbook acknowledgment', how: 'Read and sign', desc: 'Pay, hours, conduct and property rules in one page.' },
  { k: 'w4', name: 'Federal W-4 tax form', how: 'Fill out', desc: 'Tells payroll how much tax to hold back.' },
  { k: 'deposit', name: 'Direct deposit form', how: 'Fill out', desc: 'Where your pay should be sent.' },
  { k: 'safety', name: 'Equipment and vehicle safety acknowledgment', how: 'Read and sign', desc: 'Rules for trucks, ATVs, tools and firearms on the property.' },
  { k: 'i9', name: 'I-9 work eligibility', how: 'Bring your ID', desc: 'Show your ID to your manager, who completes this form with you.' }
];

/* status per person: done | todo | verify (staff finished their part, the manager still has to verify the I-9) */
function empDocState(uid) {
  const S = A.S; S.empdocs = S.empdocs || {};
  if (!S.empdocs[uid]) {
    const n = parseInt(String(uid).replace(/\D/g, ''), 10) || 0, d = {};
    EMP_DOCS.forEach(function (x, i) { d[x.k] = (n + i) % 5 === 0 ? 'todo' : 'done'; });
    S.empdocs[uid] = d;
  }
  return S.empdocs[uid];
}
function empDocBadge(st) {
  return st === 'done' ? '<span class="badge b-ok">' + ic('check', 13) + ' Complete</span>' : st === 'verify' ? '<span class="badge b-info">Waiting for your manager</span>' : '<span class="badge b-warn">Needs you</span>';
}
function empDocsLeft(uid) { const d = empDocState(uid); return EMP_DOCS.filter(function (x) { return d[x.k] !== 'done'; }).length; }

/* ---------- staff portal ---------- */
STAFF_NAV.splice(STAFF_NAV.length - 1, 0, ['docs', 'Documents', 'file']);
A.views.staff.docs = function () {
  const S = A.S, m = viewer(), d = empDocState(m.uid), left = empDocsLeft(m.uid);
  return pagehead('Documents', 'Your paperwork and the property rules, kept in one place.') +
    (left ? '<div class="note note-warn mb16" style="margin-bottom:16px">' + ic('info', 18) + '<span><strong>' + left + ' to finish.</strong> It takes about five minutes. Your hours cannot be approved for payroll until your tax and deposit forms are in.</span></div>' :
      '<div class="note note-blue mb16" style="margin-bottom:16px">' + ic('check', 18) + '<span><strong>All paperwork is complete.</strong> Nothing is waiting on you.</span></div>') +
    '<div class="card docs"><h3>Your paperwork</h3>' +
    EMP_DOCS.map(function (x) {
      const st = d[x.k];
      return '<div class="docrow"><div class="docname">' + ic('file', 18) + '<div><strong>' + x.name + '</strong><div class="small muted">' + x.desc + '</div></div></div><div class="docright">' + empDocBadge(st) +
        (st === 'todo' ? '<button type="button" class="btn btn-sm btn-primary" data-act="empdoc-do" data-id="' + x.k + '">' + x.how + '</button>' : '<button type="button" class="btn btn-sm" data-act="empdoc-view" data-id="' + x.k + '">View copy</button>') + '</div></div>';
    }).join('') + '</div>' +
    '<div class="card docs mt16"><h3>Property documents</h3><p class="muted mt8 mb0">Shared by your manager. Open any time.</p>' +
    S.docs.filter(function (x) { return x.kind !== 'Agreement'; }).map(function (x) { return '<div class="docrow"><div class="docname">' + ic('file', 18) + '<div><strong>' + esc(x.name) + '</strong></div></div><div class="docright"><span class="small muted">Updated ' + x.updated + '</span></div></div>'; }).join('') +
    '<div class="docrow"><div class="docname">' + ic('shield', 18) + '<div><strong>Playbook: property rules and procedures</strong></div></div><div class="docright"><button type="button" class="btn btn-sm" data-act="go" data-id="staff-playbook">Open playbook</button></div></div></div>';
};
A.ACT['empdoc-do'] = function (t) {
  const m = viewer(), d = empDocState(m.uid), x = EMP_DOCS.filter(function (e) { return e.k === t.dataset.id; })[0]; if (!x) return;
  d[x.k] = x.k === 'i9' ? 'verify' : 'done';
  A.notify('manager', 'Messages and announcements', m.name + (x.k === 'i9' ? ' is ready for the I-9' : ' completed: ' + x.name), x.k === 'i9' ? 'Verify their ID to finish the form.' : 'A copy is saved in Employee paperwork.', 'manager-empdocs');
  A.render(false); A.toast(x.k === 'i9' ? 'Marked ready. Show your ID to your manager.' : 'Done. A copy is saved to your documents.');
};
A.ACT['empdoc-view'] = function (t) { A.toast('Opening your signed copy. In the live product this opens the saved PDF.'); };

/* ---------- manager: Employees section ---------- */
MGR_NAV.push(['empdocs', 'Employee paperwork', 'file']);
MGR_SECTIONS.staff.groups[1][1].push('empdocs'); MGR_SEC_OF.empdocs = 'staff';
A.views.manager.empdocs = function () {
  const ppl = staffPeople(), all = ppl.reduce(function (s, p) { return s + empDocsLeft(p.uid); }, 0);
  return pagehead('Employee paperwork', 'Tax forms, direct deposit and signed acknowledgments for your crew.', all ? '<button type="button" class="btn btn-primary" data-act="empdoc-remind-all">' + ic('bell', 16) + ' Remind everyone (' + all + ' open)</button>' : '') +
    '<div class="card"><div class="tblwrap"><table class="tbl"><thead><tr><th scope="col">Person</th>' + EMP_DOCS.map(function (x) { return '<th scope="col">' + x.name.replace(' acknowledgment', '').replace('Federal ', '').replace(' form', '').replace(' work eligibility', '') + '</th>'; }).join('') + '<th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>' +
    (ppl.length ? ppl.map(function (p) {
      const d = empDocState(p.uid), left = empDocsLeft(p.uid);
      return '<tr><th scope="row"><strong>' + esc(p.name) + '</strong><div class="small muted">' + esc(p.role) + '</div></th>' + EMP_DOCS.map(function (x) {
        const st = d[x.k];
        return '<td>' + (st === 'done' ? '<span class="badge b-ok">' + ic('check', 13) + ' Done</span>' : st === 'verify' ? '<button type="button" class="btn btn-sm btn-primary" data-act="empdoc-verify" data-id="' + p.uid + '">Verify ID</button>' : '<span class="badge b-warn">Missing</span>') + '</td>';
      }).join('') + '<td>' + (left ? '<button type="button" class="btn btn-sm" data-act="empdoc-remind" data-id="' + p.uid + '">Remind</button>' : '<span class="muted">·</span>') + '</td></tr>';
    }).join('') : '<tr><td colspan="7" class="muted">Invite your crew from Team and their paperwork shows up here.</td></tr>') + '</tbody></table></div></div>' +
    '<p class="xs muted mt16">Forms are samples in this prototype. Have your accountant confirm which forms and retention rules apply to your property.</p>';
};
A.ACT['empdoc-remind'] = function (t) { const p = staffPeople().filter(function (x) { return x.uid === t.dataset.id; })[0]; A.toast('Reminder sent to ' + (p ? p.name : 'your employee') + ' by email and text.'); };
A.ACT['empdoc-remind-all'] = function () { const n = staffPeople().filter(function (p) { return empDocsLeft(p.uid); }).length; A.toast('Reminder sent to ' + n + ' people by email and text.'); };
A.ACT['empdoc-verify'] = function (t) { const d = empDocState(t.dataset.id); d.i9 = 'done'; A.render(false); A.toast('I-9 verified and saved.'); };
