// Zusatzzeit gilt für einen PlayDo-Tag. Der normale Plan bleibt unverändert.
// Ein Zwischenstand ersetzt nicht den abschließenden Bildschirmzeit-Eintrag.
const xtInt=(n,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
function xtLimit(k,state=S){
  const day=state.timePlans?.[k];
  if(xtInt(day?.base,1,1440)&&xtInt(day?.extra,0,1440-day.base))return day.base+day.extra;
  return state.scr.d[k]?.p||state.scr.plan;
}
function xtUsed(k,state=S){
  const sc=state.scr,shots=Object.values(sc.h?.[k]||{}).filter(a=>Array.isArray(a)&&smSocial(a[0])).reduce((total,a)=>total+(+a[1]||0),0);
  return Math.max(sc.d[k]?.m||0,state.timePlans?.[k]?.reported||0,shots);
}
const xtFee=(state=S)=>Math.max(0,Math.floor(state.coins||0));
function xtRecord(state,day,reported){
  const base=xtLimit(day,state);
  state.timePlans=Object.fromEntries(Object.entries(state.timePlans||{}).filter(([k])=>okDay(k)&&k>=addD(day,-400)));
  const plan=state.timePlans[day]||{base,extra:0};
  plan.reported=Math.max(plan.reported||0,reported);
  return state.timePlans[day]=plan;
}
function xtBook(state,amount,reason){
  if(!amount)return;
  state.coins+=amount;
  state.coinLog.unshift({d:today(),t:hm(nowMin()),n:amount,w:reason});
  state.coinLog.length=Math.min(40,state.coinLog.length);
}
function xtDebit(state,row,name){
  const k=today(),p=xtLimit(k,state);
  if(row.day!==k||p!==row.base||p+row.min>1440||xtUsed(k,state)<p)throw Error('limit');
  if(row.cost>xtFee(state))throw Error('coins');
  xtBook(state,-row.cost,'Zusatzzeit von '+name+' · '+row.min+' Min');
  xtRecord(state,k,p).extra+=row.min;
  const e=state.scr.d[k];
  if(!e||e.x)return;
  const over=e.m>e.p;
  e.p=p+row.min;
  if(over&&scrOk(e)){
    // Nur ein noch vorhandenes Loch dieses Tages zurücknehmen.
    const ho=state.plot.ho;
    for(const z of Object.keys(ho))if(ho[z]===k)delete ho[z];
    e.b=0;
    if(!e.n){e.n=SMPAY;xtBook(state,SMPAY,smLog(k));}
  }
}
function xtFriends(s=AC.session){
  if(!s?.handle)return [];
  return (s.links||[]).filter(r=>r.accepted).map(r=>r.sender===s.uid?
    {id:r.recipient,name:'@'+r.toName}:{id:r.sender,name:'@'+r.fromName});
}
const xtPeer=(s,id)=>xtFriends(s).find(f=>f.id===id);
const xtClosed=r=>['close','ack'].includes(r.kind);
const xtActive=r=>!xtClosed(r)&&r.kind!=='paid'&&r.day===today();
const xtTurn=r=>!r.sent&&['ask','offer','bid','yes'].includes(r.kind)&&xtActive(r);
const xtSame=(a,b)=>a.min===b.min&&a.cost===b.cost;
const xtLocal=(doc,peer,buyer)=>doc?.rows?.find(r=>r.peer===peer&&r.buyer===buyer);
// Eine Antwort muss genau die letzte Version bezeichnen. Die Richtung der
// Nachricht kommt aus dem authentifizierten Absender, nicht aus dem Angebot.
function xtCurrent(doc,inbox,peer,buyer){
  const own=xtLocal(doc,peer,buyer),remote=inbox?.find(r=>r.buyer===buyer);
  if(remote&&(!buyer&&remote.kind==='ask'&&(!own||remote.id!==own.id)
      ||own&&remote.id===own.id&&remote.reply===own.rev&&remote.day===own.day&&remote.base===own.base)){
    return {...remote,peer,sent:false};
  }
  return own?{...own,sent:true}:null;
}
function xtList(s=AC.session){
  if(!s?.xt)return [];
  return xtFriends(s).flatMap(f=>[true,false].map(buyer=>xtCurrent(s.xt,s.pics.get(f.id)?.xtIn,f.id,buyer)))
    .filter(r=>r&&(r.day===today()||r.kind==='paid'));
}
function xtAllowed(last,kind,buyer,own){
  if(kind==='ask')return buyer&&(!last||xtClosed(last)||last.day!==today()&&last.kind!=='paid');
  if(!last)return false;
  if(kind==='close')return xtActive(last);
  if(last.sent)return false;
  if(kind==='ack')return !buyer&&last.kind==='paid'&&['yes','offer'].includes(own?.kind)&&xtSame(own,last);
  if(!xtActive(last))return false;
  if(buyer){
    if(kind==='bid')return ['offer','yes'].includes(last.kind);
    return kind==='paid'&&(last.kind==='offer'||last.kind==='yes'&&own?.kind==='bid'&&xtSame(own,last));
  }
  return kind==='yes'?last.kind==='bid':kind==='offer'&&['ask','bid'].includes(last.kind);
}
function xtNext(state,doc,inbox,peer,name,cmd){
  const {kind,buyer}=cmd,own=xtLocal(doc,peer,buyer),last=xtCurrent(doc,inbox,peer,buyer);
  if(kind==='budget'){
    if(!buyer||!last?.sent||last.rev!==cmd.rev||!xtActive(last)||!['ask','bid'].includes(last.kind))throw Error('stale');
    return {...own,cap:Math.min(own.cap,xtFee(state))};
  }
  if((kind!=='ask'&&cmd.rev!==last?.rev)||!xtAllowed(last,kind,buyer,own))throw Error('stale');
  const first=kind==='ask',edit=first||kind==='offer'||kind==='bid';
  const base=first?xtLimit(today(),state):last.base;
  const min=edit?cmd.min:last.min,cost=first?0:edit?cmd.cost:last.cost;
  const cap=buyer&&edit?xtFee(state):last.cap;
  if(!xtInt(min,1,1440-base)||kind!=='close'&&!xtInt(cost,0,cap))throw Error('amount');
  if(first){
    if(!xtInt(cmd.used,base,1440)||cmd.used<xtUsed(today(),state))throw Error('limit');
    xtRecord(state,today(),cmd.used);
  }
  const trail=first?[]:[...last.trail,{kind:last.kind,min:last.min,cost:last.cost}].slice(-4);
  const row={peer,buyer,day:first?today():last.day,id:first?crypto.randomUUID():last.id,
    rev:crypto.randomUUID(),reply:first?'':last.sent?last.reply:last.rev,base,kind,min,cost,cap,trail};
  if(kind==='paid')xtDebit(state,row,name);
  if(kind==='ack')xtBook(state,cost,'Zusatzzeit für '+name+' · '+min+' Min');
  return row;
}
