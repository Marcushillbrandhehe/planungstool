// --- Nachtserie (v68): Abende am Stück, an denen das Handy rechtzeitig weg war, also zwischen einer Stunde vor und zehn Minuten nach der Abschaltzeit.
// Bezahlt wie der Serienbonus (bonOf), aber in Nachttalern und gleich beim Weglegen. Am Tag stehen np (1 rechtzeitig, 0 zu spät) und nb (gebuchter Nachtbonus).
// Abende von früher haben kein np: 15 Nachttaler oder Taler gab es nur fürs rechtzeitige Weglegen. Nichts davon geht an Nachbarn.
const NMOON = '<svg class="nmoon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.6 14.2A8.9 8.9 0 1 1 9.8 3.4a7.1 7.1 0 0 0 10.8 10.8z" fill="currentColor"/></svg>';
const nIn = m => { const l = rel(m) - rel(shutdown()); return l >= -60 && l <= 10; };
const nOk = k => { const d = S.days[k]; return !!(d && d.phone) && (d.np != null ? !!d.np : d.nt === 15 || d.phonePaid === 15 || (d.phonePaid === -1 && nIn(tMin(d.phone)))); };
const abende = n => n + (n === 1 ? ' Abend' : ' Abende');
function nStk() { let k = today(), n = 0; if (!nOk(k)) k = addD(k, -1); while (nOk(k) && n < 4000) { n++; k = addD(k, -1); } return n; }
// längste Serie, bis: nur Abende vor diesem Tag
function nBest(bis) {
  let b = 0, c = 0, v = ''; for (const k of Object.keys(S.days).filter(k => okD(k) && nOk(k) && (!bis || k < bis)).sort()) { c = v && addD(v, 1) === k ? c + 1 : 1; v = k; if (c > b) b = c; }
  return b;
}
// n: Abend der Serie, um den es heute geht, b Betrag, paid gebucht, on heute geschafft, zu spät für heute
function nInfo() {
  const d = S.days[today()] || {}, on = nOk(today()), n = nStk() + (on ? 0 : 1);
  return {n, b: bonOf(n), paid: +d.nb || 0, on, zu: !on && (d.phone ? true : rel(nowMin()) - rel(shutdown()) > 10)};
}
// beim Weglegen: merken, ob es rechtzeitig war, und einmal am Abend den Nachtbonus buchen
function nBuch(d) {
  d.np = nIn(tMin(d.phone)) ? 1 : 0; if (!d.np || d.nb) return null;
  const n = nStk(), b = bonOf(n), b0 = nBest(today()); d.nb = b; earnN(b, 'Nachtbonus Abend ' + n); return {n, b, b0};
}
function nWeek() {
  const t = today(), m = monOf(t), lab = {fut: 'kommt noch', ok: 'Handy rechtzeitig weg', open: 'heute noch offen', miss: 'nicht rechtzeitig weg'};
  return '<ol class="stkweek nweek" aria-label="Deine Abende in dieser Woche">' + [...Array(7)].map((_, i) => {
    const k = addD(m, i), d = pYmd(k), st = k > t ? 'fut' : nOk(k) ? 'ok' : k === t && !nInfo().zu ? 'open' : 'miss';
    return '<li class="' + st + (k === t ? ' today' : '') + '"><span class="dot">' + (st === 'ok' ? NMOON : '') + '</span><span aria-hidden="true">' + WD[d.getDay()] + '</span><span class="vh">' + DAYS[d.getDay()] + ': ' + lab[st] + '</span></li>';
  }).join('') + '</ol>';
}
// Abschnitt im Fenster der Serie
function nSec() {
  if (S.set.unplanned) return '<section class="stksec nsec"><h3 id="nsh" tabindex="-1">Nachtserie</h3><p>Für deine Nachtserie brauchst du ein Abschaltfenster. Lege es unter „Einstellungen“ mit Toni fest.</p></section>';
  const i = nInfo(), n = nStk(), best = Math.max(n, nBest()), tl = v => '<b>' + talK(v) + ' Nachttaler</b>', sd = shutdown(), bis = hm(sd + 10);
  const l0 = i.zu ? 1 : i.n, lad = [0, 1, 2, 3, 4].map(k => { const a = l0 + k, h = !k && !i.zu; return '<li class="' + (h ? 'bnow' : '') + (h && i.on ? ' ok' : '') + '" style="--k:' + (bonOf(a) / bonOf(l0 + 4) * 5).toFixed(2) + '"><b>+' + talK(bonOf(a)) + '</b><i aria-hidden="true">' + (h && i.on ? CHECK : '') + '</i><span>' + (h ? 'heute' : 'Abend ' + a) + '</span></li>'; }).join('');
  const now = i.on ? (i.paid ? 'Heute hast du ' + tl(i.paid) + ' extra bekommen. ' : '') + 'Morgen sind ' + tl(bonOf(i.n + 1)) + ' drin.' : i.zu ? 'Für heute war es zu spät. Leg das Handy morgen bis ' + bis + ' weg, dann startet deine Nachtserie neu.' : 'Leg das Handy heute zwischen ' + hm(sd - 60) + ' und ' + bis + ' weg, dann bekommst du ' + tl(i.b) + ' extra.';
  return '<section class="stksec nsec"><div class="nsh"><span class="nsm">' + NMOON + '</span><div><h3 id="nsh" tabindex="-1">Nachtserie: ' + abende(n) + '</h3><p class="small">' + (best > n ? 'Deine längste: ' + abende(best) + '.' : n > 1 ? 'Das ist deine längste bisher.' : 'Für jeden Abend, an dem das Handy rechtzeitig weg ist.') + '</p></div></div>' + nWeek() +
    '<ol class="bons">' + lad + '</ol><p class="small">' + now + ' Der Bonus wächst wie der Serienbonus. Ein Abend ohne rechtzeitig weggelegtes Handy beendet die Nachtserie.</p>' + nfrSec() + '<p class="celre"><button type="button" class="link" data-act="nagain">' + (i.on && i.paid ? 'Feier noch einmal ansehen' : 'Animation ansehen') + '</button></p>' + '</section>';
}
// Zeile im Abendritual
function nZeile(d) {
  const i = nInfo(), b = '<button type="button" class="link" data-act="nstreak">Nachtserie ansehen</button>';
  return '<p class="nzl">' + NMOON + '<span>' + (i.on ? abende(nStk()) + ' am Stück' + (i.paid ? ', +' + talK(i.paid) + ' Nachttaler Nachtbonus.' : '.') : i.zu ? 'Für die Nachtserie war es heute zu spät.' : 'Abend ' + i.n + ' deiner Nachtserie bringt bis ' + hm(shutdown() + 10) + ' noch ' + talK(i.b) + ' Nachttaler extra.') + ' ' + b + '</span></p>';
}
// die Feier von oben in Nachtfarben: gleiche Zeiten, dunkler Himmel, violette Flamme mit Mond, Sterne statt Konfetti
const celFlameN = () => '<svg class="flame" viewBox="-66 -128 132 132" aria-hidden="true" focusable="false"><path class="fa" d="' + celD('fa', 0, 0) + '"/><path class="fi" d="' + celD('fi', 0, 0) + '"/><path class="fm" transform="translate(0 -33) scale(3.5) translate(-11.5 -12)" d="M11.07 6.8A5.2 5.2 0 1 0 15.67 14.28A4.4 4.4 0 0 1 11.07 6.8z"/></svg>';
let celNt = false;
function nFeier(r, o) {
  const el = document.getElementById('cel'); if (!el || !r) return false;
  const n = r.n, ms = MILES.includes(n), rec = n >= 3 && n > r.b0, nx = MILES.find(m => m > n), mo = talK(bonOf(n + 1)) + ' Nachttaler extra', am = m => m + ' Abenden';
  if (!(o && o.re)) { r.vz = vzHeute(true); ui.nfR = {d: today(), r}; }
  const vz = r.vz || [];
  celNt = true; celFx = (o && o.c) || 0; celRet = document.activeElement;
  const vs = o && o.vs, da = nStk();
  const txt = vs ? (nInfo().zu ? 'Heute war es zu spät. Leg das Handy morgen bis ' + hm(shutdown() + 10) + ' weg, dann startet deine Nachtserie' + (da ? ' neu' : '') + '.' : 'Leg das Handy heute zwischen ' + hm(shutdown() - 60) + ' und ' + hm(shutdown() + 10) + ' weg, dann ' + (da ? 'sind es ' + abende(n + 1) : 'startet deine Nachtserie') + '.') : n === 1 ? 'Dein Handy liegt rechtzeitig weg. Leg es morgen wieder bis ' + hm(shutdown() + 10) + ' weg, dann sind es 2 Abende und ' + mo + '.' : ms ? 'Meilenstein geschafft. ' + (nx ? 'Der nächste wartet bei ' + am(nx) + '. ' : 'Ein ganzes Jahr am Stück! ') + 'Schlaf gut.' : 'Dein Handy liegt rechtzeitig weg. Morgen sind es ' + abende(n + 1) + ' und ' + mo + '. Schlaf gut.';
  const bad = (ms ? '<span class="celb ms">Meilenstein</span>' : '') + (rec ? '<span class="celb rec">Neuer Rekord</span>' : '');
  el.classList.add('nacht'); const cc = document.getElementById('celc'); cc.className = 'celc' + (ms ? ' ms' : '') + (o?.re && vz.length ? ' hasvz' : '');
  cc.innerHTML = '<p class="kick">' + (vs && !da ? 'Vorschau' : 'Nachtserie') + '</p><div class="celhero"><div class="celfl" aria-hidden="true"><span class="glow"></span>' + celFlameN() + '</div><div class="celnum" aria-hidden="true"><span class="o">' + (n - 1) + '</span><span class="n">' + n + '</span></div></div>' +
    '<h2 id="cel-h">' + (vs && da === 1 ? '<span class="vh">1 </span>Abend geschafft!' : n === 1 ? 'Deine Nachtserie startet!' : '<span class="vh">' + n + ' </span>Abende am Stück!') + '</h2>' + (bad ? '<p class="celbs">' + bad + '</p>' : '') + nWeek() + '<p id="cel-p">' + esc(txt) + '</p>' + (r.b ? '<p class="celbon">' + MOON + '+' + talK(r.b) + ' Nachttaler Nachtbonus</p>' : '') + (o?.re ? vzCel(vz) : '') +
    '<div class="celacts"><button type="button" class="btn pri" data-act="celok">' + (!o?.re && vz.length ? 'Weiter zur Freundesserie' : 'Weiter') + '</button><button type="button" class="btn ghost" data-act="celstk">Serie ansehen</button></div>';
  el.hidden = false; document.body.classList.add('celon'); celRun(n, ms, rec, true);
  const b = el.querySelector('[data-act=celok]'); if (b) b.focus({preventScroll: true});
  return true;
}
function nAgain() { const q = ui.nfR, i = nInfo(); closeDlg(); nFeier(q && q.d === today() ? q.r : {n: i.n, b: i.paid, b0: nBest(today())}, {re: 1}); }
// --- Serienfeier auf Knopfdruck (v69): kleiner Knopf oben auf Heute und in beiden Teilen des Serienfensters. Bucht nichts.
// Läuft heute noch nichts, zeigt sie die Serie, wie sie steht, und ohne Serie den ersten Tag als Vorschau (o.vs).
const celAbend = () => !S.set.unplanned && (nOk(today()) || rel(nowMin()) - rel(shutdown()) >= -60);
function celZeig(nacht) {
  const t = today(); g$('toast').hidden = true; // sonst läge die Meldung über den Knöpfen
  if (nacht) { if (nOk(t)) nAgain(); else { closeDlg(); nFeier({n: nStk() || 1, b: 0, b0: Infinity}, {re: 1, vs: 1}); } }
  else if (lday(t)) celAgain(); else { closeDlg(); celebrate(streak() || 1, Infinity, {re: 1, vs: 1, vz: []}); }
  // der zweite Knopf führt zur jeweils anderen Feier
  const b = document.querySelector('#cel [data-act=celstk]'); if (b) { b.dataset.act = nacht ? 'celtag' : 'celnacht'; b.textContent = nacht ? 'Lernserie zeigen' : 'Nachtserie zeigen'; }
}
// wechselt die Feier, der Fokus geht am Ende trotzdem zum Knopf zurück
function celWechsel(nacht) { const r = celRet, q = celQ; celQ = null; closeCel(); celZeig(nacht); celRet = r; celQ = q; }
// Ziel des Funkens: heute, sonst der letzte geschaffte Tag der Woche
const celZiel = el => el.querySelector('.celbetrag .coin, .stkweek .today.ok .dot') || [...el.querySelectorAll('.stkweek .ok .dot')].pop() || null;
// --- Gemeinsame Nachtserie mit Nachbarn (v70): Abende, an denen beide das Handy rechtzeitig weggelegt haben. Aufgebaut wie die Freundesserie,
// aber ohne Serienschutz und ohne freie Tage. Geteilt wird nur ns: 1 rechtzeitig, 0 nicht, Stelle 0 ist heute. Keine Uhrzeiten.
const nMe = k => (nOk(k) ? '1' : '0');
const nFr = (nb, k) => { if (nb.peer && k < sharedSince()) return '0'; const i = Math.round((pYmd(nb.le) - pYmd(k)) / 864e5); return i >= 0 && i < nb.ns.length ? nb.ns[i] : '0'; };
function nsStr() { const t = today(); let r = ''; for (let i = 0; i < 100; i++) r += nMe(addD(t, -i)); return r.replace(/0+$/, '') || '0'; }
function nbNst(nb) {
  if (!nb.ns || !okD(nb.le)) return null;
  const t = today(), y = addD(t, -1), both = k => nOk(k) && nFr(nb, k) === '1', rec = Object.prototype.hasOwnProperty.call(S.vz.fn, nb.id) ? S.vz.fn[nb.id] : null;
  const stale = nb.le < y, end = stale ? nb.le : t; let k = both(end) ? end : addD(end, -1), n = 0, all = 0;
  for (let i = 0; i < 400; i++) { if (rec && k === rec.d) all = n + rec.n; if (!both(k)) break; n++; k = addD(k, -1); }
  n = Math.max(n, all);
  const me = nOk(t), fr = !stale && nFr(nb, t) === '1', zu = !me && nInfo().zu;
  const txt = stale && nb.peer ? 'Stand vom ' + dLabel(nb.le) + '. Wartet auf Aktualisierung.' : stale ? 'Stand vom ' + dLabel(nb.le) + '. Neuere Abende zeigt ' + (nb.lid ? 'die Live-Verbindung, sobald ' + nb.n + ' PlayDo wieder öffnet.' : 'erst ein neuer Code.')
    : me && fr ? 'Heute habt ihr beide das Handy rechtzeitig weggelegt.' : zu ? 'Bei dir war es heute zu spät. Morgen könnt ihr neu anfangen.'
      : !n && !me && !fr ? 'Legt am selben Abend beide das Handy rechtzeitig weg, dann startet eure Nachtserie.' : 'Heute noch offen bei ' + (!me && !fr ? 'euch beiden' : !me ? 'dir' : nb.n) + '.';
  return {n, txt, on: me && fr, st: stale};
}
function nfrList() {
  if (!seriesFriends().length) return '<p class="small mute">Mit Freunden zählt PlayDo auch eure gemeinsamen Abende. Für jeden bekommt ihr ein Nachtmöbel und Freundschafts-Nachttaler.</p><p><button type="button" class="btn" data-act="tonb">Zu Freunden</button></p>';
  return '<ul class="frl nfrl">' + seriesFriends().map(nb => { const k = nbNst(nb); return '<li class="' + (k && k.n ? 'on' : '') + '">' + NMOON + '<span class="fn">' + esc(nb.n) + '</span><b>' + (k ? abende(k.n) : '') + '</b><span class="fs">' + esc(k ? k.txt : 'Für eure Nachtserie braucht ' + nb.n + ' die neue Version von PlayDo' + (nb.lid ? '.' : ' und einen neuen Code.')) + '</span>' + friendBonusLabel(k,true) + (nb.peer && nFr(nb,today())==='0' ? pokeButton(nb.peer,true,nb.n) : '') + (k ? vzTrack(k, true) : '') + '</li>'; }).join('') + '</ul>';
}
const nfrSec = () => '<div class="nfr"><h4>Mit Freunden</h4>' + (seriesFriends().length ? '<p class="small">Für jeden Abend, an dem ihr beide das Handy rechtzeitig weglegt, bekommt ihr ein Stück in eure <button type="button" class="link" data-act="vzgo" data-nt="1">Nachtvitrine</button> und den doppelten Bonus in Freundschafts-Nachttalern. Ab 7.000 steigt er je Abend um 1.000.</p>' : '') + nfrList() + '</div>';
function nbNstHtml(nb) {
  const k = nbNst(nb); if (!k) return '';
  return '<div class="nbstk nbnst' + (k.n ? ' on' : '') + '">' + NMOON + '<p><b>' + abende(k.n) + ' gemeinsame Nachtserie.</b> ' + esc(k.txt) + (nb.nn != null ? '<span class="small"> ' + esc(nb.n) + ' allein: ' + abende(nb.nn) + ' am Stück.</span>' : '') + '</p>' + friendBonusLabel(k,true) + vzTrack(k, true) + '</div>';
}
function nHow() {
  const sd = shutdown();
  return '<section class="card earn vzhow"><div class="earnh"><h2>So füllt sich die Nachtvitrine</h2>' + whyBtn('w-night', 'Warum früh weglegen?') + '</div><ul><li>Zusätzlich zum Nachtmöbel bekommt ihr je den doppelten Nachtbonus. Ab 7.000 Freundschafts-Nachttalern steigt er je Abend um 1.000.</li><li><b>Ein Möbelstück pro gemeinsamem Abend.</b> Es zählt, wenn du und dein Freund am selben Abend beide das Handy rechtzeitig weglegt, bei dir zwischen ' + hm(sd - 60) + ' und ' + hm(sd + 10) + '. Bei deinem Freund gilt die eigene Abschaltzeit. Ihr bekommt das Stück beide.</li>' +
    '<li><b>Das Handy darf liegen bleiben.</b> Legt dein Freund das Handy nach dir weg, liegt das Stück am nächsten Tag in deiner Vitrine.</li><li><b>Licht für dein Zimmer.</b> Am ersten Abend bekommt ihr eine Mondbank. Was am Abend ' + VZN + ' wartet, seht ihr erst dort.</li><li><b>Reißt die Nachtserie,</b> geht es wieder bei Abend 1 los. Deine Stücke bleiben, doppelte werden gezählt.</li>' +
    '<li><b>Ab Abend ' + (VZN + 1) + '</b> kommen alle Stücke noch einmal aus Gold, ab Abend ' + (2 * VZN + 1) + ' aus Kristall und ab Abend ' + (3 * VZN + 1) + ' aus Sternenlicht.</li><li><b>Stell sie im Haus auf.</b> Tippe deine Nachtmöbel im Zimmer an, um das Licht zu schalten oder das Design zu wechseln.</li></ul></section>';
}
function closeCel(open, weiter = false) {
  const el = document.getElementById('cel'); if (!el || el.hidden) return;
  celStop(); el.hidden = true; const nt = celNt; celNt = false; el.classList.remove('nacht', 'gemeinsam'); document.getElementById('celc').innerHTML = ''; document.body.classList.remove('celon');
  stkFx = true; renderStk();
  if (celFx) { coinFx = {n: celFx, nt}; celFx = 0; renderCoins(); }
  const r = celRet; celRet = null;
  if (open) openStreak(nt ? '#nsh' : '');
  else { const f = r && r.isConnected && r !== document.body ? r : document.getElementById('stkchip'); if (f) f.focus({preventScroll: true}); }
  if (weiter && vzFeierStart()) return;
  const q = celQ; celQ = null; if (q) toast(q[0], q[1], q[2]);
}
function gotoTask(id) {
  const x = S.tasks.find(k => k.id === id); if (!x) return;
  if (view !== 'heute') { view = 'heute'; S.tab = view; save(); }
  if (x.done) ui.done = true; else if (x.plan > today()) ui.later = true;
  render();
  const btn = x.done ? document.querySelector('.drow [data-id="' + id + '"]') : null, el = x.done ? (btn && btn.closest('.drow')) : document.querySelector('article.task[data-id="' + id + '"]');
  if (!el) return;
  el.scrollIntoView({block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  el.classList.add('hl'); setTimeout(() => el.classList.remove('hl'), 2200);
  const f = btn || el.querySelector('.acts .btn'); if (f) f.focus({preventScroll: true});
}
