// Die laufende Einheit ins Arbeitstagebuch schreiben. Gebucht, gezeichnet und gefeiert wird erst danach.
function unitStop() {
  const min = Math.max(1, Math.round((Date.now() - S.timer.ts) / 60000));
  const d = day(), before = timerMins(d), prod = prodMins(d), thr = stkThr(), b0 = before < thr ? bestStreak() : 0;
  const q = S.timer, hit = d.prod > 0 && prod < d.prod && prod + min >= d.prod;
  d.units.push({id: q.id, start: q.start, min}); S.timer = null;
  // Tagesziel geschafft: Beim nächsten Blick auf das Grundstück steigt das Feuerwerk auf
  if (hit) { d.gz = hm(nowMin()); delete d.fw; }
  return {min, b0, hit, sk: before < thr && before + min >= thr, id: q.id, kl: !!q.m, rw: q.rw || ''};
}
// Zu den Messungen kommen nur die beim Abhaken ergänzten Minuten früherer Tagesanteile.
function taskWorked(x,measured=taskMins()[x.id]||0) {
  if (x.portions) for (const d of Object.values(S.days)) {
    for (const s of d.shares||[]) if (s.id===x.id) measured+=s.m;
  }
  return measured;
}
function taskTimeLeft(x,measured) {
  const part=portionNext(x);
  const target=part ? portionSum(x.portions.filter(r=>r.finished || r===part)) : x.dur;
  return Math.max(0,target-taskWorked(x,measured));
}
function endUnit() {
  if (!S.timer) return;
  if (hoOn()) window.scrollTo(0,0);
  const r=unitStop(), task=S.tasks.find(x=>x.id===r.id && !x.done);
  const worked=task?.dur ? taskWorked(task) : 0;
  const advanced=task?.portions && portionAdvanceTimed(task,worked);
  let problem='';
  if (task?.dur && worked>=task.dur) {
    // Dieselbe Abschlusslogik wie beim Abhaken, mit der bereits erfassten Einheit.
    problem=taskDone(task,false,r);
    if (task.done) return;
  }
  const coins=payUnit(task,worked);
  const cb = payBack(), bo = payBonus(), br = brkStart(r); save(); render();
  let msg = r.min + ' Min. erfasst.' + (coins ? ' +' + coins + ' Taler.' : '');
  if (advanced) msg+=' Tagesanteil erledigt. Weiter am '+dLabel(task.plan)+'.';
  else if (task?.dur && worked<task.dur) msg+=' Noch '+dur(task.dur-worked)+' übrig.';
  if (br) msg+=' Jetzt '+br+' Minuten Pause.';
  if (r.hit) msg+=' Dein Tagesziel ist geschafft.';
  // der Tag zählt ab jetzt für die Lernserie: einmal am Tag feiern (2026-12-20)
  const n = streak(), cel = r.sk && celebrate(n, r.b0, {c: coins + (bo ? bo.b : 0) + (cb ? cb.c : 0), cb});
  if (r.sk && !cel) { stkFx = true; renderStk(); msg += n === 1 ? ' Deine Lernserie startet: 1 Tag.' : ' Lernserie: ' + n + ' Tage am Stück.' + (MILES.includes(n) ? ' Meilenstein geschafft!' : ''); }
  if (cb && !cel) msg += ' ' + cbSay(cb);
  if (bo && !cel) msg += ' Serienbonus für Tag ' + bo.n + ': +' + talK(bo.b) + ' Taler.';
  if (problem) return toast(msg+' '+problem,'Lernplan öffnen',()=>lpPlan(lpTaskRef(task).p));
  if (r.hit) toast(msg, 'Feuerwerk ansehen', fwGo); else toast(msg);
}
// Eintragen im Tageskalender (v24): kleines Fenster unter dem Zeitstrahl, die Lücke darüber zeigt gleich eine Vorschau.
// ui.q ist der Eintrag, der gerade entsteht (k: a Aufgabe, t Termin, ed: Termin, der geändert wird), ui.tq die angeklickte Aufgabe.
const g$ = id => document.getElementById(id);
