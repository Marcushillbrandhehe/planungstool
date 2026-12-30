// --- Größe des Hauses von außen: .36 Einheiten je cm, vorn 273 bis 603, dazu ein steiles, hohes Dach. Mit den Zimmern (rooms-grow.js) wächst es um 14.4 je Schritt.
// Gezeichnet ist es überall noch in den alten, breiteren Maßen (vorn 233 bis 645). Hier rücken das linke und das rechte Ende von Sockel, Wand und Dach an ihren Platz,
// die Mitte füllt den Rest, und über der Traufe (212) wird alles um q.gh höher. q.ga nach links, q.gb nach rechts, q.gd Tiefe insgesamt, q.gv Anteil der vorderen Zimmer.
// Tür, Klappe, rechtes Fenster und Schornstein stehen immer am selben Platz
const GSL = 345, GSR = 500, grHat = q => !!(q.ga || q.gb || q.gd), grSk = q => 1 + (q.gd || 0) / 95;
function grCtx(q, P) { const g = (!P.eig && P.gr) || {}, z = d => Math.max(0, Math.min(3, Math.floor(+g[d] || 0))); if (P.eig) { q.ga = q.gb = q.gv = q.gd = 0; q.gh = 1; return; } q.ga = 14.4 * z('l') - 40; q.gb = 14.4 * z('r') - 42; q.gv = 8 + 2.6 * z('v'); q.gd = 9 + q.gv + 2.6 * z('h'); q.gh = q.rf === 'flach' ? 1 : 1.32; }
const grY = (q, y) => (y < 212 ? 212 - (212 - y) * (q.gh || 1) : y);
// Alles über der Traufe wird höher
const grHoch = (q, s) => (s && (q.gh || 1) !== 1 ? '<g transform="translate(0 212) scale(1 ' + q.gh + ') translate(0 -212)">' + s + '</g>' : s);
// Fenster an ihren neuen Plätzen, solange f zeichnet
function grOrte(q, f) {
  if (!grHat(q)) return f(); const h = HFX[0], g = HGX.slice(), r = RUGI.slice(), s = GSEI.slice();
  HFX[0] = h - q.ga; HGX[0] -= q.ga; HGX[1] -= q.ga + q.gv; RUGI[0] = 233 - q.ga - (233 - r[0]) * grSk(q); RUGI[1] = grY(q, r[1]); GSEI[0] = 233 - q.ga; GSEI[1] = 0.1474 / grSk(q);
  try { return f(); } finally { HFX[0] = h; HGX[0] = g[0]; HGX[1] = g[1]; RUGI[0] = r[0]; RUGI[1] = r[1]; GSEI[0] = s[0]; GSEI[1] = s[1]; }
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
  return s + c('g', -900, 1133.4) + c('l', 232.8, GSL - 232.8) + c('m', GSL - q.ga - 0.5, GSR + q.gb - GSL + q.ga + 1) + c('r', GSR, 1400) + '<clipPath id="hg-gso"><path d="M-900-200H1400V212.2H-900z"/></clipPath><clipPath id="hg-gsu"><path d="M-900 212H1400V700H-900z"/></clipPath>';
}
const gn4 = v => String(Math.round(v * 1e4) / 1e4);
// Ein Teil, das über die ganze Breite geht. ob: Stücke, die auch über der Traufe etwas haben
function grTeil(q, s, ob) {
  if (!s || !grHat(q)) return s; const f = k => s.replace(/url\(#hg-(wm|tile|wallF|dli|dso)\)/g, 'url(#hg-$1-' + k + ')'), g = (c, t, x) => '<g' + (t ? ' transform="' + t + '"' : '') + ' clip-path="url(#hg-gs' + c + ')">' + (q.gh === 1 || !ob ? x : (ob.includes(c) ? grHoch(q, '<g clip-path="url(#hg-gso)">' + x + '</g>') : '') + '<g clip-path="url(#hg-gsu)">' + x + '</g>') + '</g>', L = f('l');
  return g('m', '', f('m')) + g('g', 'translate(' + gn(233 - q.ga) + ' 0) scale(' + gn4(grSk(q)) + ' 1) translate(-233 0)', L) + g('l', 'translate(' + -q.ga + ' 0)', L) + g('r', 'translate(' + q.gb + ' 0)', f('r'));
}
const grVer = (x, s) => (x && s ? '<g transform="translate(' + gn(x) + ' 0)">' + s + '</g>' : s);
// Teile daneben machen Platz
const grNeben = {tree: q => -(q.ga + q.gd) * 0.7, scope: q => q.gb, dormer: q => (q.rf === 'flach' ? -10 : -24.5) - q.ga}; ['treeh', 'owl', 'bird'].forEach(id => { grNeben[id] = grNeben.tree; });
// Der Turm ist so breit wie das Turmzimmer. Nach oben wächst er nicht, sonst stößt die Fahne an den Bildrand
const grTurm = (q, s) => { if (!q.gb || !s) return s; const k = (207 + q.gb) / 204; return '<g transform="translate(438 221) scale(' + gn4(k) + ' ' + (q.rf === 'flach' ? 1 : 0.95) + ') translate(-441 -220)">' + s + '</g>'; };
const grKette = (q, s) => (s && (q.ga || q.gb) ? '<g transform="translate(' + gn(220 - q.ga) + ' 0) scale(' + gn4((442 + q.ga + q.gb) / 442) + ' 1) translate(-220 0)">' + s + '</g>' : s);
{
  const um = (O, id, f) => { const a = O[id]; if (a) O[id] = q => f(q, a); };
  [GPART, GLIT].forEach(O => {
    ['walls', 'win', 'boxes'].forEach(id => um(O, id, (q, a) => grOrte(q, () => a(q))));
    Object.keys(grNeben).forEach(id => um(O, id, (q, a) => grVer(grNeben[id](q), a(q)))); um(O, 'chim', (q, a) => { const s = a(q); return s && q.gh !== 1 && q.gh ? '<g transform="translate(0 ' + gn(grY(q, 143) - 143) + ')">' + s + '</g>' : s; }); um(O, 'solar', (q, a) => grHoch(q, a(q))); um(O, 'lights', (q, a) => grKette(q, a(q)));
    const t = O.tower; if (t) O.tower = (q, ...r) => (r.length ? t(q, ...r) : grTurm(q, t(q)));
  });
}
// Rahmen und Pluszeichen der Teile wandern mit, gerechnet immer von den ursprünglichen Plätzen aus
const grBoxA = {}, grPinA = {}; let grBoxK = '';
function grBoxen() {
  const k = grKey(); if (k === grBoxK) return; grBoxK = k; const q = {}; grCtx(q, S.plot); const L = q.ga + q.gd, R = q.gb, n = grNeben.tree(q);
  const set = (id, l, r) => { if (!grBoxA[id]) grBoxA[id] = GBOX[id].slice(); const b = grBoxA[id]; GBOX[id] = [b[0] + l, b[1], b[2] + r, b[3]]; }, pin = (id, x) => { if (!GPIN[id]) return; if (!grPinA[id]) grPinA[id] = GPIN[id].slice(); GPIN[id] = [grPinA[id][0] + x, grPinA[id][1]]; };
  q.gh = 1; ['fund', 'walls', 'roof'].forEach(id => set(id, -L, R)); set('win', -q.ga, 0); set('boxes', -q.ga, 0); set('lights', -q.ga, R); set('tower', 0, R); const dx = grNeben.dormer(q); set('dormer', dx, dx); set('scope', R, R); ['tree', 'treeh', 'owl', 'bird'].forEach(id => { set(id, n, n); pin(id, n); });
  pin('win', -q.ga); pin('boxes', -q.ga); pin('dormer', dx); pin('fund', -L); pin('scope', R); pin('tower', R / 2);
}
