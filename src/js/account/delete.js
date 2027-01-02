function acDeleteModal() {
  const user=AC.user;
  if(!acSigned()||AC.removing) return;
  if(AC.session && !AC.session.ready && !AC.apiError){toast('Dein Konto wird noch geladen.');return;}
  if(AC.creating) {toast('Warte kurz, bis der API-Zugang angelegt ist.');return;}
  const providers=user.providerData.map(p=>p.providerId);
  const password=providers.includes('password'), google=providers.includes('google.com');
  const control=(provider,label)=>'<button type="button" class="btn ac-danger" data-act="acdeleteconfirm" data-provider="'+provider+'" disabled>'+label+'</button>';
  dlg('<section class="acctmodal ac-delete" data-acmode="delete">'+
    '<header class="accttitle"><span class="acctmark" aria-hidden="true">'+LI('<path d="M3 6h18M9 6V3h6v3m4 0-1 14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1L5 6m5 4v7m4-7v7"/>')+'</span><h2 id="dlg-h">Konto löschen?</h2><p class="mute">'+esc(user.email||'Dein PlayDo-Konto')+'</p></header>'+
    '<p>Du löschst dein PlayDo-Konto mit allen Aufgaben, Protokollen, Talern und deinem Grundstück. Deine gegründete Stadt wird für alle Mitglieder gelöscht. Dein Benutzername, deine Freundschaften und Anfragen sowie alle Freigaben und API-Zugänge werden entfernt.</p>'+
    '<p class="mute small">Auch die aktuellen PlayDo-Daten in diesem Browser werden gelöscht. Exporte und Kopien auf anderen Geräten können erhalten bleiben.'+(google?' Dein Google-Konto bleibt bestehen.':'')+'</p>'+
    (password?'<div class="acctform"><label>Aktuelles Passwort<input type="password" id="ac-delete-pass" autocomplete="current-password"></label></div>':'')+
    (password||google?'<label class="ac-confirm"><input type="checkbox" id="ac-delete-check"><span>Ich verstehe, dass ich das nicht rückgängig machen kann.</span></label>':'')+
    '<p id="ac-delete-status" role="status" aria-live="polite">'+(password||google?'':'Bitte melde dich erneut mit Google oder E-Mail an.')+'</p>'+
    '<div class="ac-delete-actions"><button class="btn ghost" type="button" data-act="acprofile">Abbrechen</button>'+
    (password?control('password','Konto endgültig löschen'):'')+(google?control('google.com','Mit Google bestätigen und löschen'):'')+'</div></section>');
  const d=document.getElementById('dlg');
  d.classList.add('acctdlg');
  const check=d.querySelector('#ac-delete-check');
  check?.addEventListener('change',()=>{
    d.querySelectorAll('[data-act=acdeleteconfirm]').forEach(b=>b.disabled=!check.checked);
  });
}
function acDeleteNotice(msg,locked) {
  const d=document.querySelector('[data-acmode="delete"]');
  if(!d)return;
  d.querySelector('#ac-delete-status').textContent=msg;
  d.setAttribute('aria-busy',String(locked));
  const check=d.querySelector('#ac-delete-check');
  if(!locked && check) check.checked=false;
  d.querySelectorAll('input,button').forEach(el=>el.disabled=locked||el.dataset.act==='acdeleteconfirm');
}
function acHaltSync() {
  acDisconnect();
  clearTimeout(live.timer); live.timer=0;
  Object.values(live.subs).forEach(stop=>stop());live.subs={};
  live.st='off';live.ready=null;live.uid='';
  API.off.forEach(stop=>stop());API.off=[];clearTimeout(API.timer);API.timer=0;
}
function acClearBrowser(uid) {
  try {localStorage.removeItem(pendingFriendKey(uid));} catch {}
  // Clear only PlayDo's own state for this account, never the entire origin.
  try {
    localStorage.removeItem(acGuestKey(uid));
    if(acSynced(uid)) localStorage.removeItem(KEY+'-sync');
    const linked=localStorage.getItem(KEY+'-owner');
    if(linked===uid) {
      localStorage.removeItem(KEY);
      localStorage.removeItem(KEY+'-owner');
    }
    if(LV.uid===uid) localStorage.removeItem(LKEY);
    if(LA.uid===uid) localStorage.removeItem(AKEY);
    // An unrelated guest backup is not part of this account.
    if(localStorage.getItem(KEY+'-backup-owner')===uid) {
      localStorage.removeItem(KEY+'-before-account');
      localStorage.removeItem(KEY+'-backup-owner');
    }
    localStorage.removeItem(KEY+'-removing-'+uid);
  } catch(e) {}
}
async function acRemoveData(uid,user) {
  const {F,db,au}=AC.core, owner=F.doc(db,'users',uid);
  const assertOwner=()=>{if(au.currentUser?.uid!==uid||user.isAnonymous) throw Error('account-changed');};
  assertOwner();await F.deleteDoc(F.doc(db,'cities',uid));
  assertOwner();await friendPurge(uid);
  // Subcollections are independent in Firestore. Revoke access before clearing the queue.
  for(const name of ['apiTokens','apiJobs','playdo']) {
    const page=F.query(F.collection(owner,name),F.limit(200));
    for(;;) {
      assertOwner();
      const docs=await F.getDocsFromServer(page);
      assertOwner();
      const batch=F.writeBatch(db);
      docs.forEach(doc=>batch.delete(doc.ref));
      if(name==='playdo' && docs.size<200) {
        batch.delete(F.doc(owner,'api','stand'));
        batch.delete(F.doc(db,'plots',uid));
      }
      if(!docs.empty||name==='playdo') await batch.commit();
      if(docs.size<200) break;
    }
  }
  assertOwner();
}
function acPendingRemoval(uid) {
  try {return localStorage.getItem(KEY+'-removing-'+uid)==='1';} catch(e) {return false;}
}
async function acDeleteConfirm(provider) {
  const panel=document.querySelector('[data-acmode="delete"]'), user=AC.user;
  if(!panel?.querySelector('#ac-delete-check')?.checked||!acSigned()||AC.removing||AC.creating) return;
  const {B,au}=AC.core, uid=user.uid;
  if(au.currentUser?.uid!==uid||!user.providerData.some(p=>p.providerId===provider))return;
  const input=panel.querySelector('#ac-delete-pass');
  if(provider==='password'&&!input?.value){panel.querySelector('#ac-delete-status').textContent='Gib dein aktuelles Passwort ein.'; input?.focus();return;}
  AC.removing='auth';
  acDeleteNotice('Identität wird bestätigt …',true);
  let progress=false;
  try {
    if(provider==='password') {
      const credential=B.EmailAuthProvider.credential(user.email,input.value);
      input.value='';
      await B.reauthenticateWithCredential(user,credential);
    } else if(provider==='google.com') {
      const p=new B.GoogleAuthProvider();
      p.setCustomParameters({login_hint:user.email||'',prompt:'select_account'});
      await B.reauthenticateWithPopup(user,p);
    } else throw Error('provider');
    if(au.currentUser?.uid!==uid||!panel.isConnected)throw Error('account-changed');
    progress=true;AC.removing='data';
    try {localStorage.setItem(KEY+'-removing-'+uid,'1');} catch(e){}
    acDeleteNotice('Kontodaten werden gelöscht. Lass das Fenster bitte geöffnet.',true);
    acHaltSync();
    await acRemoveData(uid,user);
    acDeleteNotice('Anmeldung wird entfernt …',true);
    await B.deleteUser(user);
    acClearBrowser(uid);
    try {sessionStorage.setItem(KEY+'-removed','1');} catch(e){}
    location.reload();
  } catch(e) {
    AC.removing='';
    if(progress) AC.status='Löschung unvollständig. Bitte im Profil erneut starten.';
    const msg=progress?'Die Löschung wurde unterbrochen. Einzelne Daten können schon gelöscht sein. Prüfe die Verbindung und starte die Löschung erneut.':
      e.code==='auth/user-mismatch'?'Wähle das Google-Konto, mit dem du angemeldet bist.':
      ['auth/invalid-credential','auth/wrong-password'].includes(e.code)?'Das Passwort stimmt nicht. Dein Konto bleibt bestehen.':
      e.code==='auth/popup-closed-by-user'?'Abgebrochen. Dein Konto bleibt bestehen.':
      e.code==='auth/popup-blocked'?'Erlaube Pop-ups für die Google-Bestätigung.':
      'Bestätigung fehlgeschlagen. Dein Konto bleibt bestehen. Bitte versuche es erneut.';
    acDeleteNotice(msg,false);accountPaint();
    if(au.currentUser?.uid!==uid){closeDlg();acUserChanged(au.currentUser);}
  }
}
