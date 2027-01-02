import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source=readFileSync(new URL('../src/js/planning/study-milestones.js',import.meta.url),'utf8');
const day=n=>'2027-01-'+String(n).padStart(2,'0');
const {lpMilestones}=runInNewContext(source+'\n({lpMilestones})',{today:()=>day(5)});
// Je Einheit ihre Schritte: [geplant, erledigt]
const plan=(units,exam=day(30))=>({exam,units:Object.entries(units).map(([code,items])=>({code,items:items.map(([d,done])=>({day:d?day(d):'',done:done?day(done):''}))}))});
const list=p=>Object.fromEntries(lpMilestones(p).map(m=>[m.kind,[m.reached,m.count,m.need,m.day]]));

test('Offene Meilensteine liegen am geplanten Tag, aufgerundete Hälfte',()=>{
  const p=plan({V1:[[6],[12]],V2:[[7],[13]],V3:[[8],[14]],T1:[[9],[15]],T2:[[10],[16]]});
  assert.deepEqual(list(p),{v:[false,0,2,day(7)],t:[false,0,1,day(9)],o:[false,0,5,day(10)],z:[false,0,5,day(16)]});
});
test('Erreicht zählt der echte Tag, Verpasstes frühestens heute',()=>{
  const p=plan({V1:[[1,2],[3,4]],V2:[[2,3],[9]],T1:[[3],[8]]});
  assert.deepEqual(list(p),{v:[true,1,1,day(2)],o:[false,2,3,day(5)],z:[false,1,3,day(9)]});
});
test('Ohne zweiten Schritt, ohne Termin und nach der Klausur',()=>{
  assert.deepEqual(list(plan({V1:[[6]]})),{o:[false,0,1,day(6)]});
  assert.deepEqual(list(plan({V1:[[6],['']]})).z,[false,0,1,'']);
  assert.equal(list(plan({V1:[[3],[4]]},day(5))).o[3],'');
});
