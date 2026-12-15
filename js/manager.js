/* Lease manager and administrator portal. */

const MGR_NAV = [
  ['dashboard', 'Dashboard', 'grid'], ['listings', 'Listings', 'spark'], ['applications', 'Applications', 'users'],
  ['members', 'Hunters and dues', 'dollar'], ['roster', 'Roster', 'calendar'], ['workdays', 'Work days', 'tool'], ['harvest', 'Harvest', 'target'], ['expenses', 'Expenses', 'receipt'],
  ['requests', 'Requests', 'broom'], ['announcements', 'Announcements', 'chat'], ['map', 'Property map', 'map'], ['documents', 'Documents', 'file']
];

function statusBadge(m) {
  if (m.status === 'paid') return '<span class="badge b-ok">' + ic('check', 13) + ' Paid</span>';
  if (m.status === 'overdue') return '<span class="badge b-bad">Overdue</span>';
  if (m.status === 'agreement') return '<span class="badge b-info">Agreement sent</span>';
  return '<span class="badge b-warn">Due Jan 15</span>';
}
function duesStats() {
  const M = A.S.members, paid = M.filter(function (m) { return m.status === 'paid'; });
  const collected = paid.reduce(function (s, m) { return s + m.dues; }, 0), expected = M.reduce(function (s, m) { return s + m.dues; }, 0);
  const unpaid = M.filter(function (m) { return m.status === 'due' || m.status === 'overdue'; });
  return { collected: collected, expected: expected, unpaid: unpaid, pct: expected ? Math.round(collected / expected * 100) : 0 };
}
function pendingApps() { return A.S.apps.filter(function (a) { return a.status === 'pending'; }); }
function pagehead(title, sub, actions) {
  return '<div class="pagehead"><div><h1>' + title + '</h1><h2 class="sr">' + title + ' details</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (actions ? '<div class="row row-wrap">' + actions + '</div>' : '') + '</div>';
}

A.shell.manager = function () {
  const S = A.S, cur = A.route.split('-')[1] || 'dashboard', pend = pendingApps().length;
  const views = Object.assign({ dashboard: mgrDashboard, listings: mgrListings, applications: mgrApplications, members: mgrMembers, announcements: mgrAnnouncements, map: mgrMap, documents: mgrDocuments }, A.views.manager);
  const reqs = pendingRequests();
  const side = '<nav class="side" aria-label="Lease manager navigation"><div class="logo-row">' + logo(true) + '</div>' +
    '<div style="padding:0 12px 12px"><div style="color:#9FB8A7;font-size:12px;text-transform:uppercase;letter-spacing:.05em;font-weight:700">Property</div><div style="color:#fff;font-weight:700">' + esc(S.ranch.name) + '</div></div>' +
    MGR_NAV.map(function (n) {
      return '<button type="button" class="n" data-act="go" data-id="manager-' + n[0] + '"' + (cur === n[0] ? ' aria-current="page"' : '') + '>' + ic(n[2], 20) + ' ' + n[1] + (n[0] === 'applications' && pend ? '<span class="cnt" aria-label="' + pend + ' pending">' + pend + '</span>' : '') + (A.navBadge ? A.navBadge(n[0]) : '') + (n[0] === 'requests' && reqs ? '<span class="cnt" aria-label="' + reqs + ' pending">' + reqs + '</span>' : '') + '</button>';
    }).join('') +
    '<button type="button" class="n" data-act="add-ranch">' + ic('plus', 20) + ' Add another property</button>' +
    '<div class="who"><strong style="color:#fff">Rene Vargas</strong><br>Lease manager · Hebbronville, TX</div></nav>';
  return '<div class="portal">' + side + '<main class="main"><div class="mgrtop">' + A.bellHtml('manager') + '</div>' + (views[cur] || views.dashboard)() + '</main></div>';
};
A.ACT['add-ranch'] = function () { A.toast('Multiple properties per account are supported in Version 1. This prototype shows one property.'); };

/* ---------- dashboard ---------- */
function mgrDashboard() {
  const S = A.S, r = S.ranch, d = duesStats(), pend = pendingApps().length;
  let nextHtml;
  if (!S.published && r.open > 0) {
    nextHtml = '<div class="next"><span class="ico">' + ic('spark', 20) + '</span><div class="grow"><strong>You have ' + r.open + ' open positions and no live listing.</strong><div class="small muted">Create a listing in a few minutes. MyHuntingLand drafts it from your property profile.</div></div><button type="button" class="btn btn-yellow" data-act="go" data-id="manager-listings">Create listing with AI ' + ic('arrow', 16) + '</button></div>';
  } else if (pend) {
    nextHtml = '<div class="next"><span class="ico">' + ic('users', 20) + '</span><div class="grow"><strong>' + pend + ' application' + (pend > 1 ? 's' : '') + ' waiting for your review.</strong><div class="small muted">Approve to send the agreement for e-signature.</div></div><button type="button" class="btn btn-yellow" data-act="go" data-id="manager-applications">Review applications ' + ic('arrow', 16) + '</button></div>';
  } else if (d.unpaid.length) {
    nextHtml = '<div class="next"><span class="ico">' + ic('dollar', 20) + '</span><div class="grow"><strong>' + d.unpaid.length + ' hunters have not paid dues yet.</strong><div class="small muted">Send a reminder by email and text in one click.</div></div><button type="button" class="btn btn-yellow" data-act="remind-all">Send reminders ' + ic('arrow', 16) + '</button></div>';
  } else {
    nextHtml = '<div class="next"><span class="ico">' + ic('check', 20) + '</span><div class="grow"><strong>You are all caught up.</strong><div class="small muted">Post an announcement to keep hunters engaged before the season.</div></div></div>';
  }
  const listing = S.published ? (r.open > 0 ? ['Live', 'b-ok'] : ['Full, removed', 'b-mute']) : ['Not listed', 'b-warn'];
  return pagehead('Welcome back, Rene', esc(r.name) + ' · ' + r.acres.toLocaleString('en-US') + ' acres · ' + esc(r.county) + ' County, TX') + nextHtml +
    '<div class="kpis"><div class="kpi"><div class="k">Open positions</div><div class="v">' + r.open + '<span class="small muted" style="font-weight:500"> of ' + r.capacity + '</span></div><div class="s">' + S.members.length + ' hunters</div></div>' +
    '<div class="kpi"><div class="k">2027 dues collected</div><div class="v">' + money(d.collected) + '</div><div class="meter mt8" aria-hidden="true"><i style="width:' + d.pct + '%"></i></div><div class="s mt8">' + d.pct + '% of ' + money(d.expected) + '</div></div>' +
    '<div class="kpi"><div class="k">Pending applications</div><div class="v">' + pend + '</div><div class="s">From the marketplace</div></div>' +
    '<div class="kpi"><div class="k">Marketplace listing</div><div class="v" style="font-size:22px;padding-top:6px"><span class="badge ' + listing[1] + '">' + listing[0] + '</span></div><div class="s mt8">' + (S.published ? 'Updates as spots fill' : 'No inquiries yet') + '</div></div></div>' +
    '<div class="grid2 mgr-two"><div class="card"><h3>Quick actions</h3><div class="muted small">The jobs you do most.</div><div class="mq-grid mt8">' +
    [['spark', 'Create or edit listing', 'Let AI draft it for you', 'go', 'manager-listings'], ['users', 'Review applications' + (pend ? ' (' + pend + ')' : ''), pend ? 'Approve to send agreements' : 'Nothing waiting', 'go', 'manager-applications'], ['bell', 'Send dues reminders' + (d.unpaid.length ? ' (' + d.unpaid.length + ')' : ''), d.unpaid.length ? 'Email and text, one click' : 'Everyone is paid up', 'remind-all', ''], ['mega', 'Post an announcement', 'Reach every hunter', 'go', 'manager-announcements']].map(function (q) {
      return '<button type="button" class="mq" data-act="' + q[3] + '"' + (q[4] ? ' data-id="' + q[4] + '"' : '') + '><span class="mq-i">' + ic(q[0], 20) + '</span><span class="mq-t"><b>' + q[1] + '</b><small>' + q[2] + '</small></span></button>';
    }).join('') + '</div></div>' +
    '<div class="card"><h3>Recent activity</h3><div class="muted small">What has happened lately.</div><ul class="feed mgr-feed mt8">' + S.activity.slice(0, 6).map(function (a) { const ik = /paid|payment|dues/i.test(a.txt) ? 'dollar' : /announce|posted/i.test(a.txt) ? 'mega' : /applic/i.test(a.txt) ? 'users' : 'bell'; return '<li><span class="mf-i">' + ic(ik, 16) + '</span><span class="mf-b"><span>' + esc(a.txt) + '</span><small class="t">' + esc(a.t) + '</small></span></li>'; }).join('') + '</ul></div></div>';
}

/* ---------- listings + AI generator ---------- */
function initDraft() {
  if (!A.S.draft) {
    A.S.draft = { stage: 'form', tone: 'Professional', n: A.S.ranch.open || 2, price: A.S.ranch.price, avail: 'Jan 1, 2027',
      mode: A.S.ranch.leaseMode || 'members', gprice: A.S.ranch.groupPrice || '',
      req: '',
      extra: 'New elevated blinds on the north pasture and refreshed feeders this season.', title: '', body: '', photos: [0, 1, 2] };
  }
  return A.S.draft;
}
/* a newly registered property can ask for as many hunters as it wants; an established roster is limited to the room it has */
function maxOpen() { const S = A.S; return S.fresh ? 40 : S.ranch.capacity - S.members.length; }
function listJoin(a) { return a.length < 2 ? a.join('') : a.length === 2 ? a.join(' and ') : a.slice(0, -1).join(', ') + ', and ' + a[a.length - 1]; }
function genText(d, r) {
  const n = parseInt(d.n, 10) || 1, noun = n === 1 ? 'membership' : 'memberships';
  const species = listJoin(r.species.map(function (s) { return s.toLowerCase(); })), amen = listJoin(r.amen.map(function (s) { return s.charAt(0).toLowerCase() + s.slice(1); }));
  const exo = (r.exotics || []).length ? ', plus exotics including ' + listJoin(r.exotics.map(function (s) { return s.toLowerCase(); })) : '';
  const acres = r.acres.toLocaleString('en-US'), price = money(parseInt(d.price, 10) || r.price);
  const grp = d.mode === 'group' && r.term !== 'seasonal', gp = money(parseInt(d.gprice, 10) || 0);
  const req = (d.req || '').trim(), extra = (d.extra || '').trim();
  const reqLine = (lead) => (req || extra) ? lead + (req ? req : '') + (req && extra ? ' ' : '') + extra : '';
  const join = function (a) { return a.filter(Boolean).join('\n\n'); };
  const where = acres + '-acre ' + r.fence.toLowerCase() + ' property in ' + r.county + ' County near ' + r.town + ', Texas';
  const fr = d.tone === 'Friendly', short = d.tone === 'Short';
  if (grp) {
    if (short) return {
      title: r.name + ': entire property available to one new group, ' + gp + ' per year',
      body: join([where.charAt(0).toUpperCase() + where.slice(1) + '. The whole property is available to one group at ' + gp + ' per year, beginning ' + d.avail + '. Game: ' + species + exo + '. Amenities: ' + amen + '.', reqLine('Notes: '), 'Request the lease online. The manager reviews and sends the agreement for e-signature.'])
    };
    if (fr) return {
      title: 'Bring your whole crew: ' + r.name + ' is open to a new group near ' + r.town,
      body: join(['Got a group of your own and want a property to call home? ' + r.name + ' is open to one new group for the 2027 season at ' + gp + ' per year for the whole property, starting ' + d.avail + '.',
        'This ' + where + ', is home to ' + species + exo + '. Your group shares ' + amen + ' and runs its own roster and guests. The season runs ' + r.season.toLowerCase() + '.', reqLine('What we ask of the group: '), 'Request the lease online and the manager will get back to you and send the agreement for e-signature.'])
    };
    return {
      title: r.name + ': entire property available to one group for 2027 near ' + r.town,
      body: join([r.name + ' is a ' + where + ', available to lease in its entirety to one group at ' + gp + ' per year for the whole group, beginning ' + d.avail + '.',
        'The property offers ' + species + ' hunting' + exo + '. The group shares ' + amen + ' and manages its own roster and guests. The season runs ' + r.season.toLowerCase() + '.', reqLine('Lease requirements: '), 'Request the lease online. The manager reviews the group and sends the lease agreement for e-signature.'])
    };
  }
  if (short) return {
    title: r.name + ': ' + n + ' ' + noun + ' open, ' + price + ' per year',
    body: join([where.charAt(0).toUpperCase() + where.slice(1) + '. ' + n + ' annual ' + noun + ' at ' + price + ' per hunter, beginning ' + d.avail + '. Game: ' + species + exo + '. Amenities: ' + amen + '.', reqLine('Notes: '), 'Apply online. The manager reviews and sends the agreement for e-signature.'])
  };
  if (fr) return {
    title: 'Room at the table: ' + n + ' ' + noun + ' open at ' + r.name + ' near ' + r.town,
    body: join(['Looking for a Texas lease with a good group? ' + r.name + ' has ' + n + ' ' + noun + ' open for the 2027 season at ' + price + ' per hunter, starting ' + d.avail + '.',
      'This ' + where.replace(' property in ', ' property in ') + ', is home to ' + species + exo + ', and hunters share ' + amen + '. The season runs ' + r.season.toLowerCase() + '.', reqLine('What we ask of hunters: '), 'Apply online and the manager will get back to you and send the agreement for e-signature.'])
  };
  return {
    title: r.name + ': ' + n + ' ' + noun + ' open for the 2027 season near ' + r.town,
    body: join([r.name + ' is a ' + where + ', with ' + n + ' annual ' + noun + ' available at ' + price + ' per hunter beginning ' + d.avail + '.',
      'The property offers ' + species + ' hunting' + exo + '. Hunters share ' + amen + '. The season runs ' + r.season.toLowerCase() + '.', reqLine('Membership requirements: '), 'Apply online to be reviewed by the manager, who will send the membership agreement for e-signature.'])
  };
}
const GEN_KINDS = ['windmill', 'oak', 'tank', 'blind', 'feeder', 'windmill'];

function listingPreview(d, r, gm) {
  const price = gm ? (parseInt(d.gprice, 10) || 0) : (parseInt(d.price, 10) || r.price);
  return '<h4 class="mt16">How hunters will see it</h4><div class="prevcard mt8" aria-hidden="true"><div class="pv-img">' + scene(4, 'windmill', { label: '' }) + '<span class="badge pv-b">' + (gm ? 'Whole group' : 'Annual lease') + '</span></div>' +
    '<div class="pv-body"><strong>' + esc(r.name) + '</strong><div class="small muted">' + esc(r.town) + ', ' + esc(r.county) + ' County · ' + r.acres.toLocaleString('en-US') + ' acres</div>' +
    '<div class="small mt8">' + esc(d.title || '') + '</div><div class="pv-price">' + money(price) + '<small> / yr' + (gm ? ' for the whole group' : ' per hunter') + '</small></div>' +
    '<div class="small muted">' + (gm ? '1 full-property lease available' : (parseInt(d.n, 10) || 1) + ' position' + ((parseInt(d.n, 10) || 1) === 1 ? '' : 's') + ' open') + '</div></div></div>';
}
function toneSel(d) {
  return '<div class="field"><label class="f" for="g-tone">Tone</label><select id="g-tone" data-chg="gf" data-k="tone">' + ['Professional', 'Friendly', 'Short'].map(function (t) { return '<option' + (d.tone === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>';
}
function mgrListings() {
  const S = A.S, r = S.ranch, d = initDraft(), max = maxOpen();
  let top;
  const grp = r.leaseMode === 'group' && r.term !== 'seasonal';
  if (S.published) {
    const l = ownListing();
    top = '<div class="card"><div class="row between row-wrap"><div><h3>Your live listing</h3><div class="small muted">Availability updates automatically as memberships are filled.</div></div><span class="badge ' + (r.open > 0 ? 'b-ok' : 'b-mute') + '">' + (r.open > 0 ? 'Live on marketplace' : (grp ? 'Leased: removed from search' : 'Full: removed from search')) + '</span></div>' +
      '<div class="tblwrap mt16"><table class="tbl"><thead><tr><th>Listing</th><th>' + (grp ? 'Availability' : 'Open positions') + '</th><th>' + (grp ? 'Group price' : 'Price') + '</th><th>Inquiries</th><th></th></tr></thead><tbody><tr>' +
      '<td><strong>' + esc(l.name) + '</strong><div class="small muted">' + esc(l.headline) + '</div></td>' +
      (grp
        ? '<td><div class="row row-wrap"><strong aria-live="polite">' + (r.open > 0 ? 'Whole property, open' : 'Leased to a group') + '</strong></div><div class="mt8"><button type="button" class="btn btn-sm" data-act="grp-flip">' + (r.open > 0 ? 'Mark as leased' : 'Reopen for a new group') + '</button></div></td>'
        : '<td><div class="row"><button type="button" class="btn btn-sm" data-act="pos" data-id="-1" aria-label="Fill one position (decrease open)">−</button><strong aria-live="polite">' + r.open + '</strong><button type="button" class="btn btn-sm" data-act="pos" data-id="1" aria-label="Open one more position">+</button></div><div class="xs muted mt8">Try &quot;−&quot; to fill a spot</div></td>') +
      '<td class="nowrap">' + money(l.price) + ' / yr' + (grp ? ' for the group' : '') + '</td><td>' + S.apps.filter(function (a) { return a.via === 'Marketplace' && a.when === 'Just now'; }).length + ' new</td>' +
      '<td><div class="row row-wrap"><button type="button" class="btn btn-sm" data-act="go" data-id="market-listing-' + ownListingId() + '">View on marketplace</button><button type="button" class="btn btn-sm btn-danger" data-act="unpublish">Unpublish</button></div></td></tr></tbody></table></div></div>';
  } else {
    top = '<div class="card"><div class="row"><span class="badge b-warn">Not listed</span><div class="small muted">' + (d.mode === 'group' && r.term !== 'seasonal' ? 'You are leasing the whole property to one new group.' : 'You have ' + r.open + ' open positions.') + ' Create a listing below to reach hunters on the marketplace.</div></div></div>';
  }
  const steps = '<div class="steps"><span class="on row" style="gap:6px"><span class="dot">1</span> Details</span>' + ic('chev', 14) + '<span class="' + (d.stage !== 'form' ? 'on ' : '') + 'row" style="gap:6px"><span class="dot">2</span> AI draft</span>' + ic('chev', 14) + '<span class="' + (d.stage === 'done' ? 'on ' : '') + 'row" style="gap:6px"><span class="dot">3</span> Review and publish</span></div>';
  const gm = d.mode === 'group' && r.term !== 'seasonal';
  const modeSel = r.term === 'seasonal' ? '' :
    '<div class="field"><span class="f" id="g-mode-l">Who is this lease for?</span><div class="tabs" role="group" aria-labelledby="g-mode-l" style="margin-top:6px">' +
    '<button type="button" data-act="lease-mode" data-id="members" aria-pressed="' + !gm + '">Individual memberships</button>' +
    '<button type="button" data-act="lease-mode" data-id="group" aria-pressed="' + gm + '">Entire property to one group</button></div>' +
    '<div class="xs muted mt8">' + (gm ? 'One new group leases the whole property for one total price and manages its own roster and guests.' : 'Hunters join one at a time or together. You set open positions and a price per hunter.') + '</div></div>';
  const mainFields = gm
    ? '<div class="grid2"><div class="field"><label class="f" for="g-gprice">Total price for the whole group ($ per year)</label><input id="g-gprice" type="number" min="0" step="500" value="' + esc(d.gprice) + '" placeholder="e.g. ' + (Math.round((r.price * (r.capacity || 8)) / 500) * 500) + '" data-inp="gf" data-k="gprice"><div class="xs muted mt8">One price for everything. Not per hunter.</div></div>' +
      '<div class="field"><label class="f" for="g-avail">Available starting</label><input id="g-avail" type="text" value="' + esc(d.avail) + '" data-inp="gf" data-k="avail"></div></div>'
    : '<div class="grid2"><div class="field"><label class="f" for="g-n">Open positions</label><input id="g-n" type="number" min="1" max="' + max + '" value="' + esc(d.n) + '" data-inp="gf" data-k="n"><div class="xs muted mt8">' + (S.fresh ? 'How many hunters or groups you want, up to ' + max : 'Roster shows room for ' + max) + '</div></div>' +
      '<div class="field"><label class="f" for="g-price">Annual price per hunter ($)</label><input id="g-price" type="number" min="0" step="50" value="' + esc(d.price) + '" data-inp="gf" data-k="price"></div></div>' +
      '<div class="grid2"><div class="field"><label class="f" for="g-avail">Available starting</label><input id="g-avail" type="text" value="' + esc(d.avail) + '" data-inp="gf" data-k="avail"></div>' + toneSel(d) + '</div>';
  const form = '<div class="card"><h3>What is new this season?</h3><p class="small muted">Only the details that change. Everything else comes from your property profile.</p>' + modeSel + mainFields +
    (gm ? '<div class="grid2">' + toneSel(d) + '<div></div></div>' : '') +
    leaseDraftFields() + '<h4 class="mt16">Guests</h4>' + guestEditor(A.S.ranch.guests, 'ranch') +
    '<div class="field"><label class="f" for="g-req">' + (gm ? 'Requirements for the group' : 'Membership requirements') + ' <span class="muted">(optional)</span></label><textarea id="g-req" placeholder="Example: Hunter education certificate and two references" data-inp="gf" data-k="req">' + esc(d.req) + '</textarea></div>' +
    '<div class="field"><label class="f" for="g-extra">Anything else hunters should know <span class="muted">(optional)</span></label><textarea id="g-extra" data-inp="gf" data-k="extra">' + esc(d.extra) + '</textarea></div>' +
    '<button type="button" class="btn btn-yellow btn-block" data-act="generate"' + (d.stage === 'loading' || d.stage === 'streaming' ? ' disabled' : '') + '>' + ic('spark', 18) + ' ' + (d.stage === 'done' ? 'Regenerate draft' : 'Generate listing with AI') + '</button></div>';
  const prof = '<div class="card"><h3>Property profile on file</h3><p class="small muted">The AI writes only from these facts and the details you entered. It does not invent amenities, game counts, or claims.</p>' +
    '<div class="chips mt8"><span class="chip">' + r.acres.toLocaleString('en-US') + ' acres</span><span class="chip">' + r.county + ' County</span><span class="chip">' + r.fence + '</span>' + r.species.map(function (s) { return '<span class="chip chip-plain">' + s + '</span>'; }).join('') + (r.exotics || []).map(function (s) { return '<span class="chip chip-exotic">' + s + ' (exotic)</span>'; }).join('') + '</div>' +
    '<div class="chips mt8">' + r.amen.map(function (s) { return '<span class="chip chip-plain">' + s + '</span>'; }).join('') + '</div>' +
    '<h4 class="mt16">' + r.photos + ' photos on file</h4><div class="thumbs mt8">' + [0, 1, 2].map(function (i) { return '<button type="button" tabindex="-1" aria-hidden="true" style="cursor:default">' + scene(i + 3, GEN_KINDS[i], { label: '' }) + '</button>'; }).join('') + '</div></div>';
  let right;
  if (d.stage === 'form') right = prof;
  else if (d.stage === 'loading') right = '<div class="card gen-out"><h3>' + ic('spark', 18) + ' Writing your listing</h3><p class="small muted">Reading property profile, photos, and your details.</p><div class="shimmer" style="width:90%"></div><div class="shimmer"></div><div class="shimmer" style="width:96%"></div><div class="shimmer" style="width:60%"></div><div class="shimmer" style="width:92%"></div><div class="shimmer" style="width:80%"></div></div>';
  else {
    const busy = d.stage === 'streaming';
    const used = [r.acres.toLocaleString('en-US') + ' acres', r.county + ' County', r.species.length + ' game species', (r.exotics || []).length + ' exotic species', r.amen.length + ' amenities', r.fence, 'Season dates', r.photos + ' photos'].concat(gm ? ['Whole-property lease', money(+d.gprice || 0) + ' / yr for the group'] : [d.n + ' positions', money(+d.price || r.price) + ' / yr']).concat((d.req || '').trim() ? ['Your requirements'] : []).concat(typeof ranchUpdateFacts === 'function' ? ranchUpdateFacts() : []);
    right = '<div class="card gen-out"><div class="row between"><h3>' + ic('spark', 18) + ' AI draft</h3><span class="badge b-info">' + d.tone + ' tone</span></div>' +
      (d.stale ? '<div class="note note-warn mt8" role="status">' + ic('info', 16) + '<span>You changed the lease type after this draft was written. Press Regenerate draft to update the text.</span></div>' : '') +
      '<div class="field mt8"><label class="f" for="g-title">Headline</label><input id="g-title" type="text" value="' + esc(d.title) + '" data-inp="gf" data-k="title"></div>' +
      '<div class="field"><label class="f" for="g-body">Description (edit anything)</label><textarea id="g-body" rows="12" style="min-height:260px" data-inp="gf" data-k="body">' + (busy ? '' : esc(d.body)) + '</textarea></div>' +
      '<h4>Facts used</h4><div class="facts-used mt8">' + used.map(function (u) { return '<span class="chip">' + ic('check', 13) + ' ' + esc(u) + '</span>'; }).join('') + '</div>' +
      '<h4 class="mt16">Suggested photo order</h4><div class="thumbs mt8">' + [0, 1, 2, 3, 4, 5].map(function (i) {
        const pos = (d.photos || []).indexOf(i);
        return '<button type="button" data-act="photo" data-id="' + i + '" aria-pressed="' + (pos >= 0) + '" aria-label="Photo ' + (i + 1) + (pos >= 0 ? ', position ' + (pos + 1) : ', not selected') + '">' + scene(i + 3, GEN_KINDS[i], { label: '' }) + (pos >= 0 ? '<span class="no">' + (pos + 1) + '</span>' : '') + '</button>';
      }).join('') + '</div>' +
      listingPreview(d, r, gm) +
      '<div class="note mt16">' + ic('shield', 18) + '<span>Nothing is published until you approve it. Edits you make here are saved as your version.</span></div>' +
      '<div class="row row-wrap mt16"><button type="button" class="btn btn-primary" data-act="publish"' + (busy ? ' disabled' : '') + '>Approve and publish</button><button type="button" class="btn" data-act="regen"' + (busy ? ' disabled' : '') + '>Try the ' + (d.tone === 'Professional' ? 'friendly' : 'professional') + ' tone</button></div></div>';
  }
  return pagehead('Listings', 'Create accurate marketplace listings from your property profile, and keep them current automatically.') + top + '<div class="mt24">' + steps + '<div class="gen">' + form + right + '</div></div>';
}
A.CHG.gf = function (t) {
  const k = t.dataset.k; if (!k) return;
  A.S.draft[k] = t.value;
};
A.ACT['lease-mode'] = function (t) {
  const d = initDraft(), m = t.dataset.id === 'group' ? 'group' : 'members';
  if (d.mode === m) return;
  d.mode = m;
  if (m === 'group' && !(parseInt(d.gprice, 10) > 0)) d.gprice = Math.round((A.S.ranch.price * (A.S.ranch.capacity || 8)) / 500) * 500;
  if (d.stage === 'done') d.stale = true;
  A.render(false);
};
A.ACT['grp-flip'] = function () {
  const r = A.S.ranch; r.open = r.open > 0 ? 0 : 1; A.render(false);
  A.toast(r.open ? 'Reopened. The property is back on the marketplace for a new group.' : 'Marked as leased. The listing was removed from search.');
};
A.ACT.generate = function () {
  const d = initDraft(), max = maxOpen(), gm = d.mode === 'group' && A.S.ranch.term !== 'seasonal';
  if (gm && !(parseInt(d.gprice, 10) > 0)) { A.toast('Enter the total price for the whole group first.'); const e = document.getElementById('g-gprice'); if (e) e.focus(); return; }
  d.stale = false;
  d.n = Math.max(1, Math.min(max || 1, parseInt(d.n, 10) || 1));
  d.stage = 'loading'; A.render(false);
  clearTimeout(A._gt); clearInterval(A._st);
  A._gt = setTimeout(function () {
    const out = genText(d, A.S.ranch); out.body = out.body.replace(/\b(share|shares) \./g, '$1 the property.'); d.title = out.title; d.body = out.body; d.stage = 'streaming';
    A.render(false); A.stream(out.body);
  }, 1100);
};
A.ACT.regen = function () { const d = A.S.draft; d.tone = d.tone === 'Professional' ? 'Friendly' : 'Professional'; A.ACT.generate(); };
A.stream = function (text) {
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ta = document.getElementById('g-body');
  if (!ta) return;
  if (reduce) { A.S.draft.stage = 'done'; A.render(false); return; }
  let i = 0; clearInterval(A._st);
  A._st = setInterval(function () {
    const el = document.getElementById('g-body');
    if (!el || A.S.draft.stage !== 'streaming') { clearInterval(A._st); return; }
    i += 9; el.value = text.slice(0, i); el.scrollTop = el.scrollHeight;
    if (i >= text.length) { clearInterval(A._st); A.S.draft.stage = 'done'; A.render(false); }
  }, 16);
};
A.ACT.photo = function (t) {
  const d = A.S.draft, i = +t.dataset.id, p = d.photos.indexOf(i);
  if (p >= 0) d.photos.splice(p, 1); else if (d.photos.length < 4) d.photos.push(i); else A.toast('Pick up to four photos for the listing.');
  A.render(false);
};
A.ACT.publish = function () {
  const d = A.S.draft, t = A.val('g-title'), b = A.val('g-body');
  if (!t || !b) { A.toast('Add a headline and description before publishing.'); return; }
  d.title = t; d.body = b;
  const max = maxOpen(), gm = d.mode === 'group' && A.S.ranch.term !== 'seasonal';
  if (gm && !(parseInt(d.gprice, 10) > 0)) { A.toast('Enter the total price for the whole group before publishing.'); return; }
  if (gm) { A.S.ranch.leaseMode = 'group'; A.S.ranch.groupPrice = parseInt(d.gprice, 10); A.S.ranch.open = 1; }
  else { A.S.ranch.leaseMode = 'members'; A.S.ranch.open = Math.max(1, Math.min(max, parseInt(d.n, 10) || 1)); A.S.ranch.price = parseInt(d.price, 10) || A.S.ranch.price; }
  A.S.ranch.capacity = Math.max(A.S.ranch.capacity, A.S.members.length + A.S.ranch.open);
  d.stale = false; d.fresh = true;
  A.S.published = true; A.flag('published'); A.log('Listing published to the marketplace');
  A.render(false);
  A.toast('Listing published. Hunters can find it on the marketplace now.', 'View on marketplace', 'market-listing-' + ownListingId());
};
A.ACT.unpublish = function () { A.S.published = false; A.log('Listing unpublished'); A.render(false); A.toast('Listing removed from the marketplace.'); };
A.ACT.pos = function (t) {
  const r = A.S.ranch, delta = +t.dataset.id, max = r.capacity - A.S.members.length;
  const n = r.open + delta;
  if (n < 0 || n > max) { A.toast(delta < 0 ? 'No open positions left to fill.' : 'The roster only has room for ' + max + '.'); return; }
  r.open = n; A.render(false);
  if (n === 0) A.toast('Last spot filled. The listing was removed from search automatically.');
  else A.toast(delta < 0 ? 'Spot filled. The listing now shows ' + n + ' open.' : 'Position opened. The listing shows ' + n + ' open.');
};

/* ---------- applications ---------- */
function mgrApplications() {
  const S = A.S, tab = S.appTab, list = S.apps.filter(function (a) { return tab === 'pending' ? a.status === 'pending' : a.status !== 'pending'; });
  const pend = pendingApps().length;
  return pagehead('Applications', 'Review hunters who applied through the marketplace. Approving sends the membership agreement automatically.') +
    '<div class="tabs" role="group" aria-label="Application filter"><button type="button" data-act="app-tab" data-id="pending" aria-pressed="' + (tab === 'pending') + '">Pending (' + pend + ')</button><button type="button" data-act="app-tab" data-id="reviewed" aria-pressed="' + (tab === 'reviewed') + '">Reviewed</button></div>' +
    '<div class="card">' + (list.length ? list.map(function (a) {
      return '<div class="appcard"><span class="avatar" aria-hidden="true">' + initials(a.name) + '</span><div class="grow"><div class="row row-wrap"><strong>' + esc(a.name) + '</strong><span class="muted small">Party of ' + a.party + ' · ' + esc(a.when) + ' · via ' + a.via + '</span>' +
        (a.status === 'approved' ? '<span class="badge b-ok">Approved, agreement sent</span>' : a.status === 'declined' ? '<span class="badge b-mute">Declined</span>' : '') + '</div>' +
        '<p class="mt8 mb0">' + esc(a.note) + '</p>' + appTerms(a) + (a.addonSel && a.addonSel.length ? '<div class="small mt8">' + ic('plus', 14) + ' <strong>Add-ons requested:</strong> ' + esc(a.addonSel.map(function (s) { const c = aoCat().filter(function (x) { return x.id === s.aid; })[0]; return (c ? (c.max > 1 ? s.qty + ' × ' : '') + c.name : s.aid); }).join(', ')) + '. Added to their account, unpaid, when you approve.</div>' : '') + (a.ref ? '<div class="small muted mt8">' + ic('users', 14) + ' ' + esc(a.ref) + '</div>' : '') + '<div class="small muted">' + esc(a.email) + '</div></div>' +
        (a.status === 'pending' ? '<div class="row row-wrap"><button type="button" class="btn btn-primary btn-sm" data-act="approve" data-id="' + a.id + '">' + ic('check', 16) + ' Approve</button><button type="button" class="btn btn-sm" data-act="decline" data-id="' + a.id + '">Decline</button></div>' : '') + '</div>';
    }).join('') : '<div class="empty" style="border:0">' + (tab === 'pending' ? 'No pending applications. New ones appear here when hunters apply on the marketplace.' : 'No reviewed applications yet.') + '</div>') + '</div>';
}
A.ACT['app-tab'] = function (t) { A.S.appTab = t.dataset.id; A.render(false); };
A.ACT.approve = function (t) {
  const S = A.S, a = S.apps.filter(function (x) { return x.id === t.dataset.id; })[0];
  if (!a) return;
  if (S.ranch.open <= 0) { A.toast('No open positions. Open another position on the Listings page first.'); return; }
  a.status = 'approved'; S.ranch.open -= 1;
  S.members.push({ id: 'm' + Date.now(), name: a.name, email: a.email, dues: S.ranch.price, status: 'agreement', since: 2027 });
  A.flag('approved'); A.log(a.name + ' approved. Agreement sent for e-signature');
  A.render(false);
  A.toast(a.name + ' approved. Agreement sent. ' + S.ranch.open + ' position' + (S.ranch.open === 1 ? '' : 's') + ' left' + (S.ranch.open === 0 ? '; listing removed from search.' : '.'));
};
A.ACT.decline = function (t) {
  const a = A.S.apps.filter(function (x) { return x.id === t.dataset.id; })[0]; if (!a) return;
  a.status = 'declined'; A.log(a.name + ' declined'); A.render(false); A.toast('Application declined. The hunter is notified politely.');
};

/* ---------- members and dues ---------- */
function mgrMembers() {
  const S = A.S, d = duesStats();
  return pagehead('Hunters and dues', 'Track who has paid, send reminders, and record manual payments.', '<button type="button" class="btn btn-primary" data-act="remind-all"' + (d.unpaid.length ? '' : ' disabled') + '>' + ic('bell', 16) + ' Remind all unpaid (' + d.unpaid.length + ')</button>') +
    '<div class="kpis"><div class="kpi"><div class="k">Collected</div><div class="v">' + money(d.collected) + '</div><div class="s">' + d.pct + '% of ' + money(d.expected) + '</div></div>' +
    '<div class="kpi"><div class="k">Outstanding</div><div class="v">' + money(d.expected - d.collected) + '</div><div class="s">' + (S.members.length - S.members.filter(function (m) { return m.status === 'paid'; }).length) + ' hunters</div></div>' +
    '<div class="kpi"><div class="k">Overdue</div><div class="v">' + S.members.filter(function (m) { return m.status === 'overdue'; }).length + '</div><div class="s">Reminders go by email and text</div></div>' +
    '<div class="kpi"><div class="k">Hunters</div><div class="v">' + S.members.length + '<span class="small muted" style="font-weight:500"> of ' + S.ranch.capacity + '</span></div><div class="s">' + S.ranch.open + ' open</div></div></div>' +
    '<div class="card"><div class="tblwrap"><table class="tbl"><thead><tr><th>Hunter</th><th>Membership</th><th>Dues</th><th>Status</th><th><span class="sr">Actions</span></th></tr></thead><tbody>' +
    S.members.map(function (m) {
      const unpaid = m.status === 'due' || m.status === 'overdue';
      return '<tr><td><div class="row"><span class="avatar" aria-hidden="true" style="width:34px;height:34px;font-size:13px">' + initials(m.name) + '</span><div><strong>' + esc(m.name) + '</strong><div class="xs muted">' + esc(m.email) + '</div></div></div></td>' +
        '<td>Individual · since ' + m.since + '</td><td>' + money(m.dues) + '</td><td>' + statusBadge(m) + '</td>' +
        '<td><div class="row row-wrap">' + (unpaid ? '<button type="button" class="btn btn-sm" data-act="remind" data-id="' + m.id + '"' + (m.reminded ? ' disabled' : '') + '>' + (m.reminded ? 'Reminded' : 'Remind') + '</button><button type="button" class="btn btn-sm" data-act="mark-paid" data-id="' + m.id + '">Mark paid</button>' : '') + '</div></td></tr>';
    }).join('') + '</tbody></table></div></div>';
}
A.ACT.remind = function (t) {
  const m = A.S.members.filter(function (x) { return x.id === t.dataset.id; })[0]; if (!m) return;
  m.reminded = true; A.log('Reminder sent to ' + m.name);
  if (m.id === 'm1') A.notify('member', 'Payments and dues', 'Reminder: 2027 dues are due Jan 15', 'Pay online now and keep the early-bird rate until Dec 31.', 'member-home'); A.render(false); A.toast('Reminder sent to ' + m.name + ' by email and text.');
};
A.ACT['remind-all'] = function () {
  const u = A.S.members.filter(function (m) { return m.status === 'due' || m.status === 'overdue'; });
  if (!u.length) { A.toast('Everyone has paid.'); return; }
  u.forEach(function (m) { m.reminded = true; if (m.id === 'm1') A.notify('member', 'Payments and dues', 'Reminder: 2027 dues are due Jan 15', 'Pay online now and keep the early-bird rate until Dec 31.', 'member-home'); });
  A.log('Reminders sent to ' + u.length + ' hunters'); A.render(false); A.toast('Reminders sent to ' + u.length + ' hunters by email and text.');
};
A.ACT['mark-paid'] = function (t) {
  const m = A.S.members.filter(function (x) { return x.id === t.dataset.id; })[0]; if (!m) return;
  m.status = 'paid'; if (m.id === 'm1') { A.S.paidAlex = true; A.notify('member', 'Payments and dues', 'Your dues were marked paid', 'Rene recorded your payment. Thank you.', 'member-home'); }
  A.log(m.name + ' marked as paid (manual payment)'); A.render(false); A.toast(m.name + ' marked as paid.');
};

/* ---------- announcements ---------- */
function mgrAnnouncements() {
  const S = A.S;
  return pagehead('Announcements', 'Post property updates once. Hunters see them in their portal and get an email.') +
    '<div class="grid2"><div class="card"><h3>New announcement</h3><div class="field mt8"><label class="f" for="an-title">Title</label><input id="an-title" type="text" placeholder="Work day, feeder refill, gate code change"></div>' +
    '<div class="field"><label class="f" for="an-body">Message</label><textarea id="an-body" placeholder="Write the update hunters need to know."></textarea></div>' +
    '<label class="check"><input type="checkbox" id="an-mail" checked> Also email all ' + S.members.length + ' hunters</label>' +
    '<button type="button" class="btn btn-primary mt16" data-act="post-ann">' + ic('mega', 16) + ' Post announcement</button></div>' +
    '<div class="card"><h3>Posted</h3><ul class="feed mt8">' + S.announcements.map(function (a) {
      return '<li><div><strong>' + esc(a.title) + '</strong> ' + (a.isNew ? '<span class="badge b-warn">New</span>' : '') + '<div class="small muted">' + esc(a.when) + '</div><p class="small mt8 mb0">' + esc(a.body) + '</p></div></li>';
    }).join('') + '</ul></div></div>';
}
A.ACT['post-ann'] = function () {
  const t = A.val('an-title'), b = A.val('an-body');
  if (!t || !b) { A.toast('Add a title and a message to post.'); return; }
  A.S.announcements.unshift({ id: 'n' + Date.now(), title: t, body: b, when: TODAY_LABEL, isNew: true });
  A.flag('announced'); A.log('Announcement posted: ' + t);
  A.notify('member', 'Messages and announcements', t, b.length > 90 ? b.slice(0, 90) + '…' : b, 'member-messages');
  A.render(false);
  A.toast('Posted. Hunters see it in their portal.', 'See hunter view', 'member-messages');
};

/* ---------- ranch map (shared with member portal) ---------- */
function ranchMapHtml() {
  const S = A.S, adding = !!S.addMode;
  return '<div class="rmap"' + (adding ? ' data-act="map-click" style="cursor:crosshair"' : '') + '>' + ranchMapSvg() +
    S.pins.filter(function (p) { return S.mapFilter[p.type]; }).map(function (p) {
      const m = PIN_META[p.type];
      return '<button type="button" class="rpin ' + p.type + '" style="left:' + (p.x / 6).toFixed(2) + '%;top:' + (p.y / 4).toFixed(2) + '%;background:' + m.color + '" data-act="rpin" data-id="' + p.id + '" aria-pressed="' + (S.pinSel === p.id) + '" aria-label="' + m.label + ': ' + esc(p.name) + '" title="' + esc(p.name) + '"><span>' + m.letter + '</span></button>';
    }).join('') + '</div>';
}
function mapControls() {
  const S = A.S;
  return '<fieldset style="border:0;padding:0;margin:0"><legend class="small muted" style="font-weight:700;margin-bottom:4px">Show on map</legend><div class="row row-wrap">' +
    Object.keys(PIN_META).map(function (k) { const m = PIN_META[k]; return '<label class="check" style="min-height:36px"><input type="checkbox" data-chg="mapf" data-k="' + k + '"' + (S.mapFilter[k] ? ' checked' : '') + '><i class="legend" style="display:inline-block;margin:0"><i style="background:' + m.color + ';margin:0">' + m.letter + '</i></i> ' + m.label + 's (' + S.pins.filter(function (p) { return p.type === k; }).length + ')</label>'; }).join('') + '</div></fieldset>';
}
A.CHG.mapf = function (t) { A.S.mapFilter[t.dataset.k] = t.checked; A.render(false); };
function pinPanel(editable) {
  const S = A.S, p = S.pins.filter(function (x) { return x.id === S.pinSel; })[0];
  if (!p) return '<div class="card"><h3>Pin details</h3><p class="small muted">Select a pin on the map to see its details' + (editable ? ', or choose a type below and click the map to add a new pin' : '') + '.</p></div>';
  const m = PIN_META[p.type];
  if (!editable) return '<div class="card"><span class="badge b-info">' + m.label + '</span><h3 class="mt8">' + esc(p.name) + '</h3><p class="mt8">' + esc(p.note) + '</p></div>';
  return '<div class="card"><span class="badge b-info">' + m.label + '</span><div class="field mt8"><label class="f" for="pinName">Name</label><input id="pinName" type="text" value="' + esc(p.name) + '"></div>' +
    '<div class="field"><label class="f" for="pinNote">Notes for hunters</label><textarea id="pinNote">' + esc(p.note) + '</textarea></div>' +
    '<div class="row"><button type="button" class="btn btn-primary btn-sm" data-act="pin-save">Save</button><button type="button" class="btn btn-sm btn-danger" data-act="pin-del">Delete pin</button></div></div>';
}
function mgrMap() {
  const S = A.S;
  return pagehead('Property map', 'Mark blinds, feeders, stands, cameras, and gates. Hunters see this map in their portal.') +
    '<div class="grid2" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)"><div>' + ranchMapHtml() + '<div class="card mt16">' + mapControls() + '</div></div><div>' + pinPanel(true) +
    '<div class="card"><h3>Add a pin</h3><p class="small muted">Choose a type, then click the map where it goes.</p><div class="row row-wrap mt8">' +
    Object.keys(PIN_META).map(function (k) { return '<button type="button" class="btn btn-sm" data-act="add-mode" data-id="' + k + '" aria-pressed="' + (S.addMode === k) + '"' + (S.addMode === k ? ' style="background:var(--yellow);border-color:var(--yellow)"' : '') + '>' + (S.addMode === k ? 'Click map: ' : '') + PIN_META[k].label + '</button>'; }).join('') + '</div></div></div></div>';
}
A.ACT.rpin = function (t) { A.S.pinSel = t.dataset.id; A.S.addMode = null; A.render(false); };
A.ACT['add-mode'] = function (t) { A.S.addMode = A.S.addMode === t.dataset.id ? null : t.dataset.id; A.render(false); };
A.ACT['map-click'] = function (t, e) {
  const S = A.S, rect = t.getBoundingClientRect();
  const x = Math.round((e.clientX - rect.left) / rect.width * 600), y = Math.round((e.clientY - rect.top) / rect.height * 400);
  const id = 'p' + Date.now(), m = PIN_META[S.addMode];
  S.pins.push({ id: id, type: S.addMode, name: 'New ' + m.label.toLowerCase(), x: x, y: y, note: 'Add notes for hunters.' });
  S.mapFilter[S.addMode] = true; S.pinSel = id; S.addMode = null; A.render(false);
  A.toast('Pin added. Rename it and add notes on the right.');
};
A.ACT['pin-save'] = function () {
  const p = A.S.pins.filter(function (x) { return x.id === A.S.pinSel; })[0]; if (!p) return;
  p.name = A.val('pinName') || p.name; p.note = A.val('pinNote'); A.render(false); A.toast('Pin saved. Hunters see the update.');
};
A.ACT['pin-del'] = function () {
  A.S.pins = A.S.pins.filter(function (x) { return x.id !== A.S.pinSel; }); A.S.pinSel = null; A.render(false); A.toast('Pin deleted.');
};

/* ---------- documents ---------- */
function mgrDocuments() {
  const S = A.S, signed = S.agreementSigned, awaiting = S.members.filter(function (m) { return m.status === 'agreement'; });
  return pagehead('Documents', 'Rules, waivers, maps, and agreements, stored in one place and shared with hunters.') +
    '<div class="card"><div class="row between row-wrap"><h3>Property documents</h3><label class="btn btn-sm btn-primary" for="docFile" style="cursor:pointer">' + ic('upload', 16) + ' Upload document</label><input id="docFile" class="sr" type="file" data-chg="docfile"></div>' +
    '<div class="tblwrap mt8"><table class="tbl"><thead><tr><th>Name</th><th>Type</th><th>Updated</th><th>Access</th></tr></thead><tbody>' + S.docs.map(function (d) {
      return '<tr><td>' + ic('file', 16) + ' <strong>' + esc(d.name) + '</strong></td><td>' + d.kind + '</td><td>' + d.updated + '</td><td><span class="badge b-mute">Shared with hunters</span></td></tr>';
    }).join('') + '</tbody></table></div></div>' +
    '<div class="card"><h3>Agreements and signatures</h3><div class="tblwrap mt8"><table class="tbl"><thead><tr><th>Hunter</th><th>Document</th><th>Status</th></tr></thead><tbody>' +
    '<tr><td>Alex Rivera</td><td>2027 membership agreement</td><td>' + (signed ? '<span class="badge b-ok">' + ic('check', 13) + ' Signed ' + TODAY_LABEL + '</span>' : '<span class="badge b-warn">Awaiting signature</span>') + '</td></tr>' +
    awaiting.map(function (m) { return '<tr><td>' + esc(m.name) + '</td><td>2027 membership agreement</td><td><span class="badge b-info">Sent, awaiting signature</span></td></tr>'; }).join('') +
    '</tbody></table></div></div>';
}
A.CHG.docfile = function (t) {
  const f = t.files && t.files[0]; if (!f) return;
  const ext = (f.name.split('.').pop() || 'file').toUpperCase();
  A.S.docs.unshift({ id: 'd' + Date.now(), name: f.name.replace(/\.[^.]+$/, ''), kind: ext.length > 5 ? 'File' : ext, updated: TODAY_LABEL });
  A.log('Document uploaded: ' + f.name); A.render(false); A.toast('Document added and shared with hunters.');
};
