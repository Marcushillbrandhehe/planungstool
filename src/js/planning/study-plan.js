// Lernaufgaben haben einen Tag, aber keine erfundene Dauer oder Startzeit.
// Nur ein selbst überprüfter Abruf liefert eine Bewertung. Bearbeitung und
// Ergebnis bleiben auch bei nachträglicher Bewertung voneinander unabhängig.
const lpGrades = {solo:'Ohne Hilfe richtig', help:'Mit Hilfe', wrong:'Falsch'};
// Woran ein Fehler lag. Daraus ergeben sich der nächste Versuch und das Muster im Protokoll.
const lpCauseNames = {gap:'Nicht gewusst', mixup:'Verwechselt', method:'Falsches Verfahren', slip:'Verrechnet'};
const lpCauseList = type => type==='mc' ? ['gap','mixup','slip'] : ['gap','mixup','method','slip'];
const lpCauseName = (cause,type) => cause==='slip' && type==='mc' ? 'Frage falsch gelesen' : lpCauseNames[cause] || '';
const lpPercent = n => Number.isInteger(n) && n>=0 && n<=100;
const lpValidDay = k => typeof k==='string' && okDay(k);
const lpText = (s,n) => typeof s==='string' ? s.trim().slice(0,n) : '';
const lpId = id => typeof id==='string' && /^[a-z0-9]{1,24}$/.test(id);
// Leere Angaben übernehmen die Standardzeiten aus dem gemeinsamen Zeitbudget.
const lpTimeKeys=['lecture','tutorial','test','mock'];
function lpUnitTimes(values) {
  const times={};
  for (const key of lpTimeKeys) {
    const n=values?.[key];
    if (Number.isInteger(n) && n>=5 && n<=600) times[key]=n;
  }
  return times;
}
// Probeklausuren bilden eine eigene Einheit mit dem Kürzel P1. Sie zählen nicht
// als Stoff, deshalb laufen alle Auswertungen zum Lernstand über lpTopics.
const lpMock=u=>u.code[0]==='P';
const lpTopics=p=>p.units.filter(u=>!lpMock(u));
const lpMocks=p=>p.units.find(lpMock)?.items.length||0;
// Art der Klausur. Danach richten sich Anleitungen, Anki-Zeit und bei gemischten
// Klausuren die Aufteilung der Selbsttests auf Wissen und Anwendung.
const lpTypes={mc:'Multiple Choice',math:'Mathematisch',mixed:'Gemischt'};
function lpProfile(x) {
  const type=typeof x?.type==='string' && Object.hasOwn(lpTypes,x.type)?x.type:'';
  if (!type) return {};
  const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  return {type,...(type==='mixed'?{share:int(x.share,10,90)?x.share:50}:{}),
    ...(type!=='math'&&int(x.anki,5,120)?{anki:x.anki}:{})};
}
// Leistungspunkte der Klausur, halbe Punkte sind möglich. Ohne Angabe zählt die Standardzeit.
const lpEcts=n=>Number.isFinite(n) && n>=.5 && n<=60 && Number.isInteger(n*2) ? n : 0;
const lpSameProfile=(x,y)=>JSON.stringify(lpProfile(x))===JSON.stringify(lpProfile(y));
const lpFocusNames={know:'Wissen',apply:'Anwendung'};
const lpRegular=u=>u.items.filter(a=>a.kind==='test' && !a.extra && !a.retry);
// Wissen und Anwendung wechseln sich ab, ein dritter Test folgt den Punkten.
// Bearbeitete Tests behalten, was sie geprüft haben.
function lpSetFocus(p) {
  const main=p.share>=50?'apply':'know';
  for (const u of lpTopics(p)) {
    const tests=lpRegular(u);
    for (const a of u.items) if (!a.done && p.type!=='mixed') delete a.focus;
    if (p.type==='mixed') tests.forEach((a,i)=>{ if (!a.done) a.focus=tests.length===1||i>1?main:i?'apply':'know'; });
  }
  return p;
}
// Wann die Vorlesungen und Tutorien stattfinden. Ohne Angabe gilt der Stoff als vorhanden.
function lpTerms(values) {
  const terms={};
  for (const key of ['v','t']) {
    const x=values?.[key];
    if (!x || !lpValidDay(x.start)) continue;
    terms[key]={start:x.start,every:x.every===2?2:1,day:Number.isInteger(x.day)&&x.day>=0&&x.day<=6?x.day:null};
  }
  return terms;
}
const lpWeekday=k=>(new Date(k+'T12:00:00Z').getUTCDay()+6)%7;
function lpTermDays(term,n) {
  if (!term) return [];
  const second=term.day==null?0:(term.day-lpWeekday(term.start)+7)%7, out=[];
  for (let k=term.start;out.length<n;k=addD(k,7*term.every)) {
    out.push(k);
    if (second && out.length<n) out.push(addD(k,second));
  }
  return out;
}
// Geplant wird ab dem Tag nach dem Termin. Vor der Klausur bleibt immer ein Tag übrig.
const lpHeld=(exam,u)=>!u.from?'':u.from<addD(exam,-2)?u.from:addD(exam,-2);
// Lernfreie Wochentage gelten nur für die automatische Verteilung.
const lpRest=(k,week=S.studyBudget?.week)=>Array.isArray(week) && week[lpWeekday(k)]===0;
function normStudy(o) {
  const plans = [];
  for (const p of Array.isArray(o.studyPlans) ? o.studyPlans : []) {
    if (!p || !lpId(p.id) || plans.some(other=>other.id===p.id) || !lpValidDay(p.exam) || !Array.isArray(p.units)) continue;
    const units=[], archived=[], ids=new Set();
    const stored=Array.isArray(p.archived)?p.archived:[];
    for (const [index,u] of p.units.concat(stored).entries()) {
      if (!u || typeof u.code!=='string' || !/^(?:[VT][1-9]\d{0,2}|P1)$/.test(u.code) || ids.has(u.code) || !Array.isArray(u.items)) continue;
      const items=[], kinds=lpMock(u)?['mock']:null;
      for (const a of u.items) {
        if (!a || !lpId(a.id) || ids.has(a.id) || !(kinds || (items.length ? ['test','review'] : ['learn'])).includes(a.kind)) continue;
        const day=lpValidDay(a.day) && a.day<p.exam ? a.day : '';
        const done=lpValidDay(a.done) && a.done<p.exam ? a.done : '';
        const result=done && a.kind==='test' && typeof a.result==='string' && Object.hasOwn(lpGrades,a.result) ? a.result : '';
        const note=result && result!=='solo' ? lpText(a.note,400) : '';
        const item={id:a.id,kind:a.kind,day,done,result,note,extra:!!a.extra};
        if (lpValidDay(a.anchor) && a.anchor<p.exam) item.anchor=a.anchor;
        if (a.pinned===true && day) item.pinned=true;
        if (a.retry===true && a.kind==='test') item.retry=true;
        if (a.kind==='test' && Object.hasOwn(lpFocusNames,String(a.focus))) item.focus=a.focus;
        if (result && result!=='solo' && Object.hasOwn(lpCauseNames,String(a.cause))) item.cause=a.cause;
        if (done && a.kind==='mock' && Array.isArray(a.weak)) {
          item.weak=[...new Set(a.weak.filter(c=>typeof c==='string' && /^[VT][1-9]\d{0,2}$/.test(c)))];
          if (lpPercent(a.score)) item.score=a.score;
          if (lpPercent(a.parts?.know) && lpPercent(a.parts?.apply)) item.parts={know:a.parts.know,apply:a.parts.apply};
        }
        items.push(item);
        ids.add(a.id);
      }
      if (!items.length) continue;
      ids.add(u.code);
      const target=index<p.units.length?units:archived;
      const unit={code:u.code,name:lpText(u.name,70),question:lpText(u.question,240),items};
      if (lpValidDay(u.from) && !lpMock(u)) unit.from=u.from;
      target.push(unit);
    }
    const reserve=Array.isArray(p.reserve) ? [...new Set(p.reserve.filter(k=>lpValidDay(k)&&k<p.exam))].sort() : [];
    // Zum Lernen freigegebene Puffertage, damit sie sich wieder freihalten lassen.
    const freed=Array.isArray(p.freed) ? [...new Set(p.freed.filter(k=>lpValidDay(k)&&k<p.exam&&!reserve.includes(k)))].sort() : [];
    if (units.some(u=>!lpMock(u))) plans.push({id:p.id,title:lpText(p.title,70)||'Klausur',exam:p.exam,units,archived,reserve,
      ...(freed.length?{freed}:{}),...(p.spaced===true?{spaced:true}:{}),...lpProfile(p),...(lpEcts(p.ects)?{ects:p.ects}:{}),buffer:!!p.buffer,times:lpUnitTimes(p.times),terms:lpTerms(p.terms)});
  }
  o.studyPlans=plans;
  const moved=Array.isArray(o.studyMoved)?o.studyMoved.filter(m=>m && lpId(m.item) && lpValidDay(m.from)).slice(0,600):[];
  if (moved.length) o.studyMoved=moved.map(({item,from})=>({item,from})); else delete o.studyMoved;
}
const lpPlans = () => S.studyPlans || [];
const lpTask = (kind,day,extra=false) => ({id:uid(),kind,day,done:'',result:'',note:'',extra});
const lpLast = (u,before=u.items.length) => u.items.slice(0,before).findLast(a=>a.result);
const lpGrade = u => lpLast(u)?.result || '';
const lpName = u => lpMock(u) ? 'Probeklausur' : u.name || (u.code[0]==='T'?'Tutorium ':'Vorlesung ')+u.code.slice(1);
function lpPhase(u,a) {
  if (a.kind==='learn') return 'Erarbeiten';
  if (a.kind==='review') return 'Vertiefen';
  if (a.kind==='mock') return 'Probeklausur'+(u.items.length>1?' '+(u.items.indexOf(a)+1):'');
  if (a.retry) return 'Wiederholungstest';
  return 'Selbsttest '+u.items.slice(0,u.items.indexOf(a)+1).filter(t=>t.kind==='test' && !t.retry).length+(a.focus?' ('+lpFocusNames[a.focus]+')':'');
}
const lpTitle=(p,u,a)=>p.title+' · '+(lpMock(u)?'':lpName(u)+' · ')+lpPhase(u,a);
function lpRows(p) {
  return p.units.flatMap(u=>u.items.map(a=>({u,a})));
}
function lpOrder(x,y) {
  const priority=({u,a})=>a.done ? 5 : a.kind==='mock' ? 3 : a.kind!=='test' ? 4 : ({wrong:0,help:1}[lpGrade(u)]??2);
  return priority(x)-priority(y);
}
function lpStats(p) {
  const rows=lpRows(p), topics=lpTopics(p), graded=topics.map(lpGrade).filter(Boolean);
  return {total:rows.length,done:rows.filter(r=>r.a.done).length,graded:graded.length,
    solo:graded.filter(g=>g==='solo').length,untested:topics.length-graded.length,
    pending:rows.filter(r=>r.a.done && r.a.kind==='test' && !r.a.result).length,
    missing:rows.filter(r=>!r.a.day && !r.a.done).length};
}
function lpLog(p) {
  return p.units.flatMap(u=>{
    const issues=u.items.filter(a=>a.result && a.result!=='solo');
    if (!issues.length) return [];
    return [{u,issues,solved:lpGrade(u)==='solo',next:u.items.find(a=>!a.done&&a.kind==='test')?.day}];
  }).sort((a,b)=>a.solved-b.solved || lpOrder({u:a.u,a:{kind:'test'}},{u:b.u,a:{kind:'test'}}));
}
// Nur Tage mit freier Zeit im bestehenden Raster, inklusive sichtbarer
// Serientermine und eingetragener Aufgaben. Keine Vorschläge im Schlaf.
function lpAvailable(k) {
  return !calOff(k) && gridGaps(dayPlan(k),0,0,k,suggestionEnd()).length>0;
}
function lpDays(exam) {
  const days=[];
  for (let k=today(),i=0;k<exam && i<730;i++,k=addD(k,1)) if (!lpRest(k) && lpAvailable(k)) days.push(k);
  return days;
}
// Die Reserve gilt nur für diesen Plan. Sie blockiert keinen Kalendertermin.
function lpSplit(free,buffer) {
  const days=[], reserve=[];
  free.forEach((k,i)=> (buffer && (i+1)%7===0 ? reserve : days).push(k));
  return {days,reserve};
}
// Nach einer Freigabe bleiben genau die übrigen Puffertage frei, auch beim Neuverteilen.
function lpHold(p,free) {
  if (!p.freed?.length) return lpSplit(free,p.buffer);
  return {days:free.filter(k=>!p.reserve.includes(k)),reserve:free.filter(k=>p.reserve.includes(k))};
}
function lpRelease(p,days) {
  const used=p.reserve.filter(k=>days.includes(k));
  if (!used.length) return;
  p.reserve=p.reserve.filter(k=>!used.includes(k));
  p.freed=[...new Set([...(p.freed||[]),...used])].sort();
}
function lpKeep(p) {
  p.reserve=[...new Set([...p.reserve,...(p.freed||[])])].sort();
  delete p.freed;
}
function lpSlots(i,n,d) {
  if (d<3) return d===2?[0,1]:d===1?[0]:[];
  const span=Math.min(n,d-2,Math.floor(2*d/3));
  const tail=Math.min(n,d-2,Math.ceil(d/3));
  const first=Math.floor(i*span/n);
  const last=Math.max(first+2,d-tail+Math.floor(i*tail/n));
  return [first,Math.floor((first+last)/2),last];
}
// Der erste Selbsttest folgt nach zwei bis vier Tagen, danach wachsen die Abstände.
// Ein dritter kommt dazu, wenn zwischen den beiden anderen genug Zeit liegt.
const lpFirstGap=3, lpThirdGap=9;
const lpSpan=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
function lpSteps(days,first,last,count,learn=true) {
  const out=[first];
  for (let j=1;j<count;j++) {
    const left=count-1-j, from=days[out[j-1]], gap=j===1&&learn?0:Math.round(lpSpan(from,days[last])/3);
    const due=days.findIndex(k=>k>=addD(from,Math.max(lpFirstGap,gap)));
    out.push(left ? Math.min(last-left,Math.max(out[j-1]+1,due<0?last:due)) : last);
  }
  return out;
}
function lpContacts(days,first,last,tests) {
  const count=Math.max(1,Math.min(last-first+1,3));
  const steps=lpSteps(days,first,last,count);
  return tests>2 && last-first>2 && lpSpan(days[steps[1]],days[last])>=lpThirdGap ? lpSteps(days,first,last,4) : steps;
}
// Bestehenden Einheiten einen dritten Selbsttest geben, wenn die Klausur noch weit genug weg ist.
function lpAddThird(p) {
  const copy=structuredClone(p), t=today();
  let added=0;
  for (const u of lpTopics(copy)) {
    const tests=lpRegular(u), last=u.items.findLast(a=>a.done)?.done||t;
    if (tests.length!==2 || tests.at(-1).done || lpSpan(last>t?last:t,p.exam)<lpFirstGap+lpThirdGap+2) continue;
    u.items.push(lpTask('test',''));
    added++;
  }
  return {plan:lpSetFocus(copy),added};
}
// Einen Termin abwarten, dann Erarbeiten und Tests auf die übrigen Tage verteilen.
function lpPlace(i,n,days,held,tests=2) {
  const slots=lpSlots(i,n,days.length), start=held?days.findIndex(k=>k>held):0;
  if (start<0 || !slots.length) return [''];
  const first=Math.max(slots[0],start), last=Math.min(days.length-1,Math.max(slots.at(-1),held?first+2:0));
  return lpContacts(days,first,last,tests).map(s=>days[s]);
}
// Die letzte Probeklausur lässt zwei Lerntage für die Schwachstellen übrig.
function lpMockDays(n,days) {
  const count=Math.min(n,days.length);
  return Array.from({length:n},(_,m)=>m>=count?'':
    days[Math.min(days.length-count+m,Math.max(m,days.length-3-4*(count-1-m)))]);
}
function lpBuild(title,exam,v,t,free,buffer,times,{terms,mocks=0,mockDays,profile,ects,tests=2}={}) {
  const {days,reserve}=lpSplit(free,buffer && t>0);
  if (!days.length || !Number.isInteger(v) || !Number.isInteger(t) || v<0 || t<0 || v+t<1 || v+t>200) return null;
  let vi=0,ti=0,from='';
  terms=lpTerms(terms);
  const n=v+t, held={V:lpTermDays(terms.v,v),T:lpTermDays(terms.t,t)};
  let units=Array.from({length:n},(_,i)=>{
    const code=Math.floor((i+1)*t/n)>ti?'T'+(++ti):'V'+(++vi);
    const own=held[code[0]][code.slice(1)-1]||'';
    // Ohne eigene Termine folgt ein Tutorium der Vorlesung davor.
    if (code[0]==='V') from=own;
    const u={code,name:'',question:'',items:[]}, k=own||from;
    if (k) u.from=k;
    return u;
  });
  if (units.every(u=>u.from)) units=units.sort((a,b)=>a.from.localeCompare(b.from));
  units.forEach((u,i)=>{
    u.items=lpPlace(i,n,days,lpHeld(exam,u),tests).map((k,j)=>lpTask(j?'test':'learn',k));
  });
  units=lpMockUnit(units,mocks,days,exam,mockDays);
  return lpSetFocus({id:uid(),title:lpText(title,70)||'Klausur',exam,units,reserve,spaced:true,...lpProfile(profile),...(lpEcts(ects)?{ects}:{}),
    buffer:!!(buffer&&t),times:lpUnitTimes(times),terms});
}
// Änderungen an Umfang, Prüfungstag oder Puffer erzeugen eine neue Grundverteilung.
// Auch beim Verkleinern bleibt jede Einheit mit ihrer Kennung im Plan erhalten.
function lpCounts(p) {
  const t=p.units.filter(u=>u.code.startsWith('T')).length;
  return {v:lpTopics(p).length-t,t};
}
const lpSameTerms=(p,terms)=>JSON.stringify(lpTerms(p.terms))===JSON.stringify(lpTerms(terms));
function lpSameScope(p,exam,v,t,buffer,terms=p.terms) {
  const counts=lpCounts(p);
  return exam===p.exam && v===counts.v && t===counts.t && buffer===!!p.buffer && lpSameTerms(p,terms);
}
const lpMockOpen=p=>(p.units.find(lpMock)?.items||[]).filter(a=>!a.done);
// Selbst gewählte Tage der offenen Probeklausuren. Leer heißt, PlayDo schlägt einen Tag vor.
const lpMockPicks=p=>lpMockOpen(p).map(a=>a.pinned && a.day>=today() ? a.day : '');
// Geschriebene Probeklausuren bleiben, nur offene kommen dazu oder fallen weg.
// Gewählte Tage gelten fest, die übrigen Vorschläge weichen ihnen aus.
function lpMockUnit(units,n,days,exam,picks) {
  const old=units.find(lpMock), done=old?old.items.filter(a=>a.done):[];
  const from=done.at(-1)?.done||'', need=Math.max(0,n-done.length), used=new Set();
  const open=(old?old.items.filter(a=>!a.done):[]).slice(0,need).map(a=>({...a}));
  while (open.length<need) open.push(lpTask('mock',''));
  const fits=k=>lpValidDay(k) && k>=today() && k>from && k<exam && !used.has(k);
  open.forEach((a,j)=>{
    const own=a.pinned?a.day:'', k=picks?picks[j]||'':own;
    if (k!==own || !fits(k)) { delete a.pinned; if (own) a.day=''; }
    if (!fits(k)) return;
    a.day=k; a.pinned=true; delete a.anchor; used.add(k);
  });
  for (const a of open) if (!a.pinned && a.day) { if (fits(a.day)) used.add(a.day); else a.day=''; }
  // Jeder vergebene Tag ersetzt den Vorschlag, der ihm am nächsten liegt.
  const free=days.filter(k=>k>from), ideal=lpMockDays(need,free).filter(Boolean);
  for (const k of used) if (ideal.length) ideal.splice(ideal.reduce((m,x,i)=>Math.abs(lpSpan(x,k))<Math.abs(lpSpan(ideal[m],k))?i:m,0),1);
  for (const a of open) if (!a.day) {
    delete a.anchor;
    a.day=ideal.shift()||free.findLast(k=>!used.has(k) && !ideal.includes(k))||'';
    if (a.day) used.add(a.day);
  }
  open.sort((x,y)=>(x.day||'9999').localeCompare(y.day||'9999'));
  const items=[...done,...open];
  return units.filter(u=>!lpMock(u)).concat(items.length?[{code:'P1',name:'',question:'',items}]:[]);
}
function lpRevise(p,title,exam,v,t,free,buffer,times=p.times,{terms=p.terms,mocks=lpMocks(p),mockDays=lpMockPicks(p),profile=p,ects=p.ects,tests=2}={}) {
  title=lpText(title,70)||'Klausur';
  buffer=!!(buffer && t>0);
  if (lpSameScope(p,exam,v,t,buffer,terms)) {
    const next=lpUnitTimes(times), same=mocks===lpMocks(p) && mockDays.join()===lpMockPicks(p).join();
    if (same && lpSameProfile(p,profile) && lpEcts(ects)===lpEcts(p.ects) && lpTimeKeys.every(key=>next[key]===p.times?.[key])) return {...p,title};
    // Die Vorschau darf offene Aufgaben neu verteilen, aber keine manuellen Tage lösen.
    const units=structuredClone(p.units), {type,share,anki,ects:before,...rest}=p;
    return lpSetFocus({...rest,...lpProfile(profile),...(lpEcts(ects)?{ects}:{}),title,times:next,units:same?units:lpMockUnit(units,mocks,lpHold(p,free).days,exam,mockDays)});
  }
  if (!lpValidDay(exam) || exam<=today() || exam>addD(today(),730)) return null;
  const base=lpBuild(title,exam,v,t,free,buffer,times,{terms,profile,ects,tests});
  if (!base) return null;
  // Ein anderer Umfang bringt freigegebene Puffertage nicht zurück, eine andere Frist schon.
  if (p.freed?.length && base.buffer && p.buffer && exam===p.exam) { base.reserve=lpHold(p,free).reserve; base.freed=[...p.freed]; }
  const shifted=!lpSameTerms(p,terms), mock=p.units.filter(lpMock);
  const previous=new Map([...lpTopics(p),...(p.archived||[])].map(u=>[u.code,u]));
  const units=base.units.map(fresh=>{
    let old=previous.get(fresh.code);
    if (!old) return fresh;
    previous.delete(fresh.code);
    // Einzeln verlegte Termine gelten weiter, bis sich der Rhythmus ändert.
    if (shifted) { old={...old,from:fresh.from}; if (!fresh.from) delete old.from; }
    // Bei einer längeren Frist die im Kurzplan fehlenden Tests ergänzen.
    const count=old.items.filter(a=>!a.extra).length;
    return count<fresh.items.length ? {...old,items:old.items.concat(fresh.items.slice(count))} : old;
  });
  return lpSetFocus(lpReplan({...base,id:p.id,units:lpMockUnit(units.concat(mock),mocks,lpHold(base,free).days,exam,mockDays),archived:[...previous.values()]},free));
}
function lpLoad(p) {
  const load=new Map();
  for (const {a} of lpRows(p)) if (a.day && !a.done) load.set(a.day,(load.get(a.day)||0)+1);
  return {first:[...load.keys()].sort()[0],peak:Math.max(0,...load.values())};
}
function lpReserve(p) {
  const used=new Set(lpRows(p).flatMap(({a})=>[a.day,a.done]));
  return p.reserve.filter(k=>!used.has(k));
}
// Erst auf Wunsch ausführen. Erledigtes, Notizen und die Reihenfolge jeder
// Einheit bleiben erhalten. Nicht unterzubringende Kontakte bleiben sichtbar.
function lpReplan(p,free) {
  const copy=structuredClone(p);
  const {days,reserve}=lpHold(p,free);
  copy.reserve=reserve;
  const active=lpTopics(copy).filter(u=>u.items.some(a=>!a.done));
  // Selbst gewählte Tage der Probeklausuren bleiben, nur die Vorschläge wandern mit.
  for (const a of lpMockOpen(copy)) if (!a.pinned || a.day<today()) { delete a.pinned; a.day=''; }
  copy.units=lpMockUnit(copy.units,lpMocks(copy),days,copy.exam);
  active.forEach((u,i)=>{
    const remaining=u.items.filter(a=>!a.done);
    let last=u.items.findLast(a=>a.done)?.done || '';
    // Eine fällige Wiederholung bleibt nah am Fehler und wandert nicht ans Ende.
    if (remaining[0].retry) {
      const a=remaining.shift();
      delete a.anchor; delete a.pinned;
      a.day=days.find(k=>k>last && k>=a.day) || days.findLast(k=>k>last) || '';
      last=a.day||last;
      if (!remaining.length) return;
    }
    const held=remaining[0].kind==='learn'?lpHeld(copy.exam,u):'';
    if (held>last) last=held;
    const usable=days.filter(k=>k>last), skip=days.length-usable.length;
    const slots=held&&usable.length ? lpSlots(i,active.length,days.length).map(s=>Math.max(0,s-skip)) :
      lpSlots(i,active.length,usable.length);
    const count=Math.min(remaining.length,usable.length);
    remaining.forEach(a=>{ delete a.anchor; delete a.pinned; a.day=''; });
    if (!count) return;
    const learn=remaining[0].kind==='learn', max=usable.length-count;
    let start=Math.min(slots[0],max);
    if (!learn) {
      // Nach dem letzten Kontakt den Abstand vergrößern. Überfälliges auf die nächste Woche verteilen.
      const done=u.items.filter(a=>a.done).map(a=>a.done), gap=done.length>1?2*lpSpan(done.at(-2),done.at(-1)):0;
      const due=usable.findIndex(k=>k>=addD(last,Math.max(lpFirstGap,gap)));
      start=due>0 ? count===1 && gap ? Math.max(Math.min(due,max),slots.at(-1)) : Math.min(due,max) : due<0 ? max : Math.min(start,6);
    }
    const end=Math.max(start+count-1,slots.at(-1));
    lpSteps(usable,start,end,count,learn).forEach((s,j)=>{ remaining[j].day=usable[s]; });
  });
  copy.spaced=true;
  return copy;
}
function lpCanFinish(p,u,a,k) {
  if (a.done || !a.day || a.day>k || k>=p.exam) return false;
  return u.items.slice(0,u.items.indexOf(a)).every(x=>x.done && x.done<k);
}
function lpFinish(p,u,a,k,result='',note='',cause='') {
  if (!lpCanFinish(p,u,a,k) && !(a.done && a.kind==='test' && !a.result && result)) return false;
  if (result && (a.kind!=='test' || !Object.hasOwn(lpGrades,result))) return false;
  a.done=a.done||k;
  a.result=result;
  a.note=result && result!=='solo'?lpText(note,400):'';
  if (result && result!=='solo' && Object.hasOwn(lpCauseNames,cause)) a.cause=cause;
  if (result && result!=='solo' && !u.items.slice(u.items.indexOf(a)+1).some(x=>x.done)) lpRetry(p,u,result,k,a.focus);
  return true;
}
// Nach einem Fehler folgt der nächste Test nach wenigen Tagen, so lange, bis die
// Antwort ohne Hilfe gelingt. Die übrigen Selbsttests behalten ihren Platz.
const lpRetryGap={wrong:2,help:4,mock:2};
function lpRetry(p,u,reason,k,focus) {
  const end=addD(p.exam,-1);
  if (lpMock(u) || k>=end) return null;
  const due=addD(k,lpRetryGap[reason]), day=due<end?due:end;
  // Ein Anwendungstest ersetzt keinen verpatzten Wissenstest und umgekehrt.
  const fits=a=>a.kind==='test' && (!focus || !a.focus || a.focus===focus);
  let i=u.items.findLastIndex(a=>a.done)+1;
  if (!i) return null;
  for (;u.items[i]?.day && u.items[i].day<=day;i++) if (fits(u.items[i])) return u.items[i];
  if (u.items[i] && fits(u.items[i]) && !u.items[i].day) { u.items[i].day=day; return u.items[i]; }
  const a={...lpTask('test',day,true),retry:true};
  if (focus) a.focus=focus;
  u.items.splice(i,0,a);
  return a;
}
// Eine Probeklausur hat keine Note je Einheit. Sie zeigt, wo noch Lücken sind.
// Bei gemischten Klausuren zählen Wissen und Anwendung getrennt: „V1:know“.
function lpFinishMock(p,u,a,k,score=null,weak=null) {
  if (!a.done && !lpCanFinish(p,u,a,k)) return false;
  if (a.done && a.weak) return false;
  a.done=a.done||k;
  if (!weak) return true;
  const gaps=new Map(lpTopics(p).map(x=>[x,weak.filter(w=>w===x.code||w.startsWith(x.code+':')).map(w=>w.split(':')[1])]).filter(([,g])=>g.length));
  a.weak=[...gaps.keys()].map(x=>x.code);
  const {know,apply}=score||{};
  if (lpPercent(know) && lpPercent(apply)) {
    a.parts={know,apply};
    score=Math.round((know*(100-p.share)+apply*p.share)/100);
  }
  if (lpPercent(score)) a.score=score;
  for (const [x,g] of gaps) lpRetry(p,x,'mock',k,g.length===1 && Object.hasOwn(lpFocusNames,String(g[0]))?g[0]:undefined);
  return true;
}
// Schwach ist, was zuletzt nicht allein gelang oder in der Probeklausur Fehler brachte.
function lpWeak(p) {
  const mock=p.units.find(lpMock)?.items.findLast(a=>a.weak);
  return lpTopics(p).filter(u=>{
    const last=lpLast(u);
    return last && last.result!=='solo' || mock?.weak.includes(u.code) && !(last?.done>mock.done);
  }).map(u=>({u,next:u.items.find(a=>!a.done && a.kind==='test')}));
}
function lpFitsDay(p,u,a,k) {
  if (!lpValidDay(k) || k<today() || k>=p.exam || a.done) return false;
  const i=u.items.indexOf(a), prev=u.items[i-1], next=u.items[i+1];
  if (a.kind==='learn' && u.from && k<u.from) return false;
  return i>=0 && (!prev || (!!(prev.done||prev.day) && (prev.done||prev.day)<k))
    && (!next?.day || next.day>k);
}
// Eine spätere Aufgabe schon heute beginnen. Freie Zeit im Raster ist dafür nicht nötig.
const lpEarly=(p,u,a,t=today())=>!!a.day && a.day>t && lpFitsDay(p,u,a,t)
  && u.items.slice(0,u.items.indexOf(a)).every(x=>x.done && x.done<t);
function lpPullForward(p,u,a) {
  if (!lpEarly(p,u,a)) return false;
  a.day=today();
  a.pinned=true;
  delete a.anchor;
  return true;
}
function lpMove(p,u,a,k) {
  if (!lpFitsDay(p,u,a,k) || !lpAvailable(k)) return false;
  a.day=k;
  a.pinned=true;
  delete a.anchor;
  return true;
}
function lpExtraDays(p,u,free) {
  if (lpMock(u)) return [];
  const last=u.items.findLast(a=>a.done)?.done || u.items[0].day;
  return last ? free.filter(k=>k>last && k<p.exam && !u.items.some(a=>a.day===k)) : [];
}
function lpAdd(p,u,kind,k) {
  if (!['test','review'].includes(kind) || !lpValidDay(k) || k<today() || !lpExtraDays(p,u,[k]).length || !lpAvailable(k)) return false;
  const i=u.items.findIndex(a=>!a.done && (!a.day || a.day>k));
  u.items.splice(i<0?u.items.length:i,0,{...lpTask(kind,k,true),pinned:true});
  return true;
}
function lpCauseHint(prev,type='') {
  if (!prev?.cause || prev.result==='solo') return '';
  return 'Letztes Mal '+{gap:'fehlte dir das Wissen. Rufe es zuerst ohne Unterlagen ab.',
    mixup:'hast du etwas verwechselt. Schreibe zuerst auf, woran du beides unterscheidest.',
    method:'war es das falsche Verfahren. Notiere zuerst, woran du das passende erkennst.',
    slip:type==='mc'?'hast du die Frage falsch gelesen. Markiere zuerst Verneinungen und Einschränkungen.':'hast du dich verrechnet. Prüfe diesmal jeden Schritt.'}[prev.cause]+' ';
}
function lpPrompt(u,a,p) {
  if (p?.type) return lpTypePrompt(p,u,a);
  const tutorial=u.code.startsWith('T');
  if (a.kind==='mock') return 'Bearbeite eine Altklausur oder Übungsklausur am Stück, ohne Unterlagen und mit der echten Zeitvorgabe. Markiere jede Antwort, bei der du unsicher bist. Werte sie danach aus.';
  if (a.kind==='review') return 'Geh den Lösungsweg Schritt für Schritt durch. Decke die Vorlage ab, erkläre den schwierigen Schritt und vergleiche ihn mit der Lösung.';
  if (a.kind==='learn') return tutorial ?
    'Vollziehe ein gelöstes Beispiel nach. Decke die Lösung ab und bearbeite eine ähnliche Aufgabe selbst. Vergleiche deinen Weg mit der Musterlösung.' :
    'Erarbeite den wichtigsten Zusammenhang. Schließe die Folien, erkläre ihn aus dem Gedächtnis und prüfe deine Erklärung am Skript.';
  const prev=lpLast(u,u.items.indexOf(a));
  const why=lpCauseHint(prev);
  if (prev?.result==='wrong') return why+'Löse dieselbe Aufgabe noch einmal ohne Vorlage. Kontrolliere beim Abgleich besonders den ersten Schritt, der zuletzt schiefging.';
  if (prev?.result==='help') return why+'Versuche zuerst den Schritt, bei dem du Hilfe brauchtest, aus dem Gedächtnis. Löse dann die ganze Aufgabe ohne Hinweise.';
  if (prev?.result==='solo') return tutorial ? 'Löse eine weitere Aufgabe desselben Typs ohne Vorlage.' : 'Begründe den Zusammenhang ohne Unterlagen an einem neuen Beispiel.';
  return tutorial ? 'Löse die Aufgabe selbstständig, ohne die Musterlösung anzusehen.' : 'Beantworte die Kernfrage aus dem Gedächtnis. Lass das Skript zunächst geschlossen.';
}
