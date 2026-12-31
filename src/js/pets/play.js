// --- Spielen: alle drei Minuten (SPA), das erste Mal kurz nach dem Öffnen. Der ganze Ablauf steht vorher fest (spBau), deshalb geht er nach
// einem Neuzeichnen an derselben Stelle weiter. a ist der erste Hund, b der Golden Retriever, Zeiten in Sekunden, Orte im Bild von vorn
const SPA = 180000, SPV = 8000, SPW = 5;
let spS = null, spD = 0, spT = 0, spR = 0;
function spBau(a0, b0) {
  const ak = (x, y) => ({t: 0, x, y, l: []}), A = ak(...a0), B = ak(...b0), w = [], f = [], ye = {A: 406.5, B: 410.5};
  // go läuft mit Anfahren und Bremsen (ta, td in Sekunden), hop springt dabei in einem Bogen, ha bleibt in einer Haltung, st staubt
  const st = (k, t, x, n) => f.push({t, x, y: k === A ? ye.A : ye.B, n: n || 1});
  const go = (k, x, v, o) => { const w0 = Math.abs(x - k.x), y = o && o.y != null ? o.y : k === A ? ye.A : ye.B, r = Math.sign(x - k.x) || 1, hop = o && o.hop, ta = hop ? 0 : Math.min(0.3, w0 / v * 0.6), td = hop ? 0 : Math.min(0.34, w0 / v * 0.6), d = Math.max(0.12, w0 / v + (ta + td) / 2); if (v > 190 && !hop) { st(k, k.t + 0.04, k.x - r * 16); st(k, k.t + d - td * 0.7, x + r * 6, 1.3); } if (hop) st(k, k.t + d, x, 1.2); k.l.push(Object.assign({t: k.t, d, x0: k.x, x1: x, y0: k.y, y1: y, p: 'run', r, v, ta, td}, o)); k.t += d; k.x = x; k.y = y; k.r = r; };
  const ha = (k, d, p, r, o) => { if (d <= 0) return; k.l.push(Object.assign({t: k.t, d, x0: k.x, x1: k.x, y0: k.y, y1: k.y, p, r: r || k.r || 1}, o)); k.t += d; k.r = r || k.r; };
  const bis = (k, t, p, r) => ha(k, t - k.t, p, r), sag = (k, t, d, tx) => w.push({k: k === A ? 'a' : 'b', t, d, tx});
  const R = A.x >= B.x ? A : B, L = R === A ? B : A;
  // rufen, zueinander laufen, Vorderkörper runter: die Aufforderung zum Spiel
  sag(A, 0.1, 0.8, 'Wuff!'); ha(A, 0.8, 'st', A === R ? -1 : 1); ha(B, 0.55, 'st', B === R ? -1 : 1);
  go(L, 566, 185); go(R, 654, 185); L.r = 1; R.r = -1; let t = Math.max(A.t, B.t); bis(A, t, 'st', A.r); bis(B, t, 'st', B.r);
  sag(B, t + 0.25, 0.9, 'Wau!'); ha(B, 1.3, 'bow', B.r); ha(A, 0.7, 'st', A.r); sag(A, A.t + 0.2, 0.9, 'Wuff!'); ha(A, 1.2, 'bow', A.r); bis(B, A.t, 'st', B.r);
  // Fangen: wer vorn läuft, wechselt
  const jag = (vor, nach, x, ab) => { go(vor, x, 245); ha(nach, 0.2, 'st', Math.sign(x - nach.x)); go(nach, x - Math.sign(x - nach.x) * ab, 245); const z = Math.max(vor.t, nach.t); bis(vor, z, 'st', -vor.r); bis(nach, z, 'st', nach.r); };
  jag(L, R, 300, 84); jag(R, L, 508, 92);
  // R duckt sich, L springt über ihn hinweg. Dann stellen sich beide auf und balgen mit den Vorderpfoten
  ha(R, 1.02, 'duck', -1); ha(L, 0.3, 'st', 1); go(L, 440, 150); go(L, 572, 205, {hop: 50}); ha(L, 0.3, 'st', -1); t = Math.max(R.t, L.t); bis(R, t, 'st', 1); bis(L, t, 'st', -1);
  ha(R, 1.9, 'box', 1); ha(L, 1.9, 'box', -1, {o: 0.5}); sag(A, t + 0.7, 0.8, 'Wuff!');
  jag(R, L, 316, 84); jag(L, R, 654, 84);
  // Der Golden Retriever wälzt sich, der andere kommt, stupst ihn mit der Pfote an und bellt. Danach schüttelt er sich
  const s = Math.sign(A.x - B.x) || 1; ha(B, 2.9, 'roll', s); ha(A, 0.35, 'st', -s); go(A, B.x + s * 70, 80); ha(A, 0.6, 'sn', -s); ha(A, 0.9, 'pat', -s); sag(A, A.t + 0.1, 0.8, 'Wuff!'); bis(A, B.t, 'bow', -s);
  st(B, B.t + 0.15, B.x, 1.2); st(B, B.t + 0.45, B.x, 1.2); ha(B, 0.8, 'sch', s); ha(A, 0.5, 'st', -s);
  // Ein Ball kommt über den Zaun und springt auf. Er rennt hinterher und fängt ihn im Sprung, der andere rennt mit
  const cx = 425.6, hx = cx + 39, an = 536, ab = 396, V = 215; ha(B, 0.3, 'st', -1); go(B, an, 245, {td: 0}); const u = (an - hx) / (an - ab), tc = B.t + (an - hx) / V;
  const ball = {t: tc - 0.75 - 0.62 * 0.8, l: [[640, 452, 500, 413, 0.75, 96], [500, 413, 380, 413, 0.8, 68]], weg: tc}; go(B, ab, V, {hop: 23 / Math.sin(Math.PI * u), fang: 1});
  sag(A, Math.max(A.t, ball.t + 0.2), 0.8, 'Wuff!'); bis(A, ball.t + 0.7, 'st', -1); go(A, 484, 215); go(B, 372, 120, {bl: 1}); ha(B, 0.4, 'st', 1, {bl: 1}); bis(A, B.t, 'bow', -1);
  // Stolz trägt er ihn zurück und legt ihn hin
  ha(A, 0.15, 'st', 1); go(A, 656, 185); go(B, 574, 160, {bl: 1}); ball.da = B.t + 0.4; ha(B, 0.65, 'sn', 1, {bl: 1}); ball.z = [614, 413]; A.r = -1; bis(A, B.t, 'st', -1);
  // Nebeneinander sitzen, ein Herz steigt auf, dann trottet jeder an seinen Platz
  const h = Math.max(A.t, B.t) + 0.4; bis(A, h + 2.2, 'sit', 1); bis(B, h + 2.2, 'sit', 1); go(A, HU2.h[0], 95, {y: HU2.h[1]}); go(B, GGO.h[0], 80, {y: GGO.h[1]}); const e = Math.max(A.t, B.t) + 0.35; bis(A, e, 'sit', 1); bis(B, e, 'sit', 1);
  ball.e = h + 2.3; return {d: e, a: A.l, b: B.l, w, f, ball, herz: [h, 2.1]};
}
// Stand eines Hundes zur Zeit t: Ort, Haltung p, Richtung r, Höhe h, dazu g der Abschnitt, z die Zeit darin, s der gelaufene Weg, v das Tempo
function spOrt(l, t) {
  let i = l.findIndex(g => t < g.t + g.d); if (i < 0) i = l.length - 1;
  const g = l[i], z = Math.max(0, Math.min(g.d, t - g.t)), w = g.n || Math.abs(g.x1 - g.x0), ta = g.ta || 0, td = g.td || 0, V = w / Math.max(0.05, g.d - (ta + td) / 2);
  let s = 0, v = 0, b = 0;
  if (w) { if (z < ta) { v = V * z / ta; s = v * z / 2; } else if (z <= g.d - td) { v = V; s = V * (z - ta / 2); } else { const n = g.d - z; v = V * n / td; s = w - v * n / 2; b = 1 - n / td; } }
  const u = g.d ? z / g.d : 1;
  if (g.pts) { let r = s, k = 1; for (; k < g.pts.length - 1; k++) { const n = Math.hypot(g.pts[k][0] - g.pts[k - 1][0], g.pts[k][1] - g.pts[k - 1][1]); if (r <= n) break; r -= n; } const a = g.pts[k - 1], c = g.pts[k], n = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, q = Math.min(1, r / n); return {x: a[0] + (c[0] - a[0]) * q, y: a[1] + (c[1] - a[1]) * q, p: g.p, r: g.r, h: 0, g, i, z, s, v, b, u}; }
  return {x: g.x0 + Math.sign(g.x1 - g.x0) * s, y: g.y0 + (g.y1 - g.y0) * Math.min(1, u * 1.6), p: g.p, r: g.r, bl: g.bl, h: g.hop ? g.hop * Math.sin(Math.PI * u) : 0, g, i, z, s, v, b, u};
}
// Haltung von der Seite: j Körper [x, y, Drehung, Drehpunkt x, y, Breite, Höhe], k Kopf, m Maul, t Schwanz, o Ohr, l Beine a b (hinten) c d (vorn).
// Winkel in Grad, bei Beinen ist minus nach vorn. Beim Laufen hängt der Schritt am Weg, deshalb rutschen die Pfoten nicht
function spPose(o, t) {
  const S = Math.sin, W = 2 * Math.PI, g = o.g, z = o.z, wd = S(t * W * 5.2), at = S(t * W * 1.6), rein = Math.min(1, z / 0.2), P = {j: [0, at * 0.35, 0, 0, -20, 1, 1 + at * 0.008], k: at * 2, m: 13 + at * 3, t: wd * 15, o: at * 2, l: [0, 0, 0, 0]};
  if (o.p === 'run' && g.hop) { // Absprung, gestreckt fliegen, Landung auf den Vorderpfoten
    const q = o.u, c = Math.cos(Math.PI * q), sr = S(Math.PI * q); P.j = [0, 0, -20 * c, 0, -20, 1 + 0.06 * sr, 1 - 0.03 * sr]; P.k = 14 * c - 6; P.m = g.fang ? 24 * Math.max(0, 1 - Math.max(0, q - 0.5) * 9) + 4 : 12; P.t = -14 + 22 * q; P.o = -16 + 44 * q; const v = -58 + 34 * q, h = 62 - 46 * q * q; P.l = [h, h - 9, v + 10, v]; return P;
  }
  if (o.p === 'run') {
    const n = Math.max(0, Math.min(1, (o.v - 95) / 90)), T = o.v / 120, a = W * o.s / 118, b = W * o.s / 64, c = Math.cos(a), sn = S(a), tr = (1 - n) * Math.min(1, T * 1.7), Q = [0, 0, 0, 0];
    // Galopp: strecken und zusammenziehen, dazwischen schaukelt der Körper. Trab: die Beine über Kreuz
    const G = [50 * Math.cos(a), 50 * Math.cos(a - 0.6), -52 * Math.cos(a - 0.45), -52 * Math.cos(a + 0.15)], K = [30 * S(b), -30 * S(b), 30 * S(b), -30 * S(b)]; for (let i = 0; i < 4; i++) Q[i] = G[i] * n + K[i] * tr;
    P.j = [0, -5.2 * c * c * n - 1.8 * Math.abs(S(b)) * tr, 7 * sn * n + 1.2 * S(b * 2) * tr, 0, -20, 1 + 0.07 * c * n, 1 - 0.045 * c * n]; P.k = (-8 * S(a - 0.35) + 5) * n + 2.5 * S(b * 2) * tr - (o.bl ? 5 : 0); P.m = o.bl ? 5 : 15 + 3 * sn; P.t = (-4 + 13 * S(a - 1.2)) * n + 11 * S(b) * tr; P.o = (14 + 20 * S(a - 1.7)) * n + 7 * S(b * 2) * tr; P.l = Q;
    // Bremsen: nach hinten lehnen, die Pfoten stemmen sich nach vorn
    const r = g.v > 190 ? Math.sin(Math.PI / 2 * Math.min(1, o.b * 1.6)) : 0; if (r) { P.j = spMisch(P.j, [-3, 2, -11, -14, -4, 0.96, 0.97], r); P.k += (10 - P.k) * r; P.l = spMisch(P.l, [-30, -22, -36, -44], r); P.t += (18 - P.t) * r; P.o += (-14 - P.o) * r; }
    return P;
  }
  if (o.p === 'bow' || o.p === 'duck') { // vorn tief, hinten hoch, das Hinterteil wackelt; federt beim Hinuntergehen nach
    const f = o.p === 'duck' ? 0.7 : 1, e = 1 + 0.18 * S(Math.min(1, z / 0.42) * Math.PI) * rein; P.j = [wd * 0.8, o.p === 'duck' ? 7 : 0, 17 * e * f + wd * 1.4, -14, -14, 1, o.p === 'duck' ? 0.84 : 1]; P.k = (o.p === 'duck' ? 8 : -24) + at * 5; P.m = 19; P.t = -16 + wd * 24; P.o = wd * 4; P.l = [-17 * f, -17 * f, -78 * f, -78 * f - 6]; return P;
  }
  if (o.p === 'box') { // auf den Hinterbeinen, die Vorderpfoten schlagen abwechselnd
    const a = W * (z * 2.1 + (g.o || 0)), e = S(Math.PI * Math.min(1, z / 0.24, (g.d - z) / 0.24) / 2), n = (45 + 5 * S(a * 0.5)) * e; P.j = [(17 + 3 * S(a)) * e, -1.5 * Math.abs(S(a)) * e, -n, -15, -3, 1, 1]; P.k = n * 0.72 + 9 * S(a + 0.8) * e; P.m = 15 + 9 * S(a * 1.5); P.o = 14 * S(a - 0.8); P.l = [n * 0.94, n * 0.82, (-24 - 34 * S(a)) * e, (-24 + 34 * S(a)) * e]; P.t = wd * 16 + 14 * e; return P;
  }
  if (o.p === 'sn') { const e = S(t * W * 3.2); P.k = 46 + e * 3; P.m = o.bl ? 5 : 0; P.j = [0, 0.8, 4, -14, -10, 1, 1]; P.l = [-4, -4, -7, -13]; P.o = 8 + e * 3; return P; }
  if (o.p === 'pat') { const e = Math.max(0, S(z * W * 2.2)); P.l = [2, 2, 0, -30 - 46 * e]; P.j = [0, 0.5, 3 + 2 * e, -14, -10, 1, 1]; P.k = 20 - 8 * e; P.o = 6 * e; return P; }
  if (o.p === 'sch') { // schütteln: läuft vom Kopf bis zum Schwanz
    const e = S(Math.PI * Math.min(1, z / g.d)), a = t * W * 7.5; P.j = [1.5 * S(a) * e, 0.8, 3 * S(a - 0.9) * e, 0, -20, 1 + 0.045 * S(a - 0.9) * e, 1]; P.k = 9 + 19 * S(a) * e; P.o = 48 * S(a - 0.7) * e; P.t = 34 * S(a - 1.9) * e; P.m = 4; P.l = [7, -6, 7, -8]; return P;
  }
  if (WUH[o.p]) return WUH[o.p](o, t, P, wd);
  if (o.bl) { P.m = 5; P.k -= 5; P.t = wd * 22; } return P;
}
const spMisch = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
// Haltung mit weichem Übergang vom vorigen Abschnitt, auch über sehr kurze Abschnitte hinweg
function spWeich(l, z, t) {
  const o = spOrt(l, z), p = l[o.i - 1], uz = Math.min(1, o.z / 0.17), e = uz * uz * (3 - 2 * uz); o.q = spPose(o, t);
  if (p && uz < 1 && !['sit', 'roll', 'rein', 'raus', 'weg'].includes(p.p)) { const v = spWeich(l, p.t + p.d - 1e-4, t).q; for (const n of ['j', 'l']) o.q[n] = spMisch(v[n], o.q[n], e); for (const n of ['k', 'm', 't', 'o']) o.q[n] = v[n] + (o.q[n] - v[n]) * e; }
  return o;
}
// Dazu das Umdrehen und das Bellen: Ein Bellen wirft den Kopf hoch. f ist die Breite des Hundes beim Umdrehen, fm dasselbe ohne Mindestbreite
function spStand(P, k, t) {
  const l = P[k], o = spWeich(l, t, t), p = l[o.i - 1]; o.f = o.fm = o.r;
  if (p && p.r !== o.r && o.z < 0.2 && !['sit', 'raus'].includes(p.p)) { const c = -Math.cos(Math.PI * o.z / 0.2); o.fm = o.r * c; o.f = o.r * (Math.abs(c) < 0.3 ? 0.3 * (Math.sign(c) || 1) : c); }
  for (const b of P.w) if (b.k === k && t >= b.t && t < b.t + 0.5) { const a = Math.max(0, Math.sin((t - b.t) * 4 * Math.PI)); o.q.k -= 15 * a; o.q.m += 17 * a; o.q.j[1] -= 1.6 * a; o.q.o += 12 * a; }
  return o;
}
// Wo das Maul des Golden Retrievers im Bild ist: durch Kopf, Körper und Richtung gerechnet
function spMaul(o) {
  const dr = (x, y, w, a, b) => { const c = Math.cos(w * Math.PI / 180), s = Math.sin(w * Math.PI / 180); x -= a; y -= b; return [a + x * c - y * s, b + x * s + y * c]; }, j = o.q.j;
  let p = dr(26, -4, o.q.k, 0, 0); p = [(p[0] + 17) * j[5], (p[1] - 34 - GOB) * j[6]]; p = dr(p[0], p[1], j[2], j[3], j[4]); return [o.x + o.fm * (p[0] + j[0]) * GGO.a, o.y - o.h + (p[1] + j[1]) * GGO.a + 4.6];
}
function spBall(S0, t, b) {
  const g = S0.ball; if (!g || t < g.t || t > g.e) return null;
  const m = () => { const p = spMaul(b.q ? b : spStand(S0, 'b', t)); return {x: p[0], y: b.y, h: b.y - p[1], o: 1, m: 1}; };
  const flug = () => { let k = g.t; for (const s of g.l) { if (t < k + s[4]) { const u = (t - k) / s[4]; return {x: s[0] + (s[2] - s[0]) * u, y: s[1] + (s[3] - s[1]) * u, h: 4 * s[5] * u * (1 - u), o: 1}; } k += s[4]; } return {x: g.z[0], y: g.z[1], h: 0, o: 1}; };
  if (t >= g.da) { const a = spMaul(spStand(S0, 'b', g.da)), v = Math.min(1, (t - g.da) / 0.22); return {x: a[0] + (g.z[0] - a[0]) * v, y: g.z[1], h: Math.max(0, g.z[1] - a[1]) * (1 - v * v), o: Math.min(1, (g.e - t) / 0.4), w: 90 * v}; }
  if (t >= g.weg) { const a = m(), v = (t - g.weg) / 0.07; if (v >= 1) return a; const f = flug(); return {x: f.x + (a.x - f.x) * v, y: f.y + (a.y - f.y) * v, h: f.h + (a.h - f.h) * v, o: 1, m: 1}; }
  return Object.assign(flug(), {w: (t - g.t) * -520});
}
const spGeht = q => !!q && !q.who && q.own('dog') && q.own('dog2') && huMode(q) === 'go' && !gsCalm() && !fwMe();
const spDa = () => view === 'haus' && !document.hidden && !stNow() && !inNow() && !!document.querySelector('#gsstage .gsw:not(.gsold) .gs-hu');
// Halme oder Schnee, die beim Losrennen, Bremsen, Landen und Schütteln auffliegen: [x, Flug zur Seite, Flug nach oben, Drehung]
const SPF = [[-9, -26, 17, 200], [-5, -15, 25, -160], [-1, -5, 21, 240], [2, 7, 27, -220], [6, 17, 20, 180], [9, 27, 14, -200]];
// Die beiden Ebenen während des Spiels: Hunde mit Ball, darüber Sprechblasen und Herz
function spLay(q) {
  const T = v => gsTint(v, q.k), P = spS.p, box = (x, y, w, h, v) => '<svg viewBox="' + [x, y, w, h].join(' ') + '" style="--l:' + x + ';--o:' + y + ';--w:' + w + ';--h:' + h + '" focusable="false">' + v + '</svg>';
  const tier = (k, side, sit, roll, a, b, bk) => '<div class="sp-c"><div class="hu-p sp-h" data-k="' + k + '">' + box(-70, -88, 140, 98, '<g class="sp-s">' + T(gShadow(0, -0.6, 27, 4.6, 1)) + '</g><g class="sp-d"><g class="sp-r"><g transform="scale(' + a + ')"><g class="hu-j">' + T(side) + '</g></g></g>' + (roll ? '<g class="sp-w"><g transform="scale(' + a + ')"><g class="sp-x">' + T(roll) + '</g></g></g>' : '') + '</g><g class="sp-i"><g class="sp-y"><g transform="scale(' + b + ')">' + T(sit) + '</g></g></g>' + (bk ? '<g class="sp-bk"><g class="sp-by"><g transform="scale(' + b + ')">' + T(bk) + '</g></g></g>' : '')) + '</div></div>';
  const ball = '<div class="hu-p sp-b">' + box(-12, -12, 24, 24, '<g class="sp-s">' + T(gE(0, 3, 7, 2, '#14222f', gO(0.25))) + '</g><g class="sp-o"><g class="sp-z">' + T(gC(0, -4.6, 5.6, '#e2483d') + gP('M-5.400-6.200Q0-2.600 5.400-6.200L5.600-3.800Q0-.2-5.600-3.800Z', '#ffffff') + gC(-2, -7.2, 1.3, '#ffffff', gO(0.6))) + '</g></g>') + '</div>';
  const halm = '<div class="hu-p sp-f">' + box(-60, -50, 120, 56, SPF.map((e, i) => '<g>' + T(q.win ? gC(0, 0, 1.5 + (i % 3) * 0.5, '#ffffff') : gP('M-3 0Q0-1.700 3.400-.4Q0 .9-3 0Z', i % 3 ? shade(q.c.tuft, 0.9) : '#b99a63')) + '</g>').join('')) + '</div>';
  const herz = '<svg class="sp-hz" viewBox="0 0 24 22" focusable="false"><path d="M12 21C5 15 1 11 1 6.600C1 3.200 3.600 1 6.600 1C9 1 11 2.400 12 4.400C13 2.400 15 1 17.400 1C20.400 1 23 3.200 23 6.600C23 11 19 15 12 21Z" fill="#ec4d6d" stroke="#fff" stroke-width="1.600"/></svg>';
  if (P.haus) return ['<div class="gs-hu sp" aria-hidden="true">' + tier('a', huSide(q), huSit(q), '', GHU.a, GHU.b, huHeck(q)) + (P.b ? tier('b', goSide(q), goSit(q), '', GGO.a, GGO.b, goHeck(q)) : '') + '</div>', '<div class="gs-hw sp" aria-hidden="true"></div>'];
  if (P.wurf) return ['<div class="gs-hu sp" aria-hidden="true">' + ('<div class="hu-p sp-b" style="opacity:0">' + box(-12, -12, 24, 24, '<g class="sp-s">' + T(gE(0, 0, 6.4, 1.9, '#14222f', gO(0.28))) + '</g><g class="sp-z">' + T(wuBall(0, -4.6, 5.2)) + '</g>') + '</div>').repeat(2) + tier('a', huSide(q), huSit(q), '', GHU.a, GHU.b) + (P.b ? tier('b', goSide(q), goSit(q), '', GGO.a, GGO.b) : '') + halm.repeat(3) + '</div>', '<div class="gs-hw sp" aria-hidden="true">' + P.w.map(e => '<b class="hu-w">' + e.tx + '</b>').join('') + '</div>'];
  return ['<div class="gs-hu sp" aria-hidden="true">' + tier('a', huSide(q), huSit(q), '', GHU.a, GHU.b) + ball + tier('b', goSide(q), goSit(q), goRoll(q), GGO.a, GGO.b) + halm.repeat(3) + '</div>',
    '<div class="gs-hw sp" aria-hidden="true">' + P.w.map(e => '<b class="hu-w">' + e.tx + '</b>').join('') + herz + '</div>'];
}
const spTr = (e, v) => { if (e && e.spV !== v) { e.spV = v; e.setAttribute('transform', v); } };
// Ein Hund im Bild: Haltung auf die Teile der Zeichnung legen
function spHund(e, s, t, u) {
  const E = e.spE || (e.spE = ['sp-s', 'sp-d', 'hu-j', 'hu-k', 'hu-m', 'hu-t', 'hu-o', 'sp-x', 'sp-y', 'sp-by'].reduce((a, c) => (a[c] = e.querySelector('.' + c), a), {l: 'abcd'.split('').map(c => e.querySelector('.hu-l.' + c)), r: [...e.querySelectorAll('.hr-l')], w: e.querySelector('.hr-t')})), q = s.q, n = v => Math.round(v * 100) / 100, dr = v => 'rotate(' + n(v) + ')';
  // Hinsetzen und Hinlegen: erst dreht sich die Seitenansicht weg, dann erscheint das andere Bild
  let p = s.p, br = 1, ho = 1; const um = 0.13, g = s.g;
  if (p === 'sit') { if (s.z < um) { p = 'st'; br = 1 - 0.55 * s.z / um; } else { const v = Math.min(1, (s.z - um) / um); br = 0.6 + 0.4 * v; ho = 1 - 0.06 * Math.sin(Math.PI * Math.min(1, (s.z - um) / 0.3)); } }
  if (p === 'roll') { if (s.z < 0.2) { p = 'st'; ho = 1 - 0.55 * s.z / 0.2; q.l = [-30, -24, 30, 36].map(v => v * s.z / 0.2); } else if (g.d - s.z < 0.16) { p = 'st'; ho = 1 - 0.55 * (g.d - s.z) / 0.16; } else ho = Math.min(1, 0.6 + (s.z - 0.2) * 3); }
  // Durch die Klappe: erst umdrehen, dann hinein, oder heraus und zur Seite drehen. gr ist die Größe weiter hinten im Garten
  let y = s.y, gr = klNah(s.y), cl = '', op = 1, kld = 1;
  if (p === 'rein' || p === 'raus') { const G = klGang(p === 'rein' ? Math.max(0, Math.min(1, (s.z - 0.42) / 0.62)) : Math.max(0, 1 - s.z / 0.6)); y = G.y; gr *= G.g; op = G.o; kld = G.d; if (G.c) cl = klClip(); if (p === 'rein') { if (s.z < um) { p = 'st'; br = 1 - 0.55 * s.z / um; } else br = 0.6 + 0.4 * Math.min(1, (s.z - um) / um); } else if (g.d - s.z < um) br = 1 - 0.55 * (1 - (g.d - s.z) / um); }
  if (e.spC !== cl) { e.spC = cl; e.parentNode.style.clipPath = cl; } if (e.spO !== op) { e.spO = op; e.style.opacity = n(op); }
  const c = 'hu-p sp-h ' + p; if (e.className !== c) e.className = c; e.style.transform = u(s.x, y - s.h) + (gr < 1 ? ' scale(' + n(gr) + ')' : ''); if (p === 'weg') return;
  if (p === 'rein' || p === 'raus') { const v = Math.sin(s.z * 15); spTr(E['sp-s'], 'scale(.9)'); spTr(E[p === 'rein' ? 'sp-by' : 'sp-y'], 'translate(0 ' + n(-Math.abs(v)) + ') rotate(' + n(2.6 * v) + ') scale(' + n(br) + ' ' + n(kld) + ')'); return; }
  spTr(E['sp-s'], 'translate(0 ' + n(s.h) + ') scale(' + n(1 - s.h / 110) + ')'); spTr(E['sp-d'], 'scale(' + n(s.f * (p === 'st' ? br : 1)) + ' ' + n(p === 'sit' ? 1 : ho) + ')');
  if (p === 'sit') { const v = Math.sin(t * 5.2 + (e.dataset.k === 'a' ? 0 : 1.4)); spTr(E['sp-y'], 'rotate(' + n((spS && spS.p.haus ? 0.5 : 1.8) * v) + ') scale(' + n(br) + ' ' + n(ho + 0.012 * v) + ')'); return; }
  if (p === 'roll') { const v = Math.sin(t * 7.4), k = Math.sin(t * 3.1); spTr(E['sp-x'], 'translate(' + n(3.5 * v) + ' ' + n(-Math.abs(v)) + ') rotate(' + n(3.4 * v + 2 * k) + ')'); E.r.forEach((f, i) => spTr(f.spG || (f.spG = f), dr(24 * Math.sin(t * (10 + i * 1.3) + i * 1.9) + 9 * v))); spTr(E.w, dr(14 * Math.sin(t * 13))); return; }
  const j = q.j; spTr(E['hu-j'], 'translate(' + n(j[0]) + ' ' + n(j[1]) + ') rotate(' + n(j[2]) + ' ' + n(j[3]) + ' ' + n(j[4]) + ') scale(' + n(j[5]) + ' ' + n(j[6]) + ')');
  spTr(E['hu-k'], dr(q.k)); spTr(E['hu-m'], dr(Math.max(0, q.m))); spTr(E['hu-t'], dr(q.t)); spTr(E['hu-o'], dr(q.o)); E.l.forEach((f, i) => spTr(f, dr(q.l[i])));
}
function spBild(w) {
  const h = w.querySelector('.gs-hu.sp'), o = w.querySelector('.gs-hw.sp'); if (!h || !o) return;
  const t = performance.now() / 1000 - spS.t, P = spS.p, z = {a: spStand(P, 'a', t), b: P.b && spStand(P, 'b', t)}, u = (x, y) => 'translate(calc(' + gn(x) + '*var(--u)),calc(' + gn(y) + '*var(--u)))';
  h.querySelectorAll('.sp-h').forEach(e => spHund(e, z[e.dataset.k], t, u));
  if (P.haus) { klBild(w, performance.now() / 1000); return; }
  if (P.wurf) wuBild(w, h, P, t, z, u);
  else { const b = h.querySelector('.sp-b'), B = spBall(P, t, z.b); b.style.opacity = B ? gn(B.o * 10) / 10 : 0; if (B) { b.style.transform = u(B.x, B.y - B.h); b.classList.toggle('m', !!B.m || B.h > 6); spTr(b.querySelector('.sp-z'), 'rotate(' + Math.round(B.w || 0) + ' 0 -4.6)'); } }
  // aufgewirbelte Halme: höchstens drei Wolken zugleich
  const F = P.f.filter(e => t >= e.t && t < e.t + 0.62); h.querySelectorAll('.sp-f').forEach((e, i) => { const f = F[i]; e.style.opacity = f ? gn(Math.min(1, (f.t + 0.62 - t) * 5) * 10) / 10 : 0; if (!f) return; const v = (t - f.t) / 0.62; e.style.transform = u(f.x, f.y); [...e.firstChild.children].forEach((c, k) => { const m = SPF[k]; spTr(c, 'translate(' + gn(m[0] + m[1] * v * f.n) + ' ' + gn(Math.min(0, -4 * m[2] * f.n * v * (1 - v)) - 1) + ') rotate(' + Math.round(m[3] * v) + ')'); }); });
  o.querySelectorAll('.hu-w').forEach((e, i) => { const g = P.w[i]; if (!g) { e.style.opacity = 0; return; } const v = (t - g.t) / g.d, an = v >= 0 && v <= 1, s = z[g.k], l = s.r < 0; e.style.opacity = an ? 1 : 0; if (an) { e.classList.toggle('l', l); e.style.left = 'calc(50cqw + ' + gn(s.x + s.r * 30 - 400) + '*var(--u))'; e.style.top = 'calc(100cqh - ' + gn(460 - s.y + s.h + (s.p === 'bow' ? 44 : s.p === 'box' ? 74 : 60)) + '*var(--u))'; e.style.scale = gn(Math.min(1, v * 7, (1 - v) * 7) * 100) / 100; } });
  if (!P.herz) return; const c = o.querySelector('.sp-hz'), v = (t - P.herz[0]) / P.herz[1], an = v >= 0 && v <= 1; c.style.opacity = an ? gn(Math.min(1, v * 6, (1 - v) * 3) * 10) / 10 : 0; if (an) { c.style.left = 'calc(50cqw + ' + gn((z.a.x + z.b.x) / 2 - 400 + 4 * Math.sin(v * 9)) + '*var(--u))'; c.style.top = 'calc(100cqh - ' + gn(460 - 352 + 24 * v) + '*var(--u))'; c.style.scale = gn((0.8 + 0.2 * Math.min(1, v * 5) + 0.07 * Math.sin(t * 9)) * 100) / 100; }
}
function spLauf() {
  cancelAnimationFrame(spR); spR = 0; if (!spS || !spDa()) return;
  if (performance.now() / 1000 - spS.t >= spS.p.d) { spEnde(); return; }
  spBild(document.querySelector('#gsstage .gsw:not(.gsold)')); spR = requestAnimationFrame(spLauf);
}
// Wo ein Hund auf seiner Runde gerade ist, aus dem laufenden Stil gelesen
function spWo(e) { const p = e.querySelector('.hu-p'), c = getComputedStyle(p), v = e.querySelector('svg'), u = parseFloat(getComputedStyle(v).width) / +v.style.getPropertyValue('--w') || 1, m = new DOMMatrixReadOnly(c.transform === 'none' ? '' : c.transform); return [+e.style.getPropertyValue('--hx') + m.m41 / u, +e.style.getPropertyValue('--hy') + m.m42 / u]; }
function spStart() {
  const w = document.querySelector('#gsstage .gsw:not(.gsold)'), a = w && w.querySelector('.gs-hu.go'), b = w && w.querySelector('.gs-hg.hgo'); if (!a || !b) return false;
  spS = {t: performance.now() / 1000, p: spBau(spWo(a), spWo(b))}; spD = performance.now() + SPA; huSwap(); return true;
}
// Danach sitzt jeder an seinem Platz, und beide Runden fangen dort von vorn an
function spEnde() { const now = performance.now() / 1000, h = spS && spS.p; spS = null; if (h) { const v = performance.now(); klD = h.wurf && wuAn() ? v + 3000 + Math.random() * 3000 : klZeit(KLA[0]); wuD = h.wurf && h.o.aus == null ? v + 10000 + Math.random() * 5000 : Math.max(wuD, v + 3000); } ui.hu = {t: now, d: HUT.go, p: HUP.go, hx: huH(huQ)[0], tx: GHU.t[0], w: false}; ui.hg = {t: now}; huSwap(); }
