// Derselbe Tageszähler wie bei den Sammelstücken, getrennt je Freund und Währung.
function friendBonus(n) {
  return n >= 14 ? 7000 + (n - 14) * 1000 : 2 * bonOf(n);
}
function friendBonusLabel(k, night) {
  if (!k || k.st) return '';
  const n = k.n + (k.on ? 0 : 1);
  return '<span class="fr-amount">' + (k.on ? 'Heute erreicht' : 'Nächster Bonus') +
    ' · +' + talK(friendBonus(n)) + (night ? ' Nachttaler' : ' Taler') + '</span>';
}
function sharedSince() {
  return S.friendSeries?.uid === AC.session?.uid && okD(S.friendSeries?.since) ? S.friendSeries.since : '';
}
// Nur Status ab der Freigabe. Keine Aufgaben, Uhrzeiten oder Kalenderdaten.
function sharedProgress() {
  const since = sharedSince(), le = today();
  if (!since || since > le) return {};
  const length = Math.min(100, 1 + Math.round((pYmd(le) - pYmd(since)) / 864e5));
  return {le, ls:lsStr().slice(0,length), ns:nsStr().slice(0,length)};
}
function seriesFriends() {
  const s = AC.session;
  if (!s?.pics || !sharedSince() || !acCurrent(s) || AC.conflict) return S.nbs;
  return S.nbs.concat([...s.pics.values()].filter(nb => nb?.ls && nb.ns && nb.le));
}
function friendSettings() {
  const enabled = sharedSince();
  return '<section class="fr-options"><div><h3>Gemeinsame Serien</h3>' +
    '<p class="small">Für jeden gemeinsamen Lerntag und Abend bekommt ihr je ein Sammelstück und den doppelten Einzelbonus in Talern oder Nachttalern. Ab 7.000 steigt er je Freundschaft um 1.000 pro weiterem Tag.</p>' +
    '<p class="small mute">Wenn ihr beide mitmacht, zählen eure Serien ab der Freigabe. Alle bestätigten Freunde sehen für bis zu 100 Tage, ob Lernen und Handyweglegen geklappt haben. Auch geschützte Lerntage sind erkennbar. Aufgaben und Uhrzeiten bleiben privat.</p></div>' +
    '<button type="button" class="btn '+(enabled?'ghost':'pri')+'" data-act="fr-series">'+(enabled?'Freigabe beenden':'Serien aktivieren')+'</button></section>' + pokeSettings();
}
function friendRows(nb, peer) {
  const active = sharedSince() && nb?.ls && nb.ns && nb.le;
  const rows = [false,true].map(night => {
    const k = active ? (night ? nbNst(nb) : nbStk(nb)) : null;
    const label = night ? 'Nachtserie' : 'Lernserie';
    const done = nb?.le === today() && (night ? nb.ns?.[0] === '1' : ['1','2'].includes(nb.ls?.[0]));
    const count = k ? ' · ' + (night ? abende(k.n) : tage(k.n)) : '';
    return '<div class="fr-run'+(night?' night':'')+'"><div>'+(night?NMOON:FLAME)+'<b>'+label+count+'</b></div>' +
      (k ? '<p class="small">'+esc(k.txt)+'</p>'+friendBonusLabel(k,night) : '') +
      (done ? '' : pokeButton(peer,night,nb?.n))+'</div>';
  }).join('');
  return '<div class="fr-runs">'+(!active ? '<p class="small mute">'+(sharedSince()?'Dein Gegenüber hat noch keine Serien freigegeben.':'Aktiviere gemeinsame Serien, um zusammen Boni zu sammeln.')+'</p>' : '')+rows+'</div>';
}
