// Gemeinsame Serie mit einem Nachbarn: Tage, an denen ihr beide gelernt habt, bis heute oder gestern
const stkMe = k => (lday(k) ? '1' : frozen(k) || calOffS(k) ? '2' : '0');
const stkFr = (nb, k) => { if (nb.peer && k < sharedSince()) return '0'; const i = Math.round((pYmd(nb.le) - pYmd(k)) / 864e5); return i >= 0 && i < nb.ls.length ? nb.ls[i] : '0'; };
function nbStk(nb) {
  if (!nb.ls || !okD(nb.le)) return null;
  const t = today(), y = addD(t, -1), fr = k => stkFr(nb, k), me = stkMe, both = k => me(k) === '1' && fr(k) === '1', kept = k => me(k) !== '0' && fr(k) !== '0', rec = vzRec(nb.id);
  const stale = nb.le < y, end = stale ? nb.le : t;
  // Der Code reicht nur 100 Tage zurück. Was davor lag, weiß die Vitrine (S.vz.f).
  let k = both(end) ? end : addD(end, -1), n = 0, all = 0;
  for (let i = 0; i < 400; i++) { if (rec && k === rec.d) all = n + rec.n; if (both(k)) n++; else if (!kept(k)) break; k = addD(k, -1); }
  n = Math.max(n, all);
  const meOn = lday(t), frOn = !stale && fr(t) === '1';
  let txt;
  if (stale && nb.peer) txt = 'Stand vom ' + dLabel(nb.le) + '. Wartet auf Aktualisierung.';
  else if (stale) txt = 'Stand vom ' + dLabel(nb.le) + '. Neuere Tage zeigt ' + (nb.lid ? 'die Live-Verbindung, sobald ' + nb.n + ' PlayDo wieder öffnet.' : 'erst ein neuer Code.');
  else if (!n) txt = 'Lernt beide am selben Tag, dann startet eure Serie.';
  else if (meOn && frOn) txt = 'Heute habt ihr beide gelernt.';
  else txt = 'Heute noch offen bei ' + (!meOn && !frOn ? 'euch beiden' : !meOn ? 'dir' : nb.n) + '.';
  return {n, txt, on: meOn && frOn, st: stale};
}
const tage = n => n + (n === 1 ? ' Tag' : ' Tage');
function frList() {
  if (!seriesFriends().length) return '<p class="small mute">Füg unter „Grundstück“ bei „Freunde“ Freunde hinzu. Dann seht ihr hier, wie viele Tage am Stück ihr beide gelernt habt, und bekommt für jeden davon ein Sammelstück und Freundschaftstaler.</p><p><button type="button" class="btn" data-act="tonb">Zu Freunden</button></p>';
  return '<ul class="frl">' + seriesFriends().map(nb => { const k = nbStk(nb); return '<li class="' + (k && k.n ? 'on' : '') + '">' + FLAME + '<span class="fn">' + esc(nb.n) + '</span><b>' + (k ? tage(k.n) : '') + '</b><span class="fs">' + esc(k ? k.txt : 'Für eure Serie braucht ' + nb.n + ' die neue Version und einen neuen Code.') + '</span>' + friendBonusLabel(k,false) + (nb.peer ? (stkFr(nb,today())==='0' ? pokeButton(nb.peer,false,nb.n) : '') : faBtn(nb, 'btn frbt')) + (k ? vzTrack(k) : '') + '</li>'; }).join('') + '</ul>';
}
function stkWeek() {
  const t = today(), m = monOf(t), lab = {fut: 'kommt noch', ok: 'gelernt', frz: 'Serienschutz eingesetzt', off: 'ganztägiger Termin, Serie pausiert', open: 'heute noch offen', miss: 'nicht gelernt'};
  return '<ol class="stkweek" aria-label="Diese Woche">' + [...Array(7)].map((_, i) => {
    const k = addD(m, i), d = pYmd(k), st = k > t ? 'fut' : lday(k) ? 'ok' : frozen(k) ? 'frz' : calOffS(k) ? 'off' : k === t ? 'open' : 'miss';
    return '<li class="' + st + (k === t ? ' today' : '') + '"><span class="dot">' + (st === 'ok' ? FLAME : st === 'frz' ? SHIELD : st === 'off' ? CALI : '') + '</span><span aria-hidden="true">' + WD[d.getDay()] + '</span><span class="vh">' + DAYS[d.getDay()] + ': ' + lab[st] + '</span></li>';
  }).join('') + '</ol>';
}
function openStreak(focusSel) {
  const t = today(), n = streak(), on = lday(t), thr = stkThr(), left = Math.max(0, thr - prodMins(S.days[t])), best = Math.max(n, bestStreak()), st = S.stk, ci = cbInfo(), neu = !n && ci.re;
  const td = on ? 'Heute zählt schon. Morgen geht es weiter.' : calOffS(t) ? 'Heute hast du ganztägig ' + calQ(calOffE(t)) + ' eingetragen. Deine Serie pausiert und läuft morgen weiter.' : n ? 'Lern heute noch ' + dur(left) + ', dann wächst deine Serie auf ' + tage(n + 1) + '.' : neu ? 'Lern heute ' + dur(left) + ', dann startet deine Serie neu.' : 'Lern heute ' + dur(left) + ', dann startet deine Serie.';
  const shields = [0, 1].map(i => SHIELD.replace('class="shield"', 'class="shield' + (i < st.frz ? '' : ' off') + '"')).join('');
  dlg('<p class="kick">Lernserie</p><div class="stkhero' + (on ? ' on' : '') + '">' + FLAME + '<div><h2 id="dlg-h">' + (neu ? 'Bereit für den Neustart' : tage(n) + ' am Stück') + '</h2><p>' + esc(td) + '</p></div></div>' + stkWeek() + '<p class="celre"><button type="button" class="link" data-act="celre">' + (on && st.cel === t ? 'Feier noch einmal ansehen' : 'Animation ansehen') + '</button></p>' +
    '<p class="mute small">' + (best > n ? 'Deine längste Serie: ' + tage(best) + '. ' : n > 1 ? 'Das ist deine längste Serie bisher. ' : '') + 'Ein Tag zählt, sobald du an ihm mindestens ' + thr + ' Minuten mit dem Timer gelernt hast. Er beginnt mit deiner Aufstehzeit um ' + esc(S.set.wake) + '. Ganztägige Termine, die du vorher in den Kalender einträgst, unterbrechen die Serie nicht.</p>' +
    cbSec() + bonSec() + nSec() + '<section class="stksec"><h3>Serienschutz</h3><p class="small">Verpasst du einen Tag, rettet ein Serienschutz deine Serie. Er wird dann von selbst eingesetzt. Du kannst zwei auf Vorrat haben. Reißt die Serie doch, gibt es für den Neustart ' + CBP + ' Taler, höchstens einmal in sieben Tagen.</p><div class="frzrow"><span class="frzn">' + shields + st.frz + ' von ' + FRZMAX + ' auf Vorrat</span>' + (st.frz < FRZMAX ? '<button type="button" class="btn" data-act="frzbuy">' + COIN + 'Für ' + FRZP + ' Taler kaufen</button>' : '') + '</div>' + (st.fd.length ? '<p class="mute small">Zuletzt eingesetzt am ' + dLabel(st.fd[st.fd.length - 1]) + '.</p>' : '') + '</section>' +
    '<section class="stksec"><h3>Freundesserien</h3>' + (seriesFriends().length ? '<p class="small">Für jeden Tag, an dem ihr beide lernt, bekommt ihr ein Stück in eure <button type="button" class="link" data-act="vzgo">Vitrine</button>. Dazu gibt es den doppelten Serienbonus in Freundschaftstalern. Ab 7.000 steigt er jeden weiteren Lerntag um 1.000.</p>' : '') + frList() + '</section>' +
    '<div class="dacts"><button type="button" class="btn pri" data-act="close">Schließen</button>' + whyBtn('w-streak', 'Warum eine Serie?') + '</div>');
  const f = (focusSel && document.querySelector('#dlg ' + focusSel)) || document.querySelector('#dlg [data-act=close]'); if (f) f.focus({preventScroll: !focusSel}); if (!focusSel) g$('dlg').scrollTop = 0;
}
function buyFreeze() {
  const st = S.stk;
  if (st.frz >= FRZMAX) { toast('Du hast schon ' + FRZMAX + ' Serienschutz auf Vorrat.'); return; }
  if (S.coins < FRZP) { toast('Dir fehlen noch ' + (FRZP - S.coins) + ' Taler.'); return; }
  S.coins -= FRZP; st.frz++; st.spent += FRZP; coinLog(-FRZP, 'Serienschutz');
  save(); render(); openStreak('[data-act=frzbuy]');
  toast('Serienschutz gekauft. ' + st.frz + ' von ' + FRZMAX + ' auf Vorrat.', 'Rückgängig', () => {
    if (S.stk.frz < 1) return;
    S.stk.frz--; S.stk.spent = Math.max(0, S.stk.spent - FRZP); S.coins += FRZP;
    const i = S.coinLog.findIndex(e => e.n === -FRZP && e.w === 'Serienschutz'); if (i >= 0) S.coinLog.splice(i, 1);
    save(); render(); if (!document.getElementById('ov').hidden) openStreak();
  });
}
// Freunden Bescheid geben (v28, 2026-12-22): Hast du heute gelernt und bei einem Nachbarn fehlt der Tag noch, erinnert die Feier zur
// Lernserie daran, danach ein Streifen auf Heute. Der Knopf teilt eine fertige Nachricht oder kopiert sie, verschickt wird sie im eigenen Chat.
// S.stk.fa: d Tag, t wem an diesem Tag schon Bescheid gegeben wurde, x für diesen Tag ausgeblendet.
const FADAYS = 14;
const normFa = f => { f = f && typeof f === 'object' && okD(f.d) ? f : {}; return {d: f.d || '', t: [...new Set((Array.isArray(f.t) ? f.t : []).filter(i => typeof i === 'string' && /^[a-z0-9]{4,40}$/i.test(i)))].slice(0, 30), x: f.x ? 1 : 0}; };
const faDay = () => { const t = today(); if (S.stk.fa.d !== t) S.stk.fa = {d: t, t: [], x: 0}; return S.stk.fa; };
const faTold = nb => S.stk.fa.d === today() && S.stk.fa.t.includes(nb.id);
// Fehlt heute nur noch der Lerntag dieses Nachbarn? n: der wievielte gemeinsame Tag es wird, 0 wenn der Stand dafür zu alt ist.
// Wer heute einen ganztägigen Termin hat, bekommt keine Nachricht.
function faOf(nb) {
  const t = today(); if (!lday(t)) return null;
  const k = nbStk(nb); if (!k || k.on || (!k.st && stkFr(nb, t) === '2')) return null;
  return {nb, n: k.st ? 0 : k.n + 1, p: vzRank(k.n + 1)};
}
// Wem du heute noch Bescheid geben kannst, die längste Serie zuerst. Nach der Abschaltzeit bleibt das Handy weg, alte Stände zählen nicht mehr.
function faOpen() {
  const m = mode(), lo = addD(today(), -FADAYS); if (m === 'shutdown' || m === 'sleep') return [];
  return S.nbs.filter(nb => okD(nb.le) && nb.le >= lo && !faTold(nb)).map(faOf).filter(Boolean).sort((a, b) => b.n - a.n);
}
const faNames = l => (l.length > 3 ? l.slice(0, 2).map(p => p.nb.n).join(', ') + ' und ' + (l.length - 2) + ' weiteren' : listDe(l.map(p => p.nb.n)));
function faTxt(l) {
  const p = l[0], n = p.nb.n, off = l.filter(q => !q.nb.lid).length;
  if (l.length > 1) return 'Wer heute auch lernt, bekommt mit dir ein Sammelstück.' + (off === l.length ? ' Tauscht danach neue Codes.' : off ? ' Wer nicht live teilt, schickt dir danach einen neuen Code.' : '');
  return 'Lernt ' + n + ' heute auch, ' + (p.n === 1 ? 'startet eure gemeinsame Serie mit dem ersten Sammelstück.' : 'bekommt ihr beide das ' + (p.n ? 'Sammelstück für Tag ' + p.n : 'nächste Sammelstück') + '.') + (off ? ' Tauscht danach neue Codes.' : '');
}
// Die Nachricht für den Chat. Von der eigenen Seite aus steht auch der Link zu PlayDo darin.
function faMsg(l) {
  const p = l[0], one = l.length === 1, off = l.filter(q => !q.nb.lid).length;
  return 'Hey' + (one && p.nb.n !== 'Ohne Namen' ? ' ' + p.nb.n : '') + ', ich habe heute schon gelernt 🔥 ' +
    (one ? 'Wenn du heute auch noch 20 Minuten mit PlayDo lernst, ' + (p.n === 1 ? 'startet unsere gemeinsame Serie, und wir bekommen beide das erste Sammelstück.' : 'bekommen wir beide das ' + (p.n ? 'Sammelstück für Tag ' + p.n + ' unserer gemeinsamen Serie.' : 'nächste Sammelstück für unsere gemeinsame Serie.')) + (off ? ' Schick mir danach deinen neuen Code, ich schicke dir meinen.' : '')
      : 'Wer von euch heute auch noch 20 Minuten mit PlayDo lernt, bekommt mit mir zusammen ein Sammelstück.' + (off === l.length ? ' Schickt mir danach euren neuen Code, ich schicke euch meinen.' : off ? ' Wer nicht live teilt, schickt mir danach bitte einen neuen Code.' : '')) +
    (location.protocol === 'https:' && liveHost() ? '\n' + location.origin + location.pathname : '');
}
const faCan = () => typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches, faLab = () => 'Nachricht ' + (faCan() ? 'teilen' : 'kopieren');
// das Stück, um das es geht, noch als Schatten
const faPic = p => '<span class="fapic" aria-hidden="true">' + vzPic(p.p) + '</span>';
function faBar() {
  if (S.timer || (S.stk.fa.x && S.stk.fa.d === today())) return '';
  const l = faOpen(); if (!l.length) return '';
  return '<section class="fabar" aria-labelledby="fa-h">' + faPic(l[0]) + '<div><h2 id="fa-h">Sag ' + esc(faNames(l)) + ' Bescheid</h2><p>' + esc(faTxt(l)) + '</p></div><button type="button" class="btn" data-act="fago">' + faLab() + '</button><button type="button" class="qx" data-act="fahide" aria-label="Für heute ausblenden" title="Für heute ausblenden">' + XICO + '</button></section>';
}
// Block in der Feier; min: Es gibt schon ein Stück mit jemand anderem zu sehen, dann reicht eine Zeile
function faCel(min) {
  const l = faOpen(); if (!l.length) return '';
  const b = '<button type="button" class="' + (min ? 'link' : 'btn') + '" data-act="fago">' + faLab() + '</button>';
  return min ? '<p class="celfa min" id="celfa"><span>Sag auch ' + esc(faNames(l)) + ' Bescheid.</span> ' + b + '</p>'
    : '<div class="celfa" id="celfa">' + faPic(l[0]) + '<p><b>Sag ' + esc(faNames(l)) + ' Bescheid</b><span>' + esc(faTxt(l)) + '</span></p>' + b + '</div>';
}
// in den Freundesserien und auf der Karte des Nachbarn
const faBtn = (nb, c) => (faOf(nb) ? '<button type="button" class="' + c + '" data-act="fago" data-nb="' + esc(nb.id) + '" aria-label="' + esc(nb.n) + (faTold(nb) ? ' noch einmal' : '') + ' Bescheid geben">' + (faTold(nb) ? 'Noch einmal Bescheid geben' : 'Bescheid geben') + '</button>' : '');
// Streifen auf Heute und Block in der Feier nachziehen, ohne den Rest neu zu zeichnen
function faSync() {
  const c = document.getElementById('celfa'), w = document.getElementById('fabar');
  if (c && !c.dataset.ok && !faOpen().length) c.remove();
  if (!w) return;
  const h = faBar(), foc = w.contains(document.activeElement); if (h === ui.fah) return;
  ui.fah = h; w.innerHTML = h;
  if (foc) { const f = w.querySelector('.btn') || document.getElementById('stkchip'); if (f) f.focus({preventScroll: true}); }
}
async function faGo(id, b) {
  const l = id ? S.nbs.filter(nb => nb.id === id).map(faOf).filter(Boolean) : faOpen();
  if (!l.length) { faSync(); return; }
  const msg = faMsg(l), told = () => { const f = faDay(); l.forEach(p => { if (!f.t.includes(p.nb.id)) f.t.push(p.nb.id); }); save(); };
  const ok = t => {
    told();
    const c = document.getElementById('celfa');
    if (c) { c.dataset.ok = '1'; c.classList.add('ok'); c.innerHTML = '<p role="status">' + CHECK + '<span>' + t + '</span></p>'; const w = document.querySelector('#celc [data-act=celok]'); if (w) w.focus({preventScroll: true}); }
    else { if (id && b && b.isConnected) { b.textContent = 'Noch einmal Bescheid geben'; b.setAttribute('aria-label', l[0].nb.n + ' noch einmal Bescheid geben'); } toast(t); }
    faSync();
  };
  if (faCan()) {
    try { await navigator.share({text: msg}); ok('Nachricht geteilt.'); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(msg); ok('Nachricht kopiert. Füg sie in euren Chat ein.'); }
  catch (e) {
    // Kopieren ist hier nicht erlaubt: Die Nachricht steht markiert zum Kopieren bereit
    const c = document.getElementById('cel'); if (c && !c.hidden) closeCel();
    told(); faSync();
    dlg('<p class="kick">Lernserie</p><h2 id="dlg-h">Sag ' + esc(faNames(l)) + ' Bescheid</h2><p><label for="fa-out">Kopier die Nachricht und füg sie in euren Chat ein.</label></p><textarea id="fa-out" readonly rows="6">' + esc(msg) + '</textarea><div class="dacts"><button type="button" class="btn pri" data-act="close">Schließen</button></div>');
    const o = document.getElementById('fa-out'); o.focus(); o.select();
  }
}
function faHide() { faDay().x = 1; save(); faSync(); }
