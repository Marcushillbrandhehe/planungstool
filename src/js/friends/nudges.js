// Im geteilten Grundstück stehen keine Empfängernamen oder fremden Konto-IDs.
// Die Tagesmarke ist pro Richtung und Serie eindeutig. Zugriff auf das Grundstück
// haben wie bisher nur bestätigte Freunde.
async function pokeTag(from, to, day, night) {
  const bytes = new TextEncoder().encode(JSON.stringify(['PlayDo',from,to,day,night]));
  const hash = await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(hash,0,16), b => b.toString(16).padStart(2,'0')).join('');
}
function recentPokes(list) {
  const t = today(), y = addD(t,-1);
  return (Array.isArray(list) ? list : []).filter(p => p && (p.d === t || p.d === y) && /^[a-f0-9]{32}$/.test(p.tag)).slice(-160);
}
function outgoingPokes() {
  return recentPokes(S.pokes).map(({d,tag}) => ({d,tag}));
}
function pokeSettings() {
  const supported = window.isSecureContext && 'Notification' in window;
  const on = supported && Notification.permission === 'granted' && S.pokeAlerts;
  return '<div class="fr-options"><div><h3>Anstupser</h3><p class="small mute">Du kannst jeden Freund einmal pro Serie und Tag erinnern. Anstupser erscheinen in PlayDo auch beim nächsten Öffnen bis zum Folgetag.' +
    (supported ? ' Browserhinweise funktionieren bei geöffnetem PlayDo.' : '') + '</p></div>' +
    (supported ? '<button class="btn ghost" type="button" data-act="fr-alerts">'+(on?'Browserhinweise aus':'Browserhinweise aktivieren')+'</button>' : '')+'</div>';
}
function pokeButton(peer,night,name) {
  const sent = recentPokes(S.pokes).some(p => p.d === today() && p.to === peer && p.night === night);
  return '<button type="button" class="btn fr-poke" data-act="fr-poke" data-peer="'+esc(peer)+'" data-night="'+Number(night)+'" aria-label="'+esc(name||'Freund')+' für die '+(night?'Nachtserie':'Lernserie')+' anstupsen"'+(sent?' disabled':'')+'>'+(sent?'Angestupst ✓':'Anstupsen')+'</button>';
}
async function pokeAction(s,b,act) {
  if (act === 'read') {
    S.pokeRead = recentPokes(S.pokeRead).concat(unreadPokes().map(({d,tag})=>({d,tag})));
    save(); friendPaint(s); return;
  }
  if (act === 'alerts') {
    if (Notification.permission !== 'granted' && await Notification.requestPermission() !== 'granted') {
      toast('Browserhinweise sind blockiert. Anstupser siehst du weiterhin in PlayDo.');return;
    }
    if (!acCurrent(s)) return;
    S.pokeAlerts = !S.pokeAlerts;
    save(); friendPaint(s);return;
  }
  if (!s.handle || AC.conflict || !navigator.onLine) return toast('Bitte prüfe deine Verbindung und Kontosynchronisierung.');
  if (act === 'series') {
    if(sharedSince()) S.seriesInvites=myInvites().filter(x=>x.no);
    S.friendSeries = sharedSince() ? null : {uid:s.uid,since:today()};
    save(); render();
    return;
  }
  const to = b.dataset.peer, night = b.dataset.night === '1', d = today();
  const tag = await pokeTag(s.uid,to,d,night);
  if (!acCurrent(s) || !s.links.some(x=>x.accepted && (x.sender===to||x.recipient===to))) return;
  const list = recentPokes(S.pokes);
  if (list.length >= 160) return toast('Du hast das Limit für Anstupser erreicht.');
  if (list.some(p=>p.tag===tag)) return;
  S.pokes = [...list,{d,tag,to,night}];
  save();
  if (b.closest('#dlg')) closeDlg();
  if (view==='haus' && ui.hv==='vz') render();
  friendPaint(s);
  const ok = await acFlush(s);
  if (!acCurrent(s)) return;
  const published = ok && await friendPublish(s);
  if (!acCurrent(s)) return;
  if (!published) return toast('Versand noch nicht bestätigt. Bitte Synchronisierung prüfen.');
  const peer=s.pics.get(to)?.n;
  friendFlash(s,'nudge',peer ? peer+' angestupst!' : 'Anstupser gesendet',night?'Für eure Nachtserie':'Für eure Lernserie');
}
function unreadPokes() {
  const s = AC.session, read = new Set(recentPokes(S?.pokeRead).map(p=>p.tag));
  if (!s?.pics || !acCurrent(s)) return [];
  return [...s.pics.values()].flatMap(nb=>recentPokes(nb?.inbox)).filter(p=>!read.has(p.tag));
}
function paintInbox() {
  const el = g$('friend-inbox');
  if (!el) return;
  const messages = unreadPokes();
  const html = xtBanner() + stBanner() + inviteBanner() + (messages.length ? '<aside class="fr-inbox"><div>'+messages.map(p=>'<p>'+(p.night?NMOON:FLAME)+'<span>'+esc(p.body)+(p.d===today()?'':' (gestern)')+'</span></p>').join('')+'</div><button type="button" class="btn ghost" data-act="fr-read">Gelesen</button></aside>' : '');
  if (el.innerHTML !== html) el.innerHTML = html;
}
async function notifyPoke(body,tag) {
  try {
    const note = new Notification('PlayDo',{body,tag});
    note.onclick = () => {window.focus();note.close();};
  } catch {
    // Mobile Browser benötigen für Systemhinweise oft einen Service Worker.
    if (!navigator.serviceWorker) return;
    await navigator.serviceWorker.register('./playdo-notifications.js');
    const worker = await navigator.serviceWorker.ready;
    await worker.showNotification('PlayDo',{body,tag});
  }
}
async function receivePokes(s,nb,pokes) {
  const list = recentPokes(pokes), inbox = [];
  for (const d of new Set(list.map(p=>p.d))) {
    for (const night of [false,true]) {
      const tag = await pokeTag(nb.peer,s.uid,d,night);
      if (!acCurrent(s) || s.pics.get(nb.peer)!==nb) return;
      if (!list.some(p=>p.tag===tag)) continue;
      const body = nb.n+' hat dich für eure '+(night?'Nachtserie':'Lernserie')+' angestupst.';
      inbox.push({tag,d,night,body});
      if (s.notified.has(tag) || recentPokes(S.pokeRead).some(p=>p.tag===tag)) continue;
      s.notified.add(tag);
      if (nb.liveUpdate) friendFlash(s,'nudge',nb.n+' stupst dich an!',night?'Für eure Nachtserie':'Für eure Lernserie');
      if (S.pokeAlerts && window.Notification?.permission === 'granted') {
        notifyPoke(body,tag).catch(()=>{ /* Der Hinweis bleibt in PlayDo sichtbar. */ });
      }
    }
  }
  if (acCurrent(s) && s.pics.get(nb.peer)===nb) {nb.inbox=inbox;friendPaint(s);}
}
