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
    shareNormalize(d);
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
const dyAny = k => { const d = S.days[k]; return !!d && (!!d.first || !!d.phone || +d.prod > 0 || (d.units || []).length > 0 || shareMins(d) > 0 || !!(d.z && d.z.p.length)); };
function dkMin() {
  let m = today();
  for (const k in S.days) if (k < m && okD(k) && dyAny(k)) m = k;
  for (const x of S.tasks) if (x.done && okD(x.doneAt) && x.doneAt < m) m = x.doneAt;
  return m;
}
const dayWord = k => { const t = today(); return k === t ? 'heute' : k === addD(t, 1) ? 'morgen' : k === addD(t, -1) ? 'gestern' : dLabel(k); };
const planOf = k => { const d = S.days[k]; return d && calT(d.plan) ? d.plan : firstStart(k); };
// Das Fähnchen steht fest, sobald die erste Einheit des Tages gelaufen ist
const stFree = k => { const t = today(), d = S.days[k]; return k >= t && !calOff(k) && !(d && d.first) && (k > t || rel(nowMin()) < workLimit() - 5); };
const ago7 = () => { const t = today(); return [...Array(7)].map((_, i) => prodMins(S.days[addD(t, -1 - i)])).filter(v => v > 0); };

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
// Schieberegler füllen ihre Bahn bis zum Wert
const rgV = (v, max) => ' style="--v:' + (v / max * 100).toFixed(1) + '%"', rgSet = r => r.style.setProperty('--v', ((r.value - r.min) / (r.max - r.min) * 100).toFixed(1) + '%');

const FSTEP = 5;
const stRange = k => { const wk = tMin(S.set.wake), up = v => Math.ceil((v + wk) / FSTEP) * FSTEP - wk; return [k === today() ? up(rel(nowMin())) : up(0), workLimit() - FSTEP]; };
const stBad = (k, v) => { if (!calT(v)) return 'Gib eine Uhrzeit an.'; if (planOf(k) === v) return ''; const s = rel(tMin(v)); return k === today() && s < rel(nowMin()) ? 'Diese Uhrzeit ist schon vorbei.' : fixedBlocks() && s >= rel(shutdown()) ? 'Um ' + hm(shutdown()) + ' beginnt die Abschaltzeit. Plan den Start davor.' : ''; };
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

