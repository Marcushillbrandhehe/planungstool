// --- Das Haus am Anfang, ganz im Raum gebaut (2026-12-31). Wände, Dach, Fenster und Tür kommen als flache Zeichnungen aus denselben Werkzeugen wie bei den anderen Häusern und werden dann auf ihre Fläche im Raum gelegt (perspective.js).
// Deshalb passen alle Stile, Dachformen und Jahreszeiten. Die flache Zeichnung hat 32 Punkte je Meter, die Haustür steht bei x 410, der Boden liegt bei y 341. q.bl wählt die Ansicht: schraeg oder gerade
const MHK = 32, MHX = 5.15;
const mhU = x => MHX + (x - 410) / MHK, mhV = X => 410 + (X - MHX) * MHK, mhZ = y => (341 - y) / MHK, mhY = Z => 341 - Z * MHK;
function mhNeu(q) {
  const roof = q.o('roof'), fl = roof && q.rf === 'flach', K = pvKam(PVB[q.bl] || PVB.gerade), XL = -0.4 * q.gs.l, XR = 10.6 + 0.4 * q.gs.r, T = 7 + 0.4 * q.gs.t, x0 = mhV(XL), x1 = mhV(XR), e = 216, tu = q.o('tower'), TX = XR + 0.75, TY = 0.75;
  // Block für die flachen Zeichnungen. Was sonst links hinten liegt, zeichnet das Haus hier selbst, darum gibt k nichts zurück
  const b = hbNeu({x0, x1, d: T * MHK, e, f: fl ? 116 : 101.4, o: 14, or: 10, rohr: 0}); b.raum = 1; b.k = a => (typeof a === 'string' ? 'MNaN NaN' : a.map(() => [NaN, NaN]));
  const gx = [346, 474], Q = {x0: gx[0], x1: gx[1], e: 197, a: 125, yb: 231, yu: 228, nv: 1}, tl = mhV(TX) - 38.4, A = {a: tl, b: tl + 76.8, yb: 325, yf: 287, yt: 223, yg: 159, yk: fl ? 92 : 102, ys: 0, sch: 0}, art = hfQArt(q), m = 410;
  const gie = (art === 'flach' ? [['b', m, 215, 16, 46], ['b', m - 34.5, 215, 14, 46], ['b', m + 34.5, 215, 14, 46]] : [['b', m, 215, 14, art === 'walm' ? 31 : 34], ['b', m - 31, 215, 11, 24], ['b', m + 31, 215, 11, 24]]).concat(['walm', 'flach', 'pagode'].includes(art) ? [] : [['k', m, art === 'schopf' ? 158.5 : 153, 8.4]]);
  const wl = mhV((XL + (K.th ? 3.5 : 2.76)) / 2), wo = mhV((XL + 3.5) / 2), wr = fl ? mhV((7.15 + (tu ? TX - 1.2 : XR)) / 2) : mhV(7.2), oben = [{x: wo, y: 170, bk: 0}, {x: wr, y: 170, bk: 0}], sf = [{u: b.d * 0.27}, {u: b.d * 0.7}], cx = mhV(2.55 + XL * 0.6), kz = 1.02;
  const G = {b, mi: m, ruhig: 1, hq: Q, tu: A, gie, ver: {}, la: [], bu: [], sp: 0, tb: [373, 447], vf: [{x: wl, y: 262}, {x: mhV(K.th ? 7.2 : 8.62), y: 262, kx: 0.74, ky: 0.96, ld: 0, z: 0}, ...(fl ? oben.slice(q.o('dormer') ? 1 : 0) : [])], vo: oben, sf: fl ? sf.concat(sf.map(f => ({u: f.u, y: -84}))) : sf, gf: [x0 - b.d / 2, 164, 1.25],
    ch: [cx - 100 - 474.5 * kz, 0, kz], ga: [0, 0, 1], gaT: [mhV(0.2 + XL) - 60, mhV(2.4 + XL) - 20, 120, 230], tuT: fl ? [tl - 14, 900, 0, 300] : [900, 900, 0, 0], xr: tu ? tl : 0, pf: [], lu: {k: 1.1, y: 178, l: [mhV(1.35 + XL) - 50], r: q.o('solar') && ['mansard', 'tonne'].includes(q.rf) ? [] : [mhV(K.th ? 9.3 : 8.6) - 50]}, sol: {F: {pagode: [146, 38, 15, [[0.04, 0.86]]]}, a: -900, b: fl ? (tu ? tl - 14 : x1 - 6) : 900, w: K.th ? 21 : 28, z: !tu ? [[0.05, 0.235], [0.255, 0.44]] : K.th ? [[0.05, 0.25], [0.27, 0.47], [0.49, 0.69]] : [[0.13, 0.36], [0.37, 0.6]]},
    frei: () => (fl ? [[gx[0] - 14, gx[1] + 10, 0, 300]] : mhFrei(M)), kopf: fl && q.rt === 'gras'};
  const F = Object.assign({}, q, {G}), tief = hfTief(F, b), S = 47.5 * b.sk, ue = 0.44, Yv = y => -ue + (T / 2 + ue) * Math.max(0, Math.min(1, tief(y) / S));
  // Die Karten: wohin ein Punkt der flachen Zeichnung im Bild kommt
  const {P} = K, hs = (b.e - b.f - 7 * b.sk) / 93, vorn = Y => (x, y) => P(mhU(x), Y, mhZ(y)), sz = (u, y) => { const h = e - u * HBE - y; return 3.906 + (h > 0 ? h * (3.42 * MHK / (86 * hs)) : h) / MHK; };
  const wand = (v, s) => (x, y) => (x < x0 ? P(XL + (s || 0), (x0 - x) / MHK, sz(x0 - x, y)) : P(mhU(x), v || 0, mhZ(y))), dach = (x, y) => P(mhU(x + tief(y)), Yv(y), mhZ(y)), quer = (Y, d) => (x, y) => P(mhU(x), Y + (d || 0), mhZ(y));
  const li = K.KX < XL, mw = {'hg-wm': [(x, y) => [x, y], vorn(0), 5], 'hg-wmS': [(x, y) => [x0 - x, y + (x0 - x) * HBE], (u, y) => P(XL, u / MHK, sz(u, y - u * HBE)), 4]};
  const o0 = b.X(171.5), md = {}; ['hg-tile', 'hg-tileB', 'hg-tileU'].forEach(i => { md[i] = [(x, y) => [x + tief(y) - S - o0, y - b.f], (u, v) => P(mhU(u + S + o0), Yv(v + b.f), mhZ(v + b.f)), 6]; });
  // Schnitt durch das große Dach vom vorderen Rand zum First: [Y, Z]
  const R = []; hfDachP(F, b).forEach(p => R.push([Yv(p[1]), mhZ(p[1])])); const hin = z => { if (z <= R[0][1]) return R[0][0]; for (let i = 1; i < R.length; i++) if (z <= R[i][1]) return R[i - 1][0] + (R[i][0] - R[i - 1][0]) * (z - R[i - 1][1]) / ((R[i][1] - R[i - 1][1]) || 1); return T / 2; };
  const M = Object.assign({q, F, G, K, P, b, fl, roof, tu, XL, XR, T, TX, TY, li, vorn, wand, dach, quer, mw, md, R, hin, ue, art, Q, gie, A, XV: XL - ue, XE: XR + 0.31, cx: 2.55 + XL * 0.6, dm: 1.35 + XL}, mhZeug(q, K)); return M;
}
// Was das Solarfeld frei lassen muss: alles, was der große Giebel und der Turm im Bild verdecken, in schmalen Streifen
function mhFrei(M) {
  const {F, Q, b, tu, art, P, K, XR} = M, f = hfQKante(F, Q), T = hfTief(F, b), L = [], kn = K.KX < 0, E = [], hb = 74, tk = tu ? K.pc(K.cam(M.TX, M.TY)[0] - 1.6, K.cam(M.TX, M.TY)[1], 6)[0] : 0; for (let v = -hb; v <= hb; v += 2) E.push(P(mhU(410 + v), -1.05, mhZ(art === 'walm' ? Q.a : f(Math.abs(v)))));
  for (let y = 104; y < 236; y += 9) { let l = 1900, r = -900; for (let x = 330; x < 640; x += 5) { const p = M.dach(x - T(y + 4), y + 4); if (p[0] < E[0][0] || p[0] > E[E.length - 1][0]) continue; const e = E.reduce((a, c) => (Math.abs(c[0] - p[0]) < Math.abs(a[0] - p[0]) ? c : a)); if (p[1] > e[1] - 5) { l = Math.min(l, x); r = Math.max(r, x); } } if (r > 0) L.push([l - T(y) - (kn ? 70 : 10), r - T(y) + 12, y, y + 9]); if (tu) { let r = 700; while (r > 420 && M.dach(r - T(y + 4), y + 4)[0] > tk) r -= 4; L.push([r - T(y), 1900, y, y + 9]); } } return L;
}
// Werkzeuge für Flächen und Kästen im Raum
function mhZeug(q, K) {
  const {P, H} = K, F = (l, f, ex) => gP(pvF(l.map(p => P(...p))), f, ex), L = (l, f, w, ex) => gL(pvZ(l.map(p => P(...p))), f, w, ex);
  const kasten = (x0, x1, y0, y1, z0, z1, f, fs, fo) => { let s = ''; if (K.KX < x0) s += F([[x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1]], fs || shade(f, 0.74)); if (K.KX > x1) s += F([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], fs ? mix(fs, f, 0.5) : shade(f, 0.86)); return s + F([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], f) + (z1 < H ? F([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], fo || mix(f, '#ffffff', 0.45)) : z0 > H ? F([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], shade(f, 0.52)) : ''); };
  return {Fl: F, Li: L, kasten};
}
const mhHell = q => mix(hdHell(q), '#fffdf8', 0.4), mhBrett = q => (q.wm === 'lebkuchen' ? '#fff8f0' : hsEckF(q) || '#fffdf8'), mhUnten = q => mix(shade(q.rfc, 0.42), '#6b5846', 0.5);
// Fundament: Schatten, Kies, Oberseite, Beton vorn und an der Seite
function mhFund(q, M) {
  const {P, Fl, XL, XR, T, K, li} = M, W = q.win, a = XL - 0.15, z = XR + 0.12, V = -0.15, wa = q.o('walls'); let s = '';
  if (li) s += [[3.2, 1.2, 0.6, 0.13], [1.7, 0.6, 0.4, 0.14]].map(([x, y, v, o]) => Fl([[a, T + 0.2, 0], [a - x, T + y, 0], [a - x * 0.82, v, 0], [a, -0.2, 0]], '#14222f', gO(wa ? o : o / 2))).join(''); else { const p = P((a + z) / 2, V, 0); s += gShadow(p[0], p[1] + 2, (z - a) * MHK / 2 + 16, 8, 0.85); }
  { const r = gRnd(8), F = W ? ['#ffffff', '#dfe8f0', '#cfdbe6'] : ['#c9c3b8', '#a49d92', '#857f77'], D = ['', '', '']; for (let i = 0; i < 230; i++) { const v = li && i < 80, p = v ? P(a - r() * 0.3, r() * T, 0) : P(a + r() * (z - a), V - r() * 0.24, 0); D[i % 3] += 'M' + gn(p[0] - 1.6) + ' ' + gn(p[1]) + 'a1.6 1 0 1 0 3.2 0a1.6 1 0 1 0-3.2 0z'; } s += D.map((d, i) => gP(d, F[i])).join(''); }
  s += Fl([[a, V, 0.5], [z, V, 0.5], [z, T, 0.5], [a, T, 0.5]], BET[2]);
  if (!wa) { const l = (A, B) => pvZ([P(...A, 0.5), P(...B, 0.5)]); s += gL(l([XL, 0.1], [XR, 0.1]) + l([XL, T - 0.1], [XR, T - 0.1]) + l([XL, 0.1], [XL, T - 0.1]) + l([XR, 0.1], [XR, T - 0.1]) + l([MHX, 0.1], [MHX, T - 0.1]) + l([XL, T / 2], [XR, T / 2]), '#7f878b', 1.2, ' stroke-dasharray="5 4"'); }
  const S = (u, y) => P(a, V + u / MHK, (341 - y) / MHK), N = (x, y) => P(a + x / MHK, V, (341 - y) / MHK);
  if (li) s += hdBeton(q, 0, (T + 0.15) * MHK, 325, 341, 56, 6, S, true); s += hdBeton(q, 0, (z - a) * MHK, 325, 341, 56, 4, N) + gL(pvZ([P(a, V, 0.5), P(z, V, 0.5)]), BET[3], 1.6);
  if (W && wa) { const l = P(a, V, 0), r = P(4.1, V, 0), c = P(6.2, V, 0), f = P(z, V, 0); s += gP(gCap(l[0], r[0], (l[1] + r[1]) / 2, 3.4, 3) + gCap(c[0], f[0], (c[1] + f[1]) / 2, 3.4, 4), '#fff'); }
  return s;
}
// Wände mit allem, was auf ihnen liegt. Die Seitenwand gibt es nur, wenn man sie sieht
function mhWand(q, M) {
  const {F, b, wand, mw, li} = M; let s = hdWand(F, hsWalls(F)) + bsRoh(F); if (!q.o('roof')) s = '@' + s;
  const kart = li ? wand() : (x, y) => (x < b.x0 - 7 ? [NaN, NaN] : M.vorn(0)(x, y)), out = pvBild(s.replace('@', ''), kart, mw);
  return (q.o('roof') ? '' : mhStuhl(q, M)) + (li ? out : mhOhne(out));
}
const mhOhne = s => s.replace(/<path d="[^"]*NaN[^"]*"[^>]*\/>/g, '');
// Dachstuhl, solange die Ziegel fehlen
function mhStuhl(q, M) {
  const {P, Li, Fl, XL, XR, T, Q} = M, h = '#d0a067', dk = '#8c6a44', zF = 7.4, n = 13, bal = (A, B, w, f) => Li([A, B], shade(f || h, 0.7), w + 1.6, ' style="stroke-linecap:butt"') + Li([A, B], f || h, w, ' style="stroke-linecap:butt"'), X = [...Array(n)].map((_, i) => XL + 0.1 + (XR - XL - 0.2) * i / (n - 1)); let s = '';
  s += Fl([[XL, 0, 3.9], [XR, 0, 3.9], [XR, T, 3.9], [XL, T, 3.9]], '#3a2e2a') + X.map(x => bal([x, T + 0.3, 3.7], [x, T / 2, zF], 2.4, dk)).join('') + bal([XL, T, 3.85], [XR, T, 3.85], 3, dk) + X.map(x => bal([x, T / 4, 5.65], [x, T * 0.75, 5.65], 2, dk)).join('');
  s += X.map(x => bal([x, -0.35, 3.6], [x, T / 2, zF], 3.4)).join('') + bal([XL - 0.3, T / 4, 5.65], [XR + 0.2, T / 4, 5.65], 3.2, mix(h, '#ffffff', 0.12)) + bal([XL - 0.4, T / 2, zF], [XR + 0.3, T / 2, zF], 4, mix(h, '#ffffff', 0.2)) + bal([XL - 0.1, 0, 3.92], [XR + 0.1, 0, 3.92], 4.4, '#c79a62');
  s += bal([MHX, M.hin(6.7), 6.7], [MHX, -0.7, 6.7], 3.6) + bal([MHX, -0.7, 3.5], [MHX, -0.7, 6.7], 2.6) + [-1, 1].map(m => bal([MHX + m * 2.2, -0.7, 4.25], [MHX, -0.7, 6.7], 3.6) + bal([MHX + m * 2, -0.7, 3.5], [MHX + m * 2, -0.7, 4.5], 2.8)).join('') + bal([MHX - 1.2, -0.7, 5.4], [MHX + 1.2, -0.7, 5.4], 2.6);
  const k = P((XL + XR) / 2 - 2.4, T / 2, zF); return s + hbAn(k[0] - 391, k[1] - 110, gL('M392 109V82', '#8c6a44', 2.4) + gE(392, 84, 12, 4.6, 'none', ' stroke="#2f7d46" stroke-width="4.600"') + gE(392, 84, 12, 4.6, 'none', ' stroke="#58a868" stroke-width="1.800" stroke-dasharray="2.400 2.800"') + ['#e8495c', '#f5c542', '#5aa5e0', '#e8495c', '#f5c542'].map((c, i) => gL('M' + (381 + i * 5.5) + ' ' + (87 + (i % 2)) + 'q-2 6 0 9t0 8', c, 1.7)).join('')) + (q.win ? (a => gP(gCap(a[0][0], a[1][0], (a[0][1] + a[1][1]) / 2 - 2, 4, 6), '#fff'))([P(XL - 0.3, T / 2, zF), P(XR + 0.2, T / 2, zF)]) : '');
}
// Das große Dach: Untersicht und linke Kante im Raum, die Vorderseite aus der flachen Zeichnung
function mhDach(q, M) {
  const {F, P, Fl, Li, R, T, XL, XR, XV, XE, li, b, ue} = M, c = q.rfc, W = q.win, un = mhUnten(q), br = mhBrett(q), rf = q.rf; if (M.fl) return mhFlach(q, M);
  const zt = R[0][1], hi = R.map(p => [T - p[0], p[1]]), hip = ['walm', 'pagode'].includes(rf), th = rf === 'treppe'; let s = '';
  s += Fl([[XL, -ue, zt], [XR, -ue, zt], [XR, 0, zt + 0.1], [XL, 0, zt + 0.1]], shade(q.wall, 0.62));
  const seg = l => l.slice(1).map((p, i) => [l[i], p]);
  if (li && !th) {
    if (hip || rf === 'schopf') { // Walm an der Seite: Fläche von der Traufe oder vom Schopf bis zum First
      const H = HSF[rf], fx = mhU(b.v([[H.ri[0], 112]])[0][0] + b.sk * 47.5), U = rf === 'schopf' ? 0.62 : 0, yu = -ue + (T / 2 + ue) * U, zu = rf === 'schopf' ? zt + (R[1][1] - zt) * 0.62 : zt, prof = rf === 'pagode' ? [0, 0.1, 0.3, 0.52, 0.76, 1].map(t => [t, Math.pow(t, 1.45)]) : [[0, 0], [1, 1]], pt = (t, m) => { const v = prof.reduce((a, p, i) => (i && t <= p[0] && a == null ? prof[i - 1][1] + (p[1] - prof[i - 1][1]) * (t - prof[i - 1][0]) / (p[0] - prof[i - 1][0]) : a), null) || 0, Y = yu + (T / 2 - yu) * t; return [XV + (fx - XV) * t, m ? T - Y : Y, zu + (R[R.length - 1][1] - zu) * (rf === 'pagode' ? v : t)]; };
      if (rf === 'schopf') { const zug = [[yu, zu], [-ue, zt]]; [zug, zug.map(p => [T - p[0], p[1]])].reverse().forEach(l => { s += Fl([[XV, ...l[0]], [XV, ...l[1]], [XL, l[1][0], l[1][1] - 0.1], [XL, l[0][0], l[0][1] - 0.1]], un); }); s += Fl([[XV, yu, zu], [XV, T - yu, zu], [XL, T - yu, zu - 0.1], [XL, yu, zu - 0.1]], un); }
      else s += Fl([[XV, -ue, zt], [XV, T + ue, zt], [XL, T, zt + 0.06], [XL, 0, zt + 0.06]], un);
      const N = prof.map(p => p[0]), um = [...N.map(t => pt(t, 0)), ...N.slice(0, -1).reverse().map(t => pt(t, 1))], pu = um.map(p => P(...p)), Mz = (u, v) => { const t = v / 126, z = zu + (R[R.length - 1][1] - zu) * (1 - t); return P(XV + (fx - XV) * (1 - t), T / 2 - u / MHK, z); };
      s += gP(pvF(pu), shade(c, 0.72)) + pvMuster('hg-tile', 'hg-pvw', Mz, um.map(p => [(T / 2 - p[1]) * MHK, (1 - (p[0] - XV) / (fx - XV)) * 126]), 3) + gP(pvF(pu), '#1a1020', gO(0.24));
      if (W) { const k = [0.3, 1].map(t => [pt(t, 0), pt(t, 1)]); s += Fl([k[0][0], [k[0][0][0], T / 2 - 0.6, k[0][0][2] - 0.35], [k[0][0][0], T / 2 + 0.7, k[0][0][2] + 0.1], k[0][1], k[1][0]], '#ffffff', gO(0.92)); }
      const e0 = [XV, yu, zu], e1 = [XV, T - yu, zu]; s += Li([e0, e1], q.rt === 'reet' ? shade(c, 0.66) : rf === 'pagode' ? shade(c, 0.5) : '#aeb8c1', q.rt === 'reet' ? 7 : 4.4) + Li([[XV, yu, zu + 0.04], [XV, T - yu, zu + 0.04]], q.rt === 'reet' ? mix(c, '#ffffff', 0.2) : rf === 'pagode' ? '#d9a441' : '#e3e8ec', 1.8);
      if (rf === 'schopf') s += [[[-ue, zt], [yu, zu]], [[T + ue, zt], [T - yu, zu]]].reverse().map(l => mhOrt(q, M, l, 0.3, br)).join('');
    } else {
      const H = [...hi, ...R.slice().reverse()].filter((p, i, a) => !i || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);
      seg(H).forEach(([p, r]) => { s += Fl([[XV, ...p], [XV, ...r], [XL, r[0], r[1] - 0.12], [XL, p[0], p[1] - 0.12]], un); });
      s += mhOrt(q, M, hi, 0.3, br) + mhOrt(q, M, R, 0.3, br);
    }
  }
  if (th) s += mhStufen(q, M);
  s += pvBild(hdDach(F, hsDach(F)).replace(/<path d="[^"]*a2\.7 2\.7 0 0 0 5\.2 1\.6z"[^>]*>/, '') + bsLuken(F), M.dach, M.md);
  if (!li && !hip && !th) s += mhOrt(q, M, rf === 'schopf' ? [R[0], [R[0][0] + (R[1][0] - R[0][0]) * 0.62, R[0][1] + (R[1][1] - R[0][1]) * 0.62]] : R, 0.24, br);
  return s;
}
// Ortgang: Brett unter der Dachkante, darauf die Ziegelkante, darunter Zierrat. l Punkte [Y, Z] von der Traufe zum First
function mhOrt(q, M, l, h, br) {
  const {P, Fl, Li, XV, K} = M, c = q.rfc, W = q.win; let s = ''; const reet = q.rt === 'reet', o = l.map(p => [XV, p[0], p[1]]), u = l.map(p => [XV, p[0], p[1] - h]);
  s += Fl([...o, ...u.slice().reverse()], reet ? shade(c, 0.78) : shade(br, 0.93), ' stroke="' + shade(br, 0.78) + '" stroke-width=".5"') + Li(o, shade(c, 0.8), 2.2);
  if (hfZierrat(q) && !reet) { let z = ''; l.slice(1).forEach((r, j) => { const p = l[j], n = Math.max(2, Math.round(Math.hypot(r[0] - p[0], r[1] - p[1]) / 0.4)); for (let i = 1; i < n; i++) { const t = i / n, a = P(XV, p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t - h), w = 2.5; z += 'M' + gn(a[0] - w) + ' ' + gn(a[1] - 0.4) + 'a' + w + ' ' + w + ' 0 0 0 ' + 2 * w + ' 0z'; } }); s += gP(z, br, ' stroke="' + shade(br, 0.8) + '" stroke-width=".4"'); }
  if (W) s += Li(o.map(p => [p[0], p[1], p[2] + 0.08]), '#ffffff', 4.4);
  return s;
}
// Treppengiebel an der Seite
function mhStufen(q, M) {
  const {P, Fl, XL, T, b, F} = M, hl = q.win ? '#ffffff' : mix(q.wall, '#ffffff', 0.5), X0 = XL, X1 = XL + 0.62, Z = h => 3.9 + h * 3.42 / 86, st = []; [[0, 21], [0.1, 39], [0.2, 57], [0.3, 75], [0.4, 95]].forEach(([u, h]) => { st.push([u, u === 0.4 ? 0.6 : u + 0.1, h]); }); [75, 57, 39, 21].forEach((h, i) => st.push([0.6 + i * 0.1, 0.7 + i * 0.1, h]));
  const um = [[0, -4]]; st.forEach(([a, z, h]) => um.push([a, h], [z, h])); um.push([1, -4]); const pl = um.map(([u, h]) => P(X0, u * T, Z(h)));
  let s = ''; if (M.li) s += gP(pvF(pl), 'url(#hg-wallS)') + (hsPutz(q) ? '' : pvMuster('hg-wm', 'hg-pvs', (u, v) => P(X0, u / MHK, 3.9 - v / MHK), [[0, 4], [T * MHK * 0.4, -120], [T * MHK * 0.6, -120], [T * MHK, 4]], 1, ' visibility="hidden"') + st.map(([a, z, h], i) => pvMuster('hg-wm', 'hg-pvs' + i, (u, v) => P(X0, u / MHK, 3.9 - v / MHK), [[a * T * MHK, 4], [a * T * MHK, (3.9 - Z(h)) * MHK], [z * T * MHK, (3.9 - Z(h)) * MHK], [z * T * MHK, 4]], 1)).join('') + gP(pvF(pl), '#1a1423', gO(0.14)));
  if (M.li) s += pvBild(q.o('win') ? hsRund(F) : '', M.wand()); return s + st.slice().reverse().map(([a, z, h]) => Fl([[X0 - 0.06, a * T - 0.04, Z(h)], [X0 - 0.06, z * T + 0.04, Z(h)], [X0 - 0.06, z * T + 0.04, Z(h) + 0.1], [X0 - 0.06, a * T - 0.04, Z(h) + 0.1]], shade(hl, 0.86)) + (a < 0.5 ? Fl([[X0, a * T, Z(h)], [X1, a * T, Z(h)], [X1, a * T, Z(h) - 0.72], [X0, a * T, Z(h) - 0.72]], q.wall) + Fl([[X0 - 0.06, a * T - 0.04, Z(h)], [X1, a * T - 0.04, Z(h)], [X1, a * T - 0.04, Z(h) + 0.1], [X0 - 0.06, a * T - 0.04, Z(h) + 0.1]], hl) : '')).join('');
}
// Flachdach: eine dicke Platte über dem zweiten Stock, darauf Gras oder Kies
function mhFlach(q, M) {
  const {P, kasten, XL, XR, T} = M, c = q.rfc, W = q.win, a = XL - 0.45, z = XR + 0.3, zu = 6.32, zo = 6.7; let s = kasten(a, z, -0.45, T + 0.4, zu, zo, c, shade(c, 0.7)) + M.Li([[a, -0.45, zo], [z, -0.45, zo]], mix(c, '#ffffff', 0.35), 2);
  const l = P(a, -0.45, zo), r = P(z, -0.45, zo), n = 6; for (let i = 0; i < n; i++) { const p = [l[0] + (r[0] - l[0]) * i / n, l[1] + (r[1] - l[1]) * (i + 0.5) / n], w = (r[0] - l[0]) / n; if (W) s += gP(gCap(p[0], p[0] + w, p[1] + 1, 5, 19 + i), 'url(#hg-snow)'); else if (q.rt === 'gras') s += gP(gLeaves(p[0] + w / 2, p[1] - 1, w / 2, 2.4, 17, 4 + i, 3.4), q.se === 'autumn' ? '#93a04c' : '#5f9c4a') + gP(gLeaves(p[0] + w / 2, p[1] - 2, w / 2, 2, 7, 9 + i, 3), '#8cc06a'); }
  if (W) s += gP([...Array(16)].map((_, i) => { const x = XL + (XR - XL) * (i + 0.3) / 16, p = P(x, -0.45, zu); return 'M' + gn(p[0]) + ' ' + gn(p[1]) + 'h3.4l-1.7 ' + (7 + (i * 5) % 9) + 'z'; }).join(''), '#dcecf8'); return s;
}
// Ein Giebel mit eigenem kleinen Dach, das ins große Dach läuft. o: E Dachkante von links nach rechts als [X, Z], V vorderer Rand, Y Wand, hin wie weit hinten das große Dach in der Höhe z liegt, x0 x1 Wandecken, zu ze Wand unten und oben, wand rand flache Zeichnungen
function mhGiebel(q, M, o) {
  const {P, Fl, Li, K} = M, c = q.rfc, W = q.win, {E, V, Y, hin, x0, x1, zu, ze} = o, n = E.length; let s = '', id = 'hg-pv' + o.id;
  if (o.sch !== 0) { const l = E.slice(0, (n >> 1) + 1).map(p => [p[0], hin(p[1]) - 0.02, p[1]]); s += Fl([...l, [E[0][0] - (o.x1 - o.x0) * 0.17, hin(E[0][1]), E[0][1]]], '#1a1020', gO(0.2)); }
  const wange = (x, m) => { const h = z => Math.max(Y, hin(z)), z0 = o.zw == null ? zu : o.zw; if ((x - K.KX) * m <= 0) return ''; const l = [[x, Y, z0], [x, Y, ze], [x, h(ze) + 0.1, ze], [x, h((ze + z0) / 2), (ze + z0) / 2], [x, h(z0), z0]]; return Fl(l, shade(q.wall, m > 0 ? 0.74 : 0.9)) + (hsPutz(q) ? '' : pvMuster('hg-wm', id + 'c' + (m > 0 ? 'l' : 'r'), (u, v) => P(x, u / MHK, -v / MHK), l.map(p => [p[1] * MHK, -p[2] * MHK]), 1, gO(0.9)) + Fl(l, '#1a1423', gO(0.16))) + Fl([[x, Y, ze], [x, h(ze) + 0.1, ze], [x, h(ze) + 0.1, ze - 0.2], [x, Y, ze - 0.2]], '#1a1423', gO(0.18)); };
  s += wange(x0, 1) + wange(x1, -1);
  const auf = [], ab = []; for (let i = 1; i < n; i++) { const a = E[i - 1], b = E[i]; (-(b[1] - a[1]) * (K.KX - a[0]) + (b[0] - a[0]) * (K.H - a[1]) > 0 ? auf : ab).push([a, b, i]); }
  ab.forEach(([a, b]) => { s += Fl([[a[0], V, a[1] - 0.04], [b[0], V, b[1] - 0.04], [b[0], Y + 0.02, b[1] - 0.04], [a[0], Y + 0.02, a[1] - 0.04]], mhUnten(q)); });
  s += o.wand;
  let w = 0; auf.forEach(([a, b, i]) => {
    const l = [[a[0], V, a[1]], [b[0], V, b[1]], [b[0], hin(b[1]), b[1]], [a[0], hin(a[1]), a[1]]], ln = Math.hypot(b[0] - a[0], b[1] - a[1]) * MHK / 1.25, t = (u, v) => P(b[0] + (a[0] - b[0]) * v / ln, u / MHK, b[1] + (a[1] - b[1]) * v / ln);
    s += Fl(l, shade(c, 0.78)) + pvMuster('hg-tile', id + i + 'n', (u, v) => t(u, v), [[l[0][1] * MHK, ln], [l[1][1] * MHK, 0], [l[2][1] * MHK, 0], [l[3][1] * MHK, ln]], 3) + Fl(l, '#1a1020', gO(0.17));
    if (W && n > 5) { const o = Math.max(...E.map(p => p[1])), u = Math.min(...E.map(p => p[1])); if (Math.max(a[1], b[1]) > o - (o - u) * 0.62) s += Fl(l, '#ffffff', gO(0.94)); }
    else if (W) s += Fl([l[1], l[2], ...[0.8, 0.6, 0.4, 0.2].map((k, j) => { const h = [0.62, 0.42, 0.66, 0.45][j]; return [b[0] + (a[0] - b[0]) * h, V + (hin(b[1]) - V) * k, b[1] + (a[1] - b[1]) * h]; }), [b[0] + (a[0] - b[0]) * 0.6, V, b[1] + (a[1] - b[1]) * 0.6]], '#ffffff', gO(0.92));
    if (i === 1 || i === n - 1) { const e = i === 1 ? a : b; s += Li([[e[0], V, e[1]], [e[0], hin(e[1]), e[1]]], q.rt === 'reet' ? shade(c, 0.66) : '#cdd5db', o.kl ? 1.4 : q.rt === 'reet' ? 6 : 2.4); }
    const k = i <= n >> 1 ? a : b; if (i === 1 || i === n - 1) s += Li([[k[0], hin(k[1]), k[1]], [(i === 1 ? b : a)[0], hin((i === 1 ? b : a)[1]), (i === 1 ? b : a)[1]]], W ? '#c3d2e0' : shade(c, 0.48), 1.3);
  });
  if (o.hip) { const [l, t, r] = o.hip, pl = [l, t, r]; if (t[1] - l[1] > 0) { const li2 = [l, t, [t[0], hin(t[2]), t[2]], [l[0], hin(l[2]), l[2]]]; if ((l[0] - K.KX) > 0 && o.hipS) { s += Fl(li2, shade(c, 0.78)) + pvMuster('hg-tile', id + 'hs', (u, v) => P(t[0] + (l[0] - t[0]) * v / 60, u / MHK, t[2] + (l[2] - t[2]) * v / 60), li2.map((p, i) => [p[1] * MHK, i === 0 || i === 3 ? 60 : 0]), 2) + Fl(li2, '#1a1020', gO(0.17)) + Li([[l[0], hin(l[2]), l[2]], l], q.rt === 'reet' ? shade(c, 0.66) : '#aeb8c1', 3); } s += Fl(pl, c) + pvMuster('hg-tile', id + 'hf', (u, v) => P(MHX + u / MHK, l[1] + (t[1] - l[1]) * (1 - v / 60), t[2] + (l[2] - t[2]) * v / 60), [[(l[0] - MHX) * MHK, 60], [0, 0], [(r[0] - MHX) * MHK, 60]], 2) + Li([l, t], shade(c, 0.78), 2.6) + Li([t, r], shade(c, 0.66), 2) + (W ? Fl([[t[0] - 0.05, t[1], t[2] + 0.1], [r[0] - 0.5, r[1], r[2] + 0.35], [t[0] + 0.4, l[1], l[2] + 0.2], [t[0], l[1], l[2] + 0.45], [t[0] - 0.5, l[1], l[2] + 0.2], [l[0] + 0.5, l[1], l[2] + 0.35]], '#ffffff') : ''); } }
  const fz = o.first || E[n >> 1], f0 = o.fy == null ? V : o.fy, hz = hin(fz[1]); if (M.li || K.H > fz[1]) s += Li([[fz[0], hz, fz[1] + 0.03], [fz[0], f0, fz[1] + 0.03]], W ? '#c3d2e0' : shade(c, 0.62), o.kl ? 3.4 : 5.4) + Li([[fz[0], hz, fz[1] + 0.03], [fz[0], f0, fz[1] + 0.03]], W ? '#ffffff' : shade(c, 0.96), o.kl ? 2.2 : 3.6);
  return s + o.rand;
}
// Der große Giebel über dem Eingang
function mhQuer(q, M) {
  const {F, P, Q, art, quer, hin, kasten, Li} = M, V = -1.05, Y = -0.6, N = hfQuer(F, Q), mu = d => ({'hg-wm': [(x, y) => [x, y], quer(Y), 2], 'hg-tile': [(x, y) => [x, y], quer(V), 2], 'hg-brt': [(x, y) => [x, y], quer(Y), 2]}), wa = t => pvBild(t, quer(Y), mu()), ohne = q.o('win') ? '' : pvBild(hfRoh(F, M.gie), quer(Y)), W = q.win;
  if (N.flach) { const c = q.rfc, zo = mhZ(N.y), x0 = mhU(Q.x0), x1 = mhU(Q.x1); let s = ''; const k = M.K.KX; if (k < x0) s += M.Fl([[x0, 0, 3.44], [x0, Y, 3.44], [x0, Y, zo], [x0, 0, zo]], shade(q.wall, 0.7)); return s + wa(N.w) + ohne + kasten(x0 - 0.2, x1 + 0.2, Y - 0.25, 0, zo - 0.1, zo + 0.22, c, shade(c, 0.7)) + Li([[x0 - 0.2, Y - 0.25, zo + 0.22], [x1 + 0.2, Y - 0.25, zo + 0.22]], W ? '#ffffff' : mix(c, '#ffffff', 0.35), W ? 4.4 : 1.6); }
  const U = p => [mhU(p[0]), mhZ(p[1])], re = N.E.map(U), lk = re.map(p => [2 * MHX - p[0], p[1]]), hz = N.F && N.F.map(p => [mhU(p[0]), V + p[2] / 12 * (art === 'walm' ? 0.9 : 0.6), mhZ(p[1])]); let E = [...lk, ...re.slice().reverse()]; if (art === 'walm') E = []; else if (art !== 'schopf') E = [...lk, ...re.slice(0, -1).reverse()];
  const o = {E, V, Y, hin, id: 'q', x0: mhU(Q.x0), x1: mhU(Q.x1), zu: 3.44, ze: mhZ(Q.e), wand: wa(N.w) + ohne, rand: pvBild(N.r, quer(V), mu())};
  if (art === 'walm') { o.sch = 0; o.ze = mhZ(Q.e - 30); o.hip = hz; o.hipS = 1; o.first = [hz[1][0], hz[1][2]]; o.fy = hz[1][1]; }
  if (art === 'schopf') { const i = lk.length - 1; o.hip = hz; o.first = [hz[1][0], hz[1][2]]; o.fy = hz[1][1]; E.splice(i + 1, 0, o.first); }
  if (art === 'stufe') { o.V = Y; } return mhGiebel(q, M, o);
}
// Gaube, unter dem Flachdach ein Erker
function mhGaube(q, M, licht) {
  const {P, F, hin, dm, kasten, Fl} = M, w = q.wall, W = q.win;
  if (M.fl) { const f = (x, y) => P(dm + 0.35 + (x - 478) / 36, -0.55, 6.1 - (y - 153) / 36), a = dm + 0.35 - 1.04, z = dm + 0.35 + 1.06; if (licht) return pvBild(hsGLicht(F, ''), f); let g = hsGaube(F, ''); g = g.slice(g.indexOf('<rect')); return kasten(a, z, -0.55, 0, 4.5, 6.1, mix(w, '#ffffff', 0.3), shade(w, 0.68)) + pvBild(g, f); }
  const fe = [['b', mhV(dm), mhY(4.8), 11.4, 13]], Y = 0.55, V = 0.35, k = 1.05, hb = 0.62, us = 0.22, za = 5.4 + hb * k + 0.12, qu = d => (x, y) => P(mhU(x), Y + d, mhZ(y)); if (licht) return pvBild(hfLicht(F, fe), qu(0.03));
  const zu = 3.9 + 0.7, E = [[dm - hb - us, za - (hb + us) * k], [dm, za], [dm + hb + us, za - (hb + us) * k]], pl = [[-hb, zu], [-hb, 5.4], [0, 5.4 + hb * k], [hb, 5.4], [hb, zu]].map(p => [mhV(dm + p[0]), mhY(p[1])]);
  const wa = pvBild(hsPl(pl, mix(w, '#ffffff', 0.08)) + (hsPutz(q) ? '' : hsPl(pl, 'url(#hg-wm)')) + hsPl([pl[1], pl[2], pl[3], [pl[3][0], pl[3][1] + 5], [pl[2][0], pl[2][1] + 6], [pl[1][0], pl[1][1] + 5]], '#1a1423', gO(0.15)) + (q.o('win') ? hfFens : hfRoh)(F, fe), qu(0), {'hg-wm': [(x, y) => [x, y], qu(0), 1]}), br = mhBrett(q), rd = [-1, 1].map(m => Fl([[dm, V, za], [dm + m * (hb + us), V, E[0][1]], [dm + m * (hb + us), V, E[0][1] - 0.24], [dm, V, za - 0.25]], br, ' stroke="' + shade(br, 0.8) + '" stroke-width=".5"')).join('') + M.Li([[E[0][0], V, E[0][1] + 0.03], [dm, V, za + 0.03], [E[2][0], V, E[2][1] + 0.03]], W ? '#ffffff' : mix(q.rfc, '#ffffff', 0.12), W ? 4 : 2.2);
  return mhGiebel(q, M, {E, V, Y, hin, id: 'd', x0: dm - hb, x1: dm + hb, zu, zw: 4.4, ze: 5.4, wand: wa, rand: rd, kl: 1});
}
// Schornstein
function mhKamin(q, M) {
  const {P, Fl, kasten, cx, hin, fl, K} = M, x0 = cx - 0.4, x1 = cx + 0.4, y0 = fl ? 2 : 2.3, y1 = y0 + 0.8, zo = 8.7, zd = y => (fl ? 6.7 : mhAuf(M, y) + 0.02), zv = zd(y0), zh = zd(y1); let s = '';
  if (!fl) s += Fl([[x0 - 0.7, y0 - 0.1, zd(y0 - 0.1)], [x0, y0, zv], [x1, y0, zv], [x1 - 0.3, y0 - 0.6, zd(y0 - 0.6)], [x0 - 0.9, y0 - 0.6, zd(y0 - 0.6)]], '#1a1020', gO(0.2));
  const sei = (x, f) => Fl([[x, y1, zh], [x, y0, zv], [x, y0, zo], [x, y1, zo]], f); if (K.KX < x0) s += sei(x0, '#7d3f34'); if (K.KX > x1) s += sei(x1, '#8f4a3d'); s += Fl([[x0, y0, zv], [x1, y0, zv], [x1, y0, zo], [x0, y0, zo]], 'url(#hg-brick)');
  let f = '', g = ''; for (let z = zo - 0.2, j = 0; z > zv; z -= 0.2, j++) { f += pvZ([P(x0, y0, z), P(x1, y0, z)]); [0.2, 0.6].forEach(u => { const x = x0 + u + (j % 2 ? 0.1 : -0.1); f += pvZ([P(x, y0, z), P(x, y0, z + 0.2)]); }); const X = K.KX < x0 ? x0 : K.KX > x1 ? x1 : null; if (X != null && z > zh) g += pvZ([P(X, y1, z), P(X, y0, z)]); }
  s += gL(f, '#8a4a3e', 0.8) + gL(g, '#5f2d25', 0.8) + kasten(x0 - 0.12, x1 + 0.12, y0 - 0.12, y1 + 0.12, zo, zo + 0.26, '#d5cdc0', '#9b9384') + [0.15, 0.47].map(d => kasten(x0 + d, x0 + d + 0.24, y0 + 0.2, y0 + 0.44, zo + 0.26, zo + 0.6, '#b9614d', '#7d3f34')).join('');
  if (q.win) { const a = P(x0 - 0.12, y0 - 0.12, zo + 0.26), z = P(x1 + 0.12, y0 - 0.12, zo + 0.26), u = P(x0, y0, zv), v = P(x1, y0, zv); s += gP(gCap(a[0], z[0], (a[1] + z[1]) / 2 + 1, 5, 2), '#fff') + gP(gCap(u[0] - 3, v[0] + 3, (u[1] + v[1]) / 2 + 2, 4, 3), '#fff'); } return s;
}
// Höhe des großen Dachs in der Tiefe Y
const mhAuf = (M, Y) => { const R = M.R, y = Y > M.T / 2 ? M.T - Y : Y; for (let i = 1; i < R.length; i++) if (y <= R[i][0]) return R[i - 1][1] + (R[i][1] - R[i - 1][1]) * (y - R[i - 1][0]) / ((R[i][0] - R[i - 1][0]) || 1); return R[R.length - 1][1]; };
// --- Der runde Turm: hfTurm zeichnet ihn von schräg oben, hier wird jeder Ring auf die richtige Höhe zur Kamera gelegt. Weiter oben schaut man unter die Ringe, unten auf sie
// st: 0 Schaft und Fundament, 1 Kehle, 2 Stube, 3 Geländer, 4 Dach, 5 Fahne
function mhTurmK(q, M, st) {
  const {A, K, TX, TY, fl} = M, c = (A.a + A.b) / 2, r = (A.b - A.a) / 2, D = r + (fl ? 9 : 12), hy = A.yk + 3, pr = fl ? () => 1 : hfPro(q.rf), C = K.cam(TX, TY), ro = r + 8.6;
  const R = [y => (y > A.yb - 0.5 ? r + 5 : y > A.yb - 23 ? r + 1.6 : r), y => r + 0.6 + (ro - 1.6 - r) * Math.max(0, Math.min(1, (A.yg + 19 - y) / 15)), () => r - 2, () => ro, y => (fl ? D : y >= hy - 1.5 ? D : D * pr(Math.max(0, Math.min(1, (y - A.ys) / (hy - A.ys))))), () => 0][st];
  const f = (x, y) => { const d = x - c; let Y = y, t = 0; for (let i = 0; i < 5; i++) { t = Math.sqrt(Math.max(0, R(Y) ** 2 - d * d)); Y = y - HFK * t; } return K.pc(C[0] + d / MHK, C[1] - t / MHK, mhZ(Y)); }; f.fein = 1; return f;
}
function mhTurm(q, M) {
  const {F, A, K, TX, TY, fl} = M, C = K.cam(TX, TY), D = ((A.b - A.a) / 2 + (fl ? 9 : 12)) / MHK, zu = mhZ(A.yk + (fl ? 3 : 6)), un = gP(pvF([...Array(40)].map((_, i) => { const w = i * Math.PI / 20; return K.pc(C[0] + D * Math.sin(w), C[1] - D * Math.cos(w), zu); })), mhUnten(q));
  const s = hfTurm(F, Object.assign({}, A, {roh: !q.o('win') && q.o('roof') ? 1 : 0, mk: '~'})).split('~').map((t, i) => (i === 4 ? un : '') + pvBild(fl && i === 4 ? t.replace(/<ellipse[^>]*>/g, '') : t, mhTurmK(q, M, i))).reduce((l, t, i) => (fl && i === 5 ? [...l.slice(0, 4), t, l[4]] : [...l, t]), []).join(''), a = mhRing(M, 52, 1.2, 0.5), z = mhRing(M, 52, 1.2, 2.9);
  return s + (['lebkuchen', 'efeu', 'platte'].includes(q.wm) || !q.o('grass') ? '' : hdRanke(q, a[0] + 2, a[1], z[1], 0.62));
}
// Punkt am Turm: Winkel zur Kamera, Halbmesser, Höhe
const mhRing = (M, w, r, z) => { const C = M.K.cam(M.TX, M.TY), a = w * Math.PI / 180; return M.K.pc(C[0] + r * Math.sin(a), C[1] - r * Math.cos(a), z); };
// --- Eingang: Stufen, Tür, Säulen und der Balkon
const MHB = {x0: 2.7, x1: 7.6, v: -2.05, zb: 3.42, zp: 3.62, m: [2.98, 7.32], y: -1.8};
function mhSaeule(q, M, x, i) {
  const {P, K, kasten} = M, y = MHB.y, k = K.tz(x, y) / 34, W = q.win, a = hfMat(q)[2], p = P(x, y, 0), t = P(x, y, 3.3), zk = a === 'zucker', so = a === 'stab' ? 0.2 : a === 'gitter' ? 0.24 : 0.5; let s = gE(p[0] - 6, p[1], 21 * k, 4.8 * k, '#14222f', gO(0.24)), u;
  if (zk || a === 'gitter') { const h = hpSockel(q, 0, 0, i); s += hbAn(p[0], p[1], h[0], k * 1.1); u = p[1] + h[1] * k * 1.1; } else { s += kasten(x - 0.29, x + 0.29, y - 0.29, y + 0.29, 0, 0.08, W ? '#e3ebf2' : '#c3c8c7', '#8b9194', '#e6e9e8') + kasten(x - 0.2, x + 0.2, y - 0.2, y + 0.2, 0.08, so, '#b2b7b9', '#7f8588', '#e6e9e8'); u = P(x, y, so)[1] - 0.4; if (W) { const l = P(x - 0.29, y - 0.29, 0), r = P(x + 0.29, y - 0.29, 0); s += gP(gCap(l[0] - 2, r[0] + 2, l[1] + 1, 4, 5 + i), '#fff'); } else if (q.o('grass')) { const g = P(x - 0.22, y - 0.3, 0), h = P(x + 0.3, y - 0.27, 0); s += gP(gGras(g[0] - 3, g[1] + 0.6) + gGras(h[0], h[1] + 0.8), q.se === 'autumn' ? '#8f9a48' : '#5da24d'); } }
  // Der Schaft kommt aus hpSaeule, dort ohne den Sockel
  const z = hpSaeule(q, 0, 0, 100, i, i ? 11 : 0, i ? 0 : 11), v = hpSockel(q, 0, 100, i), f = 1.32 * k; return s + '<g transform="matrix(' + gn4(f) + ' 0 0 ' + gn4((u - t[1]) / v[1]) + ' ' + gn(t[0]) + ' ' + gn(t[1]) + ')">' + z.slice(v[0].length) + '</g>';
}
function mhBalkon(q, M) {
  const {P, K, Fl, Li, kasten} = M, {x0, x1, v, zb, zp, m} = MHB, [c, d, a] = hfMat(q), W = q.win, st = ' stroke="' + d + '" stroke-width=".5"', dk = '#1a1423', li = K.KX < x0; let s = '';
  // Untersicht der Platte mit den Fugen der Dielen, daran die Laterne
  s += Fl([[x0, v, zb], [x1, v, zb], [x1, -0.12, zb], [x0, -0.12, zb]], a === 'stab' ? '#7c8795' : '#a39b90') + [-1.6, -1.15, -0.7, -0.25].map(y => Li([[x0, y, zb], [x1, y, zb]], a === 'stab' ? '#5d6775' : '#857d72', 1)).join('') + Fl([[x0, -0.7, zb], [x1, -0.7, zb], [x1, -0.12, zb], [x0, -0.12, zb]], dk, gO(0.2));
  s += hdLat(mhLa(q, M)) + m.map((x, i) => mhSaeule(q, M, x, i)).join('');
  // Balken, Zahnschnitt, Platte
  const bl = mix(c, d, 0.35); s += kasten(x0 + 0.1, x1 - 0.1, v + 0.08, v + 0.42, 3.3, zb, bl, mix(c, d, 0.9)) + (li ? Fl([[x0 + 0.1, -0.12, 3.3], [x0 + 0.1, v + 0.08, 3.3], [x0 + 0.1, v + 0.08, zb], [x0 + 0.1, -0.12, zb]], mix(c, d, 0.9)) : '');
  if (a === 'balu') { let z = ''; for (let x = x0 + 0.2; x < x1 - 0.2; x += 0.17) z += pvF([P(x, v + 0.02, zb), P(x + 0.09, v + 0.02, zb), P(x + 0.09, v + 0.02, zb - 0.06), P(x, v + 0.02, zb - 0.06)]); s += gP(z, c); } else if (a === 'brett') { let z = ''; for (let x = x0 + 0.25; x < x1 - 0.2; x += 0.46) z += pvF([P(x, v + 0.02, zb), P(x + 0.15, v + 0.02, zb), P(x + 0.15, v + 0.02, zb - 0.1), P(x, v + 0.02, zb - 0.1)]); s += gP(z, d); }
  const gel = (A, B, n) => { const at = t => { const X = A[0] + (B[0] - A[0]) * t, Y = A[1] + (B[1] - A[1]) * t, p = P(X, Y, zp); return [p[0], p[1], K.tz(X, Y) / 34]; }; if (a !== 'balu') return hfGel(q, t => { const p = at(t); return [p[0], p[1], 1]; }, a === 'kreuz' ? n >> 2 << 1 : a === 'brett' ? n * 0.75 | 0 : n, 26); let z = ''; for (let i = 1; i < n; i++) { const X = A[0] + (B[0] - A[0]) * i / n, Y = A[1] + (B[1] - A[1]) * i / n; z += balu(P(X, Y, zp), P(X, Y, zp + 0.72), K.tz(X, Y) * 0.048); } return gP(z, c, st) + Fl([[...A, zp + 0.7], [...B, zp + 0.7], [...B, zp + 0.8], [...A, zp + 0.8]], c, st) + (W ? Li([[...A, zp + 0.84], [...B, zp + 0.84]], '#ffffff', 2.6) : ''); };
  const pfo = (x, y) => { const p = P(x, y, zp + 1), b = a === 'stab' ? 0.035 : 0.07; return kasten(x - b, x + b, y - b, y + b, zp, zp + 0.9, c, d) + (a === 'stab' ? '' : gC(p[0], p[1], K.tz(x, y) * 0.085, a === 'zucker' ? '#e8495c' : c, st)) + (W ? gE(p[0], p[1] - 2.4, 3, 1.4, '#fff') : ''); };
  const e = 0.08, ha = q.rf === 'flach' ? -0.05 : -0.35; s += gel([x1 - e, ha], [x1 - e, v + e], 8) + (li ? Fl([[x0, -0.12, zb], [x0, v, zb], [x0, v, zp], [x0, -0.12, zp]], mix(c, d, 0.8)) : '') + Fl([[x0, v, zb], [x1, v, zb], [x1, v, zp], [x0, v, zp]], c, st) + Fl([[x0, v, zb], [x1, v, zb], [x1, v, zb + 0.05], [x0, v, zb + 0.05]], d);
  s += gel([x0 + e, ha], [x0 + e, v + e], 8) + gel([x0 + e, v + e], [x1 - e, v + e], 24) + pfo(x1 - e, v + e) + pfo(x0 + e, v + e);
  if (W) { const l = P(x0, v, zp), r = P(x1, v, zp); s += gP(gCap(l[0], (l[0] + r[0]) / 2, (l[1] * 3 + r[1]) / 4 + 1, 3.4, 5) + gCap((l[0] + r[0]) / 2, r[0], (l[1] + r[1] * 3) / 4 + 1, 3.4, 6), '#fff') + gP([0.03, 0.1, 0.18, 0.3, 0.44, 0.55, 0.7, 0.8, 0.9, 0.97].map((t, i) => { const p = P(x0 + (x1 - x0) * t, v, zb); return 'M' + gn(p[0]) + ' ' + gn(p[1]) + 'h3l-1.500 ' + (5 + (i * 5) % 7) + 'z'; }).join(''), '#dcecf8'); }
  return s;
}
// Baluster von unten p nach oben u, w halbe Breite
function balu(p, u, w) { const h = p[1] - u[1], x = p[0], y = v => gn(p[1] - h * v), l = m => gn(x + m * w); return 'M' + l(-0.8) + ' ' + y(0) + 'V' + y(0.16) + 'Q' + l(-2.1) + ' ' + y(0.34) + ' ' + l(-0.8) + ' ' + y(0.62) + 'V' + y(1) + 'H' + l(0.8) + 'V' + y(0.62) + 'Q' + l(2.1) + ' ' + y(0.34) + ' ' + l(0.8) + ' ' + y(0.16) + 'V' + y(0) + 'Z'; }
const mhLa = (q, M) => { const p = M.P(MHX - 0.1, -1, MHB.zb); return Object.assign({}, q, {G: Object.assign({}, q.G, {la: [[p[0], p[1] + 14]], laF: 1})}); };
// Die Tür sitzt ein Stück in der Wand
function mhTuer(q, M) {
  const {P, vorn, F} = M, N = 0.16, g = q.dcc, dy = 3, v = (x, y) => vorn(-0.03)(x, y + dy), h = (x, y) => vorn(N)(x, y + dy), k = shade(q.wall, 0.66);
  if (q.ds !== 'bogen') return pvBild(hsTuer(F, k).replace(/fill="(?!none)[^"]*"/g, 'fill="' + k + '"').replace(/stroke="[^"]*"/g, 'stroke="' + k + '"'), (x, y) => P(mhU(x), 0.1, mhZ(y + dy))) + pvBild(hsTuer(F, g), v);
  const O = 'M390.4 322V280a19.6 19.6 0 0 1 39.2 0V322Z', id = 'hg-mht'; return pvBild(gP('M386 322V279a24 24 0 0 1 48 0V322Z', '#fffdf8', ' stroke="' + k + '" stroke-width="1"') + '<clipPath id="' + id + '">' + gP(O, '#000') + '</clipPath>', v) + '<g clip-path="url(#' + id + ')">' + pvBild(gP(O, shade(q.wall, 0.7)), v) + M.Fl([[MHX - 0.8, -0.03, 0.6], [MHX + 0.8, -0.03, 0.6], [MHX + 0.8, N, 0.6], [MHX - 0.8, N, 0.6]], '#d5d8d8') + pvBild(gP(O, g) + gL('M397.4 266V322M404 261.4V322M410 260.4V322M416 261.4V322M422.6 266V322', shade(g, 0.74), 1) + gP('M390.4 322V280a19.6 19.6 0 0 1 39.2 0h-3.4a16.8 16.8 0 0 0-33 0V322Z', '#1a1423', gO(0.2)) + gC(410, 277, 7.4, 'url(#hg-glass)', ' stroke="' + shade(g, 0.62) + '" stroke-width="2"') + gL('M410 270v14M403 277h14', shade(g, 0.62), 1.4) + gC(424, 299, 2.5, '#f0c04c') + gC(423.4, 298.4, 0.9, '#fff', gO(0.9)), h) + '</g>';
}
const mhKranz = () => gC(410, 296, 8.2, 'none', ' stroke="#2f7d46" stroke-width="5"') + gC(410, 296, 8.2, 'none', ' stroke="#58a868" stroke-width="2" stroke-dasharray="2.4 2.8"') + ['404 290', '416.6 292', '403 300', '414.6 302.6'].map(p => gL('M' + p + 'h.01', '#d62f36', 2.6)).join('') + gP('M410 304l-6 5 1.6-6zM410 304l6 5-1.6-6z', '#d62f36') + gC(410, 303.6, 2, '#b3222a');
function mhEingang(q, M) {
  const {P, Fl, K, kasten, XL, XR} = M, W = q.win, wa = q.o('walls'), li = K.KX < 0, B = MHB, dk = '#1a1423'; let s = '';
  s += B.m.map(x => Fl([[x - 0.27, -2.05, 0], [x + 0.27, -2.05, 0], [x - 0.41, -0.15, 0], [x - 0.95, -0.15, 0]], '#14222f', gO(0.2))).join('');
  if (wa) { // Schatten von Balkon und Säulen auf der Wand: die Sonne steht rechts vorn
    const Y = -0.01, zu = B.zb + B.v * 0.6, a = B.x0 + B.v * 0.35, z = B.x1 + B.v * 0.35; let d = pvF([P(a, Y, zu), P(z, Y, zu), P(B.x1, Y, 3.5), P(B.x0, Y, 3.5)]); B.m.forEach(x => { const m = x + B.y * 0.35; d += pvF([P(m - 0.13, Y, 0.5), P(m + 0.13, Y, 0.5), P(m + 0.13, Y, zu), P(m - 0.13, Y, zu)]); }); s += gP(d, dk, gO(0.14));
  }
  s += kasten(4.2, 6.1, -0.95, -0.15, 0, 0.27, BET[0], '#858b8e', W ? '#ffffff' : BET[2]) + kasten(4.37, 5.93, -0.5, -0.05, 0.27, 0.58, BET[0], '#858b8e', W ? '#ffffff' : '#e6e9e8') + mhTuer(q, M); if (W) s += pvBild(mhKranz(), M.vorn(-0.08));
  if (wa && q.o('grass') && q.wm !== 'platte') s += hdBusch(q, [[0.35, 1], [0.95, 0.8], [2.2, 1.05], [6.6, 0.8], [7.5, 0.9], [8.6, 0.95], ...(M.tu ? [[9.6, 0.8]] : [[9.7, 0.9], [10.2, 0.7]])].map(([x, z]) => { const X = x < 3 ? x + XL * (1 - x / 3) : x > 8 ? x + (XR - 10.6) * 0.7 : x, p = P(X, -0.42, 0); return [p[0], 7.4 * z * K.tz(X, -0.42) / 32, p[1]]; }));
  if (wa && !M.tu && !['lebkuchen', 'efeu', 'platte'].includes(q.wm)) { const a = P(XR, 0, 0.5), z = P(XR, 0, 3); s += hdRanke(q, a[0], a[1], z[1]); }
  return s + mhBalkon(q, M);
}
// --- Fenster: Läden und Rahmen vorn, Scheibe und Sprossen ein Stück dahinter
function mhFenster(q, M) {
  const {F, G, P, wand, li, XL, vorn} = M, sp = q.fe === 'sprosse', o = HSW[q.fe] || {f: 'M-2 238H48V290H-2Z', g: 'M2 242H44V286H2Z'}; let s = '';
  if (li) s += pvBild((q.o('roof') && hsGie(q) && q.rf !== 'treppe' ? hsRund(F) : '') + hsSeit(F, sp ? hsSpS(q) : hsFen(F, true) + hsBank(F, true)), wand());
  // Die flache Zeichnung wird an der ersten Scheibe geteilt: davor der Rahmen, dahinter liegt alles tiefer und ist vom Loch in der Wand begrenzt
  G.vf.forEach((f, i) => {
    const an = t => hsAn(f, t), id = 'hg-mhf' + i, rk = o.dk || '#fffdf8', in1 = sp ? gR(2, 242, 42, 44, 'url(#hg-glass)') + gP('M2 242h12q-1 17-12 24zM44 242h-12q1 17 12 24z', '#fff7e4', gO(0.92)) + gP('M24 242h12L14 286H4z', '#fff', gO(0.26)) + gL('M23 242v44M2 262h42', rk, 2.6) + gR(2, 242, 42, 5, '#1a1423', gO(0.16)) : hsFen(Object.assign({}, F), 0).replace(/^<path[^>]*>/, '') + gL(o.g, '#1a1423', 2.4, gO(0.16)), ra = gP(o.f, rk, ' stroke="' + (o.dk ? '#252b36' : shade(q.wall, 0.66)) + '" stroke-width="1"');
    const git = o.git ? gL('M-4 277H50M-4 301.500H50' + [...Array(10)].map((_, i) => 'M' + gn(-2.5 + i * 5.660) + ' 277V301.5').join(''), '#39414f', 1.3) : '', bank = sp ? gR(-5, 289, 56, 4.4, '#e3dccd', ' rx="1.4"') + gR(-5, 292.4, 56, 1.4, '#000', gO(0.14)) : hsBank(F);
    s += pvBild(an(gP(o.f, shade(q.wall, 0.62))), vorn(0.03)) + pvBild(an((f.ld === 0 ? '' : hsLad(q, sp ? 49 : o.h)) + ra + '<clipPath id="' + id + '">' + gP(o.g, '#000') + '</clipPath>' + gP(o.g, shade(q.wall, 0.7))), vorn(-0.05)) + '<g clip-path="url(#' + id + ')">' + pvBild(an(in1), vorn(0.05)) + '</g>' + pvBild(an(git + bank + (q.win && !(q.o('boxes') && f.bk !== 0) && !o.git ? gSnow(-5, 51, 290, 4.4, i * 7 + 3) : '') + (f.z === 0 || q.wm === 'putz' && sp ? '' : hdGesims(F))), vorn(-0.07));
  });
  if (q.o('roof')) s += pvBild(hfFenT(F, M.gie, 1.4), M.quer(-0.58)) + pvBild(hfFens(F, M.gie), M.quer(-0.62)); return s;
}
// Blumenkästen vor den Fenstern, einer am Turm
function mhKaesten(q, M) {
  const {F, G, vorn, kasten} = M; let s = ''; G.vf.forEach((f, i) => { if (f.bk === 0) return; const k = f.kx || 1, a = mhU(f.x - 26 * k), z = mhU(f.x + 26 * k), y = f.y - 264 * (f.ky || 1), zu = mhZ(y + 302 * (f.ky || 1)); s += kasten(a, z, -0.34, -0.05, zu, zu + 0.34 * (f.ky || 1), '#9a6238', '#6b4020', '#5f4027') + pvBild(GPART0.boxes(Object.assign({}, F, {G: Object.assign({}, G, {vf: i ? [Object.assign({}, f)] : [f], bk: null})})), vorn(-0.34)); });
  if (M.tu) s += pvBild(GPART0.boxes(Object.assign({}, F, {G: Object.assign({}, G, {vf: [{x: (M.A.a + M.A.b) / 2, y: 268, kx: 0.6, ky: 0.78}]})})), (x, y) => M.K.pc(M.K.cam(M.TX, M.TY)[0] + (x - (M.A.a + M.A.b) / 2) / MHK, M.K.cam(M.TX, M.TY)[1] - 1.45, mhZ(y)));
  return s;
}
// Lichterkette an der Traufe und vorn am Balkon: Drähte und Birnen im Bild
function mhKette(M) {
  const {P, XL, tu, TX, XR, fl, q} = M, da = q.o('door'), L = [], Y = -0.52, z = fl ? 6.3 : 3.5, st = [[XL - 0.4, MHB.x0 - (da && !fl ? 0 : -9), Y, z], ...(da && !fl ? [[MHB.x0, MHB.x1, MHB.v - 0.03, 3.42], [MHB.x1 + (M.K.th ? 0.8 : 0.1), tu ? TX - 1.2 : XR + 0.3, Y, z]] : [[MHX + 0, tu ? TX - 1.2 : XR + 0.3, Y, z]])], W = []; if (!(da && !fl)) { st.length = 1; st[0][1] = tu ? TX - 1.2 : XR + 0.3; }
  st.forEach(([a, e, y, h]) => { const n = Math.max(1, Math.round((e - a) / 1.3)), w = (e - a) / n; for (let i = 0; i < n; i++) { const p = P(a + i * w, y, h), r = P(a + (i + 1) * w, y, h), m = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2 + 14]; W.push('M' + pvS(p) + 'Q' + pvS(m) + ' ' + pvS(r)); [0.2, 0.5, 0.8].forEach(t => { if (w > 0.8 || t === 0.5) L.push([0, 1].map(j => (1 - t) * (1 - t) * p[j] + 2 * t * (1 - t) * m[j] + t * t * r[j])); }); } }); return [W.join(''), L];
}
// Solarzellen: auf der Schräge, am Flachdach auf Gestellen
function mhGest(M) { const L = [], c = M.q.o('chim') ? [M.cx - 0.75, M.cx + 0.6] : [M.cx, M.cx], z = M.tu ? M.TX - 1.5 : M.XR; [[M.XL + 0.1, c[0]], [c[1], mhU(M.Q.x0) - 0.1], [mhU(M.Q.x1) + (M.li ? 0.9 : 0.4), z]].forEach(([a, e]) => { const n = Math.floor((e - a) / 1.28); for (let i = 0; i < n; i++) L.push(mhV(a + (e - a - n * 1.28) / 2 + i * 1.28 + 0.25)); }); return L; }
const mhSolar = (q, M) => (!M.roof ? '' : pvBild(M.fl ? soGest(M.F, mhGest(M), 119, 1) : soBild(M.F), M.fl ? (x, y) => M.P(mhU(x), 1.2, 6.7 + (119 - y) / MHK) : M.dach));
// --- Das Haus fürs Spiel: q.G in den Maßen des Bildes für alles, was sich daran ausrichtet, und G.zeig und G.licht mit den Zeichnungen
HF.mitte = {n: 'Giebel in der Mitte', geo: q => {
  let M0 = null; const M = () => M0 || (M0 = mhNeu(q)), m = M(), {P, K, XL, XR, T, TX, fl, tu, dm} = m, box = l => { const p = l.map(a => P(...a)), x = p.map(a => a[0]), y = p.map(a => a[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)].map(v => +gn(v)); }, A = P(XL, 0, 0), Z = P(XR, 0, 0), d = Math.max(6, A[0] - P(XL, T, 0)[0]), mitte = r => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];
  const e = P(MHX, 0, 3.906)[1], f = P(MHX, T / 2, fl ? 6.7 : 7.5)[1], b = hbNeu({x0: A[0], x1: Z[0], d, e, f, o: 14, or: 10}), tz = (X, Y) => K.tz(X, Y || 0) / MHK, vf = m.G.vf.map(w => { const X = mhU(w.x), p = P(X, -0.05, mhZ(w.y)); return Object.assign({}, w, {x: p[0], y: p[1], kx: (w.kx || 1) * tz(X), ky: (w.ky || 1) * tz(X)}); });
  const k0 = P(m.cx - 0.52, 2.2, 8.96), k1 = P(m.cx + 0.52, 2.2, 8.96), kk = (k1[0] - k0[0]) / 42, tb = [mhRing(m, -90, 1.75, 0)[0], mhRing(m, 0, 0, 11.7)[1], mhRing(m, 90, 1.75, 0)[0], mhRing(m, 0, 1.4, 0)[1]], sa = MHB.m.map(x => P(x, MHB.y, 0)[0]), tr = box([[2.7, -2.05, 0], [7.6, -2.05, 0], [2.7, -2.05, 4.6], [7.6, -2.05, 4.6]]), ga = fl ? box([[dm - 0.7, -0.55, 4.4], [dm + 1.4, -0.55, 6.3]]) : box([[dm - 0.9, 0.35, 4.4], [dm + 0.9, 0.35, 6.3], [dm, 2, 6.2]]), gv = P(MHX, -0.6, 5.96), so = (() => { const F = m.F, u = l => { const q0 = l.map(p => m.dach(...p)); return [Math.min(...q0.map(p => p[0])), Math.min(...q0.map(p => p[1])), Math.max(...q0.map(p => p[0])), Math.max(...q0.map(p => p[1]))]; }; if (!q.o('roof')) return null; if (fl) { const g = mhGest(m).flatMap(x => [P(mhU(x), 1.2, 6.7), P(mhU(x + 38), 1.2, 7.4)]); return g.length ? [Math.min(...g.map(p => p[0])), Math.min(...g.map(p => p[1])), Math.max(...g.map(p => p[0])), Math.max(...g.map(p => p[1]))] : null; } const s = soMass(F), L = soFeld(F); return L.length ? u(L.flatMap(l => [[l[0] + s.k * l[2], s.y0 + s.H * l[2]], [l[0] + l[1] * s.w + s.k * l[3], s.y0 + s.H * l[3]], [l[0] + s.k * l[3], s.y0 + s.H * l[3]]])) : null; })();
  const Bx = {fund: box([[XL - 0.2, -0.2, 0], [XR, -0.2, 0.5], [XL - 0.2, T, 0], [XR, -0.2, 0]]), walls: box([[XL, 0, 0.5], [XR, 0, 0.5], [XL, T, 0.5], [XL, 0, 3.9], [XR, 0, 3.9], [XL, T / 2, fl ? 6.3 : 7.2]]), roof: box([[XL - 0.45, -0.45, fl ? 6.3 : 3.5], [XR, -0.45, 3.6], [XL - 0.4, T / 2, 7.6], [XR, T / 2, 7.6], [XL - 0.45, T + 0.4, 3.6], [MHX, -1, 3.6]]), door: tr, dormer: ga, chim: box([[m.cx - 0.52, 2.2, 9.3], [m.cx + 0.52, 2.2, 6.4]]), tower: tb.map(v => +gn(v)), lights: box([[XL - 0.4, -0.5, 3.6], [MHB.x0, -2, 3.1], [tu ? TX - 1.2 : XR, -0.5, 3.6]])};
  if (so) Bx.solar = so.map(v => +gn(v)); const wi = vf.filter(w => w.y > 220); Bx.win = [Math.min(...wi.map(w => w.x - 37 * w.kx)), Math.min(...wi.map(w => w.y - 26 * w.ky)), Math.max(...wi.map(w => w.x + 30 * w.kx)), Math.max(...wi.map(w => w.y + 30 * w.ky))].map(v => +gn(v)); Bx.boxes = [Bx.win[0] + 11, wi[0].y + 16, Bx.win[2], wi[0].y + 40].map(v => +gn(v));
  const pin = {}; Object.keys(Bx).forEach(i => { pin[i] = mitte(Bx[i]).map(v => +gn(v)); }); pin.win = [vf[0].x, vf[0].y - 8]; pin.boxes = [vf[0].x, vf[0].y + 30]; const tt = P(MHX, 0, 1.6); pin.door = [tt[0], tt[1]]; pin.roof = P(MHX + 2.6, 1.5, 5.6); pin.tower = mhRing(m, 0, 1.2, 5.2); pin.walls = P(8.6, 0, 2.2);
  const te = {fund: () => mhFund(q, M()), walls: () => mhWand(q, M()), roof: () => mhDach(q, M()) + mhQuer(q, M()), win: () => mhFenster(q, M()), tower: () => mhTurm(q, M()), door: () => mhEingang(q, M()), boxes: () => mhKaesten(q, M()), solar: () => mhSolar(q, M()), chim: () => mhKamin(q, M()), dormer: () => mhGaube(q, M()), lights: () => { const k = mhKette(M()); return gL(k[0], '#374151', 1.3) + mhBirnen(k[1]); }};
  const tl = {roof: () => pvBild(bsLuken(m.F, true), m.dach), win: () => pvBild(hsLicht(Object.assign({}, m.F, m.li ? {} : {G: Object.assign({}, m.G, {sf: [], gf: 0})})), m.li ? m.wand(0.05, 0.03) : m.vorn(0.05)) + (q.o('roof') ? pvBild(hfLicht(m.F, m.gie), m.quer(-0.62)) : ''), tower: () => hfTuFe(m.F, m.A).map((f, i) => pvBild(hfLicht(m.F, [f]), mhTurmK(q, m, i < 2 ? 0 : 2))).join(''), dormer: () => mhGaube(q, m, true), door: () => pvBild(q.ds === 'bogen' ? GLIT0.door(m.F) : hsTLicht(m.F), (x, y) => m.vorn(q.ds === 'bogen' ? 0.16 : -0.03)(x, y + 3)) + hdLatL(mhLa(q, m))};
  // Dachkante und Fuß des Hauses für Stücke, die man aufstellt
  const hip = ['walm', 'schopf', 'pagode'].includes(q.rf), f0 = P(XL + (fl ? 0.3 : hip ? 3 : 0.2), fl ? -0.45 : T / 2, fl ? 6.72 : 7.52), f1 = P(XR - (hip ? 3 : 0.3), fl ? -0.45 : T / 2, fl ? 6.72 : 7.52), u0 = P(XL - 0.15, -0.2, 0), u1 = P(XR + 0.1, -0.2, 0), u2 = P(XL - 0.15, T, 0), ger = (a, e) => x => a[1] + (e[1] - a[1]) * (x - a[0]) / (e[0] - a[0]);
  const vpr = {a: f0[0], b: f1[0], y: f0[1], nei: x => ger(f0, f1)(x) - f0[1]}, fuss = x => (x < u0[0] && u0[0] - u2[0] > 4 ? ger(u2, u0)(Math.max(x, u2[0])) : ger(u0, u1)(x)) + 2;
  return {b, vpr, fuss, mi: P(MHX, 0, 0)[0], ruhig: 1, vf, vo: [], sf: [], gf: [gv[0], gv[1], 1], ch: [k0[0] - 449 * kk, k0[1] - 65 * kk, kk], ga: [0, 0, 1], gaB: ga, lu: 0, pf: sa, vs: {m: sa, r: tr, t: [tr[0], tr[2]], v: [tr[0], tr[2]], y: P(3, MHB.y, 0)[1], yv: P(3, -2, 3.6)[1]}, xr: tu ? tb[0] + 14 : 0, sol: {}, tuT: [tb[0], 900, 0, 300], frei: () => [], lk: [b.x0 - 12, tu ? tb[0] + 14 : b.x1 + 8, P(XL, -0.5, 3.5)[1]], birnen: () => mhKette(M())[1], lei: P(1.6, 0, 0)[0], bu: [], ra: 0, la: [], laF: 1, tuB: [tb[0], 14, tb[2], tb[3]], tuP: pin.tower, kl: K.th ? 330 : 358, box: Bx, pin, zeig: te, licht: tl, kam: K, stadtG: () => mhStadt(q), tuerB: (x, y) => m.vorn(-0.03)(x, y + 3), kf: tu ? null : vf[1], kfB: tu ? null : v => { const w = m.G.vf[1]; return (x, y) => m.vorn(v)(w.x + (x - 23) * (w.kx || 1), w.y + (y - 264) * (w.ky || 1)); }, ver: {scope: 74 + 5 * q.gs.r, lamp: K.th ? 40 : 27, flowers: 26}};
}};
const mhBirnen = L => L.map((b, i) => gR(b[0] - 1.6, b[1] - 1.4, 3.2, 2.8, '#374151', ' rx=".6"') + gE(b[0], b[1] + 3.6, 2.7, 3.7, LBC[i % LBC.length], ' stroke="#fff" stroke-width=".5" stroke-opacity=".7"') + gE(b[0] - 0.8, b[1] + 2.4, 0.7, 1.1, '#fff', gO(0.8))).join('');
// Ausschnitte und Muster heißen nach ihrem Inhalt. Beim Wechsel des Blicks greift das neue Bild so nie auf einen Ausschnitt des alten zurück
const mhEigen = t => { if (!/id="hg-(?:mh|pv)/.test(t)) return t; let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return t.replace(/((?:id="|url\(#|href="#)hg-(?:mh|pv)[\w-]*)/g, '$1_' + h.toString(36)); };
const GPART0 = {boxes: GPART.boxes}, GLIT0 = {door: GLIT.door};
['fund', 'walls', 'roof', 'win', 'tower', 'door', 'boxes', 'solar', 'chim', 'dormer', 'lights'].forEach(id => { const g = GPART[id], l = GLIT[id]; GPART[id] = q => (q.G.zeig && q.G.zeig[id] ? mhEigen(q.G.zeig[id]()) : g(q)); if (l) GLIT[id] = q => (q.G.licht && q.G.licht[id] ? mhEigen(q.G.licht[id]()) : l(q)); });
