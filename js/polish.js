/* Small finishing touches: header shadow once the page scrolls. */
(function () {
  'use strict';
  let on = false;
  const set = function () {
    const y = window.pageYOffset || document.documentElement.scrollTop; const s = y > 4;
    if (s === on) return; on = s; document.body.classList.toggle('scrolled', s);
  };
  window.addEventListener('scroll', set, { passive: true }); set();
})();
