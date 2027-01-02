// Ein gemeinsames Minutenbudget für alle Klausuren. Zeitangaben sind
// Schätzwerte, keine festen Kalenderbuchungen. Die Originalaufgaben bleiben
// unverändert. Berechnung und Übernahme sind für die Vorschau getrennt.
const lpDefaults={limit:180,lecture:45,tutorial:60,test:15,mock:90};
function lpBudget(values=S.studyBudget) {
  const b={...lpDefaults};
  for (const key of Object.keys(b)) {
    const n=values?.[key];
    if (Number.isInteger(n) && n>=5 && n<=(key==='limit'?1440:600)) b[key]=n;
  }
  // Montag zuerst. null übernimmt die Standardzeit, 0 ist ein lernfreier Tag.
  b.week=Array.from({length:7},(_,i)=>{
    const n=values?.week?.[i];
    return n===0 || (Number.isInteger(n) && n>=5 && n<=1440) ? n : null;
  });
  return b;
}
// Auch an einem lernfreien Tag bleibt Zeit für die übrigen Aufgaben.
const lpLimit=(b,k)=>b.week?.[lpWeekday(k)]||b.limit;
function lpMinutes(b,p,u,a) {
  const key=a.kind==='test'||a.kind==='mock'?a.kind:u.code[0]==='T'?'tutorial':'lecture';
  const n=p.times?.[key]??lpFairTime(b,p,key);
  return a.focus && p.type==='mixed' && !a.retry && !a.extra ? lpFocusMinutes(p,u,a,n) : n;
}
// Laufen mehrere Klausuren mit ECTS gleichzeitig, folgt die Lernzeit den Punkten:
// Die Summe der Standardzeiten bleibt gleich, doppelt so viele ECTS bekommen doppelt
// so viel davon. Eigene Zeiten, Probeklausuren und Anki gelten unverändert.
const lpFairMin=.6, lpFairMax=2, lpFairCache=new WeakMap();
function lpUnitSum(b,p) {
  let sum=0;
  for (const u of lpTopics(p)) for (const a of u.items) {
    if (a.extra || a.retry || a.kind==='review') continue;
    const key=a.kind==='test'?'test':u.code[0]==='T'?'tutorial':'lecture';
    sum+=p.times?.[key]??b[key];
  }
  return sum;
}
function lpFairShares(b,plans) {
  const rated=lpActive(plans,today()).filter(p=>p.ects), shares=new Map();
  if (rated.length<2) return shares;
  const sums=rated.map(p=>lpUnitSum(b,p)), total=sums.reduce((n,x)=>n+x,0), points=rated.reduce((n,p)=>n+p.ects,0);
  rated.forEach((p,i)=>shares.set(p,Math.min(lpFairMax,Math.max(lpFairMin,total*p.ects/points/sums[i]))));
  return shares;
}
// Ein Entwurf ersetzt dabei den gespeicherten Plan mit derselben Kennung.
function lpFair(b,p) {
  if (!p.ects) return 1;
  let shares=lpFairCache.get(b);
  if (!shares?.has(p)) {
    shares=new Map([...(shares||[]),[p,lpFairShares(b,[...lpPlans().filter(x=>x.id!==p.id),p]).get(p)??1]]);
    lpFairCache.set(b,shares);
  }
  return shares.get(p);
}
const lpFairTime=(b,p,key)=>{
  const f=key==='mock'?1:lpFair(b,p);
  return f===1?b[key]:Math.max(5,Math.round(b[key]*f/5)*5);
};
// Gemischte Klausur: Die Testzeit einer Einheit folgt dem Punkteanteil der Anwendung.
function lpFocusMinutes(p,u,a,n) {
  const tests=lpRegular(u), same=tests.filter(x=>x.focus===a.focus).length;
  if (!same || same===tests.length) return n;
  return Math.max(5,Math.round(tests.length*n*(a.focus==='apply'?p.share:100-p.share)/100/same));
}
// Tägliche Anki-Zeit ab der ersten Einheit. Klausurtage und lernfreie Tage bleiben frei.
function lpAnkiOn(p,k,plans=lpPlans(),week=S.studyBudget?.week) {
  if (!p.anki || k>=p.exam || lpRest(k,week) || plans.some(x=>x.exam===k)) return false;
  const first=lpTopics(p).map(u=>u.items[0].done||u.items[0].day).filter(Boolean).sort()[0];
  return !!first && k>=first;
}
const lpAnkiTask=(p,k=today())=>p.anki && S.tasks.find(x=>x.anki===p.id && (x.done?x.doneAt===k:k===today()?x.plan<=k:x.plan===k));
function lpAnkiMinutes(p,tasks=S.tasks) {
  if (!p.anki) return 0;
  const t=today(), done=tasks.filter(x=>x.anki===p.id && x.done);
  let sum=done.reduce((n,x)=>n+(x.dur||p.anki),0);
  for (let k=t;k<p.exam;k=addD(k,1)) if (lpAnkiOn(p,k) && !(k===t && done.some(x=>x.doneAt===t))) sum+=p.anki;
  return sum;
}
// Pro Lernaufgabe zählt eine Dauer. Eine Übernahme ins Tagesraster ersetzt
// die Schätzung. Auch erledigte Aufgaben bleiben Teil des gesamten Plans.
function lpPlannedTime(p,b=lpBudget(),tasks=S.tasks) {
  const booked=new Map();
  for (const x of tasks) {
    if (x.study?.plan===p.id && !booked.has(x.study.item)) booked.set(x.study.item,x.dur);
  }
  let planned=0, missing=0;
  for (const u of p.units) for (const a of u.items) {
    const m=booked.get(a.id)||lpMinutes(b,p,u,a);
    if (a.day || a.done) planned+=m;
    else missing+=m;
  }
  planned+=lpAnkiMinutes(p,tasks);
  return {planned,missing};
}
const lpLeft=d=>Math.max(0,d.limit-d.work-d.study);
const lpActive=(plans,t)=>plans.filter(p=>p.exam>t).sort((a,b)=>a.exam.localeCompare(b.exam));

// Eine übernommene Lernzeit ist eine normale Aufgabe. Die beiden Kennungen
// überstehen eine Neuverteilung und das Bearbeiten des Lernplans.
function lpTaskRef(x,plans=lpPlans()) {
  if (!x?.study) return null;
  const p=plans.find(p=>p.id===x.study.plan);
  if (!p) return null;
  for (const u of p.units) {
    const a=u.items.find(item=>item.id===x.study.item);
    if (a) return {p,u,a};
  }
  return null;
}
function lpDayTask(p,a) {
  return S.tasks.find(x=>x.study?.plan===p.id && x.study.item===a.id);
}

// Beim Verschieben aus der Aufgabenliste die gleiche Reihenfolge wie im
// Lernplan einhalten. Erledigte Bewertungen bleiben beim Wiederöffnen erhalten.
function lpShiftTask(x,k) {
  const ref=lpTaskRef(x);
  if (!ref || x.plan===k || ref.a.done || ref.p.exam<=today()) return true;
  return lpMove(ref.p,ref.u,ref.a,k);
}
function lpReopenTask(x) {
  const ref=lpTaskRef(x);
  if (ref && !ref.a.result && !ref.a.weak && !ref.u.items.slice(ref.u.items.indexOf(ref.a)+1).some(a=>a.done)) {
    ref.a.done='';
  }
  x.done=false;
  shareReopen(x);
}

// Das Raster berücksichtigt Arbeitsfenster, Kalender und die tatsächlich
// liegenden Aufgabenteile. Einen bereits gebuchten Teil niemals doppelt zählen.
function lpFrame(k) {
  const plan=dayPlan(k), bookings=new Map(), measured=new Map();
  const free=gridGaps(plan,0,0,k,suggestionEnd()).reduce((s,g)=>s+g.z-g.a,0);
  for (const [start,end,it] of gridParts(plan)) {
    const x=it.x;
    bookings.set(x,(bookings.get(x)||0)+end-start);
  }
  const day=S.days[k];
  for (const u of day?.units||[]) {
    if (u && u.min>0) measured.set(u.id,(measured.get(u.id)||0)+Number(u.min));
  }
  for (const s of day?.shares||[]) measured.set(s.id,(measured.get(s.id)||0)+s.m);
  let spent=0;
  for (const [x,n] of bookings) {
    spent+=Math.max(n,measured.get(x.id)||0);
    measured.delete(x.id);
  }
  for (const n of measured.values()) spent+=n;
  return {k,free,bookings,measured:dayMins(k),spent,goal:day?.prod||0};
}
function lpFrames(plans,cache=new Map()) {
  const t=today(),lastExam=plans.at(-1)?.exam,frames=[];
  let end=lastExam;
  for (const x of S.tasks) {
    if (!x.done && x.plan<lastExam && lpValidDay(x.dl) && x.dl>=end) end=addD(x.dl,1);
  }
  for (let k=t,i=0;k<end && i<730;i++,k=addD(k,1)) {
    if (!cache.has(k)) cache.set(k,lpFrame(k));
    frames.push(cache.get(k));
  }
  return frames;
}
function lpWork(frames,tasks,mins,unit,b,plans=[]) {
  const days=[],scheduled=new Map(),issues=[],deadlines=[];
  const t=frames[0].k, end=frames.at(-1).k;
  // Fest übernommene Lernzeiten werden einmal als Lernen gezählt. Der
  // belegte Platz im Raster und gemessene Minuten sind in f.spent enthalten.
  const linked=new Map(), reserved=new Map();
  for (const x of tasks) {
    if (!x.study) continue;
    const ref=lpTaskRef(x,plans);
    if (!ref || x.portions) continue;
    const {p,u,a}=ref;
    // In der Vorschau kann für die Probeklausur schon ein anderer Tag gewählt sein.
    const k=a.done || (a.kind==='mock' && a.pinned && a.day>=t ? a.day : x.plan<t?t:x.plan);
    if (!lpValidDay(k) || k<t || k>=p.exam || k>end || reserved.has(a)) continue;
    linked.set(x,{p,u,a,k});
    reserved.set(a,k);
  }
  const cards=new Map(tasks.filter(x=>x.anki).map(x=>[x,plans.find(p=>p.id===x.anki && p.anki)]).filter(([,p])=>p));
  for (const f of frames) {
    const entries=[], anki=new Map();
    for (const [x,n] of f.bookings) {
      if (linked.get(x)?.k===f.k || cards.has(x)) continue;
      entries.push({x,n,booked:true});
      scheduled.set(x,(scheduled.get(x)||0)+n);
    }
    const limit=Math.min(f.goal||lpLimit(b,f.k),f.spent+f.free);
    const d={index:days.length,k:f.k,limit,rest:lpRest(f.k,b.week),work:f.spent,study:0,entries,anki,subjects:new Map()};
    days.push(d);
    // Die tägliche Anki-Zeit kommt zuerst, auch wenn sie schon im Raster steht oder erledigt ist.
    for (const [x,p] of cards) {
      const n=Math.max(f.bookings.get(x)||0,f.measured?.[x.id]||0);
      if (n) { d.work-=n; anki.set(p,(anki.get(p)||0)+n); }
    }
    for (const p of plans) {
      const free=Math.min(lpLeft(d),p.anki||0), n=Math.max(anki.get(p)||0,free>=5 && lpAnkiOn(p,d.k,plans,b.week)?free:0);
      if (!n) { anki.delete(p); continue; }
      anki.set(p,n); d.study+=n; d.subjects.set(p,n);
    }
  }
  const indexes=new Map(days.map(d=>[d.k,d.index]));
  for (const [x,{p,u,a,k}] of linked) {
    const i=indexes.get(k), d=days[i], f=frames[i];
    const counted=Math.max(f.bookings.get(x)||0,f.measured?.[x.id]||0);
    const n=Math.max(counted,x.dur||lpMinutes(b,p,u,a));
    d.work-=counted;
    d.study+=n;
    d.subjects.set(p,(d.subjects.get(p)||0)+n);
  }
  const jobs=tasks.filter(x=>!x.done && !linked.has(x) && !cards.has(x)).sort((a,b)=>(a.dl||'9999').localeCompare(b.dl||'9999') || String(a.plan).localeCompare(String(b.plan)));
  // Fest gewählte Tagesanteile haben Vorrang vor den flexiblen Vorschlägen.
  // Nur den noch nicht gebuchten oder gemessenen Rest pro Arbeitstag abziehen.
  for (const x of jobs) {
    if (!x.portions) continue;
    const demand=new Map();
    for (const r of x.portions) if (!r.finished) {
      const k=r.d<t?t:r.d;
      if (indexes.has(k)) demand.set(k,(demand.get(k)||0)+r.m);
    }
    if (!demand.size) continue;
    deadlines.push(x);
    if (x.dl<t) issues.push({x,left:0,late:true,after:false});
    for (const [k,amount] of demand) {
      const i=indexes.get(k), f=frames[i], d=days[i];
      const n=amount-Math.max(f.bookings.get(x)||0,f.measured?.[x.id]||0);
      if (n>0) { d.work+=n; d.entries.push({x,n,portion:true}); }
    }
  }
  for (const x of jobs) {
    if (x.portions) continue;
    const due=lpValidDay(x.dl)?x.dl:'', planned=x.plan>t?x.plan:t;
    if (planned>end && (!due || due>end)) continue;
    if (due) deadlines.push(x);
    const late=!!due && due<t, after=!!due && x.plan>due;
    const duration=x.dur||unit;
    let left=Math.max(0,duration-(mins[x.id]||0)-(scheduled.get(x)||0));
    // Ohne Frist gilt der gewählte Tag. Mit Frist zunächst ab dem Plantermin
    // bis einschließlich Abgabe reservieren, bei Engpässen auch davor.
    const until=late?t:due||planned;
    const reserve=d=>{
      const n=Math.min(left,lpLeft(d));
      if (n>0) { d.entries.push({x,n,booked:false}); d.work+=n; left-=n; }
    };
    for (const d of days) {
      if (!left || d.k>until) break;
      if (d.k>=planned) reserve(d);
    }
    if (due && left) for (let i=days.length-1;i>=0 && left;i--) {
      const d=days[i];
      if (d.k<planned && d.k<=until) reserve(d);
    }
    if ((left>0 && until<=end) || late || after) issues.push({x,left:until<=end?left:0,late,after});
  }
  return {days,deadlines,issues,reserved};
}

// Ein später fälliger, zeitlich flexibler Auftrag soll den letzten Platz
// für eine frühere Klausur nicht belegen. Erst prüfen, ob der Vorschlag bis
// zur Abgabe vollständig umverteilt werden kann. Feste Termine bleiben fest.
function lpMakeRoom(d,minutes,exam,days,exams) {
  let need=minutes-lpLeft(d);
  if (need<=0 || d.limit<minutes || d.study+d.work>d.limit) return false;
  const transfers=[], used=new Map();
  for (const e of d.entries) {
    if (e.booked || e.portion || !e.x.dl || e.x.dl<=exam) continue;
    let available=e.n;
    for (const later of days) {
      if (!available || !need || later.k>e.x.dl) break;
      if (later.k<=exam || exams.has(later.k)) continue;
      const n=Math.min(need,available,lpLeft(later)-(used.get(later)||0));
      if (n<=0) continue;
      transfers.push({e,later,n});
      used.set(later,(used.get(later)||0)+n);
      available-=n; need-=n;
    }
  }
  if (need || !transfers.length) return false;
  for (const {e,later,n} of transfers) {
    const target=later.entries.find(x=>x.x===e.x&&!x.booked);
    if (target) target.n+=n;
    else later.entries.push({x:e.x,n,booked:false});
    e.n-=n; d.work-=n; later.work+=n;
  }
  d.entries=d.entries.filter(e=>e.n>0);
  return true;
}

// Frühe Klausuren zuerst. Innerhalb derselben Frist abwechselnd die
// Erarbeitungen und dann die folgenden Kontakte beider Fächer einplanen.
// Die Ankertage bleiben stabil, wenn sich die Auslastung vorübergehend ändert.
function lpDistribute(plans,work,b,dense=false) {
  const {days,reserved}=work, t=days[0].k, byDay=new Map(days.map(d=>[d.k,d]));
  const exams=new Set(plans.map(p=>p.exam)), assignments=new Map(),missing=[],jobs=[];
  const fixedDay=a=>reserved.get(a) || (a.pinned && a.day>=t ? a.day : '');
  const charge=(p,d,n)=>{
    d.study+=n;
    d.subjects.set(p,(d.subjects.get(p)||0)+n);
  };
  for (const p of plans) {
    const buffer=new Set(p.reserve);
    const open=days.filter(d=>d.k<p.exam && !exams.has(d.k) && !d.rest);
    const pool=open.filter(d=>!buffer.has(d.k));
    p.units.forEach((u,index)=>{
      for (const a of u.items) {
        if (reserved.has(a)) {
          if (!a.done) assignments.set(a,reserved.get(a));
          continue;
        }
        const fixed=a.done || fixedDay(a);
        if (!fixed) continue;
        const d=byDay.get(fixed);
        if (d) {
          const n=lpMinutes(b,p,u,a);
          lpMakeRoom(d,n,d.k,days,exams);
          charge(p,d,n);
        }
      }
      const pending=u.items.filter(a=>!a.done);
      const done=u.items.findLast(a=>a.done)?.done || '';
      // Vor der Vorlesung oder dem Tutorium gibt es noch nichts zu erarbeiten.
      const held=pending[0]?.kind==='learn'?lpHeld(p.exam,u):'';
      const chain={prior:held>done?held:done,blocked:false};
      // Der Puffer ist für zusätzliche Übungen da, also auch für Wiederholungen nach Fehlern.
      pending.forEach((a,j)=>jobs.push({p,u,index,a,j,pending,chain,pool:a.retry?open:pool}));
    });
  }
  jobs.sort((x,y)=>x.p.exam.localeCompare(y.p.exam)||x.j-y.j||lpOrder(x,y)||(y.p.ects||0)-(x.p.ects||0)||x.index-y.index);
  for (const job of jobs) {
    const {p,u,a,j,pending,chain,pool}=job;
    if (fixedDay(a)) {
      chain.prior=fixedDay(a);
      continue;
    }
    const minutes=lpMinutes(b,p,u,a), gap=!dense && p.spaced && a.kind==='test' && !a.retry && chain.prior ? addD(chain.prior,lpFirstGap) : '';
    const due=a.anchor||a.day||t, target=gap>due?gap:due;
    let best=null,score=Infinity;
    if (!chain.blocked) {
      // Genug spätere Tage für die nächsten Tests zurückhalten, soweit
      // möglich. Ein manuell gewählter Tag ist eine feste Grenze.
      const following=[];
      let before=p.exam;
      for (let h=j+1;h<pending.length;h++) {
        const next=pending[h];
        if (fixedDay(next)) { before=fixedDay(next); break; }
        following.push(lpMinutes(b,p,u,next));
      }
      let right=pool.length-1;
      while (right>=0 && pool[right].k>=before) right--;
      let last=right;
      for (let h=following.length-1;h>=0;h--) {
        while (last>=0 && lpLeft(pool[last])<following[h]) last--;
        last--;
      }
      const ideal=byDay.get(target)?.index??(target<t?-1:days.length);
      for (let i=0;i<=right;i++) {
        const d=pool[i];
        if (d.k<=chain.prior || lpLeft(d)<minutes) continue;
        const load=plans.length>1 || d.work ? (d.work+d.study)/d.limit : 0;
        const cost=Math.abs(d.index-ideal)+(a.retry?1.5:5)*load+(i>last?1000:0);
        if (cost<score) { best=d; score=cost; }
      }
      if (!best) for (let i=0;i<=right;i++) {
        const d=pool[i];
        if (d.k>chain.prior && lpMakeRoom(d,minutes,p.exam,days,exams)) { best=d; break; }
      }
    }
    assignments.set(a,best?.k||'');
    if (!best) {
      missing.push({p,u,a,minutes});
      chain.blocked=true;
    } else {
      charge(p,best,minutes);
      chain.prior=best.k;
    }
  }
  return {...work,plans,assignments,missing,byDay,over:days.filter(d=>d.work+d.study>d.limit)};
}
function lpCompute(plans,settings=lpBudget(),frames) {
  const active=lpActive(plans,today());
  if (!active.length) return null;
  const calendar=lpFrames(active,frames), mins=taskMins();
  // Die Anteile gelten für genau diese Pläne, in der Vorschau also samt Entwurf.
  settings={...settings};
  lpFairCache.set(settings,new Map(active.map(p=>[p,1]).concat([...lpFairShares(settings,active)])));
  const run=dense=>lpDistribute(active,lpWork(calendar,S.tasks,mins,+S.set.unit||20,settings,active),settings,dense);
  const wide=run(false);
  if (!wide.missing.length || !active.some(p=>p.spaced)) return wide;
  // Wird es eng, zählt ein Platz mehr als der ideale Abstand.
  const tight=run(true);
  return tight.missing.length<wide.missing.length?tight:wide;
}
// Auswege, wenn die Zeit nicht reicht: mehr Minuten pro Tag, Puffertage oder
// beides. Gerechnet wird mit derselben Verteilung, die danach gespeichert wird.
const lpExtraStep=15, lpExtraMax=180;
function lpMoreTime(b,extra) {
  const more=n=>Math.min(1440,n+extra);
  return {...b,limit:more(b.limit),week:b.week.map(n=>n?more(n):n)};
}
function lpWaysOut(plans=lpPlans(),b=lpBudget(),cache=new Map()) {
  const now=lpCompute(plans,b,cache);
  if (!now?.missing.length) return null;
  const until=now.missing.map(x=>x.p.exam).sort().at(-1), exams=new Set(now.plans.map(p=>p.exam));
  const gap=(days,extra)=>lpCompute(plans.map(p=>p.reserve.some(k=>days.includes(k))?{...p,reserve:p.reserve.filter(k=>!days.includes(k))}:p),
    lpMoreTime(b,extra),cache).missing.length;
  // Zuerst die Puffertage nehmen, die am meisten bringen, bei Gleichstand die früheren.
  const buffer=[...new Set(now.plans.filter(p=>p.exam<=until).flatMap(lpReserve))]
    .filter(k=>now.byDay.has(k) && !now.byDay.get(k).rest && !exams.has(k))
    .map(k=>({k,left:gap([k],0)})).sort((x,y)=>x.left-y.left||x.k.localeCompare(y.k)).map(x=>x.k);
  const left=Math.min(gap(buffer,lpExtraMax),gap([],lpExtraMax),gap(buffer,0));
  const ways=[];
  if (left<now.missing.length) for (let n=0,cap=lpExtraMax+lpExtraStep;n<=buffer.length && cap;n++) {
    const days=buffer.slice(0,n).sort();
    if (gap(days,cap-lpExtraStep)>left) continue;
    let extra=0;
    while (extra<cap-lpExtraStep && gap(days,extra)>left) extra+=lpExtraStep;
    ways.push({days,extra,kept:buffer.length-n,left});
    cap=extra;
  }
  // Höchstens vier Wege zeigen, die beiden äußersten immer.
  while (ways.length>4) ways.splice(ways.length>>1,1);
  return {model:now,ways};
}
function lpApplyBalance(model) {
  let changed=false;
  for (const [a,k] of model.assignments) {
    if (a.day===k) continue;
    if (!a.anchor && a.day) a.anchor=a.day;
    a.day=k;
    delete a.pinned;
    changed=true;
  }
  return changed;
}
// Verpasste Lerntage nicht still verschieben. Der erste versäumte Tag bleibt stehen,
// bis die Aufgabe erledigt oder der Hinweis gelesen ist.
function lpNoteMoved(model,t) {
  const noted=new Map((S.studyMoved||[]).map(m=>[m.item,m.from]));
  for (const p of model.plans) for (const {a} of lpRows(p)) {
    if (!a.done && a.day && a.day<t && !noted.has(a.id)) noted.set(a.id,a.day);
  }
  if (noted.size) S.studyMoved=[...noted].map(([item,from])=>({item,from}));
}
// Nur offene Aufgaben laufender Pläne, nach Klausur zusammengefasst.
function lpMoved(plans=lpActive(lpPlans(),today())) {
  const noted=new Map((S.studyMoved||[]).map(m=>[m.item,m.from]));
  return plans.map(p=>({p,rows:lpRows(p).filter(({a})=>!a.done && noted.has(a.id)).map(r=>({...r,from:noted.get(r.a.id)}))}))
    .filter(g=>g.rows.length);
}
// Reicht die Zeit bis zur Klausur? Puffer und lernfreie Tage zählen nicht mit.
function lpOutlook(p,m) {
  const buffer=new Set(lpReserve(p)), exams=new Set(m.plans.map(x=>x.exam));
  const days=m.days.filter(d=>d.k<p.exam && !d.rest && !buffer.has(d.k) && !exams.has(d.k));
  const room=days.reduce((n,d)=>n+d.limit,0), used=days.reduce((n,d)=>n+Math.min(d.limit,d.work+d.study),0);
  const missing=m.missing.filter(x=>x.p===p).length;
  const close=lpTopics(p).reduce((n,u)=>n+u.items.filter((a,i)=>i && !a.done && !a.retry && a.day &&
    addD(u.items[i-1].done||u.items[i-1].day||p.exam,1)===a.day).length,0);
  const load=room?Math.round(100*used/room):100;
  return {level:missing?'short':load>=90?'tight':'fine',missing,close,load,days:days.length,buffer:buffer.size};
}
// Ein dritter Selbsttest lohnt sich nur, wenn alles passt und Luft für Nachholtage bleibt.
function lpRoomy(p,source,cache=new Map()) {
  const m=lpCompute(source?lpPlans().map(x=>x===source?p:x):[...lpPlans(),p],lpBudget(),cache);
  return !!m && !m.missing.length && lpOutlook(p,m).load<=85;
}
let lpLastBalance=null;
function lpSignature(t) {
  const s=S.set;
  return JSON.stringify([t,calV,s.unit,s.unplanned,s.flexible,s.wins,s.wake,s.offAt,s.bed,s.demo,
    S.wm,S.winSkip,S.studyBudget,lpPlans().filter(p=>p.exam>t),
    S.tasks.filter(x=>!x.done||x.doneAt===t).map(x=>[x.id,x.title,x.plan,x.dl,x.at,x.win,x.dur,x.done,x.bor,x.portions,x.study,x.anki]),
    Object.entries(S.days).filter(([k,d])=>k>=t&&(d.prod||d.bookings||d.pauses||d.units?.length||d.shares))
      .map(([k,d])=>[k,d.prod,d.bookings,d.pauses?.map(p=>[p.at,p.m]),d.units?.map(u=>[u.id,u.min]),d.shares?.map(s=>[s.id,s.m])])]);
}
function lpRefreshBalance() {
  const t=today();
  if (!lpPlans().some(p=>p.exam>t)) {lpLastBalance=null;return;}
  const key=lpSignature(t);
  if (lpLastBalance?.state===S && lpLastBalance.key===key) return;
  const model=lpCompute(lpPlans());
  lpNoteMoved(model,t);
  const changed=lpApplyBalance(model);
  lpLastBalance={state:S,key:changed?lpSignature(t):key,model};
  if (changed) save();
}
const lpCurrentBalance=()=>lpLastBalance?.state===S ? lpLastBalance.model : null;
