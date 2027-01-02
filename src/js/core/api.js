// --- API (v47): Aufgaben von außen eintragen und abhaken, Aufgaben und Zeitstrahl abfragen. Nur auf Wunsch, von Anfang an aus.
// Weg: Realtime Database unter api/{Schlüssel}. stand schreibt PlayDo, auftraege legen andere Programme ab, antworten gibt PlayDo.
// Wer den Schlüssel hat, darf lesen und Aufträge geben. Ändern und löschen darf nur der Browser, der den Schlüssel angelegt hat (owner).
// Der Schlüssel steht nicht in S, also auch nicht in der Datensicherung und nicht in den Codes für Nachbarn.
const AKEY = 'playdo-api-v1', APIDB = 'planungstool-nachbarn-default-rtdb', APIURL = liveEmu ? 'http://127.0.0.1:9000' : 'https://' + APIDB + '.europe-west1.firebasedatabase.app';
const APIGAP = liveEmu ? 1000 : 10000, APIKEEP = 7 * 864e5, APITAGE = 14, APIREP = {taeglich: 'daily', werktags: 'workdays', woechentlich: 'weekly', zweiwoechentlich: 'biweekly', monatlich: 'monthly'};
const API = {st: 'off', d: null, off: [], q: {}, last: '', at: 0, busy: false, timer: 0, on: false, err: ''};
let LA = {on: false, key: '', uid: '', seen: {}, del: []};
const apiAdr = () => APIURL + '/api/' + LA.key;
function apiSave() { try { localStorage.setItem(AKEY, JSON.stringify(LA)); } catch (e) {} }
function apiKeyNew() { const z = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789', a = []; while (a.length < 40) for (const b of crypto.getRandomValues(new Uint8Array(64))) if (b < z.length * 4 && a.length < 40) a.push(z[b % z.length]); return a.join(''); }
const apiId = s => typeof s === 'string' && /^[A-Za-z0-9_-]{1,60}$/.test(s);
// ohne leere Felder, die Datenbank kennt sie nicht
const apiObj = o => { const r = {}; for (const k in o) if (o[k] !== '' && o[k] != null) r[k] = o[k]; return r; };
const apiRepOf = x => (x.rep ? Object.keys(APIREP).find(k => APIREP[k] === x.rep.k) : '');

// Was von außen zu lesen ist: Aufgaben und Termine im Zeitstrahl. Schlaf, Handy, Taler, Stadt und Nachbarn stehen nicht darin.
function apiStand() {
  const t = today(), wk = tMin(S.set.wake), lm = taskMins(), auf = {}, zs = {}, von = {};
  for (let i = 0; i < APITAGE; i++) {
    const k = addD(t, i), e = [], ohne = [];
    dayPlan(k).forEach(p => p.items.forEach(it => {
      if (!apiId(it.x.id)) return;
      const vis = it.parts.filter(v => v[0] < p.z);
      if (!vis.length) { if (!it.x.done) ohne.push(it.x.id); return; }
      vis.forEach(v => e.push([v[0], {art: 'aufgabe', id: it.x.id, titel: it.x.title, von: hm(v[0] + wk), bis: hm(Math.min(p.z, v[1]) + wk), fenster: p.w.flex ? null : p.w.i + 1, erledigt: !!it.x.done}]));
      if (!von[it.x.id]) von[it.x.id] = [hm(vis[0][0] + wk), hm(Math.min(p.z, vis[vis.length - 1][1]) + wk)];
    }));
    noWin(k).forEach(x => { if (apiId(x.id)) ohne.push(x.id); });
    const ganz = calOn(k).filter(c => !c.s).map(c => c.t);
    calRel(k).forEach(v => e.push([v[0], {art: 'termin', id:v[2].id, titel: v[2].t, von: hm(v[0] + wk), bis: hm(v[1] + wk)}]));
    zs[k] = {fenster: wins(k).map(w => ({nr: w.i + 1, von: w.s, bis: w.e})), eintraege: e.sort((a, b) => a[0] - b[0]).map(v => v[1]), ganztaegig: ganz, ohne_platz: ohne, abschaltzeit: S.set.unplanned ? null : hm(shutdown())};
  }
  const alt = addD(t, 1 - APITAGE);
  S.tasks.forEach(x => {
    if (!apiId(x.id) || (x.done && !(x.doneAt >= alt))) return;
    const z = von[x.id] || [];
    auf[x.id] = apiObj({titel: x.title, projekt: projOf(x), tag: x.plan, frist: okD(x.dl) ? x.dl : '', dauer: x.dur, gelernt: lm[x.id] || 0, fenster: x.win != null && x.win!==FLEX_WIN && winAt(x.win,x.plan>t?x.plan:t) ? x.win + 1 : '', von: z[0], bis: z[1], langeweile: x.bor, wiederholen: apiRepOf(x), erledigt: !!x.done, erledigt_am: x.done ? x.doneAt : '', erledigt_um: x.done && calT(x.doneT) ? x.doneT : '', auftrag: x.api,
      schritte: x.steps && x.steps.length ? x.steps.map(s => ({text: s.t, erledigt: !!s.done})) : ''});
  });
  const r = S.timer && S.tasks.find(x => x.id === S.timer.id);
  return apiObj({heute:t, kalendertag:ymd(nowDate()), terminAnzahl:S.cal.length, termine:Object.fromEntries(S.cal.filter(c=>c.d>=t||c.r&&(!c.u||c.u>=t)).map(c=>[c.id,{titel:c.t,tag:c.d,von:c.s,bis:c.e,wiederholung:c.r||''}])), aufgaben: auf, zeitstrahl: zs, laeuft: r && apiId(r.id) ? {id: r.id, titel: r.title, seit: hhmm(S.timer.ts)} : ''});
}

// Aufträge ausführen. Alles darin kommt von außen: prüfen, kürzen, und beim Zeichnen maskiert esc.
const apiTxt = (v, n) => (typeof v === 'string' || typeof v === 'number' ? String(v).replace(/\s+/g, ' ').trim().slice(0, n) : '');
const APIFELD = ['tu', 'titel', 'projekt', 'tag', 'frist', 'dauer', 'start', 'fenster', 'langeweile', 'wiederholen', 'wenn', 'dann', 'schritte'];
function apiNeu(o, q, staged=false) {
  const bad = m => ({ok: false, text: m}), t = today(), has = k => o[k] != null && o[k] !== '';
  const da = S.tasks.find(x => x.api === q); if (da) return {ok: true, id: da.id, text: 'Aufgabe ist eingetragen.'};
  const fr = Object.keys(o).find(k => !APIFELD.includes(k)); if (fr) return bad('Das Feld „' + apiTxt(fr, 40) + '“ gibt es nicht. Möglich sind: ' + APIFELD.join(', ') + '.');
  const title = apiTxt(o.titel, 200); if (!title) return bad('Es fehlt ein „titel“.');
  const k = has('tag') ? o.tag : t;
  if (!okDay(k)) return bad('„tag“ muss ein Datum wie 2026-12-24 sein.');
  if (k < t) return bad('„tag“ liegt in der Vergangenheit.');
  if (has('frist') && !okDay(o.frist)) return bad('„frist“ muss ein Datum wie 2026-12-24 sein.');
  if (has('dauer') && !(Number.isInteger(o.dauer) && o.dauer >= 5 && o.dauer <= 600)) return bad('„dauer“ muss eine ganze Zahl von 5 bis 600 sein (Minuten).');
  if (has('langeweile') && !(Number.isInteger(o.langeweile) && o.langeweile >= 0 && o.langeweile <= 7)) return bad('„langeweile“ muss eine ganze Zahl von 0 bis 7 sein.');
  if (has('wiederholen') && !Object.prototype.hasOwnProperty.call(APIREP, o.wiederholen)) return bad('„wiederholen“ kann sein: ' + Object.keys(APIREP).join(', ') + '.');
  let win = null;
  if (has('fenster')) { win = o.fenster - 1; if (!Number.isInteger(o.fenster) || win===FLEX_WIN || !winAt(win,k)) return bad('„fenster“ muss eine Zahl von 1 bis ' + S.set.wins.length + ' sein.'); }
  if (has('start')) {
    if (!calT(o.start)) return bad('„start“ muss eine Uhrzeit wie 09:45 sein.');
    const n = atBad(o.start, k); if (n) return bad(n);
    const w = winFor(o.start, k); if (fixedBlocks() && win != null && w.i !== win) return bad('Die Startuhrzeit liegt nicht in Arbeitsfenster ' + (win + 1) + '.');
    win = w.i;
  }
  if (has('schritte') && (typeof o.schritte !== 'object' || Object.values(o.schritte).length > STPN)) return bad('„schritte“ muss eine Liste mit höchstens ' + STPN + ' Texten sein.');
  const lp = S.lastProj, x = planTask({title, proj: apiTxt(o.projekt, 80), plan: k, dl: o.frist || '', dur: o.dauer, bor: has('langeweile') ? o.langeweile : null, win, at: o.start, rep: APIREP[o.wiederholen], when: apiTxt(o.wenn, 200), then: apiTxt(o.dann, 200)});
  S.lastProj = lp; x.api = q; if(staged&&/^[a-f0-9]{32}$/.test(q))x.id=q;
  if (has('schritte')) { Object.values(o.schritte).map(s => apiTxt(s, 200)).filter(Boolean).forEach(s => x.steps.push({id: uid(), t: s, done: false})); normSteps(x); }
  if(!staged) { save(); render(); toast('Über die API: ' + planMsg(x).replace(/^Aufgabe/, () => '„' + title + '“')); }
  return {ok: true, id: x.id, text: planMsg(x)};
}
function apiEdit(x,o){
  const has=k=>Object.hasOwn(o,k),fail=text=>({ok:false,text});
  const keys=['titel','projekt','tag','frist','dauer','fenster','start','langeweile'];
  if(!keys.some(has)||Object.keys(o).some(k=>!keys.includes(k)&&k!=='tu'&&k!=='id'))return fail('Ungültige Änderung.');
  const y={...x};
  if(has('titel')){y.title=apiTxt(o.titel,200);if(!y.title)return fail('Titel fehlt.');}
  if(has('projekt'))y.proj=apiTxt(o.projekt,80);
  if(has('tag')){if(!okDay(o.tag)||o.tag<today())return fail('Ungültiger Tag.');y.plan=o.tag;}
  if(has('frist')){if(o.frist!==''&&!okDay(o.frist))return fail('Ungültige Frist.');y.dl=o.frist;}
  if(has('dauer')){if(!Number.isInteger(o.dauer)||o.dauer<5||o.dauer>600)return fail('Ungültige Dauer.');y.dur=o.dauer;}
  if(has('langeweile')){if(!Number.isInteger(o.langeweile)||o.langeweile<0||o.langeweile>7)return fail('Ungültige Langeweile.');y.bor=o.langeweile;}
  if (x.portions) {
    if (y.dur!==x.dur || y.plan!==x.plan) return fail('Ändere die Tagesanteile in der Aufteilung der Aufgabe.');
    if (!y.dl || y.dl<x.portions.at(-1).d) return fail('Die Frist muss alle Tagesanteile einschließen.');
  }
  const k=y.plan>today()?y.plan:today();
  if(has('fenster')){
    delete y.at;
    if(o.fenster===null)delete y.win;
    else if(!Number.isInteger(o.fenster)||o.fenster-1===FLEX_WIN||!winAt(o.fenster-1,k))return fail('Ungültiges Arbeitsfenster.');
    else y.win=o.fenster-1;
  }
  if(has('start')){
    if(o.start==='')delete y.at;
    else{
      const w=calT(o.start)&&winFor(o.start,k);
      if(!w||fixedBlocks()&&has('fenster')&&w.i!==y.win)return fail('Ungültiger Start.');
      y.win=w.i;y.at=atStd(o.start,w);
    }
  }
  if(y.win!=null&&(!winAt(y.win,k) || y.win===FLEX_WIN&&!y.at)){delete y.win;delete y.at;}
  if (!lpShiftTask(x,y.plan)) return fail('Prüfe den Lerntag und die Reihenfolge im Lernplan.');
  delete x.win;delete x.at;Object.assign(x,y);
  return {ok:true,id:x.id,text:'Aufgabe geändert.'};
}
function apiDo(o, q, staged=false) {
  if (!o || typeof o !== 'object') return {ok: false, text: 'Der Auftrag muss ein JSON-Objekt sein.'};
  if (o.tu === 'neu') return apiNeu(o, q, staged);
  if(staged&&o.tu==='termin'){
    const t=apiTxt(o.titel,80),d=o.tag,s=o.von||'',e=o.bis||'',id=q.slice(0,20);
    const error=calBad(t,d,!s&&!e,s,e,'',false);
    if(error||d<today())return {ok:false,text:error?error[0]:'Ungültiges Datum.'};
    if(!S.cal.some(c=>c.id===id)){S.cal.push({id,t,d,s,e,r:'',c:today()});calV++;}
    return {ok:true,id,text:'Termin angelegt.'};
  }
  if(!['erledigt','offen'].includes(o.tu)&&!(staged&&['aendern','loeschen'].includes(o.tu)))return {ok:false,text:'Unbekannter Befehl.'};
  if (!apiId(o.id)) return {ok:false,text:'Bitte gib eine gültige Aufgaben-ID an.'};
  // id ist die Kennung der Aufgabe oder die des Auftrags, der sie angelegt hat
  const x = S.tasks.find(t => t.id === o.id) || (apiId(o.id) && S.tasks.find(t => t.api === o.id));
  if (!x) return {ok: false, text: 'Es gibt keine Aufgabe mit dieser „id“.'};
  if(staged&&S.timer?.id===x.id)return {ok:false,text:'Beende zuerst den Timer dieser Aufgabe.'};
  if(o.tu==='aendern')return apiEdit(x,o);
  if(o.tu==='loeschen'){
    Object.values(S.days).forEach(d=>(d.units||[]).forEach(u=>{if(u.id===x.id)u.t=String(x.title).slice(0,80);}));
    S.tasks.splice(S.tasks.indexOf(x),1);
    return {ok:true,id:x.id,text:'Aufgabe gelöscht.'};
  }
  if (o.tu === 'erledigt') { if (x.done) return {ok: true, id: x.id, text: 'Die Aufgabe war schon erledigt.'}; const problem=taskDone(x, staged); if (problem) return {ok:false,text:problem}; return {ok: true, id: x.id, text: 'Die Aufgabe ist erledigt.'}; }
  if (!x.done) return {ok: true, id: x.id, text: 'Die Aufgabe war schon offen.'};
  lpReopenTask(x); if(!staged) { save(); render(); toast('Über die API: „' + x.title + '“ ist wieder offen.'); }
  return {ok: true, id: x.id, text: 'Die Aufgabe ist wieder offen.'};
}
// Beim Tippen, Ziehen und bei offenen Fenstern wartet der Auftrag, damit nichts unter den Händen neu gezeichnet wird
function apiWait() {
  const a = document.activeElement, c = document.getElementById('cel');
  return !!visiting || !!(a && ((a.tagName === 'INPUT' && !['checkbox', 'radio', 'range', 'button'].includes(a.type)) || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT')) || !document.getElementById('ov').hidden || !!ind || !!gridDrag || !!(c && !c.hidden);
}
async function apiRun() {
  if (acSigned() || !AC.core || !LA.uid || LA.uid!==AC.core.au.currentUser?.uid || API.st !== 'ready' || !LA.on || API.busy) return;
  const up = {}, ks = Object.keys(API.q).sort().slice(0, 50), neu = [];
  for (const q of ks) {
    // schon ausgeführt, nur die Antwort kam nicht an: nicht noch einmal ausführen
    let a = LA.seen[q];
    if (!a) {
      if (apiWait()) break;
      try { a = apiDo(API.q[q], q); } catch (e) { a = {ok: false, text: 'Der Auftrag ließ sich nicht ausführen.'}; }
      a.um = Date.now(); LA.seen[q] = a; apiSave();
    }
    up['auftraege/' + q] = null; up['antworten/' + q] = a; neu.push(q);
  }
  for (const q in LA.seen) if (!API.q[q] && Date.now() - LA.seen[q].um > APIKEEP) { up['antworten/' + q] = null; neu.push(q); }
  const s = apiStand(), js = JSON.stringify(s), due = js !== API.last && (neu.length || Date.now() - API.at >= APIGAP);
  if (due) { up.stand = Object.assign({version: 1, zeit: API.D.serverTimestamp()}, s); up.owner = live.uid; }
  if (!Object.keys(up).length) return;
  API.busy = true; const key = LA.key;
  try {
    await API.D.update(API.D.ref(API.d, 'api/' + key), up);
    if (key === LA.key && LA.on) {
      if (due) { API.last = js; API.at = Date.now(); }
      neu.forEach(q => { delete API.q[q]; if (up['antworten/' + q] === null) delete LA.seen[q]; }); apiSave(); API.err = '';
    }
  } catch (e) { API.err = 'Die Datenbank hat das Hochladen abgelehnt. Ist sie angelegt und sind die Regeln veröffentlicht?'; API.at = Date.now(); }
  API.busy = false; apiCardUp(); if (Object.keys(API.q).length && !API.err) apiTouch();
}
// save() meldet jede Änderung, dazu schaut apiTick alle paar Sekunden nach, denn der Zeitstrahl ändert sich auch mit der Uhrzeit
function apiTouch() { if (!LA.on || API.st !== 'ready' || API.timer) return; API.timer = setTimeout(() => { API.timer = 0; apiRun(); }, 400); }
async function apiInit() {
  if (!liveHost() || API.st === 'load' || API.st === 'ready') return;
  API.st = 'load'; apiCardUp();
  // ohne Netz gestartet: Die Anmeldung merkt sich den Fehlschlag, für den nächsten Versuch wird er verworfen
  if (live.st === 'fail') live.ready = null;
  try {
    if (!(await liveInit())) throw new Error('live');
    if (!API.d) {
      const D = await import(FB_URL + 'database.js');
      API.D = D; API.d = D.getDatabase(live.k.au.app, liveEmu ? 'http://127.0.0.1:9000?ns=' + APIDB : APIURL);
      if (liveEmu) D.connectDatabaseEmulator(API.d, '127.0.0.1', 9000);
      D.onValue(D.ref(API.d, '.info/connected'), s => { API.on = s.val() === true; apiCardUp(); });
      setInterval(apiRun, liveEmu ? 1000 : 5000);
    }
    API.st = 'ready';
  } catch (e) { API.st = 'fail'; apiCardUp(); setTimeout(() => { if (API.st === 'fail' && (LA.on || LA.del.length)) apiInit(); }, liveEmu ? 2000 : 30000); return; }
  await apiDrop();
  if (LA.on) apiFollow(); else apiCardUp();
}
async function apiFollow() {
  API.off.forEach(f => f()); API.off = []; API.q = {}; API.last = ''; API.at = 0;
  if (acSigned() || (LA.uid && LA.uid !== live.uid)) return;
  LA.uid = live.uid; apiSave();
  const key = LA.key;
  await apiRun();
  if (!LA.on || key !== LA.key) return;
  API.off.push(API.D.onValue(API.D.ref(API.d, 'api/' + key + '/auftraege'), s => { if (key !== LA.key) return; const v = s.val(); API.q = v && typeof v === 'object' ? v : {}; apiRun(); }, () => { API.err = 'Aufträge lassen sich gerade nicht lesen. Sind die Regeln veröffentlicht?'; apiCardUp(); }));
  apiCardUp();
}
// ausgeschaltete und alte Schlüssel in der Datenbank löschen. Klappt es nicht, beim nächsten Start noch einmal
async function apiDrop() {
  if (API.st !== 'ready') return;
  for (const k of LA.del.slice()) { try { await API.D.remove(API.D.ref(API.d, 'api/' + k)); LA.del = LA.del.filter(x => x !== k); apiSave(); } catch (e) {} }
}
function apiStart() {
  LA = {on: true, key: apiKeyNew(), uid: '', seen: {}, del: LA.del}; apiSave(); API.err = ''; apiCardUp();
  if (API.st === 'ready') apiFollow(); else apiInit();
}
function apiStop(quiet) {
  if (LA.key) LA.del.push(LA.key);
  API.off.forEach(f => f()); API.off = []; API.q = {}; API.last = ''; API.err = '';
  LA = {on: false, key: '', uid: '', seen: {}, del: LA.del}; apiSave();
  if (API.st === 'ready') apiDrop(); else apiInit();
  apiCardUp(); if (!quiet) toast('Die API ist aus. Deine Aufgaben werden aus der Datenbank gelöscht.');
}
function apiBoot() {
  let o = {}; try { o = JSON.parse(localStorage.getItem(AKEY)) || {}; } catch (e) {}
  const okK = k => typeof k === 'string' && /^[A-Za-z0-9]{32,64}$/.test(k), seen = {};
  if (o.seen && typeof o.seen === 'object') for (const q in o.seen) if (apiId(q) && o.seen[q] && o.seen[q].um > 0) seen[q] = o.seen[q];
  LA = {on: o.on === true && okK(o.key), key: okK(o.key) ? o.key : '', uid: typeof o.uid === 'string' ? o.uid : '', seen, del: (Array.isArray(o.del) ? o.del : []).filter(okK)};
  if (LA.on || LA.del.length) setTimeout(apiInit, 500);
}
function apiCard() {
  if(acSigned()) return '<h2>API für andere Programme</h2><p class="mute small">Verbinde Programme über dein Profil. Mit dem aktuellen API-Modul können Programme auch bei geschlossenem PlayDo Aufgaben bearbeiten und Termine eintragen.</p><button class="btn ghost" type="button" data-act="acapi">Zugänge verwalten</button>'+(LA.on?'<p class="mute small">Die bisherige Browser-API pausiert. Alte Adressen können noch den früheren Stand enthalten.</p>':'');
  if(!LA.on) return '<h2>API für andere Programme</h2><p class="mute small">Melde dich an, um Programme mit deinem Konto zu verbinden.</p><button type="button" class="btn ghost" data-act="acopen">Anmelden</button>';
  if (!liveHost()) return '<h2>API für andere Programme</h2><p class="mute">Damit tragen andere Programme Aufgaben ein, haken sie ab und lesen deinen Tagesplan. Das geht nur auf deiner eigenen PlayDo-Seite im Internet, nicht in dieser Ansicht.</p>';
  const bad = API.st === 'fail' || !!API.err || (API.st === 'ready' && !API.on);
  const msg = !LA.on ? '' : API.st === 'fail' ? 'Keine Verbindung. PlayDo versucht es alle 30 Sekunden noch einmal.' : API.err ? API.err : API.st !== 'ready' || !API.last ? (bad ? 'Noch keine Verbindung zur Datenbank.' : 'Verbinde …') : !API.on ? 'Gerade keine Verbindung. Aufträge werden danach nachgeholt.' : 'Verbunden. Zuletzt hochgeladen um ' + hhmm(API.at) + '.';
  return '<div class="lvhead"><h2>API für andere Programme</h2><label class="chk lvsw"><input type="checkbox" id="api-on"' + (LA.on ? ' checked' : '') + '> API einschalten</label></div>' +
    '<p>Andere Programme können damit Aufgaben eintragen und abhaken und deinen Tagesplan lesen.</p>' +
    '<p class="mute small">' + (LA.on ? 'Deine Aufgaben und Termine liegen' : 'Dafür kommen deine Aufgaben und Termine') + ' bei Firebase (Google, Standort EU). Schlaf, Handy und Taler bleiben auf diesem Gerät. Ausschalten löscht alles dort. Aufträge führt PlayDo aus, solange es geöffnet ist, sonst beim nächsten Öffnen.</p>' +
    (LA.on ? '<div class="lvid"><label for="api-adr">Deine geheime Adresse</label><div class="lvrow"><input id="api-adr" readonly value="' + esc(apiAdr()) + '"><button type="button" class="btn" data-act="apicopy">Kopieren</button><button type="button" class="btn ghost" data-act="apineu">Neue Adresse</button></div><p class="mute small">Wer sie kennt, kann deine Aufgaben und Termine lesen und Aufgaben eintragen. Gib sie nur Programmen, denen du vertraust. Eine neue Adresse macht die alte ungültig.</p></div>' : '') +
    (msg ? '<p class="lvst' + (bad ? ' bad' : '') + '" role="status">' + esc(msg) + '</p>' : '');
}
function apiCardUp() {
  const c = document.getElementById('apicard'); if (!c || view !== 'set') return;
  const h = apiCard(); if (c.dataset.h === h) return;
  const a = document.activeElement, f = a && c.contains(a) ? (a.id || a.dataset.act || '') : '';
  c.innerHTML = h; c.dataset.h = h; c.classList.toggle('on', LA.on);
  if (f) { const e = document.getElementById(f) || c.querySelector('[data-act="' + f + '"]'); if (e) e.focus({preventScroll: true}); }
}
function apiAct(act) {
  if (act === 'apineu') { apiStop(true); apiStart(); toast('Neue Adresse angelegt. Die alte gilt nicht mehr.'); return; }
  const i = document.getElementById('api-adr'); if (i) { i.focus(); i.select(); }
  try { navigator.clipboard.writeText(apiAdr()).then(() => toast('Adresse kopiert.'), () => toast('Kopieren nicht erlaubt. Die Adresse steht markiert im Feld.')); } catch (e) { toast('Die Adresse steht markiert im Feld.'); }
}
