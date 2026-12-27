// Zweiter Hund (v45, 2026-12-23): ein Golden Retriever. Er hat eine eigene Runde vor dem ersten Hund und schläft nachts in seiner Hälfte
// der Doppelhütte. Alle drei Minuten spielen die beiden miteinander, siehe spStart. GGO: h sein Platz, t das andere Ende der Runde, n sein Eingang,
// a die Größe von der Seite, b im Sitzen, d die Dauer einer Runde, p der Anteil einer Pause (dieselben Anteile stehen im Stil bei hgp).
const GGO = {h: [598, 410], t: [290, 410], n: [755, 409], a: 0.93, b: 0.98, d: 34, p: 0.38};
// Fell des Golden Retrievers (v48, 2026-12-23): sechs Töne von den dunklen Ohren bis zur hellen Brust. Jeder Körperteil ist ein weicher Umriss aus
// Punkten [x, y, h], h ist die Länge der Haarbüschel ab diesem Punkt. Darauf liegen viele kleine Strähnen in Wuchsrichtung f (Grad, 0 nach rechts,
// 90 nach unten), ihr Ton kommt aus t(x, y) von 0 dunkel bis 5 hell. Gerechnet wird jeder Teil nur einmal (GOFE)
const GOFE = {};
const goC = q => (q.k === 'night' ? ['#9a6030', '#bd8240', '#d8a257', '#e9bc78', '#f4d4a0', '#fce9c8', '#3fae83'] : ['#985a22', '#b97a34', '#d1974a', '#e3b165', '#f0cc90', '#fae5c0', '#2b9169']);
const GON = '#1f1512';
// geschlossene Kurve durch die Punkte, vier Stützstellen je Abschnitt
function goLi(p) {
  const r = [], n = p.length; for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n]; for (let k = 0; k < 4; k++) { const t = k / 4, g = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); r.push([g(0), g(1), b[2] || 0]); } }
  return r;
}
const goIn = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
// o: t Ton, f Wuchsrichtung, g Abstand, l Länge, w Breite der Strähnen, b Ton der Fläche, z Streuung der Töne
function goFell(id, C, p, o) {
  let G = GOFE[id];
  if (!G) {
    const r = goLi(p), R = Math.PI / 180, fl = typeof o.f === 'function' ? o.f : () => o.f, to = typeof o.t === 'function' ? o.t : () => o.t, d = ['', '', '', '', '', '']; let z = 7; for (const c of id) z = (z * 31 + c.charCodeAt(0)) % 9973;
    const rnd = () => (z = (z * 1103 + 377) % 9973) / 9973, g = o.g || 2.6, l = o.l || 6, w = o.w || 1; let u = 'M' + gn(r[0][0]) + ' ' + gn(r[0][1]);
    r.forEach((a, i) => { const b = r[(i + 1) % r.length], h = a[2] * (0.7 + 0.6 * rnd()), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, s = (fl(mx, my) + 16 * (rnd() - 0.5)) * R, tx = mx + Math.cos(s) * h, ty = my + Math.sin(s) * h; if (h && !goIn(r, mx + Math.cos(s) * 0.6, my + Math.sin(s) * 0.6)) { u += 'Q' + gn(a[0] + (tx - a[0]) * 0.55 + (mx - b[0]) * 0.35) + ' ' + gn(a[1] + (ty - a[1]) * 0.55 + (my - b[1]) * 0.35) + ' ' + gn(tx) + ' ' + gn(ty) + 'Q' + gn(b[0] + (tx - mx) * 0.3) + ' ' + gn(b[1] + (ty - my) * 0.3) + ' ' + gn(b[0]) + ' ' + gn(b[1]); const v = Math.max(0, Math.min(5, Math.round(to(mx, my) + (rnd() - 0.5) * Math.min(1.4, o.z || 1.4)))), ix = mx - Math.cos(s) * l * 0.8, iy = my - Math.sin(s) * l * 0.8; d[v] += 'M' + gn(a[0]) + ' ' + gn(a[1]) + 'Q' + gn(a[0] + (tx - a[0]) * 0.55 + (mx - b[0]) * 0.2) + ' ' + gn(a[1] + (ty - a[1]) * 0.55 + (my - b[1]) * 0.2) + ' ' + gn(tx) + ' ' + gn(ty) + 'Q' + gn(b[0] + (tx - mx) * 0.2) + ' ' + gn(b[1] + (ty - my) * 0.2) + ' ' + gn(b[0]) + ' ' + gn(b[1]) + 'L' + gn(ix) + ' ' + gn(iy) + 'Z'; } else u += 'L' + gn(b[0]) + ' ' + gn(b[1]); });
    const xs = r.map(a => a[0]), ys = r.map(a => a[1]), x1 = Math.max(...xs), y1 = Math.max(...ys);
    for (let y = Math.min(...ys); y < y1; y += g) for (let x = Math.min(...xs); x < x1; x += g) {
      const px = x + rnd() * g, py = y + rnd() * g, a = (fl(px, py) + 26 * (rnd() - 0.5)) * R, n = l * (0.65 + 0.7 * rnd()), ex = px + Math.cos(a) * n, ey = py + Math.sin(a) * n, k = (rnd() - 0.5) * n * 0.36, m = w * (0.7 + 0.6 * rnd()), v = Math.round(to(px, py) + (rnd() - 0.5) * (o.z || 2.1));
      if (!goIn(r, px, py) || !goIn(r, ex, ey)) continue;
      const cx = (px + ex) / 2 - Math.sin(a) * k, cy = (py + ey) / 2 + Math.cos(a) * k, ox = Math.sin(a) * m, oy = Math.cos(a) * m;
      d[Math.max(0, Math.min(5, v))] += 'M' + gn(px) + ' ' + gn(py) + 'Q' + gn(cx + ox) + ' ' + gn(cy - oy) + ' ' + gn(ex) + ' ' + gn(ey) + 'Q' + gn(cx - ox) + ' ' + gn(cy + oy) + ' ' + gn(px) + ' ' + gn(py);
    }
    G = GOFE[id] = [u + 'Z', d];
  }
  return gP(G[0], C[o.b]) + G[1].map((e, i) => (e ? gP(e, C[i], gO(0.8)) : '')).join('');
}
// Beine von der Seite: vorn v, hinten h, Drehpunkt oben bei 0, die Pfote steht bei y 20
const GOB = 5, goLg = P => P.map(p => [p[0], p[1] + GOB * Math.max(0, Math.min(1, p[1] / 13)), p[2]]);
function goBein(C, x, k, v, weg) {
  const c = weg ? C.map(a => shade(a, 0.76)) : C;
  const s = v ? goFell('bv', c, goLg([[-5.4, -7], [4.6, -7.6], [5, -1], [3.7, 6], [2.9, 12], [3, 15.4], [6, 16.8], [6.8, 19.2], [5.6, 20], [-2.4, 20], [-3, 17], [-2.8, 13, 2.6], [-3.5, 7, 4], [-5, 1, 3.6], [-6, -3]]), {b: 2, f: (a, b) => (a < -1.4 ? 116 : 92), t: (a, b) => (a < -2 ? 4.5 : 2.6 + (a > 2 ? -0.7 : 0) + (b > 13 ? 1.2 : 0)), g: 1.9, l: 4.6, w: 0.75})
    : goFell('bh', c, goLg([[-7, -12], [4, -13], [9.6, -6], [8.6, 1], [4, 6], [0.8, 10.4], [0.6, 15], [4.6, 16.8], [5.4, 19.2], [4.2, 20], [-3.8, 20], [-4.6, 16.4], [-5.2, 11.4, 1.8], [-8, 7, 4.4], [-10.8, 1, 5], [-11, -6, 2.5]]), {b: 2, f: (a, b) => (a < -5 ? 108 : b > 8 ? 92 : 112), t: (a, b) => (a < -6 ? 4.5 : 2.5 + (a > 4 ? -0.6 : 0) + (b > 14 ? 1.2 : 0)), g: 2.1, l: 5.4, w: 0.85});
  return '<g transform="translate(' + x + ' ' + (-20 - GOB) + ')"><g class="hu-l ' + k + '">' + s + gL(v ? 'M2.200 24.700v-1.500M4.300 24.700v-1.300' : 'M.8 24.700v-1.500M2.900 24.700v-1.300', c[0], 0.6) + '</g></g>';
}
// Von der Seite, Füße bei 0, Blick nach rechts. Dieselben Klassen wie bei huSide, damit Beine, Kopf und Schwanz sich genauso bewegen
function goSide(q) {
  const C = goC(q), W = q.win, H = C[6];
  let s = goBein(C, -11, 'b', 0, 1) + goBein(C, 17, 'c', 1, 1);
  // Fahne: der lange, buschige Schwanz, fast waagerecht getragen
  s += '<g transform="translate(-22 ' + (-35 - GOB) + ')"><g class="hu-t">' + goFell('sw', C, [[4, -3.4], [-6, -2.6], [-14, -4], [-21, -8.4], [-26.4, -14.6, 2], [-27, -9, 4], [-23.6, -2.4, 5], [-17, 2.8, 6], [-9.6, 4.8, 5], [-2, 4.2, 2], [4, 4]], {b: 3, f: (x, y) => (y > -3 - (x + 6) * (x + 6) * 0.016 + 3 ? 128 : 190 + Math.max(0, -x - 8) * 1.6), t: (x, y) => 2 + (y + 4 + (x + 6) * (x + 6) * 0.018) * 0.38, g: 2, l: 7, w: 0.9}) + '</g></g>';
  // Rumpf: gerader Rücken, tiefe Brust, lange helle Haare an Brust und Bauch
  s += '<g transform="translate(0 ' + -GOB + ')">' + goFell('ru', C, [[19, -41], [10, -41.4], [0, -39.6], [-12, -40], [-20, -38.8], [-25.6, -33.6], [-26.4, -26], [-21, -20], [-12, -20.6, 3], [-4, -18.6, 4.6], [6, -17, 5], [14, -16.4, 4.6], [21, -18.6, 4], [26, -25, 3], [26, -34, 1]], {b: 2, f: (x, y) => (x > 17 ? 104 : y > -23 ? 128 : 172 - Math.max(0, y + 38) * 2.2), t: (x, y) => 1.9 + Math.max(0, y + 31) * 0.17 + Math.max(0, x - 14) * 0.22 + (y < -37.6 ? 0.9 : 0), g: 2.1, l: 7, w: 0.95}) + '</g>';
  s += goBein(C, -16, 'a', 0) + goBein(C, 13, 'd', 1);
  // Kopf: Hals mit dichter Krause, breiter Schädel, Absatz vor der geraden Schnauze, Schlappohr auf Augenhöhe
  let h = goFell('ha', C, [[-3, -20], [-7.6, -12], [-10.6, -4], [-12.4, 4, 3], [-7, 8, 4], [0, 12, 5.4], [7, 13, 5.4], [11.6, 8, 4], [13.6, 0, 2.6], [13, -7], [8, -16]], {b: 3, f: (x, y) => (x > 4 ? 96 : 122), t: (x, y) => 2 + (x + 4) * 0.2 + Math.max(0, y) * 0.07, g: 2, l: 7.2, w: 1});
  h += W ? gL('M-10.200 .4Q1 7.600 13.600 -1', H, 6.4) + gP('M-7.600 2.400l-7.600 9 5.200 3.600 7.200-10z', H) + gL('M-13 9.400l5 3.600', '#fff', 1.3, gO(0.85)) : gL('M-10.200 -1.200Q0 5.800 13.400 -1.800', H, 3) + gC(5.4, 4.8, 2.2, '#d9b45a') + gC(4.8, 4.2, 0.7, '#fff3cf');
  h += '<g transform="translate(13 -9.600)"><g class="hu-m">' + gP('M-3-1.500C0 3.600 6 5.400 11.600 3.200C13.600 2.200 13.800 .4 13.200-1L0-3Z', C[3]) + gP('M0-1.500C3 2.200 8 3.200 12.200 1.400L12.600-1.200Z', '#5e2327') + gP('M2-.8C4.600 2.600 8.600 3.800 12 2.200C13.800 1 13.200-1.200 11.200-1.500Z', '#e8808a') + gL('M4.600.2Q8 1.900 11.400 .7', '#c9606d', 0.5) + '</g></g>';
  h += goFell('ko', C, [[-4.4, -16], [-3, -22], [1.6, -26.200], [7, -27.200], [11.6, -25.600], [14.6, -22], [17, -19.200], [22, -18.500], [26.400, -18.200], [28.800, -16.400], [28.600, -12.200], [25.600, -9.600], [20, -8.800], [15, -7.600, 1], [10, -4.400, 2.4], [4, -3, 2.6], [-2, -6, 1.5], [-4.6, -11]], {b: 3, f: (x, y) => (x > 15 ? 176 : y < -20 ? 200 : 128), t: (x, y) => (x > 15 ? 3.1 + (y + 16) * 0.22 : 2.5 + (y + 18) * 0.1 + (x > 8 && y > -15 ? 0.8 : 0)), g: 1.6, l: 3.7, w: 0.62});
  // Schnauze: Nasenrücken hell, Lefze mit dunklem Rand, Nase mit Nasenloch
  h += gL('M17.200-18.400Q22-17.700 25.600-17.500', C[5], 0.8, gO(0.5)) + gL('M27.800-11.400C25-8.700 20.400-8.400 16-9.800Q14.600-10.400 13.800-11.800', '#4a2c1c', 0.95) + gP('M25.200-18.800C27.600-20 31-18.800 31-16.200C31-14 28.600-12.900 27-13.700C25.200-14.700 24.200-17.600 25.200-18.800Z', GON) + gE(28, -18, 1.5, 0.6, '#8b7b76', gO(0.9)) + gP('M29.500-15.600q1.100-.6 1.300.5q-.8.9-1.700.4z', '#000') + gL('M27.700-13.600l.2 2', '#4a2c1c', 0.7);
  h += gC(20.4, -12.4, 0.35, C[0]) + gC(22.4, -13.2, 0.35, C[0]) + gC(22.6, -11.4, 0.35, C[0]);
  // Auge: mandelförmig, dunkelbraun, dunkler Lidrand
  h += gE(12.2, -18.6, 3.2, 2.9, C[1], gO(0.35)) + '<g class="gs-blink">' + gP('M9.800-18.400C10.600-20.800 13.600-21.200 15-18.600C14-16.700 11.200-16.500 9.800-18.400Z', GON) + gE(12.5, -18.7, 1.5, 1.6, '#5a3216') + gC(12.7, -18.7, 0.9, '#120b08') + gC(13.2, -19.5, 0.55, '#fff') + '</g>' + gL('M10-22.600q2.400-1.400 4.200.2', C[5], 1, gO(0.5));
  h += '<g transform="translate(0 -20)"><g class="hu-o">' + goFell('oh', C, [[-3.6, -2.4], [1, -4], [5.4, -1.6], [7.4, 3], [7, 8.600, 1.4], [4.6, 13.4, 2.4], [1, 15.6, 2.4], [-2.4, 13, 2], [-4.8, 8], [-5.2, 2]], {b: 1, f: (x, y) => 84 + (x < 0 ? 12 : 0), t: (x, y) => 1.3 - y * 0.06 + (y < 0 ? 0.8 : 0) + (x > 4 ? 0.6 : 0), g: 1.6, l: 5, w: 0.75}) + '</g></g>';
  return s + '<g transform="translate(17 ' + (-34 - GOB) + ')"><g class="hu-k">' + h + '</g></g>';
}
// Kopf von vorn, Mitte der Nase bei 0, 0. zu: Augen geschlossen
function goKopf(C, zu) {
  const sp = (a, f) => a + '<g transform="scale(-1 1)">' + (f || a) + '</g>';
  let s = goFell('kv', C, [[0, -17.8], [5.6, -16.6], [10.200, -12.6], [12, -6], [11.6, 0, 1.4], [9.400, 5, 2.2], [5.6, 8.8, 1.6], [0, 10], [-5.6, 8.8, 1.6], [-9.400, 5, 2.2], [-11.6, 0, 1.4], [-12, -6], [-10.200, -12.6], [-5.6, -16.6]], {b: 3, f: (x, y) => (y < -5 ? -90 + x * 7 : 90 - x * 5), t: (x, y) => (Math.abs(x) < 2 && y < -4 ? 4.2 : 2.6 + (y > 2 ? 0.8 : 0) - (Math.abs(x) > 8 ? 0.5 : 0)), g: 1.6, l: 3.8, w: 0.65});
  // Augen mit dunklem Rand, darüber helle Brauen
  s += sp(gE(-5.8, -5.6, 3.3, 3, C[1], gO(0.38)) + gL('M-8.400-9.500q2.400-1.700 4.300 0', C[5], 1.1, gO(0.5)));
  if (zu) s += gL('M-8.200-5.600q2.400 1.900 4.800 0M3.400-5.600q2.400 1.900 4.800 0', GON, 1.2);
  else s += '<g class="gs-blink">' + sp(gP('M-8.400-5.200C-7.600-7.900-4.400-8-3.300-5C-4.400-3.300-7.200-3.200-8.400-5.200Z', GON) + gE(-5.8, -5.5, 1.6, 1.7, '#5a3216') + gC(-5.8, -5.5, 1, '#120b08')) + gC(-5.2, -6.4, 0.6, '#fff') + gC(6.4, -6.4, 0.6, '#fff') + '</g>';
  // breite Schnauze, Nase, Lefzen
  if (!zu) s += gP('M-4 5.200Q0 7 4 5.200Q4.400 10.200 0 10.600Q-4.400 10.200-4 5.200Z', '#5e2327') + gP('M-2.900 6.400Q0 5.300 2.900 6.400C3.300 10 2.600 12.800 0 12.900C-2.600 12.800-3.300 10-2.900 6.400Z', '#e8808a') + gL('M0 7.200v3.600', '#c9606d', 0.6);
  s += goFell('sv', C, [[0, -4.6], [3.2, -3.4], [5.8, 0], [7, 3.6], [5.2, 6.4, 0.8], [2, 6.4], [0, 5], [-2, 6.4], [-5.2, 6.4, 0.8], [-7, 3.6], [-5.8, 0], [-3.2, -3.4]], {b: 4, f: (x, y) => (y < -1 ? -90 : 90 - x * 9), t: (x, y) => 4.4 - (y < -1 ? 0.7 : 0), g: 1.5, l: 2.8, w: 0.55});
  s += gL('M0 2.400V4.800C-1.200 6.900-4 7.200-6 5.200M0 4.800C1.200 6.900 4 7.200 6 5.200', '#4a2c1c', 0.95) + gP('M-3.700-1.500C-2.600-3.200 2.600-3.200 3.700-1.500C4.200.4 1.600 2.700 0 2.700C-1.600 2.700-4.200.4-3.700-1.500Z', GON) + gE(-0.4, -1.7, 1.9, 0.6, '#8b7b76', gO(0.9)) + sp(gE(-1.8, 0.3, 0.8, 0.55, '#000'));
  s += sp(gC(-3.6, 3.4, 0.33, C[1]) + gC(-5, 2.6, 0.33, C[1]) + gC(-4.8, 4.2, 0.33, C[1]));
  // Ohren: setzen auf Augenhöhe an und hängen an den Wangen
  const o = goFell('ov', C, [[-7.6, -14.4], [-11, -14.2], [-14.6, -10.6], [-16.2, -4], [-16, 2.6, 2], [-13.8, 6.6, 2.6], [-11.2, 6.2, 1.6], [-9.8, 1], [-9.2, -5], [-7.6, -10]], {b: 1, f: (x, y) => 98 + (x + 11) * 3, t: (x, y) => 1.2 - y * 0.05 + (x < -14 ? 0.5 : 0), g: 1.5, l: 4.8, w: 0.72});
  return s + sp(o);
}
// Pfote von vorn
const goPfo = (C, x, y) => gE(x, y, 4.8, 2.9, C[4]) + gE(x, y - 1, 3.6, 1.5, C[5], gO(0.7)) + gL('M' + gn(x - 1.6) + ' ' + gn(y - 0.4) + 'v2.300M' + gn(x + 1.6) + ' ' + gn(y - 0.4) + 'v2.300', C[1], 0.75);
// Sitzt und schaut her
function goSit(q) {
  const C = goC(q), W = q.win, H = C[6], sp = a => a + '<g transform="scale(-1 1)">' + a + '</g>';
  let s = '<g class="gs-wag">' + goFell('sf', C, [[8, -9], [16, -9.6], [23, -13], [27.6, -19.4], [29, -26, 1.6], [32, -20, 3], [32, -13, 4], [28, -7, 4], [21, -3, 3], [13, -1.6], [8, -2]], {b: 3, f: (x, y) => (x > 24 ? 70 - (y + 12) * 5 : 20), t: (x, y) => 2.2 + (x + y * 0.4 - 10) * 0.13, g: 2, l: 6, w: 0.9}) + '</g>';
  // Keulen und Hinterpfoten, Rumpf, dann die lange helle Brust
  s += sp(goFell('kl', C, [[-6, -18], [-13, -18], [-18.6, -12], [-19.6, -5, 1.6], [-17, -0.6], [-8, -0.6], [-5, -8]], {b: 2, f: (x, y) => 110 + x * -1.5, t: (x, y) => 2 + (y + 10) * -0.05 + (x < -16 ? 0.9 : 0), g: 2, l: 5.4, w: 0.9}) + gE(-14.4, -1.7, 5.6, 2.6, C[4]) + gL('M-17-1.800v1.900M-14.200-1.600v1.900', C[1], 0.7));
  s += goFell('rs', C, [[0, -40], [7, -39], [11.6, -31, 1.6], [13.4, -20, 1.8], [12.6, -11, 1], [9, -5], [0, -4], [-9, -5], [-12.6, -11, 1], [-13.4, -20, 1.8], [-11.6, -31, 1.6], [-7, -39]], {b: 2, f: (x, y) => 90 - x * 2.6, t: (x, y) => 3.2 - Math.abs(x) * 0.12, g: 2, l: 6.4, w: 0.95});
  // Vorderbeine
  s += sp(goFell('vs', C, [[-2, -23], [-7.8, -23], [-9.4, -14, 1.8], [-8.8, -6, 1.2], [-8.4, -2], [-2.2, -2], [-1.6, -8]], {b: 3, f: (x, y) => 92 - (x + 5) * 2, t: (x, y) => 3 - Math.abs(x + 5) * 0.32 + (y > -6 ? 0.8 : 0), g: 1.7, l: 4.8, w: 0.75})) + gL('M0-13V-3.400', C[0], 1, gO(0.55)) + goPfo(C, -5.2, -1.9) + goPfo(C, 5.2, -1.9);
  s += '<g transform="translate(0 -4)">';
  s += goFell('br', C, [[0, -36], [7, -35], [9.4, -29, 2.6], [8.4, -22, 4], [5, -16.6, 5], [0, -14, 5], [-5, -16.6, 5], [-8.4, -22, 4], [-9.4, -29, 2.6], [-7, -35]], {b: 4, f: (x, y) => 90 - x * 3.4, t: (x, y) => 4.6 - Math.abs(x) * 0.13, g: 1.9, l: 7, w: 1});
  s += gL('M-8.800-32.600Q0-26.600 8.800-32.600', H, W ? 6 : 3) + (W ? gP('M-4-31l-6.600 2.600 2.200 9.800 5-1.600z', H) + gL('M-8-21.200l5-1.300', '#fff', 1.3, gO(0.85)) : gC(0, -27.6, 2.3, '#d9b45a') + gC(-0.6, -28.2, 0.7, '#fff3cf'));
  return s + '<g transform="translate(0 -42.500)">' + goKopf(C) + '</g></g>';
}
// Wälzt sich auf dem Rücken, die Beine in der Luft
function goRoll(q) {
  const C = goC(q), F = C.map(a => shade(a, 0.78));
  const leg = (x, y, c, k) => '<g transform="translate(' + x + ' ' + y + ')"><g class="hr-l ' + k + '">' + goFell('rb', c, [[-5, 4], [-4.6, -4, 1.6], [-3, -12], [-3.4, -18], [0, -20.6], [4, -19], [3.4, -12], [5, -4, 1], [5, 4]], {b: 2, f: 80, t: (x, y) => 2.8 + (y < -14 ? 1.4 : 0), g: 1.8, l: 4.4, w: 0.75}) + gL('M-.6-20.200v1.800M1.600-20v1.700', c[0], 0.6) + '</g></g>';
  let s = '<g transform="translate(-24 -5)"><g class="hr-t">' + goFell('rt', C, [[4, -4], [-6, -4.4], [-15, -2, 2], [-22, 2.6, 2], [-16, 4.6, 1], [-6, 4.8], [4, 4]], {b: 3, f: 172, t: (x, y) => 3.2 + (y < 0 ? 0.8 : 0), g: 1.8, l: 6.4, w: 0.9}) + '</g></g><g class="hr-j">';
  s += leg(-13, -14, F, 'b') + leg(10, -15, F, 'd') + goFell('rr', C, [[-27, -5], [-26, -13], [-17, -18, 1.4], [-6, -18.6, 1.8], [6, -18.6, 2.2], [17, -17.4, 2.2], [23, -11], [21, -3], [10, 0], [-2, 0], [-22, 0]], {b: 3, f: (x, y) => (y < -11 ? 214 : 176), t: (x, y) => 1.8 + Math.max(0, -y - 5) * 0.3, g: 2.1, l: 6.4, w: 0.95});
  s += leg(-18, -13, C, 'a') + leg(5, -14, C, 'c');
  // Kopf liegt auf dem Boden, das Kinn nach oben
  s += goFell('rk', C, [[18, -13], [24, -17], [31, -17.6], [36, -16.4], [42, -17], [46.6, -15.4], [47.4, -11.600], [44, -9.200], [39, -8.200], [37.4, -4], [33, -0.4], [26, 0.4], [20, -1]], {b: 3, f: 186, t: (x, y) => 2.4 + Math.max(0, -y - 6) * 0.2, g: 1.7, l: 4.4, w: 0.7}) + gL('M20.400-15Q25-8.400 21.600-.6', C[6], 3.2);
  s += gP('M38-16.400C40-20.800 45.400-21.400 45.800-17.800C45-15.800 41-15.400 38-16.400Z', '#e8808a') + gL('M35.600-13.600Q41-15.400 46.400-14.800', '#4a2c1c', 0.95) + gE(47, -11.8, 2.2, 2.6, GON) + gC(47.6, -12.8, 0.6, '#8b7b76') + gL('M33.800-7q1.700 1.700 3.500 .5', GON, 1.2);
  return s + goFell('ro', C, [[27, -7.600], [31, -5], [32, -1.6, 1], [27, 0.8, 1], [20, 1], [17.4, -0.8], [21, -5]], {b: 1, f: 160, t: 1.3, g: 1.5, l: 4.2, w: 0.7}) + '</g>';
}
// Schläft in seiner Hälfte der Hütte: Kopf auf den Pfoten im Eingang, x und y wie in goLay bei 0
function goNapH(q) {
  const C = goC(q);
  return goPfo(C, -7, -1.8) + goPfo(C, 7, -1.8) + '<g transform="translate(0 -6.800) scale(.84)">' + goKopf(C, true) + '</g>';
}
// Ganzes Bild für Kachel und Stadt
const goAll = (q, x) => '<g transform="translate(' + (x ? [x, GGO.h[1]] : q.k === 'night' ? GGO.n : GGO.h).join(' ') + ') scale(' + (q.k === 'night' ? 1 : GGO.b) + ')">' + (q.k === 'night' ? goNapH(q) : gShadow(-1, -1, 30, 5.2, 1) + goSit(q)) + '</g>';
const goZ = q => (q.lit ? '<g fill="#e8ecff" font-family="Figtree,system-ui,sans-serif" font-weight="700">' + [[14, -48, 13], [24, -58, 10], [32, -66, 7.6]].map(z => '<text class="hu-z" x="' + z[0] + '" y="' + z[1] + '" font-size="' + z[2] + '">z</text>').join('') + '</g>' : '');
// Bellt der erste Hund ein Wildschwein an, sitzt er vor seiner Haustür, und ist dort ein Loch, dann weiter weg
function goPlatz(q) { const z = gsBz(q).concat(q.bout ? [q.bout.p] : []), n = k => !z.includes(k); return [!z.length ? GGO.h[0] : n('d') ? GGO.n[0] : n('b') ? GGO.t[0] : n('c') ? 505 : 412, GGO.h[1]]; }
// Ebene mit dem Golden Retriever. m ist das, was der erste Hund gerade tut (huMode)
function goLay(q, m, keep) {
  if (!q.o('dog2')) { ui.hg = null; return ''; }
  const T = v => gsTint(v, q.k), box = (x, y, w, h, v) => '<svg viewBox="' + [x, y, w, h].join(' ') + '" style="--l:' + x + ';--o:' + y + ';--w:' + w + ';--h:' + h + '" focusable="false">' + v + '</svg>', me = q.own('dog2'), nap = m === 'nap' || (m === 'sit' && q.k === 'night'), go = m === 'go' && me;
  const cls = '<div class="gs-hg ' + (nap ? 'nap' : go ? 'hgo' : 'sit') + (me ? (q.nw === 'dog2' ? ' gs-neu' : '') : ' gs-ghost') + '" aria-hidden="true" style="';
  if (nap) { ui.hg = null; return cls + '--hx:' + GGO.n[0] + ';--hy:' + GGO.n[1] + '"><div class="hu-p">' + box(-30, -78, 76, 84, T(goNapH(q)) + goZ(q)) + '</div></div>'; }
  const [hx, hy] = go ? GGO.h : goPlatz(q), o = ui.hg, now = performance.now() / 1000; let f = 0.12;
  if (go && o && (gsOld || keep)) f = o.x != null ? huFrac(o.x, hx, GGO.t[0], GGO.p) : ((now - o.t) / GGO.d) % 1;
  ui.hg = go ? {t: now - f * GGO.d} : {x: hx};
  return cls + '--T:' + GGO.d + 's;--dg:' + (-f * GGO.d).toFixed(2) + 's;--hx:' + hx + ';--hy:' + hy + ';--tx:' + GGO.t[0] + '"><div class="hu-p">' + box(-60, -68, 120, 74, T(gShadow(0, -0.6, 28, 4.8, 1)) +
    (go ? '<g class="hu-r"><g transform="scale(' + GGO.a + ')"><g class="hu-j">' + T(goSide(q)) + '</g></g></g>' : '') + '<g class="hu-s"><g transform="scale(' + GGO.b + ')">' + T(goSit(q)) + '</g></g>') + '</div></div>';
}

