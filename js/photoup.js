/* Photos: one clear place to upload, with an optional label or comment on each photo.
   Prototype: "Upload photos" adds sample images. The live product opens the phone or computer file picker. */
(function () {
  const _nr = newReg;
  newReg = function () { const R = _nr.apply(this, arguments); R.photoCaps = {}; return R; };
  const caps = function (R) { if (!R.photoCaps) R.photoCaps = {}; return R.photoCaps; };
  const thumb = function (i) { return scene(i + 3, GEN_KINDS[i], { label: '' }); };

  function card(R) {
    const chosen = R.photos.map(function (i, n) {
      return '<div class="pu-row"><div class="pu-th" aria-hidden="true">' + thumb(i) + '<span class="pos">' + (n + 1) + '</span></div>' +
        '<div class="pu-body"><label class="f" for="ph-cap-' + i + '">Photo ' + (n + 1) + ': label or comment (optional)</label>' +
        '<input id="ph-cap-' + i + '" type="text" maxlength="120" autocomplete="off" data-inp="ph-cap" data-id="' + i + '" value="' + esc(caps(R)[i] || '') + '" placeholder="For example North pasture blind, or Water tank by the main gate"></div>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-act="ph-del" data-id="' + i + '" aria-label="Remove photo ' + (n + 1) + '">Remove</button></div>';
    }).join('');
    const rest = [0, 1, 2, 3, 4, 5].filter(function (i) { return R.photos.indexOf(i) < 0; });
    const room = 6 - R.photos.length;
    return '<div class="card mt16 pu-card" id="photos"><div class="row between"><h3>Upload your photos</h3><span class="small muted">' + R.photos.length + ' of 6 added</span></div>' +
      '<p class="small muted">This is where you add photos of the property: stands, water, housing, roads and game. Our AI looks at each one for amenities and features worth highlighting. Labels and comments are optional.</p>' +
      '<div class="pu-drop"><button type="button" class="btn btn-primary" data-act="ph-upload"' + (room ? '' : ' disabled') + '>' + ic('plus', 16) + ' Upload photos</button><span class="small muted">' + (room ? 'Up to ' + room + ' more. From your phone or computer.' : 'You have added the most we show on a listing. Remove one to swap it.') + '</span></div>' +
      '<p class="xs muted mt8">Prototype: Upload photos adds sample images so you can see the flow.</p>' +
      (chosen ? '<div class="pu-list mt8">' + chosen + '</div>' : '<p class="small muted mt16">No photos yet. Listings with photos get more requests.</p>') +
      (rest.length && room ? '<h4 class="mt16">Sample photos to try</h4><div class="thumbs mt8">' + rest.map(function (i) { return '<button type="button" data-act="rg-photo" data-id="' + i + '" aria-label="Add sample photo ' + (i + 1) + '">' + thumb(i) + '</button>'; }).join('') + '</div>' : '') + '</div>';
  }
  const _s1 = regStep1;
  regStep1 = function (R) {
    const h = _s1.apply(this, arguments), at = '<div class="card mt16"><div class="row between"><h3>Photos</h3>', i = h.indexOf(at);
    return i >= 0 ? h.slice(0, i) + card(R) : h;
  };

  A.ACT['ph-upload'] = function () {
    const R = reg(); [0, 1, 2, 3, 4, 5].filter(function (i) { return R.photos.indexOf(i) < 0; }).slice(0, Math.min(3, 6 - R.photos.length)).forEach(function (i) { R.photos.push(i); });
    A.render(false);
  };
  A.ACT['ph-del'] = function (t) { const R = reg(), i = +t.dataset.id, p = R.photos.indexOf(i); if (p >= 0) R.photos.splice(p, 1); delete caps(R)[i]; A.render(false); };
  A.CHG['ph-cap'] = function (t) { caps(reg())[+t.dataset.id] = t.value; };

  /* review step shows how many photos and which have comments */
  const _s3 = regStep3;
  regStep3 = function (R) {
    const h = _s3.apply(this, arguments), n = R.photos.filter(function (i) { return String(caps(R)[i] || '').trim(); }).length;
    return n ? h.replace(' · ' + R.photos.length + ' photos', ' · ' + R.photos.length + ' photos (' + n + ' with labels)') : h;
  };

  /* keep the captions with the property record */
  const _fin = A.ACT['rg-finish'];
  A.ACT['rg-finish'] = function () {
    const R = A.S.reg; if (!R) return _fin.apply(this, arguments);
    const list = R.photos.map(function (i, n) { return { n: n + 1, i: i, cap: String(caps(R)[i] || '').replace(/[<>"&]/g, '').trim() }; }).filter(function (x) { return x.cap; });
    const out = _fin.apply(this, arguments);
    if (!A.S.reg && A.S.ranch && list.length) A.S.ranch.photoCaps = list;
    return out;
  };
})();
