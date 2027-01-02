async function acSignOut() {
  const s=AC.session;
  if(!s&&acSigned()&&!AC.removing) {
    try {await AC.core.B.signOut(AC.core.au);closeDlg();} catch(e){toast(acErr(e));}
    return;
  }
  if(!acCurrent(s)) return;
  if((AC.conflict||s.dirty||s.writing)&&!await acFlush(s)) {
    toast('Vor dem Abmelden bitte in den Einstellungen die Synchronisierung prüfen.');return;
  }
  try {
    await AC.core.B.signOut(AC.core.au);
    // Noch nicht gespeicherte Änderungen aus einem Ausfall: beim nächsten Anmelden nachfragen.
    if(AC.seen?.open) {AC.seen.base='';acMark(AC.seen.uid,'',true);} else acForget();
    acUserChanged(null); AC.status='Abgemeldet.';closeDlg();accountPaint();toast('Du bist abgemeldet.');
  } catch(e){toast(acErr(e));}
}
async function acEmail() { if(AC.busy) return; const email=(document.getElementById('ac-email')?.value||'').trim(), pass=document.getElementById('ac-pass')?.value||'', mode=document.querySelector('.acctmodal')?.dataset.acmode||'login'; if(!email||!pass){toast('Gib E-Mail-Adresse und Passwort ein.');return;} AC.busy=true; try {const {B,au}=await acCore(); if(mode==='create') { const cred=B.EmailAuthProvider.credential(email,pass); if(au.currentUser && au.currentUser.isAnonymous) await B.linkWithCredential(au.currentUser,cred); else await B.createUserWithEmailAndPassword(au,email,pass); } else await B.signInWithEmailAndPassword(au,email,pass); closeDlg(); acUserChanged(au.currentUser);} catch(e){toast(acErr(e));} finally{AC.busy=false;} }
async function acGoogleLogin(B,au,direct) {
  await au.authStateReady();
  const provider=new B.GoogleAuthProvider(), guest=au.currentUser;
  if(!guest?.isAnonymous || direct) return B.signInWithPopup(au,provider);

  // Bei einem neuen Konto bleiben die Gast-ID und das zugehörige Grundstück erhalten.
  try { return await B.linkWithPopup(guest,provider); }
  catch(e) {
    if(e?.code!=='auth/credential-already-in-use') throw e;
    if(au.currentUser?.uid!==guest.uid || !au.currentUser?.isAnonymous) throw e;
    const credential=B.GoogleAuthProvider.credentialFromError(e);
    // Ohne verwendbare Bestätigung erst beim nächsten Klick ein neues Fenster öffnen.
    if(!credential) throw e;
    return B.signInWithCredential(au,credential);
  }
}

async function acGoogle() {
  const form=document.querySelector('.acctmodal .acctform');
  if(AC.busy || !form || AC.removing) return;
  const message=form.querySelector('.ac-feedback');
  const buttons=form.querySelectorAll('button');
  AC.busy=true;
  buttons.forEach(b=>b.disabled=true);
  message.hidden=false;
  message.classList.remove('ac-error');
  message.textContent='Wähle dein Konto im Google-Fenster aus.';
  try {
    const {B,au}=await acCore();
    if(!form.isConnected) return;
    const result=await acGoogleLogin(B,au,form.dataset.direct==='1');
    if(au.currentUser?.uid!==result.user.uid) return;
    if(form.isConnected) closeDlg();
    if(AC.user!==au.currentUser || !AC.session) acUserChanged(au.currentUser);
  } catch(e) {
    if(['auth/credential-already-in-use','auth/invalid-credential'].includes(e?.code)) form.dataset.direct='1';
    const text=AC.core?acErr(e,true):'Firebase konnte nicht geladen werden. Prüfe deine Internetverbindung und lade PlayDo neu.';
    if(!form.isConnected) {toast(text);return;}
    message.textContent=text;
    message.classList.add('ac-error');
  } finally {
    AC.busy=false;
    buttons.forEach(b=>b.disabled=false);
  }
}
async function acReset() { if(AC.busy) return; const email=(document.getElementById('ac-email')?.value||'').trim(); if(!email){toast('Trage zuerst deine E-Mail-Adresse ein.');return;} try{const {B,au}=await acCore();await B.sendPasswordResetEmail(au,email);toast('Wenn ein Konto zu dieser Adresse gehört, ist eine E-Mail zum Zurücksetzen unterwegs.');}catch(e){toast(acErr(e));} }
