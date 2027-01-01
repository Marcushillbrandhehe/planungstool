// Die Vorschau arbeitet nur mit dem Formular. Erst „Speichern“ schreibt in den Tag.
function barSheet(title,content,submit) {
  const box=document.createElement('dialog');
  box.id='day-sheet';
  box.setAttribute('aria-labelledby','bar-heading');
  box.innerHTML='<form><header>'+barToni()+'<div><span class="kick">Dein Tag mit Toni</span><h2 id="bar-heading" tabindex="-1" autofocus>'+title+'</h2></div></header>'+
    content+'<p class="bar-error" role="alert"></p><footer><button type="button" class="btn" data-cancel>Abbrechen</button><button type="submit" class="btn pri">'+submit+'</button></footer></form>';
  document.body.appendChild(box);
  box.querySelector('[data-cancel]').onclick=()=>box.close();
  box.addEventListener('close',()=>box.remove(),{once:true});
  box.showModal();
  return box;
}
function barDialog() {
  const k=today(), goal=barGoal(), prev=barGoal(addD(k,-1)), open=dkOpen(k);
  const preferred=(goal && !goal.x.done && goal.x) || (prev?.g.next && !prev.x.done && prev.x) || open[0];
  const options=open.map(x=>'<option value="'+esc(x.id)+'"'+(preferred===x?' selected':'')+'>'+esc(x.title)+'</option>').join('');
  const box=barSheet('Was möchtest du heute schaffen?',
    '<label'+(open.length?'':' hidden')+'>Aufgabe<select name="task">'+options+'<option value="">+ Neue Aufgabe</option></select></label>'+
    '<label><span id="bar-outcome">Ergebnis für heute</span><input name="goal" maxlength="160" placeholder="Der erste Absatz steht"></label>'+
    '<label>Erster Schritt <small>optional</small><input name="first" maxlength="200" placeholder="Forschungsfrage notieren"></label>'+
    '<label>Wann oder wo fängst du an? <small>optional</small><input name="trigger" maxlength="180" placeholder="Wenn ich in der Bibliothek bin"></label>'+
    '<div class="bar-fields"><label>Dauer in Min.<input type="number" inputmode="numeric" name="minutes" min="5" max="600" required></label>'+
    '<label>Frühestens ab<input type="time" name="earliest"></label>'+
    '<label>Wegzeit in Min.<input type="number" inputmode="numeric" name="pad" min="0" max="120" required></label></div>'+
    '<small id="bar-guidance"></small><fieldset id="bar-choices"></fieldset>'+
    '<label id="bar-resume" hidden>Wie geht es im zweiten Teil weiter? <small>optional</small><input name="resume" maxlength="180" placeholder="Begründen, warum die Frage wichtig ist"></label>'+
    (goal?'<button type="button" class="link" data-clear>Ziel lösen und Aufgabe behalten</button>':''),'Speichern');
  const form=box.querySelector('form'), f=form.elements, err=box.querySelector('.bar-error');
  let task=null, initial='', chosen, spent=0;
  const pick = () => open.find(t=>t.id===f.task.value);
  const timing = () => [f.minutes.value,f.earliest.value,f.pad.value].join('|');
  const slotKey = slots => slots.map(p=>[p.w.i,p.a,p.z].join('-')).join('_');
  const updateResume = () => {
    const n=f.slot.value==='keep' ? barBooking(task,k)?.parts.length : chosen.get(f.slot.value)?.length;
    g$('bar-resume').hidden=n!==2;
  };
  function preview() {
    chosen=new Map();
    const m=+f.minutes.value, pad=+f.pad.value;
    const free=barGaps(task,pad,f.earliest.value?rel(tMin(f.earliest.value)):0);
    const valid=f.minutes.validity.valid && f.pad.validity.valid && f.earliest.validity.valid;
    const suggestions=valid?barChoices(free,m):[];
    const status=task && barStatus(task,dayPlan(k));
    const keep=task && task.win!=null && initial===timing() && !status.clash && !status.missed && status.next;
    const lines=[];
    function option(id,label,sub,select) {
      lines.push('<label class="bar-choice"><input type="radio" name="slot" value="'+id+'" required'+(select?' checked':'')+'><span><b>'+esc(label)+'</b><small>'+esc(sub)+'</small></span></label>');
    }
    if (keep) option('keep','Zeit beibehalten',status.parts.map(v=>barRange(...v)).join(' und '),true);
    for (const slots of suggestions.slice(0,6)) {
      if (keep && slots.length===status.parts.length && slots.every((s,i)=>s.a===status.parts[i][0] && s.z===status.parts[i][1])) continue;
      const key=slotKey(slots);
      chosen.set(key,slots);
      const label=slots.length===2 ? 'Aufteilen · '+slots.map(v=>dur(v.z-v.a)).join(' + ') : 'Am Stück · '+barRange(slots[0].a,slots[0].z);
      const text=slots.length===2 ? slots.map(v=>barRange(v.a,v.z)).join(' und ') : slots[0].w.flex ? 'Flexible Zeit' : 'Arbeitsfenster '+(slots[0].w.i+1);
      option(key,label,text,false);
    }
    option('open','Heute offenlassen',task?.win!=null?'Die Aufgabe bleibt ohne Zeit in deiner Liste.':'Du kannst später eine Zeit wählen.',!keep && (S.set.unplanned || !suggestions.length));
    let note='';
    if (S.set.unplanned) note='Ohne Arbeitsfenster kannst du jederzeit außerhalb von Terminen starten.';
    else if (!valid) note='Prüfe Dauer und Wegzeit.';
    else if (!suggestions.length && !fixedBlocks()) note='Kein passender Vorschlag vor der Schlafenszeit. Im Raster kannst du selbst eine Uhrzeit eintragen.';
    else if (!suggestions.length) note='Dafür ist heute kein passender Zeitraum frei. Du kannst die Dauer ändern.';
    else if (free[0].z-free[0].a<m) note='Von '+barTime(free[0].a)+' bis '+barTime(free[0].z)+' bleiben '+dur(free[0].z-free[0].a)+'. Was passt für dich?';
    else note='Wähle die Zeit, die zu dir passt.';
    if (status?.clash) note='Der bisherige Zeitraum ist belegt. '+note;
    const fieldset=g$('bar-choices');
    fieldset.innerHTML='<legend>'+esc(note)+'</legend>'+lines.join('');
    updateResume();
  }
  function loadTask() {
    task=pick();
    const b=task && barBooking(task,k), active=goal && goal.x===task, again=prev && prev.x===task;
    const old=task && stOpen(task);
    spent=task ? Math.round(dayMins(k)[task.id] || 0) : 0;
    f.goal.value=active?goal.g.title:task?.title || '';
    f.goal.required=!task;
    g$('bar-outcome').textContent=task?'Ergebnis für heute':'Neue Aufgabe und Ziel für heute';
    f.first.value=again && !active && prev.g.next || (old?.f?old.t:'');
    f.trigger.value=task?.when || '';
    f.resume.value=b?.resume || '';
    const minutes=portionDuration(task) || +S.set.unit || 20;
    f.minutes.readOnly=!!task?.portions;
    f.minutes.value=Math.max(5,minutes-spent);
    f.earliest.value='';
    f.pad.value=b?.pad || 0;

    const estimates=barCompare(task);
    g$('bar-guidance').textContent=[estimates,spent?'Heute bereits '+dur(spent)+' gemessen. Trage die verbleibende Dauer ein.':'','Die Wegzeit gilt nach jedem Termin.'].filter(Boolean).join(' ');
    initial=timing(); err.textContent=''; preview();
  }
  form.addEventListener('input',e=>{
    if (['minutes','earliest','pad'].includes(e.target.name)) preview();
  });
  form.addEventListener('change',e=>{
    if (e.target.name==='task') loadTask();
    if (e.target.name==='slot') updateResume();
  });
  function finish(msg) {
    box.close(); save(); render(); toast(msg);
    g$('dstrip').scrollIntoView({block:'nearest',behavior:rm()});
  }
  const clear=box.querySelector('[data-clear]');
  if (clear) clear.onclick=()=>{ if (today()!==k) return box.close(); delete day().goal; finish('Die Aufgabe bleibt in deinem Plan.'); };
  form.onsubmit=e=>{
    e.preventDefault();
    if (k!==today() || S.timer || task && (!dkOpen(k).includes(task) || task!==pick())) {
      err.textContent='Dein Tag hat sich geändert. Öffne die Planung bitte erneut.'; return;
    }
    const choice=f.slot.value, title=f.goal.value.trim() || task?.title, m=+f.minutes.value;
    if (!title) { err.textContent='Gib deiner Aufgabe einen Namen.'; f.goal.focus(); return; }
    const pad=+f.pad.value;
    // Auch nach Minutenwechsel, Kalenderimport oder neuer Pause nie ungeprüft speichern.
    const options=barChoices(barGaps(task,pad,f.earliest.value?rel(tMin(f.earliest.value)):0),m);
    const slots=options.find(parts=>slotKey(parts)===choice);
    const status=task && barStatus(task,dayPlan(k));
    const invalid = choice==='keep' ? !status?.next || status.clash || timing()!==initial : choice!=='open' && !slots;
    if (invalid) {
      preview(); err.textContent='Die Zeit hat sich geändert. Wähle bitte neu.'; return;
    }
    const x=task || planTask({title,plan:k,dur:m});
    const key=planKey(x);
    if (f.first.value.trim() || stOpen(x)?.f) planSet(x,f.trigger.value,f.first.value);
    else x.when=f.trigger.value.trim();
    const d=day(), prior=d.goal?.id===x.id ? d.goal : {};
    d.goal={...prior,id:x.id,title};
    if (choice==='keep') {
      const current=barBooking(x,k);
      if (current?.parts.length===2) current.resume=f.resume.value.trim();
    } else {
      if (!x.portions) x.dur=Math.min(600,spent+m);
      d.bookings=(d.bookings||[]).filter(b=>b.id!==x.id);
      if (slots) {
        const parts=slots.map(p=>({w:p.w.i,at:atStd(barTime(p.a),p.w),m:p.z-p.a}));
        x.win=parts[0].w; x.at=parts[0].at;
        d.bookings.push({id:x.id,dur:portionDuration(x),pad,parts,measured:spent,resume:parts.length>1?f.resume.value.trim():''});
      } else { delete x.win; delete x.at; }
    }
    planNew(x,key);
    ui.barUntil=0;
    finish(slots?.length===2?'Auf zwei Zeiten verteilt. Es bleibt eine Aufgabe.':'Dein Ziel für heute ist gespeichert.');
  };
  loadTask();
}
function barReview() {
  const k=today(), goal=barGoal();
  if (!goal) return;
  const {g,x}=goal;
  const box=barSheet('Was hast du heute geschafft?',
    '<strong>'+esc(g.title)+'</strong><fieldset><legend>Mein Ergebnis</legend>'+
    [['done','Geschafft'],['some','Teilweise geschafft'],['open','Noch offen']].map(([value,label])=>
      '<label class="bar-choice"><input type="radio" name="state" required value="'+value+'"'+(g.review===value?' checked':'')+'>'+label+'</label>').join('')+
    '</fieldset><label>Wie möchtest du weitermachen? <small>optional</small><input maxlength="180" name="nextStep" value="'+esc(g.next)+'" placeholder="Als Nächstes …"></label>'+
    '<small>Die Bilanz gehört zu deinem Tagesziel. Deine Aufgabe hakst du wie gewohnt in der Liste ab.</small>','Bilanz speichern');
  const form=box.querySelector('form');
  form.onsubmit=e=>{
    e.preventDefault();
    if (k!==today() || barGoal()?.x!==x) return box.close();
    g.review=form.elements.state.value; g.next=form.elements.nextStep.value.trim();
    box.close(); save(); render(); toast('Deine Tagesbilanz ist gespeichert.');
  };
}
