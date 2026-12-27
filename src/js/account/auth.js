// Live-Nachbarn über Firebase. Nur auf der eigenen Seite (z. B. GitHub Pages), nicht in der Claude-Ansicht und nicht als Datei ohne Internet.
// Diese Werte sind bei Firebase öffentlich vorgesehen; die Daten schützen die Firestore-Regeln (nur eigenes Grundstück schreiben, keine Liste).
const FB_CFG = {apiKey: 'AIzaSyBJA7O6f0V-Lqx-ynFOO12iG_nxP7Df_5k', authDomain: 'planungstool-nachbarn.firebaseapp.com', projectId: 'planungstool-nachbarn', storageBucket: 'planungstool-nachbarn.firebasestorage.app', messagingSenderId: '70397377193', appId: '1:70397377193:web:9e4c3057b2eb8c596d47b8'};
const FB_URL = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-';
const LKEY = 'planungstool-live-v1';
const LIVEID = /^[A-Za-z0-9]{20,40}$/;
const liveEmu = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu=1(&|$)/.test(location.search);
const LIVE_GAP = (liveEmu && +(/[?&]gap=(\d+)/.exec(location.search) || [])[1] * 1000) || 30000;
const live = {st: 'off', ready: null, k: null, fs: null, db: null, uid: '', timer: 0, lastKey: '', lastAt: 0, err: '', subs: {}, nst: {}};
const AC = {user:null, busy:false, removing:'', timer:0, status:'', core:null, session:null, tokens:[], jobs:[], apiError:'', lastState:'', conflict:''};
function acSigned() { return !!(AC.user && !AC.user.isAnonymous); }
function acErr(e) { const c = e && e.code || ''; return ({'auth/invalid-email':'Diese E-Mail-Adresse ist ungültig.','auth/email-already-in-use':'Für diese E-Mail gibt es schon ein Konto. Melde dich an.','auth/weak-password':'Wähle ein Passwort mit mindestens 6 Zeichen.','auth/invalid-credential':'E-Mail-Adresse oder Passwort stimmt nicht.','auth/popup-closed-by-user':'Google-Anmeldung wurde geschlossen.','auth/popup-blocked':'Der Browser hat das Google-Anmeldefenster blockiert. Erlaube Pop-ups für PlayDo.','auth/unauthorized-domain':'Diese PlayDo-Adresse ist in Firebase noch nicht für die Google-Anmeldung freigeschaltet.','auth/operation-not-allowed':'Google-Anmeldung ist in Firebase nicht aktiviert.','auth/account-exists-with-different-credential':'Diese E-Mail nutzt bereits eine andere Anmeldemethode. Melde dich damit an.','permission-denied':'Firebase hat den Zugriff verweigert. Die Kontoregeln müssen veröffentlicht sein.','unavailable':'Firebase ist gerade nicht erreichbar.'})[c] || 'Anmeldung fehlgeschlagen. Bitte versuche es erneut.'; }
async function acCore() {
  if (AC.core) return AC.core;
  const [A,B,F] = await Promise.all(['app','auth','firestore'].map(n => import(FB_URL+n+'.js')));
  const app = A.getApps().find(x => x.name === 'ptg') || A.initializeApp(FB_CFG,'ptg');
  let au; try { au = B.getAuth(app); } catch (e) { au = B.initializeAuth(app,{persistence:[B.indexedDBLocalPersistence,B.browserLocalPersistence]}); }
  const db = F.getFirestore(app);
  if (liveEmu && !AC.emu) { try { B.connectAuthEmulator(au,'http://127.0.0.1:9099',{disableWarnings:true}); F.connectFirestoreEmulator(db,'127.0.0.1',8080); } catch(e) {} AC.emu = true; }
  AC.core = {A,B,F,app,au,db}; return AC.core;
}
function acBoot() {
  if (!liveHost()) { AC.status = 'Anmeldung ist auf der veröffentlichten PlayDo-Seite verfügbar. Diese lokale Datei kann Firebase nicht erreichen.'; accountPaint(); return; }
  acCore().then(c=>c.au.onAuthStateChanged(acUserChanged)).catch(()=>{AC.status='Firebase konnte nicht geladen werden.';accountPaint();});
}
function accountCard() {
  const msg = AC.status || (acSigned() ? 'Deine PlayDo-Daten werden privat mit deinem Konto synchronisiert.' : 'Melde dich an, damit deine Aufgaben, Einstellungen und dein Fortschritt mit deinem Konto verbunden sind.');
  return '<h2>Konto und Synchronisierung</h2><p class="acctstatus mute" role="status">'+esc(AC.conflict?'Ein anderes Gerät oder die API hat gleichzeitig Daten geändert. Wähle, welche Version gelten soll.':msg)+'</p>'+(AC.conflict?'<div class="acctrow"><button class="btn" type="button" data-act="accloud">Cloud-Version laden</button><button class="btn ghost" type="button" data-act="acdevice">Dieses Gerät behalten</button></div>':'')+(acSigned()?'<div class="acctrow"><strong>'+esc(S.nbName||AC.user.displayName||'Dein Profil')+'</strong><button class="btn ghost" type="button" data-act="acprofile">Profil anpassen</button><button class="btn ghost" type="button" data-act="acsignout">Abmelden</button></div>':(liveHost()?'<div class="acctrow"><button class="btn" type="button" data-act="acopen">Anmelden oder Konto erstellen</button></div>':''))+'<p class="mute small">In deinem Profil bestimmst du, welche Programme auf Aufgaben und Termine zugreifen dürfen.</p>';
}
function accountPaint() {
  const chip=document.getElementById('acct-chip-text'); if(chip) { chip.textContent=acSigned()?(S.nbName||AC.user.displayName||'Profil'):'Anmelden'; const b=document.getElementById('acctchip'); if(b) b.setAttribute('aria-label',acSigned()?'Profil: '+chip.textContent:'Anmelden'); }
  const card=document.getElementById('acctcard'); if(card && view==='set') card.innerHTML=accountCard();
}
