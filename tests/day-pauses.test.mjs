import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source=readFileSync(new URL('../src/js/planning/day-pauses.js',import.meta.url),'utf8');
const calT=x=>typeof x==='string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x);
const {pauseShift,pauseNormalize}=runInNewContext(source+'\n({pauseShift,pauseNormalize})',{FLEX_WIN:5,calT});
const seg=(n,a,z,limit=300,pad=0)=>({n,a,z,limit,pad});
const run=(...args)=>{
  const r=pauseShift(...args);
  return r.full?{full:r.full.n}:JSON.parse(JSON.stringify({p:r.placed.map(v=>[v.s.n,v.a,v.z]),c:r.cut.map(v=>[v.s.n,v.m])}));
};

test('Eine Pause teilt die Aufgabe und schiebt nur, was im Weg liegt',()=>{
  assert.deepEqual(run([seg('A',0,60),seg('B',60,90),seg('C',120,150)],30,45,[]),
    {p:[['A',0,30],['A',45,75],['B',75,105],['C',120,150]],c:[]});
});
test('In einer Lücke oder direkt nach einer Aufgabe bleibt davor alles stehen',()=>{
  assert.deepEqual(run([seg('A',0,60),seg('B',90,120)],60,90,[]),{p:[['A',0,60],['B',90,120]],c:[]});
});
test('Termine werden übersprungen, mit Wegzeit, andere Pausen ohne',()=>{
  assert.deepEqual(run([seg('A',0,60,300,10)],30,45,[[70,100,true]]),{p:[['A',0,30],['A',45,70],['A',110,115]],c:[]});
  assert.deepEqual(run([seg('A',0,60,300,10)],30,45,[[70,100]]),{p:[['A',0,30],['A',45,70],['A',100,105]],c:[]});
});
test('Winzige Lücken vor einem Termin bleiben frei',()=>{
  assert.deepEqual(run([seg('A',0,60)],30,45,[[50,70,true]]),{p:[['A',0,30],['A',70,100]],c:[]});
});
test('Was nicht mehr in den Block passt, wird genannt und nicht verschluckt',()=>{
  assert.deepEqual(run([seg('A',0,180,180)],90,105,[]),{p:[['A',0,90],['A',105,180]],c:[['A',15]]});
  assert.deepEqual(run([seg('A',0,180,180)],170,185,[]),{p:[['A',0,170]],c:[['A',10]]});
  assert.deepEqual(run([seg('A',160,180,180)],160,178,[]),{full:'A'});
});
test('Ungültige Pausen aus dem Speicher fallen weg',()=>{
  const d={pauses:[{id:'a1',at:'12:00',m:30,t:'Essen',was:[{id:'x',from:[],to:[]}]},{id:'a1',at:'13:00',m:30},{id:'b',at:'25:00',m:30},{id:'c',at:'09:00',m:2},null]};
  pauseNormalize(d);
  assert.deepEqual(JSON.parse(JSON.stringify(d.pauses)),[{id:'a1',at:'12:00',m:30,t:'Essen',was:[]}]);
  const e={pauses:'x'}; pauseNormalize(e); assert.equal('pauses' in e,false);
});
