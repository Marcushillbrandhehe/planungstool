// --- Die Katze (v50, 2026-12-23): getigertes Fell, jedes Gelenk wird im Skript bewegt. Sie sitzt im Garten, schaut sich um, putzt sich, streckt sich
// und springt nach einem Falter. Manchmal geht sie durch die Tierklappe, abends immer, und sitzt dann am Fenster. Bellen die Hunde oder spielen
// sie, läuft sie hinters Haus und schaut um die Ecke. KAW Wege [x, y, Größe]: h hinters Haus, k zur Klappe. Ab KAH verdeckt sie das Haus,
// bei KAG schaut nur der Kopf um die Ecke
const KAW = {h: [[216, 354, 1], [198, 352.500, 1], [172, 349, 0.98], [146, 343.500, 0.96], [125, 337, 0.94], [114, 329, 0.92], [117, 321, 0.9], [148, 316, 0.89], [186, 314, 0.88]], k: [[216, 354, 1], [236, 351, 0.98], [258, 348.500, 0.95], [290, 346.500, 0.92], [330, 346, 0.89], [360, 346, 0.87]]};
const kaLen = W => W.map((p, i) => (i ? Math.hypot(p[0] - W[i - 1][0], p[1] - W[i - 1][1]) : 0)).reduce((a, d) => (a.push((a.length ? a[a.length - 1] : 0) + d), a), []), KAL = {h: kaLen(KAW.h), k: kaLen(KAW.k)}, KAN = {h: KAL.h[8], k: KAL.k[KAL.k.length - 1]}, KAH = KAL.h[5] / KAN.h, KAG = KAL.h[7] / KAN.h, KAF = 0.92;
let kaS = null, kaR = 0, kaT = 0;
const kaTop = q => q.own('cat') && q.own('walls') && !q.who && !q.arr && !gsCalm() && !fwMe();
function kaOrt(s, w) { const W = KAW[w], L = KAL[w], l = s * KAN[w]; let i = 1; while (i < L.length - 1 && L[i] < l) i++; const a = W[i - 1], b = W[i], u = Math.max(0, Math.min(1, (l - L[i - 1]) / (L[i] - L[i - 1]))); return [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * u).concat(b[0] < a[0] ? -1 : 1); }
const kaC = q => (q.k === 'night' ? ['#a4562a', '#c97a3c', '#e89a55', '#f4b87c', '#fbdcb6', '#fff4e6'] : ['#96481a', '#bd6627', '#df8639', '#eda259', '#f8d2a4', '#fff3e2']);
const KAA = '#7d3a14';
// Streifen: st dunkel, sonst der Grundton
const kaSt = (v, st, a) => (v > 0.42 ? st : a);
const kaSpg = p => p.concat(p.slice(1, -1).reverse().map(a => [-a[0], a[1], a[2] || 0]));
// Kopf von vorn, Mitte bei 0. Das Gesicht (ka-g) verschiebt sich beim Umschauen, die Ohren (ka-e) drehen sich einzeln
function kaKopf(q, zu) {
  const C = kaC(q), G = q.k === 'night' ? '#a9d45c' : '#86b53a', sp = a => a + '<g transform="scale(-1 1)">' + a + '</g>';
  const ohr = gP('M3-6.600C4.600-11 7.400-15 9.800-16.200C11.400-12.600 11.600-7 9.800-2.600Z', C[2]) + gP('M5.200-7.400C6.200-10.400 8-12.800 9.200-13.600C10-11 10-7.400 9-4.800Z', '#eea694') + gL('M5.600-6.400L7.600-10M7.200-5.400L8.600-8.600', C[5], 0.8, gO(0.8));
  let s = '<g class="ka-e r">' + ohr + '</g><g transform="scale(-1 1)"><g class="ka-e l">' + ohr + '</g></g>';
  s += goFell('kk', C, kaSpg([[0, -9.200], [5, -8.400], [9, -4.600], [10.600, 0.6, 1], [9.400, 5, 1.6], [5, 8.200, 0.8], [0, 9]]), {b: 3, z: 1, f: (x, y) => (y < -1 ? -90 + x * 9 : 90 - x * 9), t: (x, y) => (y < -2 ? kaSt(Math.cos(x * 1.45), 1, 2.8) : Math.abs(x) > 6 ? kaSt(Math.sin(y * 1.5), 1.2, 2.8) : 3.2), g: 1.1, l: 2.6, w: 0.42});
  s += '<g class="ka-g">' + sp(gE(4.300, -0.6, 3.5, 3.4, C[5], gO(0.55))) + gE(-2.300, 4.700, 3.400, 2.700, C[5]) + gE(2.300, 4.700, 3.400, 2.700, C[5]) + gE(0, 7, 2.400, 1.400, C[5]);
  s += (zu ? '' : '<g class="gs-blink">' + sp(gP('M1.900-.2C2.600-3 5.800-3.400 7-1C6.400 1.300 3.200 1.700 1.900-.2Z', '#2a1a10') + gE(4.400, -0.8, 1.900, 1.800, G)) + '<g class="ka-u">' + sp(gE(4.400, -0.8, 0.75, 1.6, '#120d08')) + '</g>' + gC(-3.700, -1.5, 0.55, '#fff') + gC(5.100, -1.5, 0.55, '#fff') + '</g>') + '<g class="ka-zu"' + (zu ? '' : ' opacity="0"') + '>' + sp((zu ? '' : gE(4.400, -0.8, 2.900, 2.400, C[3])) + gL('M2.200-.7q2.200 1.700 4.500-.2', '#5a2c10', 1)) + '</g>';
  s += gP('M-1.500 2.300Q0 1.700 1.500 2.300Q1 4 0 4.200Q-1 4-1.500 2.300Z', '#e2736f') + gL('M0 4.200v1.100C-.8 6.400-2 6.500-2.900 5.800M0 5.300C.8 6.400 2 6.500 2.900 5.800', KAA, 0.6) + '<g class="ka-z" opacity="0">' + gP('M-1.200 6h2.400q.2 2.600-1.200 2.700Q-1.400 8.600-1.200 6Z', '#ee8a92') + '</g>' + sp(gL('M4.600 4.200L12.600 2.600M4.800 5.200L12.800 5.600M4.600 6.100L11.800 8.200', '#ffffff', 0.45, gO(0.9)) + gC(3.200, 4.300, 0.25, KAA) + gC(3.900, 5.200, 0.25, KAA)) + '</g>';
  return s;
}
// Rute als Linie: st liegt als gestrichelte Streifen darauf. Der Weg kommt aus kaRute
const kaRt = (C, w) => gL('M0 0', C[2], w).replace('<path', '<path class="ka-w"') + gL('M0 0', C[1], w - 0.4, ' stroke-dasharray="2 3.600"').replace('stroke-linecap="round"', 'stroke-linecap="butt"').replace('<path', '<path class="ka-w"');
function kaRute(x, y, a, k, n, l) { let d = 'M' + gn(x) + ' ' + gn(y); for (let i = 0; i < n; i++) { a += k(i); x += Math.cos(a) * l; y += Math.sin(a) * l; d += 'L' + gn(x) + ' ' + gn(y); } return d; }
// Sitzt und schaut her, Füße bei 0
function kaSitz(q) {
  const C = kaC(q), sp = a => a + '<g transform="scale(-1 1)">' + a + '</g>', pf = x => gE(x, -1.500, 3.200, 1.900, C[5]) + gL('M' + (x - 1) + '-1.600v1.300M' + (x + 1) + '-1.600v1.300', '#c9966a', 0.5);
  let s = '<g class="ka-rt">' + kaRt(C, 4.800) + '</g>';
  s += sp(goFell('kh', C, [[-3, -13], [-8.600, -13.400], [-12.400, -8], [-12.600, -2.400], [-9, 0], [-3, 0]], {b: 2, z: 1, f: x => 100 - x, t: (x, y) => kaSt(Math.sin(y * 1.3 + x * 0.5), 1, 2.6), g: 1.3, l: 3, w: 0.5}));
  s += goFell('kr', C, kaSpg([[0, -31], [5.600, -29.400], [8.200, -22], [9.800, -13], [9, -5], [4, -2], [0, -2]]), {b: 2, z: 1, f: (x, y) => 90 - x * 3, t: (x, y) => kaSt(Math.sin(y * 1.25 + Math.abs(x) * 0.55), 1, 2.7), g: 1.3, l: 3, w: 0.5});
  s += goFell('ky', C, kaSpg([[0, -29], [4.600, -28, 1], [5, -22, 1.8], [3.200, -15, 2], [0, -10, 2]]), {b: 5, z: 0.8, f: x => 90 - x * 5, t: x => 4.7 - Math.abs(x) * 0.14, g: 1.4, l: 3.4, w: 0.55});
  const bein = goFell('kv1', C, [[-6.800, -15], [-1.200, -15], [-1.100, -7], [-1.400, -1.500], [-6, -1.500], [-6.600, -8]], {b: 3, z: 1, f: 90, t: (x, y) => kaSt(Math.sin(y * 1.5), 1.6, 3) + (y > -5 ? 1.4 : 0), g: 1.2, l: 2.6, w: 0.45});
  s += '<g transform="scale(-1 1)">' + bein + pf(-3.700) + '</g><g class="ka-b1">' + bein + pf(-3.700) + '</g>' + gL('M0-12V-2', C[0], 0.7, gO(0.45));
  if (q.win) s += gL('M-6.200-29.400Q0-25.600 6.200-29.400', '#c8323a', 4.200) + gP('M2.600-27.600l4.400 1.200-.8 7.800-4-.6z', '#c8323a') + gL('M2.400-21l4 .6', '#fff', 1.1, gO(0.85)); else s += gL('M-6-29.600Q0-26 6-29.600', '#2f7fb8', 1.800) + gC(0, -26.800, 1.400, '#f0c04c');
  s += '<g transform="translate(0 -29)"><g class="ka-kf"><g transform="translate(0 -8)">' + kaKopf(q) + '</g></g></g>';
  // Vorderpfote beim Putzen
  return s + '<g class="ka-pf" opacity="0">' + gL('M0 0', C[1], 5.600).replace('<path', '<path class="ka-p1"') + gL('M0 0', C[3], 4.600).replace('<path', '<path class="ka-p1"') + '<g class="ka-p2">' + gE(0, 0, 3, 2.700, C[5]) + '</g></g>';
}
// Von der Seite, Blick nach rechts. Jedes Bein hat Ober- und Unterschenkel (ka-o, ka-n)
function kaSide(q) {
  const C = kaC(q), F = C.map(c => shade(c, 0.78));
  const bein = (x, y, v, c, k) => '<g transform="translate(' + x + ' ' + y + ')"><g class="ka-o ' + k + '">' + (v ? goFell('ko1', c, [[-3.600, -4], [3.200, -4], [3, 1], [1.900, 7.600], [-1.900, 7.600], [-3, 1]], {b: 2, z: 1, f: 92, t: (x, y) => kaSt(Math.sin(y * 1.4), 1, 2.7), g: 1.2, l: 2.6, w: 0.45}) : goFell('ko2', c, [[-5, -5], [4.400, -5.400], [5, 0], [2.200, 7.400], [-1.800, 7.800], [-4.800, 2]], {b: 2, z: 1, f: 98, t: (x, y) => kaSt(Math.sin(y * 1.2 + x * 0.3), 1, 2.7), g: 1.2, l: 2.8, w: 0.45})) +
    '<g transform="translate(0 7)"><g class="ka-n">' + goFell('ku', c, [[-1.900, -1], [1.900, -1], [1.500, 5], [1.600, 8], [4, 8.800], [3.800, 10], [-1.700, 10], [-1.500, 5]], {b: 3, z: 1, f: 90, t: (x, y) => (y > 5 ? 4.8 : kaSt(Math.sin(y * 1.6), 1.4, 3)), g: 1.1, l: 2, w: 0.4}) + '</g></g></g></g>';
  let s = bein(-9.600, -17, 0, F, 'b') + bein(11, -17, 1, F, 'c') + '<g class="ka-rt">' + kaRt(C, 4.400) + '</g>';
  s += goFell('kb', C, [[-15, -22], [-10, -26], [-2, -25.600], [6, -25.400], [13, -26], [16.600, -21], [15, -15, 1], [8, -13.600, 1], [0, -14, 1.2], [-7, -15, 0.6], [-14, -15.600]], {b: 2, z: 1, f: (x, y) => 178 - Math.max(0, y + 20) * 9, t: (x, y) => (y > -16.4 ? 4.4 : kaSt(Math.sin(x * 1.05 + y * 0.18), 0.9, 2.7)), g: 1.25, l: 3.2, w: 0.5});
  s += bein(-11, -17, 0, C, 'a') + bein(9.600, -17, 1, C, 'd');
  // Kopf von der Seite mit Hals
  const ohr = (x, c) => gP('M' + x + '-14.400C' + (x + 0.4) + '-18.600 ' + (x + 1.800) + '-22 ' + (x + 3.400) + '-23.200C' + (x + 5.200) + '-20.800 ' + (x + 6.400) + '-17.600 ' + (x + 6.600) + '-14Z', c);
  let h = goFell('kn', C, [[-6, -2], [-3, -9], [4, -11], [6.400, -3], [4, 4, 1], [-2, 5, 1]], {b: 3, z: 1, f: 120, t: (x, y) => (x > 2 ? 4.4 : kaSt(Math.sin(x * 1.2 - y * 0.6), 1.2, 2.8)), g: 1.3, l: 3, w: 0.5});
  h += '<g class="ka-e f">' + ohr(5.400, F[2]) + '</g>' + goFell('ks', C, [[-2.600, -9], [-1, -14], [4, -16.600], [9.600, -15.200], [12.600, -11.400], [15.200, -9], [15, -6.200], [11.600, -4], [6, -2.800, 0.8], [0, -4, 0.8]], {b: 3, z: 1, f: (x, y) => (y < -10 ? 200 : 160), t: (x, y) => (x > 10 && y > -9.6 ? 4.8 : y > -5.6 ? 4.2 : kaSt(Math.sin(x * 1.35 + 0.6), 1.1, 2.9)), g: 1.1, l: 2.5, w: 0.42});
  h += '<g class="ka-e n">' + ohr(0.200, C[2]) + gP('M1.800-15.200C2.200-18 3-20 3.800-20.800C4.800-19.200 5.200-17 5.200-15Z', '#eea694') + '</g>' + gP('M13.800-9.800L15.900-9.400Q15.700-7.900 14.600-7.700Z', '#e2736f') + gL('M14.600-7.600Q13.400-5.600 11-6.200', KAA, 0.6) + '<g class="gs-blink">' + gP('M7.600-10.400C8.400-13 11-13 12-10.800C11-9 8.800-8.800 7.600-10.400Z', '#2a1a10') + gE(9.900, -10.800, 1.600, 1.500, q.k === 'night' ? '#a9d45c' : '#86b53a') + gE(10.200, -10.800, 0.6, 1.300, '#120d08') + gC(10.500, -11.500, 0.45, '#fff') + '</g>' + gL('M11.600-7.400L4.600-5.600M11.600-6.800L5.600-3.400M12-8L5-7.800', '#fff', 0.45, gO(0.9));
  h += q.win ? gL('M-4.600-2.200Q1 3.400 6.200-1.400', '#c8323a', 4) : gL('M-4.800-2.600Q1 2.600 6.200-2', '#2f7fb8', 1.800) + gC(3.600, 1, 1.300, '#f0c04c');
  return s + '<g transform="translate(14 -22)"><g class="ka-kf">' + h + '</g></g>';
}
function kaHeck(q) {
  const C = kaC(q), sp = a => a + '<g transform="scale(-1 1)">' + a + '</g>';
  return sp(gP('M3-37.600C4.600-42 7.400-46 9.800-47.200C11.400-43.600 11.600-38 9.800-33.600Z', C[1])) + goFell('kk2', C, kaSpg([[0, -40], [5, -39.400], [9, -35.600], [9.600, -29], [0, -25]]), {b: 2, z: 1, f: 90, t: x => kaSt(Math.cos(x * 1.45), 1, 2.6), g: 1.2, l: 2.6, w: 0.45}) + sp(goFell('kq', C, [[2, -13], [7.600, -14], [8.800, -7], [7.200, 0], [2.800, 0], [2.200, -6]], {b: 2, z: 1, f: 92, t: (x, y) => kaSt(Math.sin(y * 1.3), 1, 2.7), g: 1.2, l: 2.6, w: 0.45}) + gE(5, -1.300, 2.900, 1.700, C[5])) +
    goFell('kz', C, kaSpg([[0, -31], [5.600, -29], [8.600, -20], [8.200, -10, 1], [0, -7, 1]]), {b: 2, z: 1, f: 90, t: (x, y) => kaSt(Math.sin(y * 1.2 + Math.abs(x) * 0.3), 1, 2.7), g: 1.3, l: 3, w: 0.5}) + '<g class="ka-rt">' + kaRt(C, 4.400) + '</g>';
}
// Falter, nach dem sie springt
const kaFalt = () => '<g class="ka-sm" opacity="0"><g class="ka-fl">' + gP('M0 0C1-5 6-6 6-2.600C6 0 3 1 0 0ZM0 0C3 .4 5 2 4 4C2.600 5.200.4 3 0 0Z', '#fff7d6', ' stroke="#e0b84a" stroke-width=".5"') + '</g>' + gL('M0-1.600V2', '#5a4630', 0.8) + '</g>';
const kaPas = q => '<g transform="translate(216 353) scale(' + KAF + ')">' + gShadow(0, 1, 24, 4.600, 1) + kaSitz(q).replace(/(class="ka-w" d=")M0 0/g, '$1' + kaRute(8, -4, 0.5, i => (i < 4 ? -0.16 : -0.42), 9, 2.600)) + '</g>';
// Fenster rechts: Ist sie im Haus, sitzt sie dort hinter der Scheibe, nachts schläft sie. Der Blumenkasten verdeckt sie unten
function kaFen(q) {
  const kf = q.G.kf !== undefined ? q.G.kf : q.G.vf.filter(f => f.y > 230 && (f.kx || 1) === 1).pop(); if (!q.own('win') || !kf) return '';
  if (q.G.kfB) return kaFenB(q, kf);
  const n = q.k === 'night', d = Object.assign({}, q, {k: 'day', win: false}), o = HSW[q.fe], un = q.fe === 'franz' ? 299 : 286, rund = q.fe === 'rund', dx = kf.x - 530, dy = kf.y - 264 + hfDy(q.G, kf.x), x = v => 'calc(50cqw + ' + gn(v - 400 + dx) + '*var(--u))', y = v => 'calc(100cqh - ' + gn(460 - v - dy) + '*var(--u))';
  // Sprossen, Gitter und Blumenkasten liegen vor ihr
  const spr = !q.lit ? (o && o.dk) || q.G.rah || '#fffdf8' : n ? '#8d7a5a' : '#a89a8a', st = o ? '<g transform="translate(507 0)">' + gL(o.b, o.blei && !q.lit ? '#6b7480' : spr, o.w, o.blei && !q.lit ? gO(0.85) : '') + (o.git ? gL('M-4 277H50' + [...Array(10)].map((_, i) => 'M' + gn(-2.5 + i * 5.66) + ' 277V301.5').join(''), '#39414f', 1.3) : '') + '</g>' : gL('M509 262h42', spr, 2.8);
  const vorn = '<div class="hu-p" style="--hx:' + gn(dx) + ';--hy:' + gn(dy) + '"><svg viewBox="502 236 56 70" style="--l:502;--o:236;--w:56;--h:70" focusable="false">' + (q.lit ? st : gsTint(st, q.k)) + (q.o('boxes') ? '<g transform="translate(' + gn(-dx) + ' ' + gn(-dy) + ')">' + gsTint(GPART.boxes(q), q.k) + '</g>' : '') + '</svg></div>';
  return '<div class="gs-kf" aria-hidden="true" style="clip-path:polygon(' + (rund ? [[531.6, 243.6], [540, 246], [546, 251], [550, 259], [550, 269], [546, 277], [540, 282], [531.6, 284.4]] : [[531.6, 244], [550.6, 244], [550.6, un], [531.6, un]]).map(p => x(p[0]) + ' ' + y(p[1])).join() + ')"><div class="hu-p" style="--hx:' + gn(541 + dx) + ';--hy:' + gn(297 + dy) + '"><svg viewBox="-20 -50 40 60" style="--l:-20;--o:-50;--w:40;--h:60" focusable="false"><g class="ka-fe"><g transform="translate(0 ' + (n ? -11 : 0) + ') scale(.76)">' + (n ? kaSchlaf(d) : kaSitz(d)) + '</g></g></svg></div>' + vorn + '</div>' + (n ? kaZzz(552 + dx, 262 + dy) : '');
}
// Die schlafende Katze am Fenster und ihre drei z
const kaSchlaf = d => goFell('kl1', kaC(d), kaSpg([[0, -26], [8, -24], [12, -17], [13, 3], [0, 3]]), {b: 2, z: 1, f: 90, t: (x, y) => kaSt(Math.sin(x * 1.1), 1, 2.7), g: 1.3, l: 3, w: 0.5}) + '<g transform="translate(0 -21)"><g class="ka-kf">' + kaKopf(d, true) + '</g></g>';
const kaZzz = (x, y) => '<div class="gs-kz" aria-hidden="true"><div class="hu-p" style="--hx:' + gn(x) + ';--hy:' + gn(y) + '"><svg viewBox="0 -34 40 40" style="--l:0;--o:-34;--w:40;--h:40" focusable="false"><g fill="#e8ecff" font-family="Figtree,system-ui,sans-serif" font-weight="800">' + [[2, 0, 11], [10, -10, 8.600], [17, -18, 6.600]].map(z => '<text class="hu-z" x="' + z[0] + '" y="' + z[1] + '" font-size="' + z[2] + '">z</text>').join('') + '</g></svg></div></div>';
// Dasselbe beim Haus mit Blickpunkt: q.G.kfB(Tiefe) legt die flache Fensterzeichnung ins Bild. Die Katze sitzt in der rechten Hälfte, so groß wie der Platz dort,
// begrenzt vom Loch in der Wand, und davor liegen dieselben Sprossen wie im Haus
const KAFR = {bogen: [44, 254, 11.8, 286], glas: [44, 254, 11.8, 286], spitz: [43.6, 260.5, 23.5, 286], franz: [44, 240, 0, 299.5], pano: [56, 241, 0, 288], papier: [53, 243, 0, 287]};
function kaFenB(q, kf) {
  const n = q.k === 'night', d = Object.assign({}, q, {k: 'day', win: false}), fe = q.fe, o = HSW[fe], V = q.G.kfB(-0.05), T = q.G.kfB(0.05), R = KAFR[fe] || [44, 242, 0, 286], li = fe === 'pano' ? 11.4 : fe === 'franz' ? 25.4 : 24.4, un = R[3], w = R[0] - li;
  const um = fe === 'rund' ? [-88, -60, -40, -20, 0, 20, 40, 60, 88].map(a => [23 + 20.6 * Math.cos(a * Math.PI / 180), 264 + 20.6 * Math.sin(a * Math.PI / 180)]) : R[2] ? [0, 1, 2, 3, 4, 5].map(i => { const t = i / 5, x = li + w * t; return [x, fe === 'spitz' ? 237 + 23.5 * Math.pow((x - 23) / 20.6, 1.6) : 254 - 11.8 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 23) / 21, 2)))]; }).concat([[R[0], un]]) : [[li, R[1]], [R[0], R[1]], [R[0], un]];
  const lo = T(li, um[0][1]), lu = T(li, un), P = um.map((p, i) => { const a = V(...p); return i || fe === 'rund' ? a : [Math.max(lo[0], a[0]), a[1]]; }).concat(fe === 'rund' ? [] : [[lu[0], V(li, un)[1]]]), css = p => 'calc(50cqw + ' + gn(p[0] - 400) + '*var(--u)) calc(100cqh - ' + gn(460 - p[1]) + '*var(--u))';
  // Größe nach der freien Breite, die Füße unter der Fensterbank
  const br = T(R[0], 264)[0] - T(li, 264)[0], ho = kf.ky || 1, g = 0.76 * Math.min(ho, br / 18), cx = T(fe === 'rund' ? 33.2 : fe === 'pano' ? 34 : li + w / 2, un), cy = cx[1] + (fe === 'rund' ? 6 : q.o('boxes') ? 4 : 11) * g / 0.76, X = P.map(p => p[0]), Y = P.map(p => p[1]), b = [Math.min(...X) - 4, Math.min(...Y) - 4, Math.max(...X) + 4, Math.max(...Y) + 4];
  const spr = !q.lit ? (o && o.dk) || '#fffdf8' : n ? '#8d7a5a' : '#a89a8a', blei = o && o.blei && !q.lit, st = pvBild(o ? gL(o.b, blei ? '#6b7480' : spr, o.w, blei ? gO(0.85) : '') + (o.m ? gL(o.m, spr, o.mw || 2) : '') : gL('M23 242v44M2 262h42', spr, 2.6), T) + (o && o.git ? pvBild(gL('M-4 277H50' + [...Array(10)].map((_, i) => 'M' + gn(-2.5 + i * 5.66) + ' 277V301.5').join(''), '#39414f', 1.3), q.G.kfB(-0.07)) : '');
  return '<div class="gs-kf" aria-hidden="true" style="clip-path:polygon(' + P.map(css).join() + ')"><div class="hu-p" style="--hx:' + gn(cx[0]) + ';--hy:' + gn(cy) + '"><svg viewBox="-20 -50 40 60" style="--l:-20;--o:-50;--w:40;--h:60" focusable="false"><g class="ka-fe"><g transform="translate(0 ' + (n ? gn(-14.5 * g) : 0) + ') scale(' + gn4(g) + ')">' + (n ? kaSchlaf(d) : kaSitz(d)) + '</g></g></svg></div>' +
    '<div class="hu-p" style="--hx:0;--hy:0"><svg viewBox="' + [b[0], b[1], b[2] - b[0], b[3] - b[1]].map(gn).join(' ') + '" style="--l:' + gn(b[0]) + ';--o:' + gn(b[1]) + ';--w:' + gn(b[2] - b[0]) + ';--h:' + gn(b[3] - b[1]) + '" focusable="false">' + (q.lit ? st : gsTint(st, q.k)) + (q.o('boxes') ? gsTint(GPART.boxes(q), q.k) : '') + '</svg></div></div>' + (n ? kaZzz(cx[0] + 9, Y[0] + 14) : '');
}
function kaLay(q) {
  if (!kaTop(q)) return '';
  const T = v => gsTint(v, q.k);
  return '<div class="gs-ka" aria-hidden="true"><div class="hu-p" style="--hx:0;--hy:0"><svg viewBox="-60 -70 120 84" style="--l:-60;--o:-70;--w:120;--h:84" focusable="false"><g class="ka-h">' + T(gShadow(0, -0.4, 22, 4, 1)) + '</g><g class="ka-q"><g class="ka-s">' + gsPart('cat', q, T(kaSitz(q))) + '</g><g class="ka-r"><g class="ka-j">' + T(kaSide(q)) + '</g></g><g class="ka-b">' + T(kaHeck(q)) + '</g></g>' + T(kaFalt()) + '</svg></div></div>' + (klDa(q) ? kaFen(q) : '');
}
const kaW = () => (view === 'haus' && !document.hidden ? document.querySelector('#gsstage .gsw:not(.gsold)') : null), kaEl = () => { const w = kaW(); return w && w.querySelector('.gs-ka'); };
const kaBellt = () => !!huQ && ((!!spS && !spS.p.haus && !spS.p.wurf) || huMode(huQ) === 'wau');
// Neuer Zustand: m sitz, lauf, rein, raus, drin, eck. w Weg, s Ort darauf (0 ihr Platz), a was sie im Sitzen tut, t seit wann, q Gelenke (weich nachgeführt)
const kaNeu = now => { const z = huQ && klDa(huQ) && huQ.k !== 'day'; const d = z && huQ.k === 'night'; return {m: d ? 'drin' : 'sitz', w: 'k', s: d ? 1 : 0, a: 'schau', t: now - 9, e: now + 4, n: now + (z ? 5 : 0), z: d ? 'haus' : 'platz', zz: z ? 'haus' : 'platz', f: 1, fx: 1, kl: [], tr: now + 45 + Math.random() * 40, tz: 0, weg: 0, g: 0, tk: now, l: 0, bl: 0, bn: 0, on: 0, mv: 0, rt: 0, rn: now + 2, i: 0, v: 0}; };
function kaZiel(now) {
  const S0 = kaS, kl = huQ && klDa(huQ); if (kaBellt()) return kl && (S0.m === 'rein' || S0.m === 'raus' || S0.m === 'drin' || (S0.w === 'k' && S0.s > 0.55)) ? 'haus' : 'ecke';
  return kl && (huQ.k !== 'day' || now < S0.tz) ? 'haus' : 'platz';
}
// Fängt ein Hund an oder hört er auf zu bellen, wartet sie einen Moment. Wird nach jedem Zeichnen gerufen
function kaPlan() {
  clearTimeout(kaT); cancelAnimationFrame(kaR); if (!kaEl()) return;
  const now = performance.now() / 1000; if (!kaS || (kaS.w === 'k' && !(huQ && klDa(huQ)) && kaS.m !== 'sitz')) kaS = kaNeu(now); kaS.tk = now; kaTakt();
}
const KAT = ['schau', 'putz', 'schau', 'streck', 'schau', 'spring', 'schau', 'putz'], KAZ = {schau: 5, putz: 6.5, streck: 2.8, spring: 3.4};
function kaTakt() {
  const e = kaEl(); if (!e || !kaS) return; const Z = kaS, now = performance.now() / 1000, dt = Math.max(0, Math.min(0.1, now - Z.tk)); Z.tk = now;
  const neu = m => { Z.m = m; Z.t = now; }, z = kaZiel(now); if (z !== Z.zz) { Z.zz = z; if (z !== Z.z) Z.n = Math.max(now + (z === 'ecke' ? 0.55 : z === 'haus' && kaBellt() ? 0 : 1.2), Z.t > now - 1 && Z.m === 'sitz' ? Z.n : 0); } if (now >= Z.n) Z.z = z;
  const b = kaBellt(), ab = huQ && huQ.k !== 'day', V = b ? 165 : ab ? 74 : Z.tz ? 52 : 60;
  if (Z.m === 'sitz') {
    Z.s = 0; if (Z.z === 'platz' && !b && !ab && now > Z.tr && huQ && klDa(huQ) && !spEng() && Z.a === 'schau') { Z.tz = now + 24 + Math.random() * 12; Z.tr = Z.tz + 60 + Math.random() * 50; }
    if (Z.z !== 'platz' && !(Z.z === 'haus' && spEng())) { Z.w = Z.z === 'haus' ? 'k' : 'h'; neu('lauf'); }
    else if (now >= Z.e || (b && Z.a !== 'schau')) { Z.a = b ? 'schau' : KAT[++Z.i % KAT.length]; if (Z.a === 'spring' && huQ && huQ.win) Z.a = 'putz'; Z.t = now; Z.e = now + KAZ[Z.a] * (0.85 + 0.3 * Math.random()); }
  } else if (Z.m === 'lauf') {
    const ziel = Z.z === 'platz' ? 0 : (Z.z === 'haus') === (Z.w === 'k') ? 1 : 0, d = ziel - Z.s, w = V * Math.min(1, 0.35 + (now - Z.t) * 2.5) / KAN[Z.w] * dt; Z.vv = V; if (d) Z.f = kaOrt(Z.s, Z.w)[3] * Math.sign(d);
    const g = Math.min(Math.abs(d), w); Z.weg += g * KAN[Z.w]; Z.s = Math.abs(d) <= w ? ziel : Z.s + Math.sign(d) * w;
    if (Z.s === ziel) { if (ziel) { if (Z.w === 'k') { neu('rein'); Z.kl = [now + 0.42]; } else { neu('eck'); Z.g = 0; Z.n2 = now + 4 + Math.random() * 4; } } else if (Z.z === 'platz') { neu('sitz'); Z.a = 'schau'; Z.e = now + 3; Z.f = 1; } else { Z.w = Z.z === 'haus' ? 'k' : 'h'; } }
  } else if (Z.m === 'rein') { if (now - Z.t > 1.15) neu('drin'); }
  else if (Z.m === 'drin') { Z.s = 1; if (Z.z === 'platz' && !b && !spEng() && now - Z.t > 1) { neu('raus'); Z.kl = [now + 0.02]; } }
  else if (Z.m === 'raus') { if (now - Z.t > 1.15) { neu('lauf'); Z.s = 1; } }
  else if (Z.m === 'eck') { // 0 dahinter, 1 geht zur Ecke, 2 schaut
    if (Z.z !== 'ecke') neu('lauf'); else { const geh = (y, v) => { const d = y - Z.s, w = v / KAN.h * dt, g = Math.min(Math.abs(d), w); Z.weg += g * KAN.h; Z.vv = v; Z.f = -1; Z.s = Math.abs(d) <= w ? y : Z.s + Math.sign(d) * w; return Z.s === y; }; if (Z.g === 0 && now > Z.n2) Z.g = 1; if (Z.g === 1 && geh(KAG, 40)) { Z.g = 2; Z.n2 = now + 1.8; } if (Z.g === 2 && now > Z.n2) Z.g = 3; if (Z.g === 3 && geh(1, 60)) { Z.g = 0; Z.n2 = now + 6 + Math.random() * 6; } }
  }
  kaBild(kaW(), now, dt);
  // Ruhig sitzend bewegt sie sich nur in kurzen Stößen (Z.mv, 25 Bilder in der Sekunde), dazwischen, hinter dem Haus und im Haus genügt es, ab und zu nachzusehen
  const ruhe = Z.m === 'drin' && now - Z.t > 3 && !(huQ && huQ.own('win')), eck = Z.m === 'eck' && Z.g === 0, sitz = (Z.m === 'sitz' && Z.a === 'schau') || Z.m === 'drin';
  const nacht = Z.m === 'drin' && huQ && huQ.k === 'night' && now - Z.t > 3;
  if (ruhe || eck) kaT = setTimeout(kaTakt, 300); else if (nacht || (sitz && !b && now > Z.mv && now - Z.t > (Z.m === 'drin' ? 3 : 1))) kaT = setTimeout(kaTakt, 160); else if (sitz) kaT = setTimeout(() => { kaR = requestAnimationFrame(kaTakt); }, 24); else kaR = requestAnimationFrame(kaTakt);
}
// Zielhaltung im Sitzen: k Kopf [Drehung, x, y], b Blick, o Ohren, p Putzen (0 bis 1) mit Pfote px, py, z Zunge, zu Augen zu, r Rute
function kaPoseS(Z, now) {
  const mv = d => { Z.mv = Math.max(Z.mv, now + d); };
  if (now > Z.rn) { Z.rt = now; Z.rn = now + 3.5 + Math.random() * 4; mv(2.1); }
  const z = now - Z.t, S = Math.sin, sw = Z.rt && now - Z.rt < 2 ? S((now - Z.rt) * Math.PI / 2) : 0, P = {k: [Z.bl * 1.6, Z.bl * 0.35, 0], b: Z.bl, ol: 0, or: 0, p: 0, px: -4, py: -8, z: 0, zu: 0, r: 0.24 * sw};
  if (now > Z.bn) { Z.bl = [-2.4, 0, 2.4, 1.2, 0, -1.2][Math.floor(Math.random() * 6)]; Z.bn = now + 1.6 + Math.random() * 2.4; mv(0.7); } if (now > Z.on) { Z.on = now + 1.6 + Math.random() * 3; Z.oo = Math.random() < 0.5 ? 'ol' : 'or'; Z.ot = now; mv(0.8); } if (Z.ot && now - Z.ot < 0.36) P[Z.oo] = 15 * S((now - Z.ot) * Math.PI / 0.18);
  if (kaBellt() && Z.m === 'sitz') { P.b = 2.4; P.k = [2, 0.8, -1.4]; P.ol = P.or = 12; P.r = 0.5; return P; }
  if (Z.m === 'sitz' && Z.a === 'schau' && wuFlug(now)) { P.b = 2.4; P.k = [3, 0.9, -0.8]; P.ol = P.or = 6; mv(0.4); }
  if (Z.m === 'sitz' && Z.a === 'putz') { const u = z % 3.2, c = Math.min(1, z * 4, Math.max(0, (Z.e - now) * 4)); P.p = c; P.zu = c; P.b = -0.8; if (u < 1.7) { const l = S(u * 13); P.px = -2.4; P.py = -31 + 1.6 * l; P.k = [-7, -0.6, 2.4 + 0.9 * l]; P.z = l < 0.3 ? 1 : 0; } else { const v = S((u - 1.7) / 1.5 * Math.PI * 4 - 1.5) * 0.5 + 0.5; P.px = -7.6 + 2.8 * v; P.py = -45.500 + 13 * v; P.k = [-13, -1, 2.600 + v]; P.ol = 26 * (1 - v); } }
  return P;
}
// Zielhaltung von der Seite: j Körper [x, y, Drehung, Drehpunkt x, y, Breite, Höhe], k Kopf [Drehung, x, y], l Beine a b (hinten) c d (vorn) als [oben, unten], r Rute [Anfang, Krümmung, Welle]
function kaPoseR(Z, now) {
  const S = Math.sin, W = 2 * Math.PI, P = {j: [0, 0, 0, 0, -17, 1, 1], k: [0, 0, 0], l: [[0, 0], [0, 0], [0, 0], [0, 0]], r: [-1.9, 0.12, 0.05], o: 0, sm: 0}, z = now - Z.t;
  if (Z.m === 'lauf' || Z.m === 'eck') {
    const v = Z.vv || 50, n = Math.max(0, Math.min(1, (v - 80) / 60)), a = W * Z.weg / (30 + v * 0.06), g = W * Z.weg / 78;
    if (Z.m === 'eck' && Z.g === 2) { P.k = [-4, 2.5, 1.5 + S(now * 3) * 0.4]; P.r = [-2.2, -0.1, 0.1]; P.l = [[8, -4], [-6, 4], [-8, 4], [6, 0]]; return P; }
    const T = [0, 0.5, 0.75, 0.25].map((h, i) => { const f = ((a / W + h) % 1 + 1) % 1, st = f < 0.6, y = st ? f / 0.6 : (f - 0.6) / 0.4, hi = i < 2; return st ? [-22 + 44 * y, hi ? -8 + 14 * y : 2 - 6 * y] : [22 - 44 * y, (hi ? 44 : 58) * S(Math.PI * y) + (hi ? 6 - 14 * y : -4 + 6 * y)]; });
    const G = [[52 * Math.cos(g), 26 - 26 * Math.cos(g)], [52 * Math.cos(g - 0.5), 26 - 26 * Math.cos(g - 0.5)], [-54 * Math.cos(g - 0.4), 34 + 30 * Math.cos(g + 2.6)], [-54 * Math.cos(g + 0.1), 34 + 30 * Math.cos(g + 3.1)]];
    P.l = T.map((q, i) => spMisch(q, G[i], n)); P.j = [0, -0.7 * Math.abs(S(a)) * (1 - n) - 5 * Math.cos(g) * Math.cos(g) * n, 1.2 * S(a * 2) * (1 - n) + 8 * S(g) * n, 0, -17, 1 + 0.1 * Math.cos(g) * n, 1 - 0.06 * Math.cos(g) * n];
    P.k = [(2 * S(a * 2 + 1)) * (1 - n) - 7 * S(g) * n, 1.2 * S(a * 2) * (1 - n), n * 3]; P.o = -14 * n; P.r = spMisch([-1.95 + 0.08 * S(a), 0.1, 0.06], [-2.75 + 0.25 * S(g - 1), 0.02, 0.1], n); P.wa = now * 4; return P;
  }
  if (Z.a === 'streck') { // vorn tief und lang machen, dann den Buckel
    const u = Math.min(1, z / 0.5) * Math.min(1, Math.max(0, 1.55 - z) / 0.3), c = Math.min(1, Math.max(0, z - 1.5) / 0.3) * Math.min(1, Math.max(0, 2.5 - z) / 0.3); P.j = [-2 * u, -2.5 * c, 21 * u, -11, -17, 1 + 0.07 * u - 0.1 * c, 1 + 0.17 * c]; P.k = [-26 * u + 16 * c, u, 3 * u + 5 * c]; P.l = [[-21 * u + 7 * c, 2 * u], [-21 * u + 11 * c, 2 * u], [-84 * u - 7 * c, 8 * u], [-91 * u - 11 * c, 8 * u]]; P.r = [-1.7 - 0.25 * c, 0.14, 0.03 + 0.05 * u]; P.o = -9 * u; return P;
  }
  // Falter: ducken und mit dem Hinterteil wackeln, Sprung mit den Pfoten nach oben, landen und hinterherschauen
  const d = Math.min(1, z / 0.35), wk = S(now * 26), sp = Math.max(0, Math.min(1, (z - 1.4) / 0.62)), h = S(Math.PI * sp), nach = Math.max(0, z - 2.02); P.sm = Math.min(1, z * 3) * Math.min(1, Math.max(0, 3.3 - z) * 2);
  if (z < 1.4) { P.j = [wk * 0.7 * d, 4.200 * d, 3 * d + wk * 1.6 * d, 0, -17, 1.05, 1 - 0.06 * d]; P.k = [-13 * d, 1.5, 2 * d]; P.l = [[-38 * d, 58 * d], [-34 * d, 54 * d], [-33 * d, 48 * d], [-38 * d, 52 * d]]; P.r = [-3 + 0.2 * S(now * 9), 0.02, 0.16]; P.o = 6; }
  else if (sp < 1) { P.j = [10 * S(Math.PI * sp / 2) , -23 * h, -34 * h, -8, -14, 1 + 0.08 * h, 1]; P.k = [8 * h, 1, 0]; P.l = [[36 * h, 8 * h], [28 * h, 12 * h], [-96 * h, -18 * h + 20 * S(now * 24) * h], [-82 * h, 24 * h - 20 * S(now * 24) * h]]; P.r = [-3 + 0.7 * h, 0.05, 0.12]; }
  else { P.j = [10 * Math.max(0, 1 - nach / 0.8), 2.4 * Math.exp(-6 * nach) , 0, 0, -17, 1, 1]; P.k = [-19 * Math.min(1, nach * 4), 0, 0]; P.r = [-1.9, 0.12, 0.14]; }
  return P;
}
const kaWeich = (a, b, u) => (Array.isArray(b) ? b.map((v, i) => kaWeich(a ? a[i] : undefined, v, u)) : typeof a === 'number' && isFinite(a) ? a + (b - a) * u : b);
function kaKopfAn(e, P, now) {
  const E = e.kaE || (e.kaE = {kf: e.querySelector('.ka-kf'), g: e.querySelector('.ka-g'), u: e.querySelector('.ka-u'), l: e.querySelector('.ka-e.l'), r: e.querySelector('.ka-e.r'), z: e.querySelector('.ka-z'), zu: e.querySelector('.ka-zu')}), n = v => Math.round(v * 100) / 100;
  spTr(E.kf, 'translate(' + n(P.k[1]) + ' ' + n(P.k[2]) + ') rotate(' + n(P.k[0]) + ')'); spTr(E.g, 'translate(' + n(P.b * 0.62) + ' 0)'); spTr(E.u, 'translate(' + n(P.b * 0.22) + ' 0)'); spTr(E.l, 'rotate(' + n(P.ol) + ' 6 -5)'); spTr(E.r, 'rotate(' + n(P.or) + ' 6 -5)'); [[E.z, P.z > 0.5], [E.zu, P.zu > 0.6]].forEach(([g, v]) => { if (g && g.kaO !== v) { g.kaO = v; g.setAttribute('opacity', v ? 1 : 0); } });
}
const kaSchwanz = (e, d) => { (e.kaW || (e.kaW = e.querySelectorAll('.ka-w'))).forEach(p => { if (p.kaD !== d) { p.kaD = d; p.setAttribute('d', d); } }); };
function kaBild(w, now, dt) {
  const e = w && w.querySelector('.gs-ka'), Z = kaS; if (!e) return; klBild(w, now);
  const E = e.kaE0 || (e.kaE0 = ['ka-h', 'ka-q', 'ka-s', 'ka-r', 'ka-b', 'ka-j', 'ka-sm', 'ka-fl'].reduce((a, c) => (a[c] = e.querySelector('.' + c), a), {p: e.querySelector('.hu-p')})), n = v => Math.round(v * 100) / 100;
  // Welche Ansicht: s von vorn, r von der Seite, b von hinten. Beim Wechsel dreht sie sich kurz weg
  const z = now - Z.t, sicht = Z.m === 'sitz' ? (Z.a === 'streck' || Z.a === 'spring' ? 'r' : 's') : Z.m === 'rein' ? (z < 0.13 ? 'r' : 'b') : Z.m === 'raus' ? (z > 1.02 ? 'r' : 's') : 'r'; if (sicht !== Z.si) { Z.si = sicht; Z.st = now; if (sicht === 'r') { Z.R = null; Z.fx = Z.f; } }
  const br = 0.45 + 0.55 * Math.min(1, (now - (Z.st || 0)) / 0.14), O = kaOrt(Z.s, Z.w); let x = O[0], y = O[1], g = O[2] * KAF, op = 1, cl = '', zeig = true;
  if (Z.m === 'drin') zeig = false; if (Z.m === 'eck' && Z.s >= 1) zeig = false;
  if (Z.m === 'rein' || Z.m === 'raus') { const G = klGang(Z.m === 'rein' ? Math.max(0, Math.min(1, (z - 0.45) / 0.6)) : Math.max(0, 1 - z / 0.6)); x = KL.x; y = G.y; g *= G.g; op = G.o; if (G.c) cl = klClip(); }
  Z.fx += Math.max(-dt * 12, Math.min(dt * 12, Z.f - Z.fx)); const fx = Math.abs(Z.fx) < 0.3 ? 0.3 * (Math.sign(Z.fx) || 1) : Z.fx;
  const c = 'gs-ka ' + (zeig ? 'ka-' + sicht + 'a' : 'ka-weg') + (Z.w === 'h' && Z.s >= KAH && zeig ? ' ka-hi' : ''); if (e.className !== c) e.className = c; if (e.kaC !== cl) { e.kaC = cl; e.style.clipPath = cl; }
  if (zeig) {
    const tr = 'translate(calc(' + gn(x) + '*var(--u)),calc(' + gn(y) + '*var(--u)))'; if (E.tr !== tr) { E.tr = tr; E.p.style.transform = tr; } if (E.op !== op) { E.op = op; E.p.style.opacity = n(op); }
    spTr(E['ka-q'], 'scale(' + n((sicht === 'r' ? fx : 1) * br * g) + ' ' + n(g) + ')');
    const weich = k => 1 - Math.exp(-dt * k);
    if (sicht === 'r') {
      const P = kaPoseR(Z, now), A = Z.R = Z.R ? {j: kaWeich(Z.R.j, P.j, weich(Z.a === 'spring' && Z.m === 'sitz' ? 26 : 34)), k: kaWeich(Z.R.k, P.k, weich(18)), l: kaWeich(Z.R.l, P.l, weich(34)), r: kaWeich(Z.R.r, P.r, weich(10)), o: kaWeich(Z.R.o, P.o, weich(12))} : P, j = A.j, L = E.L || (E.L = 'abcd'.split('').map(k => { const o = e.querySelector('.ka-r .ka-o.' + k); return [o, o.querySelector('.ka-n')]; })), K = E.K || (E.K = [e.querySelector('.ka-r .ka-kf'), ...e.querySelectorAll('.ka-r .ka-e')]);
      spTr(E['ka-j'], 'translate(' + n(j[0]) + ' ' + n(j[1]) + ') rotate(' + n(j[2]) + ' ' + n(j[3]) + ' ' + n(j[4]) + ') scale(' + n(j[5]) + ' ' + n(j[6]) + ')'); spTr(K[0], 'translate(' + n(A.k[1]) + ' ' + n(A.k[2]) + ') rotate(' + n(A.k[0]) + ')'); spTr(K[1], 'rotate(' + n(A.o) + ' 8 -14)'); spTr(K[2], 'rotate(' + n(A.o) + ' 3 -14)');
      L.forEach((l, i) => { spTr(l[0], 'rotate(' + n(A.l[i][0]) + ')'); spTr(l[1], 'rotate(' + n(A.l[i][1]) + ')'); }); kaSchwanz(E['ka-r'], kaRute(-13.5, -22.5, A.r[0], i => A.r[1] + A.r[2] * Math.sin(now * 4.2 - i * 0.75), 10, 2.4));
      spTr(E['ka-h'], 'scale(' + n(g * (1 + Math.min(0, j[1]) / 60)) + ')'); E.sm = Z.m === 'sitz' && Z.a === 'spring' ? n(P.sm) : 0; E['ka-sm'].setAttribute('opacity', E.sm); if (P.sm) { const u = Math.max(0, z - 1.7); spTr(E['ka-sm'], 'translate(' + n(27 + 5 * Math.sin(now * 2.3) + u * 10) + ' ' + n(-45 + 4 * Math.sin(now * 3.7) - u * 13) + ') rotate(14)'); spTr(E['ka-fl'], 'scale(' + n(0.25 + 0.75 * Math.abs(Math.sin(now * 13))) + ' 1)'); }
    } else {
      if (E.sm !== 0) { E.sm = 0; E['ka-sm'].setAttribute('opacity', 0); } spTr(E['ka-h'], 'scale(' + n(g) + ')');
      if (sicht === 's') { const P = kaPoseS(Z, now); Z.P = kaMix(Z.P, P, weich(13)); kaSitzAn(E['ka-s'], Z.P, now); }
      else kaSchwanz(E['ka-b'], kaRute(0, -11, -Math.PI / 2 + 0.25 * Math.sin(now * 5), i => 0.1 + 0.09 * Math.sin(now * 5 - i * 0.6), 9, 2.5));
    }
  }
  const f = w.querySelector('.gs-kf'); if (f) { const u = Z.m === 'drin' ? Math.max(0, Math.min(1, (z - 1.1) / 0.7)) : 0, v = Z.m === 'drin' && z > 1.1 ? 1 - Math.pow(1 - u, 3) : 0, fe = f.kaF || (f.kaF = f.querySelector('.ka-fe')), c2 = v ? 'gs-kf an' : 'gs-kf', kz = w.querySelector('.gs-kz'); if (f.className !== c2) f.className = c2; if (kz && kz.kaO !== (v === 1)) { kz.kaO = v === 1; kz.style.opacity = v === 1 ? 1 : 0; } if (v) { spTr(fe, 'translate(0 ' + n(30 * (1 - v)) + ')'); if (huQ.k === 'night') spTr(fe.kaK || (fe.kaK = fe.querySelector('.ka-kf')), 'translate(0 ' + n(0.5 * Math.sin(now * 1.7)) + ') rotate(5)'); else { Z.P = kaMix(Z.P, kaPoseS(Z, now), 1 - Math.exp(-dt * 13)); kaSitzAn(fe, Z.P, now); } } }
}
const kaMix = (a, b, u) => { const r = {}; for (const k in b) r[k] = k === 'z' || k === 'zu' ? b[k] : kaWeich(a && a[k], b[k], u); return r; };
function kaSitzAn(e, P, now) {
  kaKopfAn(e, P, now); const B = e.kaB || (e.kaB = [e.querySelector('.ka-pf'), e.querySelector('.ka-b1'), e.querySelectorAll('.ka-p1'), e.querySelector('.ka-p2')]), an = P.p > 0.12; if (e.kaAn !== an) { e.kaAn = an; B[0].setAttribute('opacity', an ? 1 : 0); B[1].setAttribute('opacity', an ? 0 : 1); }
  if (an) { const x = -4 + (P.px + 4) * P.p, y = -4 + (P.py + 4) * P.p, d = 'M-4.600-15.500Q' + gn(Math.min(-9, x - 5)) + ' ' + gn((y - 15) / 2 - 1) + ' ' + gn(x) + ' ' + gn(y); B[2].forEach(p => p.setAttribute('d', d)); spTr(B[3], 'translate(' + gn(x) + ' ' + gn(y) + ')'); }
  // Die Rute liegt neben ihr, die Spitze schlägt
  kaSchwanz(e, kaRute(8, -4, 0.5, i => (i < 4 ? -0.16 : -0.42) + (i > 3 ? P.r * Math.sin(now * 2.6 - i * 0.5) : 0), 9, 2.6));
}

