// --- Bis v36 waren die Zimmer von vorn zu sehen: x quer 0 bis 800, y Höhe im Bild. Diese Stände werden einmal umgerechnet
const INALTW = {wohn: [[122, 88, 118, 128], [560, 88, 118, 128]], lern: [[318, 78, 164, 132]], kueche: [[486, 84, 142, 112]], schlaf: [[134, 82, 122, 134]], dach: [[336, 74, 128, 128]], turm: [[186, 76, 84, 150], [358, 62, 84, 164], [530, 76, 84, 150]]};
const INALTT = {couch: [-38, 38, -36], kamin: [-62, 62, -130], regal: [-40, 40, -184], desk: [-60, 60, -80], esst: [-68, 68, -75], spuele: [14, 42, -90], unter: [-30, 30, -90], kuehl: [-24, 24, -160], nachtt: [-18, 18, -49], kommode: [-46, 46, -79], klavier: [-58, 58, -116], umzug: [-34, 4, -36], brett: [-42, 42, -4], hschrank: [-30, 30, -26]};
function inAlt(r, l) {
  const E = {r, L: [], F: []}, W = INALTW[r.id], out = [], T = l.map(e => inIt(e[0])), ix = l.map((e, i) => i).filter(i => T[i]), c = e => Math.max(0, Math.min(9, Math.floor(+e[3] || 0)));
  const an = x => { const s = -322 + Math.max(0, Math.min(1, (x - 78) / 644)) * 724; return s < 0 ? {k: 1, p: -s} : {k: 0, p: s}; }; // die Rückwand wird an der Ecke geknickt
  const mitte = (x, y) => { const t = Math.max(1, (y - 188) / 134), p = Math.max(-1, Math.min(1, (x - 400) / t / 322)), d = Math.max(0, Math.min(1, (700 - 700 / t) / 430)); return {p, d, X: 260 + p * 170 + (d - 0.5) * 230, Y: 220 - p * 150 + (d - 0.5) * 200}; };
  const setz = (i, a) => { const e = inEin(r, a); out[i] = e; E.L.push(inObj(r, e, i, T[i])); };
  ix.filter(i => T[i].t === 'b').sort((a, b) => (T[a].by ? 1 : 0) - (T[b].by ? 1 : 0) || T[b].w * T[b].d - T[a].w * T[a].d).forEach(i => {
    const e = l[i], it = T[i], m = mitte(e[1], e[2]), s = it.by && l.some((k, j) => T[j] && it.by[0].split(' ').includes(k[0]) && Math.abs(k[1] - e[1]) < 190) && inBySpot(it, E); if (s) { setz(i, [e[0], s.x, s.y, c(e), s.r, e[5]]); return; }
    const near = m.d < (it.wa ? 0.32 : 0.17), w = an(400 + m.p * 322), R = near ? w.k : m.p < 0 ? 1 : 0, q = near ? inPlatz(it, R, w.k ? 0 : w.p, w.k ? w.p : 0, E, true) : inPlatz(it, R % (it.ro || 1), m.X, m.Y, E); if (q) setz(i, [e[0], q.x, q.y, c(e), R % (it.ro || 1), e[5]]);
  });
  const fen = {}; ix.forEach(i => {
    const e = l[i], it = T[i]; if (it.t === 'r') { const m = mitte(e[1], e[2]), [hx, hy] = inHalb(it, 0); setz(i, [e[0], inKl(m.X, hx, INL - hx), inKl(m.Y, hy, INT - hy), c(e), 0, 0]); }
    else if (it.t === 'c') setz(i, [e[0], 260 + (e[1] - 400) * 0.5, 220 - (e[1] - 400) * 0.4, c(e), 0, e[5]]);
    else if (it.t === 'g') { const j = W.map((w, k) => [Math.abs(w[0] + w[2] / 2 - e[1]), k]).sort((a, b) => a[0] - b[0]).map(k => k[1]).find(k => !fen[k]); if (j != null) { fen[j] = 1; setz(i, [e[0], j, 0, c(e), 0, 0]); } }
    else if (it.t === 'w') { const a = an(e[1]), z = (322 - e[2]) * 0.764, q = [a.k, 1 - a.k].map(k => [k, inPlatzW(it, k, a.p, z, E)]).find(k => k[1]); if (q) setz(i, [e[0], q[1].x, q[1].y, c(e), q[0], e[5]]); }
  });
  E.F = inSims(r); E.L.forEach(o => inFlae(o).forEach(f => E.F.push(f)));
  ix.filter(i => T[i].t === 's').forEach(i => { // Kleines bleibt auf seinem Möbel oder seiner Fensterbank
    const e = l[i], it = T[i]; let f = null, u = 0.5;
    l.forEach((k, j) => { const t = T[j] && INALTT[k[0]]; if (!t) return; const s = T[j].t === 'w' ? 1 : 0.92 + Math.max(0, k[2] - 322) * 0.0027, a = k[1] + s * (k[4] ? -t[1] : t[0]), b = k[1] + s * (k[4] ? -t[0] : t[1]); if (Math.abs(e[2] - k[2] - s * t[2]) < 3 && e[1] > a - 3 && e[1] < b + 3) { f = E.F.find(q => q.k === j) || f; u = (e[1] - a) / (b - a); } });
    if (!f) W.forEach((w, j) => { if (Math.abs(e[2] - w[1] - w[3] - 7.5) < 3 && e[1] > w[0] - 12 && e[1] < w[0] + w[2] + 12) { f = E.F.find(q => q.k === 'f' + j) || f; u = (e[1] - w[0] + 9) / (w[2] + 18); } });
    if (f) { const o = E.L.find(q => q.i === f.k), k = o ? o.r & 1 : r.w[+String(f.k).slice(1)].k, a = k ? f.q[3] - u * (f.q[3] - f.q[2]) : f.q[0] + u * (f.q[1] - f.q[0]); out[i] = inEin(r, [e[0], k ? (f.q[0] + f.q[1]) / 2 : a, k ? a : (f.q[2] + f.q[3]) / 2, c(e), e[4], e[5], f.z]); return; }
    const m = mitte(e[1], e[2]), q = inPlatz({w: it.w * 0.6, d: it.d * 0.6}, 0, m.X, m.Y, E) || {x: m.X, y: m.Y}; out[i] = inEin(r, [e[0], q.x, q.y, c(e), e[4], e[5], 0]);
  });
  return out.filter(Boolean);
}
// --- Zeichnen
const inCol = (it, c) => { const l = it.c && INC[it.c]; return l ? (l[c] || l[0])[1] : ''; };
const inOn = (o, q) => !!(o.it.li && q.k !== 'day' && !(o.e && o.e[5]));
// Was im Zimmer vom Lernen erzählt: ein Buch je erledigter Aufgabe, ein Zettel je offener, die längste Lernserie, Uhrzeit und Datum
const inStat = () => ({n: Math.min(60, S.tasks.filter(x => x.done).length), open: S.tasks.filter(x => !x.done).length, best: Math.max(streak(), bestStreak()), min: nowMin(), day: today(), dog: owns('dog') && !tiGeht(), cat: owns('cat') && !tiGeht()});
const inFla = o => o.it.t === 'g' || (o.it.t === 'w' && !o.it.dp); // flach auf der Wand gezeichnet, alles andere ist ein Körper
function inDraw(o, q) {
  const it = o.it;
  return inStyled(it, o.e?.[3] || 0, o.e?.[7] || 0, Object.assign({form: o.e?.[8] || 0, r: o.r, on: inOn(o, q), se: q.se, k: q.k, w: o.ww, h: o.wh}, q.st));
}
function inTf(o) {
  if (!inFla(o)) return 'translate(' + gn(inSx(o)) + ' ' + gn(inSy(o)) + ')';
  const m = INTW[o.r], x = o.r ? -o.p : o.p; return 'matrix(' + [m[0], m[1], 0, m[3], m[0] * x + m[4], m[1] * x - m[3] * o.z + m[5]].map(v => Math.round(v * 1000) / 1000).join(' ') + ')';
}
// Auswahl: grüne Fläche unter dem Stück, an der Wand ein Rahmen dahinter
function inMal(o) {
  const it = o.it, m = 7, c = ' class="inft"';
  if (inFla(o)) { const w = (o.ww ? o.ww + 42 : it.w) + 2 * m, h = (o.wh ? o.wh + 44 : it.h) + 2 * m; return gR(-w / 2, -h / 2 + (o.wh ? 7 : 0), w, h, 'none', ' rx="5"' + c); }
  if (it.dp) { const w = it.w / 2 + m, h = it.h / 2 + m, d = -it.dp / 2, p = (a, z) => (o.r ? iRe(d, a, z) : iRe(a, d, z)); return gP('M' + p(-w, -h) + 'L' + p(w, -h) + 'L' + p(w, h) + 'L' + p(-w, h) + 'Z', 'none', c); }
  if (it.t === 'c' || it.w === it.d) return iEl(it.t === 'c' ? 1 : 0, (it.cw || it.w) / 2 + m * 0.8, 'none', c);
  const [a, b] = inHalb(it, o.r), x = a + m, y = b + m; return gP('M' + iRe(-x, y, 0) + 'L' + iRe(x, y, 0) + 'L' + iRe(x, -y, 0) + 'L' + iRe(-x, -y, 0) + 'Z', 'none', c);
}
const inPiece = (o, q) => '<g id="' + (o.gh ? 'ip-g' : 'ip-' + o.i) + '" class="ip' + (o.gh ? ' gh' : ui.ip === o.i ? ' sel' : '') + '"' + (o.gh ? '' : ' data-ip="' + o.i + '"') + ' transform="' + inTf(o) + '">' + (o.gh || ui.ip === o.i ? inMal(o) : '') + '<g' + (!o.gh && ui.inew && ui.inew.i === o.i ? ' class="in-new' + (ui.inew.f ? ' f" style="--fy:' + gn(ui.inew.f) + 'px"' : '"') : '') + '>' + inDraw(o, q) + '</g></g>';
// Abends liegt eine Farbfläche über dem Bild, die mit dem Bild darunter malgenommen wird. Wo eine Lampe steht, ist sie hell
const INAMB = {eve: ['#f3d3ac', 0.5], dusk: ['#8f86b8', 0.85], night: ['#50538f', 1]}, INBU = [260, 220, 160]; // INBU: Platz der nackten Glühbirne
const inBulb = L => !L.some(o => o.it.id === 'haenge');
const inWb = w => { const P = [-1, 1].flatMap(m => [w.z, w.z + w.h].map(z => { const p = w.p + m * w.w / 2; return w.k ? [iX(0, p), iY(0, p, z)] : [iX(p, 0), iY(p, 0, z)]; })); return [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))]; }; // Rahmen eines Fensters im Bild
function inLp(o, l) { // Ort eines Lichts im Zimmer
  if (inFla(o)) return o.r ? [4, o.p - l[0], o.z + l[2]] : [o.p + l[0], 4, o.z + l[2]];
  const a = iWo(o.r, l[0], l[1]); return [o.X + a[0], o.Y + a[1], o.z + l[2]];
}
function inLights(r, L, q) {
  const a = [], add = (p, R, t, o) => a.push({x: iX(p[0], p[1]), y: iY(p[0], p[1], p[2]), f: iY(p[0], p[1], 0), t: iY(p[0], p[1], o ? o.z : 0), z: p[2], r: R, a: t, o});
  L.forEach(o => { if (inOn(o, q)) o.it.li.forEach(l => add(inLp(o, l), l[3], l[4], o)); });
  if (inBulb(L) && !S.hm.u[r.id]) add(INBU, 230, 0, null);
  return a;
}
const inLid = l => (l.o ? (l.o.gh ? 'g' : l.o.i) : 'b');
function inLight(r, L, q) {
  const [amb, f] = INAMB[q.k], win = owns('win'), st = (id, s) => '<radialGradient id="hg-' + id + '">' + s.map(k => '<stop offset="' + k[0] + '" stop-color="' + k[1] + '" stop-opacity="' + k[2] + '"/>').join('') + '</radialGradient>';
  let s = '<defs>' + st('il0', [[0, '#fff8ea', 1], [0.22, '#fff0d2', 0.94], [0.55, '#ffdfae', 0.52], [1, '#ffd29a', 0]]) + st('il1', [[0, '#fff1da', 1], [0.25, '#ffdfae', 0.9], [0.6, '#ffc07a', 0.42], [1, '#ffb066', 0]]) + st('il2', [[0, '#f4f6ff', 1], [0.25, '#dfe5ff', 0.86], [0.6, '#b9c3f6', 0.4], [1, '#a9b5f2', 0]]) +
    '<clipPath id="hg-irc"><path d="' + inRand(r) + '"/></clipPath><filter id="hg-ibl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter><filter id="hg-ibk" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"/></filter>';
  if (win) { // Der Blick nach draußen behält seine Farben, Rahmen, Sprossen und Stücke vor dem Fenster nicht
    const B = r.w.map(inWb), ov = L.filter(o => { const b = inBox(o); return o.it.t !== 'r' && B.some(w => vpOv(b, w) > 0); });
    s += '<mask id="hg-imk" maskUnits="userSpaceOnUse" ' + inMF(1) + '>' + r.w.map((w, i) => { if (w.inn) return ''; const k = inWr(w), [gx, gy] = iVor(w.k, -9), g = Object.assign({}, k, {x: k.x + gx, y: k.y + gy}); return iMx(INTW[w.k], '<g clip-path="url(#hg-iw' + i + ')">' + gP(inArch(g, 6.4), '#fff') + inBars(g).map(b => gL(b[0], '#000', b[1])).join('') + '</g>'); }).join('') + (ov.length ? '<g filter="url(#hg-ibk)">' + ov.map(o => '<use href="#ip-' + (o.gh ? 'g' : o.i) + '"/>').join('') + '</g>' : '') + '<g class="ti-fk"></g></mask>';
  }
  s += '</defs>' + gR(-2200, -1500, 5200, 3700, {eve: '#e2cdd9', dusk: '#7a73aa', night: '#3f427d'}[q.k]) + '<g clip-path="url(#hg-irc)">' + gR(0, -200, 800, 700, amb); // draußen ist es dunkler als im Zimmer
  if (win && q.k !== 'eve') s += '<g filter="url(#hg-ibl)">' + iMx(INTF, gP(inSun(r, 0.34), q.k === 'night' ? '#a3abea' : '#b9a9dc', gO(0.8))) + '</g>'; // Mondlicht oder Dämmerung auf dem Boden
  // je Lampe ein Lichtkreis, dazu ein flacher auf dem Boden und auf dem Möbel darunter
  s += inLights(r, L, q).map(l => {
    const u = 'url(#hg-il' + l.a + ')', c = l.o && l.o.it.t, R = l.r * (c === 'w' ? 0.5 : l.z > 60 ? 0.95 : 0.8), T = c === 's' && l.o.z > 20 ? gE(l.x, l.t, l.r * 0.5, l.r * 0.275, u, gO(f * 0.8)) : '';
    return '<g class="in-li' + (l.a === 1 ? ' in-fl' : '') + '" data-l="' + inLid(l) + '">' + gE(l.x, l.y, l.r, l.r * 0.92, u, gO(f)) + gE(l.x, l.f, R, R * 0.55, u, gO(f * (c === 's' && l.o.z > 20 ? 0.45 : c === 'w' ? 0.5 : 0.8))) + T + '</g>';
  }).join('') + '</g>';
  return s + (win ? '<g mask="url(#hg-imk)">' + gR(...inMF(), '#fff') + '</g>' : '');
}
// Schein um die Lampen und die Sterne des Projektors, beides über allem
function inGlow(r, L, q) {
  const z = {eve: 0.3, dusk: 0.44, night: 0.52}[q.k]; let s = inLights(r, L, q).map(l => '<g class="in-li' + (l.a === 1 ? ' in-fl' : '') + '" data-l="' + inLid(l) + '">' + gC(l.x, l.y, l.r * 0.32, 'url(#hg-i' + (l.a === 2 ? 'mo' : l.a === 1 ? 'fi' : 'gl') + ')', gO(z)) + '</g>').join('');
  if (q.k !== 'eve' && L.some(o => o.it.id === 'stern' && inOn(o, q))) {
    const g = gRnd(77), h = Math.max(60, (r.h || INZ) - 34), st = (n, x, y) => [...Array(n)].map((_, i) => { const k = 2.4 + g() * 3.6; return gP(vStar(x(), y(), k, k * 0.4, i % 3 ? 4 : 5), i % 4 ? '#dfe5ff' : '#ffe9a8', gO((0.5 + g() * 0.5).toFixed(2)) + (i % 3 ? '' : ' class="in-tw" style="animation-delay:-' + (g() * 3.6).toFixed(1) + 's"')); }).join('');
    s += iMx(INTW[0], st(20, () => 8 + g() * (INL - 16), () => -20 - g() * h)) + iMx(INTW[1], st(17, () => -8 - g() * (INT - 16), () => -20 - g() * h)) + iMx(INTF, st(26, () => 8 + g() * (INL - 16), () => 8 + g() * (INT - 16)));
  }
  return s;
}
const inDein = r => (r.id === 'kueche' ? 'Deine ' : 'Dein ') + r.n;
function inLabel(r, L, q) {
  const c = {}; L.forEach(o => { if (!o.gh) c[o.it.n] = (c[o.it.n] || 0) + 1; });
  const a = Object.keys(c).map(n => n + (c[n] > 1 ? ' (' + c[n] + '-mal)' : ''));
  return inDein(r) + ' ' + {day: 'am Tag', eve: 'am Abend', dusk: 'zur Abschaltzeit', night: 'in der Nacht'}[q.k] + (a.length ? ': ' + listDe(a) : ', noch leer') + '.';
}
// Auf breiten Bildschirmen und im Vollbild liegt die Zimmerwahl im Bild, dort bleibt oben Platz dafür
const inMF = t => { const w = INS.w, h = Math.round(540 * w / 640), a = [400 - w / 2, 460 - h, w, h]; return t ? 'x="' + a[0] + '" y="' + a[1] + '" width="' + w + '" height="' + h + '"' : a; }; // Fläche der Lichtmaske
const inHoch = () => (ui.fs || matchMedia('(min-width:900px)').matches ? 580 : 536);
let inQ = null; // was gerade zu sehen ist: Zimmer r, Tageszeit q, Stücke L in der Reihenfolge des Bildes. Das Ziehen und die Karte brauchen es
function inStage() {
  const r = inNow(), k = gsK(), se = gsSea(), pv = inPrev(), q = {k, se, win: se === 'winter', lit: k === 'night' || k === 'dusk', st: inStat()}, was = [S.hm.w[r.id], S.hm.f[r.id]]; ui.hu = null; inMasAn(r); INS.h = Math.round(inHoch() * inMasF()); INS.w = Math.round(640 * inMasF());
  if (pv && pv.part) S.hm[pv.part][r.id] = pv.c[0]; // nur für die Vorschau, unten wieder zurück
  const wl = S.hm.w[r.id], E = inEnv(r), A = E.L.concat(inSmall(E)), gp = ui.igp;
  if (pv && pv.it && gp) {
    const it = pv.it, from = !ui.igm && !inBereit(it) && inWhere(it.id).find(room => room.id !== r.id);
    const source = from && inPl(from.id)[inLast(from.id, it.id)];
    const look = source ? [source[3], source[5], source[7], source[8]] : it.v && S.hm.kept?.[it.id]?.at(-1);
    const e = inEin(r, [it.id, gp.x, gp.y, look?.[0] || 0, gp.r || 0, look?.[1] || 0, gp.z || 0, look?.[2], look?.[3]]);
    A.push(Object.assign(it.t === 's' ? inKlein(r, e, -1, it, E.F) : inObj(r, e, -1, it), {gh: 1}));
  }
  // Zimmer und Landschaft bleiben stehen, solange sich nur die Möbel ändern
  const L = inReih(A), lk = JSON.stringify(['in', r.id, INS.h, grKey(), k, se, wl, S.hm.f[r.id], owns('win'), inNbKey(r, q.st)]), same = !!gsOld && gsOld.lk === lk, keep = c => '<i class="gs-keep" data-l="' + c + '"></i>', lay = (c, s) => '<svg class="gs-l ' + c + '" ' + inVB() + ' aria-hidden="true">' + s + '</svg>';
  gsLk = lk; inQ = {r, q, L};
  const land = same ? keep('in-vw') : inView(k, se), room = same ? keep('in-rm') : lay('in-rm', inDefs() + inShell(r, q)), vorn = same ? keep('in-vn') : lay('in-vn', inVorn(r, q)), bu = inBulb(L), on = k !== 'day' && !S.hm.u[r.id], bx = iX(INBU[0], INBU[1]), by = iY(...INBU);
  [S.hm.w[r.id], S.hm.f[r.id]] = was;
  const st = L.filter(o => !o.gh && ['herd', 'tee'].includes(o.it.id)).map(o => { if (o.it.id === 'tee') return [inSx(o) + (o.r & 1 ? 24 : -24), inSy(o) - 18, 0.6]; const a = iWo(o.r, 15, -13); return [iX(o.X + a[0], o.Y + a[1]), iY(o.X + a[0], o.Y + a[1], 112), 1]; }); // Dampf über Topf und Kanne
  let gr = ''; for (let x = 40; x < INL; x += 40) gr += 'M' + x + ' 0V' + INT; for (let y = 40; y < INT; y += 40) gr += 'M0 ' + y + 'H' + INL; // Raster beim Verschieben
  return '<div class="gsw inw" data-key="' + esc(lk) + '" data-k="' + k + '" data-se="' + se + '" style="--ih:' + INS.h + ';--iw:' + INS.w + '">' + land + '<div class="gs-sky" style="background:' + inBg(r, se) + '"></div>' + room +
    '<svg class="gs-l in-ob" ' + inVB() + ' role="img" aria-label="' + esc(inLabel(r, L, q)) + '" font-family="Figtree,system-ui,sans-serif">' + tiKlappen(r) + inDoors(r) + '<g class="ingrid">' + iMx(INTF, gL(gr, '#fff', 1.2, gO(0.5))) + tuBild(r) + '</g>' + L.map(o => inPiece(o, q)).join('') + grBild(r) + (bu ? '<g class="inbl" transform="translate(' + gn(bx) + ' ' + gn(by) + ')">' + iBulb(on) + '</g>' : '') + '</svg>' + vorn +
    (k === 'day' ? '' : lay('in-lm', inLight(r, L, q)) + lay('in-gw', inGlow(r, L, q))) +
    '<div class="gs-fx" aria-hidden="true">' + st.map(p => [0, 1, 2].map(i => '<i class="in-st" style="--x:' + gn(p[0]) + ';--y:' + gn(p[1]) + ';--g:' + p[2] + ';animation-delay:-' + (i * 1.1).toFixed(1) + 's"></i>').join('')).join('') + '</div>' +
    '<div class="inbg" data-act="inbg"></div><div class="gspins">' + (bu && k !== 'day' ? '<button type="button" class="inbu" data-act="inbulb" aria-pressed="' + on + '" style="--x:' + gn(bx) + ';--y:' + gn(by - 8) + '" aria-label="Glühbirne" title="Glühbirne ' + (on ? 'aus' : 'an') + '"></button>' : '') + L.map(o => o.gh ? inPreviewBtn(o) : inBtn(o)).join('') + inDl(r) + grPlus(r) + '</div></div>';
}
// Knopf über jedem Stück für Tastatur und Vorleser, von hinten nach vorn. Mit Maus und Finger zählt, was gezeichnet ist (inAt)
const inBv = o => { const b = inBox(o); return '--x:' + gn((b[0] + b[2]) / 2) + ';--y:' + gn((b[1] + b[3]) / 2) + ';--w:' + gn(b[2] - b[0]) + ';--h:' + gn(b[3] - b[1]); };
const inWo = o => o.w + (o.it.t === 'w' ? (t => (t < 0.34 ? ', hinten' : t > 0.66 ? ', vorn' : ', in der Mitte'))(o.p / (o.r ? INT : INL)) : '');
const inPreviewBtn = o => '<button type="button" class="inp sel preview" data-act="inpreview" data-i="-1" style="' + inBv(o) + '" aria-label="' + esc(o.it.n) + ' als Vorschau. Ziehen oder mit Pfeiltasten verschieben.' + (inDreh(o.it) > 1 ? ' R dreht.' : '') + '"></button>';
const inBtn = o => '<button type="button" class="inp' + (ui.ip === o.i ? ' sel' : '') + (inSx(o) < 170 ? ' l' : inSx(o) > 630 ? ' r' : '') + (inBox(o)[1] < -36 ? ' b' : '') + '" data-act="inpick" data-i="' + o.i + '" aria-pressed="' + (ui.ip === o.i) + '" style="' + inBv(o) + '" aria-label="' + esc(o.it.n) + ', ' + inWo(o) + '. Pfeiltasten verschieben, ' + (inDreh(o.it) > 1 && o.it.t !== 'w' ? 'R dreht, ' : '') + 'Entfernen räumt weg."><span aria-hidden="true">' + esc(o.it.n) + '</span></button>';
// Türen (siehe INTU): in den Wänden und als Lücken in den offenen Seiten. Dieselben Wege gibt es als Knöpfe über dem Bild
const inDk = r => inTu(r).map(t => t.k); // Seiten mit Tür
const inDoors = r => inTu(r).map(({k, p}, i) => { const w = INDO.w / 2 + 6, H = inDh(r) + 7, a = -40, z = INWD + 34; return gP(k === 2 ? iPo([p - w, INT + a, 0], [p + w, INT + a, 0], [p + w, INT + z, 0], [p - w, INT + z, 0]) : k === 3 ? iPo([INL + a, p - w, 0], [INL + z, p - w, 0], [INL + z, p + w, 0], [INL + a, p + w, 0]) : iPo(...[[p - w, 0], [p + w, 0], [p + w, H], [p - w, H]].map(q => (k ? [0, q[0], q[1]] : [q[0], 0, q[1]]))), '#fff', ' class="indr" data-k="' + i + '"'); }).join('');
const inDl = r => inTu(r).map(({k, p, zu, tr}, i) => { const n = INR[zu], z = inDh(r) * 0.6, x = [p, 0, p, INL][k], y = [0, p, INT, p][k]; return '<span class="indl" data-k="' + i + '" aria-hidden="true" style="--x:' + gn(iX(x, y)) + ';--y:' + gn(iY(x, y, k > 1 ? 0 : z)) + '">' + (!n ? 'Nach draußen' : !tr ? cap1(n.z) : (n.up ? 'Treppe hoch ' : 'Treppe runter ') + n.z) + '</span>'; }).join('');
const inDoorAt = (x, y) => { const e = document.elementsFromPoint(x, y).map(k => k.closest && k.closest('.in-ob .ip:not(.gh),.in-ob .indr')).find(Boolean); return e && e.classList.contains('indr') ? +e.dataset.k : -1; };
function inDoorGo(i) { const t = inTu(inNow())[i]; if (t && t.zu) inGo(t.zu); else inOut(); }
// --- Auswahl und Vorschau. ui.ip: gewähltes Stück im Zimmer, ui.ig: Vorschau eines Stücks oder einer Farbe wie w-streif, ui.igp: ihr Platz {x, y, r, z}
const inIc = {
  door: LI('<path d="M13 4h3a2 2 0 0 1 2 2v14M2 20h3M13 20h9M10 12v.01M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z"/>'), out: LI('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
  rot: LI('<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>'), wall: LI('<path d="M12 3v18M8 8l-4 4 4 4M16 8l4 4-4 4"/>'), lit: LI('<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4"/>'),
  plan: LI('<rect x="3" y="3" width="18" height="18" rx="1.5"/><path d="M12 3v5M12 12v9M3 13h5M12 13h9"/>'), zin: LI('<circle cx="11" cy="11" r="7.5"/><path d="m21 21-4.6-4.6M11 8v6M8 11h6"/>'), zout: LI('<circle cx="11" cy="11" r="7.5"/><path d="m21 21-4.6-4.6M8 11h6"/>'),
  box: LI('<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/>'), sofa: LI('<path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0zM4 18v2M20 18v2M12 4v9"/>'),
  deko: LI('<path d="M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1"/><circle cx="12" cy="8" r="2"/><path d="M12 10v12M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5ZM12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z"/>'), wand: LI('<rect width="16" height="6" x="2" y="2" rx="2"/><path d="M10 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect width="4" height="6" x="8" y="16" rx="1"/>')
};
const INTAB = [['moebel', 'Möbel', 'Möbel', inIc.sofa], ['vz', 'Inventar', 'Dein Inventar', inIc.box], ['deko', 'Deko', 'Deko und Teppiche', inIc.deko], ['licht', 'Licht', 'Lampen und Kerzen', inIc.lit], ['wand', 'Wände', 'Wände und Boden', inIc.wand], ['nacht', 'Nacht', 'Nachtschätze fürs Haus', GTAB.find(t => t[0] === 'nacht')[3]]];
const inTabs = () => INTAB.filter(t => t[0] !== 'vz' || vzOwn().length || Object.keys(S.hm.own).length), inItems = t => INI.filter(it => it.g === t && (!it.gift || inOwn(it.id)));
const inTab = () => (inTabs().some(t => t[0] === ui.it) ? ui.it : (ui.it = 'moebel'));
function inPrev() {
  const v = ui.ig || '', it = v && inIt(v); if (it) return {it};
  const m = /^([wf])-([a-z]+)$/.exec(v), c = m && (m[1] === 'w' ? INWALL : INFLOOR).find(k => k[0] === m[2]); return c ? {part: m[1], c} : null;
}
const inHas = (p, c, r) => p + '-' + c in S.hm.b || (p === 'w' ? r.wall : r.floor) === c;
const inWhere = id => INROOM.filter(r => inPl(r.id).some(e => e[0] === id));
const inLast = (r, id) => inPl(r).map(e => e[0]).lastIndexOf(id);
function inClear() { ui.ip = -1; ui.ig = ''; ui.igr = ''; ui.igp = null; ui.igm = 0; }
const inFoc = s => { const e = document.querySelector(s); if (e) e.focus({preventScroll: true}); return e; };
