// Live-Nachbarn: anonym anmelden, eigenes Grundstück unter plots/{uid} ablegen, Nachbarn mit onSnapshot verfolgen
function liveHost() { return !inArtifact && ((location.protocol === 'https:' && /(\.github\.io|\.web\.app|\.firebaseapp\.com)$/.test(location.hostname)) || (location.protocol === 'http:' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname))); }
function lsave() { try { localStorage.setItem(LKEY, JSON.stringify(LV)); } catch (e) {} }
function hhmm(ms) { const d = new Date(ms); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function liveBoot() {
  let o = {}; try { o = JSON.parse(localStorage.getItem(LKEY)) || {}; } catch (e) {}
  LV = {on: o.on === true, uid: typeof o.uid === 'string' ? o.uid : '', del: o.del === true};
  if (liveHost() && (LV.on || LV.del || S.nbs.some(n => n.lid))) setTimeout(liveInit, 300);
}
function liveInit() {
  if (!liveHost()) return Promise.resolve(false);
  if (live.ready) return live.ready;
  live.st = 'load'; renderLive(true);
  live.ready = (async () => {
    try {
      if (!live.k) { const c = await acCore(); live.k = {B:c.B,F:c.F,au:c.au,db:c.db}; }
      const {B, F, au, db} = live.k;
      await au.authStateReady();
      if (!au.currentUser) await B.signInAnonymously(au);
      live.fs = F; live.db = db; live.uid = au.currentUser.uid; live.st = 'ready'; live.err = '';
    } catch (e) { live.st = 'fail'; }
    liveAfter();
    return live.st === 'ready';
  })();
  return live.ready;
}
function liveAfter() {
  if (live.st === 'ready') {
    if (LV.on) {
      if (LV.uid && LV.uid !== live.uid) toast('Dieser Browser hat eine neue Live-ID. Schick sie deinen Freunden noch einmal.');
      if (LV.uid !== live.uid) { LV.uid = live.uid; lsave(); }
      liveTouch(true);
    } else if (LV.del) liveDelete();
    liveFollow();
  }
  renderLive(true);
}
function liveKick() {
  if (liveHost() && (LV.on || S.nbs.some(n => n.lid))) liveInit().then(ok => { if (ok) { liveFollow(); liveTouch(); renderLive(true); } });
  else liveFollow();
}
function liveDelete() {
  if (live.st !== 'ready') return;
  live.fs.deleteDoc(live.fs.doc(live.db, 'plots', live.uid)).then(() => { if (!LV.on && LV.del) { LV.del = false; lsave(); } }, () => {});
}
// höchstens alle LIVE_GAP Millisekunden und nur, wenn sich das Grundstück geändert hat
function liveTouch(soon) {
  if (!LV.on || live.st !== 'ready' || (live.timer && !soon)) return;
  clearTimeout(live.timer);
  live.timer = setTimeout(livePush, Math.max(soon ? 200 : 2000, live.lastAt + LIVE_GAP - Date.now()));
}
async function livePush() {
  if(AC.removing==='data'||acPendingRemoval(live.uid)) return;
  live.timer = 0;
  if (AC.session?.handle || !LV.on || live.st !== 'ready') return;
  const o = nbObj(); delete o.at;
  const key = JSON.stringify(o);
  if (key === live.lastKey) return;
  o.at = Date.now();
  let p = JSON.stringify(o);
  while (p.length > 20000 && o.ch.length) { o.ch.pop(); p = JSON.stringify(o); }
  live.lastAt = Date.now();
  try {
    await live.fs.setDoc(live.fs.doc(live.db, 'plots', live.uid), {v: 1, p, at: live.fs.serverTimestamp()});
    if (LV.on) { live.lastKey = key; live.err = ''; }
  } catch (e) { live.err = 'Hochladen hat gerade nicht geklappt. Neuer Versuch in 30 Sekunden.'; liveTouch(); }
  renderLive();
}
function liveFollow() {
  if (live.st !== 'ready') return;
  const want = new Set(S.nbs.map(n => n.lid).filter(Boolean));
  Object.keys(live.subs).forEach(k => { if (!want.has(k)) { live.subs[k](); delete live.subs[k]; delete live.nst[k]; } });
  want.forEach(k => {
    if (live.subs[k]) return;
    live.subs[k] = live.fs.onSnapshot(live.fs.doc(live.db, 'plots', k), snap => liveIn(k, snap), () => { delete live.subs[k]; live.nst[k] = 'err'; nbSwap(k); });
  });
}
function liveIn(k, snap) {
  const i = S.nbs.findIndex(n => n.lid === k); if (i < 0) return;
  if (!snap.exists()) { live.nst[k] = 'gone'; nbSwap(k); return; }
  let nb = null; try { nb = normNbOne(JSON.parse(String(snap.data().p || ''))); } catch (e) { nb = null; }
  if (!nb || nb.id === S.nbId) { live.nst[k] = 'err'; nbSwap(k); return; }
  nb.lid = k; live.nst[k] = 'live';
  const o = S.nbs[i], old = o.id; S.nbs[i] = nb; const vz = vzCheck(); save(); nbSwap(k, old); faSync();
  vzTab(); fwDue(); if (vz) vzPlan();
  fwNews(o, nb);
  if (view === 'haus' && ui.hv === 'vz' && document.getElementById('ov').hidden) vzRedraw();
}
async function liveAddId(k, f) {
  if (!liveHost()) { toast('Live-IDs funktionieren nur auf deiner eigenen PlayDo-Seite. Hier brauchst du den Code.'); return; }
  const has = () => S.nbs.find(n => n.lid === k);
  if (has()) { toast('Das Grundstück von ' + has().n + ' siehst du schon live.'); return; }
  if (!(await liveInit())) { toast('Keine Verbindung zu Firebase. Versuch es gleich noch einmal.'); return; }
  if (k === live.uid) { toast('Das ist deine eigene Live-ID.'); return; }
  if (has()) return;
  let nb = null, none = false;
  try { const snap = await live.fs.getDoc(live.fs.doc(live.db, 'plots', k)); if (!snap.exists()) none = true; else nb = normNbOne(JSON.parse(String(snap.data().p || ''))); } catch (e) { nb = null; }
  if (none) { toast('Zu dieser Live-ID ist gerade kein Grundstück geteilt. Hat die Person „Live teilen“ eingeschaltet?'); return; }
  if (!nb) { toast('Mit dieser Live-ID hat es nicht geklappt. Prüf, ob sie vollständig ist.'); if (f) f.focus(); return; }
  if (nb.id === S.nbId) { toast('Das ist dein eigenes Grundstück.'); return; }
  if (has()) return;
  const i = S.nbs.findIndex(n => n.id === nb.id);
  if (i < 0 && S.nbs.length >= 30) { toast('Du kannst bis zu 30 Grundstücke per Code oder Live-ID hinzufügen.'); return; }
  nb.lid = k; live.nst[k] = 'live';
  if (i >= 0) S.nbs[i] = nb; else S.nbs.push(nb);
  ui.nbIn = ''; save(); render(); liveFollow();
  toast('Grundstück von ' + nb.n + (i >= 0 ? ' ist jetzt live verbunden.' : ' hinzugefügt. Ab jetzt siehst du es live.'));
}
function liveStart() {
  const nm = document.getElementById('nb-name'); if (nm) S.nbName = nm.value.trim().slice(0, 30);
  if (!S.nbName) { const cb = document.getElementById('lv-on'); if (cb) cb.checked = false; toast('Trag zuerst deinen Namen ein, damit deine Freunde wissen, wessen Grundstück das ist.'); if (nm) nm.focus(); return; }
  if (!S.nbId) S.nbId = (uid() + uid() + uid()).slice(0, 16);
  LV.on = true; LV.del = false; lsave(); live.lastKey = ''; live.err = ''; save();
  if (ui.nbCode) { ui.nbCode = ''; const w = document.getElementById('nb-outw'); if (w) w.remove(); }
  renderLive();
  liveInit().then(ok => {
    if (!ok || !LV.on) return;
    if (LV.uid !== live.uid) { LV.uid = live.uid; lsave(); }
    liveTouch(true); renderLive();
    toast('Live teilen ist an. Schick deinen Freunden deine Live-ID oder einen neuen Code.');
  });
}
function liveStop(quiet) {
  LV.on = false; LV.del = true; lsave(); clearTimeout(live.timer); live.timer = 0; live.lastKey = ''; live.err = '';
  if (ui.nbCode) { ui.nbCode = ''; const w = document.getElementById('nb-outw'); if (w) w.remove(); }
  liveDelete(); renderLive();
  if (!quiet) toast('Live teilen ist aus. Dein Grundstück wird bei Firebase gelöscht.');
}
function liveCard() {
  if(AC.session?.handle)return '<p class="mute small">Mit deinem Benutzernamen teilst du dein Grundstück nur mit bestätigten Freunden. Du kannst weiterhin Codes oder Live-IDs empfangen und selbst einen einmaligen Code verschicken.</p>';
  if (!liveHost()) return '';
  const on = LV.on, st = live.st;
  let msg = '', bad = false;
  if (st === 'load' || (on && st === 'off')) msg = 'Verbinde mit Firebase …';
  else if (st === 'fail') { msg = 'Keine Verbindung zu Firebase. Die Codes funktionieren weiter.'; bad = true; }
  else if (on && st === 'ready') {
    if (live.err) { msg = live.err; bad = true; }
    else msg = live.lastKey ? 'Zuletzt hochgeladen um ' + hhmm(live.lastAt) + '. Neue Änderungen folgen nach spätestens 30 Sekunden.' : 'Dein Grundstück wird gleich hochgeladen.';
  }
  return '<section class="card nblivec' + (on ? ' on' : '') + '" id="nblive"><div class="lvhead"><h2>Live-Freigabe</h2><label class="chk lvsw"><input type="checkbox" id="lv-on"' + (on ? ' checked' : '') + (st === 'load' ? ' disabled' : '') + '> Live teilen</label></div>' +
    '<p>' + (on ? 'Dein Grundstück liegt jetzt bei Firebase (Google, Standort EU). Wer deine Live-ID hat, sieht jede Änderung nach wenigen Sekunden.' : 'Schalt es ein, dann sehen Freunde mit deiner Live-ID jede Änderung nach wenigen Sekunden. Dafür kommt dein Grundstück zu Firebase (Google, Standort EU).') + '</p>' +
    '<p class="mute small">Geteilt wird dasselbe wie im Code. Aufgabenliste, Schlaf und Einstellungen bleiben bei dir. Ausschalten löscht dein Grundstück bei Firebase.</p>' +
    (on && live.uid ? '<div class="lvid"><label for="lv-id">Deine Live-ID</label><div class="lvrow"><input id="lv-id" readonly value="' + esc(live.uid) + '"><button type="button" class="btn" data-act="lvcopy">Kopieren</button></div><p class="mute small">Auch dein Code enthält jetzt die Live-ID. Wer ihn einfügt, sieht dich ab dann live.</p></div>' : '') +
    (msg ? '<p class="lvst' + (bad ? ' bad' : '') + '" role="status">' + esc(msg) + (st === 'fail' ? ' <button type="button" class="link" data-act="lvretry">Seite neu laden</button>' : '') + '</p>' : '') + '</section>';
}
function nbLive(nb) {
  if (!nb.lid) return '';
  const s = live.nst[nb.lid];
  let t = '';
  if (!liveHost()) t = 'Mit Live-ID verbunden. Live siehst du es auf deiner eigenen PlayDo-Seite.';
  else if (live.st === 'fail') t = 'Gerade keine Verbindung. Du siehst den letzten Stand.';
  else if (live.st !== 'ready' || !s) t = 'Verbinde …';
  else if (s === 'gone') t = 'Teilt gerade nicht live. Du siehst den letzten Stand.';
  else if (s === 'err') t = 'Die Live-Verbindung klappt gerade nicht. Du siehst den letzten Stand.';
  return t ? '<p class="nblv small mute">' + t + '</p>' : '';
}
// nur die betroffenen Teile neu zeichnen, damit Eingaben und Fokus erhalten bleiben
function renderLive(all) {
  if (view !== 'haus' || ui.hv !== 'nb') return;
  const c = document.getElementById('nblive');
  if (c) {
    const a = document.activeElement, f = a && c.contains(a) ? (a.id || a.dataset.act || '') : '';
    const t = document.createElement('div'); t.innerHTML = liveCard(); const n = t.firstElementChild;
    if (n) { c.replaceWith(n); if (f) { const e = document.getElementById(f) || n.querySelector('[data-act="' + f + '"]'); if (e) e.focus({preventScroll: true}); } }
  }
  if (all) S.nbs.forEach(nb => { if (nb.lid) nbSwap(nb.lid); });
}
function nbSwap(k, oldId) {
  if (view !== 'haus' || ui.hv !== 'nb') return;
  const i = S.nbs.findIndex(n => n.lid === k); if (i < 0) return;
  const id = oldId || S.nbs[i].id, el = Array.from(document.querySelectorAll('.nbcard')).find(e => e.dataset.nbid === id);
  if (!el) return;
  const d = el.querySelector('details'), open = !!(d && d.open), a = document.activeElement;
  const foc = a && el.contains(a) ? (a.dataset.act || (a.tagName === 'SUMMARY' ? 'summary' : '')) : '';
  if (fwNb(S.nbs[i])) fwShare();
  const t = document.createElement('div'); t.innerHTML = nbCard(S.nbs[i], i); const ne = t.firstElementChild;
  el.replaceWith(ne); fwKick();
  visitRefresh();
  if (open) { const nd = ne.querySelector('details'); if (nd) nd.open = true; }
  if (foc) { const x = foc === 'summary' ? ne.querySelector('summary') : ne.querySelector('[data-act="' + foc + '"]'); if (x) x.focus({preventScroll: true}); }
}

