// Übersicht der gemeinsamen Kapazität im Kalender und im Tagesraster.
function lpWarnings(m,ways=false) {
  const hints=[];
  // Mit Auswegen steht der Engpass in einem eigenen Feld.
  if (m.missing.length && !ways) hints.push(m.missing.length===1?'1 Lernaufgabe ohne Platz':m.missing.length+' Lernaufgaben ohne Platz');
  if (m.issues.length) hints.push(m.issues.length===1?'1 Aufgabe prüfen':m.issues.length+' Aufgaben prüfen');
  if (m.over.length) hints.push(m.over.length===1?'1 übervoller Tag':m.over.length+' übervolle Tage');
  return (ways?lpGapHint(m):'')+(hints.length?`<p class="lp-caution">${hints.join(' · ')}</p>`:'');
}
function lpScope(m) {
  const n=m.plans.length, f=m.deadlines.length;
  return n+' '+(n===1?'Klausur':'Klausuren')+' · '+f+' '+(f===1?'Aufgabe':'Aufgaben')+' mit Frist';
}
function lpSharedCard() {
  const m=lpCurrentBalance();
  if (!m) return lpBtn('budget','Zeitbudget einstellen','link lp-settings');
  return `<div class="lp-shared"><div class="lp-line"><div><b>Gemeinsame Planung</b>
    <p>${lpScope(m)}</p></div>${lpBtn('overview','Zeitaufteilung','btn')}</div>${lpWarnings(m,true)}
    <div class="lp-line"><small>Standardzeit pro Tag · ${dur(lpBudget().limit)}${lpWeekNote()}</small>
    ${lpBtn('budget','Zeitbudget ändern','link lp-settings')}</div></div>`;
}
// Abweichende Wochentage kurz nennen, zum Beispiel „Sa 5 Std, So lernfrei“.
function lpWeekNote() {
  const own=lpBudget().week.map((n,i)=>n==null?'':lpDayNames[i].slice(0,2)+' '+(n?dur(n):'lernfrei')).filter(Boolean);
  return own.length?' · '+own.join(', '):'';
}
function lpMeter(d) {
  const total=Math.max(d.limit,d.work+d.study,1);
  return `<div class="lp-meter" aria-hidden="true"><i style="width:${100*d.work/total}%"></i><i style="width:${100*d.study/total}%"></i></div>
    <div class="lp-totals"><span>Aufgaben ${d.work} Min.</span><span>Lernen ${d.study} Min.</span><span>${d.work+d.study>d.limit?(d.work+d.study-d.limit)+' Min. zu viel':lpLeft(d)+' Min. übrig'}</span></div>`;
}
function lpDayBudget(k) {
  const m=lpCurrentBalance(), d=m?.byDay.get(k);
  if (!d || (!d.work && !d.study && k!==today())) return '';
  const suggestions=d.entries.filter(e=>!e.booked && !e.portion && e.x.dl);
  return `<div class="lp-shared"><div class="lp-line"><b>${d.rest?'Lernfreier Tag':'Zeitbudget'} · ${d.limit} Min.</b>
    ${lpBtn('overview','Aufteilung ansehen','link lp-settings',`data-k="${k}"`)}</div>
    ${lpMeter(d)}${suggestions.map(({x,n})=>`<p>${esc(x.title)} · ${n} Min. vorgemerkt · Frist ${lpDate(x.dl)}</p>`).join('')}
    ${k===today()?lpWarnings(m,true):''}</div>`;
}
function lpDayDetail(d) {
  const tasks=d.entries.map(({x,n,booked,portion})=>`<li>${esc(x.title)} · ${n} Min.${booked?' im Raster':portion?' fest verteilt':' vorgemerkt'}${lpValidDay(x.dl)?' · Frist '+lpDate(x.dl):''}</li>`);
  const study=[...d.subjects].map(([p,n])=>`<li>${esc(p.title)} · ${n} Min. Lernen</li>`);
  const recorded=d.work-d.entries.reduce((s,e)=>s+e.n,0);
  if (recorded>0) tasks.push(`<li>Bereits erfasst · ${recorded} Min.</li>`);
  return `<section class="lp-shared"><div class="lp-line"><b>${d.k===today()?'Heute':lpDate(d.k)}</b><small>${d.rest?'Lernfrei · ':''}${d.limit} Min. Zeitbudget</small></div>
    ${lpMeter(d)}${tasks.length||study.length?`<ul>${tasks.join('')}${study.join('')}</ul>`:''}</section>`;
}
function lpOverview(k=today()) {
  const m=lpCurrentBalance();
  if (!m) return lpBudgetForm();
  const start=m.byDay.get(k)?.index||0, days=m.days.slice(start,start+7);
  const problems=m.issues.map(({x,left,late,after})=>`<li>${esc(x.title)}${late?' · überfällig':after?' · nach der Frist geplant':''}${left?' · '+left+' Min. fehlen':''}</li>`);
  const unplaced=m.missing.map(({p,u,a,minutes})=>`<li>${esc(lpTitle(p,u,a))} (${minutes} Min.)</li>`);
  const excess=m.over.map(d=>`<li>${lpDate(d.k)} · ${d.work+d.study-d.limit} Min. über dem Budget</li>`);
  lpDialog(lpScope(m),'Zeitaufteilung',`<p>PlayDo plant zuerst Zeit für deine Aufgaben ein. Klausuren mit früherem Termin haben bei den verbleibenden Lerntagen Vorrang, am selben Tag die mit mehr ECTS.</p>
    <small>Trage Arbeit und Privates unter „Heute“ mit Dauer und Frist ein. Klausurtage bleiben bei der automatischen Lernplanung frei. Vorgemerkte Zeiten sind Vorschläge. Deine Originalaufgaben bleiben unverändert.</small>
    ${lpBtn('budget','Zeitbudget ändern','btn')}
    ${lpFairView()}
    ${lpGapHint(m)}
    ${lpWarnings(m)?`<details class="lp-box"><summary>${lpWarnings(m)}</summary><ul>${problems.join('')}${excess.join('')}${unplaced.join('')}</ul></details>`:''}
    <div class="lp-line">${lpBtn('overview','‹ Zurück','btn',start?`data-k="${m.days[Math.max(0,start-7)].k}"`:'disabled')}
      <b>${lpDate(days[0].k)}</b>${lpBtn('overview','Weiter ›','btn',m.days[start+7]?`data-k="${m.days[start+7].k}"`:'disabled')}</div>
    ${days.map(lpDayDetail).join('')}`);
}
function lpBudgetInput() {
  const b={};
  for (const key of Object.keys(lpDefaults)) {
    const field=g$('lp-b-'+key);
    if (!field.validity.valid) return null;
    b[key]=Number(field.value);
  }
  b.week=[];
  for (let i=0;i<7;i++) {
    const field=g$('lp-b-day'+i), n=field.value===''?null:Number(field.value);
    if (!field.validity.valid || (n && n<5)) return null;
    b.week.push(n);
  }
  return b;
}
function lpBudgetForm() {
  const b=lpBudget();
  const field=(key,label)=>`<label>${label}<input type="number" inputmode="numeric" id="lp-b-${key}" min="5" max="${key==='limit'?1440:600}" required value="${b[key]}"></label>`;
  lpDialog('Alle Lernpläne','Zeitbudget',`<p>Wie viel Zeit hast du pro Tag für Arbeit, private Aufgaben und Lernen zusammen?</p>
    ${field('limit','Minuten pro Tag')}
    <fieldset class="lp-week"><legend>Abweichende Wochentage <small>optional</small></legend>
      ${lpDayNames.map((name,i)=>`<label>${name.slice(0,2)}<input type="number" inputmode="numeric" id="lp-b-day${i}" aria-label="${name} in Minuten" min="0" max="1440" value="${b.week[i]??''}" placeholder="${b.limit}"></label>`).join('')}</fieldset>
    <small>Leer gilt die Zeit von oben. Mit 0 bleibt der Tag lernfrei, deine übrigen Aufgaben behalten ihren Platz.</small>
    <small>Dein Tagesziel für produktive Zeit ersetzt diesen Wert am jeweiligen Tag. Termine und Arbeitsfenster begrenzen die verfügbare Zeit zusätzlich.</small>
    <h3>Standarddauer in Minuten</h3>
    <small>Eigene Zeiten für Vorlesungen, Tutorien und Selbsttests im jeweiligen Lernplan haben Vorrang. Bei mehreren Klausuren mit ECTS passt PlayDo die Dauer an.</small>
    <div class="lp-pair">${field('lecture','Vorlesung') }${field('tutorial','Tutorium')}</div><div class="lp-pair">${field('test','Kurzer Selbsttest')}${field('mock','Probeklausur')}</div>
    <small>Für Aufgaben ohne Dauer rechnet PlayDo mit ${+S.set.unit||20} Min. Verschobene Lerntage und Zusatzübungen bleiben fest.</small>
    <div id="lp-budget-preview" class="lp-panel" aria-live="polite"></div>
    ${lpBtn('budget-save','Für alle Pläne speichern','btn pri')}`);
  const preview=g$('lp-budget-preview'),cache=new Map();
  function update() {
    const next=lpBudgetInput(), m=next&&lpCompute(lpPlans(),next,cache);
    document.querySelector('#dlg [data-act="lp-budget-save"]').disabled=!next;
    for (let i=0;i<7;i++) g$('lp-b-day'+i).placeholder=g$('lp-b-limit').value;
    preview.innerHTML=!next?'Gib ganze Minuten ein, mindestens 5 pro Feld oder 0 für einen lernfreien Tag.':!m?'Gilt ab deinem ersten Lernplan.':
      `<b>${lpScope(m)}</b>${lpWarnings(m)||'Alle offenen Lernaufgaben passen in dein Zeitbudget.'}<small>Heute</small>${lpMeter(m.days[0])}`;
  }
  preview.closest('.lp-modal').addEventListener('input',update);
  update();
}
// Nur die Vorschau des Entwurfs verändern. Andere Fächer werden erst beim
// Speichern zusammen mit dem neuen Plan neu verteilt.
function lpProject(p,source,cache) {
  if (p.units===source?.units) return '';
  const sequence=source?lpPlans().map(plan=>plan===source?p:plan):[...lpPlans(),p];
  const m=lpCompute(sequence,lpBudget(),cache);
  if (!m) return '';
  const mine=new Set(lpRows(p).map(r=>r.a));
  let moves=0;
  for (const [a,k] of m.assignments) {
    if (mine.has(a)) { if (!a.anchor && a.day && a.day!==k) a.anchor=a.day; a.day=k; }
    else if (a.day!==k) moves++;
  }
  return `<small>${lpScope(m)} · ${lpBudget().limit} Min. Standardbudget pro Tag</small>
    ${moves?`<small>${moves} ${moves===1?'Lernaufgabe eines anderen Plans wird':'Lernaufgaben anderer Pläne werden'} neu verteilt.</small>`:''}${lpWarnings(m)}${m.missing.length?'<small>Nach dem Speichern zeigt dir PlayDo Wege, wie alles Platz findet.</small>':''}`;
}
