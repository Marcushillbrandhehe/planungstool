// --- Hausblock (2026-12-30): Alle Teile des Hauses sind an einem Musterhaus gezeichnet. Vorderwand von x 233 bis 645, Traufe 212, First 112, Boden 326,
// die Giebelseite reicht 95 nach links hinten. Ein Block legt diese Zeichnung an ein Haus mit anderen Maßen: x0 x1 Ecken der Vorderwand, d Tiefe, e Traufe, f First, o Überstand am Giebel, or Überstand rechts, wenn dort ein Turm steht.
// Links und rechts bleibt jeder Punkt an seiner Hausecke, dazwischen wird das Haus kürzer oder länger. v Vorderseite und First, s Giebelwand, k Dachkante und Untersicht.
// Jede nimmt einen Pfad mit großen Buchstaben oder eine Liste von Punkten. Kleine Buchstaben und Zahlen dahinter bleiben, wie sie sind
const HBE = 0.1474; // so stark steigt die Seitenwand nach hinten an
const hbZahl = /-?(?:\d+\.?\d*|\.\d+)/g;
function hbWeg(d, X, Y) {
  let x = 0, y = 0; return d.replace(/([a-zA-Z])([^a-zA-Z]*)/g, (t, c, z) => {
    const n = (z.match(hbZahl) || []).map(Number), m = n.length;
    if (c === 'Z' || c === 'z') return c;
    if (c === 'H') { x = n[m - 1]; return c + n.map(v => gn(X(v))).join(' '); }
    if (c === 'V') { y = n[m - 1]; return c + n.map(v => gn(Y(x, v))).join(' '); }
    if (c === c.toUpperCase()) { x = n[m - 2]; y = n[m - 1]; return c + n.map((v, i) => gn(i % 2 ? Y(n[i - 1], v) : X(v))).join(' '); }
    if (c === 'h') n.forEach(v => { x += v; }); else if (c === 'v') n.forEach(v => { y += v; }); else { const g = {q: 4, s: 4, c: 6, a: 7}[c] || 2; for (let i = g - 1; i < m; i += g) { x += n[i - 1]; y += n[i]; } }
    return t;
  });
}
function hbNeu(o) {
  const b = Object.assign({x0: 233, x1: 645, d: 95, e: 212, f: 112}, o), s = b.d / 95, hv = (b.e - b.f) / 100, hs = (b.e - b.f - 7 * s) / 93;
  const Xw = x => (x < 439 ? b.x0 + (x - 233) * s : b.x1 + (x - 645) * s), ue = b.o == null ? 0 : 14 * s - b.o, ur = b.or == null ? 0 : b.or - 17 * s, X = x => Xw(x) + (x < 439 ? ue : ur), Y = y => (y < 212 ? b.e - (212 - y) * hv : y < 272 ? b.e + y - 212 : y);
  // Was unter der Mitte der Wand liegt, zählt vom Boden aus, der Rest von der Traufe. Punkte der Seite liegen t weit hinten und dadurch höher. o ist der Überstand, um den das Dach links vor der Wand liegt
  const S = o => (x, y) => { if (o && y < 112.6) return Y(y); const r = 14 * Math.max(0, 233 - o - x) / 95, H = 212 - r - y; return (H < -60 ? 212 : b.e) - r * s - (H > 0 ? H * hs : H); };
  const art = (f, Z) => a => (typeof a === 'string' ? hbWeg(a, Z || X, f) : a.map(p => [(Z || X)(p[0]), f(p[0], p[1])]));
  return Object.assign(b, {sk: s, h: hv, w: b.x1 - b.x0, X, Y, v: art((x, y) => Y(y)), s: art(S(0), Xw), k: art(S(14))});
}
// Ein flaches Bild in der Seitenwand: u Abstand von der Hausecke nach hinten, 0|0 liegt an der Traufe
const hbSeit = (b, u, s, kx, ky, y) => '<g transform="matrix(' + gn4(kx || 1) + ' ' + gn4((kx || 1) * HBE) + ' 0 ' + gn4(ky || 1) + ' ' + gn(b.x0 - u) + ' ' + gn(b.e + (y || 0) - u * HBE) + ')">' + s + '</g>';
const hbAn = (x, y, s, kx, ky) => '<g transform="translate(' + gn(x) + ' ' + gn(y) + ')' + (kx && (kx !== 1 || (ky || kx) !== 1) ? ' scale(' + gn4(kx) + (ky && ky !== kx ? ' ' + gn4(ky) : '') + ')' : '') + '">' + s + '</g>';
const gn4 = v => String(Math.round(v * 1e4) / 1e4);
