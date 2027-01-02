// --- Haus gestalten: Fenster und Türen. Jedes Fenster ist flach gezeichnet, Mitte 23|264, und kommt dann an seine Orte aus q.G (vf vorn, sf in der Seitenwand)
// f Rahmen, g Scheibe, b Sprossen, w deren Breite, l Spiegelung, v Vorhang, s Fensterbank, h Höhe der Läden (0 keine)
const hsRaut = () => { let d = ''; const X0 = 2, X1 = 44, Y0 = 242, Y1 = 286, m = 1.1; for (let k = -44; k <= 88; k += 10.5) { const a = (x0, dir) => { const p = []; [[X0, 0], [X1, 0]].forEach(([x]) => { const y = dir > 0 ? Y0 + (x - x0) * m : Y1 - (x - x0) * m; if (y >= Y0 && y <= Y1) p.push([x, y]); }); [Y0, Y1].forEach(y => { const x = dir > 0 ? x0 + (y - Y0) / m : x0 + (Y1 - y) / m; if (x > X0 && x < X1) p.push([x, y]); }); if (p.length > 1) d += 'M' + gn(p[0][0]) + ' ' + gn(p[0][1]) + 'L' + gn(p[1][0]) + ' ' + gn(p[1][1]); }; a(k, 1); a(k, -1); } return d; };
const HSW = {
  bogen: {f: 'M-2 290V253A25 15 0 0 1 48 253V290Z', g: 'M2 286V254A21 11.8 0 0 1 44 254V286Z', b: 'M23 242.4V286M2 258H44M2 272H44', w: 2.4, l: 'M25 246h10L15 284H5z', v: 'M2 254Q5 247 13 244.4Q13 260 2 268ZM44 254Q41 247 33 244.4Q33 260 44 268Z', s: 1, h: 49},
  raute: {f: 'M-2 238H48V290H-2Z', g: 'M2 242H44V286H2Z', b: hsRaut(), w: 0.9, m: 'M23 242V286', l: 'M26 242h12L16 286H6z', s: 1, h: 49, blei: 1},
  rund: {f: 'M-2 264a25 25 0 1 0 50 0a25 25 0 1 0-50 0Z', g: 'M2.4 264a20.6 20.6 0 1 0 41.2 0a20.6 20.6 0 1 0-41.2 0Z', b: 'M23 243.4V284.6M2.400 264H43.6', w: 2.6, l: 'M23 247h9L19 281h-6z', h: 0},
  franz: {f: 'M-2 236H48V303H-2Z', g: 'M2 240H44V299.5H2Z', b: 'M2 258H44M2 279H44', w: 1.8, m: 'M23 240V299.5', mw: 4.6, l: 'M27 240h11L13 299.5H4z', v: 'M2 240H13Q14 274 7 299.5H2ZM44 240H33Q32 274 39 299.5H44Z', h: 63, git: 1},
  pano: {f: 'M-13 238H59V291H-13Z', g: 'M-10 241H56V288H-10Z', b: 'M10 241V288', w: 2.6, l: 'M30 241h18L22 288H6z', v: 'M56 241H46Q45 266 50 288H56Z', h: 0, dk: '#39414f'},
  spitz: {f: 'M-2 290V260C-2 247 10 238 23 232.500C36 238 48 247 48 260V290Z', g: 'M2.400 286V260.500C2.400 249.500 12 242 23 237C34 242 43.600 249.500 43.600 260.500V286Z', b: 'M2.4 268H43.6M23 268V286M12.500 268V286M33.500 268V286', w: 1.7, m: 'M23 268C23 258 17 252 10 247M23 268C23 258 29 252 36 247', mw: 2, l: 'M27 241L38 249L20 286H9z', s: 1, h: 49},
  papier: {f: 'M-10 240H56V290H-10Z', g: 'M-7 243H53V287H-7Z', b: 'M8 243V287M38 243V287M-7 254H53M-7 265H53M-7 276H53', w: 1.3, m: 'M23 243V287', mw: 3.2, l: 'M-7 243H53V287H-7Z', h: 0, dk: '#4a3226', pa: 1},
  glas: {f: 'M-2 290V253A25 15 0 0 1 48 253V290Z', g: 'M2 286V254A21 11.8 0 0 1 44 254V286Z', b: 'M9 246V286M37 246V286M2 276H44M2 256H9M37 256H44M2 266H9M37 266H44M23 242.400V253M23 273V286M9 263H13M33 263H37', w: 1, l: 'M25 246h10L15 284H5z', s: 1, h: 49, blei: 1, x: n => { const f = n ? ['#ffb0a0', '#ffe08a', '#b9e6a8', '#a9d4ff', '#e6bdf5'] : ['#d9534f', '#f2bd3d', '#58a65c', '#3f7fc4', '#9a62b8']; return [[2, 256, 7, 10, 0], [2, 266, 7, 10, 1], [2, 276, 7, 10, 3], [37, 256, 7, 10, 1], [37, 266, 7, 10, 0], [37, 276, 7, 10, 3], [9, 276, 14, 10, 2], [23, 276, 14, 10, 2]].map(p => gR(p[0], p[1], p[2], p[3], f[p[4]], gO(0.8))).join('') + [0, 60, 120, 180, 240, 300].map((w, i) => { const a = w * Math.PI / 180; return gC(23 + Math.cos(a) * 6.3, 263 + Math.sin(a) * 6.3, 4, f[i % 2 ? 4 : 0], ' stroke="#6b7480" stroke-width=".8"'); }).join('') + gC(23, 263, 3.6, f[1], ' stroke="#6b7480" stroke-width=".8"') + gC(23, 263, 10.6, 'none', ' stroke="#6b7480" stroke-width="1"'); }}
};
// ein Bild an die Stelle eines Fensters setzen. f: x y Mitte, kx ky Größe
const hsAn = (f, s) => hbAn(f.x - 23 * (f.kx || 1), f.y - 264 * (f.ky || 1), s, f.kx || 1, f.ky || 1);
// Sprossenfenster vorn und in der Seitenwand (dort liegt 0|0 an der Traufe)
const hsSpV = q => gR(-2, 238, 50, 52, '#fffdf8', ' rx="2" stroke="' + shade(q.wall, 0.68) + '" stroke-width="1"') + gR(2, 242, 42, 44, 'url(#hg-glass)') + gP('M2 242h12q-1 17-12 24zM44 242h-12q1 17 12 24z', '#fff7e4', gO(0.92)) + gP('M24 242h12L14 286H4z', '#fff', gO(0.26)) + gL('M23 242v44M2 262h42', '#fffdf8', 2.8) + gR(2, 242, 42, 4, '#000', gO(0.14)) + gR(-5, 289, 56, 4.4, '#e3dccd', ' rx="1.4"') + gR(-5, 292.4, 56, 1.4, '#000', gO(0.14));
const hsSpS = q => gR(-17, 33, 34, 43, '#efe9dd') + gR(-13.4, 37, 26.8, 35.4, 'url(#hg-glassS)') + gL('M0 37V72.4M-13.4 54.4H13.4', '#efe9dd', 2.2) + gR(-19.4, 75.6, 39, 3.3, '#cfc7b8') + (q.win ? gP(gCap(-19, 19, 76, 3.4, 5), '#fff') : '');
// ein Fenster ohne Läden, sei für die Seitenwand
function hsFen(q, sei) {
  const o = HSW[q.fe], r = o.dk || '#fffdf8', k = shade(q.wall, 0.68); let s = gP(o.f, r, ' stroke="' + (o.dk ? '#252b36' : k) + '" stroke-width="1"') + gP(o.g, sei ? 'url(#hg-glassS)' : 'url(#hg-glass)');
  if (o.pa) s += gP(o.g, '#fbf5e6', gO(0.94)); if (o.x) s += o.x();
  if (o.v && !sei) s += gP(o.v, '#fff7e4', gO(0.92));
  s += gP(o.l, '#fff', gO(0.26)) + gL(o.b, o.blei ? '#6b7480' : r, o.w, o.blei ? gO(0.85) : '') + (o.m ? gL(o.m, r, o.mw || 2.6) : '');
  if (o.git) s += gL('M-4 277H50M-4 301.500H50' + [...Array(10)].map((_, i) => 'M' + gn(-2.5 + i * 5.660) + ' 277V301.5').join(''), '#39414f', 1.3);
  return s;
}
const hsBank = (q, sei) => { const o = HSW[q.fe]; return o.git ? '' : o.dk ? gR(-15, 290.4, 76, 3, '#4a5362', ' rx="1"') : gR(-5, 289, 56, 4.4, sei ? '#cfc7b8' : '#e3dccd', ' rx="1.4"') + gR(-5, 292.4, 56, 1.4, '#000', gO(0.14)); };
// Läden an beiden Seiten
function hsLad(q, h) {
  const c = q.ldc; if (!c || !h) return ''; const y0 = h > 50 ? 239 : 240, z = []; for (let y = y0 + 6; y < y0 + h - 7; y += 4) if (Math.abs(y - y0 - h / 2) > 4) z.push(y);
  return [-13.4, 47.4].map(a => gR(a, y0, 12, h, c, ' rx="1.2"') + gL(z.map(y => 'M' + gn(a + 2.4) + ' ' + y + 'h7.2').join(''), shade(c, 0.72), 1.3) + gR(a, y0, 1.6, h, '#fff', gO(0.22))).join('');
}
// alle Fenster der Seitenwand, inn ist das flache Bild
const hsSeit = (q, inn) => q.G.sf.map(f => { const kx = f.kx || 1, ky = f.ky || 1, y = f.y || 0; return q.fe === 'sprosse' ? hbSeit(q.G.b, f.u, inn, kx, ky, y + 54.5 * (1 - ky)) : hbSeit(q.G.b, f.u, '<g transform="translate(-23 -264)">' + inn + '</g>', (['pano', 'papier'].includes(q.fe) ? 0.54 : 0.66) * kx, 0.94 * ky, 55.2 + y); }).join('');
// Fenster der Vorderwand mit Läden, Schnee und Gesims
const hsVorn = q => { const G = q.G, sp = q.fe === 'sprosse'; return G.vf.map((f, i) => hsAn(f, (f.ld === 0 ? '' : hsLad(q, sp ? 49 : HSW[q.fe].h)) + (sp ? hsSpV(q) : hsFen(q) + hsBank(q)) + (q.win && !(q.o('boxes') && f.bk !== 0) && !(HSW[q.fe] || {}).git ? gSnow(-5, 51, 290, 4.4, i * 7 + 3) : '') + (f.z === 0 || G.ruhig && q.wm === 'putz' && sp ? '' : hdGesims(q)))).join(''); };
// Licht in den Scheiben, davor am Boden ein Schein
function hsLicht(q) {
  const G = q.G, n = q.k === 'night', b = n ? '#8d7a5a' : '#a89a8a', sp = q.fe === 'sprosse', o = HSW[q.fe] || {}, c = n ? '#ffd877' : '#ffe6a6';
  const v = sp ? gR(2, 242, 42, 44, 'url(#hg-warm)') + gP('M2 242h12q-1 17-12 24zM44 242h-12q1 17 12 24z', '#fff3d0', gO(0.75)) + gL('M23 242v44M2 262h42', b, 2.6) : '<g>' + gP(o.g, 'url(#hg-warm)') + (o.x ? o.x(1) : '') + (o.v ? gP(o.v, '#fff3d0', gO(0.75)) : '') + gL(o.b, b, o.w) + (o.m ? gL(o.m, b, o.mw || 2.6) : '') + (o.git ? gL('M-4 277H50' + [...Array(10)].map((_, i) => 'M' + gn(-2.5 + i * 5.66) + ' 277V299').join(''), '#2b3040', 1.2) : '') + '</g>';
  // Schwibbogen im Winter
  const bog = gL('M7 285a16 12 0 0 1 32 0', '#6b4a2b', 1.8) + [[7, 281], [13, 275.6], [23, 272.4], [33, 275.6], [39, 281]].map(p => gC(p[0], p[1] - 2, 1.5, '#fff7cf') + gC(p[0], p[1] - 2, 3.4, '#ffe48a', gO(0.45))).join('');
  return (q.o('roof') && hsGie(q) && G.gf ? hsRundL(q) : '') + hsSeit(q, sp ? gR(-13.4, 37, 26.8, 35.4, c, gO(0.92)) + gL('M0 37V72.4M-13.4 54.4H13.4', b, 2.2) : v) +
    G.vf.map((f, i) => { const k = f.kx || 1; return gE(f.x, f.y, 66 * k, 56 * (f.ky || 1), 'url(#hg-glow)', gO(n ? 0.62 : 0.34)) + hsAn(f, v + (q.win && !i && !o.git ? bog : '')) + (f.y > 236 ? gE(f.x - 3, 352, 62 * k, 12, 'url(#hg-glow)', gO(n ? 0.42 : 0.2)) : ''); }).join('') + (G.lwin ? G.lwin(q) : '');
}
// Außenkante jeder Haustür samt Rahmen, für die Umrandung beim Hingehen
const HSTU = {bogen: 'M386 322V279a24 24 0 0 1 48 0V322Z', land: 'M386 322V254H434V322Z', doppel: 'M382 322V276a28 24 0 0 1 56 0V322Z', stall: 'M381 322V251H439V322Z', schiebe: 'M380 322V250H440V322Z', portal: 'M379 322V282C379 262 396 249 410 243C424 249 441 262 441 282V322Z', zucker: 'M382.800 322V278a27.200 27.200 0 0 1 54.400 0V322Z', modern: 'M381 322V251H439V322Z'};
// Haustüren außer der ersten. g Türfarbe
function hsTuer(q, g) {
  const k = shade(q.wall, 0.66), d = shade(g, 0.74), h = mix(g, '#ffffff', 0.22), fe = (x, y, w, z) => gR(x, y, w, z, 'none', ' rx="1" stroke="' + d + '" stroke-width="1.3"') + gL('M' + gn(x + 1.4) + ' ' + gn(y + z - 1.2) + 'h' + gn(w - 2.6), h, 0.8, gO(0.8)), kn = (x, y) => gC(x, y, 2.3, '#f0c04c') + gC(x - 0.6, y - 0.6, 0.8, '#fff', gO(0.9));
  if (q.ds === 'land') return gR(386, 254, 48, 68, '#fffdf8', ' rx="1.6" stroke="' + k + '" stroke-width="1"') + gR(390.4, 258, 39.2, 64, g) + gR(394.4, 262, 31.2, 23, 'url(#hg-glass)', ' stroke="' + d + '" stroke-width="1.2"') + gL('M410 262V285M394.4 273.500H425.600', '#fffdf8', 1.8) + gL('M390.4 289H429.6', d, 1.4) + fe(394.4, 293, 31.2, 23.500) + gL('M395.4 294L424.600 315.500M424.600 294L395.400 315.500', d, 1.8) + kn(425.6, 290.6) + gR(394, 319.6, 32, 2.6, shade(g, 0.6));
  if (q.ds === 'doppel') return gP('M382 322V276a28 24 0 0 1 56 0V322Z', '#fffdf8', ' stroke="' + k + '" stroke-width="1"') + gP('M386 272.400V274a24 19 0 0 1 48 0V272.400Z', 'url(#hg-glass)') + gP('M386 272.4a24 18 0 0 1 48 0Z', 'url(#hg-glass)') + gL('M410 254.6V272.400M410 272.400L394.400 259M410 272.400L425.600 259', '#fffdf8', 1.7) + gR(386, 275.4, 48, 46.6, g) + gL('M410 275.4V322', shade(g, 0.55), 1.6) + fe(389.4, 279, 17, 17) + fe(413.6, 279, 17, 17) + fe(389.4, 300.500, 17, 17) + fe(413.6, 300.500, 17, 17) + kn(406.6, 298.400) + kn(413.4, 298.400);
  if (q.ds === 'stall') return gR(381, 251, 58, 71, '#fffdf8', ' rx="1" stroke="' + k + '" stroke-width="1"') + gR(384, 254, 52, 68, g) + gL('M388.300 254V322M392.600 254V322M396.900 254V322M401.200 254V322M405.500 254V322M414.500 254V322M418.800 254V322M423.100 254V322M427.400 254V322M431.700 254V322', d, 0.7, gO(0.8)) + [384.8, 410.8].map(x => gP('M' + x + ' 254.800h24.400v66h-24.400zM' + (x + 4) + ' 258.800v26h16.400v-26zM' + (x + 4) + ' 288.800v28h16.400v-28z', hsL(g) > 0.75 ? shade(g, 0.86) : '#fffdf8', ' fill-rule="evenodd"') + gL('M' + (x + 4) + ' 288.800l16.400 28M' + (x + 20.4) + ' 288.800l-16.400 28', hsL(g) > 0.75 ? shade(g, 0.86) : '#fffdf8', 3)).join('') + gL('M410 254V322', shade(g, 0.5), 1.4) + gR(405.6, 286, 2.2, 9, '#39414f', ' rx="1"') + gR(412.2, 286, 2.2, 9, '#39414f', ' rx="1"');
  if (q.ds === 'schiebe') return gR(380, 250, 60, 72, shade(g, 0.6), ' rx="1"') + [383, 411].map(x => gR(x, 253.4, 26, 68.600, '#fbf5e6') + gR(x, 300, 26, 22, g) + gL('M' + (x + 8.7) + ' 253.400V300M' + (x + 17.3) + ' 253.400V300M' + x + ' 265H' + (x + 26) + 'M' + x + ' 276.700H' + (x + 26) + 'M' + x + ' 288.400H' + (x + 26), shade(g, 0.62), 1.2) + gR(x, 253.4, 26, 68.6, 'none', ' stroke="' + shade(g, 0.62) + '" stroke-width="2.4"')).join('') + gC(406, 292, 1.7, '#39414f') + gC(414, 292, 1.7, '#39414f') + gP('M384 311q6-8 12-2t11-3M413 312q7-9 12-3t10-3', 'none', ' stroke="' + shade(g, 0.66) + '" stroke-width="1"');
  if (q.ds === 'portal') { const c = mix(q.wall, '#a59c8c', 0.5); return gP('M379 322V282C379 262 396 249 410 243C424 249 441 262 441 282V322Z', c, ' stroke="' + k + '" stroke-width="1"') + gL('M379 306h7M379 292h7M382 276l6 3M390 262l4 6M430 262l-4 6M438 276l-6 3M441 292h-7M441 306h-7M410 243v8', shade(c, 0.7), 1) + gP('M386 322V283C386 268 398 258 410 252C422 258 434 268 434 283V322Z', g) + gL('M392 268V322M398 262V322M404 256V322M416 256V322M422 262V322M428 268V322', d, 1) + gL('M410 252V322', shade(g, 0.45), 1.5) + gL('M387 284H405M387 308H405M433 284H415M433 308H415', '#2f3743', 2.4) + [[405, 284], [405, 308], [415, 284], [415, 308]].map(p => gC(p[0], p[1], 2.2, '#2f3743')).join('') + gC(406, 297, 2.8, 'none', ' stroke="#e0b04a" stroke-width="1.4"') + gC(414, 297, 2.8, 'none', ' stroke="#e0b04a" stroke-width="1.4"'); }
  if (q.ds === 'zucker') { let z = ''; for (let i = 0; i < 9; i++) z += 'M' + 383.5 + ' ' + (316 - i * 6.5) + 'l5-3M431.500 ' + (316 - i * 6.5) + 'l5-3'; return gL('M386 322V278a24 24 0 0 1 48 0V322', '#ffffff', 6.4) + gL('M386 322V278a24 24 0 0 1 48 0V322', '#e8495c', 5, ' stroke-dasharray="5 6" style="stroke-linecap:butt"') + gP('M389 322V279a21 21 0 0 1 42 0V322Z', mix(g, '#8a4c2c', 0.45)) + gP('M392.500 318V280a17.500 17.500 0 0 1 35 0V318', 'none', ' stroke="#fff8f0" stroke-width="2" stroke-dasharray="1 3.400" stroke-linecap="round"') + gP('M410 288c-12-9-6-17 0-11.500c6-5.500 12 2.500 0 11.500z', '#fff8f0') + ['#f5c542', '#58b368', '#5aa5e0'].map((f, i) => gC(410, 296 + i * 8, 2.4, f) + gC(409.300, 295.300 + i * 8, 0.8, '#fff', gO(0.8))).join('') + gC(424, 299, 2.6, '#f5c542'); }
  return gR(381, 251, 58, 71, '#39414f', ' rx="1"') + gR(384, 254, 38, 68, g) + gL('M384 266H422M384 278H422M384 290H422M384 302H422M384 314H422', d, 0.8, gO(0.7)) + gR(389, 260, 6, 54, 'url(#hg-glass)', ' stroke="' + d + '" stroke-width=".8"') + gR(425, 254, 11, 68, 'url(#hg-glass)') + gL('M425 276.600H436M425 299.300H436', '#39414f', 1.2) + gL('M416.6 272V304', '#dfe4ea', 2.4) + gL('M416 273V303', '#ffffff', 0.8) + gR(384, 320, 38, 2, shade(g, 0.6));
}
const hsVordM = q => gR(372, 243.6, 76, 5, '#39414f', ' rx="1"') + gR(372, 243.6, 76, 1.4, '#6d7788', ' rx=".7"') + gR(381, 248.6, 58, 4, '#000', gO(0.2)) + (q.win ? gP(gCap(372, 448, 244, 4.4, 8), '#fff') : '');
function hsTLicht(q) {
  const n = q.k === 'night', c = n ? '#ffd877' : '#ffe6a6', b = '#5a4a33', gl = gE(410, 336, 46, 12, 'url(#hg-glow)', gO(0.35));
  if (q.ds === 'land') return gR(394.4, 262, 31.2, 23, c) + gL('M410 262V285M394.4 273.5H425.6', b, 1.4) + gl;
  if (q.ds === 'doppel') return gP('M386 272.4a24 18 0 0 1 48 0Z', c) + gL('M410 254.6V272.4M410 272.4L394.4 259M410 272.4L425.6 259', b, 1.3) + gl;
  if (['stall', 'portal', 'zucker'].includes(q.ds)) return gl;
  if (q.ds === 'schiebe') return [383, 411].map(x => gR(x, 253.4, 26, 46.600, c) + gL('M' + (x + 8.7) + ' 253.4V300M' + (x + 17.3) + ' 253.4V300M' + x + ' 265H' + (x + 26) + 'M' + x + ' 276.7H' + (x + 26) + 'M' + x + ' 288.4H' + (x + 26), b, 1.2)).join('') + gE(410, 290, 40, 44, 'url(#hg-glow)', gO(0.35)) + gl;
  return gR(389, 260, 6, 54, c) + gR(425, 254, 11, 68, c, gO(0.92)) + gL('M425 276.6H436M425 299.3H436', b, 1.2) + gE(430, 288, 22, 40, 'url(#hg-glow)', gO(0.4)) + gl;
}
// Teile, die auf dem Dach sitzen, folgen seiner Form
function hsSolar(q) {
  return q.rf !== 'flach' ? soBild(q) : soGest(q, soFlach(q), q.G.b.Y(119), q.G.b.sk);
}
// Module auf Gestellen: X linke Enden, y Boden, k Größe
const soGest = (q, X, y, k) => X.map((x, i) => '<g transform="translate(' + gn(x) + ' ' + gn(y - 119 * k) + ') scale(' + gn4(k) + ')">' + gP('M3 121L30 121L26 118.5L-2 118.5Z', '#000', gO(0.16)) + gL('M4 120L1 104M36 120L33 104', '#8b96a2', 1.4) + gP('M0 119L-7 99.5H31L38 119Z', 'url(#hg-pv)', ' stroke="#c7d6e6" stroke-width="1.2"') + gL('M-3.5 109.2H34.5M12.7 119L5.7 99.5M25.3 119L18.3 99.5', '#5f86d8', 0.7, gO(0.8)) + gP('M22 119L14 99.5h7L29 119Z', '#fff', gO(0.13)) + (q.win ? gP(gCap(-7, 31, 100, 3.4, i + 5), '#fff') : '') + '</g>').join('');
const hsKamin = (q, alt) => (q.rf !== 'flach' ? alt : alt.replace('M462 74V141L453 129V70Z', 'M462 74V123L453 118V70Z').replace('width="25" height="67"', 'width="25" height="49"').replace(/M460 141H490L494 147H464Z/, 'M460 123H490L493 125H463Z').replace(/M462 (\d+(?:\.\d+)?)h25/g, (a, y) => (+y < 122 ? a : '')).replace(/M4\d\d(?:\.\d+)? (\d+(?:\.\d+)?)v7\.4/g, (a, y) => (+y < 115 ? a : '')).replace(/M458 143Q462 136 474 138T492 143Z/, 'M458 124Q462 118 474 120T492 124Z'));
// Gaube, am Haus mit Flachdach ein Erker im zweiten Stock
function hsGaube(q, alt) {
  if (q.rf !== 'flach') return alt;
  const w = q.wall, c = mix(w, '#ffffff', 0.3), r = '#fffdf8'; let s = gP('M442 214L450 220H530L524 212Z', '#000', gO(0.16)) + gP('M440.6 210V154L433.6 151.500V206Z', shade(w, 0.68)) + gR(440.6, 152, 75.4, 59, c) + gR(440.6, 199, 75.4, 12, shade(c, 0.93)) + gP('M440.6 211L450 217.600H506L516 211Z', shade(w, 0.72));
  [444.6, 469.8, 495].forEach(x => { s += gR(x, 158, 17.6, 38, r, ' stroke="' + shade(w, 0.7) + '" stroke-width=".7"') + gR(x + 2, 160, 13, 34, 'url(#hg-glass)') + gP('M' + (x + 8) + ' 160h5L' + (x + 7) + ' 194H' + (x + 3) + 'z', '#fff', gO(0.28)) + gL('M' + (x + 2) + ' 171H' + (x + 15), r, 1.4); });
  s += gP('M437 153L431 149H514L520 153Z', mix(q.rfc, '#ffffff', 0.25)) + gR(437, 152.6, 83, 4, q.rfc) + gR(437, 155.600, 83, 1, shade(q.rfc, 0.6)) + (q.win ? gP(gCap(435, 520, 152.600, 4.4, 6), '#fff') : '');
  return s;
}
const hsGLicht = (q, alt) => { if (q.rf !== 'flach') return alt; const n = q.k === 'night', c = n ? '#ffd877' : '#ffe6a6', b = n ? '#8d7a5a' : '#a89a8a'; return gE(479, 178, 56, 40, 'url(#hg-glow)', gO(n ? 0.5 : 0.28)) + [444.6, 469.8, 495].map(x => gR(x + 2, 160, 13, 34, c) + gL('M' + (x + 2) + ' 171H' + (x + 15), b, 1.4)).join(''); };
// Schornstein, Gaube und Turm sind an einem festen Ort gezeichnet, HSO sind diese Zeichnungen. Wohin sie am Haus kommen, steht in q.G: [nach rechts, nach unten, Größe um 0|0]
const HSO = Object.assign({}, GPART), hsOrt = (o, s) => (!s ? '' : o ? hbAn(o[0], o[1], s, o[2]) : s);
// Baum, Fernrohr und Burg stehen neben dem Haus, die Mühle rechts neben der Burg: Teil, nach rechts, Größe um den Punkt x, y
const GVER = {tree: [-46], treeh: [-46], owl: [-46], bird: [-46], mill: [749.2, 0.8, 0, 116], balloon: [46], scope: [62], castle: [0, 0.8, 790, 268]};
const gsVer = (id, q, s) => { const v = GVER[id], x = v[0] + (q && q.G && q.G.ver[id] || 0); return !s ? '' : '<g transform="translate(' + (v[1] ? gn(x + v[2] * (1 - v[1])) + ' ' + gn(v[3] * (1 - v[1])) + ') scale(' + v[1] : gn(x) + ' 0') + ')">' + s + '</g>'; };
{
  const G = HSO, L = Object.assign({}, GLIT);
  GPART.solar = q => (q.G.solar ? q.G.solar(q) : hsSolar(q)); GPART.chim = q => { const s = hsOrt(q.G.ch, hsKamin(q, G.chim(q))); return q.G.kam ? q.G.kam(q, s) : s; };
  GPART.dormer = q => (q.G.gau ? q.G.gau(q) : hsOrt(q.G.ga, hsGaube(q, G.dormer(q)))); GLIT.dormer = q => (q.G.lgau ? q.G.lgau(q) : hsOrt(q.G.ga, hsGLicht(q, L.dormer(q))));
  GPART.tower = q => (q.G.tower ? q.G.tower(q) : G.tower(q)); GLIT.tower = q => (q.G.ltower ? q.G.ltower(q) : L.tower(q));
  Object.keys(GVER).forEach(id => { GPART[id] = q => gsVer(id, q, G[id](q)); if (L[id]) GLIT[id] = q => gsVer(id, q, L[id](q)); });
  GLIT.win = hsLicht; GLIT.door = q => (q.G.ldoor ? q.G.ldoor(q) : q.ds === 'bogen' ? L.door(q) : hsTLicht(q));
}
const GORD = ['hedge', 'fund', 'walls', 'roof', 'win', 'tower', 'door', 'boxes', 'solar', 'chim', 'dormer', 'lights', 'moonfl', 'tree', 'treeh', 'owl', 'bird', 'scope', 'cat', 'gnome', 'path', 'fount', 'pond', 'ducks', 'bench', 'flowers', 'lamp', 'wurf', 'veg', 'dog', 'dog2'];
// ferne Teile hinter dem Grundstück
const GFAR = ['castle', 'mill'];
function gsDefs(q) {
  const c = q.c, B = q.G.b, sh = shade, W = q.win, lg = (id, st, ex) => '<linearGradient id="hg-' + id + '" ' + (ex || 'x1="0" y1="0" x2="0" y2="1"') + '>' + st.map(s => '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>').join('') + '</linearGradient>';
  const rg = (id, st) => '<radialGradient id="hg-' + id + '">' + st.map(s => '<stop offset="' + s[0] + '" stop-color="' + s[1] + '" stop-opacity="' + s[2] + '"/>').join('') + '</radialGradient>';
  const U = (a, b, x, y) => 'gradientUnits="userSpaceOnUse" x1="' + a + '" y1="' + b + '" x2="' + x + '" y2="' + y + '"';
  const tinted = lg('haze', [[0, c.sky[2], 0], [0.7, c.sky[2], 0.75], [1, c.sky[2], 0.4]]) + lg('h2', [[0, c.h2], [1, mix(c.h2, c.h3, 0.6)]], U(0, 250, 0, 310)) + lg('h3', [[0, c.h3], [1, mix(c.h3, c.nb[0], 0.7)]], U(0, 284, 0, 330)) + lg('nb', [[0, c.nb[0]], [1, c.nb[1]]]) +
    lg('lawn', [[0, c.lawn[0]], [1, c.lawn[1]]]) + lg('soil', W ? [[0, '#c9b591'], [1, '#d9c7a4']] : [[0, '#d3bb8b'], [1, '#e3cfa6']]) + lg('hedge', [[0, c.hedge[0]], [1, c.hedge[1]]]) + lg('snow', [[0, '#ffffff'], [0.6, '#f7fafd'], [1, '#d3e1ef']]) +
    lg('wallF', [[0, sh(q.wall, 0.97)], [0.6, q.wall], [1, mix(q.wall, '#ffffff', 0.25)]], U(B.x0, 230, B.x1, 214)) + lg('wallS', [[0, sh(q.wall, 0.7)], [1, sh(q.wall, 0.8)]], U(B.x0 - B.d, 300, B.x0, 190)) + lg('tow', [[0, sh(q.wall, 0.7)], [0.4, sh(q.wall, 0.93)], [0.74, mix(q.wall, '#ffffff', 0.12)], [1, sh(q.wall, 0.84)]], 'x1="0" y1="0" x2="1" y2="0"') + lg('tow2', [[0, sh(q.wall, 0.76)], [0.36, sh(q.wall, 0.96)], [0.74, mix(q.wall, '#ffffff', 0.3)], [1, sh(q.wall, 0.88)]], 'x1="0" y1="0" x2="1" y2="0"') + lg('eave', [[0, '#1a1423', 0.34], [0.42, '#1a1423', 0.24], [1, '#1a1423', 0]]) +
    lg('roof', [[0, mix(q.rfc, '#ffffff', 0.16)], [0.5, q.rfc], [1, sh(q.rfc, 0.86)]]) + lg('roofS', [[0, '#1a1020', 0.34], [1, '#1a1020', 0]], 'x1="0" y1="0" x2="1" y2="0"') + lg('shl', [[0, '#1b2a3a', 0], [1, '#1b2a3a', 0.42]], 'x1="0" y1="0" x2="1" y2="0"') +
    lg('glass', [[0, '#9fd0ee'], [0.55, '#cfeafa'], [1, '#e9f6fd']]) + lg('glassS', [[0, '#7fb0cf'], [1, '#a9cfe4']]) + lg('brick', [[0, '#a1574a'], [1, '#bd6f5e']], 'x1="0" y1="0" x2="1" y2="0"') + lg('pv', [[0, '#2b55b8'], [1, '#152c6e']]) + lg('stone', [[0, '#e2dac9'], [1, '#f3eee2']]) + lg('tube', [[0, '#ffffff'], [0.5, '#e2e8f0'], [1, '#aebaca']]) +
    lg('water', [[0, '#2f7fae'], [0.5, '#4fa9d6'], [1, '#86cdec']]) + lg('ice', [[0, '#a9cbe0'], [0.5, '#cfe4f0'], [1, '#eaf5fb']]) +
    hsDefs(q) + heDefs(q) + hsTileD(q) + (q.G.defs ? q.G.defs(q) : '');
  const raw = rg('sh', [[0, '#14222f', W ? 0.26 : 0.34], [0.55, '#14222f', W ? 0.17 : 0.22], [1, '#14222f', 0]]) + rg('sun', [[0, '#fff6c8', 0.75], [1, '#fff6c8', 0]]) + rg('glow', [[0, '#ffe08c', 0.95], [0.4, '#ffd774', 0.45], [1, '#ffcf66', 0]]) + rg('aqua', [[0, '#67e8f9', 0.5], [1, '#67e8f9', 0]]) + rg('fly', [[0, '#e6ffab', 0.75], [0.3, '#d9f99d', 0.4], [1, '#d9f99d', 0]]) + rg('mfl', [[0, '#e0f2fe', 0.6], [1, '#e0f2fe', 0]]) + LBC.map((c, i) => rg('b' + i, [[0, c, 0.85], [0.4, c, 0.4], [1, c, 0]])).join('') + lg('warm', [[0, '#ffc861'], [0.6, '#ffe08a'], [1, '#ffeeb4']]);
  return '<defs>' + gsTint(tinted + hdDefs + BETD, q.k) + raw + '</defs>';
}
// Mitte jedes Teils: dort steht das Plus oder das Warnzeichen
const GPIN = {wurf: [734, 306], heck: [40, 390], dog2: [640, 388], fund: [186, 324], walls: [466, 268], roof: [440, 168], door: [410, 298], win: [276, 256], chim: [378, 100], solar: [240, 166], grass: [300, 430], path: [406, 398], hedge: [700, 306], tree: [82, 224], veg: [672, 384], pond: [174, 394], fence: [64, 420], flowers: [530, 372], boxes: [276, 296], bench: [314, 372], lamp: [462, 338], bird: [151, 268], fly: [640, 352], moonfl: [332, 326], cat: [214, 330], lights: [410, 234], owl: [114, 250], scope: [628, 300], fount: [60, 372], aurora: [552, 64], gnome: [259, 326], arch: [400, 338], ducks: [186, 384], dog: [704, 386], dormer: [336, 184], rainbow: [516, 60], treeh: [72, 234], mill: [772, 244], balloon: [652, 56], tower: [543, 150], castle: [716, 204], dragon: [748, 86]};
// Mit Hund steht das Beet vor der Hecke, hinter den Tieren und links der Hütte.
const raisedBed = {x:235, y:120, scale:0.6};
const bedPoint = (x,y) => [raisedBed.x + x * raisedBed.scale, raisedBed.y + y * raisedBed.scale];
function bedBounds(l,t,r,b) { return [...bedPoint(l,t), ...bedPoint(r,b)]; }
// Rahmen jedes Teils: links, oben, rechts, unten
const GBOX = {get wurf() { return owns('dog2') ? [664, 280, 759, 411] : [698, 280, 772, 411]; }, heck: [-24, 250, 345, 458], dog2: [576, 340, 782, 420], fund: [130, 312, 653, 341], walls: [138, 198, 645, 326], roof: [117, 105, 664, 227], door: [372, 238, 448, 342], win: [239, 238, 567, 294], chim: [343, 58, 385, 147], solar: [180, 118, 420, 174], grass: [180, 400, 420, 452], path: [361, 342, 446, 455], hedge: [640, 270, 752, 341], tree: [14, 166, 148, 346], get veg() { return owns('dog') ? bedBounds(588, 346, 754, 405) : [588, 346, 754, 405]; }, pond: [86, 330, 262, 424], fence: [0, 404, 345, 456], flowers: [478, 350, 584, 392], boxes: [250, 280, 556, 304], bench: [268, 350, 360, 401], lamp: [450, 303, 474, 418], bird: [136, 238, 167, 287], fly: [560, 300, 720, 400], moonfl: [237, 310, 570, 345], cat: [196, 294, 244, 354], lights: [218, 226, 664, 242], owl: [100, 232, 132, 268], scope: [592, 250, 668, 345], fount: [28, 328, 92, 408], aurora: [120, 30, 560, 150], gnome: [246, 298, 280, 350], arch: [340, 326, 460, 456], ducks: [142, 364, 232, 398], dog: [688, 348, 794, 412], dormer: [299, 144, 366, 210], rainbow: [84, 16, 716, 250], treeh: [2, 200, 86, 348], mill: [748, 188, 798, 270], balloon: [619, 16, 677, 102], tower: [384, 20, 664, 226], castle: [643, 145, 790, 268], dragon: [690, 42, 800, 126]};
// So wird ein neues Teil aufgebaut
const GANI = {wurf: 'grow', heck: 'grow', dog2: 'pop', fund: 'grow', walls: 'grow', roof: 'drop', door: 'pop', win: 'pop', chim: 'drop', solar: 'pop', grass: 'fade', path: 'fade', hedge: 'grow', tree: 'grow', veg: 'grow', pond: 'wide', fence: 'grow', flowers: 'grow', boxes: 'pop', bench: 'drop', lamp: 'grow', bird: 'drop', fly: 'fade', moonfl: 'grow', cat: 'pop', lights: 'fade', owl: 'pop', scope: 'drop', fount: 'grow', aurora: 'fade', gnome: 'pop', arch: 'grow', ducks: 'pop', dog: 'pop', dormer: 'drop', rainbow: 'fade', treeh: 'drop', mill: 'grow', balloon: 'rise', tower: 'grow', castle: 'grow', dragon: 'fly'};
// Kontext für eine Zeichnung: P Grundstück, k Tageszeit, se Jahreszeit, gh Vorschau, nw gerade gebaut
function gsCtx(P, k, se, o) {
  const own = id => !!(P.own && P.own[id]), gh = (o && o.gh) || [], q = {P, k, se, c: GSEA[se], win: se === 'winter', lit: k === 'night' || k === 'dusk', own, gh, nw: (o && o.nw) || '', who: o && o.who, o: id => own(id) || gh.includes(id)};
  q.wall = PAINT.wall.find(c => c[0] === P.wall)[2]; q.roof = PAINT.roof.find(c => c[0] === P.roof)[2]; hsCtx(q, P); grCtx(q, P); q.G = hfGeo(q);
  return q;
}
// Tiere, Lichterkette und Glühwürmchen bewegen sich: im großen Bild liegen sie in einer eigenen, leichten Ebene
const GMOV = ['cat', 'lights', 'ducks', 'fly'];
function gsPart(id, q, s) {
  if (id === 'veg' && q.o('dog')) s = '<g transform="translate(' + raisedBed.x + ' ' + raisedBed.y + ') scale(' + raisedBed.scale + ')">' + s + '</g>';
  return '<g data-p="' + id + '" class="gs-p' + (q.own(id) ? (q.nw === id ? ' gs-new gs-' + (GANI[id] || 'pop') : '') : ' gs-ghost') + '">' + s + '</g>';
}
function gsLit(id, q) { return GLIT[id] && (q.lit || (q.k === 'eve' && ['lamp', 'lights', 'fly', 'balloon', 'gnome'].includes(id))) ? GLIT[id](q) : ''; }
// Teile am Himmel, alle hinter den Bergen: der Regenbogen hinter den Wolken, Ballon und Drache davor
const GAIR = {balloon: 'gs-blo', dragon: 'gs-dra'};
const gsAir = (q, ids) => ids.filter(id => q.o(id)).map(id => { const g = (id === 'rainbow' ? GPART[id](q) : gsTint(GPART[id](q), id === 'dragon' && q.k === 'night' ? 'dusk' : q.k)) + gsLit(id, q); return gsPart(id, q, GAIR[id] ? '<g class="' + GAIR[id] + '">' + g + '</g>' : g); }).join('');
function gsLand(q, all) {
  const T = s => gsTint(s, q.k); let s = '';
  GFAR.forEach(id => { if (q.o(id)) s += gsPart(id, q, T(GPART[id](q)) + gsLit(id, q)); });
  if (!q.own('grass')) s += T(GPART.soil(q));
  if (q.o('grass')) s += gsPart('grass', q, T(GPART.grass(q)));
  s += q.o('heck') ? gsPart('heck', q, T(heB(q))) : q.o('fence') ? gsPart('fence', q, T(GPART.fenceB(q))) : q.P.eig ? '' : T(GPART.plan(q));
  s += vpDefs(q); if (q.P.eig) s += voVornB(q);
  const hu = !all && huTop(q); q.wo = !all && wuTop(q);
  GORD.forEach((id, i) => { s += vpAt(q, i); if (id === 'solar') s += T(hfDr(q, bsPlatz(q))); if (id === 'dog' && q.o('wurf')) s += gsPart('wurf', q, T(wuTri(q))); if (q.o(id) && (all || !GMOV.includes(id)) && !(hu && id === 'dog2') && !(id === 'lamp' && !all && (hu || kaTop(q)))) s += hu && id === 'dog' ? (q.o('dog2') ? (v => (q.own('dog2') ? gsPart(id, q, v) : v))(gsPart('dog2', q, T(gsHut2(q)))) : gsPart(id, q, T(gsHut(q)))) : gsPart(id, q, T(GPART[id](q)) + gsLit(id, q)); if (id === 'door' && klDa(q)) s += T(klBau(q)); });
  s += vpAt(q, GORD.length);
  if (all || !gsTop(q)) s += gsFront(q);
  if (all) s += gsLiv(q, true);
  return s;
}
// Ebene direkt vor dem Hund: die Laterne und die Stücke, die vor seinem Weg stehen
function gsMid(q) { return vpAt(q, 96) + (q.o('lamp') ? gsPart('lamp', q, gsTint(GPART.lamp(q), q.k) + gsLit('lamp', q)) : '') + vpAt(q, 97); }
// vorderer Zaun, Rosenbogen, Kante und Sockel. Stehen Stücke im Bild, liegt das alles in einer eigenen Ebene über den Tieren
function gsFront(q) {
  const T = s => gsTint(s, q.k); let s = vpAt(q, 98);
  if (q.o('fence') || q.o('heck')) s += gsPart(q.o('heck') ? 'heck' : 'fence', q, gsFence(q));
  if (q.o('arch')) s += gsPart('arch', q, T(GPART.arch(q)));
  s += T('<path d="M-600 456H1400V500H-600Z" fill="' + (q.win ? '#eef3f8' : '#d9d5cb') + '"/><path d="M-600 456H1400V458.4H-600Z" fill="' + (q.win ? '#cfdcea' : '#b9b4a8') + '"/>');
  if (!q.P.eig && !ALL.some(it => q.o(it.id))) s += T(GPART.sign(q));
  s += gsVz(q) + vpAt(q, 99);
  return s;
}
function gsLiv(q, rest) {
  const T = s => gsTint(s, q.k); let s = '';
  if (q.o('mill')) s += gsPart('mill', q, T(gsVer('mill', q, gsMillW(q))));
  if (!rest) GMOV.forEach(id => { if (id !== 'fly' && q.o(id) && !(id === 'cat' && kaTop(q))) s += (q.P.eig && id === 'cat' ? '<g transform="translate(66 66)">' : '<g>') + gsPart(id, q, T(GPART[id](q)) + gsLit(id, q)) + '</g>'; });
  if (q.o('fly') && q.k !== 'day') s += gsPart('fly', q, GLIT.fly(q));
  if (gsBz(q).length || q.bout) s += gsBoar(q);
  return s;
}
// steht etwas vor den Tieren, braucht der vordere Zaun eine eigene Ebene
const gsTop = q => vpList(q).length > 0 || gsBz(q).length > 0 || !!q.bout || huTop(q) || kaTop(q);
