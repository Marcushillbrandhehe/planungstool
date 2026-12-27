// Die Großansicht verwendet nur die bereits freigegebene Vorschau.
let visiting=null;
function visitData(key){
  const [type,id]=key.split(':');
  if(type==='code')return S.nbs.find(n=>n.id===id);
  const s=AC.session;
  if(!acCurrent(s))return;
  const link=s.links?.find(x=>x.accepted&&(x.sender===id||x.recipient===id)), pic=s.pics?.get(id);
  if(link&&pic)return {...pic,n:'@'+(link.sender===id?link.fromName:link.toName)};
}
function visitRefresh(){
  if(!visiting)return;
  const nb=view==='haus'&&ui.hv==='nb'&&visitData(visiting.key);
  if(!nb){g$('visit').close();return;}
  const stamp=JSON.stringify([nb.n,nbSceneData(nb),gsK(),seasonOf(today())]);
  if(visiting.stamp===stamp)return;
  visiting.stamp=stamp;
  g$('visit-name').textContent='Grundstück von '+nb.n;
  g$('visit-art').innerHTML=scene(nbSceneData(nb),'visit',nb.n);
}
function visitZoom(level,center=false){
  if(!visiting)return;
  const pan=g$('visit-pan'),art=g$('visit-art'),w=pan.clientWidth,h=pan.clientHeight;
  const x=center ? 0.5 : (pan.scrollLeft+w/2)/pan.scrollWidth, y=center ? 0.5 : (pan.scrollTop+h/2)/pan.scrollHeight;
  const scale=visiting.scale=Math.min(4,Math.max(1,level));
  art.style.width=Math.min(w,h*16/9)*scale+'px';
  pan.scrollLeft=pan.scrollWidth*x-w/2;pan.scrollTop=pan.scrollHeight*y-h/2;
  pan.classList.toggle('zoomed',scale>1);
  g$('visit-fit').firstElementChild.textContent=Math.round(scale*100)+' %';
  g$('visit-more').disabled=scale===4;g$('visit-less').disabled=scale===1;
}
function visitOpen(button){
  const key=button.dataset.visit;
  if(!visitData(key))return;
  const box=g$('visit'),pan=g$('visit-pan');
  visiting={key,scale:1};
  visitRefresh();box.showModal();
  visitZoom(pan.clientHeight>pan.clientWidth*.8?2:1,true);
}
function visitBind(){
  const box=g$('visit'),pan=g$('visit-pan');
  let drag=null;
  function stop(){drag=null;pan.classList.remove('dragging');}
  function step(n){if(visiting)visitZoom(visiting.scale+n);}
  g$('visit-more').onclick=()=>step(.5);
  g$('visit-less').onclick=()=>step(-.5);
  g$('visit-fit').onclick=()=>visitZoom(1,true);
  g$('visit-close').onclick=()=>box.close();
  box.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='+'||e.key==='=')step(.5);
    else if(e.key==='-')step(-.5);
    else if(e.key==='0')visitZoom(1,true);
    else return;
    e.preventDefault();
  });
  box.addEventListener('click',e=>{
    if(e.target!==box)return;
    const r=box.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close();
  });
  box.addEventListener('close',()=>{
    if(box.open)return;
    const key=visiting?.key;
    stop();visiting=null;g$('visit-art').replaceChildren();g$('visit-name').textContent='';
    if(view==='haus'&&ui.hv==='nb'){
      const opener=[...document.querySelectorAll('.visit-open')].find(el=>el.dataset.visit===key);
      (opener||document.querySelector('.hvswitch [data-t="nb"]'))?.focus({preventScroll:true});
    }
  });
  pan.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||e.button!==0||!visiting||visiting.scale===1)return;
    drag={x:e.clientX+pan.scrollLeft,y:e.clientY+pan.scrollTop};
    pan.setPointerCapture(e.pointerId);pan.classList.add('dragging');
  });
  pan.addEventListener('pointermove',e=>{
    if(drag&&pan.hasPointerCapture(e.pointerId)){pan.scrollLeft=drag.x-e.clientX;pan.scrollTop=drag.y-e.clientY;}
  });
  pan.addEventListener('lostpointercapture',stop);
  window.addEventListener('resize',()=>{if(visiting&&box.open)visitZoom(visiting.scale,true);});
}

function nbSceneData(nb) {
  const own = {}; nb.own.forEach(k => { own[k] = 1; });
  return {own,wall:nb.wall,roof:nb.roof,vz:nb.vz,vp:nb.vp};
}
function nbPic(nb,i,peer='',name=nb.n) {
  const P=nbSceneData(nb), e=!peer&&fwNb(nb);
  const key=peer?'user:'+peer:'code:'+nb.id;
  const open='<button type="button" class="visit-open" data-act="visit" data-visit="'+esc(key)+'" aria-haspopup="dialog" aria-label="Grundstück von '+esc(name)+' vergrößern"><span>'+FSA+' Vergrößern</span></button>';
  const pic=e?sceneFw(P,'nb'+i,nb)+fwPill(nb.id,esc(nb.n)+' hat das Tagesziel geschafft!'):scene(P,'nb'+i,name);
  return '<div class="scene'+(e?' fwsc':'')+'">'+pic+open+'</div>';
}
