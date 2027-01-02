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
  S:{}, calOff:k=>k===day(3), dayPlan:k=>k, gridGaps:k=>k===day(5)?[]:[{}], suggestionEnd:()=>900
};
const {lpBuild,lpLoad,lpDays,lpSlots,lpLog,lpFinish,lpCanFinish,lpStats,lpMove,
  lpPrompt,lpOrder,lpAdd,lpReserve,lpReplan,lpRevise,normStudy,lpTermDays,lpHeld,lpMocks,lpTopics,
  lpFinishMock,lpWeak,lpEarly,lpPullForward,lpPhase}=runInNewContext(source+
  '\n({lpBuild,lpLoad,lpDays,lpSlots,lpLog,lpFinish,lpCanFinish,lpStats,lpMove,'+
  'lpPrompt,lpOrder,lpAdd,lpReserve,lpReplan,lpRevise,normStudy,lpTermDays,lpHeld,lpMocks,lpTopics,'+
  'lpFinishMock,lpWeak,lpEarly,lpPullForward,lpPhase})',ctx);
const make=(n=28,v=12,t=6,buffer=false)=>lpBuild('Statistik',day(n+1),v,t,days(n),buffer);
const dates=u=>Array.from(u.items,a=>a.day);

test('Entwurf mit 28 und 57 Tagen, keine erzwungene Wochenfrist',()=>{
  const p=make();
  assert.equal(p.units.length,18);
  assert.equal(lpStats(p).total,54);
  assert.deepEqual(Array.from(p.units.slice(0,6),u=>u.code),['V1','V2','T1','V3','V4','T2']);
  assert.deepEqual(dates(p.units[0]),[1,4,19].map(day));
  assert.deepEqual(dates(p.units.at(-1)),[18,21,28].map(day));
  assert.deepEqual(dates(make(57,12,7).units[1]),[2,5,40].map(day));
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
  const retry=u.items.find(a=>a.retry);
  assert.ok(retry.day>first.done && retry.day<=day(first.done.slice(-2)*1+4));
  lpFinish(p,u,retry,retry.day,'solo');
  assert.ok(lpFinish(p,u,last,last.day,'wrong'));
  assert.equal(u.items.at(-1).retry,true);
  assert.equal(u.items.at(-1).day,day(14));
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
const {lpBudget,lpWork,lpDistribute,lpApplyBalance,lpPlannedTime,lpNoteMoved,lpMoved,lpOutlook,S:state}=runInNewContext(source+'\n'+balanceSource+
  '\n({lpBudget,lpWork,lpDistribute,lpApplyBalance,lpPlannedTime,lpNoteMoved,lpMoved,lpOutlook,S})',{...ctx,S:{}});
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
const daySources=['planning/study-view','planning/study-coach','planning/study-type','planning/history','planning/task-portions','planning/timer','core/events',
  'plot/shop','streaks/study','collection/rewards'].map(path=>
  readFileSync(new URL('../src/js/'+path+'.js',import.meta.url),'utf8'));
function studyDay(p,x) {
  const d={units:[]},noop=()=>{};
  const S={days:{[day(1)]:d},tasks:[x],studyPlans:p?[p]:[],coins:0,set:{unit:20},stk:{fd:[]}};
  const env={...ctx,S,VZ:[],VZM:[],day:()=>d,dkOpen:k=>S.tasks.filter(x=>!x.done && x.plan===k),calOffS:()=>false,hoOn:()=>false,
    timerMins:d=>d?.units.reduce((s,u)=>s+u.min,0)||0,prodReached:d=>d.prod>0 && env.prodMins(d)>=d.prod,
    fwGo:noop,dLabel:k=>k,
    prodMins:d=>env.timerMins(d)+(d?.shares||[]).reduce((s,r)=>s+r.m,0),okD:ctx.okDay,
    earn:n=>S.coins+=n,setTimeout:noop,toast:noop,render:noop,save:noop,celebrate:()=>true,
    payBack:noop,brkStart:noop,closeDlg:noop,document:{getElementById:()=>({value:'Kernfrage'}),querySelector:()=>null},
    planTask:o=>{const x={id:'neu'+S.tasks.length,done:false,...o};S.tasks.push(x);return x;},hm:()=> '12:00',nowMin:()=>720,dur:String};
  const api=runInNewContext([source,balanceSource,milestoneSource,...daySources,
    '({endUnit,taskDone,payBonus,lpReopenTask,lpStudyOptions,lpStudyChoices,lpAction,reward,taskTimeLeft,shareFinish,chronData})'].join('\n'),env);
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
test('Lernplan erhält anteilige Taler und Serienbonus, die letzte Einheit schließt die Aufgabe automatisch ab',()=>{
  const p=make(8,1,0),a=p.units[0].items[0],x=studyTask(p,a);
  const {S,d,stop,taskDone,payBonus,lpStudyOptions,lpReopenTask}=studyDay(p,x);
  assert.equal(lpStudyOptions(day(1)).length,0);
  stop(20);
  assert.equal(x.unitPaid,10);
  assert.equal(S.coins,20);
  assert.equal(d.sb,10);
  assert.equal(x.sb,10);
  assert.equal(x.paid,undefined);
  assert.equal(x.done,false);
  assert.equal(a.done,'');
  stop(25);
  assert.equal(x.done,true);
  assert.equal(x.unitPaid,undefined);
  assert.equal(d.units.length,2);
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
  assert.equal(S.coins,9);
  stop(1);
  assert.equal(S.coins,30);
  assert.equal(x.done,false);
  stop(20);
  assert.equal(x.unitPaid,20);
  assert.equal(S.coins,40);
  taskDone(x);
  assert.equal(x.paid,30);
  assert.equal(S.coins,50);
});
test('20 Minuten beenden zahlt Aufgabentaler und Serienbonus ohne zweites Abhaken',()=>{
  const x={id:'a',dur:20,done:false};
  const {S,stop,taskDone}=studyDay(null,x);
  stop(20);
  assert.equal(S.coins,20);
  assert.equal(x.done,true);
  assert.equal(x.paid,10);
  assert.equal(x.sb,10);
  assert.equal(S.timer,null);
  taskDone(x);
  assert.equal(S.coins,20);
});
test('Selbsttest im Tagesplan lässt Bewertung offen, späteres Bewerten zahlt nicht erneut',()=>{
  const p=make(8,1,0),u=p.units[0],a=u.items[1];
  u.items[0].done=day(0); a.day=day(1);
  const x=studyTask(p,a,15),{S,stop,taskDone,lpStudyOptions}=studyDay(p,x);
  S.tasks=[];
  assert.equal(lpStudyOptions(day(1))[0].minutes,15);
  S.tasks=[x];
  stop(15);
  assert.equal(x.done,true);
  assert.equal(lpStats(p).pending,1);
  assert.equal(lpLog(p).length,0);
  assert.equal(lpFinish(p,u,a,day(1),'wrong','Nenner'),true);
  assert.equal(lpLog(p)[0].issues[0].note,'Nenner');
  taskDone(x);
  assert.equal(S.coins,8);
});

test('Rundung über mehrere Einheiten, Fristbonus und Chronik ergeben genau die volle Belohnung',()=>{
  const x={id:'a',title:'Bericht',dur:45,dl:day(1),done:false};
  const {S,d,stop,reward,endUnit,chronData,taskDone,lpReopenTask}=studyDay(null,x);
  d.prod=45;
  for (let i=0;i<4;i++) stop(10);
  assert.equal(x.unitPaid,20);
  assert.equal(reward(x),8);
  assert.equal(S.coins,30);
  stop(9);
  assert.equal(x.done,true);
  assert.equal(d.gz,'12:00');
  assert.equal(x.paid,28);
  assert.equal(S.coins,38);
  assert.equal(chronData()[0].c,38);
  endUnit(); taskDone(x); lpReopenTask(x); stop(5);
  assert.equal(S.coins,38);
  assert.equal(x.done,true);
});
test('Ohne geplante Dauer bleibt die Aufgabe bis zum Abhaken offen',()=>{
  const x={id:'a',done:false};
  const {S,stop,taskDone}=studyDay(null,x);
  stop(15);
  assert.equal(x.done,false);
  assert.equal(S.coins,0);
  taskDone(x);
  assert.equal(S.coins,10);
});
test('Gespeicherte Teilzahlungen und Minuten vom Vortag zählen, andere Aufgaben nicht',()=>{
  const x={id:'a',dur:30,done:false,unitPaid:10,dl:day(0)};
  const {S,stop,taskTimeLeft}=studyDay(null,x);
  S.days[day(0)]={units:[{id:'a',min:20},{id:'b',min:30}]};
  assert.equal(taskTimeLeft(x),10);
  stop(5);
  assert.equal(S.coins,2);
  assert.equal(x.done,false);
  stop(5);
  assert.equal(x.done,true);
  assert.equal(S.coins,5);
  assert.equal(x.paid,15);
});
test('Tagesanteile wechseln erst nach der geplanten Dauer, überschüssige Minuten zählen einmal',()=>{
  const x={id:'a',dur:90,done:false,plan:day(1),portions:[share(1,30),share(2,30),share(3,30)]};
  const {S,d,stop,taskTimeLeft}=studyDay(null,x);
  stop(15);
  assert.equal(x.plan,day(1));
  assert.equal(taskTimeLeft(x),15);
  stop(25);
  assert.equal(x.plan,day(2));
  assert.equal(taskTimeLeft(x),20);
  assert.equal(x.unitPaid,20);
  assert.equal(x.done,false);
  stop(50);
  assert.equal(x.done,true);
  assert.equal(x.paid,45);
  assert.equal(S.coins,55);
  assert.equal(d.shares.reduce((n,r)=>n+r.m,0),0);
});
test('Ein bereits abgehakter Tagesanteil zählt zusätzlich zur gemessenen Restzeit',()=>{
  const x={id:'a',dur:60,done:false,plan:day(2),portions:[share(1,30),share(2,30)]};
  const {S,d,stop,shareFinish,taskTimeLeft}=studyDay(null,x);
  stop(10);
  x.portions[0].finished=day(1);
  shareFinish(x,x.portions[0]);
  assert.equal(taskTimeLeft(x),30);
  stop(30);
  assert.equal(x.done,true);
  assert.equal(d.shares[0].m,20);
  assert.equal(S.coins,40);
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

test('Nach einem Fehler folgt bald ein Wiederholungstest, bis die Antwort allein gelingt',()=>{
  const p=make(28,1,0), u=p.units[0], [learn,first,last]=u.items;
  lpFinish(p,u,learn,day(1));
  assert.ok(first.day<last.day);
  assert.ok(lpFinish(p,u,first,first.day,'wrong','Vorzeichen'));
  const start=+first.day.slice(-2), retry=u.items[2];
  assert.equal(retry.retry,true);
  assert.equal(retry.day,day(start+2));
  assert.equal(u.items[3],last);
  assert.equal(lpPhase(u,retry),'Wiederholungstest');
  assert.equal(lpPhase(u,last),'Selbsttest 2');
  assert.equal(lpLog(p)[0].next,retry.day);
  lpFinish(p,u,retry,retry.day,'help','Ansatz');
  assert.equal(u.items[3].day,day(start+6));
  lpFinish(p,u,u.items[3],u.items[3].day,'solo');
  assert.equal(u.items.length,5);
  const o=JSON.parse(JSON.stringify({studyPlans:[p]})); normStudy(o);
  assert.equal(o.studyPlans[0].units[0].items.filter(a=>a.retry).length,2);
  // Auch nach dem letzten Selbsttest geht es weiter, aber nie am Klausurtag.
  lpFinish(p,u,last,last.day,'wrong');
  assert.ok(u.items.every(a=>a.day<p.exam));
});
test('Ein ohnehin naher Selbsttest wird nicht verdoppelt, am letzten Tag entsteht keine Wiederholung',()=>{
  const p=make(3,1,0), u=p.units[0];
  lpFinish(p,u,u.items[0],day(1));
  lpFinish(p,u,u.items[1],day(2),'wrong');
  assert.equal(u.items.length,3);
  lpFinish(p,u,u.items[2],day(3),'wrong');
  assert.equal(u.items.length,3);
});
test('Wiederholungen dürfen Puffertage nutzen und bleiben beim Neuverteilen nah am Fehler',()=>{
  const p=make(14,0,1,true), u=p.units[0];
  lpFinish(p,u,u.items[0],day(1));
  assert.ok(lpMove(p,u,u.items[1],day(4)) && p.reserve.includes(day(7)));
  u.items[1].day=day(5);
  lpFinish(p,u,u.items[1],day(5),'wrong');
  const retry=u.items.find(a=>a.retry);
  assert.equal(retry.day,day(7));
  lpApplyBalance(mix([p],frames(14)));
  assert.equal(retry.day,day(7));
  assert.ok(p.reserve.includes(retry.day));
  const copy=lpReplan(p,days(14).slice(5)).units[0].items;
  assert.ok(copy[2].retry && copy[2].day<=day(8) && copy[2].day>day(5));
  assert.ok(copy[3].day>copy[2].day);
});

test('Vorlesungstermine im Wochenrhythmus, mit zweitem Wochentag und für Tutorien ohne eigene Angabe',()=>{
  // Der 4. Januar 2027 ist ein Montag.
  assert.deepEqual(Array.from(lpTermDays({start:day(4),every:1,day:null},3)),[4,11,18].map(day));
  assert.deepEqual(Array.from(lpTermDays({start:day(4),every:2,day:3},4)),[4,7,18,21].map(day));
  assert.deepEqual(Array.from(lpTermDays({start:day(7),every:1,day:0},4)),[7,11,14,18].map(day));
  const p=lpBuild('Statistik',day(36),4,2,days(35),false,{},{terms:{v:{start:day(4),every:1}}});
  assert.deepEqual(Array.from(p.units,u=>[u.code,u.from]),[['V1',day(4)],['V2',day(11)],['T1',day(11)],['V3',day(18)],['V4',day(25)],['T2',day(25)]]);
  for (const u of p.units) assert.ok(u.items[0].day>u.from);
});
test('Mit Terminen liegt kein Erarbeiten vor der Vorlesung, auch nach Neuverteilung und Ausgleich',()=>{
  for (const n of [2,9,20,45]) for (const [v,t] of [[1,0],[5,3],[14,7]]) for (const start of [1,6,40]) {
    const p=lpBuild('X',day(n+1),v,t,days(n),false,{},{terms:{v:{start:day(start),every:1},t:{start:day(start+2),every:2}},mocks:2});
    const check=q=>{
      for (const u of lpTopics(q)) {
        const ks=dates(u), set=ks.filter(Boolean);
        assert.ok(set.every((k,j)=>k<q.exam && (!j||k>set[j-1])));
        if (ks[0]) assert.ok(ks[0]>lpHeld(q.exam,u),`${n} ${u.code} ${ks[0]} ${u.from}`);
      }
    };
    check(p);
    const again=lpReplan(p,days(n)); check(again);
    lpApplyBalance(mix([again],frames(n,600))); check(again);
  }
});
test('Neuer Rhythmus verschiebt alle Termine, sonst bleibt ein einzeln verlegter Termin erhalten',()=>{
  const terms={v:{start:day(4),every:1}};
  const p=lpBuild('X',day(50),3,0,days(49),false,{},{terms});
  p.units[1].from=day(14);
  const longer=lpRevise(p,p.title,day(56),4,0,days(55),false);
  assert.deepEqual(Array.from(longer.units,u=>u.from),[4,14,18,25].map(day));
  const moved=lpRevise(p,p.title,p.exam,3,0,days(49),false,p.times,{terms:{v:{start:day(5),every:1}}});
  assert.deepEqual(Array.from(moved.units,u=>u.from),[5,12,19].map(day));
  assert.ok(!lpMove(moved,moved.units[2],moved.units[2].items[0],day(18)));
  const none=lpRevise(p,p.title,p.exam,3,0,days(49),false,p.times,{terms:{}});
  assert.ok(none.units.every(u=>!('from' in u)));
  const o=JSON.parse(JSON.stringify({studyPlans:[{...p,terms:{v:{start:'x'},t:{start:day(4),every:9,day:8}}}]})); normStudy(o);
  assert.deepEqual(JSON.parse(JSON.stringify(o.studyPlans[0].terms)),{t:{start:day(4),every:1,day:null}});
});

test('Probeklausuren liegen vor der Klausur, zählen nicht als Stoff und ändern sich ohne neue Verteilung',()=>{
  const p=lpBuild('X',day(29),4,2,days(28),false,{},{mocks:2});
  const mock=p.units.at(-1);
  assert.deepEqual(dates(mock),[22,26].map(day));
  assert.equal(lpTopics(p).length,6);
  assert.equal(lpStats(p).untested,6);
  assert.equal(lpPlannedTime(p,lpBudget({}),[]).planned,6*30+4*45+2*60+180);
  const a=p.units[0].items[0];
  assert.ok(lpMove(p,p.units[0],a,day(2)));
  const fewer=lpRevise(p,p.title,p.exam,4,2,days(28),false,p.times,{mocks:1});
  assert.equal(lpMocks(fewer),1);
  assert.equal(fewer.units[0].items[0].day,day(2));
  assert.ok(fewer.units[0].items[0].pinned);
  assert.equal(lpMocks(lpRevise(p,p.title,p.exam,4,2,days(28),false,p.times,{mocks:0})),0);
  lpFinishMock(p,mock,mock.items[0],day(22));
  const kept=lpRevise(p,p.title,day(40),5,2,days(39).slice(22),false);
  assert.equal(kept.units.find(u=>u.code==='P1').items[0].done,day(22));
  assert.equal(lpMocks(kept),2);
  const o=JSON.parse(JSON.stringify({studyPlans:[kept]})); normStudy(o);
  assert.equal(lpMocks(o.studyPlans[0]),2);
  for (let n=1;n<=12;n++) for (let m=1;m<=3;m++) {
    const ks=dates(lpBuild('X',day(n+1),1,0,days(n),false,{},{mocks:m}).units.at(-1)).filter(Boolean);
    assert.equal(ks.length,Math.min(n,m));
    assert.ok(ks.every((k,j)=>k<day(n+1) && (!j||k>ks[j-1])));
  }
});
test('Fehler aus der Probeklausur bringen die Einheit zurück, auch bei späterer Auswertung',()=>{
  const p=lpBuild('X',day(29),2,0,days(28),false,{},{mocks:1});
  const [one,two,mock]=p.units;
  for (const u of [one,two]) for (const a of u.items) if (a.day<day(26)) lpFinish(p,u,a,a.day,a.kind==='test'?'solo':'');
  const a=mock.items[0];
  assert.equal(a.day,day(26));
  assert.ok(lpFinishMock(p,mock,a,day(26)));
  assert.equal(a.weak,undefined);
  assert.ok(lpFinishMock(p,mock,a,day(26),64,['V2','V9']));
  assert.deepEqual(Array.from(a.weak),['V2']);
  assert.equal(a.score,64);
  assert.ok(!lpFinishMock(p,mock,a,day(27),90,[]));
  const [weak]=lpWeak(p);
  assert.equal(weak.u,two);
  assert.ok(weak.next.day<=day(28));
  lpFinish(p,two,weak.next,weak.next.day,'solo');
  assert.equal(lpWeak(p).length,0);
});

test('Zeitbudget je Wochentag, lernfreie Tage behalten Platz für Aufgaben',()=>{
  const b=lpBudget({week:[null,60,null,null,null,300,0]});
  assert.deepEqual(Array.from(b.week),[null,60,null,null,null,300,0]);
  assert.deepEqual(Array.from(lpBudget({week:[3,-1,'x',2000]}).week),Array(7).fill(null));
  // Der 3. Januar 2027 ist ein Sonntag, der 2. ein Samstag.
  const job={id:'s',plan:day(3),dur:60};
  const m=mix([make(9,8,0)],frames(9,600),[job],b);
  assert.deepEqual(Array.from(m.days.slice(0,5),d=>d.limit),[180,300,180,180,60]);
  assert.equal(m.days[2].study,0);
  assert.equal(m.days[2].work,60);
  assert.equal(m.issues.length,0);
  const old=ctx.S.studyBudget;
  ctx.S.studyBudget={week:[null,null,null,null,null,null,0]};
  assert.ok(!Array.from(lpDays(day(12))).some(k=>[day(3),day(10)].includes(k)));
  ctx.S.studyBudget=old;
});

test('Verpasste Lerntage werden mit dem ersten Termin gemerkt, mit Einschätzung bis zur Klausur',()=>{
  const p=make(20,4,0), first=p.units[0].items[0];
  first.day=day(-2);
  const cal=frames(20), m=mix([p],cal);
  lpNoteMoved(m,day(1)); lpApplyBalance(m);
  assert.equal(first.day,day(1));
  first.day=day(0);
  lpNoteMoved(mix([p],cal),day(1));
  assert.deepEqual(Array.from(lpMoved([p])[0].rows,r=>[r.a.id,r.from]),[[first.id,day(-2)]]);
  assert.equal(lpOutlook(p,mix([p],cal)).level,'fine');
  assert.equal(lpOutlook(p,mix([p],frames(20,20))).level,'short');
  first.done=day(1);
  assert.equal(lpMoved([p]).length,0);
  const o={studyMoved:[{item:'ok1',from:day(1),x:1},{item:'<b>',from:day(1)},null,{item:'a',from:'nie'}]};
  normStudy(o);
  assert.deepEqual(JSON.parse(JSON.stringify(o.studyMoved)),[{item:'ok1',from:day(1)}]);
});

test('Eine spätere Einheit lässt sich heute erledigen, wenn die Schritte davor fertig sind',()=>{
  const p=make(14,3,0), u=p.units[2], [learn,next]=u.items;
  assert.ok(learn.day>day(1));
  assert.ok(!lpEarly(p,u,next));
  assert.ok(lpPullForward(p,u,learn));
  assert.ok(lpFinish(p,u,learn,day(1)));
  assert.ok(!lpEarly(p,u,next));
  const held=lpBuild('X',day(30),2,0,days(29),false,{},{terms:{v:{start:day(8),every:1}}});
  assert.ok(!lpEarly(held,held.units[0],held.units[0].items[0]));
});
test('Direkt im Lernplan abgehakt gibt es dieselben Taler wie im Tagesplan, nur einmal',()=>{
  const p=make(8,1,0), a=p.units[0].items[0], {S,lpAction,lpReopenTask,taskDone}=studyDay(p,{id:'x',done:false,plan:day(5)});
  const button={dataset:{act:'lp-finish'},closest:q=>q==='[data-plan]'?{dataset:{plan:p.id}}:q==='[data-item]'?{dataset:{item:a.id}}:null};
  lpAction(button);
  assert.equal(a.done,day(1));
  assert.equal(S.coins,23);
  const x=S.tasks.at(-1);
  assert.equal(x.title,'Statistik · Vorlesung 1 · Erarbeiten');
  assert.ok(x.done && x.study.item===a.id);
  lpReopenTask(x);
  assert.equal(a.done,'');
  lpAction(button);
  assert.equal(S.coins,23);
  assert.equal(S.tasks.length,2);
});

const gapApi=(calendar)=>{
  const env={...ctx,S:{tasks:[],set:{unit:20},days:{}},taskMins:()=>({})};
  const api=runInNewContext(source+'\n'+balanceSource+'\n({lpWaysOut,lpCompute,lpBudget,lpMoreTime,lpRelease,lpKeep,lpReplan,lpRevise,normStudy})',env);
  return {...api,cache:new Map(calendar.map(f=>[f.k,f]))};
};
const plain=x=>JSON.parse(JSON.stringify(x));
test('Ein Engpass nennt Auswege, die wirklich reichen, und ändert selbst nichts',()=>{
  const {lpWaysOut,lpCompute,lpBudget,lpMoreTime,cache}=gapApi(frames(15,600));
  const p=make(15,20,12,true), before=JSON.stringify(p), b=lpBudget({});
  assert.deepEqual(Array.from(p.reserve),[7,14].map(day));
  const {model,ways}=lpWaysOut([p],b,cache);
  assert.equal(model.missing.length,20);
  assert.deepEqual(plain(ways),[{days:[],extra:30,kept:2,left:0},{days:[day(7)],extra:15,kept:1,left:0},{days:[day(7),day(14)],extra:0,kept:0,left:0}]);
  assert.equal(JSON.stringify(p),before);
  for (const {days:used,extra} of ways) {
    const q={...p,reserve:p.reserve.filter(k=>!used.includes(k))};
    assert.equal(lpCompute([q],lpMoreTime(b,extra),cache).missing.length,0);
  }
  assert.equal(lpWaysOut([make(28,4,2,true)],b,gapApi(frames(28,600)).cache),null);
  // Mehr als der freie Platz im Raster lässt sich nicht verplanen.
  const full=lpWaysOut([p],b,new Map(frames(15,100).map(f=>[f.k,f])));
  assert.ok(full.ways.every(w=>w.extra===0 && w.left>0));
  assert.deepEqual(Array.from(lpMoreTime(lpBudget({week:[60,0,null,null,null,null,null]}),30).week.slice(0,3)),[90,0,null]);
});
test('Freigegebene Puffertage bleiben beim Neuverteilen Lerntage, bis sie wieder freigehalten werden',()=>{
  const {lpRelease,lpKeep,lpReplan,lpRevise,normStudy}=gapApi([]);
  const p=make(15,20,12,true);
  lpRelease(p,[day(7),day(9)]);
  assert.deepEqual([plain(p.reserve),plain(p.freed)],[[day(14)],[day(7)]]);
  const o=plain({studyPlans:[p]}); normStudy(o);
  assert.deepEqual(plain(o.studyPlans[0].freed),[day(7)]);
  const later=lpReplan(p,days(15).slice(2));
  assert.deepEqual([plain(later.reserve),plain(later.freed)],[[day(14)],[day(7)]]);
  const more=lpRevise(p,p.title,p.exam,21,12,days(15),true);
  assert.deepEqual([plain(more.reserve),plain(more.freed)],[[day(14)],[day(7)]]);
  assert.ok(more.units.flatMap(dates).every(k=>k!==day(14)));
  const moved=lpRevise(p,p.title,day(20),20,12,days(19),true);
  assert.deepEqual([plain(moved.reserve),moved.freed],[[day(7),day(14)],undefined]);
  lpKeep(p);
  assert.deepEqual([plain(p.reserve),p.freed],[[day(7),day(14)],undefined]);
  const old=plain({studyPlans:[make(15,2,1,true)]}); normStudy(old);
  assert.ok(!('freed' in old.studyPlans[0]));
});

const typeSource=readFileSync(new URL('../src/js/planning/study-type.js',import.meta.url),'utf8');
const typed=runInNewContext([source,balanceSource,typeSource,`({lpBuild,lpRevise,lpReplan,lpAddThird,lpProfile,lpTopics,lpRegular,lpPrompt,lpPhase,lpFinish,lpFinishMock,
  lpMinutes,lpBudget,lpWork,lpDistribute,lpCompute,lpRoomy,lpAnkiOn,lpAnkiMinutes,lpPlannedTime,lpPattern,lpMove,normStudy,S})`].join('\n'),
  {...ctx,calOff:()=>false,S:{tasks:[],set:{unit:20},days:{},studyPlans:[]},taskMins:()=>({}),esc:String});
const gaps=u=>dates(u).slice(1).map((k,i)=>(Date.parse(k)-Date.parse(dates(u)[i]))/864e5);

test('Erster Selbsttest nach drei Tagen, danach wachsende Abstände, ein dritter nur bei genug Zeit',()=>{
  const two=make(42,12,6), three=lpBuild('X',day(43),12,6,days(42),false,{},{tests:3}), short=lpBuild('X',day(15),4,2,days(14),false,{},{tests:3});
  assert.ok(two.units.every(u=>u.items.length===3 && gaps(u)[0]===3));
  for (const u of three.units) {
    const [a,b,c]=gaps(u);
    assert.ok(u.items.length===4 && a===3 && b>=a && c>=b,gaps(u).join());
  }
  assert.ok(short.units.every(u=>gaps(u)[0]>=2 && gaps(u)[0]<=4));
  assert.ok(short.units.some(u=>u.items.length===3));
  // Gesperrte Tage verschieben den Test auf den nächsten freien Tag.
  const sparse=lpBuild('X',day(43),1,0,days(42).filter((_,i)=>i%5===0),false);
  assert.equal(gaps(sparse.units[0])[0],5);
  // Neu verteilt folgt auf drei Tage Abstand der doppelte, der letzte Test bleibt nah an der Klausur.
  const p=lpBuild('X',day(43),1,0,days(42),false,{},{tests:3}), [learn,first]=p.units[0].items;
  lpFinish(p,p.units[0],learn,day(1)); lpFinish(p,p.units[0],first,day(4),'solo');
  const later=lpReplan(p,days(42).slice(4)).units[0];
  assert.equal(dates(later)[2],day(10));
  assert.ok(dates(later)[3]>day(28));
  p.units[0].items.pop();
  assert.ok(dates(lpReplan(p,days(42).slice(4)).units[0])[2]>day(28));
});
test('Dritter Selbsttest lässt sich nachrüsten, bewertete Einheiten und knappe Fristen bleiben unberührt',()=>{
  const {lpAddThird,lpReplan,lpRoomy}=typed;
  const p=make(42,3,0), before=JSON.stringify(p);
  for (const a of p.units[2].items) a.done=a.day;
  const {plan,added}=lpAddThird(p);
  assert.equal(added,2);
  const spread=lpReplan(plan,days(42));
  assert.ok(spread.units.slice(0,2).every(u=>u.items.length===4 && u.items.every((a,i)=>a.day && (!i || a.day>u.items[i-1].day))));
  assert.equal(p.units[0].items.length,3);
  assert.ok(before);
  assert.equal(lpAddThird(make(12,3,0)).added,0);
  const cache=n=>new Map(frames(42,n).map(f=>[f.k,f]));
  assert.ok(lpRoomy(make(42,3,0),null,cache(180)));
  assert.ok(!lpRoomy(make(42,20,10),null,cache(60)));
});
test('Art der Klausur ändert keine Tage, gemischte Klausuren teilen die Testzeit nach Punkten',()=>{
  const {lpProfile,lpRevise,lpMinutes,lpBudget,lpTopics,lpRegular,lpPhase,normStudy}=typed;
  const old=make(10,1,0);
  assert.deepEqual(plain([lpProfile({type:'x',anki:9}),lpProfile({type:'math',anki:15,share:60}),lpProfile({type:'mc',anki:15,share:60}),lpProfile({type:'mixed',share:99,anki:2})]),
    [{},{type:'math'},{type:'mc',anki:15},{type:'mixed',share:50}]);
  const p=make(28,3,1), b=lpBudget({});
  p.units[0].items[0].done=day(1); p.units[0].items[1].done=day(4); p.units[0].items[1].result='solo';
  const set=profile=>lpRevise(p,p.title,p.exam,3,1,days(28),false,p.times,{profile});
  assert.equal(set({}).units,p.units);
  const mixed=set({type:'mixed',share:60});
  assert.deepEqual(plain(mixed.units.map(dates)),plain(p.units.map(dates)));
  const u=mixed.units[1], [know,apply]=lpRegular(u);
  assert.deepEqual([know.focus,apply.focus],['know','apply']);
  assert.deepEqual([lpMinutes(b,mixed,u,know),lpMinutes(b,mixed,u,apply),lpMinutes(b,mixed,u,u.items[0])],[12,18,45]);
  assert.equal(lpPhase(u,apply),'Selbsttest 2 (Anwendung)');
  assert.equal(mixed.units[0].items[1].focus,undefined);
  assert.ok(lpTopics(mixed).every(x=>lpRegular(x).length===2));
  const o=plain({studyPlans:[mixed,old]}); normStudy(o);
  assert.deepEqual(plain([o.studyPlans[0].type,o.studyPlans[0].share,o.studyPlans[0].units[1].items[2].focus]),['mixed',60,'apply']);
  assert.ok(!('type' in o.studyPlans[1]));
  const back=lpRevise(mixed,p.title,p.exam,3,1,days(28),false,p.times,{profile:{type:'mc',anki:10}});
  assert.deepEqual([back.type,back.anki,back.share],['mc',10,undefined]);
  assert.ok(back.units.every(x=>x.items.every(a=>!a.focus)));
  const more=lpRevise(mixed,p.title,p.exam,5,1,days(28),false);
  assert.ok(more.type==='mixed' && lpTopics(more).slice(1).every(x=>lpRegular(x).every(a=>a.focus)));
});
test('Anleitungen passen zur Klausur und greifen die Fehlerursache derselben Testart auf',()=>{
  const {lpBuild,lpPrompt,lpFinish,normStudy,lpPattern}=typed;
  const build=profile=>lpBuild('X',day(29),2,1,days(28),false,{},{mocks:1,profile});
  for (const [type,test] of [['mc',/Antwortmöglichkeit/],['math',/welches Verfahren passt/]]) {
    const p=build({type}), u=p.units[0];
    assert.match(lpPrompt(u,u.items[1],p),test);
    assert.match(lpPrompt(p.units.at(-1),p.units.at(-1).items[0],p),/echten Zeitvorgabe/);
  }
  const mc=build({type:'mc',anki:15});
  assert.match(lpPrompt(mc.units[0],mc.units[0].items[0],mc),/Anki/);
  const p=build({type:'mixed',share:60}), u=p.units[0];
  lpFinish(p,u,u.items[0],u.items[0].day);
  lpFinish(p,u,u.items[1],u.items[1].day,'wrong','A und B','mixup');
  const retry=u.items[2], apply=u.items.at(-1);
  assert.deepEqual([retry.retry,retry.focus,u.items[1].cause],[true,'know','mixup']);
  assert.match(lpPrompt(u,retry,p),/^Letztes Mal hast du etwas verwechselt\..*Fragen vom letzten Mal/);
  assert.match(lpPrompt(u,apply,p),/^Löse eine Anwendungsaufgabe/);
  assert.match(lpPattern(p),/Verwechselt/);
  const o=plain({studyPlans:[p]}); normStudy(o);
  assert.equal(o.studyPlans[0].units[0].items[1].cause,'mixup');
  o.studyPlans[0].units[0].items[1].cause='<b>'; normStudy(o);
  assert.equal(o.studyPlans[0].units[0].items[1].cause,undefined);
  const plainPlan=make(28,1,0), v=plainPlan.units[0];
  lpFinish(plainPlan,v,v.items[0],day(1)); lpFinish(plainPlan,v,v.items[1],day(4),'solo','','gap');
  assert.equal(v.items[1].cause,undefined);
});
test('Gemischte Probeklausur wertet Wissen und Anwendung getrennt und wiederholt das Passende',()=>{
  const {lpBuild,lpFinish,lpFinishMock,normStudy}=typed;
  const p=lpBuild('X',day(29),3,0,days(28),false,{},{mocks:1,profile:{type:'mixed',share:60}}), mock=p.units.at(-1), a=mock.items[0];
  for (const u of p.units.slice(0,3)) for (const x of u.items) if (x.day<a.day) lpFinish(p,u,x,x.day,x.kind==='test'?'solo':'');
  assert.ok(lpFinishMock(p,mock,a,a.day,{know:80,apply:55},['V1:know','V2:know','V2:apply','V9:know']));
  assert.deepEqual(plain([a.parts,a.score,a.weak]),[{know:80,apply:55},65,['V1','V2']]);
  const open=u=>u.items.find(x=>!x.done && x.retry);
  assert.equal(open(p.units[0])?.focus,'know');
  const o=plain({studyPlans:[p]}); normStudy(o);
  assert.deepEqual(plain(o.studyPlans[0].units.at(-1).items[0].parts),{know:80,apply:55});
});
test('Anki-Zeit zählt täglich einmal, nicht an lernfreien Tagen und Klausurtagen',()=>{
  const {lpBuild,lpBudget,lpWork,lpDistribute,lpPlannedTime,S}=typed;
  const p=lpBuild('X',day(12),1,0,days(11),false,{},{profile:{type:'mc',anki:15}}), other=make(5,1,0);
  S.studyPlans=[p,other];
  // Der 3. und der 10. Januar 2027 sind Sonntage, der 6. ist ein Klausurtag.
  const b=lpBudget({week:[null,null,null,null,null,null,0]}), cal=frames(11,600);
  const run=(tasks,calendar=cal)=>lpDistribute([other,p],lpWork(calendar,tasks,{},20,b,[other,p]),b);
  const m=run([]);
  assert.deepEqual(Array.from(m.days,d=>d.anki.get(p)||0),[15,15,0,15,15,0,15,15,15,0,15]);
  assert.equal(m.days.reduce((n,d)=>n+d.study,0),8*15+2*75);
  const x={id:'k',anki:p.id,dur:15,plan:day(1),done:true,doneAt:day(1)};
  const booked=frames(11,600);
  booked[0]={...booked[0],spent:25,bookings:new Map([[x,25]])};
  const once=run([x],booked);
  assert.equal(once.days[0].work,0);
  assert.equal(once.days[0].anki.get(p),25);
  assert.equal(once.days[0].entries.length,0);
  S.studyBudget={week:b.week};
  const [u]=p.units, fixed=45+2*15;
  assert.equal(lpPlannedTime(p,b,[]).planned,fixed+8*15);
  assert.equal(lpPlannedTime(p,b,[x]).planned,fixed+8*15);
  u.items[0].day=day(4);
  assert.equal(lpPlannedTime(p,b,[]).planned,fixed+6*15);
  delete S.studyBudget; S.studyPlans=[];
});
test('Anki direkt abhaken bringt Taler, am selben Tag nur einmal',()=>{
  const p=lpBuild('Statistik',day(12),1,0,days(11),false,{},{profile:{type:'mc',anki:20}}), {S,lpAction}=studyDay(p,{id:'x',done:false,plan:day(5)});
  const button={dataset:{act:'lp-anki-done'},closest:q=>q==='[data-plan]'?{dataset:{plan:p.id}}:null};
  lpAction(button);
  assert.equal(S.coins,10);
  const x=S.tasks.at(-1);
  assert.deepEqual([x.title,x.anki,x.done],['Statistik · Anki',p.id,true]);
  x.done=false;
  lpAction(button);
  assert.equal(S.coins,10);
  assert.equal(S.tasks.length,2);
});

test('Jedes „Warum?“ im Lernplan hat eine Karte, und jede Karte ihre Literaturangabe',()=>{
  const page=readFileSync(new URL('../src/views/knowledge.html',import.meta.url),'utf8');
  const code=['study-type','study-view','study-coach'].map(n=>readFileSync(new URL(`../src/js/planning/${n}.js`,import.meta.url),'utf8')).join('\n');
  const used=new Set(code.match(/w-lp-[a-z]+/g)), refs=page.slice(page.indexOf('id="refs-mehr"'));
  const cards=new Map([...page.matchAll(/<article id="(w-lp-[a-z]+)">.*?<p class="src">(.*?)<\/p>/g)].map(m=>[m[1],m[2]]));
  assert.equal(cards.size,9);
  for (const id of used) assert.ok(cards.has(id),id);
  for (const [id,src] of cards) for (const part of src.split('; ')) {
    const [,name,year]=part.match(/^([^ ]+).*\((\d{4})\)$/);
    assert.ok(new RegExp(`<p>${name}[ ,][^(]*\\(${year}\\)`).test(refs),id+' '+part);
  }
});

test('Gewählte Tage für Probeklausuren bleiben fest, die übrigen schlägt PlayDo vor',()=>{
  const api=runInNewContext(source+';({lpBuild,lpRevise,lpReplan,lpMockPicks,lpMocks,lpFinishMock,normStudy})',{...ctx});
  const build=(n,mockDays,len=28)=>api.lpBuild('X',day(len+1),4,2,days(len),false,{},{mocks:n,mockDays});
  const mock=p=>p.units.find(u=>u.code==='P1'), plain=x=>JSON.parse(JSON.stringify(x));
  assert.equal(mock(build(0,[])),undefined);
  const p=build(3,['',day(12),'']), auto=dates(mock(build(3)));
  assert.equal(new Set(dates(mock(p))).size,3);
  assert.ok(dates(mock(p)).includes(day(12)) && dates(mock(p)).every((k,i,a)=>!i||a[i-1]<k));
  assert.deepEqual(plain(api.lpMockPicks(p)).filter(Boolean),[day(12)]);
  // Die Reihenfolge der Eingabe spielt keine Rolle, doppelte und unmögliche Tage gelten als offen.
  assert.deepEqual(plain(dates(mock(build(2,[day(20),day(8)])))),[day(8),day(20)]);
  const odd=mock(build(3,[day(20),day(20),day(40)]));
  assert.equal(odd.items.filter(a=>a.pinned).length,1);
  assert.equal(new Set(dates(odd)).size,3);
  // Neu verteilen, umbenennen und Speichern lassen die Wahl stehen.
  for (const q of [api.lpReplan(p,days(28)),api.lpRevise(p,'Neu',p.exam,4,2,days(28),false),api.lpRevise(p,'Neu',p.exam,6,3,days(28),false)])
    assert.equal(mock(q).items.find(a=>a.pinned).day,day(12));
  const saved=plain({studyPlans:[p]}); api.normStudy(saved);
  assert.deepEqual(plain(api.lpMockPicks(saved.studyPlans[0])),plain(api.lpMockPicks(p)));
  // Nur die Tage ändern: Lerntage bleiben, ein geleertes Feld kehrt zum Vorschlag zurück.
  const back=api.lpRevise(p,p.title,p.exam,4,2,days(28),false,p.times,{mockDays:['','','']});
  assert.deepEqual(plain(dates(mock(back))),plain(auto));
  assert.deepEqual(plain(back.units.slice(0,-1)),plain(p.units.slice(0,-1)));
  // Eine frühere Klausur hebt einen zu späten Tag auf, Geschriebenes bleibt.
  const late=build(2,[day(5),day(27)]);
  assert.ok(api.lpFinishMock(late,mock(late),mock(late).items[0],day(5)));
  const early=api.lpRevise(late,late.title,day(20),4,2,days(19),false);
  assert.equal(mock(early).items[0].done,day(5));
  assert.ok(mock(early).items[1].day>day(5) && mock(early).items[1].day<day(20) && !mock(early).items[1].pinned);
  // Mehr Probeklausuren als Tage: der Rest bleibt sichtbar ohne Termin.
  assert.equal(mock(build(5,[],3)).items.filter(a=>!a.day).length,2);
});

test('Gleichzeitige Klausuren teilen sich die Lernzeit nach ECTS',()=>{
  const S={tasks:[],set:{unit:20},days:{},studyPlans:[]};
  const api=runInNewContext([source,balanceSource,typeSource,`({lpBuild,lpRevise,lpReplan,lpMinutes,lpBudget,lpFairShares,lpPlannedTime,lpDistribute,lpWork,lpFairText,lpSameScope,normStudy})`].join('\n'),
    {...ctx,calOff:()=>false,S,taskMins:()=>({}),esc:String});
  const build=(title,ects,v=8,times={},n=28)=>api.lpBuild(title,day(n+1),v,4,days(n),false,times,{mocks:1,ects});
  const b=()=>api.lpBudget({}), times=p=>p.units.slice(0,2).concat(p.units.find(u=>u.code==='T1'),p.units.at(-1)).map(u=>api.lpMinutes(b(),p,u,u.items[0]));
  const big=build('Groß',12), small=build('Klein',6), none=build('Ohne');
  // Allein oder neben Plänen ohne ECTS gelten die Standardzeiten.
  S.studyPlans=[big,none];
  assert.equal(times(big)[0],45);
  S.studyPlans=[big,small,none];
  const [x,y]=[big,small].map(p=>api.lpPlannedTime(p,b(),[]).planned-90);
  assert.ok(Math.abs(x/y-2)<.15,x+' '+y);
  const sum=api.lpPlannedTime(none,b(),[]).planned-90;
  assert.ok(Math.abs(x+y-2*sum)/(2*sum)<.05);
  assert.equal(times(none)[0],45);
  assert.equal(times(big).at(-1),90);
  assert.match(api.lpFairText(b(),big),/Vorlesung 60 statt 45 Min\./);
  // Gleich viele ECTS bedeuten gleiche Lernzeit, auch bei verschieden vielen Einheiten.
  const few=build('Wenige',6,6), many=build('Viele',6,12);
  S.studyPlans=[few,many];
  const [f,m]=[few,many].map(p=>api.lpPlannedTime(p,b(),[]).planned-90);
  assert.ok(Math.abs(f/m-1)<.15,f+' '+m);
  // Grenzen: höchstens doppelte, mindestens 60 Prozent der Standardzeit. Eigene Zeiten gelten.
  const huge=build('Riesig',30), tiny=build('Winzig',1), own=build('Eigen',12,8,{lecture:50});
  const shares=api.lpFairShares(b(),[huge,tiny]);
  assert.ok(shares.get(huge)<=2 && shares.get(tiny)===.6);
  S.studyPlans=[own,small];
  assert.equal(times(own)[0],50);
  // Ein Entwurf ersetzt den gespeicherten Plan, nach der Klausur gilt wieder die Standardzeit.
  S.studyPlans=[big,small];
  const draft=api.lpRevise(small,small.title,small.exam,8,4,days(28),false,small.times,{ects:12});
  assert.notEqual(draft.units,small.units);
  assert.deepEqual(JSON.parse(JSON.stringify(draft.units)),JSON.parse(JSON.stringify(small.units)));
  assert.equal(times(draft)[0],45);
  assert.ok(times(small)[0]<45);
  S.studyPlans=[big,{...small,exam:day(1)}];
  assert.equal(times(big)[0],45);
  // Speichern, Neuverteilen und eine andere Anzahl behalten die ECTS, Unsinn fällt weg.
  assert.equal(api.lpReplan(big,days(28)).ects,12);
  assert.equal(api.lpRevise(big,'Neu',big.exam,9,4,days(28),false).ects,12);
  assert.equal(api.lpRevise(big,'Neu',big.exam,8,4,days(28),false,big.times,{ects:0}).ects,undefined);
  const o=JSON.parse(JSON.stringify({studyPlans:[{...big,ects:7.5},{...small,ects:-3},{...none,ects:'6'}]})); api.normStudy(o);
  assert.deepEqual(Array.from(o.studyPlans,p=>p.ects),[7.5,undefined,undefined]);
});
