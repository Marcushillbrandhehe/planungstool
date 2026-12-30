// --- Durchgänge eines Zimmers: k Wand, p Abstand von der Ecke, zu das Zimmer dahinter ('' ist draußen), d liegt in der Tür. Nach draußen führt dieselbe
// Klappe wie von außen: von innen rechts neben der Haustür, von außen links. Größe und Abstand passen im Maßstab 0,45 zu KL in ball-machine.js
const TIK = {w: 50, h: 66, get p() { return inMas(INROOM[0])[1] - 164; }};
function tiTor(r) {
  return inTu(r).map(t => (t.zu ? {k: t.k, p: t.p, zu: t.zu, d: 1} : {k: 1, p: TIK.p, zu: '', d: 0})); // k 2 und 3 sind offene Durchgänge ohne Klappe
}
const tiHaus = () => (owns('dog') || owns('cat')) && ['fund', 'walls', 'door'].every(owns), tiGeht = () => tiHaus() && !gsCalm();
function tiKlap(T, r) {
  const c = T.zu ? '#e6dcc6' : hsTf(), w = TIK.w / 2, H = TIK.h, [dx, dy] = T.d ? iVor(T.k, -5) : [0, 0], bo = (m, y) => 'M' + -(w + m) + ' ' + y + 'V' + (10 - H) + 'Q' + -(w + m) + ' ' + (-H - m) + ' ' + (10 - w) + ' ' + (-H - m) + 'H' + (w - 10) + 'Q' + (w + m) + ' ' + (-H - m) + ' ' + (w + m) + ' ' + (10 - H) + 'V' + y + 'Z', pf = '#fffdf8';
  return iMx(INTW[T.k], '<g transform="translate(' + gn((T.k ? -T.p : T.p) + dx) + ' ' + gn(dy - 2) + ')">' + gP(bo(4.5, 1), T.zu ? '#fbf8f1' : '#fffdf8', ' stroke="#b9ab93" stroke-width="1"') + '<clipPath id="ti-o' + r + T.k + '"><path d="' + bo(0, 0) + '"/></clipPath>' + gP(bo(0, 0), '#2a1e18') + '<g clip-path="url(#ti-o' + r + T.k + ')"><g class="ti-t" data-k="' + T.k + '" data-z="' + T.zu + '">' + gP(bo(-1, -1), c) + gP(bo(-5, -5), mix(c, '#ffffff', 0.2)) +
    gL('M' + (8 - w) + ' ' + (2.4 - H) + 'H' + (w - 8), '#fff', 1.4, gO(0.45)) + gE(0, -26, 6, 4.8, T.zu ? shade(c, 0.7) : pf, gO(0.85)) + [[-7.2, -32], [-2.8, -35.6], [2.8, -35.6], [7.2, -32]].map(p => gE(p[0], p[1], 2, 2.6, T.zu ? shade(c, 0.7) : pf, gO(0.85))).join('') + gR(2 - w, -4.4, TIK.w - 4, 3.4, shade(c, 0.68)) + '</g></g>' + gR(-w - 5, -0.6, TIK.w + 10, 3, '#c79a62', ' rx="1"') + '</g>');
}
// --- Platz vor Türen und Tierklappe (2026-12-24): Hier steht nichts Großes oder Kleines am Boden und hängt nichts davor. Teppiche dürfen hier liegen.
// k Wand, a bis b Abstand von der Ecke, t wie weit ins Zimmer, h wie hoch an der Wand. Neben der Haustür braucht auch die Klappe Platz, sobald ein Tier da ist
const tuPl = r => inTu(r).map(({k, p}) => ({k, a: p - INDO.w / 2 - 4, b: p + INDO.w / 2 + 4, t: 82, h: inDh(r) - 24})).concat(tiHaus() && r === INROOM[0] ? [{k: 1, a: TIK.p - TIK.w / 2 - 6, b: TIK.p + TIK.w / 2 + 6, t: 82, h: TIK.h + 8}] : []);
const tuQ = z => (z.k === 3 ? [INL - z.t, INL, z.a, z.b] : z.k === 2 ? [z.a, z.b, INT - z.t, INT] : z.k ? [0, z.t, z.a, z.b] : [z.a, z.b, 0, z.t]), tuIn = (q, z) => q[0] < z[1] - 0.6 && q[1] > z[0] + 0.6 && q[2] < z[3] - 0.6 && q[3] > z[2] + 0.6;
const tuVor = (r, o) => tuPl(r).some(z => (o.it.t === 'w' ? o.r === z.k && o.p - o.it.w / 2 < z.b - 0.6 && o.p + o.it.w / 2 > z.a + 0.6 && o.z - o.it.h / 2 < z.h - 0.6 : tuIn(o.q, tuQ(z))));
const tuBild = r => '<g class="tu-fl">' + iMx(INTF, tuPl(r).map(z => { const q = tuQ(z); return gR(q[0] + 2, q[2] + 2, q[1] - q[0] - 4, q[3] - q[2] - 4, 'rgba(255,255,255,.34)', ' rx="8" stroke="#fff" stroke-width="2.4" stroke-dasharray="9 7"'); }).join('')) + '</g>'; // beim Ziehen zu sehen
// Ein Bild wandert zur Seite und bleibt dabei möglichst auf seiner Höhe
function tuWand(it, k, p, z, E) { let b = null; for (let x = 0; x <= (k ? INT : INL); x += 8) { const q = inPlatzW(it, k, x, z, E), d = q && Math.abs(q.x - p) + Math.abs(q.y - z) * 4; if (q && (!b || d < b.d)) b = {x: q.x, y: q.y, d}; } return b; }
// Was von früher noch davor steht, rückt an den nächsten freien Platz, mit allem darauf. Ist keiner mehr da, kommt es ins Lager
function tuFrei(r) {
  const l = inPl(r.id), ruck = [], weg = [];
  l.slice().forEach(e => {
    const it = inIt(e[0]), i = l.indexOf(e); if (!it || (it.t !== 'b' && it.t !== 'w')) return; const o = inObj(r, e.slice(), i, it); if (!tuVor(r, o)) return;
    const E = inEnv(r, [i]), W = Object.assign({}, E, {z: E.z.map(z => Object.assign({}, z, {t: 140}))}), n = inDreh(it); let b = null; // W: lieber neben die Tür als knapp davor
    for (let k = 0; k < n; k++) { const d = (e[4] + k) % n, q = it.t === 'w' ? tuWand(it, d, e[1], e[2], E) : inPlatz(it, d, e[1], e[2], W) || inPlatz(it, d, e[1], e[2], E); if (q && (!b || q.d + (k ? 90 : 0) < b.d)) b = {x: q.x, y: q.y, r: d, d: q.d + (k ? 90 : 0)}; }
    if (!b) { inCut(r, i); weg.push(it); return; }
    const K = it.t === 'b' || it.top ? inKids(r, i) : []; e[1] = inNum(b.x); e[2] = inNum(b.y); e[4] = b.r; if (K.length) inMit(K, l, o, inObj(r, e, i, it)); ruck.push(it);
  });
  const S1 = inSmall(inEnv(r)).filter(o => o.k == null && tuVor(r, o)); S1.forEach(o => ruck.push(o.it)); if (ruck.length || weg.length) inSettle(r);
  if (!ruck.length && !weg.length) return '';
  const N = [...new Set(ruck.map(it => it.n))], nn = N.length > 3 ? N.length + ' Stücke' : N.length > 1 ? N.slice(0, -1).join(', ') + ' und ' + N[N.length - 1] : N[0], mz = ruck.length > 1 || (ruck[0] && INPLU.includes(ruck[0].id));
  return (tuPl(r).length > inTu(r).length ? 'Türen und Hundeklappe bleiben jetzt frei.' : 'Die Türen bleiben jetzt frei.') + (ruck.length ? ' ' + nn + (mz ? ' stehen' : ruck[0].t === 'w' ? ' hängt' : ' steht') + ' ein Stück daneben.' : '') + (weg.length ? ' Kein Platz war mehr für ' + (weg.length > 1 ? weg.length + ' Stücke, sie warten' : (weg[0].a || weg[0].n) + ', das Stück wartet') + ' im Lager.' : '');
}
const tiKlappen = r => (tiHaus() ? '<g class="ti-kl" aria-hidden="true">' + tiTor(r).filter(T => T.k < 2).map(T => tiKlap(T, r.id)).join('') + '</g>' : '');

// --- Zustand. k welches Tier (a erster Hund, b Golden Retriever, c Katze), r Zimmer ('' draußen), X Y Z Ort in cm, f g Blick im Bild (rechts oder links, vor
// oder zurück), m was es tut seit t bis t + d, q was danach kommt. z ist die eigene Uhr, geht wann es wieder hinausgeht, kommt wann es hereinkommt,
// ziel das Zimmer, in das es will, zw wann es sich das neu überlegt, auf das Möbelstück, auf dem es liegt
const TIG = {a: 1, b: 1.08, c: 0.98}, TIV = {a: [50, 104], b: [60, 116], c: [46, 98]}, TIZ = () => Math.random();
let tiS = null, tiR = 0, tiT = 0;
const tiBoese = () => !!huQ && huMode(huQ) === 'wau', tiZim = () => INROOM.filter(inRoomOk), tiVon = (a, b) => a + (b - a) * TIZ();
// Das Zimmer mit dem Korb oder dem Kratzbaum. Stehen zwei Körbe in zwei Zimmern, hat jeder Hund seinen
function tiHeim(k) { const l = tiZim().filter(r => inPl(r.id).some(e => e[0] === (k === 'c' ? 'kratz' : 'korb'))); return (l[k === 'b' ? 1 : 0] || l[0] || INROOM[0]).id; }
const tiNeu = k => ({k, r: '', X: 0, Y: 0, Z: 0, f: 1, g: 1, fx: 1, gx: 1, ph: 0.785, pd: 0, wz: null, dt: 0, sk: 1, gp: 0, m: 'weg', t: 0, d: 0, q: [], z: 0, geht: 0, kommt: 1e9, ziel: '', zw: 0, n: 0, gr: 0, auf: null, v: 0, w: 0, s: 0, zx: 0, zy: 0, si: '', vt: 0, A: null, K: {m: 'sitz', a: 'schau', t: 0, e: 0, rn: 1, rt: 0, bl: 0, bn: 0, on: 0, mv: 0}, el: null, ol: ''});
const tiHin = r => inEnv(r).L.filter(o => o.it.t === 'b').map(o => { const [a, b] = inCw(o.it, o.r); return [o.X - a, o.X + a, o.Y - b, o.Y + b, o]; });
// Weg zu einem Punkt. Gelaufen wird nur in den sechs Richtungen, in denen man ein Tier von der Seite sieht: an den Wänden entlang oder im Bild waagerecht.
// Durch Möbel ist es teuer, aber nicht verboten, so kommt auch im vollen Zimmer jedes Tier an sein Ziel
const TIRI = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]], tiRe = d => d === 0 || d === 3 || d === 4;
function tiPfad(T, zx, zy) {
  const m = T.k === 'c' ? 9 : 16, O = tiHin(INR[T.r]), li = (a, b, L) => { const l = a === b ? [a] : [a, b]; for (let v = 20; v < L - 12; v += 20) if (Math.abs(v - a) > 7 && Math.abs(v - b) > 7) l.push(v); return l.sort((p, q) => p - q); };
  const xs = li(T.X, zx, INL), ys = li(T.Y, zy, INT), nx = xs.length, N = nx * ys.length, C = new Float32Array(N), D = new Float32Array(N * 6).fill(1e9), V = new Int32Array(N * 6).fill(-1), H = [];
  ys.forEach((y, j) => xs.forEach((x, i) => { let c = x < 14 || y < 14 || x > INL - 14 || y > INT - 14 ? 3 : 1; for (const q of O) if (x > q[0] - m && x < q[1] + m && y > q[2] - m && y < q[3] + m) c = Math.max(c, x > q[0] && x < q[1] && y > q[2] && y < q[3] ? 16 : 5); C[j * nx + i] = c; }));
  const rein = (d, n) => { let i = H.length; H.push(0); while (i) { const p = (i - 1) >> 1; if (H[p][0] <= d) break; H[i] = H[p]; i = p; } H[i] = [d, n]; };
  const raus = () => { const t = H[0], l = H.pop(); if (H.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= l[0]) break; H[i] = H[c]; i = c; } H[i] = l; } return t; };
  const s = ys.indexOf(T.Y) * nx + xs.indexOf(T.X), z = ys.indexOf(zy) * nx + xs.indexOf(zx); if (s === z) return null; let e = -1;
  for (let d = 0; d < 6; d++) { const c = tiRe(d) === T.f > 0 ? 0 : 0.8; D[s * 6 + d] = c; rein(c, s * 6 + d); }
  while (H.length) {
    const [c, n] = raus(); if (c > D[n] + 1e-6) continue; const p = Math.floor(n / 6), d = n % 6, i = p % nx, j = (p - i) / nx; if (p === z) { e = n; break; }
    for (let k = 0; k < 6; k++) { const a = i + TIRI[k][0], b = j + TIRI[k][1]; if (a < 0 || b < 0 || a >= nx || b >= ys.length) continue; const o = (b * nx + a) * 6 + k, w = c + Math.hypot(xs[a] - xs[i], ys[b] - ys[j]) / 20 * C[b * nx + a] + (k === d ? 0 : tiRe(k) === tiRe(d) ? 0.8 : 2.6); if (w < D[o] - 1e-6) { D[o] = w; V[o] = n; rein(w, o); } }
  }
  const P = []; for (let n = e; n >= 0; n = V[n]) { const p = Math.floor(n / 6), i = p % nx; P.unshift([xs[i], ys[(p - i) / nx]]); } if (P.length < 2) return null;
  const p = P.filter((a, i) => { const b = P[i - 1], c = P[i + 1]; return !b || !c || Math.abs((a[0] - b[0]) * (c[1] - a[1]) - (a[1] - b[1]) * (c[0] - a[0])) > 1; }), l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const re = i => Math.sign(p[i][0] - p[i - 1][0] - p[i][1] + p[i - 1][1]), k = []; for (let i = 2; i < p.length; i++) if (re(i) !== re(i - 1)) k.push(l[i - 1]); return tiRund({p, l, k, n: l[l.length - 1]}, O);
}
// Ein freier Platz: nicht in Möbeln, nicht bei den anderen Tieren, möglichst wenig verdeckt. vorn: weiter vorn im Zimmer
function tiPlatz(T, vorn) {
  const r = INR[T.r], O = tiHin(r), L = O.map(q => q[4]), an = tiS ? tiS.l.filter(o => o !== T && o.r === T.r) : [], m = T.k === 'c' ? 18 : 30; let b = null, bw = 1e9;
  for (let i = 0; i < 60; i++) {
    const x = Math.round(tiVon(60, INL - 60)), y = Math.round(tiVon(60, INT - 56)), k = [x - 16, x + 16, y - 16, y + 16, 0, T.k === 'c' ? 34 : 66], bo = [iX(x, y) - 30, iY(x, y, 70), iX(x, y) + 30, iY(x, y, 0)];
    let w = Math.abs(x + y - (vorn ? 610 : 500)) * 0.4 + 60 * TIZ(); for (const q of O) if (x > q[0] - m && x < q[1] + m && y > q[2] - m && y < q[3] + m) w += 900; for (const o of an) w += Math.max(0, 110 - Math.hypot(o.zx - x, o.zy - y)) * 5;
    for (const o of L) if (o.it.h > 20 && iHint(o.q, k) > 0) w += vpOv(inBox(o), bo) * 0.12; if (w < bw) { bw = w; b = [x, y]; }
  }
  return b;
}
// Der nächste freie Punkt neben einem Möbelstück: vor oder hinter ihm oder an einer Seite, d Abstand vom Rand
function tiNeben(T, o, d, vor) {
  const O = tiHin(INR[T.r]).filter(q => q[4].e !== o.e), [a, b] = inHalb(o.it, o.r), l = [[a + d, 0], [0, b + d], [-a - d, 0], [0, -b - d]].map((p, i) => ({x: Math.round(o.X + p[0]), y: Math.round(o.Y + p[1]), i})), m = T.k === 'c' ? 6 : 12;
  return l.map(p => { let w = Math.hypot(p.x - T.X, p.y - T.Y) * 0.12 + (p.i > 1 ? 30 : 0) + (vor === p.i ? -60 : 0); if (p.x < 20 || p.y < 20 || p.x > INL - 20 || p.y > INT - 20) w += 1e4; for (const q of O) if (p.x > q[0] - m && p.x < q[1] + m && p.y > q[2] - m && p.y < q[3] + m) w += 1000; p.w = w; return p; }).sort((p, q) => p.w - q.w)[0];
}
const tiGh = (p, v) => ({m: 'geh', x: p.x == null ? p[0] : p.x, y: p.y == null ? p[1] : p.y, v});

// --- Was als Nächstes kommt
function tiDenk(T) {
  const k = gsK(), hund = T.k !== 'c', raus = hund ? T.z > T.geht || k === 'night' || tiBoese() : k === 'day' && T.z > T.geht;
  if (!raus && T.z > T.zw) { T.zw = T.z + tiVon(16, 30); const da = inNow() ? ui.in : '', h = tiHeim(T.k); T.ziel = da && TIZ() < (T.r === da ? 0.45 : 0.8) ? da : h; }
  let ziel = raus ? '' : T.ziel; if (ziel && (!INR[ziel] || !inRoomOk(INR[ziel]))) ziel = T.ziel = tiHeim(T.k);
  if (ziel !== T.r) { // zur Klappe in Richtung des Ziels
    const zu = inWeg(T.r, ziel), tor = tiTor(INR[T.r]).find(t => t.zu === zu), e = TINA[T.k][0] + 2; if (!tor) { T.ziel = T.r; return [{m: 'st', d: 1}]; }
    return [tiGh(tor.k === 3 ? [INL - e, tor.p] : tor.k === 2 ? [tor.p, INT - e] : tor.k ? [e, tor.p] : [tor.p, e], TIV[T.k][raus && hund ? 1 : 0]), {m: 'tor', tor}].map((s, i) => (!i && tor.k > 1 ? Object.assign(s, {e: 44}) : s)); // durch den offenen Durchgang ohne Halt
  }
  return hund ? tiHundTut(T, INR[T.r]) : tiKatzeTut(T, INR[T.r]);
}
function tiHundTut(T, r) {
  const L = tiHin(r).map(q => q[4]), n = T.n++; if (!T.gr && T.r === ui.in) { T.gr = 1; return [tiGh(tiPlatz(T, true), TIV[T.k][1]), {m: 'si', d: tiVon(3, 4.6)}]; } // zuerst begrüßt er dich
  const korb = L.find(o => o.it.id === 'korb' && !tiS.l.some(a => a !== T && a.korb === o.e)), w = n % 4;
  if (w === 1 || w === 3) { // schlafen, im Korb oder am Boden
    if (korb) { const p = tiNeben(T, korb, 26); T.korb = korb.e; return [tiGh(p), {m: 'spr', e: korb.e, x: 0, y: 0, z: T.k === 'a' ? 6 : 12}, {m: 'li', d: tiVon(15, 24)}, {m: 'spr', X: p.x, Y: p.y}, {m: 'st', d: 0.8, p: 'sch'}]; }
    const te = inEnv(r).L.find(o => o.it.t === 'r'), a = te && {x: Math.round(te.X + 20), y: Math.round(te.Y + 26)}, fr = a && !tiHin(r).some(q => a.x > q[0] - 26 && a.x < q[1] + 26 && a.y > q[2] - 26 && a.y < q[3] + 26) && !tiS.l.some(o => o !== T && o.r === T.r && Math.hypot(o.zx - a.x, o.zy - a.y) < 90); return [tiGh(fr ? a : tiPlatz(T)), {m: 'li', d: tiVon(12, 18)}, {m: 'st', d: 0.7, p: 'sch'}];
  }
  if (w === 2 && T.k === 'b') return [tiGh(tiPlatz(T, true)), {m: 'ro', d: 3.6}, {m: 'st', d: 0.8, p: 'sch'}, {m: 'si', d: tiVon(2, 3)}];
  const M = L.filter(o => o.it.id !== 'korb'); if (M.length && TIZ() < 0.75) { const o = M[Math.floor(TIZ() * M.length)], p = tiNeben(T, o, 44); if (p.w < 900) return [tiGh(p), {m: 'st', d: tiVon(1.4, 2.2), p: 'sn', b: p.i}, {m: 'st', d: 0.5}]; }
  return [tiGh(tiPlatz(T, true)), {m: 'si', d: tiVon(2.4, 4.4)}];
}
// Lieblingsplätze der Katze: Kratzbaum, Fensterbank, Sofa, Sessel und Bett. s ist der Punkt davor, w die Schritte hinauf
function tiOrte(T, r) {
  const E = inEnv(r), S = inSmall(E), a = [], frei = p => p.w < 900;
  E.L.forEach(o => {
    const id = o.it.id, wo = (x, y) => { const p = iWo(o.r, x, y); return [o.X + p[0], o.Y + p[1]]; };
    if (id === 'kratz') { const p = tiNeben(T, o, 26, o.r === 0 ? 1 : o.r === 1 ? 0 : -1); a.push({n: 'kratz', g: 6, s: p, auf: [{m: 'spr', e: o.e, x: -13, y: 2, z: 47}, {m: 'st', d: 0.35}, {m: 'spr', e: o.e, x: 13, y: 2, z: 125}], ab: [{m: 'spr', e: o.e, x: -13, y: 2, z: 47}, {m: 'st', d: 0.2}]}); }
    else if (['sofa', 'sessel', 'bett', 'himmel'].includes(id) && o.r < 2) { const x = id === 'sofa' ? [-46, 0, 46][Math.floor(TIZ() * 3)] : id === 'sessel' ? 0 : TIZ() < 0.5 ? -34 : 34, y = id === 'sofa' || id === 'sessel' ? 12 : 44, q = wo(x, y); if (S.some(s => s.k === o.i && Math.hypot(s.X - q[0], s.Y - q[1]) < 30)) return; const p = tiNeben(T, o, 26, o.r === 0 ? 1 : 0); if (frei(p)) a.push({n: 'm' + id, g: 2, s: p, auf: [{m: 'spr', e: o.e, x, y, z: o.it.top[0][4]}], ab: []}); }
  });
  if (owns('win')) inSims(r).forEach((f, i) => {
    const w = r.w[i], y = [0, 30, -30, 48, -48].find(d => Math.abs(d) < w.w / 2 - 6 && !S.some(s => s.k === f.k && Math.abs((w.k ? s.Y : s.X) - w.p - d) < 27)); if (y == null) return; const p = w.p + y, O = tiHin(r), l = [46, 70, 96, 124].map(d => (w.k ? {x: d, y: Math.round(p)} : {x: Math.round(p), y: d})).find(q => !O.some(b => q.x > b[0] - 8 && q.x < b[1] + 8 && q.y > b[2] - 8 && q.y < b[3] + 8));
    if (l) a.push({n: 'sims' + i, g: 2.5, s: l, auf: [{m: 'spr', X: w.k ? 8 : p, Y: w.k ? p : 8, Z: f.z}], ab: [], f: 1});
  });
  return a;
}
// Was sie oben tut: tagsüber schauen, putzen und dösen, nachts schlafen. Auf der Fensterbank schaut sie hinaus
function tiOben(o, nacht) { return nacht ? [{m: 'li', d: tiVon(45, 80)}] : o.f ? [{m: 'he', d: tiVon(9, 16)}, {m: 'li', d: tiVon(8, 14)}] : [{m: 'ob', d: tiVon(5, 8)}, {m: 'ob', d: 6, a: 'putz'}, {m: 'ob', d: tiVon(3, 5)}, {m: 'li', d: tiVon(12, 22)}]; }
function tiKatzeTut(T, r) {
  const nacht = gsK() === 'night', n = T.n++, l = tiOrte(T, r).filter(o => o.n !== T.ol);
  if (l.length && n % 3 !== 1) { let z = TIZ() * l.reduce((s, o) => s + o.g, 0); const o = l.find(o => (z -= o.g) < 0) || l[0]; T.ol = o.n; return [tiGh(o.s), ...o.auf, ...tiOben(o, nacht), ...o.ab, {m: 'spr', X: o.s.x, Y: o.s.y}, {m: 'st', d: 2.7, p: 'streck'}]; }
  if (n % 3 !== 1) T.ol = ''; const p = tiPlatz(T, true); return [tiGh(p), {m: 'si', d: tiVon(3, 5)}, {m: 'si', d: 6, a: 'putz'}, ...(l.length ? [] : [{m: 'li', d: nacht ? 50 : tiVon(10, 18)}])];
}

// --- Abspielen
function tiNext(T) {
  let i = 0; for (;;) {
    if (!T.q.length) T.q = tiDenk(T); let s = T.q.shift(); const zw = tiZwischen(T, s); if (zw) { T.q.unshift(s); s = zw; } const v0 = T.m === 'tor' && T.s0 && T.s0.tor.k > 1 ? 44 : 0; T.m = s.m; T.s0 = s; T.t = T.z; T.d = s.d || 0; if (s.m !== 'li' && s.m !== 'spr') T.korb = s.m === 'geh' && T.q[0] && T.q[0].m === 'spr' && T.q[0].e && T.q[0].e[0] === 'korb' ? T.q[0].e : null;
    if (s.m === 'geh') { T.zx = s.x; T.zy = s.y; T.P = tiPfad(T, s.x, s.y); T.w = 0; T.v = v0; T.wz = null; T.V = s.v || TIV[T.k][0]; if (T.P || i++ > 6) { if (!T.P) { T.m = 'st'; T.d = 0.5; } return; } continue; }
    if (s.m === 'tor') tiTorAn(T, s); if (s.m === 'spr') tiSprAn(T, s); if (s.b != null) { T.f = s.b === 0 || s.b === 1 ? (s.b ? 1 : -1) : s.b === 2 ? 1 : -1; T.g = s.b < 2 ? -1 : 1; } if (s.m === 'si' || s.m === 'ob') Object.assign(T.K, {a: s.a || 'schau', t: T.z, e: T.z + T.d}); return;
  }
}
// Durch eine Klappe. td ist der Abstand der Körpermitte von der Wand, dahinter ist er kleiner als null
function tiTorAn(T, s) {
  const c = T.k === 'c', i = TINA[T.k][0] + 2, n = s.rein ? i : TINA[T.k][1]; s.a = s.rein ? -n : i; s.z = s.rein ? i : -n; const k = s.tor.k, v = k > 1, R = k === 3; T.d = v ? (n + i) / 44 : s.rein && !s.tor.zu ? (c ? 2.4 : 3) : s.rein ? (c ? 1.6 : 2.1) : c ? 2.2 : 2.8; T.f = (k === 1 || k === 2 ? 1 : -1) * (s.rein ? 1 : -1); T.g = (s.rein ? 1 : -1) * (v ? -1 : 1); if (s.rein) { T.ph = Math.atan2(T.g, T.f); T.si0 = 's'; T.X = R ? INL - s.a : k === 1 ? s.a : s.tor.p; T.Y = R ? s.tor.p : v ? INT - s.a : k ? s.tor.p : s.a; T.Z = 0; T.zx = R ? INL - 60 : k === 1 ? 60 : s.tor.p; T.zy = R ? s.tor.p : v ? INT - 60 : k ? s.tor.p : 60; } T.td = s.a;
}
// Von draußen schaut es erst mit dem Kopf durch die Klappe und kommt dann ganz herein. Hinaus stupst es sie erst mit der Nase an
const tiTorU = (s, u) => { const e = tiEb; if (s.tor.k > 1) return u; if (!s.rein) return u < 0.16 ? 0.07 * e(u / 0.16) : u < 0.28 ? 0.07 : 0.07 + 0.93 * e((u - 0.28) / 0.72); return s.rein && !s.tor.zu ? (u < 0.28 ? 0.42 * e(u / 0.28) : u < 0.5 ? 0.42 : 0.42 + 0.58 * e((u - 0.5) / 0.5)) : e(Math.max(0, (u - 0.08) / 0.92)); };
const tiO = (T, e) => { const L = T.r === ui.in && inQ && inQ.r.id === T.r ? inQ.L : inEnv(INR[T.r]).L, o = L.find(o => o.e === e); return o ? (ind && ind.on && ind.v && ind.v.i === o.i ? ind.v : o) : null; };
const tiAufP = (o, a) => { const p = iWo(o.r, a.x, a.y); return [o.X + p[0], o.Y + p[1], a.z]; };
function tiSprAn(T, s) {
  const o = s.e && tiO(T, s.e); if (s.e && !o) { T.q = []; T.auf = T.korb = null; T.Z = 0; T.s0 = {m: 'st'}; T.m = 'st'; T.d = 0.4; return; } s.p0 = [T.X, T.Y, T.Z]; s.p1 = o ? tiAufP(o, s) : [s.X, s.Y, s.Z || 0]; const a = s.p0, b = s.p1, w = Math.hypot(b[0] - a[0], b[1] - a[1]), dz = b[2] - a[2], hund = T.k !== 'c', x = (b[0] - a[0]) - (b[1] - a[1]);
  T.auf = null; T.sp = -0.01; T.sl = 0; s.h = hund ? 9 : 10 + Math.max(0, dz) * 0.1 + w * 0.05; s.c = hund ? 0.12 : 0.3; s.l = hund ? 0.12 : 0.2; s.u = hund ? 0.4 : 0.3 + (w + Math.abs(dz)) * 0.0014; T.d = s.c + s.u + s.l; if (Math.abs(x) > 6) { T.f = Math.sign(x); T.g = Math.max(-1, Math.min(1, (b[0] - a[0] + b[1] - a[1]) / Math.abs(x))); }
}
function tiSchritt(T, dt) {
  if (T.r && T.r !== ui.in && (T.m === 'geh' || T.m === 'tor')) { T.geht += dt * 3; T.zw += dt * 3; dt *= 4; } // durch Zimmer, die man nicht sieht, geht es zügig
  T.z += dt; T.dt = dt; const z = T.z - T.t; if (T.m !== 'weg') tiDreh(T, dt);
  if (T.m === 'weg') { if (T.z > T.kommt) tiKommt(T); return; }
  if (T.auf) { const o = T.r === ui.in ? tiO(T, T.auf.e) : 1; if (!o) { T.auf = null; T.korb = null; T.Z = 0; T.q = []; T.X = Math.round(Math.max(30, Math.min(INL - 30, T.X))); T.Y = Math.round(Math.max(30, Math.min(INT - 30, T.Y))); T.m = 'st'; T.t = T.z; T.d = 0.5; T.s0 = {}; return; } if (o !== 1) [T.X, T.Y, T.Z] = tiAufP(o, T.auf); }
  if (T.m === 'geh') {
    const P = T.P; const en = T.s0.e || 0, qu = T.wz == null ? 1 : Math.max(0, Math.cos(tiWi(T.wz - T.ph))); let ve = Math.min(Math.sqrt(en * en + 2 * 150 * Math.max(0, P.n - T.w)), 10 + T.V * qu * qu); for (const k of P.k) if (k > T.w) ve = Math.min(ve, Math.sqrt(20 * 20 + 2 * 150 * (k - T.w))); T.v += Math.max(-420 * dt, Math.min(200 * dt, Math.min(T.V, ve) - T.v)); T.v = Math.max(T.wz == null ? 0 : 9, T.v); T.w = Math.min(P.n, T.w + T.v * dt);
    let i = 1; while (i < P.l.length - 1 && P.l[i] < T.w) i++; const a = P.p[i - 1], b = P.p[i], u = (T.w - P.l[i - 1]) / (P.l[i] - P.l[i - 1]), x = b[0] - a[0], y = b[1] - a[1], q = Math.abs(x - y); T.X = a[0] + x * u; T.Y = a[1] + y * u; if (q > 1) { T.f = Math.sign(x - y); T.g = Math.max(-1, Math.min(1, (x + y) / q)); } T.wz = Math.atan2(x + y, x - y);
    if (T.w >= P.n - 0.01) { T.X = b[0]; T.Y = b[1]; if (!en) T.v = 0; tiNext(T); } return;
  }
  if (T.m === 'tor') {
    const s = T.s0, u = Math.min(1, z / T.d), d = s.a + (s.z - s.a) * tiTorU(s, u); T.v = Math.abs(d - T.td) / Math.max(dt, 0.001); T.td = d; if (s.tor.k === 3) { T.X = INL - d; T.Y = s.tor.p; } else if (s.tor.k === 1) { T.X = d; T.Y = s.tor.p; } else if (s.tor.k) { T.X = s.tor.p; T.Y = INT - d; } else { T.X = s.tor.p; T.Y = d; } if (u < 1) return; if (s.tor.k < 2) T.v = 0;
    if (s.rein) { T.X = Math.round(T.X); T.Y = Math.round(T.Y); tiNext(T); return; } const von = T.r; T.r = s.tor.zu; if (T.r === T.ziel) T.zw = T.z + tiVon(16, 30); if (!T.r) { T.m = 'weg'; T.q = []; T.kommt = T.z + (T.k === 'c' ? tiVon(30, 60) : tiVon(20, 36)); return; }
    const t = tiTor(INR[T.r]).find(t => t.zu === von); T.q = [{m: 'tor', tor: t, rein: 1}]; tiNext(T); return;
  }
  if (T.m === 'spr') {
    const s = T.s0, u = Math.max(0, Math.min(1, (z - s.c) / s.u)), a = s.p0, o = s.e && T.r === ui.in && tiO(T, s.e), b = o ? tiAufP(o, s) : s.p1; T.sp = z < s.c ? -z / s.c : u; T.sl = Math.max(0, (z - s.c - s.u) / s.l); T.X = a[0] + (b[0] - a[0]) * u; T.Y = a[1] + (b[1] - a[1]) * u; T.Z = a[2] + (b[2] - a[2]) * u + 4 * s.h * u * (1 - u);
    if (z >= T.d) { if (s.e) T.auf = {e: s.e, x: s.x, y: s.y, z: s.z}; else if (!s.Z) { T.X = Math.round(T.X); T.Y = Math.round(T.Y); T.Z = 0; } tiNext(T); } return;
  }
  if (z >= T.d) tiNext(T);
}
// Von draußen herein. Sobald ein Hund drinnen ist, ist draußen auch kein Spiel mehr im Gang
function tiKommt(T) {
  const hund = T.k !== 'c'; if ((hund && gsK() === 'night') || tiBoese() || tiS.l.some(o => o !== T && o.m === 'tor' && o.r === INROOM[0].id)) { T.kommt = T.z + 1.5; return; }
  if (hund) spS = null; T.r = INROOM[0].id; T.geht = T.z + (hund ? tiVon(70, 115) : tiVon(80, 130)); T.gr = T.n = 0; T.ol = ''; T.ziel = inNow() && (hund || TIZ() < 0.7) ? ui.in : tiHeim(T.k); T.zw = T.z + tiVon(12, 20); T.auf = null; T.si = ''; T.A = null; T.q = [{m: 'tor', tor: tiTor(INROOM[0]).find(t => !t.zu), rein: 1}]; tiNext(T);
}

// --- Zeichnen. Ein Tier ist eine Gruppe zwischen den Möbeln: Schatten und darin die Ansicht s Seite, v von vorn sitzend, l liegend, r wälzt sich, b von hinten.
// Von der Seite liegt es schräg wie die Richtung, in die es läuft. Beim Neuzeichnen des Zimmers wandert dieselbe Gruppe ins neue Bild
const TIZZ = '<g class="ti-zz" font-family="Figtree,system-ui,sans-serif" font-weight="800">' + [[0, 0, 11], [8, -10, 8.6], [15, -18, 6.6]].map(z => '<text class="hu-z" x="' + z[0] + '" y="' + z[1] + '" font-size="' + z[2] + '">z</text>').join('') + '</g>';
function tiBau(T) {
  const q = {k: 'day', win: false}, c = T.k === 'c', g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), an = (n, s) => '<g class="ti-' + n + '">' + s + '</g>', zz = (x, y) => '<g transform="translate(' + x + ' ' + y + ')">' + TIZZ + '</g>'; g.setAttribute('class', 'ti'); g.setAttribute('aria-hidden', 'true');
  g.innerHTML = '<clipPath id="ti-c' + T.k + '"><path d="M0 0"/></clipPath><g class="ti-p"><g class="ti-h">' + gE(0, 0, c ? 18 : 27, c ? 5 : 7, 'url(#hg-ish)') + '</g>' + (c ? an('s', '<g class="ka-j">' + kaSide(q) + '</g>') + an('v', kaSitz(q)) + an('l', kaKorb(q)) + an('b', kaRueck(q)) + an('z', zz(-2, -24)) : T.k === 'b' ? an('s', '<g class="hu-j">' + goSide(q) + '</g>') + an('v', goSit(q)) + an('l', goKorb(q)) + an('r', goRoll(q)) + an('z', zz(-8, -36)) : an('s', '<g class="hu-j">' + huSide(q) + '</g>') + an('v', huSit(q)) + an('l', huKorb()) + an('z', zz(-12, -32))) + '</g>';
  T.el = g; T.elr = T.r; T.si = ''; const f = n => g.querySelector('.ti-' + n); T.E = {p: f('p'), h: f('h'), s: f('s'), v: f('v'), l: f('l'), r: f('r'), b: f('b'), z: f('z'), c: g.querySelector('clipPath path'), j: g.querySelector(c ? '.ka-j' : '.hu-j')}; return g;
}
const tiAns = m => (m === 'si' || m === 'ob' ? 'v' : m === 'li' ? 'l' : m === 'ro' ? 'r' : m === 'he' ? 'b' : 's');
const tiMix = (a, b, u) => { if (!a) return b; const r = {}; for (const k in b) r[k] = kaWeich(a[k], b[k], u); return r; };
function tiMal(T, dt) {
  const E = T.E, S = TIG[T.k], n = v => Math.round(v * 100) / 100, m3 = a => 'matrix(' + a.map(v => Math.round(v * 1000) / 1000).join(' ') + ')', si = tiAns(T.m), z = T.z - T.t, S0 = Math.sin, weich = k => 1 - Math.exp(-dt * k), hund = T.k !== 'c', s = T.s0 || {};
  if (si !== T.si) { T.vt = T.si ? T.z : 0; T.si = si; E.p.setAttribute('class', 'ti-p ' + si); if (si === 's') T.A = null; }
  const wz = T.vt ? Math.min(1, (T.z - T.vt) / 0.2) : 1, br = 0.62 + 0.38 * tiEb(wz), x = iX(T.X, T.Y), y = iY(T.X, T.Y, T.Z); spTr(E.p, 'translate(' + n(x) + ' ' + n(y) + ')');
  // Vor einer Klappe ist nur zu sehen, was schon im Zimmer ist
  const tor = T.m === 'tor' && s.tor.k < 2 && s.tor, cl = tor ? 'M' + gn(tor.k ? iX(0, tor.p) : iX(tor.p, 0)) + '-900H' + (tor.k ? 1800 : -1000) + 'V1400H' + gn(tor.k ? iX(0, tor.p) : iX(tor.p, 0)) + 'Z' : ''; if (T.cl !== cl || T.clE !== E) { T.cl = cl; T.clE = E; if (cl) { E.c.setAttribute('d', cl); T.el.setAttribute('clip-path', 'url(#ti-c' + T.k + ')'); } else T.el.removeAttribute('clip-path'); }
  const blass = T.m === 'tor' && s.tor.k > 1 ? tiEb(1 - (-T.td - 4) / (hund ? 56 : 34)) : 1; if (E.op !== blass) { E.op = blass; T.el.setAttribute('opacity', n(blass)); } // geht durch den offenen Durchgang ins blasse Zimmer davor
  const sprung = T.m === 'spr', bz = sprung ? (T.sp < 0.5 ? s.p0[2] : s.p1[2]) : 0; spTr(E.h, 'translate(0 ' + n(sprung ? IC * (T.Z - bz) : 0) + ') scale(' + n((T.Z > 1 && !sprung ? 0.86 : 1) * (sprung ? 1 - 0.4 * S0(Math.PI * Math.max(0, T.sp)) : 1) * (si === 'l' && hund ? 1.12 : 1)) + ')');
  if (si === 's') {
    const hq = Math.cos(T.ph), f = T.fx = (Math.sign(hq) || 1) * Math.max(0.34, Math.min(1, Math.abs(hq) * 1.5)); T.gx = Math.max(-1, Math.min(1, Math.sin(T.ph) / Math.max(0.05, Math.abs(hq)))); const w = 1 - (hund ? 0.15 : 0.03) * Math.abs(T.gx), v = T.v * 0.75 / S; spTr(E.s, m3([f * w * S * br, T.gx * IB / IA * w * S * br * Math.abs(f), 0, S, 0, 0])); T.sk = S; T.s += v * dt + (hund ? 0 : T.pd * dt * 5);
    // Der Kopf bleibt gerade, sonst schaut ein Tier, das nach hinten läuft, an die Decke
    const ks = T.gx * IB / IA * w * Math.abs(f), kopf = 'matrix(1 ' + n(-0.8 * ks) + ' 0 1 0 ' + n(ks < 0 ? -(hund ? 6 : 5) * ks : -(hund ? 4 : 3) * ks) + ') ';
    const geht = T.m === 'geh' || T.m === 'tor', eng = tor ? Math.max(0, 1 - Math.abs(T.td + (hund ? 4 : 0)) / (hund ? 62 : 36)) : 0, tief = tor ? Math.max(0, Math.min(1, ((s.rein ? -T.td : T.td) - 6) / 14)) : 0; let P;
    if (hund) {
      const si2 = s.p === 'setz' || s.p === 'auf'; P = geht || (T.pd > 0.6 && !si2) ? tiGang(T, v, v * dt, T.z) : si2 ? tiSink(T, s.wie, s.p === 'auf' ? 1 - z / T.d : z / T.d, T.z) : s.p ? spPose({p: s.p, g: {d: T.d}, z, s: 0, v: 0, b: 0, u: 0}, T.z) : tiSteh(T.z, z);
      if (eng) { P.k += 10 * eng + (T.k === 'b' ? 42 : 28) * tief; P.t = P.t * (1 - eng) - 26 * eng; P.j[1] += (T.k === 'b' ? 5 : 2) * eng + (T.k === 'b' ? 4 : 1.5) * tief; P.j[6] = 1 - 0.05 * eng - (T.k === 'b' ? 0.08 : 0.03) * tief; P.o -= 8 * eng + 14 * tief; } // den Kopf senken, solange er unter der Klappe ist
      if (!P.h) P.h = [0, 0, 0, 0]; if (sprung) { const u = Math.max(0, T.sp), h = S0(Math.PI * u), d = T.sp < 0 ? -T.sp : 0; P.j = [0, 3 * d, -15 * Math.cos(Math.PI * u) * (T.sp > 0 ? 1 - T.sl : 0), 0, -20, 1, 1 - 0.07 * d - 0.07 * S0(Math.PI * T.sl)]; P.l = [34 * h, 24 * h, -30 * h, -42 * h]; P.k = 8 * Math.cos(Math.PI * u) * (T.sp > 0 ? 1 : 0); }
      const A = T.A = tiMix(T.A, P, geht ? weich(34) : weich(15)), j = A.j, B = sprung ? null : tiPfoten4(T, A), H = E.H || (E.H = ['hu-k', 'hu-m', 'hu-t', 'hu-o'].map(c => E.s.querySelector('.' + c)).concat('abcd'.split('').map(c => E.s.querySelector('.hu-l.' + c)))), r = a => 'rotate(' + n(a) + ')';
      spTr(E.j, 'translate(' + n(j[0]) + ' ' + n(j[1]) + ') rotate(' + n(j[2]) + ' ' + n(j[3]) + ' ' + n(j[4]) + ') scale(' + n(j[5]) + ' ' + n(j[6]) + ')'); [A.k, Math.max(0, A.m), A.t, A.o, ...A.l].forEach((a, i) => spTr(H[i], (i ? '' : kopf) + r(a) + (i > 3 && B ? ' scale(1 ' + n(B[i - 4]) + ')' : '')));
    } else {
      P = kaPoseR(geht ? {m: 'lauf', vv: Math.max(24, v), weg: T.s * 1.3, t: T.t} : T.pd > 0.6 ? {m: 'lauf', vv: 24, weg: T.s * 1.3, t: T.t} : s.p === 'streck' ? {m: 'sitz', a: 'streck', t: T.t} : {m: 'eck', g: 2, t: T.t}, T.z); if (s.p === 'setz' || s.p === 'auf') { const u = tiEb(s.p === 'auf' ? 1 - z / T.d : z / T.d), l = s.wie === 'l'; P.j = l ? [0, 6.5 * u, 0, 0, -17, 1 + 0.03 * u, 1 - 0.1 * u] : [2 * u, 1.5 * u, -19 * u, 10, -17, 1 - 0.05 * u, 1]; P.k = [(l ? -4 : 13) * u, 0, 0]; P.l = l ? [[-50 * u, 84 * u], [-46 * u, 80 * u], [-52 * u, 84 * u], [-56 * u, 88 * u]] : [[-40 * u, 78 * u], [-36 * u, 74 * u], [18 * u, 0], [20 * u, 0]]; P.r = [-1.9 - 0.9 * u, 0.12, 0.05]; }
      if (eng) { P.j[1] += 2 * eng; P.k = [P.k[0] + 10 * eng, P.k[1], P.k[2] + 3 * eng]; P.r = [-2.9, 0.03, 0.05]; }
      if (sprung) { // ducken, strecken, landen
        const d = T.sp < 0 ? -T.sp : 0, u = Math.max(0, T.sp), h = u > 0 ? S0(Math.PI * Math.min(1, u * 0.94 + 0.06)) : 0, hoch = s.p1[2] - s.p0[2], w0 = Math.atan2(hoch, 30 + Math.hypot(s.p1[0] - s.p0[0], s.p1[1] - s.p0[1])) * 57 * 0.8, wi = u > 0 && u < 1 ? -w0 * (hoch > 0 ? 1 - u * 0.7 : 0.3 + u * 0.7) - 14 * Math.cos(Math.PI * u) : 0, l = S0(Math.PI * T.sl);
        P.j = [0, 4 * d + 3 * l, wi, 0, -17, 1 + 0.1 * h, 1 - 0.08 * d - 0.09 * l]; P.k = [-14 * d - wi * 0.4, 1, 0]; P.l = u > 0 && u < 1 ? [[44 * h, 10 * h], [36 * h, 14 * h], [-74 * h, -10 * h], [-62 * h, 10 * h]] : [[-36 * d, 54 * d], [-32 * d, 50 * d], [-31 * d, 45 * d], [-36 * d, 48 * d]]; P.r = u > 0 && u < 1 ? [-3 + 0.5 * h, 0.04, 0.05] : [-2.7, 0.06, 0.12]; P.o = 4;
      }
      const B = T.A, A = T.A = B ? {j: kaWeich(B.j, P.j, weich(30)), k: kaWeich(B.k, P.k, weich(18)), l: kaWeich(B.l, P.l, weich(32)), r: kaWeich(B.r, P.r, weich(10)), o: kaWeich(B.o, P.o, weich(12))} : P, j = A.j, H = E.H || (E.H = {l: 'abcd'.split('').map(k => { const o = E.s.querySelector('.ka-o.' + k); return [o, o.querySelector('.ka-n')]; }), k: [E.s.querySelector('.ka-kf'), ...E.s.querySelectorAll('.ka-e')]});
      spTr(E.j, 'translate(' + n(j[0]) + ' ' + n(j[1]) + ') rotate(' + n(j[2]) + ' ' + n(j[3]) + ' ' + n(j[4]) + ') scale(' + n(j[5]) + ' ' + n(j[6]) + ')'); spTr(H.k[0], 'translate(' + n(A.k[1]) + ' ' + n(A.k[2]) + ') ' + kopf + 'rotate(' + n(A.k[0]) + ')'); spTr(H.k[1], 'rotate(' + n(A.o) + ' 8 -14)'); spTr(H.k[2], 'rotate(' + n(A.o) + ' 3 -14)');
      H.l.forEach((l, i) => { spTr(l[0], 'rotate(' + n(A.l[i][0]) + ')'); spTr(l[1], 'rotate(' + n(A.l[i][1]) + ')'); }); kaSchwanz(E.s, kaRute(-13.5, -22.5, A.r[0], i => A.r[1] + A.r[2] * S0(T.z * 4.2 - i * 0.75), 10, 2.4));
    }
  } else if (si === 'v') {
    if (hund) { const v = S0(T.z * 5.2), g = S * (T.k === 'a' ? 1.07 : 1.054); spTr(E.v, 'rotate(' + n(1.2 * v) + ') scale(' + n(br * g) + ' ' + n((1 + 0.012 * v - 0.06 * S0(Math.PI * wz)) * g) + ')'); }
    else { const K = T.K; K.P = kaMix(K.P, kaPoseS(K, T.z), weich(13)); kaSitzAn(E.v, K.P, T.z); spTr(E.v, 'scale(' + n(br * S) + ' ' + n(S) + ')'); }
  } else if (si === 'l') spTr(E.l, 'scale(' + n(S * (0.84 + 0.16 * wz) * (T.k === 'a' ? 1.04 : 1)) + ' ' + n(S * (0.62 + 0.38 * wz) * (T.k === 'a' ? 1.04 : 1) * (1 + 0.013 * S0(T.z * 1.9))) + ')');
  else if (si === 'r') { // wälzt sich auf dem Rücken
    const v = S0(T.z * 7.4), k = S0(T.z * 3.1), H = E.H2 || (E.H2 = [E.r.querySelectorAll('.hr-l'), E.r.querySelector('.hr-t')]), e = Math.min(1, z / 0.25, Math.max(0.55, (T.d - z) / 0.2)); spTr(E.r, 'translate(' + n(3.5 * v) + ' ' + n(-Math.abs(v)) + ') rotate(' + n(3.4 * v + 2 * k) + ') scale(' + n(S) + ' ' + n(S * (0.55 + 0.45 * e)) + ')'); H[0].forEach((f, i) => spTr(f, 'rotate(' + n(24 * S0(T.z * (10 + i * 1.3) + i * 1.9) + 9 * v) + ')')); spTr(H[1], 'rotate(' + n(14 * S0(T.z * 13)) + ')');
  } else { const v = S0(T.z * 0.55), k = E.K || (E.K = E.b.querySelector('.ka-kf')); spTr(E.b, 'scale(' + n(br * S) + ' ' + n(S) + ')'); spTr(k, 'translate(' + n(2.2 * v * Math.abs(v)) + ' 0) rotate(' + n(5 * v * Math.abs(v)) + ')'); kaSchwanz(E.b, kaRute(4, -4, 1.15, i => 0.06 + 0.07 * S0(T.z * 1.7 - i * 0.5), 9, 2.700)); }
  const zz = si === 'l' && T.z - T.t > 2.5 ? (gsK() === 'day' ? '#7c86a8' : '#ffffff') : ''; if (E.zz !== zz) { E.zz = zz; E.z.style.display = zz ? 'inline' : ''; E.z.setAttribute('fill', zz || '#7c86a8'); }
}
// Kasten eines Tiers im Zimmer, für die Reihenfolge zwischen den Möbeln
function tiKasten(T) {
  const c = T.k === 'c', l = c ? 13 : 30, b = c ? 7 : 10, s = tiAns(T.m) === 's', a = s && Math.abs(T.gx) > 0.5, X = s ? (a ? ((T.fx > 0) === (T.gx > 0) ? l : b) : l * 0.6) : c ? 9 : 15, Y = s ? (a ? ((T.fx > 0) === (T.gx > 0) ? b : l) : l * 0.6) : c ? 9 : 15;
  return [T.X - X, T.X + X, T.Y - Y, T.Y + Y, T.Z, T.Z + (c ? 34 : 62)];
}
// Jedes Tier an die richtige Stelle zwischen den Möbeln hängen: nach allem, was dahinter steht, und vor allem, was davor steht
function tiReihe(da, ob, zwang) {
  const K = [...ob.children].filter(e => e.classList.contains('ip')), L = inQ.L, dr = ind && ind.on && ind.v ? [ind.v, ...(ind.kn || [])] : [], kn = K.map(e => (e.id === 'ip-g' ? L.find(o => o.gh) : dr.find(o => o.i === +e.dataset.ip) || L.find(o => !o.gh && o.i === +e.dataset.ip))), rg = kn.map(o => (o ? inRang(o) : 5)); let lo = rg.findIndex(v => v >= 5), hi = rg.findIndex(v => v > 5); if (hi < 0) hi = K.length; if (lo < 0) lo = hi;
  const l = da.map(T => {
    const q = tiKasten(T), x = iX(T.X, T.Y), y = iY(T.X, T.Y, T.Z), bo = [x - 34, y - 60, x + 34, y + 6], auf = T.auf ? T.auf.e : T.m === 'spr' && T.s0.e && T.sp > 0.4 ? T.s0.e : null; let ab = lo; const h = kn.map((o, i) => { if (!o || i < lo || i >= hi) return 0; if (auf && (o.e === auf || (o.k != null && L.some(p => p.e === auf && p.i === o.k)))) { ab = i + 1; return 0; } const v = iHint(o.q, q); return v ? v * (1 + vpOv(inBox(o), bo) * 0.02) : 0; });
    let w = 0; for (let i = ab; i < hi; i++) if (h[i] < 0) w -= h[i]; for (let i = lo; i < ab; i++) if (h[i] > 0) w += h[i]; let g = ab, bw = w; for (let i = ab; i < hi; i++) { w += h[i]; if (w < bw - 1e-6) { bw = w; g = i + 1; } } return {T, g, t: q[0] + q[1] + q[2] + q[3] + T.Z};
  }).sort((a, b) => a.g - b.g || a.t - b.t), sig = l.map(o => o.T.k + o.g).join() + '|' + K.length; if (!zwang && sig === tiS.sig && l.every(o => o.T.el.parentNode === ob)) return; tiS.sig = sig;
  const bl = ob.querySelector('.inbl'); l.forEach(o => ob.insertBefore(o.T.el, K[o.g] || bl || null));
}
// Die Klappen schwingen auf, wenn ein Tier hindurchgeht: Die Nase drückt sie auf, über den Rücken gleitet sie zu und pendelt aus. Rückgabe: Bewegt sich noch eine?
function tiSchwing(ob, da, dt) {
  let r = false; ob.querySelectorAll('.ti-t').forEach(e => {
    const zu = e.dataset.z, K = tiS.kl[zu] || (tiS.kl[zu] = {a: 0, v: 0}), T = da.find(T => T.m === 'tor' && T.s0.tor.zu === zu); if (T) { const N = TINA[T.k], o = T.s0.rein ? tiEb((T.td + N[0] + 2) / 14) * tiEb((N[2] - T.td) / 16) : tiEb((N[0] - T.td) / 10) * tiEb((T.td + N[1]) / 12) * Math.pow(Math.max(0, Math.cos(tiWi(T.ph - Math.atan2(T.g, T.f)))), 4); K.a += ((T.s0.rein ? 74 : -80) * o - K.a) * (1 - Math.exp(-dt * 22)); K.v = 0; } else for (let i = 0; i < 4; i++) { K.v += (-95 * K.a - 5.5 * K.v) * dt / 4; K.a += K.v * dt / 4; } if (Math.abs(K.a) > 0.6 || Math.abs(K.v) > 4) r = true; else K.a = K.v = 0;
    const a = K.a * Math.PI / 180, c = (e.dataset.k === '1' ? 1 : -1) * Math.sin(a), d = Math.max(0.02, Math.cos(a) + IQ * Math.sin(a)), h = TIK.h, n = v => Math.round(v * 1000) / 1000; spTr(e, K.a ? 'matrix(1 0 ' + n(c) + ' ' + n(d) + ' ' + n(c * h) + ' ' + n(-h + d * h) + ')' : '');
  }); return r;
}
// Abends liegt über dem Zimmer eine dunkle Fläche mit Löchern für die Fenster. Sitzt die Katze vor einem Fenster, gehört ihr Umriss nicht zum Loch
const TIUM = {v: 'M-10.500-50L-3.500-44H3.500L10.500-50L10.600-37C11-31 9-27.500 6.500-26C9-20 12.500-10 12.500-3L10 0H-10L-12.500-3C-12.500-10-9-20-6.500-26C-9-27.500-11-31-10.600-37Z', b: 'M-9.800-46L-4-39H4L9.800-46L9.600-34C9.800-29 8-26 6.500-25C9-20 11.500-10 11.500-3L8 0H-8L-11.500-3C-11.500-10-9-20-6.500-25C-8-26-9.800-29-9.600-34Z', l: 'M-15-15C-12-19-4-19 4-19C12-17 16-12 15.500-7C15-2 10 0 0 1.500C-10 1.500-16-2-17-8Z'};
function tiFenster(w, da) {
  const g = w.querySelector('.ti-fk'); if (!g) return; const l = da.filter(T => T.Z > 40 && T.m !== 'spr' && T.m !== 'st'), sig = l.map(T => T.si + Math.round(T.X) + '.' + Math.round(T.Y)).join(); if (g.tiS === sig) return; g.tiS = sig;
  g.innerHTML = l.map(T => '<path d="' + (TIUM[T.si] || TIUM.l) + '" transform="translate(' + gn(iX(T.X, T.Y)) + ' ' + gn(iY(T.X, T.Y, T.Z)) + ') scale(' + TIG[T.k] + ')"/>').join('');
}
// Pfote am Zimmer, in dem gerade ein Tier ist
function tiPfoten() {
  document.querySelectorAll('.inrl [data-r]').forEach(b => { const an = tiS.l.some(T => T.r === b.dataset.r), t = b.querySelector('.ti-w'); if (b.classList.contains('ti-da') !== an) { b.classList.toggle('ti-da', an); if (t) t.textContent = an ? ', hier ist gerade ein Tier' : ''; } });
}
// Ein Bild zeichnen. Rückgabe: 0 jemand läuft, 1 alle sitzen oder stehen, 2 alle schlafen, dann genügen weniger Bilder in der Sekunde
function tiBild(w, dt) {
  const ob = w.querySelector('.in-ob'), da = tiS.l.filter(T => T.r === ui.in && T.m !== 'weg'), neu = tiS.w !== w; tiS.w = w; if (!ob || !inQ || inQ.r.id !== ui.in) return 2;
  tiS.l.forEach(T => { if (!T.el) return; if (T.elr !== ui.in) T.el = null; else if (!da.includes(T)) { T.el.remove(); T.el = null; } }); da.forEach(T => { if (!T.el) tiBau(T); tiMal(T, dt); });
  if (neu || da.some(T => T.el.parentNode !== ob) || tiS.t > tiS.ot) { tiS.ot = tiS.t + 0.11; tiReihe(da, ob, neu); tiPfoten(); tiFenster(w, da); }
  const sw = tiSchwing(ob, da, dt); return sw ? 0 : da.reduce((m, T) => Math.min(m, T.z - T.t < 0.4 ? 0 : T.m === 'li' || T.m === 'he' ? 2 : T.m === 'si' || T.m === 'ob' ? 1 : 0), 2);
}
function tiLauf() {
  cancelAnimationFrame(tiR); clearTimeout(tiT); tiR = tiT = 0; const w = inNow() && !document.hidden && document.querySelector('#gsstage .gsw.inw:not(.gsold)'); if (!w) return; if (!tiGeht()) { tiS = null; return; } if (!tiS) tiEin();
  const now = performance.now(), dt = (now - tiS.u) / 1000; let ruhe = 0;
  // Ist das Bild aus dem Fenster gescrollt, läuft alles weiter, ohne gezeichnet zu werden
  if (now > tiS.sv || tiS.w !== w) { tiS.sv = now + 500; const r = w.getBoundingClientRect(); tiS.aus = r.bottom < 0 || r.top > innerHeight; }
  if (dt > 0.021 || tiS.w !== w) { const d = Math.max(0.001, Math.min(0.2, dt)); tiS.u = now; tiS.t += d; tiS.l.forEach(T => tiSchritt(T, d)); if (tiS.aus && tiS.w === w) ruhe = 3; else ruhe = tiBild(w, d); }
  if (ruhe) tiT = setTimeout(() => { tiR = requestAnimationFrame(tiLauf); }, [0, 28, 100, 180][ruhe]); else tiR = requestAnimationFrame(tiLauf);
}
// --- Hinein und hinaus: Wer gerade im Haus ist, ist auch im Zimmer zu sehen, und wer beim Hinausgehen noch drinnen ist, kommt gleich durch die Klappe nach
const tiDrin = (k, now) => { const o = spS && spS.p.haus && spS.p[k] && now - spS.t < spS.p.d ? spOrt(spS.p[k], now - spS.t) : null; return o ? (o.p === 'weg' ? o.z + 0.4 : o.p === 'rein' && o.z > 0.5 ? 0 : -1) : -1; };
const tiWo = () => { const n = performance.now() / 1000; return tiGeht() && (tiDrin('a', n) >= 0 || tiDrin('b', n) >= 0 || (kaS && kaS.m === 'drin' && gsK() === 'day')) ? INROOM[0].id : ''; };
function tiEin() {
  const now = performance.now() / 1000, k = gsK(), W = INROOM[0]; tiS = {t: 0, ot: 0, sv: 0, aus: false, u: performance.now(), l: [], kl: {}, w: null, sig: ''}; let j = 0; const vor = [];
  ['a', 'b'].forEach((n, i) => { if (!owns(i ? 'dog2' : 'dog')) return; const T = tiNeu(n), d = tiDrin(n, now); tiS.l.push(T); T.z = 0; T.kommt = d >= 0 ? -1 : k === 'night' ? 1e9 : tiVon(1.6, 2.6) + j++ * tiVon(3.2, 5); if (d >= 0) vor.push([T, d]); }); if (vor.length) spS = null;
  if (owns('cat')) { const T = tiNeu('c'), d = kaS && kaS.m === 'drin' ? now - kaS.t : -1; tiS.l.push(T); if (d >= 0 && (k === 'day' || d < 5)) vor.push([T, Math.min(12, d)]); else if (k === 'night' || d >= 0) tiSetz(T, W); else T.kommt = k === 'day' ? tiVon(8, 14) : tiVon(3, 5); }
  // Wer schon eine Weile drinnen ist, ist in der Zeit schon ein Stück gelaufen
  vor.forEach(([T, d]) => { T.kommt = -1; tiSchritt(T, 0.01); if (T.r) for (let i = 0; i < d / 0.05; i++) tiSchritt(T, 0.05); });
}
// Abends und nachts sitzt die Katze zuerst dort, wo man sie von außen sieht: im Fenster des Wohnzimmers. Ohne Fenster liegt sie auf ihrem Platz oder am Boden
function tiSetz(T, W) {
  T.r = W.id; T.geht = 1e9; T.ziel = tiHeim('c'); T.zw = tiVon(20, 32); T.X = 260; T.Y = 300; const l = tiOrte(T, W), o = l.find(o => o.f) || l.find(o => o.n === 'kratz') || l[0], nacht = gsK() === 'night', p = o ? [o.s.x, o.s.y] : tiPlatz(T, true); [T.X, T.Y] = p; T.zx = p[0]; T.zy = p[1]; T.n = 1; if (!o) { T.q = [{m: 'li', d: 30}]; tiNext(T); return; }
  const s = o.auf[o.auf.length - 1]; T.ol = o.n; if (s.e) T.auf = {e: s.e, x: s.x, y: s.y, z: s.z}; else { T.X = s.X; T.Y = s.Y; T.Z = s.Z; } if (T.auf) { const a = tiO(T, s.e); if (a) [T.X, T.Y, T.Z] = tiAufP(a, T.auf); }
  T.q = [{m: nacht ? 'li' : 'he', d: tiVon(12, 18)}, ...o.ab, {m: 'spr', X: p[0], Y: p[1]}, {m: 'st', d: 2.7, p: 'streck'}]; tiNext(T);
}
function tiRaus(q) {
  const l = tiS.l, now = performance.now() / 1000, alt = performance.now() - tiS.u > 20000; cancelAnimationFrame(tiR); clearTimeout(tiT); tiS = null; huQ = q; if (alt || q.who) return; const h = huH({o: owns}), D = l.filter(T => T.k !== 'c' && T.r).map(T => T.k).join(''), C = l.find(T => T.k === 'c');
  if (D && q.k !== 'night') { spS = {t: now, p: klPlan(h, owns('dog2') ? GGO.h : null, D, tiVon(1, 2.2), h, GGO.h, 1)}; ui.hu = ui.hg = null; }
  if (C && kaTop(q)) { kaS = kaNeu(now); if (C.r) Object.assign(kaS, {m: 'drin', w: 'k', s: 1, z: 'haus', zz: 'haus', t: now, n: now, tz: q.k === 'day' ? now + tiVon(6, 14) : 0}); else if (q.k === 'day') kaS.tr = now + tiVon(20, 50); }
}
// Zeichen am Reiter eines Zimmers
const TIPF = '<span class="vh ti-w"></span><i class="ti-pf" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="12" cy="16.2" rx="5.6" ry="4.7"/><ellipse cx="4.6" cy="11" rx="2.3" ry="3"/><ellipse cx="9.2" cy="6.4" rx="2.4" ry="3.2"/><ellipse cx="14.8" cy="6.4" rx="2.4" ry="3.2"/><ellipse cx="19.4" cy="11" rx="2.3" ry="3"/></svg></i>';

