import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../src/js/city/access.js', import.meta.url), 'utf8');
const missing = (AC, signed = true, host = true) => runInNewContext(source + '\ncityMissing()', {
  AC: {known:true, conflict:'', apiError:'', ...AC}, acSigned:() => signed, liveHost:() => host
});

test('Die Stadt öffnet sich nur mit geladenem Konto und Benutzernamen', () => {
  assert.equal(missing({session:{ready:true, handle:'alex'}}), '');
  assert.equal(missing({session:{ready:true, friendsReady:true, handle:''}}), 'name');
});

test('Während des Ladens wird gewartet, statt eine Anmeldung zu verlangen', () => {
  assert.equal(missing({known:false}, false), 'wait');
  assert.equal(missing({session:{}}), 'wait');
  assert.equal(missing({session:{ready:true}}), 'wait');
});

test('Jede andere Ursache bekommt ihren eigenen Hinweis', () => {
  assert.equal(missing({}, false), 'login');
  assert.equal(missing({bootError:true}), 'net');
  assert.equal(missing({session:{loadError:true}}), 'net');
  assert.equal(missing({session:{ready:true, friendError:true}}), 'net');
  // Die eigene Stadt hängt nicht an der Freundesliste.
  assert.equal(missing({session:{ready:true, handle:'alex', friendError:true}}), '');
  assert.equal(missing({conflict:'{}', session:{ready:true, handle:'alex'}}), 'conflict');
  assert.equal(missing({apiError:'Speicher voll', session:{}}), 'stop');
  assert.equal(missing({}, true, false), 'page');
});
