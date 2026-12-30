// Grundriss: Unten liegen vier Zimmer im Viereck, vorn an der Straße Wohnzimmer und Schlafzimmer, dahinter Lernzimmer und Küche. Zwischen vorn und hinten
// läuft ein Flur mit der Treppe. Oben liegt das Dachzimmer über dem Wohnzimmer und das Turmzimmer über dem Schlafzimmer. Von überall aus liegt so jedes Zimmer
// an derselben Stelle. Die anderen sind blass und reines Bild. Zu sehen sind ihre Außenwände, innen sind die Wände wie in einem Plan unten abgeschnitten.
const INNB = 0.6, INNV = 0.24, INWD = 12, INFL = 110, INLO = 13; // Deckkraft der anderen Zimmer und ihrer Möbel vor dem eigenen, Dicke der Wände, Breite des Flurs, Höhe der abgeschnittenen Wände in cm
const INHP = {wohn: [0, 0], lern: [1, 0], kueche: [1, 1], schlaf: [0, 1], dach: [0, 0], turm: [0, 1]}, inPX = gx => (gx ? inRL(0) + 2 * INWD + INFL : 0), inPY = gy => (gy ? inCT(0) + INWD : 0); // Platz im Raster: von vorn nach hinten, von links nach rechts
const inEt = (a, b) => !a.up === !b.up, inNbNah = r => INROOM.filter(n => n !== r && inEt(n, r) && inRoomOk(n)); // die anderen Zimmer auf demselben Stockwerk
const inNbAt = (r, n) => [inPX(INHP[n.id][0]) - inPX(INHP[r.id][0]), inPY(INHP[n.id][1]) - inPY(INHP[r.id][1])];
const inRauf = r => [r].concat(inNbNah(r)); // alle Zimmer des Stockwerks
// Umriss des Hauses auf diesem Stockwerk, vom Zimmer r aus gemessen: X von, bis, Y von, bis
function inHaus(r) { const [a, b] = INHP[r.id], l = inRauf(r).map(n => INHP[n.id]), x = l.map(p => p[0]), y = l.map(p => p[1]); const X = Math.max(...x), Y = Math.max(...y); return [-inPX(a) - INWD, inPX(X) - inPX(a) + inRL(X) + (X ? 0 : 2 * INWD + INFL), inPY(Math.min(...y)) - inPY(b) - INWD, inPY(Y) - inPY(b) + inCT(Y)]; }
// Außenwände eines Zimmers: 0 rechts, 1 links
const inAussen = n => [1, 0].filter(k => (k ? !INHP[n.id][0] : !inNbNah(n).some(m => INHP[m.id][0] === INHP[n.id][0] && INHP[m.id][1] === INHP[n.id][1] - 1)));
// Türen je Zimmer: k Seite (0 rechte Wand, 1 linke Wand, 2 vorn links offen, 3 vorn rechts offen), p Abstand von der Ecke, zu das Zimmer dahinter ('' ist draußen), tr über die Treppe
const INTU = {
  wohn: [[1, 382, ''], [2, 462, 'schlaf'], [3, 382, 'lern'], [3, 70, 'dach', 1]], lern: [[1, 382, 'wohn'], [2, 462, 'kueche']], kueche: [[0, 462, 'lern'], [1, 382, 'schlaf']],
  schlaf: [[0, 462, 'wohn'], [3, 382, 'kueche']], dach: [[2, 462, 'turm'], [3, 70, 'wohn', 1]], turm: [[0, 462, 'dach']]
};
function inTu(r) {
  const M = inMas(r); return INTU[r.id].filter(t => !t[2] || inRoomOk(INR[t[2]])).map(t => ({k: t[0], p: t[1] === 462 ? M[0] - 58 : t[1] === 382 ? M[1] - 58 : t[1], zu: t[2], tr: t[3]}));
}
// Das nächste Zimmer auf dem kürzesten Weg von a nach b, b '' ist draußen
function inWeg(a, b) {
  const v = {[a]: null}, q = [a]; if (a === b) return b;
  while (q.length) { const x = q.shift(); for (const t of inTu(INR[x])) { if (t.zu in v) continue; v[t.zu] = x; if (t.zu === b) { let n = b; while (v[n] !== a) n = v[n]; return n; } if (t.zu) q.push(t.zu); } } return null;
}
const inNbG = (r, n, s, ex) => { const [X, Y] = inNbAt(r, n); return '<g class="in-nb" transform="translate(' + gn(IA * (X - Y)) + ' ' + gn(IB * (X + Y)) + ')"' + (ex || '') + '>' + s + '</g>'; };
// Kennungen in einer Zeichnung umbenennen, damit sich zwei Zimmer im selben Bild nicht stören
function inNbId(s, p) {
  const ids = new Set([...s.matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
  return s.replace(/ id="([^"]+)"/g, (m, i) => ' id="' + p + i + '"').replace(/url\(#([^)]+)\)/g, (m, i) => (ids.has(i) ? 'url(#' + p + i + ')' : m)).replace(/href="#([^"]+)"/g, (m, i) => (ids.has(i) ? 'href="#' + p + i + '"' : m));
}
// Möbel eines anderen Zimmers. An abgeschnittenen Wänden fehlt, was daran hängt
function inNbMoebel(n, q) {
  const E = inEnv(n), A = inAussen(n), L = inReih(E.L.concat(inSmall(E))).filter(o => { const k = o.it.t === 's' ? inAnWand(n, E, o) : ['w', 'g'].includes(o.it.t) ? o.r : null; return k == null || A.includes(k); });
  return L.map(o => '<g transform="' + inTf(o) + '">' + inDraw(o, q) + '</g>').join('') + (inBulb(E.L) ? '<g transform="translate(' + gn(iX(INBU[0], INBU[1])) + ' ' + gn(iY(...INBU)) + ')">' + iBulb(false) + '</g>' : '');
}
// An welcher Wand ein kleines Stück auf einem Wandbrett oder einer Fensterbank steht, sonst null
const inAnWand = (n, E, o) => { const m = /^f(\d+)$/.exec(o.k), t = E.L.find(p => p.i === o.k); return m ? n.w[+m[1]].k : t && t.it.t === 'w' ? t.r : null; };
// Abgeschnittene Wand als flacher Kasten
const inKast = (x0, x1, y0, y1, u) => gP(iPo([x0, y1, u || 0], [x1, y1, u || 0], [x1, y1, INLO], [x0, y1, INLO]), '#e2d9c6') + gP(iPo([x1, y0, u || 0], [x1, y1, u || 0], [x1, y1, INLO], [x1, y0, INLO]), '#cbbfa8') + gP(iPo([x0, y0, INLO], [x1, y0, INLO], [x1, y1, INLO], [x0, y1, INLO]), '#fdf9f0', ' stroke="#d3c9b6" stroke-width=".8"');
const inFlaech = (x0, x1, y0, y1, f, ex) => gP(iPo([x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]), f, ex);
// Wand mit Lücken: v bis z entlang der Wand, L die Mitten der Lücken, qu: läuft sie quer, also entlang Y
function inLueck(v, z, L, a, qu, u) {
  const w = INDO.w / 2, G = L.slice().sort((p, q) => p - q), K = (p, q) => (qu ? inKast(a, a + INWD, p, q, u) : inKast(p, q, a, a + INWD, u)); let s = '', x = v;
  G.forEach(g => { s += qu ? inFlaech(a, a + INWD, g - w, g + w, '#c79a62') : inFlaech(g - w, g + w, a, a + INWD, '#c79a62'); }); G.forEach(g => { s += K(x, g - w); x = g + w; }); return s + K(x, z);
}
// Der Flur mit der Treppe. Unten beginnen die Stufen, oben ist es die Öffnung im Boden, durch die man hinuntergeht. x y Ecke des Hauses
function inFlur(r) {
  const [, , y0, y1] = inHaus(r), x = inRL(0) + INWD - inPX(INHP[r.id][0]), z = x + INFL, h = inRauf(r).reduce((m, n) => Math.max(m, inHh(n)), 0), yh = y0 + INWD; let s = inFlaech(x, z, yh, y1, '#d9b98c'), d = '';
  for (let a = x + 22; a < z; a += 22) d += 'M' + iP(a, yh, 0) + 'L' + iP(a, y1, 0); s += gL(d, '#b08a5a', 0.9, gO(0.6)) + inFlaech(x, z, yh, yh + 46, '#1d1420', gO(0.1));
  s += gP(iPo([x - INWD, yh, 0], [z + INWD, yh, 0], [z + INWD, yh, h], [x - INWD, yh, h]), '#f4ecdc') + gP(iPo([x - INWD, yh, 0], [z + INWD, yh, 0], [z + INWD, yh, 10], [x - INWD, yh, 10]), '#fffdf8') + gP(iPo([x - INWD, yh, h], [z + INWD, yh, h], [z + INWD, y0, h], [x - INWD, y0, h]), '#fdf9f0');
  if (r.up) s += gP(iPo([z, yh, 0], [z, y1, 0], [z, y1, -INWD], [z, yh, -INWD]), '#bba98b') + gP(iPo([x - INWD, y1, 0], [z, y1, 0], [z, y1, -INWD], [x - INWD, y1, -INWD]), '#d8c9ae');
  return s + inTreppe(r, x, yh);
}
function inTreppe(r, x, y) {
  const a = x + 8, b = x + INFL - 8, n = 9, t = 25, v = y + 118; let s = '';
  if (!r.up) for (let i = 3; i >= 0; i--) { const h = 19 * (i + 1), p = v + i * t; s = gP(iPo([a, p, h - 19], [b, p, h - 19], [b, p, h], [a, p, h]), '#f1e8d6') + gP(iPo([b, p, 0], [b, p + t, 0], [b, p + t, h], [b, p, h]), '#cdbb9c') + gP(iPo([a, p, h], [b, p, h], [b, p + t, h], [a, p + t, h]), '#c08d57', ' stroke="#94683c" stroke-width=".8"') + (i === 3 ? gP(iPo([a, p + t, 0], [b, p + t, 0], [b, p + t, h], [a, p + t, h]), '#e2d9c6') : '') + s; }
  else { s = inFlaech(a, b, v, v + n * t, '#4a372a'); for (let i = 0; i < n; i++) s += inFlaech(a + 3, b - 3, v + i * t + 2, v + i * t + t - 2, shade('#c08d57', 0.95 - i * 0.075)); s += gL('M' + iP(a, v, 34) + 'L' + iP(a, v + n * t, 34) + 'M' + iP(a, v, 0) + 'V' + gn(iY(a, v, 34)) + 'M' + iP(a, v + n * t, 0) + 'V' + gn(iY(a, v + n * t, 34)) + 'M' + iP(a, v + n * t / 2, 0) + 'V' + gn(iY(a, v + n * t / 2, 34)), '#fffdf8', 3); }
  return s;
}
// Alle abgeschnittenen Innenwände des Stockwerks: zwischen links und rechts, und beiderseits des Flurs
function inInnen(r) {
  const [a, b] = INHP[r.id], N = inRauf(r), X = x => inPX(x) - inPX(a), Y = y => inPY(y) - inPY(b); let s = '';
  const lk = (n, k) => inTu(n).filter(t => t.k === k).map(t => t.p);
  N.forEach(n => { const [x, y] = INHP[n.id]; if (N.some(m => INHP[m.id][0] === x && INHP[m.id][1] === y + 1)) s += inLueck(X(x), X(x) + inRL(x), lk(n, 2), Y(y) + inCT(y)); });
  [0, 1].forEach(x => { const R = N.filter(n => INHP[n.id][0] === x).sort((p, q) => INHP[p.id][1] - INHP[q.id][1]); if (R.length) s += inLueck(Y(INHP[R[0].id][1]), Y(INHP[R[R.length - 1].id][1]) + inCT(INHP[R[R.length - 1].id][1]), R.flatMap(n => lk(n, x ? 1 : 3).map(p => p + Y(INHP[n.id][1]))), x ? X(1) - INWD : inRL(0) + X(0), true); });
  return s;
}
function inNachbarn(r, q) {
  const N = inNbNah(r).sort((a, b) => INHP[a.id][0] + INHP[a.id][1] - INHP[b.id][0] - INHP[b.id][1]), [x0, x1, y0, y1] = inHaus(r), D = INWD, F = r.up ? '#edf3f6' : INGRAS[q.se][q.win ? 0 : 1];
  // Umriss in der Farbe der Umgebung, sonst schienen Bäume und Büsche durch
  const um = gP(iPo([x0, y0, -D], [x1, y0, -D], [x1, y1, -D], [x0, y1, -D]), F) + N.map(n => { const [X, Y] = inNbAt(r, n), A = inAussen(n), O = k => inProf(n, k), [L, T] = inMas(n); return (A.includes(1) ? gP(iPo([X - D, Y + T, -D], ...O(1).slice().reverse().map(p => [X - D, Y + (p[0] || -D), p[1]]), [X, Y, -D]), F) : '') + (A.includes(0) ? gP(iPo([X - D, Y - D, -D], ...O(0).map(p => [X + (p[0] || -D), Y - D, p[1]]), [X + L, Y - D, -D]), F) : ''); }).join('');
  const sch = r.up ? '' : gP(iPo([x0, y1, -D], [x1, y1, -D], [x1, y0, -D], [x1 + 46, y0 + 22, -D], [x1 + 34, y1 + 30, -D], [x0 + 32, y1 + 34, -D]), '#1d1420', gO(0.12));
  const pl = gP(iPo([x0, y1, 0], [x1, y1, 0], [x1, y1, -D], [x0, y1, -D]), '#d8c9ae') + gP(iPo([x1, y1, 0], [x1, y0, 0], [x1, y0, -D], [x1, y1, -D]), '#bba98b');
  const hr = N.map(n => inNbG(r, n, inNbId(inFuer(n, () => inShell(n, q, inAussen(n))), 'nb' + n.id + '-'))).join(''), mo = N.map(n => inNbG(r, n, inNbId(inNbMoebel(n, q), 'nm' + n.id + '-'))).join('');
  return sch + um + '<g' + gO(INNB) + '>' + (r.up ? '' : pl) + hr + inFlur(r) + inInnen(r) + mo + '</g>';
}
// Vor dem Zimmer: die Wände zu den Zimmern davor, unten abgeschnitten, mit Lücken als Tür, dazu ganz blass die Möbel, die von dort ins Bild ragen
function inVorn(r, q) {
  const [gx, gy] = INHP[r.id], T = inTu(r), V = inNbNah(r).filter(n => INHP[n.id][0] >= gx && INHP[n.id][1] >= gy), D = INWD, li = T.some(t => t.k === 2), re = !gx, id = 'hg-ivc-' + r.id; if (!li && !re) return '';
  const s = '<defs><clipPath id="' + id + '"><path d="' + iPo([-D, INT, 0], ...inProf(r, 1).slice().reverse().map(p => [-D, p[0] || -D, p[1]]), ...inProf(r, 0).slice(1).map(p => [p[0], -D, p[1]]), [INL, -D, 0], [INL, INT, 0]) + '"/></clipPath></defs><g clip-path="url(#' + id + ')"' + gO(INNV) + '>' + (re && !gy && !r.up ? inTreppe(r, INL + D, 0) : '') + V.map(n => inNbG(r, n, inNbId(inNbMoebel(n, q), 'nv' + n.id + '-'))).join('') + '</g>';
  const p = k => T.filter(t => t.k === k).map(t => t.p), u = -D;
  return s + (li ? inLueck(gx ? 0 : -D, INL, p(2), INT, false, u) : '') + (re ? inLueck(gy ? 0 : -D, INT + (li ? D : 0), p(3), INL, true, u) : '');
}
// Wovon das Bild der anderen Zimmer abhängt: Ändert sich etwas daran, wird es neu gezeichnet
const inNbKey = (r, st) => inNbNah(r).map(n => [n.id, S.hm.w[n.id], S.hm.f[n.id], inPl(n.id)]).concat(grKey(), st.n, st.open, st.best, st.day, inTu(r).length);
