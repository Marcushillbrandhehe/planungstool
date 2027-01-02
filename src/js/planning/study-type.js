// Alles, was von der Art der Klausur abhängt: Anleitungen, Anki-Zeit, Felder im
// Formular, getrennte Auswertung gemischter Klausuren und die Ursachen von Fehlern.
const lpMcTask={
  first:'Beantworte MC-Fragen zu dieser Einheit ohne Unterlagen. Begründe bei jeder Antwortmöglichkeit, warum sie stimmt oder nicht. Hast du keine Fragen, schreibe zu drei Begriffen je zwei ähnlich klingende falsche Antworten auf.',
  wrong:'Beantworte die Fragen vom letzten Mal noch einmal. Begründe bei jeder Antwortmöglichkeit, warum sie stimmt oder nicht.',
  help:'Beginne mit den Fragen, bei denen du Hilfe brauchtest. Begründe bei jeder Antwortmöglichkeit, warum sie stimmt oder nicht.',
  solo:'Nimm neue MC-Fragen mit ähnlich klingenden Antworten. Begründe bei jeder Möglichkeit, warum sie stimmt oder nicht.'
};
const lpMathTask={
  first:'Rechne zwei Aufgaben zu dieser Einheit ohne Vorlage. Schreibe bei jeder zuerst auf, welches Verfahren passt und woran du das erkennst.',
  wrong:'Rechne dieselbe Aufgabe noch einmal ohne Vorlage und danach eine ähnliche mit anderen Zahlen.',
  help:'Beginne mit dem Schritt, bei dem du Hilfe brauchtest. Rechne dann die ganze Aufgabe ohne Hinweise.',
  solo:'Rechne eine neue Aufgabe, die anders aussieht als die letzte. Schreibe zuerst auf, welches Verfahren passt und warum.'
};
const lpApplyTask={
  first:'Löse eine Anwendungsaufgabe zu dieser Einheit ohne Unterlagen. Schreibe zuerst auf, welcher Ansatz passt und woran du das erkennst.',
  wrong:'Löse dieselbe Anwendungsaufgabe noch einmal ohne Vorlage und danach eine ähnliche.',
  help:'Beginne mit dem Schritt, bei dem du Hilfe brauchtest. Löse dann die ganze Aufgabe ohne Hinweise.',
  solo:'Löse eine neue Anwendungsaufgabe, die anders aussieht als die letzte. Schreibe zuerst auf, welcher Ansatz passt und warum.'
};
const lpTypeTexts={
  mc:{mock:'Bearbeite eine Altklausur oder Übungsklausur am Stück, ohne Unterlagen und mit der echten Zeitvorgabe. Markiere jede Antwort, bei der du unsicher bist. Schreibe beim Auswerten zu jeder falschen Antwort, warum sie dich überzeugt hat.'},
  math:{learn:'Vollziehe ein gelöstes Beispiel Schritt für Schritt nach. Decke die Lösung ab und rechne eine ähnliche Aufgabe selbst. Vergleiche deinen Weg mit der Musterlösung.',
    mock:'Rechne eine Altklausur oder Übungsklausur am Stück, mit der echten Zeitvorgabe und nur mit erlaubten Hilfsmitteln. Markiere jede Aufgabe, bei der du unsicher bist. Werte sie danach aus.'},
  mixed:{learn:'Erarbeite die wichtigsten Begriffe und erkläre sie ohne Folien. Vollziehe dann ein gelöstes Beispiel nach, in dem sie angewendet werden.',
    both:'Rufe zuerst die Begriffe ab und löse dann eine Anwendungsaufgabe. Beides ohne Unterlagen.',
    mock:'Bearbeite eine Altklausur oder Übungsklausur in der echten Mischung, am Stück, ohne Unterlagen und mit der echten Zeitvorgabe. Werte Wissen und Anwendung danach getrennt aus.'}
};
function lpTypePrompt(p,u,a) {
  const own=lpTypeTexts[p.type], tutorial=u.code[0]==='T';
  if (a.kind==='review') return lpPrompt(u,a);
  if (a.kind==='mock') return own.mock;
  if (a.kind==='learn') return own.learn || (tutorial ? 'Bearbeite die Aufgaben zuerst selbst und vergleiche dann mit der Lösung. Halte fest, welche falsche Antwort dich fast überzeugt hätte.' :
    'Erarbeite den wichtigsten Zusammenhang und erkläre ihn ohne Folien. '+(p.anki?'Lege danach Karten in Anki an, auch zu Begriffen, die man leicht verwechselt.':'Notiere danach Begriffe, die man leicht verwechselt.'));
  // Bei gemischten Klausuren zählt der letzte Versuch derselben Art.
  const before=u.items.slice(0,u.items.indexOf(a)).filter(x=>x.result && (!a.focus || !x.focus || x.focus===a.focus));
  const prev=before.at(-1), key=prev?.result||'first', hint=lpCauseHint(prev,p.type);
  if (p.type==='mixed') return hint+(a.focus==='know' ? lpMcTask[key] : a.focus==='apply' ? lpApplyTask[key] : own.both);
  return hint+(p.type==='mc'?lpMcTask:lpMathTask)[key];
}
const lpQuestionHint=p=>({mc:'z. B. Fragenkatalog, Fragen 12 bis 18',math:'z. B. Blatt 3, Aufgabe 2'})[p.type]||'z. B. Wann sind Stichproben gepaart?';

// Begründung aus dem Bereich Wissen zum Aufklappen, damit Eingaben im Fenster erhalten bleiben.
const lpWhy=(id,label='Warum?',data='')=>`<details class="whyx" ${data}><summary class="disc">${label}</summary>${whyInline(id)}</details>`;

// Formular: Art der Klausur mit den passenden Zusatzangaben.
function lpTypeFields(current) {
  return `<label>Art der Klausur<select id="lp-type"><option value="">Allgemein</option>
      ${Object.entries(lpTypes).map(([v,name])=>`<option value="${v}" ${current?.type===v?'selected':''}>${name}</option>`).join('')}</select></label>
    <div id="lp-type-more" class="lp-stack">
      <small data-types="mc">Deine Selbsttests bestehen aus MC-Fragen, bei denen du jede Antwort begründest.</small>
      <small data-types="math">Du beginnst mit gelösten Beispielen und rechnest danach selbst.</small>
      <small data-types="mixed">Pro Einheit prüft ein Selbsttest das Wissen und einer die Anwendung.</small>
      <label data-types="mixed">Punkte für Anwendungsaufgaben in Prozent<input type="number" inputmode="numeric" id="lp-share" min="10" max="90" step="1" required value="${current?.share??50}"></label>
      <label data-types="mc mixed">Anki pro Tag in Minuten <small>optional</small><input type="number" inputmode="numeric" id="lp-anki" min="5" max="120" value="${current?.anki??''}" placeholder="keine feste Zeit"></label>
      <small data-types="mixed">Die Anki-Zeit kommt zum Wissensteil dazu.</small>
      ${[['mc','w-lp-mc'],['math','w-lp-mathe'],['mixed','w-lp-mix']].map(([v,id])=>lpWhy(id,'Warum so lernen?',`data-types="${v}"`)).join('')}
    </div>`;
}
// ECTS: Feld im Formular und die Aufteilung der Lernzeit in Worten.
const lpNumber=n=>String(n).replace('.',',');
function lpEctsField(current) {
  return `<label>ECTS der Klausur <small>optional</small><input type="number" inputmode="decimal" id="lp-ects" min="0.5" max="60" step="0.5" value="${current?.ects??''}" placeholder="z. B. 6" aria-describedby="lp-ects-help"></label>
    <small id="lp-ects-help">Lernst du für mehrere Klausuren gleichzeitig, bekommt die mit mehr ECTS mehr Lernzeit.</small>${lpWhy('w-lp-ects','Warum nach ECTS?')}`;
}
function lpEctsInput() {
  const el=g$('lp-ects');
  return el.validity.valid ? lpEcts(el.valueAsNumber) : null;
}
const lpFairNames={lecture:'Vorlesung',tutorial:'Tutorium',test:'Selbsttest'};
// Die Zeiten pro Aufgabe, die PlayDo wegen der ECTS angepasst hat.
function lpFairText(b,p) {
  const has={lecture:lpCounts(p).v,tutorial:lpCounts(p).t,test:1};
  return Object.keys(lpFairNames).filter(key=>has[key] && p.times?.[key]==null && lpFairTime(b,p,key)!==b[key])
    .map(key=>`${lpFairNames[key]} ${lpFairTime(b,p,key)} statt ${b[key]} Min.`).join(', ');
}
// Entwurf und laufende Pläne nebeneinander. Ohne zweite Klausur mit ECTS gibt es nichts zu teilen.
function lpFairView(p=null) {
  const b=lpBudget(), plans=lpActive([...lpPlans().filter(x=>x.id!==p?.id),...(p?[p]:[])],today()), rated=plans.filter(x=>x.ects);
  if (rated.length<2) return p?.ects && plans.length>1 ? '<small>Trage auch bei den anderen Klausuren die ECTS ein, dann teilt PlayDo die Lernzeit danach auf.</small>' : '';
  lpFairCache.set(b,new Map(rated.map(x=>[x,1]).concat([...lpFairShares(b,plans)])));
  const points=rated.reduce((n,x)=>n+x.ects,0);
  const rows=rated.sort((x,y)=>y.ects-x.ects).map(x=>{
    const text=lpFairText(b,x);
    return `<div><span><b>${esc(x.title)}</b> · ${lpNumber(x.ects)} ECTS</span><i aria-hidden="true"><i style="width:${Math.round(100*x.ects/points)}%"></i></i>
      <small>${dur(lpPlannedTime(x,b).planned)} Lernzeit · ${text||'Standardzeiten'}</small></div>`;
  });
  const without=plans.length-rated.length;
  return `<div class="lp-fair"><b>Lernzeit nach ECTS</b>${rows.join('')}${without?`<small>${without===1?'Eine Klausur hat':without+' Klausuren haben'} noch keine ECTS und ${without===1?'behält':'behalten'} die Standardzeiten.</small>`:''}</div>`;
}
// Beim ersten Wechsel auf MC 15 Minuten vorschlagen, eine eigene Angabe bleibt stehen.
function lpTypeSync(changed=false) {
  const type=g$('lp-type').value, anki=g$('lp-anki');
  for (const el of document.querySelectorAll('#lp-type-more [data-types]')) el.hidden=!el.dataset.types.split(' ').includes(type);
  g$('lp-type-more').hidden=!type;
  if (changed && type==='mc' && !anki.value) anki.value=15;
}
const lpTypeValid=()=>{
  const type=g$('lp-type').value;
  return (type!=='mixed' || g$('lp-share').validity.valid) && (!type || type==='math' || g$('lp-anki').validity.valid);
};
const lpTypeInput=()=>lpProfile({type:g$('lp-type').value,share:g$('lp-share').valueAsNumber,anki:g$('lp-anki').valueAsNumber});
function lpTypeNote(p) {
  if (!p.type) return '';
  const b=lpBudget(), u=p.type==='mixed' && lpTopics(p).find(u=>lpRegular(u).some(a=>a.focus==='know') && lpRegular(u).some(a=>a.focus==='apply'));
  const min=f=>lpRegular(u).filter(a=>a.focus===f).reduce((n,a)=>n+lpMinutes(b,p,u,a),0);
  return [lpTypes[p.type],u?`Selbsttests pro Einheit mit ${min('know')} Min. Wissen und ${min('apply')} Min. Anwendung`:'',p.anki?`täglich ${p.anki} Min. Anki`:''].filter(Boolean).join(' · ');
}
const lpTypeLine=p=>p.type?`<p>${lpTypeNote(p)}</p>`:'';

// Tägliche Anki-Zeit. Erledigt wird sie über eine normale Aufgabe, damit Taler,
// Timer und Tagesplan wie gewohnt funktionieren. Die Karten bleiben in Anki.
function lpAnkiRow(p,k) {
  const x=lpAnkiTask(p,k), m=x?.dur || lpCurrentBalance()?.byDay.get(k)?.anki.get(p);
  if (!m) return '';
  const row=lpBtn('anki',`<span class="lp-code anki">A</span><span>Anki<small>Fällige Karten wiederholen · ${dur(m)}</small></span><span aria-hidden="true">${x?.done?'✓':'›'}</span>`,'lp-row'+(x?.done?' finished':''));
  return k===today() && !x?.done ? `<div class="lp-daily">${row}${lpBtn('anki-done','Erledigt'+(x?.paid?'':' · +'+reward(x||{dur:m})+' Taler'),'lp-place')}</div>` : row;
}
function lpAnkiNew(p) {
  const x=planTask({title:p.title+' · Anki',dur:p.anki,plan:today(),proj:p.title});
  x.anki=p.id;
  return x;
}
function lpAnkiDialog(p) {
  const x=lpAnkiTask(p), open=!x?.done && lpAnkiOn(p,today());
  lpDialog(p.title,'Anki',`<div class="lp-stack">${x?.done?'<b>Für heute erledigt</b>':''}
    <p>Wiederhole heute die fälligen Karten, auch wenn es nur wenige sind.</p>
    <ul class="lp-tips"><li>Sage die Antwort laut oder schreibe sie auf, bevor du die Karte umdrehst.</li>
      <li>Bewerte ehrlich, damit eine falsche Karte bald wiederkommt.</li>
      <li>Lege Karten zu Unterschieden an, etwa „Woran erkenne ich A, woran B?“.</li></ul>
    ${open?lpBtn('anki-done','Für heute erledigt','btn pri')+lpBtn('anki-plan',x?'Tagesaufgabe öffnen':'In den Tagesplan','btn'):''}
    ${lpWhy('w-lp-anki')}
    <small>Die Dauer änderst du unter „Lernplan bearbeiten“.</small>${lpBack()}</div>`,p);
}
function lpAnkiPlan(p) {
  let x=lpAnkiTask(p);
  closeDlg();
  if (x) return taskOpen(x.id);
  x=lpAnkiNew(p);
  save(); render();
  gridTaskSheet(x);
}

// Probeklausur einer gemischten Klausur: zwei Ergebnisse, je Einheit zwei Häkchen.
function lpMixedCheck(p,units) {
  const score=(key,name)=>`<label>${name} in Prozent <small>optional</small><input id="lp-score-${key}" type="number" inputmode="numeric" min="0" max="100" step="1" placeholder="z. B. ${key==='know'?80:55}"></label>`;
  return `<div class="lp-pair">${score('know','Wissen')}${score('apply','Anwendung')}</div>
    ${units.length?`<fieldset class="lp-weak lp-weak2"><legend>In welchen Einheiten gab es Fehler?</legend>
      ${units.map(u=>{ const name=(u.name?u.code+' · ':'')+esc(lpName(u));
        return `<div><span>${name}</span>${Object.entries(lpFocusNames).map(([f,label])=>`<label class="lp-check"><input type="checkbox" name="lp-weak" value="${u.code}:${f}" aria-label="${name}, ${label}"><span>${label}</span></label>`).join('')}</div>`; }).join('')}</fieldset>`:''}`;
}
function lpPartsText({know,apply}) {
  const gap=Math.abs(know-apply);
  return `<b>Wissen ${know} Prozent · Anwendung ${apply} Prozent</b><p>${gap<10?'Beides liegt etwa gleichauf.':know<apply?'Dir fehlt eher Wissen. Wiederhole zuerst die Begriffe.':'Das Wissen ist da, es hakt beim Anwenden. Löse mehr Aufgaben ohne Vorlage.'}</p>`;
}

// Ursachen: nach einem Fehler wählen, im Protokoll das eigene Muster sehen.
function lpCauseField(p) {
  return `<fieldset class="lp-cause" id="lp-cause" hidden><legend>Woran lag es? <small>optional</small></legend>
    ${lpCauseList(p.type).map(c=>`<label><input type="radio" name="lp-cause" value="${c}"><span>${lpCauseName(c,p.type)}</span></label>`).join('')}</fieldset>`;
}
const lpCauseTips={gap:'Plane beim Erarbeiten mehr Abrufen ohne Unterlagen ein.',mixup:'Stelle ähnliche Begriffe gegenüber und lerne den Unterschied.',
  method:'Schreibe vor jeder Aufgabe auf, welches Verfahren passt und warum.',slip:'Plane am Ende Zeit zum Nachprüfen ein.'};
function lpPattern(p) {
  const count=new Map();
  for (const {a} of lpRows(p)) if (a.cause) count.set(a.cause,(count.get(a.cause)||0)+1);
  const rows=[...count].sort((x,y)=>y[1]-x[1]), sum=rows.reduce((n,[,c])=>n+c,0);
  if (!sum) return '';
  const clear=sum>2 && rows[0][1]>(rows[1]?.[1]||0);
  return `<div class="lp-pattern"><b>Woran es lag</b>${rows.map(([c,n])=>`<div><span>${lpCauseName(c,p.type)}</span><i aria-hidden="true"><i style="width:${Math.round(100*n/rows[0][1])}%"></i></i><b>${n}</b></div>`).join('')}
    ${clear?`<p>Am häufigsten: ${lpCauseName(rows[0][0],p.type)}. ${rows[0][0]==='slip'&&p.type==='mc'?'Markiere in jeder Frage zuerst Verneinungen und Einschränkungen.':lpCauseTips[rows[0][0]]}</p>`:''}</div>`;
}
