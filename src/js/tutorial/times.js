// Toni sammelt den Entwurf lokal. Erst beim letzten Schritt ändert sich der Tagesplan.
function timeGuide(resumeTour = false) {
  if (g$('time-guide') || !S.set.unplanned) return;
  if (S.timer) { toast('Beende zuerst deine laufende Einheit.'); return; }
  const state = S, dialog = document.createElement('dialog');
  dialog.id = 'time-guide';
  dialog.setAttribute('aria-labelledby','time-title');
  dialog.setAttribute('aria-describedby','time-prompt');
  const draft = {bed:'', wake:'', offAt:'', wins:[{s:'',e:''}]};
  const titles = ['Schlaffenster','Abschaltfenster','Arbeitsfenster'];
  const mins = value => (tMin(value) - tMin(draft.wake) + 1440) % 1440;
  let step = 0;
  const field = (id,label,value) => '<label>'+label+'<input type="time" name="'+id+'" value="'+esc(value)+'" required></label>';
  function draw() {
    const prompts = [
      'Hallo, ich bin Toni! Wann möchtest du schlafen gehen und wann wieder aufstehen?',
      'Ab wann willst du das Handy weglegen und zur Ruhe kommen? Dein Abschaltfenster endet, wenn du schlafen gehst.',
      'Wann willst du konzentriert arbeiten? Du kannst bis zu fünf Zeiträume eintragen. Pausen dazwischen bleiben frei.'
    ];
    let fields;
    if (step === 0) fields = '<div class="time-pair">'+field('bed','Schlafen ab',draft.bed)+field('wake','Aufstehen um',draft.wake)+'</div>';
    if (step === 1) fields = '<div class="time-pair">'+field('offAt','Abschalten ab',draft.offAt)+'<div>Schlafen ab<strong>'+draft.bed+' Uhr</strong></div></div>';
    if (step === 2) fields = '<p class="time-range">Dein Tag beginnt um '+draft.wake+' Uhr. Um '+draft.offAt+' Uhr schaltest du ab.</p>'+
      draft.wins.map((w,i)=>'<fieldset><legend>Arbeitsfenster '+(i+1)+'</legend><div class="time-pair">'+field('start'+i,'Von',w.s)+field('end'+i,'Bis',w.e)+'</div>'+
        (draft.wins.length>1?'<button type="button" class="link" data-remove="'+i+'">Fenster entfernen</button>':'')+'</fieldset>').join('')+
      (draft.wins.length<MAXWIN?'<button type="button" class="link" data-more>+ Arbeitsfenster hinzufügen</button>':'');
    dialog.innerHTML = '<form novalidate><div class="time-intro"><div class="time-toni t-'+(step===0?'wink':'froh')+'">'+TUTF+'</div><div>'+
      '<p class="kick">Dein Tag mit Toni · '+(step+1)+' von 3</p><h2 tabindex="-1" id="time-title">'+titles[step]+'</h2></div></div>'+
      '<progress value="'+(step+1)+'" max="3" aria-label="Einrichtung"></progress><p id="time-prompt">'+prompts[step]+'</p>'+
      fields+'<p class="time-error" role="alert"></p><div class="time-steps">'+(step?'<button class="btn" type="button" data-prev>Zurück</button>':'')+
      '<button class="btn pri" type="submit">'+(step===2?'Zeiten speichern':'Weiter')+'</button></div>'+
      '<button type="button" class="link time-skip" data-skip>'+(resumeTour?'Zeiten überspringen':'Abbrechen')+'</button>'+
      '<small>Du kannst die Zeiten später unter Einstellungen ändern.</small></form>';
    dialog.scrollTop = 0;
    if (dialog.open) g$('time-title').focus({preventScroll:true});
  }
  function finish(apply) {
    dialog.close(); dialog.remove();
    if (state !== S || !S.set.unplanned) return;
    if (apply) {
      const oldDay = today();
      Object.assign(S.set,draft,{unplanned:false,flexible:false});
      for (const [k,d] of Object.entries(S.days)) {
        if (k >= today() && !d.first && !d.plan) d.plan = firstStart(k);
      }
      if (S.es && S.es.d === oldDay) S.es.d = today();
      ui.dk = ''; dsKey = ''; calV++;
      // Die Tagesleiste bleibt sichtbar, sofern die Detailansicht nicht bereits offen war.
    }
    if (resumeTour && S.tut) S.tut.timesDone = true;
    save(); render();
    if (resumeTour && S.tut) tutAn();
    else if (apply) toast('Deine Zeiten sind gespeichert.');
  }
  function error(name,msg) {
    dialog.querySelector('.time-error').textContent = msg;
    dialog.querySelector('input[name="'+name+'"]').focus();
  }
  dialog.oninput = e => {
    const {name,value} = e.target, w = /^(start|end)(\d)$/.exec(name);
    if (w) draft.wins[+w[2]][w[1]==='start'?'s':'e']=value;
    else if (['bed','wake','offAt'].includes(name)) draft[name]=value;
    dialog.querySelector('.time-error').textContent='';
  };
  dialog.onclick = e => {
    const b=e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-skip')) return finish(false);
    if (b.hasAttribute('data-prev')) { step--; draw(); }
    if (b.dataset.remove != null) { draft.wins.splice(+b.dataset.remove,1); draw(); }
    if (b.hasAttribute('data-more') && draft.wins.length<MAXWIN) {
      draft.wins.push({s:'',e:''}); draw();
      dialog.querySelectorAll('input')[2*(draft.wins.length-1)].focus();
    }
  };
  dialog.oncancel = e => { e.preventDefault(); finish(false); };
  dialog.onsubmit = e => {
    e.preventDefault();
    for (const el of dialog.querySelectorAll('input')) {
      if (!calT(el.value)) return error(el.name,'Bitte trage alle Uhrzeiten ein oder überspringe die Einrichtung.');
      dialog.oninput({target:el});
    }
    if (step===0 && draft.wake===draft.bed) return error('wake','Aufstehen und Schlafengehen brauchen unterschiedliche Uhrzeiten.');
    if (step===1 && (!mins(draft.offAt) || mins(draft.offAt)>=mins(draft.bed)))
      return error('offAt','Wähle eine Zeit zwischen dem Aufstehen und dem Schlafengehen.');
    if (step<2) { step++; draw(); return; }
    for (const [i,w] of draft.wins.entries()) {
      const a=mins(w.s), b=mins(w.e);
      if (a>=mins(draft.offAt)) return error('start'+i,'Beginne nach dem Aufstehen und vor dem Abschalten.');
      if (b<=a || b>mins(draft.offAt)) return error('end'+i,'Das Ende muss nach dem Beginn und spätestens zur Abschaltzeit liegen.');
      if (draft.wins.slice(0,i).some(other=>a<mins(other.e) && b>mins(other.s)))
        return error('start'+i,'Deine Arbeitsfenster überschneiden sich.');
    }
    draft.wins.sort((a,b)=>mins(a.s)-mins(b.s));
    finish(true);
  };
  document.body.appendChild(dialog); draw(); dialog.showModal();
  g$('time-title').focus({preventScroll:true});
}
