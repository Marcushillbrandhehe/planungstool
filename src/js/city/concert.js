// Ein gemeinsamer Fahrplan für Fußwege, Anleger, Überfahrt und Konzert.
// Alle Positionen sind relativ zum Steg, auch auf einer erweiterten Karte.
let portTrip=null;
// Sekunden zwischen automatischen Aufbrüchen am selben Haus.
const TRIP_REST=20;
const tripDistance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function tripPath(points){
  const stops=[{point:points[0],at:0}];
  for(const point of points.slice(1)){
    const last=stops.at(-1),d=tripDistance(point,last.point);
    if(d>.01)stops.push({point,at:last.at+d});
  }
  return {stops,length:stops.at(-1).at};
}
function tripPoint(path,d){
  const a=path.stops;
  let lo=0,hi=a.length-1;
  while(hi-lo>1){
    const mid=(lo+hi)>>1;
    if(a[mid].at<=d)lo=mid;else hi=mid;
  }
  const p=a[lo],q=a[hi],t=Math.max(0,Math.min(1,(d-p.at)/(q.at-p.at||1)));
  return [p.point[0]+(q.point[0]-p.point[0])*t,p.point[1]+(q.point[1]-p.point[1])*t,p.point[2]];
}
// Vom Ziel rückwärts über die Grenzen der Grundstücke suchen.
// Gehwege und Straßen bevorzugen, mehrfeldrige Gebäude und Kanäle aussparen.
function tripLocal(e,i,x,y){
  const [a,b]=portAnchor(),flip=e[3]&1;
  const X=e[1]*100+(flip?y:x),Y=e[2]*100+(flip?x:y);
  return [stX(X,Y)-a,stY(X,Y)-b,i];
}
function tripKey(board){
  return JSON.stringify([cityActive()?.owner,board.z,board.t,board.p.map(e=>[...e.slice(0,4),!!(stIt(e[0]).hof&&stP(e).own.walls)])]);
}
function tripRoutes(board,dest=null,occ=stOcc(board.p)){
  const n=STN+1,cost=new Float64Array(n*n).fill(Infinity),next=new Int32Array(n*n).fill(-1);
  const front=new Int32Array(n*n).fill(-1),queue=[];
  if(dest){
    const {e,i,entry}=dest,it=stIt(e[0]),flip=e[3]&1;
    for(let j=0;j<=it.w;j++){
      const v=flip?(e[2]+j)*n+e[1]+it.h:(e[2]+it.h)*n+e[1]+j;
      cost[v]=Math.abs(j-entry/100);front[v]=i;queue.push(v);
    }
  }else{
    const gate=STN/2-1;
    queue.push(gate);cost[gate]=0;
  }
  const pending=new Set(queue);
  for(let head=0;head<queue.length;head++){
    const u=queue[head],x=u%n,y=Math.floor(u/n);
    pending.delete(u);
    for(const [dx,dy] of STDI){
      const a=x+dx,b=y+dy,v=b*n+a;
      if(a<0||b<0||a>=n||b>=n||cost[v]<=cost[u]+1)continue;
      const X=Math.min(x,a),Y=Math.min(y,b);
      const left=(X-Math.abs(dy))+','+(Y-Math.abs(dx)),right=X+','+Y;
      if(occ[left]&&occ[left]===occ[right])continue;
      const l=board.t[left],r=board.t[right];
      if(l==='k'&&r==='k')continue;
      const road=stRd(l)||stRd(r);
      const score=cost[u]+(road?1:1.55)+(next[u]>=0&&next[u]-u!==u-v ? .32 : 0);
      if(score>=cost[v])continue;
      cost[v]=score;next[v]=u;front[v]=(occ[left]||0)-1;
      if(!pending.has(v)){pending.add(v);queue.push(v);}
    }
  }
  const [ax,ay]=portAnchor();
  const project=(x,y,i)=>[stX(x,y)-ax,stY(x,y)-ay,i];
  const routes=[],sites=[];
  board.p.forEach(([id,x,y,r],i)=>{
    const it=stIt(id);
    if(!it.hof&&it.g!=='wohnen')return;
    const [door,depth]=it.hof?[112,118]:({efh:[45,68],reihe:[86,72],wg:[99,70],alt:[50,80],hoch:[50,86]})[id]||[50,80];
    const flip=r&1,local=(a,b)=>project(x*100+(flip?b:a),y*100+(flip?a:b),i);
    const points=[local(door,depth),local(door,it.h*100)];
    const base=flip?y*n+x+it.h:(y+it.h)*n+x,step=flip?n:1;
    let u=base,best=Infinity;
    for(let j=0;j<=it.w;j++){
      const v=base+step*j,d=cost[v]+Math.abs(j-door/100);
      if(d<best){best=d;u=v;}
    }
    if(!Number.isFinite(best))return;
    while(u>=0){
      points.push(project((u%n)*100,Math.floor(u/n)*100,front[u]));
      u=next[u];
    }
    if(dest)points.push(tripLocal(dest.e,dest.i,dest.entry,stIt(dest.e[0]).h*100));
    else points.push([-81,48],[-72,51],[-60,45],[-38,23],[-16,9],[-6,1],[2,-12]);
    const built=!it.hof||stP(board.p[i]).own.walls;
    (built?routes:sites).push(tripPath(points));
  });
  return routes.length?routes:sites;
}
// Jacken, Haut und Haarfarben der Besucher auf dem Parlamentsplatz.
const TRIP_LOOK=[['#c65a50',null,260],['#39577c','#8a5b3c',266],['#5fa278',null,224],['#7f6bb0',null,226]];
function tripPerson(i){
  const [coat,skin,hair]=TRIP_LOOK[i];
  return gsTint(stCitizen(0,0,coat,skin,hair,true),stQ.q.k);
}
function tripGroup(parent,content,cls='port-guest'){
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');
  g.setAttribute('class',cls);g.setAttribute('pointer-events','none');
  g.innerHTML=content;parent.appendChild(g);return g;
}
function tripSchedule(o){
  const paths=o.routes,count=paths.length;
  const homes=o.people.map((_,i)=>paths[(o.round*4+i)%count]);
  homes.sort((a,b)=>b.length-a.length);
  const longest=homes[0].length;
  const speed=Math.max(31,longest/19);
  const meet=longest/speed+2.7;
  o.people.forEach((p,i)=>{
    p.city=homes[i];
    p.pier=tripPath([[2,-12],[21,-30],[46,-55],[57,-60],[71,-49],[74.5+5*i,-38]]);
    p.island=tripPath([[117.5+5*i,-39],[132,-51],[138,-55],[147,-57],[156,-63],[161,-69],[166,-73],[169,-78]]);
    p.start=meet-p.city.length/speed-(3-i)*.64;
  });
  o.speed=speed;
  o.sail=meet+3.9;
  o.rank=portRank("ferry");o.duration=portDuration(o.rank);
  o.land=o.sail+o.duration;
  o.encore=o.land+7.5;
  o.back=o.encore+4.7;
  o.dock=o.back+o.duration;
  o.end=o.dock+4.8+longest/speed+1.6;
}
function tripKick(){
  const root=stLay('st-bd'),boat=root?.querySelector('.port-boat'),street=stLay('st-tr');
  document.querySelectorAll('#gsstage .stw:not(.gsold) .port-guest').forEach(e=>e.remove());
  if(!boat||!street||!portOpen()||portLevel()!==3||gsCalm()){portTrip=null;return;}
  const board=stBoard(),key=tripKey(board);
  const prev=portTrip?.key===key?portTrip:null;
  const routes=prev?.routes||tripRoutes(board);
  if(!routes.length){portTrip=null;return;}
  const people=Array.from({length:4},(_,i)=>{
    const el=tripGroup(street,tripPerson(i)),legs=el.children[1];
    return {el,legs,body:el.children[2]};
  });
  const o=portTrip={key,routes,people,street,boat,seats:boat.querySelector('.port-seats'),
    cabin:boat.querySelector('.port-cabin'),foam:boat.querySelector('.port-wake'),door:root.querySelector('.port-door'),
    shapes:new Map(),time:prev?.time||0,round:prev?.round||0,follow:prev?.follow||false};
  document.querySelectorAll('#gsstage .stw:not(.gsold) .sto').forEach(g=>o.shapes.set(+g.dataset.i,g));
  tripSchedule(o);
  if(prev&&o.rank!==prev.rank){
    // Während einer laufenden Fahrt bleibt die Gruppe auf derselben Strecke.
    const time=prev.time;
    if(time>=prev.dock)o.time=o.dock+time-prev.dock;
    else if(time>=prev.back)o.time=o.back+(time-prev.back)*o.duration/prev.duration;
    else if(time>=prev.land)o.time=o.land+time-prev.land;
    else if(time>=prev.sail)o.time=o.sail+(time-prev.sail)*o.duration/prev.duration;
  }
  tripTick(0);
}
// Wartende Gäste, Türen und die ruhende Fähre brauchen keine identischen
// SVG-Änderungen in jedem Bild.
function tripAttr(el,name,value){
  if(el.getAttribute(name)!==value)el.setAttribute(name,value);
}
function tripPlace(o,p,pos,walk,ride=false,visible=true){
  const [x,y,front]=pos,[ax,ay]=portAnchor(),el=p.el;
  const shape=o.shapes.get(front);
  const target=ride?o.seats:shape?.parentNode||o.street;
  // Am Bahnsteig gehört die Figur ins Bild des Bahnhofs, hinter den Zug
  const steig=!ride&&shape&&bhSteig(shape,x+ax,y+ay);
  if(steig){
    if(el.parentNode!==steig)steig.prepend(el);
    p.front='steig';
  }else if(el.parentNode!==target||p.front!==front){
    if(shape)shape.after(el);else target.appendChild(el);
    p.front=front;
  }
  if(walk&&Math.abs(x-p.x)>.02)p.facing=x<p.x?-1:1;
  p.x=x;p.y=y;
  el.style.visibility=visible?'':'hidden';
  if(!visible)return;
  const step=walk?Math.sin(o.time*14+p.start):0;
  const localX=ride?x-o.bx:x+ax,localY=ride?y-o.by:y+ay;
  tripAttr(el,'transform','translate('+gn(localX)+' '+gn(localY)+')');
  tripAttr(p.body,'transform','translate(0 '+gn(-.28*Math.abs(step))+') scale('+(ride?1:p.facing||1)+' 1)');
  const stride=p.legs.lastChild;
  if(p.walking!==walk){
    p.legs.firstChild.setAttribute('display',walk?'none':'inline');
    stride.setAttribute('display',walk?'inline':'none');
    p.walking=walk;
  }
  if(walk){
    stride.firstChild.setAttribute('transform','rotate('+gn(30*step)+' -.35 -2.35)');
    stride.lastChild.setAttribute('transform','rotate('+gn(-30*step)+' .35 -2.35)');
  }
}
function tripPassenger(o,p,i){
  const t=o.time,walk=p.city.length/o.speed,arrive=p.start+walk,off=o.land+.55*i;
  const leave=o.encore+.55*i,home=o.dock+.55*i;
  const go=(path,start,s,reverse=false)=>{
    const u=Math.max(0,Math.min(1,(t-start)/s));
    tripPlace(o,p,tripPoint(path,path.length*(reverse?1-u:u)),true);
  };
  const sit=()=>tripPlace(o,p,[o.bx-7.5+5*i,o.by-7],false,true);
  const inside=(path,at)=>tripPlace(o,p,tripPoint(path,at),false,false,false);
  if(t<p.start)inside(p.city,0);
  else if(t<arrive)go(p.city,p.start,walk);
  else if(t<arrive+3.3)go(p.pier,arrive,3.3);
  else if(t<off)sit();
  else if(t<off+2.55)go(p.island,off,2.55);
  else if(t<leave)inside(p.island,p.island.length);
  else if(t<leave+2.55)go(p.island,leave,2.55,true);
  else if(t<home)sit();
  else if(t<home+3.3)go(p.pier,home,3.3,true);
  else if(t<home+3.3+walk)go(p.city,home+3.3,walk,true);
  else inside(p.city,0);
}
function tripTick(dt){
  const o=portTrip;
  if(!o?.boat.isConnected)return;
  o.time+=dt;
  if(o.time>=o.end){
    // Die Konzertgruppe fährt gemeinsam. In der Pause bleibt die Fähre am Steg.
    o.time=-TRIP_REST;o.follow=false;o.round++;tripSchedule(o);
  }
  const t=o.time,returning=t>=o.back;
  const u=Math.max(0,Math.min(1,(t-(returning?o.back:o.sail))/o.duration));
  const k=.5-.5*Math.cos(Math.PI*u),f=returning?1-k:k;
  o.bx=82+43*f;o.by=-31-f+13*Math.sin(Math.PI*f)+.46*Math.sin(t*3);
  const lift=o.rank>=2?(o.rank===3?4.7:3.3)*Math.sin(Math.PI*u):0;
  tripAttr(o.cabin,'transform','translate(0 '+gn(-lift)+')');
  tripAttr(o.boat,'transform','translate('+gn(o.bx)+' '+gn(o.by)+')');
  tripAttr(o.foam,'opacity',gn(Math.sin(Math.PI*u)));
  tripAttr(o.foam,'transform',returning?'scale(-1 1)':'scale(1)');
  tripAttr(o.door,'transform','translate('+((t>o.land+1.6&&t<o.land+4.5)||(t>o.encore-.3&&t<o.encore+2.2)?-6:0)+' 0)');
  const show=t>o.land+4&&t<o.encore;
  tripAttr(o.door.firstElementChild,'fill',show?'#ffcd72':o.door.dataset.color);
  o.people.forEach((p,i)=>tripPassenger(o,p,i));
  if(o.follow)tripCamera(o,dt);
}
function tripCamera(o,dt,leader=o.people[0],offset=null){
  const v=stVw();if(!v)return;
  const p=v.p,[ax,ay]=portAnchor();
  const x=v.W/2+(STO[0]+ax+leader.x-STV[0]/2)*v.u-p.clientWidth/2;
  const lift=offset??52*Math.max(0,Math.min(1,(leader.x-101)/62));
  const y=v.H/2+(STO[1]+ay+leader.y-lift-STV[1]/2)*v.u-p.clientHeight/2;
  const amount=dt?1-Math.exp(-7*dt):1;
  p.scrollLeft+=(x-p.scrollLeft)*amount;p.scrollTop+=(y-p.scrollTop)*amount;
}
function tripWatch(){
  closeDlg();tripRelease();
  if(!portTrip||!stNow()||gsCalm())return;
  tripZoom(2.35,246,228);
  portTrip.follow=true;portTrip.time=0;tripTick(0);
}
function tripZoom(size,width=190,height=145){
  stCancelZoom();cancelAnimationFrame(sroll);
  const v=stVw();
  if(!v)return;
  const k=Math.max(1.3,Math.min(size,v.p.clientWidth/width,v.p.clientHeight/height)*stK()/v.u);
  stSetScale({k,x:0,y:0});
}
function tripRelease(){if(portTrip)portTrip.follow=false;if(cityVisits)cityVisits.follow=null;}
