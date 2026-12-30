// --- Feinheiten am Haus: lebendige Ziegel, First, Balkenköpfe, Eckquader, Fenstergesimse, Laternen, Rankpflanzen und kleine Büsche am Sockel.
// Sie richten sich nach Wand, Dach, Fenstern und Jahreszeit, gehören zum jeweiligen Teil und kosten nichts extra
const hdHell = q => (q.G && q.G.hell) || mix(q.wall, '#ffffff', 0.55), /* q.G.hell: Farbe der Zierteile, wenn eine Hausform sie selbst bestimmt */ hdHolz = q => (['holz', 'leisten', 'block', 'schuppen'].includes(q.wm)), hdQuad = q => ['putz', 'klinker', 'efeu', 'kachel'].includes(q.wm), hdNeu = q => q.wm === 'platte' || q.rf === 'flach';
// Eckquader wie am Turm, damit Haus und Turm zusammengehören. x0 x1 Kanten der Vorderwand, y0 bis y1
function hdEck(q, x0, x1, y0, y1, sei) {
  const hl = hdHell(q), hd = shade(q.wall, 0.8), se = shade(hl, 0.8); let a = '', b = '', c = '';
  for (let y = y0, i = 0; y < y1 - 6; y += 11.4, i++) { const l = i % 2 ? 9 : 14, m = i % 2 ? 11 : 7, d = 'h' + l + 'v9.6h-' + l + 'z'; a += 'M' + x0 + ' ' + gn(y) + d + 'M' + (x1 - l) + ' ' + gn(y) + d; b += 'M' + x0 + ' ' + gn(y + 9.6) + 'h' + l + 'M' + (x1 - l) + ' ' + gn(y + 9.6) + 'h' + l; if (sei) c += 'M' + x0 + ' ' + gn(y) + 'l' + -m + ' ' + gn(-m * 0.147) + 'v9.6l' + m + ' ' + gn(m * 0.147) + 'z'; }
  return gP(a, hl) + gL(b, hd, 0.8, gO(0.7)) + (c ? gP(c, se) : '');
}
// Wände: Licht, das von rechts über den Putz streift, Gesims, Balkenköpfe, Ecken
function hdWand(q, s) {
  const roof = q.o('roof'), hl = hdHell(q), b = q.G.b, x0 = b.x0, x1 = b.x1, e = b.e, w = b.w, y = e + 21, ru = q.G.ruhig && q.wm === 'putz'; if (!roof) return s; if (q.rf === 'flach') return s + (hdQuad(q) && !ru ? hdEck(q, x0, x1, e - 48, e, true) + hdEck(q, x0, x1, e + 14, 302, true) : '');
  s += gR(x0, e, w, 304 - e, 'url(#hg-dli)');
  if (q.wm === 'putz') { const r = gRnd(31); let d = '', h = ''; for (let i = 0; i < 26; i++) { const x = x0 + 7 + r() * (w - 20), v = e + 28 + r() * (270 - e); if (i % 2) d += gBlob(x, v, 5 + r() * 12, 2 + r() * 3, 7, i); else h += gBlob(x, v, 5 + r() * 14, 2 + r() * 3, 7, i); } s += gP(d, shade(q.wall, 0.86), gO(0.16)) + gP(h, '#ffffff', gO(0.22)); }
  if (hdQuad(q) && !ru) s += hdEck(q, x0, x1, e + 26, 302, true);
  if (q.rt !== 'reet' && q.wm !== 'platte' && !ru) s += hdKopf(q, x0 + 7, x1 - 3, e + 14); // Balkenköpfe unter der Rinne, darunter ein Gesims
  if (hdBand(q)) s += (ru || q.G.gs0 ? '' : gR(x0, y, w, 3.4, hl) + gR(x0, y + 3.4, w, 1.2, '#1a1423', gO(0.16)) + gP(b.s('M233 233L138 219V222.4L233 236.4Z'), shade(hl, 0.8))) + gR(x0 - 0.4, 302.4, w + 1.9, 2.8, hl) + gP(b.s('M233 302.4L138 288.4V291.2L233 305.2Z'), shade(hl, 0.78)) + gR(x0, 305.2, w, 1.4, '#1a1423', gO(0.2));
  return s;
}
const hdBand = q => !['fachwerk', 'platte', 'block', 'lebkuchen'].includes(q.wm);
const hdKopf = (q, x0, x1, y) => { let a = '', b = ''; const c = hdHolz(q) || q.wm === 'fachwerk' ? shade('#8a6244', 0.95) : shade(hdHell(q), 0.86); for (let x = x0; x < x1; x += 13.4) { a += 'M' + gn(x) + ' ' + gn(y) + 'h5.4v6h-5.4z'; b += 'M' + gn(x) + ' ' + gn(y + 5.2) + 'h5.4v.9h-5.4z'; } return gP(a, c) + gP(b, shade(c, 0.66)); };
// Zierrat über einem Fenster der Vorderwand
function hdGesims(q) {
  const f = q.fe, hl = hdHell(q), d = shade(q.wall, 0.7); if (q.wm === 'platte' || ['pano', 'papier'].includes(f) || q.wm === 'lebkuchen') return '';
  const rund = {glas: 'M-7 254A30 20 0 0 1 53 254', bogen: 'M-7 254A30 20 0 0 1 53 254', spitz: 'M-7 262C-6 246 8 236 23 229.5C38 236 52 246 53 262', rund: 'M-7 264a30 30 0 1 1 60 0a30 30 0 1 1-60 0'}[f];
  return '<g>' + (rund ? gL(rund, d, 6, ' style="stroke-linecap:butt"' + gO(0.35)) + gL(rund, hl, 4.4, ' style="stroke-linecap:butt"') : hdHolz(q) || q.wm === 'fachwerk' ? gR(-7, 232.6, 60, 4.6, q.wm === 'holz' ? '#fbf8f0' : q.wm === 'fachwerk' ? '#5f4029' : mix(q.wall, '#fbf8f0', 0.75), ' rx="1"') + gR(-7, 236.2, 60, 1.2, '#1a1423', gO(0.2)) : gP('M-8 230.5H54L51 233.4H-5Z', hl) + gP('M-5 233.4H51V237.4H-5Z', shade(hl, 0.93)) + gP('M19 229H27L25.6 238H20.4Z', mix(hl, '#ffffff', 0.4), ' stroke="' + shade(hl, 0.78) + '" stroke-width=".6"') + gR(-5, 237.2, 56, 1.4, '#1a1423', gO(0.16))) + '</g>';
}
// Umriss der Vorderseite eines Dachs, wie im Musterhaus
const hdFl = rf => (rf === 'sattel' ? [[219, 222], [171.5, 112], [614.5, 112], [662, 222]] : HSF[rf].f);
// First aus einzelnen Steinen von a bis z in Höhe y, bei Reet ein Zopf aus Heide. e Gefälle nach rechts
function hdFirst(q, a, z, y, e) {
  const c = q.rfc, n = q.rt === 'reet' ? Math.floor((z - a + 6) / 12) : Math.round((z - a) / 12.6), Y = (x, d) => gn(y + d + (x - a) * (e || 0)); let p = '', l = '';
  if (q.rt === 'reet') { p = 'M' + gn(a - 3) + ' ' + Y(a - 3, 4) + 'V' + Y(a - 3, -3) + 'Q' + gn(a - 1) + ' ' + Y(a, -6.5) + ' ' + gn(a + 4) + ' ' + Y(a + 4, -6.5) + 'L' + gn(z - 4) + ' ' + Y(z - 4, -6.5) + 'Q' + gn(z + 1) + ' ' + Y(z, -6.5) + ' ' + gn(z + 5) + ' ' + Y(z + 5, 4); for (let i = 0; i < n; i++) p += 'q-6 7-12 ' + gn(-12 * (e || 0)); return gP(p + 'Z', '#6f5a3c') + gL('M' + gn(a + 2) + ' ' + Y(a, -4.5) + 'L' + gn(z - 2) + ' ' + Y(z, -4.5), '#a58a5e', 1.4) + gL([...Array(n)].map((_, i) => 'M' + gn(a + 4 + i * 12) + ' ' + Y(a + 4 + i * 12, -5) + 'l5 8M' + gn(a + 9 + i * 12) + ' ' + Y(a + 9 + i * 12, -5) + 'l-5 8').join(''), '#4f3f2a', 0.8); }
  if (['blech', 'kupfer', 'gras'].includes(q.rt)) return gL('M' + gn(a) + ' ' + Y(a, -0.6) + 'L' + gn(z) + ' ' + Y(z, -0.6), shade(c, 0.82), 5.6) + gL('M' + gn(a) + ' ' + Y(a, -2) + 'L' + gn(z) + ' ' + Y(z, -2), mix(c, '#ffffff', 0.5), 1.5, gO(0.7));
  const w = (z - a + 4) / n; for (let i = 0; i < n; i++) { const x = a - 2 + i * w; p += 'M' + gn(x) + ' ' + Y(x, 3) + 'V' + Y(x, -1.6) + 'Q' + gn(x) + ' ' + Y(x, -4.6) + ' ' + gn(x + 3) + ' ' + Y(x + 3, -4.6) + 'L' + gn(x + w + 1) + ' ' + Y(x + w + 1, -4.6) + 'V' + Y(x + w + 1, 3) + 'Z'; l += 'M' + gn(x + w) + ' ' + Y(x + w, -4.2) + 'V' + Y(x + w, 2.6); }
  return gP(p, shade(c, 0.86)) + gL(l, shade(c, 0.52), 1.1) + gL('M' + gn(a) + ' ' + Y(a, -3) + 'L' + gn(z) + ' ' + Y(z, -3), mix(c, '#ffffff', 0.45), 1.2, gO(0.6));
}
// Goldene Kugeln auf der Firstspitze
const hdKugel = (q, x, y) => gL('M' + gn(x) + ' ' + gn(y - 2) + 'v-12', '#6b7280', 1.5) + gC(x, y - 9, 2.4, '#f0c04c') + gC(x, y - 15, 1.5, '#f0c04c') + (q.win ? '' : gC(x - 0.7, y - 9.8, 0.8, '#fff', gO(0.8)));
// Hellere und dunklere Ziegel, in der Schräge der Deckung verstreut. F Fläche, h Höhe
const hdZg = {biber: [14, 11, (x, y) => 'M' + x + ' ' + y + 'v5a7 5.4 0 0 0 14 0v-5z'], pfanne: [12, 13, (x, y) => 'M' + x + ' ' + y + 'h12v11.4h-12z'], schiefer: [9, 7, (x, y) => 'M' + x + ' ' + y + 'h9v7h-9z'], schindel: [9, 10, (x, y) => 'M' + x + ' ' + y + 'h8v9.4h-8z']};
function hdZiegel(q, id, F, k, x0, y0, w, h, sd) {
  const zg = hdZg[q.rt], c = q.rfc, W = q.win; if (!zg) return ''; const r = gRnd(sd || 17), n = Math.round(120 * w * h / 50800); let d = '', l = '';
  for (let i = 0; i < n; i++) { const j = Math.floor(r() * (h - 2) / zg[1]), x = Math.floor(r() * w / zg[0]) * zg[0] + (j % 2 ? zg[0] / 2 : 0) - zg[0], y = j * zg[1]; if (y < (W ? 0.67 * h : 4) || (W && y > 0.84 * h)) continue; if (i % 5 < 3) d += zg[2](x, y); else l += zg[2](x, y); }
  return d || l ? '<clipPath id="' + id + '"><path d="M' + F.map(p => gn(p[0]) + ' ' + gn(p[1])).join('L') + 'Z"/></clipPath><g clip-path="url(#' + id + ')"><g transform="matrix(1 0 ' + gn4(k) + ' 1 ' + gn(x0) + ' ' + gn(y0) + ')">' + gP(d, shade(c, 0.62), gO(0.3)) + gP(l, mix(c, '#ffffff', 0.55), gO(0.24)) + '</g></g>' : '';
}
function hdDach(q, s) {
  const rf = q.rf, W = q.win, b = q.G.b; if (rf === 'flach') return s;
  const H = HSF[rf], F = b.v(hdFl(rf)), a = b.X(H.ri[0]), z = b.X(H.ri[1]);
  if (!H.u) s += hdZiegel(q, 'hg-dfl', F, 0.4318 * b.sk / b.h, b.X(171.5), b.f, b.w + 58 * b.sk, 110 * b.h);
  s += hsPl(F, 'url(#hg-dso)') + (H.u ? hsPl(b.v(H.u), 'url(#hg-dso)') : '');
  if (!W) s += hdFirst(q, a, z, b.f);
  if (['sattel', 'mansard', 'tonne'].includes(rf)) s += hdKugel(q, a, b.f);
  if (rf === 'sattel' && !['stein', 'quader'].includes(q.wm)) { let u = ''; const A = b.v([[219, 229]])[0], B = b.v([[171.5, 120]])[0], n = Math.round(13 * b.h); for (let i = 1; i < n; i++) { const t = i / n; u += 'M' + gn(A[0] + (B[0] - A[0]) * t - 3.3) + ' ' + gn(A[1] + (B[1] - A[1]) * t + 0.6) + 'a2.7 2.7 0 0 0 5.2 1.6z'; } s += gP(u, '#fbf6ec', ' stroke="#cfc6b6" stroke-width=".5"'); }
  return s;
}
// Vordach auf zwei Säulen
function hdVord(q) {
  const c = q.rfc || q.roof, sa = q.G.hv || q.wm === 'fachwerk' || hdHolz(q) || q.wm === 'lebkuchen' ? '#8a5f38' : '#f6f1e6', sd = shade(sa, 0.78); let s = '';
  [376.4, 438.4].forEach(x => { s += gR(x, 266, 5.2, 63, sa) + gR(x + 3.4, 266, 1.8, 63, sd, gO(0.7)) + gR(x - 1.4, 263.6, 8, 3.4, sa, ' stroke="' + sd + '" stroke-width=".6"') + gR(x - 1.6, 327, 8.4, 4.2, sa, ' stroke="' + sd + '" stroke-width=".6"'); });
  s += gP('M376 268H444V271.400H376Z', '#1a1423', gO(0.16)) + gP('M374 262L410 238.600L446 262Z', mix(q.wall, '#fffdf8', 0.75)) + gP('M374 262L410 238.6L446 262V258L410 234.600L374 258Z', '#1a1423', gO(0.14));
  s += gC(410, 254, 5, '#f0c04c') + gC(410, 254, 3, '#fbe3a0') + gL([0, 45, 90, 135, 180, 225, 270, 315].map(w => { const a = w * Math.PI / 180, x = Math.cos(a), y = Math.sin(a); return y > 0.9 ? '' : 'M' + gn(410 + x * 6.2) + ' ' + gn(254 + y * 6.2) + 'L' + gn(410 + x * 8.2) + ' ' + gn(254 + y * 8.2); }).join(''), '#e0a93c', 1.2);
  s += gR(371, 261, 78, 4.6, '#fffdf8', ' rx="1"') + gR(371, 264.4, 78, 1.4, '#c9bfae') + gP('M366 263.600L410 233L454 263.600L449.400 267L410 239.600L370.600 267Z', c) + gP('M366 263.6L410 233L454 263.6L452.600 264.600L410 235.400L367.400 264.600Z', mix(c, '#ffffff', 0.3)) + gL('M370.6 267L410 239.6L449.4 267', '#fffdf8', 2) + gL('M376 262.400l3 3M383 257.500l3 3M390 252.600l3 3M397 247.700l3 3M444 262.400l-3 3M437 257.500l-3 3M430 252.600l-3 3M423 247.700l-3 3', shade(c, 0.62), 0.9) + gC(410, 233, 2.4, shade(c, 0.8));
  return s;
}
const hdVordS = () => gP('M365 263C374 255 400 236 410 229.600C420 236 446 255 455 263Q449 264.600 444 259.600Q438 260 432 252.600Q424 252 418 244.600Q414 246 410 241Q405 247 399 246Q394 254 387 253.600Q381 261.600 375 260.600Q371 264.600 365 263Z', 'url(#hg-snow)');
// Laternen neben der Tür, bei Häusern mit Balkon über dem Eingang hängt eine am Balkon. q.G.la: x oder [x, y]
const hdLaO = q => (q.ds === 'modern' && !q.G.laF ? [] : q.G.la.map(l => (Array.isArray(l) ? l : [l, 280])));
const hdLat = q => hdLaO(q).map(([x, y], i) => (Array.isArray(q.G.la[i]) ? gL('M' + x + ' ' + (y - 8) + 'v-6', '#2f3743', 1.4) : gL('M' + x + ' 273v-3.4' + (i ? 'h-5' : 'h5'), '#2f3743', 1.4)) + gP('M' + (x - 4.6) + ' ' + (y - 4.4) + 'L' + x + ' ' + (y - 8.6) + 'L' + (x + 4.6) + ' ' + (y - 4.4) + 'Z', '#2f3743') + gP('M' + (x - 3.7) + ' ' + (y - 4.4) + 'h7.4l-1.1 9.4h-5.2z', '#fff3cf', ' stroke="#2f3743" stroke-width="1"') + gL('M' + x + ' ' + (y - 4) + 'v8.6', '#2f3743', 0.7) + gR(x - 2.8, y + 4.8, 5.6, 1.6, '#2f3743')).join('');
const hdLatL = q => hdLaO(q).map(([x, y]) => gC(x, y, 21, 'url(#hg-glow)', gO(q.k === 'night' ? 0.85 : 0.5)) + gP('M' + (x - 3) + ' ' + (y - 3.8) + 'h6l-.9 8.2h-4.2z', '#ffe7a0')).join('');
// Grün am Haus: Kletterrose am Spalier neben der Tür, Efeu oder wilder Wein an der rechten Ecke, kleine Büsche am Sockel
const hdGruF = q => (q.win ? ['#5f7d63', '#7d9a80'] : q.se === 'autumn' ? ['#b5482a', '#df8a34'] : q.se === 'spring' ? ['#6aab58', '#98cc74'] : ['#3d8a4a', '#66b05c']);
function hdRose(q, m) { // Spalier, m Mitte
  const W = q.win, se = q.se, G = hdGruF(q), r = gRnd(41); let s = '', d = '', l1 = '', l2 = '', b = []; for (let x = -10.5; x <= 11.5; x += 5.5) d += 'M' + gn(m + x) + ' 246V325'; for (let y = 254; y < 324; y += 11) d += 'M' + gn(m - 12.5) + ' ' + y + 'h26'; s += gL(d, '#a9825a', 1.2, gO(0.9)) + hbAn(m - 474.5, 0, gL('M474 326C468 306 482 296 473 278C468 266 478 258 474 248M474 318C484 306 484 290 480 276', '#6b4f36', 1.8));
  for (let i = 0; i < 15; i++) { const y = 247 + i * 5.2, x = m + Math.sin(i * 1.3) * 6.5; l1 += gLeaves(x, y, 8, 4, W ? 1 : 6, 70 + i, 3.2); if (!W) l2 += gLeaves(x + 2, y - 1, 7, 3, 3, 90 + i, 2.6); if (i % 2 === 0) b.push([x + (r() - 0.5) * 9, y + (r() - 0.5) * 4]); }
  s += gP(l1, G[0]) + (l2 ? gP(l2, G[1]) : '');
  if (se === 'summer' || se === 'spring') s += b.map((p, i) => gP(gBlob(p[0], p[1], 3.1, 2.9, 6, i + 2), ['#f08aa6', '#fbd3dd', '#e85f84'][i % 3]) + gC(p[0], p[1], 1, '#c93f68')).join(''); else if (!W) s += b.map(p => gC(p[0], p[1], 1.5, '#8f2a2e')).join(''); else s += gP(gCap(m - 11.5, m + 12.5, 254, 2.6, 4) + gCap(m - 11.5, m + 12.5, 287, 2.4, 7), '#fff'); return s;
}
function hdRanke(q, x1, y0, y1, k) { // Ranken an einer rechten Hausecke, k zarter
  const W = q.win, G = hdGruF(q), z = k || 1, n = k ? 5 : 8, h = (y0 - y1) / 82; let a = '', b = ''; for (let i = 0; i < 24; i++) { const t = i / 23, y = y0 - t * (y0 - y1), w = (11 - t * 6 + Math.sin(i * 1.7) * 2.6) * z, x = x1 + 1 - w; a += gLeaves(x, y, w, 4, W ? 2 : n, 140 + i, 3.7); if (!W) b += gLeaves(x - 1, y - 1, w * 0.8, 3, n >> 1, 180 + i, 3); } return hbAn(x1 - 645, y0 + 2 - 326 * h, gL('M640 326C634 304 644 288 638 268C636 258 642 250 641 242', '#6b4f36', 1.6), 1, h) + gP(a, G[0]) + (b ? gP(b, G[1]) : '');
}
function hdBusch(q, B) { // Büsche am Sockel: x, Größe, Boden
  const W = q.win, se = q.se, c = q.c.hedge; return B.map(([x, z, y], i) => { const Y = y || 341; return gE(x, Y + 0.4, z * 1.2, 2, '#14222f', gO(0.2)) + gP(gBlob(x, Y - z * 0.7, z, z * 0.86, 9, i + 3), mix(c[0], c[1], 0.1)) + gP(gBlob(x - z * 0.2, Y - z * 0.95, z * 0.68, z * 0.5, 8, i + 9), mix(c[0], '#ffffff', 0.18)) + (W ? gP(gCap(x - z * 0.8, x + z * 0.8, Y - z * 1.25, 3, i + 2), '#fff') : se === 'spring' || se === 'summer' ? [0, 1, 2, 3].map(j => gC(x - z * 0.55 + j * z * 0.36, Y - z * (0.7 + ((j * 7 + i) % 3) * 0.28), 1.1, ['#c7a3ea', '#fff', '#f7c6d5'][i % 3])).join('') : ''); }).join('');
}
function hdGruen(q) {
  if (q.wm === 'platte') return q.G.deko ? q.G.deko(q) : ''; const G = q.G, b = G.b;
  return (q.wm !== 'lebkuchen' && G.sp ? hdRose(q, G.sp) : '') + (!['lebkuchen', 'efeu'].includes(q.wm) && G.ra !== 0 ? hdRanke(q, G.ra || b.x1, 324, 242) : '') + (q.o('grass') ? hdBusch(q, G.bu) : '') + (G.deko ? G.deko(q) : '');
}
// --- Fundament aus gegossenem Beton: oben ringsum ein schmaler Rand, auf dem das Haus steht, vorn und an der Seite die Stöße und Ankerlöcher der Schalung, unten feucht und etwas Moos,
// davor ein Streifen Kies. BET: vorn, Seite, oben, Kante, Fuge
const BET = ['#b2b7b9', '#8b9194', '#dcdfde', '#f3f5f3', '#878e91'];
// Stirnseite von a bis z auf der Höhe y0 bis y1. m bildet Punkte in die Seite ab, k Abstand der Stöße
function hdBeton(q, a, z, y0, y1, k, seed, m, sei) {
  const M = m || ((x, y) => [x, y]), P = (x, y) => { const p = M(x, y); return gn(p[0]) + ' ' + gn(p[1]); }, r = gRnd(seed), h = y1 - y0, n = Math.max(1, Math.round((z - a) / k)), w = (z - a) / n, d = sei ? shade(BET[4], 0.78) : BET[4]; let fu = '', li = '', br = '', lo = '', la = '', po = '', st = '';
  let s = hsPl([M(a, y0), M(z, y0), M(z, y1), M(a, y1)], 'url(#hg-bet' + (sei ? 'S' : 'F') + ')');
  for (let i = 0; i < n; i++) { const x = a + i * w; if (i) { fu += 'M' + P(x, y0 + 0.4) + 'L' + P(x, y1); li += 'M' + P(x + 0.9, y0 + 0.8) + 'L' + P(x + 0.9, y1 - 1); } [0.24, 0.76].forEach(t => { const c = M(x + w * t, y0 + h * 0.5); lo += 'M' + gn(c[0] - 1) + ' ' + gn(c[1]) + 'a1 1 0 0 0 2 0a1 1 0 0 0-2 0z'; la += 'M' + gn(c[0] - 0.9) + ' ' + gn(c[1] + 0.7) + 'a1 1 0 0 0 1.8 0'; }); [0.31, 0.68].forEach((t, j) => { const u = x + 2 + r() * w * 0.2, v = x + w - 2 - r() * w * 0.25; br += 'M' + P(u, y0 + h * t) + 'L' + P(v, y0 + h * (t + (r() - 0.5) * 0.02)); }); }
  for (let i = 0; i < n * 7; i++) po += 'M' + P(a + 1 + r() * (z - a - 2), y0 + 1.6 + r() * (h - 3)) + 'h.01';
  for (let i = 0; i < n * 1.4; i++) { const x = a + 3 + r() * (z - a - 8), l = h * (0.3 + r() * 0.5), u = 1.2 + r() * 2; st += 'M' + P(x, y0 + 0.6) + 'L' + P(x + u, y0 + 0.6) + 'L' + P(x + u * 0.7, y0 + l) + 'L' + P(x + u * 0.3, y0 + l * 0.8) + 'Z'; }
  s += gP(st, '#4e565a', gO(0.13)) + gL(br, d, 0.6, gO(0.5)) + gL(po, d, 0.9, ' stroke-linecap="round"' + gO(0.75)) + gL(fu, d, 1) + gL(li, '#ffffff', 0.6, gO(sei ? 0.18 : 0.45)) + gP(lo, shade(d, 0.8)) + gL(la, '#ffffff', 0.5, gO(sei ? 0.2 : 0.5));
  // feuchter Rand am Boden
  let f = 'M' + P(a, y1) + 'L' + P(a, y1 - h * 0.26); for (let x = a; x < z - 0.1;) { const e = Math.min(z, x + 9 + r() * 9); f += 'L' + P(e, y1 - h * (0.14 + r() * 0.2)); x = e; } return s + gP(f + 'L' + P(z, y1) + 'Z', '#3f4a42', gO(sei ? 0.24 : 0.2));
}
// Kies vor der Wand, in q.G.ki stehen Lücken als [links, rechts]
function hdKies(q, x0, x1, t) {
  const W = q.win, L = [[x0, x1]]; (q.G.ki || [[369, 451]]).forEach(([l, m]) => { const e = L.pop(); if (l > e[0] && m < e[1]) L.push([e[0], l], [m, e[1]]); else L.push(e); });
  let k = ''; const r = gRnd(12), F = W ? ['#ffffff', '#dfe8f0', '#cfdbe6'] : ['#c9c3b8', '#a49d92', '#857f77', '#ddd8cf']; const N = F.map(() => ''); for (let i = 0; i < 26; i++) { const x = (i * 3.7) % 40, y = 0.9 + ((i * 7) % 5) * 1.05, a = 1.1 + r() * 0.8, b = 0.75 + r() * 0.35; [0, 40, -40].forEach(d => { if (x + d > -3 && x + d < 43) N[i % F.length] += 'M' + gn(x + d - a) + ' ' + gn(y) + 'a' + gn(a) + ' ' + gn(b) + ' 0 1 0 ' + gn(2 * a) + ' 0a' + gn(a) + ' ' + gn(b) + ' 0 1 0 ' + gn(-2 * a) + ' 0z'; }); } k = N.map((d, i) => gP(d, F[i])).join('');
  const pat = (id, tr) => '<pattern id="' + id + '" width="40" height="6" patternUnits="userSpaceOnUse" patternTransform="' + tr + '">' + gR(0, 0, 40, 6, W ? '#eef3f8' : '#6f6a62') + k + '</pattern>', g = 'url(#hg-kie)';
  let s = pat('hg-kie', 'translate(' + gn(x0) + ' 340.4)') + pat('hg-kiS', 'matrix(-1 ' + -HBE + ' 0 1 ' + gn(x0) + ' 340.4)') + hsPl([[x0, 340.4], [x0 - t, 340.4 - t * HBE], [x0 - t - 6, 340.8 - t * HBE], [x0 - 7, 346]], 'url(#hg-kiS)');
  L.forEach(([a, z], i) => { const e = i === L.length - 1; s += hsPl([[a, 340.4], [z, 340.4], [z + (e ? 6 : 0), 345.6], [a - (i ? 0 : 7), 346]], g); }); return s + L.map(([a, z], i) => gP([...Array(Math.max(0, Math.floor((z - a) / 21)))].map((_, j) => gGras(a + 6 + j * 21 + ((j * 7 + i * 5) % 9), 346.6, q)).join(''), W ? '#dfe9f1' : q.se === 'autumn' ? '#8f9a48' : '#5da24d')).join('');
}
// kleines Grasbüschel, das über den Rand wächst
const gGras = (x, y) => 'M' + gn(x - 2.6) + ' ' + gn(y) + 'q-.6-2.6-2-3.8q2.200 .6 2.800 2.200q-.1-2.600 .6-4.200q1 1.800 1 4q.8-1.800 2.400-2.600q-1.200 1.800-1.400 4.400z';
function hdFund(q) {
  const {b} = q.G, wa = q.o('walls'), W = q.win, X0 = b.x0 - 8, X1 = (q.G.fx || b.x1) + 8, t = b.d + 8, h = t * HBE, S = (u, y) => [X0 - u, y - u * HBE], zug = l => 'M' + l.map(p => gn(p[0]) + ' ' + gn(p[1])).join('L');
  // Schatten auf dem Rasen, nach vorn auslaufend
  let s = [0.25, 0.5, 0.75, 1].map(k => { const y = 6 + 14 * k, x = 40 + 44 * k; return gP('M' + gn(X0 + 90) + ' 344L' + zug([S(t, 341)]).slice(1) + 'L' + gn(X0 - t - x) + ' ' + gn(341 - h + y * 0.55) + 'Q' + gn(X0 - t - x - 6) + ' ' + gn(341 - h + y * 0.85) + ' ' + gn(X0 - t - x + 14) + ' ' + gn(341 - h + y) + 'L' + gn(X0 - 60) + ' ' + gn(341 + y) + 'Q' + gn(X0 + 16) + ' ' + gn(341 + y * 1.08) + ' ' + gn(X0 + 90) + ' 344Z', 'url(#hg-shl)', gO(wa ? 0.26 : 0.12)); }).join('') + gShadow((X0 + X1) / 2, 344, (X1 - X0) / 2 + 18, 8, 0.85);
  s += hdKies(q, X0, X1, t) + hsPl([S(t, 340.6), [X0, 340.6], [X1, 340.6], [X1 + 1, 343], [X0 - 1, 343.2], S(t + 2, 342.4)], '#14202a', gO(W ? 0.16 : 0.3));
  // Oberseite
  s += hsPl([[X0, 326], S(t, 326), [X1 - t, 326 - h], [X1, 326]], BET[2]);
  if (wa) s += hsPl([[b.x0, 326.4], [b.x0 - b.d, 326.4 - b.d * HBE], [b.x0 - b.d - 5, 326.4 - (b.d + 0.4) * HBE], [b.x0 - 5, 326.3]], '#1a1423', gO(0.24));
  else s += hdPlatte(q);
  s += hdBeton(q, 0, t, 326, 341, 31, 6, S, true) + hdBeton(q, X0, X1, 326, 341, 44, 4) + gL(zug([S(t, 326.4), [X0, 326.4]]), mix(BET[1], '#ffffff', 0.42), 1.3) + gL(zug([[X0 - 0.4, 326.3], [X1, 326.3]]), BET[3], 1.7) + gL(zug([[X0, 327.7], [X1, 327.7]]), BET[4], 0.6, gO(0.5)) + gL(zug([[X0, 327], [X0, 340.6]]), '#ffffff', 0.9, gO(0.4));
  if (!W) { const g = q.se === 'autumn' ? '#7f8a3e' : '#6b9a4c'; let m = ''; [[X0 + 7, 0], [X1 - 62, 3]].forEach(([x, i]) => { m += gLeaves(x, 340.4, 6, 1.3, 8, 60 + i, 1.5); }); [24, 71].forEach((u, i) => { const p = S(Math.min(t - 6, u), 340.4); m += gLeaves(p[0], p[1], 6, 1.3, 8, 70 + i, 1.5); }); s += gP(m, g, gO(0.85)); }
  if (W) s += wa ? gSnow(X0 + 4, 346, 340.5, 3.6, 3) + gSnow(451, X1 - 4, 340.5, 3.6, 4) + '<g transform="matrix(-1 ' + -HBE + ' 0 1 ' + gn(X0) + ' 0)">' + gP(gCap(-2, t + 4, 342.4, 4.2, 13), '#ffffff') + '</g>' : '';
  return s;
}
// Zwei Stufen vor der Haustür, unten die breite
function hdStufen(q) {
  const st = (a, z, y, h, t, i) => { const r = gRnd(30 + i); let p = '', g = ''; for (let j = 0; j < 12; j++) p += 'M' + gn(a + 3 + r() * (z - a - 6)) + ' ' + gn(y + 2 + r() * (h - 3)) + 'h.01'; for (let j = 0; j < 5; j++) { const x = a + 9 + r() * (z - a - 26); g += 'M' + gn(x) + ' ' + gn(y - t * (0.25 + r() * 0.5)) + 'h' + gn(6 + r() * 9); } return gR(a, y, z - a, h, 'url(#hg-betF)') + gP('M' + a + ' ' + y + 'L' + (a + 5) + ' ' + gn(y - t) + 'H' + (z - 5) + 'L' + z + ' ' + y + 'Z', BET[2]) + gL(g, '#ffffff', 0.7, gO(0.6)) + gL(p, BET[4], 0.9, ' stroke-linecap="round"' + gO(0.7)) + gL('M' + a + ' ' + gn(y + 0.4) + 'H' + z, BET[3], 1.5) + gL('M' + a + ' ' + gn(y + 1.8) + 'H' + z, BET[4], 0.6, gO(0.5)); };
  return gR(368, 340.6, 84, 2.4, '#14202a', gO(0.22)) + st(372, 448, 332, 10, 4, 0) + gR(380, 329.400, 60, 2.6, '#1a1423', gO(0.2)) + st(380, 440, 322, 10, 3, 1);
}
// Solange die Wände fehlen, sieht man die Bodenplatte: geglättet, mit angezeichneten Wänden und Eisen, an denen es weitergeht
function hdPlatte(q) {
  const {b, mi: m} = q.G, r = gRnd(9), H = d => 326 - 3 - d * HBE, p = (a, d) => gn(a - d) + ' ' + gn(H(d)), D = b.d - 9, a0 = b.x0 + 4, a1 = b.x1 - 4; let g = '', e = '', s = '';
  for (let i = 0; i < 22; i++) { const x = b.x0 + r() * (b.w - 30), d = 4 + r() * (b.d - 12), l = 10 + r() * 26; g += 'M' + p(x, d) + 'q' + gn(l / 2) + ' ' + gn(-1.6 - r()) + ' ' + gn(l) + ' 0'; }
  s += gL(g, '#ffffff', 1.4, gO(0.4)) + gL(g.replace(/M([\d.]+) ([\d.]+)/g, (t, x, y) => 'M' + gn(+x + 9) + ' ' + gn(+y + 1.6)), '#9aa1a4', 1, gO(0.4));
  s += gL('M' + p(a0, 0) + 'L' + p(a0, D) + 'L' + p(a1, D) + 'L' + p(a1, 0) + 'ZM' + p(m, 0) + 'L' + p(m, D) + 'M' + p(a0, D / 2) + 'L' + p(a1, D / 2), '#8fa0ad', 1.1, ' stroke-dasharray="5 4"');
  if (q.win) return s + gP(b.s('M240 322C230 316 192 316 178 313L300 313C330 316 362 314 392 318S310 324 240 322Z') + b.v('M410 324C430 318 520 320 550 315L610 320C630 324 520 325 410 324Z'), '#fff', gO(0.9));
  const st = (x, d) => { e += 'M' + p(x, d) + 'v-8.6'; }; for (let x = a0; x <= a1 + 1; x += (a1 - a0) / 12) { st(x, D); } for (let d = D * 0.75; d > 4; d -= D / 4) { st(a0, d); st(a1, d); } for (let x = a0; x <= a1 + 1; x += (a1 - a0) / 12) if (Math.abs(x - 410) > 26) st(x, 0); return s + gL(e, '#7a4a30', 1.5) + gL(e, '#b5764e', 0.6);
}
const BETD = '<linearGradient id="hg-betF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c6cacb"/><stop offset=".5" stop-color="#b2b7b9"/><stop offset="1" stop-color="#9da3a5"/></linearGradient><linearGradient id="hg-betS" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7e8487"/><stop offset="1" stop-color="#959b9e"/></linearGradient>';
const hdDefs = '<linearGradient id="hg-dli" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a1423" stop-opacity=".1"/><stop offset=".35" stop-color="#1a1423" stop-opacity="0"/><stop offset=".6" stop-color="#fff6d8" stop-opacity="0"/><stop offset="1" stop-color="#fff6d8" stop-opacity=".34"/></linearGradient><linearGradient id="hg-dso" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#1a1020" stop-opacity=".2"/><stop offset=".4" stop-color="#1a1020" stop-opacity="0"/><stop offset=".62" stop-color="#ffe9bd" stop-opacity="0"/><stop offset="1" stop-color="#ffe9bd" stop-opacity=".26"/></linearGradient>';
