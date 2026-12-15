/* The line that says what MyHuntingLand is. Use it exactly, everywhere people meet the brand. */
const MHL_LINE = 'An online marketplace for hunting leases and day hunts, with integrated hunter and lease management tools.';
(function () {
  /* home page: the line right under the headline, and a three-part strip that spells it out */
  const strip = '<section class="mhl-strip" aria-label="What MyHuntingLand is"><div class="wrap"><div class="mhl-strip-grid">' +
    '<div><span class="ico-sq">' + ic('pin', 20) + '</span><h3>A marketplace for hunting leases and day hunts</h3><p>Find a lease or book a day hunt on Texas land, and apply online.</p></div>' +
    '<div><span class="ico-sq">' + ic('users', 20) + '</span><h3>Hunter management tools</h3><p>Rosters, guests, waivers, messages and dues for the hunters on a property.</p></div>' +
    '<div><span class="ico-sq">' + ic('file', 20) + '</span><h3>Lease management tools</h3><p>Agreements, e-signatures, payments and renewals, all in one place.</p></div>' +
    '</div></div></section>';
  const _vs = viewSearch;
  viewSearch = function () {
    let h = _vs.apply(this, arguments);
    h = h.replace('</h1><p class="lead">', '</h1><p class="mhl-line">' + MHL_LINE + '</p><p class="lead">');
    const i = h.indexOf('</section>');
    return i >= 0 ? h.slice(0, i + 10) + strip + h.slice(i + 10) : h;
  };
  /* footer on every page */
  const _f = A.footer;
  A.footer = function () { return _f.apply(this, arguments).replace('<footer class="foot-note">', '<footer class="foot-note"><p class="foot-line"><strong>MyHuntingLand.</strong> ' + MHL_LINE + '</p>'); };
})();
