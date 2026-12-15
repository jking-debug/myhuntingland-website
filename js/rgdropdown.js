/* Region preview: pointing at (or tabbing to) a region in the Region list, or at a region chip under the map, lights that region up on the map.
   The Region list itself is built in market.js (regionDropHtml) as checkboxes. */
(function () {
  function mapSvg() { return document.querySelector('svg:has(path.cty)'); }
  function clearLight() {
    document.querySelectorAll('.cty.ddhov').forEach(function (n) { n.classList.remove('ddhov'); });
    document.querySelectorAll('.ddmode').forEach(function (n) { n.classList.remove('ddmode'); });
  }
  function lightUp(id) {
    clearLight(); if (!id) return;
    const svg = mapSvg(); if (!svg) return;
    const hit = svg.querySelectorAll('path.cty[data-rg="' + id + '"]'); if (!hit.length) return;
    svg.classList.add('ddmode'); hit.forEach(function (n) { n.classList.add('ddhov'); });
  }
  const idOf = function (el) { const r = el && el.closest && el.closest('.rgrow, .reg-chip'); return r ? (r.dataset.rg || r.dataset.id) : ''; };
  document.addEventListener('mouseover', function (e) { const id = idOf(e.target); if (id && id !== 'All') lightUp(id); else if (!id) { if (document.querySelector('.cty.ddhov')) clearLight(); } });
  document.addEventListener('focusin', function (e) { const id = idOf(e.target); if (id && id !== 'All') lightUp(id); });
  document.addEventListener('focusout', function (e) { if (idOf(e.target)) clearLight(); });
  /* the page re-renders after each tick; keep the region you are pointing at lit */
  const _render = A.render;
  A.render = function () {
    const r = _render.apply(this, arguments);
    const h = document.querySelector('.rgrow:hover, .reg-chip:hover'); if (h) lightUp(idOf(h)); else clearLight();
    return r;
  };
})();
