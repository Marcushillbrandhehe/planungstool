// Was der Lernplan aus deinem Lernen macht: Hinweis auf verschobene Lerntage,
// Endspurt vor der Klausur, Probeklausuren und die Termine der Vorlesungen.
const lpCount=(n,one,many)=>n+' '+(n===1?one:many);
function lpOutlookText(p,m) {
  const o=lpOutlook(p,m);
  const close=o.close?' '+(o.close===1?'Ein Selbsttest folgt':o.close+' Selbsttests folgen')+' schon am Tag nach dem letzten Lernen, mehr Abstand wäre besser.':'';
  if (o.level==='short') return `<p class="lp-caution">Es reicht noch nicht. ${o.missing===1?'Eine Lernaufgabe hat':o.missing+' Lernaufgaben haben'} vor der Klausur keinen Platz.</p>${lpBtn('gap','Auswege ansehen','link lp-settings')}`;
  if (o.level==='tight') return `<p class="lp-caution">Es reicht, wird aber eng. Bis zur Klausur sind ${o.load}&nbsp;% deiner Zeit verplant.${close}</p>`;
  return `<p>Es reicht weiterhin. Bis zur Klausur sind ${o.load}&nbsp;% deiner Zeit verplant.${close}</p>`;
}
// Ohne Vorwurf, aber offen: was liegen blieb, wohin es gewandert ist und ob es noch reicht.
function lpMovedCard() {
  const m=lpCurrentBalance(), groups=m?lpMoved(m.plans):[];
  if (!groups.length) return '';
  const all=groups.flatMap(g=>g.rows), first=all.map(r=>r.from).sort()[0], t=today();
  const to=a=>!a.day?'noch ohne Platz':a.day===t?'heute':lpDate(a.day);
  const row=({u,a,from})=>`<li>${esc(lpMock(u)?lpPhase(u,a):lpName(u)+' · '+lpPhase(u,a))}<small>${lpDate(from)} → ${to(a)}</small></li>`;
  const since=first===addD(t,-1)?'Gestern':'Seit '+lpDate(first);
  return `<section class="lp-card lp-moved"><div><h3>${since} ${all.length===1?'ist eine Lernaufgabe':'sind '+all.length+' Lernaufgaben'} liegen geblieben</h3>
    <p>Das kommt vor. PlayDo hat ${all.length===1?'sie':'alle'} neu eingeplant.</p></div>
    ${groups.map(({p,rows})=>`<div class="lp-moved-plan" data-plan="${p.id}"><b>${esc(p.title)}</b><small>${lpCount(rows.length,'Aufgabe','Aufgaben')} verschoben · Klausur am ${lpDate(p.exam)}</small>${lpOutlookText(p,m)}
      ${lpOutlook(p,m).close>2?lpBtn('replan','Abstände neu verteilen','link lp-settings'):''}</div>`).join('')}
    <details class="lp-box"><summary>Alle Verschiebungen ansehen</summary>${groups.map(({p,rows})=>`${groups.length>1?`<b>${esc(p.title)}</b>`:''}<ul>${rows.map(row).join('')}</ul>`).join('')}</details>
    <div class="lp-line">${lpBtn('moved-ok','Verstanden','btn pri')}${lpBtn('overview','Zeitaufteilung ansehen','link')}</div></section>`;
}
// Engpass: erst zeigen, was nicht passt, dann Wege mit ihren Folgen zur Wahl stellen.
// Puffertage bleiben frei, bis sie hier freigegeben werden.
function lpGapHint(m) {
  const n=m?.missing.length;
  return n?`<div class="lp-gap"><p><b>Engpass vor der Klausur</b>${n===1?'Eine Lernaufgabe hat':n+' Lernaufgaben haben'} keinen Platz.</p>${lpBtn('gap','Auswege ansehen')}</div>`:'';
}
function lpWayText({days,extra,kept,left},b) {
  const own=b.week.some(Boolean), dates=days.map(lpDate).join(' und ');
  const buffer=days.length===1?'Einen Puffertag':days.length+' Puffertage';
  const title=!days.length?`Täglich ${extra} Minuten mehr lernen`:`${buffer} zum Lernen nutzen${extra?` und täglich ${extra} Minuten mehr`:''}`;
  return [title,
    days.length>3?`${days.length} Tage ab ${lpDate(days[0])}`:dates,
    extra?`${b.limit+extra} statt ${b.limit} Minuten pro Tag${own?', eigene Wochentage ebenfalls '+extra+' Minuten mehr':''}`:`Weiter ${b.limit} Minuten pro Tag`,
    kept?(kept===1?'Ein Puffertag bleibt':kept+' Puffertage bleiben')+' frei':days.length?'Danach bleibt kein Puffertag zum Nachholen':'',
    left?(left===1?'Eine Aufgabe bleibt':left+' Aufgaben bleiben')+' trotzdem ohne Platz':''].filter(Boolean);
}
function lpGapDialog(message='') {
  const out=lpWaysOut();
  if (!out) return lpCurrentBalance()?lpOverview():lpBudgetForm();
  const {model,ways}=out, b=lpBudget(), total=model.missing.length;
  const groups=model.plans.map(p=>({p,rows:model.missing.filter(x=>x.p===p)})).filter(g=>g.rows.length);
  const only=groups.length===1?groups[0].p:null;
  lpDialog(only?only.title+' · Klausur am '+lpDate(only.exam):'Alle Lernpläne','Engpass vor der Klausur',`
    ${message?`<b role="status">${esc(message)}</b>`:''}
    <div class="lp-panel lp-short"><b>${total===1?'Eine Lernaufgabe hat':total+' Lernaufgaben haben'} keinen Platz</b>
      ${groups.map(({p,rows})=>`<p>${only?'':esc(p.title)+' · '+lpCount(rows.length,'Aufgabe','Aufgaben')+' · '}${dur(rows.reduce((n,x)=>n+x.minutes,0))} Lernzeit ohne Termin</p>`).join('')}</div>
    ${ways.length?`<h3>${ways[0].left?'So passt mehr hinein':ways.length===1?'So passt alles':'Wähle einen Weg'}</h3><div class="lp-stack">${ways.map(w=>{
      const [title,...lines]=lpWayText(w,b);
      return lpBtn('way',`<b>${title}</b>${lines.map(l=>`<span>${l}</span>`).join('')}`,'lp-way');
    }).join('')}</div><small>PlayDo verteilt danach die offenen Lernaufgaben neu. Mehr Minuten gelten für alle Lernpläne. Du kannst beides später zurücknehmen.${ways[0].left?' Für den Rest helfen kürzere Zeiten oder weniger Einheiten.':''}</small>`:
      `<p>Auch mit allen Puffertagen und ${lpExtraMax/60} Stunden mehr pro Tag wird es nicht besser. Kürzere Zeiten oder weniger Einheiten schaffen Platz.</p>`}
    <div class="lp-line">${lpBtn('budget','Zeitbudget ändern','link')}${only?lpBtn('settings','Lernplan bearbeiten','link'):''}</div>
    <button type="button" class="btn ghost" data-act="close">Erst einmal so lassen</button>`,only);
  document.querySelectorAll('#dlg [data-act="lp-way"]').forEach((button,i)=>{ button.way=ways[i]; });
}
function lpTakeWay({days,extra}) {
  const before=new Map(lpPlans().map(p=>[p.id,{reserve:p.reserve,freed:p.freed}])), old=S.studyBudget, state=S;
  for (const p of lpPlans()) lpRelease(p,days);
  if (extra) S.studyBudget=lpMoreTime(lpBudget(),extra);
  closeDlg(); save(); render();
  const n=lpCurrentBalance()?.missing.length||0;
  toast(n?(n===1?'Eine Lernaufgabe bleibt':n+' Lernaufgaben bleiben')+' ohne Platz.':'Alle Lernaufgaben haben wieder Platz.','Rückgängig',()=>{
    if (S!==state) return;
    for (const p of lpPlans()) {
      const x=before.get(p.id);
      if (!x) continue;
      p.reserve=x.reserve;
      if (x.freed) p.freed=x.freed; else delete p.freed;
    }
    if (extra) { if (old) S.studyBudget=old; else delete S.studyBudget; }
    save(); render();
  });
}
// In der letzten Woche zählen die Lücken. Gezeigt wird, was noch nicht sitzt.
function lpFinalDays(p) {
  const left=Math.round((pYmd(p.exam)-pYmd(today()))/864e5);
  return left>0 && left<=7?left:0;
}
function lpFinal(p,full=false) {
  const left=lpFinalDays(p);
  if (!left) return '';
  const weak=lpWeak(p), mock=p.units.find(lpMock), next=mock?.items.find(a=>!a.done);
  const line=!mock?`<p>Eine Probeklausur zeigt dir, ob du die Aufgaben auch in der Klausurzeit schaffst.</p>`:
    next?.day?`<p>Probeklausur am ${lpDate(next.day)}</p>`:'';
  const rows=weak.map(({u,next})=>`<li>${esc(lpName(u))}<small>${next?.day?'Nächster Test '+(next.day===today()?'heute':'am '+lpDate(next.day)):'Kein Test mehr geplant'}</small></li>`);
  return `<div class="lp-final"><div class="lp-line"><b>Endspurt · noch ${lpCount(left,'Tag','Tage')}</b>
    <small>${weak.length?lpCount(weak.length,'Einheit sitzt','Einheiten sitzen')+' noch nicht':'Keine offene Lücke bekannt'}</small></div>
    ${rows.length?`<ul>${(full?rows:rows.slice(0,3)).join('')}</ul>${!full&&rows.length>3?`<small>und ${rows.length-3} weitere im Lernplan</small>`:''}`:''}
    ${line}${!mock && left>1?lpBtn('mocks','Probeklausur einplanen','link'):''}</div>`;
}
// Im Formular: wie viele Probeklausuren und an welchen Tagen. Unberührte Felder zeigen
// den Vorschlag von PlayDo, ein geänderter Tag bleibt fest.
const lpMockMax=5;
function lpMockFields(current) {
  const done=current?.units.find(lpMock)?.items.filter(a=>a.done).length||0, n=current?lpMocks(current):1;
  const names=['Keine','Eine','Zwei','Drei','Vier','Fünf'];
  return `<fieldset class="lp-mocks" data-done="${done}"><legend>Probeklausuren</legend>
    <label>Wie viele möchtest du schreiben?<select id="lp-mocks">${names.map((name,i)=>i<done?'':`<option value="${i}" ${i===n?'selected':''}>${name}</option>`).join('')}</select></label>
    ${done?`<small>${done===1?'Eine ist':done+' sind'} schon geschrieben und ${done===1?'bleibt':'bleiben'} im Plan.</small>`:''}
    <div id="lp-mock-days" class="lp-stack"></div>
    <small id="lp-mock-help" hidden>PlayDo schlägt Tage vor. Änderst du einen, bleibt er fest. Leerst du das Feld, kommt der Vorschlag zurück.</small></fieldset>`;
}
const lpMockInputs=()=>[...document.querySelectorAll('#lp-mock-days input')];
// Felder an die gewählte Anzahl und den Klausurtermin anpassen.
function lpMockSync(current) {
  const box=g$('lp-mock-days'), exam=g$('lp-exam').value, t=today(), done=+box.closest('fieldset').dataset.done;
  const n=lpValidDay(exam) && exam>t ? Math.max(0,+g$('lp-mocks').value-done) : 0, picks=current?lpMockPicks(current):[];
  while (box.children.length>n) box.lastElementChild.remove();
  while (box.children.length<n) {
    const i=box.children.length;
    box.insertAdjacentHTML('beforeend',`<label><span></span><input type="date" required data-own="${picks[i]?1:''}" value="${picks[i]||''}"><small></small></label>`);
  }
  const last=current?.units.find(lpMock)?.items.findLast(a=>a.done)?.done||'';
  lpMockInputs().forEach((el,i)=>{
    el.previousElementSibling.textContent=n+done>1?`Tag der ${done+i+1}. Probeklausur`:'Tag der Probeklausur';
    el.min=last>=t?addD(last,1):t; el.max=addD(exam,-1);
  });
  g$('lp-mock-help').hidden=!n;
}
const lpMockInput=()=>lpMockInputs().map(el=>el.dataset.own?el.value:'');
// Was an den gewählten Tagen nicht geht. Schon gespeicherte Tage bleiben erlaubt.
function lpMockIssue(current) {
  const saved=current?lpMockPicks(current):[], seen=new Set();
  for (const el of lpMockInputs()) {
    if (el.validity.badInput) return 'Gib den Tag der Probeklausur vollständig ein.';
    const k=el.dataset.own?el.value:'';
    if (!k) continue;
    if (k<el.min || k>el.max) return `Dieser Tag geht für die Probeklausur nicht. Möglich ist ${lpYear(el.min)} bis ${lpYear(el.max)}.`;
    if (seen.has(k)) return 'Wähle für jede Probeklausur einen eigenen Tag.';
    if (!saved.includes(k) && !lpAvailable(k)) return `Am ${lpYear(k)} ist keine freie Zeit. Wähle einen anderen Tag für die Probeklausur.`;
    seen.add(k);
  }
  return '';
}
// Vorschläge eintragen und zeigen, wie weit der Stoff am jeweiligen Tag ist.
function lpMockShow(p) {
  const open=p?lpMockOpen(p).filter(a=>!a.pinned):[], topics=p?lpTopics(p):[];
  for (const el of lpMockInputs()) {
    // Ein gerade geleertes Feld nicht während der Eingabe füllen.
    if (!el.dataset.own && (el.value || el!==document.activeElement)) el.value=open.shift()?.day||'';
    const k=el.value, ready=topics.filter(u=>{ const d=u.items[0].done||u.items[0].day; return d && d<k; }).length;
    el.nextElementSibling.textContent=!p||!k?'':ready===topics.length?'Bis dahin hast du alle Einheiten erarbeitet.':`Bis dahin hast du ${ready} von ${topics.length} Einheiten erarbeitet.`;
  }
}
// Steht eine Probeklausur schon im Tagesplan, zieht die Tagesaufgabe mit um.
function lpMockTasks(p) {
  for (const a of lpMockOpen(p)) {
    const task=a.pinned && lpDayTask(p,a);
    if (task && !task.done && task.plan!==a.day) { task.plan=a.day; portionClearBooking(task); }
  }
}
// Auswertung einer Probeklausur. Fehlerhafte Einheiten kommen nach zwei Tagen wieder dran.
function lpMockCheck(p) {
  const units=lpTopics(p).filter(u=>u.items.some(a=>a.done));
  if (p.type==='mixed') return `<div class="lp-stack" id="lp-check" hidden>${lpMixedCheck(p,units)}
    <small>Jede markierte Einheit bekommt in den nächsten zwei Tagen einen passenden Wiederholungstest.</small>
    ${lpBtn('finish','Auswertung speichern','btn pri')}</div>`;
  return `<div class="lp-stack" id="lp-check" hidden><label>Erreichte Prozent <small>optional</small>
      <input id="lp-score" type="number" inputmode="numeric" min="0" max="100" step="1" placeholder="z. B. 68"></label>
    ${units.length?`<fieldset class="lp-weak"><legend>In welchen Einheiten gab es Fehler?</legend>
      ${units.map(u=>`<label class="lp-check"><input type="checkbox" name="lp-weak" value="${u.code}"><span>${u.name?u.code+' · ':''}${esc(lpName(u))}</span></label>`).join('')}</fieldset>
      <small>Jede markierte Einheit bekommt in den nächsten zwei Tagen einen Wiederholungstest.</small>`:
      '<small>Sobald du Einheiten bearbeitet hast, kannst du hier Fehler zuordnen.</small>'}
    ${lpBtn('finish','Auswertung speichern','btn pri')}</div>`;
}
function lpMockResult(p,a) {
  if (!a.weak) return '';
  const names=lpTopics(p).filter(u=>a.weak.includes(u.code)).map(lpName);
  return `<div class="lp-panel">${a.score!=null?`<b>${a.score} Prozent${a.parts?' insgesamt':''}</b>`:''}${a.parts?lpPartsText(a.parts):''}<p>${names.length?'Fehler in '+esc(names.join(', ')):'Keine Einheit mit Fehlern markiert'}</p></div>`;
}
// Termine: erster Tag, Rhythmus und ein möglicher zweiter Wochentag.
const lpDayNames=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];
function lpTermFields(current) {
  const terms=current?.terms||{};
  const block=(key,name)=>{
    const x=terms[key];
    return `<div class="lp-term"><b>${name}</b><label>Erster Termin<input type="date" id="lp-${key}-start" value="${x?.start||''}"></label>
      <div class="lp-pair"><label>Rhythmus<select id="lp-${key}-every"><option value="1">jede Woche</option><option value="2" ${x?.every===2?'selected':''}>alle zwei Wochen</option></select></label>
      <label>Zweiter Wochentag<select id="lp-${key}-day"><option value="">keiner</option>${lpDayNames.map((d,i)=>`<option value="${i}" ${x?.day===i?'selected':''}>${d}</option>`).join('')}</select></label></div></div>`;
  };
  return `<details class="lp-box lp-terms" ${terms.v||terms.t?'open':''}><summary>Termine laufender Vorlesungen</summary>
    <small>Trage den ersten Termin ein. PlayDo plant jede Einheit frühestens für den Tag danach. Fällt ein Termin aus, kannst du ihn später in der Einheit verlegen.</small>
    ${block('v','Vorlesungen')}${block('t','Tutorien')}
    <small>Ohne eigenen Termin folgt ein Tutorium der Vorlesung davor.</small></details>`;
}
function lpTermInput() {
  const terms={};
  for (const key of ['v','t']) {
    const start=g$('lp-'+key+'-start').value, day=g$('lp-'+key+'-day').value;
    if (start) terms[key]={start,every:+g$('lp-'+key+'-every').value,day:day===''?null:+day};
  }
  return lpTerms(terms);
}
function lpTermHint(p) {
  const held=lpTopics(p).filter(u=>u.from), late=held.filter(u=>u.from>=p.exam).length, last=held.map(u=>u.from).sort().at(-1);
  return late?`<p class="lp-caution">${late===1?'Ein Termin liegt':late+' Termine liegen'} am Klausurtag oder danach. Prüfe Anzahl und Rhythmus.</p>`:
    last && last>today()?`<p>Letzter Termin am ${lpDate(last)} Davor plant PlayDo nur Einheiten ein, die schon stattgefunden haben.</p>`:'';
}
// Einen Termin verlegen und auf Wunsch die späteren derselben Art mitnehmen.
function lpSetHeld(p,u,k,all) {
  const old=u.from;
  if (!lpValidDay(k)) { delete u.from; return; }
  u.from=k;
  if (!all || !old || old===k) return;
  const shift=Math.round((pYmd(k)-pYmd(old))/864e5);
  for (const x of lpTopics(p)) if (x!==u && x.code[0]===u.code[0] && x.from && +x.code.slice(1)>+u.code.slice(1)) x.from=addD(x.from,shift);
}
// Nach dem Bewerten sagen, wann die Einheit wieder drankommt.
function lpRetryNote(u) {
  if (lpMock(u)) {
    const n=u.items.findLast(x=>x.weak)?.weak.length;
    return n?' '+(n===1?'Eine Einheit kommt':n+' Einheiten kommen')+' in den nächsten zwei Tagen noch einmal dran.':'';
  }
  const a=u.items.find(x=>!x.done && x.kind==='test');
  return lpGrade(u) && lpGrade(u)!=='solo' && a?.day ? ' Die nächste Wiederholung ist '+(a.day===addD(today(),1)?'morgen.':'am '+lpDate(a.day)) : '';
}
