// --- Pause nach jeder Einheit: S.brk ts Beginn, m Minuten, id Aufgabe, rw Belohnung, o 1: das Ende ist schon gemeldet.
// Ein Viertel der gelernten Zeit, drei bis fünfzehn Minuten. Sie startet von selbst und lässt sich immer beenden.
const BRKT = ['Steh auf und hol dir ein Glas Wasser.', 'Mach das Fenster auf und atme ein paar Mal tief durch.', 'Streck dich und schau in die Ferne.', 'Geh ein paar Schritte, am besten an die frische Luft.', 'Räum kurz deinen Schreibtisch frei.'];
const brkLen = min => Math.max(3, Math.min(15, Math.round(min / 4)));
const brkLeft = () => (S.brk ? S.brk.m * 60 - (Date.now() - S.brk.ts) / 1000 : 0);
function taskUnit(x,measured) {
  const unit=+S.set.unit||20;
  if (!x?.dur) return unit;
  const left=taskTimeLeft(x,measured);
  return left>0?Math.min(unit,left):unit;
}
const tmU = () => (S.timer && S.timer.m) || +S.set.unit || 20;
// Länger geplante Aufgaben: Der Ring steht für alles, was von der geplanten Dauer noch offen ist. 0, wenn eine Einheit reicht.
// Die fünf Minuten beim Loslegen bleiben klein, erst danach zählt die ganze Aufgabe.
function tmTotal(sec) {
  const t = S.timer, x = t && S.tasks.find(q => q.id === t.id), unit = +S.set.unit || 20;
  if (!x || !x.dur || (t.m && t.m < unit && sec < t.m * 60)) return 0;
  const left = taskTimeLeft(x);
  return left > unit ? left : 0;
}
// Abschnitt der ersten Einheit im Ring, der Haken sitzt in seiner Mitte
function tmPart(el, part, done, fresh) {
  const g = el.querySelector('.trp'); g.toggleAttribute('hidden', !part);
  if (!part) return;
  const at = p => { const w = p * 2 * Math.PI; return [50 + 45 * Math.cos(w), 50 + 45 * Math.sin(w)].map(v => v.toFixed(2)).join(' '); };
  g.querySelector('.trs').setAttribute('stroke-dasharray', part * 100 + ' 100');
  g.querySelector('.tre').setAttribute('transform', 'translate(' + at(part) + ') rotate(' + part * 360 + ')');
  g.querySelector('.trk').setAttribute('transform', 'translate(' + at(part / 2) + ') rotate(90)');
  g.classList.toggle('ok', done); if (fresh) g.classList.add('neu');
}
function normBrk(o) { const b = o.brk; if (!b || typeof b !== 'object' || !(b.ts > 0) || !(b.m >= 1 && b.m <= 60)) { delete o.brk; return; } o.brk = Object.assign({ts: +b.ts, m: Math.round(b.m), id: String(b.id || '')}, typeof b.rw === 'string' && b.rw.trim() ? {rw: b.rw.slice(0, 80)} : {}, b.o ? {o: 1} : {}); }
// r: was unitStop liefert. Endet das Arbeitsfenster ohnehin gleich, startet keine Pause
function brkStart(r) {
  if (S.set.pause === false || (r.kl && r.min < 10 ? !r.rw : r.min < 10)) return 0;
  const p = phase(), m = r.min < 10 ? 3 : brkLen(r.min), left = !fixedBlocks() ? workLimit()-barNow() : p.k === 'work' ? winEnd(p.w) - rel(nowMin()) : extraActive() ? day().extraUntil - nowMin() : 0;
  if (left < m + 5) return 0;
  S.brk = Object.assign({ts: Date.now(), m, id: r.id}, r.rw ? {rw: r.rw} : {});
  if (S.set.gong) tonInit();
  return m;
}
function brkTidy() { if (S.brk && (S.timer || brkLeft() < -1800 || (brkLeft() <= 0 && !canStart()))) { delete S.brk; return true; } return false; }
// womit es danach weitergeht: dieselbe Aufgabe, sonst die nächste offene
function brkNext() { const t = today(), x = S.brk && S.tasks.find(k => k.id === S.brk.id); if (x && !x.done && x.plan <= t) return x; return S.tasks.filter(k => !k.done && k.plan <= t).sort((a, b) => rank(a) - rank(b) || b.bor - a.bor)[0] || null; }
const brkMM = s => { s = Math.max(0, Math.ceil(s)); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
function brkHtml() {
  if (!S.brk || S.timer) return '';
  const l = brkLeft(), over = l <= 0, x = brkNext(), m = S.brk.m, tip = BRKT[Math.floor(S.brk.ts / 6e4) % BRKT.length];
  return '<section class="brkc' + (over ? ' over' : '') + '" id="brk" aria-labelledby="brk-h"><div class="brkr" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><circle class="fg" id="brk-f" cx="50" cy="50" r="44" pathLength="100" style="stroke-dashoffset:' + brkOff(l) + '"/></svg><b id="brk-t">' + (over ? CHECK : brkMM(l)) + '</b></div><div class="brkx"><div class="slh"><p class="kick">' + (over ? 'Pause vorbei' : 'Pause') + '</p>' + whyBtn('w-pause') + '</div>' +
    '<h2 id="brk-h">' + (over ? (x ? 'Bereit für die nächste Einheit?' : 'Für heute ist nichts mehr offen') : m + ' Minuten Pause') + '</h2>' +
    '<p>' + (over ? (x ? 'Weiter geht es mit „' + esc(x.title) + '“.' : 'Genieß den Rest des Tages.') : S.brk.rw ? '<b>Deine Belohnung:</b> ' + esc(S.brk.rw) : tip + ' Das Handy bleibt liegen.') + '</p>' + (!over && x ? '<p class="small mute">Danach: ' + esc(x.title) + '</p>' : '') + '</div>' +
    '<div class="brka">' + (over && x ? '<button type="button" class="btn pri" data-act="start" data-id="' + x.id + '">Weiter mit ' + S.set.unit + ' Min</button>' : '') + '<button type="button" class="btn' + (over ? ' ghost' : '') + '" data-act="brkend">' + (!over ? 'Pause beenden' : x ? 'Für heute reicht es' : 'Schließen') + '</button></div></section>';
}
const brkOff = l => (100 - Math.max(0, Math.min(1, l / (S.brk.m * 60))) * 100).toFixed(2);
function brkEnd() { delete S.brk; save(); render(); const f = document.querySelector('article.task.next .acts .btn:not(:disabled)') || g$('qbtn'); if (f) f.focus({preventScroll: true}); }
function brkTick() {
  if (!S.brk) return;
  const l = brkLeft(), e = g$('brk');
  if (l > 0) { if (e) { g$('brk-t').textContent = brkMM(l); g$('brk-f').style.strokeDashoffset = brkOff(l); } return; }
  if (S.brk.o) return;
  S.brk.o = 1; if (brkTidy()) { save(); if (e) e.remove(); return; }
  save(); if (S.set.gong && auC && auC.state === 'running') gongTon(auC, auC.currentTime + 0.05);
  if (e) { const foc = e.contains(document.activeElement), w = document.createElement('div'); w.innerHTML = brkHtml(); const n = w.firstElementChild; n.setAttribute('role', 'status'); e.replaceWith(n); if (foc) n.querySelector('.btn').focus({preventScroll: true}); }
  else if (view !== 'heute') toast('Deine Pause ist vorbei.', 'Zu Heute', () => { view = 'heute'; S.tab = view; save(); render(); window.scrollTo(0, 0); });
}
// weicher Gong aus vier Teiltönen
function gongTon(ac, t) {
  [[392, 0.34, 3.2], [588, 0.2, 2.6], [784, 0.12, 1.9], [1108, 0.05, 1.2]].forEach(k => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = k[0]; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(k[1], t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + k[2]); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + k[2] + 0.05); });
}
// Titel des Browser-Tabs: Rest der Pause oder der Moment für den nächsten Plan
function titSync() {
  const j = S.brk ? null : ui.jt, t = S.brk ? (brkLeft() > 0 ? 'Pause ' + brkMM(brkLeft()) : 'Pause vorbei') + ' · PlayDo' : j && j !== 'v' ? 'Jetzt anfangen · PlayDo' : 'PlayDo';
  if (document.title !== t) document.title = t;
}

// --- Neustart nach einem verpassten Tag: 20 Taler Comeback-Bonus und ein kleines neues Ziel, drei Tage am Stück für 15 Taler.
// Beides höchstens einmal in sieben Tagen. S.stk.cb: d Tag des letzten Comeback-Bonus, g Tag, an dem das kleine Ziel zuletzt bezahlt wurde, x ausgeblendet am
const CBP = 20, CBG = 15, CBN = 3, CBD = 7;
const normCb = c => { c = c && typeof c === 'object' ? c : {}; const o = {}; for (const k of ['d', 'g', 'x']) o[k] = okD(c[k]) ? c[k] : ''; return o; };
const cbHad = k => Object.keys(S.days).some(d => okD(d) && d < k && lday(d));
// erster Lerntag der laufenden Serie
function runFrom() { const t = today(); let k = lday(t) ? t : addD(t, -1), f = ''; for (let i = 0; i < 4000; i++) { if (lday(k)) f = k; else if (!frozen(k) && !calOffS(k)) break; k = addD(k, -1); } return f; }
// n Tage der Serie, on heute gelernt, re nach einer Lücke neu begonnen, pay und goal: was es an Talern gibt
function cbInfo() {
  const t = today(), n = streak(), c = S.stk.cb, wk = addD(t, -CBD);
  return {n, on: lday(t), re: n < CBN + 1 && cbHad(n ? runFrom() : t), pay: !n && !(c.d > wk), goal: !(c.g > wk)};
}
function payBack() {
  const t = today(); if (!lday(t)) return null;
  const i = cbInfo(), c = S.stk.cb; if (!i.re) return null;
  if (i.n === 1 && !(c.d > addD(t, -CBD))) { c.d = t; earn(CBP, 'Comeback-Bonus'); return {k: 'c', c: CBP}; }
  if (i.n === CBN && i.goal) { c.g = t; earn(CBG, 'Neues Ziel: ' + CBN + ' Tage am Stück'); return {k: 'g', c: CBG}; }
  return null;
}
const cbSay = c => (c.k === 'c' ? 'Comeback-Bonus: +' : 'Kleines Ziel geschafft, ' + CBN + ' Tage am Stück: +') + c.c + ' Taler.';
const cbDots = n => '<span class="cbdots" aria-hidden="true">' + [...Array(CBN)].map((_, i) => '<i' + (i < n ? ' class="on"' : '') + '>' + (i < n ? FLAME : '') + '</i>').join('') + '</span>';
function cbTxt(i) {
  const thr = Math.max(1, stkThr() - timerMins(S.days[today()]));
  return !i.n ? 'Ein verpasster Tag macht nichts kaputt. Lern heute ' + dur(thr) + ' mit dem Timer' + (i.pay ? ', dann gibt es ' + CBP + ' Taler Comeback-Bonus.' : ', dann läuft deine Serie wieder.') + ' Dein neues Ziel: ' + CBN + ' Tage am Stück' + (i.goal ? ', das bringt noch einmal ' + CBG + ' Taler.' : '.')
    : 'Tag ' + (i.n + 1) + ' von ' + CBN + ': Lern heute ' + dur(thr) + ' mit dem Timer.' + (i.goal ? ' Nach ' + CBN + ' Tagen gibt es ' + CBG + ' Taler.' : '');
}
function cbBar() {
  const t = today(), m = mode(), i = cbInfo(); if (!i.re || i.on || i.n >= CBN || S.timer || S.stk.cb.x === t || calOffS(t) || !['morning', 'work', 'pause'].includes(m)) return '';
  return '<section class="cbbar" aria-labelledby="cb-h">' + cbDots(i.n) + '<div><h2 id="cb-h">' + (i.n ? 'Dein neues Ziel: ' + CBN + ' Tage am Stück' : 'Schön, dass du wieder da bist') + '</h2><p>' + cbTxt(i) + '</p></div>' + whyBtn('w-neustart') + '<button type="button" class="qx" data-act="cbhide" aria-label="Für heute ausblenden" title="Für heute ausblenden">' + XICO + '</button></section>';
}
// Abschnitt im Fenster der Lernserie
function cbSec() {
  const i = cbInfo(); if (!i.re || i.n > CBN || (i.n === CBN && !i.on)) return '';
  const done = i.n === CBN;
  return '<section class="stksec"><h3>' + (done ? 'Kleines Ziel geschafft' : 'Dein neues Ziel: ' + CBN + ' Tage am Stück') + '</h3><div class="cbrow">' + cbDots(i.n) + '<p class="small">' + (done ? CBN + ' Tage am Stück nach einem Neustart. Stark!' : i.on ? 'Tag ' + i.n + ' von ' + CBN + ' ist geschafft. Morgen geht es weiter.' : cbTxt(i)) + '</p></div>' + whyBtn('w-neustart', 'Warum ein kleines Ziel?') + '</section>';
}
// jede Sekunde
function helfTick() { brkTick(); titSync(); }
function timerHtml() {
  if (!S.timer) return '';
  const x = S.tasks.find(t => t.id === S.timer.id);
  const kz = S.timer.m && S.timer.m < S.set.unit && (!x?.dur || taskTimeLeft(x)>S.timer.m);
  return '<div class="timer" id="timer" role="group" aria-label="Laufende Einheit" aria-live="off"><div class="tin"><div class="tring"><svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle class="trb" cx="50" cy="50" r="45"/><circle class="trf" cx="50" cy="50" r="45" pathLength="100"/><g class="trp" hidden><circle class="trs" cx="50" cy="50" r="45" pathLength="100"/><path class="tre" d="M-4 0H4"/><g class="trk"><g><circle r="8"/><path d="m-3.7 .2 2.6 2.7 4.9-5.5"/></g></g></g></svg><div class="tnum"><div class="clock">00:00</div><small class="tof" hidden></small></div></div>' +
    '<div class="tinfo"><p class="tkick"><i></i><span>Einheit läuft</span></p><p class="tt">' + esc(x ? x.title : 'Einheit') + '</p><p class="tmsg"></p></div>' +
    '<div class="tacts">' + (kz ? '<button type="button" class="btn pri" data-act="slon" hidden>Weiter bis ' + S.set.unit + ' Min</button>' : '') + '<button type="button" class="btn" data-act="end">Einheit beenden</button></div>' +
    '<p class="tfx"><button type="button" class="link" data-act="focus">' + (ui.focusOff ? 'Nur diese Aufgabe zeigen' : 'Alle Aufgaben zeigen') + '</button>' + (kz ? whyBtn('w-loslegen', 'Warum ' + S.timer.m + ' Minuten?') : whyBtn('w-start20', 'Warum 20 Minuten?')) + '</p></div></div>' + whLine();
}
function lockHtml(m, d) {
  const cb = calNowB();
  if (cb && (!fixedBlocks() || m !== 'shutdown' && m !== 'sleep')) return '<div class="lock calk"><p>' + (cb[2].s ? 'Gerade läuft dein Termin ' + esc(calQ(cb[2])) + ' bis ' + cb[2].e + '. Bis dahin ist Starten gesperrt, Planen geht immer.' : 'Heute ist ganztägig ' + esc(calQ(cb[2])) + ' eingetragen. Starten ist heute gesperrt, Planen geht immer.') + '</p><button type="button" class="btn" data-v="kal">Zum Kalender</button></div>';
  const s = S.set, ws = wins(), list = ws.map(w => w.s + ' bis ' + w.e);
  const lst = list.length > 1 ? list.slice(0, -1).join(', ') + ' und ' + list[list.length - 1] : list[0];
  const txt = !ws.length?'Heute ist ein freier Tag. Du kannst im Kalenderraster ein Arbeitsfenster wiederherstellen.':(m === 'shutdown' || m === 'sleep') ? 'Jetzt ist Abschaltzeit. Gearbeitet wird erst morgen wieder, Planen geht immer.' : 'Außerhalb ' + (ws.length > 1 ? 'deiner Arbeitsfenster' : 'deines Arbeitsfensters') + ' (' + lst + ') ist Starten gesperrt. Planen geht immer.';
  let side = '';
  if (['morning', 'pause', 'free'].includes(m)) {
    if (prodReached(d) && !d.extraUsed) side = '<button type="button" class="btn" data-act="extra">' + s.extra + ' Min Zusatzzeit freischalten</button>';
    else side = '<span class="hint">' + (d.extraUsed ? 'Zusatzzeit für heute schon genutzt.' : d.prod > 0 ? 'Zusatzzeit gibt es, sobald du die geplante Zeit von ' + dur(d.prod) + ' geschafft hast.' : 'Zusatzzeit gibt es, sobald du eine produktive Zeit festgelegt und geschafft hast.') + '</span>';
  }
  return '<div class="lock"><p>' + txt + '</p>' + side + '</div>';
}
function card(x, kind, slot) {
  const t = today(), dl = dlInfo(x.dl), cs = canStart(), later = x.plan > t, slim = kind !== 'next';
  const boring = x.bor >= 5, run = !!(S.timer && S.timer.id === x.id), lm = taskMins()[x.id] || 0, hasW = x.win != null && !!winAt(x.win,x.plan>today()?x.plan:today());
  const wd = dl && dl.wd != null && dl.diff > 0 ? dl.wd + ' Arbeitstag' + (dl.wd === 1 ? '' : 'e') : '';
  const hm = !slim && !run && hoOn(), linked = hm && dkey()===t && barGoal()?.x===x; let hd = '';
  const timing=slot?' · '+gridRange(slot.a,slot.z):x.dur?' · '+dur(portionDuration(x)):'';
  const heading=run?'Gerade dran':(linked?'Aufgabe zum Ziel':'Dein nächster Schritt')+(hoOn()?timing+(dl?.cls==='hot'?' · <span class="hot">'+dl.cat+'</span>':''):'');
  let h = '<article class="task ' + (slim ? 'slim' : linked ? 'next goal-task' : 'next') + (hm?' dg-next':'') + '" data-id="' + x.id + '">' + (slim ? '' : '<p class="kick">'+heading+'</p>') + '<h3>' + esc(x.title) + '</h3>';

  if (slim) {
    if (hoOn()) h = h.replace('<h3>', () => hoRow(x, dl, lm, later) + '<h3>').replace('class="task slim"', 'class="task slim' + (ui.tauf === x.id ? ' auf' : '') + '"');
    const mp = [];
    if (dl) mp.push('<span class="due ' + dl.cls + '" title="Frist am ' + dLabel(x.dl) + '">' + dl.cat + (wd ? ', ' + wd : '') + '</span>');
    if (x.dur) mp.push('<span class="durm">' + (lm > 0 ? dur(lm) + ' von ' + dur(x.dur) : dur(x.dur)) + '</span>');
    if (hasW) mp.push('<span class="winm">' + winChip(x) + '</span>');
    if (later) mp.push('<span>geplant für ' + dLabel(x.plan) + (calOff(x.plan) ? ', dann ganztägiger Termin' : '') + '</span>');
    if (x.rep) mp.push('<span class="repm" title="Wiederkehrende Aufgabe">' + REPI + repTxt(x.rep.k, x.rep.a) + '</span>');
    if (x.pp) mp.push('<span class="ppn">' + x.pp + '× verschoben</span>');
    if (boring) mp.push('<span>Langeweile ' + x.bor + '/7</span>');
    if (dl && dl.ms) mp.push('<span>Meilenstein bis ' + dl.ms + '</span>');
    if (mp.length) h += '<p class="meta">' + mp.join('') + '</p>';
  } else {
    if (hm) { hd = h; h = ''; }
    h += '<div class="chips">';
    if (projOf(x)) h += '<span class="chip proj" style="--pc:' + pcol(projOf(x)) + '">' + esc(projOf(x)) + '</span>';
    if (dl) h += '<span class="chip ' + dl.cls + '">' + dl.cat + (wd ? ', noch ' + wd : '') + '</span>';
    if (x.dur) h += '<span class="chip dur" title="Geplante Aufgabenzeit">' + CLOCK + dur(x.dur) + '</span>';
    if (hasW) h += '<span class="chip win" title="Geplanter Start">' + winChip(x) + '</span>';
    h += '<span class="chip' + (boring ? ' warm' : '') + '">Langeweile ' + x.bor + '/7</span>';
    if (x.pp) h += '<span class="chip hot">' + x.pp + '× verschoben</span>';
    if (x.rep) h += '<span class="chip rep" title="Wiederkehrende Aufgabe">' + REPI + repTxt(x.rep.k, x.rep.a) + '</span>';
    if (!x.paid && reward(x)) h += '<span class="chip taler" title="' + (x.dur ? '10 Taler je 20 Minuten Aufgabenzeit' + (onTime(x) ? ', 5 mehr für die Frist' : '') : 'Taler für dein Grundstück') + '">' + COIN + (x.unitPaid?'noch ':'+') + reward(x) + ' Taler</span>';
    h += bonChip() + '</div>';
    if (x.dur && lm > 0) h += '<div class="tprog"><div class="dybar' + (lm >= x.dur ? ' ok' : '') + '" role="progressbar" aria-label="Aufgabenzeit" aria-valuemin="0" aria-valuemax="' + x.dur + '" aria-valuenow="' + Math.min(lm, x.dur) + '" aria-valuetext="' + dur(lm) + ' von ' + dur(x.dur) + '"><i style="width:' + Math.min(100, Math.round(lm / x.dur * 100)) + '%"></i></div><p class="small mute">' + dur(lm) + ' von ' + dur(x.dur) + ' gelernt' + (lm >= x.dur ? ', geplante Zeit erreicht' : '') + '</p></div>';
    else if (lm > 0) h += '<p class="small mute tprog">Bisher ' + dur(lm) + ' gelernt.</p>';
  }
  // Plan als strenger Satz. Fehlt der erste Schritt, fragt die große Karte danach
  const wb = slim ? '' : ' ' + whyBtn('w-plan'), then = thenOf(x), sit = wennS(x), slb = slim ? '' : slBar(x), ask = !slim && !slb && !then && !stOpen(x), so = hm && stOpen(x), st1 = so ? so.t : then;
  if (hm) { const c = h; h = hd + (st1 && !slb && !linked ? '<p class="hst">' + esc(st1) + '</p>' : ''); hd = c; }
  h += slb; const h1 = h.length;
  if (then && sit) h += '<p class="plan">' + planSatz(x) + (slim ? '' : (x.wr || run ? '' : ' <button type="button" class="link plk" data-act="wr">Einmal wiederholen</button>') + wb) + '</p>';
  else if (then) h += slim ? '<p class="plan"><b>Erster Schritt:</b> ' + esc(then) + '</p>' : run ? '' : '<p class="plan">Dein erster Schritt steht. <button type="button" class="link plk" data-act="edit">Wann und wo fängst du an?</button>' + wb + '</p>';
  else if (sit) h += '<p class="plan">' + planSatz(x) + (ask ? '' : wb) + '</p>';
  else if (!ask) h += '<p class="plan none">Noch kein Wenn-dann-Plan. <button type="button" class="link" data-act="edit">Jetzt festlegen</button>' + wb + '</p>';
  if (hm) { hd += h.slice(h1); h = h.slice(0, h1); }
  if (ask) h += '<div class="thq"><div class="thqh"><label for="th-' + x.id + '">Womit fängst du genau an?</label>' + whyBtn('w-anfang') + '</div><div class="stepadd"><input id="th-' + x.id + '" list="thl-' + x.id + '" maxlength="200" autocomplete="off" placeholder="z. B. Folien öffnen und Seite 1 lesen">' + thenList('thl-' + x.id) + '<button type="button" class="btn" data-act="thenset">Festlegen</button></div><p class="qhint" id="thh-' + x.id + '" aria-live="polite"></p></div>';
  if (hm && ask) { hd=h.slice(h1)+hd; h=h.slice(0,h1); }
  const h2 = h.length;
  if (!slim && dl && dl.ms) h += '<p class="ms">Wirkt weit weg? Setz dir einen Meilenstein bis ' + dl.ms + '.</p>';
  let bor = '';
  if (!later && (boring || (slim ? x.steps.some(st => !st.f) : x.steps.length || (!ask && run && focusOn())))) {
    bor = stBox(x, slim, run, boring, ask);
    if (slim) bor = '<details class="borx"' + (borOpen.has(x.id) ? ' open' : '') + '><summary class="disc">' + (boring ? 'Wofür brauche ich das?' : 'Kleine Schritte') + (x.steps.length ? ' <span class="mute">' + stN(x) + ' von ' + x.steps.length + ' Schritten erledigt</span>' : '') + '</summary>' + bor + '</details>';
  }
  if (!slim) h += bor;
  if (hm) { hd += h.slice(h2); h = h.slice(0, h2); }
  const mi = (act, label, cls) => '<button type="button"' + (cls ? ' class="' + cls + '"' : '') + ' data-act="' + act + '">' + label + '</button>';
  const menu = items => '<details class="menu"><summary class="btn ghost" title="Weitere Aktionen">Mehr</summary><div class="mlist">' + items + '</div></details>';
  h += portionProgress(x) + '<div class="acts">';
  if (later) h += '<button type="button" class="btn" data-act="pull">Auf heute holen</button>' + menu(mi('edit', 'Bearbeiten') + mi('del', 'Löschen', 'dang'));
  else {
    h += '<button type="button" class="btn' + (slim ? '' : ' pri') + '" data-act="start"' + (S.timer?' disabled':!cs?' aria-haspopup="dialog"':'') + '>' + (run ? 'Läuft gerade' : slim || !hoOn() ? taskUnit(x,lm) + ' Min starten' : cs || S.timer ? PLAYI + (hm && x.win!=null?'Jetzt starten':taskUnit(x,lm) + ' Min starten') : (hm?'Startzeit prüfen':'Wann kann ich starten?')) + '</button>';
    if (hm) {
      h+='<button type="button" class="btn dg-reschedule" data-act="grid-task" aria-haspopup="dialog" aria-label="Zeit für '+esc(x.title)+' ändern">'+gridIcon('move')+'<span>'+(slot?'Verschieben':'Einplanen')+'</span></button>';
      hd+='<div class="acts">'+mi('sl','Starthilfe','link')+mi('pp','Auf später verschieben','link')+mi('edit','Bearbeiten','link')+mi('del','Löschen','link dang')+'</div>';
      h+='<button type="button" class="btn dg-check" data-act="done" aria-label="'+esc(x.title)+' erledigt" title="Erledigt">'+gridIcon('done')+'</button>';
    } else h += '<button type="button" class="btn" data-act="done">Erledigt</button>' + menu((run ? '' : mi('sl', 'Hilfe zum Loslegen')) + mi('pp', 'Verschieben') + mi('edit', 'Bearbeiten') + mi('del', 'Löschen', 'dang'));
  }
  h += '</div>' + (slim ? bor : '') + (hm ? '<details class="hmo" data-ui="hmo"' + (ui.hmo ? ' open' : '') + '><summary><span>'+(ask?'Erster Schritt und Details':'Einzelheiten')+'</span>' + CHEV + '</summary>' + hd + '</details>' : '') + '</article>';
  return h;
}
