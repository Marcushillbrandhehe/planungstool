// Startuhrzeit einer Aufgabe im Arbeitsfenster (v31, 2026-12-22, zum Beispiel 09:45 im Fenster 9 bis 12), freiwillig: x.at. Ohne Uhrzeit ordnet das Tool
// die Aufgabe wie bisher selbst ein. x.at gilt für die übliche Lage des Fensters: Ist es an einem Tag verschoben, zieht der Start mit. Liegt er
// nach einer Änderung in den Einstellungen nicht mehr im Fenster, zählt er nicht. Alle Rechnungen in Minuten ab dem Aufstehen.
const atShift = w => (w.m ? rel(tMin(w.s)) - rel(tMin(w.m)) : 0), winEnd = w => w.flex ? 1440 : Math.min(rel(tMin(w.e)), eveningStart());
// Vor ihrer Startuhrzeit erledigt: Die Zeit ist hinfällig, die Aufgabe steht wie jede erledigte vorn im Fenster.
function atRel(x, w) { if (!calT(x.at) || (x.done && calT(x.doneT) && rel(tMin(x.doneT)) < rel(tMin(x.at)) + atShift(w))) return null; const v = rel(tMin(x.at)) + atShift(w); return v >= rel(tMin(w.s)) && v < winEnd(w) ? v : null; }
// Uhrzeit am Tag k, leer ohne festen Start, und umgekehrt der Wert, der gespeichert wird
function atOf(x, k) { const w = x.win == null ? null : winAt(x.win, k), v = w && atRel(x, w); return v == null ? '' : hm(v + tMin(S.set.wake)); }
// Die Uhrzeit, zu der sie im Zeitstrahl wirklich beginnt: Ist die gewünschte belegt, zählt der nächste freie Platz
function atNow(x, k) { if (!atOf(x, k)) return ''; const p = dayPlan(k).find(q => q.w.i === x.win), it = p && p.items.find(i => i.x.id === x.id); return it && it.at != null && it.a < p.z ? hm(it.a + tMin(S.set.wake)) : ''; }
const atStd = (t, w) => hm(rel(tMin(t)) - atShift(w) + tMin(S.set.wake));
const winFor = (t, k) => {
  if (!fixedBlocks()) return flexWindow();
  const r=rel(tMin(t));
  return wins(k).find(w=>r>=rel(tMin(w.s)) && r<winEnd(w)) || null;
};
function atBad(t, k) {
  if (!calT(t) || winFor(t, k)) return '';
  const l = wins(k).filter(w => winEnd(w) > rel(tMin(w.s))).map(w => w.s + ' bis ' + w.e);
  return 'Um ' + t + ' ist kein Arbeitsfenster.' + (l.length ? (l.length > 1 ? ' Deine Fenster gehen von ' : ' Dein Fenster geht von ') + listDe(l) + '.' : '');
}
// Feld „Start um“ mit „leeren“, sobald eine Uhrzeit darin steht
const atFld = (id, v, by) => '<div class="qal"><label for="' + id + '">Start um</label><span class="al"' + (v ? ' hidden' : '') + '>optional</span><button type="button" class="link atx" data-act="atclr" data-f="' + id + '" aria-label="Startuhrzeit leeren"' + (v ? '' : ' hidden') + '>leeren</button></div><input type="time" id="' + id + '" step="300" value="' + esc(v) + '"' + (by ? ' aria-describedby="' + by + '"' : '') + '>';
function atTgl(f) { const b = f.parentNode.querySelector('.atx'), on = !!f.value || f.validity.badInput; b.hidden = !on; b.previousElementSibling.hidden = on; }
// halb getippt, zum Beispiel „09:--“
const atHalf = f => (f && f.validity.badInput ? 'Die Startuhrzeit ist noch nicht vollständig.' : '');
// Uhrzeit und Fenster gehören zusammen: Eine Uhrzeit wählt ihr Fenster. Ein anderes Fenster leert die Uhrzeit, wenn sie nicht hineinpasst.
function atSync(t) {
  const p = t.id.slice(0, 2), we = g$(p + 'win'), ae = g$(p + 'at'), v = ae.value.slice(0, 5), w = calT(v) ? winFor(v, p === 'e-' ? ui.ek : dkey()) : null;
  if (we && calT(v)) { if (t === ae) { if (w) we.value = String(w.i); } else if (!w || String(w.i) !== we.value) ae.value = ''; }
  atTgl(ae);
}
// Was mit einer Startuhrzeit nicht aufgeht, in einem Satz. p Fenster aus dayPlan, id Aufgabe
function atNote(p, id, k) {
  const it = p && p.items.find(i => i.x.id === id); if (!it || it.at == null) return '';
  const wk = tMin(S.set.wake), t = hm(it.at + wk), on = v => v[0] <= it.at && v[1] > it.at, nm = x => '„' + (x.title.length > 40 ? x.title.slice(0, 39).trim() + '…' : x.title) + '“';
  if (it.clash) return 'Die gewählte Zeit ist belegt. Wähle im Kalenderraster eine andere Zeit.';
  if (it.a >= p.z) return 'Ab ' + t + ' ist in diesem Fenster kein Platz mehr.';
  if (it.a > it.at) { const b = p.blk.find(v => on(v) && v[2]), o = p.items.find(i => i !== it && i.parts.some(on)); return 'Um ' + t + (b ? ' hast du ' + calQ(b[2]) : ' liegt schon ' + (o ? nm(o.x) : 'eine Aufgabe')) + '. Diese Aufgabe startet deshalb um ' + hm(it.a + wk) + '.'; }
  const n = p.items.find(i => i !== it && i.at != null && i.at >= it.at && i.at < it.z && i.a > i.at);
  return n ? nm(n.x) + ' startet dadurch erst um ' + hm(n.a + wk) + '.' : it.z > p.z ? 'Das Fenster endet um ' + hm(p.z + wk) + '. Die Aufgabe passt nicht mehr ganz hinein.' : k === today() && !it.x.done && it.a < rel(nowMin()) - 5 ? t + ' ist heute schon vorbei.' : '';
}
function dayPlan(k, skipId, o) {
  const t = today(), u = Math.max(5, +S.set.unit || 20); k = k || t;
  const old = k < t, mins = old ? dayMins(k) : taskMins(), run = S.timer && !old ? S.timer.id : '';
  const xs = old ? dayTasks(k).filter(x => x.win===FLEX_WIN || wins(k).some(w => w.i === x.win)) : S.tasks.filter(x => x.id !== skipId && x.win != null && (S.set.wins[x.win] || x.win===FLEX_WIN) && (x.done ? x.doneAt === k : k === t ? x.plan <= t : x.plan === k));
  if (o && o.x) xs.push(o.x);
  const booked = new Map();
  for (const x of xs) {
    const b = barBooking(x,k);
    if (b) booked.set(x,b);
  }
  const ord = x => (x.done ? 0 : x.id === run ? 1 : 2);
  let bl = calBlk(k);
  // Geplante Pausen halten Zeit frei wie Termine, ziehen aber keine Wegzeit nach sich.
  const rests = pauseBlk(k);
  if (o && o.pv) bl = bl.filter(v => v[2].id !== o.ed).concat([[o.pv[0], o.pv[1], null]]).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const cal = bl; bl = [...cal, ...rests].sort(gridSort);
  const plan = (o && o.wv ? winPv(k, o.wv) : wins(k)).map(w => {
    const a = rel(tMin(w.s)), z = Math.max(a, winEnd(w));
    const its = xs.filter(x => x.win === w.i && !booked.has(x)).sort((p, q) => ord(p) - ord(q) || (ord(p) ? rank(p) - rank(q) || q.bor - p.bor : (+p.doneTs || 0) - (+q.doneTs || 0)));
    // Termine nehmen Zeit aus dem Fenster; Aufgaben füllen die freien Stücke der Reihe nach und werden am Termin geteilt
    const fr = calFree(a, z, bl), blk = bl.filter(v => v[1] > a && v[0] < z).map(v => [Math.max(a, v[0]), Math.min(z, v[1]), v[2]]);
    const cap = fr.reduce((q, p) => q + p[1] - p[0], 0);
    // Aufgaben mit Startuhrzeit liegen zuerst. Die übrigen füllen die freien Stücke der Reihe nach, jede das erste, in das sie ganz passt. Ein Termin
    // teilt eine Aufgabe, eine andere Aufgabe nur, wenn sonst kein Platz ist. Was nicht mehr passt, läuft hinten über.
    let fp = fr.map(p => [p[0], p[1]]), ov = z, used = 0; const fix = [], items = [], at = new Map(its.map(x => [x, atRel(x, w)]));
    // Fest bestätigte Teilzeiten vor der automatischen Verteilung reservieren.
    for (const [x,b] of booked) {
      for (const slot of barReserve(b,w,fp,cal)) {
        const {a:start,z:end,index,before,clash} = slot;
        const parts = clash ? [] : [[start,end]], d = end-start;
        fix.push(...parts);
        if (!clash) used += d;
        const measured = Math.max(0,(mins[x.id] || 0) - before - (b.measured || 0));
        items.push({x,a:clash?z:start,z:clash?z:end,d,m:measured,parts,at:start,clash,index});
      }
    }
    const put = (x, ok) => {
      const d = portionDuration(x) || u, f = at.get(x), parts = []; let r = d;
      for (const p of fp) { if (r <= 0) break; if (!ok(p)) continue; const n = Math.min(r, p[1] - p[0]); parts.push([p[0], p[0] + n]); p[0] += n; r -= n; }
      fp = fp.filter(p => p[1] > p[0]); if (r > 0) { parts.push([ov, ov + r]); ov += r; }
      if (f != null) fix.push(...parts); used += d;
      items.push({x, a: parts[0][0], z: parts[parts.length - 1][1], d, m: mins[x.id] || 0, parts, at: f});
    };
    xs.filter(x => at.get(x) != null).sort((p, q) => at.get(p) - at.get(q)).forEach(x => { const v = at.get(x); fp = fp.flatMap(p => (p[0] < v && p[1] > v ? [[p[0], v], [v, p[1]]] : [p])); put(x, p => p[0] >= v); });
    // Stücke zwischen zwei fest liegenden Aufgaben gehören zusammen
    const gr = p => fix.reduce((n, f) => n + (f[0] < p[0] ? 1 : 0), 0);
    its.filter(x => at.get(x) == null).forEach(x => { const s = []; fp.forEach(p => { const g = gr(p); s[g] = (s[g] || 0) + p[1] - p[0]; }); const g = s.findIndex(m => m >= (portionDuration(x) || u)); put(x, g < 0 ? () => true : p => gr(p) === g); });
    items.sort((p, q) => p.a - q.a);
    return {w, a, z, items, used, cap, blk, left: fp};
  });
  return addFlexTasks(plan,xs,booked,cal,mins,rests);
}
const PLUS = '<svg class="pl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>';
// Tag im Tageskalender: heute oder mit den Pfeilen ein anderer Tag, höchstens zwei Wochen voraus und zurück bis zum ersten Eintrag
const DKMAX = 13;
const dkey = () => (view === 'heute' && (!focusOn() || hoOn()) && ui.dk ? ui.dk : today());
// offene Aufgaben eines Tages, heute mit allem, was liegen geblieben ist
const dkOpen = k => S.tasks.filter(x => !x.done && (k === today() ? x.plan <= k : x.plan === k));
const noWin = k => dkOpen(k).filter(x => x.win == null || !winAt(x.win,k)).sort((a, b) => rank(a) - rank(b) || b.bor - a.bor);
const durK = m => (m > 60 && m % 60 ? Math.floor(m / 60) + ':' + pad(m % 60) + ' Std' : dur(m));
const prodReached = d => d.prod > 0 && prodMins(d) >= d.prod;
const hc = m => Math.floor(m / 60) + ':' + pad(m % 60);
function startInfo(d) {
  const first = tMin(d.first), buf = S.set.buffer, p = tMin(d.plan);
  if (p == null) return {st: 'gestartet', stc: '', on: true};
  const dl = first - p;
  return {st: dl <= 0 ? 'pünktlich' : dl <= buf ? 'pünktlich (im Puffer)' : '+' + dl + ' Min', stc: dl <= buf ? 'ok' : 'late', on: true};
}
// Zeitstrahl als Arbeitstagebuch (v30, 2026-12-22): Unter dem Plan liegen die echten Lerneinheiten zur echten Uhrzeit, der geplante Start
// ist ein Fähnchen, die produktive Zeit ein Balken darunter. Mit dem Pfeil nach links stehen frühere Tage da, wie sie waren.
// Tagesbild: Ein Plan ändert sich später noch, Aufgaben werden verschoben, umbenannt oder gelöscht, Fenster neu eingestellt. Deshalb merkt
// sich jeder Tag beim Speichern seinen Stand in S.days[k].z: w Aufstehen, b Schlafenszeit, f Fenster [von, bis, üblicher Beginn, falls
// verschoben], p Aufgaben [id, Fenster oder -1, Titel, Projekt, Dauer, 0 offen 1 erledigt 2 verschoben, Startuhrzeit]. Es bleibt auf diesem Gerät.
const ZMAX = 40;
const zOf = k => { const d = k < today() ? S.days[k] : null; return (d && d.z) || null; };
// an Tag k mit dem Dialog verschoben und bis heute nicht an diesem Tag erledigt
const ppOn = (x, k) => (x.ppLog || []).some(l => l && l.d === k) && (x.done ? x.doneAt > k : x.plan > k);
function daySnap() {
  const t = today(), d = S.days[t]; if (!d) return;
  const p = [], fit = x => x.win != null && !!winAt(x.win,t), row = (x, w, s) => p.push([x.id, w, String(x.title || '').slice(0, 80), projOf(x).slice(0, 40), +x.dur || 0, s].concat(w >= 0 && calT(x.at) ? [x.at] : []));
  if (d.bookings) d.bookings = d.bookings.filter(b=>S.tasks.some(x=>x.id===b.id && barBooking(x,t)===b && (x.done ? x.doneAt===t : x.plan<=t)));
  dayPlan(t).forEach(q => q.items.forEach(i => { if (!i.index) row(i.x, q.w.i, i.x.done ? 1 : 0); }));
  for (const x of S.tasks) {
    if (x.done ? x.doneAt === t : x.plan <= t) { if (!fit(x)) row(x, -1, x.done ? 1 : 0); }
    else if (ppOn(x, t)) row(x, fit(x) ? x.win : -1, 2);
  }
  d.z = {w: S.set.wake, b: S.set.bed, offAt:S.set.offAt, unplanned:S.set.unplanned, f: S.set.wins.map((w, i) => { const m = wmOf(i, t); return S.winSkip?.[t]?.includes(i) ? [w.s,w.e,null,true] : m ? [m.t, m.e, w.s] : [w.s, w.e]; }), p: p.slice(0, ZMAX)};
}
function normZ(z) {
  if (!z || typeof z !== 'object' || !calT(z.w) || !calT(z.b) || !Array.isArray(z.f) || !Array.isArray(z.p)) return null;
  const f = z.f.slice(0, MAXWIN).filter(w => Array.isArray(w) && calT(w[0]) && calT(w[1])).map(w => w[3]===true ? [w[0],w[1],null,true] : (calT(w[2]) ? [w[0], w[1], w[2]] : [w[0], w[1]]));
  if (!f.length && !z.unplanned) return null;
  const p = z.p.slice(0, ZMAX).filter(a => Array.isArray(a) && typeof a[0] === 'string').map(a => [a[0], Number.isInteger(a[1]) && (f[a[1]] || a[1]===FLEX_WIN) ? a[1] : -1, String(a[2] == null ? '' : a[2]).slice(0, 80), String(a[3] == null ? '' : a[3]).slice(0, 40), a[4] > 0 && a[4] <= 1440 ? Math.round(a[4]) : 0, a[5] === 1 || a[5] === 2 ? a[5] : 0].concat(calT(a[6]) ? [a[6]] : []));
  return {w: z.w, b: z.b, offAt:calT(z.offAt)?z.offAt:undefined, unplanned:z.unplanned===true, f, p};
}
