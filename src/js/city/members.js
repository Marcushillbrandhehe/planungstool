// Pro Freund gibt es zwei unabhängige Richtungen. Eine Zusage gilt nur für die
// konkrete Anfrage oder Einladung. Auf der Leitung stehen keine Empfängernamen.
const STGUESTS=32;
const stLimit = () => STNX + 2*(stBoard().districts||0);
const stGuests = () => (S.st.links||[]).filter(x=>x.type==='yes');
const stResidents = () => stGuests().map(x=>(x.owner===AC.session?.uid && AC.session?.pics?.get(x.peer)) ||
  {id:'user:'+x.peer,n:x.name,own:[],wall:'weiss',roof:'rot',vz:[],vp:[]});
const stAsGuest = type => ['ask','join','pass'].includes(type);
const stReserved = () => S.st.links.filter(x=>x.type==='yes'||x.type==='invite').length;
const stOrderId = () => Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>v.toString(16).padStart(2,'0')).join('');
function stReadLinks(h,n) {
  const validId = id => typeof id==='string' && /^[a-zA-Z0-9-]{1,128}$/.test(id);
  const seen=new Set();
  n.links=[];
  for(const x of (Array.isArray(h.links)?h.links:[]).slice(0,128)){
    if(!x || !validId(x.owner) || !validId(x.peer) || !(stAsGuest(x.type)||['yes','no','invite'].includes(x.type)) ||
       !/^[a-f0-9]{32}$/.test(x.tag) || !/^[a-f0-9]{12}$/.test(x.id))continue;
    const key=x.peer+(stAsGuest(x.type)?'?':'!');
    if(seen.has(key))continue;
    seen.add(key);
    n.links.push({owner:x.owner,peer:x.peer,type:x.type,id:x.id,tag:x.tag,name:stName(x.name)});
  }
  n.districts=Math.max(0,Math.min(STGUESTS,Math.floor(+h.districts||0)));
}
const stLink = (peer,asGuest) => S.st.links.find(x=>x.owner===AC.session?.uid && x.peer===peer && stAsGuest(x.type)===asGuest);
function stWire() {
  return S.st.links.filter(x=>x.owner===AC.session?.uid).map(x=>[x.tag,x.id,x.type]);
}
function stIncoming(nb) {
  return nb?.town?.ask && stLink(nb.peer,false)?.id!==nb.town.ask;
}
function stInvited(nb) {
  if(!nb?.town?.invite)return false;
  const mine=stLink(nb.peer,true);
  return !mine || mine.id!==nb.town.invite;
}
function stPending() {
  const s=AC.session;
  if(!s?.pics || !acCurrent(s))return [];
  const list=[];
  for(const nb of s.pics.values()){
    if(!nb || !confirmedPeer(s,nb.peer))continue;
    if(stInvited(nb))list.push({nb,invite:true});
    if(stIncoming(nb))list.push({nb,invite:false});
  }
  return list;
}
function stBanner() {
  const list=stPending();
  if(!list.length)return '';
  const label=list.length>1?'Ansehen':list[0].invite?'Einladung ansehen':'Anfrage ansehen';
  return '<aside class="fr-inbox"><div>'+list.map(({nb,invite})=>'<p><b>'+esc(nb.n)+'</b>'+
    (invite?' lädt dich in die eigene Stadt ein.':' möchte deiner Stadt beitreten.')+'</p>').join('')+
    '</div><button class="btn" data-act="fr-city-show">'+label+'</button></aside>';
}
function stFriendRow(nb) {
  if(!nb?.town || !confirmedPeer(AC.session,nb.peer))return '';
  const mine=stLink(nb.peer,true), host=stLink(nb.peer,false), remote=nb.town;
  const reply=mine && mine.id===remote.reply ? remote.type : '';
  const btn=(act,t,pri=false)=>'<button type="button" class="btn '+(pri?'pri':'ghost')+'" data-act="fr-city-'+act+'" data-peer="'+esc(nb.peer)+'">'+t+'</button>';
  const share='<small>Zum Start der gemeinsamen Stadt gibt es '+CITYGIFT+' Freundschaftstaler, für jede weitere Person einmalig '+CITYGIFT+' dazu. Mitglieder sehen die Bauchronik und bauen gemeinsam mit deinen Freundschaftstalern. Nur du verwaltest die Mitgliedschaften.</small>';
  let home,away;
  if(stIncoming(nb))home='<div class="st-ask"><b>'+esc(nb.n)+' möchte in deine Stadt ziehen</b>'+share+btn('yes','Annehmen',true)+btn('no','Ablehnen')+'</div>';
  else if(host?.type==='yes')home='<div><b>In deiner Stadt ✓</b>'+btn('home','Zum Grundstück')+btn('remove','Ausziehen lassen')+'</div>';
  else if(host?.type==='invite')home='<div><b>In deine Stadt eingeladen</b>'+btn('withdraw','Einladung zurückziehen')+'</div>';
  else home='<div><b>Deine Stadt · '+esc(S.st.n)+'</b>'+
    (stReserved()>=STGUESTS?'<small>Alle Wohnplätze sind belegt.</small>':btn('invite','In meine Stadt einladen',true)+share)+'</div>';
  if(stInvited(nb))away='<div class="st-ask"><b>'+esc(nb.n)+' lädt dich in die Stadt ein</b><small>Mit deinem ersten Einzug kommen '+CITYGIFT+' Freundschaftstaler in die Stadtkasse. Ihr teilt sie und seht, wer was baut. Deine eigene Stadt bleibt erhalten.</small>'+btn('join','Annehmen',true)+btn('pass','Ablehnen')+'</div>';
  else {
    const status=reply==='yes'?'<span>Du bist Mitglied ✓</span>'+btn('visit','Gemeinsam bauen',true)+btn('cancel','Austreten'):
      mine && mine.type!=='pass' && !reply?(mine.type==='join'?'<small>Angenommen · Dein Platz erscheint, sobald '+esc(nb.n)+' PlayDo synchronisiert.</small>'+btn('cancel','Beitritt zurückziehen'):'<span>Beitritt angefragt</span>'+btn('cancel','Zurückziehen')):
      (reply==='no'?'<span>Anfrage abgelehnt</span>':'')+btn('ask','Stadtbeitritt anfragen');
    away='<div><b>Stadt von '+esc(nb.n)+'</b>'+status+'</div>';
  }
  return '<section class="st-friend">'+(stInvited(nb)?away+home:home+away)+'</section>';
}
// Der neue Streifen liegt rechts und unten. So passen auch bei voller Karte
// zwei zusammenhängende Reihen für das Grundstück neben die alte Zufahrt.
function stSettle(peer) {
  stMass();stGift();stClear();ui.sc=null;ui.sxy=null;stSim=[];
  const id='nb:user:'+peer, it=stIt(id);
  if(S.st.p.some(e=>e[0]===id))return;
  const old=STN, y=STAUS;
  if(stGuests().length <= S.st.districts){
    const q=stPlatz(it,old-1,y-1,S.st.t,stOcc(S.st.p));
    if(q){S.st.p.push([id,q.x,q.y,q.r,0]);return;}
  }
  if(S.st.districts>=STGUESTS)throw Error('full');
  const road=stRd(stAt(old-1,y));
  nzWuchs(S.st,old);
  S.st.districts++;S.st.z=old+2;
  S.st.p.push([id,old,y-2,0,0]);
  if(road==='s'||road==='f'){
    for(const k of [old+','+y,old+','+(y+1),(old+1)+','+(y+1)])S.st.t[k]='s';
    S.st.own.s=stOwn('s')+3;
  }
  stMass();
}
function stForget(peer,all=false) {
  const links=S.st.links;
  S.st.links=links.filter(x=>x.peer!==peer || (!all && stAsGuest(x.type)));
  if(links.length===S.st.links.length)return false;
  const pos=S.st.p.findIndex(e=>e[0]==='nb:user:'+peer);
  if(pos>=0){S.st.p.splice(pos,1);stClear();stSim=[];}
  return true;
}
function stCheckPeers(s,field) {
  (s.cityReady ||= new Set()).add(field);
  if(s.cityReady.size<2 || AC.conflict || s.friendError)return;
  let changed=false;
  for(const x of S.st.links){
    if(x.owner!==s.uid || !confirmedPeer(s,x.peer))changed=stForget(x.peer,true)||changed;
  }
  if(changed){save();if(stNow())render();}
}
// Gemeinsamer Einzug für eine angenommene Anfrage und eine bestätigte Einladung.
// Erst die passende Zusage führt zum Einzug.
function stAdmit(row) {
  if(row.type!=='invite' && stReserved()>=STGUESTS)return false;
  if(stGuests().length>=STGUESTS)return false;
  const before=row.type;
  row.type='yes';
  try{cityOwn(()=>{stSettle(row.peer);stSync();});return true;}
  catch(e){row.type=before;if(e.message==='full')return false;throw e;}
}
async function stReceive(s,nb,raw) {
  const tag=await pokeTag(nb.peer,s.uid,'town','v1');
  if(!confirmedPeer(s,nb.peer)||s.pics.get(nb.peer)!==nb)return;
  const state={};
  for(const row of (Array.isArray(raw.town)?raw.town:[]).slice(0,128)){
    if(!Array.isArray(row)||row[0]!==tag||typeof row[1]!=='string'||!/^[a-f0-9]{12}$/.test(row[1]))continue;
    if(['ask','invite','join','pass'].includes(row[2]))state[row[2]]=row[1];
    if(['yes','no'].includes(row[2])){state.reply=row[1];state.type=row[2];}
  }
  const prev=nb.town;
  nb.town=state;
  const host=stLink(nb.peer,false), mine=stLink(nb.peer,true);
  let changed=false,arrived=false;
  if(!AC.conflict){
    if(host?.type==='invite' && host.id===state.pass){
      changed=stForget(nb.peer);
      toast(nb.n+' hat deine Stadteinladung abgelehnt.');
    }else if(host?.type==='invite' && host.id===state.join){
      arrived=stAdmit(host);
      if(!arrived)host.type='no';
      changed=true;
    }else if(host && host.type!=='invite' && host.id!==state.ask && host.id!==state.join){
      changed=stForget(nb.peer);
    }
    if(mine && ((mine.type==='ask' && state.invite) || (mine.type!=='ask' && mine.id!==state.invite && mine.id!==state.reply))){
      S.st.links=S.st.links.filter(x=>x!==mine);
      changed=true;
    }
    if(changed)save();
  }
  if(state.type==='yes' && mine?.id===state.reply){

    if(nb.liveUpdate && prev?.reply!==state.reply)friendFlash(s,'friends','Willkommen in der Stadt!',nb.n+' hat deinen Beitritt bestätigt.');
  }
  if(nb.liveUpdate && stInvited(nb) && prev?.invite!==state.invite)friendFlash(s,'request','Einladung in die Stadt',nb.n+' lädt dich ein.');
  if(stNow() && (changed || host?.type==='yes'))render();
  friendPaint(s);
  if(arrived){
    const ok=await acFlush(s);
    if(acCurrent(s) && ok && await friendPublish(s) && acCurrent(s) && stLink(nb.peer,false)===host)
      friendFlash(s,'friends',nb.n+' ist eingezogen!',S.st.n+' · '+(S.st.z||STN0)+' × '+(S.st.z||STN0)+' Felder');
  }
}
async function stFriendAction(s,b,act) {
  if(act==='show'){
    closeDlg();goHaus();ui.hv='nb';render();
    const target=document.querySelector('.st-ask [data-act="fr-city-join"],.st-ask [data-act="fr-city-yes"]');
    target?.scrollIntoView({block:'center'});target?.focus({preventScroll:true});return;
  }
  const peer=b.dataset.peer,nb=s.pics.get(peer);
  if(!confirmedPeer(s,peer)||!nb?.town)return;
  if(act==='visit'){
    if(nb.town.type==='yes' && nb.town.reply===stLink(peer,true)?.id)await cityOpen(peer,nb.town.reply);
    return;
  }
  if(act==='home'){
    return cityOpen(s.uid,null,peer);
  }
  if(!s.handle || AC.conflict || !navigator.onLine)return toast('Bitte prüfe deine Verbindung und Kontosynchronisierung.');
  const tag=await pokeTag(s.uid,peer,'town','v1');
  if(!confirmedPeer(s,peer)||s.pics.get(peer)!==nb||AC.conflict)return;
  const mine=stLink(peer,true),host=stLink(peer,false);
  const row={peer,owner:s.uid,name:nb.n,tag,type:act};
  let message='';
  const replace=(old,next)=>{
    S.st.links=S.st.links.filter(x=>x!==old);
    if(next)S.st.links.push(next);
  };
  if(['invite','ask','join','pass','yes','no'].includes(act) &&
     !(stAsGuest(act)?mine:host) && S.st.links.length>=(['invite','ask'].includes(act)?96:128))
    return toast('Ziehe zuerst eine offene Stadtanfrage oder Einladung zurück.');
  if(act==='invite'){
    if(stIncoming(nb)||host?.type==='yes'||host?.type==='invite')return;
    if(stReserved()>=STGUESTS)return toast('Alle Wohnplätze sind belegt.');
    row.id=stOrderId();replace(host,row);message='Einladung gesendet';
  } else if(act==='withdraw'){
    if(host?.type!=='invite')return;
    replace(host);message='Einladung zurückgezogen';
  } else if(act==='join'||act==='pass'){
    if(!stInvited(nb))return;
    row.id=nb.town.invite;replace(mine,row);
    message=act==='join'?'Einladung angenommen':'Einladung abgelehnt';
  } else if(act==='ask'){
    if(stInvited(nb) || (mine && mine.type!=='pass' && !(nb.town.type==='no' && nb.town.reply===mine.id)))return;
    row.id=stOrderId();replace(mine,row);message='Beitritt angefragt';
  } else if(act==='cancel'){
    if(!mine)return;
    const joined=nb.town.type==='yes' && nb.town.reply===mine.id;
    if(joined && !confirm('Die Stadt von '+nb.n+' verlassen?'))return;
    if(joined)await cityLeave(s,peer,mine.id);
    if(!acCurrent(s))return;
    replace(mine);message=joined?'Stadt verlassen':'Beitritt zurückgezogen';
  } else if(act==='yes'||act==='no'){
    if(!stIncoming(nb))return;
    row.id=nb.town.ask;row.type='no';replace(host,row);
    if(act==='yes'){
      if(!stAdmit(row)){replace(row,host);return toast('Alle Wohnplätze sind belegt.');}
      message='Eingezogen · '+STN+' × '+STN+' Felder';
    }else message='Anfrage abgelehnt';
  } else if(act==='remove' && host?.type==='yes'){
    if(!confirm(nb.n+' aus deiner Stadt entfernen? Die Fläche bleibt erhalten.'))return;
    host.type='no';cityOwn(stSync);message='Aus der Stadt entfernt';
  } else return;
  save();render();
  const ok=await acFlush(s);
  if(!acCurrent(s))return;
  const posted=ok && await friendPublish(s);
  if(!acCurrent(s))return;
  if(!posted)return toast('Änderung noch nicht bestätigt. Bitte Synchronisierung prüfen.');
  if(act==='invite')friendFlash(s,'request',message,nb.n+' · '+S.st.n);
  else if(['ask','yes','join'].includes(act))friendFlash(s,'friends',message,nb.n);
  else toast(message+'.');
}
