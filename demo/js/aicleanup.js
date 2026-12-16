/* AI review of what the registrant typed.
   When someone submits the registration, the AI reads everything they entered, tidies it (spelling, capital letters, dates,
   phone numbers, wording), flags anything that looks off, and shows the changes for approval before the profile and future
   listings are built. The prototype uses simple rules to stand in for the AI; the live product uses Claude and also reads uploaded files.
   Also: a seasonal property must say which season, and the review step explains the AI check. */
(function () {
  const SMALL = ['a', 'an', 'and', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'de', 'la', 'del', 'las', 'los'];
  const KEEP = { LLC: 'LLC', LP: 'LP', INC: 'Inc', JR: 'Jr', SR: 'Sr', II: 'II', III: 'III', IV: 'IV' };
  const MONTHS = { jan: 'Jan', feb: 'Feb', mar: 'Mar', apr: 'Apr', may: 'May', jun: 'Jun', jul: 'Jul', aug: 'Aug', sep: 'Sep', oct: 'Oct', nov: 'Nov', dec: 'Dec' };
  const WORDS = [[/\bthru\b/gi, 'through'], [/\bw\//gi, 'with '], [/\s&\s/g, ' and '], [/\bteh\b/gi, 'the'], [/\brecieve/gi, 'receive'], [/\bbtw\b/gi, 'between'], [/\bapprox\.?(?=\s|$)/gi, 'about'], [/\bapx\b/gi, 'about'], [/\bnr\b/gi, 'near'], [/\bwhitetial\b/gi, 'whitetail'], [/\bwhite tail\b/gi, 'whitetail'], [/\bfeeders?\b/gi, function (m) { return m.toLowerCase(); }], [/\bi\b/g, 'I'], [/\bu\b/gi, 'you'], [/\bhunitng\b/gi, 'hunting'], [/\bhuting\b/gi, 'hunting'], [/\bproperyt?\b/gi, 'property'], [/\bacers\b/gi, 'acres']];

  const tidy = function (s) { return String(s == null ? '' : s).replace(/[ \t]+/g, ' ').replace(/ +([,.;:!?])/g, '$1').trim(); };
  function title(s) {
    s = tidy(s); if (!s) return s;
    return s.split(' ').map(function (w, i) {
      const up = w.toUpperCase(); if (KEEP[up] && w.length <= 4) return KEEP[up];
      const lw = w.toLowerCase(); if (i > 0 && SMALL.indexOf(lw) >= 0) return lw;
      if (/^[a-z]\.$/i.test(w)) return w.toUpperCase();
      return lw.replace(/(^|[-'’])([a-z])/g, function (_, a, b) { return a + b.toUpperCase(); }).replace(/^(Mc)([a-z])/, function (_, a, b) { return a + b.toUpperCase(); });
    }).join(' ');
  }
  function words(s) { let t = s; WORDS.forEach(function (r) { t = t.replace(r[0], r[1]); }); return t.replace(/ {2,}/g, ' '); }
  function sentenceCase(s) { return s.replace(/(^|[.!?]\s+)([a-z])/g, function (_, a, b) { return a + b.toUpperCase(); }); }
  const KIND = {
    title: title,
    nick: function (s) { s = tidy(s); return s ? s.split(' ').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ') : s; },
    email: function (s) { return tidy(s).toLowerCase().replace(/\s+/g, ''); },
    phone: function (s) { const d = String(s || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); return d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : tidy(s); },
    season: function (s) { s = words(tidy(s)).replace(/[.;,]+$/, ''); return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; },
    dates: function (s) {
      let t = tidy(s); if (!t) return t;
      t = t.replace(/\s*(?:–|—|-|thru|through|until)\s*/gi, ' to ');
      t = t.replace(/([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})/g, function (m, mo, d, y) { const k = MONTHS[mo.slice(0, 3).toLowerCase()]; return k ? k + ' ' + parseInt(d, 10) + ', ' + y : m; });
      return t;
    },
    notes: function (s) {
      return String(s || '').split(/\r?\n/).map(function (line) {
        let t = words(tidy(line)); if (!t || /^https?:\/\//i.test(t) || /^www\./i.test(t)) return t;
        t = sentenceCase(t.charAt(0).toUpperCase() + t.slice(1));
        if (t.length > 40 && !/[.!?:]$/.test(t)) t += '.';
        return t;
      }).join('\n').trim();
    }
  };
  const FIELDS = [['ranch', 'Property name', 'title'], ['town', 'Nearest town', 'title'], ['city', 'Nearest city', 'title'], ['name', 'Your name', 'title'], ['legalName', 'Property owner', 'title'], ['nickname', 'Nickname', 'nick'], ['ownerName', 'Landowner’s name', 'title'], ['mgrName', 'Manager’s name', 'title'], ['email', 'Your email', 'email'], ['ownerEmail', 'Landowner’s email', 'email'], ['mgrEmail', 'Manager’s email', 'email'], ['phone', 'Your mobile', 'phone'], ['ownerPhone', 'Landowner’s mobile', 'phone'], ['mgrPhone', 'Manager’s mobile', 'phone'], ['season', 'Season', 'season'], ['seasonDates', 'Season dates', 'dates'], ['waterNote', 'Water details', 'notes'], ['feedPlan', 'Deer feed plan', 'notes'], ['roadNote', 'Roads and access', 'notes'], ['quick', 'Notes you added', 'notes']];


  /* ---- game and exotics typed under "Other" ---- */
  const GAME_FIX = [[/\bdear\b/gi, 'deer'], [/\bturky\b/gi, 'turkey'], [/\bphesant\b/gi, 'pheasant'], [/\bantelop\b/gi, 'antelope'], [/\bwhite ?tail(ed)?\b/gi, 'whitetail'], [/\bhoggs?\b/gi, 'hog'], [/\bferal hogs?\b/gi, 'hog'], [/\bwild boar\b/gi, 'hog'], [/\bsquirel\b/gi, 'squirrel'], [/\brabit\b/gi, 'rabbit'], [/\bcoon\b/gi, 'raccoon'], [/\bgeese\b/gi, 'goose']];
  function gameClean(v, known) {
    let t = tidy(v).toLowerCase(); GAME_FIX.forEach(function (r) { t = t.replace(r[0], r[1]); });
    const hit = known.filter(function (x) { const a = [x, gameLabel(x)].map(function (y) { return String(y).toLowerCase(); }); return a.some(function (y) { return y === t || y.replace(/s$/, '') === t.replace(/s$/, ''); }); })[0];
    if (hit) return { to: hit, match: true };
    return { to: title(t), match: false };
  }
  function gameReview(R, changes) {
    [['species', 'Game', SPECIES], ['exotics', 'Exotic', EXO_LIST]].forEach(function (g) {
      (R[g[0] + 'Custom'] || []).forEach(function (v) {
        const r = gameClean(v, g[2]);
        if (r.match) changes.push({ list: g[0], label: g[1], from: v, to: r.to, note: 'Already on the checklist, so we tick it there', on: true });
        else if (r.to !== v) changes.push({ list: g[0], label: g[1], from: v, to: r.to, on: true });
      });
    });
  }
  function gameApply(R, c) {
    const k = c.list, swap = function (arr) { const i = arr.indexOf(c.from); if (i < 0) return arr; arr.splice(i, 1); if (arr.indexOf(c.to) < 0) arr.push(c.to); return arr; };
    R[k] = swap(R[k].slice());
    if (!(c.note)) { const cu = (R[k + 'Custom'] || []).slice(), j = cu.indexOf(c.from); if (j >= 0) { cu[j] = c.to; R[k + 'Custom'] = cu; } }
    else R[k + 'Custom'] = (R[k + 'Custom'] || []).filter(function (x) { return x !== c.from; });
  }

  function review(R) {
    const changes = [], flags = [];
    FIELDS.forEach(function (f) {
      const k = f[0]; if (typeof R[k] !== 'string' || !R[k].trim()) return;
      if (k === 'season' && R.leaseTerm !== 'seasonal') return;
      if (k === 'waterNote' && R.water !== 'yes') return;
      if (k === 'feedPlan' && R.feeders !== 'yes') return;
      const to = KIND[f[2]](R[k]); if (to !== R[k]) changes.push({ k: k, label: f[1], from: R[k], to: to, on: true });
    });
    gameReview(R, changes);
    (R.photos || []).forEach(function (i, n) { const c = (R.photoCaps || {})[i]; if (typeof c === 'string' && c.trim()) { const to = KIND.notes(c).replace(/[.]+$/, ''); if (to !== c) changes.push({ cap: i, label: 'Photo ' + (n + 1) + ' label', from: c, to: to, on: true }); } });
    if (R.amen.indexOf('Lodge') >= 0) { const hb = parseFloat(R.beds), hs = parseInt(R.sleeps, 10); if (hb > 0 && hs > hb * 6) flags.push('Housing sleeps ' + hs + ' with ' + hb + ' bedroom' + (hb === 1 ? '' : 's') + '. Please confirm.'); if (hs > 60) flags.push('Housing sleeps ' + hs + '. Please confirm.'); }
    if (/\b(gate|lock|combo|combination)\b[^.]*\b(code|combo|combination|pin)\b|\bpin\b|\bpassword\b|\b\d{4,6}\b/i.test(String(R.roadNote || ''))) flags.push('Your road notes may include a gate code. Listings are public, so share codes with hunters after they join instead.');
    ['blindsN', 'blindsDeerN', 'blindsDuckN', 'feedersN', 'feedersCornN', 'feedersProteinN', 'waterN'].forEach(function (kk) { const k = kk.replace(/N$/, ''), n = parseInt(R[kk], 10); if ((R[k.replace(/Deer|Duck|Corn|Protein/, '')] === 'yes') && n > 60) flags.push('You entered ' + n + ' ' + k + '. Please confirm.'); });
    const ac = parseInt(R.acres, 10), dm = parseInt(R.driveMin, 10), pr = parseInt(R.price, 10);
    if (ac && ac < 10) flags.push('Acres is ' + ac + '. Most hunting leases are larger. Please confirm.');
    if (ac > 100000) flags.push('Acres is ' + ac.toLocaleString('en-US') + '. Please confirm.');
    if (dm > 240) flags.push('The drive from town is ' + dm + ' minutes. Please confirm.');
    if (pr && (pr < 300 || pr > 30000)) flags.push('The price per hunter is $' + pr.toLocaleString('en-US') + '. Please confirm.');
    if (R.leaseTerm === 'seasonal' && R.season && !/\d|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|spring|summer|fall|autumn|winter)/i.test(R.season)) flags.push('The season "' + R.season + '" does not say when it runs. Add the dates or time of year so hunters know.');
    if (R.leaseTerm === 'seasonal' && !/\d/.test(String(R.seasonDates || ''))) flags.push('The season dates do not include a date. Please check them.');
    if (R.ranch && R.town && tidy(R.ranch).toLowerCase() === tidy(R.town).toLowerCase()) flags.push('The property name is the same as the town. Is that on purpose?');
    return { changes: changes, flags: flags, photos: photoLook(R) };
  }


  /* ---- AI look at the photos (prototype: each sample photo has known contents; the live product runs image analysis) ---- */
  const SEES = {
    windmill: { sees: 'Working windmill and water trough', amen: ['Water'], hi: 'a working windmill with water for game', cap: 'Windmill and water trough' },
    oak: { sees: 'Mature live oaks with open ground beneath', amen: [], hi: 'mature live oak cover', cap: 'Live oak motte' },
    tank: { sees: 'Stock tank with a clear shoreline', amen: ['Water'], hi: 'a stock tank that draws game', cap: 'Stock tank' },
    blind: { sees: 'Elevated hunting blind with shooting lanes', amen: ['Hunting blinds'], hi: 'elevated blinds with clear shooting lanes', cap: 'Elevated blind' },
    feeder: { sees: 'Game feeder on a cleared pad', amen: ['Feeders'], hi: 'feeders on cleared pads', cap: 'Feeder' }
  };
  const has = function (list, name) { return (list || []).some(function (a) { return String(a).toLowerCase().replace(/s$/, '') === name.toLowerCase().replace(/s$/, ''); }); };
  function photoLook(R) {
    const kinds = (typeof GEN_KINDS !== 'undefined' ? GEN_KINDS : ['windmill', 'oak', 'tank', 'blind', 'feeder', 'windmill']);
    const items = [], sug = [], hi = [];
    (R.photos || []).forEach(function (i, n) {
      const k = kinds[i % kinds.length], d = SEES[k]; if (!d) return;
      items.push({ n: n + 1, sees: d.sees, cap: d.cap, label: String((R.photoCaps || {})[i] || '').trim() });
      d.amen.forEach(function (a) { if (!has(R.amen, a) && !({ 'Water': R.water, 'Hunting blinds': R.blinds, 'Feeders': R.feeders }[a] === 'yes') && !sug.some(function (x) { return x.name === a; })) sug.push({ name: a, on: true, from: d.sees }); });
      if (hi.indexOf(d.hi) < 0) hi.push(d.hi);
    });
    return { items: items, sug: sug, hi: hi.slice(0, 4) };
  }

  /* ---- a seasonal property must say which season ---- */
  const _vs = validStep;
  validStep = function (n) {
    const e = _vs.apply(this, arguments); if (e) return e;
    const R = A.S.reg;
    if (n === 1 && R && R.leaseTerm === 'seasonal' && !String(R.season || '').trim()) return 'Type the season with dates or the time of year, for example Oct 2 to Jan 16, or Archery through spring turkey (Oct to Apr).';
    return e;
  };

  /* ---- the review step explains the AI check ---- */
  const _vr = viewRegister;
  viewRegister = function () {
    let h = _vr.apply(this, arguments);
    if (A.S.reg && A.S.reg.step === 3) h = h.replace('<h3>Check your details</h3>', '<h3>Check your details</h3><p class="small muted">When you register, our AI reads and tidies everything you typed before it builds your profile and listings. You approve the changes first.</p>');
    return h;
  };

  /* ---- intercept the final button ---- */
  const _fin = A.ACT['rg-finish'];
  A.ACT['rg-finish'] = function () {
    const R = A.S.reg;
    if (!R || R._aiOk) { if (R) R._aiOk = false; return _fin.apply(this, arguments); }
    const e = validStep(3) || validStep(0) || validStep(1) || validStep(2); if (e) { R.err = e; A.render(false); return; }
    const r = review(R); A.S.aiClean = { stage: 'checking', changes: r.changes, flags: r.flags, photos: r.photos };
    A.openModal('aiclean');
    setTimeout(function () { if (A.S.aiClean && A.S.modal && A.S.modal.type === 'aiclean') { A.S.aiClean.stage = 'result'; A.render(false); } }, 1900);
  };
  A.modals.aiclean = function () {
    const ac = A.S.aiClean || { stage: 'result', changes: [], flags: [] };
    if (ac.stage === 'checking') {
      return { html: '<div style="text-align:center;padding:12px 0"><span class="ico-ok">' + ic('spark', 24) + '</span><h3 id="mtitle" style="margin-top:10px">Our AI is reading what you entered</h3><p class="muted">Checking spelling, names, dates and wording so your profile and listings are right.</p><div class="meter mt16" aria-hidden="true"><i style="width:70%;transition:width 1.8s"></i></div></div>' };
    }
    const ch = ac.changes, fl = ac.flags, ph = ac.photos || { items: [], sug: [], hi: [] };
    const phHtml = ph.items.length ? '<h4 class="mt16">From your photos</h4><ul class="ai-ph small">' + ph.items.map(function (x) { return '<li>Photo ' + x.n + ': ' + esc(x.sees) + (x.label ? ' <span class="muted">(your label: ' + esc(x.label) + ')</span>' : '') + '</li>'; }).join('') + '</ul>' + (ph.sug.length ? '<p class="small muted mt8">Add these to your amenities? They are not on your list yet.</p>' + ph.sug.map(function (a, i) { return '<label class="check ai-row"><input type="checkbox" data-chg="ai-amen" data-i="' + i + '"' + (a.on ? ' checked' : '') + '><span><strong>' + esc(a.name) + '</strong><span class="small muted" style="display:block">Seen in photo: ' + esc(a.from) + '</span></span></label>'; }).join('') : '') + (ph.hi.length ? '<p class="small mt8"><strong>Worth highlighting in your listings:</strong> ' + esc(ph.hi.join(', ')) + '.</p>' : '') : '';
    const rows = ch.map(function (c, i) { return '<label class="check ai-row"><input type="checkbox" data-chg="ai-use" data-i="' + i + '"' + (c.on ? ' checked' : '') + '><span data-keep><strong>' + esc(c.label) + '</strong><span class="small muted" style="display:block">You typed: ' + esc(c.from).replace(/\n/g, ' ') + '</span><span class="small" style="display:block">We will use: ' + esc(c.list ? gameLabel(c.to) : c.to).replace(/\n/g, ' ') + (c.note ? ' <span class="muted">(' + esc(c.note) + ')</span>' : '') + '</span></span></label>'; }).join('');
    return { wide: true, html: '<h3 id="mtitle">' + (ch.length ? 'We tidied ' + (ch.length === 1 ? 'one thing' : ch.length + ' things') : (ph.items.length ? 'We looked at your photos' : 'Everything looks good')) + '</h3>' +
      '<p class="muted small">' + (ch.length ? 'Untick anything you want to keep exactly as you typed it.' : 'Nothing needed fixing in what you typed. Your profile and listings will be built from what you entered.') + '</p>' +
      (rows ? '<div class="ai-rows">' + rows + '</div>' : '') + phHtml +
      (fl.length ? '<div class="note note-yellow mt16">' + ic('info', 18) + '<span><strong>Please double-check</strong><br>' + fl.map(esc).join('<br>') + '</span></div>' : '') +
      '<p class="xs muted mt16">Prototype: simple rules stand in for the AI. In the live product Claude also reads your notes and uploaded files before building the profile. Nothing is final until you approve.</p>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-act="ai-back">Go back and edit</button><button type="button" class="btn btn-primary" data-act="ai-go">Looks good, create my profile</button></div>' };
  };
  A.CHG['ai-use'] = function (t) { const ac = A.S.aiClean; if (ac && ac.changes[+t.dataset.i]) ac.changes[+t.dataset.i].on = t.checked; };
  A.CHG['ai-amen'] = function (t) { const ac = A.S.aiClean; if (ac && ac.photos && ac.photos.sug[+t.dataset.i]) ac.photos.sug[+t.dataset.i].on = t.checked; };
  A.ACT['ai-back'] = function () { A.S.aiClean = null; A.S.modal = null; A.render(false); };
  A.ACT['ai-go'] = function () {
    const R = A.S.reg, ac = A.S.aiClean; if (!R) return;
    (ac ? ac.changes : []).forEach(function (c) { if (!c.on) return; if (c.list) gameApply(R, c); else if (c.cap != null) { R.photoCaps[c.cap] = c.to; } else R[c.k] = c.to; });
    const ph = ac && ac.photos;
    if (ph) {
      ph.sug.forEach(function (a) { if (a.on && !has(R.amen, a.name)) R.amen.push(a.name); });
      R.photoInsights = { items: ph.items, highlights: ph.hi, added: ph.sug.filter(function (a) { return a.on; }).map(function (a) { return a.name; }) };
    }
    if (R.leaseTerm !== 'seasonal') R.season = 'Year-round';
    R._aiOk = true; A.S.aiClean = null; A.S.modal = null; A.render(false);
    A.ACT['rg-finish']();
  };

  /* ---- keep what the AI saw on the property record and use it in listing copy ---- */
  const _fin2 = A.ACT['rg-finish'];
  A.ACT['rg-finish'] = function () {
    const R = A.S.reg, pi = R && R.photoInsights;
    const out = _fin2.apply(this, arguments);
    if (pi && A.S.ranch && !(A.S.reg && A.S.reg.step === 3 && A.S.reg.err)) { A.S.ranch.photoInsights = pi; A.S.ranch.highlights = (pi.highlights || []).slice(); }
    return out;
  };
  const _gt = genText;
  genText = function (d, r) {
    const o = _gt.apply(this, arguments), h = r && r.highlights;
    if (!o || !o.body || !h || !h.length || /Photos show/.test(o.body)) return o;
    const sent = 'Photos show ' + (h.length === 1 ? h[0] : h.slice(0, -1).join(', ') + ' and ' + h[h.length - 1]) + '.';
    const parts = o.body.split('\n\n'); parts.splice(Math.min(2, parts.length), 0, sent);
    o.body = parts.join('\n\n'); return o;
  };
})();
