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
