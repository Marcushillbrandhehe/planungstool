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
function endUnit() {
  if (!S.timer) return;
  if (hoOn()) window.scrollTo(0,0);
  const r = unitStop(), cb = payBack(), bo = payBonus(), br = brkStart(r); save(); render();
  let msg = 'Einheit gespeichert: ' + r.min + ' Min.' + (br ? ' Jetzt ' + br + ' Minuten Pause.' : '') + (r.hit ? ' Dein Tagesziel ist geschafft.' : '');
  // der Tag zählt ab jetzt für die Lernserie: einmal am Tag feiern (2026-12-20)
  const n = streak(), cel = r.sk && celebrate(n, r.b0, {c: (bo ? bo.b : 0) + (cb ? cb.c : 0), cb});
  if (r.sk && !cel) { stkFx = true; renderStk(); msg += n === 1 ? ' Deine Lernserie startet: 1 Tag.' : ' Lernserie: ' + n + ' Tage am Stück.' + (MILES.includes(n) ? ' Meilenstein geschafft!' : ''); }
  if (cb && !cel) msg += ' ' + cbSay(cb);
  if (bo && !cel) msg += ' Serienbonus für Tag ' + bo.n + ': +' + talK(bo.b) + ' Taler.';
  const task=S.tasks.find(x=>x.id===r.id && x.study && !x.done);
  if (task && !r.hit && task.dur && taskMins()[task.id]>=task.dur) {
    // Die Bestätigung erst nach dem Schließen des Timer-Hinweises anzeigen.
    return toast('Lernzeit erreicht. Hast du die Aufgabe abgeschlossen?', 'Abhaken',()=>queueMicrotask(()=>{
      if (!task.done && S.tasks.includes(task) && !S.timer) taskDone(task);
    }));
  }
  if (r.hit) toast(msg, 'Feuerwerk ansehen', fwGo); else toast(msg);
}
// Eintragen im Tageskalender (v24): kleines Fenster unter dem Zeitstrahl, die Lücke darüber zeigt gleich eine Vorschau.
// ui.q ist der Eintrag, der gerade entsteht (k: a Aufgabe, t Termin, ed: Termin, der geändert wird), ui.tq die angeklickte Aufgabe.
const g$ = id => document.getElementById(id);
