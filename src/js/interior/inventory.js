// Der Bestand wird ausschließlich aus verdienten und gekauften Exemplaren
// abzüglich ihrer Plätze berechnet. Das Öffnen eines Geschenks erzeugt kein zweites Exemplar.
const inStoredGift = r => Math.max(0, vpFree(r) - (S.vz.s === r ? 1 : 0));
function inInventoryCount() {
  const gifts = vzOwn().reduce((sum, r) => sum + inStoredGift(r), 0);
  return INI.reduce((sum, it) => sum + Math.max(0, inFree(it.id)), gifts);
}
function inGiftInventory() {
  return vzOwn().filter(r => inStoredGift(r) > 0)
    .sort((a, b) => S.vz.g[b][1].localeCompare(S.vz.g[a][1]) || b - a);
}
// Ein Klick draußen gilt genau diesem Exemplar, auch wenn weitere im Inventar liegen.
// Wie beim Verschieben steht -2 für den Sockel, alle anderen Plätze sind Indizes in vz.p.
function inReleaseGift(r, at) {
  if (at === -2) {
    if (vzShown() !== r) return false;
    S.vz.s = -1;
  } else {
    if (S.vz.p[at]?.[0] !== r) return false;
    S.vz.p.splice(at, 1);
  }
  ui.vp = -1;
  return true;
}
function inKeepGift(r, at) {
  if (!S.vz.g[r]) return;
  if (at != null) {
    if (!inReleaseGift(r, at)) return;
  } else {
    if (vpFree(r) < 1) return;
    if (S.vz.s === r && vpFree(r) === 1) S.vz.s = -1;
  }
  S.vz.u = S.vz.u.filter(k => k !== r);
  ui.vzBack = 0;
  closeDlg();
  save();
  render();
  toast(vzName(r) + ' liegt im Inventar.', 'Inventar öffnen', inShowGifts);
  document.getElementById('toast').dataset.vz = 'inventory';
}
// Auch vor dem Hausbau können Geschenke angesehen und aufbewahrt werden.
function inShowGifts() {
  const note = document.getElementById('toast');
  if (note.dataset.vz === 'inventory') note.hidden = true;
  const ids = inGiftInventory();
  const tiles = ids.map(r => '<button type="button" class="in-gift" data-act="vzopen" data-r="' + r + '">' +
    vzPic(r) + '<b>' + esc(vzName(r)) + '</b><small>' + (inStoredGift(r) > 1 ? inStoredGift(r) + ' Stück' : vzNt(r) ? 'Nachtserie' : 'Lernserie') + '</small></button>').join('');
  dlg('<div class="in-design"><p class="kick">Freundesserien</p><h2 id="dlg-h">Inventar</h2>' +
    '<p class="mute">' + (ids.length ? 'Deine Geschenke bleiben hier, bis du sie aufstellst.' : 'Hier findest du alle Geschenke, die noch nicht aufgestellt sind.') + '</p>' +
    (tiles ? '<div class="in-gifts">' + tiles + '</div>' : '') + '<div class="in-buy-style">' +
    (inOk() ? '<button type="button" class="btn pri" data-act="vzroom">Im Haus einrichten</button>' : '') +
    '<button type="button" class="btn" data-act="close">Schließen</button></div></div>');
}

// Reihenfolge der wichtigsten Möbel und passende Modelle aus Freundesserien je Zimmer.
const IN_PICKS = {
  wohn: 'sofa sessel couch regal kamin kommode klavier korb kratz',
  lern: 'desk dreh regal stuhl sessel sitz',
  kueche: 'insel herd spuele kuehl unter esst stuhl',
  schlaf: 'bett nachtt schrank kommode',
  dach: 'sitz bett nachtt kommode',
  turm: 'sessel sofa klavier kamin'
};
const IN_GIFT_ROOMS = {
  wohn: 'bench screen music aquarium shelf chest cart daybed',
  lern: 'studio desk shelf bench chest',
  kueche: 'coffee bar cart garden',
  schlaf: 'bed mirror chest daybed bench',
  dach: 'daybed bed garden music studio chest',
  turm: 'bench shelf music aquarium daybed mirror'
};
function inRoomGroups(room, tab, gifts, stored) {
  const main = (IN_PICKS[room.id] || '').split(' '), extra = (IN_GIFT_ROOMS[room.id] || '').split(' ');
  const fits = it => it.v ? extra.includes(it.model) : (it.rm || '').split(' ').includes(room.id);
  const rank = it => main.includes(it.id) ? main.indexOf(it.id) : main.length + (it.v ? extra.indexOf(it.model) : 0);
  const inventory = tab === 'vz', list = inventory ? [...gifts, ...stored] : inItems(tab);
  if (tab === 'moebel') list.push(...gifts.filter(fits));
  const first = list.filter(fits).sort((a, b) => rank(a) - rank(b));
  const rest = list.filter(it => !fits(it));
  const groups = [];
  if (first.length) groups.push([(room.id === 'kueche' ? 'Für die ' : 'Für das ') + room.n, first]);
  if (rest.length) groups.push([!first.length ? '' : inventory ? 'Weitere Stücke im Inventar' : tab === 'moebel' ? 'Weitere Möbel' : 'Weitere Einrichtung', rest]);
  if (inventory) {
    const used = vzOwn().filter(r => !inStoredGift(r)).map(r => inIt('v' + r));
    if (used.length) groups.push(['Bereits aufgestellte Geschenke', used]);
  }
  return groups;
}
function inGroupTiles(groups) {
  return groups.map(([title, items]) => (title ? '<h4 class="in-room-title">' + esc(title) + '</h4>' : '') +
    items.map(inKach).join('')).join('');
}
