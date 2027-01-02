// Zahlen hochzählen lassen, nach dem Rendern, gut eine Sekunde lang
function rvCount(root) {
  const els = [...root.querySelectorAll('.cu')];
  if (!els.length) return;
  const g = rvGen, t0 = performance.now(), D = 800;
  const step = now => {
    if (g !== rvGen) return;
    let busy = false;
    for (const el of els) {
      const to = +el.dataset.to, d = +el.dataset.dec || 0, p = Math.max(0, Math.min(1, (now - t0 - (+el.dataset.del || 0)) / D));
      const v = to * (1 - Math.pow(1 - p, 3)), f = Math.pow(10, d);
      el.textContent = cuF(p >= 1 ? to : Math.floor(v * f) / f, d);
      if (p < 1) busy = true;
    }
    if (busy) requestAnimationFrame(step);
  };
  step(t0);
}
// nach jedem Rendern des Rückblicks: Aufbau-Animation nur, wenn geöffnet oder umgeschaltet wurde
function rvAfter(el) {
  rvGen++;
  const on = rvFx === 'all' && !RM();
  rvFx = '';
  el.classList.toggle('rvin', on);
  if (on) rvCount(el);
}
// Tage/Wochen: Säulen gleiten von der alten in die neue Höhe (rechtsbündig zugeordnet, jüngste zu jüngster)
function lzGlide(old) {
  const box = document.querySelector('.lzbox');
  if (!box || !old.length || RM()) return;
  const bs = [...box.querySelectorAll('.vbar')], n = bs.length, m = old.length;
  if (!n) return;
  bs.forEach((b, i) => { const j = m - n + i; b.dataset.h = b.style.height; b.style.transition = 'none'; b.style.height = j >= 0 ? old[j] : '0%'; });
  void box.offsetHeight;
  box.classList.add('lzgl');
  bs.forEach(b => { b.style.transition = 'height .6s cubic-bezier(.25,.8,.25,1)'; b.style.height = b.dataset.h; });
  setTimeout(() => { bs.forEach(b => { b.style.transition = ''; }); box.classList.remove('lzgl'); }, 800);
}
function vRueck() {
  const t = today(), ks = [...Array(7)].map((_, i) => addD(t, i - 6));
  const rows = ks.map(k => ({k, sd: sdOf(k), bd: bdOf(k)}));
  const sds = rows.filter(r => r.sd != null).map(r => Math.max(0, r.sd));
  const bds = rows.filter(r => r.bd != null).map(r => r.bd);
  const punct = rows.filter(r => r.sd != null && r.sd <= S.set.buffer).length;
  const late = rows.filter(r => r.sd != null && r.bd != null && r.bd > 30), ok = rows.filter(r => r.sd != null && r.bd != null && r.bd <= 30);
  let title = 'Noch zu wenige Einträge für einen Vergleich von Schlaf und Start';
  if (late.length && ok.length) {
    const diff = avg(late.map(r => Math.max(0, r.sd))) - avg(ok.map(r => Math.max(0, r.sd)));
    title = diff > 0 ? 'Nach späten Nächten startest du im Schnitt ' + diff + ' Min später' : 'Späte Nächte verzögern deinen Start diese Woche nicht';
  }
  const pps = S.tasks.flatMap(x => x.ppLog || []).filter(p => p.d >= ks[0] && p.d <= t);
  const counts = REASONS.map(r => ({r, n: pps.filter(p => p.r === r.id).length})).filter(c => c.n).sort((a, b) => b.n - a.n);
  const top = Math.max(60, ...rows.map(r => Math.max(r.sd || 0, r.bd || 0)));
  const max = Math.ceil(top / 30) * 30;
  const w = v => (Math.max(0, v) / max * 100).toFixed(1) + '%';
  const bar = (v, c, lbl, i) => v == null ? '<div class="bar na" title="' + lbl + ': kein Eintrag"></div>' : '<div class="bar ' + c + '" style="width:' + w(v) + ';--i:' + i + '" title="' + lbl + ': ' + sign(v) + '"></div>';
  const chart = rows.map((r, i) => '<div class="wkrow"><div class="wkday">' + dLabel(r.k) + '</div><div class="bars">' + bar(r.sd, 's', 'Startverzögerung', i) + bar(r.bd, 'b', 'Zubettgehen in der Nacht davor', i) + '</div></div>').join('');
  const maxN = counts.length ? counts[0].n : 1;
  const a1 = avg(sds), a2 = avg(bds);
  const sw = '<div class="rvswitch" role="group" aria-label="Ansicht im Rückblick"><button type="button" data-act="rvtab" data-t="aufg" aria-pressed="' + (ui.rv === 'aufg') + '">Aufgaben</button><button type="button" data-act="rvtab" data-t="buch" aria-pressed="' + (ui.rv === 'buch') + '">Arbeitstagebuch</button><button type="button" data-act="rvtab" data-t="woche" aria-pressed="' + (ui.rv === 'woche') + '">Start und Schlaf</button></div>';
  if (ui.rv === 'aufg') return sw + vAufgaben();
  if (ui.rv === 'buch') return sw + vBuch();
  return sw + '<h2 class="finding" id="rv-woche">' + title + '</h2>' + wkTiles(rows, sds, punct, a1, a2) +
  '<div class="rgrid"><section class="chartbox"><h3>Start und Schlaf der letzten sieben Tage</h3>' +
  '<div class="lg"><span><i style="background:var(--sun)"></i>Start später als geplant</span><span><i style="background:var(--moon)"></i>Zubettgehen später als geplant (Nacht davor)</span></div>' + chart +
  '<div class="axis"><span></span><div><span>0 Min</span><span>' + max / 2 + ' Min</span><span>' + max + ' Min</span></div></div>' +
  '<details class="tv"><summary class="disc">Als Tabelle</summary><div class="tbl"><table><thead><tr><th>Tag</th><th class="num">Startverzögerung</th><th class="num">Zubettgehen</th></tr></thead><tbody>' +
  rows.map(r => '<tr><td>' + dLabel(r.k) + '</td><td class="num">' + (r.sd == null ? 'keine Angabe' : sign(r.sd)) + '</td><td class="num">' + (r.bd == null ? 'keine Angabe' : sign(r.bd)) + '</td></tr>').join('') + '</tbody></table></div></details></section>' +
  '<section class="chartbox"><h3>Warum du verschoben hast</h3>' + (pps.length ? '<p class="mute small vsum">' + pps.length + ' Verschiebung' + (pps.length === 1 ? '' : 'en') + ' in den letzten sieben Tagen</p>' : '') + (counts.length ? counts.map((c, i) => '<div class="rsn"><span class="rt">' + esc(c.r.t) + '</span><span class="rn">' + c.n + '×</span><div class="rb" style="width:' + (c.n / maxN * 100).toFixed(0) + '%;--i:' + i + '"></div></div>').join('') : '<p class="mute">Diese Woche hast du nichts verschoben.</p>') +
  '<p class="mute" style="margin-top:12px">Die Gegenfragen der Verschieben-Bremse setzen genau bei diesen Gedanken an.</p></section></div>';
}

let rvAll = false;
const projOf = x => String(x.proj || '').trim();
function projects() {
  const m = new Map();
  for (const x of S.tasks) { const p = projOf(x); if (p) m.set(p, (m.get(p) || 0) + 1); }
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'de')).map(e => e[0]);
}
function rvSel() {
  const ps = projects();
  if (S.rvProj === '*' || (S.rvProj && ps.includes(S.rvProj))) return S.rvProj;
  return ps.find(p => /klausur/i.test(p)) || ps[0] || '*';
}
const monOf = k => { const d = pYmd(k); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ymd(d); };
function isoWeek(k) { const d = pYmd(k); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7); const w1 = new Date(d.getFullYear(), 0, 4); return 1 + Math.round(((d - w1) / 864e5 - 3 + (w1.getDay() + 6) % 7) / 7); }
const n1 = v => (Math.round(v * 10) / 10).toLocaleString('de-DE');
const hrs = m => m < 60 ? m + ' Min' : n1(m / 60) + ' Std';
function vAufgaben() {
  const ps = projects(), sel = rvSel(), t = today();
  const opts = ps.map(p => '<option value="' + esc(p) + '"' + (p === sel ? ' selected' : '') + '>' + esc(p) + '</option>').join('') + '<option value="*"' + (sel === '*' ? ' selected' : '') + '>Alle Aufgaben</option>';
  let h = '<section class="rvsec" id="rv-aufg"><div class="rvhead"><h2 class="sec2">Aufgaben im Rückblick</h2><div class="rvbar"><label for="rv-proj">Projekt</label><select id="rv-proj">' + opts + '</select></div></div>';
  const tasks = S.tasks.filter(x => sel === '*' || projOf(x) === sel);
  if (!tasks.length) return h + '<p class="empty">Noch keine Aufgaben. Gib beim Planen ein Projekt an, zum Beispiel deine Klausur. Dann erscheint hier dein Rückblick.</p></section>';
  const ids = new Set(tasks.map(x => x.id)), us = [];
  for (const [k, d] of Object.entries(S.days)) for (const u of (d.units || [])) if (sel === '*' || ids.has(u.id)) us.push({d: k, id: u.id, min: u.min || 0, s: u.start || ''});
  const done = tasks.filter(x => x.done).sort((a, b) => (b.doneAt || '').localeCompare(a.doneAt || ''));
  const open = tasks.filter(x => !x.done).sort((a, b) => rank(a) - rank(b));
  const mins = us.reduce((a, u) => a + u.min, 0), tmin = id => us.filter(u => u.id === id).reduce((a, u) => a + u.min, 0);
  const withDl = done.filter(x => x.dl && x.doneAt), onTime = withDl.filter(x => x.doneAt <= x.dl);
  const ppSum = tasks.reduce((a, x) => a + (x.pp || 0), 0), ldays = new Set(us.map(u => u.d)).size;
  const first = [...us.map(u => u.d), ...tasks.map(x => x.created).filter(Boolean), ...done.map(x => x.doneAt).filter(Boolean)].sort()[0] || t;
  const lastAct = [...us.map(u => u.d), ...done.map(x => x.doneAt).filter(Boolean)].sort().pop() || t;
  const end = open.length || lastAct > t ? t : lastAct;
  let title = done.length + ' von ' + tasks.length + ' Aufgaben erledigt, ' + hrs(mins) + ' Lernzeit';
  if (mins && (pYmd(lastAct) - pYmd(first)) / 864e5 >= 42) {
    const cut = addD(lastAct, -27), share = Math.round(us.filter(u => u.d >= cut && u.d <= lastAct).reduce((a, u) => a + u.min, 0) / mins * 100);
    title = share + ' % deiner Lernzeit fiel in die letzten vier Wochen';
  }
  h += '<p class="finding2">' + esc(title) + '</p><p class="mute">' + (sel === '*' ? 'Alle Projekte' : esc(sel)) + ', ' + dLabel(first) + ' bis ' + (end === t ? 'heute' : dLabel(end)) + '</p>';
  h += kpiTiles(tasks, us, done, withDl, onTime, mins, ppSum, ldays, first, end);
  const ins = [];
  const hi = tasks.filter(x => x.bor >= 5), lo = tasks.filter(x => x.bor < 5), ppAvg = a => a.reduce((s, x) => s + (x.pp || 0), 0) / a.length;
  // „Was auffällt“: Karten mit großer Zahl und kleinem Vergleich, höchstens drei werden gezeigt
  if (hi.length >= 2 && lo.length >= 2 && ppAvg(hi) > ppAvg(lo)) ins.push({ic: 'bore', ac: 'var(--sun)', w: 'w-bore', h: 'Langweilige Aufgaben', big: cu1(ppAvg(hi)) + '×', unit: 'im Schnitt verschoben', bars: [['ab 5 von 7 Langeweile', ppAvg(hi), n1(ppAvg(hi)) + '×'], ['übrige Aufgaben', ppAvg(lo), n1(ppAvg(lo)) + '×']]});
  const ua = us.length ? Math.round(mins / us.length) : 0;
  if (us.length >= 3 && ua > S.set.unit) ins.push({ic: 'unit', ac: 'var(--sun)', w: 'w-start20', h: 'Länger drangeblieben', big: cu(ua) + ' Min', unit: 'dauerte eine Einheit im Schnitt', bars: [['deine Einheiten', ua, ua + ' Min'], ['geplant', S.set.unit, S.set.unit + ' Min']], note: 'Den Rest hast du freiwillig drangehängt.'});
  const late = withDl.filter(x => x.doneAt > x.dl);
  if (late.length) { const ld = n1(late.reduce((s, x) => s + Math.round((pYmd(x.doneAt) - pYmd(x.dl)) / 864e5), 0) / late.length); ins.push({ic: 'flag', ac: 'var(--sky)', w: 'w-deadline', h: 'Nach der Frist erledigt', big: cu(late.length) + ' von ' + withDl.length, unit: 'Aufgaben mit Frist', bars: [['zu spät', late.length, String(late.length)], ['pünktlich', onTime.length, String(onTime.length)]], note: 'Im Schnitt ' + ld + (ld === '1' ? ' Tag' : ' Tage') + ' nach der Frist.'}); }
  const mp = tasks.filter(x => (x.pp || 0) >= 2).sort((a, b) => b.pp - a.pp)[0];
  if (mp) { const oth = tasks.filter(x => x !== mp), oa = oth.length ? ppAvg(oth) : 0; ins.push({ic: 'pp', ac: 'var(--hot)', w: 'w-pp', h: 'Am häufigsten verschoben', big: cu(mp.pp) + '×', unit: '„' + mp.title + '“', bars: [['diese Aufgabe', mp.pp, mp.pp + '×'], ['übrige im Schnitt', oa, n1(oa) + '×']]}); }
  const rl = tasks.flatMap(x => x.ppLog || []), rc = REASONS.map(r => ({r, n: rl.filter(p => p.r === r.id).length})).filter(c => c.n).sort((a, b) => b.n - a.n);
  if (rc.length && rc[0].n >= 2) { const tot = rc.reduce((a, c) => a + c.n, 0); ins.push({ic: 'why', ac: 'var(--moon)', w: 'w-counter', h: 'Häufigster Grund fürs Verschieben', big: cu(rc[0].n) + '×', unit: '„' + rc[0].r.t + '“', bars: [['dieser Grund', rc[0].n, rc[0].n + '×'], ['alle Gründe', tot, tot + '×']]}); }
  const openH = open.length ? '<ul class="olist">' + open.slice(0, 5).map(x => { const dl = dlInfo(x.dl); return '<li><span>' + esc(x.title) + '</span><span class="chip ' + (dl ? dl.cls : '') + '">' + (dl ? dl.cat : 'ohne Frist') + '</span></li>'; }).join('') + '</ul>' + (open.length > 5 ? '<p class="mute">und ' + (open.length - 5) + ' weitere</p>' : '') : '<p class="mute">Alles erledigt.</p>';
  const rowsH = (rvAll ? done : done.slice(0, 5)).map(x => {
    const tm = tmin(x.id);
    let fr = 'ohne Frist';
    if (x.dl && x.doneAt) { const dd = Math.round((pYmd(x.doneAt) - pYmd(x.dl)) / 864e5); fr = dd <= 0 ? 'pünktlich' : dd + ' Tag' + (dd === 1 ? '' : 'e') + ' zu spät'; }
    return '<tr><td class="tw">' + esc(x.title) + '</td>' + tlZelle(x) + (sel === '*' ? '<td>' + esc(projOf(x) || 'ohne Projekt') + '</td>' : '') + '<td>' + (x.doneAt ? dLabel(x.doneAt) : '') + '</td><td>' + fr + '</td><td class="num">' + (tm ? dur(tm) : 'keine') + '</td><td class="num">' + (x.pp || 0) + '×</td><td class="num">' + x.bor + '/7</td></tr>';
  }).join('');
  const table = done.length ? tlSumme(done) + '<div class="tbl"><table><thead><tr><th>Aufgabe</th><th class="num">Taler</th>' + (sel === '*' ? '<th>Projekt</th>' : '') + '<th>Erledigt</th><th>Frist</th><th class="num">Lernzeit</th><th class="num">Verschoben</th><th class="num">Langeweile</th></tr></thead><tbody>' + rowsH + '</tbody></table></div>' +
    (done.length > 5 ? '<p style="margin:10px 0 0"><button type="button" class="link" data-act="rvall">' + (rvAll ? 'Weniger anzeigen' : 'Alle ' + done.length + ' anzeigen') + '</button></p>' : '') : '<p class="mute">Noch keine erledigten Aufgaben.</p>';
  h += paBox(tasks, us, sel);
  h += '<div class="rgrid"><div class="stack">' + lzBox(us, first, end, sel) + hmBox(us) + '</div>' +
    '<div class="stack"><section class="chartbox insbox"><h3>Was auffällt</h3>' + (ins.length ? '<div class="insl">' + ins.slice(0, 3).map(insCard).join('') + '</div>' : '<p class="mute">Sobald mehr Aufgaben erledigt sind, zeigt PlayDo hier Muster aus deinen Daten.</p>') + '</section>' +
    '<section class="chartbox"><h3>Noch offen</h3>' + openH + '</section>' + (sel === '*' ? pjBox(us) : '') + '</div></div>' +
    '<section class="chartbox donebox2"><h3>Erledigte Aufgaben</h3>' + table + '</section></section>';
  return h;
}

// Plan und Wirklichkeit: geplante Dauer gegen gelernte Zeit je erledigter Aufgabe (realistischer Plan) und, unter
// „Alle Aufgaben“, wie viel der Arbeitsfenster an Lerntagen genutzt wurde (Arbeitszeitrestriktion), gemessen an den jetzigen Fenstern.
function paBox(tasks, us, sel) {
  const tm = {}; for (const u of us) tm[u.id] = (tm[u.id] || 0) + (u.min || 0);
  const list = tasks.filter(x => x.done && x.dur > 0 && tm[x.id] > 0).sort((a, b) => (b.doneAt || '').localeCompare(a.doneAt || '') || (+b.doneTs || 0) - (+a.doneTs || 0));
  const head = '<div class="cbhead"><h3 id="pa-h">Plan und Wirklichkeit</h3>' + whyBtn('w-tasksrv') + '</div>';
  let left = '', lead;
  TIPS.pa = [];
  if (!list.length) lead = 'Plane Aufgaben mit „Dauer insgesamt“ und lern mit dem Timer. Sobald eine davon erledigt ist, siehst du hier, ob dein Plan zur Wirklichkeit passt.';
  else {
    const P = list.reduce((a, x) => a + x.dur, 0), A = list.reduce((a, x) => a + tm[x.id], 0), r = A / P;
    lead = (r >= 1.15 ? 'Deine Aufgaben brauchten im Schnitt ' + n1(r) + '-mal so lange wie geplant.' : r <= 0.85 ? 'Deine Aufgaben gingen schneller als geplant, im Schnitt in ' + Math.round(r * 100) + '\u00a0% der geplanten Zeit.' : 'Dein Plan passt: Im Schnitt brauchst du ungefähr so lange wie geplant.') +
      (list.length === 1 ? ' Bisher 1 Aufgabe.' : ' Aus ' + list.length + ' Aufgaben.');
    const show = list.slice(0, 6), mx = Math.max(...show.map(x => Math.max(x.dur, tm[x.id])));
    TIPS.pa = show.map(x => { const q = tm[x.id] / x.dur; return [x.title, dur(tm[x.id]) + ' gelernt', 'geplant ' + dur(x.dur) + ', ' + (Math.abs(q - 1) < 0.05 ? 'genau wie geplant' : n1(q) + '-mal so lang')]; });
    left = '<div class="palist chplot" data-ch="pa" data-cols="1" data-start="0" tabindex="0" role="group" aria-labelledby="pa-h">' +
      show.map((x, i) => { const a = tm[x.id]; return '<div class="par chi" data-i="' + i + '"><span class="pan">' + esc(x.title) + '</span><span class="pav"><b>' + dur(a) + '</b> von ' + dur(x.dur) + '</span><span class="pab" aria-hidden="true"><i style="width:' + Math.max(1, a / mx * 100).toFixed(1) + '%;--i:' + i + '"></i><em style="left:' + (x.dur / mx * 100).toFixed(1) + '%;--i:' + i + '"></em></span></div>'; }).join('') +
      '<div class="vtip" role="status" hidden></div></div>' +
      '<p class="palg" aria-hidden="true"><span><i class="pa-a"></i>gelernt</span><span><i class="pa-p"></i>geplant</span></p>' +
      (list.length > show.length ? '<p class="mute small">Die letzten ' + show.length + ' von ' + list.length + ' erledigten Aufgaben mit geplanter Dauer.</p>' : '') +
      '<details class="tv"><summary class="disc">Als Tabelle</summary><div class="tbl"><table><thead><tr><th>Aufgabe</th><th class="num">Geplant</th><th class="num">Gelernt</th><th class="num">Faktor</th></tr></thead><tbody>' +
      list.map(x => '<tr><td>' + esc(x.title) + '</td><td class="num">' + dur(x.dur) + '</td><td class="num">' + dur(tm[x.id]) + '</td><td class="num">' + n1(tm[x.id] / x.dur) + '×</td></tr>').join('') + '</tbody></table></div></details>';
  }
  let right = '';
  if (sel === '*' && S.set.wins.length) {
    const t = today(), from = addD(t, -27), ws = S.set.wins.map(w => [tMin(w.s), tMin(w.e)]).filter(w => w[0] != null && w[1] != null && w[1] > w[0]);
    const cap = ws.reduce((a, w) => a + w[1] - w[0], 0), days = new Set(); let inside = 0, all = 0;
    for (const u of us) {
      if (u.d < from || u.d > t || !(u.min > 0)) continue;
      const st = tMin(u.s); if (st == null) continue;
      days.add(u.d); all += u.min;
      for (const w of ws) inside += Math.max(0, Math.min(st + u.min, w[1]) - Math.max(st, w[0]));
    }
    if (cap && days.size && all) {
      const lostD = [...days].reduce((a, k) => a + winBlk(k).lost, 0), capT = Math.max(1, cap * days.size - lostD);
      const use = Math.min(100, Math.round(inside / capT * 100)), share = Math.round(inside / all * 100);
      right = '<div class="pawin"><p class="pabig"><b>' + cu(use).replace('class="cu"', 'class="cu" data-del="450"') + '\u00a0%</b> <span>deiner Arbeitsfenster an Lerntagen genutzt</span></p>' +
        '<div class="pamet" role="img" aria-label="' + use + ' Prozent der Arbeitsfenster genutzt"><i style="width:' + Math.max(1, use) + '%"></i></div>' +
        '<p class="small">' + share + '\u00a0% deiner Lernzeit lag in den Fenstern, ' + (100 - share) + '\u00a0% außerhalb.</p>' +
        '<p class="mute small">Letzte 4 Wochen, ' + (days.size === 1 ? '1 Lerntag' : days.size + ' Lerntage') + ', gemessen an deinen jetzigen Arbeitsfenstern' + (lostD ? ', ohne die Zeit deiner Termine' : '') + '. Erst wenn die Fenster gut genutzt sind, lohnt sich zusätzliche Arbeitszeit.</p></div>';
    }
  }
  return '<section class="chartbox pabox">' + head + '<p class="lzsum">' + esc(lead) + '</p>' + (left || right ? '<div class="pagrid' + (left && right ? '' : ' one') + '">' + (left ? '<div>' + left + '</div>' : '') + right + '</div>' : '') + '</section>';
}

// Lernzeit im Rückblick: pro Tag (Standard) oder pro Woche. Der Plan aus dem Arbeitstagebuch gilt für alle Projekte
// zusammen und erscheint deshalb nur unter „Alle Aufgaben“ als Strich über der Säule.
const TIPS = {lz: []};
const dShort = k => { const d = pYmd(k); return '<i class="wd">' + WD[d.getDay()] + ' </i>' + d.getDate() + '.' + (d.getMonth() + 1) + '.'; };
function lzBox(us, first, end, sel) {
  const t = today(), wk = ui.lz === 'woche', all = sel === '*', per = wk ? 'Woche' : 'Tag';
  const sw = '<div class="minisw" role="group" aria-label="Lernzeit zeigen pro"><button type="button" data-act="lzg" data-g="tag" aria-pressed="' + !wk + '">Tage</button><button type="button" data-act="lzg" data-g="woche" aria-pressed="' + wk + '">Wochen</button></div>';
  const head = '<div class="cbhead"><h3 id="lz-h">Lernzeit pro ' + per + '</h3>' + sw + '</div>';
  TIPS.lz = [];
  if (!us.some(x => x.min > 0)) return '<section class="chartbox lzbox">' + head + '<p class="mute">Noch keine Lernzeit erfasst. Starte eine Aufgabe mit „' + S.set.unit + ' Min starten“, dann erscheint hier deine Lernzeit pro ' + per + '.</p></section>';
  const cnt = (n, a, b) => n + ' ' + (n === 1 ? a : b);
  let cols, lead, note, th, tb;
  if (wk) {
    let ms = [];
    for (let m = monOf(first); m <= monOf(end); m = addD(m, 7)) ms.push(m);
    ms = ms.slice(-26);
    const cur = monOf(t);
    cols = ms.map(m => {
      const e = addD(m, 6), ws = us.filter(x => x.d >= m && x.d <= e), min = ws.reduce((a, x) => a + x.min, 0);
      return {k: m, min, n: ws.length, plan: 0, cur: m === cur, lab: String(isoWeek(m)), tip: ['KW ' + isoWeek(m) + ', ab ' + dLabel(m) + (m === cur ? ', läuft noch' : ''), min ? dur(min) : 'keine Lernzeit', cnt(ws.length, 'Einheit', 'Einheiten')]};
    });
    const full = cols.filter(c => !c.cur), fs = full.reduce((a, c) => a + c.min, 0), pk = cols.reduce((a, c) => c.min > a.min ? c : a, cols[0]);
    lead = (full.length ? 'Im Schnitt ' + hrs(Math.round(fs / full.length)) + ' pro Woche' : 'Bisher nur die laufende Woche') + ', am meisten in KW ' + pk.lab + ' mit ' + hrs(pk.min) + '.';
    note = 'Kalenderwochen' + (cols.some(c => c.cur) ? '. Die hellere Säule ist die laufende Woche.' : '.');
    th = '<th>Woche</th><th class="num">Lernzeit</th><th class="num">Einheiten</th>';
    tb = cols.map(c => '<tr><td>KW ' + c.lab + ', ab ' + dLabel(c.k) + '</td><td class="num">' + (c.min ? dur(c.min) : 'keine') + '</td><td class="num">' + c.n + '</td></tr>').join('');
  } else {
    let s0 = addD(end, -27);
    if (first > s0) s0 = first;
    if (s0 > addD(end, -6)) s0 = addD(end, -6);
    const ks = [];
    for (let k = s0; k <= end; k = addD(k, 1)) ks.push(k);
    const pl = k => +((S.days[k] || {}).prod) || 0;
    cols = ks.map(k => {
      const ds = us.filter(x => x.d === k), min = ds.reduce((a, x) => a + x.min, 0), plan = all ? pl(k) : 0, sh = all ? shareMins(S.days[k]) : 0, ok = plan > 0 && min + sh >= plan;
      return {k, min, n: ds.length, plan, sh, ok, cur: k === t, lab: pYmd(k).getDay() === 1 ? dShort(k) : '',
        tip: [dLabel(k) + (k === t ? ', heute' : ''), min ? dur(min) : 'keine Lernzeit', min ? cnt(ds.length, 'Einheit', 'Einheiten') : '', sh ? 'dazu ' + dur(sh) + ' abgehakt' : '', plan ? 'Plan ' + dur(plan) + (ok ? ', geschafft' : k < t ? ', nicht geschafft' : '') : ''].filter(Boolean)};
    });
    const ld = cols.filter(c => c.min > 0), tot = ld.reduce((a, c) => a + c.min, 0);
    lead = 'An ' + ld.length + ' von ' + cnt(cols.length, 'Tag', 'Tagen') + ' gelernt' + (ld.length ? ', im Schnitt ' + dur(Math.round(tot / ld.length)) + ' pro Lerntag' : '') + '.';
    const pd = cols.filter(c => c.plan > 0 && (c.k < t || c.ok)), ph = pd.filter(c => c.ok).length;
    if (pd.length) lead += ' Deinen Plan aus dem Arbeitstagebuch hast du an ' + ph + ' von ' + cnt(pd.length, 'Tag', 'Tagen') + ' geschafft.';
    note = (end === t ? (cols.length === 28 ? 'Die letzten vier Wochen' : 'Seit ' + dLabel(cols[0].k)) : dLabel(cols[0].k) + ' bis ' + dLabel(end)) + '.' + (cols.some(c => c.cur) ? ' Die hellere Säule ist heute, der Tag läuft noch.' : '');
    if (cols.some(c => c.sh)) note += ' Abgehakte Tagesanteile ohne Timer zählen für deinen Plan mit, aber nicht für die Lernzeit in den Säulen.';
    if (!all && ks.some(k => pl(k) > 0)) note += ' Deinen Plan aus dem Arbeitstagebuch zeigt „Alle Aufgaben“, weil er für alle Projekte zusammen gilt.';
    th = '<th>Tag</th><th class="num">Lernzeit</th><th class="num">Einheiten</th>' + (all ? '<th class="num">Plan</th>' : '');
    tb = cols.map(c => '<tr><td>' + dLabel(c.k) + '</td><td class="num">' + (c.min ? dur(c.min) : 'keine') + '</td><td class="num">' + c.n + '</td>' + (all ? '<td class="num">' + (c.plan ? dur(c.plan) : '') + '</td>' : '') + '</tr>').join('');
  }
  const n = cols.length, mx = Math.max(0, ...cols.map(c => Math.max(c.min, c.plan))), st = wk ? 120 : 60;
  const sc = mx <= 60 ? 60 : Math.ceil(mx / st) * st;
  const pk = cols.reduce((a, c, i) => c.min > cols[a].min ? i : a, 0);
  const yl = v => v ? hrs(v) : '0', edge = i => n > 4 && i <= 1 ? 'l' : n > 4 && i >= n - 2 ? 'r' : '';
  TIPS.lz = cols.map(c => c.tip);
  const lg = cols.some(c => c.plan > 0) ? '<div class="lg"><span><i style="background:var(--sun)"></i>Lernzeit</span><span><i class="lgp"></i>Plan aus dem Arbeitstagebuch</span></div>' : '';
  const xs = wk ? '<div class="vx">' + cols.map((c, i) => '<span>' + (n > 14 && i % 2 ? '' : c.lab) + '</span>').join('') + '</div>'
    : '<div class="vx abs">' + cols.map((c, i) => c.lab ? '<span' + (edge(i) ? ' class="' + edge(i) + '"' : '') + ' style="left:' + ((i + (edge(i) === 'l' ? 0 : edge(i) === 'r' ? 1 : .5)) / n * 100).toFixed(2) + '%">' + c.lab + '</span>' : '').join('') + '</div>';
  const chart = '<div class="vchart"><div class="vy"><span style="bottom:100%">' + yl(sc) + '</span><span style="bottom:50%">' + yl(sc / 2) + '</span><span style="bottom:0">0</span></div>' +
    '<div class="vplot chplot" data-ch="lz" tabindex="0" role="group" aria-labelledby="lz-h" aria-describedby="lz-kb"><i class="gl" style="bottom:100%"></i><i class="gl" style="bottom:50%"></i><div class="vcols">' +
    cols.map((c, i) => '<div class="vcol chi" data-i="' + i + '"><div class="vbar' + (c.cur ? ' cur' : '') + '" style="height:' + (c.min / sc * 100).toFixed(1) + '%;--i:' + i + '">' + (i === pk && c.min ? '<span class="vv' + (edge(i) ? ' ' + edge(i) : '') + '">' + hrs(c.min) + '</span>' : '') + '</div>' + (c.plan ? '<i class="vpl" style="bottom:' + (c.plan / sc * 100).toFixed(1) + '%"></i>' : '') + '</div>').join('') +
    '</div><div class="vtip" role="status" hidden></div></div><div></div>' + xs + '</div>';
  return '<section class="chartbox lzbox">' + head + '<p class="lzsum">' + esc(lead) + '</p>' + lg + chart +
    '<p class="mute small">' + esc(note) + '</p><p id="lz-kb" class="vh">Mit den Pfeiltasten links und rechts gehst du durch die ' + (wk ? 'Wochen' : 'Tage') + '.</p>' +
    '<details class="tv"><summary class="disc">Als Tabelle</summary><div class="tbl"><table><thead><tr>' + th + '</tr></thead><tbody>' + tb + '</tbody></table></div></details></section>';
}
