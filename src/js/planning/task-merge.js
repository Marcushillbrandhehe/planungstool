// „Zeit wählen“: Eine offene Dublette dem bestehenden Kalenderblock zuordnen.
// Name, Startzeit, Dauer und alle Buchungen des Ziels bleiben maßgeblich.
function mergeTargets(source,k) {
  const targets=new Map();
  for (const [a,z,it] of gridParts(dayPlan(k))) {
    const x=it.x;
    if (x===source || x.id===source.id || x.done || x.win==null) continue;
    if (source.study && (x.study || x.portions) || source.rep && (x.rep || x.portions)) continue;
    if (!targets.has(x)) targets.set(x,[]);
    targets.get(x).push(gridRange(a,z));
  }
  return [...targets].map(([x,times])=>({x,time:times.join(' und ')}));
}
function mergedTask(source,target) {
  const task=structuredClone(target);
  for (const key of ['proj','dl','when','why','rw','rep','study']) {
    if (!task[key] && source[key]) task[key]=structuredClone(source[key]);
  }
  if (source.ppLog?.length) task.ppLog=[...source.ppLog,...(task.ppLog||[])].sort((a,b)=>a.d.localeCompare(b.d));
  for (const key of ['pp','sp','sb','paid','unitPaid']) {
    if (source[key]>0) task[key]=(+task[key]||0)+Number(source[key]);
  }
  if (task.paid && task.unitPaid) {
    task.paid=Math.max(0,task.paid)+task.unitPaid;
    delete task.unitPaid;
  }
  if (task.sp) task.sp=Math.min(STPMAX,task.sp);
  const key=s=>s.t.trim().toLowerCase();
  task.steps??=[];
  for (const s of source.steps||[]) {
    const existing=task.steps.find(t=>key(s)===key(t));
    if (existing) {
      if (s.done) existing.done=true;
      if (s.p) existing.p=1;
    } else {
      const copy={...s};
      if (task.then) delete copy.f;
      if (task.steps.some(t=>t.id===copy.id)) copy.id=uid();
      task.steps.push(copy);
    }
  }
  if (!task.then && source.then) {
    task.then=source.then;
    thenSync(task);
  }
  return task;
}

function mergePlannedTask(source,target,k) {
  if (S.timer || source.done || source.win!=null || source.portions || !dkOpen(k).includes(source)
      || !mergeTargets(source,k).some(t=>t.x===target)) return null;
  const task=mergedTask(source,target);
  const state=S, index=S.tasks.indexOf(source), changes=[];
  // Die Minuten selbst bleiben im Arbeitstagebuch. Nur die Zuordnung wechselt.
  function redirect(obj,field,value) {
    changes.push([obj,field,obj[field]]);
    obj[field]=value;
  }
  for (const d of Object.values(S.days)) {
    for (const u of d.units||[]) if (u.id===source.id) redirect(u,'id',task.id);
    if (d.goal?.id===source.id) {
      redirect(d.goal,'id',task.id);
      if (d.goal.title===source.title) redirect(d.goal,'title',task.title);
    }
  }
  for (const x of S.tasks) if (x.rep?.next===source.id) redirect(x.rep,'next',task.id);
  if (S.brk?.id===source.id) redirect(S.brk,'id',task.id);
  S.tasks[S.tasks.indexOf(target)]=task;
  S.tasks.splice(index,1);
  const snapshot=JSON.stringify(task);
  return ()=>{
    if (S!==state || S.timer || !S.tasks.includes(task) || S.tasks.some(x=>x.id===source.id)
        || JSON.stringify(task)!==snapshot) return false;
    S.tasks[S.tasks.indexOf(task)]=target;
    S.tasks.splice(index,0,source);
    for (const [obj,field,value] of changes) obj[field]=value;
    return true;
  };
}

function deleteTask(x) {
  const state=S, index=S.tasks.indexOf(x);
  if (index<0) return;
  // Auch nach dem Löschen bleiben Name und Minuten im Arbeitstagebuch lesbar.
  const units=Object.values(S.days).flatMap(d=>(d.units||[]).filter(u=>u.id===x.id).map(u=>[u,u.t]));
  for (const [u] of units) u.t=String(x.title).slice(0,80);
  S.tasks.splice(index,1); save(); render();
  toast(x.rep && !x.done?'Aufgabe gelöscht. Damit endet auch die Wiederholung.':'Aufgabe gelöscht.', 'Rückgängig',()=>{
    if (state!==S || S.tasks.some(t=>t.id===x.id)) return;
    for (const [u,title] of units) { if (title===undefined) delete u.t; else u.t=title; }
    S.tasks.splice(index,0,x); save(); render();
  });
}

function gridManageTask(box,source,k,fresh) {
  const panel=box.querySelector('.dg-manage'), form=box.querySelector('form');
  const targets=mergeTargets(source,k);
  panel.innerHTML=`<strong>${esc(source.title)}</strong><div class="dg-manage-actions">
    ${targets.length?'<button type="button" class="link" data-merge>Zusammenführen</button>':''}
    <button type="button" class="link" data-delete>Aufgabe löschen</button></div>
    <div data-confirm hidden></div>`;
  const detail=panel.querySelector('[data-confirm]'), actions=panel.querySelector('.dg-manage-actions');
  const title=box.querySelector('h2'), back=box.querySelector('[data-cancel]'), submit=box.querySelector('[type=submit]');
  const originalTitle=title.textContent, originalSubmit=submit.textContent;
  let mode='';
  function choose(action) {
    mode=action;
    const merge=action==='merge';
    form.classList.toggle('dg-managing',!!action);
    form.noValidate=!!action;
    title.textContent=!action?originalTitle:merge?'Aufgaben zusammenführen':'Aufgabe löschen?';
    back.textContent=action?'Zurück':'Abbrechen';
    submit.textContent=!action?originalSubmit:merge?'Zusammenführen':'Löschen';
    submit.classList.toggle('dg-delete',action==='delete');
    actions.hidden=!!action;
    detail.hidden=!action;
    detail.innerHTML=!action?'':merge?`<label>Mit welcher Aufgabe am selben Tag?
      <select name="targetTask"><option value="">Geplante Aufgabe wählen</option>
      ${targets.map(({x,time},i)=>`<option value="${i}">${esc(x.title)} · ${time}</option>`).join('')}</select></label>
      <small>Die geplante Aufgabe behält ihren Namen, ihre Uhrzeit und ihre Dauer. Erfasste Minuten und Schritte werden übernommen. Für die Aufgabe gibt es einmal Taler.</small>`:
      `<small>Der Eintrag wird aus deinem Plan entfernt. Erfasste Minuten bleiben im Arbeitstagebuch.${source.rep?' Die Wiederholung endet.':''}${source.study?' Die Lerneinheit bleibt im Lernplan.':''}</small>`;
    submit.disabled=merge;
    if (merge) form.elements.targetTask.onchange=()=>{submit.disabled=form.elements.targetTask.value==='';};
    box.scrollTop=0;
    (merge?form.elements.targetTask:action?back:actions.querySelector('button')).focus({preventScroll:true});
  }
  panel.querySelector('[data-merge]')?.addEventListener('click',()=>choose('merge'));
  panel.querySelector('[data-delete]').onclick=()=>choose('delete');
  back.onclick=()=>mode?choose(''):box.close();
  form.addEventListener('submit',event=>{
    if (!mode) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!fresh() || source.win!=null) return box.close();
    if (mode==='delete') {box.close(); deleteTask(source); return;}
    const choice=targets[form.elements.targetTask.value];
    const restore=choice && mergePlannedTask(source,choice.x,k);
    if (!restore) {
      box.querySelector('.bar-error').textContent='Wähle eine noch eingeplante Aufgabe.';
      return;
    }
    box.close(); save(); render();
    toast('Mit „'+choice.x.title+'“ zusammengeführt.', 'Rückgängig',()=>{
      if (restore()) {save(); render();}
      else queueMicrotask(()=>toast('Die Aufgabe hat sich inzwischen geändert.'));
    });
  },true);
}
