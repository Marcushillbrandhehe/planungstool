// --- Stände bis v72 umstellen: Die Kirche gibt es nicht mehr, sie wird mit allen Ausbauten zurückgezahlt. Aus dem besten Rathaus wird das Parlament,
// es bringt gleich eine höhere Stufe mit (3, voll ausgebaut 4), damit niemand etwas verliert. Weitere Rathäuser werden auch zurückgezahlt
const PAALT = {kirche: [130, 210, 340], rat: [200, 320, 520]}; // bezahlte Taler nach 0, 1 und 2 Ausbauten
function paWandel(o, h) {
  if (h.pa || !Object.keys(h).length) return h; const ob = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), own = Object.assign({}, ob(h.own)), l = Object.assign({}, ob(h.l)), lv = v => Math.max(0, Math.min(2, Math.floor(+v || 0))), P = Array.isArray(h.p) ? h.p : [], ist = k => e => Array.isArray(e) && e[0] === k, gr = Math.max(STN0, Math.min(STNX, Math.floor(+h.z || 0)));
  const stufen = k => { const n = Math.max(0, Math.min(gr, Math.floor(+own[k] || 0))); return [...P.filter(ist(k)).map(e => lv(e[5])), ...(Array.isArray(l[k]) ? l[k].map(lv) : [])].sort((a, b) => b - a).concat(Array(n).fill(0)).slice(0, n); }, geld = (k, a) => a.reduce((s, v) => s + PAALT[k][v], 0);
  const K = stufen('kirche'), R = stufen('rat'), k = geld('kirche', K), z = geld('rat', R.slice(1)), n = R.length ? (R[0] > 1 ? 3 : 2) : 0, r = P.filter(ist('rat')).sort((a, b) => lv(b[5]) - lv(a[5]))[0];
  delete own.kirche; delete l.kirche; own.rat = 1; if (n && !r) l.rat = [n]; else delete l.rat;
  if (k + z > 0 && Number.isFinite(o.coins)) { o.coins += k + z; if (Array.isArray(o.coinLog)) { o.coinLog.unshift({d: today(), t: hm(nowMin()), n: k + z, w: k && z ? 'Kirche und Rathaus zurückgezahlt' : (k ? 'Kirche' : 'Rathaus') + ' zurückgezahlt'}); o.coinLog.length = Math.min(40, o.coinLog.length); } }
  return Object.assign({}, h, {own, l, p: P.filter(e => !ist('kirche')(e) && (!ist('rat')(e) || e === r)).map(e => (e === r ? [...e.slice(0, 4), 0, ...(n ? [n] : [])] : e))}, h.g ? {nu: {k, a: K.length, z, r: R.length ? 1 : 0}} : {});
}
function paStell(h) { // fehlt es auf der Karte, kommt es auf den nächsten freien Platz neben dem Grundstück h. Ist keiner frei, wartet es im Bauhof
  if (paE()) return; stBoard().own.rat = 1; const q = stPlatz(STM.rat, h[1] + 4, h[2] + 1, stBoard().t, stOcc(stBoard().p)); if (!q) return; const l = stLagRaus('rat'); stBoard().p.push(['rat', q.x, q.y, q.r, 0, ...(l ? [l] : [])]);
}
function paNews(u) { // einmal beim ersten Besuch danach, für alle, die schon eine Stadt hatten
  dlg('<p class="kick">Neu in ' + esc(stBoard().n) + '</p><h2 id="dlg-h">' + (u.r ? 'Aus dem Rathaus wird das Parlament' : 'Deine Stadt hat ein Parlament') + '</h2><div class="stvor eins">' + stThumb('rat', paL()) + '</div>' + stStern(STM.rat, paL()) + '<p>Seine Stufe bestimmt ab jetzt, was du bauen und wie weit du es verbessern kannst. Stehen die richtigen Gebäude, baust du es aus, bis Stufe 7.</p><ul class="eriu"><li>Was schon steht, bleibt, wie es ist.</li>' +
    (u.k ? '<li>' + (u.a > 1 ? 'Kirchen gibt es nicht mehr' : 'Die Kirche gibt es nicht mehr') + ', dafür hast du <b>' + tsd(u.k) + ' Taler</b> zurückbekommen.</li>' : '') + (u.z ? '<li>Ein Parlament genügt: Für weitere Rathäuser hast du <b>' + tsd(u.z) + ' Taler</b> zurückbekommen.</li>' : '') + '</ul><div class="dacts"><button type="button" class="btn pri" data-act="c-parl">Parlament ansehen</button><button type="button" class="btn ghost" data-act="close">Zur Stadt</button></div>');
}
// --- Mehr Fläche: jeder Kauf legt rundherum einen Streifen Felder an, bis zur aktuellen Ausbaugrenze
const stLandN = () => (STN + 2) * (STN + 2) - STN * STN, stLandP = () => Math.round(stLandN() * 2 / 5) * 5;
const stLandBild = () => { const a = 96 * STN / (STN + 2), o = (96 - a) / 2 + 2; return '<svg viewBox="0 0 100 100" focusable="false"><g transform="translate(50 2) scale(.7 .42) rotate(45)"><rect width="96" height="96" rx="3" fill="#cfe8bf" stroke="#1c9a50" stroke-width="3" stroke-dasharray="7 5"/><rect x="' + gn(o + 6) + '" y="' + gn(o + 6) + '" width="' + gn(a - 16) + '" height="' + gn(a - 16) + '" rx="2" fill="#8fc672"/></g><path d="M50 26v36M32 44h36" stroke="#157a3f" stroke-width="8" stroke-linecap="round"/></svg>'; };
const stLandK = () => { const da = STN < stLimit(), p = stLandP(), sh = p > stBalance(); return '<button type="button" class="gstile ' + (da ? sh ? 'is-short' : 'is-can' : 'is-own') + '" data-act="c-land" data-it="land"><span class="gsth" aria-hidden="true">' + stLandBild() + '</span><b>Mehr Fläche</b><span class="gst' + (da ? sh ? ' short' : ' can' : '') + '">' + (da ? STDAY + tsd(p) + '<span class="vh"> Freundschaftstaler</span>' : 'alles gekauft') + '</span></button>'; };
function stLandDlg() {
  const m = STN + 2, p = stLandP(), sh = p - stBalance(), x = v => tsd(Math.round(v * v / STN0 / STN0 * 10) / 10);
  if (STN >= stLimit()) { dlg('<p class="kick">' + esc(stBoard().n) + '</p><h2 id="dlg-h">Mehr geht nicht</h2><p>Deine Stadt hat ' + STN + ' mal ' + STN + ' Felder. Das ist die aktuelle Grenze. Bei einem neuen Mitglied wächst sie mit.</p><div class="dacts"><button type="button" class="btn pri" data-act="close">Zur Stadt</button></div>'); return; }
  dlg('<p class="kick">' + esc(stBoard().n) + '</p><h2 id="dlg-h">Mehr Fläche kaufen</h2><p>'+(portOpen()?'':portExpansions()===1?'Mit diesem zweiten Ausbau erreichst du den Hafen. ':'Das ist die erste von zwei Erweiterungen bis zum Hafen. ')+'Rund um die Stadt kommen <b>' + stLandN() + ' Felder</b> dazu. Aus ' + STN + ' mal ' + STN + ' werden ' + m + ' mal ' + m + ' Felder, das ist ' + x(m) + '-mal so viel wie am Anfang.</p><p class="mute small">Du kannst bis auf ' + stLimit() + ' × ' + stLimit() + ' Felder ausbauen. Was schon steht, bleibt an seinem Platz.' + (sh > 0 ? ' <b>Dir fehlen noch ' + tsd(sh) + ' Freundschaftstaler.</b>' : '') + '</p><div class="dacts"><button type="button" class="btn pri" data-act="c-landk"' + (sh > 0 ? ' disabled' : '') + '>Für ' + tsd(p) + ' Freundschaftstaler kaufen</button><button type="button" class="btn ghost" data-act="close">Abbrechen</button></div>');
}
function stLand() {
  if(cityShared())return citySend('land',STN);
  const unlock=portExpansions()===1,p = stLandP(); closeDlg(); if (STN >= stLimit() || stBalance() < p) return; const vor = JSON.stringify(stBoard()), tor = stRd(stAt(STN - 1, STAUS)), gl = stGleis(stAt(STN - 1, stGlY())), was = 'Mehr Fläche, ' + (STN + 2) + ' mal ' + (STN + 2); stClear(); ui.sc = null; ui.sck = 0; stSim = [];
  const t = {}; Object.entries(stBoard().t).forEach(([k, c]) => { const [x, y] = k.split(',').map(Number); t[(x + 1) + ',' + (y + 1)] = c; }); stBoard().t = t; nzSchub(stBoard(), 1); stBoard().p.forEach(e => { e[1]++; e[2]++; }); stBoard().z = STN + 2; stMass();
  if (tor === 's' || tor === 'f') { stBoard().t[(STN - 1) + ',' + STAUS] = 's'; stBoard().own.s = stOwn('s') + 1; } // die Landstraße schließt wieder an, das Gleis auch
  if (gl) { stBoard().t[(STN - 1) + ',' + stGlY()] = 'g'; stBoard().own.g = stOwn('g') + 1; }
  stBook(-p, was); ui.sxy = null; const nach = JSON.stringify(stBoard()); save(); if(unlock)portFocus();else {render();inFoc('[data-act=c-land]');}
  toast('Deine Stadt hat jetzt ' + STN + ' mal ' + STN + ' Felder.', 'Rückgängig', () => { if (JSON.stringify(stBoard()) !== nach) { toast('Inzwischen hat sich die Stadt verändert.'); return; } S.st = JSON.parse(vor); stMass(); stClear(); stSim = []; ui.sxy = null; stRefund(p, was); save(); render(); });
}
// --- Stand: S.st = {v 2, n Ortsname, t Wege je Feld ('x,y' zu s Straße, f Fahrradstraße, w Fußweg, k Kanal, ks kf kw Brücke über den Kanal),
// p Bauwerke [Kennung, x, y, Drehung, Farbe, Ausbau], l Ausbau der Stücke im Bauhof, own gekaufte Stücke je Kennung, u, b und sw die Ebenen aus transit.js, g Startgeschenk verteilt, z Felder je Seite, pop {v Populismus 0 bis 100, d Tag}, pa 1 Parlament eingeführt, nu was es dazu einmal zu melden gibt}. Was nicht auf der Karte steht, liegt im Bauhof.
// Das eigene Grundstück (hof) und die der Nachbarn (nb:Kennung) stehen auch in p, sie kosten nichts und lassen sich nur versetzen.
const STNAME = 'PlayDorf', STWEG = ['s', 'f', 'w', 'k', 'g'], STCOD = ['s', 'f', 'w', 'k', 'ks', 'kf', 'kw', 'g', 'kg', 'gs', 'gf', 'gw']; let STMAX = 12, STTMAX = 288, STAUS = 7; // STAUS: hier kommt die Landstraße an
// Größe der Karte: stBoard().z Felder je Seite (fehlt bei 12). Je Bauwerk sind so viele möglich, wie eine Seite Felder hat
const stGr = z => { STN = z || STN0; STAUS = 7 + (STN - STN0) / 2; STMAX = STN; STTMAX = STN * STN * 2; };
function stMass() { // Bildausschnitt: Rand um die Karte und Platz über hohen Türmen, immer im selben Seitenverhältnis
  stGr(stBoard().z); const hoch = Math.max(0, ...stBoard().p.filter(e => stLv(e) > 2 || stIt(e[0]).te != null).map(e => stZ(e[0], stLv(e)) * SC + 14 - 92 - (e[1] + e[2] + 1) * 17.6)), H = STN * 35.2 + 107.6 + hoch, k = Math.max((STN * 64 + 52) / 820, H / 530);
  // Am Nordostrand bleibt Platz für Insel und Leuchtturm.
  const [dockX,dockY]=portAnchor();
  const top=Math.max(0,268-dockY-hoch-92),right=Math.max(0,dockX+394-410*k);
  STV = [820*k+right,530*k+top]; STO = [410*k,(530*k-H)/2+hoch+92+top];
}
const stMx = it => (STU[it.id] ? STU[it.id].t.length : 0); // so oft lässt es sich verbessern
const stRd = c => (c && 'sfw'.includes(c.slice(-1)) ? c.slice(-1) : ''), stKa = c => !!c && c[0] === 'k', stAt = (x, y) => stBoard().t[x + ',' + y] || '';
const stWh = (it, r) => (r & 1 ? [it.h, it.w] : [it.w, it.h]), stOwn = id => stBoard().own[id] || 0;
const stCnt = id => (STUB.includes(id) ? Object.values(stBoard().u || {}).filter(c => c === id).length : STBR.includes(id) ? (stBoard().b || []).reduce((n, b) => n + (b[0] === id ? b[4] : 0), 0) : STWEG.includes(id) ? Object.values(stBoard().t).filter(c => c.includes(id)).length : stBoard().p.filter(e => e[0] === id).length), stFrei = id => stOwn(id) - stCnt(id);
const stNb = id => cityResidents().find(n => n.id === id), stName = o => String(o == null ? '' : o).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 24);
const stFelder = (it, x, y, r) => { const [w, h] = stWh(it, r), l = []; for (let i = 0; i < w; i++) for (let k = 0; k < h; k++) l.push((x + i) + ',' + (y + k)); return l; };
const stDrin = (it, x, y, r) => { const [w, h] = stWh(it, r); return x >= 0 && y >= 0 && x + w <= STN && y + h <= STN; };
function stOcc(p, skip) { const m = {}; p.forEach((e, i) => { if (i !== skip) stFelder(stIt(e[0]), e[1], e[2], e[3]).forEach(k => { m[k] = i + 1; }); }); return m; }
function stPasst(it, x, y, r, t, occ) { return stDrin(it, x, y, r) && stFelder(it, x, y, r).every(k => !t[k] && !occ[k] && stObenFrei(it, k)); }
// Freier Platz nah an cx, cy, am liebsten mit der Vorderseite an einem Weg
function stPlatz(it, cx, cy, t, occ) {
  let b = null; const rd = (x, y) => !!stRd(t[x + ',' + y]) || (x === STN && y === STAUS);
  for (let r = 0; r < 2; r++) { const [w, h] = stWh(it, r); for (let x = 0; x + w <= STN; x++) for (let y = 0; y + h <= STN; y++) { if (!stPasst(it, x, y, r, t, occ)) continue; let f = 0; for (let i = 0; i < (r ? h : w); i++) if (r ? rd(x + w, y + i) : rd(x + i, y + h)) f = 1; const c = Math.hypot(x + w / 2 - cx, y + h / 2 - cy) - f * 4 + r * 0.1; if (!b || c < b.c) b = {c, x, y, r}; } }
  return b;
}
function normSt(o,cityMembers=null) {
  normFriendMoney(o);
  const ob = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), hop = (q, k) => Object.prototype.hasOwnProperty.call(q, k), h = paWandel(o, ob(o.st)), n = {v: 2, n: stName(typeof h.n === 'string' ? h.n : '') || STNAME, t: {}, p: [], own: {}, g: h.g ? 1 : 0, pa: 1}, c = {}, occ = {}, lg = {}, alt = h.v !== 2, lz = (v, id) => { v = Math.max(0, Math.floor(+v || 0)); return id === 'hoch' ? Math.min(10, alt ? Math.min(2, v) * 2 : v) : Math.min(id === 'rat' ? PAN - 1 : stMx({id}), v); }, zz = Math.floor(+h.z || 0); // bis v39 hatte das Hochhaus nur zwei Ausbauten
  stReadLinks(h,n);
  if(Number.isInteger(h.port)&&h.port>=1&&h.port<=3)n.port=h.port;
  for(const [part,kit] of Object.entries(PORT_KIT)){
    if(n.port>=kit.requires&&Number.isInteger(h[part])&&h[part]>0&&h[part]<kit.levels.length)n[part]=h[part];
  }
  if (zz > STN0) n.z = Math.min(STNX + 2*n.districts, zz - zz % 2); stGr(n.z);
  Object.entries(ob(h.own)).forEach(([k, v]) => { const z = Math.min(hop(STM, k) && STM[k].t ? STTMAX : STMAX, Math.floor(+v || 0)); if (hop(STM, k) && z > 0) n.own[k] = z; }); n.own.rat = 1;
  stRoh++; try {
  const nim = (k, m) => { c[k] = (c[k] || 0) + 1; if (c[k] <= m) return true; c[k]--; return false; };
  Object.entries(ob(h.t)).forEach(([k, v]) => { const m = /^(\d{1,2}),(\d{1,2})$/.exec(k); if (!m || String(+m[1]) !== m[1] || String(+m[2]) !== m[2] || +m[1] >= STN || +m[2] >= STN || !STCOD.includes(v)) return; const w = [...v].filter(q => nim(q, n.own[q] || 0)).join(''); if (w) n.t[k] = w; });
  const ein = e => { const z = n.p.length; ein1(e); if (n.p.length === z && Array.isArray(e) && typeof e[0] === 'string' && hop(STM, e[0]) && !STM[e[0]].t && lz(e[5], e[0])) (lg[e[0]] = lg[e[0]] || []).push(lz(e[5], e[0])); };
  const ein1 = e => { if (!Array.isArray(e) || typeof e[0] !== 'string') return; const it = stIt(e[0]); if (!it || it.t || (it.nb && !(cityMembers ? cityMembers.has(it.nb) : n.links.some(q => q.type==='yes' && 'user:'+q.peer === it.nb)))) return; const x = Math.floor(+e[1]), y = Math.floor(+e[2]), r = Math.abs(Math.floor(+e[3] || 0)) % (it.ro || 2), f = it.c ? Math.max(0, Math.min(STC[it.c].length - 1, Math.floor(+e[4] || 0))) : 0; if (!Number.isFinite(x) || !Number.isFinite(y) || !stPasst(it, x, y, r, n.t, occ) || !nim(it.id, it.hof ? 1 : n.own[it.id] || 0)) return; n.p.push([it.id, x, y, r, f, ...(!it.hof && lz(e[5], it.id) ? [lz(e[5], it.id)] : [])]); stFelder(it, x, y, r).forEach(k => { occ[k] = 1; }); };
  const l = Array.isArray(h.p) ? h.p.slice(0, STN*STN) : []; l.filter(e => Array.isArray(e) && e[0] === 'hof').slice(0, 1).forEach(ein); l.filter(e => !Array.isArray(e) || e[0] !== 'hof').forEach(ein);
  if (!n.p.some(e => e[0] === 'hof')) { // Ohne eigenes Grundstück geht es nicht: nächster freier Platz, sonst wird einer freigeräumt
    const q = stPlatz(STHOF, 6, 6, n.t, occ); if (q) n.p.unshift(['hof', q.x, q.y, q.r, 0]); else { const F = stFelder(STHOF, 5, 5, 0); F.forEach(k => { delete n.t[k]; }); n.p = n.p.filter(e => !stFelder(stIt(e[0]), e[1], e[2], e[3]).some(k => F.includes(k))); n.p.unshift(['hof', 5, 5, 0, 0]); }
  }
  normNetz(h, n, c); } finally { stRoh--; }
  Object.entries(ob(h.l)).forEach(([k, v]) => { if (hop(STM, k) && !STM[k].t && Array.isArray(v)) lg[k] = (lg[k] || []).concat(v.slice(0, STMAX).map(x => lz(x, k)).filter(Boolean)); });
  Object.keys(lg).forEach(k => { const l = lg[k].sort((a, b) => b - a).slice(0, Math.max(0, (n.own[k] || 0) - n.p.filter(e => e[0] === k).length)); if (l.length) (n.l = n.l || {})[k] = l; });
  if (Array.isArray(h.h)) n.h = [...new Set(h.h.filter(k => typeof k === 'string' && hop(ITEM, k)))];
  const pp = ob(h.pop); if (Number.isFinite(+pp.v) && /^\d{4}-\d\d-\d\d$/.test(pp.d)) n.pop = {v: Math.max(0, Math.min(100, Math.round(+pp.v))), d: pp.d};
  const er = normEr(h.e, n.own); if (er) n.e = er;
  const nu = ob(h.nu), nz = v => Math.max(0, Math.min(99999, Math.floor(+v || 0))); if (h.nu) n.nu = {k: nz(nu.k), a: nz(nu.a), z: nz(nu.z), r: nu.r ? 1 : 0};
  o.st = n; return o;
}
// --- Verbessern: jedes Bauwerk hat drei Stufen, manche vier (fourth-stage.js), das Hochhaus zehn Ausbauten. Was im Bauhof liegt, behält seine Stufe (stBoard().l), die höchste kommt zuerst wieder heraus
const stLv = e => (e && e[5]) || 0, stLag = id => (stBoard().l && stBoard().l[id]) || [], stUpP = (it, l) => (it.id === 'rat' ? PAP[l] : it.id === 'hoch' ? 60 + 15 * l : Math.max(10, Math.round(it.p * (l > 1 ? 1.5 : l ? 1 : 0.6) / 5) * 5)), stEw = (it, l) => Math.round((it.e || 0) * (1 + l / (it.id === 'hoch' ? 3 : 2)));
const stLn = (it, l) => (it.id === 'hoch' ? 'Ausbau ' + l : 'Stufe ' + (l + 1)); // l Ausbauten: so heißt das
function stLagRein(id, l) { if (!l) return; stBoard().l = stBoard().l || {}; stBoard().l[id] = [...stLag(id), l].sort((a, b) => b - a); }
function stLagRaus(id, l) { const q = stLag(id).slice(), i = l == null ? 0 : q.indexOf(l); if (i < 0 || !q.length) return 0; const [v] = q.splice(i, 1); if (q.length) stBoard().l[id] = q; else { delete stBoard().l[id]; if (!Object.keys(stBoard().l).length) delete stBoard().l; } return v; }
const stGl = g => (g.i != null ? stLv(stBoard().p[g.i]) : stFrei(g.id) > 0 ? stLag(g.id)[0] || 0 : 0);
function stBesser() {
  const e = stBoard().p[ui.sp], it = e && stIt(e[0]), l = stLv(e); if (!e || it.hof || l >= stMx(it)) return; if (it.id === 'rat') { paDlg(); return; } if (paBis(it, l) > paSt()) { toast('Weiter geht es ab Parlament Stufe ' + paBis(it, l) + '.', 'Zum Parlament', paDlg); return; } const p = stUpP(it, l), was = it.n + ', ' + stLn(it, l + 1), vor = stStand().i; if (stBalance(it) < p) { toast('Dir fehlen noch ' + tsd(p - stBalance(it)) + ' ' + stCurrency(it) + '.'); return; }
  if(cityShared())return citySend('up',e);
  e[5] = l + 1; const po = stBild1(it.id, p); stBook(-p, was, it.night); ui.snew = ui.sp; ui.sup = 1; save(); render(); inFoc('[data-act=c-up]') || stFoc(); const z = stStand();
  toast(it.n + (it.pl ? ' sind' : ' ist') + (it.id === 'hoch' ? ' jetzt bei Ausbau ' + (l + 1) : ' jetzt Stufe ' + (l + 2)) + ': ' + STU[it.id].t[l] + '.' + stPoT(po) + (z.i > vor ? ' ' + stBoard().n + ' ist jetzt ' + (z.n === 'Dorf' ? 'ein ' : 'eine ') + z.n + '!' : ''), 'Rückgängig', () => { if (!stBoard().p.includes(e) || stLv(e) !== l + 1) return; if (l) e[5] = l; else e.length = 5; stPoZ(po); stRefund(p, was, it.night); save(); render(); });
}
const stNow = () => view === 'haus' && ui.hv === 'st';
// Nur bestätigte Stadtmitglieder. Fehlende Plätze nach einem Import wiederherstellen.
function stSync() {
  const a = JSON.stringify(stBoard().p); stBoard().p = stBoard().p.filter(e => { const it = stIt(e[0]); return it && (!it.nb || stNb(it.nb)); }); const hof = stBoard().p.find(e => e[0] === 'hof') || [0, 5, 5]; paStell(hof);
  cityResidents().forEach(nb => { const id = 'nb:' + nb.id; if (stBoard().p.some(e => e[0] === id)) return; const q = stPlatz(stIt(id), hof[1] + 1, hof[2] + 1, stBoard().t, stOcc(stBoard().p)); if (q) stBoard().p.push([id, q.x, q.y, q.r, 0]); });
  return a !== JSON.stringify(stBoard().p);
}
// Startgeschenk: eine Straße vom Ortsschild bis vor die eigene Haustür
function stGift() {
  if (stBoard().g) return false; stBoard().g = 1; const h = stBoard().p.find(e => e[0] === 'hof'), occ = stOcc(stBoard().p); let n = 0;
  if (h[2] === STAUS - 2) for (let x = STN - 1; x >= h[1]; x--) { const k = x + ',' + STAUS; if (stBoard().t[k] || occ[k]) continue; stBoard().t[k] = 's'; n++; }
  if (n) stBoard().own.s = Math.min(STTMAX, stOwn('s') + n); return n > 0;
}
// --- Wie groß ist der Ort? Einwohner und verschiedene Einrichtungen zählen zusammen
const STRANG = [['Siedlung', 0, 0], ['Dorf', 9, 3], ['Gemeinde', 40, 6], ['Kleinstadt', 120, 10], ['Stadt', 300, 15], ['Großstadt', 600, 21]];
function stStand() {
  const e = stBoard().p.reduce((s, q) => s + stEw(stIt(q[0]), stLv(q)), 0), d = new Set(stBoard().p.map(q => q[0]).filter(id => STM[id] && STM[id].g !== 'wohnen')); [...STWEG, ...STBR].forEach(w => { if (w !== 's' && stCnt(w)) d.add(w); });
  const i = STRANG.reduce((a, r, k) => (e >= r[1] && d.size >= r[2] ? k : a), 0), nx = STRANG[i + 1]; let p = 1, t = '';
  if (nx) { const l = STRANG[i], f = (v, a, b) => Math.max(0, Math.min(1, (v - a) / Math.max(1, b - a))); p = (f(e, l[1], nx[1]) + f(d.size, l[2], nx[2])) / 2; const we = nx[1] - e, wd = nx[2] - d.size; t = 'Bis zur Stufe „' + nx[0] + '“ ' + (we + wd === 1 ? 'fehlt noch ' : 'fehlen noch ') + [we > 0 ? tsd(we) + (we === 1 ? ' Einwohner' : ' Einwohner') : '', wd > 0 ? wd + (wd === 1 ? ' neue Einrichtung' : ' verschiedene Einrichtungen') : ''].filter(Boolean).join(' und ') + '.'; }
  return {e, d: d.size, n: STRANG[i][0], i, nx, p, t};
}
// --- Ortsschild: gelb mit schwarzem Rand, vor dem Grundstück und am Rand der Karte
function stSchild(k, w) {
  const n = stBoard().n, T = s => gsTint(s, k === 'night' ? 'dusk' : k), b = Math.min(23, 214 / Math.max(6, n.length * 0.98)), win = w;
  return T(gE(70, 107, 48, 4.4, '#1d2a20', gO(0.2)) + gR(23, 44, 5.4, 64, '#8b95a5') + gR(111.6, 44, 5.4, 64, '#8b95a5') + gR(23, 44, 1.8, 64, '#c3cad4') + gR(111.6, 44, 1.8, 64, '#c3cad4') + gR(2, 4, 136, 60, '#20242c', ' rx="8"') + gR(3.4, 5.4, 133.2, 57.2, '#f8c921', ' rx="6.8"') + gR(6.6, 8.6, 126.8, 50.8, 'none', ' rx="4.6" stroke="#20242c" stroke-width="2"')) +
    '<g font-family="Figtree,system-ui,sans-serif" text-anchor="middle" fill="#20242c"><text x="70" y="' + gn(31 + b * 0.24) + '" font-size="' + gn(b) + '" font-weight="700"' + (n.length > 12 ? ' textLength="118" lengthAdjust="spacingAndGlyphs"' : '') + '>' + esc(n) + '</text><text x="70" y="52.5" font-size="11.5" font-weight="600">' + stStand().n + '</text></g>' + (win ? gP('M2 9Q3 2 12 2.6Q30-2 52 2T96 1.4T129 2.4Q137 2 138 9Q128 6.4 116 8T84 7T48 8.4T18 7T2 9Z', k === 'night' ? '#8f9ad0' : k === 'dusk' ? '#b9b4dc' : '#ffffff') : '');
}
const stSvg = (k, w) => '<svg viewBox="0 0 140 112" aria-hidden="true" focusable="false">' + stSchild(k, w) + '</svg>';
const stPin = q => (ui.arr ? '<span class="gsort" aria-hidden="true">' + stSvg(q.k, q.win) + '</span>' : '<button type="button" class="gsort' + (stBoard().g || holes(S.plot).length ? '' : ' neu') + '" data-act="c-go" aria-label="Ortsschild ' + esc(stBoard().n) + ', zur Stadt">' + stSvg(q.k, q.win) + '<span aria-hidden="true">Zur Stadt</span></button>');
// --- Karte zeichnen: Wiese, Kanäle, Wege
const STDI = [[-1, 0], [0, -1], [1, 0], [0, 1]];
function stMask(x, y, art) { // zu welchen Seiten geht es weiter?
  const c = stRd(stAt(x, y)), A = brAt(x, y), ok = (d, i) => { const a = x + d[0], b = y + d[1], q = stAt(a, b), B = brAt(a, b); if (art === 'k') return stKa(q); if (A && A.a === (i & 1)) return false; if (B && (B.ra || B.a === (i & 1))) return B.a === (i & 1); if (a === STN && b === STAUS && y === STAUS) return c !== ''; const r = stRd(q); return c === 'w' ? !!r : r === 's' || r === 'f'; };
  return STDI.map(ok);
}
const stLang = m => { const n = m.filter(Boolean).length; return n === 0 ? [true, false, true, false] : n === 1 ? m.map((v, i) => v || m[(i + 2) % 4]) : m; }; // Enden laufen bis zum Rand des Feldes
function stArme(x, y, m, h, e) { e = e == null ? 0.7 : e; const X = x * 100, Y = y * 100, a = 50 - h, b = 50 + h; let d = stRe(X + a, X + b, Y + a, Y + b); if (m[0]) d += stRe(X - e, X + b, Y + a, Y + b); if (m[2]) d += stRe(X + a, X + 100 + e, Y + a, Y + b); if (m[1]) d += stRe(X + a, X + b, Y - e, Y + b); if (m[3]) d += stRe(X + a, X + b, Y + a, Y + 100 + e); return d; }
const STBIKE = '<g fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="-13" cy="7" r="9"/><circle cx="13" cy="7" r="9"/><path d="M-13 7L-5-8H7L13 7M-5-8L1 7H-13M1 7L7-8M5-13H11M-9-11H-2"/></g>';
function stNetz(q, skip) { // skip: Nummer des Hauses, das gerade versetzt wird, -1 keines. Ohne Angabe bleiben die Gehwege weg, für Kachelbilder
  const W = q.win, F = {ri: '', wa: '', gs: '', gf: '', as: '', af: '', wg: '', br: '', ra: ''}; let mk = '', lin = '', mf = '', zeb = '', bike = '';
  const li = (a, b, z) => 'M' + sP(a[0], a[1], z) + 'L' + sP(b[0], b[1], z);
  for (let y = 0; y < STN; y++) for (let x = 0; x < STN; x++) {
    const c = stAt(x, y), r = stRd(c), X = x * 100, Y = y * 100; if (!c) continue;
    if (stKa(c)) { const m = stLang(stMask(x, y, 'k')); F.ri += stArme(x, y, m, 45); F.wa += stArme(x, y, m, 35, 1); }
    if (!r) continue; const m0 = stMask(x, y, r), m = stLang(m0), n = m0.filter(Boolean).length, gerade = (m[0] && m[2] && !m[1] && !m[3]) || (m[1] && m[3] && !m[0] && !m[2]), ax = m[0] && !m[1] && !m[3] ? 0 : 1, hw = r === 'w' ? 14 : r === 'f' ? 38 : 43;
    if (r === 'w') F.wg += stArme(x, y, m, 14); else { F['g' + r] += stArme(x, y, m, hw); F['a' + r] += stArme(x, y, m, r === 'f' ? 28 : 30); STDI.forEach((d, i) => { if (stRd(stAt(x + d[0], y + d[1])) === 'w') { const h = 14; F.wg += i === 0 ? stRe(X - 1, X + 16, Y + 50 - h, Y + 50 + h) : i === 2 ? stRe(X + 84, X + 101, Y + 50 - h, Y + 50 + h) : i === 1 ? stRe(X + 50 - h, X + 50 + h, Y - 1, Y + 16) : stRe(X + 50 - h, X + 50 + h, Y + 84, Y + 101); } }); }
    const P = (u, v) => (ax ? [X + v, Y + u] : [X + u, Y + v]);
    if (r === 's' && gerade) lin += [[10, 32], [60, 82]].map(s => li(P(s[0], 50), P(s[1], 50))).join('');
    if (r === 's' && n >= 3) STDI.forEach((d, i) => { if (!m[i] || stRd(stAt(x + d[0], y + d[1])) === 'f') return; for (let k = -24; k <= 24; k += 9.6) { const a = i === 0 || i === 1 ? 7 : 82, e = a + 11; zeb += i & 1 ? stRe(X + 50 + k - 2.4, X + 50 + k + 2.4, Y + a, Y + e) : stRe(X + a, X + e, Y + 50 + k - 2.4, Y + 50 + k + 2.4); } });
    if (r === 'f' && gerade) { mf += li(P(0, 25), P(100, 25)) + li(P(0, 75), P(100, 75)); if ((x + y) % 2 === 0 || n < 2) bike += '<g transform="matrix(' + [SA, SB, -SA, SB, stX(X + 50, Y + 50), stY(X + 50, Y + 50)].map(v => Math.round(v * 1000) / 1000).join(' ') + ')' + (ax ? '' : ' rotate(-90)') + '">' + STBIKE + '</g>'; }
    if (stKa(c)) { // Brücke: Mauer vorn, Geländer an den offenen Seiten
      const s = [[[0, 0], [0, 100]], [[0, 0], [100, 0]], [[100, 0], [100, 100]], [[0, 100], [100, 100]]]; STDI.forEach((d, i) => { if (m[i]) return; const f = i === 0 || i === 1 ? 50 - hw : 50 + hw, a = i & 1 ? [X + (m[0] ? 0 : 50 - hw), Y + f] : [X + f, Y + (m[1] ? 0 : 50 - hw)], b = i & 1 ? [X + (m[2] ? 100 : 50 + hw), Y + f] : [X + f, Y + (m[3] ? 100 : 50 + hw)]; if (i > 1) F.br += stPo([a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], -10], [a[0], a[1], -10]); F.ra += li(a, b, 11) + [0, 0.25, 0.5, 0.75, 1].map(t => { const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return li2(p); }).join(''); });
    }
  }
  function li2(p) { return 'M' + sP(p[0], p[1], 0) + 'L' + sP(p[0], p[1], 11); }
  const as = W ? '#7d8794' : '#7c8492', gh = W ? '#eef2f6' : '#d9d6cc', T = s => gsTint(s, q.k);
  const wa = F.ri ? T(gP(F.ri, W ? '#f1f5f8' : '#cbc3b2') + gP(F.wa, W ? '#8d9aa3' : '#8f8672') + '<clipPath id="hg-stk"><path d="' + F.wa + '"/></clipPath><g clip-path="url(#hg-stk)"><g transform="translate(0 5)">' + gP(F.wa, W ? '#9cc4d8' : '#5fabc9') + '</g><g transform="translate(0 6.4)">' + gP(F.wa, W ? '#b4d4e3' : '#74bbd4') + '</g></g>') : '';
  const rd = T((skip == null ? '' : boWege(q, skip)) + gP(F.gs, gh) + gP(F.gf, gh) + (F.wg ? gP(F.wg, W ? '#d8d3c8' : '#dccda6') : '') + (F.br ? gP(F.br, '#a59c8a') : '') + gP(F.as, as) + gP(F.af, W ? '#b4695e' : '#bb5a4b') + gL(lin, '#f7f8fa', 1.1, gO(0.9)) + gL(mf, '#fbeeea', 0.9, gO(0.85)) + gP(zeb, '#f7f8fa', gO(0.92)) + glBild(q) + '<g opacity=".95">' + bike + '</g>' + (F.ra ? gL(F.ra, '#8a6a48', 1.1) : ''));
  return [wa, rd];
}
const STBAUM = [[-60, 180, 1.1], [-150, 420, 1.2, 1], [-90, 660, 1], [-190, 900, 1.2], [-80, 1080, 1.1, 1], [160, -80, 1.1, 1], [400, -160, 1.2], [640, -70, 1], [860, -170, 1.2, 1], [1080, -80, 1.1], [1330, 180, 1.1], [1420, 420, 1.2, 1], [1300, 980, 1.1], [1390, 1120, 1.2, 1], [120, 1300, 1.1], [420, 1380, 1.2, 1], [700, 1290, 1], [940, 1390, 1.2], [1180, 1310, 1, 1], [-260, 200, 1.2], [200, -300, 1.2, 1], [700, -330, 1.1], [1250, -260, 1.2], [1600, 300, 1.2], [1620, 1050, 1.1, 1], [300, 1600, 1.2], [900, 1620, 1.2, 1], [-330, 620, 1.1, 1], [-300, 1150, 1.2], [-420, 380, 1.2], [420, -480, 1.2], [1820, 520, 1.2, 1], [560, 1820, 1.2]];
