// Symbole und Tagesziel im Kalenderraster.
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
const barColor = v => /^#[0-9a-f]{6}$/i.test(v) ? v : '';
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
    if (!S.set.unplanned && barNow()>=workLimit()) {
      return '<button class="bar-invite" type="button" data-act="dktom">'+barToni()+
        '<span>Was steht als Nächstes an?</span><b>Vorausplanen'+barIcon('forward')+'</b></button>';
    }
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
  const k=dkey(), goal=barGoal(k), pl=dayPlan(k);
  const fill=(el,html)=>{
    if (el.barContent===html) return;
    const focus = el.contains(document.activeElement) ? document.activeElement.dataset : null;
    el.innerHTML=html; el.barContent=html;
    if (focus) [...el.querySelectorAll('button')].find(b=>b.dataset.act===focus.act && b.dataset.at===focus.at)?.focus({preventScroll:true});
  };
  gridPaint(g$('day-grid'),pl,goal,k);
  fill(g$('lp-day'),lpDay(k,true));
  fill(g$('bar-goal'),barGoalHtml(pl,goal));
}
function barAction(b) {
  switch (b.dataset.act) {
    case 'bar-plan': barDialog(); break;
    case 'bar-review': barReview(); break;
    case 'bar-start': {
      const goal=barGoal();
      if (!goal || goal.x.done || S.timer || brkLeft()>0) return barPaint();
      const status=barStatus(goal.x,dayPlan(today()));
      if (status.clash || (barBooking(goal.x,today()) && !(status.next?.[0]<=barNow()))) return barPaint();
      startPlannedUnit(goal.x,status.next);
      break;
    }
  }
}
