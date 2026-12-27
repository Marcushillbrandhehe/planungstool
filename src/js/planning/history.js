// Chronik: erledigte Aufgaben mit Zeitpunkt, Talern und erfasster Lernzeit
function taskMins() { const m = {}; for (const k in S.days) for (const u of ((S.days[k] && S.days[k].units) || [])) if (u && u.id) m[u.id] = (m[u.id] || 0) + (u.min || 0); return m; }
function chronData() {
  const mins = taskMins();
  return S.tasks.filter(x => x.done).map(x => ({d: x.doneAt || '', t: x.doneT || '', n: String(x.title || ''), c: (x.paid > 0 ? +x.paid : 0) + (+x.sb > 0 ? Math.floor(+x.sb) : 0), b: +x.sb > 0 ? Math.floor(+x.sb) : 0, m: mins[x.id] || 0, s: +x.doneTs || 0})).sort((a, b) => (b.d + b.t).localeCompare(a.d + a.t) || b.s - a.s);
}
// Taler, die eine erledigte Aufgabe gebracht hat: g zusammen, b davon Serienbonus, s davon für kleine Schritte
function tlAuf(x) { const p = x.paid > 0 ? Math.floor(+x.paid) : 0, b = +x.sb > 0 ? Math.floor(+x.sb) : 0, s = (+x.sp > 0 ? Math.floor(+x.sp) : 0) * STP; return {g: p + b + s, b, s}; }
function tlZelle(x) {
  const t = tlAuf(x), n = [t.b && tsd(t.b) + ' Serienbonus', t.s && t.s + ' für Schritte'].filter(Boolean);
  return '<td class="num tlz">' + (t.g ? '<b>' + COIN + '+' + tsd(t.g) + '</b>' + (n.length ? '<small>davon ' + n.join(', ') + '</small>' : '') : 'keine') + '</td>';
}
function tlSumme(l) { const g = l.reduce((a, x) => a + tlAuf(x).g, 0); return g ? '<p class="mute tlsum">' + (l.length === 1 ? 'Für die erledigte Aufgabe hast du ' : 'Für alle ' + l.length + ' erledigten Aufgaben hast du zusammen ') + '<b>' + tsd(g) + ' Taler</b> bekommen.</p>' : ''; }
function chronLi(e) {
  if (e.mv) return chronMv(e);
  return '<li><div class="chr1"><span class="cht">' + (e.n ? esc(e.n) : 'Aufgabe') + '</span>' + (e.c ? '<b class="plus">+' + tsd(e.c) + ' Taler</b>' : '') + '</div>' +
    '<div class="chr2"><span class="chd">' + (e.d ? dLabel(e.d) : '') + (e.t ? ', ' + esc(e.t) : '') + '</span>' + (e.b ? '<span class="chb">davon ' + tsd(e.b) + ' Serienbonus</span>' : '') + '<span class="chm' + (e.m ? '' : ' none') + '">' + (e.m ? dur(e.m) + ' Lernzeit' : 'ohne erfasste Lernzeit') + '</span></div></li>';
}
const chronSum = (n, wt) => n ? n + ' Aufgabe' + (n === 1 ? '' : 'n') + ' erledigt, davon ' + wt + ' mit erfasster Lernzeit.' : 'Noch keine Aufgabe erledigt.';
function chronList(list, key) {
  const top = list.slice(0, 6), rest = list.slice(6);
  return (top.length ? '<ol class="chl">' + top.map(chronLi).join('') + '</ol>' : '') +
    (rest.length ? '<details class="chmore"' + (key ? ' data-ui="' + key + '"' + (ui[key] ? ' open' : '') : '') + '><summary class="disc">Ältere Einträge (' + rest.length + ')</summary><ol class="chl">' + rest.map(chronLi).join('') + '</ol></details>' : '');
}
function chronHtml() {
  const list = chronData(), mix = chronMix(list, wmRows(S.wm)), wn = wm7(S.wm, today());
  return '<section class="card chron"><div class="chhead"><h2>Chronik</h2><button type="button" class="info-dot" data-act="why" data-w="w-history" aria-label="Chronik erklären">i</button></div>' +
    '<p class="chsum">' + chronSum(list.length, list.filter(e => e.m > 0).length) + (wn ? ' ' + wmSum(wn) : '') + '</p>' + (mix.length ? chronList(mix, 'chron') : '<p class="mute">Sobald du eine Aufgabe abhakst, steht sie hier mit Datum und Uhrzeit.</p>') + '</section>';
}
