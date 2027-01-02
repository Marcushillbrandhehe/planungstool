// Geplante Pausen im Tagesplan: S.days[k].pauses, at Uhrzeit, m Minuten, t freier Name.
// Anders als ein Termin sperrt eine Pause den Timer nicht. Sie hält nur Zeit frei.
// was: welche gebuchten Aufgaben für sie weichen mussten, damit sie beim Löschen zurückkehren.
const PAUSEMAX = 12, PAUSEPARTS = 8;
const pauseParts = l => Array.isArray(l) && l.length>=1 && l.length<=PAUSEPARTS && l.every(p =>
  p && Number.isInteger(p.w) && p.w>=0 && p.w<=FLEX_WIN && calT(p.at) && Number.isInteger(p.m) && p.m>=1 && p.m<=600);
function pauseNormalize(d) {
  if (d.pauses === undefined) return;
  const seen=new Set();
  d.pauses=(Array.isArray(d.pauses)?d.pauses:[]).filter(p=>{
    const ok=p && typeof p==='object' && typeof p.id==='string' && /^[a-z0-9]{1,20}$/i.test(p.id) && !seen.has(p.id) &&
      calT(p.at) && Number.isInteger(p.m) && p.m>=5 && p.m<=240;
    if (ok) seen.add(p.id);
    return ok;
  }).slice(0,PAUSEMAX).map(p=>({id:p.id,at:p.at,m:p.m,t:typeof p.t==='string'?p.t.trim().slice(0,60):'',
    was:(Array.isArray(p.was)?p.was:[]).filter(v=>v && typeof v.id==='string' && pauseParts(v.from) && pauseParts(v.to))}));
  if (!d.pauses.length) delete d.pauses;
}
// Zeitblöcke in Minuten ab dem Aufstehen, gleich aufgebaut wie die Termine aus calRel
function pauseBlk(k) {
  return (S.days[k]?.pauses||[]).map(p=>{
    const a=rel(tMin(p.at));
    return [a,Math.min(1440,a+p.m),{id:p.id,t:p.t||'Pause',pause:p}];
  }).sort(gridSort);
}
function pauseTimerMsg() {
  const n=rel(nowMin()), b=pauseBlk(today()).find(([a,z])=>z>n && a-n<=30);
  return !b?'':b[0]<=n?'Deine geplante Pause geht bis '+barTime(b[1])+'.':'Um '+barTime(b[0])+' beginnt deine geplante Pause.';
}

// Platz für eine Pause von a bis z schaffen. Läuft eine Aufgabe über den Beginn, geht sie danach
// weiter. Spätere Aufgaben rücken nur so weit nach hinten wie nötig und nie über ihr Zeitende.
// segs: {a,z,limit,pad}, blocks: [von,bis,Termin?]. Was nicht mehr passt, steht in cut.
function pauseShift(segs,a,z,blocks) {
  const placed=[], cut=[], fixed=[...blocks].sort((p,q)=>p[0]-q[0]||p[1]-q[1]);
  let from=z;
  for (const s of [...segs].sort((p,q)=>p.a-q.a)) {
    if (s.z<=a || s.a>=from) {placed.push({s,a:s.a,z:s.z}); continue;}
    const split=s.a<a;
    if (split) placed.push({s,a:s.a,z:a});
    let at=from, rest=s.z-Math.max(s.a,a), found=split;
    // Vor einem Termin oder einer anderen Pause nur Stücke ab zehn Minuten nutzen.
    const put=until=>{
      const len=Math.min(rest,until-at);
      if (len<rest && len<10) return;
      placed.push({s,a:at,z:at+len});
      rest-=len; from=at+len; found=true;
    };
    for (const b of fixed) {
      const end=b[1]+(b[2]?s.pad:0);
      if (end<=at) continue;
      if (b[0]>=at+rest || b[0]>=s.limit) break;
      put(b[0]);
      if (!rest) break;
      at=end;
    }
    if (rest) put(s.limit);
    if (!found) return {full:s};
    if (rest) cut.push({s,m:rest});
  }
  return {placed,cut};
}
// Was eine Pause ändern würde, ohne etwas zu schreiben: {error} oder {moves,notes}
function pausePlan(k,a,m) {
  const z=a+m, hit=([p,q])=>p<z && q>a;
  if (z>1440) return {error:'Die Pause geht über das Ende des Tages hinaus.'};
  const cal=calBlk(k), pauses=pauseBlk(k), event=[...cal,...pauses].find(hit);
  if (event) return {error:'In dieser Zeit liegt schon '+calQ(event[2])+'.'};
  const segs=[], done=[];
  for (const p of dayPlan(k)) for (const it of p.items) {
    // Aufgaben ohne feste Uhrzeit ordnet dayPlan selbst um die Pause herum an.
    if (it.index==null || it.clash) continue;
    if (it.x.done) {done.push([it.a,it.z,null,it.x]); continue;}
    segs.push({x:it.x,index:it.index,w:p.w,a:it.a,z:it.z,limit:p.z,pad:barBooking(it.x,k)?.pad||0});
  }
  const over=done.find(hit);
  if (over) return {error:'In dieser Zeit liegt schon die erledigte Aufgabe „'+over[3].title+'“.'};
  const r=pauseShift(segs,a,z,[...cal.map(([p,q])=>[p,q,true]),...pauses.map(([p,q])=>[p,q]),...done.map(([p,q])=>[p,q])]);
  if (r.full) return {error:'„'+r.full.x.title+'“ passt danach nicht mehr in den Tag. Wähle eine kürzere Pause oder verschiebe die Aufgabe zuerst.'};
  const moves=[], notes=[];
  for (const x of new Set(segs.map(s=>s.x))) {
    const mine=segs.filter(s=>s.x===x), of=s=>r.placed.filter(p=>p.s===s);
    if (mine.every(s=>of(s).length===1 && of(s)[0].a===s.a && of(s)[0].z===s.z)) continue;
    const old=barBooking(x,k), dur0=portionDuration(x)||mine[0].z-mine[0].a;
    const b=old || {id:x.id,dur:dur0,pad:0,measured:0,resume:'',parts:[{w:x.win,at:x.at,m:mine[0].z-mine[0].a}]};
    const parts=b.parts.flatMap((p,i)=>{
      const s=mine.find(v=>v.index===i);
      return s?of(s).map(v=>({w:s.w.i,at:atStd(barTime(v.a),s.w),m:v.z-v.a})):[p];
    }).reduce((l,p)=>{
      const q=l.at(-1);
      if (q && q.w===p.w && rel(tMin(q.at))+q.m===rel(tMin(p.at))) q.m+=p.m; else l.push({...p});
      return l;
    },[]);
    if (parts.length>PAUSEPARTS) return {error:'„'+x.title+'“ ist schon in '+b.parts.length+' Teile geteilt. Mehr gehen nicht.'};
    moves.push({x,b,parts});
    const s=mine.find(v=>of(v).length!==1 || of(v)[0].a!==v.a), v=s && of(s).find(p=>p.a>=z);
    if (v) notes.push('„'+x.title+'“ '+(s.a<a || s!==mine[0]?'geht um '+barTime(v.a)+' weiter.':'beginnt dann um '+barTime(v.a)+'.'));
  }
  for (const {s,m:n} of r.cut) notes.push('Für '+dur(n)+' von „'+s.x.title+'“ ist danach kein Platz mehr.');
  return {moves,notes};
}
const pauseKey = parts => parts.map(p=>[p.w,p.at,p.m].join()).join('|');
function pauseSet(x,b,parts) {b.parts=parts.map(p=>({...p})); x.win=parts[0].w; x.at=parts[0].at;}
function pauseAdd(k,a,m,t,id=uid()) {
  const r=pausePlan(k,a,m);
  if (r.error) return r;
  const d=day(k), was=[];
  for (const {x,b,parts} of r.moves) {
    was.push({id:x.id,from:b.parts.map(p=>({...p})),to:parts.map(p=>({...p}))});
    if (!x.dur && !x.portions) x.dur=b.dur;
    if (!d.bookings?.includes(b)) d.bookings=(d.bookings||[]).filter(v=>v.id!==x.id).concat(b);
    pauseSet(x,b,parts);
  }
  (d.pauses ||= []).push({id,at:barTime(a),m,t,was});
  return r;
}
// Eine kommende Pause gibt ihre Zeit zurück. Was inzwischen neu geplant ist, bleibt liegen.
function pauseDrop(k,id) {
  const d=S.days[k], p=d?.pauses?.find(v=>v.id===id);
  if (!p) return;
  d.pauses=d.pauses.filter(v=>v!==p);
  if (!d.pauses.length) delete d.pauses;
  if (k===today() && rel(tMin(p.at))<barNow()) return;
  const back=[];
  for (const v of p.was||[]) {
    const x=dkOpen(k).find(t=>t.id===v.id), b=x && barBooking(x,k);
    if (b && pauseKey(b.parts)===pauseKey(v.to)) {pauseSet(x,b,v.from); back.push({x,b,to:v.to});}
  }
  const moved=new Set(back.map(v=>v.x));
  if (dayPlan(k).some(q=>q.items.some(it=>it.clash && moved.has(it.x)))) for (const v of back) pauseSet(v.x,v.b,v.to);
}
// Stand eines Tages merken, für die Vorschau und für „Rückgängig“
function pauseSnap(k) {
  const state=S, d=S.days[k], keep=d && structuredClone({pauses:d.pauses,bookings:d.bookings});
  const tasks=dkOpen(k).map(x=>[x,x.win,x.at,x.dur]);
  return ()=>{
    if (state!==S) return false;
    const put=(o,key,v)=>{if (v===undefined) delete o[key]; else o[key]=v;};
    if (!d) delete S.days[k];
    else for (const key of ['pauses','bookings']) put(d,key,structuredClone(keep[key]));
    for (const [x,win,at,len] of tasks) {put(x,'win',win); put(x,'at',at); put(x,'dur',len);}
    return true;
  };
}
// Naheliegend ist eine Pause direkt nach einer Aufgabe, sonst jetzt oder nach 90 Minuten im ersten Block.
function pauseStarts(k) {
  const now=k===today()?barNow():0, seen=new Set(), out=[];
  for (const [,z,it] of gridParts(dayPlan(k))) {
    if (it.x.done || z<=now || z>=1440 || seen.has(z) || calBlk(k).concat(pauseBlk(k)).some(([a,b])=>a<=z && b>z)) continue;
    seen.add(z); out.push({a:z,title:it.x.title});
  }
  return out.slice(0,4);
}
function pauseSheet(id,at) {
  const k=dkey(), base=today(), state=S, old=id && S.days[k]?.pauses?.find(p=>p.id===id);
  if (id && !old) return;
  if (!old && (S.days[k]?.pauses||[]).length>=PAUSEMAX) return toast('Mehr als '+PAUSEMAX+' Pausen am Tag gehen nicht.');
  const now=k===base?barNow():0, starts=old?[]:pauseStarts(k);
  const first=fixedBlocks()?wins(k).map(w=>[rel(tMin(w.s)),winEnd(w)]).find(([,z])=>z>now):null;
  const round=n=>Math.min(1435,Math.ceil((n+tMin(S.set.wake))/5)*5-tMin(S.set.wake));
  const begin=old?rel(tMin(old.at)):at ?? starts[0]?.a ?? (k===base?round(Math.max(now,first?.[0]||0)):first?Math.min(first[0]+90,first[1]):180);
  const box=barSheet(old?'Pause ändern':'Pause einplanen',
    (k!==base?'<small>'+dLong(k)+'</small>':'')+
    '<div class="bar-fields"><label>Beginn<input type="time" name="start" required value="'+barTime(begin)+'"></label>'+
    '<label>Dauer in Min.<input type="number" inputmode="numeric" name="minutes" min="5" max="240" required value="'+(old?old.m:15)+'"></label></div>'+
    '<div class="dg-slots" role="group" aria-label="Dauer wählen">'+[5,10,15,30,45,60].map(m=>'<button type="button" data-min="'+m+'">'+m+' Min</button>').join('')+'</div>'+
    (starts.length?'<small>Direkt nach einer Aufgabe</small><div class="dg-slots dg-after" role="group" aria-label="Beginn wählen">'+
      starts.map(v=>'<button type="button" data-at="'+barTime(v.a)+'">'+barTime(v.a)+' · '+esc(v.title)+'</button>').join('')+'</div>':'')+
    '<label>Was hast du vor? <small>optional</small><input type="text" name="title" maxlength="60" autocomplete="off" placeholder="z. B. Mittagessen oder Spaziergang" value="'+esc(old?old.t:'')+'"></label>'+
    '<p class="dg-effect" data-effect aria-live="polite"></p>'+
    (old?'<div class="dg-actions"><button type="button" class="link" data-remove>Pause löschen</button></div>':''),
    old?'Speichern':'Einplanen');
  const form=box.querySelector('form'), f=form.elements, error=box.querySelector('.bar-error'), effect=box.querySelector('[data-effect]');
  const fresh=()=>state===S && base===today() && dkey()===k && !S.timer && (!old || S.days[k]?.pauses?.some(p=>p.id===old.id));
  const late=a=>k===today() && a<barNow() && !(old && a===rel(tMin(old.at)));
  function apply() {
    const a=rel(tMin(f.start.value)), m=+f.minutes.value;
    if (late(a)) return {error:'Diese Uhrzeit ist schon vorbei.'};
    const back=pauseSnap(k);
    if (old) pauseDrop(k,old.id);
    const r=pauseAdd(k,a,m,f.title.value.trim(),old?.id);
    if (r.error) back();
    return {...r,back,a,m};
  }
  function preview() {
    for (const b of box.querySelectorAll('[data-min]')) b.setAttribute('aria-pressed',String(b.dataset.min===f.minutes.value));
    for (const b of box.querySelectorAll('[data-at]')) b.setAttribute('aria-pressed',String(b.dataset.at===f.start.value));
    error.textContent=''; effect.textContent='';
    if (!fresh() || !f.start.validity.valid || !f.minutes.validity.valid) return;
    // Zur Probe eintragen und sofort zurücknehmen, gespeichert wird dabei nichts.
    const r=apply();
    if (!r.error) r.back();
    effect.textContent=r.error || [gridRange(r.a,r.a+r.m)+' Uhr.',...r.notes].join(' ');
    effect.classList.toggle('dg-bad',!!r.error);
  }
  f.start.oninput=f.minutes.oninput=preview;
  form.addEventListener('click',e=>{
    const b=e.target.closest('[data-min],[data-at]'); if (!b) return;
    if (b.dataset.min) f.minutes.value=b.dataset.min; else f.start.value=b.dataset.at;
    preview();
  });
  const finish=(msg,back)=>{
    box.close(); save(); render();
    toast(msg,'Rückgängig',()=>{if (back()) {save(); render();}});
  };
  if (old) box.querySelector('[data-remove]').onclick=()=>{
    if (!fresh()) return box.close();
    const back=pauseSnap(k);
    pauseDrop(k,old.id);
    finish('Pause gelöscht.',back);
  };
  form.onsubmit=e=>{
    e.preventDefault();
    if (!fresh()) return box.close();
    const r=apply();
    if (r.error) {effect.textContent=''; error.textContent=r.error; return;}
    finish((old?'Pause geändert: ':'Pause eingeplant: ')+gridRange(r.a,r.a+r.m)+' Uhr.',r.back);
  };
  preview();
}
