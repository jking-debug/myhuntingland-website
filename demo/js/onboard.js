/* Ranch registration for lease managers, the managers landing page, the AI-listing handoff, and Billing.
   Revenue model (all figures are placeholders to be decided): hunters and members pay a subscription plan with add-on credits; property managers pay a monthly plan plus a yearly success fee.
   MyHuntingLand is paid by ranch managers: a monthly plan to manage the property, plus a yearly success fee on dues for members found through the marketplace. */

const PRICING = {
  planName: 'Lease manager plan', month: 25, trialDays: 0,
  placementPct: 10,            // percent of first-season dues, for hunters found on MyHuntingLand (non-circumvention agreement)
  placementRenewalPct: 5,      // percent of each renewal season's dues, for those same hunters
  agentSharePct: 50,           // share of the placement fee paid to the MyHuntingLand agent who brought the hunter
  agentHoldDays: 30,           // days after dues are collected before an agent commission is payable
  dayPct: 10,                  // percent of each day hunt, taken from the guide's payout
  featLease: 49,               // Featured Listing for a lease, dollars per 30 days (placeholder)
  featDay: 29,                 // Featured Day Hunt, dollars per 30 days (placeholder)
  featSlots: 3,                // featured spots per county, per type, so a featured spot stays worth something
  notes: 'Placeholder pricing for the prototype. Final numbers are a business decision.'
};
const EXO_LIST = ['Axis deer', 'Blackbuck antelope', 'Aoudad', 'Nilgai', 'Gemsbok', 'Fallow deer', 'Sika deer', 'Red stag', 'Scimitar oryx', 'Texas dall sheep'];
const FENCES = ['Low fence', 'High fence', 'Mixed fence'];
const REG_STEPS = ['Property', 'Game and amenities', 'Lease program', 'Review'];
const HOME_KINDS = ['None', 'Lodge', 'Cabin', 'House', 'Bunkhouse', 'RV pad only'];
const fee$ = function (n) { return money(n); };

function newReg() {
  return { step: 0, name: '', email: '', phone: '', role: 'Owner', ranch: '', county: '', town: '', drive: '', driveMin: '', mgr: 'self', mgrName: '', mgrEmail: '', mgrPhone: '', cityIsTown: false, cityAsk: false, cityCheckedFor: '', checking: false, city: '', cityMiles: '', cityMin: '', acres: '', quick: '', files: [], filled: '',
    species: [], exotics: [], exoticsAsk: '', fence: 'Low fence', amen: [], amenCustom: [], speciesOther: false, speciesCustom: [], exoticsOther: false, exoticsCustom: [], season: '', homeKind: 'None', sleeps: 6, photos: [0, 1, 2],
    offer: 'annual', leaseTerm: 'annual', seasonName: 'General deer season', seasonDates: '', seasonal: false, day: false, existing: 0, open: 2, price: 4200, leaseMin: 1, leaseMax: 0, group: 4,
    guests: 'family', agree: false, err: '' };
}
function reg() { if (!A.S.reg) A.S.reg = newReg(); return A.S.reg; }
const countyNames = function () { return Object.keys(TX_PATHS).sort(); };

/* ---------- quick fill: reads pasted text with simple matching (production would use AI) ---------- */
const QF_GAME = [[/white-?tail|\bdeer\b/i, 'Whitetail'], [/mule deer/i, 'Mule deer'], [/turkey/i, 'Turkey'], [/dove/i, 'Dove'], [/duck|waterfowl/i, 'Duck'], [/quail/i, 'Quail'], [/\bhogs?\b|feral pig/i, 'Hog'], [/javelina/i, 'Javelina'], [/bobcat/i, 'Bobcat'], [/coyote|predator/i, 'Coyote'], [/alligator|gator/i, 'Alligator']];
const QF_AMEN = [[/lodge|cabin|bunkhouse|house/i, 'Lodge'], [/\brv\b|hookup/i, 'RV hookups'], [/electric|power/i, 'Electricity'], [/\b(water|well)\b/i, 'Water'], [/\bpool\b/i, 'Pool']];
function quickFill(text) {
  const R = reg(), got = [], t = text || '';
  let m = t.match(/([\d,]{3,6})\s*(?:\+|-)?\s*(?:acres|acre|ac\b)/i); if (m) { R.acres = String(parseInt(m[1].replace(/,/g, ''), 10)); got.push(R.acres + ' acres'); }
  const low = t.toLowerCase(), cn = countyNames().filter(function (c) { return low.indexOf(c.toLowerCase() + ' county') >= 0; })[0];
  if (cn) { R.county = cn; got.push(cn + ' County'); }
  m = t.match(/\bnear\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/); if (m) { R.town = m[1]; got.push('near ' + m[1]); }
  m = t.match(/\b(\d{1,3})\s*(?:miles?|mi)\b(?:\s+(?:north|south|east|west|northeast|northwest|southeast|southwest))?\s+(?:of|from|outside)\b/i); if (m) { R.driveMin = Math.max(5, Math.round(parseInt(m[1], 10) / 45 * 60 / 5) * 5); got.push(m[1] + ' miles from town'); }
  const sp = QF_GAME.filter(function (g) { return g[0].test(t); }).map(function (g) { return g[1]; }); if (sp.length) { R.species = sp.filter(function (x, i) { return sp.indexOf(x) === i; }); got.push(R.species.length + ' game species'); }
  const ex = EXO_LIST.filter(function (x) { return low.indexOf(x.toLowerCase().split(' ')[0]) >= 0 && (low.indexOf(x.toLowerCase()) >= 0 || x.split(' ').length === 1); }); if (ex.length) { R.exotics = ex; got.push(ex.length + ' exotic species'); }
  const am = QF_AMEN.filter(function (a) { return a[0].test(t); }).map(function (a) { return a[1]; }); if (am.length) { R.amen = am; got.push(am.length + ' amenities'); }
  if (/high[- ]fence/i.test(t)) R.fence = 'High fence'; else if (/low[- ]fence|open range/i.test(t)) R.fence = 'Low fence';
  m = t.match(/\$\s?([\d,]{3,6})/); if (m) { R.price = parseInt(m[1].replace(/,/g, ''), 10); got.push(money(R.price) + ' price'); }
  m = t.match(/(\d{1,2})\s*(?:open|spots?|positions?|memberships?|openings?)/i); if (m) { R.open = Math.min(40, parseInt(m[1], 10)); got.push(R.open + ' open'); }
  if (/(lodge|cabin|bunkhouse)/i.test(t) && R.homeKind === 'None') R.homeKind = /cabin/i.test(t) ? 'Cabin' : /bunkhouse/i.test(t) ? 'Bunkhouse' : 'Lodge';
  R.filled = got.length ? 'Filled in: ' + got.join(', ') + '. Check each field before you continue.' : 'Nothing recognizable found. Add details such as acres, county, game and price, or fill the form by hand.';
}

/* ---------- field helpers ---------- */
const rgIn = function (id, label, k, val, type, ph, extra) { return '<div class="field"><label class="f" for="' + id + '">' + label + '</label><input id="' + id + '" type="' + (type || 'text') + '" value="' + esc(val) + '" data-inp="rg-in" data-k="' + k + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + (extra || '') + '></div>'; };
const REG_AMENITIES = AMENITIES.concat(['Walk-in freezer', 'Skinning shed', 'Shooting range']);
const rgChecks = function (k, list, sel) { return '<div class="rg-checks">' + list.map(function (x) { return '<label class="check"><input type="checkbox" data-chg="rg-chk" data-k="' + k + '" data-v="' + esc(x) + '"' + (sel.indexOf(x) >= 0 ? ' checked' : '') + '> ' + esc(k === 'amen' && x === 'Lodge' ? 'Housing' : gameLabel(x)) + '</label>'; }).join('') + '</div>'; };
const rgPick = function (label, k, opts, val) { return '<div class="field"><div class="f">' + label + '</div><div class="rg-pick" role="group" aria-label="' + label + '">' + opts.map(function (o) { return '<button type="button" data-act="rg-pick" data-k="' + k + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (String(val) === String(o[0])) + '">' + o[1] + '</button>'; }).join('') + '</div></div>'; };
A.ACT['rg-pick'] = function (t) {
  const R = reg(); R[t.dataset.k] = t.dataset.v; R.err = '';
  if (t.dataset.k === 'exoticsAsk' && t.dataset.v === 'no') { R.exotics = []; R.exoticsCustom = []; R.exoticsOther = false; }
  A.render(false);
};
const rgSel = function (id, label, k, opts, val) { return '<div class="field"><label class="f" for="' + id + '">' + label + '</label><select id="' + id + '" data-chg="rg-in" data-k="' + k + '">' + opts.map(function (o) { const v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (String(val) === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('') + '</select></div>'; };

A.CHG['rg-in'] = function (t) {
  const R = reg(), k = t.dataset.k; let v = t.value;
  if (['acres', 'drive', 'driveMin', 'cityMiles', 'cityMin', 'existing', 'open', 'price', 'leaseMin', 'leaseMax', 'group', 'sleeps'].indexOf(k) >= 0 && t.type !== 'text') { v = v === '' ? '' : Math.max(0, parseInt(v, 10) || 0); }
  R[k] = v; R.err = '';
  if (t.tagName === 'SELECT' || t.type === 'radio') A.render(false);
};
A.CHG['rg-chk'] = function (t) {
  const R = reg(), k = t.dataset.k, v = t.dataset.v, a = R[k], i = a.indexOf(v);
  if (t.checked && i < 0) a.push(v); else if (!t.checked && i >= 0) a.splice(i, 1);
  R.err = '';
};
A.CHG['rg-bool'] = function (t) { reg()[t.dataset.k] = t.checked; reg().err = ''; if (t.dataset.k !== 'agree') A.render(false); };
A.CHG['rg-quick'] = function (t) { reg().quick = t.value; };
function rgLinks(t) { return (String(t || '').match(/\bhttps?:\/\/[^\s<>"']+|\bwww\.[^\s<>"']+/gi) || []); }
function rgSize(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
A.rgAddFiles = function (list) {
  const R = reg(); R.files = R.files || [];
  const ok = /\.(pdf|pptx?|key|docx?|xlsx?|csv|png|jpe?g|heic|kmz?|zip)$/i; let n = 0, bad = 0;
  [].slice.call(list || []).forEach(function (f) {
    if (!(ok.test(f.name || '') || /^image\//.test(f.type || ''))) { bad++; return; }
    if (!R.files.some(function (x) { return x.name === f.name; })) { R.files.push({ name: f.name || 'photo', size: rgSize(f.size || 0) }); n++; } /* prototype: names only, nothing is uploaded */
  });
  if (bad && A.toast) A.toast(bad + ' file' + (bad > 1 ? 's were' : ' was') + ' not added. Use PDFs, presentations, spreadsheets, maps or photos.');
  A.render(false);
  return n;
};
A.CHG['rg-files'] = function (t) { A.rgAddFiles(t.files); t.value = ''; };
A.ACT['rg-file-del'] = function (t) { const R = reg(); (R.files || []).splice(+t.dataset.id, 1); A.render(false); };
A.ACT['rg-photo'] = function (t) { const R = reg(), i = +t.dataset.id, p = R.photos.indexOf(i); if (p >= 0) R.photos.splice(p, 1); else if (R.photos.length < 6) R.photos.push(i); A.render(false); };
A.ACT['rg-offer'] = function (t) { reg().offer = t.dataset.id; reg().err = ''; A.render(false); };

function validStep(n) {
  const R = reg();
  if (n === 0) {
    if (!R.name.trim()) return 'Add your name.';
    if (!/^\S+@\S+\.\S+$/.test(R.email.trim())) return 'Add a valid email so we can send your sign-in link.';
    if (!R.ranch.trim()) return 'Add your property name.';
    if (!R.county) return 'Choose the county.';
    if (!R.town.trim()) return 'Add the nearest town.';
    if (!(parseInt(R.driveMin, 10) > 0)) return 'Add the drive time to the nearest town, in minutes.';
    if (R.cityAsk && !R.cityIsTown && A.nrm(R.town) === R.cityCheckedFor) {
      if (!R.city.trim()) return 'Add the nearest city (a larger place, for example San Antonio).';
      if (!(parseInt(R.cityMin, 10) > 0)) return 'Add the drive time to that city, in minutes.';
    }
    if (!(parseInt(R.acres, 10) > 0)) return 'Add the acreage.';
  }
  if (n === 1 && !R.species.length) return 'Choose at least one game species so hunters can find you.';
  if (n === 2 && R.offer === 'annual') {
    if (!(parseInt(R.open, 10) > 0)) return 'Enter how many positions are open.';
    if (!(parseInt(R.price, 10) > 0)) return 'Enter the annual price per hunter.';
    if (R.leaseTerm === 'seasonal' && !R.seasonDates.trim()) return 'Add the season dates, for example Oct 2, 2027 to Jan 16, 2028.';
    if (R.leaseTerm === 'annual' && !(parseInt(R.leaseMin, 10) > 0)) return 'Choose the shortest lease you will offer.';
    if (R.leaseTerm === 'annual' && parseInt(R.leaseMax, 10) > 0 && parseInt(R.leaseMax, 10) < parseInt(R.leaseMin, 10)) return 'The longest lease cannot be shorter than the shortest.';
  }
  return '';
}
/* AI check: is the nearest town a city of 50,000 or more? If not, the form asks for the nearest city. */
A.cityCheck = function (R, onCity) {
  R.err = ''; R.checking = true; A.render(false);
  setTimeout(function () {
    R.checking = false; R.cityCheckedFor = A.nrm(R.town);
    if (A.isBigCity(R.town)) { R.cityIsTown = true; R.cityAsk = false; R.city = ''; R.cityMin = ''; R.cityMiles = ''; onCity(); return; }
    R.cityIsTown = false; R.cityAsk = true; const sg = A.suggestCity(R.town); if (sg && !R.city) { R.city = sg.name; R.cityMin = sg.min; }
    A.render(false); const box = document.querySelector('.rg-ask'); if (box && box.scrollIntoView) box.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, 900);
};
A.ACT['rg-next'] = function () {
  const R = reg(), e = validStep(R.step); if (e) { R.err = e; A.render(false); return; }
  if (R.checking) return;
  if (R.step === 0 && A.nrm(R.town) !== R.cityCheckedFor) { A.cityCheck(R, function () { R.step = 1; A.render(false); window.scrollTo(0, 0); }); return; }
  R.err = ''; R.step = Math.min(3, R.step + 1); A.render(false); window.scrollTo(0, 0);
};
A.ACT['rg-back'] = function () { const R = reg(); R.err = ''; if (R.step === 0) { A.go('manager-dashboard'); return; } R.step -= 1; A.render(false); window.scrollTo(0, 0); };
A.ACT['rg-edit'] = function (t) { reg().step = +t.dataset.id; A.render(false); window.scrollTo(0, 0); };
/* rg-start and rg-sample live in acctflow.js: registration only happens inside a paid account */

/* ---------- wizard screens ---------- */
function stepBar(i) {
  return '<ol class="rg-steps" aria-label="Registration steps">' + REG_STEPS.map(function (s, n) { return '<li class="' + (n === i ? 'on' : n < i ? 'done' : '') + '"' + (n === i ? ' aria-current="step"' : '') + '><span class="dot">' + (n < i ? ic('check', 14) : n + 1) + '</span><span class="lbl">' + s + '</span></li>'; }).join('') + '</ol>';
}
function regStep0(R) {
  const links = rgLinks(R.quick), files = R.files || [];
  const sum = (links.length ? links.length + ' link' + (links.length > 1 ? 's' : '') : '') + (links.length && files.length ? ' and ' : '') + (files.length ? files.length + ' file' + (files.length > 1 ? 's' : '') : '');
  return '<div class="card rg-quick"><div class="row"><span class="ico-sq">' + ic('file', 20) + '</span><div class="grow"><h3>Anything else that helps us understand your property</h3><p class="small muted mb0">Optional. Add links, PDFs, presentations, maps, photos or a few notes. We read everything you give us to understand the property and write a better listing. You can add more later.</p></div></div>' +
    '<label class="sr" for="rg-quick">Links and notes about your property</label><textarea id="rg-quick" rows="3" data-inp="rg-quick" placeholder="Paste links (your website, a Facebook page, an old ad, a map) or any notes you want us to know.">' + esc(R.quick) + '</textarea>' +
    '<div class="rg-drop" id="rg-drop"><span class="rg-drop-ic">' + ic('plus', 18) + '</span><div class="grow"><b>Drag and drop files here</b><span class="small muted"> or </span><label class="btn btn-sm rg-attach" for="rg-files">Choose files<input id="rg-files" type="file" multiple data-chg="rg-files" accept=".pdf,.ppt,.pptx,.key,.doc,.docx,.xls,.xlsx,.csv,.png,.jpg,.jpeg,.heic,.kml,.kmz,.zip" class="sr"></label><div class="small muted">PDFs, presentations, spreadsheets, maps and photos. You can also drop a link or paste a photo.</div></div>' + (sum ? '<span class="small ok-t" role="status">' + sum + ' added</span>' : '') + '</div>' +
    (files.length ? '<ul class="rg-files">' + files.map(function (f, i) { return '<li><span class="grow">' + ic('file', 15) + ' ' + esc(f.name) + ' <span class="muted small">' + esc(f.size) + '</span></span><button type="button" class="linkbtn" data-act="rg-file-del" data-id="' + i + '" aria-label="Remove ' + esc(f.name) + '">Remove</button></li>'; }).join('') + '</ul>' : '') + '</div>' +
    '<div class="card mt16"><h3>Your property</h3>' + rgIn('rg-ranch', 'Property name', 'ranch', R.ranch, 'text', 'Dos Arroyos Ranch') +
    '<div class="' + (A.regWho(R) === 'owner' ? 'grid2' : 'grid3') + '">' + countyPick(R.county) + rgIn('rg-acres', 'Acres', 'acres', R.acres, 'number', '', ' min="1" inputmode="numeric"') + (A.regWho(R) === 'owner' ? '' : rgSel('rg-role', 'Your role on this property', 'role', ['Property manager', 'Lease agent', 'Guide or outfitter'], R.role)) + '</div>' + A.whoBox(R) +
    (A.mgrBox ? A.mgrBox(R) : '') +
    '<div class="rg-near"><h4>How far is it from town?</h4>' +
    '<div class="grid2">' + rgIn('rg-town', 'Nearest town', 'town', R.town, 'text', 'Hebbronville') + rgIn('rg-drivemin', 'Drive time (minutes)', 'driveMin', R.driveMin, 'number', '20', ' min="1" inputmode="numeric"') + '</div>' +
    '<div class="small rg-near-sum" data-nearsum="town">' + (A.nearSum ? A.nearSum(R.driveMin) : '') + '</div>' +
    (R.cityAsk && !R.cityIsTown && A.nrm(R.town) === R.cityCheckedFor ? '<div class="rg-ask" role="status"><div class="rg-ask-h">' + ic('spark', 16) + ' <strong>' + esc(R.town.trim()) + ' looks like a smaller town</strong> (under about 50,000 people). How far is the nearest city?</div>' +
      '<div class="grid2">' + rgIn('rg-city', 'Nearest city', 'city', R.city, 'text', 'San Antonio') + rgIn('rg-citymin', 'Drive time (minutes)', 'cityMin', R.cityMin, 'number', '90', ' min="1" inputmode="numeric"') + '</div><div class="small rg-near-sum" data-nearsum="city">' + (A.nearSum ? A.nearSum(R.cityMin) : '') + '</div></div>' : '') + '</div></div>';
}
const AMEN_IDEAS = ['Covered pavilion', 'Fire pit', 'Outdoor kitchen', 'Gun safe', 'Dog kennels', 'Shooting bench', 'Wi-Fi or cell booster', 'Washer and dryer', 'Camp sites', 'Generator', 'Shower house', 'Boat ramp'];
function amenIdeas(R) {
  const taken = REG_AMENITIES.concat(R.amenCustom || []).map(function (x) { return x.toLowerCase(); });
  return AMEN_IDEAS.filter(function (x) { return taken.indexOf(x.toLowerCase()) < 0; }).slice(0, 5);
}
function amenOther(R) {
  const list = R.amenCustom || [], ideas = amenIdeas(R);
  return '<div class="rg-other mt8"><label class="f" for="rg-amen-other">Something else? Add your own</label><div class="row" style="gap:8px"><input id="rg-amen-other" type="text" maxlength="40" autocomplete="off" placeholder="' + esc(ideas.slice(0, 3).join(', ') + '...') + '" style="flex:1"><button type="button" class="btn" data-act="rg-amen-add">' + ic('plus', 16) + ' Add</button></div>' +
    (ideas.length ? '<div class="small muted mt8">Popular add-ons: ' + ideas.map(function (x) { return '<button type="button" class="chip chip-plain" data-act="rg-amen-quick" data-v="' + esc(x) + '">+ ' + esc(x) + '</button>'; }).join(' ') + '</div>' : '') +
    (list.length ? '<div class="chips mt8">' + list.map(function (a, i) { return '<span class="chip chip-plain">' + esc(a) + ' <button type="button" class="linkbtn" data-act="rg-amen-del" data-id="' + i + '" aria-label="Remove ' + esc(a) + '">×</button></span>'; }).join('') + '</div>' : '') + '</div>';
}
A.ACT['rg-amen-quick'] = function (t) { const el = document.getElementById('rg-amen-other'); if (el) { el.value = t.dataset.v; A.ACT['rg-amen-add'](); } };
A.ACT['rg-amen-add'] = function () {
  const R = reg(), el = document.getElementById('rg-amen-other'); let v = el ? String(el.value || '').replace(/[<>"&]/g, '').replace(/\s+/g, ' ').trim() : '';
  if (!v) { A.toast('Type the amenity first, like “Skinning shed”.'); return; }
  v = v.charAt(0).toUpperCase() + v.slice(1);
  if (!R.amenCustom) R.amenCustom = [];
  const has = function (a) { return a.toLowerCase() === v.toLowerCase(); };
  if (REG_AMENITIES.some(has) || R.amenCustom.some(has)) { A.toast(v + ' is already on your list.'); if (el) el.value = ''; return; }
  if (R.amenCustom.length >= 12) { A.toast('That is plenty. You can add more later in Property updates.'); return; }
  R.amenCustom.push(v); R.amen.push(v); A.render(false);
  const n = document.getElementById('rg-amen-other'); if (n) n.focus();
};
A.ACT['rg-amen-del'] = function (t) { const R = reg(), i = +t.dataset.id, v = (R.amenCustom || [])[i]; if (v == null) return; R.amenCustom.splice(i, 1); R.amen = R.amen.filter(function (a) { return a !== v; }); A.render(false); };
document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.id === 'rg-amen-other') { e.preventDefault(); A.ACT['rg-amen-add'](); } });

/* "Other" for game and exotics: tick Other, type what else is there, Add. Chips can be removed. */
function otherBox(R, k, label, ph) {
  const on = !!R[k + 'Other'], list = R[k + 'Custom'] || [];
  return '<div class="rg-other mt8"><label class="check"><input type="checkbox" data-chg="rg-oth" data-k="' + k + '"' + (on ? ' checked' : '') + '> Other</label>' + (on ?
    '<div class="row mt8" style="gap:8px"><input id="rg-oth-' + k + '" type="text" maxlength="40" autocomplete="off" placeholder="' + esc(ph) + '" aria-label="' + esc(label) + '" style="flex:1"><button type="button" class="btn" data-act="rg-oth-add" data-k="' + k + '">' + ic('plus', 16) + ' Add</button></div>' +
    (list.length ? '<div class="chips mt8">' + list.map(function (a, i) { return '<span class="chip chip-plain">' + esc(a) + ' <button type="button" class="linkbtn" data-act="rg-oth-del" data-k="' + k + '" data-id="' + i + '" aria-label="Remove ' + esc(a) + '">×</button></span>'; }).join('') + '</div>' : '') : '') + '</div>';
}
A.CHG['rg-oth'] = function (t) {
  const R = reg(), k = t.dataset.k; R[k + 'Other'] = t.checked;
  if (!t.checked) { const gone = R[k + 'Custom'] || []; R[k] = R[k].filter(function (x) { return gone.indexOf(x) < 0; }); R[k + 'Custom'] = []; }
  A.render(false); const n = document.getElementById('rg-oth-' + k); if (n) n.focus();
};
A.ACT['rg-oth-add'] = function (t) {
  const R = reg(), k = t.dataset.k, el = document.getElementById('rg-oth-' + k);
  const raw = el ? String(el.value || '').replace(/[<>"&]/g, '') : '';
  const parts = raw.split(/[,;\n]+/).map(function (x) { return x.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
  if (!parts.length) { A.toast('Type what else is there first, like “Pheasant”.'); return; }
  if (!R[k + 'Custom']) R[k + 'Custom'] = [];
  const known = (k === 'species' ? SPECIES : EXO_LIST), seen = function (v) { const l = v.toLowerCase(); return known.concat(R[k + 'Custom']).some(function (a) { return a.toLowerCase() === l || gameLabel(a).toLowerCase() === l; }); };
  let dup = 0;
  parts.forEach(function (v) {
    v = v.charAt(0).toUpperCase() + v.slice(1);
    if (seen(v)) { dup++; return; }
    if (R[k + 'Custom'].length >= 10) return;
    R[k + 'Custom'].push(v); R[k].push(v);
  });
  if (dup) A.toast(dup === 1 ? 'That one is already on your list.' : 'Some of those are already on your list.');
  R.err = ''; A.render(false); const n = document.getElementById('rg-oth-' + k); if (n) n.focus();
};
A.ACT['rg-oth-del'] = function (t) { const R = reg(), k = t.dataset.k, i = +t.dataset.id, v = (R[k + 'Custom'] || [])[i]; if (v == null) return; R[k + 'Custom'].splice(i, 1); R[k] = R[k].filter(function (x) { return x !== v; }); A.render(false); };
document.addEventListener('keydown', function (e) { const id = e.target && e.target.id; if (e.key === 'Enter' && id && id.indexOf('rg-oth-') === 0) { e.preventDefault(); A.ACT['rg-oth-add']({ dataset: { k: id.slice(7) } }); } });
/* exotics stay tucked away until someone says they have them, so the page stays short for most properties */
function exoBlock(R) {
  const val = R.exoticsAsk || (R.exotics.length ? 'yes' : '');
  return '<div class="mt16">' + rgPick('Any exotics on the property? (optional)', 'exoticsAsk', [['yes', 'Yes, add exotics'], ['no', 'No exotics']], val) + '</div>' +
    (val === 'yes' ? '<h4 class="mt16">Exotics on the property</h4>' + rgChecks('exotics', EXO_LIST, R.exotics) + otherBox(R, 'exotics', 'Other exotic', 'Eland, addax, ibex...') : '');
}
function regStep1(R) {
  const photos = [0, 1, 2, 3, 4, 5].map(function (i) { const p = R.photos.indexOf(i); return '<button type="button" data-act="rg-photo" data-id="' + i + '" aria-pressed="' + (p >= 0) + '" aria-label="Sample photo ' + (i + 1) + (p >= 0 ? ', selected' : '') + '">' + scene(i + 3, GEN_KINDS[i], { label: '' }) + (p >= 0 ? '<span class="pos">' + (p + 1) + '</span>' : '') + '</button>'; }).join('');
  return '<div class="card"><h3>Game on the property</h3><p class="small muted">Hunters filter by these, so list what is really there.</p>' + rgChecks('species', SPECIES, R.species) + otherBox(R, 'species', 'Other game', 'Pheasant, rabbit, squirrel...') +
    exoBlock(R) + '</div>' +
    '<div class="card mt16"><h3>The property</h3><div class="grid2">' + rgPick('Fencing', 'fence', FENCES.map(function (x) { return [x, x]; }), R.fence) + rgPick('Hunting season', 'leaseTerm', [['annual', 'Annual (year-round)'], ['seasonal', 'Seasonal']], R.leaseTerm) + '</div>' +
      (R.leaseTerm === 'seasonal' ? rgIn('rg-season', 'Which season? List the dates or time of year', 'season', R.season, 'text', 'Oct 2 to Jan 16, or Archery through spring turkey, Oct to Apr') + '<p class="small muted" style="margin:-6px 0 8px">Be specific. Hunters read this on your listing, so include the dates or months.</p>' : '') +
    '<h4>Amenities</h4>' + rgChecks('amen', REG_AMENITIES, R.amen) + amenOther(R) +
    '<div class="grid2 mt16">' + rgSel('rg-home', 'Home or lodge on the property', 'homeKind', HOME_KINDS, R.homeKind) + (R.homeKind !== 'None' && R.homeKind !== 'RV pad only' ? rgIn('rg-sleeps', 'Sleeps', 'sleeps', R.sleeps, 'number', '', ' min="1"') : '<div></div>') + '</div></div>' +
    '<div class="card mt16"><div class="row between"><h3>Photos</h3><span class="small muted">' + R.photos.length + ' of 6 chosen</span></div><p class="small muted">Prototype shows sample images. In the real product you upload from your phone or computer. When you register, AI looks at each photo for amenities and features worth highlighting, and suggests the best order.</p><div class="thumbs mt8">' + photos + '</div></div>';
}
function offerCard(id, title, sub, R) {
  return '<button type="button" class="rg-offer" data-act="rg-offer" data-id="' + id + '" aria-pressed="' + (R.offer === id) + '"><strong>' + title + '</strong><span class="small muted">' + sub + '</span></button>';
}
function regStep2(R) {
  const yes = R.offer === 'annual', seas = yes && R.leaseTerm === 'seasonal';
  return '<div class="card"><h3>What would you like to do first?</h3><div class="rg-offers">' +
    offerCard('annual', 'Fill open lease positions', 'You have memberships to fill. We write the listing and hunters apply.', R) +
    offerCard('none', 'Just set up my land', 'Set up the property, hunters and dues first. Create a listing whenever you are ready.', R) + '</div>' +
    '<div class="row row-wrap mt16"><label class="check"><input type="checkbox" data-chg="rg-bool" data-k="seasonal"' + (R.seasonal ? ' checked' : '') + '> I also lease by the season</label><label class="check"><input type="checkbox" data-chg="rg-bool" data-k="day"' + (R.day ? ' checked' : '') + '> I also sell day hunts</label></div>' +
    (R.seasonal || R.day ? '<p class="small muted mt8">' + (R.seasonal ? 'Seasonal leases ' : '') + (R.seasonal && R.day ? 'and ' : '') + (R.day ? 'day hunts ' : '') + 'are set up from your manager portal after registration, so this stays quick.</p>' : '') + '</div>' +
    '<div class="card mt16"><h3>Your lease program</h3>' + (yes ? '<div class="grid2">' + rgSel('rg-term', 'Type of lease', 'leaseTerm', [['annual', 'Annual lease'], ['seasonal', 'Seasonal lease (one hunting season)']], R.leaseTerm) + '<div></div></div>' : '') +
    '<div class="grid2">' + rgIn('rg-existing', 'Hunters you already have', 'existing', R.existing, 'number', '', ' min="0"') + (yes ? rgIn('rg-open', 'Open positions now', 'open', R.open, 'number', '', ' min="1"') : '<div></div>') + '</div>' +
    (yes ? '<div class="grid2">' + rgIn('rg-price', seas ? 'Price per hunter for the season ($)' : 'Annual price per hunter ($)', 'price', R.price, 'number', '', ' min="0" step="50"') + rgSel('rg-guests', 'Who can hunters bring?', 'guests', GUEST_POLICIES.map(function (p) { return [p.id, p.label]; }), R.guests) + '</div>' +
      (seas ? '<div class="grid2">' + rgSel('rg-sname', 'Season', 'seasonName', ['Archery season', 'General deer season', 'Late general season', 'Spring turkey season', 'Dove and quail season', 'Full fall season'], R.seasonName) + rgIn('rg-sdates', 'Season dates', 'seasonDates', R.seasonDates, 'text', 'Oct 2, 2027 to Jan 16, 2028') + '</div>' :
      '<div class="grid2">' + rgSel('rg-lmin', 'Shortest lease (required)', 'leaseMin', [1, 2, 3, 5].map(function (n) { return [n, n + (n === 1 ? ' year' : ' years')]; }), R.leaseMin) + rgSel('rg-lmax', 'Longest lease (optional)', 'leaseMax', [[0, 'No maximum']].concat([1, 2, 3, 5, 10].map(function (n) { return [n, n + (n === 1 ? ' year' : ' years')]; })), R.leaseMax) + '</div>') : '<p class="small muted">You can set price, season or lease length, and group size later when you create a listing.</p>') + '</div>';
}
function planBox(compact) {
  return '<div class="plan' + (compact ? ' plan-c' : '') + '"><div class="plan-h"><div><strong>' + PRICING.planName + '</strong><div class="small muted">Includes your listing, the AI listing writer and the full manager portal.</div></div><div class="plan-p"><b>' + money(PRICING.month) + '</b><span>/ month per property to manage it</span></div></div>' +
    '<ul class="plan-l"><li>' + ic('check', 15) + '<span><strong>One plan per property.</strong> ' + money(PRICING.month) + ' a month covers your listing, the AI listing writer and managing the property in the portal.</span></li><li>' + ic('check', 15) + '<span>Unlimited hunters, dues, rosters, work days, harvest logs and documents</span></li><li>' + ic('check', 15) + '<span><strong>' + PRICING.placementPct + '% success fee on first-season dues, then ' + PRICING.placementRenewalPct + '% each renewal,</strong> for each hunter or group found through MyHuntingLand. We have an agreement with you that hunters found here stay on MyHuntingLand billing. Hunters you invite yourself are free of fees.</span></li><li>' + ic('check', 15) + '<span>Day hunts: ' + PRICING.dayPct + '% platform fee, taken from the guide\'s payout.</span></li></ul>' +
    '<div class="plan-free">' + ic('users', 18) + '<span><strong>Hunters pay their own way.</strong> Summaries are free and they can open 3 full listings free. Then a plan unlocks every listing, includes 5 contacts a month and the hunter portal, and extra contacts are $5 credits.</span></div></div>';
}
function reviewRow(label, val, step) { return '<div class="rv-row"><span class="rv-k">' + label + '</span><span class="rv-v">' + val + '</span><button type="button" class="btn btn-ghost btn-sm" data-act="rg-edit" data-id="' + step + '">Edit</button></div>'; }
function regStep3(R) {
  const yes = R.offer === 'annual';
  return '<div class="card"><h3>Check your details</h3>' +
    reviewRow('Property', esc(R.ranch) + ' · ' + esc(R.town) + ', ' + esc(R.county) + ' County · ' + (A.nearLine ? esc(A.nearLine(R)) + ' · ' : '') + Number(R.acres).toLocaleString('en-US') + ' acres', 0) +
    ((R.files && R.files.length) || rgLinks(R.quick).length || String(R.quick || '').trim() ? reviewRow('Extra information', ((R.files || []).length ? R.files.length + ' file' + (R.files.length > 1 ? 's' : '') : '') + ((R.files || []).length && rgLinks(R.quick).length ? ', ' : '') + (rgLinks(R.quick).length ? rgLinks(R.quick).length + ' link' + (rgLinks(R.quick).length > 1 ? 's' : '') : '') + (String(R.quick || '').trim() && !(R.files || []).length && !rgLinks(R.quick).length ? 'Notes added' : ''), 0) : '') +
    reviewRow('Game', R.species.map(gameLabel).join(', ') + (R.exotics.length ? ' · exotics: ' + R.exotics.join(', ') : ''), 1) +
    reviewRow('Amenities', esc(R.fence) + (R.homeKind !== 'None' ? ' · ' + esc(R.homeKind) : '') + (R.amen.length ? ' · ' + R.amen.join(', ') : '') + ' · ' + R.photos.length + ' photos', 1) +
    reviewRow('Lease program', yes ? R.open + ' open of ' + (parseInt(R.existing, 10) + parseInt(R.open, 10)) + ' · ' + (R.leaseTerm === 'seasonal' ? money(R.price) + ' per hunter · ' + esc(R.seasonName) + ', ' + esc(R.seasonDates) : money(R.price) + ' per year · ' + (parseInt(R.leaseMax, 10) > 0 ? R.leaseMin + ' to ' + R.leaseMax + ' years' : R.leaseMin + (parseInt(R.leaseMin, 10) === 1 ? ' year' : ' years') + ' or longer')) + ' · groups up to ' + R.group : 'Register only. No listing yet.', 2) + '</div>' +
    '<div class="card mt16"><h4>What happens next</h4><ol class="rg-next"><li>Your property is saved to your account and your manager portal opens.</li>' + (yes ? '<li>We take you straight to <strong>AI Listing</strong>. You choose how many hunters you want and check the details that matter. AI writes the listing from everything you entered here, so nothing is retyped.</li><li>You review and edit the draft, then approve it and publish it to the marketplace.</li>' : '<li>Invite your hunters so dues and rosters work. You can build a listing any time from AI Listing.</li>') + '<li>Hunters and groups apply. You approve and the agreement goes out for e-signature.</li></ol></div>';
}
function viewRegister() {
  const R = reg(), body = [regStep0, regStep1, regStep2, regStep3][R.step](R), first = !(A.S.acct && A.S.acct.registered) && !A.S.addingRanch;
  return '<div class="rg" id="main"><div class="rg-head"><h1>' + (A.S.addingRanch ? 'Add a property' : 'Register your property') + '</h1><p class="muted">About five minutes. It is saved to your account and you can change everything later.</p></div>' + stepBar(R.step) +
    '<h2 class="sr">Registration form, step ' + (R.step + 1) + ' of 4</h2><div class="rg-body">' + body + '</div>' + (R.err ? '<div class="note note-bad mt16" role="alert">' + ic('x', 16) + '<span>' + esc(R.err) + '</span></div>' : '') +
    '<div class="rg-foot">' + (R.step === 0 && first ? '' : '<button type="button" class="btn" data-act="rg-back">' + ic('back', 16) + ' ' + (R.step === 0 ? 'Cancel' : 'Back') + '</button>') + '<span class="sp"></span>' +
    (R.step < 3 ? (R.checking ? '<button type="button" class="btn btn-primary" disabled aria-live="polite">Checking ' + esc(R.town.trim()) + '...</button>' : '<button type="button" class="btn btn-primary" data-act="rg-next">Continue</button>') : '<button type="button" class="btn btn-yellow" data-act="rg-finish">Save property and write my listing ' + ic('arrow', 16) + '</button>') + '</div></div>';
}

/* ---------- create the ranch (the "database record") and the manager's account ---------- */
A.ACT['rg-finish'] = function () {
  const R = reg(), e = validStep(3) || validStep(0) || validStep(1) || validStep(2); if (e) { R.err = e; A.render(false); return; }
  ['name', 'email', 'phone', 'ranch', 'town', 'seasonDates', 'quick', 'role', 'season'].forEach(function (k) { if (typeof R[k] === 'string') R[k] = R[k].replace(/[<>"&]/g, '').trim(); });
  const open = R.offer === 'annual' ? parseInt(R.open, 10) : 0, existing = parseInt(R.existing, 10) || 0;
  const c = TX_CENTERS[R.county] || [483, 662], town = R.town.trim();
  TOWNS[town] = TOWNS[town] || { county: R.county, lat: +(36.5 - c[1] / 750 * 10.7).toFixed(2), lon: +(-106.6 + c[0] / 800 * 13.1).toFixed(2) };
  const home = R.homeKind === 'None' ? null : { kind: R.homeKind, sleeps: parseInt(R.sleeps, 10) || 6, baths: 1, note: R.homeKind + ' on the property.' };
  const g = GUEST_POLICIES.filter(function (p) { return p.id === R.guests; })[0] ? { policy: R.guests, present: false, hunt: R.guests === 'yes', fee: 0, max: 2, note: '' } : { policy: 'no' };
  const s = SEED(); s.reg = null; s.fresh = true;
  s.members = []; s.apps = [];
  ['visits', 'checkins', 'checkLog', 'workdays', 'guests', 'harvests', 'expenses', 'cleanings', 'dayBookings', 'outbox'].forEach(function (k) { if (Array.isArray(s[k])) s[k] = []; });
  s.gb = {}; if (s.notifs) s.notifs.manager = [];
  s.ranch = { sources: { notes: String(R.quick || '').replace(/[<>]/g, ''), links: rgLinks(R.quick), files: (R.files || []).slice() }, name: R.ranch.trim(), town: town, drive: parseInt(R.drive, 10) || 0, driveMin: parseInt(R.driveMin, 10) || 0, cityIsTown: !!R.cityIsTown, city: R.cityIsTown ? '' : R.city.trim(), cityMiles: parseInt(R.cityMiles, 10) || 0, cityMin: R.cityIsTown ? 0 : (parseInt(R.cityMin, 10) || 0), county: R.county, acres: parseInt(R.acres, 10), capacity: existing + open, open: open, existing: existing,
    species: R.species.slice(), exotics: R.exotics.slice(), amen: R.amen.filter(function (x) { return !(home && x === 'Lodge'); }).concat(home ? [home.kind + ' (sleeps ' + home.sleeps + ')'] : []), amenFilter: R.amen.slice(), fence: R.fence, season: R.season, photos: R.photos.length, price: parseInt(R.price, 10) || 4200,
    home: home, guests: g, lease: { min: parseInt(R.leaseMin, 10), max: parseInt(R.leaseMax, 10) > 0 ? parseInt(R.leaseMax, 10) : null, group: parseInt(R.open, 10) || 1, note: '' }, manager: R.name.trim(), email: R.email.trim(), phone: R.phone, role: R.role,
    wants: { seasonal: R.seasonal, day: R.day }, term: R.offer === 'annual' ? R.leaseTerm : 'annual', sz: { name: R.seasonName, dates: R.seasonDates } };
  s.published = false; s.draft = null; s.fees = []; s.activity = [{ t: 'Just now', txt: 'Property registered: ' + R.ranch.trim() }];
  const ac = A.S.acct || null;
  s.plan = { start: TODAY_S, trialEnds: addDays(TODAY_S, PRICING.trialDays), card: ac && ac.card ? ac.card : null };
  s.acct = ac ? Object.assign({}, ac, { registered: true }) : { name: R.name, email: R.email, role: 'manager', paid: true, registered: true };
  if (!A.S.addingRanch) { /* a brand-new account starts with only its own property and just the owner on the team */
    delete s.pf; if (A.teamFresh) { A.teamFresh(s, A.S); const nm = R.name.trim(); if (s.team && s.team[0]) s.team[0].name = nm; if (s.board && s.board[0]) { s.board[0].from = nm; } }
  }
  s.guide = { from: 'register' };
  s.draft = { stage: 'form', tone: 'Professional', n: open || 2, price: s.ranch.price, avail: 'Jan 1, 2027', mode: 'members', gprice: '', req: 'Hunter education certificate required. Hunters sign the property rules and liability waiver.', extra: '', title: '', body: '', photos: [0, 1, 2] };
  A.S = s; A.log('Property registered and saved'); A.go('manager-listings');
  A.toast(s.ranch.name + ' is registered. Last step: build your listing.');
};

/* ---------- welcome: ranch is in the database, now the listing ---------- */
function welcomeView() {
  const S = A.S, r = S.ranch, d = S.draft, sets = [
    ['Property saved', esc(r.name) + ' is in the MyHuntingLand database.', true],
    ['Manager portal ready', 'Hunters, dues, roster, applications and documents are set up.', true],
    ['Listing', r.open > 0 ? (S.published ? 'Live on the marketplace.' : d && d.stage === 'done' ? 'Draft ready. Review it, then approve and publish.' : 'Press the button to have AI write it from your property profile.') : (S.published ? 'Live on the marketplace.' : 'Optional. Tell AI how many hunters you want and it writes the listing.'), S.published],
    ['Invite your hunters', r.existing ? 'You told us you have ' + r.existing + '. Add them so dues and rosters work.' : 'Add the hunters you already have.', S.members.length >= (r.existing || 1)]
  ];
  return '<div class="welcome"><div class="welcome-hero"><span class="ico-ok">' + ic('check', 26) + '</span><div><h2>' + esc(r.name) + ' is registered</h2><p>Welcome, ' + esc((r.manager || 'manager').split(' ')[0]) + '. Here is what is left to go live.</p></div></div>' +
    '<ul class="checklist">' + sets.map(function (x) { return '<li class="' + (x[2] ? 'done' : '') + '"><span class="ck">' + (x[2] ? ic('check', 16) : '') + '</span><div><strong>' + x[0] + '</strong><div class="small muted">' + x[1] + '</div></div></li>'; }).join('') + '</ul>' +
    '<div class="row row-wrap mt16">' + (!S.published ? '<button type="button" class="btn btn-yellow btn-lg" data-act="ai-start">' + ic('spark', 18) + ' Write my listing with AI</button>' : '') +
    '<button type="button" class="btn" data-act="open-invite">' + ic('users', 16) + ' Invite my hunters</button><button type="button" class="btn btn-ghost" data-act="go" data-id="manager-dashboard">Go to my dashboard</button></div></div>';
}
A.views.manager.welcome = welcomeView;
A.ACT['ai-start'] = function () {
  const S = A.S, r = S.ranch;
  S.draft = { stage: 'form', tone: 'Professional', n: r.open || 2, price: r.price, avail: 'Jan 1, 2027', req: 'Hunter education certificate required. Hunters sign the property rules and liability waiver.', extra: '', title: '', body: '', photos: [0, 1, 2] };
  S.guide = { from: 'welcome' }; A.go('manager-listings');
};

/* dashboard gets a setup checklist until the ranch is live and members are in */
const baseDash = mgrDashboard;
A.views.manager.dashboard = function () {
  const S = A.S, r = S.ranch; let pre = '';
  if (S.fresh && (!S.published || S.members.length < (r.existing || 0))) {
    pre = '<div class="card setup mb16"><div class="row between row-wrap"><div><h3>Finish setting up ' + esc(r.name) + '</h3><div class="small muted">A few steps and you are live.</div></div><button type="button" class="btn btn-sm" data-act="go" data-id="manager-welcome">See checklist</button></div></div>';
  }
  const t = S.plan && S.plan.trialEnds ? '<div class="note note-blue mb16">' + ic('shield', 18) + '<span><strong>Your plan is active.</strong> ' + money(PRICING.month) + ' a month per property, listing included. We take ' + PRICING.placementPct + '% of first-season dues and ' + PRICING.placementRenewalPct + '% of each renewal, only for hunters found through MyHuntingLand. Your hunters pay MyHuntingLand their own subscription, never you. <button type="button" class="linkbtn" data-act="go" data-id="manager-billing">Billing</button></span></div>' : '';
  return pre + t + baseDash();
};

/* ---------- invite existing members ---------- */
A.ACT['open-invite'] = function () { A.S.inviteTxt = A.S.inviteTxt || ''; A.openModal('invite'); };
A.modals.invite = function () {
  const r = A.S.ranch;
  return { html: '<h3 id="mtitle">Invite your hunters</h3><p class="muted">Paste one hunter per line as <em>Name, email</em>. They get an email to join the hunter portal. Hunters use a MyHuntingLand subscription plan of their own.</p>' +
    '<div class="field"><label class="f" for="inv-t">Hunters</label><textarea id="inv-t" rows="7" data-inp="inv-t" placeholder="Alex Rivera, alex@example.com\nMarcus Delgado, marcus@example.com">' + esc(A.S.inviteTxt || '') + '</textarea></div>' +
    '<p class="xs muted">' + (r.existing ? 'You said ' + r.existing + ' hunters. ' : '') + 'Each starts with a ' + money(r.price) + ' annual dues record you can edit.</p><div id="inv-err" class="small err-t" role="alert"></div>' +
    '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-act="invite-send">Send invitations</button></div>' };
};
A.CHG['inv-t'] = function (t) { A.S.inviteTxt = t.value; };
A.ACT['invite-send'] = function () {
  const lines = (A.val('inv-t') || '').split(/\n/).map(function (x) { return x.trim(); }).filter(Boolean), out = [], bad = [];
  lines.forEach(function (l) {
    const m = l.match(/^(.*?)[,\s]+([^\s,]+@[^\s,]+\.[^\s,]+)$/); if (!m) { bad.push(l); return; }
    const em = m[2], nm = m[1].trim() || em.split('@')[0];
    if (A.S.members.concat(out).some(function (x) { return x.email.toLowerCase() === em.toLowerCase(); })) return; out.push({ id: 'm' + Date.now() + out.length, name: nm, email: em, dues: A.S.ranch.price, status: 'due', since: 2027 });
  });
  if (!lines.length) { const e = document.getElementById('inv-err'); if (e) e.textContent = 'Paste at least one hunter.'; return; }
  if (bad.length && !out.length) { const e = document.getElementById('inv-err'); if (e) e.textContent = 'Could not read: ' + bad.slice(0, 2).join(' | ') + '. Use Name, email.'; return; }
  A.S.members = A.S.members.concat(out); A.S.ranch.capacity = Math.max(A.S.ranch.capacity, A.S.members.length + A.S.ranch.open);
  A.S.inviteTxt = ''; A.S.modal = null; A.log(out.length + ' hunters invited'); A.render(false);
  A.toast(out.length + ' invitation' + (out.length === 1 ? '' : 's') + ' sent. Hunters you invite yourself carry no fee.' + (bad.length ? ' ' + bad.length + ' line(s) skipped.' : ''));
};

/* ---------- placement fees and billing ---------- */
function planStatus() {
  const p = A.S.plan || { trialEnds: addDays(TODAY_S, PRICING.trialDays), card: null };
  const inTrial = TODAY_S < p.trialEnds; return { p: p, inTrial: inTrial };
}
(function () {
  const baseSeed = SEED;
  SEED = function () {
    const s = baseSeed();
    s.plan = { start: '2026-11-25', trialEnds: addDays('2026-11-25', PRICING.trialDays), card: null };
    s.fees = [
      { id: 'f1', who: 'Priya Nair', note: 'Found on MyHuntingLand', base: 4200, fee: Math.round(4200 * PRICING.placementPct / 100), date: '2024-02-10', status: 'paid', sample: true },
      { id: 'f2', who: 'Jess Navarro', note: 'Found on MyHuntingLand', base: 4200, fee: Math.round(4200 * PRICING.placementPct / 100), date: '2025-01-18', status: 'paid', sample: true }
    ];
    return s;
  };
})();
const approveBeforeFees = A.ACT.approve;
A.ACT.approve = function (t) {
  const S = A.S, a = S.apps.filter(function (x) { return x.id === t.dataset.id; })[0], was = a && a.status;
  approveBeforeFees(t);
  if (a && was !== 'approved' && a.status === 'approved' && a.via === 'Marketplace') {
    const n = a.party || 1, base = S.ranch.price * n;
    S.fees = S.fees || []; S.fees.push({ id: 'f' + Date.now(), who: a.group ? a.name + ' (' + a.group + ', ' + n + ')' : a.name, note: 'Found on MyHuntingLand', base: base, fee: Math.round(base * PRICING.placementPct / 100), date: TODAY_S, status: 'pending' });
  }
};
A.ACT['bill-card'] = function () { A.openModal('billcard'); };
A.modals.billcard = function () {
  return { html: '<h3 id="mtitle">Add a payment method</h3><p class="muted">Used for your monthly plan and the yearly success fee on hunters found through MyHuntingLand. Prototype only: use test card 4242 4242 4242 4242. Nothing is charged or stored.</p>' +
    '<div class="field"><label class="f" for="bc-n">Card number</label><input id="bc-n" type="text" inputmode="numeric" autocomplete="cc-number" placeholder="4242 4242 4242 4242"></div><div class="grid2"><div class="field"><label class="f" for="bc-e">Expires</label><input id="bc-e" type="text" placeholder="MM/YY" autocomplete="cc-exp"></div><div class="field"><label class="f" for="bc-z">ZIP</label><input id="bc-z" type="text" inputmode="numeric" autocomplete="postal-code"></div></div><div id="bc-err" class="small err-t" role="alert"></div>' +
    '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-act="bill-save">Save card</button></div>' };
};
A.ACT['bill-save'] = function () {
  const n = (A.val('bc-n') || '').replace(/\D/g, ''), e = A.val('bc-e'), err = document.getElementById('bc-err');
  const bad = !/^\d{13,19}$/.test(n) || !luhn(n) ? 'Enter a valid card number (test: 4242 4242 4242 4242).' : !/^(0[1-9]|1[0-2])\/\d{2}$/.test(e) ? 'Enter the expiry as MM/YY.' : '';
  if (bad) { if (err) err.textContent = bad; return; }
  A.S.plan.card = { last4: n.slice(-4), brand: cardBrand(n) }; A.S.modal = null; A.log('Billing card added'); A.render(false); A.toast('Card saved. It is used for your monthly plan and the yearly success fee.');
};
function billingView() {
  const S = A.S, F = S.fees || [], st = planStatus(), pend = F.filter(function (f) { return f.status === 'pending'; }), paid = F.filter(function (f) { return f.status === 'paid'; });
  const owed = pend.reduce(function (s, f) { return s + f.fee; }, 0), paidSum = paid.reduce(function (s, f) { return s + f.fee; }, 0);
  const dh = (S.dayBookings || []).filter(function (b) { return b.payState === 'paid' || b.payState === 'held'; }), dhBase = dh.reduce(function (s, b) { return s + (b.total || 0); }, 0), dhFee = Math.round(dhBase * PRICING.dayPct / 100);
  const kp = '<div class="kpis"><div class="kpi"><div class="k">Plan</div><div class="v" style="font-size:22px;padding-top:6px"><span class="badge ' + (st.inTrial ? 'b-ok' : 'b-info') + '">' + (st.inTrial ? 'Free trial' : 'Active') + '</span></div><div class="s mt8">' + (st.inTrial ? 'Ends ' + fmtD(st.p.trialEnds) + ', then ' + money(PRICING.month) + ' / month' : money(PRICING.month) + ' / month') + '</div></div>' +
    '<div class="kpi"><div class="k">Success fees due</div><div class="v">' + fee$(owed) + '</div><div class="s">' + pend.length + ' hunter' + (pend.length === 1 ? '' : 's') + ' found through us, charged when their dues are paid, each year</div></div>' +
    '<div class="kpi"><div class="k">Success fees paid</div><div class="v">' + fee$(paidSum) + '</div><div class="s">All time</div></div>' +
    '<div class="kpi"><div class="k">Day hunt fees</div><div class="v">' + fee$(dhFee) + '</div><div class="s">' + PRICING.dayPct + '% of ' + money(dhBase) + ' booked, withheld from payouts</div></div></div>';
  const pay = '<div class="card"><div class="row between row-wrap"><div><h3>Payment method</h3><div class="small muted">Used for the monthly plan and the yearly success fee.</div></div>' + (st.p.card ? '<div class="row"><span class="badge b-ok">' + ic('card', 13) + ' ' + esc(st.p.card.brand) + ' ending ' + esc(st.p.card.last4) + '</span><button type="button" class="btn btn-sm" data-act="bill-card">Replace</button></div>' : '<button type="button" class="btn btn-primary btn-sm" data-act="bill-card">' + ic('card', 14) + ' Add a card</button>') + '</div></div>';
  const who = '<div class="card mt16"><h3>Who pays what</h3><div class="tblwrap"><table class="tbl"><thead><tr><th>Who</th><th>What they do</th><th>What they pay MyHuntingLand</th></tr></thead><tbody>' +
    '<tr><td><strong>Hunters</strong></td><td>Browse summaries, open 3 full listings free, then use a plan to open every listing and contact properties. Book a day hunt any time.</td><td>$19 / month plan (5 contacts a month included), $5 per extra contact. Day hunt booking: $0.</td></tr>' +
    '<tr><td><strong>Hunters</strong></td><td>Use the hunter portal for their lease: visits, guest passes, harvest, dues</td><td>Covered by the same hunter plan. Placeholder prices.</td></tr>' +
    '<tr><td><strong>You, the lease manager</strong></td><td>Run the lease program and list on the marketplace</td><td>' + money(PRICING.month) + ' / month per property, listing and AI listing writer included.</td></tr>' +
    '<tr><td><strong>You, when we find you a hunter</strong></td><td>A hunter or group applies from the marketplace and signs</td><td>' + PRICING.placementPct + '% of their first-season dues, then ' + PRICING.placementRenewalPct + '% of each renewal, for as long as they are a hunter. Hunters a MyHuntingLand agent brings you cost the same; we pay the agent. Hunters you invite yourself: no fee.</td></tr>' +
    '<tr><td><strong>Guides and day hunts</strong></td><td>A guest books and pays online</td><td>' + PRICING.dayPct + '% of the hunt, taken from your payout. Guests pay no platform fee.</td></tr></tbody></table></div>' +
    '<p class="xs muted mt8">' + PRICING.notes + ' Card and bank processing fees from the payment provider are separate and still to be decided.</p></div>';
  const led = '<div class="card mt16"><h3>Success fees</h3>' + (F.length ? '<div class="tblwrap"><table class="tbl"><thead><tr><th>Hunter</th><th>Dues</th><th>Fee (' + PRICING.placementPct + '% / ' + PRICING.placementRenewalPct + '%)</th><th>Date</th><th>Status</th></tr></thead><tbody>' + F.slice().reverse().map(function (f) {
    return '<tr><td><strong>' + esc(f.who) + '</strong><div class="small muted">' + esc(f.note) + (f.sample ? ' · sample' : '') + '</div></td><td>' + money(f.base) + '</td><td><strong>' + money(f.fee) + '</strong></td><td class="nowrap">' + fmtD(f.date) + '</td><td>' + (f.status === 'paid' ? '<span class="badge b-ok">Paid</span>' : '<span class="badge b-warn">Due with dues</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="small muted">No fees yet. A fee appears here, each year, for each hunter or group who found you on MyHuntingLand and pays dues.</p>') + '</div>';
  return pagehead('Billing', 'MyHuntingLand is paid by lease managers. Your hunters pay MyHuntingLand their own subscription plan.') + kp + pay + who + led;
}
A.views.manager.billing = billingView;
MGR_NAV.push(['billing', 'Billing', 'card']);

/* ownListing should use what the manager registered */
const _ownListingBase = ownListing;
ownListing = function () {
  const l = _ownListingBase(), r = A.S.ranch;
  if (r.amenFilter) l.amen = r.amenFilter.slice();
  if (r.fresh || r.amenFilter) { l.scene = 'oak'; l.pal = 2; }
  return l;
};

/* member portal: always free */
const _memShell = A.shell.member;
A.shell.member = function () { return _memShell(); };

/* ---------- managers landing page ---------- */
function viewManagers() {
  const how = [['Create your account', 'Sign up as a manager and start your plan. Takes a couple of minutes.', 'users'], ['Register your property', 'Inside your account, tell us about the land. Paste a description and we fill in the form.', 'home'], ['Review your AI listing', 'Tell it how many hunters you want. AI writes the listing, you edit it and publish.', 'spark'], ['Hunters and groups apply', 'Approve in one click, send agreements for e-signature, and collect dues online.', 'check']];
  return '<main id="main"><section class="mg-hero mg-fill"><div class="wrap"><h1>Fill your lease. Run it from one place.</h1><p class="lead">List your land, let AI write the listing, and get hunters and whole groups on annual and seasonal leases and day hunts. Then manage hunters, dues, rosters and paperwork in the same portal.</p>' +
    '<div class="row row-wrap"><button type="button" class="btn btn-yellow btn-lg" data-act="rg-start">List your land</button><button type="button" class="btn btn-lg btn-light" data-act="rg-sample">Try it with sample property details</button></div><p class="small mg-sub">You create a manager account and start your plan, then register your property inside your account.</p></div></section>' +
    '<section class="wrap mg-how"><h2>From sign-up to live in four steps</h2><div class="grid4 mt16">' + how.map(function (h, i) { return '<div class="card"><span class="ico-sq">' + ic(h[2], 20) + '</span><h3 class="mt8">' + (i + 1) + '. ' + h[0] + '</h3><p class="muted mb0">' + h[1] + '</p></div>'; }).join('') + '</div></section>' +
    '<section class="wrap mg-price"><h2>Simple pricing for property owners</h2><p class="muted">One plan per property covers your listing and the portal. We take a percentage of dues only for hunters we find you. Hunters pay their own subscription.</p><div class="mt16">' + planBox() + '</div>' +
    '<div class="row row-wrap mt24"><button type="button" class="btn btn-primary btn-lg" data-act="rg-start">List your land</button><button type="button" class="btn btn-lg" data-act="signin">I already have an account</button></div></section></main>';
}

const _shellBeforeOnboard = A.shell.market;
A.shell.market = function () {
  const parts = A.route.split('-');
  if (parts[1] === 'managers') return marketHeader() + viewManagers();
  return _shellBeforeOnboard();
};

/* show the registered manager's own name in the portal */
const _mgrShell = A.shell.manager;
A.shell.manager = function () {
  const h = _mgrShell(), r = A.S.ranch;
  if (!r.manager) return h;
  return h.split('Rene Vargas').join(esc(r.manager)).split('Welcome back, Rene').join('Welcome, ' + esc(r.manager.split(' ')[0])).replace('Lease manager · Hebbronville, TX', 'Lease manager · ' + esc(r.town) + ', TX');
};

/* seasonal ranches: listing copy, price label and marketplace fields */
const _genBase = genText;
genText = function (d, r) {
  if (r.term !== 'seasonal') return _genBase(d, r);
  const n = parseInt(d.n, 10) || 1, z = r.sz || { name: 'the season', dates: '' }, spots = n === 1 ? 'spot' : 'spots', price = money(parseInt(d.price, 10) || r.price);
  const species = listJoin(r.species.map(function (x) { return x.toLowerCase(); })), amen = listJoin(r.amen.map(function (x) { return x.charAt(0).toLowerCase() + x.slice(1); }));
  const exo = (r.exotics || []).length ? ', plus exotics including ' + listJoin(r.exotics.map(function (x) { return x.toLowerCase(); })) : '';
  const acres = r.acres.toLocaleString('en-US'), fr = d.tone === 'Friendly';
  return {
    title: fr ? 'Hunt the ' + z.name.toLowerCase() + ' at ' + r.name + ': ' + n + ' ' + spots + ' open' : r.name + ': ' + n + ' seasonal ' + spots + ' open for the ' + z.name.toLowerCase() + ' near ' + r.town,
    body: (fr ? 'Want a full season on good Texas ground without an annual commitment? ' : '') + r.name + ' is a ' + acres + '-acre ' + r.fence.toLowerCase() + ' property in ' + r.county + ' County, ' + (r.driveMin ? A.fmtMin(r.driveMin) + ' from ' : 'near ') + r.town + ', Texas, with ' + n + ' ' + spots + ' open for the ' + z.name.toLowerCase() + ' (' + z.dates + ') at ' + price + ' per hunter for the season.\n\n' +
      'The property offers ' + species + ' hunting' + exo + '. Hunters share ' + amen + '.\n\n' + 'Requirements: ' + d.req + (d.extra ? ' ' + d.extra : '') + '\n\n' + 'Request a spot online. The manager confirms and sends the seasonal agreement for e-signature.'
  };
};
const _listingsView = A.views.manager.listings;
A.views.manager.listings = function () {
  let h = (_listingsView || mgrListings)();
  if (A.S.ranch.term === 'seasonal') h = h.replace('Annual price per hunter ($)', 'Price per hunter for the season ($)').replace('<span class="muted"> / yr</span>', '').split('/ yr</td>').join('/ season</td>');
  return h;
};
const _ownListing2 = ownListing;
ownListing = function () {
  const l = _ownListing2(), r = A.S.ranch;
  if (r.term === 'seasonal') { l.term = 'seasonal'; l.sz = r.sz; l.season = (r.sz && r.sz.name) || l.season; l.avail = (r.sz && r.sz.dates) ? r.sz.dates.split(' to ')[0] : l.avail; }
  return l;
};
