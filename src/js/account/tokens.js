function acTokenRender() {
  const box=document.getElementById('actokenarea');
  if(!box) return;
  const rows=AC.tokens.map(t=>'<div class="actoken"><span><b>'+esc(t.name)+'</b><small>'+esc(t.createdAt?.toDate?.().toLocaleDateString('de-DE')||'')+'</small></span><button type="button" class="link" data-act="acrevoketoken" data-id="'+esc(t.id)+'">Widerrufen</button></div>').join('');
  const n=AC.jobs.length;
  box.innerHTML='<p class="mute small">'+esc(AC.apiError||(!AC.loaded?'Verbindung wird hergestellt …':n?'Noch abzugleichen: '+n+'. Schließe das Profil, damit PlayDo sie übernehmen kann.':rows?'Keine offenen Aufträge.':'Noch keine Programme verbunden.'))+'</p><div class="actokenlist">'+rows+'</div>';
  if(AC.apiError) box.innerHTML+='<button type="button" class="link" data-act="acretry">Erneut verbinden</button>';
  document.querySelector('[data-act="accreatetoken"]').disabled=!AC.loaded||AC.creating||!!AC.conflict||!!AC.apiError;
}
function acShowToken(value) {
  const box=document.getElementById('actokenarea');
  if(!box) return;
  const once=document.createElement('div');
  once.className='acctform'; once.id='ac-once';
  once.innerHTML='<label>Nur einmal sichtbar. Kopiere den Token jetzt.<input id="ac-token-once" readonly autocomplete="off"></label><button type="button" class="btn ghost" data-act="accopytoken">Token kopieren</button>';
  box.before(once);
  const input=once.querySelector('input'); input.value=value; input.focus(); input.select();
}
async function acTokenCreate() {
  const field=document.getElementById('ac-token-name'), name=field?.value.trim().slice(0,40);
  if(!name){toast('Gib dem Programm einen Namen.');field?.focus();return;}
  if(!acSigned()||AC.creating||!AC.loaded||AC.conflict||AC.apiError) return;
  if(document.getElementById('ac-once')&&!confirm('Hast du den letzten Token kopiert? Er wird beim Erstellen ausgeblendet.')) return;
  const s=AC.session, {F,db}=AC.core;
  AC.creating=true; acTokenRender();
  try {
    if(!await acFlush(s)) throw Error('sync');
    // Separate Firebase identity. The browser's own login never leaves the app.
    const host=liveEmu?'http://127.0.0.1:9099/identitytoolkit.googleapis.com':'https://identitytoolkit.googleapis.com';
    const response=await fetch(host+'/v1/accounts:signUp?key='+encodeURIComponent(FB_CFG.apiKey),{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({returnSecureToken:true})
    });
    const data=await response.json();
    if(!response.ok||!data.localId||!data.refreshToken) throw Error('signup');
    if(!acCurrent(s)||!field.isConnected) return;
    const grant=F.doc(s.grants,data.localId);
    const snapshot=JSON.stringify(apiStand()), base=AC.lastState;
    await F.runTransaction(db,async tx=>{
      const snap=await tx.get(s.state);
      if(!acCurrent(s)||!field.isConnected||snap.data()?.state!==base||AC.conflict) throw Error('retry');
      tx.set(grant,{name,createdAt:F.serverTimestamp()});
      tx.set(s.stand,{data:snapshot,updatedAt:F.serverTimestamp()},{merge:true});
    });
    if(!acCurrent(s)||!field.isConnected) { if(acCurrent(s)) await F.deleteDoc(grant); return; }
    document.getElementById('ac-once')?.remove();
    field.value=''; s.once=data.localId;
    acShowToken('pd1.'+s.uid+'.'+data.refreshToken);
  } catch(e) { if(acCurrent(s)) toast('Kein Token erstellt. Prüfe die Synchronisierung und versuche es erneut.'); }
  finally { if(acCurrent(s)){AC.creating=false;acTokenRender();} }
}
async function acTokenRevoke(id) {
  if(!acSigned()||!AC.tokens.some(t=>t.id===id)||!confirm('Zugriff widerrufen? Bereits gespeicherte Änderungen bleiben erhalten.')) return;
  const s=AC.session, {F}=AC.core;
  try {
    await F.deleteDoc(F.doc(s.grants,id));
    if(!acCurrent(s)) return;
    if(s.once===id) document.getElementById('ac-once')?.remove();
    toast('Zugriff widerrufen.');
  } catch(e){toast('Widerruf fehlgeschlagen. Prüfe deine Verbindung.');}
}
async function acTokenCopy() {
  const i=document.getElementById('ac-token-once'); if(!i)return;
  try{await navigator.clipboard.writeText(i.value);toast('Token kopiert.');}
  catch(e){i.select();toast('Der Token ist markiert. Kopiere ihn jetzt.');}
}
