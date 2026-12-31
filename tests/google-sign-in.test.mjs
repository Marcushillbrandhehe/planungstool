import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Wie im Browser teilen sich die Dateien einen gemeinsamen Skriptbereich.
// Keine Anmeldedaten, Firebase-Verbindungen oder Schreibzugriffe auf echte Konten.
const source = ['auth', 'sign-in', 'sync'].map(name =>
  readFileSync(new URL('../src/js/account/' + name + '.js', import.meta.url), 'utf8')
).join('\n');

function fixture() {
  const values = new Map(), calls = [];
  const localStorage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  };
  const ctx = {localStorage, KEY:'test', location:{hostname:'example.invalid'}};
  const api = runInNewContext(source + '\n({AC, acGoogleLogin, acRememberLocal, acGuestBackup, acErr})', ctx);
  const au = {currentUser:{uid:'guest',isAnonymous:true}, authStateReady:async()=>{}};
  const credential = {};
  const B = {
    GoogleAuthProvider: class {static credentialFromError(e) {return e.credential ?? null;}},
    linkWithPopup: async user => { calls.push('link'); return user.uid; },
    signInWithPopup: async auth => { assert.equal(auth,au); calls.push('popup'); },
    signInWithCredential: async (auth,token) => {
      assert.equal(auth,au); assert.equal(token,credential); calls.push('credential');
    }
  };
  api.AC.core = {au};
  const failLink = (code,token=credential) => {
    B.linkWithPopup = async () => { calls.push('link'); throw Object.assign(new Error('private'),{code,credential:token}); };
  };
  return {...api, au, calls, failLink, localStorage, login:direct=>api.acGoogleLogin(B,au,direct)};
}

test('Standardanmeldung und Aufwertung eines neuen Gastkontos', async () => {
  const f=fixture();
  assert.equal(await f.login(),'guest');
  f.au.currentUser=null;
  await f.login();
  assert.deepEqual(f.calls,['link','popup']);
});

test('Vorhandenes Google-Konto verwendet die Bestätigung ohne zweites Fenster', async () => {
  const f=fixture();
  f.failLink('auth/credential-already-in-use');
  await f.login();
  assert.deepEqual(f.calls,['link','credential']);
});

test('Fehlende Bestätigung erfordert einen neuen Klick, ohne erneute Verknüpfung', async () => {
  const f=fixture();
  f.failLink('auth/credential-already-in-use',null);
  await assert.rejects(f.login(),{code:'auth/credential-already-in-use'});
  assert.deepEqual(f.calls,['link']);
  await f.login(true);
  assert.deepEqual(f.calls,['link','popup']);
});

test('Andere Fehler lösen keinen Kontowechsel aus und verraten keine Serverdetails', async () => {
  for(const code of ['auth/account-exists-with-different-credential','auth/network-request-failed','auth/popup-closed-by-user']) {
    const f=fixture();
    f.failLink(code);
    await assert.rejects(f.login(),{code});
    assert.deepEqual(f.calls,['link']);
    assert.doesNotMatch(f.acErr({code,message:'private'},true),/private|fehlgeschlagen/);
  }
  assert.match(fixture().acErr({code:'auth/unknown-error'},true),/auth\/unknown-error/);
});

test('Gastkopie bleibt beim erneuten Anmelden erhalten und ist nur im passenden Profil verfügbar', () => {
  const f=fixture();
  f.AC.user=f.au.currentUser={uid:'one'};
  assert.equal(f.acRememberLocal('one','guest','cloud'),true);
  assert.equal(f.acRememberLocal('one','newer','cloud'),false);
  assert.equal(f.acGuestBackup(),'guest');
  f.AC.user=f.au.currentUser={uid:'two'};
  assert.equal(f.acRememberLocal('two','one-data','two-data'),false);
  assert.equal(f.acGuestBackup(),'');
  f.AC.user=f.au.currentUser={uid:'one'};
  assert.equal(f.acGuestBackup(),'guest');
  f.au.currentUser=null;
  assert.equal(f.acGuestBackup(),'');
});

test('Fehlende Speicherkapazität verhindert den Wechsel des lokalen Besitzers', () => {
  const f=fixture();
  f.localStorage.setItem=()=>{throw new Error('full');};
  assert.throws(()=>f.acRememberLocal('one','guest','cloud'),/full/);
  assert.equal(f.localStorage.getItem('test-owner'),null);
});
