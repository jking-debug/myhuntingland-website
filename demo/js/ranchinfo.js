/* Ranch updates: the manager adds new information once (notes, photos, documents).
   One save does three things:
   1. updates the ranch record (the "database"),
   2. updates the live marketplace page and listing card,
   3. is remembered so the next AI listing draft uses it.
   Production would use AI to read the notes; the prototype uses simple matching and always shows a review step. */

const RU_AMEN_EXTRA = [[/elevated blinds?|new blinds?|tower blinds?/i, 'Elevated blinds'], [/feeders?/i, 'Feeders'], [/food plots?/i, 'Food plots'], [/stock tanks?|\bponds?\b/i, 'Stock tank'], [/new (roads?|gates?)/i, 'New roads and gates']];
const RU_EXAMPLE = 'We added 150 acres on the north side, so the property is now 2,000 acres in total. Javelina and nilgai are on the new ground. Two new elevated blinds on the north pasture, and cell service now reaches the lodge. Price for 2027 is $4,500 per hunter.';

function ruState() { if (!A.S.ru) A.S.ru = { text: '', files: [], review: null, mention: true, err: '' }; return A.S.ru; }
function ruRanch() { const r = A.S.ranch; if (!r.updates) r.updates = []; if (!r.gallery) r.gallery = []; return r; }
function ruFilterAmen(r) { if (!r.amenFilter) r.amenFilter = ['Lodge', 'Electricity', 'Water']; return r.amenFilter; }

/* read the notes and compare with the ranch record: returns a list of proposed changes */
function ruRead(text, files) {
  const r = ruRanch(), ch = [], t = (text || '').trim(), low = t.toLowerCase();
  const noExo = EXO_LIST.reduce(function (s, x) { return s.replace(new RegExp(x, 'ig'), ' '); }, t);
  let m;
  const total = t.match(/(?:now|total|totaling|up to|bringing[^.]{0,40}?to)\s+(?:about\s+)?([\d,]{3,6})\s*(?:acres|acre|ac\b)/i), add = t.match(/add(?:ed|ing)?\s+(?:about\s+)?([\d,]{2,6})\s*(?:acres|acre|ac\b)/i), plain = t.match(/([\d,]{3,6})\s*(?:acres|acre|ac\b)/i);
  let acres = null;
  if (total) acres = parseInt(total[1].replace(/,/g, ''), 10); else if (add) acres = r.acres + parseInt(add[1].replace(/,/g, ''), 10); else if (plain) acres = parseInt(plain[1].replace(/,/g, ''), 10);
  if (acres && acres !== r.acres) ch.push({ id: 'acres', label: 'Acreage: ' + r.acres.toLocaleString('en-US') + ' to ' + acres.toLocaleString('en-US'), apply: function () { r.acres = acres; } });
  const sp = QF_GAME.filter(function (g) { return g[0].test(noExo); }).map(function (g) { return g[1]; }).filter(function (x, i, a) { return a.indexOf(x) === i && r.species.indexOf(x) < 0; });
  if (sp.length) ch.push({ id: 'species', label: 'Add game: ' + sp.join(', '), apply: function () { sp.forEach(function (x) { r.species.push(x); }); } });
  const ex = EXO_LIST.filter(function (x) { return low.indexOf(x.toLowerCase()) >= 0 && (r.exotics || []).indexOf(x) < 0; });
  if (ex.length) ch.push({ id: 'exotics', label: 'Add exotic game: ' + ex.join(', '), apply: function () { r.exotics = (r.exotics || []).concat(ex); } });
  const am = QF_AMEN.filter(function (a) { return a[0].test(t); }).map(function (a) { return a[1]; }).concat(RU_AMEN_EXTRA.filter(function (a) { return a[0].test(t); }).map(function (a) { return a[1]; }))
    .filter(function (x, i, a) { return a.indexOf(x) === i && !r.amen.some(function (y) { return y.toLowerCase().indexOf(x.toLowerCase().replace(/s$/, '')) === 0; }); });
  if (am.length) ch.push({ id: 'amen', label: 'Add amenities: ' + am.join(', '), apply: function () { am.forEach(function (x) { r.amen.push(x); const f = ruFilterAmen(r); if (f.indexOf(x) < 0) f.push(x); }); } });
  if (/high[- ]fence/i.test(t) && r.fence !== 'High fence') ch.push({ id: 'fence', label: 'Fencing: ' + r.fence + ' to High fence', apply: function () { r.fence = 'High fence'; } });
  else if (/low[- ]fence/i.test(t) && r.fence !== 'Low fence') ch.push({ id: 'fence', label: 'Fencing: ' + r.fence + ' to Low fence', apply: function () { r.fence = 'Low fence'; } });
  m = t.match(/\$\s?([\d,]{3,6})/);
  if (m) { const p = parseInt(m[1].replace(/,/g, ''), 10); if (p && p !== r.price) ch.push({ id: 'price', label: 'Price per hunter: ' + money(r.price) + ' to ' + money(p), apply: function () { r.price = p; if (A.S.draft) A.S.draft.price = p; } }); }
  m = t.match(/(\d{1,2})\s*(?:open|spots?|positions?|memberships?|openings?)/i);
  if (m) { const room = Math.max(0, r.capacity - A.S.members.length), n = Math.min(room, parseInt(m[1], 10)); if (n !== r.open) ch.push({ id: 'open', label: 'Open positions: ' + r.open + ' to ' + n, apply: function () { r.open = n; } }); }
  const imgs = files.filter(function (f) { return f.img; }), docs = files.filter(function (f) { return !f.img; });
  if (imgs.length) ch.push({ id: 'photos', label: 'Add ' + imgs.length + ' photo' + (imgs.length === 1 ? '' : 's') + ' to the property gallery', apply: function () { imgs.forEach(function (f) { r.gallery.unshift({ name: f.name, url: f.url }); }); r.photos += imgs.length; } });
  docs.forEach(function (f, i) { ch.push({ id: 'doc' + i, label: 'File "' + f.name + '" in Documents (hunters only)', apply: function () { const ext = (f.name.split('.').pop() || 'file').toUpperCase(); A.S.docs.unshift({ id: 'd' + Date.now() + i, name: f.name.replace(/\.[^.]+$/, ''), kind: ext.length > 5 ? 'File' : ext, updated: TODAY_LABEL }); } }); });
  if (t) ch.push({ id: 'note', label: 'Keep your note on file and use it in the next AI listing', note: true, apply: function () { } });
  return ch;
}

/* ---------- actions ---------- */
A.CHG['ru-text'] = function (t) { const S = ruState(); S.text = t.value; S.err = ''; };
A.CHG['ru-files'] = function (t) { ruAddFiles(t.files); t.value = ''; };
function ruAddFiles(list) {
  const S = ruState(); let n = 0;
  Array.prototype.forEach.call(list || [], function (f) {
    if (S.files.length >= 12) return;
    let url = ''; try { url = URL.createObjectURL(f); } catch (e) { url = ''; }
    S.files.push({ name: f.name, size: f.size, img: /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|heic)$/i.test(f.name), url: url }); n++;
  });
  if (n) { S.review = null; S.err = ''; A.render(false); }
}
A.ACT['ru-rm'] = function (t) { const S = ruState(); S.files.splice(+t.dataset.id, 1); S.review = null; A.render(false); };
A.ACT['ru-example'] = function () { const S = ruState(); S.text = RU_EXAMPLE; S.review = null; S.err = ''; A.render(false); };
A.ACT['ru-read'] = function () {
  const S = ruState(), tx = document.getElementById('ru-text'); if (tx) S.text = tx.value;
  if (!S.text.trim() && !S.files.length) { S.err = 'Type a note, or add a photo or document first.'; A.render(false); return; }
  S.review = ruRead(S.text, S.files).map(function (c) { c.on = true; return c; }); S.err = ''; A.render(false);
};
A.ACT['ru-back'] = function () { ruState().review = null; A.render(false); };
A.CHG['ru-chk'] = function (t) { const c = ruState().review.filter(function (x) { return x.id === t.dataset.id; })[0]; if (c) c.on = t.checked; };
A.CHG['ru-mention'] = function (t) { ruState().mention = t.checked; };
A.ACT['ru-save'] = function () {
  const S = ruState(), r = ruRanch(), on = S.review.filter(function (c) { return c.on; });
  if (!on.length) { S.err = 'Nothing is ticked. Tick at least one change, or go back.'; A.render(false); return; }
  const seq = (r.updates.length ? r.updates[0].seq : 0) + 1;
  on.forEach(function (c) { c.apply(); });
  const clean = S.text.trim().replace(/[<>]/g, '');
  r.updates.unshift({ seq: seq, when: 'Just now', date: TODAY_LABEL, text: clean, changes: on.filter(function (c) { return !c.note; }).map(function (c) { return c.label; }), mention: S.mention && !!clean && on.some(function (c) { return c.note; }), photos: S.files.filter(function (f) { return f.img; }).length, docs: S.files.filter(function (f) { return !f.img; }).length });
  A.log('Property update saved: ' + (on.filter(function (c) { return !c.note; }).length) + ' change' + (on.length === 1 ? '' : 's'));
  S.text = ''; S.files = []; S.review = null; S.err = '';
  A.render(false);
  if (A.S.published) A.toast('Saved. Your marketplace page now shows the update.', 'View on marketplace', 'market-listing-' + ownListingId());
  else A.toast('Saved to your property record. Your next AI listing will use it.');
};
A.ACT['ru-refresh'] = function () { A.go('manager-listings'); A.ACT.generate(); A.toast('Rewriting the AI listing with your latest updates. Review it, then approve.'); };
document.addEventListener('dragover', function (e) { if (e.target.closest && e.target.closest('.ru-drop')) { e.preventDefault(); e.target.closest('.ru-drop').classList.add('over'); } });
document.addEventListener('dragleave', function (e) { if (e.target.closest && e.target.closest('.ru-drop')) e.target.closest('.ru-drop').classList.remove('over'); });
document.addEventListener('drop', function (e) { if (e.target.closest && e.target.closest('.ru-drop')) { e.preventDefault(); ruAddFiles(e.dataTransfer && e.dataTransfer.files); } });

/* the AI draft takes the manager's recent notes into account */
function ruNotes(r) { return (r.updates || []).filter(function (u) { return u.mention && u.text; }).map(function (u) { return u.text; }); }
const _genRU = genText;
genText = function (d, r) {
  const notes = ruNotes(r).filter(function (n) { return (d.extra || '').indexOf(n) < 0; });
  if (!notes.length) return _genRU(d, r);
  const d2 = Object.assign({}, d, { extra: ((d.extra || '') + ' Recent news from the ranch: ' + notes.slice(0, 2).join(' ')).trim() });
  return _genRU(d2, r);
};
const _generateRU = A.ACT.generate;
A.ACT.generate = function () { const d = initDraft(), r = A.S.ranch; d.upSeq = (r.updates && r.updates.length) ? r.updates[0].seq : 0; _generateRU(); };

/* the marketplace page reads the ranch record, so it changes the moment the manager saves */
const _ownListingRU = ownListing;
ownListing = function () {
  const l = _ownListingRU(), r = A.S.ranch;
  if (r.gallery && r.gallery.length) l.gallery = r.gallery;
  if (r.updates && r.updates.length) { l.updated = r.updates[0].date; if (r.amenFilter) l.amen = r.amenFilter.slice(); }
  return l;
};

/* ---------- the page ---------- */
function ruStatusCard(r) {
  const S = A.S, d = S.draft, last = r.updates.length ? r.updates[0].seq : 0, stale = d && d.stage === 'done' && (d.upSeq || 0) < last && r.updates.slice(0, last - (d.upSeq || 0)).some(function (u) { return u.mention; });
  const row = function (ico, h, sub, act) { return '<div class="ru-row"><span class="ico-sq">' + ic(ico, 18) + '</span><div class="grow"><strong>' + h + '</strong><div class="small muted">' + sub + '</div></div>' + (act || '') + '</div>'; };
  return '<div class="card"><h3>Where your updates go</h3><p class="small muted">You add information once. It lands in all three places.</p>' +
    row('file', '1. Property record', esc(r.name) + ': ' + r.acres.toLocaleString('en-US') + ' acres, ' + r.species.length + ' game species, ' + (r.exotics || []).length + ' exotic, ' + r.photos + ' photos' + (r.updates.length ? '. Last update ' + esc(r.updates[0].date) + '.' : '.')) +
    row('tree', '2. Marketplace page', S.published ? 'Live. Hunters see the latest details and photos.' : 'Not listed yet. It will show the latest details when you publish.', S.published ? '<button type="button" class="btn btn-sm" data-act="go" data-id="market-listing-' + ownListingId() + '">View</button>' : '') +
    row('spark', '3. AI listing', stale ? '<span class="badge b-warn">New updates not in your listing text yet</span>' : (d && d.stage === 'done' ? 'Up to date with your updates.' : 'The next draft will include ' + ruNotes(r).length + ' note' + (ruNotes(r).length === 1 ? '' : 's') + ' and every fact above.'), stale ? '<button type="button" class="btn btn-sm btn-yellow" data-act="ru-refresh">Refresh listing</button>' : '') + '</div>';
}
function ruReviewCard(S) {
  return '<div class="card ru-review"><div class="row between row-wrap"><div><h3>Here is what we found</h3><p class="small muted mb0">Untick anything that is wrong. Nothing is saved until you press Save.</p></div><button type="button" class="btn btn-ghost btn-sm" data-act="ru-back">Back</button></div>' +
    (S.review.filter(function (c) { return !c.note; }).length ? '' : '<div class="note mt16">' + ic('info', 16) + '<span>We could not match specific facts, so only your note is kept.</span></div>') +
    '<ul class="ru-list mt16">' + S.review.map(function (c) { return '<li><label class="check"><input type="checkbox" data-chg="ru-chk" data-id="' + c.id + '"' + (c.on ? ' checked' : '') + '> ' + esc(c.label) + '</label></li>'; }).join('') + '</ul>' +
    (S.text.trim() ? '<label class="check mt8"><input type="checkbox" data-chg="ru-mention"' + (S.mention ? ' checked' : '') + '> Mention this news in my next AI listing</label>' : '') +
    (S.err ? '<div class="note note-bad mt16" role="alert">' + ic('x', 16) + '<span>' + esc(S.err) + '</span></div>' : '') +
    '<div class="row row-wrap mt16"><button type="button" class="btn btn-primary" data-act="ru-save">Save to my property</button><button type="button" class="btn" data-act="ru-back">Edit my update</button></div></div>';
}
function ruFormCard(S) {
  const chips = S.files.map(function (f, i) { return '<li class="ru-file">' + (f.img && f.url ? '<img src="' + f.url + '" alt="">' : '<span class="ru-doc">' + ic('file', 18) + '</span>') + '<span class="ru-fn">' + esc(f.name) + '</span><button type="button" class="btn btn-ghost btn-sm" data-act="ru-rm" data-id="' + i + '" aria-label="Remove ' + esc(f.name) + '">' + ic('x', 14) + '</button></li>'; }).join('');
  return '<div class="card"><h3>Add new information</h3><p class="small muted">Type what changed in your own words, add photos or documents, or do all three. Examples: new acreage, new game, new blinds, a new price, a new rules sheet.</p>' +
    '<div class="field"><label class="f" for="ru-text">What is new at the property?</label><textarea id="ru-text" rows="4" data-inp="ru-text" placeholder="Example: We added 150 acres, now 2,000 in total. Javelina on the new ground. Two new elevated blinds.">' + esc(S.text) + '</textarea></div>' +
    '<label class="ru-drop" for="ru-files"><span class="ico-sq">' + ic('upload', 20) + '</span><span><strong>Add photos or documents</strong><span class="small muted block">Tap to choose, or drag them here. Photos go to your gallery. Other files go to Documents.</span></span></label><input id="ru-files" class="sr" type="file" multiple accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt" data-chg="ru-files">' +
    (chips ? '<ul class="ru-files">' + chips + '</ul>' : '') +
    (S.err ? '<div class="note note-bad mt16" role="alert">' + ic('x', 16) + '<span>' + esc(S.err) + '</span></div>' : '') +
    '<div class="row row-wrap mt16"><button type="button" class="btn btn-yellow" data-act="ru-read">' + ic('spark', 16) + ' Review changes</button><button type="button" class="btn btn-ghost" data-act="ru-example">Try an example</button></div></div>';
}
function ruHistory(r) {
  return '<div class="card mt16"><h3>Update history</h3>' + (r.updates.length ? '<div class="tblwrap mt8"><table class="tbl"><thead><tr><th>When</th><th>What changed</th><th>Used in AI listing</th></tr></thead><tbody>' + r.updates.map(function (u) {
    return '<tr><td class="nowrap">' + esc(u.date) + '</td><td>' + (u.changes.length ? '<ul class="ru-hl">' + u.changes.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' : '') + (u.text ? '<div class="small muted">&ldquo;' + esc(u.text.length > 140 ? u.text.slice(0, 140) + '…' : u.text) + '&rdquo;</div>' : '') + '</td><td>' + (u.mention ? '<span class="badge b-ok">Yes</span>' : '<span class="badge b-mute">Facts only</span>') + '</td></tr>';
  }).join('') + '</tbody></table></div>' : '<p class="small muted">No updates yet. Add one above and it shows here.</p>') + '</div>';
}
A.views.manager.ranchinfo = function () {
  const S = ruState(), r = ruRanch();
  return pagehead('Property updates', 'Add new information once. It goes into your property record, updates your marketplace page, and is used the next time AI writes your listing.') +
    '<div class="grid2 ru-grid"><div>' + (S.review ? ruReviewCard(S) : ruFormCard(S)) + '</div><div>' + ruStatusCard(r) + '</div></div>' + ruHistory(r);
};
MGR_NAV.splice(2, 0, ['ranchinfo', 'Property updates', 'upload']);
_navOrder.splice(_navOrder.indexOf('listings') + 1, 0, 'ranchinfo');
MGR_NAV.sort(function (a, b) { const i = _navOrder.indexOf(a[0]), j = _navOrder.indexOf(b[0]); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });

/* Listings page: warn when the AI text is behind the ranch record, and link to updates */
const _listRU = A.views.manager.listings;
A.views.manager.listings = function () {
  const r = ruRanch(), d = A.S.draft, last = r.updates.length ? r.updates[0].seq : 0;
  let h = _listRU();
  const behind = A.S.published && last > ((d && d.upSeq) || 0);
  const bar = '<div class="note ' + (behind ? 'note-warn' : 'note-blue') + ' mb16">' + ic(behind ? 'info' : 'spark', 18) + '<span>' + (behind ? '<strong>Your property record changed after this listing was written.</strong> The facts on the marketplace page are current, but the written description is not. ' : 'Listings are written from your property record. ') +
    '<button type="button" class="linkbtn" data-act="go" data-id="manager-ranchinfo">' + (behind ? 'See updates' : 'Add property updates') + '</button>' + (behind ? ' · <button type="button" class="linkbtn" data-act="ru-refresh">Rewrite with AI</button>' : '') + '</span></div>';
  return h.replace(/(<div class="pagehead">[\s\S]*?<\/div><\/div>)/, '$1' + bar);
};
function ranchUpdateFacts() { const r = A.S.ranch, n = ruNotes(r).length; return n ? [n + ' recent property note' + (n === 1 ? '' : 's')] : []; }
