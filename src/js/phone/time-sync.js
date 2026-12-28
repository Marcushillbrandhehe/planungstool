// Der bestehende Freundeskanal ist für alle bestätigten Freunde lesbar.
// Pro Empfänger wird deshalb nur ein verschlossener Umschlag veröffentlicht.
// Der private Schlüssel liegt im eigenen PlayDo-Bereich, nie im Export.
const xtCurve={name:'ECDH',namedCurve:'P-256'};
const xtB64=buf=>btoa(String.fromCharCode(...new Uint8Array(buf)));
const xtBytes=str=>Uint8Array.from(atob(str),ch=>ch.charCodeAt(0));
async function xtKey(doc,pub){
  const api=crypto.subtle;
  const priv=await api.importKey('jwk',doc.secret,xtCurve,false,['deriveKey']);
  const other=await api.importKey('raw',xtBytes(pub),xtCurve,false,[]);
  return api.deriveKey({name:'ECDH',public:other},priv,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
const xtCipher=(iv,from,to)=>({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(JSON.stringify(['PlayDo-Zeit',from,to]))});
async function xtSeal(doc,uid,pub,row){
  const {peer,buyer,day,id,rev,reply,base,kind,min,cost,cap,trail}=row;
  const bytes=new TextEncoder().encode(JSON.stringify({buyer:!buyer,day,id,rev,reply,base,kind,min,cost,cap,trail}));
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const body=await crypto.subtle.encrypt(xtCipher(iv,uid,peer),await xtKey(doc,pub),bytes);
  return xtB64(iv)+xtB64(body);
}
async function xtOpen(doc,uid,peer,wire){
  if(!doc||typeof wire?.pub!=='string'||wire.pub.length!==88||!Array.isArray(wire.mail)||!wire.mail.length)return [];
  const key=await xtKey(doc,wire.pub);
  const rows=[];
  for(const box of wire.mail.slice(0,40)){
    if(typeof box!=='string'||box.length>2400)continue;
    try{
      const data=await crypto.subtle.decrypt(xtCipher(xtBytes(box.slice(0,16)),peer,uid),key,xtBytes(box.slice(16)));
      const r=JSON.parse(new TextDecoder().decode(data));
      if(typeof r.buyer!=='boolean'||!okDay(r.day)||![r.id,r.rev].every(v=>typeof v==='string'&&/^[a-f0-9-]{36}$/.test(v))
        ||!xtInt(r.base,1,1439)||!xtInt(r.min,1,1440-r.base)||!xtInt(r.cap,0)||!xtInt(r.cost,0,['bid','close'].includes(r.kind)?Number.MAX_SAFE_INTEGER:r.cap)
        ||!(r.buyer?['offer','yes','ack','close']:['ask','bid','paid','close']).includes(r.kind)
        ||!Array.isArray(r.trail)||r.trail.some(a=>!xtInt(a?.min,1,1440)||!xtInt(a.cost,0)))continue;
      rows.push(r);
    }catch{ /* Für ein anderes Konto bestimmt. */ }
  }
  return rows;
}
function xtProjection(plot,doc){
  if(!doc)return plot;
  const value=JSON.parse(plot);
  value.xt={pub:doc.pub,mail:doc.rows.map(r=>r.box)};
  const result=JSON.stringify(value);
  if(result.length>20000)throw Error('space');
  return result;
}
// Grundstücksänderungen dürfen parallel bestätigte Zahlungen nicht überschreiben.
function xtPublish(s,plot){
  const {F,db}=AC.core,ref=F.doc(db,'friendPlots',s.uid);
  if(!s.xtRef)return F.setDoc(ref,{plot});
  return F.runTransaction(db,async tx=>{
    const doc=(await tx.get(s.xtRef)).data();
    if(!acCurrent(s))throw Error('stale');
    tx.set(ref,{plot:xtProjection(plot,doc)});
  });
}
async function xtReadPeer(s,nb,wire){
  nb.xtWire=wire;
  if(!s.xt)return;
  try{
    const rows=await xtOpen(s.xt,s.uid,nb.peer,wire);
    if(!acCurrent(s)||s.pics.get(nb.peer)!==nb||wire!==nb.xtWire)return;
    nb.xtIn=rows;
    xtRefresh(s);
  }catch{nb.xtIn=[];}
}
async function xtBoot(s){
  if(s.xtRef||!s.handle||!crypto.subtle)return;
  const {F,db}=AC.core;
  s.xtRef=F.doc(db,'users',s.uid,'playdo','timeDeals');
  const fail=()=>{if(acCurrent(s)){s.xtError=true;friendPublish(s);xtPaint(s);}};
  s.off.push(F.onSnapshot(s.xtRef,{includeMetadataChanges:true},async snap=>{
    if(!acCurrent(s)||snap.metadata.hasPendingWrites||snap.metadata.fromCache||AC.removing)return;
    if(!snap.exists()){
      try{
        const pair=await crypto.subtle.generateKey(xtCurve,true,['deriveKey']);
        const secret=await crypto.subtle.exportKey('jwk',pair.privateKey);
        const pub=xtB64(await crypto.subtle.exportKey('raw',pair.publicKey));
        await F.runTransaction(db,async tx=>{
          const saved=await tx.get(s.xtRef);
          if(acCurrent(s)&&!AC.removing&&!saved.exists())tx.set(s.xtRef,{secret,pub,rows:[]});
        });
      }catch{fail();}
      return;
    }
    const init=!s.xt;
    s.xt=snap.data();s.xtError=false;
    if(init){
      s.plotKey='';friendPublish(s);
      for(const nb of s.pics.values())if(nb?.xtWire)xtReadPeer(s,nb,nb.xtWire);
    }
    xtRefresh(s);
  },fail));
  const wake=()=>xtRefresh(s);
  window.addEventListener('online',wake);
  const timer=setInterval(wake,30000);
  s.off.push(()=>{clearInterval(timer);window.removeEventListener('online',wake);});
}
// Beide Seiten schreiben ausschließlich ihren eigenen Spielstand. Die Zahlung
// und der Beleg werden gemeinsam gespeichert, die Gegenseite bucht gegen genau
// dieses Angebot. Bei Wiederholung desselben Belegs passt die Version nicht mehr.
async function xtTransfer(s,cmd){
  const {F,db}=AC.core,uid=s.uid,peer=cmd.peer;
  const mine=F.doc(db,'friendPlots',uid),theirs=F.doc(db,'friendPlots',peer);
  const local=JSON.stringify(S),day=today(),base=AC.lastState;
  return F.runTransaction(db,async tx=>{
    const [saved,account,src,dst]=await Promise.all([tx.get(s.xtRef),tx.get(s.state),tx.get(mine),tx.get(theirs)]);
    const doc=saved.data(),friend=xtPeer(s,peer);
    if(!doc||!friend||account.data()?.state!==base||!dst.exists())throw Error('stale');
    const wire=JSON.parse(dst.data().plot).xt;
    if(!wire?.pub)throw Error('version');
    const inbox=await xtOpen(doc,uid,peer,wire);
    const state=JSON.parse(local);
    const row=xtNext(state,doc,inbox,peer,friend.name,cmd);
    row.box=await xtSeal(doc,uid,wire.pub,row);
    const from=addD(day,-1);
    doc.rows=doc.rows.filter(r=>{
      if(r.peer===peer&&r.buyer===row.buyer)return false;
      if(s.cityReady?.size===2&&!xtPeer(s,r.peer)&&r.kind!=='paid')return false;
      if(r.day>=from)return true;
      const incoming=s.pics.get(r.peer)?.xtIn;
      if(!incoming)return true;
      const latest=xtCurrent(doc,incoming,r.peer,r.buyer);
      // Ein offener Zahlungsbeleg bleibt auch nach dem Tageswechsel gültig.
      return latest.kind==='paid'||r.kind==='ack'&&incoming.some(v=>v.rev===r.reply);
    });
    if(doc.rows.length>=40)throw Error('space');
    doc.rows.push(row);
    if(!acCurrent(s)||AC.conflict||AC.removing||day!==today()||!xtPeer(s,peer)||JSON.stringify(S)!==local)throw Error('stale');
    const plot=xtProjection(src.data()?.plot||friendPlot(),doc);
    tx.set(s.xtRef,doc);tx.set(mine,{plot});
    const after=JSON.stringify(state);
    if(after!==local)tx.set(s.state,{state:after,v:1,updatedAt:F.serverTimestamp()});
    return {row,doc,after:after!==local?after:null};
  });
}
function xtIssue(e){
  return ({coins:'Deine Taler reichen nicht mehr. Mach ein günstigeres Gegenangebot.',
    limit:'Prüfe deinen aktuellen Tagesplan und die verbrauchten Minuten.',
    amount:'Prüfe Minuten und Taler. Der Preis darf das Guthaben nicht übersteigen.',
    stale:'Das Angebot oder der Spielstand hat sich geändert. Prüfe den aktuellen Stand.',
    version:'Dein Freund muss zuerst die aktuelle PlayDo-Version öffnen.',
    space:'Dein Postfach ist gerade voll. Schließe zuerst eine andere Verhandlung ab.',
    sync:'Prüfe deine Verbindung und die Kontosynchronisierung.'})[e.message]||'Nicht bestätigt. Prüfe deine Verbindung und das aktuelle Angebot.';
}
async function xtSend(cmd,auto=false){
  const s=AC.session;
  if(!acCurrent(s)||!s.xt||s.xtBusy)return;
  s.xtBusy=true;
  const modal=g$('xt-modal');
  if(modal)modal.querySelectorAll('button').forEach(b=>b.disabled=true);
  let op=null,ok=false;
  try{
    if(!navigator.onLine||AC.conflict||AC.removing||!await acFlush(s)||!acCurrent(s)||s.writing)throw Error('sync');
    op=s.writing=xtTransfer(s,cmd);
    const {row,doc,after}=await op;
    if(!acCurrent(s))return;
    s.xt=doc;ok=true;
    if(after&&!s.incoming)s.incoming=after;
    if(!auto&&modal&&modal===g$('xt-modal'))closeDlg();
    const name=xtPeer(s,cmd.peer)?.name||'Freund';
    const msg={ask:'Anfrage gesendet.',bid:'Gegenangebot gesendet.',offer:'Angebot gesendet.',close:'Verhandlung beendet.',
      yes:'Zugestimmt. Die Abrechnung erfolgt bei der nächsten Verbindung.',
      paid:'Heute +'+row.min+' Min · '+(row.cost?row.cost+' Taler an '+name:'kostenlos')+'.',
      ack:row.cost?'+'+row.cost+' Taler von '+name+'.':'Zusatzzeit freigegeben.'};
    if(msg[cmd.kind])toast(msg[cmd.kind]);
  }catch(e){
    if(acCurrent(s)){
      if(!auto){const alert=g$('xt-error');if(alert)alert.textContent=xtIssue(e);else toast(xtIssue(e));}
      else s.xtRetry=Date.now()+15000;
    }
  }finally{
    if(op&&s.writing===op)s.writing=null;
    s.xtBusy=false;
    if(acCurrent(s)){
      if(op&&s.incoming){const raw=s.incoming;s.incoming='';acReceive(s,raw);}
      if(s.dirty&&!AC.conflict)acTouch();
      acSchedule(s);
      if(modal?.isConnected)modal.querySelectorAll('button').forEach(b=>b.disabled=false);
      if(ok)xtRefresh(s);else xtPaint(s);
    }
  }
}
function xtRefresh(s){
  if(!acCurrent(s)||!s.xt)return;
  xtPaint(s);
  if(s.xtBusy||s.writing||AC.conflict||AC.removing||!navigator.onLine||Date.now()<s.xtRetry)return;
  // Nur ein selbst verbindlich abgegebenes Gegenangebot darf automatisch
  // bezahlt werden. Fremde Nachrichten allein reichen niemals aus.
  for(const r of xtList(s)){
    if(r.sent){
      if(r.buyer&&xtActive(r)&&['ask','bid'].includes(r.kind)&&r.cap>xtFee())
        return void xtSend({peer:r.peer,buyer:true,rev:r.rev,kind:'budget'},true);
      continue;
    }
    const own=xtLocal(s.xt,r.peer,r.buyer);
    if(!own||!xtSame(own,r)||own.rev!==r.reply)continue;
    const cmd={peer:r.peer,buyer:r.buyer,rev:r.rev};
    if(!r.buyer&&r.kind==='paid'&&['yes','offer'].includes(own.kind))return void xtSend({...cmd,kind:'ack'},true);
    if(r.buyer&&r.kind==='yes'&&own.kind==='bid'&&r.cost<=xtFee()&&xtLimit(today())===r.base)
      return void xtSend({...cmd,kind:'paid'},true);
  }
}
