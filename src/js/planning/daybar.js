// Kompakte Tagesleiste für „Heute“. Der große Kalender bleibt der Editor.
const BAR_ICONS = {
  free:'<path d="M4 7h12v5a6 6 0 0 1-12 0ZM16 8h2a3 3 0 0 1 0 6h-2M3 21h16M8 2v2m4-2v2"/>',
  work:'<path d="M12 6C8 3 5 4 2 4v14q5-1 10 2 5-3 10-2V4q-5-1-10 2zm0 0v14"/>',
  task:'<rect x="4" y="5" width="16" height="16" rx="3"/><path d="m8 13 3 3 5-6M9 3h6v4H9z"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>',
  sleep:'<path d="M20.5 14.3A9 9 0 0 1 9.7 3.5a9 9 0 1 0 10.8 10.8Z"/>',
  eve:'<path d="M2 17h20M6 17a6 6 0 0 1 12 0M12 4v3M4 8l2 2m12 0 2-2M6 21h12"/>',
  walk:'<circle cx="14" cy="4" r="2"/><path d="m5 13 2-4 5-1 4 5h4m-8-5-2 7 5 2 1 5m-6-7-2 4-4 3"/>',
  back:'<path d="m15 6-6 6 6 6"/>', forward:'<path d="m9 6 6 6-6 6"/>',
  goal:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12h.01"/>',
  edit:'<path d="m16 4 4 4M4 20l5-1L21 7a3 3 0 0 0-4-4L5 15z"/>'
};
const barIcon = key => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+BAR_ICONS[key]+'</svg>';
const barPct = n => (n/14.4).toFixed(4)+'%';
const barColor = v => /^#[0-9a-f]{6}$/i.test(v) ? v : '';
function barSegments(pl,goal) {
  const k = today(), s = S.set, layers = [];
  const add = (a,z,type,name,extra={}) => {
    a=Math.max(0,a); z=Math.min(1440,z);
    if (z>a) layers.push({a,z,type,name,...extra});
  };
  add(0,1440,'free',s.unplanned?'Frei planbar':'Freie Zeit');
  for (const p of pl) add(p.a,p.z,'work','Arbeitsfenster'+(pl.length>1?' '+(p.w.i+1):''),{p});
  const cal = calBlk(k), pad = goal && barBooking(goal.x,k)?.pad;
  if (pad) for (const [,z] of cal) add(z,z+pad,'walk','Wegzeit');
  for (const p of pl) for (const i of p.items) {
    for (const [a,z] of i.parts) {
      const title = i.index && barBooking(i.x,k)?.resume || i.x.title;
      add(a,Math.min(p.z,z),'task',title,{x:i.x});
    }
  }
  if (!s.unplanned) {
    const bed = rel(tMin(s.bed));
    add(rel(shutdown()),bed,'eve','Abschaltzeit');
    add(bed,1440,'sleep','Schlaf');
  }
  if (brkLeft()>0) add(barNow(),barNow()+Math.ceil(brkLeft()/60),'free','Pause');
  for (const [a,z,e] of cal) add(a,z,'cal',e.t,{color:barColor(e.source?.color),all:!e.s});
  // Die oberste Schicht bestimmt die Farbe. Grenzen überdeckter Zeiten verschwinden.
  const cuts = [...new Set(layers.flatMap(v=>[v.a,v.z]))].sort((a,b)=>a-b);
  const parts = [];
  for (let j=1;j<cuts.length;j++) {
    const a=cuts[j-1],z=cuts[j],v=layers.findLast(l=>l.a<=a && l.z>=z);
    if (parts.at(-1)?.layer===v) parts.at(-1).z=z;
    else parts.push({...v,a,z,layer:v});
  }
  return parts;
}
function barOverview(pl,goal) {
  const parts=barSegments(pl,goal), n=barNow();
  const live=parts.findIndex(p=>p.a<=n && p.z>n);
  const pick=ui.barDay===today() && ui.barUntil>Date.now() ? parts.findIndex(p=>p.a===ui.barAt) : -1;
  const index=pick<0?live:pick, v=parts[index], current=index===live;
  const empty = parts.length===1 && S.set.unplanned && v.type==='free';
  const detail = p => empty?'Noch keine festen Zeiten':p.all?'Ganztägig':barRange(p.a,p.z)+' · '+(p.a<=n && n<p.z?'noch '+dur(p.z-n):dur(p.z-p.a));
  const controls = (dir,label,p) => '<button type="button" class="bar-arrow" data-act="bar-pick" data-at="'+(p?p.a:'')+'" aria-label="'+label+'"'+(p?'':' disabled')+'>'+barIcon(dir)+'</button>';
  const track = parts.map((p,j)=>{
    const text=esc(p.name+' · '+detail(p));
    return '<button type="button" data-act="bar-pick" data-at="'+p.a+'" class="bar-slice bar-'+p.type+(j===index?' chosen':'')+'" style="width:'+barPct(p.z-p.a)+(p.color?';--tone:'+p.color:'')+'" title="'+text+'" aria-label="'+text+'" aria-pressed="'+(j===index)+'">'+(empty?'':barIcon(p.type))+'</button>';
  }).join('');
  let ticks='';
  for (let a=(240-tMin(S.set.wake)%240)%240;a<1440;a+=240) {
    ticks+='<span style="left:clamp(9px,'+barPct(a)+',100% - 9px)">'+barTime(a).slice(0,2)+'</span>';
  }
  const units=dayUnits(today()).map(u=>'<i style="left:'+barPct(u.a)+';width:'+barPct(u.z-u.a)+'"></i>').join('');
  const free = parts.find(p=>p.type==='work' && p.z>n && p.z-Math.max(n,p.a)>=5);
  const hint = free && !S.set.unplanned ? (free.a>n?'Ab '+barTime(free.a)+' · ':'')+dur(free.z-Math.max(n,free.a))+' frei' : '';
  const next=parts[index+1];
  const note = hint && v!==free ? hint : next ? 'Danach · '+next.name : '';
  const pointer = current ? '' : '<span class="bar-pointer" style="left:'+barPct((v.a+v.z)/2)+'"></span>';
  return '<div class="bar-rail" style="--at:'+barPct(n)+'"><div class="bar-track" role="group" aria-label="Tagesleiste">'+track+
    '<span class="bar-past"></span><span class="bar-units">'+units+'</span></div>'+
    '<button type="button" data-act="bar-live" class="bar-pin" aria-label="Zur aktuellen Uhrzeit">Jetzt '+hm(nowMin())+'</button>'+
    pointer+'<i class="bar-hand"></i><div class="bar-axis" aria-hidden="true">'+ticks+'</div></div>'+
    '<div class="bar-readout"><span class="bar-badge bar-'+v.type+'"'+(v.color?' style="--tone:'+v.color+'"':'')+'>'+barIcon(v.type)+'</span>'+
    '<div class="bar-desc" aria-live="polite"><strong>'+esc(v.name)+(v.x?.done?' ✓':'')+'</strong><span>'+detail(v)+'</span></div>'+
    (current ? (note?'<span class="bar-next">'+esc(note)+'</span>':'') : '<button type="button" class="link bar-reset" data-act="bar-live">Jetzt</button>')+
    (parts.length>1 ? controls('back','Vorheriger Abschnitt',parts[index-1])+controls('forward','Nächster Abschnitt',next) : '')+'</div>';
}
const barToni = () => '<span class="time-toni t-froh" aria-hidden="true">'+TUTF+'</span>';
function barGoalHtml(pl,goal) {
  if (S.timer) return '';
  if (dkey()!==today()) {
    const past = S.days[dkey()]?.goal;
    if (!past || dkey()>today()) return '';
    return '<div class="bar-goal-copy"><strong>'+esc(past.title)+'</strong><span>'+
      esc(barResult(past) || 'Tagesziel')+(past.next?' · '+esc(past.next):'')+'</span></div>';
  }
  const yesterday=barGoal(addD(today(),-1));
  if (!goal) {
    const carry = yesterday && !yesterday.x.done && yesterday.g.next;
    return '<button class="bar-invite" type="button" data-act="bar-plan" aria-haspopup="dialog">'+barToni()+
      '<span>'+(carry?'Weiter mit „'+esc(carry)+'“?':'Was möchtest du heute schaffen?')+'</span><b>'+(carry?'Weiterplanen':'Ziel wählen')+barIcon('forward')+'</b></button>';
  }
  const {x,g}=goal, {clash,missed,next,parts}=barStatus(x,pl), book=barBooking(x,today());
  const m=barNow(), within=next && next[0]<=m;
  const second = next && parts.indexOf(next)>0;
  const step = (second && book?.resume) || stOpen(x)?.t || '';
  const can = !x.done && !clash && canStart() && brkLeft()<=0 && (within || !book);
  const info = x.done ? 'Aufgabe erledigt' : clash ? 'Die geplante Zeit ist belegt' :
    missed ? 'Neue Zeit wählen oder offenlassen' : parts.map(v=>barRange(...v)).join('  ·  ') || 'Ohne feste Uhrzeit';
  const review = barResult(g);
  return '<div class="bar-focus"><div class="bar-goal-copy"><span class="bar-eyebrow">'+barIcon('goal')+' Heute · '+esc(info)+'</span>'+
    '<strong>'+esc(g.title || x.title)+'</strong>'+
    (review?'<span>'+review+(g.next?' · '+esc(g.next):'')+'</span>':!x.done && step?'<span>'+esc(!second && x.when?x.when+' → ':'')+esc(step)+'</span>':'')+
    '</div><div class="bar-tools">'+(can?'<button type="button" class="btn pri" data-act="bar-start">'+PLAYI+' Jetzt starten</button>':'')+
    '<button type="button" class="btn" data-act="bar-plan">'+barIcon('edit')+(x.done?'Neues Ziel':clash||missed?'Neu planen':'Ändern')+'</button>'+
    '<button type="button" class="link" data-act="bar-review">'+(review?'Rückblick':'Bilanz')+'</button></div></div>';
}
function barPaint() {
  const goal=barGoal(), pl=dayPlan(today()), flat=g$('bar-overview'), open=dayX();
  const fill=(el,html)=>{
    if (el.barContent===html) return;
    const focus = el.contains(document.activeElement) ? document.activeElement.dataset : null;
    el.innerHTML=html; el.barContent=html;
    if (focus) [...el.querySelectorAll('button')].find(b=>b.dataset.act===focus.act && b.dataset.at===focus.at)?.focus({preventScroll:true});
  };
  flat.hidden=open || focusOn();
  fill(flat,flat.hidden?'':barOverview(pl,goal));
  fill(g$('bar-goal'),barGoalHtml(pl,goal));
}
function barAction(b) {
  switch (b.dataset.act) {
    case 'bar-live': ui.barUntil=0; barPaint(); break;
    case 'bar-pick':
      ui.barAt=+b.dataset.at; ui.barDay=today(); ui.barUntil=Date.now()+120000; barPaint();
      break;
    case 'bar-plan': barDialog(); break;
    case 'bar-review': barReview(); break;
    case 'bar-start': {
      const goal=barGoal();
      if (!goal || goal.x.done || S.timer || brkLeft()>0) return barPaint();
      const status=barStatus(goal.x,dayPlan(today()));
      if (status.clash || (barBooking(goal.x,today()) && !(status.next?.[0]<=barNow()))) return barPaint();
      const current = phase().w;
      const end = current ? winEnd(current) : 1440;
      const inside = status.next?.[0]<=barNow();
      const limit=Math.min(inside?status.next[1]:end,end,calNext(1440)?.a??1440)-barNow();
      if (limit>0) startUnit(goal.x.id,limit<+S.set.unit?{m:limit}:undefined);
      break;
    }
  }
}
