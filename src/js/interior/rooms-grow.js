// --- Räume vergrößern: Ein Plus an jeder Außenwand schiebt sie um GRK = GRJ * GRS cm nach außen. Damit das Haus gerade bleibt, wächst immer eine ganze Reihe:
// v die vorderen Zimmer nach vorn, h die hinteren nach hinten, l die linken und r die rechten zur Seite, von der Straße aus gesehen. Oben wächst mit, was darüber liegt.
// S.plot.gr zählt Schritte von GRS cm, jeder Kauf bringt GRJ davon. Häuser aus der Zeit, als ein Kauf nur einen Schritt brachte, bleiben so, wie sie sind. Draußen wird das Haus im selben Maßstab breiter und tiefer (house-grow.js), in der Stadt etwas größer
const GRS = 40, GRJ = 2, GRK = GRS * GRJ, GRP = [80, 120, 170], GRM = GRP.length * GRJ, GRD = {v: 'nach vorn', h: 'nach hinten', l: 'nach links', r: 'nach rechts'};
let grO = null; // Stand, der gerade geprüft wird, noch bevor er gilt
const grZ = d => { const g = ((grO || S).plot || {}).gr; return (g && g[d]) || 0; }, grKey = () => 'vhlr'.split('').map(grZ).join('');
function grNorm(P) { const g = P.gr, n = {}; if (g && typeof g === 'object') 'vhlr'.split('').forEach(d => { const z = Math.max(0, Math.min(GRM, Math.floor(+g[d] || 0))); if (z) n[d] = z; }); if (Object.keys(n).length) P.gr = n; else delete P.gr; }
const grPr = d => GRP[Math.ceil(grZ(d) / GRJ)]; // Preis des nächsten Kaufs, leer, wenn die Wand ganz außen steht
// Tiefe der vorderen und hinteren Zimmer, Breite der linken und rechten, Maße eines Zimmers
const inRL = gx => 520 + GRS * grZ(gx ? 'h' : 'v'), inCT = gy => 440 + GRS * grZ(gy ? 'r' : 'l'), inMas = r => [inRL(INHP[r.id][0]), inCT(INHP[r.id][1])];
// Etwas in den Maßen eines anderen Zimmers rechnen
let grTief = 0;
function inFuer(r, f) { const a = INL, b = INT; [INL, INT] = inMas(r); grTief++; try { return f(); } finally { grTief--; INL = a; INT = b; } }
// Das Zimmer, in dem man steht: Je größer es ist, desto weiter rückt die Ecke nach oben und desto mehr zeigt das Bild
const inMasF = () => (504 + IB * (INL + INT - 960)) / 504;
function inMasAn(r) {
  if (grTief) return; [INL, INT] = inMas(r); const x = INL === 520 && INT === 440 ? 374 : 399.6 - IA / 2 * (INL - INT), y = 442.92 - IB * (INL + INT); if (INO[0] === x && INO[1] === y) return;
  INO[0] = x; INO[1] = y; INTF[4] = x; INTF[5] = y; INTW.forEach(m => { m[4] = x; m[5] = y; });
}
// Diese Funktionen rechnen immer in den Maßen ihres Zimmers
{
  const mit = (f, z) => function (...a) { const r = z(a); return r ? inFuer(r, () => f(...a)) : f(...a); }, r0 = a => a[0], er = i => a => a[i] && a[i].r;
  inEnv = mit(inEnv, r0); inRuck = mit(inRuck, r0); inEin = mit(inEin, r0); inAlt = mit(inAlt, r0); inPlatz = mit(inPlatz, er(4)); inPlatzW = mit(inPlatzW, er(4)); inSpot = mit(inSpot, a => a[1] || INR[ui.in]);
  tuFrei = mit(tuFrei, r0); inNbMoebel = mit(inNbMoebel, r0); inVorn = mit(inVorn, r0);
  const T = a => INR[a[0].r]; tiNext = mit(tiNext, T); tiSchritt = mit(tiSchritt, T); tiSetz = mit(tiSetz, a => a[1]);
}
// Die beiden Außenseiten eines Zimmers: [Richtung, Seite wie bei INTU]
const grSei = r => { const [x, y] = INHP[r.id]; return [[x ? 'h' : 'v', x ? 3 : 1], [y ? 'r' : 'l', y ? 2 : 0]]; };
const grMit = d => INROOM.filter(r => inRoomOk(r) && grSei(r).some(s => s[0] === d)); // Zimmer, die mitwachsen
function grOrt(r, k) { const w = r.w.filter(w => w.k === k); if (k > 1) return k === 2 ? [INL * 0.42, INT + 30, 0] : [INL + 30, INT * 0.42, 0]; const p = k ? INT * 0.5 : INL * 0.68; return k ? [-INWD / 2, p, inHt(r, 1, p) + 22] : [p, -INWD / 2, inHt(r, 0, p) + 22]; }
const grPlus = r => (ui.ip >= 0 || ui.ig ? '' : grSei(r).map(([d, k]) => { if (grPr(d) == null) return ''; const [X, Y, Z] = grOrt(r, k), t = r.n + ' ' + GRD[d] + ' vergrößern'; return '<button type="button" class="inplus' + (ui.igr === d ? ' on' : '') + '" data-act="ingr" data-d="' + d + '" aria-pressed="' + (ui.igr === d) + '" style="--x:' + gn(iX(X, Y)) + ';--y:' + gn(iY(X, Y, Z)) + '" aria-label="' + esc(t) + '" title="' + esc(t) + '">' + PLUSI + '</button>'; }).join(''));
// Vorschau: der neue Streifen Boden und die Wand, wie sie danach steht
function grBild(r) {
  const s = ui.igr && grSei(r).find(s => s[0] === ui.igr); if (!s) return ''; const k = s[1], G = GRK, F = (p, o) => gP(iPo(...p), '#22a457', gO(o)), li = p => gL('M' + p.map(q => iP(...q)).join('L') + 'Z', '#ffffff', 2.4, ' stroke-dasharray="8 6"');
  if (k > 1) { const p = k === 2 ? [[0, INT, 0], [INL, INT, 0], [INL, INT + G, 0], [0, INT + G, 0]] : [[INL, 0, 0], [INL + G, 0, 0], [INL + G, INT, 0], [INL, INT, 0]]; return '<g class="grv" pointer-events="none">' + F(p, 0.5) + li(p) + '</g>'; }
  const P = inProf(r, k), w = (a, z) => (k ? [a, null, z] : [null, a, z]), Q = (o, a, z) => (k ? [o, a, z] : [a, o, z]), len = k ? INT : INL, n = [Q(-G, 0, 0), ...P.map(p => Q(-G, p[0], p[1])), Q(-G, len, 0)], ob = [...P.map(p => Q(0, p[0], p[1])), ...P.slice().reverse().map(p => Q(-G, p[0], p[1]))];
  return '<g class="grv" pointer-events="none">' + F(ob, 0.55) + li(ob) + F([Q(0, len, 0), Q(-G, len, 0), Q(-G, len, P[P.length - 1][1]), Q(0, len, P[P.length - 1][1])], 0.42) + '</g>';
}
function grKarte(r, box) {
  const d = ui.igr, p = grPr(d), sh = p - S.coins, a = grMit(d).filter(n => n !== r).map(n => n.n), au = {v: 'nach vorn tiefer', h: 'nach hinten tiefer', l: 'nach links breiter', r: 'nach rechts breiter'}[d], nm = r.n + ' vergrößern';
  const tx = sh > 0 ? gsLack(sh, false, true) : GRK + ' cm mehr Platz. ' + (a.length ? listDe(a) + (a.length > 1 ? ' wachsen' : ' wächst') + ' mit, und d' : 'D') + 'raußen wird das Haus ' + au + '.';
  return box(nm, '<p>' + tx + '</p>', '<button type="button" class="btn pri gsgo" data-act="ingrb" data-d="' + d + '"' + (sh > 0 ? ' disabled' : '') + ' aria-label="' + esc(nm + ' für ' + p + ' Taler') + '"><span>Bauen</span><i>' + COIN + tsd(p) + '</i></button>', sh > 0 ? ' short' : '');
}
function grZeig(d) { if (!inNow() || !GRD[d]) return; const an = ui.igr !== d; inClear(); ui.igr = an ? d : ''; ui.fso = false; render(); inFoc(an ? '[data-act=ingrb]' : '.inplus[data-d=' + d + ']'); }
// Nach vorn und nach links wächst das Zimmer an der Ecke, von der aus alles gemessen wird: Was an dieser Wand steht, geht mit ihr nach außen, der Rest bleibt, wo er ist.
// Getrennt wird dort, wo am wenigsten auseinandergerissen wird
function grRuck(r, d) {
  const a = d === 'v' ? 1 : d === 'l' ? 2 : 0; if (!a) return; const l = inPl(r.id), E = inEnv(r), B = E.L.filter(o => ['b', 'r', 'c'].includes(o.it.t)), K = inSmall(E), len = inMas(r)[a - 1] - GRK, i = a === 1 ? 0 : 2;
  let s = len / 2, b = 1 / 0; for (let v = len * 0.3; v <= len * 0.72; v += 8) { const c = B.reduce((m, o) => m + (o.it.t === 'c' ? 0 : v > o.q[i] - 24 && v < o.q[i + 1] + 24 ? (o.it.t === 'r' ? 0.6 : 1) : 0), 0) + Math.abs(v - len / 2) / len; if (c < b) { b = c; s = v; } }
  const weg = new Set(B.filter(o => (o.q[i] + o.q[i + 1]) / 2 >= s).map(o => o.i)), kd = K.filter(o => (typeof o.k === 'number' && B.some(p => p.i === o.k) ? weg.has(o.k) : o.k == null && (a === 1 ? o.X : o.Y) >= s)).map(o => o.i);
  [...weg, ...kd].forEach(j => { l[j][a] = inNum(l[j][a] + GRK); });
}
function grKauf(d) {
  const r = inNow(), z = grZ(d), p = grPr(d); if (!r || !GRD[d] || p == null) return; if (S.coins < p) { toast('Dir fehlen noch ' + tsd(p - S.coins) + ' Taler.'); return; }
  const R = INROOM.filter(n => grSei(n).some(s => s[0] === d)), alt = JSON.stringify(R.map(n => inPl(n.id))), w = 'Räume ' + GRD[d] + ' vergrößert';
  S.coins -= p; coinLog(-p, w); S.plot.gr = Object.assign({}, S.plot.gr, {[d]: z + GRJ}); R.forEach(n => { grRuck(n, d); tuFrei(n); inSettle(n); }); grTiere(d); const neu = JSON.stringify(R.map(n => inPl(n.id)));
  inClear(); ui.inx = null; save(); render(); inFoc('.inplus[data-d=' + d + ']');
  const n = grMit(d).filter(n => n !== r).map(n => n.n); toast(r.n + (n.length ? ' und ' + listDe(n) + ' sind' : ' ist') + ' jetzt größer.', 'Rückgängig', () => {
    if (grZ(d) !== z + GRJ || JSON.stringify(R.map(n => inPl(n.id))) !== neu) { toast('Seitdem hat sich im Zimmer etwas geändert. Der Raum bleibt größer.'); return; }
    JSON.parse(alt).forEach((l, i) => { S.hm.p[R[i].id] = l; }); S.plot.gr[d] = z; grNorm(S.plot); S.coins += p; inUnlog(-p, w); tiS = null; inClear(); ui.inx = null; save(); render();
  });
}
function grTiere() { if (tiS) tiS = null; } // die Tiere kommen in den neuen Maßen wieder herein
