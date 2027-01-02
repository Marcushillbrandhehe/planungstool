// Vier Meilensteine je Klausur. Sie werden aus dem Lernstand berechnet und nicht
// gespeichert. Offene liegen am voraussichtlichen Tag, erreichte am echten.
const msTexts={
  v:{name:'Hälfte der Vorlesungen',short:'½ Vorl.',unit:'Vorlesungen bearbeitet'},
  t:{name:'Hälfte der Tutorien',short:'½ Tut.',unit:'Tutorien bearbeitet'},
  o:{name:'Alles einmal',short:'1× alles',unit:'Einheiten einmal bearbeitet'},
  z:{name:'Alles zweimal',short:'2× alles',unit:'Einheiten zweimal bearbeitet'}
};
function lpMilestones(p) {
  const t=today(), group=c=>p.units.filter(u=>u.code[0]===c);
  const nth=(u,n,day)=>u.items.map(day).filter(Boolean).sort()[n-1];
  const mark=(kind,units,need,n)=>{
    const done=units.map(u=>nth(u,n,a=>a.done)).filter(Boolean).sort();
    const reached=done.length>=need;
    const plan=units.map(u=>nth(u,n,a=>a.done || (a.day && a.day<t?t:a.day))).filter(Boolean).sort();
    return {kind,p,need,done:done.length,total:units.length,count:Math.min(done.length,need),reached,
      day:reached?done[need-1]:p.exam>t?plan[need-1]||'':''};
  };
  const out=[], v=group('V'), tu=group('T'), all=p.units.filter(u=>u.code[0]!=='P');
  if (v.length>1) out.push(mark('v',v,Math.ceil(v.length/2),1));
  if (tu.length>1) out.push(mark('t',tu,Math.ceil(tu.length/2),1));
  out.push(mark('o',all,all.length,1));
  if (all.every(u=>u.items.length>1)) out.push(mark('z',all,all.length,2));
  return out;
}
// Bei einem bearbeiteten Lernschritt nur das feiern, was dadurch neu erreicht ist.
function lpFinishStep(p,...args) {
  const before=new Set(lpMilestones(p).filter(m=>m.reached).map(m=>m.kind));
  if (!(args[1].kind==='mock'?lpFinishMock:lpFinish)(p,...args)) return false;
  msQueue.push(...lpMilestones(p).filter(m=>m.reached && !before.has(m.kind)));
  if (msQueue.length) setTimeout(msNext,500);
  return true;
}
const msQueue=[];
function msNext() {
  if (!msQueue.length) return;
  // Zuerst die große Serienfeier und offene Fenster, dann der Meilenstein.
  if (!g$('cel').hidden || document.querySelector('dialog[open]')) { setTimeout(msNext,700); return; }
  const {p,kind}=msQueue.shift(), m=lpPlans().includes(p) && lpMilestones(p).find(x=>x.kind===kind);
  if (m?.reached) msShow(m); else msNext();
}

// Jedes Zeichen hat bewegliche Teile (.mv), die Bewegung steht in calendar-milestones.css.
const msArt={
  v:'<path d="M24 13C18 8 10 8 4 10v28c6-2 14-2 20 3 6-5 14-5 20-3V10c-6-2-14-2-20 3Z" fill="#fff"/><path d="M24 13v28"/><path class="mv" d="M24 13c5-4 12-5 17-4v26c-5-1-12 0-17 6Z" fill="#cfe2fb"/>',
  t:'<rect x="7" y="5" width="30" height="38" rx="4" fill="#fff"/><path class="mw" pathLength="1" d="M13 16h18M13 24h18M13 32h11"/><path class="mv" d="m24 32 2-7L39 12l5 5-13 13Z" fill="#dcc9f5"/>',
  o:'<path d="M11 44V5"/><path class="mv" d="M11 7c9-5 15 5 28 0v19c-13 5-19-5-28 0Z" fill="#8fdcb5"/><path d="M5 44h12"/>',
  z:'<path class="mr" d="M24 1v5M6 7l4 4M42 7l-4 4M1 22h4M43 22h4"/><g class="mv"><path d="M14 10h20v11a10 10 0 0 1-20 0Z" fill="#ffd75e"/><path d="M14 13H8c0 7 2 10 7 11M34 13h6c0 7-2 10-7 11M24 31v7M16 43c0-4 3-5 8-5s8 1 8 5Z"/></g>'
};
const msIcon=kind=>'<svg class="msi" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+msArt[kind]+'</svg>';
const msClass=m=>'ms-'+m.kind+(m.reached?' reached':'');
const msData=m=>'data-act="ms-open" data-plan="'+m.p.id+'" data-ms="'+m.kind+'"';
const msOn=k=>lpPlans().flatMap(p=>lpMilestones(p).filter(m=>m.day===k));
const msChip=m=>'<span class="cmms '+msClass(m)+'" '+msData(m)+'>'+msIcon(m.kind)+'<span class="msl">'+msTexts[m.kind].name+'</span><span class="mss">'+msTexts[m.kind].short+'</span></span>';
const msRow=m=>'<button type="button" class="msrow '+msClass(m)+'" '+msData(m)+'>'+msIcon(m.kind)+'<span><b>'+msTexts[m.kind].name+'</b><small>'+esc(m.p.title)+' · '+
  (m.reached?'Meilenstein erreicht':m.done+' von '+m.total+' bearbeitet')+'</small></span></button>';
function msShow(m) {
  const x=msTexts[m.kind], next=m.reached && lpMilestones(m.p).filter(q=>!q.reached && q.day).sort((a,b)=>a.day.localeCompare(b.day))[0];
  const box=document.createElement('dialog');
  box.id='ms-box'; box.className=msClass(m);
  box.setAttribute('aria-labelledby','ms-h');
  box.innerHTML='<div class="msstage" aria-hidden="true">'+(m.reached?Array.from({length:16},(_,i)=>'<i style="--i:'+i+';--x:'+((i*37)%100)+'"></i>').join(''):'')+msIcon(m.kind)+'</div>'+
    '<p class="msk">'+(m.reached?'Meilenstein erreicht':'Dein Etappenziel')+'</p><h2 id="ms-h" tabindex="-1">'+x.name+(m.reached?' geschafft':'')+'</h2>'+
    '<p>'+esc(m.p.title)+' · '+m.done+' von '+m.total+' '+x.unit+'</p>'+
    (m.reached?(next?'<p class="mute">Als Nächstes: '+msTexts[next.kind].name+', voraussichtlich am '+lpDate(next.day)+'</p>':'')
      :'<progress value="'+m.count+'" max="'+m.need+'" aria-label="Fortschritt"></progress><p class="mute">Nach deinem Lernplan am '+lpDate(m.day)+'</p>')+
    '<button type="button" class="btn pri">Weiter</button>';
  document.body.appendChild(box);
  box.querySelector('.btn').onclick=()=>box.close();
  box.addEventListener('pointerdown',e=>{ if (e.target===box) box.close(); });
  box.addEventListener('close',()=>{ box.remove(); msNext(); },{once:true});
  box.showModal();
  g$('ms-h').focus({preventScroll:true});
}
function msOpen(b) {
  const p=lpPlans().find(q=>q.id===b.dataset.plan), m=p && lpMilestones(p).find(q=>q.kind===b.dataset.ms);
  if (m) msShow(m);
}
