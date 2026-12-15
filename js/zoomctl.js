/* Page zoom control. Some viewers (embedded panes, some phones) block the browser's own zoom, so the app offers its own:
   a small − / % / + control bottom-left, plus Ctrl/Cmd and + / − / 0 on the keyboard. */
(function () {
  'use strict';
  const STEPS = [80, 90, 100, 110, 125, 150, 175, 200, 250, 300];
  let z = 100;
  const root = document.documentElement;
  const apply = function (n) {
    z = Math.max(STEPS[0], Math.min(STEPS[STEPS.length - 1], n));
    root.style.zoom = z === 100 ? '' : (z / 100);
    document.querySelectorAll('.pb-zoom .zc-v').forEach(function (v) { v.textContent = z + '%'; v.classList.toggle('on', z !== 100); });
  };
  const bump = function (dir) {
    let i = STEPS.indexOf(z); if (i < 0) i = STEPS.findIndex(function (s) { return s >= z; });
    apply(STEPS[Math.max(0, Math.min(STEPS.length - 1, i + dir))]);
  };
  /* the control lives in the prototype bar (so it never covers page content); the keyboard shortcuts work everywhere */
  const html = function () {
    return '<span class="pb-zoom" role="group" aria-label="Zoom"><button type="button" data-z="-1" aria-label="Zoom out" title="Zoom out (Ctrl or Cmd and minus)">−</button>' +
      '<button type="button" class="zc-v" data-z="0" aria-label="Reset zoom" title="Reset to 100%">' + z + '%</button>' +
      '<button type="button" data-z="1" aria-label="Zoom in" title="Zoom in (Ctrl or Cmd and plus)">+</button></span>';
  };
  document.addEventListener('click', function (e) {
    const t = e.target.closest && e.target.closest('.pb-zoom button'); if (!t) return;
    e.stopPropagation(); const k = t.dataset.z; if (k === '0') apply(100); else bump(+k);
  }, true);
  document.addEventListener('keydown', function (e) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const k = e.key; let dir = 0;
    if (k === '+' || k === '=') dir = 1; else if (k === '-' || k === '_') dir = -1; else if (k === '0') { e.preventDefault(); apply(100); return; } else return;
    e.preventDefault(); bump(dir);
  }, true);
  window.MHLZoom = { set: apply, get: function () { return z; }, html: html };
})();
