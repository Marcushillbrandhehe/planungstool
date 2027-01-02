// Zeichenhelfer für flache Bilder: Kasten mit Licht von oben, Kasten mit Rundung, Knopf
const iB = (x, y, w, h, c, r, ex) => { const e = (r ? ' rx="' + r + '"' : '') + (ex || ''); return gR(x, y, w, h, c, e) + gR(x, y, w, h, 'url(#hg-iv)', r ? ' rx="' + r + '"' : ''); };
const iC = (x, y, w, h, c, r) => gR(x, y, w, h, c, r ? ' rx="' + r + '"' : '') + gR(x, y, w, h, 'url(#hg-ih)', r ? ' rx="' + r + '"' : '');
const iK = (x, y, r) => gC(x, y, r || 1.9, '#d9ab4c') + gC(x - 0.5, y - 0.5, (r || 1.9) * 0.4, '#fff', gO(0.8));
const iHi = c => mix(c, '#ffffff', 0.2);
const INBC = ['#b4533a', '#3f6f8f', '#dba94a', '#5e8a63', '#8a5a8c', '#c97f5e', '#2f4a6b', '#d8cdb8', '#a33f4a', '#4f8f8a'];
// --- Baukasten: x nach rechts, y nach vorn, z nach oben, die Mitte am Boden ist 0. Drehung r: 0 Rücken zur rechten Wand, 1 zur linken, 2 und 3 mit dem Rücken zum Betrachter
const IRO = [[1, 0, 0, 1], [0, 1, -1, 0], [-1, 0, 0, -1], [0, -1, 1, 0]], INSI = ['fr', 'lf', 'bl', 'rb']; // INSI: welche Seite links vorn und rechts vorn zu sehen ist
const iWo = (r, x, y) => { const m = IRO[r & 3]; return [m[0] * x + m[1] * y, m[2] * x + m[3] * y]; };
const IJS = [IA, IA, IB, IB, IC]; let IJ = IJS;
const iRe = (X, Y, Z) => gn(IJ[0] * X - IJ[1] * Y) + ' ' + gn(IJ[2] * X + IJ[3] * Y - IJ[4] * (Z || 0));
const iBx = (r, b) => { const p = iWo(r, b[0], b[2]), q = iWo(r, b[1], b[3]); return [Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[1], q[1]), b[4], b[5]]; };
// Zwei Kästen [X0, X1, Y0, Y1, Z0, Z1]: -1 heißt, A liegt im Bild hinter B, 1 davor, 0 sie überdecken sich nicht
function iHint(A, B) {
  const e = 0.7, f = (a0, a1, b0, b1) => a0 >= b1 - e || b0 >= a1 - e, u = (q, i) => [IC * q[4] - 2 * IB * q[i + 1], IC * q[5] - 2 * IB * q[i]];
  if (f(A[0] - A[3], A[1] - A[2], B[0] - B[3], B[1] - B[2])) return 0;
  for (const i of [0, 2]) { const a = u(A, i), b = u(B, i); if (f(a[0], a[1], b[0], b[1])) return 0; }
  let g = -1e9, s = 0; for (const i of [0, 2, 4]) { const h = B[i] - A[i + 1], v = A[i] - B[i + 1]; if (h > g) { g = h; s = -1; } if (v > g) { g = v; s = 1; } }
  return s;
}
// Von hinten nach vorn ordnen. L: Einträge mit Kasten q
function iSort(L) {
  const st = new Uint8Array(L.length), out = [], m = q => q[0] + q[1] + q[2] + q[3] + q[4] + q[5], ix = L.map((_, i) => i).sort((a, b) => m(L[a].q) - m(L[b].q) || a - b);
  const go = i => { st[i] = 1; for (const j of ix) if (!st[j] && iHint(L[j].q, L[i].q) < 0) go(j); out.push(L[i]); };
  ix.forEach(i => { if (!st[i]) go(i); }); return out;
}
let KR = 0.905, KS = 0.498; // Halbmesser eines Kreises, der flach liegt
const iEl = (z, r, f, ex) => gE(0, -IC * z, KR * r, KS * r, f, ex);
// Drehkörper aus einem Profil [[z, r], …] von unten nach oben
function iLa(p, c, ex) {
  const n = p.length - 1, q = (k, s) => gn(s * KR * p[k][1]) + ' ' + gn(-IC * p[k][0]); let d = 'M' + q(0, -1); for (let i = 1; i <= n; i++) d += 'L' + q(i, -1);
  d += 'A' + gn(KR * p[n][1]) + ' ' + gn(KS * p[n][1]) + ' 0 0 1 ' + q(n, 1); for (let i = n - 1; i >= 0; i--) d += 'L' + q(i, 1);
  d += 'A' + gn(KR * p[0][1]) + ' ' + gn(KS * p[0][1]) + ' 0 0 1 ' + q(0, -1) + 'Z'; return gP(d, c, ex) + gP(d, 'url(#hg-ih)');
}
function iM(r, design = 0) {
  const L = [], si = INSI[r & 3], add = (b, f) => { L.push({q: iBx(r, b), f}); return K; }; let sh = '';
  const poly = (...p) => 'M' + p.map(q => iRe(q[0], q[1], q[2])).join('L') + 'Z';
  // Bild auf einer Seite (Fußpunkt unten in der Mitte) oder auf der Oberseite (Mitte des Stücks)
  const side = (q, i, s) => (i ? iMx([IJ[1], -IJ[3], 0, IJ[4], IJ[0] * q[1] - IJ[1] * (q[2] + q[3]) / 2, IJ[2] * q[1] + IJ[3] * (q[2] + q[3]) / 2 - IJ[4] * q[4]], s) : iMx([IJ[0], IJ[2], 0, IJ[4], IJ[0] * (q[0] + q[1]) / 2 - IJ[1] * q[3], IJ[2] * (q[0] + q[1]) / 2 + IJ[3] * q[3] - IJ[4] * q[4]], s));
  const plan = (z, s) => { const m = IRO[r & 3]; return iMx([IJ[0] * m[0] - IJ[1] * m[2], IJ[2] * m[0] + IJ[3] * m[2], IJ[0] * m[1] - IJ[1] * m[3], IJ[2] * m[1] + IJ[3] * m[3], 0, -IC * z], s); };
  const at = (x, y, s) => { const p = iWo(r, x, y); return '<g transform="translate(' + iRe(p[0], p[1], 0) + ')">' + s + '</g>'; };
  const K = {
    // Kasten mit Bildern f b l r auf den Seiten und t oben, fx leuchtet auch im Schatten
    box(b, c, o) { o = o || {}; return add(b, q => {
      const [a, e, g, h, z, y] = q, R = poly([e, h, z], [e, g, z], [e, g, y], [e, h, y]), W = [e - a, h - g], H = y - z; let s = gP(poly([a, h, z], [e, h, z], [e, g, z], [e, g, y], [a, g, y], [a, h, y]), c) + gP(R, shade(c, 0.82));
      [0, 1].forEach(i => { if (design && W[i] > 22 && H > 14 && !o.ng && !o[si[i]]) s += side(q, i, inTrim(design, W[i], H)); if (o[si[i]]) s += side(q, i, o[si[i]](W[i], H)) + (i ? gP(R, '#1d1420', gO(0.15)) : ''); if (o.fx && si[i] === 'f') s += side(q, i, o.fx(W[i], H)); });
      if (H > 22 && !o.ng) s += gP(poly([a, h, z], [e, h, z], [e, g, z], [e, g, y], [e, h, y], [a, h, y]), 'url(#hg-id)', gO(0.55));
      return s + gP(poly([a, g, y], [e, g, y], [e, h, y], [a, h, y]), o.tc || mix(c, '#ffffff', 0.18)) + (o.t ? plan(y, o.t()) : design >= 3 && !o.ng ? plan(y, inStyleTop(design, b, false)) : '') + gL('M' + iRe(a, h, y) + 'L' + iRe(e, h, y) + 'L' + iRe(e, g, y), '#fff', 0.9, gO(0.42)); }); },
    // Kissen: ein Kasten mit runden Kanten, k Rundung in cm
    soft(b, c, k, o) { o = o || {}; if (design) k *= IN_STYLES[design].round || (design === 1 ? 1.18 : 0.6); const n = b.map((v, i) => { const w = Math.min(k, (b[i | 1] - b[i & 6]) * 0.46); return i & 1 ? v - w : v + w; }); return add(b, () => {
      const q = iBx(r, n), [a, e, g, h, z, y] = q, sw = gn(k * 1.6), f = (d, x) => gP(d, x, ' stroke="' + x + '" stroke-width="' + sw + '" stroke-linejoin="round"'), tc = o.tc || mix(c, '#ffffff', 0.17), W = [e - a, h - g], H = y - z, lo = poly([a, h, z], [e, h, z], [e, g, z], [e, g, y], [e, h, y], [a, h, y]);
      let s = f(poly([a, h, z], [e, h, z], [e, g, z], [e, g, y], [a, g, y], [a, h, y]), c) + f(poly([e, h, z], [e, g, z], [e, g, y], [e, h, y]), shade(c, 0.84));
      s += f(poly([a, h, z], [e, h, z], [e, h, y], [a, h, y]), c) + gP(lo, 'url(#hg-id)', ' stroke="url(#hg-id)" stroke-width="' + sw + '" stroke-linejoin="round"' + gO(0.5)) + f(poly([a, g, y], [e, g, y], [e, h, y], [a, h, y]), tc);
      [0, 1].forEach(i => { if (design && W[i] > 22 && H > 14 && !o.ng && !o[si[i]]) s += side(q, i, inTrim(design, W[i], H, true)); if (o[si[i]]) s += side(q, i, o[si[i]](W[i], H)); });
      if (design >= 3) s += plan(y + Math.min(k, (b[5] - b[4]) * 0.46), inStyleTop(design, n, true));
      return s + (o.t ? plan(y + Math.min(k, (b[5] - b[4]) * 0.46), o.t()) : '') + gL('M' + iRe(a, h, y) + 'L' + iRe(e, h, y) + 'L' + iRe(e, g, y), '#fff', gn(Math.max(1.4, k * 0.4)), gO(0.2)); }); },
    // Drehkörper bei x, y, tc Oberseite, i Farbe der Öffnung
    lat(x, y, p, c, o) { o = o || {}; const R = Math.max(...p.map(v => v[1])), e = p[p.length - 1]; return add([x - R, x + R, y - R, y + R, p[0][0], e[0]], () => at(x, y, iLa(p, c) + iEl(e[0], e[1], o.tc || mix(c, '#ffffff', 0.2)) + (o.i ? iEl(e[0] - (o.id || 0.6), e[1] * (o.ir || 0.82), o.i) : '') + (o.x || ''))); },
    cyl(x, y, z0, z1, R, c, o) { return K.lat(x, y, [[z0, R], [z1, R]], c, o); },
    // aufrecht stehendes Bild, m: bei ungerader Drehung gespiegelt
    pic(b, s, m, k) { return add(b, () => at((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, '<g transform="translate(0 ' + gn(-IC * b[4]) + ') scale(' + (m && r & 1 ? -(k || 0.88) : k || 0.88) + ' ' + (k || 0.88) + ')">' + s + '</g>')); },
    // Bild, das flach auf der Höhe z liegt, und Linie im Raum
    flat(b, s) { return add(b, () => plan(b[5], s)); },
    wire(p, c, w, ex) { const v = i => p.map(q => q[i]); return add([Math.min(...v(0)) - 0.5, Math.max(...v(0)) + 0.5, Math.min(...v(1)) - 0.5, Math.max(...v(1)) + 0.5, Math.min(...v(2)) - 0.5, Math.max(...v(2)) + 0.5], () => gL('M' + p.map(q => { const t = iWo(r, q[0], q[1]); return iRe(t[0], t[1], q[2]); }).join('L'), c, w, ex)); },
    // Schatten am Boden: Rechteck oder Kreis
    sh(x0, x1, y0, y1) { const q = iBx(r, [x0, x1, y0, y1, 0, 0]), f = (m, d, o) => gP(poly([q[0] - m, q[3] + m, 0], [q[1] + m + d, q[3] + m, 0], [q[1] + m + d, q[2] - m, 0], [q[0] - m, q[2] - m, 0]), '#1d1420', ' stroke="#1d1420" stroke-width="6" stroke-linejoin="round"' + gO(o)); sh += f(3, 9, 0.09) + f(-1, 3, 0.14); return K; },
    rs(R, x, y) { sh += at(x || 0, y || 0, gE(IA * 5, IB * 5, KR * R * 1.16, KS * R * 1.16, 'url(#hg-ish)')); return K; },
    out: () => sh + iSort(L).map(p => p.f(p.q)).join('')
  };
  return K;
}
// Holzmaserung für Flächen w mal h um die Mitte, Fugen für Mauerwerk
const iMa = (w, h, c) => { let d = ''; for (let i = 1; i * 9 < h; i++) d += 'M' + gn(-w / 2 + 3) + ' ' + gn(-h / 2 + i * 9) + 'q' + gn(w / 3) + ' ' + (i % 2 ? 2.6 : -2.6) + ' ' + gn(w - 6) + ' 0'; return gL(d, shade(c, 0.78), 0.8, gO(0.38)); };
const iZi = (w, h, c, z) => { let l = ''; for (let y = -h + (z || 11), i = 0; y < 1; y += 11, i++) { if (y < -1) l += 'M' + gn(-w / 2) + ' ' + gn(y) + 'h' + gn(w); for (let x = -w / 2 + 6 + (i % 2) * 10; x < w / 2 - 1; x += 20) l += 'M' + gn(x) + ' ' + gn(Math.max(-h, y - 11)) + 'V' + gn(y); } return gL(l, mix(c, '#ffffff', 0.42), 1, gO(0.6)); };
const iTu = (x, y, w, h, c, ex) => gR(x, y, w, h, iHi(c), ' rx="1.5" stroke="' + shade(c, 0.72) + '" stroke-width="1"' + (ex || '')); // Tür oder Schublade
const iGrf = (x, y, h) => gR(x, y, 2.6, h, '#aab1ba', ' rx="1.2"');
// Katze und Hund aus dem Garten, hier zusammengerollt oder sitzend
const iCat = (x, y, z, k) => '<g transform="translate(' + x + ' ' + y + ') scale(' + z + ') translate(-214 -353)">' + GPART.cat({k: k ? 'night' : 'day'}).replace(/<ellipse[^>]*hg-sh[^>]*>/, '') + '</g>';
function iDogNap() {
  const B = '#a9683a', D = '#7a4526', W = '#fff6e9';
  return gP('M-25-12C-26-24-10-30 4-29C18-28 27-20 25-11C22-4-22-4-25-12Z', B) + gP('M-12-27C-2-30 12-29 19-23C12-20 0-20-12-27Z', D) + gL('M24-12C27-4 10-3 0-6', D, 6) + gL('M3-5.5L-2-7', W, 5.4) + gE(-15, -14, 11.5, 9, B) + gP('M-17.5-22.5Q-15-23.5-12.5-22.5C-13-18-10-15-8.5-10.5C-9.5-6-13-5-15-5S-20.5-6-21.5-10.5C-20-15-17-18-17.5-22.5Z', W) + gP('M-22-20C-29-20-30-13-27.5-8C-25.5-6-23-8-22.5-12Z', D) + gP('M-8-20C-1-20 0-13-2.5-8C-4.5-6-7-8-7.5-12Z', D) + gL('M-21-13.5q1.8 1.5 3.6 0M-12.8-13.5q1.8 1.5 3.6 0', '#3b2414', 1.3) + gP('M-17.4-10.8q2.5-1.2 5 0q-.5 2.3-2.5 2.6q-2-.3-2.5-2.6z', '#2b1a12') + '<g class="in-zz">' + '<text x="-26" y="-28" font-size="9" font-weight="800" fill="#7c86a8">z</text><text x="-32" y="-36" font-size="6.5" font-weight="800" fill="#7c86a8">z</text></g>';
}
// Flammen im Kamin, drei Schichten
const iFire = z => '<g transform="scale(' + z + ')"><g class="in-fi">' + gP('M-22 0C-26-14-16-20-17-32C-9-28-8-20-6-17C-6-30 0-36 1-48C10-38 9-28 10-20C13-24 14-28 14-33C24-22 25-10 21 0Z', '#f2762e') + gP('M-14 0C-17-10-9-14-9-22C-3-18-3-12-1-10C0-20 3-24 4-32C10-24 9-14 10-10C13-14 13-16 13-20C18-12 17-5 14 0Z', '#fbb13c') + gP('M-7 0C-9-7-3-9-2-16C3-11 3-7 5-5C6-8 7-9 7-12C10-7 9-3 7 0Z', '#fff0b0') + '</g></g>';
// Blätter der kleinen Pflanze, Blumentopf, Falten im Stoff und ein Rahmen mit Dicke an der Wand r
const INBL = {pflanze: gP('M0-14C-12-18-17-26-16-33C-8-32-1-27 0-14Z', '#5b9d62') + gP('M0-14C12-18 17-26 16-33C8-32 1-27 0-14Z', '#4c8f57') + gP('M0-13C-8-22-7-34 0-40C7-34 8-22 0-13Z', '#6fb073') + gP('M0-13C-9-14-15-18-17-22C-10-24-3-22 0-13Z', '#4c8f57') + gP('M0-13C9-14 15-18 17-22C10-24 3-22 0-13Z', '#5b9d62') + gL('M0-14V-34M-1-17l-11-11M1-17l11-11', '#3c7446', 0.8, gO(0.6))};
const iTo = (R, h, c) => gE(1.5, 1, R * 1.25, R * 0.66, 'url(#hg-ish)') + iLa([[0, R * 0.72], [h, R]], c) + iLa([[h - 1, R * 1.1], [h + 3, R * 1.14]], iHi(c)) + iEl(h + 3, R * 1.14, mix(c, '#ffffff', 0.34)) + iEl(h + 2.6, R * 0.94, '#5b4232');
const iFa = c => (W, H) => gL([-0.24, 0.02, 0.27].map(k => 'M' + gn(W * k) + ' -2V' + gn(4 - H)).join(''), shade(c, 0.78), 1.6, gO(0.6)) + gL('M' + gn(-W / 2) + ' ' + gn(-H * 0.46) + 'h' + gn(W), '#e2c377', 4);
function iRm(r, x, y, w, h, c, s) {
  const [a, b] = iVor(r, 3), d = shade(c, 0.7), X = r ? x : x + w; // die Seite des Rahmens, die zum Betrachter zeigt
  return gR(x + a * 1.8, y + 5, w, h, '#1d1420', gO(0.14) + ' rx="1.5"') + gP('M' + x + ' ' + y + 'h' + w + 'l' + gn(a) + ' ' + gn(b) + 'h' + -w + 'z', mix(c, '#ffffff', 0.3)) + gP('M' + X + ' ' + y + 'v' + h + 'l' + gn(a) + ' ' + gn(b) + 'v' + -h + 'z', d) + '<g transform="translate(' + gn(a) + ' ' + gn(b) + ')">' + iB(x, y, w, h, c, 1) + s + '</g>';
}
// Rahmen des Stücks im Bild um seinen Fußpunkt [x, y, Breite, Höhe], bei Wandstücken schräg wie die Wand
function inPb(it, r, ww, wh) {
  if (it.t === 'w' && !it.dp || it.t === 'g') { const w = (ww ? ww + 48 : it.w) / 2, h = (wh ? wh + 50 : it.h) / 2, o = wh ? 6 : 0; return [-IA * w, -IB * w - IC * (h - o), IA * w * 2, IB * w * 2 + IC * h * 2]; }
  const d = it.dp || it.d || it.w, t = (it.w + d) / 2, z0 = it.dp ? -it.h / 2 : it.t === 'c' ? -4 : 0; return [-IA * t, -IB * t - IC * (z0 + it.h), IA * t * 2, IB * t * 2 + IC * it.h];
}
const IWD = '#6d4a2f'; // dunkles Holz für Füße
// Bett und Himmelbett: Gestell, Matratze, Kissen und Decke
function iBed(K, c, w, h) {
  K.sh(-75, 75, -102, 102).box([-75, 75, -103, -96, 0, h ? 74 : 92], w, {f: (W, H) => gR(-W / 2 + 7, -H + 8, W - 14, 30, 'none', ' rx="3" stroke="' + shade(w, 0.74) + '" stroke-width="1.6"') + gL('M0 ' + (8 - H) + 'v30', shade(w, 0.74), 1.4), b: (W, H) => iMa(W, H, w).replace('<path', '<path transform="translate(0 ' + -H / 2 + ')"')});
  K.box([-75, 75, -96, 97, 12, 30], w, {l: (W, H) => gL('M' + (6 - W / 2) + ' ' + -H * 0.55 + 'H' + (W / 2 - 6), shade(w, 0.74), 1.2, gO(0.6)), r: (W, H) => gL('M' + (6 - W / 2) + ' ' + -H * 0.55 + 'H' + (W / 2 - 6), shade(w, 0.74), 1.2, gO(0.6))}).box([-75, 75, 97, 103, 0, 44], w, {f: (W, H) => gR(-W / 2 + 7, -H + 7, W - 14, H - 16, 'none', ' rx="3" stroke="' + shade(w, 0.74) + '" stroke-width="1.6"')});
  K.soft([-71, 71, -95, 96, 30, 47], '#fbf7ee', 4).soft([-64, -5, -90, -56, 47, 60], '#ffffff', 6).soft([5, 64, -90, -56, 47, 60], mix(c, '#ffffff', 0.62), 6);
  return K.soft([-74, 74, -34, 97, 25, 53], c, 5, {t: () => { let d = ''; for (let x = -50; x < 70; x += 25) d += 'M' + x + ' -24V88'; for (let y = -10; y < 90; y += 25) d += 'M-66 ' + y + 'H66'; return gL(d, mix(c, '#ffffff', 0.5), 1.6, gO(0.6) + ' stroke-dasharray="1 5"'); }}).soft([-74, 74, -52, -34, 44, 55], mix(c, '#ffffff', 0.66), 4);
}
// Küchenteil: Sockel, Korpus mit Front, Arbeitsplatte
const iKue = (K, w, c, f, t, tc) => K.sh(-w / 2, w / 2, -30, 30).box([-w / 2 + 2, w / 2 - 2, -28, 24, 0, 6], '#4a4e58', {ng: 1}).box([-w / 2, w / 2, -30, 28, 6, 86], c, {f}).box([-w / 2, w / 2, -30, 30, 86, 91], tc || '#dcb984', {t, ng: 1, tc: tc ? mix(tc, '#ffffff', 0.08) : 0});
const iFuss = (K, x, y, h, c) => [[-x, -y], [x, -y], [-x, y], [x, y]].forEach(p => K.box([p[0] - 2.5, p[0] + 2.5, p[1] - 2.5, p[1] + 2.5, 0, h], c || IWD, {ng: 1}));
const INDRAW = {
  sofa(c, o) {
    const K = iM(o.r, o.design); K.sh(-92, 92, -43, 42); iFuss(K, 82, 34, 8);
    K.soft([-88, 88, -26, 39, 8, 26], shade(c, 0.88), 3).soft([-90, 90, -43, -24, 8, 78], c, 6).soft([-92, -70, -24, 42, 8, 56], c, 7).soft([70, 92, -24, 42, 8, 56], c, 7);
    [0, 1, 2].forEach(i => { const x = -69 + i * 46; K.soft([x, x + 46, -14, 41, 26, 43], iHi(c), 4).soft([x + 1, x + 45, -24, -12, 42, 73], mix(c, '#ffffff', 0.1), 5); });
    return K.soft([-66, -42, -12, -4, 43, 67], mix(c, '#fff6e6', 0.74), 4).soft([43, 66, -12, -4, 43, 66], '#f0dfc0', 4).out();
  },
  sessel(c, o) {
    const K = iM(o.r, o.design); K.sh(-43, 43, -42, 40); iFuss(K, 33, 32, 9);
    return K.soft([-30, 30, -24, 38, 9, 27], shade(c, 0.88), 3).soft([-34, 34, -42, -24, 9, 92], c, 7, {f: (W, H) => gL('M-11 ' + (22 - H) + 'L0 ' + (36 - H) + 'L11 ' + (22 - H), shade(c, 0.76), 1, gO(0.6)) + [[-11, 22], [11, 22], [0, 36]].map(p => gC(p[0], p[1] - H, 1.9, shade(c, 0.66))).join('')})
      .soft([-37, -26, -24, -6, 50, 87], shade(c, 0.94), 5).soft([26, 37, -24, -6, 50, 87], shade(c, 0.94), 5).soft([-43, -27, -23, 38, 9, 53], c, 6).soft([27, 43, -23, 38, 9, 53], c, 6).soft([-27, 27, -23, 40, 27, 43], iHi(c), 5).soft([-13, 13, -22, -13, 43, 67], '#f0dfc0', 5).out();
  },
  couch(c, o) {
    const K = iM(0, o.design); K.rs(46);
    if ([3, 6, 7].includes(o.design)) {
      K.cyl(0, 0, 0, 4, 30, c).lat(0, 0, [[4, 20], [9, 12], [20, 17], [30, 11], [33, 23]], IN_STYLES[o.design].accent);
    } else if (o.design === 4 || o.design === 8) {
      for (const a of [-25, 25]) K.wire([[a, -24, 33], [a, -24, 2], [a, 24, 2], [a, 24, 33]], IN_STYLES[o.design].ink, 3.6);
    } else if (o.design === 2) K.cyl(0, 0, 0, 4, 33, '#eac482').lat(0, 0, [[4, 26], [18, 12], [33, 22]], c);
    else if (o.design === 1) [-25, 0, 25].forEach(x => K.box([x - 3, x + 3, -26, 26, 0, 33], '#c08c5b'));
    else [[-30, -10], [30, -10], [-10, 32], [16, -34]].forEach(p => K.wire([[p[0] * 0.7, p[1] * 0.7, 32], [p[0], p[1], 0]], shade(c, 0.66), 4));
    return K.lat(0, 0, [[33, 47], [38, 48]], shade(c, 0.86), {tc: iHi(c), x: o.design >= 3 ? iEl(38, 42, 'none', ' stroke="' + IN_STYLES[o.design].ink + '" stroke-width="2"') + inStyleBadge(o.design, 0, -IC * 38, 56, 27) : gE(-10, -IC * 38 - 5, 22, 8, '#fff', gO(0.16)) + gL('M-37-37q37-10 74 0M-41-31q41-8 82 0M-39-24q39-7 78 0M-30-17q30-5 60 0', shade(c, 0.8), 0.8, gO(0.5))}).out();
  },
  kamin(c, o) {
    const b = c === '#b9705a', st = shade(c, 0.84), br = b || c === '#d8bd92', w = b || c === '#7f8791' ? '#a9794c' : '#fbf7ee', K = iM(o.r, o.design); K.sh(-74, 74, -20, 20).box([-74, 74, -20, 20, 0, 7], shade(c, 0.8), {ng: 1});
    const f = (W, H) => (br ? iZi(W, H, c) : iTu(-57, -100, 18, 100, c) + iTu(39, -100, 18, 100, c) + gL('M-52-92V-8M-48-92V-8M-44-92V-8M44-92V-8M48-92V-8M52-92V-8', st, 1.3, gO(0.7)) + iTu(-32, -108, 64, 15, c) + gP('M0-106l4 5.5-4 5.5-4-5.5z', st)) + gP('M-39 0V-58A39 27 0 0 1 39-58V0Z', shade(c, 0.68)) + gP('M-34 0V-57A34 23 0 0 1 34-57V0Z', '#2a1c18') + gP('M-34 0L-24-12H34V0Z', '#46302a') + gP('M-34 0V-57A34 23 0 0 1-24-76V-12Z', '#1a100d');
    const fx = () => (o.on ? gE(2, -18, 33, 28, 'url(#hg-ifi)') : '') + '<g transform="translate(3 -6)">' + iC(-24, -7, 40, 9, '#7a5335', 4) + iC(-14, -13, 36, 8, '#8d6340', 4) + gE(-24, -2.5, 2.5, 4.5, '#c99c68') + gE(22, -9, 2.4, 4, '#c99c68') + '</g>' + (o.on ? '<g transform="translate(3 -9)">' + iFire(0.94) + '</g>' : '') + gL('M-31-1V-13M-20-1V-15M20-1V-15M31-1V-13M-34-10H34', '#4a4550', 2);
    const z = (W, H) => (br ? iZi(W, H, c) : ''); return K.box([-63, 63, -20, 13, 7, 121], c, {f, fx, l: z, r: z, b: z}).box([-67, 67, -20, 17, 118, 123], shade(w, 0.9), {ng: 1}).box([-73, 73, -20, 20, 123, 132], w, {ng: 1}).out();
  },
  regal(c, o) {
    const f = () => {
      let s = gR(-42, -182, 84, 173, shade(c, 0.5)) + gR(-42, -182, 9, 173, shade(c, 0.64)) + gR(-42, -182, 84, 10, 'url(#hg-iu)'); const r = gRnd(41); let n = o.n == null ? 34 : o.n;
      for (let i = 0; i < 5; i++) {
        const y = -147 + i * 34.4; let x = -39; s += gP('M-42 ' + gn(y) + 'l9-6H42v6Z', shade(c, 0.78));
        while (x < 30 && n > 0) { const w = 5 + r() * 4, h = 19 + r() * 8, k = INBC[Math.floor(r() * INBC.length)]; if (x + w > 40) break; if (r() < 0.1 && x > -20 && x < 24) { s += '<g transform="rotate(14 ' + gn(x) + ' ' + gn(y) + ')">' + iC(x + 1, y - h, w, h, k, 0.8) + '</g>'; x += w + 5; } else { s += iC(x, y - h, w, h, k, 0.8) + gR(x + 0.8, y - h + 4, w - 1.6, 1.4, '#f3dca5', gO(0.8)); x += w + 0.4; } n--; }
        if (i === 1 && x < 14) s += '<g transform="translate(' + gn((x + 40) / 2) + ' ' + gn(y - 1) + ') scale(.7)">' + INBL.pflanze + iC(-9, -13, 18, 13, '#f0ece2', 2) + '</g>';
        if (i === 3 && x < 0) s += iB(x + 6, y - 18, 32 - x, 18, '#d8bd92', 3) + gL('M' + gn(x + 10) + ' ' + gn(y - 12) + 'H35M' + gn(x + 10) + ' ' + gn(y - 6) + 'H35', '#a98a5e', 1);
        s += gR(-42, y, 84, 4.6, iHi(c)) + gR(-42, y + 4.6, 84, 5, 'url(#hg-iu)');
      }
      return s;
    }, z = (W, H) => gL('M' + -W * 0.2 + ' -6V' + (6 - H) + 'M' + W * 0.22 + ' -6V' + (6 - H), shade(c, 0.78), 0.9, gO(0.4));
    return iM(o.r, o.design).sh(-48, 48, -15, 15).box([-48, 48, -15, 15, 0, 188], c, {f, l: z, r: z, b: (W, H) => gL('M-24-4V' + (4 - H) + 'M0-4V' + (4 - H) + 'M24-4V' + (4 - H), shade(c, 0.74), 1, gO(0.5))}).out();
  },
  desk(c, o) {
    const K = iM(o.r, o.design); K.sh(-70, 70, -32, 30).box([-70, -64, -31, -25, 0, 72], shade(c, 0.9), {ng: 1}).box([-70, -64, 24, 30, 0, 72], shade(c, 0.9), {ng: 1}).box([-64, 26, -31, -28, 34, 72], shade(c, 0.84));
    return K.box([28, 68, -30, 30, 5, 72], shade(c, 0.96), {f: (W, H) => [0, 1, 2].map(i => iTu(-17, 3 - H + i * 21.4, 34, 19.4, c) + iK(0, 12.6 - H + i * 21.4)).join('')}).box([-72, 72, -34, 34, 72, 77], c, {t: () => o.design >= 3 ? inStyleBadge(o.design, 0, 0, 144, 68) : iMa(144, 68, c), ng: 1}).out();
  },
  dreh(c, o) {
    const K = iM(o.r, o.design); K.rs(24); for (let i = 0; i < 5; i++) { const a = i * 1.2566 + 0.5, x = Math.cos(a) * 22, y = Math.sin(a) * 22; K.wire([[0, 0, 11], [x, y, 5]], '#4a4e58', 3.6).pic([x - 2, x + 2, y - 2, y + 2, 0, 5], gC(0, -2.6, 3, '#2f323a')); }
    K.cyl(0, 0, 10, 42, 2.8, '#8b919c').soft([-22, 22, -18, 24, 42, 51], c, 4).box([-3, 3, -25, -21, 42, 62], '#4a4e58', {ng: 1}).soft([-19, 19, -26, -19, 57, 98], c, 5, {f: (W, H) => gR(-W / 2 + 4, 4 - H, W - 8, H - 8, mix(c, '#ffffff', 0.13), ' rx="5"')});
    return [-1, 1].reduce((k, m) => k.wire([[m * 22, -10, 45], [m * 25, -10, 62]], '#4a4e58', 2.6).box([Math.min(m * 23, m * 28), Math.max(m * 23, m * 28), -14, 10, 62, 66], '#4a4e58', {ng: 1}), K).out();
  },
  stuhl(c, o) {
    const K = iM(o.r, o.design), k = shade(c, 0.9); K.sh(-20, 20, -20, 20); [[-20, 16], [16, 16]].forEach(p => K.box([p[0], p[0] + 4, p[1], p[1] + 4, 0, 43], k, {ng: 1})); [[-20, -21], [16, -21]].forEach(p => K.box([p[0], p[0] + 4, p[1], p[1] + 4, 0, 90], k, {ng: 1}));
    K.box([-16, 16, 17, 19, 18, 21], k, {ng: 1}).box([-21, 21, -17, 21, 43, 47], c, {ng: 1, t: () => o.design >= 3 ? inStyleBadge(o.design, 0, 2, 38, 35) : gR(-17, -13, 34, 30, '#fff', gO(0.12) + ' rx="6"')}); [-9, -1.4, 6].forEach(x => K.box([x, x + 3, -20.5, -18.5, 47, 78], shade(c, 0.84), {ng: 1}));
    return K.box([-16, 16, -21, -18, 77, 89], c, {ng: 1}).out();
  },
  esst(c, o) {
    const K = iM(o.r, o.design), k = '#e8dcc2', z = '#c97f5e', ru = () => gR(-21, -15, 42, 15, k) + gL('M-21-4H21', z, 1.8) + gL('M-21-0.6H21', shade(k, 0.8), 1); K.sh(-74, 74, -39, 39); [[-76, -42], [69, -42], [-76, 35], [69, 35]].forEach(p => K.box([p[0], p[0] + 7, p[1], p[1] + 7, 0, 71], shade(c, 0.94), {ng: 1}));
    return K.box([-69, 69, 37, 40, 62, 71], shade(c, 0.86), {ng: 1}).box([71, 74, -35, 35, 62, 71], shade(c, 0.86), {ng: 1}).box([-80, 80, -45, 45, 71, 76], c, {ng: 1, t: () => iMa(160, 90, c) + gR(-21, -45, 42, 90, k) + (o.design >= 3 ? inStyleBadge(o.design, 0, 0, 42, 90) : gL('M-15-45V45M15-45V45', z, 1.8) + gP('M0-24l9 12-9 12-9-12zM0 4l9 12-9 12-9-12z', z, gO(0.75)))})
      .flat([-21, 21, 45, 45.4, 71, 76], '').out().replace(/$/, '') + (o.r & 1 ? iMx([IA, -IB, 0, IC, IA * 45, IB * 45 - IC * 76], '<g transform="translate(0 15)">' + ru() + '</g>') + '' : iMx([IA, IB, 0, IC, -IA * 45, IB * 45 - IC * 76], '<g transform="translate(0 15)">' + ru() + '</g>'));
  },
  herd(c, o) {
    const f = (W, H) => gR(-32, -H, 64, 13, '#e9ecee') + [-24, -14, 14, 24].map(x => gC(x, 6.5 - H, 3.4, '#4a4e58') + gL('M' + x + ' ' + (4 - H) + 'v2', '#fff', 1)).join('') + gR(-6, 4 - H, 12, 5, '#28303a', ' rx="1"') + iB(-27, 18 - H, 54, H - 24, mix(c, '#4a4e58', 0.12), 3) + iB(-20, 21 - H, 40, 3.6, '#aab1ba', 1.6);
    const fx = (W, H) => gR(-20, 30 - H, 40, 28, o.on ? '#f0a44c' : '#303740', ' rx="3" stroke="#e9ecee" stroke-width="2"') + (o.on ? gE(0, 46 - H, 17, 10, '#ffd98a', gO(0.8)) : gP('M-14 ' + (31 - H) + 'h9l-9 20z', '#fff', gO(0.14))) + gL('M-16 ' + (50 - H) + 'H16M-16 ' + (41 - H) + 'H16', o.on ? '#a9662a' : '#59616c', 1.2);
    const K = iKue(iM(o.r, o.design), 64, c, null, () => [[-15, -13, 9], [15, -13, 11], [-15, 12, 11], [15, 12, 9]].map(p => gC(p[0], p[1], p[2], '#59616c') + gC(p[0], p[1], p[2] * 0.62, 'none', ' stroke="#7b838f" stroke-width="1.2"')).join(''), '#3a414b');
    K.box([-31, 31, 27.6, 28.4, 7, 85.6], c, {f, fx, ng: 1});
    return K.lat(15, -13, [[91, 12], [92, 13], [106, 13]], '#c5523f', {tc: '#d8705c', x: gE(0, -IC * 109, 2.6, 2, '#3a414b') + gL('M-13-73l-4 1M13-73l4 1', '#a9402f', 3.4)}).lat(-15, 12, [[91, 10], [95, 11.5]], '#8b919c', {i: '#6d7480', x: ''}).wire([[-26, 12, 95], [-42, 16, 97]], '#3a414b', 3).out();
  },
  spuele(c, o) {
    const f = (W, H) => [-43, 1.5].map(x => iTu(x, 4 - H, 41.5, H - 8, c) + gR(x + 5, 10 - H, 31.5, H - 20, 'none', ' rx="1" stroke="' + shade(c, 0.8) + '" stroke-width="1"')).join('') + iGrf(-6, 26 - H, 13) + iGrf(4, 26 - H, 13);
    return iKue(iM(o.r, o.design), 92, c, f, () => gR(-37, -21, 48, 40, '#cfd6dd', ' rx="4"') + gR(-33, -15, 40, 30, '#8f9aa6', ' rx="4"') + gP('M-33 15V-11a4 4 0 0 1 4-4H7Q-25-9-26 15Z', '#76828f') + gC(-10, 2, 3, '#59616c')).wire([[-13, -20, 91], [-13, -20, 112], [-13, -17, 117], [-13, -11, 118], [-13, -7, 114], [-13, -7, 108]], '#b6bec7', 3.8).wire([[-3, -20, 91], [-3, -20, 98]], '#b6bec7', 3).wire([[-3, -20, 98], [2, -20, 99]], '#d4dae0', 2.6).out();
  },
  unter(c, o) { return iKue(iM(o.r, o.design), 68, c, (W, H) => iTu(-31, 4 - H, 62, 17, c) + gR(-7, 11 - H, 14, 2.6, '#aab1ba', ' rx="1.2"') + [-31, 1].map(x => iTu(x, 24 - H, 30, H - 28, c) + gR(x + 5, 30 - H, 20, H - 40, 'none', ' rx="1" stroke="' + shade(c, 0.8) + '" stroke-width="1"')).join('') + iGrf(-6, 42 - H, 12) + iGrf(4, 42 - H, 12), () => iMa(68, 60, '#dcb984')).out(); },
  kuehl(c, o) {
    const f = (W, H) => gL('M' + (-W / 2 - 5) + ' ' + (45 - H) + 'H' + (W / 2 + 5), shade(c, 0.66), 1.8) + gL('M' + (-W / 2 - 5) + ' ' + (46.5 - H) + 'H' + (W / 2 + 5), '#fff', 0.8, gO(0.6)) + iB(-28, 52 - H, 5, 30, '#c7ced6', 2.4) + iB(-28, 22 - H, 5, 17, '#c7ced6', 2.4) + gR(-8, 5 - H, 20, 4, '#aab1ba', ' rx="2"') + '<g transform="rotate(-4 6 -86)">' + gR(-6, -96, 19, 21, '#fff7c9') + gL('M-3-90h12M-3-86h10M-3-82h12', '#8b919c', 1) + '</g>' + gC(3, -96, 2, '#c5523f') + '<g transform="rotate(5 18 -60)">' + gR(8, -70, 16, 18, '#ffffff') + gP('M10-55l4-7 3 4 2-3 3 6z', '#86a58a') + '</g>' + gC(17, -70, 2, '#3f6f8f') + gP('M-12-58c-3-4-8 0 0 6c8-6 3-10 0-6z', '#cf6b73');
    const K = iM(o.r, o.design); K.sh(-34, 34, -31, 31); iFuss(K, 26, 24, 6, '#4a4e58'); return K.soft([-34, 34, -31, 31, 5, 164], c, 7, {f}).out();
  },
  bett(c, o) { return iBed(iM(o.r, o.design), c, '#b98a58').out(); },
  nachtt(c, o) {
    const K = iM(o.r, o.design); K.sh(-21, 21, -17, 17); iFuss(K, 17, 14, 12, shade(c, 0.76));
    return K.box([-21, 21, -18, 18, 12, 47], c, {f: (W, H) => iTu(-18, 3 - H, 36, 13, c) + iK(0, 9.5 - H) + gR(-18, 18 - H, 36, H - 21, shade(c, 0.52)) + iC(-13, -8.5, 24, 5, '#3f6f8f', 1) + iC(-11, -13, 20, 4.5, '#c97f5e', 1)}).box([-23, 23, -19, 19, 47, 52], c, {ng: 1}).out();
  },
  schrank(c, o) {
    const f = (W, H) => [-57, 1].map(x => iTu(x, 4 - H, 56, 146, c)).join('') + gR(-51, 11 - H, 44, 132, 'none', ' rx="1.5" stroke="' + shade(c, 0.78) + '" stroke-width="1.2"') + gR(-46, 16 - H, 34, 122, '#fff', gO(0.12)) + inStyleBadge(o.design, -29, 77 - H, 40, 128) + gR(7, 11 - H, 44, 132, shade(c, 0.76), ' rx="2"') + iTu(-57, 153 - H, 114, H - 157, c) + iK(-23, 168 - H, 2.4) + iK(23, 168 - H, 2.4) + iK(-5, 80 - H, 2.4) + iK(5, 80 - H, 2.4);
    const fx = (W, H) => gR(9.5, 13 - H, 39, 128, 'url(#hg-ims)', ' rx="1.5"') + gP('M14 ' + (141 - H) + 'L35 ' + (13 - H) + 'h8L22 ' + (141 - H) + 'Z', '#fff', gO(0.36));
    const K = iM(o.r, o.design); K.sh(-60, 60, -28, 28); iFuss(K, 54, 24, 6, shade(c, 0.66)); return K.box([-60, 60, -28, 28, 6, 188], c, {f, fx, l: (W, H) => iTu(-W / 2 + 6, 8 - H, W - 12, H - 16, c), r: (W, H) => iTu(-W / 2 + 6, 8 - H, W - 12, H - 16, c)}).box([-62, 62, -29, 29, 188, 196], c, {ng: 1}).out();
  },
  kommode(c, o) {
    const K = iM(o.r, o.design); K.sh(-52, 52, -22, 22); iFuss(K, 47, 19, 10, shade(c, 0.74));
    return K.box([-52, 52, -22, 22, 10, 77], c, {f: (W, H) => [0, 1, 2].map(i => iTu(-49, 3 - H + i * 21, 98, 19, c) + iK(-25, 12.5 - H + i * 21, 2.4) + iK(25, 12.5 - H + i * 21, 2.4)).join('')}).box([-54, 54, -23, 23, 77, 82], c, {ng: 1}).out();
  },
  klavier(c, o) {
    const h = mix(c, '#ffffff', 0.16), l = mix(c, '#ffffff', 0.24), K = iM(o.r, o.design); K.sh(-66, 66, -29, 26);
    const f = (W, H) => gR(-58, 6 - H, 116, 40, 'none', ' rx="2" stroke="' + l + '" stroke-width="1.2"' + gO(0.7)) + gR(-56, -50, 112, 40, 'none', ' rx="2" stroke="' + l + '" stroke-width="1.2"' + gO(0.6)) + iB(-23, 14 - H, 46, 29, '#fffdf4', 1) + gL('M0 ' + (14.5 - H) + 'v28M-19 ' + (21 - H) + 'h15M-19 ' + (27 - H) + 'h15M-19 ' + (33 - H) + 'h15M4 ' + (21 - H) + 'h15M4 ' + (27 - H) + 'h15M4 ' + (33 - H) + 'h15', '#a9a294', 0.9) + [[-15, 24], [-8, 29], [8, 26], [15, 31]].map(p => gC(p[0], p[1] - H, 1.6, '#3b3a44') + gL('M' + (p[0] + 1.4) + ' ' + (p[1] - H) + 'v-7', '#3b3a44', 0.9)).join('') + gL('M-8-1v-4M0-1v-4M8-1v-4', '#d5a64a', 3);
    let w = '', b = ''; for (let i = 1; i < 22; i++) w += 'M' + gn(-58 + i * 5.3) + ' 3V25'; for (let i = 0; i < 21; i++) if (![2, 6].includes(i % 7)) b += 'M' + gn(-52.7 + i * 5.3) + ' 3V16';
    K.box([-66, 66, -29, 0, 0, 113], c, {f}).box([-68, 68, -29, 3, 113, 119], h, {ng: 1}).box([-60, -54, 18, 24, 0, 56], shade(c, 0.94), {ng: 1}).box([54, 60, 18, 24, 0, 56], shade(c, 0.94), {ng: 1});
    return K.box([-66, 66, 0, 28, 56, 63], c, {ng: 1, t: () => gR(-58, 2, 116, 23, '#fffdf6') + gL(w, '#c9c3b4', 0.8) + gL(b, '#26242c', 3, ' style="stroke-linecap:butt"')}).box([-66, -59, 0, 28, 63, 70], c, {ng: 1}).box([59, 66, 0, 28, 63, 70], c, {ng: 1}).out();
  },
  sitz(c, o) {
    const d = 'M-37 4C-41-14-30-32-16-44C-8-52 6-52 13-44C24-36 40-16 38 4C36 20 16 26 0 26S-34 20-37 4Z', K = iM(0, o.design); K.rs(39); return K.pic([-41, 41, -41, 41, 0, 56], gP(d, c) + gP(d, 'url(#hg-iv)') + gP('M-27-2C-24-18-10-24 4-23C20-22 30-12 28-1C26 10 10 14-1 13C-14 12-29 8-27-2Z', iHi(c), gO(0.85)) + gP('M-24-1C-20-13-8-17 4-16C16-15 25-8 24 0C18 8 8 9 0 9S-20 6-24-1Z', shade(c, 0.9), gO(0.4)) + gL('M-14-43C-18-30-24-20-30-12M12-43C16-30 26-22 34-6M-31 10C-18 18 18 18 32 9', shade(c, 0.74), 1.4, gO(0.6)) + gP('M-5-49q5-5 11 0l-2.5 5h-6z', shade(c, 0.8)) + inStyleBadge(o.design, 0, -4, 44, 23), 1, 1).out().replace('scale(1 1)', 'scale(' + (o.r & 1 ? -1 : 1) + ' 1)');
  },
  korb(c, o) {
    const m = o.r & 1 ? -1 : 1, rim = '#c79a66', K = iM(0, o.design); let w = ''; for (let i = 0; i < 15; i++) { const a = (i + 0.5) / 15 * Math.PI, x = Math.cos(a), y = Math.sin(a); w += 'M' + gn(KR * 34 * x) + ' ' + gn(KS * 34 * y) + 'L' + gn(KR * 39 * x) + ' ' + gn(KS * 39 * y - IC * 18); }
    return K.rs(39).pic([-40, 40, -40, 40, 0, 34], iLa([[0, 33], [9, 37], [18, 39]], rim) + gL(w, '#8d6340', 1.1, gO(0.6)) + '<path d="M' + gn(-KR * 36) + ' ' + gn(-IC * 9 + 2) + 'A' + gn(KR * 37) + ' ' + gn(KS * 37) + ' 0 0 0 ' + gn(KR * 36) + ' ' + gn(-IC * 9 + 2) + '" fill="none" stroke="#8d6340" stroke-width="1.2" opacity=".6"/>' + iEl(18, 39, mix(rim, '#ffffff', 0.2)) + iEl(17.4, 35, '#8d6340') + iEl(13, 33, c) + iEl(14, 27, iHi(c), gO(0.7)) + inStyleBadge(o.design, 0, -10, 44, 22) + (o.dog === false ? '' : '<g transform="translate(' + 1 * m + ' -4) scale(' + m * 1.04 + ' 1.04)">' + iDogNap() + '</g>'), 0, 1).out();
  },
  kratz(c, o) {
    const K = iM(o.r, o.design), l = () => { let d = ''; for (let z = 10; z < 118; z += 5) d += 'M' + gn(-KR * 7) + ' ' + gn(-IC * z) + 'A' + gn(KR * 7) + ' ' + gn(KS * 7) + ' 0 0 0 ' + gn(KR * 7) + ' ' + gn(-IC * z); return gL(d, '#a98a5e', 1.3, gO(0.75)); };
    K.sh(-32, 32, -22, 22).soft([-33, 33, -24, 24, 0, 7], shade(c, 0.92), 2).cyl(16, 0, 7, 118, 7, '#d8bd92', {x: l()}).soft([-31, 5, -21, 21, 7, 42], shade(c, 0.96), 4, {f: () => gC(0, -16, 11, '#3b2f2a') + gC(0, -16, 11, 'none', ' stroke="' + shade(c, 0.76) + '" stroke-width="2"')}).soft([-32, 6, -22, 22, 42, 47], iHi(c), 2);
    return K.soft([-8, 34, -20, 20, 118, 125], c, 3).wire([[-4, 17, 118], [-4, 17, 96]], '#c9b38a', 1.3).pic([-8, 0, 13, 21, 86, 97], gC(0, -5, 5, '#c97f5e') + gL('M-3-5q3 3 6-1', '#fff', 0.9, gO(0.6))).pic([-4, 30, -16, 16, 125, 156], o.cat === false ? '' : iCat(0, 1, 0.92, o.k === 'night'), 1).out();
  },
  teppich(c, o) {
    const li = mix(c, '#fff8ea', 0.78), W = 108, H = 75; let fr = '', d = '', e = ''; for (let i = -12; i <= 12; i++) fr += 'M' + -W + ' ' + i * 6 + 'h-7M' + W + ' ' + i * 6 + 'h7';
    for (let i = -4; i <= 4; i++) { const x = i * 22; d += 'M' + x + ' -40l10 40-10 40-10-40z'; e += 'M' + x + ' -18l4.500 18-4.5 18-4.5-18z'; }
    return iM(o.r, o.design).flat([-115, 115, -75, 75, 0, 0.5], gR(-W + 2, -H + 3, W * 2 + 2, H * 2 + 2, '#1d1420', gO(0.16) + ' rx="2"') + gL(fr, li, 2) + gR(-W, -H, W * 2, H * 2, c) + gR(-W + 6, -H + 7, W * 2 - 12, H * 2 - 14, li) + gR(-W + 10, -H + 11, W * 2 - 20, H * 2 - 22, c) + (o.design >= 3 ? inStyleBadge(o.design, 0, 0, W * 2 - 20, H * 2 - 22) : gP(d, li) + gP(e, shade(c, 0.72))) + gL('M' + (-W + 16) + ' -53H' + (W - 16) + 'M' + (-W + 16) + ' 53H' + (W - 16), li, 2)).out();
  },
  rund(c) { const l = mix(c, '#fff8ea', 0.76), e = (r, f, ex) => iEl(0.5, r, f, ex); return gE(3, 2.5, KR * 88, KS * 88, '#1d1420', gO(0.16)) + e(88, l) + e(82, c) + e(66, l) + e(61, mix(c, '#fff8ea', 0.3)) + e(42, l) + e(37, c) + e(15, l) + e(85, 'none', ' stroke="' + shade(c, 0.86) + '" stroke-width="1.2" stroke-dasharray="2 4"' + gO(0.8)); },
  monst(c, o) {
    const lf = (x, y, r, z, k) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + z + ')">' + gP('M0 0C-7-3-10-1-15-5C-20-9-22-16-21-22L-14-19L-20-27C-18-35-11-41 0-44C11-41 18-35 20-27L14-19L21-22C22-16 20-9 15-5C10-1 7-3 0 0Z', k) + gP('M0 0C-7-3-10-1-15-5C-20-9-22-16-21-22L-14-19L-20-27C-18-35-11-41 0-44Z', '#fff', gO(0.1)) + gL('M0 1V-39M0-10L-12-9M0-10L12-9M0-20L-14-24M0-20L14-24M0-30L-8-34M0-30L8-34', shade(k, 0.72), 1, gO(0.7)) + gE(-7, -15, 1.7, 2.6, shade(k, 0.6)) + gE(7, -16, 1.7, 2.6, shade(k, 0.6)) + '</g>';
    const m = o.r & 1 ? -1 : 1; return gE(4, 2, 30, 14, 'url(#hg-ish)') + iLa([[0, 14], [26, 18]], c) + iLa([[24, 19.5], [30, 20]], iHi(c)) + iEl(30, 20, iHi(c)) + iEl(29.4, 16.5, '#5b4232') + '<g transform="translate(0 2) scale(' + m * 0.92 + ' .92)">' + gL('M0-26Q-6-50-22-64M0-26Q-2-60-8-84M0-26Q4-56 14-80M0-26Q8-46 26-56M0-26Q-10-38-26-40M0-26Q10-36 28-34', '#4c7a45', 2.2) + lf(-8, -80, -8, 0.92, '#4c8f57') + lf(14, -76, 20, 0.88, '#3f7f4c') + lf(-21, -62, -48, 0.86, '#3f7f4c') + lf(25, -54, 58, 0.84, '#4c8f57') + lf(-24, -40, -78, 0.62, '#5fa469') + lf(26, -34, 84, 0.6, '#5fa469') + lf(2, -50, 4, 0.74, '#5fa469') + '</g>';
  },
  pflanze(c) { return iTo(10, 15, c) + '<g transform="translate(0 2) scale(1.02)">' + INBL.pflanze + '</g>'; },
  kaktus(c) { return iTo(9, 11, c) + '<g transform="translate(0 2) scale(1.04)">' + iC(-6, -33, 12, 24, '#5f9a68', 6) + iC(-13, -26, 5, 10, '#5f9a68', 2.5) + iC(8, -29, 5, 11, '#5f9a68', 2.5) + gR(-10, -19, 6, 4, '#548b5c', ' rx="2"') + gR(4, -22, 6, 4, '#548b5c', ' rx="2"') + gL('M-2.5-30v19M2.500-30v19', '#437550', 0.9, gO(0.7)) + gL('M-6-26l-2-1M-6-20l-2 0M6-27l2-1M6-15l2 0M0-33.5v-2', '#f4ead0', 0.8) + gC(0, -34, 2.8, '#e58aa0') + gC(0, -34, 1, '#ffe08a') + '</g>'; },
  vase(c, o) {
    const se = o.se || 'summer', st = (d, k) => gL(d, k || '#5b8f55', 1.6); let s = '';
    if (se === 'spring') s += st('M0-19Q-3-34-10-40M0-19V-44M0-19Q4-34 10-41') + [[-11, -40, '#e8697f'], [0, -45, '#f0b43c'], [11, -41, '#b07cc6']].map(p => gP('M' + (p[0] - 4.5) + ' ' + (p[1] - 5) + 'l2.500 3 2-4.5 2 4.5 2.5-3q1.500 9-4.5 10.5q-6-1.5-4.5-10.5z', p[2])).join('') + gP('M-2-24q-10-4-12-13q9 3 12 13zM2-24q9-6 10-14q-8 4-10 14z', '#6fae6a');
    else if (se === 'autumn') s += st('M0-19Q-6-34-12-42M0-19Q1-36 2-48M0-19Q6-32 13-39', '#8a5a34') + [[-12, -42, -30, '#d9652a'], [2, -47, 4, '#e9a23a'], [13, -39, 36, '#b9472f'], [-6, -33, -58, '#eebf4f'], [8, -32, 62, '#d9652a']].map(p => '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')">' + gP('M0 4C-6 2-8-3-6-7l3 1-1-5 4 2 4-2-1 5 3-1C8-3 6 2 0 4Z', p[3]) + '</g>').join('');
    else if (se === 'winter') s += st('M0-19Q-5-36-13-45M0-19Q2-38 3-50M0-19Q6-34 14-42', '#6b4a30') + [[-4, -30, -30], [-9, -39, -36], [1, -34, 4], [3, -44, 4], [6, -32, 36], [11, -39, 42]].map(p => '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')">' + gL('M0 4V-6M0 1l-5-3M0 1l5-3M0-2l-4-3M0-2l4-3', '#3f7f5c', 1.5) + '</g>').join('') + [[-7, -34], [4, -40], [10, -36], [-1, -29]].map(p => gC(p[0], p[1], 1.9, '#cf3a40')).join('');
    else s += st('M0-19Q-4-34-10-39M0-19Q1-34 1-44M0-19Q6-32 12-38') + [[-10, -39, 0.82], [1, -44, 1], [12, -37, 0.8]].map(p => '<g transform="translate(' + p[0] + ' ' + p[1] + ') scale(' + p[2] + ')">' + [0, 45, 90, 135, 180, 225, 270, 315].map(a => '<ellipse cx="0" cy="-5.2" rx="2.4" ry="4" fill="#f4b92f" transform="rotate(' + a + ')"/>').join('') + gC(0, 0, 3.2, '#6b4226') + '</g>').join('') + gP('M-2-26q-9-1-12-7q9-1 12 7z', '#6fae6a');
    return gE(1.5, 1, 14, 7, 'url(#hg-ish)') + iLa([[0, 6], [2, 9], [7, 12.5], [12, 13.4], [17, 12], [23, 7.4], [27, 6]], c) + gL('M-11.6-9.5q11.600 6.5 23.2 0', '#fff', 1.5, gO(0.6)) + iEl(27, 6, iHi(c)) + iEl(26.6, 4.6, shade(c, 0.5)) + '<g transform="translate(0 0)">' + s + '</g>';
  },
  buch(c, o) {
    const K = iM(o.r, o.design), b = (q, k) => K.box(q, k, {ng: 1, f: (W, H) => gR(-W / 2 + 3, -H + 1.4, W - 3, H - 2.8, '#fbf7ee') + gL('M' + (-W / 2 + 4) + ' ' + -H / 2 + 'h' + (W - 5), '#d9d2c3', 0.8), r: (W, H) => gR(-W / 2 + 1, -H + 1.4, W - 2, H - 2.8, '#fbf7ee')}); K.sh(-18, 18, -13, 13);
    b([-19, 18, -13, 13, 0, 7], '#3f6f8f'); b([-16, 19, -12, 12, 7, 13], '#c97f5e'); b([-18, 15, -12, 11, 13, 19], '#5e8a63');
    return K.pic([-6, 6, -6, 6, 19, 32], gC(0, -5.5, 5.8, '#d2453d') + gC(0, -5.5, 5.8, 'url(#hg-ih)') + gE(-2, -7.6, 1.7, 2.1, '#fff', gO(0.5)) + gL('M0-10.5q.500-2 2-2.5', '#6b4226', 1.2) + gP('M1-11q4-3 6-.5q-3 2.5-6 .5z', '#6fae6a'), 0, 1).out();
  },
  globus(c, o) { return '<g transform="scale(' + (o.r & 1 ? -1 : 1) + ' 1)">' + gE(1.5, 1, 17, 8, 'url(#hg-ish)') + iLa([[0, 12], [4, 11]], '#7a5335') + iEl(4, 11, '#96704c') + iC(-2, -12, 4, 9, '#d5a64a', 1) + gL('M-14-37A17.500 17.5 0 1 0 10-11.5', '#d5a64a', 2.4) + gC(0, -27, 14.8, '#5fa3cf') + gP('M-11-35C-6-41 1-41 3-37C2-32-4-33-5-28C-8-27-12-30-11-35ZM2-26C7-29 13-28 14-25C13-19 9-14 5-14C5-19 0-21 2-26ZM-9-21C-6-23-3-21-3-17C-5-15-9-17-9-21ZM7-38q3 0 5 4q-4 1-5-4z', '#8fbf76') + gC(0, -27, 14.8, 'url(#hg-ih)', gO(0.8)) + gE(-5, -33, 4, 3, '#fff', gO(0.3)) + '</g>'; },
  tee(c, o) { return '<g transform="scale(' + (o.r & 1 ? -1.04 : 1.04) + ' 1.04)">' + gE(-1, 1, 24, 8, 'url(#hg-ish)') + gP('M-9-11L-21-19L-23-16.5L-11-4Z', c) + gE(-22, -17.8, 2.2, 1.6, shade(c, 0.6), ' transform="rotate(35 -22 -17.8)"') + gL('M7-15Q18-16 15-7T5-2', c, 3) + gE(-3, -6.5, 11.5, 9.8, c) + gE(-3, -6.5, 11.5, 9.8, 'url(#hg-ih)') + gE(-3, -13.6, 6.6, 3.5, shade(c, 0.8)) + gP('M-9.4-14Q-9-19-3-19.5Q3-19 3.4-14Q-3-10.5-9.4-14Z', iHi(c)) + gC(-3, -20.4, 1.9, shade(c, 0.8)) + gE(17, 1.6, 8, 4, '#e9e2d3') + gP('M12-6H23Q23 2 17.5 2T12-6Z', '#fbf7ee') + gE(17.5, -6, 5.5, 2.8, '#fffdf8') + gE(17.5, -5.8, 4.4, 2, '#b06a32') + '</g>'; },
  obst() { return gE(1.5, 1, 21, 10, 'url(#hg-ish)') + iLa([[0, 9], [3, 13], [8, 19], [12, 21]], '#e9e2d3') + gL('M-18-5q18 11 36 0', '#7f9ab8', 1.5) + iEl(12, 21, '#fffdf8') + iEl(11, 18.5, '#d5ccba') + gC(-8, -12, 6, '#d2453d') + gC(-9.5, -14, 1.6, '#fff', gO(0.45)) + gC(7, -13, 6, '#e8963a') + gC(5.6, -15, 1.4, '#fff', gO(0.4)) + gP('M-4-8C-7-14-4-18-1-22C2-18 5-14 3-8Z', '#b9c94f') + gL('M-1-22v-2.5', '#6b4226', 1.2) + gP('M-14-7C-8 1 8 1 15-10C12-5 4-3-2-4C-8-5-11-7-14-7Z', '#f4cf4a'); },
  platte(c, o) {
    const K = iM(o.r, o.design); K.sh(-26, 26, -20, 20); K.box([-27, 27, -21, 21, 1, 12], c, {ng: 1, f: (W, H) => iMa(W, 1, c) + iK(18, -5.5, 1.9) + iK(12, -5.5, 1.4), t: () => gC(-5, 0, 18.5, '#26242c') + gC(-5, 0, 14, 'none', ' stroke="#5a5866" stroke-width=".9"') + gC(-5, 0, 10, 'none', ' stroke="#5a5866" stroke-width=".8"') + '<g class="in-pl">' + gC(-5, 0, 5.6, '#c97f5e') + gR(-6, -5, 2, 4, '#fff', gO(0.8)) + '</g>' + gC(-5, 0, 1, '#fffdf7') + gL('M21-14L20 4L9 11', '#c7ced6', 2.2) + gC(21, -14, 3, '#8b919c')});
    return K.box([-27, 27, -22.5, -21, 12, 37], '#dfe8ee', {ng: 1}).out();
  },
  tanne(c, o) {
    const g = ['#2f7050', '#3a8059', '#469065'], K = {'#c8433f': ['#c8433f', '#e2b24a', '#f2e6cf'], '#5f86b8': ['#5f86b8', '#d9e1ea', '#8fb0d8'], '#e0a23c': ['#e0a23c', '#c8433f', '#5f86b8', '#8a5a8c']}[c] || ['#c8433f', '#e2b24a', '#f2e6cf'];
    let s = iC(-5, -30, 10, 24, '#7a5335', 1);
    [[0, -22, 52, 46, 0], [0, -54, 42, 42, 1], [0, -85, 32, 38, 2], [0, -112, 21, 32, 1]].forEach((t, i) => { const y = t[1], w = t[2], h = t[3], n = 7 - i; let d = 'M0 ' + gn(y - h) + 'C' + gn(w * 0.3) + ' ' + gn(y - h * 0.5) + ' ' + gn(w * 0.7) + ' ' + gn(y - 14) + ' ' + w + ' ' + (y - 6); for (let k = 0; k < n; k++) { const a = (k + 0.5) / n, b = (k + 1) / n, X = u => w * Math.cos(u * Math.PI), Y = u => y - 6 + w * 0.32 * Math.sin(u * Math.PI); d += 'Q' + gn(X(a) * 1.03) + ' ' + gn(Y(a) + 8) + ' ' + gn(X(b)) + ' ' + gn(Y(b)); } d += 'C' + gn(-w * 0.7) + ' ' + gn(y - 14) + ' ' + gn(-w * 0.3) + ' ' + gn(y - h * 0.5) + ' 0 ' + gn(y - h) + 'Z'; s += gP(d, g[t[4]]) + gP(d, 'url(#hg-iv)') + gL('M' + gn(-w * 0.8) + ' ' + gn(y - 9) + 'Q0 ' + gn(y + 14) + ' ' + gn(w * 0.62) + ' ' + gn(y - 19), '#e9cd86', 1.7, gO(0.85)); });
    [[-34, -27], [-12, -16], [14, -18], [37, -29], [-24, -54], [4, -44], [27, -60], [-15, -80], [12, -82], [-6, -104], [9, -112]].forEach((p, i) => { const k = K[i % K.length]; s += gC(p[0], p[1], 4.4, k) + gC(p[0] - 1.3, p[1] - 1.4, 1.3, '#fff', gO(0.75)); });
    [[-42, -33], [-23, -20], [2, -26], [25, -24], [-33, -46], [-10, -52], [16, -62], [-24, -74], [2, -82], [20, -78], [-10, -92], [4, -124], [0, -102]].forEach((p, i) => { s += gC(p[0], p[1], o.on ? 2.1 : 1.6, o.on ? '#fff3bf' : '#f3dca5', o.on ? ' class="in-tw" style="animation-delay:-' + (i * 0.37).toFixed(2) + 's"' : ''); });
    s += gP(vStar(0, -148, 13, 5.6, 5), '#f2c14e') + gP(vStar(0, -148, 8, 3.4, 5), '#ffe69a');
    const M = iM(o.r, o.design), bx = (b, k, l) => M.box(b, k, {ng: 1, f: W => gR(-2.5, -40, 5, 40, l), r: W => gR(-2.5, -40, 5, 40, l), l: W => gR(-2.5, -40, 5, 40, l), t: () => { const x = (b[0] + b[1]) / 2, y = (b[2] + b[3]) / 2; return gR(x - 2.5, b[2], 5, b[3] - b[2], l) + gR(b[0], y - 2.5, b[1] - b[0], 5, l) + gP('M' + x + ' ' + y + 'c-9-9-15-2 0 0c-9 9-2 15 0 0c9 9 15 2 0 0c9-9 2-15 0 0z', l); }});
    M.rs(50).cyl(0, 0, 0, 15, 14, '#a9402f', {tc: '#c5523f', i: '#5b3a22'}).pic([-20, 20, -20, 20, 15, 170], '<g transform="translate(0 15)">' + s + '</g>', 1, 0.92);
    bx([-44, -20, 24, 48, 0, 20], K[1] || c, K[0]); bx([20, 42, 26, 48, 0, 14], K[0], '#fff4dd'); return M.out();
  },
  umzug(c, o) {
    c = '#c9a067'; const t = '#e3d3ae', K = iM(o.r, o.design), b = (q, k, f) => K.box(q, k, {ng: 1, f: f, t: () => gR((q[0] + q[1]) / 2 - 4, q[2], 8, q[3] - q[2], t, gO(0.85)) + gL('M' + q[0] + ' ' + (q[2] + q[3]) / 2 + 'H' + q[1], shade(k, 0.74), 1)});
    K.sh(-42, 42, -25, 24); b([-43, 5, -25, 19, 0, 36], c, (W, H) => gR(-4, -H, 8, 12, t, gO(0.85)) + gL('M-19-15h13M-19-9h9', '#7a5f38', 1.8)); b([7, 43, -20, 16, 0, 26], shade(c, 0.95), (W, H) => gR(-3.5, -H, 7, 9, t, gO(0.85)) + gP('M8-8c-3-3.5-7 0 0 5c7-5 3-8.5 0-5z', '#b4533a')); b([-37, -3, -18, 14, 36, 58], mix(c, '#ffffff', 0.08), (W, H) => gR(-3, -H, 6, 8, t, gO(0.85)));
    return K.out();
  },
  stehl(c, o) { const k = o.on ? mix(c, '#ffe9b0', 0.6) : mix(c, '#ffffff', 0.3); return gE(3, 2, 20, 11, 'url(#hg-ish)') + iLa([[0, 17], [3, 16]], '#5a5561') + iEl(3, 16, '#77717f') + iC(-1.8, -IC * 132, 3.6, IC * 130, '#6b6573', 1) + (o.on ? iEl(124, 23, '#ffe9a8') : '') + iLa([[124, 24], [163, 15]], k, '') + iEl(163, 15, o.on ? '#fff3c4' : shade(c, 0.72)) + (o.on ? gE(0, -IC * 161, 9, 4.4, '#fffbe6') : '') + gP('M' + gn(-KR * 24) + ' ' + gn(-IC * 124) + 'A' + gn(KR * 24) + ' ' + gn(KS * 24) + ' 0 0 0 ' + gn(KR * 24) + ' ' + gn(-IC * 124), 'none', ' stroke="' + shade(c, 0.8) + '" stroke-width="2"') + iEl(163, 15, 'none', ' stroke="' + shade(c, 0.8) + '" stroke-width="1.8"') + gL('M13-84v13', '#d5a64a', 1) + gC(13, -70, 1.8, '#d5a64a'); },
  tischl(c, o) { const k = o.on ? mix(c, '#ffe9b0', 0.6) : mix(c, '#ffffff', 0.3); return gE(1.5, 1, 15, 7.5, 'url(#hg-ish)') + iLa([[0, 7], [3, 9.5], [9, 12], [15, 10.5], [22, 5.5], [27, 4]], '#f1ebe0') + gL('M-10-8.5q10 6 20 0', c, 2.2, gO(0.7)) + gR(-1.5, -26, 3, 6, '#8b7a5a') + iLa([[32, 18.5], [56, 11]], k) + iEl(56, 11, o.on ? '#fff3c4' : shade(c, 0.72)) + (o.on ? gE(0, -IC * 55, 6, 3, '#fffbe6') : '') + iEl(56, 11, 'none', ' stroke="' + shade(c, 0.82) + '" stroke-width="1.4"') + gP('M' + gn(-KR * 18.5) + ' ' + gn(-IC * 32) + 'A' + gn(KR * 18.5) + ' ' + gn(KS * 18.5) + ' 0 0 0 ' + gn(KR * 18.5) + ' ' + gn(-IC * 32), 'none', ' stroke="' + shade(c, 0.82) + '" stroke-width="1.6"'); },
  // Fußpunkt ist die Mitte des Schirms unten, das Kabel endet oben an einer kleinen Rosette
  haenge(c, o) { const d = [[0, 32], [5, 31.4], [11, 29], [17, 24.5], [22, 18], [26, 10], [28, 5]], T = o.cord || 82; return gL('M0-28V-' + gn(IC * T), '#4a4550', 1.8) + iLa([[T - 2, 5], [T, 7]], '#e9e2d3') + iEl(T, 7, '#fbf7ee') + (o.on ? gE(0, 3, KR * 30, KS * 34, '#fff3c4', gO(0.9)) : '') + iLa(d, c) + iLa([[27, 5], [36, 4]], shade(c, 0.76)) + iEl(36, 4, shade(c, 0.9)) + gP('M-20-6C-19-13-12-18-5-19', 'none', ' stroke="#fff" stroke-width="2.6" stroke-linecap="round"' + gO(0.45)) + gP('M' + gn(-KR * 32) + ' 0A' + gn(KR * 32) + ' ' + gn(KS * 32) + ' 0 0 0 ' + gn(KR * 32) + ' 0', 'none', ' stroke="' + shade(c, 0.8) + '" stroke-width="2"'); },
  kerzen(c, o) { return gE(1.5, 1, 21, 10.5, 'url(#hg-ish)') + iLa([[0, 17], [2.5, 19.5]], '#d5a64a') + iEl(2.5, 19.5, '#ecca7c') + iEl(2.3, 16.5, '#dcb25a') + [[2, -4, 25, 5.4], [-10, 1, 16, 5], [10, 2, 12, 4.8]].map(p => '<g transform="translate(' + p[0] + ' ' + (p[1] - 1.5) + ')">' + iLa([[0, p[3]], [p[2], p[3]]], '#fbf3e2') + iEl(p[2], p[3], '#fffaf0') + gL('M0 ' + gn(-IC * p[2]) + 'v-3', '#4a4550', 1) + (o.on ? '<g class="in-fi">' + gP('M0 ' + gn(-IC * p[2] - 12) + 'q3.900 5.6 0 9q-3.9-3.4 0-9z', '#ffb13c') + gP('M0 ' + gn(-IC * p[2] - 8) + 'q2 2.9 0 4.7q-2-1.8 0-4.7z', '#fff6d0') + '</g>' : '') + '</g>').join(''); },
  // --- An der Wand: gezeichnet wird auf der Wandfläche, 0/0 ist die Mitte. o.r 0 rechte Wand, 1 linke Wand
  lkette(c, o) {
    const bu = c === '#ff9aa8', at = t => { const h = t < 0.5 ? t * 2 : t * 2 - 1; return [-105 + t * 210, -14 + 4 * 24 * h * (1 - h)]; }; let s = gL('M-105-14Q-52.5 34 0-14Q52.5 34 105-14', '#6b6573', 1.4) + gC(-105, -14, 2.6, '#8b7a5a') + gC(0, -14, 2.6, '#8b7a5a') + gC(105, -14, 2.6, '#8b7a5a');
    for (let i = 0; i < 18; i++) { const p = at((i + 0.5) / 18), k = bu ? LBC[i % 6] : '#ffdf8f'; s += (o.on ? gC(p[0], p[1] + 5, 9, 'url(#hg-igl)', gO(0.8) + ' class="in-tw" style="animation-delay:-' + (i * 0.41 % 3.6).toFixed(2) + 's"') : '') + gR(p[0] - 1.5, p[1] - 0.5, 3, 3, '#6b6573') + gE(p[0], p[1] + 5.6, 2.9, 4, o.on ? k : mix(k, '#c9c3b4', 0.4)) + gC(p[0] - 0.9, p[1] + 4.4, 1, '#fff', gO(0.8)); } return s;
  },
  // w und h sind die Maße des Fensters, 0/0 ist seine Mitte
  gard(c, o) {
    const w = o.w || 118, h = o.h || 108, X = w / 2 + 17, y = -h / 2 - 15, b = h / 2 + 30; let s = '';
    [-1, 1].forEach(m => { const x = k => gn(m * k), d = 'M' + x(X) + ' ' + gn(y) + 'H' + x(w * 0.2) + 'C' + x(w * 0.23) + ' ' + gn(y + h * 0.42) + ' ' + x(w * 0.35) + ' ' + gn(y + h * 0.58) + ' ' + x(X - 13) + ' ' + gn(y + h * 0.68) + 'C' + x(X - 9) + ' ' + gn(y + h * 0.82) + ' ' + x(X - 14) + ' ' + gn(b - 8) + ' ' + x(X - 17) + ' ' + gn(b) + 'H' + x(X + 3) + 'Z'; s += gP(d, '#1d1420', gO(0.13) + ' transform="translate(' + (o.r ? -3 : 3) + ' 4)"') + gP(d, c) + gP(d, 'url(#hg-id)', gO(0.8)) + gL([0.3, 0.42, 0.52].map(k => 'M' + x(X - (X - w * 0.2) * (1 - k)) + ' ' + gn(y + 2) + 'Q' + x(X - (X - w * 0.34) * (1 - k)) + ' ' + gn(y + h * 0.44) + ' ' + x(X - 4 - 7 * (1 - k)) + ' ' + gn(y + h * 0.66)).join('') + 'M' + x(X - 9) + ' ' + gn(y + h * 0.72) + 'Q' + x(X - 5) + ' ' + gn(b - 20) + ' ' + x(X - 9) + ' ' + gn(b - 1), shade(c, 0.72), 1.7, gO(0.6)) + gL('M' + x(X + 1) + ' ' + gn(y + h * 0.655) + 'L' + x(X - 14.5) + ' ' + gn(y + h * 0.69), '#e2c377', 4.4) + gL('M' + x(X - 1) + ' ' + gn(y + 1) + 'V' + gn(y + h * 0.6), '#fff', 1.7, gO(0.25)); });
    const k = 'M' + gn(-X) + ' ' + gn(y) + 'H' + gn(X) + 'V' + gn(y + 13) + [...Array(8)].map((_, i) => 'q' + gn(-X / 8) + ' ' + (i % 2 ? 4.5 : 6) + ' ' + gn(-X / 4) + ' 0').join('') + 'Z';
    return s + gP(k, iHi(c)) + gP(k, 'url(#hg-iv)') + gL('M' + gn(-X - 7) + ' ' + gn(y - 1.5) + 'H' + gn(X + 7), '#a9794c', 5) + gL('M' + gn(-X - 6) + ' ' + gn(y - 2.8) + 'H' + gn(X + 6), '#d8ae7c', 1.4) + iK(-X - 9, y - 1.5, 4) + iK(X + 9, y - 1.5, 4);
  },
  bild(c, o) {
    const M = {
      '#7fa3c4': gR(-27, -19, 54, 38, '#cfe3f1') + gC(13, -10, 4.5, '#fbe3a0') + gP('M-27 8L-12-10L-2 1L8-13L27 9V19H-27Z', '#7fa3c4') + gP('M-12-10L-16.5-4.5L-12-6.5L-8-4.5ZM8-13L2.5-5L8-8L13-5.5Z', '#fff') + gP('M-27 9Q-12 2 4 9T27 7V19H-27Z', '#7fae7a') + gP('M-27 14Q0 7 27 14V19H-27Z', '#5e9460'),
      '#5fa7b8': gR(-27, -19, 54, 38, '#fbd9a8') + gR(-27, -19, 54, 14, '#f6b98a', gO(0.6)) + gC(0, 0, 9, '#f2805c') + gR(-27, 0, 54, 19, '#4f97ab') + gL('M-7 4h14M-10 8.5h20M-5 13h10', '#ffd9a0', 1.5, gO(0.9)) + gL('M-25 6h8M15 5h9M-23 14h10M14 13h9', '#8fcad6', 1.2) + gP('M10-1h10l-2.5 3.5h-6zM14.5-1V-12L21-2z', '#fdf8ee'),
      '#d8604f': gR(-27, -19, 54, 38, '#f3ead6') + gL('M0 18Q-3 6 0-3M0 10Q8 8 12 1', '#5e8a63', 1.8) + gP('M0-2C-13-1-14-15-5-15C-3-19 4-19 5-15C14-15 13-1 0-2Z', '#d8604f') + gP('M0-3C-5-5-6-11 0-13C6-11 5-5 0-3Z', '#b9433a') + gC(0, -8, 2.6, '#33282a') + gP('M12 1q-6-1-7-6q6 0 7 6z', '#7fae7a') + gP('M-1 12q-9 0-11-7q9 0 11 7z', '#7fae7a'),
      '#dba94a': gR(-27, -19, 54, 38, '#f7efe0') + gC(-9, -3, 11, '#c97f5e') + gR(-2, -12, 20, 24, '#6284ae', gO(0.85)) + gP('M-22 15L-6-1L6 15Z', '#dba94a', gO(0.92)) + gL('M12-15q10 8 3 18t6 14', '#33323c', 1.5) + gC(18, -11, 3, '#33323c'),
      '#e8964a': gR(-27, -19, 54, 38, '#bcd0c0') + gP('M-15 19C-15 8-8 4 0 4S15 8 15 19Z', '#e8964a') + gC(0, -2, 11, '#e8964a') + gP('M-10-6L-9-17L-2-11ZM10-6L9-17L2-11Z', '#e8964a') + gP('M-8-9L-7.5-14L-4-11ZM8-9L7.5-14L4-11Z', '#f4b183') + gE(0, 2.5, 5.5, 4, '#fdf2e3') + gE(-4.5, -3, 1.7, 2.4, '#3f6212') + gE(4.5, -3, 1.7, 2.4, '#3f6212') + gP('M-1.3 1h2.6L0 2.8z', '#c4595f') + gL('M0-13v4M-3-12v3M3-12v3', '#c4703a', 1.3) + gP('M-9 9q9 4 18 0v3q-9 4-18 0z', '#4f7ea8')
    };
    return iRm(o.r, -36, -28, 72, 56, '#a9794c', gR(-31, -23, 62, 46, '#fffdf7') + (M[c] || M['#7fa3c4']) + gR(-27, -19, 54, 38, 'none', ' stroke="#1d1420" stroke-opacity=".16" stroke-width="1"') + gP('M-27 19L4-19H14L-17 19Z', '#fff', gO(0.13)));
  },
  galerie(c, o) { const f = (x, y, w, h, s) => '<g transform="translate(' + (x + w / 2) + ' ' + (y + h / 2) + ')">' + iRm(o.r, -w / 2, -h / 2, w, h, c, gR(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, '#fffdf7') + s) + '</g>'; return f(-58, -34, 40, 32, gR(-13, -9, 26, 18, '#cfe3f1') + gP('M-13 9L-4-4L2 3L6-2L13 9Z', '#6f9f78')) + f(-13, -42, 30, 40, gE(0, 3, 6, 9, '#c97f5e') + gC(0, -9, 5, '#dba94a')) + f(22, -32, 36, 30, gC(-4, 0, 6, '#6284ae') + gC(5, 1, 4.5, '#cf939d')) + f(-44, 3, 34, 38, gL('M0 11V-3', '#5e8a63', 1.5) + gP('M0-2C-8-3-7-11 0-12C7-11 8-3 0-2Z', '#cf939d') + gP('M0 6q-7 0-8-6q7 0 8 6zM0 8q7 0 8-6q-7 0-8 6z', '#86a58a')) + f(-5, 3, 50, 32, gR(-19, -10, 38, 20, '#f6c98f') + gC(6, -1, 5, '#fff1cf') + gR(-19, 3, 38, 7, '#5fa7b8')); },
  uhr(c, o) { const m = o.min == null ? 610 : o.min, [a, b] = iVor(o.r, 4); let t = ''; for (let i = 0; i < 12; i++) { const w = i * Math.PI / 6, r = i % 3 ? 13.5 : 12; t += 'M' + gn(Math.sin(w) * r) + ' ' + gn(-Math.cos(w) * r) + 'L' + gn(Math.sin(w) * 15.5) + ' ' + gn(-Math.cos(w) * 15.5); } return gC(a * 1.6, 5, 21, '#1d1420', gO(0.15)) + gC(0, 0, 21, shade(c, 0.72)) + gC(a / 2, b / 2, 21, shade(c, 0.72)) + '<g transform="translate(' + gn(a) + ' ' + gn(b) + ')">' + gC(0, 0, 21, c) + gC(0, 0, 21, 'url(#hg-iv)') + gC(0, 0, 17.5, '#fffdf7') + gL(t, '#4a4550', 1.4) + '<g class="in-hh" transform="rotate(' + gn((m % 720) / 2) + ')">' + gL('M0 2V-8.5', '#33323c', 2.8) + '</g><g class="in-mm" transform="rotate(' + gn((m % 60) * 6) + ')">' + gL('M0 3V-13', '#33323c', 1.9) + '</g>' + gC(0, 0, 2, '#c5523f') + '</g>'; },
  spiegel(c, o) { const [a, b] = iVor(o.r, 3); return gE(a * 1.6, 5, 25, 37, '#1d1420', gO(0.15)) + gE(0, 0, 25, 37, shade(c, 0.7)) + gE(a / 2, b / 2, 25, 37, shade(c, 0.7)) + '<g transform="translate(' + gn(a) + ' ' + gn(b) + ')">' + gE(0, 0, 25, 37, c) + gE(0, 0, 25, 37, 'url(#hg-ih)') + gE(0, 0, 21.5, 33.5, 'url(#hg-ims)') + gP('M-14 20L6-31Q12-28 15-22L-5 32Q-10 28-14 20Z', '#fff', gO(0.4)) + '</g>'; },
  // Brett und Hängeschrank sind Körper mit Tiefe, sie werden wie Möbel gezeichnet. 0/0 ist die Mitte auf halber Tiefe
  brett(c, o) { const K = iM(o.r, o.design); [-34, 34].forEach(x => K.wire([[x, -10, -9], [x, -10, 0], [x, 8, 0]], '#4a4550', 3)); return K.box([-48, 48, -12, 12, 0, 4], c, {ng: 1, t: () => iMa(96, 24, c)}).out(); },
  hschrank(c, o) { return iM(o.r, o.design).box([-34, 34, -16, 15, -28, 25], c, {f: (W, H) => [-32, 1].map(x => iTu(x, 3 - H, 31, H - 6, c) + gR(x + 5, 8 - H, 21, H - 16, '#dfeaf0', ' rx="1" stroke="' + shade(c, 0.8) + '" stroke-width="1"') + gR(x + 5, -H / 2, 21, 1.8, iHi(c)) + iC(x + 8, -H / 2 - 10, 5, 10, '#c97f5e', 1) + iC(x + 16, -H / 2 - 7, 6, 7, '#7f9ab8', 1) + gE(x + 15, -9.5, 7, 2.2, '#fffdf7') + gE(x + 15, -12, 7, 2.2, '#f3efe6')).join('') + iGrf(-5, -24, 10) + iGrf(3, -24, 10)}).box([-35, 35, -16, 16, 25, 28], c, {ng: 1}).out(); },
  pinn(c, o) { const n = Math.min(8, o.open == null ? 5 : o.open), P = [[-28, -15, -5], [-9, -17, 4], [11, -14, -3], [29, -16, 6], [-27, 9, 4], [-8, 8, -4], [11, 10, 5], [29, 8, -5]], K = ['#fff2a8', '#ffd3c7', '#cfe6d2', '#cfe0f3']; return iRm(o.r, -41, -30, 82, 60, '#a9794c', gR(-37, -26, 74, 52, '#d9b27c') + gL('M-30-20h.01M-20-10h.01M-4-22h.01M8-6h.01M22-20h.01M30 0h.01M-32 2h.01M-14 20h.01M2 0h.01M18 20h.01M32 18h.01M-24 14h.01', '#b98a55', 1.8) + P.slice(0, n).map((p, i) => '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')">' + gR(-7, -8, 15, 17, '#1d1420', gO(0.14)) + gR(-7.5, -9, 15, 17, K[i % 4]) + gL('M-4.5-2h9M-4.5 1.5h7M-4.5 5h8', '#7a7466', 1.1) + gC(0, -7.5, 2.1, ['#c5523f', '#3f6f8f', '#5e8a63'][i % 3]) + '</g>').join('')); },
  kal(c, o) { const d = pYmd(o.day || '2026-12-24'); return iRm(o.r, -16, -22, 32, 45, '#e9e2d3', gR(-16, -22, 32, 43, '#fffdf7') + gP('M-16-22H16V-8H-16Z', '#c5523f') + gP('M-16-22H16V-8H-16Z', 'url(#hg-iv)') + gC(-9, -22, 1.8, '#8b919c') + gC(9, -22, 1.8, '#8b919c') + '<text x="0" y="-11.5" font-size="8.6" font-weight="800" text-anchor="middle" fill="#fff" letter-spacing=".6">' + MONTHS[d.getMonth()].slice(0, 3).toUpperCase() + '</text><text x="0" y="12.5" font-size="21" font-weight="800" text-anchor="middle" fill="#33323c">' + d.getDate() + '</text>' + gL('M-11 17h22', '#d9d2c3', 1)); },
  urk(c, o) { const n = o.best == null ? 12 : o.best; return iRm(o.r, -31, -24, 62, 47, '#d5a64a', gR(-28, -21, 56, 41, '#fffaf0') + gR(-25, -18, 50, 35, 'none', ' stroke="#d5a64a" stroke-width=".9"') + '<text x="0" y="-9" font-size="6.8" font-weight="800" text-anchor="middle" fill="#8a6a2c" letter-spacing=".5">LERNSERIE</text><text x="0" y="6.5" font-size="16" font-weight="800" text-anchor="middle" fill="#33323c">' + n + '</text><text x="-5" y="13.5" font-size="6" font-weight="700" text-anchor="middle" fill="#7a7466">' + (n === 1 ? 'Tag' : 'Tage') + '</text>' + gP('M14 9l-3 13 5-3 5 3-3-13z', '#c5523f') + gP(vStar(16, 8, 7, 5.4, 10), '#e0b24a') + gC(16, 8, 3.6, '#f6dc94')); },
  traum() { let w = ''; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = (i + 4) * Math.PI / 6; w += 'M' + gn(Math.sin(a) * 15) + ' ' + gn(-Math.cos(a) * 15) + 'L' + gn(Math.sin(b) * 15) + ' ' + gn(-Math.cos(b) * 15); } const f = (x, y, h, k) => gL('M' + x + ' ' + y + 'V' + (y + h), '#cbb48a', 1.2) + gC(x, y + h - 4, 1.9, '#d5a64a') + '<g transform="translate(' + x + ' ' + (y + h) + ')">' + gP('M0-2C-5 4-5 13 0 19C5 13 5 4 0-2Z', k) + gL('M0-2V19M0 5l-3-3M0 5l3-3M0 11l-3-3M0 11l3-3', '#fff', 0.8, gO(0.65)) + '</g>'; return '<g transform="translate(0 -16)">' + gL('M0-17V-24', '#cbb48a', 1.4) + '<g class="in-sw">' + gC(0, 0, 16, 'none', ' stroke="#b98a58" stroke-width="3.4"') + gL(w, '#f3ead6', 1.1) + gC(0, 0, 2.4, '#6f93c4') + f(-10, 13, 12, '#7b98b6') + f(0, 16, 20, '#e9e2d3') + f(10, 13, 12, '#b99bc8') + '</g></g>'; },
  mond(c, o) { const on = o.on, f = on ? '#ece0b8' : '#c5c0b2'; return gE(1.5, 1, 16, 8, 'url(#hg-ish)') + iLa([[0, 13], [3, 12]], '#a9794c') + iEl(3, 12, '#c99d6c') + gL('M-9-5Q-14-10-13-17M9-5Q14-10 13-17', '#a9794c', 3) + (on ? gC(0, -21, 29, 'url(#hg-imo)') : '') + gC(0, -21, 16, on ? '#fdf6dc' : '#dcd8cc') + gC(-6, -26, 3.6, f) + gC(5, -17, 4.7, f) + gC(6, -29, 2.5, f) + gC(-5, -13, 2.5, f) + gC(0, -21, 16, 'url(#hg-ih)', gO(on ? 0.35 : 0.8)); },
  fee(c, o) { const p = [[0, 11], [3, 13], [20, 13], [26, 10]]; return gE(1.5, 1, 14, 7, 'url(#hg-ish)') + iLa(p, '#cfe3e6', gO(0.62)) + iEl(4, 12, '#6f9f78') + iEl(5, 9, '#86b38c', gO(0.7)) + gL('M-6-4q-1-6 1-9M-4-4q2-4 4-5M5-4q0-7 3-9', '#5e8a63', 1.3) + [[-5, -13, 0], [4, -9, 1.2], [1, -17, 2.1]].map(q => '<g class="in-fly" style="animation-delay:-' + q[2] + 's">' + (o.on ? gC(q[0], q[1], 7, 'url(#hg-igl)') : '') + gC(q[0], q[1], 1.9, o.on ? '#f6ffb5' : '#c9d38a') + '</g>').join('') + gL('M-9.5-16V-5', '#fff', 1.8, gO(0.7)) + iLa([[26, 10.5], [32, 10.5]], '#d5a64a') + iEl(32, 10.5, '#ecca7c'); },
  stern(c, o) { const p = [[4, 15], [10, 14], [16, 11], [20, 7], [22, 3]]; return gE(1.5, 1, 17, 8, 'url(#hg-ish)') + iLa([[0, 14], [5, 15]], '#4a4870') + iLa(p, '#6b689c') + iEl(22, 3, '#8a87bd') + [[-7, -9, 2.8], [2, -13, 3.2], [8, -7, 2.6], [-1, -5, 2]].map(q => gP(vStar(q[0], q[1], q[2], q[2] * 0.42, 5), o.on ? '#fff6c4' : '#a9a6cf')).join('') + (o.on ? gE(0, -16, 20, 14, 'url(#hg-imo)') : '') + gC(9, 3.5, 1.3, o.on ? '#9be8a8' : '#8a88b0'); },
  himmel(c, o) {
    const w = '#a9794c', v = mix(c, '#ffffff', 0.42), K = iBed(iM(o.r, o.design), c, w, 1), P = [[-78, -104], [78, -104], [-78, 104], [78, 104]]; P.forEach(p => K.box([p[0] - 3, p[0] + 3, p[1] - 3, p[1] + 3, 0, 186], w, {ng: 1}));
    P.forEach(p => { const sx = p[0] < 0 ? 1 : -1, sy = p[1] < 0 ? 1 : -1; K.soft([Math.min(p[0] + sx * 3, p[0] + sx * 18), Math.max(p[0] + sx * 3, p[0] + sx * 18), p[1] - 2.5, p[1] + 2.5, 24, 180], v, 2.4, {f: iFa(v), b: iFa(v), l: iFa(v), r: iFa(v)}).soft([p[0] - 2.5, p[0] + 2.5, Math.min(p[1] + sy * 3, p[1] + sy * 26), Math.max(p[1] + sy * 3, p[1] + sy * 26), 24, 180], v, 2.4, {f: iFa(v), b: iFa(v), l: iFa(v), r: iFa(v)}); });
    const be = (W, H) => { let d = 'M' + -W / 2 + ' ' + -H + 'h' + W + 'v' + (H - 6); const n = Math.round(W / 24); for (let i = 0; i < n; i++) d += 'q' + gn(-W / n / 2) + ' 9 ' + gn(-W / n) + ' 0'; d += 'Z'; let t = ''; for (let i = 0; i < n; i++) t += gP(vStar(-W / 2 + (i + 0.5) * W / n, -H / 2 + 1, 4, 1.7, 5), '#f2d487'); return gP(d, v) + gP(d, 'url(#hg-iv)') + t; };
    // Himmel als Rahmen mit Bogenrand, durchsichtig, damit das Bett darunter zu sehen ist
    K.box([-81, 81, 101, 104.5, 165, 186], v, {ng: 1, f: be, b: be, l: be, r: be}).box([-81, 81, -104.5, -101, 165, 186], v, {ng: 1, f: be, b: be}).box([-81, -77.5, -101, 101, 165, 186], v, {ng: 1, l: be, r: be}).box([77.5, 81, -101, 101, 165, 186], v, {ng: 1, l: be, r: be});
    return K.out();
  }
};
