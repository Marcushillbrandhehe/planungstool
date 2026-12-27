// --- Grundstück von oben (v78): Bauansicht von schräg oben wie in einem Lebenssimulator. Man zieht Zimmer und Wände auf, setzt Türen, Fenster und Zäune,
// verlegt Böden, stellt Pflanzen und Möbel hin, baut bis zu drei Stockwerke und kauft auf jeder Seite Fläche dazu. Alles liegt nur auf dem Gerät (S.vo).
// S.vo = {v 1, b [x0, y0, x1, y1] Grenzen in Feldern zu einem Meter, n so oft wurde Fläche gekauft,
// w Wände und Zäune je Kante 'l,x,y,d' zu [Art, Farbe Seite A, Farbe Seite B, Öffnung], d 0 läuft von x nach x+1, d 1 von y nach y+1, A ist die Seite mit dem kleineren y oder x,
// f Böden je Feld 'l,x,y', o Dinge [Kennung, Stockwerk, X, Y, Drehung, Farbe, Höhe] in cm, r Dächer [x, y, Form, Farbe] für das Haus über diesem Feld,
// l Lager je Kennung, m gekaufte Beläge, g Teile des Grundstücks von vorn, die schon mitgekommen sind}
const VOC = 100, VOH = 240, VOT = 6, VOMAX = 32, VOLV = 3, VOOM = 400; // Feld und Stockwerk in cm, halbe Wanddicke, längste Seite, Stockwerke, Dinge höchstens
// Eigene Wände (v80), Muster in dach.js. Danach die Gruppen für den Shop
const VOWO = [['lattung', 'Holzlattung', '#b98a5e', 'eig'], ['klinkr', 'Roter Klinker', '#a8553f', 'eig'], ['fachw', 'Fachwerk', '#f7efdd', 'eig'], ['schind', 'Schindeln', '#7f97a8', 'eig'], ['beton', 'Sichtbeton', '#c4c6c6', 'eig'], ['metro', 'Metrofliesen', '#fbfcfb', 'eig'], ['badbl', 'Blaue Fliesen', '#7fb8cc', 'eig'], ['geo', 'Dreiecke', '#e9c9a8', 'eig'], ['dschun', 'Dschungel', '#e6efe0', 'eig'], ['bunt', 'Bunte Punkte', '#fbf6ea', 'eig']];
const VOFO = [['dunkel', 'Dunkle Dielen', '#4f3a30', 'eig'], ['grau', 'Graue Dielen', '#a9a39a', 'eig'], ['marmor', 'Marmor', '#f1f1ef', 'eig'], ['sechs', 'Sechseckfliesen', '#5f7f8a', 'eig'], ['mosaik', 'Mosaik', '#5fa9b4', 'eig'], ['teppr', 'Roter Teppichboden', '#a8504f', 'eig'], ['teppg', 'Grüner Teppichboden', '#7f9f80', 'eig']];
const VOWALL = PAINT.wall.map(p => ['p' + p[0], 'Putz ' + p[1], p[2], '']).concat(INWALL, VOWO), VOWF = {}; VOWALL.forEach(w => { VOWF[w[0]] = w; });
// Beläge fürs Freie: Kennung, Name, Grundfarbe, Preis (einmal, danach kostenlos), Wasser
const VOGRD = [['platte', 'Steinplatten', '#cfcabd', 15], ['kies', 'Kies', '#d3c8b2', 15], ['deck', 'Holzterrasse', '#b98a5c', 15], ['klinker', 'Pflaster', '#b5715a', 15], ['sand', 'Sand', '#ecd9a8', 15], ['erde', 'Beeterde', '#7a5a42', 15], ['asphalt', 'Einfahrt', '#7d828a', 15], ['wiese', 'Blumenwiese', '#8fbe6c', 20], ['teich', 'Teich', '#5fa9c4', 40, 1], ['pool', 'Pool', '#4fc3de', 120, 1]];
const VOFF = {}; INFLOOR.concat(VOFO).forEach(f => { VOFF[f[0]] = f; }); VOGRD.forEach(f => { VOFF[f[0]] = f; });
const voNass = id => id === 'teich' || id === 'pool';
Object.assign(INC, {
  vb: [['Bunt', '#e8697f'], ['Weiß', '#f7f3ea'], ['Gelb', '#f0b43c'], ['Lila', '#a77cc9'], ['Rot', '#d2453d'], ['Blau', '#6f9ad8']],
  vs: [['Rot', '#cf5148'], ['Creme', '#f0e4c8'], ['Grün', '#4f9468'], ['Blau', '#4f7fb5'], ['Gelb', '#eab63f'], ['Grau', '#8b919c']]
});
// Was es zum Bauen gibt. k: r Zimmer, w Wand, o Öffnung, z Zaun, t Tor, a Abreißen, d Dach, f Fläche, s Treppe. p Preis je Stück oder Meter
const VOBAU = [
  {id: 'zimmer', k: 'r', n: 'Zimmer', p: 3, m: 1, tx: 'Zieh im Bild ein Rechteck auf. Die Wände entstehen rundherum, der Boden kommt dazu.'},
  {id: 'wand', k: 'w', n: 'Wand', p: 3, m: 1, tx: 'Zieh eine Linie. So teilst du Zimmer oder baust Erker und Winkel.'},
  {id: 'tuer', k: 'o', n: 'Haustür', p: 15, tx: 'Tipp auf eine Wand. Ein zweiter Tipp nimmt die Tür wieder heraus.'},
  {id: 'ztuer', k: 'o', n: 'Zimmertür', p: 12, tx: 'Tipp auf eine Wand. Ein zweiter Tipp nimmt die Tür wieder heraus.'},
  {id: 'gtuer', k: 'o', n: 'Terrassentür', p: 20, tx: 'Eine Tür ganz aus Glas. Tipp auf eine Wand.'},
  {id: 'bogen', k: 'o', n: 'Durchgang', p: 8, tx: 'Ein offener Bogen zwischen zwei Zimmern. Tipp auf eine Wand.'},
  {id: 'fen', k: 'o', n: 'Fenster', p: 12, tx: 'Mit Sprossen. Tipp auf eine Wand.'},
  {id: 'gross', k: 'o', n: 'Panoramafenster', p: 20, tx: 'Vom Boden bis zur Decke, am schönsten mehrere nebeneinander. Tipp auf eine Wand.'},
  {id: 'rund', k: 'o', n: 'Rundes Fenster', p: 12, tx: 'Wie ein Bullauge. Tipp auf eine Wand.'},
  {id: 'laden', k: 'o', n: 'Fenster mit Läden', p: 16, tx: 'Mit grünen Klappläden. Tipp auf eine Wand.'},
  {id: 'blumf', k: 'o', n: 'Fenster mit Blumen', p: 18, tx: 'Mit einem Blumenkasten davor. Tipp auf eine Wand.'},
  {id: 'rbog', k: 'o', n: 'Bogenfenster', p: 16, tx: 'Oben rund. Tipp auf eine Wand.'},
  {id: 'band', k: 'o', n: 'Oberlicht', p: 10, tx: 'Schmal und hoch oben. Darunter bleibt Platz für Schrank oder Sofa.'},
  {id: 'schlitz', k: 'o', n: 'Schmales Fenster', p: 10, tx: 'Hoch und schlank, schön neben der Haustür. Tipp auf eine Wand.'},
  {id: 'buntg', k: 'o', n: 'Buntglasfenster', p: 24, tx: 'Wirft Farbe ins Zimmer. Tipp auf eine Wand.'},
  {id: 'ltuer', k: 'o', n: 'Landhaustür', p: 20, tx: 'Zweigeteilt, mit Fenster oben. Tipp auf eine Wand.'},
  {id: 'mtuer', k: 'o', n: 'Moderne Haustür', p: 22, tx: 'Dunkel, mit einem langen Glasstreifen. Tipp auf eine Wand.'},
  {id: 'stuer', k: 'o', n: 'Schiebetür', p: 14, tx: 'Läuft auf einer Schiene. Tipp auf eine Wand.'},
  {id: 'treppe', k: 's', n: 'Treppe', p: 40, tx: 'Führt ins nächste Stockwerk. Dort bleibt darüber von selbst ein Loch im Boden.'},
  {id: 'dach', k: 'd', n: 'Dach', p: 0, tx: 'Das Dach wächst von selbst mit. Such dir Form und Farbe aus.'},
  {id: 'latte', k: 'z', n: 'Lattenzaun', p: 2, m: 1, tx: 'Zieh eine Linie im Bild.'},
  {id: 'hecke', k: 'z', n: 'Hecke', p: 3, m: 1, tx: 'Zieh eine Linie im Bild.'},
  {id: 'mauer', k: 'z', n: 'Mauer', p: 4, m: 1, tx: 'Kniehoch aus Naturstein. Zieh eine Linie im Bild.'},
  {id: 'gelaend', k: 'z', n: 'Geländer', p: 2, m: 1, tx: 'Für Balkon und Dachterrasse. Zieh eine Linie im Bild.'},
  {id: 'metal', k: 'z', n: 'Metallzaun', p: 3, m: 1, tx: 'Schwarz und schlank. Zieh eine Linie im Bild.'},
  {id: 'sicht', k: 'z', n: 'Sichtschutz', p: 4, m: 1, tx: 'Hoch und aus Holz, für die ruhige Ecke. Zieh eine Linie im Bild.'},
  {id: 'halb', k: 'z', n: 'Halbe Wand', p: 2, m: 1, tx: 'Hüfthoch, teilt ein Zimmer, ohne es zu schließen. Zieh eine Linie im Bild.'},
  {id: 'glasg', k: 'z', n: 'Glasgeländer', p: 4, m: 1, tx: 'Für den freien Blick vom Balkon. Zieh eine Linie im Bild.'},
  {id: 'tor', k: 't', n: 'Gartentor', p: 8, tx: 'Tipp auf einen Zaun, eine Hecke oder eine Mauer.'},
  {id: 'pip', k: 'e', n: 'Pipette', p: 0, tx: 'Tipp auf etwas im Bild. Schon hast du genau das in der Hand: Möbel, Tapete, Boden, Tür oder Zaun.'},
  {id: 'weg', k: 'a', n: 'Abreißen', p: 0, tx: 'Tipp auf etwas oder fahr darüber. Alles kommt ins Lager und lässt sich kostenlos wieder aufbauen.'},
  {id: 'land', k: 'f', n: 'Mehr Fläche', p: 0, tx: 'Tipp auf ein Plus am Rand. Dort kommen zwei Meter auf der ganzen Länge dazu.'}
];
const VOB = {}; VOBAU.forEach(b => { VOB[b.id] = b; });
// Pflanzen und Dinge für draußen, Felder wie bei den Möbeln (INI)
const VOI = [
  {g: 'garten', id: 'apfel', n: 'Apfelbaum', p: 25, w: 150, d: 150, cw: 50, h: 330, tx: 'Blüht im Frühling und trägt im Herbst.'},
  {g: 'garten', id: 'laubb', n: 'Laubbaum', p: 20, w: 160, d: 160, cw: 50, h: 380, tx: 'Wechselt mit der Jahreszeit die Farbe.'},
  {g: 'garten', id: 'birke', n: 'Birke', p: 20, w: 120, d: 120, cw: 40, h: 360, tx: 'Schlank, mit weißer Rinde.'},
  {g: 'garten', id: 'fichte', n: 'Fichte', p: 20, w: 150, d: 150, cw: 60, h: 360, tx: 'Das ganze Jahr grün.'},
  {g: 'garten', id: 'busch', n: 'Busch', p: 8, w: 90, d: 80, h: 80, tx: 'Füllt jede Ecke.'},
  {g: 'garten', id: 'kugel', n: 'Buchskugel', p: 10, w: 60, d: 60, h: 66, tx: 'Rund geschnitten, passt neben die Haustür.'},
  {g: 'garten', id: 'rosen', n: 'Rosenstrauch', p: 12, c: 'vb', w: 70, d: 70, h: 80, tx: 'In sechs Farben.'},
  {g: 'garten', id: 'beet', n: 'Blumenbeet', p: 12, c: 'vb', w: 190, d: 90, h: 36, ro: 2, tx: 'In sechs Farben, von einer Steinkante eingefasst.'},
  {g: 'garten', id: 'sonne', n: 'Sonnenblumen', p: 10, w: 90, d: 40, h: 190, ro: 2, tx: 'Wachsen am liebsten an der Hauswand.'},
  {g: 'garten', id: 'ziergr', n: 'Ziergras', p: 6, w: 50, d: 50, h: 80, tx: 'Bewegt sich hübsch neben Teich und Terrasse.'},
  {g: 'garten', id: 'hoch', n: 'Hochbeet', p: 20, w: 190, d: 90, h: 60, ro: 2, tx: 'Mit Salat, Möhren und Tomaten.'},
  {g: 'garten', id: 'fels', n: 'Findling', p: 6, w: 80, d: 60, h: 46, ro: 2, tx: 'Ein großer Stein für Teich und Beet.'},
  {g: 'garten', id: 'rbogen', n: 'Rosenbogen', p: 25, c: 'vb', w: 130, d: 50, h: 230, ro: 2, tx: 'Zum Hindurchgehen, am schönsten über einem Weg.'},
  {g: 'garten', id: 'glash', n: 'Gewächshaus', p: 80, w: 260, d: 200, h: 220, ro: 2, tx: 'Hier wird es auch im Winter grün.'},
  {g: 'garten', id: 'seer', n: 'Seerosen', p: 8, w: 90, d: 70, h: 12, na: 1, ro: 2, tx: 'Schwimmen auf Teich und Pool.'},
  {g: 'garten', id: 'enten', n: 'Entenfamilie', p: 20, w: 90, d: 60, h: 30, na: 1, ro: 2, tx: 'Wohnt auf dem Wasser.'},
  {g: 'aussen', id: 'gbank', n: 'Gartenbank', p: 15, c: 'h', w: 150, d: 56, h: 84, ro: 4, tx: 'Für die Pause zwischen zwei Einheiten.'},
  {g: 'aussen', id: 'gtisch', n: 'Tisch mit Sonnenschirm', p: 35, c: 'vs', w: 200, d: 200, cw: 170, h: 250, tx: 'Mit vier Hockern.'},
  {g: 'aussen', id: 'liege', n: 'Liegestuhl', p: 20, c: 'vs', w: 70, d: 170, h: 70, ro: 4, tx: 'Erst die Aufgabe, dann die Sonne.'},
  {g: 'aussen', id: 'grill', n: 'Grill', p: 25, w: 80, d: 60, h: 100, ro: 4, tx: 'Für den Abend mit der Lerngruppe.'},
  {g: 'aussen', id: 'feuer', n: 'Feuerstelle', p: 25, w: 120, d: 120, h: 40, li: [[0, 0, 30, 230, 1]], tx: 'Mit Steinring. Abends brennt sie.'},
  {g: 'aussen', id: 'latern', n: 'Gartenlaterne', p: 15, w: 34, d: 34, h: 230, li: [[0, 0, 200, 260, 0]], tx: 'Leuchtet, sobald es dämmert.'},
  {g: 'aussen', id: 'wegl', n: 'Wegleuchte', p: 8, w: 20, d: 20, h: 60, li: [[0, 0, 50, 120, 0]], tx: 'Klein und warm, für Wege und Treppen.'},
  {g: 'aussen', id: 'pavi', n: 'Pavillon', p: 90, c: 'vs', w: 300, d: 300, h: 300, tx: 'Ein Dach auf vier Pfosten. Darunter ist Platz.', luft: 1},
  {g: 'aussen', id: 'brunn', n: 'Springbrunnen', p: 60, w: 180, d: 180, h: 130, tx: 'Drei Schalen, aus denen Wasser läuft.'},
  {g: 'aussen', id: 'whirl', n: 'Whirlpool', p: 90, w: 200, d: 200, h: 84, tx: 'Blubbert auf der Terrasse.'},
  {g: 'aussen', id: 'schauk', n: 'Schaukel', p: 30, c: 'vs', w: 230, d: 130, h: 220, ro: 2, tx: 'Zwei Sitze nebeneinander.'},
  {g: 'aussen', id: 'tramp', n: 'Trampolin', p: 45, w: 260, d: 260, h: 80, tx: 'Bewegung macht den Kopf frei.'},
  {g: 'aussen', id: 'sandk', n: 'Sandkasten', p: 20, w: 170, d: 170, h: 26, ro: 2, tx: 'Mit Eimer, Schaufel und einer Burg.'},
  {g: 'aussen', id: 'vogelh', n: 'Vogelhaus', p: 10, w: 40, d: 40, h: 170, ro: 4, tx: 'Auf einem Pfahl, damit die Katze nicht hinkommt.'},
  {g: 'aussen', id: 'zwerg', n: 'Gartenzwerg', p: 10, w: 34, d: 34, h: 70, tx: 'Hält die Stellung.'},
  {g: 'aussen', id: 'brief', n: 'Briefkasten', p: 8, c: 'vs', w: 34, d: 50, h: 120, ro: 4, tx: 'Gehört ans Gartentor.'},
  {g: 'aussen', id: 'hhuett', n: 'Hundehütte', p: 30, c: 'vs', w: 110, d: 130, h: 120, ro: 4, tx: 'Trocken und gemütlich.'},
  {g: 'aussen', id: 'rad', n: 'Fahrrad', p: 25, c: 'vs', w: 170, d: 40, h: 104, ro: 2, tx: 'Steht bereit für den Weg zur Uni.'},
  {g: 'aussen', id: 'auto', n: 'Kleinwagen', p: 200, c: 'vs', w: 170, d: 360, h: 145, ro: 4, tx: 'Für eine Einfahrt mit Asphalt oder Pflaster.'},
  {g: 'bau', id: 'treppe', n: 'Treppe', p: 40, c: 'h', w: 100, d: 300, h: 240, ro: 4, tx: 'Führt ins nächste Stockwerk.'}
];
const VOM = {}; VOI.forEach(it => { it.t = 'b'; VOM[it.id] = it; });
const voIt = id => (Object.prototype.hasOwnProperty.call(VOM, id) ? VOM[id] : Object.prototype.hasOwnProperty.call(INM, id) ? INM[id] : null);
const VODF = [['walm', 'Walmdach'], ['sattel', 'Satteldach'], ['spitz', 'Spitzdach'], ['turm', 'Steiles Walmdach'], ['flach', 'Flachdach'], ['terr', 'Dachterrasse']];
const voIc = {
  hand: LI('<path d="m5 3 6 17 2.5-7L20 10.500z"/>'), pip: LI('<path d="m13 6 5 5M15.5 8.5 6 18l-3 3 1-5 9-9zM14 5l2-2a2.1 2.1 0 0 1 5 5l-2 2"/>'), weg: LI('<path d="m14 8-9.5 9.500a2.1 2.1 0 0 0 3 3L17 11M12 6l4-3 6 6-3 4z"/>'), zim: LI('<path d="M4 4h16v16H4zM4 11h7V4M14 20v-5h6"/>'), dachi: LI('<path d="m2 13 10-8 10 8M6 10v9h12v-9M16 4h2v4"/>'), dform: LI('<path d="m2 12 10-8 10 8M5 10l7 6 7-6M5 20h14"/>'), balk: LI('<path d="M3 12h18M3 20h18M5 12v8M9.7 12v8M14.3 12v8M19 12v8M8 12V4h8v8"/>'), kopi: LI('<rect width="12" height="12" x="9" y="9" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>'),
  haus: LI('<path d="M3 10.5 12 3l9 7.500V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM9 21v-7h6v7"/>'), oben: LI('<path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5"/>'), farbe: LI('<rect width="16" height="6" x="2" y="2" rx="2"/><path d="M10 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect width="4" height="6" x="8" y="16" rx="1"/>'),
  baum: LI('<path d="M12 22v-8M12 14c-4 0-7-2.5-7-6a7 6 0 0 1 14 0c0 3.5-3 6-7 6zM12 17l3-2"/>'), sonne: LI('<path d="M12 22V6M3 10a9 7 0 0 1 18 0zM7 22h10"/>'), undo: LI('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-4"/>'), redo: LI('<path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h4"/>'),
  mehr: LI('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.4"/>'),
  dreh: LI('<path d="M3 12c0-2.2 4-4 9-4s9 1.8 9 4-4 4-9 4"/><path d="m15 13-3 3 3 3"/>'), alles: LI('<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>')
};
const VOTAB = [['dach', 'Dach', 'Dachform und Farbe', voIc.dform], ['aufs', 'Auf dem Dach', 'Was auf dem Dach steht', voIc.dachi], ['bauen', 'Bauen', 'Haus und Zaun bauen', voIc.haus], ['zimmer', 'Zimmer', 'Fertige Zimmer', voIc.zim], ['farbe', 'Farben', 'Wände streichen und Böden legen', voIc.farbe], ['moebel', 'Möbel', 'Möbel', inIc.sofa], ['deko', 'Deko', 'Deko, Licht und Wände', inIc.deko], ['balkon', 'Balkon', 'Für Balkon und Dachterrasse', voIc.balk], ['garten', 'Garten', 'Pflanzen', voIc.baum], ['aussen', 'Draußen', 'Für Terrasse und Garten', voIc.sonne]];
