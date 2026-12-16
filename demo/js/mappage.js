/* Map page helpers: keep the list's scroll place when the map redraws, and light up a pin when you point at its card. */
(function () {
  const _r = A.render;
  A.render = function (top) {
    const l = document.getElementById('mpList'), y = l ? l.scrollTop : 0;
    _r(top);
    const n = document.getElementById('mpList'); if (n && y && !top) n.scrollTop = y;
  };
  /* a card you point at lights up its pin, or the numbered circle its pin is gathered into; a circle you point at lights up its cards */
  const hot = function (id, on) { if (A.markPin) A.markPin(on ? id : ''); };
  const cards = function (ids) { document.querySelectorAll('.mp-cards .lcard.hot').forEach(function (c) { c.classList.remove('hot'); }); (ids || []).forEach(function (id) { const c = document.getElementById('card-' + id); if (c) c.classList.add('hot'); }); };
  document.addEventListener('mouseover', function (e) {
    const c = e.target.closest && e.target.closest('.mp-cards .lcard'); if (c) hot(c.id.replace('card-', ''), true);
    const g = e.target.closest && e.target.closest('.lclus, .lpin'); cards(g ? (g.dataset.ids || g.dataset.id).split(',') : null);
  });
  document.addEventListener('mouseout', function (e) { const c = e.target.closest && e.target.closest('.mp-cards .lcard'); if (c) hot('', false); });
})();
