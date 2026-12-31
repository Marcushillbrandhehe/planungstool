// --- Garten für das Haus am Anfang (2026-12-31): Rasen, Erde, Weg, Zaun und Hecke stehen im selben Raum wie das Haus, mit derselben Kamera (perspective.js).
// Schräg führt der Weg im Bogen von der Tür zum Tor, von vorn läuft er ganz gerade. Die anderen Häuser behalten ihren Garten
const GV = {b: 11.2, s: 15.2, h: 2.2, tor: 400};
const gvAn = q => !!(q.G && q.G.kam && q.G.kam.pc) && !q.P.eig;
function gvK(q) { const K = q.G.kam, tief = v => K.k * K.H * K.D / (v - K.hy) - K.D; return Object.assign({l: K.xo - GV.s, r: K.xo + GV.s, v: tief(456), tief}, K); }
const gvBoden = (q, f) => { const K = gvK(q), p = K.pc; return gP(pvF([p(K.l, GV.b, 0), p(K.r, GV.b, 0), p(K.r, K.v, 0), p(K.l, K.v, 0)]), f); };
// Mitte des Wegs von der Stufe zum Tor in Metern
function gvWeg(q) {
  const K = gvK(q), A = K.cam(MHX, -0.95), B = K.cam(MHX, -3.5), Y = K.tief(457), X = K.xo + (GV.tor - K.ox) / K.tk(Y), C = [X, Y + 5.2], Z = [X, Y], be = t => [0, 1].map(i => { const u = 1 - t; return u * u * u * A[i] + 3 * u * u * t * B[i] + 3 * u * t * t * C[i] + t * t * t * Z[i]; });
  const G = (t, v) => { const p = be(t), a = be(Math.max(0, t - 0.01)), b = be(Math.min(1, t + 0.01)), x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return K.pc(p[0] - y / l * v, p[1] + x / l * v, 0); };
  return {G, band: w => [...Array(25)].map((_, i) => G(i / 24, w)).concat([...Array(25)].map((_, i) => G(1 - i / 24, -w)))};
}
function gvPfad(q) {
  const {G, band} = gvWeg(q), W = q.win, g = gRnd(12); let s = gP(pvF(band(0.72)), W ? '#b9c9da' : '#c2b283') + gP(pvF(band(0.65)), W ? '#d3deea' : '#d9cca3'), k = '', a = '', b = '', h = '', c = '';
  for (let i = 0; i < 80; i++) { const p = G(g(), (g() - 0.5) * 1.2); k += 'M' + pvS(p) + 'h' + gn(0.5 + g() * 1.4); } s += gL(k, W ? '#a9bacb' : '#b8a981', 1.2, gO(0.8));
  const n = 15; for (let i = 0; i < n; i++) { const t = (i + 0.55) / n, m = i % 2 ? 0.27 : -0.24, rx = 0.31 + g() * 0.06, ry = 0.012 + g() * 0.003, f = 0.85 + g() * 0.2, st = (dy, z, y0) => pvF([...Array(16)].map((_, j) => { const w = j * Math.PI / 8, v = G(Math.min(1, Math.max(0, t + (Math.sin(w) * z + (y0 || 0)) * ry * 1.7)), m + Math.cos(w) * rx * f * z * (1 + 0.07 * Math.sin(w * 3 + i))); return [v[0], v[1] + dy]; })); a += st(1.7, 1); b += st(0, 1); h += st(-0.3, 0.72); if (W) c += st(-0.8, 0.84, -0.16); }
  return s + gP(a, W ? '#94a3b3' : '#a59a80') + gP(b, '#e8e1d2') + gP(h, '#f3eee3') + (c ? gP(c, '#fff') : '');
}
// Gras, Blumen, Laub und Schnee kommen aus dem alten Rasen, nur die Fläche und die Mähstreifen folgen der Kamera
function gvRasen(q, alt) {
  const K = gvK(q), p = K.pc; let s = gvBoden(q, 'url(#hg-lawn)'), st = ''; if (!q.win) { for (let x = K.l + 0.4; x < K.r - 1; x += 3.2) st += pvF([p(x, GV.b, 0), p(Math.min(x + 1.6, K.r), GV.b, 0), p(Math.min(x + 1.6, K.r), K.v, 0), p(x, K.v, 0)]); s += gP(st, '#fff', gO({spring: 0.1, summer: 0.13, autumn: 0.07}[q.se])); }
  const i = alt.indexOf('<ellipse'), d = '<g id="hg-gdeko">' + alt.slice(alt.indexOf('>', i) + 1).replace(/^<\/ellipse>/, '') + '</g>'; return s + alt.slice(i, alt.indexOf('>', i) + 1) + (alt.startsWith('</ellipse>', alt.indexOf('>', i) + 1) ? '</ellipse>' : '') + d + '<use href="#hg-gdeko" x="-742"/><use href="#hg-gdeko" x="742"/>';
}
function gvErde(q, alt) { const {band} = gvWeg(q), w = [0.62, -0.62].map(v => pvZ(band(v).slice(0, 25))).join(''), i = alt.indexOf('<path', alt.indexOf('stroke-dasharray')); return gvBoden(q, 'url(#hg-soil)') + gL(w, '#b79a68', 7, gO(0.35)) + gL(w, '#fff', 1.4, gO(0.35) + ' stroke-dasharray="2 6"') + alt.slice(i); }
// Abgesteckt: Schnur und Pfosten an den Kanten des Grundstücks
function gvPlan(q) {
  const K = gvK(q), p = K.pc, y = K.tief(446), a = p(K.l + 0.3, GV.b - 0.3, 0.2), b = p(K.r - 0.3, GV.b - 0.3, 0.2), c = p(K.r - 0.3, y, 0.2), d = p(K.l + 0.3, y, 0.2); let s = gL('M340 ' + gn(d[1]) + 'H' + gn(d[0]) + 'L' + pvS(a) + 'L' + pvS(b) + 'L' + pvS(c) + 'H460', '#fff', 2, ' stroke-dasharray="9 8"' + gO(0.95)); const L = []; for (let i = 0; i <= 6; i++) L.push(p(K.l + 0.3 + (2 * GV.s - 0.6) * i / 6, GV.b - 0.3, 0).concat(0.7)); [7.5, 2, -4, -9].forEach(v => [K.l + 0.3, K.r - 0.3].forEach(x => { const t = K.tk(v); L.push(p(x, v, 0).concat(t / 62)); })); for (let x = 340; x > -700; x -= 170) L.push([x, 446, 1], [800 - x, 446, 1]);
  return s + L.map(v => gR(v[0] - 2.6 * v[2], v[1] - 18 * v[2], 5.2 * v[2], 20 * v[2], '#a8743f', ' rx="1"') + gR(v[0] - 2.6 * v[2], v[1] - 18 * v[2], 5.2 * v[2], 5 * v[2], '#d9534a', ' rx="1"')).join('');
}
// Lattenzaun hinten und an den Seiten
function gvZaun(q) {
  const K = gvK(q), p = K.pc, W = q.win, f = W ? '#efe8da' : '#fbf8f0', e = '#d8cfbd', h = 0.95; let s = '';
  const reihe = (A, B, n, w, fa, sch) => { const at = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], P = (t, z) => p(...at(t), z); let d = '', c = '', u = ''; for (let i = 0; i <= n; i++) { const t = i / n, a = P(t, 0), o = P(t, h), k = K.tk(at(t)[1]) * w / 2; d += 'M' + gn(a[0] - k) + ' ' + gn(a[1]) + 'V' + gn(o[1]) + 'L' + gn(a[0]) + ' ' + gn(o[1] - k * 1.7) + 'L' + gn(a[0] + k) + ' ' + gn(o[1]) + 'V' + gn(a[1]) + 'z'; if (sch) u += 'M' + gn(a[0] - k) + ' ' + gn(a[1]) + 'V' + gn(o[1]) + 'l' + gn(k * 0.8) + ' ' + gn(-k * 1.3) + 'V' + gn(a[1]) + 'z'; if (W) c += 'M' + gn(a[0] - k * 1.2) + ' ' + gn(o[1]) + 'L' + gn(a[0]) + ' ' + gn(o[1] - k * 2.2) + 'L' + gn(a[0] + k * 1.2) + ' ' + gn(o[1]) + 'Q' + gn(a[0]) + ' ' + gn(o[1] - k * 0.9) + ' ' + gn(a[0] - k * 1.2) + ' ' + gn(o[1]) + 'z'; } return [[0.28, 0.38], [0.66, 0.76]].map(([a, b]) => gP(pvF([P(0, a), P(1, a), P(1, b), P(0, b)]), e)).join('') + gP(d, fa) + (u ? gP(u, '#b9ae98', gO(0.4)) : '') + (c ? gP(c, '#fff') : ''); };
  s += reihe([K.l, GV.b], [K.r, GV.b], 62, 0.22, f, 0); [K.l, K.r].forEach((x, i) => { s += reihe([x, GV.b], [x, K.v], 46, 0.12, i ? shade(f, 0.97) : f, 1); }); return s;
}
// Hecke hinten und an den Seiten
function gvHecke(q) {
  const K = gvK(q), p = K.pc, W = q.win, B = GV.b, h = GV.h, hell = mix(heC(q)[2], '#ffffff', 0.12), L = p(K.l, B, h), R = p(K.r, B, h), U = p(0, B, 0)[1], L2 = p(K.l - 1, B + 1, h), R2 = p(K.r + 1, B + 1, h), streif = (z, f) => heDk(pvF([p(K.l, B, 0), p(K.r, B, 0), p(K.r, B, z), p(K.l, B, z)]), f), n = 62; let s = '<defs>';
  // Blattmuster der Seiten in der neuen Schräge
  ['l', 'r'].forEach(i => { s += '<pattern id="hg-hs' + i + '" href="#hg-hk' + i + '" patternTransform="matrix(' + (i === 'l' ? '.52 -.13' : '-.52 -.13') + ' 0 .78 0 0)"/>'; }); s += '</defs>';
  s += gP('M' + pvS(L2) + heKant(L2, R2, n, 2.2, 5) + 'L' + pvS(R) + 'L' + pvS(L) + 'Z', 'url(#hg-hko)') + gP('M' + pvS(L) + heKant(L, R, n, 2, 5) + 'V' + gn(U) + 'H' + gn(L[0]) + 'Z', 'url(#hg-hkh)') + streif(0.7, 0.18) + streif(0.32, 0.2) + gP('M' + pvS(L) + heKant(L, R, n, 2, 5) + 'l0 3' + heKant([R[0], R[1] + 3], [L[0], L[1] + 3], 48, -1.4, 9) + 'Z', hell, gO(0.5)) + heTupf(q, [L[0] + 8, L[1] + 6, U - 5], [R[0] - 8, R[1] + 6, U - 5], 120, 3, 1.5);
  if (W) s += gP('M' + pvS(L2) + heKant(L2, R2, 40, 3.4, 7) + 'L' + gn(R[0]) + ' ' + gn(R[1] + 4) + heKant([R[0], R[1] + 4], [L[0], L[1] + 4], 34, -4, 8) + 'Z', '#ffffff');
  [[K.l, -1, 'l'], [K.r, 1, 'r']].forEach(([x, m, id], j) => {
    const F = (a, b) => pvF([p(x, B, a), p(x, K.v, a), p(x, K.v, b), p(x, B, b)]), a = p(x, B, h), v = p(x, K.v, h), a2 = p(x + m, B + 1, h), v2 = p(x + m, K.v, h);
    s += gP('M' + pvS(p(x, B, 0)) + 'L' + pvS(a) + heKant(a, v, 40, 2.6, 11) + 'L' + pvS(p(x, K.v, 0)) + 'Z', 'url(#hg-hs' + id + ')') + heDk(F(0, 0.7), 0.18) + heDk(F(0, 0.32), 0.2) + gP('M' + pvS(a2) + heKant(a2, v2, 40, 2.8, 21) + 'L' + pvS(v) + heKant(v, a, 40, -2, 11) + 'Z', W ? '#ffffff' : 'url(#hg-hko)') + (W ? gP('M' + pvS(a) + heKant(a, v, 26, 2, 25) + 'l0 5' + heKant([v[0], v[1] + 5], [a[0], a[1] + 3], 26, -4, 25) + 'Z', '#e3ecf5') : gP(pvF([a2, v2, v, a]), '#eaf7cf', gO(0.16)));
    const o = p(x, K.v, h), u = p(x, K.v, 0); s += heTupf(q, [a[0], a[1] + 4, p(x, B, 0)[1] - 3], [o[0], o[1] + 10, u[1] - 8], 60, 40 + j, 2.2);
  }); return s;
}
// Vorn reicht der Zaun oder die Hecke so breit wie das Grundstück, das sieht man im Vollbild
function gvVorn(q) {
  const K = gvK(q), x0 = K.ox - GV.s * K.tk(K.v), x1 = K.ox + GV.s * K.tk(K.v), W = q.win;
  if (q.o('heck')) return [[x0, -20], [820, x1]].map(([a, b], k) => { const n = Math.round((b - a) / 10.3), A = [a, 430], B = [b, 430]; return gP('M' + a + ' 454H' + b + 'V459H' + a + 'Z', '#000', gO(0.13)) + gP('M' + pvS(A) + heKant(A, B, n, 2.8, 64 + k) + 'V456H' + gn(a) + 'Z', 'url(#hg-hkv)') + heDk('M' + a + ' 442H' + b + 'V456H' + a + 'Z', 0.16) + heDk('M' + a + ' 449H' + b + 'V456H' + a + 'Z', 0.2) + gP('M' + pvS(A) + heKant(A, B, n, 2.8, 64 + k) + 'V435' + heKant([b, 435], [a, 435], n, -1.6, 63) + 'Z', mix(heC(q)[2], '#ffffff', 0.2), gO(0.6)) + heTupf(q, [a, 436, 452], [b, 436, 452], 60, 74 + k, 2.3) + (W ? gP('M' + a + ' 433' + heKant([a, 433], [b, 433], n >> 1, 5.4, 81) + 'v4' + heKant([b, 437], [a, 437], n >> 1, -5, 83) + 'Z', '#ffffff') : ''); }).join('');
  const f = W ? '#efe8da' : '#fdfbf5', e = '#dcd4c3'; let d = '', sh = '', c = ''; [[3 - 14.6, -1, x0], [466 + 23 * 14.6, 1, x1]].forEach(([a, m, z]) => { for (let x = a; (z - x) * m > 0; x += 14.6 * m) { d += 'M' + gn(x) + ' 452v-23l4.4-7 4.4 7v23z'; sh += 'M' + gn(x) + ' 452v-23l2.2-3.5v26.5z'; if (W) c += 'M' + gn(x - 0.8) + ' 430l5.2-8.6 5.2 8.6q-2.4-3-5.2-1.4t-5.2 1.4z'; } });
  return [[x0, 1], [799, x1]].map(([a, b]) => gR(a, 431.4, b - a, 4.8, e) + gR(a, 442, b - a, 4.8, e)).join('') + gP(d, f, ' stroke="#cfc6b3" stroke-width=".7"') + gP(sh, '#b9ae98', gO(0.3)) + (c ? gP(c, '#fff') : '');
}
{ const G = {path: gvPfad, grass: gvRasen, soil: gvErde, plan: gvPlan, fenceB: gvZaun}; Object.keys(G).forEach(id => { const alt = GPART[id]; GPART[id] = q => (q && gvAn(q) ? G[id](q, id === 'grass' || id === 'soil' ? alt(q) : 0) : alt(q)); }); const v = GPART.fence; GPART.fence = q => (gvAn(q) && !q.o('heck') ? gvVorn(q) : '') + v(q); }
// Laterne und Blumen rücken ein Stück zur Seite, damit Weg und Säulen frei bleiben
[['lamp', GPART], ['lamp', GLIT], ['flowers', GPART]].forEach(([id, O]) => { const alt = O[id]; if (alt) O[id] = q => (gvAn(q) ? '<g transform="translate(' + q.G.ver[id] + ' 0)">' + alt(q) + '</g>' : alt(q)); });
