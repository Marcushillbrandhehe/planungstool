// Arbeitsfenster im Kalenderraster über die Uhrzeit verschieben. Es gilt nur für den gezeigten Tag, die Einstellungen bleiben. Jede Verschiebung steht in S.wm, das Arbeitstagebuch und die
// Chronik zeigen sie, auch bei den Nachbarn. S.wm: k Tag des Fensters, i Fenster (-1: gilt nicht mehr), n seine Nummer beim Verschieben
// (0: einziges Fenster), f von, t auf, e neues Ende, d und c: Tag und Uhrzeit, an denen verschoben wurde.
const WSTEP = 15, WMIN = 30, WMMAX = 300, WMDAYS = 14;
const GRIP = '<svg class="grip" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><circle cx="9" cy="5" r="1.8"/><circle cx="15" cy="5" r="1.8"/><circle cx="9" cy="12" r="1.8"/><circle cx="15" cy="12" r="1.8"/><circle cx="9" cy="19" r="1.8"/><circle cx="15" cy="19" r="1.8"/></svg>';
const WMICO = '<svg class="wmi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="9.5" cy="12" r="7"/><path d="M9.5 8.5V12l2.2 1.6M19 8.5l3 3.5-3 3.5M22 12h-4"/></svg>';
const wSort = (a, b) => rel(tMin(a.s)) - rel(tMin(b.s));
const winStd = () => S.set.wins.map((w, i) => ({s: w.s, e: w.e, i})).sort(wSort);
function wmOf(i, k) { const l = S.wm || []; for (let n = l.length - 1; n >= 0; n--) if (l[n].i === i && l[n].k === k) return l[n]; return null; }
// Fenster am Tag k, ohne Angabe heute. m: der Beginn aus den Einstellungen, wenn das Fenster an diesem Tag verschoben ist
// Ein früherer Tag kennt seine Fenster aus dem Tagesbild (v30).
function wins(k) { k = k || today(); const z = zOf(k); if (z) return z.f.map((w, i) => (w[2] ? {s: w[0], e: w[1], i, m: w[2]} : {s: w[0], e: w[1], i})).filter(w=>!z.f[w.i][3]).sort(wSort); return S.set.wins.map((w, i) => { const m = wmOf(i, k); return m ? {s: m.t, e: m.e, i, m: w.s} : {s: w.s, e: w.e, i}; }).filter(w=>!S.winSkip?.[k]?.includes(w.i)).sort(wSort); }
const winAt = (i, k) => i===FLEX_WIN ? flexWindow() : wins(k).find(w => w.i === i) || null;
const winLen = w => rel(tMin(w.e)) - rel(tMin(w.s));
const winPv = (k, v) => wins(k).map(w => (w.i === v.w ? Object.assign({}, w, {s: v.s, e: v.e, m: v.s === S.set.wins[v.w].s ? undefined : S.set.wins[v.w].s}) : w)).sort(wSort);
const wmWho = n => 'Arbeitsfenster' + (n ? ' ' + n : ''), wmNr = i => (S.set.wins.length > 1 ? i + 1 : 0);
const wmDay = k => { const t = today(); return k === t ? 'heute' : k === addD(t, 1) ? 'morgen' : k === addD(t, -1) ? 'gestern' : 'am ' + dLabel(k); };
const firstStart = k => wins(k)[0]?.s || S.set.wake;
function changeDayWindow(i,k,restore=false) {
  if(k<today() || !S.set.wins[i] || wmLock(i,k)) return;
  const skips=S.winSkip ||= {}, list=new Set(skips[k]||[]);
  if(restore) list.delete(i); else list.add(i);
  planFollow(()=>{ if(list.size) skips[k]=[...list]; else delete skips[k]; });
  save(); render();
  if(!restore) toast((wins(k).length?'Fenster entfernt.':'Freier Tag.')+' Aufgaben bleiben im Plan.', 'Rückgängig',()=>changeDayWindow(i,k,true));
}
function restoreWindows(k) {
  const box=g$('win-restore'), list=fixedBlocks() && k>=today()?S.winSkip?.[k]:null;
  const html=list?.length ? '<span>'+(wins(k).length?'Pausiert':'Freier Tag')+'</span>'+list.map(i=>'<button type="button" class="link" data-act="wrestore" data-w="'+i+'" data-k="'+k+'">'+S.set.wins[i].s+' – '+S.set.wins[i].e+' wiederherstellen</button>').join(''):'';
  if(box.innerHTML!==html) box.innerHTML=html;
}
function normWm(o) {
  const hs = v => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v), n = o.set && Array.isArray(o.set.wins) ? o.set.wins.length : 0;
  o.winSkip=Object.fromEntries(Object.entries(o.winSkip||{}).filter(([k,l])=>okD(k)&&Array.isArray(l)).map(([k,l])=>[k,[...new Set(l.filter(i=>Number.isInteger(i)&&i>=0&&i<n))]]).filter(([,l])=>l.length));
  o.wm = (Array.isArray(o.wm) ? o.wm : []).filter(m => m && typeof m === 'object' && okD(m.k) && okD(m.d) && hs(m.f) && hs(m.t) && hs(m.e) && hs(m.c))
    .map(m => ({k: m.k, i: Number.isInteger(m.i) && m.i >= 0 && m.i < n ? m.i : -1, n: Number.isInteger(m.n) && m.n > 0 && m.n < 100 ? m.n : 0, f: m.f, t: m.t, e: m.e, d: m.d, c: m.c})).slice(-WMMAX);
}
// Wohin Fenster i am Tag k passt, in Minuten ab dem Aufstehen: nicht in die Vergangenheit, nicht über ein anderes Fenster und
// spätestens eine halbe Stunde vor der Abschaltzeit. out: alle Viertelstunden, an denen es beginnen kann, dazu sein üblicher Beginn
function wmRoom(i, k) {
  const sd = rel(shutdown()), wk = tMin(S.set.wake), w = S.set.wins[i], len = winLen(w), nr = k === today() ? rel(nowMin()) : 0, out = [], std = rel(tMin(w.s));
  const bl = wins(k).filter(x => x.i !== i && winLen(x) > 0).map(x => [rel(tMin(x.s)), rel(tMin(x.e)), x.i]);
  const bad = s => { if (s < nr) return 'past'; if (s > sd - WMIN) return 'late'; const b = bl.find(b => s < b[1] && Math.min(s + len, sd) > b[0]); return b ? b[2] + 1 : ''; };
  for (let s = (WSTEP - wk % WSTEP) % WSTEP; s <= sd - WMIN; s += WSTEP) if (!bad(s)) out.push(s);
  if (!bad(std) && !out.includes(std)) out.push(std);
  return {len, sd, wk, bad, out};
}
const wmBadTxt = b => (b === 'past' ? 'Diese Uhrzeit ist schon vorbei.' : b === 'late' ? 'Es muss mindestens 30 Minuten vor der Abschaltzeit um ' + hm(shutdown()) + ' beginnen.' : b ? 'Das überschneidet sich mit Arbeitsfenster ' + b + '.' : '');
const wmLock = (i, k) => { const p = phase(); return S.timer && k === today() && p.k === 'work' && p.w.i === i ? 'In diesem Arbeitsfenster läuft gerade eine Einheit. Beende sie, dann kannst du es verschieben.' : ''; };
const wmSeen = () => S.nbs.length > 0 || !!(LV && LV.on);
// Fenster i am Tag k auf s (Minuten ab dem Aufstehen) legen und festhalten
function winMove(i, k, s) {
  const w = S.set.wins[i], old = w && winAt(i, k); if (!old) return false;
  const R = wmRoom(i, k), t = hm(s + R.wk), e = hm(Math.min(s + R.len, R.sd) + R.wk), td = today(), c = hm(nowMin()), nr = rel(nowMin()); if (t === old.s) return false;
  const bak = JSON.stringify(S.wm), first = firstStart(k), d = S.days[k], plan = d ? d.plan : null, m = wmOf(i, k), quick = m && m.d === td && Math.abs(nr - rel(tMin(m.c))) <= 10;
  // zurück auf die übliche Zeit: dann ist nichts verschoben. Kurz hintereinander verschoben zählt als einmal.
  if (t === w.s) S.wm = S.wm.filter(x => x.i !== i || x.k !== k);
  else if (quick && m.f === t) S.wm = S.wm.filter(x => x !== m);
  else if (quick) { m.t = t; m.e = e; m.c = c; }
  else S.wm.push({k, i, n: wmNr(i), f: old.s, t, e, d: td, c});
  if (S.wm.length > WMMAX) S.wm = S.wm.slice(-WMMAX);
  // Der geplante Start zieht nur mit, wenn das erste Fenster noch nicht begonnen hatte. Sonst zählt die Verspätung.
  if (d && !d.first && d.plan === first && (k > td || nr < rel(tMin(first)))) d.plan = firstStart(k);
  save(); render();
  const cut = R.len - (R.sd - s), who = wmWho(wmNr(i));
  toast(who + (t === w.s ? ' beginnt ' + wmDay(k) + ' wieder um ' + t + '.' : ' geht ' + wmDay(k) + ' jetzt von ' + t + ' bis ' + e + '.' + (cut > 0 ? ' Durch die Abschaltzeit fallen ' + dur(cut) + ' weg.' : '') + ' Das steht jetzt im Arbeitstagebuch und in deiner Chronik' + (wmSeen() ? ', auch im geteilten Code oder über die Live-ID.' : '.')), 'Rückgängig', () => {
    S.wm = JSON.parse(bak); normWm(S); if (plan != null && S.days[k]) S.days[k].plan = plan; save(); render();
  });
  return true;
}
// Zeiten in den Einstellungen geändert oder Fenster gelöscht: Verschiebungen ab heute gelten dann nicht mehr, im Tagebuch bleiben sie stehen
function wmVoid(i) { const t = today(); S.wm.forEach(m => { if (m.i === i && m.k >= t) m.i = -1; }); }
function wmDrop(i) { S.wm.forEach(m => { if (m.i === i) m.i = -1; else if (m.i > i) m.i--; }); }
// Fähnchen, die noch am Beginn des ersten Arbeitsfensters stehen, ziehen mit, wenn sich die Fenster in den Einstellungen ändern
function planFollow(fn) {
  const t = today(), nr = rel(nowMin()), l = Object.keys(S.days).filter(k => { const d = S.days[k]; return k >= t && !d.first && d.plan === firstStart(k) && (k > t || nr < rel(tMin(d.plan))); });
  const r = fn(); l.forEach(k => { S.days[k].plan = firstStart(k); }); return r;
}
function winAll(i, k) {
  const m = winAt(i, k), w = S.set.wins[i]; if (!m || !m.m) return;
  const wk = tMin(S.set.wake), a = rel(tMin(m.s)), z = Math.min(a + winLen(w), 1439), c = winStd().find(x => x.i !== i && a < rel(tMin(x.e)) && z > rel(tMin(x.s)));
  if (c) { toast('Für jeden Tag geht das nicht, es überschneidet sich mit Arbeitsfenster ' + (c.i + 1) + '. Ändere zuerst dessen Zeit in den Einstellungen.'); return; }
  const bak = JSON.stringify(S.wm), o = [w.s, w.e]; planFollow(() => { w.s = m.s; w.e = hm(z + wk); wmVoid(i); });
  closeDlg(); save(); render();
  toast(wmWho(wmNr(i)) + ' geht ab jetzt jeden Tag von ' + w.s + ' bis ' + w.e + '.', 'Rückgängig', () => { if (S.set.wins[i] !== w) return; planFollow(() => { w.s = o[0]; w.e = o[1]; S.wm = JSON.parse(bak); normWm(S); }); save(); render(); });
}
// Kleines Fenster zum Arbeitsfenster: Beginn als Uhrzeit, für die Tastatur und für genaue Zeiten. ui.wq = {i, k, v Eingabe}
const wqRel = () => { const q = ui.wq; return q && calT(q.v) ? rel(tMin(q.v)) : null; };
const wqPv = () => { const q = ui.wq, s = wqRel(); if (s == null || q.k !== dkey() || wmLock(q.i, q.k)) return null; const R = wmRoom(q.i, q.k); return hm(s + R.wk) === winAt(q.i, q.k).s || R.bad(s) ? null : {w: q.i, s: hm(s + R.wk), e: hm(Math.min(s + R.len, R.sd) + R.wk)}; };
function winHtml() {
  const {i, k} = ui.wq, w = winAt(i, k), st = S.set.wins[i], why = wmLock(i, k), td = k === today(), lk = (act, t) => '<button type="button" class="link" data-act="' + act + '">' + t + '</button>', back = w.m && !wmRoom(i, k).bad(rel(tMin(st.s)));
  return '<div class="qtop"><h2 id="dlg-h">' + wmWho(wmNr(i)) + '</h2><span class="qday">' + (td ? 'heute' : dRel(k)) + '</span>' + qxBtn + '</div>' +
    '<p class="tqm"><b>' + w.s + ' bis ' + w.e + '</b>' + (w.m ? '<span>sonst ' + st.s + ' bis ' + st.e + '</span>' : '') + '</p>' +
    (why ? '<p class="qnote hotn">' + why + '</p>' : '<form id="wf" class="qform" novalidate><div class="q2"><div><label for="w-s">Neuer Beginn</label><input type="time" id="w-s" step="900" value="' + esc(ui.wq.v) + '"></div><div class="wend"><span>Neues Ende</span><output id="w-e" for="w-s"></output></div></div><p class="qhint" id="w-hint" aria-live="polite"></p>' +
      '<p class="qacts"><button type="submit" class="btn pri">Verschieben</button>' + (back ? lk('wback', 'Zurück auf ' + st.s) : '') + (w.m ? lk('wall', 'Für jeden Tag übernehmen') : '') + '</p></form>') +
    (why || k<today() ? '' : '<details class="wremove"><summary>Entfernen</summary><p>Die Aufgaben bleiben erhalten. Ohne Fenster kannst du sie neu einplanen.</p><div class="qacts"><button type="button" class="btn" data-act="wskip">Nur für diesen Tag</button>'+(S.set.wins.length>1&&!wmLock(i,today())?'<button type="button" class="btn" data-act="delwin" data-w="'+i+'">Für alle Tage</button>':'')+'</div></details>') +
    '<p class="qnote">Verschieben gilt nur für diesen Tag. Es steht danach im Arbeitstagebuch und in deiner Chronik' + (wmSeen() ? ', auch im geteilten Code oder über die Live-ID.' : '.') + '' + '</p>';
}
function winOpen(i) {
  const w = winAt(i, dkey()); if (!w) return;
  ui.wq = {i, k: dkey(), v: w.s}; popOpen(winHtml()); winHint();
  const f = g$('w-s') || document.querySelector('#dlg button'); if (f) f.focus({preventScroll: true});
}
function winHint() {
  const q = ui.wq, h = g$('w-hint'), o = g$('w-e'); if (!q || !h) return;
  const s = wqRel(), R = wmRoom(q.i, q.k), same = q.v === winAt(q.i, q.k).s, b = s == null || same ? '' : R.bad(s), cut = s == null ? 0 : R.len - (R.sd - s);
  o.textContent = s == null || b ? '' : hm(Math.min(s + R.len, R.sd) + R.wk);
  const t = s == null ? 'Gib eine Uhrzeit an.' : b ? wmBadTxt(b) : cut > 0 && !same ? 'Durch die Abschaltzeit um ' + hm(shutdown()) + ' fallen ' + dur(cut) + ' weg.' : '';
  if (h.textContent !== t) h.textContent = t;
}
function winSync() { ui.wq.v = g$('w-s').value.slice(0, 5); winHint(); }
function winSubmit() {
  const q = ui.wq, f = g$('w-s'); if (!q || !f) return; ui.wq.v = f.value.slice(0, 5);
  const s = wqRel(), b = s == null || q.v === winAt(q.i, q.k).s ? '' : wmRoom(q.i, q.k).bad(s);
  if (s == null || b) { winHint(); f.focus(); return; }
  closeDlg(); winMove(q.i, q.k, s); const t = document.querySelector('#day-grid .dg-times'); if (t) t.focus({preventScroll: true});
}
const wmRows = l => (l || []).map(m => ({mv: 1, d: m.d, t: m.c, k: m.k, n: m.n, f: m.f, to: m.t}));
const chronMix = (a, b) => (b.length ? a.concat(b).sort((p, q) => (q.d + q.t).localeCompare(p.d + p.t)) : a);
const chronMv = e => '<li class="chmv"><div class="chr1"><span class="cht">' + WMICO + wmWho(e.n) + ' verschoben</span></div><div class="chr2"><span class="chd">' + dLabel(e.d) + (e.t ? ', ' + esc(e.t) : '') + '</span><span class="chw">' + (e.k === e.d ? '' : 'für ' + dLabel(e.k) + ' ') + 'von ' + esc(e.f) + ' auf ' + esc(e.to) + '</span></div></li>';
const wm7 = (l, t) => (l || []).filter(m => m.d > addD(t, -7) && m.d <= t).length;
const wmSum = n => (n ? 'Arbeitsfenster in den letzten 7 Tagen ' + (n === 1 ? 'einmal' : n + ' Mal') + ' verschoben.' : '');
// für Code und Live: höchstens zwölf aus den letzten zwei Wochen, neueste zuerst
const wmOut = () => S.wm.filter(m => m.d > addD(today(), -WMDAYS)).slice(-12).reverse().map(m => [m.d, m.c, m.k, m.n, m.f, m.t]);
function wmIn(l) {
  const hs = v => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
  const o = (Array.isArray(l) ? l : []).slice(0, 20).filter(m => Array.isArray(m) && okD(m[0]) && hs(m[1]) && okD(m[2]) && hs(m[4]) && hs(m[5])).map(m => ({d: m[0], c: m[1], k: m[2], n: Number.isInteger(m[3]) && m[3] > 0 && m[3] < 100 ? m[3] : 0, f: m[4], t: m[5]}));
  return o.length ? o : undefined;
}
function wmDiary(t) {
  const l = S.wm.slice().reverse(), up = l.filter(m => m.k >= t).sort((a, b) => a.k.localeCompare(b.k)), old = l.filter(m => m.k < t).slice(0, 30), n = wm7(S.wm, t);
  const cap = s => s.replace(/^./, c => c.toUpperCase()), li = m => '<li><b>' + cap(wmDay(m.k).replace(/^am /, '')) + ', ' + wmWho(m.n) + '</b><span>von ' + m.f + ' auf ' + m.t + '</span><small>verschoben ' + wmDay(m.d) + ' um ' + m.c + '</small></li>', ul = a => '<ul class="dymv">' + a.map(li).join('') + '</ul>';
  return '<div class="dysec"><p class="dyl">Verschobene Arbeitsfenster</p>' + (up.length ? ul(up) : '') +
    (n || up.length ? '' : '<p class="mute small">' + (old.length ? 'In den letzten 7 Tagen keins.' : 'Bisher keins.') + ' Über den Stift im Kalenderraster kannst du den Beginn verschieben.</p>') + (n ? '<p class="mute small">' + wmSum(n) + '</p>' : '') +
    (old.length ? '<details class="chmore" data-ui="wmold"' + (ui.wmold ? ' open' : '') + '><summary class="disc">Frühere Tage (' + old.length + ')</summary>' + ul(old) + '</details>' : '') + '</div>';
}
function lastWin() { const ws = winStd(); return ws.reduce((a, w) => rel(tMin(w.e)) > rel(tMin(a.e)) ? w : a, ws[0]); }
function phase() {
  if (S.set.unplanned) return {k:'free'};
  const t = rel(nowMin()), sd = rel(shutdown()), ws = wins(), st = w => rel(tMin(w.s));
  if (t >= rel(tMin(S.set.bed))) return {k: 'sleep'};
  if (t >= sd) return {k: 'shutdown'};
  if (!fixedBlocks()) return {k:'free'};
  const cur = ws.find(w => t >= st(w) && t < rel(tMin(w.e)));
  if (cur) return {k: 'work', w: cur, last: !ws.some(x => st(x) > st(cur) && st(x) < sd)};
  const next = ws.find(w => st(w) > t && st(w) < sd);
  if (!next) return {k: 'free'};
  return ws.some(w => st(w) <= t) ? {k: 'pause', next} : {k: 'morning', next};
}
function mode() { return phase().k; }
function day(k) {
  k = k || today();
  if (!S.days[k]) S.days[k] = {plan:S.set.unplanned ? null : firstStart(k), first:null, units:[], prod:0, prodBy:null, extraUntil:null, extraUsed:false, phone:null, alarm:false, noted:false};
  return S.days[k];
}
// Arbeitstagebuch: produktive Zeit wird am Vortag geplant (prod in Minuten, prodBy = Tag des Eintrags)
const PRODS = [...Array(20)].map((_, i) => (i + 1) * 30);
// timerMins ist die gemessene Lernzeit, sie zählt für die Lernserie. Zur produktiven Zeit gehören auch abgehakte Tagesanteile (d.shares).
const timerMins = d => ((d && d.units) || []).reduce((a, u) => a + (u.min || 0), 0);
const shareMins = d => ((d && d.shares) || []).reduce((a, s) => a + s.m, 0);
const prodMins = d => timerMins(d) + shareMins(d);
