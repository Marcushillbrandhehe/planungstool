let drag = null, dragEnd = false;
// Aufgabe für die Vorschau: die neue aus dem kleinen Fenster oder die, die gerade gezogen wird
const qTask = () => {
  if (drag && drag.on) { const w = drag.w != null ? drag.w : drag.from; return w == null ? null : Object.assign({}, drag.x, {id: 'neu', win: w}, drag.w != null && drag.s != null ? {at: atStd(hm(drag.s + tMin(S.set.wake)), winAt(w, dkey()))} : {}); }
  const q = ui.q; return q && q.k === 'a' && q.win != null && winAt(q.win,dkey()) ? {id: 'neu', title: q.t.trim() || 'Neue Aufgabe', proj: q.proj, dl: okDay(q.dl) ? q.dl : '', bor: 3, dur: q.dur || 0, win: q.win, at: calT(q.at) ? atStd(q.at, winAt(q.win, dkey())) : '', plan: dkey(), done: false} : null;
};
// Uhrzeiten des Termins im kleinen Fenster in Minuten ab dem Aufstehen, null solange sie nicht passen. Vor dem Aufstehen heißt: in der Nacht danach.
function qSpan() {
  const q = ui.q, w = tMin(S.set.wake); if (!q || q.k !== 't' || q.all || !calT(q.s) || !calT(q.e)) return null;
  const a = tMin(q.s), z = tMin(q.e); return z <= a ? null : z > w ? [Math.max(0, a - w), z - w] : [1440 - w + a, 1440 - w + z];
}
const qDay = (q, k) => (tMin(q.e) <= tMin(S.set.wake) ? addD(k, 1) : k);
// was dayPlan für die Vorschau wissen muss
const qPrev = () => ({x: qTask(), pv: qSpan(), ed: ui.q ? ui.q.ed : ''});
const qDur = m => DURS.filter(d => d <= Math.min(m, 60)).pop() || 20;
const qFor = k => (k === today() ? '' : 'für ' + dRel(k));
const XICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const qxBtn = '<button type="button" class="qx" data-act="close" aria-label="Schließen" title="Schließen">' + XICO + '</button>';
const qwOpts = v => '<option value="">ohne Fenster</option>' + flexOption(v) + wins(dkey()).map(w => '<option value="' + w.i + '"' + (w.i === v ? ' selected' : '') + '>' + w.s + ' bis ' + w.e + '</option>').join('');
const qTl = o => '+' + reward({dur: +o.dur || 0, dl: okDay(o.dl) ? o.dl : ''}) + ' Taler';
function quickHtml() {
  const q = ui.q, cal = q.k === 't', k = dkey(), ev = q.ed ? S.cal.find(e => e.id === q.ed) : null, kb = (v, t) => '<button type="button" data-act="qkind" data-k="' + v + '" aria-pressed="' + (q.k === v) + '">' + t + '</button>';
  const times = '<div class="q2"><div><label for="q-s">Von</label><input type="time" id="q-s" value="' + esc(q.s) + '"></div><div><label for="q-e">Bis</label><input type="time" id="q-e" value="' + esc(q.e) + '"></div></div>';
  const f = cal
    ? '<div><label for="q-t">Was steht an?</label><input id="q-t" maxlength="80" autocomplete="off" value="' + esc(q.t) + '" placeholder="z. B. Arzttermin"></div>' + (q.all ? '' : times) +
      (ev && (ev.r || q.all) ? '<p class="qnote">' + esc([q.all ? 'Ganztägig' : '', ev.r ? calRepTxt(ev) : ''].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase())).replace(/\.?$/, '.') + (ev.r ? ' Änderungen gelten für die ganze Serie.' : '') + '</p>' : '')
    : '<div><label for="q-t">Was willst du tun?</label><input id="q-t" autocomplete="off" value="' + esc(q.t) + '" placeholder="z. B. Kapitel 5 zusammenfassen"></div>' +
      '<div class="q1"><label for="q-then">Womit fängst du genau an?</label><input id="q-then" list="q-thl" maxlength="200" autocomplete="off" value="' + esc(q.then) + '" placeholder="z. B. Folien öffnen und Seite 1 lesen">' + thenList('q-thl') + '<p class="qhint" id="q-thh" aria-live="polite"></p></div>' +
      '<div class="q5"><div class="qw"><label for="q-win">Arbeitsfenster</label><select id="q-win">' + qwOpts(q.win) + '</select></div><div class="qa">' + atFld('q-at', q.at, 'q-hint') + '</div>' +
      '<div class="qd"><label for="q-dur">Dauer <span class="lt" id="q-tl">' + qTl(q) + '</span></label>' + durFld('q-dur', q.dur, true) + '</div><div class="qf"><label for="q-dl">Frist</label><input type="date" id="q-dl" value="' + esc(q.dl) + '"></div>' +
      '<div class="qp"><label for="q-proj">Projekt</label><input id="q-proj" list="q-projs" autocomplete="off" value="' + esc(q.proj) + '" placeholder="z. B. Klausur"><datalist id="q-projs">' + projects().map(p => '<option value="' + esc(p) + '">').join('') + '</datalist></div></div>' +
      (q.more ? '<div><label for="q-when">In welchem Moment? (wann und wo)</label><input id="q-when" list="q-whl" autocomplete="off" value="' + esc(q.when) + '" placeholder="z. B. 9:00 in der Bibliothek">' + whenList('q-whl') + '</div>' +
        '<div class="q2"><div><label for="q-bor">Langeweile <output id="q-bo" for="q-bor">' + q.bor + '</output>/7</label><input type="range" id="q-bor" min="0" max="7" value="' + q.bor + '"' + rgV(q.bor, 7) + '></div><div><label for="q-rep">Wiederholen</label><select id="q-rep">' + repOpts(q.rep, k) + '</select></div></div>' : '');
  const lk = (act, t, x) => '<button type="button" class="link" data-act="' + act + '"' + (x || '') + '>' + t + '</button>', dc = ev ? ' data-c="' + ev.id + '"' : '';
  return '<div class="qtop">' + (ev ? '<h2 id="dlg-h">Termin</h2>' : '<h2 id="dlg-h" class="vh">Eintragen für ' + dRel(k) + '</h2><div class="rvswitch qsw" role="group" aria-label="Was möchtest du eintragen?">' + kb('a', 'Aufgabe') + kb('t', 'Termin') + '</div>') + '<span class="qday">' + qFor(k) + '</span>' + qxBtn + '</div>' +
    '<form id="qf" class="qform" novalidate>' + f + '<p class="qhint" id="q-hint" aria-live="polite"></p>' +
    '<p class="qacts"><button type="submit" class="btn pri">' + (ev ? 'Speichern' : cal ? 'Termin speichern' : 'Aufgabe planen') + '</button>' + (ev ? '<button type="button" class="btn" data-act="caldel"' + dc + '>' + (ev.r ? 'Serie löschen' : 'Löschen') + '</button>' : cal ? lk('qmore', 'Ganztägig oder Serie') : q.more ? '' : lk('qmore', 'Mehr Angaben')) + '</p>' +
    (!cal && k === today() && !winsLeft() ? '<p class="qnote">Deine Arbeitsfenster sind für heute vorbei. <button type="button" class="link" data-act="qtom">Für ' + dRel(calFreeDay(addD(k, 1))) + ' planen</button></p>' : '') +
    (ev ? '<p class="qacts qlinks">' + (ev.r ? lk('calskip', 'Nur diesmal absagen', dc + ' data-k="' + q.d + '"') : '') + lk('calgo', 'Im Kalender bearbeiten', dc) + '</p>' : '') + '</form>';
}
const winsLeft = () => !fixedBlocks() ? barNow()<workLimit() : wins().some(w => rel(tMin(w.e)) > rel(nowMin()));
// abends aus dem kleinen Fenster auf den nächsten freien Tag wechseln, die Angaben bleiben stehen
function quickTom() {
  qRead(); setDay(calFreeDay(addD(today(), 1))); const q = ui.q, c = calCand(dkey());
  if (q.win == null && c) { q.win = c.w; q.dur = q.dur || qDur(c.m); }
  popOpen(quickHtml()); g$('q-t').focus({preventScroll: true});
}
function qRead() {
  const q = ui.q, v = id => (g$(id) ? g$(id).value : ''); if (!q || !g$('qf')) return;
  q.t = v('q-t');
  if (q.k === 't') { q.s = v('q-s').slice(0, 5); q.e = v('q-e').slice(0, 5); }
  else { q.dur = +v('q-dur') || 0; q.win = v('q-win') === '' ? null : +v('q-win'); q.at = v('q-at').slice(0, 5); q.proj = v('q-proj').trim(); q.dl = v('q-dl'); q.then = v('q-then'); if (g$('q-when')) { q.when = v('q-when'); q.bor = +v('q-bor') || 0; q.rep = v('q-rep'); g$('q-bo').textContent = q.bor; } }
}
// Hinweis unter den Feldern: passt es ins Fenster, überschneidet es sich?
function qHint() {
  const q = ui.q, h = g$('q-hint'), k = dkey(); if (!q || !h) return;
  let t = '';
  if (q.k === 'a') {
    const p = q.win == null ? null : dayPlan(k, null, qPrev()).find(x => x.w.i === q.win);
    t = atBad(q.at, k) || atNote(p, 'neu', k);
    if (t) ; else if (p?.w.flex) t = 'Deine gewählte Uhrzeit bleibt beim Verschieben eines Arbeitsfensters erhalten.';
    else if (p && p.cap <= 0) t = 'Dieses Fenster ist durch einen Termin belegt.';
    else if (p && p.used > p.cap) t = 'Das Fenster ist damit um ' + dur(p.used - p.cap) + ' überplant.';
    const tl = g$('q-tl'); if (tl) tl.textContent = qTl(q);
    // beim Tippen still, erst nach dem Verlassen des Feldes
    const th = g$('q-thh'), tv = q.vg && q.vg === q.then ? thVag(q.then, q.t) : ''; if (th && th.textContent !== tv) th.textContent = tv;
  } else {
    const v = qSpan(), ev = q.ed ? S.cal.find(e => e.id === q.ed) : null;
    if (v) { const c = calRel(k).find(x => x[2].id !== q.ed && x[0] < v[1] && x[1] > v[0]), l = winLoss({s: q.s, e: q.e}, ev && ev.r ? null : k); t = c ? 'Überschneidet sich mit ' + calQ(c[2]) + '.' : l && !(ev && ev.s === q.s && ev.e === q.e) ? 'Dadurch fallen ' + dur(l) + ' in deinen Arbeitsfenstern weg.' : ''; }
  }
  if (h.textContent !== t) h.textContent = t;
}
// Das kleine Fenster steht unter dem Zeitstrahl, seine Spitze zeigt auf den Kasten
function popOpen(html) {
  dayOpen(true); const ov = g$('ov'); g$('dlg').innerHTML = html; ov.classList.add('pop'); ov.hidden = false;
  renderHead(); qHint(); popPlace(true);
}
function popPlace(show) {
  const ov = g$('ov'), d = g$('dlg'); if (ov.hidden || !ov.classList.contains('pop')) return;
  const sc = g$('dayscroll'), f = s => document.querySelector(s), a = ui.q ? f('#lane .prev') || (ui.q.ed && f('#lane [data-c="' + ui.q.ed + '"]')) : ui.dq ? [ui.dq.a, ui.dq.t === 'st' ? '#dy-st' : '#dy-day'].map(f).find(e => e && e.offsetWidth) : ui.wq ? f('#lane .twin[data-w="' + ui.wq.i + '"]') : f('#lane [data-id="' + ui.tq + '"]') || f('#tray [data-id="' + ui.tq + '"]');
  const tray = !!a && !!a.closest('#tray,#dyl');
  if (a && !tray && sc.scrollWidth > sc.clientWidth + 4) { const l = a.offsetLeft + dayPad(), r = l + a.offsetWidth; if (l < sc.scrollLeft + 12 || r > sc.scrollLeft + sc.clientWidth - 12) sc.scrollLeft = Math.max(0, l - sc.clientWidth * .3); }
  const W = document.documentElement.clientWidth, b = (tray ? a : sc).getBoundingClientRect(), w = d.offsetWidth, r = (a || g$('qbtn')).getBoundingClientRect();
  const x = Math.max(r.left, 0) + Math.min(r.width / 2, 60), left = Math.max(12, Math.min(W - w - 12, x - w / 2)), top = b.bottom + scrollY + (tray ? 10 : 8);
  ov.style.height = Math.max(document.documentElement.scrollHeight, top + d.offsetHeight + 16) + 'px';
  d.style.left = left.toFixed(1) + 'px'; d.style.top = top.toFixed(1) + 'px';
  d.style.setProperty('--qa', Math.max(24, Math.min(w - 24, x - left)).toFixed(1) + 'px');
  d.classList.toggle('noarr', !a);
  // ragt es unten aus dem Bild, rückt die Seite nach, der Zeitstrahl bleibt sichtbar
  if (show) { const over = Math.min(d.getBoundingClientRect().bottom + 12 - innerHeight, sc.getBoundingClientRect().top - 4); if (over > 1) scrollBy({top: over, behavior: rm()}); }
}
function qSync() { qRead(); renderHead(); qHint(); popPlace(); }
// das erste Fenster des Tages, in dem noch etwas frei ist
function calCand(k) {
  if (!fixedBlocks()) return null;
  const nr = k === today() ? rel(nowMin()) : 0;
  for (const p of dayPlan(k)) { const m = p.left.reduce((n, v) => n + Math.max(0, v[1] - Math.max(v[0], nr)), 0); if (m >= 10) return {w: p.w.i, m}; }
  const nx = wins(k).find(w => rel(tMin(w.e)) > nr); return nx ? {w: nx.i, m: 20} : null;
}
function quickOpen(o) {
  const k = dkey(), c = calCand(k), wk = tMin(S.set.wake), t0 = ui.qt; ui.qNew = ''; if (!o || !o.ed) ui.qt = '';
  ui.q = Object.assign({k: 'a', t: t0, dur: c ? qDur(c.m) : 0, win: c ? c.w : null, at: '', proj: S.lastProj || '', dl: '', when: '', then: '', bor: 3, rep: '', more: false, s: '', e: '', ed: ''}, o);
  // Termin ohne angeklickte Uhrzeit: die erste freie Stunde außerhalb der Arbeitsfenster und Termine, sonst die nächste halbe Stunde
  if (!ui.q.s && !ui.q.all) {
    const n0 = k === today() ? Math.ceil((rel(nowMin()) + 1 + wk) / 30) * 30 - wk : 60, bl = wins(k).map(w => [rel(tMin(w.s)), rel(tMin(w.e))]).concat(calRel(k)).sort((p, q) => p[0] - q[0]);
    const v = calFree(n0, rel(shutdown()), bl).find(v => v[1] - v[0] >= 60), s = Math.max(0, Math.min(v ? v[0] : n0, 1439 - wk - 60));
    ui.q.s = hm(s + wk); ui.q.e = hm(s + wk + 60);
  }
  // Freies Stück angetippt: Liegt der Platz, den das Tool wählen würde, woanders, steht der Beginn des Stücks schon als Startuhrzeit da
  if (ui.q.pc) { const v = ui.q.pc, p = dayPlan(k, null, qPrev()).find(p => p.w.i === ui.q.win), it = p && p.items.find(i => i.x.id === 'neu'); if (it && (it.a < v[0] || it.a >= v[1])) ui.q.at = hm(Math.min(Math.ceil((v[0] + wk) / 5) * 5, v[1] + wk - 5)); }
  popOpen(quickHtml());
  const f = g$('q-t'); f.focus({preventScroll: true}); if (ui.q.ed) f.setSelectionRange(f.value.length, f.value.length);
}
// Termin im Zeitstrahl angeklickt: gleich hier ändern, löschen oder diesen einen Tag einer Serie absagen
function calQuick(id) {
  if(id.startsWith('ics-'))return icsDetails(id);
  const e = S.cal.find(x => x.id === id), k = dkey(); if (!e) return;
  quickOpen({k: 't', ed: id, t: e.t, s: e.s, e: e.e, all: !e.s, d: e.s && !calOn(k).includes(e) ? addD(k, 1) : k});
}
function quickSubmit() {
  qRead(); const q = ui.q, k = dkey(); if (!q) return;
  const bad = (m, id) => { toast(m); const f = g$(id); if (f) f.focus(); };
  if (q.k === 't') {
    const t = q.t.replace(/\s+/g, ' ').trim().slice(0, 80), er = calBad(t, k, !!q.all, q.s, q.e, '', !!q.ed);
    if (er) return bad(er[0], {t: 'q-t', s: 'q-s', e: 'q-e'}[er[1]] || 'q-t');
    let e = q.ed ? S.cal.find(x => x.id === q.ed) : null; const neu = !e;
    if (neu) { e = {id: uid(), t, d: qDay(q, k), s: q.s, e: q.e, r: '', c: today()}; S.cal.push(e); }
    else { e.t = t; if (!q.all) { e.s = q.s; e.e = q.e; if (!e.r) e.d = qDay(q, k); } }
    const lost = q.all ? 0 : winLoss(e, e.r ? null : k);
    calV++; ui.qNew = e.id; ui.qt = '';
    closeDlg(); save(); render(); qShow();
    toast((neu ? 'Termin' + (k === today() ? '' : ' ' + qFor(k)) + ' gespeichert.' : 'Termin geändert.') + (lost ? ' In deinen Arbeitsfenstern fallen dadurch ' + dur(lost) + ' weg.' : ''));
    return;
  }
  const t = q.t.trim(); if (!t) return bad('Gib der Aufgabe einen Namen, zum Beispiel „Kapitel 5 zusammenfassen“.', 'q-t');
  const ab = atHalf(g$('q-at')) || atBad(q.at, k); if (ab) return bad(ab, 'q-at');
  const x = planTask({title: t, proj: q.proj, dl: okDay(q.dl) ? q.dl : '', dur: q.dur, win: q.win, at: q.at, plan: k, bor: q.bor, when: q.when.trim(), then: q.then.trim(), rep: q.rep});
  ui.qNew = x.id; ui.qt = '';
  const msg = planMsg(x);
  closeDlg(); save(); render(); qShow();
  if (!wrAsk(x, msg)) toast(msg);
}
// neuen oder verschobenen Kasten zeigen und kurz hervorheben
function qShow() {
  const id = ui.qNew, sc = g$('dayscroll'), b = document.querySelector('#lane .fresh, #tray .fresh');
  if (b) {
    if (b.closest('#lane') && sc.scrollWidth > sc.clientWidth + 4) { const l = b.offsetLeft + dayPad(); if (l < sc.scrollLeft + 12 || l + b.offsetWidth > sc.scrollLeft + sc.clientWidth - 12) { sc.scrollLeft = Math.max(0, l - sc.clientWidth * .3); dsUser = Date.now(); } }
    if (b.tagName === 'BUTTON') b.focus({preventScroll: true});
  } else g$('qbtn').focus({preventScroll: true});
  setTimeout(() => { if (ui.qNew === id) { ui.qNew = ''; document.querySelectorAll('.fresh').forEach(e => e.classList.remove('fresh')); } }, 2600);
}
// Alle Felder: bei der Aufgabe klappen sie hier auf, der Termin geht in den Kalender
function quickMore() {
  qRead(); const q = ui.q, k = dkey();
  if (q.k !== 't') { q.more = true; popOpen(quickHtml()); g$('q-when').focus({preventScroll: true}); return; }
  ui.qt = ''; ui.qBack = ''; closeDlg();
  ui.calEd = ''; ui.calFresh = true; ui.calD = calT(q.e) ? qDay(q, k) : k; ui.calM = monFirst(ui.calD); view = 'kal'; S.tab = view; save(); render();
  g$('c-t').value = q.t; g$('c-s').value = q.s; g$('c-e').value = q.e; calFormFocus();
}
// Klick in eine freie Stunde: halbe Stunden, höchstens eine Stunde lang
function gapAt(b, cx) {
  const a = +b.dataset.a, z = +b.dataset.z, r = b.getBoundingClientRect(), wk = tMin(S.set.wake);
  let v = cx == null ? a : a + (cx - r.left) / Math.max(1, r.width) * (z - a);
  v = Math.max(a, Math.min(z - 30, Math.floor((v + wk) / 30) * 30 - wk));
  return [v, Math.min(z, v + 60)];
}

// Aufgabe im Zeitstrahl angeklickt (v24): starten, abhaken, verschieben, umplanen, ohne nach unten zu scrollen
function startWhy() {
  const cb = calNowB(), ph = phase();
  if (cb) return cb[2].s ? 'Bis ' + cb[2].e + ' läuft dein Termin ' + calQ(cb[2]) + '.' : 'Heute ist ganztägig ' + calQ(cb[2]) + ' eingetragen, Starten ist gesperrt.';
  if (S.timer) return 'Es läuft schon eine Einheit.';
  return canStart() ? '' : ph.next ? 'Starten kannst du ab ' + ph.next.s + '.' : 'Deine Arbeitsfenster sind für heute vorbei.';
}
function taskHtml(x) {
  const k = dkey(), t = today(), later = !x.done && x.plan > t, run = !!(S.timer && S.timer.id === x.id), lm = taskMins()[x.id] || 0, dl = dlInfo(x.dl), pr = projOf(x), wk = tMin(S.set.wake), sw = x.done || later || run ? '' : startWhy();
  const pl = dayPlan(k), p = pl.find(q => q.items.some(i => i.x.id === x.id)), it = p && p.items.find(i => i.x.id === x.id), vis = it ? it.parts.filter(v => v[0] < p.z) : [];
  const split = barBooking(x,k)?.parts.length===2;
  const m = [];
  if (split) m.push('<b>'+pl.flatMap(q=>q.items.filter(i=>i.x.id===x.id).map(i=>i.clash?'Zeit belegt':barRange(i.a,i.z))).join(' und ')+'</b>');
  else if (vis.length) m.push('<b>' + hm(vis[0][0] + wk) + ' bis ' + hm(Math.min(p.z, vis[vis.length - 1][1]) + wk) + '</b>');
  if (pr) m.push('<span class="tqp" style="--pc:' + pcol(pr) + '">' + esc(pr) + '</span>');
  if (dl && !x.done) m.push('<span class="due ' + dl.cls + '">' + dl.cat + '</span>');
  if (lm > 0) m.push('<span>' + (x.dur ? dur(lm) + ' von ' + dur(x.dur) : dur(lm)) + ' gelernt</span>');
  if (!x.paid && !x.done) m.push('<span>+' + reward(x) + ' Taler</span>');
  if (!x.done && !later) { const bi = bonInfo(); if (bi.b && !bi.paid && !bi.off) m.push('<span class="bonm">+' + talK(bi.b) + ' Serienbonus</span>'); }
  if (x.pp) m.push('<span>' + x.pp + '× verschoben</span>');
  const bt = (act, l, c, dis) => '<button type="button" class="btn' + (c ? ' ' + c : '') + '" data-act="' + act + '" data-id="' + x.id + '"' + (dis ? ' disabled' : '') + '>' + l + '</button>', lk = (act, l) => '<button type="button" class="link" data-act="' + act + '" data-id="' + x.id + '">' + l + '</button>';
  const acts = x.done ? bt('undone', 'Wieder öffnen') : later ? bt('pull', 'Auf heute holen', 'pri') : (run ? bt('end', 'Einheit beenden', 'pri') : bt('start', S.set.unit + ' Min starten', 'pri', !!sw)) + bt('done', 'Erledigt') + bt('pp', 'Verschieben');
  const so = x.done ? null : stOpen(x);
  const note = split && !x.done ? 'Diese Aufgabe hat zwei Teile. Änderungen an Start, Fenster oder Dauer planen sie wieder am Stück.' : it && it.at != null && !x.done && atNote(p, x.id, k) || (it && !x.done && (it.parts.length > vis.length || it.z > p.z) ? (vis.length ? 'Passt nicht mehr ganz ins Fenster.' : 'Passt nicht mehr ins Fenster.') : '');
  return '<div class="qtop"><h2 id="dlg-h">' + esc(x.title) + '</h2>' + qxBtn + '</div><div class="tqi" id="tq-m">' + (m.length ? '<p class="tqm">' + m.join('') + '</p>' : '') + (so ? '<p class="tqs"><b>' + (stN(x) ? 'Nächster Schritt:' : 'Erster Schritt:') + '</b> ' + esc(so.t) + '</p>' : '') + '</div>' +
    '<div class="tqa">' + acts + '</div><div class="tqi" id="tq-n">' + (sw || note ? '<p class="qnote' + (note ? ' hotn' : '') + '">' + esc([note, sw].filter(Boolean).join(' ')) + '</p>' : '') + '</div>' +
    (x.done ? '' : '<div class="q3 tqf"><div class="qw"><label for="t-win">Arbeitsfenster</label><select id="t-win">' + qwOpts(x.win) + '</select></div><div class="qa">' + atFld('t-at', atOf(x, k), 'tq-n') + '</div><div class="qd"><label for="t-dur">Dauer</label>' + durFld('t-dur', x.dur, true) + '</div></div>') +
    '<p class="qacts qlinks">' + (x.done ? '' : (run || S.timer ? '' : lk('sl', 'Hilfe zum Loslegen')) + lk('edit', 'Bearbeiten')) + lk('goto', 'In der Liste zeigen') + lk('del', 'Löschen') + '</p>';
}
function taskOpen(id) {
  const x = S.tasks.find(t => t.id === id); if (!x) return;
  ui.tq = id; popOpen(taskHtml(x));
  const f = document.querySelector('#dlg .tqa button:not(:disabled)') || document.querySelector('#dlg button'); if (f) f.focus({preventScroll: true});
}
function taskField(t) {
  const x = S.tasks.find(k => k.id === ui.tq); if (!x) return;
  if (t.id === 't-at') {
    // beim Tippen bleibt das Feld stehen, nur Zeile, Hinweis und Fenster ziehen nach. Halb getippt ändert nichts
    atTgl(t); if (t.validity.badInput) return;
    const k = dkey(), v = t.value.slice(0, 5), w = calT(v) ? winFor(v, k) : null, n = atBad(v, k);
    if (n) { g$('tq-n').innerHTML = '<p class="qnote hotn">' + esc(n) + '</p>'; popPlace(); return; }
    const a = w ? atStd(v, w) : undefined; if (a !== x.at || (w && w.i !== x.win)) { if (w) { x.win = w.i; x.at = a; } else {delete x.at; if (x.win===FLEX_WIN) delete x.win;} save(); render(); }
    const h = document.createElement('div'); h.innerHTML = taskHtml(x); ['tq-m', 'tq-n'].forEach(i => { g$(i).innerHTML = h.querySelector('#' + i).innerHTML; }); g$('t-win').value = x.win == null ? '' : String(x.win); popPlace(); return;
  }
  if (t.id === 't-win') { if (t.value === '') { delete x.win; delete x.at; } else { x.win = +t.value; if (!atOf(x, dkey())) delete x.at; } } else if (+t.value) x.dur = +t.value; else delete x.dur;
  save(); render(); g$('dlg').innerHTML = taskHtml(x); popPlace(true);
  const f = g$(t.id === 't-dur' ? 't-dur-b' : t.id); if (f) f.focus({preventScroll: true});
}

// Ziehen mit der Maus: Wo du die Aufgabe loslässt, startet sie, in Viertelstunden. Auf dem Handy und per Tastatur geht das über das kleine Fenster.
function moveTo(x, w, s) {
  const o = [x.win, x.at], k = dkey(), booking=barBooking(x,k), wk = tMin(S.set.wake), a = atStd(hm(s + wk), winAt(w, k)); if (x.win === w && x.at === a) { renderHead(); return; }
  x.win = w; x.at = a; ui.qNew = x.id; save(); render(); qShow();
  const p = dayPlan(k).find(q => q.w.i === w), it = p.items.find(i => i.x === x), n = atNote(p, x.id, k);
  toast('„' + x.title + '“ ' + (it.a < p.z ? 'startet jetzt um ' + hm(it.a + wk) : 'liegt jetzt in ' + winLab(w)) + '.' + (n ? ' ' + n.replace(/ Diese Aufgabe startet deshalb um [\d:]+\.$/, '') : '') + (p.used > p.cap ? ' Das Fenster ist damit um ' + dur(p.used - p.cap) + ' überplant.' : ''), 'Rückgängig', () => { if (!S.tasks.includes(x)) return; if (o[0] == null) delete x.win; else x.win = o[0]; if (o[1]) x.at = o[1]; else delete x.at; if (booking && !barBooking(x,k)) (day(k).bookings??=[]).push(booking); save(); render(); });
}
function dragStop() {
  const d = drag; drag = null; if (!d || !d.on) return null;
  dragEnd = true; d.g.remove(); document.body.classList.remove('dragging');
  return d;
}
function dragMove(e) {
  if (!drag) return;
  if (!drag.on) {
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
    drag.on = true; document.body.classList.add('dragging');
    const g = drag.g = document.createElement('div'); g.className = 'dragc'; g.setAttribute('aria-hidden', 'true'); g.style.setProperty('--pc', pcol(projOf(drag.x)));
    g.innerHTML = '<b></b><small></small>'; g.querySelector('b').textContent = drag.x.title; document.body.appendChild(g); drag.w = undefined;
  }
  const r = g$('track').getBoundingClientRect(); let w = null;
  if (e.clientY > r.top - 40 && e.clientY < r.bottom + 40) document.querySelectorAll('#track .seg.work').forEach(s => { const q = s.getBoundingClientRect(); if (e.clientX >= q.left && e.clientX <= q.right) w = +s.dataset.w; });
  // Startzeit ist der linke Rand des Kastens, auf Viertelstunden gerundet. In seinem eigenen Fenster gilt sie erst nach einem deutlichen Stück
  const wk = tMin(S.set.wake), k = dkey(); let v = null;
  if (w != null && (w !== drag.from || Math.abs(e.clientX - drag.sx) >= 10)) { const W = winAt(w, k), a = rel(tMin(W.s)); v = Math.max(a, Math.min(Math.ceil((winEnd(W) + wk) / 15) * 15 - wk - 15, Math.round(((e.clientX - drag.gx - r.left) / r.width * laneGeo().span + wk) / 15) * 15 - wk)); }
  if (w !== drag.w || v !== drag.s) { drag.w = w; drag.s = v; drag.g.querySelector('small').textContent = w == null ? 'Zieh sie in ein Arbeitsfenster' : v == null ? 'Zieh sie an die Uhrzeit, zu der du startest' : 'Start um ' + hm(v + wk); renderHead(); }
  const gw = drag.g.offsetWidth; drag.g.style.transform = 'translate(' + Math.max(8, Math.min(document.documentElement.clientWidth - gw - 8, e.clientX + 14)) + 'px,' + (e.clientY + 16) + 'px)';
}
function dragDrop() {
  const d = dragStop(); if (!d) return;
  if (d.w != null && d.s != null && S.tasks.includes(d.x)) moveTo(d.x, d.w, d.s); else renderHead();
}

// Tag im Zeitstrahl wechseln: Pfeile links und rechts vom Namen des Tages
function setDay(k) {
  const t = today(), mx = addD(t, DKMAX), mn = dkMin(); k = k > mx ? mx : k < mn ? mn : k; ui.dk = k === t ? '' : k; ui.trAll = false; dsKey = ''; dayOpen();
  renderHead();
}
// Abends im Zeitstrahl geplant: Ab drei Aufgaben für den Tag ist der Schritt im Abendritual erledigt
function ritNoted(k) { const m = mode(); if (k > today() && (m === 'shutdown' || m === 'sleep' || eveSoon()) && dkOpen(k).length >= 3) { day().noted = true; ui.hrit = null; } }
// eine Aufgabe anlegen, über „Eintragen“ und das Plus im Zeitstrahl, für heute oder den gewählten Tag
function planTask(o) {
  const t0 = today(), pl = okD(o.plan) && o.plan > t0 ? o.plan : t0, x = {id: uid(), title: o.title, proj: o.proj || '', dl: o.dl || '', bor: o.bor == null ? 3 : o.bor, when: o.when || '', then: o.then || '', why: '', steps: [], pp: 0, ppLog: [], plan: pl, done: false, doneAt: null, created: t0};
  x.then = x.then.slice(0, 200); thenSync(x);
  if (REPN[o.rep]) x.rep = {k: o.rep, a: pl, on: pl};
  if (o.dur) x.dur = o.dur;
  if (o.win != null && winAt(o.win,pl) && (o.win!==FLEX_WIN || calT(o.at))) x.win = o.win;
  if (x.win != null && calT(o.at)) { const w = winAt(x.win, pl); x.at = atStd(o.at, w); if (atRel(x, w) == null) delete x.at; }
  S.tasks.push(x); S.lastProj = x.proj; ritNoted(pl);
  return x;
}
function planMsg(x) {
  const k = x.plan > today() ? x.plan : today();
  let msg = 'Aufgabe ' + (k === today() ? '' : qFor(k) + ' ') + 'geplant.';
  if (x.win === FLEX_WIN) msg += atNow(x,k) ? ' Sie startet um '+atNow(x,k)+' Uhr.' : ' Prüfe die Uhrzeit im Kalenderraster.';
  else if (x.win != null) { const p = dayPlan(k).find(q => q.w.i === x.win), it = p && p.items.find(i => i.x === x); msg += it && it.at != null && it.a < p.z ? ' Sie startet um ' + hm(it.a + tMin(S.set.wake)) + ' in ' + winLab(x.win) + '.' : ' Sie steht oben im Zeitstrahl in ' + winLab(x.win) + '.'; if (p && p.used > p.cap) msg += ' Das Fenster ist damit um ' + dur(p.used - p.cap) + ' überplant' + (p.cap < p.z - p.a ? ', Termine eingerechnet.' : '.'); }
  if (x.rep) msg += ' Sie wiederholt sich ' + repTxt(x.rep.k, x.rep.a) + '.';
  return msg;
}
function openEdit(id) {
  const x = S.tasks.find(t => t.id === id); if (!x) return;
  ui.ek = x.done && okD(x.doneAt) ? x.doneAt : x.plan > today() ? x.plan : today();
  dlg('<h2 id="dlg-h">Aufgabe bearbeiten</h2><div><label for="e-title">Titel</label><input id="e-title" value="' + esc(x.title) + '"></div>' +
  '<div><label for="e-proj">Projekt</label><input id="e-proj" list="e-projs" value="' + esc(projOf(x)) + '" placeholder="z. B. Klausur Wirtschaftspolitik"><datalist id="e-projs">' + projects().map(q => '<option value="' + esc(q) + '">').join('') + '</datalist></div>' +
  '<div><label for="e-dl">Frist</label><input type="date" id="e-dl" value="' + esc(x.dl) + '"></div>' +
  '<div><label for="e-dur">Dauer insgesamt</label>' + durFld('e-dur', x.dur) + '</div>' +
  '<div class="q2 qew"><div><label for="e-win">Arbeitsfenster</label><select id="e-win">' + winOpts(x.win, x.id, ui.ek) + '</select></div><div>' + atFld('e-at', atOf(x, ui.ek)) + '</div></div>' +
  '<div><label for="e-bor">Langeweile <output id="e-bo">' + x.bor + '</output>/7</label><input type="range" id="e-bor" min="0" max="7" value="' + x.bor + '"' + rgV(x.bor, 7) + '></div>' +
  '<div><label for="e-rep">Wiederholen</label><select id="e-rep">' + repOpts(x.rep ? x.rep.k : '', x.rep ? x.rep.a : x.plan) + '</select></div>' +
  '<div><label for="e-when">In welchem Moment? (wann und wo)</label><input id="e-when" list="e-whl" value="' + esc(x.when) + '" placeholder="z. B. 9:00 in der Bibliothek">' + whenList('e-whl') + '</div>' +
  '<div><label for="e-then">Womit fängst du genau an?</label><input id="e-then" list="e-thl" maxlength="200" value="' + esc(x.then) + '" placeholder="erster kleiner Schritt">' + thenList('e-thl') + '</div>' +
  '<div class="dacts"><button type="button" class="btn pri" data-act="esave" data-id="' + id + '">Speichern</button><button type="button" class="btn ghost" data-act="close">Abbrechen</button></div>');
}
// keep: Angaben, die schon im Fenster standen, bevor die Übung begann
function openPP(id, keep) {
  const x = S.tasks.find(t => t.id === id); if (!x) return;
  const dl = dlInfo(x.dl), tom = addD(today(), 1);
  let facts = '';
  if (x.pp) facts += 'Schon ' + x.pp + '× verschoben. Das passiert vielen, sei nicht zu streng mit dir. ';
  if (dl && dl.wd != null) facts += 'Bis zur Frist bleiben ' + dl.wd + ' Arbeitstag' + (dl.wd === 1 ? '' : 'e') + '.';
  dlg('<h2 id="dlg-h">Wird es morgen wirklich leichter?</h2><p>Aufgaben wirken später weniger anstrengend, aber kaum weniger lohnend. Dieser Denkfehler lässt uns Tag für Tag verschieben.</p>' +
  '<details class="whyx"><summary class="disc">Warum diese Fragen?</summary>' + whyInline('w-pp') + whyInline('w-counter') + '</details>' +
  (facts ? '<p class="facts">' + facts + '</p>' : '') +
  (x.pp >= 2 ? '<p class="warnbox">Mehrfach verschoben: Zerleg die Aufgabe in kleinere Schritte oder pass das Ziel an. Ein angepasstes Ziel ist kein Scheitern.</p>' : '') +
  '<fieldset class="reasons"><legend>Warum willst du verschieben?</legend>' + REASONS.map(r => '<label><input type="radio" name="rs" value="' + r.id + '"> ' + esc(r.t) + '</label>').join('') + '</fieldset>' +
  '<div class="counter" id="counter" data-id="' + id + '" hidden></div>' +
  '<div class="newplan"><h3>Neuer konkreter Plan</h3><label for="pp-date">Neuer Tag</label><input type="date" id="pp-date" value="' + calFreeDay(tom) + '" min="' + tom + '">' +
  '<label for="pp-when">In welchem Moment? (wann und wo)</label><input id="pp-when" value="' + esc(x.when) + '" placeholder="z. B. morgen 9:00 in der Bibliothek">' +
  '<label for="pp-then">Womit fängst du dann genau an?</label><input id="pp-then" list="pp-thl" maxlength="200" autocomplete="off" placeholder="erster kleiner Schritt">' + thenList('pp-thl') + '</div>' +
  '<div class="dacts"><button type="button" class="btn pri" data-act="ppnow" data-id="' + id + '">Doch jetzt anfangen</button><button type="button" class="btn" id="ppok" data-act="ppok" data-id="' + id + '" disabled>Mit neuem Plan verschieben</button><button type="button" class="btn ghost" data-act="close">Abbrechen</button></div>');
  if (!keep) return;
  const r = document.querySelector('#dlg input[name=rs][value="' + keep.r + '"]'); if (r) { r.checked = true; ppAns(keep.r); r.focus({preventScroll: true}); }
  if (okD(keep.d)) g$('pp-date').value = keep.d; g$('pp-when').value = keep.w; g$('pp-then').value = keep.t; ppValidate();
}
function ppValidate() {
  const ok = document.getElementById('ppok'); if (!ok) return;
  const r = document.querySelector('#dlg input[name=rs]:checked'), th = document.getElementById('pp-then'), dt = document.getElementById('pp-date');
  ok.disabled = !(r && th && th.value.trim() && dt && dt.value);
}
