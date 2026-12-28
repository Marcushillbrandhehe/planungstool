// Einladungen und Absagen werden getrennt von den täglichen Anstupsern verarbeitet.
// Die Gegenrichtung bekommt eine eigene Marke, damit eine Antwort nicht über die
// ursprüngliche Marke mit einem anderen Grundstück verknüpft wird.
function recentInvites(items) {
  const end=today(), start=addD(end,-6);
  return (Array.isArray(items)?items:[]).filter(x=>x && okD(x.d) && x.d>=start && x.d<=end &&
    typeof x.tag==='string' && /^[a-f0-9]{32}$/.test(x.tag)).slice(-80);
}
function myInvites() {
  return recentInvites(S.seriesInvites).filter(x=>x.owner===AC.session?.uid && (x.no || sharedSince()));
}
function forgetInvite(peer) {
  if (AC.conflict || !myInvites().some(x=>x.peer===peer)) return;
  S.seriesInvites=myInvites().filter(x=>x.peer!==peer);
  save();
}
function inviteWire() {
  return myInvites().map(({d,tag})=>({d,tag}));
}
function confirmedPeer(s,id) {
  return acCurrent(s) && !s.friendError && s.links?.some(x=>x.accepted===true &&
    ((x.sender===s.uid && x.recipient===id)||(x.recipient===s.uid && x.sender===id)));
}
// Live-IDs und Codes sind keine Bestätigung. Nur ein bestätigter Kontakt
// kann Empfänger sein. Anzeigenamen allein sind nicht eindeutig.
function legacyInvite(nb) {
  const s=AC.session;
  if (!acSigned()) return '<button class="btn" data-act="acopen">Für Serieneinladungen anmelden</button>';
  if (!s?.handle || s.friendError) return '<button class="btn" data-act="fr-contact">Freundschaft einrichten</button>';
  const friends=[...s.pics.values()].filter(p=>p && confirmedPeer(s,p.peer));
  const exact=friends.filter(p=>p.peer===nb.lid || p.legacy===nb.id);
  const target=exact.length===1 ? exact[0] : friends.find(p=>p.peer===s.cardPeers?.get(nb.id));
  if (target) return '<div class="fr-target"><b>'+esc(target.n)+'</b>'+
    (exact.length===1?'':'<button class="link" data-act="fr-unpick">Ändern</button>')+'</div>'+inviteRow(target);
  const options=friends.map(p=>'<option value="'+esc(p.peer)+'">'+esc(p.n)+'</option>').join('');
  return '<b>Gemeinsame Streak</b>'+(options?'<select aria-label="Bestätigten Freund für '+esc(nb.n)+' auswählen"><option value="">Freund auswählen …</option>'+options+'</select>':'<span class="small mute">Für eine Einladung müsst ihr die Freundschaft zuerst bestätigen.</span>')+
    '<button type="button" class="link" data-act="fr-contact">Freund hinzufügen</button>';
}
function updateLegacyInvites() {
  for (const box of document.querySelectorAll('.fr-legacy-invite')) {
    const nb=S.nbs.find(x=>x.id===box.closest('[data-nbid]').dataset.nbid);
    if (nb) box.innerHTML=legacyInvite(nb);
  }
}
function inviteStatus(nb) {
  if (!nb || !confirmedPeer(AC.session,nb.peer)) return '';
  const mine=myInvites().find(x=>x.peer===nb.peer);
  const remote=recentInvites(nb.invites);
  if (sharedSince() && nb.ls && nb.ns && nb.le) return 'active';
  if (!sharedSince() && nb.ls && nb.ns && nb.le) {
    const offer=remote.find(x=>!x.no);
    if (offer && !(mine?.no && mine.d===offer.d)) return 'incoming';
    return 'join';
  }
  if (mine && !mine.no) return remote.some(x=>x.no && x.d===mine.d)?'declined':'sent';
  return 'new';
}
function pendingSeries() {
  const s=AC.session;
  if (!s?.pics || !acCurrent(s)) return [];
  return [...s.pics.values()].filter(nb=>inviteStatus(nb)==='incoming');
}
function inviteBanner() {
  const list=pendingSeries();
  if (!list.length) return '';
  return '<aside class="fr-inbox"><div>'+list.map(nb=>'<p><b>'+esc(nb.n)+'</b> lädt dich zur Lern- und Nachtserie ein.</p>').join('')+
    '</div><button type="button" class="btn" data-act="fr-invite-show">Einladung ansehen</button></aside>';
}
function inviteRow(nb) {
  if (!nb || !confirmedPeer(AC.session,nb.peer)) return '';
  const btn=(act,label,style='pri')=>'<button type="button" class="btn '+style+'" data-act="fr-invite-'+act+'" data-peer="'+esc(nb.peer)+'">'+label+'</button>';
  const content={
    active:'<strong>Gemeinsame Serien aktiv ✓</strong>',
    incoming:'<b>Einladung zur Lern- und Nachtserie</b>'+btn('accept','Annehmen')+btn('decline','Ablehnen','ghost'),
    sent:'<b>Einladung gesendet</b>'+btn('cancel','Zurückziehen','ghost'),
    declined:'<span>Einladung abgelehnt</span>',
    join:btn('join','Gemeinsame Serien starten'),
    new:btn('send','Zur Streak einladen')+'<span class="small mute">Für Lern- und Nachtserie · 7 Tage gültig</span>'
  };
  return '<div class="fr-invite" data-status="'+inviteStatus(nb)+'">'+content[inviteStatus(nb)]+'</div>';
}
async function readInvites(s,nb,wire) {
  const list=recentInvites(wire), matches=[];
  for (const d of new Set(list.map(x=>x.d))) {
    for (const no of [false,true]) {
      const tag=await pokeTag(nb.peer,s.uid,d,no?'series-decline':'series-invite');
      if (list.some(x=>x.tag===tag)) matches.push({d,tag,no});
    }
  }
  if (!acCurrent(s) || s.pics.get(nb.peer)!==nb) return;
  const before=inviteStatus(nb);
  nb.invites=matches;
  if (nb.liveUpdate && before!=='incoming' && inviteStatus(nb)==='incoming')
    friendFlash(s,'streak','Serieneinladung',nb.n+' lädt dich ein.');
  friendPaint(s);
}
async function inviteAction(s,b,act) {
  if (act==='show') {
    closeDlg();goHaus();ui.hv='nb';render();
    const card=document.querySelector('.fr-invite[data-status="incoming"]');
    card?.scrollIntoView({block:'center'});
    card?.querySelector('button')?.focus({preventScroll:true});
    return;
  }
  if (!s.handle || AC.conflict || !navigator.onLine) return toast('Bitte prüfe deine Verbindung und Kontosynchronisierung.');
  const peer=b.dataset.peer,nb=s.pics.get(peer), expected={send:'new',cancel:'sent',accept:'incoming',decline:'incoming',join:'join'};
  if (!confirmedPeer(s,peer) || !nb || !expected[act] || inviteStatus(nb)!==expected[act]) return;
  const no=act==='decline', d=no?nb.invites.find(x=>!x.no).d:today();
  const write=no || act==='send';
  const tag=write?await pokeTag(s.uid,peer,d,no?'series-decline':'series-invite'):'';
  if (!acCurrent(s) || s.pics.get(peer)!==nb || inviteStatus(nb)!==expected[act]) return;
  const rest=myInvites().filter(x=>x.peer!==peer);
  if (write && rest.length>=80) return toast('Bitte warte, bis ältere Einladungen abgelaufen sind.');
  if (!sharedSince() && !no && act!=='cancel') {
    if (!confirm('Gemeinsame Serien aktivieren? Ab heute sehen alle bestätigten Freunde für bis zu 100 Tage deinen Lern- und Nachtserienstatus einschließlich geschützter Lerntage. Aufgaben und Uhrzeiten bleiben privat.')) return;
    S.friendSeries={uid:s.uid,since:today()};
  }
  S.seriesInvites=write?[...rest,{owner:s.uid,peer,d,tag,no}]:rest;
  save();render();
  const synced=await acFlush(s);
  if (!acCurrent(s)) return;
  const posted=synced && await friendPublish(s);
  if (!acCurrent(s)) return;
  if (posted && act==='send') return friendFlash(s,'streak','Einladung gesendet',nb.n+' · Lern- und Nachtserie');
  if (posted && (act==='accept' || act==='join')) return friendFlash(s,'streak','Eure Serien sind aktiv!','Du und '+nb.n);
  const msg={decline:'Einladung abgelehnt.',cancel:'Einladung zurückgezogen.'};
  toast(posted?msg[act]:'Änderung noch nicht bestätigt. Bitte Synchronisierung prüfen.');
}
