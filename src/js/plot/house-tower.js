// --- Viereckiger Turm, der aus dem Haus wächst, für alle Wände und Dachformen. a b linke und rechte Kante vorn, yb wo er unten endet, yk Oberkante der Wand, ys Spitze, d Tiefe,
// hoch: was links an den Turm stößt, wenn es nicht nur das große Dach ist, als Bildhöhe in der Tiefe t, fe Fenster, bal Balkon [Boden, halbe Breite], uhr Höhe einer Uhr, rei: ein Türmchen auf dem First, ges: Gesims am Fuß. Links sieht man die Seite, sie endet dort, wo sie auf das große Dach trifft
// Umriss der Turmdächer von der Spitze 0 bis zur Traufe 1 als Anteil der Breite: Haube, geschwungen oder Zelt mit flachem Auslauf
const HFP = [0.02, 0.05, 0.09, 0.2, 0.42, 0.6, 0.72, 0.79, 0.82, 0.88, 1];
const hfPro = rf => (['mansard', 'tonne'].includes(rf) ? t => { const i = Math.min(9, Math.floor(t * 10)), u = t * 10 - i, v = u * u * (3 - 2 * u); return HFP[i] + (HFP[i + 1] - HFP[i]) * (0.5 * u + 0.5 * v); } : rf === 'pagode' ? t => Math.pow(t, 1.9) * 0.78 + 0.22 * Math.pow(t, 7) : t => Math.pow(t, 1.16) * 0.86 + 0.14 * Math.pow(t, 5));
// Höhe im Bild, in der das große Dach t weit hinten liegt
function hfHoch(q, b) { const P = hfDachP(q, b); return t => { for (let i = 1; i < P.length; i++) if (t <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (t - P[i - 1][0]) / ((P[i][0] - P[i - 1][0]) || 1); return P[P.length - 1][1]; }; }
// Wie weit eine waagerechte Linie von p nach hinten läuft, bis sie im großen Dach verschwindet, höchstens len. v so tief liegt p schon
function hfBis(q, b, p, v, len) {
  if (q.rf === 'flach' || !q.o('roof')) return len; const T = hfTief(q, b), f = s => T(p[1] - s * HBE) - v - s; if (f(0) <= 0) return 0; if (f(len) >= 0) return len; let a = 0, z = len; for (let i = 0; i < 24; i++) { const m = (a + z) / 2; if (f(m) > 0) a = m; else z = m; } return p[1] - a * HBE < b.f + 0.6 ? len : a;
}
// Kanten des Turmdachs: vorn links l und rechts r, hinten links h
function hfTuDk(q, o) {
  const b = q.G.b, {yk, ys, d} = o, u = o.u == null ? 9 : o.u, m = (o.a + o.b) / 2, U = (o.b - o.a) / 2 + u, ye = yk + 6, y1 = ye - d / 2 * HBE, xa = m - d / 2, pro = hfPro(q.rf), pg = q.rf === 'pagode', l = [], r = [], h = [], N = 16;
  for (let i = 0; i <= N; i++) { const t = i / N, p = pro(t), y = ys + (y1 - ys) * t + p * d / 2 * HBE, x = xa + p * d / 2, up = pg && t > 0.86 ? 5 * Math.pow((t - 0.86) / 0.14, 2) : 0, L = [x - p * U, y - up]; l.push(L); r.push([x + p * U, y - up]); const s = o.rei ? p * d : hfBis(q, b, L, d / 2 * (1 - p), p * d); h.push([L[0] - s, L[1] - s * HBE]); }
  return {l, r, h, m, U, ye, xa};
}
const hfTuEDefs = (q, o) => { if (q.rf === 'flach') return ''; const K = hfTuDk(q, o), e = K.l[K.l.length - 1], k = (o.d / 2) / (K.ye - o.ys); return hsDeck(q, 'hg-tileT', 'matrix(1 0 ' + gn4(k) + ' 1 ' + gn(K.xa) + ' ' + gn(o.ys) + ')') + hsDeck(q, 'hg-tileV', 'matrix(-.95 -.14 ' + gn4((e[0] - o.d / 2 - K.xa) / (K.ye - o.ys)) + ' 1 ' + gn(K.xa) + ' ' + gn(o.ys) + ')'); };
// Balken, Eckleisten oder Quader an einer Wand von a bis b
function hfWandk(q, a, b, y0, y1, fr) {
  const m = (a + b) / 2, w = (b - a) / 2;
  if (q.wm === 'fachwerk') { const c = hsBalF(q), L = (d, z) => gL(d, c, z || 5, ' style="stroke-linecap:butt"'), u = Math.min(w - 5, (fr || 30) + 4); return L('M' + gn(a + 2.5) + ' ' + gn(y0) + 'V' + gn(y1) + 'M' + gn(b - 2.5) + ' ' + gn(y0) + 'V' + gn(y1) + (w - u > 9 ? 'M' + gn(m - u) + ' ' + gn(y0) + 'V' + gn(y1) + 'M' + gn(m + u) + ' ' + gn(y0) + 'V' + gn(y1) : '') + 'M' + gn(a) + ' ' + gn(y0 + 8) + 'H' + gn(b) + 'M' + gn(a) + ' ' + gn(y1 - 2.5) + 'H' + gn(b)) + (w - u > 13 ? L('M' + gn(a + 5) + ' ' + gn(y1 - 6) + 'L' + gn(m - u - 3) + ' ' + gn(y0 + 12) + 'M' + gn(b - 5) + ' ' + gn(y1 - 6) + 'L' + gn(m + u + 3) + ' ' + gn(y0 + 12), 4) : ''); }
  if (hsEckF(q)) return hsLeist(q, a, b, y0, y1); if (q.wm === 'block') { const c = mix(hsBlock(q), '#ffe6bd', 0.5); return [a, b - 5.4].map((x, i) => gR(x, y0, 5.4, y1 - y0, c) + gR(i ? x : x + 4.4, y0, 1, y1 - y0, shade(c, 0.76))).join(''); }
  if (q.wm === 'lebkuchen') { let s = ''; if (b - a < 40) return gL('M' + gn(a + 1.5) + ' ' + gn(y0) + 'V' + gn(y1) + 'M' + gn(b - 1.5) + ' ' + gn(y0) + 'V' + gn(y1), '#fff8f0', 3); for (let i = 0, y = y0 + 12; y < y1 - 5; y += 11.4, i++) s += hsBonb(a + 6, y, i) + hsBonb(b - 6, y, i + 2); return s; }
  return hdQuad(q) && !(q.G.ruhig && q.wm === 'putz') ? hdEck(q, a, b, y0 + 6, y1 - 2) : gL('M' + gn(a) + ' ' + gn(y0) + 'V' + gn(y1), shade(q.wall, 1.08), 1.2, gO(0.7)) + gL('M' + gn(b) + ' ' + gn(y0) + 'V' + gn(y1), shade(q.wall, 0.74), 1, gO(0.6));
}
function hfTurmE(q, o) {
  const b = q.G.b, {a, yb, yk, ys, d} = o, z = o.b, m = (a + z) / 2, w = z - a, fl = q.rf === 'flach', W = q.win, c = q.rfc, hl = q.wm === 'fachwerk' ? hsBalF(q) : q.wm === 'lebkuchen' ? '#fff8f0' : hsEckF(q) || hdHell(q), hd = shade(hl, 0.76), H = o.hoch || hfHoch(q, b); let s = '';
  // Seite: unten folgt sie dem großen Dach
  const S = [[a, yk]]; if (o.rei) S.push([a, yb], ...(fl ? [[a - d, yb - d * HBE]] : [[a - d / 2, b.f], [a - d, b.f]]), [a - d, yk - d * HBE]); else if (fl) { const y = b.Y(125); S.push([a, y], [a - d, y - d * HBE], [a - d, yk - d * HBE]); } else { S.push([a, Math.min(yb, H(0) + 4)]); for (let i = 0; i <= 24; i++) { const t = d * i / 24, y = H(t), o0 = yk - t * HBE; if (y <= o0) { S.push([a - t, o0]); break; } S.push([a - t, y]); if (i === 24) S.push([a - d, yk - d * HBE]); } }
  if (!o.rei && !fl && !o.hoch && q.o('roof')) { const U = S.slice(1).filter((p, i, l) => i < l.length - 1 || l[i][1] > yk); s += hsPl([...U, ...U.slice().reverse().map((p, i, l) => [p[0] - 8 - 16 * i / l.length, p[1]])], '#1a1020', gO(0.18)); }
  s += hsFlae(q, S, true) + hsPl([[a, yk], [a, yk + 13], [a - d, yk + 13 - d * HBE], [a - d, yk - d * HBE]].map(p => p), '#1a1423', gO(0.16));
  // Vorderwand
  s += hsFlae(q, [[a, yb], [a, yk], [z, yk], [z, yb]]) + gR(a, yk, w, Math.min(20, (yb - yk) * 0.3), 'url(#hg-eave)') + hfWandk(q, a, z, yk, yb, o.fr);
  if (o.ges !== 0) s += o.rei ? gR(a - 2.4, yb - 3, w + 4.8, 3.6, hl, ' rx="1"') : gR(a - 3, yb - 6.4, w + (o.gr == null ? 6 : o.gr), 5.2, hl, ' rx="1"') + gR(a - 3, yb - 1.8, w + (o.gr == null ? 6 : o.gr), 1.8, shade(hl, 0.8)) + gR(a, yb, w, 3, '#1a1423', gO(0.15));
  if (o.uhr) s += hfUhr(m, o.uhr, Math.min(9.4, w * 0.28)); const fe = o.fe || [];
  if (fe.length) { const y = Math.max(...fe.map(f => f[2])), l = Math.min(...fe.filter(f => f[0] === 'b').map(f => f[1] - f[3])), r = Math.max(...fe.filter(f => f[0] === 'b').map(f => f[1] + f[3])); s += hfFens(q, fe) + (o.bal ? '' : gR(l - 4, y - 0.4, r - l + 8, 3.6, '#e3dccd', ' rx="1"') + gR(l - 4, y + 2.6, r - l + 8, 1.1, '#000', gO(0.14)) + (W ? gP(gCap(l - 4, r + 4, y, 3.4, 5), '#fff') : '')); }
  if (o.bal) s += hfBalkon(q, m, o.bal[0], o.bal[1]);
  if (!o.rei && !fl && !['platte', 'lebkuchen', 'fachwerk'].includes(q.wm) && !(q.G.ruhig && q.wm === 'putz')) { let k = ''; for (let x = a + 4; x < z - 4; x += 7.4) k += 'M' + gn(x) + ' ' + gn(yk + 13) + 'h4v3.4h-4z'; s += gR(a, yk + 9.6, w, 3.6, hl) + gP(k, hl) + gR(a, yk + 16.4, w, 1, '#1a1423', gO(0.14)); }
  return s + hfTuDach(q, o) ;
}
// Uhr: x y Mitte, r Halbmesser. an: nachts leuchtet das Zifferblatt
const hfUhr = (x, y, r, an) => gC(x, y, r, an ? '#ffe9a8' : '#fffdf8', an ? '' : ' stroke="#7a756c" stroke-width="1"') + gC(x, y, r, 'none', ' stroke="#d9a441" stroke-width="' + gn(r * 0.17) + '"') + gL('M' + gn(x) + ' ' + gn(y) + 'v' + gn(-r * 0.62) + 'M' + gn(x) + ' ' + gn(y) + 'l' + gn(r * 0.46) + ' ' + gn(r * 0.26), '#2f3743', gn(r * 0.16)) + [0, 1, 2, 3].map(i => gC(x + Math.cos(i * Math.PI / 2) * r * 0.76, y + Math.sin(i * Math.PI / 2) * r * 0.76, r * 0.08, '#2f3743')).join('');
function hfTuDach(q, o) {
  const {yk, ys, d} = o, rf = q.rf, c = q.rfc, W = q.win, zug = l => 'M' + l.map(p => gn(p[0]) + ' ' + gn(p[1])).join('L'), rueck = l => l.slice().reverse(), hoch = (l, n) => l.map(p => [p[0], p[1] - n]), a = o.a, z = o.b, m = (a + z) / 2; let s = '';
  if (rf === 'flach') { // Platte mit Rand, oben Gras oder Kies
    const u = 6, y = yk - 4, P = [[a - u, y], [z + u, y], [z + u - d - 6, y - (d + 6) * HBE], [a - u - d - 6, y - (d + 6) * HBE]], k = mix(c, '#ffffff', 0.3); s += hsPl([P[3], P[0], [P[0][0], y + 8], [P[3][0], P[3][1] + 8]], shade(c, 0.7)) + hsPl(P, k) + hsPl([[a - u + 4, y - 1.4], [z + u - 5, y - 1.4], [P[2][0] - 2, P[2][1] + 1.4], [P[3][0] + 7, P[3][1] + 1.4]], W ? '#ffffff' : q.rt === 'gras' ? '#6ea653' : mix(c, '#c9c4b8', 0.7)) + gR(a - u, y, z - a + 2 * u, 8, c) + gR(a - u, y, z - a + 2 * u, 1.7, mix(c, '#ffffff', 0.35)) + gR(a - u, y + 6.6, z - a + 2 * u, 1.4, shade(c, 0.62));
    if (q.rt === 'gras' && !W) s += gP(gLeaves(m, y - 1, (z - a) / 2 + 2, 2.2, Math.round((z - a) / 4), 4, 3.2), q.se === 'autumn' ? '#93a04c' : '#5f9c4a'); if (W) s += gP(gCap(a - u, z + u, y + 1, 5, 11), 'url(#hg-snow)') + hsPl([P[3], P[0], [P[0][0], y - 4], [P[3][0] + 4, P[3][1] - 4]], '#ffffff'); return s + hfFahne(q, m - d / 2, y - d / 2 * HBE + 1, o.rei ? 14 : 24);
  }
  const K = hfTuDk(q, o), {l, r, h} = K, n = l.length - 1, E = l[n], R = r[n], B = h[n], A = [K.xa, ys], L = [...h, ...rueck(l)], F = [...l, ...rueck(r)], reet = q.rt === 'reet', zi = hdZg[q.rt] && !o.rei;
  s += hsPl(L, shade(c, 0.76)) + hsPl(L, 'url(#hg-tileV)') + hsPl(L, '#1a1020', gO(0.17)) + hsPl(F, 'url(#hg-roof)') + hsPl(F, 'url(#hg-tileT)') + (zi ? hdZiegel(q, 'hg-dtz', F, (d / 2) / (K.ye - ys), K.xa - K.U, ys, K.U * 2 + d / 2, K.ye - ys, 23) : '') + hsPl([...l, [E[0] + K.U * 0.62, E[1]], [A[0] + 1, A[1] + 6]], 'url(#hg-roofS)', gO(0.4)) + hsPl(F, 'url(#hg-dso)');
  if (W) { const t = Math.round(n * (rf === 'mansard' || rf === 'tonne' ? 0.8 : 0.62)), e = l[t], f = r[t], k = Math.max(3, Math.round((f[0] - e[0]) / 17)); let g = zug(r.slice(0, t + 1)).slice(1); for (let i = 0; i < k; i++) { const u = f[0] + (e[0] - f[0]) * i / k, v = f[0] + (e[0] - f[0]) * (i + 1) / k, j = [9, 3, 11, 5, 8, 2][i % 6]; g += 'C' + gn(u - 4) + ' ' + gn(e[1] + j) + ' ' + gn(v + 4) + ' ' + gn(e[1] + j) + ' ' + gn(v) + ' ' + gn(e[1]); } s += gP('M' + g + 'L' + zug(rueck(l.slice(0, t))).slice(1) + 'Z', 'url(#hg-snow)') + hsPl([...h.slice(0, t), ...rueck(l.slice(0, t))], '#eef4fa'); }
  s += gL(zug(l), shade(c, 0.74), o.rei ? 2.4 : 3.6) + gL(zug(hoch(l, 1.4)), mix(c, '#ffffff', 0.35), 1.1, gO(0.7)) + gL(zug(r), shade(c, 0.62), o.rei ? 1.4 : 2);
  const g = o.rei ? 0.6 : 1, y = E[1]; if (rf === 'pagode') { const V = (x, i) => { const t = (x - E[0]) / (R[0] - E[0]), e = Math.min(t, 1 - t); return [x, y + 5 * (1 - Math.pow(Math.max(0, 1 - e / 0.13), 2))]; }, U = [...Array(21)].map((_, i) => V(E[0] + (R[0] - E[0]) * i / 20)); s += gL(zug([B, E]), shade(c, 0.5), 5 * g) + gL(zug(U), shade(c, 0.62), 5.6 * g) + gL(zug(hoch(U, 1.4)), '#d9a441', 1.7 * g) + gL(zug(hoch([B, E], 1.2)), '#a97c33', 1.5 * g) + hsGold(E[0] + 1, E[1], -1, 0.62 * g) + hsGold(R[0] - 1, R[1], 1, 0.62 * g); }
  else if (reet) s += gL(zug([B, E]), shade(c, 0.66), 7 * g) + gR(E[0] - 2, y - 3, R[0] - E[0] + 4, 8 * g, shade(c, 0.86), ' rx="4"') + gL('M' + gn(E[0] + 3) + ' ' + gn(y - 1.4) + 'H' + gn(R[0] - 3), mix(c, '#ffffff', 0.35), 1.3, gO(0.7)); else s += gL(zug([B, E]), '#aeb8c1', 4.2 * g) + gR(E[0] - 2, y - 2, R[0] - E[0] + 4, 5 * g, '#e9edf0', ' rx="2.4"') + gR(E[0] - 2, y + 1.2 * g, R[0] - E[0] + 4, 2 * g, '#aeb8c1', ' rx="1"');
  if (W) s += gP(gCap(E[0], R[0], y - 1, 3.8 * g, Math.max(5, Math.round((R[0] - E[0]) / 11))), '#fff') + (o.rei ? '' : gP([...Array(Math.max(3, Math.round((z - a) / 16)))].map((_, i) => 'M' + gn(a + 5 + i * 16) + ' ' + gn(y + 2.6) + 'h3l-1.5 ' + (6 + (i * 5) % 8) + 'z').join(''), '#dcecf8'));
  return s + (o.rei ? hdKugel(q, A[0], ys + 3) : hfFahne(q, A[0], ys, o.st || 17));
}
// Licht im Turm
const hfTuELi = (q, o) => (o.uhr ? hfUhr((o.a + o.b) / 2, o.uhr, Math.min(9.4, (o.b - o.a) * 0.28), true) + gC((o.a + o.b) / 2, o.uhr, 20, 'url(#hg-glow)', gO(q.k === 'night' ? 0.4 : 0.2)) : '') + hfLicht(q, o.fe || []);
// Kasten, in dem der Turm liegt, und wo er dem Solarfeld im Weg ist
const hfTuEB = o => [o.a - 9 - o.d * 0.5, o.ys - 18, o.b + 9, o.yb + 2];
