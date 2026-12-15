/* Photo viewer: click any photo on a lease page to open a large viewer and move through every photo.
   Arrows, the thumbnail strip, the keyboard (left/right) and swiping on a phone all work. */
const LB_KINDS = [['', 'Main view'], ['oak', 'Oak motte at first light'], ['tank', 'Stock tank'], ['feeder', 'Feeder site'], ['windmill', 'Windmill pasture'], ['blind', 'Blind overlooking a food plot']];
const LB_CAM = { id: 'ph1', when: 'Nov 24 · 5:41 AM', temp: '46°F', subject: 'buck' };

/* One entry per photo: { html, cap, cam }. Uploaded photos come first, then illustrations stand in for the rest. */
function lbPhotos(l) {
  const out = [], up = (l.gallery || []).filter(function (g) { return g && g.url; });
  if (typeof termOf === 'function' && termOf(l) === 'day' && typeof DG_SHOTS !== 'undefined') {
    DG_SHOTS.forEach(function (x, k) { out.push({ cap: x[1], html: scene(l.pal + l.id + k, x[0] || l.scene, { label: x[1] + ' at ' + l.name }) }); });
    return out;
  }
  const n = Math.max(up.length, LB_KINDS.length);
  for (let i = 0; i < n; i++) {
    if (up[i]) { out.push({ cap: up[i].cap || up[i].name || 'Photo ' + (i + 1), html: '<img src="' + up[i].url + '" alt="Photo of ' + esc(l.name) + '">' }); continue; }
    const k = LB_KINDS[i] || LB_KINDS[0], seed = i === 0 ? l.pal + l.id : i === 1 ? l.pal + l.id + 2 : l.pal + l.id + i;
    out.push({ cap: k[1], html: scene(seed, i === 0 ? l.scene : k[0], { label: k[1] + ' at ' + l.name }) });
  }
  out.push({ cap: 'Trail camera, ' + LB_CAM.when, cam: true, html: '<div class="cam-night lb-cam">' + camShot(LB_CAM) + '</div>' });
  return out;
}
function lbFind(id) { return allListings().filter(function (x) { return String(x.id) === String(id); })[0]; }

/* The three-photo header on a lease page; every tile opens the viewer. */
function lbGallery(l) {
  const ph = lbPhotos(l), last = ph.length - 1;
  const hit = function (i) { return '<button type="button" class="gal-hit" data-act="ph-open" data-id="' + l.id + '" data-i="' + i + '" aria-label="Open photo ' + (i + 1) + ' of ' + ph.length + ' in a larger view"></button>'; };
  return '<div class="gallery"><div>' + ph[0].html + hit(0) + '</div><div>' + ph[1].html + hit(1) + '</div><div class="cam-night">' + camShot(LB_CAM) + hit(last) + '</div>' +
    '<button type="button" class="gal-all" data-act="ph-open" data-id="' + l.id + '" data-i="0">' + ic('search', 16) + ' See all ' + ph.length + ' photos</button></div>';
}

A.ACT['ph-open'] = function (t) { A.openModal('photos', { id: t.dataset.id, i: parseInt(t.dataset.i, 10) || 0 }); };
A.ACT['ph-go'] = function (t) {
  const m = A.S.modal; if (!m || m.type !== 'photos') return;
  const l = lbFind(m.data.id); if (!l) return; const n = lbPhotos(l).length;
  m.data.i = ((parseInt(t.dataset.i, 10) % n) + n) % n; m.data.key = t.dataset.k || '';
  A.render(false);
  const f = document.querySelector('.lb [data-k="' + m.data.key + '"]'); if (f) f.focus({ preventScroll: true });
};
document.addEventListener('keydown', function (e) {
  const m = A.S && A.S.modal; if (!m || m.type !== 'photos') return;
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const l = lbFind(m.data.id); if (!l) return; const n = lbPhotos(l).length;
  m.data.i = (m.data.i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n; m.data.key = e.key === 'ArrowRight' ? 'next' : 'prev'; e.preventDefault(); A.render(false);
  const f = document.querySelector('.lb [data-k="' + m.data.key + '"]'); if (f) f.focus({ preventScroll: true });
});
(function () {
  let sx = null;
  document.addEventListener('touchstart', function (e) { sx = e.target.closest && e.target.closest('.lb-main') ? e.touches[0].clientX : null; }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) < 40) return; const b = document.querySelector('.lb [data-k="' + (dx < 0 ? 'next' : 'prev') + '"]'); if (b) b.click();
  }, { passive: true });
})();

A.modals.photos = function (d) {
  const l = lbFind(d.id); if (!l) return { html: '<h3 id="mtitle">Photos</h3><p>These photos are not available.</p>', wide: true };
  const ph = lbPhotos(l), n = ph.length, i = Math.max(0, Math.min(n - 1, d.i || 0)), cur = ph[i];
  const thumbs = ph.map(function (p, k) {
    return '<button type="button" class="lb-th' + (k === i ? ' on' : '') + '" data-act="ph-go" data-i="' + k + '" data-k="t' + k + '" aria-label="Show photo ' + (k + 1) + ': ' + esc(p.cap) + '" aria-pressed="' + (k === i) + '">' + p.html + '</button>';
  }).join('');
  return { wide: true, html: '<div class="lb"><h3 id="mtitle">' + esc(l.name) + '</h3><div class="lb-sub">Photo ' + (i + 1) + ' of ' + n + ' · ' + esc(cur.cap) + '</div>' +
    '<div class="lb-main" aria-live="polite">' + cur.html +
    '<button type="button" class="lb-arrow l" data-act="ph-go" data-i="' + (i - 1) + '" data-k="prev" aria-label="Previous photo">' + ic('back', 22) + '</button>' +
    '<button type="button" class="lb-arrow r" data-act="ph-go" data-i="' + (i + 1) + '" data-k="next" aria-label="Next photo"><span style="display:inline-block;transform:scaleX(-1)">' + ic('back', 22) + '</span></button></div>' +
    '<div class="lb-thumbs" role="group" aria-label="All photos">' + thumbs + '</div>' +
    '<div class="lb-note">Illustrations stand in for photos in this prototype. Managers upload their own photos.</div></div>' };
};
