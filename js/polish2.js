/* Final polish: a real page title for every screen (shows in the browser tab and history). */
(function () {
  const render = A.render;
  A.render = function () {
    const r = render.apply(this, arguments);
    try {
      const h = document.querySelector('main h1, .main h1, h1');
      const base = 'MyHuntingLand';
      document.title = h && h.textContent.trim() ? h.textContent.trim() + ' | ' + base : base;
    } catch (e) { /* title is cosmetic */ }
    return r;
  };
})();
