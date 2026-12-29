// Termine und Reservierungen in Minuten ab dem Aufstehen. Eine Aufteilung bleibt
// eine Aufgabe mit einer Zeitmessung, einer Wiederholung und einer Belohnung.
const barTime = m => hm(m + tMin(S.set.wake));
const barRange = (a,z) => barTime(a) + '–' + barTime(z);
const barNow = () => rel(nowMin());
function barBooking(x,k) {
  const b = S.days[k]?.bookings?.find(v => v.id === x.id);
  if (!b || b.dur !== x.dur || b.parts[0].w !== x.win || b.parts[0].at !== x.at) return null;
  return b;
}
function barNormalize(d) {
  if (d.goal && (typeof d.goal.id !== 'string' || typeof d.goal.title !== 'string')) delete d.goal;
  if (d.goal) {
    if (!['done','some','open'].includes(d.goal.review)) delete d.goal.review;
    if (typeof d.goal.next!=='string') delete d.goal.next;
  }
  if (d.bookings === undefined) return;
  const valid = (n,lo,hi) => Number.isInteger(n) && n >= lo && n <= hi;
  d.bookings = (Array.isArray(d.bookings) ? d.bookings : []).filter(b =>
    b && typeof b.id === 'string' && valid(b.dur,5,600) && valid(b.pad,0,120) &&
    Array.isArray(b.parts) && valid(b.parts.length,1,2) &&
    b.parts.every(p => p && valid(p.w,0,MAXWIN-1) && calT(p.at) && valid(p.m,1,600)) &&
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
  const k = today(), now = barNow(), cal = calBlk(k), free = [];
  const start = Math.max(earliest,now+Math.max(0,Math.ceil(brkLeft()/60)));
  const busy = cal.map(b => [b[0],b[1]+pad]);
  for (const p of dayPlan(k,x?.id)) {
    for (const [a,z] of p.left) {
      for (const [from,to] of calFree(Math.max(a,start),z,busy)) {
        if (to-from >= 5) free.push({a:from,z:to,w:p.w});
      }
    }
  }
  return free.sort((p,q)=>p.a-q.a);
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
  const clash = b ? parts.length!==b.parts.length : x.win!=null && (!parts.length || total<(x.dur||S.set.unit));
  const next = parts.find(v => v[1]>now);
  const missed = parts.length && !next;
  return {clash,missed,next,parts};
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
