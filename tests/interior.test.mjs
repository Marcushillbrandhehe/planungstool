import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const parts = ['interior/model', 'interior/rooms', 'interior/styles', 'interior/forms', 'interior/decor', 'interior/navigation', 'interior/inventory', 'collection/items', 'collection/rewards'];
const code = parts.map(p => readFileSync(new URL('../src/js/' + p + '.js', import.meta.url), 'utf8')).join('\n');
const {inIt, inEin, normHm, normVz, INR, vzRank, IN_STYLES, INI, inStyleOwned, inFormNames} = runInNewContext(
  code + '\n({inIt, inEin, normHm, normVz, INR, vzRank, IN_STYLES, INI, inStyleOwned, inFormNames})',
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

test('Alle Möbel und Serienmodelle bieten drei Bauformen unabhängig vom Stil an', () => {
  const items = INI.filter(it => it.g === 'moebel' || it.id === 'himmel');
  for (const night of [true, false]) for (let day = 1; day <= 120; day++) {
    items.push(inIt('v' + vzRank(day, night)));
  }
  for (const it of items) {
    assert.equal(new Set(inFormNames(it)).size, 2, it.id);
    for (const form of [1, 2]) {
      const e = inEin(INR.wohn, [it.id, 180, 160, 1, 0, 0, 0, 6, form]);
      assert.deepEqual([...e.slice(3)], [1, 0, 0, 0, 6, form]);
    }
  }
  assert.equal(inEin(INR.wohn, ['sofa', 10, 10, 1, 0, 0, 0, 1, 99])[8], undefined);
});

test('Die ersten drei Stile sind kostenlos, weitere kosten nur einmal Taler für das gesamte Haus', () => {
  const S = {hm: {styles: []}, coins: 50, ncoins: 50}, log = [];
  const unlock = runInNewContext(code + '\ninStyleUnlock', {
    S, inPay: (n, night) => { S[night ? 'ncoins' : 'coins'] -= n; },
    coinLog: (n, label) => log.push([n, label])
  });
  assert.equal(IN_STYLES.length, 9);
  IN_STYLES.forEach(({price, name}, i) => {
    const before = S.coins;
    assert.equal(inStyleOwned(S.hm, i), i < 3);
    assert.equal(unlock(i), i >= 3);
    assert.equal(unlock(i), false);
    assert.equal(inStyleOwned(S.hm, i), true);
    assert.equal(S.coins, before - price);
    if (price) assert.deepEqual(log.at(-1), [-price, 'Möbeldesign „' + name + '“']);
  });
  assert.equal(S.ncoins, 50);
  assert.equal(log.length, 6);
  assert.equal(unlock(99), false);
});

test('Zu wenig Guthaben verändert weder Besitz noch Talerstand', () => {
  const S = {hm: {styles: []}, coins: 3, ncoins: 999};
  const unlock = runInNewContext(code + '\ninStyleUnlock', {S});
  assert.equal(unlock(3), false);
  assert.deepEqual(S, {hm: {styles: []}, coins: 3, ncoins: 999});
});

test('Gekaufte Stile und die Bauform pro Möbel bleiben nach dem Laden erhalten', () => {
  const saved = {hm: {v: 2, styles: [5, 5, 2, 55, '8'], own: {sofa: 2, insel: 1}, p: {
    wohn: [['sofa', 210, 80, 2, 0, 0, 0, 5, 1], ['sofa', 210, 250, 1, 0, 0, 0, 2, 2]],
    kueche: [['insel', 200, 190, 1, 0, 0, 0, 8, 2]]
  }}};
  const {hm} = normHm(saved);
  assert.deepEqual([...hm.styles], [5]);
  assert.deepEqual([...hm.p.wohn[0].slice(7)], [5, 1]);
  assert.deepEqual([...hm.p.wohn[1].slice(7)], [2, 2]);
  assert.deepEqual([...hm.p.kueche[0].slice(7)], [0, 2]);
  const again = normHm(JSON.parse(JSON.stringify(saved))).hm;
  assert.equal(JSON.stringify(again), JSON.stringify(hm));
});

test('Alle Zimmer zeigen ihre passenden Möbel zuerst und behalten das restliche Angebot', () => {
  const {inRoomGroups} = runInNewContext(code + '\n({inRoomGroups})', {
    inItems: t => INI.filter(it => it.g === t), INTAB: [['moebel', 'Möbel']]
  });
  const all = INI.filter(it => it.g === 'moebel').map(it => it.id).sort();
  for (const [room, first] of Object.entries({wohn: 'sofa', lern: 'desk', kueche: 'insel', schlaf: 'bett', dach: 'sitz', turm: 'sessel'})) {
    const groups = inRoomGroups(INR[room], 'moebel', [], []);
    assert.equal(groups[0][1][0].id, first, room);
    assert.deepEqual(Array.from(groups.flatMap(g => g[1]), it => it.id).sort(), Array.from(all));
  }
  const kitchen = inRoomGroups(INR.kueche, 'moebel', [inIt('v1'), inIt('v6')], []);
  assert.ok(kitchen[0][1].some(it => it.id === 'v6'));
  assert.ok(!kitchen[0][1].some(it => it.id === 'v1'));
});

test('Inventar zählt doppelte Geschenke und zieht ein ausgestelltes Exemplar genau einmal ab', () => {
  const S = {vz: {g: {1: [2, '2026-01-01', 'Alex']}, s: 0}};
  let available = 2;
  const {inStoredGift, vzShown} = runInNewContext(code + '\n({inStoredGift, vzShown})', {
    S, vpFree: () => available
  });
  assert.equal(vzShown(), 0);
  assert.equal(inStoredGift(1), 2);
  S.vz.s = 1;
  assert.equal(vzShown(), 1);
  assert.equal(inStoredGift(1), 1);
  available--;
  assert.equal(inStoredGift(1), 0);
  S.vz.s = -1;
  assert.equal(inStoredGift(1), 1);
});

test('Ins Haus kommt genau die gewählte Lesebank, auch bei einer weiteren im Inventar', () => {
  const other = [1, 142, 390], selected = [1, 535, 401];
  const S = {vz: {g: {1: [3]}, s: 0, p: [other, selected]}, hm: {p: {wohn: []}}};
  const {inAdd, inStoredGift, inReleaseGift} = runInNewContext(
    code + '\n({inAdd, inStoredGift, inReleaseGift})', {
      S, ui: {in: 'wohn'}, owns: () => false, tuPl: () => [], inClear() {},
      iBx: (rotation, box) => { assert.equal(rotation, 0); return box; },
      vpFree: () => 3 - S.vz.p.length - S.hm.p.wohn.length
    });
  assert.equal(inAdd('v1', {x: 240, y: 210}, 1), 0);
  assert.deepEqual(S.vz.p, [other]);
  assert.equal(S.hm.p.wohn[0][0], 'v1');
  assert.equal(inStoredGift(1), 1);
  assert.equal(inReleaseGift(1, 1), false);
  assert.equal(inReleaseGift(1, 0), true);
  assert.equal(inStoredGift(1), 2);
  assert.equal(S.vz.p.length, 0);
});

test('Bei vollem Zimmer bleibt die Lesebank auf dem Grundstück', () => {
  const bench = [1, 412, 387];
  const S = {vz: {p: [bench]}, hm: {p: {wohn: Array(40).fill(['bett'])}}};
  const {inAdd} = runInNewContext(code + '\n({inAdd})', {S, ui: {in: 'wohn'}, toast() {}});
  assert.equal(inAdd('v1', null, 0), -1);
  assert.deepEqual(S.vz.p, [bench]);
});

test('Alle drei Fischgrätböden bleiben nach dem Kauf in mehreren Zimmern auswählbar', () => {
  for (const id of ['honig', 'esche', 'rauch']) {
    const f = {wohn: id, lern: id};
    const b = {['f-' + id]: '2027-01-02'};
    const {hm} = normHm({hm: {v: 2, f, b}});
    assert.equal(hm.f.wohn, id);
    assert.equal(hm.f.lern, id);
    assert.equal(hm.b['f-' + id], b['f-' + id]);
    assert.equal(normHm({hm: {v: 2, f}}).hm.f.wohn, INR.wohn.floor);
  }
});

test('Nussbaum Gold bleibt nach dem Kauf erhalten, das Lernzimmer behält sein klassisches Parkett', () => {
  const input = {hm: {v: 2, f: {wohn: 'salon'}, b: {'f-salon': '2027-01-02'}}};
  const {hm} = normHm(input);
  assert.equal(hm.f.wohn, 'salon');
  assert.equal(hm.f.lern, 'fisch');
  assert.equal(normHm({hm: {...hm, b: {}}}).hm.f.wohn, INR.wohn.floor);
});

test('Verschieben der Vorschau ändert erst beim Aufstellen den Raum und gibt die Lesebank im Garten frei', () => {
  const S = {coins: 50, vz: {g: {1: [1]}, s: 0, p: [[1, 142, 390]]}, hm: {p: {wohn: []}}};
  const ui = {in: 'wohn', ig: 'v1', igp: {x: 150, y: 180, outside: 0}};
  let saves = 0;
  const {inSetz, inPlace} = runInNewContext(code + '\n({inSetz, inPlace})', {
    S, ui, view: 'haus', owns: id => id !== 'win', tuPl: () => [], iBx: (_, box) => box,
    inPrev: () => ui.ig ? {it: inIt(ui.ig)} : null, inMasAn() {}, inClear() { ui.ig = ''; ui.igp = null; },
    inFoc() {}, render() {}, save() { saves++; }
  });
  const before = JSON.stringify(S);
  inSetz(-1, ['v1', 240, 210, 0, 0, 0]);
  assert.equal(JSON.stringify(S), before);
  assert.equal(saves, 0);
  inPlace();
  inPlace();
  assert.equal(saves, 1);
  assert.equal(S.vz.p.length, 0);
  assert.equal(S.hm.p.wohn.length, 1);
  assert.deepEqual([...S.hm.p.wohn[0]].slice(0, 3), ['v1', 240, 210]);
  assert.equal(S.coins, 50);
});
