// Eine Aufgabe mit einem Gesamtaufwand, einer Frist und einer Belohnung.
// x.plan und ggf. x.win/x.at gelten für den nächsten offenen Tagesanteil.
function portionMinutes(value) {
  const match=String(value).trim().match(/^(\d{1,7})(?:([.,:])(\d{1,2}))?$/);
  if (!match) return 0;
  if (match[2]===':') return +match[3]<60 ? +match[1]*60 + +match[3] : 0;
  return Math.round(Number(String(value).trim().replace(',','.'))*60);
}
const portionHours=m=>m%15===0?String(m/60).replace('.',','):Math.floor(m/60)+':'+pad(m%60);
const portionNext=x=>x?.portions?.find(r=>!r.finished);
const portionDuration=x=>portionNext(x)?.m || x?.dur;
const portionSum=rows=>rows.reduce((s,r)=>s+r.m,0);
function portionError(rows,total,dl,base) {
  if (!okDay(dl)) return 'Wähle die Frist für die gesamte Aufgabe.';
  if (dl<base) return 'Die Frist liegt in der Vergangenheit.';
  if (!total) return 'Gib den Gesamtaufwand in Stunden an.';
  if (!rows.length) return 'Füge mindestens einen Arbeitstag hinzu.';
  const seen=new Set();
  for (const r of rows) {
    if (!okDay(r.d)) return 'Wähle für jeden Anteil einen Tag.';
    if (!r.finished && r.d<base) return 'Verschiebe noch offene Anteile auf heute oder später.';
    if (r.d>dl) return 'Alle Arbeitstage müssen spätestens am Abgabetag liegen.';
    if (seen.has(r.d)) return 'Wähle jeden Tag nur einmal. Fasse die Stunden eines Tages zusammen.';
    seen.add(r.d);
    if (!Number.isInteger(r.m) || r.m<5 || r.m>1440) return 'Plane zwischen 5 Minuten und 24 Stunden pro Tag.';
  }
  if (!rows.some(r=>!r.finished)) return 'Lass mindestens einen offenen Anteil stehen oder schließe die Aufgabe ab.';
  const diff=total-portionSum(rows);
  return diff>0?'Noch '+dur(diff)+' zu verteilen.':diff<0?dur(-diff)+' zu viel verteilt.':'';
}
function normalizePortions(x) {
  if (!Array.isArray(x.portions)) {delete x.portions;return;}
  const rows=x.portions.filter(r=>r && okDay(r.d) && Number.isInteger(r.m) && r.m>=5 && r.m<=1440)
    .map(r=>({d:r.d,m:r.m,finished:okDay(r.finished)?r.finished:''})).sort((a,b)=>a.d.localeCompare(b.d));
  if (!rows.length || !okDay(x.dl) || rows.at(-1).d>x.dl || new Set(rows.map(r=>r.d)).size!==rows.length || x.rep) { delete x.portions; return; }
  if (!rows.some(r=>!r.finished)) rows.at(-1).finished='';
  x.portions=rows;
  x.dur=portionSum(rows);
  if (!x.done) x.plan=portionNext(x).d;
}
function portionSpread(rows,total) {
  const remaining=total-portionSum(rows.filter(r=>r.finished));
  const open=rows.filter(r=>!r.finished);
  if (!open.length || remaining<5*open.length || remaining>1440*open.length) return false;
  const m=Math.floor(remaining/open.length);
  open.forEach((r,i)=>{r.m=m+(i<remaining%open.length?1:0);});
  return true;
}
function portionClearBooking(x) {
  delete x.win; delete x.at;
  for (const [k,d] of Object.entries(S.days)) if (k>=today() && d.bookings) d.bookings=d.bookings.filter(b=>b.id!==x.id);
}
function portionPull(x) {
  if (!x.portions) return true;
  if (x.portions.some(r=>r.d===today())) {
    toast('Für heute ist schon ein Anteil eingetragen. Ändere die Aufteilung, um weitere Zeiten zu planen.');
    return false;
  }
  portionClearBooking(x);
  portionNext(x).d=today();
  return true;
}
function portionCommit(x,rows,title,dl) {
  const first=portionNext(x);
  rows.sort((a,b)=>a.d.localeCompare(b.d));
  const next=rows.find(r=>!r.finished);
  if (x.plan!==next.d || (first?.m||x.dur)!==next.m) portionClearBooking(x);
  x.title=title; x.dl=dl; x.dur=portionSum(rows); x.portions=rows; x.plan=next.d;
}
function portionProgress(x) {
  if (!x.portions || x.done) return '';
  const count=x.portions.filter(r=>r.finished).length;
  return `<button type="button" class="pt-progress" data-act="pt-edit" data-id="${esc(x.id)}"><span>${count} von ${x.portions.length} Tagen erledigt · ${dur(x.dur)} gesamt</span><strong>Aufteilung ändern ›</strong></button>`;
}
// Der Tag, an dem eine auf mehrere Tage verteilte Aufgabe endet. Früher fertig heißt früher am Ziel.
const portionEnd=x=>x.portions?.length>1 ? x.done ? x.doneAt||'' : x.portions.at(-1).d : '';
function portionDay(k) {
  const items=[];
  for (const x of S.tasks) {
    if (!x.portions || !okDay(x.dl)) continue;
    const r=x.portions.find(row=>row.d===k) || (x.done && portionEnd(x)===k && x.portions.at(-1));
    if (!r || (x.done && !r.finished && x.doneAt!==k)) continue;
    const done=r.finished||x.done;
    items.push(`<div class="pt-day${portionEnd(x)===k?' pt-end':''}">${portionEnd(x)===k?calFinishIcon():''}<div><strong>${esc(x.title)}</strong><small>${dur(r.m)} von ${dur(x.dur)} · Frist ${dLabel(x.dl)}${portionEnd(x)===k?' · '+(x.done?'Ziel erreicht':'letzter Teil'):done?' · erledigt':''}</small></div>
      ${x.done?'':`<button type="button" class="link" data-act="pt-edit" data-id="${esc(x.id)}">Aufteilung</button>`}</div>`);
  }
  return items.join('');
}
// Abgehakte Tagesanteile zählen zur produktiven Zeit des Tages, an dem sie geschafft wurden (S.days[k].shares).
// m: Minuten, die der Timer noch nicht erfasst hat. d: geplanter Tag des Anteils. t: Timer-Minuten der Aufgabe beim Abhaken,
// damit sie beim nächsten Anteil nicht noch einmal abgezogen werden. n: Name, falls die Aufgabe später gelöscht wird.
function shareNormalize(d) {
  if (d.shares===undefined) return;
  const valid=n=>Number.isInteger(n) && n>=0;
  const rows=(Array.isArray(d.shares)?d.shares:[]).filter(s=>s && typeof s.id==='string' && okDay(s.d) && valid(s.m) && s.m<=1440)
    .map(s=>({id:s.id,d:s.d,m:s.m,t:valid(s.t)?s.t:0,n:String(s.n||'').slice(0,80)}));
  if (rows.length) d.shares=rows; else delete d.shares;
}
function shareAdd(days,x,r,k) {
  const d=days[k];
  let measured=0, used=0;
  for (const [day,v] of Object.entries(days)) {
    if (day<=k) for (const u of v.units||[]) if (u.id===x.id) measured+=u.min||0;
    for (const s of v.shares||[]) if (s.id===x.id) {
      if (s.d===r.d) return;
      used=Math.max(used,s.t);
    }
  }
  (d.shares??=[]).push({id:x.id,d:r.d,m:Math.max(0,Math.round(r.m-Math.max(0,measured-used))),t:Math.max(used,Math.min(used+r.m,Math.round(measured))),n:String(x.title||'').slice(0,80)});
}
// Anteile, die vor dieser Funktion abgehakt wurden, der Reihe nach nachtragen
function shareRestore(o) {
  for (const x of o.tasks||[]) {
    if (!x?.portions) continue;
    const rows=x.portions.filter(r=>r.finished).map(r=>[r,r.finished]);
    if (x.done && okDay(x.doneAt) && portionNext(x)) rows.push([portionNext(x),x.doneAt]);
    rows.sort((a,b)=>a[1].localeCompare(b[1]));
    for (const [r,k] of rows) if (o.days?.[k]) shareAdd(o.days,x,r,k);
  }
}
// Gibt zurück, ob der Anteil das Tagesziel voll gemacht hat
function shareFinish(x,r) {
  const d=day(), before=prodReached(d);
  shareAdd(S.days,x,r,today());
  if (before || !prodReached(d)) return false;
  d.gz=hm(nowMin()); delete d.fw;
  return true;
}
// Nach „Rückgängig“ oder „Wieder öffnen“: Zeit von Anteilen, die wieder offen sind, zurücknehmen
function shareReopen(x) {
  const open=new Set((x.portions||[]).filter(r=>!r.finished).map(r=>r.d));
  for (const d of Object.values(S.days)) if (d.shares) {
    d.shares=d.shares.filter(s=>s.id!==x.id || !open.has(s.d));
    if (!d.shares.length) delete d.shares;
  }
}
// Eine lange Einheit kann mehrere Tagesanteile abdecken. Den letzten
// übernimmt taskDone wie beim manuellen Abschluss der gesamten Aufgabe.
function portionAdvanceTimed(x,worked) {
  let target=portionSum(x.portions.filter(r=>r.finished)), changed=false;
  for (const r of x.portions) {
    if (r.finished) continue;
    target+=r.m;
    if (target>=x.dur || target>worked) break;
    r.finished=today();
    shareFinish(x,r);
    changed=true;
  }
  if (changed) {
    portionClearBooking(x);
    x.plan=portionNext(x).d;
  }
  return changed;
}
function portionFinish(x) {
  const r=portionNext(x);
  if (!r || x.portions.filter(p=>!p.finished).length<2) return taskDone(x);
  const box=barSheet('Was ist geschafft?',`<div class="pt-summary"><strong>${esc(x.title)}</strong>
    <p>${dLabel(r.d)} · ${dur(r.m)} von ${dur(x.dur)}</p></div>
    <button type="button" class="link" data-entire>Gesamte Aufgabe abschließen</button>`,'Tagesanteil erledigt');
  const valid=()=>S.tasks.includes(x)&&!x.done&&portionNext(x)===r;
  box.querySelector('[data-entire]').onclick=()=>{box.close();if(valid()) taskDone(x);};
  box.querySelector('form').onsubmit=e=>{
    e.preventDefault(); box.close();
    if (!valid()) return;
    if (S.timer?.id===x.id) {
      endUnit();
      if (!valid()) return;
    }
    r.finished=today();
    const hit=shareFinish(x,r);
    portionClearBooking(x);
    x.plan=portionNext(x).d;
    save();render();
    toast('Tagesanteil geschafft.'+(hit?' Dein Tagesziel ist erreicht.':'')+' Weiter am '+dLabel(x.plan),'Rückgängig',()=>{
      if (!S.tasks.includes(x) || !x.portions.includes(r) || x.done || S.timer?.id===x.id) return;
      r.finished=''; x.plan=r.d; shareReopen(x); portionClearBooking(x); save(); render();
    });
  };
}

// Das kleine Formular und der ausführliche Dialog benutzen denselben Entwurf.
// Beim Abbrechen bleibt das ursprüngliche Formular samt Eingaben erhalten.
function portionEditor(opts={}) {
  const {x,host}=opts, base=today(), state=S, start=opts.start||base;
  if (x && (x.done || x.rep || x.id===S.timer?.id)) return;
  const total=x?.dur||opts.minutes||0;
  const firstDay=x?.plan>base?x.plan:start;
  const due=opts.dl||x?.dl||'';
  const rows=x?.portions?.map(r=>({...r}))||[{d:firstDay,m:0,finished:''}];
  if (!x?.portions && (!due || due>firstDay)) rows.push({d:addD(firstDay,1),m:0,finished:''});
  if (!x?.portions && total) portionSpread(rows,total);
  const title=x?.title||opts.title||'';
  const html=`<label>Aufgabe<input type="text" name="label" maxlength="180" required placeholder="z. B. Projektbericht" value="${esc(title)}"></label>
    <div class="pt-pair"><label>Frist<input type="date" name="due" required min="${base}" value="${esc(due)}"></label>
    <label>Gesamtstunden<input type="text" inputmode="decimal" name="total" required placeholder="z. B. 6" value="${total?portionHours(total):''}"></label></div>
    <div class="pt-summary" aria-live="polite"></div>
    <div class="pt-line"><b>Deine Arbeitstage</b><button type="button" class="link" data-spread>Gleich verteilen</button></div>
    <small>1,5 Stunden entsprechen 1 Std 30 Min. Du kannst auch 1:30 eingeben.</small>
    <div class="pt-rows"></div><button type="button" class="btn pt-add">+ Tag hinzufügen</button>
    <small data-foot>Die Stunden bleiben an diesen Tagen für die Aufgabe reserviert. Deine Lernpläne passen sich an.</small>`;
  const heading=x?.portions?'Aufteilung bearbeiten':'Auf mehrere Tage verteilen';
  const hostForm=host?.querySelector('form');
  const box=host || barSheet(heading,html,'Speichern');
  let form=box.querySelector('form');
  if (hostForm) {
    form=document.createElement('form');
    form.innerHTML=`<header>${barToni()}<div><span class="kick">Dein Tag mit Toni</span><h2 id="bar-heading" tabindex="-1">${heading}</h2></div></header>
      ${html}<p class="bar-error" role="alert"></p><footer><button type="button" class="btn" data-back>Zurück</button><button type="submit" class="btn pri">Speichern</button></footer>`;
    hostForm.replaceWith(form);
    form.querySelector('[data-back]').onclick=()=>{form.replaceWith(hostForm);hostForm.querySelector('[data-parts]')?.focus();};
  }
  form.className='pt-editor';
  const f=form.elements, list=form.querySelector('.pt-rows'), error=form.querySelector('.bar-error');
  const summary=form.querySelector('.pt-summary'), add=form.querySelector('.pt-add');
  const report=msg=>{error.textContent=msg; if(msg) error.scrollIntoView({block:'nearest'});};
  const getTotal=()=>portionMinutes(f.total.value);
  const nextDate=()=>{
    const used=new Set(rows.map(r=>r.d));
    let k=rows.at(-1)?.d||firstDay;
    if (k<base || !okDay(k)) k=base;
    while (used.has(k)) k=addD(k,1);
    if (f.due.value && k>f.due.value) {
      k=base;
      while (used.has(k)) k=addD(k,1);
      if (k>f.due.value) return '';
    }
    return k;
  };
  const limits=new Map();
  function update() {
    report('');
    const target=getTotal(), sum=portionSum(rows), delta=target-sum;
    const hint=!target?'Trage die Gesamtstunden ein.':delta===0?'Vollständig verteilt':delta>0?'Noch '+dur(delta)+' offen':dur(-delta)+' zu viel verteilt';
    summary.innerHTML=`<div class="pt-line"><b>${dur(sum)}${target?' von '+dur(target):''}</b><span>${rows.length===1?'1 Tag':rows.length+' Tage'}</span></div>
      <progress value="${Math.min(sum,target)}" max="${target||1}" aria-label="Verteilte Zeit"></progress>
      <span class="${delta<0&&target?'pt-warn':''}">${hint}</span>`;
    const seen=new Set(), messages=[];
    const existing=lpCurrentBalance();
    for (const [i,r] of rows.entries()) {
      if (r.finished) continue;
      const row=list.children[i], input=row.querySelector('[type=date]');
      input.max=f.due.value;
      let reason='';
      if (r.d && seen.has(r.d)) reason='Tag doppelt gewählt.';
      else if (r.d && f.due.value && r.d>f.due.value) reason='Nach der Frist.';
      else if (r.d && r.d<base) reason='Termin nachholen oder verschieben.';
      else if (r.d && r.m) {
        const d=existing?.byDay.get(r.d), own=d?.entries.filter(e=>e.x===x).reduce((s,e)=>s+e.n,0)||0;
        if (!d && !limits.has(r.d)) {
          const gaps=gridGaps(dayPlan(r.d,x?.id),0,0,r.d,suggestionEnd());
          const other=S.tasks.reduce((s,v)=>s+(v===x || v.done || v.win!=null ? 0 :
            v.portions?.find(p=>p.d===r.d && !p.finished)?.m || (!v.portions && v.plan===r.d ? v.dur||S.set.unit : 0)),0);
          limits.set(r.d,Math.max(0,Math.min(S.days[r.d]?.prod||lpLimit(lpBudget(),r.d),gaps.reduce((s,w)=>s+w.z-w.a,0))-other));
        }
        const left=d?Math.max(0,d.limit-d.work+own):limits.get(r.d);
        if (r.m>left) reason='Über dem Zeitbudget · '+dur(left)+' verfügbar.';
      }
      row.querySelector('small').textContent=reason;
      if (reason) messages.push(reason);
      seen.add(r.d);
    }
    add.disabled=!nextDate();
    form.querySelector('[data-foot]').textContent=messages.length?'Prüfe die markierten Tage. Bei zu wenig Zeit kannst du die Stunden trotzdem bewusst so verteilen.':'Die gewählten Tage haben Vorrang bei der Lernplanung. Es wird keine feste Uhrzeit eingetragen.';
  }
  function draw() {
    list.innerHTML=rows.map((r,i)=>`<div class="pt-row"><label>Tag ${i+1}<input type="date" min="${base}" required value="${r.d}" ${r.finished?'disabled':''}></label>
      <label>Stunden<input type="text" inputmode="decimal" placeholder="0" required value="${r.m?portionHours(r.m):''}" ${r.finished?'disabled':''}></label>
      <button type="button" class="btn ghost" aria-label="Tag ${i+1} entfernen" ${r.finished||rows.length===1?'disabled':''}>${r.finished?'✓':'×'}</button>
      <small class="pt-warn">${r.finished?'Erledigt am '+dLabel(r.finished):''}</small></div>`).join('');
    [...list.children].forEach((el,i)=>{
      const r=rows[i];
      el.querySelector('[type=date]').oninput=e=>{r.d=e.target.value;update();};
      el.querySelector('[type=text]').oninput=e=>{r.m=portionMinutes(e.target.value);update();};
      el.querySelector('button').onclick=()=>{rows.splice(i,1);draw();};
    });
    update();
  }
  f.due.oninput=f.total.oninput=update;
  add.onclick=()=>{
    const d=nextDate();
    if (!d) return;
    rows.push({d,m:Math.min(1440,Math.max(0,getTotal()-portionSum(rows))),finished:''});
    draw();list.lastElementChild.querySelector('[type=date]').focus();
  };
  form.querySelector('[data-spread]').onclick=()=>{
    if (!portionSpread(rows,getTotal())) return report('Prüfe die Gesamtstunden und die Anzahl offener Tage.');
    draw();
  };
  form.onsubmit=e=>{
    e.preventDefault();
    if (S!==state || today()!==base || (x && (!S.tasks.includes(x)||x.done||x.id===S.timer?.id))) return report('Die Aufgabe hat sich geändert. Öffne sie erneut.');
    const name=f.label.value.trim(), dl=f.due.value;
    if (!name) return report('Gib der Aufgabe einen Namen.');
    const bad=portionError(rows,getTotal(),dl,base);
    if (bad) return report(bad);
    const task=x||planTask({title:name,plan:rows.map(r=>r.d).sort()[0],dl,proj:opts.proj,then:opts.then||'',when:opts.when,bor:opts.bor});
    portionCommit(task,rows,name,dl);
    box.close();
    if (!g$('ov').hidden) closeDlg();
    save();render();
    toast('„'+name+'“ · '+dur(task.dur)+' auf '+rows.length+(rows.length===1?' Tag':' Tage')+' verteilt.');
  };
  draw(); box.scrollTop=0; form.querySelector('h2').focus({preventScroll:true});
}
