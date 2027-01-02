// --- Parlament (bis v72 Rathaus): sieben Stufen, jede mit eigenem Haus. l zählt die Ausbauten, 0 bis 6
const PAG = '#d9ae45';
const paWort = (K, x0, x1, y, z, h, c, w) => kiV(K, x0, x1, y, z, kiT('PARLAMENT', (x1 - x0) / 2, h, h, c, w)); // Schrift über dem Eingang
const paUhr = (x, y, z, r) => { const X = stX(x, y), Y = stY(x, y, z); return gC(X, Y, r, '#fffdf6', ' stroke="#c9a24a" stroke-width="' + gn(r * 0.24) + '"') + gL('M' + gn(X) + ' ' + gn(Y - r * 0.66) + 'V' + gn(Y) + 'L' + gn(X + r * 0.48) + ' ' + gn(Y + r * 0.24), '#3c4658', r * 0.18); };
const paFahne = (K, x, y, z, h, c) => K.ln('#8b95a5', 1, [x, y, z], [x, y, z + h]) + K.pg(c || '#2f8a4c', [x, y, z + h], [x + 9, y, z + h - 3], [x + 18, y, z + h - 1], [x + 18, y, z + h - 11], [x + 9, y, z + h - 13], [x, y, z + h - 10]) + K.pg('#fffdf6', [x, y, z + h - 3.6], [x + 9, y, z + h - 6.6], [x + 18, y, z + h - 4.6], [x + 18, y, z + h - 7.8], [x + 9, y, z + h - 9.8], [x, y, z + h - 6.8]);
const paTor = (K, x0, x1, y, z, h, c) => gP('M' + sP(x0, y, z) + 'L' + sP(x1, y, z) + 'L' + sP(x1, y, z + h * 0.66) + 'Q' + sP((x0 + x1) / 2, y, z + h * 1.24) + ' ' + sP(x0, y, z + h * 0.66) + 'Z', c); // Tür mit Bogen
const paPflaster = (K, x0, x1, y0, y1) => { let d = ''; for (let i = x0 + 16; i < x1; i += 16) d += 'M' + sP(i, y0) + 'L' + sP(i, y1); for (let i = y0 + 16; i < y1; i += 16) d += 'M' + sP(x0, i) + 'L' + sP(x1, i); return K.gr(x0, x1, y0, y1, K.pf) + gL(d, '#b9ab90', 0.5, gO(0.5)); };
// Stufe 1: kleines Haus aus Fachwerk mit Glockenturm unter einer alten Linde
function pa1(K) {
  const w = '#f7eed9', h = '#7a4e30', d = '#a8503a', y = 124, x = 146, B = (a, b) => K.ln(h, 1.5, a, b), L = (a, z0, b, z1) => B([a, y + 0.4, z0], [b, y + 0.4, z1]), R = (a, z0, b, z1) => B([x + 0.4, a, z0], [x + 0.4, b, z1]);
  let s = K.gr(4, 196, 4, 196, K.gras) + K.gr(90, 110, 128, 197, K.pf) + K.disc(100, 162, 0, 26, K.pf) + K.tree(160, 26, 1) + K.tree(26, 74, 0.9, 1) + K.sh(54, 148, 60, 126) + K.box(54, x, 60, y, 0, 40, w) + K.L(54, x, y + 0.2, 0, 4, '#b9a98a') + K.R(x + 0.2, 60, y, 0, 4, '#b9a98a');
  s += [54, 72, 90, 110, 128, 146].map(a => L(a, 4, a, 40)).join('') + L(54, 22, 90, 22) + L(110, 22, 146, 22) + L(54, 39, 146, 39) + L(54, 4, 72, 22) + L(146, 4, 128, 22) + [60, 81, 103, 124].map(a => R(a, 4, a, 40)).join('') + R(60, 22, 124, 22) + R(60, 39, 124, 39) + R(60, 4, 81, 22) + R(124, 4, 103, 22);
  s += K.wL(56, 88, y + 0.5, 24, 37, 2, 1, 0.56, 0.94) + K.wL(112, 144, y + 0.5, 24, 37, 2, 1, 0.56, 0.94) + K.wL(73, 89, y + 0.5, 6, 20, 1, 1, 0.6, 0.94) + K.wL(111, 127, y + 0.5, 6, 20, 1, 1, 0.6, 0.94) + K.wR(x + 0.5, 62, 122, 24, 37, 3, 1, 0.5, 0.94) + K.wR(x + 0.5, 82, 102, 6, 20, 1, 1, 0.5, 0.94);
  s += K.sat(54, x, 60, y, 40, 38, d, w, 0, 6) + [[74, 57], [110, 57]].map(p => R(p[0], 40, p[0], p[1])).join('') + R(92, 40, 92, 74) + R(70, 53, 114, 53) + K.wR(x + 0.6, 80, 104, 54, 64, 2, 1, 0.6, 0.9);
  s += K.box(90, 110, 82, 102, 64, 96, w) + K.L(93, 107, 102.3, 78, 92, '#5b4634') + K.R(110.3, 85, 99, 78, 92, '#4c3a2b') + gP('M' + sP(97, 102.5, 80) + 'Q' + sP(97, 102.5, 90) + ' ' + sP(100, 102.5, 90) + 'Q' + sP(103, 102.5, 90) + ' ' + sP(103, 102.5, 80) + 'Z', '#e0b23c') + [[90, 102], [110, 102], [110, 82]].map(p => K.ln(h, 1.3, [...p, 66], [...p, 96])).join('') + K.walm(90, 110, 82, 102, 96, 24, d, 5) + paFahne(K, 100, 92, 118, 24);
  s += K.box(88, 112, 124, 136, 0, 3, '#cfc4ae') + paTor(K, 93, 107, y + 0.8, 3, 22, '#3f6f4a') + gC(stX(104, y + 1), stY(104, y + 1, 12), 0.7, '#f2cf77') + kiV(K, 78, 122, y + 1.4, 37, gR(0, 0, 44, 9, '#3f6f4a', ' rx="1.2"')) + paWort(K, 78, 122, y + 1.6, 36.4, 6.4, '#fffdf6', 37);
  return s + K.bush(66, 132, 0.8, '#f3a5bd') + K.bush(80, 133, 0.75, '#ffd84d') + K.bush(122, 133, 0.75, '#ffffff') + K.bush(136, 132, 0.8, '#f3a5bd') + K.disc(44, 158, 0, 20, '#1d2a20', gO(0.12)) + K.tree(36, 150, 1.5) + K.bank(58, 172) + K.man(94, 166, '#c65a50') + K.man(106, 160, '#39577c', '#8a5b3c') + K.man(60, 164, '#5fa278') + K.box(152, 166, 150, 164, 0, 9, '#b9a98a', K.W ? '#dbe9f0' : '#5f9fbd') + [[152, 164], [166, 150]].map(p => K.ln(h, 1.4, [...p, 0], [...p, 28])).join('') + K.walm(150, 168, 148, 166, 28, 12, d, 3) + K.lamp(120, 178) + K.lamp(80, 190) + K.bush(178, 180, 0.9, '#ffd84d') + K.bush(20, 188, 0.8, '#ffffff');
}
// Stufe 2: Steinhaus mit Uhrturm
function pa2(K, U) {
  const c = '#e6d5b4', st = '#fbf4e4', d = '#5a6d7c', y = 122, x = 170; let s = K.gr(4, 196, 4, 196, K.gras) + paPflaster(K, 26, 174, 124, 196) + K.tree(14, 40, 0.9) + K.tree(186, 30, 0.85, 1) + K.sh(30, 170, 50, 122) + K.box(30, x, 50, y, 0, 60, c);
  s += K.L(30, x, y + 0.2, 0, 6, '#b9a582') + K.R(x + 0.2, 50, y, 0, 6, '#b9a582') + K.wL(34, 84, y, 9, 28, 3, 1, 0.5, 0.94) + K.wL(116, 166, y, 9, 28, 3, 1, 0.5, 0.94) + K.wL(34, 84, y, 36, 56, 3, 1, 0.5, 0.94) + K.wL(116, 166, y, 36, 56, 3, 1, 0.5, 0.94) + K.wR(x, 52, 120, 9, 28, 4, 1, 0.46, 0.94) + K.wR(x, 52, 120, 36, 56, 4, 1, 0.46, 0.94) + K.L(30, x, y + 0.4, 30.5, 33, st) + K.R(x + 0.4, 50, y, 30.5, 33, st);
  s += [[30, 35], [165, 170]].map(p => K.L(p[0], p[1], y + 0.5, 6, 60, st)).join('') + [[117, 122], [50, 55]].map(p => K.R(x + 0.5, p[0], p[1], 6, 60, st)).join('') + K.walm(30, x, 50, y, 60, 34, d, 5, 0.62) + [[56, 66], [134, 144]].map(p => K.box(p[0], p[1], 92, 102, 72, 92, '#a5604c')).join('');
  s += K.box(87, 113, 73, 99, 80, 118, st) + K.L(87, 113, 99.3, 80, 83, c) + K.L(86, 114, 99.6, 114, 118, c) + K.R(113.4, 73, 99.6, 114, 118, c) + paUhr(100, 99.6, 101, 4.4) + K.wR(113, 77, 95, 92, 110, 1, 1, 0.5, 0.9) + K.walm(87, 113, 73, 99, 118, 30, '#4f7a72', 4) + paFahne(K, 100, 86, 146, 24);
  s += K.box(82, 118, 116, 132, 0, 66, st) + K.sat(82, 118, 96, 132, 66, 18, d, st, 1, 3) + gC(stX(100, 132.4), stY(100, 132.4, 73), 2, PAG) + K.box(80, 120, 132, 146, 0, 4, '#cfc4ae') + K.box(84, 116, 132, 141, 0, 8, '#d9cfbb') + paTor(K, 92, 108, 132.5, 8, 24, '#6b4430') + K.ln('#4e2e1c', 0.7, [100, 132.7, 8], [100, 132.7, 30]) + K.wL(86, 114, 132, 44, 62, 2, 1, 0.56, 0.94) + kiV(K, 82, 118, 132.6, 42, gR(1, 0, 34, 8, '#2f5f4a', ' rx="1"')) + paWort(K, 82, 118, 132.8, 41.2, 5.6, '#fffdf6', 30);
  return s + U.bk(36, 82, 122, 36, 3) + U.bk(118, 164, 122, 36, 3) + U.fa(70, 150, 50, '#2f8a4c') + U.fa(128, 150, 50, '#f2cf77') + K.tree(24, 158, 1) + K.tree(180, 160, 0.95) + K.bank(48, 164) + K.bank(150, 170) + K.bush(40, 136, 0.8, '#f2496b') + K.bush(56, 136, 0.8, '#ffffff') + K.bush(144, 136, 0.8, '#ffd84d') + K.bush(160, 136, 0.8, '#f2496b') + K.man(96, 166, '#c65a50') + K.man(110, 172, '#39577c', '#8a5b3c') + K.man(52, 174, '#7f6bb0') + K.lamp(76, 184) + K.lamp(126, 186) + K.bush(14, 188, 0.8, '#ffd84d') + K.bush(188, 190, 0.8, '#f3a5bd');
}
// Stufe 3: das frühere Rathaus mit Arkaden, Fahnen und Blumen
function pa3(K, U) {
  const c = '#e7c9a0', st = '#f7efdf'; let s = paPflaster(K, 4, 196, 4, 196) + K.sh(18, 182, 40, 132) + K.box(18, 182, 40, 130, 0, 66, c);
  [[18, 78], [122, 182]].forEach(w => { const n = 4, e = (w[1] - w[0]) / n; s += K.wL(w[0], w[1], 130, 32, 62, n, 1, 0.52, 0.76); for (let i = 0; i < n; i++) { const x = w[0] + i * e + e * 0.18, z = e * 0.64; s += gP('M' + sP(x, 130, 0) + 'L' + sP(x + z, 130, 0) + 'L' + sP(x + z, 130, 17) + 'Q' + sP(x + z / 2, 130, 28) + ' ' + sP(x, 130, 17) + 'Z', K.lit ? STLIT : '#7d5a44'); } s += K.L(w[0], w[1], 130.3, 28, 30, st); });
  s += K.wR(182, 40, 130, 6, 62, 5, 2, 0.46, 0.7) + K.walm(18, 182, 40, 130, 66, 38, '#9a4a38', 5, 0.55) + [44, 156].map(x => K.box(x - 8, x + 8, 108, 122, 74, 90, st) + K.wL(x - 8, x + 8, 122, 76, 88, 1, 1, 0.6, 0.8) + K.sat(x - 8, x + 8, 104, 122, 90, 10, '#9a4a38', st, 1, 2)).join('') + K.box(78, 122, 86, 146, 0, 126, st) + K.wL(80, 120, 146, 42, 92, 2, 2, 0.5, 0.62) + K.wR(122, 104, 146, 72, 100, 1, 1, 0.5, 0.8) + paTor(K, 90, 110, 146.3, 4, 26, '#6b4430') + K.ln('#4e2e1c', 0.7, [100, 146.5, 4], [100, 146.5, 28]) + K.L(76, 124, 146.4, 95, 97, c) + paUhr(100, 146, 112, 5.4) + kiV(K, 78, 122, 146.5, 41, gR(1, 0, 42, 8.6, '#7a3a2c', ' rx="1"')) + paWort(K, 78, 122, 146.7, 40.2, 6.2, '#fffdf6', 36);
  s += K.walm(78, 122, 86, 146, 126, 52, '#4f7a72', 4) + paFahne(K, 100, 116, 176, 26) + K.box(84, 116, 146, 156, 0, 4, '#cfc7b7') + K.tree(28, 178, 0.9) + K.tree(174, 178, 0.9) + K.bank(58, 180) + K.bank(142, 180);
  return s + U.bk(20, 76, 132, 33, 4) + U.bk(124, 180, 132, 33, 4) + [30, 50].map((x, i) => U.fa(x, 154, 52, ['#5b8fbf', '#f2cf77'][i])).join('') + [140, 160].map((x, i) => U.fa(x, 154, 52, ['#f2cf77', '#5b8fbf'][i])).join('') + U.li([[18, 134, 72], [78, 134, 72]], 7) + U.li([[122, 134, 72], [182, 134, 72]], 7) + [20, 34, 48, 152, 166, 180].map((x, i) => K.bush(x, 164, 0.7, ['#f2496b', '#ffd84d', '#ffffff'][i % 3])).join('') + K.man(100, 178, '#c65a50') + K.man(114, 184, '#39577c', '#8a5b3c') + K.man(84, 170, '#7f6bb0') + K.lamp(76, 188) + K.lamp(128, 190);
}
// Kuppel aus Glas mit Rippen, Spiegelkegel und einer Rampe, auf der man nach oben läuft. go: Rippen aus Gold
function paKuppel(K, x, y, r, z, h, go) {
  const X = stX(x, y), R = r * PR[4], S1 = r * PR[5], A = stY(x, y, z), H = h * SC, P = (f, t) => { const a = f * Math.PI / 180, b = t * Math.PI / 180; return [x + r * Math.cos(b) * Math.cos(a), y + r * Math.cos(b) * Math.sin(a), z + h * Math.sin(b)]; }, bo = l => 'M' + l.map(p => sP(...p)).join('L'), rp = go ? '#e2b84e' : '#ffffff', lit = K.lit;
  const mer = f => bo([0, 12, 24, 36, 48, 60, 70, 78].map(t => P(f, t))), kreis = t => { const b = t * Math.PI / 180, q = r * Math.cos(b); return gE(X, stY(x, y, z + h * Math.sin(b)), q * PR[4], q * PR[5], 'none', ' stroke="' + rp + '" stroke-width="' + (go ? 0.75 : 0.6) + '" stroke-opacity=".9"'); };
  const huel = 'M' + gn(X - R) + ' ' + gn(A) + 'A' + gn(R) + ' ' + gn(S1) + ' 0 0 0 ' + gn(X + R) + ' ' + gn(A) + 'A' + gn(R) + ' ' + gn(H) + ' 0 0 0 ' + gn(X - R) + ' ' + gn(A) + 'Z';
  let s = (lit ? gE(X, A - H * 0.45, R * 1.7, H * 1.25, 'url(#hg-stg)', gO(0.9)) : '') + gP(huel, lit ? 'rgb(255,222,142)' : '#cfe8f3') + gP('M' + gn(X + (K.r ? -R : R)) + ' ' + gn(A) + 'A' + gn(R) + ' ' + gn(S1) + ' 0 0 ' + (K.r ? 0 : 1) + ' ' + gn(X) + ' ' + gn(A + S1) + 'Q' + gn(X + (K.r ? -1 : 1) * R * 0.62) + ' ' + gn(A - H * 0.3) + ' ' + gn(X) + ' ' + gn(A - H) + 'A' + gn(R) + ' ' + gn(H) + ' 0 0 ' + (K.r ? 0 : 1) + ' ' + gn(X + (K.r ? -R : R)) + ' ' + gn(A) + 'Z', lit ? 'rgb(240,196,112)' : '#a4cde0', gO(0.85));
  // Spiegelkegel in der Mitte, oben breit
  s += gP('M' + gn(X - R * 0.36) + ' ' + gn(A - H * 0.8) + 'H' + gn(X + R * 0.36) + 'L' + gn(X + R * 0.1) + ' ' + gn(A + S1 * 0.3) + 'H' + gn(X - R * 0.1) + 'Z', lit ? 'rgb(255,247,214)' : '#f4fafc', gO(0.95)) + gL([-0.2, 0, 0.2].map(q => 'M' + gn(X + R * q * 1.2) + ' ' + gn(A - H * 0.8) + 'L' + gn(X + R * q * 0.4) + ' ' + gn(A + S1 * 0.3)).join(''), lit ? 'rgb(214,170,96)' : '#9dbccb', 0.5);
  // Rampe: zweimal herum bis unter die Spitze, vorn kräftig, hinten blass
  const ra = [[], []]; let f0 = -1; for (let i = 0; i <= 96; i++) { const f = -60 + i * 7.5, a = f * Math.PI / 180, v = Math.cos(a) + Math.sin(a) > 0 ? 1 : 0, q = P(f, 4 + i * 0.66); if (v !== f0) { ra[v].push([]); f0 = v; } ra[v][ra[v].length - 1].push([x + (q[0] - x) * 0.94, y + (q[1] - y) * 0.94, q[2]]); }
  s += gL(ra[0].filter(l => l.length > 1).map(bo).join(''), lit ? 'rgb(214,160,84)' : '#8fb4c6', 0.8, gO(0.7)) + gL(ra[1].filter(l => l.length > 1).map(bo).join(''), lit ? 'rgb(176,112,48)' : '#5e8ba2', 1.5) + ra[1].filter(l => l.length > 9).map((l, i) => [0.24, 0.5, 0.72].map((t, j) => { const p = l[Math.floor(l.length * t)]; return gC(stX(p[0], p[1]), stY(...p) - 1.5, 0.95, ['#c65a50', '#39577c', '#5fa278', '#e08b48'][(i + j) % 4]); }).join('')).join('');
  s += gL([-45, -22, 0, 22, 45, 68, 90, 112, 135].map(mer).join(''), rp, go ? 1 : 0.8) + [0, 16, 32, 47, 62].map(kreis).join(''); const [, , oz] = P(0, 78), rr = r * Math.cos(78 * Math.PI / 180);
  return s + K.cyl(x, y, rr + 1.5, oz - 1, oz + 3, go ? PAG : '#eef3f6', lit ? 'rgb(255,240,190)' : '#dcebf2') + gL('M' + gn(X - R * 0.72) + ' ' + gn(A - H * 0.3) + 'Q' + gn(X - R * 0.6) + ' ' + gn(A - H * 0.68) + ' ' + gn(X - R * 0.32) + ' ' + gn(A - H * 0.86), '#ffffff', 1.3, gO(0.75));
}
// Stufe 4 bis 7: Säulenhalle, dazu Flügel und Türme, die Glaskuppel und zuletzt Gold, Wasser und Lichter
function paSaal(K, U, l) {
  const W = K.W, gr = l > 3, ku = l > 4, go = l > 5, c = '#ecdfc4', st = '#fbf5e8', sk = '#d8c9a8', da = gr ? '#5f8f86' : '#74848f', X0 = gr ? 14 : 26, X1 = gr ? 186 : 174, Y0 = gr ? 22 : 32, Y1 = gr ? 112 : 108, Z = gr ? 88 : 80;
  let s = paPflaster(K, 4, 196, 4, 196) + K.gr(8, 48, 134, 192, K.gras) + K.gr(152, 192, 134, 192, K.gras) + K.sh(X0 - 4, X1 + 4, Y0 - 4, Y1 + 4) + K.box(X0 - 4, X1 + 4, Y0 - 4, Y1 + 4, 0, 6, sk) + K.box(X0, X1, Y0, Y1, 6, Z, c);
  // Vorderseite: Sockel mit Bögen, darüber hohe Fenster zwischen Wandpfeilern
  const fl = (a, b, n) => { const e = (b - a) / n; let t = K.L(a, b, Y1 + 0.2, 6, 32, '#e0d0ad'); for (let i = 0; i < n; i++) { const m = a + (i + 0.5) * e; t += paTor(K, m - 4.2, m + 4.2, Y1 + 0.4, 10, 18, K.lit ? STLIT : '#6f8ea3') + K.L(a + i * e - 1.6, a + i * e + 1.6, Y1 + 0.8, 34, Z - 8, st); } return t + K.L(b - 1.6, b + 1.6, Y1 + 0.8, 34, Z - 8, st) + K.wL(a, b, Y1 + 0.4, 37, Z - 10, n, 1, 0.5, 0.96) + K.L(a, b, Y1 + 0.9, 31, 34, st); };
  const n = gr ? 2 : 3; s += fl(gr ? 44 : 30, 62, n) + fl(138, gr ? 156 : 170, n);
  const ry0 = gr ? 54 : Y0 + 4, ry1 = gr ? 82 : Y1 - 4, rn = gr ? 2 : 5, re = (ry1 - ry0) / rn; s += K.R(X1 + 0.2, Y0, Y1, 6, 32, '#e0d0ad') + K.wR(X1 + 0.3, ry0, ry1, 11, 27, rn, 1, 0.5, 0.96) + K.wR(X1 + 0.3, ry0, ry1, 37, Z - 10, rn, 1, 0.5, 0.96) + Array.from({length: rn + 1}, (_, i) => K.R(X1 + 0.7, ry0 + i * re - 1.6, ry0 + i * re + 1.6, 34, Z - 8, st)).join('') + K.R(X1 + 0.9, Y0, Y1, 31, 34, st);
  s += K.box(X0 - 3, X1 + 3, Y0 - 3, Y1 + 3, Z - 6, Z, st, W ? STSN : '#cfc8b8');
  if (!gr) s += K.walm(X0, X1, Y0, Y1, Z, 22, da, -4, 0.74) + paFahne(K, 52, 74, Z + 20, 24) + paFahne(K, 148, 74, Z + 20, 24);
  else {
    s += K.gr(X0 + 2, X1 - 2, Y0 + 2, Y1 - 2, W ? '#ffffff' : '#a9b3b9', Z + 0.2) + (ku ? U.pv(46, 64, 30, 50, Z, 2) + U.pv(138, 156, 30, 50, Z, 2) + U.pv(138, 156, 60, 80, Z, 2) + U.gd(46, 64, 60, 84, Z, [[50, 80], [60, 78]]) : '');
    const turm = (a, b, z0) => K.box(a, a + 32, b, b + 32, z0, Z + 26, st) + K.wL(a + 2, a + 30, b + 32, Z + 4, Z + 20, 2, 1, 0.5, 0.9) + K.wR(a + 32, b + 2, b + 30, Z + 4, Z + 20, 2, 1, 0.5, 0.9) + K.box(a - 2, a + 34, b - 2, b + 34, Z + 22, Z + 26, c) + (go ? K.cyl(a + 16, b + 16, 12, Z + 26, Z + 31, st) + K.dome(a + 16, b + 16, 13, Z + 31, 17, PAG) + K.cone(a + 16, b + 16, 2.4, Z + 47, 10, PAG) : K.walm(a + 2, a + 30, b + 2, b + 30, Z + 26, 14, '#5f8f86', 2));
    s += turm(10, 18, Z) + K.box(X1, 190, 18, 50, 6, Z, st) + K.wR(190, 20, 48, 11, 27, 2, 1, 0.46, 0.96) + K.wR(190, 20, 48, 37, Z - 10, 2, 1, 0.46, 0.96) + turm(158, 18, Z);
    if (ku) s += K.cyl(100, 64, 41, Z, Z + 8, sk) + K.cyl(100, 64, 38, Z + 8, Z + 15, st, W ? STSN : '#e4ecef') + paKuppel(K, 100, 64, 36, Z + 15, 64, go) + (go ? K.cone(100, 64, 4, Z + 79, 20, PAG) + gP(vStar(stX(100, 64), stY(100, 64, Z + 104), 4.4, 1.9, 5), K.lit ? 'rgb(255,226,130)' : '#f0c755') : paFahne(K, 100, 64, Z + 81, 22));
    else s += K.box(72, 128, 40, 92, Z, Z + 14, st, W ? STSN : '#cfc8b8') + K.wL(74, 126, 92, Z + 2, Z + 12, 6, 1, 0.5, 0.9) + K.wR(128, 42, 90, Z + 2, Z + 12, 5, 1, 0.5, 0.9) + K.walm(72, 128, 40, 92, Z + 14, 30, '#5f8f86', 3, 0.35) + paFahne(K, 100, 66, Z + 42, 26);
    s += K.box(10, 42, Y1, 116, 6, Z, st) + K.wL(12, 40, 116, 11, 27, 2, 1, 0.46, 0.96) + K.wL(12, 40, 116, 37, Z - 10, 2, 1, 0.46, 0.96) + K.L(10, 42, 116.3, 31, 34, c) + turm(10, 84, Z) + K.box(158, 190, 84, 116, 6, Z, st) + K.wL(160, 188, 116, 11, 27, 2, 1, 0.46, 0.96) + K.wL(160, 188, 116, 37, Z - 10, 2, 1, 0.46, 0.96) + K.wR(190, 86, 114, 11, 27, 2, 1, 0.46, 0.96) + K.wR(190, 86, 114, 37, Z - 10, 2, 1, 0.46, 0.96) + K.L(158, 190, 116.3, 31, 34, c) + K.R(190.3, 84, 116, 31, 34, c) + turm(158, 84, Z);
  }
  // Säulenhalle mit Giebel und Freitreppe
  const yv = Y1 + 28, S0 = 60, S1 = 140, zo = Z - 14; s += K.box(S0 - 2, S1 + 2, Y1, yv + 2, 0, 12, sk) + K.L(S0 + 2, S1 - 2, Y1 + 1.2, 12, zo, '#c9a982') + [73, 100, 127].map(m => K.L(m - 6.5, m + 6.5, Y1 + 1.4, 12, 44, '#6b4430') + K.ln('#4e2e1c', 0.6, [m, Y1 + 1.5, 12], [m, Y1 + 1.5, 44]) + K.wL(m - 6.5, m + 6.5, Y1 + 1.4, 49, 62, 1, 1, 0.9, 0.9)).join('');
  s += [0, 1, 2, 3, 4, 5].map(i => { const x = S0 + 5 + i * 14; return K.cyl(x, yv - 4, 4.6, 12, 15, st) + K.cyl(x, yv - 4, 3.5, 15, zo - 2, '#fffaf0') + K.cyl(x, yv - 4, 4.8, zo - 3, zo, st); }).join('') + K.box(S0 - 2, S1 + 2, Y1 - 4, yv + 1, zo, zo + 11, st) + paWort(K, S0, S1, yv + 1.5, zo + 9.4, 7.8, '#8a6420', 62) + K.sat(S0 - 2, S1 + 2, Y1 - 24, yv + 1, zo + 11, 24, da, st, 1, 2) + gL('M' + sP(S0 + 8, yv + 1.6, zo + 13) + 'L' + sP(S1 - 8, yv + 1.6, zo + 13) + 'L' + sP(100, yv + 1.6, zo + 30) + 'Z', '#d8c9a8', 0.8) + gC(stX(100, yv + 1.6), stY(100, yv + 1.6, zo + 19), 2.7, 'none', ' stroke="' + PAG + '" stroke-width="1"') + gP(vStar(stX(100, yv + 1.6), stY(100, yv + 1.6, zo + 19), 1.7, 0.7, 5), PAG);
  s += [0, 1, 2, 3].map(i => K.box(S0 + 2, S1 - 2, yv + 2, yv + 22 - i * 5, 0, 3 + i * 3, '#e2d7c0')).join('') + [[S0 - 6, S0 + 2], [S1 - 2, S1 + 6]].map(p => K.box(p[0], p[1], yv + 2, yv + 20, 0, 13, st) + K.lamp((p[0] + p[1]) / 2, yv + 11, 19)).join('');
  return s + paPlatz(K, U, l, yv + 22);
}
// Vorplatz: Wiesen, Fahnen, Leute, später Brunnen und Lichterketten
function paPlatz(K, U, l, y) {
  const gr = l > 3, ku = l > 4, go = l > 5, wa = K.W ? '#d3e6ef' : '#7cc6de', br = (a, b) => K.cyl(a, b, 15, 0, 6, '#d6cfc0', wa) + K.cyl(a, b, 4, 6, 15, '#c7bfae') + (go ? K.cyl(a, b, 3, 15, 20, PAG) : '') + U.str(a, b, go ? 20 : 15, go ? 26 : 18, K.lit ? 'rgb(190,235,255)' : '');
  let s = K.tree(18, 142, ku ? 0.8 : 1) + (ku ? K.tree(18, 188, 0.8) + br(29, 164) : K.tree(30, 182, 0.95, 1) + K.bank(38, 158)) + [12, 26, 40].map((x, i) => K.bush(x, 131, 0.7, ['#f2496b', '#ffd84d', '#ffffff'][i])).join('') + [160, 174, 188].map((x, i) => K.bush(x, 131, 0.7, ['#ffffff', '#f2496b', '#ffd84d'][i])).join('');
  if (gr) s += [56, 144].map((x, i) => U.fa(x, 176, 56, ['#2f8a4c', '#f2cf77'][i])).join('');
  s += lbG(K, 'rat');
  s += K.tree(184, 142, ku ? 0.8 : 1, 1) + (ku ? br(172, 164) + K.tree(184, 188, 0.8) : K.tree(172, 180, 0.95) + K.bank(164, 160));
  if (go) s += [[52, 192], [100, 194], [148, 192]].map(p => K.ln('#6b4a2e', 1.2, [...p, 0], [...p, 34])).join('') + U.li([[52, 192, 34], [100, 194, 32], [148, 192, 34]], 8, 1) + (K.lit ? ['M-7 0L-44-74H-30Z', 'M7 0L44-74H30Z'].map(d => '<g transform="translate(' + sP(100, 64, 150) + ')">' + gP(d, 'rgb(255,244,200)', gO(0.26)) + '</g>').join('') : ''); else s += K.lamp(66, 190) + K.lamp(134, 190);
  return s;
}
const paBild = (K, U, l) => (l < 1 ? pa1(K) : l < 2 ? pa2(K, U) : l < 3 ? pa3(K, U) : paSaal(K, U, l));
STD.rat = K => paBild(K, null, 0);
STU.rat = {t: ['Steinhaus mit Uhrturm', 'Großer Saal mit Arkaden und Fahnen', 'Säulenhalle mit Reden auf der Freitreppe', 'Zwei Flügel und vier Türme', 'Gläserne Kuppel, in der man nach oben läuft', 'Goldene Kuppel, Türme und Lichter'], d: (K, U, c, r, l) => paBild(K, U, l)};
const PAZ = [128, 159, 177, 140, 178, 190, 202]; // Höhe je Stufe, damit Kachel, Schild und Bildrand passen
// --- Parlament, die Regeln (v73): Wie das Rathaus bei Clash of Clans bestimmt seine Stufe, was man bauen und wie weit man es verbessern darf.
// Es steht in jeder Stadt genau einmal (Kennung rat, früher das Rathaus), kostet am Anfang nichts und lässt sich versetzen, aber nicht wegräumen.
// Gesperrt wird nur Neues: Was schon steht oder im Bauhof liegt, bleibt, wie es ist. Wege, Fläche und Erfindungen hängen nicht davon ab
const PAN = 7, PAF = {}; // so viele Stufen; ab welcher Stufe es ein Bauwerk gibt
[['efh', 'park', 'wald', 'garten', 'buch', 'kiosk', 'spritz', 'praxis', 'halt', 'schule', 'licht', 'teehaus', 'florist', 'postamt'], ['reihe', 'teich', 'spiel', 'dorfs', 'baeck', 'cafe', 'schach', 'radst', 'uni', 'basar'], ['alt', 'brunnen', 'markt', 'laden', 'feuer', 'kino', 'bake'], ['hoch', 'sport', 'bib', 'wind', 'stern', 'jazz'], ['wg', 'eis', 'film', 'bahn', 'klinik', 'ballon'], ['see', 'rad']].forEach((l, i) => l.forEach(id => { PAF[id] = i + 1; }));
const PAB = [['efh', 'park', 'kiosk', 'spritz', 'praxis'], ['reihe', 'spiel', 'dorfs', 'baeck'], ['alt', 'markt', 'schule', 'feuer'], ['hoch', 'bib', 'wind', 'uni'], ['wg', 'film', 'bahn', 'klinik'], ['see', 'sport', 'brunnen', 'laden']]; // was für die nächste Stufe auf der Karte stehen muss
const PAP = [100, 250, 500, 900, 1400, 2000], PAR = [40, 100, 240, 300, 380, 460, 550]; // was sie kostet; für so viele Einwohner reicht das Parlament je Stufe
const paE = () => stBoard().p.find(e => e[0] === 'rat'), paL = () => { const e = paE(); return e ? stLv(e) : stLag('rat')[0] || 0; }, paSt = () => paL() + 1; // Bauwerk, Ausbauten, Stufe
const paAb = id => PAF[id] || 1, paZu = id => paAb(id) > paSt() && stFrei(id) < 1; // im Shop gesperrt
// Ab welcher Stufe des Parlaments es nach l Ausbauten weitergeht: jede Stufe eins mehr, das Hochhaus in größeren Schritten
const paBis = (it, l) => (!PAF[it.id] ? 1 : it.id === 'hoch' ? [4, 4, 5, 5, 5, 6, 6, 6][l] || PAN : Math.min(PAN, PAF[it.id] + l + 1));
const paMx = (it, s) => { let l = 0; while (l < stMx(it) && paBis(it, l) <= s) l++; return l; }; // so viele Ausbauten gehen auf Stufe s
const paNeu = s => STI.filter(i => PAF[i.id] === s), paMehr = s => STI.filter(i => PAF[i.id] < s && paMx(i, s) > paMx(i, s - 1));
const paFehlt = () => (PAB[paL()] || []).filter(id => !stCnt(id)), paGeht = () => paL() < PAN - 1 && !paFehlt().length && stBalance() >= PAP[paL()];
const stReich = (id, l) => (id === 'rat' ? PAR[l] : STREI[id] * (1 + l / 2)); // so viele Einwohner versorgt ein Bauwerk
const PAUF = LI('<path d="M12 19V6M6 11.500 12 5.500l6 6"/>'), PAOK = LI('<path d="m5 12.500 4.500 4.500L19 7.500"/>'), PAWEI = LI('<path d="m9 5 7 7-7 7"/>');
const paNam = l => listDe(l.map(i => (i.n ? i : STM[i]).n));
const paWann = ids => ids.filter(paZu).map(id => ' ' + cap1(STM[id].a) + ' gibt es ab Parlament Stufe ' + paAb(id) + '.').join(''); // „Die Universität gibt es ab Parlament Stufe 2.“
function paStand(z) { // in einem Satz: was bis zur nächsten Stufe fehlt
  const l = paL(), f = paFehlt(), sh = PAP[l] - stBalance(); z = z || 'Für Stufe ' + (l + 2); if (l >= PAN - 1) return 'Du kannst alles bauen und voll ausbauen.';
  return f.length ? z + (f.length > 1 ? ' fehlen' : ' fehlt') + ' noch: ' + paNam(f) + '.' : sh > 0 ? z + ' steht alles, was du brauchst. ' + stLack(sh) : z + ' ist alles da.';
}
// --- Shop: graue Kachel mit Schloss, die Karte dazu, die Kachel des Parlaments selbst
const paSort = l => l.slice().sort((a, b) => (paZu(a.id) ? paAb(a.id) : 0) - (paZu(b.id) ? paAb(b.id) : 0)); // Gesperrtes ans Ende, nach Stufen
const paNeuI = id => PAF[id] > 1 && PAF[id] === paSt() && !stOwn(id); // gerade erst freigeschaltet
function paKach() {
  const l = paL(), i = stBoard().p.findIndex(e => e[0] === 'rat'), g = i >= 0 && paGeht();
  return '<button type="button" class="gstile ' + (g || i < 0 ? 'is-can' : 'is-own') + '" data-act="c-tile" data-it="rat" aria-pressed="' + (i >= 0 ? ui.sp === i : !!ui.sg && ui.sg.id === 'rat') + '">' + stThumb('rat', l) + '<b>' + STM.rat.n + '</b>' + (i < 0 ? '<span class="gst can">im Bauhof</span>' : g ? '<span class="gst can">' + PAUF + '<span class="vh">Jetzt möglich: </span>Stufe ' + (l + 2) + '</span>' : '<span class="gst">Stufe ' + (l + 1) + '</span>') + '</button>';
}
function paSperre(box) { // Karte zu einer grauen Kachel
  const it = STM[ui.sl]; return box(it.n, '', cap1(it.a) + ' gibt es ab <b>Parlament Stufe ' + paAb(it.id) + '</b>, deins hat Stufe ' + paSt() + '. ' + paStand(), '', '<button type="button" class="btn pri" data-act="c-parl">Zum Parlament</button>', '<div class="stvor eins">' + stThumb(it.id) + '</div>');
}
function paKarte(box, e, tl) { // Karte zum Parlament auf der Karte
  const l = stLv(e), voll = l >= PAN - 1, g = paGeht(); return box(STM.rat.n, stStern(STM.rat, l), (voll ? '' : '<b>Stufe ' + (l + 2) + ':</b> ' + STU.rat.t[l] + '. ') + paStand('Dafür'), tl,
    '<button type="button" class="btn' + (g ? ' pri gsgo' : '') + '" data-act="c-parl">' + (voll ? 'Alle Stufen ansehen' : g ? '<span>Verbessern</span><i>' + STDAY + tsd(PAP[l]) + '</i>' : 'Was fehlt noch?') + '</button>', voll ? '' : stVor(STM.rat, 0, l));
}
function paPin(skip) { // Pfeil über dem Parlament, sobald die nächste Stufe möglich ist
  const i = stBoard().p.findIndex(e => e[0] === 'rat'), q = stBoard().p[i]; if (ui.sb || ui.sg || !q || i === skip || i === ui.sp || !paGeht()) return ''; const X = (q[1] + 1) * 100, Y = (q[2] + 1) * 100, t = 'Parlament auf Stufe ' + (stLv(q) + 2) + ' verbessern';
  return '<button type="button" class="erpin papin" data-act="c-parl" style="--ik:' + stIk() + ';--x:' + gn(STO[0] + stX(X, Y)) + ';--y:' + gn(Math.max(44, STO[1] + stY(X, Y, stZ('rat', stLv(q))) - 4)) + ';--ec:#157a3f" aria-label="' + t + '" title="' + t + '">' + PAUF + '</button>';
}
// --- Fenster: jetzige und nächste Stufe, was dafür fehlt, was sie bringt, alle Stufen
function paDlg() {
  const it = STM.rat, l = paL(), voll = l >= PAN - 1, p = PAP[l], sh = p - stBalance(), bild = (I, q) => stThumb(I.id, q);
  const zeile = id => { const I = STM[id], da = stCnt(id); return da ? '<li class="da">' + PAOK + '<b>' + I.n + '</b><small>' + (I.pl ? 'stehen' : 'steht') + '</small></li>' : '<li><button type="button" data-act="c-parlb" data-it="' + id + '"><i></i><b>' + I.n + '</b><small>' + (stFrei(id) > 0 ? 'im Bauhof' : tsd(I.p) + ' Freundschaftstaler') + '</small>' + PAWEI + '</button></li>'; };
  const mehr = s => { const m = paMehr(s), h = m.some(i => i.id === 'hoch'), n = m.length - (h ? 1 : 0); return n ? n + ' Gebäude lassen sich eine Stufe weiter verbessern' + (h ? ', das Hochhaus bis Ausbau ' + paMx(STM.hoch, s) : '') + '.' : ''; };
  const alle = Array.from({length: PAN}, (_, i) => '<li' + (i === l ? ' class="hier"' : '') + '>' + bild(it, i) + '<div><b>Stufe ' + (i + 1) + (i === l ? ', da bist du' : '') + '</b><p>' + (paNeu(i + 1).length ? 'Neu: ' + paNam(paNeu(i + 1)) + '.' : 'Alles lässt sich bis zur letzten Stufe verbessern.') + '</p>' + (i ? '<small>Dafür nötig: ' + paNam([...PAB[i - 1], {n: tsd(PAP[i - 1]) + ' Freundschaftstaler'}]) + '</small>' : '<small>Steht von Anfang an in deiner Stadt</small>') + '</div></li>').join('');
  dlg('<p class="kick">' + esc(stBoard().n) + '</p><h2 id="dlg-h">Dein Parlament</h2><div class="pako' + (voll ? '' : ' zwei') + '"><div>' + (voll ? '<div class="stvor eins">' + bild(it, l) + '</div>' : stVor(it, 0, l)) + stStern(it, l) + '<p>' + (voll ? 'Höher geht es nicht. ' + paStand() : 'Seine Stufe bestimmt, was du bauen und wie weit du es verbessern kannst.') + '</p></div>' +
    (voll ? '</div>' : '<div><h3 class="erh">Für Stufe ' + (l + 2) + ' brauchst du</h3><ul class="pal">' + PAB[l].map(zeile).join('') + '<li class="' + (sh > 0 ? 'ta' : 'ta da') + '">' + (sh > 0 ? '<i></i>' : PAOK) + '<b>' + tsd(p) + ' Freundschaftstaler</b><small>' + (sh > 0 ? tsd(sh) + ' fehlen noch' : 'du hast ' + tsd(stBalance())) + '</small></li></ul></div></div>' +
      '<h3 class="erh">Das bringt Stufe ' + (l + 2) + '</h3>' + (paNeu(l + 2).length ? '<ul class="pan">' + paNeu(l + 2).map(I => '<li>' + bild(I) + '<b>' + stShy(I.n) + '</b></li>').join('') + '</ul>' : '') + '<p>' + mehr(l + 2) + '</p>') +
    '<details class="paal"><summary>Alle sieben Stufen</summary><ol>' + alle + '</ol></details><div class="dacts">' + (voll ? '' : '<button type="button" class="btn pri" data-act="c-parlk"' + (paGeht() ? '' : ' disabled') + '>Für ' + tsd(p) + ' Freundschaftstaler verbessern</button>') + '<button type="button" class="btn ' + (voll ? 'pri' : 'ghost') + '" data-act="close">Zur Stadt</button></div>');
  document.getElementById('dlg').scrollTop = 0; document.getElementById('toast').hidden = true; // die Meldung läge über dem Knopf zum Verbessern
}
function paBau(id) { closeDlg(); ui.sk = STM[id].g; ui.ntDay = false; stClear(); render(); ikAuf(id); } // aus der Liste zur Infokarte, von dort weiter zum Aufstellen
function stHer() { // Stadtbild und Karte darunter ins Blickfeld holen
  const c = document.getElementById('gscard'), b = document.getElementById('gsbuy'); if (!c || ui.fs) return; const r = c.getBoundingClientRect(), ob = Math.max(0, navEnd()) + 8, z = Math.max(b ? b.getBoundingClientRect().bottom : 0, r.top + 200);
  if (r.top < ob - 9 || z > innerHeight - navLow()) window.scrollBy({top: r.top - ob, behavior: rm()});
}
function paHol(id) { // Kachel im Shop zeigen: Im Vollbild geht er dafür auf, sonst rollt die Seite, bis sie unter dem Stadtbild zu sehen ist
  let k = inFoc('.gstiles [data-it="' + id + '"]'); if (!k) return; if (ui.fs && !ui.fso) { ui.fso = true; render(); k = inFoc('.gstiles [data-it="' + id + '"]'); }
  if (ui.fs) { let l = k.parentNode, y = k.offsetTop, o = k.offsetParent; while (l && l.scrollHeight <= l.clientHeight + 1) l = l.parentElement; if (l) { while (o && o !== l && l.contains(o)) { y += o.offsetTop; o = o.offsetParent; } l.scrollTop = y - (o === l ? 0 : l.offsetTop) - (l.clientHeight - k.offsetHeight) / 2; } }
  else { const g = document.querySelector('.gsstick'), c = getComputedStyle(g), ob = Math.max(0, navEnd()) + (c.position === 'sticky' ? g.offsetHeight : 0), r = k.getBoundingClientRect(), un = innerHeight - navLow(); if (r.top < ob + 8 || r.bottom > un - 8) window.scrollBy({top: r.top - Math.max(ob + 8, (ob + un - r.height) / 2), behavior: rm()}); }
  k.classList.add('hl'); setTimeout(() => k.classList.remove('hl'), 2200);
}
function paBesser() {
  if(cityShared())return citySend('up',paE());
  const l = paL(), p = PAP[l], was = 'Parlament, Stufe ' + (l + 2), e = paE(); if (!paGeht()) { paDlg(); return; } closeDlg(); const vor = JSON.stringify(stBoard());
  if (e) e[5] = l + 1; else stBoard().l = Object.assign({}, stBoard().l, {rat: [l + 1]}); stBook(-p, was); stClear(); if (e) { ui.sp = ui.snew = stBoard().p.indexOf(e); ui.sup = ui.szf = 1; }
  const nach = JSON.stringify(stBoard()), N = paNeu(l + 2); save(); render(); inFoc('[data-act=c-parl]') || stFoc();
  toast('Dein Parlament hat jetzt Stufe ' + (l + 2) + ': ' + STU.rat.t[l] + '. ' + (N.length ? 'Neu im Shop: ' + (N.length > 4 ? listDe([...N.slice(0, 3).map(i => i.n), (N.length - 3) + ' weitere']) : paNam(N)) + '.' : 'Jetzt kannst du alles voll ausbauen.'), 'Rückgängig', () => {
    if (JSON.stringify(stBoard()) !== nach) { setTimeout(() => toast('Das geht nicht mehr, inzwischen hat sich die Stadt verändert.'), 0); return; } S.st = JSON.parse(vor); stClear(); stRefund(p, was); save(); render(); });
}
