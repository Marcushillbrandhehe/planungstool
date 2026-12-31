// --- Vorbau mit Tiefe (2026-12-30): Säulen, die auf Sockeln im Boden stehen, darüber ein Balkon, dessen Boden man sieht. Alles steht ein Stück vor der Hauswand und liegt im Bild deshalb tiefer.
// Farbe und Art kommen wie beim Geländer aus hfMat. y ist überall die Standlinie der Säulen auf dem Rasen
// Sockel: eine Platte, die im Boden liegt, darauf ein Stein. Heraus kommt [Zeichnung, Höhe, auf der die Säule steht]. Am Gartenweg endet die Platte vor dem Weg
function hpSockel(q, x, y, i) {
  const a = hfMat(q)[2], W = q.win, wg = m => (q.o('path') && (m < 0 ? x > 433 && x < 446 : x > 374 && x < 387)), pl = wg(-1) ? 6 : 9.6, pr = wg(1) ? 6 : 9.6, P = l => l.map(([u, v]) => [x + u, y + v]), kl = a === 'stab' ? 6.4 : 12;
  let s = gShadow(x - 8, y + 1.6, 23, 5.4, 0.95) + gE(x - 3.4, y + 2, 12.4, 2.6, '#14222f', gO(0.2));
  if (a === 'zucker') { // Keks im Boden, darauf ein Stück Gelee mit Zuckerkruste
    const G = ['#ff9fb2', '#8fd19a', '#ffd166'][i % 3], g = shade(G, 0.78), r = gRnd(80 + i); let k = '';
    for (let j = 0; j < 16; j++) k += 'M' + gn(x - 5.6 + r() * 11.2) + ' ' + gn(y - 7.6 + r() * 6.8) + 'h.01';
    s += gE(x, y + 1.4, 10.4, 3, '#8a5327') + gE(x, y, 10.4, 3, '#c98a4b') + gL('M' + gn(x - 7.6) + ' ' + gn(y + 0.6) + 'h.01M' + gn(x + 7.8) + ' ' + gn(y + 0.2) + 'h.01M' + gn(x - 6) + ' ' + gn(y + 1.8) + 'h.01M' + gn(x + 5.4) + ' ' + gn(y + 2) + 'h.01', '#8a5327', 1.2);
    s += gP('M' + gn(x - 7) + ' ' + gn(y - 0.4) + 'C' + gn(x - 7.4) + ' ' + gn(y - 9) + ' ' + gn(x - 4) + ' ' + gn(y - 10.6) + ' ' + gn(x) + ' ' + gn(y - 10.6) + 'S' + gn(x + 7.4) + ' ' + gn(y - 9) + ' ' + gn(x + 7) + ' ' + gn(y - 0.4) + 'Q' + gn(x) + ' ' + gn(y + 2.4) + ' ' + gn(x - 7) + ' ' + gn(y - 0.4) + 'Z', G, ' stroke="' + g + '" stroke-width=".6"') + gL('M' + gn(x - 5.2) + ' ' + gn(y - 1.6) + 'q-.4-5 2-7', g, 1.6, gO(0.5)) + gL(k, '#ffffff', 1, gO(0.85));
    if (W) s += gP(gCap(x - 10, x + 10, y + 2.6, 3.4, 5 + i), '#ffffff'); return [s, y - 9.6];
  }
  // Platte, bündig mit dem Rasen
  s += hsPl(P([[-pl - 3.6, -3], [pr - 3.6, -3], [pr, 1.6], [-pl, 1.6], [-pl - 3.6, -1.2]]), W ? '#e3ebf2' : '#c3c8c7') + gR(x - pl, y + 1.5, pl + pr, 1.9, '#8d9496') + gL('M' + gn(x - pl + 0.1) + ' ' + gn(y + 1.6) + 'H' + gn(x + pr - 0.1), '#e6e9e8', 0.9);
  if (a === 'gitter') { // ein runder Findling, wie er unter den Pfosten eines Teehauses liegt
    s += gP('M' + gn(x - 8) + ' ' + gn(y + 0.6) + 'C' + gn(x - 9) + ' ' + gn(y - 6) + ' ' + gn(x - 6) + ' ' + gn(y - 9.4) + ' ' + gn(x - 0.6) + ' ' + gn(y - 9.6) + 'S' + gn(x + 8.8) + ' ' + gn(y - 6.4) + ' ' + gn(x + 8) + ' ' + gn(y + 0.6) + 'Q' + gn(x) + ' ' + gn(y + 2.2) + ' ' + gn(x - 8) + ' ' + gn(y + 0.6) + 'Z', '#959da0') + gP('M' + gn(x - 8) + ' ' + gn(y + 0.6) + 'C' + gn(x - 9) + ' ' + gn(y - 6) + ' ' + gn(x - 6) + ' ' + gn(y - 9.4) + ' ' + gn(x - 0.6) + ' ' + gn(y - 9.6) + 'C' + gn(x - 5) + ' ' + gn(y - 7) + ' ' + gn(x - 5) + ' ' + gn(y - 2) + ' ' + gn(x - 3) + ' ' + gn(y + 1.4) + 'Z', '#5f686c', gO(0.4)) + gE(x + 0.6, y - 8.2, 5, 1.6, '#c4cacb') + gL('M' + gn(x + 2) + ' ' + gn(y - 3) + 'q2-.6 3.6-2.200', '#737c80', 0.7);
    if (W) s += gP(gCap(x - 8.6, x + 8.6, y - 5.6, 3.4, 5 + i), '#ffffff') + gP(gCap(x - pl - 0.4, x + pr + 0.4, y + 3, 2.6, 9 + i), '#ffffff'); return [s, y - 8];
  }
  // Betonstein mit Fase, links im Schatten
  const o = y - kl, r = gRnd(60 + i); let p = ''; for (let j = 0; j < 7; j++) p += 'M' + gn(x - 4.4 + r() * 8.8) + ' ' + gn(o + 1.6 + r() * (kl - 3)) + 'h.01';
  s += gR(x - 6, y - 0.4, 12, 1.2, '#14202a', gO(0.24)) + gR(x - 5.7, o, 11.4, kl, 'url(#hg-betF)') + hsPl(P([[-5.7, -kl], [-9.3, -kl - 1.1], [-9.3, -1.1], [-5.7, 0]]), BET[4]) + hsPl(P([[-5.7, -kl], [-9.3, -kl - 1.1], [-9.3, -1.1], [-5.7, 0]]), '#1a1423', gO(0.12)) + gL(p, BET[4], 0.9, gO(0.7)) + hsPl(P([[-5.7, -kl], [-9.3, -kl - 2.4], [2.1, -kl - 2.4], [5.7, -kl]]), BET[2]) + gL('M' + gn(x - 5.5) + ' ' + gn(o + 0.2) + 'h11', BET[3], 1) + gR(x + 4.9, o + 0.6, 0.8, kl - 1, '#ffffff', gO(0.4)) + gP('M' + gn(x - 5.7) + ' ' + gn(y) + 'v-2.6l2.500 .5 2.300-.9 2.700 .8 2.300-.6 1.600 .5v2.300z', '#3f4a42', gO(0.2));
  if (W) s += gP(gCap(x - 6.1, x + 6.1, o + 0.4, 2.8, 3 + i), '#ffffff') + gP(gCap(x - pl - 0.6, x + pr + 0.6, y + 3.2, 3.2, 7 + i), '#ffffff');
  else if (q.o('grass')) s += gP(gGras(x - 9, y + 4.2) + gGras(x - 5.4, y + 4.8) + gGras(x + 8.6, y + 4.2), q.se === 'autumn' ? '#8f9a48' : '#5da24d');
  return [s, o - 1.2];
}
// Säule von der Unterkante des Balkens yo bis zum Sockel. li re: wie weit eine Strebe nach links und rechts reichen darf
function hpSaeule(q, x, yo, y, i, li, re) {
  const [c, d, a] = hfMat(q), [so, u] = hpSockel(q, x, y, i), st = ' stroke="' + d + '" stroke-width=".6"', hl = mix(c, '#ffffff', 0.45), X = v => gn(x + v), h = u - yo; let s = so;
  const arm = (w, t, f, b) => [[-1, li], [1, re]].map(([m, k]) => (k ? 'M' + X(m * w) + ' ' + gn(yo + t) + 'Q' + X(m * (w + 1.4)) + ' ' + gn(yo + t * 0.3) + ' ' + X(m * (w + k)) + ' ' + gn(yo + b) : '')).join('');
  if (a === 'stab') return s + gR(x - 2.2, yo, 4.4, h, c) + gR(x - 2.2, yo, 1.5, h, d) + gR(x + 1.3, yo, 0.8, h, mix(c, '#ffffff', 0.35)) + gR(x - 4.8, yo, 9.6, 1.8, d) + gR(x - 5, u - 1.6, 10, 2, d) + gL('M' + X(-3.7) + ' ' + gn(u - 1.8) + 'h.01M' + X(3.7) + ' ' + gn(u - 1.8) + 'h.01', '#aeb9c6', 1.3);
  if (a === 'zucker') { let r = ''; for (let v = yo + 1; v < u - 6; v += 9.4) r += 'M' + X(-3.3) + ' ' + gn(v + 4.6) + 'L' + X(3.3) + ' ' + gn(v) + 'v4.6L' + X(-3.3) + ' ' + gn(v + 9.2) + 'z'; return s + gR(x - 3.3, yo, 6.6, h, c, st) + gP(r, '#e8495c') + gR(x - 3.3, yo, 2, h, '#7a2030', gO(0.18)) + gR(x + 1.2, yo, 1, h, '#ffffff', gO(0.6)) + gP('M' + X(-5) + ' ' + gn(yo) + 'h10v2.6q-1.2 2.600-2.500 0q-1.200 3.400-2.500 .4q-1.200 2.800-2.500 0q-1.300 2.200-2.500-.4z', '#fff8f0', st); }
  if (a === 'brett') { const k = arm(2.6, 17, 0, 1.2); let m = ''; [-0.5, 1.7].forEach((v, j) => { for (let w = yo + 5 + j * 6; w < u - 12; w += 21) m += 'M' + X(v) + ' ' + gn(w) + 'q' + (j ? '.5' : '-.5') + ' 6 0 13'; }); return s + gL(k, d, 4.6) + gL(k, c, 3.2) + gR(x - 3.5, yo, 7, h - 3, c) + gR(x - 3.5, yo, 2.2, h - 3, d, gO(0.6)) + gL(m, d, 0.6, gO(0.75)) + gR(x + 2.6, yo, 0.9, h - 3, hl, gO(0.7)) + gR(x - 4.3, u - 5, 8.6, 5.200, '#a9b2bc') + gR(x - 4.3, u - 5, 2.4, 5.2, '#7d8792') + gL('M' + X(-0.6) + ' ' + gn(u - 2.4) + 'h.01M' + X(2.4) + ' ' + gn(u - 2.4) + 'h.01', '#4c5560', 1.3); }
  if (a === 'gitter') return s + gP('M' + X(-10.5) + ' ' + gn(yo) + 'h21l-2.4 3.200h-16.200z', c, st) + gR(x - 4.4, yo + 3.2, 8.8, 2.6, d) + gR(x - 3, yo + 5, 6, h - 5, c) + gR(x - 3, yo + 5, 2, h - 5, d, gO(0.75)) + gR(x + 1.5, yo + 5, 0.9, h - 5, mix(c, '#ffffff', 0.4), gO(0.6)) + gR(x - 3.3, yo + 11, 6.6, 2.6, '#d9a441') + gR(x - 3.3, u - 6, 6.6, 2.200, '#d9a441');
  if (a === 'kreuz') { const k = arm(2.8, 16, 0, 1.4); return s + gL(k, d, 4.2) + gL(k, c, 3) + gR(x - 3.3, yo, 6.6, h, c, st) + gR(x - 3.3, yo, 2.1, h, d, gO(0.55)) + gR(x - 4.3, yo + 15.6, 8.6, 1.9, c, st) + gR(x - 4.3, u - 10.4, 8.6, 1.6, c, st) + gR(x - 4.9, u - 2.8, 9.8, 3, c, st); }
  // runde Säule mit Kapitell, nach unten etwas dicker
  return s + gP('M' + X(-2.9) + ' ' + gn(yo + 5) + 'Q' + X(-3.6) + ' ' + gn(yo + h * 0.6) + ' ' + X(-3.6) + ' ' + gn(u - 4) + 'H' + X(3.6) + 'Q' + X(3.6) + ' ' + gn(yo + h * 0.6) + ' ' + X(2.9) + ' ' + gn(yo + 5) + 'Z', c, st) + gP('M' + X(-2.9) + ' ' + gn(yo + 5) + 'Q' + X(-3.6) + ' ' + gn(yo + h * 0.6) + ' ' + X(-3.6) + ' ' + gn(u - 4) + 'H' + X(-1.2) + 'Q' + X(-1.2) + ' ' + gn(yo + h * 0.6) + ' ' + X(-0.9) + ' ' + gn(yo + 5) + 'Z', d, gO(0.75)) + gP('M' + X(-4.8) + ' ' + gn(yo + 2) + 'H' + X(4.8) + 'Q' + X(4.4) + ' ' + gn(yo + 4.6) + ' ' + X(3) + ' ' + gn(yo + 5.200) + 'H' + X(-3) + 'Q' + X(-4.4) + ' ' + gn(yo + 4.6) + ' ' + X(-4.8) + ' ' + gn(yo + 2) + 'Z', mix(c, d, 0.35), st) + gR(x - 5.4, yo, 10.8, 2.4, c, st) + gR(x - 3.8, yo + 6.600, 7.6, 1.5, c, st + ' rx=".7"') + gR(x - 4.6, u - 5.4, 9.2, 2.4, c, st + ' rx="1.2"') + gR(x - 5.2, u - 3, 10.4, 3.2, c, st);
}
// Balkon mit Tiefe, in derselben Schrägansicht wie das Haus: vorn von v[0] bis v[1] auf der Höhe yv, nach hinten d weit nach links und etwas hinauf. Darunter ein Balken von t[0] bis t[1]. g: x0 x1 der Giebelwand und wie weit sie hinter der Vorderkante steht
function hpBalkon(q, o) {
  const {v, yv, t, g} = o, h = v.map(x => x - o.d), H = o.dr ? o.dr.h : HBE, yh = yv - o.d * H, yg = yv - g[2] * H, [c, d, a] = hfMat(q), W = q.win, n = Math.round((v[1] - v[0]) / 7.4), F = {balu: '#d8cdbb', kreuz: '#cdbfa8', brett: mix(c, '#ffffff', 0.2), stab: '#7c8795', gitter: '#a9694a', zucker: '#e2b27c'}[a], X = (u, k) => v[0] + (v[1] - v[0]) * u + ((h[0] + (h[1] - h[0]) * u) - (v[0] + (v[1] - v[0]) * u)) * k; let f = '', z = '';
  for (let i = 1; i < 27; i++) { const x = X(i / 27, 0), k = x - g[2] > g[0] && x - g[2] < g[1] ? g[2] : o.d; f += 'M' + gn(x - k) + ' ' + gn(yv - k * H) + 'L' + gn(x) + ' ' + yv; }
  // Boden aus Dielen bis an die Giebelwand, dort im Schatten
  const bo = [[h[0], yh], [g[0] - o.d + g[2], yh], [g[0], yg], [g[1], yg], [Math.max(g[1], h[1]), yh], [v[1], yv], [v[0], yv]];
  let s = hsPl(bo, W ? '#eef4fa' : F) + (W ? '' : gL(f, shade(F, 0.7), 0.7, gO(0.8))) + hsPl([[g[0], yg], [g[1], yg], [g[1] + 6, yg + 1], [g[0] + 6, yg + 1]], '#1a1423', gO(W ? 0.12 : 0.25));
  // linke Seite von Balken und Platte, sie endet an der Dachrinne, am Flachdach an der Wand
  const z0 = q.rf === 'flach' ? 21 : 16, li = (x, y, b, l, r, f) => hsPl([[x, y], [x - l, y - l * H], [x - r, y + b - r * H], [x, y + b]], f); s += li(t[0], yv + 5, 5.6, z0, z0, shade(mix(c, d, 0.7), 0.82));
  // Balken unter der Platte, im Schatten
  s += gR(t[0], yv + 5, t[1] - t[0], 5.6, mix(c, d, 0.5)) + gR(t[0], yv + 5, t[1] - t[0], 2, '#1a1423', gO(0.2)) + gR(t[0], yv + 9.8, t[1] - t[0], 0.9, d);
  if (a === 'balu') { for (let x = t[0] + 2.6; x < t[1] - 3; x += 5.4) z += 'M' + gn(x) + ' ' + gn(yv + 5) + 'h2.800v2.200h-2.800z'; s += gP(z, c); }
  else if (a === 'brett') { for (let x = t[0] + 8; x < t[1] - 6; x += 15.6) z += 'M' + gn(x) + ' ' + gn(yv + 5) + 'h5v3.4h-5z'; s += gP(z, d); }
  s += li(v[0] + 0.6, yv - 0.6, 6.2, 22, z0 + 1, shade(mix(c, d, 0.5), 0.88));
  // seitliche Geländer laufen zum Dach zurück, davor das vordere mit Eckpfosten
  const L = 17.5, pf = a === 'stab' ? 1.4 : 2.6, hw = a === 'stab' ? 1.5 : 2.6; s += [0, 1].map(k => gR(h[k] - hw / 2, yh - L - 0.8, hw, L + 1, c, ' stroke="' + d + '" stroke-width=".5"') + (W ? gR(h[k] - hw / 2 - 0.3, yh - L - 2.2, hw + 0.6, 1.8, '#ffffff', ' rx=".9"') : '') + hfGel(q, w => { const u = k ? w : 1 - w; return [h[k] + (v[k] + (k ? -pf : pf) - h[k]) * u, yh + (yv - yh) * u, 0.45]; }, 4, L)).join('');
  s += gR(v[0], yv - 0.6, v[1] - v[0], 6.2, c, ' rx="1"') + gR(v[0] + 0.5, yv - 0.4, v[1] - v[0] - 1, 1, mix(c, '#ffffff', 0.6)) + gR(v[0], yv + 3.8, v[1] - v[0], 1.8, d, ' rx=".9"');
  s += hfGel(q, u => [v[0] + pf + (v[1] - v[0] - 2 * pf) * u, yv - 0.4, 1], a === 'kreuz' ? n + n % 2 : n, L) + hfPfo(q, v[0] + pf, yv - 0.4, L + 2) + hfPfo(q, v[1] - pf, yv - 0.4, L + 2);
  if (W) { let e = ''; [0.025, 0.1, 0.17, 0.27, 0.44, 0.52, 0.68, 0.78, 0.87, 0.965].forEach((u, i) => { e += 'M' + gn(v[0] + (v[1] - v[0]) * u) + ' ' + gn(yv + 4.8) + 'h3l-1.500 ' + (4 + (i * 5) % 7) + 'z'; }); s += gP(e, '#dcecf8') + gP(e.replace(/h3l-1\.500/g, 'h1.200l-.6'), '#fff', gO(0.9)) + gP(gCap(v[0] + 0.6, v[1] - 0.6, yv + 0.8, 3.6, 5), '#fff'); }
  return s;
}
// Alles zusammen: Schatten auf der Wand, Säulen, Balkon. o: m Säulen, y Standlinie, v yv t d g wie beim Balkon
function hpVorbau(q, o) {
  const yo = o.yv + 10.4, P = o.m, [l, r] = o.t; let s = [0, 1, 2, 3, 4, 5, 6].map(k => hsPl([[l - 9 + k * 1.7, yo - 1.4], [r + 3 - k * 1.7, yo - 1.4], [r - 2 - k * 1.7, yo + 34 - k], [l - 14 + k * 1.7, yo + 34 - k]], 'url(#hg-hpb)')).join(''); // in Lagen, damit der Schatten am Rand weich ausläuft
  s += gP(P.map(x => 'M' + gn(x - 19) + ' ' + gn(yo) + 'h5.4V' + (o.y - 14) + 'h-5.4z').join(''), '#1a1423', gO(0.07));
  // jede Säule steht senkrecht, Fuß und Kopf folgen der Richtung des Balkens. So stehen die linken weiter vorn als die rechten
  const D = o.dr, sn = D.s / D.k; return s + P.map((x, i) => { const t = hpSaeule(q, x, yo, o.y, i, i ? 10.5 : Math.min(10.5, x - D.auf([l, 0])[0] - 3), i < P.length - 1 ? 10.5 : Math.min(10.5, D.auf([r, 0])[0] - x - 3)); return '<g transform="matrix(1 ' + gn4(-sn) + ' 0 1 0 ' + gn4(sn * D.m) + ')">' + t + '</g>'; }).join('') + D.um(hpBalkon(q, o));
}
// Wo die Säulen vor dem Haus stehen, G.vs in der Hausform. hpNeben schiebt eine Stelle x so weit zur Seite, dass b Platz bleibt, hpLuecke teilt eine Strecke an den Säulen
const hpM = q => (q.G.vs && q.o('door') ? q.G.vs.m : []);
const hpNeben = (q, x, b) => { const m = hpM(q).find(m => Math.abs(x - m) < b); return m == null ? x : x > m ? m + b : m - b; };
const hpLuecke = (q, a, z) => hpM(q).reduce((L, m) => L.flatMap(([l, r]) => [[l, Math.min(r, m - 7)], [Math.max(l, m + 7), r]].filter(k => k[1] - k[0] > 6)), [[a, z]]);
const hpDefs = '<linearGradient id="hg-hpb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1423" stop-opacity=".08"/><stop offset=".3" stop-color="#1a1423" stop-opacity=".044"/><stop offset="1" stop-color="#1a1423" stop-opacity="0"/></linearGradient>';
