// Neue Pläne einmal im Kopf durchgehen: Satz lesen, den zweiten Teil verdeckt wiederholen, aufdecken. x.wr 1: schon wiederholt
function wrAsk(x, msg) {
  if (!wrOk(x) || x.wr || S.set.wdh === false) return false;
  ui.wr = {id: x.id, s: 0, m: msg || '', b: ['#day-grid [data-id="' + x.id + '"]']}; wrDraw(); return true;
}
function wrOpen(id) { const x = S.tasks.find(t => t.id === id); if (!wrOk(x)) return; ui.wr = {id, s: 0, m: '', b: []}; wrDraw(); }
function wrDraw() {
  const q = ui.wr, x = q && S.tasks.find(t => t.id === q.id); if (!x) { closeDlg(); return; }
  const n = [...thenOf(x)].length, ja = jtAt(x), jt = ja != null && (x.plan > today() || ja > rel(nowMin()));
  hdlg('<div class="slh"><p class="kick">Wenn-dann-Plan einprägen</p>' + hwhy('w-wenn') + '</div><h2 id="dlg-h">' + ['Stell dir den Moment kurz vor', 'Was tust du dann?', 'Genau so'][q.s] + '</h2>' +
    '<p class="wrs s' + q.s + '"><span>Wenn ' + esc(wennS(x)) + ',</span> <span>dann: ' + (q.s === 1 ? '<i aria-hidden="true">' + '&nbsp;'.repeat(Math.max(12, Math.min(34, n))) + '</i><span class="vh">verdeckt</span>' : '<b>' + esc(thenOf(x)) + '</b>') + '</span></p>' +
    '<p class="mute">' + ['Lies den Satz und stell dir vor, wie du genau in diesem Moment anfängst.', 'Sag dir den zweiten Teil in Gedanken vor. Dann deckst du ihn auf.', 'Der Plan sitzt.' + (jt ? ' PlayDo zeigt ihn dir im richtigen Moment noch einmal.' : '')][q.s] + '</p>' +
    '<div class="dacts"><button type="button" class="btn pri" data-act="wrgo">' + ['Weiter', 'Aufdecken', 'Fertig'][q.s] + '</button>' + (q.s < 2 ? '<button type="button" class="btn ghost" data-act="close">Überspringen</button>' : '<button type="button" class="link" data-act="wroff">Nicht mehr von selbst fragen</button>') + '</div>', '[data-act=wrgo]');
}
function wrGo(off) {
  const q = ui.wr, x = q && S.tasks.find(t => t.id === q.id); if (!x) { closeDlg(); return; }
  if (q.s < 2) { q.s++; wrDraw(); return; }
  x.wr = 1; if (off) { S.set.wdh = false; q.m = (q.m ? q.m + ' ' : '') + 'Unter Einstellungen schaltest du das Wiederholen wieder ein.'; }
  save(); render(); closeDlg();
}

// --- Der Plan im richtigen Moment: ab zehn Minuten vorher ein Streifen auf Heute, auf anderen Seiten einmal ein Hinweis, dazu der Titel des Browser-Tabs.
// Die Uhrzeit kommt aus „Start um“ oder aus dem Wenn-Teil. x.jx: für diesen Tag ausgeblendet
const JTV = 10, JTN = 60;
function jtAt(x) {
  const t = today(); if (!x || x.done || !thenOf(x)) return null;
  const k = x.plan > t ? x.plan : t, a = atOf(x, k), p = a ? null : whenT(x.when), v = a ? atNow(x, k) || a : p && p.t;
  return v && winFor(v, k) ? rel(tMin(v)) : null;
}
function jtNow() {
  const t = today(), m = mode(); if (S.timer || calNow() || (fixedBlocks() && !['morning', 'work', 'pause', 'free'].includes(m)) || (S.brk && brkLeft() > 0)) return null;
  const r = rel(nowMin()), dm = dayMins(t); let b = null;
  for (const x of S.tasks) {
    if (x.done || x.plan > t || x.jx === t || dm[x.id]) continue;
    const a = jtAt(x); if (a == null || a - r > JTV || r - a >= JTN) continue;
    const w = winFor(hm(a + tMin(S.set.wake)), t); if (!w || r >= winEnd(w)) continue;
    const d = Math.abs(a - r); if (!b || d < b.d) b = {x, a, d, p: a > r ? 'v' : r - a < 10 ? 'j' : 'n'};
  }
  return b;
}
const jtKey = () => { const j = jtNow(); return j ? j.x.id + j.p : ''; };
function jtBar() {
  const j = jtNow(); if (!j || (hoOn() && dkey()===today() && barGoal()?.x===j.x)) return '';
  const x = j.x, u = hm(j.a + tMin(S.set.wake)), cs = canStart();
  return '<section class="jtbar ' + j.p + '" aria-labelledby="jt-h"><span class="jtic" aria-hidden="true">' + CLOCK + '</span><div><h2 id="jt-h">' + {v: 'Gleich ist es so weit', j: 'Jetzt ist dein Moment', n: 'Ein später Start ist besser als keiner'}[j.p] + '</h2><p class="jts">' + (wennS(x) ? planSatz(x) : '<b>Um ' + u + ':</b> ' + esc(thenOf(x))) + '</p><p class="small mute">' + esc(x.title) + '</p></div>' +
    '<button type="button" class="btn pri" data-act="start" data-id="' + x.id + '"' + (cs ? '' : ' disabled') + '>' + (cs ? 'Jetzt anfangen' : 'Ab ' + u) + '</button><button type="button" class="qx" data-act="jthide" data-id="' + x.id + '" aria-label="Für heute ausblenden" title="Für heute ausblenden">' + XICO + '</button></section>';
}
// auf den anderen Seiten einmal je Aufgabe und Tag
function jtToast() {
  const j = jtNow(); if (!j || j.p !== 'j' || view === 'heute' || !canStart()) return;
  const k = today() + j.x.id; if (ui.jtT === k || !g$('ov').hidden || !g$('toast').hidden) return;
  ui.jtT = k; toast('Jetzt ist dein Moment für „' + j.x.title + '“: ' + thenOf(j.x).replace(/[.!]+$/, '') + '.', 'Anfangen', () => { const x = j.x; if (!S.tasks.includes(x) || x.done) return; view = 'heute'; S.tab = view; if (!startUnit(x.id)) render(); window.scrollTo(0, 0); });
}
// Fenster der Hilfen: Der Fokus bleibt darin, sel bekommt ihn zuerst (nie ein Textfeld, sonst springt am Handy die Tastatur auf)
function hdlg(html, sel) {
  const d = g$('dlg'); d.classList.remove('vzdlg', 'smdlg'); d.classList.add('hdlg'); d.innerHTML = html; g$('ov').hidden = false; d.scrollTop = 0;
  const f = (sel && d.querySelector(sel)) || d.querySelector('button,input'); if (f) f.focus({preventScroll: true});
}
// „Warum?“ klappt im Fenster auf, damit man nicht herausfällt
const hwhy = w => '<button type="button" class="why" data-act="hwhy" data-w="' + w + '" aria-expanded="false">Warum?</button>';
function hwhyTog(b) {
  const h = b.closest('.slh'), n = h.nextElementSibling, on = !!n && n.classList.contains('hwhyb');
  if (on) n.remove(); else { const d = document.createElement('div'); d.className = 'hwhyb'; d.innerHTML = whyInline(b.dataset.w); h.after(d); }
  b.setAttribute('aria-expanded', String(!on));
}
// Beim Schließen bleiben die Antworten zum Loslegen erhalten. Liefert, wohin der Fokus geht und welche Meldung noch wartet
function hdlgOff() {
  clearInterval(miIv); const a = ui.sl || ui.mi, w = ui.wr, id = (a || w || {}).id;
  if (ui.sl) { slRead(); ui.slk = ui.sl; } ui.sl = ui.mi = ui.wr = null;
  return {m: w ? w.m : '', f: ((w && w.b) || []).concat(id ? ['article.task[data-id="' + id + '"] .acts .btn:not(:disabled)'] : [], '#qbtn')};
}
function hdlgFocus(l) { for (const q of l) { const f = document.querySelector(q); if (f && f.offsetParent) { f.focus({preventScroll: true}); return; } } }
// --- Loslegen in zwei Minuten: vier kurze Fragen, dann sofort fünf Minuten. ui.sl: id, s Frage, v die vier Antworten.
// Was unangenehm ist, wird nirgends gespeichert. Der Nutzen steht danach in x.why, der kleine Anfang im Plan, die Belohnung in x.rw.
const SLM = 5;
const SLF = [['Sie ist langweilig', 'Fünf langweilige Minuten gehen vorbei. Danach darfst du aufhören.'], ['Sie ist mir zu groß', 'Du musst sie heute nicht schaffen. Es geht nur um den Anfang.'], ['Ich weiß nicht, wo ich anfangen soll', 'Dann ist der erste Handgriff schon das ganze Ziel.'], ['Ich habe Angst, es nicht gut zu machen', 'Für einen Anfang gibt es keine Note. Verbessern kannst du später.'], ['Mir fehlt gerade die Kraft', 'Dann reicht heute ein ganz kleiner Teil.'], ['Etwas anderes lockt mich', 'Das andere läuft nicht weg. In fünf Minuten ist es noch da.']];
const SLW = ['Ich verstehe das Thema besser', 'Weniger Stress vor der Frist', 'Ein freier Abend ohne schlechtes Gewissen', 'Ein Haken weniger im Kopf'];
const SLT = ['Unterlagen auf den Tisch legen', 'Datei öffnen und die Überschrift lesen', 'Eine Seite lesen', 'Drei Stichpunkte aufschreiben', 'Nur den ersten Satz schreiben'];
const SLR = ['Einen Tee oder Kaffee', 'Ein Lieblingslied hören', 'Kurz an die frische Luft', 'Etwas Süßes', 'Mit jemandem reden'];
function slOpen(id) {
  const x = S.tasks.find(t => t.id === id); if (!x || x.done) return;
  const o = stOpen(x), k = ui.slk && ui.slk.id === id ? ui.slk : null;
  ui.sl = k || {id, s: 0, v: ['', x.why || '', o ? o.t : '', x.rw || '']}; ui.sl.s = 0; ui.slk = null; slDraw();
}
function slDraw() {
  const q = ui.sl, x = q && S.tasks.find(t => t.id === q.id); if (!x) { closeDlg(); return; }
  const s = q.s, last = s === 3, f0 = SLF.find(f => f[0] === q.v[0]), can = canStart() && !S.timer, o = stOpen(x);
  const Q = [['Was ist daran gerade unangenehm?', 'Es zu benennen hilft oft schon ein wenig. Deine Antwort wird nicht gespeichert.', SLF.map(f => f[0]), 'Oder in deinen Worten'],
    ['Was hast du davon, wenn du anfängst?', q.v[0] ? (f0 ? f0[1] : 'Das darf so sein. Du kannst trotzdem klein anfangen.') : 'Denk an etwas, das dir selbst wichtig ist.', SLW, 'Oder in deinen Worten'],
    ['Welcher winzige Teil geht in fünf Minuten?', 'So klein, dass du kaum Nein sagen kannst.', (o ? [o.t] : []).concat(SLT).slice(0, 5), 'Oder dein eigener kleiner Anfang'],
    ['Womit belohnst du dich danach?', 'Etwas Kleines, das sofort geht. Das Handy bleibt liegen.', SLR, 'Oder etwas anderes']][s];
  hdlg('<div class="slh"><p class="kick">Loslegen in zwei Minuten</p>' + hwhy('w-loslegen') + '</div><p class="slq">' + esc(x.title) + '</p><h2 id="dlg-h">' + Q[0] + '</h2><p class="mute">' + esc(Q[1]) + '</p>' +
    '<form id="slf" class="slf" novalidate><div class="slc" role="group" aria-label="Vorschläge">' + Q[2].map(t => '<button type="button" class="slb" data-act="slpick" aria-pressed="' + (q.v[s] === t) + '">' + esc(t) + '</button>').join('') + '</div>' +
    '<div><label for="sl-v">' + Q[3] + '</label><input id="sl-v" maxlength="120" autocomplete="off" value="' + esc(q.v[s]) + '"></div><p class="qhint" id="sl-hint" aria-live="polite"></p>' +
    '<div class="slfoot"><ol class="sldots"><li class="vh">Frage ' + (s + 1) + ' von 4</li>' + [0, 1, 2, 3].map(i => '<li aria-hidden="true" class="' + (i <= s ? 'on' : '') + '"></li>').join('') + '</ol><div class="dacts">' + (s ? '<button type="button" class="btn ghost" data-act="slback">Zurück</button>' : '<button type="button" class="btn ghost" data-act="close">Abbrechen</button>') +
    '<button type="submit" class="btn pri">' + (!last ? 'Weiter' : can ? SLM + ' Min starten' : 'Speichern') + '</button></div></div></form>' + (s ? '' : '<p class="slmi"><button type="button" class="link" data-act="mi" data-id="' + x.id + '">Erst eine Minute durchatmen</button></p>'), '.slb[aria-pressed=true],.slb');
}
function slRead() { const q = ui.sl, f = g$('sl-v'); if (q && f) q.v[q.s] = f.value.replace(/\s+/g, ' ').trim(); }
function slPick(b) { const f = g$('sl-v'); if (!f) return; f.value = b.textContent; slSync(); g$('sl-hint').textContent = ''; }
function slSync() { const v = g$('sl-v').value.trim(); document.querySelectorAll('#slf .slb').forEach(e => e.setAttribute('aria-pressed', String(e.textContent === v))); }
function slNext() {
  const q = ui.sl; if (!q) return; slRead();
  if (q.s === 2) { const h = q.v[2] ? thVag(q.v[2], '') : 'Wähl einen kleinen Anfang aus oder schreib deinen eigenen auf.'; if (h && (!q.v[2] || q.vg !== q.v[2])) { q.vg = q.v[2]; g$('sl-hint').textContent = h; g$('sl-v').focus(); return; } }
  if (q.s < 3) { q.s++; slDraw(); return; }
  const x = S.tasks.find(t => t.id === q.id), can = canStart() && !S.timer; if (!x) { closeDlg(); return; }
  if (q.v[1]) x.why = q.v[1];
  thenNew(x, q.v[2]); if (q.v[3]) x.rw = q.v[3]; else delete x.rw; x.sl = today();
  if (x.plan > today() && can && portionPull(x) && lpShiftTask(x,today())) x.plan=today();
  save(); ui.sl = null; ui.slk = null; closeDlg();
  if (x.plan>today() && can) { render(); return; }
  if (can && startUnit(x.id, {m: SLM, rw: x.rw})) return;
  render(); toast('Dein kleiner Anfang steht. ' + startWhy());
}
// In der Karte: für verschobene und liegen gebliebene Aufgaben
function slBar(x) {
  const t = today(), pp = x.pp || 0, late = x.plan < t; if (S.timer || x.done || !(pp || late)) return '';
  if (x.sl === t && stOpen(x)) return '<div class="slbar ok"><p><b>Dein kleiner Anfang steht.</b> ' + esc(stOpen(x).t) + (x.rw ? ', danach: ' + esc(x.rw) : '') + '</p><button type="button" class="btn" data-act="slgo"' + (canStart() ? '' : ' disabled') + '>' + SLM + ' Min starten</button></div>';
  return '<div class="slbar"><p><b>' + (pp > 1 ? 'Schon ' + pp + '-mal verschoben.' : pp ? 'Einmal verschoben.' : 'Seit ' + dLabel(x.plan) + ' offen.') + ' Das passiert vielen.</b> Vier kurze Fragen bringen dich in die ersten fünf Minuten.</p><button type="button" class="btn" data-act="sl">Loslegen in zwei Minuten</button></div>';
}
// nach den fünf Minuten einfach weitermachen, dann gilt die normale Einheit
function slOn() { if (!S.timer || !S.timer.m) return; delete S.timer.m; save(); render(); const b = document.querySelector('#timer [data-act=end]'); if (b) b.focus({preventScroll: true}); }

// --- Eine Minute Übung bei unangenehmen Gefühlen: benennen, ruhig atmen, nur an den nächsten kleinen Schritt denken.
// ui.mi: id, t Beginn, keep Angaben aus dem Fenster zum Verschieben, e fertig
let miIv = 0;
const ppKeep = () => { const r = document.querySelector('#dlg input[name=rs]:checked'), v = i => (g$(i) ? g$(i).value : ''); return g$('ppok') ? {r: r ? r.value : '', d: v('pp-date'), w: v('pp-when'), t: v('pp-then')} : null; };
function miOpen(id) {
  const x = S.tasks.find(t => t.id === id); if (!x) return;
  if (ui.sl) { slRead(); ui.slk = ui.sl; ui.sl = null; }
  ui.mi = {id, t: Date.now(), keep: ppKeep(), e: false};
  hdlg('<div class="slh"><p class="kick">Eine Minute für dich</p>' + hwhy('w-gefuehl') + '</div><h2 id="dlg-h">Erst das Gefühl, dann die Aufgabe</h2><div class="mib"><i class="mic" id="mi-c" aria-hidden="true"></i><b class="mit" id="mi-t" aria-hidden="true">60</b></div><p class="mitx" id="mi-tx" aria-live="polite"></p>' +
    '<div class="dacts" id="mi-b"><button type="button" class="btn ghost" data-act="miend">Überspringen</button></div>', '[data-act=miend]');
  clearInterval(miIv); miIv = setInterval(miTick, 200); miTick();
}
function miTick() {
  const q = ui.mi, tx = g$('mi-tx'); if (!q || !tx) { clearInterval(miIv); return; }
  const x = S.tasks.find(t => t.id === q.id), s = (Date.now() - q.t) / 1000, c = g$('mi-c'), o = x && stOpen(x);
  if (s >= 60) { miEnd(); return; }
  const z = (s - 10) % 10, ph = s < 10 ? '' : s < 50 ? (z < 4 ? 'in' : 'out') : 'in';
  const t = s < 10 ? 'Was spürst du gerade? Gib dem Gefühl einen Namen, zum Beispiel Druck, Unlust oder Angst.' : s < 50 ? (z < 4 ? 'Einatmen' : 'Ausatmen') : 'Das Gefühl darf da sein. Denk jetzt nur an den nächsten kleinen Schritt' + (o ? ': ' + o.t.replace(/[.!]+$/, '') : '') + '.';
  if (tx.textContent !== t) { tx.textContent = t; tx.classList.toggle('big', s >= 10 && s < 50); }
  if (c.dataset.p !== ph) { c.dataset.p = ph; c.className = 'mic ' + ph; }
  g$('mi-t').textContent = Math.max(1, Math.ceil(60 - s));
}
function miEnd() {
  const q = ui.mi; if (!q || q.e) return; q.e = true; clearInterval(miIv);
  const k = q.keep, bk = ui.slk;
  g$('mi-c').className = 'mic ok'; g$('mi-t').innerHTML = CHECK; g$('mi-tx').className = 'mitx'; g$('mi-tx').textContent = 'Geschafft. Mach es dir jetzt so leicht wie möglich.';
  g$('mi-b').innerHTML = '<button type="button" class="btn pri" data-act="sl" data-id="' + q.id + '">' + (bk ? 'Weiter mit den Fragen' : 'Klein anfangen') + '</button>' + (k ? '<button type="button" class="btn" data-act="miback">Zurück zum Verschieben</button>' : '') + '<button type="button" class="btn ghost" data-act="close">Schließen</button>';
  g$('mi-b').querySelector('.btn').focus({preventScroll: true});
}
// Antwort auf den gewählten Grund. Bei Gefühlen gibt es keine Gegenfrage, sondern Hilfe
function ppAns(id) {
  const r = REASONS.find(x => x.id === id), c = g$('counter'); if (!r || !c) return;
  c.classList.toggle('soft', !!r.g);
  c.innerHTML = '<b>' + (r.g ? 'Das ist okay' : 'Gegenfrage') + '</b><span></span>' + (r.g ? '<span class="cnta"><button type="button" class="btn" data-act="mi" data-id="' + esc(c.dataset.id) + '">Eine Minute Übung</button><button type="button" class="btn" data-act="sl" data-id="' + esc(c.dataset.id) + '">Hilfe zum Loslegen</button></span>' : '');
  c.querySelector('span').textContent = r.q; c.hidden = false;
}

