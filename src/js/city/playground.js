// --- Spielplatz: schaukeln mit Anschieben, rutschen, klettern. Auf dem Piratenschiff spielen sie Fangen. In der Nacht sitzen dort zwei Größere und reden
const lbKind = (o, x) => { const n = lbM(o, Object.assign({g: 0.74, v: 34, ga: 'renn'}, x)); if (!/^#(c65a50|f2cf77|5fa278|7f6bb0|e08b48|5b8fbf)$/.test(n.c)) n.c = '#f2cf77'; return n; };
function lbSchauk(o, y, kind, ph) { // Schaukel an der Stange bei x 16, Höhe 34. Die Zeichnung enthält Seile, Brett und Kind
  const S = {y, kind, ph, w: 0.5, t: 0, it: lbD(o, 16, y, '', {s: 16 + y + 6})}; o.S = o.S || []; o.S.push(S); return S;
}
function lbSchaukT(o, S, dt) {
  S.t += dt; const w = Math.sin(S.t * 2.3 + S.ph) * S.w, st = Math.round(w * 22) / 22, k = 'sc' + st + (S.kind ? S.kind.c + S.kind.r : '-') + S.y; if (S.it.k === k) return; const x = 25 * Math.sin(st), z = 34 - 25 * Math.cos(st), y = S.y, K = o.K, X = stX(16 + x, y) - stX(16, y), Y = stY(16 + x, y, z) - stY(16, y), T = [-3, 3].map(d => 'M' + gn(stX(0, d)) + ' ' + gn(stY(0, d, 34)) + 'L' + gn(X + stX(0, d)) + ' ' + gn(Y + stY(0, d))).join('');
  S.it.k = k; S.it.t = gE(X, stY(16 + x, y) - stY(16, y), 2, 0.8, '#1d2a20', gO(0.18)) + gL(T, '#6b7482', 0.5) + gL('M' + gn(X + stX(0, -3)) + ' ' + gn(Y + stY(0, -3)) + 'L' + gn(X + stX(0, 3)) + ' ' + gn(Y + stY(0, 3)), '#3f6fa0', 1.5) + (S.kind ? '<g transform="translate(' + gn(X) + ' ' + gn(Y + 1.7) + ') rotate(' + gn(-st * 24) + ') scale(' + (S.kind.g || 1) + ')">' + lbFig(Object.assign({}, S.kind, {a: 'shoch', s: 1, f: 0, m: S.kind.m || ''}), K).replace(/^<ellipse[^>]*>/, '') + '</g>' : ''); S.vw = S.lw || 0; S.lw = w;
}
function* lbRutsch(o, n) { // Leiter an der Seite hinauf, oben warten, bis die Rutsche frei ist, hinunter und wieder herum
  for (;;) {
    n.rutscht = false; yield [[78, 66], [78, 34]]; n.b = false; yield () => !o.leit; o.leit = n; n.s = -1; n.a = 'jubel'; n.rutscht = true; n.v = 13; n.s2 = 108; yield [[70, 30, 0], [70, 30, 24], [62, 30, 24]]; n.a = 'steh'; n.s = 1; o.leit = null; yield () => !o.ruts; o.ruts = n; if (o.r() < 0.3) { n.a = 'wink'; yield 0.8; }
    n.v = 46; n.a = 'shoch'; n.s2 = 118; yield [[59, 38, 23], [59, 71, 2]]; n.s2 = null; o.ruts = null; n.rutscht = false; n.v = 34; n.a = o.r() < 0.5 ? 'jubel' : 'steh'; yield lbZ(o, 0.3, 0.9); if (o.r() < 0.3 && o.l < 2) { n.L = null; yield [[70, 88], [78, 82]]; n.a = 'boden'; yield lbZ(o, 4, 8); }
  }
}
// Fangen: Punkte rund um das Schiff und an Deck, je Punkt die Nachbarn. sd Tiefe für alles auf dem Schiff
const LBFA = [[9, 78, 0], [26, 80, 0], [56, 78, 0], [74, 80, 0], [92, 70, 0], [93, 42, 0], [74, 12, 0], [44, 26, 0], [12, 32, 0], [66, 64, 18], [50, 60, 18], [24, 60, 18], [41, 64, 18], [41, 91, 1]], LBFN = [[1, 8], [0, 2, 13], [1, 3, 9], [2, 4, 13], [3, 5], [4, 6], [5, 7], [6, 8], [7, 0], [10, 2], [9, 11, 12], [10, 12], [13], [1, 3]];
function lbFangen(o, dt) {
  const F = o.FA; if (!F) return; if (F.p > 0) { F.p -= dt; if (F.p <= 0) F.L.forEach(n => { n.a = 'renn'; n.rutscht = false; }); return; } const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, (a.z - b.z) * 2), dk = (i, n) => Math.hypot(LBFA[i][0] - n.x, LBFA[i][1] - n.y, (LBFA[i][2] - n.z) * 2);
  F.L.forEach(n => {
    const jag = n === F.f; if (!n.L) { const N = LBFN[n.ort], opf = jag ? F.L.filter(m => m !== n).sort((a, b) => d(a, n) - d(b, n))[0] : F.f, W = N.map(i => [dk(i, opf) * (jag ? 1 : -1) + (jag ? 0 : F.L.some(m => m !== n && m.ziel === i) ? 25 : 0) + o.r() * 24, i]).sort((a, b) => a[0] - b[0]); if (!jag && d(n, opf) > 62 && o.r() < 0.72) { n.a = o.r() < 0.4 ? 'wink' : 'steh'; n.warte = (n.warte || 0) + dt; if (n.warte < 1.6) { lbAn(n, opf); return; } } n.warte = 0;
      const z = W[0][1], a = LBFA[n.ort], b = LBFA[z]; n.ziel = z; n.L = [[n.x, n.y, n.z], ...(b[2] > 5 && a[2] < 5 ? [[b[0], b[1] + 6, 0], [b[0], b[1] + 2, 18]] : []), b.slice()]; n.u = 0; n.ort = z; n.rutscht = a[2] > 5 && b[2] < 5; n.a = n.rutscht ? 'shoch' : 'renn'; }
    n.v = n.rutscht ? 44 : jag ? 37 : 32; n.s2 = n.z > 1 ? 150 : null; if (lbGeh(n, dt)) { n.L = null; n.u = 0; n.s2 = n.z > 5 ? 150 : null; n.rutscht = false; }
  });
  F.t += dt; const hat = F.t > 2.5 && F.L.find(m => m !== F.f && d(m, F.f) < 8.5); if (hat) { const a = F.f; lbB(o, a, 'Hab dich!', 1.6); lbAn(a, hat); lbAn(hat, a); a.a = 'halt'; hat.a = 'jubel'; a.m = ''; hat.m = 'kappe'; F.f = hat; F.t = 0; F.p = 1.5; F.n++; }
}
LB.spiel = {vor: 9, neu(o, l) {
  const K = o.K; if (o.nacht) { // zwei Größere mit einer Lampe
    const P = l > 1 ? [[22, 82], [30, 74]] : [[26, 80], [34, 88]]; P.forEach((p, i) => lbM(o, {x: p[0], y: p[1], a: 'boden', s: i ? -1 : 1, g: 0.92})); if (l < 2) [36, 48].forEach((y, i) => { lbSchauk(o, y, null, i).w = 0.06; }); lbD(o, (P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2, gE(0, -1.5, 11, 8, 'url(#hg-stg)') + gR(-0.7, -2, 1.4, 1.9, 'rgb(255,226,150)', ' rx=".4"')); lbF(o, lbPlausch(o, o.A.filter(n => n.mensch), 'brede', 'boden')); return;
  }
  if (l > 1) { const c = ['#c65a50', '#5b8fbf', '#f2cf77', '#5fa278'], ort = [0, 3, 11, 5]; o.FA = {L: ort.map((q, i) => lbKind(o, {x: LBFA[q][0], y: LBFA[q][1], z: LBFA[q][2], ort: q, c: c[i], a: 'renn'})), f: null, p: 0, t: 0, n: 0}; o.FA.f = o.FA.L[0]; o.FA.f.m = 'kappe'; const e = lbM(o, {x: 84, y: 87, a: 'sitz', s: -1, s2: 172}); lbF(o, (function* () { for (;;) { const n = o.FA.n; yield () => o.FA.n > n; e.a = 'sklatsch'; lbB(o, e, 'lach', 1.4); yield 2; e.a = 'sitz'; yield 1; } })()); return; }
  [36, 48].forEach((y, i) => { const S = lbSchauk(o, y, {c: i ? '#f2cf77' : '#5fa278', h: LBHT[i + 1], r: i * 3 + 1, g: 0.74}, i * 1.9); S.w = i ? 0.42 : 0.62; }); // links schiebt jemand an
  const e = lbM(o, {x: 0, y: 48, c: '#7f6bb0', a: 'steh', s: 1, s2: 40}); o.schieb = e; [[78, 60], [78, 40]].forEach((p, i) => { const n = lbKind(o, {x: p[0], y: p[1], c: ['#c65a50', '#5b8fbf'][i]}); n.G = lbRutsch(o, n); }); const b = lbKind(o, {x: 82, y: 81, c: '#e08b48', a: 'boden', s: -1}); lbF(o, (function* () { for (;;) { yield lbZ(o, 5, 9); b.a = 'jubel'; b.a = 'brede'; if (o.r() < 0.4) lbB(o, b, 'stern', 1.4); yield 2; b.a = 'boden'; } })());
  if (l) { const n = lbKind(o, {x: 30, y: 90, c: '#5fa278'}); n.G = (function* () { for (;;) { n.rutscht = false; n.s2 = null; yield [[34, 92], [36, 84]]; n.rutscht = true; n.a = 'jubel'; n.v = 9; n.s = -1; yield [[33, 80, 14], [31, 77, 34]]; n.a = 'wink'; lbB(o, n, 'Huhu!', 1.6); yield 2.2; n.a = 'jubel'; yield [[33, 80, 14], [36, 84, 0]]; n.rutscht = false; n.v = 34; n.a = 'steh'; yield lbZ(o, 1, 3); } })(); }
}, takt(o, dt) {
  (o.S || []).forEach(S => lbSchaukT(o, S, dt)); const e = o.schieb, S = o.S && o.S[1]; if (e && S) e.a = S.lw < -S.w * 0.55 ? 'halt' : 'steh'; lbFangen(o, dt);
}};
function* lbPlausch(o, L, rede, ruhe) { // eine Runde redet: einer spricht, die anderen hören zu, ab und zu lacht jemand oder hat eine Idee
  for (let i = 0; ; i++) { const n = L[i % L.length], w = lbW(o, ['punkte', 'lach', 'idee', 'note', 'stern', 'frage', 'herz']); n.a = rede; lbB(o, n, w, 2); yield lbZ(o, 2, 3.2); n.a = ruhe; if (o.r() < 0.4) { const m = L[(i + 1) % L.length]; lbB(o, m, 'lach', 1.3); yield 1.2; } yield lbZ(o, 0.4, 1.6); }
}
// --- Pause an Schule und Universität: Es klingelt, alle strömen aus der Tür, spielen und reden, dann geht es wieder hinein. P Plätze, je Eintrag eine Gruppe
function* lbPause(o, tuer, P, x) {
  for (let r = 0; ; r++) {
    const L = []; if (o.u > 0.5 || !x.gleich) { lbD(o, tuer[0], tuer[1], lbBild(x.ruf, o.K), {s: 9e3, hz: x.hoch || 16, bl: 0, bz: 2, hell: 1}); const b = o.A[o.A.length - 1]; lbF(o, (function* () { yield 2.4; b.bl = 0.99; b.bz = -2; })()); }
    for (const g of P) for (const [i, q] of g.p.entries()) {
      const n = (x.kind ? lbKind : lbM)(o, Object.assign({x: tuer[0], y: tuer[1], c: x.farb[(L.length + r) % x.farb.length]}, x.kind ? {} : {v: 26}, g.x)); n.bl = 0; n.platz = q; L.push(n); n.da = false; n.G = (function* () { yield [[tuer[0], tuer[1] + 9], q]; n.b = false; n.da = true; yield () => n.rein; n.s2 = null; n.m = (n.m || '').replace(/tasse|buch/g, ''); yield [[tuer[0], tuer[1] + 9], tuer]; n.bl = 0.99; n.bz = -1; yield 2; })(); g.L = i ? [...g.L, n] : [n]; yield x.kind ? 0.35 : 0.7;
    }
    const aus = {}; P.forEach(g => lbF(o, (function* () { yield () => g.L.every(n => n.da); yield* g.tu(o, g.L, aus, g); g.L.forEach(n => { n.a = 'steh'; n.rein = true; }); })())); yield x.lang; aus.ende = true; if (x.ruf2) { lbD(o, tuer[0], tuer[1], lbBild(x.ruf2, o.K), {s: 9e3, hz: x.hoch || 16, bl: 0, bz: 2, hell: 1}); const b = o.A[o.A.length - 1]; lbF(o, (function* () { yield 2.4; b.bl = 0.99; b.bz = -2; })()); } yield () => !o.A.some(n => L.includes(n)); yield x.weg;
  }
}
// Ball oder Scheibe fliegt von einem zum anderen
function* lbWurf(o, L, aus, g) {
  const sch = g.scheibe, b = lbD(o, L[0].x, L[0].y, sch ? gE(0, 0, 1.4, 0.6, '#e0483a', ' stroke="#ffffff" stroke-width=".3"') : gC(0, 0, 1, '#ffd23f', ' stroke="#b7791f" stroke-width=".3"'), {z: 12}); let i = 0;
  L.forEach(n => lbAn(n, L[0] === n ? L[1] : L[0])); while (!aus.ende) {
    const v = L[i], j = L.length > 2 ? (i + 1 + Math.floor(o.r() * (L.length - 1))) % L.length : 1 - i, z = L[j], h = 12 * (v.g || 1); lbAn(v, z); lbAn(z, v); b.x = v.x + 2; b.y = v.y - 1; b.z = h + 8; v.a = 'wirf'; z.a = 'fang'; yield 0.35; const D = Math.hypot(z.x - v.x, z.y - v.y), T = D / (sch ? 48 : 40), x0 = b.x, y0 = b.y; let t = 0; v.a = 'steh';
    for (; t < 1; t = Math.min(1, t + 0.05 / T)) { b.x = x0 + (z.x - x0) * t; b.y = y0 + (z.y - y0) * t; b.z = h + 8 - 3 * t + Math.sin(t * Math.PI) * (sch ? 5 : 20 * Math.min(1, D / 40)); yield 0.05; if (t >= 0.999) break; }
    if (o.r() < 0.16) { z.a = 'jubel'; b.z = h + 2; yield 0.8; } z.a = 'halt'; b.x = z.x + 3 * z.s; b.y = z.y - 3 * z.s; b.z = h - 3; yield lbZ(o, 0.4, 1); z.a = 'steh'; i = j;
  } b.weg = true;
}
function* lbSeil(o, L, aus) { // zwei schwingen das Seil, das dritte Kind springt. Danach wird gewechselt
  const [a, b, c] = L, K = o.K, s = lbD(o, a.x, a.y, '', {z: 0}); let f = 0, n = 0; lbAn(a, b); lbAn(b, a); a.a = b.a = 'hand'; c.a = 'seil'; c.f = 0; c.tp = 0;
  while (!aus.ende) {
    f = (f + 0.055) % 1; const w = f * 2 * Math.PI, dx = stX(b.x - a.x, b.y - a.y), dy = stY(b.x - a.x, b.y - a.y), h = -3.1, m = [dx / 2, dy / 2 + h + Math.cos(w) * 7.2 - 1.6]; s.s = a.x + a.y + (b.x - a.x + b.y - a.y) / 2 + (Math.sin(w) > 0 ? 4 : -4); s.k = 'seil' + Math.round(f * 18); s.t = gL('M' + gn(2 * a.s) + ' ' + h + 'Q' + gn(m[0]) + ' ' + gn(m[1] * 1.5) + ' ' + gn(dx - 2 * a.s) + ' ' + gn(dy + h), '#d8372b', 0.5); c.f = (f + 0.25) % 1; if (f < 0.055 && ++n % 12 === 0) lbB(o, c, 'stern', 1.2); yield 0.05;
  } s.weg = true; c.tp = 1;
}
function* lbRunde(o, L, aus, g) { const f = lbF(o, lbPlausch(o, L, 'rede', 'steh')), m = [L.reduce((s, n) => s + n.x, 0) / L.length, L.reduce((s, n) => s + n.y, 0) / L.length]; L.forEach(n => { lbAn(n, {x: m[0], y: m[1]}); n.b = false; }); if (g.m) L.forEach(n => { n.m = g.m; }); yield () => aus.ende; f.G = null; L.forEach(n => { n.a = 'steh'; }); }
function* lbHuepf(o, L, aus) { // Himmel und Hölle: nacheinander über die Felder, am Ende wieder anstellen
  const [x, y] = L[0].platz; while (!aus.ende) for (const n of L) { if (aus.ende) break; n.ga = 'seil'; n.v = 16; yield* (function* () { n.L = [[n.x, n.y, 0], [x + 6, y], [x + 38, y]]; n.u = 0; yield () => !n.L; n.a = 'jubel'; yield 0.7; n.ga = 'renn'; n.v = 34; n.L = [[n.x, n.y, 0], [x + 38, y - 7], [n.platz[0], y - 7], n.platz]; n.u = 0; yield () => !n.L; n.a = 'steh'; })(); }
  L.forEach(n => { n.ga = 'renn'; n.v = 34; });
}
const lbFelder = (K, x, y) => [0, 1, 2, 3, 4].map(i => K.gr(x + 6 + i * 6.4, x + 11.6 + i * 6.4, y - 3, y + 3, ['#f2cf77', '#8fbfd8', '#f3a5bd', '#a3d694', '#f2b84b'][i], 0, gO(0.85))).join('');
LB.schule = {vor: 24, neu(o, l) {
  const tuer = l > 1 ? [100, 84] : [100, 81]; if (o.nacht) { // am Abend gehen sie mit Laternen um den Hof
    const W = [[36, 91], [170, 91], [186, 80], [150, 82], [118, 88], [82, 88], [48, 81]], n = 6; for (let i = 0; i < n; i++) { const g = i ? 0.74 : 1, k = lbM(o, {g, m: 'laterne', c: ['#7f6bb0', '#c65a50', '#5b8fbf', '#f2cf77', '#5fa278', '#e08b48'][i], v: 13, r: i, x: W[0][0] - i * 9 + 40, y: 91}); k.G = (function* () { for (;;) yield W.slice(1).concat([W[0]]); })(); } return;
  }
  const P = [{p: [[44, 88], [62, 80], [66, 93]], tu: lbWurf}, {p: [[150, 90], [158, 82]], tu: lbRunde}]; if (l) P.push({p: [[112, 91], [138, 91], [125, 91]], tu: lbSeil}); if (l > 1) P[1] = {p: [[146, 88], [142, 81], [150, 80]], tu: lbHuepf};
  lbF(o, lbPause(o, tuer, P, {kind: true, farb: ['#c65a50', '#5b8fbf', '#5fa278', '#f2cf77', '#7f6bb0', '#e08b48'], lang: 42, weg: 12, ruf: 'Pause!', ruf2: 'Ding dong', hoch: 26})); const t = lbM(o, {x: 80, y: 79, c: '#39577c', m: 'tasse', a: 'steh', s: 1}); lbF(o, (function* () { for (;;) { yield lbZ(o, 6, 12); t.s = -t.s; } })());
}};
