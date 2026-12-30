// --- Haus gestalten (v42): Wände, Dachform, Dachdeckung, Fenster und Haustür zur Auswahl, wie im Baumodus eines Spiels.
// Gewählt ist, was in S.plot.st steht (nur Abweichungen vom Anfang), gekauft ist es in S.plot.own, zum Beispiel wm-holz.
// Wand- und Dachfarbe stehen weiter in S.plot.wall und S.plot.roof. Beides bleibt auf dem Gerät, nur die Farben stehen im Code für Nachbarn.
const HST = {
  wm: {n: 'Wand', need: 'walls', l: [['putz', 'Putz', 0], ['holz', 'Holzlatten', 30], ['klinker', 'Klinker', 40], ['fachwerk', 'Fachwerk', 50], ['stein', 'Naturstein', 50], ['platte', 'Betonplatten', 50]]},
  rf: {n: 'Dachform', need: 'roof', l: [['sattel', 'Satteldach', 0], ['schopf', 'Schopfwalmdach', 60], ['walm', 'Walmdach', 60], ['mansard', 'Mansarddach', 80], ['flach', 'Flachdach', 120]]},
  rt: {n: 'Dachdeckung', need: 'roof', l: [['biber', 'Biberschwanz', 0], ['pfanne', 'Dachpfannen', 30], ['schiefer', 'Schiefer', 40], ['schindel', 'Holzschindeln', 40], ['blech', 'Metalldach', 40], ['reet', 'Reetdach', 60], ['gras', 'Gründach', 60]]},
  fe: {n: 'Fenster', need: 'win', l: [['sprosse', 'Sprossenfenster', 0], ['bogen', 'Rundbogen', 40], ['raute', 'Rautenfenster', 40], ['rund', 'Runde Fenster', 40], ['franz', 'Bodentief', 50], ['pano', 'Panorama', 60]]},
  ds: {n: 'Haustür', need: 'door', l: [['bogen', 'Rundbogentür', 0], ['land', 'Landhaustür', 30], ['doppel', 'Doppeltür', 40], ['modern', 'Moderne Tür', 40]]},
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
  ['modern', 'Architektenhaus', {wm: 'platte', wall: 'weiss', rf: 'flach', rt: 'gras', roof: 'schwarz', fe: 'pano', ld: 'ohne', ds: 'modern', dc: 'schwarz'}]
];
const HSK = ['wm', 'rf', 'rt', 'fe', 'ds', 'ld', 'dc'], hsOpt = (p, k) => (HST[p] ? HST[p].l.find(o => o[0] === k) : null), hsRe = /^(wm|rf|rt|fe|ds|ld|dc|wall|roof)-([a-z]+)$/;
const hsKey = k => { const m = hsRe.exec(k); return m ? hsOpt(m[1], m[2]) : null; }, hsPreis = k => { const o = hsKey(k); return o ? o[2] : /^(wall|roof)-/.test(k) ? PAINTP : 0; };
const hsOf = P => { const s = (P && P.st) || {}, o = {}; HSK.forEach(p => { o[p] = hsOpt(p, s[p]) ? s[p] : HST[p].l[0][0]; }); return o; };
const hsCur = p => (p === 'wall' || p === 'roof' ? S.plot[p] : hsOf(S.plot)[p]);
const hsHat = (p, k) => { const o = hsOpt(p, k); return !!o && (!o[2] || owns(p + '-' + k)); };
function hsNorm(P) { if (!P.st || typeof P.st !== 'object' || Array.isArray(P.st)) { delete P.st; return; } Object.keys(P.st).forEach(p => { if (!HSK.includes(p) || !hsOpt(p, P.st[p]) || P.st[p] === HST[p].l[0][0]) delete P.st[p]; }); if (!Object.keys(P.st).length) delete P.st; }
// Teil p in ein Grundstück eintragen, ohne das alte Objekt zu ändern
function hsMit(P, p, k) { if (p === 'wall' || p === 'roof') { P[p] = k; return P; } P.st = Object.assign({}, P.st, {[p]: k}); hsNorm(P); return P; }
// Farben und Merkmale für eine Zeichnung
function hsCtx(q, P) {
  const o = hsOf(P); Object.assign(q, o); q.hs = ['wm', 'rf', 'rt', 'fe'].some(p => o[p] !== HST[p].l[0][0]);
  q.ldc = o.ld === 'ohne' ? '' : o.ld === 'gruen' ? mix(GDOOR, '#6fa583', 0.25) : hsOpt('ld', o.ld)[3]; q.dcc = o.dc === 'gruen' ? GDOOR : hsOpt('dc', o.dc)[3];
  q.rfc = o.rt === 'reet' ? mix('#b99f68', q.roof, 0.16) : q.roof;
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
  if (q.wm === 'platte') return hsPat(id, 59, 46, tr, gR(0, 0, 59, 46, '#8d949c', gO(0.2)) + gL('M0 .5H59M.5 0V46', shade(mix(w, '#8d949c', 0.3), dk ? 0.62 : 0.72), 1.2) + gL('M1.6 1.7H58.4M1.6 1.7V45', '#ffffff', 0.7, gO(0.4)) + [[7, 8], [53, 8], [7, 39], [53, 39]].map(p => gC(p[0], p[1], 1.2, shade(mix(w, '#8d949c', 0.3), 0.7))).join(''));
  return '';
}
// Muster der Dachdeckung, y läuft die Schräge hinunter
function hsDeck(q, id, tr) {
  const r = q.rfc, d = shade(r, 0.66), l = mix(r, '#ffffff', 0.4), W = q.win;
  if (q.rt === 'pfanne') return hsPat(id, 12, 13, tr, gR(8.6, 0, 3.4, 13, d, gO(0.4)) + gR(2, 0, 3.6, 13, l, gO(0.34)) + gL('M0 11.4q3 3 6 0t6 0', shade(r, 0.56), 1.3) + gL('M0 0V13', d, 0.8, gO(0.7)));
  if (q.rt === 'schiefer') return hsPat(id, 18, 14, tr, gR(0, 0, 9, 7, '#ffffff', gO(0.1)) + gR(4.5, 7, 9, 7, '#000000', gO(0.09)) + gL('M0 7H18M0 14H18M0 0V7M9 0V7M4.5 7V14M13.5 7V14', shade(r, 0.62), 1, gO(0.85)) + gL('M.8 .9H8.2M9.8 .9H17.2M5.3 7.900H12.700', l, 0.6, gO(0.5)));
  if (q.rt === 'schindel') return hsPat(id, 27, 20, tr, gR(0, 0, 6, 10, '#ffffff', gO(0.14)) + gR(14, 0, 5, 10, '#000000', gO(0.12)) + gR(3, 10, 7, 10, '#000000', gO(0.1)) + gR(17, 10, 6, 10, '#ffffff', gO(0.13)) + gL('M0 9.4H14L14 10.4H27M0 19.6H10L10 18.8H27', shade(r, 0.55), 1.4) + gL('M6 0v9M14 0v9M19 0v9M3 10v9M10 10v9M17 10v9M23 10v9', shade(r, 0.62), 0.9));
  if (q.rt === 'blech') return hsPat(id, 19, 40, tr, gR(5, 0, 7, 40, '#ffffff', gO(0.1)) + gL('M1 0V40', shade(r, 0.62), 2) + gL('M2.7 0V40', mix(r, '#ffffff', 0.5), 1));
  if (q.rt === 'reet') { const g = gRnd(5); let a = '', b = '', c = ''; for (let i = 0; i < 46; i++) { const x = g() * 40, y = g() * 27, t = 'M' + gn(x) + ' ' + gn(y) + 'v' + gn(5 + g() * 9); i % 3 === 0 ? (a += t) : i % 3 === 1 ? (b += t) : (c += t); } return hsPat(id, 40, 36, tr, gR(0, 0, 40, 36, r) + gL(a, shade(r, 0.74), 0.9, gO(0.8)) + gL(b, mix(r, '#ffffff', 0.35), 0.8, gO(0.75)) + gL(c, shade(r, 0.86), 0.9) + gP('M0 33q5-3 10 0t10 0t10 0t10 0V36H0Z', shade(r, 0.7), gO(0.45))); }
  if (q.rt === 'gras') { const c = W ? ['#8c9a7a', '#a5b092', '#76856a'] : q.se === 'autumn' ? ['#93a04c', '#b7b05a', '#7c8a3e'] : ['#6ea653', '#8cc06a', '#548c43'], g = gRnd(9); let a = '', b = '', f = ''; for (let i = 0; i < 26; i++) { const x = gn(3 + g() * 40), y = gn(5 + g() * 31); a += 'M' + x + ' ' + y + 'q-1.6-3-2.6-4.4M' + x + ' ' + y + 'q.2-3 .4-5.4M' + x + ' ' + y + 'q1.6-2.600 2.800-3.900'; if (i % 2) b += gBlob(+x, +y - 1, 3.4, 2, 5, i); if (i % 6 === 0 && !W) f += gC(+x, +y - 5, 1.3, ['#ffffff', '#f6c94a', '#e98bb0'][i % 3]); } return hsPat(id, 46, 38, tr, gR(0, 0, 46, 38, c[0]) + gP(b, c[1], gO(0.75)) + gL(a, c[2], 1) + f); }
  return hsPat(id, 14, 22, tr, '<path d="M0 0v5a7 5.4 0 0 0 14 0v-5M-7 11v5a7 5.4 0 0 0 14 0v-5M7 11v5a7 5.4 0 0 0 14 0v-5" fill="none" stroke="' + shade(r, 0.7) + '" stroke-width="1.1" opacity=".62"/><path d="M1.6 5a5.6 4 0 0 0 10.8 0M8.6 16a5.6 4 0 0 0 10.8 0M-5.4 16a5.6 4 0 0 0 10.8 0" fill="none" stroke="' + mix(r, '#ffffff', 0.4) + '" stroke-width=".7" opacity=".4"/>');
}
const HSSEI = 'matrix(-.95 -.14 0 1 233 212)'; // Seitenwand: x von der Hausecke nach hinten, 0 bis 100, y ab Traufe nach unten
const hsDefs = q => (q.hs ? hsWand(q, 'hg-wm', 'translate(233 212)') + hsWand(q, 'hg-wmS', 'matrix(-.75 -.1105 0 1 233 212)') + (q.rf === 'sattel' && q.rt === 'biber' ? '' : hsDeck(q, 'hg-tileB', 'matrix(1 0 .224 1 204.7 158)') + hsDeck(q, 'hg-tileU', 'matrix(1 0 .433 .6 171.5 112)') + hsDeck(q, 'hg-tileL', 'matrix(-.95 -.1574 0 1 219 222)')) : '');
// Eckpunkte der Dachformen im Bild von vorn. f Vorderseite, l linke Walmfläche, g Giebelwand, s Untersicht, ri First
const HSF = {
  sattel: {g: [[233, 326], [233, 212], [185.5, 119], [138, 198], [138, 312]], sh: 'M233 212L185.5 119L138 198L138 210L185.5 134L233 226Z', ri: [171.5, 614.5]},
  schopf: {g: [[233, 326], [233, 212], [207, 161], [164, 154.5], [138, 198], [138, 312]], sh: 'M233 212L207 161L164 154.5L138 198L138 210L164 168L207 175L233 226Z', f: [[219, 222], [189.5, 153.8], [221, 112], [564.5, 112], [632.5, 153.8], [662, 222]], l: [[189.5, 153.8], [150.5, 147.3], [221, 112]], s: [[150.5, 147.3], [117, 205], [138, 200], [164, 156.5], [207, 163], [233, 216], [223, 224], [189.5, 155]], ri: [221, 564.5]},
  walm: {g: [[233, 326], [233, 212], [138, 198], [138, 312]], sh: 'M233 222L138 208V220L233 236Z', f: [[219, 222], [221, 112], [564.5, 112], [662, 222]], l: [[219, 222], [117, 205], [221, 112]], ri: [221, 564.5]},
  mansard: {g: [[233, 326], [233, 212], [219, 160], [185.5, 119], [152, 150], [138, 198], [138, 312]], sh: 'M233 212L219 160L185.5 119L152 150L138 198L138 212L153 162L185.5 134L217 172L233 226Z', f: [[219, 222], [204.7, 158], [647.7, 158], [662, 222]], u: [[204.7, 158], [171.5, 112], [614.5, 112], [647.7, 158]], s: [[171.5, 114], [133, 149], [117, 205], [138, 200], [152, 152], [185.5, 121], [219, 162], [233, 216], [223, 224], [204.7, 158]], ri: [171.5, 614.5]},
  flach: {g: [[233, 326], [233, 134], [138, 120], [138, 312]], sh: 'M233 137L138 123V134L233 150Z', ri: [180, 600]}
};
// Der Schnee auf der Vorderseite hängt in Zapfen zwischen linker und rechter Dachkante L und R, darunter der an der Traufe
const hsRinne = () => gR(216.6, 220, 448, 6.6, '#e9edf0', ' rx="3"') + gR(216.6, 224, 448, 2.8, '#aeb8c1', ' rx="1.4"') + hsRohr(226);
const hsRohr = y => gL('M649 ' + y + 'C649 ' + (y + 8) + ' 641.6 ' + (y + 6) + ' 641.6 ' + (y + 14) + 'V318', '#c4ccd3', 3.6) + gL('M640.8 ' + (y + 16) + 'V318', '#eef1f3', 1);
const hsTraufS = y => gP('M240 222C242 214 258 215 266 217S288 211 298 222ZM470 222C476 213 492 217 500 215S520 214 524 222ZM584 222C590 214 606 216 616 215S632 214 638 222Z', '#fff') + gP(gCap(218, 662, y, 4.4, 19), '#fff');
function hsSchnee(a, b, L, R) {
  const ys = 166, l0 = L(ys), r0 = R(ys), n = 13; let d = 'M' + gn(a - 3) + ' 113Q' + gn(a + 2) + ' 104.6 ' + gn(a + 12) + ' 105H' + gn(b - 10) + 'Q' + gn(b + 2) + ' 104.4 ' + gn(b + 4) + ' 113';
  for (let y = 122; y <= ys; y += 11) d += 'L' + gn(R(y)) + ' ' + y;
  for (let i = 0; i < n; i++) { const x0 = r0 + (l0 - r0) * i / n, x1 = r0 + (l0 - r0) * (i + 1) / n, h = [12, 3, 15, 6, 12, 2, 10, 5][i % 8]; d += 'C' + gn(x0 - 6) + ' ' + (ys + h) + ' ' + gn(x1 + 6) + ' ' + (ys + h) + ' ' + gn(x1) + ' ' + ys; }
  for (let y = 155; y > 114; y -= 11) d += 'L' + gn(L(y)) + ' ' + y;
  return gP(d + 'Z', 'url(#hg-snow)');
}
const hsGie = q => !['walm', 'flach'].includes(q.rf); // hat eine Giebelwand mit rundem Fenster
const hsPfad = a => 'M' + a.map((p, i) => (i && p[0] === a[i - 1][0] ? 'V' + p[1] : (i ? 'L' : '') + p[0] + ' ' + p[1])).join('') + 'Z';
// Fachwerk: Balken der Vorderwand ab Höhe y und der Seite, flach gezeichnet
function hsBalk(q, y) {
  const c = hsL(q.wall) < 0.42 ? '#d8c39b' : '#5f4029', k = shade(c, 0.72), b = (x, t, w, h) => gR(x, t, w, h, c) + gR(x, t + h - 0.9, w, 0.9, k, gO(0.7)), st = (x, t, h) => gR(x, t, 5.4, h, c) + gR(x + 4.5, t, 0.9, h, k, gO(0.6)), di = d => gL(d, c, 4.6, ' style="stroke-linecap:butt"');
  return di('M320 ' + (y + 81) + 'L366 ' + (y + 24) + 'M454 ' + (y + 81) + 'L486 ' + (y + 24) + 'M577 ' + (y + 81) + 'L602 ' + (y + 24) + 'M637 ' + (y + 81) + 'L612 ' + (y + 24)) + st(233, y, 92) + st(639.6, y, 92) + [313, 366, 447, 487.6, 567.4, 604.6].map(x => st(x, y + 20, 64)).join('') + b(233, y + 17, 412, 5.4) + b(233, y + 81, 412, 5.4) + [258, 276, 294, 340, 392, 410, 428, 470, 512, 530, 548, 588, 624].map(x => st(x - 2.700, y + 2, 16)).join('') + b(233, y, 412, 4);
}
function hsBalkS(q, y, gie) {
  const c = shade(hsL(q.wall) < 0.42 ? '#d8c39b' : '#5f4029', 0.86), l = (d, w) => gL(d, c, w || 5.4, ' style="stroke-linecap:butt"');
  return l('M9 ' + (y + 80) + 'L18 ' + (y + 20) + 'M91 ' + (y + 80) + 'L87 ' + (y + 20), 4.6) + l('M3 ' + y + 'V' + (y + 92) + 'M97 ' + y + 'V' + (y + 92) + 'M19 ' + (y + 18) + 'V' + (y + 83) + 'M85 ' + (y + 18) + 'V' + (y + 83) + 'M0 ' + (y + 19) + 'H100M0 ' + (y + 83) + 'H100M0 ' + (y + 3) + 'H100M50 ' + (y + 3) + 'V' + (y + 18)) + (gie ? l('M22 0V-34M80 0V-32M20 -36H80M50 -36V-52') + l('M24 -4L38 -32M78 -4L66 -32', 4) : '');
}
// alles, was auf die nackte Wand kommt: Muster, Eckleisten, Balken
function hsHaut(q) {
  if (q.wm === 'putz') return ''; const roof = q.o('roof'), fl = roof && q.rf === 'flach', g = roof ? HSF[q.rf].g : [[233, 326], [233, 212], [138, 198], [138, 312]], y0 = fl ? 134 : 212;
  if (q.wm === 'fachwerk') return '<g transform="' + HSSEI + '">' + hsBalkS(q, 0, roof && !fl && q.rf !== 'walm') + (fl ? hsBalkS(q, -78) : '') + '</g>' + (roof && hsGie(q) ? gL(hsPfad(g.slice(1, -1)).replace('Z', ''), shade(hsL(q.wall) < 0.42 ? '#d8c39b' : '#5f4029', 0.86), 6) : '') + hsBalk(q, 212) + (fl ? hsBalk(q, 134) : '');
  let s = gP(hsPfad(g), 'url(#hg-wmS)', gO(0.9)) + gP(hsPfad(g), '#1a1423', gO(0.14)) + gR(233, y0, 412, 326 - y0, 'url(#hg-wm)');
  if (q.wm === 'holz') { const c = hsL(q.wall) > 0.8 ? mix(q.wall, '#8c8272', 0.25) : '#fbf8f0'; s += gR(233, y0, 5, 304 - y0, c) + gR(640, y0, 5, 304 - y0, c) + gP('M233 ' + y0 + 'L227.6 ' + (y0 - 0.8) + 'V303.2L233 304Z', shade(c, 0.82)) + gP('M138 ' + (fl ? 120 : 198) + 'L143.4 ' + (fl ? 120.8 : 198.8) + 'V290.8L138 290Z', shade(c, 0.82)); }
  return s;
}
// Wände mit Giebel in der Form des Dachs oder mit zweitem Stockwerk unter dem Flachdach
function hsWalls(q, alt) {
  let s = alt(q); const roof = q.o('roof'), fl = roof && q.rf === 'flach', A = HSF.sattel, B = HSF[q.rf], fr = 'M233 212H645V326H233Z', t = (a, b) => { s = s.split(a).join(b); };
  if (roof && q.rf !== 'sattel') { t('M233 326V212L185.5 119L138 198V312Z', hsPfad(B.g)); t(A.sh, B.sh); }
  if (fl) { t(fr, 'M233 134H645V326H233Z'); t('M233 212H645V244H233Z', 'M233 137H645V162H233Z'); t('M233 212V326', 'M233 134V326'); t('M645 212V326', 'M645 134V326'); }
  const m = '" fill="url(#hg-wallF)"/>', i = s.indexOf(m) + m.length; s = s.slice(0, i) + hsHaut(q) + s.slice(i);
  if (fl) { const c = mix(q.wall, '#ffffff', 0.45); s += gP('M231 216L136 202V206L231 220.600Z', shade(c, 0.76)) + gR(230.6, 216, 416.8, 4.6, c, ' rx="1"') + gR(233, 220.6, 412, 3, '#1a1423', gO(0.16)); }
  return s;
}
// Dach in allen Formen außer der ersten
function hsDach(q, alt) {
  const c = q.rfc, W = q.win, f = q.rf, reet = q.rt === 'reet', H = HSF[f];
  let s = '';
  if (f === 'sattel') s = alt(Object.assign({}, q, {roof: c}));
  else if (f === 'flach') {
    const top = q.rt === 'gras' ? 'url(#hg-tileU)' : mix(c, '#c9c4b8', 0.7);
    s += hsPl([[227, 126], [651, 126], [553, 111.5], [129, 111.5]], mix(c, '#ffffff', 0.3)) + hsPl([[236, 123.6], [637, 123.6], [551, 113.4], [150, 113.4]], W ? '#ffffff' : top) + hsPl([[236, 123.6], [150, 113.4], [553, 113.4], [557, 114.4], [158, 114.4], [242, 123.6]], '#000000', gO(0.14));
    s += hsPl([[129, 111.5], [227, 126], [227, 137.4], [129, 122.900]], shade(c, 0.7)) + gR(227, 126, 424, 11.4, c) + gR(227, 126, 424, 2.2, mix(c, '#ffffff', 0.35)) + gR(227, 135.6, 424, 1.8, shade(c, 0.62));
    if (q.rt === 'gras' && !W) s += gP(gLeaves(439, 125, 208, 2.4, 102, 4, 3.4), q.se === 'autumn' ? '#93a04c' : '#5f9c4a') + gP(gLeaves(439, 124, 206, 2, 44, 9, 3), '#8cc06a');
    s += gL('M641.6 137V318', '#c4ccd3', 3.6) + gL('M640.8 138V318', '#eef1f3', 1);
    if (W) s += gP(gCap(227, 651, 127, 5.4, 19), 'url(#hg-snow)') + gP('M129 112L227 126.6V121L134 107.600Z', '#ffffff') + gP(GEIS.map((x, k) => 'M' + x + ' 137h3.4l-1.700 ' + (7 + (k * 5) % 9) + 'z').join(''), '#dcecf8');
    return s;
  } else {
    const so = mix(shade(c, 0.42), '#6b5846', 0.55), bv = (a, n) => hsPl([...a, ...a.slice().reverse().map(p => [p[0], p[1] + 7.4])], n);
    if (H.s) s += hsPl(H.s, so) + hsPl(H.s, '#000000', gO(0.14));
    if (f === 'schopf') s += bv([[117, 204], [150.5, 147.3]], '#cfc6b6') + bv([[189.5, 153.8], [219, 222]], '#fbf6ec') + bv([[150.5, 147.3], [189.5, 153.8]], '#ded5c5');
    if (f === 'mansard') s += bv([[117, 204], [133, 149], [171.5, 112]], '#cfc6b6') + bv([[171.5, 112], [204.7, 158], [219, 222]], '#fbf6ec');
    const face = (a, t, ex) => hsPl(a, 'url(#hg-roof)') + hsPl(a, 'url(#hg-' + t + ')') + (ex || '');
    if (H.l) s += hsPl(H.l, shade(c, 0.72)) + hsPl(H.l, 'url(#hg-tileL)') + hsPl(H.l, '#1a1020', gO(0.26));
    s += H.u ? face(H.f, 'tileB') + face(H.u, 'tileU', hsPl(H.u, '#ffffff', gO(0.08))) + hsPl([[204.7, 158], [647.7, 158], [649, 163], [206, 163]], '#1a1020', gO(0.2)) + gL('M204.7 158H647.7', shade(c, 0.7), 3) + gL('M206 156.800H646', mix(c, '#ffffff', 0.4), 1, gO(0.7)) : face(H.f, 'tile');
    s += H.u ? hsPl([[219, 222], [204.7, 158], [171.5, 112], [235, 112], [262, 158], [282, 222]], 'url(#hg-roofS)', gO(0.45)) : hsPl([H.f[0], [H.f[1][0], H.f[1][1]], ...(f === 'schopf' ? [H.f[2]] : []), [290, 112], [330, 222]], 'url(#hg-roofS)', gO(0.4));
    const [a, b] = H.ri, gr = f === 'walm' ? 'M219 222L221 112' : f === 'schopf' ? 'M189.5 153.8L221 112' : '';
    if (gr) s += gL(gr, shade(c, 0.78), 4.6) + gL(gr, shade(c, 1.14), 1.4, gO(0.7)) + gL(f === 'walm' ? 'M564.5 112L662 222' : 'M564.5 112L632.5 153.8L662 222', shade(c, 0.62), 2.4);
    else s += gL('M614.5 112L647.7 158L662 222', shade(c, 0.62), 2);
    s += gL('M' + a + ' 112H' + b, shade(c, 0.74), 6.4) + gL('M' + (a + 1) + ' 110.4H' + (b - 1), shade(c, 1.16), 1.8, gO(0.75));
    if (f === 'walm') s += gL('M117 206.6L219 223.6', '#aeb8c1', 5.6) + gL('M117 205.4L219 222.400', '#e3e8ec', 3.4);
    s += hsRinne();
    if (W) {
      const L = y => (f === 'mansard' ? (y < 158 ? 171.5 + (y - 112) * 0.7217 : 204.7 + (y - 158) * 0.2234) : f === 'walm' ? 221 - (y - 112) * 0.018 : y < 153.8 ? 221 - (y - 112) * 0.7536 : 189.5 + (y - 153.8) * 0.4326), R = y => (f === 'mansard' ? (y < 158 ? 614.5 + (y - 112) * 0.7217 : 647.7 + (y - 158) * 0.2234) : f === 'walm' ? 564.5 + (y - 112) * 0.8864 : y < 153.8 ? 564.5 + (y - 112) * 1.627 : 632.5 + (y - 153.8) * 0.4326);
      s += hsSchnee(a, b, L, R) + hsTraufS(221);
      if (H.l) s += hsPl(f === 'walm' ? [[221, 107], [147, 172], [168, 176], [186, 171], [203, 181], [220, 178]] : [[221, 107], [150, 146], [189.5, 153]], '#ffffff', gO(0.92));
      if (f === 'mansard') s += gP('M171.5 107L132 146L117 203Q112 205 114 198L128 145L166 109Z', '#fff');
      let i = ''; GEIS.forEach((x, k) => { i += 'M' + x + ' 226h3.4l-1.700 ' + (7 + (k * 5) % 9) + 'z'; }); s += gP(i, '#dcecf8');
    }
  }
  // Reet hat eine dicke, runde Kante und keine Rinne
  if (reet) s = s.replace(hsRohr(226), '') + gR(215, 216.6, 450, 9.6, shade(c, 0.86), ' rx="4.6"') + gL('M220 218.4H660', mix(c, '#ffffff', 0.35), 1.4, gO(0.7)) + gL([...Array(55)].map((_, i) => 'M' + (222 + i * 8) + ' 220.4v4.6').join(''), shade(c, 0.66), 0.8, gO(0.7)) + (f === 'walm' ? gL('M119 205.4L218 221.600', shade(c, 0.66), 8.6) : '') + (W ? gP(gCap(218, 662, 218.4, 4.4, 19), '#fff') : '');
  return s;
}
const hsRund = q => rGieb(rundF('url(#hg-glassS)', '#f7f3ea', '#b5ac9c') + (q.win ? gP('M-8.6-7.4C-7.6-12-3.4-13.2 0-13.2S7.8-11.8 8.6-7.4Q5-9.6 0-9.8T-8.6-7.4Z', '#fff') : ''));
const hsRundL = q => { const n = q.k === 'night'; return gC(RUGI[0], RUGI[1], 25, 'url(#hg-glow)', gO(n ? 0.5 : 0.28)) + rGieb(rundF(n ? '#ffd877' : '#ffe6a6', 0, 0, n ? '#8d7a5a' : '#a89a8a')); };
