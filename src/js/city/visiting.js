// Ein Stadtplan ohne Kontonamen, Inventar, Guthaben oder fremde Grundstücksdaten.
// Andere Mitglieder werden beim Besuch durch neutrale Häuser dargestellt.
function stShare(plot) {
  const town=stWire();
  if(!town.length)return JSON.stringify(plot);
  const post={...plot,town};
  if(town.some(x=>x[2]==='yes')){
    const plan={z:S.st.z||STN0,p:[],t:[]}, houses=[];
    for(const e of S.st.p){
      const it=stIt(e[0]);
      if(it.nb){
        const link=stGuests().find(x=>'user:'+x.peer===it.nb);
        if(link)plan.p.push(['guest',e[1],e[2],e[3],link.id]);
      }else if(it.hof)plan.p.push(e);
      else houses.push(e);
    }
    const room=19800-JSON.stringify(post).length-JSON.stringify(plan).length;
    if(room>0){
      const roads=Object.entries(S.st.t).map(([k,v])=>{
        const [x,y]=k.split(',').map(Number);
        return (y*plan.z+x)*8+STCOD.indexOf(v);
      });
      // Auch bei sehr großen Städten bleibt Platz für Anfragen und Antworten.
      let left=room;
      for(const e of houses.slice(0,320)){
        left-=JSON.stringify(e).length+1;
        if(left<0)break;
        plan.p.push(e);
      }
      plan.t=roads.slice(0,Math.max(0,Math.min(1500,Math.floor(left/6))));
      plan.partial=plan.p.length<S.st.p.length || plan.t.length<roads.length;
      post.plan=plan;
    }
  }
  return JSON.stringify(post);
}
function stVisit(nb) {
  const plan=nb.town.plan;
  if(!plan || !Array.isArray(plan.p) || !Array.isArray(plan.t) || !Number.isInteger(plan.z) ||
    plan.z<STN0 || plan.z>STNX+2*STGUESTS || plan.z%2)return toast('Der Stadtplan ist gerade nicht verfügbar.');
  const saved=[S.st,STN,STAUS,STMAX,STTMAX,STO,STV], st={p:[],t:{},z:plan.z}, q=stQ0(gsK(),gsSea());
  let svg='',marker='';
  try{
    S.st=st;stGr(plan.z);
    const occ={}, plots=new Map();
    for(const row of plan.p.slice(0,353)){
      if(!Array.isArray(row)||typeof row[0]!=='string')continue;
      const [id,x,y,r,c,l=0]=row, guest=id==='guest', it=guest?STHOF:stIt(id);
      if(typeof id!=='string'||!it||it.nb||it.t||![x,y,r,l].every(Number.isInteger)||
         r<0 || r>=(it.ro||2) || l<0 || l>stMx(it) || !stPasst(it,x,y,r,st.t,occ))continue;
      const e=[it.id,x,y,r,!guest && it.c && Number.isInteger(c) && STC[it.c][c]?c:0,l];
      st.p.push(e);stFelder(it,x,y,r).forEach(k=>{occ[k]=1;});
      if(it.hof){
        const me=guest && c===nb.town.reply;
        plots.set(e,me?stMein():guest?{own:{},wall:'weiss',roof:'rot',vz:[],vp:[]}:
          {own:Object.fromEntries(nb.own.map(k=>[k,1])),wall:nb.wall,roof:nb.roof,vz:nb.vz,vp:nb.vp});
        if(me)marker='<g transform="translate('+sP(100*x+100,100*y+100,114)+')"><path d="M-5 -2L0 5 5 -2" fill="#087b75"/><rect x="-15" y="-17" width="30" height="16" rx="8" fill="#087b75"/><text fill="white" text-anchor="middle" y="-5" font-size="11" font-weight="700">Du</text></g>';
      }
    }
    for(const v of plan.t.slice(0,1500)){
      if(!Number.isInteger(v)||v<0||v>=8*STN*STN||!STCOD[v%8])continue;
      const k=(Math.floor(v/8)%STN)+','+Math.floor(v/8/STN);
      if(!occ[k])st.t[k]=STCOD[v%8];
    }
    stMass();
    const art=st.p.sort((a,b)=>a[1]+a[2]-b[1]-b[2]).map(e=>'<g transform="'+stTf(stIt(e[0]),e[1],e[2],e[3])+'">'+
      stDraw(e[0],q,e[3],e[4],plots.get(e),e[5])+'</g>').join('');
    svg='<svg style="background:'+gsTint(q.c.g2,q.k)+'" '+stVB()+' role="img" aria-label="Stadtplan mit deinem Grundstück">'+stDefs()+'<g transform="translate('+STO.join(' ')+')">'+
      stBoden(q)+stNetz(q).join('')+art+stFlights()+marker+'</g></svg>';
  }finally{[S.st,STN,STAUS,STMAX,STTMAX,STO,STV]=saved;}
  dlg('<p class="kick">Stadtbesuch · '+plan.z+' × '+plan.z+' Felder</p><h2 id="dlg-h">Stadt von '+esc(nb.n)+'</h2>'+
    '<div class="st-visit">'+svg+'</div><p class="small mute">Dein Grundstück ist mit „Du“ markiert. '+(plan.partial?'Die Vorschau zeigt einen Teil der Stadt. ':'')+
    'Bauen und Versetzen übernimmt '+esc(nb.n)+'.</p><div class="dacts"><button class="btn" data-act="c-visit-zoom" aria-pressed="false">Vergrößern</button><button class="btn pri" data-act="close">Schließen</button></div>');
}
