// Zeitplanung eines Tages für den Kalender: Klausuren, Termine, Aufgaben und
// Lernzeiten mit Uhrzeit oder Dauer. Was keine Uhrzeit hat, bekommt auch keine.
const calStudyName=(p,u)=>(lpMock(u)?'Probeklausur':u.code)+' '+p.title;
function calPlan(k) {
  const exams=[], all=[], timed=[], loose=[], seen=new Set(), t=today();
  for (const p of lpPlans()) if (p.exam===k) exams.push(p);
  for (const e of calOn(k)) {
    if (e.s) timed.push({kind:'cal',e,t:e.t,s:e.s,z:e.e,o:tMin(e.s),m:0});
    else all.push({kind:'cal',e,t:e.t,m:0});
  }
  // Eine geteilte Aufgabe erscheint mit jedem ihrer Abschnitte.
  for (const [a,z,it] of gridParts(dayPlan(k))) {
    const x=it.x, ref=lpTaskRef(x);
    seen.add(x.id);
    timed.push({kind:ref||x.anki?'study':'task',x,ref,t:ref?calStudyName(ref.p,ref.u):x.title,
      s:barTime(a),z:gridEnd(z),o:a+tMin(S.set.wake),m:z-a,done:!!x.done});
  }
  const b=lpBudget();
  for (const p of lpPlans()) for (const {u,a} of lpRows(p).filter(r=>lpDayKey(r.a)===k).sort(lpOrder)) {
    const x=lpDayTask(p,a);
    if (x && seen.has(x.id)) continue;
    if (x) seen.add(x.id);
    loose.push({kind:'study',ref:{p,u,a},x,t:calStudyName(p,u),m:x?.dur||lpMinutes(b,p,u,a),done:!!a.done});
  }
  for (const x of S.tasks) {
    if (seen.has(x.id)) continue;
    const r=x.portions?.find(row=>row.d===k);
    if (x.portions ? !r || (x.done && !r.finished && x.doneAt!==k) : x.done ? x.doneAt!==k : k===t ? x.plan>k : x.plan!==k) continue;
    loose.push({kind:x.anki?'study':'task',x,t:x.title,m:r?r.m:x.dur||0,portion:!!r,done:!!(x.done || r?.finished)});
  }
  for (const p of lpPlans()) {
    const m=!lpAnkiTask(p,k) && k>=t && lpCurrentBalance()?.byDay.get(k)?.anki.get(p);
    if (m) loose.push({kind:'study',t:'Anki '+p.title,m,done:false});
  }
  timed.sort((l,r)=>l.o-r.o);
  // Was hier endet, steht als Zielkarte im Feld, mit Uhrzeit, wenn der letzte Teil eine hat.
  const ends=S.tasks.filter(x=>portionEnd(x)===k).map(x=>({x,s:timed.find(i=>i.x===x)?.s||'',m:x.portions.at(-1).m}));
  const due=S.tasks.filter(x=>!x.done && portionEnd(x) && x.dl===k && portionEnd(x)!==k);
  return {ends,due,miles:msOn(k),exams,all,timed,loose,buffer:lpPlans().some(p=>lpReserve(p).includes(k)),
    total:timed.concat(loose).reduce((sum,i)=>sum+i.m,0)};
}
// Der Klausurtag ist das Ziel, auf das die Lernzeiten hinführen.
const calGoalIcon=()=>LI('<circle cx="11" cy="13" r="9"/><circle cx="11" cy="13" r="5"/><path d="M11 13 20 4m-3-1v4h4"/><circle cx="11" cy="13" r="1"/>');
function calCountdown(k) {
  const n=Math.round((pYmd(k)-pYmd(today()))/864e5);
  return n<0?'':n===0?'Heute':n===1?'Morgen':'in '+n+' Tagen';
}
function calGoal(p) {
  const left=calCountdown(p.exam), s=lpStats(p);
  return `<button type="button" class="cgoal" data-act="lp-plan"><span class="cgi">${calGoalIcon()}</span>
    <span class="cgt"><small>Dein Ziel · Klausur</small><strong>${esc(p.title)}</strong>
    <span>${s.done} von ${s.total} Lernaufgaben erledigt</span></span>${left?`<b>${left}</b>`:''}</button>`;
}
// Mit Einheit, damit eine Dauer nicht wie eine Uhrzeit aussieht.
const calFinishIcon=()=>'<svg class="cfi" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 45V5"/><g class="mv"><path d="M10 7h30v22H10Z" fill="#fff"/><path d="M10 7h7.5v7.3H10ZM25 7h7.5v7.3H25ZM17.5 14.3H25v7.4h-7.5ZM32.5 14.3H40v7.4h-7.5ZM10 21.7h7.5V29H10ZM25 21.7h7.5V29H25Z" fill="currentColor" stroke="none"/></g></svg>';
function calFinish({x,s,m}) {
  const n=x.portions.length, ready=x.done?n:x.portions.filter(r=>r.finished).length;
  return '<span class="cmend'+(x.done?' reached':'')+'" data-act="tgo" data-id="'+esc(x.id)+'">'+calFinishIcon()+'<span class="cet"><strong>'+esc(x.title)+'</strong>'+
    '<small>'+(x.done?'Geschafft':'<i>Letzter Teil</i>'+(s?s+' · ':'')+calHours(m))+'</small></span>'+
    '<span class="ceb">'+x.portions.map((r,i)=>'<i'+(i<ready?' class="on"':'')+'></i>').join('')+'</span></span>';
}
const calDue=x=>'<span class="cme cm-task cmdue" data-act="tgo" data-id="'+esc(x.id)+'"><b>Frist</b><span>'+esc(x.title)+'</span></span>';
const calHours=m=>m<60?m+' Min':Math.floor(m/60)+(m%60?':'+pad(m%60):'')+' Std';
// Passt nicht alles hinein, fasst das Feld den Rest zusammen. Der Tag darunter zeigt alles.
// Termine und Aufgaben öffnen sich direkt, der Rest des Feldes wählt den Tag.
const calChipAct=(i,k)=>i.e?' data-act="calopen" data-c="'+esc(i.e.id)+'" data-k="'+k+'"':i.x?' data-act="tgo" data-id="'+esc(i.x.id)+'"':'';
function calCell(plan,k) {
  const items=[...plan.all,...plan.timed,...plan.loose].filter(i=>!plan.ends.some(e=>e.x===i.x));
  const extra=plan.miles.length+plan.ends.length, max=plan.exams.length||extra>1?3:extra?4:5;
  const shown=items.length>max?items.slice(0,max-1):items;
  return plan.exams.map(p=>'<span class="cmgoal">'+calGoalIcon()+'<small>Klausur</small><strong>'+esc(p.title)+'</strong>'+
      (calCountdown(p.exam)?'<em>'+calCountdown(p.exam)+'</em>':'')+'</span>').join('')+plan.miles.map(msChip).join('')+plan.ends.map(calFinish).join('')+plan.due.map(calDue).join('')+shown.map(i=>'<span class="cme cm-'+i.kind+(i.kind==='cal'&&!i.s?' all':'')+(i.done?' done':'')+'"'+(i.e?icsStyle(i.e):'')+calChipAct(i,k)+'>'+
      (i.s?'<b>'+i.s+'</b>':'')+'<span>'+esc(i.t)+'</span>'+(!i.s&&i.m?'<em>'+calHours(i.m)+'</em>':'')+'</span>').join('')+
    (items.length>shown.length?'<span class="cmore">+'+(items.length-shown.length)+'<i> weitere</i></span>':'')+
    (plan.buffer?'<span class="cmbuf">Puffer</span>':'');
}
function calCellLabel(plan) {
  const say=i=>(i.s?i.s+' bis '+i.z+' ':'')+i.t+(!i.s&&i.m?' '+dur(i.m):'')+(i.done?' erledigt':'');
  return plan.exams.map(p=>', Ziel: Klausur '+p.title).join('')+
    plan.miles.map(m=>', Meilenstein '+m.p.title+': '+msTexts[m.kind].name+(m.reached?' erreicht':' geplant')).join('')+
    plan.ends.map(({x})=>', '+x.title+(x.done?' abgeschlossen':' endet hier')).join('')+plan.due.map(x=>', Frist '+x.title).join('')+[...plan.all,...plan.timed,...plan.loose].map(i=>', '+say(i)).join('')+
    (plan.buffer?', Puffer':'')+(plan.total?', insgesamt '+dur(plan.total)+' geplant':'');
}
// Ablauf des gewählten Tages. Lernzeiten ohne Uhrzeit und Tagesanteile stehen
// mit ihren eigenen Knöpfen direkt darunter, sie fehlen deshalb hier.
function calAgenda(k) {
  const plan=calPlan(k);
  const row=i=>{
    const e=i.e, name='<span class="vh"> '+esc(i.t)+'</span>';
    const info=e?[e.r?calRepTxt(e):'',e.source?e.source.name:'',e.source&&e.series?'Serie':'']:
      [i.ref?lpPhase(i.ref.u,i.ref.a):'',i.m?dur(i.m):'',i.done?'Erledigt':''];
    const acts=!e?i.x?'<button type="button" class="link" data-act="tgo" data-id="'+esc(i.x.id)+'">Öffnen'+name+'</button>':'':
      e.source?'<button type="button" class="link" data-act="ics-edit" data-c="'+e.source.id+'">Kalender verwalten</button>':
      '<button type="button" class="link" data-act="caledit" data-c="'+e.id+'">Bearbeiten'+name+'</button>'+
      (e.r?'<button type="button" class="link" data-act="calskip" data-c="'+e.id+'" data-k="'+k+'">Nur diesmal absagen'+name+'</button>':'')+
      '<button type="button" class="link" data-act="caldel" data-c="'+e.id+'">'+(e.r?'Serie löschen':'Löschen')+name+'</button>';
    return '<li class="crow cr-'+i.kind+(e&&!i.s?' all':'')+(i.done?' done':'')+'"'+(e?icsStyle(e):'')+'><div class="crt">'+
      (i.s?'<b>'+i.s+'</b><span>bis '+i.z+'</span>':'<span>'+(e?'Ganztägig':'Ohne Uhrzeit')+'</span>')+'</div>'+
      '<div class="cri"><b>'+esc(i.t)+'</b>'+(info.some(Boolean)?'<span>'+esc(info.filter(Boolean).join(' · '))+'</span>':'')+'</div><div class="cra">'+acts+'</div></li>';
  };
  const rows=[...plan.all,...plan.timed,...plan.loose.filter(i=>i.kind==='task'&&!i.portion)];
  const rest=plan.ends.length+plan.due.length+plan.exams.length+plan.miles.length+plan.loose.length+plan.buffer;
  return plan.exams.map(p=>'<div data-plan="'+p.id+'">'+calGoal(p)+'</div>').join('')+plan.miles.map(msRow).join('')+
    plan.due.map(x=>'<div class="pt-day pt-end">'+calFinishIcon()+'<div><strong>'+esc(x.title)+'</strong><small>Frist für die gesamte Aufgabe</small></div></div>').join('')+(plan.total?'<p class="cdsum">'+dur(plan.total)+(k<today()?' insgesamt':' geplant')+'</p>':'')+
    (rows.length?'<ul class="cdl">'+rows.map(row).join('')+'</ul>':rest?'':'<p class="mute">An diesem Tag ist noch nichts geplant.</p>');
}
