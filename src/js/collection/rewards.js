// Serienbonus: Eine erledigte Aufgabe oder 20 erfasste Minuten einer längeren Aufgabe reichen. Jeder weitere Tag vervielfacht den Betrag:
// Tag 2 mal 2, Tag 3 mal 1,9 und so weiter bis Tag 7 mal 1,5, danach immer mal 1,5. Gerechnet wird ungerundet, gebucht auf ganze Taler.
// Gebucht wird einmal am Tag, sobald auch genug mit dem Timer gelernt ist und der Tag zählt. Bei BONMAX (Tag 15) endet das Vervielfachen, danach kommen jeden Tag BONPL Taler dazu.
const BONP = 10, BONF = [2, 1.9, 1.8, 1.7, 1.6, 1.5], BONMAX = 5000, BONPL = 500;
const bonF = n => BONF[Math.min(n - 2, BONF.length - 1)]; // Faktor von Tag n - 1 auf Tag n, ab Tag 2
const bonOf = n => { let b = n < 1 ? 0 : BONP; for (let i = 2; i <= n; i++) { b *= bonF(i); if (b >= BONMAX) return BONMAX + (n - i) * BONPL; } return Math.round(b); };
// große Beträge kurz: 1.234.567 wird 1,2 Mio.
const talK = n => { const [t, e] = n >= 1e9 ? [1e9, ' Mrd.'] : [1e6, ' Mio.']; return n < 1e6 ? tsd(n) : String(Math.floor(n / t * 10) / 10).replace('.', ',') + e; };
const firstDone = () => { const t = today(); return S.tasks.filter(x => x.done && x.doneAt === t).sort((a, b) => (+a.doneTs || 0) - (+b.doneTs || 0))[0]; };
// Bei längeren Aufgaben zählt bereits die erste volle 20-Minuten-Einheit.
// Unterbrechungen bleiben über das Arbeitstagebuch und einen Neustart erhalten.
function bonusTask(d) {
  const done=firstDone();
  if (done || !d?.units?.length) return done;
  const minutes=new Map();
  for (const unit of d.units) {
    const m=(minutes.get(unit.id)||0)+unit.min;
    minutes.set(unit.id,m);
    if (m>=20) {
      const x=S.tasks.find(task=>task.id===unit.id && task.dur>20);
      if (x) return x;
    }
  }
}
// Stand für heute: n Tag der Serie, b Betrag, paid schon gebucht, on Tag zählt, first erste Aufgabe erledigt, left fehlende Minuten, off Serie pausiert
function bonInfo() {
  const t = today(), d = S.days[t], on = lday(t), n = streak() + (on ? 0 : 1);
  return {n, b: bonOf(n), paid: (d && +d.sb) || 0, on, first: !!firstDone(), left: on ? 0 : Math.max(1, stkThr() - timerMins(d)), off: !on && calOffS(t)};
}
function payBonus() {
  const t = today(), d = S.days[t]; if (!d || d.sb || !lday(t)) return null;
  const n = streak(), b = bonOf(n), x = bonusTask(d); if (!b || !x) return null;
  d.sb = b; x.sb = (+x.sb || 0) + b; earn(b, 'Serienbonus Tag ' + n);
  return {n, b};
}
function bonNeed(i) {
  if (i.first) return 'Dafür fehlen noch ' + dur(i.left) + ' mit dem Timer.';
  return (i.on?'':'Für die Serie fehlen noch '+dur(i.left)+' mit dem Timer. ') +
    'Erledige eine Aufgabe oder arbeite mit dem Timer 20 Minuten an einer längeren Aufgabe.';
}
function bonChip() {
  const i = bonInfo(); if (i.paid || i.off || !i.b) return '';
  return '<span class="chip bon" title="Für Tag ' + i.n + ' deiner Lernserie. ' + bonNeed(i) + '">' + FLAME + '+' + talK(i.b) + ' Serienbonus</span>';
}
function bonSec() {
  const i = bonInfo(), tl = v => '<b>' + talK(v) + ' Taler</b>', mg = tl(bonOf(i.n + 1)), mx = bonOf(i.n + 4);
  const now = i.paid ? 'Heute hast du ' + tl(i.paid) + ' bekommen. Morgen sind ' + mg + ' drin.' : i.off ? 'Heute pausiert deine Serie. Der Bonus geht danach an derselben Stelle weiter.' : i.b ? 'Heute sind ' + tl(i.b) + ' drin, morgen ' + (bonOf(i.n + 1) > i.b ? 'schon ' : 'wieder ') + mg + '. ' + bonNeed(i) : '';
  return '<section class="stksec bonsec"><h3>Serienbonus</h3><p class="small">Sobald deine Serie weiterläuft, bekommst du den Bonus für die erste erledigte Aufgabe des Tages. Bei Aufgaben über 20 Minuten reicht es, nach 20 Minuten „Einheit beenden“ zu wählen. An Tag 1 gibt es ' + BONP + ' Taler extra. Danach vervielfacht sich der Bonus jeden Tag: erst mal 2, dann mal 1,9, 1,8, 1,7 und 1,6, ab Tag 7 immer mal 1,5. Sind ' + tsd(BONMAX) + ' Taler erreicht, kommen jeden Tag ' + BONPL + ' dazu.</p><ol class="bons">' +
    [0, 1, 2, 3, 4].map(k => { const n = i.n + k, h = !k && !i.off; return '<li class="' + (h ? 'bnow' : '') + (h && i.paid ? ' ok' : '') + '" style="--k:' + (bonOf(n) / mx * 5).toFixed(2) + '"><b>+' + talK(bonOf(n)) + '</b><i aria-hidden="true">' + (h && i.paid ? CHECK : '') + '</i><span>' + (h ? 'heute' : 'Tag ' + n) + '</span></li>'; }).join('') + '</ol><p class="small">' + now + '</p></section>';
}

// Möbelstücke aus den Freundesserien: Für jeden Tag, an dem beide gelernt haben, gibt es ein Stück. An Tag n einer gemeinsamen Serie
// ist es Stück n. S.vz: f je Freund letzter gezählter Tag und Stand der Serie, g gefundene Stücke [Anzahl, zuletzt am, mit], u noch nicht
// angesehen, s Stück im Grundstücksbild (0 immer das beste, -1 keins).
const VZN = VZ.length, VZMAX = VZN * VZM.length;
const NZ0 = 200, vzNt = r => r > NZ0, vzTag = r => (vzNt(r) ? r - NZ0 : r); // Nachtmöbel liegen ab 201
const vzRank = (n, nt) => (nt ? NZ0 : 0) + (n <= VZMAX ? n : VZMAX - VZN + 1 + (n - 1) % VZN), vzDef = r => (vzNt(r) ? NZ : VZ)[vzI(r)];
const vzI = r => (vzTag(r) - 1) % VZN, vzM = r => Math.floor((vzTag(r) - 1) / VZN), vzTier = r => Math.floor(vzI(r) / 6);
const vzName = r => vzDef(r).n + (vzM(r) ? ' ' + VZM[vzM(r)][0] : '');
const vzOk = r => Number.isInteger(r) && vzTag(r) >= 1 && vzTag(r) <= VZMAX;
const vzOwn = () => Object.keys(S.vz.g).map(Number).sort((a, b) => a - b);
// Nur ausdrücklich ausgestellte Möbel erscheinen auf dem Sockel.
const vzShown = () => S.vz.s > 0 && vpFree(S.vz.s) > 0 ? S.vz.s : 0;
const vzRec = id => (Object.prototype.hasOwnProperty.call(S.vz.f, id) ? S.vz.f[id] : null);
let vzNews = [], vzTm = 0;
// aufgestellte Stücke prüfen, auch die aus fremden Codes
const vpNorm = a => (Array.isArray(a) ? a : []).slice(0, VPMAX).filter(e => Array.isArray(e) && vzOk(e[0]) && Number.isFinite(e[1]) && Number.isFinite(e[2])).map(e => [e[0], Math.max(0, Math.min(800, vpNum(e[1]))), Math.max(0, Math.min(460, vpNum(e[2])))]);
function normVz(o) {
  const v = o.vz && typeof o.vz === 'object' ? o.vz : {}, ob = x => Object.entries(x && typeof x === 'object' && !Array.isArray(x) ? x : {}), int = (x, max) => Math.max(0, Math.min(max, Math.floor(+x || 0))), f = {}, g = {};
  ob(v.f).forEach(([k, e]) => { if (/^(?:[a-z0-9]{4,40}|user:[a-z0-9-]{1,128})$/i.test(k) && e && okD(e.d)) f[k] = {d: e.d, n: int(e.n, 1e5)}; });
  ob(v.g).forEach(([r, e]) => { if (vzOk(+r) && Array.isArray(e) && int(e[0], 9999)) g[+r] = [int(e[0], 9999), okD(e[1]) ? e[1] : '', String(e[2] == null ? '' : e[2]).slice(0, 30)]; });
  const fn = {}; ob(v.fn).forEach(([k, e]) => { if (/^(?:[a-z0-9]{4,40}|user:[a-z0-9-]{1,128})$/i.test(k) && e && okD(e.d)) fn[k] = {d: e.d, n: int(e.n, 1e5)}; });
  o.vz = {f, fn, g, u: [...new Set((Array.isArray(v.u) ? v.u : []).map(Number))].filter(r => g[r]), s: +v.s === -1 ? -1 : g[+v.s] ? +v.s : 0, p: []};
  vpNorm(v.p).forEach(e => { if (g[e[0]] && o.vz.p.filter(k => k[0] === e[0]).length < g[e[0]][0]) o.vz.p.push(e); });
  return o;
}
// Neue Tage je Freund der Reihe nach durchgehen. Heute und der letzte bekannte Tag des Freundes sind offen, solange nicht beide gelernt haben.
// Beim ersten Mal zählt die laufende Serie rückwirkend. Der Stand bleibt auch nach dem Entfernen eines Freundes stehen, sonst gäbe es alles doppelt.
function vzCheck() { const a = vzLauf(false), b = vzLauf(true); return a || b; }
function vzLauf(nt) {
  const t = today(), f = nt ? S.vz.fn : S.vz.f, rec = id => (Object.prototype.hasOwnProperty.call(f, id) ? f[id] : null); let ch = false;
  const friends = seriesFriends();
  friends.forEach(nb => {
    if (!(nt ? nb.ns : nb.ls) || !okD(nb.le)) return;
    const min = nb.peer ? addD(sharedSince(), -1) : '', oldest = addD(nb.le, -100);
    const r = rec(nb.id), lo = min > oldest ? min : oldest, end = nb.le < t ? nb.le : t; let d = r ? r.d : lo, n = r ? r.n : 0, got = [];
    if (d < lo) { d = lo; n = 0; }
    for (let k = addD(d, 1); k <= end; k = addD(k, 1)) {
      const a = nt ? nMe(k) : stkMe(k), b = nt ? nFr(nb, k) : stkFr(nb, k);
      if (a === '1' && b === '1') { n++; got.push([n, k]); }
      else if (k === t || k === nb.le) break;
      else if (a === '0' || b === '0') { n = 0; if (!r) got = []; }
      d = k;
    }
    if (r && r.d === d && r.n === n) return;
    f[nb.id] = {d, n}; ch = true;
    got.forEach(q => {
      const k = vzRank(q[0], nt), e = S.vz.g[k]; S.vz.g[k] = [Math.min(9999, (e ? e[0] : 0) + 1), q[1], nb.n];
      if (!e) S.vz.u.push(k);
      const bonus = friendBonus(q[0]);
      stBook(bonus, (nt ? "Nachtserie" : "Lernserie") + " mit " + nb.n + " · " + (nt ? "Abend " : "Tag ") + q[0], nt);
      vzNews.push({bonus, r: k, n: q[0], d: q[1], w: nb.n, neu: !e});
    });
  });
  const ks = Object.keys(f); if (ks.length > 80) ks.filter(k => !k.startsWith("user:") && !friends.some(nb => nb.id === k)).sort((a, b) => f[a].d.localeCompare(f[b].d)).slice(0, ks.length - 80).forEach(k => delete f[k]);
  return ch;
}
// Vitrine neu zeichnen, ohne dass die Tastatur ihren Platz verliert
function vzRedraw() {
  const a = document.activeElement, ks = a && a.closest('#v-haus') ? ['act', 'r', 't', 'm', 'id'].filter(k => a.dataset[k] != null) : [], q = ks.length ? '#v-haus ' + ks.map(k => '[data-' + k + '="' + CSS.escape(a.dataset[k]) + '"]').join('') : '';
  render(); const e = q && document.querySelector(q); if (e) e.focus({preventScroll: true});
}
// Bescheid geben, aber nicht mitten in einer Einheit, nicht über einem Fenster und nicht statt einer anderen Meldung
function vzTell() {
  clearTimeout(vzTm); vzTm = 0;
  if (!vzNews.length || S.timer) return;
  if (document.hidden || document.querySelector('dialog[open]') || ['toast', 'cel', 'ov'].some(i => { const e = document.getElementById(i); return e && !e.hidden; })) { vzTm = setTimeout(vzTell, 1200); return; }
  if (vzFeierStart()) return;
  const l = vzNews, p = l[0]; vzNews = [];
  if (view === 'haus' && ui.hv === 'vz') { if (l.some(q => !q.s)) vzRedraw(); if (l.length > 1) return; } // dort stehen sie schon mit „Neu“ im Fach
  if (l.length > 1) { toast(l.length + ' neue Möbelstücke aus ' + (new Set(l.map(q => q.w)).size > 1 || new Set(l.map(q => vzNt(q.r))).size > 1 ? 'euren gemeinsamen Serien.' : (vzNt(p.r) ? 'deiner Nachtserie mit ' : 'deiner Serie mit ') + p.w + '.'), 'Ansehen', () => goVz(l.every(q => vzNt(q.r)))); document.getElementById('toast').dataset.vz = '1'; }
  else toast((p.neu ? 'Neues Möbelstück: ' + vzName(p.r) : 'Möbelstück: ' + vzName(p.r) + ', jetzt ' + S.vz.g[p.r][0] + '-mal') + (vzNt(p.r) ? '. Abend ' : '. Tag ') + p.n + ' mit ' + p.w + ' · +' + talK(p.bonus) + ' ' + stCurrency({night:vzNt(p.r)}), 'Ansehen', () => vzOpen(p.r, p.neu));
}
// Zeile für die Feier: das beste Stück von heute, dazu die gemeinsamen Tage
function vzCel(a) {
  const p = a[0]; if (!p) return '';
  return '<div class="celvz">' + vzPic(p.r) + '<div><b>' + (p.neu ? 'Neues Möbelstück: ' : 'Möbelstück: ') + vzName(p.r) + '</b><p class="celfr">' + (vzNt(p.r) ? NMOON : FLAME) + '<span>' + (vzNt(p.r) ? (p.n === 1 ? 'Erster gemeinsamer Abend' : p.n + ' gemeinsame Abende') : p.n === 1 ? 'Erster gemeinsamer Tag' : p.n + ' gemeinsame Tage') + ' mit ' + esc(p.w) + ' · +' + talK(p.bonus) + ' ' + stCurrency({night:vzNt(p.r)}) + '</span></p>' + (a.length > 1 ? '<span>Dazu ' + (a.length === 2 ? 'ein Stück mit ' + esc(a[1].w) : (a.length - 1) + ' weitere Stücke') + '</span>' : '') + '</div></div>';
}
const vzPlan = () => { if (vzNews.length && !vzTm) vzTm = setTimeout(vzTell, 350); };
// Die eigene Feier darf die Tagesprämien zeigen, verbraucht sie aber nicht.
// Erst beim Start der gemeinsamen Feier wird die jeweilige Gruppe entnommen.
function vzHeute(nt = false) {
  const t = today();
  return vzNews.filter(p => p.d === t && vzNt(p.r) === nt).sort((a, b) => b.n - a.n);
}
function vzFeierAus() {
  clearTimeout(vzTm);
  vzTm = 0;
  vzNews = [];
  if (g$('cel')?.classList.contains('gemeinsam')) {
    celQ = null;
    closeCel();
  }
}
function vzFeierStart() {
  if (!vzNews.length || S.timer || document.hidden || !g$('cel').hidden || !g$('ov').hidden || document.querySelector('dialog[open]')) return false;
  const tag = vzHeute(), gruppe = tag.length ? tag : vzHeute(true);
  if (!gruppe.length) return false;
  vzNews = vzNews.filter(p => !gruppe.includes(p));
  if (view === 'haus' && ui.hv === 'vz' && gruppe.some(p => !p.s)) vzRedraw();
  celFreunde(gruppe);
  vzPlan();
  return true;
}
function goVz(nt) { closeDlg(); ui.vznt = !!nt; ui.vo = false; view = 'haus'; ui.gs = ''; ui.in = ''; ui.hv = 'vz'; ui.vzm = null; S.tab = view; save(); render(); const h = document.getElementById('top').offsetHeight; window.scrollTo(0, Math.min(window.scrollY, h)); }
// Nur benötigte Modelle einfügen. Die vier Editionen teilen sich je ein Symbol.
function vzEnsureDefs() {
  let defs = document.getElementById('vzdefs');
  if (!defs) {
    document.body.insertAdjacentHTML('beforeend', '<svg class="gsshare" id="vzdefs" width="0" height="0" aria-hidden="true" focusable="false"><defs>' + vzDefs() + '</defs></svg>');
    defs = document.getElementById('vzdefs');
  }
  return defs;
}
function vzPic(r, cls) {
  return '<svg class="vzp' + (cls ? ' ' + cls : '') + '" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' + vzUse(r, 'width="64" height="64"') + '</svg>';
}
function vzUse(r, ex) {
  if (!vzOk(r)) return '';
  const id = (vzNt(r) ? 'nz' : 'vz') + (vzI(r) + 1), m = vzM(r);
  if (!document.getElementById(id)) {
    vzEnsureDefs().insertAdjacentHTML('beforeend', '<symbol id="' + id + '" viewBox="0 0 64 64" overflow="visible">' + vzDef(r).s() + '</symbol>');
  }
  const u = '<use href="#' + id + '" ' + ex + '/>';
  return m ? '<g filter="url(#vz-m' + m + ')">' + u + '</g>' : u;
}
function vzTab() {
  homeBadges();
  const b = document.querySelector('.tabs [data-v=heute]');
  b.classList.toggle('plot-due', !!S.vz.u.length || fwAny());
}
// Die letzten beiden Stücke der laufenden Serie, dahinter als Umriss, was als Nächstes kommt
function vzTrack(k, nt) {
  const a = Math.max(1, k.n - 1);
  return '<ol class="vzt" aria-hidden="true">' + [0, 1, 2, 3, 4].map(i => { const n = a + i, nx = n === k.n + 1; return '<li class="' + (n <= k.n ? 'on' : nx ? 'nx' : '') + '">' + vzPic(vzRank(n, nt)) + '<span>' + (nx && !k.st ? (k.on ? 'morgen' : 'heute') : (nt ? '<i>Abend </i>' : 'Tag ') + n) + '</span></li>'; }).join('') + '</ol><span class="vh">' + (k.n ? 'Euer letztes Möbelstück: ' + vzName(vzRank(k.n, nt)) + '. ' : '') + (nt ? 'Am Abend ' : 'An Tag ') + (k.n + 1) + ' gibt es das nächste Stück.</span>';
}
// Sockel vor dem Zaun für ein ausdrücklich ausgewähltes Stück, abends von unten angestrahlt
const GVZ = {x: 540, y: 431, s: 56};
function gsVz(q) {
  const r = q.P.vz; if (!vzOk(r)) return '';
  const x = GVZ.x, y = GVZ.y, s = GVZ.s, T = v => gsTint(v, q.k), m = GTINT[q.k], up = q.lit ? 0.62 : 0.3;
  // Das Stück wird wie die Szene eingefärbt, im Licht des Sockels aber schwächer
  const fl = m ? '<filter id="hg-vz" x="-40%" y="-40%" width="180%" height="180%" color-interpolation-filters="sRGB"><feColorMatrix values="' + m.map((v, i) => [0, 1, 2].map(j => (i === j ? (v[0] + (1 - v[0]) * up).toFixed(3) : 0)).join(' ') + ' 0 ' + (v[1] * (1 - up)).toFixed(3)).join(' ') + ' 0 0 0 1 0"/></filter>' : '';
  return '<g class="gs-p gsvzg" data-p="vz">' + (fl ? '<defs>' + fl + '</defs>' : '') + (q.arr ? '<g data-vp="s">' + vpRing(x, 454.5, 29, 4.6) + '</g>' : '') + T(gShadow(x, 457.5, 31, 4.5, 0.9) + gR(x - 20, 451, 40, 6.4, '#bdb5a5', ' rx="1.6"') + gR(x - 20, 451, 40, 2, '#ddd6c8', ' rx="1"') + gR(x - 14.5, y + 5, 29, 16, 'url(#hg-stone)') + gR(x - 14.5, y + 5, 6, 16, '#8d8574', gO(0.28)) + gR(x - 18.5, y, 37, 5.6, '#e9e3d6', ' rx="1.6"') + gR(x - 18.5, y, 37, 1.8, '#fbf8f0', ' rx=".9"') + gR(x - 14.5, y + 5.6, 29, 1.6, '#8d8574', gO(0.35)) +
    (q.win ? gSnow(x - 21, x - 13, 452, 3.4, 5) + gSnow(x + 13, x + 21, 452, 3.4, 8) : '')) +
    '<path d="' + vStar(x, y + 13.2, 4.6, 2, 5) + '" fill="' + (q.lit ? '#fcd34d' : T('#d99a1c')) + '"/>' + (q.lit ? gE(x, y - 16, 40, 34, 'url(#hg-glow)', gO(0.55)) : '') +
    '<g data-vp="s"' + (fl ? ' filter="url(#hg-vz)"' : '') + '>' + vzUse(r, 'x="' + gn(x - s / 2) + '" y="' + gn(y + 1 - s * 60 / 64) + '" width="' + s + '" height="' + s + '"') + '</g></g>';
}
// Knopf über dem Sockel im eigenen Bild
const gsVzBtn = r => (r ? '<button type="button" class="gsvz' + (ui.arr && ui.vp === -2 ? ' sel' : '') + '" data-i="-2" data-act="' + (ui.arr ? 'vpsel' : 'vzopen') + '"' + (ui.arr ? ' aria-pressed="' + (ui.vp === -2) + '"' : '') + ' data-r="' + r + '" style="--x:' + GVZ.x + ';--y:' + (GVZ.y - 10) + '" aria-label="' + (ui.arr ? vzName(r) + ', auf dem Sockel' : 'Möbelstück ' + vzName(r) + ' ansehen') + '"><span aria-hidden="true">' + vzName(r) + '</span></button>' : '');
// Möbel als Miniaturen beim Haus zeigen (v28, 2026-12-22): S.vz.p sind die aufgestellten Stücke als [Stück, x, y], y ist die Standfläche im Bild.
// Ein Stück steht auf dem Boden oder auf einer Fläche aus VPF, in der Luft bleibt nichts hängen. Jedes gefundene Stück gibt es einmal, doppelte so
// oft wie gefunden: Es liegt in der Vitrine, steht auf dem Sockel oder beim Haus.
const VPMAX = 40, VPT = [0.78, 0.88, 0.97, 1.05, 1.14];
function vpSz(r, z) { return 45 * VPT[vzTier(r)] * (0.82 + 0.3 * Math.max(0, Math.min(1, (z - 314) / 142))); }
// Flächen: n dafür nötiges Teil, a bis b von links nach rechts, y Höhe, z Tiefe im Bild, dn so weit darunter rastet das Stück noch ein, w Name. Was am Haus hängt, kommt in vpFl dazu
const VPF = [
  {n: 'treeh', a: 16, b: 75, y: 263, z: 348, dn: 14, w: 'auf dem Baumhaus'}, {n: 'hedge', a: 666, b: 742, y: 274, z: 341.5, dn: 22, w: 'auf der Hecke'},
  {n: 'door', a: 388, b: 432, y: 321.5, z: 343.2, dn: 4, w: 'vor der Haustür'}, {n: 'door', a: 377, b: 443, y: 331.5, z: 343.4, dn: 5, w: 'vor der Haustür'},
  {n: 'bench', a: 280, b: 348, y: 383, z: 401.5, dn: 6, w: 'auf der Gartenbank'}
];
