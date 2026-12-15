/* Map page helpers: keep the list's scroll place when the map redraws, and light up a pin when you point at its card. */
(function () {
  const _r = A.render;
  A.render = function (top) {
    const l = document.getElementById('mpList'), y = l ? l.scrollTop : 0;
    _r(top);
    const n = document.getElementById('mpList'); if (n && y && !top) n.scrollTop = y;
  };
  const hot = function (id, on) { document.querySelectorAll('.lpin').forEach(function (g) { g.classList.toggle('hot', on && g.dataset.id === String(id)); if (on && g.dataset.id === String(id)) g.parentNode.appendChild(g); }); };
  document.addEventListener('mouseover', function (e) { const c = e.target.closest && e.target.closest('.mp-cards .lcard'); if (c) hot(c.id.replace('card-', ''), true); });
  document.addEventListener('mouseout', function (e) { const c = e.target.closest && e.target.closest('.mp-cards .lcard'); if (c) hot('', false); });
})();
