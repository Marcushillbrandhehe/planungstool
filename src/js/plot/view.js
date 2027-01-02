// Mein Grundstück (v25): großes Bild mit Plus an freien Stellen, darunter der Shop mit Reitern und Kacheln
const LI = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + p + '</svg>';
const PLUSI = LI('<path d="M12 5v14M5 12h14"/>'), LOCKI = LI('<rect width="16" height="11" x="4" y="11" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'), XI = LI('<path d="M18 6 6 18M6 6l12 12"/>');
const SEAI = {
  spring: LI('<circle cx="12" cy="12" r="3"/><path d="M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5"/>'),
  summer: LI('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'),
  autumn: LI('<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>'),
  winter: LI('<path d="M12 2v20M3.34 7l17.32 10M20.66 7 3.34 17"/><path d="m9.5 4 2.5 2.5L14.5 4M9.5 20l2.5-2.5 2.5 2.5M3.4 10.2l3.4-.9-.9-3.4M20.6 13.8l-3.4.9.9 3.4M20.6 10.2l-3.4-.9.9-3.4M3.4 13.8l3.4.9-.9 3.4"/>')
};
const GTAB = [
  ['haus', 'Haus', 'Haus bauen', LI('<path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M15 21v-7H9v7"/>')],
  ['stil', 'Gestalten', 'Haus gestalten', LI('<rect width="16" height="6" x="2" y="2" rx="2"/><path d="M10 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect width="4" height="6" x="8" y="16" rx="1"/>')],
  ['garten', 'Garten', 'Garten anlegen', LI('<path d="M7 20h10M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>')],
  ['schmuck', 'Deko', 'Verschönern', SEAI.spring],
  ['ausbau', 'Ausbau', 'Weiter ausbauen', LI('<path d="M22 20v-9H2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2Z"/><path d="M18 11V4H6v7"/><path d="M15 22v-4a3 3 0 0 0-6 0v4"/><path d="M22 11V9M2 11V9M6 4V2M18 4V2M10 4V2M14 4V2"/>')],
  ['nacht', 'Nacht<span class="nlg">schätze</span>', 'Nachtschätze', LI('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>')]
];
const gsItems = g => (g === 'nacht' ? NSHOP : TSHOP.filter(it => it.g === g));
const cap1 = t => t.charAt(0).toUpperCase() + t.slice(1);
// offener Reiter; beim ersten Besuch der, in dem gerade etwas zu bauen ist
function gsTab() {
  if (!GTAB.some(t => t[0] === ui.gt)) { const it = SHOP.find(i => avail(i) && i.p <= S.coins) || SHOP.find(avail) || XSHOP.find(i => !owns(i.id)); ui.gt = it ? it.g : 'stil'; }
  return ui.gt;
}
// --- Reiter „Gestalten“ (v42): links die Gruppen, darunter Kacheln mit dem eigenen Haus. ui.hp ist die offene Gruppe.
// Ein Tipp zeigt die Auswahl im großen Bild, gekauft wird erst in der Karte. Was dir gehört, wechselst du mit einem Tipp
const HSG = [['hf', 'Häuser', 'Häuser'], ['bl', 'Blick', 'Blick auf das Haus'], ['stil', 'Stile', 'Fertige Stile'], ['wm', 'Wände', 'Wände', 'wall'], ['rf', 'Dachform', 'Dachform'], ['rt', 'Deckung', 'Dachdeckung', 'roof'], ['fe', 'Fenster', 'Fenster', 'ld'], ['ds', 'Haustür', 'Haustür', 'dc']];
const HSX = {
  hf: {mitte: 'Balkon über dem Eingang und ein runder Turm.', anfang: 'Wie dein erstes Haus, nur größer.', kompakt: 'Kurz und hoch, mit steilem Dach.', land: 'Unten Putz, oben Holz, mit überdachter Veranda.', winkel: 'Das Schlafzimmer steht vor, darüber ein Balkon und eine Uhr auf dem First.', giebel: 'Die Giebelseite schaut zur Straße.', ecke: 'Du siehst das Haus über Eck, mit einem großen Giebelfenster.', stock: 'Zwei volle Stockwerke unter einem flachen Dach mit Ziegeln.', villa: 'Zwei Stockwerke, ein Walmdach und ein runder Eckturm.', nurdach: 'Das Dach reicht bis zum Boden, der Giebel ist ganz aus Glas.', zwei: 'Ein rotes und ein blaues Backsteinhaus, innen verbunden.', wuerfel: 'Weiße und hölzerne Würfel mit Dachterrasse.', zauber: 'Krummes Dach, runde Fenster und ein schiefer Turm.', japan: 'Drei geschwungene Dächer, Papierfenster und rote Geländer.', schloss: 'Zwei runde Türme mit Fahnen und ein Balkon in der Mitte.'},
  bl: {schraeg: 'Das Haus ist ein wenig gedreht, der Weg läuft im Bogen zum Tor.', gerade: 'Du schaust genau auf die Haustür, der Weg läuft gerade zum Tor.'},
  wm: {putz: 'Glatter Putz.', holz: 'Bretter mit hellen Eckleisten.', klinker: 'Gebrannte Steine mit hellen Fugen.', fachwerk: 'Dunkle Balken auf hellem Putz.', stein: 'Große, unregelmäßige Steine.', platte: 'Glatte Platten wie an einem modernen Stadthaus.', leisten: 'Senkrechte Bretter mit schmalen Leisten.', schuppen: 'Kleine runde Holzschindeln.', block: 'Dicke Stämme, die an den Ecken überstehen.', quader: 'Große, glatt behauene Blöcke.', kachel: 'Gemusterte Kacheln wie in Lissabon.', efeu: 'Ganz zugewachsen, im Herbst wird sie rot.', lebkuchen: 'Mit Zuckerguss, Herzen und Bonbons.'},
  rf: {sattel: 'Zwei Schrägen und ein First.', schopf: 'Ein Satteldach, dem oben die Spitzen fehlen.', walm: 'Alle vier Seiten sind schräg.', mansard: 'Unten steil, oben flach.', flach: 'Darunter bekommt dein Haus einen zweiten Stock.', treppe: 'Die Giebelwand steigt in Stufen nach oben.', tonne: 'Rund wie eine alte Scheune.', pagode: 'Die Ecken biegen sich nach oben, mit Glöckchen.'},
  rt: {biber: 'Ziegel wie Fischschuppen.', pfanne: 'Geschwungene Ziegel in Reihen.', schiefer: 'Dünne Platten aus Stein.', schindel: 'Kleine Bretter aus Holz.', blech: 'Lange Bahnen mit Falz.', reet: 'Dicke Halme wie an der Nordsee.', gras: 'Gras und Blumen wachsen oben.', moench: 'Halbrunde Ziegel wie am Mittelmeer.', kupfer: 'Grün geworden wie auf alten Türmen.', bunt: 'Glasierte Ziegel in einem Rautenmuster.', zucker: 'Schokolade, Zuckerguss und Bonbons.'},
  fe: {sprosse: 'Mit Kreuz und Läden.', bogen: 'Oben rund.', raute: 'Viele kleine Scheiben.', rund: 'Wie Bullaugen, ohne Läden.', franz: 'Bis zum Boden, mit kleinem Gitter.', pano: 'Eine große Scheibe im dunklen Rahmen, ohne Läden.', spitz: 'Oben spitz wie in einer Burg.', papier: 'Holzgitter mit hellem Papier, ohne Läden.', glas: 'Eine Blume aus buntem Glas.'},
  ds: {bogen: 'Oben rund, mit Bullauge.', land: 'Oben Glas, unten Holz.', doppel: 'Zwei Flügel mit Glasbogen.', modern: 'Glatt, mit flachem Vordach.', stall: 'Zwei Flügel mit gekreuzten Balken.', schiebe: 'Holzgitter und Papier zum Schieben.', portal: 'Schweres Holz mit Eisenbändern.', zucker: 'Mit Zuckerstange und Herz.'},
  stil: {haus: 'So hast du angefangen.', schwede: 'Rote Bretter, weiße Läden und ein dunkles Dach.', fachwerk: 'Balken, Rautenfenster und ein Dach ohne Spitzen.', reet: 'Klinker unter einem dicken Reetdach.', villa: 'Mansarddach, Rundbögen und eine Doppeltür.', berg: 'Naturstein, Holzschindeln und rote Läden.', modern: 'Zwei Stockwerke, viel Glas und ein grünes Flachdach.', finca: 'Weißer Putz, runde Ziegel und blaue Läden.', strand: 'Hellblaue Holzschuppen und Fenster bis zum Boden.', block: 'Dicke Stämme und Schindeln wie im Wald.', hanse: 'Backstein mit Treppengiebel wie in Lübeck.', scheune: 'Rote Bretter, rundes Metalldach und ein Scheunentor.', cottage: 'Zugewachsen, mit Reet und Rautenfenstern.', altstadt: 'Gemusterte Kacheln und Fenster bis zum Boden.', tee: 'Geschwungenes Dach, Papierfenster und Schiebetür.', palais: 'Helle Quader, Buntglas und ein Dach mit Rauten.', schloss: 'Sandstein, Kupferdach und ein Burgportal.', lebkuchen: 'Lebkuchen, Zuckerguss und ganz viele Bonbons.'}
};
// Den Blick gibt es nur beim Haus, das im Raum gezeichnet ist
const hsGr = () => HSG.filter(g => g[0] !== 'bl' || hsOf(S.plot).hf === 'mitte'), hsG = () => hsGr().find(g => g[0] === ui.hp) || HSG[0];
const hsAlle = () => Object.assign({wall: S.plot.wall, roof: S.plot.roof}, hsOf(S.plot));
const hsStil = k => { const h = HSS.find(x => x[0] === k), o = {}; if (!h) return null; ['wall', 'roof'].concat(HSK).forEach(p => { if (p !== 'hf' && p !== 'bl') o[p] = HST[p].l[0][0]; }); return Object.assign(o, h[2]); };
const hsFehlt = k => { const o = hsStil(k); return Object.keys(o).filter(p => !hsHat(p, o[p])).map(p => p + '-' + o[p]); };
const hsIst = k => { const o = hsStil(k), a = hsAlle(); return Object.keys(o).every(p => o[p] === a[p]); };
const hsKost = (p, k) => (p === 'stil' ? hsFehlt(k).reduce((a, x) => a + hsPreis(x), 0) : hsHat(p, k) ? 0 : hsOpt(p, k)[2]);
const hsNeed = p => (p === 'stil' ? ['walls', 'roof', 'win', 'door'] : [HST[p].need]).filter(id => !owns(id));
const hsNam = (p, o) => (p === 'stil' ? o[1] : HST[p].f ? HST[p].n + ' ' + o[1] : p === 'fe' ? {bogen: 'Rundbogenfenster', franz: 'Bodentiefe Fenster', pano: 'Panoramafenster', spitz: 'Spitzbogenfenster', glas: 'Buntglasfenster'}[o[0]] || o[1] : o[1]);
// Auswahl wie rf-walm oder stil-reet in ein Grundstück eintragen
const hsSetz = (P, p, k) => { const o = p === 'stil' ? hsStil(k) : {[p]: k}; Object.keys(o).forEach(x => hsMit(P, x, o[x])); return P; };
const hsWahl = v => { const m = /^stil-([a-z]+)$/.exec(v), s = m && HSS.find(h => h[0] === m[1]); if (s) return {id: v, part: 'stil', c: s}; const r = hsRe.exec(v), c = r && hsOpt(r[1], r[2]); return c ? {id: v, part: r[1], c} : null; };
const hsTf = () => { const k = hsOf(S.plot).dc; return k === 'gruen' ? GDOOR : hsOpt('dc', k)[3]; };
const hsBox = id => (id === 'stil' ? [GBOX.roof[0], GBOX.roof[1], GBOX.roof[2], 341] : GBOX[id]);

function paint(part, c) {
  const st = part === 'stil', info = st ? HSS.find(h => h[0] === c) : hsOpt(part, c); if (!info) return;
  const need = hsNeed(part), pr = hsKost(part, c), neu = st ? hsFehlt(c) : pr ? [part + '-' + c] : [], name = st ? 'Stil ' + info[1] : hsNam(part, info), da = () => (st ? hsIst(c) : hsCur(part) === c);
  if (need.length) { toast(needTxt(need[0]) + '.'); return; }
  const refocus = () => { const el = document.querySelector('.gsshop [data-part="' + part + '"][data-c="' + c + '"]'); if (el) el.focus({preventScroll: true}); };
  if (S.coins < pr) { toast('Dir fehlen noch ' + tsd(pr - S.coins) + ' Taler.'); return; }
  if (!pr && da()) { if (ui.gs) { ui.gs = ''; render(); refocus(); } return; }
  const alt = hsAlle();
  S.coins -= pr; neu.forEach(k => { S.plot.own[k] = today(); }); hsSetz(S.plot, part, c); if (pr) coinLog(-pr, name); ui.gs = '';
  save(); render(); refocus();
  if (pr || st) toast((st ? info[1] : name) + (pr ? ' gekauft.' : ' gewählt.'), 'Rückgängig', () => {
    if (!neu.every(k => S.plot.own[k])) return;
    const war = da(); neu.forEach(k => { delete S.plot.own[k]; }); S.coins += pr;
    if (part === 'hf') { if (war) hfWechsel(S.plot, hsHat('hf', alt.hf) ? alt.hf : 'mitte'); if (pr && S.plot.sf) { delete S.plot.sf[c]; if (!Object.keys(S.plot.sf).length) delete S.plot.sf; } }
    else { const n = hsAlle(); Object.keys(alt).forEach(p => { if (war || !hsHat(p, n[p])) hsMit(S.plot, p, hsHat(p, alt[p]) ? alt[p] : HST[p].l[0][0]); }); }
    if (pr) { const i = S.coinLog.findIndex(e => e.n === -pr && e.w === name); if (i >= 0) S.coinLog.splice(i, 1); }
    save(); render();
  });
}
// Was man zu einem Haus vor dem Kaufen wissen sollte
const hfHin = k => (owns('tower') || !HF[k] ? '' : 'Den Turm baust du unter Haus dazu. ') + (HFS[k] && !HFS[k].mit ? 'Farben und Wände sind dabei, dein Stil kommt beim Zurückwechseln wieder.' : 'Dein Stil bleibt.');
// Karte zur Auswahl
function hsKarte(sel, box, go) {
  const p = sel.part, k = sel.c[0], pr = hsKost(p, k), short = pr - S.coins, nm = hsNam(p, sel.c), need = hsNeed(p)[0], tx = (HSX[p] || {})[k] || '', teil = p === 'stil' && pr && hsFehlt(k).length < Object.keys(hsStil(k)).filter(x => hsPreis(x + '-' + hsStil(k)[x])).length;
  if (need) return box(nm, '<p>' + tx + '</p><p class="gsneed">' + needTxt(need) + '.</p>', '<button type="button" class="btn" data-act="gssel" data-it="' + need + '">' + ITEM[need].n + ' ansehen</button>', ' glk');
  const t = short > 0 ? gsLack(short) : (tx ? tx + ' ' : '') + (p === 'hf' ? hfHin(k) : p === 'stil' ? (teil ? 'Du zahlst nur, was dir davon noch fehlt.' : 'Alles auf einmal, einzelne Teile tauschst du danach.') : 'Einmal bezahlen, danach wechselst du kostenlos.');
  return box(nm, '<p>' + t + '</p>', go('paint', 'data-part="' + p + '" data-c="' + k + '"', COIN, pr, short, nm + ' für ' + tsd(pr) + ' Taler kaufen'), short > 0 ? ' short' : '');
}
// Kleine Bilder: das eigene Haus mit genau dieser Auswahl. Jedes bringt nur die Verläufe mit, die es braucht
const hsV = (p, G) => { const b = G.b, f = G.vf[0]; return (G.bild && G.bild[p]) || {wm: [b.x0 - 6, 206, 146, 104], rt: [b.X(200), b.f + 2, 180, 114], fe: [f.x - 52, 225, 104, 78], ds: [340, 226, 140, 106]}[p] || G.ganz || [b.X(117) - 12, b.f - 20, b.X(664) - b.X(117) + 24, 356 - b.f]; }, hsTM = {};
// Ein ganzes Haus mit Turm und Schornstein: alle etwa gleich groß, die breiten etwas kleiner
const hfBild = q => { const B = hfKasten(q)[0], l = ['walls', 'roof', 'tower', 'chim'].map(k => B[k]), a = Math.min(...l.map(r => r[0])) - 8, e = Math.max(...l.map(r => r[2])) + 8, o = Math.min(...l.map(r => r[1])) - 4, w = Math.max(e - a, 430); return [(a + e - w) / 2, Math.min(o, 40), w, (q.G.vs ? 355 : 350) - Math.min(o, 40)].map(gn); };
const hsNah = p => !['hf', 'bl', 'stil', 'rf'].includes(p);
let hsTn = 0;
function hsNur(d, s) {
  const all = {}, da = []; d.replace(/<(linearGradient|radialGradient|pattern|filter|clipPath|mask|symbol)\b[^>]*\bid="hg-(\w+)"[\s\S]*?<\/\1>/g, (a, t, id) => { all[id] = a; });
  const hol = t => t.replace(/#hg-(\w+)/g, (a, id) => { if (all[id] && !da.includes(id)) { da.push(id); hol(all[id]); } }); hol(s); return '<defs>' + da.map(id => all[id]).join('') + '</defs>';
}
function hsTh(p, k) {
  const P = hsSetz(Object.assign({own: Object.assign({fund: 1, walls: 1, roof: 1, win: 1, door: 1}, p === 'hf' ? {tower: 1, chim: 1, dormer: 1} : p === 'bl' ? {tower: 1, chim: 1, grass: 1, path: 1} : {}), wall: S.plot.wall, roof: S.plot.roof, st: S.plot.st}, S.plot.sf ? {sf: S.plot.sf} : {}), p, k); if (p === 'rt' && P.st && P.st.rf === 'flach') hsMit(P, 'rf', 'sattel');
  const key = p + JSON.stringify([P.wall, P.roof, P.st]);
  if (!hsTM[key]) {
    if (Object.keys(hsTM).length > 80) Object.keys(hsTM).forEach(x => { delete hsTM[x]; });
    const q = gsCtx(P, 'day', 'summer', {}), b = p === 'hf' ? hfBild(q) : p === 'bl' ? [150, 8, 520, 450] : hsV(p, q.G), g = GORD.filter(id => P.own[id]).map(id => GPART[id](q)).join('').replace(/ class="[^"]*"/g, '');
    hsTM[key] = '<svg viewBox="' + b.join(' ') + '"' + (hsNah(p) ? ' preserveAspectRatio="xMidYMid slice"' : p === 'hf' ? ' preserveAspectRatio="xMidYMax meet"' : '') + ' focusable="false">' + (hsNur(gsDefs(q), g) + g).replace(/hg-/g, 'h' + (++hsTn) + '-') + '</svg>';
  }
  return '<span class="gsth' + (hsNah(p) ? ' nah' : '') + '" aria-hidden="true">' + hsTM[key] + '</span>';
}
function hsTile(p, o) {
  const k = o[0], id = p + '-' + k, need = hsNeed(p)[0], pr = hsKost(p, k), da = !need && (p === 'stil' ? hsIst(k) : hsCur(p) === k), sel = ui.gs === id, short = pr > S.coins, vor = gsSel(), an = sel || (da && !(vor && (vor.part === p || vor.part === 'stil')));
  const st = need ? '<span class="gst glk">' + LOCKI + 'erst ' + ITEM[need].n + '</span>' : da ? '<span class="gst gow">gewählt</span>' : !pr ? '<span class="gst hsd">gehört dir</span>' : '<span class="gst ' + (short ? 'short' : 'can') + '">' + COIN + tsd(pr) + '<span class="vh"> Taler</span></span>';
  return '<button type="button" class="gstile ' + (need ? 'is-lock' : da || !pr ? 'is-own' : short ? 'is-short' : 'is-can') + '" ' + (need || pr ? 'data-act="gssel" data-it="' + id + '"' : 'data-act="paint"') + ' data-part="' + p + '" data-c="' + k + '" aria-pressed="' + an + '">' + hsTh(p, k) + '<b>' + o[1] + '</b>' + st + '</button>';
}
const hsN = () => ['hf', 'wm', 'rf', 'rt', 'fe', 'ds'].reduce((a, p) => [a[0] + HST[p].l.filter(o => hsHat(p, o[0])).length, a[1] + HST[p].l.length], [0, 0]);
// Hat das Haus ein Dach, das zu ihm gehört?
const hfDach = () => !!(HF[hsOf(S.plot).hf] || {}).dach;
function hsTipp(p) {
  const o = hsOf(S.plot);
  if (p === 'hf') return 'Jedes Haus kaufst du einmal, danach ziehst du kostenlos um. Zimmer, Möbel und alles im Garten bleiben, wie sie sind.';
  if (p === 'bl') return 'Wechsle, so oft du magst, das kostet nichts. Haus, Garten und Weg drehen sich mit.';
  if (p === 'stil') return 'Ein Stil ändert alles auf einmal. Du zahlst nur, was dir davon noch fehlt, und mischst danach frei weiter.';
  if (p === 'rt' && hfRf(S.plot) === 'flach') return 'Auf dem Flachdach siehst du davon nur das Gründach. Die Dachfarbe gilt für den Rand.';
  if (p === 'rt') return 'Reet, Gründach, Kupfer und Zuckerguss behalten ihre eigene Farbe. Eine neue Dachfarbe kostet einmalig ' + PAINTP + ' Taler.';
  if (p === 'fe') return (['rund', 'pano', 'papier'].includes(o.fe) ? 'Zu diesen Fenstern gibt es keine Läden. ' : '') + 'Eine neue Farbe kostet einmalig ' + PAINTP + ' Taler, danach wechselst du kostenlos.';
  if (p === 'rf' && hfDach()) return 'Dieses Haus hat sein eigenes Dach. Deckung und Farbe suchst du unter Deckung aus.';
  return p === 'rf' ? 'Solaranlage, Schornstein und Dachgaube passen sich der Form an.' : 'Eine neue Farbe kostet einmalig ' + PAINTP + ' Taler, danach wechselst du kostenlos.';
}
function hsTab() {
  const g = hsG(), p = g[0], l = p === 'stil' ? HSS : HST[p].l, mix = HSS.find(h => hsIst(h[0]));
  return '<div class="gsgrid hsg"><div class="hsch n' + hsGr().length + '" role="group" aria-label="Was möchtest du gestalten?">' + hsGr().map(x => '<button type="button" data-act="hspart" data-p="' + x[0] + '" aria-pressed="' + (x === g) + '"><b>' + x[1] + '</b><span>' + (x[0] === 'stil' ? (mix ? mix[1] : 'eigene Mischung') : hsOpt(x[0], hsCur(x[0]))[1]) + '</span></button>').join('') + '</div><div class="gstiles hs n' + l.length + '" role="group" aria-label="' + g[2] + '">' + (p === 'rf' && hfDach() ? '' : l.map(o => hsTile(p, o)).join('')) + '</div>' +
    (g[3] ? '<div class="paints">' + swatches(g[3]) + '<p class="small mute">' + hsTipp(p) + '</p></div>' : '<p class="small mute hstp">' + hsTipp(p) + '</p>') + '</div>';
}
function hsGeh(p) { ui.hp = p; ui.gs = ''; render(); const b = document.querySelector('.hsch [data-p="' + p + '"]'); if (b) b.focus({preventScroll: true}); }
// Auswahl: ein Teil aus dem Shop, eine Farbe wie wall-salbei, eine Dachform wie rf-walm, ein Stil wie stil-reet, ein Loch im Rasen wie hole-b oder ein Maulwurfshügel wie hill-l
function gsSel() {
  const v = ui.gs || '', it = ITEM[v]; if (it) return {id: v, it};
  const h = /^hole-([a-d])$/.exec(v); if (h) return S.plot.ho[h[1]] ? {id: v, hole: h[1]} : null;
  const mh = /^hill-([lrab])$/.exec(v); if (mh) return S.plot.mh[mh[1]] ? {id: v, hill: mh[1]} : null;
  return hsWahl(v);
}
// Vorschau: das gewählte Teil und alles, was ihm noch fehlt
function gsGhost(sel) { const a = []; if (sel && sel.it) for (let i = sel.it; i && !owns(i.id); i = i.req ? ITEM[i.req] : null) a.unshift(i.id); if (sel && sel.part) hsNeed(sel.part).forEach(n => { for (let i = ITEM[n]; i && !owns(i.id); i = i.req ? ITEM[i.req] : null) if (!a.includes(i.id)) a.unshift(i.id); }); return a; }
const gsWorkT = n => { const m = Math.ceil(n * 2 / 5) * 5; return dur(m) + ' Aufgabenzeit'; };
// Tag, an dem allein der Serienbonus n Taler gebracht hat, wenn ab jetzt jeder Tag zählt; ganztägige Termine pausieren die Serie
function bonWhen(n) {
  const i = bonInfo(); let k = today(), t = i.n, sum = 0;
  if (i.paid) { t++; k = addD(k, 1); }
  for (let j = 0; j < 400; j++, k = addD(k, 1)) { if (calOffS(k)) continue; sum += bonOf(t++); if (sum >= n) break; }
  return k;
}
function gsSoon(n) {
  const k = bonWhen(n), d = pYmd(k), t = today();
  return 'Dir fehlen noch ' + tsd(n) + ' Taler. ' + (streak() ? 'Mit deiner Serie' : 'Mit einer Serie ab heute') + ' hast du sie spätestens ' + (k === t ? 'heute' : k === addD(t, 1) ? 'morgen' : 'am ' + d.getDate() + '. ' + MONTHS[d.getMonth()]) + '.';
}
const gsLack = (n, night, big) => (big && n > 90 ? gsSoon(n) : night ? 'Dir fehlen noch ' + n + ' Nachttaler, also mindestens ' + (Math.ceil(n / 15) === 1 ? 'ein Abend' : Math.ceil(n / 15) + ' Abende') + ' mit weggelegtem Handy.' : 'Dir fehlen noch ' + tsd(n) + ' Taler, das sind etwa ' + gsWorkT(n) + '.');
const gsSince = id => { const d = S.plot.own[id]; return typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) ? ' am ' + dLabel(d) : ''; };
// Karte zur Auswahl: auf breiten Bildschirmen neben dem Teil im Bild, sonst als Leiste unter dem Bild
let gsLast = ''; // die Karte blendet nur bei einer neuen Auswahl ein, nicht bei jedem Neuzeichnen
// Haus und Garten stehen: in ihren Reitern gibt es nichts mehr zu bauen, der Weg führt zum Ausbau
const gsNext = () => (!['stil', 'ausbau', 'nacht'].includes(gsTab()) && SHOP.every(it => owns(it.id)) && !XSHOP.every(it => owns(it.id)) ? 'Haus und Garten stehen. Weiter geht es unter <button type="button" class="link" data-act="gstab" data-t="ausbau">Ausbau</button>.' : '');
function gsBuyBox() {
  const sel = gsSel(), fresh = gsLast !== (ui.gs || ''); gsLast = ui.gs || '';
  const x = '<button type="button" class="gsx" data-act="gsoff" aria-label="Auswahl schließen">' + XI + '</button>';
  const box = (t, p, b, cls) => '<div class="gsbuy' + (cls || '') + (fresh ? ' in' : '') + '" id="gsbuy" role="group" aria-label="' + t + '" tabindex="-1"><div class="gsbt"><h3>' + inShy(t) + '</h3>' + p + '</div><div class="gsbb">' + b + '</div>' + x + '</div>';
  const go = (act, d, ic, n, short, lab) => '<button type="button" class="btn pri gsgo" ' + d + ' data-act="' + act + '"' + (short > 0 ? ' disabled' : '') + ' aria-label="' + lab + '"><span>' + (act === 'fill' ? 'Zuschütten' : act === 'hill' ? 'Abtragen' : 'Kaufen') + '</span><i>' + ic + tsd(n) + '</i></button>';
  if (!sel) {
    const c = S.coins, av = TSHOP.filter(avail).sort((a, b) => a.p - b.p), can = av.filter(it => it.p <= c), night = gsTab() === 'nacht';
    if (gsNext()) return '<div class="gsbuy none" id="gsbuy"><p>' + gsNext() + '</p><span class="vo-zw">' + inBtnOut('btn') + '</span></div>';
    return '<div class="gsbuy none" id="gsbuy"><p>' + (gsTab() === 'stil' ? (owns('walls') ? 'Tipp auf eine Kachel, dann siehst du sie schon an deinem Haus.' : 'Ansehen kannst du alles schon. Zum Kaufen braucht dein Haus zuerst Wände und ein Dach.') : night ? 'Tipp auf ein Plus im Bild oder auf eine Kachel. Nachtschätze gibt es nur für Nachttaler.' : can.length ? 'Tipp auf ein Plus im Bild oder auf eine Kachel, dann siehst du das neue Teil schon an seinem Platz.' : av.length ? 'Tipp auf ein Plus im Bild. So siehst du vorab, wie es aussehen wird.' : 'Alles gebaut. Unter <button type="button" class="link" data-act="gstab" data-t="stil">Gestalten</button> gibst du deinem Haus einen neuen Stil.') + '</p><span class="vo-zw">' + inBtnOut('btn') + '</span></div>';
  }
  if (sel.hole) {
    const sh = FIXP - S.coins;
    return box('Loch im ' + lawnW(), '<p>' + (sh > 0 ? gsLack(sh) + ' Das Wildschwein bleibt, bis alle Löcher zu sind.' : holeWhy(S.plot.ho[sel.hole])) + '</p>', go('fill', 'data-z="' + sel.hole + '"', COIN, FIXP, sh, 'Loch für ' + FIXP + ' Taler zuschütten'), ' brk');
  }
  if (sel.hill) {
    const sh = MOLP - S.ncoins;
    return box('Maulwurfshügel', '<p>' + (sh > 0 ? hillLack() : hillWhy(S.plot.mh[sel.hill])) + '</p>', go('hill', 'data-z="' + sel.hill + '"', MOON, MOLP, sh, 'Hügel für ' + MOLP + ' Nachttaler abtragen'), ' nbrk');
  }
  if (sel.part) {
    return hsKarte(sel, box, go);
  }
  const it = sel.it, short = it.p - balOf(it);
  if (owns(it.id)) return box(it.n, '<p>' + it.d + '</p><p class="gsown">' + cap1(it.v) + gsSince(it.id) + '</p>', it.id === 'door' && inOk() ? '<button type="button" class="btn pri" data-act="ingo">Hineingehen</button>' : it.id === 'fence' && !owns('heck') ? '<button type="button" class="btn" data-act="gssel" data-it="heck">Zur hohen Hecke ausbauen</button>' : it.id === 'dog' && !owns('dog2') ? '<button type="button" class="btn" data-act="gssel" data-it="dog2">Zweiten Hund ansehen</button>' : it.id === 'wurf' ? '<button type="button" class="btn" data-act="wurf" aria-pressed="' + wuAn() + '">' + wuWort(wuAn()) + '</button>' : '', ' gow');
  if (it.req && !owns(it.req)) return box(it.n, '<p>' + it.d + '</p><p class="gsneed">' + needTxt(it.req) + '.</p>', '<button type="button" class="btn" data-act="gssel" data-it="' + it.req + '">' + ITEM[it.req].n + ' ansehen</button>', ' glk');
  return box(it.n, '<p>' + (short > 0 ? gsLack(short, it.night, it.g === 'ausbau') : it.d) + '</p>', go('buy', 'data-it="' + it.id + '"', it.night ? MOON : COIN, it.p, short, it.n + ' für ' + tsd(it.p) + ' ' + curOf(it) + ' kaufen'), short > 0 ? ' short' : '');
}
// Ist an einer Stelle ein Loch, rücken die Plus-Zeichen daneben zur Seite, damit sie weder Schaufel noch Wildschwein verdecken
const GPINH = {a: {heck: [660, 290], pond: [202, 398], ducks: [206, 384], fence: [752, 344], fount: [58, 346]}, b: {grass: [556, 352], bench: [276, 346]}, c: {flowers: [560, 364], dog2: [540, 350]}, d: {dog2: [540, 350], veg: [624, 354], fly: [628, 334], dog: [728, 350]}};
// Dasselbe neben einem Maulwurfshügel. Mit 1 fällt das Plus auf dem Handy weg, dort ist zu wenig Platz (im Shop steht es weiter)
const GPINM = {r: {dog2: [540, 350, 1]}, l: {pond: [230, 394, 1], ducks: [232, 384, 1], grass: [322, 430]}, b: {dog2: [540, 350, 1], veg: [688, 386, 1], fly: [668, 350, 1], hedge: [728, 300], grass: [540, 356]}};
const pinAt = id => { const m = hills(S.plot).find(k => GPINM[k] && GPINM[k][id]), z = holes(S.plot).find(k => GPINH[k][id]); return m ? GPINM[m][id] : z ? GPINH[z][id] : id === 'veg' && owns('dog') ? bedPoint(672,384) : GPIN[id]; };
// Steht ein Maulwurf neben dem Loch, sitzt die Schaufel für das Loch darüber statt daneben
const HPINM = {a: ['l', 12, -33], d: ['r', -12, -33]}, hoPin = z => { const k = BZ[z], m = HPINM[z], b = m && S.plot.mh[m[0]]; return b ? [k.h[0] + m[1], k.h[1] + m[2], ' hm'] : z === 'd' ? [682, 397, ' hm'] : [k.h[0] + k.d * 46, k.h[1] - 16, '']; };
// Knöpfe im Bild: ein Plus je freier Stelle des offenen Reiters, eine Schaufel je Loch im Rasen und je Maulwurfshügel
function gsPins(sel, q) {
  const gh = gsGhost(sel);
  return '<div class="gspins">' + stPin({k: fwMe() ? 'night' : gsK(), win: gsSea() === 'winter'}) + (sel && sel.part || (gsTab() === 'stil' && ui.hp === 'ds') ? '' : voVornJa(sel) ? voPinT() : inPin()) + gsItems(gsTab()).filter(it => avail(it) && !gh.includes(it.id) && !(voVornJa(sel) && VOWEG.includes(it.id))).map(it => {
    const ok = it.p <= balOf(it), p = pinAt(it.id);
    return '<button type="button" class="gspin' + (ok ? ' can' : '') + (it.night ? ' nt' : '') + (p[2] ? ' mz' : '') + '" data-act="gssel" data-it="' + it.id + '" style="--x:' + p[0] + ';--y:' + p[1] + '" aria-label="' + it.n + ' ansehen, ' + tsd(it.p) + ' ' + curOf(it) + '"><i>' + PLUSI + '</i><span aria-hidden="true">' + it.n + ' <b>' + (it.night ? MOON : COIN) + tsd(it.p) + '</b></span></button>';
  }).join('') + holes(S.plot).filter(z => !(sel && sel.hole === z)).map(z => {
    const k = BZ[z], pn = hoPin(z); // die Schaufel sitzt neben dem Loch, auf der Seite ohne Wildschwein; das Loch selbst nimmt den Klick mit an
    return '<button type="button" class="gspin fix' + (k.d < 0 || z === 'd' ? ' lf' : '') + (ui.bin && ui.bin.z.includes(z) ? ' in' : '') + pn[2] + '" data-act="gssel" data-it="hole-' + z + '" style="--x:' + pn[0] + ';--y:' + pn[1] + '" aria-label="Loch vom ' + dLabel(S.plot.ho[z]) + ' zuschütten, ' + FIXP + ' Taler"><i>' + SHOVEL + '</i><span aria-hidden="true">Loch zuschütten <b>' + COIN + FIXP + '</b></span></button>';
  }).join('') + wuBtn() + boBtn() + hillPins(sel) + moleBtn() + gsVzBtn(vzShown()) + vpBtns(q) + '</div>';
}
const SHOVEL = LI('<path d="M21.56 4.56a1.5 1.5 0 0 1 0 2.122l-.47.47a3 3 0 0 1-4.212-.03 3 3 0 0 1 0-4.243l.44-.44a1.5 1.5 0 0 1 2.121 0z"/><path d="M3 22a1 1 0 0 1-1-1v-3.586a1 1 0 0 1 .293-.707l3.355-3.355a1.205 1.205 0 0 1 1.704 0l3.296 3.296a1.205 1.205 0 0 1 0 1.704l-3.355 3.355a1 1 0 0 1-.707.293z"/><path d="m9 15 7.879-7.878"/>');
// Das Wildschwein im Bild ist ein Knopf und führt zu dem Loch, an dem es steht
function boBtn() {
  const l = holes(S.plot); if (!l.length) return '';
  const z = l[0], b = BZ[z].b;
  return '<button type="button" class="gsboar' + (z === 'a' ? ' l' : z === 'd' ? ' r' : '') + '" data-act="gssel" data-it="hole-' + z + '" style="--x:' + (b[0] + BZ[z].d * 6) + ';--y:' + b[1] + '" aria-label="Wildschwein vertreiben: ' + (l.length > 1 ? 'alle ' + l.length + ' Löcher' : 'Loch') + ' zuschütten"><span aria-hidden="true">' + (l.length > 1 ? 'Es bleibt, bis alle Löcher zu sind' : 'Wildschwein vertreiben') + '</span></button>';
}
// Neue Löcher, die im Bild noch nicht zu sehen waren: Dann rennt das Wildschwein herein. Wird mittendrin neu gezeichnet,
// läuft die Bewegung dort weiter, wo sie war (--bt und --ot: vergangene Zeit). S.plot.bs merkt sich die schon gezeigten Löcher
function boNew(P) {
  const l = holes(P), now = performance.now(), o = ui.bin; ui.bin = null;
  if (view !== 'haus' || ui.arr || gsCalm()) return null;
  const nw = l.filter(z => !(S.plot.bs || []).includes(z + P.ho[z]));
  if (!nw.length) return ui.bin = o && now - o.t < 5200 && o.z.every(z => l.includes(z)) ? o : null;
  return ui.bin = {z: nw, t: now};
}
// Zuschütten dauert 4 Sekunden, ein Wildschwein, das zum nächsten Loch wechselt, braucht etwas länger
const BOUT = 4200, boOut = () => (ui.bout = ui.bout && !gsCalm() && performance.now() - ui.bout.t < BOUT + (holes(S.plot).length ? 1000 : 0) ? ui.bout : null);
const boVar = q => { const f = v => ((performance.now() - v) / 1000), o = q.bout ? f(q.bout.t) : 0; return (q.bin ? '--bt:' + f(q.bin.t).toFixed(2) + 's;' : q.bout ? '--bt:' + (o - 1.9).toFixed(2) + 's;' : '') + (q.bout ? '--ot:' + o.toFixed(2) + 's;' : ''); };
function boSeen() {
  const l = holes(S.plot).map(z => z + S.plot.ho[z]), o = S.plot.bs || [];
  if (l.length === o.length && l.every(id => o.includes(id))) return;
  if (l.length) S.plot.bs = l; else delete S.plot.bs;
  save();
}
// Bewegung über dem Bild: Rauch, Wasser, Laub, Blüten, Schmetterlinge und Schnee
function gsFx(q, t) {
  const at = (x, y) => '--x:' + x + ';--y:' + y, dl = (d, i, n) => 'animation-delay:-' + ((t + d * i / n) % d).toFixed(2) + 's;animation-duration:' + d + 's', own = q.own, W = q.win, day = q.k === 'day' || q.k === 'eve'; let s = '';
  if (own('chim')) { const n = W ? 6 : 4, d = W ? 8 : 9, c = q.G.ch || [0, 0], z = c[2] || 1; for (let i = 0; i < n; i++) s += '<i class="gs-sm" style="' + at(gn((i % 2 ? 480 : 470) * z + c[0]), gn(60 * z + c[1] + hfDy(q.G, 475 * z + c[0]))) + ';' + dl(d, i, n) + '"></i>'; }
  if (own('pond') && !W) [[136, 389, 26], [196, 387, 20], [158, 404, 30], [224, 396, 16], [178, 396, 18]].forEach((p, i) => { s += '<i class="gs-gl" style="' + at(p[0], p[1]) + ';--w:' + p[2] + ';' + dl(4.6 + i * 0.7, i, 5) + '"></i>'; });
  if (day && own('win') && own('roof') && hsGie(q) && q.G.gf) s += '<i class="gs-st" style="' + at(gn(q.G.gf[0] - 3), gn(q.G.gf[1] - 4)) + ';' + dl(9, 1, 2) + '"></i>';
  if (own('pond') && W) [[138, 390], [186, 386], [214, 396], [160, 402]].forEach((p, i) => { s += '<i class="gs-st" style="' + at(p[0], p[1]) + ';' + dl(5 + i, i, 4) + '"></i>'; });
  if (own('fount') && !W) [[-17, 0], [-9, 1], [9, 2], [17, 3]].forEach(p => { s += '<i class="gs-dr' + (q.lit ? ' lit' : '') + '" style="' + at(60 + p[0], 366) + ';' + dl(1.5, p[1], 4) + '"></i>'; });
  if (q.se === 'autumn') { const src = own('tree') ? [[50, 236], [92, 262], [122, 226], [70, 250], [30, 230], [106, 250]] : [[60, 120], [520, 90], [700, 140]]; src.forEach((p, i) => { s += '<i class="gs-lf" style="' + at(p[0], p[1]) + ';--c:' + ['#d9652a', '#eea23a', '#c8472a', '#f2be4a'][i % 4] + ';--h:' + (own('tree') ? 344 + i * 5 - p[1] : 300) + ';' + dl(7 + i % 3, i, src.length) + '"></i>'; }); }
  if (q.se === 'spring' && own('tree')) [[44, 244], [84, 262], [124, 236], [66, 258], [104, 256]].forEach((p, i) => { s += '<i class="gs-lf pt" style="' + at(p[0], p[1]) + ';--c:#fbc6d6;--h:' + (346 + i * 6 - p[1]) + ';' + dl(8 + i % 3, i, 5) + '"></i>'; });
  if (day && q.k === 'day' && (q.se === 'spring' || q.se === 'summer')) { const bf = [[own('flowers') ? 512 : 300, own('flowers') ? 340 : 390, '#f59e42', 19], [own('boxes') ? gn(q.G.vf[0].x - 2) : 640, own('boxes') ? 262 : 330, '#7aa7f0', 23]]; bf.forEach((p, i) => { s += '<i class="gs-bf" style="' + at(p[0], p[1]) + ';--c:' + p[2] + ';' + dl(p[3], i, 2) + '"><b></b><b></b></i>'; }); }
  if (q.k === 'day' && !W) s += '<svg class="gs-fl" viewBox="0 0 90 40" style="' + dl(64, 1, 3) + '">' + [[10, 22], [28, 12], [30, 30], [50, 6], [54, 24]].map((p, i) => '<path class="gs-wg" style="animation-delay:-' + (i * 0.27).toFixed(2) + 's" d="M' + (p[0] - 6) + ' ' + (p[1] - 3) + 'q4-2 6 3q2-5 6-3" fill="none" stroke="#51617a" stroke-width="1.6" stroke-linecap="round"/>').join('') + '</svg>';
  if (q.k === 'night') s += '<i class="gs-ss" style="' + dl(17, 0, 1) + '"></i>';
  if (W) s += [[1, 15], [2, 11], [3, 8]].map(p => '<i class="gs-sn s' + p[0] + '" style="' + dl(p[1], 0, 1) + '"></i>').join('');
  return s;
}
const gsSea = () => (SEAS.includes(ui.sea) ? ui.sea : seasonOf(today()));
function gsStage() {
  hfBoxen();
  const sel = gsSel(), gh = gsGhost(sel); let P = Object.assign({}, S.plot, {vz: vzShown(), vp: S.vz.p});
  if (sel && sel.part) hsSetz(P, sel.part, sel.c[0]);
  if (voVornJa(sel)) P = voVorn(P);
  const fw = fwMe(), k = gh.includes('fly') || gh.includes('aurora') ? 'night' : gsK(), q = Object.assign(gsCtx(P, k, gsSea(), {gh, nw: ui.gnew}), {fall: vpFall, arr: ui.arr, bin: boNew(P), bout: boOut(), min: moNew(P), mout: moOut(), fw: !!fw}), sky = gsSky(q), t = performance.now() / 1000, c = q.k === 'night' ? 0.5 : q.k === 'dusk' ? 0.75 : 1;
  // Sonne, Mond und der Sternenhimmel hängen nur von Zeit, Jahreszeit
  // und Bildgröße ab. Bei einer Vorschau ohne Szenenwechsel bleiben sie erhalten.
  const sceneKey=(P.eig?'eig':'')+q.k+q.se+P.wall+P.roof+HSK.map(p=>(P.st&&P.st[p])||'').join('');
  const keepSky=gsOld?.key===sceneKey&&gsOld.w.dataset.full===String(!!ui.fs)&&!!gsOld.w.querySelector('.gs-hv');
  const cl = [[0, 1.0, 150, 4, 0.08], [1, 0.8, 190, 20, 0.52], [2, 0.62, 230, 10, 0.3], [1, 0.55, 260, 34, 0.86], [0, 0.5, 300, 27, 0.68]].slice(0, q.lit ? 3 : 5).map(p => '<svg class="gs-cl" viewBox="0 0 190 56" style="--s:' + p[1] + ';top:' + p[3] + '%;opacity:' + (0.95 * c) + ';animation-duration:' + p[2] + 's;animation-delay:-' + ((t + p[2] * p[4]) % p[2]).toFixed(2) + 's">' + gsCloud(p[0], q) + '</svg>').join('');
  // Gleiches Bild wie eben (etwa beim Wechsel des Reiters): die fertigen Ebenen bleiben, gsAfter setzt sie wieder ein
  const lk = JSON.stringify([q.k, q.se, P.wall, P.roof, P.st, Object.keys(P.own).sort(), P.ho, P.mh, P.gr || 0, gh, P.vz, P.vp, !!ui.arr, !!ui.fs, !!fw, stUmK(), P.eig || 0]), same = !!gsOld && gsOld.lk === lk && !ui.gnew && !vpFall && !q.bin && !q.bout;
  const lay = (cls, f, ex) => (same ? '<i class="gs-keep" data-l="' + cls + '"></i>' : '<svg class="gs-l ' + cls + '" ' + gsVB + ' ' + (ex || 'aria-hidden="true"') + '>' + f() + '</svg>');
  gsLk = ui.gnew || vpFall || q.bin || q.bout ? '' : lk;
  if (tiS) tiRaus(q); const hu = huLay(q), mo = moLay(q);
  return '<div class="gsw' + (fw ? ' fwon' : '') + '"' + (q.bin || q.bout || q.min || q.mout ? ' style="' + boVar(q) + moVar(q) + '"' : '') + ' data-key="' + sceneKey + '" data-full="' + !!ui.fs + '" data-k="' + q.k + '" data-se="' + q.se + '"><div class="gs-sky" style="background:linear-gradient(' + sky[0] + ',' + sky[1] + ' 36%,' + sky[2] + ' 64%)"></div>' +
    (keepSky?'<i class="gs-keep" data-l="gs-hv"></i>':lay('gs-hv', () => gsHeaven(q))) + (q.o('aurora') && q.lit ? lay('gs-au', () => '<defs>' + GAUD + '</defs>' + gsAurora(q)) : '') + (q.o('rainbow') ? lay('gs-rb', () => gsAir(q, ['rainbow'])) : '') + '<div class="gs-cls" aria-hidden="true">' + cl + '</div>' + (q.o('balloon') || q.o('dragon') ? lay('gs-sy', () => gsAir(q, ['balloon', 'dragon'])) : '') +
    // Beim Feuerwerk liegen die Berge in einer eigenen Ebene, damit die Raketen dahinter und vor dem Himmel, aber hinter dem Haus aufsteigen
    (fw ? lay('gs-bk', () => gsDefs(q) + gsBack(q, stUm(q, stHofE()))) + (same ? '<i class="gs-keep" data-l="fwc"></i>' : fwCv('me')) : '') + lay('gs-ld', () => gsDefs(q) + (fw ? '' : gsBack(q, stUm(q, stHofE()))) + gsLand(q), 'role="img" aria-label="' + esc(gsLabel(q)) + '" font-family="Figtree,system-ui,sans-serif"') + mo[0] + klLay(q) + wuLay(q) + hu[0] + kaLay(q) + ((huTop(q) || kaTop(q)) && (q.o('lamp') || vpList(q).some(e => e.slot === 96 || e.slot === 97)) ? lay('gs-mi', () => gsMid(q)) : '') + lay('gs-an', () => gsLiv(q)) + (gsTop(q) ? lay('gs-fr', () => gsFront(q)) : '') + mo[1] + hu[1] +
    (fw ? '<i class="fwg" aria-hidden="true"></i>' : '') + '<div class="gs-fx" aria-hidden="true">' + gsFx(q, t) + '</div>' + (ui.gnew && GPIN[ui.gnew] ? '<div class="gs-pf" aria-hidden="true" style="--x:' + GPIN[ui.gnew][0] + ';--y:' + GPIN[ui.gnew][1] + '">' + [...Array(10)].map((_, i) => '<i style="--a:' + i * 36 + 'deg;--r:' + (i % 2 ? 46 : 64) + '"></i>').join('') + '</div>' : '') + (ui.arr ? '<div class="vppad" data-act="vpat"></div><div class="gspins">' + stPin(q) + gsVzBtn(vzShown()) + vpBtns(q) + '</div>' : gsPins(sel, q)) + '</div>';
}
