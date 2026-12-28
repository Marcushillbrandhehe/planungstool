// Handy am Abend (v33, 2026-12-23): War das Handy zur geplanten Zeit weg? Auf der Seite einer einzelnen App zeigt Digitales Wohlbefinden für jede
// Stunde einen Balken. Daraus rechnet das Tool, wie lange die App nach der Abschaltzeit noch lief. War das Handy danach noch an, wirft ein
// Maulwurf einen Hügel auf, den es nur für Nachttaler wieder abträgt. Geprüft werden nur die Apps, von denen es eine Seite gibt.
// S.scr.h = {Tag: {App: [Name, Minuten, Minuten je Stunde, bis zu welcher Minute die Seite reicht]}}, S.scr.ev = {Abend: Ergebnis}, S.scr.es ist der
// erste geprüfte Abend, für frühere gibt es keine Hügel. Alles bleibt auf diesem Gerät.
const MOLP = 15, EVTOL = 10, EVKEEP = 14, EVBACK = 7;
const evSet = k => zOf(k) || {w: S.set.wake, b: S.set.bed, offAt:S.set.offAt, unplanned:S.set.unplanned};
// geplante Zeit in Minuten ab 0 Uhr des Tages. Nach Mitternacht sind es mehr als 1440
function evT(k) { const r = S.scr.ev[k], z = evSet(k), w = tMin(z.w); return k < today() && r ? r.t : z.unplanned ? 1440 : w + ((((calT(z.offAt) ? tMin(z.offAt) : tMin(z.b) - 120) - w) % 1440) + 1440) % 1440; }
// so lange gehört die Nacht noch zum Abend davor: bis 5 Uhr, aber höchstens bis zwei Stunden vor dem Aufstehen
const evEnd = k => 1440 + Math.max(0, Math.min(300, tMin(evSet(addD(k, 1)).w) - 120));
// Zur Prüfung zählt ein Tag erst, wenn die Seiten von Instagram und YouTube da sind (v36). Für die Grafik (all) reicht, was gespeichert ist
const evPg = (H, k, all) => { const h = H[k] || {}; return all || RQK.every(q => h[q]) ? Object.values(h) : []; };
const evTop = (H, k) => Math.min(...RQK.map(q => H[k][q][3]));
// Minuten nach der geplanten Zeit (mit zehn Minuten Spielraum). Von der angebrochenen Stunde zählt nur, was davor keinen Platz mehr hatte.
function evLate(k, H, t, all) {
  const from = t + EVTOL, n = Math.ceil(evEnd(k) / 60), ap = {}, hs = []; let m = 0, last = -1;
  for (let i = 0; i < n; i++) {
    const pg = evPg(H, i < 24 ? k : addD(k, 1), all), v = pg.map(a => a[2][i % 24]), s = v.reduce((a, b) => a + b, 0), u = Math.min(60, s), free = Math.max(0, Math.min(60, from - i * 60));
    let l = Math.max(0, u - free); if (l < (free ? 2 : 0.75)) l = 0;
    hs.push([u, l]); if (!l) continue;
    m += l; last = i; pg.forEach((a, j) => { if (v[j]) { const q = smKey(a[0]), o = ap[q] = ap[q] || [a[0], 0]; o[1] += l * v[j] / s; } });
  }
  return {m: m ? Math.max(1, Math.round(m)) : 0, hs, last, a: Object.values(ap).map(o => [o[0], Math.max(1, Math.round(o[1]))]).sort((x, y) => y[1] - x[1])};
}
// Ergebnis für einen Abend: use benutzt, ok weggelegt, part bis zum Hochladen weggelegt, '' noch nichts zu sagen
function evEval(k, H) {
  const t = evT(k), l = evLate(k, H, t), nk = addD(k, 1), a = evPg(H, k), b = evPg(H, nk);
  let u = a.length ? evTop(H, k) : t >= 1440 ? 1440 : 0; const nx = u >= 1440 && b.length > 0; if (nx) u = 1440 + evTop(H, nk);
  return Object.assign(l, {k, t, u, nx, s: l.m ? 'use' : u >= Math.max(1440, t + 60) ? 'ok' : u > t + EVTOL ? 'part' : ''});
}
function evNorm(sc, P) {
  const num = (v, a, b) => (isFinite(+v) && +v >= a && +v <= b ? +v : null), h = {}, ev = {}, H = sc.h && typeof sc.h === 'object' ? sc.h : {}, E = sc.ev && typeof sc.ev === 'object' ? sc.ev : {};
  Object.keys(H).filter(okD).sort().slice(-EVKEEP - 2).forEach(k => {
    const q = {}; if (H[k] && typeof H[k] === 'object') Object.values(H[k]).slice(0, 12).forEach(e => {
      if (!Array.isArray(e) || typeof e[0] !== 'string' || !Array.isArray(e[2]) || e[2].length !== 24) return;
      const n = e[0].replace(/\s+/g, ' ').trim().slice(0, 40), m = num(e[1], 0, 1440), u = num(e[3], 0, 1440), hs = e[2].map(v => num(v, 0, 60)); if (!smKey(n) || m == null || u == null || hs.includes(null)) return;
      q[smKey(n)] = [n, Math.round(m), hs, Math.round(u)];
    });
    if (Object.keys(q).length) h[k] = q;
  });
  Object.keys(E).filter(okD).sort().slice(-400).forEach(k => {
    const e = E[k]; if (!e || !['use', 'ok', 'part'].includes(e.s)) return; const t = num(e.t, 0, 2880), m = num(e.m, 0, 1440), u = num(e.u, 0, 2880); if (t == null || m == null) return;
    ev[k] = {s: e.s, t: Math.round(t), m: Math.round(m), u: Math.round(u || 0), b: e.b ? 1 : 0}; const a = e.s === 'use' ? normApps(e.a) : null; if (a) ev[k].a = a.slice(0, 4);
  });
  const o = {h, ev}; if (okD(sc.es)) o.es = sc.es; else if (Object.keys(ev).length) o.es = Object.keys(ev)[0];
  // Hügel: plot.mh = {Stelle: Abend}, plot.ms die schon gezeigten, plot.mp was das Abtragen bisher gekostet hat
  const sh = P.mh && typeof P.mh === 'object' ? P.mh : {}, mh = {}, ms = [], seen = Array.isArray(P.ms) ? P.ms : [];
  Object.keys(MZ).forEach(z => { if (okD(sh[z]) && !Object.values(mh).includes(sh[z])) { mh[z] = sh[z]; if (seen.includes(z + sh[z])) ms.push(z + sh[z]); } });
  P.mh = mh; if (ms.length) P.ms = ms; else delete P.ms;
  const mp = Math.round(+P.mp); if (mp > 0 && mp < 1e6) P.mp = mp; else delete P.mp;
  return o;
}
// Stelle für den nächsten Hügel: zuerst vorn am Zaun, dann hinten im Garten, fest aus dem Datum gewählt
function moleAt(k) {
  let h = 5; for (const ch of k) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
  const f = Object.keys(MZ).filter(z => !S.plot.mh[z]), v = f.filter(z => MZ[z].f), l = v.length ? v : f; return l.length ? l[h % l.length] : '';
}
// Seiten zu den gespeicherten legen, ohne sie zu verändern
function evMerge(pg) {
  const H = Object.assign({}, S.scr.h);
  pg.forEach(p => { const d = H[p.day] = Object.assign({}, H[p.day]), q = smKey(p.n), o = d[q]; if (!o || p.u >= o[3]) d[q] = [p.n, p.m, p.hs, p.u]; });
  return H;
}
// Gelesene Seiten merken: höchstens zwölf Apps am Tag, die beiden festen zuerst, und nur die letzten Tage
function evKeep(pg) {
  const sc = S.scr, H = evMerge(pg), lim = addD(today(), -EVKEEP), on = q => RQK.includes(q); sc.h = {};
  Object.keys(H).filter(k => k >= lim).sort().forEach(k => { sc.h[k] = Object.fromEntries(Object.entries(H[k]).sort((a, b) => on(b[0]) - on(a[0]) || b[1][1] - a[1][1]).slice(0, 12)); });
}
// Tage mit beiden Seiten, um die es im Fenster gerade geht
const evDs = () => [...new Set(rqDays().concat(ui.smImp ? ui.smImp.pg.map(p => p.day) : []))].filter(d => d && evPg(S.scr.h, d).length);
// Abende, über die diese Tage etwas sagen: der Tag selbst und mit seinen Stunden nach Mitternacht der Abend davor
function evOf(ds, H) {
  const t = today(); let es = S.scr.es || null;
  if (!es) ds.forEach(d => { const k = evEval(d, H).s ? d : addD(d, -1); if (!es || k < es) es = k; });
  const ks = [...new Set(ds.concat(ds.map(d => addD(d, -1))))].filter(k => !evSet(k).unplanned && k >= es && k <= t && k >= addD(t, -EVBACK)).sort();
  return {es, l: ks.map(k => evEval(k, H))};
}
// Übernehmen: Abende neu rechnen, für jeden benutzten Abend höchstens einen Hügel. Gibt die Ergebnisse und ein Zurück aus. Die Seiten selbst bleiben
function evPut(days) {
  if (S.set.unplanned) return null;
  const sc = S.scr, P = S.plot, ds = (days || []).filter(d => evPg(sc.h, d).length); if (!ds.length) return null;
  const old = JSON.stringify([sc.ev, sc.es || null, P.mh, P.ms || null]), o = evOf(ds, sc.h);
  sc.es = o.es; let neu = 0;
  o.l.forEach(r => {
    const was = sc.ev[r.k] || {}, zh = Object.keys(P.mh).find(z => P.mh[z] === r.k); let b = was.b || 0; if (!r.s) return;
    if (r.s === 'use' && !b) { const z = hasPlot() ? moleAt(r.k) : ''; if (z) { P.mh[z] = r.k; b = 1; neu++; } }
    else if (r.s !== 'use' && zh) { delete P.mh[zh]; b = 0; }
    sc.ev[r.k] = {s: r.s, t: r.t, m: r.m, u: r.u, b}; if (r.a.length) sc.ev[r.k].a = r.a.slice(0, 4);
  });
  return {l: o.l.filter(r => r.s), neu, back() { const v = JSON.parse(old); sc.ev = v[0]; if (v[1]) sc.es = v[1]; else delete sc.es; P.mh = v[2]; if (v[3]) P.ms = v[3]; else delete P.ms; ui.min = null; }};
}
const evUhr = t => hm(t) + ' Uhr', cntM = n => (n === 1 ? 'einen Hügel' : n + ' Hügel');
const evDay = k => (k === today() ? 'heute Abend' : k === addD(today(), -1) ? 'gestern Abend' : 'am ' + dLabel(k));
// Ein Satz und eine Ergänzung zu einem Abend
function evTell(r) {
  const a = r.a || [], h = r.last;
  if (r.s === 'use') return ['Nach ' + evUhr(r.t) + ' noch ' + dur(r.m) + ' benutzt', (a.length ? listDe(a.slice(0, 3).map(x => x[0] + ' ' + dur(x[1]))) + (h >= 0 ? ', zuletzt zwischen ' + h % 24 + ' und ' + (h % 24 + 1) + ' Uhr' : '') + '.' : '')];
  if (r.s === 'ok') return ['Ab ' + evUhr(r.t) + ' nicht mehr benutzt', r.nx || r.u > 1440 ? 'Auch nach Mitternacht blieb es weg.' : 'Die Zeit nach Mitternacht steht auf den Seiten vom nächsten Tag.'];
  if (r.s === 'part') return ['Bis ' + evUhr(r.u) + ' nicht mehr benutzt', 'Für den Rest des Abends lade beide Seiten ' + (r.k < today() ? '' : 'morgen ') + 'noch einmal hoch.'];
  return ['Zu diesem Abend fehlen noch die Seiten', ''];
}
// Seite einer einzelnen App erkennen: Über den Stundenbalken steht „Instagram Bildschirmzeit“, darüber das Datum und die Minuten des Tages.
// Die Balken geben die Verteilung, die Minuten den Maßstab. Zur Probe muss die Beschriftung der obersten Linie dazu passen.
const SM_PG = /^(.{1,40}?)[\s.:,|–-]+(?:bildschirmzeit|screen ?time)\b/i, SM_PGN = /\b(gesamte?|insgesamt|heutige|gestrige|tägliche|wöchentliche|durchschnittliche|deine|ihre|total|daily|average|wohlbefinden|wellbeing)\b/i, SM_AXE = [1, 2, 4, 5, 6, 10, 15, 20, 30, 40, 45, 60];
function smPage(txt, b) {
  const L = String(txt || '').split(/\r?\n/).map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 120);
  let n = ''; const i = L.findIndex(l => { const m = SM_PG.exec(l), c = m ? m[1].replace(/[^A-Za-zÄÖÜäöüß0-9 .&+'!:-]/g, ' ').replace(/\s+/g, ' ').trim() : ''; if (!c || SM_PGN.test(c) || smTime(c) || !(/[A-Za-zÄÖÜäöüß]{2}/.test(c) || /^x$/i.test(c))) return false; n = smCanon(c); return true; });
  if (i < 0) return null;
  const only = l => { const t = smTime(l); return t && !/[A-Za-zÄÖÜäöüß]{2}/.test(l.slice(0, t.at)) ? t.m : null; };
  let m = null; for (let j = i - 1; j >= 0 && m == null; j--) m = only(L[j]);
  const p = {n, m, day: smDayOf(txt)}, no = w => Object.assign(p, {why: w});
  // Wochenansicht: oben ein Zeitraum wie „20. - 26. Dezember“ oder unter den Balken die Wochentage
  if (L.slice(0, i).some(l => /\d{1,2}\.\s*(?:[A-Za-zÄÖÜäöü]{3,9}\.?)?\s*[-–—]\s*\d{1,2}\./.test(l)) || L.slice(i + 1).some(l => (l.match(/(?<![A-Za-zÄÖÜäöü])(?:Mo|Di|Mi|Do|Fr|Sa|So)(?![A-Za-zÄÖÜäöü])/g) || []).length > 4)) return no('wk');
  if (!p.day) return no('day');
  if (m == null) return no('sum');
  const sum = b ? b.hs.reduce((x, y) => x + y, 0) : 0;
  if (!sum) return m <= 1 || (b && m <= 2) ? Object.assign(p, {hs: Array(24).fill(0)}) : no('bar');
  const s = b.top / sum, ax = L.slice(i + 1).map(only).filter(v => v > 0 && v <= 60), top = ax.length ? Math.max(...ax) : 0, fit = v => v >= s * Math.max(0, m - 1) * 0.92 && v <= s * (m + 1) * 1.08;
  if (!(ax.some(fit) || (!top && SM_AXE.some(fit))) || Math.max(...b.hs) / sum * m > 63) return no('bar');
  return Object.assign(p, {hs: b.hs.map(v => Math.min(60, Math.round(v / sum * m * 10) / 10))});
}
// Karte „Handy am Abend“ im Handy-Reiter: der letzte Abend mit seinen Stunden, der Maulwurf mit seinen Hügeln und die letzten sieben Abende
const evLast = () => {
  const t = today(), k = S.scr.ev[t] ? t : addD(t, -1), e = S.scr.ev[k], H = S.scr.h; if (!e) return {k, r: null};
  // Seiten vom nächsten Tag, mit denen noch nicht geprüft wurde, bleiben aus der Grafik draußen
  let l = evLate(k, H, e.t, true); if (l.m !== e.m) l = evLate(k, {[k]: H[k]}, e.t, true);
  return {k, r: Object.assign(l, {k, nx: e.u > 1440, s: e.s, m: e.m, t: e.t, u: e.u, a: e.a || []})};
};
// Minuten je Stunde rund um die Abschaltzeit, aus allen hochgeladenen Seiten zusammen
function evChart(r) {
  const n = r.hs.length, h0 = Math.max(0, Math.min(Math.floor(r.t / 60) - 3, n - 6)), l = r.hs.slice(h0), mx = Math.max(...l.map(v => v[0])), sc = mx > 30 ? 60 : mx > 15 ? 30 : 15, uh = i => (h0 + i) % 24, at = i => (i / l.length * 100).toFixed(2) + '%';
  TIPS.ev = l.map((v, i) => [uh(i) + ' bis ' + (uh(i) + 1) + ' Uhr', v[0] < 0.75 ? 'nicht benutzt' : dur(Math.max(1, v[0])) + ' benutzt', v[1] ? dur(Math.max(1, v[1])) + ' davon nach ' + evUhr(r.t) : ''].filter(Boolean));
  return '<figure class="ab-ch"><figcaption id="ev-ch">Minuten je Stunde</figcaption><div class="vchart"><div class="vy"><span style="bottom:100%">' + sc + ' Min</span><span style="bottom:0">0</span></div>' +
    '<div class="vplot chplot" data-ch="ev" data-start="' + (r.last >= h0 ? r.last - h0 : 0) + '" tabindex="0" role="group" aria-labelledby="ev-ch"><i class="gl" style="bottom:100%"></i><i class="gl" style="bottom:50%"></i><i class="ab-l" style="left:' + ((r.t / 60 - h0) / l.length * 100).toFixed(2) + '%"><span>' + hm(r.t) + '</span></i><div class="vcols">' +
    l.map((v, i) => '<div class="vcol chi" data-i="' + i + '">' + (v[0] >= 0.75 ? '<div class="vst" style="height:' + Math.max(4, v[0] / sc * 100).toFixed(1) + '%">' + (v[1] ? '<i class="l" style="flex:' + v[1].toFixed(2) + '"></i>' : '') + (v[0] - v[1] >= 0.75 ? '<i class="u" style="flex:' + (v[0] - v[1]).toFixed(2) + '"></i>' : '') + '</div>' : '') + '</div>').join('') +
    '</div><div class="vtip" role="status" hidden></div></div><div></div><div class="vx abs">' + l.map((v, i) => '<span style="left:' + at(i) + '">' + uh(i) + '</span>').join('') + '<span class="r" style="left:100%">' + ((uh(l.length - 1) + 1) % 24) + ' Uhr</span></div></div>' +
    '<div class="lg"><span><i style="background:var(--moon)"></i>vor der Abschaltzeit</span><span><i style="background:var(--hot)"></i>danach</span></div></figure>';
}
const EVHI = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2.6 19.4C4.4 14.8 7.6 11.6 12 11.6S19.6 14.8 21.4 19.4Z" fill="#8a5c3a"/><path d="M8.4 12.9C8.2 8.8 9.4 6.6 12 6.6S15.8 8.8 15.6 12.9Q12 14.6 8.4 12.9Z" fill="#5f566e"/><circle cx="10.6" cy="9.5" r=".8" fill="#fff"/><circle cx="13.4" cy="9.5" r=".8" fill="#fff"/><ellipse cx="12" cy="11.1" rx="1.1" ry=".8" fill="#f28da0"/><path d="M12 6.4V4.6" stroke="#fff4dc" stroke-width="2.2"/><path d="M12 4Q10.9 3 12 1.4 13.1 3 12 4Z" fill="#ff9d2e"/></svg>';
function evWeek() {
  const t = today(), ks = [...Array(7)].map((_, i) => addD(t, i - 6)), es = ks.map(k => S.scr.ev[k]), h = es.filter(Boolean).length, w = es.filter(e => e && e.s !== 'use').length;
  return '<div class="ab-w"><p>' + (h ? '<b>An ' + w + ' von ' + (h === 1 ? '1 geprüften Abend' : h + ' geprüften Abenden') + ' war dein Handy rechtzeitig weg</b>' : '<b>Die letzten sieben Abende</b>') + '</p><ol class="wk7 ab-7" aria-label="Die letzten sieben Abende">' + ks.map((k, i) => {
    const e = es[i], c = e ? e.s : 'na';
    return '<li class="' + c + (k === t ? ' td' : '') + '"><span class="vh">' + dLabel(k) + ': ' + (!e ? 'nicht geprüft' : e.s === 'use' ? dur(e.m) + ' nach ' + evUhr(e.t) + ' benutzt' : e.s === 'ok' ? 'ab ' + evUhr(e.t) + ' weg' : 'bis ' + evUhr(e.u) + ' weg') + '</span><span class="wd" aria-hidden="true">' + (k === t ? 'heute' : WD[pYmd(k).getDay()]) + '</span><span class="ab-i" aria-hidden="true">' + (c === 'use' ? EVHI : c === 'na' ? '' : MOONI) + '</span><span class="mv" aria-hidden="true">' + (!e ? '' : e.s === 'use' ? hc(e.m) : e.s === 'ok' ? 'weg' : 'bis ' + hm(e.u)) + '</span></li>';
  }).join('') + '</ol></div>';
}
function evCard() {
  if (S.set.unplanned) return '<section class="card"><h2>Handy am Abend</h2><p>Lege zuerst dein Abschaltfenster fest, damit du deine Abende auswerten kannst.</p><button class="btn" type="button" data-act="times">Zeiten einrichten</button></section>';
  const {k, r} = evLast(), t = today(), l = hills(S.plot), op = !r && scrDays().includes(k), tl = r ? evTell(r) : ['War dein Handy ' + (k === t ? 'heute' : 'gestern') + ' ab ' + evUhr(evT(k)) + ' weg?', inArtifact ? 'Das prüft PlayDo mit den Screenshots von Instagram und YouTube. Dort steht für jede Stunde ein Balken.' : op ? 'Das prüft PlayDo zusammen mit den beiden Screenshots von oben. Dort steht für jede Stunde ein Balken.' : 'Lade dafür die Seiten von Instagram und YouTube hoch. Dort steht für jede Stunde ein Balken.'];
  const btn = inArtifact ? '<p class="small mute">Screenshots liest PlayDo auf deiner GitHub-Seite aus.</p>' : op ? '' : '<p class="ab-b"><button type="button" class="btn' + (r && !(r.s === 'part' && k < t) ? '' : ' pri') + '" data-act="evgo" id="ev-go">Abend prüfen</button></p>', nu = ui.evNew; ui.evNew = false;
  return '<section class="card ab-c' + (r ? ' ' + r.s : '') + (nu ? ' neu' : '') + '"><div class="cbhead"><h2 id="evc-h" tabindex="-1">Handy am Abend</h2>' + whyBtn('w-phone') + '</div><div class="ab-g"><div class="ab-t"><p class="kick">' + (k === t ? 'Heute' : 'Gestern') + ' Abend, ' + dLabel(k) + '</p><h3>' + esc(tl[0]) + '</h3>' + (tl[1] ? '<p class="mute">' + esc(tl[1]) + '</p>' : '') + (r ? evChart(r) : '') + btn + '</div>' +
    '<div class="ab-s">' + moScene(l.length > 0) + (l.length ? '<p>' + (l.length === 1 ? 'Der Maulwurf bleibt, bis sein Hügel abgetragen ist.' : 'Der Maulwurf bleibt, bis alle Hügel abgetragen sind.') + '</p><div class="items">' + l.map(hillRow).join('') + '</div><p><button type="button" class="btn" data-v="haus">Zum Grundstück</button></p>' : '<p class="mute">' + (r && r.s === 'use' ? (hasPlot() ? 'Der Hügel ist schon abgetragen.' : 'Dein Grundstück ist noch leer, deshalb kam kein Maulwurf.') : r ? 'Der Maulwurf bleibt unter der Erde.' : 'War es danach noch an, kommt ein Maulwurf mit einer Kerze auf dem Kopf und wirft einen Hügel auf.') + '</p>') + '</div></div>' + evWeek() +
    '<details class="smhelp" data-ui="evr"' + (ui.evr ? ' open' : '') + '><summary class="disc">Regeln</summary><ul class="smrules"><li>Geprüft wird ab deiner <b>Abschaltzeit</b>, mit ' + EVTOL + ' Minuten Spielraum. Die Stunden bis 5 Uhr gehören noch zum Abend davor. Sie stehen in Digitales Wohlbefinden auf der Seite vom nächsten Tag.</li><li>War dein Handy danach noch an, wirft der Maulwurf <b>einen Hügel</b> auf. Abtragen kostet ' + MOLP + ' Nachttaler, so viel, wie ein Abend mit pünktlich weggelegtem Handy bringt. Mehr als vier Hügel gibt es nicht.</li><li>Samsung zeigt nur Minuten je Stunde. Die angebrochene Stunde zählt deshalb erst, wenn mehr lief, als bis zur Abschaltzeit möglich war.</li><li>Geprüft werden Instagram und YouTube, und zwar erst, wenn von beiden die Seite da ist. Lädst du auch die Seite einer anderen App hoch, zählt sie mit.</li><li>Trägst du einen Tag von Hand ein, bleibt sein Abend ungeprüft.</li></ul></details></section>';
}
// Prüfen und merken. Danach steht der Abend in der Karte, und der Maulwurf kommt im Bild, sobald du dein Grundstück ansiehst
function evMsg(o) {
  const u = o.l.filter(r => r.s === 'use'), r = u.length ? u[u.length - 1] : o.l[o.l.length - 1]; if (!r) return 'Zum Abend sagen die Seiten noch nichts.';
  const w = cap1(evDay(r.k)) + ' war dein Handy ';
  if (r.s !== 'use') return w + (r.s === 'ok' ? 'ab ' + evUhr(r.t) : 'bis ' + evUhr(r.u)) + ' weg. Der Maulwurf bleibt unter der Erde.';
  return w + 'nach ' + evUhr(r.t) + ' noch ' + dur(r.m) + ' an. ' + (o.neu ? 'Ein Maulwurf wirft ' + cntM(o.neu) + ' auf. Abtragen kostet ' + (o.neu > 1 ? 'je ' : '') + MOLP + ' Nachttaler.' : !hasPlot() ? 'Dein Grundstück ist noch leer, deshalb kommt kein Maulwurf.' : hills(S.plot).length > 3 && !(S.scr.ev[r.k] || {}).b ? 'Mehr als vier Hügel wirft der Maulwurf nicht auf.' : '');
}
function evSave(ds) {
  const o = evPut(ds); ui.smBack = '#evc-h'; smEnd(); ui.evNew = true; save(); render(); closeDlg(); ui.smLast = null;
  toast(evMsg(o).trim(), 'Rückgängig', () => { o.back(); save(); render(); });
}
// Was die hochgeladenen Seiten über den Abend sagen, noch vor dem Eintragen
const EVWHY = {wk: 'ist eine ganze Woche zu sehen. Wähl dort einen einzelnen Tag.', day: 'fehlt das Datum. Nimm den Screenshot bitte ungekürzt auf.', sum: 'fehlt die Zeit für den ganzen Tag. Nimm den Screenshot bitte ungekürzt auf.', bar: 'konnte ich die Balken der Stunden nicht sicher lesen. Wähl dort einen einzelnen Tag und nimm das ganze Bild auf.', txt: 'brauche ich den Screenshot selbst. Aus dem Text lassen sich die Balken nicht lesen.', fut: 'steht ein Tag, den es noch nicht gibt.', old: 'steht ein Tag, der zu weit zurückliegt. Ich prüfe die letzten sieben Abende.'};
function evResHtml() {
  const ds = ui.smEv || smReady() ? evDs() : []; if (!ds.length) return '';
  const o = evOf(ds, S.scr.h).l, l = o.filter(x => { const e = S.scr.ev[x.k]; return x.s ? !(e && e.s === x.s && e.m === x.m && e.u === x.u) : !e; }), sh = l.some(x => x.s) ? l.filter(x => x.s) : ui.smEv ? l : [];
  if (!sh.length && !ui.smEv) return '';
  return '<div class="ab-res"><h3>Handy am Abend</h3>' +
    sh.map(x => { const q = x.s ? evTell(x) : evPg(S.scr.h, x.k).length ? ['Dafür ist es noch zu früh', 'Lade beide Seiten später noch einmal hoch.'] : ['Dafür fehlen noch die Seiten von diesem Tag', 'Auf den Seiten vom Tag danach stehen nur die Stunden nach Mitternacht.']; return '<p class="ab-r ' + (x.s || 'na') + '"><span class="ab-i" aria-hidden="true">' + (x.s === 'use' ? EVHI : MOONI) + '</span><span><b>' + cap1(evDay(x.k)) + ':</b> ' + esc(q[0].charAt(0).toLowerCase() + q[0].slice(1)) + '.' + (q[1] ? '<br><span class="mute">' + esc(q[1]) + '</span>' : '') + '</span></p>'; }).join('') +
    (!sh.length ? '<p class="small mute">' + (o.length ? 'Zu diesem Abend ist nichts Neues dabei.' : 'Zu einem Abend sagen diese Seiten noch nichts.') + '</p>' : '') + '</div>';
}
function vHandy() {
  const bk = holes(S.plot), any = Object.keys(S.scr.d).length > 0;
  const dmg = bk.length ? '<section class="card dmgcard"><h2 id="sm-dmg" tabindex="-1">Ein Wildschwein ist im Garten</h2><div class="dmgg"><div>' + boScene() + '<p>' + (bk.length === 1 ? 'Es bleibt, bis das Loch zu ist.' : 'Es bleibt, bis alle Löcher zu sind.') + '</p></div><div class="items">' + bk.map(holeRow).join('') + '<p><button type="button" class="btn" data-v="haus">Zum Grundstück</button></p></div></div></section>' : '';
  return smHero() + xtCard() + evCard() + dmg + '<div class="smcols"><div class="smcol">' + (any ? smBox() + smCmpBox() : smPlanBox()) + '</div><div class="smcol">' + (any ? smAppBox() + smPlanBox() : '') + smWhBox() + '</div></div>';
}
