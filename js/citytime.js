/* Nearest city and drive time on listings. Registered properties show what the manager entered;
   sample listings get an estimate from the town's map position (about 1.2x the straight line, at 60 mph). */
const MAJOR_CITIES = [
  ['Houston', 29.76, -95.37], ['San Antonio', 29.42, -98.49], ['Dallas', 32.78, -96.80], ['Fort Worth', 32.75, -97.33],
  ['Austin', 30.27, -97.74], ['El Paso', 31.76, -106.49], ['Corpus Christi', 27.80, -97.40], ['Lubbock', 33.58, -101.86],
  ['Amarillo', 35.22, -101.83], ['Laredo', 27.51, -99.51], ['Midland', 32.00, -102.08], ['San Angelo', 31.46, -100.44],
  ['Waco', 31.55, -97.15], ['Abilene', 32.45, -99.73], ['Tyler', 32.35, -95.30], ['Brownsville', 25.90, -97.50],
  ['Victoria', 28.80, -97.00], ['Wichita Falls', 33.91, -98.49]
];
A.fmtMin = function (m) {
  m = Math.round(+m || 0); if (m <= 0) return '';
  if (m < 60) return m + ' min';
  const h = Math.floor(m / 60), r = m % 60; return h + ' hr' + (r ? ' ' + r + ' min' : '');
};
A.nearSum = function () { return ''; }; /* the "That is 20 min of driving" helper line was removed */
A.nearLine = function (R) {
  const t = A.fmtMin(R.driveMin);
  const a = t;
  const city = R.cityIsTown ? '' : (R.city && R.cityMin ? A.fmtMin(R.cityMin) + ' from ' + R.city : '');
  return (a ? a + ' from ' + R.town : '') + (a && city ? ' · ' : '') + city;
};
/* live "That is 1 hr 30 min" helper under the minute fields, without re-rendering the page */
document.addEventListener('input', function (e) {
  const t = e.target, k = t && t.dataset && t.dataset.k;
  if (k === 'town') { const R = A.S.reg, ask = document.querySelector('.rg-ask'); if (R && ask) ask.hidden = A.nrm(t.value) !== R.cityCheckedFor; return; }
  if (k !== 'driveMin' && k !== 'cityMin') return;
  const box = document.querySelector('[data-nearsum="' + (k === 'driveMin' ? 'town' : 'city') + '"]'); if (box) box.textContent = A.nearSum(t.value);
});
function cityOf(l) {
  if (l.own || l.cityMin || l.cityIsTown) { if (l.cityIsTown || !l.city || !l.cityMin) return null; return { name: l.city, time: A.fmtMin(l.cityMin) }; }
  const t = (typeof TOWNS !== 'undefined') && TOWNS[l.town]; if (!t) return null;
  let best = null;
  MAJOR_CITIES.forEach(function (c) {
    const dy = (c[1] - t.lat) * 69, dx = (c[2] - t.lon) * 69 * Math.cos(t.lat * Math.PI / 180), mi = Math.sqrt(dx * dx + dy * dy);
    if (!best || mi < best.mi) best = { mi: mi, name: c[0] };
  });
  if (!best || best.mi < 12) return null; /* the town is itself a major city */
  return { name: best.name, time: A.fmtMin(Math.max(15, Math.round(best.mi * 1.2 / 60 * 60 / 5) * 5)) };
}
function driveTxt(l) {
  const d = driveOf(l), c = cityOf(l);
  const tm = l.driveMin ? l.driveMin : Math.max(5, Math.round(d / 45 * 60 / 5) * 5);
  return ((d || l.driveMin) ? A.fmtMin(tm) + ' from ' + l.town : 'In town') + (c ? ' · ' + c.time + ' from ' + c.name : '');
}

/* "AI check" for the nearest town. The prototype uses a built-in list of Texas cities with 50,000 or more people (approximate, 2020 census);
   the real build asks the AI, backed by census data, and handles any town name. */
A.nrm = function (t) { return String(t || '').toLowerCase().replace(/,?\s*(tx|texas)\b\.?$/i, '').replace(/\bsaint\b/g, 'st').replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim(); };
const BIG_CITIES = ['houston', 'san antonio', 'dallas', 'austin', 'fort worth', 'el paso', 'arlington', 'corpus christi', 'plano', 'laredo', 'lubbock', 'garland', 'irving', 'amarillo', 'grand prairie', 'mckinney', 'frisco', 'brownsville', 'pasadena', 'killeen', 'mcallen', 'mesquite', 'midland', 'denton', 'waco', 'carrollton', 'round rock', 'abilene', 'pearland', 'odessa', 'richardson', 'sugar land', 'beaumont', 'lewisville', 'college station', 'wichita falls', 'league city', 'tyler', 'san angelo', 'allen', 'edinburg', 'san marcos', 'conroe', 'mission', 'longview', 'bryan', 'pharr', 'baytown', 'flower mound', 'temple', 'missouri city', 'new braunfels', 'north richland hills', 'cedar park', 'victoria', 'harlingen', 'mansfield', 'georgetown', 'rowlett', 'pflugerville', 'euless', 'desoto', 'galveston', 'port arthur', 'wylie', 'leander', 'texas city', 'atascocita', 'the woodlands', 'spring', 'katy'];
A.isBigCity = function (t) { return BIG_CITIES.indexOf(A.nrm(t)) >= 0; };
A.suggestCity = function (town) {
  const t = (typeof TOWNS !== 'undefined') && TOWNS[String(town || '').trim()]; if (!t) return null;
  let best = null;
  MAJOR_CITIES.forEach(function (c) {
    const dy = (c[1] - t.lat) * 69, dx = (c[2] - t.lon) * 69 * Math.cos(t.lat * Math.PI / 180), mi = Math.sqrt(dx * dx + dy * dy);
    if (!best || mi < best.mi) best = { mi: mi, name: c[0] };
  });
  return best ? { name: best.name, min: Math.max(15, Math.round(best.mi * 1.2 / 5) * 5) } : null;
};
