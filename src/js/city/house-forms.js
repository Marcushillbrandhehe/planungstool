// --- Die Häuser aus dem Shop in der Stadt. Was auf dem Grundstück v weit vor der Hauswand steht, ist dort im Bild v nach rechts und v * HBE nach unten gerückt, hier steht es wirklich davor
// Ein weiterer Baukörper neben oder vor dem großen Haus: g ersetzt, was an ihm anders ist, nicht: diese Teile hat er nie
const hcTeil = (C, g, te, nicht) => hcBau(C.K, Object.assign({}, C.Q, {G: Object.assign({}, C.G, {ort: C.ort, sf: [], hsf: [], vo: [], gf: 0, xr: 0, pf: [], tb: [g.b.x1, g.b.x1], tu: null, hq: null, gau: null, holz: 0, band: 0, lu: 0, fw: null, roh: null, teil: te}, g)}), id => !nicht.includes(id) && C.o(id));
// Viereckiger Turm mit den Maßen vom Grundstück. Er steht rechts vorn bündig in der Hauswand, mit rei als Türmchen auf dem First
function hcTurmE(C, t) {
  const {K, Q, G, b, W, w, c, rf, fl, X, Z, k, kz, kk, ti, yv, yh, ym, F, id, putz, lit, dk} = C, t0 = t.rei ? (b.d - t.d) / 2 : 0, D = t.rei ? t.d * ti * 1.5 : Math.min(t.d * ti * 1.1, (yv - yh) * 0.8), z = y => Z(y + t0 * HBE), a = X(t.a + t0), e = X(t.b + t0) + (t.rei ? 0 : 0.7), y1 = t.rei ? ym + D / 2 : yv + 0.2, y0 = y1 - D, zu = t.rei ? (fl ? C.zt + 4 * kk : C.zf - 6 * kk) : Z(t.yb), zk = z(t.yk), zs = z(t.ys + 2), m = (t.a + t.b) / 2, br = t.b - t.a, h = t.yb - t.yk, n = D / k, hl = Q.wm === 'fachwerk' ? hsBalF(Q) : Q.wm === 'lebkuchen' ? '#fff8f0' : hsEckF(Q) || hdHell(Q);
  const vor = s => stAuf([112 + t0 * k, y1 + 0.1, 6], [k, 0, 0], [0, 0, -kz], 410, 326 - t0 * HBE, s), sei = s => stAuf([e + 0.15, y1, zk], [0, -k, 0], [0, 0, -kz], 0, t.yk, s), hoehe = (zk - zu) / kz; let s = K.L(a, e, y1, zu, zk, w) + K.R(e, y0, y1, zu, zk, w);
  if (!putz) s += vor(gR(t.a, t.yk, (e - a) / k, hoehe, 'url(#' + id + 'w)')) + sei(gR(0, t.yk, n, hoehe, 'url(#' + id + 's)', gO(0.9)) + gR(0, t.yk, n, hoehe, '#1a1423', gO(0.14)));
  s += vor(F(hfWandk(Q, t.a, t.b, t.yk, t.yb, t.fr))) + (Q.wm === 'fachwerk' || hsEckF(Q) ? sei(F(hfWandk(Q, 0, n, t.yk, t.yb, t.fr)) + gR(0, t.yk, n, h, '#1a1020', gO(0.14))) : '');
  if (t.ges !== 0 && !t.rei) s += K.L(a - 0.6, e + 0.8, y1 + 0.8, Z(t.yb - 1), Z(t.yb - 6), hl) + K.R(e + 0.8, y0, y1 + 0.8, Z(t.yb - 1), Z(t.yb - 6), hl);
  const fe = t.fe || []; if (fe.length) { s += vor(F(hfFens(Q, fe))) + sei(F(hfFens(Q, fe.map(f => [f[0], n / 2 + (f[1] - m) * Math.min(1, (n - 12) / (br - 8)), ...f.slice(2)])))); if (!t.bal) { const u = Math.max(...fe.map(f => f[2])); s += vor(gR(m - br * 0.42, u - 0.4, br * 0.84, 3.6, '#e3dccd')); } }
  if (t.uhr) { const r = Math.min(10.4, br * 0.31); s += vor(hfUhr(m, t.uhr, r, lit)) + sei(hfUhr(n / 2, t.uhr, r, lit)) + (lit ? gE(stX((a + e) / 2, y1), stY((a + e) / 2, y1, z(t.uhr)), 6, 5, 'url(#hg-stg)') : ''); }
  if (t.bal) { const [mc] = hfMat(Q), d = 7 * kk, l = X(m - t.bal[1]), r = X(m + t.bal[1]), zb = Z(t.bal[0]); s += K.box(l, r, y1, y1 + d, zb - 1.8 * kk, zb, mc, W ? '#ffffff' : '#d5ccbd') + C.gel([l, y1 + d], [r, y1 + d], zb) + C.gel([r, y1 + d], [r, y1], zb); }
  return s + hcTurmD(C, t, [a, e, y0, y1, zk, zs]);
}
// Dach des viereckigen Turms: zwei Seiten sieht man
function hcTurmD(C, t, [a, e, y0, y1, zk, zs]) {
  const {K, Q, W, c, rf, fl, k, kk, dk} = C, u = (t.u == null ? 9 : t.u) * k, cx = (a + e) / 2, cy = (y0 + y1) / 2, kr = (n, g) => gL('M' + sP(cx, cy, n) + 'v' + gn(-g), '#6b7280', 0.6), px = stX(cx, cy); let s = '';
  const fahne = zo => kr(zo, 5) + gP('M' + gn(px) + ' ' + gn(stY(cx, cy, zo) - 5) + 'q2-1.200 3.600 0t3.600 0v2.600q-1.800 1.200-3.600 0t-3.600 0z', '#2f8a4a');
  if (fl) { const r = 3.6 * kk, zo = zk + 2.6 * kk; return K.box(a - r, e + r, y0 - r, y1 + r, zk - 0.4, zo, c, W ? '#ffffff' : mix(c, '#ffffff', 0.3)) + K.gr(a - r + 1.4, e + r - 1.4, y0 - r + 1.4, y1 + r - 1.4, W ? '#f2f7fb' : Q.rt === 'gras' ? '#6ea653' : mix(c, '#c9c4b8', 0.7), zo) + fahne(zo); }
  const hx = (e - a) / 2 + u, hy = (y1 - y0) / 2 + u, za = zk - 6 * C.kz, pro = hfPro(rf), N = 10, R = [...Array(N + 1)].map((_, i) => { const v = i / N, p = pro(v), z = zs + (za - zs) * v + (rf === 'pagode' && v > 0.85 ? 2.4 * kk * (v - 0.85) / 0.15 : 0); return [cx, cy, p, z]; }), P = (r, i, j) => [r[0] + i * r[2] * hx, r[1] + j * r[2] * hy, r[3]], zug = (i, j, l) => (l || R).map(r => P(r, i, j)), dreh = l => l.slice().reverse(), reet = Q.rt === 'reet';
  const flae = (l, i0, j0, i1, j1) => [...zug(i0, j0, l), ...dreh(zug(i1, j1, l))];
  s += K.pg(c, ...flae(R, -1, 1, 1, 1)) + K.pg(shade(c, 0.8), ...flae(R, 1, 1, 1, -1)); [3, 5, 7, 9].forEach(i => { const r = R[i]; s += gL('M' + sP(...P(r, -1, 1)) + 'L' + sP(...P(r, 1, 1)) + 'L' + sP(...P(r, 1, -1)), dk, 0.5, gO(0.6)); });
  if (W) { const l = R.slice(0, 7); s += K.pg('#ffffff', ...flae(l, -1, 1, 1, 1)) + K.pg('#e6eef5', ...flae(l, 1, 1, 1, -1)); }
  s += gL('M' + zug(1, 1).map(p => sP(...p)).join('L'), W ? '#ffffff' : dk, 0.9); const r = R[N]; s += gL('M' + sP(...P(r, -1, 1)) + 'L' + sP(...P(r, 1, 1)) + 'L' + sP(...P(r, 1, -1)), rf === 'pagode' ? '#d9a441' : reet ? shade(c, 0.74) : '#e9edf0', reet ? 2.2 : 1.1);
  return s + (t.rei ? kr(zs, 4.6) : fahne(zs)) + gC(px, stY(cx, cy, zs) - (t.rei ? 4 : 0), 0.9, '#f0c04c');
}
// Bild von vorn, das v weit vor der Hauswand gezeichnet ist und hier d weit davor steht
const hcVorn = (C, t, v, d) => stAuf([112 - v * C.k, C.yv + d, 6], [C.k, 0, 0], [0, 0, -C.kz], 410, 326 + v * HBE, t);
const hcRest = C => { const {o} = C; return (o('lights') ? C.kette() : '') + (o('boxes') && o('win') ? C.kaesten() : '') + (o('moonfl') ? C.mond() : ''); };
// A: Wie am Anfang, rechts der kleine Anbau oder der runde Turm
HC.anfang = C => {
  const {o, G} = C, T = o('tower') && o('roof'); let s = hcBlock(C) + hcRest(C); if (T) return s + C.turmR(G.tu);
  const A = hcTeil(C, {b: G.an.b, vf: [Object.assign({}, G.an.f, {te: 0})], hsf: [{u: 22, y: -8, kx: 0.74}], fw: [[222, 0.88]], tuer: 0}, {idz: 'a', osl: 0}, ['door', 'chim', 'dormer', 'tower', 'solar']); return s + A.defs() + hcBlock(A) + (o('boxes') && o('win') ? A.kaesten() : '');
};
// B: Landhaus, D: Zwei Stockwerke
HC.land = C => { const {o, G, Q, vorn, F, kk} = C, q = G.hq; let s = hcBlock(C); if (o('roof') && o('dormer')) s += C.quer(q, 0.6) + vorn(F(hfFens(Q, G.gie)), 0.8); return s + hcRest(C) + (o('tower') && o('roof') ? hcTurmE(C, G.tu) : ''); };
HC.stock = C => hcBlock(C) + hcRest(C) + (C.o('tower') && C.o('roof') ? hcTurmE(C, C.G.tu) : '');
// E: Winkelhaus. Hinter dem Vorbau hört das große Dach auf
HC.winkel = C => {
  const {K, Q, G, o, X, Z, k, kk, yv, F, W} = C, f = G.fl, v = f.v, hv = v * HBE, d = f.vs * kk, roof = o('roof'), [mc] = hfMat(Q), sch = {x0: f.x0 - v, x1: f.x1 - v}; let s = hcBlock(C); if (roof && o('tower')) s += hcTurmE(C, G.tu);
  if (o('door')) s += K.box(X(372), X(437), yv, yv + d + 1, 0, 5.4, BET[0], BET[2]) + (Q.ds === 'modern' ? K.box(X(372), X(437), yv, yv + 9 * kk, Z(253), Z(248), '#2f3640', W ? '#ffffff' : '#4a5260') : K.box(X(376), X(380.5), yv + d - 2 * kk, yv + d, 5.4, Z(260), mc) + (P => (W ? K.pg('#ffffff', ...P.map(p => hsFla(yv, Z(241), yv + d + 1.6 * kk, Z(259)).at(...p))) : C.flae(hsFla(yv, Z(241), yv + d + 1.6 * kk, Z(259)), P)))([[X(374), 0], [X(437), 0], [X(437), 1], [X(370), 1]]) + gL('M' + sP(X(370), yv + d + 1.6 * kk, Z(259)) + 'L' + sP(X(437), yv + d + 1.6 * kk, Z(259)), '#f6f1e6', 1.3));
  if (o('lights')) s += C.kette(); if (o('boxes') && o('win')) s += C.kaesten(); if (o('moonfl')) s += C.mond(0, x => x < 440);
  const A = hcTeil(C, {b: hbNeu({x0: sch.x0, x1: sch.x1, d: (d + (C.fl || !roof ? 3 : yv - C.vor(Z((G.wa || G.hq.e) - hv)))) / C.ti, e: (C.fl ? 134 : roof ? G.wa || G.hq.e : f.e) - hv, f: 100}), vf: G.vf0.map(w => Object.assign({}, w, {te: 0, x: w.x - v, y: w.y - hv})), guss: 0, tuer: 0}, {idz: 'v', vorn: f.vs / 0.826}, ['door', 'chim', 'dormer', 'tower', 'solar', 'roof']);
  s += A.defs() + A.boden() + A.waende() + (o('boxes') && o('win') ? A.kaesten() : '');
  if (roof) { const q = G.hq, b = Object.assign({}, q, sch, {e: q.e - hv, a: q.a - hv, yb: q.yb - hv, v: 0, wg: 0}); s += C.quer(b, d) + hcVorn(C, F(o('win') ? hfFens(Q, G.gie) : hfRoh(Q, G.gie)), v, d + 0.3); const z = Z(208 - hv), a = X(G.bal[0] - v - G.bal[1]), e = X(G.bal[0] - v + G.bal[1]), y = yv + d, t = 7 * kk; s += K.box(a, e, y, y + t, z - 1.8 * kk, z, mc, W ? '#ffffff' : '#d5ccbd') + C.gel([a, y + t], [e, y + t], z) + C.gel([e, y + t], [e, y], z); }
  if (o('door')) s += hcVorn(C, F(hdGruen(Object.assign({}, Q, {G: Object.assign({}, G, {bu: G.bu0.filter(p => p[0] > 440)})}))), v, d + 0.3); return s + (o('moonfl') ? C.mond(d, x => x > 440) : '');
};
// 1: Kompakt mit Turm, 4: Blick auf die Ecke. In der Stadt steht auch das vierte Haus gerade, in seiner Giebelwand sitzt die große Fenstergruppe
HC.kompakt = HC.stock;
HC.ecke = C => { const {o, Q, G, k, kz, x1, yv, yh, b, F, Z} = C, gr = o('roof') && G.gross && hsGie(Q) && !(G.teil && G.teil.eck); return hcBlock(C) + (gr ? stAuf([x1 + 0.15, yv - 0.5 * (yv - yh), Z(b.e)], [0, -k * 0.94, 0], [0, 0, -kz * 0.94], 0, 0, F(o('win') ? hfFens(Q, G.gross) + gR(-46, -8, 92, 4.4, '#cfc7b8') : hfRoh(Q, G.gross))) : '') + hcRest(C) + (o('tower') && o('roof') ? hcTurmE(C, G.tu) : ''); };
// Dachstuhl eines Giebels, der bis hinten läuft
const hcGStuhl = (C, q, e, a) => { const {K, X, Z, yv, yh, lit} = C, f = lit ? ['#4d4660', '#6b5f74', '#7d6f80'] : ['#8c6a44', '#b98a52', '#d6ac76'], L = (p, z, c, w) => gL('M' + sP(...p) + 'L' + sP(...z), c, w, ' style="stroke-linecap:butt"'), l = X(q.x0) - 2, r = X(q.x1) + 2, m = X((q.x0 + q.x1) / 2), zt = Z(e), zf = Z(a), n = 6, Y = [...Array(n + 1)].map((_, i) => yh + 1 + (yv - yh) * i / n); return Y.map(y => L([l, y, zt], [m, y, zf], f[0], 1.2) + L([r, y, zt], [m, y, zf], f[1], 1.6) + L([(l + m) / 2, y, (zt + zf) / 2], [(r + m) / 2, y, (zt + zf) / 2], f[0], 0.9)).join('') + L([m, yh - 2, zf], [m, yv + 3, zf], f[2], 1.9) + L([(r + m) / 2, yh - 2, (zt + zf) / 2], [(r + m) / 2, yv + 3, (zt + zf) / 2], f[2], 1.5); };
// 2: Giebel zur Straße. Links läuft das hohe Dach von vorn bis hinten, das niedrigere liegt nur über der rechten Hälfte
HC.giebel = C => {
  const {K, Q, G, W, o, F, X, Z, yv, yh, kk, k, vorn} = C, q = G.hq, m = (q.x0 + q.x1) / 2, [mc] = hfMat(Q), T = o('tower') && o('roof') ? hcTurmE(C, G.tu) : '', t = 7 * kk, bz = Z(203), bh = G.fl ? 58 : 52, balk = K.box(X(m - bh), X(m + bh), yv, yv + t, bz - 1.8 * kk, bz, mc, W ? '#ffffff' : '#d5ccbd') + C.gel([X(m - bh), yv + t], [X(m + bh), yv + t], bz) + C.gel([X(m + bh), yv + t], [X(m + bh), yv], bz);
  if (C.fl) return hcBlock(C) + (o('dormer') ? vorn(F(hfFens(Q, G.gie)), 0.3) + balk : '') + hcRest(C) + T;
  if (!o('roof')) { const D = hcBau(K, Object.assign({}, Q, {G: Object.assign({}, G, {b: G.stB, ort: C.ort})}), o); return C.boden() + C.waende() + D.stuhl() + hcGStuhl(C, q, 212, 70) + hcRest(C); }
  const D = hcBau(K, Object.assign({}, Q, {G: Object.assign({}, G, {b: hbNeu({x0: m + 6, x1: G.b.x1, d: G.b.d, e: 212, f: 104, o: 4}), ort: C.ort, teil: Object.assign({}, G.teil, {osl: 0})})}), o); let s = C.boden() + C.waende() + C.quer(Object.assign({hint: 1}, q), 0.6) + D.dach() + (o('chim') ? C.kamin() : ''); // hinter dem niedrigen Dach sieht man noch ein Stück der hohen Schräge
  return s + C.quer(q, 0.6) + vorn(F(o('win') ? hfFens(Q, G.gie) : hfRoh(Q, G.gie)), 0.8) + balk + hcRest(C) + T;
};
// 3: Stadtvilla mit rundem Eckturm und Balkon über der Tür
HC.villa = C => {
  const {K, Q, G, W, o, F, X, Z, yv, kk, vorn} = C, [mc] = hfMat(Q), t = 7 * kk, z = Z(212), a = X(376), e = X(444); let s = hcBlock(C);
  if (o('roof')) s += vorn(F(o('win') ? hfFens(Q, G.gie) : hfRoh(Q, G.gie)), 0.3) + K.box(a, e, yv, yv + t, z - 1.8 * kk, z, mc, W ? '#ffffff' : '#d5ccbd') + C.gel([a, yv + t], [e, yv + t], z) + C.gel([e, yv + t], [e, yv], z);
  return s + hcRest(C) + (o('tower') && o('roof') ? C.turmR(G.tu, yv - 3) : '');
};
