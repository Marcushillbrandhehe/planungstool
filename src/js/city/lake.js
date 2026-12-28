// --- See mit Naherholungsgebiet (v41e): vier mal drei Felder mit Uferweg, Steg, Strand und Wiese. Passanten kommen von den Wegen zum Angeln.
// Alle Punkte gelten auf dem Grundstück des Sees, x 0 bis 400 und y 0 bis 300. Bei gespiegelter Lage tauschen x und y auf der Karte
const seeP = (g, d) => { const a = g * Math.PI / 180, w = 1 + 0.07 * Math.sin(2 * a + 0.6) + 0.05 * Math.sin(3 * a + 2); return [206 + (131 * w + d) * Math.cos(a), 150 + (84 * w + d) * Math.sin(a)]; }; // Punkt am Ufer in Richtung g, d Einheiten weiter draußen
const seeForm = (d, a, b) => { // geschlossene weiche Form rund um den See, oder ein Stück Ufer von a bis b als Linie
  const n = 30, zu = a == null, P = Array.from({length: zu ? n : n + 1}, (_, i) => seeP(zu ? i * 360 / n : a + (b - a) * i / n, d)); if (!zu) return 'M' + P.map(p => sP(p[0], p[1])).join('L');
  const m = (p, q) => sP((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); return 'M' + m(P[n - 1], P[0]) + P.map((p, i) => 'Q' + sP(p[0], p[1]) + ' ' + m(p, P[(i + 1) % n])).join('') + 'Z';
};
// Angelplätze: g Stelle am Uferweg, v Wegpunkte bis zum Platz, p Platz, z Höhe, f Schwimmer. Im Winter sitzen alle auf dem Eis (wp, wf)
const SEEAP = [
  {g: 4, v: [[362, 156], [266, 156]], p: [255, 156], z: 6, f: [206, 146], wp: [252, 178], wf: [230, 172], n: 1},
  {g: 4, v: [[362, 156]], p: [302, 152], z: 6, f: [292, 104], wp: [282, 118], wf: [262, 112]},
  {g: 262, v: [], p: seeP(262, 5), z: 0, f: seeP(262, -36), wp: seeP(262, -26), wf: seeP(262, -44), n: 1},
  {g: 200, v: [], p: seeP(200, 5), z: 0, f: seeP(200, -38), wp: seeP(200, -30), wf: seeP(200, -50)},
  {g: 166, v: [], p: seeP(166, 5), z: 0, f: seeP(166, -38), wp: seeP(150, -28), wf: seeP(150, -46), l: 1},
  {g: 318, v: [], p: seeP(318, 5), z: 0, f: seeP(318, -36), wp: seeP(318, -28), wf: seeP(318, -46), l: 2}
];
const seePl = (l, q) => SEEAP.filter(a => (a.l || 0) <= l && (!q.lit || a.n)).map(a => (q.win ? {g: a.g, v: [], p: a.wp, z: 0, f: a.wf, w: 1} : a));
const SEEFI = ['#7f98a8', '#d98b4a', '#6f9a7a', '#c9b45a']; // Farben der Fische
const seeFisch = (x, y, c, r) => '<g transform="translate(' + gn(x) + ' ' + gn(y) + ') rotate(' + gn(r || 0) + ')">' + (c === 'st' ? gP('M-1.500-3h2.400v3.200l2.300.8v1.400h-4.700z', '#6b4a2e') + gR(-1.7, 2.2, 5, 0.7, '#3a2a1c') : gE(0, 0, 3, 1.4, c) + gP('M2.400 0l2.400-1.500v3z', c) + gC(-1.7, -0.3, 0.35, '#1f2733')) + '</g>';
// Ein Mensch mit Angel. o: ph Abschnitt (w wartet, a wirft aus, b es beißt, f holt ein, z zeigt den Fang), t von 0 bis 1, c Jacke, h Haut, fi Fang, k Phase der Wellen
function seeAng(K, a, o) {
  const X = stX(a.p[0], a.p[1]), Y = stY(a.p[0], a.p[1], a.z), F = [stX(a.f[0], a.f[1]), stY(a.f[0], a.f[1])], s = F[0] < X ? -1 : 1, ph = o.ph || 'w', t = o.t || 0, sitzt = a.w || a.boot, u = sitzt ? 2 : 0, k = o.k || 0;
  let b = (K.lit ? gE(X - s * 3.4, Y - 1, 11, 7, 'url(#hg-stg)') : '') + (a.boot ? '' : gE(X, Y, 1.9, 0.8, '#1d2a20', gO(0.22)));
  if (a.w) b += gE(F[0], F[1], 3, 1.5, '#ffffff') + gE(F[0], F[1], 2.3, 1.1, '#3f6f86') + gR(X - 1.7, Y - 2.6, 3.4, 2.6, '#a9693c');
  if (!a.boot) b += gR(X - s * 4.4 - 0.9, Y - 1.900, 1.8, 2, K.lit ? 'rgb(255,226,150)' : '#4f8fc4') + (K.lit ? '' : gE(X - s * 4.4, Y - 1.9, 0.9, 0.35, '#9cc8e0'));
  b += (sitzt ? gR(X - 1.1 + s * 0.8, Y - 2.8, 2.6, 1.6, '#3c4658', ' rx=".5"') + gR(X + s * 1.8 - 0.5, Y - 2.2, 1, 2.2, '#3c4658') : gR(X - 1.1, Y - 2.6, 2.2, 2.6, '#3c4658', ' rx=".5"')) + gR(X - 1.4, Y - 5.6 - u / 3, 2.8, 3.4, o.c, ' rx="1"') + gC(X, Y - 6.8 - u / 3, 1.35, o.h || '#eab98f');
  const hy = Y - 7.7 - u / 3; b += a.w || K.W ? gR(X - 1.5, hy - 0.9, 3, 1.5, '#c65a50', ' rx=".7"') + gC(X, hy - 1.2, 0.6, '#ffffff') : gE(X, hy, 2.5, 0.75, '#e3c67c') + gR(X - 1.2, hy - 1.3, 2.4, 1.4, '#d8b765', ' rx=".6"');
  const H = [X + s * 1.6, Y - 4.4 - u / 3]; if (ph === 'z') return b + gL('M' + gn(X + s) + ' ' + gn(Y - 5) + 'L' + gn(X + s * 2.4) + ' ' + gn(Y - 9.4), o.c, 1) + seeFisch(X + s * 2.4, Y - 12.4 - Math.sin(t * Math.PI) * 1.6, o.fi, -70 + Math.sin(t * 22) * 12) + (o.fi === 'st' ? '' : gP(vStar(X - s * 4, Y - 14, 1.6 * Math.sin(t * Math.PI), 0.7, 5), '#ffd84d'));
  const w = ph === 'a' ? (t < 0.45 ? 2.5 - t * 1.4 : 1.87 - (t - 0.45) / 0.55 * 1.15) : ph === 'b' ? 0.38 + Math.sin(t * 26) * 0.09 : ph === 'f' ? 0.5 + t * 0.95 : 0.72, L = 9.5, T = [H[0] + s * Math.cos(w) * L, H[1] - Math.sin(w) * L]; // w: Winkel der Rute
  b += gL('M' + gn(X) + ' ' + gn(Y - 4.8 - u / 3) + 'L' + gn(H[0]) + ' ' + gn(H[1]), o.c, 1) + gL('M' + gn(H[0] - s) + ' ' + gn(H[1] + 0.7) + 'Q' + gn(H[0] + s * Math.cos(w + 0.24) * L * 0.6) + ' ' + gn(H[1] - Math.sin(w + 0.24) * L * 0.6) + ' ' + gn(T[0]) + ' ' + gn(T[1]), '#5a3d25', 0.7);
  const sn = (p, d) => gL('M' + gn(T[0]) + ' ' + gn(T[1]) + 'Q' + gn((T[0] + p[0]) / 2) + ' ' + gn((T[1] + p[1]) / 2 + d) + ' ' + gn(p[0]) + ' ' + gn(p[1]), K.W ? '#5f7484' : '#ffffff', 0.32, gO(0.85)), ring = (r, q) => gE(F[0], F[1], r, r * 0.5, 'none', ' stroke="' + (K.W ? '#8fb0c0' : '#ffffff') + '" stroke-width=".4" opacity="' + gn(q * 10) / 10 + '"'), bogen = (v, h) => [T[0] + (F[0] - T[0]) * v, T[1] + (F[1] - T[1]) * v - Math.sin(v * Math.PI) * h];
  if (ph === 'a') { if (t < 0.45) return b; const p = bogen((t - 0.45) / 0.55, 5); return b + sn(p, 1) + gC(p[0], p[1], 0.9, '#d8372b'); }
  if (ph === 'f') { const p = bogen(1 - t, 9); return b + (t < 0.4 && !a.w ? ring(2 + t * 9, 0.8 - t * 2) : '') + sn(p, 0) + (o.fi ? seeFisch(p[0], p[1], o.fi, s * 40 + t * 90) : gC(p[0], p[1], 0.9, '#d8372b')); }
  const tief = ph === 'b' ? 0.9 + Math.sin(t * 26) * 0.7 : Math.sin(k) * 0.25; return b + sn([F[0], F[1] - 0.8 + tief], ph === 'b' ? 0 : 3.4) + (a.w ? '' : ph === 'b' ? ring(2.4 + t * 3, 0.8) + ring(1.4 + t * 5, 0.5) : ring(1.9 + Math.sin(k) * 0.3, 0.5)) + gC(F[0], F[1] - 0.7 + tief, 0.95, '#ffffff') + gC(F[0], F[1] - 1.200 + tief, 0.8, '#d8372b');
}
const seeGeh = (K, x, y, z, o, s) => { const X = stX(x, y), Y = stY(x, y, z); return (K.lit ? gE(X + s * 2.4, Y - 2, 9, 6, 'url(#hg-stg)') : '') + stHeb(z, K.man(x, y, o.c, o.h)) + (K.W ? gR(X - 1.5, Y - 8.6, 3, 1.5, '#c65a50', ' rx=".7"') : gE(X, Y - 7.7, 2.5, 0.75, '#e3c67c') + gR(X - 1.2, Y - 9, 2.4, 1.4, '#d8b765', ' rx=".6"')) + gL('M' + gn(X + s * 2.2) + ' ' + gn(Y - 3.4) + 'L' + gn(X - s * 5.6) + ' ' + gn(Y - 11.4), '#5a3d25', 0.7) + gR(X + s * 2.4 - 0.8, Y - 2.8, 1.6, 1.7, K.lit ? 'rgb(255,226,150)' : '#4f8fc4'); };
const SEEJA = [['#5f7f5a', '#eab98f'], ['#3f6fa0', '#7a4c30'], ['#c1662c', '#eab98f'], ['#7f6bb0', '#c98f63'], ['#8a6a48', '#eab98f'], ['#c65a50', '#7a4c30']];
const SEEBO = {p: [158, 118], z: 3, f: [124, 134], boot: 1};
const seeKahn = (K, x, y, c) => K.pg(shade(c, 0.78), [x - 17, y + 6, 0], [x + 13, y + 6, 0], [x + 21, y, 0], [x + 21, y, 4], [x + 13, y + 7, 4], [x - 18, y + 7, 4]) + K.pg(c, [x - 18, y - 7, 4], [x + 13, y - 7, 4], [x + 21, y, 4], [x + 13, y + 7, 4], [x - 18, y + 7, 4]) + K.pg(K.W ? '#ffffff' : '#7a5230', [x - 15, y - 5, 4], [x + 12, y - 5, 4], [x + 18, y, 4], [x + 12, y + 5, 4], [x - 15, y + 5, 4]) + K.pg(c, [x - 3, y - 5, 4.4], [x + 2, y - 5, 4.4], [x + 2, y + 5, 4.4], [x - 3, y + 5, 4.4]);
function seeBild(K, U, l) {
  const W = K.W, so = K.q.se === 'summer', tag = !K.lit, wa = W ? '#cfe3ee' : '#5fb0d0', sand = W ? '#e6ebee' : '#ecd9a6', weg = W ? '#dcdcd6' : '#e2d2ab', P = seeP;
  const schilf = (g, d, n) => Array.from({length: n}, (_, i) => { const p = P(g + i * 2.6, d + (i % 2) * 3), X = stX(...p), Y = stY(...p), h = 7 + (i * 5) % 4; return gL('M' + gn(X) + ' ' + gn(Y) + 'q' + (i % 2 ? '.6' : '-.6') + ' ' + -h / 2 + ' ' + (i % 2 ? '1.2' : '-.8') + ' ' + -h, W ? '#b7a98a' : '#6f9a52', 0.8) + (i % 2 ? gL('M' + gn(X + 0.8) + ' ' + gn(Y - h + 1.4) + 'v-2.6', '#7a5230', 1.4) : ''); }).join('');
  const blatt = (x, y, i) => gE(stX(x, y), stY(x, y), 2.7, 1.25, '#4f9553') + gE(stX(x + 7, y + 6), stY(x + 7, y + 6), 2, 0.95, '#5da65f') + gC(stX(x, y) + 0.5, stY(x, y) - 0.9, 1, i % 2 ? '#f7a8c4' : '#ffffff');
  const ente = (x, y, c) => { const X = stX(x, y), Y = stY(x, y); return gE(X, Y - 0.6, 2.5, 1.45, c) + gC(X - 2.2, Y - 2.4, 1.2, c) + gP('M' + gn(X - 3.3) + ' ' + gn(Y - 2.4) + 'l-1.300.500l1.300.400z', '#e2902f'); };
  const tuch = (x, y, c, ax) => K.gr(x, x + (ax ? 13 : 26), y, y + (ax ? 26 : 13), c, 0.6), liegt = (x, y, c, h) => { const X = stX(x + 9, y + 6), Y = stY(x + 9, y + 6); return gL('M' + gn(X - 3) + ' ' + gn(Y - 2.4) + 'l5.4 2.9', h, 1.8) + gL('M' + gn(X - 0.8) + ' ' + gn(Y - 1.2) + 'l1.6.85', c, 2) + gC(X - 3.7, Y - 3, 1.2, h); };
  const kopf = (x, y, h, c) => { const X = stX(x, y), Y = stY(x, y); return gE(X, Y, 2.8, 1.2, 'none', ' stroke="#ffffff" stroke-width=".4" opacity=".7"') + (c ? gE(X, Y - 0.2, 2.7, 1.3, c) + gE(X, Y - 0.4, 1.3, 0.6, wa) : '') + gC(X, Y - 1.3, 1.3, h); };
  let s = K.gr(2, 398, 2, 298, K.gras) + gP(seeForm(43), mix(K.gras, W ? '#ffffff' : '#7cb85a', 0.35)) + K.gr(199, 213, 246, 298, weg) + K.gr(360, 398, 149, 163, weg) + gP(seeForm(34), weg) + gP(seeForm(20), K.gras);
  // Strand vorn links, dann Ufer, Wasser und tieferes Wasser
  s += gP('M' + Array.from({length: 13}, (_, i) => { const p = P(62 + i * 5, 6 + 30 * Math.sin(Math.PI * i / 12)); return sP(...p); }).join('L') + 'L' + Array.from({length: 13}, (_, i) => sP(...P(122 - i * 5, -10))).join('L') + 'Z', sand) + gP(seeForm(6), W ? '#e3e9ed' : '#cdbd8e') + gP(seeForm(0), wa) + gP(seeForm(-15), W ? '#dbeaf3' : '#4fa3c6') + gP(seeForm(-34), W ? '#e4f0f7' : '#4699bf') + gL(seeForm(-3, 70, 116), '#ffffff', 0.8, gO(0.7));
  s += W ? gL('M' + [[150, 130, 186, 146], [226, 178, 262, 190], [140, 170, 172, 158], [216, 104, 250, 98], [180, 186, 212, 200]].map(p => sP(p[0], p[1]) + 'Q' + sP((p[0] + p[2]) / 2 + 12, (p[1] + p[3]) / 2 - 10) + ' ' + sP(p[2], p[3])).join('M'), '#ffffff', 0.7, gO(0.95)) : gL([[176, 176], [236, 96], [150, 154], [222, 190], [266, 128], [196, 122]].map((p, i) => 'M' + sP(...p) + 'h' + (5 + i % 3 * 2)).join(''), '#ffffff', 0.7, gO(0.55));
  s += schilf(220, -4, 7) + schilf(284, -4, 6) + (W ? '' : blatt(...P(226, -26), 0) + blatt(...P(290, -22), 1) + blatt(...P(240, -20), 1) + ente(120, 150, '#f7f3e6') + ente(136, 160, '#9a7348') + ente(114, 166, '#f2cf77'));
  // Bäume hinten und an den Seiten
  s += K.tree(16, 16, 1.15) + K.fir(58, 10, 1) + K.tree(12, 62, 1.05, 1) + (l < 2 ? K.fir(40, 36, 1.05) + K.tree(388, 18, 1.1) + K.tree(350, 10, 1, 1) + K.fir(386, 58, 0.95) : K.fir(12, 100, 0.95)) + K.tree(112, 8, 0.9) + K.bush(168, 10, 0.9, '#f3a5bd') + K.tree(238, 8, 1, 1) + K.bush(292, 10, 0.9, '#ffffff') + K.tree(14, 214, 1.1) + K.bank(140, 28) + K.bank(24, 150, 1);
  if (l > 1) { // Aussichtsturm und Seerestaurant
    const h = '#a9693c'; s += K.sh(24, 52, 24, 52) + [[26, 26], [50, 26], [26, 50], [50, 50]].map(p => K.ln('#6b4a2e', 1.7, [...p, 0], [38 + (p[0] - 38) * 0.8, 38 + (p[1] - 38) * 0.8, 92])).join('') + [0, 1, 2].map(i => K.ln('#8a5a34', 0.9, [26 + i, 50 - i, i * 30], [50 - i, 50 - i, 30 + i * 30]) + K.ln('#8a5a34', 0.9, [50 - i, 50 - i, i * 30], [50 - i, 26 + i, 30 + i * 30]) + K.box(29, 47, 29, 47, 28 + i * 30, 30 + i * 30, h)).join('') + K.box(24, 52, 24, 52, 90, 93, h) + stHeb(93, K.man(34, 44, '#c65a50') + K.man(46, 40, '#5b8fbf', '#7a4c30')) + U.ge(24, 52, 24, 52, 93) + [[26, 50], [50, 50], [50, 26]].map(p => K.ln('#6b4a2e', 1, [...p, 93], [...p, 114])).join('') + K.walm(24, 52, 24, 52, 114, 14, '#c4574a', 4) + stHeb(124, U.fa(38, 38, 16, '#4f8fc4'));
    s += K.sh(330, 384, 12, 48) + K.box(324, 394, 6, 70, 0, 5, h, W ? '#ffffff' : '#c79a66') + U.gl(332, 386, 12, 46, 5, 30, 5, 3, 1, '#fbfaf6') + K.box(326, 390, 8, 52, 30, 34, '#ffffff', W ? STSN : '#7fb765') + U.pv(342, 376, 16, 30, 34, 4) + U.sc(334, 61, 5, '#f2b84b') + U.sc(352, 64, 5, '#c65a50') + U.sc(376, 64, 5, '#4f8fc4') + stHeb(5, K.man(345, 64, '#7f6bb0') + K.man(366, 65, '#5fa278', '#7a4c30')) + U.ge(324, 394, 6, 70, 5) + U.li([[326, 70, 24], [358, 70, 28], [394, 70, 24], [394, 30, 28]], 5, 1);
  }
  // Steg mit Geländerpfosten
  const st = W ? '#ffffff' : '#c79a66'; s += [252, 284, 316].map(x => K.ln('#6b4a2e', 1.5, [x, 163, -3], [x, 163, 4])).join('') + K.box(262, 362, 149, 163, 3, 6, '#a9784a', st) + K.box(246, 263, 138, 176, 3, 6, '#a9784a', st) + (W ? '' : gL([270, 280, 290, 300, 310, 320, 330, 340, 350].map(x => 'M' + sP(x, 149, 6) + 'L' + sP(x, 163, 6)).join('') + [146, 154, 162, 170].map(y => 'M' + sP(246, y, 6) + 'L' + sP(263, y, 6)).join(''), '#a9784a', 0.4)) + [[262, 138], [262, 176], [358, 163]].map(p => K.ln('#6b4a2e', 1.4, [...p, 3], [...p, 14])).join('');
  if (l) { // Bootsverleih, Boote, Lichter
    const m = [['#d8574a', 122, 190], ['#f2b84b', 146, 203]]; s += K.sh(14, 48, 240, 274) + K.box(14, 48, 240, 274, 0, 26, '#fffaf0') + K.L(19, 43, 274.2, 9, 21, K.lit ? 'rgb(255,226,150)' : '#5b4634') + K.box(17, 45, 274, 280, 7, 9, U.holz) + K.wR(48, 240, 274, 8, 21, 2, 1, 0.6, 0.9) + K.sat(14, 48, 240, 274, 26, 13, '#3f7fb0', '#fffaf0', 0, 4) + K.ln('#c65a50', 1.6, [54, 250, 0], [52, 246, 24]) + K.ln('#f2cf77', 1.6, [54, 258, 0], [52, 254, 24]) + K.man(32, 286, '#c65a50');
    if (!W) s += m.map(b => seeKahn(K, b[1], b[2], b[0])).join('') + seeKahn(K, SEEBO.p[0], SEEBO.p[1], '#5fa278'); else s += seeKahn(K, 74, 262, m[0][0]) + seeKahn(K, 84, 280, m[1][0]);
    s += [[232, 22], [66, 96], [70, 218], [334, 236], [388, 134]].map(p => K.lamp(p[0], p[1])).join('');
  } else s += K.lamp(226, 280) + K.lamp(388, 134);
  // Leben am Strand und auf dem Eis
  if (W) s += K.man(196, 158, '#c65a50') + K.man(178, 170, '#5b8fbf', '#7a4c30') + (l ? K.man(218, 140, '#e08b48') + K.man(206, 186, '#7f6bb0') : '') + K.man(188, 252, '#5fa278');
  else if (so && tag) s += kopf(196, 206, '#eab98f') + kopf(214, 194, '#7a4c30', '#f2b84b') + (l ? kopf(186, 186, '#eab98f', '#f7a8c4') + kopf(230, 208, '#c98f63') : '');
  return s + '<g class="stang">' + seePl(l, K.q).slice(0, 3).map((a, i) => seeAng(K, a, {c: SEEJA[i][0], h: SEEJA[i][1], k: i})).join('') + (l && !W && tag ? seeAng(K, SEEBO, {c: '#c1662c'}) : '') + '</g>' + seeVorn(K, U, l, {so, tag, tuch, liegt, schilf});
}
function seeVorn(K, U, l, o) { // was vor den Anglern steht
  let s = ''; if (!K.W) { s += o.schilf(38, 0, 5) + o.schilf(54, 0, 3); if (o.tag && K.q.se !== 'autumn') s += o.tuch(160, 244, '#f2cf77') + o.liegt(160, 244, '#c65a50', '#eab98f') + o.tuch(228, 238, '#8fbfd8') + (o.so ? o.liegt(228, 238, '#3f6fa0', '#7a4c30') : ''); }
  s += (K.W ? '' : K.ln('#8b95a5', 0.9, [176, 236, 0], [176, 236, 24]) + K.cone(176, 236, 14, 18, 9, '#d8574a')) + (l && !K.W ? K.ln('#8b95a5', 0.9, [224, 256, 0], [224, 256, 24]) + K.cone(224, 256, 14, 18, 9, '#4f8fc4') : '');
  // Liegewiese vorn mit Decke, Bank und Büschen
  s += K.bank(300, 268) + (K.W ? '' : K.gr(344, 374, 258, 284, '#fffaf0') + [0, 1, 2].map(i => K.gr(344 + i * 10, 349 + i * 10, 258, 284, '#d8574a')).join('') + K.box(355, 363, 264, 271, 0, 6, '#b98556')) + (o.tag ? K.man(350, 270, '#5fa278', '#7a4c30') + K.man(370, 278, '#f2cf77') : '') + K.bush(388, 288, 1, '#ffd84d') + K.bush(276, 290, 0.9, '#ffffff') + K.bush(120, 288, 0.9, '#f3a5bd') + K.bush(388, 232, 0.8, '#f3a5bd') + K.bush(92, 290, 0.8);
  if (l > 1) s += U.li([[200, 296, 24], [226, 280, 26], [276, 290, 24], [334, 236, 26]], 5) + K.lamp(226, 280) + (K.W || !o.tag ? '' : K.man(330, 288, '#e08b48') + gP('M' + gn(stX(330, 288) + 9) + ' ' + gn(stY(330, 288) - 34) + 'l4.500 4-4.500 6-4.500-6z', '#d8574a') + gL('M' + gn(stX(330, 288) + 9) + ' ' + gn(stY(330, 288) - 24) + 'q-3 10-7.600 19', '#ffffff', 0.35)); else s += K.lamp(226, 280);
  return s;
}
STD.see = K => seeBild(K, null, 0);
STU.see = {t: ['Bootsverleih und mehr Angelplätze', 'Aussichtsturm und Seerestaurant'], d: (K, U, c, r, l) => seeBild(K, U, l)};
// --- Leben am See: Wer auf einem Fußweg vorbeikommt, biegt ab, angelt eine Weile und geht wieder. Ohne Fußweg kommen die Leute über die Wiese
let seeL = {};
const seeO = (e, X, Y) => (e[3] & 1 ? [Y - e[2] * 100, X - e[1] * 100] : [X - e[1] * 100, Y - e[2] * 100]);
const seeZu = (a, b) => a + Math.random() * (b - a);
function seeTor(e) { // Felder rund um den See, von denen man kommt: am liebsten Fußwege, sonst andere Wege, sonst der eigene Zugang
  const [w, h] = stWh(stIt('see'), e[3]), L = []; for (let i = 0; i < w; i++) L.push([e[1] + i, e[2] - 1], [e[1] + i, e[2] + h]); for (let i = 0; i < h; i++) L.push([e[1] - 1, e[2] + i], [e[1] + w, e[2] + i]);
  const G = L.map(f => ({f, r: stRd(stAt(f[0], f[1]))})).filter(g => g.r), W = G.filter(g => g.r === 'w'); if (!G.length) return [{p: [206, 297]}, {p: [397, 156]}];
  return (W.length ? W : G).map(g => { const o = seeO(e, g.f[0] * 100 + 50, g.f[1] * 100 + 50); return {f: g.r === 'w' ? g.f : null, p: g.r === 'w' ? o : [Math.max(3, Math.min(397, o[0])), Math.max(3, Math.min(297, o[1]))]}; });
}
function seeWeg(a, p) { // Weg von p über den Uferweg zum Angelplatz a
  let g = 0, b = 1e9; for (let i = 0; i < 360; i += 6) { const q = seeP(i, 27), d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < b) { b = d; g = i; } }
  const d = ((a.g - g) % 360 + 540) % 360 - 180, n = Math.max(1, Math.ceil(Math.abs(d) / 9)), L = [p]; for (let i = 0; i <= n; i++) L.push(seeP(g + d * i / n, 27)); return L.concat(a.v, [a.p]);
}
function seeNeu(o, i, da, v) { // da: sitzt schon dort, v: Passant vom Fußweg
  const a = o.pl[i], j = SEEJA[Math.floor(Math.random() * SEEJA.length)], g = o.T[Math.floor(Math.random() * o.T.length)], n = {i, a, c: v ? v.c : j[0], h: v ? (STCOL.indexOf(v.c) % 2 ? '#eab98f' : '#7a4c30') : j[1], r: Math.floor(seeZu(da ? 1 : 4, 8)), k: Math.random() * 6, s: 1};
  if (da) { n.ph = 'w'; n.t = 0; n.d = seeZu(2, 9); } else { n.ph = 'k'; n.L = seeWeg(a, v ? v.p : g.p); n.j = 0; n.u = 0; n.bl = v ? 0 : 1; } o.A.push(n); return n;
}
function seeKick() { // nach jedem Zeichnen: wer schon da war, angelt weiter
  const alt = seeL; seeL = {}; const L = stBoard().p.map((e, i) => ({e, i})).filter(o => o.e[0] === 'see').slice(0, 3); if (!L.length || gsCalm()) return;
  L.forEach(({e, i}) => {
    const g = document.querySelector('#gsstage .gsw:not(.gsold) .st-ob .sto[data-i="' + i + '"] .stang'); if (!g) return; const q = stQ.q, l = stLv(e), k = [e[1], e[2], e[3], l, q.win, q.lit].join(), T = seeTor(e), o = alt[k] || {A: [], w: 0};
    Object.assign(o, {e, g, q, T, tk: JSON.stringify(T), pl: seePl(l, q), K: stKit(q, e[3])}); if (!alt[k]) { const n = o.pl.length; for (let j = 0; j < Math.max(1, n - 1); j++) seeNeu(o, j, true); o.bo = l && !q.win && !q.lit ? {a: SEEBO, c: '#c1662c', h: '#eab98f', ph: 'w', t: 0, d: 5, k: 0, r: 1e9} : null; o.w = 2; }
    g.textContent = ''; [...o.A, o.bo].forEach(n => { if (n) { n.el = null; seeMal(o, n); } }); seeL[k] = o;
  });
}
function seeMal(o, n) {
  if (!n.el) { n.el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); const sp = n.a.p[0] + n.a.p[1]; n.el.__s = sp; const v = [...o.g.children].find(c => c.__s > sp); o.g.insertBefore(n.el, v || null); }
  if (n.ph === 'k' || n.ph === 'g') { const p = n.P || n.L[0], z = n.a.z && p[0] < 360 && p[0] > 240 && p[1] > 140 && p[1] < 172 ? n.a.z : 0; if (n.zs !== n.s + 'g') { n.zs = n.s + 'g'; n.el.innerHTML = gsTint(seeGeh(o.K, 0, 0, 0, n, n.s), o.q.k); } n.el.setAttribute('transform', 'translate(' + gn(stX(p[0], p[1])) + ' ' + gn(stY(p[0], p[1], z)) + ')');
    if (n.bl) { const e = n.bl > 1 ? n.L[n.L.length - 1] : n.L[0]; n.el.setAttribute('opacity', Math.min(1, Math.hypot(e[0] - p[0], e[1] - p[1]) / 24).toFixed(2)); } return; } // wer nicht vom Fußweg kommt, wird langsam sichtbar
  if (n.zs !== 'a') { n.zs = 'a'; n.el.removeAttribute('transform'); n.el.removeAttribute('opacity'); } n.el.innerHTML = gsTint(seeAng(o.K, n.a, n), o.q.k);
}
const stPass = v => { v.kk = stQ.q.k + stQ.q.se; v.b = stFahr(v.a, v.c, stKit(stQ.q, 0)).map(s => gsTint(s, stQ.q.k)); v.ax = -1; v.el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); const tr = stLay('st-tr'); if (tr) tr.appendChild(v.el); stSetzF(v); return v; };
const SEED = {a: 0.9, b: 1.3, f: 0.8, z: 1.8};
function seeTakt(dt) {
  Object.values(seeL).forEach(o => {
    [...o.A, o.bo].forEach(n => {
      if (!n) return; n.k += dt * 2.2;
      if (n.ph === 'k' || n.ph === 'g') { // gehen
        n.u += dt * 21; let p = n.L[n.j], q = n.L[n.j + 1], w = q ? Math.hypot(q[0] - p[0], q[1] - p[1]) : 0; while (q && n.u >= w) { n.u -= w; n.j++; p = n.L[n.j]; q = n.L[n.j + 1]; w = q ? Math.hypot(q[0] - p[0], q[1] - p[1]) : 0; }
        if (!q) { if (n.ph === 'g') { n.weg = true; return; } n.ph = 'a'; n.t = 0; n.L = null; n.P = null; seeMal(o, n); return; }
        const f = w ? n.u / w : 0, dx = stX(q[0], q[1]) - stX(p[0], p[1]); n.P = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; if (Math.abs(dx) > 0.4) n.s = dx < 0 ? -1 : 1; seeMal(o, n); return;
      }
      if (n.ph === 'w') { n.t += dt; if (n.t < n.d) { n.m = (n.m || 0) + dt; if (n.m > 0.16) { n.m = 0; seeMal(o, n); } return; } n.ph = 'b'; n.t = 0; const z = Math.random(); n.fi = z < 0.08 ? 'st' : z < 0.22 ? '' : SEEFI[Math.floor(Math.random() * SEEFI.length)]; return; }
      n.t += dt / SEED[n.ph]; if (n.t < 1) { seeMal(o, n); return; } n.t = 0; // werfen, beißen, einholen, zeigen
      if (n.ph === 'a') { n.ph = 'w'; n.d = seeZu(5, 13); } else if (n.ph === 'b') n.ph = 'f'; else if (n.ph === 'f' && n.fi) n.ph = 'z'; else if (--n.r > 0 || o.A.filter(x => x !== n && x.ph !== 'g' && x.ph !== 'k').length < (o.pl.length > 2 ? 2 : 1)) n.ph = 'a'; else { // so bleibt der See nie leer
        const g = o.T[Math.floor(Math.random() * o.T.length)]; n.ph = 'g'; n.L = seeWeg(n.a, g.p).reverse(); n.f = g.f && stSim.filter(v => v.a === 'w').length < 8 ? g.f : null; n.bl = n.f ? 0 : 2; n.j = 0; n.u = 0; }
      seeMal(o, n);
    });
    o.A.filter(n => n.weg).forEach(n => { n.el.remove(); if (n.f && stGehtA('w', ...n.f)) { const w = stWohin('w', ...n.f); if (w.length) { const d = w[Math.floor(Math.random() * w.length)]; stSim.push(stPass({a: 'w', x: n.f[0], y: n.f[1], d, o: d, t: 0, c: STCOL.includes(n.c) ? n.c : STCOL[Math.floor(Math.random() * 7)], v: STSP.w, ru: 25})); } } }); o.A = o.A.filter(n => !n.weg);
    // Ein Platz ist frei, auch wenn der Vorgänger noch auf dem Heimweg ist: der Nächste, der auf dem Fußweg vorbeikommt, biegt ab. Kommt lange keiner, kommt jemand von selbst
    const fr = o.pl.findIndex((_, i) => !o.A.some(n => n.i === i && n.ph !== 'g')); if (fr < 0) return; o.w -= dt; if (o.w > 0) return; const F = o.T.filter(t => t.f), v = F.length && stSim.find(v => v.a === 'w' && !(v.ru > 0) && v.t < 0.08 && F.some(t => t.f[0] === v.x && t.f[1] === v.y));
    if (v) { const a = stSpur('w', v.o); v.p = seeO(o.e, v.x * 100 + 50 + a[0], v.y * 100 + 50 + a[1]); v.el.remove(); stSim = stSim.filter(x => x !== v); seeMal(o, seeNeu(o, fr, false, v)); o.w = seeZu(3, 8); } else if (!F.length || o.w < -25) { seeMal(o, seeNeu(o, fr)); o.w = seeZu(3, 8); }
  });
  stSim.forEach(v => { if (v.ru > 0) v.ru -= dt; });
}
