// Handy (v21, 2026-12-20): Social-Media-Zeit aus der Bildschirmzeit des Handys selbst eintragen. Bis zum Plan
// gibt es 20 Taler am Tag, darüber wühlt ein Wildschwein ein Loch in den Rasen (höchstens vier). Zuschütten kostet 20 Taler (FIXP), so viel, wie ein Tag im Plan bringt.
// Eine Web-App kann die Bildschirmzeit des Handys nicht auslesen, deshalb werden die Minuten eingetragen.
const SMPLANS = [15, 30, 45, 60, 90, 120, 180, 240], SMPAY = 20, FIXP = SMPAY;
const scrE = k => S.scr.d[k] || null;
const scrOk = e => !e.x && e.m <= e.p;
const afterShut = () => S.set.unplanned || rel(nowMin()) >= rel(shutdown());
// Apps eines Tages aus dem Screenshot: [[Name, Minuten], …], die größten zuerst, höchstens zwölf. Sie bleiben auf dem Gerät.
function normApps(a) {
  if (!Array.isArray(a)) return null;
  const m = new Map();
  a.slice(0, 60).forEach(q => { if (!Array.isArray(q) || typeof q[0] !== 'string') return; const n = q[0].replace(/\s+/g, ' ').trim().slice(0, 40), k = smKey(n), v = Math.round(+q[1]); if (k && !m.has(k) && v >= 1 && v <= 1440) m.set(k, [n, v]); });
  const r = [...m.values()].sort((x, y) => y[1] - x[1]).slice(0, 12); return r.length ? r : null;
}
function normScr(o) {
  const sc = o.scr && typeof o.scr === 'object' ? o.scr : {}, src = sc.d && typeof sc.d === 'object' ? sc.d : {}, d = {};
  Object.keys(src).filter(okD).sort().slice(-400).forEach(k => {
    const e = src[k]; if (!e || typeof e !== 'object') return;
    const miss = e.x === 1 || e.x === true, m = Math.round(+e.m), t = e.t == null || e.t === '' ? null : Math.round(+e.t);
    if (!miss && (!isFinite(m) || m < 0 || m > 1440)) return;
    d[k] = {m: miss ? null : m, t: !miss && t != null && isFinite(t) && t >= 0 && t <= 1440 ? t : null, p: SMPLANS.includes(+e.p) || (xtInt(+e.p,1,1440)&&o.timePlans?.[k]?.extra&&xtLimit(k,o)===+e.p) ? +e.p : 60, n: !miss && +e.n === SMPAY ? SMPAY : 0, b: e.b ? 1 : 0};
    if (miss) d[k].x = 1;
    const a = miss ? null : normApps(e.a); if (a) d[k].a = a;
  });
  const ap = sc.apps && typeof sc.apps === 'object' ? sc.apps : {}, apps = {};
  Object.keys(ap).slice(0, 120).forEach(k => { const kk = smKey(k); if (kk && typeof ap[k] === 'boolean') apps[kk] = ap[k]; });
  // Ab „since“ muss jeder Tag eingetragen werden. Wer schon Einträge hat, startet mit gestern: keine Strafen für früher.
  const ks = Object.keys(d), yy = addD(today(), -1);
  let since = okD(sc.since) ? sc.since : null;
  if (!since && ks.length) since = ks[0] > yy ? ks[0] : yy;
  o.scr = {plan: SMPLANS.includes(+sc.plan) ? +sc.plan : 60, d, apps, since};
  const wd = normWd(sc.wd); if (wd) o.scr.wd = wd; if (okD(sc.nx)) o.scr.nx = sc.nx;
  // Löcher im Rasen: plot.ho = {Stelle: Tag}. Bis v28 ging je Tag ein Bauteil kaputt (plot.brk = {Teil: Tag}); daraus wird ein Loch, die jüngsten zuerst
  const P = o.plot, sh = P.ho && typeof P.ho === 'object' ? P.ho : {}, sb = P.brk && typeof P.brk === 'object' ? P.brk : {}, ho = {}, seen = Array.isArray(P.bs) ? P.bs : [], bs = [];
  Object.keys(BZ).forEach(z => { if (okD(sh[z]) && !Object.values(ho).includes(sh[z])) { ho[z] = sh[z]; if (seen.includes(z + sh[z])) bs.push(z + sh[z]); } });
  Object.keys(sb).filter(i => ITEM[i] && !ITEM[i].night && P.own[i] && okD(sb[i])).sort((a, b) => sb[b].localeCompare(sb[a])).forEach(i => {
    const z = Object.values(ho).includes(sb[i]) ? '' : digAt(sb[i], ho); if (z) { ho[z] = sb[i]; if (seen.includes(i)) bs.push(z + sb[i]); }
  });
  P.ho = ho; delete P.brk; if (bs.length) P.bs = bs; else delete P.bs;
  Object.assign(o.scr, evNorm(sc, P));
  return o;
}
// Tage, die man gerade eintragen kann: heute erst ab der Abschaltzeit (dann ist das Handy weg) und gestern.
// Wer einen Tag bis zum Ende des nächsten Tages nicht einträgt, bekommt ihn als „über dem Plan“ (scrMiss).
function scrDays() {
  const t = today(), y = addD(t, -1), r = [];
  if (afterShut() && !scrE(t)) r.push(t);
  if (!scrE(y)) r.push(y);
  return r;
}
// Punkt am Tab und Karte auf „Heute“, solange gestern fehlt (erst, wenn du einmal eingetragen hast)
const scrDue = () => { const s = S.scr.since, y = addD(today(), -1); return !!s && y >= s && !scrE(y); };
function scrTab() {
  const b = document.querySelector('.tabs [data-v=handy]'); if (!b) return;
  const due = scrDue();
  if (b.dataset.due === String(due)) return;
  b.dataset.due = String(due); b.classList.toggle('due', due);
  b.querySelector('.hdl').innerHTML = 'Handy' + (due ? '<span class="vh">, gestern noch nicht eingetragen</span>' : '');
}
// welche Stelle das Wildschwein aufwühlt: fest aus dem Datum gewählt, nur wo noch kein Loch ist. Ein leeres Grundstück lässt es in Ruhe
function digAt(k, ho) {
  const f = Object.keys(BZ).filter(z => !ho[z]); if (!f.length) return '';
  let h = 7; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return f[h % f.length];
}
const hasPlot = () => TSHOP.some(it => owns(it.id));
function dig(k) { const z = hasPlot() ? digAt(k, S.plot.ho) : ''; if (z) S.plot.ho[z] = k; return z ? 1 : 0; }
const cntH = n => (n === 1 ? 'ein Loch' : n + ' Löcher'), lawnW = () => (owns('grass') ? 'Rasen' : 'Boden');
// Zu jedem Tag gehören zwei Screenshots (v36, 2026-12-23): die Seite von Instagram und die Seite von YouTube. Gelesene Seiten merkt sich das
// Tool sofort in S.scr.h, deshalb kann die zweite auch später kommen. Eintragen geht erst, wenn für den Tag beide da sind.
const EVREQ = ['Instagram', 'YouTube'], RQK = EVREQ.map(smKey), rqNm = q => EVREQ[RQK.indexOf(q)];
const rqPg = (k, q) => (S.scr.h[k] || {})[q] || null;
// So weit muss eine Seite reichen: zum Eintragen bis zur Abschaltzeit, für einen vergangenen Abend bis Mitternacht. Die Seiten von heute prüfen auch die letzte Nacht
const rqNeed = (k, ev) => (ev ? (k < today() ? 1440 : 0) : Math.min(1440, evT(k)));
const rqOk = (k, q, ev) => { const p = rqPg(k, q); return !!p && p[3] >= rqNeed(k, ev); };
const rqMiss = (k, ev) => RQK.filter(q => !rqOk(k, q, ev));
// Minuten eines Tages nur aus den gespeicherten Seiten
const rqApps = k => Object.values(S.scr.h[k] || {}).filter(p => p[1] && p[3] >= rqNeed(k)).map(p => [p[0], p[1]]);
const rqTag = k => (k === today() ? 'heute' : k === addD(today(), -1) ? 'gestern' : dLabel(k)), rqVon = k => (k >= addD(today(), -1) ? 'von ' : 'vom ') + rqTag(k);
const rqZero0 = (k, ev) => RQK.some(q => rqOk(k, q, ev) && !rqPg(k, q)[1]);
const rqHead = (k, ev) => { const f = rqMiss(k, ev); return f.length > 1 ? 'Zwei Screenshots für ' + rqTag(k) : f.length ? 'Es fehlt noch ' + rqNm(f[0]) : rqZero0(k, ev) ? 'Alles da für ' + rqTag(k) : 'Beide Screenshots sind da'; };
// Was noch fehlt, als Satz
function rqNo(k, ev) {
  const f = rqMiss(k, ev), a = f.filter(q => rqPg(k, q)), n = f.filter(q => !rqPg(k, q)), nm = l => listDe(l.map(rqNm)), bis = rqNeed(k, ev) >= 1440 ? 'vor Mitternacht' : 'vor deiner Abschaltzeit';
  return ((n.length > 1 ? 'Es fehlen noch die Seiten von ' + nm(n) + '. ' : n.length ? 'Es fehlt noch die Seite von ' + nm(n) + '. ' : '') +
    (a.length > 1 ? 'Die Seiten von ' + nm(a) + ' sind ' + bis + ' aufgenommen. Lade beide noch einmal hoch.' : a.length ? 'Die Seite von ' + nm(a) + ' ist ' + bis + ' aufgenommen. Lade sie noch einmal hoch.' : '')).trim();
}
// Ohne Eintrag bis zum Ende des nächsten Tages zählt ein Tag wie über dem Plan (2026-12-21): Das Wildschwein kommt
let scrNote = '';
function scrMiss() {
  const sc = S.scr; if (!sc.since) return false;
  const last = addD(today(), -2), miss = [], auto = []; let n = 0, one = '';
  let k = sc.since > addD(today(), -400) ? sc.since : addD(today(), -400);
  for (; k <= last; k = addD(k, 1)) {
    if (sc.d[k]) continue;
    const f = rqMiss(k);
    // Beide Seiten waren schon gelesen, nur „Eintragen“ fehlte: Der Tag zählt mit seinen Minuten
    if (!f.length) {
      const a = rqApps(k), e = scrPut(k, a.filter(x => smSocial(x[0])).reduce((s, x) => s + x[1], 0), null, a), ev = evPut([k]); n += e.b; if (ev) ui.evNew = true;
      auto.push('Für ' + dLabel(k) + ' waren beide Seiten da, deshalb ist der Tag jetzt eingetragen: ' + dur(e.m) + ', ' + (e.n ? 'im Plan. +' + SMPAY + ' Taler.' : dur(e.m - e.p) + ' über deinem Plan.') + (ev && ev.neu ? ' ' + evMsg(ev).trim() : ''));
      continue;
    }
    const b = dig(k); n += b;
    sc.d[k] = {m: null, t: null, p: xtLimit(k), n: 0, b, x: 1};
    miss.push(k); one = f.length === 1 ? rqNm(f[0]) : '';
  }
  if (!miss.length && !auto.length) return false;
  scrNote = auto.concat(!miss.length ? [] : (miss.length > 1 ? 'Für ' + miss.length + ' Tage fehlt dein Eintrag zur Bildschirmzeit (' + dLabel(miss[0]) + ' bis ' + dLabel(miss[miss.length - 1]) + ').' : 'Für ' + dLabel(miss[0]) + ' fehlt ' + (one ? 'die Seite von ' + one : 'dein Eintrag zur Bildschirmzeit') + '.') +
    ' Das zählt wie über dem Plan.').join(' ') + (n ? ' Ein Wildschwein hat ' + cntH(n) + ' in deinen ' + lawnW() + ' gewühlt.' : '');
  return true;
}
const smLog = k => 'Social Media unter Plan am ' + dLabel(k);
// Eintrag für einen Tag: bis zum Plan gibt es Taler, darüber kommt das Wildschwein
function scrPut(k, m, tt, ap) {
  const p = xtLimit(k), e = {m, t: tt, p, n: 0, b: 0}, a = normApps(ap);
  if (a) e.a = a;
  if (m <= p) { e.n = SMPAY; earn(SMPAY, smLog(k)); } else e.b = dig(k);
  return S.scr.d[k] = e;
}
function scrSave(k, m, tt, ap, ds) {
  const e = scrPut(k, m, tt, ap), p = e.p, hand = smByHand();
  let msg = e.n ? 'Unter deinem Plan: +' + SMPAY + ' Taler.' : dur(m - p) + ' über deinem Plan. ' + (e.b ? 'Jetzt wühlt ein Wildschwein ein Loch in deinen ' + lawnW() + '. Zuschütten kostet ' + FIXP + ' Taler.' : hasPlot() ? 'Dein ' + lawnW() + ' hat schon vier Löcher, mehr gräbt das Wildschwein nicht.' : 'Dein Grundstück ist noch leer, deshalb kommt kein Wildschwein.');
  if (!S.scr.since || k < S.scr.since) S.scr.since = k;
  const ev = evPut(ds); if (ev) { ui.evNew = true; const r = ev.l.filter(x => x.s === 'use').pop(); msg = e.b && ev.neu ? dur(m - p) + ' über deinem Plan: Ein Wildschwein wühlt ein Loch auf, zuschütten kostet ' + FIXP + ' Taler. ' + cap1(evDay(r.k)) + ' nach ' + evUhr(r.t) + ' noch ' + dur(r.m) + ' am Handy: Ein Maulwurf wirft ' + cntM(ev.neu) + ' auf, abtragen kostet ' + (ev.neu > 1 ? 'je ' : '') + MOLP + ' Nachttaler.' : ev.l.length ? msg + ' ' + evMsg(ev).trim() : msg; }
  ui.smBack = '#sm-head'; ui.smNew = k; smEnd();
  save(); render(); closeDlg(); ui.smLast = null;
  toast(msg, 'Rückgängig', () => {
    const x = scrE(k); if (!x) return;
    if (x.n) { if (S.coins < x.n) { toast('Die ' + x.n + ' Taler sind schon ausgegeben.'); return; } S.coins -= x.n; const i = S.coinLog.findIndex(c => c.n === x.n && c.w === smLog(k)); if (i >= 0) S.coinLog.splice(i, 1); }
    if (x.b) Object.keys(S.plot.ho).forEach(z => { if (S.plot.ho[z] === k) delete S.plot.ho[z]; });
    if (ev) ev.back();
    // die Zahlen stehen beim nächsten Öffnen noch da, falls du dich nur vertippt hast. Die gelesenen Seiten bleiben sowieso
    ui.smLast = {k, m: x.m, t: x.t, a: x.a || null, h: hand};
    delete S.scr.d[k]; save(); render();
    const f = g$('sm-go'); if (view === 'handy' && f) f.focus({preventScroll: true});
  });
}
// Eintrag von heute oder gestern zurücksetzen und neu eintragen (v41f): Taler und Loch dieses Tages gehen mit zurück, die gelesenen Seiten bleiben
const smNeuT = () => [today(), addD(today(), -1)].filter(k => { const e = scrE(k); return e && !e.x; });
const smNeuB = () => smNeuT().map(k => '<button type="button" class="btn ghost" data-act="smneu" data-k="' + k + '" aria-label="Eintrag von ' + rqTag(k) + ' zurücksetzen">' + cap1(rqTag(k)) + ' zurücksetzen</button>').join('');
function smNeu(k) {
  const e = scrE(k); if (!e || !smNeuT().includes(k)) return; const l = smLog(k), i = e.n ? S.coinLog.findIndex(c => c.n > 0 && c.n <= e.n && c.w === l) : -1, lg = i >= 0 ? S.coinLog[i] : null, n = Math.min(e.n, S.coins), z = Object.keys(S.plot.ho).filter(q => S.plot.ho[q] === k), bs = S.plot.bs, last = ui.smLast;
  S.coins -= n; if (lg) S.coinLog.splice(i, 1); z.forEach(q => { delete S.plot.ho[q]; }); if (bs) { S.plot.bs = bs.filter(x => !z.some(q => x === q + k)); if (!S.plot.bs.length) delete S.plot.bs; } // damit das Wildschwein beim nächsten Mal wieder hereinrennt
  delete S.scr.d[k]; ui.smLast = null; ui.smNew = ''; save(); render(); const f = document.querySelector('.smgo [data-act=smgo][data-k="' + k + '"]') || g$('sm-head'); if (f) f.focus({preventScroll: true});
  toast(cap1(rqTag(k)) + ' ist zurückgesetzt' + (z.length ? ', das Loch ist weg' : '') + (n ? ', ' + n + ' Taler sind abgezogen' : '') + '. Trag den Tag jetzt neu ein.', 'Rückgängig', () => {
    if (scrE(k)) { toast('Der Tag ist schon neu eingetragen.'); return; } S.scr.d[k] = e; S.coins += n; if (lg) { S.coinLog.splice(Math.min(i, S.coinLog.length), 0, lg); if (S.coinLog.length > 40) S.coinLog.length = 40; } z.forEach(q => { if (!S.plot.ho[q]) S.plot.ho[q] = k; }); if (z.length && bs) S.plot.bs = bs; save(); render();
  });
}
// Fenster zum Eintragen: Tag, je ein Platz für die Seite von Instagram und YouTube, darunter die Minuten und der Abend. ui.smDay ist der gewählte
// Tag, ui.smImp das, was in diesem Fenster gelesen wurde, ui.smEv „Abend prüfen“, ui.smHand „Von Hand eintragen“, ui.smEd „Minuten ändern“.
// In der Claude-Ansicht lassen sich keine Bilder auslesen, dort bleibt es beim Eintippen und beim eingefügten Text.
const smByHand = () => !ui.smEv && (inArtifact || !!ui.smHand), smFull = () => !ui.smEv && !rqMiss(ui.smDay).length, smReady = () => smByHand() || smFull();
function smEnd() { ui.smImp = null; ui.smErr = ''; ui.smTxt = false; ui.smHand = false; ui.smEd = false; ui.smDirty = false; }
function smOpen(k, back, ev) {
  const days = scrDays(), y = addD(today(), -1); if (!days.length && !ev) return;
  ui.smEv = !!ev; ui.smDay = days.includes(k) ? k : days.includes(y) ? y : days[0] || ''; ui.smEvD = evLast().k; ui.smBack = back || (ev ? '#ev-go' : '#sm-go'); ui.smErr = '';
  const l = !ev && ui.smLast && ui.smLast.k === ui.smDay ? ui.smLast : null; ui.smHand = !!(l && l.h); ui.smEd = false;
  if (!ui.smImp || ui.smImp.at !== today()) ui.smImp = smNew();
  smJoin(ui.smImp);
  dlg(smDlg()); g$('dlg').classList.add('smdlg'); smSync(); smPut();
  if (l && smReady()) { const m = g$('sm-min'), t = g$('sm-tot'), v = l.t == null ? '' : String(l.t); if (m.value !== String(l.m) || t.value !== v) { m.value = l.m; t.value = v; ui.smEd = true; smSync(); } }
  const f = smByHand() ? g$('sm-min') : rqDays().some(d => rqMiss(d, ui.smEv).length) ? document.querySelector('#dlg [data-act=smshot]:not(:disabled)') : g$('sm-res-h'); (f || document.querySelector('#dlg .qx')).focus({preventScroll: true});
}
// Schließt du das Fenster, ohne einzutragen, stehen die getippten Zahlen beim nächsten Öffnen noch da
function smHold() {
  const m = g$('sm-min'), t = g$('sm-tot'), l = ui.smLast; if (!m) return;
  ui.smLast = !ui.smEv && smReady() && (m.value.trim() || t.value.trim()) ? {k: ui.smDay, m: m.value.trim(), t: t.value.trim(), a: l && l.k === ui.smDay ? l.a : null, h: !inArtifact && smByHand()} : null;
}
function smDlg() {
  const t = today(), days = scrDays();
  return '<div class="qtop"><h2 id="dlg-h">' + (ui.smEv ? 'Abend prüfen' : 'Bildschirmzeit eintragen') + '</h2>' + qxBtn + '</div>' +
    (ui.smEv ? '' : '<div class="smday"><label for="sm-day">Tag</label><select id="sm-day">' + days.map(k => '<option value="' + k + '"' + (k === ui.smDay ? ' selected' : '') + '>' + (k === t ? 'Heute' : 'Gestern') + ' (' + dLabel(k) + ')</option>').join('') + '</select></div>') +
    smImpBox() + '<div id="sm-cnt"></div>' +
    '<form id="smf" class="smform" novalidate hidden><div class="smrow"><div><label for="sm-min">Social Media in Minuten</label><input type="number" id="sm-min" min="0" max="1440" step="1" inputmode="numeric" placeholder="zum Beispiel 45" aria-describedby="sm-err"></div>' +
    '<div><label for="sm-tot">Bildschirmzeit gesamt</label><input type="number" id="sm-tot" min="0" max="1440" step="1" inputmode="numeric" placeholder="freiwillig" aria-describedby="sm-err"></div></div></form>' +
    '<div id="sm-evb"></div><div id="sm-hlp"></div>' +
    '<div class="smsend"><p class="qhint" id="sm-err" role="alert"></p><button type="submit" form="smf" class="btn">Eintragen</button></div><p id="sm-live" class="vh" role="status" aria-live="polite"></p>';
}
// Hilfe unter den Plätzen. Von Hand eintragen ist der Ausweg, wenn sich eine Seite nicht lesen lässt
function smHelp() {
  const hand = smByHand();
  return '<details class="smhelp" id="sm-help" data-m="' + (hand ? 'h' : 's') + '"><summary class="disc">' + (hand ? 'Wo finde ich die Minuten?' : 'Hilfe zu den Screenshots') + '</summary>' + (hand ? '<ul class="smrules"><li><b>Samsung:</b> Einstellungen, „Digitales Wohlbefinden und Kindersicherung“, dann auf die Bildschirmzeit tippen. Für gestern wählst du in der Wochenübersicht den gestrigen Tag.</li><li><b>Andere Android-Handys:</b> Einstellungen, „Digital Wellbeing“.</li><li><b>iPhone:</b> Einstellungen, Bildschirmzeit, „Alle App- &amp; Websiteaktivitäten“, Kategorie „Soziale Netzwerke“.</li></ul>' +
    '<p class="small mute">Zähl die Apps zusammen, die für dich Social Media sind, mindestens ' + listDe(EVREQ) + '.</p>'
    : '<ul class="smrules"><li><b>So kommst du hin:</b> Einstellungen, „Digitales Wohlbefinden und Kindersicherung“, dann auf die Bildschirmzeit und in der Liste auf die App tippen. Oben wählst du den Tag.</li><li><b>Das muss drauf sein:</b> das Datum, die Minuten vom ganzen Tag und die Balken für die Stunden. Nimm den Bildschirm ungekürzt auf.</li><li><b>Kein Samsung oder klappt das Auslesen nicht?</b> Dann trag die Minuten von Hand ein. ' + (ui.smEv ? 'Das geht beim Eintragen des Tages, der Abend bleibt dann ungeprüft.' : 'Der Abend bleibt dann ungeprüft.') + '</li></ul>' +
      (ui.smEv ? '' : '<p><button type="button" class="btn" data-act="smhand">Von Hand eintragen</button></p>')) + '</details>';
}
function smSubmit() {
  const mEl = g$('sm-min'), tEl = g$('sm-tot'), er = g$('sm-err'), no = (tx, f) => { er.textContent = tx; (f || document.querySelector('#dlg [data-act=smshot]') || er).focus(); };
  if (!mEl) return;
  if (ui.smBusy) return no('Einen Moment noch, ich lese gerade.', document.querySelector('.smsend .btn'));
  // nur der Abend, ohne Minuten
  if (ui.smEv) { const ds = evDs(); if (evOf(ds, S.scr.h).l.some(r => r.s)) evSave(ds); else no(rqNo(rqDays()[0], true) || 'Zu diesem Abend sagen die Seiten noch nichts.'); return; }
  const k = g$('sm-day').value, ms = mEl.value.trim(), ts = tEl.value.trim();
  if (!scrDays().includes(k)) { closeDlg(); toast('Für diesen Tag gibt es schon einen Eintrag.'); render(); return; }
  if (!smReady()) return no(rqNo(k));
  const bad = !/^\d{1,4}$/.test(ms) || +ms > 1440 ? ['Trag die Social-Media-Zeit als ganze Zahl in Minuten ein, zum Beispiel 45.', mEl] : ts !== '' && (!/^\d{1,4}$/.test(ts) || +ts > 1440) ? ['Trag die Bildschirmzeit gesamt als ganze Zahl in Minuten ein.', tEl] : ts !== '' && +ts < +ms ? ['Die Bildschirmzeit gesamt ist kleiner als die Social-Media-Zeit. Prüf bitte die Zahlen.', tEl] : null;
  if (bad) { if (g$('smf').hidden) { ui.smEd = true; smSync(); } return no(bad[0], bad[1]); }
  const r = ui.smImp, l = ui.smLast;
  scrSave(k, +ms, ts === '' ? null : +ts, r.apps.length && !smHeld(r) ? r.apps.map(a => [a.n, a.m]) : l && l.k === k ? l.a : null, evDs());
}
// Loch zuschütten: kostet so viel, wie ein Tag im Plan bringt
function fillHole(z) {
  const d = S.plot.ho[z]; if (!d) return;
  if (S.coins < FIXP) { toast('Dir fehlen noch ' + (FIXP - S.coins) + ' Taler.'); return; }
  const p = holes(S.plot)[0], w = 'Loch zugeschüttet';
  S.coins -= FIXP; delete S.plot.ho[z]; coinLog(-FIXP, w); S.plot.bs = (S.plot.bs || []).filter(x => x !== z + d);
  ui.gs = ''; ui.bin = null; ui.bout = view === 'haus' ? {z, p, t: performance.now()} : null;
  save(); render();
  // Auf dem Handy bleibt das Bild am Loch, bis es zu ist
  if (ui.bout) { setTimeout(huSwap, BOGO + 40); setTimeout(() => { if (view === 'haus' && !ui.gs) gsFit(true); }, BOUT + 60); }
  const f = view === 'haus' ? document.querySelector('.gspin.fix') || document.getElementById('gstabh') : document.querySelector('.dmgcard .fix:not(:disabled)') || document.getElementById('sm-dmg') || document.getElementById('sm-head'); if (f) f.focus({preventScroll: true});
  const n = holes(S.plot).length;
  toast('Das Loch ist zu. ' + (n ? 'Noch ' + cntH(n) + ' im ' + lawnW() + '.' : 'Das Wildschwein zieht ab.'), 'Rückgängig', () => {
    if (S.plot.ho[z] || Object.values(S.plot.ho).includes(d)) return;
    S.coins += FIXP; S.plot.ho[z] = d; S.plot.bs = (S.plot.bs || []).concat(z + d); ui.bout = null;
    const i = S.coinLog.findIndex(e => e.n === -FIXP && e.w === w); if (i >= 0) S.coinLog.splice(i, 1);
    save(); render();
  });
}
// Warum das Wildschwein kam: der Tag über dem Plan oder ohne Eintrag
function holeWhy(d, kurz) {
  const e = scrE(d); if (!e) return kurz ? 'Vom Wildschwein gegraben.' : 'Das Wildschwein hat es am ' + dLabel(d) + ' gegraben.';
  return e.x ? (kurz ? 'Dein Eintrag fehlte.' : 'Das Wildschwein kam, weil dein Eintrag für ' + dLabel(d) + ' fehlte.') : (kurz ? 'Du lagst ' + dur(e.m - e.p) + ' über deinem Plan.' : 'Das Wildschwein kam, weil du am ' + dLabel(d) + ' ' + dur(e.m - e.p) + ' über deinem Social-Media-Plan lagst.');
}
// Hinweis auf der Grundstück-Karte
function dmgNote() {
  const n = holes(S.plot).length; if (!n) return '';
  return '<div class="dmgnote">' + boPic() + '<p>Ein Wildschwein hat ' + cntH(n) + ' in deinen ' + lawnW() + ' gewühlt. Tipp auf ' + (n === 1 ? 'die Schaufel im Bild, um es' : 'eine Schaufel im Bild, um ein Loch') + ' zuzuschütten.</p></div>';
}
// Zeile im Handy-Reiter: ein offenes Loch mit Tag, Grund und Preis
function holeRow(z) {
  const d = S.plot.ho[z], sh = FIXP - S.coins;
  return '<div class="item hole">' + hoPic() + '<div class="itxt"><b>Loch vom ' + dLabel(d) + '</b><span>' + (sh > 0 ? 'Dir fehlen noch ' + sh + ' Taler.' : holeWhy(d, true)) + '</span></div><button type="button" class="btn price fix' + (sh > 0 ? '' : ' pri') + '" data-act="fill" data-z="' + z + '"' + (sh > 0 ? ' disabled' : '') + ' aria-label="Loch vom ' + dLabel(d) + ' für ' + FIXP + ' Taler zuschütten"><span>Zuschütten</span>' + COIN + FIXP + '</button></div>';
}
const boQ = () => gsCtx({own: {grass: 1}, wall: PAINT.wall[0][0], roof: PAINT.roof[0][0]}, 'day', seasonOf(today()), {});
const hoPic = () => { const q = boQ(); return '<span class="ithumb" aria-hidden="true"><svg viewBox="-40 -29 80 58" focusable="false">' + gsHole(q, 9) + gsHole(q, 9, true) + '</svg></span>'; };
// kleines Bild für Hinweis und Handy-Reiter: Wildschwein am Loch, auf einem Streifen Rasen
function boPic() {
  const q = boQ();
  return '<svg class="bopic" viewBox="-40 -52 146 76" aria-hidden="true" focusable="false">' + ('<g transform="translate(50 2)">' + gsHole(q, 9) + '</g>' + boar(q, 36) + '<g transform="translate(50 2)">' + gsHole(q, 9, true) + '</g>').replace(/hg-/g, 'gp-').replace(/ class="[^"]*"/g, '') + '</svg>';
}
function boScene() {
  const k = gsK(), se = seasonOf(today()), q = gsCtx({own: {grass: 1}, wall: PAINT.wall[0][0], roof: PAINT.roof[0][0]}, k, se, {}), T = s => gsTint(s, k), sky = gsSky(q), dig = [[-40, -34, 0], [-30, -44, 0.5], [22, -30, 0.95], [-50, -26, 1.4], [-24, -38, 1.9], [-36, -30, 2.4]];
  let f = ''; for (let x = -196; x < 200; x += 14.6) f += 'M' + gn(x) + ' -18v-30l4.4-7 4.4 7v30z';
  const s = '<defs><linearGradient id="bs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[1] + '"/><stop offset="1" stop-color="' + sky[2] + '"/></linearGradient><linearGradient id="bs-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + T(q.c.lawn[0]) + '"/><stop offset="1" stop-color="' + T(q.c.lawn[1]) + '"/></linearGradient><radialGradient id="bs-glow"><stop offset="0" stop-color="#ffe08c" stop-opacity=".95"/><stop offset="1" stop-color="#ffcf66" stop-opacity="0"/></radialGradient></defs>' +
    '<rect x="-200" y="-80" width="400" height="80" fill="url(#bs-sky)"/>' + gP('M-200-24C-150-40-110-30-60-38S60-44 110-34 170-36 200-30V0H-200Z', T(q.c.h3)) + T(gP(gBlob(-150, -30, 34, 17, 11, 4) + gBlob(158, -28, 40, 18, 12, 8), q.c.hedge[0])) +
    '<rect x="-200" y="-22" width="400" height="60" fill="url(#bs-l)"/>' + T(gR(-200, -42, 126, 4.6, '#dcd4c3') + gR(-200, -28, 126, 4.6, '#dcd4c3') + gR(74, -42, 126, 4.6, '#dcd4c3') + gR(74, -28, 126, 4.6, '#dcd4c3') + '<g clip-path="url(#bs-c)">' + gP(f, '#fdfbf5', ' stroke="#cfc6b3" stroke-width=".7"') + '</g>' + '<g transform="translate(0 -18) skewX(-20) scale(1 .3) translate(0 18)"><g clip-path="url(#bs-d)">' + gR(-80, -42, 160, 4.6, '#dcd4c3') + gR(-80, -28, 160, 4.6, '#dcd4c3') + gP(f, '#fdfbf5', ' stroke="#cfc6b3" stroke-width=".7"') + '</g></g>') +
    '<defs><clipPath id="bs-c"><path d="M-200-80H-74V38H-200ZM74-80H200V38H74Z"/></clipPath><clipPath id="bs-d"><path d="M-72-80H72V38H-72Z"/></clipPath></defs>' +
    '<g class="bo" transform="translate(-26 18)"><g transform="translate(50 1)">' + gsHole(q, 9) + '</g><g class="bo-mv">' + T(gE(0, -0.4, 34, 5, '#14222f', gO(0.2))) + '<g class="bo-b">' + boar(q, 36).replace(/hg-/g, 'bs-') + '</g></g>' + dig.map((c, i) => '<g transform="translate(47 -1)"><g class="bo-c" style="--x:' + c[0] + 'px;--y:' + c[1] + 'px;--d:' + c[2] + 's">' + T(gP(gFlat(0, 0, 2.6 + i % 3 * 0.7, 2.1 + i % 2 * 0.6, i + 2), ERD[i % 3])) + '</g></g>').join('') + '<g transform="translate(50 1)">' + gsHole(q, 9, true) + '</g></g>';
  return '<div class="bosc" role="img" aria-label="Ein Wildschwein wühlt ein Loch in den Rasen"><svg viewBox="-150 -58 300 96" aria-hidden="true" focusable="false">' + s + '</svg></div>';
}
// Social Media pro Tag, die letzten 14 Tage, mit dem Plan des jeweiligen Tages als Strich
function smBox() {
  const t = today(), ks = []; for (let i = 13; i >= 0; i--) ks.push(addD(t, -i));
  const es = ks.map(scrE), have = es.filter(Boolean);
  const head = '<h3 id="sm-h">Social Media pro Tag</h3>';
  TIPS.sm = [];
  if (!have.length) return '<section class="chartbox smbox">' + head + '<p class="mute">Sobald du Tage einträgst, siehst du hier die letzten zwei Wochen neben deinem Plan.</p></section>';
  const mx = Math.max(...have.map(e => Math.max(e.m || 0, e.p))), st = mx > 240 ? 120 : 60, sc = Math.ceil(mx / st) * st;
  const ok = have.filter(scrOk).length, mm = have.filter(e => !e.x), miss = have.length - mm.length, avgM = mm.length ? Math.round(mm.reduce((a, e) => a + e.m, 0) / mm.length) : null;
  const lead = 'An ' + ok + ' von ' + (have.length === 1 ? '1 Tag' : have.length + ' Tagen') + ' im Plan' + (miss ? ' (' + (miss === 1 ? '1 Tag' : miss + ' Tage') + ' ohne Eintrag)' : '') + (avgM != null ? ', im Schnitt ' + dur(avgM) + ' am Tag' : '') + '.';
  TIPS.sm = ks.map((k, i) => { const e = es[i]; return [dLabel(k) + (k === t ? ', heute' : ''), !e || e.x ? 'kein Eintrag' : dur(e.m) + ' Social Media', !e ? '' : e.x ? 'zählt wie über dem Plan' + (e.b ? ', ein Loch im Rasen' : '') : scrOk(e) ? 'im Plan von ' + dur(e.p) : dur(e.m - e.p) + ' über dem Plan von ' + dur(e.p), e && e.t != null ? 'Bildschirmzeit gesamt ' + dur(e.t) : ''].filter(Boolean); });
  const pk = es.reduce((a, e, i) => e && !e.x && (a < 0 || e.m > es[a].m) ? i : a, -1), n = ks.length, li = es.reduce((a, e, i) => e ? i : a, n - 1);
  const yl = v => v ? hrs(v) : '0';
  const chart = '<div class="vchart"><div class="vy"><span style="bottom:100%">' + yl(sc) + '</span><span style="bottom:50%">' + yl(sc / 2) + '</span><span style="bottom:0">0</span></div>' +
    '<div class="vplot chplot" data-ch="sm" data-start="' + li + '" tabindex="0" role="group" aria-labelledby="sm-h" aria-describedby="sm-kb"><i class="gl" style="bottom:100%"></i><i class="gl" style="bottom:50%"></i><div class="vcols">' +
    es.map((e, i) => '<div class="vcol chi" data-i="' + i + '">' + (e && e.x ? '<div class="vbar miss" style="height:' + (e.p / sc * 100).toFixed(1) + '%"></div><i class="vpl" style="bottom:' + (e.p / sc * 100).toFixed(1) + '%"></i>' : e ? '<div class="vbar' + (scrOk(e) ? '' : ' over') + '" style="height:' + Math.max(e.m ? 1 : 0, e.m / sc * 100).toFixed(1) + '%">' + (i === pk && e.m ? '<span class="vv' + (i >= n - 2 ? ' r' : i <= 1 ? ' l' : '') + '">' + hrs(e.m) + '</span>' : '') + '</div><i class="vpl" style="bottom:' + (e.p / sc * 100).toFixed(1) + '%"></i>' : '') + '</div>').join('') +
    '</div><div class="vtip" role="status" hidden></div></div><div></div><div class="vx">' + ks.map(k => '<span>' + WD[pYmd(k).getDay()] + '</span>').join('') + '</div></div>';
  const tb = ks.map((k, i) => { const e = es[i]; return '<tr><td>' + dLabel(k) + '</td><td class="num">' + (e && !e.x ? dur(e.m) : 'kein Eintrag') + '</td><td class="num">' + (e ? dur(e.p) : '') + '</td><td class="num">' + (e && e.t != null ? dur(e.t) : '') + '</td><td>' + (e ? (e.x ? 'zählt wie über dem Plan' : scrOk(e) ? 'im Plan, +' + e.n + ' Taler' : 'über dem Plan') + (e.b ? ', ein Loch im Rasen' : '') : '') + '</td></tr>'; }).join('');
  return '<section class="chartbox smbox">' + head + '<p class="lzsum">' + esc(lead) + '</p>' +
    '<div class="lg"><span><i style="background:var(--moon)"></i>im Plan</span><span><i style="background:var(--hot)"></i>über dem Plan</span>' + (miss ? '<span><i class="lgm"></i>ohne Eintrag</span>' : '') + '<span><i class="lgp"></i>dein Plan an dem Tag</span></div>' + chart +
    '<p class="mute small">Die letzten zwei Wochen.</p><p id="sm-kb" class="vh">Mit den Pfeiltasten links und rechts gehst du durch die Tage.</p>' +
    '<details class="tv"><summary class="disc">Als Tabelle</summary><div class="tbl"><table><thead><tr><th>Tag</th><th class="num">Social Media</th><th class="num">Plan</th><th class="num">Bildschirmzeit</th><th>Ergebnis</th></tr></thead><tbody>' + tb + '</tbody></table></div></details></section>';
}
