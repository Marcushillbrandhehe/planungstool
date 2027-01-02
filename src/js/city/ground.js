// --- Natürlicher Boden: Wiese mit Flecken, Gräsern und Blumen, Gehwege von den Häusern zur Straße, Hecken und Vorgärten.
// Alles entsteht aus der Karte und steht nirgends im Spielstand. Baut man auf ein Feld, verschwindet dort das Grün
const boRampen = () => Object.keys(stBoard().u || {}).filter(k => uRampe(...k.split(',').map(Number)));
function boWiese(q) {
  const M = STN * 100, r = gRnd(53), W = q.win, g = q.c.gr, ra = boRampen().map(k => k.split(',').map(z => +z * 100 + 50)), T = [['', mix(g, '#ffffff', W ? 0.5 : 0.16)], ['', mix(g, W ? '#c9d9e6' : '#5f9c4a', W ? 0.4 : 0.14)], ['', mix(g, W ? '#dfeaf2' : q.se === 'autumn' ? '#cf9a4a' : '#dcd873', W ? 0.5 : 0.17)]];
  const fleck = (x, y, R) => { const n = 9, P = Array.from({length: n}, (_, i) => { const a = i / n * Math.PI * 2, z = R * (0.62 + 0.5 * r()); return [Math.max(0, Math.min(M, x + Math.cos(a) * z * 1.25)), Math.max(0, Math.min(M, y + Math.sin(a) * z))]; }), m = (a, b) => sP((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); return 'M' + m(P[n - 1], P[0]) + P.map((p, i) => 'Q' + sP(...p) + ' ' + m(p, P[(i + 1) % n])).join('') + 'Z'; };
  const nah = (x, y, d) => ra.some(p => Math.hypot(p[0] - x, p[1] - y) < d); let s = '', gras = '', hell = '';
  const n = Math.round(STN * STN * (STN > 20 ? 0.42 : 0.62)); for (let i = 0; i < n; i++) { const x = r() * M, y = r() * M, R = 42 + r() * 74, d = fleck(x, y, R); if (!nah(x, y, R * 1.5 + 70)) T[i % 3][0] += d; } s += T.map(t => gP(t[0], t[1], gO(0.6))).join('');
  // Grasbüschel, Blumen und im Herbst Laub, meist in kleinen Gruppen
  const B = (W ? ['#c4d6e3', '#ffffff'] : {spring: ['#fff3b0', '#ffffff', '#f7b3cb', '#c9b6f2'], summer: ['#ffe27a', '#ffffff', '#f2859d'], autumn: ['#d9813a', '#c65b32', '#efc15a']}[q.se]).map(c => [c, '']), f = STN > 20 ? 2.2 : 3.4;
  for (let i = 0; i < STN * STN * f; i++) { const x = 12 + r() * (M - 24), y = 12 + r() * (M - 24), X = stX(x, y), Y = stY(x, y), d = 'M' + gn(X) + ' ' + gn(Y) + 'l-.9-2M' + gn(X + 1) + ' ' + gn(Y) + 'v-2.6M' + gn(X + 2) + ' ' + gn(Y) + 'l.9-2'; if (W && i % 3) continue; if (i % 4) gras += d; else hell += d; }
  for (let i = 0; i < STN * STN * (STN > 20 ? 0.3 : 0.5); i++) { const x = 20 + r() * (M - 40), y = 20 + r() * (M - 40), b = B[Math.floor(r() * B.length)]; for (let k = 0; k < 5; k++) b[1] += 'M' + sP(x + (r() - 0.5) * 40, y + (r() - 0.5) * 40) + 'h.01'; }
  return s + gL(gras, mix(g, W ? '#8fa9bd' : '#3f7a3c', 0.42), 0.6, gO(0.75)) + gL(hell, mix(g, W ? '#ffffff' : '#e7f2a8', 0.5), 0.6, gO(0.8)) + B.map(b => gL(b[1], b[0], W ? 1 : 1.25, gO(0.95))).join('');
}
// Wo liegt die Tür, in Einheiten entlang der Vorderseite?
const boTuer = (id, it) => ({hof: 112, efh: 45, reihe: 86, wg: 99, alt: 50, hoch: 50, film: 42, cafe: 53, baeck: 57, garten: 71, see: 166, markt: 56, postamt: 32})[id] || it.w * 50;
// Viele kleine Sträucher auf einmal, als Punkte in wenigen Pfaden. nr: dann blühen sie
function boBusch(K, L, s, nr) {
  const c = {spring: ['#5fa45c', '#7cbd6f'], summer: ['#3f8a4a', '#5aa35a'], autumn: ['#c1662c', '#dc8a3a'], winter: ['#8aa0b1', '#dce7ef']}[K.q.se], f = ['#f3a5bd', '#ffd84d', '#ffffff', '#c98fe0', '#f2785f'], D = ['', '', ''], B = {}, pu = (x, y) => 'M' + gn(x) + ' ' + gn(y) + 'h.01';
  L.forEach((p, i) => { const X = stX(...p), Y = stY(...p); D[0] += pu(X + 0.5, Y); D[1] += pu(X - 2.2 * s, Y - 2 * s) + pu(X + 2 * s, Y - 1.9 * s); D[2] += pu(X, Y - 3.2 * s); if (nr != null && !K.W) { const k = f[(i + nr) % 5]; B[k] = (B[k] || '') + pu(X - 1.8 * s, Y - 3 * s) + pu(X + 1.2 * s, Y - 4 * s) + pu(X + 2.6 * s, Y - 2 * s); } });
  return gL(D[0], '#1d2a20', gn(7 * s), gO(0.14)) + gL(D[1], c[0], gn(5.2 * s)) + gL(D[2], c[1], gn(5.8 * s)) + Object.entries(B).map(([k, d]) => gL(d, k, 1.5)).join('');
}
let boMerk = ['', null];
function boPlan(skip) { // {W: Wege als Punktlisten, G: Grünstreifen}
  const B = stBoard(), key = JSON.stringify([STN, skip, B.p.map(e => e.slice(0, 4)), B.t, B.u, B.b]); if (boMerk[0] === key) return boMerk[1];
  const H = B.p.filter((e, i) => i !== skip), occ = stOcc(H), ra = new Set(); boRampen().forEach(k => { const [x, y] = k.split(',').map(Number); STDI.forEach(d => { if (stU(x + d[0], y + d[1]) === 'u') ra.add((x + d[0]) + ',' + (y + d[1])); }); });
  const innen = (x, y) => x >= 0 && y >= 0 && x < STN && y < STN, frei = (x, y) => innen(x, y) && !occ[x + ',' + y] && !stAt(x, y) && stU(x, y) !== 'h' && !brAt(x, y) && !ra.has(x + ',' + y), str = (x, y) => innen(x, y) && !!stRd(stAt(x, y)) && !stGleis(stAt(x, y)) && !brAt(x, y);
  const wegK = {}, W = [], G = [], voll = {}, tor = {};
  // Seite i des Hauses, Stelle a darauf, d Abstand nach außen
  const P = (o, i, a, d) => (i === 3 ? [o.x0 + a, o.y1 + d] : i === 2 ? [o.x1 + d, o.y0 + a] : i === 1 ? [o.x0 + a, o.y0 - d] : [o.x0 - d, o.y0 + a]), F = p => [Math.floor(p[0] / 100), Math.floor(p[1] / 100)];
  const L = H.map((e, nr) => { const it = stIt(e[0]), [w, h] = stWh(it, e[3]), f = e[3] & 1; return {e, it, nr, x0: e[1] * 100, y0: e[2] * 100, x1: (e[1] + w) * 100, y1: (e[2] + h) * 100, w, h, vo: f ? 2 : 3}; });
  L.forEach(o => {
    const id = o.e[0].split(':')[0], t = boTuer(id === 'nb' ? 'hof' : id, o.it), A = id === 'bahn' ? [[o.vo ^ 1, 60], [(o.vo ^ 1) - 2, 60]] : [[o.vo, t], [o.vo ^ 1, 50]];
    for (const [i, a] of A) {
      const s = F(P(o, i, a, 50)); if (str(...s)) { W.push([P(o, i, a, -6), P(o, i, a, 50)]); tor[o.nr + ',' + i] = a; return; } if (!frei(...s)) continue;
      // über freie Felder zur nächsten Straße, höchstens vier weit
      const von = {[s.join()]: null}, S = [[...s, 0]]; let z = null; while (S.length && !z) { const [x, y, n] = S.shift(); for (const j of [i, ...[0, 1, 2, 3].filter(j => j !== i)]) { const X = x + STDI[j][0], Y = y + STDI[j][1], k = X + ',' + Y; if (k in von) continue; if (str(X, Y)) { z = [X, Y, x + ',' + y]; break; } if (n < 3 && frei(X, Y)) { von[k] = x + ',' + y; S.push([X, Y, n + 1]); } } } if (!z) continue;
      const K = []; for (let k = z[2]; k; k = von[k]) K.unshift(k.split(',').map(Number)); K.push([z[0], z[1]]); K.slice(0, -1).forEach(k => { wegK[k.join()] = 1; }); let c = P(o, i, a, 50); const D = [P(o, i, a, -6), c]; for (let k = 1; k < K.length; k++) { c = K[k][0] !== K[k - 1][0] ? [K[k][0] * 100 + 50, c[1]] : [c[0], K[k][1] * 100 + 50]; D.push(c); } D.push([z[0] * 100 + 50, z[1] * 100 + 50]); W.push(D); tor[o.nr + ',' + i] = a; return;
    }
  });
  // Grünstreifen: vor Wohnhäusern ein Vorgarten mit Hecke, an den anderen Seiten eine Hecke, sonst ein paar Sträucher
  const kast = (o, i, a0, a1, d0, d1) => { const a = P(o, i, a0, d0), b = P(o, i, a1, d1); return [Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1])]; };
  const heck = (o, i, a0, a1, d0, d1, h) => K => { const c = {spring: '#5f9f55', summer: '#4d8f4b', autumn: '#a98a3f', winter: '#7f9a90'}[K.q.se], k = kast(o, i, a0, a1, d0, d1), r = gRnd(k[0] + k[2] * 7); let s = K.gr(k[0] - 1, k[1] + 3, k[2] - 1, k[3] + 3, '#1d2a20', 0, gO(0.14)) + K.box(...k, 0, h, c, K.W ? '#ffffff' : mix(c, '#d5eaa0', 0.3)), d = ''; const n = Math.round(Math.max(k[1] - k[0], k[3] - k[2]) / 7); for (let j = 0; j < n * 2; j++) { const u = k[0] + r() * (k[1] - k[0]), v = k[2] + r() * (k[3] - k[2]); d += 'M' + sP(u, v, h) + 'h.01'; } return s + gL(d, K.W ? '#dfe9f0' : mix(c, '#ffffff', 0.45), 0.9, gO(0.8)); };
  const beet = (o, i, a0, a1, nr) => K => { const L = []; for (let a = a0 + 4; a < a1 - 2; a += 9.5) L.push(P(o, i, a, 9)); return K.gr(...kast(o, i, a0, a1, 4, 14), K.W ? '#e3ebf1' : '#8a6a4a', 0.2, gO(K.W ? 1 : 0.55)) + boBusch(K, L, 0.52, nr); };
  const push = (o, i, a0, a1, d0, d1, z, f) => { const k = kast(o, i, a0, a1, d0, d1); if (a1 - a0 > 5) G.push({q: [...k, 0, z], f}); };
  const seiten = vorn => L.forEach(o => { const wo = o.it.g === 'wohnen', an = ['stadt', 'nacht'].includes(o.it.g) && o.it.id !== 'bahn'; if (!wo && !an) return; for (let i = 0; i < 4; i++) { if ((i === o.vo) !== vorn) continue; for (let n = 0; n < (i & 1 ? o.w : o.h); n++) {
    const a = n * 100, [x, y] = F(P(o, i, a + 50, 50)), k = x + ',' + y, t = tor[o.nr + ',' + i], off = t != null && t > a - 12 && t < a + 112, T = off ? [[a + 5, t - 11], [t + 11, a + 95]] : [[a + 5, a + 95]];
    if (str(x, y) && vorn && wo && stRd(stAt(x, y)) !== 'w') { T.forEach(([u, v]) => { const R = []; for (let b = u + 4; b < v - 2; b += 13.5) R.push(P(o, i, b, 1.5)); if (R.length) push(o, i, u, v, -1.5, 4.5, 9, K => boBusch(K, R, 0.62)); }); continue; }
    if (!frei(x, y) || voll[k] || (wegK[k] && !off)) continue; voll[k] = 1;
    if (wo && vorn) T.forEach(([u, v]) => { push(o, i, u, v, 3, 14, 8, beet(o, i, u, v, o.nr)); push(o, i, u, v, 19, 25, 9, heck(o, i, u, v, 19, 25, 8)); });
    else if (wo) T.forEach(([u, v]) => push(o, i, u, v, 3, 9, 11, heck(o, i, u, v, 3, 9, 10)));
    else if (i > 1) [[a + 10, 0.85], [a + 24, 0.65], [a + 76, 0.65], [a + 90, 0.85]].forEach(([b, g]) => { if (off && Math.abs(b - t) < 15) return; const p = P(o, i, b, 8); G.push({q: [p[0] - 4, p[0] + 4, p[1] - 4, p[1] + 4, 0, 12], f: K => K.bush(p[0], p[1], g, b % 3 ? '#ffd84d' : '#f3a5bd')}); });
  } } });
  seiten(true); seiten(false); boMerk = [key, {W, G}]; return boMerk[1];
}
const boGruen = skip => boPlan(skip).G;
function boWege(q, skip) { // helle Platten mit runden Ecken
  const W = q.win; let d = ''; boPlan(skip).W.forEach(L => { d += 'M' + sP(...L[0]); for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], c = L[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!l) continue; if (!c) { d += 'L' + sP(...b); break; } const m = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, r = Math.min(18, l / 2, m / 2), p = [b[0] - (b[0] - a[0]) / l * r, b[1] - (b[1] - a[1]) / l * r], e = [b[0] + (c[0] - b[0]) / m * r, b[1] + (c[1] - b[1]) / m * r]; d += 'L' + sP(...p) + 'Q' + sP(...b) + ' ' + sP(...e); } });
  return d ? gL(d, W ? '#c3cfd9' : '#b3ac95', 6.4, gO(0.75)) + gL(d, W ? '#e6ecf1' : '#cfc8b4', 5.2) + gL(d, W ? '#f6f9fb' : '#e6e1d2', 4.5, ' stroke-dasharray="2.7 .7" stroke-linecap="butt"') : '';
}
