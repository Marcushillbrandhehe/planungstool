// Kalender-Ansicht (v23): Monat, Termine des gewählten Tages, Formular, nächste Termine
const CALI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>';
const CHL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m15 18-6-6 6-6"/></svg>';
const CHR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 18 6-6-6-6"/></svg>';
const rm = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
function vKal() {
  const t = today();
  if (!okDay(ui.calD)) ui.calD = t;
  if (!okDay(ui.calM)) ui.calM = monFirst(ui.calD);
  const ed = ui.calEd ? S.cal.find(e => e.id === ui.calEd) : null; if (!ed) ui.calEd = '';
  let head = 'Welche Termine stehen an?';
  const cb = calNowB();
  if (cb) head = cb[2].s ? 'Gerade: ' + calQ(cb[2]) + ' bis ' + cb[2].e : 'Heute ganztägig: ' + calQ(cb[2]);
  else { const nx = calUpcoming(60, 1)[0]; if (nx) head = 'Nächster Termin: ' + calQ(nx[1]) + ', ' + dRel(nx[0]) + (nx[1].s ? ' um ' + nx[1].s : ', ganztägig'); }
  return '<h2 class="finding calh" id="cal-head" tabindex="-1">' + esc(head) + '</h2><p class="mute calsub">PlayDo plant deine Aufgaben um sichtbare Termine herum.</p>' + lpCalendar() + icsCard() +
    '<div class="calcol"><section class="card calmon" id="cal-mon">' + calMonHtml() + '</section><section class="card calday" id="cal-day">' + calDayHtml() + '</section>' +
    (ed ? '' : calFormHtml(null)) + calNextHtml() + calInfoCard() + '</div>' + (ed ? '<dialog id="cal-edit" aria-labelledby="cf-h">' + calFormHtml(ed) + '</dialog>' : '');
}
function calMonHtml() {
  const t = today(), m0 = ui.calM, d0 = pYmd(m0), mon = d0.getMonth(), start = addD(m0, -((d0.getDay() + 6) % 7)), sel = ui.calD;
  const tab = sel.slice(0, 7) === m0.slice(0, 7) ? sel : t.slice(0, 7) === m0.slice(0, 7) ? t : m0;
  let rows = '';
  for (let r = 0; r < 6; r++) {
    // Eine letzte Woche ganz im nächsten Monat braucht keinen Platz.
    if (r > 3 && pYmd(addD(start, r * 7)).getMonth() !== mon) break;
    let tds = '';
    for (let c = 0; c < 7; c++) {
      const k = addD(start, r * 7 + c), d = pYmd(k), es = calOn(k), out = d.getMonth() !== mon, off = es.some(e => !e.s);
      const plan=calPlan(k);
      const lab = DAYS[d.getDay()] + ', ' + d.getDate() + '. ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear() + (k === t ? ', heute' : '') + (off ? ', ganztägig blockiert' : '') + (calCellLabel(plan) || ', nichts geplant');
      tds += '<td role="cell"><button type="button" class="cmd' + (out ? ' out' : '') + (k === t ? ' today' : '') + (off ? ' off' : '') + (plan.exams.length ? ' goal' : '') + '" data-act="calday" data-k="' + k + '" tabindex="' + (k === tab ? 0 : -1) + '" aria-pressed="' + (k === sel) + '"' + (k === t ? ' aria-current="date"' : '') + ' aria-label="' + esc(lab) + '"><span class="cmt" aria-hidden="true"><span class="cn">' + d.getDate() + '</span>' + (plan.total ? '<span class="cmsum">' + calHours(plan.total) + '</span>' : '') + '</span>' +
        '<span class="cmp" aria-hidden="true">' + calCell(plan, k) + '</span>' + '</button></td>';
    }
    rows += '<tr role="row">' + tds + '</tr>';
  }
  const ths = [1, 2, 3, 4, 5, 6, 0].map(i => '<th role="columnheader" scope="col"><abbr title="' + DAYS[i] + '">' + WD[i] + '</abbr></th>').join('');
  return '<div class="cmhead"><h2 id="cm-h">' + MONTHS[mon] + ' ' + d0.getFullYear() + '</h2><div class="cmnav"><button type="button" class="btn ghost cmb" data-act="calmon" data-n="-1" aria-label="Voriger Monat" title="Voriger Monat">' + CHL + '</button><button type="button" class="btn ghost" data-act="caltoday">Heute</button><button type="button" class="btn ghost cmb" data-act="calmon" data-n="1" aria-label="Nächster Monat" title="Nächster Monat">' + CHR + '</button></div></div>' +
    '<p class="cmkey"><span class="cm-study">Lernen</span><span class="cm-task">Aufgabe</span><span class="cm-cal">Termin</span><span class="cm-exam">Klausur, dein Ziel</span></p>' +
    '<table class="cm" role="table" aria-labelledby="cm-h"><thead role="rowgroup"><tr role="row">' + ths + '</tr></thead><tbody role="rowgroup">' + rows + '</tbody></table>';
}
function calDayHtml() {
  const k = ui.calD, t = today(), es = calOn(k), off = es.some(e => !e.s), f = winBlk(k);
  const fr = off ? 'Der ganze Tag ist blockiert. Er zählt nicht als Arbeitstag bis zu einer Frist.' : !fixedBlocks() ? 'Außerhalb deiner Termine kannst du jederzeit Aufgaben planen und starten.' : f.lost ? 'In deinen Arbeitsfenstern bleiben ' + dur(f.free) + ' von ' + dur(f.all) + ' frei.' : 'Deine Arbeitsfenster sind frei, ' + dur(f.all) + ' insgesamt.';
  return '<h2 id="cd-h" tabindex="-1">' + (k === t ? 'Heute, ' : k === addD(t, 1) ? 'Morgen, ' : '') + esc(dLong(k)) + '</h2>' + calAgenda(k) + lpDay(k) + '<p class="small cdfree">' + fr + '</p>' +
    (k>=t?'<p><button type="button" class="btn pri" data-act="grid-new" aria-haspopup="dialog">Aufgabe planen</button></p>':'')+
    '<p><button type="button" class="btn" data-act="calnew" data-k="' + k + '">Termin an diesem Tag eintragen</button></p>' + (k>t && k<=addD(t,730) ? lpBtn('new','Klausur für diesen Tag vorbereiten','link') : '');
}
// Der gewählte Tag muss keiner der Serie sein, deshalb steht ihr wirklich letzter Termin darunter.
function calUH(r, d, u) {
  if (!okDay(u)) return r === 'd' ? 'Trag hier den letzten Tag ein, zum Beispiel vom Urlaub. Leer heißt ohne Ende.' : 'Leer lassen, wenn die Serie kein Ende hat.';
  if (!okDay(d) || !r) return '';
  if (u < d) return 'Der letzte Termin liegt vor dem ersten Tag.';
  for (let k = u; k >= d; k = addD(k, -1)) if (calHits(r, d, k)) return 'Die Serie endet am ' + dLong(k) + ' ' + k.slice(0, 4) + '.';
  return 'In diesem Zeitraum liegt kein Termin.';
}
const calRepName = (d, r) => calRep({d, r}) + ({wd: ', Montag bis Freitag', d: ', zum Beispiel Urlaub'}[r] || '');
const calRepOpts = (d, sel) => CALREP.map(r => '<option value="' + r + '"' + (r === sel ? ' selected' : '') + '>' + calRepName(okDay(d) ? d : today(), r) + '</option>').join('');
function calFormHtml(ed) {
  const e = ed || {t: '', d: ui.calD, s: '', e: '', r: '', u: ''}, all = !!ed && !ed.s;
  return '<section class="card calform" id="cal-form"><h2 id="cf-h" tabindex="-1">' + (ed ? 'Termin bearbeiten' : 'Neuer Termin') + '</h2>' +
    (ed && ed.r ? '<p class="small mute">Änderungen gelten für die ganze Serie.</p>' : '') +
    '<form id="calf" class="calf" novalidate>' +
    '<div><label for="c-t">Was steht an?</label><input id="c-t" maxlength="80" autocomplete="off" value="' + esc(e.t) + '" placeholder="z. B. Klausur, Arzttermin, Schicht im Nebenjob"></div>' +
    '<div class="ctr"><div><label for="c-d">' + (e.r ? 'Erster Tag' : 'Tag') + '</label><input type="date" id="c-d" value="' + esc(e.d) + '"></div>' +
    '<div><label for="c-s">Von</label><input type="time" id="c-s" value="' + esc(e.s) + '"' + (all ? ' disabled' : '') + '></div>' +
    '<div><label for="c-e">Bis</label><input type="time" id="c-e" value="' + esc(e.e) + '"' + (all ? ' disabled' : '') + '></div></div>' +
    '<label class="chk"><input type="checkbox" id="c-all"' + (all ? ' checked' : '') + '> Ganztägig, der ganze Tag ist blockiert</label>' +
    '<div class="crw"><div><label for="c-r">Wiederholen</label><select id="c-r"><option value="">nein</option>' + calRepOpts(e.d, e.r) + '</select></div>' +
    '<div class="cuw"' + (e.r ? '' : ' hidden') + '><label for="c-u">Letzter Termin <small>optional</small></label><input type="date" id="c-u" value="' + esc(e.u || '') + '" aria-describedby="c-uh"><p class="small mute" id="c-uh">' + calUH(e.r, e.d, e.u) + '</p></div></div>' +
    '<p class="cfacts"><button type="submit" class="btn pri">' + (ed ? 'Änderungen speichern' : 'Termin speichern') + '</button>' + (ed ? '<button type="button" class="btn ghost" data-act="calcancel">Abbrechen</button>' : '') + '</p>' +
    (ed ? '<p class="cferr" id="cf-err" role="alert"></p><p class="cfdel">' + (ed.r && calOn(ui.calD).includes(ed) ? '<button type="button" class="link" data-act="calskip" data-c="' + ed.id + '" data-k="' + ui.calD + '">Nur am ' + dLabel(ui.calD) + ' absagen</button>' : '') +
    '<button type="button" class="link" data-act="caldel" data-c="' + ed.id + '">' + (ed.r ? 'Serie löschen' : 'Termin löschen') + '</button></p>' : '') + '</form></section>';
}
function calNextHtml() {
  const up = calUpcoming(28, 8), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  return '<section class="card calnext"><h2>Nächste Termine</h2>' + (up.length ? '<ul class="cag">' + up.map(([k, e]) => '<li><button type="button" class="cagi"'+icsStyle(e)+' data-act="calday" data-k="' + k + '"><span class="cagd">' + esc(cap(dRel(k))) + '</span><span class="cagt">' + calTime(e) + '</span><span class="cagn">' + esc(e.t) + (calDaily(e) ? '<span class="cagr"> ' + esc(calRepTxt(e)) + '</span>' : '') + '</span></button></li>').join('') + '</ul>'
    : '<p class="mute">In den nächsten vier Wochen steht nichts an. Trag zum Beispiel Klausuren, Arzttermine oder Schichten im Nebenjob ein.</p>') + '</section>';
}
function calInfoCard() {
  return '<section class="card calinfo"><div class="cbhead"><h2>So weiß das Tool Bescheid</h2>' + whyBtn('w-cal') + '</div><ul class="smrules">' +
    '<li><b>Kalenderraster:</b> Importierte Termine erscheinen in der Farbe ihres Kalenders. PlayDo zeigt dir freie Zeiten und meldet Überschneidungen. Über „Termin“ trägst du weitere Termine ein.</li>' +
    '<li><b>Starten:</b> Während eines Termins ist der Timer gesperrt. Kurz vorher erinnert dich das Tool.</li>' +
    '<li><b>Ganztägig:</b> Der Tag zählt nicht als Arbeitstag bis zu einer Frist. Trägst du ihn vorher ein, pausiert deine Lernserie, statt zu reißen. Für einen Urlaub wählst du bei „Wiederholen“ „jeden Tag“.</li></ul>' +
    '<p class="small mute">Deine Freunde sehen deine Termine nicht. Mit Konto werden sie synchronisiert.</p></section>';
}
// Formular beim Neuzeichnen behalten, außer eine Aktion setzt es bewusst zurück
function calKeep() {
  if (ui.calFresh) { ui.calFresh = false; return null; }
  const g = id => document.getElementById(id); if (!g('calf')) return null;
  const a = document.activeElement;
  return {ed: ui.calEd, t: g('c-t').value, d: g('c-d').value, s: g('c-s').value, e: g('c-e').value, all: g('c-all').checked, r: g('c-r').value, u: g('c-u').value, f: a && a.id && /^c-/.test(a.id) ? a.id : '', g: !!(a && a.classList && a.classList.contains('cmd'))};
}
function calRestore(k) {
  const g = id => document.getElementById(id);
  if (!k || !g('calf')) return;
  if (k.ed === ui.calEd) { g('c-t').value = k.t; g('c-d').value = k.d; g('c-s').value = k.s; g('c-e').value = k.e; g('c-all').checked = k.all; g('c-r').value = k.r; g('c-u').value = k.u; calFormSync(); }
  const f = k.f ? g(k.f) : k.g ? document.querySelector('#cal-mon .cmd[tabindex="0"]') : null;
  if (f) f.focus({preventScroll: true});
}
function calFormSync() {
  const g = id => document.getElementById(id), all = g('c-all'), r = g('c-r'), d = g('c-d'); if (!all || !r || !d) return;
  g('c-s').disabled = all.checked; g('c-e').disabled = all.checked;
  const uw = document.querySelector('#calf .cuw'), uh = g('c-uh'); if (uw) uw.hidden = !r.value;
  if (uh) uh.textContent = calUH(r.value, d.value, g('c-u').value);
  if (okDay(d.value)) for (const o of r.options) if (o.value) o.textContent = calRepName(d.value, o.value);
  const dl = document.querySelector('label[for=c-d]'); if (dl) dl.textContent = r.value ? 'Erster Tag' : 'Tag';
}
function calRefresh(focus) {
  const m = document.getElementById('cal-mon'), d = document.getElementById('cal-day');
  if (!m || !d) return;
  m.innerHTML = calMonHtml(); d.innerHTML = calDayHtml();
  if (focus) { const b = m.querySelector('.cmd[tabindex="0"]'); if (b) b.focus(); }
}
// Tag wählen: im Monat, in der Liste der nächsten Termine oder per Pfeiltaste. Ein leeres neues Formular übernimmt den Tag.
function calPick(k, how) {
  if (!okDay(k)) return;
  ui.calD = k; ui.calM = monFirst(k);
  const cd = document.getElementById('c-d'), ct = document.getElementById('c-t');
  if (!ui.calEd && cd && ct && !ct.value.trim()) { cd.value = k; calFormSync(); }
  calRefresh(true);
  if (how === 'list') calShow(document.getElementById('cal-mon'));
  if (how === 'grid') calShow(document.getElementById('cal-day'));
}
// Karte ins Bild holen. Ist sie höher als der Bildschirm, beginnt sie oben unter der Leiste.
function calShow(el) { if (el) el.scrollIntoView({block: el.offsetHeight + 124 > innerHeight ? 'start' : 'nearest', behavior: rm()}); }
// Bearbeiten liegt als Fenster über dem Kalender. Es wird bei jedem Neuzeichnen neu
// geöffnet, calKeep und calRestore tragen die Eingaben hinüber.
function calOpen(id, k) {
  if (okDay(k)) { ui.calD = k; if (k.slice(0, 7) !== ui.calM.slice(0, 7)) ui.calM = monFirst(k); }
  if (id.startsWith('ics-')) { calRefresh(false); return icsDetails(id); }
  if (!S.cal.some(e => e.id === id)) return;
  ui.calEd = id; ui.calFresh = true; render();
}
function calEditClose() { ui.calEd = ''; ui.calFresh = true; render(); calCellFocus(); }
function calCellFocus() { const b = document.querySelector('#cal-mon .cmd[tabindex="0"]'); if (b) b.focus({preventScroll: true}); }
function calEditShow() {
  const box = document.getElementById('cal-edit'); if (!box || box.open) return;
  box.addEventListener('cancel', e => { e.preventDefault(); calEditClose(); });
  box.addEventListener('pointerdown', e => { if (e.target === box) calEditClose(); });
  box.showModal();
  document.getElementById('cf-h').focus({preventScroll: true});
}
function calFormFocus() {
  const f = document.getElementById('c-t'); if (!f) return;
  calShow(f.closest('.card'));
  f.focus({preventScroll: true});
}
// was an den Angaben nicht stimmt: [Hinweis, Feld], sonst null
function calBad(t, d, all, st, en, u, ed) {
  if (!t) return ['Gib dem Termin einen Namen, zum Beispiel „Klausur“.', 't'];
  if (!okDay(d)) return ['Wähl den Tag des Termins.', 'd'];
  if (!all) {
    if (!calT(st)) return ['Trag ein, wann der Termin beginnt' + (ui.q ? '.' : ', oder wähl „Ganztägig“.'), 's'];
    if (!calT(en)) return ['Trag ein, wann der Termin endet.', 'e'];
    if (tMin(en) <= tMin(st)) return ['Das Ende muss nach dem Beginn liegen. Einen Termin über Mitternacht trägst du als zwei Termine ein.', 'e'];
  }
  if (u && (!okDay(u) || u < d)) return ['Das Ende der Wiederholung liegt vor dem ersten Tag.', 'u'];
  if (!ed && S.cal.length >= CALMAX) return ['Mehr als ' + CALMAX + ' Termine gehen nicht. Lösch zuerst alte Termine.', 't'];
  return null;
}
function calSubmit() {
  const g = id => document.getElementById(id), v = id => (g(id) ? g(id).value.trim() : '');
  const bad = (msg, id) => { const er = g('cf-err'); if (er) er.textContent = msg; else toast(msg); const f = g(id); if (f) f.focus(); };
  const t = v('c-t').replace(/\s+/g, ' ').slice(0, 80), d = v('c-d'), all = g('c-all').checked, r = CALREP.includes(v('c-r')) ? v('c-r') : '', u = r ? v('c-u') : '';
  const st = all ? '' : v('c-s').slice(0, 5), en = all ? '' : v('c-e').slice(0, 5);
  const ed = ui.calEd ? S.cal.find(x => x.id === ui.calEd) : null;
  const er = calBad(t, d, all, st, en, u, !!ed); if (er) return bad(er[0], 'c-' + er[1]);
  const o = ed || {id: uid(), c: today()};
  Object.assign(o, {t, d, s: st, e: en, r});
  if (r) { o.u = u; o.x = (o.x || []).filter(k => k >= d && (!u || k <= u)); } else { delete o.u; delete o.x; }
  if (!ed) S.cal.push(o);
  calV++; ui.calEd = '';
  // Wer eine Serie an einem späteren Tag ändert, bleibt dort.
  if (!ed || !calOn(ui.calD).includes(o)) ui.calD = r === 'wd' ? calWdFirst(d) : d;
  ui.calM = monFirst(ui.calD); ui.calFresh = true;
  save(); render();
  const dot = x => (/[.!?]$/.test(x) ? x : x + '.');
  let msg = ed ? 'Termin geändert.' : 'Termin gespeichert.';
  if (!st && r === 'd') msg += u ? ' Von ' + dLabel(d) + ' bis ' + dLabel(u) + ' ist jeder Tag blockiert.' : ' Ab ' + dLabel(d) + ' ist jeder Tag blockiert, ohne Ende.';
  else if (!st) msg += dot(' Der ganze Tag ist blockiert' + (r ? ', ' + calRepTxt(o) : ''));
  else {
    const lost = winLoss(o, o.r ? null : o.d);
    msg += lost ? ' In deinen Arbeitsfenstern fallen ' + (r ? 'jeweils ' : 'dadurch ') + dur(lost) + ' weg.' : ' Er liegt außerhalb deiner Arbeitsfenster.';
    if (r) msg += dot(' Er wiederholt sich ' + calRepTxt(o));
  }
  toast(msg);
  if (ed) calCellFocus(); else { const h = g('cf-h'); if (h) h.focus({preventScroll: true}); }
}
// erster Werktag ab k (für Serien „jeden Werktag“)
function calWdFirst(k) { for (let i = 0; i < 3; i++) { const w = pYmd(k).getDay(); if (w > 0 && w < 6) break; k = addD(k, 1); } return k; }
function calDel(id) {
  const i = S.cal.findIndex(e => e.id === id); if (i < 0) return;
  const e = S.cal.splice(i, 1)[0];
  calV++; if (ui.calEd === id) { ui.calEd = ''; ui.calFresh = true; }
  save(); render();
  const h = document.getElementById('cd-h'); if (h) h.focus({preventScroll: true});
  toast((e.r ? 'Serie ' : 'Termin ') + calQ(e) + ' gelöscht.', 'Rückgängig', () => { if (!S.cal.some(x => x.id === e.id)) { S.cal.splice(Math.min(i, S.cal.length), 0, e); calV++; save(); render(); } });
}
function calSkip(id, k) {
  const e = S.cal.find(x => x.id === id); if (!e || !e.r || !okDay(k)) return;
  e.x = [...new Set([...(e.x || []), k])].sort(); calV++;
  if (ui.calEd === id) { ui.calEd = ''; ui.calFresh = true; }
  save(); render();
  const h = document.getElementById('cd-h'); if (h) h.focus({preventScroll: true});
  toast(calQ(e) + ' am ' + dLabel(k) + ' abgesagt. Die anderen Termine der Serie bleiben.', 'Rückgängig', () => { const f = S.cal.find(x => x.id === id); if (f && f.x) { f.x = f.x.filter(q => q !== k); calV++; save(); render(); } });
}
