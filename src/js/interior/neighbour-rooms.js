// Nachbarzimmer: Hinter den Wänden stehen blass die Zimmer, in die die Türen führen. Reines Bild, alle Tipps gelten dem eigenen Zimmer.
const INNB = 0.6, INWD = 12; // Deckkraft der Nachbarzimmer, Dicke der Wände in cm
// Verschiebung eines Nachbarn: k 1 hinter der linken Wand (voriges Zimmer), 0 hinter der rechten (nächstes)
const inNbAt = k => (k ? [-(INL + INWD), 0] : [0, -(INT + INWD)]);
// Kennungen in einer Zeichnung umbenennen, damit sich zwei Zimmer im selben Bild nicht stören
function inNbId(s, p) {
  const ids = new Set([...s.matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
  return s.replace(/ id="([^"]+)"/g, (m, i) => ' id="' + p + i + '"').replace(/url\(#([^)]+)\)/g, (m, i) => (ids.has(i) ? 'url(#' + p + i + ')' : m)).replace(/href="#([^"]+)"/g, (m, i) => (ids.has(i) ? 'href="#' + p + i + '"' : m));
}
function inNbBild(n, k, q) {
  const E = inEnv(n), L = inReih(E.L.concat(inSmall(E))), [X, Y] = inNbAt(k), D = INWD, H = n.h || INZ;
  const s = inShell(n, q, true) + L.map(o => '<g transform="' + inTf(o) + '">' + inDraw(o, q) + '</g>').join('') + (inBulb(L) ? '<g transform="translate(' + gn(iX(INBU[0], INBU[1])) + ' ' + gn(iY(...INBU)) + ')">' + iBulb(false) + '</g>' : '');
  // Umriss in der Farbe der Umgebung, sonst schienen Bäume und Büsche durch
  const um = iPo([X - D, Y + INT, -D], [X - D, Y + INT, H], ...(n.g ? [[X - D, Y + INT / 2, n.g]] : []), [X - D, Y - D, H], [X + INL, Y - D, H], [X + INL, Y - D, -D], [X + INL, Y + INT, -D]);
  return [um, '<g class="in-nb" opacity="' + INNB + '" transform="translate(' + gn(IA * (X - Y)) + ' ' + gn(IB * (X + Y)) + ')">' + inNbId(s, 'nb' + k + '-') + '</g>'];
}
function inNachbarn(r, q) {
  const l = [1, 0].map(k => [k, inNb(r)[k ? 0 : 1]]).filter(e => e[1]).map(([k, n]) => inNbBild(n, k, q));
  return l.map(e => gP(e[0], r.up ? 'url(#hg-ium)' : INGRAS[q.se][q.win ? 0 : 1])).join('') + l.map(e => e[1]).join('');
}
// Wovon das Bild der Nachbarn abhängt: Ändert sich etwas daran, wird es neu gezeichnet
const inNbKey = (r, st) => inNb(r).map(n => (n ? [n.id, S.hm.w[n.id], S.hm.f[n.id], inPl(n.id)] : '')).concat(st.n, st.open, st.best, st.day);
