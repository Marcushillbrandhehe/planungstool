// Teile des Grundstücks. q: Jahreszeit, Farben und was sonst schon steht (q.o)
const GDOOR = '#2f6b45';
const gSlope = 'matrix(1 0 .2818 1 247 112)';
const gShadow = (x, y, rx, ry, o) => gE(x, y, rx, ry, 'url(#hg-sh)', gO(o == null ? 1 : o));
// Rundes Fenster im Giebel (v41g): flach um 0|0 gezeichnet, erst rGieb legt es in die Wand.
// Der Rahmen steht etwas vor, die Scheibe sitzt dahinter in der Leibung. g Glas, r Rahmen, u Kante im Schatten, n nur das Licht in der Scheibe
const rundF = (g, r, u, n) => (n ? '' : gC(-1.3, 0.6, 11, u) + gC(0, 0, 11, r) + gC(0, 0, 8.5, u)) + gC(0.6, 0, 7.9, g) +
  (n ? '' : gP('M-4.4 6L2.8-7.5A7.9 7.9 0 0 1 6-5.7L-1 7.6A7.9 7.9 0 0 1-4.4 6Z', '#fff', gO(0.32))) + gL('M.6-7.9V7.9M-7.3 0H8.5', n || r, 1.8);
// Bild von vorn: die Giebelwand läuft nach hinten. Mitte und Größe so, dass das Fenster unter der Dachkante bleibt
const RUGI = [257.8, 196], rGieb = t => '<g class="gs-rund" transform="matrix(.82 .185 0 1.06 ' + RUGI[0] + ' ' + RUGI[1] + ')">' + t + '</g>';
// --- Kahler Baum im Winter (2026-12-24): knorrige Äste, die sich nach außen verjüngen, feine Zweige und Schnee, der nur dort liegt, wo ein Ast flach genug ist.
// Ein Ast ist [x, y, Winkel, Länge, Dicke]. e Umriss der Krone [x, y, halbe Breite, halbe Höhe], f feinste Dicke, die noch gezeichnet wird.
// Heraus kommen fertige Pfade: h Holz, d Schattenseite, l Lichtseite, z Zweige nach Dicke, sb und s Schnee mit bläulicher Unterseite, r Reif, p Stellen für Äpfel
// Punkte als kurzer Pfad: nach dem ersten nur noch die Abstände, in Zehnteln gerundet, ohne dass sich Fehler aufsummieren
const baZ = v => (v < 0 ? '-' : ' ') + String(Math.abs(v) / 10).replace(/^0\./, '.'), baR = v => Math.round(v * 10), baWeg = L => { let X = baR(L[0][0]), Y = baR(L[0][1]), d = 'M' + X / 10 + ' ' + Y / 10 + 'l'; for (let i = 1; i < L.length; i++) { const x = baR(L[i][0]), y = baR(L[i][1]); d += baZ(x - X) + baZ(y - Y); X = x; Y = y; } return d; };
function baAst(A, e, seed, f) {
  const r = gRnd(seed), o = {h: '', d: '', l: '', z: {}, sb: '', s: '', g: '', r: '', p: []}, up = -Math.PI / 2, wi = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const drin = (x, y) => ((x - e[0]) / e[2]) ** 2 + ((y - e[1]) / e[3]) ** 2;
  const go = (x, y, a, l, w, dep) => {
    const n = Math.max(2, Math.round(l / (w > 3 ? 6 : 4.4))), st = l / n, P = [[x, y, a, dep ? w : w * 1.5]], K = [], a0 = a; let sd = r() < 0.5 ? -1 : 1, kn = 0;
    for (let i = 1; i <= n; i++) {
      kn = kn * 0.5 + (r() - 0.5) * (dep ? 0.34 : 0.24); a += kn + wi(a0, a) * 0.12 - wi(a, up) * (dep > 2 ? 0.05 : 0.02); x += Math.cos(a) * st; y += Math.sin(a) * st; const t = i / n, b = w * (dep ? 1 - 0.42 * t : 1 - 0.44 * t + 0.5 * Math.pow(1 - t, 5)); P.push([x, y, a, b]);
      if (i < n && t > (dep ? 0.18 : 0.34) && r() < (dep ? 0.62 : 0.5)) { K.push([x, y, a + sd * (0.55 + r() * 0.5), l * (0.44 + r() * 0.3) * (1.12 - t * 0.4), b * (0.42 + r() * 0.2)]); sd = -sd; }
      if (drin(x, y) > (dep > 1 ? 1 : 1.16)) break;
    }
    const E = P[P.length - 1]; const m0 = P.length - 1; if (drin(E[0], E[1]) > (dep > 1 ? 1 : 1.08)) P.forEach((p, i) => { p[3] *= 1 - 0.78 * Math.pow(i / m0, 1.6); }); // am Rand der Krone läuft jeder Ast spitz aus
    else { const g = 0.2 + r() * 0.26; K.push([E[0], E[1], E[2] - g, l * (0.56 + r() * 0.2), E[3] * 0.88], [E[0], E[1], E[2] + g + r() * 0.2, l * (0.46 + r() * 0.24), E[3] * 0.72]); }
    // Holz: dicke Äste als Fläche, die zur Spitze hin schmaler wird, Zweige als Linie
    const sei = (k, q) => P.map(p => [p[0] - Math.sin(p[2]) * p[3] * k + (q || 0), p[1] + Math.cos(p[2]) * p[3] * k]), li = baWeg;
    if (w > 2) {
      o.h += li(sei(0.5).concat(sei(-0.5).reverse())) + 'Z'; if (w > 2.6) { const ob = Math.cos(a0) > 0 ? 1 : -1; o.d += (ob > 0 ? li(sei(0.5).concat(sei(0.12).reverse())) : li(sei(-0.12).concat(sei(-0.5).reverse()))) + 'Z'; if (Math.abs(Math.cos(a0)) < 0.8) o.l += li(sei(Math.cos(a0) > 0 ? 0.3 : 0.24)); }
    } else { const k = w > 1.4 ? 1.5 : w > 0.95 ? 1.05 : w > 0.66 ? 0.75 : 0.5; o.z[k] = (o.z[k] || '') + li(P); if (dep > 2 && w > 0.6 && E[1] > e[1] - 26) o.p.push([E[0], E[1]]); }
    // Schnee: Läufe über flache Stellen, oben gewölbt, an den Enden dünn
    let L = []; const zu = () => {
      if (L.length > 1) { if (L[0][0] > L[L.length - 1][0]) L.reverse(); const m = L.length - 1, ob = [], un = []; L.forEach((p, i) => { const c = Math.sin(Math.PI * (0.12 + 0.76 * i / m)), t = Math.min(4.6, 0.8 + p[3] * 0.5) * (0.55 + 0.45 * Math.abs(Math.cos(p[2]))) * c * (0.82 + r() * 0.36), y = p[1] - p[3] * 0.42; un.push([p[0], y + Math.min(1.5, p[3] * 0.26)]); ob.push([p[0], y - t]); });
        const g = (A, B, v) => { const R = [A[0]]; for (let i = 1; i <= m; i++) R.push([(A[i - 1][0] * 3 + A[i][0]) / 4, (A[i - 1][1] * 3 + A[i][1]) / 4], [(A[i - 1][0] + A[i][0] * 3) / 4, (A[i - 1][1] + A[i][1] * 3) / 4]); R.push(A[m], ...B.slice().reverse()); return baWeg(R.map(p => [p[0], p[1] + v])) + 'Z'; }; // Ecken einmal abgeschnitten, dann wirkt der Schnee weich
        o.s += g(ob, un, 0); if (w > 1.6) o.sb += g(ob, un, 1); }
      L = [];
    };
    P.forEach(p => { const c = Math.abs(Math.cos(p[2])); if (w > 0.85 && c > 0.4 && r() < 0.6 + c * 0.42) L.push(p); else zu(); }); zu(); if (w <= 0.85 && w > 0.5 && r() < 0.5) o.r += li(P.map(p => [p[0], p[1] - 0.4]));
    if (dep < 7) K.forEach(k => { if (k[4] > f && k[3] > 3.4) { if (w > 3.4 && k[4] > 1.6 && Math.abs(Math.cos(k[2])) > 0.5 && r() < 0.6) { const b = Math.min(3, k[4] * 0.66), v = Math.sign(Math.cos(k[2])); o.g += gBlob(k[0] + v * (w * 0.42 + b * 0.4), k[1] - k[4] * 0.5 - b * 0.15, b, b * 0.6, 7, Math.floor(r() * 900)); } go(k[0], k[1], k[2], k[3], k[4], dep + 1); } });
  };
  A.forEach(k => go(k[0], k[1], k[2], k[3], k[4], 0)); return o;
}
const baBild = (o, c) => Object.keys(o.z).sort((a, b) => a - b).map(k => gL(o.z[k], +k < 0.8 ? c[3] : c[0], k)).join('') + gP(o.h, c[0]) + gP(o.d, c[1], gO(0.75)) + gL(o.l, c[2], 0.9, gO(0.7)) + gL(o.r, '#ffffff', 0.55, gO(0.85)) + gP(o.sb, '#b7cade') + gP(o.s, '#ffffff') + gP(o.g, '#ffffff');
const baC = {}; // gezeichnet wird jeder Baum nur einmal, danach liegt er fertig bereit
// Der Apfelbaum am Haus. Der Ast mit dem Vogelhaus und der Eule bleibt, wo er in den anderen Jahreszeiten ist
function baApfel(q) {
  const arm = q.o('bird') || q.o('owl'), k = 'a' + (arm ? 1 : 0); if (baC[k]) return baC[k];
  const H = ['#6a5143', '#3f2f29', '#a58a74', '#7d675a'], B = ['#8d8286', '#7b7177', '#a39a9c', '#9a9094'], e = [127, 218, 77, 62];
  const hin = baAst([[122, 272, -2.3, 60, 5.6], [128, 266, -1.8, 66, 6.2], [131, 266, -1.25, 66, 6.2], [136, 272, -0.78, 58, 5.4]], [127, 214, 70, 56], 77, 0.42), vor = baAst([[121, 286, -2.5, 58, 7.6], [123, 284, -2.06, 62, 9.4], [128, 282, -1.64, 60, 10], [133, 284, -1.12, 62, 9], [136, 288, -0.78, 52, 6.6]], e, 29, 0.4);
  let s = gP('M112 346C96 348 62 352 26 350C58 344 92 341 118 342Z', '#8ea6c2', gO(0.3)) + baBild(hin, B);
  // Stamm: Wurzelanläufe, Rinde mit Furchen, links im Schatten
  const st = 'M103 346.500C111 342 115.600 333 116.600 318C117.600 303 116 288 114.800 284L118 276L128 272L138 276L142.600 284C139.800 287 138.800 302 140.400 316C141.800 330 146 339 156.500 345.500C148 344.600 143 345.400 138.500 348.400C133 345.600 128 346 123 348.600C117 345.400 110 345.200 103 346.500Z';
  s += gP(st, H[0]) + gP('M103 346.500C111 342 115.600 333 116.600 318C117.600 303 116 288 114.800 284L120 276C122.200 286 122 300 122.800 318C123.400 332 121 341 116 345.600C111 345.200 107 345.600 103 346.500Z', H[1], gO(0.62)) + gP('M139 277L142.600 284C139.800 291 138.800 302 140.400 316C141.800 330 146 339 156.500 345.500C146 343 139.600 334 137.400 318C135.800 302 137 288 139 277Z', H[2], gO(0.5));
  s += baBild(vor, H); const r = gRnd(12); let d = '', l = '', m = '';
  for (let i = 0; i < 42; i++) { const u = 0.06 + r() * 0.88, y = 282 + r() * 56, v = 6 + r() * 15, x = t => { const f = Math.max(0, (t - 318) / 28), a = 116.800 - f * f * 11, b = 140 + f * f * 13; return a + (b - a) * u; }, w = (r() - 0.5) * 2.6, g = 'M' + gn(x(y)) + ' ' + gn(y) + 'Q' + gn(x(y + v / 2) + w) + ' ' + gn(y + v / 2) + ' ' + gn(x(Math.min(345, y + v))) + ' ' + gn(Math.min(345, y + v)); if (i % 3 === 0) l += g; else if (i % 3 === 1) d += g; else m += g; }
  s += gL(d, H[1], 1.3, gO(0.75)) + gL(m, H[1], 0.7, gO(0.8)) + gL(l, H[2], 0.8, gO(0.65)) + gE(130.500, 303, 3.6, 5, H[1], gO(0.85)) + gE(130.900, 303.400, 2, 3.2, '#2b201c') + gL('M126 303c-.6-7 9.400-7.600 9.400 0c0 7.400-9.600 7.200-9.400 0', H[2], 0.8, gO(0.6));
  if (arm) s += gP('M129 287.600C142 271 166 254.600 197.400 241.400L198.600 244.400C172 256.600 150 271.600 136 290.600Z', H[0]) + gP('M133 290C147 271 171 256 198.400 243.800L198.600 244.900C173 257.400 151 272.600 136.600 290.800Z', H[1], gO(0.7)) + gL('M176 253.600c4 2.600 7 6.600 8 11M158 264.400c-1-5 0-10 3-14M189 247.200c3-.6 7 .2 10 2.200', H[0], 1.1) + gP('M137 279C148 267 170 254 197.600 241.800L198 240.200C190 240.400 186 244 178 246.600C168 250.600 160 256.600 152 261.600C146 266 140 271.600 137 279Z', '#b7cade') + gP('M138 277.400C149 265.600 170 253 197.600 241L197.800 239.400C190 239.600 186 243 178 245.600C168 249.600 160 255.600 152 260.600C146 265 141 270.400 138 277.400Z', '#fff');
  // Vom Herbst sind ein paar verschrumpelte Äpfel übrig
  [[68, 236], [92, 218], [110, 240], [150, 226], [172, 212], [60, 214]].map(t => vor.p.reduce((a, p) => (Math.hypot(p[0] - t[0], p[1] - t[1]) < Math.hypot(a[0] - t[0], a[1] - t[1]) ? p : a), vor.p[0])).filter((p, i, a) => p && a.indexOf(p) === i).forEach((p, i) => {
    const g = 3.1 + (i % 3) * 0.35, y = p[1] + 4.4 + g; s += gL('M' + gn(p[0]) + ' ' + gn(p[1]) + 'q.8 2.400 0 5', '#4a382f', 0.8) + gE(p[0], y, g, g * 0.94, '#8f2a26') + gE(p[0] + 0.6, y - 0.3, g * 0.74, g * 0.72, '#b83a30') + gL('M' + gn(p[0] - g * 0.5) + ' ' + gn(y + 0.4) + 'q.6 1.400 1.600 1.800', '#6e1d1c', 0.6) + gP('M' + gn(p[0] - g * 0.8) + ' ' + gn(y - g * 0.55) + 'Q' + gn(p[0] - g * 0.6) + ' ' + gn(y - g * 1.3) + ' ' + gn(p[0]) + ' ' + gn(y - g * 1.3) + 'T' + gn(p[0] + g * 0.8) + ' ' + gn(y - g * 0.55) + 'Q' + gn(p[0]) + ' ' + gn(y - g * 0.85) + ' ' + gn(p[0] - g * 0.8) + ' ' + gn(y - g * 0.55) + 'Z', '#fff');
  });
  // Die Wehe am Fuß
  s += gP('M94 349.500C99 344 107 342.600 113 343.600C119 341.400 123 344.600 128 345.400C133 342.400 140 343 145 343.400C153 342 162 345 167 349.500C154 354.600 108 355 94 349.500Z', '#c3d3e4') + gP('M96 348.600C101 343.600 108 342.400 113.600 343.800C119 342.200 123 345.600 128 346.400C133 343.600 140 343.600 145 344C153 342.800 160 345 164.500 348.600C152 352.600 110 352.800 96 348.600Z', '#fff');
  return (baC[k] = s);
}
// Große Bäume neben dem Grundstück, x y Fuß des Stamms, h Höhe
function baRand(x, y, h, seed) {
  const k = 'r' + seed; if (!baC[k]) {
    const o = baAst([[-3, -74, -2.5, 40, 6], [-2, -80, -2.02, 46, 8], [0, -82, -1.52, 48, 8], [3, -78, -1.02, 45, 7.4], [4, -72, -0.56, 38, 5.6]], [0, -126, 68, 62], seed * 13 + 4, 0.5), H = ['#75655c', '#51453f', '#a3958b', '#877a73'];
    baC[k] = gP('M-15 0C-8-6-6.600-24-7.200-44C-7.600-58-8-68-7.600-80H8C7-66 6.600-54 7-42C7.600-22 9-6 17 0C9-1.400 5-1 1 1C-4-1.600-9-1.400-15 0Z', H[0]) + gP('M-15 0C-8-6-6.600-24-7.200-44C-7.600-58-8-68-7.600-80H-3C-3.400-54-2-30-3.400-14C-4.400-6-8-2-15 0Z', H[1], gO(0.6)) + gL('M-1-70c1 12-1 20 .6 32M3-52c-1 12 1 20 .6 30M0-28c1 8 .6 14 2 22', H[1], 1.1, gO(0.7)) + baBild(o, H) + gP('M-6.900-46C-6-34-6.400-18-10-6C-5-12-4.200-26-4.800-46Z', '#fff', gO(0.9)) + gP('M-22 2C-14-5-6-3.600 0-2.400C8-5 18-4 25 2C12 5-10 5-22 2Z', '#fff');
  }
  return '<g transform="translate(' + gn(x) + ' ' + gn(y) + ') scale(' + Math.round(h / 190 * 1000) / 1000 + ')">' + baC[k] + '</g>';
}
const GPART = {
  soil(q) {
    let s = gP('M0 452L62 314H738L800 452Z', 'url(#hg-soil)');
    s += gL('M352 452C356 410 372 372 392 344M428 452C424 410 424 376 432 344', '#b79a68', 7, gO(0.35)) + gL('M352 452C356 410 372 372 392 344M428 452C424 410 424 376 432 344', '#fff', 1.4, gO(0.35) + ' stroke-dasharray="2 6"');
    const r = gRnd(5); let a = '', b = '';
    for (let i = 0; i < 46; i++) { const y = 322 + r() * 124, w = 1.6 + r() * 2.8, x = 60 + r() * 680; a += 'M' + gn(x - w) + ' ' + gn(y) + 'a' + gn(w) + ' ' + gn(w * 0.6) + ' 0 1 0 ' + gn(w * 2) + ' 0a' + gn(w) + ' ' + gn(w * 0.6) + ' 0 1 0 ' + gn(-w * 2) + ' 0'; if (i % 3 === 0) b += 'M' + gn(x) + ' ' + gn(y + 6) + 'q6-3 13 0'; }
    s += gP(a, '#c0a473') + gL(b, '#c3a675', 1.6, gO(0.8));
    if (q.win) { let p = '', u = ''; for (let i = 0; i < 20; i++) { const y = 324 + (i * 0.6 + r() * 8) / 20 * 118, x = 74 + r() * 652, w = 26 + r() * 52, h = 3.4 + r() * 4 + (y - 320) / 34; p += gFlat(x, y, w, h, i + 5) + gFlat(x + w * 0.5, y + h * 0.5, w * 0.6, h * 0.7, i + 50); u += gFlat(x, y + 1.8, w, h, i + 5) + gFlat(x + w * 0.5, y + h * 0.5 + 1.8, w * 0.6, h * 0.7, i + 50); } s += gP(u, '#b9a884', gO(0.8)) + gP(p, '#fbfdff'); }
    return s;
  },
  grass(q) {
    const c = q.c, W = q.win, r = gRnd(23);
    let s = gP('M0 452L62 314H738L800 452Z', 'url(#hg-lawn)'), st = '';
    if (!W) { for (let i = 0; i < 10; i += 2) { const b = x => gn(400 + (x - 400) * 0.845); st += 'M' + i * 80 + ' 452L' + b(i * 80) + ' 314H' + b(i * 80 + 80) + 'L' + (i * 80 + 80) + ' 452Z'; } s += gP(st, '#fff', gO({spring: 0.1, summer: 0.13, autumn: 0.07}[q.se])); }
    s += gE(620, 372, 250, 84, 'url(#hg-sun)', gO(W ? 0.16 : 0.7));
    let t = '';
    const tufts = [[36, 420], [104, 432], [206, 440], [262, 424], [300, 344], [344, 420], [456, 438], [498, 404], [586, 430], [640, 422], [714, 436], [762, 418], [570, 346], [90, 352], [232, 350], [724, 352], [54, 366], [470, 352]];
    tufts.forEach((p, i) => { const k = 0.8 + (p[1] - 340) / 260; t += 'M' + p[0] + ' ' + p[1] + 'q' + gn(-1 * k) + ' ' + gn(-6 * k) + ' ' + gn(-4 * k) + ' ' + gn(-8 * k) + 'M' + (p[0] + 2) + ' ' + p[1] + 'q0 ' + gn(-6 * k) + ' ' + (i % 2 ? gn(1.6 * k) : gn(-0.6 * k)) + ' ' + gn(-11 * k) + 'M' + (p[0] + 4) + ' ' + p[1] + 'q' + gn(1 * k) + ' ' + gn(-5 * k) + ' ' + gn(5 * k) + ' ' + gn(-8 * k); });
    s += gL(t, c.tuft, 1.7, gO(W ? 0.85 : 0.8));
    if (q.se === 'spring') { let a = '', b = '', v = ''; for (let i = 0; i < 40; i++) { const y = 326 + r() * 116, x = 50 + r() * 700, z = 1.3 + (y - 326) / 110; if (i % 4 === 3) v += gBlob(x, y, z * 1.1, z, 4, i); else { a += gBlob(x, y, z * 1.25, z, 5, i); b += 'M' + gn(x) + ' ' + gn(y) + 'h.01'; } } s += gP(a, '#fff') + gL(b, '#f6c22d', 1.7) + gP(v, '#f7d54a'); }
    if (q.se === 'summer') { let a = ''; for (let i = 0; i < 20; i++) { const y = 326 + r() * 116; a += gBlob(50 + r() * 700, y, 1.2 + (y - 326) / 130, 1.1 + (y - 326) / 150, 5, i); } s += gP(a, '#fff', gO(0.85)); }
    if (q.se === 'autumn') ['#c9551f', '#e58c2e', '#f2b93f', '#a8421c'].forEach((f, i) => { s += gP(gLeaves(300, 398, 330, 52, 12, 60 + i, 4) + gLeaves(140, 350, 120, 20, 9, 80 + i, 3.6) + gLeaves(600, 380, 160, 60, 7, 90 + i, 3.6), f); });
    if (W) {
      s += gP('M20 408C120 392 180 412 300 402S520 390 620 404S740 396 780 408L800 452H0Z', '#dbe7f3', gO(0.55)) + gP('M70 330C190 322 300 336 420 328S640 322 730 330L740 340C600 350 500 338 380 346S160 342 60 344Z', '#dbe7f3', gO(0.5));
      let g = ''; for (let i = 0; i < 26; i++) { const x = 40 + r() * 720, y = 326 + r() * 118, z = 1.4 + r() * 1.6; g += 'M' + gn(x) + ' ' + gn(y - z * 1.6) + 'l' + gn(z * 0.4) + ' ' + gn(z * 1.2) + ' ' + gn(z * 1.2) + ' ' + gn(z * 0.4) + ' ' + gn(-z * 1.2) + ' ' + gn(z * 0.4) + ' ' + gn(-z * 0.4) + ' ' + gn(z * 1.2) + ' ' + gn(-z * 0.4) + ' ' + gn(-z * 1.2) + ' ' + gn(-z * 1.2) + ' ' + gn(-z * 0.4) + ' ' + gn(z * 1.2) + ' ' + gn(-z * 0.4) + 'z'; }
      s += gP(g, '#b9d4ee', gO(0.9));
      // Spuren im Schnee
      let f = ''; for (let i = 0; i < 9; i++) { const y = 440 - i * 11, k = 1 - i * 0.045, x = 330 + i * 5 + (i % 2 ? 9 : 0) * k; f += 'M' + gn(x) + ' ' + gn(y) + 'a' + gn(4 * k) + ' ' + gn(2 * k) + ' 0 1 0 ' + gn(8 * k) + ' 0a' + gn(4 * k) + ' ' + gn(2 * k) + ' 0 1 0 ' + gn(-8 * k) + ' 0'; } s += gP(f, '#b8cbe0', gO(0.75));
    }
    return s;
  },
  plan() { // abgestecktes Baugrundstück ohne Zaun
    let s = gL('M4 440L66 312H734L796 440', '#fff', 2, ' stroke-dasharray="9 8"' + gO(0.95)) + gL('M4 440H340M460 440H796', '#fff', 2, ' stroke-dasharray="9 8"' + gO(0.95));
    [[66, 318, 0.7], [220, 318, 0.7], [580, 318, 0.7], [734, 318, 0.7], [36, 380, 0.85], [764, 380, 0.85], [4, 446, 1], [170, 446, 1], [340, 446, 1], [460, 446, 1], [630, 446, 1], [796, 446, 1]].forEach(p => { s += gR(p[0] - 2.6 * p[2], p[1] - 18 * p[2], 5.2 * p[2], 20 * p[2], '#a8743f', ' rx="1"') + gR(p[0] - 2.6 * p[2], p[1] - 18 * p[2], 5.2 * p[2], 5 * p[2], '#d9534a', ' rx="1"'); });
    return s;
  },
  fenceB(q) { // hinterer Zaun und Seiten
    const f = q.win ? '#efe8da' : '#fbf8f0', e = '#d8cfbd'; let d = '', c = '';
    for (let x = 64; x <= 736; x += 11) { d += 'M' + x + ' 317v-20l2.6-4 2.6 4v20z'; if (q.win) c += 'M' + (x - 0.6) + ' 297l3.2-5 3.2 5q-3.2-2.4-6.4 0z'; }
    let s = gR(62, 301, 676, 2.6, e) + gR(62, 310, 676, 2.6, e) + gP(d, f) + (c ? gP(c, '#fff') : '');
    [[0, 452, 62, 316], [800, 452, 738, 316]].forEach((l, k) => {
      const at = t => [l[0] + (l[2] - l[0]) * t, l[1] + (l[3] - l[1]) * t, 1 - 0.46 * t], a = at(0), b = at(1), g = (o, w, v) => gP('M' + gn(a[0]) + ' ' + gn(a[1] - v) + 'L' + gn(b[0]) + ' ' + gn(b[1] - o * 0.54) + 'v' + gn(w * 0.6) + 'L' + gn(a[0]) + ' ' + gn(a[1] - v + w) + 'Z', e);
      let p = '', sh = '', cp = ''; s += g(30, 5, 20.6) + g(13, 5, 10);
      for (let i = 1; i <= 15; i++) { const t = 1 - Math.pow(1 - i / 16, 1.18), v = at(t), z = v[2], w = 4.6 * z, h = (25 + 11 * t) * z; p += 'M' + gn(v[0] - w / 2) + ' ' + gn(v[1]) + 'v' + gn(-h) + 'l' + gn(w / 2) + ' ' + gn(-5 * z) + ' ' + gn(w / 2) + ' ' + gn(5 * z) + 'v' + gn(h) + 'z'; sh += 'M' + gn(v[0] - w / 2) + ' ' + gn(v[1]) + 'v' + gn(-h) + 'l' + gn(w * 0.4) + ' ' + gn(-4 * z) + 'v' + gn(h + 4 * z) + 'z'; if (q.win) cp += 'M' + gn(v[0] - w / 2 - 0.6) + ' ' + gn(v[1] - h + 0.6) + 'l' + gn(w / 2 + 0.6) + ' ' + gn(-6.6 * z) + ' ' + gn(w / 2 + 0.6) + ' ' + gn(6.6 * z) + 'z'; }
      s += gP(p, k ? shade(f, 0.97) : f) + gP(sh, '#b9ae98', gO(0.4)) + (cp ? gP(cp, '#fff') : '');
    });
    return s;
  },
  fence(q) {
    const W = q.win, f = W ? '#efe8da' : '#fdfbf5', e = '#dcd4c3'; let d = '', sh = '', c = '', s = '';
    const row = (x0, n) => { for (let i = 0; i < n; i++) { const x = x0 + i * 14.6; d += 'M' + gn(x) + ' 452v-23l4.4-7 4.4 7v23z'; sh += 'M' + gn(x) + ' 452v-23l2.2-3.5v26.5z'; if (W) c += 'M' + gn(x - 0.8) + ' 430l5.2-8.6 5.2 8.6q-2.4-3-5.2-1.4t-5.2 1.4z'; } };
    row(3, 23); row(466, 23);
    s += gP('M0 454H345V458H0ZM455 454H800V458H455Z', '#000', gO(0.1));
    s += gR(0, 431.4, 345, 4.8, e) + gR(0, 442, 345, 4.8, e) + gR(455, 431.4, 345, 4.8, e) + gR(455, 442, 345, 4.8, e) + gP(d, f, ' stroke="#cfc6b3" stroke-width=".7"') + gP(sh, '#b9ae98', gO(0.3));
    if (c) s += gP(c, '#fff');
    // offenes Tor
    const gate = m => { let g = ''; for (let i = 0; i < 4; i++) { const t = i / 3.4, x = 355 + 15 * t, y = 452 - 22 * t, z = 1 - 0.16 * t; g += 'M' + gn(x) + ' ' + gn(y) + 'v' + gn(-33 * z) + 'l2-4.6 2 4.6v' + gn(33 * z) + 'z'; } g = gP('M355 424L373 401v4.6L355 429ZM355 441L373 416v4.6L355 446Z', e) + gP(g, f, ' stroke="#cfc6b3" stroke-width=".6"'); return m ? '<g transform="matrix(-1 0 0 1 800 0)">' + g + '</g>' : g; };
    s += gate(0) + gate(1);
    [345, 445].forEach(x => { s += gR(x, 404, 10, 50, f, ' rx="1.4" stroke="#cfc6b3" stroke-width=".8"') + gR(x, 404, 3.4, 50, '#b9ae98', gO(0.32)) + gR(x - 1.6, 401, 13.2, 4.4, f, ' rx="1.6" stroke="#cfc6b3" stroke-width=".8"') + (W ? gSnow(x - 1.8, x + 11.8, 402, 5, x) : gC(x + 5, 397.5, 4.2, f, ' stroke="#cfc6b3" stroke-width=".8"')); });
    return s;
  },
  hedge(q) {
    const c = q.c.hedge, W = q.win, r = gRnd(8); let top = 'M604 340', b = '';
    const pts = []; for (let x = 604; x <= 748; x += 16) pts.push([x, 280 + (r() - 0.5) * 5]);
    top += 'Q600 312 ' + gn(pts[0][0]) + ' ' + gn(pts[0][1] + 6); pts.slice(1).forEach(p => { top += 'A10.4 10.4 0 0 1 ' + gn(p[0]) + ' ' + gn(p[1]); }); top += 'Q754 312 750 340Z';
    pts.slice(0, -1).forEach((p, i) => { b += gBlob(p[0] + 9, p[1] + 2 + (i % 2), 9, 5.4, 7, i + 40); });
    let s = gShadow(660, 342, 104, 11, 1) + gP(top, 'url(#hg-hedge)') + (W ? '' : gP(b, c[2], gO(0.7)));
    s += gP(gLeaves(676, 312, 66, 24, 46, 3, 3.4), c[2], gO(0.55)) + gP(gLeaves(676, 318, 66, 20, 40, 4, 3.4), c[1], gO(0.55));
    if (q.se === 'spring') s += gP([...Array(24)].map((_, i) => gBlob(612 + r() * 130, 284 + r() * 46, 2.3, 2.1, 5, i)).join(''), '#fff', gO(0.92));
    if (q.se === 'autumn') s += gP(gLeaves(676, 306, 68, 24, 26, 14, 3.6), '#e2a53a', gO(0.9)) + gP(gLeaves(690, 310, 56, 24, 15, 15, 3.6), '#c8602a', gO(0.9));
    if (W) s += gP(gCap(602, 752, 288, 15, 7), 'url(#hg-snow)') + gP(gLeaves(676, 318, 62, 16, 12, 5, 3), '#fff', gO(0.75));
    return s;
  },
  fund(q) {
    let s = gP('M300 343L222 327L128 338Q122 344 140 350L230 361L300 352Z', 'url(#hg-shl)', gO(q.o('walls') ? 0.75 : 0.35)) + gShadow(410, 343, 142, 8, 0.85) + gP('M284 326L222 312V326L284 341Z', '#838d98') + gP('M284 326H536V341H284Z', '#a9b2bc') + gP('M284 326L222 312H474L536 326Z', '#cfd5db');
    s += gL('M284 333.5H536M306 326v7.5M340 326v7.5M374 326v7.5M446 326v7.5M480 326v7.5M514 326v7.5M322 333.5v7.5M356 333.5v7.5M392 333.5v7.5M430 333.5v7.5M464 333.5v7.5M498 333.5v7.5', '#8b96a2', 0.9, gO(0.8)) + gL('M284 326H536', '#e6eaee', 1.6);
    if (!q.o('walls')) { s += gL('M296 323L240 310.6H470L526 323Z', '#aab3bc', 1.2, ' stroke-dasharray="5 4"'); if (q.win) s += gP('M300 322C290 316 262 316 252 313L330 313C350 316 372 314 392 318S360 324 300 322ZM410 324C420 318 450 320 470 315L500 320C514 324 470 325 410 324Z', '#fff', gO(0.9)); }
    else if (q.win) s += gSnow(288, 380, 340.5, 3.6, 3) + gSnow(442, 532, 340.5, 3.6, 4);
    return s;
  },
  walls(q) {
    const w = q.wall, roof = q.o('roof'), d1 = shade(w, 0.74);
    let s = '';
    if (!roof) s += gP('M292 212H528L466 198H230Z', shade(w, 0.5)) + gP('M298 212H522L462 199.4H238Z', shade(w, 0.4), gO(0.55));
    s += gP(roof ? 'M292 326V212L261 119L230 198V312Z' : 'M292 326V212L230 198V312Z', 'url(#hg-wallS)') + gP('M292 212H528V326H292Z', 'url(#hg-wallF)');
    // Sockel aus Feldsteinen
    s += gP('M292 304L230 291V312L292 326Z', '#8e867b') + gP('M292 304H528V326H292Z', '#b9b0a2');
    const r = gRnd(3); let a = '', b = '';
    for (let j = 0; j < 2; j++) for (let x = 292 + (j ? -4 : 0); x < 526;) { const z = 13 + r() * 9, x0 = Math.max(293, x), x1 = Math.min(527, x + z - 1.6); if (x1 - x0 > 3) (r() < 0.5 ? (a += 'M' + gn(x0 + 1.5) + ' ' + (305.4 + j * 10.6) + 'H' + gn(x1 - 1.5) + 'q1.5 0 1.5 2v4.6q0 2-1.5 2H' + gn(x0 + 1.5) + 'q-1.5 0-1.5-2v-4.6q0-2 1.5-2z') : (b += 'M' + gn(x0 + 1.5) + ' ' + (305.4 + j * 10.6) + 'H' + gn(x1 - 1.5) + 'q1.5 0 1.5 2v4.6q0 2-1.5 2H' + gn(x0 + 1.5) + 'q-1.5 0-1.5-2v-4.6q0-2 1.5-2z')); x += z; }
    s += gP(a, '#cbc3b5') + gP(b, '#a69d8f') + gL('M292 304H528', '#ddd6c9', 1.3) + gL('M292 304L230 291', '#a39b8f', 1.1);
    s += gL('M292 212V326', shade(w, 1.08), 1.4, gO(0.8)) + gL('M528 212V326', d1, 1, gO(0.6));
    if (!roof) s += gP('M288 208H532V214H288Z', '#c79a62') + gP('M288 208L226 194V200L288 214Z', '#94703f') + gP('M288 208L226 194H470L532 208Z', '#dcb47c', gO(0.0)) + gL('M288 208H532', '#e2bd87', 1.4) + (q.win ? gSnow(290, 530, 209, 4.4, 6) : '');
    else s += gP('M292 212H528V244H292Z', 'url(#hg-eave)') + gP('M292 212L261 119L230 198L230 210L261 134L292 226Z', '#000', gO(0.16));
    return s;
  },
  win(q) {
    const w = q.wall, W = q.win, sh = q.ldc; let s = '';
    if (q.o('roof') && hsGie(q)) s += hsRund(q);
    s += gP('M243 234L277 241.6V285L243 276.6Z', '#efe9dd') + gP('M246.6 238.6L273.4 244.6V280.2L246.6 273.4Z', 'url(#hg-glassS)') + gL('M260 241.6V276.8M246.6 256L273.4 262.4', '#efe9dd', 2.2) + gP('M240.6 276.4L279.6 285.6V289L240.6 279.6Z', '#cfc7b8');
    [319, 455].forEach((x, i) => {
      if (sh) [x - 13.4, x + 47.4].forEach(a => { s += gR(a, 240, 12, 49, sh, ' rx="1.2"') + gL('M' + gn(a + 2.4) + ' 246h7.2M' + gn(a + 2.4) + ' 250h7.2M' + gn(a + 2.4) + ' 254h7.2M' + gn(a + 2.4) + ' 258h7.2M' + gn(a + 2.4) + ' 268h7.2M' + gn(a + 2.4) + ' 272h7.2M' + gn(a + 2.4) + ' 276h7.2M' + gn(a + 2.4) + ' 280h7.2', shade(sh, 0.72), 1.3) + gR(a, 240, 1.6, 49, '#fff', gO(0.22)); });
      s += gR(x - 2, 238, 50, 52, '#fffdf8', ' rx="2" stroke="' + shade(w, 0.68) + '" stroke-width="1"') + gR(x + 2, 242, 42, 44, 'url(#hg-glass)');
      s += gP('M' + (x + 2) + ' 242h12q-1 17-12 24zM' + (x + 44) + ' 242h-12q1 17 12 24z', '#fff7e4', gO(0.92)) + gP('M' + (x + 24) + ' 242h12L' + (x + 14) + ' 286H' + (x + 4) + 'z', '#fff', gO(0.26));
      s += gL('M' + (x + 23) + ' 242v44M' + (x + 2) + ' 262h42', '#fffdf8', 2.8) + gR(x + 2, 242, 42, 4, '#000', gO(0.14)) + gR(x - 5, 289, 56, 4.4, '#e3dccd', ' rx="1.4"') + gR(x - 5, 292.4, 56, 1.4, '#000', gO(0.14));
      if (W && !q.o('boxes')) s += gSnow(x - 5, x + 51, 290, 4.4, x);
      return i;
    });
    return s;
  },
  door(q) {
    const g = q.dcc, an = q.ds !== 'bogen'; let s = gShadow(408, 346, 56, 7, 0.9);
    s += gP('M372 332H448V342H372Z', '#a8b1ba') + gP('M372 332L378 328H442L448 332Z', '#d5dbe0') + gP('M380 322H440V332H380Z', '#b7bfc7') + gP('M380 322L384 319H436L440 322Z', '#e0e5e9');
    if (an) s += hsTuer(q, g); else s += gP('M386 322V279a24 24 0 0 1 48 0V322Z', '#fffdf8', ' stroke="' + shade(q.wall, 0.66) + '" stroke-width="1"') + gP('M390.4 322V280a19.6 19.6 0 0 1 39.2 0V322Z', g) + gL('M397.4 266V321M404 261.4V321M410 260.4V321M416 261.4V321M422.6 266V321', shade(g, 0.78), 1) + gP('M390.4 322V280a19.6 19.6 0 0 1 6-14V322Z', '#000', gO(0.12));
    if (!an) s += gC(410, 277, 7.4, 'url(#hg-glass)', ' stroke="' + shade(g, 0.66) + '" stroke-width="2"') + gL('M410 270v14M403 277h14', shade(g, 0.66), 1.4) + gC(424, 299, 2.5, '#f0c04c') + gC(423.4, 298.4, 0.9, '#fff', gO(0.9)) + gR(394, 319.6, 32, 2.6, shade(g, 0.6));
    // Vordach
    if (q.ds === 'modern') s += hsVordM(q); else s += gP('M384 262L392 252V262ZM436 262L428 252V262Z', '#8a5f38') + gP('M378 263L410 239L442 263L437 266L410 246L383 266Z', q.roof) + gP('M383 266L410 246L437 266V263.6L410 243.4L383 263.6Z', '#fffdf8') + gP('M386 263.6L410 246L434 263.6Z', '#efe6d4') + gL('M378 263L410 239L442 263', shade(q.roof, 0.72), 1.2);
    if (q.win) s += (q.ds === 'modern' ? '' : gP('M377 262.6C384 254 402 240 410 235.6C418 240 436 254 443 262.6Q436 263 432 259Q426 259 421 253Q414 252 410 247.4Q406 252 399 253Q394 259 388 259Q384 263 377 262.6Z', 'url(#hg-snow)')) +
      gC(410, 294, 8.2, 'none', ' stroke="#2f7d46" stroke-width="5"') + gC(410, 294, 8.2, 'none', ' stroke="#58a868" stroke-width="2" stroke-dasharray="2.4 2.8"') + ['404 288', '416.6 290', '403 298', '414.6 300.6'].map(p => gL('M' + p + 'h.01', '#d62f36', 2.6)).join('') + gP('M410 302l-6 5 1.6-6zM410 302l6 5-1.6-6z', '#d62f36') + gC(410, 301.6, 2, '#b3222a');
    return s;
  },
  boxes(q) {
    let s = '';
    [316, 452].forEach((x, k) => {
      s += gR(x, 291, 52, 11, '#9a6238', ' rx="1.6"') + gR(x, 291, 52, 3, '#b67a4a', ' rx="1.4"') + gL('M' + (x + 4) + ' 298h44', '#7c4c29', 1, gO(0.7)) + gR(x, 302, 52, 2, '#000', gO(0.13));
      const r = gRnd(k + 4);
      if (q.win) { s += gP(gLeaves(x + 26, 288, 25, 5, 34, k + 3, 4), '#2f6f4a') + gP(gLeaves(x + 26, 286, 24, 4, 16, k + 6, 3.6), '#58936c') + [6, 16, 26, 36, 46].map((d, i) => gC(x + d, 288 - (i % 2) * 3, 2.1, '#d6313a')).join('') + gP(gCap(x + 2, x + 22, 286, 4, 3 + k) + gCap(x + 30, x + 49, 285.6, 4, 5 + k), '#fff'); return; }
      const cols = {spring: ['#f2496b', '#ffd23f', '#f47fb0', '#ffd23f', '#a974e0', '#f2496b'], summer: ['#e83e4e', '#ff6f91', '#e83e4e', '#ffffff', '#ff6f91', '#e83e4e'], autumn: ['#b04fae', '#e9862f', '#8a3f97', '#f0b23e', '#b04fae', '#e9862f']}[q.se];
      s += gP(gLeaves(x + 26, 289, 25, 5, 30, k + 3, 3.6), q.se === 'autumn' ? '#6f8f3e' : '#3f9a4f') + (q.se === 'summer' ? gP(gLeaves(x + 26, 297, 24, 4, 12, k + 9, 3.2), '#58b061') : '');
      cols.forEach((f, i) => { const a = x + 5 + i * 8.4, b = 285.4 - (i % 2) * 3 - r() * 1.6; s += q.se === 'spring' ? gL('M' + gn(a) + ' 291V' + gn(b), '#4fa356', 1.4) + gP('M' + gn(a - 3) + ' ' + gn(b - 3.4) + 'l1.6 2 1.4-2.6 1.4 2.6 1.6-2q1 6-3 6.8q-4-.8-3-6.8z', f) : gP(gBlob(a, b, 4.2, 3.8, 6, i + 3), f) + gC(a, b, 1.1, q.se === 'autumn' ? '#5b3a1e' : '#ffe08a'); });
    });
    return s;
  },
  roof(q) {
    const c = q.roof, W = q.win; let s = '';
    const so = mix(shade(q.roof, 0.42), '#6b5846', 0.55);
    s += gP('M247 114L211 205L230 200L261 121L292 216L282 224Z', so) + gP('M247 116L261 121L292 216L282 224Z', '#000', gO(0.18));
    s += gP('M247 112L211 204V211L247 120L278 229V222Z', '#fbf6ec') + gP('M247 112L211 204V211L247 120Z', '#cfc6b6') + gP('M247 120L252 118L282 228H278Z', '#000', gO(0.12));
    s += gP('M278 222L247 112H514L545 222Z', 'url(#hg-roof)') + gP('M278 222L247 112H514L545 222Z', 'url(#hg-tile)');
    s += gP('M278 222L247 112H300L330 222Z', 'url(#hg-roofS)', gO(0.5));
    s += gL('M514 112L545 222', shade(c, 0.62), 2) + gL('M247 112H514', shade(c, 0.74), 6.4) + gL('M248 110.4H513', shade(c, 1.16), 1.8, gO(0.75));
    s += gR(275.6, 220, 272, 6.6, '#e9edf0', ' rx="3"') + gR(275.6, 224, 272, 2.8, '#aeb8c1', ' rx="1.4"') + gL('M532 226C532 234 524.6 232 524.6 240V318', '#c4ccd3', 3.6) + gL('M523.8 242V318', '#eef1f3', 1);
    if (W) {
      s += gP('M244 113C244 105 252 104.6 258 105H506C514 104.4 518 107 519 113L533 164C528 172 522 164 515 167C506 171 500 160 492 162C482 165 478 177 468 175C458 172 456 162 446 163C434 164 432 180 420 180C408 179 408 164 396 164C384 165 382 176 370 175C358 173 358 162 346 162C334 163 332 172 322 171C312 169 312 160 302 162C292 164 284 176 274 172C266 168 264 178 263 176Z', 'url(#hg-snow)');
      s += gP('M298 222C300 214 316 215 324 217S346 211 356 222ZM470 222C476 213 492 217 500 215S520 214 524 222Z', '#fff') + gP(gCap(277, 545, 221, 4.4, 12), '#fff');
      let i = ''; [290, 301, 309, 333, 341, 372, 380, 421, 429, 437, 476, 487, 513, 520].forEach((x, k) => { const h = 7 + (k * 5) % 9; i += 'M' + x + ' 226h3.4l-1.7 ' + h + 'z'; });
      s += gP(i, '#dcecf8') + gP(i.replace(/h3\.4l-1\.7/g, 'h1.4l-.7'), '#fff', gO(0.9));
      s += gP('M247 107L211 203Q206 205 208 198L242 109Z', '#fff');
    }
    return s;
  },
  solar(q) {
    let s = '<g transform="' + gSlope + '">' + gR(44, 25, 146, 66, '#000', gO(0.18) + ' rx="2"');
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const x = 43 + c * 36, y = 22 + r * 32; s += gR(x, y, 34, 30, 'url(#hg-pv)', ' rx="1.4" stroke="#c7d6e6" stroke-width="1.2"') + gL('M' + (x + 11.3) + ' ' + y + 'v30M' + (x + 22.6) + ' ' + y + 'v30M' + x + ' ' + (y + 10) + 'h34M' + x + ' ' + (y + 20) + 'h34', '#5f86d8', 0.7, gO(0.75)) + gP('M' + (x + 20) + ' ' + y + 'h9L' + (x + 12) + ' ' + (y + 30) + 'H' + (x + 4) + 'z', '#fff', gO(0.13)); }
    if (q.win) s += gP(gCap(42, 188, 86.4, 4, 9), '#fff') + gP(gCap(42, 188, 24, 4, 19), '#fff');
    return s + '</g>';
  },
  chim(q) {
    let s = gP('M462 74V141L453 129V70Z', '#7c3f33') + gR(462, 74, 25, 67, 'url(#hg-brick)');
    let a = ''; for (let y = 82, i = 0; y < 141; y += 7.4, i++) { a += 'M462 ' + gn(y) + 'h25'; for (let x = 466 + (i % 2) * 4.4; x < 486; x += 8.8) a += 'M' + gn(x) + ' ' + gn(y) + 'v7.4'; } s += gL(a, '#8c4a3d', 0.9, gO(0.85));
    s += gP('M458 68H491V75H458Z', '#c9c1b4') + gP('M458 68L449 64.6V71L458 75Z', '#8f887c') + gP('M458 68L449 64.6H482L491 68Z', '#e4ddd1') + gR(465, 60, 8, 8, '#a5553f', ' rx="1"') + gR(476, 60, 8, 8, '#a5553f', ' rx="1"') + gP('M460 141H490L494 147H464Z', '#000', gO(0.16));
    if (q.win) s += gSnow(449, 491.6, 69, 5.6, 2) + gP('M458 143Q462 136 474 138T492 143Z', '#fff');
    return s;
  },
  lights() {
    let d = 'M279 228', s = ''; for (let i = 0; i < 6; i++) d += 'q22 15 44.3 0';
    s += gL(d, '#374151', 1.3) + GLB.map((b, i) => gR(b[0] - 1.6, b[1] - 1.4, 3.2, 2.8, '#374151', ' rx=".6"') + gE(b[0], b[1] + 3.6, 2.7, 3.7, LBC[i % LBC.length], ' stroke="#fff" stroke-width=".5" stroke-opacity=".7"') + gE(b[0] - 0.8, b[1] + 2.4, 0.7, 1.1, '#fff', gO(0.8))).join('');
    return s;
  }
};
