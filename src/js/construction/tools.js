// Stockwerke von unten nach oben und der Wechsel dazwischen. Was dort nicht hingehört, legt man aus der Hand
const voEbs = () => { const R = voRaum(), n = R.inn[1].size || Object.keys(S.vo.f).some(k => k[0] === '2') ? 3 : R.inn[0].size ? 2 : 1; return [...Array(n)].map((_, i) => '' + i).concat('d'); };
function voPasst(T) { const s = voStu(); if (T.a === 'b') return T.id === 'pip' || T.id === 'weg' || (T.b.k === 'd' ? s === 'd' : voBaut().some(b => b.id === T.id)); if (T.a === 'm') return T.id === 'kopie' ? s !== 'd' : VOZIM[T.id].fl.includes(s); if (T.a === 'p') return s !== 'd' || VOFAS(T.id); if (T.a === 'f') return s !== 'd' && (!s || !voNass(T.id)); return s === 'd' ? T.it.g === 'dach' : T.it.g !== 'dach' && (!s || !['garten', 'aussen'].includes(T.it.g) || !!T.it.balk); }
function voEbene(e) { ui.vs = -1; ui.vz = ''; ui.vgh = null; ui.vgk = ''; if (e === 'd') ui.vm = 'dach'; else { ui.vl = +e; if (voM() === 'dach') ui.vm = 'raum'; } const T = voTyp(); if (T && !voPasst(T)) voZu(); render(); }
// --- Bild und Seite
function voSzT(skip) { const b = voSzene(skip); return b.defs + '<g>' + b.um + b.g + '</g><g id="voob">' + b.s + '</g>' + (b.licht ? '<g class="in-lm" pointer-events="none">' + b.licht[0] + '</g><g pointer-events="none">' + b.licht[1] + '</g>' : ''); }
function voSzNeu(skip) { const g = document.getElementById('vosc'); if (g) g.innerHTML = voSzT(skip); }
const voMal = () => { if (!voNow()) return; voSzNeu(); voUeb(); };
const voSagt = () => { const o = S.vo, q = voRaum().inn.reduce((n, s) => n + s.size, 0); return 'Dein Grundstück von oben, ' + (o.b[2] - o.b[0]) + ' mal ' + (o.b[3] - o.b[1]) + ' Meter, ' + q + ' Quadratmeter Wohnfläche, ' + o.o.length + ' Pflanzen und Möbel. Mit den Pfeiltasten bewegst du dich, mit Enter baust du.'; };
const voBild = () => (gsLk = '', '<div class="gsw vo-w" data-key="vo"><svg id="vosvg" class="gs-l gs-ld' + (ui.vt ? ' bau' : '') + '" tabindex="0" role="img" aria-label="' + esc(voSagt()) + '" preserveAspectRatio="xMidYMid meet" viewBox="0 0 800 500"><g id="vosc">' + voSzT() + '</g><g id="voov"></g></svg></div>');
// Kleine Bilder für die Kacheln
const voSm = (vb, s, d) => '<svg viewBox="' + vb + '" focusable="false">' + (d ? '<defs>' + d + '</defs>' : '') + s + '</svg>';
const voBox = (q, c, t) => iM(0).box(q, c, {ng: 1, tc: t}).out();
function voBPic(id) {
  const B = VOB[id], w = '#fffaf0', a = '#f4ead6';
  if (B.k === 'o') return voSm('-60 -222 120 230', gR(-60, -222, 120, 230, '#eadfc8') + voOeff(id, 0, false)); if (B.k === 'z' || B.k === 't') return voSm('-62 -100 124 150', '<g transform="translate(-16 -9)">' + voZaun(id === 'tor' ? 'latte' : id, 0, 0, 'summer') + '</g><g transform="translate(48 26)">' + (id === 'tor' ? '' : voZaun(id, 0, 0, 'summer')) + '</g>' + (id === 'tor' ? '<g transform="translate(16 9)">' + voZaun('latte', 0, 1, 'summer') + '</g>' : ''));
  if (id === 'zimmer') { const f = gP(voPo([0, 0, 0], [220, 0, 0], [220, 180, 0], [0, 180, 0]), '#d3a870') + gL('M' + iRe(55, 0, 0) + 'L' + iRe(55, 180, 0) + 'M' + iRe(110, 0, 0) + 'L' + iRe(110, 180, 0) + 'M' + iRe(165, 0, 0) + 'L' + iRe(165, 180, 0), '#b98a52', 1.5); return voSm('-128 -100 282 248', f + voBox([-8, 0, 0, 180, 0, 120], '#e6d8bd', w) + voBox([-8, 220, -8, 0, 0, 120], a, w) + voBox([0, 220, 172, 180, 0, 26], a, w) + voBox([212, 220, 0, 180, 0, 26], a, w)); }
  if (id === 'wand') return voSm('-14 -120 170 200', voBox([0, 220, 0, 12, 0, 150], a, w)); if (id === 'treppe') return voSm('-110 -200 230 300', VODRAW.treppe(INC.h[0][1], {r: 1, se: 'summer', k: 'day'}));
  if (id === 'dach') { const F = []; for (let x = 0; x < 4; x++) for (let y = 0; y < 3; y++) F.push([x, y]); return voSm('-230 -190 520 480', voBox([0, 400, 0, 300, -110, 0], '#f1e7d2') + voSort(voDach(F, 'sattel', PAINT.roof[0][2], 0, 'summer', 'creme', {})).map(p => p.s).join('')); }
  if (id === 'weg') return voSm('-60 -84 130 130', voBox([-20, 42, -10, 10, 0, 26], '#c98a68') + voBox([-36, 6, 14, 34, 0, 26], '#b8705b') + gL('M-14 22L40-52', '#8a5b3c', 8) + gP('M20-70L58-46 48-28 10-52Z', '#5b6472') + gP('M20-70L30-66 20-48 10-52Z', '#7b8492'));
  return voSm('-150 -30 300 230', gP(voPo([0, 0, 0], [220, 0, 0], [220, 220, 0], [0, 220, 0]), '#a8cc80') + gP(voPo([0, 220, 0], [220, 220, 0], [220, 290, 0], [0, 290, 0]), '#cfe6b4', ' stroke="#1c9a50" stroke-width="3" stroke-dasharray="9 7"') + '<g transform="translate(' + gn(iRe(110, 255, 0).split(' ')[0]) + ' ' + gn(iRe(110, 255, 0).split(' ')[1]) + ')">' + gC(0, 0, 20, '#1c9a50') + gL('M-9 0H9M0-9V9', '#fff', 4) + '</g>');
}
const voTh = {};
function voThumb(it) { if (!voTh[it.id]) { const b = it.w || 100, d = it.d || 100, w = IA * (b + d), h = IC * it.h + IB * (b + d), q = it.lieg ? [-b / 2 - 6, -d / 2 - 6, b + 12, d + 12] : it.t === 'w' && !it.dp ? [-b / 2 - 3, -it.h / 2 - 3, b + 6, it.h + 9] : it.t === 'c' ? (p => [p[0] - 3, p[1] - 3, p[2] + 6, p[3] + 6])(inPb(it, 0)) : [-w / 2 - 6, -IC * it.h - IB * (b + d) / 2 - 8, w + 12, h + 14]; voTh[it.id] = voSm(q.map(gn).join(' '), VODRAW[it.id](it.c ? INC[it.c][0][1] : '', {r: 0, on: 1, st: 0.62, dc: PAINT.roof[0][2], cord: 48, se: it.id === 'apfel' ? 'autumn' : 'summer', k: 'day'})).replace(/hg-/g, 'gt-'); } return '<span class="gsth" aria-hidden="true">' + voTh[it.id] + '</span>'; }
function voBanPic() { return voSm('-330 -200 760 560', gP(voPo([-60, -60, 0], [520, -60, 0], [520, 460, 0], [-60, 460, 0]), '#a8cc80') + gP(voPo([0, 0, 0], [400, 0, 0], [400, 300, 0], [0, 300, 0]), '#d3a870') + voBox([-8, 0, 0, 300, 0, 150], '#e6d8bd', '#fffaf0') + voBox([-8, 400, -8, 0, 0, 150], '#f4ead6', '#fffaf0') + voBox([196, 204, 0, 130, 0, 150], '#e6d8bd', '#fffaf0') + voBox([0, 400, 292, 300, 0, 26], '#f4ead6', '#fffaf0') + voBox([392, 400, 0, 300, 0, 26], '#f4ead6', '#fffaf0') + gP(voPo([420, 60, 0], [500, 60, 0], [500, 260, 0], [420, 260, 0]), '#5fc3de', ' stroke="#f7f3ea" stroke-width="7"')); }
const voSt = (p, frei, nt) => (frei > 0 ? '<span class="gst can">' + (frei > 1 ? frei + ' ' : '') + 'im Lager</span>' : p ? '<span class="gst ' + (p > (nt ? S.ncoins : S.coins) ? 'short' : 'can') + '">' + (nt ? MOON : COIN) + tsd(p) + '<span class="vh"> ' + (nt ? 'Nachttaler' : 'Taler') + '</span></span>' : '');
const voKa = (t, pic, n, st, cls) => '<button type="button" class="gstile ' + (cls || 'is-can') + '" data-act="vowahl" data-vt="' + t + '" aria-pressed="' + (ui.vt === t) + '">' + pic + '<b>' + inShy(n).replace(/(Satelliten|Panorama|Terrassen|Sonnen|Spring|Gewächs|Garten|Trampo|Hunde|Brief|Sand)(?=[a-zäöü]{3})/g, '$1&shy;') + '</b>' + st + '</button>';
function voKachB(B) { const id = B.id, p = id === 'land' ? voLandP() : B.p, m = id === 'zimmer' ? 'wand' : id, fr = voLg(m), st = B.k === 'd' || B.k === 'a' ? '<span class="gst gow">kostenlos</span>' : fr > 0 ? voSt(0, fr) : voSt(p, 0).replace(/<\/span>$/, (B.m ? '<span class="vo-pm"> je m</span>' : '') + '</span>'); return voKa('b:' + id, '<span class="gsth" aria-hidden="true">' + voBPic(id).replace(/hg-/g, 'gt-') + '</span>', B.n, st); }
function voKachO(it) { const own = !!VOM[it.id], fr = own ? voLg(it.id) : inFree(it.id), lock = !own && !fr && it.req && !owns(it.req); return voKa('o:' + it.id, own ? voThumb(it) : inThumb(it, 0), it.n, lock ? '<span class="gst glk">' + LOCKI + 'erst ' + ITEM[it.req].n + '</span>' : voSt(it.p, fr, it.night), lock ? 'is-lock' : !fr && it.p > balOf(it) ? 'is-short' : 'is-can'); }
const voSwP = {};
function voSw(p, l, h) {
  return '<div class="swrow"><h3>' + h + '</h3><div class="insws" role="group" aria-label="' + h + '">' + l.map(c => {
    const id = c[0], t = p + ':' + id, own = !voPreis(p, id), nt = voNt(p, id), pr = voBeide(nt ? 0 : voPreis(p, id), nt ? voPreis(p, id) : 0), g = 'gt-v' + p + id;
    if (!voSwP[t]) voSwP[t] = p === 'w' ? '<svg viewBox="0 0 100 75" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' + (c[3] ? '<defs>' + voPat(c, g) + '</defs>' : '') + gR(0, 0, 100, 75, c[3] ? 'url(#' + g + ')' : c[2]) + '</svg>' : '<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>' + voBoden(c, g) + '</defs>' + gR(0, 0, 160, 120, 'url(#' + g + ')') + '</svg>';
    const T = (p === 'w' ? 'p:' : 'f:') + id; return '<button type="button" class="insw' + (ui.vt === T ? ' sel' : '') + '" data-act="vowahl" data-vt="' + T + '" aria-pressed="' + (ui.vt === T) + '" title="' + c[1] + (own ? '' : ', ' + pr) + '" aria-label="' + c[1] + (own ? '' : ', ' + pr) + '">' + voSwP[t] + (own ? '' : nt ? MOON : COIN) + '</button>';
  }).join('') + '</div></div>';
}
// Der Reiter passt immer zum Stockwerk. Beim Wechsel geht es im ähnlichsten weiter
const voTab = () => { const s = voStu(), L = VOTS[s]; if (!L.includes(ui.vtab)) { if (s === 'd') { ui.vtg = ui.vtab; ui.vtab = 'dach'; } else { const g = ['dach', 'aufs'].includes(ui.vtab) && ui.vtg || ui.vtab; ui.vtab = L.includes(g) ? g : g === 'balkon' ? 'aussen' : g === 'garten' || g === 'aussen' ? 'balkon' : 'bauen'; } } return ui.vtab; };
// Karte: was gerade gebaut oder ausgewählt ist
const voDr = it => it.t !== 'w' && it.t !== 'c' && it.ro > 1;
let voCardL = '';
function voCard() {
  const T = voTyp(), i = ui.vs, e = i >= 0 ? S.vo.o[i] : null, key = (ui.vt || '') + '|' + i + (ui.vz || '') + (ui.vsl == null ? '' : ui.vsl), nw = voCardL !== key ? ' in' : ''; voCardL = key;
  const x = '<button type="button" class="gsx" data-act="vooff" aria-label="' + (T ? 'Fertig' : 'Auswahl schließen') + '">' + XI + '</button>', b = (act, ic, t, ex) => '<button type="button" class="intl" data-act="' + act + '"' + (ex || '') + '>' + ic + '<span>' + t + '</span></button>', tch = inTch({});
  const box = (t, p, dots, tl) => '<div class="gsbuy intool vo-card' + nw + '" id="gsbuy" role="group" aria-label="' + esc(t) + '" tabindex="-1"><div class="gsbt"><h3>' + esc(t) + '</h3>' + (dots || '') + '</div>' + (p ? '<p>' + p + '</p>' : '') + (tl ? '<div class="intls">' + tl + '</div>' : '') + x + '</div>';
  const dots = (it, c) => { const l = it.c && INC[it.c]; return l ? '<div class="indots" role="group" aria-label="Farbe">' + l.map((q, n) => '<button type="button" class="indot" data-act="vocol" data-c="' + n + '" aria-pressed="' + ((l[c] ? c : 0) === n) + '" title="' + q[0] + '" aria-label="Farbe ' + q[0] + '"><i style="background:' + q[1] + '"></i></button>').join('') + '</div>' : ''; };
  if (e) { const it = voIt(e[0]); return box(it.n, '', dots(it, e[5]), (voDr(it) ? b('vorot', inIc.rot, 'Drehen', ' title="Drehen, Taste R"') : '') + b('vomore', PLUSI, 'Noch eins') + b('voaway', inIc.box, 'Wegräumen')); }
  const Z = !T && voZs(); if (Z) return box('Zimmer', voZtext(Z) + '. ' + (Z.re ? 'Zieh es an einen neuen Platz oder verschieb eine Wand am runden Griff.' : 'Zieh es an einen neuen Platz.'), '', b('vozdre', inIc.rot, 'Drehen', ' title="Drehen, Taste R"') + b('vozkop', voIc.kopi, 'Kopieren') + b('vozweg', voIc.weg, 'Abreißen'));
  if (!T) return '<div class="gsbuy none vo-card" id="gsbuy"><p>' + (voRaum().inn[0].size ? (voM() === 'dach' ? 'Tipp auf ein Dach, dann suchst du Form und Farbe aus.' : 'Such dir unten etwas aus. Ein Tipp auf ein Zimmer wählt es ganz aus, Möbel ziehst du an einen neuen Platz.') : 'Fang mit „Zimmer“ an: Zieh auf der Wiese ein Rechteck auf, schon stehen vier Wände.') + '</p></div>';
  const zwei = tch && voZieht(T) ? ' Mit zwei Fingern schiebst du das Bild.' : '';
  if (T.it) { const n = T.it; return box(n.n, (T.b ? T.b.tx : n.tx) + (n.t === 'w' ? ' Tipp auf eine Wand.' : ' Tipp ins Bild, um es aufzustellen.'), dots(n, ui.vfa || 0), voDr(n) ? b('vorot', inIc.rot, 'Drehen', ' title="Drehen, Taste R"') : ''); }
  if (T.a === 'm') return box(T.M.n, (T.id === 'kopie' ? 'Tipp ins Bild, um es noch einmal aufzubauen.' : 'Tipp ins Bild, schon steht alles fertig da.') + (voL() ? ' Hier oben geht das nur über einem Zimmer.' : ''), '', b('vorot', inIc.rot, 'Drehen', ' title="Drehen, Taste R"')); if (T.a === 'p') return box(VOWF[T.id][1], 'Ein Tipp auf eine Wand streicht das ganze Zimmer oder die ganze Fassade. Fährst du darüber, färbst du einzelne Meter.' + zwei); if (T.a === 'f') return box(VOFF[T.id][1], (voIstG(T.id) ? 'Zieh eine Fläche auf oder tipp auf ein Feld.' : 'Ein Tipp füllt das ganze Zimmer. Oder zieh eine Fläche auf.') + (voPreis('f', T.id) ? ' Du bezahlst einmal, danach kostet er nichts mehr.' : '') + zwei);
  if (T.b.k === 'd') {
    const d = ui.vsd ? ui.vsd.split(',').map(Number) : null; if (!d || !voRaum().hl[d[0]][d[1]]) return box('Dach', voRaum().inn[0].size ? 'Tipp auf ein Dach.' : 'Bau zuerst ein Zimmer, dann wächst das Dach von selbst.'); const [f, c] = voDachS(...d);
    return box('Dach', '', '<div class="indots" role="group" aria-label="Farbe">' + voDfs().map(q => '<button type="button" class="indot" data-act="vodach" data-c="' + q[0] + '" aria-pressed="' + (c === q[0]) + '" title="' + q[1] + '" aria-label="Farbe ' + q[1] + '"><i style="background:' + q[2] + '"></i></button>').join('') + '</div>', VODF.map(q => '<button type="button" class="intl vo-df" data-act="vodach" data-f="' + q[0] + '" aria-pressed="' + (f === q[0]) + '"><span>' + q[1] + '</span></button>').join(''));
  }
  if (T.b.k === 'f') {
    const s = ui.vsl, p = voLandP(), sh = p - S.coins; if (s == null) return box('Mehr Fläche', 'Dein Grundstück misst ' + (S.vo.b[2] - S.vo.b[0]) + ' × ' + (S.vo.b[3] - S.vo.b[1]) + ' m. ' + ([0, 1, 2, 3].some(voLandOk) ? T.b.tx : 'Größer geht es nicht.'));
    return box('Mehr Fläche', sh > 0 ? 'Dafür fehlen dir noch ' + tsd(sh) + ' Taler.' : 'Zwei Meter mehr auf der ganzen Länge. Der nächste Streifen kostet dann ' + tsd(p + 30) + ' Taler.', '', '<button type="button" class="btn pri gsgo vo-los" data-act="voland"' + (sh > 0 ? ' disabled' : '') + ' aria-label="Fläche für ' + tsd(p) + ' Taler kaufen"><span>Kaufen</span><i>' + COIN + tsd(p) + '</i></button>');
  }
  return box(T.b.n, T.b.tx + zwei);
}
const voEb = () => { const n = voEbs().length - 1, m = voM(), l = voL(), back = ui.vor ? 'Zurück ins Zimmer' : 'Von vorn', k = (a, t, on, ar) => '<button type="button" data-act="voeb" data-e="' + a + '" aria-pressed="' + on + '" aria-label="' + ar + '">' + t + '</button>';
  return '<div class="inrooms vo-top"><button type="button" class="inout" data-act="voout" aria-label="' + back + '">' + inIc.out + '<span>' + back + '</span></button><div class="inrl" role="group" aria-label="Stockwerk">' + k('d', 'Dach', m === 'dach', 'Von außen mit Dach') + [...Array(n)].map((_, i) => k(i, i ? i + '. Stock' : '<span class="vo-l">Erdgeschoss</span><span class="vo-s" aria-hidden="true">EG</span>', m !== 'dach' && l === i, voStw(i))).join('') + '</div></div>'; };
const voKn = (act, ic, t, ex) => '<button type="button" class="nightbtn" data-act="' + act + '" title="' + t + '" aria-label="' + t + '"' + (ex || '') + '>' + ic + '</button>';
const voWz = () => { const w = (t, ic, n, ta) => voKn('vowz', ic, n, ' data-t="' + t + '" aria-pressed="' + ((ui.vt || '') === t) + '"').replace('title="' + n + '"', 'title="' + n + ', Taste ' + ta + '"'); return w('', voIc.hand, 'Auswählen', 'H') + w('b:pip', voIc.pip, 'Pipette', 'P') + w('b:weg', voIc.weg, 'Abreißen', 'K'); };
const voUr = () => voWz() + '<i class="vo-tr" aria-hidden="true"></i>' + voKn('voundo', voIc.undo, 'Zurücknehmen', voUn.length ? '' : ' disabled') + voKn('voredo', voIc.redo, 'Wiederholen', voRe.length ? '' : ' disabled');
function vOben() {
  const o = S.vo, R = voRaum(), tab = voTab(), q = R.inn.reduce((n, s) => n + s.size, 0), zi = R.rl[0].length + R.rl[1].length + R.rl[2].length, w = o.b[2] - o.b[0], t = o.b[3] - o.b[1];
  const tabs = '<div class="gstabs intabs" role="group" aria-label="Was möchtest du bauen?">' + voTabs().map(k => '<button type="button" data-act="votab" data-t="' + k[0] + '" aria-pressed="' + (k[0] === tab) + '">' + k[3] + '<span>' + k[1] + '</span></button>').join('') + '</div>';
  const inh = tab === 'bauen' ? '<div class="gstiles">' + voBaut().map(voKachB).join('') + '</div>' : tab === 'dach' ? voDachTab() : tab === 'zimmer' ? '<div class="gstiles">' + Object.values(VOZIM).filter(M => M.fl.includes(voStu())).map(M => voKa('m:' + M.id, '<span class="gsth" aria-hidden="true">' + voMKachel(M) + '</span>', M.n, voSt(voMPreis(M), 0))).join('') + '</div>' : tab === 'farbe' ? '<div class="paints vo-pa">' + voSw('w', VOWALL.filter(w => VOFAS(w[0])), 'Fassade') + (voStu() === 'd' ? '' : voSw('w', VOWALL.filter(w => !VOFAS(w[0]) && !VOFLI.includes(w[0])), 'Tapeten') + voSw('w', VOWALL.filter(w => VOFLI.includes(w[0])), 'Fliesen') + voSw('f', INFLOOR.concat(VOFO), 'Böden fürs Haus') + (voL() ? voSw('f', VOGRD.filter(g => ['deck', 'platte', 'klinker'].includes(g[0])), 'Für Balkon und Terrasse') : voSw('f', VOGRD, 'Draußen'))) + '</div>' : (tab === 'moebel' || tab === 'deko' ? voChips() : '') + '<div class="gstiles">' + voItems(tab).map(voKachO).join('') + '</div>';
  const hint = tab === 'dach' ? 'Form und Farbe gelten für das Dach, das du antippst, sonst für das oberste.' : tab === 'aufs' ? 'Auf der Rückseite siehst du alles, wenn du das Bild drehst.' : tab === 'zimmer' ? 'Der Preis enthält Wände, Boden und Möbel. Was bei dir im Lager liegt, ist schon abgezogen.' : tab === 'balkon' ? 'Leg zuerst einen Boden, zum Beispiel Holzterrasse, und zieh ein Geländer drumherum.' : tab === 'bauen' ? 'Abgerissenes liegt im Lager und kostet beim nächsten Mal nichts.' : tab === 'farbe' ? 'Jeden Belag bezahlst du einmal, dann ist er deiner.' : tab === 'moebel' || tab === 'deko' ? 'Was es auch unter „Ins Haus“ gibt, teilst du dir mit den Zimmern dort. Alles andere steht nur hier.' : tab === 'aussen' ? 'Laternen und Feuerstelle leuchten, sobald es dämmert.' : 'Pflanzen wechseln mit der Jahreszeit ihr Aussehen.';
  const card = '<section class="card gscard plotcard inn voc' + fsCl() + '" id="gscard" aria-label="Dein Grundstück von oben"><div class="gsstick">' + voEb() + '<div class="scene gsstage" id="gsstage">' + voBild() + '<div class="gsctl inctl">' + voKn('voview', voIc.dreh, 'Ansicht drehen') + fsBtn() + voKn('vomenu', voIc.mehr, 'Mehr zur Ansicht', ' aria-expanded="' + !!ui.vmn + '" aria-haspopup="true"') + '</div>' + voMenu() + '<div class="vo-ur" role="group" aria-label="Werkzeuge">' + voUr() + '</div>' + '</div>' + voCard() + '</div>' +
    fsFeld() + '<div class="gsshop"><div class="gshead">' + (ui.fs ? fsKopf() : '') + tabs + '<div class="bals"><p class="bal">' + COIN + '<b>' + tsd(S.coins) + '</b><span> Taler</span></p><p class="bal nbal">' + MOON + '<b>' + tsd(S.ncoins) + '</b><span> Nachttaler</span></p></div></div><h3 class="vh" id="gstabh" tabindex="-1">' + VOTAB.find(k => k[0] === tab)[2] + '</h3><div class="gsgrid">' + inh + '</div><p class="phint">' + hint + '</p></div>' + inThDefs() + '</section>';
  return {top: '<div class="gsprog vo-prog"><h2 id="inh" tabindex="-1">' + (ui.vor ? 'Räume erweitern' : 'Dein Grundstück') + '</h2><p class="prow">' + w + ' × ' + t + ' m Grund' + (q ? ', ' + (zi === 1 ? 'ein Zimmer' : zi + ' Zimmer') + ' mit ' + q + ' m²' : '. Noch steht kein Haus') + '</p></div>', card};
}
// Kleines Menü: alles, was man beim Bauen seltener braucht. Schalter lassen es offen, damit man die Wirkung sieht
function voMenu() {
  if (!ui.vmn) return ''; const z = (act, ic, t, ex) => '<button type="button" class="vo-mi" data-act="' + act + '"' + (ex || '') + '>' + ic + '<span>' + t + '</span></button>', an = (act, ic, t, on) => z(act, ic, t, ' role="switch" aria-checked="' + !!on + '"').replace('</button>', '<i aria-hidden="true"></i></button>');
  return '<div class="vo-mn" id="vomn" role="group" aria-label="Mehr zur Ansicht"><div class="vo-mz">' + z('vozoom', inIc.zout, 'Weiter weg', ' data-z="-1"') + z('vozoom', inIc.zin, 'Näher heran', ' data-z="1"') + z('vofit', voIc.alles, 'Alles zeigen') + '</div>' + an('vomode', inIc.wall, 'Wände niedrig', voM() === 'plan') + an('voras', voIc.zim, 'Raster beim Bauen', ui.vgr !== false) + an('nightview', MOONI, 'Nachtansicht', gsAn()) + an('voeig', voIc.haus, 'Auch vorn und in der Stadt zeigen', S.vo.a === 2) + z('klang', kgAn() ? TONA : TONZ, 'Musik und Geräusche') + '</div>';
}
function voMnZu(fok) { if (!ui.vmn) return false; ui.vmn = false; const m = document.getElementById('vomn'), b = document.querySelector('[data-act=vomenu]'); if (m) m.remove(); if (b) { b.setAttribute('aria-expanded', 'false'); if (fok) b.focus({preventScroll: true}); } return true; }
// --- Knöpfe
function voAct(act, b) {
  const D = b.dataset; if (act === 'vogo') { voGo(); return true; } if (!voNow()) return false;
  switch (act) {
    case 'voout': voOut(); return true;
    case 'votab': ui.vtab = D.t; render(); inFoc('.gstabs [data-t="' + D.t + '"]'); return true;
    case 'vowahl': voWahl(D.vt); return true;
    case 'vooff': { const t = ui.vt; voZu(); render(); if (!ui.fs) inFoc('#gscard [data-vt="' + t + '"]') || inFoc('#vosvg'); return true; }
    case 'vowz': if (D.t) { if (ui.vt !== D.t) voWahl(D.t); } else { voZu(); render(); } inFoc('.vo-ur [data-t="' + D.t + '"]'); return true;
    case 'voch': ui.vch = D.c; render(); inFoc('.vo-ch [data-c="' + D.c + '"]'); return true;
    case 'voras': ui.vgr = ui.vgr === false; render(); inFoc('[data-act=voras]'); return true;
    case 'vozdre': case 'vozkop': case 'vozweg': voZact(act); return true;
    case 'voeb': voEbene(D.e); inFoc('.vo-top [data-e="' + D.e + '"]'); return true;
    case 'vomenu': ui.vmn = !ui.vmn; render(); inFoc('[data-act=vomenu]'); return true;
    case 'voeig': S.vo.a = S.vo.a === 2 ? 0 : 2; save(); render(); inFoc('[data-act=voeig]'); return true;
    case 'vomode': ui.vm = voM() === 'plan' ? 'raum' : 'plan'; render(); inFoc('[data-act=vomode]'); return true;
    case 'voview': voDreh(1); return true;
    case 'vozoom': voZo(+D.z > 0 ? 1.35 : 1 / 1.35); return true;
    case 'vofit': ui.voC = null; voFit(); return true;
    case 'voundo': voUndo(false); return true;
    case 'voredo': voUndo(true); return true;
    case 'vorot': voRot(); return true;
    case 'voaway': voWegA(); return true;
    case 'vomore': { const e = S.vo.o[ui.vs]; if (!e) return true; const l = e[1], c = e[5], r = e[4]; voZu(); ui.vt = 'o:' + e[0]; if (e[0] === 'treppe') ui.vt = 'b:treppe'; ui.vfa = c; ui.vr = r; if (voM() !== 'dach') ui.vl = l; render(); return true; }
    case 'vocol': { const c = +D.c, i = ui.vs, e = S.vo.o[i]; if (e) voDo(() => { S.vo.o[i][5] = c; }); else { ui.vfa = c; ui.vgk = ''; render(); } inFoc('#gsbuy .indot[data-c="' + c + '"]'); return true; }
    case 'vodach': { const [l, i] = voDachW(), C = voRaum().hl[l] && voRaum().hl[l][i]; if (!C) return true; ui.vt = 'b:dach'; ui.vsd = l + ',' + i; ui.vs = -1; const s = voDachS(l, i), n = [D.f || s[0], D.c || s[1]]; voDo(() => { const r = voDachR(l, i); if (r) { r[2] = n[0]; r[3] = n[1]; } else S.vo.r.push([C[0][0], C[0][1], n[0], n[1]]); }); inFoc((b.closest('#gsbuy') ? '#gsbuy ' : '.gsshop ') + (D.f ? '[data-f="' + D.f + '"]' : '[data-c="' + D.c + '"]')); return true; }
    case 'voland': { const s = ui.vsl; if (s == null || !voLandOk(s)) return true; const p = voLandP(); if (voDo(() => { vt.n += p; S.vo.b = voLandB(s); S.vo.n++; }, 'Dein Grundstück ist jetzt ' + (S.vo.b[2] - S.vo.b[0] + (s % 2 ? 0 : 2)) + ' × ' + (S.vo.b[3] - S.vo.b[1] + (s % 2 ? 2 : 0)) + ' m groß.')) { ui.vsl = null; ui.voC = null; render(); } return true; }
  }
  return false;
}
// --- Ein Haus überall (v79): Was von oben gebaut ist, steht auch in der Stadt und im Bild von vorn.
// Gezeichnet wird mit derselben Szene, einmal schräg wie die Stadt (art s), einmal flach von vorn (art v). Daraus wird ein fertiges Foto,
// damit Tausende kleiner Flächen die beiden Bilder nicht bremsen. S.vo.a: 2 eigenes Haus zeigen, 0 das bisherige (seit v81 der Normalfall)
let voKein = false; // der Browser lässt keine fertigen Bilder zu, dann bleibt überall das bisherige Haus
const voEig = () => !VOZU && !voKein && voOk() && S.vo.a === 2 && Object.keys(S.vo.w).length + Object.keys(S.vo.f).length + S.vo.o.length > 0;
let voVs = '', voVn = 0; const voFo = {}, voFl0 = {}; // Fotos nach Schlüssel und das zuletzt fertige je Art
function voVer() { const o = S.vo, s = JSON.stringify([o.b, o.w, o.f, o.o, o.r, S.plot.wall, S.plot.roof, hfRf(S.plot), owns('chim'), owns('dog')]); if (s !== voVs) { voVs = s; voVn++; } return voVn; }
// Maße: j Blick wie IJ, s Maßstab, x0 y0 w h Ausschnitt in Einheiten der Szene, X Y wo der Nullpunkt im Bild liegt
const VOVY = 400; // so weit unten endet das Grundstück im Bild von vorn, davor liegt Rasen für die Tiere
function voMasz(art) {
  const [x0, y0, x1, y1] = S.vo.b, W = x1 - x0, H = y1 - y0, R = voRaum(), xs = [], ys = []; R.inn[0].forEach(c => { const p = voZ(c); xs.push(p[0]); ys.push(p[1]); });
  const br = xs.length ? Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) + 1 : 0, st = R.inn.filter(q => q.size).length, h = Math.max(430, st * VOH + br * 31 * (S.vo.r.some(r => VODSTE[r[2]]) ? 1.7 : 1) + (S.vo.o.some(e => voIt(e[0]).t === 'd') ? 90 : 0) + 150); let j = IJS, s, bis = 0;
  if (art === 'v') { const a = IC, b = 0.11; s = Math.min(690 / (100 * (W * a + H * b)), 290 / (IC * h)); const d = Math.min(0.17, 78 / (H * 100 * s)); j = [a, b, 0, d, IC]; bis = Math.ceil(62 / (d * 100 * s)); } else s = 192 / (Math.max(W, H) * 100) / 2;
  const sx = (x, y) => (j[0] * x - j[1] * y) * 100, sy = (x, y) => (j[2] * x + j[3] * y) * 100, l = sx(x0, y1) - 160 - bis * j[1] * 100, o = sy(x0, y0) - IC * h, r = sx(x1, y0) + 160, u = sy(x1, y1) + (art === 'v' ? 62 / s : 60);
  return {j, s, bis, x: l, y: o, w: r - l, h: u - o, X: art === 'v' ? 400 - s * (sx(x0, y1) + sx(x1, y0)) / 2 : 0, Y: art === 'v' ? VOVY - s * sy(0, y1) : 0};
}
function voFotoSvg(art, k, se, m) {
  const alt = [voFv, IJ, KR, KS, voQ]; let b; voFv = {k, se, bis: m.bis, I: null}; IJ = m.j; if (art === 'v') { KR = Math.hypot(m.j[0], m.j[1]); KS = m.j[3]; }
  try {
    b = voSzene(); let s = gsTint((b.defs + b.g + b.s).replace(/#ffd98c/g, 'rgb(255,217,140)'), k), li = '';
    if (voQ.q.lit) voQ.L.forEach(o => (o.it.li || []).forEach(l => { const a = iWo(o.r, l[0], l[1]), X = o.X + a[0], Y = o.Y + a[1], x = voSx(X, Y), y = voSy(X, Y, o.z + l[2]), y0 = voSy(X, Y, o.e[1] * VOH); li += gE(x, y, l[3] * 0.62, l[3] * 0.58, 'url(#vof-l)') + gE(x, y0, l[3] * 0.95, l[3] * (art === 'v' ? 0.3 : 0.55), 'url(#vof-l)', gO(0.75)); }));
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [m.x, m.y, m.w, m.h].map(gn).join(' ') + '">' + s + (li ? '<defs><radialGradient id="vof-l"><stop offset="0" stop-color="rgb(255,232,170)" stop-opacity=".85"/><stop offset=".4" stop-color="rgb(255,214,130)" stop-opacity=".35"/><stop offset="1" stop-color="rgb(255,206,110)" stop-opacity="0"/></radialGradient></defs>' + li : '') + '</svg>';
  } finally { [voFv, IJ, KR, KS, voQ] = alt; }
}
