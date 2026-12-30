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
const STFL = {chim: e => [99.5, 72, 113], roof: e => [50 + (e.x - 171.5) * 0.3205, 78, 93], treeh: e => [23, 98, 48], hedge: e => [191, 108 - (e.x - 666) / 76 * 70, 16], boxes: e => [e.x < 400 ? 70 : 149, 118, 21], win: e => [e.x < 400 ? 70 : 149, 117, 16], door: e => [112, 121, 8], bench: e => [77 + (e.x - 280) / 68 * 20, 160, 9]};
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
const stSeF = (K, y, z, gl) => K.R(185, y - 12.6, y + 12.6, 17.2 + z, 42.8 + z, '#fffdf6') + K.R(185, y - 11, y + 11, 18.8 + z, 41.2 + z, gl) + gL('M' + sP(185.2, y, 18 + z) + 'L' + sP(185.2, y, 42 + z) + 'M' + sP(185.2, y - 10, 31 + z) + 'L' + sP(185.2, y + 10, 31 + z), '#fffdf6', 0.6);
// Das Haus im Bau: Bretter vor Fenstern und Tür, Dachstuhl ohne Ziegel, Dachfenster statt Gaube und Turm
const stRoh = (K, Q, o, vorn, fl) => { let s = ''; if (!o('win') || !o('door')) s += vorn(bsRoh(Q, true)); if (!o('win')) s += [91, 56.5].map(y => [18, fl ? 48.5 : 0].filter((z, i) => !i || z).map(z => K.R(185.1, y - 11, y + 11, z + 0.8, z + 23.2, '#33272a') + [0, 1, 2, 3].map(i => K.R(185.2, y - 12.4, y + 12.4, z + 1.8 + i * 5.4, z + 6.2 + i * 5.4, ['#a8804c', '#9c7343', '#b28a58'][i % 3])).join('')).join('')).join(''); return s; };
const stStuhl = K => { const L = (a, b, c, w) => gL('M' + sP(...a) + 'L' + sP(...b), c, w, ' style="stroke-linecap:butt"'), X = [...Array(9)].map((_, i) => 52 + i * 17.2), f = K.lit ? ['#4d4660', '#6b5f74', '#7d6f80'] : ['#8c6a44', '#b98a52', '#d6ac76']; return X.map(x => L([x, 33, 43], [x, 76, 93], f[0], 1.3)).join('') + X.map(x => L([x, 119, 43], [x, 76, 93], f[1], 1.7) + L([x, 59, 73], [x, 93, 73], f[0], 1)).join('') + L([51, 97, 68.500], [191, 97, 68.500], f[2], 1.6) + L([51, 76, 93.500], [191, 76, 93.500], f[2], 2); };
const stLuk = (K, Q, f, rf) => bsLuk(Q).map(c => { const x = 50 + (c - (rf === 'mansard' ? 209 : rf === 'tonne' ? 204 : 206.5)) * 0.3205, [a, b] = rf === 'mansard' ? [0.24, 0.72] : rf === 'tonne' ? [0.3, 0.85] : [0.6, 0.84], P = (u, v, w, z) => [f.at(u, w), f.at(v, w), f.at(v, z), f.at(u, z)]; return K.pg('#f3efe6', ...P(x - 4.6, x + 4.6, a - 0.02, b + 0.02)) + K.pg(K.lit ? STLIT : '#a9cfe6', ...P(x - 3.6, x + 3.6, a + 0.02, b - 0.02)); }).join('');
// Der Turm über dem Schlafzimmer: vorn die Zeichnung vom Grundstück, rechts eine schlichte Wand, darüber das Zeltdach
function stTurm(K, Q, vorn, id, seit) { // ohne id steht der Turm allein und bleibt glatt
  const c = Q.rfc, w = Q.wall, W = K.W, p = [[118, 118, 90.4], [189, 118, 90.4], [189, 76, 90.4]], e = [153.3, 97, 117];
  return K.R(185, 80.3, 114, 40, 92, shade(w, 0.83)) + (!id || ['putz', 'fachwerk'].includes(Q.wm) ? '' : seit(gR(0, -108.8, 44.3, 134.7, 'url(#' + id + 's)', gO(0.9)) + gR(0, -108.8, 44.3, 134.7, '#1a1423', gO(0.14)))) + K.L(121.6, 185, 114, 46, 92, w) + vorn(stFarb(HSO.tower(Q, true).replace(/url\(#hg-wm\)/g, 'url(#' + id + 'w)'), Q, K.lit)) + K.pg(shade(c, 0.72), p[1], p[2], e) + K.pg(c, p[0], p[1], e) + (W ? K.pg('#ffffff', [135.6, 107.500, 103.700], [171.200, 107.500, 103.700], e) + K.pg('#e3ebf2', [171.200, 107.500, 103.700], [171.200, 86.500, 103.700], e) : '') + gL('M' + sP(...p[0]) + 'L' + sP(...p[1]) + 'L' + sP(...p[2]), W ? '#ffffff' : '#e9edf0', 1.4) + gL('M' + sP(...e) + 'L' + sP(e[0], e[1], 128), '#6b7280', 0.8) + gP('M' + sP(e[0], e[1], 128) + 'l6 1.500-6 2.500z', '#2f8a4a');
}
function hsHof(K, Q, o, vorn) {
  const W = K.W, lit = K.lit, w = Q.wall, c = Q.rfc, dr = o('roof'), rf = dr ? Q.rf : '', fl = rf === 'flach', zt = fl ? 80 : 50, y0 = fl ? 134 : 212, F = t => stFarb(t, Q, lit), bal = hsL(w) < 0.42 ? '#d8c39b' : '#5f4029';
  const id = 'sh' + [Q.wm, Q.rt, Q.P.wall, Q.P.roof, K.q.se, K.q.k].join('') + '-', seit = t => stAuf([185.1, 114, 50], [0, -0.76, 0], [0, 0, -0.386], 0, 0, t);
  // Giebelwand über der Traufe, Punkte [y, z]
  const G = {sattel: [[114, 50], [76, 94], [38, 50]], schopf: [[114, 50], [95, 72.4], [57, 72.4], [38, 50]], mansard: [[114, 50], [105.7, 70], [76, 91], [46.3, 70], [38, 50]], tonne: HSF.tonne.g.slice(1, -1).map(p => [114 - (233 - p[0]) * 0.8, 50 + (212 - (233 - p[0]) * 0.1474 - p[1]) * 0.4767]), treppe: hsStufen().map(p => [114 - (233 - p[0]) * 0.8, 50 + (212 - (233 - p[0]) * 0.1474 - p[1]) * 0.4767])}[rf], gS = G ? hsPl(G.map(p => [(114 - p[0]) / 0.76, (50 - p[1]) / 0.386]), 'F') : '';
  let s = '<defs>' + hsWand(Q, id + 'w', 'translate(233 212) scale(1.8 1.5)') + hsWand(Q, id + 's', 'scale(1.5)') + (rf && !(fl && Q.rt !== 'gras') ? hsDeck(Q, id + 'd', 'scale(1.35)') : '') + '</defs>';
  s += K.L(57, 185, 114, 6, zt, w) + K.R(185, 38, 114, 6, zt, w) + (fl ? '' : K.gr(57, 185, 38, 114, '#d8c9ae', 50));
  const gieb = () => (G ? K.pg(shade(w, 0.83), ...G.map(p => [185, p[0], p[1]])) + (Q.wm === 'putz' || Q.wm === 'fachwerk' ? '' : seit(gS.replace('"F"', '"url(#' + id + 's)"' + gO(0.9)) + gS.replace('"F"', '"#1a1423"' + gO(0.14)))) : '');
  if (Q.wm === 'fachwerk') s += vorn(hsBalk(Q, 212) + (fl ? hsBalk(Q, 134) : '')) + seit(hsBalkS(Q, 0) + (fl ? hsBalkS(Q, -78) : ''));
  else if (Q.wm !== 'putz') { const h = 326 - y0; s += vorn(gR(233, y0, 412, h, 'url(#' + id + 'w)')) + seit(gR(0, y0 - 212, 100, h, 'url(#' + id + 's)', gO(0.9)) + gR(0, y0 - 212, 100, h, '#1a1423', gO(0.14)) + (Q.wm === 'holz' ? gR(0, y0 - 212, 6, h, '#e6dfd0') + gR(94, y0 - 212, 6, h, '#e6dfd0') : '')) + (Q.wm === 'holz' ? vorn(gR(233, y0, 7, h, '#fbf8f0') + gR(638, y0, 7, h, '#fbf8f0')) : ''); }
  const mauer = HSO.walls(Q); s += K.L(57, 185, 114, 6, 14.5, '#b9b0a2') + K.R(185, 38, 114, 6, 14.5, '#b9b0a2') + vorn(stEl(mauer, '#cbc3b5') + stEl(mauer, '#a69d8f'));
  if (fl) s += vorn(gR(231, 215, 416, 5, mix(w, '#ffffff', 0.45))) + seit(gR(0, 3, 100, 5, shade(mix(w, '#ffffff', 0.45), 0.8)));
  if (o('win')) {
    const gl = lit ? STLIT : '#7fa9c6', v = Q.fe === 'sprosse' ? (t => t.slice(t.lastIndexOf('</g>') + 4))(HSO.win(Object.assign({}, Q, {o: i => i !== 'roof' && Q.o(i)}))) : hsVorn(Q);
    const se = z => [91, 56.5].map(y => Q.fe === 'sprosse' ? stSeF(K, y, z, gl) : stAuf([185.2, y, 30 + z], [0, ['pano', 'papier'].includes(Q.fe) ? -0.42 : -0.5, 0], [0, 0, -0.5], 23, 264, F(hsFen(Q, true) + hsBank(Q, true)))).join('');
    s += vorn(F(v)) + se(['walm', 'pagode'].includes(rf) ? -4 : 0) + (fl ? vorn('<g transform="translate(0 -80)">' + F(v) + '</g>') + se(30.5) : '');
  }
  s += stRoh(K, Q, o, t => vorn(F(t)), fl);
  if (o('door')) s += vorn(F(GPART.door(Q)));
  if (!dr) return s + stStuhl(K);
  const Z = 40.4, dkL = shade(c, 0.72), pat = (f, p) => f.pl(p, 'url(#' + id + 'd)'), pv = (f, x0, x1, t0, t1, nx, ny) => { let r = K.pg('#c7d6e6', f.at(x0 - 0.8, t0 - 0.02), f.at(x1 + 0.8, t0 - 0.02), f.at(x1 + 0.8, t1 + 0.02), f.at(x0 - 0.8, t1 + 0.02)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = x0 + (x1 - x0) * i / nx + 0.4, b = x0 + (x1 - x0) * (i + 1) / nx - 0.4, u = t0 + (t1 - t0) * j / ny + 0.012, z = t0 + (t1 - t0) * (j + 1) / ny - 0.012; r += K.pg('#234694', f.at(a, u), f.at(b, u), f.at(b, z), f.at(a, z)) + K.pg('#4a74c4', f.at(a + (b - a) * 0.35, u), f.at(a + (b - a) * 0.6, u), f.at(a + (b - a) * 0.3, z), f.at(a + (b - a) * 0.05, z)); } return r + (W ? K.pg('#ffffff', f.at(x0, t0), f.at(x1, t0), f.at(x1, t0 + (t1 - t0) * 0.12), f.at((x0 + x1) / 2, t0 + (t1 - t0) * 0.18), f.at(x0, t0 + (t1 - t0) * 0.1)) : ''); };
  const schnee = (f, x0, x1, t) => { const n = 7; let d = 'M' + gn(x0 * 2) + ' -2H' + gn(x1 * 2) + 'V' + gn(t * f.L); for (let i = 0; i < n; i++) { const a = x1 - (x1 - x0) * i / n, b = x1 - (x1 - x0) * (i + 1) / n, h = [12, 4, 14, 6, 11, 3, 9][i]; d += 'C' + gn(a * 2 - 6) + ' ' + gn(t * f.L + h) + ' ' + gn(b * 2 + 6) + ' ' + gn(t * f.L + h) + ' ' + gn(b * 2) + ' ' + gn(t * f.L); } return f.auf(gP(d + 'Z', '#ffffff')); };
  const pan = o('solar'), feld = f => { const [a0, a1] = HSF[rf].ri, [e, g] = {walm: [72, 170], pagode: [72, 170], schopf: [67, 175], treppe: [50, 183]}[rf] || [50, 192], X = x => e + (x - a0) * (g - e) / (a1 - a0), z = rf === 'pagode' ? 0.44 : 1; return soFeld(Q).map(([x, n, a, b]) => pv(f, X(x), X(x + n * SOW), a * z, b * z, n, 1)).join(''); };
  if (fl) {
    const top = Q.rt === 'gras' && !W ? hsPl([[0, 0], [100, 0], [100, 100], [0, 100]], 'url(#' + id + 'd)') : '';
    s += K.L(57, 185, 114, 76, 80, shade(w, 0.8)) + K.box(51, 191, 32, 120, 80, 85.5, c, W ? '#ffffff' : mix(c, '#ffffff', 0.3)) + K.gr(55, 187, 36, 116, W ? '#f2f7fb' : Q.rt === 'gras' ? '#6ea653' : mix(c, '#c9c4b8', 0.7), 85.5) + (top ? stAuf([55, 36, 85.5], [1.32, 0, 0], [0, 0.8, 0], 0, 0, top) : '') + (W ? '' : K.gr(55, 187, 36, 38.5, shade(c, 0.6), 85.5, gO(0.35)));
    if (pan) for (let i = 0; i < 8; i++) { const x = 60 + i * 15; if ((o('chim') && x > 80 && x < 108) || (o('tower') && x > 100)) continue; const f = hsFla(84, 95, 98, 86); s += K.gr(x, x + 13, 86, 102, '#1a2430', 85.6, gO(0.2)) + pv(f, x, x + 12, 0.02, 0.98, 2, 2); }
  } else {
    // erst die Rückseite, dann die Giebelwand mit rundem Fenster, die Walmfläche, zuletzt die Vorderseite
    const M = rf === 'mansard', br = M ? [107.5, 72.7] : [93.1, 73.6], wa = rf === 'walm' || rf === 'pagode', r0 = wa ? 72 : rf === 'schopf' ? 67 : 50, r1 = wa ? 170 : rf === 'schopf' ? 175 : rf === 'treppe' ? 183 : 192, hin = W ? '#e3ebf2' : shade(c, 0.9), rk = y => 152 - y;
    s += M ? K.pg(hin, [50, 31, Z], [192, 31, Z], [192, 44.5, 72.7], [192, 76, 94], [50, 76, 94], [50, 44.5, 72.7]) : K.pg(hin, [50, 31, Z], [192, 31, Z], ...(rf === 'schopf' ? [[192, rk(br[0]), br[1]]] : []), [r1, 76, 94], [r0, 76, 94]);
    if (rf !== 'treppe') s += gieb(); if (rf !== 'treppe' && Q.wm === 'fachwerk' && G) s += seit(hsBalkS(Q, 0, true)) + gL('M' + G.map(p => sP(185.1, p[0], p[1])).join('L'), shade(bal, 0.8), 1.6);
    const rundW = () => stAuf([185.2, 74, 60.5], [0, -0.58, 0], [0, 0, -0.58], 0, 0, rundF(lit ? STLIT : '#8fbbd6', '#f7f3ea', '#b5ac9c')); if (o('win') && G && rf !== 'treppe') s += rundW();
    const un = shade(c, 0.6);
    if (rf === 'sattel') s += K.pg(un, [185, 114, 47], [185, 121, Z], [192, 121, Z], [192, 76, 94], [185, 76, 94], [185, 76, 90]);
    if (M) s += K.pg(un, [185, 114, 47], [185, 121, Z], [192, 121, Z], [192, 107.5, 72.7], [192, 76, 94], [185, 76, 94], [185, 76, 90], [185, 103.8, 70.6]);
    if (rf === 'schopf') s += K.pg(un, [185, 114, 47], [185, 121, Z], [192, 121, Z], [192, 93.1, 73.6], [185, 93.1, 73.6], [185, 95, 70]) + K.pg(shade(c, 0.66), [185, 93.1, 71], [192, 93.1, 73.6], [192, 58.9, 73.6], [185, 58.9, 71]);
    const bog = rf === 'tonne' ? HSF.tonne.ra.map(p => { const u = (219 - p[0]) / 102; return [121 - 90 * u, Z + (222 - 17 * u - p[1]) * 0.528]; }) : null, hb = bog ? bog.length >> 1 : 0; if (bog) s += K.pg(un, ...bog.map(p => [192, p[0], p[1]]), ...G.slice().reverse().map(p => [185, p[0], p[1]]));
    const hip = wa ? [[192, 121, Z], [192, 31, Z], [r1, 76, 94]] : rf === 'schopf' ? [[192, 93.1, 73.6], [192, 58.9, 73.6], [r1, 76, 94]] : null;
    if (hip) { // die Deckung läuft auch über die kleine Dachfläche an der Seite
      const a = hip[0], b = hip[1], e = hip[2], B = a[1] - b[1], L = Math.hypot(a[0] - e[0], e[2] - a[2]) * 2; s += K.pg(shade(c, 0.82), ...hip) + stAuf([e[0], a[1], e[2]], [0, -0.5, 0], [(a[0] - e[0]) / L, 0, (a[2] - e[2]) / L], 0, 0, hsPl([[B, 0], [B * 2, L], [0, L]], 'url(#' + id + 'd)') + hsPl([[B, 0], [B * 2, L], [0, L]], '#1a1020', gO(0.2)) + (W ? gP('M' + gn(B) + ' -1L' + gn(B * 1.6) + ' ' + gn(L * 0.6) + 'Q' + gn(B * 1.3) + ' ' + gn(L * 0.72) + ' ' + gn(B * 1.05) + ' ' + gn(L * 0.6) + 'T' + gn(B * 0.4) + ' ' + gn(L * 0.6) + 'Z', '#ffffff') : ''));
    }
    const V = hsFla(76, 94, 121, Z), tb = 0.38;
    if (M) { const u = hsFla(107.5, 72.7, 121, Z), t = hsFla(76, 94, 107.5, 72.7), q = [[50, 0], [192, 0], [192, 1], [50, 1]]; s += K.pg(c, u.at(50, 0), u.at(192, 0), u.at(192, 1), u.at(50, 1)) + pat(u, q) + K.pg(mix(c, '#ffffff', 0.08), t.at(50, 0), t.at(192, 0), t.at(192, 1), t.at(50, 1)) + pat(t, q) + gL('M' + sP(50, 107.5, 72.7) + 'L' + sP(192, 107.5, 72.7), dkL, 1.5) + (W ? schnee(t, 50, 192, 0.72) : '') + (pan ? feld(t) : ''); }
    else if (bog) for (let i = 0; i < hb; i++) { const f = hsFla(bog[i + 1][0], bog[i + 1][1], bog[i][0], bog[i][1]), q = [[50, 0], [192, 0], [192, 1], [50, 1]], w1 = W && i > 3; s += K.pg(w1 ? '#ffffff' : mix(c, '#ffffff', i * 0.018), f.at(50, 0), f.at(192, 0), f.at(192, 1), f.at(50, 1)) + (w1 ? '' : pat(f, q)) + (pan && i === 6 ? feld(hsFla(bog[8][0], bog[8][1], bog[5][0], bog[5][1])) : ''); }
    else {
      const p = rf === 'treppe' ? [[50, 0], [185, 0], [185, 1], [50, 1]] : wa ? [[r0, 0], [r1, 0], [192, 1], [50, 1]] : rf === 'schopf' ? [[r0, 0], [r1, 0], [192, tb], [192, 1], [50, 1], [50, tb]] : [[50, 0], [192, 0], [192, 1], [50, 1]];
      s += K.pg(c, ...p.map(q => V.at(...q))) + pat(V, p) + (W ? schnee(V, r0 - (rf === 'treppe' ? 0 : 1), r1 + 1, 0.4) : '') + (pan ? feld(V) : '');
    }
    s += stLuk(K, Q, rf === 'mansard' ? hsFla(107.5, 72.7, 121, Z) : bog ? hsFla(bog[3][0], bog[3][1], bog[1][0], bog[1][1]) : V, rf);
    if (hip) s += gL('M' + sP(r1, 76, 94) + 'L' + sP(...hip[0]) + 'M' + sP(r1, 76, 94) + 'L' + sP(...hip[1]) + (wa ? 'M' + sP(r0, 76, 94) + 'L' + sP(50, 121, Z) : 'M' + sP(r0, 76, 94) + 'L' + sP(50, 93.1, 73.6)), W ? '#ffffff' : dkL, 1.2);
    s += gL('M' + sP(r0, 76, 94) + 'L' + sP(r1, 76, 94), W ? '#ffffff' : dkL, 1.8);
    if (rf === 'pagode') s += K.pg(c, [192, 121, Z], [180, 121, Z], [197, 126, 45.500]) + K.pg(shade(c, 0.8), [192, 121, Z], [192, 109, Z], [197, 126, 45.500]) + K.pg(c, [50, 121, Z], [62, 121, Z], [45, 126, 45.500]) + K.pg(shade(c, 0.8), [192, 31, Z], [192, 43, Z], [197, 26, 45.500]) + gL('M' + sP(45, 126, 45.5) + 'L' + sP(62, 121, Z) + 'L' + sP(180, 121, Z) + 'L' + sP(197, 126, 45.5) + 'L' + sP(192, 109, Z) + 'L' + sP(192, 43, Z) + 'L' + sP(197, 26, 45.5), '#d9a441', 1);
    if (rf === 'treppe') { // die Giebelwand mit ihren Stufen steht vor dem Dach
      const hl = W ? '#ffffff' : mix(w, '#ffffff', 0.5); for (let i = G.length - 1; i > 0; i--) { const a = G[i - 1], b = G[i]; if (Math.abs(a[0] - b[0]) > 0.1) s += K.gr(181, 185, b[0], a[0], hl, a[1]); else if (b[1] > a[1]) s += K.L(181, 185, a[0], i === 1 ? 48 : a[1], b[1], w); } s += gieb() + (o('win') ? rundW() : ''); }
    const reet = Q.rt === 'reet'; if (rf !== 'pagode') s += gL('M' + sP(50, 121, 40) + 'L' + sP(192, 121, 40), reet ? shade(c, 0.8) : '#e9edf0', reet ? 2.6 : 1.1) + (wa ? gL('M' + sP(192, 121, 40) + 'L' + sP(192, 31, 40), reet ? shade(c, 0.66) : '#cfd6dc', reet ? 2.6 : 1) : '');
    const gr = {sattel: [[31, Z], [76, 94], [121, Z]], mansard: [[31, Z], [44.5, 72.7], [76, 94], [107.5, 72.7], [121, Z]], tonne: bog}[rf]; if (gr) s += gL('M' + gr.map(p => sP(192, p[0], p[1])).join('L'), W ? '#ffffff' : '#fbf6ec', 1.5);
    if (rf === 'schopf') s += gL('M' + sP(192, 121, Z) + 'L' + sP(192, 93.1, 73.6) + 'L' + sP(192, 58.9, 73.6), W ? '#ffffff' : '#fbf6ec', 1.3);
  }
  if (o('tower')) s += stTurm(K, Q, vorn, id, seit);
  const zc = fl ? 85.5 : 78; if (o('chim')) s += K.box(94, 105, 66, 78, zc, 110, '#b0655a', W ? '#ffffff' : '#8c4a3d') + K.box(92.5, 106.5, 64.5, 79.5, 108, 112, '#d5cdc0', W ? '#ffffff' : '#e4ddd1');
  if (o('dormer')) {
    if (fl) s += K.box(60, 89, 114, 122, 51, 73, mix(w, '#ffffff', 0.3)) + [61, 70, 79].map(x => K.L(x + 0.4, x + 8.6, 122, 53.4, 71.6, '#fffdf6') + K.L(x + 1.5, x + 7.5, 122, 54.6, 70.4, lit ? STLIT : '#a9cfe6')).join('') + K.box(58.5, 90.5, 113, 123.5, 73, 75, c, W ? '#ffffff' : mix(c, '#ffffff', 0.25));
    else { const g = F(HSO.dormer(Q)), d = rf === 'mansard' ? 6 : -1, x = -52; s += K.pg(shade(w, 0.83), [150 + x, 110 + d, 56], [150 + x, 110 + d, 70], [150 + x, 100 + d, 70]) + K.pg(W ? '#e9f0f6' : shade(c, 0.8), [152.5 + x, 111 + d, 68], [141 + x, 111 + d, 82.5], [141 + x, 86, 82.5], [152.5 + x, 98, 68]) + stAuf([132 + x, 110 + d, 56], [0.4286, 0, 0], [0, 0, -0.4375], 482, 207, stGaub(g)); }
  }
  return s;
}
const stHund = vz => [vz ? [112, 182] : [128, 184], [104, 146]]; // Plätze der beiden Hunde auf dem Grundstück, mit Sammelstück am Tor rückt der erste auf den Weg
function stHof(K, P) {
  // Tiere, Ausbauten und Löcher kommen in klein aus dem Bild von vorn, so sieht man auch hier genau, was dort steht
  const Q = gsCtx({own: P.own || {}, wall: (PAINT.wall.find(c => c[0] === P.wall) || PAINT.wall[0])[0], roof: (PAINT.roof.find(c => c[0] === P.roof) || PAINT.roof[0])[0], st: P.st, vz: P.vz, vp: P.vp}, 'day', K.q.se, {who: 'x'}); Q.lit = false;
  const at = (X, Y, Z, k, x, y, t) => '<g transform="translate(' + sP(X, Y, Z) + ') scale(' + k + ') translate(' + -x + ' ' + -y + ')">' + t + '</g>', bild = id => stFarb((GVER[id] ? HSO : GPART)[id](Q), Q, K.lit), teil = (id, X, Y, Z, k, x, y) => at(X, Y, Z, k, x, y, bild(id)), vorn = t => stAuf([57, 114, 50], [0.3107, 0, 0], [0, 0, -0.386], 233, 212, t), dach = t => stAuf([50, 76, 94], [0.3205, 0, 0], [-0.1384, 0.4091, -0.4873], 171.5, 112, t), licht = (X, Y, Z, r) => (K.lit ? gE(stX(X, Y), stY(X, Y, Z), r, r * 0.86, 'url(#hg-stg)') : '');
  const vz = vzOk(P.vz), stueck = (r, X, Y, Z, w) => { vzPic(1); const x = stX(X, Y), y = stY(X, Y, Z); return gE(x, y, w * 0.4, w * 0.13, '#1d2a20', gO(0.2)) + '<g class="stvp">' + (K.lit && (vzTier(r) > 2 || vzNt(r)) ? gE(x, y - w * 0.45, w, w * 0.9, 'url(#hg-stg)') : '') + vzUse(r, 'x="' + gn(x - w / 2) + '" y="' + gn(y - w * 0.93) + '" width="' + gn(w) + '" height="' + gn(w) + '"') + '</g>'; };
  const VP = (P.vp || []).length ? vpList(Q).map(e => { const f = STFL[e.f], p = f ? f(e) : [...stHP(e.x, e.y), 0]; if (e.f === 'roof' && Q.rf === 'flach') p[2] = 86; if (!f && e.y > 452) p[1] = 199; return {e, p, vor: !f && p[1] > 196, hint: !f && p[0] < 60 && p[1] < 116}; }).sort((a, b) => a.p[0] + a.p[1] - b.p[0] - b.p[1]) : [], vps = l => l.map(v => stueck(v.e.r, ...v.p, 9.5)).join('');
  const o = id => !!(P.own && P.own[id]), wall = (PAINT.wall.find(c => c[0] === P.wall) || PAINT.wall[0])[2], roof = (PAINT.roof.find(c => c[0] === P.roof) || PAINT.roof[0])[2], W = K.W; let s = (o('rainbow') ? '<g transform="translate(' + sP(100, 100, 0) + ')"' + gO(K.lit ? 0.4 : 0.8) + '>' + GRB.map((c, i) => { const r = 66 - i * 2.1; return '<path d="M' + gn(-r) + ' 0A' + gn(r) + ' ' + gn(r * 1.05) + ' 0 0 1 ' + gn(r) + ' 0" fill="none" stroke="' + c + '" stroke-width="2.3"/>'; }).join('') + '</g>' : '') + K.gr(4, 196, 4, 196, o('grass') ? K.gras : W ? '#e6e9ea' : '#cbb48a');
  if (P.eig) return voStHof(K, P, s, {o, Q, teil, at, licht, stueck, VP, vz});
  if (!o('grass')) s += K.gr(24, 70, 30, 60, W ? '#dcdfe0' : '#bfa678') + K.gr(120, 170, 130, 170, W ? '#dcdfe0' : '#bfa678');
  if (o('heck')) s += heHof(K, false);
  if (o('path')) s += K.gr(102, 122, 116, 196, W ? '#d3deea' : '#d9cca9') + [[108, 122, 4], [116, 129, 4.6], [108, 137, 5], [117, 145, 4.4], [108, 153, 5], [116, 161, 5], [108, 170, 5], [117, 178, 4.6], [108, 187, 5.4], [117, 193, 4]].map(p => K.disc(p[0], p[1] + 1, 0, p[2], '#9d927c') + K.disc(p[0], p[1], 1, p[2], W ? '#ffffff' : '#eae3d5')).join('');
  if (o('castle')) s += teil('castle', 176, 14, 0, 0.3, 700, 266);
  if (o('mill')) s += teil('mill', 10, 62, 0, 0.5, 31, 306) + at(10, 62, 0, 0.5, 31, 306, stWing);
  ['tree', 'treeh', 'bird', 'owl'].forEach(id => { if (o(id)) s += teil(id, 26, 98, 0, 0.21, 130, 343); });
  s += vps(VP.filter(v => v.hint));
  if (o('walls') || o('fund')) {
    s += K.sh(55, 189, 36, 116) + K.box(53, 189, 34, 118, 0, 6, '#a9b2bc', '#cfd5db');
    if (o('walls')) {
      const mauer = GPART.walls(Q);
      if (Q.hs) s += hsHof(K, Q, o, vorn); else {
      s += K.L(57, 185, 114, 6, 50, wall) + K.R(185, 38, 114, 6, 50, wall) + K.gr(57, 185, 38, 114, '#d8c9ae', 50) + K.L(57, 185, 114, 6, 14.5, '#b9b0a2') + K.R(185, 38, 114, 6, 14.5, '#b9b0a2') + vorn(stEl(mauer, '#cbc3b5') + stEl(mauer, '#a69d8f'));
      if (o('win')) { const f = bild('win'); s += vorn(f.slice(f.lastIndexOf('</g>') + 4)) + [91, 56.5].map(y => stSeF(K, y, 0, K.lit ? STLIT : '#7fa9c6')).join(''); }
      s += stRoh(K, Q, o, t => vorn(stFarb(t, Q, K.lit)));
      if (o('door')) s += vorn(bild('door'));
      if (!o('roof')) s += stStuhl(K);
      if (o('roof')) {
        const B = GPART.roof(Q), c = Q.roof;
        s += K.pg(W ? '#e3ebf2' : shade(c, 0.9), [50, 31, 40.4], [192, 31, 40.4], [192, 76, 94], [50, 76, 94]) + K.pg(shade(wall, 0.83), [185, 38, 50], [185, 114, 50], [185, 76, 94]);
        s += stAuf([185.2, 74, 60.5], [0, -0.58, 0], [0, 0, -0.58], 0, 0, o('win') ? rundF(K.lit ? STLIT : '#8fbbd6', '#f7f3ea', '#b5ac9c') : gC(0, 0, 9, '#33272a') + gR(-10, -6, 20, 5.4, '#a8804c') + gR(-10, 0.6, 20, 5.4, '#9c7343'));
        s += K.pg(shade(c, 0.6), [185, 114, 47], [185, 121, 40.4], [192, 121, 40.4], [192, 76, 94], [185, 76, 94], [185, 76, 90]);
        s += K.pg(c, [50, 121, 40.4], [192, 121, 40.4], [192, 76, 94], [50, 76, 94]) + dach(gL([123, 134, 145, 156, 167, 178, 189, 200, 211].map(y => 'M' + gn(171.5 + (y - 112) * 0.4318) + ' ' + y + 'h443').join(''), shade(c, 0.72), 1.4, gO(0.7)) + gL([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [...Array(30)].map((_, k) => 'M' + gn(178 + (i % 2) * 7 + k * 14.6 + i * 4.75) + ' ' + (112 + i * 11) + 'l4.750 11').join('')).join(''), shade(c, 0.78), 0.9, gO(0.5)) + (W ? stFarb(stEl(B, 'M168.5 113'), Q) : gL('M171.5 112H614.5', shade(c, 0.74), 5)) + (o('solar') ? stFarb(GPART.solar(Q), Q) : '') + stFarb(bsLuken(Q), Q) + (K.lit ? bsLuken(Q, true) : '') + (W ? stEl(B, 'M240 222') : ''));
        s += gL('M' + sP(50, 121, 40) + 'L' + sP(192, 121, 40), '#e9edf0', 1.1) + gL('M' + sP(192, 31, 40.4) + 'L' + sP(192, 76, 94) + 'L' + sP(192, 121, 40.4), W ? '#ffffff' : '#fbf6ec', 1.5);
        if (W) s += vorn('<g transform="translate(0 19)">' + stEl(B, 'M231 226') + '</g>');
      }
      if (o('tower') && o('roof')) s += stTurm(K, Q, vorn);
      if (o('chim')) s += K.box(94, 105, 66, 78, 78, 110, '#b0655a', W ? '#ffffff' : '#8c4a3d') + K.box(92.5, 106.5, 64.5, 79.5, 108, 112, '#d5cdc0', W ? '#ffffff' : '#e4ddd1') + (W ? K.pg('#ffffff', [92, 79, 84], [107, 79, 84], [107, 79, 91], [100, 79, 88], [92, 79, 91]) : '');
      if (o('dormer') && o('roof')) { const g = bild('dormer'); s += K.pg(shade(wall, 0.83), [98, 109, 56], [98, 109, 70], [98, 97, 70]) + K.pg(W ? '#e9f0f6' : shade(Q.roof, 0.8), [100.5, 110, 68], [89, 110, 82.5], [89, 86, 82.5], [100.5, 98, 68]) + stAuf([80, 109, 56], [0.4286, 0, 0], [0, 0, -0.4375], 482, 207, stGaub(g)); }
      }
      if (o('boxes') && o('win')) s += vorn(bild('boxes'));
      if (o('moonfl')) s += stAuf([57, 119, 0], [0.3107, 0, 0], [0, 0, -0.386], 233, 344, bild('moonfl')) + (K.lit ? GMF.map(f => { const p = [57 + (f[0] - 233) * 0.3107, 119, (344 - f[1]) * 0.386]; return licht(...p, 4) + gC(stX(p[0], p[1]), stY(...p), 1.3, 'rgb(225,232,255)'); }).join('') : '');
      if (o('lights')) s += gL('M' + sP(50, 121, 43) + [...Array(10)].map((_, i) => { const x = 50 + i * 14.2; return 'Q' + sP(x + 7.1, 121, 34) + ' ' + sP(x + 14.2, 121, 43); }).join(''), '#374151', 0.5) + GLB.map((b, i) => { const x = 50 + (b[0] - 220) * 0.3213, z = 43 - (b[1] - 228) * 0.7 - 1.5, c = LBC[i % LBC.length]; return (i % 2 ? '' : licht(x, 121, z, 4)) + gC(stX(x, 121), stY(x, 121, z), 1, 'rgb(' + [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)).join(',') + ')'); }).join('');
    }
  }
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
  if (o('scope')) s += teil('scope', 172, 124, 0, 0.24, 566, 344);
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
