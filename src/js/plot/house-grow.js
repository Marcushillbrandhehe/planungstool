// --- Das Haus wächst mit den Zimmern (rooms-grow.js), im selben Maßstab wie sonst: 18 Einheiten je Schritt vorn, 3.2 in die Tiefe am Giebel.
// Statt alles neu zu zeichnen, rücken das linke und das rechte Ende von Sockel, Wand und Dach nach außen, dazwischen reicht die Mitte weiter.
// q.ga nach links, q.gb nach rechts, q.gd Tiefe insgesamt, q.gv Anteil der vorderen Zimmer. Tür, Klappe, rechtes Fenster und Schornstein bleiben stehen
const GSL = 345, GSR = 500, grHat = q => !!(q.ga || q.gb || q.gd), grSk = q => 1 + (q.gd || 0) / 95;
function grCtx(q, P) { const g = (!P.eig && P.gr) || {}, z = d => Math.max(0, Math.min(3, Math.floor(+g[d] || 0))); q.ga = 18 * z('l'); q.gb = 18 * z('r'); q.gv = 3.2 * z('v'); q.gd = q.gv + 3.2 * z('h'); }
// Fenster an ihren neuen Plätzen, solange f zeichnet
function grOrte(q, f) {
  if (!grHat(q)) return f(); const h = HFX[0], g = HGX.slice(), r = RUGI[0], s = GSEI.slice();
  HFX[0] = h - q.ga; HGX[0] -= q.ga; HGX[1] -= q.ga + q.gv; RUGI[0] = 233 - q.ga - (233 - r) * grSk(q); GSEI[0] = 233 - q.ga; GSEI[1] = 0.1474 / grSk(q);
  try { return f(); } finally { HFX[0] = h; HGX[0] = g[0]; HGX[1] = g[1]; RUGI[0] = r; GSEI[0] = s[0]; GSEI[1] = s[1]; }
}
// Muster und Verläufe laufen über die Nähte durch: je Stück eine eigene Fassung, die den Versatz ausgleicht. l links, m Mitte, r rechts
const GRMU = ['wm', 'tile'];
function grDefs(q, defs) {
  if (!grHat(q)) return ''; const W = 412 + q.ga + q.gb, V = {l: q.ga, m: 0, r: -q.gb}; let s = '';
  Object.keys(V).forEach(k => {
    GRMU.forEach(id => { const m = new RegExp('<pattern id="hg-' + id + '"[^>]*?patternTransform="([^"]*)"').exec(defs); if (m) s += '<pattern id="hg-' + id + '-' + k + '" href="#hg-' + id + '" patternTransform="translate(' + V[k] + ' 0) ' + m[1] + '"/>'; });
    const v = (id, t) => { s += '<linearGradient id="hg-' + id + '-' + k + '" href="#hg-' + id + '" gradientUnits="userSpaceOnUse" gradientTransform="translate(' + V[k] + ' 0) ' + t + '"/>'; };
    v('wallF', 'translate(' + (233 - q.ga) + ' 0) scale(' + gn4(W / 412) + ' 1) translate(-233 0)'); v('dli', 'translate(' + (233 - q.ga) + ' 212) scale(' + W + ' 92)'); v('dso', 'translate(' + (171.5 - q.ga) + ' 112) scale(' + (W + 78) + ' 110)');
  });
  const c = (k, x, w) => '<clipPath id="hg-gs' + k + '"><path d="M' + gn(x) + '-200h' + gn(w) + 'V700h-' + gn(w) + 'z"/></clipPath>';
  return s + c('g', -900, 1133.4) + c('l', 232.8, GSL - 232.8) + c('m', GSL - q.ga - 0.5, GSR + q.gb - GSL + q.ga + 1) + c('r', GSR, 1400);
}
const gn4 = v => String(Math.round(v * 1e4) / 1e4);
// Ein Teil, das über die ganze Breite geht
function grTeil(q, s) {
  if (!s || !grHat(q)) return s; const f = k => s.replace(/url\(#hg-(wm|tile|wallF|dli|dso)\)/g, 'url(#hg-$1-' + k + ')'), g = (c, t, x) => '<g' + (t ? ' transform="' + t + '"' : '') + ' clip-path="url(#hg-gs' + c + ')">' + x + '</g>', L = f('l');
  return g('m', '', f('m')) + g('g', 'translate(' + gn(233 - q.ga) + ' 0) scale(' + gn4(grSk(q)) + ' 1) translate(-233 0)', L) + g('l', 'translate(' + -q.ga + ' 0)', L) + g('r', 'translate(' + q.gb + ' 0)', f('r'));
}
const grVer = (x, s) => (x && s ? '<g transform="translate(' + gn(x) + ' 0)">' + s + '</g>' : s);
// Teile daneben machen Platz
const grNeben = {tree: q => -(q.ga + q.gd) * 0.7, scope: q => q.gb, dormer: q => -q.ga}; ['treeh', 'owl', 'bird'].forEach(id => { grNeben[id] = grNeben.tree; });
// Der Turm ist so breit wie das Turmzimmer. Nach oben wächst er nicht, sonst stößt die Fahne an den Bildrand
const grTurm = (q, s) => { if (!q.gb || !s) return s; const k = (204 + q.gb) / 204; return '<g transform="translate(441 220) scale(' + gn4(k) + ' 1) translate(-441 -220)">' + s + '</g>'; };
const grKette = (q, s) => (s && (q.ga || q.gb) ? '<g transform="translate(' + gn(220 - q.ga) + ' 0) scale(' + gn4((442 + q.ga + q.gb) / 442) + ' 1) translate(-220 0)">' + s + '</g>' : s);
{
  const um = (O, id, f) => { const a = O[id]; if (a) O[id] = q => f(q, a); };
  [GPART, GLIT].forEach(O => {
    ['walls', 'win', 'boxes'].forEach(id => um(O, id, (q, a) => grOrte(q, () => a(q))));
    Object.keys(grNeben).forEach(id => um(O, id, (q, a) => grVer(grNeben[id](q), a(q)))); um(O, 'lights', (q, a) => grKette(q, a(q)));
    const t = O.tower; if (t) O.tower = (q, ...r) => (r.length ? t(q, ...r) : grTurm(q, t(q)));
  });
}
// Rahmen und Pluszeichen der Teile wandern mit, gerechnet immer von den ursprünglichen Plätzen aus
const grBoxA = {}, grPinA = {}; let grBoxK = '';
function grBoxen() {
  const k = grKey(); if (k === grBoxK) return; grBoxK = k; const q = {}; grCtx(q, S.plot); const L = q.ga + q.gd, R = q.gb, n = grNeben.tree(q);
  const set = (id, l, r) => { if (!grBoxA[id]) grBoxA[id] = GBOX[id].slice(); const b = grBoxA[id]; GBOX[id] = [b[0] + l, b[1], b[2] + r, b[3]]; }, pin = (id, x) => { if (!GPIN[id]) return; if (!grPinA[id]) grPinA[id] = GPIN[id].slice(); GPIN[id] = [grPinA[id][0] + x, grPinA[id][1]]; };
  ['fund', 'walls', 'roof'].forEach(id => set(id, -L, R)); set('win', -q.ga, 0); set('boxes', -q.ga, 0); set('lights', -q.ga, R); set('tower', 0, R); set('dormer', -q.ga, -q.ga); set('scope', R, R); ['tree', 'treeh', 'owl', 'bird'].forEach(id => { set(id, n, n); pin(id, n); });
  pin('win', -q.ga); pin('boxes', -q.ga); pin('dormer', -q.ga); pin('fund', -L); pin('scope', R); pin('tower', R / 2);
}
