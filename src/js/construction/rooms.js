// Ein Zimmer aus dem Haus als Muster. Was in der Wand oder im Zimmer steckt, ist dabei
const voIn = (C, e) => C.has(Math.floor(e[2] / VOC) + ',' + Math.floor(e[3] / VOC));
function voMRaum(l, C) {
  const x0 = Math.min(...C.map(c => c[0])), y0 = Math.min(...C.map(c => c[1])), w = Math.max(...C.map(c => c[0])) - x0 + 1, h = Math.max(...C.map(c => c[1])) - y0 + 1, has = new Set(C.map(c => c.join())), W = [], F = {}, da = new Set();
  C.forEach(([x, y]) => { const f = S.vo.f[voK(l, x, y)]; if (f) F[(x - x0) + ',' + (y - y0)] = f; for (let i = 0; i < 4; i++) { const e = voKant(x, y, i), k = voK(l, ...e), v = S.vo.w[k]; if (!v || da.has(k)) continue; da.add(k); W.push([e[0] - x0, e[1] - y0, e[2], v[0], v[1], v[2], v[3]]); } });
  return {id: 'kopie', n: 'Kopie', raum: true, w, h, x0, y0, C: C.map(c => [c[0] - x0, c[1] - y0]), F, W, O: S.vo.o.filter(e => e[1] === l && voIt(e[0]).t !== 'd' && voIn(has, e)).map(e => [e[0], e[2] - x0 * VOC, e[3] - y0 * VOC, e[4], e[5], e[6]])};
}
// Hinstellen, läuft in voDo. umz: ein Umzug, die Farben außen bleiben dann
function voMSetz(M, l, gx, gy) {
  const o = S.vo, C = M.C.map(c => [c[0] + gx, c[1] + gy]), has = new Set(C.map(c => c.join())), b = o.b, R = voRaum();
  for (const [x, y] of C) { if (x < b[0] || y < b[1] || x >= b[2] || y >= b[3]) return voErr('Das passt nicht auf dein Grundstück.'); if (l && !R.inn[l - 1].has(x + ',' + y)) return voErr('Oben geht es nur über einem Zimmer weiter.'); if (R.inn[l].has(x + ',' + y)) return voErr('Dort ist schon ein Zimmer.'); }
  for (const [x, y] of C) for (const i of [1, 2]) { const n = VOND[i]; if (has.has((x + n[0]) + ',' + (y + n[1])) && o.w[voK(l, ...voKant(x, y, i))]) return voErr('Dort steht schon eine Wand oder ein Zaun.'); }
  Object.entries(M.F).forEach(([k, f]) => { const [x, y] = voZ(k); voBelag('f', f); o.f[voK(l, x + gx, y + gy)] = f; });
  const neu = [], alt = new Set(); M.W.forEach(e => { const k = voK(l, e[0] + gx, e[1] + gy, e[2]); if (e[3] !== 'w') { voZiehen(l, [[e[0] + gx, e[1] + gy, e[2]]], e[3]); if (e[6] && o.w[k] && !o.w[k][3]) { voNimm('tor', VOB.tor.p); o.w[k][3] = 'tor'; } return; } if (voIstW(o.w[k])) alt.add(k); else neu.push(k); }); if (neu.length) voMauern(l, neu);
  M.W.forEach(e => {
    if (e[3] !== 'w') return; const x = e[0] + gx, y = e[1] + gy, d = e[2], k = voK(l, x, y, d), w = o.w[k], c = [null, d ? [x - 1, y] : [x, y - 1], [x, y]]; if (!voIstW(w)) return;
    [1, 2].forEach(s => { const f = e[3 + s], inn = has.has(c[s].join()); if (!f || (!inn && (alt.has(k) || R.inn[l].has(c[s].join())))) return; voBelag('w', f); w[s] = f; }); if (e[6] && !w[3]) { voNimm(e[6], VOB[e[6]].p); w[3] = e[6]; }
  });
  for (const e of M.O) { const it = voIt(e[0]); if (voKaufO(it) === false) return false; o.o.push([e[0], l, Math.round(e[1] + gx * VOC), Math.round(e[2] + gy * VOC), e[3], e[4], e[5]]); }
}
// Ein Zimmer wegnehmen. Wände, hinter denen ein anderes Zimmer liegt, bleiben stehen
function voMWeg(l, C) {
  const has = new Set(C.map(c => c.join())), R = voRaum(), o = S.vo; o.o.filter(e => e[1] === l && voIt(e[0]).t !== 'd' && voIn(has, e)).forEach(voWegO);
  C.forEach(([x, y]) => { for (let i = 0; i < 4; i++) { const k = voK(l, ...voKant(x, y, i)), n = (x + VOND[i][0]) + ',' + (y + VOND[i][1]); if (o.w[k] && (has.has(n) || !R.inn[l].has(n))) voWegW(k); } }); C.forEach(c => { delete o.f[voK(l, ...c)]; });
}
function voMPreis(M) { // was ein Zimmer jetzt kostet, das Lager ist abgezogen
  let n = 0; const B = {}, L = {}, z = (id, p) => { if (!(id in L)) L[id] = VOM[id] || p === 'b' ? voLg(id) : inFree(id); return L[id]-- > 0; }, b = id => { if (!z(id === 'rund' ? '~rund' : id, 'b')) n += VOB[id].p; };
  L['~rund'] = voLg('rund'); M.W.forEach(e => { b(e[3] === 'w' ? 'wand' : e[3]); if (e[6]) b(e[6]); [e[4], e[5]].forEach(f => { if (f) B['w' + f] = voPreis('w', f); }); }); Object.values(M.F).forEach(f => { B['f' + f] = voPreis('f', f); });
  M.O.forEach(e => { if (!z(e[0])) n += voIt(e[0]).p; }); return n + Object.values(B).reduce((a, c) => a + c, 0);
}
// Bild eines Musters: dieselbe Szene, nur mit einem leeren Grundstück gerechnet
const voMB = {}; let voOhne = false;
function voMBild(M) {
  const key = JSON.stringify([voV(), gsK(), gsSea(), M.C.length, M.F, M.W, M.O]); if (voMB[key]) return voMB[key]; if (Object.keys(voMB).length > 60) Object.keys(voMB).slice(0, 30).forEach(k => { delete voMB[k]; });
  const al = [S.vo, ui.vm, ui.vl, ui.vs, voQ, voFx, voDK, voRm], v = {v: 1, b: [0, 0, M.w, M.h], n: 0, w: {}, f: {}, o: [], r: [], l: {}, m: {}, g: {}}; M.W.forEach(e => { v.w[voK(0, e[0], e[1], e[2])] = [e[3], e[4] || voPutz(), e[5] || voPutz(), e[6]]; }); Object.entries(M.F).forEach(([k, f]) => { v.f['0,' + k] = f; }); M.O.forEach(e => v.o.push([e[0], 0, e[1], e[2], e[3], e[4], e[5]]));
  let b; try { S.vo = v; ui.vm = 'raum'; ui.vl = 0; ui.vs = -1; voFx = null; voRm = {k: '', v: null}; voOhne = true; b = voSzene(); } finally { [S.vo, ui.vm, ui.vl, ui.vs, voQ, voFx, voDK, voRm] = al; voOhne = false; }
  return (voMB[key] = {d: b.defs.slice(inDefs().length), g: b.g + b.s.replace(/ data-[owd]="[^"]*"/g, '')});
}
function voMKachel(M) { // kleines Bild für den Shop, immer aus demselben Blick
  const v = ui.vv; ui.vv = 0; let b; try { b = voMBild(M); } finally { ui.vv = v; } const x = IA * 100, y = IB * 100, h = M.raum ? IC * VOH : 90; return voSm([-M.h * x - 12, -h - 8, (M.w + M.h) * x + 24, (M.w + M.h) * y + h + 20].map(gn).join(' '), b.d + b.g).replace(/hg-v/g, 'gt-z').replace(/hg-/g, 'gt-');
}
const voMOrt = (gx, gy, l) => { const a = voW(gx * VOC, gy * VOC); return 'translate(' + gn(voSx(a[0], a[1])) + ' ' + gn(voSy(a[0], a[1], l * VOH)) + ')'; };
// Vorschau eines Musters an einer Stelle: Bild, Felder, Schild
function voMGeist(M, gx, gy, l, err, pt) {
  const b = voMBild(M), m = voW((gx + M.w / 2) * VOC, (gy + M.h / 2) * VOC), z = l * VOH; return '<g opacity="' + (err ? 0.4 : 0.85) + '" transform="' + voMOrt(gx, gy, l) + '">' + b.d + b.g + '</g><path class="' + (err ? 'vo-no' : 'vo-ok') + '" d="' + M.C.map(c => voFq(c[0] + gx, c[1] + gy, z)).join('') + '"/>' + voSchr(voSx(m[0], m[1]), voSy(m[0], m[1], z + (M.raum ? VOH : 90)), err || M.w + ' × ' + M.h + ' m · ' + pt, !!err);
}
const voMuster = T => voMDreh(T.M, ui.vr || 0), voMPlatz = (M, z) => { const b = S.vo.b, k = (v, a, e) => Math.max(a, Math.min(e, v)); return [k(z.cx - Math.floor((M.w - 1) / 2), b[0], b[2] - M.w), k(z.cy - Math.floor((M.h - 1) / 2), b[1], b[3] - M.h)]; };
// --- Ein ausgewähltes Zimmer. ui.vz ist ein Feld darin
const voZs = () => voZs2(ui.vz);
function voZs2(k) { if (!k) return null; const [l, x, y] = voZ(k), i = voRaum().rm[l] && voRaum().rm[l][x + ',' + y]; if (i == null || voM() === 'dach' || l !== voL()) return null; const C = voRaum().rl[l][i], xs = C.map(c => c[0]), ys = C.map(c => c[1]), E = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; return {l, C, E, re: C.length === (E[2] - E[0] + 1) * (E[3] - E[1] + 1)}; }
const voZtext = Z => (Z.re ? (Z.E[2] - Z.E[0] + 1) + ' × ' + (Z.E[3] - Z.E[1] + 1) + ' m, ' : '') + Z.C.length + ' m²';
function voZwahl(z) { // Tipp ohne Werkzeug: das Zimmer unter dem Zeiger
  if (voM() === 'dach') return ''; let c = [z.cx, z.cy]; if (z.er === 'w' && +z.w[0] === z.e) { const [, x, y, d] = voZ(z.w), a = d ? [x - 1, y] : [x, y - 1], v = voSeite(z.w) === 1 ? a : [x, y]; c = voDrin(z.e, ...v) ? v : v === a ? [x, y] : a; } return voDrin(z.e, ...c) ? voK(z.e, ...c) : '';
}
function voZneu(l, C, M, gx, gy, dx, dy) { // umsetzen: wegnehmen und an der neuen Stelle aufbauen, die Dachfarbe zieht mit
  const has = new Set(C.map(c => c.join())); voMWeg(l, C); if (dx || dy) S.vo.r.forEach(r => { if (has.has(r[0] + ',' + r[1])) { r[0] += dx; r[1] += dy; } }); return voMSetz(M, l, gx, gy);
}
// Eine Wand des Zimmers ziehen. s Seite 0 links, 1 hinten, 2 rechts, 3 vorn (kleineres x, kleineres y, größeres x, größeres y), n Felder nach außen
function voWandZ(Z, s, n) {
  const {l, E} = Z, o = S.vo, w = s & 1, a = s < 2 ? -1 : 1, R = voRaum(), has = new Set(Z.C.map(c => c.join())), q0 = E[w ? 0 : 1], q1 = E[w ? 2 : 3], p = E[s] + (a > 0 ? 1 : 0), neu = p + a * n, F = (u, v) => (w ? [v, u] : [u, v]), K = (u, v, d) => voK(l, ...F(u, v), d); // u quer zur Wand, v an ihr entlang
  if (E[s < 2 ? s + 2 : s - 2] * a >= (E[s] + a * n) * a + (n < 0 ? 0.5 : 0)) return voErr('Ein Meter muss bleiben.'); const da = w ? 0 : 1, dq = w ? 1 : 0, alt = []; for (let v = q0; v <= q1; v++) alt.push(S.vo.w[K(p, v, da)]);
  const st = []; for (let i = 0; i < Math.abs(n); i++) st.push(n > 0 ? (a > 0 ? p + i : p - 1 - i) : a > 0 ? p - 1 - i : p + i); // Streifen, der dazukommt oder wegfällt
  if (n > 0) for (const u of st) for (let v = q0; v <= q1; v++) { const c = F(u, v); if (c[0] < o.b[0] || c[1] < o.b[1] || c[0] >= o.b[2] || c[1] >= o.b[3]) return voErr('Hier endet dein Grundstück.'); if (R.inn[l].has(c.join())) return voErr('Dort ist schon ein Zimmer.'); if (l && !R.inn[l - 1].has(c.join())) return voErr('Oben geht es nur über einem Zimmer weiter.'); if (v < q1 && o.w[K(u, v + 1, dq)]) return voErr('Dort steht schon eine Wand oder ein Zaun.'); }
  const hang = o.o.filter(e => { const it = voIt(e[0]); return e[1] === l && it.t === 'w' && voIn(has, e) && Math.abs(e[w ? 3 : 2] - p * VOC) < 12 && (e[4] & 1) === (w ? 0 : 1); }), rand = u => [q0, q1 + 1].map(v => [K(u, v, dq), v]);
  for (let v = q0; v <= q1; v++) { const k = K(p, v, da), c = F(a > 0 ? p : p - 1, v); if (n > 0 || !R.inn[l].has(c.join())) voWegW(k); }
  if (n < 0) st.forEach(u => { rand(u).forEach(([k, v]) => { const c = F(u, v === q0 ? v - 1 : v); if (o.w[k] && !R.inn[l].has(c.join())) voWegW(k); }); for (let v = q0; v <= q1; v++) { const c = F(u, v); delete o.f[voK(l, ...c)]; } });
  const ks = []; for (let v = q0; v <= q1; v++) ks.push(K(neu, v, da)); const li = n > 0 ? rand(st[0] - a).map(([k]) => o.w[k]) : [];
  if (n > 0) st.forEach(u => { rand(u).forEach(([k]) => ks.push(k)); for (let v = q0; v <= q1; v++) { const f = o.f[voK(l, ...F(a > 0 ? p - 1 : p, v))]; if (f) o.f[voK(l, ...F(u, v))] = f; } });
  const vor = new Set(ks.filter(k => voIstW(o.w[k]))); voMauern(l, ks);
  alt.forEach((e, i) => { const k = ks[i], f = o.w[k]; if (!e || !f || vor.has(k)) return; f[1] = e[1]; f[2] = e[2]; if (e[3]) { voNimm(e[3], VOB[e[3]].p); f[3] = e[3]; } }); if (n > 0) st.forEach(u => rand(u).forEach(([k], i) => { const e = li[i], f = o.w[k]; if (e && f && !vor.has(k)) { f[1] = e[1]; f[2] = e[2]; } }));
  hang.forEach(e => { e[w ? 3 : 2] += a * n * VOC; });
}
// Griffe an den vier Wänden eines rechteckigen Zimmers
function voGriffe(Z) {
  const [x0, y0, x1, y1] = Z.E, k = ui.voC ? ui.voC.k : 1, z = Z.l * VOH, g0 = Math.max(0.55, 0.23 / k), G = [[x0 - g0, (y0 + y1 + 1) / 2, 0], [(x0 + x1 + 1) / 2, y0 - g0, 1], [x1 + 1 + g0, (y0 + y1 + 1) / 2, 0], [(x0 + x1 + 1) / 2, y1 + 1 + g0, 1]], H = new Set(Z.C.map(c => c.join())); let r = ''; Z.C.forEach(([x, y]) => VOND.forEach((n, j) => { if (H.has((x + n[0]) + ',' + (y + n[1]))) return; const e = voKant(x, y, j), a = voW(e[0] * VOC, e[1] * VOC), b = voW((e[0] + (e[2] ? 0 : 1)) * VOC, (e[1] + (e[2] ? 1 : 0)) * VOC); r += 'M' + iRe(a[0], a[1], z) + 'L' + iRe(b[0], b[1], z); })); let s = '<path class="vo-zf" d="' + Z.C.map(c => voFq(c[0], c[1], z)).join('') + '"/><path class="vo-zr" d="' + r + '"/>'; if (!Z.re) return s;
  G.forEach((g, i) => { const a = voW(g[0] * VOC, g[1] * VOC), b = voW((g[0] + (g[2] ? 0 : 1)) * VOC, (g[1] + (g[2] ? 1 : 0)) * VOC), wi = Math.atan2(voSy(b[0], b[1]) - voSy(a[0], a[1]), voSx(b[0], b[1]) - voSx(a[0], a[1])) * 180 / Math.PI; s += '<g class="vo-plus vo-gr" data-h="' + i + '" transform="translate(' + gn(voSx(a[0], a[1])) + ' ' + gn(voSy(a[0], a[1], z)) + ') scale(' + Math.round(1000 / k) / 1000 + ')"><circle r="22" fill="transparent"/><circle class="vo-pk" r="15"/><path transform="rotate(' + gn(wi) + ')" d="M-8 0H8M-4.5-4L-8.5 0-4.5 4M4.5-4L8.5 0 4.5 4"/></g>'; }); return s;
}
// Ziehen an Zimmer oder Griff: d ist die laufende Bewegung
function voZzieh(d, z) {
  const Z = d.Z, r = {}; if (d.m === 'schub') { const w = d.h & 1, v = w ? z.gy - d.z.gy : z.gx - d.z.gx; r.n = d.h < 2 ? -v : v; r.key = 'h' + r.n; } else { r.dx = z.cx - d.z.cx; r.dy = z.cy - d.z.cy; r.key = r.dx + ',' + r.dy; }
  if (d.key === r.key) return; d.key = r.key; const f = voZtat(d, r); if (f) { const t = voProbe(f); r.err = t.err === ' ' ? '' : t.err; r.pt = t.n || t.nt ? voPreisT(t) : 'kostenlos'; } r.f = f; ui.vzz = Object.assign({d}, r); voUeb();
}
function voZtat(d, r) { const Z = d.Z; if (d.m === 'schub') return r.n ? () => voWandZ(Z, d.h, r.n) : null; return r.dx || r.dy ? () => voZneu(Z.l, Z.C, d.M, d.M.x0 + r.dx, d.M.y0 + r.dy, r.dx, r.dy) : null; }
function voZbild() { // Vorschau dazu
  const q = ui.vzz, d = q.d, Z = d.Z; if (d.m === 'zimmer') return voMGeist(d.M, d.M.x0 + q.dx, d.M.y0 + q.dy, Z.l, q.err, q.f ? q.pt : 'ziehen'); const E = Z.E.slice(), a = d.h < 2 ? -1 : 1; E[d.h] += a * q.n; if (E[2] < E[0] || E[3] < E[1]) return voGriffe(Z);
  const C = []; for (let x = E[0]; x <= E[2]; x++) for (let y = E[1]; y <= E[3]; y++) C.push([x, y]); const w = E[2] - E[0] + 1, t = E[3] - E[1] + 1, m = voW((E[0] + w / 2) * VOC, (E[1] + t / 2) * VOC), z = Z.l * VOH, R = []; for (let x = E[0]; x <= E[2]; x++) R.push([x, E[1], 0], [x, E[3] + 1, 0]); for (let y = E[1]; y <= E[3]; y++) R.push([E[0], y, 1], [E[2] + 1, y, 1]);
  return '<g class="' + (q.err ? 'vo-no' : 'vo-ok') + '"><path d="' + C.map(c => voFq(c[0], c[1], z)).join('') + '"/><g class="vo-li">' + R.map(e => voLin(Z.l, e, 90)).join('') + '</g></g>' + voSchr(voSx(m[0], m[1]), voSy(m[0], m[1], z), q.err || w + ' × ' + t + ' m · ' + w * t + ' m²' + (q.f ? ' · ' + q.pt : ''), !!q.err);
}
function voZende(d, q) { // loslassen
  if (!q || !q.f) { voUeb(); return; } const alt = ui.vz, [l, x, y] = voZ(alt), E = d.Z.E; ui.vz = d.m === 'zimmer' ? voK(l, x + q.dx, y + q.dy) : d.h < 2 ? voK(l, E[2], E[3]) : voK(l, E[0], E[1]); if (!voDo(q.f, d.m === 'zimmer' ? 'Das Zimmer steht an seinem neuen Platz.' : '')) { ui.vz = alt; voUeb(); }
}
function voZact(act) { // Knöpfe der Karte
  const Z = voZs(); if (!Z) return; const M = voMRaum(Z.l, Z.C); if (act === 'vozkop') { voZu(); ui.vcp = M; ui.vt = 'm:kopie'; ui.vr = 0; render(); voSee(); return; }
  if (act === 'vozweg') { voZu(); voDo(() => voMWeg(Z.l, Z.C), 'Alles aus dem Zimmer liegt jetzt im Lager.'); return; }
  const D = voMDreh(M, 1); const alt = ui.vz; ui.vz = voK(Z.l, D.C[0][0] + M.x0, D.C[0][1] + M.y0); if (!voDo(() => voZneu(Z.l, Z.C, D, M.x0, M.y0, 0, 0))) { ui.vz = alt; voUeb(); } inFoc('#gsbuy [data-act=vozdre]');
}
// --- Pipette: nimmt in die Hand, was unter dem Zeiger liegt
function voPip(z) {
  let t = '', c = 0, r = 0, n = ''; const w = z.w && S.vo.w[z.w];
  if (z.er === 'o' && z.o >= 0) { const e = S.vo.o[z.o]; t = e[0] === 'treppe' ? 'b:treppe' : 'o:' + e[0]; c = e[5]; r = e[4]; n = voIt(e[0]).n; } else if (w) { t = !voIstW(w) ? 'b:' + w[0] : w[3] ? 'b:' + w[3] : 'p:' + w[voSeite(z.w)]; } else if (z.d) { ui.vt = 'b:dach'; ui.vsd = z.d; ui.vm = 'dach'; ui.vtab = 'dach'; render(); return; } else { const f = S.vo.f[voK(z.e, z.cx, z.cy)]; if (f) t = 'f:' + f; }
  if (!t) { toast('Hier ist nichts, was die Pipette aufnehmen kann.'); return; } voZu(); ui.vt = t; ui.vfa = c; ui.vr = r; ui.vfr = false; const T = voTyp(); if (!T) { voZu(); render(); return; }
  if (voM() === 'dach' && !(T.it && VOM[T.id]) && T.a !== 'p') { ui.vm = 'raum'; } ui.vtab = voTabF(T); render(); toast((n || (T.b ? T.b.n : (T.a === 'p' ? VOWF : VOFF)[T.id][1])) + ' aufgenommen.');
}
const voTabF = T => (T.a === 'b' ? (T.b.k === 'd' ? 'dach' : 'bauen') : T.a === 'm' ? 'zimmer' : T.a === 'p' || T.a === 'f' ? 'farbe' : !VOM[T.id] ? (T.it.g === 'moebel' ? 'moebel' : 'deko') : T.it.g === 'dach' ? 'aufs' : T.it.g === 'bau' ? 'bauen' : T.it.g); // Reiter, in dem etwas liegt
const voRas = () => !voFv && !voOhne && ui.vgr !== false && (!!ui.vt || !!ui.vz || !!ui.vmv);
// --- Neues fällt an seinen Platz, der Preis steigt am Zeiger auf
let voPt0 = null;
const voMerk = () => ({o: new Set(S.vo.o.map(e => e.join())), w: new Set(Object.keys(S.vo.w).map(k => k + S.vo.w[k][0] + S.vo.w[k][3]))});
function voNeu(a, t) {
  const g = document.getElementById('vosc'), st = document.getElementById('gsstage'); if (!g || !st || matchMedia('(prefers-reduced-motion:reduce)').matches) return; let n = 0; S.vo.o.forEach((e, i) => { if (n < 40 && !a.o.has(e.join())) { const el = g.querySelector('[data-o="' + i + '"]'); if (el) { el.classList.add('neu'); n++; } } }); n = 0; Object.keys(S.vo.w).forEach(k => { if (n < 90 && !a.w.has(k + S.vo.w[k][0] + S.vo.w[k][3])) { const el = g.querySelector('[data-w="' + k + '"]'); if (el) { el.classList.add('neu'); n++; } } });
  if (!voPt0 || !(t.n || t.nt)) return; const s = document.createElement('span'); s.className = 'vo-geld'; s.setAttribute('aria-hidden', 'true'); s.textContent = 'Minus ' + voBeide(t.n, t.nt); s.style.left = voPt0[0] + 'px'; s.style.top = voPt0[1] + 'px'; s.addEventListener('animationend', () => s.remove()); st.appendChild(s);
}
// --- Was der Shop zeigt, hängt vom Stockwerk ab
const voStu = () => (voM() === 'dach' ? 'd' : voL()), VOTS = {d: ['dach', 'aufs', 'farbe'], 0: ['bauen', 'zimmer', 'farbe', 'moebel', 'deko', 'garten', 'aussen'], 1: ['bauen', 'zimmer', 'farbe', 'moebel', 'deko', 'balkon'], 2: ['bauen', 'zimmer', 'farbe', 'moebel', 'deko', 'balkon']};
const VOBAF = {tuer: '0', ltuer: '0', mtuer: '0', treppe: '01', dach: '', pip: '', weg: '', latte: '0', hecke: '0', mauer: '0', metal: '0', sicht: '012', tor: '0', land: '0'}; // auf welchem Stockwerk ein Bauteil im Shop liegt, ohne Eintrag überall
const VOPA = {0: ['wohn', 'kueche', 'flur'], 1: ['schlaf', 'bad', 'kind'], 2: ['lern', 'hobby', 'kind', 'dach', 'turm']}, VOCH = [['wohn', 'Wohnen'], ['kueche', 'Küche'], ['flur', 'Flur'], ['schlaf', 'Schlafen'], ['bad', 'Bad'], ['kind', 'Kinder'], ['lern', 'Lernen'], ['hobby', 'Hobby']];
const VOFAS = id => (id[0] === 'p' && !voDa('w', id) && VOWALL.some(w => w[0] === id && !w[3])) || ['ziegel', 'holz', 'stein', 'lattung', 'klinkr', 'fachw', 'schind', 'beton'].includes(id);
const VOFLI = ['metro', 'badbl'];
const voTabs = () => VOTS[voStu()].map(id => VOTAB.find(t => t[0] === id)), voBaut = () => { const s = voStu(); return VOBAU.filter(b => { const f = VOBAF[b.id]; return f == null || (f && f.includes(s)); }).map(b => (b.id === 'gtuer' && s ? Object.assign({}, b, {n: 'Balkontür'}) : b)); };
const voPassR = (it, r) => (' ' + (it.rm || '') + ' ').includes(' ' + r + ' ') || (r === 'hobby' && / turm | dach /.test(' ' + it.rm + ' '));
const voChip = () => (['pass', 'alle'].concat(VOCH.map(c => c[0])).includes(ui.vch) ? ui.vch : 'pass');
function voItems(t) {
  if (t === 'aufs') return VODACHI; if (t === 'balkon') return VOI.filter(i => i.balk); if (t === 'garten' || t === 'aussen') return VOI.filter(i => i.g === t);
  const c = voChip(), s = voStu(), L = INI.filter(i => i.t !== 'g' && (!i.gift || inFree(i.id) > 0) && (t === 'moebel') === (i.g === 'moebel')).concat(VOI.filter(i => i.g === t)); return c === 'alle' ? L : c === 'pass' ? L.filter(i => (VOPA[s] || VOPA[0]).some(r => voPassR(i, r))) : L.filter(i => voPassR(i, c));
}
const voChips = () => { const c = voChip(), s = voStu(); return '<div class="vo-ch" role="group" aria-label="Raum">' + [['pass', ['Fürs Erdgeschoss', 'Für den 1. Stock', 'Für den 2. Stock'][s] || 'Passend'], ...VOCH, ['alle', 'Alle']].map(q => '<button type="button" data-act="voch" data-c="' + q[0] + '" aria-pressed="' + (c === q[0]) + '">' + q[1] + '</button>').join('') + '</div>'; };
function voDachTab() {
  const R = voRaum(), hat = R.inn[0].size; if (!hat) return '<p class="vo-leer">Bau zuerst im Erdgeschoss ein Zimmer, dann wächst das Dach von selbst.</p>'; const d = voDachW(), [f, c] = voDachS(...d);
  return '<div class="vo-dt"><div class="gstiles">' + VODF.map(q => '<button type="button" class="gstile is-can" data-act="vodach" data-f="' + q[0] + '" aria-pressed="' + (f === q[0]) + '"><span class="gsth" aria-hidden="true">' + voDfPic(q[0]) + '</span><b>' + inShy(q[1]) + '</b><span class="gst gow">kostenlos</span></button>').join('') + '</div><div class="paints vo-pa"><div class="swrow"><h3>Dachfarbe</h3><div class="vo-dfa" role="group" aria-label="Dachfarbe">' + voDfs().map(q => '<button type="button" class="indot" data-act="vodach" data-c="' + q[0] + '" aria-pressed="' + (c === q[0]) + '" title="' + q[1] + '" aria-label="Farbe ' + q[1] + '"><i style="background:' + q[2] + '"></i></button>').join('') + '</div></div></div></div>';
}
const voDfP = {}; function voDfPic(f) { if (!voDfP[f]) { const F = []; for (let x = 0; x < 4; x++) for (let y = 0; y < 3; y++) F.push([x, y]); const v = ui.vv; ui.vv = 0; try { voDfP[f] = voSm(f === 'spitz' || f === 'turm' ? '-235 -270 540 560' : '-235 -200 540 490', voBox([0, 400, 0, 300, -110, 0], '#f1e7d2') + voSort(voDach(F, f, PAINT.roof[0][2], 0, 'summer', 'creme', {})).map(p => p.s).join('')); } finally { ui.vv = v; } } return voDfP[f]; }
// Das Dach, um das es gerade geht: das angetippte, sonst das oberste
const voDachW = () => { const d = ui.vsd ? ui.vsd.split(',').map(Number) : null, H = voRaum().hl; return d && H[d[0]] && H[d[0]][d[1]] ? d : [voTop(), 0]; };
