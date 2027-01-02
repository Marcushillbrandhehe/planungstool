import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const code = ['collection/items', 'collection/rewards', 'friends/series', 'city/wallet']
  .map(file => readFileSync(new URL('../src/js/' + file + '.js', import.meta.url), 'utf8')).join('\n');
const heute = '2027-01-02';
const addD = (date, n) => new Date(Date.parse(date) + n * 86400000).toISOString().slice(0, 10);

function setup() {
  const friend = {id:'mara', n:'Mara', ls:'0', ns:'0', le:heute};
  const S = {nbs:[friend], vz:{f:{}, fn:{}, g:{}, u:[]}, friendMoney:{day:0, night:0, log:[]}};
  const me = {ls:'0', ns:'0'}, cel = {hidden:true, classList:{contains:()=>false}}, ov = {hidden:true};
  const scenes = [];
  const app = runInNewContext(code + '\n({vzCheck, vzHeute, vzFeierStart, vzFeierAus, friendBonus})', {
    S, AC:{}, addD, today:()=>heute, okD:d=>!!d, view:'heute', setTimeout:()=>1, clearTimeout(){},
    stkMe:()=>me.ls, nMe:()=>me.ns, stkFr:nb=>nb.ls, nFr:nb=>nb.ns,
    document:{querySelector:()=>null, querySelectorAll:()=>[]}, g$:id=>id==='cel'?cel:ov,
    celFreunde:group=>{ scenes.push(group); cel.hidden=false; }
  });
  for (const f of [S.vz.f, S.vz.fn]) f.mara = {d:addD(heute,-1),n:6};
  return {...app, S, me, friend, cel, ov, scenes};
}

for (const ownFirst of [true,false]) {
  test('Freundesserie feiert und zahlt genau einmal, wenn ' + (ownFirst?'ich':'der Freund') + ' zuerst fertig bin', () => {
    const {S, me, friend, cel, scenes, vzCheck, vzHeute, vzFeierStart, friendBonus} = setup();
    (ownFirst ? me : friend).ls = '1';
    vzCheck();
    assert.equal(vzFeierStart(), false);
    assert.equal(S.friendMoney.day, 0);
    (ownFirst ? friend : me).ls = '1';
    vzCheck();
    assert.equal(vzHeute().length, 1);
    cel.hidden = false;
    assert.equal(vzFeierStart(), false);
    cel.hidden = true;
    assert.equal(vzFeierStart(), true);
    assert.equal(scenes[0][0].n, 7);
    assert.equal(scenes[0][0].bonus, friendBonus(7));
    cel.hidden = true;
    vzCheck();
    assert.equal(vzFeierStart(), false);
    assert.equal(S.friendMoney.day, friendBonus(7));
    assert.equal(S.friendMoney.log.length, 1);
    assert.equal(scenes.length, 1);
    assert.equal(S.vz.g[7][0], 1);
  });
}

test('Gleichzeitige Freunde feiern zusammen, die Nachtserie bleibt getrennt', () => {
  const {S, me, friend, cel, ov, scenes, vzCheck, vzFeierStart, friendBonus} = setup();
  S.nbs.push({...friend, id:'jona', n:'Jona', ls:'1'});
  S.vz.f.jona = {d:addD(heute,-1),n:1};
  me.ls = me.ns = friend.ls = friend.ns = '1';
  vzCheck();
  ov.hidden=false;
  assert.equal(vzFeierStart(), false);
  ov.hidden=true;
  assert.equal(vzFeierStart(), true);
  assert.equal(scenes[0].length, 2);
  assert.equal(S.friendMoney.day, friendBonus(7)+friendBonus(2));
  cel.hidden=true;
  assert.equal(vzFeierStart(), true);
  assert.equal(scenes[1].length, 1);
  assert.equal(scenes[1][0].r, 207);
  assert.equal(S.friendMoney.night, friendBonus(7));
});

test('Beim Kontowechsel verschwindet die wartende Feier', () => {
  const {me, friend, vzCheck, vzFeierStart, vzFeierAus} = setup();
  me.ls = friend.ls = '1';
  vzCheck();
  vzFeierAus();
  assert.equal(vzFeierStart(), false);
});
