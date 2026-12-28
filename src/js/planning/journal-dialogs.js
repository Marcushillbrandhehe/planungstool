// Kleine Fenster des Arbeitstagebuchs. ui.dq = {t: st geplanter Start, pr produktive Zeit, dy der ganze Tag; k Tag, v Eingabe, a worauf die Spitze zeigt}
const prFix = (k, d) => k === today() && !!d && d.prod > 0 && !!d.prodBy && d.prodBy < k;
function dqOpen(t, a, back) {
  const k = dkey(), d = S.days[k];
  if (k < today()) t = 'dy';
  ui.dq = {t, k, a, v: t === 'st' ? planOf(k) : d ? +d.prod || 0 : 0}; ui.qBack = back || a;
  popOpen(dqHtml()); if (t !== 'dy') dqHint();
  const f = document.querySelector('#dlg #st-t,#dlg #pr-v') || document.querySelector('#dlg button'); if (f) f.focus({preventScroll: true});
}
const dqTop = (h, k, why) => '<div class="qtop dqt"><h2 id="dlg-h">' + h + '</h2><span class="qday">' + dayWord(k) + '</span>' + (why ? whyBtn(why) : '') + qxBtn + '</div>';
function dqHtml() { const q = ui.dq; return dayAs(q.k, () => (q.t === 'st' ? stHtml(q) : q.t === 'pr' ? prHtml(q) : dyHtml(q.k))); }
function stHtml(q) {
  const d = S.days[q.k], si = d && d.first ? startInfo(d) : null, u0 = d && d.units[0], buf = S.set.buffer;
  if (!stFree(q.k)) return dqTop('Geplanter Start', q.k, 'w-diary') + '<p class="tqm"><b>' + planOf(q.k) + ' Uhr</b></p>' +
    (si ? '<p class="big ' + si.stc + '">' + esc(si.st) + '</p><p class="qnote">Erste Einheit um ' + esc(d.first) + (u0 ? ', Dauer ' + dur(u0.min) : S.timer ? ', läuft noch' : '') + '. Puffer ' + buf + ' Min. Seitdem steht der geplante Start fest.</p>' : '<p class="qnote">' + (calOff(q.k) ? 'An diesem Tag steht ein ganztägiger Termin.' : 'Für heute ist es zu spät, um den Start zu ändern.') + '</p>');
  return dqTop('Geplanter Start', q.k, 'w-diary') + '<form id="stf" class="qform" novalidate><div class="q2"><div><label for="st-t">Uhrzeit</label><input type="time" id="st-t" step="300" value="' + esc(q.v) + '"></div><div class="wend"><span>Pünktlich bis</span><output id="st-b" for="st-t"></output></div></div><p class="qhint" id="dq-hint" aria-live="polite"></p>' +
    '<p class="qacts"><button type="submit" class="btn pri">Festlegen</button></p></form><p class="qnote">Schneller geht es, wenn du das Fähnchen im Zeitstrahl ziehst. Nach deiner ersten Einheit steht der geplante Start fest.</p>';
}
function prHtml(q) {
  const k = q.k, t = today(), d = S.days[k], pt = d ? +d.prod || 0 : 0, mins = prodMins(d), n = d ? d.units.length : 0, a7 = ago7(), cmp = a7.length >= 2 ? '<p class="qnote">Zum Vergleich: In den letzten sieben Tagen warst du im Schnitt ' + dur(avg(a7)) + ' pro Lerntag produktiv.</p>' : '';
  const now = k === t && (pt || mins) ? '<p class="tqm"><b>' + dur(mins) + '</b><span>' + (pt ? 'von ' + dur(pt) + ' ' : '') + 'in ' + (n === 1 ? '1 Einheit' : n + ' Einheiten') + '</span></p>' : '';
  if (prFix(k, d)) return dqTop('Produktive Zeit', k, 'w-diary') + now + '<p class="qnote">Diese Zeit hast du ' + wmDay(d.prodBy) + ' festgelegt. Heute bleibt sie stehen, damit du am Abend siehst, ob dein Plan realistisch war.</p>' + cmp;
  return dqTop('Produktive Zeit', k, 'w-diary') + now + '<form id="prf" class="qform" novalidate><div class="prow"><button type="button" class="btn prb" data-act="prstep" data-n="-1" aria-label="30 Minuten weniger">−</button><output id="pr-o" for="pr-v"></output><button type="button" class="btn prb" data-act="prstep" data-n="1" aria-label="30 Minuten mehr">+</button></div>' +
    '<input type="range" id="pr-v" min="0" max="' + PRODS[PRODS.length - 1] + '" step="30" value="' + q.v + '"' + rgV(q.v, PRODS[PRODS.length - 1]) + ' aria-label="Geplante produktive Zeit"><p class="qhint" id="dq-hint" aria-live="polite"></p><p class="qacts"><button type="submit" class="btn pri">Festlegen</button></p></form>' +
    '<p class="qnote" id="pr-fr"></p><p class="qnote">Das ist dein Tagesziel. Schaffst du es, steigt eine Minute lang ein Feuerwerk über deinem Haus auf.' + (S.nbs.length && S.nbGoal !== false ? ' Mit deinem Code oder deiner Live-ID sehen es auch deine Freunde.' : '') + '</p>' + calDayNote(k, k === t ? 'Heute' : k === addD(t, 1) ? 'Morgen' : dLabel(k)) + (k === t ? '<p class="qnote">Am besten legst du die Zeit schon am Vortag fest, dafür gehst du oben mit dem Pfeil einen Tag weiter.</p>' : '') + cmp;
}
function dqHint() {
  const q = ui.dq, h = g$('dq-hint'); if (!q || !h) return;
  let tx = '';
  if (q.t === 'st') { tx = stBad(q.k, q.v); g$('st-b').textContent = calT(q.v) ? hm(tMin(q.v) + S.set.buffer) : ''; }
  else {
    const f = winBlk(q.k), r = g$('pr-v'); g$('pr-o').textContent = q.v ? dur(q.v) : 'noch nicht geplant'; r.setAttribute('aria-valuetext', q.v ? dur(q.v) : 'noch nicht geplant');
    tx = q.v > f.free ? (f.free ? 'Das ist mehr, als in deine Arbeitsfenster passt.' : 'An diesem Tag blockieren Termine deine Arbeitsfenster.') : '';
    g$('pr-fr').textContent = f.free ? 'In deine Arbeitsfenster passen ' + dur(f.free) + (f.lost ? ', die Zeit deiner Termine ist schon abgezogen' : '') + '.' : '';
  }
  if (h.textContent !== tx) h.textContent = tx;
}
function dqSync() { const q = ui.dq, a = g$('st-t'), b = g$('pr-v'); if (!q) return; if (a) q.v = a.value.slice(0, 5); if (b) q.v = +b.value || 0; dqHint(); popPlace(); }
function prStep(n) { const r = g$('pr-v'), q = ui.dq; if (!r || !q) return; q.v = Math.max(0, Math.min(+r.max, (n > 0 ? Math.floor(q.v / 30) + 1 : Math.ceil(q.v / 30) - 1) * 30)); r.value = q.v; rgSet(r); dqHint(); }
function dqSubmit() {
  const q = ui.dq; if (!q) return; dqSync();
  if (q.t === 'st') { if (stBad(q.k, q.v)) { g$('st-t').focus(); return; } closeDlg(); stSet(q.k, q.v); } else { closeDlg(); prSet(q.k, q.v); }
}
// Der ganze Tag als Tagebuchseite
function dyHtml(k) {
  const t = today(), old = k < t, fut = k > t, d = S.days[k] || {}, us = dayUnits(k), mins = prodMins(d), pt = +d.prod || 0, hit = pt > 0 && mins >= pt, a7 = ago7();
  const sec = (h, b) => '<div class="dysec"><p class="dyl">' + h + '</p>' + b + '</div>', li = (a, b, c) => '<li><span>' + a + '</span><b>' + b + '</b><small>' + c + '</small></li>', dot = p => '<i class="pdot" style="background:' + pcol(p) + '"></i>', sm = x => '<p class="mute small">' + x + '</p>';
  const si = d.first ? startInfo(d) : null, u0 = (d.units || [])[0];
  let h = dqTop('Arbeitstagebuch', k, 'w-diary') + '<div class="diary">';
  if (old && !dyAny(k) && !dayTasks(k).length) return h + '<p class="qnote">An diesem Tag ist nichts eingetragen.</p></div>';
  if (S.set.unplanned) {
    if (d.first) h += sec('Start',sm('Erste Einheit um ' + esc(d.first) + ' Uhr.'));
  } else if (!calOff(k) || si) h += sec('Start', si ? '<p class="big ' + si.stc + '">' + esc(si.st) + '</p>' + sm('Geplant um ' + planOf(k) + ', erste Einheit um ' + esc(d.first) + (u0 ? ', Dauer ' + dur(u0.min) : S.timer ? ', läuft noch' : '') + '. Puffer ' + S.set.buffer + ' Min.')
    : '<p class="big">' + (old ? 'nicht gestartet' : fut ? 'geplant um ' + planOf(k) : 'noch nicht gestartet') + '</p>' + (fut ? '' : sm('Geplant ' + (old ? 'war' : 'ist') + ' ' + planOf(k) + ' Uhr.')));
  h += sec('Produktive Zeit', fut ? '<p class="dyv"><b>' + (pt ? dur(pt) : 'noch nicht geplant') + '</b></p>' : '<p class="dyv"><b>' + dur(mins) + '</b>' + (pt ? ' von ' + dur(pt) : '') + (hit ? ' <span class="ok">geschafft</span>' : '') + '</p>' +
    (pt ? '<div class="dybar' + (hit ? ' ok' : '') + '"><i style="width:' + Math.min(100, Math.round(mins / pt * 100)) + '%"></i></div>' : '') + (pt && d.prodBy && d.prodBy < k ? sm('Am Vortag geplant.') : '') + (us.length ? '<ul class="dyu">' + us.map(u => li(uTime(u), dot(uProj(u, k)) + esc(uName(u, k)), dur(Math.floor(u.m)))).join('') + '</ul>' : sm(old ? 'Keine Einheit an diesem Tag.' : 'Noch keine Einheit.')));
  if (old) {
    const xs = dayTasks(k); if (xs.length) h += sec('Geplante Aufgaben', '<ul class="dyu">' + xs.map(x => li(x.st === 1 ? CHECK + 'erledigt' : x.st === 2 ? 'verschoben' : 'offen geblieben', dot(x.proj) + esc(x.title), x.dur ? dur(x.dur) : 'ohne Dauer')).join('') + '</ul>');
    const e = scrE(k), sl = S.sleep[addD(k, 1)], ev = [], sd = rel(shutdown()), lb = calT(d.phone) ? rel(tMin(d.phone)) - sd : 0;
    ev.push(calT(d.phone) ? 'Handy weg um ' + d.phone + (lb > 10 ? ', ' + dur(lb) + ' nach der Abschaltzeit' : '') : 'Handy nicht weggelegt');
    if (d.noted) ev.push('Aufgaben für den nächsten Tag notiert'); if (d.alarm) ev.push('Wecker gestellt');
    if (e) ev.push(e.x ? 'Social Media nicht eingetragen' : 'Social Media ' + dur(e.m) + ' bei einem Plan von ' + dur(e.p));
    if (sl && calT(sl.bed)) ev.push('Im Bett um ' + sl.bed);
    h += sec('Abend', '<ul class="dye">' + ev.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>');
    const mv = S.wm.filter(m => m.k === k); if (mv.length) h += sec('Verschobene Arbeitsfenster', '<ul class="dymv">' + mv.map(m => '<li><b>' + wmWho(m.n) + '</b><span>von ' + m.f + ' auf ' + m.t + '</span><small>verschoben ' + (m.d === k ? 'an diesem Tag' : wmDay(m.d)) + ' um ' + m.c + '</small></li>').join('') + '</ul>');
  } else {
    h += wmDiary(t);
    if (!fut && a7.length >= 2) h += sec('Zum Vergleich', sm('In den letzten sieben Tagen warst du im Schnitt ' + dur(avg(a7)) + ' pro Lerntag produktiv.'));
  }
  return h + '</div>';
}
