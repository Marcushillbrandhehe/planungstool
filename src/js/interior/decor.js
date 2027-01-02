// Nackte Glühbirne, bis eine Hängelampe kommt. Fußpunkt ist die Unterkante der Birne
const iBulb = on => gL('M0-22V-52', '#4a4550', 1.6) + iLa([[70, 5], [72, 7]], '#e9e2d3') + iEl(72, 7, '#fbf7ee') + iC(-3.6, -23, 7.2, 8, '#33323c', 1.4) + (on ? gC(0, -7, 24, 'url(#hg-igl)') : '') + gC(0, -8, 7.4, on ? '#fff6cf' : '#e9e5da') + gL('M-3-9l1.5 3 1.5-3 1.5 3 1.5-3', on ? '#f0a44c' : '#a9a294', 0.9) + gC(-2.4, -11, 1.7, '#fff', gO(0.8));
// --- Stand: S.hm = {v 2, r zuletzt besuchtes Zimmer, w und f Tapete und Boden je Zimmer, b gekaufte Tapeten und Böden, own Anzahl je Stück,
// p je Zimmer die aufgestellten Stücke, u Zimmer mit ausgeschalteter Glühbirne, g Geschenk zum Einzug verteilt}. Alles bleibt auf dem Gerät.
// Ein Stück ist [Kennung, x, y, Farbe, Drehung, Licht aus, Höhe, optionales Design, optionale Bauform]. Boden, Teppich und Decke: x, y der Mitte in cm, Drehung 0 bis 3; kleine Stücke dazu
// die Höhe, auf der sie stehen. Wand: x Abstand von der Ecke, y Höhe der Mitte, Drehung 0 rechte und 1 linke Wand. Vorhänge: x Nummer des Fensters.
const INMAX = 40, INCNT = 12, INHZ = 150; // Stücke je Zimmer, gleiche Stücke im Haus, Höhe der Hängelampe
const inPl = r => S.hm.p[r] || (S.hm.p[r] = []), inOwn = id => S.hm.own[id] || 0;
const inCnt = id => INROOM.reduce((t, r) => t + ((S.hm && S.hm.p[r.id]) || []).filter(e => e[0] === id).length, 0) + voCnt(id), inFree = id => inOwn(id) - inCnt(id);
const inNum = v => Math.round(v * 2) / 2;
const inIt = id => {
  if (Object.prototype.hasOwnProperty.call(INM, id)) return INM[id];
  const m = /^v(\d+)$/.exec(id), r = m ? +m[1] : 0; if (!vzOk(r)) return null;
  return {...vzDef(r).piece, id, v: r, p: 0, n: vzName(r)};
};
// Ein gespeichertes Stück auf gültige Werte bringen
function inEin(r, e) {
  const a = inBasis(r, e);
  if (a && e[7] && inStyleValid(e[7])) { a[6] ??= 0; a[7] = e[7]; }
  if (a && (e[8] === 1 || e[8] === 2) && inFormNames(inIt(a[0]))) { a[6] ??= 0; a[7] ??= 0; a[8] = e[8]; }
  return a;
}
function inBasis(r, e) {
  const it = inIt(e[0]); if (!it) return null; const N = (v, a, z) => Math.max(a, Math.min(z, inNum(+v || 0))), c = Math.max(0, Math.min(9, Math.floor(+e[3] || 0))), off = e[5] ? 1 : 0, n = it.t === 'w' ? 2 : it.ro || 1, q = ((Math.floor(+e[4] || 0) % n) + n) % n;
  if (it.t === 'g') return [it.id, N(Math.floor(+e[1] || 0), 0, (r.wn || r.w.length) - 1), 0, c, 0, 0];
  if (it.t === 'w') return [it.id, N(e[1], 0, q ? INT : INL), N(e[2], 0, 300), c, q, off];
  return [it.id, N(e[1], 0, INL), N(e[2], 0, INT), c, q, off].concat(it.t === 's' ? [N(e[6], 0, 300)] : []);
}
function normHm(o) { grO = o; try { return normHm1(o); } finally { grO = null; } }
function normHm1(o) {
  const ob = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), hop = (q, k) => Object.prototype.hasOwnProperty.call(q, k), h = ob(o.hm), c = {};
  const n = {v: 2, roomRewards: 1, r: hop(INR, h.r) ? h.r : INROOM[0].id, w: {}, f: {}, b: {}, own: {}, p: {}, u: {}, g: h.g ? 1 : 0};
  n.styles = IN_STYLES.map((_, i) => i).filter(i => IN_STYLES[i].price && Array.isArray(h.styles) && h.styles.includes(i));
  Object.entries(ob(h.b)).forEach(([k, d]) => { const m = /^([wf])-([a-z]+)$/.exec(k); if (m && (m[1] === 'w' ? INWALL : INFLOOR).some(q => q[0] === m[2])) n.b[k] = okD(d) ? d : ''; });
  Object.entries(ob(h.own)).forEach(([k, v]) => { const z = Math.min(INCNT, Math.floor(+v || 0)); if (hop(INM, k) && z > 0) n.own[k] = z; });
  INROOM.forEach(r => {
    [['w', INWALL, r.wall], ['f', INFLOOR, r.floor]].forEach(([k, l, d]) => { const v = ob(h[k])[r.id]; n[k][r.id] = l.some(q => q[0] === v) && (v === d || hop(n.b, k + '-' + v)) ? v : d; });
    if (ob(h.u)[r.id]) n.u[r.id] = 1;
    const l = (Array.isArray(ob(h.p)[r.id]) ? h.p[r.id] : []).slice(0, INMAX).filter(e => {
      if (!Array.isArray(e) || typeof e[0] !== 'string' || !Number.isFinite(e[1]) || !Number.isFinite(e[2])) return false;
      // Sammelstücke stehen drinnen, draußen oder in der Vitrine, zusammen nie öfter als gefunden
      const v = /^v([1-9]\d{0,2})$/.exec(e[0]), z = v && o.vz && o.vz.g[+v[1]], max = z ? z[0] - o.vz.p.filter(q => q[0] === +v[1]).length : hop(n.own, e[0]) ? n.own[e[0]] : 0;
      c[e[0]] = (c[e[0]] || 0) + 1; return c[e[0]] <= max;
    });
    // Beim Umstieg zuerst vorhandene Möbel einpassen, dann die früheren Miniaturen.
    // Wenn es zu eng ist, bleibt das Möbel in der Vitrine verfügbar.
    if (!h.roomRewards) l.sort((a, b) => Number(/^v\d+$/.test(a[0])) - Number(/^v\d+$/.test(b[0])));
    const pieces = h.v === 2 ? l.map(e => inEin(r, e)).filter(Boolean) : inAlt(r, l);
    for (const e of pieces) if (e[7] && !inStyleOwned(n, e[7])) e[7] = 0;
    n.p[r.id] = inRuck(r, pieces);
  });
  // Nur die Ausführung der tatsächlich eingelagerten Exemplare speichern.
  n.kept = {};
  for (const [id, looks] of Object.entries(ob(h.kept))) {
    const it = inIt(id);
    if (!it?.v || !Array.isArray(looks)) continue;
    const free = (o.vz?.g?.[it.v]?.[0] || 0) - Object.values(n.p).flat().filter(e => e[0] === id).length;
    if (free > 0) n.kept[id] = looks.slice(-free).filter(Array.isArray).map(([color, off, style, form]) =>
      [Number.isInteger(color) && color >= 0 && color < 10 ? color : 0, off ? 1 : 0, inStyleOwned(n, style) ? style : 0, form === 1 || form === 2 ? form : 0]);
  }
  o.hm = n; return o;
}
// Große Stücke stehen nie ineinander, je Fenster hängt ein Paar Vorhänge. Was keinen Platz findet, kommt ins Lager
function inRuck(r, l) {
  const E = {r, L: [], F: []}, g = {};
  return l.filter((e, i) => {
    const it = inIt(e[0]); if (it.t === 'g') { if (g[e[1]]) { const j = r.w.findIndex((w, k) => !g[k] && !w.gn); if (j < 0) return false; e[1] = j; } g[e[1]] = 1; return true; }
    if (it.t !== 'b') return true; const q = inPlatz(it, e[4], e[1], e[2], E); if (!q) return false; e[1] = inNum(q.x); e[2] = inNum(q.y); E.L.push(inObj(r, e, i, it)); return true;
  });
}
// Hinein geht es, sobald Wände, Dach und Tür stehen. ui.in ist das Zimmer, in dem man gerade steht
const inOk = () => ['walls', 'roof', 'door'].every(owns), inRoomOk = r => !r.need || owns(r.need);
const inNow = () => { const r = inNowR(); if (r) inMasAn(r); return r; };
const inNowR = () => (ui.in && INR[ui.in] && view === 'haus' && ui.hv !== 'nb' && ui.hv !== 'vz' && ui.hv !== 'st' && !ui.arr && inOk() && inRoomOk(INR[ui.in]) ? INR[ui.in] : null);
const INPLU = ['kerzen', 'umzug', 'gard']; // Mehrzahl
// --- Ein aufgestelltes Stück: X Y z Fußpunkt im Zimmer, r Drehung oder Wand, q Kasten darum, w Ort in Worten
const inHalb = (it, r) => (r & 1 ? [(it.d || it.w) / 2, it.w / 2] : [it.w / 2, (it.d || it.w) / 2]), inCw = (it, r) => (it.cw ? [it.cw / 2, it.cw / 2] : inHalb(it, r));
function inObj(R, e, i, it) {
  const o = {i, e, it, r: e[4], z: 0};
  if (it.t === 'g') { const w = R.w[e[1]] || R.w[0]; Object.assign(o, {j: e[1], r: w.k, p: w.gp || w.p, z: w.z + w.h / 2, ww: w.gw || w.w, wh: w.h, w: 'am Fenster'}); }
  else if (it.t === 'w') Object.assign(o, {p: e[1], z: e[2], w: e[4] ? 'an der linken Wand' : 'an der rechten Wand'});
  if (it.t === 'g' || it.t === 'w') { // auf der Wand
    const d = it.dp || 0, k = o.r, a = o.p - (o.ww || it.w) / 2, b = o.p + (o.ww || it.w) / 2, z = [o.z - (o.wh || it.h) / 2, o.z + (o.wh || it.h) / 2]; o.X = k ? d / 2 : o.p; o.Y = k ? o.p : d / 2;
    o.q = (k ? [0, d || 4, a, b] : [a, b, 0, d || 4]).concat(z); return o;
  }
  o.X = e[1]; o.Y = e[2]; if (it.t === 'c') { o.z = INHZ; o.w = 'an der Decke'; }
  const [x, y] = inHalb(it, o.r); o.q = [o.X - x, o.X + x, o.Y - y, o.Y + y, o.z, o.z + it.h];
  if (it.t === 'b') o.w = o.q[2] < 12 && o.Y < o.X ? 'an der rechten Wand' : o.q[0] < 12 ? 'an der linken Wand' : o.X + o.Y > 640 ? 'vorn im Zimmer' : 'mitten im Zimmer'; else if (it.t === 'r') o.w = 'auf dem Boden';
  return o;
}
const inSx = o => (o.fx == null ? iX(o.X, o.Y) : o.fx), inSy = o => (o.fx == null ? iY(o.X, o.Y, o.z) : o.fy); // fx fy: hängt beim Ziehen gerade in der Luft
const inBox = o => { const b = inPb(o.it, o.r, o.ww, o.wh), x = inSx(o) + b[0], y = inSy(o) + b[1]; return [x, y, x + b[2], y + b[3]]; }; // Rahmen im Bild
const INON = {insel: 'auf der Kücheninsel', sofa: 'auf dem Sofa', sessel: 'auf dem Sessel', bett: 'auf dem Bett', himmel: 'auf dem Himmelbett', couch: 'auf dem Couchtisch', kamin: 'auf dem Kaminsims', regal: 'auf dem Bücherregal', desk: 'auf dem Schreibtisch', esst: 'auf dem Esstisch', spuele: 'neben der Spüle', unter: 'auf dem Unterschrank', kuehl: 'auf dem Kühlschrank', schrank: 'auf dem Kleiderschrank', nachtt: 'auf dem Nachttisch', kommode: 'auf der Kommode', klavier: 'auf dem Klavier', umzug: 'auf den Kartons', brett: 'auf dem Wandregal', hschrank: 'auf dem Hängeschrank'};
// Zimmer ohne die Stücke in skip: große Stücke L und alle Ablagen F [q Fläche, z Höhe, k Stück], dazu die Fensterbänke
const inSims = r => r.w.map((w, k) => { if (w.ru) return null; const a = w.p - w.w / 2 - (w.sl || 11), b = w.p + w.w / 2 + (w.sr || 11); return {q: w.k ? [0, INSILL, a, b] : [a, b, 0, INSILL], z: w.z - 3, k: 'f' + k, w: 'auf der Fensterbank'}; }).filter(Boolean);
function inEnv(r, skip) {
  const E = {r, L: [], F: owns('win') ? inSims(r) : [], z: tuPl(r)};
  inPl(r.id).forEach((e, i) => { const it = inIt(e[0]); if (it && it.t !== 's' && !(skip && skip.includes(i))) E.L.push(inObj(r, e, i, it)); });
  E.L.forEach(o => inFlae(o).forEach(f => E.F.push(f))); return E;
}
const inFlae = o => (o.it.top || []).map(t => { const b = iBx(o.r, [t[0], t[1], t[2], t[3], 0, 0]); return {q: [b[0] + o.X, b[1] + o.X, b[2] + o.Y, b[3] + o.Y], z: o.z + t[4], k: o.i, w: INON[o.it.id] || 'auf dem Möbel'}; });
// Kleine Stücke stehen auf der höchsten Ablage unter ihrer gespeicherten Höhe, sonst auf dem Boden
const inUnter = (x, y, z, F, m) => F.reduce((f, s) => (s.z <= z + 8 && x > s.q[0] - m && x < s.q[1] + m && y > s.q[2] - m && y < s.q[3] + m && (!f || s.z > f.z) ? s : f), null);
function inKlein(R, e, i, it, F) { const o = {i, e, it, r: e[4], X: e[1], Y: e[2]}, f = inUnter(o.X, o.Y, e[6] || 0, F, 3); o.z = f ? f.z : 0; o.k = f ? f.k : null; o.w = f ? f.w : 'auf dem Boden'; const [x, y] = inHalb(it, o.r); o.q = [o.X - x, o.X + x, o.Y - y, o.Y + y, o.z, o.z + it.h]; return o; }
const inSmall = (E, skip) => inPl(E.r.id).map((e, i) => { const it = inIt(e[0]); return it && it.t === 's' && !(skip && skip.includes(i)) ? inKlein(E.r, e, i, it, E.F) : null; }).filter(Boolean);
// Reihenfolge im Bild: Teppiche, flache Stücke an der Wand, dann alles mit Tiefe von hinten nach vorn, zuletzt die Lampe
const inRang = o => (o.it.t === 'r' ? 0 : o.it.t === 'g' ? 2 : o.it.t === 'w' && !o.it.dp ? (o.it.fr ? 3 : 1) : o.it.t === 'c' ? 9 : 5);
const inReih = L => [0, 1, 2, 3, 5, 9].flatMap(k => { const l = L.filter(o => inRang(o) === k); return k === 5 ? iSort(l) : l; });
// --- Freie Plätze. Nächster freier Punkt am Boden: große Stücke stehen nicht ineinander, Stühle rutschen ein Stück unter Tische. mg: Wände und Küchenteile ziehen an
function inPlatz(it, r, X, Y, E, mg) {
  const [hx, hy] = inCw(it, r), x1 = INL - hx, y1 = INT - hy, O = []; if (x1 < hx || y1 < hy) return null;
  E.L.forEach(o => { if (o.it.t !== 'b') return; const [a, b] = inCw(o.it, o.r), u = (it.st && o.it.tb) || (it.tb && o.it.st) ? 20 : 0.6; O.push([o.X - a - hx + u, o.X + a + hx - u, o.Y - b - hy + u, o.Y + b + hy - u]); });
  if (E.z) { const [a, b] = it.id ? inHalb(it, r) : [hx / 0.6, hy / 0.6]; E.z.map(tuQ).forEach(q => O.push([q[0] - a, q[1] + a, q[2] - b, q[3] + b])); } // kleine Stücke prüfen nur ihren Fuß, hier zählt der ganze Umriss
  dgZu(E.r, it.h).forEach(q => O.push([q[0] - 999, q[1] + hx, q[2] ? q[2] - hy : -999, q[3] < INT ? q[3] + hy : 9999])); // unter der Schräge
  if (mg) {
    if (X < hx + 10) X = hx; if (Y < hy + 10) Y = hy;
    if (it.mod) { const m = E.L.filter(o => o.it.mod && o.r === r).map(o => { const w = (o.it.w + it.w) / 2, s = r & 1 ? [o.X, o.Y + (Y < o.Y ? -w : w)] : [o.X + (X < o.X ? -w : w), o.Y]; return {x: s[0] + (r & 1 ? hx - inCw(o.it, o.r)[0] : 0), y: s[1] + (r & 1 ? 0 : hy - inCw(o.it, o.r)[1]), d: Math.hypot(s[0] - X, s[1] - Y)}; }).filter(q => q.d < 17).sort((p, q) => p.d - q.d)[0]; if (m) { X = m.x; Y = m.y; } }
  }
  const nah = (v, a, z, l) => [Math.max(a, Math.min(z, v))].concat(l.filter(k => k >= a && k <= z)).sort((p, q) => Math.abs(p - v) - Math.abs(q - v)), xs = nah(X, hx, x1, O.flatMap(q => [q[0], q[1]])), ys = nah(Y, hy, y1, O.flatMap(q => [q[2], q[3]])); let b = null;
  for (const x of xs) { const dx = Math.abs(x - X); if (b && dx >= b.d) break; for (const y of ys) { const d = Math.hypot(dx, y - Y); if (b && d >= b.d) break; if (O.every(q => x <= q[0] + 0.01 || x >= q[1] - 0.01 || y <= q[2] + 0.01 || y >= q[3] - 0.01)) { b = {x, y, d}; break; } } }
  return b;
}
// Dasselbe an der Wand k: Fenster, Türen und andere Stücke bleiben frei. p Abstand von der Ecke, z Höhe der Mitte
function inPlatzW(it, k, p, z, E) {
  const R = E.r, w = it.w / 2, h = it.h / 2, O = [], add = (a, b, c, d) => O.push([a - w, b + w, c - h, d + h]), hi = x => Math.min(inHt(R, k, x - w), inHt(R, k, x + w)) - h - (R.prof ? 16 : 4), lo = h + 14;
  if (E.z) E.z.forEach(v => { if (v.k === k) add(v.a, v.b, -1, v.h); });
  if (!it.fr) {
    R.w.forEach(v => { if (v.k === k) add(v.p - v.w / 2 - 9, v.p + v.w / 2 + 9, v.z - 9, v.z + v.h + 9); });
    if (inDk(R).includes(k)) add(INDO.p[k] - INDO.w / 2 - 10, INDO.p[k] + INDO.w / 2 + 10, -1, inDh(R) + 10);
    E.L.forEach(o => { if (o.it.t === 'w' && !o.it.fr && o.r === k) add(o.q[k ? 2 : 0] - 2, o.q[k ? 3 : 1] + 2, o.q[4] - 2, o.q[5] + 2); });
  }
  const P = [Math.max(w + 3, Math.min((k ? INT : INL) - w - 3, p))].concat(R.prof && k ? [218] : [], O.flatMap(q => [q[0], q[1]]).filter(x => x >= w + 3 && x <= (k ? INT : INL) - w - 3)).sort((a, b) => Math.abs(a - p) - Math.abs(b - p)); let b = null;
  for (const x of P) {
    const dx = Math.abs(x - p), H = hi(x); if (b && dx >= b.d) break; if (H < lo) continue;
    for (const y of [Math.max(lo, Math.min(H, z)), H].concat(O.flatMap(q => [q[2], q[3]]).filter(v => v >= lo && v <= H)).sort((a, c) => Math.abs(a - z) - Math.abs(c - z))) { const d = Math.hypot(dx, y - z); if (b && d >= b.d) break; if (O.every(q => x <= q[0] + 0.01 || x >= q[1] - 0.01 || y <= q[2] + 0.01 || y >= q[3] - 0.01)) { b = {x, y, d}; break; } }
  }
  return b;
}
const inKl = (v, a, z) => (a > z ? (a + z) / 2 : Math.max(a, Math.min(z, v)));
// Wohin ein kleines Stück fällt, dessen Fuß im Bild bei sx, sy ist: Entlang des Blicks zählt die vorderste Ablage. Vor hohen Möbeln landet es auf dem Boden davor
function inFall(it, sx, sy, E) {
  const [X, Y] = iFl(sx, sy), R = Math.min(it.w, it.d) / 2, m = R * 0.6; let b = null; const nimm = (t, f) => { if (!b || t > b.t) b = {t, f}; };
  const auf = (s, x, y) => ({x: inKl(x, s.q[0] + m, s.q[1] - m), y: inKl(y, s.q[2] + m, s.q[3] - m), z: s.z, k: s.k, w: s.w});
  const bod = (x, y) => { const q = inPlatz({w: m * 2, d: m * 2}, 0, x, y, E); return {x: q ? q.x : inKl(x, m, INL - m), y: q ? q.y : inKl(y, m, INT - m), z: 0, k: null, w: 'auf dem Boden'}; };
  E.F.forEach(s => { const t = s.z / IQ, x = X + t, y = Y + t; if (x > s.q[0] - 5 && x < s.q[1] + 5 && y > s.q[2] - 5 && y < s.q[3] + 5) nimm(t + 1, () => auf(s, x, y)); });
  E.L.forEach(o => {
    if (o.it.t !== 'b' && !o.it.dp) return; const q = o.q, t0 = Math.max(q[0] - X, q[2] - Y, q[4] / IQ), t1 = Math.min(q[1] - X, q[3] - Y, q[5] / IQ); if (t0 >= t1) return;
    const x = X + t1, y = Y + t1, s = E.F.find(f => f.k === o.i); if (s && (q[5] / IQ <= t1 + 0.01 || o.it.h <= 100)) nimm(t1, () => auf(s, x, y)); else if (o.it.t === 'b') nimm(t1, () => (q[1] - X <= q[3] - Y ? bod(q[1] + m, y) : bod(x, q[3] + m)));
  });
  if (X < 0 || Y < 0) { const t = Math.max(-X, -Y), x = Math.max(9, X + t), y = Math.max(9, Y + t); nimm(t, () => { const s = inUnter(x, y, t * IQ - 6, E.F, 8); return s ? auf(s, x, y) : bod(x, y); }); }
  return b ? b.f() : bod(X, Y);
}
// Was auf dem Möbel i steht, wandert mit ihm. Fällt es weg, fallen die Dinge auf den Boden
const inKids = (r, i) => inSmall(inEnv(r)).filter(o => o.k === i);
const inSettle = r => { const l = inPl(r.id), E = inEnv(r); inSmall(E).forEach(o => { const e = l[o.i]; if (o.k == null) { const m = Math.min(o.it.w, o.it.d) * 0.3, q = inPlatz({w: m * 2, d: m * 2}, 0, o.X, o.Y, E); if (q) { e[1] = inNum(q.x); e[2] = inNum(q.y); } } e[6] = inNum(o.z); }); };
// Lage eines Stücks von seinem Möbel aus gesehen, damit es beim Drehen mitwandert
const iWi = (r, X, Y) => { const m = IRO[r & 3]; return [m[0] * X + m[2] * Y, m[1] * X + m[3] * Y]; };
const inMitO = (k, o, v) => { const a = iWi(o.r, k.X - o.X, k.Y - o.Y), b = iWo(v.r, a[0], a[1]), n = inDreh(k.it); return {X: v.X + b[0], Y: v.Y + b[1], z: k.z + v.z - o.z, r: (((k.r + v.r - o.r) % n) + n) % n}; };
const inMit = (K, l, o, v) => K.forEach(k => { const e = l[k.i], p = inMitO(k, o, v); e[1] = inNum(p.X); e[2] = inNum(p.Y); e[4] = p.r; e[6] = inNum(p.z); }); // K liegt auf o, das nach v kommt
function inCut(r, i) {
  const l = inPl(r.id), e = l[i], kd = inKids(r, i).map(k => ({e: l[k.i], s: l[k.i].slice()})); l.splice(i, 1); inSettle(r);
  // back: das Stück und alles, was darauf stand, wieder an den alten Platz oder den nächsten freien
  return {e, back: () => {
    const m = inPl(r.id), it = inIt(e[0]), E = inEnv(r); if (m.length >= INMAX) return -1; const x = e[1], y = e[2];
    if (it.t === 'b') { const q = inPlatz(it, e[4], x, y, E); if (!q) return -1; e[1] = inNum(q.x); e[2] = inNum(q.y); } else if (it.t === 'w') { const q = inPlatzW(it, e[4], x, y, E); if (!q) return -1; e[1] = inNum(q.x); e[2] = inNum(q.y); }
    m.push(e); kd.forEach(k => { if (m.includes(k.e)) { k.e.splice(0, 9, ...k.s); k.e[1] += e[1] - x; k.e[2] += e[2] - y; } }); inSettle(r); return m.length - 1;
  }};
}
// --- Platz für ein neues Stück {x, y, r, z}: nah am bevorzugten, möglichst ohne etwas zu verdecken
const inUeb = (a, b) => vpOv(a, b) / Math.max(1, Math.min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1])));
// Anteil des Umrisses von a, den b im Bild überdeckt, an 36 Punkten geprüft
const inLin = (q, X, Y) => Math.max(q[0] - X, q[2] - Y, q[4] / IQ) < Math.min(q[1] - X, q[3] - Y, q[5] / IQ);
function inDeck(a, b, A) { let n = 0, t = 0; for (let i = 0; i < 36; i++) { const [X, Y] = iFl(A[0] + (i % 6 + 0.5) / 6 * (A[2] - A[0]), A[1] + (Math.floor(i / 6) + 0.5) / 6 * (A[3] - A[1])); if (inLin(a.q, X, Y)) { n++; if (inLin(b.q, X, Y)) t++; } } return n ? t / n : 0; }
function inBySpot(it, E) { // Der Stuhl gehört an den Tisch, der Nachttisch neben das Bett, der Couchtisch vor das Sofa
  if (!it.by) return null; const P = E.L.filter(o => it.by[0].split(' ').includes(o.it.id)), n = it.id, t = [];
  P.forEach(o => {
    const w = o.it.w / 2, d = o.it.d / 2, l = n === 'stuhl' ? [[-w * 0.5, -d - 4, 0], [w * 0.5, -d - 4, 0], [-w * 0.5, d + 4, 2], [w * 0.5, d + 4, 2], [-w - 4, 0, 1], [w + 4, 0, 3]] : n === 'nachtt' ? [[w + 25, 19 - d, 0], [-w - 25, 19 - d, 0]] : n === 'dreh' ? [[-18, d + 12, 2], [-18, d + 30, 2]] : [[it.by[1], it.by[2], 0]];
    l.forEach(k => { const a = iWo(o.r, k[0], k[1]); t.push([o.X + a[0], o.Y + a[1], (o.r + k[2]) % (it.ro || 1)]); });
  });
  for (const k of t) { const q = inPlatz(it, k[2], k[0], k[1], E); if (q && q.d < 7) return {x: q.x, y: q.y, r: k[2]}; }
  return null;
}
function inSpot(it, R) {
  const r = R || INR[ui.in], E = inEnv(r), K = inSmall(E), A = E.L.concat(K), n = A.filter(o => o.it.id === it.id).length, C = []; let b = null; const add = (c, q) => { if (!b || c < b.c) b = Object.assign({c}, q); };
  const seh = (q, w) => { const o = inObj(r, [it.id, q.x, q.y, 0, q.r || 0, 0], -1, it), B = inBox(o); return A.reduce((s, k) => { // Wie viel verdeckt es, wie viel wird verdeckt?
    if (k.it.t === 'r' || k.it.t === 'c' || k.it.fr) return s; const K = inBox(k); if (vpOv(B, K) < 40) return s; const h = inFla(k) ? -1 : inFla(o) ? 1 : iHint(k.q, o.q); return s + (h < 0 ? inDeck(k, o, K) : h ? inDeck(o, k, B) : 0) * w; }, 0); };
  if (it.t === 'g') { const j = r.w.findIndex((w, i) => !w.gn && !E.L.some(o => o.it.t === 'g' && o.j === i)); return j < 0 ? null : {x: j, y: 0, r: 0}; }
  if (it.t === 'c') { for (const [x, y] of [[260, 220], [140, 220], [380, 220], [260, 110], [260, 330], [140, 110], [380, 330]]) if (!E.L.some(o => o.it.t === 'c' && Math.hypot(o.X - x, o.Y - y) < 60)) return {x, y, r: 0}; return {x: 260, y: 220, r: 0}; }
  if (it.t === 'r') { const [ax, ay] = it.at; [0, 1].forEach(q => { if (q && !(it.ro > 1)) return; const [hx, hy] = inHalb(it, q); for (let x = hx; x <= INL - hx; x += 12) for (let y = hy; y <= INT - hy; y += 12) add(Math.hypot(x - ax, y - ay) / 200 + q * 0.4 + E.L.reduce((s, o) => s + (o.it.t === 'r' ? inUeb([x - hx, y - hy, x + hx, y + hy], [o.q[0], o.q[2], o.q[1], o.q[3]]) * 9 : 0), 0), {x, y, r: q}); }); return b; }
  if (it.t === 'w') {
    const u = it.by && E.L.filter(o => it.by[0].split(' ').includes(o.it.id) && o.r < 2).pop(); let [ap, az, ak] = it.at; if (u) { ap = u.r ? u.Y : u.X; ak = u.r; } if (n && !u) ap = ap + n * (it.w + 14);
    [ak, 1 - ak].forEach((k, j) => { for (let p = it.w / 2 + 6; p < (k ? INT : INL); p += 9) for (const z of [az, az - 22, az + 16, az - 40]) { const q = inPlatzW(it, k, p, z, E); if (!q || q.d > 9) continue; add(q.d / 40 + Math.abs(p - ap) / 190 + Math.abs(q.y - az) / 60 + j * 0.9 + (it.fr ? E.L.reduce((s, o) => s + (o.it.t === 'w' && o.r === k ? inUeb([p - it.w / 2, q.y - it.h / 2, p + it.w / 2, q.y + it.h / 2], [o.p - o.it.w / 2, o.z - o.it.h / 2, o.p + o.it.w / 2, o.z + o.it.h / 2]) * 3 : 0), 0) : 0) + seh({x: q.x, y: q.y, r: k}, 5) * (it.fr ? 0.3 : 1), {x: q.x, y: q.y, r: k}); } });
    return b;
  }
  if (it.t === 's') {
    const m = Math.min(it.w, it.d) * 0.3, lieb = {insel: 0, desk: 0, couch: 0, nachtt: 0, kommode: 0, brett: 0, esst: 0.05, kamin: 0.05, unter: 0.1, klavier: 0.2, spuele: 0.5, hschrank: 0.6, kuehl: 0.8, umzug: 0.8, regal: 0.9, schrank: 1.4, sofa: 1.9, sessel: 1.9, bett: 1.9, himmel: 1.9};
    const eng = (x, y, z) => K.reduce((s, o) => s + (Math.abs(o.z - z) < 9 ? Math.max(0, 1 - Math.hypot(o.X - x, o.Y - y) / ((it.w + o.it.w) / 2)) * 5 : 0), 0), lamp = it.li ? ['nachtt', 'kommode', 'desk', 'couch'] : [];
    const schm = f => Math.max(0, Math.min(it.w, it.d) - Math.min(f.q[1] - f.q[0], f.q[3] - f.q[2]) - 14) * 0.05; // zu schmale Bretter
    E.F.forEach(f => { const o = E.L.find(k => k.i === f.k), id = o ? o.it.id : 'f'; for (let x = f.q[0] + m; x <= f.q[1] - m + 0.1; x += 7) for (let y = f.q[2] + m; y <= f.q[3] - m + 0.1; y += 7) C.push([x, y, f.z, (id === 'f' ? 0.12 : lieb[id] || 0) - (lamp.includes(id) ? 0.3 : 0) + schm(f)]); if (f.q[1] - f.q[0] < 2 * m || f.q[3] - f.q[2] < 2 * m) for (let v = 0; v <= 1; v += 0.12) C.push([f.q[1] - f.q[0] > f.q[3] - f.q[2] ? f.q[0] + m + v * (f.q[1] - f.q[0] - 2 * m) : (f.q[0] + f.q[1]) / 2, f.q[1] - f.q[0] > f.q[3] - f.q[2] ? (f.q[2] + f.q[3]) / 2 : f.q[2] + m + v * (f.q[3] - f.q[2] - 2 * m), f.z, (id === 'f' ? 0.12 : lieb[id] || 0) + schm(f)]); });
    for (let x = 30; x < INL - 20; x += 26) for (let y = 30; y < INT - 20; y += 26) { const q = inPlatz({w: m * 2, d: m * 2}, 0, x, y, E); if (q && q.d < 1) C.push([x, y, 0, 2.6 + (x + y) / 2000]); }
    C.forEach(c => { const q = {x: c[0], y: c[1], r: 0, z: c[2]}, o = {it, r: 0, X: q.x, Y: q.y, z: q.z}, B = inBox(o); o.q = [q.x - it.w / 2, q.x + it.w / 2, q.y - it.d / 2, q.y + it.d / 2, q.z, q.z + it.h]; const v = A.reduce((s, k) => s + (inRang(k) === 5 && vpOv(B, inBox(k)) > 9 && iHint(o.q, k.q) < 0 ? inDeck(o, k, B) * 3 : 0), 0); add(c[3] + eng(q.x, q.y, q.z) + v + (q.x + q.y) * 0.0001, q); });
    return b;
  }
  const by = inBySpot(it, E); if (by) return by;
  const [ax, ay, ar] = it.at, hoch = it.h > 95, rs = it.wa ? [ar, 1 - ar] : [ar], frei = hoch && !it.wa && it.cw && it.cw < 60; // frei: Stehlampe und Pflanze gehören an den Rand
  rs.forEach((q, j) => {
    const [hx, hy] = inCw(it, q), P = [[ax, ay, j ? 9 : 0]]; for (let x = hx; x <= INL - hx + 0.1; x += 10) for (let y = hy; y <= INT - hy + 0.1; y += 10) P.push([x, y, 0]);
    if (it.mod) E.L.forEach(o => { if (o.it.mod && o.r === q) [-1, 1].forEach(m => { const w = m * (o.it.w + it.w) / 2; P.push(q ? [hx, o.Y + w, -0.7] : [o.X + w, hy, -0.7]); }); }); // Küchenteile schließen aneinander an
    P.forEach(([x, y, z]) => {
      const wa = it.wa && (q ? x > hx + 1 : y > hy + 1); if (wa && ((x - hx) % 40 || (y - hy) % 40)) return; const p = inPlatz(it, q, x, y, E); if (!p || p.d > 0.7) return;
      let c = z + Math.hypot(x - ax, y - ay) / 230 + j * 0.5 + (wa ? 2.4 : 0) + (x + y) / 2600 * (hoch ? 2.4 : 1) + (frei ? Math.min(1, Math.min(x - hx, y - hy) / 60) * 1.1 : 0); const w = [x - hx, x + hx, y - hy, y + hy];
      inTu(r).forEach(({k, p: g}) => { const D = k === 3 ? [INL - 64, INL, g - 40, g + 40] : k === 2 ? [g - 40, g + 40, INT - 64, INT] : k ? [0, 64, g - 40, g + 40] : [g - 40, g + 40, 0, 64]; if (w[0] < D[1] && w[1] > D[0] && w[2] < D[3] && w[3] > D[2]) c += 4; }); // vor den Türen bleibt frei
      r.w.forEach(v => { if (it.h > v.z + 6 && v.k === (q & 1) && (v.k ? w[0] < 40 && w[2] < v.p + v.w / 2 && w[3] > v.p - v.w / 2 : w[2] < 40 && w[0] < v.p + v.w / 2 && w[1] > v.p - v.w / 2)) c += 3; }); // hohe Möbel nicht vor ein Fenster
      if (b && c >= b.c) return; add(c + seh({x, y, r: q}, 2.3), {x, y, r: q});
    });
  });
  if (!b) { const q = inPlatz(it, ar, ax, ay, E) || (it.ro > 1 && inPlatz(it, 1 - (ar & 1), ax, ay, E)); if (q) b = {x: q.x, y: q.y, r: inPlatz(it, ar, ax, ay, E) ? ar : 1 - (ar & 1)}; }
  return b;
}
