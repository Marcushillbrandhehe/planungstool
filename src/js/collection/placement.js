// Was ein Stück verdecken kann: Tiefe der Standlinie, dann Kästen mit Deckkraft
const VPO = {
  hedge: [341, [654, 272, 750, 340, 1]],
  tree: [346, [66, 262, 104, 345, 1]], treeh: [347, [31, 266, 48, 347, 0.45]], scope: [344, [608, 300, 650, 344, 0.3]], gnome: [348.5, [247, 298, 277, 348, 0.85]], cat: [354, [198, 296, 242, 354, 0.85]],
  fount: [406, [44, 330, 76, 388, 0.75], [28, 386, 92, 406, 0.95]], ducks: [391, [144, 372, 232, 392, 0.5]], bench: [401, [272, 350, 356, 388, 0.95], [276, 388, 356, 400, 0.12]], flowers: [388, [484, 348, 576, 390, 0.7]],
  lamp: [418, [450, 305, 474, 346, 0.8], [458, 346, 467, 418, 1]], vegBack: [bedPoint(0,406)[1], [...bedBounds(600,380,754,405),1], [...bedBounds(596,350,746,380),0.5]], veg: [406, [600, 380, 754, 405, 1], [596, 350, 746, 380, 0.5]], dog: [409, [730, 352, 786, 409, 1], [718, 372, 730, 406, 0.8]], dogs: [409, [698, 352, 774, 409, 1], [686, 366, 698, 406, 0.8]]
};
// Was am Haus hängt, folgt der Hausform. Fürs eigene Haus wird sie nur neu gerechnet, wenn sich daran etwas geändert hat
let vpHA = null, vpHK = '';
function vpHaus(q) {
  if (q && q.G) return q; const P = S.plot, k = JSON.stringify([P.st, P.gr, !!P.eig, ['roof', 'tower', 'dormer', 'chim', 'win'].map(i => !!P.own[i])]); if (!vpHA || k !== vpHK) { vpHK = k; vpHA = gsCtx(P, 'day', 'summer', {}); } return vpHA;
}
function vpFl(q) {
  const G = q.G, b = G.b, rf = q.rf, fl = rf === 'flach', hip = ['walm', 'schopf', 'pagode'].includes(rf), [dx, dy, kz = 1] = G.ch, D = Object.assign({n: 'roof', a: b.X(fl ? 212 : hip ? 230 : 180), b: b.X(hip ? 556 : 606), y: fl ? b.Y(121) : b.f - 3, z: 343, dn: 44, w: 'auf dem Dach', weg: []}, G.vpr);
  if (q.own('chim')) D.weg = D.weg.concat([[447 * kz + dx, 501 * kz + dx]]); if (q.own('tower') && G.tuT && G.tuT[2] < D.y && G.tuT[3] > D.y) D.weg = D.weg.concat([[G.tuT[0] - 12, G.tuT[1] + 12]]);
  return VPF.map(f => (f.n === 'door' && G.vs ? Object.assign({}, f, {a: 403, b: 417}) : f)).concat([{n: 'chim', a: 456 * kz + dx, b: 486 * kz + dx, y: 65 * kz + dy, z: 343, dn: 14, w: 'auf dem Schornstein'}, D], ...G.vf.filter(f => f.y > 230 && f.bk !== 0).map(f => { const k = f.kx || 1, e = f.ky || 1; return [{n: 'boxes', a: f.x - 18 * k, b: f.x + 18 * k, y: f.y + 27 * e, z: 343, dn: 14, w: 'im Blumenkasten'}, {n: 'win', no: 'boxes', a: f.x - 20 * k, b: f.x + 20 * k, y: f.y + 25.5 * e, z: 343, dn: 14, w: 'auf der Fensterbank'}]; }));
}
// Kästen von Fundament, Wänden und Turm wie in VPO
const vpHO = q => { const G = q.G, b = G.b, T = G.tuB || [b.X(441), 104, b.x1, 222]; return {fund: [342, [b.x0 - 8, 312, b.x1 + 8, 341, 1]], walls: [342, [b.x0, b.e, b.x1, 341, 1], [b.x0 - b.d, b.e - 12, b.x0, 330, 0.95]], tower: [342, [T[0], Math.max(T[1], 60), T[2], T[3], 1]]}; };
// Höhen, auf denen ein Stück bei x am Boden stehen kann: der Rasen ohne Haus, Hecke, Stamm, Bank, Beet, Brunnen und Zaun
function vpGr(x, s, own, q) {
  const b = q.G.b, fl = b.x0 - b.d - 8, fr = Math.max(b.x1 + 8, own('tower') && q.G.tuB && q.G.tuB[3] > 320 ? q.G.tuB[2] : 0);
  let a = [[318, 456]];
  const cut = (p, q) => { a = a.flatMap(i => [[i[0], Math.min(i[1], p)], [Math.max(i[0], q), i[1]]].filter(k => k[1] - k[0] > 0.01)); }, on = (l, r) => x > l && x < r, e = Math.min(x, 800 - x) - s * 0.28;
  cut(0, Math.min(454.5, 452 - e * 138 / 62));
  if (own('fund') && on(fl, fr)) cut(0, q.G.fuss ? q.G.fuss(x) : (x < b.x0 - 8 ? 343.5 - (b.x0 - 8 - x) * HBE : 343.5) + hfDy(q.G, x));
  if (own('door') && on(370, 450)) cut(0, q.G.fuss ? q.G.vs.y + 3 : 344);
  if (own('door') && q.G.vs && q.G.vs.m.some(m => Math.abs(x - m) < 8 + s * 0.3)) cut(0, q.G.fuss ? q.G.vs.y + 5 : 354.5);
  if (own('hedge') && on(653, 753)) cut(0, 342);
  if (own('tree') && on(62, 107)) cut(0, 347);
  if (own('bench') && on(266, 361)) cut(389, 402);
  if (own('fount') && on(24, 96)) cut(387, 407.5);
  if (own('dog') && (own('dog2') ? on(676, 786) : on(716, 792))) cut(own('dog2') ? 346 : 352, 410);
  if (own('veg')) {
    const back = own('dog'), local = back ? (x - raisedBed.x) / raisedBed.scale : x;
    const Y = y => back ? bedPoint(0,y)[1] : y;
    if (local > 587 && local < 756) cut(Y(local < 612 ? 362 : 379), Y(local < 600 ? 389 : local < 612 ? 404 : 407));
  }
  if (own('fence')) { if (x < 353 || x > 447) cut(410 + s * 0.6, 454.5); else if (x < 377 || x > 423) cut(418, 453); }
  return a;
}
const vpIn = (x, y, id) => (id === 'pond' ? Math.hypot((x - 172) / 78, (y - 394) / 23.6) < 1 : id === 'veg' ? x > 598 && x < 746 && y > 363 && y < 379.5 : x > 389 - 28 * (y - 342) / 113 && x < 433 + 13 * (y - 342) / 113 && y > 342);
// Wo ein Stück zur Ruhe kommt, das man bei x, y loslässt: gleich dort, auf der Fläche daneben oder auf der nächsten darunter
function vpRest(r, x, y, own, vz, Q) {
  Q = vpHaus(Q);
  let s = vpSz(r, 400); x = Math.max(s * 0.42, Math.min(800 - s * 0.42, +x || 0)); y = Math.max(20, Math.min(456, +y || 0));
  const hy = (f, x) => f.y + (f.nei ? f.nei(x) : f.z === 343 ? hfDy(Q.G, x) : 0), F = vpFl(Q).filter(f => own(f.n) && !(f.no && own(f.no))), fl = f => {
    let k = Math.max(f.a, Math.min(f.b, x)); // Schornstein und Turm stehen auf dem First im Weg
    for (let i = 0; i < 2; i++) (f.weg || []).forEach(([l, m]) => { if (k > l && k < m) k = l < f.a ? Math.min(f.b, m) : m > f.b ? l : k - l < m - k ? l : m; });
    return {x: k, y: hy(f, k), z: f.z, w: f.w, f: f.n, s: vpSz(r, 314)};
  }, near = F.filter(f => y >= hy(f, x) - 8 && y <= hy(f, x) + f.dn && x >= f.a - 9 && x <= f.b + 9).sort((p, q) => Math.abs(y - hy(p, x)) - Math.abs(y - hy(q, x)))[0];
  if (near) return fl(near);
  const G = vpGr(x, s, own, Q), sure = G.find(i => y >= i[0] - 0.01 && y <= i[1] + 0.01);
  if (!sure) {
    const f = F.filter(k => hy(k, x) > y && x >= k.a - 4 && x <= k.b + 4).sort((p, q) => p.y - q.y)[0], g = G.find(i => i[0] >= y);
    if (f && (!g || hy(f, x) < g[0])) return fl(f);
    y = g ? g[0] : G.length ? G[G.length - 1][1] : 455;
  }
  s = vpSz(r, y);
  if (vz && y > 440 && Math.abs(x - GVZ.x) < 21 + s * 0.34) x = GVZ.x + (x < GVZ.x ? -1 : 1) * (22 + s * 0.34);
  const bed = own('veg') && (own('dog') ? vpIn((x-raisedBed.x)/raisedBed.scale, (y-raisedBed.y)/raisedBed.scale, 'veg') : vpIn(x,y,'veg')), wet = own('pond') && vpIn(x, y, 'pond');
  return {x, y, z: bed ? (own('dog') ? bedPoint(0,406.5)[1] : 406.5) : y, w: bed ? 'im Gemüsebeet' : wet ? 'im Teich' : own('fence') && y > 452 ? 'vor dem Zaun' : own('path') && vpIn(x, y) ? 'auf dem Gartenweg' : 'im Garten', f: '', s, wet, bed};
}
const vpBox = e => [e.x - e.s * 0.42, e.y - e.s * 0.9, e.x + e.s * 0.42, e.y], vpOv = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
// Alle Stücke eines Bildes mit ihrer Ebene: slot ist die Stelle in GORD, vor der das Stück gezeichnet wird, 96 und 97 vor dem Hund,
// hinter und vor der Laterne, 98 über den Tieren, 99 vor dem Zaun.
// Steht etwas davor, wird das Stück verdeckt, aber nie mehr als zur Hälfte.
function vpList(q) {
  if (q.vps) return q.vps;
  const H = vpHaus(q), HO = vpHO(H), hu = huTop(q), L = (q.P.vp || []).map((e, i) => Object.assign({i, r: e[0]}, vpRest(e[0], e[1], e[2], q.own, vzOk(q.P.vz), H))).sort((a, b) => a.z - b.z || a.x - b.x), n = GORD.length;
  L.forEach(e => {
    const b = vpBox(e), ar = (b[2] - b[0]) * (b[3] - b[1]), vo = id => HO[id] || VPO[id === 'dog' && q.o('dog2') ? 'dogs' : id === 'veg' && q.o('dog') ? 'vegBack' : id], cov = id => vo(id).slice(1).reduce((t, k) => t + vpOv(b, k) * k[4], 0) / ar;
    e.slot = n;
    if (e.y > 452) { e.slot = 99; return; }
    GORD.forEach((id, i) => { const o = vo(id); if (!o || !q.o(id) || GMOV.includes(id) || o[0] <= e.z || (hu && id === 'lamp' && e.z >= GHU.y)) return; const c = cov(id); if (c > 0.02 && c < 0.5) e.slot = Math.min(e.slot, i); });
    if (e.slot === n && GMOV.some(id => VPO[id] && q.o(id) && VPO[id][0] <= e.z && cov(id) > 0.01)) e.slot = 98;
    if (hu && e.slot === n && e.z >= GHU.y) e.slot = q.o('lamp') && (e.z >= VPO.lamp[0] || cov('lamp') >= 0.5) ? 97 : 96;
  });
  for (let i = L.length - 2; i >= 0; i--) for (let j = i + 1; j < L.length; j++) if (L[j].slot < L[i].slot && vpOv(vpBox(L[i]), vpBox(L[j]))) L[i].slot = L[j].slot;
  return (q.vps = L);
}
// Farben der Tageszeit für die Stücke; magische und legendäre leuchten nachts selbst
function vpDefs(q) {
  const m = GTINT[q.k]; if (!m || !vpList(q).length) return '';
  const f = (id, up) => '<filter id="hg-' + id + '" x="-40%" y="-40%" width="180%" height="180%" color-interpolation-filters="sRGB"><feColorMatrix values="' + m.map((v, i) => [0, 1, 2].map(j => (i === j ? (v[0] + (1 - v[0]) * up).toFixed(3) : 0)).join(' ') + ' 0 ' + (v[1] * (1 - up)).toFixed(3)).join(' ') + ' 0 0 0 1 0"/></filter>';
  return '<defs>' + f('vp', 0.14) + f('vq', 0.74) + '</defs>';
}
// Ring am Boden um das gewählte Stück, hinter dem Stück und nur beim Aufstellen im Bild
const vpRing = (x, y, a, b) => '<g class="vpr">' + gE(x, y, a, b, 'rgba(34,165,89,.24)', ' stroke="#fff" stroke-width="4.6"') + gE(x, y, a, b, 'none', ' stroke="#1f9d55" stroke-width="2.4"') + '</g>';
function vpDraw(e, q) {
  const s = e.s, x = e.x, y = e.y, mag = vzTier(e.r) > 2 || vzNt(e.r), fx = q.fall && q.fall.i === e.i ? q.fall : null;
  const sh = e.wet ? (q.win ? '' : gE(x, y - 0.6, s * 0.36, s * 0.085, 'none', ' stroke="#e6f7ff" stroke-width="1.2" stroke-opacity=".75"')) : ['boxes', 'hedge'].includes(e.f) ? '' : gsTint(gShadow(x + s * 0.03, y + 0.2, s * (e.f ? 0.3 : 0.42), s * (e.f ? 0.05 : 0.085), e.f ? 0.7 : 0.95), q.k);
  return '<g class="vpg"' + (q.who ? '' : ' data-vp="' + e.i + '"') + '>' + sh + (q.arr ? vpRing(x, y - s * 0.03, s * 0.58, s * 0.17) : '') + '<g' + (fx ? ' class="vpfall" style="--fx:' + gn(fx.x) + 'px;--fy:' + gn(fx.y) + 'px;--ft:' + (0.3 + Math.min(0.4, Math.abs(fx.y) / 500)).toFixed(2) + 's"' : '') + '>' + (mag && q.lit ? gE(x, y - s * 0.44, s * 0.86, s * 0.76, 'url(#hg-glow)', gO(0.5)) : '') +
    '<g' + (GTINT[q.k] ? ' filter="url(#hg-' + (mag && q.lit ? 'vq' : 'vp') + ')"' : '') + '>' + vzUse(e.r, 'x="' + gn(x - s / 2) + '" y="' + gn(y + 0.8 - s * 60 / 64) + '" width="' + gn(s) + '" height="' + gn(s) + '"') + '</g></g></g>';
}
const vpAt = (q, k) => vpList(q).filter(e => e.slot === k).map(e => vpDraw(e, q)).join('');
// --- Aufstellen: Bild oben, darunter die gefundenen Stücke im Regal. ui.arr an oder aus, ui.vp das gewählte Stück (Platz in S.vz.p)
const vpCnt = r => S.vz.p.filter(e => e[0] === r).length, vpFree = r => (S.vz.g[r] ? S.vz.g[r][0] : 0) - vpCnt(r) - inCnt('v' + r);
const vpOwnF = id => owns(id), vpNow = i => { const e = S.vz.p[i]; return e ? vpRest(e[0], e[1], e[2], vpOwnF, vzShown() > 0) : null; };
const GEMI = LI('<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6M2 9h20"/>'), BACKI = LI('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>');
let vpFall = null, vpd = null; // gerade gefallenes und gerade gezogenes Stück
// Freie Stelle für ein neues Stück: möglichst nichts verdecken, nicht im Weg stehen, nah am Haus
function vpSpot(r) {
  const vz = vzShown() > 0, L = vpList({P: {vp: S.vz.p, vz: vz ? 1 : 0}, own: vpOwnF, o: vpOwnF}).map(vpBox), hard = ['cat', 'gnome', 'dog', 'bench', 'lamp', 'flowers', 'veg', 'fount', 'pond', 'scope', 'tree'].filter(owns).map(id => GBOX[id]);
  if (owns('tree')) hard.push([108, 240, 152, 347]); hpM(vpHaus()).forEach(m => hard.push([m - 6, 330, m + 6, 351])); let best = null;
  for (const y of [346, 354, 362, 370, 378, 386, 394, 402, 410, 418, 426, 434, 442, 455]) for (let x = 28; x <= 772; x += 8) {
    const q = vpRest(r, x, y, vpOwnF, vz); if (q.f || Math.abs(q.y - y) > 1.5 || Math.abs(q.x - x) > 1) continue;
    const b = vpBox(q), ar = (b[2] - b[0]) * (b[3] - b[1]), c = hard.reduce((t, k) => t + vpOv(b, k), 0) / ar * 3 + L.reduce((t, k) => t + vpOv(b, [k[0] - 5, k[1], k[2] + 5, k[3] + 3]), 0) / ar * 9 + Math.abs(x - 400) / 900 + (q.y > 452 ? 0.3 : Math.abs(q.y - 400) / 400) + (x > 366 && x < 442 ? 0.7 : 0) + (q.wet || q.bed ? 1 : 0);
    if (!best || c < best.c) best = {c, x: q.x, y: q.y};
  }
  return best || {x: 300, y: 420};
}
const vpNum = v => Math.round(v * 2) / 2;
function vpSet(i, r, x, y, from) { // setzt ein Stück an seinen Platz, from: Stelle, an der es losgelassen wurde
  const q = vpRest(r, x, y, vpOwnF, vzShown() > 0), e = [r, vpNum(q.x), vpNum(q.y)];
  if (i < 0) { S.vz.p.push(e); i = S.vz.p.length - 1; } else S.vz.p[i] = e;
  if (S.vz.s === r && vpFree(r) <= 0) S.vz.s = -1;
  ui.vp = i; vpFall = from && !gsCalm() ? {i, x: from[0] - q.x, y: from[1] - q.y} : null;
  if (vpFall && Math.abs(vpFall.x) + Math.abs(vpFall.y) < 2) vpFall = null;
  save(); render(); vpFoc(i); vpFall = null;
}
function vpFoc(i) { const b = document.querySelector('.arr .gsvp[data-i="' + i + '"]'); if (b) { b.focus({preventScroll: true}); vpInto(b); } }
// Handy: das Bild ist breiter als der Bildschirm und fährt zum gewählten Stück
function vpInto(b) {
  const st = document.getElementById('gsstage'); if (!st || st.scrollWidth <= st.clientWidth + 1) return;
  const r = b.getBoundingClientRect(), s = st.getBoundingClientRect(), m = 46, d = r.left < s.left + m ? r.left - s.left - m : r.right > s.right - m ? r.right - s.right + m : 0;
  if (d) st.scrollBy({left: d, behavior: rm()});
}
function vpPut(r) { // Tipp auf ein Stück im Regal
  if (!S.vz.g[r]) return;
  if (vpFree(r) < 1) {
    const i = S.vz.p.map(e => e[0]).lastIndexOf(r), w = i < 0 && inWhere('v' + r)[0]; ui.vp = i; render(); vpFoc(i);
    if (w) toast(vzName(r) + ' steht ' + w.a + '.', 'Nach draußen holen', () => { inTakeV(r); save(); vpStart(r); });
    return;
  }
  if (S.vz.p.length >= VPMAX) { toast('Mehr als ' + VPMAX + ' Stücke passen nicht aufs Grundstück. Leg erst eins zurück.'); return; }
  const p = vpSpot(r); vpSet(-1, r, p.x, p.y, [p.x, p.y - 70]);
}
function vpTake(i) { // zurück ins Inventar
  const e = S.vz.p[i]; if (!e) return;
  S.vz.p.splice(i, 1); ui.vp = -1; save(); render();
  const b = document.querySelector('.vptray [data-r="' + e[0] + '"]'); if (b) b.focus({preventScroll: true});
  toast(vzName(e[0]) + ' liegt wieder im Inventar.', 'Rückgängig', () => { if (S.vz.p.length < VPMAX && inStoredGift(e[0]) > 0) { S.vz.p.splice(Math.min(i, S.vz.p.length), 0, e); ui.vp = ui.arr ? Math.min(i, S.vz.p.length - 1) : -1; save(); render(); } });
}
function vpClear() {
  const old = S.vz.p; if (!old.length) return; S.vz.p = []; ui.vp = -1; save(); render();
  toast('Alle Stücke liegen wieder im Inventar.', 'Rückgängig', () => { S.vz.p = old.concat(S.vz.p).slice(0, VPMAX); normVz(S); normHm(S); save(); render(); });
}
// Aufstellen beginnen: r ein Stück aus der Vitrine, i ein Stück, das schon steht
function vpStart(r, i) {
  ui.vzBack = 0; closeDlg(); view = 'haus'; ui.hv = 'mine'; ui.gs = ''; ui.in = ''; ui.arr = true; ui.vp = i == null ? -1 : i; S.tab = view; save();
  if (i != null && S.vz.p[i]?.[0] === r) { render(); vpSee(); vpFoc(i); return; }
  if (r && vpFree(r) > 0) { render(); vpSee(); vpPut(r); return; }
  if (r) ui.vp = S.vz.p.map(e => e[0]).lastIndexOf(r);
  if (r && ui.vp < 0 && inCnt('v' + r)) { render(); vpSee(); vpPut(r); return; }
  render(); vpSee(); if (ui.vp >= 0) vpFoc(ui.vp); else { const b = document.querySelector('.vptray button'); if (b) b.focus({preventScroll: true}); }
}
function vpDone() { ui.arr = false; ui.vp = -1; render(); const b = document.querySelector('[data-act=arr]'); if (b) b.focus({preventScroll: true}); }
// Bild so weit nach oben holen, dass Bild und Regal zu sehen sind
function vpSee() {
  const st = document.getElementById('gsstage'); if (!st) return;
  const mi = document.getElementById('mini'), nb = navTop() + (mi && mi.offsetHeight || 52), y = window.scrollY + st.getBoundingClientRect().top - nb - 8;
  window.scrollTo(0, Math.max(0, y));
}
function vpBtns(q) { // Knöpfe über den Stücken, im Bild ansehen oder beim Aufstellen verschieben
  return vpList(q).map(e => '<button type="button" class="gsvp' + (ui.arr && ui.vp === e.i ? ' sel' : '') + (e.x < 64 ? ' l' : e.x > 736 ? ' r' : '') + (e.y < 80 ? ' b' : '') + '" data-act="' + (ui.arr ? 'vpsel' : 'vzopen') + '" data-i="' + e.i + '" data-r="' + e.r + '"' + (ui.arr ? ' aria-pressed="' + (ui.vp === e.i) + '"' : '') + ' style="--x:' + gn(e.x) + ';--y:' + gn(e.y) + ';--s:' + gn(e.s) + '" aria-label="' + vzName(e.r) + ', ' + e.w + (ui.arr ? '. Pfeiltasten verschieben, Entfernen legt das Stück zurück.' : ', ansehen') + '"><span aria-hidden="true">' + vzName(e.r) + '</span></button>').join('');
}
function vpBar() {
  const q = ui.vp === -2 && vzShown() ? {w: 'auf dem Sockel'} : vpNow(ui.vp);
  const r = ui.vp === -2 ? vzShown() : q ? S.vz.p[ui.vp][0] : 0, n = S.vz.p.length;
  return '<div class="vpbar" id="vpbar" role="group" aria-label="Möbelstücke aufstellen">' + (q ? '<div class="vpbt"><b>' + vzName(r) + '</b><p>Steht ' + q.w + '. Zieh es an eine andere Stelle oder tipp dorthin.</p></div>' : '<div class="vpbt"><b>' + (n ? (n === 1 ? 'Ein Stück steht' : n + ' Stücke stehen') + ' beim Haus' : 'Noch steht nichts beim Haus') + '</b><p>' + (n ? 'Tipp auf ein Stück im Bild oder im Regal.' : 'Such dir unten ein Stück aus der Vitrine aus.') + '</p></div>') +
    '<div class="vpbb">' + (q ? '<button type="button" class="btn vptk" data-act="vptake" aria-label="' + vzName(r) + ' ins Inventar legen">' + BACKI + '<span>Ins Inventar</span></button>' : '') + '<button type="button" class="btn pri" data-act="vpdone">Fertig</button></div></div>';
}
function vpTray() {
  const own = vzOwn().reverse(), sh = vzShown();
  return '<div class="vptray" id="vptray"><div class="vphd"><h3>Aus deiner Vitrine</h3><p>Tipp ein Stück an, dann stellt es sich ins Bild.' + (seriesFriends().length ? ' Deine Freunde sehen es bei dir.' : '') + '</p>' + (S.vz.p.length > 1 ? '<button type="button" class="link" data-act="vpclear">Alle zurücklegen</button>' : '') + '</div><div class="vzcab vpcab"><div class="vzf"><ol class="vzs">' + own.map(r => {
    const n = S.vz.g[r][0], c = vpCnt(r), h = inCnt('v' + r), f = n - c - h, on = ui.vp >= 0 && S.vz.p[ui.vp] && S.vz.p[ui.vp][0] === r;
    return '<li class="vzc on' + (vzNt(r) ? ' nz' : '') + (f < 1 ? ' out' : '') + (on ? ' sel' : '') + (r === sh && f > 0 ? ' sh' : '') + (c || (h && f < 1) ? ' at' : '') + '"><button type="button" data-act="vpput" data-r="' + r + '" title="' + vzName(r) + '">' + vzPic(r) + '<span class="vh">' + vzName(r) + (f < 1 && !c ? ', steht im Haus' : f < 1 ? (c > 1 ? ', alle ' + c + ' stehen' : ', steht') + ' beim Haus, auswählen' : (c ? ', ' + c + ' von ' + n + ' beim Haus' : r === sh ? ', auf dem Sockel' : '') + ', beim Haus aufstellen') + '</span>' + (f > 1 ? '<i class="vzx" aria-hidden="true">×' + f + '</i>' : '') + '</button><b class="vzn" aria-hidden="true">' + (c ? GTAB[0][3] : h && f < 1 ? inIc.sofa : (vzNt(r) ? NMOON : '') + vzTag(r)) + '</b></li>';
  }).join('') + '</ol></div></div></div>';
}
// --- Ziehen mit Maus und Finger. vpd: i Platz oder -1 für ein neues Stück, r Stück, dx und dy vom Zeiger zur Standfläche
const vpU = () => { const w = document.querySelector('#gsstage .gsw:not(.gsold)'); if (!w) return null; const r = w.getBoundingClientRect(), u = gsU(r.width, r.height); return {r, u, x: c => (c - r.left - r.width / 2) / u + 400, y: c => 460 - (r.bottom - c) / u, X: v => r.left + r.width / 2 + (v - 400) * u, Y: v => r.bottom - (460 - v) * u}; };
function vpDown(e) {
  const b = e.target instanceof Element && e.target.closest('.gscard.arr .gsvp,.gscard.arr .gsvz,.vptray .vzc button'); if (vpd) vpStop();
  if (!b || e.button || !document.getElementById('ov').hidden) return;
  const r = +b.dataset.r, tch = e.pointerType === 'touch', tile = !!b.closest('.vptray'), G = vpU(); if (!G || (tile && (tch || vpFree(r) < 1 || S.vz.p.length >= VPMAX))) return;
  const i = b.dataset.i == null ? -1 : +b.dataset.i, q = i < 0 ? null : vpNow(i);
  vpd = {i, r, id: e.pointerId, tch, sx: e.clientX, sy: e.clientY, on: false, dx: q ? G.X(q.x) - e.clientX : 0, dy: q ? G.Y(q.y) - e.clientY : tile ? 20 : G.Y(GVZ.y) - e.clientY};
}
function vpMove(e) {
  if (!vpd || e.pointerId !== vpd.id) return;
  if (!vpd.on) {
    if (Math.hypot(e.clientX - vpd.sx, e.clientY - vpd.sy) < (vpd.tch ? 7 : 4)) return;
    vpd.on = true; document.body.classList.add('dragging'); if (vpd.i >= 0) ui.vp = vpd.i;
    const f = vpd.f = document.createElement('div'); f.className = 'vpfly'; f.setAttribute('aria-hidden', 'true'); f.innerHTML = vzPic(vpd.r); document.body.appendChild(f);
    if (vpd.i >= 0) document.querySelectorAll('#gsstage [data-vp="' + vpd.i + '"],#gsstage .gsvp[data-i="' + vpd.i + '"]').forEach(k => k.classList.add('vphide'));
    vpd.up = 0; cancelAnimationFrame(vpd.raf || 0); vpLoop();
  }
  vpd.cx = e.clientX; vpd.cy = e.clientY; vpFollow();
}
// Schleife: das Stück hebt sich über den Finger, und das breite Bild auf dem Handy fährt am Rand mit
function vpLoop() {
  if (!vpd || !vpd.on) return;
  const st = document.getElementById('gsstage'); let mv = false;
  if (vpd.tch && vpd.up < 38) { vpd.up = Math.min(38, vpd.up + 6); mv = true; }
  if (st && vpd.cx != null && st.scrollWidth > st.clientWidth + 1) { const r = st.getBoundingClientRect(), k = vpd.cx < r.left + 44 ? vpd.cx - r.left - 44 : vpd.cx > r.right - 44 ? vpd.cx - r.right + 44 : 0, o = st.scrollLeft; if (k) { st.scrollLeft += k / 5; if (st.scrollLeft !== o) mv = true; } }
  if (mv && vpd.cx != null) vpFollow();
  vpd.raf = requestAnimationFrame(vpLoop);
}
function vpFollow() {
  const d = vpd, G = vpU(); if (!d || !d.f || !G) return;
  const st = document.getElementById('gsstage').getBoundingClientRect(), tr = document.getElementById('vptray'), t = tr && tr.getBoundingClientRect(), fx = d.cx + d.dx, fy = d.cy + d.dy - (d.up || 0);
  d.in = d.cx > st.left - 12 && d.cx < st.right + 12 && d.cy > st.top - 40 && d.cy < st.bottom + 14; d.back = !d.in && !!t && d.i >= 0 && d.cy > t.top;
  const x = G.x(fx), y = Math.min(456, G.y(fy)), vz = vzShown() > 0;
  d.sock = d.in && vz && Math.abs(x - GVZ.x) < 24 && y > 400; d.x = x; d.y = y; d.q = vpRest(d.r, x, y, vpOwnF, vz);
  const s = (d.sock ? GVZ.s : d.q.s) * G.u, m = vpMark();
  d.f.style.width = d.f.style.height = s.toFixed(1) + 'px'; d.f.style.transform = 'translate(' + (fx - s / 2).toFixed(1) + 'px,' + (fy - s * 60 / 64).toFixed(1) + 'px)';
  d.f.classList.toggle('off', !d.in); if (tr) tr.classList.toggle('back', d.back);
  if (m) { m.hidden = !d.in; m.classList.toggle('sock', d.sock); m.style.setProperty('--x', d.sock ? GVZ.x : d.q.x); m.style.setProperty('--y', d.sock ? GVZ.y : d.q.y); m.style.setProperty('--s', d.sock ? 50 : d.q.s); }
}
// Schatten auf der Stelle, an der das Stück landet
function vpMark() { let m = document.getElementById('vpmark'); if (!m) { const w = document.querySelector('#gsstage .gsw:not(.gsold)'); if (!w) return null; m = document.createElement('i'); m.id = 'vpmark'; m.className = 'vpmark'; w.appendChild(m); } return m; }
function vpStop() {
  const d = vpd; vpd = null; if (!d || !d.on) return null;
  cancelAnimationFrame(d.raf); d.f.remove(); document.querySelectorAll('#gsstage .vphide').forEach(e => e.classList.remove('vphide')); document.body.classList.remove('dragging'); const m = document.getElementById('vpmark'), t = document.getElementById('vptray'); if (m) m.remove(); if (t) t.classList.remove('back');
  dragEnd = true; return d;
}
function vpDrop(e) {
  if (!vpd || e.pointerId !== vpd.id) return;
  const d = vpStop(); if (!d) return;
  if (d.i >= 0 && (!S.vz.p[d.i] || S.vz.p[d.i][0] !== d.r)) { render(); return; }
  if (d.sock) { if (d.i >= 0) { S.vz.p.splice(d.i, 1); ui.vp = -1; } vzSock(d.r); save(); render(); toast(vzName(d.r) + ' steht jetzt auf dem Sockel.'); }
  else if (d.back) vpTake(d.i);
  else if (d.in) vpSet(d.i, d.r, d.x, d.y, [d.x, d.y]);
  else render();
}
function vpKey(e) {
  const b = e.target; if (!(b instanceof Element) || !b.classList.contains('gsvp') || !ui.arr || e.altKey || e.ctrlKey || e.metaKey) return;
  const i = +b.dataset.i, p = S.vz.p[i], k = e.key; if (!p) return;
  if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); vpTake(i); return; }
  const st = e.shiftKey ? 2 : 10, vz = vzShown() > 0, at = (x, y) => vpRest(p[0], x, y, vpOwnF, vz), o = vpNow(i); let q = null;
  if (k === 'ArrowLeft' || k === 'ArrowRight') { const s = k === 'ArrowLeft' ? -st : st; for (let j = 1; j <= 100 / st; j++) { q = at(o.x + s * j, o.y); if ((q.x - o.x) * s > 0.5 * st) break; } } // steht der Sockel im Weg, geht es dahinter weiter
  else if (k === 'ArrowUp') {
    q = o.f ? null : at(o.x, o.y - st); // am hinteren Rand oder auf einer Fläche geht es auf die nächste darüber
    if (!q || q.y >= o.y - 0.5) { const f = vpFl(vpHaus()).filter(f => owns(f.n) && !(f.no && owns(f.no)) && f.y < o.y - 1 && o.x >= f.a - 9 && o.x <= f.b + 9).sort((a, c) => c.y - a.y)[0]; q = f ? at(o.x, f.y) : null; }
  } else if (k === 'ArrowDown') { q = at(o.x, o.y + st); if (q.y <= o.y + 0.5) { const f = vpFl(vpHaus()).find(f => f.n === o.f && Math.abs(f.y - o.y) < 1); q = at(o.x, o.y + (f ? f.dn : 0) + 1); if (q.y <= o.y + 0.5) q = at(o.x, 455); } }
  else return;
  e.preventDefault(); if (q && (Math.abs(q.x - o.x) > 0.4 || Math.abs(q.y - o.y) > 0.4)) vpSet(i, p[0], q.x, q.y);
}
// Ein Stück groß ansehen. neu: gerade bekommen, dann baut es sich auf, je seltener, desto prächtiger
function vzOpen(r, neu, at) { // at: Platz in S.vz.p, wenn das Stück im Bild angeklickt wurde
  const e = S.vz.g[r]; if (!e) return;
  const own = vzOwn(), i = own.indexOf(r), t = vzTier(r), m = vzM(r), sh = vzShown() === r, fr = vpFree(r) > 0, hw = inWhere('v' + r), mit = e[2] ? ' mit ' + e[2] : '', am = e[1] ? ' am ' + dLabel(e[1]) : '';
  if (at == null && !fr && vpCnt(r)) at = S.vz.p.findIndex(p => p[0] === r);
  const source = at == null ? '' : ' data-i="' + at + '"', yard = at != null && at >= 0;
  if (S.vz.u.includes(r)) { S.vz.u = S.vz.u.filter(k => k !== r); save(); vzTab(); }
  const ar = (k, l, c, d) => '<button type="button" class="vzar ' + c + '" data-act="vzopen" data-r="' + (k || '') + '" aria-label="' + l + '"' + (k ? '' : ' disabled') + '>' + LI('<path d="' + d + '"/>') + '</button>';
  const sp = [...Array(6 + t * 2)].map((_, k, a) => '<i style="--a:' + Math.round(k * 360 / a.length + (k % 2 ? 9 : -9)) + 'deg;--d:' + [104, 84, 122][k % 3] + 'px;--t:' + (k % 4) * 60 + 'ms"></i>').join('');
  const nt = vzNt(r); dlg('<p class="kick vzk" style="--tc:' + VZT[t][1] + '">' + (neu ? (nt ? 'Neues Nachtmöbel' : 'Neues Möbelstück') : VZT[t][0] + (m ? ' ' + VZM[m][0] : '')) + '</p><div class="vzbig' + (nt && !m ? ' nz' : '') + ' t' + t + (m ? ' m' + m : '') + (neu ? ' neu' : '') + '" style="--tc:' + VZT[t][1] + '">' + (own.length > 1 ? ar(own[i - 1], 'Voriges Stück', 'l', 'm15 18-6-6 6-6') + ar(own[i + 1], 'Nächstes Stück', 'r', 'm9 18 6-6-6-6') : '') + '<span class="vzst" aria-hidden="true"><b class="vzray"></b><b class="vzgl"></b>' + sp + vzPic(r) + '</span></div>' +
    '<h2 id="dlg-h">' + vzName(r) + '</h2><p>' + esc(vzDef(r).d) + '</p><p class="mute small">' + (neu ? VZT[t][0] + (m ? ' ' + VZM[m][0] : '') + '. ' : '') + (nt ? 'Gibt es am Abend ' + vzTag(r) + ' einer gemeinsamen Nachtserie. ' : 'Gibt es an Tag ' + r + ' einer gemeinsamen Serie. ') + (e[0] > 1 ? e[0] + '-mal gefunden, zuletzt' + am + esc(mit) + '.' : 'Gefunden' + am + esc(mit) + '.') + '</p>' +
    '<div class="dacts">' + (fr || yard ? '<button type="button" class="btn pri" data-act="vzkeep" data-r="' + r + '"' + source + '>' + (!yard && sh && (at === -2 || vpFree(r) === 1) ? 'Vom Sockel ins Inventar' : 'Ins Inventar') + '</button>' : '') +
    (inOk() && (fr || yard || hw.length) && !(inNow() && !fr && !yard && hw.some(k => k.id === ui.in)) ? '<button type="button" class="btn" data-act="invz" data-r="' + r + '"' + source + '>' + (fr || yard ? 'Im Haus aufstellen' : 'Im Haus zeigen') + '</button>' : '') +
    (fr || yard ? '<button type="button" class="btn" data-act="vpgo" data-r="' + r + '"' + (yard ? source : '') + '>' + (yard ? 'Im Bild verschieben' : 'Draußen als Miniatur zeigen') + '</button>' : '') +
    '<button type="button" class="btn" data-act="close">' + (neu ? 'Weiter' : 'Schließen') + '</button>' + '<button type="button" class="btn" data-act="vzshow" data-r="' + (sh ? '' : r) + '">' + (sh ? 'Vom Sockel nehmen' : 'Auf den Sockel stellen') + '</button>' + (view === 'haus' && ui.hv === 'vz' ? '' : '<button type="button" class="link" data-act="vzgo" data-nt="' + (nt ? 1 : 0) + '">Zur Vitrine</button>') + '</div>');
  document.getElementById('dlg').classList.add('vzdlg'); ui.vzBack = r;
  const f = document.querySelector('#dlg [data-act=close]'); if (f) f.focus({preventScroll: true});
}
function vzSock(r) { // auf den Sockel stellen, notfalls ein Stück vom Haus dorthin holen
  if (r && vpFree(r) < 1) { const i = S.vz.p.findIndex(e => e[0] === r); if (i < 0) inTakeV(r); else S.vz.p.splice(i, 1); }
  S.vz.s = r || -1;
}
function vzShow(r) {
  vzSock(r); save(); closeDlg(); render(); vzFocus(r || ui.vzBack);
  if (r) toast(vzName(r) + ' steht jetzt auf dem Sockel vor deinem Zaun.', view === 'haus' && ui.hv !== 'vz' ? '' : 'Zum Grundstück', () => goHaus()); else toast('Auf dem Sockel steht jetzt nichts mehr.');
}
function vzFocus(r) { const b = r && view === 'haus' ? document.querySelector('.vzc [data-r="' + r + '"]') || document.querySelector('.inp.sel') || document.querySelector('.gsvz') : null; if (b) b.focus({preventScroll: true}); }
function vVitrine() {
  const nw = ui.vzNew || []; if (ui.vznt == null) ui.vznt = nw.length > 0 && nw.every(vzNt);
  const nt = ui.vznt, all = vzOwn(), own = all.filter(r => vzNt(r) === nt), sets = [0, 1, 2, 3].filter(m => own.some(r => vzM(r) === m)), m = sets.includes(ui.vzm) ? ui.vzm : sets.length ? sets[sets.length - 1] : 0, shown = vzShown();
  // Das nächste Stück der längsten laufenden Serie wird hervorgehoben
  const run = S.nbs.map(nb => [nb, nt ? nbNst(nb) : nbStk(nb)]).filter(p => p[1] && p[1].n && !p[1].st).sort((a, b) => b[1].n - a[1].n)[0], nx = run ? vzRank(run[1].n + 1, nt) : 0, wt = nt ? 'Abend ' : 'Tag ';
  const cell = r => {
    const e = S.vz.g[r], nu = nw.includes(r), nt = r === nx && !e;
    return '<li class="vzc' + (e ? ' on' : nt ? ' nx' : '') + (nu ? ' neu' : '') + (e && r === shown ? ' sh' : '') + (e && (vpCnt(r) || inCnt('v' + r)) ? ' at' : '') + '">' + (e ? '<button type="button" data-act="vzopen" data-r="' + r + '" title="' + vzName(r) + '">' + vzPic(r) + '<span class="vh">' + vzName(r) + ', ' + wt + vzTag(r) + (e[0] > 1 ? ', ' + e[0] + '-mal' : '') + (nu ? ', neu' : '') + (r === shown ? ', steht auf dem Sockel' : '') + (vpCnt(r) ? ', steht beim Haus' : '') + (inCnt('v' + r) ? ', steht im Haus' : '') + '</span>' + (e[0] > 1 ? '<i class="vzx" aria-hidden="true">×' + e[0] + '</i>' : '') + (nu ? '<i class="vzneu" aria-hidden="true">Neu</i>' : '') + '</button>'
      : '<span class="vzq">' + vzPic(r) + '</span><span class="vh">' + wt + vzTag(r) + ', noch nicht gefunden' + (nt ? ', als Nächstes dran' : '') + '</span>') + '<b class="vzn" aria-hidden="true">' + (nt ? (run[1].on ? 'morgen' : 'heute') : (e && vpCnt(r) ? GTAB[0][3] : e && inCnt('v' + r) ? inIc.sofa : '') + vzTag(r)) + '</b></li>';
  };
  const cnt = own.filter(r => vzM(r) === m).length, tabs = sets.length > 1 || m ? '<div class="rvswitch vzsets" role="group" aria-label="Ausgabe">' + [0, 1, 2, 3].filter(k => k === 0 || sets.includes(k)).map(k => '<button type="button" data-act="vzset" data-m="' + k + '" aria-pressed="' + (k === m) + '">' + (k ? VZM[k][1] : 'Erste Runde') + ' <i>' + own.filter(r => vzM(r) === k).length + '/' + VZN + '</i></button>').join('') + '</div>' : '';
  const art = '<div class="rvswitch vzart" role="group" aria-label="Welche Serie">' + [0, 1].map(k => '<button type="button" data-act="vznt" data-nt="' + k + '" aria-pressed="' + (!!k === nt) + '">' + (k ? NMOON + 'Nachtserie' : FLAME + 'Lernserie') + ' <i>' + new Set(all.filter(r => vzNt(r) === !!k).map(vzI)).size + '/' + VZN + '</i>' + (nw.some(r => vzNt(r) === !!k) && !!k !== nt ? '<span class="vzpt"><span class="vh">neue Stücke</span></span>' : '') + '</button>').join('') + '</div>';
  const cab = '<section class="vzcab m' + m + (nt ? ' nz' : '') + '" aria-label="' + (nt ? 'Nachtmöbel' : 'Möbelstücke') + (m ? ' ' + VZM[m][0] : '') + '">' + VZT.map((t, k) => '<div class="vzf" style="--tc:' + t[1] + '"><h3>' + t[0] + '</h3><ol class="vzs">' + [1, 2, 3, 4, 5, 6].map(i => cell((nt ? NZ0 : 0) + m * VZN + k * 6 + i)).join('') + '</ol></div>').join('') + '</section>';
  const actions = all.length ? '<div class="vz-places">' +
    '<button type="button" class="btn vpgo" data-act="vzbag">' + inIc.box + '<span>Inventar</span></button>' +
    (inOk() ? '<button type="button" class="btn pri vpgo" data-act="vzroom">' + inIc.sofa + '<span>Im Haus einrichten</span></button>' : '') +
    '<button type="button" class="btn vpgo" data-act="vpgo">' + GTAB[0][3] + '<span>Draußen zeigen</span></button></div>' : '';
  const lead = own.length ? '' : nt ? '<p class="vzlead">Noch ist die Nachtvitrine leer. ' + (seriesFriends().length ? 'Legt an einem Abend beide das Handy rechtzeitig weg, dann liegt hier euer erstes Möbelstück.' : 'Verbinde dich zuerst unter „Freunde“. Legt ihr am selben Abend beide das Handy rechtzeitig weg, liegt hier euer erstes Möbelstück.') + '</p>' : '<p class="vzlead">Noch ist alles leer. ' + (seriesFriends().length ? 'Lernt an einem Tag beide mindestens ' + stkThr() + ' Minuten mit dem Timer, dann liegt hier euer erstes Möbelstück.' : 'Verbinde dich zuerst unter „Freunde“. Lernt ihr am selben Tag, liegt hier euer erstes Möbelstück.') + '</p>';
  const fr = '<section class="card vzfr"><h2>' + (nt ? 'Eure gemeinsamen Nachtserien' : 'Eure gemeinsamen Serien') + '</h2>' + (nt ? nfrList() : frList()) + '</section>';
  const how = nt ? nHow() : '<section class="card earn vzhow"><div class="earnh"><h2>So füllt sich die Vitrine</h2>' + whyBtn('w-streak', 'Warum gemeinsam?') + '</div><ul><li><b>Ein Möbelstück pro gemeinsamem Tag.</b> Es zählt, wenn du und dein Freund am selben Tag beide mindestens ' + stkThr() + ' Minuten mit dem Timer gelernt habt. Ihr bekommt beide zusätzlich den doppelten Serienbonus in Freundschaftstalern. An Tag 14 gibt es 7.000, danach jeden Tag 1.000 mehr.</li><li><b>Möbel für dein Haus.</b> Am ersten Tag bekommt ihr eine Lesebank. Was an Tag ' + VZN + ' wartet, seht ihr erst dort.</li><li><b>Reißt die Serie,</b> geht es wieder bei Tag 1 los. Deine Stücke bleiben, doppelte werden gezählt. Ein Serienschutz hält die Serie, bringt aber kein Stück.</li><li><b>Ab Tag ' + (VZN + 1) + '</b> kommen alle Stücke noch einmal aus Gold, ab Tag ' + (2 * VZN + 1) + ' aus Kristall und ab Tag ' + (3 * VZN + 1) + ' aus Sternenlicht.</li><li><b>Richte dein Haus ein.</b> Geschenke liegen automatisch im Inventar. Mit „Im Haus aufstellen“ wählst du selbst den Zeitpunkt. Im Zimmer kannst du es drehen, verschieben und das Design wechseln. Draußen kannst du eine Miniatur für Freunde zeigen.</li></ul></section>';
  return {top: '<div class="gsprog"><h2>' + (nt ? 'Deine Nachtvitrine' : 'Deine Vitrine') + '</h2><div class="pbar" role="progressbar" aria-label="Gefundene Möbelstücke" aria-valuemin="0" aria-valuemax="' + VZN + '" aria-valuenow="' + cnt + '"><i style="width:' + Math.round(cnt / VZN * 100) + '%"></i></div><p class="prow">' + cnt + ' von ' + VZN + ' Stücken' + (m ? ' ' + VZM[m][0] : '') + '</p></div>', body: art + (tabs || own.length ? '<div class="vztop">' + tabs + actions + '</div>' : '') + lead + cab + '<div class="haus vzbelow"><div class="plotcol">' + fr + '</div><div class="shop">' + how + '</div></div>'};
}
