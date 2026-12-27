// Wolken: flache Unterseite, runde Enden, oben bauschig und unten leicht schattiert. Kreise: x, Höhe der Mitte über der Unterkante, Radius
const GCL = [[[15, 15, 15], [40, 21, 21], [72, 25, 26], [104, 19, 20], [130, 13, 13]], [[12, 12, 12], [34, 18, 18], [60, 15, 17], [80, 10, 10]], [[13, 13, 13], [36, 19, 18], [62, 16, 18], [90, 24, 23], [120, 16, 17], [142, 11, 11]]];
const GCLC = {day: ['#ffffff', '#d9e6f3'], eve: ['#ffe9d6', '#f0a78c'], dusk: ['#c3b3ec', '#7b73c4'], night: ['#45458a', '#2b2a62']};
function gsCloud(i, q) { // Unterkante bei y = 52
  const c = GCL[i % 3], e = c[c.length - 1], col = GCLC[q.k], f = (o, z) => c.map(p => 'M' + gn(p[0] - p[2] * z + 4) + ' ' + gn(52 - p[1] + o) + 'a' + gn(p[2] * z) + ' ' + gn(p[2] * z) + ' 0 1 1 ' + gn(p[2] * z * 2) + ' 0a' + gn(p[2] * z) + ' ' + gn(p[2] * z) + ' 0 1 1 ' + gn(-p[2] * z * 2) + ' 0').join('') + 'M' + gn(c[0][0] + 4) + ' ' + gn(52 - 14 + o) + 'H' + gn(e[0] + 4) + 'V' + gn(52 + o) + 'H' + gn(c[0][0] + 4) + 'z';
  return gP(f(0, 1), col[1]) + gP(f(-3.4, 0.92), col[0]);
}
// Tageszeit im Bild: nach dem Tagesablauf, mit „Nachtansicht“ immer Nacht
// Der Reiter Nachtschätze zeigt das eigene Grundstück bei Nacht, sonst gilt der Schalter Nachtansicht
// Ab der Abschaltzeit schaltet der Knopf zwischen Nacht und Tag um, auch in der Schlafenszeit (v71).
// ui.tag merkt sich den Tag, an dem die Tagansicht gewählt wurde, am nächsten Morgen gilt wieder der Tagesablauf.
const gsReiter = () => ui.hv !== 'nb' && !ui.arr && (ui.hv === 'st' ? ui.sk : ui.in ? ui.it : ui.gt) === 'nacht';
const gsNight = () => (gsReiter() ? !ui.ntDay : !!ui.night);
const gsTag = () => ['shutdown', 'sleep'].includes(mode()) && !gsNight() && (gsReiter() || ui.tag === today());
const gsAn = () => gsNight() || (mode() === 'sleep' && !gsTag());
function gsUm() {
  const an = gsAn();
  if (gsReiter()) { ui.ntDay = an; return; }
  ui.night = !an; ui.tag = an && ['shutdown', 'sleep'].includes(mode()) ? today() : '';
}
const gsK = () => { const m = mode(); return fwMe() || (stNow() && stFwNb()) || gsAn() ? 'night' : gsTag() ? 'day' : m === 'shutdown' ? 'dusk' : m === 'free' ? 'eve' : 'day'; };
function gsLabel(q) {
  const names = (q.P.eig ? ['dein selbst gebautes Haus mit Garten'] : []).concat(ALL.filter(it => q.own(it.id)).map(it => it.n)), nh = gsBz(q).length;
  return (q.who ? 'Grundstück von ' + q.who : 'Dein Grundstück') + ' ' + {day: 'am Tag', eve: 'am Abend', dusk: 'zur Abschaltzeit', night: 'in der Nacht'}[q.k] + (names.length ? ': ' + names.join(', ') : ', noch leer') + '. Jahreszeit: ' + SEAN[q.se] + '.' + (vzOk(q.P.vz) ? ' Auf dem Sockel: ' + vzName(q.P.vz) + '.' : '') + (vpList(q).length ? ' Aufgestellt: ' + listDe([...new Set(vpList(q).map(e => e.r))].map(r => { const n = vpList(q).filter(e => e.r === r).length; return vzName(r) + (n > 1 ? ' (' + n + '-mal)' : ''); })) + '.' : '') + (nh ? ' Ein Wildschwein hat ' + cntH(nh) + ' in den ' + (q.own('grass') ? 'Rasen' : 'Boden') + ' gewühlt.' + (q.own('dog') ? ' Dein Hund bellt es an.' : '') : '') + (!q.who && hills(q.P).length ? ' Ein Maulwurf mit einer Kerze auf dem Kopf hat ' + cntM(hills(q.P).length) + ' aufgeworfen.' : '') + (q.gh.length ? ' Vorschau: ' + listDe(q.gh.map(id => ITEM[id].n)) + '.' : '') + (q.fw ? ' Über dem Haus steigt ein Feuerwerk auf.' : '');
}
const gsVB = 'viewBox="' + [GSV.x, GSV.y, GSV.w, GSV.h].join(' ') + '" preserveAspectRatio="xMidYMax meet" focusable="false"';
// Die Stadt liegt hinter den Randbäumen. Nur die beiden statischen Ebenen teilen sich den Cache.
const gsMemo = {};
function gsBackdrop(q) {
  const key = q.se + q.k;
  if (!gsMemo[key]) {
    const w = gsWorld(q);
    const lights = q.k === 'day' ? '' : '<g' + gO(q.k === 'eve' ? 0.55 : 1) + '>' + w.lit + '</g>';
    gsMemo[key] = {far: gsTint(w.w, q.k) + lights, near: gsTint(gsFrame(q), q.k)};
  }
  return gsMemo[key];
}
function gsBack(q, city = '') {
  const layers = gsBackdrop(q);
  return layers.far + city + layers.near;
}
// Nachbarn: ein ruhiges Bild in einem Stück. Landschaft und Himmel liegen einmal in gsShare und werden nur verwiesen.
// Läuft bei jemandem ein Feuerwerk, liegt daneben noch einmal alles bei Nacht (nbn-).
function gsShare() { const k = gsK(); return (S.nbs.length||acSigned()) ? gsShareK(k, 'nbw-') + (k !== 'night' && S.nbs.some(nb => fwNb(nb)) ? gsShareK('night', 'nbn-') : '') : ''; }
function gsShareK(k, pre) {
  const q = gsCtx({own: {}, wall: PAINT.wall[0][0], roof: PAINT.roof[0][0]}, k, seasonOf(today()), {}), sky = gsSky(q);
  return '<svg class="gsshare" width="0" height="0" aria-hidden="true" focusable="false">' + (gsDefs(q) + '<defs><linearGradient id="hg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset=".36" stop-color="' + sky[1] + '"/><stop offset=".64" stop-color="' + sky[2] + '"/></linearGradient><g id="hg-air">' + gR(-40, 0, 880, 470, 'url(#hg-sky)') + gsHeaven(q) + [[60, 36, 0.62, 0], [392, 24, 0.5, 1], [560, 108, 0.42, 2]].map(c => '<g transform="translate(' + c[0] + ' ' + c[1] + ') scale(' + c[2] + ')"' + gO(q.lit ? 0.55 : 0.95) + '>' + gsCloud(c[3], q) + '</g>').join('') + '</g><g id="hg-back">' + gsBackdrop(q).far + '</g><g id="hg-frame">' + gsBackdrop(q).near + '</g></defs>').replace(/hg-/g, pre) + '</svg>';
}
function scene(P, pre, who, e) {
  if (P.eig) P = voVorn(P);
  const q = gsCtx(P, gsK(), seasonOf(today()), {who});
  return '<svg viewBox="0 10 800 450" role="img" aria-label="@@L@@" font-family="Figtree,system-ui,sans-serif"><use href="#nbw-air"/>'.replace('@@L@@', esc(gsLabel(q))) + (gsDefs(q) + gsAir(q, ['rainbow', 'balloon', 'dragon']) + '<use href="#nbw-back"/>' + stUm(q, e) + '<use href="#nbw-frame"/>' + (q.o('aurora') && q.lit ? '<defs>' + GAUD + '</defs>' + gsAurora(q, true) : '') + gsLand(q, true)).replace(/hg-/g, pre + '-') + '</svg>';
}
function itemRow(it) {
  const own = owns(it.id), lock = !own && it.req && !owns(it.req), short = it.p - balOf(it), ic = it.night ? MOON : COIN;
  let right, sub = it.d;
  if (own) right = '<span class="own" tabindex="-1">' + it.v.charAt(0).toUpperCase() + it.v.slice(1) + '</span>';
  else if (lock) right = '<span class="need">' + needTxt(it.req) + '</span>';
  else {
    right = '<button type="button" class="btn price' + (short > 0 ? '' : ' pri') + '" data-act="buy" data-it="' + it.id + '"' + (short > 0 ? ' disabled' : '') + ' aria-label="' + it.n + ' für ' + tsd(it.p) + ' ' + curOf(it) + ' kaufen">' + ic + tsd(it.p) + '</button>';
    if (short > 0) sub = 'Dir fehlen noch ' + short + ' ' + curOf(it) + '.';
  }
  return '<div class="item' + (own ? ' is-own' : lock ? ' is-lock' : '') + '" data-it="' + it.id + '">' + thumb(it.id) + '<div class="itxt"><b>' + it.n + '</b><span>' + sub + '</span></div>' + right + '</div>';
}
