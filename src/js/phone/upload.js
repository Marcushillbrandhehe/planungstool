// Mehrere Bilder auf einmal (v33): Seiten einzelner Apps füllen die Plätze und zeigen, wann die App lief. Listen mit allen Apps eines Tages werden
// zusammengelegt und bringen die übrigen Apps und die Zeit gesamt. ui.smImp sammelt, was in diesem Fenster gelesen wurde: la Apps aus Listen, ld Tag der
// Liste, on ob sie zum gewählten Tag passt, pg Seiten, bad nicht lesbare, nix Bilder ohne App, h0 die gespeicherten Seiten von vorher (für „Verwerfen“)
const smNew = () => ({la: [], list: false, ld: null, on: false, total: null, zip: false, few: false, pg: [], bad: [], apps: [], nix: 0, only: null, got: false, h0: null, dnote: '', dwarn: '', ok: false, at: today()});
function smGot(res, neu) {
  const alt = ui.smImp && ui.smImp.at === today() ? ui.smImp : smNew(), r = neu ? Object.assign(smNew(), {pg: alt.pg, h0: alt.h0}) : alt, ct = ymd(nowDate()), days = scrDays(), nu = []; r.ok = false; r.only = null; r.nix = 0; r.got = true;
  const put = (l, p) => { const i = l.findIndex(o => o.day === p.day && smKey(o.n) === smKey(p.n)); if (i < 0) l.push(p); else l[i] = p; };
  for (const x of res) {
    const p = smPage(x.t, x.b);
    if (p) {
      if (x.txt) p.why = 'txt'; else if (p.why === 'wk') p.day = null; else if (p.day > ct) p.why = 'fut'; else if (p.day && p.day < addD(today(), -EVBACK)) p.why = 'old';
      p.u = p.day === ct ? nowMin() : 1440; put(p.why ? r.bad : r.pg, p);
      if (!p.why) { nu.push(p); r.bad = r.bad.filter(o => smKey(o.n) !== smKey(p.n) || (o.day && o.day !== p.day)); }
      continue;
    }
    const q = smParse(x.t), d = smDayOf(x.t);
    if (!q.apps.length) { r.nix++; if (q.total != null && !r.list) r.only = q.total; continue; }
    // zwei Listen von verschiedenen Tagen: Es zählt die, die sich noch eintragen lässt
    if (r.list && r.ld && d && d !== r.ld) { if (days.includes(r.ld) && !days.includes(d)) continue; r.la = []; r.total = null; r.zip = false; r.ld = null; }
    q.apps.forEach(a => { const o = r.la.find(b => smKey(b.n) === smKey(a.n)); if (o) o.m = Math.max(o.m, a.m); else r.la.push(a); });
    r.total = r.total == null ? q.total : q.total == null ? r.total : Math.max(r.total, q.total);
    r.list = true; r.ld = d || r.ld; r.zip = r.zip || q.zip; r.few = /\balle anzeigen\b/i.test(x.t) || (r.few && r.la.length < 4);
  }
  if (r.la.length > 3) r.few = false;
  if (nu.length) { if (!r.h0) r.h0 = JSON.stringify(S.scr.h); evKeep(nu); ui.smDirty = true; save(); }
  ui.smImp = r; ui.smErr = ''; if (nu.length || r.list) { ui.smLast = null; ui.smEd = false; }
  smDayFit(r, nu.filter(p => RQK.includes(smKey(p.n))).map(p => p.day)); smJoin(r); smShow(res.length);
}
// Apps des gewählten Tages: aus der Liste und aus den gespeicherten Seiten, je App der größere Wert
function smJoin(r) {
  const k = ui.smDay, hand = smByHand(), my = !r.ld || r.ld === k;
  r.on = r.list && (hand || my); r.apps = r.on ? r.la.map(a => ({n: a.n, m: a.m})) : [];
  if (k && (!hand || (r.on && my))) rqApps(k).forEach(([n, m]) => { const o = r.apps.find(a => smKey(a.n) === smKey(n)); if (o) o.m = Math.max(o.m, m); else r.apps.push({n, m}); });
}
// Ein Satz dazu, wie weit der gewählte Tag ist (für die Sprachausgabe und den Hinweis bei geschlossenem Fenster)
function smTell() {
  const r = ui.smImp, k = rqDays()[0], n = r.apps.length;
  if (smByHand()) return n ? n + (n === 1 ? ' App' : ' Apps') + ' gefunden, Social Media zusammen ' + dur(smSum(r)) + '.' : 'Keine Apps mit Zeiten gefunden.';
  const f = rqMiss(k, ui.smEv), a = RQK.filter(q => !f.includes(q));
  return !f.length ? rqHead(k, ui.smEv) + (ui.smEv ? '.' : ', Social Media zusammen ' + dur(smSum(r)) + '. Jetzt nur noch eintragen.') : (a.length ? rqNm(a[0]) + ' ist für ' + rqTag(k).replace(/\.$/, '') + ' gelesen. ' : '') + rqNo(k, ui.smEv);
}
function smShow(z) {
  const r = ui.smImp, tx = smTell();
  if (!g$('sm-res')) { if (view === 'handy') { ui.smDirty = false; render(); } toast(!r.pg.length && !r.list ? 'In ' + (z > 1 ? 'den Bildern' : 'dem Bild') + ' habe ich keine App-Seite erkannt.' : tx, 'Ansehen', () => { goHandy(); smOpen(ui.smDay, null, ui.smEv); }); return; }
  if (r.apps.length) ui.smTxt = false;
  smSync(); const h = g$('sm-res-h'); if (h) h.focus(); smPut(); smSay(tx);
}
// Fenster an das anpassen, was gelesen wurde: Plätze, gezählte Apps, Felder, Abend, Hilfe und der Knopf unten
function smSync() {
  const r = ui.smImp, hand = smByHand(), full = smFull(); if (!smImpRender()) return;
  g$('sm-cnt').innerHTML = full && !hand ? smCntHtml(r) : ''; g$('smf').hidden = !(hand || (full && ui.smEd)); g$('sm-evb').innerHTML = evResHtml();
  const h = g$('sm-help'); if (!h || h.dataset.m !== (hand ? 'h' : 's')) g$('sm-hlp').innerHTML = smHelp();
  const b = document.querySelector('#dlg .smsend .btn'); b.textContent = ui.smEv ? 'Abend eintragen' : 'Eintragen'; b.classList.toggle('pri', ui.smEv ? !rqDays().some(d => rqMiss(d, true).length) : smReady());
}
async function smShot(files) {
  const fs = (Array.isArray(files) ? files : [files]).filter(Boolean).slice(0, 12); if (!fs.length || ui.smBusy) return;
  ui.smErr = ''; const im = fs.filter(f => /^image\//.test(f.type || ''));
  if (!im.length) { ui.smErr = 'Das ist kein Bild. Wähl bitte einen Screenshot aus.'; smResRender(); smSay(ui.smErr); return; }
  ui.smBusy = 'Die Texterkennung wird geladen. Beim ersten Mal sind das etwa 4 MB.'; if (g$('sm-err')) g$('sm-err').textContent = ''; smResRender(); smSay(ui.smBusy);
  let w = null, i = 0; const res = [], was = () => (im.length > 1 ? 'Ich lese Bild ' + (i + 1) + ' von ' + im.length : 'Ich lese den Screenshot');
  try {
    const T = await ocrLoad(), c = window.PT_OCR || {};
    w = await T.createWorker('deu', 1, Object.assign({logger: m => { if (m && m.status === 'recognizing text' && ui.smBusy) smBusyTxt(was() + ': ' + Math.round((m.progress || 0) * 100) + '\u00a0%'); }}, c.opts || {}));
    for (; i < im.length; i++) { smBusyTxt(was() + '.'); const v = await smPrep(im[i]), r = await w.recognize(v); res.push({t: r.data.text || '', b: v.bars || null}); }
    ui.smBusy = ''; smGot(res);
  } catch (e) {
    ui.smBusy = ''; ui.smErr = 'Das Auslesen hat nicht geklappt. Prüf deine Internetverbindung und versuch es noch einmal.'; if (g$('sm-res')) { smResRender(); const h = g$('sm-help'); if (h) h.open = true; smSay(ui.smErr); } else toast(ui.smErr);
  } finally { if (w) w.terminate().catch(() => {}); }
}
// eingefügter Text ersetzt eine frühere Liste, die App-Seiten aus Bildern bleiben
function smFound(text) { smGot([{t: text, b: null, txt: true}], true); }
// Tage mit je zwei Plätzen: beim Eintragen der gewählte Tag, beim Abend alle Tage, von denen gerade Seiten gelesen wurden
function rqDays() {
  if (!ui.smEv) return [ui.smDay];
  const r = ui.smImp, l = r ? [...new Set(r.pg.filter(p => RQK.includes(smKey(p.n))).map(p => p.day))].sort() : []; return l.length ? l : [ui.smEvD];
}
const RQI = {instagram: ['#b0307a', '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.7"/><path d="M16.6 7.4h.01"/>'], youtube: ['#c8361f', '<rect x="2.8" y="5.8" width="18.4" height="12.4" rx="4"/><path d="m10.4 9.4 4.2 2.6-4.2 2.6z" fill="currentColor" stroke-width="1.4"/>']};
const rqIc = q => '<span class="kic" style="--ac:' + RQI[q][0] + '" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">' + RQI[q][1] + '</svg></span>';
// nicht lesbares Bild, das im Platz dieser App erklärt wird
const rqBad = (k, q) => (rqOk(k, q, ui.smEv) ? null : ui.smImp.bad.filter(o => smKey(o.n) === q && (rqDays().length < 2 || o.day === k)).pop() || null);
// Ein Platz: die Minuten, oder was noch fehlt und warum. „Nicht benutzt“ gibt es nur, wenn nichts dagegen spricht
function rqRow(k, q) {
  const ev = ui.smEv, n = rqNm(q), p = rqPg(k, q), ok = rqOk(k, q, ev), z = ok && !p[1], r = ui.smImp, l = r.list && (!r.ld || r.ld === k) ? r.la.find(a => smKey(a.n) === q) : null, bad = rqBad(k, q), od = ok || bad || ev ? null : r.pg.filter(o => smKey(o.n) === q && o.day !== k).pop();
  const tx = z ? 'nicht benutzt' : ok ? dur(p[1]) + (p[3] < 1440 ? ', Stand ' + evUhr(p[3]) : '') : bad ? 'Auf dem Bild ' + EVWHY[bad.why] : od ? 'Dein Bild zeigt ' + smDot(smLab(od.day)) + ' Gebraucht wird die Seite ' + smDot(rqVon(k)) : p ? 'Stand ' + evUhr(p[3]) + ', bitte noch einmal hochladen' : l && l.m ? 'In der Liste stehen ' + dur(l.m) + '. Es fehlt noch die Seite der App.' : 'fehlt noch';
  const used = (p && p[1]) || (l && l.m) || (bad && bad.m && bad.day === k), b = t => '<button type="button" class="link" data-act="smzero" data-k="' + k + '" data-q="' + q + '" aria-label="' + n + ': ' + t + '">' + t + '</button>';
  return '<li class="rq' + (ok ? ' ok' : bad || od || p ? ' warn' : '') + '">' + rqIc(q) + '<span class="rqn"><b>' + n + '</b><span>' + esc(tx) + '</span></span>' + (z ? b('Doch benutzt') : ok ? CHECK : used ? '' : b('Nicht benutzt')) + '</li>';
}
// „Nicht benutzt“ ist eine Seite mit null Minuten, „Doch benutzt“ nimmt sie wieder weg
function rqZero(k, q) {
  const h = S.scr.h[k], z = rqOk(k, q, ui.smEv) && !h[q][1];
  if (z) { delete h[q]; if (!Object.keys(h).length) delete S.scr.h[k]; } else evKeep([{day: k, n: rqNm(q), m: 0, hs: Array(24).fill(0), u: k === ymd(nowDate()) ? nowMin() : 1440}]);
  ui.smDirty = true; ui.smLast = null; ui.smEd = false; save(); smJoin(ui.smImp); g$('sm-err').textContent = ''; smSync(); smPut();
  const b = document.querySelector('#sm-imp [data-act=smzero][data-k="' + k + '"][data-q=' + q + ']'); if (b) b.focus({preventScroll: true}); smSay(smTell());
}
const smFields = r => '<fieldset class="smapps"><legend>Haken heißt: zählt für dich als Social Media</legend>' + r.apps.map((a, i) => '<label class="smapp"><input type="checkbox" data-smapp="' + i + '"' + (smSocial(a.n) ? ' checked' : '') + '><span class="n">' + esc(a.n) + '</span><span class="t">' + dur(a.m) + '</span></label>').join('') + '</fieldset>';
const smZipW = r => (r.on && r.zip ? '<p class="smwarn">Namen und Zeiten standen getrennt. Prüf bitte, ob die Minuten zu den richtigen Apps gehören.</p>' : '');
const smBadW = l => l.map(p => '<p class="smwarn">' + (p.why === 'txt' ? 'Für den Abend mit ' : 'Auf der Seite von ') + esc(p.n) + ' ' + EVWHY[p.why] + '</p>').join('');
const smDropB = '<p class="smacts"><button type="button" class="btn ghost" data-act="smdrop">Verwerfen</button></p>';
// Rückmeldung unter dem Knopf: was gerade läuft, was nicht geklappt hat und was sonst noch auf den Bildern war
function smResHtml() {
  if (ui.smBusy) return '<p class="smbusy"><span class="spin" aria-hidden="true"></span><span>' + esc(ui.smBusy) + '</span></p>';
  if (ui.smErr) return '<p class="smerr">' + esc(ui.smErr) + '</p>';
  const r = ui.smImp; return !r || !r.got ? '' : smByHand() ? smLstHtml(r) : rqNote(r);
}
// Beim Eintragen von Hand: die Apps aus der Liste mit Haken
function smLstHtml(r) {
  const n = r.apps.length;
  if (!n) return r.bad.length ? '<h3 id="sm-res-h" tabindex="-1">Seite einer App</h3>' + smBadW(r.bad) + smDropB : '<p class="smerr" id="sm-res-h" tabindex="-1">' + (r.only != null ? 'Ich habe nur die Bildschirmzeit gesamt (' + dur(r.only) + ') gefunden, aber keine einzelnen Apps.' : 'Ich habe keine Apps mit Zeiten gefunden.') + ' Nimm am besten die Liste mit allen Apps: In Digitales Wohlbefinden auf die Bildschirmzeit tippen.</p>';
  return '<div class="smres"><h3 id="sm-res-h" tabindex="-1">' + n + (n === 1 ? ' App' : ' Apps') + ' gefunden' + (r.total != null ? '<span>, Bildschirmzeit gesamt ' + dur(r.total) + '</span>' : '') + '</h3>' + smZipW(r) + smFields(r) +
    '<p class="smsum">Social Media zusammen: <b id="sm-sum">' + dur(smSum(r)) + '</b></p>' + (r.few ? '<p class="small mute">Hier stehen nur die größten Apps. Fehlt Social Media, tippe dort auf „Alle anzeigen“.</p>' : '') +
    (r.dnote ? '<p class="small mute">' + esc(r.dnote) + '</p>' : '') + (r.dwarn ? '<p class="smwarn">' + esc(r.dwarn) + '</p>' : '') + smBadW(r.bad) +
    '<p class="smacts">' + (smHeld(r) ? '<button type="button" class="btn" data-act="smuse">Trotzdem übernehmen</button>' : '') + '<button type="button" class="btn ghost" data-act="smdrop">Verwerfen</button></p></div>';
}
// Unter den Plätzen: was auf den Bildern sonst noch war
function rqNote(r) {
  const ds = rqDays(), ev = ui.smEv, f = [...new Set(ds.flatMap(d => rqMiss(d, ev)))], sh = ds.flatMap(d => RQK.map(q => rqBad(d, q))), od = r.pg.filter(p => !(RQK.includes(smKey(p.n)) && ds.includes(p.day))), t = [];
  if (r.dnote) t.push('<p class="small mute">' + esc(r.dnote) + '</p>');
  if (r.list && f.length) t.push('<p class="smwarn">Auf der Liste stehen nur die Minuten vom ganzen Tag. Tippe dort auf ' + listDe(f.map(rqNm)) + ' und mach ' + (f.length > 1 ? 'auch von beiden Seiten einen Screenshot.' : 'auch davon einen Screenshot.') + '</p>');
  else if (r.list && !ev && !r.on) t.push('<p class="small mute">Die Liste zeigt ' + esc(smLab(r.ld)) + ' und zählt deshalb für diesen Tag nicht mit.</p>');
  else if (r.list && !ev && r.few) t.push('<p class="small mute">Auf der Liste stehen nur die größten Apps. Fehlt dort Social Media, tippe auf „Alle anzeigen“ und lade auch davon ein Bild hoch.</p>');
  if (r.nix) t.push('<p class="smwarn">' + (r.nix > 1 ? 'Auf ' + r.nix + ' Bildern' : 'Auf einem Bild') + ' habe ich keine App-Seite erkannt. Dort steht oben der Name der App und darunter für jede Stunde ein Balken.</p>');
  t.push(smBadW(r.bad.filter(o => !sh.includes(o))));
  if (od.length) t.push('<p class="small mute">Außerdem gelesen: ' + esc(listDe(od.map(p => p.n + ' ' + rqVon(p.day) + ' (' + dur(p.m) + ')'))) + '</p>');
  return t.join('');
}
// Beide Seiten sind da: Summe und die Apps, die mitzählen
function smCntHtml(r) {
  const d = g$('sm-cntd'), more = r.apps.some(a => !RQK.includes(smKey(a.n)) || !smSocial(a.n));
  return '<p class="smsum"><span>Social Media zusammen: <b id="sm-sum">' + dur(smSum(r)) + '</b></span>' + (ui.smEd ? '' : '<button type="button" class="link" data-act="smedit">Minuten ändern</button>') + '</p>' +
    (r.apps.length ? '<details class="smhelp" id="sm-cntd"' + ((d && d.open) || more ? ' open' : '') + '><summary class="disc">Welche Apps zählen mit?</summary>' + smZipW(r) + smFields(r) + (r.on ? '' : '<p class="small mute">Nutzt du noch andere Social-Media-Apps? Dann lade auch die Liste mit allen Apps hoch.</p>') + '</details>' : '');
}
function smToggle(i, on) {
  const r = ui.smImp, a = r && r.apps[i]; if (!a) return;
  S.scr.apps[smKey(a.n)] = on; save();
  const s = smSum(r), b = g$('sm-sum'); if (b) b.textContent = dur(s);
  smPut(); smSay('Social Media zusammen ' + dur(s) + '.');
}
function smRead() {
  const t = g$('sm-txt'), v = t ? t.value.trim() : '';
  if (!v) { ui.smErr = 'Füg zuerst den Text aus dem Screenshot ein.'; smResRender(); smSay(ui.smErr); if (t) t.focus(); return; }
  smFound(v);
}
// Oberer Teil des Fensters: die beiden Plätze und der Knopf, von Hand das Einfügen von Text
function smImpBox() {
  const r = ui.smImp, ev = ui.smEv;
  if (smByHand()) return '<div class="smimp" id="sm-imp"><p class="small mute">' + (inArtifact ? 'Die Screenshots von Instagram und YouTube liest PlayDo auf deiner GitHub-Seite aus. Hier tippst du die Minuten ein oder fügst den Text ein, den du in der Galerie aus dem Screenshot kopierst (Symbol „T“).' : 'Tippe die Minuten unten ein oder füg den Text ein, den du in der Galerie aus dem Screenshot kopierst (Symbol „T“). Der Abend bleibt dann ungeprüft.') + '</p>' +
    '<div class="smimpb"><button type="button" class="btn" data-act="smtxt" aria-expanded="' + !!ui.smTxt + '"' + (ui.smTxt ? ' aria-controls="sm-txtbox"' : '') + '>Text einfügen</button>' + (inArtifact ? '' : '<button type="button" class="btn ghost" data-act="smhand">Doch mit Screenshots</button>') + '</div>' +
    (ui.smTxt ? '<div class="smtxt" id="sm-txtbox"><label for="sm-txt">Text aus dem Screenshot</label><textarea id="sm-txt" rows="5" placeholder="zum Beispiel: Instagram 48 Min."></textarea><p><button type="button" class="btn" data-act="smread">Auslesen</button></p></div>' : '') +
    '<div id="sm-res">' + smResHtml() + '</div></div>';
  const ds = rqDays(), k = ds[0], f = [...new Set(ds.flatMap(d => rqMiss(d, ev)))], any = ds.some(d => RQK.some(q => rqPg(d, q))), one = f.length === 1 && !ev ? RQK.find(q => q !== f[0]) : '';
  return '<div class="smimp" id="sm-imp">' + ds.map((d, i) => '<h3' + (i ? '' : ' id="sm-res-h" tabindex="-1"') + '>' + (ds.length > 1 ? cap1(smLab(d).replace(/^den /, '')) : rqHead(d, ev)) + '</h3><ul class="rqs">' + RQK.map(q => rqRow(d, q)).join('') + '</ul>').join('') +
    '<div class="smimpb"><button type="button" class="btn' + (f.length ? ' pri' : '') + '" data-act="smshot"' + (ui.smBusy ? ' disabled' : '') + '>' + IMGI + (!f.length ? 'Weitere Screenshots' : one ? rqNm(f[0]) + ' auslesen' : 'Screenshots auslesen') + '</button><input type="file" id="sm-shot" accept="image/*" multiple hidden>' + (r.pg.length || r.list || r.bad.length ? '<button type="button" class="btn ghost" data-act="smdrop"' + (ui.smBusy ? ' disabled' : '') + '>Verwerfen</button>' : '') + '</div>' +
    (!f.length || r.got ? '' : any ? (one ? '<p class="small mute">' + rqNm(one) + ' ist gespeichert. Den zweiten Screenshot kannst du auch später hochladen.</p>' : '') : '<p class="small mute">Tippe in „Digitales Wohlbefinden“ auf Instagram, danach auf YouTube, und mach auf beiden Seiten einen Screenshot ' + smDot('vom ' + (k === today() ? 'heutigen Tag' : k === addD(today(), -1) ? 'gestrigen Tag' : dLabel(k))) + (ev ? ' Die Stunden nach Mitternacht stehen auf den Seiten vom nächsten Tag.' : ' Du kannst beide Bilder auf einmal wählen oder nacheinander.') + ' Sie bleiben auf deinem Gerät.</p>') +
    '<div id="sm-res">' + smResHtml() + '</div></div>';
}
function smImpRender() { const b = g$('sm-imp'); if (b) b.outerHTML = smImpBox(); return !!b; }
// Verwerfen: wieder die Seiten, die vor diesem Fenster gespeichert waren
function smDrop() {
  const r = ui.smImp; if (r && r.h0) { S.scr.h = JSON.parse(r.h0); ui.smDirty = true; save(); }
  ui.smImp = smNew(); ui.smLast = null; if (!g$('sm-imp')) return;
  if (!smByHand()) { g$('sm-min').value = g$('sm-tot').value = ''; ui.smEd = false; }
  smJoin(ui.smImp); smSync(); smPut(); (document.querySelector('#dlg [data-act=smshot]') || document.querySelector('#dlg [data-act=smtxt]')).focus();
}
function smTxtTgl() {
  ui.smTxt = !ui.smTxt; if (!smImpRender()) return;
  const f = ui.smTxt ? g$('sm-txt') : document.querySelector('#dlg [data-act=smtxt]'); if (f) f.focus();
}
// zwischen Screenshots und dem Eintragen von Hand wechseln
function smHandTgl() {
  const r = ui.smImp; ui.smHand = !ui.smHand; ui.smTxt = ui.smEd = false; ui.smErr = ''; ui.smLast = null; r.ok = false; g$('sm-err').textContent = ''; g$('sm-min').value = g$('sm-tot').value = '';
  smDayFit(r); smJoin(r); smSync(); smPut(); (ui.smHand ? g$('sm-min') : document.querySelector('#dlg [data-act=smshot]')).focus();
}
function smEdit() { ui.smEd = true; smSync(); const m = g$('sm-min'); m.focus(); m.select(); }
function goHandy() { if (view === 'handy') return; view = 'handy'; S.tab = view; save(); render(); const h = g$('top').offsetHeight; if (scrollY > h) scrollTo(0, h); }

// Handy-Seite (v31, 2026-12-22): Oben stehen ein Ring mit den Minuten, der Knopf zum Eintragen und die letzten sieben Tage. Darunter der Verlauf,
// der Vergleich mit Lernen und Schlaf, die größten Apps aus den Screenshots, der Plan mit dem nächsten Schritt und ein Wenn-dann-Plan.
const smAvg = a => { const b = a.filter(e => e && !e.x); return b.length ? Math.round(b.reduce((s, e) => s + e.m, 0) / b.length) : null; };
// Der Ring ist voll, wenn der Plan des Tages erreicht ist. Darüber ist er ganz gefüllt und rot.
function smRing(e, r, w) {
  const c = r + w / 2 + 1, C = 2 * Math.PI * r, f = e && !e.x ? Math.min(1, e.m / e.p) : 0, at = 'cx="' + c + '" cy="' + c + '" r="' + r + '" stroke-width="' + w + '"';
  return '<svg viewBox="0 0 ' + 2 * c + ' ' + 2 * c + '" aria-hidden="true" focusable="false"><circle class="rt" ' + at + '/>' + (f ? '<circle class="ra" ' + at + ' stroke-dasharray="' + (C * f).toFixed(2) + ' ' + C.toFixed(2) + '" transform="rotate(-90 ' + c + ' ' + c + ')" style="--c:' + C.toFixed(2) + '"/>' : '') + '</svg>';
}
const smMin = m => (m < 60 ? '<b>' + m + '<small> Min</small></b>' : '<b>' + (m % 60 ? hc(m) : m / 60) + '<small> Std</small></b>');
function smHero() {
  const t = today(), y = addD(t, -1), days = scrDays(), k = scrE(t) ? t : y, e = scrE(k), nu = ui.smNew === k, dd = e && !e.x ? e.m - e.p : 0, rq = !e && !inArtifact, f = rq ? rqMiss(k) : [], ap = e && e.a ? e.a.filter(a => RQK.includes(smKey(a[0]))).map(a => a[0] + ' ' + dur(a[1])) : []; ui.smNew = '';
  const h = !e ? (rq && f.length < 2 ? (f.length ? 'Die Seite von ' + rqNm(f[0]) + ' fehlt noch' : rqHead(k)) : 'Wie lange warst du gestern in Social Media?') : e.x ? 'Kein Eintrag' : dd < 0 ? dur(-dd) + ' unter deinem Plan' : dd ? dur(dd) + ' über deinem Plan' : 'Genau in deinem Plan';
  const tx = !e ? (rq && !f.length ? 'Jetzt musst du den Tag nur noch eintragen.' : rq && f.length < 2 ? 'Erst mit beiden Seiten kannst du den Tag eintragen.' + (S.scr.since ? ' Sonst zählt er wie über dem Plan.' : '') : rq ? (S.scr.since ? 'Lade dafür heute noch zwei Screenshots hoch. Fehlt einer, zählt der Tag wie über dem Plan.' : 'Lade einmal am Tag zwei Screenshots hoch, einen von Instagram und einen von YouTube. Bis zu deinem Plan gibt es ' + SMPAY + ' Taler am Tag.') : S.scr.since ? 'Trag den Tag heute noch ein. Sonst zählt er wie über dem Plan.' : 'Trag einmal am Tag ein, was dein Handy anzeigt. Bis zu deinem Plan gibt es ' + SMPAY + ' Taler am Tag.') : (ap.length > 1 ? listDe(ap) + '. ' : '') + (e.n ? 'Dafür gab es ' + e.n + ' Taler.' : e.b ? 'Dafür hat ein Wildschwein ein Loch in deinen ' + lawnW() + ' gewühlt.' : '');
  const od = days.slice().sort(), go = od.length ? od.map((q, i) => '<button type="button" class="btn' + (i ? '' : ' pri" id="sm-go') + '" data-act="smgo" data-k="' + q + '">' + (q === t ? 'Heute' : 'Gestern') + ' eintragen</button>').join('')
    : '<span class="smok2">' + CHECK + 'Alles eingetragen.' + (scrE(t) || S.set.unplanned ? '' : ' Heute ab ' + hm(shutdown()) + ' Uhr.') + '</span>';
  return '<section class="card smhero' + (!e ? ' offen' : scrOk(e) ? '' : ' over') + (nu ? ' grow' : '') + '"><div class="smring">' + smRing(e, 50, 12) + '<p>' + (e && !e.x ? smMin(e.m) + '<span>von ' + durK(e.p) + '</span>' : '<b class="q">?</b><span>Plan ' + durK(xtLimit(k)) + '</span>') + '</p></div>' +
    '<div class="smtx"><p class="kick">' + (k === t ? 'Heute' : 'Gestern') + ', ' + dLabel(k) + '</p><h2 id="sm-head" tabindex="-1">' + h + '</h2>' + (tx ? '<p class="mute">' + tx + '</p>' : '') + '</div>' +
    '<div class="smgo">' + (rq ? rqChips(k) : '') + go + smNeuB() + '</div>' + smWeek(days) + smNext() + '</section>';
}
// Offener Tag: Welche der beiden Seiten ist schon da?
const rqChips = k => '<ul class="rqc" aria-label="Screenshots für ' + rqTag(k) + '">' + RQK.map(q => { const p = rqPg(k, q), ok = rqOk(k, q); return '<li' + (ok ? ' class="ok"' : '') + '>' + rqIc(q) + '<span><b>' + rqNm(q) + '</b><span>' + (!ok ? (p ? 'Stand ' + evUhr(p[3]) : 'fehlt noch') : p[1] ? dur(p[1]) : 'nicht benutzt') + '</span></span>' + (ok ? CHECK : '') + '</li>'; }).join('') + '</ul>';
// Die letzten sieben Tage als kleine Ringe. Offene Tage sind Knöpfe zum Eintragen.
function smWeek(days) {
  const t = today(), ks = [...Array(7)].map((_, i) => addD(t, i - 6)), es = ks.map(scrE), h = es.filter(Boolean), ok = h.filter(scrOk).length, a = smAvg(h), b = smAvg(ks.map(k => scrE(addD(k, -7))));
  const li = ks.map((k, i) => {
    const e = es[i], wd = k === t ? 'heute' : WD[pYmd(k).getDay()], op = days.includes(k), c = e ? (e.x ? 'x' : scrOk(e) ? 'ok' : 'ueb') : op ? 'op' : 'na';
    const lb = dLabel(k) + (k === t ? ', heute' : '') + ': ' + (e ? (e.x ? 'kein Eintrag, zählt wie über dem Plan' : dur(e.m) + (scrOk(e) ? ', im Plan' : ', ' + dur(e.m - e.p) + ' über dem Plan')) : op ? 'noch offen' : k === t ? 'ab ' + hm(shutdown()) + ' eintragen' : 'kein Eintrag');
    const in1 = '<span class="wd" aria-hidden="true">' + wd + '</span><span class="mr" aria-hidden="true">' + smRing(e, 15, 5) + (c === 'ok' ? CHECK : c === 'ueb' ? '<i>!</i>' : c === 'x' ? '<i>?</i>' : op ? '<i>+</i>' : '') + '</span><span class="mv" aria-hidden="true">' + (e && !e.x ? hc(e.m) : c === 'x' ? 'fehlt' : op ? 'offen' : '') + '</span>';
    return '<li class="' + c + (k === t ? ' td' : '') + '">' + (op ? '<button type="button" data-act="smgo" data-k="' + k + '" aria-label="' + lb + ', eintragen">' + in1 + '</button>' : '<span class="vh">' + lb + '</span>' + in1) + '</li>';
  }).join('');
  return '<div class="smwk"><p>' + (h.length ? '<b>' + (h.length === 1 ? (ok ? '1 Tag im Plan' : '1 Tag über dem Plan') : ok + ' von ' + h.length + ' Tagen im Plan') + '</b>' + (a == null ? '' : ' Im Schnitt ' + dur(a) + ' am Tag' + (b == null || a === b ? '' : ', ' + dur(Math.abs(a - b)) + (a < b ? ' weniger' : ' mehr') + ' als in den sieben Tagen davor') + '.') : '<b>Die letzten sieben Tage</b>') + '</p><ol class="wk7" aria-label="Die letzten sieben Tage">' + li + '</ol></div>';
}
