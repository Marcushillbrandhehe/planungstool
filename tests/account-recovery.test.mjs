import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = ['auth', 'sync'].map(name =>
  readFileSync(new URL('../src/js/account/' + name + '.js', import.meta.url), 'utf8')
).join('\n');

function fixture() {
  const values = new Map();
  const localStorage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
  return runInNewContext(source + '\n({AC, acWhy, acMark, acSynced, acHash})',
    {localStorage, navigator:{onLine:true}, KEY:'test', location:{hostname:'example.invalid'}});
}

test('Offene Änderungen bleiben über das Neuladen hinweg vermerkt', () => {
  const f = fixture();
  f.acMark('a', '{"coins":1}', false);
  f.acMark('a', '', true);
  assert.equal(f.acSynced('a').open, 1);
  assert.equal(f.acSynced('a').base, f.acHash('{"coins":1}'));
  assert.equal(f.acSynced('b'), null);
});

test('Ohne gesicherten lokalen Stand gilt der Vermerk nicht', () => {
  const f = fixture();
  f.acMark('a', '{}', false);
  f.AC.stored = false;
  f.acMark('a', '', true);
  assert.equal(f.acSynced('a'), null);
});

test('Der Hinweis nennt den Grund statt pauschal die Internetverbindung', () => {
  const {acWhy} = fixture();
  assert.match(acWhy({code:'resource-exhausted'}), /Kontingent für heute/);
  assert.match(acWhy({code:'permission-denied'}), /abgelehnt/);
  assert.match(acWhy(new TypeError('x')), /TypeError: x/);
});
