// Lernaufgaben haben einen Tag, aber keine erfundene Dauer oder Startzeit.
// Nur ein selbst überprüfter Abruf liefert eine Bewertung. Bearbeitung und
// Ergebnis bleiben auch bei nachträglicher Bewertung voneinander unabhängig.
const lpGrades = {solo:'Ohne Hilfe richtig', help:'Mit Hilfe', wrong:'Falsch'};
const lpValidDay = k => typeof k==='string' && okDay(k);
const lpText = (s,n) => typeof s==='string' ? s.trim().slice(0,n) : '';
const lpId = id => typeof id==='string' && /^[a-z0-9]{1,24}$/.test(id);
// Leere Angaben übernehmen die Standardzeiten aus dem gemeinsamen Zeitbudget.
const lpTimeKeys=['lecture','tutorial','test'];
function lpUnitTimes(values) {
  const times={};
  for (const key of lpTimeKeys) {
    const n=values?.[key];
    if (Number.isInteger(n) && n>=5 && n<=600) times[key]=n;
  }
  return times;
}
function normStudy(o) {
  const plans = [];
  for (const p of Array.isArray(o.studyPlans) ? o.studyPlans : []) {
    if (!p || !lpId(p.id) || plans.some(other=>other.id===p.id) || !lpValidDay(p.exam) || !Array.isArray(p.units)) continue;
    const units=[], archived=[], ids=new Set();
    const stored=Array.isArray(p.archived)?p.archived:[];
    for (const [index,u] of p.units.concat(stored).entries()) {
      if (!u || typeof u.code!=='string' || !/^[VT][1-9]\d{0,2}$/.test(u.code) || ids.has(u.code) || !Array.isArray(u.items)) continue;
      const items=[];
      for (const a of u.items) {
        if (!a || !lpId(a.id) || ids.has(a.id) || !(items.length ? ['test','review'].includes(a.kind) : a.kind==='learn')) continue;
        const day=lpValidDay(a.day) && a.day<p.exam ? a.day : '';
        const done=lpValidDay(a.done) && a.done<p.exam ? a.done : '';
        const result=done && a.kind==='test' && typeof a.result==='string' && Object.hasOwn(lpGrades,a.result) ? a.result : '';
        const note=result && result!=='solo' ? lpText(a.note,400) : '';
        const item={id:a.id,kind:a.kind,day,done,result,note,extra:!!a.extra};
        if (lpValidDay(a.anchor) && a.anchor<p.exam) item.anchor=a.anchor;
        if (a.pinned===true && day) item.pinned=true;
        items.push(item);
        ids.add(a.id);
      }
      if (!items.length) continue;
      ids.add(u.code);
      const target=index<p.units.length?units:archived;
      target.push({code:u.code,name:lpText(u.name,70),question:lpText(u.question,240),items});
    }
    const reserve=Array.isArray(p.reserve) ? [...new Set(p.reserve.filter(k=>lpValidDay(k)&&k<p.exam))].sort() : [];
    if (units.length) plans.push({id:p.id,title:lpText(p.title,70)||'Klausur',exam:p.exam,units,archived,reserve,buffer:!!p.buffer,times:lpUnitTimes(p.times)});
  }
  o.studyPlans=plans;
}
const lpPlans = () => S.studyPlans || [];
const lpTask = (kind,day,extra=false) => ({id:uid(),kind,day,done:'',result:'',note:'',extra});
const lpLast = (u,before=u.items.length) => u.items.slice(0,before).findLast(a=>a.result);
const lpGrade = u => lpLast(u)?.result || '';
const lpName = u => u.name || (u.code[0]==='T'?'Tutorium ':'Vorlesung ')+u.code.slice(1);
function lpPhase(u,a) {
  if (a.kind==='learn') return 'Erarbeiten';
  if (a.kind==='review') return 'Vertiefen';
  return 'Selbsttest '+u.items.slice(0,u.items.indexOf(a)+1).filter(t=>t.kind==='test').length;
}
function lpRows(p) {
  return p.units.flatMap(u=>u.items.map(a=>({u,a})));
}
function lpOrder(x,y) {
  const priority=({u,a})=>a.done ? 5 : a.kind!=='test' ? 4 : ({wrong:0,help:1}[lpGrade(u)]??2);
  return priority(x)-priority(y);
}
function lpStats(p) {
  const rows=lpRows(p), graded=p.units.map(lpGrade).filter(Boolean);
  return {total:rows.length,done:rows.filter(r=>r.a.done).length,graded:graded.length,
    solo:graded.filter(g=>g==='solo').length,untested:p.units.length-graded.length,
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
  for (let k=today(),i=0;k<exam && i<730;i++,k=addD(k,1)) if (lpAvailable(k)) days.push(k);
  return days;
}
// Die Reserve gilt nur für diesen Plan. Sie blockiert keinen Kalendertermin.
function lpSplit(free,buffer) {
  const days=[], reserve=[];
  free.forEach((k,i)=> (buffer && (i+1)%7===0 ? reserve : days).push(k));
  return {days,reserve};
}
function lpSlots(i,n,d) {
  if (d<3) return d===2?[0,1]:d===1?[0]:[];
  const span=Math.min(n,d-2,Math.floor(2*d/3));
  const tail=Math.min(n,d-2,Math.ceil(d/3));
  const first=Math.floor(i*span/n);
  const last=Math.max(first+2,d-tail+Math.floor(i*tail/n));
  return [first,Math.floor((first+last)/2),last];
}
function lpBuild(title,exam,v,t,free,buffer,times) {
  const {days,reserve}=lpSplit(free,buffer && t>0);
  if (!days.length || !Number.isInteger(v) || !Number.isInteger(t) || v<0 || t<0 || v+t<1 || v+t>200) return null;
  let vi=0,ti=0;
  const n=v+t, units=[];
  for (let i=0;i<n;i++) {
    const code=Math.floor((i+1)*t/n)>ti?'T'+(++ti):'V'+(++vi);
    const items=lpSlots(i,n,days.length).map((idx,j)=>lpTask(j?'test':'learn',days[idx]));
    units.push({code,name:'',question:'',items});
  }
  return {id:uid(),title:lpText(title,70)||'Klausur',exam,units,reserve,buffer:!!(buffer&&t),times:lpUnitTimes(times)};
}
// Änderungen an Umfang, Prüfungstag oder Puffer erzeugen eine neue Grundverteilung.
// Auch beim Verkleinern bleibt jede Einheit mit ihrer Kennung im Plan erhalten.
function lpCounts(p) {
  const t=p.units.filter(u=>u.code.startsWith('T')).length;
  return {v:p.units.length-t,t};
}
function lpSameScope(p,exam,v,t,buffer) {
  const counts=lpCounts(p);
  return exam===p.exam && v===counts.v && t===counts.t && buffer===p.buffer;
}
function lpRevise(p,title,exam,v,t,free,buffer,times=p.times) {
  title=lpText(title,70)||'Klausur';
  buffer=!!(buffer && t>0);
  if (lpSameScope(p,exam,v,t,buffer)) {
    const next=lpUnitTimes(times);
    if (lpTimeKeys.every(key=>next[key]===p.times?.[key])) return {...p,title};
    // Die Vorschau darf offene Aufgaben neu verteilen, aber keine manuellen Tage lösen.
    return {...p,title,times:next,units:structuredClone(p.units)};
  }
  if (!lpValidDay(exam) || exam<=today() || exam>addD(today(),730)) return null;
  const base=lpBuild(title,exam,v,t,free,buffer,times);
  if (!base) return null;
  const previous=new Map([...p.units,...(p.archived||[])].map(u=>[u.code,u]));
  const units=base.units.map(fresh=>{
    const old=previous.get(fresh.code);
    if (!old) return fresh;
    previous.delete(fresh.code);
    // Bei einer längeren Frist die im Kurzplan fehlenden Tests ergänzen.
    const count=old.items.filter(a=>!a.extra).length;
    return count<fresh.items.length ? {...old,items:old.items.concat(fresh.items.slice(count))} : old;
  });
  return lpReplan({...base,id:p.id,units,archived:[...previous.values()]},free);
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
  const {days,reserve}=lpSplit(free,p.buffer);
  copy.reserve=reserve;
  const active=copy.units.filter(u=>u.items.some(a=>!a.done));
  active.forEach((u,i)=>{
    const remaining=u.items.filter(a=>!a.done);
    const last=u.items.findLast(a=>a.done)?.done || '';
    const usable=days.filter(k=>k>last);
    const slots=lpSlots(i,active.length,usable.length);
    const count=Math.min(remaining.length,usable.length);
    remaining.forEach((a,j)=>{
      delete a.anchor;
      delete a.pinned;
      if (j>=count) { a.day=''; return; }
      // Bei einem Resttest früh verteilen, bei zwei Kontakten Abstand lassen.
      const start=Math.min(slots[0],usable.length-count);
      const end=Math.max(start+count-1,slots.at(-1));
      const idx=count===1 ? Math.floor(i*Math.min(active.length,usable.length)/active.length)
        : Math.floor(start+j*(end-start)/(count-1));
      a.day=usable[idx];
    });
  });
  return copy;
}
function lpCanFinish(p,u,a,k) {
  if (a.done || !a.day || a.day>k || k>=p.exam) return false;
  return u.items.slice(0,u.items.indexOf(a)).every(x=>x.done && x.done<k);
}
function lpFinish(p,u,a,k,result='',note='') {
  if (!lpCanFinish(p,u,a,k) && !(a.done && a.kind==='test' && !a.result && result)) return false;
  if (result && (a.kind!=='test' || !Object.hasOwn(lpGrades,result))) return false;
  a.done=a.done||k;
  a.result=result;
  a.note=result && result!=='solo'?lpText(note,400):'';
  return true;
}
function lpFitsDay(p,u,a,k) {
  if (!lpValidDay(k) || k<today() || k>=p.exam || a.done) return false;
  const i=u.items.indexOf(a), prev=u.items[i-1], next=u.items[i+1];
  return i>=0 && (!prev || (!!(prev.done||prev.day) && (prev.done||prev.day)<k))
    && (!next?.day || next.day>k);
}
function lpMove(p,u,a,k) {
  if (!lpFitsDay(p,u,a,k) || !lpAvailable(k)) return false;
  a.day=k;
  a.pinned=true;
  delete a.anchor;
  return true;
}
function lpExtraDays(p,u,free) {
  const last=u.items.findLast(a=>a.done)?.done || u.items[0].day;
  return last ? free.filter(k=>k>last && k<p.exam && !u.items.some(a=>a.day===k)) : [];
}
function lpAdd(p,u,kind,k) {
  if (!['test','review'].includes(kind) || !lpValidDay(k) || k<today() || !lpExtraDays(p,u,[k]).length || !lpAvailable(k)) return false;
  const i=u.items.findIndex(a=>!a.done && (!a.day || a.day>k));
  u.items.splice(i<0?u.items.length:i,0,{...lpTask(kind,k,true),pinned:true});
  return true;
}
function lpPrompt(u,a) {
  const tutorial=u.code.startsWith('T');
  if (a.kind==='review') return 'Geh den Lösungsweg Schritt für Schritt durch. Decke die Vorlage ab, erkläre den schwierigen Schritt und vergleiche ihn mit der Lösung.';
  if (a.kind==='learn') return tutorial ?
    'Vollziehe ein gelöstes Beispiel nach. Decke die Lösung ab und bearbeite eine ähnliche Aufgabe selbst. Vergleiche deinen Weg mit der Musterlösung.' :
    'Erarbeite den wichtigsten Zusammenhang. Schließe die Folien, erkläre ihn aus dem Gedächtnis und prüfe deine Erklärung am Skript.';
  const prev=lpLast(u,u.items.indexOf(a));
  if (prev?.result==='wrong') return 'Löse dieselbe Aufgabe noch einmal ohne Vorlage. Kontrolliere beim Abgleich besonders den ersten Schritt, der zuletzt schiefging.';
  if (prev?.result==='help') return 'Versuche zuerst den Schritt, bei dem du Hilfe brauchtest, aus dem Gedächtnis. Löse dann die ganze Aufgabe ohne Hinweise.';
  if (prev?.result==='solo') return tutorial ? 'Löse eine weitere Aufgabe desselben Typs ohne Vorlage.' : 'Begründe den Zusammenhang ohne Unterlagen an einem neuen Beispiel.';
  return tutorial ? 'Löse die Aufgabe selbstständig, ohne die Musterlösung anzusehen.' : 'Beantworte die Kernfrage aus dem Gedächtnis. Lass das Skript zunächst geschlossen.';
}
