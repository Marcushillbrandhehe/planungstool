// --- Zimmer ohne Möbel: Bodenplatte, zwei Wände mit Fenstern und Türen, Boden
function inWand(r, k, W) {
  const len = k ? INT : INL, c = W[2], pn = W[3] === 'panel', dark = ['wald', 'stern'].includes(W[0]), h = r.h || INZ, x0 = k ? -len : 0, pr = inProf(r, k), W2 = d => pr.map(p => gn(k ? -p[0] : p[0]) + ' ' + gn(d - p[1])), full = 'M' + (k ? 0 : 0) + ' 0L' + W2(0).join('L') + 'L' + (k ? -len : len) + ' 0Z';
  let s = gP(full, 'url(#hg-iwp)');
  if (pn) { // Täfelung bis 74 cm
    s += gR(x0, -74, len, 74, '#f7f3ea') + gR(x0, -78, len, 5, '#fffdf8') + gR(x0, -73, len, 5, 'url(#hg-iu)', gO(0.7)); const n = Math.round(len / 46), w = len / n; for (let i = 0; i < n; i++) { const x = x0 + i * w + 4; s += gR(x, -62, w - 8, 44, '#fbf8f1', ' stroke="#cfc5b1" stroke-width="1" rx="1"') + gL('M' + gn(x + 1.4) + ' -19V-60.6h' + gn(w - 11), '#b9ad97', 0.9, gO(0.7)); }
  }
  // Schatten in der Ecke, oben etwas Licht, links liegt die Wand im Schatten
  s += gR(k ? -46 : 0, -h, 46, h, k ? 'url(#hg-il)' : 'url(#hg-ir)', gO(k ? 0.85 : 0.7)) + gP(full, k ? '#1d1420' : '#fff', gO(k ? (dark ? 0.16 : 0.1) : 0.05));
  if (r.prof) { // Balken unter der Schräge
    const w = '#a97c4f', l = '#c99d6c';
    s += gP('M' + W2(0).join('L') + 'L' + W2(13).reverse().join('L') + 'Z', w) + gL('M' + W2(13).join('L'), shade(w, 0.74), 1.4) + gL('M' + W2(4).join('L'), l, 1.6, gO(0.8));
  }
  // Fußleiste
  return s + gR(x0, -11, len, 11, k ? '#ece5d8' : '#faf6ee') + gR(x0, -11, len, 1.6, '#fff') + gR(x0, -17, len, 6, 'url(#hg-id)', gO(0.35)) + gR(x0, -1.6, len, 1.6, '#8d7a64', gO(0.6));
}
function inTor(r, k) {
  const tu = inTu(r).find(t => t.k === k); if (!tu) return ''; const front = !tu.zu, w = INDO.w, h = inDh(r), c = front ? hsTf() : '#f2ecdf', x = (k ? -tu.p : tu.p) - w / 2, sg = k ? -1 : 1, [dx, dy] = iVor(k, -5), fr = front ? '#efe8da' : '#fbf8f1';
  const pan = (a, b, p, e) => gR(x + dx + a, -h + dy + b, p, e, 'none', ' rx="2" stroke="' + shade(c, 0.76) + '" stroke-width="1.6"') + gR(x + dx + a + 3, -h + dy + b + 3, p - 6, e - 6, '#fff', gO(front ? 0.08 : 0.4));
  let s = gR(x - 9, -h - 9, w + 18, h + 9, fr, ' stroke="#cfc6b4" stroke-width="1"') + '<clipPath id="hg-id' + k + '"><path d="M' + x + ' ' + -h + 'h' + w + 'V0h' + -w + 'Z"/></clipPath><g clip-path="url(#hg-id' + k + ')">' + gR(x, -h, w, h, shade(fr, 0.8)) + gR(x + dx, -h + dy, w, h + 9, c) + gR(x + dx, -h + dy, w, h + 9, 'url(#hg-iv)', gO(0.5));
  s += front ? gE(x + dx + w / 2, -h + dy + 58, 23, 32, '#fdfaf2') + gE(x + dx + w / 2, -h + dy + 58, 18.5, 27, '#a9d3ea') + gL('M' + gn(x + dx + w / 2) + ' ' + gn(-h + dy + 31) + 'v54M' + gn(x + dx + w / 2 - 18) + ' ' + gn(-h + dy + 58) + 'h37', '#fdfaf2', 3) + pan(12, 106, w - 24, h - 116) : pan(11, 12, w - 22, h * 0.42) + pan(11, h * 0.42 + 24, w - 22, h * 0.58 - 38);
  const kx = x + dx + (k ? w - 10 : 10), ky = -h * 0.5 + dy;
  return s + gC(kx, ky, 3.4, '#e0b24a') + gC(kx - 0.9, ky - 1, 1.2, '#fff', gO(0.8)) + '</g>' + gP('M' + x + ' 0V' + -h + 'h' + w + 'V0', 'none', ' stroke="#8d7a64" stroke-width="1"' + gO(0.5)) + (sg ? '' : '');
}
// Licht, das durch die Fenster auf den Boden fällt, sh wie schräg es kommt
const inSun = (r, sh) => r.w.filter(w => !w.inn).map(w => { const a = w.p - w.w / 2 + 6, m = w.w - 12, pt = (u, v) => (w.k ? gn(v) + ' ' + gn(u + v * sh) : gn(u + v * sh) + ' ' + gn(v)), pane = (u0, u1, v0, v1) => 'M' + pt(u0, v0) + 'L' + pt(u1, v0) + 'L' + pt(u1, v1) + 'L' + pt(u0, v1) + 'Z'; return [[0, 0.48], [0.52, 1]].map(p => pane(a + m * p[0], a + m * p[1], 44, 104) + pane(a + m * p[0], a + m * p[1], 110, 158)).join(''); }).join('');
function inShell(r, q, nb) { // nb: als blasses Zimmer nebenan, ohne Umgebung und Schatten, nur mit den Wänden in dieser Liste
  const W = inOf(INWALL, S.hm.w[r.id] || r.wall), F = inOf(INFLOOR, S.hm.f[r.id] || r.floor), D = 12, Wd = nb || [1, 0], re = Wd.includes(0), lw = Wd.includes(1), h = r.h || INZ, L = INL, T = INT, cap = '#fdf9f0', e0 = '#e9e1d1', e1 = '#d3c9b6';
  let s = '<defs>' + inPat(W, 'hg-iwp') + '</defs>' + (nb ? '' : inUm(r, q) + inNachbarn(r, q));
  // Bodenplatte
  if (!nb) s += gP(iPo([-D, T, 0], [L, T, 0], [L, T, -D], [-D, T, -D]), '#d8c9ae') + gP(iPo([L, T, 0], [L, -D, 0], [L, -D, -D], [L, T, -D]), '#bba98b') + gL('M' + iP(-D, T, -4) + 'L' + iP(L, T, -4) + 'L' + iP(L, -D, -4), '#1d1420', 0.8, gO(0.14));
  // Boden
  s += iMx(INTF, inFloor(F, 'hg-ifp') + gR(0, 0, L, 60, 'url(#hg-iu)', gO(0.62)) + gR(0, 0, 70, T, 'url(#hg-ir)', gO(0.9)) + gP('M0 ' + T + 'H' + L + 'V0', 'none', ' stroke="#fff" stroke-width="2.4"' + gO(0.35)));
  // Wände, darüber ihre Dicke
  s += Wd.map(k => iMx(INTW[k], inWand(r, k, W) + inTor(r, k))).join('');
  const en = '#efe8da', P1 = inProf(r, 1), P0 = inProf(r, 0), e = p => p || -D; // e: die Außenkante läuft um die Ecke
  s += (lw ? gP(iPo([-D, T, inHt(r, 1, T)], [0, T, inHt(r, 1, T)], [0, T, 0], [-D, T, 0]), en) : '') + (!re ? '' : gP(iPo([L, 0, inHt(r, 0, L)], [L, -D, inHt(r, 0, L)], [L, -D, 0], [L, 0, 0]), shade(en, 0.86)));
  const kap = (P, f) => P.slice(1).map((q, i) => { const p = P[i]; return q[0] === p[0] && q[1] < p[1] ? '' : gP(iPo(...f(p, q)), q[1] > p[1] ? e0 : cap); }).join('');
  s += (!lw ? '' : kap(P1, (p, q) => [[0, p[0], p[1]], [-D, e(p[0]), p[1]], [-D, q[0], q[1]], [0, q[0], q[1]]])) + (!re ? '' : kap(P0, (p, q) => [[p[0], 0, p[1]], [e(p[0]), -D, p[1]], [q[0], -D, q[1]], [q[0], 0, q[1]]]));
  s += (lw || re ? gL('M' + (lw ? P1.slice().reverse().map(p => iP(0, p[0], p[1])) : []).concat(re ? P0.map(p => iP(p[0], 0, p[1])) : []).join('L'), e1, 1) : '') + (r.id === 'dach' && lw ? dgSparren(r, re, nb) : '');
  if (r.zi && lw) { // Zinnen auf dem Turm
    const z = 17, b = (X0, X1, Y0, Y1) => gP(iPo([X0, Y1, h], [X1, Y1, h], [X1, Y1, h + z], [X0, Y1, h + z]), e0) + gP(iPo([X1, Y1, h], [X1, Y0, h], [X1, Y0, h + z], [X1, Y1, h + z]), e1) + gP(iPo([X0, Y0, h + z], [X1, Y0, h + z], [X1, Y1, h + z], [X0, Y1, h + z]), cap); let m = b(-D, 26, -D, 0) + b(-D, 0, 0, 26);
    if (re) for (let i = 1; i < 9; i++) { const p = 26 + i * 57 - 26; if (p + 30 <= L) m += b(p, p + 30, -D, 0); }
    for (let i = 1; i < 8; i++) { const p = i * 58; if (p + 30 <= T) m += b(-D, 0, p, p + 30); } s += m;
  }
  s += r.w.map((w, i) => (!Wd.includes(w.k) ? '' : iMx(INTW[w.k], inWin(w, i, q)))).join('');
  // Sonne am Boden vor den Fenstern
  if (owns('win') && (q.k === 'day' || q.k === 'eve')) s += iMx(INTF, gP(inSun(r, q.k === 'eve' ? 0.6 : 0.24), q.k === 'eve' ? '#ffcf8a' : '#fff6d6', gO(q.win ? 0.2 : 0.32)));
  return s;
}
// Die Schräge des Dachs ist abgenommen wie die vorderen Wände, zu sehen bleiben die Enden der Sparren auf der niedrigen Wand vorn
function dgSparren(r, re, nb) {
  const F = dgForm(); if (F.fl) return ''; const n = nb ? 34 : 46, w = '#b98a5a', h = z => F.kn + z * DGST; let s = '';
  for (let y = 12; y < INT; y += 52) { if (F.ga && y > F.ga[0] - 16 && y < F.ga[1] + 4) continue; const a = y, b = y + 12; s += gP(iPo([-INWD, b, F.kn - 6], [n, b, h(n)], [n, b, h(n) + 11], [-INWD, b, F.kn + 5]), shade(w, 0.86)) + gP(iPo([n, a, h(n)], [n, b, h(n)], [n, b, h(n) + 11], [n, a, h(n) + 11]), shade(w, 0.7)) + gP(iPo([-INWD, a, F.kn + 5], [n, a, h(n) + 11], [n, b, h(n) + 11], [-INWD, b, F.kn + 5]), w); }
  return s;
}
// Umriss des Zimmers im Bild, dort bleibt abends das Licht
const inRand = r => iPo([0, INT, 0], ...inProf(r, 1).slice().reverse().map(p => [0, p[0], p[1]]), ...inProf(r, 0).slice(1).map(p => [p[0], 0, p[1]]), [INL, 0, 0], [INL, INT, 0]);
// --- Möbel und Deko. t: b Boden, r Teppich, s klein (auch auf Tischen, Brettern und Fensterbänken), w Wand, c Decke, g am Fenster
// w d h Maße in cm (Wand: Breite und Höhe, dp wie weit es vorsteht), ro mögliche Drehungen, wa steht am liebsten an der Wand,
// top Ablagen [x0, x1, y0, y1, Höhe], li Lichter [x, y, z, Weite, Art], at bevorzugter Platz [X, Y, Drehung], bei Wandstücken [Abstand von der Ecke, Höhe, Wand],
// c Farbauswahl aus INC, rm Zimmer, zu denen es passt, by gehört zu einem anderen Stück, cw so viel Platz braucht es wirklich
const INP = 15; // eine neue Tapete oder ein neuer Boden
const INC = {
  studio: [['Kaschmir', '#d2bd9f'], ['Nussbaum', '#885f47'], ['Porzellan', '#f1ede4'], ['Eukalyptus', '#77a598'], ['Schiefer', '#546a85']],
  midnight: [['Nachtblau', '#425080'], ['Pflaume', '#85557a'], ['Petrol', '#357879'], ['Kupfer', '#ad6744'], ['Lavendel', '#b5addb']],
  t: [['Salbei', '#86a58a'], ['Terrakotta', '#c97f5e'], ['Blau', '#6284ae'], ['Senf', '#dba94a'], ['Rosé', '#cf939d'], ['Grau', '#9297a1']],
  h: [['Eiche', '#c79e68'], ['Nussbaum', '#875c3d'], ['Weiß', '#f1ebe0'], ['Salbei', '#9ab39b'], ['Blau', '#7b98b6']],
  k: [['Salbei', '#a9bfa6'], ['Weiß', '#f2f0ea'], ['Blau', '#7f9ab8'], ['Creme', '#eedfc0'], ['Anthrazit', '#606873']],
  s: [['Weiß', '#ece6da'], ['Sandstein', '#d8bd92'], ['Ziegel', '#b9705a'], ['Schiefer', '#7f8791']],
  p: [['Schwarz', '#34323c'], ['Nussbaum', '#7a4e33'], ['Weiß', '#f1ede4']],
  m: [['Messing', '#d5a64a'], ['Schwarz', '#3b3f49'], ['Salbei', '#8fac92'], ['Terrakotta', '#c97f5e'], ['Weiß', '#f3efe6']],
  f: [['Terrakotta', '#c97a55'], ['Weiß', '#f0ece2'], ['Blau', '#6f8fb0'], ['Senf', '#dba94a']],
  l: [['Warmweiß', '#ffe3a1'], ['Bunt', '#ff9aa8']],
  b: [['Berge', '#7fa3c4'], ['Meer', '#5fa7b8'], ['Mohnblume', '#d8604f'], ['Formen', '#dba94a'], ['Katze', '#e8964a']],
  x: [['Rot und Gold', '#c8433f'], ['Blau und Silber', '#5f86b8'], ['Bunt', '#e0a23c']]
};
const INI = [
  {g: 'moebel', t: 'b', id: 'sofa', n: 'Sofa', a: 'das Sofa', p: 90, c: 't', w: 184, d: 86, h: 78, ro: 4, wa: 1, top: [[-64, 64, -6, 34, 43]], at: [226, 43, 0], rm: 'wohn turm', tx: 'Platz für drei, am liebsten nach einer geschafften Einheit.'},
  {g: 'moebel', t: 'b', id: 'sessel', n: 'Sessel', a: 'den Sessel', p: 50, c: 't', w: 86, d: 84, h: 92, ro: 4, top: [[-20, 20, -8, 30, 43]], at: [92, 226, 1], rm: 'wohn lern turm', tx: 'Ein Ohrensessel zum Lesen.'},
  {g: 'moebel', t: 'b', id: 'couch', by: ['sofa', 0, 104], n: 'Couchtisch', a: 'den Couchtisch', p: 35, c: 'h', w: 96, d: 96, h: 38, tb: 1, top: [[-32, 32, -32, 32, 38]], at: [240, 160, 0], rm: 'wohn', tx: 'Rund und aus Holz. Kleine Dinge finden darauf Platz.'},
  {g: 'moebel', t: 'b', id: 'kamin', n: 'Kamin', a: 'den Kamin', p: 120, c: 's', w: 148, d: 40, h: 132, ro: 4, wa: 1, top: [[-66, 66, -14, 14, 132]], li: [[0, 14, 34, 150, 1]], req: 'chim', at: [20, 238, 1], rm: 'wohn turm', tx: 'Abends knistert das Feuer. Auf dem Sims ist Platz für Deko.'},
  {g: 'moebel', t: 'b', id: 'regal', n: 'Bücherregal', a: 'das Bücherregal', p: 60, c: 'h', w: 96, d: 30, h: 188, ro: 4, wa: 1, top: [[-42, 42, -9, 9, 188]], at: [60, 15, 0], rm: 'lern wohn', tx: 'Für jede erledigte Aufgabe steht ein Buch darin.'},
  {g: 'moebel', t: 'b', id: 'desk', n: 'Schreibtisch', a: 'den Schreibtisch', p: 60, c: 'h', w: 144, d: 68, h: 77, ro: 4, wa: 1, tb: 1, top: [[-62, 62, -26, 26, 77]], at: [220, 34, 0], rm: 'lern', tx: 'Hier beginnt jede Einheit.'},
  {g: 'moebel', t: 'b', id: 'dreh', by: ['desk', -16, 50, 2], n: 'Schreibtischstuhl', a: 'den Schreibtischstuhl', p: 40, c: 't', w: 52, d: 52, h: 98, ro: 4, st: 1, at: [210, 110, 2], rm: 'lern', tx: 'Rollt leise und stützt den Rücken.'},
  {g: 'moebel', t: 'b', id: 'stuhl', by: ['esst', 1, 1, 1], n: 'Holzstuhl', a: 'den Holzstuhl', p: 20, c: 'h', w: 42, d: 44, h: 90, ro: 4, st: 1, at: [300, 200, 1], rm: 'kueche lern', tx: 'Ein einfacher Stuhl, den es auch zu viert gibt.'},
  {g: 'moebel', t: 'b', id: 'esst', n: 'Esstisch', a: 'den Esstisch', p: 50, c: 'h', w: 160, d: 90, h: 76, ro: 2, tb: 1, top: [[-70, 70, -37, 37, 76]], at: [292, 262, 0], rm: 'kueche', tx: 'Groß genug für Freunde und Lerngruppe.'},
  {g: 'moebel', t: 'b', id: 'insel', n: 'Kücheninsel', a: 'die Kücheninsel', p: 95, c: 'k', w: 176, d: 90, h: 92, ro: 4, top: [[-3, 80, -38, 38, 92]], at: [258, 206, 0], rm: 'kueche', tx: 'Ein Kochfeld und daneben viel Platz für deine Deko.'},
  {g: 'moebel', t: 'b', id: 'herd', n: 'Herd', a: 'den Herd', p: 60, c: 'k', w: 64, d: 60, h: 108, ro: 4, wa: 1, mod: 1, li: [[0, 30, 44, 54, 0]], at: [266, 30, 0], rm: 'kueche', tx: 'Im Topf köchelt schon etwas.'},
  {g: 'moebel', t: 'b', id: 'spuele', n: 'Spüle', a: 'die Spüle', p: 50, c: 'k', w: 92, d: 60, h: 91, ro: 4, wa: 1, mod: 1, top: [[16, 42, -22, 22, 91]], at: [188, 30, 0], rm: 'kueche', tx: 'Unterschrank mit Becken und Hahn. Rückt von selbst neben den Herd.'},
  {g: 'moebel', t: 'b', id: 'unter', n: 'Unterschrank', a: 'den Unterschrank', p: 35, c: 'k', w: 68, d: 60, h: 91, ro: 4, wa: 1, mod: 1, top: [[-29, 29, -23, 23, 91]], at: [108, 30, 0], rm: 'kueche', tx: 'Arbeitsfläche mit Schublade. Rückt an die anderen Küchenteile heran.'},
  {g: 'moebel', t: 'b', id: 'kuehl', n: 'Kühlschrank', a: 'den Kühlschrank', p: 60, c: 'k', w: 68, d: 62, h: 164, ro: 4, wa: 1, mod: 1, top: [[-25, 25, -21, 21, 164]], at: [40, 31, 0], rm: 'kueche', tx: 'Rund wie früher, mit Zetteln an der Tür.'},
  {g: 'moebel', t: 'b', id: 'bett', n: 'Bett', a: 'das Bett', p: 80, c: 't', w: 150, d: 206, h: 92, ro: 4, wa: 1, top: [[-60, 60, -24, 84, 55]], at: [226, 103, 0], rm: 'schlaf dach', tx: 'Weich und warm. Das Handy schläft woanders.'},
  {g: 'moebel', t: 'b', id: 'nachtt', by: ['bett himmel', 1, 0], n: 'Nachttisch', a: 'den Nachttisch', p: 25, c: 'h', w: 46, d: 38, h: 52, ro: 4, wa: 1, top: [[-16, 16, -12, 12, 52]], at: [120, 19, 0], rm: 'schlaf dach', tx: 'Für Buch und Lampe neben dem Bett.'},
  {g: 'moebel', t: 'b', id: 'schrank', n: 'Kleiderschrank', a: 'den Kleiderschrank', p: 70, c: 'h', w: 124, d: 58, h: 196, ro: 4, wa: 1, top: [[-52, 52, -20, 20, 196]], at: [29, 66, 1], rm: 'schlaf', tx: 'Zwei Türen, eine davon mit Spiegel.'},
  {g: 'moebel', t: 'b', id: 'kommode', n: 'Kommode', a: 'die Kommode', p: 45, c: 'h', w: 108, d: 46, h: 82, ro: 4, wa: 1, top: [[-46, 46, -16, 16, 82]], at: [366, 23, 0], rm: 'schlaf wohn dach', tx: 'Drei Schubladen und oben viel Platz.'},
  {g: 'moebel', t: 'b', id: 'klavier', n: 'Klavier', a: 'das Klavier', p: 150, c: 'p', w: 136, d: 58, h: 119, ro: 4, wa: 1, top: [[-58, 58, -25, -5, 119]], at: [90, 29, 0], rm: 'wohn turm', tx: 'Fünf Minuten Üben zählen auch.'},
  {g: 'moebel', t: 'b', id: 'sitz', n: 'Sitzsack', a: 'den Sitzsack', p: 30, c: 't', w: 82, d: 82, h: 56, ro: 2, cw: 66, at: [330, 250, 0], rm: 'dach lern', tx: 'Hineinfallen erlaubt.'},
  {g: 'moebel', t: 'b', id: 'korb', n: 'Hundekorb', a: 'den Hundekorb', p: 25, c: 't', w: 80, d: 80, h: 36, ro: 2, cw: 72, req: 'dog', at: [120, 330, 0], rm: 'wohn', tx: 'Kommt dein Hund ins Haus, schläft er hier.'},
  {g: 'moebel', t: 'b', id: 'kratz', n: 'Kratzbaum', a: 'den Kratzbaum', p: 40, c: 't', w: 66, d: 48, h: 172, ro: 4, wa: 1, req: 'cat', at: [386, 26, 0], rm: 'wohn', tx: 'Ist deine Katze im Haus, klettert sie ganz nach oben.'},
  {g: 'deko', t: 'r', id: 'teppich', n: 'Webteppich', a: 'den Webteppich', p: 35, c: 't', w: 230, d: 150, h: 1, ro: 2, at: [240, 170, 0], rm: 'wohn schlaf', tx: 'Mit Rauten und Fransen. Möbel stehen immer obenauf.'},
  {g: 'deko', t: 'r', id: 'rund', n: 'Runder Teppich', a: 'den runden Teppich', p: 30, c: 't', w: 176, d: 176, h: 1, at: [270, 240, 0], rm: 'dach lern turm', tx: 'Weiche Ringe in deiner Farbe.'},
  {g: 'deko', t: 'b', id: 'monst', n: 'Monstera', a: 'die Monstera', p: 30, c: 'f', w: 70, d: 70, h: 128, ro: 2, cw: 42, at: [36, 36, 0], rm: 'wohn lern turm', tx: 'Große Blätter mit Löchern, wächst wie dein Fortschritt.'},
  {g: 'deko', t: 's', id: 'pflanze', n: 'Topfpflanze', a: 'die Topfpflanze', p: 15, c: 'f', w: 26, d: 26, h: 46, rm: 'wohn kueche lern', tx: 'Passt aufs Fensterbrett.'},
  {g: 'deko', t: 's', id: 'kaktus', n: 'Kaktus', a: 'den Kaktus', p: 10, c: 'f', w: 22, d: 22, h: 40, rm: 'lern', tx: 'Verzeiht auch lange Prüfungsphasen.'},
  {g: 'deko', t: 's', id: 'vase', n: 'Blumenvase', a: 'die Blumenvase', p: 15, c: 'f', w: 26, d: 26, h: 58, rm: 'kueche wohn', tx: 'Die Blumen wechseln mit der Jahreszeit.'},
  {g: 'deko', t: 's', id: 'buch', n: 'Bücherstapel', a: 'den Bücherstapel', p: 10, w: 38, d: 28, h: 32, ro: 2, rm: 'lern schlaf', tx: 'Mit einem Apfel obendrauf.'},
  {g: 'deko', t: 's', id: 'globus', n: 'Globus', a: 'den Globus', p: 25, w: 36, d: 36, h: 54, ro: 2, rm: 'lern', tx: 'Für die Reise nach der Klausur.'},
  {g: 'deko', t: 's', id: 'tee', n: 'Teekanne', a: 'die Teekanne', p: 15, c: 'f', w: 44, d: 30, h: 30, ro: 2, rm: 'kueche wohn', tx: 'Dampft, wenn du Pause machst.'},
  {g: 'deko', t: 's', id: 'obst', n: 'Obstschale', a: 'die Obstschale', p: 10, w: 42, d: 42, h: 28, rm: 'kueche', tx: 'Äpfel, Birnen und eine Banane.'},
  {g: 'deko', t: 's', id: 'platte', n: 'Plattenspieler', a: 'den Plattenspieler', p: 35, c: 'h', w: 54, d: 42, h: 38, ro: 4, rm: 'wohn turm', tx: 'Dreht sich, solange du hinschaust.'},
  {g: 'deko', t: 'b', id: 'tanne', n: 'Weihnachtsbaum', a: 'den Weihnachtsbaum', p: 45, c: 'x', w: 104, d: 104, h: 176, ro: 2, cw: 84, li: [[0, 0, 80, 130, 0]], at: [470, 330, 0], rm: 'wohn', tx: 'Mit Lichtern, Stern und Geschenken.'},
  {g: 'deko', t: 'b', id: 'umzug', n: 'Umzugskartons', a: 'die Umzugskartons', p: 0, gift: 1, w: 88, d: 54, h: 60, ro: 4, top: [[-36, -4, -16, 16, 60]], at: [402, 110, 0], rm: '', tx: 'Vom Einzug übrig geblieben. Räum sie weg, wann du magst.'},
  {g: 'licht', t: 'b', id: 'stehl', n: 'Stehlampe', a: 'die Stehlampe', p: 35, c: 't', w: 48, d: 48, h: 166, cw: 34, li: [[0, 0, 138, 190, 0]], at: [128, 30, 0], rm: 'wohn lern', tx: 'Warmes Licht für den Abend.'},
  {g: 'licht', t: 's', id: 'tischl', n: 'Tischlampe', a: 'die Tischlampe', p: 25, c: 't', w: 36, d: 36, h: 58, li: [[0, 0, 42, 130, 0]], rm: 'schlaf lern', tx: 'Passt auf Nachttisch, Kommode und Schreibtisch.'},
  {g: 'licht', t: 'c', id: 'haenge', n: 'Hängelampe', a: 'die Hängelampe', p: 35, c: 'm', w: 66, d: 66, h: 40, li: [[0, 0, -6, 215, 0]], at: [260, 220, 0], rm: 'kueche wohn', tx: 'Ersetzt die nackte Glühbirne an der Decke.'},
  {g: 'licht', t: 'w', id: 'lkette', n: 'Lichterkette', a: 'die Lichterkette', p: 25, c: 'l', w: 216, h: 40, li: [[-56, 0, 0, 90, 0], [56, 0, 0, 90, 0]], fr: 1, at: [150, 196, 0], rm: 'dach schlaf', tx: 'Kleine Lichter in zwei Bögen.'},
  {g: 'licht', t: 's', id: 'kerzen', n: 'Kerzen', a: 'die Kerzen', p: 15, w: 40, d: 40, h: 40, li: [[0, 0, 30, 80, 1]], rm: 'wohn', tx: 'Drei Kerzen, die leise flackern.'},
  {g: 'wand', t: 'g', id: 'gard', n: 'Vorhänge', a: 'die Vorhänge', p: 25, c: 't', w: 156, h: 160, at: [0, 0], rm: 'wohn schlaf dach', tx: 'Für ein Fenster. Jedes weitere Fenster braucht eigene.'},
  {g: 'wand', t: 'w', id: 'bild', n: 'Bild', a: 'das Bild', p: 20, c: 'b', w: 72, h: 56, at: [176, 152, 0], rm: 'wohn schlaf', tx: 'Fünf Motive zum Wechseln.'},
  {g: 'wand', t: 'w', id: 'galerie', n: 'Bilderwand', a: 'die Bilderwand', p: 30, c: 'h', w: 118, h: 86, at: [176, 148, 0], rm: 'wohn turm', tx: 'Fünf kleine Rahmen, schon ausgerichtet.'},
  {g: 'wand', t: 'w', id: 'uhr', n: 'Wanduhr', a: 'die Wanduhr', p: 25, c: 'm', w: 44, h: 44, at: [120, 168, 1], rm: 'kueche lern', tx: 'Zeigt die echte Uhrzeit.'},
  {g: 'wand', t: 'w', id: 'spiegel', n: 'Spiegel', a: 'den Spiegel', p: 25, c: 'm', w: 52, h: 76, at: [384, 146, 0], rm: 'schlaf', tx: 'Oval, mit schmalem Rahmen.'},
  {g: 'wand', t: 'w', id: 'brett', n: 'Wandregal', a: 'das Wandregal', p: 15, c: 'h', w: 96, h: 14, dp: 24, top: [[-43, 43, -5, 7, 4]], at: [210, 132, 1], rm: 'kueche lern dach', tx: 'Ein Brett für Pflanzen, Bücher und Kerzen.'},
  {g: 'wand', t: 'w', id: 'hschrank', by: ['unter', 0, null], n: 'Hängeschrank', a: 'den Hängeschrank', p: 30, c: 'k', w: 68, h: 56, dp: 32, top: [[-29, 29, -8, 10, 28]], at: [108, 168, 0], rm: 'kueche', tx: 'Zwei Türen über der Arbeitsfläche.'},
  {g: 'wand', t: 'w', id: 'pinn', n: 'Pinnwand', a: 'die Pinnwand', p: 20, w: 84, h: 62, at: [90, 140, 0], rm: 'lern', tx: 'Für jede offene Aufgabe hängt ein Zettel daran, höchstens acht.'},
  {g: 'wand', t: 'w', id: 'kal', n: 'Abreißkalender', a: 'den Abreißkalender', p: 15, w: 34, h: 46, at: [300, 140, 1], rm: 'kueche lern', tx: 'Zeigt immer das heutige Datum.'},
  {g: 'wand', t: 'w', id: 'urk', n: 'Urkunde', a: 'die Urkunde', p: 20, w: 64, h: 50, at: [200, 146, 1], rm: 'lern', tx: 'Für deine längste Lernserie. Wächst sie, wächst die Zahl.'},
  {g: 'nacht', night: true, t: 's', id: 'mond', n: 'Mondlampe', a: 'die Mondlampe', p: 30, w: 38, d: 38, h: 46, li: [[0, 0, 28, 120, 2]], rm: 'schlaf', tx: 'Ein kleiner Mond auf einem Holzfuß.'},
  {g: 'nacht', night: true, t: 's', id: 'fee', n: 'Glühwürmchenglas', a: 'das Glühwürmchenglas', p: 25, w: 28, d: 28, h: 40, li: [[0, 0, 18, 70, 0]], rm: 'schlaf dach', tx: 'Im Glas tanzen drei Lichter.'},
  {g: 'nacht', night: true, t: 'w', id: 'traum', n: 'Traumfänger', a: 'den Traumfänger', p: 25, w: 38, h: 80, at: [226, 152, 0], rm: 'schlaf', tx: 'Fängt die schlechten Träume ab.'},
  {g: 'nacht', night: true, t: 's', id: 'stern', n: 'Sternenprojektor', a: 'den Sternenprojektor', p: 45, w: 34, d: 34, h: 30, li: [[0, 0, 20, 60, 2]], rm: 'schlaf dach', tx: 'Malt nachts Sterne an Wände und Boden.'},
  {g: 'nacht', night: true, t: 'b', id: 'himmel', n: 'Himmelbett', a: 'das Himmelbett', p: 80, c: 't', w: 162, d: 216, h: 196, ro: 4, wa: 1, top: [[-60, 60, -24, 84, 55]], at: [226, 108, 0], rm: 'schlaf', tx: 'Mit Vorhängen, hinter denen kein Handy klingelt.'}
];
const INM = {}; INI.forEach(it => { INM[it.id] = it; });
