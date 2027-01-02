import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = ['auth', 'sign-in', 'sync'].map(name =>
  readFileSync(new URL('../src/js/account/' + name + '.js', import.meta.url), 'utf8')
).join('\n');
const copy = o => JSON.parse(JSON.stringify(o));
const state = (done = 0, more = {}) => ({tasks:[...Array(done)].map((_, i) => ({id:'t' + i, done:true})),
  days:{}, coinLog:[], st:{}, tab:'heute', ...more});

// Ein Browser mit eigenem Speicher und ein Konto in der Cloud. Alles andere ist stillgelegt.
// Keine Anmeldedaten, Firebase-Verbindungen oder Schreibzugriffe auf echte Konten.
function device(cloud) {
  const values = new Map(), server = {state:cloud && JSON.stringify(cloud), down:false};
  const localStorage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
  const idle = () => {}, same = x => x;
  // Seite öffnen: S kommt wie in start() aus dem Speicher des Browsers.
  const open = () => {
    const messages = [], ctx = {localStorage, KEY:'test', location:{hostname:'example.invalid'}, navigator:{onLine:true},
      document:{querySelector:() => null, getElementById:() => null}, console:{error:idle}, view:'heute', ui:{}, visiting:null,
      LA:{on:false}, LV:{on:false}, API:{off:[]}, normSet:same, g$:() => ({hidden:true}), toast:m => messages.push(m),
      setTimeout:(run, ms) => { if (!ms) run(); return 0; }, clearTimeout:idle, acPendingRemoval:() => false, acCleanup:idle, acTokenRender:idle, stGr:idle, S:null};
    for (const name of ('normDays normCoins normRep normNb normTasks normStk normScr normCal normStudy normVz normHm normVo normSt ' +
      'normWm normFw normBrk tutNorm closeDlg cityExit vzFeierAus paintInbox render apiCardUp friendBoot friendPublish').split(' ')) ctx[name] = idle;
    const page = runInNewContext(source + `
      accountPaint=()=>{};
      ({AC, acWhy, acSignOut, acUserChanged, acFlush, acConflictResolve,
        get state() {return S;},
        start(first) {const s=localStorage.getItem(KEY); S=s?JSON.parse(s):first; if(s)acSeenLoad(); else acForget(); AC.first=acKern(S);},
        change(fn) {fn(S); localStorage.setItem(KEY,JSON.stringify(S)); acTouch();},
        reset(s) {S=s; acForget(); localStorage.setItem(KEY,JSON.stringify(S)); acTouch();}})`, ctx);
    const user = {uid:'a', isAnonymous:false}, tx = {
      get:async ref => ({exists:() => !!server.state, data:() => ref === 'state' ? {state:server.state} : {}}),
      set:(ref, value) => { if (ref === 'state') server.state = value.state; }
    };
    page.AC.core = {db:{}, au:{currentUser:null}, B:{reload:idle, signOut:async au => { au.currentUser = null; }}, F:{
      doc:(...path) => path.at(-1) === 'state' ? 'state' : 'other', collection:() => 'other', query:same, orderBy:idle, limit:idle,
      onSnapshot:() => idle, serverTimestamp:idle,
      runTransaction:async (db, run) => {
        if (server.down) throw Object.assign(new Error('down'), {code:'resource-exhausted'});
        return run(tx);
      }
    }};
    return Object.assign(page, {messages, login:async () => {
      page.AC.core.au.currentUser = user;
      page.acUserChanged(user);
      await new Promise(resolve => setImmediate(resolve));
      await new Promise(resolve => setImmediate(resolve));
    }});
  };
  return {open, server, values, cloud:() => JSON.parse(server.state)};
}
// Erster Besuch: Anmelden und den Stand aus der Cloud laden.
async function synced(cloud = state(2)) {
  const d = device(cloud), page = d.open();
  page.start(state());
  await page.login();
  assert.equal(page.AC.session.ready, true);
  return {d, page};
}
async function outage() {
  const {d} = await synced();
  d.server.down = true;
  const page = d.open();
  page.start(); await page.login();
  assert.equal(page.AC.session.loadError, true);
  return {d, page};
}
async function reopen(d) {
  d.server.down = false;
  const page = d.open();
  page.start(); await page.login();
  return page;
}

test('Änderungen aus einem Ausfall überstehen das Neuladen und gehen in die Cloud', async () => {
  const {d, page} = await outage();
  page.change(S => S.tasks.push({id:'neu', done:true}));
  const next = await reopen(d);
  assert.equal(next.AC.conflict, '');
  assert.equal(next.state.tasks.length, 3);
  assert.equal(await next.acFlush(next.AC.session), true);
  assert.equal(d.cloud().tasks.length, 3);
});

test('Hat sich die Cloud inzwischen geändert, entscheidet die Person', async () => {
  const {d, page} = await outage();
  page.change(S => S.tasks.push({id:'neu', done:true}));
  d.server.state = JSON.stringify(state(5));
  const next = await reopen(d);
  assert.ok(next.AC.conflict);
  assert.equal(next.messages.length, 1);
  assert.equal(next.state.tasks.length, 3);
  assert.equal(d.cloud().tasks.length, 5);
  // Auch nach weiterem Neuladen bleibt die Frage offen, statt still zu entscheiden.
  assert.ok((await reopen(d)).AC.conflict);
});

test('Ohne eigene Änderungen gilt weiter die Cloud, ohne Nachfrage', async () => {
  const {d} = await synced();
  d.server.state = JSON.stringify(state(5));
  const next = await reopen(d);
  assert.equal(next.AC.conflict, '');
  assert.equal(next.state.tasks.length, 5);
});

test('Abmelden, alles löschen und wieder anmelden leert das Konto nicht', async () => {
  const {d, page} = await synced();
  await page.acSignOut();
  page.reset(state());
  await page.login();
  assert.equal(page.state.tasks.length, 2);
  await page.acFlush(page.AC.session);
  assert.equal(d.cloud().tasks.length, 2);
});

test('Alles löschen während eines Ausfalls leert das Konto nicht ungefragt', async () => {
  const {d, page} = await outage();
  page.reset(state());
  const next = await reopen(d);
  assert.ok(next.AC.conflict);
  await next.acFlush(next.AC.session);
  assert.equal(d.cloud().tasks.length, 2);
  next.acConflictResolve(true);
  assert.equal(next.state.tasks.length, 2);
});

test('Wer abgemeldet weiterarbeitet, wird beim Anmelden gefragt', async () => {
  const {d, page} = await synced();
  await page.acSignOut();
  page.change(S => S.tasks.push({id:'gast', done:true}));
  await page.login();
  assert.ok(page.AC.conflict);
  assert.equal(d.cloud().tasks.length, 2);
});

test('Ein zweites Fenster mit altem Stand überschreibt das erste nicht', async () => {
  const {d, page} = await synced();
  d.server.down = true;
  const old = d.open();
  old.start(); await old.login();
  d.server.down = false;
  page.change(S => S.tasks.push({id:'eins', done:true}));
  await page.acFlush(page.AC.session);
  old.change(S => S.tasks.push({id:'zwei', done:true}));
  const next = await reopen(d);
  assert.ok(next.AC.conflict);
  assert.ok(d.cloud().tasks.some(t => t.id === 'eins'));
});

test('Eine Änderung direkt nach dem Öffnen geht nicht verloren', async () => {
  const {d} = await synced();
  const page = d.open();
  page.start();
  page.change(S => S.tasks.push({id:'schnell', done:true}));
  await page.login();
  assert.equal(page.AC.conflict, '');
  await page.acFlush(page.AC.session);
  assert.equal(d.cloud().tasks.length, 3);
});

test('Nur den Bereich wechseln, bevor die Anmeldung fertig ist, führt zu keiner Nachfrage', async () => {
  const {d} = await synced();
  d.server.state = JSON.stringify(state(5));
  const page = d.open();
  page.start();
  page.change(S => { S.tab = 'rueck'; });
  await page.login();
  assert.equal(page.AC.conflict, '');
  assert.equal(page.state.tasks.length, 5);
});

test('Stand aus einer älteren Fassung: nur bei fehlenden Einträgen wird gefragt', async () => {
  const booking = {d:'2027-01-02', t:'04:10', n:-20, w:'Bank'};
  for (const [local, cloud, ask] of [
    [state(3), state(2), true],
    [state(2, {coinLog:[booking]}), state(2), true],
    [state(2, {coinLog:[booking]}), state(5, {coinLog:[{...booking, t:'05:00'}, booking]}), false],
    [state(2, {tasks:[...state(2).tasks, {id:'neu', created:'2027-01-02'}]}), state(2, {coinLog:[booking]}), true],
    [state(2, {tasks:[...state(2).tasks, {id:'alt', created:'2027-01-01'}]}), state(2, {coinLog:[booking]}), false],
    [state(1), state(2), false]
  ]) {
    const d = device(cloud);
    d.values.set('test', JSON.stringify(local)); d.values.set('test-owner', 'a');
    const page = await reopen(d);
    assert.equal(!!page.AC.conflict, ask);
    if (!ask) assert.deepEqual(copy([page.state.tasks, page.state.coinLog]), [cloud.tasks, cloud.coinLog]);
  }
});

test('Der Hinweis nennt den Grund statt pauschal die Internetverbindung', () => {
  const {acWhy} = device().open();
  assert.match(acWhy({code:'resource-exhausted'}), /Kontingent für heute/);
  assert.match(acWhy({code:'permission-denied'}), /abgelehnt/);
  assert.match(acWhy(new TypeError('x')), /TypeError: x/);
});
