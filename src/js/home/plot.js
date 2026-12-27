// Heute bleibt der Ausgangspunkt für die Detailansichten und das Vollbild.
function homeBadges() {
  const count = friendCount(), friends = g$('home-friends'), gem = g$('home-gem');
  friends.hidden = !count;
  friends.textContent = count || '';
  friends.parentElement.setAttribute('aria-label', count ? 'Freunde, offene Nachrichten und Anfragen: ' + count : 'Freunde');
  gem.hidden = !S.vz.u.length;
  gem.parentElement.setAttribute('aria-label', gem.hidden ? 'Vitrine' : 'Vitrine, neue Sammelstücke');
}
function homeProgress() {
  const built = SHOP.filter(item => owns(item.id)).length;
  const more = built === SHOP.length && XSHOP.some(item => owns(item.id));
  const n = more ? XSHOP.filter(item => owns(item.id)).length : built;
  const total = more ? XSHOP.length : SHOP.length;
  g$('home-progress-title').textContent = more ? 'Ausbau' : 'Baufortschritt';
  g$('home-progress').max = total;
  g$('home-progress').value = n;
  g$('home-parts').textContent = n + ' / ' + total;
  homeBadges();
}
function homePlot(act, button) {
  HO.origin = view === 'heute' ? {button,y:window.scrollY} : null;
  ui.gs = ui.in = ''; ui.arr = ui.vo = false;
  if (act === 'hgo' || act === 'hbuild') {
    ui.returnHome = true; ui.hv = 'mine'; view = 'haus';
    fsSet(true);
    if (act === 'hbuild') fsShop(true);
    return;
  }
  if (act === 'hcity') stGo();
  else if (act === 'hcollection') goVz(false);
  else if (act === 'hfriends') goNb();
  else {
    if (act === 'hbalance') ui.clog = true;
    goHaus();
  }
  if (act === 'hbalance') {
    const log = document.querySelector('#v-haus [data-ui="clog"]');
    log?.scrollIntoView({block:'center'});
    log?.querySelector('summary')?.focus({preventScroll:true});
  } else window.scrollTo(0,0);
}
function homeRestore() {
  const back = HO.origin; HO.origin = null;
  window.scrollTo(0,back?.y || 0);
  (back?.button || g$('hero')).focus({preventScroll:true});
}
function backToToday() {
  ui.in = ui.gs = ''; ui.arr = ui.vo = false;
  view = S.tab = 'heute'; save(); render(); homeRestore();
}
