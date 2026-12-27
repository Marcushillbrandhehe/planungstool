// Grundstück als großes Bild (v25): eine Welt, die breiter ist als das Grundstück, mit Jahreszeiten, Licht und Bewegung.
// Grundstückskoordinaten 0 bis 800 mal 0 bis 460; sichtbar ist immer mindestens GSV, breitere Bilder zeigen mehr Landschaft.
const GSV = {x: 0, y: 14, w: 800, h: 446};
const SEAS = ['spring', 'summer', 'autumn', 'winter'];
const SEAN = {spring: 'Frühling', summer: 'Sommer', autumn: 'Herbst', winter: 'Winter'};
// Jahreszeit nach dem Monat, wie im Wetterdienst: Winter von Dezember bis Februar
const seasonOf = d => SEAS[Math.floor(((+d.slice(5, 7) + 9) % 12) / 3)];
const GSEA = {
  spring: {sky: ['#7fc4f3', '#bfe4fb', '#f1fbf4'], far: ['#c3d6e6', '#a9c2d8'], cap: '#f7fbff', h1: '#b9dcc0', h2: '#a5d79b', h3: '#8fce82', wood: '#6ea287', dec: ['#9ed487', '#f6cfe0', '#c5e6a2', '#fbe3ec'], lawn: ['#7ec76c', '#a3dc88'], nb: ['#97d188', '#b1de9c'], tuft: '#56a84f', hedge: ['#4fa65b', '#3b8f4a', '#79c67c'], leaf: ['#5fb45f', '#86ce78', '#b5e59c'], field: '#f3dd6b'},
  summer: {sky: ['#5fb5f0', '#a6d8f8', '#e8f6fd'], far: ['#b4cde2', '#98b7d2'], cap: '#eef5fb', h1: '#a3cfae', h2: '#86c485', h3: '#6fb86c', wood: '#4c8468', dec: ['#5fae5e', '#4e9d54', '#7cc06a', '#5aa65a'], lawn: ['#5bb058', '#86cd70'], nb: ['#74bb6b', '#92cd80'], tuft: '#3f9447', hedge: ['#2f8a4c', '#236f3c', '#4faa66'], leaf: ['#2f8a4a', '#4aa75c', '#7cc97a'], field: '#f0d684'},
  autumn: {sky: ['#86b6da', '#cfe0e8', '#fdeed4'], far: ['#c2cbd6', '#a9b5c6'], cap: '#f4f6f9', h1: '#cfcfa0', h2: '#d3b873', h3: '#bcae62', wood: '#6b7f5c', dec: ['#e09a3e', '#d4682f', '#ecc04f', '#b9472f'], lawn: ['#98ab55', '#bfc273'], nb: ['#a8b163', '#c4c47c'], tuft: '#7f9242', hedge: ['#5c8a45', '#456f36', '#a9a445'], leaf: ['#c9641f', '#e58c2e', '#f6bd4b'], field: '#c79a5b'},
  winter: {sky: ['#93b7dc', '#c9ddf0', '#f7f2f3'], far: ['#d3e0ee', '#b4c8de'], cap: '#ffffff', h1: '#dbe7f3', h2: '#e8f0f8', h3: '#f2f7fc', wood: '#55787f', dec: ['#6a8d90', '#5b7f84', '#7c9ca0', '#668a8c'], lawn: ['#e3edf7', '#ffffff'], nb: ['#e6eff8', '#f8fbfe'], tuft: '#8fae8c', hedge: ['#2f6f4a', '#22583a', '#4b8a63'], leaf: ['#5b4636', '#5b4636', '#5b4636'], field: '#eef4fa'}
};
const GSKY = {eve: ['#d9806c', '#f6b585', '#fde6bf'], dusk: ['#46459f', '#8f83d3', '#dcc6ee'], night: ['#0b0a28', '#1a184c', '#3a3683']};
// Farbstimmung: Faktor und Zuschlag je Farbkanal
const GTINT = {eve: [[1.02, 0.02], [0.9, 0.01], [0.76, 0.06]], dusk: [[0.62, 0.06], [0.58, 0.05], [0.78, 0.14]], night: [[0.31, 0.03], [0.37, 0.04], [0.52, 0.13]]};
const gsTint = (s, k) => {
  const m = GTINT[k]; if (!m) return s;
  const memo = {};
  return s.replace(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi, h => memo[h] || (memo[h] = '#' + (h.length === 4 ? [1, 2, 3].map(i => h[i] + h[i]) : [1, 3, 5].map(i => h.slice(i, i + 2))).map((v, i) => Math.max(0, Math.min(255, Math.round((parseInt(v, 16) / 255 * m[i][0] + m[i][1]) * 255))).toString(16).padStart(2, '0')).join('')));
};
// Zeichenhelfer
const gn = v => String(Math.round(v * 10) / 10);
const gR = (x, y, w, h, f, ex) => '<rect x="' + gn(x) + '" y="' + gn(y) + '" width="' + gn(w) + '" height="' + gn(h) + '" fill="' + f + '"' + (ex || '') + '/>';
const gC = (x, y, r, f, ex) => '<circle cx="' + gn(x) + '" cy="' + gn(y) + '" r="' + gn(r) + '" fill="' + f + '"' + (ex || '') + '/>';
const gE = (x, y, rx, ry, f, ex) => '<ellipse cx="' + gn(x) + '" cy="' + gn(y) + '" rx="' + gn(rx) + '" ry="' + gn(ry) + '" fill="' + f + '"' + (ex || '') + '/>';
const gP = (d, f, ex) => '<path d="' + d + '" fill="' + f + '"' + (ex || '') + '/>';
const gL = (d, s, w, ex) => '<path d="' + d + '" fill="none" stroke="' + s + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (ex || '') + '/>';
const gO = o => ' opacity="' + o + '"';
const gRnd = seed => { let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };
// bauschige Form: Punkte auf einer Ellipse, dazwischen Bögen nach außen
function gBlob(cx, cy, rx, ry, n, seed) {
  const r = gRnd(seed), p = [];
  for (let i = 0; i < n; i++) { const a = (i + (r() - 0.5) * 0.45) / n * 2 * Math.PI, q = 1 - r() * 0.1; p.push([cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]); }
  let d = 'M' + gn(p[0][0]) + ' ' + gn(p[0][1]);
  for (let i = 1; i <= n; i++) { const b = p[i % n], a = p[i - 1], l = gn(Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.58); d += 'A' + l + ' ' + l + ' 0 0 1 ' + gn(b[0]) + ' ' + gn(b[1]); }
  return d + 'Z';
}
// flache, unregelmäßige Steinplatte
function gFlat(cx, cy, rx, ry, seed) {
  const r = gRnd(seed * 31), n = 7, p = [];
  for (let i = 0; i < n; i++) { const a = (i + (r() - 0.5) * 0.5) / n * 2 * Math.PI, q = 0.9 + r() * 0.16; p.push([cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]); }
  const m = i => { const a = p[i % n], b = p[(i + 1) % n]; return gn((a[0] + b[0]) / 2) + ' ' + gn((a[1] + b[1]) / 2); };
  let d = 'M' + m(0); for (let i = 1; i <= n; i++) d += 'Q' + gn(p[i % n][0]) + ' ' + gn(p[i % n][1]) + ' ' + m(i);
  return d + 'Z';
}
// viele kleine Blätter in einer Ellipse als ein Pfad
function gLeaves(cx, cy, rx, ry, n, seed, s) {
  const r = gRnd(seed); let d = '';
  for (let i = 0; i < n; i++) {
    const a = r() * 2 * Math.PI, q = Math.sqrt(r()), x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q, w = (s || 3) * (0.7 + r() * 0.6), t = r() * 6.283, c = Math.cos(t) * w, e = Math.sin(t) * w;
    d += 'M' + gn(x - c) + ' ' + gn(y - e) + 'Q' + gn(x - e * 0.8) + ' ' + gn(y + c * 0.8) + ' ' + gn(x + c) + ' ' + gn(y + e) + 'Q' + gn(x + e * 0.8) + ' ' + gn(y - c * 0.8) + ' ' + gn(x - c) + ' ' + gn(y - e);
  }
  return d;
}
// Schneehaube auf einer waagerechten Kante von x0 bis x1
function gCap(x0, x1, y, h, seed) {
  const r = gRnd((seed || 1) * 97 + x0), w = x1 - x0, n = Math.max(2, Math.round(w / (h * 2.6))), e = Math.min(h * 1.1, w / 3);
  let d = 'M' + gn(x0) + ' ' + gn(y) + 'C' + gn(x0 - 1.5) + ' ' + gn(y - h * 0.8) + ' ' + gn(x0 + e * 0.4) + ' ' + gn(y - h) + ' ' + gn(x0 + e) + ' ' + gn(y - h) + 'L' + gn(x1 - e) + ' ' + gn(y - h) + 'C' + gn(x1 - e * 0.4) + ' ' + gn(y - h) + ' ' + gn(x1 + 1.5) + ' ' + gn(y - h * 0.8) + ' ' + gn(x1) + ' ' + gn(y);
  for (let i = 0; i < n; i++) d += 'q' + gn(-w / n / 2) + ' ' + gn(h * (0.35 + r() * 0.75)) + ' ' + gn(-w / n) + ' 0';
  return d + 'Z';
}
const gSnow = (x0, x1, y, h, seed) => gP(gCap(x0, x1, y, h, seed), 'url(#hg-snow)');
// Tannenreihe entlang einer Linie, als ein Pfad
function gFirs(x0, x1, yf, step, h0, h1, seed) {
  const r = gRnd(seed); let d = '';
  for (let x = x0; x < x1; x += step * (0.6 + r() * 0.8)) { const h = h0 + r() * (h1 - h0), w = h * 0.3, y = yf(x) + 2; d += 'M' + gn(x) + ' ' + gn(y - h) + 'l' + gn(w * 0.62) + ' ' + gn(h * 0.42) + 'h' + gn(-w * 0.26) + 'l' + gn(w * 0.64) + ' ' + gn(h * 0.58) + 'h' + gn(-w * 2) + 'l' + gn(w * 0.64) + ' ' + gn(-h * 0.58) + 'h' + gn(-w * 0.26) + 'z'; }
  return d;
}
// kahler Baum: Äste nach Stärke sortiert, dazu Schnee auf den flachen Ästen
// Landschaft: Berge, Hügel, Wald, Dorf und Nachbarhäuser
const gH1 = x => 243 + 9 * Math.sin(x / 110 + 0.6) + 5 * Math.sin(x / 47);
const gH2 = x => 268 + 10 * Math.sin(x / 140 + 2.4) + 4 * Math.sin(x / 52 + 1);
const gH3 = x => 294 + 6 * Math.sin(x / 120 + 4.2) + 3 * Math.sin(x / 45 + 0.4);
function gHill(f, bot, x0, x1) { let d = 'M' + x0 + ' ' + bot; for (let x = x0; x <= x1; x += 20) d += 'L' + x + ' ' + gn(f(x)); return d + 'V' + bot + 'Z'; }
const GPEAK = [[-430, 200, 130], [-300, 166, 160], [-140, 196, 125], [-22, 176, 140], [118, 200, 115], [250, 168, 150], [392, 194, 120], [524, 160, 160], [664, 194, 125], [806, 168, 150], [936, 198, 115], [1064, 164, 160], [1214, 192, 135]];
function gsHouse2(x, y, s, wall, roof, q) {
  // schlichtes Nachbarhaus, gleiche Blickrichtung wie das eigene
  const X = v => gn(x + v * s), Y = v => gn(y + v * s), p = a => 'M' + a.map(t => X(t[0]) + ' ' + Y(t[1])).join('L') + 'Z';
  let w = gE(x + 90 * s, y + 4 * s, 170 * s, 12 * s, 'url(#hg-sh)', gO(0.6)) + gP(p([[0, 0], [0, -100], [-28, -180], [-56, -112], [-56, -12]]), shade(wall, 0.78)) + gP(p([[0, 0], [0, -100], [210, -100], [210, 0]]), wall);
  w += gP(p([[-12, -92], [224, -92], [192, -190], [-42, -190]]), roof) + gP(p([[-42, -190], [-12, -92], [-12, -86], [-42, -182], [-72, -104], [-72, -110]]), '#efe8dc');
  if (q.win) w += gP(p([[-42, -190], [192, -190], [212, -128], [150, -120], [90, -132], [40, -118], [-22, -126]]), '#f4f8fc');
  [[26, -72], [92, -72], [158, -72]].forEach(t => { w += gP(p([[t[0], t[1]], [t[0] + 30, t[1]], [t[0] + 30, t[1] + 36], [t[0], t[1] + 36]]), '#cfe4f2', ' stroke="#fff" stroke-width="' + gn(3 * s) + '"'); });
  const lit = [[26, -72], [158, -72]].map(t => gP(p([[t[0], t[1]], [t[0] + 30, t[1]], [t[0] + 30, t[1] + 36], [t[0], t[1] + 36]]), '#ffd98a')).join('');
  return {w, lit};
}
function gsWorld(q) {
  const c = q.c, W = q.win; let s = '', lit = '';
  const t = {winter: 0.5, spring: 0.34, autumn: 0.26, summer: 0.16}[q.se];
  let a = '', b = '', cp = '', cs = '';
  GPEAK.forEach(p => {
    const x = p[0], y = p[1], w = p[2], h = 272 - y;
    a += 'M' + (x - w) + ' 272L' + x + ' ' + y + 'L' + (x + w) + ' 272Z';
    b += 'M' + (x - w) + ' 272L' + x + ' ' + y + 'l' + gn(w * 0.1) + ' ' + gn(h * 0.3) + 'l' + gn(-w * 0.16) + ' ' + gn(h * 0.26) + 'l' + gn(w * 0.12) + ' ' + gn(h * 0.44) + 'Z';
    const e = w * t, g = h * t;
    cp += 'M' + x + ' ' + y + 'l' + gn(e) + ' ' + gn(g) + 'l' + gn(-e * 0.34) + ' ' + gn(-g * 0.16) + 'l' + gn(-e * 0.28) + ' ' + gn(g * 0.3) + 'l' + gn(-e * 0.36) + ' ' + gn(-g * 0.34) + 'l' + gn(-e * 0.36) + ' ' + gn(g * 0.36) + 'l' + gn(-e * 0.3) + ' ' + gn(-g * 0.3) + 'L' + gn(x - e) + ' ' + gn(y + g) + 'Z';
    cs += 'M' + x + ' ' + y + 'l' + gn(-e * 0.05) + ' ' + gn(g * 0.8) + 'l' + gn(-e * 0.31) + ' ' + gn(g * 0.36) + 'L' + gn(x - e) + ' ' + gn(y + g) + 'Z';
  });
  s += gP(a, c.far[0]) + gP(b, c.far[1], gO(0.75)) + gP(cp, c.cap) + gP(cs, c.far[1], gO(0.35)) + gR(-600, 196, 2000, 80, 'url(#hg-haze)');
  // ferner Hügel mit Wald
  s += gP(gHill(gH1, 330, -600, 1400), c.h1);
  const firs = [[-560, -330, 8], [-240, -70, 8], [6, 96, 8], [196, 262, 9], [546, 628, 8], [812, 1000, 8], [1076, 1380, 8]];
  s += gP(firs.map((f, i) => gFirs(f[0], f[1], gH1, f[2], 11, 21, 11 + i * 7)).join(''), mix(c.wood, c.h1, 0.32));
  s += gP(firs.map((f, i) => gFirs(f[0] - 6, f[1] + 8, x => gH1(x) + 5, f[2] + 3, 12, 20, 41 + i * 5)).join(''), mix(c.wood, c.h1, 0.12));
  if (W) s += gP(firs.map((f, i) => gFirs(f[0] - 6, f[1] + 8, x => gH1(x) + 1, f[2] + 9, 7, 11, 91 + i * 5)).join(''), '#fff', gO(0.55));
  // mittlerer Hügel mit Feldern, Bäumen und Dorf
  s += gP(gHill(gH2, 330, -600, 1400), 'url(#hg-h2)');
  const band = (x0, x1, o0, o1, f, ex) => { let d = ''; for (let x = x0; x <= x1; x += 12) d += (d ? 'L' : 'M') + x + ' ' + gn(gH2(x) + o0); for (let x = x1; x >= x0; x -= 12) d += 'L' + (x + 14) + ' ' + gn(gH2(x) + o1); return gP(d + 'Z', f, ex); };
  s += band(300, 408, 3, 15, c.field, gO(0.85)) + band(424, 484, 4, 13, mix(c.h2, c.h3, 0.5), gO(0.9)) + band(-210, -96, 4, 16, c.field, gO(0.8)) + band(900, 1020, 4, 16, c.field, gO(0.8));
  const r = gRnd(77), dec = ['', '', '', ''], trk = [];
  [[-560, -230], [-90, 60], [84, 290], [500, 596], [742, 890], [1030, 1390]].forEach(g => { for (let x = g[0]; x < g[1]; x += 13 + r() * 22) { const y = gH2(x) + 3 + r() * 5, z = 6 + r() * 5.5, i = Math.floor(r() * 4); if (W) trk.push([x, y, z]); else dec[i] += gBlob(x, y - z, z, z * 1.02, 7, x + 900); } });
  if (W) s += gL(trk.map(k => 'M' + gn(k[0]) + ' ' + gn(k[1]) + 'v' + gn(-k[2] * 1.1) + 'm0 ' + gn(k[2] * 0.4) + 'l' + gn(-k[2] * 0.5) + ' ' + gn(-k[2] * 0.8) + 'm' + gn(k[2] * 0.5) + ' ' + gn(k[2] * 0.8) + 'l' + gn(k[2] * 0.5) + ' ' + gn(-k[2] * 0.8) + 'm' + gn(-k[2] * 0.5) + ' ' + gn(k[2] * 0.4) + 'l' + gn(-k[2] * 0.2) + ' ' + gn(-k[2] * 0.9) + 'm' + gn(k[2] * 0.2) + ' ' + gn(k[2] * 0.9) + 'l' + gn(k[2] * 0.25) + ' ' + gn(-k[2] * 0.85)).join(''), '#8b8a93', 1.1);
  else dec.forEach((d, i) => { if (d) s += gP(d, c.dec[i]); });
  // Dorf mit kleinem Parlament
  const dy = x => gH2(x) + 7, dorf = [[622, 15, '#f3e9d8', '#b5644c'], [642, 12, '#efe6da', '#8d6a5a'], [694, 14, '#f6eee0', '#a9573f'], [714, 12, '#e9e3da', '#7c5b50'], [731, 15, '#f3e9d8', '#b5644c'], [-268, 15, '#f3e9d8', '#b5644c'], [-244, 12, '#efe6da', '#8d6a5a'], [1054, 14, '#f3e9d8', '#a9573f'], [1080, 12, '#efe6da', '#8d6a5a']];
  dorf.forEach(h => { const x = h[0], w = h[1], y = dy(x); s += gR(x, y - w * 0.6, w, w * 0.6, h[2]) + gP('M' + gn(x - 1.6) + ' ' + gn(y - w * 0.58) + 'l' + gn(w * 0.3) + ' ' + gn(-w * 0.5) + 'h' + gn(w * 0.62) + 'l' + gn(w * 0.3) + ' ' + gn(w * 0.5) + 'z', W ? '#f3f7fb' : h[3]) + gR(x + w * 0.2, y - w * 0.4, 2.4, 2.8, '#8fa6b8') + gR(x + w * 0.62, y - w * 0.4, 2.4, 2.8, '#8fa6b8'); lit += gR(x + w * 0.2, y - w * 0.4, 2.4, 2.8, '#ffd27a') + gR(x + w * 0.62, y - w * 0.4, 2.4, 2.8, '#ffd27a'); });
  const kx = 668, ky = dy(668);
  s += gR(kx - 7, ky - 11, 24, 11, '#f6efe2') + gP('M' + (kx - 9) + ' ' + gn(ky - 10.6) + 'l4-7h18l4 7z', W ? '#f3f7fb' : '#9a5140') + gR(kx + 1, ky - 24, 8, 24, '#efe6d6') + gP('M' + (kx - 0.4) + ' ' + gn(ky - 23.6) + 'l5.400-8 5.400 8z', W ? '#f3f7fb' : '#5f7a86') + gC(kx + 5, ky - 19, 2, '#fff') + gL('M' + (kx + 5) + ' ' + gn(ky - 31) + 'v-7', '#8b95a5', 0.8) + gP('M' + (kx + 5.3) + ' ' + gn(ky - 38) + 'l6 1.800-6 1.800z', '#2f8a4c');
  lit += [-5, 13].map(x => gR(kx + x - 1, ky - 8, 2, 4, '#ffd27a')).join('') + gC(kx + 5, ky - 19, 2, '#fff0b8');
  // naher Hügel und die Gärten nebenan
  s += gP(gHill(gH3, 340, -600, 1400), 'url(#hg-h3)');
  const n1 = gsHouse2(-196, 314, 0.62, '#f0dcc0', '#8a4b3c', q), n2 = gsHouse2(888, 314, 0.62, '#dfe6ea', '#59636f', q);
  s += gR(-600, 312, 2000, 150, 'url(#hg-nb)') + n1.w + n2.w;
  lit += n1.lit + n2.lit;
  // Büsche am hinteren Rand
  let bu = '', bh = '', bs = ''; const rb = gRnd(19);
  for (let x = -600; x < 1400; x += 17 + rb() * 9) { const z = 9 + rb() * 6; bu += gBlob(x, 314 - z * 0.45, z * 1.35, z, 8, x + 700); bh += gBlob(x + 3, 311 - z * 0.75, z * 0.8, z * 0.5, 7, x + 300); if (W) bs += gCap(x - z, x + z, 314 - z * 1.05, z * 0.42, x + 800); }
  s += gP(bu, mix(c.hedge[0], c.h3, 0.3)) + (W ? gP(bs, '#fff') : gP(bh, mix(c.hedge[2], c.h3, 0.25), gO(0.8)));
  return {w: s, lit};
}
// große Bäume links und rechts vom Grundstück rahmen breite Bilder
function gsFrame(q) {
  const c = q.c, W = q.win; let s = '';
  const fir = (x, y, h, k) => {
    let f = gE(x - h * 0.16, y, h * 0.42, h * 0.05, 'url(#hg-sh)', gO(0.9)) + gR(x - h * 0.022, y - h * 0.12, h * 0.044, h * 0.13, '#6d4c33');
    for (let i = 0; i < 5; i++) {
      const yy = y - h * (0.08 + i * 0.17), w = h * (0.3 - i * 0.05), hh = h * 0.29;
      // Eine gemeinsame Silhouette für Nadelzweige, Licht und Schnee.
      const tip = 'M0 -100C-27 -57 -60 -23 -100 0Q-75 7 -50 0Q-23 10 0 1Q25 9 50 0Q76 8 100 0C60 -23 27 -57 0 -100Z';
      const light = 'M0 -100C27 -57 60 -23 100 0Q64 -3 39 -24Q16 -54 0 -100Z';
      const cap = 'M0 -100C-24 -62 -49 -33 -78 -14Q-58 -11 -37 -24Q-17 -17 0 -30Q19 -18 36 -24Q53 -15 78 -14C49 -33 24 -62 0 -100Z';
      f += '<g transform="translate(' + gn(x) + ' ' + gn(yy) + ') scale(' + (w / 100) + ' ' + (hh / 100) + ')">' +
        gP(tip, mix(k, '#ffffff', i * 0.035)) + gP(light, mix(k, '#d9f0a8', 0.32), gO(0.7)) +
        (W ? gP(cap, '#e1ecf7') + gP('M0 -100C17 -70 43 -40 65 -24Q43 -26 26 -39Q8 -34 -8 -44Q-25 -37 -43 -37Q-15 -68 0 -100Z', '#fff') : '') + '</g>';
    }
    return f;
  };
  const dec = (x, y, h, seed) => {
    if (W) return gE(x - h * 0.2, y, h * 0.4, h * 0.05, 'url(#hg-sh)', gO(0.7)) + baRand(x, y, h, seed);
    return gE(x - h * 0.2, y, h * 0.46, h * 0.055, 'url(#hg-sh)') + gP('M' + gn(x - h * 0.05) + ' ' + y + 'q' + gn(h * 0.035) + ' ' + gn(-h * 0.2) + ' ' + gn(h * 0.02) + ' ' + gn(-h * 0.45) + 'h' + gn(h * 0.06) + 'q' + gn(-h * 0.02) + ' ' + gn(h * 0.25) + ' ' + gn(h * 0.03) + ' ' + gn(h * 0.45) + 'z', '#7a5437') +
      gP(gBlob(x, y - h * 0.66, h * 0.36, h * 0.34, 13, seed), c.leaf[0]) + gP(gBlob(x + h * 0.05, y - h * 0.7, h * 0.29, h * 0.27, 11, seed + 3), c.leaf[1]) + gP(gBlob(x + h * 0.11, y - h * 0.78, h * 0.17, h * 0.15, 9, seed + 5), c.leaf[2], gO(0.75)) + gP(gLeaves(x, y - h * 0.66, h * 0.32, h * 0.3, 46, seed + 9, h * 0.018), c.leaf[2], gO(0.6));
  };
  s += fir(-150, 366, 150, c.wood) + fir(-64, 392, 214, mix(c.wood, '#1f5a3c', 0.45)) + dec(872, 384, 196, 5) + fir(966, 372, 150, c.wood) + dec(-262, 388, 170, 31) + dec(1070, 392, 180, 44) + fir(-372, 396, 200, c.wood) + fir(1180, 396, 210, mix(c.wood, '#1f5a3c', 0.45));
  return s;
}
