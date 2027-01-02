// Arbeitsfenster haben die Indizes 0…MAXWIN-1. Eine flexible Uhrzeit gehört
// keinem dieser Fenster und bleibt auch beim Verschieben eines Fensters stehen.
const FLEX_WIN = MAXWIN;
const fixedBlocks = () => !S.set.unplanned && S.set.flexible !== true;
// Im flexiblen Modus sind Abendritual und Schlaf Erinnerungen. Der Spieltag
// läuft dann vom Aufstehen bis zum nächsten Aufstehen, auch über Mitternacht.
const eveningStart = () => S.set.unplanned ? 1440 : Math.min(rel(shutdown()),rel(tMin(S.set.bed)));
const workLimit = () => fixedBlocks() ? eveningStart() : 1440;
// Die Schlafenszeit begrenzt nur Vorschläge. Manuelle Buchungen dürfen später liegen.
const suggestionEnd = () => fixedBlocks() || S.set.unplanned ? workLimit() : rel(tMin(S.set.bed));
const flexWindow = () => ({i:FLEX_WIN,flex:true,s:S.set.wake,e:S.set.wake});
const flexOption = v => v===FLEX_WIN || !fixedBlocks()
  ? '<option value="'+FLEX_WIN+'"'+(v===FLEX_WIN?' selected':'')+'>Flexible Uhrzeit</option>' : '';
const gridSort = (a,b) => a[0]-b[0] || a[1]-b[1];
const gridParts = plan => plan.flatMap(p=>p.items.flatMap(it=>it.parts
  .filter(([a])=>a<p.z).map(([a,z])=>[a,Math.min(p.z,z),it,p.w]))).sort(gridSort);

// Erst die bestehenden Zuweisungen berechnen. Danach die absolut gebuchten
// Zeiten prüfen, ohne die Zuordnung oder die Reihenfolge der anderen zu ändern.
function addFlexTasks(plan,xs,booked,calendar,mins,rests) {
  const tasks=xs.filter(x=>x.win===FLEX_WIN);
  if (!tasks.length) return plan;
  const w=flexWindow(), z=winEnd(w), items=[], taken=[];
  const free=calFree(0,z,[...calendar,...rests,...gridParts(plan)].sort(gridSort));
  for (const x of tasks) {
    const b=booked.get(x) || {pad:0,parts:[{w:FLEX_WIN,at:x.at,m:portionDuration(x) || +S.set.unit || 20}]};
    if (!calT(b.parts[0].at)) continue;
    for (const slot of barReserve(b,w,free,calendar)) {
      const {a,z:end,index,before,clash}=slot;
      const parts=clash?[]:[[a,end]];
      taken.push(...parts);
      items.push({x,index,at:a,a:clash?z:a,z:clash?z:end,clash,d:end-a,parts,
        m:Math.max(0,(mins[x.id]||0)-before-(b.measured||0))});
    }
  }
  if (!items.length) return plan;
  taken.sort(gridSort);
  for (const p of plan) p.left=p.left.flatMap(([a,b])=>calFree(a,b,taken));
  return plan.concat({w,a:0,z,items,cap:0,used:0,blk:calendar,left:[]});
}

// Gemeinsame Grundlage für Raster, Platzierung und das Tagesziel. Zeiten
// relativ zum Aufstehen lassen auch Tage mit Schlafbeginn nach Mitternacht zu.
function gridGaps(plan,pad=0,earliest=0,k=today(),until=workLimit()) {
  if (k<today()) return [];
  const start=k===today()?Math.max(earliest,barNow()+Math.max(0,Math.ceil(brkLeft()/60))):earliest;
  const busy=calBlk(k).map(([a,z])=>[a,z+pad]).concat(pauseBlk(k),gridParts(plan)).sort(gridSort);
  const windows=fixedBlocks()?plan.filter(p=>!p.w.flex):[{a:0,z:until,w:flexWindow()}];
  const gaps=[];
  for (const p of [...windows].sort((a,b)=>a.a-b.a)) {
    const from=Math.max(start,p.a,gaps.at(-1)?.z||0);
    for (const [a,z] of calFree(from,p.z,busy)) if (z-a>=5) gaps.push({a,z,w:p.w});
  }
  return gaps;
}

const gridIcons={
  info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.3"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  move:'<path d="M5 8h15l-4-4M19 16H4l4 4"/>',
  leaf:'<path d="M20 3C20 7 22 17 15 20 8 23 3 18 4 13S13 8 20 3ZM3 22 14 11"/>',
  done:'<path d="m4 12 5 5L20 6"/>'
};
const gridIcon = key => gridIcons[key]?LI(gridIcons[key]):barIcon(key);
const gridEnd = z => z===1440 && S.set.unplanned?'24:00':barTime(z);
const gridRange = (a,z) => barTime(a)+'–'+gridEnd(z);
function gridControl(k) {
  if (k<today()) return '';
  const on=fixedBlocks(), ws=wins(k);
  const toggle='<div class="dg-switch"><strong>Feste Zeitblöcke</strong>'+
    '<button type="button" class="dg-info" data-act="grid-info" aria-haspopup="dialog" aria-label="Wie helfen Zeitblöcke bei Prokrastination?">'+gridIcon('info')+'</button>'+
    '<button type="button" data-act="grid-toggle" role="switch" aria-label="Feste Zeitblöcke" aria-checked="'+on+'"><span>'+(on?'An':'Aus')+'</span><i></i></button></div>';
  const edit=on?'<button type="button" class="dg-times" data-act="grid-times" aria-haspopup="dialog">'+gridIcon('clock')+
    '<span>'+(ws.map(w=>w.s+'–'+w.e).join(' · ') || 'Keine aktiven Blöcke')+'</span><b>Ändern</b>'+gridIcon('edit')+'</button>':
    S.set.unplanned?'<button type="button" class="dg-times" id="setup-times" data-act="times">'+gridIcon('clock')+'Mit Toni Zeiten einrichten'+gridIcon('forward')+'</button>':
    '<div class="dg-times dg-flex">'+gridIcon('clock')+'Du kannst auch nach der Abschaltzeit planen und starten.</div>';
  return toggle+edit;
}

function gridRows(pl,goal,k) {
  const td=k===today(), past=k<today(), now=td?barNow():-1;
  const fixed=fixedBlocks(), end=suggestionEnd(), off=eveningStart(), bed=rel(tMin(S.set.bed));
  const evening=td && !S.set.unplanned && now>=off;
  const d=S.days[k];
  const rows=[], cal=calRel(k), all=calOn(k).filter(e=>!e.s);
  const pad=goal && barBooking(goal.x,k)?.pad || 0;
  const gaps=gridGaps(pl,pad,0,k,end);
  const available=gaps.reduce((sum,g)=>sum+g.z-g.a,0);
  const parts=gridParts(pl), missed=new Set();
  const windows=pl.filter(p=>!p.w.flex);
  const windowAt=(a,z)=>fixed && windows.find(p=>p.a<=a && z<=p.z);
  const block=p=>p?'Block '+(p.w.i+1)+' · ':'';
  const push=(a,z,type,title,info,icon,action='',data='',endIcon='',tone='')=>{
    if (z>a) rows.push({a,z,type,title,info,icon,action,data,endIcon,tone});
  };
  for (const [a,z,e] of cal) {
    const meal=!e.source && /^(frühstück|mittagspause|mittagessen|mensa|pause|abendessen)\b/i.test(e.t);
    push(a,z,meal?'pause':'cal',e.t,(e.source?.name || calRepTxt(e)),meal?'free':'cal','cal','data-c="'+esc(e.id)+'"','lock',barColor(e.source?.color));
  }
  for (const [a,z,e] of pauseBlk(k)) {
    push(a,z,'pause',e.t,(e.pause.t?'Pause · ':'')+dur(z-a),'free',past?'':'pause','data-id="'+esc(e.id)+'"',past?'':'edit');
  }
  for (const [a,z,it] of parts) {
    const x=it.x, p=windowAt(a,z), outside=!past && fixed && !p && !x.done;
    const name=it.index?barBooking(x,k)?.resume || x.title:x.title;
    const label=x.done?'Erledigt':past?(x.st===2?'Verschoben':'Offen'):outside?'Außerhalb der Blöcke':block(p)+(it.index?'Fortsetzung':dur(z-a));
    push(a,z,outside?'warn':x.done?'done':'task',name,label,x.done?'done':'edit',past?'journal':'task','data-id="'+esc(x.id)+'"',past || x.done?'forward':'move');
  }
  if (!past) for (const p of pl) for (const it of p.items) {
    if (!it.x.done && (it.clash || it.z>p.z)) missed.add(it.x);
  }
  if (!past) for (const x of dkOpen(k)) {
    if (x.win==null) continue;
    const expected=barBooking(x,k)?.parts.length || 1;
    if (parts.filter(v=>v[2].x===x).length<expected) missed.add(x);
  }
  const blank=S.set.unplanned && !all.length && !rows.length && !missed.size && !(td && brkLeft()>0);
  if (!blank) {
    // Die Erinnerungen unterteilen die Anzeige, aber keine Buchung.
    for (const g of gaps) {
      const cuts=g.a<off && off<g.z ? [g.a,off,g.z] : [g.a,g.z];
      for (let i=1;i<cuts.length;i++) {
        const a=cuts[i-1],z=cuts[i];
        if (z-a>=5) push(a,z,'gap','Aufgabe einplanen',block(windowAt(a,z))+dur(z-a)+' frei','plus','slot','data-a="'+a+'" data-z="'+z+'"','forward');
      }
    }
    const occupied=()=>rows.map(r=>[r.a,r.z]).sort(gridSort);
    const pauseEnd=now+Math.max(0,Math.ceil(brkLeft()/60));
    if (td && pauseEnd>now) for (const [a,z] of calFree(now,Math.min(pauseEnd,end),occupied())) push(a,z,'pause','Pause',dur(z-a),'free');
    if (!all.length && !S.set.unplanned) {
      if (pad) for (const [,to] of cal) for (const [a,z] of calFree(to,Math.min(to+pad,end),occupied())) push(a,z,'walk','Wegzeit',dur(z-a),'walk');
      // Vergangene Zeit bleibt im Rückblick sichtbar und ist nicht mehr buchbar.
      const bounds=new Set([0,off,bed,end,...occupied().flat()]);
      if (fixed) for (const p of windows) {bounds.add(p.a);bounds.add(p.z);}
      const points=[...bounds].filter(n=>n>=0 && n<=end).sort((a,b)=>a-b);
      const used=occupied();
      let ix=0;
      for (let i=1;i<points.length;i++) {
        const a=points[i-1],z=points[i],w=windowAt(a,z);
        while (ix<used.length && used[ix][1]<=a) ix++;
        if (z-a<5 || (ix<used.length && used[ix][0]<z)) continue;
        if (w) push(a,z,'elapsed','Arbeitsblock '+(w.w.i+1),dur(z-a),'work');
        else push(a,z,'rest',fixed?'Freizeit':'Freie Zeit',dur(z-a),'leaf');
      }
    }
  }
  if (!S.set.unplanned) {
    const phone=d?.phone, allowed=td && !phone && now>=off-60;
    const hint=phone?'Handy weggelegt um '+phone:allowed?'Handy ist weg':past?'Handy nicht weggelegt':'Zeit zum Abschalten';
    push(off,bed,'evening','Abschaltzeit',hint,'eve',allowed?'phone':'','',phone?'done':allowed?'forward':'');
    push(bed,1440,'sleep','Schlafenszeit',fixed?'Bis '+S.set.wake+' Uhr':'Erinnerung','sleep');
  }
  const allDay=all.map(e=>'<button type="button" class="dg-all" data-act="grid-cal" data-c="'+esc(e.id)+'">'+gridIcon('cal')+'Ganztägig · '+esc(e.t)+'</button>').join('');
  const alerts=[...missed].map(x=>'<button type="button" data-act="grid-task" data-id="'+esc(x.id)+'" class="dg-alert">'+gridIcon('move')+'<span>'+esc(x.title)+(x.at?' · '+esc(atOf(x,k)||x.at):'')+'<small>Passt nicht vollständig · Neu planen</small></span></button>').join('');
  const intro=blank && past?'<div class="dg-empty">Keine Einträge an diesem Tag.</div>':blank?'<div class="dg-empty"><strong>Noch keine Zeiten eingetragen</strong><span>Plane flexibel oder richte mit Toni feste Zeiten ein.</span></div>':'';
  const output=rows.sort((a,b)=>a.a-b.a || Number(gridReminder(b))-Number(gridReminder(a)) || a.z-b.z).map((r,i)=>gridRow(r,now,rows[i+1])).join('');
  const loose=k>today()?dkOpen(k).filter(x=>x.win==null&&!x.portions).map(x=>'<button type="button" class="dg-all" data-act="grid-task" data-id="'+esc(x.id)+'">'+gridIcon('task')+'<span>'+esc(x.title)+' · Zeit wählen</span></button>').join(''):'';
  return {html:allDay+alerts+intro+output+loose,available,blank,evening};
}

const gridReminder = r => !fixedBlocks() && (r.type==='evening' || r.type==='sleep');
function gridRow(r,now,next) {
  const reminder=gridReminder(r);
  const current=r.a<=now && now<r.z, point=100*(now-r.a)/(r.z-r.a);
  const elem=r.action?'button':'div', action=r.action==='phone'?'phone':'grid-'+r.action;
  const attributes=r.action?' type="button" data-act="'+action+'" '+r.data+(r.action==='task' && r.type!=='done'?' draggable="true"':''):'';
  const anchor=r.type==='evening'?' id="ev" tabindex="-1"':'';
  const marker=current && !reminder?'<i class="dg-now" style="top:'+point.toFixed(2)+'%" aria-label="Jetzt '+barTime(now)+'"></i>':'';
  return '<div'+anchor+' class="dg-row '+(current?'dg-current ':'')+(reminder?'dg-reminder ':'')+'dg-'+r.type+'"'+(r.tone?' style="--dg-tone:'+r.tone+'"':'')+'>'+
    '<div class="dg-hours"><b>'+barTime(r.a)+'</b>'+(reminder || next?.a===r.z?'':'<span>'+gridEnd(r.z)+'</span>')+'</div>'+
    '<'+elem+attributes+' class="dg-entry"><span class="dg-symbol">'+gridIcon(r.icon)+'</span>'+
    '<span class="dg-copy"><strong>'+esc(r.title)+'</strong>'+(r.info?'<small>'+esc(r.info)+'</small>':'')+'</span>'+
    (r.endIcon?'<span class="dg-end">'+gridIcon(r.endIcon)+'</span>':'')+'</'+elem+'>'+marker+'</div>';
}
function gridPaint(el,pl,goal,k) {
  const {html,available,blank,evening}=gridRows(pl,goal,k);
  const td=k===today(),past=k<today();
  const buttons=past?'<div class="dg-add"><button type="button" id="qbtn" data-act="dkgo" data-n="0">Zurück zu heute</button></div>': '<div class="dg-add"><button type="button" id="qbtn" data-act="grid-new">'+gridIcon('plus')+'Aufgabe</button>'+
    '<button type="button" data-act="grid-event">'+gridIcon('cal')+'Termin</button>'+
    '<button type="button" data-act="grid-pause">'+gridIcon('free')+'Pause</button></div>';
  const summary=past?'Rückblick':evening?(barNow()>=rel(tMin(S.set.bed))?'Schlafenszeit':'Abschaltzeit'):blank?'Frei planbar':available?dur(available)+' planbar':'Keine Zeit mehr frei';
  const badge=evening?'<button type="button" data-act="grid-now">'+summary+gridIcon('forward')+'</button>':'<span>'+summary+'</span>';
  const content='<div class="dg-summary"><span>'+dLabel(k)+(td?' · Jetzt '+hm(nowMin()):'')+'</span>'+badge+'</div>'+
    gridControl(k)+'<div class="dg-rows">'+html+'</div>'+buttons;
  if (el.gridContent===content) return;
  const active=el.contains(document.activeElement)?document.activeElement.dataset:null;
  el.innerHTML=content; el.gridContent=content;
  if (active) [...el.querySelectorAll('button')].find(b=>['act','id','c','z'].every(key=>b.dataset[key]===active[key]))?.focus({preventScroll:true});
}

function gridAction(b) {
  const action=b.dataset.act, id=b.dataset.id || b.closest('[data-id]')?.dataset.id;
  const task=S.tasks.find(x=>x.id===id);
  if (action==='grid-now') {
    const row=document.querySelector('#day-grid :is(.dg-evening,.dg-sleep).dg-current');
    if (row) {
      row.tabIndex=-1;
      (row.querySelector('button') || row).focus({preventScroll:true});
      row.scrollIntoView({block:'center',behavior:rm()});
    }
    return;
  }
  if (action==='grid-journal') return dqOpen('dy','#dy-day','#dy-day');
  if (action==='grid-task' && task && !b.closest('#day-grid') && dkey()!==today()) setDay(today());
  if (action==='grid-info') {
    ui.whyBack='#day-grid .dg-info';
    openWhy('w-windows');
    g$('dlg').scrollTop=0;
    return;
  }
  if (action==='grid-cal') {
    ui.qBack='#day-grid [data-act="grid-event"]';
    return calQuick(b.dataset.c);
  }
  if (action==='grid-event') {
    ui.qBack='#day-grid [data-act="grid-event"]';
    return quickOpen({k:'t'});
  }
  if (action==='grid-task' && (task?.done || (task?.study && task.win!=null))) return taskOpen(id);
  if (S.timer) return toast('Beende zuerst die laufende Einheit.');
  if (action==='grid-toggle') {
    if (S.set.unplanned) return timeGuide();
    S.set.flexible=fixedBlocks();
    save(); render();
    g$('day-grid').querySelector('[role=switch]').focus({preventScroll:true});
  } else if (action==='grid-times') gridTimeSheet();
  else if (action==='grid-slot') gridTaskSheet(null,+b.dataset.a,+b.dataset.z);
  else if (action==='grid-pause') pauseSheet(id);
  else if (action==='grid-new') gridTaskSheet(null);
  else if (action==='grid-task' && task) gridTaskSheet(task);
}

// Am gewählten Tag dürfen auch einzelne Fenster ausgesetzt werden. Die gespeicherten
// Standardzeiten bleiben bestehen, ebenso die bisherige Verschiebechronik.
function gridTimeSheet() {
  const k=dkey(), state=S, ws=winStd(), paused=S.winSkip?.[k]||[];
  const box=barSheet('Deine Zeitblöcke',
    '<small>Wähle die Blöcke für '+dayWord(k)+'. Über den Stift kannst du einen Beginn verschieben.</small>'+
    ws.map(w=>{
      const m=wmOf(w.i,k), start=m?.t || w.s;
      return '<div class="dg-edit-row"><label class="bar-choice"><input type="checkbox" value="'+w.i+'"'+(paused.includes(w.i)?'':' checked')+'>'+
        '<span>Block '+(w.i+1)+'<small>'+start+'–'+(m?.e || w.e)+' Uhr</small></span></label>'+
        (paused.includes(w.i)?'':'<button type="button" class="btn" data-shift="'+w.i+'" aria-label="Block '+(w.i+1)+' verschieben">'+gridIcon('edit')+'</button>')+'</div>';
    }).join('')+'<button type="button" class="link" data-settings>Zeiten für alle Tage ändern oder hinzufügen</button>',
    'Übernehmen');
  box.querySelector('[data-settings]').onclick=()=>{
    box.close(); view=S.tab='set'; save(); render();
    g$('s-wins').scrollIntoView({block:'center',behavior:rm()});
  };
  for (const b of box.querySelectorAll('[data-shift]')) b.onclick=()=>{
    box.close(); ui.qBack='#day-grid .dg-times'; winOpen(+b.dataset.shift);
  };
  box.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    if (k!==dkey() || k<today() || state!==S || S.timer) return box.close();
    const list=[...box.querySelectorAll('[type=checkbox]:not(:checked)')].map(b=>+b.value);
    planFollow(()=>{
      if (list.length) (S.winSkip ||= {})[k]=list;
      else if (S.winSkip) delete S.winSkip[k];
    });
    box.close(); save(); render();
    g$('day-grid').querySelector('.dg-times')?.focus({preventScroll:true});
  };
}

// Eine vom Nutzer gewählte Zeit reservieren. Die Vorschau verändert weder
// das Tagesziel noch die Aufgabenliste. Beim Speichern erneut prüfen.
function gridTaskSheet(original,a,z,{studyItem,quick}={}) {
  const selectedDay=()=>view==='kal' && !original?ui.calD:dkey();
  const k=selectedDay(), base=today(), state=S, open=dkOpen(k), fromSlot=a!=null;
  const scheduled=original?.win!=null;
  const manage=original && !scheduled && !fromSlot && !original.portions;
  const lessons=original?[]:lpStudyChoices(k);
  const existing=!original && fromSlot?open.filter(x=>!lessons.some(l=>l.x===x)):[];
  const options=existing.length?'<label>Aufgabe<select name="task"><option value="">Neue Aufgabe</option>'+
    existing.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.title)+'</option>').join('')+'</select></label>':'';
  const box=barSheet(scheduled?'Aufgabe verschieben':studyItem?'Lernzeit einplanen':fromSlot || original?'Aufgabe einplanen':'Neue Aufgabe',
    (k!==base?'<small>'+dLong(k)+'</small>':'')+(fromSlot?'<small>'+gridRange(a,z)+' Uhr · '+dur(z-a)+' frei</small>':'')+
    (fromSlot && !original && !studyItem?'<button type="button" class="pt-toggle" data-pause>Stattdessen eine Pause einplanen</button>':'')+
    (manage?'<section class="dg-manage"></section>':'')+
    lpStudyPicker(lessons,studyItem)+options+'<small data-study hidden aria-live="polite"></small>'+
    '<label data-title>Was möchtest du tun?<input name="title" maxlength="180" autocomplete="off" placeholder="z. B. Einleitung schreiben"></label>'+
    '<div class="bar-fields"><label>Beginn<input type="time" name="start"></label>'+
    '<label>Dauer in Min.<input type="number" inputmode="numeric" name="minutes" min="5" max="600" required></label></div>'+
    '<label>Frist <small>optional</small><input type="date" name="deadline"></label>'+
    '<button type="button" class="pt-toggle" data-parts>Auf mehrere Tage verteilen</button>'+
    '<small data-note></small><div class="dg-slots" aria-label="Freie Zeiten"></div>'+
    // Beim reinen Verschieben bleibt der Plan, wie er ist.
    (scheduled?'':'<fieldset class="dg-plan"><legend>Wenn-dann-Plan <small>optional</small></legend>'+
      '<label>Womit fängst du genau an?<input type="text" name="first" list="dg-thl" maxlength="200" autocomplete="off" placeholder="z. B. Folien öffnen und Seite 1 lesen"></label>'+thenList('dg-thl')+
      '<label>Wo oder in welchem Moment?<input type="text" name="trigger" list="dg-whl" maxlength="180" autocomplete="off" placeholder="z. B. in der Bibliothek"></label>'+whenList('dg-whl')+
      '<p data-plan aria-live="polite"></p></fieldset>')+
    (original?'<div class="dg-actions"><button type="button" class="link" data-more>Alle Details</button><button type="button" class="link" data-release>Aus dem Raster nehmen</button></div>':''),
    scheduled?'Verschieben':'Einplanen');
  const form=box.querySelector('form'), f=form.elements, error=box.querySelector('.bar-error');
  const picker=box.querySelector('.dg-slots'), note=box.querySelector('[data-note]');
  const sentence=box.querySelector('[data-plan]'), notes={first:'',trigger:''};
  const rest=box.querySelector('[data-pause]');
  if (rest) rest.onclick=()=>{box.close(); if (fresh()) pauseSheet(null,a);};
  if (quick) {
    const back=()=>{ if (state===S && selectedDay()===k) quickOpen(quick); };
    box.addEventListener('cancel',back);
    box.querySelector('[data-cancel]').addEventListener('click',back);
  }
  const studyInfo=box.querySelector('[data-study]');
  let studying=!!(lessons.length && (studyItem || quick));
  let x=null, lesson=null, spent=0, draft='', deadline='', pad=0;
  const gaps=until=>gridGaps(dayPlan(k,x?.id),pad,0,k,until);
  const fresh=()=>state===S && base===today() && selectedDay()===k && k>=base && !S.timer && (!x || dkOpen(k).includes(x))
    && (!lesson || lpStudyChoices(k).some(l=>l.a===lesson.a && !l.x && l.from===lesson.from));
  function showGaps() {
    const m=+f.minutes.value;
    const free=gaps(suggestionEnd()).filter(g=>g.z-g.a>=m);
    studyInfo.hidden=!lesson;
    const move=lesson?.from?'Beim Einplanen verschiebst du die Lernzeit vom '+lpDate(lesson.from)+' auf '+dayWord(k)+'. ':'';
    studyInfo.textContent=lesson?move+qTl({dur:m,dl:f.deadline.value})+' beim Abhaken im Tagesplan oder Lernplan':'';
    error.textContent='';
    picker.innerHTML=free.map(g=>'<button type="button" data-at="'+barTime(g.a)+'" aria-pressed="'+(barTime(g.a)===f.start.value)+'">'+gridRange(g.a,g.z)+'</button>').join('');
    const hint=free.length?'Tippe auf eine freie Zeit oder wähle den Beginn selbst.':
      fixedBlocks()?'Keine passende Lücke. Ändere die Dauer oder die Zeitblöcke.':
      S.set.unplanned?'Keine passende Lücke. Wähle eine kürzere Dauer oder einen anderen Tag.':
      'Kein passender Vorschlag vor der Schlafenszeit. Du kannst den Beginn selbst wählen.';
    note.textContent=(x&&!manage?'„'+x.title+'“ · ':'')+(x && barBooking(x,k)?.parts.length>1?'Die Teile werden zu einem Block. ':'')+
      hint+
      (!original&&!fromSlot?' Ohne Beginn bleibt die Aufgabe offen.':'');
  }
  // Vorschau als Satz. Der gewählte Beginn ist schon der Wenn-Teil, ein Ort kommt dazu.
  function showPlan(hint) {
    if (!sentence) return;
    const then=f.first.value.trim(), when=f.trigger.value.trim().replace(/^wenn\s+/i,''), at=f.start.value, p=whenT(when);
    const vague=hint===true?thVag(then,x?x.title:f.title.value):'';
    const q={then,plan:k,when:at?at+' Uhr '+(p?p.r:when):when};
    sentence.innerHTML=!then?'':vague?esc(vague):wennS(q)?planSatz(q):'Mit einem Beginn oder Ort wird daraus ein Wenn-dann-Plan.';
    if (then) sentence.scrollIntoView({block:'nearest'});
  }
  function selectTask() {
    for (const b of box.querySelectorAll('[data-kind]')) b.setAttribute('aria-pressed',String((b.dataset.kind==='study')===studying));
    if (f.lesson) {
      f.lesson.disabled=!studying;
      f.lesson.closest('label').hidden=!studying;
    }
    if (f.task) f.task.closest('label').hidden=studying;
    const choice=studying && f.lesson.value!==''?lessons[+f.lesson.value]:null;
    x=original || (studying?choice?.x:existing.find(t=>t.id===f.task?.value)) || null;
    lesson=x?null:choice;
    if (!original) box.querySelector('h2').textContent=studying?'Lernzeit einplanen':fromSlot?'Aufgabe einplanen':'Neue Aufgabe';
    form.classList.toggle('lp-picking',studying && !choice);
    form.querySelector('[type=submit]').disabled=studying && !choice;
    const prior=x && barBooking(x,k);
    const goal=barGoal(k);
    pad=prior?.pad ?? (goal && barBooking(goal.x,k)?.pad) ?? 0;
    spent=x?Math.round(dayMins(k)[x.id]||0):0;
    f.title.closest('label').hidden=!!(x || lesson);
    f.title.required=!x && !lesson;
    f.title.value=x?'':lesson?lesson.title:draft;
    f.deadline.value=x?x.dl||'':deadline;
    f.deadline.readOnly=f.minutes.readOnly=!!x?.portions;
    box.querySelector('[data-parts]').hidden=!!(x?.rep || x?.study || lesson);
    box.querySelector('[data-parts]').textContent=x?.portions?'Aufteilung bearbeiten':'Auf mehrere Tage verteilen';
    f.minutes.value=lesson?lesson.minutes:x?Math.max(5,(portionDuration(x)||+S.set.unit)-spent):fromSlot?Math.min(60,z-a):+S.set.unit;
    f.start.required=!!original || fromSlot;
    f.start.value=fromSlot?barTime(a):x?atOf(x,k)||'':'';
    if (lesson && !fromSlot && quick?.at) f.start.value=quick.at;
    else if (lesson && !fromSlot) {
      const first=gaps(suggestionEnd()).find(g=>g.z-g.a>=lesson.minutes);
      if (first) {
        const rounded=Math.ceil(first.a/5)*5;
        f.start.value=barTime(rounded+lesson.minutes<=first.z?rounded:first.a);
      }
    }
    if (sentence) {f.first.value=x?thenOf(x):notes.first; f.trigger.value=x?x.when||'':notes.trigger;}
    showGaps(); showPlan();
    box.scrollTop=0;
  }
  box.querySelector('[data-parts]').onclick=()=>{
    if (!fresh()) return box.close();
    portionEditor({x,host:box,start:k,title:f.title.value,dl:f.deadline.value,minutes:+f.minutes.value!==+S.set.unit?+f.minutes.value:0,
      then:f.first?.value,when:f.trigger?.value});
  };
  for (const b of box.querySelectorAll('[data-kind]')) b.onclick=()=>{
    if (studying===(b.dataset.kind==='study')) return;
    studying=!studying;
    selectTask();
    if (studying) f.lesson.focus({preventScroll:true});
  };
  if (f.lesson) f.lesson.onchange=selectTask;
  if (f.task) f.task.onchange=selectTask;
  f.title.oninput=()=>{draft=f.title.value;};
  f.deadline.oninput=()=>{if (!x) deadline=f.deadline.value; if (lesson) showGaps();};
  f.minutes.oninput=showGaps;
  f.start.oninput=()=>{showGaps(); showPlan();};
  if (sentence) {
    f.first.oninput=f.trigger.oninput=e=>{if (!x) notes[e.target.name]=e.target.value; showPlan();};
    f.first.onchange=()=>showPlan(true);
  }
  picker.onclick=e=>{
    const b=e.target.closest('[data-at]'); if (!b) return;
    f.start.value=b.dataset.at; showGaps(); showPlan();
  };
  if (manage) gridManageTask(box,original,k,fresh);
  if (original) {
    box.querySelector('[data-release]').hidden=!scheduled;
    box.querySelector('[data-more]').onclick=()=>{box.close(); if (fresh()) taskOpen(original.id);};
    box.querySelector('[data-release]').onclick=()=>{
      if (!fresh()) return box.close();
      delete x.win; delete x.at;
      if (S.days[k]?.bookings) S.days[k].bookings=S.days[k].bookings.filter(b=>b.id!==x.id);
      box.close(); save(); render(); toast('Die Aufgabe bleibt in deiner Liste.');
    };
  }
  form.onsubmit=e=>{
    e.preventDefault();
    if (!fresh()) return box.close();
    const m=+f.minutes.value, start=f.start.value?rel(tMin(f.start.value)):null;
    if (studying && !x && !lesson) return;
    const title=f.title.value.trim();
    if (!x && !title) {error.textContent='Gib der Aufgabe einen Namen.';f.title.focus();return;}
    const slot=start==null?null:gaps(workLimit()).find(g=>g.a<=start && start+m<=g.z);
    if (!slot && (start!=null || f.start.required)) {
      showGaps(); error.textContent='Dieser Zeitraum ist nicht frei. Wähle eine passende Zeit.'; return;
    }
    const dl=okDay(f.deadline.value)?f.deadline.value:'';
    if (lesson?.from!==undefined && !lpMove(lesson.p,lesson.u,lesson.a,k)) {
      error.textContent='Die Lernzeit passt nicht mehr auf diesen Tag. Prüfe den Lernplan.'; return;
    }
    const task=x || planTask({title,dur:m,plan:k,dl,proj:lesson?.p.title});
    if (lesson) task.study={plan:lesson.p.id,item:lesson.a.id};
    if (x) x.dl=dl;
    if (slot) {
      const d=day(k), at=atStd(barTime(start),slot.w);
      if (!task.portions) task.dur=Math.min(600,spent+m);
      task.win=slot.w.i; task.at=at;
      d.bookings=(d.bookings||[]).filter(b=>b.id!==task.id);
      d.bookings.push({id:task.id,dur:portionDuration(task),pad,measured:spent,parts:[{at,w:task.win,m}]});
    }
    // Nur ein neuer oder geänderter Plan wird übernommen und einmal eingeprägt.
    const first=sentence?f.first.value.trim():'', trigger=sentence?f.trigger.value.trim():'';
    const planned=sentence && (first!==thenOf(task) || trigger!==(task.when||'').trim());
    if (planned) {planSet(task,trigger,first); delete task.wr;}
    box.close(); save(); render();
    const msg=slot?'Eingeplant '+(k===base?'für ':dayWord(k)+' um ')+gridRange(start,start+m)+' Uhr.':'Aufgabe ohne feste Uhrzeit gespeichert.';
    if (!planned || !wrAsk(task,msg)) toast(msg);
  };
  selectTask();
}
