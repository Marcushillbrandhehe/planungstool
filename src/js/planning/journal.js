// Tage aus dem Speicher oder aus einer Datei: nur lesbare Einträge, Uhrzeiten und Minuten geprüft
function normDays(o) {
  const D = o.days && typeof o.days === 'object' && !Array.isArray(o.days) ? o.days : {}, out = {};
  for (const k of Object.keys(D)) {
    const d = D[k]; if (!okDay(k) || !d || typeof d !== 'object' || Array.isArray(d)) continue;
    d.units = (Array.isArray(d.units) ? d.units : []).filter(u => u && typeof u === 'object' && !Array.isArray(u)); d.units.forEach(u => { u.min = u.min > 0 && u.min < 1440 ? +u.min : 0; if (typeof u.start !== 'string') u.start = ''; });
    for (const n of ['plan', 'first', 'phone']) if (d[n] != null && !calT(d[n])) d[n] = null;
    if (d.z !== undefined) { const z = normZ(d.z); if (z) d.z = z; else delete d.z; }
    if (d.gz !== undefined && !calT(d.gz)) delete d.gz;
    if (d.fw !== undefined) { const v = Math.floor(+d.fw); if (v > 0 && v <= FWS) d.fw = v; else delete d.fw; }
    barNormalize(d);
    out[k] = d;
  }
  o.days = out;
}
// Einen früheren Tag mit den Zeiten rechnen, die damals galten. fn darf nichts speichern.
let dayFix = '';
function dayAs(k, fn) {
  const t = today(), z = zOf(k), s = S.set; if (!z || dayFix) return fn();
  const b = [s.wake, s.bed, s.wins, s.offAt, s.unplanned]; dayFix = t; s.wake = z.w; s.bed = z.b; s.offAt = z.offAt; s.unplanned = z.unplanned; s.wins = z.f.map(w => ({s: w[0], e: w[1]}));
  try { return fn(); } finally { [s.wake, s.bed, s.wins, s.offAt, s.unplanned] = b; dayFix = ''; }
}
// Aufgaben eines früheren Tages: aus dem Tagesbild, für Tage ohne Bild aus dem, was heute noch bekannt ist. st: 0 offen, 1 erledigt, 2 verschoben
function dayTasks(k) {
  const by = id => S.tasks.find(x => x.id === id), z = zOf(k);
  if (z) return z.p.map(a => { const x = by(a[0]); return {id: a[0], win: a[1] < 0 ? null : a[1], title: x ? x.title : a[2], proj: x ? projOf(x) : a[3], dur: a[4], st: a[5], done: a[5] === 1, at: a[6], bor: 0, dl: ''}; });
  return S.tasks.filter(x => (x.done ? x.doneAt === k : x.plan === k) || ppOn(x, k)).map(x => { const s = x.done && x.doneAt === k ? 1 : ppOn(x, k) ? 2 : 0; return {id: x.id, win: x.win == null ? null : x.win, title: x.title, proj: projOf(x), dur: x.dur || 0, st: s, done: s === 1, doneTs: x.doneTs, at: x.at, bor: 0, dl: ''}; });
}
const dayMins = k => { const m = {}; ((S.days[k] || {}).units || []).forEach(u => { if (u.id) m[u.id] = (m[u.id] || 0) + (u.min || 0); }); return m; };
// Lerneinheiten des Tages in Minuten ab dem Aufstehen, heute mit der laufenden: a Beginn, z Ende, m Minuten
function dayUnits(k) {
  const out = [];
  ((S.days[k] || {}).units || []).forEach((u, i) => { if (!calT(u.start) || !(u.min > 0)) return; const a = rel(tMin(u.start)); out.push({a, z: a + u.min, m: u.min, id: u.id, u, i}); });
  if (k === today() && S.timer) {
    const m = Math.max(0, (Date.now() - S.timer.ts) / 60000), n = new Date(), now = rel(n.getHours() * 60 + n.getMinutes()) + n.getSeconds() / 60, a = S.set.demo ? rel(tMin(S.timer.start)) : Math.max(0, now - m);
    out.push({a, z: S.set.demo ? a + m : now, m, id: S.timer.id, run: true, i: 'r'});
  }
  return out;
}
const uFind = (id, k) => { const x = S.tasks.find(q => q.id === id); if (x) return [x.title, projOf(x)]; const z = (S.days[k] || {}).z, p = z && z.p.find(a => a[0] === id); return p ? [p[2], p[3]] : null; };
const uName = (u, k) => { const f = uFind(u.id, k); return f ? f[0] : u.u && u.u.t ? String(u.u.t).slice(0, 80) : u.id ? 'Gelöschte Aufgabe' : 'Einheit'; };
const uProj = (u, k) => { const f = uFind(u.id, k); return f ? f[1] : ''; };
const uTime = u => hm(u.a + tMin(S.set.wake)) + (u.run ? ', läuft' : ' bis ' + hm(u.z + tMin(S.set.wake)));
// der erste Tag, an dem etwas eingetragen ist. Weiter zurück geht der Pfeil nicht.
const dyAny = k => { const d = S.days[k]; return !!d && (!!d.first || !!d.phone || +d.prod > 0 || (d.units || []).length > 0 || !!(d.z && d.z.p.length)); };
function dkMin() {
  let m = today();
  for (const k in S.days) if (k < m && okD(k) && dyAny(k)) m = k;
  for (const x of S.tasks) if (x.done && okD(x.doneAt) && x.doneAt < m) m = x.doneAt;
  return m;
}
const dayWord = k => { const t = today(); return k === t ? 'heute' : k === addD(t, 1) ? 'morgen' : k === addD(t, -1) ? 'gestern' : dLabel(k); };
const planOf = k => { const d = S.days[k]; return d && calT(d.plan) ? d.plan : firstStart(k); };
// Das Fähnchen steht fest, sobald die erste Einheit des Tages gelaufen ist
const stFree = k => { const t = today(), d = S.days[k]; return k >= t && !calOff(k) && !(d && d.first) && (k > t || rel(nowMin()) < rel(shutdown()) - 5); };
const ago7 = () => { const t = today(); return [...Array(7)].map((_, i) => prodMins(S.days[addD(t, -1 - i)])).filter(v => v > 0); };

// Alles, was im Zeitstrahl des gezeigten Tages neben Fenstern und Aufgaben steht. pc rechnet Minuten in Prozent um
function dyLane(k, pc, span, sd, bd) {
  const t = today(), d = S.days[k], fut = k > t, old = k < t;
  // Fähnchen
  const f = g$('flag'), p = planOf(k), pr = rel(tMin(p)), first = d && d.first, fr = stFree(k);
  if (!fdrag || !fdrag.on) {
    f.hidden = S.set.unplanned || pr >= span || (calOff(k) && !first) || (old && !d); f.style.left = pc(pr); f.classList.toggle('fix', !fr); g$('flag-t').textContent = 'Start ' + p;
    const lb = 'Geplanter Start ' + p + (fr ? '. Verschieben' : first ? '. Erste Einheit um ' + first : '');
    f.setAttribute('aria-label', lb); f.title = fr ? 'Zieh das Fähnchen an die Uhrzeit, zu der du anfangen willst' : lb;
  }
  // echte Lerneinheiten
  const r = g$('real'), us = dayUnits(k).filter(u => u.a < span), sum = us.reduce((a, u) => a + u.m, 0), n = us.length;
  r.hidden = fut;
  g$('runits').innerHTML = us.map(u => '<i class="tu' + (u.run ? ' run' : '') + '" data-u="' + u.i + '" style="left:' + pc(u.a) + ';width:' + pc(Math.min(u.z, span) - u.a) + ';--pc:' + pcol(uProj(u, k)) + '" title="' + esc(uName(u, k) + ', ' + uTime(u) + ', ' + dur(Math.floor(u.m))) + '"></i>').join('');
  const rl = g$('rl'); rl.textContent = n ? durK(Math.floor(sum)) + ' gelernt' : old ? 'nichts gelernt' : 'noch nichts gelernt'; rl.dataset.a = n ? Math.min(...us.map(u => u.a)) / span : '';
  rl.style.left = pc(n ? Math.max(old ? 0 : rel(nowMin()), ...us.map(u => Math.min(u.z, span))) : old ? rel(tMin(firstStart(k))) : rel(nowMin())); rl.classList.toggle('none', !n);
  r.setAttribute('aria-label', (n ? 'Gelernt: ' + dur(Math.floor(sum)) + ' in ' + n + (n === 1 ? ' Einheit' : ' Einheiten') : 'Noch nichts gelernt') + '. Arbeitstagebuch öffnen');
  // Abschaltzeit: „Handy ist weg“ gleich hier antippen
  const e = g$('ev'), ph = d && calT(d.phone) ? d.phone : ''; let h = '', c = '';
  if (!fut && bd - sd >= 15) {
    if (ph) { c = 'done'; h = '<span class="evt">' + CHECK + '<b>Handy weg</b> <span>um ' + ph + '</span></span>'; }
    else if (old) { c = 'no'; h = '<span class="evt"><span>Handy nicht weggelegt</span></span>'; }
    else {
      const lt = rel(nowMin()) - sd, pay = !(d && (d.phonePaid || d.nt)), n = lt <= 10 ? 15 + (d && d.nb ? 0 : nInfo().b) : 10, ab = 'ab ' + hm(shutdown() - 60);
      c = lt < -60 ? 'wait' : 'go';
      h = '<button type="button" class="evb" data-act="phone"' + (c === 'wait' ? ' disabled' : '') + ' aria-label="Handy ist weg' + (c === 'wait' ? ', ' + ab : pay ? ', gibt ' + talK(n) + ' Nachttaler' : '') + '"><span class="evi">' + kIcon('phone') + '</span><b>Handy ist weg</b>' + (c === 'wait' ? '<span class="evn">' + ab + '</span>' : pay ? '<span class="evn">' + MOON + '+' + talK(n) + '</span>' : '') + '</button>';
    }
  }
  if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; }
  e.className = 'ev ' + c; e.hidden = !h; e.style.left = pc(sd); e.style.width = pc(bd - sd);
}
// Zeile unter dem Zeitstrahl: Start, produktive Zeit und der Weg zu morgen
function dyLine(k) {
  const t = today(), d = S.days[k], fut = k > t, old = k < t, first = d && d.first, pt = d ? +d.prod || 0 : 0, el = k === t && S.timer ? Math.max(0, (Date.now() - S.timer.ts) / 60000) : 0, mins = prodMins(d), sum = mins + el, hit = pt > 0 && mins >= pt;
  const p = planOf(k), late = k === t && !first ? rel(nowMin()) - rel(tMin(p)) : 0, si = first ? startInfo(d) : null;
  g$('dyl').className = 'dybox' + (old ? ' old' : fut ? ' fut' : '');
  const st = g$('dy-st'); st.hidden = (S.set.unplanned || calOff(k)) && !first;
  g$('dy-st-t').innerHTML = first ? 'Start <b>' + esc(first) + '</b> <span class="stc ' + si.stc + '">' + esc(si.st).replace(' (im Puffer)', '<span class="mpl"> (im Puffer)</span>') + '</span>'
    : old ? (d ? 'Nicht gestartet, geplant ' + p : 'Kein Eintrag') : late > S.set.buffer ? 'Start <b>' + p + '</b> <span class="late">noch nicht gestartet</span>' : 'Start <b>' + p + '</b> geplant';
  const b = g$('dy-bar'), pq = v => (pt && !fut ? Math.min(100, v / pt * 100) : 0); b.hidden = old && !pt; b.classList.toggle('leer', !pt); b.classList.toggle('ok', hit && !fut);
  b.children[0].style.width = pq(mins).toFixed(1) + '%'; b.children[1].style.width = Math.min(100 - pq(mins), pq(el)).toFixed(1) + '%';
  g$('dy-pr-t').innerHTML = fut ? (pt ? '<b>' + durK(pt) + '</b> produktive Zeit geplant' : '<span class="dyset">Produktive Zeit festlegen</span>')
    : pt ? '<b>' + hc(Math.floor(sum)) + '</b> von ' + hc(pt) + ' Std' + (hit ? ' <span class="ok">geschafft</span>' : '')
    : old ? (mins ? '<b>' + durK(mins) + '</b> gelernt, kein Ziel' : 'Kein Ziel für die produktive Zeit') : (sum >= 1 ? '<b>' + durK(Math.floor(sum)) + '</b> gelernt ' : '') + '<span class="dyset">' + (sum >= 1 ? 'Ziel festlegen' : 'Produktive Zeit festlegen') + '</span>';
  g$('dy-pr').setAttribute('aria-label', fut || (!pt && !old) ? 'Produktive Zeit ' + dayWord(k) + (pt ? ': ' + dur(pt) + ' geplant' : ' festlegen') : 'Produktive Zeit ' + dayWord(k) + ': ' + dur(Math.floor(sum)) + (pt ? ' von ' + dur(pt) + (hit ? ', geschafft' : '') : ''));
  const tm = addD(t, 1), pm = S.days[tm] ? +S.days[tm].prod || 0 : 0, m = g$('dy-tm'); m.hidden = k !== t;
  g$('dy-tm-t').innerHTML = pm ? 'Morgen <b>' + durK(pm) + '</b>' : 'Morgen<span class="mpl"> planen</span>'; m.setAttribute('aria-label', 'Morgen ' + (pm ? 'planen, ' + dur(pm) + ' produktive Zeit' : 'planen'));
}
// Die laufende Einheit wächst jede Sekunde mit, ohne den Zeitstrahl neu zu zeichnen
function unitGrow() {
  const e = document.querySelector('#runits .run'), m = document.querySelector('#track .mu.run'); if (!S.timer || (!e && !m) || dkey() !== today()) return;
  const span = dayLen(), us = dayUnits(today()), u = us[us.length - 1], pc = v => (Math.max(0, Math.min(span, v)) / span * 100).toFixed(3) + '%', sum = us.reduce((a, q) => a + q.m, 0);
  [e, m].forEach(x => { if (x) { x.style.left = pc(u.a); x.style.width = pc(Math.min(u.z, span) - u.a); } });
  const rl = g$('rl'), tx = durK(Math.floor(sum)) + ' gelernt'; rl.style.left = pc(Math.max(rel(nowMin()), u.z)); if (rl.textContent !== tx) { rl.textContent = tx; rlFit(); dyLine(today()); }
}
// Die Summe steht hinter der letzten Einheit, am Rand des Tages vor der ersten
function rlFit() {
  const rl = g$('rl'), box = g$('real'); if (box.hidden || !rl.offsetWidth) return;
  rl.classList.remove('l'); rl.style.visibility = '';
  const W = box.clientWidth, w = rl.offsetWidth + 10, x = parseFloat(rl.style.left) / 100 * W; if (x + w <= W) return;
  const a = rl.dataset.a === '' ? x / W : +rl.dataset.a; if (a * W >= w) { rl.classList.add('l'); rl.style.left = (a * 100).toFixed(3) + '%'; } else rl.style.visibility = 'hidden';
}

// Schieberegler füllen ihre Bahn bis zum Wert
const rgV = (v, max) => ' style="--v:' + (v / max * 100).toFixed(1) + '%"', rgSet = r => r.style.setProperty('--v', ((r.value - r.min) / (r.max - r.min) * 100).toFixed(1) + '%');

// Fähnchen ziehen: mit Maus und Finger direkt, in Schritten von fünf Minuten. Ein Klick öffnet die Uhrzeit zum Eintippen.
let fdrag = null;
const FSTEP = 5;
const stRange = k => { const wk = tMin(S.set.wake), up = v => Math.ceil((v + wk) / FSTEP) * FSTEP - wk; return [k === today() ? up(rel(nowMin())) : up(0), rel(shutdown()) - FSTEP]; };
function fDown(e) {
  const b = e.target instanceof Element && e.target.closest('#flag'); if (!b || fdrag || e.button || !e.isPrimary || !g$('ov').hidden || !stFree(dkey())) return;
  fdrag = {b, k: dkey(), id: e.pointerId, sx: e.clientX, x: e.clientX, on: false, s0: rel(tMin(planOf(dkey()))), sl: g$('dayscroll').scrollLeft};
  try { b.setPointerCapture(e.pointerId); } catch (err) {}
}
function fMove(e) {
  const d = fdrag; if (!d || e.pointerId !== d.id) return;
  if (!d.on) { if (Math.abs(e.clientX - d.sx) < 5) return; d.on = true; d.px = g$('track').clientWidth / dayLen(); d.r = stRange(d.k); document.body.classList.add('fmoving'); d.b.classList.add('drag'); d.raf = requestAnimationFrame(fEdge); }
  d.x = e.clientX; fFollow();
}
function fFollow() {
  const d = fdrag, wk = tMin(S.set.wake), raw = d.s0 + (d.x - d.sx + g$('dayscroll').scrollLeft - d.sl) / d.px;
  d.s = Math.max(d.r[0], Math.min(d.r[1], Math.round((raw + wk) / FSTEP) * FSTEP - wk));
  d.b.style.left = (d.s / dayLen() * 100).toFixed(3) + '%'; g$('flag-t').textContent = 'Start ' + hm(d.s + wk);
}
// am Rand rollt der Tag weiter wie beim Verschieben eines Fensters
function fEdge() {
  const d = fdrag; if (!d || !d.on) return;
  const c = g$('dayscroll'), r = c.getBoundingClientRect(), v = d.x < r.left + 52 ? d.x - r.left - 52 : d.x > r.right - 52 ? d.x - r.right + 52 : 0;
  if (v && c.scrollWidth > c.clientWidth + 4) { const a = c.scrollLeft; c.scrollLeft = a + Math.sign(v) * Math.min(12, Math.max(1, Math.abs(v) * 0.22)); if (c.scrollLeft !== a) fFollow(); }
  d.raf = requestAnimationFrame(fEdge);
}
function fStop() {
  const d = fdrag; fdrag = null; if (!d) return null;
  cancelAnimationFrame(d.raf); document.body.classList.remove('fmoving'); d.b.classList.remove('drag');
  return d.on ? d : null;
}
function fEnd(e) {
  if (!fdrag || e.pointerId !== fdrag.id) return;
  const d = fStop(); if (!d) return;
  dragEnd = true; dsUser = Date.now(); if (d.s === d.s0 || !stSet(d.k, hm(d.s + tMin(S.set.wake)))) renderHead();
}
function fCancel() { if (fStop()) { dragEnd = true; renderHead(); return true; } return false; }
const stBad = (k, v) => { if (!calT(v)) return 'Gib eine Uhrzeit an.'; if (planOf(k) === v) return ''; const s = rel(tMin(v)); return k === today() && s < rel(nowMin()) ? 'Diese Uhrzeit ist schon vorbei.' : s >= rel(shutdown()) ? 'Um ' + hm(shutdown()) + ' beginnt die Abschaltzeit. Plan den Start davor.' : ''; };
function stSet(k, v) {
  if (!stFree(k) || stBad(k, v)) return false;
  const o = planOf(k); if (o === v) return false;
  day(k).plan = v; save(); render();
  toast('Geplanter Start ' + wmDay(k) + ': ' + v + ' Uhr.', 'Rückgängig', () => { const d = S.days[k]; if (d && d.plan === v && !d.first) { d.plan = o; save(); render(); } });
  return true;
}
function prSet(k, v) {
  const t = today(), d = day(k), o = [d.prod, d.prodBy], w = k === t ? 'heute' : k === addD(t, 1) ? 'morgen' : dLabel(k); if ((+d.prod || 0) === v) return;
  d.prod = v; d.prodBy = v ? t : null; save(); render();
  toast(v ? 'Für ' + w + ' eingeplant: ' + dur(v) + ' produktive Zeit.' : 'Plan für ' + w + ' entfernt.', 'Rückgängig', () => { const x = S.days[k]; if (x && (+x.prod || 0) === v) { x.prod = o[0]; x.prodBy = o[1]; save(); render(); } });
}

