import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read=f=>readFileSync(new URL('../src/js/planning/'+f,import.meta.url),'utf8');
const okDay=k=>/^\d{4}-\d\d-\d\d$/.test(k||'');
function setup(units={}) {
  const S={days:{},tasks:[]};
  const ctx={S,okDay,now:'2027-01-02',hm:()=>'15:00',nowMin:()=>900};
  ctx.today=()=>ctx.now;
  ctx.day=()=>S.days[ctx.now]??={units:[],prod:0};
  ctx.prodReached=d=>d.prod>0 && ctx.prodMins(d)>=d.prod;
  const lines=read('windows.js').split('\n').filter(l=>/^const (timer|share|prod)Mins/.test(l)).join('\n');
  Object.assign(ctx,runInNewContext(lines+'\n'+read('task-portions.js')+
    '\n({timerMins,shareMins,prodMins,shareFinish,shareReopen,shareRestore,shareNormalize,portionNext})',ctx));
  for (const [k,list] of Object.entries(units)) S.days[k]={units:list.map(([id,min])=>({id,min})),prod:0};
  return ctx;
}
const task=(...m)=>({id:'a',title:'Bericht',portions:m.map((n,i)=>({d:'2027-01-0'+(i+2),m:n,finished:''}))});
const finish=(c,x)=>{const r=c.portionNext(x); r.finished=c.now; return c.shareFinish(x,r);};

test('Ein abgehakter Anteil zählt ganz, ohne dass die Lernserie ihn als Timer-Zeit sieht',()=>{
  const c=setup(), x=task(60,60);
  finish(c,x);
  assert.equal(c.prodMins(c.day()),60); assert.equal(c.timerMins(c.day()),0);
});
test('Schon erfasste Timer-Zeit zählt nicht doppelt, auch vom Vortag',()=>{
  let c=setup({'2027-01-02':[['a',40],['b',30]]}); finish(c,task(60,60));
  assert.equal(c.prodMins(c.day()),90);
  c=setup({'2027-01-01':[['a',60]]}); finish(c,task(60,60));
  assert.equal(c.prodMins(c.day()),0);
  c=setup({'2027-01-02':[['a',90]]}); finish(c,task(60,60));
  assert.equal(c.prodMins(c.day()),90);
});
test('Der nächste Anteil zieht nur neue Timer-Zeit ab',()=>{
  const c=setup({'2027-01-02':[['a',60]]}), x=task(60,60,60);
  finish(c,x); c.now='2027-01-03'; c.day().units.push({id:'a',min:20}); finish(c,x);
  assert.equal(c.prodMins(c.day()),60); assert.equal(c.shareMins(c.day()),40);
});
test('Das Tagesziel gilt beim Abhaken als erreicht, aber nur einmal',()=>{
  const c=setup(), x=task(60,60,60); c.day().prod=60;
  assert.equal(finish(c,x),true); assert.equal(c.day().gz,'15:00'); assert.equal(finish(c,x),false);
});
test('Rückgängig und Wieder öffnen nehmen nur den offenen Anteil zurück',()=>{
  const c=setup(), x=task(60,45);
  finish(c,x);
  x.done=true; c.shareFinish(x,c.portionNext(x));
  assert.equal(c.prodMins(c.day()),105);
  x.done=false; c.shareReopen(x); assert.equal(c.prodMins(c.day()),60);
  x.portions[0].finished=''; c.shareReopen(x); assert.equal(c.day().shares,undefined);
});
test('Früher abgehakte Anteile werden genau einmal nachgetragen',()=>{
  const c=setup({'2027-01-02':[['a',20]],'2027-01-03':[]}), x=task(60,45);
  x.portions[0].finished='2027-01-02'; x.done=true; x.doneAt='2027-01-03'; c.S.tasks.push(x);
  c.shareRestore(c.S); const once=JSON.stringify(c.S); c.shareRestore(c.S);
  assert.equal(JSON.stringify(c.S),once);
  assert.equal(c.prodMins(c.S.days['2027-01-02']),60); assert.equal(c.prodMins(c.S.days['2027-01-03']),45);
});
test('Ungültige Anteile aus dem Speicher fallen weg',()=>{
  const c=setup(), d={shares:[null,{id:'a',d:'x',m:5},{id:'a',d:'2027-01-02',m:-1},{id:'a',d:'2027-01-02',m:30,t:0,n:'A'}]};
  c.shareNormalize(d); assert.equal(d.shares.length,1); assert.equal(d.shares[0].m,30);
  const e={shares:'x'}; c.shareNormalize(e); assert.equal('shares' in e,false);
});
