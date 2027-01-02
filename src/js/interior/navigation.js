// Hinein, in ein anderes Zimmer, wieder hinaus
function inGo(id) {
  let r = INR[id] || INR[S.hm.r]; if (!r || !inRoomOk(r)) r = INROOM[0];
  if (!inOk()) return;
  const was = view === 'haus' ? ui.in : '', gift = !S.hm.g; if (!was && !id && tiWo()) r = INR[tiWo()]; // wer einem Tier ins Haus folgt, landet in dessen Zimmer
  ui.inA = !was ? 'in' : 'next'; if (was) { const v = INR[was], [X, Y] = inNbAt(v, r); ui.inV = inEt(v, r) ? [IA * (X - Y), IB * (X + Y)] : [0, r.up ? -200 : 200]; } // so weit wandert der Blick
  ui.vo = false; view = 'haus'; ui.hv = 'mine'; ui.gs = ''; ui.arr = false; ui.in = r.id; ui.inx = null; inClear(); S.hm.r = r.id; S.tab = view;
  if (was !== r.id) ui.fsl = null;
  if (gift) inGift();
  const tu = tuFrei(r); if (tu) setTimeout(() => toast(tu), 350);
  save(); render(); inFoc(was ? '.inrooms [data-r="' + r.id + '"]' : ui.fs ? '.inout' : '#inh');
  if (!was || was !== r.id) inTop();
  if (gift) setTimeout(() => toast('Willkommen zu Hause! Die Topfpflanze ist dein Geschenk zum Einzug.'), 350);
}
function inGift() {
  S.hm.g = 1; const r = INROOM[0], w = r.w[1], l = inPl(r.id); ['umzug', 'pflanze'].forEach(k => { S.hm.own[k] = Math.max(1, inOwn(k)); });
  if (l.length < INMAX - 1) l.push(['umzug', 402, 110, 0, 0, 0], owns('win') ? ['pflanze', w.p + 30, 8.5, 0, 0, 0, w.z - 3] : ['pflanze', 300, 60, 0, 0, 0, 0]);
}
function inOut() { if (!ui.in) return; ui.in = ''; inClear(); ui.inA = 'out'; render(); inFoc('.gsctl [data-act=ingo]') || inFoc('[data-act=ingo]'); }
const inNeed = id => { ui.in = ''; inClear(); goHaus(); gsPick(id, 'box'); }; // fehlt ein Teil des Hauses, führt der Weg dorthin
// Das Bild nach oben holen, wenn es beim Hineingehen unter der Leiste oder weit unten liegt
function inTop() {
  const c = document.getElementById('gscard'); if (!c || ui.fs) return;
  const n = navTop(), t = c.getBoundingClientRect().top; const sticky = getComputedStyle(c.querySelector('.gsstick')).position === 'sticky';
  if (sticky || t < n || t > innerHeight * 0.4) window.scrollBy({top: t - n - 60, behavior: 'instant'});
}
// --- Aufstellen, kaufen, wegräumen
const inVoll = it => (it.t === 'g' ? 'Alle Fenster in diesem Zimmer haben schon Vorhänge.' : 'Für ' + (it.a || it.n) + ' ist hier gerade kein Platz. Verschieb oder räum erst etwas weg.');
function inAdd(id, at, outside) { // at eine feste Stelle, sonst eine freie
  const l = inPl(ui.in), it = inIt(id); if (l.length >= INMAX) { toast('Mehr als ' + INMAX + ' Stücke passen nicht in ein Zimmer. Räum erst etwas weg.'); return -1; }
  const p = at || inSpot(it); if (!p) { toast(inVoll(it)); return -1; }
  // Erst nach der Platzprüfung vom Grundstück nehmen. Bei Platzmangel bleibt alles stehen.
  if (outside != null && !inReleaseGift(it.v, outside)) return -1;
  const look = it.v && S.hm.kept?.[id]?.pop();
  l.push(inEin(INR[ui.in], [id, p.x, p.y, look?.[0] || 0, p.r || 0, look?.[1] || 0, p.z || 0, look?.[2], look?.[3]]));
  if (it.v && S.vz.s === it.v && vpFree(it.v) <= 0) S.vz.s = -1;
  inSettle(INR[ui.in]); inClear(); ui.ip = l.length - 1; ui.inew = {i: ui.ip}; ui.fso = false; return ui.ip;
}
const inTileFoc = id => { inFoc('.gstiles [data-it="' + id + '"]'); inSee(); };
function inTile(id) { // Tipp auf eine Kachel
  const it = inIt(id); if (!it || !ui.in) return; const h = inLast(ui.in, id);
  const free = it.v ? vpFree(it.v) > 0 : inFree(id) > 0;
  if (!free && h >= 0) { const s = ui.ip === h; inClear(); ui.ip = s ? -1 : h; render(); }
  else if (!free && it.v && !inWhere(id).length) { inVz(it.v); return; }
  else { const s = ui.ig === id; inClear(); if (!s) inShow(id); render(); }
  inTileFoc(id);
}
// Vorschau: Das Stück steht schon durchscheinend an seinem Platz
function inShow(id, more, outside) {
  const it = inIt(id), p = (ui.ig === id && ui.igp) || inSpot(it);
  inClear();
  if (!p) { toast(inVoll(it)); return; }
  ui.ig = id; ui.igm = more ? 1 : 0; ui.igp = p; ui.fso = false;
  if (outside != null) p.outside = outside;
}
// Bis zur Bestätigung bleibt das Stück im Lager oder an seinem Platz im Garten.
function inBereit(it) {
  return !ui.igm && (it.v ? ui.igp?.outside != null || vpFree(it.v) > 0 : inFree(it.id) > 0);
}
function inPlace() {
  const it = inPrev()?.it, p = ui.igp;
  if (!it || !p || !inNow() || !inBereit(it)) return;
  if (inAdd(it.id, p, p.outside) < 0) return;
  save(); render(); inFoc('.inp.sel');
}
function inFetch(id) { // ein Stück aus einem anderen Zimmer holen
  const w = inWhere(id).find(r => r.id !== ui.in), it = inIt(id); if (!w || !inNow()) return;
  const at = (ui.ig === id && ui.igp) || inSpot(it);
  if (inPl(ui.in).length >= INMAX || !at) { inAdd(id); return; } // nennt den Grund
  const c = inCut(w, inLast(w.id, id)), n = inPl(ui.in)[inAdd(id, at)]; n[3] = c.e[3]; n[5] = c.e[5]; if (c.e[7] || c.e[8]) { n[6] ??= 0; n[7] = c.e[7]; if (c.e[8]) n[8] = c.e[8]; } save(); render(); toast(it.n + (INPLU.includes(id) ? ' sind' : ' ist') + ' jetzt ' + INR[ui.in].a + '.');
}
const inUnlog = (n, w) => { const i = S.coinLog.findIndex(e => e.n === n && e.w === w); if (i >= 0) S.coinLog.splice(i, 1); };
const inPay = (n, nt) => { if (nt) S.ncoins -= n; else S.coins -= n; };
function inBuy(id) {
  const it = INM[id]; if (!it || !it.p || !inNow()) return; const bal = balOf(it);
  if (it.req && !owns(it.req)) { toast(needTxt(it.req) + '.'); return; }
  if (inOwn(id) >= INCNT) { toast('Mehr als ' + INCNT + ' davon passen nicht ins Haus.'); return; }
  if (bal < it.p) { toast('Dir fehlen noch ' + tsd(it.p - bal) + ' ' + curOf(it) + '.'); return; }
  const n = inAdd(id, ui.ig === id && ui.igp); if (n < 0) return;
  const e = inPl(ui.in)[n]; inPay(it.p, it.night); S.hm.own[id] = inOwn(id) + 1; coinLog(-it.p, it.n, it.night); save(); render(); inTileFoc(id);
  toast(it.n + ' gekauft und aufgestellt.', 'Rückgängig', () => {
    if (!inOwn(id)) return;
    if (inFree(id) < 1) { const r = INROOM.find(k => inPl(k.id).includes(e)) || inWhere(id)[0], j = inPl(r.id).indexOf(e); inCut(r, j < 0 ? inLast(r.id, id) : j); }
    if (--S.hm.own[id] < 1) delete S.hm.own[id];
    inPay(-it.p, it.night); inUnlog(-it.p, it.n); inClear(); save(); render();
  });
}
// Tapete oder Boden: eigene gleich wechseln, neue erst ansehen, dann kaufen
function inPaint(p, c, buy) {
  const r = inNow(), info = (p === 'w' ? INWALL : INFLOOR).find(k => k[0] === c); if (!r || !info) return;
  const key = p + '-' + c, prev = S.hm[p][r.id], nt = !!info[4], nm = (p === 'w' ? 'Tapete ' : 'Boden ') + info[1], foc = () => { inFoc('.insw[data-p="' + p + '"][data-c="' + c + '"]'); inSee(); };
  if (inHas(p, c, r)) { inClear(); S.hm[p][r.id] = c; save(); render(); foc(); return; }
  if (!buy) { const s = ui.ig === key; inClear(); ui.ig = s ? '' : key; render(); foc(); return; }
  const bal = nt ? S.ncoins : S.coins; if (bal < INP) { toast('Dir fehlen noch ' + (INP - bal) + ' ' + (nt ? 'Nachttaler' : 'Taler') + '.'); return; }
  inPay(INP, nt); S.hm.b[key] = today(); S.hm[p][r.id] = c; coinLog(-INP, nm, nt); inClear(); save(); render(); foc();
  toast(nm + ' gekauft.', 'Rückgängig', () => {
    if (!(key in S.hm.b)) return; delete S.hm.b[key]; inPay(-INP, nt); inUnlog(-INP, nm);
    INROOM.forEach(k => { if (S.hm[p][k.id] === c && !inHas(p, c, k)) S.hm[p][k.id] = k.id === r.id ? prev : p === 'w' ? k.wall : k.floor; }); inClear(); save(); render();
  });
}
function inPick(i) { const s = ui.ip === i; inClear(); ui.ip = s ? -1 : i; render(); inFoc('.inp[data-i="' + i + '"]'); }
function inOff() { const i = ui.ip, g = ui.ig, d = ui.igr; if (!(i >= 0) && !g && !d) return; inClear(); render(); inFoc(d ? '.inplus[data-d="' + d + '"]' : i >= 0 ? '.inp[data-i="' + i + '"]' : /^[wf]-/.test(g) ? '.insw[data-p="' + g[0] + '"][data-c="' + g.slice(2) + '"]' : '.gstiles [data-it="' + g + '"]'); }
// Farbe und Licht am gewählten Stück
function inTool(f, s) { const e = inNow() && inPl(ui.in)[ui.ip]; if (!e) return; f(e); save(); render(); inFoc(s); }
// Stück i bekommt den Eintrag n, alles darauf wandert mit
function inSetz(i, n) {
  if (i === -1) {
    if (!ui.igp || ui.ig !== n[0]) return;
    Object.assign(ui.igp, {x: n[1], y: n[2], r: n[4], z: n[6] || 0});
    render(); inFoc('.inp.preview'); return;
  }
  const r = inNow(), l = inPl(r.id), it = inIt(l[i][0]), o = it.t === 's' ? null : inObj(r, l[i], i, it), K = o ? inKids(r, i) : []; if (o) o.e = l[i].slice();
  l[i].splice(0, 9, ...inEin(r, n)); if (K.length) inMit(K, l, o, inObj(r, l[i], i, it)); inSettle(r); inClear(); ui.ip = i; save(); render(); inFoc('.inp[data-i="' + i + '"]');
}
// Drehen: große Stücke suchen dabei den nächsten Platz, Wandstücke wechseln an die andere Wand
const inDreh = it => (it.t === 'w' ? 2 : it.t === 'g' || it.t === 'c' ? 1 : it.ro || 1);
function inRot(i) {
  const r = inNow(), e = i === -1 ? inFocus()?.e : r && inPl(r.id)[i], it = e && inIt(e[0]), m = it ? inDreh(it) : 1; if (m < 2) return; const E = inEnv(r, [i]), n = e.slice(); let q = null;
  if (it.t === 'w') { q = inPlatzW(it, 1 - e[4], e[1], e[2], E); if (!q) { toast('An der anderen Wand ist kein Platz.'); return; } n[4] = 1 - e[4]; }
  else if (it.t === 'b') { for (let k = 1; k < m && !q; k++) { q = inPlatz(it, (e[4] + k) % m, e[1], e[2], E); if (q && q.d > 130) q = null; if (q) n[4] = (e[4] + k) % m; } if (!q) { toast('Zum Drehen ist hier zu wenig Platz.'); return; } }
  else { n[4] = (e[4] + 1) % m; q = {x: e[1], y: e[2]}; if (it.t === 'r') { const [a, b] = inHalb(it, n[4]); q = {x: inKl(e[1], a, INL - a), y: inKl(e[2], b, INT - b)}; } }
  n[1] = q.x; n[2] = q.y; inSetz(i, n);
}
function inAway(i) { // ins Lager oder zurück in die Vitrine
  const r = INR[ui.in], e = inPl(r.id)[i]; if (!e) return; const it = inIt(e[0]), c = inCut(r, i);
  const look = [e[3], e[5], e[7] || 0, e[8] || 0];
  if (it.v) ((S.hm.kept ??= {})[it.id] ??= []).push(look);
  inClear(); save(); render(); inFoc('.gstiles [data-it="' + e[0] + '"]') || inFoc(ui.fs ? '.inout' : '#gstabh');
  toast(it.n + (it.v ? ' liegt wieder im Inventar.' : INPLU.includes(it.id) ? ' liegen jetzt im Lager.' : ' ist jetzt im Lager.'), 'Rückgängig', () => { if ((it.v ? inStoredGift(it.v) : inFree(e[0])) < 1) return; const n = c.back(); if (n < 0) { toast(inVoll(it)); return; }
    if (it.v) { const saved = S.hm.kept[it.id], j = saved?.indexOf(look) ?? -1; if (j >= 0) saved.splice(j, 1); }
    if (ui.in === r.id) { inClear(); ui.ip = n; } save(); render(); });
}
// In ein anderes Zimmer tragen, mit allem, was darauf steht
function inMove(i, to) {
  const r = INR[ui.in], t = INR[to], l = inPl(r.id), e = l[i]; if (!t || !e || t === r) return;
  const it = inIt(e[0]), K = inKids(r, i), m = [i, ...K.map(o => o.i)].map(k => l[k]), d = inPl(t.id), q = d.length + m.length > INMAX ? null : inSpot(it, t);
  if (!q) { toast(it.t === 'g' ? 'Alle Fenster ' + t.a + ' haben schon Vorhänge.' : 'Dort ist kein Platz mehr. Räum erst etwas weg.'); render(); return; }
  const o = inObj(r, e.slice(), i, it); e.splice(0, 9, ...inEin(t, [e[0], q.x, q.y, e[3], q.r || 0, e[5], q.z || 0, e[7], e[8]])); if (K.length) inMit(K, l, o, inObj(t, e, i, it));
  S.hm.p[r.id] = l.filter(k => !m.includes(k)); d.push(...m); inSettle(r); inSettle(t); inClear(); save(); render(); inFoc('.inrooms [data-r="' + r.id + '"]');
  toast(it.n + (INPLU.includes(it.id) ? ' sind' : ' ist') + ' jetzt ' + t.a + '.', 'Hingehen', () => { inGo(t.id); ui.ip = inPl(t.id).indexOf(e); render(); });
}
// Sammelstück aus dem Haus holen, etwa für den Sockel oder den Garten
function inTakeV(v) { const r = inWhere('v' + v)[0]; if (r) inCut(r, inLast(r.id, 'v' + v)); }
// Vom großen Bild eines Sammelstücks aus: ins Haus stellen oder dort zeigen
function inVz(v, outside) {
  const id = 'v' + v, w = inWhere(id)[0], free = vpFree(v) > 0;
  ui.vzBack = 0; closeDlg();
  if (!inOk() || !S.vz.g[v]) return;
  if (outside == null && !free && !w) {
    outside = S.vz.p.findIndex(e => e[0] === v);
    if (outside < 0) return;
  }
  if (outside != null || free) {
    if (!inNow()) inGo();
    ui.it = 'vz';
    inShow(id, false, outside);
  }
  else { if (!inNow() || ui.in !== w.id) inGo(w.id); inClear(); ui.ip = inLast(w.id, id); }
  render(); inFoc('.inp.sel');
}
// --- Karte zur Auswahl und Werkzeuge
let inCardL = ''; // sie blendet nur bei einer neuen Auswahl ein
function inCard() {
  const r = inNow(), pv = inPrev(), l = inPl(r.id), e = ui.ip >= 0 ? l[ui.ip] : null, key = r.id + (ui.ig || '') + (ui.igr || '') + '|' + ui.ip + ui.igm, nw = inCardL !== key ? ' in' : ''; inCardL = key;
  const x = '<button type="button" class="gsx" data-act="inoff" aria-label="Auswahl schließen">' + XI + '</button>', box = (t, p, b, c) => '<div class="gsbuy inbuy' + (c || '') + nw + '" id="gsbuy" role="group" aria-label="' + esc(t) + '" tabindex="-1"><div class="gsbt"><h3>' + esc(t) + '</h3>' + p + '</div><div class="gsbb">' + b + '</div>' + x + '</div>';
  if (ui.igr) return grKarte(r, box);
  const go = (d, night, n, short, lab) => '<button type="button" class="btn pri gsgo" ' + d + (short > 0 ? ' disabled' : '') + ' aria-label="' + esc(lab) + '"><span>Kaufen</span><i>' + (night ? MOON : COIN) + tsd(n) + '</i></button>';
  if (pv && pv.part) {
    const nt = !!pv.c[4], sh = INP - (nt ? S.ncoins : S.coins), nm = (pv.part === 'w' ? 'Tapete ' : 'Boden ') + pv.c[1];
    return box(nm, '<p>' + (sh > 0 ? gsLack(sh, nt) : 'Einmal bezahlen, danach in jedem Zimmer kostenlos.') + '</p>', go('data-act="inbuyp" data-p="' + pv.part + '" data-c="' + pv.c[0] + '"', nt, INP, sh, nm + ' für ' + INP + (nt ? ' Nachttaler' : ' Taler') + ' kaufen'), sh > 0 ? ' short' : '');
  }
  if (pv) {
    const it = pv.it, sh = it.p - balOf(it), w = inWhere(it.id);
    if (inBereit(it)) return box(it.n, '<p>Ziehe das Möbelstück an seinen Platz.</p>', '<button type="button" class="btn pri" data-act="inplace">Aufstellen</button>');
    if (it.req && !owns(it.req)) return box(it.n, '<p>' + it.tx + '</p><p class="gsneed">' + needTxt(it.req) + '.</p>', '<button type="button" class="btn" data-act="inneed" data-it="' + it.req + '">' + ITEM[it.req].n + ' ansehen</button>', ' glk');
    if (w.length && !ui.igm && it.v) return box(it.n, '<p>Ziehe das Geschenk an seinen neuen Platz.</p>', '<button type="button" class="btn pri" data-act="infetch" data-it="' + it.id + '">Hierher holen</button>');
    if (w.length && !ui.igm) return box(it.n, '<p>' + (INPLU.includes(it.id) ? 'Sind ' : 'Ist ') + listDe(w.map(k => k.a)) + '.</p>', '<button type="button" class="btn pri" data-act="infetch" data-it="' + it.id + '">Hierher holen</button><button type="button" class="btn" data-act="inmore" data-it="' + it.id + '">Neu kaufen</button>', ' two');
    return box(it.n, '<p>' + (sh > 0 ? gsLack(sh, it.night, it.p > 90) : it.tx + ' Ziehe die Vorschau an ihren Platz.') + '</p>', go('data-act="inbuy" data-it="' + it.id + '"', it.night, it.p, sh, it.n + ' für ' + tsd(it.p) + ' ' + curOf(it) + ' kaufen'), sh > 0 ? ' short' : '');
  }
  if (!e) return '<div class="gsbuy none" id="gsbuy"><p>' + (l.length ? 'Tippe ein Möbelstück an, um Bauform, Design oder Farbe zu ändern.' : 'Wähle unten ein Möbelstück und ziehe die Vorschau an ihren Platz.') + '</p></div>';
  const it = inIt(e[0]), cs = it.c && INC[it.c], b = (act, ic, t, ex) => '<button type="button" class="intl" data-act="' + act + '"' + (ex || '') + '>' + ic + '<span>' + t + '</span></button>', rs = INROOM.filter(inRoomOk), what = it.c === 'b' ? 'Motiv' : 'Farbe';
  return '<div class="gsbuy intool' + nw + '" id="gsbuy" role="group" aria-label="' + esc(it.n) + ' bearbeiten" tabindex="-1"><div class="gsbt"><h3>' + esc(it.n) + '</h3>' + (cs ? '<div class="indots" role="group" aria-label="' + what + '">' + cs.map((c, i) => '<button type="button" class="indot" data-act="incol" data-c="' + i + '" aria-pressed="' + ((cs[e[3]] ? e[3] : 0) === i) + '" title="' + c[0] + '" aria-label="' + what + ' ' + c[0] + '"><i style="background:' + c[1] + '"></i></button>').join('') + '</div>' : '') + '</div>' +
    '<div class="intls">' + b('indesign', inIc.wand, 'Design') + (inFormNames(it) ? b('inform', inIc.sofa, 'Bauform') : '') + (inDreh(it) > 1 ? (it.t === 'w' ? b('inrot', inIc.wall, 'Andere Wand') : b('inrot', inIc.rot, 'Drehen', ' title="Drehen, Taste R"')) : '') + (it.li ? b('inlit', inIc.lit, e[5] ? 'Licht an' : 'Licht aus') : '') + (it.v ? b('inlook', GEMI, 'Ansehen') : '') +
    (rs.length > 1 ? '<label class="intl insel">' + inIc.door + '<span>Zimmer</span><select id="in-room" aria-label="' + esc(it.n) + ' in ein anderes Zimmer stellen">' + rs.map(k => '<option value="' + k.id + '"' + (k === r ? ' selected' : '') + '>' + k.n + '</option>').join('') + '</select></label>' : '') +
    (it.p && inOwn(it.id) < INCNT ? b('inmore', PLUSI, 'Noch eins', ' data-it="' + it.id + '"') : '') + b('inaway', it.v ? BACKI : inIc.box, it.v ? 'Ins Inventar' : 'Wegräumen') + '</div>' + x + '</div>';
}
// das Stück, um das es gerade geht, auch die Vorschau
const inFocus = () => inQ && (ui.ig ? inQ.L.find(k => k.gh) : inQ.L.find(k => k.i === ui.ip && !k.gh));
