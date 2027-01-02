function seaSw() { const now = seasonOf(today()), se = gsSea(); return '<div class="gssea" role="group" aria-label="Jahreszeit ansehen">' + SEAS.map(k => '<button type="button" data-act="gssea" data-s="' + k + '" aria-pressed="' + (k === se) + '" title="' + SEAN[k] + (k === now ? ' (jetzt)' : ' ansehen') + '" aria-label="' + SEAN[k] + (k === now ? ', jetzt' : '') + '"' + (k === now ? ' class="cur"' : '') + '>' + SEAI[k] + '</button>').join('') + '</div>'; }
function gsCtl() {
  // Solange das Feuerwerk läuft, bleibt nur der Knopf fürs Vollbild
  if (fwMe()) return '<div class="gsctl fwctl">' + kgBtn() + fsBtn() + '</div>';
  const city = ui.fs || ui.arr ? '' : '<button type="button" class="nightbtn gs-city" data-act="c-go" title="Zur Stadt" aria-label="Zur Stadt ' + esc(S.st.n) + '">' + LI('<path d="M3 21V9h6V3h8v9h4v9H3ZM9 9v12m8-9v9M12 7h2m-2 4h2m-2 4h2"/>') + '<span>Zur Stadt</span></button>';
  return '<div class="gsctl">' + seaSw() + nightBtn() + inBtnOut() + city + fsBtn() + fwBtn() + (vzOwn().length && !ui.fs ? '<button type="button" class="nightbtn vpbtn" data-act="arr" title="Möbel als Miniaturen beim Haus zeigen">' + GEMI + '<span>Möbelstücke</span></button>' : '') + kgBtn() + '</div>';
}
// Kacheln: Bild, Name und Preis oder Stand
function gsTile(it) {
  const own = owns(it.id), lock = !own && it.req && !owns(it.req), short = it.p > balOf(it), on = ui.gs === it.id;
  const st = own ? '<span class="gst gow">' + cap1(it.v) + '</span>' : lock ? '<span class="gst glk">' + LOCKI + 'erst ' + ITEM[it.req].n + '</span>' : '<span class="gst ' + (short ? 'short' : 'can') + '">' + (it.night ? MOON : COIN) + tsd(it.p) + '<span class="vh"> ' + curOf(it) + '</span></span>' + (short && it.g === 'ausbau' ? '<span class="gsbar" aria-hidden="true"><b style="width:' + Math.floor(S.coins / it.p * 100) + '%"></b></span>' : '');
  return '<button type="button" class="gstile ' + (own ? 'is-own' : lock ? 'is-lock' : short ? 'is-short' : 'is-can') + '" data-act="gssel" data-it="' + it.id + '" aria-pressed="' + on + '">' + gsThumb(it.id) + '<b>' + inShy(it.n) + '</b>' + st + '</button>';
}
// Kachelbilder kommen aus derselben Zeichnung wie das große Bild, immer im Sommer und am Tag, Nachtschätze leuchtend
const GTB = {wurf: [678, 275, 110, 83], heck: [-34, 240, 400, 222], dog2: [668, 326, 124, 90], door: [364, 230, 92, 116], grass: [0, 0, 100, 74], path: [348, 338, 110, 118], hedge: [592, 258, 170, 92], tree: [6, 158, 150, 194], veg: [580, 336, 184, 76], pond: [78, 324, 192, 106], fence: [464, 394, 122, 66], flowers: [472, 338, 116, 60], bench: [260, 340, 108, 68], lamp: [424, 298, 76, 126], bird: [122, 230, 58, 62], cat: [180, 286, 80, 72], owl: [88, 226, 56, 52], scope: [580, 244, 100, 104], fount: [16, 320, 88, 94], gnome: [231, 294, 58, 58], arch: [330, 322, 140, 136], ducks: [138, 358, 96, 42], dog: [684, 344, 112, 72], rainbow: [70, 6, 660, 330], treeh: [-2, 196, 94, 82], mill: [740, 186, 66, 86], balloon: [606, 11, 80, 94], castle: [639, 139, 154, 130], dragon: [690, 36, 116, 94]};
// Teile am Haus stehen dort, wo die Hausform sie hinstellt. Hier nur, wie viel Rand ihr Bild bekommt
const GTR = {fund: [18, 60, 20, 48], walls: [16, 40, 16, 40], roof: [14, 34, 14, 30], win: [10, 8, 10, 8], chim: [18, 8, 18, 10], solar: [14, 14, 14, 14], boxes: [12, 10, 12, 8], dormer: [12, 10, 12, 10], tower: [10, 4, 10, 6]};
function gtBox(id, q) {
  if (id === 'moonfl') return [q.G.b.x0 - 1, 304, 84, 48]; const r = GTR[id]; if (!r) return id === 'door' && q.G.vs ? [361, 226, 98, 129] : GTB[id];
  let b = hfKasten(q)[0][id].slice(); if (id === 'win' || id === 'boxes') { const x = q.G.vf[0].x, w = id === 'win' ? 37 : 26; b[0] = x - w; b[2] = x + w; } return [b[0] - r[0], b[1] - r[1], b[2] - b[0] + r[0] + r[2], b[3] - b[1] + r[1] + r[3]].map(v => +gn(v));
}
const gsThumbMemo = {};
function gsThumb(id) {
  if (!GTB[id] && !GTR[id] && id !== 'moonfl') return '<span class="gsth" aria-hidden="true"><svg viewBox="0 0 40 40" focusable="false">' + THUMB[id] + '</svg></span>';
  const colored = id === 'dog' || id === 'dog2' || id === 'heck' || id === 'roof' || id === 'walls' || id === 'door' || id === 'win';
  const key = id + (colored ? S.plot.wall + S.plot.roof + JSON.stringify(S.plot.st || 0) : '');
  if (!gsThumbMemo[key]) {
    const night = !!ITEM[id].night, q = gsCtx({own: {[id]: 1}, wall: S.plot.wall, roof: S.plot.roof, st: colored ? S.plot.st : 0}, night && id !== 'cat' && id !== 'scope' ? 'dusk' : 'day', 'summer', {}), b = gtBox(id, q);
    const g = id === 'grass' ? gR(0, 0, 100, 74, 'none') + gE(50, 50, 48, 21, '#4f9f4f') + gE(50, 47, 48, 21, 'url(#hg-lawn)') + gL('M22 52q-1-8-5-12M25 52q0-9 1-15M28 52q1-7 5-11M66 56q-1-8-5-12M69 56q0-9 1-15M72 56q1-7 5-11M46 42q-1-6-3-9M48 42q0-7 1-11M50 42q1-5 4-8', '#3f9447', 2.2) + [[36, 42], [58, 46], [84, 46], [44, 60]].map(p => gP(gBlob(p[0], p[1], 3.4, 3, 6, p[0]), '#fff') + gC(p[0], p[1], 1.2, '#f6c22d')).join('') : (id === 'dog2' ? gsHut2(q) + goAll(q, 700) : GPART[id](q)) + (id === 'mill' ? gsVer('mill', q, gsMillW(q)) : '') + (night ? gsLit(id, q) : '');
    gsThumbMemo[key] = '<svg viewBox="' + b.join(' ') + '" focusable="false"><svg x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" viewBox="' + b.join(' ') + '">' + g.replace(/hg-/g, 'gt-').replace(/ class="[^"]*"/g, '') + '</svg></svg>';
  }
  return '<span class="gsth" aria-hidden="true">' + gsThumbMemo[key] + '</span>';
}
const gsThumbDefs = () => '<svg class="gsshare" width="0" height="0" aria-hidden="true" focusable="false">' + gsDefs(gsCtx({own: {heck: 1}, wall: S.plot.wall, roof: S.plot.roof, st: S.plot.st}, 'day', 'summer', {})).replace(/hg-/g, 'gt-') + '</svg>';
function swatches(part) {
  const H = HST[part], ok = owns(H.need), cur = hsOpt(part, hsCur(part));
  return '<div class="swrow"><h3>' + H.n + ' <span class="mute">' + (ok ? cur[1] : needTxt(H.need).replace('Erst', 'erst')) + '</span></h3><div class="sws" role="group" aria-label="' + H.n + '">' + H.l.map(c => {
    const own = hsHat(part, c[0]), on = hsCur(part) === c[0], sel = ui.gs === part + '-' + c[0];
    return '<button type="button" class="sw' + (sel ? ' sel' : '') + '" ' + (own ? 'data-act="paint"' : 'data-act="gssel" data-it="' + part + '-' + c[0] + '"') + ' data-part="' + part + '" data-c="' + c[0] + '" aria-pressed="' + on + '"' + (ok ? '' : ' disabled') + ' title="' + c[1] + (own ? '' : ', ' + c[2] + ' Taler') + '" aria-label="' + H.n + ' ' + c[1] + (own ? '' : ' ansehen, ' + c[2] + ' Taler') + '"><i' + (c[3] ? ' style="background:' + c[3] + '"' : ' class="no"') + '></i>' + (own ? '' : COIN) + '</button>';
  }).join('') + '</div></div>';
}
// Umschalter: eigenes Grundstück, Vitrine, Nachbarn
function hvSw() {
  const v = ['nb', 'vz', 'st'].includes(ui.hv) ? ui.hv : 'mine', nw = v !== 'vz' && S.vz.u.length > 0, fw = v !== 'nb' && S.nbs.some(nbWait);
  return '<div class="rvswitch hvswitch" role="group" aria-label="Ansicht im Grundstück">' + [['mine', '<span class="hvm">Mein </span>Grundstück'], ['st', 'Stadt'], ['vz', 'Vitrine' + (nw ? '<span class="vh">, neues Möbelstück</span>' : '')], ['nb', 'Freunde' + '<span id="fr-badge" aria-live="polite" '+(friendCount()?'':'hidden')+'>'+friendCount()+'</span>' + (fw ? '<span class="vh">, Feuerwerk wartet</span>' : '')]].map(t => '<button type="button" data-act="hvtab" data-t="' + t[0] + '" aria-pressed="' + (v === t[0]) + '"' + ((nw && t[0] === 'vz') || (fw && t[0] === 'nb') ? ' class="due"' : '') + '>' + t[1] + '</button>').join('') + '</div>';
}
