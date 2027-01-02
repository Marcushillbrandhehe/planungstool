import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const parts = ['interior/model', 'interior/rooms', 'interior/decor', 'collection/items', 'collection/rewards'];
const code = parts.map(p => readFileSync(new URL('../src/js/' + p + '.js', import.meta.url), 'utf8')).join('\n');
const {inIt, inEin, normHm, normVz, INR, vzRank} = runInNewContext(
  code + '\n({inIt, inEin, normHm, normVz, INR, vzRank})',
  {okD: d => Boolean(d), grO: null, vpNum: x => Math.round(x * 2) / 2}
);

test('Tag- und Nachtserien behalten ihre Kennungen und alle Materialstufen', () => {
  for (const night of [false, true]) {
    const ids = new Set();
    for (let day = 1; day <= 120; day++) {
      const r = vzRank(day, night);
      assert.equal(r, day + (night ? 200 : 0));
      const it = inIt('v' + r);
      assert.equal(it.t, 'b');
      assert.equal(it.p, 0);
      assert.equal(it.ro, 4);
      assert.equal(Boolean(it.li), night);
      assert.ok(it.w >= 90 && it.d >= 40 && it.h >= 70);
      for (const [left, right, back, front, z] of it.top) {
        assert.ok(-it.w / 2 <= left && left < right && right <= it.w / 2);
        assert.ok(-it.d / 2 <= back && back < front && front <= it.d / 2);
        assert.ok(z > 0 && z <= it.h);
      }
      ids.add(it.n);
    }
    assert.equal(ids.size, 120);
    assert.equal(vzRank(121, night), vzRank(91, night));
  }
});

test('Beim Umstieg bleiben Tisch, Funddatum und Stückzahlen erhalten, draußen belegte Stücke zählen mit', () => {
  const reward = [2, '2026-12-27', 'Alex'];
  const old = ['v1', 220, 210, 0, 0, 0, 76], table = ['esst', 220, 210, 1, 0, 0];
  const o = normHm(normVz({
    vz: {g: {1: reward}, p: [[1, 255, 330]]},
    hm: {v: 2, own: {esst: 1}, p: {kueche: [old, table, old]}}
  }));
  assert.deepEqual([...o.vz.g[1]], reward);
  const items = o.hm.p.kueche;
  assert.equal(items.length, 2);
  assert.deepEqual([...items[0]], table);
  assert.equal(items[1][0], 'v1');
  assert.ok(Math.abs(items[1][2] - table[2]) >= (inIt('v1').d + inIt('esst').d) / 2 - 1);
  assert.equal(items[1][6] || 0, 0);
  const saved = JSON.stringify(o.hm);
  assert.equal(JSON.stringify(normHm(o).hm), saved);
});

test('Ein volles Zimmer behält die vorhandenen Betten und das neue Möbel bleibt verfügbar', () => {
  const beds = [100, 333].flatMap(x => [109, 329].map(y => ['bett', x, y, 0, 0, 0]));
  const o = normHm(normVz({
    vz: {g: {30: [1, '2026-12-27', 'Alex']}},
    hm: {v: 2, own: {bett: 4}, p: {wohn: [['v30', 110, 112, 0, 0, 0, 50], ...beds]}}
  }));
  assert.equal(o.hm.p.wohn.length, 4);
  assert.ok(o.hm.p.wohn.every(e => e[0] === 'bett'));
  assert.equal(o.vz.g[30][0], 1);
});

test('Kücheninsel hat eine freie Arbeitsfläche, Design bleibt pro Exemplar unabhängig von Farbe und Höhe', () => {
  const it = inIt('insel');
  assert.equal(it.rm, 'kueche');
  assert.equal(it.p, 95);
  assert.ok(!it.night && !it.wa);
  assert.equal(it.top[0][4], it.h);
  for (const id of ['insel', 'sofa', 'v201', 'buch', 'bild']) {
    for (const style of [1, 2, 99]) {
      const e = inEin(INR.kueche, [id, 200, 150, 2, 1, 1, it.h, style]);
      assert.equal(e[3], 2);
      assert.equal(e[7], style === 99 ? undefined : style);
      if (id === 'buch') assert.equal(e[6], it.h);
    }
  }
});
