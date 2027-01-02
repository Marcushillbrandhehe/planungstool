// Ausflüge in der Stadt. Wege und Figuren teilen sich die Projektion und
// die Hindernisse mit der Hafenfahrt. Die Szenen ändern keinen Spielstand.
let cityVisits=null;
const VISIT_PLACES={
  park:'park',wald:'hike',teich:'ducks',see:'ducks',spiel:'play',garten:'water',brunnen:'read',
  sport:'play',schach:'read',eis:'run',buch:'read',bib:'read',schule:'read',uni:'read',dorfs:'read',
  film:'film',kino:'film',cafe:'coffee',teehaus:'coffee',baeck:'bread',kiosk:'snack',
  markt:'shop',laden:'shop',basar:'shop',florist:'flowers',postamt:'mail',
  jazz:'dance',licht:'hike',stern:'photo',rad:'photo',ballon:'photo',bake:'photo',
  ubahn:'ticket',sportc:'play',fit:'run',gesund:'care',bahn:'ticket',halt:'ticket',radst:'run',rat:'mail',praxis:'care',klinik:'care',
  zoo:'ducks',skate:'photo',kletter:'photo',eisd:'snack',apo:'care',polizei:'photo',musik:'dance',theater:'photo',museum:'read',
  feuer:'photo',spritz:'photo',wind:'photo'
};
function visitSite(e,i){
  const id=e[0],it=stIt(id),kind=VISIT_PLACES[id];
  if(!kind)return null;
  const entry=({film:42,park:50,cafe:53,baeck:57,garten:71,see:166,markt:56,postamt:32,bahn:186})[id]||it.w*50;
  return {e,i,entry,id,kind};
}
// Schritte auf dem Grundstück des Ziels. Lokale Koordinaten drehen sich mit.
function visitScene(site){
  const {e,i,id,entry,kind}=site,it=stIt(id),H=it.h*100,parts=[];
  const point=(x,y)=>tripLocal(e,i,x,y);
  let t=0,pos=point(entry,H);
  function walk(points,item='',speed=21){
    const path=tripPath([pos,...points.map(a=>point(...a))]);
    if(!path.length)return;
    const duration=path.length/speed;
    parts.push({t,duration,path,item});t+=duration;pos=path.stops.at(-1).point;
  }
  function stop(duration,item){
    parts.push({t,duration,pos,item});t+=duration;
  }
  const exit=item=>walk([[entry,H]],item);
  let carry='';
  if(kind==='park'){
    const routes=[
      [[50,74],[34,68],[27,51],[34,34],[51,27],[68,35],[74,50],[67,66],[50,74],[50,82]],
      [[50,83],[36,70],[48,61],[60,44],[75,30],[60,44],[48,61],[34,58]],
      [[52,78],[65,62],[62,50]],
      [[50,90],[44,82]]
    ];
    walk(routes[e[3]]||routes[0], '',14);stop(5.2,'bench');
    if(e[3]===1)walk([[44,66],[50,83]]);
    exit();
  }else if(id==='film'){
    // Vorverkauf links, Einlass in der Mitte, separater Ausgang rechts.
    walk([[42,190],[40,173]]);stop(1.7,'ticket');
    walk([[52,168],[94,168],[94,132]],'ticket');
    stop(6,'screen');pos=point(175,96);
    walk([[189,96],[189,191],[entry,191]],'popcorn');exit('popcorn');
    carry='popcorn';
  }else if(id==='kino'){
    walk([[50,81]]);stop(1.4,'ticket');walk([[50,69]],'ticket');
    stop(5,'screen');exit('popcorn');carry='popcorn';
  }else if(kind==='hike'||kind==='run'){
    walk([[entry,H-9],[it.w*100-12,H-9],[it.w*100-12,H*.42]],'',kind==='run'?35:16);
    stop(2.4,'photo');walk([[it.w*100-12,H-9],[entry,H-9]],'',19);exit();
  }else if(kind==='play'){
    walk([[entry,H-17],[entry-20,H-18]]);
    stop(3.2,'ball');walk([[entry+16,H-18]],'ball',28);stop(2.4,'ball');exit();
  }else if(kind==='ducks'){
    walk([[entry,H-12],[entry+15,H-22]]);stop(5,'crumbs');exit();
  }else if(kind==='water'){
    walk([[71,80]]);stop(2.7,'water');walk([[71,57]]);stop(2.7,'water');exit();
  }else{
    const depth=({cafe:56,baeck:74,buch:69,brunnen:84,teehaus:70,bahn:61})[id]||H-17;
    walk([[entry,depth]]);
    if(kind==='coffee'||kind==='bread'){
      stop(1.1,'');walk([[entry+10,H-13]],kind);stop(4.5,kind);
      if(kind==='bread')carry='bread';
    }else if(['shop','snack','flowers'].includes(kind)){
      stop(1.6,'');stop(2.2,kind);carry=kind;
    }else if(kind==='care'){
      stop(3,'inside');stop(1.7,'care');
    }else stop(kind==='read'?5.2:3.8,kind);
    exit(carry);
  }
  return {parts,duration:t,carry};
}
// Gegenstände verbleiben bei derselben Figur, auch auf dem Rückweg.
// Beim Begleiten öffnet sich kurz der Blick in den Kinosaal.
function visitMovie(id){
  const shirt=TRIP_LOOK[id%4][0];
  let s=gR(-42,-39,84,53,'#15152b',' rx="5" stroke="#ffeabe" stroke-width="1.2"')+
    gR(-31,-35,62,33,'#f1957b')+gR(-31,-35,62,10,'#7977bb')+
    gP('M-31 -26Q-11 -28 0 -25T31 -26V-22H-31Z','#c282b4')+
    gC(12,-18,6,'#ffe79d')+gP('M-31 -9L-22 -19 -15 -14 -7 -17 10 -9 24 -14 31 -12V-3H-31Z','#605888')+
    gR(-31,-11,62,9,'#276d94')+gL('M5 -10h15m-12 2h8m-7 2h5','#ffbd97',.9);
  for(const x of [-36,36]){
    s+=gR(x-4,-35,8,35,'#9b2344',' rx="2"')+gL('M'+x+' -34v32','#ed5569',2)+gL('M'+(x-3)+' -14h6','#feb754',1.8);
  }
  s+='<g>'+gP('M-6 0H6L4 2H-4Z','#4a263d')+gP('M-1 -10V-1H-6Z','#fff2c9')+gP('M0 -9V-1H5Z','#f75b47')+
    gL('M-8 3h7m3 0h4','#85d3e2',.7)+'</g>';
  for(const x of [-31,-16,0,16,31]){
    s+=gR(x-6,1,12,10,'#741d3c',' rx="3"')+gC(x,1,3.8,x===0?'#523323':'#11172d')+
      gR(x-4.8,4,9.6,6,x===0?shirt:'#212239',' rx="3"')+
      gR(x-6,8,12,5,'#c53754',' rx="2"');
  }
  return s;
}
function visitProp(item,id){
  switch(item){
    case 'bench':case 'read':return (item==='bench'?gL('M-2 -2l-1 3M1 -2l-1 3','#2e3756',1.6):'')+gP('M-4 -7L0 -6 4 -7V-2L0 -1 -4 -2Z','#fff8d5',' stroke="#324979" stroke-width=".7"')+gL('M0 -6v4','#df9564',.65);
    case 'ticket':return gR(1,-8,6,3.8,'#ffde64',' stroke="#9e5323" stroke-width=".45" rx=".7"')+gL('M5 -7v2','#bc6233',.65);
    case 'popcorn':return gP('M1 -7h5l-.5 5h-4Z','#fff2e4')+gL('M2 -7v4m2 -4v4','#d43640',1)+[1,3,5].map(x=>gC(x,-7,1.3,'#ffcf55')).join('');
    case 'ball':return gC(5,-2,2.4,'#ff914b',' stroke="#753f2e" stroke-width=".6"')+gL('M3 -2h4M5 -4v4','#753f2e',.5);
    case 'coffee':return gR(1,-7,4.4,4,'#fffaf0',' rx="1"')+gE(3.2,-7,2.2,.9,'#744024')+gL('M5 -6q3 1 0 2','#fff',.75);
    case 'bread':return gL('M1 -3l5 -5','#975029',3.3)+gL('M1 -3l5 -5','#ffbd5b',2.45)+gL('M2 -5l1 1m1 -3 1 1','#fff1af',.65);
    case 'shop':return gL('M2 -5q2 -5 4 0','#5b3827',.8)+gR(1,-5,6,5,'#ce7436')+gP('M2 -5l1 -3 2 3Z','#46a564');
    case 'snack':return gP('M1 -7l2 5 2 -5Z','#e7a74b')+gC(3,-7,2,'#fe92b2');
    case 'flowers':return gL('M3 -3l-2 -5m2 5 2 -6','#218557',1.2)+gC(1,-8,1.8,'#ff425c')+gC(5,-9,1.8,'#ffd144');
    case 'mail':return gR(1,-7,6,4,'#fffce7')+gL('M1 -7l3 2 3 -2','#53829e',.7);
    case 'photo':return gR(-2,-10,6,4,'#233348',' rx="1"')+gC(1,-8,1.25,'#98d4f5');
    case 'care':return gR(1,-6,6,5,'#fff')+gL('M4 -5v3M2.5 -3.5h3','#cd3742',1);
    case 'water':return gR(-6,-6,5,4,'#468dbe',' rx=".8"')+gL('M-4 -4l-5 -3','#468dbe',1.5)+gL('M-10 -6l-2 2m4 -1 -2 2','#88daff',1.2);
    case 'crumbs':return gC(4,-5,1.25,'#f9b252')+gC(6,-6,.8,'#ffe182')+gC(4,-8,.85,'#c67525');
    case 'dance':return gL('M3 -14v-5l5 -1v5','#44338d',1.3)+gC(2,-14,1.65,'#dd61ba')+gC(7,-15,1.65,'#f39822');
    case 'screen':return visitMovie(id);
    default:return '';
  }
}
function visitPose(o,p,pos,walk,item='',time=0){
  const seated=item==='bench',inside=item==='inside'||item==='screen';
  tripPlace(o,p,pos,walk,false,item!=='home'&&item!=='inside');
  if(item!==p.item){
    p.prop.innerHTML=visitProp(item,p.id);p.item=item;
    p.body.style.visibility=inside?'hidden':'';
    p.legs.style.visibility=inside||seated?'hidden':'';
    p.el.firstChild.style.visibility=inside?'hidden':'';
  }
  if(item==='screen'){
    const watching=o.follow===p.id;
    tripAttr(p.prop,'transform',watching?'translate(0 -4)':'translate(0 -9) scale(.29)');
    p.prop.querySelector('g').setAttribute('transform','translate('+gn(-22+7.3*time)+' '+gn(-8+.55*Math.sin(time*5))+')');
    return;
  }
  const beat=Math.sin(time*5);
  let x=0,y=0;
  if(seated){p.body.setAttribute('transform','translate(0 1.12)');y=1.6;}
  if(item==='ball')y=-6*Math.abs(Math.sin(time*4));
  if(item==='coffee'||item==='snack'||item==='bread')y=-2*Math.max(0,beat);
  if(item==='crumbs'){const z=time%1;x=z*7;y=5*z-4*Math.sin(z*Math.PI);}
  if(item==='dance'){y=-3*Math.abs(beat);p.body.setAttribute('transform','translate('+gn(.62*beat)+' '+gn(.62*y)+')');}
  if(item==='water'||item==='read'||item==='bench')y+=.48*beat;
  if(item==='ticket'||item==='mail')x=1.5*beat;
  tripAttr(p.prop,'transform','scale(.62) translate('+gn(x)+' '+gn(y)+')');
}

// Auch in großen Städten nur eine kleine Gruppe gleichzeitig bewegen.
// Nur bei geändertem Grundriss oder beim nächsten Ziel neu routen.
function visitPlan(o,p,site){
  const paths=tripRoutes(stBoard(),site,o.occ);
  p.site=site;p.paths=paths;p.scene=visitScene(site);
  if(!paths.length){p.el.style.visibility='hidden';p.path=null;p.readyAt=null;return;}
  visitStart(p);
}
function visitStart(p){
  p.path=p.paths[(p.id+p.round)%p.paths.length];
  p.walk=Math.min(19,p.path.length/26);
  p.end=2*p.walk+p.scene.duration;
  p.t=0;p.readyAt=null;
}
// Erst nach der Heimkehr neu starten. Wer länger wartet, geht zuerst.
const visitHome=p=>p.path.stops[0].point[2];
function visitCanLeave(o,p){
  const home=visitHome(p);
  if(o.time<p.readyAt||o.time<(o.nextDeparture.get(home)??0))return false;
  if(o.people.some(q=>q.readyAt!=null&&q.readyAt<p.readyAt&&visitHome(q)===home))return false;
  // Die Gruppe für die Fähre behält ihren gemeinsamen Fahrplan.
  return !portTrip?.people.some(q=>q.city.stops[0].point[2]===home&&Math.abs(portTrip.time-q.start)<TRIP_REST);
}
function visitKick(){
  const root=document.querySelector('#gsstage .stw:not(.gsold)'),street=stLay('st-tr');
  root?.querySelectorAll('.city-visitor').forEach(el=>el.remove());
  if(!root||!street||gsCalm()){cityVisits=null;return;}
  const board=stBoard(),sites=board.p.map(visitSite).filter(Boolean);
  if(!sites.length){cityVisits=null;return;}
  const priority=s=>s.id==='park'?0:s.kind==='film'?1:2;
  sites.sort((a,b)=>priority(a)-priority(b));
  const key=tripKey(board),prev=cityVisits?.key===key?cityVisits:null;
  const o=cityVisits={key,street,sites,shapes:new Map(),people:[],occ:prev?.occ||stOcc(board.p),
    nextDeparture:prev?.nextDeparture||new Map(),follow:prev?.follow??null,time:prev?.time||0,next:prev?.next??6};
  root.querySelectorAll('.sto').forEach(g=>o.shapes.set(+g.dataset.i,g));
  for(let id=0;id<Math.min(6,sites.length);id++){
    const el=tripGroup(street,tripPerson(id%4),'city-visitor');
    const p={id,round:0,start:id,...prev?.people[id],el,legs:el.children[1],body:el.children[2],
      walking:null,item:null,front:null,prop:tripGroup(el,'','visit-prop')};
    if(!prev){
      visitPlan(o,p,sites[id]);
      if(p.path&&id===0)p.readyAt=0;
      else if(p.path)p.t=((id*.39)%1)*p.end;
    }
    o.people.push(p);
  }
  visitTick(0);
}
function visitTick(dt){
  const o=cityVisits;if(!o?.street.isConnected)return;
  o.time+=dt;
  for(const p of o.people){
    if(!p.path)continue;
    if(p.readyAt==null)p.t+=dt;
    // Die Kamera schon kurz nach Ankunft freigeben, auch bei längerer Pause.
    if(p.t>p.end+1.6){
      const readyAt=o.time+TRIP_REST-(p.t-p.end);
      if(o.follow===p.id)o.follow=null;
      p.round++;
      if(o.sites.length>o.people.length){
        for(let i=0;i<o.sites.length;i++){
          const site=o.sites[o.next++%o.sites.length];
          if(!o.people.some(other=>other.site.i===site.i)){
            visitPlan(o,p,site);break;
          }
        }
      }else visitStart(p);
      if(!p.path)continue;
      p.readyAt=readyAt;
    }
    if(p.readyAt!=null){
      if(!visitCanLeave(o,p)){
        p.el.style.visibility='hidden';
        continue;
      }
      p.readyAt=null;
      o.nextDeparture.set(visitHome(p),o.time+TRIP_REST);
    }
    const t=p.t-p.walk,scene=p.scene;
    if(p.t>=p.end)visitPose(o,p,p.path.stops[0].point,false,'home');
    else if(t<0||t>=scene.duration){
      const back=t>=scene.duration;
      const d=(back?p.end-p.t:p.t)/p.walk;
      visitPose(o,p,tripPoint(p.path,p.path.length*d),true,back?scene.carry:'',p.t);
    }else{
      const a=scene.parts.find(a=>t<a.t+a.duration)||scene.parts.at(-1),s=t-a.t;
      const pos=a.path?tripPoint(a.path,a.path.length*s/a.duration):a.pos;
      visitPose(o,p,pos,!!a.path,a.item,s);
    }
    if(o.follow===p.id)tripCamera(o,dt,p,12);
  }
}
function visitWatch(i){
  if(!stNow()||gsCalm()||!cityVisits)return;
  const site=cityVisits.sites.find(s=>s.i===i);
  if(!site)return;
  tripRelease();stClear();if(ui.fs)fsShop(false);render();
  const o=cityVisits;if(!o)return;
  let p=o.people.find(p=>p.site.i===i);
  if(!p){p=o.people.at(-1);visitPlan(o,p,site);}
  if(!p.path)return toast('Hier ist noch kein Fußweg vom Wohnhaus möglich.');
  p.t=0;p.readyAt=null;o.follow=p.id;
  o.nextDeparture.set(visitHome(p),o.time+TRIP_REST);
  tripZoom(3.2);visitTick(0);
}
