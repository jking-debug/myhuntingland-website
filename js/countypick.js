/* County picker for property registration: a button that opens a searchable, multi-column list
   (instead of a 254-row dropdown). Type to filter, arrows to move, Enter to choose, Esc to close. */
function countyPick(val) {
  const names = Object.keys(TX_PATHS).sort(), letters = names.map(function (n) { return n[0]; }).filter(function (c, i, a) { return a.indexOf(c) === i; });
  return '<div class="field cpick" data-cpick><label class="f" for="rg-county">County</label>' +
    '<button type="button" id="rg-county" class="cpick-btn' + (val ? '' : ' empty') + '" aria-haspopup="listbox" aria-expanded="false" data-cp="toggle"><span>' + esc(val || 'Choose a county') + '</span>' + "<span class=\"cpick-chev\">" + ic("chev", 16) + "</span>" + '</button>' +
    '<div class="cpick-pop" hidden role="dialog" aria-label="Choose a county"><div class="cpick-top"><input type="search" class="cpick-q" placeholder="Type to search ' + names.length + ' counties" aria-label="Search counties" autocomplete="off" data-cp="q"><span class="cpick-n small muted"></span></div>' +
    '<div class="cpick-az" aria-label="Jump to a letter">' + letters.map(function (L) { return '<button type="button" data-cp="az" data-v="' + L + '">' + L + '</button>'; }).join('') + '</div>' + '<div class="cpick-grid" role="listbox" aria-label="Counties">' + names.map(function (n) { return '<button type="button" role="option" class="cpick-it' + (n === val ? ' on' : '') + '" aria-selected="' + (n === val) + '" data-cp="pick" data-v="' + esc(n) + '">' + esc(n) + '</button>'; }).join('') + '</div>' +
    '<div class="cpick-none small muted" hidden>No county matches that. Check the spelling.</div></div></div>';
}
(function () {
  function root(el) { return el && el.closest ? el.closest('[data-cpick]') : null; }
  function items(r) { return [].slice.call(r.querySelectorAll('.cpick-it')).filter(function (b) { return !b.hidden; }); }
  function close(r, back) { if (!r) return; const p = r.querySelector('.cpick-pop'), b = r.querySelector('.cpick-btn'); p.hidden = true; b.setAttribute('aria-expanded', 'false'); if (back) b.focus(); }
  function closeAll(except) { [].forEach.call(document.querySelectorAll('[data-cpick]'), function (r) { if (r !== except) close(r); }); }
  function open(r) {
    closeAll(r); const p = r.querySelector('.cpick-pop'), b = r.querySelector('.cpick-btn'), q = r.querySelector('.cpick-q');
    p.hidden = false; b.setAttribute('aria-expanded', 'true'); q.value = ''; filter(r, '');
    const on = r.querySelector('.cpick-it.on'); if (on) on.scrollIntoView({ block: 'nearest' });
    q.focus({ preventScroll: true });
  }
  function filter(r, t) {
    t = t.trim().toLowerCase(); let n = 0;
    [].forEach.call(r.querySelectorAll('.cpick-it'), function (b) { const hit = !t || b.dataset.v.toLowerCase().indexOf(t) >= 0; b.hidden = !hit; if (hit) n++; });
    r.querySelector('.cpick-az').hidden = !!t; r.querySelector('.cpick-none').hidden = n > 0; r.querySelector('.cpick-n').textContent = t ? n + ' match' + (n === 1 ? '' : 'es') : '';
  }
  function pick(r, v) { const R = A.S.reg; if (!R) return; R.county = v; R.err = ''; A.render(false); const b = document.getElementById('rg-county'); if (b) b.focus({ preventScroll: true }); }
  document.addEventListener('click', function (e) {
    const t = e.target.closest ? e.target.closest('[data-cp]') : null, r = root(e.target);
    if (!r) { closeAll(); return; }
    if (!t) return;
    if (t.dataset.cp === 'toggle') { const p = r.querySelector('.cpick-pop'); if (p.hidden) open(r); else close(r); }
    else if (t.dataset.cp === 'pick') pick(r, t.dataset.v);
    else if (t.dataset.cp === 'az') { const g = r.querySelector('.cpick-grid'), it = [].filter.call(g.querySelectorAll('.cpick-it'), function (b) { return b.dataset.v[0] === t.dataset.v; })[0]; if (it) g.scrollTop = it.offsetTop - 6; }
  });
  document.addEventListener('input', function (e) { if (e.target.dataset && e.target.dataset.cp === 'q') filter(root(e.target), e.target.value); });
  document.addEventListener('keydown', function (e) {
    const r = root(e.target); if (!r) return; const p = r.querySelector('.cpick-pop');
    if (p.hidden) { if (e.target.dataset.cp === 'toggle' && (e.key === 'ArrowDown')) { e.preventDefault(); open(r); } return; }
    const list = items(r), i = list.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(r, true); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); (list[i + 1] || list[0] || r.querySelector('.cpick-q')).focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (i <= 0) r.querySelector('.cpick-q').focus(); else list[i - 1].focus(); }
    else if (e.key === 'Enter' && e.target.dataset.cp === 'q') { e.preventDefault(); if (list[0]) pick(r, list[0].dataset.v); }
    else if (e.key === 'Tab') close(r);
  }, true);
})();
