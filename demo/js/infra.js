/* What is already in place: blinds, feeders, water (tanks, ponds, creeks).
   Optional questions on registration step 2. Yes opens a "how many" box; water also takes size and details.
   Answers tick the matching amenities, show on the review step, are tidied by the AI check, and feed the listing copy. */
(function () {
  const ITEMS = [
    { k: 'blinds', label: 'Hunting blinds', amen: 'Hunting blinds', noun: ['blind', 'blinds'], ph: 'For example 6' },
    { k: 'feeders', label: 'Feeders', amen: 'Feeders', noun: ['feeder', 'feeders'], ph: 'For example 4' },
    { k: 'water', label: 'Water: tanks, ponds or creeks', amen: 'Water', noun: ['water source', 'water sources'], ph: 'For example 3' }
  ];
  /* blinds and feeders come in kinds; a property can have both kinds and give a count for each */
  const TYPED = {
    blinds: { ask: 'What kind of blinds?', types: [['deer', 'Deer', 'deer blind', 'deer blinds', 'Deer blinds'], ['duck', 'Duck', 'duck blind', 'duck blinds', 'Duck blinds']], any: 'Hunting blinds', noun: ['blind', 'blinds'] },
    feeders: { ask: 'What kind of feeders?', types: [['corn', 'Corn', 'corn feeder', 'corn feeders', 'Corn feeders'], ['protein', 'Protein', 'protein feeder', 'protein feeders', 'Protein feeders']], any: 'Feeders', noun: ['feeder', 'feeders'] }
  };
  const num = function (v) { const n = parseInt(String(v == null ? '' : v).replace(/\D/g, ''), 10); return n > 0 ? Math.min(n, 999) : 0; };
  const cap = function (x) { return x.charAt(0).toUpperCase() + x.slice(1); };
  const plural = function (n, a, b) { return n + ' ' + (n === 1 ? a : b); };
  const nKey = function (k, t) { return k + cap(t[0]) + 'N'; };

  /* what the registrant said they hunt decides which questions make sense */
  const all = function (R) { return (R.species || []).concat(R.exotics || []); };
  const known = function (R) { return all(R).length > 0; };
  const isDeer = function (R) { return all(R).some(function (x) { return /^(whitetail|mule deer)$/i.test(x) || /deer|stag|elk|antelope|sheep|oryx|nilgai|aoudad|gemsbok/i.test(x); }); };
  const isDuck = function (R) { return all(R).some(function (x) { return /duck|goose|geese|waterfowl|teal/i.test(x); }); };
  const feedsGame = function (R) { return isDeer(R) || all(R).some(function (x) { return /^(hog|turkey|quail|javelina)$/i.test(x) || /hog|boar|turkey|quail|javelina/i.test(x); }); };
  const showItem = function (R, k) { return !known(R) || k !== 'feeders' || feedsGame(R); };
  const allowed = function (R, k) {
    const T = TYPED[k]; if (!known(R)) return T.types;
    const a = T.types.filter(function (t) { return t[0] === 'deer' ? isDeer(R) : t[0] === 'duck' ? isDuck(R) : t[0] === 'protein' ? isDeer(R) : true; });
    return a.length ? a : T.types;
  };

  const _nr = newReg;
  newReg = function () {
    const R = _nr.apply(this, arguments); R.blinds = ''; R.blindsN = ''; R.blindsTypes = []; R.blindsDeerN = ''; R.blindsDuckN = '';
    R.feeders = ''; R.feedersN = ''; R.feedersTypes = []; R.feedersCornN = ''; R.feedersProteinN = ''; R.feedPlan = ''; R.water = ''; R.waterN = ''; R.waterNote = ''; R.roads = []; R.roadNote = ''; R.truck = ''; R.stands = ''; return R;
  };
  const ROADS = ['Paved road to the gate', 'Gravel or caliche roads', 'Dirt roads, 2WD fine', '4x4 needed in places', 'ATV or UTV trails', 'Gated and locked entrance', 'Cell service on the property'];

  const TRUCK = [['all', 'Yes, almost everywhere'], ['some', 'Some areas'], ['camp', 'Only to camp or the gate'], ['none', 'No truck access']];
  const TRUCK_T = { all: 'truck access almost everywhere', some: 'truck access to some areas', camp: 'truck access to camp or the gate only', none: 'no truck access' };
  const STANDS = [['walk', 'Walk in'], ['helpful', 'ATV, UTV or buggy helps'], ['needed', 'ATV, UTV or buggy needed']];
  const STANDS_T = { walk: 'hunters walk in to the stands', helpful: 'an ATV, UTV or buggy helps to reach the stands', needed: 'an ATV, UTV or buggy is needed to reach the stands' };
  const numAttr = ' min="0" max="999" inputmode="numeric"';
  function typedBlock(R, k) {
    const T = TYPED[k], ok = allowed(R, k), sel = (R[k + 'Types'] || []).filter(function (x) { return ok.some(function (t) { return t[0] === x; }); });
    return '<div class="field"><div class="f">' + T.ask + ' (optional, pick one or both)</div><div class="rg-checks">' + ok.map(function (t) {
      return '<label class="check"><input type="checkbox" data-chg="rg-chk" data-k="' + k + 'Types" data-v="' + t[0] + '"' + (sel.indexOf(t[0]) >= 0 ? ' checked' : '') + '> ' + t[1] + ' ' + T.noun[1] + '</label>'; }).join('') + '</div></div>' +
      (sel.length ? '<div class="grid2">' + ok.filter(function (t) { return sel.indexOf(t[0]) >= 0; }).map(function (t) { return rgIn('rg-' + nKey(k, t), 'How many ' + t[3] + '? (optional)', nKey(k, t), R[nKey(k, t)], 'number', 'For example ' + (t[0] === 'duck' || t[0] === 'protein' ? 2 : 4), numAttr); }).join('') + '</div>'
        : rgIn('rg-' + k + 'N', 'How many ' + T.noun[1] + '? (optional)', k + 'N', R[k + 'N'], 'number', 'For example 6', numAttr));
  }
  const _chk = A.CHG['rg-chk'];
  A.CHG['rg-chk'] = function (t) { _chk.apply(this, arguments); if (['blindsTypes', 'feedersTypes', 'species', 'exotics'].indexOf(t.dataset.k) >= 0) A.render(false); };
  function card(R) {
    const rows = ITEMS.filter(function (it) { return showItem(R, it.k); }).map(function (it) {
      const yes = R[it.k] === 'yes';
      return '<div class="infra-row">' + rgPick(it.label + ' already in place?', it.k, [['yes', 'Yes'], ['no', 'No']], R[it.k]) +
        (yes && TYPED[it.k] ? typedBlock(R, it.k) : '') + (yes && !TYPED[it.k] ? rgIn('rg-' + it.k + 'N', 'How many? (optional)', it.k + 'N', R[it.k + 'N'], 'number', it.ph, numAttr) : '') +
        (yes && it.k === 'feeders' && isDeer(R) ? '<div class="field"><label class="f" for="rg-feedPlan">Quick description of your deer feed plan (optional)</label><textarea id="rg-feedPlan" rows="2" data-inp="rg-in" data-k="feedPlan" maxlength="400" placeholder="Corn year-round, protein feed from February through September, feeders filled by the ranch. Share as much or as little as you like.">' + esc(R.feedPlan) + '</textarea></div>' : '') +
        (yes && it.k === 'water' ? '<div class="field"><label class="f" for="rg-waterNote">Size and details (optional)</label><textarea id="rg-waterNote" rows="2" data-inp="rg-in" data-k="waterNote" maxlength="400" placeholder="Two stock tanks, about 1 acre each, plus a spring-fed pond that holds water through summer. Share as much or as little as you like.">' + esc(R.waterNote) + '</textarea></div>' : '') + '</div>';
    }).join('');
    const roads = '<div class="card mt16"><h3>Getting around</h3><p class="small muted">Optional. Tell hunters how they get to the stands and what to drive.</p>' + rgPick('Can hunters drive a truck on the property? (optional)', 'truck', TRUCK, R.truck) + (R.truck && R.truck !== 'all' ? rgPick('Beyond the truck roads, how do hunters reach the stands?', 'stands', STANDS, R.stands) : '') + '<div class="f mt8">Roads and trails</div>' + rgChecks('roads', ROADS, R.roads) + '<div class="field mt8"><label class="f" for="rg-roadNote">Roads and access details (optional)</label><textarea id="rg-roadNote" rows="2" data-inp="rg-in" data-k="roadNote" maxlength="400" placeholder="About 6 miles of caliche road. Main gate code is shared with the lease. The back pasture floods in heavy rain, so 4x4 helps. Share as much as you like.">' + esc(R.roadNote) + '</textarea></div></div>';
    return '<div class="card mt16"><h3>What is already in place</h3><p class="small muted">Optional. Hunters want to know what is ready to hunt. Share as much as you like.</p>' + rows + '</div>' + roads;
  }
  const _s1 = regStep1;
  regStep1 = function (R) {
    const h = _s1.apply(this, arguments), at = '<div class="card mt16"><div class="row between"><h3>Photos</h3>';
    return h.indexOf(at) >= 0 ? h.replace(at, card(R) + at) : h + card(R);
  };

  /* counts for a typed item: [{t, n, on}] plus the total */
  function typedCounts(R, k) {
    const T = TYPED[k], ok = allowed(R, k), sel = (R[k + 'Types'] || []).filter(function (x) { return ok.some(function (t) { return t[0] === x; }); });
    const rows = T.types.filter(function (t) { return sel.indexOf(t[0]) >= 0; }).map(function (t) { return { t: t, n: num(R[nKey(k, t)]) }; });
    return { rows: rows, total: rows.length ? rows.reduce(function (a, r) { return a + r.n; }, 0) : num(R[k + 'N']) };
  }
  function typedText(R, k) {
    const c = typedCounts(R, k), T = TYPED[k];
    if (!c.rows.length) return c.total ? plural(c.total, T.noun[0], T.noun[1]) : T.any;
    return c.rows.map(function (r) { return r.n ? plural(r.n, r.t[2], r.t[3]) : cap(r.t[3]); }).join(' and ');
  }
  function sum(R) {
    const out = [];
    ITEMS.filter(function (it) { return showItem(R, it.k); }).forEach(function (it) {
      if (R[it.k] === 'yes') { const n = num(R[it.k + 'N']); out.push(TYPED[it.k] ? typedText(R, it.k) : (n ? n + ' ' + it.noun[n === 1 ? 0 : 1] : 'Water on the property')); }
      else if (R[it.k] === 'no') out.push('No ' + it.label.split(':')[0].toLowerCase());
    });
    return out.join(', ');
  }
  const accessBits = function (R) { const o = []; if (R.truck) o.push(TRUCK_T[R.truck]); if (R.truck && R.truck !== 'all' && R.stands) o.push(STANDS_T[R.stands]); return o; };
  const _s3 = regStep3;
  regStep3 = function (R) {
    const h = _s3.apply(this, arguments), t = sum(R), at = '<div class="rv-row"><span class="rv-k">Lease program', rd = (R.roads || []).length || String(R.roadNote || '').trim() || R.truck;
    if ((!t && !rd) || h.indexOf(at) < 0) return h;
    return h.replace(at, (rd ? '<div class="rv-row"><span class="rv-k">Getting around</span><span class="rv-v">' + esc(cap(accessBits(R).concat(R.roads || []).join(', '))) + (R.roadNote ? ' · ' + esc(R.roadNote) : '') + '</span><button type="button" class="btn btn-ghost btn-sm" data-act="rg-edit" data-id="1">Edit</button></div>' : '') + (t ? '<div class="rv-row"><span class="rv-k">In place</span><span class="rv-v">' + esc(t) + (R.water === 'yes' && R.waterNote ? ' · ' + esc(R.waterNote) : '') + (R.feeders === 'yes' && isDeer(R) && R.feedPlan ? ' · Deer feed plan: ' + esc(R.feedPlan) : '') + '</span><button type="button" class="btn btn-ghost btn-sm" data-act="rg-edit" data-id="1">Edit</button></div>' : '') + at);
  };

  const _fin = A.ACT['rg-finish'];
  A.ACT['rg-finish'] = function () {
    const R = A.S.reg; if (!R) return _fin.apply(this, arguments);
    const addAmen = function (am) { if (!R.amen.some(function (a) { return String(a).toLowerCase() === am.toLowerCase(); })) R.amen.push(am); };
    const snap = { truck: R.truck || '', stands: R.truck && R.truck !== 'all' ? R.stands || '' : '', roads: (R.roads || []).slice(), roadNote: String(R.roadNote || '').replace(/[<>"&]/g, '').trim(), feedPlan: R.feeders === 'yes' && isDeer(R) && showItem(R, 'feeders') ? String(R.feedPlan || '').replace(/[<>"&]/g, '').trim() : '', waterNote: R.water === 'yes' ? String(R.waterNote || '').replace(/[<>"&]/g, '').trim() : '' };
    ITEMS.forEach(function (it) {
      const k = it.k; if (!showItem(R, k)) { snap[k] = null; return; }
      if (R[k] === 'no') { snap[k] = 0; return; }
      if (R[k] !== 'yes') { snap[k] = null; return; }
      if (TYPED[k]) {
        const c = typedCounts(R, k); snap[k] = c.total;
        snap[k + 'Types'] = c.rows.map(function (r) { return { id: r.t[0], n: r.n || 0, one: r.t[2], many: r.t[3] }; });
        if (c.rows.length) c.rows.forEach(function (r) { addAmen(r.t[4]); }); else addAmen(TYPED[k].any);
        return;
      }
      R[k + 'N'] = num(R[k + 'N']) || ''; snap[k] = num(R[k + 'N']); addAmen(it.amen);
    });
    const hadAnswer = R.blinds || R.feeders || R.water || snap.feedPlan || snap.truck || snap.roads.length || snap.roadNote;
    const out = _fin.apply(this, arguments);
    if (hadAnswer && !A.S.reg && A.S.ranch) A.S.ranch.infra = snap;
    return out;
  };

  const _gt = genText;
  genText = function (d, r) {
    const o = _gt.apply(this, arguments), f = r && r.infra;
    if (!o || !o.body || !f || /On the property:|Getting around:/.test(o.body)) return o;
    const bits = [];
    ['blinds', 'feeders'].forEach(function (k) {
      const ty = f[k + 'Types'] || [];
      if (ty.length) ty.forEach(function (t) { bits.push(t.n ? plural(t.n, t.one, t.many) : t.many); });
      else if (f[k]) bits.push(plural(f[k], TYPED[k].noun[0], TYPED[k].noun[1]));
    });
    if (f.water) bits.push(f.water + (f.water === 1 ? ' water source' : ' water sources'));
    const rd = [].concat(f.truck ? [TRUCK_T[f.truck]] : [], f.truck && f.truck !== 'all' && f.stands ? [STANDS_T[f.stands]] : [], (f.roads || []).map(function (x) { return x.charAt(0).toLowerCase() + x.slice(1); }));
    if (!bits.length && !rd.length && !f.roadNote && !f.feedPlan) return o;
    const sent = (bits.length ? 'On the property: ' + listJoin(bits) + (f.waterNote ? '. Water: ' + f.waterNote.replace(/[.\s]+$/, '') : '') + '.' : '') + (f.feedPlan ? (bits.length ? ' ' : '') + 'Deer feed plan: ' + f.feedPlan.replace(/[.\s]+$/, '') + '.' : '') + (rd.length || f.roadNote ? (bits.length || f.feedPlan ? ' ' : '') + 'Getting around: ' + (rd.length ? listJoin(rd) : '') + (f.roadNote ? (rd.length ? '. ' : '') + f.roadNote.replace(/[.\s]+$/, '') : '') + '.' : '');
    const parts = o.body.split('\n\n'); parts.splice(Math.min(2, parts.length), 0, sent); o.body = parts.join('\n\n'); return o;
  };
})();
