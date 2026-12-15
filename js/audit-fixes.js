/* Audit fixes: a copy helper that works without the clipboard permission, and a page heading for screen readers on pages that lack an h1. */
(function () {
  A.copy = function (text, msg) {
    const done = function (ok) { A.toast(ok ? (msg || 'Copied.') : 'Could not copy. Select the text and copy it by hand.'); };
    try {
      if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacy(text)); }); return; }
    } catch (e) { /* fall through */ }
    done(legacy(text));
  };
  function legacy(text) {
    try {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); document.body.removeChild(ta); return ok;
    } catch (e) { return false; }
  }
  const linkIn = function (t, sel) { const w = t && t.closest ? t.closest('.mgr-link') : null; const n = (w && w.querySelector(sel)) || document.querySelector(sel); return n ? n.textContent.trim() : ''; };
  A.ACT['ref-copy'] = function (t) { const x = linkIn(t, '#ref-link'); if (x) A.copy('https://' + x, 'Link copied. Share it anywhere.'); };
  A.ACT['mgr-copy'] = function (t) { const x = linkIn(t, 'code'); if (x) A.copy('https://' + x, 'Link copied.'); };

  /* every page gets exactly one level-1 heading for assistive tech */
  const fix = function () {
    const m = document.getElementById('main') || document.querySelector('main') || document.getElementById('app'); if (!m) return;
    if (m.querySelector('h1,[role=heading][aria-level="1"]')) return;
    const h = m.querySelector('h2,h3'); if (h) { h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '1'); }
  };
  const _r = A.render;
  A.render = function () { const r = _r.apply(this, arguments); try { fix(); } catch (e) { /* ignore */ } return r; };
})();
