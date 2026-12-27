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
    acUserChanged(null); AC.status='Abgemeldet.';closeDlg();accountPaint();toast('Du bist abgemeldet.');
  } catch(e){toast(acErr(e));}
}
async function acEmail() { const email=(document.getElementById('ac-email')?.value||'').trim(), pass=document.getElementById('ac-pass')?.value||'', mode=document.querySelector('.acctmodal')?.dataset.acmode||'login'; if(!email||!pass){toast('Gib E-Mail-Adresse und Passwort ein.');return;} AC.busy=true; try {const {B,au}=await acCore(); if(mode==='create') { const cred=B.EmailAuthProvider.credential(email,pass); if(au.currentUser && au.currentUser.isAnonymous) await B.linkWithCredential(au.currentUser,cred); else await B.createUserWithEmailAndPassword(au,email,pass); } else await B.signInWithEmailAndPassword(au,email,pass); closeDlg(); acUserChanged(au.currentUser);} catch(e){toast(acErr(e));} finally{AC.busy=false;} }
async function acGoogle() { try {const {B,au}=await acCore(), p=new B.GoogleAuthProvider(); if(au.currentUser && au.currentUser.isAnonymous) await B.linkWithPopup(au.currentUser,p); else await B.signInWithPopup(au,p); closeDlg(); acUserChanged(au.currentUser);} catch(e){toast(acErr(e));} }
async function acReset() { const email=(document.getElementById('ac-email')?.value||'').trim(); if(!email){toast('Trage zuerst deine E-Mail-Adresse ein.');return;} try{const {B,au}=await acCore();await B.sendPasswordResetEmail(au,email);toast('Wenn ein Konto zu dieser Adresse gehört, ist eine E-Mail zum Zurücksetzen unterwegs.');}catch(e){toast(acErr(e));} }
