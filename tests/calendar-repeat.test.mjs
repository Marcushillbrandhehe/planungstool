import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source=readFileSync(new URL('../src/js/planning/calendar.js',import.meta.url),'utf8');
const pYmd=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);};
const DAYS=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
const {calHits,calRep}=runInNewContext(source+'\n({calHits,calRep})',{pYmd,DAYS});
const ymd=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
function days(r,first,n) {
  const out=[];
  for (let i=0,d=pYmd(first);i<n;i++,d.setDate(d.getDate()+1)) if (calHits(r,first,ymd(d))) out.push(ymd(d).slice(5));
  return out;
}

test('Wochenabstände bleiben auch über die Zeitumstellung hinweg gleich',()=>{
  assert.deepEqual(days('w','2027-01-07',22),['01-07','01-14','01-21','01-28']);
  assert.deepEqual(days('w2','2027-03-18',43),['03-18','04-01','04-15','04-29']);
  assert.deepEqual(days('w3','2027-10-14',43),['10-14','11-04','11-25']);
});
test('Monatlich am Datum, in kurzen Monaten am letzten Tag',()=>{
  assert.deepEqual(days('m','2027-01-07',90),['01-07','02-07','03-07']);
  assert.deepEqual(days('m','2027-01-31',120),['01-31','02-28','03-31','04-30']);
});
test('Monatlich am gleichen Wochentag',()=>{
  assert.deepEqual(days('mw','2027-01-07',90),['01-07','02-04','03-04','04-01']);
  assert.deepEqual(days('mw','2027-01-29',92),['01-29','02-26','03-26','04-30']);
});
test('Werktage, jeder Tag und Beschriftung',()=>{
  assert.deepEqual(days('wd','2027-01-08',4),['01-08','01-11']);
  assert.equal(days('d','2027-01-08',4).length,4);
  assert.equal(calRep({r:'w2',d:'2027-01-07'}),'alle zwei Wochen am Donnerstag');
  assert.equal(calRep({r:'mw',d:'2027-01-07'}),'einmal im Monat am ersten Donnerstag');
  assert.equal(calRep({r:'',d:'2027-01-07'}),'');
});
