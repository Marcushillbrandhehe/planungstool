// Nachbarn: Grundstücke per Code austauschen, auf der eigenen Seite auch live über Firebase
const earnedTotal = () => S.coins + (S.stk ? S.stk.spent : 0) + Object.keys(S.plot.own).reduce((a, k) => a + (ITEM[k] ? (ITEM[k].night ? 0 : ITEM[k].p) : hsPreis(k)), 0);
const nightEarned = () => S.ncoins + (S.plot.mp || 0) + NSHOP.reduce((a, it) => a + (owns(it.id) ? it.p : 0), 0);
const phoneEves = () => { const t = today(); let n = 0; for (let i = 0; i < 7; i++) { const d = S.days[addD(t, -i)]; if (d && d.phone) n++; } return n; };
// Teile, die nur auf dem eigenen Gerät zu sehen sind
const NBNEU = ['dog2', 'heck', 'wurf'];
function nbObj() {
  if (!S.nbId) S.nbId = (uid() + uid() + uid()).slice(0, 16);
  const list = chronData(), titles = S.nbTitles !== false;
  const o = {k: 'ptg', v: 1, id: S.nbId, n: String(S.nbName || '').trim().slice(0, 30), at: Date.now(), own: Object.keys(S.plot.own).filter(k => ITEM[k] && !NBNEU.includes(k)).concat(Object.keys(S.plot.own).filter(k => !ITEM[k] && /^(wall|roof)-/.test(k))), wall: S.plot.wall, roof: S.plot.roof,
    earned: earnedTotal(), ne: nightEarned(), ev: phoneEves(), done: list.length, wt: list.filter(e => e.m > 0).length, ch: list.slice(0, 30).map(e => [e.d, e.t, titles ? e.n.slice(0, 80) : '', e.c, e.m, ...(e.b ? [e.b] : [])])};
  o.ls = lsStr(); o.le = today(); o.sn = streak(); o.ns = nsStr(); o.nn = nStk();
  const vr = vzShown(), vn = vzOwn().length; if (vr) o.vz = vr; if (vn) o.vn = vn; if (S.vz.p.length) o.vp = S.vz.p;
  const mv = wmOut(); if (mv.length) o.mv = mv;
  const tz = S.nbGoal === false ? null : tzOut(); if (tz) Object.assign(o, tz);
  if (LV.on && live.uid) o.lid = live.uid;
  return o;
}
function nbCode() {
  const by = new TextEncoder().encode(JSON.stringify(nbObj())); let b = '';
  for (let i = 0; i < by.length; i++) b += String.fromCharCode(by[i]);
  return 'PTG1.' + btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + '.';
}
function normNbOne(o) {
  if (!o || typeof o !== 'object' || o.k !== 'ptg' || o.v !== 1 || typeof o.id !== 'string' || !/^[a-z0-9]{4,40}$/i.test(o.id)) return null;
  const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
  const num = (v, max) => Math.max(0, Math.min(max, Math.floor(+v || 0)));
  const own = [...new Set((Array.isArray(o.own) ? o.own : []).filter(k => typeof k === 'string' && (ITEM[k] || /^(wall|roof)-[a-z]{1,20}$/.test(k))))].slice(0, 60);
  const ch = (Array.isArray(o.ch) ? o.ch : []).slice(0, 40).filter(e => Array.isArray(e) && /^\d{4}-\d\d-\d\d$/.test(e[0])).map(e => [e[0], /^\d\d:\d\d$/.test(e[1]) ? e[1] : '', str(e[2], 80), num(e[3], 1e12), num(e[4], 6000), ...(num(e[5], 1e12) ? [Math.min(num(e[3], 1e12), num(e[5], 1e12))] : [])]);
  return {k: 'ptg', v: 1, id: o.id, n: str(o.n, 30) || 'Ohne Namen', at: num(o.at, 9e15), own, wall: PAINT.wall.some(c => c[0] === o.wall) ? o.wall : PAINT.wall[0][0], roof: PAINT.roof.some(c => c[0] === o.roof) ? o.roof : PAINT.roof[0][0],
    earned: num(o.earned, 1e14), ne: o.ne == null ? null : num(o.ne, 1e7), ev: o.ev == null ? null : num(o.ev, 7), done: num(o.done, 1e6), wt: num(o.wt, 1e6), ch, lid: typeof o.lid === 'string' && LIVEID.test(o.lid) ? o.lid : undefined,
    ls: typeof o.ls === 'string' && /^[012]{1,100}$/.test(o.ls) ? o.ls : undefined, le: okD(o.le) ? o.le : undefined, sn: o.sn == null ? undefined : num(o.sn, 1e5), ns: typeof o.ns === 'string' && /^[01]{1,100}$/.test(o.ns) ? o.ns : undefined, nn: o.nn == null ? undefined : num(o.nn, 1e5), vz: vzOk(+o.vz) ? +o.vz : undefined, vn: o.vn == null ? undefined : num(o.vn, 2 * VZMAX), vp: Array.isArray(o.vp) && o.vp.length ? vpNorm(o.vp) : undefined, mv: wmIn(o.mv), ...tzIn(o)};
}
function parseNb(raw) {
  try {
    // der Punkt am Ende trennt den Code vom Text danach, auch wenn ein Messenger Zeilen umbricht
    const m = /PTG1\.([A-Za-z0-9_-]+)\./.exec(String(raw || '').replace(/\s+/g, '')) || /PTG1\.([A-Za-z0-9_-]+)/.exec(String(raw || ''));
    if (!m || m[1].length > 80000) return null;
    const t = m[1].replace(/-/g, '+').replace(/_/g, '/'), b = atob(t + '='.repeat((4 - t.length % 4) % 4));
    const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return normNbOne(JSON.parse(new TextDecoder().decode(u)));
  } catch (e) { return null; }
}
function normNb(o) {
  o.nbs = (Array.isArray(o.nbs) ? o.nbs : []).map(normNbOne).filter(Boolean).slice(0, 30);
  if (typeof o.nbName !== 'string') o.nbName = '';
  if (typeof o.nbId !== 'string' || !/^[a-z0-9]{4,40}$/i.test(o.nbId)) delete o.nbId;
  return o;
}
function nbCard(nb, i) {
  const own = {}; nb.own.forEach(k => { own[k] = 1; });
  const parts = SHOP.filter(it => own[it.id]).length, xparts = XSHOP.filter(it => own[it.id]).length, nparts = NSHOP.filter(it => own[it.id]).length, at = new Date(nb.at), list = nb.ch.map(e => ({d: e[0], t: e[1], n: e[2], c: e[3], m: e[4], b: e[5] || 0})), mix = chronMix(list, wmRows(nb.mv)), wn = wm7(nb.mv, nb.le || today());
  const xt = [xparts ? xparts + ' vom Ausbau' : '', nparts ? nparts + (nparts === 1 ? ' Nachtschatz' : ' Nachtschätze') : '', nb.vn ? nb.vn + (nb.vn === 1 ? ' Sammelstück' : ' Sammelstücke') : ''].filter(Boolean);
  const stand = nb.at ? dLabel(ymd(at)) + ', ' + pad(at.getHours()) + ':' + pad(at.getMinutes()) : 'unbekannt';
  return '<article class="card nbcard" data-nbid="' + esc(nb.id) + '">' + nbPic(nb, i) + '<div class="nbbody">' +
    '<div class="plothead"><div><p class="kick">' + (nb.lid && live.st === 'ready' && live.nst[nb.lid] === 'live' ? '<span class="lvpill">Live</span>' : '') + 'Stand vom ' + stand + '</p><h3>' + esc(nb.n) + '</h3></div><div class="bals"><p class="bal">' + COIN + '<b>' + tsd(nb.earned) + '</b> Taler verdient</p>' + (nb.ne != null ? '<p class="bal nbal">' + MOON + '<b>' + tsd(nb.ne) + '</b> Nachttaler</p>' : '') + '</div></div>' +
    '<div class="fr-legacy-invite">'+legacyInvite(nb)+'</div>'+
    '<div><div class="pbar" role="progressbar" aria-label="Baufortschritt von ' + esc(nb.n) + '" aria-valuemin="0" aria-valuemax="' + SHOP.length + '" aria-valuenow="' + parts + '"><i style="width:' + Math.round(parts / SHOP.length * 100) + '%"></i></div><p class="prow">' + parts + ' von ' + SHOP.length + ' Teilen fertig' + (xt.length ? ', dazu ' + listDe(xt) : '') + '</p></div>' +
    '<p class="chsum">' + chronSum(nb.done, nb.wt) + (nb.ev != null ? ' Handy an ' + nb.ev + ' der letzten 7 Abende weggelegt.' : '') + (wn ? ' ' + wmSum(wn) : '') + '</p>' + nbGoalHtml(nb) + nbStkHtml(nb) + nbNstHtml(nb) + nbLive(nb) +
    (mix.length ? '<details class="chmore nbch"><summary class="disc">Chronik ansehen</summary>' + chronList(mix, '') + (nb.done > list.length ? '<p class="mute small">Der Code enthält die letzten ' + list.length + ' Einträge.</p>' : '') + '</details>' : '') +
    '<p class="nbact"><button type="button" class="btn ghost" data-act="nbdel" data-nb="' + esc(nb.id) + '">Entfernen</button></p></div></article>';
}
function nbStkHtml(nb) {
  const k = nbStk(nb); if (!k) return '';
  return '<div class="nbstk' + (k.n ? ' on' : '') + '">' + FLAME + '<p><b>' + tage(k.n) + ' gemeinsame Serie.</b> ' + esc(k.txt) + (faOf(nb) ? ' ' + faBtn(nb, 'link') : '') + (nb.sn != null ? '<span class="mute small"> ' + esc(nb.n) + ' allein: ' + tage(nb.sn) + ' am Stück.</span>' : '') + '</p>' + friendBonusLabel(k,false) + vzTrack(k) + '</div>';
}
