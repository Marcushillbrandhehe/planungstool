// Wiederkehrende Aufgaben
const REPK = ['daily', 'workdays', 'weekly', 'biweekly', 'monthly'];
const REPN = {daily: 'täglich', workdays: 'werktags', weekly: 'wöchentlich', biweekly: 'alle zwei Wochen', monthly: 'monatlich'};
const WDADV = ['sonntags', 'montags', 'dienstags', 'mittwochs', 'donnerstags', 'freitags', 'samstags'];
const REPI = '<svg class="repi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>';
const okD = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v);
function repTxt(k, base, short) {
  const t = REPN[k]; if (!t || short) return t || '';
  const b = pYmd(okD(base) ? base : today());
  if (k === 'workdays') return t + ' (Mo bis Fr)';
  if (k === 'weekly' || k === 'biweekly') return t + ' (' + WDADV[b.getDay()] + ')';
  if (k === 'monthly') return t + ' (am ' + b.getDate() + '.)';
  return t;
}
function repOpts(sel, base) { return '<option value="">nein</option>' + REPK.map(k => '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + repTxt(k, base) + '</option>').join(''); }
// erster Termin der Reihe nach dem Tag "after"
function nextOcc(r, after) {
  if (r.k === 'daily') return addD(after, 1);
  if (r.k === 'workdays') { let d = addD(after, 1); while ([0, 6].includes(pYmd(d).getDay())) d = addD(d, 1); return d; }
  if (r.k === 'weekly' || r.k === 'biweekly') { const st = r.k === 'weekly' ? 7 : 14, diff = Math.round((pYmd(after) - pYmd(r.a)) / 864e5); return addD(r.a, Math.max(1, Math.floor(diff / st) + 1) * st); }
  const A = pYmd(r.a), day = A.getDate(); let y = A.getFullYear(), m = A.getMonth();
  for (let i = 0; i < 2400; i++) { m++; if (m > 11) { m = 0; y++; } const d = ymd(new Date(y, m, Math.min(day, new Date(y, m + 1, 0).getDate()))); if (d > after) return d; }
  return addD(after, 30);
}
// Beim Erledigen entsteht der nächste Termin als neue Aufgabe; Erledigtes bleibt für den Rückblick stehen
function spawnNext(x) {
  const r = x.rep, t = today(), on = okD(r.on) ? r.on : x.plan;
  const next = nextOcc(r, on > t ? on : t);
  const y = {id: uid(), title: x.title, proj: x.proj || '', dl: '', bor: x.bor, when: x.when || '', then: x.then || '', why: x.why || '', steps: (x.steps || []).map(st => Object.assign({id: uid(), t: st.t, done: false}, st.f ? {f: 1} : {})), pp: 0, ppLog: [], plan: next, done: false, doneAt: null, created: t, rep: {k: r.k, a: r.a, on: next}};
  if (okD(x.dl) && okD(on)) y.dl = addD(next, Math.round((pYmd(x.dl) - pYmd(on)) / 864e5));
  if (x.dur) y.dur = x.dur;
  if (x.win != null) y.win = x.win;
  if (x.at) y.at = x.at;
  if (x.wr) y.wr = 1;
  thenSync(y);
  r.next = y.id;
  S.tasks.push(y);
  return y;
}
function normRep(o) {
  (o.tasks || []).forEach(x => {
    if (!x || !x.rep) return;
    if (typeof x.rep !== 'object' || !REPN[x.rep.k] || !okD(x.plan)) { delete x.rep; return; }
    if (!okD(x.rep.a)) x.rep.a = x.plan;
    if (!okD(x.rep.on)) x.rep.on = x.plan;
  });
}
// Aufgaben: Dauer 5 bis 600 Minuten, Fenster nur, wenn es das Fenster gibt
function normTasks(o) {
  const n = ((o.set && o.set.wins) || []).length;
  (o.tasks || []).forEach(x => {
    if (!x) return;
    if (x.dur != null) { const v = Math.round(+x.dur); if (isFinite(v) && v >= 5 && v <= 600) x.dur = v; else delete x.dur; }
    if (x.win != null && !(Number.isInteger(x.win) && x.win >= 0 && (x.win < n || x.win===FLEX_WIN))) delete x.win;
    if (x.at !== undefined && (x.win == null || !calT(x.at))) delete x.at;
    if (x.win===FLEX_WIN && !x.at) delete x.win;
    if (!Number.isSafeInteger(x.unitPaid) || x.unitPaid<=0 || x.paid) delete x.unitPaid;
    normalizePortions(x);
    normSteps(x);
  });
  shareRestore(o);
}
