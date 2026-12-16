/* Housing on the property. The "Lodge" checkbox on registration now reads "Housing".
   Ticking it asks for the details: how many houses, bedrooms, bathrooms and how many people it sleeps. */
(function () {
  const num = function (v) { const n = parseFloat(String(v == null ? '' : v).replace(/[^0-9.]/g, '')); return n > 0 ? Math.min(n, 999) : 0; };
  const on = function (R) { return R.amen.indexOf('Lodge') >= 0; };
  const FIELDS = [['houses', 'How many houses or buildings?', 'For example 1', '1'], ['beds', 'Bedrooms in total', 'For example 4', '1'], ['baths', 'Bathrooms in total', 'For example 2', '0.5'], ['sleeps', 'How many people can it sleep?', 'For example 8', '1']];

  const _nr = newReg;
  newReg = function () { const R = _nr.apply(this, arguments); R.houses = ''; R.beds = ''; R.baths = ''; R.sleeps = ''; return R; };

  function card(R) {
    return '<div class="card mt16"><h3>Housing details</h3><p class="small muted">Hunters choose leases partly on where they will stay. Count everything hunters can use.</p><div class="grid2">' +
      FIELDS.map(function (f) { return rgIn('rg-h-' + f[0], f[1], f[0], R[f[0]], 'number', f[2], ' min="0" max="999" step="' + f[3] + '" inputmode="decimal"'); }).join('') + '</div></div>';
  }
  const _chkH = A.CHG['rg-chk'];
  A.CHG['rg-chk'] = function (t) { _chkH.apply(this, arguments); if (t.dataset.k === 'amen' && t.dataset.v === 'Lodge') A.render(false); };
  const _s1 = regStep1;
  regStep1 = function (R) {
    let h = _s1.apply(this, arguments);
    h = h.replace(/<div class="grid2 mt16"><div class="field"><label class="f" for="rg-home">[\s\S]*?<\/select><\/div>(?:<div class="field">[\s\S]*?<\/div>|<div><\/div>)<\/div><\/div>/, '</div>');
    const at = '<div class="card mt16"><div class="row between"><h3>Photos</h3>';
    return on(R) && h.indexOf(at) >= 0 ? h.replace(at, card(R) + at) : h;
  };

  const _vs = validStep;
  validStep = function (n) {
    const e = _vs.apply(this, arguments); if (e) return e;
    const R = A.S.reg;
    if (n === 1 && R && on(R)) {
      if (!(num(R.houses) > 0)) return 'Housing: add how many houses or buildings.';
      if (!(num(R.beds) > 0)) return 'Housing: add the total number of bedrooms.';
      if (!(num(R.baths) > 0)) return 'Housing: add the total number of bathrooms.';
      if (!(num(R.sleeps) > 0)) return 'Housing: add how many people it can sleep.';
    }
    return e;
  };

  const txt = function (R) { const h = num(R.houses), b = num(R.beds), t = num(R.baths), s = num(R.sleeps); return h + (h === 1 ? ' house' : ' houses') + ', ' + b + (b === 1 ? ' bedroom' : ' bedrooms') + ', ' + t + (t === 1 ? ' bath' : ' baths') + ', sleeps ' + s; };
  const _s3 = regStep3;
  regStep3 = function (R) {
    let h = _s3.apply(this, arguments);
    h = h.replace(/(<span class="rv-k">Amenities<\/span><span class="rv-v">[^<]*)/, function (m) { return m.replace(/\bLodge\b/, 'Housing'); });
    const at = '<div class="rv-row"><span class="rv-k">Lease program';
    if (!on(R) || h.indexOf(at) < 0) return h;
    return h.replace(at, '<div class="rv-row"><span class="rv-k">Housing</span><span class="rv-v">' + esc(txt(R)) + '</span><button type="button" class="btn btn-ghost btn-sm" data-act="rg-edit" data-id="1">Edit</button></div>' + at);
  };

  const _fin = A.ACT['rg-finish'];
  A.ACT['rg-finish'] = function () {
    const R = A.S.reg; if (!R) return _fin.apply(this, arguments);
    const has = on(R), snap = has ? { houses: num(R.houses), beds: num(R.beds), baths: num(R.baths), sleeps: Math.round(num(R.sleeps)), text: txt(R) } : null;
    if (has) { R.homeKind = 'Housing'; R.sleeps = snap.sleeps; } else R.homeKind = 'None';
    const out = _fin.apply(this, arguments);
    const r = A.S.ranch;
    if (has && !A.S.reg && r) {
      r.home = { kind: 'Housing', sleeps: snap.sleeps, baths: snap.baths, houses: snap.houses, beds: snap.beds, note: snap.text + '.' };
      r.amen = (r.amen || []).filter(function (x) { return !/^Housing \(sleeps/.test(x); }).concat(['Housing for ' + snap.sleeps + ' (' + snap.houses + (snap.houses === 1 ? ' house, ' : ' houses, ') + snap.beds + (snap.beds === 1 ? ' bedroom, ' : ' bedrooms, ') + snap.baths + (snap.baths === 1 ? ' bath)' : ' baths)')]);
    }
    return out;
  };
})();
