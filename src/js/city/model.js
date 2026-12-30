// Stadt (v38): Ortsschild vor dem Grundstück und eine Stadt von schräg oben, die man Feld für Feld baut.
// Alles liegt nur auf dem Gerät (S.st), Nachbarn sehen es nicht.
// Die Karte hat STN mal STN Felder, am Anfang 12 mal 12. Mit gekaufter Fläche wächst sie rundherum bis 34 mal 34, das ist achtmal so viel. Ein Feld misst 100 Einheiten: X läuft nach rechts unten, Y nach links unten, Z nach oben.
const STN0 = 12, STNX = 34; let STN = STN0, STO = [410, 92], STV = [820, 530]; const SA = 0.32, SB = 0.176, SC = 0.38;
// PR: Schritte nach rechts und unten je X und Y, dazu der Radius runder Teile. Die Stadt sieht man von schräg oben.
// Hinter dem Grundstück stehen dieselben Bauwerke von vorn (stVorn): r 1 sind gespiegelte, dort liegt die Seite vorn
const PRS = [SA, SA, SB, SB, SA * 1.4142, SB * 1.4142]; let PR = PRS;
const stVorn = (r, f) => { PR = r ? [0.09, 0.4, 0.05, 0, 0.4, 0.05] : [0.4, 0.09, 0, 0.05, 0.4, 0.05]; try { return f(); } finally { PR = PRS; } };
const stX = (X, Y) => X * PR[0] - Y * PR[1], stY = (X, Y, Z) => X * PR[2] + Y * PR[3] - (Z || 0) * SC, sP = (X, Y, Z) => gn(stX(X, Y)) + ' ' + gn(stY(X, Y, Z));
const stPo = (...p) => 'M' + p.map(q => sP(q[0], q[1], q[2])).join('L') + 'Z';
const stFl = (x, y) => { const d = (x - STO[0]) / SA, s = (y - STO[1]) / SB; return [(s + d) / 2, (s - d) / 2]; }; // Punkt im Bild zu einem Punkt auf der Karte
const stRe = (x0, x1, y0, y1, z) => stPo([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
const stVB = () => 'viewBox="0 0 ' + gn(STV[0]) + ' ' + gn(STV[1]) + '" preserveAspectRatio="xMidYMid meet" focusable="false"';
const STLIT = 'rgb(255,217,128)', STSN = '#f5f9fc';
// Farben zur Auswahl. Eine andere Farbe kostet nichts
const STC = {
  h: [['Creme', '#f2e6cc'], ['Salbei', '#b5cdaa'], ['Hellblau', '#a9c8e0'], ['Rosé', '#ebbdb0'], ['Gelb', '#f2cf77'], ['Backstein', '#bd6a50']],
  m: [['Blau', '#5b8fbf'], ['Grün', '#5fa278'], ['Orange', '#e08b48'], ['Rot', '#c65a50'], ['Grau', '#8b95a5']]
};
// Rathaus und Ausflüge verwenden dieselbe Figur. Der Bezugspunkt liegt
// zwischen den Füßen, damit sich beim Losgehen die Größe nicht ändert.
function stCitizen(X,Y,c,h,seed,moving=false) {
  const shadow=gE(X,Y,1.9,.8,'#1d2a20',gO(.22));
  const legs=gR(X-1.1,Y-2.6,2.2,2.6,'#3c4658',' rx=".5"');
  const body=gR(X-1.4,Y-5.6,2.8,3.4,c,' rx="1"')+gC(X,Y-6.8,1.35,h||'#eab98f')+
    (h&&!/^#[678e]/.test(h)?'':gP('M'+gn(X-1.45)+' '+gn(Y-6.5)+'a1.45 1.45 0 0 1 2.9 0q-1.4-1.1-2.900 0Z',LBHA[lbHaar(c,seed)]));
  if(!moving)return shadow+legs+body;
  const stride=gL('M-.35 -2.35L-.55 -.5','#3c4658',1.1)+gL('M.35 -2.35L.55 -.5','#3c4658',1.1);
  return shadow+'<g>'+legs+'<g display="none">'+stride+'</g></g><g>'+body+'</g>';
}
// Zeichenkasten für ein Bauwerk. r 1: gespiegelt, dann liegt die Vorderseite rechts. Das Licht kommt immer von links
function stKit(q, r) {
  const W = q.win, a = r & 1 ? 0.83 : 1, b = r & 1 ? 1 : 0.83, sd = (c, f) => (/^rgb/.test(c) ? c : shade(c, f)), cl = (c, f) => (f === 1 ? c : sd(c, f)), rn = gRnd(97), K = {q, W, r: r & 1, lit: q.lit};
  const pg = (c, ex, ...p) => gP(stPo(...p), c, ex);
  K.pg = (c, ...p) => pg(c, '', ...p);
  K.gr = (x0, x1, y0, y1, c, z, ex) => gP(stRe(x0, x1, y0, y1, z), c, ex);
  K.L = (x0, x1, y, z0, z1, c, ex) => pg(cl(c, a), ex, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]); // Fläche auf der Vorderseite
  K.R = (x, y0, y1, z0, z1, c, ex) => pg(cl(c, b), ex, [x, y1, z0], [x, y0, z0], [x, y0, z1], [x, y1, z1]); // Fläche auf der Seite
  K.box = (x0, x1, y0, y1, z0, z1, c, t) => K.L(x0, x1, y1, z0, z1, c) + K.R(x1, y0, y1, z0, z1, c) + K.gr(x0, x1, y0, y1, t || (W && z1 > 12 ? STSN : mix(c, '#ffffff', 0.3)), z1);
  K.sh = (x0, x1, y0, y1) => gP(stRe(x0 - 5, x1 + 7, y0 - 5, y1 + 7), '#1d2a20', gO(0.17));
  const wc = () => (K.lit ? (rn() < 0.68 ? STLIT : '#51637c') : '#7fa9c6');
  // Fenster in nx Spalten und nz Reihen, Anteil fx, fz der Fläche
  K.wL = (x0, x1, y, z0, z1, nx, nz, fx, fz, fr) => { let s = ''; const w = (x1 - x0) / nx, h = (z1 - z0) / nz, u = w * (1 - (fx || 0.56)) / 2, v = h * (1 - (fz || 0.58)) / 2; for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const c = wc(), A = [x0 + i * w + u, x0 + (i + 1) * w - u, y, z0 + k * h + v, z0 + (k + 1) * h - v]; if (fr !== 0) s += K.L(A[0] - 1.6, A[1] + 1.6, y, A[3] - 1.6, A[4] + 1.6, fr || '#fffdf6'); s += K.L(...A, c === STLIT ? '#7fa9c6' : c); if (c === STLIT) s += gP(stPo([A[0], y, A[3]], [A[1], y, A[3]], [A[1], y, A[4]], [A[0], y, A[4]]), c); } return s; };
  K.wR = (x, y0, y1, z0, z1, ny, nz, fx, fz, fr) => { let s = ''; const w = (y1 - y0) / ny, h = (z1 - z0) / nz, u = w * (1 - (fx || 0.56)) / 2, v = h * (1 - (fz || 0.58)) / 2; for (let k = 0; k < nz; k++) for (let i = 0; i < ny; i++) { const c = wc(), A = [x, y0 + i * w + u, y0 + (i + 1) * w - u, z0 + k * h + v, z0 + (k + 1) * h - v]; if (fr !== 0) s += K.R(x, A[1] - 1.6, A[2] + 1.6, A[3] - 1.6, A[4] + 1.6, fr || '#fffdf6'); s += K.R(...A, c === STLIT ? '#7fa9c6' : c); if (c === STLIT) s += gP(stPo([x, A[2], A[3]], [x, A[1], A[3]], [x, A[1], A[4]], [x, A[2], A[4]]), c); } return s; };
  const rc = c => (W ? mix(c, STSN, 0.9) : c);
  // Satteldach: ax 0 First läuft von links nach rechts unten (Giebel an der Seite), 1 Giebel vorn. w Wandfarbe des Giebels, o Überstand
  K.sat = (x0, x1, y0, y1, z, h, c, w, ax, o) => {
    o = o == null ? 5 : o; const t = rc(c), d = o * h / ((ax ? x1 - x0 : y1 - y0) / 2), m = ax ? (x0 + x1) / 2 : (y0 + y1) / 2, e = z - d;
    if (ax) return K.pg(cl(t, 0.94), [x0 - o, y0 - o, e], [m, y0 - o, z + h], [m, y1 + o, z + h], [x0 - o, y1 + o, e]) + pg(cl(w, a), '', [x0, y1, z], [x1, y1, z], [m, y1, z + h]) + pg(cl(t, b * 0.96), '', [x1 + o, y0 - o, e], [m, y0 - o, z + h], [m, y1 + o, z + h], [x1 + o, y1 + o, e]) + gL('M' + sP(x0 - o, y1 + o, e) + 'L' + sP(m, y1 + o, z + h) + 'L' + sP(x1 + o, y1 + o, e), W ? '#ffffff' : shade(c, 0.72), 1.5);
    return K.pg(cl(t, 0.9), [x0 - o, y0 - o, e], [x1 + o, y0 - o, e], [x1 + o, m, z + h], [x0 - o, m, z + h]) + pg(cl(w, b), '', [x1, y0, z], [x1, y1, z], [x1, m, z + h]) + pg(cl(t, a), '', [x0 - o, y1 + o, e], [x1 + o, y1 + o, e], [x1 + o, m, z + h], [x0 - o, m, z + h]) + gL('M' + sP(x1 + o, y0 - o, e) + 'L' + sP(x1 + o, m, z + h) + 'L' + sP(x1 + o, y1 + o, e), W ? '#ffffff' : shade(c, 0.72), 1.5);
  };
  // Walmdach oder Zeltdach: k Länge des Firsts als Anteil
  K.walm = (x0, x1, y0, y1, z, h, c, o, k) => { o = o == null ? 4 : o; k = k || 0; const t = rc(c), A = x0 - o, B = x1 + o, C = y0 - o, D = y1 + o, my = (C + D) / 2, mx = (A + B) / 2, f = (B - A) / 2 * k, p = [mx - f, my, z + h], g = [mx + f, my, z + h]; return pg(cl(t, 0.92), '', [A, C, z], [B, C, z], g, p) + pg(cl(t, 0.96), '', [A, C, z], [A, D, z], p) + pg(cl(t, a), '', [A, D, z], [B, D, z], g, p) + pg(cl(t, b * 0.95), '', [B, D, z], [B, C, z], g); };
  const CR = PR[4], CS = PR[5];
  K.disc = (x, y, z, r1, c, ex) => gE(stX(x, y), stY(x, y, z), r1 * CR, r1 * CS, c, ex);
  K.cyl = (x, y, r1, z0, z1, c, t, r2) => { const X = stX(x, y), a1 = stY(x, y, z0), b1 = stY(x, y, z1), R1 = r1 * CR, S1 = r1 * CS, R2 = (r2 == null ? r1 : r2) * CR, S2 = (r2 == null ? r1 : r2) * CS, d = (p, s) => 'M' + gn(X - R1 + 2 * R1 * p) + ' ' + gn(a1 + (p ? S1 * 0.86 : 0)) + 'L' + gn(X - R2 + 2 * R2 * p) + ' ' + gn(b1 + (p ? S2 * 0.86 : 0)), bo = 'M' + gn(X - R1) + ' ' + gn(a1) + 'A' + gn(R1) + ' ' + gn(S1) + ' 0 0 0 ' + gn(X + R1) + ' ' + gn(a1) + 'L' + gn(X + R2) + ' ' + gn(b1) + 'A' + gn(R2) + ' ' + gn(S2) + ' 0 0 1 ' + gn(X - R2) + ' ' + gn(b1) + 'Z';
    return gP(bo, c) + gP('M' + gn(X + (r & 1 ? -R1 : R1)) + ' ' + gn(a1) + 'L' + gn(X + (r & 1 ? -R2 : R2)) + ' ' + gn(b1) + 'L' + gn(X + (r & 1 ? -1 : 1) * R2 * 0.3) + ' ' + gn(b1 + S2 * 0.95) + 'L' + gn(X + (r & 1 ? -1 : 1) * R1 * 0.3) + ' ' + gn(a1 + S1 * 0.95) + 'A' + gn(R1) + ' ' + gn(S1) + ' 0 0 ' + (r & 1 ? 1 : 0) + ' ' + gn(X + (r & 1 ? -R1 : R1)) + ' ' + gn(a1) + 'Z', sd(c, 0.84)) + gE(X, b1, R2, S2, t || (W && z1 > 12 ? STSN : mix(c, '#ffffff', 0.3))); };
  K.cone = (x, y, r1, z, h, c) => { const X = stX(x, y), A = stY(x, y, z), B = stY(x, y, z + h), R1 = r1 * CR, S1 = r1 * CS, t = rc(c); return gP('M' + gn(X - R1) + ' ' + gn(A) + 'A' + gn(R1) + ' ' + gn(S1) + ' 0 0 0 ' + gn(X + R1) + ' ' + gn(A) + 'L' + gn(X) + ' ' + gn(B) + 'Z', t) + gP('M' + gn(X + (r & 1 ? -R1 : R1)) + ' ' + gn(A) + 'A' + gn(R1) + ' ' + gn(S1) + ' 0 0 ' + (r & 1 ? 0 : 1) + ' ' + gn(X) + ' ' + gn(A + S1) + 'L' + gn(X) + ' ' + gn(B) + 'Z', shade(t, 0.85)); };
  K.dome = (x, y, r1, z, h, c) => { const X = stX(x, y), A = stY(x, y, z), R1 = r1 * CR, S1 = r1 * CS, t = rc(c); return gP('M' + gn(X - R1) + ' ' + gn(A) + 'A' + gn(R1) + ' ' + gn(S1) + ' 0 0 0 ' + gn(X + R1) + ' ' + gn(A) + 'A' + gn(R1) + ' ' + gn(h * SC) + ' 0 0 0 ' + gn(X - R1) + ' ' + gn(A) + 'Z', t) + gP('M' + gn(X + (r & 1 ? -R1 : R1)) + ' ' + gn(A) + 'A' + gn(R1) + ' ' + gn(S1) + ' 0 0 ' + (r & 1 ? 0 : 1) + ' ' + gn(X) + ' ' + gn(A + S1) + 'Q' + gn(X + (r & 1 ? -1 : 1) * R1 * 0.62) + ' ' + gn(A - h * SC * 0.3) + ' ' + gn(X) + ' ' + gn(A - h * SC) + 'A' + gn(R1) + ' ' + gn(h * SC) + ' 0 0 ' + (r & 1 ? 0 : 1) + ' ' + gn(X + (r & 1 ? -R1 : R1)) + ' ' + gn(A) + 'Z', shade(t, 0.86)); };
  K.ln = (c, w, ...p) => gL('M' + p.map(v => sP(v[0], v[1], v[2])).join('L'), c, w);
  // Baum, Tanne, Busch und kleine Leute: Fußpunkt x, y und Größe s
  const TC = {spring: ['#5fa45c', '#7cbd6f', '#a3d694'], summer: ['#3f8a4a', '#5aa35a', '#7fc07a'], autumn: ['#c1662c', '#dc8a3a', '#f1b85a'], winter: ['#8aa0b1', '#dce7ef', '#ffffff']}[q.se];
  K.tree = (x, y, s, v) => { const X = stX(x, y), Y = stY(x, y); s = (s || 1) * 0.92; const c = v && q.se === 'autumn' ? ['#b04a2a', '#cc6236', '#e58a4e'] : v && q.se === 'spring' ? ['#dd8fa9', '#efb0c3', '#fbd5df'] : TC; return '<g transform="translate(' + gn(X) + ' ' + gn(Y) + ') scale(' + gn(s * 10) / 10 + ')">' + gE(2, 0, 9, 3.6, '#1d2a20', gO(0.2)) + gR(-1.3, -9, 2.6, 9.4, '#7d5a3c') + gC(-4.6, -12, 5.4, c[0]) + gC(4.8, -11.6, 5.2, c[0]) + gC(0, -15.6, 6.8, c[0]) + gC(-3.4, -14.6, 4.4, c[1]) + gC(3, -16, 4.2, c[1]) + gC(-1.4, -18.4, 3.4, c[2]) + '</g>'; };
  K.fir = (x, y, s) => { const X = stX(x, y), Y = stY(x, y), c = W ? ['#4e7568', '#668b7e'] : ['#2f6b4a', '#418559']; s = s || 1; const t = (w, a1, b1) => gP('M' + -w + ' ' + a1 + 'Q0 ' + (a1 + 3) + ' ' + w + ' ' + a1 + 'L0 ' + b1 + 'Z', c[0]) + gP('M' + -w + ' ' + a1 + 'Q' + -w * 0.4 + ' ' + (a1 + 2.4) + ' 0 ' + (a1 + 1.4) + 'L0 ' + b1 + 'Z', c[1]) + (W ? gP('M' + -w * 0.5 + ' ' + (a1 + b1) / 2 + 'Q0 ' + ((a1 + b1) / 2 + 2.6) + ' ' + w * 0.5 + ' ' + (a1 + b1) / 2 + 'L0 ' + b1 + 'Z', '#ffffff') : ''); return '<g transform="translate(' + gn(X) + ' ' + gn(Y) + ') scale(' + s + ')">' + gE(1.6, 0, 7.6, 3, '#1d2a20', gO(0.2)) + gR(-1.2, -4, 2.4, 4.4, '#6e4d33') + t(7.6, -3, -13) + t(6, -9, -19) + t(4.4, -15, -25) + '</g>'; };
  K.bush = (x, y, s, f) => { const X = stX(x, y), Y = stY(x, y); s = s || 1; return gE(X + 0.6, Y, 5 * s, 2 * s, '#1d2a20', gO(0.18)) + gC(X - 2.2 * s, Y - 2 * s, 2.6 * s, TC[0]) + gC(X + 2 * s, Y - 1.9 * s, 2.5 * s, TC[0]) + gC(X, Y - 3.2 * s, 2.9 * s, TC[1]) + (f && !W ? gC(X - 1.8 * s, Y - 3 * s, 0.8, f) + gC(X + 1.2 * s, Y - 4 * s, 0.8, f) + gC(X + 2.6 * s, Y - 2 * s, 0.8, f) : ''); };
  K.man = (x, y, c, h) => stCitizen(stX(x,y),stY(x,y),c,h,x+y);
  K.lamp = (x, y, h) => { const X = stX(x, y), Y = stY(x, y); h = h || 13; return gE(X, Y, 1.7, 0.8, '#1d2a20', gO(0.25)) + gL('M' + gn(X) + ' ' + gn(Y) + 'V' + gn(Y - h), '#4c5566', 1) + (q.lit ? gE(X, Y - h, 13, 11, 'url(#hg-stg)') + gE(X, Y + 1, 15, 6.4, 'url(#hg-stg)', gO(0.6)) + gC(X, Y - h - 0.6, 1.9, 'rgb(255,240,190)') : gC(X, Y - h - 0.6, 1.8, '#fff6d8', ' stroke="#4c5566" stroke-width=".6"')); };
  K.bank = (x, y, ax) => { const l = 13, p = ax ? [[x, y - l], [x, y + l]] : [[x - l, y], [x + l, y]]; return K.ln('#6b4a2e', 1, [...p[0], 0], [...p[0], 7]) + K.ln('#6b4a2e', 1, [...p[1], 0], [...p[1], 7]) + K.ln(W ? '#ffffff' : '#b07b48', 2.2, [...p[0], 8], [...p[1], 8]) + K.ln(W ? '#eef4f9' : '#9a683a', 1.6, [p[0][0] - (ax ? 5 : 0), p[0][1] - (ax ? 0 : 5), 16], [p[1][0] - (ax ? 5 : 0), p[1][1] - (ax ? 0 : 5), 16]); };
  K.gras = W ? '#eef4f9' : q.c.gr; K.pf = W ? '#dfe5ea' : '#e4dac6'; // Rasen und Pflaster
  K.hell = s => (K.lit ? s : '');
  return K;
}
// Ein Haus mit Garten: das eigene Grundstück oder das eines Nachbarn, mit den Teilen, die dort wirklich stehen
// Punkt im Bild von vorn (800 breit, Boden bei 456) zu einem Punkt auf dem Grundstück von schräg oben (0 bis 200)
const stHP = (x, y) => [y < 343 && x > 600 ? 191 : Math.max(7, Math.min(193, 4 + (x - 60) / 680 * 192)), y < 343 ? Math.max(40, 116 - (343 - y) * 2.9) : Math.min(193, 118 + (y - 343) / 113 * 76)];
// Woran ein Stück steht, das im Bild nicht auf dem Boden liegt: Punkt und Höhe
const STFL = {chim: (e, C) => C.oben(), roof: (e, C) => C.first(e), treeh: e => [23, 98, 48], hedge: e => [191, 108 - (e.x - 666) / 76 * 70, 16], boxes: (e, C) => [C.X(e.x), C.yv + 4, C.Z(e.y - hfDy({dreh: C.G.dr0}, e.x))], win: (e, C) => [C.X(e.x), C.yv + 3, C.Z(e.y - hfDy({dreh: C.G.dr0}, e.x))], door: (e, C) => [C.X(410), C.yv + 7, 8], bench: e => [77 + (e.x - 280) / 68 * 20, 160, 9]};
// Die Teile im Bild von vorn füllen Flächen mit Verläufen. In der Stadt gibt es die nicht, klein reicht eine Farbe, und jedes Grundstück behält seine eigenen
const stFarb = (s, q, lit) => { const c = {snow: '#ffffff', glass: lit ? STLIT : '#b9dcf0', glassS: lit ? STLIT : '#8fbbd6', brick: '#b0655a', pv: '#234694', stone: '#eae3d5', tube: '#dfe5ec', water: '#4a9fca', ice: '#cfe4f0', hedge: mix(q.c.hedge[0], q.c.hedge[1], 0.4), wallF: q.wall, wallS: shade(q.wall, 0.8), tow: shade(q.wall, 0.94), tow2: q.wall, roof: q.rfc, sh: 'rgba(20,34,47,.16)'}; return s.replace(/url\(#hg-(\w+)\)/g, (a, k) => c[k] || 'none').replace(/ class="gs-[a-z]+"/g, ''); };
// Ein einzelnes Stück aus einer Zeichnung, erkannt an einem Stück seines Textes, und alles ab diesem Stück
const stAb = (s, t) => { const i = s.indexOf(t); return i < 0 ? s.length : s.lastIndexOf('<', i); }, stEl = (s, t) => { const i = stAb(s, t); return s.slice(i, s.indexOf('/>', i) + 2); };
// Bild von vorn auf eine Fläche gelegt: x0 y0 im Bild liegt am Punkt p, u ist ein Schritt nach rechts, v einer nach unten
const stAuf = (p, u, v, x0, y0, t) => { const f = w => [(w[0] - w[1]) * SA, (w[0] + w[1]) * SB - w[2] * SC], U = f(u), V = f(v), P = f(p), n = z => z.toFixed(4); return '<g transform="matrix(' + [n(U[0]), n(U[1]), n(V[0]), n(V[1]), gn(P[0] - U[0] * x0 - V[0] * y0), gn(P[1] - U[1] * x0 - V[1] * y0)].join(' ') + ')">' + t + '</g>'; };
// nur die Vorderseite der Gaube, ihr Dach steht hier schräg im Raum
const stGaub = g => g.slice(stAb(g, 'M482 207V175L503')).replace(stEl(g, 'M476.6 178'), '').replace(stEl(g, 'M473.6 170.4'), '').replace(stEl(g, 'M503 149L485.8'), '').replace(/<path d="M467\.8 174L485\.8 144\.4L503 143\.4C/, '<path d="M474 176.6L503 143.4C');
// --- Dasselbe Haus in der Stadt (v42): Wände, Dachform, Deckung, Fenster und Tür so, wie sie auf dem Grundstück stehen
// Eine schräge Dachfläche liegt zwischen einer oberen Linie (y1, z1) und einer unteren (y0, z0), Punkte sind [x, 0 oben bis 1 unten]
const hsFla = (y1, z1, y0, z0) => { const L = Math.hypot(y0 - y1, z0 - z1) * 2, at = (x, t) => [x, y1 + (y0 - y1) * t, z1 + (z0 - z1) * t]; return {at, L, auf: t => stAuf([0, y1, z1], [0.5, 0, 0], [0, (y0 - y1) / L, (z0 - z1) / L], 0, 0, t), pl(p, f, ex) { return this.auf(hsPl(p.map(q => [q[0] * 2, q[1] * L]), f, ex)); }}; };
const stHund = vz => [vz ? [112, 182] : [128, 184], [104, 146]]; // Plätze der beiden Hunde auf dem Grundstück, mit Sammelstück am Tor rückt der erste auf den Weg
function stHof(K, P) {
  // Tiere, Ausbauten und Löcher kommen in klein aus dem Bild von vorn, so sieht man auch hier genau, was dort steht
  const Q = gsCtx({own: P.own || {}, wall: (PAINT.wall.find(c => c[0] === P.wall) || PAINT.wall[0])[0], roof: (PAINT.roof.find(c => c[0] === P.roof) || PAINT.roof[0])[0], st: P.st, gr: P.gr, vz: P.vz, vp: P.vp}, 'day', K.q.se, {who: 'x'}); Q.lit = false;
  const at = (X, Y, Z, k, x, y, t) => '<g transform="translate(' + sP(X, Y, Z) + ') scale(' + k + ') translate(' + -x + ' ' + -y + ')">' + t + '</g>', bild = id => stFarb((GVER[id] ? HSO : GPART)[id](Q), Q, K.lit), teil = (id, X, Y, Z, k, x, y) => at(X, Y, Z, k, x, y, bild(id)), licht = (X, Y, Z, r) => (K.lit ? gE(stX(X, Y), stY(X, Y, Z), r, r * 0.86, 'url(#hg-stg)') : '');
  const o = id => !!(P.own && P.own[id]), HB = !P.eig && o('fund') ? hcBau(K, Q, o) : null, vz = vzOk(P.vz), stueck = (r, X, Y, Z, w) => { vzPic(1); const x = stX(X, Y), y = stY(X, Y, Z); return gE(x, y, w * 0.4, w * 0.13, '#1d2a20', gO(0.2)) + '<g class="stvp">' + (K.lit && (vzTier(r) > 2 || vzNt(r)) ? gE(x, y - w * 0.45, w, w * 0.9, 'url(#hg-stg)') : '') + vzUse(r, 'x="' + gn(x - w / 2) + '" y="' + gn(y - w * 0.93) + '" width="' + gn(w) + '" height="' + gn(w) + '"') + '</g>'; };
  const VP = (P.vp || []).length ? vpList(Q).map(e => { const f = STFL[e.f], p = f ? f(e, HB) : [...stHP(e.x, e.y), 0]; if (!f && e.y > 452) p[1] = 199; return {e, p, vor: !f && p[1] > 196, hint: !f && p[0] < 60 && p[1] < 116}; }).sort((a, b) => a.p[0] + a.p[1] - b.p[0] - b.p[1]) : [], vps = l => l.map(v => stueck(v.e.r, ...v.p, 9.5)).join('');
  const W = K.W; let s = (o('rainbow') ? '<g transform="translate(' + sP(100, 100, 0) + ')"' + gO(K.lit ? 0.4 : 0.8) + '>' + GRB.map((c, i) => { const r = 66 - i * 2.1; return '<path d="M' + gn(-r) + ' 0A' + gn(r) + ' ' + gn(r * 1.05) + ' 0 0 1 ' + gn(r) + ' 0" fill="none" stroke="' + c + '" stroke-width="2.3"/>'; }).join('') + '</g>' : '') + K.gr(4, 196, 4, 196, o('grass') ? K.gras : W ? '#e6e9ea' : '#cbb48a');
  if (P.eig) return voStHof(K, P, s, {o, Q, teil, at, licht, stueck, VP, vz});
  if (!o('grass')) s += K.gr(24, 70, 30, 60, W ? '#dcdfe0' : '#bfa678') + K.gr(120, 170, 130, 170, W ? '#dcdfe0' : '#bfa678');
  if (o('heck')) s += heHof(K, false);
  if (o('path')) s += K.gr(102, 122, 116, 196, W ? '#d3deea' : '#d9cca9') + [[108, 122, 4], [116, 129, 4.6], [108, 137, 5], [117, 145, 4.4], [108, 153, 5], [116, 161, 5], [108, 170, 5], [117, 178, 4.6], [108, 187, 5.4], [117, 193, 4]].map(p => K.disc(p[0], p[1] + 1, 0, p[2], '#9d927c') + K.disc(p[0], p[1], 1, p[2], W ? '#ffffff' : '#eae3d5')).join('');
  if (o('castle')) s += teil('castle', 176, 14, 0, 0.3, 700, 266);
  if (o('mill')) s += teil('mill', 10, 62, 0, 0.5, 31, 306) + at(10, 62, 0, 0.5, 31, 306, stWing);
  ['tree', 'treeh', 'bird', 'owl'].forEach(id => { if (o(id)) s += teil(id, 26, 98, 0, 0.21, 130, 343); });
  s += vps(VP.filter(v => v.hint));
  if (o('walls') || o('fund')) s += hcHaus(HB || hcBau(K, Q, o));
  if (o('hedge')) s += K.box(188, 194, 40, 112, 0, 14, mix(Q.c.hedge[0], Q.c.hedge[1], 0.4), W ? '#ffffff' : Q.c.hedge[1]) + stAuf([194, 112, 0], [0, -0.49, 0], [0, 0, -0.28], 604, 340, bild('hedge').replace(/^<[^>]+>/, ''));
  if (o('pond')) { const t = bild('pond'), i = stAb(t, 'M106 396'); s += '<g transform="translate(' + sP(46, 156, 0) + ') scale(.15 .27) translate(-172 -394)">' + t.slice(0, i) + '</g>' + at(46, 156, 0, 0.17, 172, 394, t.slice(i)); }
  if (o('ducks')) s += at(46, 156, 0, 0.19, 186, 390, o('pond') ? bild('ducks') : '');
  if (o('veg')) { const t = bild('veg'), i = stAb(t, W ? 'M615 378.4' : 'M606 372'), g = t.slice(t.indexOf('/>', i) + 2), e = W ? g.lastIndexOf('<', stAb(g, 'M588 362L612 380L615') - 1) : g.length; s += K.box(150, 186, 130, 160, 0, 8, '#a8692e', W ? '#ffffff' : '#5f4027') + stAuf([152, 146, 8], [0.24, 0, 0], [0, 0, -0.4], 606, 374, g.slice(0, e)); }
  if (o('flowers')) s += teil('flowers', 136, 146, 0, 0.2, 530, 374);
  if (o('lamp')) s += licht(130, 170, 38, 12) + at(130, 170, 0, 0.18, 462, 418, bild('lamp').replace('#dfeef7', K.lit ? 'rgb(255,240,190)' : '#dfeef7')) + (K.lit ? licht(130, 170, 0, 9) : '');
  if (o('bench')) s += stAuf([87, 160, 0], [0.32, 0, 0], [0, 0, -0.36], 314, 400, bild('bench'));
  if (o('fount')) s += licht(17, 178, 10, 8) + teil('fount', 17, 178, 0, 0.19, 60, 402);
  if (o('wurf')) s += at(168, 160, 0, 0.32, ...wuO(Q), stFarb(wuBau(Q) + wuOben(Q, wuAn()), Q));
  // Hütte und Hunde einzeln: Im Bild von vorn sitzt der Hund so weit links von der Hütte, dass er hier vor dem Zaun auf der Straße säße
  if (o('dog')) { const zw = o('dog2'), h = stHund(!!vz); s += zw ? at(163, 170, 0, 0.27, HU2.x, HU2.y, stFarb(gsHut2(Q), Q, K.lit)) : at(170, 180, 0, 0.27, 736, 404, stFarb(gsHut(Q), Q, K.lit)); if (zw) s += at(...h[1], 0, 0.23, ...GGO.h, bild('dog2')); s += at(...h[0], 0, 0.27 * GHU.b, 0, 0, stFarb(gShadow(-1, -1, 28, 5, 1) + huSit(Q), Q, K.lit)); }
  if (o('scope')) s += teil('scope', 187, 123, 0, 0.24, 566, 344);
  if (o('gnome')) s += teil('gnome', 74, 126, 0, 0.3, 259, 347);
  if (o('cat')) s += teil('cat', 61, 126, 0, 0.23, 214, 353);
  if (o('fly')) s += [[30, 170, 20], [62, 168, 32], [84, 150, 24], [128, 176, 30], [150, 152, 22], [176, 120, 34], [40, 100, 38]].filter((p, i) => K.lit || i % 2 === 0).map(p => licht(...p, 5) + gC(stX(p[0], p[1]), stY(...p), 1, 'rgb(236,252,160)')).join('');
  const lo = P.ho ? holes(P) : [], hu = P.mh ? hills(P) : [];
  s += hu.map(z => { const p = stHP(MZ[z].x, MZ[z].y); return gE(stX(...p), stY(...p), 6.4, 2.6, '#5b4030') + gP('M' + gn(stX(...p) - 5.4) + ' ' + gn(stY(...p)) + 'q1.6-6.2 5.4-6.400t5.4 6.400z', '#7a573f') + (W ? gE(stX(...p), stY(...p) - 5.6, 2, 0.9, '#ffffff') : ''); }).join('');
  s += lo.map(z => { const p = stHP(...BZ[z].h); return '<g class="sthl">' + gE(stX(...p), stY(...p), 9.4, 4.6, '#8a6244') + gE(stX(...p), stY(...p) + 0.3, 7, 3.1, '#3a281c') + '</g>'; }).join('') + (lo.length ? (p => at(p[0], p[1], 0, 0.27 + '', 0, 0, '<g class="stsau">' + (BZ[lo[0]].d < 0 ? '<g transform="scale(-1 1)">' : '<g>') + boar(Q, 6) + '</g></g>'))(stHP(...BZ[lo[0]].b)) : '');
  s += vps(VP.filter(v => !v.hint && !v.vor));
  if (o('heck')) s += heHof(K, true);
  else if (o('fence')) { let d = ''; const f = (x, y) => { d += 'M' + sP(x, y, 0) + 'L' + sP(x, y, 13); }; for (let i = 5; i <= 195; i += 9.5) { if (i < 99 || i > 125) f(i, 196); f(196, i); } s += gL('M' + sP(196, 4, 8) + 'L' + sP(196, 196, 8) + 'M' + sP(4, 196, 8) + 'L' + sP(99, 196, 8) + 'M' + sP(125, 196, 8) + 'L' + sP(196, 196, 8), '#e9e2d0', 1.1) + gL(d, '#fffdf5', 1.5); }
  if (o('arch')) s += stAuf([112, 196, 0], [0.24, 0, 0], [0, 0, -0.34], 400, 454, bild('arch'));
  if (vz) s += K.box(131, 149, 190, 199, 0, 11, '#d8cfbd') + stueck(P.vz, 140, 195, 11, 13);
  s += vps(VP.filter(v => v.vor));
  if (o('balloon')) s += '<g class="stfl">' + teil('balloon', 176, 60, 158, 0.42, 600, 91) + '</g>';
  if (o('dragon')) s += '<g class="stfl b">' + teil('dragon', 34, 100, 150, 0.32, GDR.x, GDR.y) + '</g>';
  if (o('aurora') && K.lit) s += [['120,255,190', 0, 0.5], ['140,190,255', 7, 0.4], ['205,140,255', 13, 0.32]].map(a => gL('M-58 ' + gn(-34 - a[1]) + 'Q-30 ' + gn(-58 - a[1]) + ' 0 ' + gn(-42 - a[1]) + 'T58 ' + gn(-50 - a[1]), 'rgb(' + a[0] + ')', 6, gO(a[2]))).join('');
  if (!o('walls') && !o('fund')) s += K.ln('#8b5a2b', 1.4, [100, 104, 0], [100, 104, 22]) + K.L(80, 120, 105, 18, 34, '#ecd29d');
  return s;
}
const stWing = '<g transform="translate(31 243)"><g class="st-wr">' + [0, 90, 180, 270].map(a => '<g transform="rotate(' + (a + 18) + ')"><path d="M0 0V-34" stroke="#7a5636" stroke-width="1.8" fill="none"/><path d="M1-10H8.600V-34H1Z" fill="#fffaf0" stroke="#b79a78" stroke-width=".8"/></g>').join('') + '</g><circle r="2.6" fill="#5f3022"/></g>';
