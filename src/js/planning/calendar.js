// Kalender (v23, 2026-12-21): wichtige Termine eintragen. In dieser Zeit plant das Tool keine Aufgaben, und Starten ist gesperrt.
// Ganztägige Termine blockieren den ganzen Tag: Er zählt nicht als Arbeitstag bis zu einer Frist, und wer ihn vorher einträgt,
// verliert an diesem Tag nicht seine Lernserie. Kalender werden nicht mit Freunden geteilt.
const CALMAX = 1000, calT = x => typeof x === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x);
// jede Woche, alle zwei oder drei Wochen, monatlich am Datum oder am Wochentag, jeden Werktag, jeden Tag
const CALREP = ['w', 'w2', 'w3', 'm', 'mw', 'wd', 'd'];
// Der wievielte Wochentag im Monat. Der fünfte fehlt oft, deshalb gilt er als der letzte.
const calNth = k => Math.ceil(+k.slice(8) / 7);
// Liegt k im Abstand der Serie ab ihrem ersten Tag? Gibt es den 29. bis 31. in einem Monat nicht, zählt sein letzter Tag.
function calHits(r, first, k) {
  const a = pYmd(first), d = pYmd(k), last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  if (r === 'd') return true;
  if (r === 'wd') return d.getDay() > 0 && d.getDay() < 6;
  if (r === 'm') return d.getDate() === Math.min(a.getDate(), last);
  if (a.getDay() !== d.getDay()) return false;
  if (r === 'mw') return calNth(first) === 5 ? d.getDate() + 7 > last : calNth(k) === calNth(first);
  const weeks = {w: 1, w2: 2, w3: 3}[r];
  return !!weeks && Math.round((d - a) / 6048e5) % weeks === 0;
}
const okDay = v => okD(v) && ymd(pYmd(v)) === v;
let calV = 0, calMemo = {v: -1, m: new Map()};
function normCal(o) {
  const a = Array.isArray(o.cal) ? o.cal : [], out = [], seen = new Set();
  for (const e of a) {
    if (out.length >= CALMAX) break;
    if (!e || typeof e !== 'object' || !okDay(e.d)) continue;
    const t = String(e.t == null ? '' : e.t).replace(/\s+/g, ' ').trim().slice(0, 80); if (!t) continue;
    let st = '', en = '';
    if (calT(e.s) && calT(e.e) && tMin(e.e) > tMin(e.s)) { st = e.s; en = e.e; }
    else if (e.s || e.e) continue;
    let id = typeof e.id === 'string' && /^[a-z0-9]{1,20}$/i.test(e.id) ? e.id : uid();
    while (seen.has(id)) id = uid();
    seen.add(id);
    const r = CALREP.includes(e.r) ? e.r : '', c = {id, t, d: e.d, s: st, e: en, r};
    if (r) { c.u = okDay(e.u) && e.u >= e.d ? e.u : ''; c.x = [...new Set((Array.isArray(e.x) ? e.x : []).filter(okDay))].sort().slice(-200); }
    if (okDay(e.c)) c.c = e.c;
    out.push(c);
  }
  o.cal = out; o.calendars=icsNormalize(o.calendars); calV++;
}
// alle Termine am Kalendertag k: ganztägige zuerst, dann nach Beginn
function calOn(k) {
  if (calMemo.v !== calV || calMemo.state!==S) calMemo = {v: calV, state:S, m: new Map(), imports:icsIndex()};
  let r = calMemo.m.get(k); if (r) return r;
  const on = e => {
    if (e.x && e.x.includes(k)) return false;
    if (!e.r) return e.d === k;
    if (k < e.d || (e.u && k > e.u)) return false;
    return calHits(e.r, e.d, k);
  };
  r = icsAppend(k,((S && S.cal) || []).filter(on)).sort((a, b) => (a.s ? 1 : 0) - (b.s ? 1 : 0) || a.s.localeCompare(b.s) || a.e.localeCompare(b.e) || a.t.localeCompare(b.t, 'de'));
  calMemo.m.set(k, r);
  return r;
}
const calOff = k => calOn(k).some(e => !e.s);
const calOffE = k => calOn(k).find(e => !e.s) || null;
// für die Lernserie zählt ein ganztägiger Termin nur, wenn er spätestens an diesem Tag eingetragen wurde
const calOffS = k => calOn(k).some(e => !e.s && (!e.c || e.c <= k));
const calTime = e => (e.s ? e.s + ' bis ' + e.e : 'ganztägig');
const calQ = e => '„' + e.t + '“';
function calRep(e) {
  const d = pYmd(e.d), day = DAYS[d.getDay()];
  return {w: 'jede Woche am ' + day, w2: 'alle zwei Wochen am ' + day, w3: 'alle drei Wochen am ' + day, m: 'einmal im Monat am ' + d.getDate() + '.',
    mw: 'einmal im Monat am ' + ['ersten', 'zweiten', 'dritten', 'vierten', 'letzten'][calNth(e.d) - 1] + ' ' + day, wd: 'jeden Werktag', d: 'jeden Tag'}[e.r] || '';
}
const calRepTxt = e => { const r = calRep(e); return r ? r + (e.u ? ' bis ' + dLabel(e.u) : '') : ''; };
// Zeitblöcke des Tages k in Minuten ab dem Aufstehen: Termine des Tages ab der Aufstehzeit, dazu Termine nach Mitternacht vor dem Aufstehen
function calRel(k) {
  const w = tMin(S.set.wake), out = [];
  for (const e of calOn(k)) if (e.s) { const a = tMin(e.s) - w, z = tMin(e.e) - w; if (z > 0) out.push([Math.max(0, a), z, e]); }
  for (const e of calOn(addD(k, 1))) if (e.s && tMin(e.s) < w) out.push([1440 - w + tMin(e.s), 1440 - w + Math.min(tMin(e.e), w), e]);
  return out.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
}
function calBlk(k) { const ad = calOffE(k); return ad ? [[0, 1440, ad]] : calRel(k); }
// freie Stücke zwischen a und z ohne die Blöcke bl (nach Beginn sortiert)
function calFree(a, z, bl) {
  const out = []; let c = a;
  for (const v of bl) { if (v[1] <= c || v[0] >= z) continue; if (v[0] > c) out.push([c, Math.min(v[0], z)]); c = Math.max(c, v[1]); if (c >= z) break; }
  if (c < z) out.push([c, z]);
  return out;
}
function calNowB() { const r = rel(nowMin()); return calBlk(today()).find(v => r >= v[0] && r < v[1]) || null; }
function calNow() { const b = calNowB(); return b ? b[2] : null; }
function calNext(lim) { const r = rel(nowMin()), b = calRel(today()).find(v => v[0] > r && v[0] - r <= lim); return b ? {e: b[2], a: b[0], m: b[0] - r} : null; }
// Arbeitsfenster am Tag k: frei, durch Termine belegt, insgesamt (bis zur Abschaltzeit)
function winBlk(k) {
  const sd = rel(shutdown()), bl = calBlk(k); let free = 0, all = 0;
  for (const w of wins(k)) { const a = rel(tMin(w.s)), z = Math.max(a, Math.min(rel(tMin(w.e)), sd)); all += z - a; free += calFree(a, z, bl).reduce((q, p) => q + p[1] - p[0], 0); }
  return {free, lost: all - free, all};
}
// so viel Fensterzeit nimmt ein einzelner Termin weg
function winLoss(e, k) {
  if (!fixedBlocks()) return 0;
  if (!e.s) return winBlk(k || today()).all;
  const w = tMin(S.set.wake), a = tMin(e.s) - w, z = tMin(e.e) - w, sd = rel(shutdown()); let n = 0;
  for (const x of k ? wins(k) : winStd()) { const p = rel(tMin(x.s)), q = Math.max(p, Math.min(rel(tMin(x.e)), sd)); n += Math.max(0, Math.min(q, z) - Math.max(p, a)); }
  return n;
}
function calList(es, n) { const a = es.slice(0, n).map(e => esc(calQ(e)) + (e.s ? ' um ' + e.s : ' ganztägig')); return es.length > n ? a.join(', ') + ' und ' + (es.length - n) + ' weitere' : listDe(a); }
// nächster Tag ab k ohne ganztägigen Termin, höchstens zwei Monate voraus. Gibt es keinen, bleibt es bei k.
function calFreeDay(k) { for (let i = 0, q = k; i < 60; i++, q = addD(q, 1)) if (!calOff(q)) return q; return k; }
// Termine ab jetzt: [Tag, Termin], schon vorbei von heute ausgelassen. Tägliche Serien stehen nur einmal da, mit ihrem nächsten Tag.
const calDaily = e => e.r === 'd' || e.r === 'wd';
function calUpcoming(days, max) {
  const t = today(), r = rel(nowMin()), w = tMin(S.set.wake), out = [], once = new Set();
  for (let i = 0; i < days && out.length < max; i++) {
    const k = addD(t, i);
    for (const e of calOn(k)) {
      if ((i === 0 && e.s && tMin(e.e) - w <= r) || (calDaily(e) && once.has(e.id))) continue;
      once.add(e.id); out.push([k, e]); if (out.length >= max) break;
    }
  }
  return out;
}
const dLong = k => { const d = pYmd(k); return DAYS[d.getDay()] + ', ' + d.getDate() + '. ' + MONTHS[d.getMonth()]; };
const dRel = k => { const t = today(); return k === t ? 'heute' : k === addD(t, 1) ? 'morgen' : dLabel(k); };
const monFirst = k => k.slice(0, 8) + '01';
function addMon(k, n) { const d = pYmd(k), y = d.getFullYear(), m = d.getMonth() + n, last = new Date(y, m + 1, 0).getDate(); return ymd(new Date(y, m, Math.min(d.getDate(), last))); }
function calInfo(k, pl) {
  const es = calOn(k); if (!es.length) return '';
  const td = k === today(), w = td ? 'Heute' : k === addD(today(), 1) ? 'Morgen' : dLabel(k), ad = es.find(e => !e.s);
  if (ad) return '<span class="calnote"><b>' + w + ' ganztägig: ' + esc(calQ(ad)) + '.</b> An diesem Tag kannst du keinen Timer starten.</span>';
  const lost = pl.reduce((a, p) => a + Math.max(0, p.z - p.a - p.cap), 0);
  return '<span class="calnote"><span class="cll"><b>' + w + ' im Kalender:</b> ' + calList(es, 2) + '. </span>' + (fixedBlocks() && lost ? 'Durch Termine fallen in deinen Arbeitsfenstern ' + dur(lost) + ' weg.' : '') + '</span>';
}
function calDayNote(k, lbl) {
  const es = calOn(k); if (!es.length) return '';
  const ad = es.find(e => !e.s);
  if (ad) return '<p class="dycal">' + lbl + ' ganztägig: ' + esc(calQ(ad)) + '. An diesem Tag kannst du keinen Timer starten.</p>';
  const f = fixedBlocks() ? winBlk(k) : null;
  return '<p class="dycal">' + lbl + ' im Kalender: ' + calList(es, 2) + '.' + (f?.lost ? ' In deinen Arbeitsfenstern bleiben ' + dur(f.free) + ' frei.' : '') + '</p>';
}
function calTimerMsg() {
  const b = calNowB(); if (b) return b[2].s ? 'Dein Termin ' + calQ(b[2]) + ' hat begonnen. Beende die Einheit.' : '';
  const nx = calNext(30); return nx ? 'Um ' + nx.e.s + ' beginnt ' + calQ(nx.e) + '. Beende die Einheit rechtzeitig.' : pauseTimerMsg();
}
