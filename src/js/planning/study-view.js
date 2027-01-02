// Lernpläne in Monatsübersicht und Tagesraster. Erst die bestätigte Übernahme
// reserviert eine Uhrzeit für die Lernaufgabe.
const lpBook = () => LI('<path d="M12 6C8 3 5 4 2 4v15c3-1 6-1 10 1 4-2 7-2 10-1V4c-3 0-6-1-10 2Zm0 0v14"/>');
const lpDate = k => k ? dLabel(k) : 'Ohne Termin';
const lpYear = k => lpDate(k)+' '+k.slice(0,4);
const lpDayKey = a => a.done || a.day;
const lpBtn = (action,text,cls='btn',data='') =>
  `<button type="button" class="${cls}" data-act="lp-${action}" ${data}>${text}</button>`;
function lpMetrics(p) {
  const s=lpStats(p);
  return `<div class="lp-metrics"><span><b>${s.done} von ${s.total}</b> Aufgaben erledigt</span>
    <span>${s.graded?`<b>${s.solo} von ${s.graded}</b> ${s.graded===1?'Einheit':'Einheiten'} zuletzt ohne Hilfe richtig${s.untested?' · '+s.untested+' ungeprüft':''}`:'Noch nicht geprüft'}</span></div>`;
}
const lpEctsHint = (n=6) => `<small class="lp-ects">${lpNumber(n)} ECTS entsprechen ca. ${lpNumber(25*n)}–${30*n} Stunden für das gesamte Modul, einschließlich Lehrveranstaltungen und Selbststudium.</small>`;
function lpTimeSummary(p,withHint=false) {
  const {planned,missing}=lpPlannedTime(p);
  return `<div class="lp-time"><div class="lp-hours">${gridIcon('clock')}<span>Lernzeit insgesamt</span><b>${dur(planned)}</b></div>
    ${missing?`<small class="lp-caution">Zusätzlich ${dur(missing)} ohne Termin</small>`:''}
    ${withHint?lpEctsHint(p.ects):''}</div>`;
}
function lpCalendar() {
  return `<section class="lp-card lp-cal"><div class="lp-line"><div class="lp-brand">${lpBook()}<div>
    <h2>Lernpläne</h2><p>${lpPlans().length?'Deine Klausuren und Selbsttests':'Von der ersten Vorlesung bis zum letzten Selbsttest'}</p></div></div>
    ${lpBtn('new','Klausur vorbereiten','btn pri')}</div>
    ${lpSharedCard()}
    ${lpPlans().length?lpEctsHint():''}
    ${lpPlans().map(p=>`<div class="lp-entry" data-plan="${p.id}">
      ${lpBtn('plan',`<span>${esc(p.title)}</span><small>${lpYear(p.exam)} ›</small>`,'lp-open')}${lpTimeSummary(p)}${lpMetrics(p)}
      ${lpBtn('settings','Lernplan bearbeiten','link lp-settings')}</div>`).join('')}</section>`;
}
function lpRow(u,a,showDate=false,detail='') {
  const status=a.result ? lpGrades[a.result] : a.done ? a.kind==='test'?'Bewertung offen':a.kind==='mock'?a.weak?a.score!=null?a.score+' Prozent':'Ausgewertet':'Auswertung offen':'Erledigt' : lpMock(u)?'Unter Klausurbedingungen':lpPhase(u,a);
  const title=showDate ? lpDate(lpDayKey(a))+' · '+lpPhase(u,a) : lpMock(u) ? lpPhase(u,a) : lpName(u);
  return lpBtn('item',`<span class="lp-code${u.code.startsWith('T')?' tutorial':lpMock(u)?' mock':''}">${lpMock(u)?'PK':u.code}</span>
    <span>${esc(title)}${a.extra&&!a.retry?' · Extra':''}${!showDate&&a.done&&!lpMock(u)?' · '+lpPhase(u,a):''}
    ${a.done||!showDate?`<small>${status}${detail}</small>`:''}</span><span aria-hidden="true">${a.done?'✓':'›'}</span>`,
    'lp-row'+(a.done?' finished':''),`data-item="${a.id}"`);
}
function lpReady(p,u,a,k) {
  return !a.done && a.day===k && k>=today() && k<p.exam && !lpDayTask(p,a)
    && (k>today() || lpCanFinish(p,u,a,k));
}
function lpStudyOptions(k) {
  const b=lpBudget();
  return lpPlans().flatMap(p=>lpRows(p).filter(({u,a})=>lpReady(p,u,a,k))
    .sort(lpOrder).map(({u,a})=>({p,u,a,minutes:lpMinutes(b,p,u,a),
      title:lpTitle(p,u,a)})));
}
// Zuerst die Vorschläge für diesen Tag. Bereits übernommene Aufgaben
// behalten ihre Identität. Eine andere Einheit erst beim Speichern verschieben.
function lpStudyChoices(k) {
  const plans=lpPlans().filter(p=>p.exam>k);
  if (!plans.length || k<today()) return [];
  const choices=lpStudyOptions(k), b=lpBudget();
  for (const x of dkOpen(k)) {
    const ref=lpTaskRef(x,plans);
    if (ref && !ref.a.done) choices.push({...ref,x,title:x.title,minutes:x.dur||lpMinutes(b,ref.p,ref.u,ref.a)});
  }
  if (!lpAvailable(k)) return choices;
  const other=[];
  for (const p of plans) for (const u of p.units) {
    const a=u.items.find(item=>!item.done);
    if (!a || a.day===k || !lpFitsDay(p,u,a,k) || lpDayTask(p,a)) continue;
    if (k===today() && u.items.some(item=>item.done>=k)) continue;
    other.push({p,u,a,from:a.day,minutes:lpMinutes(b,p,u,a),title:lpTitle(p,u,a)});
  }
  return choices.concat(other.sort((l,r)=>l.from.localeCompare(r.from)));
}
function lpStudyPicker(lessons,selected) {
  if (!lessons.length) return '';
  const groups=[[],[],[]];
  lessons.forEach(({title,minutes,a,x,from},i)=>{
    const date=from!==undefined?lpDate(from)+' · ':'';
    groups[x?1:from!==undefined?2:0].push(`<option value="${i}" ${a===selected?'selected':''}>${date}${esc(title)} · ${dur(minutes)}</option>`);
  });
  const labels=['Für diesen Tag vorgesehen','Schon im Tagesplan','Auf diesen Tag verschieben'];
  return `<div class="lp-mode" role="group" aria-label="Was möchtest du einplanen?">
    <button type="button" data-kind="task">${gridIcon('task')}Aufgabe</button>
    <button type="button" data-kind="study">${lpBook()}Lernzeit</button></div>
    <label data-lesson hidden>Lernzeit aus dem Lernplan<select name="lesson" disabled required>
    ${!groups[0].length&&!selected?'<option value="">Lernzeit auswählen</option>':''}
    ${groups.map((g,i)=>g.length?`<optgroup label="${labels[i]}">${g.join('')}</optgroup>`:'').join('')}
    </select></label>`;
}
function lpDailyRow(p,u,a,k) {
  if (a.done || a.day!==k || k<today() || k>=p.exam) return lpRow(u,a);
  const x=lpDayTask(p,a), m=x?.dur||lpMinutes(lpBudget(),p,u,a);
  const payout=x?.paid?'':' · +'+reward(x||{dur:m})+' Taler';
  const at=x && atOf(x,k);
  const label=x?(at?at+' Uhr · ':'')+'Aufgabe öffnen':'Lernzeit einplanen'+payout;
  const enabled=x || lpReady(p,u,a,k);
  return `<div class="lp-daily">${lpRow(u,a,false,' · '+dur(m)+(x?payout:''))}
    ${enabled?lpBtn(x?'day-task':'schedule',label,'lp-place',`data-item="${a.id}"`):''}</div>`;
}
function lpDay(k,home=false) {
  const t=today();
  return (home && k===t?lpMovedCard():'')+portionDay(k)+lpDayBudget(k)+[...lpPlans()].sort((a,b)=>a.exam.localeCompare(b.exam)).map(p=>{
    const rows=lpRows(p).filter(({a})=>lpDayKey(a)===k).sort(lpOrder);
    const row=({u,a})=>{
      if (home) return lpDailyRow(p,u,a,k);
      const x=!a.done && lpDayTask(p,a);
      const time=x && atOf(x,k);
      return lpRow(u,a,false,x?' · '+(time?time+' Uhr':'Im Tagesplan'):'');
    };
    const reserve=lpReserve(p).includes(k), anki=lpAnkiRow(p,k);
    const budget=lpCurrentBalance()?.byDay.get(k);
    const active=home && k===t && k<p.exam;
    // Im Kalender steht der Klausurtag schon als Ziel über dieser Liste.
    if (!rows.length && !reserve && !anki && (p.exam!==k || !home) && !active) return '';
    const behind=active?p.units.filter(u=>u.items.some(a=>!a.done&&a.day&&a.day<t)).length:0;
    // Ist für heute alles geschafft, darf die nächste mögliche Aufgabe schon heute dran sein.
    const ahead=active&&!rows.some(({a})=>!a.done)&&!reserve ? lpRows(p).filter(({a})=>!a.done&&a.day>k).sort((x,y)=>x.a.day.localeCompare(y.a.day)||lpOrder(x,y)) : [];
    const upcoming=ahead[0]?.a.day, early=ahead.find(({u,a})=>lpEarly(p,u,a));
    return `<section class="lp-card lp-day" data-plan="${p.id}">
      ${lpBtn('plan',`<span>${esc(p.title)}</span><small>${p.exam===k?'Klausurtag':'Lernplan'} ›</small>`,'lp-open')}
      ${home?lpMetrics(p):''}
      ${behind?lpBtn('replan','Verpasstes neu verteilen · '+behind+' '+(behind===1?'Einheit':'Einheiten'),'link'):''}
      ${active?lpFinal(p):''}
      ${upcoming?`<div class="lp-line"><p>${rows.length?'Für heute geschafft. ':''}Nächste Lernaufgabe am ${lpDate(upcoming)}</p>${early?lpBtn('item','Schon heute anfangen','link',`data-item="${early.a.id}"`):''}</div>`:''}
      ${anki}${rows.slice(0,5).map(row).join('')}
      ${rows.length>5?`<details class="lp-box"><summary>Weitere Lernaufgaben (${rows.length-5})</summary>${rows.slice(5).map(row).join('')}</details>`:''}
      ${reserve?`<div class="lp-line"><span>Tutoriumspuffer${budget&&!lpLeft(budget)?' · ausgebucht':''}</span>${k>=t?lpBtn('extra','Puffer nutzen','link',`data-k="${k}"`):''}</div>`:''}</section>`;
  }).join('');
}
function lpDialog(kicker,title,body,p) {
  const notice=g$('toast');
  if (!notice.querySelector('button')) notice.hidden=true;
  dlg(`<div class="lp-modal" ${p?'data-plan="'+p.id+'"':''}><div class="lp-head"><div>
    <p>${esc(kicker)}</p><h2 tabindex="-1" id="dlg-h">${esc(title)}</h2></div>
    <button class="btn ghost" type="button" data-act="close" aria-label="Schließen">×</button></div>
    ${body}<p id="lp-error" role="alert"></p></div>`);
  g$('dlg').scrollTop=0;
  g$('dlg-h')?.focus({preventScroll:true});
}
function lpError(message) {
  const el=g$('lp-error');
  if (el) { el.textContent=message; el.scrollIntoView({block:'nearest'}); }
}
function lpForm(current=null) {
  const t=today(), max=addD(t,730), k=current?current.exam:ui.calD>t && ui.calD<=max ? ui.calD : '';
  const events=k&&!current?calOn(k):[], title=current?current.title:events.length===1 ? events[0].t : '';
  const counts=current?lpCounts(current):{v:'',t:''};
  const action=current?'update':'create', budget=lpBudget();
  const timeField=(key,label)=>`<label>${label}<input type="number" inputmode="numeric" min="5" max="600" id="lp-${key}"
    value="${current?.times?.[key]??''}" placeholder="${budget[key]}" aria-describedby="lp-time-help"></label>`;
  lpDialog(current?'Bestehender Lernplan':'Neuer Lernplan',current?'Lernplan bearbeiten':'Klausur vorbereiten',`
    ${events.length>1?`<label>Termin am ${lpDate(k)} übernehmen<select id="lp-event">
      <option value="">Termin auswählen</option>${events.map(e=>`<option>${esc(e.t)}</option>`).join('')}</select></label>`:''}
    <label>Fach oder Klausur <small>optional</small><input type="text" id="lp-title" maxlength="70" value="${esc(title)}" placeholder="z. B. Statistik"></label>
    <label>Klausurtermin<input type="date" id="lp-exam" required min="${current&&k<=t?k:addD(t,1)}" max="${max}" value="${k}"></label>
    ${lpEctsField(current)}
    ${lpTypeFields(current)}
    <div class="lp-pair"><label>Vorlesungen<input id="lp-v" inputmode="numeric" type="number" min="0" max="200" required value="${counts.v}" placeholder="12"></label>
      <label>Tutorien<input id="lp-t" inputmode="numeric" type="number" min="0" max="200" required value="${counts.t}" placeholder="6"></label></div>
    ${lpTermFields(current)}
    ${lpMockFields(current)}
    <div class="lp-times"><div class="lp-pair">${timeField('lecture','Min. pro Vorlesung')}${timeField('tutorial','Min. pro Tutorium')}</div>
      <div class="lp-pair">${timeField('test','Min. pro Selbsttest')}${timeField('mock','Min. pro Probeklausur')}</div>
      <small id="lp-time-help">Leer lassen, um die Standardzeiten aus deinem Zeitbudget zu verwenden.</small></div>
    <label class="lp-check" id="lp-buffer-box" hidden><input type="checkbox" id="lp-buffer" ${!current || !counts.t || current.buffer?'checked':''}>
      <span>Tutoriumspuffer freihalten<small>Jeder siebte freie Lerntag bleibt in diesem Plan für zusätzliche Übungen frei.</small></span></label>
    <div class="lp-panel" id="lp-preview" aria-live="polite"></div>
    ${lpBtn(action,current?'Änderungen speichern':'In meinen Kalender übernehmen','btn pri','disabled')}
    ${current?lpBtn('plan','Abbrechen','btn ghost'):''}`,current);
  const modal=g$('lp-preview').closest('.lp-modal');
  const submit=modal.querySelector('[data-act="lp-'+action+'"]');
  // Das Formular darf nach einem Gerätewechsel keinen neueren Stand überschreiben.
  submit.sourcePlan=current;
  const frames=new Map();
  let cached='',free=[];
  const preview=()=>{
    const d=g$('lp-exam').value;
    if (cached!==d) { cached=d; free=d>t&&d<=max?lpDays(d):[]; }
    lpMockSync(current);
    const p=lpDraft(free,current,frames), issue=lpMockIssue(current);
    g$('lp-error').textContent='';
    g$('lp-buffer-box').hidden=!(+g$('lp-t').value>0);
    submit.disabled=!p || !!(current && p.title===current.title && p.units===current.units);
    const hint=lpEctsInput()===null?'Gib die ECTS in ganzen oder halben Punkten an, höchstens 60, oder lass das Feld leer.':issue?issue:!lpTimeInputsValid()?'Gib pro Einheit eine ganze Zahl zwischen 5 und 600 Minuten ein oder lass das Feld leer.':!lpTypeValid()?'Gib für die Anwendung 10 bis 90 Prozent ein. Die Anki-Zeit liegt zwischen 5 und 120 Minuten oder bleibt leer.':!d?'Wähle einen Termin oder öffne den Plan an einem Klausurtag im Kalender.' :
      d<=t||d>max?'Wähle für eine neue Verteilung einen Termin in den nächsten 730 Tagen ab morgen.' :
      !free.length?'Bis zur Klausur ist kein Lerntag mehr frei. Prüfe Termine und Arbeitsfenster.':
      'Gib beide Anzahlen ein, auch wenn eine 0 ist. Insgesamt sind 1 bis 200 Einheiten möglich.';
    const shared=p?lpProject(p,current,frames):'';
    g$('lp-preview').innerHTML=!p?hint:lpTimeSummary(p,true)+(current?lpChanges(current,p):lpPreview(p,free.length))+(p?lpFairView(p):'')+shared;
    for (const key of Object.keys(lpFairNames)) g$('lp-'+key).placeholder=p?lpFairTime(budget,p,key):budget[key];
    lpMockShow(p);
  };
  modal.addEventListener('input',e=>{
    if (e.target.id==='lp-event') g$('lp-title').value=e.target.value;
    if (e.target.id==='lp-type') lpTypeSync(true);
    if (e.target.closest('#lp-mock-days')) e.target.dataset.own=e.target.value?1:'';
    preview();
  });
  // Ein geleertes Feld bekommt beim Verlassen wieder den Vorschlag.
  g$('lp-mock-days').addEventListener('focusout',e=>{ if (!e.target.dataset.own) setTimeout(()=>{ if (modal.isConnected) preview(); }); });
  lpTypeSync();
  preview();
}
const lpTimeInputsValid=()=>lpTimeKeys.every(key=>g$('lp-'+key).validity.valid);
function lpDraft(free,current,frames) {
  const read=id=>g$('lp-'+id), exam=read('exam').value;
  if (lpEctsInput()===null || lpMockIssue(current) || !lpTimeInputsValid() || !lpTypeValid() || ['v','t','exam'].some(id=>!read(id).validity.valid) || !lpValidDay(exam)) return null;
  if (exam!==current?.exam && (exam<=today() || exam>addD(today(),730))) return null;
  const times=Object.fromEntries(lpTimeKeys.map(key=>[key,read(key).valueAsNumber]));
  const days=free||lpDays(exam), opts={terms:lpTermInput(),mocks:+read('mocks').value,mockDays:lpMockInput(),profile:lpTypeInput(),ects:lpEctsInput()};
  const make=tests=>{
    const args=[read('title').value,exam,+read('v').value,+read('t').value,days,read('buffer').checked,times,{...opts,tests}];
    return current?lpRevise(current,...args):lpBuild(...args);
  };
  const p=make(3), before=new Map(current?lpTopics(current).map(u=>[u.code,lpRegular(u).length]):[]);
  const third=p && p.units!==current?.units && lpTopics(p).some(u=>lpRegular(u).length>Math.max(2,before.get(u.code)||0));
  return third && !lpRoomy(p,current,frames) ? make(2) : p;
}
function lpChanges(current,p) {
  if (current.units===p.units) return current.title===p.title?
    'Ändere die Angaben, um die neue Verteilung zu sehen. Abgeschlossene Aufgaben bleiben gespeichert.':
    'Nur der Name ändert sich. Alle Lerntage und dein Fortschritt bleiben erhalten.';
  const {v,t}=lpCounts(p);
  if (lpSameScope(current,p.exam,v,t,p.buffer,p.terms)) {
    return lpTypeLine(p)+lpMockHint(p)+'<small>PlayDo passt offene Lerntage an. Festgelegte Tage und bereits im Tagesplan eingetragene Zeiten bleiben erhalten.</small>';
  }
  const {first,peak}=lpLoad(p), stats=lpStats(p);
  const oldCodes=new Set(current.units.map(u=>u.code));
  const removed=p.archived.filter(u=>oldCodes.has(u.code)).map(u=>u.code);
  const restored=p.units.filter(u=>!oldCodes.has(u.code)&&current.archived?.some(a=>a.code===u.code)).map(u=>u.code);
  const list=codes=>codes.slice(0,6).join(', ')+(codes.length>6?' und '+(codes.length-6)+' weitere':'');
  return `<b>${first?'Ab '+lpDate(first)+' · maximal '+peak+' pro Tag':'Keine offenen Aufgaben mit Termin'}</b>
    <p>Im Plan · ${stats.done} erledigt · ${stats.total-stats.done} offen · ${p.reserve.length} ${p.reserve.length===1?'Puffertag':'Puffertage'}</p>
    ${lpTypeLine(p)}${lpTermHint(p)}${lpMockHint(p)}
    ${removed.length?`<p>PlayDo archiviert ${list(removed)} samt Lernstand. Erhöhst du die Anzahl, kommen die Einheiten wieder in den Plan.</p>`:''}
    ${restored.length?`<p>Aus dem Archiv zurück im Plan · ${list(restored)}</p>`:''}
    ${stats.missing?`<p class="lp-caution">${stats.missing===1?'Eine Aufgabe bleibt':stats.missing+' Aufgaben bleiben'} ohne Termin. Dafür fehlen freie Lerntage.</p>`:''}
    <small>PlayDo verteilt offene Aufgaben neu, auch manuell verschobene. Erledigte Aufgaben und Notizen bleiben erhalten.${p.exam!==current.exam?' Separate Kalendertermine bleiben unverändert.':''}</small>`;
}
function lpArchive(p) {
  if (!p.archived?.length) return '';
  return `<details class="lp-box"><summary>Archivierte Einheiten (${p.archived.length})</summary>
    <p>Erhöhe die Anzahl unter „Lernplan bearbeiten“, um diese Einheiten wieder aufzunehmen.</p>
    ${p.archived.map(u=>`<div class="lp-log-entry"><b>${u.name?u.code+' · ':''}${esc(lpName(u))}</b>
      ${u.question?`<p>${esc(u.question)}</p>`:''}
      ${u.items.filter(a=>a.done).map(a=>`<small>${lpDate(a.done)} · ${lpPhase(u,a)} · ${lpGrades[a.result]||'Bearbeitet'}${a.note?' · '+esc(a.note):''}</small>`).join('')}
    </div>`).join('')}</details>`;
}
function lpMockHint(p) {
  const days=(p.units.find(lpMock)?.items||[]).filter(a=>!a.done&&a.day).map(a=>lpDate(a.day));
  return days.length?`<p>${days.length===1?'Probeklausur':'Probeklausuren'} am ${days.slice(0,-1).join(', ')}${days.length>1?' und ':''}${days.at(-1)}</p>`:'';
}
function lpPreview(p,n) {
  const {first,peak}=lpLoad(p),days=n-p.reserve.length,topics=lpTopics(p);
  const tests=topics[0].items.length-1, sum=lpRows(p).filter(({a})=>a.kind==='test').length;
  return `<b>${first?'Start am '+lpDate(first):'Kein Starttermin'} · ${days} ${days===1?'Lerntag':'Lerntage'}</b>
    <p>${topics.length} ${topics.length===1?'Einheit':'Einheiten'} · ${sum} ${sum===1?'Selbsttest':'Selbsttests'} · ${p.reserve.length} ${p.reserve.length===1?'Puffertag':'Puffertage'}</p>
    <p>Am vollsten Tag ${peak===1?'steht eine Aufgabe an':'stehen '+peak+' Aufgaben an'}. ${peak>=6?'Das ist viel für einen Tag. Prüfe die Verteilung.':''}</p>
    ${lpTypeLine(p)}${lpTermHint(p)}${lpMockHint(p)}
    ${tests<2?`<p class="lp-caution">${tests?'Es reicht nur für einen späteren Selbsttest pro Einheit.':'Nur Erarbeiten mit direktem Abruf möglich. Für einen späteren Selbsttest fehlt die Zeit.'}</p>`:''}
    <div class="lp-track">${p.units[0].items.map(a=>`<span>${lpPhase(p.units[0],a)}<b>${lpDate(a.day)}</b></span>`).join('')}</div>
    <small>Beispiel für ${lpName(p.units[0])}. Nach einem Fehler kommt ein Wiederholungstest dazu. Die Aufgaben haben keine feste Uhrzeit. Tage ohne freie Zeit im Raster bleiben frei von Lernaufgaben.</small>`;
}
function lpLogView(p) {
  const log=lpLog(p);
  if (!log.length) return '';
  const open=log.filter(e=>!e.solved);
  const row=({u,issues,solved,next})=>`<div class="lp-log-entry"><b>${esc(lpName(u))}</b>
    ${issues.map(a=>`<p>${lpDate(a.done)} · ${lpGrades[a.result]}${a.cause?' · '+lpCauseName(a.cause,p.type):''}${a.note?' · '+esc(a.note):''}</p>`).join('')}
    <small>${solved?'Gelöst am '+lpDate(lpLast(u).done):next && next>=today()?'Nächster Selbsttest am '+lpDate(next):next?'Testtermin verpasst':'Kein Test mehr geplant'}</small>
    ${!solved && !next && addD(issues.at(-1).done,1)<p.exam && p.exam>today()?lpBtn('extra','Freiwillig wiederholen','link',`data-unit="${u.code}"`):''}</div>`;
  return `<details class="lp-box" id="lp-log"><summary>Fehlerprotokoll · ${open.length} offen</summary>${lpPattern(p)}${lpWhy('w-lp-fehler','Warum Fehler bald zurückkommen')}${open.map(row).join('')}
    ${log.length>open.length?`<details><summary>Gelöst (${log.length-open.length})</summary>${log.filter(e=>e.solved).map(row).join('')}</details>`:''}</details>`;
}
function lpPlan(p,message='') {
  const counts=lpCounts(p);
  const s=lpStats(p), t=today(), active=p.exam>t;
  const rows=lpRows(p).filter(({a})=>!a.done&&a.day).sort((x,y)=>x.a.day.localeCompare(y.a.day)||lpOrder(x,y));
  const next=rows[0], late=rows.filter(({a})=>a.day<t).length;
  const free=lpReserve(p).filter(k=>k>=t);
  const log=lpLogView(p);
  const ungraded=lpRows(p).filter(({a})=>a.done&&a.kind==='test'&&!a.result);
  const unit=u=>`<details class="lp-box" data-unit="${u.code}"><summary>${esc(lpMock(u)&&u.items.length>1?'Probeklausuren':lpName(u))} <small>${u.items.filter(a=>a.done).length}/${u.items.length}</small></summary>
    ${u.from?`<small>${u.from>t?'Termin am':'Termin war am'} ${lpDate(u.from)}</small>`:''}
    ${u.items.map(a=>lpRow(u,a,true)).join('')}
    ${lpMock(u)?active?lpBtn('mocks','Anzahl und Tage ändern','link'):'':`<div class="lp-line">${lpBtn('edit','Einheit bearbeiten','link')}${active?lpBtn('extra','Übung hinzufügen','link'):''}</div>`}</details>`;
  lpDialog('Klausur · '+lpYear(p.exam),p.title,`
    <div class="lp-line"><small>${counts.v} ${counts.v===1?'Vorlesung':'Vorlesungen'} · ${counts.t} ${counts.t===1?'Tutorium':'Tutorien'}</small>
      ${lpBtn('settings','Lernplan bearbeiten','link')}</div>
    ${p.ects?`<small>${lpNumber(p.ects)} ECTS${active&&lpFairText(lpBudget(),p)?' · '+lpFairText(lpBudget(),p):''}</small>`:active?`<div class="lp-line"><small>Mehr Lernzeit für Klausuren mit mehr ECTS</small>${lpBtn('settings','ECTS eintragen','link')}</div>`:''}
    ${p.type?`<small>${lpTypeNote(p)}</small>`:active?`<div class="lp-line"><small>Anleitungen passend zu MC, Mathe oder gemischt</small>${lpBtn('settings','Art der Klausur wählen','link')}</div>`:''}
    <div class="lp-panel">${message?`<b role="status">${esc(message)}</b>`:''}${lpTimeSummary(p,true)}${lpMetrics(p)}<progress value="${s.done}" max="${s.total}" aria-label="Erledigte Aufgaben"></progress></div>
    ${active?lpFinal(p,true):''}
    ${active&&next?`<div><h3>${next.a.day<t?'Nachholen':next.a.day===t?'Heute':'Als Nächstes · '+lpDate(next.a.day)}</h3>${lpRow(next.u,next.a)}</div>`:''}
    ${s.pending?`<details class="lp-box"><summary>Bewertung offen (${s.pending})</summary>${ungraded.map(({u,a})=>lpRow(u,a)).join('')}</details>`:''}
    ${active?`<div class="lp-line">${lpBtn('extra',free.length?'Puffer nutzen ('+free.length+')':'Übung hinzufügen','btn')}
       ${rows.length||s.missing?lpBtn('replan','Offenes neu verteilen','link'):''}</div>`:''}
    ${active&&free.length?`<small>Puffer · ${free.slice(0,4).map(lpDate).join(' · ')}${free.length>4?' und '+(free.length-4)+' weitere':''}</small>`:''}
    ${active&&p.freed?.some(k=>k>=t)?`<div class="lp-line"><small>Zum Lernen genutzter Puffer · ${p.freed.filter(k=>k>=t).map(lpDate).join(' · ')}</small>${lpBtn('keep','Wieder freihalten','link')}</div>`:''}
    ${late||s.missing?`<p class="lp-caution">${late} verpasst · ${s.missing} ohne Termin</p>`:''}
    ${active&&s.missing&&lpCurrentBalance()?.missing.length?lpBtn('gap','Auswege ansehen'):''}
    ${active&&lpCurrentBalance()?lpBtn('overview','Gemeinsame Zeitaufteilung','link lp-settings'):''}
    <div class="lp-line"><h3>Einheiten und Selbsttests</h3>${log&&p.units.length>5?lpBtn('log','Zum Fehlerprotokoll','link'):''}</div>${lpWhy('w-lp-test','Warum Selbsttests?')}<div class="lp-stack">${p.units.map(unit).join('')}</div>
    ${active&&!p.units.some(lpMock)?lpBtn('mocks','Probeklausur einplanen','link'):''}
    ${log}${lpArchive(p)}
    ${lpBtn('remove','Lernplan entfernen','btn ghost')}`,p);
}

function lpBack() { return lpBtn('plan','Zum Lernplan','btn ghost'); }
function lpQuestion(u,p) {
  return `<label>Kernfrage oder Aufgabennummer <small>optional</small>
    <textarea id="lp-question" rows="2" maxlength="240" placeholder="${lpQuestionHint(p)}">${esc(u.question)}</textarea></label>`;
}
function lpEdit(p,u) {
  lpDialog(p.title,'Einheit bearbeiten',`<div class="lp-stack" data-unit="${u.code}">
    <label>Name für ${u.code}<input id="lp-name" type="text" maxlength="70" value="${esc(u.name)}" placeholder="${esc(lpName(u))}"></label>
    <label>Termin <small>optional</small><input type="date" id="lp-from" value="${u.from||''}"></label>
    ${u.from?`<label class="lp-check"><input type="checkbox" id="lp-from-all"><span>Spätere ${u.code[0]==='T'?'Tutorien':'Vorlesungen'} um gleich viele Tage mitverschieben</span></label>`:''}
    <small>PlayDo plant das Erarbeiten frühestens für den Tag danach.</small>
    ${lpQuestion(u,p)}${lpBtn('edited','Speichern','btn pri')}</div>${lpBack()}`,p);
}
function lpCheck(u,a,p) {
  const prior=lpLast(u,u.items.indexOf(a));
  return `<div class="lp-stack" id="lp-check" hidden>
    <div class="lp-panel"><b>Mit der Lösung abgleichen</b>
      <p>Vergleiche deine ursprüngliche Antwort Schritt für Schritt mit ${u.code.startsWith('T')?'der Musterlösung':'dem Skript oder den Folien'}. Korrigiere Abweichungen jetzt.</p>
      ${prior?.note?`<p>Deine letzte Notiz · ${esc(prior.note)}</p>`:''}</div>
    <label class="lp-check"><input type="checkbox" id="lp-checked"><span>Ich habe meine Antwort abgeglichen.</span></label>
    <div id="lp-grade" class="lp-stack" hidden><div><h3>Wie lief dein Selbsttest?</h3>
      <small>Bewerte nur deine erste Antwort vor der Korrektur.</small></div>
      ${Object.entries(lpGrades).map(([v,label])=>`<label class="lp-choice"><input type="radio" name="lp-result" value="${v}">${label}</label>`).join('')}
      ${lpCauseField(p)}
      <label id="lp-note-wrap" hidden><span></span> <small>optional</small><textarea rows="2" maxlength="400" id="lp-note"></textarea></label>
      ${lpBtn('finish','Bewertung speichern','btn pri','disabled')}</div></div>`;
}
function lpItem(p,u,a) {
  const t=today(), mock=a.kind==='mock', test=a.kind==='test', active=t<p.exam;
  const can=lpCanFinish(p,u,a,t), grade=test && (can || (a.done&&!a.result)), review=mock && (can || (a.done&&!a.weak));
  const early=lpEarly(p,u,a), before=early && test ? u.items[u.items.indexOf(a)-1]?.done : '';
  const move=active && !a.done;
  const task=lpDayTask(p,a);
  const previous=move && !can && a.day<=t ? u.items.slice(0,u.items.indexOf(a)).find(x=>!x.done) : null;
  const action=early ? lpBtn('early','Schon heute erledigen','btn pri')+(before===addD(t,-1)?'<small>Du hast diese Einheit erst gestern bearbeitet. Mit mehr Abstand bringt der Selbsttest mehr.</small>':'') :
    review ? lpBtn('compare',a.done?'Jetzt auswerten':'Geschrieben · zur Auswertung','btn pri')+lpMockCheck(p)+(a.done?'':lpBtn('skip','Später auswerten','btn'))+lpWhy('w-lp-probe','Warum eine Probeklausur?') :
    can && !test ? (a.kind==='learn'?lpQuestion(u,p):'')+lpBtn('finish','Als bearbeitet speichern','btn pri') :
    grade ? lpBtn('compare',a.done?'Jetzt abgleichen':'Antwort gegeben · zum Abgleich','btn pri')+lpCheck(u,a,p)+
    (a.done?'':lpBtn('skip','Ohne Bewertung speichern','btn')+'<small>Keine verlässliche Vorlage zur Hand? Du kannst den Abgleich später nachholen.</small>') : '';
  const info=a.done ? (a.result?lpGrades[a.result]:test?'Bewertung offen':mock?a.weak?'Ausgewertet':'Auswertung offen':'Bearbeitet')+' · '+lpDate(a.done) :
    !active?'Klausurtermin erreicht.':!a.day?'Wähle einen neuen Lerntag.':a.day>t?'Geplant für '+lpYear(a.day)+(a.kind==='learn'&&u.from>t?'. Der Termin ist am '+lpDate(u.from):''):
      !can?'Schließe zuerst die vorherige Aufgabe ab. Lerneinheiten desselben Themas liegen auf getrennten Tagen.':'';
  lpDialog(mock?p.title:p.title+' · '+lpPhase(u,a),mock?lpPhase(u,a):lpName(u),`<div class="lp-stack" data-item="${a.id}">
    ${info?`<b>${info}</b>`:''}
    ${task&&!task.done?`<div class="lp-line lp-panel"><b>${dur(task.dur||S.set.unit)}${task.paid?'':' · +'+reward(task)+' Taler'}</b>${lpBtn('day-task','Tagesaufgabe öffnen','link')}</div>`:''}
    ${previous?lpBtn('item','Zuerst '+lpPhase(u,previous)+' öffnen','btn',`data-item="${previous.id}"`):''}
    ${a.kind!=='learn'&&u.question?`<p class="lp-question">${esc(u.question)}</p>`:''}
    ${!a.done || grade ? `<p>${lpPrompt(u,a,p)}</p>`:''}${mock?lpMockResult(p,a):''}
    ${a.cause||a.note?`<p class="lp-panel">${[lpCauseName(a.cause,p.type),esc(a.note)].filter(Boolean).join(' · ')}</p>`:''}${action}
    ${move?`<details class="lp-box"><summary>Lerntag verschieben</summary>
      <label>Neuer Tag<input type="date" id="lp-move" value="${a.day&&a.day>=t?a.day:t}" min="${t}" max="${addD(p.exam,-1)}"></label>
      ${lpBtn('move','Tag übernehmen')}</details>`:''}
    ${a.extra&&!a.done?lpBtn('undo-extra',a.retry?'Wiederholung weglassen':'Zusätzliche Übung entfernen','link'):''}
    ${lpBack()}</div>`,p);
  if (!grade) return;
  g$('lp-check').addEventListener('change',()=>{
    const result=document.querySelector('[name="lp-result"]:checked')?.value;
    g$('lp-grade').hidden=!g$('lp-checked').checked;
    g$('lp-grade').querySelector('button').disabled=!result;
    g$('lp-cause').hidden=g$('lp-note-wrap').hidden=!result || result==='solo';
    g$('lp-note-wrap').querySelector('span').textContent=result==='help'?'Wobei brauchtest du Hilfe?':'Wo lag dein Fehler?';
  });
}
function lpExtra(p,unit,k) {
  const free=lpDays(p.exam), reserved=lpReserve(p);
  const choices=lpTopics(p).map(u=>({u,days:lpExtraDays(p,u,free)})).sort((a,b)=>
    Number(b.days.includes(k))-Number(a.days.includes(k)) || Number(!!b.days.length)-Number(!!a.days.length)
    || Number(b.u.code.startsWith('T'))-Number(a.u.code.startsWith('T')));
  lpDialog(p.title,'Zusätzliche Übung',`<p>Wähle eine Einheit und einen noch freien Tag nach dem Erarbeiten.</p>
    <label>Einheit<select id="lp-unit">${choices.map(({u})=>`<option value="${u.code}" ${unit===u?'selected':''}>${esc(lpName(u))}</option>`).join('')}</select></label>
    <label>Übung<select id="lp-kind"><option value="review">Verständnis vertiefen</option><option value="test" ${unit&&['wrong','help'].includes(lpGrade(unit))?'selected':''}>Zusätzlicher Selbsttest</option></select></label>
    <label>Freier Lerntag<select id="lp-extra-day"></select></label><small id="lp-free-note"></small>
    ${lpBtn('add','Übung einplanen','btn pri')}${lpBack()}`,p);
  const update=()=>{
    const {days}=choices.find(e=>e.u.code===g$('lp-unit').value);
    const selected=days.includes(k)?k:days.find(d=>reserved.includes(d))||days[0];
    g$('lp-extra-day').innerHTML=days.map(d=>`<option value="${d}" ${selected===d?'selected':''}>${lpYear(d)}${reserved.includes(d)?' · Puffer':''}</option>`).join('');
    g$('lp-extra-day').disabled=!days.length;
    g$('lp-free-note').textContent=!days.length?'Für diese Einheit ist kein weiterer Lerntag vor der Klausur frei.':
      k && selected!==k?'Der gewählte Puffer passt hier nicht. Prüfe den vorgeschlagenen Tag.':'Deine bisherigen Termine bleiben erhalten.';
    document.querySelector('#dlg [data-act="lp-add"]').disabled=!days.length;
  };
  g$('lp-unit').addEventListener('change',update);
  update();
}
function lpReplanDialog(p) {
  const free=lpDays(p.exam), cache=new Map(), {plan,added}=lpAddThird(p), third=added?lpReplan(plan,free):null;
  const more=third && lpRoomy(third,p,cache), plain=lpReplan(p,free);
  const view=q=>{
    const shared=lpProject(q,p,cache), stats=lpStats(q), {first,peak}=lpLoad(q);
    return `${first?`<b>Ab ${lpDate(first)} · maximal ${peak} pro Tag</b>`:'Kein weiterer freier Lerntag.'}
    ${stats.missing?`<p class="lp-caution">${stats.missing} Aufgaben bleiben ohne Termin.</p>`:''}${shared}`;
  };
  lpDialog(p.title,'Offenes neu verteilen',`<p>PlayDo verteilt offene Lernaufgaben ab heute neu, auch selbst verschobene Übungen. In den Tagesplan übernommene Aufgaben und abgeschlossene Versuche bleiben erhalten.${lpMockPicks(p).some(Boolean)?' Dein gewählter Tag für eine Probeklausur bleibt ebenfalls.':''}</p>
    <p>Der erste Selbsttest folgt möglichst zwei bis vier Tage nach dem Erarbeiten, danach wachsen die Abstände.</p>
    ${lpWhy('w-lp-abstand','Warum diese Abstände?')}
    ${more?`<label class="lp-check"><input type="checkbox" id="lp-third" checked><span>Dritten Selbsttest ergänzen<small>Für ${lpCount(added,'Einheit','Einheiten')} ist bis zur Klausur genug Zeit.</small></span></label>`:''}
    <div class="lp-panel" id="lp-replan-view" aria-live="polite">${view(more?third:plain)}</div>
    ${lpBtn('apply','Neu verteilen','btn pri',lpLoad(plain).first?'':'disabled')}${lpBack()}`,p);
  g$('lp-third')?.addEventListener('change',e=>{ g$('lp-replan-view').innerHTML=view(e.target.checked?third:plain); });
}
function lpSave(p,msg) {
  closeDlg();
  save();
  render();
  if (typeof msg==='function') msg=msg();
  if (p) lpPlan(p,msg);
  else if (msg) toast(msg);
}
// Nach dem Speichern direkt die Auswege zeigen, wenn nicht alles Platz hat.
function lpSavePlan(p,msg) {
  lpSave(p,msg);
  if (lpCurrentBalance()?.missing.length && lpStats(p).missing) lpGapDialog(msg);
}
function lpAction(button) {
  const act=button.dataset.act.slice(3);
  if (act==='new') return lpForm();
  if (act==='overview') return lpOverview(button.dataset.k);
  if (act==='moved-ok') { delete S.studyMoved; save(); return render(); }
  if (act==='budget') return lpBudgetForm();
  if (act==='gap') return lpGapDialog();
  if (act==='way') return lpTakeWay(button.way);
  if (act==='budget-save') {
    const next=lpBudgetInput();
    if (!next) return lpError('Prüfe die Minutenangaben.');
    S.studyBudget=next;
    lpSave(null,'Zeitbudget gespeichert.');
    if (lpCurrentBalance()) lpOverview();
    return;
  }
  if (act==='create' || act==='update') {
    const source=button.sourcePlan;
    if (act==='update' && (!source || !lpPlans().includes(source))) {
      return lpError('Der Plan wurde inzwischen geändert. Öffne ihn erneut.');
    }
    const p=lpDraft(null,source);
    if (!p) return lpError('Prüfe deine Angaben und die verfügbaren Lerntage.');
    if (lpPlans().some(x=>x!==source && x.title===p.title&&x.exam===p.exam)) return lpError('Diesen Lernplan gibt es bereits. Wähle einen anderen Namen.');
    if (source) {
      S.studyPlans[S.studyPlans.indexOf(source)]=p;
      lpMockTasks(p);
      if (ui.calD===source.exam && source.exam!==p.exam) {
        ui.calD=p.exam; ui.calM=monFirst(p.exam);
      }
      return lpSavePlan(p,'Lernplan aktualisiert.');
    }
    lpProject(p,null);
    (S.studyPlans??=[]).push(p);
    ui.calD=lpLoad(p).first||today(); ui.calM=monFirst(ui.calD);
    return lpSavePlan(p,'Lernplan erstellt.');
  }
  const planId=button.closest('[data-plan]')?.dataset.plan;
  const p=lpPlans().find(x=>x.id===planId);
  if (!p) return closeDlg();
  const id=button.closest('[data-item]')?.dataset.item;
  const code=button.closest('[data-unit]')?.dataset.unit;
  const u=p.units.find(x=>id?x.items.some(a=>a.id===id):x.code===code);
  const a=u?.items.find(x=>x.id===id);
  if ((id&&!a)||(code&&!u)) return lpPlan(p);
  switch (act) {
    case 'plan': return lpPlan(p);
    case 'settings': return lpForm(p);
    case 'mocks':
      lpForm(p);
      g$('lp-mocks').focus({preventScroll:true});
      return g$('lp-mocks').closest('fieldset').scrollIntoView({block:'start'});
    case 'log':
      g$('lp-log').open=true;
      g$('lp-log').querySelector('summary').focus();
      g$('lp-log').scrollIntoView({block:'start'});
      return;
    case 'schedule':
      if (S.timer) return toast('Beende zuerst die laufende Einheit.');
      if (lpReady(p,u,a,dkey())) return gridTaskSheet(null,null,null,{studyItem:a});
      return render();
    case 'day-task': {
      const task=lpDayTask(p,a);
      if (!task) return render();
      closeDlg();
      return taskOpen(task.id);
    }
    case 'item': return lpItem(p,u,a);
    case 'edit': return lpEdit(p,u);
    case 'edited':
      u.name=lpText(g$('lp-name').value,70);
      u.question=lpText(g$('lp-question').value,240);
      lpSetHeld(p,u,g$('lp-from').value,g$('lp-from-all')?.checked);
      return lpSave(p);
    case 'extra': return lpExtra(p,u,button.dataset.k);
    case 'add': {
      const unit=p.units.find(x=>x.code===g$('lp-unit').value);
      if (!unit||!lpAdd(p,unit,g$('lp-kind').value,g$('lp-extra-day').value)) return lpError('Dieser Tag ist nicht mehr frei.');
      return lpSave(p,'Zusätzliche Übung eingeplant.');
    }
    case 'undo-extra':
      if (a.extra&&!a.done) {
        const task=lpDayTask(p,a);
        if (task) delete task.study;
        u.items.splice(u.items.indexOf(a),1);
      }
      return lpSave(p);
    case 'move': {
      if (!lpMove(p,u,a,g$('lp-move').value)) return lpError('Wähle einen freien Tag vor der Klausur. Halte die Reihenfolge ein und lasse zwischen zwei Versuchen mindestens eine Nacht.'+(a.kind==='learn'&&u.from?' Der Termin ist am '+lpDate(u.from):''));
      const task=lpDayTask(p,a);
      if (task) { task.plan=a.day; portionClearBooking(task); }
      return lpSave(p,task?'Lerntag und Tagesaufgabe verschoben. Wähle eine neue Uhrzeit.':'Lerntag verschoben.');
    }
    case 'anki': return lpAnkiDialog(p);
    case 'anki-plan': return lpAnkiPlan(p);
    case 'anki-done': {
      const task=lpAnkiTask(p)||lpAnkiNew(p);
      closeDlg();
      return taskDone(task);
    }
    case 'keep': lpKeep(p); return lpSave(p,'Der Puffer bleibt wieder frei.');
    case 'replan': return lpReplanDialog(p);
    case 'apply': {
      const updated=lpReplan(g$('lp-third')?.checked?lpAddThird(p).plan:p,lpDays(p.exam));
      if (!lpLoad(updated).first) return lpError('Kein freier Lerntag mehr verfügbar.');
      Object.assign(p,updated);
      return lpSave(p,'Offene Aufgaben neu verteilt.');
    }
    case 'compare':
      button.hidden=true;
      g$('lp-check').hidden=false;
      g$(a.kind!=='mock'?'lp-checked':p.type==='mixed'?'lp-score-know':'lp-score').focus();
      return;
    case 'early': {
      const task=lpDayTask(p,a);
      if (!lpPullForward(p,u,a)) return lpError('Diese Aufgabe geht heute noch nicht.');
      if (task) { task.plan=a.day; portionClearBooking(task); }
      save(); render();
      return lpItem(p,u,a);
    }
    case 'skip':
    case 'finish': {
      const mock=a.kind==='mock', grading=a.kind==='test'&&act==='finish', open=!a.done;
      const result=grading?document.querySelector('[name="lp-result"]:checked')?.value:'';
      if (grading && (!result||!g$('lp-checked').checked)) return lpError('Gleiche zuerst deine Antwort ab.');
      const scores=mock&&act==='finish'?(p.type==='mixed'?['lp-score-know','lp-score-apply']:['lp-score']).map(g$):[];
      if (scores.some(x=>!x.validity.valid)) return lpError('Gib eine ganze Zahl zwischen 0 und 100 ein oder lass das Feld leer.');
      const [score,apply]=scores.map(x=>x.valueAsNumber);
      if (p.type==='mixed' && lpPercent(score)!==lpPercent(apply)) return lpError('Gib beide Ergebnisse an oder lass beide Felder leer.');
      const weak=mock&&act==='finish'?[...document.querySelectorAll('[name="lp-weak"]:checked')].map(x=>x.value):null;
      const how=mock?[p.type==='mixed'?{know:score,apply}:score,weak]:[result,g$('lp-note')?.value,document.querySelector('[name="lp-cause"]:checked')?.value];
      if (!lpFinishStep(p,u,a,today(),...how)) return lpError('Prüfe den Lerntag und die Reihenfolge.');
      if (a.kind==='learn') u.question=lpText(g$('lp-question').value,240);
      if (open) {
        // Auch ohne Eintrag im Tagesplan ist es eine erledigte Aufgabe mit Talern.
        let task=lpDayTask(p,a);
        if (!task) {
          task=planTask({title:lpTitle(p,u,a),dur:lpMinutes(lpBudget(),p,u,a),plan:today(),proj:p.title});
          task.study={plan:p.id,item:a.id};
        }
        if (!task.done) { closeDlg(); return taskDone(task); }
      }
      return lpSave(null,()=>(grading?'Selbsttest gespeichert.':weak?'Auswertung gespeichert.':a.kind==='test'?'Bearbeitet. Die Bewertung bleibt offen.':'Als bearbeitet gespeichert.')+(grading?lpRetryNote(u):''));
    }
    case 'remove': return lpDialog(p.title,'Lernplan entfernen?',`<p>Damit löschst du alle Lernaufgaben, Bewertungen und Notizen dieses Plans. Deine Kalendertermine und bereits übernommenen Tagesaufgaben bleiben erhalten.</p>
      ${lpBtn('delete','Lernplan löschen','btn lp-delete')}${lpBack()}`,p);
    case 'delete':
      for (const task of S.tasks) { if (task.study?.plan===p.id) delete task.study; if (task.anki===p.id) delete task.anki; }
      S.studyPlans=lpPlans().filter(x=>x!==p);
      return lpSave(null,'Lernplan entfernt.');
  }
}
