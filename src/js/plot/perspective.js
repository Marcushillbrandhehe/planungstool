// --- Räumliche Zeichnung für das Haus am Anfang (2026-12-31): Alles steht in Metern im Raum und wird mit einer Kamera ins Bild gerechnet, so laufen Wände, Dach, Balkon, Rasen und Hecke auf dieselben Fluchtpunkte zu.
// X läuft an der Vorderwand nach rechts, Y nach hinten, Z nach oben. th Drehung des Hauses, D Abstand der Kamera, k Bildpunkte je Meter an der Hausecke, H Augenhöhe, ox Bildmitte, xo was dort steht, oy Boden an der Hausecke
const PVB = {schraeg: {th: 19, D: 27, k: 32, H: 3.3, ox: 320, xo: 2.2, oy: 347}, gerade: {th: 0, D: 27, k: 30.4, H: 3.3, ox: 400, xo: 5.15, oy: 343}};
function pvKam(o) {
  const c = Math.cos(o.th * Math.PI / 180), s = Math.sin(o.th * Math.PI / 180), hy = o.oy - o.k * o.H, t = y => o.k / Math.max(0.2, 1 + y / o.D), cam = (X, Y) => [X * c - Y * s, X * s + Y * c], pc = (x, y, z) => [o.ox + (x - o.xo) * t(y), hy - (z - o.H) * t(y)];
  // KX KY: wo die Kamera im Raum des Hauses steht. tz: Bildpunkte je Meter an einer Stelle
  return Object.assign({}, o, {hy, cam, pc, P: (X, Y, Z) => pc(...cam(X, Y), Z), tz: (X, Y) => t(cam(X, Y)[1]), tk: t, KX: o.xo * c - o.D * s, KY: -o.xo * s - o.D * c});
}
const pvS = p => gn(p[0]) + ' ' + gn(p[1]), pvF = l => 'M' + l.map(pvS).join('L') + 'Z', pvZ = l => 'M' + l.map(pvS).join('L');
// Ein Pfad in großen Buchstaben aus M, L, C, Q und Z. Bögen werden zu Kurven, f rechnet jeden Punkt um
function pvPfad(d, f) {
  let x = 0, y = 0, sx = 0, sy = 0, lx = 0, ly = 0, v = '', o = ''; const p = (a, b) => pvS(f(a, b)), teil = (l, g) => { let s = ''; const n = Math.min(12, Math.max(2, Math.ceil(Math.hypot(l[l.length - 2] - l[0], l[l.length - 1] - l[1]) / 5))); for (let i = 1; i <= n; i++) s += 'L' + p(...g(i / n, 1 - i / n)); return s; };
  // Kurven: f.fein teilt sie in kurze Stücke, das braucht der runde Turm
  const cu = (...l) => (f.fein ? teil([x, y, ...l], (t, u) => [0, 1].map(k => u * u * u * [x, y][k] + 3 * u * u * t * l[k] + 3 * u * t * t * l[2 + k] + t * t * t * l[4 + k])) : 'C' + p(l[0], l[1]) + ' ' + p(l[2], l[3]) + ' ' + p(l[4], l[5])), qu = (...l) => (f.fein ? teil([x, y, ...l], (t, u) => [0, 1].map(k => u * u * [x, y][k] + 2 * u * t * l[k] + t * t * l[2 + k])) : 'Q' + p(l[0], l[1]) + ' ' + p(l[2], l[3]));
  d.replace(/([a-zA-Z])([^a-zA-Z]*)/g, (t, c, z) => {
    const C = c.toUpperCase(), r = c !== C, m = {M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0}[C];
    if (C === 'Z') { o += 'Z'; x = sx; y = sy; v = C; return ''; }
    const n = C === 'A' ? pvBogZ(z) : (z.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || []).map(Number);
    for (let i = 0; i + m <= n.length; i += m) {
      const a = n.slice(i, i + m), X = j => a[j] + (r ? x : 0), Y = j => a[j] + (r ? y : 0);
      if (C === 'M') { x = X(0); y = Y(1); if (!i) { sx = x; sy = y; } o += (i ? 'L' : 'M') + p(x, y); }
      else if (C === 'L') { x = X(0); y = Y(1); o += 'L' + p(x, y); }
      else if (C === 'H') { x = X(0); o += 'L' + p(x, y); }
      else if (C === 'V') { y = Y(0); o += 'L' + p(x, y); }
      else if (C === 'C') { lx = X(2); ly = Y(3); o += cu(X(0), Y(1), lx, ly, X(4), Y(5)); const e = X(4), g = Y(5); x = e; y = g; }
      else if (C === 'S') { const u = v === 'C' || v === 'S' ? [2 * x - lx, 2 * y - ly] : [x, y]; lx = X(0); ly = Y(1); o += cu(...u, lx, ly, X(2), Y(3)); const e = X(2), g = Y(3); x = e; y = g; }
      else if (C === 'Q') { lx = X(0); ly = Y(1); o += qu(lx, ly, X(2), Y(3)); const e = X(2), g = Y(3); x = e; y = g; }
      else if (C === 'T') { const u = v === 'Q' || v === 'T' ? [2 * x - lx, 2 * y - ly] : [x, y]; lx = u[0]; ly = u[1]; const e = X(0), g = Y(1); o += qu(lx, ly, e, g); x = e; y = g; }
      else { const e = X(5), g = Y(6); pvBogen(x, y, a[0], a[1], a[2], a[3], a[4], e, g).forEach(k => { o += cu(...k); x = k[4]; y = k[5]; }); x = e; y = g; }
      v = C;
    }
    return '';
  });
  return o;
}
// Zahlen eines Bogens: die beiden Schalter dürfen ohne Abstand stehen
const pvBogZ = z => { const o = [], re = /\s*,?\s*(-?(?:\d+\.?\d*|\.\d+))/y, fl = /\s*,?\s*([01])/y; let i = 0, n = 0; for (;;) { const r = n % 7 === 3 || n % 7 === 4 ? fl : re; r.lastIndex = i; const m = r.exec(z); if (!m) return o; o.push(+m[1]); i = r.lastIndex; n++; } };
function pvBogen(x0, y0, rx, ry, w, gr, sw, x1, y1) {
  if (!rx || !ry || (x0 === x1 && y0 === y1)) return [[x0, y0, x1, y1, x1, y1]]; const a = w * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), dx = (x0 - x1) / 2, dy = (y0 - y1) / 2, u = c * dx + s * dy, v = c * dy - s * dx, l = u * u / rx / rx + v * v / ry / ry; rx = Math.abs(rx); ry = Math.abs(ry); if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
  const q = Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * v * v - ry * ry * u * u) / (rx * rx * v * v + ry * ry * u * u))) * (gr === sw ? -1 : 1), cu = q * rx * v / ry, cv = -q * ry * u / rx, cx = c * cu - s * cv + (x0 + x1) / 2, cy = s * cu + c * cv + (y0 + y1) / 2, t0 = Math.atan2((v - cv) / ry, (u - cu) / rx); let dt = Math.atan2((-v - cv) / ry, (-u - cu) / rx) - t0; if (sw && dt < 0) dt += 2 * Math.PI; if (!sw && dt > 0) dt -= 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(dt) / 1.6)), h = dt / n, k = 4 / 3 * Math.tan(h / 4), E = (t, d) => { const X = rx * (Math.cos(t) - d * Math.sin(t)), Y = ry * (Math.sin(t) + d * Math.cos(t)); return [cx + c * X - s * Y, cy + s * X + c * Y]; };
  return [...Array(n)].map((_, i) => { const a = t0 + i * h; return [...E(a, k), ...E(a + h, -k), ...E(a + h, 0)]; });
}
// Eine flache Zeichnung auf eine Fläche im Raum legen: M macht aus einem Punkt der Zeichnung einen Punkt im Bild
// mu: Muster, die der Fläche folgen sollen, als {id: [hin, zurück, Stücke]}. hin führt einen Punkt der Zeichnung in die Ebene des Musters, zurück von dort ins Bild. Was nicht zu rechnen ist (NaN), fällt weg
let pvNr = 0;
function pvBild(t, M, mu) {
  const mal = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]], St = [[1, 0, 0, 1, 0, 0]];
  const lies = s => { let m = [1, 0, 0, 1, 0, 0]; s.replace(/(\w+)\(([^)]*)\)/g, (z, f, w) => { const n = (w.match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number); if (f === 'matrix') m = mal(m, n); else if (f === 'translate') m = mal(m, [1, 0, 0, 1, n[0], n[1] || 0]); else if (f === 'scale') m = mal(m, [n[0], 0, 0, n.length > 1 ? n[1] : n[0], 0, 0]); else if (f === 'rotate') { const a = n[0] * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), x = n[1] || 0, y = n[2] || 0; m = mal(m, [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]); } return ''; }); return m; };
  const at = (s, n) => { const m = new RegExp('(?:^| )' + n + '="([^"]*)"').exec(s); return m ? m[1] : null; }, rest = (s, l) => s.replace(new RegExp(' (?:' + l + ')="[^"]*"', 'g'), '');
  const klar = d => !/NaN|undefined/.test(d);
  return t.replace(/<(\/?)(\w+)([^>]*?)(\/?)>/g, (z, zu, n, a, le) => {
    if (n === 'g') { if (zu) { St.pop(); return z; } const m = at(a, 'transform'); St.push(m ? mal(St[St.length - 1], lies(m)) : St[St.length - 1]); return '<g' + rest(a, 'transform') + '>'; }
    if (!['path', 'rect', 'circle', 'ellipse'].includes(n) || zu) return z;
    let m = St[St.length - 1]; const e = at(a, 'transform'); if (e) m = mal(m, lies(e)); const f = (x, y) => M(m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]), fe = f.fein = M.fein, N = k => +(at(a, k) || 0); let d;
    if (n === 'path') d = at(a, 'd'); else if (n === 'rect') { const x = N('x'), y = N('y'), w = N('width'), h = N('height'), r = Math.min(N('rx'), w / 2, h / 2); d = r > 0.6 ? 'M' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + r) + 'V' + (y + h - r) + 'Q' + (x + w) + ' ' + (y + h) + ' ' + (x + w - r) + ' ' + (y + h) + 'H' + (x + r) + 'Q' + x + ' ' + (y + h) + ' ' + x + ' ' + (y + h - r) + 'V' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'Z' : 'M' + x + ' ' + y + 'H' + (x + w) + 'V' + (y + h) + 'H' + x + 'Z'; }
    else { const x = N('cx'), y = N('cy'), rx = n === 'circle' ? N('r') : N('rx'), ry = n === 'circle' ? rx : N('ry'); d = 'M' + (x - rx) + ' ' + y + 'A' + rx + ' ' + ry + ' 0 0 1 ' + (x + rx) + ' ' + y + 'A' + rx + ' ' + ry + ' 0 0 1 ' + (x - rx) + ' ' + y + 'Z'; }
    if (!d || !klar(d)) return '';
    const ff = mu && /fill="url\(#([^)]+)\)"/.exec(a), U = ff && mu[ff[1]];
    if (U) { const L = []; pvPfad(d, (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]).replace(/([MLCQ])([^MLCQZ]*)/g, (q, c, w) => { const v = w.trim().split(/\s+/).map(Number); L.push(U[0](v[v.length - 2], v[v.length - 1])); return ''; }); return pvMuster(ff[1], 'hg-pv' + (pvNr = (pvNr + 1) % 9973) + '-', U[1], L, U[2], / opacity="[^"]*"/.exec(a) ? / opacity="[^"]*"/.exec(a)[0] : ''); }
    const k = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])); let r = rest(a, 'transform|d|x|y|width|height|rx|ry|cx|cy|r'); if (Math.abs(k - 1) > 0.02) r = r.replace(/stroke-width="([^"]*)"/, (q, w) => 'stroke-width="' + gn4(w * k) + '"');
    return '<path d="' + pvPfad(d, f) + '"' + r + '/>';
  });
}
// Ein Muster auf eine Fläche legen: Es wird in senkrechte Stücke geteilt, damit es der Flucht folgt. M wie bei pvBild, L Umriss in der Zeichnung (nach außen gewölbt), id das Muster, ex Zusatz
function pvMuster(id, neu, M, L, n, ex) {
  const x0 = Math.min(...L.map(p => p[0])), x1 = Math.max(...L.map(p => p[0])), schn = (l, x, m) => { const o = []; l.forEach((p, i) => { const q = l[(i + 1) % l.length], a = m * (p[0] - x) >= 0, b = m * (q[0] - x) >= 0; if (a) o.push(p); if (a !== b) { const t = (x - p[0]) / (q[0] - p[0]); o.push([x, p[1] + (q[1] - p[1]) * t]); } }); return o; }; let d = '', s = '';
  for (let i = 0; i < n; i++) {
    const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n + (i < n - 1 ? 0.5 : 0), T = schn(schn(L, a, 1), b, -1); if (T.length < 3) continue; const cx = (a + b) / 2, cy = (Math.min(...T.map(p => p[1])) + Math.max(...T.map(p => p[1]))) / 2, o = M(cx, cy), h = (b - a) / 2 || 1, v = 20, u = M(cx + h, cy), l = M(cx - h, cy), w = M(cx, cy + v), z = M(cx, cy - v), A = [(u[0] - l[0]) / 2 / h, (u[1] - l[1]) / 2 / h, (w[0] - z[0]) / 2 / v, (w[1] - z[1]) / 2 / v];
    d += '<pattern id="' + neu + i + '" href="#' + id + '" patternTransform="matrix(' + A.map(gn4).join(' ') + ' ' + gn4(o[0] - A[0] * cx - A[2] * cy) + ' ' + gn4(o[1] - A[1] * cx - A[3] * cy) + ')"/>'; s += gP(pvF(T.map(p => M(...p))), 'url(#' + neu + i + ')', ex);
  }
  return '<defs>' + d + '</defs>' + s;
}
