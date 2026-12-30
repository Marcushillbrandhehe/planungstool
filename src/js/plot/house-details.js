// --- Feinheiten am Haus: lebendige Ziegel, First, Balkenköpfe, Eckquader, Fenstergesimse, Laternen, Rankpflanzen und kleine Büsche am Sockel.
// Sie richten sich nach Wand, Dach, Fenstern und Jahreszeit, gehören zum jeweiligen Teil und kosten nichts extra
const hdHell = q => mix(q.wall, '#ffffff', 0.55), hdHolz = q => (['holz', 'leisten', 'block', 'schuppen'].includes(q.wm)), hdQuad = q => ['putz', 'klinker', 'efeu', 'kachel'].includes(q.wm), hdNeu = q => q.wm === 'platte' || q.rf === 'flach';
// Eckquader wie am Turm, damit Haus und Turm zusammengehören. x0 x1 Kanten der Vorderwand, y0 bis y1
function hdEck(q, x0, x1, y0, y1, sei) {
  const hl = hdHell(q), hd = shade(q.wall, 0.8), se = shade(hl, 0.8); let a = '', b = '', c = '';
  for (let y = y0, i = 0; y < y1 - 6; y += 11.4, i++) { const l = i % 2 ? 9 : 14, m = i % 2 ? 11 : 7, d = 'h' + l + 'v9.6h-' + l + 'z'; a += 'M' + x0 + ' ' + gn(y) + d + 'M' + (x1 - l) + ' ' + gn(y) + d; b += 'M' + x0 + ' ' + gn(y + 9.6) + 'h' + l + 'M' + (x1 - l) + ' ' + gn(y + 9.6) + 'h' + l; if (sei) c += 'M' + x0 + ' ' + gn(y) + 'l' + -m + ' ' + gn(-m * 0.147) + 'v9.6l' + m + ' ' + gn(m * 0.147) + 'z'; }
  return gP(a, hl) + gL(b, hd, 0.8, gO(0.7)) + (c ? gP(c, se) : '');
}
// Wände: Licht, das von rechts über den Putz streift, Gesims, Balkenköpfe, Ecken
function hdWand(q, s) {
  const roof = q.o('roof'), hl = hdHell(q), y = 233; if (!roof) return s; if (q.rf === 'flach') return s + (hdQuad(q) ? hdEck(q, 233, 645, 164, 212, true) + hdEck(q, 233, 645, 226, 302, true) : '');
  s += gR(233, 212, 412, 92, 'url(#hg-dli)');
  if (q.wm === 'putz') { const r = gRnd(31); let d = '', h = ''; for (let i = 0; i < 26; i++) { const x = 240 + r() * 392, v = 240 + r() * 58; if (i % 2) d += gBlob(x, v, 5 + r() * 12, 2 + r() * 3, 7, i); else h += gBlob(x, v, 5 + r() * 14, 2 + r() * 3, 7, i); } s += gP(d, shade(q.wall, 0.86), gO(0.16)) + gP(h, '#ffffff', gO(0.22)); }
  if (hdQuad(q)) s += hdEck(q, 233, 645, 238, 302, true);
  if (q.rt !== 'reet' && q.wm !== 'platte') { // Balkenköpfe unter der Rinne, darunter ein Gesims
    let a = '', b = ''; const c = hdHolz(q) || q.wm === 'fachwerk' ? shade('#8a6244', 0.95) : shade(hl, 0.86); for (let x = 240; x < 642; x += 13.4) { a += 'M' + gn(x) + ' 226h5.4v6h-5.4z'; b += 'M' + gn(x) + ' 231.200h5.4v.9h-5.4z'; } s += gP(a, c) + gP(b, shade(c, 0.66));
  }
  if (!['fachwerk', 'platte', 'block', 'lebkuchen'].includes(q.wm)) s += gR(233, y, 412, 3.4, hl) + gR(233, y + 3.4, 412, 1.2, '#1a1423', gO(0.16)) + gP('M233 ' + y + 'L138 ' + (y - 14) + 'v3.4L233 ' + (y + 3.4) + 'Z', shade(hl, 0.8)) + gP('M138 288.400L233 302.400H646.500V305.200H232.600L138 291.200Z', hl) + gP('M138 288.4L233 302.4V305.2L138 291.2Z', shade(hl, 0.78)) + gR(233, 305.2, 412, 1.4, '#1a1423', gO(0.2));
  return s;
}
// Zierrat über den Fenstern der Vorderwand
function hdGesims(q) {
  const f = q.fe, hl = hdHell(q), d = shade(q.wall, 0.7); if (q.wm === 'platte' || ['pano', 'papier'].includes(f) || q.wm === 'lebkuchen') return '';
  const rund = {glas: 'M-7 254A30 20 0 0 1 53 254', bogen: 'M-7 254A30 20 0 0 1 53 254', spitz: 'M-7 262C-6 246 8 236 23 229.500C38 236 52 246 53 262', rund: 'M-7 264a30 30 0 1 1 60 0a30 30 0 1 1-60 0'}[f];
  return HFX.map(x => '<g transform="translate(' + x + ' 0)">' + (rund ? gL(rund, d, 6, ' style="stroke-linecap:butt"' + gO(0.35)) + gL(rund, hl, 4.4, ' style="stroke-linecap:butt"') : hdHolz(q) || q.wm === 'fachwerk' ? gR(-7, 232.6, 60, 4.6, q.wm === 'holz' ? '#fbf8f0' : q.wm === 'fachwerk' ? '#5f4029' : mix(q.wall, '#fbf8f0', 0.75), ' rx="1"') + gR(-7, 236.2, 60, 1.2, '#1a1423', gO(0.2)) : gP('M-8 230.500H54L51 233.400H-5Z', hl) + gP('M-5 233.400H51V237.400H-5Z', shade(hl, 0.93)) + gP('M19 229H27L25.600 238H20.400Z', mix(hl, '#ffffff', 0.4), ' stroke="' + shade(hl, 0.78) + '" stroke-width=".6"') + gR(-5, 237.2, 56, 1.4, '#1a1423', gO(0.16))) + '</g>').join('');
}
// Dachflächen einer Form: Umriss der Vorderseite
const hdFl = rf => (rf === 'sattel' ? [[219, 222], [171.5, 112], [614.5, 112], [662, 222]] : HSF[rf].f);
function hdDach(q, s) {
  const rf = q.rf, c = q.rfc, W = q.win; if (rf === 'flach') return s;
  const H = HSF[rf], F = hdFl(rf), [a, b] = H.ri, cl = 'clip-path="url(#hg-dfl)"', r = gRnd(17), y0 = W ? 74 : 4;
  let d = '', h = ''; const zg = {biber: [14, 11, (x, y) => 'M' + x + ' ' + y + 'v5a7 5.4 0 0 0 14 0v-5z'], moench: null, pfanne: [12, 13, (x, y) => 'M' + x + ' ' + y + 'h12v11.4h-12z'], schiefer: [9, 7, (x, y) => 'M' + x + ' ' + y + 'h9v7h-9z'], schindel: [9, 10, (x, y) => 'M' + x + ' ' + y + 'h8v9.4h-8z']}[q.rt];
  if (zg && !H.u) for (let i = 0; i < 120; i++) { const j = Math.floor(r() * 108 / zg[1]), x = Math.floor(r() * 470 / zg[0]) * zg[0] + (j % 2 ? zg[0] / 2 : 0) - zg[0], y = j * zg[1]; if (y < y0 || (W && y > 92)) continue; if (i % 5 < 3) d += zg[2](x, y); else h += zg[2](x, y); }
  s += '<defs><clipPath id="hg-dfl"><path d="M' + F.map(p => p.join(' ')).join('L') + 'Z"/></clipPath></defs>' + (d || h ? '<g ' + cl + '><g transform="matrix(1 0 .4318 1 171.5 112)">' + gP(d, shade(c, 0.62), gO(0.3)) + gP(h, mix(c, '#ffffff', 0.55), gO(0.24)) + '</g></g>' : '');
  s += hsPl(F, 'url(#hg-dso)') + (H.u ? hsPl(H.u, 'url(#hg-dso)') : '');
  if (!W) { // First aus einzelnen Steinen, bei Reet ein Zopf aus Heide
    let p = '', l = ''; if (q.rt === 'reet') { p = 'M' + (a - 3) + ' 116V109Q' + (a - 1) + ' 105.500 ' + (a + 4) + ' 105.500H' + (b - 4) + 'Q' + (b + 1) + ' 105.500 ' + (b + 5) + ' 116'; const n = Math.floor((b - a + 6) / 12); for (let i = 0; i < n; i++) p += 'q-6 7-12 0'; s += gP(p + 'Z', '#6f5a3c') + gL('M' + (a + 2) + ' 107.500H' + (b - 2), '#a58a5e', 1.4) + gL([...Array(n)].map((_, i) => 'M' + gn(a + 4 + i * 12) + ' 107l5 8M' + gn(a + 9 + i * 12) + ' 107l-5 8').join(''), '#4f3f2a', 0.8); }
    else if (['blech', 'kupfer', 'gras'].includes(q.rt)) s += gR(a - 2, 108.6, b - a + 4, 5.6, shade(c, 0.82), ' rx="2.4"') + gR(a - 1, 109.2, b - a + 2, 1.5, mix(c, '#ffffff', 0.5), gO(0.7) + ' rx=".7"');
    else { const n = Math.round((b - a) / 12.6), w = (b - a + 4) / n; for (let i = 0; i < n; i++) { const x = a - 2 + i * w; p += 'M' + gn(x) + ' 115V110.400Q' + gn(x) + ' 107.400 ' + gn(x + 3) + ' 107.400H' + gn(x + w + 1) + 'V115Z'; l += 'M' + gn(x + w) + ' 107.800V114.600'; } s += gP(p, shade(c, 0.86)) + gL(l, shade(c, 0.52), 1.1) + gL('M' + a + ' 109H' + b, mix(c, '#ffffff', 0.45), 1.2, gO(0.6)); }
  }
  if (['sattel', 'mansard', 'tonne'].includes(rf)) s += gL('M' + a + ' 110V98', '#6b7280', 1.5) + gC(a, 103, 2.4, '#f0c04c') + gC(a, 97, 1.5, '#f0c04c') + (W ? '' : gC(a - 0.7, 102.2, 0.8, '#fff', gO(0.8)));
  if (rf === 'sattel' && !['stein', 'quader'].includes(q.wm)) { let z = ''; for (let i = 1; i < 13; i++) { const t = i / 13; z += 'M' + gn(219 - 47.5 * t - 3.3) + ' ' + gn(229 - 109 * t + 0.6) + 'a2.700 2.700 0 0 0 5.200 1.600z'; } s += gP(z, '#fbf6ec', ' stroke="#cfc6b6" stroke-width=".5"'); }
  return s;
}
// Vordach auf zwei Säulen
function hdVord(q) {
  const c = q.rfc || q.roof, sa = q.wm === 'fachwerk' || hdHolz(q) || q.wm === 'lebkuchen' ? '#8a5f38' : '#f6f1e6', sd = shade(sa, 0.78); let s = '';
  [376.4, 438.4].forEach(x => { s += gR(x, 266, 5.2, 63, sa) + gR(x + 3.4, 266, 1.8, 63, sd, gO(0.7)) + gR(x - 1.4, 263.6, 8, 3.4, sa, ' stroke="' + sd + '" stroke-width=".6"') + gR(x - 1.6, 327, 8.4, 4.2, sa, ' stroke="' + sd + '" stroke-width=".6"'); });
  s += gP('M376 268H444V271.400H376Z', '#1a1423', gO(0.16)) + gP('M374 262L410 238.600L446 262Z', mix(q.wall, '#fffdf8', 0.75)) + gP('M374 262L410 238.6L446 262V258L410 234.600L374 258Z', '#1a1423', gO(0.14));
  s += gC(410, 254, 5, '#f0c04c') + gC(410, 254, 3, '#fbe3a0') + gL([0, 45, 90, 135, 180, 225, 270, 315].map(w => { const a = w * Math.PI / 180, x = Math.cos(a), y = Math.sin(a); return y > 0.9 ? '' : 'M' + gn(410 + x * 6.2) + ' ' + gn(254 + y * 6.2) + 'L' + gn(410 + x * 8.2) + ' ' + gn(254 + y * 8.2); }).join(''), '#e0a93c', 1.2);
  s += gR(371, 261, 78, 4.6, '#fffdf8', ' rx="1"') + gR(371, 264.4, 78, 1.4, '#c9bfae') + gP('M366 263.600L410 233L454 263.600L449.400 267L410 239.600L370.600 267Z', c) + gP('M366 263.6L410 233L454 263.6L452.600 264.600L410 235.400L367.400 264.600Z', mix(c, '#ffffff', 0.3)) + gL('M370.6 267L410 239.6L449.4 267', '#fffdf8', 2) + gL('M376 262.400l3 3M383 257.500l3 3M390 252.600l3 3M397 247.700l3 3M444 262.400l-3 3M437 257.500l-3 3M430 252.600l-3 3M423 247.700l-3 3', shade(c, 0.62), 0.9) + gC(410, 233, 2.4, shade(c, 0.8));
  return s;
}
const hdVordS = () => gP('M365 263C374 255 400 236 410 229.600C420 236 446 255 455 263Q449 264.600 444 259.600Q438 260 432 252.600Q424 252 418 244.600Q414 246 410 241Q405 247 399 246Q394 254 387 253.600Q381 261.600 375 260.600Q371 264.600 365 263Z', 'url(#hg-snow)');
// Laternen neben der Tür
const HDLA = [366.500, 453.500], hdLat = q => (q.ds === 'modern' ? '' : HDLA.map((x, i) => gL('M' + x + ' 273v-3.400' + (i ? 'h-5' : 'h5'), '#2f3743', 1.4) + gP('M' + (x - 4.6) + ' 275.600L' + x + ' 271.400L' + (x + 4.6) + ' 275.600Z', '#2f3743') + gP('M' + (x - 3.7) + ' 275.600h7.400l-1.100 9.400h-5.200z', '#fff3cf', ' stroke="#2f3743" stroke-width="1"') + gL('M' + x + ' 276v8.600', '#2f3743', 0.7) + gR(x - 2.8, 284.8, 5.6, 1.6, '#2f3743')).join(''));
const hdLatL = q => (q.ds === 'modern' ? '' : HDLA.map(x => gC(x, 280, 21, 'url(#hg-glow)', gO(q.k === 'night' ? 0.85 : 0.5)) + gP('M' + (x - 3) + ' 276.200h6l-.9 8.200h-4.200z', '#ffe7a0')).join(''));
// Grün am Haus: Kletterrose am Spalier neben der Tür, Efeu oder wilder Wein an der rechten Ecke, kleine Büsche am Sockel
function hdGruen(q) {
  if (hdNeu(q) && q.wm === 'platte') return ''; const W = q.win, se = q.se, G = W ? ['#5f7d63', '#7d9a80'] : se === 'autumn' ? ['#b5482a', '#df8a34'] : se === 'spring' ? ['#6aab58', '#98cc74'] : ['#3d8a4a', '#66b05c'], r = gRnd(41); let s = '', d = '';
  if (q.wm !== 'lebkuchen') { // Spalier
    for (let x = 464; x <= 486; x += 5.5) d += 'M' + x + ' 246V325'; for (let y = 254; y < 324; y += 11) d += 'M462 ' + y + 'H488'; s += gL(d, '#a9825a', 1.2, gO(0.9));
    s += gL('M474 326C468 306 482 296 473 278C468 266 478 258 474 248M474 318C484 306 484 290 480 276', '#6b4f36', 1.8); let l1 = '', l2 = '', b = [];
    for (let i = 0; i < 15; i++) { const y = 247 + i * 5.2, x = 474.500 + Math.sin(i * 1.3) * 6.5; l1 += gLeaves(x, y, 8, 4, W ? 1 : 6, 70 + i, 3.2); if (!W) l2 += gLeaves(x + 2, y - 1, 7, 3, 3, 90 + i, 2.6); if (i % 2 === 0) b.push([x + (r() - 0.5) * 9, y + (r() - 0.5) * 4]); }
    s += gP(l1, G[0]) + (l2 ? gP(l2, G[1]) : '');
    if (se === 'summer' || se === 'spring') s += b.map((p, i) => gP(gBlob(p[0], p[1], 3.1, 2.9, 6, i + 2), ['#f08aa6', '#fbd3dd', '#e85f84'][i % 3]) + gC(p[0], p[1], 1, '#c93f68')).join(''); else if (!W) s += b.map(p => gC(p[0], p[1], 1.5, '#8f2a2e')).join(''); else s += gP(gCap(463, 487, 254, 2.6, 4) + gCap(463, 487, 287, 2.4, 7), '#fff');
  }
  if (!['lebkuchen', 'efeu'].includes(q.wm)) { // Ranken an der Ecke, oben am Turm weiter
    let a = '', b = ''; for (let i = 0; i < 24; i++) { const t = i / 23, y = 324 - t * 82, w = 11 - t * 6 + Math.sin(i * 1.7) * 2.6, x = 646 - w; a += gLeaves(x, y, w, 4, W ? 2 : 8, 140 + i, 3.7); if (!W) b += gLeaves(x - 1, y - 1, w * 0.8, 3, 4, 180 + i, 3); } s += grVer(q.gb, gL('M640 326C634 304 644 288 638 268C636 258 642 250 641 242', '#6b4f36', 1.6) + gP(a, G[0]) + (b ? gP(b, G[1]) : ''));
  }
  if (q.o('grass')) { // Büsche am Sockel
    const B = [[330, 7], [343, 5], [500, 8], [514, 6], [548, 9], [563, 6.500], [578, 5]], c = q.c.hedge; s += B.map(([x, z], i) => gE(x, 341.4, z * 1.2, 2, '#14222f', gO(0.2)) + gP(gBlob(x, 341 - z * 0.7, z, z * 0.86, 9, i + 3), mix(c[0], c.h3 || c[1], 0.1)) + gP(gBlob(x - z * 0.2, 341 - z * 0.95, z * 0.68, z * 0.5, 8, i + 9), mix(c[0], '#ffffff', 0.18)) + (W ? gP(gCap(x - z * 0.8, x + z * 0.8, 341 - z * 1.25, 3, i + 2), '#fff') : se === 'spring' || se === 'summer' ? [0, 1, 2, 3].map(j => gC(x - z * 0.55 + j * z * 0.36, 341 - z * (0.7 + ((j * 7 + i) % 3) * 0.28), 1.1, ['#c7a3ea', '#fff', '#f7c6d5'][i % 3])).join('') : '')).join('');
  }
  return s;
}
const hdDefs = '<linearGradient id="hg-dli" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a1423" stop-opacity=".1"/><stop offset=".35" stop-color="#1a1423" stop-opacity="0"/><stop offset=".6" stop-color="#fff6d8" stop-opacity="0"/><stop offset="1" stop-color="#fff6d8" stop-opacity=".34"/></linearGradient><linearGradient id="hg-dso" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#1a1020" stop-opacity=".2"/><stop offset=".4" stop-color="#1a1020" stop-opacity="0"/><stop offset=".62" stop-color="#ffe9bd" stop-opacity="0"/><stop offset="1" stop-color="#ffe9bd" stop-opacity=".26"/></linearGradient>';
{
  const V = {walls: GPART.walls, roof: GPART.roof, win: GPART.win, door: GPART.door, ldoor: GLIT.door};
  GPART.walls = q => hdWand(q, V.walls(q)); GPART.roof = q => hdDach(q, V.roof(q)); GPART.door = q => (q.o('walls') ? hdGruen(q) : '') + V.door(q) + hdLat(q); GLIT.door = q => V.ldoor(q) + hdLatL(q);
  GPART.win = q => { const g = hdGesims(q); return V.win(q) + g + (q.o('roof') && q.rf === 'flach' ? hsOb(q, g) : ''); };
}
