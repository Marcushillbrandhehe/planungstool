// Ein Dokument je gegründeter Stadt. Mitglieder hängen ausschließlich ihre
// eigenen Aktionen an. Der Gründer fasst diese beim nächsten Abgleich zusammen.
const cityRef=owner=>AC.core.F.doc(AC.core.db,'cities',owner);
function cityDoc(data,members,prev,left={}){
  return {version:(prev?.version||0)+1,base:JSON.stringify(data),members,left,ops:[],at:AC.core.F.serverTimestamp()};
}
function cityOwn(fn){
  return cityWith({board:S.st,money:S.friendMoney},fn);
}
function cityPublish(s){
  if(!acCurrent(s)||!s.ready||!s.handle||AC.conflict||s.dirty||s.friendError)return;
  if(!S.cityOnline&&!stGuests().length)return;
  const host=s.uid, members=Object.fromEntries(stGuests().filter(x=>x.owner===host).map(x=>[x.peer,x.id]));
  const people=Object.fromEntries(stGuests().filter(x=>x.owner===host).map(x=>[x.peer,x.name]));
  people[host]='@'+s.handle;
  const income={day:S.friendMoney.day,night:S.friendMoney.night};
  const key=JSON.stringify([members,income,today()]);
  if(s.cityKey===key)return s.cityPublishing;
  if(s.cityPublishing)return s.cityPublishing.then(()=>cityPublish(s));
  const {F,db}=AC.core,ref=cityRef(host);
  s.cityPublishing=F.runTransaction(db,async tx=>{
    const snap=await tx.get(ref), prev=snap.data();
    if(!acCurrent(s)||AC.conflict||s.dirty)throw Error('changed');
    // Nur ein Gerät mit dem aktuellen privaten Stand darf die Mitgliederliste abgleichen.
    const account=await tx.get(s.state);
    if(account.data()?.state!==AC.lastState)throw Error('changed');
    let data;
    if(prev)data=cityLoad(prev,host);
    else{
      const {p,t,n,z,own,l,e,pop,districts,port,pier,ferry}=S.st;
      const board=JSON.parse(JSON.stringify({v:2,g:1,pa:1,n,p,t,z,own,l,e,pop,districts,port,pier,ferry}));
      data={board,people,money:{...income},earned:{...income},history:[]};
    }
    const b=data.board,left={};
    for(const uid of Object.keys(prev?.left||{})){
      if(members[uid] && prev.members[uid]===members[uid])left[uid]=true;
    }
    data.people=people;
    for(const k of ['day','night']){
      data.money[k]+=Math.max(0,income[k]-data.earned[k]);
      data.earned[k]=Math.max(income[k],data.earned[k]);
    }
    cityWelcome(data,host,Object.keys(members).filter(uid=>!left[uid]));
    cityWith(data,()=>{
      b.p=b.p.filter(e=>!stIt(e[0]).nb || Object.hasOwn(members,e[0].slice(8)));
      for(const uid of Object.keys(members)){
        const id=cityId(host,uid);
        if(b.p.some(e=>e[0]===id))continue;
        const count=b.p.filter(e=>e[0].startsWith('nb:')).length;
        const q=count<b.districts && stPlatz(stIt(id),STN-1,STAUS-1,b.t,stOcc(b.p));
        if(q)b.p.push([id,q.x,q.y,q.r,0]);
        else{
          cityRequire(b.districts<STGUESTS);
          const old=STN,y=STAUS;cityGrow(b);b.districts++;
          b.p.push([id,old,y-2,0,0]);
        }
      }
      stPopTag();erTag();
    });
    const next=cityDoc(data,members,prev,left);
    if(!prev || prev.ops.length || next.base!==prev.base || JSON.stringify(prev.members)!==JSON.stringify(members))tx.set(ref,next);
    return true;
  }).then(()=>{
    if(!acCurrent(s))return false;
    s.cityKey=key;
    if(!S.cityOnline){S.cityOnline=true;save();}
    return true;
  }).catch(err=>{
    if(acCurrent(s)&&err.message!=='changed'){AC.failed=err;toast('Stadt konnte nicht abgeglichen werden. '+acWhy(err));}
    return false;
  }).finally(()=>{s.cityPublishing=null;});
  return s.cityPublishing;
}
function cityExit(){
  cityView?.off?.();cityView=null;
}
function cityReset(){
  if(sdr)stStop();
  stClear();stSim=[];ui.sc=null;ui.sxy=null;ui.snew=null;ui.sck=0;
}
async function cityOpen(owner,seat,focusPeer){
  if(cityMissing() && !await cityReady([owner,seat,focusPeer]))return;
  const s=AC.session;
  if(!acCurrent(s))return;
  owner=owner||s.uid;
  const self=owner===s.uid;
  if(!self && (!confirmedPeer(s,owner)||!seat))return;
  cityExit();closeDlg();
  const from=view+ui.hv, start=Date.now();
  const v=cityView={owner,session:s,seat,ref:cityRef(owner),version:0};
  const fail=e=>{
    if(cityView!==v)return;
    const visible=!!v.data && stNow();
    cityExit();
    if(visible){cityReset();closeDlg();if(ui.fs)fsOff();ui.hv='nb';render();}
    if(!self && (!e || e.code==='permission-denied'))
      return toast('Die Stadt ist noch nicht freigegeben oder deine Mitgliedschaft ist beendet.');
    toast('Die Stadt konnte nicht geladen werden. '+acWhy(e||AC.failed),'Erneut versuchen',()=>queueMicrotask(()=>cityOpen(owner,seat,focusPeer)));
  };
  // Einen Ausfall meldet Firebase hier nicht von selbst. Der Klick soll trotzdem nicht ins Leere gehen.
  const watch=setInterval(()=>{
    if(cityView!==v||v.data)return clearInterval(watch);
    if(view+ui.hv!==from)return cityExit();
    if(Date.now()-start>(navigator.onLine===false?3000:20000))return fail(AC.failed||{code:'deadline-exceeded'});
    if(document.getElementById('toast').hidden)toast(CITYWAIT);
  },1000);
  if(self){
    if(s.dirty)await acFlush(s);
    await cityPublish(s);
  }
  if(cityView!==v||!acCurrent(s))return;
  v.off=AC.core.F.onSnapshot(v.ref,{includeMetadataChanges:true},snap=>{
    if(cityView!==v||!acCurrent(s)||snap.metadata.hasPendingWrites||snap.metadata.fromCache)return;
    const doc=snap.data();
    if(!doc||(!self && (doc.members[s.uid]!==seat || doc.left[s.uid])))return fail();
    if(doc.version<=v.version)return;
    let data;
    try{data=cityDisplay(cityLoad(doc,owner),owner,s);}catch(e){return fail(e);}
    const first=!v.data;
    // Wer beim Laden schon woanders hingegangen ist, wird nicht in die Stadt zurückgeholt.
    if(first?view+ui.hv!==from:!stNow()){cityExit();return;}
    const pos=ui.sxy, prev=v.data?.board;
    v.version=doc.version;v.data=data;
    cityReset();
    if(first){
      cityWaitOff();
      view=S.tab='haus';ui.hv='st';ui.vo=false;ui.arr=false;ui.in='';ui.gs='';ui.inA='st';
      stMass();ui.sz=true;ui.szk=stStartZoom();
      if(focusPeer){ui.sp=data.board.p.findIndex(e=>e[0]==='nb:user:'+focusPeer);ui.szf=1;}
    }
    stMass();
    if(!first)ui.sxy=pos;
    if(!first && portOpen() && !portOpen(prev))portFocus();
    else render();
    if(first)inFoc('#sth');
    if(self && doc.ops.length>30){s.cityKey='';cityPublish(s);}
  },fail);
}
function cityCanonical(v,entry){
  if(!entry)return null;
  const copy=entry.slice(), me=v.session.uid;
  if(v.owner!==me){
    if(copy[0]==='hof')copy[0]=cityId(v.owner,me);
    else if(copy[0]===cityId(me,v.owner))copy[0]='hof';
  }
  return copy;
}
async function citySend(kind,target,...args){
  const v=cityActive();
  if(!v?.data||v.busy||!acCurrent(v.session)||AC.conflict||!navigator.onLine)
    return toast(v?.busy?'Die letzte Änderung wird noch gespeichert.':'Bitte warte auf die Verbindung zur Stadt.');
  const s=v.session,{F,db}=AC.core;
  if(Array.isArray(target))target=cityCanonical(v,target);
  const op={uid:s.uid,cmd:JSON.stringify([kind,target,...args]),time:Date.now()};
  const version=v.version;
  v.busy=true;
  try{
    const message=await F.runTransaction(db,async tx=>{
      const doc=(await tx.get(v.ref)).data();
      cityRequire(cityView===v && acCurrent(s) && doc && doc.version===version,'Die Stadt hat sich geändert. Bitte wähle den Platz erneut.');
      const self=s.uid===v.owner;
      cityRequire(self || (doc.members[s.uid]===v.seat&&!doc.left[s.uid]));
      const data=cityLoad(doc,v.owner);
      cityReduce(data,v.owner,op);
      if(self)tx.set(v.ref,cityDoc(data,doc.members,doc,doc.left));
      else tx.update(v.ref,{version:doc.version+1,ops:[...doc.ops,op],at:F.serverTimestamp()});
      return data.history[0].what;
    });
    if(cityActive()===v){closeDlg();if(ui.fs)fsShop(false);toast(message+'.');}
  }catch(err){
    if(cityActive()===v)toast(err.code==='aborted'?'Die Stadt hat sich geändert. Bitte versuche es erneut.':err.code==='permission-denied'&&v.owner!==s.uid?'Änderung nicht gespeichert. Bitte prüfe deine Mitgliedschaft.':err.code?'Änderung nicht gespeichert. '+acWhy(err):err.message);
  }finally{v.busy=false;}
}
async function cityLeave(s,owner,id){
  const {F,db}=AC.core,ref=cityRef(owner);
  try{
    await F.runTransaction(db,async tx=>{
      const doc=(await tx.get(ref)).data();
      if(!acCurrent(s)||!doc||doc.members[s.uid]!==id)return;
      tx.update(ref,{version:doc.version+1,left:{...doc.left,[s.uid]:true},at:F.serverTimestamp()});
    });
  }catch(e){if(e.code!=='permission-denied')throw e;}
}
