// Taler und Grundstück
const COIN = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10.5" fill="#f5b301" stroke="#b7791f" stroke-width="1.5"/><circle cx="12" cy="12" r="7.2" fill="none" stroke="#fde68a" stroke-width="1.4"/><path d="M8.6 9.2h6.8M12 9.2v6.6" stroke="#8a5a00" stroke-width="2" stroke-linecap="round"/></svg>';
const MOON = '<svg class="coin ncoin" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10.5" fill="#3730a3" stroke="#1e1b4b" stroke-width="1.5"/><circle cx="12" cy="12" r="7.6" fill="none" stroke="#6366f1" stroke-width="1.1"/><path d="M11.07 6.8A5.2 5.2 0 1 0 15.67 14.28A4.4 4.4 0 0 1 11.07 6.8z" fill="#fde68a"/><circle cx="16.6" cy="8" r="1.05" fill="#fef3c7"/></svg>';
const MOONI = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="currentColor"/></svg>';
const SHOP = [
  {g: 'haus', id: 'fund', n: 'Fundament', a: 'das Fundament', p: 10, v: 'gegossen', i: 'gießen', d: 'Damit steht dein Haus auf festem Grund.'},
  {g: 'haus', id: 'walls', n: 'Wände', a: 'die Wände', p: 40, v: 'gebaut', i: 'bauen', d: 'Vier Wände für dein Haus.', req: 'fund'},
  {g: 'haus', id: 'roof', n: 'Dach', a: 'das Dach', p: 50, v: 'gedeckt', i: 'decken', d: 'Hält Regen und Schnee ab.', req: 'walls'},
  {g: 'haus', id: 'door', n: 'Haustür', a: 'die Haustür', p: 20, v: 'eingebaut', i: 'einbauen', d: 'Eine Tür mit Messingknauf. Dahinter richtest du deine Zimmer ein.', req: 'walls'},
  {g: 'haus', id: 'win', n: 'Fenster', a: 'die Fenster', p: 30, v: 'eingebaut', i: 'einbauen', d: 'Abends brennt Licht darin.', req: 'walls'},
  {g: 'haus', id: 'chim', n: 'Schornstein', a: 'den Schornstein', p: 20, v: 'gebaut', d: 'Für gemütliche Winterabende.', req: 'roof'},
  {g: 'haus', id: 'solar', n: 'Solarmodule', a: 'die Solarmodule', p: 70, v: 'montiert', d: 'Grüner Strom vom eigenen Dach.', req: 'roof'},
  {g: 'garten', id: 'grass', n: 'Rasen', a: 'den Rasen', p: 10, v: 'gesät', d: 'Aus der Baustelle wird ein Garten.'},
  {g: 'garten', id: 'path', n: 'Gartenweg', a: 'den Gartenweg', p: 20, v: 'angelegt', d: 'Trittsteine bis zur Haustür.'},
  {g: 'garten', id: 'hedge', n: 'Hecke', a: 'die Hecke', p: 30, v: 'gepflanzt', d: 'Grün und blickdicht.'},
  {g: 'garten', id: 'tree', n: 'Apfelbaum', a: 'den Apfelbaum', p: 60, v: 'gepflanzt', i: 'pflanzen', d: 'Spendet Schatten und Äpfel.'},
  {g: 'garten', id: 'veg', n: 'Gemüsebeet', a: 'das Gemüsebeet', p: 40, v: 'angelegt', d: 'Salat und Möhren zum Ernten.'},
  {g: 'garten', id: 'pond', n: 'Teich', a: 'den Teich', p: 70, v: 'angelegt', i: 'anlegen', d: 'Mit Seerosen und Schilf.'},
  {g: 'garten', id: 'fence', n: 'Gartenzaun', a: 'den Gartenzaun', p: 35, v: 'gebaut', i: 'bauen', d: 'Ein weißer Lattenzaun mit Tor.'},
  {g: 'schmuck', id: 'flowers', n: 'Blumenbeet', a: 'das Blumenbeet', p: 25, v: 'angelegt', d: 'Bunte Blüten vor dem Haus.'},
  {g: 'schmuck', id: 'boxes', n: 'Blumenkästen', a: 'die Blumenkästen', p: 20, v: 'angebracht', d: 'Blüten unter den Fenstern.', req: 'win'},
  {g: 'schmuck', id: 'bench', n: 'Gartenbank', a: 'die Gartenbank', p: 30, v: 'aufgestellt', d: 'Für die Pause nach einer Einheit.'},
  {g: 'schmuck', id: 'lamp', n: 'Laterne', a: 'die Laterne', p: 25, v: 'aufgestellt', d: 'Leuchtet abends am Weg.'},
  {g: 'schmuck', id: 'bird', n: 'Vogelhaus', a: 'das Vogelhaus', p: 20, v: 'aufgehängt', d: 'Hängt im Apfelbaum.', req: 'tree'}
];
// Nachtschätze: nur mit Nachttalern zu kaufen, und Nachttaler gibt es nur fürs weggelegte Handy
const NSHOP = [
  {g: 'nacht', night: true, id: 'fly', n: 'Glühwürmchen', a: 'die Glühwürmchen', p: 20, v: 'angesiedelt', d: 'Tanzen ab der Abschaltzeit über dem Rasen.'},
  {g: 'nacht', night: true, id: 'moonfl', n: 'Mondblumen', a: 'die Mondblumen', p: 25, v: 'gepflanzt', d: 'Weiße Blüten vor dem Haus, die sich erst nachts öffnen.'},
  {g: 'nacht', night: true, id: 'cat', n: 'Katze', a: 'die Katze', p: 30, v: 'eingezogen', d: 'Sitzt tagsüber im Garten. Abends läuft sie durch die Tierklappe ins Haus und schläft am Fenster.'},
  {g: 'nacht', night: true, id: 'lights', n: 'Lichterkette', a: 'die Lichterkette', p: 40, v: 'aufgehängt', d: 'Bunte Lichter unter dem Dach, die abends leuchten.', req: 'roof'},
  {g: 'nacht', night: true, id: 'owl', n: 'Eule', a: 'die Eule', p: 45, v: 'eingezogen', d: 'Döst tagsüber im Apfelbaum. Nachts sind ihre Augen offen.', req: 'tree'},
  {g: 'nacht', night: true, id: 'scope', n: 'Teleskop', a: 'das Teleskop', p: 60, v: 'aufgestellt', d: 'Steht neben dem Haus und zeigt zum Mond.'},
  {g: 'nacht', night: true, id: 'fount', n: 'Mondbrunnen', a: 'den Mondbrunnen', p: 80, v: 'gebaut', d: 'Ein Brunnen mit Mondsichel. Nachts schimmert das Wasser.'},
  {g: 'nacht', night: true, id: 'aurora', n: 'Polarlicht', a: 'das Polarlicht', p: 100, v: 'freigeschaltet', d: 'Grüne und violette Schleier am Nachthimmel.'}
];
// Ausbau: große Teile zum Weiterbauen, damit auch die Taler einer langen Lernserie ein Ziel haben.
const XSHOP = [
  {g: 'ausbau', id: 'gnome', n: 'Gartenzwerg', a: 'den Gartenzwerg', p: 60, v: 'aufgestellt', d: 'Passt mit roter Mütze und Laterne auf deinen Garten auf.'},
  {g: 'ausbau', id: 'arch', n: 'Rosenbogen', a: 'den Rosenbogen', p: 100, v: 'aufgebaut', d: 'Kletterrosen über deinem Gartentor.', req: 'fence'},
  {g: 'ausbau', id: 'heck', n: 'Hohe Hecke', a: 'die hohe Hecke', p: 120, v: 'gepflanzt', i: 'pflanzen', d: 'Ersetzt deinen Zaun: hinten und an den Seiten hoch und dicht, vorn niedriger, damit du den Garten siehst.', req: 'fence'},
  {g: 'ausbau', id: 'ducks', n: 'Entenfamilie', a: 'die Entenfamilie', p: 140, v: 'eingezogen', d: 'Eine Ente und drei Küken schwimmen auf dem Teich.', req: 'pond'},
  {g: 'ausbau', id: 'dog', n: 'Hund mit Hütte', a: 'den Hund mit Hütte', p: 180, v: 'eingezogen', i: 'kaufen', d: 'Läuft zwischen Hütte und Haus hin und her und bellt Wildschweine an.'},
  {g: 'ausbau', id: 'wurf', n: 'Ballwurfmaschine', a: 'die Ballwurfmaschine', p: 200, v: 'aufgestellt', i: 'aufstellen', get d() { return owns('dog2') ? 'Steht hinter der Hundehütte und wirft Bälle. Deine Hunde rennen hinterher und bringen sie zurück. Tipp sie an, um sie an- oder auszuschalten.' : 'Steht hinter der Hundehütte und wirft Bälle. Dein Hund rennt hinterher und bringt sie zurück. Tipp sie an, um sie an- oder auszuschalten.'; }, req: 'dog'},
  {g: 'ausbau', id: 'dog2', n: 'Golden Retriever', a: 'den Golden Retriever', p: 220, v: 'eingezogen', d: 'Dein zweiter Hund. Die Hütte wird zum Doppelhaus, und alle drei Minuten spielen die beiden.', req: 'dog'},
  {g: 'ausbau', id: 'dormer', n: 'Dachgaube', a: 'die Dachgaube', p: 250, v: 'eingebaut', d: 'Macht das Dachzimmer höher und heller, mit einem großen Fenster nach vorn.', req: 'roof'},
  {g: 'ausbau', id: 'rainbow', n: 'Regenbogen', a: 'den Regenbogen', p: 300, v: 'freigeschaltet', d: 'Spannt sich über dein Haus. Nachts leuchtet er blass im Mondlicht.'},
  {g: 'ausbau', id: 'treeh', n: 'Baumhaus', a: 'das Baumhaus', p: 400, v: 'gebaut', d: 'Mit Leiter und Wimpeln oben im Apfelbaum.', req: 'tree'},
  {g: 'ausbau', id: 'mill', n: 'Windmühle', a: 'die Windmühle', p: 500, v: 'gebaut', d: 'Ihre Flügel drehen sich hinter dem Zaun.'},
  {g: 'ausbau', id: 'balloon', n: 'Heißluftballon', a: 'den Heißluftballon', p: 650, v: 'gestartet', d: 'Schwebt über deinem Haus und glüht am Abend.'},
  {g: 'ausbau', id: 'tower', n: 'Turm', a: 'den Turm', p: 800, v: 'gebaut', d: 'Ein Turm mit eigenem Zimmer. Eine Tür führt vom Dachzimmer hinüber, und das Dachzimmer wird noch höher.', req: 'roof'},
  {g: 'ausbau', id: 'castle', n: 'Schloss', a: 'das Schloss', p: 1100, v: 'gebaut', i: 'bauen', d: 'Steht auf dem Berg über dem Dorf.'},
  {g: 'ausbau', id: 'dragon', n: 'Drache', a: 'den Drachen', p: 1500, v: 'eingezogen', d: 'Ein freundlicher Drache, der über dem Schloss fliegt.', req: 'castle'}
];
const TSHOP = SHOP.concat(XSHOP), ALL = TSHOP.concat(NSHOP);
const ITEM = {};
ALL.forEach(it => { ITEM[it.id] = it; });
const balOf = it => (it.night ? S.ncoins : S.coins);
const curOf = it => (it.night ? 'Nachttaler' : 'Taler');
// große Beträge mit Punkt: 1.500
const tsd = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const SHOPG = [['haus', 'Haus bauen'], ['garten', 'Garten anlegen'], ['schmuck', 'Verschönern']];
const PAINT = {
  wall: [['weiss', 'Weiß', '#f4f1ea'], ['salbei', 'Salbeigrün', '#b5d3ae'], ['sonne', 'Sonnengelb', '#f6d77f'], ['himmel', 'Himmelblau', '#b3d1ee'], ['ziegel', 'Ziegelrot', '#d4876a'], ['sand', 'Sand', '#ead8b8'], ['rose', 'Altrosa', '#e6b6b0'], ['schwede', 'Schwedenrot', '#a8433a'], ['tauben', 'Taubenblau', '#86a1b8'], ['lavendel', 'Lavendel', '#c6b9df'], ['anthrazit', 'Anthrazit', '#616976']],
  roof: [['rot', 'Ziegelrot', '#b4533a'], ['schiefer', 'Schiefergrau', '#4b5563'], ['moos', 'Moosgrün', '#3f6f46'], ['schwarz', 'Anthrazit', '#323844'], ['braun', 'Braun', '#7d5338'], ['blau', 'Blau', '#456a98'], ['kupfer', 'Kupfergrün', '#5c9a88'], ['sand', 'Sandgelb', '#c99f58']]
};
const PAINTP = 15;
let coinFx = null;
const owns = id => !!(S.plot && S.plot.own[id]);
const avail = it => !owns(it.id) && (!it.req || owns(it.req));
// Taler nach Aufgabenzeit: 10 je 20 Minuten (2026-12-20), ohne Angabe 10; eingehaltene Frist bringt 5 mehr
const DURS = [20, 30, 40, 60, 80, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480];
const onTime = x => !!(x.dl && today() <= x.dl);
const baseReward = x => (x.dur ? Math.max(5, Math.round(x.dur / 2)) : 10);
// unitPaid enthält Teilzahlungen bis zum Abschluss. paid bleibt der Endbetrag
// für Chronik und Wiederöffnen. Der Fristbonus wird erst am Ende fällig.
const reward = x => Math.max(0,baseReward(x)-(x.unitPaid||0)) + (onTime(x) ? 5 : 0);
function payUnit(x,worked) {
  if (!x?.dur || x.paid || x.done) return 0;
  // Einmal über alle Einheiten abrunden, damit Aufteilen keine Taler erzeugt.
  const due=Math.floor(baseReward(x)*Math.min(worked,x.dur)/x.dur);
  const n=due-(x.unitPaid||0);
  if (n<=0) return 0;
  x.unitPaid=due;
  earn(n,x.title+' · Einheit');
  return n;
}
function durOpts(v, kurz) {
  v = +v || 0;
  const list = v && !DURS.includes(v) ? [...DURS, v].sort((a, b) => a - b) : DURS;
  return '<option value="">' + (kurz ? 'ohne Dauer' : 'nicht festgelegt (10 Taler)') + '</option>' + list.map(m => '<option value="' + m + '"' + (m === v ? ' selected' : '') + '>' + dur(m) + (kurz ? '' : ' (' + baseReward({dur: m}) + ' Taler)') + '</option>').join('');
}
// Dauer wählen (v41g): Knopf, unter dem eine kleine Liste zum Scrollen aufklappt. Das Auswahlfeld bleibt als Wert dahinter,
// deshalb lesen alle Formulare weiter #q-dur, #t-dur und #e-dur. id Auswahlfeld, v Minuten, kurz ohne Taler im Text
const duTx = v => (+v ? dur(+v) : 'ohne Dauer');
function durFld(id, v, kurz) {
  v = +v || 0;
  return '<div class="dusel"><select id="' + id + '" tabindex="-1" aria-hidden="true">' + durOpts(v, kurz) + '</select><button type="button" class="dubtn" id="' + id + '-b" aria-haspopup="listbox" aria-expanded="false" aria-label="Dauer: ' + duTx(v) + '"><span>' + duTx(v) + '</span><svg viewBox="0 0 12 8" aria-hidden="true" focusable="false"><path d="M1.5 1.5 6 6l4.5-4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>';
}
let duO = null; // offene Liste {b Knopf, s Auswahlfeld, l Liste, i Zeile unter der Tastatur, t getippte Ziffern, tt Zeit davon}
function duAuf(b) {
  if (duO) duZu();
  const s = b.previousElementSibling, l = document.createElement('div'); l.className = 'dulist'; l.id = b.id + 'l'; l.tabIndex = -1; l.setAttribute('role', 'listbox'); l.setAttribute('aria-label', 'Dauer');
  l.innerHTML = [...s.options].map((o, i) => '<div class="duo" role="option" id="' + l.id + i + '" data-i="' + i + '" aria-selected="' + o.selected + '"><span>' + duTx(o.value) + '</span><small>' + baseReward({dur: +o.value}) + ' Taler</small></div>').join('');
  b.parentNode.appendChild(l); b.setAttribute('aria-expanded', 'true'); b.setAttribute('aria-controls', l.id);
  duO = {b, s, l, i: s.selectedIndex, t: '', tt: 0}; duPl(); duZeig(s.selectedIndex, true); l.focus({preventScroll: true});
}
// unter den Knopf, ohne Platz dort darüber. Ein Rest der nächsten Zeile bleibt sichtbar, daran sieht man, dass es weitergeht
function duPl() {
  const {b, l} = duO; if (!b.isConnected) { duO = null; return; }
  const r = b.getBoundingClientRect(), W = document.documentElement.clientWidth, z = l.firstElementChild.offsetHeight || 40, w = Math.min(Math.max(r.width, 196), W - 16);
  const un = innerHeight - r.bottom - 14, ob = r.top - 14, voll = z * 5.5 + 10, hoch = un < voll && ob > un, h = Math.max(z * 2.5, Math.min(voll, hoch ? ob : un));
  l.style.width = w + 'px'; l.style.maxHeight = h + 'px'; l.style.left = l.style.top = '0px'; const o = l.getBoundingClientRect(); l.style.left = Math.max(8, Math.min(W - w - 8, r.left)) - o.left + 'px'; l.style.top = (hoch ? r.top - 6 - o.height : r.bottom + 6) - o.top + 'px';
}
function duZeig(i, mitte) {
  const {l} = duO, n = l.children.length, e = l.children[duO.i = Math.max(0, Math.min(n - 1, i))]; [...l.children].forEach(c => c.classList.toggle('an', c === e)); l.setAttribute('aria-activedescendant', e.id);
  const y = e.offsetTop, h = e.offsetHeight, H = l.clientHeight; if (mitte) l.scrollTop = y - 2 * h - 5; else if (y < l.scrollTop + 4) l.scrollTop = y - 5; else if (y + h > l.scrollTop + H - 4) l.scrollTop = y + h - H + 5;
}
function duZu(fok) { const o = duO; duO = null; if (!o) return; o.l.remove(); o.b.setAttribute('aria-expanded', 'false'); o.b.removeAttribute('aria-controls'); if (fok && o.b.isConnected) o.b.focus({preventScroll: true}); }
function duNimm(i) {
  const {s, b} = duO, id = b.id, neu = s.selectedIndex !== i; duZu(true); if (!neu) return;
  s.selectedIndex = i; s.dispatchEvent(new Event('change', {bubbles: true})); const n = g$(id); if (n) n.focus({preventScroll: true});
}
const duNeu = s => { const b = s.nextElementSibling; b.firstElementChild.textContent = duTx(s.value); b.setAttribute('aria-label', 'Dauer: ' + duTx(s.value)); };
function duKey(e) {
  if (!duO) { const b = e.target instanceof Element && e.target.closest('.dubtn'); if (b && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); duAuf(b); } return; }
  const k = e.key, i = duO.i, n = duO.l.children.length; if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (k === 'Tab') { duZu(true); return; }
  e.stopPropagation(); const z = {ArrowDown: i + 1, ArrowUp: i - 1, PageDown: i + 5, PageUp: i - 5, Home: 0, End: n - 1}[k];
  if (z != null) { e.preventDefault(); duZeig(z); } else if (k === 'Enter' || k === ' ') { e.preventDefault(); duNimm(i); } else if (k === 'Escape') { e.preventDefault(); duZu(true); }
  // Ziffern springen zur ersten passenden Dauer, „4“ zu 40 Min, noch einmal „4“ zu 4 Std
  else if (/^\d$/.test(k)) { const t = performance.now(), m = (t - duO.tt < 900 ? duO.t : '') + k, tx = [...duO.l.children].map(c => c.firstElementChild.textContent), f = q => { for (let j = 1; j <= n; j++) if (tx[(i + j) % n].startsWith(q)) return (i + j) % n; return -1; }; let j = m.length > 1 ? tx.findIndex(x => x.startsWith(m)) : -1; duO.t = j < 0 ? k : m; duO.tt = t; if (j < 0) j = f(k); if (j >= 0) duZeig(j); }
}
let duStop = 0; // der Tipp daneben schließt nur die Liste, nicht gleich das ganze Fenster
function duInit() {
  document.addEventListener('click', e => {
    const t = e.target instanceof Element ? e.target : null, o = t && t.closest('.duo'), b = t && t.closest('.dubtn');
    if (o && duO) { e.stopPropagation(); duNimm(+o.dataset.i); return; }
    if (b) { duStop = 0; e.stopPropagation(); if (duO && duO.b === b) duZu(true); else duAuf(b); return; }
    if (duStop && performance.now() - duStop < 700 && t && t.id === 'ov') { e.stopPropagation(); e.preventDefault(); } duStop = 0;
  }, true);
  document.addEventListener('pointerdown', e => { if (duO && !duO.l.contains(e.target) && !duO.b.contains(e.target)) { duZu(); duStop = performance.now(); } }, true);
  document.addEventListener('pointermove', e => { const o = duO && e.pointerType === 'mouse' && e.target instanceof Element && e.target.closest('.duo'); if (o && +o.dataset.i !== duO.i) { duO.i = +o.dataset.i; [...duO.l.children].forEach(c => c.classList.toggle('an', c === o)); duO.l.setAttribute('aria-activedescendant', o.id); } });
  document.addEventListener('keydown', duKey, true);
  document.addEventListener('change', e => { if (e.target instanceof Element && e.target.matches('.dusel select')) duNeu(e.target); }, true);
  document.addEventListener('focusin', e => { if (e.target instanceof Element && e.target.matches('.dusel select')) e.target.nextElementSibling.focus({preventScroll: true}); });
  document.addEventListener('scroll', e => { if (duO && e.target !== duO.l) duPl(); }, true); addEventListener('resize', () => { if (duO) duPl(); });
}
