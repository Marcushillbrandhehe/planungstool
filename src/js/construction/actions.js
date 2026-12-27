// --- Ändern: Jede Handlung läuft durch voDo. Reicht das Geld nicht oder passt etwas nicht, bleibt alles, wie es war
let vt = null; // Kosten und Fehler der laufenden Handlung
const voSnap = () => JSON.stringify([S.vo, S.hm.own, S.hm.b]), voBack = s => { const a = JSON.parse(s); S.vo = a[0]; S.hm.own = a[1]; S.hm.b = a[2]; };
const voErr = m => { if (!vt.err) vt.err = m; return false; };
const voNimm = (id, p) => { if (voLg(id) > 0) { S.vo.l[id]--; if (!S.vo.l[id]) delete S.vo.l[id]; vt.lg++; } else vt.n += p; };
const voHatW = id => id[0] === 'p' && VOWALL.some(w => w[0] === id && !w[3] && w[1].startsWith('Putz')) || id === 'creme' || ('w-' + id) in S.hm.b || ('w.' + id) in S.vo.m, voIstG = id => VOGRD.some(g => g[0] === id), voHatF = id => (voIstG(id) ? id in S.vo.m : id === 'eiche' || ('f-' + id) in S.hm.b || ('f.' + id) in S.vo.m);
const voPreis = (p, id) => (p === 'w' ? (voHatW(id) ? 0 : INP) : voHatF(id) ? 0 : voIstG(id) ? VOFF[id][3] : INP), voNt = (p, id) => !!(p === 'w' ? VOWF[id][4] : !voIstG(id) && VOFF[id][4]);
function voBelag(p, id) { const c = voPreis(p, id); if (!c) return; vt[voNt(p, id) ? 'nt' : 'n'] += c; if (p === 'f' && voIstG(id)) S.vo.m[id] = today(); else if (voDa(p, id)) S.vo.m[p + '.' + id] = today(); else S.hm.b[p + '-' + id] = today(); vt.neu = id; }
const voBx = e => { const it = voIt(e[0]), [a, b] = voHalb(it, e[4]); return [e[2] - a, e[2] + a, e[3] - b, e[3] + b]; }, voWb = (x, y, d) => (d ? [x * VOC - VOT, x * VOC + VOT, y * VOC, (y + 1) * VOC] : [x * VOC, (x + 1) * VOC, y * VOC - VOT, y * VOC + VOT]), voUe = (a, b, m) => a[0] < b[1] - m && a[1] > b[0] + m && a[2] < b[3] - m && a[3] > b[2] + m;
// Alles, was so nicht stehen kann, als Liste von Schlüsseln. Neu hinzukommen darf nichts davon
const voKonf = () => voMitR(voKonfR);
function voKonfR() {
  const o = S.vo, R = voRaum(), L = new Map(), tr = (l, x, y) => !l || R.inn[l - 1].has(x + ',' + y), da = (l, x, y) => voBodenDa(l, x, y);
  Object.keys(o.f).forEach(k => { const [l, x, y] = voZ(k); if (!tr(l, x, y)) L.set('f' + k, 'Darüber ist noch ein Stockwerk. Reiß zuerst oben ab.'); });
  const W = [[], [], []]; Object.entries(o.w).forEach(([k, e]) => { const [l, x, y, d] = voZ(k), z = d ? [x - 1, y] : [x, y - 1]; W[l].push([x, y, d, k, voWb(x, y, d), e]); if (l && !da(l, x, y) && !da(l, ...z)) L.set('w' + k, 'Oben braucht jede Wand einen Boden.'); });
  const D = o.o.map(e => [e, voIt(e[0]), voBx(e)]);
  D.forEach(([e, it, b], i) => {
    if (it.t === 'd') return; const m = it.id === 'treppe' ? 9 : 2; if (it.t === 'w' || it.t === 's' || it.t === 'c') { if (e[1] && it.t !== 'w' && !da(e[1], Math.floor(e[2] / VOC), Math.floor(e[3] / VOC))) L.set('b' + e.join(), 'Für ' + it.n + ' fehlt dort der Boden.'); return; }
    if (b[0] < o.b[0] * VOC - 1 || b[2] < o.b[1] * VOC - 1 || b[1] > o.b[2] * VOC + 1 || b[3] > o.b[3] * VOC + 1) L.set('x' + e.join(), it.n + ' passt nicht mehr auf das Grundstück.');
    let nass = 0, tro = 0; for (let x = Math.floor((b[0] + 6) / VOC); x * VOC < b[1] - 6; x++) for (let y = Math.floor((b[2] + 6) / VOC); y * VOC < b[3] - 6; y++) { if (e[1] && !da(e[1], x, y)) L.set('b' + e.join(), 'Für ' + it.n + ' fehlt dort der Boden.'); if (!e[1] && voNass(o.f[voK(0, x, y)])) nass++; else tro++; }
    if (it.na ? tro : nass && it.t === 'b') L.set('n' + e.join(), it.na ? it.n + ' gehört auf Teich oder Pool.' : 'Im Wasser kann ' + it.n + ' nicht stehen.');
    if (!it.luft) W[e[1]].forEach(w => { if (voUe(b, w[4], m)) L.set('w' + w[3] + '/' + e.join(), it.n + ' steht dort im Weg.'); });
    if (it.t === 'b' && !it.luft) for (let j = i + 1; j < D.length; j++) { const [f, jt, c] = D[j]; if (jt.t !== 'b' || jt.luft || f[1] !== e[1]) continue; if (voUe(b, c, (it.st && jt.tb) || (it.tb && jt.st) ? 21 : 1)) L.set('o' + [e.join(), f.join()].sort().join('/'), 'Dort steht schon ' + jt.n + '.'); }
  });
  return L;
}
// Bilder ohne Wand gehen ins Lager. Eine Öffnung hinter dem Bild zählt auch
function voAuf() { S.vo.o = S.vo.o.filter(e => { const it = voIt(e[0]); if (it.t === 'd' ? voDachHaelt(e, it) : it.t !== 'w' || voHaengt(it, e)) return true; if (VOM[e[0]]) voGib(e[0]); vt.weg = it.n; return false; }); }
function voHaengt(it, e) {
  const r = e[4] & 1, s = r ? e[3] : e[2], c = Math.round((r ? e[2] : e[3]) / VOC), q = [s - it.w / 2, s + it.w / 2];
  for (let a = Math.floor((q[0] + 1) / VOC); a * VOC < q[1] - 1; a++) { const w = S.vo.w[r ? voK(e[1], c, a, 1) : voK(e[1], a, c, 0)]; if (!voIstW(w)) return false; if (w[3] && (VOTUER.includes(w[3]) || (e[6] || 150) + it.h / 2 > 70) && q[0] < a * VOC + 95 && q[1] > a * VOC + 5) return false; } return true;
}
function voLauf(fn) { // rechnet eine Handlung durch und lässt sie stehen
  const K = voKonf(); vt = {n: 0, nt: 0, lg: 0, err: '', neu: '', weg: ''}; const r = fn(); if (r === false && !vt.err) vt.err = ' '; if (!vt.err) { voAuf(); const k = [...voKonf()].find(q => !K.has(q[0])); if (k) vt.err = k[1]; }
  if (!vt.err && vt.n > S.coins) vt.err = 'Dir fehlen noch ' + tsd(vt.n - S.coins) + ' Taler.'; if (!vt.err && vt.nt > S.ncoins) vt.err = 'Dir fehlen noch ' + tsd(vt.nt - S.ncoins) + ' Nachttaler.'; return vt;
}
function voProbe(fn) { const s = voSnap(), t = voLauf(fn); voBack(s); return t; }
const VOLOG = 'Grundstück von oben bebaut';
function voBuch(n, nt) { // eine Buchung am Tag
  [[n, ''], [nt, 'n']].forEach(([v, c]) => { if (!v) return; if (c) S.ncoins -= v; else S.coins -= v; const e = S.coinLog.find(q => q.d === today() && q.w === VOLOG && (q.c || '') === c); if (e) { e.n -= v; if (v > 0) { S.coinLog.splice(S.coinLog.indexOf(e), 1); S.coinLog.unshift(e); e.t = hm(nowMin()); kgKauf(); } if (!e.n) S.coinLog.splice(S.coinLog.indexOf(e), 1); } else if (v > 0) coinLog(-v, VOLOG, !!c); else S.coinLog.unshift({d: today(), t: hm(nowMin()), n: -v, w: 'Bauschritt zurückgenommen', ...(c ? {c} : {})}); });
}
function voDo(fn, msg) {
  const s = voSnap(), mk = voMerk(), t = voLauf(fn); if (t.err) { voBack(s); if (t.err !== ' ') toast(t.err); voMal(); return false; }
  if (voSnap() === s) { voMal(); return false; } voUn.push({s, n: t.n, nt: t.nt}); if (voUn.length > 60) voUn.shift(); voRe = []; voBuch(t.n, t.nt); if (!t.n && !t.nt) kgSetz(); save(); ui.vneu = performance.now(); render(); voNeu(mk, t);
  const m = t.weg ? t.weg + ' ist jetzt im Lager.' : typeof msg === 'function' ? msg(t) : msg; if (m) toast(m); return true;
}
function voUndo(re) {
  const A = re ? voRe : voUn, u = A.pop(); if (!u) return; if (re && (u.n > S.coins || u.nt > S.ncoins)) { A.push(u); toast('Dafür fehlen dir jetzt Taler.'); return; }
  (re ? voUn : voRe).push({s: voSnap(), n: u.n, nt: u.nt}); { const a = S.vo.a; voBack(u.s); S.vo.a = a; } voBuch(re ? u.n : -u.n, re ? u.nt : -u.nt); ui.vs = -1; ui.vz = ''; if (ui.vl && !voRaum().inn[ui.vl - 1].size) ui.vl = 0; save(); render(); inFoc('[data-act=' + (re ? 'voredo' : 'voundo') + ']');
}
// --- Handlungen
const voTyp = () => { const m = /^([bopfm]):(.+)$/.exec(ui.vt || ''); if (m && m[1] === 'm') { const M = m[2] === 'kopie' ? ui.vcp : Object.prototype.hasOwnProperty.call(VOZIM, m[2]) && VOZIM[m[2]]; return M ? {a: 'm', id: m[2], M, b: null, it: null} : null; } return m && (m[1] === 'b' ? VOB[m[2]] : m[1] === 'o' ? voIt(m[2]) : m[1] === 'p' ? VOWF[m[2]] : VOFF[m[2]]) ? {a: m[1], id: m[2], b: m[1] === 'b' ? VOB[m[2]] : null, it: m[1] === 'o' ? voIt(m[2]) : m[2] === 'treppe' ? VOM.treppe : null} : null; };
const voE = () => (voM() === 'dach' ? 0 : voL()), voStw = l => ['Erdgeschoss', '1. Stock', '2. Stock'][l];
function voMauern(l, ks) { // neue Wände, außen in der Farbe des Hauses, innen creme
  const neu = []; ks.forEach(k => { const e = S.vo.w[k]; if (voIstW(e)) return; if (e) { voGib(e[0]); if (e[3]) voGib('tor'); } voNimm('wand', VOB.wand.p); S.vo.w[k] = ['w', '', '', 0]; neu.push(k); });
  voMitR(() => voFarb(l, neu));
}
function voFarb(l, neu) {
  const a = voPutz(); neu.forEach(k => { const [, x, y, d] = voZ(k), z = d ? [x - 1, y] : [x, y - 1], e = S.vo.w[k]; e[1] = voDrin(l, ...z) ? 'creme' : a; e[2] = voDrin(l, x, y) ? 'creme' : a; });
  // Eine bisherige Außenwand, hinter der jetzt ein Zimmer liegt, wird innen creme
  Object.entries(S.vo.w).forEach(([k, e]) => { if (!voIstW(e) || neu.includes(k)) return; const [q, x, y, d] = voZ(k); if (q !== l) return; const z = d ? [x - 1, y] : [x, y - 1]; if (e[1] === a && voDrin(l, ...z)) e[1] = 'creme'; if (e[2] === a && voDrin(l, x, y)) e[2] = 'creme'; });
}
const voEck = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
function voZimmer(l, a, b) {
  const [x0, y0, x1, y1] = voEck(a, b), ks = [], nein = voMitR(() => { for (let x = x0; x <= x1; x++) { ks.push(voK(l, x, y0, 0), voK(l, x, y1 + 1, 0)); for (let y = y0; y <= y1; y++) if (l && !voDrin(l - 1, x, y)) return true; } return false; }); if (nein) return voErr('Oben geht es nur über einem Zimmer weiter.'); for (let y = y0; y <= y1; y++) ks.push(voK(l, x0, y, 1), voK(l, x1 + 1, y, 1));
  const R = voRaum(); for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { const k = voK(l, x, y), f = S.vo.f[k]; if (!f || (voIstG(f) && !R.inn[l].has(x + ',' + y))) S.vo.f[k] = 'eiche'; } voMauern(l, ks);
}
const voLinie = (a, b) => { const q = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]), r = []; if (q) for (let x = Math.min(a[0], b[0]); x < Math.max(a[0], b[0]); x++) r.push([x, a[1], 0]); else for (let y = Math.min(a[1], b[1]); y < Math.max(a[1], b[1]); y++) r.push([a[0], y, 1]); return r; };
function voZiehen(l, L, id) { const ks = L.map(e => voK(l, ...e)); if (id === 'wand') { voMauern(l, ks); return; } ks.forEach(k => { const e = S.vo.w[k]; if (voIstW(e) || (e && e[0] === id)) return; if (e) voGib(e[0]); voNimm(id, VOB[id].p); S.vo.w[k] = [id, 0, 0, e ? e[3] : 0]; }); }
function voOeffn(k, id) { const e = S.vo.w[k]; if (!voIstW(e)) return voErr('Tipp dafür auf eine Wand.'); if (e[3]) voGib(e[3]); if (e[3] === id) { e[3] = 0; return; } voNimm(id, VOB[id].p); e[3] = id; }
function voTorn(k) { const e = S.vo.w[k]; if (!e || voIstW(e)) return voErr('Ein Gartentor kommt in einen Zaun, eine Hecke oder eine Mauer.'); if (e[3]) { voGib('tor'); e[3] = 0; } else { voNimm('tor', VOB.tor.p); e[3] = 'tor'; } }
function voWegW(k) { const e = S.vo.w[k]; if (!e) return; voGib(voIstW(e) ? 'wand' : e[0]); if (e[3]) voGib(e[3]); delete S.vo.w[k]; }
function voWegO(e) { const i = S.vo.o.indexOf(e); if (i < 0) return; S.vo.o.splice(i, 1); if (VOM[e[0]]) voGib(e[0]); }
function voKaufO(it) {
  if (S.vo.o.length >= VOOM) return voErr('Mehr als ' + VOOM + ' Dinge passen nicht auf das Grundstück.'); if (VOM[it.id]) { voNimm(it.id, it.p); return; }
  if (inFree(it.id) > 0) { vt.lg++; return; } if (it.req && !owns(it.req)) return voErr(needTxt(it.req) + '.'); if (it.gift || !it.p) return voErr('Davon hast du keins mehr im Lager.'); if (inOwn(it.id) >= INCNT) return voErr('Mehr als ' + INCNT + ' davon gibt es nicht.'); vt[it.night ? 'nt' : 'n'] += it.p; S.hm.own[it.id] = inOwn(it.id) + 1;
}
const voLandP = () => 60 + 30 * S.vo.n, voLandB = s => { const b = S.vo.b.slice(); b[s] += s < 2 ? -2 : 2; return b; }, voLandOk = s => { const b = voLandB(s); return b[2] - b[0] <= VOMAX && b[3] - b[1] <= VOMAX && Math.min(b[0], b[1]) >= -VOMAX; };
// Streichen: ein Tipp nimmt das ganze Zimmer oder die ganze Fassade
function voStreich(k, s, id, einz) {
  const e = S.vo.w[k]; if (!voIstW(e)) return voErr('Tipp dafür auf eine Wand.'); voBelag('w', id); if (einz) { e[s] = id; return; } const [l, x, y, d] = voZ(k), z = s === 1 ? (d ? [x - 1, y] : [x, y - 1]) : [x, y], R = voRaum(), dr = voDrin(l, ...z), r = R.rm[l][z.join()], g = dr ? [] : [[x, y], d ? [x - 1, y] : [x, y - 1]].map(c => R.hs[l][c.join()]).filter(v => v != null);
  if (!dr && !g.length) { e[s] = id; return; }
  voMitR(() => { Object.entries(S.vo.w).forEach(([q, w]) => { if (!voIstW(w)) return; const [m, a, b, t] = voZ(q); if (m !== l) return; const A = t ? [a - 1, b] : [a, b - 1], B = [a, b]; [[A, B, 1], [B, A, 2]].forEach(([p, o, n]) => { if (dr ? R.rm[l][p.join()] === r : !voDrin(l, ...p) && g.includes(R.hs[l][o.join()])) w[n] = id; }); }); });
}
function voLegen(l, C, id) {
  if (l && voNass(id)) return voErr('Teich und Pool gibt es nur im Erdgeschoss.'); voBelag('f', id); const R = voRaum(); let n = 0; C.forEach(([x, y]) => { if (l && !R.inn[l - 1].has(x + ',' + y)) return; S.vo.f[voK(l, x, y)] = id; n++; }); if (!n) return voErr('Oben gibt es nur über einem Zimmer Boden.');
}
const voZiF = (l, x, y) => { const R = voRaum(), r = R.rm[l][x + ',' + y]; return r != null ? R.rl[l][r] : l && voDrin(l - 1, x, y) && !(voK(l, x, y) in S.vo.f) ? R.hl[l - 1][R.hs[l - 1][x + ',' + y]].filter(c => !(voK(l, c[0], c[1]) in S.vo.f)) : [[x, y]]; };
// --- Platz für ein Ding: rastet auf zehn Zentimeter ein, Möbel mit Rücken drehen sich zur nächsten Wand
const voRn = (it, r) => (it.t === 'w' ? r & 3 : ((r % 4) + 4) % 4);
function voFrei(it, l, X, Y, r, skip) {
  const e = [it.id, l, X, Y, r, 0, 0], b = voBx(e), o = S.vo, m = it.id === 'treppe' ? 9 : 2; if (b[0] < o.b[0] * VOC || b[2] < o.b[1] * VOC || b[1] > o.b[2] * VOC || b[3] > o.b[3] * VOC) return 'Das ist außerhalb deines Grundstücks.';
  if (it.id === 'treppe' && l >= VOLV - 1) return 'Höher als zwei Stockwerke über dem Erdgeschoss geht es nicht.'; if (it.t === 'c' && !voDrin(l, Math.floor(X / VOC), Math.floor(Y / VOC))) return 'Eine Lampe hängt an der Decke, also in einem Zimmer.';
  for (let x = Math.floor((b[0] + 6) / VOC); x * VOC < b[1] - 6; x++) for (let y = Math.floor((b[2] + 6) / VOC); y * VOC < b[3] - 6; y++) { if (!voBodenDa(l, x, y)) return 'Dort fehlt der Boden.'; const n = !l && voNass(o.f[voK(0, x, y)]); if (it.na && !n) return it.n + ' gehört auf Teich oder Pool.'; if (n && !it.na && it.t !== 's') return 'Im Wasser kann das nicht stehen.'; }
  if (it.t === 's' || it.t === 'c' || it.luft) return '';
  for (let x = Math.floor(b[0] / VOC); x <= Math.ceil(b[1] / VOC); x++) for (let y = Math.floor(b[2] / VOC); y <= Math.ceil(b[3] / VOC); y++) for (const d of [0, 1]) if (o.w[voK(l, x, y, d)] && voUe(b, voWb(x, y, d), m)) return 'Dort ist eine Wand oder ein Zaun im Weg.';
  if (it.t === 'b') for (let i = 0; i < o.o.length; i++) { const f = o.o[i], jt = voIt(f[0]); if (i === skip || f[1] !== l || jt.t !== 'b' || jt.luft) continue; if (voUe(b, voBx(f), (it.st && jt.tb) || (it.tb && jt.st) ? 21 : 1)) return 'Dort steht schon ' + jt.n + '.'; } return '';
}
function voOrt(it, l, X, Y, r, skip) {
  const g = v => Math.round(v / 10) * 10; if (it.id === 'treppe') { const [a, b] = inHalb(it, r); return {X: Math.round((X - a) / VOC) * VOC + a, Y: Math.round((Y - b) / VOC) * VOC + b, r, h: 0, err: voFrei(it, l, Math.round((X - a) / VOC) * VOC + a, Math.round((Y - b) / VOC) * VOC + b, r, skip)}; }
  if (it.wa && !ui.vfr) { // Rücken an die Wand
    let b = null; const cx = Math.floor(X / VOC), cy = Math.floor(Y / VOC), t = it.d / 2, w = (x, y, d) => voIstW(S.vo.w[voK(l, x, y, d)]);
    [[0, w(cx, cy, 0), Y - cy * VOC], [1, w(cx, cy, 1), X - cx * VOC], [2, w(cx, cy + 1, 0), (cy + 1) * VOC - Y], [3, w(cx + 1, cy, 1), (cx + 1) * VOC - X]].forEach(q => { if (q[1] && (!b || q[2] < b[2])) b = q; });
    if (b) { r = b[0]; const e = VOT + t; if (r === 0) Y = cy * VOC + e; else if (r === 1) X = cx * VOC + e; else if (r === 2) Y = (cy + 1) * VOC - e; else X = (cx + 1) * VOC - e; }
  }
  const P = (dx, dy) => { const s = it.wa && !ui.vfr, x = (s && r & 1 ? X : g(X)) + dx, y = (s && !(r & 1) ? Y : g(Y)) + dy; return [x, y]; }, p0 = P(0, 0), e0 = voFrei(it, l, p0[0], p0[1], r, skip); if (!e0 || it.t === 's') return {X: p0[0], Y: p0[1], r, h: 0, err: e0};
  let be = null; for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const d = Math.hypot(i, j); if (!d || d > 8 || (be && d >= be.d)) continue; const p = P(i * 10, j * 10); if (!voFrei(it, l, p[0], p[1], r, skip)) be = {d, X: p[0], Y: p[1]}; } return be ? {X: be.X, Y: be.Y, r, h: 0, err: ''} : {X: p0[0], Y: p0[1], r, h: 0, err: e0};
}
// Bild oder Regal an der Wand unter dem Zeiger, u v Punkt im Bild
function voOrtW(it, k, u, v, skip) {
  const [l, x, y, d] = voZ(k), K = voKb(x, y, d), f = K.c + VOT, a = K.d ? f - u / IA : u / IA + f, z = (IB * (a + f) - v) / IC - l * VOH, [X, Y] = K.d ? voU(f, a) : voU(a, f), r = K.s === 2 ? d : d + 2, h = Math.max(it.h / 2 + 12, Math.min(VOH - it.h / 2 - 6, Math.round(z / 5) * 5)), g = q => Math.round(q / 5) * 5, X2 = d ? X : g(X), Y2 = d ? g(Y) : Y;
  const be = (px, py) => { const e = [it.id, l, px, py, r, 0, h], s = d ? 3 : 2; if (!voHaengt(it, e)) return false; return !S.vo.o.some((o, i) => { const t = voIt(o[0]); return i !== skip && t.t === 'w' && o[1] === l && o[4] === r && Math.abs(o[s === 3 ? 2 : 3] - e[s === 3 ? 2 : 3]) < 5 && Math.abs(o[s] - e[s]) < (t.w + it.w) / 2 + 2 && Math.abs((o[6] || 150) - h) < (t.h + it.h) / 2 + 2; }); };
  for (let q = 0; q <= 60; q += 5) for (const m of [q, -q]) { const px = X2 + (d ? 0 : m), py = Y2 + (d ? m : 0); if (be(px, py)) return {X: px, Y: py, r, h, l, err: ''}; } return {X: X2, Y: Y2, r, h, l, err: 'Dort ist an der Wand kein Platz.'};
}
// --- Kamera: ui.voC = {x, y} Mitte im Bild und k Bildpunkte je Einheit, f solange niemand sie bewegt hat
const voStg = () => { const e = document.getElementById('vosvg'); return e && e.isConnected ? e : null; };
function voMass() { const s = document.getElementById('gsstage'); return s ? [Math.max(1, s.clientWidth), Math.max(1, s.clientHeight)] : [800, 500]; }
function voPasse() { // ganzes Grundstück zeigen
  const [W, H] = voMass(), b = S.vo.b, P = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(p => { const a = voW(p[0] * VOC, p[1] * VOC); return [voSx(a[0], a[1]), voSy(a[0], a[1])]; }), xs = P.map(p => p[0]), ys = P.map(p => p[1]), h = voRaum().inn[0].size ? IC * VOH * (voM() === 'dach' ? 1 + voTop() * 0.8 + (S.vo.r.some(r => VODSTE[r[2]]) ? 0.8 : 0) : 0.7) * 0.6 : 0, x0 = Math.min(...xs) - 40, x1 = Math.max(...xs) + 40, y0 = Math.min(...ys) - 40 - h, y1 = Math.max(...ys) + 50, E = ui.fs ? fsRand() : [0, 0, 0, 0], ob = ui.fs ? 20 : 52, w = W - E[0] - E[1], hh = H - ob - 14 - E[2] - E[3], k = Math.min(w / (x1 - x0), hh / (y1 - y0));
  ui.voC = {x: (x0 + x1) / 2 - (E[0] - E[1]) / 2 / k, y: (y0 + y1) / 2 - (ob + E[2] - 14 - E[3]) / 2 / k, k, f: 1};
}
const voKk = k => Math.max(0.09, Math.min(2.2, k));
// Die Mitte des Bildes bleibt über dem Grundstück, damit man sich nicht ins Leere schiebt
function voHalt(c) { if (c.f) return; const b = S.vo.b, P = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(p => { const a = voW(p[0] * VOC, p[1] * VOC); return [voSx(a[0], a[1]), voSy(a[0], a[1])]; }), k = (v, L) => Math.max(Math.min(...L), Math.min(Math.max(...L), v)), h = IC * VOH * (voTop() + 1); c.x = k(c.x, P.map(p => p[0])); c.y = k(c.y, P.map(p => p[1]).concat(Math.min(...P.map(p => p[1])) - h)); }
function voKam() { const s = voStg(), c = ui.voC; if (!s || !c) return; voHalt(c); const [W, H] = voMass(), w = W / c.k, h = H / c.k; s.setAttribute('viewBox', [c.x - w / 2, c.y - h / 2, w, h].map(gn).join(' ')); s.style.transform = ''; voUeb(); }
function voFit() { if (!voNow() || !voStg()) return; if (!ui.voC || ui.voC.f) voPasse(); voKam(); }
function voAfter() { voFit(); const s = voStg(); if (s) s.onfocus = () => { if (s.matches(':focus-visible') && !vg) s.parentNode.classList.add('kb'); }; }
// Punkt auf dem Schirm zu einem Punkt in der Bühne, auch im gedrehten Vollbild, und weiter ins Bild und auf den Boden
function voPx(x, y) { const r = document.getElementById('gsstage').getBoundingClientRect(); return inRotd() ? [y - r.top, r.right - x] : [x - r.left, y - r.top]; }
const voBi = (lx, ly) => { const c = ui.voC, [W, H] = voMass(); return [c.x + (lx - W / 2) / c.k, c.y + (ly - H / 2) / c.k]; };
const voBo = (u, v, z) => { const a = u / IA, b = (v + IC * z) / IB; return voU((a + b) / 2, (b - a) / 2); };
function voZeig(x, y) { // alles über die Stelle unter dem Zeiger
  const l = voPx(x, y), [u, v] = voBi(...l), e = voE(), p = voBo(u, v, e * VOH), o = {l, u, v, e, X: p[0], Y: p[1], cx: Math.floor(p[0] / VOC), cy: Math.floor(p[1] / VOC), gx: Math.round(p[0] / VOC), gy: Math.round(p[1] / VOC), o: -1, w: '', d: '', pl: null, h: null};
  for (const t of document.elementsFromPoint(x, y)) { const g = t.closest && t.closest('#vosc [data-o],#vosc [data-w],#vosc [data-d],#voov [data-l],#voov [data-h]'); if (!g) { if (t.id === 'gsstage') break; continue; } const D = g.dataset; if (D.l != null) { o.pl = +D.l; break; } if (D.h != null) { o.h = +D.h; break; } if (D.o != null) { if (o.o < 0) o.o = +D.o; } else if (D.w && !o.w) o.w = D.w; else if (D.d && !o.d) o.d = D.d; if (!o.er) o.er = D.o != null ? 'o' : D.w ? 'w' : 'd'; }
  return o;
}
// Wand oder Zaun zu einem Tipp: was dort gezeichnet ist, sonst die nächste Kante am Boden
function voKnah(z, zaun, lim) {
  if (z.w && (z.er !== 'o' || !zaun)) { const e = S.vo.w[z.w]; if (e && (+z.w[0] === z.e || voM() === 'dach') && voIstW(e) !== !!zaun) return z.w; } let b = null;
  for (let x = z.cx - 1; x <= z.cx + 1; x++) for (let y = z.cy - 1; y <= z.cy + 1; y++) for (const d of [0, 1]) { const k = voK(z.e, x, y, d), e = S.vo.w[k]; if (!e || voIstW(e) === !!zaun) continue; const a = d ? Math.abs(z.X - x * VOC) : Math.abs(z.Y - y * VOC), s = d ? z.Y / VOC - y : z.X / VOC - x, q = a + Math.max(0, -s, s - 1) * VOC; if (q < (lim || 55) && (!b || q < b.q)) b = {q, k}; } return b ? b.k : '';
}
const voSeite = k => { const [, x, y, d] = voZ(k); return voKb(x, y, d).s; };
