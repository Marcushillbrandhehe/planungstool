// Bäume rund um die Karte: Auf einer größeren Karte rücken sie an den Rand, und es werden mehr
function stBaum(M) {
  if (M === 1200) return STBAUM.slice(); const f = v => (v > 1200 ? v - 1200 + M : v < 0 ? v : v * M / 1200), L = [], n = Math.max(1, Math.round(M / 1200)); STBAUM.forEach(([x, y, z, a], i) => { for (let k = 0; k < n; k++) { const d = k * M / n + k * 37 % 90, innen = v => v >= 0 && v <= 1200, X = innen(x) ? (f(x) / n + d) % M : f(x), Y = innen(y) ? (f(y) / n + d) % M : f(y); if (k && !innen(x) && !innen(y)) continue; if (X > M && (Math.abs(Y - STAUS * 100 - 50) < 110 || Math.abs(Y - stGlY() * 100 - 50) < 80)) continue; L.push([X, Y, z, (i + k) % 2 ? a : a ? 0 : k % 2]); } }); return L;
}
function stBoden(q) {
  const K = stKit(q, 0), M = STN * 100, g = q.c; let s = '', a = '', r = gRnd(31);
  s += gP(stRe(-3000, M + 3800, M + 70, M + 500), mix(g.g2, q.win ? '#d5e0ea' : '#e3cf7a', 0.24)) + gP(stRe(M + 70, M + 520, 200, 660), mix(g.g2, q.win ? '#d5e0ea' : '#e3cf7a', 0.2)) + gP(stRe(-560, -120, 250, 900), mix(g.g2, q.win ? '#ffffff' : '#6fa356', 0.3));
  for (let i = 0; i < 130 * STN / 12; i++) { const x = -500 + r() * (M + 1100), y = -500 + r() * (M + 1100); if (x > -30 && x < M + 30 && y > -30 && y < M + 30) continue; const X = stX(x, y), Y = stY(x, y); a += 'M' + gn(X) + ' ' + gn(Y) + 'l-1.4-3M' + gn(X + 1.6) + ' ' + gn(Y) + 'v-3.8M' + gn(X + 3.2) + ' ' + gn(Y) + 'l1.4-3'; }
  s += gL(a, mix(g.g2, q.win ? '#8fa9bd' : '#3f7a3c', 0.45), 0.8, gO(0.7));
  s += gP(stRe(-10, M + 10, -10, M + 10), mix(g.g2, q.win ? '#9fb4c6' : '#4d7a3f', 0.2)) + gP(stRe(0, M, 0, M), g.gr) + boWiese(q);
  // Landstraße, die von rechts unten in den Ort führt
  const Y = STAUS * 100, as = q.win ? '#7d8794' : '#7c8492'; s += gP(stRe(M, M + 2000, Y + 14, Y + 86), q.win ? '#eef2f6' : '#d9d6cc') + gP(stRe(M, M + 2000, Y + 20, Y + 80), as); let l = ''; for (let x = M + 10; x < M + 1400; x += 50) l += 'M' + sP(x, Y + 50) + 'L' + sP(x + 22, Y + 50); s += gL(l, '#f7f8fa', 1.1, gO(0.9)) + glAussen(q);
  s += stBaum(M).filter(([x,y])=>y>=0 || x<0).sort((u, v) => u[0] + u[1] - v[0] - v[1]).map(t => (t[3] ? K.fir : K.tree)(t[0], t[1], t[2] * 1.25)).join('');
  return gsTint(s, q.k);
}
// --- Alles, was auf der Karte steht, von hinten nach vorn, dazu Laternen an den Straßen
let stQ = null;
const stMein = () => ({eig: voEig() ? voVer() : 0, own: S.plot.own, wall: S.plot.wall, roof: S.plot.roof, st: S.plot.st, gw: S.plot.gr, ho: S.plot.ho, mh: S.plot.mh, vz: vzShown(), vp: S.vz.p});
const stP = e => { const nb = e[0] === 'hof' ? null : stNb(e[0].slice(3)); return nb ? {own: Object.fromEntries(nb.own.map(k => [k, 1])), wall: nb.wall, roof: nb.roof, vz: nb.vz, vp: nb.vp} : stMein(); };
// --- Feuerwerk: Was über einem Grundstück läuft oder wartet, steigt auch hier darüber auf. Die Minute ist dieselbe wie im Bild von vorn
const stFwL = () => stBoard().p.filter(e => stIt(e[0]).hof && (e[0] === 'hof' ? fwMe() : fwNb(stNb(e[0].slice(3)) || {}))).map(e => ({e, id: e[0] === 'hof' ? 'me' : e[0].slice(3)}));
const stFwNb = () => cityResidents().some(n => stBoard().p.some(e => e[0] === 'nb:' + n.id) && fwNb(n));
const STFW = {w: 1240, h: 960, b: 600, z: 0.34}; // Ausschnitt um das Haus in Einheiten des Bildes von vorn, b unterer Rand, z Maßstab auf der Karte
function stFwBild() {
  return stFwL().map(o => {
    const [w, h] = stWh(stIt(o.e[0]), o.e[3]), X = (o.e[1] + w / 2) * 100, Y = (o.e[2] + h / 2) * 100, c = 'stfc-' + (o.id === 'me' ? 'me' : 'n' + cityResidents().findIndex(n => n.id === o.id)), alt = gsOld && [...gsOld.w.querySelectorAll('canvas.' + c)].some(v => v.dataset.f === o.id);
    return '<div class="stfw" style="--x:' + gn(STO[0] + stX(X, Y)) + ';--y:' + gn(STO[1] + stY(X, Y) + (STFW.b - 344) * STFW.z - 8) + ';--w:' + gn(STFW.w * STFW.z) + ';--h:' + gn(STFW.h * STFW.z) + '"><i class="fwg" aria-hidden="true"></i>' + (alt ? '<i class="gs-keep" data-l="' + c + '"></i>' : fwCv(o.id).replace('class="fwc"', 'class="fwc ' + c + '" data-st="1"')) + '</div>';
  }).join('');
}
function stFwBar() { const l = stFwL(); if (!l.length) return ''; if (l.some(o => o.id === 'me')) return fwBar(); const nb = stNb(l[0].id); return fwPill(nb.id, esc(nb.n) + ' hat das Tagesziel geschafft!'); }
// Das Grundstück von vorn, klein in der Karte
const stFoto = e => { const nb = e[0] === 'hof' ? null : stNb(e[0].slice(3)); return '<div class="stfoto">' + gsShareK(gsK(), 'nbw-') + scene(stP(e), 'stp', nb ? nb.n : undefined, e) + '</div>'; };
const stFuss = (it, x, y, r) => { const [w, h] = stWh(it, r); return [x * 100, y * 100, w * 100, h * 100]; };
const stTf = (it, x, y, r) => { const [w, h] = stWh(it, r); return 'translate(' + gn(stX(x * 100, y * 100)) + ' ' + gn(stY(x * 100, y * 100)) + ')'; };
const stTitel = id => (id === 'hof' ? 'Dein Grundstück' : /^nb:/.test(id) ? 'Grundstück von ' + ((stNb(id.slice(3)) || {}).n || '?') : STM[id].n);
function stObj(q, skip) {
  const L = stBoard().p.map((e, i) => { const it = stIt(e[0]), f = stFuss(it, e[1], e[2], e[3]); return {i, e, it, q: [f[0] + 1, f[0] + f[2] - 1, f[1] + 1, f[1] + f[3] - 1, 0, stZ(e[0], stLv(e))]}; }).filter(o => o.i !== skip);
  for (let y = 0; y < STN; y++) for (let x = 0; x < STN; x++) { const r = stRd(stAt(x, y)); if ((r !== 's' && r !== 'f') || (x + y) % 2 || stGleis(stAt(x, y)) || brAt(x, y) || stU(x, y) === 'h') continue; const m = stLang(stMask(x, y, r)), p = m[0] && !m[1] ? [50, 12] : m[1] && !m[0] ? [12, 50] : [10, 10], a = x * 100 + p[0], b = y * 100 + p[1]; L.push({la: 1, i: -1, q: [a - 2, a + 2, b - 2, b + 2, 0, 38], x: a, y: b}); }
  stDemo().forEach(p => L.push({de: p[2], i: -1, q: [p[0] - 14, p[0] + 14, p[1] - 8, p[1] + 8, 0, 30], x: p[0], y: p[1]}));
  Object.entries(stBoard().t).forEach(([k, c]) => { if (!stGleis(c)) return; const [x, y] = k.split(',').map(Number); glOffen(x, y).filter(i => i > 1).forEach(i => { const X = x * 100 + 50 + STDI[i][0] * 44, Y = y * 100 + 50 + STDI[i][1] * 44; L.push({pb: [x, y, i], i: -1, q: [X - (i === 2 ? 4 : 12), X + (i === 2 ? 4 : 12), Y - (i === 2 ? 12 : 4), Y + (i === 2 ? 12 : 4), 0, 16]}); }); });
  boGruen(skip).forEach(g => L.push({gh: g.f, i: -1, q: g.q}));
  const oc = stOcc(stBoard().p); Object.entries(stBoard().u || {}).forEach(([k, v]) => { const i = oc[k]; if (v !== 'h' || (i && i - 1 !== skip)) return; const [x, y] = k.split(',').map(Number); L.push({uh: [x, y], i: -1, q: [x * 100 + 1, x * 100 + 99, y * 100 + 1, y * 100 + 99, 0, 92]}); });
  (stBoard().b || []).forEach((b, nr) => L.push({br: b, nr, i: -1, q: [b[1] * 100 + 1, (b[1] + (b[3] ? 1 : b[4])) * 100 - 1, b[2] * 100 + 1, (b[2] + (b[3] ? b[4] : 1)) * 100 - 1, 0, 50]}));
  Object.entries(stBoard().t).forEach(([k, c]) => { if (!stGleis(c) || !stRd(c)) return; const [x, y] = k.split(',').map(Number), ax = buAchse(x, y); [[24, 12, 62], [76, 38, 88]].forEach(([u, v, w], n) => { const a = ax ? [x * 100 + v, x * 100 + w, y * 100 + u - 2, y * 100 + u + 2] : [x * 100 + u - 2, x * 100 + u + 2, y * 100 + v, y * 100 + w]; L.push({bu: [x, y], hi: !n, i: -1, q: [...a, 0, 30]}); }); });
  return iSort(L);
}
function stObjT(L, q) { const K = stKit(q, 0); return L.map(o => (o.gh ? gsTint(o.gh(K), q.k) : o.pb ? gsTint(glPrell(K, ...o.pb), q.k) : o.uh ? gsTint(uhBild(K, ...o.uh), q.k) : o.br ? gsTint(brBild(K, o.br, o.nr), q.k) : o.bu ? gsTint(buBild(K, ...o.bu, o.hi), q.k) : o.de ? gsTint(stMenge(K, o.x, o.y, o.de), q.k) : o.la ? gsTint(K.lamp(o.x, o.y, 14), q.k) : '<g class="sto" data-i="' + o.i + '" transform="' + stTf(o.it, o.e[1], o.e[2], o.e[3]) + '">' + ((o.e[0] === 'ubahn' && ubKarte(q, o.e)) || (o.e[0] === 'bahn' && bhKarte(q, o.e)) || stDraw(o.e[0], q, o.e[3], o.e[4], o.it.hof ? stP(o.e) : null, stLv(o.e))) + '</g>')); }
const stEb = (T, eb) => { let s = '', c = '', n = 0; T = T.reduce((a, t) => { const u = / class="(?:ubg|brg|bue)"/.test(t); if (u && a.u) a[a.length - 1] += t; else a.push(t); a.u = u; return a; }, []); T.forEach(t => { if (/ class="(?:lbg|stang|klh|kileb)"/.test(t) || (/ class="(?:ubg|brg|bue)"/.test(t) && n++ < 12)) { s += (c ? eb(c) : '') + eb(t); c = ''; } else c += t; }); return s + (c ? eb(c) : ''); };
function stLabel(q) {
  const z = stStand(), l = {}; stBoard().p.forEach(e => { if (!stIt(e[0]).hof) l[e[0]] = (l[e[0]] || 0) + 1; }); const g = Object.entries(l).map(([k, v]) => (v > 1 ? v + ' mal ' : '') + STM[k].n), w = [...STWEG, ...STBR, ...STUB].filter(stCnt).map(k => STM[k].n + ' ' + stCnt(k) + (stCnt(k) === 1 ? ' Feld' : ' Felder')), nb = stBoard().p.filter(e => /^nb:/.test(e[0])).map(e => stTitel(e[0]));
  return stBoard().n + ' von schräg oben, ' + SEAN[q.se] + (q.lit ? ' in der Nacht' : '') + ', ' + tsd(z.e) + ' Einwohner. Zufriedenheit ' + stMood().v + ' Prozent, Populismus ' + stPop() + ' Prozent. ' + listDe(['dein Grundstück', ...nb, ...g, ...w]) + '.';
}
// --- Auswahl. ui.sb: Weg, der gerade gelegt wird, oder x zum Wegräumen. ui.sp: gewähltes Bauwerk, ui.sq: gewähltes Wegfeld,
// ui.sl: gesperrtes Bauwerk aus dem Shop, ui.sg: Vorschau {id, x, y, r, c, i Nummer beim Versetzen}, ui.sc: Feld für die Tastatur
function stClear() { ui.sb = ui.sl = ''; ui.sp = -1; ui.sq = ''; ui.sg = null; }
const STTAB = [['weg', 'Wege', 'Straßen, Wege und Kanäle', LI('<path d="M4 21 8 3M20 21 16 3M12 4v3M12 11v3M12 18v3"/>')], ['wohnen', 'Wohnen', 'Häuser zum Wohnen', LI('<path d="M3 21V9l5-4 5 4v12M13 21V3h8v18M3 21h18M7 12h2M7 16h2M17 7h.01M17 11h.01M17 15h.01"/>')], ['gruen', 'Grün', 'Parks und Plätze', LI('<path d="M12 22v-7M12 15c-4 0-7-2.4-7-5.700C5 5.5 8.5 2 12 2s7 3.5 7 7.300c0 3.3-3 5.7-7 5.700ZM12 11l3-2.500M12 13.5 9.5 11"/>')], ['stadt', 'Stadt', 'Einrichtungen für die Stadt', LI('<path d="M3 21h18M5 21V10M19 21V10M9.5 21V10M14.5 21V10M3 10l9-6 9 6Z"/>')], ['nacht', 'Nacht', 'Nachtleben für Freundschafts-Nachttaler', GTAB.find(t => t[0] === 'nacht')[3]], ['tech', 'Technik', 'Erfindungen aus Schule und Universität', LI('<path d="M9 18h6M10 21.500h4M8.500 15A7 7 0 1 1 15.500 15c-.6.5-1 1.200-1 2h-5c0-.8-.4-1.500-1-2Z"/>')]];
const stTab = () => (STTAB.some(t => t[0] === ui.sk) ? ui.sk : (ui.sk = 'weg'));
const stFoc = () => { const p = document.getElementById('stpad'); if (p) p.focus({preventScroll: true}); };
const stSag = t => { const e = document.getElementById('stlive'); if (e) e.textContent = t; };
const stOkG = g => !!g && stPasst(stIt(g.id), g.x, g.y, g.r, stBoard().t, stOcc(stBoard().p, g.i));
function stStage() {
  const k = gsK(), se = gsSea(), q = stQ0(k, se), g = ui.sg, skip = g && g.i != null ? g.i : -1, plots = [stMein(), cityResidents().map(n => [n.id, n.own, n.wall, n.roof, n.vz, n.vp])];
  const ort = stBoard().p.filter((e, i) => i !== skip).map(e => e.slice(0, 4)), k3 = JSON.stringify(['sr', k, se, stBoard().t, stBoard().b, stBoard().u, ort, STV, STO]), k1 = JSON.stringify(['st', k, se, stBoard().t, stBoard().b, boRampen(), portLevel(), portRank("pier"), portRank("ferry"), portOpen(), STV, STO]), k2 = JSON.stringify(['so', k, se, stBoard().p, skip, plots, stBoard().t, stBoard().u, stBoard().b, stBoard().sw, stBoard().n, STV, STO, stPop()]), old = gsOld && gsOld.lk ? gsOld.lk.split('\n') : [], s1 = old[0] === k1, s2 = old[1] === k2, s3 = old[2] === k3; gsLk = k1 + '\n' + k2 + '\n' + k3; ui.hu = null;
  const lay = (c, s, ex) => '<svg class="gs-l ' + c + '" ' + stVB() + ' ' + (ex || 'aria-hidden="true"') + '><g transform="translate(' + STO[0] + ' ' + STO[1] + ')">' + s + '</g></svg>', keep = c => '<i class="gs-keep" data-l="' + c + '"></i>', L = stObj(q, skip), nz = s1 && s3 ? null : stNetz(q, skip); stQ = {q, L};
  const lb = stBoard().p.map((e, i) => ({e, i, it: stIt(e[0])})).filter(o => o.it.hof && o.i !== skip).map(o => { const [w, h] = stWh(o.it, o.e[3]), X = (o.e[1] + w / 2) * 100, Y = (o.e[2] + h / 2) * 100; return '<span class="stlb' + (o.it.nb ? '' : ' me') + '" style="--x:' + gn(STO[0] + stX(X, Y)) + ';--y:' + gn(STO[1] + stY(X, Y, 98)) + '">' + (o.it.nb ? esc((stNb(o.it.nb) || {}).n) : 'Zuhause') + '</span>'; }).join('');
  return '<div class="gsw stw' + (ui.sb === 'u' ? ' unter' : '') + '" style="--vw:' + gn(STV[0]) + ';--vh:' + gn(STV[1]) + ';transform:' + stTrf(stK()) + '" data-key="stadt' + k + se + '" data-k="' + k + '" data-se="' + se + '"><div class="gs-sky" style="background:' + gsTint(q.c.g2, k) + '"></div>' + (s1 ? keep('st-bd') : lay('st-bd', stDefs() + stBoden(q) + portLayer(q) + nz[0])) + lay('st-bo', '') + (s3 ? keep('st-rd') : lay('st-rd', nz[1])) + lay('st-tr', '') + lay('st-sl', stMark()) +
    (s2 ? keep('st-ob') : '<div class="gs-l st-ob" role="img" aria-label="' + esc(stLabel(q)) + '">' + stEb([...stObjT(L, q), '<g transform="translate(' + gn(stX(STN * 100 + 26, STAUS * 100 + 160) - 26) + ' ' + gn(stY(STN * 100 + 26, STAUS * 100 + 160) - 40) + ') scale(.37)">' + stSchild(k, q.win) + '</g>'], t => lay('st-oe', t)) + '</div>') + lay('st-pv', stGeist(q)) + lay('st-lu', '') + lay('st-airmail',stFlights(skip)) + stFwBild() + '<div class="stlbs" style="--ik:' + stIk() + '" aria-hidden="true">' + lb + '</div>' +
    erPins(skip) + paPin(skip) + '<div class="stpad' + (ui.sb || g ? ' tool' : '') + '" id="stpad" tabindex="0" role="application" aria-roledescription="Stadtkarte" aria-label="Karte von ' + esc(stBoard().n) + '. Mit den Pfeiltasten wählst du ein Feld, mit der Eingabetaste baust oder wählst du aus."></div><p class="vh" id="stlive" aria-live="polite"></p>' + stOkB() + '</div>';
}
// Fläche unter Auswahl und Vorschau, Raster beim Bauen, Feld der Tastatur
function stMark() {
  let s = uPlan() ? uLinien() : ''; const g = ui.sg, rec = (x, y, w, h, c, o) => gP(stRe(x * 100 + 2, (x + w) * 100 - 2, y * 100 + 2, (y + h) * 100 - 2), c, ' fill-opacity="' + (o || 0.36) + '" stroke="' + c + '" stroke-width="2" stroke-linejoin="round"');
  if (ui.sb || g) { let d = ''; for (let i = 0; i <= STN; i++) d += 'M' + sP(i * 100, 0) + 'L' + sP(i * 100, STN * 100) + 'M' + sP(0, i * 100) + 'L' + sP(STN * 100, i * 100); s += gL(d, '#ffffff', 0.7, gO(0.55)); }
  if (g) { const [w, h] = stWh(stIt(g.id), g.r); s += rec(g.x, g.y, w, h, stOkG(g) ? '#1c9a50' : '#d8372b', 0.45); }
  const e = stBoard().p[ui.sp]; if (e) { const [w, h] = stWh(stIt(e[0]), e[3]); s += rec(e[1], e[2], w, h, '#1c9a50', 0.6); }
  if (ui.sq) { const [x, y] = ui.sq.split(',').map(Number); s += rec(x, y, 1, 1, '#1c9a50', 0.4); }
  if (ui.sc && ui.sck) s += gP(stRe(ui.sc[0] * 100 + 5, ui.sc[0] * 100 + 95, ui.sc[1] * 100 + 5, ui.sc[1] * 100 + 95), 'none', ' stroke="#141a2e" stroke-width="2.6"') + gP(stRe(ui.sc[0] * 100 + 11, ui.sc[0] * 100 + 89, ui.sc[1] * 100 + 11, ui.sc[1] * 100 + 89), 'none', ' stroke="#fff" stroke-width="1.2"');
  return s;
}
const stGeist = q => { const g = ui.sg; if (!g) return ''; const it = stIt(g.id); return '<g id="stgh" class="stgh' + (stOkG(g) ? '' : ' no') + '" transform="' + stTf(it, g.x, g.y, g.r) + '">' + stDraw(g.id, q, g.r, g.c, it.hof ? stP([g.id]) : null, stGl(g)) + '</g>'; };
const stLay = c => document.querySelector('#gsstage .gsw:not(.gsold) .' + c + ' > g');
const stOkB = () => { const g = ui.sg; if (!ui.fs || !g) return ''; const [w, h] = stWh(stIt(g.id), g.r), X = (g.x + w) * 100, Y = (g.y + h) * 100, ok = stOkG(g), f = stFrei(g.id) > 0 || g.i != null, geld = f || (stBalance(stIt(g.id)) >= stIt(g.id).p && stOwn(g.id) < STMAX); return '<div class="stok" style="--ik:' + stIk() + ';--x:' + gn(STO[0] + stX(X, Y)) + ';--y:' + gn(STO[1] + stY(X, Y)) + '"><button type="button" class="nein" data-act="c-off" aria-label="Abbrechen">' + XI + '</button><button type="button" class="ja" data-act="c-build" aria-label="Hier hinstellen"' + (ok && geld ? '' : ' disabled') + '>' + LI('<path d="m5 12.5 4.5 4.5L19 7.5"/>') + '</button></div>'; };
function stNeu() { const o = document.querySelector('#gsstage .stok'); if (o) o.outerHTML = stOkB(); const a = stLay('st-sl'), b = stLay('st-pv'); if (a) a.innerHTML = stMark(); if (b) b.innerHTML = stGeist(stQ.q); } // nur die Vorschau neu
// --- Linie für Wege: erst in die Richtung, in die es weiter ist, dann um die Ecke
function stLinie(a, b) { const l = [], dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]), xf = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]); let [x, y] = a; l.push([x, y]); const gx = () => { while (x !== b[0]) { x += dx; l.push([x, y]); } }, gy = () => { while (y !== b[1]) { y += dy; l.push([x, y]); } }; if (xf) { gx(); gy(); } else { gy(); gx(); } return l; }
function stLinSvg(tool, l) { // Vorschau der Linie: grün gebaut, rot fehlt Geld oder Platz
  const p = stPlan(tool, l), ok = p.f; l = [...l, ...Object.keys(ok).filter(k => !l.some(q => q.join() === k)).map(k => k.split(',').map(Number))]; const col = tool === 'x' ? '#d97706' : '#1c9a50'; let a = '', b = '', c = ''; l.forEach(([x, y]) => { const r = stRe(x * 100 + 3, x * 100 + 97, y * 100 + 3, y * 100 + 97), k = x + ',' + y; if (ok[k]) a += r; else if (tool !== 'x' && stBoard().t[k] && !stOcc(stBoard().p)[k]) c += r; else b += r; });
  return [gP(a, col, ' fill-opacity=".5" stroke="' + col + '" stroke-width="1.6"') + gP(c, '#ffffff', ' fill-opacity=".25"') + (tool === 'x' ? gP(b, '#ffffff', ' fill-opacity=".2"') : gP(b, '#d8372b', ' fill-opacity=".45"')), p];
}
const stBelegt = (t, p) => (STBR.includes(t) ? (p.lang ? 'Eine Brücke ist höchstens ' + BRMAX + ' Felder lang.' : 'Hier passt keine Brücke. Sie braucht an beiden Enden ein freies Feld oder eine Straße und darf über Straßen, Gleise und Kanäle nur quer führen, nicht über Häuser.') : t === 'h' ? 'Hier geht es nicht. Stützen brauchen ein Feld ohne Haus und ohne Brücke, die Rampe ein ganz freies Feld.' : t === 'u' ? 'Hier geht es nicht. Die Rampe daneben braucht ein ganz freies Feld.' : t === 'g' ? 'Hier geht es nicht. Gleise brauchen ein freies Feld und kreuzen Straßen nur gerade und quer.' : 'Hier steht schon etwas. Wege brauchen ein freies Feld, Gleise kreuzen sie nur gerade und quer.');
const stFeld = n => n + (n === 1 ? ' Feld' : ' Felder');
function stBauWeg(tool, l) {
  if(cityShared())return citySend('road',tool,l);
  const p = stPlan(tool, l), it = STM[tool]; if (!p.ch.length) { if (p.weg) toast(stOwn(tool) >= STTMAX ? 'Mehr Felder passen nicht auf die Karte.' : 'Dir fehlen noch ' + tsd(it.p - stBalance()) + ' Freundschaftstaler für ein Feld.'); else if (p.kurz) toast('Zieh die Brücke mindestens drei Felder lang.'); else if (p.hart) toast(stBelegt(tool, p)); stNeu(); return; }
  const fuhr = swGeht(); stSchreib(p.ch); const w = it ? it.n + ', ' + stFeld(p.kauf) : '';
  if (p.kauf) { stBoard().own[tool] = stOwn(tool) + p.kauf; stBook(-p.preis, w); }
  ui.fso = false; save(); render(); stFoc();
  const neu = p.ch.filter(c => !c[3] && stKa(c[2]) && stRd(c[2]) && !(stKa(c[1]) && stRd(c[1]))).length, t = tool === 'x' ? stFeld(p.n) + ' weggeräumt, alles liegt im Bauhof.' : it.n + ': ' + stFeld(p.n) + ' gebaut' + (p.kauf ? ' für ' + tsd(p.preis) + ' Freundschaftstaler' : ' aus dem Bauhof') + '.' + (neu ? (neu === 1 ? ' Eine Brücke ist' : ' ' + neu + ' Brücken sind') + ' dabei.' : '') + (p.weg ? ' Für ' + (p.weg === 1 ? 'ein weiteres Feld' : p.weg + ' weitere') + ' reichen die Freundschaftstaler nicht.' : '') + (!fuhr && swGeht() ? ' Zwei Stationen sind verbunden, die ' + (stBoard().sw ? 'Schwebebahn' : 'U-Bahn') + ' fährt!' : ''); stSag(t);
  toast(t, 'Rückgängig', () => {
    if ((it && stOwn(tool) < p.kauf) || !stZurueck(p.ch)) return; stSchreib(p.ch, true); if (p.kauf) { stBoard().own[tool] -= p.kauf; if (stBoard().own[tool] < 1) delete stBoard().own[tool]; stRefund(p.preis, w); } save(); render();
  });
}
// --- Bauwerke: Kachel antippen, Platz suchen, bauen
const stMitte = () => { const V = stVw(), a = V && V.p.scrollWidth > V.p.clientWidth + 1 ? stFl((V.p.scrollLeft + V.p.clientWidth / 2 - V.W / 2) / V.u + STV[0] / 2, (V.p.scrollTop + V.p.clientHeight / 2 - V.H / 2) / V.u + STV[1] / 2) : null, h = stBoard().p.find(e => e[0] === 'hof'); return a ? [a[0] / 100, a[1] / 100] : [h[1] + 1, h[2] + 2]; };
const stEng = () => { const V = stVw(); return !!V && V.u * 64 < 44 && !ui.fs; }; // Felder zu klein für den Finger
function stTile(id) {
  const it = STM[id]; if (id === 'x' || (it && it.t)) { const on = ui.sb === id; stClear(); if (!on) { ui.sb = id; if (stEng()) ui.sz = true; } render(); inFoc('.gstiles [data-it="' + id + '"]'); return; }
  if (!it) return; if (paZu(id)) { const an = ui.sl === id; stClear(); if (!an) ui.sl = id; render(); inFoc('.gstiles [data-it="' + id + '"]'); return; }
  if (id === 'rat' && stFrei(id) < 1) { const i = stBoard().p.indexOf(paE()), an = ui.sp === i; stClear(); if (!an) { ui.sp = i; ui.szf = 1; } render(); inFoc('.gstiles [data-it=rat]'); return; }
  if (it.te != null && stFrei(id) < 1) { const i = stBoard().p.findIndex(e => e[0] === id), an = ui.sp === i; stClear(); if (!an) ui.sp = i; render(); inFoc('.gstiles [data-it="' + id + '"]'); return; }
  if (ui.sg && ui.sg.id === id && ui.sg.i == null) { stClear(); render(); inFoc('.gstiles [data-it="' + id + '"]'); return; }
  const m = stMitte(), q = stPlatz(it, m[0], m[1], stBoard().t, stOcc(stBoard().p)); stClear(); if (!q) { render(); toast('Für ' + it.a + ' ist kein Platz mehr frei. Räum etwas weg' + (STN < stLimit() ? ' oder kauf unter „Wege“ mehr Fläche.' : '.')); return; }
  ui.sg = {id, x: q.x, y: q.y, r: it.ro === 4 ? (stCnt(id) * 3) % 4 : q.r, c: it.c ? stCnt(id) % STC[it.c].length : 0}; if (stEng()) ui.sz = true; ui.szf = 1; render(); inFoc('.gstiles [data-it="' + id + '"]');
}
function stBuild() {
  const g = ui.sg; if (!g) return; const it = stIt(g.id); if (!stOkG(g)) { toast('Hier passt es nicht hin. Such dir ein freies Feld.'); return; }
  if(cityShared()){
    const entry=g.i!=null?stBoard().p[g.i]:null;
    if(g.i!=null && (!entry || entry[0]!==g.id || it.nb))return;
    return citySend(entry?'move':'build',entry||g.id,g.x,g.y,g.r,g.c);
  }
  if (g.i != null) { const e = stBoard().p[g.i], a = e.slice(); e[1] = g.x; e[2] = g.y; e[3] = g.r; e[4] = g.c; ui.sg = null; ui.sp = stBoard().p.indexOf(e); save(); render(); stFoc(); if (a.join() !== e.join()) toast(stTitel(e[0]) + (it.pl ? ' stehen' : ' steht') + ' jetzt hier.', 'Rückgängig', () => { const i = stBoard().p.indexOf(e); if (i < 0 || !stPasst(it, a[1], a[2], a[3], stBoard().t, stOcc(stBoard().p, i))) return; e.splice(0, 5, ...a.slice(0, 5)); save(); render(); }); return; }
  const frei = stFrei(g.id) > 0, bal = stBalance(it); if (!frei && (it.te != null || paZu(g.id))) { stOff(); return; } if (!frei && stOwn(g.id) >= STMAX) { toast('Mehr als ' + STMAX + ' davon gibt es in keiner Stadt.'); return; } if (!frei && bal < it.p) { toast('Dir fehlen noch ' + tsd(it.p - bal) + ' ' + stCurrency(it) + '.'); return; }
  const vor = stStand().i, lv = frei ? stLagRaus(g.id) : 0, e = [g.id, g.x, g.y, g.r, g.c, ...(lv ? [lv] : [])]; stBoard().p.push(e); if (!frei) { stBoard().own[g.id] = stOwn(g.id) + 1; stBook(-it.p, it.n, it.night); } const po = frei ? null : stBild1(g.id, it.p);
  stClear(); ui.fso = false; ui.snew = stBoard().p.length - 1; kgSetz(); save(); render(); inFoc('.gstiles [data-it="' + g.id + '"]'); const z = stStand();
  toast(it.n + (frei ? (it.pl ? ' stehen' : ' steht') + (it.te != null ? ' jetzt in der Stadt.' : ' wieder auf der Karte.') : ' gebaut.') + stPoT(po) + (z.i > vor ? ' ' + stBoard().n + ' ist jetzt ' + (z.n === 'Dorf' ? 'ein ' : 'eine ') + z.n + '!' : ''), 'Rückgängig', () => { const i = stBoard().p.indexOf(e); if (i < 0) return; if (!frei && stLv(e)) return; stBoard().p.splice(i, 1); if (frei) stLagRein(g.id, stLv(e)); if (!frei) { stPoZ(po); if (--stBoard().own[g.id] < 1) delete stBoard().own[g.id]; stRefund(it.p, it.n, it.night); } stClear(); save(); render(); });
}
function stAway(i) {
  if(cityShared())return citySend('away',stBoard().p[i]);
  const e = stBoard().p[i]; if (!e || stIt(e[0]).hof || e[0] === 'rat') return; stBoard().p.splice(i, 1); stLagRein(e[0], stLv(e)); stClear(); save(); render(); stFoc();
  toast(STM[e[0]].n + (STM[e[0]].pl ? ' liegen' : ' liegt') + ' jetzt im Bauhof.', 'Rückgängig', () => { if (stBoard().p.includes(e) || !stPasst(stIt(e[0]), e[1], e[2], e[3], stBoard().t, stOcc(stBoard().p)) || stFrei(e[0]) < 1 || (stLv(e) && !stLagRaus(e[0], stLv(e)))) return; stBoard().p.push(e); save(); render(); });
}
function stMove(i) { const e = stBoard().p[i]; if (!e||stIt(e[0]).nb) return; stClear(); ui.sg = {id: e[0], x: e[1], y: e[2], r: e[3], c: e[4], i}; if (stEng()) ui.sz = true; ui.szf = 1; render(); stFoc(); }
function stRot() { // Vorschau oder gewähltes Bauwerk drehen
  const g = ui.sg, e = g ? null : stBoard().p[ui.sp]; if (!g && !e) return; const it = stIt(g ? g.id : e[0]), n = it.ro || 2;
  if (g) { const [w, h] = stWh(it, g.r); g.r = (g.r + 1) % n; const [a, b] = stWh(it, g.r); g.x = Math.max(0, Math.min(STN - a, g.x)); g.y = Math.max(0, Math.min(STN - b, g.y)); render(); return; }
  const r = (e[3] + 1) % n, occ = stOcc(stBoard().p, ui.sp); let p = null; for (const [dx, dy] of [[0, 0], [-1, 0], [0, -1], [1, 0], [0, 1]]) if (!p && stPasst(it, e[1] + dx, e[2] + dy, r, stBoard().t, occ)) p = [e[1] + dx, e[2] + dy];
  if (!p) { toast('Zum Drehen ist hier zu wenig Platz. Versetz es zuerst.'); return; } if(it.nb)return; if(cityShared())return citySend('move',e,p[0],p[1],r,e[4]); e[1] = p[0]; e[2] = p[1]; e[3] = r; save(); render();
}
function stOff() { const id = ui.sg && ui.sg.i == null ? ui.sg.id : ui.sb || ui.sl; stClear(); render(); if (!id || !inFoc('.gstiles [data-it="' + id + '"]')) stFoc(); }
const stAny = () => !!(ui.sb || ui.sg || ui.sq || ui.sl || ui.sp >= 0);
function stGo() { if(S.cityOnline||stGuests().length)return cityOpen(AC.session?.uid); cityExit(); closeDlg(); stMass(); const po = stPopTag(), er = erTag(); if (!ui.szg) {ui.sz=true;ui.szk=stStartZoom();} ui.szg = 1; ui.vo = false; view = 'haus'; ui.hv = 'st'; ui.gs = ''; ui.arr = false; ui.in = ''; ui.inA = 'st'; stClear(); ui.sxy = null; const neu = stGift(), da = Object.keys(S.plot.own).filter(k => ITEM[k]), dazu = stBoard().h ? da.filter(k => !stBoard().h.includes(k)) : []; stBoard().h = da; if (dazu.length) ui.snew = stBoard().p.findIndex(q => q[0] === 'hof'); S.tab = view; save(); render(); inFoc('#sth'); if (stBoard().nu) { const u = stBoard().nu; delete stBoard().nu; save(); paNews(u); } else if (neu) toast('Willkommen in ' + stBoard().n + '! ' + (paE() ? 'Dein Parlament und eine Straße bis zu deinem Haus stehen schon.' : 'Zum Start führt schon eine Straße bis zu deinem Haus.')); else if (dazu.length) toast('Neu auf deinem Grundstück: ' + listDe(dazu.length > 4 ? [...dazu.slice(0, 3).map(k => ITEM[k].n), (dazu.length - 3) + ' weitere Teile'] : dazu.map(k => ITEM[k].n)) + '.'); else if (po > 0) toast('Viele sind unzufrieden: Der Populismus ist auf ' + stPop() + ' Prozent gestiegen.', 'Was hilft?', stMoodDlg); else if (er) { const H = erHeut(); toast(H.length === 1 && er === 1 ? 'Neu erfunden: ' + STM[H[0][1]].n + '. Kostenlos im Bauhof.' : er + ' neue Erfindungen in ' + stBoard().n + '.', 'Ansehen', erDlg); } }
function stOut() { ui.hv = 'mine'; ui.inA = 'stx'; stClear(); render(); inFoc(document.querySelector('.gsctl .gs-city')?.offsetWidth ? '.gsctl .gs-city' : '.gsort'); }
function stNameDlg() { dlg('<p class="kick">Ortsschild</p><h2 id="dlg-h">Wie heißt dein Ort?</h2><form id="stnf"><p><label for="st-n">Ortsname</label><input id="st-n" maxlength="24" autocomplete="off" value="' + esc(stBoard().n) + '"></p><p class="mute small">Der Name steht auf dem Ortsschild vor deinem Grundstück und an der Einfahrt zur Stadt.</p><div class="dacts"><button type="submit" class="btn pri">Speichern</button><button type="button" class="btn ghost" data-act="close">Abbrechen</button></div></form>'); const f = document.getElementById('st-n'); if (f) f.select(); }
function stNameOk() { const f = document.getElementById('st-n'), n = stName(f && f.value); if (!n) { toast('Trag einen Namen ein.'); if (f) f.focus(); return; } if(cityShared())return citySend('name',n); stBoard().n = n; closeDlg(); save(); render(); inFoc('[data-act=c-name]'); toast('Dein Ort heißt jetzt ' + n + '.'); }
