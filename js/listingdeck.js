/* AI listing presentation: MyHuntingLand AI turns every listing into a short slide deck.
   People can view it, download it as a PDF, print it, or share a link. Pages are drawn on a canvas, so what you see is what you download and print. */
const DK = { W: 1600, H: 900, ink: '#14231A', forest: '#1F4D35', yellow: '#F2B632', sand: '#F4EFE2', paper: '#FBFAF6', line: '#E1DAC6', mute: '#5B665D', cache: {} };

function dkKey(l) { return [l.id, l.name, l.price, l.acres, l.open, l.total, l.desc, l.headline, (l.species || []).join(), (l.exotics || []).join(), (l.amen || []).join(), l.season, l.avail, l.fence, l.type, l.term, l.huntType, l.maxHunters, (l.gallery || []).length].join('|'); }
function dkSlug(l) { return String(l.name || 'listing').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
function dkLink(l) { return 'https://myhuntingland.com/p/' + dkSlug(l) + '-' + l.id; }

function dkRR(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function dkWrap(c, text, maxW) {
  const words = String(text || '').split(/\s+/), lines = []; let cur = '';
  words.forEach(function (w) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
  if (cur) lines.push(cur); return lines;
}
function dkText(c, text, x, y, font, color, maxW, lh, maxLines) {
  c.font = font; c.fillStyle = color; c.textBaseline = 'alphabetic';
  let lines = maxW ? dkWrap(c, text, maxW) : [String(text)];
  if (maxLines && lines.length > maxLines) { lines = lines.slice(0, maxLines); let t = lines[maxLines - 1]; while (c.measureText(t + '…').width > maxW && t.length) t = t.slice(0, -1); lines[maxLines - 1] = t.replace(/[ ,.;]+$/, '') + '…'; }
  lines.forEach(function (ln, i) { c.fillText(ln, x, y + i * (lh || 0)); });
  return y + (lines.length - 1) * (lh || 0);
}
function dkImg(src) { return new Promise(function (res) { const im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; }); }
/* illustration (or an uploaded photo) drawn to fill a rounded box */
function dkPic(c, item, x, y, w, h, r) {
  return (item.url ? dkImg(item.url) : dkImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(item.svg.replace('<svg ', '<svg width="' + w + '" height="' + h + '" ')))).then(function (im) {
    c.save(); dkRR(c, x, y, w, h, r || 0); c.clip();
    if (!im) { c.fillStyle = '#C9D6CB'; c.fillRect(x, y, w, h); }
    else if (item.url) { const k = Math.max(w / im.width, h / im.height), dw = im.width * k, dh = im.height * k; c.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); }
    else c.drawImage(im, x, y, w, h);
    c.restore();
  });
}
function dkPhotos(l) {
  const T = termOf(l), up = (l.gallery || []).filter(function (g) { return g && g.url; }), out = [];
  const kinds = T === 'day' ? DG_SHOTS : LB_KINDS;
  for (let i = 0; i < Math.max(up.length, 4); i++) {
    if (up[i]) { out.push({ url: up[i].url, cap: up[i].cap || up[i].name || 'Photo ' + (i + 1) }); continue; }
    const k = kinds[i] || kinds[0], seed = i === 0 ? l.pal + l.id : i === 1 ? l.pal + l.id + 2 : l.pal + l.id + i;
    out.push({ svg: scene(seed, i === 0 ? l.scene : k[0], { label: k[1] }), cap: k[1] });
  }
  return out;
}
function dkChrome(c, l, n, N, title) {
  c.fillStyle = DK.paper; c.fillRect(0, 0, DK.W, DK.H);
  c.fillStyle = DK.yellow; c.fillRect(0, 0, DK.W, 12);
  dkText(c, title, 90, 112, '800 54px Figtree, sans-serif', DK.ink);
  c.fillStyle = DK.line; c.fillRect(90, DK.H - 80, DK.W - 180, 2);
  dkWord(c, 90, DK.H - 34, 26, DK.ink);
  c.textAlign = 'center'; dkText(c, l.name, DK.W / 2, DK.H - 34, '600 24px Figtree, sans-serif', DK.mute); c.textAlign = 'right';
  dkText(c, 'Page ' + n + ' of ' + N, DK.W - 90, DK.H - 34, '600 24px Figtree, sans-serif', DK.mute); c.textAlign = 'left';
}
function dkWord(c, x, y, size, color, light) {
  c.textAlign = 'left'; let cx = x;
  [['my', '500'], ['huntingland', '800'], ['.com', '500']].forEach(function (p, i) { c.font = p[1] + ' ' + size + 'px Figtree, sans-serif'; c.fillStyle = i === 1 ? color : (light ? '#C9D6CB' : '#5B665D'); c.fillText(p[0], cx, y); cx += c.measureText(p[0]).width; });
}
function dkChips(c, items, x, y, maxW, bg, fg, size) {
  size = size || 28; c.font = '600 ' + size + 'px Figtree, sans-serif'; let cx = x, cy = y; const h = size + 26;
  items.forEach(function (t) {
    const w = c.measureText(t).width + 40; if (cx + w > x + maxW) { cx = x; cy += h + 14; }
    c.fillStyle = bg; dkRR(c, cx, cy, w, h, h / 2); c.fill(); c.fillStyle = fg; c.textBaseline = 'middle'; c.fillText(t, cx + 20, cy + h / 2 + 1); c.textBaseline = 'alphabetic'; cx += w + 12;
  });
  return cy + h;
}
function dkCounty(l) { return (TOWNS[l.town] || {}).county || ''; }

function dkBuild(l) {
  const key = dkKey(l); if (DK.cache[key]) return Promise.resolve(DK.cache[key]);
  const T = termOf(l), full = l.type === 'Full property', county = dkCounty(l), photos = dkPhotos(l), N = 7;
  const unit = (T === 'annual' ? 'per year' + (full ? ' for the whole group' : ' per person') : T === 'seasonal' ? 'per season, per hunter' : 'per day, per hunter');
  const mk = function () { const cv = document.createElement('canvas'); cv.width = DK.W; cv.height = DK.H; return [cv, cv.getContext('2d')]; };
  const pages = [], jobs = [];
  const fonts = Promise.all(['500', '600', '700', '800'].map(function (w) { return document.fonts && document.fonts.load ? document.fonts.load(w + ' 30px Figtree') : null; })).catch(function () {});
  return fonts.then(function () {
    /* 1 cover */
    let [cv, c] = mk(); pages.push({ cv: cv, cap: 'Cover' });
    c.fillStyle = DK.ink; c.fillRect(0, 0, DK.W, DK.H);
    const c1 = c;
    jobs.push(dkPic(c1, photos[0], 720, 0, 880, 900, 0).then(function () { const g = c1.createLinearGradient(720, 0, 1000, 0); g.addColorStop(0, DK.ink); g.addColorStop(1, 'rgba(20,35,26,0)'); c1.fillStyle = g; c1.fillRect(720, 0, 300, 900); }));
    dkWord(c, 90, 120, 38, '#fff', true);
    c.fillStyle = DK.yellow; dkRR(c, 90, 220, T === 'day' ? 160 : 230, 54, 27); c.fill(); c.textAlign = 'center'; dkText(c, TERM_META[T].label, 90 + (T === 'day' ? 80 : 115), 257, '700 26px Figtree, sans-serif', DK.ink); 
    c.textAlign = 'left';
    const endTitle = dkText(c, l.name, 90, 370, '800 86px Figtree, sans-serif', '#fff', 640, 96, 3);
    dkText(c, l.town + ', ' + county + ' County, Texas', 90, endTitle + 70, '600 32px Figtree, sans-serif', '#C9D6CB');
    dkText(c, money(l.price), 90, 690, '800 92px Figtree, sans-serif', DK.yellow); dkText(c, unit, 90, 736, '600 28px Figtree, sans-serif', '#C9D6CB', 600, 34, 2);
    dkText(c, 'Listing presentation, prepared by MyHuntingLand AI', 90, 836, '500 22px Figtree, sans-serif', '#9FB2A4');
    /* 2 at a glance */
    [cv, c] = mk(); pages.push({ cv: cv, cap: 'At a glance' }); dkChrome(c, l, 2, N, 'At a glance');
    const stats = [['Acreage', (l.acres || 0).toLocaleString('en-US')], [T === 'day' ? 'Max party' : 'Positions open', T === 'day' ? l.maxHunters + ' hunters' : full ? '1 property' : A.listingOpen(l) + ' of ' + l.total], [full ? 'Whole group' : 'Price', money(l.price)], ['Fence', l.fence || 'Not listed']];
    stats.forEach(function (s, i) { const x = 90 + i * 358; c.fillStyle = DK.sand; dkRR(c, x, 170, 334, 150, 18); c.fill(); dkText(c, s[0].toUpperCase(), x + 28, 220, '700 22px Figtree, sans-serif', DK.mute); dkText(c, s[1], x + 28, 288, '800 50px Figtree, sans-serif', DK.ink, 280); });
    let y = 400; if (l.headline) { y = dkText(c, l.headline, 90, y, '700 38px Figtree, sans-serif', DK.forest, 1000, 50, 2) + 70; }
    y = dkText(c, l.desc, 90, y, '500 31px Figtree, sans-serif', DK.ink, 880, 46, 6) + 70;
    const when = T === 'annual' ? 'Memberships begin ' + l.avail + '.' : T === 'seasonal' ? 'The ' + ((l.sz && l.sz.name) || 'season').toLowerCase() + ' runs ' + ((l.sz && l.sz.dates) || l.avail) + '.' : (nextDate(l) ? 'Next open date: ' + fmtD(nextDate(l)) + '.' : '');
    dkText(c, 'Season: ' + l.season + '. ' + when, 90, Math.min(y, 760), '600 26px Figtree, sans-serif', DK.mute, 880, 36, 2);
    jobs.push(dkPic(c, photos[1], 1040, 400, 470, 340, 20));
    /* 3 game */
    [cv, c] = mk(); pages.push({ cv: cv, cap: 'Game' }); dkChrome(c, l, 3, N, 'Game on the property');
    dkText(c, 'GAME SPECIES', 90, 190, '700 24px Figtree, sans-serif', DK.mute);
    let yy = dkChips(c, l.species || [], 90, 214, 1400, '#DCE9DD', DK.forest, 32);
    dkText(c, 'EXOTIC GAME', 90, yy + 80, '700 24px Figtree, sans-serif', DK.mute);
    if ((l.exotics || []).length) yy = dkChips(c, l.exotics, 90, yy + 104, 1400, '#F7E3B0', '#5A3E00', 32); else dkText(c, 'No exotic game listed.', 90, yy + 150, '500 30px Figtree, sans-serif', DK.mute);
    jobs.push(dkPic(c, photos[3] || photos[0], 90, 500, 1420, 270, 20));
    /* 4 amenities + terms */
    [cv, c] = mk(); pages.push({ cv: cv, cap: T === 'day' ? 'The hunt' : 'Amenities and terms' }); dkChrome(c, l, 4, N, T === 'day' ? 'The hunt' : 'Amenities and terms');
    const left = T === 'day' ? [['Hunt type', l.huntType || 'Day hunt'], ['Guide', l.guided ? 'Guide included' : 'No guide, hunt on your own'], ['Length', huntDays(l) > 1 ? huntDays(l) + ' days' : '1 day'], ['Lodging', lodgingLabel(l) || 'Not included'], ['Max party', (l.maxHunters || 1) + ' hunters']] : [['Lease type', full ? 'Full property, whole group' : 'Individual membership'], ['Season', l.season], ['Begins', l.avail], ['Fence', l.fence], ['Positions', full ? '1 property' : A.listingOpen(l) + ' open of ' + l.total]];
    left.forEach(function (r, i) { const y0 = 180 + i * 108; c.fillStyle = i % 2 ? DK.paper : DK.sand; dkRR(c, 90, y0, 800, 96, 14); c.fill(); dkText(c, r[0], 120, y0 + 60, '600 26px Figtree, sans-serif', DK.mute); c.textAlign = 'right'; dkText(c, r[1], 860, y0 + 60, '700 28px Figtree, sans-serif', DK.ink, 520); c.textAlign = 'left'; });
    dkText(c, 'AMENITIES', 980, 200, '700 24px Figtree, sans-serif', DK.mute);
    const am = (l.amen || []); if (am.length) dkChips(c, am, 980, 224, 530, DK.sand, DK.ink, 30); else dkText(c, 'No amenities listed.', 980, 270, '500 30px Figtree, sans-serif', DK.mute);
    dkText(c, 'Guests, groups and house rules are in the full listing and the agreement.', 980, 560, '500 26px Figtree, sans-serif', DK.mute, 530, 38, 4);
    /* 5 photos */
    [cv, c] = mk(); pages.push({ cv: cv, cap: 'Photos' }); dkChrome(c, l, 5, N, 'Photos'); const c5 = c;
    [[90, 160], [830, 160], [90, 470], [830, 470]].forEach(function (p, i) { const ph = photos[i % photos.length]; jobs.push(dkPic(c5, ph, p[0], p[1], 680, 290, 18).then(function () { c5.fillStyle = 'rgba(20,35,26,.72)'; dkRR(c5, p[0] + 16, p[1] + 290 - 58, Math.min(640, 40 + (ph.cap || '').length * 15), 42, 21); c5.fill(); dkText(c5, ph.cap || '', p[0] + 36, p[1] + 290 - 29, '600 22px Figtree, sans-serif', '#fff'); })); });
    /* 6 location */
    [cv, c] = mk(); pages.push({ cv: cv, cap: 'Location' }); dkChrome(c, l, 6, N, 'Location');
    const fx = 90, fy = 160, fw = 860, fh = 590;
    c.save(); dkRR(c, fx, fy, fw, fh, 22); c.clip(); c.fillStyle = '#D9E8EE'; c.fillRect(fx, fy, fw, fh);
    if (TX_CENTERS[county]) {
      const fr = mmFrame(county), k = Math.max(fw / fr.w, fh / fr.h); c.translate(fx + fw / 2, fy + fh / 2); c.scale(k, k); c.translate(-fr.c[0], -fr.c[1]);
      Object.keys(TX_PATHS).forEach(function (n) { if (n === county) return; const p = new Path2D(TX_PATHS[n]); c.fillStyle = '#EDE8D8'; c.fill(p); c.strokeStyle = '#CFC6AF'; c.lineWidth = .3; c.stroke(p); });
      const p = new Path2D(TX_PATHS[county]); c.fillStyle = DK.yellow; c.fill(p); c.strokeStyle = '#8A6200'; c.lineWidth = .8; c.stroke(p);
      c.textAlign = 'center'; const lh = fr.lab.fs * 1.1, y0 = fr.c[1] - lh * (fr.lab.lines.length - 1) / 2 + fr.lab.fs * .35;
      fr.lab.lines.forEach(function (ln, i) { c.font = '700 ' + fr.lab.fs + 'px Figtree, sans-serif'; c.lineJoin = 'round'; c.lineWidth = fr.lab.fs * .14; c.strokeStyle = '#fff'; c.strokeText(ln, fr.c[0], y0 + i * lh); c.fillStyle = DK.ink; c.fillText(ln, fr.c[0], y0 + i * lh); });
    }
    c.restore(); c.textAlign = 'left';
    dkText(c, l.town + ', ' + county + ' County', 1010, 230, '800 44px Figtree, sans-serif', DK.ink, 500, 54, 2);
    dkText(c, 'The map shows the county where this property is. The exact location, gate information and the property map are shared after the application is approved.', 1010, 340, '500 28px Figtree, sans-serif', DK.mute, 500, 42, 8);
    /* 7 how to apply */
    [cv, c] = mk(); pages.push({ cv: cv, cap: 'How to apply' }); dkChrome(c, l, 7, N, T === 'day' ? 'How to book' : 'How to join');
    const steps = T === 'day' ? [['1. Pick a date', 'Choose an open date and how many hunters.'], ['2. Request the booking', 'The property confirms by email. Nothing is charged until confirmed.'], ['3. Hunt', 'Follow the arrival details you get after confirmation.']] : [['1. Apply', 'Send a short application to the manager.'], ['2. Sign and pay online', 'Sign the agreement and pay dues by bank transfer or card.'], ['3. Hunt', 'Use your hunter portal for maps, trail cameras and property news.']];
    steps.forEach(function (s, i) { const x = 90 + i * 480; c.fillStyle = DK.sand; dkRR(c, x, 170, 450, 250, 20); c.fill(); dkText(c, s[0], x + 32, 232, '800 34px Figtree, sans-serif', DK.ink); dkText(c, s[1], x + 32, 286, '500 27px Figtree, sans-serif', DK.mute, 386, 38, 4); });
    c.fillStyle = DK.ink; dkRR(c, 90, 460, 1420, 250, 22); c.fill();
    dkText(c, money(l.price), 130, 570, '800 80px Figtree, sans-serif', DK.yellow); dkText(c, unit, 130, 618, '600 28px Figtree, sans-serif', '#C9D6CB', 560, 34, 2);
    dkText(c, 'See the full listing, photos and availability', 800, 548, '700 32px Figtree, sans-serif', '#fff', 660, 42, 2); dkText(c, dkLink(l).replace('https://', ''), 800, 640, '800 34px Figtree, sans-serif', DK.yellow, 660);
    dkText(c, 'Prepared by MyHuntingLand AI from the manager’s listing. Rates and availability can change.', 90, 770, '500 22px Figtree, sans-serif', DK.mute, 1400);
    return Promise.all(jobs);
  }).then(function () {
    const out = pages.map(function (p) { let url = ''; try { url = p.cv.toDataURL('image/jpeg', 0.9); } catch (e) { url = ''; } return { url: url, cap: p.cap }; });
    if (out.some(function (p) { return !p.url; })) return Promise.reject(new Error('canvas blocked'));
    DK.cache[key] = out; return out;
  });
}

/* A real PDF file: one landscape page per slide. */
function dkPdf(pages) {
  const enc = new TextEncoder(), chunks = [], offs = []; let len = 0;
  const put = function (x) { const b = typeof x === 'string' ? enc.encode(x) : x; chunks.push(b); len += b.length; };
  const W = 792, H = 445.5, n = pages.length;
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const obj = function (i, body) { offs[i] = len; put(i + ' 0 obj\n'); put(body); put('\nendobj\n'); };
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [' + pages.map(function (_, i) { return (3 + i * 3) + ' 0 R'; }).join(' ') + '] /Count ' + n + ' >>');
  pages.forEach(function (p, i) {
    const b = 3 + i * 3, bin = atob(p.url.split(',')[1]), bytes = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
    const cs = 'q ' + W + ' 0 0 ' + H + ' 0 0 cm /Im0 Do Q';
    obj(b, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << /XObject << /Im0 ' + (b + 2) + ' 0 R >> >> /Contents ' + (b + 1) + ' 0 R >>');
    obj(b + 1, '<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream');
    offs[b + 2] = len; put((b + 2) + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + DK.W + ' /Height ' + DK.H + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + bytes.length + ' >>\nstream\n'); put(bytes); put('\nendstream\nendobj\n');
  });
  const xr = len, total = 3 + n * 3; put('xref\n0 ' + total + '\n0000000000 65535 f \n');
  for (let i = 1; i < total; i++) put(String(offs[i]).padStart(10, '0') + ' 00000 n \n');
  put('trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF');
  return new Blob(chunks, { type: 'application/pdf' });
}

/* ---------- viewer ---------- */
function deckCard(l) {
  return '<div class="sect deckcard"><div class="dc-in"><span class="ico-sq">' + ic('file', 22) + '</span><div class="dc-t"><h3>Listing presentation (PDF)</h3><p class="small muted mb0">MyHuntingLand AI made a short slide deck from this listing. View it, download it, print it, or share a link.</p></div></div>' +
    '<div class="row row-wrap mt12 dc-btns"><button type="button" class="btn btn-primary" data-act="deck-open" data-id="' + l.id + '">' + ic('eye', 16) + ' View</button>' +
    '<button type="button" class="btn" data-act="deck-download" data-id="' + l.id + '">' + ic('download', 16) + ' Download PDF</button>' +
    '<button type="button" class="btn" data-act="deck-print" data-id="' + l.id + '">' + ic('print', 16) + ' Print</button>' +
    '<button type="button" class="btn" data-act="deck-share" data-id="' + l.id + '">' + ic('share', 16) + ' Share online</button></div></div>';
}
function dkEnsure(l, done) {
  const key = dkKey(l); if (DK.cache[key]) { done(DK.cache[key]); return; }
  dkBuild(l).then(done).catch(function () { A.toast('The presentation could not be built here. Try again.'); if (A.S.modal && A.S.modal.type === 'deck') A.closeModal(); });
}
A.ACT['deck-open'] = function (t) {
  const l = findListing(t.dataset.id); if (!l) return;
  const ready = !!DK.cache[dkKey(l)];
  A.openModal('deck', { id: String(l.id), i: 0, ready: ready });
  if (!ready) dkEnsure(l, function () { const m = A.S.modal; if (m && m.type === 'deck' && m.data.id === String(l.id)) { setTimeout(function () { if (A.S.modal === m) { m.data.ready = true; A.render(false); } }, 700); } });
};
A.ACT['deck-go'] = function (t) {
  const m = A.S.modal; if (!m || m.type !== 'deck') return; const l = findListing(m.data.id), n = DK.cache[dkKey(l)].length;
  m.data.i = ((parseInt(t.dataset.i, 10) % n) + n) % n; m.data.key = t.dataset.k || ''; A.render(false);
  const f = document.querySelector('.lb [data-k="' + m.data.key + '"]'); if (f) f.focus({ preventScroll: true });
};
document.addEventListener('keydown', function (e) {
  const m = A.S && A.S.modal; if (!m || m.type !== 'deck' || !m.data.ready || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
  const l = findListing(m.data.id), n = DK.cache[dkKey(l)].length; m.data.i = (m.data.i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n; m.data.key = e.key === 'ArrowRight' ? 'next' : 'prev'; e.preventDefault(); A.render(false);
  const f = document.querySelector('.lb [data-k="' + m.data.key + '"]'); if (f) f.focus({ preventScroll: true });
});
A.modals.deck = function (d) {
  const l = findListing(d.id); if (!l) return { html: '<h3 id="mtitle">Presentation</h3><p>This listing is not available.</p>', wide: true };
  const pages = DK.cache[dkKey(l)];
  if (!d.ready || !pages) return { wide: true, html: '<div class="lb"><h3 id="mtitle">' + esc(l.name) + '</h3><div class="lb-sub">MyHuntingLand AI is building the presentation</div><div class="deck-wait" role="status"><div class="dw-bar"><span></span></div><ul><li>Reading the listing details</li><li>Choosing photos and writing the slides</li><li>Laying out the pages</li></ul></div></div>' };
  const n = pages.length, i = Math.max(0, Math.min(n - 1, d.i || 0)), cur = pages[i];
  const thumbs = pages.map(function (p, k) { return '<button type="button" class="lb-th deck-th' + (k === i ? ' on' : '') + '" data-act="deck-go" data-i="' + k + '" data-k="t' + k + '" aria-label="Go to page ' + (k + 1) + ': ' + esc(p.cap) + '" aria-pressed="' + (k === i) + '"><img src="' + p.url + '" alt=""></button>'; }).join('');
  return { wide: true, html: '<div class="lb"><div class="deck-top"><div><h3 id="mtitle">' + esc(l.name) + ': presentation</h3><div class="lb-sub">Page ' + (i + 1) + ' of ' + n + ' · ' + esc(cur.cap) + '</div></div>' +
    '<div class="row row-wrap deck-acts"><button type="button" class="btn btn-primary" data-act="deck-download" data-id="' + l.id + '">' + ic('download', 16) + ' Download PDF</button><button type="button" class="btn" data-act="deck-print" data-id="' + l.id + '">' + ic('print', 16) + ' Print</button><button type="button" class="btn" data-act="deck-share" data-id="' + l.id + '">' + ic('share', 16) + ' Share online</button></div></div>' +
    '<div class="lb-main deck-main" aria-live="polite"><img src="' + cur.url + '" alt="Presentation page ' + (i + 1) + ': ' + esc(cur.cap) + '">' +
    '<button type="button" class="lb-arrow l" data-act="deck-go" data-i="' + (i - 1) + '" data-k="prev" aria-label="Previous page">' + ic('back', 22) + '</button>' +
    '<button type="button" class="lb-arrow r" data-act="deck-go" data-i="' + (i + 1) + '" data-k="next" aria-label="Next page"><span style="display:inline-block;transform:scaleX(-1)">' + ic('back', 22) + '</span></button></div>' +
    '<div class="lb-thumbs" role="group" aria-label="All pages">' + thumbs + '</div></div>' };
};

/* ---------- download, print, share ---------- */
A.ACT['deck-download'] = function (t) {
  const l = findListing(t.dataset.id); if (!l) return; A.toast('Building the PDF…');
  dkEnsure(l, function (pages) {
    try {
      const blob = dkPdf(pages), url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = 'MyHuntingLand-' + dkSlug(l) + '.pdf'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000); A.toast('Downloaded ' + a.download);
    } catch (e) { A.toast('The PDF could not be saved here. Use Print, then choose Save as PDF.'); }
  });
};
A.ACT['deck-print'] = function (t) {
  const l = findListing(t.dataset.id); if (!l) return;
  dkEnsure(l, function (pages) {
    let box = document.getElementById('deck-print'); if (box) box.remove();
    box = document.createElement('div'); box.id = 'deck-print'; box.innerHTML = pages.map(function (p) { return '<img src="' + p.url + '" alt="">'; }).join(''); document.body.appendChild(box);
    document.body.classList.add('printing-deck');
    const done = function () { document.body.classList.remove('printing-deck'); const b = document.getElementById('deck-print'); if (b) b.remove(); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    const imgs = [].slice.call(box.querySelectorAll('img')); Promise.all(imgs.map(function (im) { return im.decode ? im.decode().catch(function () { }) : null; })).then(function () { setTimeout(function () { try { window.print(); } catch (e) { done(); } }, 60); });
  });
};
A.ACT['deck-share'] = function (t) {
  const l = findListing(t.dataset.id); if (!l) return; dkEnsure(l, function () { });
  A.openModal('deckshare', { id: String(l.id) });
};
A.modals.deckshare = function (d) {
  const l = findListing(d.id), link = dkLink(l), subj = 'Hunting lease: ' + l.name, body = 'Take a look at ' + l.name + ' (' + l.town + ', ' + dkCounty(l) + ' County) on MyHuntingLand: ' + link;
  return { html: '<h3 id="mtitle">Share the presentation online</h3><p class="muted">Anyone with this link can view the presentation for ' + esc(l.name) + '. It always shows the latest version of the listing.</p>' +
    '<div class="field"><label class="f" for="dkLink">Link</label><div class="row"><input id="dkLink" type="text" readonly value="' + esc(link) + '" style="flex:1"><button type="button" class="btn btn-primary" data-act="deck-copy">' + ic('copy', 16) + ' Copy link</button></div></div>' +
    '<div class="row row-wrap mt12"><a class="btn" href="mailto:?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body) + '">' + ic('mail', 16) + ' Email</a><a class="btn" href="sms:?&body=' + encodeURIComponent(body) + '">' + ic('chat', 16) + ' Text message</a>' +
    '<button type="button" class="btn" data-act="deck-download" data-id="' + l.id + '">' + ic('download', 16) + ' Download PDF</button></div>' +
    '<div class="note note-blue mt16">' + ic('info', 18) + '<span>This is a sample link for the prototype and does not open a live page. In the live product the link opens the presentation on MyHuntingLand, and the manager can turn sharing off.</span></div>' +
    '<div class="row mt16"><button type="button" class="btn" data-act="close-modal">Done</button></div>' };
};
A.ACT['deck-copy'] = function () {
  const el = document.getElementById('dkLink'); if (!el) return; el.select();
  const ok = function () { A.toast('Link copied.'); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(el.value).then(ok).catch(function () { try { document.execCommand('copy'); ok(); } catch (e) { A.toast('Press Ctrl+C to copy the link.'); } });
  else { try { document.execCommand('copy'); ok(); } catch (e) { A.toast('Press Ctrl+C to copy the link.'); } }
};
