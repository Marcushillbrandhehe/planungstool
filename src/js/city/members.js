// Beitritte sind gerichtet. Eine Zusage gilt nur für die konkrete Anfrage.
// Die Marken im Freunde-Dokument enthalten keine Namen oder fremden Konto-IDs.
const STGUESTS=32;
const stLimit = () => STNX + 2*(S.st.districts||0);
const stGuests = () => (S.st.links||[]).filter(x=>x.type==='yes');
const stResidents = () => stGuests().map(x=>(x.owner===AC.session?.uid && AC.session?.pics?.get(x.peer)) ||
  {id:'user:'+x.peer,n:x.name,own:[],wall:'weiss',roof:'rot',vz:[],vp:[]});
function stReadLinks(h,n) {
  const validId = id => typeof id==='string' && /^[a-zA-Z0-9-]{1,128}$/.test(id);
  const seen=new Set();
  n.links=[];
  for(const x of (Array.isArray(h.links)?h.links:[]).slice(0,128)){
    if(!x || !validId(x.owner) || !validId(x.peer) || !['ask','yes','no'].includes(x.type) ||
       !/^[a-f0-9]{32}$/.test(x.tag) || !/^[a-f0-9]{12}$/.test(x.id))continue;
    const key=x.peer+(x.type==='ask'?'?':'!');
    if(seen.has(key))continue;
    seen.add(key);
    n.links.push({owner:x.owner,peer:x.peer,type:x.type,id:x.id,tag:x.tag,name:stName(x.name)});
  }
  n.districts=Math.max(0,Math.min(STGUESTS,Math.floor(+h.districts||0)));
}
const stLink = (peer,ask) => S.st.links.find(x=>x.owner===AC.session?.uid && x.peer===peer && (x.type==='ask')===ask);
function stWire() {
  return S.st.links.filter(x=>x.owner===AC.session?.uid).map(x=>[x.tag,x.id,x.type]);
}
function stIncoming(nb) {
  return nb?.town?.ask && stLink(nb.peer,false)?.id!==nb.town.ask;
}
function stPending() {
  const s=AC.session;
  return s?.pics && acCurrent(s)?[...s.pics.values()].filter(nb=>stIncoming(nb) && confirmedPeer(s,nb.peer)):[];
}
function stBanner() {
  const list=stPending();
  return list.length?'<aside class="fr-inbox"><div>'+list.map(nb=>'<p><b>'+esc(nb.n)+'</b> möchte deiner Stadt beitreten.</p>').join('')+
    '</div><button class="btn" data-act="fr-city-show">Anfrage ansehen</button></aside>':'';
}
function stFriendRow(nb) {
  if(!nb?.town || !confirmedPeer(AC.session,nb.peer))return '';
  const mine=stLink(nb.peer,true), guest=stLink(nb.peer,false)?.type==='yes';
  const reply=mine && mine.id===nb.town.reply ? nb.town.type : '';
  const btn=(act,t,pri=false)=>'<button type="button" class="btn '+(pri?'pri':'ghost')+'" data-act="fr-city-'+act+'" data-peer="'+esc(nb.peer)+'">'+t+'</button>';
  const outgoing=reply==='yes'?'<b>Du bist Mitglied ✓</b>'+btn('visit','Stadt ansehen',true)+btn('cancel','Austreten'):
    mine && !reply?'<span>Beitritt angefragt</span>'+btn('cancel','Zurückziehen'):
    (reply==='no'?'<span>Anfrage abgelehnt</span>':'')+btn('ask','Stadtbeitritt anfragen');
  const incoming=stIncoming(nb)?'<div class="st-ask"><b>'+esc(nb.n)+' möchte in deine Stadt ziehen</b><small>Bei Zusage bekommt das Grundstück Platz am Rand. Bestätigte Freunde können den Stadtplan ohne Mitgliedernamen empfangen.</small>'+btn('yes','Annehmen',true)+btn('no','Ablehnen')+'</div>':
    guest?'<div class="st-ask"><b>In deiner Stadt</b>'+btn('home','Zum Grundstück')+btn('remove','Ausziehen lassen')+'</div>':'';
  return '<section class="st-friend">'+incoming+'<div><b>Stadt von '+esc(nb.n)+'</b>'+outgoing+'</div></section>';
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
  S.st.links=links.filter(x=>x.peer!==peer || (!all && x.type==='ask'));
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
async function stReceive(s,nb,raw) {
  const tag=await pokeTag(nb.peer,s.uid,'town','v1');
  if(!confirmedPeer(s,nb.peer)||s.pics.get(nb.peer)!==nb)return;
  const state={};
  for(const row of (Array.isArray(raw.town)?raw.town:[]).slice(0,128)){
    if(!Array.isArray(row)||row[0]!==tag||typeof row[1]!=='string'||!/^[a-f0-9]{12}$/.test(row[1]))continue;
    if(row[2]==='ask')state.ask=row[1];
    if(['yes','no'].includes(row[2])){state.reply=row[1];state.type=row[2];}
  }
  const prev=nb.town;
  nb.town=state;
  const answer=stLink(nb.peer,false), mine=stLink(nb.peer,true);
  if(!AC.conflict && answer && answer.id!==state.ask && stForget(nb.peer))save();
  if(state.type==='yes' && mine?.id===state.reply) {
    nb.town.plan=raw.plan;
    if(nb.liveUpdate && prev?.reply!==state.reply)friendFlash(s,'friends','Willkommen in der Stadt!',nb.n+' hat deinen Beitritt bestätigt.');
  }
  if(stNow() && answer?.type==='yes')render();
  friendPaint(s);
}
async function stFriendAction(s,b,act) {
  if(act==='show'){
    closeDlg();goHaus();ui.hv='nb';render();
    document.querySelector('.st-ask [data-act="fr-city-yes"]')?.focus();return;
  }
  const peer=b.dataset.peer,nb=s.pics.get(peer);
  if(!confirmedPeer(s,peer)||!nb?.town)return;
  if(act==='visit'){
    if(nb.town.type==='yes' && nb.town.reply===stLink(peer,true)?.id)stVisit(nb);
    return;
  }
  if(act==='home'){
    stGo();ui.sp=S.st.p.findIndex(e=>e[0]==='nb:user:'+peer);ui.szf=1;render();return;
  }
  if(!s.handle || AC.conflict || !navigator.onLine)return toast('Bitte prüfe deine Verbindung und Kontosynchronisierung.');
  const tag=await pokeTag(s.uid,peer,'town','v1');
  if(!confirmedPeer(s,peer)||s.pics.get(peer)!==nb||AC.conflict)return;
  const mine=stLink(peer,true);
  const row={peer,owner:s.uid,name:nb.n,tag,type:act};
  let message='';
  if(act==='ask'||act==='cancel'){
    if(act==='ask' && !mine && S.st.links.length>=96)return toast('Ziehe zuerst eine offene Stadtanfrage zurück.');
    if(act==='ask' && mine && !(nb.town.type==='no' && nb.town.reply===mine.id))return;
    if(act==='cancel' && !mine)return;
    if(act==='cancel' && nb.town.type==='yes' && !confirm('Die Stadt von '+nb.n+' verlassen?'))return;
    S.st.links=S.st.links.filter(x=>x!==mine);
    if(act==='ask'){
      row.id=Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>v.toString(16).padStart(2,'0')).join('');
      S.st.links.push(row);message='Beitritt angefragt';
    }else message=nb.town.type==='yes'?'Stadt verlassen':'Anfrage zurückgezogen';
  } else if(act==='yes'||act==='no'){
    if(!stIncoming(nb))return;
    if(S.st.links.length>=128)return toast('Es gibt zu viele offene Stadtanfragen.');
    if(act==='yes' && stGuests().length>=STGUESTS)return toast('Alle Wohnplätze sind belegt.');
    row.id=nb.town.ask;
    S.st.links.push(row);
    if(act==='yes'){
      try{stSettle(peer);stSync();}catch(e){S.st.links.pop();if(e.message==='full')return toast('Bitte zuerst zwei mal zwei Felder freimachen.');throw e;}
      message='Eingezogen · '+STN+' × '+STN+' Felder';
    }else message='Anfrage abgelehnt';
  } else if(act==='remove' && stLink(peer,false)?.type==='yes'){
    if(!confirm(nb.n+' aus deiner Stadt entfernen? Die Fläche bleibt erhalten.'))return;
    stLink(peer,false).type='no';stSync();message='Aus der Stadt entfernt';
  } else return;
  save();render();
  const ok=await acFlush(s);
  if(!acCurrent(s))return;
  const posted=ok && await friendPublish(s);
  if(!acCurrent(s))return;
  if(!posted)return toast('Änderung noch nicht bestätigt. Bitte Synchronisierung prüfen.');
  if(act==='ask'||act==='yes')friendFlash(s,'friends',message,nb.n);
  else toast(message+'.');
}
