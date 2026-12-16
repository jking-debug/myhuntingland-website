/* Sizes the photo band behind each marketplace title to end where the search box begins. Visual only. */
(function () {
  function size() {
    document.querySelectorAll('.hero, .dh-hero').forEach(function (h) {
      var w = h.querySelector('.wrap') || h, top = h.getBoundingClientRect().top, end = 0, last = 0;
      for (var i = 0; i < w.children.length; i++) {
        var c = w.children[i];
        if (c.classList.contains('sr')) continue;
        if (/^(H1|P)$/.test(c.tagName) || c.classList.contains('kicker')) { last = c.getBoundingClientRect().bottom - top; continue; }
        var box = c.firstElementChild && c.firstElementChild.getBoundingClientRect().height ? Math.min(c.getBoundingClientRect().top, c.firstElementChild.getBoundingClientRect().top) : c.getBoundingClientRect().top;
        end = last ? (last + (box - top)) / 2 : box - top - 12; break;
      }
      if (!end) end = h.getBoundingClientRect().height;
      end = Math.round(end);
      if (h.style.getPropertyValue('--band') !== end + 'px') h.style.setProperty('--band', end + 'px');
    });
  }
  var q = false;
  function later() { if (q) return; q = true; requestAnimationFrame(function () { q = false; size(); }); }
  new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('resize', later);
  document.addEventListener('DOMContentLoaded', later);
  window.addEventListener('load', later);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
  if (window.ResizeObserver) new ResizeObserver(later).observe(document.documentElement);
  later();
})();
