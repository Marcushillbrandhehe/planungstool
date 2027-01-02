// Die private Stadt bleibt vom gerade geöffneten Stadtplan getrennt.
// Berechnungen laufen synchron auf einer Kopie, auch beim Transaktions-Retry.
let cityCalc=null,cityView=null;
const cityActive=()=>cityView && stNow() && AC.session===cityView.session ? cityView : null;
const cityData=()=>cityCalc || cityActive()?.data;
const stBoard=()=>cityData()?.board || S.st;
const cityWallet=()=>cityData()?.money || S.friendMoney;
const cityShared=()=>!!cityActive() || (stNow() && (S.cityOnline || stGuests().length>0));
function cityWith(data,fn){
  const was=[cityCalc,STN,STAUS,STMAX,STTMAX,STO,STV];
  try{cityCalc=data;stGr(data.board.z);return fn();}
  finally{[cityCalc,STN,STAUS,STMAX,STTMAX,STO,STV]=was;}
}
const cityId=(owner,uid)=>uid===owner?'hof':'nb:user:'+uid;
const cityFits=(it,x,y,r,i)=>[x,y,r].every(Number.isInteger) && r>=0 && r<(it.ro||2) &&
  stPasst(it,x,y,r,stBoard().t,stOcc(stBoard().p,i));
function cityRequire(value,message='Der Stadtplan hat sich geändert. Bitte versuche es erneut.'){
  if(!value)throw Error(message);
}
// Nur Aktionen übertragen. Kosten, Lager, Platz und Besitz werden beim Lesen
// unabhängig aus dem letzten gültigen Stadtplan berechnet.
function cityReduce(data,owner,op){
  return cityWith(data,()=>{
    const {board:b,money,people}=data, actor=op.uid;
    cityRequire(Object.hasOwn(people,actor));
    const [kind,target,x,y,r,c]=JSON.parse(op.cmd);
    const idx=Array.isArray(target)?b.p.findIndex(e=>JSON.stringify(e)===JSON.stringify(target)):-1;
    const e=b.p[idx], id=e?.[0] || target, it=typeof id==='string'?stIt(id):null;
    const night=!!it?.night, key=night?'night':'day';
    let cost=0,what='';
    function pay(n){
      cityRequire(Number.isSafeInteger(n)&&n>=0&&money[key]>=n,'Die Stadtkasse reicht dafür gerade nicht aus.');
      cost=n;
    }
    const color=()=>cityRequire(Number.isInteger(c)&&c>=0&&c<(it.c?STC[it.c].length:1));
    if(kind==='build'){
      cityRequire(it&&!it.hof&&!it.t&&cityFits(it,x,y,r),'Hier ist kein Platz mehr.');
      color();
      const free=stFrei(id)>0;
      cityRequire(free || (id!=='rat' && it.te==null && !paZu(id) && stOwn(id)<STMAX));
      if(!free){pay(it.p);b.own[id]=stOwn(id)+1;stBild1(id,cost);}
      const l=free?stLagRaus(id):0;
      b.p.push([id,x,y,r,c,...(l?[l]:[])]);
      what=it.n+(free?' aufgestellt':' gebaut');
    }else if(kind==='road'){
      cityRequire((target==='x' || (Object.hasOwn(STM,target) && STM[target].t))&&Array.isArray(x)&&x.length<=STN*2 &&
        x.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isInteger(v)&&v>=0&&v<STN)));
      const plan=stPlan(target,x);
      cityRequire(plan.ch.length && !plan.weg && !plan.hart,'Die Strecke ist belegt oder die Stadtkasse reicht nicht aus.');
      pay(plan.preis);
      if(plan.kauf)b.own[target]=stOwn(target)+plan.kauf;
      stSchreib(plan.ch);
      what=(target==='x'?'Wege entfernt':it.n+' gebaut')+' · '+stFeld(plan.n);
    }else if(kind==='schwebe'){
      cityRequire(!b.sw && swGeht(),'Dafür müssen zwei Stationen verbunden sein.');
      pay(SWPREIS);
      b.sw=1;
      what='U-Bahn zur Schwebebahn ausgebaut';
    }else if(kind==='marina'){
      const upgrade=portDeal(target,x);
      cityRequire(upgrade,'Der Ausbau hat sich geändert. Öffne den Hafen erneut.');
      pay(upgrade.price);
      b[target]=x+1;
      what=upgrade.done;
    }else if(kind==='port'){
      const step=PORT[portLevel()];
      cityRequire(portOpen() && target===portLevel() && step.price,'Der Hafen hat sich geändert. Öffne ihn erneut.');
      pay(step.price);
      b.port=target+1;
      what=step.done;
    }else if(kind==='land'){
      cityRequire(target===STN && STN<stLimit());
      pay(stLandP());
      // An zwei Rändern erweitern, damit fremde Grundstücke unverändert bleiben.
      cityGrow(b);
      what='Stadt erweitert · '+b.z+' × '+b.z;
    }else if(kind==='name'){
      cityRequire(actor===owner && typeof target==='string' && stName(target));
      b.n=stName(target);what='Stadt umbenannt';
    }else{
      cityRequire(e && it);
      cityRequire(!it.hof || id===cityId(owner,actor),'Nur der Besitzer darf dieses Grundstück verschieben.');
      if(kind==='move'){
        cityRequire(cityFits(it,x,y,r,idx),'Hier ist kein Platz mehr.');
        color();
        what=(it.hof?'Eigenes Grundstück':it.n)+(e[1]!==x||e[2]!==y?' versetzt':e[3]!==r?' gedreht':' umgestaltet');
        e.splice(1,4,x,y,r,c);
      }else if(kind==='away'){
        cityRequire(!it.hof && id!=='rat');
        b.p.splice(idx,1);stLagRein(id,stLv(e));what=it.n+' eingelagert';
      }else if(kind==='up'){
        const l=stLv(e);
        cityRequire(!it.hof&&l<stMx(it)&&(id==='rat'?paGeht():paBis(it,l)<=paSt()));
        pay(stUpP(it,l));e[5]=l+1;stBild1(id,cost);
        what=it.n+' verbessert · '+stLn(it,l+1);
      }else cityRequire(false);
    }
    money[key]-=cost;
    data.history.unshift({who:people[actor],what,cost,night,time:op.time});
    data.history.length=Math.min(80,data.history.length);
  });
}
// Startguthaben: Mit dem ersten Einzug beginnt die gemeinsame Stadt mit 200 für alle,
// danach bringt jede weitere Person einmalig 200. „welcomed“ bleibt nach dem Austritt erhalten, damit ein
// erneuter Beitritt nichts bringt. Ältere Städte ohne Liste erhalten es nachträglich.
const CITYGIFT=200;
function cityWelcome(data,owner,uids){
  const seen=data.welcomed=Array.isArray(data.welcomed)?data.welcomed:[];
  for(const uid of uids){
    if(seen.includes(uid))continue;
    const start=!seen.length;
    seen.push(uid);
    data.money.day+=CITYGIFT;
    data.history.unshift({who:data.people[start?owner:uid],what:start?'Startguthaben für die Stadt':'Neu in der Stadt',cost:-CITYGIFT,night:false,time:Date.now()});
  }
  data.history.length=Math.min(80,data.history.length);
}
function cityGrow(b){
  const old=STN,y=STAUS,road=stRd(stAt(old-1,y));
  nzWuchs(b,old);
  b.z=old+2;
  if(road==='s'||road==='f'){
    for(const k of [old+','+y,old+','+(y+1),(old+1)+','+(y+1)])b.t[k]='s';
    b.own.s=stOwn('s')+3;
  }
  stGr(b.z);
}
function cityLoad(doc,owner){
  const data=JSON.parse(doc.base);
  cityRequire(data.board && data.people && data.money && Array.isArray(data.history));
  const ids=Object.keys(doc.members);
  cityRequire(ids.every(uid=>/^[a-zA-Z0-9-]{1,128}$/.test(uid) && uid!==owner));
  data.people=Object.fromEntries([owner,...ids].map(uid=>[uid,stName(data.people[uid])]));
  for(const k of ['day','night'])cityRequire(Number.isSafeInteger(data.money[k]) && data.money[k]>=0);
  const raw={st:{...data.board,v:2,g:1,pa:1,links:[]}};
  cityWith({board:{}},()=>normSt(raw,new Set(ids.map(uid=>'user:'+uid))));
  delete raw.st.links;delete raw.st.nu;delete raw.st.h;
  data.board=raw.st;
  data.history=data.history.filter(e=>e && typeof e.who==='string' && typeof e.what==='string' &&
    Number.isSafeInteger(e.cost) && Number.isFinite(e.time)).slice(0,80);
  for(const op of doc.ops){
    // Ein ungültiger Beitrag darf spätere Aktionen nicht blockieren.
    if(!Object.hasOwn(doc.members,op.uid))continue;
    try{cityReduce(data,owner,op);}catch{}
  }
  return data;
}
function cityResidents(){
  const data=cityData();
  if(!data?.people)return stResidents();
  const s=AC.session;
  return Object.entries(data.people).filter(([uid])=>uid!==s.uid).map(([uid,name])=>s.pics.get(uid) ||
    {id:'user:'+uid,n:name,own:[],wall:'weiss',roof:'rot',vz:[],vp:[]});
}
function cityDisplay(data,owner,s){
  if(owner===s.uid)return data;
  // Im Editor des Mitglieds ist dessen eigenes Grundstück immer „hof“.
  for(const e of data.board.p){
    if(e[0]==='hof')e[0]='nb:user:'+owner;
    else if(e[0]==='nb:user:'+s.uid)e[0]='hof';
  }
  return data;
}
function cityHistory(){
  const data=cityActive()?.data;
  if(!data)return stWalletDialog();
  const list=data.history.map(e=>'<li>'+(e.cost?(e.night?STNIGHT:STDAY):'<span aria-hidden="true">✓</span>')+
    '<span><strong>'+esc(e.who)+'</strong> · '+esc(e.what)+'<small>'+esc(new Date(e.time).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'}))+'</small></span>'+
    '<b>'+(e.cost<0?'+'+tsd(-e.cost):e.cost?'−'+tsd(e.cost):'0')+'</b></li>').join('');
  dlg('<p class="kick">Gemeinsame Stadtkasse</p><h2 id="dlg-h">Bauchronik</h2>'+stMoneyBar()+
    '<p class="small">Alle Mitglieder bauen aus dieser Kasse. Sie enthält das bisherige Stadtguthaben und die Freundesserien-Boni der Gründerin oder des Gründers. Zum Start gibt es '+CITYGIFT+' Freundschaftstaler, für jede weitere Person einmalig '+CITYGIFT+' dazu. Deine anderen Städte bleiben getrennt.</p>'+
    (list?'<ul class="st-ledger">'+list+'</ul>':'<p>Noch keine gemeinsamen Bauaktionen.</p>')+
    '<div class="dacts"><button class="btn pri" data-act="close">Zurück</button></div>');
}

function cityBar(){
  const v=cityActive(),name=esc(stBoard().n);
  const title=v && v.owner!==v.session.uid?'<span class="stnm"><b>'+name+'</b></span>':
    '<button type="button" class="stnm" data-act="c-name" aria-label="'+name+', Ort umbenennen"><b>'+name+'</b>'+STPEN+'</button>';
  return title+(v?'<button class="inout city-history" data-act="c-history" aria-label="Bauchronik">'+LI('<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2"/>')+'<span>Bauchronik</span></button>':'');
}
