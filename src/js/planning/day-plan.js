// Termine und Reservierungen in Minuten ab dem Aufstehen. Eine Aufteilung bleibt
// eine Aufgabe mit einer Zeitmessung, einer Wiederholung und einer Belohnung.
const barTime = m => hm(m + tMin(S.set.wake));
const barRange = (a,z) => barTime(a) + '–' + barTime(z);
const barNow = () => rel(nowMin());
function barBooking(x,k) {
  const b = S.days[k]?.bookings?.find(v => v.id === x.id);
  if (!b || b.dur !== portionDuration(x) || b.parts[0].w !== x.win || b.parts[0].at !== x.at) return null;
  return b;
}
function barNormalize(d) {
  if (d.goal && (typeof d.goal.id !== 'string' || typeof d.goal.title !== 'string')) delete d.goal;
  if (d.goal) {
    if (!['done','some','open'].includes(d.goal.review)) delete d.goal.review;
    if (typeof d.goal.next!=='string') delete d.goal.next;
  }
  pauseNormalize(d);
  if (d.bookings === undefined) return;
  const valid = (n,lo,hi) => Number.isInteger(n) && n >= lo && n <= hi;
  d.bookings = (Array.isArray(d.bookings) ? d.bookings : []).filter(b =>
    b && typeof b.id === 'string' && valid(b.dur,5,600) && valid(b.pad,0,120) &&
    Array.isArray(b.parts) && valid(b.parts.length,1,PAUSEPARTS) &&
    b.parts.every(p => p && valid(p.w,0,FLEX_WIN) && calT(p.at) && valid(p.m,1,600)) &&
    b.parts.reduce((n,p) => n+p.m,0) <= b.dur);
  for (const b of d.bookings) {
    if (!valid(b.measured,0,1440)) b.measured=0;
    b.resume=typeof b.resume==='string'?b.resume.slice(0,180):'';
  }
}
// Eine bewusst gewählte Uhrzeit wird bei einem neuen Termin nicht still verschoben.
// Der betroffene Abschnitt wartet auf eine neue Wahl, der andere bleibt bestehen.
function barReserve(booking,w,free,calendar) {
  const slots = [];
  let before = 0;
  booking.parts.forEach((p,index) => {
    if (p.w === w.i) {
      const a = rel(tMin(p.at)) + atShift(w), z = a + p.m;
      const i = free.findIndex(v => v[0] <= a && v[1] >= z);
      const clash = i < 0 || calendar.some(v => v[1] <= a && v[1]+booking.pad > a);
      slots.push({a,z,index,before,clash});
      if (!clash) {
        const [l,h] = free[i];
        free.splice(i,1,...[[l,a],[z,h]].filter(v => v[1] > v[0]));
      }
    }
    before += p.m;
  });
  return slots;
}
// Nur zusammenhängende Lücken anbieten. Bereits laufende Pausen und die selbst
// gewählte Wegzeit nach einem Termin gelten auch bei überlappenden Terminen.
function barGaps(x,pad,earliest=0) {
  return gridGaps(dayPlan(today(),x?.id),pad,earliest,today(),suggestionEnd());
}
function barChoices(free,minutes) {
  const options = [];
  const portion = (gap,m) => ({a:gap.a,z:gap.a+m,w:gap.w});
  const first = free[0];
  if (first && first.z-first.a < minutes) {
    const n = Math.min(first.z-first.a,minutes-5);
    const second = free.slice(1).find(p => p.a>=first.a+n && p.z-p.a >= minutes-n);
    if (n >= 5 && second) options.push([portion(first,n),portion(second,minutes-n)]);
  }
  for (const gap of free) {
    if (gap.z-gap.a >= minutes) options.push([portion(gap,minutes)]);
  }
  return options;
}
const barResult = g => ({done:'Geschafft',some:'Teilweise geschafft',open:'Noch offen'})[g.review] || '';
function barGoal(k=today()) {
  const g = S.days[k]?.goal;
  const x = g && S.tasks.find(t => t.id === g.id && (t.done ? t.doneAt === k : t.plan <= k));
  return x ? {g,x} : null;
}
function barStatus(x,pl) {
  const b = barBooking(x,today()), now = barNow();
  const parts = pl.flatMap(p => p.items.filter(i=>i.x.id===x.id)
    .flatMap(i=>i.parts.filter(v=>v[0]<p.z).map(v=>[v[0],Math.min(v[1],p.z)]))).sort((a,b)=>a[0]-b[0]);
  const total = parts.reduce((m,p)=>m+p[1]-p[0],0);
  const clash = b ? parts.length!==b.parts.length : x.win!=null && (!parts.length || total<(portionDuration(x)||S.set.unit));
  const next = parts.find(v => v[1]>now);
  const missed = parts.length && !next;
  return {clash,missed,next,parts};
}
// Beide Startknöpfe beachten das Ende des aktuellen Abschnitts, auch wenn
// die Aufgabe auf mehrere Arbeitsfenster verteilt ist.
function startPlannedUnit(x,next) {
  const now=barNow(), current=phase().w;
  const end=!fixedBlocks()?workLimit():current?winEnd(current):1440;
  const until=next?.[0]<=now?next[1]:end;
  const limit=Math.min(until,end,calNext(1440)?.a??1440)-now;
  if (limit>0) startUnit(x.id,limit<+S.set.unit?{m:limit}:undefined);
}
function barCompare(x) {
  if (!x) return '';
  const key = t => String(t).trim().toLowerCase();
  const mins = taskMins();
  const same = S.tasks.filter(t => t.done && t.id!==x.id && key(t.title)===key(x.title) && mins[t.id]>0);
  const values = same.map(t=>mins[t.id]).sort((a,b)=>a-b);
  const n = values.length;
  if (!n) return '';
  const typical = Math.round((values[Math.floor(n/2)]+values[Math.floor((n-1)/2)])/2);
  return n===1 ? 'Beim letzten Mal hast du '+dur(typical)+' gemessen.' :
    'Bei '+n+' erledigten Aufgaben mit diesem Titel lag der Median bei '+dur(typical)+'.';
}
