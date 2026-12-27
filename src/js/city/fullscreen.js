// --- Vollbild (v51, seit v54 auch am Laptop). Das Bild füllt immer den ganzen Schirm, auch neben der Kamera. Der Shop ist ein kleines Feld unten rechts mit
// der Zahl der Teile, für die es gerade reicht. Ein Tipp klappt ihn am rechten Rand auf, das Kreuz oder ein Tipp ins Bild schließt ihn.
// ui.fso: offen, ui.fsd: beim Drehen des Handys aufgegangen, ui.fsn: quer von Hand geschlossen, bis zum nächsten Drehen bleibt es zu
const fsOrt = () => (view !== 'haus' || ui.hv === 'vz' || ui.hv === 'nb' || ui.arr ? '' : stNow() ? 'st' : ui.in ? 'in' : ui.vo ? 'vo' : 'gs');
const fsWahl = () => (stNow() ? stAny() : ui.vo ? !!ui.vt || ui.vs >= 0 || !!ui.vz : ui.in ? ui.ip >= 0 || !!ui.ig : !!gsSel());
const FSHOP = '<svg viewBox="0 0 44 37" aria-hidden="true" focusable="false"><path d="M8 11v24M36 11v24" stroke="#8f5b33" stroke-width="2.6" stroke-linecap="round"/><path d="M5.500 26h33v6.700a1.800 1.800 0 0 1-1.800 1.800H7.300a1.800 1.800 0 0 1-1.800-1.800z" fill="#c78a53"/><path d="M4 25h36" stroke="#8f5b33" stroke-width="2.800" stroke-linecap="round"/><circle cx="22" cy="18.600" r="4.700" fill="#f5b301" stroke="#b7791f" stroke-width="1.100"/><path d="M19.900 17.300h4.200M22 17.300v3.600" stroke="#8a5a00" stroke-width="1.400" stroke-linecap="round"/><circle cx="13.300" cy="20.300" r="3.200" fill="#d8372b"/><path d="M28.200 23.500v-4.400l2.900-2.500 2.900 2.500v4.400z" fill="#5b8fbf"/>' +
  [0, 1, 2, 3, 4].map(i => '<path d="M' + gn(7 + i * 6) + ' 1.500h6L' + gn(10.6 + i * 7.6) + ' 9.500a3.800 3.800 0 0 1-7.600 0z" fill="' + (i % 2 ? '#fff' : '#1c9a50') + '" stroke="#12733a" stroke-width=".9" stroke-linejoin="round"/>').join('') + '</svg>';
// Zahl am Feld: Teile, für die es reicht. In der Stadt und im Haus: was im Bauhof oder im Lager wartet und nichts kostet
function fsZahl() {
  if (stNow()) { const n = STI.filter(i => stFrei(i.id) > 0).length; return [n, n ? ', im Bauhof wartet noch etwas' : '']; }
  if (ui.vo) { const n = Object.keys(S.vo.l).length; return [n, n ? ', im Lager wartet noch etwas' : '']; }
  if (ui.in) { const n = INI.filter(i => inFree(i.id) > 0).length; return [n, n ? ', im Lager wartet noch etwas' : '']; }
  const n = ALL.filter(i => avail(i) && i.p <= balOf(i)).length; return [n, n ? ', es reicht gerade für ' + (n === 1 ? 'ein Teil' : n + ' Teile') : ''];
}
function fsFeld() {
  if (!ui.fs) return ''; const [n, t] = fsZahl();
  return '<button type="button" class="fsauf" data-act="fsauf" aria-expanded="' + !!ui.fso + '" aria-label="Shop öffnen' + t + '">' + FSHOP + '<span aria-hidden="true">Shop</span>' + (n ? '<i aria-hidden="true">' + n + '</i>' : '') + '</button>';
}
// Name des offenen Reiters und Kreuz im Kopf des Kastens
const fsKopf = () => '<b class="fsti" aria-hidden="true">' + (stNow() ? STTAB.find(t => t[0] === stTab()) : ui.vo ? VOTAB.find(t => t[0] === voTab()) : ui.in ? INTAB.find(t => t[0] === inTab()) : GTAB.find(t => t[0] === gsTab()))[1] + '</b><button type="button" class="fszu" data-act="fszu" aria-label="Shop schließen">' + XI + '</button>';
const fsSo = on => document.documentElement.classList.toggle('gsso', !!on);
const fsCl = () => {
  if (!ui.fs) { fsSo(false); return ''; } const o = fsOrt(); if (ui.fsw !== o) { ui.fsw = o; ui.fso = false; } fsSo(!fsWahl() && ui.fso);
  return ' fs' + (ui.hv !== 'st' && fwMe() ? ' lzz' : '') + (fsWahl() ? ' wa' : ui.fso ? ' so' : '');
};
function fsShop(on) { // ohne Neuzeichnen, damit es sofort aufgeht
  const c = document.getElementById('gscard'), f = c && c.querySelector('.fsauf'); ui.fso = on; if (!f) return;
  c.classList.toggle('so', on); fsSo(on); c.classList.toggle('sa', on); f.setAttribute('aria-expanded', on);
  if (on) fsStrip(); const e = on ? c.querySelector('.gstabs [aria-pressed=true]') : f; if (e) e.focus({preventScroll: true});
}
// Passt der Name des Reiters nicht ganz neben die Taler, bleibt er weg
function fsPasst() { const t = document.querySelector('#gscard.so .fsti'); if (t) t.classList.toggle('eng', t.scrollWidth > t.clientWidth + 1); }
// Ränder, die Kamera und runde Ecken brauchen: links, rechts, oben, unten im Bild
const fsRand = () => { const c = ui.fs && document.getElementById('gscard'), s = c && getComputedStyle(c); return ['--sl', '--sr', '--so', '--su'].map(v => (s && parseFloat(s.getPropertyValue(v))) || 0); };
// Nur im Vollbild reicht die Seite bis unter die Kamera
let fsVo = '';
function fsVp(on) { const m = document.querySelector('meta[name=viewport]'); if (!m) return; if (!fsVo) fsVo = m.content; const v = fsVo + (on ? ', viewport-fit=cover' : ''); if (m.content !== v) m.content = v; }
// Handy zur Seite gedreht: Das Bild füllt den Schirm wie ein Video, zurückgedreht ist wieder die Seite da
const fsHandy = () => matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 560;
function fsDarf() {
  const a = document.activeElement, c = document.getElementById('gscard'), r = c && c.getBoundingClientRect();
  return fsHandy() && !tutOn() && !ui.fs && !!fsOrt() && !!r && r.bottom > 40 && r.top < innerHeight && document.getElementById('ov').hidden && document.getElementById('cel').hidden && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
}
const fsLiegt = () => { const o = screen.orientation; return o && o.type ? /^landscape/.test(o.type) : innerWidth > innerHeight; };
let fsHy = 0; // so weit war die Seite im Hochformat gerollt, das Drehen verschiebt sie
function fsDreh() { if (fsLiegt()) { if (fsDarf()) fsSet(true, true); return; } ui.fsn = false; if (ui.fs && ui.fsd) fsSet(false, true); }
let fsVor = '';
function fsKlick(e) { // läuft vor allen anderen
  fsVor = fsOrt(); const c = document.getElementById('gscard'), t = e.target instanceof Element ? e.target : null; if (!ui.fs || !c || !t) return;
  if (ui.fsd && !fsEl() && document.fullscreenEnabled && !t.closest('[data-act=gsfs]')) fsVoll(); // hat der Browser das Vollbild beim Drehen nicht erlaubt, geht es beim ersten Tipp
  if (!c.classList.contains('so') || !t.closest('#gsstage') || t.closest('.gsctl,.fwbar') || (stNow() && stNoCl)) return;
  e.stopPropagation(); e.preventDefault(); fsShop(false);
}
// --- Wischen im gedrehten Vollbild (2026-12-24): Hält man das Handy hochkant, liegt das Vollbild per Drehung quer. Der Browser rollt darin nicht von selbst,
// deshalb folgt der Kasten hier dem Finger: der Shop, seine Reiter, die Karten, die Zimmerleiste und offene Fenster. Quer gehalten und am Laptop rollt der Browser wie immer.
// el was rollt, y ob nach unten (sonst zur Seite), p Finger beim Start, s Stand beim Start, h letzte Punkte für den Schwung
let roS = null, roR = 0;
const roEl = (t, y) => { for (let e = t; e && e.id !== 'gscard' && e !== document.body; e = e.parentElement) { if (e.classList.contains('gspan')) return null; const v = y ? e.scrollHeight - e.clientHeight : e.scrollWidth - e.clientWidth; if (v > 1 && /auto|scroll/.test(getComputedStyle(e)[y ? 'overflowY' : 'overflowX'])) return e; } return null; };
function roAn(e) {
  const lief = roR; cancelAnimationFrame(roR); roR = 0; roS = null; const t = e.target; if (!ui.fs || e.touches.length !== 1 || !(t instanceof Element) || !t.closest('#gscard,#ov,#cel') || t.closest('input,select,textarea') || !inRotd()) return;
  const v = roEl(t, true), h = roEl(t, false); if (!v && !h) return; const f = e.touches[0]; roS = {v, h, el: null, y: true, p: [f.clientX, f.clientY], s: 0, z: [], halt: !!lief};
  // Nur für diesen einen Finger mithören, sonst müsste der Browser auf jeder Seite vor dem Rollen nachfragen
  const zu = q => { t.removeEventListener('touchmove', roZug); t.removeEventListener('touchend', zu); t.removeEventListener('touchcancel', zu); roAus(q); };
  t.addEventListener('touchmove', roZug, {passive: false}); t.addEventListener('touchend', zu, {passive: false}); t.addEventListener('touchcancel', zu);
}
function roZug(e) {
  const d = roS; if (!d) return; if (e.touches.length !== 1) { roS = null; return; } const f = e.touches[0], x = f.clientX - d.p[0], y = f.clientY - d.p[1]; // nach rechts gewischt heißt im gedrehten Bild nach oben
  if (e.cancelable) e.preventDefault();
  if (!d.el) { if (Math.hypot(x, y) < 8) return; d.y = Math.abs(x) >= Math.abs(y); d.el = d.y ? d.v : d.h; if (!d.el) { roS = null; return; } d.p = [f.clientX, f.clientY]; d.s = d.y ? d.el.scrollTop : d.el.scrollLeft; d.z = [[performance.now(), 0]]; return; }
  const w = d.y ? x : -y, n = performance.now(); d.el[d.y ? 'scrollTop' : 'scrollLeft'] = d.s + w; d.z.push([n, w]); while (d.z.length > 2 && n - d.z[0][0] > 90) d.z.shift();
}
function roAus(e) { // Loslassen: mit Schwung weiter, ein Tipp hält ihn an
  const d = roS; roS = null; if (!d) return; if (!d.el) { if (d.halt && e.type === 'touchend' && e.cancelable) e.preventDefault(); return; } if (e.type === 'touchend' && e.cancelable) e.preventDefault(); // kein Tipp auf die Kachel darunter
  const a = d.z[0], b = d.z[d.z.length - 1], k = d.y ? 'scrollTop' : 'scrollLeft'; if (e.type !== 'touchend' || b[0] - a[0] < 8 || performance.now() - b[0] > 70) return;
  let v = Math.max(-3.5, Math.min(3.5, (b[1] - a[1]) / (b[0] - a[0]))), p = d.el[k], t = performance.now(); const m = d.y ? d.el.scrollHeight - d.el.clientHeight : d.el.scrollWidth - d.el.clientWidth;
  const f = n => { roR = 0; const q = Math.max(0, Math.min(50, n - t)); t = n; if (!d.el.isConnected || Math.abs(v) < 0.03) return; p = Math.max(0, Math.min(m, p + v * q)); d.el[k] = p; v *= Math.pow(0.997, q); if (p > 0 && p < m) roR = requestAnimationFrame(f); }; roR = requestAnimationFrame(f);
}
function roRad(e) { // Maus oder Touchpad am hochkant gehaltenen Tablet
  const t = e.target; if (!ui.fs || e.ctrlKey || !(t instanceof Element) || !t.closest('#gscard .gsshop,#gscard .gsbuy,#ov') || !inRotd()) return; const l = roEl(t, true); if (l) l.scrollTop += e.deltaY * (e.deltaMode ? 30 : 1);
}
document.addEventListener('touchstart', roAn, {passive: true}); document.addEventListener('wheel', roRad, {passive: true});
function fsStrip() { // der Kasten bleibt beim Neuzeichnen dort stehen, wohin man ihn gerollt hat
  const g = ui.fs && document.querySelector('#gscard .gsgrid'); if (!g) return; const k = stNow() ? 'st' + ui.sk : ui.vo ? 'vo' + ui.vtab + voStu() : ui.in ? 'in' + ui.it : 'gs' + ui.gt + (ui.gt === 'stil' ? ui.hp : ''), a = document.querySelector('#gscard .gstabs [aria-pressed=true]'); if (ui.fsl && ui.fsl.k === k) g.scrollTop = ui.fsl.y; else ui.fsl = {k, y: 0};
  if (a) { const p = a.parentNode; p.scrollLeft = a.offsetLeft - (p.clientWidth - a.offsetWidth) / 2; } fsPasst();
  g.onscroll = () => { ui.fsl = {k, y: g.scrollTop}; };
}
function vHaus() {
  if (ui.hv === 'vz') { const v = vVitrine(); return '<div class="gstop">' + hvSw() + v.top + '</div>' + v.body; }
  if (stNow()) { const v = vStadt(); return '<div class="gstop">' + hvSw() + v.top + '</div>' + v.card; }
  if (voNow()) { const v = vOben(); return '<div class="gstop">' + hvSw() + v.top + '</div>' + v.card; }
  if (inNow()) { const v = vInnen(); return '<div class="gstop">' + hvSw() + v.top + '</div>' + v.card; }
  if (ui.arr) return '<div class="gstop">' + hvSw() + '<div class="gsprog vpprog"><h2>Sammelstücke aufstellen</h2></div></div><section class="card gscard plotcard arr" id="gscard" aria-label="Sammelstücke aufstellen"><div class="gsstick"><div class="scene gsstage" id="gsstage"><div class="gsroom">' + gsStage() + '</div></div>' + vpBar() + '</div>' + vpTray() + '</section>';
  const n = SHOP.filter(it => owns(it.id)).length, all = SHOP.length, xn = XSHOP.filter(it => owns(it.id)).length, xa = XSHOP.length, c = S.coins, sd = shutdown(), tab = gsTab(), nt = tab === 'nacht';
  const av = SHOP.filter(avail).sort((a, b) => a.p - b.p), can = av.filter(it => it.p <= c);
  const h = n + xn === 0 ? 'Ein leeres Grundstück' : n < all ? 'Dein Haus mit Garten wächst' : !xn ? 'Dein Haus mit Garten ist fertig' : xn < xa ? 'Dein Grundstück wächst weiter' : 'Dein Grundstück ist fertig';
  // Ein Satz zum nächsten Schritt, zuerst für den offenen Reiter
  const oder = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' oder ' + a[a.length - 1] : a[0] || ''), reach = (a, w) => w + ' reichen für ' + oder(a.slice(0, 3).map(it => it.n)) + '.', here = can.filter(it => it.g === tab);
  let hint = '';
  if (tab === 'stil') hint = '';
  else if (nt) { const na = NSHOP.filter(avail).sort((a, b) => a.p - b.p), nc = na.filter(it => it.p <= S.ncoins); hint = !na.length ? (NSHOP.every(it => owns(it.id)) ? 'Alle Nachtschätze gehören dir.' : '') : nc.length ? reach(nc, 'Deine Nachttaler') : 'Für ' + na[0].a + ' fehlen dir noch ' + (na[0].p - S.ncoins) + ' Nachttaler.'; }
  else if (tab === 'ausbau') { const xv = XSHOP.filter(avail).sort((a, b) => a.p - b.p), goal = xv.find(it => it.p > c); hint = goal ? 'Als Nächstes erreichst du ' + goal.a + '. ' + gsLack(goal.p - c, false, true) : xv.length ? reach(xv, 'Deine Taler') : 'Alles ausgebaut. Unter <button type="button" class="link" data-act="gstab" data-t="stil">Gestalten</button> gibst du deinem Haus einen neuen Stil.'; }
  else if (n === all) hint = gsNext() || 'Alles gebaut. Drinnen richtest du dein Haus Zimmer für Zimmer ein.';
  else if (n === 0 && !can.length) hint = 'Erledige eine Aufgabe. Mit den ersten 10 Talern säst du den Rasen oder gießt das Fundament.';
  else if (can.length) hint = reach(here.length ? here : can, 'Deine Taler');
  else if (av.length) hint = 'Für ' + av[0].a + ' fehlen dir noch ' + tsd(av[0].p - c) + ' Taler.';
  const tabs = '<div class="gstabs" role="group" aria-label="Was möchtest du bauen?">' + GTAB.map(t => {
    const its = gsItems(t[0]), hz = t[0] === 'stil' ? hsN() : 0, o = hz ? hz[0] : its.filter(it => owns(it.id)).length;
    return '<button type="button" data-act="gstab" data-t="' + t[0] + '" aria-pressed="' + (t[0] === tab) + '">' + t[3] + '<span>' + t[1] + '</span><i>' + o + '<span class="vh"> von </span><span aria-hidden="true">/</span>' + (hz ? hz[1] : its.length) + '</i></button>';
  }).join('') + '</div>';
  const card = '<section class="card gscard plotcard' + (nt ? ' night' : '') + fsCl() + '" id="gscard" aria-label="Dein Grundstück"><div class="gsstick"><div class="scene gsstage" id="gsstage">' + (ui.fs ? '<div class="gspan" id="gspan"><div class="gsroom">' + gsStage() + '</div></div>' : gsStage()) + gsCtl() + fwBar() + '</div>' + gsBuyBox() + '</div>' +
    fsFeld() + '<div class="gsshop"' + (nt ? ' id="nachtschaetze"' : '') + '><div class="gshead">' + (ui.fs ? fsKopf() : '') + tabs + '<div class="bals"><p class="bal">' + COIN + '<b>' + tsd(c) + '</b><span> Taler</span></p><p class="bal nbal">' + MOON + '<b>' + tsd(S.ncoins) + '</b><span> Nachttaler</span></p><button type="button" class="info-dot" data-act="why" data-w="w-earn" aria-label="Taler-Regeln anzeigen" title="Taler-Regeln">i</button></div></div>' + dmgNote() + hillNote() +
    '<h3 class="vh" id="gstabh" tabindex="-1">' + GTAB.find(t => t[0] === tab)[2] + '</h3>' + (tab === 'stil' ? hsTab() : '<div class="gsgrid"><div class="gstiles n' + gsItems(tab).length + '">' + gsItems(tab).map(gsTile).join('') + '</div></div>') + (hint ? '<p class="phint">' + hint + '</p>' : '') + gzLine() +
    (nt ? '<p class="small nsfoot">Nachtschätze leuchten ab der Abschaltzeit. Es gibt sie nur für Nachttaler, und die bekommst du nur fürs weggelegte Handy.</p>' : '') + '</div>' + gsThumbDefs() + '</section>';
  const log = S.coinLog, t = today(), ks = [...Array(7)].map((_, i) => addD(t, i - 6)), on = k => !!(S.days[k] && S.days[k].phone), cnt = ks.filter(on).length;
  const strip = '<ol class="nights">' + ks.map(k => { const o = on(k), now = k === t; return '<li class="' + (o ? 'ev-on' : now ? 'ev-now' : 'ev-off') + '"><i aria-hidden="true"></i><span aria-hidden="true">' + (now ? 'heute' : WD[pYmd(k).getDay()]) + '</span><span class="vh">' + dLabel(k) + (o ? ': weggelegt um ' + esc(S.days[k].phone) : now ? ': noch offen' : ': nicht weggelegt') + '</span></li>'; }).join('') + '</ol>';

  const eves = '<section class="card nightshop nightsw"><div class="earnh"><h2>Die letzten 7 Abende</h2>' + whyBtn('w-night', 'Warum Nachttaler?') + '</div>' + strip + '<p class="small">' + (cnt ? 'An ' + cnt + ' von 7 Abenden lag das Handy weg.' : 'Noch kein Abend mit weggelegtem Handy.') + ' <b>Nachtserie: ' + abende(nStk()) + '.</b> <button type="button" class="link nslk" data-act="nstreak">Ansehen</button></p></section>';
  const hist = '<section class="card"><details data-ui="clog"' + (ui.clog ? ' open' : '') + '><summary class="disc">Verlauf <span class="mute">' + (log.length ? 'letzte ' + log.length + ' Buchung' + (log.length === 1 ? '' : 'en') : 'noch leer') + '</span></summary>' +
    (log.length ? '<ul class="clog">' + log.map(e => '<li><span class="cd">' + dLabel(e.d) + ' ' + esc(e.t) + '</span><span class="cw">' + esc(e.w) + '</span><b class="' + (e.n > 0 ? 'plus' : 'minus') + (e.c === 'n' ? ' nt' : '') + '">' + (e.n > 0 ? '+' : '−') + tsd(Math.abs(e.n)) + (e.c === 'n' ? MOON : COIN) + '<span class="vh">' + (e.c === 'n' ? ' Nachttaler' : ' Taler') + '</span></b></li>').join('') + '</ul>' : '<p class="mute">Noch keine Taler verdient.</p>') + '</details></section>';
  const s2 = n === all && xn > 0, pn = s2 ? xn : n, pa = s2 ? xa : all;
  const prog = '<div class="gsprog"><h2>' + h + '</h2><div class="pbar" role="progressbar" aria-label="' + (s2 ? 'Fortschritt beim Ausbau' : 'Baufortschritt') + '" aria-valuemin="0" aria-valuemax="' + pa + '" aria-valuenow="' + pn + '"><i style="width:' + Math.round(pn / pa * 100) + '%"></i></div><p class="prow">' + (s2 ? 'Ausbau: ' + xn + ' von ' + xa + ' Teilen' : n + ' von ' + all + ' Teilen fertig') + '</p></div>';
  const mine=card+'<div class="haus my-history">'+chronHtml()+eves+hist+'</div>';
  const sw = hvSw();
  return ui.hv === 'nb' ? sw + gsShare() + vNachbarn() : '<div class="gstop">' + sw + prog + '</div>' + mine;
}
