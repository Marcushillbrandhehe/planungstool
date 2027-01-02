// Haus von innen (v35, seit v37 von schräg oben wie in einem Puppenhaus): Zimmer mit Fensterblick, Möbel und Deko.
// Alles liegt nur auf dem Gerät (S.hm), Nachbarn sehen es nicht.
// Maße in cm. Hinten in der Mitte ist die Ecke, X läuft an der rechten Wand nach vorn, Y an der linken, Z nach oben.
const IA = 0.64, IB = 0.352, IC = 0.756, IQ = 2 * IB / IC; // Bildpunkte je cm: quer, in die Tiefe, nach oben. IQ: Blick von oben
// INL und INT sind die Maße des Zimmers, um das es gerade geht. Mit dem Plus wachsen die Zimmer, siehe rooms-grow.js
let INL = 520, INT = 440;
const INO = [374, 105], INZ = 220, INS = {w: 640, h: 536}; // Ecke im Bild, Länge der Wände, Höhe, sichtbarer Ausschnitt
const iX = (X, Y) => INO[0] + IA * (X - Y), iY = (X, Y, Z) => INO[1] + IB * (X + Y) - IC * (Z || 0), iP = (X, Y, Z) => gn(iX(X, Y)) + ' ' + gn(iY(X, Y, Z));
const iPo = (...p) => 'M' + p.map(q => iP(q[0], q[1], q[2])).join('L') + 'Z'; // Fläche aus Punkten im Zimmer
const iFl = (x, y) => { const d = (x - INO[0]) / IA, s = (y - INO[1]) / IB; return [(s + d) / 2, (s - d) / 2]; }; // Punkt am Boden zu einem Punkt im Bild
// Zeichenflächen: Boden (x = X, y = Y), rechte Wand (x = X, y = -Z), linke Wand (x = -Y, y = -Z)
const INTF = [IA, IB, -IA, IB, INO[0], INO[1]], INTW = [[IA, IB, 0, IC, INO[0], INO[1]], [IA, -IB, 0, IC, INO[0], INO[1]]];
const iMx = (m, s, ex) => '<g transform="matrix(' + m.map(v => Math.round(v * 1000) / 1000).join(' ') + ')"' + (ex || '') + '>' + s + '</g>';
const inVB = () => 'viewBox="' + [400 - INS.w / 2, 460 - INS.h, INS.w, INS.h].join(' ') + '" preserveAspectRatio="xMidYMax meet" focusable="false"';
// Zimmer. w Fenster: k Wand (0 rechts, 1 links), p Abstand der Mitte von der Ecke, z Höhe der Fensterbank, w h Maße, r Rundung oben,
// ox oy zo Ausschnitt der Landschaft, inn ein Fenster ins Zimmer nebenan. Zwei Fenster nebeneinander teilen sich Fensterbank und Vorhang: sl sr Überstand der Bank, gp gw Mitte und Breite für den Vorhang, gn ohne eigenen Vorhang. h Wandhöhe in der Ecke, hh höchste Stelle, prof schräge Oberkanten der Wände, up liegt über dem Garten, need Teil des Hauses, das es dafür braucht
const INROOM = [
  {id: 'wohn', n: 'Wohnzimmer', a: 'im Wohnzimmer', z: 'ins Wohnzimmer', wall: 'creme', floor: 'eiche', w: [{k: 1, p: 84, z: 80, w: 112, h: 108, ox: 40, oy: 96, zo: 0.56}, {k: 0, p: 312, z: 80, w: 124, h: 108, ox: 610, oy: 96, zo: 0.56}]},
  {id: 'lern', n: 'Lernzimmer', a: 'im Lernzimmer', z: 'ins Lernzimmer', wall: 'salbei', floor: 'fisch', wn: 1, w: [{k: 0, p: 168, z: 84, w: 72, h: 108, sr: 16, gp: 220, gw: 176, ox: 319, oy: 90, zo: 0.56}, {k: 0, p: 272, z: 84, w: 72, h: 108, sl: 16, gn: 1, ox: 505, oy: 90, zo: 0.56}]},
  {id: 'kueche', n: 'Küche', a: 'in der Küche', z: 'in die Küche', wall: 'senf', floor: 'schach', w: [{k: 0, p: 232, z: 106, w: 136, h: 86, inn: 'lern'}]},
  {id: 'schlaf', n: 'Schlafzimmer', a: 'im Schlafzimmer', z: 'ins Schlafzimmer', wall: 'himmel', floor: 'hell', w: [{k: 1, p: 196, z: 78, w: 112, h: 116, r: 56, ox: 610, oy: 30, zo: 0.52}]},
  {id: 'dach', n: 'Dachzimmer', a: 'im Dachzimmer', z: 'ins Dachzimmer', wall: 'rose', floor: 'hell', need: 'roof', up: 1, wn: 2, get h() { return dgForm().kn; }, get hh() { return dgForm().hh; }, get prof() { return dgForm().prof; }, get w() { return dgForm().w; }},
  {id: 'turm', n: 'Turmzimmer', a: 'im Turmzimmer', z: 'ins Turmzimmer', wall: 'stein', floor: 'nuss', need: 'tower', h: 206, up: 1, zi: 1, w: [{k: 1, p: 196, z: 64, w: 82, h: 126, r: 41, ox: 330, oy: 44, zo: 0.66}, {k: 0, p: 128, z: 64, w: 82, h: 126, r: 41, ox: 560, oy: 38, zo: 0.66}, {k: 0, p: 306, z: 64, w: 82, h: 126, r: 41, ox: 780, oy: 44, zo: 0.66}]}
];
const INR = {}; INROOM.forEach(r => { INR[r.id] = r; });
// --- Dachgeschoss: Es gibt es, sobald das Dach steht. Anfangs ist es niedrig: vorn eine kurze Wand unter der Schräge, Licht kommt durch das runde Giebelfenster.
// Die Dachgaube hebt das Dach und gibt vorn Stehhöhe und ein großes Fenster, der Turm hebt es noch einmal und öffnet die Tür zum Turmzimmer. Unter einem
// Flachdach und in den Häusern mit zwei Stockwerken (voll) ist es ein ganzer zweiter Stock. kn Höhe der Wand vorn, xc ab hier ist die Decke gerade, hh Höhe dort, ga Gaube von bis entlang der vorderen Wand
const DGST = 0.5, DGGA = [106, 330]; // Steigung der Schräge, Gaube
let dgM = null;
function dgForm() {
  const o = id => { try { return grO ? !!grO.plot.own[id] : owns(id); } catch (e) { return true; } }, g = o('dormer'), t = o('tower'), [rf, voll] = (() => { try { const P = (grO || S).plot; return [hfRf(P), !!(HF[hsOf(P).hf] || {}).voll]; } catch (e) { return ['', false]; } })(), [L, T] = inMas(INR.dach), key = [g, t, rf, voll, L, T].join(); if (dgM && dgM.key === key) return dgM;
  const fl = rf === 'flach' || voll, kn = fl ? INZ : 92 + (g ? 32 : 0) + (t ? 24 : 0) + (rf === 'mansard' ? 34 : 0), hh = fl ? INZ + (g ? 0 : 0) : 222 + (g ? 14 : 0) + (t ? 14 : 0), xc = (hh - kn) / DGST, m = (DGGA[0] + DGGA[1]) / 2, gh = Math.max(kn + 10, 190), gg = Math.max(hh + 4, gh + 46);
  const w0 = {k: 1, p: 218, z: 92, w: 112, h: 112, r: 56, ox: 90, oy: 64, zo: 0.56}, w1 = {k: 0, p: 404, z: 112, w: 78, h: 78, ru: 1, r: 39, ox: 640, oy: 60, zo: 0.5}; // rund wie das Giebelfenster draußen
  const w = fl ? [g ? w0 : {k: 1, p: 218, z: 84, w: 112, h: 104, ox: 90, oy: 70, zo: 0.56}, {k: 0, p: 312, z: 84, w: 124, h: 104, ox: 640, oy: 60, zo: 0.56}] : g ? [w0, w1] : [w1];
  return dgM = {key, g, t, fl, kn, hh, xc, ga: g ? DGGA : null, w, prof: [fl ? [[0, kn], [L, kn]] : [[0, kn], [xc, hh], [L, hh]], g ? [[0, kn], [DGGA[0], kn], [DGGA[0], gh], [m, gg], [DGGA[1], gh], [DGGA[1], kn], [T, kn]] : [[0, kn], [T, kn]]]};
}
// Oberkante der Wand k von der Ecke aus: Punkte [Abstand, Höhe]
const inProf = (r, k) => (r.prof ? r.prof[k] : [[0, r.h || INZ], [inMas(r)[k ? 1 : 0], r.h || INZ]]), inHh = r => r.hh || r.h || INZ;
// Höhe der Wand k im Abstand p von der Ecke. Wo die Wand springt, zählt die niedrigere Seite
function inHt(r, k, p) {
  const P = inProf(r, k), x = Math.max(0, Math.min(P[P.length - 1][0], p)); let h = 1 / 0;
  for (let i = 1; i < P.length; i++) { const [a, u] = P[i - 1], [b, v] = P[i]; if (x >= a && x <= b) h = Math.min(h, a === b ? Math.min(u, v) : u + (v - u) * (x - a) / (b - a)); } return h;
}
// Wo im Dachgeschoss ein Stück der Höhe h nicht unter die Schräge passt: Rechtecke [X von, bis, Y von, bis]
function dgZu(r, h) {
  if (r.id !== 'dach' || !h) return []; const F = dgForm(), x = Math.min(INL, (h - 6 - F.kn) / DGST); if (F.fl || x <= 0) return []; return F.ga && h < 196 ? [[0, x, 0, F.ga[0]], [0, x, F.ga[1], INT]] : [[0, x, 0, INT]];
}
const inWr = w => ({x: (w.k ? -w.p : w.p) - w.w / 2, y: -w.z - w.h, w: w.w, h: w.h, r: w.r, ru: w.ru}); // Fenster auf seiner Wandfläche
// Türen: w Breite, p Abstand von der Ecke in der rechten (0) und linken Wand (1). Wohin sie führen, steht bei INTU
const INDO = {w: 82, get p() { return [INL - 58, INT - 58]; }}, inDh = r => (r.id === 'dach' ? 158 : 184);
// Tapeten und Böden: Kennung, Name, Grundfarbe, Muster. Eine kostet einmal INP Taler (die Sterne Nachttaler), danach wechselt man kostenlos
const INWALL = [
  ['creme', 'Cremeweiß', '#f4ecdc', ''], ['salbei', 'Salbei mit Täfelung', '#b7cbb2', 'panel'], ['himmel', 'Himmelblau mit Wolken', '#bfd9ea', 'wolke'], ['rose', 'Altrosa mit Punkten', '#e9c9c4', 'punkt'], ['senf', 'Sonnengelb', '#f3d995', 'panel'],
  ['streif', 'Streifen', '#f1e8d6', 'streif'], ['bluete', 'Blütenranken', '#edf0e2', 'bluete'], ['wald', 'Waldgrün mit Blättern', '#45685a', 'blatt'], ['ziegel', 'Backstein', '#b8705b', 'ziegel'], ['holz', 'Holzwand', '#c9a578', 'holz'], ['stein', 'Naturstein', '#c9c3b6', 'stein'],
  ['stern', 'Sternenhimmel', '#2f3570', 'stern', 1]
];
const INFLOOR = [
  ['eiche', 'Eichendielen', '#cfa36c', 'diele'],
  ['nuss', 'Nussbaumdielen', '#8a5e3f', 'diele'],
  ['hell', 'Helle Dielen', '#e3d5bd', 'diele'],
  ['fisch', 'Fischgrätparkett', '#c49359', 'fisch'],
  ['salon', 'Fischgrätparkett · Nussbaum Gold', '#ad714a', 'parkett'],
  ['honig', 'Fischgrät · Eiche hellbraun', '#dba672', 'parkett'],
  ['esche', 'Französisches Fischgrät · Esche', '#e2d6c6', 'parkett'],
  ['rauch', 'Doppelfischgrät · Räuchereiche', '#64402f', 'parkett'],
  ['schach', 'Schachbrettfliesen', '#f1eee6', 'schach'],
  ['terra', 'Terrakottafliesen', '#cf8460', 'fliese'],
  ['flausch', 'Teppichboden', '#a9b8c9', 'flausch']
];
const inOf = (l, id) => l.find(c => c[0] === id) || l[0];
// Verläufe, die sich alle Zeichnungen teilen: iv Licht von oben, ih Rundung von links nach rechts, ish Schatten am Boden
function inDefs() {
  const lg = (id, st, ex) => '<linearGradient id="hg-' + id + '" ' + (ex || 'x1="0" y1="0" x2="0" y2="1"') + '>' + st.map(s => '<stop offset="' + s[0] + '" stop-color="' + s[1] + '" stop-opacity="' + s[2] + '"/>').join('') + '</linearGradient>';
  const rg = (id, st) => '<radialGradient id="hg-' + id + '">' + st.map(s => '<stop offset="' + s[0] + '" stop-color="' + s[1] + '" stop-opacity="' + s[2] + '"/>').join('') + '</radialGradient>', H = 'x1="0" y1="0" x2="1" y2="0"';
  return '<defs>' + lg('iv', [[0, '#fff', 0.26], [0.4, '#fff', 0], [0.62, '#1d1420', 0], [1, '#1d1420', 0.2]]) + lg('ih', [[0, '#1d1420', 0.16], [0.2, '#1d1420', 0], [0.36, '#fff', 0.2], [0.58, '#fff', 0], [1, '#1d1420', 0.26]], H) +
    lg('id', [[0, '#1d1420', 0], [1, '#1d1420', 0.26]]) + lg('iu', [[0, '#1d1420', 0.24], [1, '#1d1420', 0]]) + lg('il', [[0, '#1d1420', 0], [1, '#1d1420', 0.2]], H) + lg('ir', [[0, '#1d1420', 0.2], [1, '#1d1420', 0]], H) +
    lg('ims', [[0, '#e8f3fb', 1], [0.5, '#bcd6e8', 1], [1, '#d9e9f3', 1]], 'x1="0" y1="0" x2="1" y2="1"') +
    rg('ish', [[0, '#1d1420', 0.36], [0.6, '#1d1420', 0.22], [1, '#1d1420', 0]]) + rg('igl', [[0, '#ffe3a0', 0.95], [0.35, '#ffd27a', 0.42], [1, '#ffc65c', 0]]) + rg('ifi', [[0, '#ffb35c', 0.9], [0.4, '#ff9440', 0.4], [1, '#ff8a2e', 0]]) + rg('imo', [[0, '#dfe6ff', 0.85], [0.4, '#c3cdfb', 0.35], [1, '#b5c0f8', 0]]) + '</defs>';
}
// --- Muster der Tapeten, von der Ecke aus gleichmäßig nach beiden Seiten
function inPat(w, id) {
  const c = w[2], P = (W, H, s, ex) => '<pattern id="' + id + '" width="' + W + '" height="' + H + '" patternUnits="userSpaceOnUse" x="0" y="0"' + (ex || '') + '>' + gR(0, 0, W, H, c) + s + '</pattern>', L = (f, o) => mix(c, f, o);
  switch (w[3]) {
    case 'panel': return P(46, 60, gR(0, 0, 23, 60, L('#ffffff', 0.13)));
    case 'streif': return P(48, 40, gR(4, 0, 20, 40, '#cfd9c6') + gR(4, 0, 1.4, 40, '#9fb396') + gR(22.6, 0, 1.4, 40, '#9fb396') + gR(35, 0, 2, 40, '#dcc9a8'));
    case 'punkt': return P(34, 34, gC(8.5, 8.5, 3, '#fff', gO(0.85)) + gC(25.5, 25.5, 3, '#fff', gO(0.85)) + gC(25.5, 8.5, 1.2, L('#8f4f52', 0.45)) + gC(8.5, 25.5, 1.2, L('#8f4f52', 0.45)));
    case 'wolke': { const w1 = (x, y, z) => '<g transform="translate(' + x + ' ' + y + ') scale(' + z + ')">' + gP('M-19 7a7 7 0 0 1 1-13.8A10.5 10.5 0 0 1 1-11a8 8 0 0 1 14 5.4A6.4 6.4 0 0 1 17 7Z', '#fff', gO(0.82)) + '</g>'; return P(150, 104, w1(40, 32, 1) + w1(116, 78, 0.78) + w1(112, 18, 0.42) + w1(44, 88, 0.46)); }
    case 'bluete': { const st = (x, y, f) => '<g transform="translate(' + x + ' ' + y + ')' + (f ? ' scale(-1 1)' : '') + '">' + gL('M0 40C-9 28 9 16 0 0', '#8fa77e', 1.5) + gP('M-1 31C-13 31-15 22-13 19C-5 20-1 25-1 31ZM1 17C12 17 15 9 13 5C5 7 1 11 1 17Z', '#a9bd97') + [0, 72, 144, 216, 288].map(r => '<ellipse cx="0" cy="-5" rx="3.3" ry="4.8" fill="' + (f ? '#e0a5a0' : '#e6bb7c') + '" transform="rotate(' + r + ')"/>').join('') + gC(0, 0, 2.2, '#fff6df') + '</g>'; return P(64, 96, st(16, 14) + st(48, 62, 1)); }
    case 'blatt': { const lf = (x, y, r, k) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')">' + gP('M0 0C-11-9-10-25 0-36C10-25 11-9 0 0Z', k) + gL('M0 3V-30M0-9l-5-5M0-9l5-5M0-17l-4.5-5M0-17l4.5-5', '#d6b977', 0.7, gO(0.7)) + '</g>'; return P(74, 84, lf(18, 44, 24, '#5b8371') + lf(54, 40, -32, '#4f7766') + lf(40, 84, 8, '#64907c') + lf(-4, 90, -28, '#4f7766') + lf(70, 90, -28, '#4f7766')); }
    case 'ziegel': { let s = gR(0, 0, 56, 32, '#d8c2b0'); [[0, 0, '#b8705b'], [28, 0, '#c37c64'], [-14, 16, '#ad6552'], [14, 16, '#bd7660'], [42, 16, '#ad6552']].forEach(b => { s += gR(b[0] + 1, b[1] + 1, 26, 14, b[2], ' rx="1.2"') + gR(b[0] + 1, b[1] + 1, 26, 3, '#fff', gO(0.13) + ' rx="1.2"'); }); return P(56, 32, s); }
    case 'holz': { let s = ''; [0, 32, 64].forEach((x, i) => { s += gR(x, 0, 32, 120, L(['#fff1d8', '#a87f50', '#e0bd8d'][i], 0.22)) + gR(x, 0, 1.8, 120, '#6d4a2a', gO(0.5)) + gR(x + 1.8, 0, 1.2, 120, '#fff', gO(0.22)) + gL('M' + (x + 10) + ' 0q5 30 0 60t2 60M' + (x + 21) + ' 0q-4 40 1 70t-1 50', '#8c6338', 0.8, gO(0.35)); }); s += gE(48, 74, 2.6, 4.4, '#8c6338', gO(0.6)); return P(96, 120, s); }
    case 'stein': { let s = gR(0, 0, 112, 72, '#aaa497'); [[2, 1, 42, 21], [46, 1, 30, 21], [78, 1, 34, 21], [-12, 25, 38, 22], [28, 25, 50, 22], [80, 25, 20, 22], [100, 25, 38, 22], [4, 50, 32, 20], [38, 50, 34, 20], [74, 50, 40, 20]].forEach((b, i) => { s += gR(b[0], b[1], b[2], b[3], mix('#cbc4b6', ['#e6dfd0', '#b3ac9e', '#d9cdb7', '#c3c3bd'][i % 4], 0.6), ' rx="4"') + gR(b[0] + 1, b[1] + 1, b[2] - 2, 4, '#fff', gO(0.2) + ' rx="2"'); }); return P(112, 72, s); }
    case 'stern': { let s = ''; [[14, 18, 4.4], [66, 40, 5.4], [36, 72, 3.6], [90, 88, 4.4], [84, 10, 2.8]].forEach(p => { s += gP(vStar(p[0], p[1], p[2], p[2] * 0.42, 5), '#f4d58a'); }); s += [[34, 34], [52, 10], [10, 60], [70, 66], [24, 94], [58, 92], [94, 50]].map(p => gC(p[0], p[1], 1, '#dfe4ff')).join(''); return P(102, 102, s); }
  }
  return P(40, 40, gL('M0 12h40M0 31h40', '#fff', 0.8, gO(0.16)));
}
// Fischgrät: u ist die Breite einer Reihe in cm, n die Stablänge in Reihen.
// Bei französischer Verlegung treffen die schrägen Stirnseiten in einer Linie aufeinander.
const INPARKETT = {
  salon: {u: 18, n: 5, joint: '#653c2d', light: '#ffe4b2', grain: '#552a1d',
    tones: ['#b7784f', '#995c3c', '#c18858', '#a96a45', '#d09a69', '#995e41', '#b88059', '#a76a49', '#c28e63', '#ac704a']},
  honig: {u: 22.5, n: 4, joint: '#956239', light: '#ffebc4', grain: '#915126',
    tones: ['#dba672', '#c58e5c', '#e3b783', '#d4a16d', '#dfae76', '#edbf8b', '#ce9663', '#d7a977']},
  esche: {u: 18, n: 4, french: true, joint: '#ab9580', light: '#fffefa', grain: '#957f6c',
    tones: ['#ebe0cd', '#d1bfa9', '#f4e8d5', '#e2d6c6', '#dacaaf', '#f5eadb', '#d8cbb9', '#ecdfc8']},
  rauch: {u: 30, n: 3, pair: true, joint: '#271c1a', light: '#bc9878', grain: '#201210',
    tones: ['#583a30', '#78513a', '#47302b', '#64402f', '#855e47', '#503630', '#704a3b', '#533d34', '#6e4a36', '#49342d', '#805742', '#664535']}
};
function inParkett(art, pat, W, H) {
  const {u, n, joint, light, grain, tones, french, pair} = INPARKETT[art];
  const size = 2 * n * u, count = pair ? 2 : 1, sx = n * u / 90, sy = u / count / 18;
  let tile = gR(0, 0, size, size, joint);
  // Ein Stab im Maß 90 × 18. Die Matrix legt Maserung und Kanten gemeinsam in den Raum.
  function stab(i, upright) {
    const tone = tones[upright ? (i * 3 + 5) % tones.length : i];
    const variant = (i + Number(upright)) % 3;
    return gR(0.45, 0.45, 89.1, 17.1, tone) +
      gL('M1 17V1H89', light, 1, gO(0.54)) +
      gL('M2 17H89V2', art === 'salon' ? '#4b2519' : joint, 0.9, gO(0.4)) +
      gL(['M2 5Q17 7 37 5T88 4M2 14C35 16 24 6 54 11S76 14 88 12M28 14q9-5 20-2',
        'M3 4C24 7 63 2 88 6M2 10Q19 9 44 12T88 11M56 8q18 3 28 0',
        'M2 12Q30 15 50 10T88 8M2 6Q30 10 54 5M54 12q14-5 24-2'][variant], grain, 0.85, gO(0.29)) +
      gL('M5 8Q28 10 37 8M52 14Q72 15 84 13', art === 'salon' ? '#ffe1a3' : light, 1, gO(0.28));
  }
  for (let i = 0; i < 2 * n; i++) {
    for (const upright of [false, true]) {
      const col = upright && !french ? (i + n) % (2 * n) : i;
      const row = upright && !french ? (i + 1 + n) % (2 * n) : i;
      const start = (upright ? row : col) * u, skew = french ? sy : 0;
      for (let j = 0; j < count; j++) {
        const cross = (upright ? col : row) * u + j * u / count;
        const board = stab(i * count + j, upright);
        const place = a => iMx(upright ? [0, sx, sy, skew, cross, a] : [sx, 0, skew, sy, a, cross], board);
        tile += place(start);
        // Überstehende Stäbe auf der Gegenseite mit derselben Maserung fortsetzen.
        if (start + (n + (french ? 1 : 0)) * u > size) tile += place(start - size);
      }
    }
  }
  // Fries und Einlegearbeiten folgen dem Raum auch nach einer Erweiterung.
  const frame = (d, w, c) => gR(d, d, W - 2 * d, H - 2 * d, 'none', ' stroke="' + c + '" stroke-width="' + w + '"');
  const floor = pat(size, tile);
  if (art === 'honig') return floor + frame(6, 12, '#a16b40') + frame(5, 8, '#d09a65') + frame(10, 2, '#ffe2ac');
  if (art === 'esche') return floor + frame(4, 8, '#beab97') + frame(3.5, 5, '#f4eadc');
  if (art === 'rauch') return floor + frame(8, 16, '#322622') + frame(7, 10, '#583c32') +
    frame(4, 1.3, '#d7a672') + frame(12, 1.6, '#d7a672');
  let s = floor + frame(9, 18, '#583325') + frame(8, 13, '#875137') +
    frame(8, 9, '#79432d') + frame(3, 1.6, '#eab675') + frame(13, 2.2, '#ffd89a') + frame(16, 0.9, '#d6a165');
  for (const x of [13, W - 13]) for (const y of [13, H - 13]) {
    s += iMx([1, 0, 0, 1, x, y], gP('M0-12L12 0 0 12-12 0Z', '#552e22') +
      gP('M0-9L9 0 0 9-9 0Z', '#f7cf8e') + gP('M0-5L5 0 0 5-5 0Z', '#995933'));
  }
  return s;
}
// --- Böden, von oben gesehen gezeichnet und dann in den Blickwinkel gelegt. id macht die Muster in Kacheln und Zimmer verschieden
function inFloor(f, id) {
  const c = f[2], W = INL, H = INT, r = gRnd(f[0].length * 131 + c.charCodeAt(2)), box = (x, y, w, h) => 'M' + gn(x) + ' ' + gn(y) + 'h' + gn(w) + 'v' + gn(h) + 'h' + gn(-w) + 'z', pat = (w, s) => '<defs><pattern id="' + id + '" width="' + w + '" height="' + w + '" patternUnits="userSpaceOnUse">' + s + '</pattern></defs>' + gR(0, 0, W, H, 'url(#' + id + ')');
  let s = gR(0, 0, W, H, c);
  if (f[3] === 'diele') { // Dielen laufen an der rechten Wand entlang
    const by = ['', '', '', ''], w = 22, g = [mix(c, '#ffffff', 0.13), mix(c, '#5b3a1e', 0.1), mix(c, '#ffffff', 0.03), mix(c, '#5b3a1e', 0.19)]; let ln = '';
    for (let y = 0; y < H; y += w) { let x = -r() * 120, k = Math.floor(r() * 4); while (x < W) { const n = Math.min(W, x + 90 + r() * 150), a = Math.max(0, x); by[k % 4] += box(a, y, n - a, w); if (n < W) ln += 'M' + gn(n) + ' ' + y + 'v' + w; x = n; k += 1 + Math.floor(r() * 2); } if (y) ln += 'M0 ' + y + 'H' + W; }
    return s + by.map((d, k) => gP(d, g[k])).join('') + gL(ln, shade(c, 0.62), 1.1, gO(0.62));
  }
  if (f[3] === 'parkett') return inParkett(f[0], pat, W, H);
  if (f[3] === 'fisch') {
    const u = 15, g = [mix(c, '#ffffff', 0.2), c, mix(c, '#5b3a1e', 0.15), mix(c, '#5b3a1e', 0.06), mix(c, '#ffffff', 0.09)], ln = ' stroke="' + shade(c, 0.66) + '" stroke-width=".9"'; let p = '';
    for (let k = 0; k < 8; k++) for (const [dx, dy] of [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8], [8, 8], [-8, -8], [8, -8], [-8, 8]]) { const a = [k + dx, k + dy, 4, 1], b = [k + 4 + dx, k - 3 + dy, 1, 4]; [a, b].forEach((q, j) => { if (q[0] < 8 && q[0] + q[2] > 0 && q[1] < 8 && q[1] + q[3] > 0) p += gR(q[0] * u, q[1] * u, q[2] * u, q[3] * u, g[(k * 2 + j * 3 + (k * k) % 3) % 5], ln); }); }
    return pat(8 * u, p);
  }
  if (f[3] === 'schach') return pat(80, gR(0, 0, 80, 80, c) + gR(40, 0, 40, 40, '#93aa95') + gR(0, 40, 40, 40, '#93aa95') + gP('M1 1h37v2H3v35H1zM41 41h37v2H43v35h-2z', '#fff', gO(0.55)) + gL('M0 0H80M0 40H80M0 0V80M40 0V80', '#c9c7bd', 1.2));
  if (f[3] === 'fliese') { const k = [c, mix(c, '#ffffff', 0.12), mix(c, '#6d2f1c', 0.14), mix(c, '#ffffff', 0.05)]; let p = gR(0, 0, 160, 160, '#e6c3a8'); for (let i = 0; i < 16; i++) p += gR((i % 4) * 40 + 1, Math.floor(i / 4) * 40 + 1, 38, 38, k[(i * 5 + Math.floor(i / 4) * 3) % 4], ' rx="1.5"') + gR((i % 4) * 40 + 3, Math.floor(i / 4) * 40 + 3, 34, 3, '#fff', gO(0.12)); return pat(160, p); }
  let a = '', b = ''; for (let i = 0; i < 90; i++) { const d = 'M' + gn(r() * 96) + ' ' + gn(r() * 96) + 'l' + gn(1.5 + r() * 2) + ' ' + gn(1.5 + r() * 2); if (i % 2) a += d; else b += d; }
  return pat(100, gR(0, 0, 100, 100, c) + gL(a, '#fff', 1.5, gO(0.36)) + gL(b, shade(c, 0.72), 1.5, gO(0.4)));
}
// --- Fenster: Laibung, Landschaft aus inView, Sprossen, Fensterbank. Ohne gekaufte Fenster sind es Bretter
const inArch = (w, i) => { if (w.ru) { const R = w.w / 2 - i; return 'M' + gn(w.x + i) + ' ' + gn(w.y + w.h / 2) + 'a' + R + ' ' + R + ' 0 1 1 ' + 2 * R + ' 0a' + R + ' ' + R + ' 0 1 1 ' + -2 * R + ' 0Z'; } const x = w.x + i, y = w.y + i, W = w.w - 2 * i, H = w.h - 2 * i, r = w.r ? Math.max(0, w.r - i) : 0; return r ? 'M' + gn(x) + ' ' + gn(y + H) + 'V' + gn(y + r) + 'a' + gn(W / 2) + ' ' + r + ' 0 0 1 ' + gn(W) + ' 0V' + gn(y + H) + 'Z' : 'M' + gn(x) + ' ' + gn(y) + 'h' + gn(W) + 'v' + gn(H) + 'h' + gn(-W) + 'Z'; };
// Sprossen eines Fensters: Linie und Breite
function inBars(w) {
  const b = w.y + w.h, v = f => 'M' + gn(w.x + w.w * f) + ' ' + gn(w.y + 5) + 'V' + gn(b - 5), cy = w.ru ? w.y + w.h / 2 : w.r ? w.y + w.r + (w.h - w.r) * 0.24 : w.y + w.h * 0.36;
  return [[v(0.5), w.w > 130 ? 5 : 4], ['M' + gn(w.x + 5) + ' ' + gn(cy) + 'H' + gn(w.x + w.w - 5), 3.4]].concat(w.w > 130 ? [[v(0.25) + v(0.75), 2.6]] : []);
}
// Etwas, das t cm vor der Wand k liegt (hinter ihr mit Minus), ist auf der Wandfläche so weit verschoben
const iVor = (k, t) => (IJ === IJS ? [k ? t : -t, IQ * t] : k ? [t * IJ[0] / IJ[1], t * IJ[3] / IJ[4] * IJ[0] / IJ[1]] : [-t * IJ[1] / IJ[0], t * IJ[3] / IJ[4]]);
const INSILL = 17; // so weit steht die Fensterbank vor
function inWin(w, i, q) {
  const f = inWr(w), sg = w.k ? -1 : 1, b = f.y + f.h, wh = '#fbf8f1', [gx, gy] = iVor(w.k, -9), [sx, sy] = iVor(w.k, INSILL), g = Object.assign({}, f, {x: f.x + gx, y: f.y + gy}); let s = gP(inArch(f, -8), wh, ' stroke="#cfc6b4" stroke-width="1"') + gP(inArch(f, -1), '#d9d2c3');
  const sill = () => { const y = b + 3, x0 = f.x - (w.sl || 13), x1 = f.x + f.w + (w.sr || 13), X0 = x0 + sx, X1 = x1 + sx, Y = y + sy, up = 'M' + gn(x0) + ' ' + gn(y) + 'H' + gn(x1) + 'L' + gn(X1) + ' ' + gn(Y) + 'H' + gn(X0) + 'Z', e = w.k ? [x0, X0] : [x1, X1];
    return gP('M' + gn(X0) + ' ' + gn(Y + 4) + 'H' + gn(X1) + 'L' + gn(x1 - sx * 0.2) + ' ' + gn(y + 19) + 'H' + gn(x0 - sx * 0.2) + 'Z', '#1d1420', gO(0.13)) + gP('M' + gn(e[0]) + ' ' + gn(y) + 'L' + gn(e[1]) + ' ' + gn(Y) + 'v5L' + gn(e[0]) + ' ' + gn(y + 5) + 'Z', w.k ? '#ddd4c2' : '#cfc6b3') + gR(X0, Y, x1 - x0, 5, w.k ? '#ddd4c2' : '#eee7d9') + gP(up, '#fffdf8') + gL('M' + gn(X0) + ' ' + gn(Y) + 'H' + gn(X1), '#fff', 1.2); };
  if (!owns('win')) {
    s += gP(inArch(f, 3), '#4a3a2c'); let p = '';
    for (let y = f.y + 6, k = 0; y < b - 8; y += 24, k++) p += '<g transform="rotate(' + [1.6, -1.8, 0.9, -1.2, 2, -1][k % 6] + ' ' + gn(f.x + f.w / 2) + ' ' + gn(y) + ')">' + gR(f.x - 5, y, f.w + 10, 19, ['#c39a66', '#b78c58', '#cda775'][k % 3], ' rx="1.5"') + gR(f.x - 5, y, f.w + 10, 19, 'url(#hg-iv)', ' rx="1.5"') + gC(f.x + 4, y + 9, 1.5, '#5f4a35') + gC(f.x + f.w - 4, y + 9, 1.5, '#5f4a35') + '</g>';
    return s + p;
  }
  const nz = w.inn && INR[w.inn], lx = w.ox - 130, lw = f.w / w.zo, lh = f.h / w.zo;
  s += '<clipPath id="hg-iw' + i + '"><path d="' + inArch(f, 3) + '"/></clipPath><g clip-path="url(#hg-iw' + i + ')">' + gP(inArch(f, 3), w.k ? '#e9e2d4' : '#d8d0c0'); // Laibung
  s += '<clipPath id="hg-iv' + i + '"><path d="' + inArch(g, 2) + '"/></clipPath><g clip-path="url(#hg-iv' + i + ')">' + (nz ? inBlick(nz, g, q) : '<svg x="' + gn(g.x) + '" y="' + gn(g.y) + '" width="' + g.w + '" height="' + g.h + '" viewBox="' + [lx, w.oy, lw, lh].map(gn).join(' ') + '" preserveAspectRatio="none"><use href="#inw-air"/><use href="#inw-back"/></svg>');
  if (q.win && !nz) { // Schneefall vor dem Fenster und eine Haube auf dem Sims draußen
    let n = ''; const r = gRnd(i * 7 + 3); for (let k = 0; k < 16; k++) n += gC(g.x + 6 + r() * (g.w - 12), g.y + r() * g.h, 1 + r() * 1.3, '#fff');
    s += '<g class="in-sn" style="--h:' + g.h + 'px">' + n + '<g transform="translate(0 ' + -g.h + ')">' + n + '</g></g>' + gP(gCap(g.x + 2, g.x + g.w - 2, g.y + g.h - 2, 6, i + 4), '#f4f9fd');
  }
  s += gP('M' + gn(g.x + g.w * 0.14) + ' ' + gn(g.y + g.h) + 'L' + gn(g.x + g.w * 0.52) + ' ' + gn(g.y) + 'h' + gn(g.w * 0.13) + 'L' + gn(g.x + g.w * 0.27) + ' ' + gn(g.y + g.h) + 'Z', '#fff', gO(q.lit ? 0.05 : 0.17)) + '</g>';
  // Rahmen und Sprossen, hinten in der Laibung
  s += gP(inArch(g, 3), 'none', ' stroke="' + wh + '" stroke-width="6"') + gP(inArch(g, 6.4), 'none', ' stroke="#bdb39f" stroke-width=".9"' + gO(0.8)) + inBars(g).map(k => gL(k[0], wh, k[1]) + gL(k[0], '#bdb39f', 0.7, gO(0.4))).join('') + gC(g.x + g.w / 2 + sg * 5, g.y + g.h * 0.6, 1.8, '#c9a24a');
  s += '</g>' + gP(inArch(f, 3), 'none', ' stroke="#b9ae99" stroke-width="1"' + gO(0.7));
  return s + (w.ru ? '' : sill());
}
// Blick durch ein Fenster ins Zimmer nebenan: dessen Wand gegenüber mit seinem Fenster
function inBlick(n, g, q) {
  const W = inOf(INWALL, S.hm.w[n.id] || n.wall)[2], x = g.x + g.w * 0.3, w = g.w * 0.46, h = g.h * 0.5, y = g.y + g.h * 0.14, hi = {day: '#cfe8f7', eve: '#f6d6b0', dusk: '#a9a6d2', night: '#59609a'}[q.k];
  const F = n.w.length > 1 && n.w.every(f => f.k === n.w[0].k) ? [[x - 3, w * 0.42], [x + 3 + w * 0.58, w * 0.42]] : [[x, w]];
  return gR(g.x, g.y, g.w, g.h, W) + gR(g.x, g.y, g.w, g.h, 'url(#hg-iv)', gO(0.7)) + gR(g.x, g.y, g.w * 0.16, g.h, '#1d1420', gO(0.1)) + F.map(([x, w]) => gR(x - 4, y - 4, w + 8, h + 8, '#fbf8f1') + gR(x, y, w, h, hi) + gL('M' + gn(x + w / 2) + ' ' + gn(y) + 'v' + gn(h) + 'M' + gn(x) + ' ' + gn(y + h * 0.4) + 'h' + gn(w), '#fbf8f1', 3)).join('') + gR(x - 8, y + h + 4, w + 16, 4, '#eee7d9');
}
// Die Landschaft liegt einmal versteckt im Dokument und wird von den Fenstern nur gezeigt
function inView(k, se) {
  const q = gsCtx({own: S.plot.own, wall: PAINT.wall[0][0], roof: PAINT.roof[0][0]}, k, se, {}), sky = gsSky(q);
  return '<svg class="gsshare in-vw" width="0" height="0" aria-hidden="true" focusable="false">' + (gsDefs(q) + '<defs><linearGradient id="hg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset=".36" stop-color="' + sky[1] + '"/><stop offset=".64" stop-color="' + sky[2] + '"/></linearGradient><g id="hg-air">' + gR(-460, 0, 1720, 470, 'url(#hg-sky)') + gsHeaven(q) + [[-190, 40, 0.7, 2], [60, 36, 0.62, 0], [392, 24, 0.5, 1], [560, 108, 0.42, 2], [860, 60, 0.6, 0]].map(c => '<g transform="translate(' + c[0] + ' ' + c[1] + ') scale(' + c[2] + ')"' + gO(q.lit ? 0.55 : 0.95) + '>' + gsCloud(c[3], q) + '</g>').join('') + '</g><g id="hg-back">' + gsBack(q) + ['castle', 'mill'].filter(id => q.own(id)).map(id => gsTint(GPART[id](q), k) + gsLit(id, q)).join('') + '</g></defs>').replace(/hg-/g, 'inw-') + '</svg>';
}
// --- Rund um das Zimmer: Garten in der Jahreszeit, unter dem Dach und im Turm Himmel mit Wolken. Nachts dunkelt die Lichtebene alles ab
const INGRAS = {spring: ['#a9d08c', '#9cc67f', '#7fb063'], summer: ['#9fc983', '#93bf77', '#74a75c'], autumn: ['#bdbd7e', '#b3b173', '#98955a'], winter: ['#eaf1f6', '#dfe9f1', '#c3d3e0']};
const inBg = (r, se) => (r.up ? '#bfe0f3' : INGRAS[se][0]);
function inUm(r, q) {
  const g = INGRAS[q.se], rn = gRnd(23); let s = '', a = '', b = '';
  if (r.up) {
    const cl = (x, y, z, o) => '<g transform="translate(' + x + ' ' + y + ') scale(' + z + ')"' + gO(o) + '>' + gP('M-60 20a22 22 0 0 1 4-43A33 33 0 0 1 3-34a26 26 0 0 1 45 17A20 20 0 0 1 54 20Z', '#d7ebf7') + gP('M-56 15a18 18 0 0 1 4-36A29 29 0 0 1 2-30a23 23 0 0 1 41 16A17 17 0 0 1 50 15Z', '#ffffff') + '</g>';
    return '<defs><linearGradient id="hg-ium" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd0ee"/><stop offset=".5" stop-color="#c4e4f5"/><stop offset="1" stop-color="#e9f5fb"/></linearGradient></defs>' + gR(-2200, -1500, 5200, 2100, 'url(#hg-ium)') + gR(-2200, 599, 5200, 1600, '#e9f5fb') +
      cl(20, 30, 1, 0.9) + cl(-240, 170, 1.3, 0.8) + cl(770, 0, 0.9, 0.85) + cl(1010, 190, 1.2, 0.8) + cl(-90, 330, 1.2, 0.95) + cl(130, 420, 1.5, 1) + cl(690, 400, 1.6, 1) + cl(905, 330, 1.1, 0.95) + cl(400, 470, 1.9, 1) + cl(-330, 430, 1.6, 0.95) + cl(1150, 440, 1.6, 0.95);
  }
  s = gR(-2200, -1500, 5200, 3700, g[0]) + '<defs><pattern id="hg-ium" width="180" height="180" patternUnits="userSpaceOnUse">' + gR(0, 0, 90, 180, g[1]) + '</pattern></defs>' + iMx(INTF, gR(-3000, -3000, 7000, 7000, 'url(#hg-ium)', gO(q.win ? 0.5 : 0.7)));
  // Halme, Blumen, Laub oder Schneehügel, nur wo kein Haus steht
  const [x0, x1, y0, y1] = inHaus(r), free = (x, y, m = 26) => { const [X, Y] = iFl(x, y); return !(X > x0 - 40 && Y > y0 - 40 && X < x1 + m && Y < y1 + m); }, FC = {spring: ['#f6a5b8', '#ffe37a', '#ffffff', '#c9a3e6'], summer: ['#ffffff', '#ffe37a', '#f28f8f', '#ffffff'], autumn: ['#d9682a', '#e9a23a', '#b9472f', '#c98a3a'], winter: ['#ffffff', '#ffffff', '#ffffff', '#ffffff']}[q.se];
  for (let i = 0; i < 340; i++) { const x = -700 + rn() * 2200, y = -260 + rn() * 1200; if (!free(x, y)) continue; const z = 0.8 + rn() * 0.6; if (q.win) { if (i % 3 === 0) b += gE(x, y, 15 * z, 5 * z, '#f8fbfd') + gE(x + 3, y + 2.6 * z, 13 * z, 3 * z, g[2], gO(0.35)); continue; } a += 'M' + gn(x - 3 * z) + ' ' + gn(y) + 'q' + gn(-1.5 * z) + ' ' + gn(-4 * z) + ' ' + gn(-3 * z) + ' ' + gn(-6 * z) + 'M' + gn(x) + ' ' + gn(y) + 'v' + gn(-8 * z) + 'M' + gn(x + 3 * z) + ' ' + gn(y) + 'q' + gn(1.5 * z) + ' ' + gn(-4 * z) + ' ' + gn(3 * z) + ' ' + gn(-6 * z); if (i % 3 === 0) b += q.se === 'autumn' ? '<ellipse cx="' + gn(x + 9) + '" cy="' + gn(y + 2) + '" rx="4.4" ry="2.6" fill="' + FC[i % 4] + '" transform="rotate(' + (i * 37) % 180 + ' ' + gn(x + 9) + ' ' + gn(y + 2) + ')"/>' : gC(x + 8, y - 5, 2.6, FC[i % 4]) + gC(x + 8, y - 5, 1, FC[i % 4] === '#ffe37a' ? '#f0a23c' : '#ffd84d') + gL('M' + gn(x + 8) + ' ' + gn(y - 2.4) + 'v4', g[2], 1); }
  s += gL(a, g[2], 1.5, gO(0.8)) + b;
  return s + INBAUM.filter(t => free(t[0], t[1], 150)).map(t => inBaum(t[0], t[1], t[2], t[3], q)).join('');
}
// Bäume und Büsche weit weg vom Zimmer, zu sehen auf breiten Bildern: x, y am Boden, Größe, Busch
const INBAUM = [[-70, 60, 1], [30, -10, 0.86], [-190, 190, 1.1], [-20, 250, 0.7, 1], [-330, 40, 1.05], [-110, 395, 0.9, 1], [-300, 340, 1.15], [800, 40, 1], [712, -22, 0.8], [910, 170, 1.1], [842, 262, 0.72, 1], [1060, 30, 1.05], [905, 400, 0.95, 1], [1090, 330, 1.15], [-560, 220, 1.1], [-470, 470, 1], [-380, 640, 0.9, 1], [-250, 780, 1.1], [1260, 200, 1.1], [1290, 460, 1], [1130, 640, 0.9, 1], [1040, 800, 1.1], [250, -190, 0.95], [520, -210, 1.05], [40, 900, 0.8, 1], [760, 920, 0.8, 1]];
function inBaum(x, y, z, bu, q) {
  const k = {spring: ['#5fa45c', '#7cbd6f', '#97d08a'], summer: ['#4f9455', '#68ab63', '#86c37c'], autumn: ['#c26a2f', '#dc8a3a', '#eeb055'], winter: ['#7d95a8', '#dfeaf2', '#ffffff']}[q.se], c = (a, b, r, f) => gC(a, b, r, f);
  const s = bu ? gE(0, 0, 34, 10, '#1d1420', gO(0.16)) + c(-16, -12, 15, k[0]) + c(15, -11, 14, k[0]) + c(0, -16, 18, k[0]) + c(-14, -16, 11, k[1]) + c(10, -17, 13, k[1]) + c(-3, -22, 11, k[1]) + c(-6, -25, 6, k[2]) + c(12, -21, 5, k[2])
    : gE(0, 0, 40, 12, '#1d1420', gO(0.16)) + gP('M-6 0L-4-34H5L7 0Q0 4-6 0Z', '#8a6242') + c(-22, -52, 24, k[0]) + c(22, -50, 23, k[0]) + c(0, -62, 31, k[0]) + c(-16, -62, 20, k[1]) + c(16, -60, 19, k[1]) + c(0, -76, 21, k[1]) + c(-8, -82, 11, k[2]) + c(16, -70, 8, k[2]) + c(-24, -62, 7, k[2]);
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + z + ')">' + s + '</g>';
}
