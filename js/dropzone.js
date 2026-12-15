/* Drag and drop (and paste) for the "Anything else that helps us" box on property registration. */
(function () {
  function hasFiles(e) { const t = e.dataTransfer && e.dataTransfer.types; return !!t && [].indexOf.call(t, 'Files') >= 0; }
  function hasLink(e) { const t = e.dataTransfer && e.dataTransfer.types; return !!t && ([].indexOf.call(t, 'text/uri-list') >= 0); }
  function zone(e) { return e.target && e.target.closest ? e.target.closest('.rg-quick') : null; }
  function clear() { [].forEach.call(document.querySelectorAll('.rg-quick.drag-on'), function (z) { z.classList.remove('drag-on'); }); }
  let depth = 0;
  document.addEventListener('dragenter', function (e) {
    if (!hasFiles(e) && !hasLink(e)) return;
    const z = zone(e); if (z) { e.preventDefault(); depth++; z.classList.add('drag-on'); }
  });
  document.addEventListener('dragover', function (e) {
    if (!hasFiles(e) && !hasLink(e)) return;
    e.preventDefault(); /* also stops the browser from opening a file dropped outside the box */
    const z = zone(e);
    if (e.dataTransfer) e.dataTransfer.dropEffect = z ? 'copy' : 'none';
    if (z) z.classList.add('drag-on'); else clear();
  });
  document.addEventListener('dragleave', function (e) {
    const z = zone(e); if (!z) return;
    depth = Math.max(0, depth - 1);
    if (!z.contains(e.relatedTarget)) { depth = 0; z.classList.remove('drag-on'); }
  });
  document.addEventListener('drop', function (e) {
    if (!hasFiles(e) && !hasLink(e)) return;
    e.preventDefault(); depth = 0; const z = zone(e); clear();
    if (!z || !A.rgAddFiles) return;
    const files = e.dataTransfer.files;
    if (files && files.length) { A.rgAddFiles(files); return; }
    const url = (e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain') || '').split(/\r?\n/).filter(function (l) { return l && l[0] !== '#'; }).join('\n').trim();
    if (url) {
      const R = A.S.reg; if (!R) return;
      R.quick = (R.quick ? String(R.quick).replace(/\s+$/, '') + '\n' : '') + url; A.render(false);
    }
  });
  document.addEventListener('paste', function (e) {
    const ta = e.target; if (!ta || ta.id !== 'rg-quick' || !e.clipboardData) return;
    const fs = [].filter.call(e.clipboardData.files || [], function (f) { return f; });
    if (fs.length && A.rgAddFiles) { e.preventDefault(); A.rgAddFiles(fs.map(function (f, i) { return f.name && f.name !== 'image.png' ? f : new File([f], 'pasted-photo-' + (Date.now() % 100000 + i) + '.' + ((f.type.split('/')[1] || 'png').replace('jpeg', 'jpg')), { type: f.type }); })); }
  });
})();
