// --- Das Haus im Bau: Solange etwas fehlt, sieht man eine ordentliche Baustelle statt leerer Wände. Der Dachstuhl steht schon, wenn das Dach noch fehlt,
// Fenster und Tür sind mit Brettern zu wie innen, davor liegen Ziegel, Balken und Sand. Mit Wänden, Dach, Tür und Fenstern verschwindet alles von selbst
const bsBau = q => q.o('fund') && !['walls', 'roof', 'door', 'win'].every(q.o);
const bsH = ['#c79a62', '#b98a52', '#d6ac76'];
// Bretter vor einer Öffnung x y w h
function bsBrett(x, y, w, h, n, seed) {
  const r = gRnd(seed), t = h / n; let s = ''; for (let i = 0; i < n; i++) { const a = gn((r() - 0.5) * 3.4), c = bsH[(i + seed) % 3], Y = y + i * t; s += '<g transform="rotate(' + a + ' ' + gn(x + w / 2) + ' ' + gn(Y) + ')">' + gR(x - 4, Y + 0.8, w + 8, t - 1.8, c, ' rx="1"') + gR(x - 4, Y + t - 2.2, w + 8, 1.2, shade(c, 0.7), gO(0.8)) + gL('M' + gn(x + 3) + ' ' + gn(Y + t * 0.42) + 'h' + gn(w * 0.4) + 'm6 1.6h' + gn(w * 0.3), shade(c, 0.8), 0.7) + gC(x - 0.6, Y + t / 2 - 0.4, 0.9, '#5f4a35') + gC(x + w + 0.6, Y + t / 2 - 0.4, 0.9, '#5f4a35') + '</g>'; } return s;
}
function bsRoh(q, nur) { // nur: allein die Vorderwand, für die Stadt
  const w = q.wall, st = mix(w, '#cfc6b6', 0.5), W = q.win; let s = '';
  if (!q.o('win')) {
    const v = HFX.map((x, i) => gR(x - 3, 233.5, 52, 6.5, st, ' stroke="' + shade(w, 0.72) + '" stroke-width=".7"') + gR(x, 240, 46, 47, '#3d3029') + gR(x, 240, 46, 5, '#000', gO(0.3)) + bsBrett(x, 243, 46, 42, 4, 3 + i) + gR(x - 5, 287, 56, 4.4, st, ' rx="1"') + gR(x - 5, 290.4, 56, 1.4, '#000', gO(0.14)) + (W ? gSnow(x - 5, x + 51, 288, 4, x) : '')).join('');
    const sei = HGX.map((x, i) => gSeiW(x, gR(-13.4, 37, 26.8, 36, '#33272a') + bsBrett(-13.4, 39, 26.8, 33, 4, 6 + i) + gR(-13.4, 37, 26.8, 36, '#1a1423', gO(0.16)) + gR(-18, 74, 36, 3.2, shade(st, 0.82)))).join('');
    s += nur ? v + (q.o('roof') && q.rf === 'flach' ? hsOb(q, v) : '') : sei + (q.o('roof') && hsGie(q) ? rGieb(gC(0, 0, 10, shade(st, 0.86)) + gC(0.6, 0, 7.8, '#33272a') + bsBrett(-5.6, -5.4, 11.2, 10.8, 2, 4)) : '') + v + (q.o('roof') && q.rf === 'flach' ? hsOb(q, v + sei) : '');
  }
  if (!q.o('door')) { // Bautür aus Brettern mit einer Rampe
    const D = 'M388 322V280a22 22 0 0 1 44 0V322Z'; s += gP('M383 322V280a27 27 0 0 1 54 0V322H432V280a22 22 0 0 0-44 0V322Z', st, ' stroke="' + shade(w, 0.7) + '" stroke-width=".7"') + gP(D, '#3d3029') + '<clipPath id="hg-bst"><path d="' + D + '"/></clipPath><g clip-path="url(#hg-bst)">' + [0, 1, 2, 3, 4].map(i => gR(389 + i * 8.6, 262, 7.8, 60, bsH[i % 3]) + gL('M' + gn(392 + i * 8.6) + ' 270v18m1.600 6v20', shade(bsH[i % 3], 0.8), 0.7)).join('') + gR(388, 272, 44, 5, shade(bsH[1], 0.84)) + gR(388, 308, 44, 5, shade(bsH[1], 0.84)) + gP('M389 308L427 277H431L395 308Z', shade(bsH[1], 0.84)) + '</g>' + gC(426, 296, 1.7, '#3f4650');
    s += gP('M390 322H430L438 345H380Z', bsH[0]) + gP('M380 345H438V347.600H380Z', shade(bsH[0], 0.7)) + gL('M400 322L396 345M410 322V345M420 322L424 345', shade(bsH[0], 0.74), 0.9) + gL('M386 328H434M384 334H436M382 340H437', bsH[2], 1.8);
  }
  return s;
}
// Dachstuhl ohne Ziegel: hinten die dunklen Sparren, dann First, Pfetten und vorn die hellen
function bsStuhl(q) {
  const n = 12, U = [...Array(n)].map((_, i) => 4 + i * 435 / (n - 1)), h = '#d0a067', d = '#8c6a44', L = (a, b, c, w) => gL('M' + gn(a[0]) + ' ' + a[1] + 'L' + gn(b[0]) + ' ' + b[1], c, w, ' style="stroke-linecap:butt"'); let s = '';
  s += gP('M233 212H645L550 198H138Z', '#3a2e2a') + [...Array(17)].map((_, i) => { const x = 240 + i * 25; return gP('M' + x + ' 212h6l-95-14h-6z', i % 2 ? '#a97e4e' : '#b58957'); }).join(''); // Decke aus Balken
  s += U.map(u => L([171.5 + u, 112], [124 + u, 200], d, 3.4)).join('') + L([150, 156], [591, 156], shade(d, 0.9), 2.6);
  s += gP('M229 208H649V214H229Z', '#c79a62') + gP('M229 208L134 194V200L229 214Z', '#94703f') + gL('M229 208H649', '#e2bd87', 1.4);
  s += U.map(u => L([157 + u, 148], [189 + u, 153], shade(h, 0.76), 3)).join('') + U.map(u => L([171.5 + u, 111], [217 + u, 217], shade(h, 0.72), 5) + L([170.7 + u, 111], [216.2 + u, 217], h, 3.4)).join('');
  s += L([192, 158], [635, 158], shade(h, 0.72), 5) + L([192, 157.2], [635, 157.2], mix(h, '#ffffff', 0.12), 3.2) + L([168, 112], [614, 112], shade(h, 0.7), 6.4) + L([168, 111], [614, 111], mix(h, '#ffffff', 0.2), 4);
  // Richtkranz am First
  s += gL('M392 109V82', '#8c6a44', 2.4) + gE(392, 84, 12, 4.6, 'none', ' stroke="#2f7d46" stroke-width="4.600"') + gE(392, 84, 12, 4.6, 'none', ' stroke="#58a868" stroke-width="1.800" stroke-dasharray="2.400 2.800"') + ['#e8495c', '#f5c542', '#5aa5e0', '#e8495c', '#f5c542'].map((c, i) => gL('M' + (381 + i * 5.5) + ' ' + (87 + (i % 2)) + 'q-2 6 0 9t0 8', c, 1.7)).join('');
  return s + (q.win ? gSnow(168, 616, 109, 3.4, 6) + gSnow(231, 647, 209, 4.4, 6) : '');
}
// Baustelle vor dem Haus: Leiter, Ziegel auf der Palette, Balken, Sandhaufen mit Schaufel
function bsPlatz(q) {
  if (!bsBau(q)) return ''; const W = q.win, wa = q.o('walls'), dach = q.o('roof'); let s = '';
  if (wa && !dach) { // Gerüst rechts am Haus
    const st = '#9aa5b1', X = [566, 604, 642]; s += '<g transform="translate(' + (q.gb || 0) + ' 0)">' + X.map(x => gL('M' + x + ' 342V214', st, 3) + gL('M' + (x - 0.8) + ' 342V214', '#dfe5eb', 0.9)).join('') + gL('M566 338L604 296M604 338L642 296M566 290L604 250M604 290L642 250', st, 1.6) + [292, 246].map(y => gL('M562 ' + (y - 16) + 'H646', st, 1.8) + gR(560, y, 88, 4.2, bsH[0]) + gR(560, y + 3, 88, 1.6, shade(bsH[0], 0.68)) + (W ? gSnow(561, 647, y, 3, y) : '')).join('') + X.map(x => gR(x - 4, 341, 8, 2.4, '#6b7683')).join('') + '</g>';
  }
  if (wa) s += gE(340, 345, 16, 2.4, '#14222f', gO(0.18)) + gL(dach ? 'M330 344L335 236M345 344L350 236' : 'M330 344L336 204M345 344L351 204', '#a9743d', 3) + gL([...Array(dach ? 9 : 12)].map((_, i) => { const y = 334 - i * 11.4, a = (344 - y) * (dach ? 0.0463 : 0.0429); return 'M' + gn(330 + a) + ' ' + gn(y) + 'h15'; }).join(''), '#c79457', 2.2);
  // Palette mit Ziegeln, solange das Dach fehlt mit Mauersteinen
  const c = dach ? '#c9b18c' : wa ? q.roof : '#b0655a', px = wa ? 584 : 560, py = 349; s += gE(px + 24, py + 1, 36, 4, '#14222f', gO(0.2)) + gR(px, py - 5, 50, 2.6, bsH[1]) + [0, 20, 43].map(x => gR(px + x, py - 2.6, 7, 3, shade(bsH[1], 0.7))).join('');
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5 - (j === 3 ? 2 : 0); i++) { const x = px + 2 + i * 9.4 + (j % 2) * 0.8, y = py - 11.4 - j * 6.3, k = mix(c, i % 2 ? '#ffffff' : '#7a3a2a', 0.1); s += gR(x, y, 8.8, 5.8, k, ' rx=".8"') + gR(x, y + 4.4, 8.8, 1.4, shade(k, 0.72), gO(0.8)); }
  if (W) s += gP(gCap(px + 1, px + 49, py - 25, 4, 6), '#fff');
  // Balken
  const bx = 474; s += gE(bx + 32, 351, 42, 3.4, '#14222f', gO(0.18)); [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1]].forEach(([i, j], n) => { const x = bx + i * 7, y = 344 - j * 5.6 + i * 1.2; s += gP('M' + gn(x + 6) + ' ' + gn(y) + 'l52-3.600v5l-52 3.800z', shade(bsH[n % 3], 0.9)) + gP('M' + gn(x) + ' ' + gn(y - 0.4) + 'l52-3.600 6 .4-52 3.600z', mix(bsH[n % 3], '#ffffff', 0.2)) + gR(x, y - 0.4, 6, 5.4, bsH[(n + 2) % 3]) + gE(x + 3, y + 2.2, 1.4, 1.2, 'none', ' stroke="' + shade(bsH[1], 0.7) + '" stroke-width=".6"'); });
  if (W) s += gP(gCap(bx + 4, bx + 64, 338, 3, 8), '#fff');
  // Sand mit Schaufel
  s += gE(286, 350, 34, 4, '#14222f', gO(0.16)) + gP('M254 350C262 344 270 332 284 330C298 331 306 343 318 350Q286 354 254 350Z', W ? '#eef4f9' : '#e2c485') + gP('M284 330C298 331 306 343 318 350Q302 352.600 288 352C296 344 292 336 284 330Z', W ? '#c9d8e6' : '#c7a565', gO(0.8)) + gL('M292 338L308 306', '#a9743d', 2.4) + gL('M304.500 304.400L311.500 307.800', '#7b5130', 2.6) + gP('M288.600 335.600l6 2.800-4 8.600q-5-.8-5.600-3.800z', '#8b96a2');
  return '<g class="bs-pl">' + s + '</g>';
}
// --- Dachfenster: Solange keine Gaube und kein Turm da ist, gliedern sie das lange Dach. Links gehören sie zum Dachzimmer, rechts zum Boden über dem Schlafzimmer
const bsLuk = q => (!q.o('roof') || ['flach', 'pagode'].includes(q.rf) ? [] : [].concat(q.o('dormer') ? [] : [287 - (q.ga || 0), 336 - (q.ga || 0)], q.o('tower') ? [] : [504 + (q.gb || 0) / 3, 570 + (q.gb || 0) / 1.5]));
function bsLuken(q, licht) {
  const M = q.rf === 'mansard', y0 = M ? 170 : 180, y1 = M ? 204 : 206, k = M ? 0.224 : q.rf === 'tonne' ? 0.1 : 0.4318, n = q.k === 'night';
  return bsLuk(q).map((c, i) => {
    const x = (y, d) => gn(c + d + (y - 193) * k), Q = (a, b, u, v) => 'M' + x(u, a) + ' ' + u + 'L' + x(u, b) + ' ' + u + 'L' + x(v, b) + ' ' + v + 'L' + x(v, a) + ' ' + v + 'Z';
    if (licht) return gP(Q(-11, 11, y0 + 2.4, y1 - 2.6), n ? '#ffd877' : '#ffe6a6') + gL('M' + x(y0 + 2, 0) + ' ' + (y0 + 2) + 'L' + x(y1 - 2.6, 0) + ' ' + (y1 - 2.6), n ? '#8d7a5a' : '#a89a8a', 1.6);
    return gP(Q(-16, 17, y0 - 1, y1 + 4), '#14101c', gO(0.2)) + gP(Q(-15, 15, y0 - 3, y1 + 2), shade('#8a919b', 0.72)) + gP(Q(-13.4, 13.4, y0, y1), '#f3efe6') + gP(Q(-11, 11, y0 + 2.4, y1 - 2.6), 'url(#hg-glass)') + gP('M' + x(y0 + 2.4, -4) + ' ' + (y0 + 2.4) + 'L' + x(y0 + 2.4, 4) + ' ' + (y0 + 2.4) + 'L' + x(y1 - 2.6, -5) + ' ' + (y1 - 2.6) + 'L' + x(y1 - 2.6, -10) + ' ' + (y1 - 2.6) + 'Z', '#fff', gO(0.34)) + gL('M' + x(y0 + 2, 0) + ' ' + (y0 + 2) + 'L' + x(y1 - 2.6, 0) + ' ' + (y1 - 2.6), '#f3efe6', 1.8) + gP(Q(-14.4, 14.4, y1 - 0.4, y1 + 2.6), '#c9cfd6') + (q.win ? gP(gCap(+x(y0, -15), +x(y0, 15), y0, 4.4, i + 4), '#fff') : '');
  }).join('');
}
// --- Solarfeld: eine lange Reihe unter dem First und eine darunter, die Kamin, Gaube und Turm frei lassen. Heraus kommen Stücke [x am First, Anzahl, v oben, v unten]
const SOF = {mansard: [112, 46, 33.2, 183, 602, [[0.12, 0.86]]], tonne: [116, 42, 9, 186, 600, [[0.08, 0.86]]], pagode: [116, 48, 2, 232, 566, [[0.12, 0.8]]], treppe: [112, 110, 47.5, 196, 602], schopf: [112, 110, 47.5, 228, 556], walm: [112, 110, 47.5, 228, 556], sattel: [112, 110, 47.5, 183, 602]};
const SOW = 21.4;
function soFeld(q) {
  const F = SOF[q.rf] || SOF.sattel, [y0, H, k] = F, a = F[3] - (q.ga || 0), b = F[4] + (q.gb || 0), Z = F[5] || [[0.08, 0.3], [0.325, 0.545]], T = []; if (q.o('chim')) T.push([350, 390, 0, 149]); if (q.o('dormer')) T.push([272 - (q.ga || 0), 352 - (q.ga || 0), 159, 230]); if (q.o('tower')) T.push([392, 900, 0, 300]);
  const L = []; Z.forEach(([v0, v1]) => {
    const n = Math.floor((b - a) / SOW), u0 = a + ((b - a) - n * SOW) / 2, ya = y0 + v0 * H, yb = y0 + v1 * H; let von = -1;
    for (let i = 0; i <= n; i++) { const x = u0 + i * SOW, frei = i < n && T.every(t => yb < t[2] || ya > t[3] || x + SOW + k * v1 < t[0] || x + k * v0 > t[1]); if (frei && von < 0) von = i; if (!frei && von >= 0) { if (i - von > 1) L.push([u0 + von * SOW, i - von, v0, v1]); von = -1; } }
  }); return L;
}
function soBild(q) {
  const [y0, H, k] = SOF[q.rf] || SOF.sattel, P = (x, v) => gn(x + k * v) + ' ' + gn(y0 + H * v), Q = (a, b, u, v) => 'M' + P(a, u) + 'L' + P(b, u) + 'L' + P(b, v) + 'L' + P(a, v) + 'Z'; let s = '';
  soFeld(q).forEach(([x, n, a, b], j) => {
    const z = x + n * SOW, h = b - a; let g = '', l = '', m = '', gl = ''; s += gP(Q(x + 1, z + 4, a + 0.03, b + 0.05), '#14101c', gO(0.24)) + gP(Q(x - 1.4, z + 1.4, a - 0.012, b + 0.018), '#dfe6ee') + gP(Q(x - 1.4, z + 1.4, b, b + 0.03), '#8e99a6');
    for (let i = 0; i < n; i++) { const A = x + i * SOW + 0.7, B = A + SOW - 1.4, c = (B - A) / 3; g += Q(A, B, a, b); m += 'M' + P(A + c, a) + 'L' + P(A + c, b) + 'M' + P(A + 2 * c, a) + 'L' + P(A + 2 * c, b); [0.25, 0.5, 0.75].forEach(t => { l += 'M' + P(A, a + h * t) + 'L' + P(B, a + h * t); }); if (i % 3 === 1) gl += 'M' + P(A + 9, a) + 'L' + P(A + 16, a) + 'L' + P(A + 7, b) + 'L' + P(A, b) + 'Z'; }
    s += gP(g, 'url(#hg-pv)') + gL(m + l, '#6f93dd', 0.6, gO(0.6)) + gP(gl, '#fff', gO(0.16)) + gL('M' + P(x, a) + 'L' + P(z, a), '#fff', 0.8, gO(0.7));
    if (q.win) for (let i = 0; i < n; i += 3) { const A = x + i * SOW, B = Math.min(z, A + 3 * SOW - 4); s += gP(gCap(A + k * b, B + k * b, y0 + H * b, 3.4, i + j), '#fff') + (j ? '' : gP(gCap(A + k * a, B + k * a - 8, y0 + H * a + 1, 3, i + 9), '#fff')); }
  }); return s;
}
{
  const V = {walls: GPART.walls, roof: GPART.roof, fund: GPART.fund, lroof: GLIT.roof};
  GPART.fund = q => grTeil(q, V.fund(q)); GPART.walls = q => grTeil(q, (q.o('roof') ? '' : bsStuhl(q)) + V.walls(q), q.o('roof') ? 'g' : 'gmlr') + bsRoh(q); GPART.roof = q => grTeil(q, V.roof(q), q.o('tower') ? 'gml' : 'gmlr') + grHoch(q, bsLuken(q));
  GLIT.roof = q => (V.lroof ? V.lroof(q) : '') + grHoch(q, bsLuken(q, true));
}
