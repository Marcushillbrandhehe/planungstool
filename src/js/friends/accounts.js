// Freiwillige, kontogebundene Freundschaften. Namen sind exakt abrufbar, die Liste ist privat.
const friendCount=()=>(AC.session?.links?.filter(x=>!x.accepted && x.recipient===AC.session.uid).length||0)+unreadPokes().length+pendingSeries().length+stPending().length+xtList().filter(xtTurn).length;
function friendPlot(){
  const p=S.plot, own=Object.keys(p.own).filter(k=>ITEM[k]&&!NBNEU.includes(k)||/^(wall|roof)-/.test(k));
  return stShare({k:'ptg',v:1,id:AC.user.uid,legacy:S.nbId,own,wall:p.wall,roof:p.roof,vz:vzShown(),vp:S.vz.p,...sharedProgress(),pokes:outgoingPokes(),invites:inviteWire()});
}
function friendPublish(s){
  if(!acCurrent(s)||!s.handle||AC.conflict||s.dirty)return;
  cityPublish(s);
  if(s.xtRef&&!s.xt&&!s.xtError)return;
  const plot=friendPlot();
  if(s.plotKey===plot)return s.plotWrite || true;
  s.plotKey=plot;
  return s.plotWrite=xtPublish(s,plot).then(()=>true).catch(()=>{
    if(s.plotKey===plot)s.plotKey='';
    if(acCurrent(s))toast('Grundstück konnte nicht aktualisiert werden.');
    return false;
  });
}
function friendPanel(){
  const s=AC.session;
  if(!acSigned())return '<section class="card friends"><h2>Freunde hinzufügen</h2><p>Melde dich an, um Anfragen über deinen Benutzernamen zu senden.</p><button class="btn pri" data-act="acopen">Anmelden</button></section>';
  if(!s?.friendsReady||s.friendError)return '<section class="card">'+(s?.friendError?'Freundschaften sind gerade nicht erreichbar. Bitte lade die Seite erneut.':'Freundschaften werden geladen …')+'</section>';
  const me=s.handle, links=s.links||[];
  const line=(x,actions)=>'<div class="frline"><b>@'+esc(x.sender===s.uid?x.toName:x.fromName)+'</b>'+actions.map(([act,t])=>'<button type="button" class="btn '+(act==='accept'?'pri':'ghost')+'" data-act="fr-'+act+'" data-pair="'+esc(x.id)+'">'+t+'</button>').join('')+'</div>';
  const pending=links.filter(x=>!x.accepted), requests=pending.filter(x=>x.recipient===s.uid), sent=pending.filter(x=>x.sender===s.uid);
  const cards=links.filter(x=>x.accepted).map((x,i)=>{
    const peer=x.sender===s.uid?x.recipient:x.sender, nb=s.pics.get(peer);
    return '<article class="card nbcard" data-nbid="user:'+esc(peer)+'">'+(nb?nbPic(nb,'friend'+i,peer,'@'+(x.sender===s.uid?x.toName:x.fromName)):'<p class="mute">'+(s.pics.has(peer)?'Grundstück ist gerade nicht verfügbar.':'Grundstück wird geladen …')+'</p>')+'<div class="fr-card-head"><strong>@'+esc(x.sender===s.uid?x.toName:x.fromName)+'</strong>'+inviteRow(nb)+'</div>'+friendRows(nb,peer)+stFriendRow(nb)+'<div class="fr-card-end"><button type="button" class="btn ghost" data-act="fr-remove" data-pair="'+esc(x.id)+'">Freund entfernen</button></div>'+'</article>';
  });
  return '<section class="card friends"><h2>'+(me?'Freund hinzufügen':'Dein Benutzername')+'</h2>'+
    '<p class="mute">'+(me?'Du bist <b>@'+esc(me)+'</b>. Gib den genauen Benutzernamen ein.':'Wähle einmalig einen eindeutigen Namen mit 3 bis 20 Zeichen. Beginne mit einem Buchstaben und nutze a–z, Zahlen oder _. Die bisherige Live-ID wird dadurch deaktiviert.')+'</p>'+
    '<div class="frline"><input id="fr-name" aria-label="'+(me?'Benutzername des Freundes':'Dein Benutzername')+'" maxlength="21" placeholder="@alex" autocomplete="off" autocapitalize="none" spellcheck="false"><button class="btn pri" type="button" data-act="fr-'+(me?'send':'claim')+'">'+(me?'Anfrage senden':'Namen reservieren')+'</button></div>'+
    '<p class="small mute">Nach dem Annehmen seht ihr gegenseitig eure Grundstücke und ausgestellten Möbelstücke. Aufgaben und Chronik bleiben privat.</p>'+
    (me?friendSettings():'')+
    (requests.length?'<h3>Erhaltene Anfragen</h3>'+requests.map(x=>line(x,[['accept','Annehmen'],['decline','Ablehnen']])).join(''):'')+
    (sent.length?'<h3>Gesendete Anfragen</h3>'+sent.map(x=>line(x,[['cancel','Zurückziehen']])).join(''):'')+'</section>'+
    (cards.length?'<h2 class="sec">Deine Freunde <span class="n">'+cards.length+'</span></h2><div class="nbgrid">'+cards.join('')+'</div>':'');
}
function friendPaint(s){
  if(!acCurrent(s))return;
  paintInbox();
  homeBadges();
  const badge=g$('fr-badge');
  if(badge){badge.hidden=!friendCount();badge.textContent=friendCount()||'';}
  const el=g$('friend-panel');if(!el)return;
  const input=g$('fr-name'), focus=input&&document.activeElement===input;
  el.innerHTML=friendPanel();
  updateLegacyInvites();
  visitRefresh();
  const next=g$('fr-name');
  if(next&&input&&next.getAttribute('aria-label')===input.getAttribute('aria-label')){next.value=input.value;if(focus)next.focus({preventScroll:true});}
}
function friendBoot(s){
  const {F,db}=AC.core;
  s.notified=new Set();s.pics=new Map();s.watch=new Map();s.links=[];s.sender=[];s.recipient=[];
  const fail=e=>{AC.failed=e;s.friendError=true;friendPaint(s);};
  s.off.push(()=>{for(const stop of s.watch.values())stop();});
  s.off.push(F.onSnapshot(F.doc(db,'members',s.uid),{includeMetadataChanges:true},doc=>{
    if(!acCurrent(s)||doc.metadata.hasPendingWrites||doc.metadata.fromCache)return;
    const prev=s.handle;s.handle=doc.data()?.name||'';s.friendsReady=true;
    if(s.handle){
      xtBoot(s);
      if(LV.on){LV.on=false;LV.del=false;clearTimeout(live.timer);lsave();}
      friendPublish(s);
    }
    if(prev!==s.handle&&g$('friend-panel'))render();else friendPaint(s);
  },fail));
  for(const field of ['sender','recipient']){
    const query=F.query(F.collection(db,'friendships'),F.where(field,'==',s.uid));
    s.off.push(F.onSnapshot(query,{includeMetadataChanges:true},snap=>{
      if(!acCurrent(s)||snap.metadata.hasPendingWrites||snap.metadata.fromCache)return;
      const rows=snap.docs.map(d=>({...d.data(),id:d.id}));
      friendTransitions(s,field,rows);
      s[field]=rows;
      s.links=s.sender.concat(s.recipient);
      stCheckPeers(s,field);
      const active=new Set(s.links.filter(x=>x.accepted).map(x=>x.sender===s.uid?x.recipient:x.sender));
      for(const [id,off] of s.watch)if(!active.has(id)){off();s.watch.delete(id);s.pics.delete(id);forgetInvite(id);}
      for(const id of active)if(!s.watch.has(id)){
        const clear=()=>{s.pics.set(id,null);friendPaint(s);};
        s.watch.set(id,F.onSnapshot(F.doc(db,'friendPlots',id),{includeMetadataChanges:true},doc=>{
          if(!acCurrent(s)||!s.watch.has(id)||doc.metadata.fromCache)return;
          try{
            const raw=JSON.parse(doc.data().plot);
            const nb=normNbOne({...raw,id:'friend'});
            const row=s.links.find(x=>x.accepted&&(x.sender===id||x.recipient===id));
            if(!nb||!row)return clear();
            nb.legacy=typeof raw.legacy==='string'?raw.legacy:'';
            nb.id='user:'+id;nb.peer=id;nb.n='@'+(row.sender===id?row.fromName:row.toName);
            nb.liveUpdate=s.pics.has(id);
            nb.invites=s.pics.get(id)?.invites||[];
            nb.town=s.pics.get(id)?.town;
            nb.inbox=s.pics.get(id)?.inbox||[];
            nb.xtIn=s.pics.get(id)?.xtIn||[];
            s.pics.set(id,nb);
            xtReadPeer(s,nb,raw.xt);
            stReceive(s,nb,raw).catch(()=>{if(acCurrent(s))toast('Stadtanfragen konnten nicht geladen werden.');});
            if(inviteStatus(nb)==='active'){
              if(myInvites().some(x=>x.peer===id && !x.no))
                friendFlash(s,'streak','Eure Serien sind aktiv!',nb.n+' ist dabei.');
              forgetInvite(id);
            }
            if(vzCheck()){save();renderCoins();vzTab();vzPlan();}
            friendPaint(s);
            if(raw.invites?.length || nb.invites.length) readInvites(s,nb,raw.invites).catch(()=>{
              if(acCurrent(s))toast('Serieneinladungen konnten nicht geladen werden.');
            });
            if(raw.pokes?.length || nb.inbox.length) receivePokes(s,nb,raw.pokes).catch(()=>{
              if(acCurrent(s))toast('Anstupser konnten nicht geladen werden.');
            });
          }catch(e){clear(e);}
        },clear));
      }
      friendPaint(s);xtPaint(s);
    },fail));
  }
}
async function friendAction(b){
  const s=AC.session;if(!acCurrent(s)||s.friendBusy)return;
  const {F,db}=AC.core,act=b.dataset.act.slice(3),input=g$('fr-name'),name=input?.value.trim().toLowerCase().replace(/^@/,'');
  s.friendBusy=true;b.disabled=true;
  try{
    if(act==='contact'){
      const field=g$('fr-name');
      if(field){field.scrollIntoView({block:'center'});field.focus({preventScroll:true});}
      else toast('Freundschaften werden gerade geladen. Bitte versuche es erneut.');
      return;
    }
    if(act==='unpick'){
      s.cardPeers?.delete(b.closest('[data-nbid]').dataset.nbid);
      updateLegacyInvites();return;
    }
    if(act.startsWith('city-'))return await stFriendAction(s,b,act.slice(5));
    if(act.startsWith('invite-'))return await inviteAction(s,b,act.slice(7));
    if(['poke','alerts','read','series'].includes(act))return await pokeAction(s,b,act);
    if(act==='claim'||act==='send'){
      if(!/^[a-z][a-z0-9_]{2,19}$/.test(name)){toast('Nutze 3–20 Zeichen, beginnend mit a–z.');input?.focus();return;}
      const ref=F.doc(db,'handles',name);
      if(act==='claim'){
        cityPublish(s);
  if(s.xtRef&&!s.xt&&!s.xtError)return;
  const plot=friendPlot();
        await F.runTransaction(db,async tx=>{
          if((await tx.get(ref)).exists())throw Error('taken');
          if(!acCurrent(s))throw Error('stale');
          tx.set(ref,{uid:s.uid});tx.set(F.doc(db,'members',s.uid),{name});
          tx.set(F.doc(db,'friendPlots',s.uid),{plot});tx.delete(F.doc(db,'plots',s.uid));
        });
        if(acCurrent(s)){s.handle=name;s.plotKey=plot;LV.on=false;LV.del=false;lsave();ui.nbCode='';render();toast('@'+name+' ist dein Benutzername.');}
      } else {
        const to=(await F.getDocFromServer(ref)).data()?.uid;
        if(!acCurrent(s))return;
        if(!to)return toast('Kein Konto mit diesem Benutzernamen gefunden.');
        if(to===s.uid)return toast('Das ist dein eigener Benutzername.');
        const old=s.links.find(x=>x.sender===to||x.recipient===to);
        if(old)return toast(old.accepted?'Ihr seid bereits befreundet.':'Es gibt bereits eine Anfrage.');
        await F.setDoc(F.doc(db,'friendships',s.uid+'_'+to),{sender:s.uid,recipient:to,fromName:s.handle,toName:name,accepted:false});
        if(acCurrent(s)){if(g$('fr-name'))g$('fr-name').value='';friendFlash(s,'request','Anfrage gesendet','An @'+name);}
      }
    } else {
      const row=s.links.find(x=>x.id===b.dataset.pair);if(!row)return;
      const peer=row.sender===s.uid?row.recipient:row.sender;
      if(row.accepted&&xtList(s).some(r=>r.peer===peer&&r.kind==='paid'))return toast('Warte, bis die Taler gutgeschrieben sind.');
      if(row.accepted&&(!confirm('Freund entfernen? Ihr seht eure Grundstücke danach nicht mehr.')))return;
      const ref=F.doc(db,'friendships',row.id);
      if(act==='accept')await F.updateDoc(ref,{accepted:true});else await F.deleteDoc(ref);
      if(acCurrent(s) && act==='accept')friendFlash(s,'friends','Ihr seid jetzt Freunde!','Du und @'+row.fromName);
      else if(acCurrent(s))toast(({cancel:'Anfrage zurückgezogen.',decline:'Anfrage abgelehnt.',remove:'Freund entfernt.'})[act]);
    }
  }catch(e){if(acCurrent(s))toast(e.message==='taken'?'Dieser Benutzername ist schon vergeben.':'Änderung nicht gespeichert. Bitte versuche es erneut.');}
  finally{s.friendBusy=false;b.disabled=false;}
}
async function friendPurge(uid){
  const {F,db}=AC.core,ref=F.doc(db,'members',uid),name=(await F.getDocFromServer(ref)).data()?.name;
  if(name){
    const batch=F.writeBatch(db);batch.delete(ref);batch.delete(F.doc(db,'handles',name));batch.delete(F.doc(db,'friendPlots',uid));await batch.commit();
  }
  for(const field of ['sender','recipient']){
    const q=F.query(F.collection(db,'friendships'),F.where(field,'==',uid),F.limit(100));
    for(;;){
      const docs=await F.getDocsFromServer(q);if(docs.empty)break;
      const batch=F.writeBatch(db);docs.forEach(d=>batch.delete(d.ref));await batch.commit();
    }
  }
}
function vNachbarn() {
  const lh = liveHost();
  const share = '<section class="card nbshare"><h2>Dein Grundstück teilen</h2><p>Schick deinen Code an Freunde, die PlayDo auch nutzen. Sie fügen ihn bei sich unter „Freunde“ ein und sehen dann dein Grundstück und deine Chronik.</p>' +
    '<div><label for="nb-name">Dein Name</label><input id="nb-name" maxlength="30" autocomplete="nickname" value="' + esc(S.nbName || '') + '" placeholder="Vorname"></div>' +
    '<label class="chk"><input type="checkbox" id="nb-titles"' + (S.nbTitles !== false ? ' checked' : '') + '> Aufgabentitel in der Chronik zeigen</label>' +
    '<label class="chk"><input type="checkbox" id="nb-goal"' + (S.nbGoal !== false ? ' checked' : '') + '> Tagesziel und Feuerwerk zeigen</label>' +
    '<p class="mute small">Der Code enthält dein Grundstück mit den Möbelminiaturen, die du dort zeigst, wie viele du insgesamt hast, deine Taler und Nachttaler, deine Chronik, an welchen der letzten 100 Tage du gelernt hast (für eure Serien), an welchen der letzten 100 Abende du das Handy rechtzeitig weggelegt hast (für eure Nachtserien), an wie vielen der letzten 7 Abende du das Handy weggelegt hast, dein Tagesziel von heute und gestern, an welchen der letzten 7 Tage du es geschafft hast und welche Arbeitsfenster du in den letzten 14 Tagen verschoben hast. Aufgabenliste, Schlaf und Einstellungen bleiben bei dir.</p>' +
    '<p><button type="button" class="btn pri" data-act="nbmake">Code erstellen und kopieren</button></p>' +
    (ui.nbCode ? '<div id="nb-outw"><label for="nb-out">Dein Code</label><textarea id="nb-out" readonly rows="3">' + esc(ui.nbCode) + '</textarea><p class="mute small">Wenn dein Grundstück wächst, schick einfach einen neuen Code. Er ersetzt bei deinen Freunden den alten Stand.</p></div>' : '') + '</section>';
  const add = '<section class="card nbadd"><h2>Grundstück eines Freundes ansehen</h2><p>' + (lh ? 'Füg hier ein, was dir jemand geschickt hat: einen Code oder eine Live-ID.' : 'Füg hier den Code ein, den dir jemand geschickt hat.') + '</p><div><label for="nb-in">' + (lh ? 'Code oder Live-ID' : 'Code') + '</label><textarea id="nb-in" rows="3" placeholder="' + (lh ? 'PTG1.… oder Live-ID' : 'PTG1.…') + '">' + esc(ui.nbIn || '') + '</textarea></div><p><button type="button" class="btn" data-act="nbadd">Hinzufügen</button></p></section>';
  const list = S.nbs.length ? '<div class="nbgrid">' + S.nbs.map(nbCard).join('') + '</div>' : '';
  return '<h2 class="finding">Grundstücke von Freunden</h2><div id="friend-panel">'+friendPanel()+'</div><details class="fr-legacy" data-ui="legacy"'+(ui.legacy?' open':'')+'><summary class="disc">Mit Code oder Live-ID verbinden</summary>'+
    liveCard() + '<div class="nbtop">' + share + add + '</div></details>' + (list ? '<div class="nbsec"><h2 class="sec">Über Code oder Live-ID <span class="n">' + S.nbs.length + '</span></h2>' + nightBtn('inl') + '</div>' + list : '');
}
