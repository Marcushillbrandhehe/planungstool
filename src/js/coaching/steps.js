// Hilfen aus der Forschung (v34, 2026-12-23): acht Ideen, die Studien dazu stehen im Bereich Wissen unter „Über die Hausarbeit hinausgehende Quellen“.
// --- Kleine Schritte. x.steps: id, t Text, done, f 1: erster Schritt aus dem Wenn-dann-Plan (x.then), p 1: schon belohnt. x.sp: wie viele Schritte
// dieser Aufgabe schon Taler gebracht haben. Jeder abgehakte Schritt bekommt ein Lob und 2 Taler, höchstens fünf je Aufgabe.
const STP = 2, STPMAX = 5, STPN = 15;
const thenOf = x => String((x && x.then) || '').trim();
const stOpen = x => x.steps.find(s => !s.done) || null;
const stN = x => x.steps.filter(s => s.done).length;
const stPay = x => Math.max(0, Math.min(STPMAX - (x.sp || 0), x.steps.filter(s => !s.p).length));
// „Womit fängst du genau an?“ steht als erster Haken in der Liste. Ein erledigter erster Schritt bleibt stehen, wenn ein neuer kommt.
function thenSync(x) {
  const t = thenOf(x); let f = x.steps.find(s => s.f);
  if (!t) { if (f && !f.done) x.steps.splice(x.steps.indexOf(f), 1); else if (f) delete f.f; return; }
  if (f && f.t === t) return;
  if (f && !f.done) { f.t = t; return; }
  if (f) delete f.f;
  f = x.steps.find(s => !s.done && s.t.trim().toLowerCase() === t.toLowerCase());
  if (f) { f.f = 1; x.steps.splice(x.steps.indexOf(f), 1); } else f = {id: uid(), t, done: false, f: 1};
  const i = x.steps.findIndex(s => !s.done); x.steps.splice(i < 0 ? x.steps.length : i, 0, f);
}
// neuer Plan: Der erste Schritt zieht in die Liste
function planSet(x, when, then) {
  if (when != null) x.when = String(when).trim();
  if (then != null) x.then = String(then).trim().slice(0, 200);
  thenSync(x);
}
// Hat sich der Satz geändert, darf er noch einmal wiederholt werden
const planKey = x => wennS(x) + '|' + thenOf(x);
function planNew(x, k) { if (planKey(x) === k) return false; delete x.wr; return true; }
// ein winziger Anfang: ersetzt den ersten Schritt, solange er offen ist, sonst kommt er dahinter
function thenNew(x, t) {
  const o = stOpen(x); if (o && o.t === t) return;
  const f = x.steps.find(s => s.f);
  if (f && f.done) { const i = x.steps.findIndex(s => !s.done); x.steps.splice(i < 0 ? x.steps.length : i, 0, {id: uid(), t, done: false}); }
  else planSet(x, null, t);
}
function normSteps(x) {
  x.steps = (Array.isArray(x.steps) ? x.steps : []).filter(s => s && typeof s === 'object' && String(s.t == null ? '' : s.t).trim()).slice(0, 40).map(s => Object.assign({id: typeof s.id === 'string' && s.id ? s.id : uid(), t: String(s.t).slice(0, 200), done: !!s.done}, s.f ? {f: 1} : {}, s.p ? {p: 1} : {}));
  const n = Math.floor(+x.sp) || 0; if (n > 0) x.sp = Math.min(STPMAX, n); else delete x.sp;
  for (const k of ['wr', 'sl', 'jx']) if (x[k] !== undefined && !(k === 'wr' ? x[k] === 1 : okD(x[k]))) delete x[k];
  if (x.rw !== undefined && (typeof x.rw !== 'string' || !x.rw.trim())) delete x.rw; else if (x.rw) x.rw = x.rw.slice(0, 80);
  if (!x.done) thenSync(x);
}
// Unklare Anfänge: ein einzelnes Tunwort oder der Titel noch einmal
const VAG = /^(?:(?:mit|mal|einfach|ein bisschen|etwas|endlich|weiter)\s+)*(?:lernen|anfangen|beginnen|starten|loslegen|arbeiten|weitermachen|weiterlernen|weiterarbeiten|weiterschreiben|lesen|schreiben|üben|wiederholen|vorbereiten|machen|bearbeiten|recherchieren|zusammenfassen|erledigen|aufgabe|keine ahnung|weiß nicht|egal)$/i;
function thVag(t, title) {
  t = String(t || '').trim().replace(/[.!]+$/, ''); if (!t) return '';
  return VAG.test(t) || t.length < 4 || t.toLowerCase() === String(title || '').trim().toLowerCase() ? 'Das ist noch recht offen. Nenn den ersten Handgriff, zum Beispiel „Folien öffnen und die erste Seite lesen“.' : '';
}
const THENS = ['Folien öffnen und die erste Seite lesen', 'Dokument öffnen und die Überschrift schreiben', 'Buch aufschlagen und den ersten Absatz lesen', 'Aufgabenblatt lesen und Aufgabe 1 markieren', 'Drei Stichpunkte aus dem Kopf aufschreiben'];
const WHENS = ['ich am Schreibtisch sitze', 'ich in der Bibliothek bin', 'ich gefrühstückt habe', 'ich aus der Vorlesung komme', 'ich mir einen Kaffee geholt habe'];
const dlOpts = (id, a) => '<datalist id="' + id + '">' + [...new Set(a)].map(t => '<option value="' + esc(t) + '">').join('') + '</datalist>';
// Vorschläge: zuletzt benutzte erste Schritte, dann Beispiele
const thenList = id => dlOpts(id, S.tasks.slice(-40).reverse().map(thenOf).filter(Boolean).slice(0, 6).concat(THENS));
const whenList = id => dlOpts(id, WHENS);

const STLOB = ['Gut gemacht, weiter so!', 'Stark, wieder einer weniger.', 'Das läuft. Nimm gleich den nächsten.', 'Schritt für Schritt kommst du ans Ziel.'];
function stLob(x) {
  const n = stN(x);
  if (n > 1 && n === x.steps.length) return 'Alle Schritte geschafft. Richtig stark!';
  return n === 1 ? 'Du hast angefangen. Das ist der schwerste Teil.' : STLOB[(n - 2) % STLOB.length];
}
function stRow(st) {
  return '<li class="stl' + (st.done ? ' on' : '') + '" data-st="' + st.id + '"><label><input type="checkbox" data-act="step" data-sid="' + st.id + '"' + (st.done ? ' checked' : '') + '> <span>' + esc(st.t) + '</span></label>' + (st.f ? '<small>erster Schritt</small>' : '') +
    (st.f ? '' : '<button type="button" class="qx stx" data-act="stdel" data-sid="' + st.id + '" aria-label="Schritt „' + esc(st.t) + '“ löschen" title="Löschen"' + (st.done ? ' hidden' : '') + '>' + XICO + '</button>') + '</li>';
}
function stBar(x) {
  const n = stN(x), a = x.steps.length, p = stPay(x); if (a < 2 && !p) return '';
  return (a > 1 ? '<span class="stdots" aria-hidden="true">' + x.steps.map((s, i) => '<i' + (i < n ? ' class="on"' : '') + '></i>').join('') + '</span><span>' + n + ' von ' + a + ' Schritten</span>' : '') + (p ? '<span class="stco">' + COIN + '+' + STP + ' Taler je Schritt</span>' : '');
}
function stAdd(x) {
  const few = x.steps.length > 0 && x.steps.length < 3;
  return '<div class="stepadd"><input id="st-' + x.id + '" maxlength="200" autocomplete="off" placeholder="' + (x.steps.length ? 'Und danach?' : 'Kleinster nächster Schritt') + '" aria-label="Neuer Schritt"><button type="button" class="btn" data-act="addstep">Schritt hinzufügen</button></div>' +
    (few ? '<p class="small mute sth">Nimm dir drei bis fünf Schritte vor, die je drei bis fünf Minuten dauern. ' + whyBtn('w-schritte') + '</p>' : '');
}
// Kasten mit den Schritten in der Karte. Das Eingabefeld steht da, sobald es gebraucht wird, sonst reicht ein Link.
// ask: Darüber fragt die Karte schon nach dem ersten Schritt
function stBox(x, slim, run, boring, ask) {
  const add = slim || x.steps.length > 1 || (run && focusOn()) || ui.stAdd === x.id || !stOpen(x);
  return '<div class="bor">' + (boring ? '<label for="why-' + x.id + '">Wofür brauche ich das?</label><input id="why-' + x.id + '" data-f="why" value="' + esc(x.why) + '" placeholder="z. B. Kommt in der Klausur dran">' : '') +
    (ask ? '' : '<ul class="steps">' + x.steps.map(stRow).join('') + '</ul><p class="stmsg" role="status"></p><div class="stft"><p class="stp">' + stBar(x) + '</p>' +
    '<div class="stadd' + (add ? ' on' : '') + '">' + (add ? stAdd(x) : '<button type="button" class="link" data-act="stmore">Weiteren Schritt hinzufügen</button>') + '</div></div>') + '</div>';
}
// mehrere Schritte einer Aufgabe stehen im Verlauf der Taler in einer Zeile
function stEarn(x) {
  const w = 'Schritte: ' + x.title, e = S.coinLog[0]; S.coins += STP;
  if (e && e.w === w && e.d === today() && e.n > 0) { e.n += STP; e.t = hm(nowMin()); } else coinLog(STP, w);
  coinFx = {n: STP + (coinFx && !coinFx.nt ? coinFx.n : 0), nt: false};
}
function stTick(x, sid, on) {
  const st = x.steps.find(s => s.id === sid); if (!st || st.done === on) return;
  st.done = on; let n = 0;
  if (on && !st.p && (x.sp || 0) < STPMAX) { st.p = 1; x.sp = (x.sp || 0) + 1; n = STP; stEarn(x); }
  save(); renderCoins();
  // nur die Karte nachziehen, damit der Haken den Fokus behält
  const a = [...document.querySelectorAll('article.task')].find(e => e.dataset.id === x.id); if (!a) return;
  const li = [...a.querySelectorAll('.stl')].find(e => e.dataset.st === sid), dx = li && li.querySelector('.stx');
  if (li) { li.classList.toggle('on', on); li.classList.toggle('pop', on); if (dx) dx.hidden = on; }
  const m = a.querySelector('.stmsg'), p = a.querySelector('.stp'), su = a.querySelector('.borx summary .mute'), ad = a.querySelector('.stadd'), no = stOpen(x);
  if (p) p.innerHTML = stBar(x);
  if (su) su.textContent = stN(x) + ' von ' + x.steps.length + ' Schritten erledigt';
  if (m) m.innerHTML = on ? '<b>' + stLob(x) + '</b>' + (n ? ' <span class="stco">' + COIN + '+' + n + ' Taler</span>' : '') + (no ? ' <span class="stnx">Weiter mit: ' + esc(no.t) + '</span>' : x.steps.length > 1 ? ' <span class="stnx">Hak jetzt noch die Aufgabe ab, wenn alles fertig ist.</span>' : '') : '';
  if (on && !no && ad && !ad.querySelector('input') && x.steps.length < STPN) { ad.innerHTML = stAdd(x); ad.classList.add('on'); }
  if (S.timer && S.timer.id === x.id) tick();
}
function stAddNow(x) {
  const f = g$('st-' + x.id), v = f ? f.value.trim() : ''; if (!f) return;
  if (!v) { f.focus(); return; }
  if (x.steps.length >= STPN) { toast('Mehr als ' + STPN + ' Schritte werden unübersichtlich. Hak zuerst ein paar ab.'); return; }
  x.steps.push({id: uid(), t: v, done: false}); ui.stAdd = x.id; save(); render();
  const g = g$('st-' + x.id); if (g) g.focus({preventScroll: true});
}
function stDel(x, sid) {
  const i = x.steps.findIndex(s => s.id === sid); if (i < 0) return;
  const st = x.steps.splice(i, 1)[0]; save(); render();
  const f = g$('st-' + x.id) || document.querySelector('article.task[data-id="' + x.id + '"] .acts .btn'); if (f) f.focus({preventScroll: true});
  toast('Schritt gelöscht.', 'Rückgängig', () => { if (S.tasks.includes(x) && !x.steps.some(s => s.id === st.id)) { x.steps.splice(Math.min(i, x.steps.length), 0, st); save(); render(); } });
}

// --- Wenn-dann-Plan als strenger Satz: „Wenn es 09:45 Uhr ist und ich am Schreibtisch sitze, dann: Folien öffnen.“
// Kurzformen wie „9:00 in der Bibliothek“ werden zu einem Satz, ganze Sätze bleiben, wie sie sind.
const WTG = 'montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag';
const WHT = new RegExp('^(?:(heute|morgen|übermorgen|(?:(?:jeden|am|nächsten)\\s+)?(?:' + WTG + ')s?|täglich)[\\s,]+)?(?:(um|ab|gegen)\\s+)?(\\d{1,2})(?:[:.](\\d\\d))?(\\s*uhr)?(?:\\s*(?:-|–|bis)\\s*\\d{1,2}(?:[:.](\\d\\d))?(\\s*uhr)?)?(?=$|[\\s,])[\\s,]*(.*)$', 'i');
const WHE = /^(.+?)[\s,]+(?:(um|ab|gegen)\s+)?(\d{1,2})(?:[:.](\d\d))?(\s*uhr)?$/i;
// Uhrzeit aus dem Wenn-Teil: t „09:45“, r der Rest
function whenT(w) {
  const s = String(w || '').replace(/\s+/g, ' ').trim().replace(/[\s,.;]+$/, '').replace(/^(?:wenn\s+)?(?:es\s+(?:ist\s+)?(?=(?:(?:um|ab|gegen)\s+)?\d))?/i, ''), ok = (h, m) => +h <= 23 && +(m || 0) <= 59;
  let m = WHT.exec(s);
  if (m && ok(m[3], m[4]) && (m[4] || m[5] || m[6] || m[7] || (m[2] && !/^[A-ZÄÖÜ]/.test(m[8])))) return {t: pad(+m[3]) + ':' + (m[4] || '00'), r: m[8].replace(/^(?:uhr\b\s*)?(?:ist\b\s*)?/i, '').replace(/^(?:und|,)\s+/i, '')};
  m = WHE.exec(s);
  return m && ok(m[3], m[4]) && (m[4] || m[5] || m[2]) && !/(?:^|\s)(?:nach|vor|bis|zwischen|und|seit)$/i.test(m[1]) ? {t: pad(+m[3]) + ':' + (m[4] || '00'), r: m[1]} : null;
}
const wrx = (s, z) => new RegExp('^' + s + '(?:[\\s,]+(.*))?$', z || 'i'), WND = '(?:direkt |gleich |kurz )?nach d(?:em|er) ';
const low1 = s => s.charAt(0).toLowerCase() + s.slice(1);
// feste Wendungen: Muster (die letzte Klammer ist der Rest) und was daraus wird
const WORT = [[wrx(WND + '(?:frühstück|frühstücken)'), () => 'ich gefrühstückt habe'], [wrx(WND + '(?:mittagessen|essen|abendessen)'), () => 'ich gegessen habe'], [wrx(WND + 'aufstehen'), () => 'ich aufgestanden bin'], [wrx(WND + 'duschen'), () => 'ich geduscht habe'], [wrx(WND + 'sport'), () => 'ich vom Sport zurück bin'],
  [wrx(WND + '(vorlesung|übung|uni|arbeit|schule|pause|klausur|mittagspause)'), m => 'die ' + cap1(m[1]) + ' vorbei ist'], [wrx(WND + '(seminar|tutorium|training)'), m => 'das ' + cap1(m[1]) + ' vorbei ist'], [wrx(WND + 'unterricht'), () => 'der Unterricht vorbei ist'],
  [wrx('(?:am|jeden) (morgen)'), () => 'es Morgen ist'], [wrx('(?:(?:am|jeden) )?(vormittag|mittag|nachmittag|abend|wochenende|' + WTG + ')s?'), m => 'es ' + cap1(m[1].toLowerCase()) + ' ist'], [wrx('(?:früh )?(morgen)s'), () => 'es Morgen ist'], [wrx('nachts'), () => 'es Nacht ist'],
  [wrx('((?:heute|morgen|übermorgen) (?:früh|morgen|vormittag|mittag|nachmittag|abend|nacht))'), m => 'es ' + low1(m[1]) + ' ist'],
  [wrx('((?:uni|staats)?bibliothek|bib|ulb|uni|universität|mensa|küche|schule|bahn|straßenbahn)'), m => 'ich in der ' + (/^ulb$/i.test(m[1]) ? 'ULB' : cap1(m[1])) + ' bin'], [wrx('(büro|café|cafe|lesesaal|lernraum|seminarraum|hörsaal|zimmer|wohnzimmer|arbeitszimmer|zug|bus|garten|park)'), m => 'ich im ' + cap1(m[1]) + ' bin'], [wrx('(schreibtisch|laptop|computer|rechner|pc|tisch)'), m => 'ich am ' + (/^pc$/i.test(m[1]) ? 'PC' : cap1(m[1])) + ' sitze'], [wrx('(mittagspause|pause)'), m => 'ich ' + cap1(m[1]) + ' habe'], [wrx('frühstück'), () => 'ich gefrühstückt habe']];
function ortS(r) {
  r = String(r || '').replace(/^(?:und|,)\s+/i, '').replace(/[\s,.;:]+$/, '').trim().replace(/^(?:heute|morgen|übermorgen)\s+(?!(?:früh|morgen|vormittag|mittag|nachmittag|abend|nacht)(?:\s|$))/i, ''); if (!r || /^(?:heute|morgen|übermorgen|täglich)$/i.test(r)) return '';
  if (/^(?:sobald|nachdem|wenn)\s/i.test(r)) return r.replace(/^\S+\s+/, '');
  const vor = /^(?:im|in|am|an|auf|bei|beim|zu|zuhause|daheim|unterwegs|vor|mit|von|vom)(?:\s|$)/i.test(r);
  if (vor && /\s(?:bin|sitze|stehe|liege|habe|komme|gehe|fahre)$/i.test(r)) return 'ich ' + low1(r);
  for (const [re, f] of WORT) { const m = re.exec(r); if (m) { const z = ortS(m[m.length - 1]); return f(m) + (z ? ' und ' + z : ''); } }
  if (/^während\s/i.test(r)) return 'ich ' + low1(r) + ' Zeit habe';
  if (/^(?:(?:direkt|gleich|kurz)\s+)?(?:nach|gegen|zwischen)\s|^kurz vor\s/i.test(r) || (/^vor\s/i.test(r) && !/^vor (?:dem|meinem) (?:laptop|computer|rechner|pc|bildschirm|schreibtisch)/i.test(r))) return 'es ' + low1(r) + (/^zwischen \d{1,2} und \d{1,2}$/i.test(r) ? ' Uhr' : '') + ' ist';
  if (vor) return 'ich ' + low1(r) + (/(?:tisch|laptop|computer|rechner|pc|bildschirm|zug|bus|bahn|café|cafe|sofa|platz)$/i.test(r) ? ' sitze' : ' bin');
  return r;
}
function wennS(x) {
  const w = String((x && x.when) || '').replace(/\s+/g, ' ').trim().replace(/[\s,.;:]+$/, '').replace(/^wenn\s+/i, ''), t = today(), k = x.done ? x.doneAt || t : x.plan > t ? x.plan : t, at = atOf(x, k), p = whenT(w), tm = at || (p && p.t) || '';
  const tag = k > t ? (k === addD(t, 1) ? 'morgen ' : DAYS[pYmd(k).getDay()] + ' ') : '', a = [], o = ortS(p ? p.r : w);
  if (tm) a.push('es ' + tag + tm + ' Uhr ist');
  // Neben einer Uhrzeit ist „es Abend ist“ überflüssig, ein weiterer Zeitpunkt und einzelne Stichworte stehen in Klammern
  if (o && tm && /^es (?:\S+ )?\S+ ist$/i.test(o)) return a[0];
  const nb = tm && /^es (.+) ist$/i.exec(o || ''); if (nb) return a[0] + ' (' + nb[1] + ')';
  if (o && tm && !/\s/.test(o) && /^[A-ZÄÖÜ]/.test(o)) return a[0] + ' (' + o + ')';
  if (o) a.push(o);
  return a.join(' und ');
}
const wrOk = x => !!(x && !x.done && thenOf(x) && wennS(x));
const planSatz = x => '<b>Wenn</b> ' + esc(wennS(x) || '…') + ', <b>dann:</b> ' + esc(thenOf(x) || '…');

