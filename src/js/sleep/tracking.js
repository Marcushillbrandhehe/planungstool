function vSchlaf() {
  const t = today(), e = S.sleep[t] || null, pb = S.set.bed;
  const ks = [...Array(7)].map((_, i) => addD(t, i - 6)).reverse();
  let res = '';
  if (e) { const dv = rel(tMin(e.bed)) - rel(tMin(pb)), la = e.asl ? slLat(e.bed, e.asl) : null; res = '<p class="result">Gespeichert: ins Bett um ' + esc(e.bed) + ', geplant war ' + esc(pb) + ' (' + sign(dv) + ').' + (la != null ? ' Eingeschlafen gegen ' + esc(e.asl) + ', nach etwa ' + dur(la) + '.' : '') + '</p>'; }
  if (S.set.unplanned && e) res = '<p class="result">Gespeichert. Ins Bett um ' + esc(e.bed) + ' Uhr.</p>';
  const rows = ks.map(k => { const s = S.sleep[k]; if (!s) return '<tr><td>' + dLabel(k) + '</td><td colspan="4" class="mute">kein Eintrag</td></tr>'; const dv = rel(tMin(s.bed)) - rel(tMin(pb)), la = s.asl ? slLat(s.bed, s.asl) : null; return '<tr><td>' + dLabel(k) + '</td><td class="num" data-l="Ins Bett">' + esc(s.bed) + '</td><td class="num" data-l="Abweichung">' + (S.set.unplanned ? '–' : sign(dv)) + '</td><td class="num" data-l="Eingeschlafen">' + (la != null ? esc(s.asl) + ' <span class="mute">(' + dur(la) + ')</span>' : '') + '</td><td class="num" data-l="Müdigkeit">' + (s.fat || '') + '</td></tr>'; }).join('');
  return '<div class="sleepgrid"><section class="card"><h2>Wie war die letzte Nacht?</h2>' + sleepFields(e, pb, 'sl') + res + '</section>' +
  '<section><h2 class="sec" style="margin-top:0">Die letzten sieben Nächte</h2><div class="tbl"><table class="sleeptbl"><thead><tr><th>Morgen</th><th class="num">Ins Bett</th><th class="num">Abweichung</th><th class="num">Eingeschlafen</th><th class="num">Müdigkeit</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
  '<p class="mute" style="margin-top:10px">' + (S.set.unplanned ? 'Du hast noch keine Schlafenszeit festgelegt.' : 'Abweichung von deiner geplanten Schlafenszeit um ' + esc(pb) + '.') + ' In Klammern steht, wie lange du bis zum Einschlafen gebraucht hast. Müdigkeit von 1 (hellwach) bis 5 (sehr müde).</p></section></div>';
}
// Minuten vom Zubettgehen bis zum Einschlafen, null wenn die Einschlafzeit nicht danach liegt (bis 12 Std)
function slLat(bed, asl) { const a = tMin(bed), b = tMin(asl); if (a == null || b == null) return null; const v = ((b - a) % 1440 + 1440) % 1440; return v <= 720 ? v : null; }
function sleepFields(e, pb, p) {
  const fat = [1, 2, 3, 4, 5].map(i => '<label><input type="radio" name="' + p + 'fat" data-sl="fat" value="' + i + '"' + (e && e.fat == i ? ' checked' : '') + '><span>' + i + '</span></label>').join('');
  const en = ['nein', 'eher nein', 'eher ja', 'ja'].map(o => '<label><input type="radio" name="' + p + 'en" data-sl="en" value="' + o + '"' + (e && e.en === o ? ' checked' : '') + '><span>' + o + '</span></label>').join('');
  return '<label for="' + p + '-bed">Gestern ins Bett gegangen um</label><input type="time" id="' + p + '-bed" data-sl="bed" value="' + esc(e ? e.bed : S.set.unplanned ? '' : pb) + '">' +
  '<label for="' + p + '-asl">Ungefähr eingeschlafen um</label><input type="time" id="' + p + '-asl" data-sl="asl" value="' + esc(e && e.asl ? e.asl : '') + '">' +
  '<fieldset><legend>Wie müde bist du heute?</legend><div class="seg5">' + fat + '</div><p class="scale"><span>1 hellwach</span><span>5 sehr müde</span></p></fieldset>' +
  '<fieldset><legend>War dein Schlaf ausreichend?</legend><div class="opt4">' + en + '</div></fieldset>' +
  '<p><button type="button" class="btn pri" data-act="sleepsave">Eintrag speichern</button></p>';
}

// Rückblick schöner aufbauen (v20): Kennzahlen mit Symbol, Verlaufslinie und Vergleich zur Vorwoche,
// Diagramme bauen sich beim Öffnen auf, „Was auffällt“ als Karten. Animiert wird nur beim Öffnen und Umschalten (rvFx),
// nie bei der Aktualisierung im Hintergrund und bei „Bewegung reduzieren“ gar nicht.
let rvFx = '', rvGen = 0;
const RM = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const KIC = {
  done: '<circle cx="12" cy="12" r="9"/><path d="m8 12.4 2.7 2.7 5.4-5.6"/>',
  time: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>',
  flag: '<path d="M5.5 21V4.5"/><path d="M5.5 4.5h11.5l-2.3 4 2.3 4H5.5"/>',
  unit: '<circle cx="12" cy="13.5" r="7.5"/><path d="M10 2.5h4M12 10v3.5M18.6 6.4 17.2 7.8"/>',
  pp: '<path d="M3.5 12h11"/><path d="m11 7.5 4.5 4.5-4.5 4.5"/><path d="M20 5v14"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  start: '<path d="M3.5 18.5h17"/><path d="M7.5 15a4.5 4.5 0 0 1 9 0"/><path d="M12 4.5v3.5M5.6 8.6l1.6 1.6M18.4 8.6l-1.6 1.6"/>',
  bed: '<path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/>',
  bore: '<circle cx="12" cy="12" r="9"/><path d="M8.5 15.5h7M9 9.8h.01M15 9.8h.01"/>',
  why: '<path d="M20 11.5a8 8 0 0 1-11.7 7.1L4 19.8l1.2-4.1A8 8 0 1 1 20 11.5z"/>',
  phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.8 18.4h2.4"/>',
  coin: '<circle cx="12" cy="12" r="8.6"/><path d="M8.8 8.9h6.4M12 8.9v7.2"/>',
  fix: '<path d="M14.6 6.2a4 4 0 0 0-5.3 5.1l-5.6 5.6a1.6 1.6 0 0 0 2.3 2.3l5.6-5.6a4 4 0 0 0 5.1-5.3l-2.3 2.3-2.4-.5-.5-2.4z"/>'
};
const kIcon = k => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + KIC[k] + '</svg>';
const ARW = d => '<svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="' + (d > 0 ? 'M6 10V2.6M2.8 5.6 6 2.4l3.2 3.2' : 'M6 2v7.4M2.8 6.4 6 9.6l3.2-3.2') + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// Zahlen, die beim Öffnen hochzählen: der Endwert steht schon im HTML, ohne Animation bleibt er einfach stehen
const cuF = (v, d) => v.toLocaleString('de-DE', {minimumFractionDigits: d, maximumFractionDigits: d});
const cu = (v, d) => '<span class="cu" data-to="' + v + '" data-dec="' + (d || 0) + '">' + cuF(v, d || 0) + '</span>';
const cu1 = v => { v = Math.round(v * 10) / 10; return cu(v, v % 1 ? 1 : 0); };
const hrsCu = m => m < 60 ? cu(Math.round(m)) + ' Min' : cu1(m / 60) + ' Std';
const sgnD = (d, f) => (d > 0 ? '+' : d < 0 ? '\u2212' : '') + f(Math.abs(d));
// Fenster zu je 7 Tagen, das jüngste endet am Stichtag, ältere nur ab dem Beginn der Daten
function wkWins(ref, n, first) { const r = []; for (let k = n - 1; k >= 0; k--) { const e = addD(ref, -7 * k); if (!first || e >= first) r.push([addD(e, -6), e]); } return r; }
const inW = (k, w) => !!k && k >= w[0] && k <= w[1];
const sdOf = k => { const d = S.days[k]; return d && d.first ? tMin(d.first) - tMin(d.plan || firstStart(k)) : null; };
const bdOf = k => { const s = S.sleep[k]; return !S.set.unplanned && s && s.bed ? rel(tMin(s.bed)) - rel(tMin(S.set.bed)) : null; };
// kleine Verlaufslinie (null = keine Angabe, Lücke in der Linie), der jüngste Wert als Punkt
function spark(vals, title, fmt) {
  const pts = vals.map((v, i) => [i, v]).filter(p => p[1] != null);
  if (pts.length < 2) return '';
  const n = vals.length, ys = pts.map(p => p[1]), mx = Math.max(...ys), mn = Math.min(0, ...ys);
  const X = i => (i / (n - 1) * 100).toFixed(2), Y = v => (27 - (mx === mn ? 0 : (v - mn) / (mx - mn)) * 23).toFixed(2);
  const segs = []; let cur = [];
  vals.forEach((v, i) => { if (v == null) { if (cur.length) segs.push(cur); cur = []; } else cur.push(i); });
  if (cur.length) segs.push(cur);
  const line = segs.map(sg => 'M' + sg.map(i => X(i) + ' ' + Y(vals[i])).join('L') + (sg.length === 1 ? 'h0' : '')).join('');
  const area = mn < 0 ? '' : segs.filter(sg => sg.length > 1).map(sg => 'M' + X(sg[0]) + ' 30L' + sg.map(i => X(i) + ' ' + Y(vals[i])).join('L') + 'L' + X(sg[sg.length - 1]) + ' 30Z').join('');
  const lp = pts[pts.length - 1], dot = 'M' + X(lp[0]) + ' ' + Y(lp[1]) + 'h0';
  const lbl = title + ': ' + vals.map(v => v == null ? 'keine Angabe' : fmt(v)).join(', ');
  return '<svg class="spk" viewBox="0 0 100 30" preserveAspectRatio="none" role="img" aria-label="' + esc(lbl) + '"><title>' + esc(lbl) + '</title>' +
    (area ? '<path class="sa" d="' + area + '"/>' : '') + '<path class="sl" d="' + line + '"/><path class="sr" d="' + dot + '"/><path class="sd" d="' + dot + '"/></svg>';
}
// Punktreihe für Ja-oder-nein-Folgen, etwa pünktlich erledigt oder nicht (voll = ja, Ring = nein, blass = kein Eintrag)
const kDots = (arr, lbl) => '<span class="kdots" role="img" aria-label="' + esc(lbl) + '">' + arr.map((v, j) => '<i class="' + (v == null ? 'na' : v ? 'on' : 'off') + '" style="--j:' + j + '"></i>').join('') + '</span>';
// Vergleich mit den 7 Tagen davor. better: 1 = mehr ist besser, -1 = weniger ist besser, 0 = neutral
function kCmp(c, p, fmt, better) {
  if (c == null) return {note: 'Letzte 7 Tage ohne Eintrag'};
  if (p == null) return {note: 'Vorwoche ohne Eintrag'};
  const d = Math.round(c - p);
  return d ? {d, dt: sgnD(d, fmt), better} : {d: 0, dt: 'gleich', better, ctx: 'wie in der Vorwoche'};
}
// Kennzahl-Kachel: Symbol und Name, Wert, Zusatz, kleine Grafik, Vergleich. Grün nur bei einer Verbesserung, sonst grau.
function kTile(o, i) {
  let c = '';
  if (o.d != null) {
    const cls = o.d && o.better && (o.better > 0) === (o.d > 0) ? 'g' : 'n';
    c = '<p class="kc"><span class="kd ' + cls + '">' + (o.d ? ARW(o.d) : '') + esc(o.dt) + '</span> <span>' + esc(o.ctx || 'zur Vorwoche') + '</span></p>';
  } else if (o.note) c = '<p class="kc"><span>' + esc(o.note) + '</span></p>';
  return '<div class="tile kt" style="--i:' + i + ';--ac:' + o.ac + '"><p class="kth"><span class="kic">' + kIcon(o.ic) + '</span><span>' + esc(o.lbl) + '</span></p>' +
    '<b class="kv">' + o.val.replace(/class="cu"/g, 'class="cu" data-del="' + (120 + i * 70) + '"') + '</b>' + (o.sub ? '<span class="ks">' + esc(o.sub) + '</span>' : '') + (o.viz || '') + c + '</div>';
}
// Kacheln in „Start und Schlaf“: die letzten 7 Tage, Pfeile im Vergleich mit den 7 Tagen davor, Linien über 8 Wochen
function wkTiles(rows, sds, punct, a1, a2) {
  const t = today(), pks = rows.map(r => addD(r.k, -7)), WK = wkWins(t, 8);
  const pS = pks.map(sdOf).filter(v => v != null), pbd = pks.map(bdOf).filter(v => v != null);
  const ks = w => { const r = []; for (let k = w[0]; k <= w[1]; k = addD(k, 1)) r.push(k); return r; };
  const sdW = WK.map(w => avg(ks(w).map(sdOf).filter(v => v != null).map(v => Math.max(0, v)))), bdW = WK.map(w => avg(ks(w).map(bdOf).filter(v => v != null)));
  const mF = v => v < 60 ? v + ' Min' : hrs(v), sgCu = v => v === 0 ? '0 Min' : (v > 0 ? '+' : '-') + cu(Math.abs(v)) + ' Min';
  const T = [
    Object.assign({ic: 'start', ac: 'var(--sun)', lbl: 'Startverzögerung im Schnitt', val: a1 == null ? 'keine' : a1 <= 0 ? 'pünktlich' : '+' + cu(a1) + ' Min', viz: spark(sdW, 'Startverzögerung im Schnitt je 7 Tage, die letzten 8 Wochen', mF)}, kCmp(a1, avg(pS.map(v => Math.max(0, v))), mF, -1)),
    Object.assign({ic: 'done', ac: 'var(--pri)', lbl: 'Pünktliche Starts (im Puffer)', val: cu(punct) + ' von ' + sds.length,
      viz: kDots(rows.map(r => r.sd == null ? null : r.sd <= S.set.buffer), 'Die letzten 7 Tage: ' + punct + ' pünktlich, ' + (sds.length - punct) + ' später, ' + (rows.length - sds.length) + ' ohne Eintrag')},
      kCmp(sds.length ? punct : null, pS.length ? pS.filter(v => v <= S.set.buffer).length : null, String, 1)),
    Object.assign({ic: 'bed', ac: 'var(--moon)', lbl: 'Zubettgehen gegenüber Plan', sub: 'im Schnitt', val: a2 == null ? 'keine' : sgCu(a2), viz: spark(bdW, 'Zubettgehen gegenüber Plan je 7 Tage, die letzten 8 Wochen', sign)}, kCmp(a2, avg(pbd), mF, -1))
  ];
  return '<div class="tiles kts">' + T.map(kTile).join('') + '</div><p class="mute small kcap">Pfeile vergleichen die letzten 7 Tage mit den 7 Tagen davor. Linien zeigen die letzten 8 Wochen, je 7 Tage.</p>';
}
// Kennzahlen im Aufgaben-Rückblick. Stichtag ist heute oder, wenn alles erledigt ist, der letzte Tag mit Aktivität.
function kpiTiles(tasks, us, done, withDl, onTime, mins, ppSum, ldays, first, ref) {
  const t = today(), cw = [addD(ref, -6), ref], pw = [addD(ref, -13), addD(ref, -7)], early = pw[1] < first;
  const WK = wkWins(ref, 8, first), dn = w => done.filter(x => inW(x.doneAt, w)).length;
  const uIn = w => us.filter(u => inW(u.d, w)), mIn = w => uIn(w).reduce((a, u) => a + u.min, 0);
  const avgU = w => { const a = uIn(w); return a.length ? Math.round(a.reduce((s, u) => s + u.min, 0) / a.length) : null; };
  const dIn = w => new Set(uIn(w).map(u => u.d)).size;
  const pl = tasks.flatMap(x => x.ppLog || []), ppIn = w => pl.filter(p => inW(p.d, w)).length;
  const hF = v => hrs(Math.round(v)), mF = v => (v = Math.round(v)) < 60 ? v + ' Min' : hrs(v);
  const cmp = (c, p, f, b) => early ? {note: 'Vergleich ab der zweiten Woche'} : kCmp(c, p, f, b);
  const rate = w => { const a = withDl.filter(x => inW(x.doneAt, w)); return a.length ? {on: a.filter(x => x.doneAt <= x.dl).length, n: a.length} : null; };
  const rc = rate(cw), rp = rate(pw);
  let dlC;
  if (!withDl.length) dlC = {note: 'Noch keine Aufgabe mit Frist erledigt'};
  else if (early || !rc || !rp) dlC = {note: rc ? 'Letzte 7 Tage: ' + rc.on + ' von ' + rc.n + ' pünktlich' : 'Keine Frist in den letzten 7 Tagen'};
  else { const a = Math.round(rc.on / rc.n * 100), b = Math.round(rp.on / rp.n * 100); dlC = a === b ? {d: 0, dt: 'gleich', ctx: 'wie in der Vorwoche'} : {d: a - b, dt: a + '\u00a0%', better: 1, ctx: 'statt ' + b + '\u00a0% in der Vorwoche'}; }
  const last = withDl.slice().sort((a, b) => (a.doneAt || '').localeCompare(b.doneAt || '')).slice(-8), lOn = last.filter(x => x.doneAt <= x.dl).length;
  const T = [
    Object.assign({ic: 'done', ac: 'var(--pri)', lbl: 'Aufgaben erledigt', val: cu(done.length) + ' von ' + tasks.length, viz: spark(WK.map(dn), 'Erledigte Aufgaben je 7 Tage', String)}, cmp(dn(cw), dn(pw), String, 1)),
    Object.assign({ic: 'time', ac: 'var(--sun)', lbl: 'Lernzeit', val: hrsCu(mins), sub: 'in ' + us.length + ' Einheit' + (us.length === 1 ? '' : 'en'), viz: spark(WK.map(mIn), 'Lernzeit je 7 Tage', hF)}, cmp(mIn(cw), mIn(pw), hF, 1)),
    Object.assign({ic: 'flag', ac: 'var(--sky)', lbl: 'Bis zur Frist erledigt', val: withDl.length ? cu(onTime.length) + ' von ' + withDl.length : 'keine',
      viz: last.length ? kDots(last.map(x => x.doneAt <= x.dl), (last.length === 1 ? 'Die letzte Aufgabe mit Frist: ' : 'Die letzten ' + last.length + ' Aufgaben mit Frist: ') + lOn + ' pünktlich, ' + (last.length - lOn) + ' zu spät') : ''}, dlC)
  ];
  const M = [
    Object.assign({ic: 'unit', ac: 'var(--sun)', lbl: 'Pro Einheit im Schnitt', val: us.length ? cu(Math.round(mins / us.length)) + ' Min' : 'keine', viz: spark(WK.map(avgU), 'Minuten pro Einheit je 7 Tage', mF)}, cmp(avgU(cw), avgU(pw), mF, 0)),
    Object.assign({ic: 'pp', ac: 'var(--hot)', lbl: 'Verschiebungen', val: cu(ppSum), viz: pl.length ? spark(WK.map(ppIn), 'Verschiebungen je 7 Tage', String) : ''}, cmp(ppIn(cw), ppIn(pw), String, -1)),
    Object.assign({ic: 'cal', ac: 'var(--pri)', lbl: 'Lerntage', val: cu(ldays), viz: spark(WK.map(dIn), 'Lerntage je 7 Tage', String)}, cmp(dIn(cw), dIn(pw), String, 1))
  ];
  return '<div class="tiles kts">' + T.map(kTile).join('') + '</div>' +
    '<p class="mute small kcap">Pfeile vergleichen ' + (ref === t ? 'die letzten 7 Tage' : 'die 7 Tage bis ' + dLabel(ref)) + ' mit den 7 Tagen davor. Linien zeigen bis zu 8 Wochen, je 7 Tage.</p>' +
    '<details class="kpi" data-ui="kpi"' + (ui.kpi ? ' open' : '') + '><summary class="disc">Weitere Kennzahlen</summary><div class="tiles kts">' + M.map((o, i) => kTile(o, i + 3)).join('') + '</div></details>';
}
// „Was auffällt“ als Karte: Symbol, Titel mit „Warum?“, große Zahl, zwei kleine Vergleichsbalken mit Werten
function insCard(o, i) {
  const mx = Math.max(...o.bars.map(b => b[1])) || 1;
  return '<article class="insc" style="--i:' + i + '"><span class="kic" style="--ac:' + o.ac + '">' + kIcon(o.ic) + '</span><div class="insm">' +
    '<div class="insh"><h4>' + esc(o.h) + '</h4>' + whyBtn(o.w) + '</div>' +
    '<p class="insn"><b>' + o.big.replace(/class="cu"/g, 'class="cu" data-del="' + (420 + i * 90) + '"') + '</b><span>' + esc(o.unit) + '</span></p>' +
    '<div class="inscmp">' + o.bars.map((b, j) => '<span class="icl">' + esc(b[0]) + '</span><span class="icb" aria-hidden="true"><i' + (j ? '' : ' class="hi"') + ' style="width:' + Math.max(2, b[1] / mx * 100).toFixed(1) + '%"></i></span><span class="icv">' + esc(b[2]) + '</span>').join('') + '</div>' +
    (o.note ? '<p class="insx">' + esc(o.note) + '</p>' : '') + '</div></article>';
}
