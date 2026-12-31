function acProfileModal() {
  if (!acSigned()) return;
  const name=S.nbName||AC.user.displayName||'';
  dlg('<section class="acctmodal" data-acmode="profile"><header class="accttitle"><span class="acctmark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></span><h2>Dein Profil</h2><p class="mute">'+esc(AC.user.email||'')+'</p></header>'+
    '<div class="acctform"><label for="ac-profile-name">Dein Name<input id="ac-profile-name" maxlength="30" autocomplete="nickname" value="'+esc(name)+'" placeholder="Zum Beispiel Alex"></label><p class="mute small">Dieser Name erscheint oben in PlayDo und in deinem Grundstückscode.</p>'+
    '<div class="acctrow"><button class="btn pri" type="button" data-act="acsaveprofile">Name speichern</button><button class="btn ghost" type="button" data-act="acsignout">Abmelden</button></div></div>'+
    (acGuestBackup()?'<div class="ac-backup"><strong>Gaststand auf diesem Gerät</strong><p class="small mute">Dein Fortschritt vor der Anmeldung ist hier separat gesichert.</p><button class="link" type="button" data-act="acguestfile">Gaststand herunterladen</button></div>':'')+
    '<div class="fr-profile"><span>'+(AC.session?.handle?'@'+esc(AC.session.handle):'Noch kein Benutzername')+'</span><button type="button" class="link" data-act="acfriends">Zu Freunden</button></div>'+
    '<details class="actokens" id="ac-api"><summary>API für andere Programme</summary><p class="mute small">Verbundene Programme können Aufgaben und Termine lesen, Aufgaben erstellen, ändern, löschen und abhaken sowie Termine eintragen. Das geht auch bei geschlossenem PlayDo. Tagesplan und Belohnungen werden beim Öffnen abgeglichen.</p>'+
    '<div id="actokenarea" aria-live="polite"></div><div class="acctform"><label for="ac-token-name">Name des Programms<input id="ac-token-name" maxlength="40" placeholder="Zum Beispiel Kalender"></label><button type="button" class="btn" data-act="accreatetoken">Token erstellen</button></div>'+
    '<a class="link" href="https://github.com/Marcushillbrandhehe/planungstool/blob/main/API.md" target="_blank" rel="noopener noreferrer">Anleitung und Beispiele</a></details>'+
    '<div class="ac-foot"><button type="button" class="acclose ac-remove" data-act="acdelete">Konto löschen</button><button class="acclose" type="button" data-act="acclose">Schließen</button></div></section>');
  document.getElementById('dlg').classList.add('acctdlg');
  acTokenRender();
}
async function acSaveProfile() {
  const input=document.getElementById('ac-profile-name'), name=(input?.value||'').trim().slice(0,30);
  if(!name){toast('Gib einen Namen ein.');input?.focus();return;}
  S.nbName=name; save();
  try { if(AC.user && AC.core) await AC.core.B.updateProfile(AC.user,{displayName:name}); } catch(e) { AC.status='Der Name ist lokal gespeichert; Firebase-Profil konnte nicht aktualisiert werden.'; }
  closeDlg(); render(); accountPaint(); toast('Profilname gespeichert.');
}
