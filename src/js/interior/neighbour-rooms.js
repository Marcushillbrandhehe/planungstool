// Grundriss: Die Zimmer eines Stockwerks liegen in einer Reihe. Das nächste liegt hinter der rechten Wand, das vorige vorn links, wo man von hier aus
// durch die offene Seite schaut. So liegt jedes Zimmer von überall aus an derselben Stelle. Zwischen den Stockwerken führt eine Treppe.
// Die Nachbarn sind blass und reines Bild, alle Tipps gelten dem eigenen Zimmer.
const INNB = 0.6, INNV = 0.24, INWD = 12; // Deckkraft der Nachbarzimmer, der Möbel, die von vorn ins eigene Zimmer ragen, und Dicke der Wände in cm
const inNbNah = r => inNb(r).map(n => (n && !n.up === !r.up ? n : null)); // [voriges, nächstes] auf demselben Stockwerk
const inNbAt = k => [0, k === 2 ? INT + INWD : -(INT + INWD)]; // Verschiebung: k 0 hinter der rechten Wand, 2 vorn links
const inNbG = (k, s, ex) => { const [X, Y] = inNbAt(k); return '<g class="in-nb" transform="translate(' + gn(IA * (X - Y)) + ' ' + gn(IB * (X + Y)) + ')"' + (ex || '') + '>' + s + '</g>'; };
// Kennungen in einer Zeichnung umbenennen, damit sich zwei Zimmer im selben Bild nicht stören
function inNbId(s, p) {
  const ids = new Set([...s.matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
  return s.replace(/ id="([^"]+)"/g, (m, i) => ' id="' + p + i + '"').replace(/url\(#([^)]+)\)/g, (m, i) => (ids.has(i) ? 'url(#' + p + i + ')' : m)).replace(/href="#([^"]+)"/g, (m, i) => (ids.has(i) ? 'href="#' + p + i + '"' : m));
}
// Möbel eines Nachbarn. Vom vorigen Zimmer fehlt die Wand zu uns, also auch, was daran hängt
function inNbMoebel(n, k, q) {
  const E = inEnv(n), L = inReih(E.L.concat(inSmall(E))).filter(o => !(k === 2 && o.it.t !== 's' && !o.r && ['w', 'g'].includes(o.it.t)) && !(k === 2 && o.it.t === 's' && inAnWand(n, E, o)));
  return L.map(o => '<g transform="' + inTf(o) + '">' + inDraw(o, q) + '</g>').join('') + (inBulb(E.L) ? '<g transform="translate(' + gn(iX(INBU[0], INBU[1])) + ' ' + gn(iY(...INBU)) + ')">' + iBulb(false) + '</g>' : '');
}
// Steht ein kleines Stück auf einem Wandbrett oder einer Fensterbank der rechten Wand?
const inAnWand = (n, E, o) => { const m = /^f(\d+)$/.exec(o.k), t = E.L.find(p => p.i === o.k); return m ? !n.w[+m[1]].k : !!t && t.it.t === 'w' && !t.r; };
function inNbBild(n, k, q) {
  const [X, Y] = inNbAt(k), D = INWD, H = n.h || INZ, v = k === 2;
  // Umriss in der Farbe der Umgebung, sonst schienen Bäume und Büsche durch
  const um = iPo([X - D, Y + INT, -D], [X - D, Y + INT, H], ...(n.g ? [[X - D, Y + INT / 2, n.g]] : []), [X - D, Y - D, H], ...(v ? [[X, Y - D, H], [X, Y - D, 0], [X + INL, Y - D, 0]] : [[X + INL, Y - D, H]]), [X + INL, Y - D, -D], [X + INL, Y + INT, -D]);
  return [um, inNbG(k, inNbId(inShell(n, q, v ? 2 : 1) + inNbMoebel(n, k, q), 'nb' + k + n.id + '-'), gO(INNB))];
}
function inNachbarn(r, q) {
  const N = inNbNah(r), l = [[0, N[1]], [2, N[0]]].filter(e => e[1]).map(([k, n]) => inNbBild(n, k, q)), Y = INT + INWD;
  return (N[0] && !r.up ? gP(iPo([-INWD, Y + INT, -INWD], [INL, Y + INT, -INWD], [INL, Y, -INWD], [INL + 46, Y + 10, -INWD], [INL + 34, Y + INT + 30, -INWD], [20, Y + INT + 34, -INWD]), '#1d1420', gO(0.08)) : '') + l.map(e => gP(e[0], r.up ? 'url(#hg-ium)' : INGRAS[q.se][q.win ? 0 : 1])).join('') + l.map(e => e[1]).join('');
}
// Vor dem Zimmer: die Wand zum vorigen, unten abgeschnitten, mit einer Lücke als Tür, dazu ganz blass die Möbel, die von dort ins Bild ragen
function inVorn(r, q) {
  if (!inNb(r)[0]) return ''; const n = inNbNah(r)[0], a = INDO.p[2] - INDO.w / 2, z = INDO.p[2] + INDO.w / 2, D = INWD, h = 13, T = INT, H = r.h || INZ;
  const box = (x0, x1) => gP(iPo([x0, T + D, -D], [x1, T + D, -D], [x1, T + D, h], [x0, T + D, h]), '#e2d9c6') + gP(iPo([x1, T, -D], [x1, T + D, -D], [x1, T + D, h], [x1, T, h]), '#cbbfa8') + gP(iPo([x0, T, h], [x1, T, h], [x1, T + D, h], [x0, T + D, h]), '#fdf9f0', ' stroke="#d3c9b6" stroke-width=".8"');
  const s = n ? '<defs><clipPath id="hg-ivc-' + r.id + '"><path d="' + iPo([-D, T, 0], [-D, T, inHt(r, 1, T)], ...(r.g ? [[-D, T / 2, r.g]] : []), [-D, -D, H], [INL, -D, H], [INL, -D, 0], [INL, T, 0]) + '"/></clipPath></defs><g clip-path="url(#hg-ivc-' + r.id + ')">' + inNbG(2, inNbId(inNbMoebel(n, 2, q), 'nv' + n.id + '-'), gO(INNV)) + '</g>' : '';
  return s + gP(iPo([a, T, 0], [z, T, 0], [z, T + D, 0], [a, T + D, 0]), '#c79a62') + gP(iPo([a, T + D, 0], [z, T + D, 0], [z, T + D, -D], [a, T + D, -D]), '#a97c4f') + box(-D, a) + box(z, INL);
}
// Wovon das Bild der Nachbarn abhängt: Ändert sich etwas daran, wird es neu gezeichnet
const inNbKey = (r, st) => inNb(r).map(n => (n ? [n.id, S.hm.w[n.id], S.hm.f[n.id], inPl(n.id)] : '')).concat(st.n, st.open, st.best, st.day);
