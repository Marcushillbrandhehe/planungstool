// --- Kino: großes Haus mit Leuchtschrift, Schlange an der Kasse und auf der letzten Stufe einer Leinwand auf dem Dach
const KIFI = ['Der Herr der Fristen', 'Morgen vielleicht', 'Das Wildschwein kommt', 'Nacht der Eule', 'Zurück ins Bett', 'Der letzte Taler', 'Fristlos glücklich'];
const kiFilm = () => KIFI[pYmd(today()).getDay()]; // jeden Wochentag läuft etwas anderes
// Schräg auf eine Wand gemalt. kiV: Vorderseite, Ursprung oben links bei x0; kiS: Seite, Ursprung oben links bei y1. In gespiegelten Häusern bleibt die Schrift lesbar
const kiM = (a, b, X, Y, s) => '<g transform="matrix(' + [a, b, 0, SC, X, Y].map(v => Math.round(v * 1000) / 1000).join(' ') + ')">' + s + '</g>';
const kiV = (K, x0, x1, y, z, s) => kiM(...(K.r ? [-PR[0], -PR[2], stX(x1, y), stY(x1, y, z)] : [PR[0], PR[2], stX(x0, y), stY(x0, y, z)]), s);
const kiS = (K, x, y0, y1, z, s) => kiM(...(K.r ? [-PR[1], PR[3], stX(x, y0), stY(x, y0, z)] : [PR[1], -PR[3], stX(x, y1), stY(x, y1, z)]), s);
const kiT = (t, x, y, h, c, w) => '<text x="' + x + '" y="' + y + '" font-family="Figtree,system-ui,sans-serif" font-weight="800" font-size="' + h + '" text-anchor="middle" fill="' + c + '"' + (w ? ' textLength="' + w + '" lengthAdjust="spacingAndGlyphs"' : '') + '>' + t + '</text>';
// Filmplakate, je 22 breit und 32 hoch
const KIPL = [
  gR(0, 0, 22, 32, '#22345c') + gC(15, 8, 4.5, '#ffe39a') + gP('M0 32V22L7 14L12 20L17 15L22 21V32Z', '#17223f') + gR(3, 27, 16, 2, '#ffe39a'),
  gR(0, 0, 22, 32, '#e0a24a') + gE(11, 19, 7, 5, '#5b3a2a') + gE(5.5, 20, 3, 2.4, '#7a4c30') + gP('M14 14l3-4 1 5z', '#5b3a2a') + gR(3, 27, 16, 2, '#fffaf0'),
  gR(0, 0, 22, 32, '#c65a50') + gP('M11 23C3 17 4 10 8 10Q10.500 10 11 13Q11.500 10 14 10C18 10 19 17 11 23Z', '#fffaf0') + gR(3, 27, 16, 2, '#ffe39a'),
  gR(0, 0, 22, 32, '#4f8f86') + gE(11, 15, 6, 7.5, '#f2e0b8') + gC(8.6, 12.5, 2, '#fffaf0') + gC(13.4, 12.5, 2, '#fffaf0') + gC(8.6, 12.5, 0.9, '#20242c') + gC(13.4, 12.5, 0.9, '#20242c') + gR(3, 27, 16, 2, '#fffaf0')
];
// Was auf der Dachleinwand läuft, 112 breit und 54 hoch. Die Farben leuchten auch nachts
const KIBI = [
  gR(0, 0, 112, 54, 'rgb(43,70,128)') + gC(86, 14, 8, 'rgb(255,236,170)') + gP('M0 54V38Q28 26 56 38T112 34V54Z', 'rgb(28,48,84)') + gE(44, 38, 13, 8, 'rgb(122,78,52)') + gE(32, 39, 6, 5, 'rgb(146,96,66)') + gP('M35 32l3-7 4 5z', 'rgb(122,78,52)') + gR(36, 44, 3, 7, 'rgb(92,58,38)') + gR(50, 44, 3, 7, 'rgb(92,58,38)') + gC(33, 36, 1, 'rgb(255,250,240)'),
  gR(0, 0, 112, 54, 'rgb(232,146,92)') + gC(56, 30, 15, 'rgb(255,226,140)') + gR(0, 36, 112, 18, 'rgb(74,132,170)') + gP('M44 36h24l-5 7H49Z', 'rgb(92,58,38)') + gP('M55 34V15L68 33Z', 'rgb(255,250,240)') + gR(48, 47, 16, 1.6, 'rgb(255,226,140)') + gR(40, 42, 5, 1.4, 'rgb(255,226,140)'),
  gR(0, 0, 112, 54, 'rgb(84,54,110)') + [[12, 10], [30, 18], [94, 9], [80, 20], [102, 28], [18, 34]].map(p => gC(p[0], p[1], 1.2, 'rgb(255,236,170)')).join('') + gE(56, 30, 13, 16, 'rgb(236,214,170)') + gC(50, 24, 5, 'rgb(255,252,244)') + gC(62, 24, 5, 'rgb(255,252,244)') + gC(50, 24, 2.3, 'rgb(32,36,44)') + gC(62, 24, 2.3, 'rgb(32,36,44)') + gP('M54 30h4l-2 4z', 'rgb(232,146,92)'),
  gR(0, 0, 112, 54, 'rgb(34,38,48)') + kiT('ENDE', 56, 36, 24, 'rgb(255,250,240)')
];
const KIS = [[50, 180], [62, 180], [74, 180], [86, 180], [98, 180]], KIJA = [['#5fa278', '#eab98f'], ['#e08b48', '#7a4c30'], ['#5b8fbf', '#eab98f'], ['#7f6bb0', '#c98f63'], ['#c65a50', '#eab98f']]; // Schlange an der Kasse
function kiBild(K, U, l) {
  const W = K.W, lit = K.lit, cr = '#f4e6ca', ro = '#b5382f', gd = '#dba945', y = lit ? 'rgb(255,226,140)' : '#ffe39a', gl = lit ? 'rgb(255,226,150)' : '#bcd9e6', dk = '#3a2430', neo = lit ? 'rgb(110,235,220)' : '#43b8ab', H = 84;
  const lampen = (p, k) => p.map((v, i) => (lit && i % 3 === 0 ? gE(stX(v[0], v[1]), stY(...v), 5, 4.4, 'url(#hg-stg)', gO(0.7)) : '') + '<g class="ki-' + ((i + (k || 0)) % 2 ? 'b' : 'a') + '">' + gC(stX(v[0], v[1]), stY(...v), 1, y) + '</g>').join('');
  const plakat = (g, i) => g(gR(-2, -2, 26, 36, gd, ' rx="1"') + KIPL[i % 4]);
  let s = K.gr(4, 196, 4, 196, K.pf) + (W ? '' : [148, 164, 180].map(v => K.ln('#d6cab2', 0.6, [6, v, 0], [194, v, 0])).join('') + [30, 62, 126, 158].map(v => K.ln('#d6cab2', 0.6, [v, 132, 0], [v, 194, 0])).join('')) + K.sh(18, 172, 14, 130);
  // Saal
  s += K.box(18, 172, 14, 104, 0, H, cr) + K.L(18, 172, 104.2, H - 9, H - 4, ro) + K.R(172.2, 14, 104, H - 9, H - 4, ro) + K.R(172.2, 14, 104, 0, 8, '#8f7f68') + [20, 44, 68].map((v, i) => plakat(t => kiS(K, 172.6, v - 1, v + 21, 60, t), i + 1)).join('') + (lit ? [31, 55, 79].map(v => gE(stX(174, v), stY(174, v, 46), 9, 9, 'url(#hg-stg)', gO(0.45))).join('') : '');
  s += K.R(172.4, 90, 102, 0, 26, dk) + K.R(172.6, 92, 100, 1, 24, gl) + K.box(172, 180, 88, 103, 27, 30, ro); // Ausgang
  if (!l) s += K.box(40, 150, 26, 78, H, H + 12, '#e3d2b0') + K.box(56, 64, 44, 52, H + 12, H + 22, '#c9ced6') + K.box(122, 134, 40, 52, H + 12, H + 20, '#c9ced6');
  if (l === 1) { // zweiter Saal mit Filmrolle
    const X = stX(122, 52), Y = stY(122, 52, H + 58), sp = [0, 1, 2, 3, 4].map(i => gC(5.6 * Math.cos(i * 1.2566), 5.6 * Math.sin(i * 1.2566), 2, dk)).join('');
    s += K.box(28, 162, 22, 92, H, H + 32, '#e8d3a6') + K.wL(34, 78, 92, H + 8, H + 26, 4, 1, 0.7, 0.9) + K.wL(112, 156, 92, H + 8, H + 26, 4, 1, 0.7, 0.9) + K.wR(162, 22, 92, H + 8, H + 26, 5, 1, 0.66, 0.9) + K.ln(neo, 1.5, [28, 92.5, H + 30], [162.5, 92.5, H + 30], [162.5, 22, H + 30]) + K.ln(neo, 1.2, [28, 92.5, H + 4], [162.5, 92.5, H + 4], [162.5, 22, H + 4]);
    s += K.ln('#6b7482', 1.4, [114, 52, H + 32], [122, 52, H + 58], [130, 52, H + 32]) + (lit ? gC(X, Y, 17, 'url(#hg-stg)', gO(0.8)) : '') + '<g transform="translate(' + gn(X) + ' ' + gn(Y) + ')">' + gC(0, 0, 10, gd) + '<g class="st-rr">' + gC(0, 0, 8.8, '#fbf6ea') + sp + '</g>' + gC(0, 0, 1.4, dk) + '</g>';
  }
  if (l > 1) { // Glasgeschoss und Dachkino
    const D = H + 28, sitz = (x, v, i) => K.box(x, x + 9, v, v + 3, D, D + 9, ro) + (i % 4 === 2 ? '' : gC(stX(x + 4.5, v - 3), stY(x + 4.5, v - 3, D + 12.5), 1.5, KIJA[i % 5][1]) + gR(stX(x + 4.5, v - 3) - 1.6, stY(x + 4.5, v - 3, D + 9), 3.2, 1.9, KIJA[(i * 3) % 5][0], ' rx=".8"')); let k = 0;
    s += U.gl(24, 166, 18, 100, H, D, 9, 5, 1, '#e8f0f4') + K.box(20, 170, 14, 104, D - 2, D, '#fbf6ea', W ? '#e6ebee' : U.holz) + (W ? '' : [28, 42, 56, 70, 84].map(v => K.ln('#a5753f', 0.4, [20, v, D], [170, v, D])).join(''));
    s += [44, 146].map(x => K.ln('#4c5566', 1.6, [x, 18, D], [x, 18, D + 14])).join('') + K.box(36, 154, 16, 21, D + 8, D + 70, '#20242c') + (lit ? gE(stX(95, 40), stY(95, 40, D + 30), 44, 32, 'url(#hg-stg)', gO(0.35)) : '') + kiV(K, 39, 151, 21.3, D + 67, KIBI.map((b, i) => '<g class="ki-f f' + i + '"' + (i ? ' opacity="0"' : '') + '>' + b + '</g>').join(''));
    [52, 66, 80].forEach(v => [38, 50, 62, 74, 104, 116, 128, 140].forEach(x => { s += sitz(x, v, k++ * 7 % 11); }));
    s += K.gr(88, 100, 46, 98, '#c4392f', D) + U.ge(20, 170, 60, 104, D) + U.li([[24, 20, D + 40], [24, 60, D + 34], [24, 100, D + 30], [96, 102, D + 34], [168, 100, D + 30], [168, 60, D + 34], [168, 20, D + 40]], 5) + [[24, 100], [168, 100], [168, 20]].map(p => K.ln('#6b4a2e', 1.1, [...p, D], [...p, D + 31])).join('');
  }
  // Foyer, Türen, Plakate
  s += K.box(26, 164, 104, 130, 0, 62, cr) + K.L(26, 164, 130.2, 0, 6, '#8f7f68') + K.L(26, 164, 130.2, 55, 59, ro) + K.R(164.2, 104, 130, 55, 59, ro) + K.wR(164, 104, 130, 12, 46, 2, 1, 0.6, 0.9);
  s += K.L(62, 126, 130.4, 0, 35, dk) + [64, 79.5, 95, 110.5].map(x => K.L(x, x + 13.5, 130.6, 1, 33, gl) + K.ln(gd, 0.8, [x + 11, 130.8, 12], [x + 11, 130.8, 20])).join('') + plakat(t => kiV(K, 33, 55, 130.6, 46, t), 0) + plakat(t => kiV(K, 135, 157, 130.6, 46, t), 3);
  if (l) s += K.gr(82, 108, 131, 170, '#c4392f', 0) + K.ln(gd, 0.7, [84, 131, 0], [84, 170, 0]) + K.ln(gd, 0.7, [106, 131, 0], [106, 170, 0]);
  if (lit) s += gE(stX(94, 148), stY(94, 148), 40, 20, 'url(#hg-stg)', gO(0.85));
  // Vordach mit dem Film des Tages und Turm mit Leuchtschrift
  s += [50, 138].map(x => K.ln(gd, 1.3, [x, 153, 0], [x, 153, 38])).join('') + K.box(44, 144, 130, 157, 37, 55, ro) + K.L(48, 140, 157.3, 40, 52, lit ? 'rgb(255,247,222)' : '#fffdf4') + K.R(144.3, 133, 154, 40, 52, lit ? 'rgb(255,247,222)' : '#fffdf4') + kiV(K, 48, 140, 157.5, 52, kiT(esc(kiFilm()), 46, 9.4, 9.5, '#2b2130', 84));
  s += lampen([...Array.from({length: 12}, (_, i) => [46 + i * 8.7, 157.6, 54]), ...Array.from({length: 3}, (_, i) => [144.6, 150 - i * 7, 54])]) + lampen(Array.from({length: 12}, (_, i) => [46 + i * 8.7, 157.6, 38.4]), 1);
  s += K.box(78, 110, 124, 144, 55, 148, ro) + K.L(80, 108, 144.2, 57, 146, '#8f2a24') + K.R(110.2, 126, 142, 57, 146, '#8f2a24') + [...'KINO'].map((b, i) => kiV(K, 80, 108, 144.4, 143 - i * 21, kiT(b, 14, 17.4, 23, y)) + kiS(K, 110.4, 126, 142, 143 - i * 21, kiT(b, 8, 16.8, 20, y, b === 'I' ? 0 : 13))).join('') + lampen(Array.from({length: 9}, (_, i) => [79, 144.6, 60 + i * 10.4])) + lampen(Array.from({length: 9}, (_, i) => [109.6, 144.6, 60 + i * 10.4]), 1);
  s += K.box(75, 113, 121, 147, 148, 152, gd) + (lit ? gC(stX(94, 134), stY(94, 134, 164), 13, 'url(#hg-stg)') : '') + gP(vStar(stX(94, 134), stY(94, 134, 165), 6.4, 2.7, 5), y);
  // Vorplatz: Kasse, Schlange, Bank
  s += K.bush(12, 136, 0.8) + K.bush(11, 148, 0.7, '#f3a5bd') + K.sh(20, 40, 158, 174) + K.box(20, 40, 158, 174, 0, 25, cr) + K.L(23, 37, 174.2, 10, 21, lit ? 'rgb(255,226,150)' : '#5b4634') + K.R(40.2, 160, 172, 10, 21, lit ? 'rgb(255,226,150)' : '#5b4634') + gC(stX(40, 166), stY(40, 166, 14), 1.3, '#eab98f') + K.box(17, 43, 155, 177, 25, 29, ro, W ? STSN : '#d8574a') + kiV(K, 18, 42, 177.2, 29, kiT('KASSE', 12, 3.6, 4.4, '#fffaf0', 17));
  s += K.tree(186, 18, 0.9) + K.tree(188, 58, 0.8, 1) + K.lamp(160, 150);
  if (l) { // Popcornwagen und Stehtische
    s += K.sh(144, 166, 164, 178) + K.box(144, 166, 164, 178, 4, 18, '#fffaf0') + [146, 152, 158, 164].map(x => K.L(x - 1.5, x + 1.5, 178.2, 4, 18, '#d8372b')).join('') + K.box(146, 164, 166, 176, 18, 30, lit ? 'rgb(255,236,170)' : '#fff3c4') + [[149, 21], [154, 23], [159, 21], [152, 20], [157, 25]].map(p => gC(stX(p[0], 176.3), stY(p[0], 176.3, p[1]), 1.1, '#ffffff')).join('') + K.box(143, 167, 163, 179, 30, 33, '#d8372b', W ? STSN : '#e8574a') + [147, 163].map(x => gC(stX(x, 178.6), stY(x, 178.6, 3), 1.9, '#5b3a2a')).join('') + K.man(174, 172, '#fffaf0', '#8a5b3c') + K.lamp(188, 120);
    if (l > 1) s += U.sc(182, 146, 0, '#e8574a') + K.bush(188, 98, 0.8, '#ffd84d');
  }
  s += '<g class="kileb">' + [0, 1, 2].map(i => K.man(...KIS[i], ...KIJA[i])).join('') + '</g>';
  return s + [44, 68, 92, 104].map((x, i, a) => K.ln(gd, 0.9, [x, 187, 0], [x, 187, 9]) + (a[i + 1] ? gL('M' + sP(x, 187, 8.6) + 'Q' + sP((x + a[i + 1]) / 2, 187, 3) + ' ' + sP(a[i + 1], 187, 8.6), ro, 1) : '')).join('') + K.bank(128, 192) + K.bush(188, 188, 0.9, '#ffd84d') + K.bush(12, 190, 0.8, '#ffffff');
}
STD.film = K => kiBild(K, null, 0);
STU.film = {t: ['Zweiter Saal und Popcornwagen', 'Dachkino unter freiem Himmel'], d: (K, U, c, r, l) => kiBild(K, U, l)};
// --- Leben am Kino: Passanten stellen sich an, kaufen eine Karte und gehen hinein. Nach dem Film kommen ein paar wieder heraus
let kiL = {};
function kiTor(e) { // Felder vorn und rechts neben dem Kino, von denen man kommt. Hinten herum würden die Leute durch die Wand laufen
  const L = []; for (let i = 0; i < 2; i++) L.push([e[1] + i, e[2] - 1], [e[1] + i, e[2] + 2], [e[1] - 1, e[2] + i], [e[1] + 2, e[2] + i]);
  const G = L.map(f => ({f, r: stRd(stAt(f[0], f[1])), p: seeO(e, f[0] * 100 + 50, f[1] * 100 + 50)})).filter(g => g.r && (g.p[0] > 200 || g.p[1] > 200)), F = G.filter(g => g.r === 'w'); if (!G.length) return [{p: [30, 196]}, {p: [196, 176]}];
  return (F.length ? F : G).map(g => ({f: g.r === 'w' ? g.f : null, p: g.r === 'w' ? g.p : [Math.min(196, g.p[0]), Math.min(196, g.p[1])]}));
}
const kiHin = (p, z) => (p[0] > p[1] ? [p, [190, Math.max(30, p[1])], [190, 191], [z[0], 191], z] : [p, [p[0], 191], [z[0], 191], z]); // vom Weg zur Schlange
const kiWeg = p => (p[0] > p[1] ? [[175, 96], [190, 96], [190, p[1]], p] : [[175, 96], [190, 96], [190, 191], [p[0], 191], p]); // vom Ausgang zum Weg
function kiNeu(o, ph, v) {
  const j = KIJA[Math.floor(Math.random() * KIJA.length)], g = o.T[Math.floor(Math.random() * o.T.length)], n = {c: v ? v.c : j[0], h: v ? (STCOL.indexOf(v.c) % 2 ? '#eab98f' : '#7a4c30') : j[1], ph, t: 0, j: 0, u: 0, k: Math.random() * 6};
  if (ph === 's') { n.P = KIS[o.Q.length]; o.Q.push(n); } else if (ph === 'k') { n.L = kiHin(v ? v.p : g.p, KIS[o.Q.length]); n.bl = v ? 0 : 1; o.Q.push(n); } else { n.f = g.f && stSim.filter(x => x.a === 'w').length < 8 ? g.f : null; n.L = kiWeg(g.p); n.bl = n.f ? 1 : 3; n.pop = o.l > 0 && Math.random() < 0.6; }
  o.A.push(n); return n;
}
function kiKick() { // nach jedem Zeichnen: wer schon da war, bleibt
  const alt = kiL; kiL = {}; if (gsCalm()) return;
  stBoard().p.map((e, i) => ({e, i})).filter(o => o.e[0] === 'film').slice(0, 3).forEach(({e, i}) => {
    const g = document.querySelector('#gsstage .gsw:not(.gsold) .st-ob .sto[data-i="' + i + '"] .kileb'); if (!g) return; const q = stQ.q, l = stLv(e), k = e.slice(0, 4).join(), o = alt[k] || {A: [], Q: [], w: 2, f: seeZu(8, 16), r: 0}; Object.assign(o, {e, g, q, l, T: kiTor(e), K: stKit(q, e[3])});
    if (!alt[k]) for (let j = 0; j < 3; j++) kiNeu(o, 's'); g.textContent = ''; o.A.forEach(n => { n.el = null; kiMal(o, n); }); kiL[k] = o;
  });
}
function kiMal(o, n) {
  if (!n.el) { n.el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); n.el.innerHTML = gsTint(o.K.man(0, 0, n.c, n.h) + (n.pop ? gR(1, -5.4, 1.9, 2.4, '#fffaf0', ' stroke="#d8372b" stroke-width=".5"') + gC(1.9, -5.7, 0.9, '#fff3c4') : ''), o.q.k); o.g.appendChild(n.el); }
  const p = n.P || n.L[0], geht = n.ph !== 's'; n.el.setAttribute('transform', 'translate(' + gn(stX(p[0], p[1])) + ' ' + gn(stY(p[0], p[1]) - (geht ? Math.abs(Math.sin(n.k * 3)) * 0.7 : 0)) + ')');
  if (n.bl && n.L) { const a = n.L[0], b = n.L[n.L.length - 1], d = x => Math.hypot(x[0] - p[0], x[1] - p[1]) / 12, v = Math.min(1, n.bl & 1 ? d(a) : 1, n.bl & 2 ? d(b) : 1); n.el.setAttribute('opacity', v.toFixed(2)); } else if (n.el.hasAttribute('opacity')) n.el.removeAttribute('opacity');
}
function kiGeh(n, dt) { // ein Stück weiter auf dem Weg, wahr am Ziel
  n.k += dt * 2.4; n.u += dt * 22; for (;;) { const p = n.L[n.j], q = n.L[n.j + 1]; if (!q) { n.P = p; return true; } const w = Math.hypot(q[0] - p[0], q[1] - p[1]); if (n.u < w) { n.P = [p[0] + (q[0] - p[0]) * n.u / w, p[1] + (q[1] - p[1]) * n.u / w]; return false; } n.u -= w; n.j++; }
}
function kiTakt(dt) {
  Object.values(kiL).forEach(o => {
    o.A.forEach(n => {
      if (n.ph === 's') { if (o.Q[0] !== n) return; n.t += dt; if (n.t < (n.d = n.d || seeZu(2.4, 4.5))) return; o.Q.shift(); Object.assign(n, {ph: 'h', L: [n.P, [50, 172], [94, 168], [94, 132]], j: 0, u: 0, bl: 2}); // Karte gekauft
        o.Q.forEach((m, i) => { if (m.ph === 's' || m.ph === 'v') Object.assign(m, {ph: 'v', L: [m.P, KIS[i]], j: 0, u: 0, bl: 0}); else m.L[m.L.length - 1] = KIS[i], m.L[m.L.length - 2] = [KIS[i][0], 191]; }); return; }
      const da = kiGeh(n, dt); if (da) { if (n.ph === 'h' || n.ph === 'r') n.weg = true; else { n.ph = 's'; n.L = null; n.bl = 0; n.t = 0; } } kiMal(o, n);
    });
    o.A.filter(n => n.weg).forEach(n => { n.el.remove(); if (n.f && stGehtA('w', ...n.f)) { const w = stWohin('w', ...n.f); if (w.length) { const d = w[Math.floor(Math.random() * w.length)]; stSim.push(stPass({a: 'w', x: n.f[0], y: n.f[1], d, o: d, t: 0, c: STCOL.includes(n.c) ? n.c : STCOL[Math.floor(Math.random() * 7)], v: STSP.w, ru: 25})); } } }); o.A = o.A.filter(n => !n.weg);
    if (o.r > 0) { o.p -= dt; if (o.p <= 0) { o.r--; o.p = seeZu(0.7, 1.4); kiMal(o, kiNeu(o, 'r')); } } else if ((o.f -= dt) <= 0) { o.f = seeZu(28, 48); o.r = 2 + Math.floor(Math.random() * 3); o.p = 0; } // Der Film ist aus
    if (o.Q.length >= KIS.length) return; o.w -= dt; if (o.w > 0) return; const F = o.T.filter(t => t.f), v = F.length && stSim.find(v => v.a === 'w' && !(v.ru > 0) && v.t < 0.08 && F.some(t => t.f[0] === v.x && t.f[1] === v.y));
    if (v) { const a = stSpur('w', v.o); v.p = seeO(o.e, v.x * 100 + 50 + a[0], v.y * 100 + 50 + a[1]); v.el.remove(); stSim = stSim.filter(x => x !== v); kiMal(o, kiNeu(o, 'k', v)); o.w = seeZu(3, 7); } else if (!F.length || o.w < -6) { kiMal(o, kiNeu(o, 'k')); o.w = seeZu(3, 7); }
  });
}
// --- Treffpunkte (v75): An Sportplatz, Café, Bäckerei, Spielplatz, Schule, Universität, Parlament, Schachgarten und Eisbahn tun die Bewohner etwas gemeinsam.
// Eine Szene o gehört zu einem Bauwerk: A alle Leute und Dinge darin, F Abläufe ohne Person, l Ausbauten, K Zeichenkasten, r Zufall (im Standbild immer derselbe).
// Punkte gelten auf dem Grundstück des Bauwerks, x nach rechts unten, y nach links unten, je Feld 100. Bei „Bewegung reduzieren“ steht das Standbild
const LB = {}, LBHA = ['#4a3222', '#2b2320', '#8a5a2e', '#c99a4a', '#6b3f28', '#6a6a72'], LBHO = ['#3c4658', '#5a4a3a', '#2f4f6b', '#4a4f57'], LBHT = ['#eab98f', '#7a4c30', '#eab98f', '#c98f63'];
const LBTE = {geh: 1.5, renn: 2.3, klatsch: 2, jubel: 1.5, nein: 0.8, rede: 0.6, srede: 0.6, brede: 0.5, strink: 0.22, wink: 1.4, swink: 1.4, glei: 0.7, pir: 1.3, schwimm: 0.9, treib: 0.35, seil: 1.1, wirf: 0.9, klett: 0.9}; // Bewegungen je Sekunde
const LBSA = ' fill-opacity=".22"', lbHub = n => { const w = Math.sin((n.f || 0) * 2 * Math.PI), v = Math.cos((n.f || 0) * 2 * Math.PI); return n.a === 'geh' ? -Math.abs(v) * 0.25 : n.a === 'renn' ? -Math.abs(v) * 0.6 : n.a === 'jubel' ? -Math.abs(w) * 1.8 : n.a === 'seil' ? -Math.max(0, w) * 2.2 : 0; }; // Schatten; so hoch hebt die Bewegung den Körper
// Eine Figur, Füße bei 0 0. a Haltung, f Stelle in der Bewegung (0 bis 1), c Jacke, h Haut, r Haar, g Größe (Kinder 0.74), s -1 schaut nach links, b von hinten, m was sie dabeihat
function lbFig(n, K) {
  const f = n.f || 0, w = Math.sin(f * 2 * Math.PI), v = Math.cos(f * 2 * Math.PI), a = n.a || 'steh', m = n.m || '', c = n.c, ho = m.includes('bad') ? n.h : n.ho || LBHO[(n.r || 0) % 4], ha = LBHA[(n.r || 0) % (n.g < 1 ? 5 : 6)], P = (x, y) => gn(x) + ' ' + gn(y), hat = t => m.includes(t);
  let hy = -2.8, F = [[-0.6, 0], [0.6, 0]], k = null, H = [[-1.7, -3], [1.7, -3]], ne = 0, kx = 0, ky = 0, dreh = 0, sc = 1, sch = true;
  if (a === 'geh') { F = [[w * 1.3, -Math.max(0, v) * 0.5], [-w * 1.3, -Math.max(0, -v) * 0.5]]; H = [[-w * 1.2, -3], [w * 1.2, -3]]; }
  else if (a === 'renn') { F = [[w * 2, -Math.max(0, v) * 1.2], [-w * 2, -Math.max(0, -v) * 1.2]]; H = [[-w * 1.8 + 0.5, -3.9], [w * 1.8 + 0.5, -3.9]]; ne = 0.6; }
  else if (/^s(itz|rede|trink|wink|denk|zug|les|klatsch|hoch)$/.test(a)) { hy = -2.6; k = [[1.5, -2.5], [1.7, -2.4]]; F = [[1.6, 0], [2, 0]]; H = [[1.2, -3.5], [1.5, -3.3]]; if (a === 'srede') H[1] = [2.3, -4.7 - w * 0.8]; if (a === 'strink' && w > 0.2) H[1] = [1.1, -6.2]; if (a === 'swink') H[1] = [1.9 + w * 0.6, -8]; if (a === 'sdenk') H[1] = [0.9, -5.9]; if (a === 'szug') H[1] = [3.3, -4]; if (a === 'sklatsch') H = w > 0 ? [[1.2, -4.8], [1.5, -4.6]] : [[0.4, -5], [2.4, -4.2]]; if (a === 'shoch') H = [[-1.3, -7], [1.3, -7]]; }
  else if (/^b(oden|rede|les)$/.test(a)) { hy = -0.9; k = [[1.3, -2.1], [1.6, -1.8]]; F = [[2.3, 0], [2.7, 0.2]]; H = [[1.4, -2.7], [1.6, -2.4]]; if (a === 'brede') H[1] = [2.3, -3.8 - w * 0.7]; }
  else if (a === 'rede') H = [[-1.5, -3.1], [2.3, -4.8 - w]];
  else if (a === 'klatsch') H = w > 0 ? [[1.2, -4.9], [1.5, -4.7]] : [[0.3, -5.1], [2.5, -4.3]];
  else if (a === 'jubel') { H = [[-1.9, -8.2], [1.9, -8.4]]; F = [[-0.8, 0], [0.8, 0]]; }
  else if (a === 'nein') { kx = w * 0.7; H = [[1, -4.3], [-1, -4.1]]; }
  else if (a === 'wink') H = [[-1.6, -3], [2 + w * 0.6, -8.1]];
  else if (a === 'hand') H = [[-1.6, -3], [2.7, -3.9]];
  else if (a === 'paar') { F = [[-0.6 + w * 0.9, 0], [0.6 - w * 0.9, 0]]; H = [[-1.6, -3], [2.4, -3.4]]; }
  else if (a === 'arm') H = [[-1.4, -5.4], [2.2, -5.2]]; // umarmt
  else if (a === 'trag') H = [[1.9, -4.5], [2.2, -4.2]];
  else if (a === 'tritt') { F = [[-0.6, 0], [2.1, -0.9]]; H = [[-1.9, -4.4], [1.5, -3.4]]; ne = -0.3; }
  else if (a === 'halt') { H = [[1.7, -4.4], [2, -3.6]]; ne = 0.3; }
  else if (a === 'hecht') { dreh = 66; H = [[-0.9, -8.6], [0.9, -8.8]]; }
  else if (a === 'liegt') { dreh = 78; H = [[-1.9, -6.4], [1.5, -3.2]]; }
  else if (a === 'knie') { hy = -1.7; k = [[1.2, -1.6], [-0.4, -0.2]]; F = [[1.2, 0], [-1.6, 0]]; H = [[1.5, -2.6], [-1.3, -2.4]]; }
  else if (a === 'hilf') { ne = 1.5; kx = 0.5; ky = 0.6; H = [[2.9, -2.4], [3.1, -2.1]]; }
  else if (a === 'glei') { F = [[-0.7 + w * 1.1, w > 0 ? 0 : -0.3], [0.7 - w * 1.4, w > 0 ? -0.6 : 0]]; H = [[-1.9 + w * 0.5, -4], [1.9 + w * 0.5, -3.8]]; ne = 0.5; }
  else if (a === 'pir') { sc = 0.35 + 0.65 * Math.abs(v); H = [[-0.7, -9], [0.7, -9]]; F = [[0, 0], [0.9, -1.2]]; }
  else if (a === 'wirf') { H = [[-1.5, -3.4], [1.8 + v * 0.7, -6.4 - w * 1.6]]; }
  else if (a === 'klett') { H = [[-1.6, -6.9 - w * 1.3], [1.6, -6.9 + w * 1.3]]; F = [[-1.3, -0.9 + w * 0.8], [1.3, -0.9 - w * 0.8]]; sch = false; }
  else if (a === 'fang') H = [[1.7, -6.4], [2.1, -5.6]];
  else if (a === 'sprung') { H = [[-0.8, -9], [0.8, -9]]; dreh = n.w || 0; sch = false; }
  if (a === 'schwimm' || a === 'treib') { // im Wasser sieht man Kopf und Arme
    const wa = '#ffffff', ring = hat('ring') ? gE(0, -0.4, 3.1, 1.5, hat('gelb') ? '#f2b84b' : '#f08aa8') + gE(0, -0.6, 1.5, 0.7, '#4fa3c6') : '', arm = a === 'schwimm' ? gL('M0.4-1L' + P(1.4 + v * 1.4, -1.2 - Math.max(0, w) * 1.8), n.h, 0.95) : hat('ring') ? gL('M-1-1.500L-2.300-1M1-1.500L2.300-1', n.h, 0.9) : gL('M-1-.8L' + P(-2.2, -1.4 - w) + 'M1-.8L' + P(2.2, -1.4 + w), n.h, 0.9);
    return gE(-0.4, 0.2, 3.4, 1.3, 'none', ' stroke="' + wa + '" stroke-width=".45" opacity=".75"') + ring + arm + gC(0, -1.7 - Math.abs(w) * 0.2, 1.35, n.h) + gP('M-1.450-1.700a1.450 1.450 0 0 1 2.900 0q-1.400-.9-2.900 0z', hat('kappe') ? c : ha);
  }
  const S = [ne, hy - 2.1], ko = [ne + kx, hy - 4.15 + ky], bein = (i, d) => gL('M' + P(i ? 0.4 : -0.4, hy) + (k ? 'L' + P(...k[i]) : '') + 'L' + P(...F[i]), d ? shade(ho, 0.86) : ho, 1.15), arm = (i, d) => gL('M' + P(S[0] + (i ? 0.9 : -0.9), S[1] - 0.2) + 'L' + P(...H[i]), d ? shade(hat('bad') ? n.h : c, 0.86) : hat('bad') ? n.h : c, 0.95) + gC(H[i][0], H[i][1], 0.5, n.h);
  let s = bein(0, 1) + arm(n.b ? 1 : 0, 1) + bein(1) + gL('M' + P(0, hy - 0.5) + 'L' + P(...S), c, 2.8);
  if (hat('schurz')) s += gL('M' + P(0.3, hy - 0.2) + 'L' + P(0.4, S[1] + 0.5), '#ffffff', 1.8); if (hat('talar')) s += gP('M' + P(-1.5, S[1]) + 'L-2.100-.9H2.100L' + P(1.5, S[1]) + 'Z', c); if (hat('nr')) s += gC(S[0], S[1] + 0.9, 0.5, '#ffffff');
  if (hat('gel')) s += gL('M' + P(-1.2, hy - 0.4) + 'H1.2', '#f2cf77', 0.7);
  s += gC(ko[0], ko[1], 1.38, n.h) + (n.b ? gP('M' + P(ko[0] - 1.45, ko[1] + 0.4) + 'a1.450 1.500 0 0 1 2.900 0q-1.400 1.100-2.900 0z', ha) + gC(ko[0], ko[1] - 0.3, 1.25, ha) : gP('M' + P(ko[0] - 1.5, ko[1] + 0.25) + 'a1.500 1.500 0 0 1 2.900-.7q-1.400-.3-1.900.2q-.3.6-1 .5z', ha));
  if (hat('helm')) s += gP('M' + P(ko[0] - 1.6, ko[1] - 0.2) + 'a1.600 1.500 0 0 1 3.200 0z', c); else if (hat('doktor')) s += gP('M' + P(ko[0] - 2.2, ko[1] - 1.3) + 'l2.200-.9l2.200.9l-2.200.9z', '#20242c') + gL('M' + P(ko[0] + 1.6, ko[1] - 1.2) + 'v1.400', '#e0b23c', 0.4); else if (hat('koch')) s += gR(ko[0] - 1.2, ko[1] - 2.6, 2.4, 1.6, '#ffffff', ' rx=".7"'); else if (hat('kappe')) s += gP('M' + P(ko[0] - 1.5, ko[1] - 0.3) + 'a1.500 1.400 0 0 1 3 0l.9.3h-3.900z', '#d8372b');
  else if (K.W && !hat('frei')) s += gP('M' + P(ko[0] - 1.6, ko[1] - 0.1) + 'a1.600 1.600 0 0 1 3.200 0z', shade(c, 0.8)) + gC(ko[0], ko[1] - 1.8, 0.55, '#ffffff');
  s += arm(n.b ? 0 : 1); const [hx, hz] = H[1];
  if (hat('eis')) s += gP('M' + P(hx - 0.9, hz - 1) + 'h1.800l-.9 2.200z', '#d9a066') + gC(hx, hz - 1.6, 1.1, '#f3a5bd');
  if (hat('tablett')) s += gE(hx, hz - 0.5, 2, 0.7, '#dfe4ea') + (hat('voll') ? gR(hx - 1.2, hz - 1.9, 1.1, 1.3, '#ffffff') + gR(hx + 0.2, hz - 1.9, 1.1, 1.3, '#ffffff') : ''); if (hat('tuete')) s += gR(H[0][0] - 0.8, H[0][1], 1.8, 2.2, '#c98f58') + gL('M' + P(H[0][0] - 0.2, H[0][1] + 0.2) + 'l.8-1.600', '#e3b36c', 0.9); if (hat('tasse')) s += gR(hx - 0.2, hz - 1.1, 1.1, 1.2, '#ffffff');
  if (hat('buch')) s += gP('M' + P(H[0][0] - 0.2, H[0][1] - 0.6) + 'l1.300.5l1.300-.7v1.300l-1.300.7l-1.300-.5z', '#fffdf4', ' stroke="#5b8fbf" stroke-width=".35"'); if (hat('zettel')) s += gR(hx, hz - 1.5, 1.4, 1.8, '#fffdf4');
  if (hat('laterne')) s += gL('M' + P(hx, hz) + 'l1.800-1.200v1.400', '#6b4a2e', 0.4) + (K.lit ? gE(hx + 1.8, hz + 1.4, 7, 6, 'url(#hg-stg)') : '') + gC(hx + 1.8, hz + 1.5, 1.2, ['rgb(255,150,90)', 'rgb(255,214,102)', 'rgb(130,225,160)', 'rgb(140,190,255)'][(n.r || 0) % 4]); if (hat('fahne')) s += gL('M' + P(hx, hz + 1) + 'v-5.500', '#8b95a5', 0.5) + gP('M' + P(hx, hz - 4.5) + 'l3.600.6v2.200l-3.600-.4z', c);
  if (hat('neinsch')) s += gL('M' + P(hx, hz + 1) + 'v-4.600', '#8a5a34', 0.5) + gR(hx - 2, hz - 6.8, 4, 3.2, '#ffffff', ' stroke="#8a5a34" stroke-width=".3"') + gL('M' + P(hx - 0.8, hz - 6) + 'l1.600 1.600m0-1.600l-1.600 1.600', '#d8372b', 0.6);
  const ei = hat('schuh') ? gL('M' + P(F[0][0] - 0.8, F[0][1] + 0.4) + 'h1.700M' + P(F[1][0] - 0.8, F[1][1] + 0.4) + 'h1.700', '#8b98a8', 0.4) : '';
  return (sch ? gE(0, gn(-lbHub(n)), 2.1, 0.85, '#1d2a20', LBSA) : '') + (dreh || sc < 1 ? '<g transform="' + (sc < 1 ? 'scale(' + gn(sc) + ' 1)' : 'rotate(' + gn(dreh) + (a === 'sprung' ? ' 0 -4' : '') + ')') + '">' + s + ei + '</g>' : s + ei);
}
