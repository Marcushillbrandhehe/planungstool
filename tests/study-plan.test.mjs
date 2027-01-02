import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source=readFileSync(new URL('../src/js/planning/study-plan.js',import.meta.url),'utf8');
const day=n=>new Date(Date.UTC(2027,0,n)).toISOString().slice(0,10);
const days=n=>Array.from({length:n},(_,i)=>day(i+1));
let serial=0;
const ctx={
  uid:()=>String(++serial), structuredClone,
  today:()=>day(1), addD:(k,n)=>new Date(Date.parse(k)+n*86400000).toISOString().slice(0,10),
  okDay:k=>/^\d{4}-\d\d-\d\d$/.test(k),
  calOff:k=>k===day(3), dayPlan:k=>k, gridGaps:k=>k===day(5)?[]:[{}], suggestionEnd:()=>900
};
const {lpBuild,lpLoad,lpDays,lpSlots,lpLog,lpFinish,lpCanFinish,lpStats,lpMove,
  lpPrompt,lpOrder,lpAdd,lpReserve,lpReplan,lpRevise,normStudy}=runInNewContext(source+
  '\n({lpBuild,lpLoad,lpDays,lpSlots,lpLog,lpFinish,lpCanFinish,lpStats,lpMove,'+
  'lpPrompt,lpOrder,lpAdd,lpReserve,lpReplan,lpRevise,normStudy})',ctx);
const make=(n=28,v=12,t=6,buffer=false)=>lpBuild('Statistik',day(n+1),v,t,days(n),buffer);
const dates=u=>Array.from(u.items,a=>a.day);

test('Entwurf mit 28 und 57 Tagen, keine erzwungene Wochenfrist',()=>{
  const p=make();
  assert.equal(p.units.length,18);
  assert.equal(lpStats(p).total,54);
  assert.deepEqual(Array.from(p.units.slice(0,6),u=>u.code),['V1','V2','T1','V3','V4','T2']);
  assert.deepEqual(dates(p.units[0]),[1,10,19].map(day));
  assert.deepEqual(dates(p.units.at(-1)),[18,23,28].map(day));
  assert.deepEqual(dates(make(57,12,7).units[1]),[2,21,40].map(day));
  assert.equal(lpLoad(make(7)).peak,12);
});
test('Eine Einheit hat höchstens einen Kontakt je Lerntag, immer vor der Klausur',()=>{
  for (const n of [1,2,7,18,150]) for(let d=1;d<=90;d++) for(let i=0;i<n;i++) {
    const slots=lpSlots(i,n,d);
    assert.equal(slots.length,Math.min(d,3));
    assert.ok(slots.every((v,j)=>v>=0 && v<d && (!j||v>slots[j-1])));
  }
  assert.equal(make(0),null);
  assert.equal(make(20,0,0),null);
  assert.equal(make(7,1.5,2),null);
  assert.equal(make(1,0,1).units[0].items[0].kind,'learn');
  assert.equal(make(2,1,0).units[0].items[1].kind,'test');
});
test('Gesperrte und volle Tage auslassen, Reserve nur bei Tutorien und auf Wunsch',()=>{
  const free=lpDays(day(10));
  assert.deepEqual(Array.from(free),[1,2,4,6,7,8,9].map(day));
  const p=lpBuild('Mathe',day(10),1,1,free,true);
  assert.deepEqual(Array.from(p.reserve),[day(9)]);
  for (const u of p.units) for (const k of dates(u)) assert.ok(free.includes(k)&&k!==day(9));
  assert.equal(make(28,1,0,true).reserve.length,0);
  assert.equal(make().reserve.length,0);
  assert.equal(make(28,12,6,true).reserve.length,4);
});
test('Bearbeitet, selbstständig richtig und ungeprüft bleiben getrennt',()=>{
  const p=make(7,1,0), u=p.units[0], [learn,first,last]=u.items;
  assert.equal(lpFinish(p,u,learn,day(1),'wrong'),false);
  assert.equal(lpFinish(p,u,learn,day(1)),true);
  assert.equal(lpFinish(p,u,first,day(1),'solo'),false);
  assert.equal(lpFinish(p,u,first,day(4)),true);
  assert.equal(lpStats(p).done,2);
  assert.equal(lpStats(p).pending,1);
  assert.equal(lpStats(p).graded,0);
  assert.equal(lpFinish(p,u,first,day(6),'help','Schritt zwei'),true);
  assert.equal(first.done,day(4));
  assert.equal(lpStats(p).solo,0);
  assert.match(lpPrompt(u,last),/Hilfe brauchtest/);
  assert.equal(lpLog(p)[0].next,day(7));
  assert.equal(lpFinish(p,u,first,day(6),'solo'),false);
  assert.equal(lpFinish(p,u,last,day(7),'solo'),true);
  assert.equal(lpLog(p)[0].solved,true);
  assert.equal(lpLog(p)[0].issues[0].note,'Schritt zwei');
  assert.equal(lpStats(p).solo,1);
  assert.equal(lpStats(p).graded,1);
});
test('Auftrag und Reihenfolge passen sich an, ohne Termine oder Menge zu verändern',()=>{
  const p=make(3,3,0);
  const rows=Array.from(p.units,(u,i)=>{
    const [learn,first,a]=u.items;
    lpFinish(p,u,learn,day(1));
    lpFinish(p,u,first,day(2),['solo','help','wrong'][i]);
    return {u,a};
  }).sort(lpOrder);
  assert.deepEqual(rows.map(x=>x.u.code),['V3','V2','V1']);
  assert.match(lpPrompt(rows[0].u,rows[0].a),/dieselbe Aufgabe/);
  assert.match(lpPrompt(rows[2].u,rows[2].a),/neuen Beispiel/);
  assert.equal(lpStats(p).total,9);
  for (const {u,a} of rows) {
    assert.equal(a.day,day(3));
    lpFinish(p,u,a,day(3),'wrong');
  }
  assert.equal(lpLog(p).length,3);
  assert.equal(lpLog(p).filter(x=>x.solved||x.next).length,0);
});
test('Vertiefung ist unbewertet, Zusatztest freiwillig und kein zweiter Kontakt am selben Tag',()=>{
  const p=make(14,0,1,true), u=p.units[0], [learn,first,last]=u.items;
  assert.equal(lpAdd(p,u,'review',day(7)),true);
  assert.deepEqual(Array.from(lpReserve(p)),[day(14)]);
  assert.equal(lpAdd(p,u,'test',day(7)),false);
  assert.equal(lpAdd(p,u,'test',day(15)),false);
  const review=u.items.find(a=>a.kind==='review');
  lpFinish(p,u,learn,learn.day);
  lpFinish(p,u,first,first.day,'help');
  assert.equal(lpFinish(p,u,review,review.day,'solo'),false);
  assert.ok(lpFinish(p,u,review,review.day));
  assert.equal(lpLog(p)[0].solved,false);
  lpFinish(p,u,last,last.day,'wrong');
  assert.ok(lpAdd(p,u,'test',day(14)));
  lpFinish(p,u,u.items.at(-1),day(14),'solo');
  assert.equal(lpLog(p)[0].solved,true);
});
test('Neuplanung erhält Verlauf und markiert nicht mehr passende Tests',()=>{
  const p=make(14,1,1), u=p.units[0];
  assert.ok(!lpMove(p,u,u.items[0],day(3)));
  assert.ok(lpMove(p,u,u.items[0],day(2)));
  assert.ok(!lpMove(p,u,u.items[1],day(2)));
  lpFinish(p,u,u.items[0],day(12));
  assert.ok(!lpCanFinish(p,u,u.items[1],day(12)));
  const copy=lpReplan(p,[day(12),day(13)]);
  assert.deepEqual(dates(copy.units[0]),[day(2),day(13),'']);
  assert.equal(copy.units[0].items[0].done,day(12));
  assert.equal(lpStats(copy).missing,2);
  assert.equal(lpStats(p).missing,0);
});
test('Bestandsdaten und importierte Ergebnisse werden sicher eingelesen',()=>{
  const o={}; normStudy(o); assert.equal(o.studyPlans.length,0);
  const p=make(7,0,1),u=p.units[0];
  lpFinish(p,u,u.items[0],day(1));
  u.items[0].result='solo';
  lpFinish(p,u,u.items[1],day(4),'wrong','Begründung fehlt');
  o.studyPlans=[null,p,{...p,id:'"><img src=x>'}];normStudy(o);
  assert.equal(o.studyPlans.length,1);
  assert.equal(o.studyPlans[0].units[0].items[0].result,'');
  assert.equal(lpLog(o.studyPlans[0])[0].issues[0].note,'Begründung fehlt');
});

test('Reine Umbenennung lässt Lerntage und Zusatzübungen auch ohne freien Tag unverändert',()=>{
  const p=make(28,2,1,true);
  assert.ok(lpAdd(p,p.units[0],'review',day(7)));
  const before=structuredClone(p);
  const renamed=lpRevise(p,'  Statistik II  ',p.exam,2,1,[],true);
  assert.equal(renamed.title,'Statistik II');
  assert.equal(renamed.id,p.id);
  assert.equal(renamed.units,p.units);
  assert.deepEqual(structuredClone(p),before);
  assert.equal(lpRevise(p,'Neu',p.exam,0,0,days(28),false),null);
  assert.equal(lpRevise(p,'Neu',day(1),2,1,[],true),null);
});
test('Planänderung bewahrt erledigte Aufgaben, manuelle Einträge und unveränderte Vorschauquelle',()=>{
  const p=make(14,1,1,true), u=p.units[1];
  u.name='Schätzung'; u.question='Welche Stichprobe?';
  assert.ok(lpFinish(p,u,u.items[0],u.items[0].day));
  assert.ok(lpFinish(p,u,u.items[1],u.items[1].day,'wrong','Varianz'));
  assert.ok(lpAdd(p,u,'review',day(14)));
  const before=structuredClone(p);
  const longer=lpRevise(p,'Statistik II',day(36),4,2,days(35).slice(7),false);
  assert.deepEqual(structuredClone(p),before);
  assert.equal(longer.units.length,6);
  assert.equal(longer.reserve.length,0);
  assert.equal(longer.id,p.id);
  const saved=longer.units.find(x=>x.code==='T1');
  assert.equal(saved.name,u.name);
  assert.equal(saved.question,u.question);
  assert.deepEqual(saved.items.slice(0,2),before.units[1].items.slice(0,2));
  assert.deepEqual(saved.items.map(a=>a.id),before.units[1].items.map(a=>a.id));
  assert.equal(lpLog(longer)[0].issues[0].note,'Varianz');
  for (const x of longer.units) {
    const ks=dates(x);
    assert.ok(ks.every((k,j)=>k<longer.exam && (!j||k>ks[j-1])));
  }
});
test('Verkleinern archiviert nach Kennung und Wiederaufnahme stellt den Verlauf auch nach dem Laden her',()=>{
  const p=make(14,2,1), u=p.units.at(-1);
  u.question='Aufgabe 5';
  lpFinish(p,u,u.items[0],u.items[0].day);
  lpFinish(p,u,u.items[1],u.items[1].day,'help','Schritt 3');
  const smaller=lpRevise(p,p.title,p.exam,2,0,days(14).slice(9),false);
  assert.equal(smaller.archived.length,1);
  assert.equal(lpStats(smaller).graded,0);
  const o=JSON.parse(JSON.stringify({studyPlans:[smaller]}));
  normStudy(o);
  const restored=lpRevise(o.studyPlans[0],p.title,day(25),2,2,days(24).slice(9),true);
  assert.equal(restored.archived.length,0);
  assert.equal(restored.units.length,4);
  assert.equal(restored.units.find(x=>x.code==='T1').question,'Aufgabe 5');
  assert.equal(lpLog(restored)[0].issues[0].note,'Schritt 3');
  assert.equal(lpStats(restored).done,2);
});
test('Verschobene Klausur erlaubt weitere Selbsttests oder zeigt fehlende Zeit an',()=>{
  const p=make(1,1,0);
  lpFinish(p,p.units[0],p.units[0].items[0],day(1));
  const later=lpRevise(p,p.title,day(15),1,0,days(14),false);
  assert.equal(lpStats(later).total,3);
  assert.equal(lpStats(later).done,1);
  const earlier=lpRevise(later,p.title,day(3),1,0,days(2),false);
  assert.deepEqual(dates(earlier.units[0]),[day(1),day(2),'']);
  assert.equal(lpStats(earlier).missing,1);
});

const balanceSource=readFileSync(new URL('../src/js/planning/study-balance.js',import.meta.url),'utf8');
const {lpBudget,lpWork,lpDistribute,lpApplyBalance,lpPlannedTime}=runInNewContext(source+'\n'+balanceSource+
  '\n({lpBudget,lpWork,lpDistribute,lpApplyBalance,lpPlannedTime})',{...ctx});
const frames=(n,cap=180)=>days(n).map(k=>({k,free:cap,bookings:new Map(),spent:0,goal:0}));
function mix(plans,calendar,work=[],config={},mins={}) {
  const b=lpBudget(config);
  const input=lpWork(calendar,work,mins,20,b,plans);
  return lpDistribute([...plans].sort((a,b)=>a.exam.localeCompare(b.exam)),input,b);
}
test('Zwei Klausuren teilen ein Tagesbudget, frühere Prüfung hat Vorrang',()=>{
  const early=make(3,1,0), late=make(8,1,0);
  const b=mix([late,early],frames(8,45));
  assert.equal(b.missing.length,0);
  assert.equal(b.days[0].subjects.get(early),45);
  assert.ok(b.days.every(d=>d.study+d.work<=d.limit));
  assert.equal(b.days[3].study,0);
  lpApplyBalance(b);
  assert.deepEqual(dates(early.units[0]),[1,2,3].map(day));
  assert.ok(dates(late.units[0]).every((k,j,a)=>k<late.exam && (!j||a[j-1]<k)));
  assert.equal(lpApplyBalance(mix([late,early],frames(8,45))),false);
});
test('Arbeitsfrist aufteilen, beide Fächer nach Erledigung auf ursprüngliche Tage zurückführen',()=>{
  const ps=[make(9,2,1),make(14,3,1)], cal=frames(14,120);
  lpApplyBalance(mix(ps,cal));
  const snapshot=()=>ps.map(p=>Array.from(p.units,dates));
  const original=snapshot(),job={id:'job',plan:day(1),dl:day(2),dur:180};
  const b=mix(ps,cal,[job]);
  assert.equal(b.days[0].work,120);
  assert.equal(b.days[1].work,60);
  assert.equal(b.days[0].study,0);
  assert.equal(b.issues.length,0);
  assert.ok(b.days.every(d=>d.study+d.work<=d.limit));
  lpApplyBalance(b);
  assert.notDeepEqual(snapshot()[0],original[0]);
  assert.notDeepEqual(snapshot()[1],original[1]);
  assert.equal(job.plan,day(1));
  job.done=true;
  lpApplyBalance(mix(ps,cal,[job]));
  assert.deepEqual(snapshot(),original);
});
test('Eine spätere flexible Abgabe lässt der morgigen Klausur Platz',()=>{
  const exam=make(1,1,0), job={plan:day(1),dl:day(4),dur:90};
  const b=mix([exam],frames(4,90),[job]);
  assert.equal(b.missing.length,0);
  assert.equal(b.days[0].study,45);
  assert.equal(b.days[0].work,45);
  assert.equal(b.days[1].work,0);
  assert.equal(b.days[2].work,45);
  assert.equal(b.days.reduce((n,d)=>n+d.work,0),90);
  assert.equal(job.plan,day(1));
  const finished=make(1,1,0), u=finished.units[0];
  assert.ok(lpFinish(finished,u,u.items[0],day(1)));
  const after=mix([finished],frames(4,90),[job]);
  assert.equal(after.over.length,0);
  assert.equal(after.days[0].work,45);
  assert.equal(after.days[2].work,45);
  const blocked=mix([exam],frames(4,90),[{...job,dl:day(1)}]);
  assert.equal(blocked.missing.length,1);
});
test('Gebuchte Minuten nur einmal zählen, gemessene Zeiten und Tagesziel berücksichtigen',()=>{
  const job={id:'x',plan:day(1),dl:day(2),dur:120}, cal=frames(6);
  Object.assign(cal[0],{goal:90,spent:60,bookings:new Map([[job,60]])});
  const b=mix([make(6,1,0)],cal,[job],{}, {x:30});
  assert.equal(b.days[0].limit,90);
  assert.equal(b.days[0].work,90);
  assert.equal(b.days[1].work,0);
  assert.equal(b.days[0].study,0);
  assert.equal(b.days[1].study,45);
  const fallback=mix([make(6,1,0)],cal,[{id:'y',plan:day(2),dl:day(2)}]);
  assert.equal(fallback.days[1].work,20);
});
test('Fehlende Zeit und überfällige Abgaben sichtbar machen, Puffer und feste Lerntage schützen',()=>{
  const p=make(14,0,1,true), u=p.units[0];
  const manual=u.items[0];
  assert.ok(lpMove(p,u,manual,day(2)));
  const cal=frames(14,60);
  cal[0].free=0;
  const b=mix([p],cal,[{plan:day(1),dl:'2026-12-31',dur:80},{plan:day(2),dl:day(2),dur:90}]);
  assert.equal(b.issues[0].late,true);
  assert.equal(b.issues[1].left,30);
  assert.equal(b.over.length,1);
  lpApplyBalance(b);
  assert.equal(manual.day,day(2));
  assert.ok(dates(u).every(k=>!p.reserve.includes(k)));
  assert.deepEqual(lpStats(p).done,0);
});
test('Erledigte Selbsttests und Fehlernotizen bleiben bei knapper Zeit erhalten',()=>{
  const p=make(7,1,0), u=p.units[0];
  lpFinish(p,u,u.items[0],day(1));
  lpFinish(p,u,u.items[1],day(4),'help','Schritt zwei');
  const before=structuredClone(u.items.slice(0,2));
  const b=mix([p],frames(7,5));
  lpApplyBalance(b);
  assert.equal(b.missing.length,1);
  assert.equal(u.items[2].day,'');
  assert.deepEqual(structuredClone(u.items.slice(0,2)),before);
  lpApplyBalance(mix([p],frames(7,5),[],{test:5}));
  assert.equal(u.items[2].day,day(7));
  assert.equal(lpLog(p)[0].issues[0].note,'Schritt zwei');
});

const milestoneSource=readFileSync(new URL('../src/js/planning/study-milestones.js',import.meta.url),'utf8');
const portionsSource=readFileSync(new URL('../src/js/planning/task-portions.js',import.meta.url),'utf8');
const partsContext={...ctx,pad:n=>String(n).padStart(2,'0'),dur:m=>m+' Min',S:{days:{}}};
const {portionHours,portionMinutes,portionError,portionSum,portionSpread,portionCommit,portionDuration,normalizePortions}=
  runInNewContext(portionsSource+
  '\n({portionHours,portionMinutes,portionError,portionSum,portionSpread,portionCommit,portionDuration,normalizePortions})',partsContext);
const share=(n,m,finished='')=>({d:day(n),m,finished});
test('Stunden und Minuten werden ohne Rundungsverlust auf Tagesanteile verteilt',()=>{
  assert.equal(portionMinutes('1,5'),90);
  assert.equal(portionMinutes('1.25'),75);
  assert.equal(portionMinutes('1:35'),95);
  for (const bad of ['-2','1:60','1.5.0','']) assert.equal(portionMinutes(bad),0);
  for (let m=5;m<=1440;m++) assert.equal(portionMinutes(portionHours(m)),m);
  const a=[share(1,80,day(1)),share(3,0),share(5,0),share(6,0)];
  assert.ok(portionSpread(a,360));
  assert.equal(a[0].m,80);
  assert.equal(portionSum(a),360);
  assert.ok(Math.max(...a.slice(1).map(r=>r.m))-Math.min(...a.slice(1).map(r=>r.m))<=1);
});
test('Frist, eindeutige Tage, Mindestdauer und Summe müssen zusammenpassen',()=>{
  const validate=(rows,total=360,dl=day(5))=>portionError(rows,total,dl,day(1));
  assert.equal(validate([share(1,90),share(3,120),share(5,150)]),'');
  assert.match(validate([share(1,90),share(1,270)]),/nur einmal/);
  assert.match(validate([share(1,90),share(6,270)]),/Abgabetag/);
  assert.match(validate([share(1,90),share(3,200)]),/70 Min/);
  assert.match(validate([share(1,90),share(3,300)]),/30 Min/);
  assert.match(validate([share(2,0)]),/5 Minuten/);
  assert.match(validate([share(1,360)],360,''),/Frist/);
});
test('Eine Aufgabe behält Gesamtzeit, erledigte Tage und Identität auch jenseits von zehn Stunden',()=>{
  const x={id:'one',plan:day(1),title:'Alt',win:1,at:'10:00',dur:15};
  const rows=[share(5,330),share(1,90,day(1)),share(3,300)];
  portionCommit(x,rows,'Bericht',day(7));
  assert.equal(x.plan,day(3));
  assert.equal(x.dur,720);
  assert.equal(x.win,undefined);
  assert.equal(x.at,undefined);
  const copy=structuredClone(x);
  delete copy.dur;
  normalizePortions(copy);
  assert.equal(copy.id,x.id);
  assert.equal(copy.dur,720);
  assert.equal(portionDuration(copy),300);
  assert.equal(copy.portions[0].finished,day(1));
});
test('Fest verteilte Stunden gehen vor Selbsttests und werden bei Timer und Buchungen nur einmal berücksichtigt',()=>{
  const x={id:'split',plan:day(1),dl:day(7),dur:360,portions:[share(1,90),share(3,120),share(5,150)]};
  const cal=frames(7,180);
  Object.assign(cal[0],{goal:180,free:90,bookings:new Map([[x,90]]),spent:90});
  Object.assign(cal[2],{spent:30,measured:{split:30}});
  const model=mix([make(3,1,1)],cal,[x]);
  assert.deepEqual(Array.from(model.days,d=>d.work),[90,0,120,0,150,0,0]);
  assert.equal(model.deadlines.length,1);
  assert.equal(model.days[0].entries.length,1);
  assert.equal(model.days[2].entries[0].n,90);
  const tight=mix([make(1,1,0)],frames(7,90),[x]);
  assert.equal(tight.days[0].work,90);
  assert.equal(tight.missing.length,1);
  assert.equal(tight.over.length,2);
});

// Zusammenspiel mit den echten Timer-, Aufgaben- und Serienfunktionen.
// Pro Versuch ein eigener Speicher, keine Browser- oder Cloudzugriffe.
const daySources=['planning/study-view','planning/history','planning/timer','core/events',
  'plot/shop','streaks/study','collection/rewards'].map(path=>
  readFileSync(new URL('../src/js/'+path+'.js',import.meta.url),'utf8'));
function studyDay(p,x) {
  const d={units:[]},noop=()=>{};
  const S={days:{[day(1)]:d},tasks:[x],studyPlans:p?[p]:[],coins:0,set:{unit:20},stk:{fd:[]}};
  const env={...ctx,S,VZ:[],VZM:[],day:()=>d,dkOpen:k=>S.tasks.filter(x=>!x.done && x.plan===k),calOffS:()=>false,hoOn:()=>false,
    prodMins:d=>d?.units.reduce((s,u)=>s+u.min,0)||0,okD:ctx.okDay,
    earn:n=>S.coins+=n,setTimeout:noop,toast:noop,render:noop,save:noop,celebrate:()=>true,
    payBack:noop,brkStart:noop,hm:()=> '12:00',nowMin:()=>720,dur:String};
  const api=runInNewContext([source,balanceSource,milestoneSource,...daySources,
    '({endUnit,taskDone,payBonus,lpReopenTask,lpStudyOptions,lpStudyChoices})'].join('\n'),env);
  function stop(minutes) {
    S.timer={id:x.id,ts:Date.now()-minutes*60000,start:'10:00'};
    api.endUnit();
  }
  return {S,d,stop,...api};
}
const studyTask=(p,a,dur=45)=>({id:'job',title:'Statistik',dur,plan:day(1),done:false,study:{plan:p.id,item:a.id}});

test('Geplante Stunden umfassen abgeschlossene Einheiten, Selbsttests und Übungen, keine leeren Puffer oder Archive',()=>{
  const p=make(28,12,6,true), b=lpBudget({});
  const time=()=>lpPlannedTime(p,b,[]);
  assert.equal(time().planned,24*60);
  assert.equal(time().missing,0);
  const u=p.units[0];
  u.items[0].done=day(1);
  p.archived=[make(14,1,0).units[0]];
  assert.equal(time().planned,24*60);
  assert.equal(lpAdd(p,u,'review',day(2)),true);
  assert.equal(time().planned,24*60+45);
  u.items.at(-1).day='';
  assert.equal(time().planned,24*60+30);
  assert.equal(time().missing,15);
});
test('Eigene Zeiten wirken je Klausur, bei Änderungen bleiben feste Tage und die Vorschauquelle erhalten',()=>{
  const p=make(14,1,1), other=make(16,1,1);
  const v=p.units[0].items[0];
  v.pinned=true;
  const edited=lpRevise(p,p.title,p.exam,1,1,days(14),false,{lecture:75,tutorial:90});
  assert.notEqual(p.units,edited.units);
  assert.ok(edited.units[0].items[0].pinned);
  assert.equal(edited.units[0].items[0].day,v.day);
  const b=lpBudget({lecture:40,tutorial:50,test:10});
  const time=(p,tasks=[])=>lpPlannedTime(p,b,tasks).planned;
  assert.equal(time(p),130);
  assert.equal(time(edited),205);
  const booked=studyTask(edited,v,55);
  assert.equal(time(edited,[booked,booked,studyTask(other,v,70)]),185);
  const m=mix([edited,other],frames(16),[],b);
  assert.equal(m.missing.length,0);
  for (const plan of [edited,other]) {
    assert.equal(m.days.reduce((n,d)=>n+(d.subjects.get(plan)||0),0),time(plan));
  }
  const store=JSON.parse(JSON.stringify({studyPlans:[edited]}));
  normStudy(store);
  const restored=store.studyPlans[0];
  assert.equal(time(restored),205);
  const larger=lpRevise(restored,p.title,p.exam,2,1,days(14),false);
  assert.equal(time(larger),300);
  const reset=lpRevise(edited,p.title,p.exam,1,1,days(14),false,{tutorial:90});
  assert.equal(time(reset),170);
  assert.equal(time(lpRevise(reset,p.title,p.exam,1,1,days(14),false,{})),130);
});
test('Tagesplanung übernimmt die Zeiten der Klausur und respektiert bereits gebuchte Aufgaben',()=>{
  const p=make(14,1,1);
  p.times={lecture:80,tutorial:100};
  const u=p.units[0], a=u.items[0], x=studyTask(p,a,55);
  const {S,lpStudyOptions,lpStudyChoices}=studyDay(p,x);
  assert.equal(lpStudyChoices(day(1)).find(c=>c.a===a).minutes,55);
  S.tasks=[];
  assert.equal(lpStudyOptions(a.day).find(c=>c.a===a).minutes,80);
  const tutorial=p.units[1].items[0];
  assert.equal(lpStudyOptions(tutorial.day).find(c=>c.a===tutorial).minutes,100);
  assert.equal(lpStudyChoices(day(1)).find(c=>c.a===tutorial).minutes,100);
  assert.equal(lpStudyOptions(u.items[1].day).find(c=>c.a===u.items[1]).minutes,15);
});
test('Selbsttestdauer allein ändern, speichern und auf den Standard zurücksetzen',()=>{
  const p=make(14,1,1), b=lpBudget({test:10});
  const edited=lpRevise(p,p.title,p.exam,1,1,days(14),false,{test:25});
  assert.notEqual(edited.units,p.units);
  const store=JSON.parse(JSON.stringify({studyPlans:[edited]}));
  normStudy(store);
  const plan=store.studyPlans[0];
  assert.equal(plan.times.test,25);
  assert.equal(lpPlannedTime(p,b,[]).planned,145);
  assert.equal(lpPlannedTime(plan,b,[]).planned,205);
  const model=mix([plan],frames(14),[],b);
  assert.equal(model.days.reduce((n,d)=>n+d.study,0),205);
  const a=plan.units[0].items[1], task=studyTask(plan,a,35);
  task.plan=a.day;
  assert.equal(lpPlannedTime(plan,b,[task]).planned,215);
  const {S,lpStudyOptions,lpStudyChoices}=studyDay(plan,task);
  assert.equal(lpStudyChoices(a.day).find(c=>c.a===a).minutes,35);
  S.tasks=[];
  assert.equal(lpStudyOptions(a.day).find(c=>c.a===a).minutes,25);
  const reset=lpRevise(plan,p.title,p.exam,1,1,days(14),false,{});
  assert.equal(lpPlannedTime(reset,b,[]).planned,145);
});
test('Selbsttests aus Vorlesungen und Tutorien teilen die Klausurvorgabe, auch bei zusätzlichen Tests',()=>{
  const p=lpBuild('Statistik',day(15),1,1,days(14),false,{lecture:75,tutorial:105,test:30});
  assert.equal(lpPlannedTime(p,lpBudget({}),[]).planned,300);
  assert.ok(lpAdd(p,p.units[0],'test',day(2)));
  assert.equal(lpPlannedTime(p,lpBudget({}),[]).planned,330);
});
test('Ungültige Minuten und fremde Felder aus gespeicherten Lernplänen werden verworfen',()=>{
  const p=make(14,1,1);
  const o={studyPlans:[{...p,times:{lecture:-1,tutorial:601,test:4,limit:999}}]};
  normStudy(o);
  assert.deepEqual(Object.keys(o.studyPlans[0].times),[]);
  assert.equal(lpPlannedTime(o.studyPlans[0],lpBudget({}),[]).planned,165);
});

test('Gebuchter Lerntag bleibt bei Neuverteilung fest und zählt auch mit Timer nur einmal',()=>{
  const p=make(8,1,0), a=p.units[0].items[0],x=studyTask(p,a,55);
  const cal=frames(8,55);
  cal[0]={...cal[0],free:0,spent:55,bookings:new Map([[x,55]]),measured:{job:20}};
  const revised=lpReplan(p,days(8).slice(1));
  const balance=mix([revised],cal,[x],{limit:55},{job:20});
  lpApplyBalance(balance);
  assert.equal(revised.units[0].items[0].day,day(1));
  assert.equal(balance.days[0].work,0);
  assert.equal(balance.days[0].study,55);
  assert.equal(balance.days[0].entries.length,0);
  assert.equal(balance.over.length,0);
  assert.equal(balance.missing.length,0);
  assert.ok(revised.units[0].items[1].day>day(1));
});
test('Lernzeit ohne Uhrzeit, gebuchte Zeit und Messung über Plan verbrauchen jeweils nur ein Budget',()=>{
  const p=make(7,1,0), a=p.units[0].items[0],x=studyTask(p,a);
  for (const [booked,timed] of [[0,0],[0,20],[45,20],[45,60]]) {
    const cal=frames(7);
    cal[0]={...cal[0],spent:Math.max(booked,timed),bookings:new Map(booked?[[x,booked]]:[]),measured:{job:timed}};
    const b=mix([p],cal,[x],{},{job:timed});
    assert.equal(b.days[0].study,Math.max(45,timed));
    assert.equal(b.days[0].work,0);
  }
});
test('20 Minuten beenden gibt den Serienbonus, Abhaken später nur die Aufgabentaler',()=>{
  const p=make(8,1,0),a=p.units[0].items[0],x=studyTask(p,a);
  const {S,d,stop,taskDone,payBonus,lpStudyOptions,lpReopenTask}=studyDay(p,x);
  assert.equal(lpStudyOptions(day(1)).length,0);
  stop(20);
  assert.equal(S.coins,10);
  assert.equal(d.sb,10);
  assert.equal(x.sb,10);
  assert.equal(x.paid,undefined);
  assert.equal(x.done,false);
  assert.equal(a.done,'');
  stop(25);
  assert.equal(S.coins,10);
  taskDone(x);
  assert.equal(a.done,day(1));
  assert.equal(x.paid,23);
  assert.equal(S.coins,33);
  lpReopenTask(x);
  assert.equal(a.done,'');
  taskDone(x);
  assert.equal(payBonus(),null);
  assert.equal(S.coins,33);
});
test('Normale lange Aufgabe erhält nach Unterbrechung den Bonus für den zweiten Serientag',()=>{
  const x={id:'a',dur:60,done:false};
  const {S,stop,taskDone}=studyDay(null,x);
  S.days[day(0)]={units:[{id:'alt',min:20}]};
  stop(19);
  assert.equal(S.coins,0);
  stop(1);
  assert.equal(S.coins,20);
  assert.equal(x.done,false);
  stop(20);
  taskDone(x);
  assert.equal(S.coins,50);
});
test('Kurze Aufgabe erhält den bisherigen Bonus erst beim Abhaken',()=>{
  const x={id:'a',dur:20,done:false};
  const {S,stop,taskDone}=studyDay(null,x);
  stop(20);
  assert.equal(S.coins,0);
  taskDone(x);
  assert.equal(S.coins,20);
});
test('Selbsttest im Tagesplan lässt Bewertung offen, späteres Bewerten zahlt nicht erneut',()=>{
  const p=make(8,1,0),u=p.units[0],a=u.items[1];
  u.items[0].done=day(0); a.day=day(1);
  const x=studyTask(p,a,15),{S,taskDone,lpStudyOptions}=studyDay(p,x);
  S.tasks=[];
  assert.equal(lpStudyOptions(day(1))[0].minutes,15);
  S.tasks=[x];
  taskDone(x);
  assert.equal(lpStats(p).pending,1);
  assert.equal(lpLog(p).length,0);
  assert.equal(lpFinish(p,u,a,day(1),'wrong','Nenner'),true);
  assert.equal(lpLog(p)[0].issues[0].note,'Nenner');
  taskDone(x);
  assert.equal(S.coins,8);
});

test('Im Kalender sind eigene, bereits übernommene und verschiebbare Lernzeiten getrennt',()=>{
  const p=make(12,2,0), a=p.units[0].items[0],x=studyTask(p,a);
  const {S,lpStudyChoices}=studyDay(p,x);
  const today=lpStudyChoices(day(1));
  assert.equal(today.filter(c=>c.a===a).length,1);
  assert.equal(today.find(c=>c.a===a).x,x);
  assert.ok(today.some(c=>c.u===p.units[1] && c.from));
  assert.equal(lpStudyChoices(day(3)).length,0);
  assert.equal(lpStudyChoices(p.exam).length,0);
  S.tasks=[];
  const old=structuredClone(p);
  assert.equal(lpStudyChoices(day(1))[0].from,undefined);
  assert.equal(lpStudyChoices(day(2)).find(c=>c.a===a).from,day(1));
  assert.deepEqual(structuredClone(p),old);
});

const mergeSource=readFileSync(new URL('../src/js/planning/task-merge.js',import.meta.url),'utf8');
function duplicates() {
  const x={id:'a',title:'Powerpoint SHK',dur:60,plan:day(2),proj:'SHK',dl:day(4),
    steps:[{id:'p',t:'Aufbau',done:true,p:1},{id:'q',t:'Fazit',done:false}],sp:1,sb:10};
  const y={id:'b',title:'Powerpoint',dur:90,plan:day(2),at:'14:00',win:5,
    steps:[{id:'r',t:'Aufbau',done:false}]};
  const d={units:[{id:'a',min:20},{id:'b',min:10}],goal:{id:'a',title:x.title}};
  const S={days:{[day(1)]:d},tasks:[x,y],coins:10};
  const api=runInNewContext(mergeSource+'\n({mergePlannedTask,mergeTargets})',{
    S,structuredClone,STPMAX:5,dkOpen:()=>S.tasks.filter(t=>!t.done),
    dayPlan:k=>k,gridParts:k=>k===y.plan?[[840,930,{x:y}]]:[],gridRange:()=> '14:00–15:30'
  });
  return {x,y,S,d,...api};
}
test('Zusammenführen erhält den gebuchten Block, Zeiten, Schritte, Tagesziel und vorhandene Taler',()=>{
  const {x,y,S,d,mergePlannedTask}=duplicates(), before=structuredClone(S);
  const undo=mergePlannedTask(x,y,day(2));
  assert.equal(S.tasks.length,1);
  const [task]=S.tasks;
  assert.equal(task.title,'Powerpoint');
  assert.equal(task.at,'14:00');
  assert.equal(task.dur,90);
  assert.equal(task.proj,'SHK');
  assert.equal(task.dl,day(4));
  assert.equal(task.steps.length,2);
  assert.ok(task.steps[0].done && task.steps[0].p);
  assert.equal(task.sb,10);
  assert.equal(S.coins,10);
  assert.equal(d.goal.id,'b');
  assert.ok(d.units.every(u=>u.id==='b'));
  assert.equal(d.units.reduce((n,u)=>n+u.min,0),30);
  assert.equal(undo(),true);
  assert.deepEqual(S,before);
  assert.equal(undo(),false);
});
test('Keine Zusammenführung mit erledigten, fremden oder inzwischen verschobenen Einträgen',()=>{
  const {x,y,S,mergePlannedTask}=duplicates();
  assert.equal(mergePlannedTask(x,x,day(2)),null);
  assert.equal(mergePlannedTask(x,y,day(4)),null);
  y.done=true;
  assert.equal(mergePlannedTask(x,y,day(2)),null);
  y.done=false;
  x.study={plan:'p',item:'a'};y.study={plan:'p',item:'b'};
  assert.equal(mergePlannedTask(x,y,day(2)),null);
  assert.equal(S.tasks.length,2);
  delete y.study;
  assert.ok(mergePlannedTask(x,y,day(2)));
  assert.deepEqual(S.tasks[0].study,x.study);
});
