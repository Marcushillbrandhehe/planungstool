function renderHead() {
  if ((wdrag && wdrag.on) || (fdrag && fdrag.on)) return;
  const ph = phase(), m = ph.k, s = S.set, nm = nowMin(), d = day(), nd = nowDate(), ws = wins(), first = wins(addD(today(), 1))[0];
  restoreWindows(dkey());
  const wname = w => ws.length > 1 ? 'Arbeitsfenster ' + (w.i + 1) : 'Arbeitsfenster';
  document.getElementById('top').classList.toggle('night', m === 'sleep');
  document.getElementById('top').classList.toggle('dusk', m === 'shutdown');
  document.getElementById('today').innerHTML = '<span class="dlong">' + DAYS[nd.getDay()] + ', ' + nd.getDate() + '. ' + MONTHS[nd.getMonth()] + '</span><span class="dshort"><span class="dwd">' + WD[nd.getDay()] + ', </span>' + pad(nd.getDate()) + '.' + pad(nd.getMonth() + 1) + '.</span>';
  renderCoins();
  const until = x => dur(rel(tMin(x)) - rel(nm));
  const ex = extraActive();
  let h, p;
  if (m === 'morning') { h = 'Guten Morgen'; p = 'Erstes Arbeitsfenster um ' + ph.next.s + ', in ' + until(ph.next.s) + '.' + (S.sleep[today()] ? '' : ' Trag zuerst im Schlafprotokoll ein, wann du gestern ins Bett gegangen bist.'); }
  else if (m === 'work') { h = wname(ph.w) + ' läuft'; p = 'Noch ' + until(ph.w.e) + ' bis ' + ph.w.e + '. Danach ist ' + (ph.last ? 'Feierabend' : 'Pause') + '.'; }
  else if (m === 'pause') { h = 'Pause'; p = 'Nächstes Arbeitsfenster um ' + ph.next.s + ', in ' + until(ph.next.s) + '.'; }
  else if (m === 'free') { h = ws.length?'Feierabend':'Freier Tag'; p = 'Abschaltzeit um ' + hm(shutdown()) + '.'; }
  else if (m === 'shutdown') { h = 'Abschaltzeit: Handy weg'; p = 'Schlafenszeit um ' + s.bed + ', in ' + until(s.bed) + '. Leg das Handy weg und notier drei Aufgaben für morgen.'; }
  else { h = 'Schlafenszeit'; p = first?'Gute Nacht. Morgen geht es um ' + first.s + ' weiter.':'Gute Nacht. Morgen ist frei.'; }
  if (s.unplanned) { h = 'Dein Tag'; p = 'Noch keine festen Zeiten. Du kannst jederzeit lernen.'; }
  else if (!fixedBlocks() && m !== 'sleep' && m !== 'shutdown') { h='Flexibler Tag'; p='Bis '+hm(shutdown())+' Uhr kannst du freie Zeiten nutzen.'; }
  if (ex) p = 'Verdiente Zusatzzeit läuft noch ' + dur(d.extraUntil - nm) + '.';
  // Termine: was gerade läuft oder gleich beginnt
  const cb = calNowB(), dayM = ['morning', 'work', 'pause', 'free'].includes(m);
  if (cb && dayM) {
    if (cb[2].s) { h = 'Termin läuft'; p = calQ(cb[2]) + ' bis ' + cb[2].e + ', noch ' + dur(cb[1] - rel(nm)) + '. Bis dahin ist Starten gesperrt.'; }
    else { h = 'Ganztägiger Termin'; p = calQ(cb[2]) + '. Deine Arbeitsfenster sind heute blockiert, Starten ist gesperrt.'; }
  } else if (dayM) { const nx = calNext(90); if (nx) p += ' Um ' + nx.e.s + ' beginnt ' + calQ(nx.e) + '.'; }
  // Der Zeitstrahl zeigt heute oder den Tag, zu dem du mit den Pfeilen gewechselt hast. Die Leiste beim Scrollen bleibt bei heute.
  const dk = dkey(), t0 = today(), td = dk === t0, old = dk < t0, tom = dk === addD(t0, 1), yes = dk === addD(t0, -1);
  document.getElementById('st-h').textContent = td ? h : tom ? 'Morgen' : yes ? 'Gestern' : dLong(dk);
  document.getElementById('st-p').textContent = td ? p : old ? (yes ? dLong(dk) + '. So lief dein Tag.' : 'So lief dein Tag.') : tom ? dLong(dk) + '. Plane hier schon den nächsten Tag.' : 'Plane hier schon diesen Tag.';
  document.getElementById('top').classList.toggle('nxt', dk > t0); document.getElementById('top').classList.toggle('prv', old);
  const dl = document.getElementById('dk-lab'); dl.textContent = td ? 'Heute' : tom ? 'Morgen' : yes ? 'Gestern' : dLabel(dk); dl.disabled = td;
  document.getElementById('dk-prev').disabled = dk <= dkMin(); document.getElementById('dk-next').disabled = dk >= addD(t0, DKMAX);
  // an früheren Tagen gibt es nichts einzutragen, dort führt der grüne Knopf zurück zu heute
  const qb = g$('qbtn'); qb.dataset.act = old ? 'dkgo' : 'qnew'; if (old) { qb.dataset.n = '0'; qb.removeAttribute('aria-haspopup'); } else { delete qb.dataset.n; qb.setAttribute('aria-haspopup', 'dialog'); }
  qb.title = old ? 'Zurück zu heute' : 'Aufgabe oder Termin eintragen'; g$('qbtn-t').textContent = old ? 'Zu heute' : 'Eintragen';
  document.getElementById('band').setAttribute('aria-label', 'Tageskalender für ' + (td ? 'heute' : dLong(dk)) + (s.unplanned ? ', ganzer Tag' : ', von Aufstehen bis Schlafen'));
  const mini = document.getElementById('mini');
  if (mini) { mini.dataset.m = ex ? 'work' : m; document.getElementById('mini-h').textContent = h; document.getElementById('mini-p').textContent = p; }
  hoHead();
  document.getElementById('demo').hidden = !s.demo;
  document.getElementById('demo-t').textContent = 'Demo-Uhr ' + (s.demo || '');
  // Zeitstrahl vom Aufstehen bis eine Stunde nach der Schlafenszeit. Frühere Tage rechnen mit den Zeiten, die damals galten.
  const mt = document.getElementById('mtrack');
  if (mt) mt.innerHTML = laneSegs(t0, null).replace(/<span class="s[lx]"[^>]*><\/span>/g, '') + '<span class="mnow" style="left:' + laneGeo().pc(rel(nm)) + '"></span>';
  dayAs(dk, () => laneDraw(dk));
  renderStk();
  fitLabels();
  dayScroll();
}
