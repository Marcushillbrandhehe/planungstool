// --- Bewegung der Tiere im Haus (2026-12-30): runde Wege, Drehen mit dem ganzen Körper, Schritt und Trab mit Pfoten, die am Boden bleiben, Hinsetzen,
// Hinlegen und Aufstehen. T.ph ist die Blickrichtung als Winkel: 0 nach rechts im Bild, PI / 2 zum Betrachter, PI nach links, -PI / 2 von ihm weg
const tiWi = a => Math.atan2(Math.sin(a), Math.cos(a)), tiEb = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
// Ecken eines Wegs abrunden. Wo das Tier im Bild umkehrt, bleibt der Bogen eng, dort geht es langsam (k)
function tiRund(P, O) {
  const p = P.p, re = (a, b) => Math.sign(b[0] - a[0] - b[1] + a[1]), q = [p[0]], voll = (x, y) => O.some(o => x > o[0] - 6 && x < o[1] + 6 && y > o[2] - 6 && y < o[3] + 6);
  for (let i = 1; i < p.length - 1; i++) {
    const a = p[i - 1], b = p[i], c = p[i + 1], la = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]); let r = Math.min(re(a, b) === re(b, c) ? 38 : 14, la * 0.49, lc * 0.49);
    const an = r => [[b[0] + (a[0] - b[0]) / la * r, b[1] + (a[1] - b[1]) / la * r], [b[0] + (c[0] - b[0]) / lc * r, b[1] + (c[1] - b[1]) / lc * r]]; let [A, C] = an(r); if (!voll(b[0], b[1]) && voll((A[0] + C[0] + 2 * b[0]) / 4, (A[1] + C[1] + 2 * b[1]) / 4)) [A, C] = an(r = Math.min(r, 8));
    for (let j = 0; j <= 6; j++) { const u = j / 6, v = 1 - u; q.push([v * v * A[0] + 2 * u * v * b[0] + u * u * C[0], v * v * A[1] + 2 * u * v * b[1] + u * u * C[1]]); }
  }
  q.push(p[p.length - 1]); const s = q.filter((a, i) => !i || Math.hypot(a[0] - q[i - 1][0], a[1] - q[i - 1][1]) > 0.05), l = [0], k = []; for (let i = 1; i < s.length; i++) { l.push(l[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1])); if (i > 1 && re(s[i - 1], s[i]) !== re(s[i - 2], s[i - 1])) k.push(l[i - 1]); }
  return {p: s, l, k, n: l[l.length - 1]};
}
// Zum Hinsetzen dreht es sich zu dir, zum Hinlegen zur Seite, so wie es dann daliegt: Kopf links
const tiHock = (T, wie) => (wie === 'l' ? Math.PI - 0.5 : Math.PI / 2 - T.f * 0.4);
// Der Körper dreht sich der Richtung nach, höchstens mit 7 Bogenmaß in der Sekunde.
function tiDreh(T, dt) {
  const s = T.s0 || {}, z = T.m === 'geh' && T.wz != null ? T.wz : s.p === 'setz' || s.p === 'auf' ? tiHock(T, s.wie) : Math.atan2(T.g, T.f), d = tiWi(z - T.ph), w = Math.max(-7 * dt, Math.min(7 * dt, d * (1 - Math.exp(-dt * 11)))); T.ph = tiWi(T.ph + w); T.pd = Math.abs(w) / Math.max(dt, 0.001);
}
// Reichweite von der Körpermitte in cm: Nase, Spitze der Rute und Hinterteil. Danach öffnet und schließt sich die Klappe
const TINA = {a: [58, 56, 46], b: [62, 76, 50], c: [34, 52, 32]};
// Maße der Beine: L Länge, x Ansatz von a b (hinten nah und fern) c d (vorn fern und nah), wie in huSide und goSide
const TIBE = {a: {L: 14, x: [-14, -9, 16, 11.4]}, b: {L: 25, x: [-16, -11, 17, 13]}};
// Schritt und Trab der Hunde. v Tempo und ds Weg in Einheiten der Zeichnung. Am Boden wandert jede Pfote genau so schnell zurück, wie der Körper vorankommt
function tiGang(T, v, ds, z) {
  const B = TIBE[T.k], L = B.L, S = Math.sin, W = 2 * Math.PI, n = tiEb((v * T.sk - 50) / 24), mi = (a, b) => a + (b - a) * n, du = mi(0.64, 0.47), st = L * mi(1.72, 2.6), am = Math.min(1, v / 13 + T.pd * 0.12), g = L / 14, Q = [], H = [];
  T.gp = (T.gp || 0) + ds / st + T.pd * T.dt * 0.13; const p = T.gp, X = du * st / 2 * am;
  [0, 0.5, mi(0.75, 1), mi(0.25, 0.5)].forEach(h => { const f = ((p + h) % 1 + 1) % 1, y = (f - du) / (1 - du), x = f < du ? X * (1 - 2 * f / du) : -X * Math.cos(Math.PI * y); Q.push(-Math.asin(Math.max(-0.8, Math.min(0.8, x / L))) * 180 / Math.PI); H.push(f < du ? 0 : S(Math.PI * y) * mi(0.2, 0.3) * am); });
  const a = W * p, e = am; return {l: Q, h: H, j: [0, (mi(0.45 * S(2 * a + 0.6), -1.5 * Math.abs(S(a + 0.5)))) * g * e, mi(1.1 * S(2 * a), 0.7 * S(2 * a)) * e, 0, -20, 1, 1], k: (mi(4 + 3.2 * S(2 * a + 1), -1 + 2 * S(2 * a + 1))) * e, m: mi(3, 14 + 2 * S(z * 14)), t: mi(9 * S(a), 7 * S(a * 2) - 6) * e, o: mi(2.5, 8) * S(2 * a - 0.8) * e};
}
// Stehen: atmen, ab und zu den Kopf heben und lauschen, die Rute pendelt langsam aus
function tiSteh(t, z) { const S = Math.sin, a = S(t * 2.3), l = S(t * 0.8) * S(t * 0.37); return {j: [0, a * 0.25, 0, 0, -20, 1, 1 + a * 0.008], k: -3 + 7 * l, m: 4, t: (7 + 7 * Math.exp(-z * 1.4)) * S(t * 8), o: -4 * l, l: [2, -4, -3, 3]}; }
// u von 0 (steht) bis 1 (sitzt oder liegt): das Hinterteil sinkt zuerst, die Vorderpfoten bleiben stehen
function tiSink(T, wie, u, t) {
  const g = TIBE[T.k].L / 14, S = Math.sin; if (wie === 'l') { const h = tiEb(u * 1.7), v = tiEb(u * 1.7 - 0.7); return {j: [0, 7.4 * g * Math.min(h, v), 9 * (v - h), 0, -14 * g, 1, 1], k: 10 * u - 6 * S(Math.PI * u), m: 3, t: 6 * S(t * 5) * (1 - u), o: 4 * u, l: [-34 * h, -28 * h, -58 * v, -52 * v]}; }
  const h = tiEb(u); return {j: [2 * h, 0.5 * h, -21 * h, 13, -14 * g, 1, 1], k: 14 * h, m: 4, t: 5 * S(t * 7), o: -3 * h, l: [-46 * h, -40 * h, 17 * h, 19 * h]};
}
// Länge der Beine, damit alle Pfoten am Boden stehen, ganz gleich wie der Körper sich neigt. h hebt eine Pfote an
function tiPfoten4(T, P) {
  const B = TIBE[T.k], r = Math.PI / 180, j = P.j, c = Math.cos(j[2] * r), s = Math.sin(j[2] * r);
  return P.l.map((a, i) => { const x = B.x[i] * j[5] - j[3], y = -B.L * j[6] - j[4], py = j[4] + x * s + y * c + j[1], m = Math.max(0.34, Math.min(1.24, -py / (B.L * j[6] * Math.max(0.35, Math.cos((a + j[2]) * r))))); return m * (1 - (P.h ? P.h[i] : 0)); });
}
// Hinsetzen, Hinlegen und Aufstehen gehören zwischen zwei Ansichten. Liegt oder sitzt ein Tier auf einem Möbelstück, springt es dort gleich
function tiZwischen(T, s) {
  const a = T.si0 || 's', b = tiAns(s.m); T.si0 = b; if (T.auf || s.zw) return null;
  if (a === 's' && (b === 'v' || b === 'l' || b === 'r')) return {m: 'st', p: 'setz', wie: b === 'v' ? 'v' : 'l', d: b === 'v' ? 0.42 : 0.85, zw: 1};
  if (b === 's' && s.m !== 'tor' && (a === 'v' || a === 'l' || a === 'r')) { T.ph = tiHock(T, a === 'v' ? 'v' : 'l'); return {m: 'st', p: 'auf', wie: a === 'v' ? 'v' : 'l', d: a === 'v' ? 0.36 : 0.7, zw: 1}; } return null;
}
