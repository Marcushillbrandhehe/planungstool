// --- Das ganze Bild. L sichtbares Stockwerk, m Ansicht: dach, raum (vordere Wände niedrig) oder plan (alle niedrig)
let voQ = null; // {L Dinge im Bild, q}
const voSzene = skip => voMitR(() => voSzeneR(skip));
function voSzeneR(skip) {
  const o = S.vo, R = voRaum(), m = voM(), T = m === 'dach' ? VOLV - 1 : voL(), k = voFv ? voFv.k : gsK(), se = voFv ? voFv.se : gsSea(), q = {k, se, win: se === 'winter', lit: k === 'night' || k === 'dusk'}, U = {}, FU = {}, I = [], [x0, y0, x1, y1] = o.b, fig = (id, cells, z) => { FU[id] = 1; return gP(cells.map(c => voFq(c[0], c[1], z)).join(''), 'url(#hg-vf' + id + ')'); };
  const loch = new Set(); o.o.forEach(e => { if (e[0] !== 'treppe') return; const h = inHalb(VOM.treppe, e[4]); for (let x = Math.floor((e[2] - h[0] + 5) / VOC); x * VOC < e[2] + h[0] - 5; x++) for (let y = Math.floor((e[3] - h[1] + 5) / VOC); y * VOC < e[3] + h[1] - 5; y++) loch.add(voK(e[1] + 1, x, y)); });
  const oben = (l, x, y) => l < T && voK(l + 1, x, y) in o.f && !loch.has(voK(l + 1, x, y)); // darüber liegt ein Boden
  // Boden draußen und im Erdgeschoss
  const G = {}; Object.entries(o.f).forEach(([c, id]) => { const [l, x, y] = voZ(c); if (l) return; (G[id] || (G[id] = [])).push([x, y]); if (voFv && voFv.bis && y === y1 - 1 && !voNass(id)) for (let i = 1; i <= voFv.bis; i++) G[id].push([x, y + i]); }); let g = '';
  Object.entries(G).forEach(([id, l]) => {
    g += fig(id, l, 0); const has = new Set(l.map(p => p.join())), wa = voNass(id); let ran = '', tief = '', rim = '';
    l.forEach(([x, y]) => VOND.forEach((d, i) => { if (has.has((x + d[0]) + ',' + (y + d[1]))) return; const e = voKant(x, y, i), K = voKb(...e), a = K.a, b = K.a + VOC, c = K.c, hin = K.v[0] === x && K.v[1] === y, P = (u, v) => (K.d ? [v, u, 0] : [u, v, 0]); ran += 'M' + iRe(...P(a, c)) + 'L' + iRe(...P(b, c)); if (wa && hin) tief += voPo(P(a, c), P(b, c), P(b, c + 22), P(a, c + 22)); if (wa) rim += 'M' + iRe(...P(a, c)) + 'L' + iRe(...P(b, c)); }));
    if (wa) g += gP(tief, id === 'pool' ? '#e4f3f4' : '#6b5a45', gO(id === 'pool' ? 0.95 : 0.7)) + (id === 'pool' ? gL(rim, '#cfc8ba', 13) + gL(rim, '#f7f3ea', 9) : gL(rim, '#8f8b80', 15, ' stroke-dasharray="1 17"') + gL(rim, '#c9c5b8', 11, ' stroke-dasharray="1 17"') + gL(rim, '#e3e0d6', 5, ' stroke-dasharray="1 17" stroke-dashoffset="2"'));
    else g += gL(ran, '#1d1420', 1.6, gO(0.16));
  });
  // Räume ohne eigenen Boden bekommen Estrich
  const roh = []; R.inn[0].forEach(c => { const [x, y] = voZ(c); if (!(voK(0, x, y) in o.f)) roh.push([x, y]); }); if (roh.length) g += gP(roh.map(c => voFq(c[0], c[1], 0)).join(''), '#d6d0c4');
  // Raster aus Feldern zu einem Meter, solange etwas gebaut wird
  const ras = voRas(); if (ras && !T && m !== 'dach') { let d = ''; const z = (p, q) => { const a = voW(p[0] * VOC, p[1] * VOC), b = voW(q[0] * VOC, q[1] * VOC); d += 'M' + iRe(a[0], a[1], 0) + 'L' + iRe(b[0], b[1], 0); }; for (let x = x0; x <= x1; x++) z([x, y0], [x, y1]); for (let y = y0; y <= y1; y++) z([x0, y], [x1, y]); g += gL(d, '#ffffff', 1.8, gO(0.5)); }
  // Böden oben, Decken ohne Boden
  for (let l = 1; l <= T; l++) R.inn[l - 1].forEach(c => { const [x, y] = voZ(c), key = voK(l, x, y), f = o.f[key]; if (loch.has(key) || (l < T && f && oben(l, x, y) && voDrin(l, x, y))) return; if (!f && (m === 'dach' || l < T)) return; if (f) FU[f] = 1; const [a, b] = voFe(x, y); I.push({q: [a * VOC, (a + 1) * VOC, b * VOC, (b + 1) * VOC, l * VOH - 1, l * VOH], s: gP(voFq(x, y, l * VOH), f ? 'url(#hg-vf' + f + ')' : '#e7e1d5', f ? (l === T && ras ? ' stroke="#ffffff" stroke-opacity=".5" stroke-width="1.6"' : '') : ' stroke="#cfc6b4" stroke-width="1"')}); });
  // Wände und Zäune
  const W = []; Object.entries(o.w).forEach(([key, e]) => { const [l, x, y, d] = voZ(key); if (l > T) return; const K = voKb(x, y, d), wa = voIstW(e); if (wa) { K.vi = voDrin(l, ...K.v); const hi = voDrin(l, ...K.h); K.hh = l < T || m === 'dach' ? VOH : m === 'plan' || hi ? 26 : VOH; } W.push({key, e, l, K, wa}); });
  const N = {}; W.forEach(w => { if (w.wa) N[[w.l, w.K.d, w.K.a, w.K.c]] = w; }); const nb = (l, d, a, c) => N[[l, d, a, c]];
  W.forEach(w => {
    const {K, l, e} = w, z = l * VOH;
    if (!w.wa) { const X = K.d ? K.c : K.a + 50, Y = K.d ? K.a + 50 : K.c, t = {hecke: 20, mauer: 14, halb: 9}[e[0]] || 3, zh = {sicht: 170, halb: 104}[e[0]] || 90; I.push({q: K.d ? [X - t, X + t, Y - 50, Y + 50, z, z + zh] : [X - 50, X + 50, Y - t, Y + t, z, z + zh], s: '<g data-w="' + w.key + '" transform="translate(' + gn(voSx(X, Y)) + ' ' + gn(voSy(X, Y, z)) + ')">' + voZaun(e[0], K.d, e[3] ? 1 : 0, se) + '</g>'}); return; }
    let a = K.a, b = K.a + VOC, end = ''; const h = K.hh;
    if (!K.d) { const q0 = [nb(l, 1, K.c - VOC, a), nb(l, 1, K.c, a)].filter(Boolean), q1 = [nb(l, 1, K.c - VOC, b), nb(l, 1, K.c, b)].filter(Boolean), n0 = nb(l, 0, a - VOC, K.c), n1 = nb(l, 0, b, K.c); if (q0.length && !n0) a += q0.length > 1 ? VOT : -VOT; if (q1.length && !n1) b += q1.length > 1 ? -VOT : VOT; if (!n1 || n1.K.hh < h) { const v = nb(l, 1, K.c, K.a + VOC); end = v ? v.e[v.K.s] : e[K.s]; } }
    else { const p0 = [nb(l, 0, K.c, a), nb(l, 0, K.c - VOC, a)].filter(Boolean), p1 = [nb(l, 0, K.c, b), nb(l, 0, K.c - VOC, b)].filter(Boolean), n0 = nb(l, 1, a - VOC, K.c), n1 = nb(l, 1, b, K.c), v = p1[0]; if (p0.length > (n0 ? 1 : 0)) a += VOT; if (p1.length > (n1 ? 1 : 0)) b -= VOT; const n = v || n1; if (!n || n.K.hh < h) end = e[K.s]; }
    I.push({q: K.d ? [K.c - VOT, K.c + VOT, a, b, z, z + h] : [a, b, K.c - VOT, K.c + VOT, z, z + h], s: voWand(w.key, e, K, z, h, a, b, end, U, q)});
  });
  // Dinge
  const D = []; o.o.forEach((e, i) => { if (voIt(e[0]).t === 'd' || e[1] > T || i === skip || (voFv && e[0] === 'hhuett' && owns('dog'))) return; const x = Math.floor(e[2] / VOC), y = Math.floor(e[3] / VOC), dr = voDrin(e[1], x, y); if (dr && (m === 'dach' || (e[1] < T && e[0] !== 'treppe'))) return; const n = voDing(e, i, q); if (!n) return; if (e[1] < T && e[0] !== 'treppe' && oben(e[1], x, y)) return;
    if (n.it.t === 'w' && m !== 'dach') { const wk = voWandAn(e); if (!wk || !N[[e[1], n.r, Math.floor((n.r ? n.Y : n.X) / VOC) * VOC, Math.round((n.r ? n.X : n.Y) / VOC) * VOC]]) return; if ((N[[e[1], n.r, Math.floor((n.r ? n.Y : n.X) / VOC) * VOC, Math.round((n.r ? n.X : n.Y) / VOC) * VOC]]).K.hh < VOH) return; } D.push(n); });
  D.forEach(n => { if (n.it.t === 's') voKleinZ(n, D); }); D.forEach(n => I.push({q: n.it.t === 'r' ? [...n.q.slice(0, 5), n.z + 0.5] : n.q, s: voObj(n, q, n.i === ui.vs ? ' sel' : '')}));
  // Dächer
  voDK = []; if (m === 'dach') for (let l = 0; l < VOLV; l++) R.hl[l].forEach((cells, i) => {
    const F = cells.filter(([x, y]) => !(voK(l + 1, x, y) in o.f)); if (!F.length) return; const [form, fc] = voDachS(l, i), c = voDfa(fc), V = F.map(([x, y]) => voFe(x, y)), zu = new Set(cells.filter(([x, y]) => voK(l + 1, x, y) in o.f).map(([x, y]) => voFe(x, y).join())), wk = W.find(w => w.wa && w.l === l && !w.K.vi && R.hs[l][w.K.h.join()] === i), P = [];
    // zusammenhängende Stücke einzeln, falls oben ein Stockwerk dazwischen steht
    const rest = new Map(V.map(p => [p.join(), p])); while (rest.size) { const s = [rest.values().next().value], t = []; rest.delete(s[0].join()); while (s.length) { const p = s.pop(); t.push(p); VOND.forEach(d => { const n = (p[0] + d[0]) + ',' + (p[1] + d[1]); if (rest.has(n)) { s.push(rest.get(n)); rest.delete(n); } }); } P.push(t); }
    P.forEach(t => voDach(t, form, c, (l + 1) * VOH, se, wk ? wk.e[wk.K.s] : 'pweiss', U, zu).forEach(r => I.push({q: r.q, s: '<g data-d="' + l + ',' + i + '">' + r.s + '</g>'})));
    P.forEach(t => voDK.push({l, i, form, z: (l + 1) * VOH, st: voDst(form), c: fc, D: voDachF(t, form)}));
    if (owns('chim') && !o.o.some(e => e[0] === 'schorn') && i === 0 && l === voTop() && !voDflach(form) && P[0].length > 5) { const t = P[0], dd = voDachF(t, form), p = t.map(c2 => [dd.h(c2[0] + 0.5, c2[1] + 0.5), c2]).sort((a, b) => b[0] - a[0] || b[1][0] - a[1][0])[0], X = p[1][0] * VOC + 50, Y = p[1][1] * VOC + 50, z = (l + 1) * VOH + (p[0] + 0.3) * voDst(form) * VOC, zi = (w2, h2) => iZi(w2, h2, '#a8553f'); I.push({q: [X - 50, X + 50, Y - 50, Y + 50, z + 1, z + 80], s: '<g transform="translate(' + gn(voSx(X, Y)) + ' ' + gn(voSy(X, Y, z - 30)) + ')">' + iM(0).box([-22, 22, -22, 22, 0, 92], '#a8553f', {f: zi, r: zi, ng: 1}).box([-27, 27, -27, 27, 92, 100], q.win ? '#ffffff' : '#cfc6b4', {ng: 1}).out() + '</g>'}); }
  });
  if (m === 'dach') o.o.forEach((e, i) => { if (i === skip || voIt(e[0]).t !== 'd') return; const n = voDachDing(e, i); if (!n) return; D.push(n); I.push({q: n.q, s: voObj(n, q, n.i === ui.vs ? ' sel' : '')}); });
  voQ = {L: D, q, N}; if (voFv) voFv.I = I;
  const s = voSort(I).map(p => p.s).join(''), pl = IRO[voV()], M = [IJ[0] * pl[0] - IJ[1] * pl[2], IJ[2] * pl[0] + IJ[3] * pl[2], IJ[0] * pl[1] - IJ[1] * pl[3], IJ[2] * pl[1] + IJ[3] * pl[3], 0, 0], pat = Object.keys(U).map(u => voPm(voPat(VOWF[u.slice(1)], 'hg-v' + u), u[0] === 'b' ? [IJ[1], -IJ[3], 0, IJ[4], 0, 0] : [IJ[0], IJ[2], 0, IJ[4], 0, 0])).join('') + Object.keys(FU).map(f => voPm(voBoden(VOFF[f], 'hg-vf' + f), M)).join('');
  return {defs: inDefs() + '<defs>' + pat + '</defs>', um: voFv ? '' : voUm(q), g, s, licht: voFv ? null : voLicht(q, D, R, T, m)};
}
const voTop = () => { const h = voRaum().hl; for (let l = VOLV - 1; l > 0; l--) if (h[l].length) return l; return 0; };
// Wand, an der ein Bild hängt: Kante und Abstand
function voWandAn(e) { const r = e[4] & 1, x = r ? Math.round(e[2] / VOC) : Math.floor(e[2] / VOC), y = r ? Math.floor(e[3] / VOC) : Math.round(e[3] / VOC), k = voK(e[1], x, y, r); return voIstW(S.vo.w[k]) ? k : ''; }
// Umgebung: Wiese, Straße an der Seite mit dem größeren y, Bäume ringsum, Grenze des Grundstücks
function voUm(q) {
  const [x0, y0, x1, y1] = S.vo.b, g = INGRAS[q.se], r = gRnd(51), P = (x, y) => { const a = voW(x * VOC, y * VOC); return iRe(a[0], a[1], 0); }, F = (a, b, c, d) => 'M' + P(a, b) + 'L' + P(c, b) + 'L' + P(c, d) + 'L' + P(a, d) + 'Z', cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, [mx, my] = voW(cx * VOC, cy * VOC), X = voSx(mx, my), Y = voSy(mx, my), e = 34;
  let s = gR(X - 5200, Y - 3600, 10400, 7200, g[0]), d = ''; for (let x = x0; x < x1; x += 2) d += F(x, y0, Math.min(x1, x + 1), y1); s += gP(F(x0, y0, x1, y1), mix(g[0], '#ffffff', q.win ? 0.5 : 0.16)) + gP(d, g[1], gO(q.win ? 0.35 : 0.42));
  const st = q.win ? '#a9b3bd' : '#8b9098', w = '#d9d3c6'; s += gP(F(x0 - e, y1 + 0.6, x1 + e, y1 + 1.7), q.win ? '#eef3f7' : w) + gP(F(x0 - e, y1 + 1.7, x1 + e, y1 + 6.2), st) + gP(F(x0 - e, y1 + 6.2, x1 + e, y1 + 7.2), q.win ? '#eef3f7' : w) + gL('M' + P(x0 - e, y1 + 3.95) + 'L' + P(x1 + e, y1 + 3.95), '#f7f5ee', 6, ' stroke-dasharray="60 48" style="stroke-linecap:butt"') + gL('M' + P(x0 - e, y1 + 1.7) + 'L' + P(x1 + e, y1 + 1.7), '#a8a294', 3);
  let gr = '', bl = ''; const C = ['#ffffff', '#ffe37a', '#f28f8f', '#c9a3e6'];
  for (let i = 0; i < 210; i++) { const x = x0 - 13 + r() * (x1 - x0 + 26), y = y0 - 13 + r() * (y1 - y0 + 13.4), inn = x > x0 && x < x1 && y > y0 && y < y1, f = voK(0, Math.floor(x), Math.floor(y)); if (y > y1 + 0.4 || (inn && (f in S.vo.f || voDrin(0, Math.floor(x), Math.floor(y))))) continue; const a = voW(x * VOC, y * VOC), u = voSx(a[0], a[1]), v = voSy(a[0], a[1]); if (q.win) { if (i % 3 === 0) bl += gE(u, v, 24, 8, '#f8fbfd', gO(0.8)); continue; } gr += 'M' + gn(u - 5) + ' ' + gn(v) + 'q-2-6-5-10M' + gn(u) + ' ' + gn(v) + 'v-13M' + gn(u + 5) + ' ' + gn(v) + 'q2-6 5-10'; if (i % 4 === 0) bl += gC(u + 14, v - 6, 4, q.se === 'autumn' ? '#d9682a' : C[i % 3]) + gC(u + 14, v - 6, 1.5, '#f0a23c'); }
  s += gL(gr, g[2], 2.2, gO(0.75)) + bl + gL('M' + P(x0, y0) + 'L' + P(x1, y0) + 'L' + P(x1, y1) + 'L' + P(x0, y1) + 'Z', '#ffffff', 5, ' stroke-dasharray="26 20"' + gO(0.85)) ;
  const B = []; for (let i = 0; i < 90; i++) { const a = r() * 6.283, w2 = (x1 - x0) / 2 + 2.6 + r() * 9, h2 = (y1 - y0) / 2 + 2.6 + r() * 9, x = cx + Math.cos(a) * w2 * 1.2, y = cy + Math.sin(a) * h2 * 1.2, z = r(); if ((x > x0 - 2.4 && x < x1 + 2.4 && y > y0 - 2.4 && y < y1 + 8) || (y > y1 - 0.6 && y < y1 + 8.6)) continue; const p = voW(x * VOC, y * VOC); if (B.some(b => Math.hypot(b[0] - p[0], b[1] - p[1]) < 260)) continue; B.push([p[0], p[1], z]); }
  // Bäume vor dem Grundstück würden es verdecken, dort stehen nur Büsche
  const cl = {x: voW(cx * VOC, cy * VOC)}; s += B.sort((a, b) => a[0] + a[1] - b[0] - b[1]).map(b => { const vorn = b[0] + b[1] > cl.x[0] + cl.x[1] + (x1 - x0 + y1 - y0) * 12, id = vorn ? 'busch' : b[2] < 0.4 ? 'laubb' : b[2] < 0.75 ? 'fichte' : 'birke'; return '<g transform="translate(' + gn(voSx(b[0], b[1])) + ' ' + gn(voSy(b[0], b[1])) + ')">' + voSvg(VOM[id], 0, 0, Object.assign({}, q, {k: 'day'})) + '</g>'; }).join(''); return s;
}
// Abends und nachts: dunkles Bild, helle Räume und Lichtkreise um die Lampen
function voLicht(q, D, R, T, m) {
  if (q.k === 'day') return null; const [f] = [{eve: '#ead6dd', dusk: '#8a84b4', night: '#4b4f8b'}[q.k]], [mx, my] = voW((S.vo.b[0] + S.vo.b[2]) * 50, (S.vo.b[1] + S.vo.b[3]) * 50), st = (id, s) => '<radialGradient id="hg-' + id + '">' + s.map(k => '<stop offset="' + k[0] + '" stop-color="' + k[1] + '" stop-opacity="' + k[2] + '"/>').join('') + '</radialGradient>';
  let s = '<defs>' + st('vl0', [[0, '#fff4dc', 1], [0.4, '#ffe6bd', 0.7], [1, '#ffd29a', 0]]) + '</defs>' + gR(voSx(mx, my) - 5200, voSy(mx, my) - 3600, 10400, 7200, f), h0 = '';
  if (m !== 'dach' && q.k !== 'eve') { // Zimmerlicht auf dem Boden und an den Wänden dahinter
    const z = T * VOH, h = z + VOH; let a1 = '', a2 = ''; R.inn[T].forEach(c => { const [x, y] = voZ(c), [a, b] = voFe(x, y), X = a * VOC, Y = b * VOC, da = (p, r) => { const n = voU(p, r); return voDrin(T, Math.floor(n[0]), Math.floor(n[1])); }; h0 += voPo([X, Y, z], [X + VOC, Y, z], [X + VOC, Y + VOC, z], [X, Y + VOC, z]); if (!da(a + 0.5, b - 0.5)) a1 += voPo([X, Y, z], [X + VOC, Y, z], [X + VOC, Y, h], [X, Y, h]); if (!da(a - 0.5, b + 0.5)) a2 += voPo([X, Y, z], [X, Y + VOC, z], [X, Y + VOC, h], [X, Y, h]); });
    s += '<g' + gO(0.9) + '>' + [h0, a1, a2].map(p => gP(p, '#f3dcb4', ' stroke="#f3dcb4" stroke-width="1"')).join('') + '</g>';
  } else if (q.lit) { // von draußen leuchten die Fenster
    let f1 = ''; Object.values(voQ.N).forEach(w => { const o = w.e[3], K = w.K; if (!o || VOTUER.includes(o) && o !== 'gtuer' || K.vi || (m !== 'dach' && w.l >= T)) return; const z = w.l * VOH, [u, v, lo, hi] = o === 'fen' || o === 'rbog' || o === 'blumf' ? [13, 87, 86, 196] : o === 'laden' ? [26, 74, 86, 196] : o === 'band' ? [7, 93, 169, 203] : o === 'schlitz' ? [34, 66, 19, 199] : o === 'buntg' ? [17, 83, 85, 201] : o === 'rund' ? [22, 78, 114, 170] : [6, 94, 14, 206], P = (t, y) => (K.d ? [K.c + VOT, K.a + t, z + y] : [K.a + t, K.c + VOT, z + y]); f1 += voPo(P(u, lo), P(v, lo), P(v, hi), P(u, hi)); }); s += gP(f1, '#ffffff', ' stroke="#ffffff" stroke-width="1"');
  }
  let g = ''; D.forEach(o => (o.it.li || []).forEach(l => { const a = iWo(o.r, l[0], l[1]), X = o.X + a[0], Y = o.Y + a[1], x = voSx(X, Y), y = voSy(X, Y, o.z + l[2]), y0 = voSy(X, Y, o.e[1] * VOH); s += gE(x, y, l[3], l[3] * 0.92, 'url(#hg-vl0)') + gE(x, y0, l[3] * 0.95, l[3] * 0.55, 'url(#hg-vl0)'); g += gC(x, y, l[3] * 0.3, 'url(#hg-igl)', gO(0.55)); }));
  return [s, g];
}
// --- Stand: Startgrundstück, Teile von vorn, Prüfen gespeicherter Werte
const voOk = () => !!(S.vo && S.vo.v), voNow = () => !!(ui.vo && view === 'haus' && !['nb', 'vz', 'st'].includes(ui.hv) && !ui.arr && !ui.in && voOk());
const VOZU = true; // Die Ansicht „Von oben bauen“ hat seit dem 2. Januar 2027 keinen Eingang mehr. S.vo bleibt gespeichert, zählt aber nirgends mit: Die Möbel daraus sind wieder frei, und überall steht das normale Haus
const voCnt = id => (!VOZU && voOk() ? S.vo.o.reduce((n, e) => n + (e[0] === id ? 1 : 0), 0) : 0), voLg = id => (voOk() && S.vo.l[id]) || 0;
const voGib = (id, n) => { S.vo.l[id] = Math.min(999, voLg(id) + (n || 1)); }, voPutz = () => (VOWF['p' + S.plot.wall] ? 'p' + S.plot.wall : 'pweiss');
// Was vorn schon steht, kommt mit: beim ersten Mal steht es gleich da, später liegt es im Lager
const VOMIT = {tree: ['apfel'], veg: ['hoch'], flowers: ['beet'], bench: ['gbank'], lamp: ['latern'], bird: ['vogelh'], gnome: ['zwerg'], arch: ['rbogen'], dog: ['hhuett'], fount: ['brunn'], ducks: ['enten'], walls: ['wand', 24], door: ['tuer'], win: ['fen', 4], fence: ['latte', 40], hedge: ['hecke', 10]};
function voStart() {
  const o = S.vo = {v: 1, b: [0, 0, 16, 14], n: 0, w: {}, f: {}, o: [], r: [], l: {}, m: {}, g: {}, a: 0}, H = id => owns(id), a = voPutz(), i = 'creme', W = (x, y, d, A, B, q) => { o.w[voK(0, x, y, d)] = ['w', A, B, q || 0]; };
  Object.keys(VOMIT).forEach(k => { if (H(k)) o.g[k] = 1; });
  if (H('walls')) {
    for (let x = 5; x < 12; x++) { W(x, 2, 0, a, i, H('win') && (x === 6 || x === 10) ? 'fen' : 0); W(x, 7, 0, i, a, x === 8 && H('door') ? 'tuer' : H('win') && (x === 6 || x === 10) ? 'fen' : 0); for (let y = 2; y < 7; y++) o.f[voK(0, x, y)] = 'eiche'; }
    for (let y = 2; y < 7; y++) { W(5, y, 1, a, i, H('win') && y === 4 ? 'fen' : 0); W(12, y, 1, i, a, H('win') && y === 4 ? 'fen' : 0); W(9, y, 1, i, i, y === 4 ? 'bogen' : 0); }
  }
  if (H('path')) { o.m.platte = today(); for (let y = 7; y < 14; y++) o.f[voK(0, 8, y)] = 'platte'; }
  if (H('pond')) { o.m.teich = today(); for (let x = 1; x < 4; x++) for (let y = 10; y < 12; y++) o.f[voK(0, x, y)] = 'teich'; }
  const Z = (x, y, d, k, t) => { o.w[voK(0, x, y, d)] = [k, 0, 0, t ? 'tor' : 0]; };
  if (H('fence')) for (let x = 0; x < 16; x++) Z(x, 14, 0, 'latte', x === 8);
  if (H('hedge')) for (let y = 0; y < 14; y++) Z(0, y, 1, 'hecke');
  [['tree', 'apfel', 250, 500], ['veg', 'hoch', 1400, 350], ['flowers', 'beet', 650, 770], ['flowers', 'beet', 1080, 770], ['bench', 'gbank', 1350, 780], ['lamp', 'latern', 950, 1250], ['bird', 'vogelh', 480, 850], ['gnome', 'zwerg', 1300, 1250], ['arch', 'rbogen', 850, 1000], ['dog', 'hhuett', 1380, 1080], ['fount', 'brunn', 620, 1100]].forEach(p => { if (H(p[0])) o.o.push([p[1], 0, p[2], p[3], 0, 0, 0]); });
  if (H('ducks') && H('pond')) o.o.push(['enten', 0, 250, 1100, 0, 0, 0]);
}
function voMit() { let n = 0; Object.entries(VOMIT).forEach(([k, v]) => { if (owns(k) && !S.vo.g[k]) { S.vo.g[k] = 1; voGib(v[0], v[1]); n++; } }); return n; }
function normVo(o) {
  const ob = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), hop = (q, k) => Object.prototype.hasOwnProperty.call(q, k), q = o.vo; if (!q || typeof q !== 'object' || Array.isArray(q) || q.v !== 1) { delete o.vo; return o; }
  const I = (v, a, z, d) => (Number.isFinite(v) ? Math.max(a, Math.min(z, Math.round(v))) : d), B = Array.isArray(q.b) ? q.b : [], n = {v: 1, b: [], n: I(q.n, 0, 99, 0), w: {}, f: {}, o: [], r: [], l: {}, m: {}, g: {}};
  const x0 = I(B[0], -VOMAX, 0, 0), y0 = I(B[1], -VOMAX, 0, 0); n.b = [x0, y0, I(B[2], x0 + 8, x0 + VOMAX, 16), I(B[3], y0 + 8, y0 + VOMAX, 14)]; const [, , x1, y1] = n.b, belag = id => hop(VOFF, id), farb = id => (typeof id === 'string' && hop(VOWF, id) ? id : 'pweiss');
  Object.entries(ob(q.w)).slice(0, 9000).forEach(([k, e]) => {
    const m = /^([0-2]),(-?\d{1,2}),(-?\d{1,2}),([01])$/.exec(k); if (!m || !Array.isArray(e)) return; const x = +m[2], y = +m[3], d = +m[4]; if (x < x0 || y < y0 || x > x1 - (d ? 0 : 1) || y > y1 - (d ? 1 : 0)) return; const c = voK(+m[1], x, y, d);
    if (e[0] === 'w') n.w[c] = ['w', farb(e[1]), farb(e[2]), typeof e[3] === 'string' && hop(VOB, e[3]) && VOB[e[3]].k === 'o' ? e[3] : 0]; else if (typeof e[0] === 'string' && hop(VOB, e[0]) && VOB[e[0]].k === 'z') n.w[c] = [e[0], 0, 0, e[3] === 'tor' ? 'tor' : 0];
  });
  Object.entries(ob(q.f)).slice(0, 9000).forEach(([k, id]) => { const m = /^([0-2]),(-?\d{1,2}),(-?\d{1,2})$/.exec(k); if (!m || typeof id !== 'string' || !belag(id) || +m[2] < x0 || +m[3] < y0 || +m[2] >= x1 || +m[3] >= y1 || (+m[1] && voNass(id))) return; n.f[voK(+m[1], +m[2], +m[3])] = id; });
  // Möbel gibt es zusammen mit den Zimmern nie öfter als gekauft
  const c = {}, da = id => INROOM.reduce((t, r) => t + ((o.hm && o.hm.p[r.id]) || []).filter(e => e[0] === id).length, 0);
  (Array.isArray(q.o) ? q.o : []).slice(0, VOOM).forEach(e => {
    if (!Array.isArray(e) || typeof e[0] !== 'string') return; const it = voIt(e[0]); if (!it || it.t === 'g' || !Number.isFinite(e[2]) || !Number.isFinite(e[3])) return;
    if (!hop(VOM, e[0])) { c[e[0]] = c[e[0]] == null ? da(e[0]) + 1 : c[e[0]] + 1; if (c[e[0]] > ((o.hm && o.hm.own[e[0]]) || 0)) return; }
    const p = [e[0], I(e[1], 0, VOLV - 1, 0), I(e[2], x0 * VOC, x1 * VOC, 0), I(e[3], y0 * VOC, y1 * VOC, 0), I(e[4], 0, 3, 0), I(e[5], 0, 9, 0), I(e[6], 0, VOH, 0)]; n.o.push(p);
  });
  (Array.isArray(q.r) ? q.r : []).slice(0, 60).forEach(r => { if (Array.isArray(r) && Number.isInteger(r[0]) && Number.isInteger(r[1]) && VODF.some(f => f[0] === r[2]) && voDfs().some(p => p[0] === r[3])) n.r.push([r[0], r[1], r[2], r[3]]); });
  Object.entries(ob(q.l)).forEach(([k, v]) => { const z = I(v, 0, 999, 0); if (z > 0 && (hop(VOB, k) || hop(VOM, k))) n.l[k] = z; }); Object.keys(ob(q.m)).forEach(k => { if (VOGRD.some(g => g[0] === k) || (/^[wf]\./.test(k) && voDa(k[0], k.slice(2)))) n.m[k] = okD(q.m[k]) ? q.m[k] : ''; }); Object.keys(ob(q.g)).forEach(k => { if (hop(VOMIT, k)) n.g[k] = 1; });
  // Heute, Stadt und Bild von vorn zeigen das bisherige Haus. Das eigene steht dort nur, wenn der Schalter im Menü an ist (2). Die 1 aus v79 kam von selbst und zählt nicht
  n.a = q.a === 2 ? 2 : 0;
  o.vo = n; return o;
}
// --- Hinein und hinaus
let voUn = [], voRe = []; // Schritte zum Zurücknehmen, solange die Ansicht offen ist
const voZu = () => { ui.vt = ''; ui.vs = -1; ui.vsd = ''; ui.vkb = null; ui.vgh = null; ui.vfr = false; ui.vz = ''; ui.vzz = null; };
function voGo() {
  const neu = !voOk(), ausZimmer = ui.in || ''; if (neu) voStart(); const n = voMit(); view = 'haus'; ui.hv = 'mine'; ui.gs = ''; ui.arr = false; ui.vor = ausZimmer || ui.vor || ''; ui.in = ''; inClear(); ui.vo = true; ui.vmn = false; ui.inA = 'in'; voZu(); voUn = []; voRe = []; ui.vm = 'raum'; ui.vl = 0; ui.vtab = 'bauen'; ui.voC = null; S.tab = view; save(); render(); inFoc(ui.fs ? '.inout' : '#inh'); inTop();
  if (neu) setTimeout(() => toast('Willkommen auf deiner Baustelle! Was vorn schon steht, ist hier als Startpunkt da.'), 500); else if (n) setTimeout(() => toast('Was du vorn neu gebaut hast, liegt hier im Lager.'), 500);
}
function voOut() { if (!ui.vo) return; const z = ui.vor; ui.vor = ''; ui.vo = false; ui.vmn = false; voZu(); if (z && inRoomOk(INR[z])) { ui.in = z; ui.inA = 'back'; } else { ui.in = ''; ui.inA = 'out'; } render(); inFoc(z ? '.inrooms [data-r="' + z + '"]' : '.gsctl [data-act=ingo]'); }
