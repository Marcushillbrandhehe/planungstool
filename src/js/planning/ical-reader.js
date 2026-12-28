// Der Worker liest nur lokale Daten. Regeln werden innerhalb der gewählten
// Grenzen aufgelöst, damit auch endlose Serien eine endliche Vorschau ergeben.
function icsRead({text,from,to},ICAL){
  const calendar=new ICAL.Component(ICAL.parse(text.replace(/^\uFEFF/,'').trim()));
  if(calendar.name!=='vcalendar'||calendar.getFirstPropertyValue('method')==='CANCEL')throw Error('format');
  const get=(c,key)=>c.getFirstPropertyValue(key);
  const zoneOf=c=>c.getFirstProperty('dtstart')?.getParameter('tzid');
  const clean=s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,80);
  const pad=n=>String(n).padStart(2,'0');
  const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const hm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
  const formats=new Map(),zones={'W. Europe Standard Time':'Europe/Berlin','Central Europe Standard Time':'Europe/Budapest',
    'Romance Standard Time':'Europe/Paris','GMT Standard Time':'Europe/London','Eastern Standard Time':'America/New_York',
    'Central Standard Time':'America/Chicago','Pacific Standard Time':'America/Los_Angeles','Mountain Standard Time':'America/Denver'};
  // Mitgelieferte VTIMEZONE, UTC und lokale Uhrzeiten verarbeitet ical.js.
  // Google und Uni-Exporte enthalten teils nur einen IANA-Zonennamen.
  function local(t,tz){
    if(t.isDate||!tz||t.zone!==ICAL.Timezone.localTimezone)return t.toJSDate();
    tz=zones[tz]||tz;
    if(!formats.has(tz))formats.set(tz,new Intl.DateTimeFormat('en-GB',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}));
    const wall=Date.UTC(t.year,t.month-1,t.day,t.hour,t.minute,t.second);
    let at=wall;
    for(let i=0;i<3;i++){
      const v=Object.fromEntries(formats.get(tz).formatToParts(at).map(p=>[p.type,+p.value]));
      const shift=wall-Date.UTC(v.year,v.month-1,v.day,v.hour,v.minute,v.second);
      if(!shift)break;
      at+=shift;
    }
    return new Date(at);
  }
  const groups=new Map(),rows=[];
  let skipped=0,duplicates=0,iterations=0;
  for(const c of calendar.getAllSubcomponents('vevent')){
    const id=get(c,'uid')||Symbol(),rec=String(get(c,'recurrence-id')||'');
    if(!groups.has(id))groups.set(id,new Map());
    const group=groups.get(id),prev=group.get(rec);
    if(prev){
      duplicates++;
      if((get(prev,'sequence')||0)>(get(c,'sequence')||0))continue;
    }
    group.set(rec,c);
  }
  function add(item,start,end,series,fallback){
    const c=item.component;
    if(get(c,'status')==='CANCELLED')return;
    const tz=zoneOf(c),a=local(start,tz),b=local(end,c.getFirstProperty('dtend')?.getParameter('tzid')||tz);
    if(!Number.isFinite(+a)||!Number.isFinite(+b))throw Error('date');
    if(start.isDate&&+a===+b)b.setDate(b.getDate()+1);
    if(b<=a){skipped++;return;}
    const title=clean(item.summary||fallback)||'Termin';
    // DTEND ist exklusiv. Über Mitternacht belegte Zeiten bleiben minutengenau.
    const d=new Date(Math.max(+a,+new Date(from+'T00:00:00')));
    d.setHours(0,0,0,0);
    while(d<b&&ymd(d)<=to){
      const k=ymd(d),all=start.isDate||String(get(c,'x-microsoft-cdo-alldayevent')).toUpperCase()==='TRUE';
      const s=all?'':k===ymd(a)?hm(a):'00:00', e=all?'':k===ymd(b)?hm(b):'24:00';
      if(all||s<e)rows.push([k,s,e,title,series?1:0]);
      if(rows.length>15000)throw Error('limit');
      d.setDate(d.getDate()+1);
    }
  }
  for(const group of groups.values()){
    const root=group.get('');
    if(root&&get(root,'status')==='CANCELLED')continue;
    try{
      const changed=[...group.values()].filter(c=>c!==root);
      if(!root){
        for(const c of changed){
          if(get(c,'status')==='CANCELLED')continue;
          const ev=new ICAL.Event(c,{exceptions:[]});add(ev,ev.startDate,ev.endDate,true);
        }
        continue;
      }
      // Ausnahmen können in UTC angegeben sein, auch wenn die Serie nur
      // einen Ortsnamen trägt. Abgleich am selben tatsächlichen Zeitpunkt.
      const excluded=new Set(),ranges=[],zone=zoneOf(root);
      for(const prop of root.getAllProperties('exdate')){
        for(const date of prop.getValues())excluded.add(+local(date,prop.getParameter('tzid')||zone));
      }
      root.removeAllProperties('exdate');
      for(const c of changed){
        const rec=c.getFirstProperty('recurrence-id'),cancel=get(c,'status')==='CANCELLED';
        if(!cancel&&rec.getParameter('range')==='THISANDFUTURE'){ranges.push(c);continue;}
        excluded.add(+local(rec.getFirstValue(),rec.getParameter('tzid')||zone));
        if(cancel)continue;
        try{
          const ex=new ICAL.Event(c,{exceptions:[]});
          add(ex,ex.startDate,ex.endDate,true,get(root,'summary'));
        }catch(error){if(error.message==='limit')throw error;skipped++;}
      }
      const ev=new ICAL.Event(root,{exceptions:ranges});
      if(!ev.isRecurring()){
        if(!excluded.has(+local(ev.startDate,zone)))add(ev,ev.startDate,ev.endDate,false);
        continue;
      }
      const it=ev.iterator(),stop=Date.parse(to+'T00:00:00Z')+3*86400000;
      let t;
      while((t=it.next())){
        if(++iterations>120000)throw Error('limit');
        if(Date.UTC(t.year,t.month-1,t.day)>stop)break;
        if(excluded.has(+local(t,zone)))continue;
        const x=ev.getOccurrenceDetails(t);
        add(x.item,x.startDate,x.endDate,true,ev.summary);
      }
    }catch(err){
      if(err.message==='limit')throw err;
      skipped++;
    }
  }
  return {rows,skipped,duplicates,name:clean(get(calendar,'x-wr-calname')||get(calendar,'name'))};
}
function icsParse(data){
  const source=icsLibrary.toString()+'\n'+icsRead.toString()+
    '\nonmessage=e=>{try{postMessage(icsRead(e.data,icsLibrary()))}catch(err){postMessage({error:err.message})}}';
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
  return new Promise((resolve,reject)=>{
    const worker=new Worker(url);
    const stop=()=>{clearTimeout(timer);worker.terminate();};
    const timer=setTimeout(()=>{stop();reject(Error('limit'));},10000);
    worker.onerror=()=>{stop();reject(Error('format'));};
    worker.onmessage=({data})=>{stop();if(data.error)reject(Error(data.error));else resolve(data);};
    worker.postMessage(data);
  }).finally(()=>URL.revokeObjectURL(url));
}
