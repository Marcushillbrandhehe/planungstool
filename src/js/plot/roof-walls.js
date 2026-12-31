// --- Haus gestalten (v42): Wände, Dachform, Dachdeckung, Fenster und Haustür zur Auswahl, wie im Baumodus eines Spiels.
// Gewählt ist, was in S.plot.st steht (nur Abweichungen vom Anfang), gekauft ist es in S.plot.own, zum Beispiel wm-holz.
// Wand- und Dachfarbe stehen weiter in S.plot.wall und S.plot.roof. Beides bleibt auf dem Gerät, nur die Farben stehen im Code für Nachbarn.
const HST = {
  hf: {n: 'Haus', need: 'roof', l: [['mitte', 'Giebel in der Mitte', 0], ['anfang', 'Wie am Anfang', 150], ['kompakt', 'Kompakt mit Turm', 150], ['land', 'Landhaus', 200], ['winkel', 'Winkelhaus', 200], ['giebel', 'Giebel zur Straße', 200], ['ecke', 'Blick auf die Ecke', 200], ['stock', 'Zwei Stockwerke', 250], ['villa', 'Villa mit Eckturm', 300], ['nurdach', 'Nurdachhaus', 300], ['zwei', 'Zwei Stadthäuser', 350], ['wuerfel', 'Moderne Würfel', 400], ['zauber', 'Zauberhaus', 400], ['japan', 'Japanisches Haus', 400], ['schloss', 'Kleines Schloss', 500]]},
  bl: {n: 'Blick', need: 'fund', l: [['schraeg', 'Schräg von vorn', 0], ['gerade', 'Gerade von vorn', 0]]}, // nur beim Haus am Anfang
  wm: {n: 'Wand', need: 'walls', l: [['putz', 'Putz', 0], ['holz', 'Holzlatten', 30], ['klinker', 'Klinker', 40], ['fachwerk', 'Fachwerk', 50], ['stein', 'Naturstein', 50], ['platte', 'Betonplatten', 50], ['leisten', 'Deckleisten', 40], ['schuppen', 'Holzschuppen', 50], ['block', 'Blockhaus', 60], ['quader', 'Sandsteinquader', 70], ['kachel', 'Bunte Kacheln', 80], ['efeu', 'Efeuwand', 80], ['lebkuchen', 'Lebkuchen', 100]]},
  rf: {n: 'Dachform', need: 'roof', l: [['sattel', 'Satteldach', 0], ['schopf', 'Schopfwalmdach', 60], ['walm', 'Walmdach', 60], ['mansard', 'Mansarddach', 80], ['flach', 'Flachdach', 120], ['treppe', 'Treppengiebel', 90], ['tonne', 'Tonnendach', 90], ['pagode', 'Geschwungenes Dach', 110]]},
  rt: {n: 'Dachdeckung', need: 'roof', l: [['biber', 'Biberschwanz', 0], ['pfanne', 'Dachpfannen', 30], ['schiefer', 'Schiefer', 40], ['schindel', 'Holzschindeln', 40], ['blech', 'Metalldach', 40], ['reet', 'Reetdach', 60], ['gras', 'Gründach', 60], ['moench', 'Mönch und Nonne', 50], ['kupfer', 'Kupferdach', 80], ['bunt', 'Bunte Rauten', 90], ['zucker', 'Zuckerguss', 100]]},
  fe: {n: 'Fenster', need: 'win', l: [['sprosse', 'Sprossenfenster', 0], ['bogen', 'Rundbogen', 40], ['raute', 'Rautenfenster', 40], ['rund', 'Runde Fenster', 40], ['franz', 'Bodentief', 50], ['pano', 'Panorama', 60], ['spitz', 'Spitzbogen', 50], ['papier', 'Papierfenster', 50], ['glas', 'Buntglas', 80]]},
  ds: {n: 'Haustür', need: 'door', l: [['bogen', 'Rundbogentür', 0], ['land', 'Landhaustür', 30], ['doppel', 'Doppeltür', 40], ['modern', 'Moderne Tür', 40], ['stall', 'Scheunentor', 40], ['schiebe', 'Schiebetür', 50], ['portal', 'Burgportal', 60], ['zucker', 'Lebkuchentür', 60]]},
  wall: {n: 'Wandfarbe', need: 'walls', f: 1}, roof: {n: 'Dachfarbe', need: 'roof', f: 1},
  ld: {n: 'Fensterläden', need: 'win', f: 1, l: [['gruen', 'Grün', 0, '#3f7950'], ['blau', 'Blau', 15, '#3d6496'], ['rot', 'Rot', 15, '#a8443a'], ['weiss', 'Weiß', 15, '#f1eee6'], ['grau', 'Grau', 15, '#68717d'], ['holz', 'Holz', 15, '#97683f'], ['ohne', 'ohne', 0, '']]},
  dc: {n: 'Türfarbe', need: 'door', f: 1, l: [['gruen', 'Grün', 0, '#2f6b45'], ['blau', 'Blau', 15, '#2f5a8f'], ['rot', 'Rot', 15, '#a5342f'], ['gelb', 'Gelb', 15, '#dca62e'], ['holz', 'Holz', 15, '#8c5a32'], ['weiss', 'Weiß', 15, '#e9e5da'], ['schwarz', 'Anthrazit', 15, '#363d49']]}
};
['wall', 'roof'].forEach(p => { HST[p].l = PAINT[p].map((c, i) => [c[0], c[1], i ? PAINTP : 0, c[2]]); });
// fertige Stile: alles auf einmal
const HSS = [
  ['haus', 'Anfangshaus', {}],
  ['schwede', 'Schwedenhaus', {wm: 'holz', wall: 'schwede', rf: 'sattel', rt: 'pfanne', roof: 'schwarz', fe: 'sprosse', ld: 'weiss', ds: 'land', dc: 'weiss'}],
  ['fachwerk', 'Fachwerkhaus', {wm: 'fachwerk', wall: 'weiss', rf: 'schopf', rt: 'biber', roof: 'rot', fe: 'raute', ld: 'gruen', ds: 'land', dc: 'holz'}],
  ['reet', 'Reethaus', {wm: 'klinker', wall: 'ziegel', rf: 'walm', rt: 'reet', roof: 'sand', fe: 'sprosse', ld: 'weiss', ds: 'land', dc: 'blau'}],
  ['villa', 'Stadtvilla', {wm: 'putz', wall: 'sand', rf: 'mansard', rt: 'schiefer', roof: 'schiefer', fe: 'bogen', ld: 'grau', ds: 'doppel', dc: 'schwarz'}],
  ['berg', 'Berghütte', {wm: 'stein', wall: 'sand', rf: 'sattel', rt: 'schindel', roof: 'braun', fe: 'sprosse', ld: 'rot', ds: 'bogen', dc: 'holz'}],
  ['modern', 'Architektenhaus', {wm: 'platte', wall: 'weiss', rf: 'flach', rt: 'gras', roof: 'schwarz', fe: 'pano', ld: 'ohne', ds: 'modern', dc: 'schwarz'}],
  ['finca', 'Finca', {wm: 'putz', wall: 'weiss', rf: 'walm', rt: 'moench', roof: 'rot', fe: 'bogen', ld: 'blau', ds: 'bogen', dc: 'blau'}],
  ['strand', 'Strandhaus', {wm: 'schuppen', wall: 'himmel', rf: 'sattel', rt: 'schindel', roof: 'schiefer', fe: 'franz', ld: 'weiss', ds: 'doppel', dc: 'weiss'}],
  ['block', 'Blockhaus', {wm: 'block', wall: 'sand', rf: 'sattel', rt: 'schindel', roof: 'moos', fe: 'sprosse', ld: 'gruen', ds: 'land', dc: 'gruen'}],
  ['hanse', 'Hansehaus', {wm: 'klinker', wall: 'ziegel', rf: 'treppe', rt: 'pfanne', roof: 'rot', fe: 'bogen', ld: 'gruen', ds: 'doppel', dc: 'gruen'}],
  ['scheune', 'Rote Scheune', {wm: 'leisten', wall: 'schwede', rf: 'tonne', rt: 'blech', roof: 'schiefer', fe: 'sprosse', ld: 'weiss', ds: 'stall', dc: 'weiss'}],
  ['cottage', 'Efeu-Cottage', {wm: 'efeu', wall: 'sand', rf: 'schopf', rt: 'reet', roof: 'sand', fe: 'raute', ld: 'weiss', ds: 'land', dc: 'blau'}],
  ['altstadt', 'Kachelhaus', {wm: 'kachel', wall: 'weiss', rf: 'walm', rt: 'moench', roof: 'rot', fe: 'franz', ld: 'blau', ds: 'doppel', dc: 'blau'}],
  ['tee', 'Teehaus', {wm: 'putz', wall: 'sand', rf: 'pagode', rt: 'schiefer', roof: 'schwarz', fe: 'papier', ld: 'ohne', ds: 'schiebe', dc: 'holz'}],
  ['palais', 'Stadtpalais', {wm: 'quader', wall: 'weiss', rf: 'mansard', rt: 'bunt', roof: 'rot', fe: 'glas', ld: 'blau', ds: 'doppel', dc: 'blau'}],
  ['schloss', 'Schlösschen', {wm: 'quader', wall: 'sand', rf: 'treppe', rt: 'kupfer', roof: 'kupfer', fe: 'spitz', ld: 'ohne', ds: 'portal', dc: 'holz'}],
  ['lebkuchen', 'Lebkuchenhaus', {wm: 'lebkuchen', wall: 'sand', rf: 'schopf', rt: 'zucker', roof: 'braun', fe: 'rund', ld: 'ohne', ds: 'zucker', dc: 'rot'}]
];
const HSK = ['hf', 'bl', 'wm', 'rf', 'rt', 'fe', 'ds', 'ld', 'dc'], hsOpt = (p, k) => (HST[p] ? HST[p].l.find(o => o[0] === k) : null), hsRe = /^(hf|bl|wm|rf|rt|fe|ds|ld|dc|wall|roof)-([a-z]+)$/;
const hsKey = k => { const m = hsRe.exec(k); return m ? hsOpt(m[1], m[2]) : null; }, hsPreis = k => { const o = hsKey(k); return o ? o[2] : /^(wall|roof)-/.test(k) ? PAINTP : 0; };
const hsOf = P => { const s = (P && P.st) || {}, o = {}; HSK.forEach(p => { o[p] = hsOpt(p, s[p]) ? s[p] : HST[p].l[0][0]; }); return o; };
const hsCur = p => (p === 'wall' || p === 'roof' ? S.plot[p] : hsOf(S.plot)[p]);
// Gehört dir die Auswahl? Was ein Haus mit eigenem Aussehen mitbringt, ist dort frei. f: für dieses Haus
const hsHat = (p, k, f) => { const o = hsOpt(p, k); return !!o && (!o[2] || owns(p + '-' + k) || p !== 'hf' && (HFS[f || hsOf(S.plot).hf] || {})[p] === k); };
function hsNorm(P) { if (!P.st || typeof P.st !== 'object' || Array.isArray(P.st)) { delete P.st; return; } Object.keys(P.st).forEach(p => { if (!HSK.includes(p) || !hsOpt(p, P.st[p]) || P.st[p] === HST[p].l[0][0]) delete P.st[p]; }); if (!Object.keys(P.st).length) delete P.st; }
// Teil p in ein Grundstück eintragen, ohne das alte Objekt zu ändern
function hsMit(P, p, k) { if (p === 'hf') return hfWechsel(P, k); if (p === 'wall' || p === 'roof') { P[p] = k; return P; } P.st = Object.assign({}, P.st, {[p]: k}); hsNorm(P); return P; }
// Farben und Merkmale für eine Zeichnung. Manche Häuser haben eine feste Dachform (HF.….dach)
function hsCtx(q, P) {
  const o = hsOf(P), fd = (HF[o.hf] || {}).dach; if (fd) o.rf = fd; Object.assign(q, o); q.hs = ['wm', 'rf', 'rt', 'fe'].some(p => o[p] !== HST[p].l[0][0]);
  q.ldc = o.ld === 'ohne' ? '' : o.ld === 'gruen' ? mix(GDOOR, '#6fa583', 0.25) : hsOpt('ld', o.ld)[3]; q.dcc = o.dc === 'gruen' ? GDOOR : hsOpt('dc', o.dc)[3];
  q.rfc = o.rt === 'reet' ? mix('#b99f68', q.roof, 0.16) : o.rt === 'kupfer' ? mix('#63a592', q.roof, 0.14) : o.rt === 'zucker' ? mix('#8a4c2c', q.roof, 0.12) : q.roof;
}
const hsL = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; };
const hsPl = (a, f, ex) => gP('M' + a.map(p => gn(p[0]) + ' ' + gn(p[1])).join('L') + 'Z', f, ex);
const hsPat = (id, w, h, tr, s) => '<pattern id="' + id + '" width="' + w + '" height="' + h + '" patternUnits="userSpaceOnUse" patternTransform="' + tr + '">' + s + '</pattern>';
// Muster der Wand, eine Einheit ist ein Bildpunkt der Vorderwand
function hsWand(q, id, tr) {
  const w = q.wall, hell = hsL(w) > 0.7, dk = hsL(w) < 0.42;
  if (q.wm === 'holz') return hsPat(id, 118, 18, tr, gR(0, 0, 118, 1.5, mix(w, '#ffffff', 0.4), gO(0.6)) + gR(0, 9, 118, 1.5, mix(w, '#ffffff', 0.4), gO(0.6)) + gL('M0 8.4H118M0 17.4H118', shade(w, dk ? 0.6 : 0.7), 1.2) + gL('M37 0v8.4M92 9v8.4', shade(w, 0.72), 0.8));
  if (q.wm === 'klinker') { const f = hell ? shade(w, 0.8) : mix(w, '#ffffff', 0.5); return hsPat(id, 34, 11, tr, gR(0, 0, 17, 5.5, shade(w, 0.9)) + gR(8.5, 5.5, 17, 5.5, mix(w, '#ffffff', 0.1)) + gR(25.5, 5.5, 8.5, 5.5, shade(w, 0.95)) + gR(0, 5.5, 8.5, 5.5, shade(w, 0.95)) + gL('M0 0H34M0 5.5H34M0 11H34M0 0v5.5M17 0v5.5M34 0v5.5M8.5 5.5V11M25.5 5.5V11', f, 1)); }
  if (q.wm === 'stein') { const t = [0.2, 0.42, 0.3, 0.55, 0.12].map(v => mix(w, '#8f8678', v)); return hsPat(id, 46, 36, tr, gR(0, 0, 46, 36, shade(mix(w, '#9b9285', 0.4), 0.76)) + [[0.8, 0.8, 17, 10.4], [19.2, 0.8, 11.4, 10.4], [32, 0.8, 13.2, 10.4], [0.8, 12.6, 9.6, 11], [11.8, 12.6, 19, 11], [32.200, 12.6, 13, 11], [0.8, 25, 14.6, 10.2], [16.8, 25, 12, 10.2], [30.200, 25, 15, 10.2]].map((r, i) => gR(r[0], r[1], r[2], r[3], t[(i * 3) % 5], ' rx="2.6"') + gL('M' + gn(r[0] + 2.4) + ' ' + gn(r[1] + 1.1) + 'h' + gn(r[2] - 5), '#ffffff', 0.9, gO(0.32))).join('')); }
  if (q.wm === 'leisten') return hsPat(id, 16, 60, tr, gR(0, 0, 16, 60, mix(w, '#ffffff', 0.05)) + gR(4, 0, 6, 60, shade(w, 0.95)) + gR(0, 0, 3.4, 60, mix(w, '#ffffff', dk ? 0.16 : 0.5)) + gL('M3.7 0V60', shade(w, dk ? 0.55 : 0.68), 1) + gL('M9 8q-1.400 9 0 18t0 20', shade(w, 0.84), 0.6, gO(0.7)));
  if (q.wm === 'schuppen') { const a = shade(w, dk ? 0.66 : 0.76), f = [mix(w, '#ffffff', 0.12), shade(w, 0.94), w]; let s = gR(0, 0, 36, 22, w); [[0, 11, 0], [12, 11, 1], [24, 11, 2], [-6, 0, 1], [6, 0, 2], [18, 0, 0], [30, 0, 1], [0, -11, 0], [12, -11, 1], [24, -11, 2]].forEach(([x, y, k]) => { s += gP('M' + x + ' ' + y + 'v12a6 5 0 0 0 12 0V' + y + 'z', f[k], ' stroke="' + a + '" stroke-width=".9"') + gL('M' + (x + 2) + ' ' + (y + 13) + 'a4.400 3.600 0 0 0 8 0', '#ffffff', 0.8, gO(0.35)); }); return hsPat(id, 36, 22, tr, s); }
  if (q.wm === 'block') { const b = hsBlock(q); return hsPat(id, 120, 15, tr, gR(0, 0, 120, 15, b) + gR(0, 0.8, 120, 3.6, mix(b, '#ffffff', 0.34)) + gR(0, 4.4, 120, 3, mix(b, '#ffffff', 0.14)) + gR(0, 10, 120, 3, shade(b, 0.82)) + gR(0, 13, 120, 2, shade(b, 0.46)) + gL('M6 7.500q16-1.600 34 .4t30-.6M78 9q14 1.400 36-.6M20 5.200q10 .8 22 0M88 5.600q9-.8 20 .2', shade(b, 0.7), 0.7, gO(0.7)) + gE(58, 7, 3, 1.9, shade(b, 0.62)) + gE(58, 7, 1.4, 0.9, shade(b, 0.44))); }
  if (q.wm === 'quader') { const t = [w, mix(w, '#ffffff', 0.18), shade(w, 0.95), mix(w, '#cdb48a', 0.22)], bl = (x, y, z, k) => gR(x + 0.6, y + 0.6, z - 1.2, 17.8, t[k], ' rx="1"') + gL('M' + (x + 1.6) + ' ' + (y + 17) + 'V' + (y + 1.700) + 'H' + (x + z - 1.6), '#ffffff', 1, gO(0.5)) + gL('M' + (x + 1.6) + ' ' + (y + 17.800) + 'H' + (x + z - 1.4) + 'V' + (y + 1.800), shade(w, 0.76), 1, gO(0.7)); return hsPat(id, 80, 38, tr, gR(0, 0, 80, 38, shade(w, 0.68)) + bl(0, 0, 42, 0) + bl(42, 0, 38, 1) + bl(-20, 19, 40, 2) + bl(20, 19, 40, 3) + bl(60, 19, 40, 2)); }
  if (q.wm === 'kachel') { const k = hsL(w) > 0.84 ? '#2f63a8' : dk ? mix(w, '#ffffff', 0.62) : shade(w, 0.56), g = mix(w, '#ffffff', dk ? 0.1 : 0.5), y = '#e7b54a'; return hsPat(id, 21, 21, tr, gR(0, 0, 21, 21, g) + gP('M10.500 2.400L18.600 10.500L10.500 18.600L2.400 10.500Z', 'none', ' stroke="' + k + '" stroke-width="1.5"') + gP('M10.5 5.500Q12 9 15.500 10.500Q12 12 10.500 15.500Q9 12 5.500 10.500Q9 9 10.500 5.500Z', k) + gC(10.5, 10.5, 1.5, y) + [[0, 0], [21, 0], [0, 21], [21, 21]].map(p => gC(p[0], p[1], 5, k) + gC(p[0], p[1], 2.800, g) + gC(p[0], p[1], 1.3, y)).join('') + gL('M0 0H21M0 0V21', shade(g, 0.8), 0.9)); }
  if (q.wm === 'efeu') { const G = q.win ? ['#4f6f58', '#6d8f74', '#89a58e'] : q.se === 'autumn' ? ['#8f3526', '#c65a2c', '#e6963c'] : q.se === 'spring' ? ['#4d9450', '#76b862', '#a5d57e'] : ['#2f7444', '#4b9a54', '#79bd66'], z = (n, sd, r) => { let d = ''; const g = gRnd(sd); for (let i = 0; i < n; i++) { const x = g() * 64, y = g() * 58; [0, 64, -64].forEach(a => [0, 58, -58].forEach(b => { if (x + a > -6 && x + a < 70 && y + b > -6 && y + b < 64) d += gLeaves(x + a, y + b, 1.4, 1.4, 2, 300 + i + sd, r); })); } return d; }; return hsPat(id, 64, 58, tr, gR(0, 0, 64, 58, mix(shade(G[0], 0.74), w, 0.12)) + gP(z(70, 7, 3.4), shade(G[0], 0.9)) + gP(z(60, 11, 3), mix(G[0], G[1], 0.4)) + gP(z(40, 19, 2.7), G[1]) + gP(z(10, 29, 2.4), mix(G[1], G[2], 0.6)) + (q.win ? gP(z(9, 37, 3.6), '#ffffff', gO(0.9)) : '')); }
  if (q.wm === 'lebkuchen') { const b = hsLebk(q); let s = gR(0, 0, 50, 46, b); const g = gRnd(12); for (let i = 0; i < 26; i++) s += gE(g() * 50, g() * 46, 0.8 + g() * 1.6, 0.6 + g(), i % 2 ? shade(b, 0.8) : mix(b, '#ffffff', 0.2), gO(0.6)); return hsPat(id, 50, 46, tr, s); }
  if (q.wm === 'platte') return hsPat(id, 59, 46, tr, gR(0, 0, 59, 46, '#8d949c', gO(0.2)) + gL('M0 .5H59M.5 0V46', shade(mix(w, '#8d949c', 0.3), dk ? 0.62 : 0.72), 1.2) + gL('M1.6 1.7H58.4M1.6 1.7V45', '#ffffff', 0.7, gO(0.4)) + [[7, 8], [53, 8], [7, 39], [53, 39]].map(p => gC(p[0], p[1], 1.2, shade(mix(w, '#8d949c', 0.3), 0.7))).join(''));
  return '';
}
// Muster der Dachdeckung, y läuft die Schräge hinunter
function hsDeck(q, id, tr) {
  const r = q.rfc, d = shade(r, 0.66), l = mix(r, '#ffffff', 0.4), W = q.win;
  if (q.rt === 'moench') { const h = mix(r, '#f0b487', 0.35), k = shade(r, 0.84); return hsPat(id, 26, 34, tr, gR(0, 0, 26, 34, shade(r, 0.5)) + [[0, 0, r], [13, 0, h], [0, 17, k], [13, 17, r]].map(([x, y, f]) => gP('M' + (x + 1.2) + ' ' + y + 'h9.600v13.800a4.800 3 0 0 1-9.600 0z', f) + gR(x + 2.6, y, 2.6, 14, '#ffffff', gO(0.24)) + gR(x + 8.4, y, 2.4, 14, '#1a1020', gO(0.16)) + gL('M' + (x + 1.2) + ' ' + (y + 13.8) + 'a4.8 3 0 0 0 9.6 0', shade(r, 0.52), 1)).join('')); }
  if (q.rt === 'kupfer') { const g = gRnd(21); let a = ''; for (let i = 0; i < 9; i++) a += 'M' + gn(4 + g() * 38) + ' ' + gn(g() * 50) + 'v' + gn(6 + g() * 22); return hsPat(id, 46, 70, tr, gL(a, mix(r, '#dff3e6', 0.7), 2.2, gO(0.45)) + gL('M12 8v30M31 30v34', '#7a5a3a', 1.8, gO(0.25)) + gL('M1 0V70M24 0V70', shade(r, 0.62), 2) + gL('M2.7 0V70M25.700 0V70', mix(r, '#ffffff', 0.55), 1) + gL('M1 34H24M24 66H46', shade(r, 0.7), 0.9)); }
  if (q.rt === 'bunt') { const f = [r, '#e2b244', '#3d7f57', shade(r, 0.62), '#f0e2bd']; let s = gR(0, 0, 84, 88, d); for (let j = -1; j < 8; j++) for (let i = -1; i < 7; i++) { const x = i * 14 + (((j % 2) + 2) % 2) * 7, u = Math.abs(((x + 7 + 84) % 84) - 42) / 7, v = Math.abs(((j + 8) % 8) - 4) * 1.5, m = Math.round(u + v); s = gP('M' + x + ' ' + j * 11 + 'v11a7 5.400 0 0 0 14 0v-11z', f[m <= 1 ? 4 : m <= 3 ? 1 : m <= 4 ? 3 : m <= 6 ? 0 : 2], ' stroke="' + shade(r, 0.45) + '" stroke-width=".8"') + s; } const t = s.lastIndexOf('<rect'); return hsPat(id, 84, 88, tr, s.slice(t) + s.slice(0, t)); }
  if (q.rt === 'zucker') { const f = ['#e8495c', '#58b368', '#f5c542', '#5aa5e0', '#ef86b6', '#ffffff']; let s = gR(0, 0, 60, 44, r); [0, 1, 2, 3].forEach(j => { for (let i = -1; i < 4; i++) { const x = i * 20 + (j % 2) * 10, y = j * 11; s += gP('M' + x + ' ' + (y + 5) + 'a10 6 0 0 0 20 0', 'none', ' stroke="#fff6ee" stroke-width="2.6" stroke-linecap="round"') + (((i + 1) * 3 + j * 2) % 4 === 0 ? gC(x + 10, y + 5.6, 2.3, f[(i + j * 2 + 6) % 6]) + gC(x + 9.4, y + 4.900, 0.7, '#ffffff', gO(0.8)) : ''); } }); return hsPat(id, 60, 44, tr, s); }
  if (q.rt === 'pfanne') return hsPat(id, 12, 13, tr, gR(8.6, 0, 3.4, 13, d, gO(0.4)) + gR(2, 0, 3.6, 13, l, gO(0.34)) + gL('M0 11.4q3 3 6 0t6 0', shade(r, 0.56), 1.3) + gL('M0 0V13', d, 0.8, gO(0.7)));
  if (q.rt === 'schiefer') return hsPat(id, 18, 14, tr, gR(0, 0, 9, 7, '#ffffff', gO(0.1)) + gR(4.5, 7, 9, 7, '#000000', gO(0.09)) + gL('M0 7H18M0 14H18M0 0V7M9 0V7M4.5 7V14M13.5 7V14', shade(r, 0.62), 1, gO(0.85)) + gL('M.8 .9H8.2M9.8 .9H17.2M5.3 7.900H12.700', l, 0.6, gO(0.5)));
  if (q.rt === 'schindel') return hsPat(id, 27, 20, tr, gR(0, 0, 6, 10, '#ffffff', gO(0.14)) + gR(14, 0, 5, 10, '#000000', gO(0.12)) + gR(3, 10, 7, 10, '#000000', gO(0.1)) + gR(17, 10, 6, 10, '#ffffff', gO(0.13)) + gL('M0 9.4H14L14 10.4H27M0 19.6H10L10 18.8H27', shade(r, 0.55), 1.4) + gL('M6 0v9M14 0v9M19 0v9M3 10v9M10 10v9M17 10v9M23 10v9', shade(r, 0.62), 0.9));
  if (q.rt === 'blech') return hsPat(id, 19, 40, tr, gR(5, 0, 7, 40, '#ffffff', gO(0.1)) + gL('M1 0V40', shade(r, 0.62), 2) + gL('M2.7 0V40', mix(r, '#ffffff', 0.5), 1));
  if (q.rt === 'reet') { const g = gRnd(5); let a = '', b = '', c = ''; for (let i = 0; i < 46; i++) { const x = g() * 40, y = g() * 27, t = 'M' + gn(x) + ' ' + gn(y) + 'v' + gn(5 + g() * 9); i % 3 === 0 ? (a += t) : i % 3 === 1 ? (b += t) : (c += t); } return hsPat(id, 40, 36, tr, gR(0, 0, 40, 36, r) + gL(a, shade(r, 0.74), 0.9, gO(0.8)) + gL(b, mix(r, '#ffffff', 0.35), 0.8, gO(0.75)) + gL(c, shade(r, 0.86), 0.9) + gP('M0 33q5-3 10 0t10 0t10 0t10 0V36H0Z', shade(r, 0.7), gO(0.45))); }
  if (q.rt === 'gras') { const c = W ? ['#8c9a7a', '#a5b092', '#76856a'] : q.se === 'autumn' ? ['#93a04c', '#b7b05a', '#7c8a3e'] : ['#6ea653', '#8cc06a', '#548c43'], g = gRnd(9); let a = '', b = '', f = ''; for (let i = 0; i < 26; i++) { const x = gn(3 + g() * 40), y = gn(5 + g() * 31); a += 'M' + x + ' ' + y + 'q-1.6-3-2.6-4.4M' + x + ' ' + y + 'q.2-3 .4-5.4M' + x + ' ' + y + 'q1.6-2.600 2.800-3.900'; if (i % 2) b += gBlob(+x, +y - 1, 3.4, 2, 5, i); if (i % 6 === 0 && !W) f += gC(+x, +y - 5, 1.3, ['#ffffff', '#f6c94a', '#e98bb0'][i % 3]); } return hsPat(id, 46, 38, tr, gR(0, 0, 46, 38, c[0]) + gP(b, c[1], gO(0.75)) + gL(a, c[2], 1) + f); }
  return hsPat(id, 14, 22, tr, '<path d="M0 0v5a7 5.4 0 0 0 14 0v-5M-7 11v5a7 5.4 0 0 0 14 0v-5M7 11v5a7 5.4 0 0 0 14 0v-5" fill="none" stroke="' + shade(r, 0.7) + '" stroke-width="1.1" opacity=".62"/><path d="M1.6 5a5.6 4 0 0 0 10.8 0M8.6 16a5.6 4 0 0 0 10.8 0M-5.4 16a5.6 4 0 0 0 10.8 0" fill="none" stroke="' + mix(r, '#ffffff', 0.4) + '" stroke-width=".7" opacity=".4"/>');
}
const hsBlock = q => mix(q.wall, '#a86d3a', 0.7), hsLebk = q => mix(q.wall, '#b06a32', 0.82);
const hsSei = (b, s) => '<g transform="matrix(' + gn4(-b.d / 100) + ' ' + gn4(-b.d * HBE / 100) + ' 0 1 ' + gn(b.x0) + ' ' + gn(b.e) + ')">' + s + '</g>'; // Seitenwand: x von der Hausecke nach hinten, 0 bis 100, y ab Traufe nach unten
// Muster liegen in der Schräge ihrer Fläche. Die Deckung heißt je nach Fläche tile (Vorderseite), tileB und tileU (unten steil, oben flach) und tileL (linker Walm)
const hsDefs = q => { const b = q.G.b, k = b.sk / b.h, at = (x, y) => gn(b.X(x)) + ' ' + gn(b.Y(y)); return (q.hs ? hsWand(q, 'hg-wm', 'translate(' + gn(b.x0) + ' ' + gn(b.e) + ')') + hsWand(q, 'hg-wmS', 'matrix(-.75 -.1105 0 1 ' + gn(b.x0) + ' ' + gn(b.e) + ')') : '') + (q.rf === 'sattel' && q.rt === 'biber' && !q.G.kopf ? '' : hsDeck(q, 'hg-tileB', 'matrix(1 0 ' + gn4(0.224 * k) + ' 1 ' + at(204.7, 158) + ')') + hsDeck(q, 'hg-tileU', 'matrix(1 0 ' + gn4(0.433 * k) + ' .6 ' + at(171.5, 112) + ')') + hsDeck(q, 'hg-tileL', 'matrix(-.95 -.1574 0 1 ' + at(219, 222) + ')')); };
const hsTileD = q => { const b = q.G.b; return hsDeck(q, 'hg-tile', 'matrix(1 0 ' + gn4(0.4318 * b.sk / b.h) + ' 1 ' + gn(b.X(171.5)) + ' ' + gn(b.f) + ')'); };
// Eckpunkte der Dachformen im Bild von vorn. f Vorderseite, l linke Walmfläche, g Giebelwand, s Untersicht, ri First
const HSF = {
  sattel: {g: [[233, 326], [233, 212], [185.5, 119], [138, 198], [138, 312]], sh: 'M233 212L185.5 119L138 198L138 210L185.5 134L233 226Z', ri: [171.5, 614.5]},
  schopf: {g: [[233, 326], [233, 212], [207, 161], [164, 154.5], [138, 198], [138, 312]], sh: 'M233 212L207 161L164 154.5L138 198L138 210L164 168L207 175L233 226Z', f: [[219, 222], [189.5, 153.8], [221, 112], [564.5, 112], [632.5, 153.8], [662, 222]], l: [[189.5, 153.8], [150.5, 147.3], [221, 112]], s: [[150.5, 147.3], [117, 205], [138, 200], [164, 156.5], [207, 163], [233, 216], [223, 224], [189.5, 155]], ri: [221, 564.5]},
  walm: {g: [[233, 326], [233, 212], [138, 198], [138, 312]], sh: 'M233 222L138 208V220L233 236Z', f: [[219, 222], [221, 112], [564.5, 112], [662, 222]], l: [[219, 222], [117, 205], [221, 112]], ri: [221, 564.5]},
  mansard: {g: [[233, 326], [233, 212], [219, 160], [185.5, 119], [152, 150], [138, 198], [138, 312]], sh: 'M233 212L219 160L185.5 119L152 150L138 198L138 212L153 162L185.5 134L217 172L233 226Z', f: [[219, 222], [204.7, 158], [647.7, 158], [662, 222]], u: [[204.7, 158], [171.5, 112], [614.5, 112], [647.7, 158]], s: [[171.5, 114], [133, 149], [117, 205], [138, 200], [152, 152], [185.5, 121], [219, 162], [233, 216], [223, 224], [204.7, 158]], ri: [171.5, 614.5]},
  // Treppengiebel: das Dach endet an der Giebelwand, die in Stufen darüber steht. Tonne und geschwungenes Dach bestehen aus vielen kurzen Kanten
  treppe: {g: [[233, 326], [233, 212], [185.5, 119], [138, 198], [138, 312]], f: [[230, 222], [184, 112], [614.5, 112], [662, 222]], ri: [186, 614.5]},
  tonne: (() => {
    const h = u => Math.pow(1 - Math.pow(Math.abs(2 * u - 1), 2.5), 0.62), g = u => [233 - 95 * u, 212 - 14 * u - 86 * h(u)], r = u => [219 - 102 * u, 222 - 17 * u - 101.5 * h(u)], N = [0, 0.012, 0.035, 0.07, 0.12, 0.18, 0.25, 0.33, 0.41, 0.5], M = N.concat(N.slice(0, -1).reverse().map(u => 1 - u)), k = 5, L = N.map(r), R = L.map(p => [p[0] + 443, p[1]]), G = M.map(g);
    return {g: [[233, 326], ...G, [138, 312]], sh: 'M' + G.map(p => gn(p[0]) + ' ' + gn(p[1])).join('L') + 'V210L' + G.slice(1, -1).reverse().map(p => gn(p[0]) + ' ' + gn(p[1] + 13)).join('L') + 'L233 226Z', f: [...L.slice(0, k), ...R.slice(0, k).reverse()], u: [...L.slice(k - 1), ...R.slice(k - 1).reverse()], s: [...M.map(r), ...M.slice().reverse().map(u => { const p = g(u); return [p[0], p[1] + 3]; })], ra: M.map(r), ri: [168, 611]};
  })(),
  pagode: (() => {
    const L = [[206, 213], [210, 205], [214, 190], [217, 170], [219, 148], [220, 128], [221, 112]], R = [[676, 212], [660, 203], [640, 189], [617, 171], [596, 150], [578, 130], [564.5, 112]], B = [[103, 195], [128, 184], [155, 167], [180, 148], [202, 128], [221, 112]];
    return {g: [[233, 326], [233, 212], [138, 198], [138, 312]], sh: 'M233 222L138 208V220L233 236Z', f: [...L, ...R.slice().reverse(), [664, 218], [644, 222.500], [612, 224], [270, 224], [238, 222.500], [220, 219]], l: [...L, ...B.slice().reverse(), [112, 200], [126, 205], [160, 211.500], [186, 215.500], [200, 216]], ri: [221, 564.5], L, R};
  })(),
  flach: {g: [[233, 326], [233, 134], [138, 120], [138, 312]], sh: 'M233 137L138 123V134L233 150Z', ri: [180, 600]}
};
const hsRinne = b => { const x = b.X(216.6), w = b.X(664.6) - x, y = b.e; return gR(x, y + 8, w, 6.6, '#e9edf0', ' rx="3"') + gR(x, y + 12, w, 2.8, '#aeb8c1', ' rx="1.4"') + (b.rohr === 0 ? '' : hsRohr(b, y + 14)); };
const hsRohr = (b, y) => { const x = b.x1 - 3.4, z = b.X(649); return gL('M' + gn(z) + ' ' + y + 'C' + gn(z) + ' ' + (y + 8) + ' ' + gn(x) + ' ' + (y + 6) + ' ' + gn(x) + ' ' + (y + 14) + 'V318', '#c4ccd3', 3.6) + gL('M' + gn(x - 0.8) + ' ' + (y + 16) + 'V318', '#eef1f3', 1); };
const hsTraufS = (b, y) => gP(b.v('M240 222C242 214 258 215 266 217S288 211 298 222ZM584 222C590 214 606 216 616 215S632 214 638 222Z') + (b.w > 380 ? b.v('M470 222C476 213 492 217 500 215S520 214 524 222Z') : ''), '#fff') + gP(gCap(b.X(218), b.X(662), b.Y(y), 4.4, 19), '#fff');
// Eiszapfen an der Traufe, y wie im Musterhaus
const hsEis = (b, y) => { let i = ''; GEIS.forEach((x, k) => { i += 'M' + gn(b.x0 + (x - 233) * b.w / 412) + ' ' + gn(b.Y(y)) + 'h3.4l-1.7 ' + (7 + (k * 5) % 9) + 'z'; }); return gP(i, '#dcecf8') + gP(i.replace(/h3\.4l-1\.7/g, 'h1.4l-.7'), '#fff', gO(0.9)); };
// Der Schnee auf der Vorderseite hängt in Zapfen zwischen linker und rechter Dachkante L und R, darunter der an der Traufe. a z Enden vom First, alles wie im Musterhaus
function hsSchnee(b, a, z, L, R) {
  const ys = 166, l = y => b.X(L(y)), r = y => b.X(R(y)), A = b.X(a), Z = b.X(z), f = b.f, Y = b.Y(ys), l0 = l(ys), r0 = r(ys), n = Math.max(6, Math.round(13 * (r0 - l0) / 443)); let d = 'M' + gn(A - 3) + ' ' + gn(f + 1) + 'Q' + gn(A + 2) + ' ' + gn(f - 7.4) + ' ' + gn(A + 12) + ' ' + gn(f - 7) + 'H' + gn(Z - 10) + 'Q' + gn(Z + 2) + ' ' + gn(f - 7.6) + ' ' + gn(Z + 4) + ' ' + gn(f + 1);
  for (let y = 122; y <= ys; y += 11) d += 'L' + gn(r(y)) + ' ' + gn(b.Y(y));
  for (let i = 0; i < n; i++) { const x0 = r0 + (l0 - r0) * i / n, x1 = r0 + (l0 - r0) * (i + 1) / n, h = [12, 3, 15, 6, 12, 2, 10, 5][i % 8]; d += 'C' + gn(x0 - 6) + ' ' + gn(Y + h) + ' ' + gn(x1 + 6) + ' ' + gn(Y + h) + ' ' + gn(x1) + ' ' + gn(Y); }
  for (let y = 155; y > 114; y -= 11) d += 'L' + gn(l(y)) + ' ' + gn(b.Y(y));
  return gP(d + 'Z', 'url(#hg-snow)');
}
const hsGie = q => !['walm', 'flach', 'pagode'].includes(q.rf); // hat eine Giebelwand mit rundem Fenster
const hsPfad = a => 'M' + a.map((p, i) => (i && p[0] === a[i - 1][0] ? 'V' + gn(p[1]) : (i ? 'L' : '') + gn(p[0]) + ' ' + gn(p[1]))).join('') + 'Z';
// Eine Wandfläche mit ihrem Muster, P Eckpunkte, sei in der Seitenwand
const hsPutz = q => q.wm === 'putz' || q.wm === 'fachwerk';
const hsMus = (q, P, sei) => (hsPutz(q) ? '' : hsPl(P, 'url(#hg-wm' + (sei ? 'S)' : ')'), sei ? gO(0.9) : '') + (sei ? hsPl(P, '#1a1423', gO(0.14)) : ''));
const hsFlae = (q, P, sei) => hsPl(P, 'url(#hg-wall' + (sei ? 'S)' : 'F)')) + hsMus(q, P, sei);
// Öffnungen der Vorderwand als [links, rechts] mit Läden und Tür, dazwischen die freien Felder
function hsOeff(q) {
  const h = HSW[q.fe], hb = f => (['pano', 'papier'].includes(q.fe) ? 37 : q.ldc && f.ld !== 0 && !(h && !h.h) ? 36.4 : 27) * (f.kx || 1);
  return q.G.vf.filter(f => f.y > 230).map(f => [f.x - hb(f), f.x + hb(f)]).concat([q.G.tb || [373, 447]]).sort((a, b) => a[0] - b[0]);
}
function hsFeld(q) { const b = q.G.b, L = hsOeff(q), F = []; let x = b.x0; L.forEach(([a, z]) => { if (a > x) F.push([x, a]); x = Math.max(x, z); }); if (b.x1 > x) F.push([x, b.x1]); return F; }
// Fachwerk: Balken einer Wand von x0 bis x1 ab Höhe y, gezeichnet um die Öffnungen L herum. Pfosten stehen neben jeder Öffnung, Streben in den freien Feldern
const hsBalF = q => (hsL(q.wall) < 0.42 ? '#d8c39b' : '#5f4029');
function hsBalk(q, x0, x1, y, L) {
  const c = hsBalF(q), k = shade(c, 0.72), b = (x, t, w, h) => gR(x, t, w, h, c) + gR(x, t + h - 0.9, w, 0.9, k, gO(0.7)), st = (x, t, h) => gR(x, t, 5.4, h, c) + gR(x + 4.5, t, 0.9, h, k, gO(0.6)), di = d => (d ? gL(d, c, 4.6, ' style="stroke-linecap:butt"') : '');
  const P = []; let d = '', x = x0, s = ''; const feld = (a, z, i, n) => { // freies Feld mit Pfosten an beiden Seiten
    const w = z - a; if (w < 5) return; if (w < 13) { if (a > x0 && z < x1) P.push((a + z) / 2 - 2.7); return; } if (a > x0) P.push(a + 0.8); if (z < x1) P.push(z - 6.2); const l = a + (a > x0 ? 6 : 5), r = z - (z < x1 ? 6 : 5), n2 = r - l; if (n2 < 13) return;
    const m = Math.max(1, Math.round(n2 / 48)); for (let j = 0; j < m; j++) { const u = l + n2 * j / m, v = l + n2 * (j + 1) / m, auf = m > 1 ? j % 2 === 0 : i < n / 2; if (j) P.push(u - 2.7); d += auf ? 'M' + gn(u + 1) + ' ' + (y + 81) + 'L' + gn(v - 1) + ' ' + (y + 24) : 'M' + gn(v - 1) + ' ' + (y + 81) + 'L' + gn(u + 1) + ' ' + (y + 24); }
  };
  const S = L.filter(o => o[1] > x0 && o[0] < x1), n = S.length + 1; S.forEach((o, i) => { feld(x, o[0], i, n); x = Math.max(x, o[1]); }); feld(x, x1, n - 1, n);
  s = di(d) + st(x0, y, 92) + st(x1 - 5.4, y, 92) + P.map(p => st(p, y + 20, 64)).join('') + b(x0, y + 17, x1 - x0, 5.4) + b(x0, y + 81, x1 - x0, 5.4);
  const m = Math.round((x1 - x0) / 25); for (let i = 1; i < m; i++) s += st(x0 + (x1 - x0) * i / m - 2.7, y + 2, 16); return s + b(x0, y, x1 - x0, 4);
}
// Balken im Giebel der Seitenwand
const hsBalkG = q => { const c = shade(hsBalF(q), 0.86), h = v => gn(-v * q.G.b.h), l = (d, w) => gL(d, c, w || 5.4, ' style="stroke-linecap:butt"'); return l('M22 0V' + h(34) + 'M80 0V' + h(32) + 'M20 ' + h(36) + 'H80M50 ' + h(36) + 'V' + h(52)) + l('M24 ' + h(4) + 'L38 ' + h(32) + 'M78 ' + h(4) + 'L66 ' + h(32), 4); };
// Dasselbe in der Seitenwand, x läuft von 0 bis 100. gie auch der Giebel darüber
function hsBalkS(q, y, gie) {
  const c = shade(hsBalF(q), 0.86), b = q.G.b, l = (d, w) => gL(d, c, w || 5.4, ' style="stroke-linecap:butt"'), F = q.G.sf.map(f => [f.u, 18.5 * (f.kx || 1)]).map(([u, w]) => [(u - w) / b.d * 100, (u + w) / b.d * 100]).sort((a, z) => a[0] - z[0]);
  let p = 'M3 ' + y + 'V' + (y + 92) + 'M97 ' + y + 'V' + (y + 92), d = '', x = 5; F.concat([[95, 95]]).forEach(([a, z], i) => { const w = a - x; if (w > 9 && i < F.length && i) p += 'M' + gn(x + 2.4) + ' ' + (y + 18) + 'V' + (y + 83) + 'M' + gn(a - 2.4) + ' ' + (y + 18) + 'V' + (y + 83); else if (w > 3 && i && i < F.length) p += 'M' + gn((x + a) / 2) + ' ' + (y + 18) + 'V' + (y + 83); if (w > 8 && (!i || i === F.length)) d += i ? 'M' + gn(x + 3) + ' ' + (y + 80) + 'L' + gn(a - 1) + ' ' + (y + 20) : 'M' + gn(a - 3) + ' ' + (y + 80) + 'L' + gn(x + 1) + ' ' + (y + 20); x = z; });
  return (d ? l(d, 4.6) : '') + l(p + 'M0 ' + (y + 19) + 'H100M0 ' + (y + 83) + 'H100M0 ' + (y + 3) + 'H100M50 ' + (y + 3) + 'V' + (y + 18)) + (gie ? hsBalkG(q) : '');
}
// Das Fachwerk aller Stockwerke. q.G.fw nennt sie als [Höhe oben, gestreckt, 1 für das obere], sonst sind es eines, am Flachdach zwei
const hsFachR = q => q.G.fw || [[q.G.b.e, 1]].concat(q.o('roof') && q.rf === 'flach' ? [[q.G.b.e - 78, 1, 1]] : []);
const hsFachV = q => hsFachR(q).map(([y, k, o]) => { const b = q.G.b, t = hsBalk(q, b.x0, b.x1, k === 1 ? y : 0, o ? (q.G.vo || []).map(f => [f.x - 30 * (f.kx || 1), f.x + 30 * (f.kx || 1)]) : hsOeff(q)); return k === 1 ? t : '<g transform="matrix(1 0 0 ' + gn4(k) + ' 0 ' + gn(y) + ')">' + t + '</g>'; }).join('');
const hsFachS = q => hsFachR(q).map(([y, k]) => (k === 1 ? hsBalkS(q, y - q.G.b.e) : '<g transform="matrix(1 0 0 ' + gn4(k) + ' 0 ' + gn(y - q.G.b.e) + ')">' + hsBalkS(q, 0) + '</g>')).join('');
// Zuckerguss und Bonbons auf dem Lebkuchen
const HSBON = ['#e8495c', '#58b368', '#f5c542', '#5aa5e0', '#ef86b6'];
const hsHerz = (x, y, k, f) => hbAn(x, y, gP('M0 14C-22-2-12-16 0-6C12-16 22-2 0 14Z', f, ' stroke="#fff8f0" stroke-width="2.6"') + gC(-6, -4, 1.6, '#ffffff', gO(0.7)), k);
const hsGuss = (x0, x1, y) => { const n = Math.max(2, Math.round((x1 - x0) / 27.47)), w = (x1 - x0) / n / 2; let d = 'M' + gn(x0) + ' ' + gn(y); for (let i = 0; i < n; i++) d += 'v' + [7, 3, 10, 5][i % 4] + 'q' + gn(w / 2) + ' 9 ' + gn(w) + ' 0v-' + [7, 3, 10, 5][i % 4] + 'q' + gn(w / 2) + '-6 ' + gn(w) + ' 0'; return gP(d + 'V' + gn(y - 10) + 'H' + gn(x0) + 'Z', '#fff8f0'); };
const hsBonb = (x, y, i) => gC(x, y, 4, HSBON[i % 5]) + gC(x - 1.2, y - 1.3, 1.2, '#ffffff', gO(0.8));
function hsZucker(q, y0) {
  const b = q.G.b; let s = q.G.guss === 0 ? '' : hsGuss(b.x0, b.x1, y0 + 14), p = b.s([[233, 226], [138, 212], [138, 220]]), dy = y0 - b.e, z = (b.d / 4 / 24); if (q.G.guss !== 0) s += gP('M' + gn(p[0][0]) + ' ' + gn(p[0][1] + dy) + 'L' + gn(p[1][0]) + ' ' + gn(p[1][1] + dy) + 'v8' + [0, 1, 2, 3].map(() => 'q' + gn(12 * z) + ' 10 ' + gn(24 * z) + ' 3.5').join('') + 'Z', '#e6dace');
  for (let i = 0; i < 6; i++) { const y = y0 + 34 + i * 11.4; if (y < 300) s += hsBonb(b.x0 + 5, y, i) + (q.G.xr ? '' : hsBonb(b.x1 - 5, y, i + 2)); }
  hsFeld(q).forEach(([l, e], i) => { const a = l === b.x0 ? l + 9 : l, z = q.G.xr ? Math.min(e, q.G.xr) : e === b.x1 ? e - 9 : e, w = z - a; if (w > 15 && !(q.G.pf || []).some(x => x > a - 4 && x < z + 4)) s += hsHerz((a + z) / 2, 262, w > 30 ? 1 : w > 22 ? 0.8 : 0.6, HSBON[(i * 3) % 5]); });
  const t = q.G.tb || [373, 447], we = (a, z) => { const n = Math.floor((z - a) / 12); return n < 2 ? '' : 'M' + gn(a) + ' 297q6-7 12 0' + 't12 0'.repeat(n - 1); }; return s + gL(we(b.x0 + 13, t[0] - 4) + we(t[1] + 4, b.x1 - 13), '#fff8f0', 2.6);
}
// alles, was auf die nackte Wand kommt: Muster, Eckleisten, Balken
function hsHaut(q) {
  if (q.wm === 'putz') return ''; const b = q.G.b, roof = q.o('roof'), fl = roof && q.rf === 'flach', g = b.s(roof ? HSF[q.rf].g : [[233, 326], [233, 212], [138, 198], [138, 312]]), y0 = fl ? b.e - 78 : b.e, x0 = b.x0, x1 = b.x1;
  if (q.wm === 'fachwerk') return hsSei(b, hsFachS(q) + (roof && !fl && hsGie(q) ? hsBalkG(q) : '')) + (roof && hsGie(q) ? gL(hsPfad(g.slice(1, -1)).replace('Z', ''), shade(hsBalF(q), 0.86), 6) : '') + hsFachV(q);
  let s = hsMus(q, g, true) + gR(x0, y0, b.w, 326 - y0, 'url(#hg-wm)');
  if (q.wm === 'block') s += hsStamm(q, x0, y0, 303, -1) + hsStamm(q, x1 - 2, y0, 303, 1); // die Enden der Stämme stehen an der Ecke über
  if (q.wm === 'lebkuchen') s += hsZucker(q, y0);
  if (hsEckF(q)) s += hsLeist(q, x0, x1, y0, 304) + gP('M' + gn(x0 - b.d) + ' ' + gn(y0 - b.d * HBE) + 'l5.4 .8V' + gn(303.2 - (b.d - 5.4) * HBE) + 'l-5.4-.8Z', shade(hsEckF(q), 0.82));
  return s;
}
function hsStamm(q, x, y0, y1, r) { const b = hsBlock(q), e = mix(b, '#ffe6bd', 0.55), z = shade(b, 0.8); let s = ''; for (let y = y0 + 7, i = 0; y < y1; y += 15, i++) { const X = x + r * (i % 2) * 2.6; s += gE(X, y, 5.6, 7, shade(b, 0.6)) + gE(X, y, 4.6, 6, e) + gE(X, y, 2.4, 3.2, 'none', ' stroke="' + z + '" stroke-width=".8"'); } return s; }
// Farbe der Eckleisten bei Holzwänden, sonst nichts
const hsEckF = q => (q.wm === 'leisten' || q.wm === 'schuppen' ? (hsL(q.wall) > 0.86 ? shade(q.wall, 0.9) : '#fbf8f0') : q.wm === 'holz' ? (hsL(q.wall) > 0.8 ? mix(q.wall, '#8c8272', 0.25) : '#fbf8f0') : '');
const hsLeist = (q, x0, x1, y0, y1) => { const c = hsEckF(q), w = q.wm === 'holz' ? 5 : 6; return gR(x0, y0, w, y1 - y0, c) + gR(x1 - w, y0, w, y1 - y0, c) + gP('M' + gn(x0) + ' ' + gn(y0) + 'l-5.6-.8V' + gn(y1 - 0.8) + 'l5.6 .8Z', shade(c, 0.82)); };
// Wände mit Giebel in der Form des Dachs oder mit zweitem Stockwerk unter dem Flachdach, unten ein Sockel aus Feldsteinen
function hsWalls(q) {
  const b = q.G.b, w = q.wall, roof = q.o('roof'), fl = roof && q.rf === 'flach', B = HSF[q.rf], y0 = fl ? b.e - 78 : b.e, x0 = b.x0, x1 = b.x1;
  let s = hsPl(b.s(roof ? B.g : [[233, 326], [233, 212], [138, 198], [138, 312]]), 'url(#hg-wallS)') + gR(x0, y0, b.w, 326 - y0, 'url(#hg-wallF)') + hsHaut(q);
  s += gP(b.s('M233 304L138 290V312L233 326Z'), '#8e867b') + gR(x0, 304, b.w, 22, '#b9b0a2') + hsFeldst(b.w, 3, x0, 304, '#cbc3b5', '#a69d8f') + hbSeit(b, b.d, hsFeldst(b.d, 5, 0, 304 - b.e, '#a39b8f', '#7f776c'));
  s += gL('M' + gn(x0) + ' 304H' + gn(x1), '#ddd6c9', 1.3) + gL(b.s('M233 304L138 290'), '#a39b8f', 1.1) + gL('M' + gn(x0) + ' ' + gn(y0) + 'V326', shade(w, 1.08), 1.4, gO(0.8)) + gL('M' + gn(x1) + ' ' + gn(y0) + 'V326', shade(w, 0.74), 1, gO(0.6));
  if (roof) s += (fl ? gR(x0, y0 + 3, b.w, 25, 'url(#hg-eave)') : gR(x0, y0, b.w, 32, 'url(#hg-eave)')) + gP(b.s(B.sh || 'M233 212L185.5 119L138 198L138 210L185.5 134L233 226Z'), '#000', gO(0.16));
  if (fl) { const c = mix(w, '#ffffff', 0.45), y = b.e + 4; s += gP(b.s('M231 216L136 202V206L231 220.6Z'), shade(c, 0.76)) + gR(x0 - 2.4, y, b.w + 4.8, 4.6, c, ' rx="1"') + gR(x0, y + 4.6, b.w, 3, '#1a1423', gO(0.16)); }
  return s;
}
// Zwei Reihen Feldsteine in einem Streifen von 22 Höhe
function hsFeldst(w, sd, x0, y, c1, c2) {
  const r = gRnd(sd); let a = '', b = ''; for (let j = 0; j < 2; j++) for (let x = j ? -4 : 0; x < w - 2;) { const z = 13 + r() * 9, u = Math.max(1, x), v = Math.min(w - 1, x + z - 1.6); if (v - u > 3) { const d = 'M' + gn(x0 + u + 1.5) + ' ' + gn(y + 1.4 + j * 10.6) + 'H' + gn(x0 + v - 1.5) + 'q1.5 0 1.5 2v4.6q0 2-1.5 2H' + gn(x0 + u + 1.5) + 'q-1.5 0-1.5-2v-4.6q0-2 1.5-2z'; if (r() < 0.5) a += d; else b += d; } x += z; } return gP(a, c1) + gP(b, c2);
}
// Eine Dachfläche: Grundton, Deckung und was sonst noch darauf liegt
const hsDfl = (a, t, ex) => hsPl(a, 'url(#hg-roof)') + hsPl(a, 'url(#hg-' + t + ')') + (ex || '');
// Dach in allen Formen
function hsDach(q) {
  const c = q.rfc, W = q.win, f = q.rf, reet = q.rt === 'reet', H = HSF[f], b = q.G.b, v = b.v, k = b.k, so = mix(shade(c, 0.42), '#6b5846', 0.55); let s = '';
  if (f === 'treppe') s = hsTreppe(q);
  else if (f === 'sattel') {
    s += gP(k('M171.5 114L117 205L138 200L185.5 121L233 216L223 224Z'), so) + gP(k('M171.5 116L185.5 121L233 216L223 224Z'), '#000', gO(0.18));
    s += gP(k('M171.5 112L117 204V211L171.5 120L219 229V222Z'), '#fbf6ec') + gP(k('M171.5 112L117 204V211L171.5 120Z'), '#cfc6b6') + gP(k('M171.5 120L176.5 118L223 228H219Z'), '#000', gO(0.12));
    s += hsDfl(v([[219, 222], [171.5, 112], [614.5, 112], [662, 222]]), 'tile') + gP(v('M219 222L171.5 112H235L282 222Z'), 'url(#hg-roofS)', gO(0.5));
    s += gL(v('M614.5 112L662 222'), shade(c, 0.62), 2) + gL(v('M171.5 112H614.5'), shade(c, 0.74), 6.4) + gL(v('M172.5 110.4H613.5'), shade(c, 1.16), 1.8, gO(0.75)) + hsRinne(b);
    if (W) s += hsSchnee(b, 171.5, 614.5, y => 219 - (222 - y) * 0.4318, y => 662 - (222 - y) * 0.4318) + hsTraufS(b, 221) + hsEis(b, 226) + gP(k('M171.5 107L117 203Q112 205 114 198L166.5 109Z'), '#fff');
  } else if (f === 'flach') {
    const top = q.rt === 'gras' ? 'url(#hg-tileU)' : mix(c, '#c9c4b8', 0.7), hi = (x, y) => b.s([[x, y]])[0], B0 = hi(129, 111.5), B1 = hi(150, 113.4), B2 = hi(158, 114.4), X = b.X, Y = b.Y;
    s += hsPl([[X(227), Y(126)], [X(651), Y(126)], [X(553), B0[1]], B0], mix(c, '#ffffff', 0.3)) + hsPl([[X(236), Y(123.6)], [X(637), Y(123.6)], [X(551), B1[1]], B1], W ? '#ffffff' : top) + hsPl([[X(236), Y(123.6)], B1, [X(553), B1[1]], [X(557), B2[1]], B2, [X(242), Y(123.6)]], '#000000', gO(0.14));
    const V = v([[227, 126], [651, 126]]), a = V[0][0], w = V[1][0] - a, y = V[0][1]; s += hsPl([B0, V[0], [a, y + 11.4], [B0[0], B0[1] + 11.4]], shade(c, 0.7)) + gR(a, y, w, 11.4, c) + gR(a, y, w, 2.2, mix(c, '#ffffff', 0.35)) + gR(a, y + 9.6, w, 1.8, shade(c, 0.62));
    if (q.rt === 'gras' && !W) s += gP(gLeaves(a + w / 2, y - 1, w / 2 - 4, 2.4, Math.round(w / 4.2), 4, 3.4), q.se === 'autumn' ? '#93a04c' : '#5f9c4a') + gP(gLeaves(a + w / 2, y - 2, w / 2 - 6, 2, Math.round(w / 9.6), 9, 3), '#8cc06a');
    if (b.rohr !== 0) s += gL('M' + gn(b.x1 - 3.4) + ' ' + gn(y + 11) + 'V318', '#c4ccd3', 3.6) + gL('M' + gn(b.x1 - 4.2) + ' ' + gn(y + 12) + 'V318', '#eef1f3', 1);
    if (W) s += gP(gCap(a, a + w, y + 1, 5.4, 19), 'url(#hg-snow)') + hsPl([B0, [a, y + 0.6], [a, y - 5], [B0[0] + 5, B0[1] - 4.4]], '#ffffff') + hsEis(b, 137);
    return s;
  } else {
    const bv = (a, n) => b.raum ? '' : hsPl([...a, ...a.slice().reverse().map(p => [p[0], p[1] + 7.4])], n);
    if (H.s) s += hsPl(k(H.s), so) + hsPl(k(H.s), '#000000', gO(0.14));
    if (f === 'schopf') { const u = v([[189.5, 153.8], [219, 222]]), z = k([[117, 204], [150.5, 147.3]]); s += bv(z, '#cfc6b6') + bv(u, '#fbf6ec') + bv([z[1], u[0]], '#ded5c5'); }
    if (f === 'tonne') { const m = H.ra.length >> 1, up = H.ra.map(p => [p[0], p[1] - 0.6]); s += bv(k(up.slice(m)).reverse(), '#cfc6b6') + bv(v(up.slice(0, m + 1)), '#fbf6ec'); }
    if (f === 'mansard') s += bv(k([[117, 204], [133, 149], [171.5, 112]]), '#cfc6b6') + bv(v([[171.5, 112], [204.7, 158], [219, 222]]), '#fbf6ec');
    if (H.l) { const l = f === 'schopf' ? [...v([H.l[0]]), ...k([H.l[1]]), ...v([H.l[2]])] : k(H.l); s += hsPl(l, shade(c, 0.72)) + hsPl(l, 'url(#hg-tileL)') + hsPl(l, '#1a1020', gO(0.26)); }
    s += H.u ? hsDfl(v(H.f), 'tileB') + hsDfl(v(H.u), 'tileU', hsPl(v(H.u), '#ffffff', gO(0.08))) + (f === 'tonne' ? hsPl(v(H.f), '#1a1020', gO(0.1)) : hsPl(v([[204.7, 158], [647.7, 158], [649, 163], [206, 163]]), '#1a1020', gO(0.2)) + gL(v('M204.7 158H647.7'), shade(c, 0.7), 3) + gL(v('M206 156.8H646'), mix(c, '#ffffff', 0.4), 1, gO(0.7))) : hsDfl(v(H.f), 'tile');
    s += f === 'tonne' ? hsPl(v([...H.ra.slice(0, (H.ra.length >> 1) + 1), [232, 112], [270, 130], [282, 222]]), 'url(#hg-roofS)', gO(0.45)) : f === 'pagode' ? hsPl(v([...H.L, [290, 112], [322, 224], [270, 224], [220, 219]]), 'url(#hg-roofS)', gO(0.4)) : H.u ? hsPl(v([[219, 222], [204.7, 158], [171.5, 112], [235, 112], [262, 158], [282, 222]]), 'url(#hg-roofS)', gO(0.45)) : hsPl(v([H.f[0], H.f[1], ...(f === 'schopf' ? [H.f[2]] : []), [290, 112], [330, 222]]), 'url(#hg-roofS)', gO(0.4));
    const [a, z] = H.ri, zug = l => 'M' + l.map(p => gn(p[0]) + ' ' + gn(p[1])).join('L'), gr = f === 'pagode' ? zug(v(H.L)) : f === 'walm' ? v('M219 222L221 112') : f === 'schopf' ? v('M189.5 153.8L221 112') : '';
    if (gr) s += gL(gr, shade(c, 0.78), 4.6) + gL(gr, shade(c, 1.14), 1.4, gO(0.7)) + gL(f === 'pagode' ? zug(v(H.R)) : f === 'walm' ? v('M564.5 112L662 222') : v('M564.5 112L632.5 153.8L662 222'), shade(c, 0.62), 2.4);
    else s += gL(f === 'tonne' ? zug(v(H.ra.slice(0, (H.ra.length >> 1) + 1).map(p => [p[0] + 443, p[1]]))) : v('M614.5 112L647.7 158L662 222'), shade(c, 0.62), 2);
    s += gL(v('M' + a + ' 112H' + z), shade(c, 0.74), 6.4) + gL(v('M' + (a + 1) + ' 110.4H' + (z - 1)), shade(c, 1.16), 1.8, gO(0.75));
    if (f === 'walm') s += gL(k('M117 206.6L219 223.6'), '#aeb8c1', 5.6) + gL(k('M117 205.4L219 222.4'), '#e3e8ec', 3.4);
    if (f === 'pagode') { // aufgebogene Traufe mit Goldkante und Glöckchen
      const u = v([[206, 213], [220, 219], [238, 222.5], [270, 224], [612, 224], [644, 222.5], [664, 218], [676, 212]]), i = k([[103, 195], [112, 200], [126, 205], [160, 211.5], [186, 215.5], [200, 216], [206, 213]]), hoch = (l, d) => l.map(p => [p[0], p[1] - d]);
      s += gL(zug(i), shade(c, 0.5), 6) + gL(zug(u), shade(c, 0.62), 7) + gL(zug(hoch(u, 1.6)), '#d9a441', 1.8) + gL(zug(hoch(i, 1.4)), '#a97c33', 1.6) + [u[0], u[u.length - 1], i[0]].map(p => gL('M' + gn(p[0]) + ' ' + gn(p[1] + 1) + 'v5', '#6b5a34', 0.9) + gP('M' + gn(p[0] - 2.8) + ' ' + gn(p[1] + 11.5) + 'q.4-5.5 2.8-5.5t2.8 5.5z', '#e0b04a') + gC(p[0], p[1] + 12.4, 0.9, '#8a6a2a')).join('');
      s += [[b.X(a), -1], [b.X(z), 1]].map(([x, m]) => hsGold(x, b.f, m)).join('');
    } else s += hsRinne(b);
    if (W) {
      const an = (l, d) => y => { for (let i = 1; i < l.length; i++) if (y >= l[i][1]) return l[i][0] + (l[i - 1][0] - l[i][0]) * (y - l[i][1]) / ((l[i - 1][1] - l[i][1]) || 1) + (d || 0); return l[l.length - 1][0] + (d || 0); }, ra = H.ra && H.ra.slice(0, (H.ra.length >> 1) + 1), L = H.L ? an(H.L) : ra ? an(ra) : y => (f === 'mansard' ? (y < 158 ? 171.5 + (y - 112) * 0.7217 : 204.7 + (y - 158) * 0.2234) : f === 'walm' ? 221 - (y - 112) * 0.018 : y < 153.8 ? 221 - (y - 112) * 0.7536 : 189.5 + (y - 153.8) * 0.4326), R = H.R ? an(H.R) : ra ? an(ra, 443) : y => (f === 'mansard' ? (y < 158 ? 614.5 + (y - 112) * 0.7217 : 647.7 + (y - 158) * 0.2234) : f === 'walm' ? 564.5 + (y - 112) * 0.8864 : y < 153.8 ? 564.5 + (y - 112) * 1.627 : 632.5 + (y - 153.8) * 0.4326);
      s += hsSchnee(b, a, z, L, R) + (f === 'pagode' ? gP(gCap(b.X(238), b.X(644), b.Y(223), 5, 19), '#fff') : hsTraufS(b, 221));
      if (H.l) s += hsPl(k(f === 'pagode' ? [[221, 108], [178, 147], [150, 168], [172, 172], [190, 167], [205, 176], [218, 172]] : f === 'walm' ? [[221, 107], [147, 172], [168, 176], [186, 171], [203, 181], [220, 178]] : [[221, 107], [150, 146], [189.5, 153]]), '#ffffff', gO(0.92));
      if (f === 'mansard') s += gP(k('M171.5 107L132 146L117 203Q112 205 114 198L128 145L166 109Z'), '#fff');
      if (f === 'tonne') s += gL(zug(k(H.ra.slice((H.ra.length >> 1) - 5).map(p => [p[0], p[1] - 2]))), '#ffffff', 6);
      s += hsEis(b, 226);
    }
  }
  // Reet hat eine dicke, runde Kante und keine Rinne
  if (reet && f !== 'pagode') { const x = b.X(215), w = b.X(665) - x, y = b.e; s = s.replace(hsRohr(b, y + 14), '') + gR(x, y + 4.6, w, 9.6, shade(c, 0.86), ' rx="4.6"') + gL('M' + gn(x + 5) + ' ' + gn(y + 6.4) + 'h' + gn(w - 10), mix(c, '#ffffff', 0.35), 1.4, gO(0.7)) + gL([...Array(Math.floor((w - 14) / 8))].map((_, i) => 'M' + gn(x + 7 + i * 8) + ' ' + gn(y + 8.4) + 'v4.6').join(''), shade(c, 0.66), 0.8, gO(0.7)) + (f === 'walm' ? gL(k('M119 205.4L218 221.6'), shade(c, 0.66), 8.6) : '') + (W ? gP(gCap(x + 3, x + w - 3, y + 6.4, 4.4, 19), '#fff') : ''); }
  return s;
}
// Goldene Spitze am Ende vom First, m Richtung
const hsGold = (x, y, m, k) => hbAn(x, y, gP('M' + -m * 8 + ' 1V-4.5Q0-5 ' + m * 6 + '-14Q' + m * 7 + '-6 ' + m * 3 + ' 1Z', '#d9a441', ' stroke="#9a7430" stroke-width=".8"'), k);
// Treppengiebel: Dach ohne Überstand, davor die Giebelwand mit Stufen und Abdeckplatten. d Dicke der Mauer
function hsStufen() { const p = (u, h) => [233 - 95 * u, 212 - 14 * u - h], o = [p(0, 0)]; [[0, 21], [0.1, 39], [0.2, 57], [0.3, 75], [0.4, 95]].forEach(([u, h]) => { o.push(p(u, h)); o.push(p(u + 0.1 + (u === 0.4 ? 0.1 : 0), h)); }); [75, 57, 39, 21].forEach((h, i) => { const u = 0.6 + i * 0.1; o.push(p(u, h)); o.push(p(u + 0.1, h)); }); o.push(p(1, 0)); return o; }
function hsTreppe(q) {
  const b = q.G.b, v = b.v, c = q.rfc, W = q.win, F = v(HSF.treppe.f), d = 9, st = b.s(hsStufen()), hl = mix(q.wall, '#ffffff', 0.5), wm = !hsPutz(q);
  let s = hsDfl(F, 'tile') + hsPl(v([[230, 222], [184, 112], [236, 112], [284, 222]]), 'url(#hg-roofS)', gO(0.55)) + gL(v('M614.5 112L662 222'), shade(c, 0.62), 2) + gL(v('M186 112H614.5'), shade(c, 0.74), 6.4) + gL(v('M187 110.4H613.5'), shade(c, 1.16), 1.8, gO(0.75)) + hsRinne(b);
  if (W) s += hsSchnee(b, 188, 614.5, y => 230 - (222 - y) * 0.4182, y => 662 - (222 - y) * 0.4318) + hsTraufS(b, 221) + hsEis(b, 226);
  if (b.raum) return s; // Das Haus am Anfang baut den Giebel im Raum
  // Abdeckplatten und Stirnseiten der Stufen, von hinten nach vorn
  for (let i = st.length - 2; i > 0; i--) { const a = st[i], z = st[i - 1]; if (Math.abs(a[0] - z[0]) < 0.1) s += a[1] < z[1] ? gP('M' + gn(z[0]) + ' ' + gn(z[1] + (i === 1 ? 8 : 0)) + 'V' + gn(a[1]) + 'h' + d + 'V' + gn(z[1] + (i === 1 ? 8 : 0)) + 'Z', q.wall) + (wm ? gR(z[0], a[1], d, z[1] - a[1], 'url(#hg-wm)') : '') : ''; }
  s += hsFlae(q, st, true);
  for (let i = st.length - 2; i > 0; i--) { const a = st[i], z = st[i - 1]; if (Math.abs(a[0] - z[0]) > 0.1) s += hsPl([[z[0] + 1.4, z[1]], [a[0] - 1.4, a[1]], [a[0] - 1.4 + d, a[1] - 0.6], [z[0] + 1.4 + d, z[1] - 0.6]], W ? '#ffffff' : hl) + hsPl([[z[0] + 1.4, z[1]], [a[0] - 1.4, a[1]], [a[0] - 1.4, a[1] + 3], [z[0] + 1.4, z[1] + 3]], W ? '#eef4fa' : shade(hl, 0.8)) + gR(z[0] + 1.4, z[1] - 0.6, d, 3, W ? '#ffffff' : hl); }
  return s;
}
const hsRund = q => rGieb(q, rundF('url(#hg-glassS)', '#f7f3ea', '#b5ac9c') + (q.win ? gP('M-8.6-7.4C-7.6-12-3.4-13.2 0-13.2S7.8-11.8 8.6-7.4Q5-9.6 0-9.8T-8.6-7.4Z', '#fff') : ''));
const hsRundL = q => { const n = q.k === 'night', [x, y] = q.G.gf; return gC(x, y, 25, 'url(#hg-glow)', gO(n ? 0.5 : 0.28)) + rGieb(q, rundF(n ? '#ffd877' : '#ffe6a6', 0, 0, n ? '#8d7a5a' : '#a89a8a')); };
