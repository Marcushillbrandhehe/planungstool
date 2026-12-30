// --- Das Haus im Bau: Solange etwas fehlt, sieht man eine ordentliche Baustelle statt leerer Wände. Der Dachstuhl steht schon, wenn das Dach noch fehlt,
// Fenster und Tür sind mit Brettern zu wie innen, davor liegen Ziegel, Balken und Sand. Mit Wänden, Dach, Tür und Fenstern verschwindet alles von selbst
const bsBau = q => q.o('fund') && !['walls', 'roof', 'door', 'win'].every(q.o);
const bsH = ['#c79a62', '#b98a52', '#d6ac76'];
// Bretter vor einer Öffnung x y w h
function bsBrett(x, y, w, h, n, seed) {
  const r = gRnd(seed), t = h / n; let s = ''; for (let i = 0; i < n; i++) { const a = gn((r() - 0.5) * 3.4), c = bsH[(i + seed) % 3], Y = y + i * t; s += '<g transform="rotate(' + a + ' ' + gn(x + w / 2) + ' ' + gn(Y) + ')">' + gR(x - 4, Y + 0.8, w + 8, t - 1.8, c, ' rx="1"') + gR(x - 4, Y + t - 2.2, w + 8, 1.2, shade(c, 0.7), gO(0.8)) + gL('M' + gn(x + 3) + ' ' + gn(Y + t * 0.42) + 'h' + gn(w * 0.4) + 'm6 1.6h' + gn(w * 0.3), shade(c, 0.8), 0.7) + gC(x - 0.6, Y + t / 2 - 0.4, 0.9, '#5f4a35') + gC(x + w + 0.6, Y + t / 2 - 0.4, 0.9, '#5f4a35') + '</g>'; } return s;
}
// Fenster und Tür zu, dazu in q.G.roh, was eine Hausform sonst noch hat
function bsRoh(q, nur) { // nur: allein die Vorderwand, für die Stadt
  const G = q.G, w = q.wall, st = mix(w, '#cfc6b6', 0.5), W = q.win, roof = q.o('roof'); let s = '';
  if (!q.o('win')) {
    if (!nur) s += G.sf.map((f, i) => { const ky = f.ky || 1; return hbSeit(G.b, f.u, gR(-13.4, 37, 26.8, 36, '#33272a') + bsBrett(-13.4, 39, 26.8, 33, 4, 6 + i) + gR(-13.4, 37, 26.8, 36, '#1a1423', gO(0.16)) + gR(-18, 74, 36, 3.2, shade(st, 0.82)), f.kx || 1, ky, (f.y || 0) + 54.5 * (1 - ky)); }).join('') + (roof && hsGie(q) && G.gf ? rGieb(q, gC(0, 0, 10, shade(st, 0.86)) + gC(0.6, 0, 7.8, '#33272a') + bsBrett(-5.6, -5.4, 11.2, 10.8, 2, 4)) : '');
    s += G.vf.map((f, i) => hsAn(f, gR(-3, 233.5, 52, 6.5, st, ' stroke="' + shade(w, 0.72) + '" stroke-width=".7"') + gR(0, 240, 46, 47, '#3d3029') + gR(0, 240, 46, 5, '#000', gO(0.3)) + bsBrett(0, 243, 46, 42, 4, 3 + i) + gR(-5, 287, 56, 4.4, st, ' rx="1"') + gR(-5, 290.4, 56, 1.4, '#000', gO(0.14)) + (W ? gSnow(-5, 51, 288, 4, 7 + i * 11) : ''))).join('');
  }
  if (!q.o('door') && G.tuer !== 0) { // Bautür aus Brettern mit einer Rampe
    const D = 'M388 322V280a22 22 0 0 1 44 0V322Z'; s += gP('M383 322V280a27 27 0 0 1 54 0V322H432V280a22 22 0 0 0-44 0V322Z', st, ' stroke="' + shade(w, 0.7) + '" stroke-width=".7"') + gP(D, '#3d3029') + '<clipPath id="hg-bst"><path d="' + D + '"/></clipPath><g clip-path="url(#hg-bst)">' + [0, 1, 2, 3, 4].map(i => gR(389 + i * 8.6, 262, 7.8, 60, bsH[i % 3]) + gL('M' + gn(392 + i * 8.6) + ' 270v18m1.600 6v20', shade(bsH[i % 3], 0.8), 0.7)).join('') + gR(388, 272, 44, 5, shade(bsH[1], 0.84)) + gR(388, 308, 44, 5, shade(bsH[1], 0.84)) + gP('M389 308L427 277H431L395 308Z', shade(bsH[1], 0.84)) + '</g>' + gC(426, 296, 1.7, '#3f4650');
    s += gP('M390 322H430L438 345H380Z', bsH[0]) + gP('M380 345H438V347.600H380Z', shade(bsH[0], 0.7)) + gL('M400 322L396 345M410 322V345M420 322L424 345', shade(bsH[0], 0.74), 0.9) + gL('M386 328H434M384 334H436M382 340H437', bsH[2], 1.8);
  }
  return s + (G.roh ? G.roh(q, nur) : '');
}
// Dachstuhl ohne Ziegel: hinten die dunklen Sparren, dann First, Pfetten und vorn die hellen
function bsStuhl(q) {
  const b = q.G.b, X = b.X, e = b.e, f = b.f, d = b.d, t = d * HBE, h = '#d0a067', dk = '#8c6a44', L = (p, z, c, w) => gL('M' + gn(p[0]) + ' ' + gn(p[1]) + 'L' + gn(z[0]) + ' ' + gn(z[1]), c, w, ' style="stroke-linecap:butt"'), zw = (p, z, u) => [p[0] + (z[0] - p[0]) * u, p[1] + (z[1] - p[1]) * u];
  const n = Math.max(6, Math.round(12 * b.w / 412)), U = [...Array(n)].map((_, i) => i / (n - 1)), fi = u => zw([X(175.5), f], [X(610.5), f], u), vo = u => zw([X(221), e + 5], [X(656), e + 5], u), hi = u => zw([X(128), e - t + 2], [X(563), e - t + 2], u), dy = p => [p[0] - 0.8, p[1]]; let s = '';
  s += hsPl([[b.x0, e], [b.x1, e], [b.x1 - d, e - t], [b.x0 - d, e - t]], '#3a2e2a') + [...Array(Math.floor((b.w - 12) / 25) + 1)].map((_, i) => gP('M' + gn(b.x0 + 7 + i * 25) + ' ' + gn(e) + 'h6l' + gn(-d) + ' ' + gn(-t) + 'h-6z', i % 2 ? '#a97e4e' : '#b58957')).join(''); // Decke aus Balken
  s += U.map(u => L(fi(u), hi(u), dk, 3.4)).join('') + L(zw([X(171.5), f], [X(124), e - t + 2], 0.5), zw([X(614.5), f], [X(567), e - t + 2], 0.5), shade(dk, 0.9), 2.6);
  s += gR(b.x0 - 4, e - 4, b.w + 8, 6, '#c79a62') + hsPl([[b.x0 - 4, e - 4], [b.x0 - 4 - d, e - 4 - t], [b.x0 - 4 - d, e + 2 - t], [b.x0 - 4, e + 2]], '#94703f') + gL('M' + gn(b.x0 - 4) + ' ' + gn(e - 4) + 'H' + gn(b.x1 + 4), '#e2bd87', 1.4);
  s += U.map(u => L(zw(fi(u), hi(u), 0.4), zw(fi(u), vo(u), 0.4), shade(h, 0.76), 3)).join('') + U.map(u => L(fi(u), vo(u), shade(h, 0.72), 5) + L(dy(fi(u)), dy(vo(u)), h, 3.4)).join('');
  const [a, z] = [zw([X(171.5), f], [X(217), e + 5], 0.44), zw([X(614.5), f], [X(660), e + 5], 0.44)]; s += L(a, z, shade(h, 0.72), 5) + L(dy(a), dy(z), mix(h, '#ffffff', 0.12), 3.2) + L([X(168), f], [X(614), f], shade(h, 0.7), 6.4) + L([X(168), f - 1], [X(614), f - 1], mix(h, '#ffffff', 0.2), 4);
  // Richtkranz am First
  if (q.G.kranz !== 0) s += hbAn((X(168) + X(614)) / 2 - 391, f - 112, gL('M392 109V82', '#8c6a44', 2.4) + gE(392, 84, 12, 4.6, 'none', ' stroke="#2f7d46" stroke-width="4.600"') + gE(392, 84, 12, 4.6, 'none', ' stroke="#58a868" stroke-width="1.800" stroke-dasharray="2.400 2.800"') + ['#e8495c', '#f5c542', '#5aa5e0', '#e8495c', '#f5c542'].map((c, i) => gL('M' + (381 + i * 5.5) + ' ' + (87 + (i % 2)) + 'q-2 6 0 9t0 8', c, 1.7)).join(''));
  return s + (q.win ? gSnow(X(168), X(616), f - 3, 3.4, 6) + gSnow(X(231), X(647), e - 3, 4.4, 6) : '');
}
// Baustelle vor dem Haus: Leiter, Ziegel auf der Palette, Balken, Sandhaufen mit Schaufel
function bsPlatz(q) {
  if (!bsBau(q)) return ''; const b = q.G.b, W = q.win, wa = q.o('walls'), dach = q.o('roof'); let s = '';
  if (wa && !dach) { // Gerüst rechts am Haus, eine Lage je Stockwerk
    const st = '#9aa5b1', X = [b.x1 - 79, b.x1 - 41, b.x1 - 3], oben = b.e + 2, Y = []; for (let y = 292; y > oben + 30; y -= 46) Y.push(y); s += X.map(x => gL('M' + gn(x) + ' 342V' + gn(oben), st, 3) + gL('M' + gn(x - 0.8) + ' 342V' + gn(oben), '#dfe5eb', 0.9)).join('') + Y.map((y, i) => { const u = i ? y + 44 : 338, o = y + 4; return gL('M' + gn(X[0]) + ' ' + u + 'L' + gn(X[1]) + ' ' + o + 'M' + gn(X[1]) + ' ' + u + 'L' + gn(X[2]) + ' ' + o, st, 1.6); }).join('') + Y.map(y => gL('M' + gn(X[0] - 4) + ' ' + (y - 16) + 'h84', st, 1.8) + gR(X[0] - 6, y, 88, 4.2, bsH[0]) + gR(X[0] - 6, y + 3, 88, 1.6, shade(bsH[0], 0.68)) + (W ? gSnow(X[0] - 5, X[0] + 81, y, 3, y) : '')).join('') + X.map(x => gR(x - 4, 341, 8, 2.4, '#6b7683')).join('');
  }
  if (wa) { const lx = q.G.lei || 330, o = dach ? b.e + 24 : b.e - 8, n = Math.floor((344 - o) / 11.4); s += gE(lx + 10, 345, 16, 2.4, '#14222f', gO(0.18)) + gL('M' + lx + ' 344l' + gn((344 - o) * 0.045) + ' ' + gn(o - 344) + 'M' + (lx + 15) + ' 344l' + gn((344 - o) * 0.045) + ' ' + gn(o - 344), '#a9743d', 3) + gL([...Array(n)].map((_, i) => 'M' + gn(lx + (10 + i * 11.4) * 0.045) + ' ' + gn(334 - i * 11.4) + 'h15').join(''), '#c79457', 2.2); }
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
// --- Dachfenster: Solange keine Gaube und kein Turm da ist, gliedern sie das Dach. Links gehören sie zum Dachzimmer, rechts zum Boden über dem Schlafzimmer.
// q.G.lu: l und r die Mitten links und rechts, k Größe, y Mitte in der Höhe
function bsLuk(q) { if (!q.o('roof') || q.rf === 'pagode' || q.rf === 'flach' || q.G.lu === 0) return []; const b = q.G.b, u = q.G.lu || {}; return [].concat(q.o('dormer') ? [] : u.l || [b.X(310), b.X(362)], q.o('tower') ? [] : u.r || [b.X(518), b.X(570)]); }
function bsLuken(q, licht) {
  const b = q.G.b, u = q.G.lu || {}, z = u.k || 1, M = q.rf === 'mansard', h = (M ? 17 : 13) * z * (u.k ? 1 : b.h), m = u.y || b.Y(M ? 187 : 193), y0 = m - h, y1 = m + h, k = (M ? 0.224 : q.rf === 'tonne' ? 0.1 : 0.4318) * b.sk / b.h, n = q.k === 'night';
  return bsLuk(q).map((c, i) => {
    const x = (y, d) => gn(c + d * z + (y - m) * k), Q = (a, b, u, v) => 'M' + x(u, a) + ' ' + gn(u) + 'L' + x(u, b) + ' ' + gn(u) + 'L' + x(v, b) + ' ' + gn(v) + 'L' + x(v, a) + ' ' + gn(v) + 'Z';
    if (licht) return gP(Q(-11, 11, y0 + 2.4 * z, y1 - 2.6 * z), n ? '#ffd877' : '#ffe6a6') + gL('M' + x(y0 + 2 * z, 0) + ' ' + gn(y0 + 2 * z) + 'L' + x(y1 - 2.6 * z, 0) + ' ' + gn(y1 - 2.6 * z), n ? '#8d7a5a' : '#a89a8a', 1.6 * z);
    return gP(Q(-16, 17, y0 - z, y1 + 4 * z), '#14101c', gO(0.2)) + gP(Q(-15, 15, y0 - 3 * z, y1 + 2 * z), shade('#8a919b', 0.72)) + gP(Q(-13.4, 13.4, y0, y1), '#f3efe6') + gP(Q(-11, 11, y0 + 2.4 * z, y1 - 2.6 * z), 'url(#hg-glass)') + gP('M' + x(y0 + 2.4 * z, -4) + ' ' + gn(y0 + 2.4 * z) + 'L' + x(y0 + 2.4 * z, 4) + ' ' + gn(y0 + 2.4 * z) + 'L' + x(y1 - 2.6 * z, -5) + ' ' + gn(y1 - 2.6 * z) + 'L' + x(y1 - 2.6 * z, -10) + ' ' + gn(y1 - 2.6 * z) + 'Z', '#fff', gO(0.34)) + gL('M' + x(y0 + 2 * z, 0) + ' ' + gn(y0 + 2 * z) + 'L' + x(y1 - 2.6 * z, 0) + ' ' + gn(y1 - 2.6 * z), '#f3efe6', 1.8 * z) + gP(Q(-14.4, 14.4, y1 - 0.4, y1 + 2.6 * z), '#c9cfd6') + (q.win ? gP(gCap(+x(y0, -15), +x(y0, 15), y0, 4.4, i + 4), '#fff') : '');
  }).join('');
}
// --- Solarfeld: Reihen in der Dachschräge, die Kamin, Gaube und Turm frei lassen. Je Dachform am Musterhaus: Höhe des Firsts, Höhe der Fläche, Schräge, Reihen als Anteil der Höhe. Links und rechts endet jede Reihe am Rand der Dachfläche.
// q.G.sol ändert das für eine Hausform: a b Enden, w Breite eines Moduls, z Reihen
const SOF = {mansard: [112, 46, 33.2, [[0.12, 0.86]]], tonne: [116, 42, 9, [[0.08, 0.86]]], pagode: [116, 48, 2, [[0.12, 0.8]]], sattel: [112, 110, 47.5]};
const SOW = 21.4;
// Was dem Solarfeld im Weg steht, als [links, rechts, oben, unten] im Bild. gau: die Gaube zählt mit
function soWeg(q, gau) {
  const G = q.G, T = [], um = (o, r) => { const k = (o && o[2]) || 1, x = o ? o[0] : 0, y = o ? o[1] : 0; return [r[0] * k + x, r[1] * k + x, r[2] * k + y, r[3] * k + y]; };
  if (q.o('chim')) T.push(um(G.ch, [456, 496, 0, 149])); if (gau && q.o('dormer')) T.push(G.gaT || um(G.ga, [463, 543, 146, 230])); if (q.o('tower')) T.push(G.tuT || [G.b.X(392), 900, 0, 300]);
  return T.concat(G.frei ? G.frei(q) : []);
}
const soFrei = q => soWeg(q).map(t => [t[0], t[1]]);
const soMass = q => { const b = q.G.b, o = q.G.sol || {}, F = (o.F || {})[q.rf] || SOF[q.rf] || SOF.sattel; return {y0: b.Y(F[0]), H: F[1] * b.h, k: F[2] * b.sk, a: o.a != null ? o.a : -900, z: o.b != null ? o.b : 1900, w: o.w || SOW, Z: F[3] || o.z || [[0.08, 0.3], [0.325, 0.545]]}; };
// linker und rechter Rand der Dachfläche in der Höhe y
function soRand(q) { const b = q.G.b, H = HSF[q.rf], L = (q.rf === 'treppe' ? [H.f] : H.u ? [H.u, H.f] : [hdFl(q.rf)]).map(P => b.v(P)); return y => { let l = 1900, r = -900; L.forEach(P => P.forEach((p, i) => { const n = P[(i + 1) % P.length]; if (p[1] === n[1] || (y - p[1]) * (y - n[1]) > 0) return; const x = p[0] + (n[0] - p[0]) * (y - p[1]) / (n[1] - p[1]); l = Math.min(l, x); r = Math.max(r, x); })); return [l, r]; }; }
// Heraus kommen Stücke [x am First, Anzahl, v oben, v unten]. Jede Reihe füllt die Lücken zwischen dem, was im Weg steht, und steht möglichst in der Flucht der Reihe darüber
function soFeld(q) {
  const {y0, H, k, a: a0, z: z0, w, Z} = soMass(q), T = soWeg(q, true), R = soRand(q), m = 11.5 * q.G.b.sk, L = []; let ob = []; Z.forEach(([v0, v1]) => {
    const o = R(y0 + v0 * H + 0.1), u = R(y0 + v1 * H), ya = y0 + v0 * H, yb = y0 + v1 * H; let F = [[Math.max(a0, o[0] - k * v0 + m, u[0] - k * v1 + m), Math.min(z0, o[1] - k * v0 - m, u[1] - k * v1 - m)]];
    T.forEach(t => { if (yb < t[2] || ya > t[3]) return; const l = t[0] - k * Math.min(v1, (t[3] - y0) / H), r = t[1] - k * Math.max(v0, (t[2] - y0) / H); F = F.flatMap(([a, z]) => [[a, Math.min(z, l)], [Math.max(a, r), z]]).filter(f => f[1] - f[0] >= 2 * w); });
    // s: so viel Spiel hat ein Stück von a bis z. Passt es unter eines der oberen Reihe, haben beide dasselbe Spiel
    ob = F.map(([a, z]) => { const n = Math.floor((z - a) / w), S = {a, z: z - n * w, n, v0, v1}; if (n > 1) L.push(S); ob.some(P => { for (let j = -n; j <= P.n; j++) { const l = Math.max(P.a + j * w, S.a), r = Math.min(P.z + j * w, S.z); if (l <= r && j < P.n && j + n > 0) { P.a = l - j * w; P.z = r - j * w; S.ob = P; S.j = j; return true; } } return false; }); return S; });
  }); const x = S => (S.ob ? x(S.ob) + S.j * w : (S.a + S.z) / 2); return L.map(S => [x(S), S.n, S.v0, S.v1]);
}
// Auf dem Flachdach stehen die Module schräg auf Gestellen: ihre Plätze
function soFlach(q) { const b = q.G.b, k = b.sk, o = q.G.sol || {}, a = b.X(188), z = o.b != null ? o.b : b.X(608), T = soFrei(q), L = []; for (let x = a; x + 40 * k <= z;) { const t = T.find(t => x + 38 * k > t[0] && x - 7 * k < t[1]); if (t) x = t[1] + 8 * k; else { L.push(x); x += 42 * k; } } return L; }
function soBild(q) {
  const {y0, H, k, w} = soMass(q), P = (x, v) => gn(x + k * v) + ' ' + gn(y0 + H * v), Q = (a, b, u, v) => 'M' + P(a, u) + 'L' + P(b, u) + 'L' + P(b, v) + 'L' + P(a, v) + 'Z'; let s = '';
  soFeld(q).forEach(([x, n, a, b], j) => {
    const z = x + n * w, h = b - a; let g = '', l = '', m = '', gl = ''; s += gP(Q(x + 1, z + 4, a + 0.03, b + 0.05), '#14101c', gO(0.24)) + gP(Q(x - 1.4, z + 1.4, a - 0.012, b + 0.018), '#dfe6ee') + gP(Q(x - 1.4, z + 1.4, b, b + 0.03), '#8e99a6');
    for (let i = 0; i < n; i++) { const A = x + i * w + 0.7, B = A + w - 1.4, c = (B - A) / 3; g += Q(A, B, a, b); m += 'M' + P(A + c, a) + 'L' + P(A + c, b) + 'M' + P(A + 2 * c, a) + 'L' + P(A + 2 * c, b); [0.25, 0.5, 0.75].forEach(t => { l += 'M' + P(A, a + h * t) + 'L' + P(B, a + h * t); }); if (i % 3 === 1) gl += 'M' + P(A + 9, a) + 'L' + P(A + 16, a) + 'L' + P(A + 7, b) + 'L' + P(A, b) + 'Z'; }
    s += gP(g, 'url(#hg-pv)') + gL(m + l, '#6f93dd', 0.6, gO(0.6)) + gP(gl, '#fff', gO(0.16)) + gL('M' + P(x, a) + 'L' + P(z, a), '#fff', 0.8, gO(0.7));
    if (q.win) for (let i = 0; i < n; i += 3) { const A = x + i * w, B = Math.min(z, A + 3 * w - 4); s += gP(gCap(A + k * b, B + k * b, y0 + H * b, 3.4, i + j), '#fff') + (j ? '' : gP(gCap(A + k * a, B + k * a - 8, y0 + H * a + 1, 3, i + 9), '#fff')); }
  }); return s;
}
// Wand und Dach mit allen Feinheiten. Was eine Hausform zusätzlich hat, steht in q.G: hint (hinter dem Haus), walls, roof, vord und so weiter. daB stB: das große Dach und sein Dachstuhl haben einen anderen Block als die Wände. wand dachZ: die Form zeichnet Wände oder Dach ganz selbst
const hfMitB = (q, b) => (b ? Object.assign({}, q, {G: Object.assign({}, q.G, {b})}) : q);
GPART.walls = q => (q.G.hint ? q.G.hint(q) : '') + (q.o('roof') ? '' : bsStuhl(hfMitB(q, q.G.stB)) + (q.G.stuhl ? q.G.stuhl(q) : '')) + (q.G.wand ? q.G.wand(q) : hdWand(q, hsWalls(q))) + (q.G.walls ? q.G.walls(q) : '') + bsRoh(q);
GPART.roof = q => (q.G.dachZ ? q.G.dachZ(q) : (d => hdDach(d, hsDach(d)))(hfMitB(q, q.G.daB)) + bsLuken(q)) + (q.G.roof ? q.G.roof(q) : '');
// Steht das Haus schräg (q.G.dreh: Neigung und das x, an dem es auf seiner Höhe bleibt), steigen alle seine Teile gleichmäßig nach rechts an
const hfDy = (G, x) => (G.dreh ? -G.dreh[0] * (x - G.dreh[1]) : 0), hfDr = (q, s) => (s && q.G && q.G.dreh ? '<g transform="matrix(1 ' + gn4(-q.G.dreh[0]) + ' 0 1 0 ' + gn(q.G.dreh[0] * q.G.dreh[1]) + ')">' + s + '</g>' : s);
{ const d = GPART.door, l = GLIT.door; GPART.door = q => (q.o('walls') ? hdGruen(q) : '') + d(q) + hdLat(q); GLIT.door = q => l(q) + hdLatL(q) + (q.G.llat ? q.G.llat(q) : ''); }
GLIT.roof = q => (q.G.dachZ ? '' : bsLuken(q, true)) + (q.G.lroof ? q.G.lroof(q) : '');
['win', 'door'].forEach(id => { const g = GPART[id]; GPART[id] = q => hfRah(q, g(q)); });
['fund', 'walls', 'roof', 'win', 'tower', 'door', 'boxes', 'solar', 'chim', 'dormer', 'lights', 'moonfl'].forEach(id => { const g = GPART[id], l = GLIT[id]; GPART[id] = q => hfDr(q, g(q)); if (l) GLIT[id] = q => hfDr(q, l(q)); });
