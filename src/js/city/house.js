// --- Das Haus in der Stadt (2026-12-30): dieselbe Hausform wie auf dem Grundstück, hier von schräg oben. Alle Maße kommen aus Q.G: Ein Punkt x y im Bild von vorn
// liegt bei X(x) und Z(y) auf der Vorderwand. hcBau legt die Werkzeuge bereit, HC[form] setzt daraus das Haus zusammen. Vorn ist Y groß, rechts X groß, diese beiden Seiten sieht man
const HC = {};
// Profil eines Dachs vom Rand vorn bis zum First als [Y, Z], w der Umriss der Giebelwand. ue Überstand vorn
function hcProfil(rf, yv, yh, zt, zf, ue) {
  const ym = (yv + yh) / 2, d = yv - yh, h = zf - zt, W = L => L.map(([u, t]) => [yv - d * u, zt + h * t]);
  if (rf === 'mansard') return {v: [[yv + ue, zt - ue * 1.4], [yv - 0.147 * d + ue * 0.3, zt + 0.537 * h + 1.6], [ym, zf]], w: W([[0, 0], [0.147, 0.5], [0.5, 0.95], [0.853, 0.5], [1, 0]])};
  if (rf === 'tonne') { const A = HSF.tonne.ra.slice(0, (HSF.tonne.ra.length >> 1) + 1), ze = zt - ue * 1.3; return {v: A.map(p => { const u = (219 - p[0]) / 102; return [yv + ue - (d + 2 * ue) * u, ze + (zf - ze) * (222 - 17 * u - p[1]) / 101.5]; }), w: W(HSF.tonne.g.slice(1, -1).map(p => { const u = (233 - p[0]) / 95; return [u, (212 - 14 * u - p[1]) / 86 * 0.92]; }))}; }
  const v = [[yv + ue, zt - ue * h * 2 / d], [ym, zf]];
  if (rf === 'schopf') return {v, w: W([[0, 0], [0.26, 0.52], [0.74, 0.52], [1, 0]])};
  if (rf === 'treppe') return {v, w: W(hsStufen().map(p => { const u = (233 - p[0]) / 95; return [u, (212 - 14 * u - p[1]) / 93]; }))};
  return {v, w: W([[0, 0], [0.5, 1], [1, 0]])};
}
// wie weit vorn das Dach in der Höhe z liegt
const hcVor = v => z => { if (z <= v[0][1]) return v[0][0]; for (let i = 1; i < v.length; i++) if (z <= v[i][1]) return v[i - 1][0] + (v[i][0] - v[i - 1][0]) * (z - v[i - 1][1]) / ((v[i][1] - v[i - 1][1]) || 1); return v[v.length - 1][0]; };
// G.teil sagt, was in der Stadt anders ist als im Bild von vorn: vorn so weit steht dieser Teil vor der Hauswand, idz eigener Name, osl 0 links ohne Überstand, ohr 0 rechts ohne Überstand,
// eck: rechts vorn steht ein Turm oder ein Vorbau, dort hört das Dach auf
function hcBau(K, Q, o) {
  if (Q.G.stadtG) Q = Object.assign({}, Q, {G: Object.assign({ver: {}, la: [366.5, 453.5], bu: [], sp: 0, tb: [373, 447]}, Q.G.stadtG(), Q.G.als ? {als: Q.G.als} : {})});
  const te = Q.G.teil || {}, G = Object.assign({}, Q.G, {vf: Q.G.vf.filter(f => !f.te), bu: te.bx ? Q.G.bu.filter(p => p[0] < te.bx) : Q.G.bu, bu0: Q.G.bu, dreh: null, dr0: Q.G.dreh}); Q = Object.assign({}, Q, {G}); const b = G.b, W = K.W, lit = K.lit, w = Q.wall, c = Q.rfc, dr = o('roof'), rf = dr ? Q.rf : '', fl = rf === 'flach', C = {K, Q, G, b, W, lit, w, c, dr, rf, fl, o};
  const [li, re] = G.ort || [b.x0, o('tower') && G.xr ? G.xr + 56 : b.x1], k = Math.min(0.34, 76 / (re - 410), 52 / (410 - li)), kz = k * 1.235, kk = k / 0.34, ti = 0.826 * kk, yv = 114 + (te.vorn || 0) * ti, yh = yv - Math.min(84, b.d * ti), ym = (yv + yh) / 2, ue = 5.5 * kk, os = 4.6 * kk;
  const X = x => 112 + (x - 410) * k, Z = y => 6 + (326 - y) * kz, T = fl ? () => 0 : hfTief(Q, b), fh = b.fh == null ? 78 : b.fh, zt = Z(fl ? b.e - fh : b.e), zf = Z(b.f + T(b.f) * HBE), pr = hcProfil(rf || 'sattel', yv, yh, zt, zf, ue), vor = hcVor(pr.v), x0 = X(b.x0), x1 = X(b.x1), tief = (yv - yh) / 100;
  const id = 'sh' + [Q.hf || '', Q.wm, Q.rt, Q.rf, Q.fe, Q.P.wall, Q.P.roof, Q.gs.l, Q.gs.r, Q.gs.t, K.q.se, K.q.k, ['roof', 'tower', 'dormer'].map(i => (o(i) ? 1 : 0)).join(''), te.idz || ''].join('') + '-';
  const papier = t => (lit ? t.split('#fbf5e6').join(STLIT) : t); // nachts leuchtet auch das Papier der Schiebefenster
  const F = t => stFarb((C.mu ? Object.keys(C.mu).reduce((t, n) => t.split('url(#hg-' + n + ')').join(/^[#r]/.test(C.mu[n]) ? C.mu[n] : 'url(#' + id + C.mu[n] + ')'), papier(hfRah(Q, t))) : papier(t)).replace(/url\(#hg-wm\)/g, 'url(#' + id + 'w)').replace(/url\(#hg-br[tS]\)/g, 'url(#' + id + 'b)').replace(/(clip-path="url\(#|<clipPath id=")hg-/g, '$1' + id), Q, lit), glas = lit ? STLIT : '#7fa9c6', dk = shade(c, 0.72), putz = hsPutz(Q);
  // t liegt im Bild von vorn auf der Vorderwand, v so weit davor. seit: auf der Seitenwand, x von 0 bis 100 nach hinten, y unter der Traufe
  const vorn = (t, v) => stAuf([112, yv + (v || 0), 6], [k, 0, 0], [0, 0, -kz], 410, 326, t), seit = (t, x) => stAuf([(x == null ? x1 : x) + 0.1, yv, Z(b.e)], [0, -tief, 0], [0, 0, -kz], 0, 0, t);
  // t liegt im Bild von vorn auf der Dachfläche zwischen den Höhen a und e
  const aufDach = (a, e, t) => { const za = Z(a + T(a) * HBE), ze = Z(e + T(e) * HBE), h = e - a, s = (T(a) - T(e)) / h; return stAuf([X(T(a)), vor(za), za], [k, 0, 0], [-s * k, (vor(ze) - vor(za)) / h, (ze - za) / h], 0, a, t); };
  Object.assign(C, {ort: [li, re], te, k, kz, kk, ti, yv, yh, ym, ue, os, X, Z, T, zt, zf, pr, vor, x0, x1, tief, id, F, glas, dk, putz, vorn, seit, aufDach});
  C.defs = () => '<defs>' + hsWand(Q, id + 'w', 'translate(' + gn(b.x0) + ' ' + gn(b.e) + ') scale(1.8 1.5)') + hsWand(Q, id + 's', 'scale(1.5)') + (o('tower') ? hsWand(Q, id + 't', 'scale(.27 .24)') : '') + (dr && !(fl && Q.rt !== 'gras') ? hsDeck(Q, id + 'd', 'scale(1.35)') : '') + (G.holz ? hfBrPat(Q, id + 'b', 'translate(' + gn(b.x0) + ' 0)') : '') + '</defs>';
  const deck = 'url(#' + id + 'd)', wand = 'url(#' + id + 'w)', wandS = 'url(#' + id + 's)';
  // Fenster in einer rechten Wand, Mitte y z, n Größe
  C.fenR = (x, y, z, n) => {
    const a = 8.6 * kk * (n || 1), h = 9.4 * kk * (n || 1); if (!o('win')) return K.R(x + 0.1, y - a, y + a, z - h, z + h, '#33272a') + [0, 1, 2, 3].map(i => K.R(x + 0.2, y - a - 1.2, y + a + 1.2, z - h + 0.6 + i * h * 0.5, z - h + 0.6 + (i + 0.82) * h * 0.5, ['#a8804c', '#9c7343', '#b28a58'][i % 3])).join('');
    if (Q.fe === 'sprosse') return K.R(x + 0.1, y - a - 1.6, y + a + 1.6, z - h - 1.6, z + h + 1.6, '#fffdf6') + K.R(x + 0.2, y - a, y + a, z - h, z + h, glas) + gL('M' + sP(x + 0.3, y, z - h) + 'L' + sP(x + 0.3, y, z + h) + 'M' + sP(x + 0.3, y - a, z) + 'L' + sP(x + 0.3, y + a, z), '#fffdf6', 0.6) + K.R(x + 0.2, y - a - 2.4, y + a + 2.4, z - h - 2.8, z - h - 1.6, '#e3dccd') + (W ? K.R(x + 0.3, y - a - 2, y + a + 2, z - h - 1.7, z - h - 0.4, '#ffffff') : '');
    return stAuf([x + 0.2, y, z], [0, -(['pano', 'papier'].includes(Q.fe) ? 0.32 : 0.39) * kk * (n || 1), 0], [0, 0, -kz * (n || 1)], 23, 264, F(hsFen(Q, true) + hsBank(Q, true)));
  };
  // Rundes Fenster in der Giebelwand
  C.rund = (x, y, z, n) => stAuf([x + 0.2, y, z], [0, -0.52 * kk * (n || 1), 0], [0, 0, -0.56 * kk * (n || 1)], 0, 0, o('win') ? F(rundF(lit ? STLIT : '#8fbbd6', '#f7f3ea', '#b5ac9c')) : gC(0, 0, 10, shade(mix(w, '#cfc6b6', 0.5), 0.86)) + gC(0, 0, 8.4, '#33272a') + gR(-9, -5.6, 18, 5, '#a8804c') + gR(-9, 0.6, 18, 5, '#9c7343'));
  // Fundament
  C.boden = (a, e) => { const l = a == null ? x0 : a, r = e == null ? x1 : e, wa = o('walls'); return K.sh(l - 2, r + 4, yh - 2, yv + 2) + K.box(l - 3.4, r + 3.4, yh - 3.4, yv + 3.4, 0, 6, BET[0], BET[2]) + (wa ? '' : gL('M' + [[l + 2, yv - 2], [r - 2, yv - 2], [r - 2, yh + 2], [l + 2, yh + 2]].map(p => sP(p[0], p[1], 6)).join('L') + 'ZM' + sP(X(G.mi), yv - 2, 6) + 'L' + sP(X(G.mi), yh + 2, 6) + 'M' + sP(l + 2, ym, 6) + 'L' + sP(r - 2, ym, 6), '#aab3bc', 0.6, ' stroke-dasharray="2.4 2"')); };
  // Wände mit Muster, Balken, Sockel, Fenstern und Tür. nr: ohne die rechte Wand
  C.waende = (nr) => {
    const y0 = fl ? b.e - fh : b.e, h = 326 - y0, eck = hsEckF(Q); let s = K.L(x0, x1, yv, 6, zt, w) + (nr ? '' : K.R(x1, yh, yv, 6, zt, w)) + (dr ? '' : K.gr(x0, x1, yh, yv, '#d8c9ae', zt));
    if (Q.wm === 'fachwerk') s += vorn(hsFachV(Q)) + (nr ? '' : seit(hsFachS(Q)));
    else if (!putz) s += vorn(gR(b.x0, y0, b.w, h, wand) + (eck ? gR(b.x0, y0, 7, h, eck) + gR(b.x1 - 7, y0, 7, h, eck) : '') + (Q.wm === 'lebkuchen' ? hsGuss(b.x0, b.x1, y0 + 14) : '')) + (nr ? '' : seit(gR(0, y0 - b.e, 100, h, wandS, gO(0.9)) + gR(0, y0 - b.e, 100, h, '#1a1423', gO(0.14)) + (eck ? gR(0, y0 - b.e, 6, h, shade(eck, 0.86)) + gR(94, y0 - b.e, 6, h, shade(eck, 0.86)) : '')));
    if (G.holz) { const y = G.holz, [, bk] = hfHolz(Q); s += vorn(F(hfBret([[b.x0, y + 4], [b.x0, y0], [b.x1, y0], [b.x1, y + 4]])) + gR(b.x0, y, b.w, 5.4, bk) + gR(b.x0, y + 5.4, b.w, 3, '#1a1423', gO(0.16))) + (nr ? '' : seit(F(gR(0, y0 - b.e, 100, y + 4 - y0, 'url(#hg-brt)')) + gR(0, y0 - b.e, 100, y + 4 - y0, '#1a1020', gO(0.2)) + gR(0, y - b.e, 100, 5.4, shade(bk, 0.8)))); }
    if (G.band && !fl) { const hl = Q.wm === 'fachwerk' ? hsBalF(Q) : hsEckF(Q) || hdHell(Q); s += vorn(gR(b.x0 - 0.6, G.band, b.w + 1.6, 3.6, hl) + gR(b.x0, G.band + 3.6, b.w, 1.6, '#1a1423', gO(0.17))) + (nr ? '' : seit(gR(0, G.band - b.e, 100, 3.6, shade(hl, 0.8)))); }
    s += K.L(x0, x1, yv, 6, 6 + 22 * kz, '#b9b0a2') + (nr ? '' : K.R(x1, yh, yv, 6, 6 + 22 * kz, '#b9b0a2')) + vorn(hsFeldst(b.w, 3, b.x0, 304, '#cbc3b5', '#a69d8f'));
    if (fl && fh > 40) s += vorn(gR(b.x0 - 2, b.e + 4, b.w + 4, 5, mix(w, '#ffffff', 0.45))) + (nr ? '' : seit(gR(0, 4, 100, 5, shade(mix(w, '#ffffff', 0.45), 0.8))));
    return s + C.fenV() + (nr ? '' : C.seitF()) + C.tuerV();
  };
  // Fenster, offene Löcher und Tür der Vorderwand
  C.fenV = () => (o('win') ? vorn(F(hsVorn(Q))) : '') + F(vorn(bsRoh(Object.assign({}, Q, {G: Object.assign({}, G, {roh: null})}), true)));
  C.tuerV = v => (o('door') ? vorn(F(GPART.door(Object.assign({}, Q, {G: Object.assign({}, G, {vord: G.vord ? () => '' : null, la: G.vord ? [] : G.la})}))), v) : '');
  // Fenster der Seitenwand, in der Stadt sieht man die rechte
  C.seitF = () => (G.hsf || G.sf).map(f => C.fenR(x1, yv - f.u / b.d * (yv - yh), Z(b.e + (f.y || 0) + 56), f.kx)).join('');
  // Dachstuhl ohne Ziegel
  C.stuhl = () => { const L = (a, e, f, d) => gL('M' + sP(...a) + 'L' + sP(...e), f, d, ' style="stroke-linecap:butt"'), n = Math.max(5, Math.round((x1 - x0) / 14)), N = [...Array(n)].map((_, i) => x0 - 2 + i * (x1 - x0 + 4) / (n - 1)), f = lit ? ['#4d4660', '#6b5f74', '#7d6f80'] : ['#8c6a44', '#b98a52', '#d6ac76'], v = hcProfil('sattel', yv, yh, zt, zf, ue).v, e = v[0], m = [(yv + ym) / 2, (zt + zf) / 2]; return N.map(x => L([x, 2 * ym - e[0], e[1]], [x, ym, zf], f[0], 1.2)).join('') + N.map(x => L([x, ...e], [x, ym, zf], f[1], 1.6) + L([x, 2 * ym - m[0], m[1]], [x, ...m], f[0], 0.9)).join('') + L([x0 - 3, ...m], [x1 + 3, ...m], f[2], 1.5) + L([x0 - 3, ym, zf], [x1 + 3, ym, zf], f[2], 1.9); };
  // Schnee auf einer Dachfläche von a bis e, bis zum Anteil t
  const schnee = (f, a, e, t) => { const n = 7; let d = 'M' + gn(a * 2) + ' -2H' + gn(e * 2) + 'V' + gn(t * f.L); for (let i = 0; i < n; i++) { const u = e - (e - a) * i / n, v = e - (e - a) * (i + 1) / n, h = [12, 4, 14, 6, 11, 3, 9][i]; d += 'C' + gn(u * 2 - 6) + ' ' + gn(t * f.L + h) + ' ' + gn(v * 2 + 6) + ' ' + gn(t * f.L + h) + ' ' + gn(v * 2) + ' ' + gn(t * f.L); } return f.auf(gP(d + 'Z', '#ffffff')); }; C.schnee = schnee;
  // Eine Dachfläche: Farbe und Deckung, P Punkte [x, 0 oben bis 1 unten]
  C.flae = (f, P, col) => K.pg(col || c, ...P.map(q => f.at(...q))) + f.pl(P, deck);
  // Das Dach des großen Hauses in allen acht Formen. nr: rechts schließt etwas an, dort fällt der Giebel weg
  C.dach = nr => {
    if (fl) return C.flach(); const v = pr.v, n = v.length - 1, zE = v[0][1], sp = l => l.map(p => [2 * ym - p[0], p[1]]), rueck = l => l.slice().reverse(), wa = rf === 'walm' || rf === 'pagode', sch = rf === 'schopf', tr = rf === 'treppe', xa = x0 - (tr || te.osl === 0 ? 0 : os), xb = x1 + (tr ? 0 : te.ohr === 0 ? 0.6 : os), hi = (wa ? 21 : sch ? 16 : 0) * kk, r0 = xa + (te.osl === 0 ? 0 : hi), r1 = xb - hi, tb = 0.38, ho = sch ? [ym + (v[0][0] - ym) * tb, zf + (zE - zf) * tb] : null;
    const hin = W ? '#e3ebf2' : shade(c, 0.9), un = shade(c, 0.6), Gi = pr.w, hell = W ? '#ffffff' : '#fbf6ec', ec = !te.eck ? null : G.fl ? [x1 + 0.01, vor(Z(G.hq.e - G.fl.v * HBE))] : [X(G.tu.a), yv]; let s = '';
    const kuer = l => { if (!ec || l[0][0] <= ec[1]) return l; const i = l.findIndex(p => p[0] <= ec[1]), a = l[i - 1], e = l[i], u = (a[0] - ec[1]) / (a[0] - e[0]); return [[ec[1], a[1] + (e[1] - a[1]) * u], ...l.slice(i)]; }; // eine Dachkante ab dort, wo der Turm oder Vorbau aufhört
    s += K.pg(hin, ...sp(v).map((p, i) => [i === n ? r0 : xa, ...p]), ...rueck(sch ? [sp(v)[0], [2 * ym - ho[0], ho[1]], v[n]] : sp(v)).map((p, i) => [i ? xb : r1, ...p]));
    const gie = () => (hsGie(Q) ? K.pg(shade(G.holz ? hfHolz(Q)[0] : w, 0.83), ...Gi.map(p => [x1, ...p])) + (putz && !G.holz ? '' : (t => seit(hsPl(t, G.holz ? 'url(#' + id + 'b)' : wandS, gO(0.9)) + hsPl(t, '#1a1423', gO(0.14))))(Gi.map(p => [(yv - p[0]) / tief, (Z(b.e) - p[1]) / kz]))) + (Q.wm === 'fachwerk' && !tr && !G.holz ? seit(hsBalkG(Q)) + gL('M' + Gi.map(p => sP(x1 + 0.1, ...p)).join('L'), shade(hsBalF(Q), 0.86), 1.4) : '') + (G.gf && te.gf !== 0 ? C.rund(x1, ym, zt + (zf - zt) * (sch ? 0.27 : 0.3)) : '') : '');
    if (!tr && !nr) { s += gie(); if (hsGie(Q)) { const a = kuer(v).map(p => [xb, ...p]), i = kuer([...Gi.slice(0, Gi.length >> 1).map(p => [p[0], p[1] - 2]), [ym, zf - 4]]).map(p => [x1, ...p]); s += sch ? K.pg(un, [x1, ...kuer([[yv, zt - 3], [ho[0], ho[1] - 3]])[0]], [xb, ...kuer([v[0], ho])[0]], [xb, ...ho], [x1, ho[0], ho[1] - 3]) + K.pg(shade(c, 0.66), [x1, ho[0], ho[1] - 3], [xb, ...ho], [xb, 2 * ym - ho[0], ho[1]], [x1, 2 * ym - ho[0], ho[1] - 3]) : K.pg(un, ...a, ...rueck(i)); } }
    if (hi) { // Walm an der Seite, die Deckung läuft mit
      const a = sch ? ho : v[0], B = 2 * (a[0] - ym), A = [xb, ...a], e = [r1, ym, zf], L = Math.hypot(A[0] - e[0], e[2] - A[2]) * 2, cx = ec && !sch ? 2 * Math.max(0, A[1] - ec[1]) : 0, P = cx ? [[B, 0], [B * 2, L], [cx, L], [cx, L * (1 - cx / B)]] : [[B, 0], [B * 2, L], [0, L]], hu = cx / B;
      s += K.pg(shade(c, 0.82), ...(cx ? [[xb + (r1 - xb) * hu, A[1] - cx / 2, A[2] + (e[2] - A[2]) * hu], [xb, A[1] - cx / 2, A[2]]] : [A]), [xb, 2 * ym - a[0], a[1]], e) + stAuf([e[0], A[1], e[2]], [0, -0.5, 0], [(A[0] - e[0]) / L, 0, (A[2] - e[2]) / L], 0, 0, hsPl(P, deck) + hsPl(P, '#1a1020', gO(0.2)) + (W ? gP('M' + gn(B) + ' -1L' + gn(B * 1.6) + ' ' + gn(L * 0.6) + 'Q' + gn(B * 1.3) + ' ' + gn(L * 0.72) + ' ' + gn(B * 1.05) + ' ' + gn(L * 0.6) + 'T' + gn(B * 0.4) + ' ' + gn(L * 0.6) + 'Z', '#ffffff') : ''));
    }
    for (let i = 0; i < n; i++) { // Vorderseite, von unten nach oben
      const f = hsFla(...v[i + 1], ...v[i]), ob = i === n - 1, P = wa ? [[r0, 0], [r1, 0], [xb, 1], [xa, 1]] : sch ? [[r0, 0], [r1, 0], [xb, tb], [xb, 1], [xa, 1], [xa, tb]] : [[xa, 0], [xb, 0], [xb, 1], [xa, 1]], w1 = W && n > 3 && i > 3; hcEck(P, ec, v[i + 1][0], v[i][0]).forEach(P => { s += w1 ? K.pg('#ffffff', ...P.map(q => f.at(...q))) : C.flae(f, P, i ? mix(c, '#ffffff', n > 3 ? i * 0.018 : 0.08) : c); }); if (W && n < 4 && ob) s += schnee(f, r0, r1, n > 1 ? 0.72 : 0.4);
    }
    if (n === 2) s += gL('M' + sP(xa, ...v[1]) + 'L' + sP(ec && v[1][0] > ec[1] ? ec[0] : xb, ...v[1]), dk, 1.4);
    if (hi) s += gL((sch ? 'M' + sP(r1, ym, zf) + 'L' + sP(xb, ...ho) + 'M' + sP(r1, ym, zf) + 'L' + sP(xb, 2 * ym - ho[0], ho[1]) + (te.osl === 0 ? '' : 'M' + sP(r0, ym, zf) + 'L' + sP(xa, ...ho)) : 'M' + sP(r1, ym, zf) + 'L' + (ec ? sP(...(u => [xb + (r1 - xb) * u, ec[1], v[0][1] + (zf - v[0][1]) * u])((v[0][0] - ec[1]) / (v[0][0] - ym))) : sP(xb, ...v[0])) + 'M' + sP(r1, ym, zf) + 'L' + sP(xb, 2 * ym - v[0][0], zE) + (te.osl === 0 ? '' : 'M' + sP(r0, ym, zf) + 'L' + sP(xa, ...v[0]))), W ? '#ffffff' : dk, 1.1);
    s += gL('M' + sP(r0, ym, zf) + 'L' + sP(r1, ym, zf), W ? '#ffffff' : dk, 1.7);
    if (rf === 'pagode') { const e = v[0][0], h = 2 * ym - e, a = 11 * kk, u = 4.6 * kk, zu = zE + 5 * kk; s += (ec ? '' : K.pg(c, [xb, e, zE], [xb - a, e, zE], [xb + u, e + u, zu]) + K.pg(shade(c, 0.8), [xb, e, zE], [xb, e - a, zE], [xb + u, e + u, zu])) + (te.osl === 0 ? '' : K.pg(c, [xa, e, zE], [xa + a, e, zE], [xa - u, e + u, zu])) + K.pg(shade(c, 0.8), [xb, h, zE], [xb, h + a, zE], [xb + u, h - u, zu]) + gL('M' + (te.osl === 0 ? sP(xa, e, zE) : sP(xa - u, e + u, zu) + 'L' + sP(xa + a, e, zE)) + 'L' + (ec ? sP(e > ec[1] ? ec[0] : xb, e, zE) + 'M' + sP(xb, ec[1], zE) : sP(xb - a, e, zE) + 'L' + sP(xb + u, e + u, zu) + 'L' + sP(xb, e - a, zE)) + 'L' + sP(xb, h + a, zE) + 'L' + sP(xb + u, h - u, zu), '#d9a441', 1); }
    if (tr && !nr) { const hl = W ? '#ffffff' : mix(w, '#ffffff', 0.5); for (let i = Gi.length - 1; i > 0; i--) { const p = Gi[i - 1], q = Gi[i]; if (Math.abs(p[0] - q[0]) > 0.1) s += K.gr(x1 - 3.6, x1, q[0], p[0], hl, p[1]); else if (q[1] > p[1]) s += K.L(x1 - 3.6, x1, p[0], i === 1 ? zt - 2 : p[1], q[1], w); } s += gie(); }
    const reet = Q.rt === 'reet', e = v[0][0]; if (rf !== 'pagode') s += gL('M' + sP(xa, e, zE) + 'L' + sP(ec && e > ec[1] ? ec[0] : xb, e, zE), reet ? shade(c, 0.8) : '#e9edf0', reet ? 2.4 : 1.1) + (wa ? gL('M' + sP(xb, ec ? Math.min(e, ec[1]) : e, zE) + 'L' + sP(xb, 2 * ym - e, zE), reet ? shade(c, 0.66) : '#cfd6dc', reet ? 2.4 : 1) : '');
    if (!nr && !wa && !tr) s += sch ? gL('M' + sP(xb, ...kuer([v[0], ho])[0]) + 'L' + sP(xb, ...ho) + 'L' + sP(xb, 2 * ym - ho[0], ho[1]), hell, 1.2) : gL('M' + [...kuer(v), ...rueck(sp(v)).slice(1)].map(p => sP(xb, ...p)).join('L'), hell, 1.4);
    return s + (rf === 'pagode' ? '' : C.luken());
  };
  C.luken = () => { if (!bsLuk(Q).length) return ''; const u = G.lu || {}, y = u.y || b.Y(rf === 'mansard' ? 187 : 193); return aufDach(y - 18, y + 20, F(bsLuken(Q))); };
  // Flachdach mit Attika, Gründach und Gestellen für das Solarfeld
  C.flach = () => {
    const zo = zt + 5.5 * kk, a = x0 - 5 * kk, e = x1 + 5 * kk, v = yv + 5 * kk, h = yh - 5 * kk, gr = Q.rt === 'gras' && !W ? hsPl([[0, 0], [100, 0], [100, 100], [0, 100]], deck) : ''; let s = K.box(a, e, h, v, zt, zo, c, W ? '#ffffff' : mix(c, '#ffffff', 0.3)) + K.gr(a + 4, e - 4, h + 4, v - 4, W ? '#f2f7fb' : Q.rt === 'gras' ? '#6ea653' : mix(c, '#c9c4b8', 0.7), zo) + (gr ? stAuf([a + 4, h + 4, zo], [(e - a - 8) / 100, 0, 0], [0, (v - h - 8) / 100, 0], 0, 0, gr) : '') + (W ? '' : K.gr(a + 4, e - 4, h + 4, h + 6.4, shade(c, 0.6), zo, gO(0.35))); return s;
  };
  // Solarfeld: auf der Schräge in Reihen, auf dem Flachdach in Gestellen
  C.solar = () => {
    if (fl) { const zo = zt + 5.5 * kk, d = 11 * kk; return soFlach(Q).map(x => { const l = X(x + 46 * b.sk), f = hsFla(ym + 6, zo + 9 * kk, ym + 6 + d, zo + 0.8); return K.gr(l, l + d + 1, ym + 7, ym + 10 + d, '#1a2430', zo, gO(0.2)) + K.pg('#c7d6e6', f.at(l - 0.5, -0.03), f.at(l + d + 0.5, -0.03), f.at(l + d + 0.5, 1.03), f.at(l - 0.5, 1.03)) + [0, 1].map(i => [0, 1].map(j => K.pg('#234694', f.at(l + i * d / 2 + 0.3, j / 2 + 0.03), f.at(l + (i + 1) * d / 2 - 0.3, j / 2 + 0.03), f.at(l + (i + 1) * d / 2 - 0.3, j / 2 + 0.47), f.at(l + i * d / 2 + 0.3, j / 2 + 0.47))).join('')).join('') + (W ? K.pg('#ffffff', f.at(l, 0), f.at(l + d, 0), f.at(l + d, 0.2), f.at(l, 0.26)) : ''); }).join(''); }
    const {y0, H, k: s, w: m} = soMass(Q), P = (x, v) => gn(x + s * v) + ' ' + gn(y0 + H * v), q = (a, e, u, v) => 'M' + P(a, u) + 'L' + P(e, u) + 'L' + P(e, v) + 'L' + P(a, v) + 'Z', L = soFeld(Q); if (!L.length) return '';
    const von = y0 + H * Math.min(...L.map(l => l[2])), bis = y0 + H * Math.max(...L.map(l => l[3])); return aufDach(von, bis, L.map(([x, n, u, v]) => { let g = '', h = ''; for (let i = 0; i < n; i++) { const a = x + i * m + 1, e = a + m - 2; g += q(a, e, u, v); h += q(a + m * 0.3, a + m * 0.52, u, v); } return gP(q(x - 2, x + n * m + 2, u - 0.012, v + 0.02), '#c7d6e6') + gP(g, '#234694') + gP(h, '#4a74c4', gO(0.7)) + (W ? gP(q(x, x + n * m, u, u + (v - u) * 0.14), '#ffffff') : ''); }).join(''));
  };
  const kaM = () => { if (G.kaS) return G.kaS(C); const [dx, dy] = G.ch, y = (fl ? 123 : 141) + dy, zb = fl ? zt + 4 : Z(y + T(y) * HBE), u = fl ? 0 : T(y), a = X(462 + dx + u), e = X(487 + dx + u); return {a, e, l: e - a, zb, Y: fl ? ym - 4 : vor(zb), zo: Math.max(Z(68 + dy + T(y) * HBE), zb + 12)}; };
  // wo Sammelstücke auf Schornstein und Dach stehen
  C.oben = () => { const S = dr && HCO[Q.hf]; if (S && S.oben) return S.oben(C); const {a, e, l, Y, zo} = kaM(); return [(a + e) / 2, Y - l / 2, zo + 1.6]; };
  C.first = e => (dr && HCO[Q.hf] && HCO[Q.hf].first ? HCO[Q.hf].first(C, e) : G.erst ? G.erst(C, e) : fl ? [X(e.x + 14), yv - 4, zt + 5.5 * kk] : [X(e.x + T(b.f)), ym + 2, zf - 1]);
  C.kamin = () => { const {a, e, l, zb, Y, zo} = kaM(); return K.box(a, e, Y - l, Y, zb - 1, zo - 2, '#b0655a', W ? '#ffffff' : '#8c4a3d') + K.box(a - 1.3, e + 1.3, Y - l - 1.3, Y + 1.3, zo - 2, zo + 1.6, '#d5cdc0', W ? '#ffffff' : '#e4ddd1') + (W ? '' : K.box(a + 1.4, a + l * 0.44, Y - l * 0.7, Y - l * 0.3, zo + 1.6, zo + 4, '#a5553f') + K.box(a + l * 0.56, e - 1.4, Y - l * 0.7, Y - l * 0.3, zo + 1.6, zo + 4, '#a5553f')); };
  // Gaube: vorn die Zeichnung vom Grundstück, daneben Wange und Dach im Raum. Am Flachdach ein Erker
  C.gaube = () => {
    const [dx, dy, z] = G.ga.length > 2 ? G.ga : [...G.ga, 1];
    if (fl) { const a = X(440 * z + dx), e = X(516 * z + dx), zu = Z(211 * z + dy), zo = Z(152 * z + dy), d = 7 * kk, n = 3, B = (e - a) / n; return K.box(a, e, yv, yv + d, zu, zo, mix(w, '#ffffff', 0.3)) + [0, 1, 2].map(i => K.L(a + i * B + 0.8, a + (i + 1) * B - 0.8, yv + d, zu + 2, zo - 1.6, '#fffdf6') + K.L(a + i * B + 1.8, a + (i + 1) * B - 1.8, yv + d, zu + 3, zo - 2.6, o('win') ? (lit ? STLIT : '#a9cfe6') : '#33272a')).join('') + K.box(a - 1.4, e + 1.4, yv - 1, yv + d + 1.4, zo, zo + 2.4, c, W ? '#ffffff' : mix(c, '#ffffff', 0.25)); }
    const y = 207 * z + dy, zb = Z(y + T(y) * HBE), Y = vor(zb), h = v => zb + (207 - v) * z * kz, x = v => X(v * z + dx), hin = v => Math.min(Y - 1, vor(h(v)));
    return K.pg(shade(w, 0.83), [x(524), Y, zb], [x(524), Y, h(175)], [x(524), hin(175), h(175)]) + K.pg(W ? '#e9f0f6' : shade(c, 0.8), [x(532.6), Y + 0.8, h(178)], [x(503), Y + 0.8, h(145)], [x(503), hin(145), h(145)], [x(532.6), hin(178), h(178)]) + stAuf([x(482), Y, zb], [k * z, 0, 0], [0, 0, -kz * z], 482, 207, stGaub(F(HSO.dormer(Q))));
  };
  // Ein Geländer zwischen zwei Punkten [x, y] in der Höhe z
  C.gel = (p, q, z, h, n) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = l / k; return stAuf([p[0], p[1], z], [(q[0] - p[0]) / m, (q[1] - p[1]) / m, 0], [0, 0, -kz], 0, 0, hfGel(Q, t => [m * t, 0, 1], n || Math.max(2, Math.round(m / 10)), h || 17)); };
  // Quergiebel zur Straße: Wand und Zierrat aus der Zeichnung von vorn, die rechte Dachseite im Raum. v so weit steht er vor der Hauswand
  C.quer = (q, v) => {
    v = v || 0; const t = hfQuer(Q, Object.assign({nv: 1}, q, {tief: 0})), hin = z => (q.tief && z > zf ? yh - 4 * kk : Math.min(yv + v - 1, vor(z))), za = Z(q.e + (t.dz || 0)); if (t.flach) { const a = X(q.x0), e = X(q.x1), zo = Z(t.y); return K.box(a, e, yv, yv + v + 3 * kk, Z(q.yb || b.e + 31), zo, w) + vorn(F(t.w), v + 3 * kk) + K.box(a - 1.6, e + 1.6, yv - 22 * kk, yv + v + 5 * kk, zo, zo + 3 * kk, c, W ? '#ffffff' : mix(c, '#ffffff', 0.3)); }
    const va = yv + v + 2.4 * kk, F1 = t.F || [], P = t.E.map(p => [X(p[0]), Z(p[1])]).concat(t.top ? [[X(t.top[0]), Z(t.top[1])]] : []), hz = [], zur = t.wa ? 0 : t.hip == null ? 99 : t.hip;
    // wo das große Dach einen Knick hat, bekommt auch die Kehle einen. Jeder Punkt: x, z, wie weit vorn
    P.forEach((p, i) => { const n = P[i + 1], vo = i > zur ? va - t.hy * kk : va; hz.push([p[0], p[1], vo]); if (n) (q.tief ? [...pr.v.slice(1, -1), [0, zf - 0.02], [0, zf + 0.02]] : pr.v.slice(1, -1)).map(q => q[1]).filter(z => z > p[1] + 0.5 && z < n[1] - 0.5).forEach(z => { const u = (z - p[1]) / (n[1] - p[1]), vn = i + 1 > zur ? va - t.hy * kk : va; hz.push([p[0] + (n[0] - p[0]) * u, z, vo + (vn - vo) * u]); }); }); let s = (q.wg === 0 ? '' : K.pg(shade(q.holz ? hfHolz(Q)[0] : w, 0.8), [X(q.x1), yv + v, za], [X(q.x1), hin(za), za], [X(q.x1), yv + v, zt - 2])) + vorn(F(t.w), v);
    // Punkte laufen von der rechten Traufe zum First, dahinter trifft jede Höhe auf das große Dach
    const st = (a, e, col, d) => K.pg(col, [a[0], a[2], a[1] + d], [e[0], e[2], e[1] + d], [e[0], hin(e[1]), e[1] + d], [a[0], hin(a[1]), a[1] + d]), sch = (hz[0][1] + hz[hz.length - 1][1]) / 2;
    if (q.tief && !t.wa && !q.hint && t.E.length && F1.length < 9 && hfQArt(Q) !== 'stufe') { const M = q.x0 + q.x1, l = t.E.map(p => [X(M - p[0]), va, Z(p[1])]); s = K.pg(shade(c, 0.56), ...l, [X(M / 2), va, Z(q.a + 16)], [X(q.x0) + 0.6, va, Z(q.e) - 2]) + s; } // unter dem linken Überstand
    if (q.hint) s = ''; const hinP = (a, e) => { const L = Math.hypot(a[0] - e[0], e[1] - a[1]) * 2, r = [a[0] - e[0], 0, a[1] - e[1]]; return L < 0.1 || e[1] > zf + 0.03 ? '' : K.pg(shade(c, 0.86), [e[0], yh - 4 * kk, e[1]], [e[0], ym, e[1]], [a[0], ym, a[1]], [a[0], yh - 4 * kk, a[1]]) + stAuf([e[0], ym, e[1]], [0, -0.5, 0], [r[0] / L, 0, r[2] / L], 0, 0, (P => hsPl(P, deck) + hsPl(P, '#1a1020', gO(0.12)))([[0, 0], [2 * (ym - yh) + 8 * kk, 0], [2 * (ym - yh) + 8 * kk, L], [0, L]])); }; if (q.hint) return hz.slice(1).map((e, i) => hinP(hz[i], e)).join('');
    let we = '', ab = hz.slice(1).reduce((n, e, i) => n + Math.hypot(hz[i][0] - e[0], e[1] - hz[i][1]) * 2, 0); for (let i = 0; i + 1 < hz.length; i++) { const a = hz[i], e = hz[i + 1]; s += st(a, e, shade(c, hz.length > 5 ? Math.min(0.96, 0.8 + 0.018 * i) : 0.86), 0);
      if (q.tief) { const L = Math.hypot(a[0] - e[0], e[1] - a[1]) * 2, P = [[0, ab - L], [(e[2] - hin(e[1])) * 2, ab - L], [(e[2] - hin(a[1])) * 2, ab], [(e[2] - a[2]) * 2, ab]]; ab -= L; if (L > 0.1) s += stAuf([e[0], e[2], e[1]], [0, -0.5, 0], [(a[0] - e[0]) / L, 0, (a[1] - e[1]) / L], 0, ab, hsPl(P, deck) + hsPl(P, '#1a1020', gO(0.12))); } if (W && e[1] > sch) { const u = Math.max(0, (sch - a[1]) / ((e[1] - a[1]) || 1)); we += st(a.map((q, j) => q + (e[j] - q) * u), e, '#ffffff', 0.5); } }
    s += we;
    if (F1.length) s += K.pg(c, ...F1.map(p => [X(p[0]), va - (p[2] || 0) * kk, Z(p[1])])) + (W ? K.pg('#ffffff', ...F1.slice(0, 3).map((p, i, l) => { const u = i === 1 ? p : [(p[0] + l[1][0]) / 2, (p[1] + l[1][1]) / 2, (l[1][2] || 0) / 2]; return [X(u[0]), va - (u[2] || 0) * kk + 0.1, Z(u[1]) + 0.3]; })) : '');
    const a = hz[hz.length - 1]; return s + gL('M' + sP(a[0], a[2], a[1]) + 'L' + sP(a[0], hin(a[1]), a[1]), W ? '#ffffff' : dk, 1.3) + vorn(F(t.r), v + 2.4 * kk);
  };
  // Runder Turm: a b yb yf yt yg yk ys wie auf dem Grundstück, cy so weit vorn steht seine Mitte
  C.turmR = (t, cy) => {
    const r = (t.b - t.a) / 2 * k, cx = X((t.a + t.b) / 2), CR = PR[4], CS = PR[5], px = stX(cx, cy = cy || yv - r * 0.62), hl = Q.wm === 'fachwerk' ? hsBalF(Q) : Q.wm === 'lebkuchen' ? '#fff8f0' : hsEckF(Q) || hdHell(Q), [mc, md, art] = hfMat(Q), sl = !!t.schlicht, R = r + (sl ? 4 : 8.6) * k, D = r + (sl ? 13 : 12) * k, rs = sl ? R : r - 0.8, fe = hfTuFe(Q, t); let s = '';
    const cyl = (r1, a, e, f, r2) => K.cyl(cx, cy, r1, Z(a), Z(e), f, null, r2), bog = (r1, y) => { const Y = stY(cx, cy, Z(y)), A = r1 * CR, B = r1 * CS; return 'M' + gn(px - A) + ' ' + gn(Y) + 'A' + gn(A) + ' ' + gn(B) + ' 0 0 0 ' + gn(px + A) + ' ' + gn(Y); }, man = (r1, a, e) => { const A = r1 * CR, B = r1 * CS, u = stY(cx, cy, Z(a)), v = stY(cx, cy, Z(e)); return 'M' + gn(px - A) + ' ' + gn(u) + 'A' + gn(A) + ' ' + gn(B) + ' 0 0 0 ' + gn(px + A) + ' ' + gn(u) + 'V' + gn(v) + 'A' + gn(A) + ' ' + gn(B) + ' 0 0 1 ' + gn(px - A) + ' ' + gn(v) + 'Z'; };
    const mus = (r1, a, e) => (putz ? '' : '<g transform="translate(' + gn(px) + ' ' + gn(stY(cx, cy, Z(a))) + ')">' + gP(man(r1, a, e), 'url(#' + id + 't)', ' transform="translate(' + gn(-px) + ' ' + gn(-stY(cx, cy, Z(a))) + ')"' + gO(0.9)) + '</g>');
    // ein Fenster im Rund, g Winkel von vorn nach rechts
    const fen = (f, g, r1) => { const a = g * Math.PI / 180; return stAuf([cx + r1 * Math.sin(a), cy + r1 * Math.cos(a), Z(f[2])], [Math.cos(a) * k, -Math.sin(a) * k, 0], [0, 0, -kz], f[1], f[2], F(o('win') ? hfFen(Q, f) : hfRoh(Q, [f]))); }, gerade = f => { const g = f.slice(); g[g.length - 1] = f[0] === 'b' ? f[4] : f[3]; return f[0] === 'b' ? f.slice(0, 5) : f.slice(0, 4); };
    const ring = (r1, y, f, d, ex) => gL(bog(r1, y), f, d, ' style="stroke-linecap:butt"' + (ex || ''));
    if (t.glatt) { // Eckturm der Stadtvilla: gerade hoch, in beiden Stockwerken drei Fenster
      s += K.disc(cx + 3, cy + 2, 0, r + 5, '#1d2a20', gO(0.17)) + K.cyl(cx, cy, r + 1.8, 0, 6, BET[0], BET[2]) + cyl(r, t.yb, t.yk, Q.wall) + mus(r, t.yb, t.yk) + cyl(r + 0.6, t.yb, t.yb - 22, '#b9b0a2') + ring(r + 0.6, t.yb - 11, '#8f8678', 0.5, gO(0.7)) + ring(r + 0.5, t.yb - 23, hl, 1.1);
      if (Q.wm === 'fachwerk') s += [-36, 0, 22, 45, 68, 92, 118].map(g => { const a = g * Math.PI / 180, x = cx + r * Math.sin(a), y = cy + r * Math.cos(a); return gL('M' + sP(x, y, Z(t.yb - 23)) + 'L' + sP(x, y, Z(t.yk + 4)), hl, 0.9); }).join('');
      s += ring(r + 0.5, t.yg, hl, 1.5) + [1, 4].map(i => [-2, 45, 92].map(g => fen(gerade(fe[i]), g, r)).join('')).join('');
    } else s += K.disc(cx + 3, cy + 2, 0, r + 5, '#1d2a20', gO(0.17)) + K.cyl(cx, cy, r + 1.8, 0, 6, BET[0], BET[2]) + cyl(r, t.yb, t.yg + 3, Q.wall) + mus(r, t.yb, t.yg + 3) + cyl(r + 0.6, t.yb, t.yb - 22, '#b9b0a2') + ring(r + 0.6, t.yb - 11, '#8f8678', 0.5, gO(0.7)) + ring(r + 0.5, t.yb - 23, hl, 1.1);
    if (!t.glatt) { if (Q.wm === 'fachwerk') s += ring(r, t.yb - 40, hl, 0.9) + [-30, 5, 40, 75, 110].map(g => { const a = g * Math.PI / 180, x = cx + r * Math.sin(a), y = cy + r * Math.cos(a); return gL('M' + sP(x, y, Z(t.yb - 23)) + 'L' + sP(x, y, Z(sl ? t.yg + 8 : t.yt)), hl, 0.9); }).join('');
    s += [14, 76].map(g => fen(gerade(fe[0]), g, r)).join('') + (sl ? '' : ring(r + 0.5, t.yt + 2, hl, 1.2)) + [14, 76].map(g => fen(gerade(fe[1]), g, r)).join('');
    s += cyl(r, t.yg + (sl ? 9 : 19), t.yg + (sl ? 0 : 3), shade(Q.wall, 0.9), R) + (sl ? '' : gE(px, stY(cx, cy, Z(t.yg)), R * CR, R * CS, '#d5ccbd')) + cyl(rs, t.yg, t.yk, Q.wall) + mus(rs, t.yg, t.yk) + (sl ? ring(R + 0.4, t.yg, hl, 1.2) : '') + [-2, 45, 92].map(g => fen(gerade(fe[3]), g, rs)).join(''); }
    // Umlauf mit Geländer vorn
    if (!sl && !t.glatt) { const n = 14, P = i => { const a = (-45 + 180 * i / n) * Math.PI / 180; return [cx + R * Math.sin(a), cy + R * Math.cos(a)]; }; s += ring(R, t.yg - 0.6, mc, 1.5) + ring(R, t.yg + 3, md, 0.6) + gL([...Array(n + 1)].map((_, i) => 'M' + sP(...P(i), Z(t.yg)) + 'L' + sP(...P(i), Z(t.yg - 15))).join(''), mc, art === 'stab' ? 0.4 : 0.7) + ring(R, t.yg - 15.6, md, 1.3) + ring(R, t.yg - 16, W ? '#ffffff' : mc, 1); }
    if (fl) s += cyl(D, t.yk + 3, t.yk - 5, c) + K.disc(cx, cy, Z(t.yk - 5), D - 1.4, W ? '#ffffff' : Q.rt === 'gras' ? '#6ea653' : mix(c, '#c9c4b8', 0.6)); else s += ring(D - 1, t.yk + 5, hl, 1.6) + C.haube(cx, cy, D, Z(t.yk + 3), Z(t.ys + 4));
    const zs = Z(fl ? t.yk - 5 : t.ys + 4); return s + gL('M' + sP(cx, cy, zs) + 'v-5', '#6b7280', 0.6) + gP('M' + gn(px) + ' ' + gn(stY(cx, cy, zs) - 5) + 'q2-1.200 3.600 0t3.600 0v2.600q-1.800 1.200-3.600 0t-3.600 0z', t.fc || '#2f8a4a') + (fl ? '' : gC(px, stY(cx, cy, zs), 0.9, '#f0c04c'));
  };
  // Turmdach: Kegel, Haube oder geschwungen
  C.haube = (cx, cy, D, za, zs) => {
    const HP = [0.02, 0.05, 0.09, 0.2, 0.42, 0.6, 0.72, 0.79, 0.82, 0.88, 1], CR = PR[4], CS = PR[5], px = stX(cx, cy), pro = ['mansard', 'tonne'].includes(rf) ? t => D * HP[Math.round(t * 10)] : rf === 'pagode' ? t => D * (Math.pow(t, 1.9) * 0.78 + 0.22 * Math.pow(t, 7)) : t => D * (Math.pow(t, 1.16) * 0.86 + 0.14 * Math.pow(t, 5)), Y = t => stY(cx, cy, zs + (za - zs) * t), L = [...Array(11)].map((_, i) => i / 10);
    const um = (a, e) => 'M' + L.filter(t => t >= a - 0.01 && t <= e + 0.01).map(t => gn(px - pro(t) * CR) + ' ' + gn(Y(t))).join('L') + 'A' + gn(pro(e) * CR) + ' ' + gn(pro(e) * CS) + ' 0 0 0 ' + gn(px + pro(e) * CR) + ' ' + gn(Y(e)) + 'L' + L.filter(t => t >= a - 0.01 && t <= e + 0.01).reverse().map(t => gn(px + pro(t) * CR) + ' ' + gn(Y(t))).join('L') + 'Z', re = 'M' + L.map(t => gn(px + pro(t) * CR * 0.25) + ' ' + gn(Y(t) + pro(t) * CS * 0.9)).join('L') + 'A' + gn(D * CR) + ' ' + gn(D * CS) + ' 0 0 0 ' + gn(px + D * CR) + ' ' + gn(Y(1)) + 'L' + L.slice().reverse().map(t => gn(px + pro(t) * CR) + ' ' + gn(Y(t))).join('L') + 'Z';
    return gP(um(0, 1), c) + [0.3, 0.5, 0.7, 0.9].map(t => gL('M' + gn(px - pro(t) * CR) + ' ' + gn(Y(t)) + 'A' + gn(pro(t) * CR) + ' ' + gn(pro(t) * CS) + ' 0 0 0 ' + gn(px + pro(t) * CR) + ' ' + gn(Y(t)), dk, 0.5, gO(0.7))).join('') + gP(re, '#1a1020', gO(0.18)) + (W ? gP(um(0, 0.6), '#ffffff') : '') + (rf === 'pagode' ? gL('M' + gn(px - D * CR) + ' ' + gn(Y(1)) + 'A' + gn(D * CR) + ' ' + gn(D * CS) + ' 0 0 0 ' + gn(px + D * CR) + ' ' + gn(Y(1)), '#d9a441', 0.9) : '');
  };
  // Lichterkette an der Traufe, Mondblumen vor der Wand und Blumenkästen
  C.kette = v => { v = v == null ? 1.6 : v; const y = yv + v; return vorn(gL((GPART.lights(Q).match(/ d="([^"]+)"/) || [])[1] || '', '#374151', 1.4), v) + glBirnen(Q).map((p, i) => { const f = LBC[i % LBC.length], x = X(p[0]), z = Z(p[1] + 3); return (lit && i % 2 ? gE(stX(x, y), stY(x, y, z), 4, 3.4, 'url(#hg-stg)') : '') + gC(stX(x, y), stY(x, y, z), 0.95, 'rgb(' + [1, 3, 5].map(j => parseInt(f.slice(j, j + 2), 16)).join(',') + ')'); }).join(''); };
  C.mond = (v, mo) => { const y = yv + 5 + (v || 0), q = mo ? Object.assign({}, Q, {G: Object.assign({}, G, {mo})}) : Q; return stAuf([112, y, 0], [k, 0, 0], [0, 0, -kz], 410, 344, F(GPART.moonfl(q))) + (lit ? glMond(q).map(f => { const x = X(f[0]), z = (344 - f[1]) * kz; return gE(stX(x, y), stY(x, y, z), 2.8, 2.4, 'url(#hg-stg)') + gC(stX(x, y), stY(x, y, z), 0.9, 'rgb(225,232,255)'); }).join('') : ''); };
  C.kaesten = () => vorn(F(GPART.boxes(Object.assign({}, Q, {G: Object.assign({}, G, {bk: null})}))));
  return C;
}
// Alles, was bei jeder Form gleich bleibt: Kasten, Dach und was darauf sitzt. vor: vor der Lichterkette, danach: davor
// Fläche P einer Dachschräge ohne das Stück rechts von ec[0] und vor ec[1]. yo yu: so weit vorn liegt ihre obere und untere Kante
function hcEck(P, ec, yo, yu) {
  if (!ec) return [P]; const t = (ec[1] - yo) / (yu - yo), kap = (P, i, g, u) => { const L = []; P.forEach((p, j) => { const n = P[(j + 1) % P.length], a = (g - p[i]) * u, e = (g - n[i]) * u; if (a >= 0) L.push(p); if (a * e < 0) { const s = a / (a - e); L.push([p[0] + (n[0] - p[0]) * s, p[1] + (n[1] - p[1]) * s]); } }); return L; };
  return t >= 1 ? [P] : t <= 0 ? [kap(P, 0, ec[0], 1)].filter(l => l.length > 2) : [kap(P, 1, t, 1), kap(kap(P, 1, t - 0.01, -1), 0, ec[0], 1)].filter(l => l.length > 2);
}
const hcHaus = C => (C.o('walls') ? C.defs() + (HC[!C.dr && C.Q.G.als || C.Q.hf] || HC.mitte)(C) : C.boden());
// Der gewöhnliche Block mit allem, was auf dem Dach sitzt
const hcBlock = C => { const {o} = C; return C.boden() + C.waende() + (o('roof') ? C.dach() + (o('solar') ? C.solar() : '') + (o('chim') ? C.kamin() : '') + (o('dormer') && !C.G.gau ? C.gaube() : '') : C.stuhl()); };
// C: Giebel in der Mitte mit Balkon auf Säulen, rechts der runde Turm
HC.mitte = C => {
  const {K, Q, o, X, Z, yv, kk, k, kz, F, vorn, G, W} = C, q = Object.assign({}, G.hq, {v: 0, yb: 215}), vq = 5 * kk, d = 13 * kk, vs = G.vs.m, [mc, md, art] = hfMat(Q), a = X(331), e = X(489), z = Z(209), zu = Z(214.6), zb = Z(219.4), v = yv + d; let s = hcBlock(C);
  if (o('roof')) s += C.quer(q, vq) + vorn(F(o('win') ? hfFens(Q, G.gie) : hfRoh(Q, G.gie)), (Q.rf === 'flach' ? vq + 3 * kk : vq) + 0.3); if (o('lights')) s += C.kette(); if (o('boxes') && o('win')) s += C.kaesten(); if (o('moonfl')) s += C.mond();
  if (o('door')) { // Balkon auf Säulen, sie stehen vor den Stufen auf Sockeln im Rasen. Die Tür liegt zwischen ihnen unter dem Giebel
    const h = 12 * kz, r = 2.2 * kk, f = art === 'zucker' ? '#ff9fb2' : art === 'gitter' ? '#959da0' : BET[0], fo = W ? '#ffffff' : art === 'zucker' ? '#ffc4cf' : art === 'gitter' ? '#c4cacb' : BET[2];
    s += vorn(gR(332, 217, 156, 30, '#1a1423', gO(0.2)), 0.2) + vs.map(m => { const x = X(m); return K.gr(x - 1.2 * r, x + 3.4 * r, v - 2.4 * r, v + 1.5 * r, '#1d2a20', 0, gO(0.2)) + K.gr(x - 1.6 * r, x + 1.6 * r, v - 2.6 * r, v + 0.6 * r, W ? '#f4f8fc' : '#c9cecd', 0.1) + K.box(x - r, x + r, v - 2 * r, v, 0, h, f, fo); }).join('');
    s += vorn(vs.map(x => F(hfSaeule(Q, x, 219, 326 + (6 - h) / kz))).join(''), d - r) + K.box(X(337), X(483), yv, v - 0.6, zb, zu, mix(mc, md, 0.5)) + K.box(a, e, yv, v, zu, z, mc, W ? '#ffffff' : art === 'stab' ? '#7c8795' : mix(mc, '#b79f7e', 0.45));
    s += C.gel([a, yv], [a, v], z, null, 3) + C.gel([a, v], [e, v], z) + C.gel([e, v], [e, yv], z, null, 3);
  }
  return s + (o('tower') && o('roof') ? C.turmR(G.tu) : '');
};
