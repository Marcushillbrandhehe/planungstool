// --- Bauwerke. w h Felder in X und Y ohne Drehung, z Höhe für das Kachelbild, e Einwohner, ro mögliche Drehungen
const STI = [
  {g: 'weg', id: 's', n: 'Straße', a: 'die Straße', p: 2, t: 1, tx: 'Tipp auf ein Feld oder zieh eine Linie. Über einen Kanal wird daraus eine Brücke.'},
  {g: 'weg', id: 'f', n: 'Fahrradstraße', a: 'die Fahrradstraße', p: 2, t: 1, tx: 'Rot asphaltiert, hier haben Räder Vorrang. Autos bleiben draußen.'},
  {g: 'weg', id: 'w', n: 'Fußweg', a: 'den Fußweg', p: 1, t: 1, tx: 'Ein ruhiger Weg für Spaziergänge, auch über den Kanal.'},
  {g: 'weg', id: 'k', n: 'Kanal', a: 'den Kanal', p: 4, t: 1, tx: 'Ab vier Feldern fährt ein Boot. Kreuzt er eine Straße, entsteht eine Brücke.'},
  {g: 'weg', id: 'b', n: 'Brücke', a: 'die Brücke', p: 12, t: 1, tx: 'Ein Tipp auf eine Straße oder ein Gleis legt sie quer darüber. Ziehst du eine gerade Linie, wird sie so lang wie die Linie, bis zu zwölf Felder.'},
  {g: 'weg', id: 'c', n: 'Fahrradbrücke', a: 'die Fahrradbrücke', p: 15, t: 1, tx: 'Schlank, orange und geschwungen wie in Kopenhagen, nur für Räder und Fußgänger. Tipp auf das, worüber sie führen soll, oder zieh eine gerade Linie.'},
  {g: 'weg', id: 'g', n: 'Gleis', a: 'das Gleis', p: 4, t: 1, tx: 'Die Bahnstrecke kommt rechts unten an, ein Stück vor der Straße. Bau von dort weiter bis neben einen Bahnhof. Quer über eine Straße wird daraus ein Bahnübergang, über den Kanal eine Brücke.'},
  {g: 'weg', id: 'u', n: 'U-Bahn-Strecke', a: 'die U-Bahn-Strecke', p: 8, t: 1, tx: 'Liegt unter der Erde, auch unter Häusern, Straßen und Kanälen. Sichtbar ist sie nur beim Bauen. Zwei Stationen an einer Strecke, und die U-Bahn fährt.'},
  {g: 'weg', id: 'h', n: 'Strecke auf Stützen', a: 'die Strecke auf Stützen', p: 10, t: 1, tx: 'Die U-Bahn fährt oben, auch über Straßen, Gleise und Kanäle. Schließt sie an eine Strecke unter der Erde an, entsteht von selbst eine Rampe.'},
  {g: 'weg', id: 'ubahn', n: 'U-Bahn-Station', a: 'die U-Bahn-Station', p: 90, w: 1, h: 1, z: 100, tx: 'Mit einer Treppe unter die Erde, oder als Bahnsteig in der Höhe, wenn die Strecke dort auf Stützen liegt.'},
  {g: 'wohnen', id: 'efh', n: 'Einfamilienhaus', a: 'das Einfamilienhaus', p: 40, w: 1, h: 1, z: 70, e: 4, c: 'h', tx: 'Ein kleines Haus mit Vorgarten.'},
  {g: 'wohnen', id: 'reihe', n: 'Reihenhäuser', a: 'die Reihenhäuser', p: 80, pl: 1, w: 2, h: 1, z: 74, e: 12, tx: 'Drei bunte Giebel nebeneinander.'},
  {g: 'wohnen', id: 'alt', n: 'Altbau', a: 'den Altbau', p: 100, w: 1, h: 1, z: 128, e: 24, c: 'h', tx: 'Hohe Decken, Stuck und Balkone.'},
  {g: 'wohnen', id: 'wg', n: 'Studentenwohnheim', a: 'das Studentenwohnheim', p: 140, w: 2, h: 1, z: 112, e: 60, c: 'm', tx: 'Viele Zimmer, eine große Küche und Räder vor der Tür.'},
  {g: 'wohnen', id: 'baumhaus', n: 'Baumhaussiedlung', a: 'die Baumhaussiedlung', p: 60, w: 1, h: 1, z: 120, e: 7, tx: 'Wohnen zwischen den Ästen, mit Leiter statt Treppenhaus.'},
  {g: 'wohnen', id: 'hoch', n: 'Hochhaus', a: 'das Hochhaus', p: 180, w: 1, h: 1, z: 205, e: 90, c: 'm', tx: 'Von oben sieht man die ganze Stadt.'},
  {g: 'gruen', id: 'park', n: 'Park', a: 'den Park', p: 15, w: 1, h: 1, z: 58, ro: 4, tx: 'Vier verschiedene Ecken. Mehrere Felder wachsen zu einem großen Park zusammen.'},
  {g: 'gruen', id: 'wald', n: 'Wäldchen', a: 'das Wäldchen', p: 10, w: 1, h: 1, z: 66, ro: 4, tx: 'Bäume für gute Luft.'},
  {g: 'gruen', id: 'teich', n: 'Ententeich', a: 'den Ententeich', p: 30, w: 1, h: 1, z: 48, tx: 'Mit Schilf, Steg und zwei Enten.'},
  {g: 'gruen', id: 'see', n: 'See', a: 'den See', p: 120, w: 4, h: 3, z: 58, tx: 'Naherholung mit Strand. Passanten kommen zum Angeln.'},
  {g: 'gruen', id: 'spiel', n: 'Spielplatz', a: 'den Spielplatz', p: 35, w: 1, h: 1, z: 50, tx: 'Rutsche, Schaukel und Sandkasten.'},
  {g: 'gruen', id: 'garten', n: 'Kleingarten', a: 'den Kleingarten', p: 25, w: 1, h: 1, z: 44, tx: 'Laube, Beete und ein Apfelbaum.'},
  {g: 'gruen', id: 'brunnen', n: 'Brunnenplatz', a: 'den Brunnenplatz', p: 45, w: 1, h: 1, z: 52, tx: 'Ein guter Treffpunkt mit Bänken.'},
  {g: 'gruen', id: 'sport', n: 'Sportplatz', a: 'den Sportplatz', p: 90, w: 2, h: 2, z: 44, tx: 'Rasen, Laufbahn und zwei Tore.'},
  {g: 'gruen', id: 'schach', n: 'Schachgarten', a: 'den Schachgarten', p: 45, w: 2, h: 1, z: 48, tx: 'Zwei spielen, die anderen schauen zu. Wer verliert, macht Platz.'},
  {g: 'gruen', id: 'eis', n: 'Eisbahn und Freibad', a: 'die Eisbahn mit Freibad', p: 150, w: 3, h: 2, z: 52, tx: 'Im Sommer wird gebadet, sonst laufen hier alle Schlittschuh.'},
  {g: 'gruen', id: 'zoo', n: 'Streichelzoo', a: 'den Streichelzoo', p: 70, w: 2, h: 1, z: 66, tx: 'Schafe und Ziegen freuen sich über jede Hand voll Futter.'},
  {g: 'gruen', id: 'skate', n: 'Skatepark', a: 'den Skatepark', p: 75, w: 2, h: 1, z: 69, tx: 'Zwei Rampen, eine Stange und viel Schwung.'},
  {g: 'gruen', id: 'kletter', n: 'Kletterturm', a: 'den Kletterturm', p: 65, w: 1, h: 1, z: 132, tx: 'Bunte Griffe bis ganz nach oben, unten sichert jemand.'},
  {g: 'stadt', id: 'rat', n: 'Parlament', a: 'das Parlament', p: 0, w: 2, h: 2, z: 128, tx: 'Hier wird die Stadt geplant.'},
  {g: 'stadt', id: 'buch', n: 'Bücherschrank', a: 'den Bücherschrank', p: 12, w: 1, h: 1, z: 58, tx: 'Nimm ein Buch, stell eins hinein.'},
  {g: 'stadt', id: 'kiosk', n: 'Kiosk', a: 'den Kiosk', p: 15, w: 1, h: 1, z: 48, tx: 'Zeitung, Eis und ein Schwatz.'},
  {g: 'stadt', id: 'spritz', n: 'Dorfwache', a: 'die Dorfwache', p: 25, w: 1, h: 1, z: 88, tx: 'Die kleine Feuerwehr für den Anfang.'},
  {g: 'stadt', id: 'praxis', n: 'Arztpraxis', a: 'die Arztpraxis', p: 30, w: 1, h: 1, z: 66, tx: 'Hier kennt man sich noch.'},
  {g: 'stadt', id: 'dorfs', n: 'Dorfschule', a: 'die Dorfschule', p: 40, w: 1, h: 1, z: 90, tx: 'Ein Klassenzimmer, eine Glocke und viel Platz zum Spielen.'},
  {g: 'stadt', id: 'baeck', n: 'Bäckerei', a: 'die Bäckerei', p: 45, w: 1, h: 1, z: 66, tx: 'Es riecht nach frischen Brötchen.'},
  {g: 'stadt', id: 'cafe', n: 'Café', a: 'das Café', p: 50, w: 1, h: 1, z: 62, c: 'm', tx: 'Pause unter dem Sonnenschirm.'},
  {g: 'stadt', id: 'eisd', n: 'Eisdiele', a: 'die Eisdiele', p: 45, w: 1, h: 1, z: 116, tx: 'Die Riesenwaffel auf dem Dach weist den Weg.'},
  {g: 'stadt', id: 'apo', n: 'Apotheke', a: 'die Apotheke', p: 50, w: 1, h: 1, z: 78, tx: 'Guter Rat, Tee und Pflaster gleich um die Ecke.'},
  {g: 'stadt', id: 'gesund', n: 'Gesundheitshaus', a: 'das Gesundheitshaus', p: 85, w: 1, h: 1, z: 78, tx: 'Vorsorge, Beratung und Kurse, bevor jemand krank wird.'},
  {g: 'stadt', id: 'fit', n: 'Fitnessstudio', a: 'das Fitnessstudio', p: 70, w: 1, h: 1, z: 66, tx: 'Laufen und Gewichte heben, auch wenn es draußen regnet.'},
  {g: 'stadt', id: 'sportc', n: 'Sportcenter', a: 'das Sportcenter', p: 130, w: 2, h: 1, z: 82, tx: 'Eine große Halle für alle Vereine, und draußen wird Basketball gespielt.'},
  {g: 'stadt', id: 'markt', n: 'Wochenmarkt', a: 'den Wochenmarkt', p: 55, w: 1, h: 1, z: 42, tx: 'Obst, Blumen und Käse unter bunten Planen.'},
  {g: 'stadt', id: 'halt', n: 'Bushaltestelle', a: 'die Bushaltestelle', p: 25, w: 1, h: 1, z: 48, tx: 'Der nächste Bus kommt bestimmt.'},
  {g: 'stadt', id: 'radst', n: 'Fahrradparkhaus', a: 'das Fahrradparkhaus', p: 60, w: 1, h: 1, z: 62, tx: 'Trockene Plätze für viele Räder.'},
  {g: 'stadt', id: 'laden', n: 'Supermarkt', a: 'den Supermarkt', p: 70, w: 2, h: 1, z: 54, c: 'm', tx: 'Alles für die Lernwoche.'},
  {g: 'stadt', id: 'schule', n: 'Schule', a: 'die Schule', p: 110, w: 2, h: 1, z: 96, tx: 'Mit Uhr und Pausenhof.'},
  {g: 'stadt', id: 'bib', n: 'Bibliothek', a: 'die Bibliothek', p: 120, w: 2, h: 1, z: 92, tx: 'Viel Glas, viele Bücher und ruhige Plätze.'},
  {g: 'stadt', id: 'feuer', n: 'Feuerwehr', a: 'die Feuerwehr', p: 100, w: 1, h: 1, z: 104, tx: 'Zwei Tore und ein Turm.'},
  {g: 'stadt', id: 'polizei', n: 'Polizeiwache', a: 'die Polizeiwache', p: 95, w: 1, h: 1, z: 73, tx: 'Immer jemand wach, damit alle anderen ruhig schlafen.'},
  {g: 'stadt', id: 'musik', n: 'Musikschule', a: 'die Musikschule', p: 90, w: 1, h: 1, z: 93, tx: 'Aus jedem Fenster klingt ein anderes Instrument.'},
  {g: 'stadt', id: 'theater', n: 'Theater', a: 'das Theater', p: 130, w: 2, h: 1, z: 111, tx: 'Der Vorhang geht auf, und die ganze Stadt schaut zu.'},
  {g: 'stadt', id: 'museum', n: 'Museum', a: 'das Museum', p: 140, w: 2, h: 1, z: 86, tx: 'Vor den Säulen wartet ein Dinosaurier.'},
  {g: 'stadt', id: 'film', n: 'Kino', a: 'das Kino', p: 140, w: 2, h: 2, z: 176, tx: 'Popcorn, Leuchtschrift und jeden Tag ein anderer Film.'},
  {g: 'stadt', id: 'bahn', n: 'Bahnhof', a: 'den Bahnhof', p: 150, w: 2, h: 1, z: 84, tx: 'Der Zug steht schon bereit.'},
  {g: 'stadt', id: 'wind', n: 'Windrad', a: 'das Windrad', p: 90, w: 1, h: 1, z: 215, tx: 'Strom für die ganze Stadt.'},
  {g: 'stadt', id: 'klinik', n: 'Krankenhaus', a: 'das Krankenhaus', p: 180, w: 2, h: 2, z: 142, tx: 'Vom Dach startet ein Hubschrauber und hilft Leuten in der Stadt.'},
  {g: 'stadt', id: 'uni', n: 'Universität', a: 'die Universität', p: 250, w: 2, h: 2, z: 142, tx: 'Kuppel, Säulen und eine Wiese für die Pause.'},
  {g:'stadt',id:'postamt',n:'Postamt',a:'das Postamt',p:55,w:1,h:1,z:97,tx:'Am gelben Briefkasten beginnt die Paketroute der Drohnen.'},
  {g:'gruen',id:'florist',n:'Blumenhaus',a:'das Blumenhaus',p:35,w:1,h:1,z:78,tx:'Ein Glashaus voller Blüten mit kleinen Verkaufsständen.'},
  {g:'nacht',night:true,id:'teehaus',n:'Teehaus',a:'das Teehaus',p:30,w:1,h:1,z:92,tx:'Warme Fenster und Lampions unter zwei geschwungenen Dächern.'},
  {g:'nacht',night:true,id:'basar',n:'Nachtmarkt',a:'den Nachtmarkt',p:55,w:2,h:1,z:96,tx:'Zwischen den bunten Buden glühen abends Lichterketten.'},
  {g:'nacht',night:true,id:'bake',n:'Leuchtturm',a:'den Leuchtturm',p:85,w:1,h:1,z:164,tx:'Sein Licht streicht über die Dächer der Stadt.'},
  {g:'nacht',night:true,id:'jazz',n:'Jazzclub',a:'den Jazzclub',p:110,w:1,h:1,z:118,tx:'Über der kleinen Bühne tanzen goldene Noten.'},
  {g:'nacht',night:true,id:'ballon',n:'Ballonhafen',a:'den Ballonhafen',p:150,w:1,h:1,z:198,tx:'Ein gestreifter Heißluftballon schwebt im Licht der Brenner.'},
  {g: 'nacht', night: true, id: 'licht', n: 'Lichtergarten', a: 'den Lichtergarten', p: 25, w: 1, h: 1, z: 52, tx: 'Bunte Lampions zwischen den Bäumen.'},
  {g: 'nacht', night: true, id: 'kino', n: 'Nachtkino', a: 'das Nachtkino', p: 45, w: 1, h: 1, z: 88, tx: 'Die Leuchtschrift sieht man schon von Weitem.'},
  {g: 'nacht', night: true, id: 'stern', n: 'Sternwarte', a: 'die Sternwarte', p: 60, w: 1, h: 1, z: 94, tx: 'Bei klarem Himmel geht die Kuppel auf.'},
  {g: 'nacht', night: true, id: 'rad', n: 'Riesenrad', a: 'das Riesenrad', p: 80, w: 2, h: 1, z: 178, tx: 'Dreht sich langsam und leuchtet in der Nacht.'}
];
// --- Technik: was Schule und Universität erfinden, lässt sich in der Stadt aufstellen. Je Klasse sechs, sie kosten nichts und kommen in den Bauhof.
// te Klasse 0 bis 4, be Bereich der Stimmung (Platz in STBER). Kennungen nie ändern, sie stehen im Speicher
const TKI = [
  {id: 't11', n: 'Solarbank', a: 'die Solarbank', z: 46, be: 4, tx: 'Lädt das Handy, während man selbst Pause macht.'},
  {id: 't12', n: 'Nebeldusche', a: 'die Nebeldusche', z: 72, be: 0, tx: 'Kühlt an heißen Tagen den ganzen Platz.'},
  {id: 't13', n: 'Paketwand', a: 'die Paketwand', z: 58, be: 3, tx: 'Öffnet das richtige Fach, sobald man davorsteht.'},
  {id: 't14', n: 'Radstation mit Greifarm', a: 'die Radstation', z: 72, be: 5, tx: 'Flickt einen Reifen in zwei Minuten.'},
  {id: 't15', n: 'Sortierinsel', a: 'die Sortierinsel', z: 46, be: 4, tx: 'Trennt den Müll von allein und meldet sich, wenn sie voll ist.'},
  {id: 't16', n: 'Wettersäule', a: 'die Wettersäule', z: 108, be: 1, tx: 'Leuchtet zehn Minuten vor dem Regen blau.'},
  {id: 't21', n: 'Solarbaum', a: 'den Solarbaum', z: 104, be: 4, tx: 'Macht Schatten und Strom zugleich.'},
  {id: 't22', n: 'Algenlaternen', a: 'die Algenlaternen', pl: 1, z: 86, be: 0, tx: 'Leuchten grün und putzen dabei die Luft.'},
  {id: 't23', n: 'Ladepark', a: 'den Ladepark', z: 60, be: 5, tx: 'Füllt jeden Akku in einer Minute, mit Strom vom eigenen Dach.'},
  {id: 't24', n: 'Lieferroboter', a: 'die Lieferroboter', pl: 1, z: 54, be: 3, tx: 'Bringen den Einkauf bis an die Haustür.'},
  {id: 't25', n: 'Lernkapsel', a: 'die Lernkapsel', z: 72, be: 2, tx: 'Tür zu, Ruhe an, und das Thema schwebt vor dir im Raum.'},
  {id: 't26', n: 'Nebelfänger', a: 'die Nebelfänger', pl: 1, z: 88, be: 4, tx: 'Machen aus Morgennebel Trinkwasser.'},
  {id: 't31', n: 'Drohnenhafen', a: 'den Drohnenhafen', z: 118, be: 3, tx: 'Drohnen fliegen zu Gebäuden, setzen Pakete ab und kehren zum Hafen zurück.'},
  {id: 't32', n: 'Gewächsturm', a: 'den Gewächsturm', z: 168, be: 4, tx: 'Salat und Erdbeeren auf acht Etagen, auch im Winter.'},
  {id: 't33', n: 'Hausdrucker', a: 'den Hausdrucker', z: 104, be: 2, tx: 'Druckt in einem Tag ein kleines Haus.'},
  {id: 't34', n: 'Gesundheitskapsel', a: 'die Gesundheitskapsel', z: 78, be: 0, tx: 'Untersucht in einer Minute und ruft bei Bedarf die Ärztin.'},
  {id: 't35', n: 'Stadtspeicher', a: 'den Stadtspeicher', z: 84, be: 4, tx: 'Hebt den Sonnenstrom für die Nacht auf.'},
  {id: 't36', n: 'Hologrammbühne', a: 'die Hologrammbühne', z: 116, be: 5, tx: 'Heute tanzt hier ein Wal aus Licht.'},
  {id: 't41', n: 'Magnetschwebebahn', a: 'die Magnetschwebebahn', w: 2, z: 92, be: 5, tx: 'Schwebt lautlos ein und ist in Minuten in der nächsten Stadt.'},
  {id: 't42', n: 'Quantencomputer', a: 'den Quantencomputer', z: 104, be: 2, tx: 'Rechnet in Sekunden, was sonst Jahre dauert.'},
  {id: 't43', n: 'Klimakuppel', a: 'die Klimakuppel', w: 2, h: 2, z: 148, be: 4, tx: 'Regenwald unter Glas, bei jedem Wetter.'},
  {id: 't44', n: 'Luftreiniger', a: 'den Luftreiniger', w: 2, z: 104, be: 0, tx: 'Holt CO₂ aus der Luft und macht Baustoff daraus.'},
  {id: 't45', n: 'Flugtaxi', a: 'das Flugtaxi', z: 118, be: 5, tx: 'Hebt senkrecht ab und fliegt mit Strom.'},
  {id: 't46', n: 'Rettungsroboter', a: 'den Rettungsroboter', z: 122, be: 1, tx: 'Stark wie ein Kran, vorsichtig wie eine Katze.'},
  {id: 't51', n: 'Fusionskraftwerk', a: 'das Fusionskraftwerk', w: 2, h: 2, z: 142, be: 4, tx: 'Eine kleine Sonne, gehalten von Magneten.'},
  {id: 't52', n: 'Weltraumaufzug', a: 'den Weltraumaufzug', z: 330, be: 5, tx: 'Nächster Halt: Umlaufbahn.'},
  {id: 't53', n: 'Teleporter', a: 'den Teleporter', z: 112, be: 3, tx: 'Einsteigen, blinzeln, angekommen.'},
  {id: 't54', n: 'Schwebender Garten', a: 'den schwebenden Garten', w: 2, h: 2, z: 208, be: 4, tx: 'Eine Insel, die einfach oben bleibt.'},
  {id: 't55', n: 'Raketenbahnhof', a: 'den Raketenbahnhof', w: 2, h: 2, z: 226, be: 2, tx: 'Jeden Freitag ein Ausflug zum Mond.'},
  {id: 't56', n: 'Sturmschild', a: 'das Sturmschild', z: 134, be: 1, tx: 'Spannt bei Unwetter eine Kuppel aus Licht über die Stadt.'}
].map(e => {
  const scale=e.w===2 ? .46 : e.id==='t31' ? .64 : .74;
  return {...e,g:'tech',p:0,te:+e.id[1]-1,scale,artW:e.w||1,artH:e.h||1,w:1,h:1,z:Math.ceil(e.z*scale)};
}); STI.push(...TKI);
const STM = {}; STI.forEach(it => { STM[it.id] = it; });
const STHOF = {id: 'hof', n: 'Dein Grundstück', w: 2, h: 2, z: 100, e: 1, hof: 1};
const stIt = id => (id === 'hof' ? STHOF : /^nb:/.test(id) ? {id, n: 'Grundstück', w: 2, h: 2, z: 100, e: 1, hof: 1, nb: id.slice(3)} : Object.prototype.hasOwnProperty.call(STM, id) ? STM[id] : null);
const stGrab = (K, x, y, c) => gE(stX(x, y), stY(x, y) - 0.4, 3.4, 1.5, '#1d2a20', gO(0.2)) + gL('M' + gn(stX(x, y) - 3) + ' ' + gn(stY(x, y) - 1.6) + 'l2-3h3l1 3M' + gn(stX(x, y) - 1) + ' ' + gn(stY(x, y) - 4.6) + 'l1.6 3', c, 0.9) + gC(stX(x, y) - 3, stY(x, y) - 1.4, 1.4, 'none', ' stroke="#2f3644" stroke-width=".7"') + gC(stX(x, y) + 3, stY(x, y) - 1.4, 1.4, 'none', ' stroke="#2f3644" stroke-width=".7"'); // kleines Rad
const STD = {
  efh(K, c) {
    const d = K.gr(4, 96, 4, 96, K.gras) + K.gr(40, 50, 70, 98, K.pf) + K.tree(18, 24, 0.72) + K.sh(24, 80, 22, 68);
    return d + K.box(24, 80, 22, 68, 0, 34, c) + K.wL(24, 38, 68, 10, 28, 1, 1, 0.66, 0.9) + K.wL(54, 80, 68, 10, 28, 2, 1, 0.62, 0.9) + K.wR(80, 22, 68, 10, 28, 2, 1, 0.5, 0.9) + K.L(40, 50, 68, 0, 24, '#7a4a30') + K.sat(24, 80, 22, 68, 34, 28, '#a8503a', c, 0, 5) + K.box(62, 69, 34, 41, 50, 72, '#9a5442') + K.bush(16, 84, 0.8, '#f3a5bd') + K.bush(66, 84, 0.8, '#ffd84d') + K.bush(84, 86, 0.8, '#ffffff');
  },
  reihe(K) {
    let s = K.gr(4, 196, 4, 96, K.gras) + K.sh(12, 188, 22, 72); [['#ebbdb0', '#8a4636'], ['#f2e0b8', '#5b6472'], ['#a9c8d8', '#8a4636']].forEach(([c, d], i) => { const x = 12 + i * 58.7, e = x + 58.7; s += K.gr(x + 10, x + 20, 72, 97, K.pf) + K.L(x, e, 72, 0, 44, c) + (i === 2 ? K.R(e, 22, 72, 0, 44, c) + K.wR(e, 22, 72, 8, 42, 2, 2, 0.44, 0.7) : '') + K.sat(x, e, 22, 72, 44, 28, d, c, 1, i === 2 ? 2 : 1) + K.L(x + 9, x + 21, 72, 0, 21, ['#3f6f5a', '#8a3f35', '#39577c'][i]) + K.wL(x + 27, e - 4, 72, 6, 22, 1, 1, 0.8, 0.9) + K.wL(x + 5, e - 5, 72, 25, 42, 2, 1, 0.56, 0.84) + K.wL(x + 22, x + 37, 72, 48, 60, 1, 1, 0.7, 0.9) + K.bush(x + 34, 84, 0.7, '#f3a5bd') + K.bush(x + 48, 85, 0.75, '#ffd84d'); }); return s;
  },
  alt(K, c) {
    const st = mix(c, '#ffffff', 0.55); let s = K.gr(4, 96, 4, 96, K.pf) + K.sh(14, 86, 14, 80) + K.box(14, 86, 14, 80, 0, 96, c) + K.L(14, 86, 80, 0, 22, st) + K.R(86, 14, 80, 0, 22, st);
    s += K.wL(14, 86, 80, 24, 94, 4, 3, 0.5, 0.66) + K.wR(86, 14, 80, 24, 94, 3, 3, 0.46, 0.66) + K.wL(14, 42, 80, 3, 20, 1, 1, 0.7, 0.86) + K.wL(58, 86, 80, 3, 20, 1, 1, 0.7, 0.86) + K.L(45, 55, 80, 0, 18, '#5b3a2a') + [23, 47, 70].map(z => K.L(13, 87, 80.6, z - 1, z + 1, st) + K.R(86.6, 13, 81, z - 1, z + 1, st)).join('');
    s += [30, 53].map(z => K.box(41, 59, 80, 87, z, z + 2, '#d9d2c4', '#e9e3d6') + K.ln('#3c4658', 0.7, [41, 87, z + 10], [59, 87, z + 10], [59, 80, z + 10]) + [43, 47, 51, 55, 59].map(x => K.ln('#3c4658', 0.5, [x, 87, z + 2], [x, 87, z + 10])).join('')).join('');
    const o = 3, d = K.W ? STSN : '#6a5260', A = [14 - o, 86 + o, 14 - o, 80 + o], B = [24, 76, 24, 70];
    s += K.L(12, 88, 82, 94, 98, st) + K.R(88, 12, 82, 94, 98, st) + K.pg(d, [A[0], A[3], 98], [A[1], A[3], 98], [B[1], B[3], 122], [B[0], B[3], 122]) + K.pg(shade(d, 0.84), [A[1], A[3], 98], [A[1], A[2], 98], [B[1], B[2], 122], [B[1], B[3], 122]) + K.gr(B[0], B[1], B[2], B[3], K.W ? '#ffffff' : '#7b6270', 122);
    return s + [30, 60].map(x => K.box(x, x + 12, 72, 80, 100, 114, st) + K.wL(x, x + 12, 80, 101, 113, 1, 1, 0.66, 0.8, 0)).join('') + K.box(62, 70, 30, 38, 122, 136, '#9a5442');
  },
  wg(K, c) {
    let s = K.gr(4, 196, 4, 96, K.gras) + K.gr(4, 196, 74, 97, K.pf) + K.sh(12, 186, 18, 70) + K.box(12, 186, 18, 70, 0, 104, '#eceae4'); const r = gRnd(5);
    for (let k = 0; k < 5; k++) for (let i = 0; i < 8; i++) if (r() < 0.42) s += K.L(12 + i * 21.75, 12 + (i + 1) * 21.75, 70, 4 + k * 20, 24 + k * 20, r() < 0.5 ? c : mix(c, '#ffffff', 0.45));
    s += K.wL(12, 186, 70, 24, 104, 8, 4, 0.5, 0.56) + K.wR(186, 18, 70, 4, 104, 2, 5, 0.4, 0.5) + K.wL(12, 77, 70, 3, 22, 3, 1, 0.8, 0.8) + K.wL(121, 186, 70, 3, 22, 3, 1, 0.8, 0.8) + K.L(86, 112, 70, 0, 20, '#3c4658') + K.box(82, 116, 70, 82, 20, 23, c) + K.box(140, 168, 34, 54, 104, 112, '#c9c6bd');
    return s + [20, 32, 44, 132, 144, 156].map((x, i) => stGrab(K, x, 86, ['#c65a50', '#5b8fbf', '#5fa278'][i % 3])).join('') + K.tree(186, 86, 0.7);
  },
  hoch(K, c) {
    let s = K.gr(4, 96, 4, 96, K.pf) + K.sh(18, 82, 18, 82) + K.box(16, 86, 16, 86, 0, 20, '#d9d5cb') + K.wL(16, 86, 86, 3, 17, 5, 1, 0.8, 0.9) + K.wR(86, 16, 86, 3, 17, 5, 1, 0.8, 0.9) + K.box(24, 78, 24, 78, 20, 190, mix(c, '#ffffff', 0.35));
    s += K.wL(26, 76, 78, 24, 186, 4, 11, 0.74, 0.62, 0) + K.wR(78, 26, 76, 24, 186, 4, 11, 0.74, 0.62, 0) + K.L(48, 54, 78.4, 20, 190, c) + K.R(78.4, 48, 54, 20, 190, c) + K.box(36, 62, 36, 62, 190, 200, '#c9c6bd') + K.ln('#6b7482', 1, [48, 48, 200], [48, 48, 226]) + gC(stX(48, 48), stY(48, 48, 227), 1.3, K.lit ? 'rgb(255,110,90)' : '#d8453a');
    return s + K.tree(10, 92, 0.6) + K.bush(92, 92, 0.8);
  },
  park(K, c, r) {
    let s = K.gr(1, 99, 1, 99, K.gras) + (K.W ? '' : K.gr(8, 92, 8, 92, mix(K.gras, '#ffffff', 0.1))); const f = ['#f3a5bd', '#ffd84d', '#ffffff', '#c99ae0'];
    if (r === 0) return s + K.disc(50, 50, 0, 26, K.pf) + K.disc(50, 50, 0, 15, K.W ? '#f7fafc' : '#6d9c4e') + (K.W ? '' : [[44, 44], [56, 46], [50, 56], [42, 54], [58, 56], [50, 47]].map((p, i) => gC(stX(...p), stY(...p) - 1, 1.5, f[i % 4])).join('')) + K.tree(18, 22, 0.95) + K.tree(76, 16, 0.8, 1) + K.tree(16, 78, 0.85) + K.bank(50, 82) + K.bush(84, 60, 0.9) + K.lamp(80, 84) + K.man(30, 62, '#c65a50');
    if (r === 1) return s + gL('M' + sP(1, 70) + 'Q' + sP(50, 74) + ' ' + sP(56, 46) + 'T' + sP(99, 24), K.pf, 5) + K.tree(24, 26, 1.1) + K.tree(48, 18, 0.8) + K.tree(78, 72, 1, 1) + K.bush(30, 88, 0.9, '#ffd84d') + K.bank(34, 58) + K.lamp(66, 32) + K.man(74, 42, '#5b8fbf', '#8a5b3c');
    if (r === 2) return s + K.gr(28, 72, 28, 72, K.W ? '#f7fafc' : mix(K.gras, '#ffffff', 0.22)) + K.pg('#d9574e', [36, 40, 0.5], [52, 40, 0.5], [52, 54, 0.5], [36, 54, 0.5]) + K.man(41, 46, '#f2cf77') + K.man(48, 49, '#7f6bb0', '#6b4630') + K.tree(16, 18, 0.95, 1) + K.tree(82, 24, 0.9) + K.tree(20, 80, 0.9) + K.bush(84, 84, 1, '#f3a5bd') + K.bush(64, 86, 0.8, '#ffffff');
    return s + K.box(20, 80, 20, 32, 0, 6, '#7f9f66', K.W ? '#ffffff' : '#7dab5c') + [26, 38, 50, 62, 74].map((x, i) => K.bush(x, 26, 0.7, f[i % 4])).join('') + K.tree(22, 60, 1, 1) + K.tree(56, 52, 1.15) + K.tree(82, 78, 0.85) + K.bank(44, 82) + K.lamp(20, 86) + K.man(66, 84, '#e08b48');
  },
  wald(K, c, r) { const T = [[24, 18, 1, 0], [58, 14, 1.1, 1], [84, 30, 0.9, 0], [18, 48, 1.1, 1], [48, 42, 1.2, 0], [76, 58, 1.05, 1], [28, 78, 0.95, 0], [58, 82, 1.1, 1], [86, 86, 0.85, 0]]; return K.gr(1, 99, 1, 99, K.W ? '#e6eef4' : mix(K.gras, '#2f6b3f', 0.24)) + T.map((t, i) => { const x = r & 2 ? t[1] : t[0], y = r & 2 ? t[0] : t[1]; return [x, y, (t[3] + (r >> 1)) % 2 ? K.fir(x, y, t[2] * 0.86) : K.tree(x, y, t[2] * 0.92, i === 4)]; }).sort((a, b) => a[0] + a[1] - b[0] - b[1]).map(t => t[2]).join(''); },
  teich(K) {
    const w = K.W ? '#cfe3ee' : '#6fb7d2', X = stX(50, 52), Y = stY(50, 52), duck = (x, y, c) => gE(x, y, 2.7, 1.6, c) + gC(x - 2.4, y - 1.9, 1.3, c) + gP('M' + gn(x - 3.6) + ' ' + gn(y - 1.9) + 'l-1.4.5l1.4.4z', '#e2902f');
    return K.gr(1, 99, 1, 99, K.gras) + K.tree(14, 20, 0.95) + K.tree(80, 14, 0.8, 1) + gP('M' + gn(X - 19) + ' ' + gn(Y) + 'c0-8 12-10 20-9s18 2 18 9s-10 9-19 9s-19-2-19-9z', K.W ? '#dfe6ea' : '#d8c9a0') + gP('M' + gn(X - 16.6) + ' ' + gn(Y) + 'c0-6.6 10-8 17-7.4s16 1.6 16 7.4s-9 7.4-16.4 7.4s-16.6-1.6-16.6-7.4z', w) + gL('M' + gn(X - 8) + ' ' + gn(Y - 3) + 'h7M' + gn(X + 3) + ' ' + gn(Y + 3.6) + 'h8', '#ffffff', 0.8, gO(0.7)) + duck(X - 3, Y + 1.6, '#f7f3e6') + duck(X + 7, Y - 1.4, '#9a7348') + [-15, -13.4, -11.8].map((d, i) => gL('M' + gn(X + d) + ' ' + gn(Y + 4) + 'v' + (-8 - i % 2 * 2), '#6f9a52', 0.9) + gL('M' + gn(X + d) + ' ' + gn(Y - 4 - i % 2 * 2) + 'v-2.4', '#7a5230', 1.6)).join('') + K.box(66, 92, 60, 68, 3, 5, '#a9784a', '#c79a66') + K.bank(26, 88) + K.bush(88, 88, 0.9, '#f3a5bd');
  },
  spiel(K) {
    const sd = K.W ? '#f1ece0' : '#ecd9a6';
    return K.gr(1, 99, 1, 99, K.gras) + K.gr(8, 92, 8, 92, sd) + K.tree(8, 8, 0.7) + [[16, 26], [16, 58]].map(p => K.ln('#c65a50', 1.4, [p[0] - 7, p[1], 0], [p[0], p[1], 34], [p[0] + 7, p[1], 0])).join('') + K.ln('#c65a50', 1.5, [16, 26, 34], [16, 58, 34]) +
      K.box(50, 68, 20, 38, 0, 24, '#e0a24a') + K.gr(50, 68, 20, 38, '#d08f38', 24) + K.pg('#4f8fc4', [52, 38, 23], [66, 38, 23], [66, 72, 2], [52, 72, 2]) + K.ln('#2f6a9c', 1.2, [52, 38, 26], [52, 72, 4]) + K.ln('#2f6a9c', 1.2, [66, 38, 26], [66, 72, 4]) + [[50, 38], [68, 20], [68, 38]].map(p => K.ln('#8a5a30', 1.2, [...p, 24], [...p, 40])).join('') + K.walm(50, 68, 20, 38, 40, 14, '#5fa278', 3) + K.box(74, 90, 74, 90, 0, 4, '#b07b48', '#f7e7b8') + K.bush(92, 14, 0.8) + (K.l ? '' : K.bank(30, 90)) + [2, 8, 14, 20].map(z => K.ln('#8a5a30', 0.8, [68.4, 26, z], [68.4, 34, z])).join('') + (K.l > 1 ? '' : lbG(K, 'spiel'));
  },
  garten(K) {
    let s = K.gr(4, 96, 4, 96, K.gras) + K.tree(18, 22, 0.9) + (K.W ? '' : [[14, -14], [18, -10], [22, -15]].map(p => gC(stX(p[0], 22), stY(p[0], 22) + p[1], 1.1, '#d8453a')).join('')) + K.sh(44, 78, 14, 42) + K.box(44, 78, 14, 42, 0, 24, '#c98f58') + K.L(56, 66, 42, 0, 19, '#5a7f53') + K.wL(68, 78, 42, 8, 18, 1, 1, 0.7, 0.9) + K.wR(78, 14, 42, 8, 18, 1, 1, 0.4, 0.9) + K.sat(44, 78, 14, 42, 24, 14, '#5f7f5a', '#c98f58', 0, 4);
    [54, 68, 82].forEach((y, i) => { s += K.box(12, 60, y, y + 8, 0, 3, '#7a5233', K.W ? '#ffffff' : '#6a4629') + (K.W ? '' : [17, 26, 35, 44, 53].map(x => gC(stX(x, y + 4), stY(x, y + 4, 5), 1.6, ['#7cb557', '#e58a3a', '#d8576a'][i]) + (i ? gC(stX(x, y + 4), stY(x, y + 4, 5) + 1, 1, '#5f9a48') : '')).join('')); });
    let d = ''; for (let i = 4; i <= 96; i += 8) d += 'M' + sP(i, 96) + 'L' + sP(i, 96, 9) + 'M' + sP(96, i) + 'L' + sP(96, i, 9); return s + K.man(74, 72, '#5b8fbf') + K.bush(84, 56, 0.8, '#ffd84d') + gL(d, '#c79a66', 1) + K.ln('#b0814e', 0.9, [96, 4, 6], [96, 96, 6], [4, 96, 6]);
  },
  brunnen(K) {
    let s = K.gr(1, 99, 1, 99, K.pf), d = ''; for (let i = 13; i < 99; i += 12.2) d += 'M' + sP(i, 1) + 'L' + sP(i, 99) + 'M' + sP(1, i) + 'L' + sP(99, i); const wa = K.W ? '#d3e6ef' : '#79c2da', X = stX(50, 50), Y = stY(50, 50, 38);
    return s + gL(d, '#b9ab90', 0.5, gO(0.6)) + K.tree(14, 14, 0.75) + K.disc(50, 50, 0, 33, '#1d2a20', gO(0.14)) + K.cyl(50, 50, 30, 0, 9, '#d6cfc0', wa) + K.disc(50, 50, 9, 30, 'none', ' stroke="#ece6d8" stroke-width="1.6"') + K.cyl(50, 50, 6, 9, 24, '#c7bfae') + K.cyl(50, 50, 9, 22, 26, '#d6cfc0', wa, 15) + K.cyl(50, 50, 3.4, 26, 36, '#c7bfae') + (K.W ? '' : gL('M' + gn(X) + ' ' + gn(Y) + 'q-1-6-6 5M' + gn(X) + ' ' + gn(Y) + 'q1-6 6 5M' + gn(X - 5) + ' ' + gn(Y + 7) + 'q-3 0-4 7M' + gn(X + 5) + ' ' + gn(Y + 7) + 'q3 0 4 7', '#e6f7ff', 1.1)) + K.bank(88, 40, 1) + K.bank(40, 90) + K.man(76, 82, '#c65a50') + K.lamp(90, 90);
  },
  sport(K) {
    const bn = K.W ? '#dcc5bd' : '#c4604a', l = '#ffffff'; let s = K.gr(4, 196, 4, 196, K.gras) + gP('M' + sP(14, 60) + 'Q' + sP(14, 14) + ' ' + sP(60, 14) + 'L' + sP(140, 14) + 'Q' + sP(186, 14) + ' ' + sP(186, 60) + 'L' + sP(186, 140) + 'Q' + sP(186, 186) + ' ' + sP(140, 186) + 'L' + sP(60, 186) + 'Q' + sP(14, 186) + ' ' + sP(14, 140) + 'Z', bn);
    s += [0, 7].map(o => gL('M' + sP(21 + o, 62) + 'Q' + sP(21 + o, 21 + o) + ' ' + sP(62, 21 + o) + 'L' + sP(138, 21 + o) + 'Q' + sP(179 - o, 21 + o) + ' ' + sP(179 - o, 62) + 'L' + sP(179 - o, 138) + 'Q' + sP(179 - o, 179 - o) + ' ' + sP(138, 179 - o) + 'L' + sP(62, 179 - o) + 'Q' + sP(21 + o, 179 - o) + ' ' + sP(21 + o, 138) + 'Z', '#ffffff', 0.5, gO(0.65))).join('');
    const g = K.W ? '#e9f0f5' : '#6db365'; for (let i = 0; i < 6; i++) s += K.gr(44 + i * 18.7, 44 + (i + 1) * 18.7, 38, 162, i % 2 ? g : mix(g, '#ffffff', 0.12));
    s += K.gr(44, 156, 38, 162, 'none', 0, ' stroke="' + l + '" stroke-width=".9"') + K.ln(l, 0.9, [44, 100], [156, 100]) + K.disc(100, 100, 0, 17, 'none', ' stroke="' + l + '" stroke-width=".9"') + K.gr(76, 124, 38, 58, 'none', 0, ' stroke="' + l + '" stroke-width=".8"') + K.gr(76, 124, 142, 162, 'none', 0, ' stroke="' + l + '" stroke-width=".8"');
    if (!K.l) s += lbG(K, 'sport');
    return s + [[10, 10], [190, 10], [10, 190], [190, 190]].map(p => K.ln('#8b95a5', 1.1, [...p, 0], [...p, 62]) + (K.lit ? gE(stX(...p), stY(...p, 62), 16, 13, 'url(#hg-stg)') : '') + gR(stX(...p) - 3, stY(...p, 66), 6, 2.6, K.lit ? 'rgb(255,246,205)' : '#dfe4ea')).join('');
  },
  baeck(K) {
    const c = '#f0dcb4', X = stX(50, 72), Y = stY(50, 72, 42);
    return K.gr(4, 96, 4, 96, K.pf) + K.sh(20, 82, 18, 70) + K.box(20, 82, 18, 70, 0, 40, c) + K.wL(22, 50, 70, 5, 23, 1, 1, 0.88, 0.94) + K.wL(63, 82, 70, 5, 23, 1, 1, 0.8, 0.94) + K.L(52, 62, 70, 0, 23, '#8a5a34') + K.wR(82, 18, 70, 8, 34, 2, 1, 0.5, 0.8) + [0, 1, 2, 3, 4, 5].map(i => K.pg(i % 2 ? '#fffaf0' : '#d58b3e', [21 + i * 10, 70, 33], [31 + i * 10, 70, 33], [31 + i * 10, 80, 25], [21 + i * 10, 80, 25])).join('') + K.sat(20, 82, 18, 70, 40, 26, '#9c5a3c', c, 1, 5) + '<g transform="translate(' + gn(X) + ' ' + gn(Y) + ')">' + gC(0, 0, 5, '#fff7e4', ' stroke="#a86a2e" stroke-width=".8"') + gL('M-2.4 2.2C-4-1-2.6-2.8-1-2S1 1.6 2.2 2.2M2.4 2.2C4-1 2.6-2.8 1-2S-1 1.6-2.2 2.2', '#a86a2e', 1.1) + '</g>' + K.box(66, 73, 26, 33, 52, 76, '#9a5442') + (K.l ? '' : K.box(22, 36, 82, 90, 0, 7, '#a9784a', K.W ? '#ffffff' : '#e3b36c') + K.bush(92, 90, 0.8) + lbG(K, 'baeck'));
  },
  cafe(K, c) {
    return K.gr(4, 96, 4, 96, K.pf) + K.sh(14, 84, 10, 50) + K.box(14, 84, 10, 50, 0, 44, '#f4ead8') + K.L(14, 84, 50.3, 30, 44, c) + K.R(84.3, 10, 50, 30, 44, c) + K.wL(16, 44, 50, 4, 28, 1, 1, 0.9, 0.94) + K.wL(58, 84, 50, 4, 28, 1, 1, 0.86, 0.94) + K.L(46, 56, 50, 0, 27, '#6b4a34') + K.wR(84, 10, 50, 4, 28, 2, 1, 0.7, 0.9) + '<g transform="translate(' + gn(stX(50, 50)) + ' ' + gn(stY(50, 50, 37)) + ')">' + gP('M-3-2.2h5.4v2.6a2.7 2.7 0 0 1-5.4 0z', '#ffffff') + gL('M2.6-1.4a1.4 1.4 0 0 1 0 2.4', '#ffffff', 0.8) + '</g>' + K.gr(18, 80, 14, 46, K.W ? '#ffffff' : '#b9b0a0', 44) + K.lamp(95, 57) + lbG(K, 'cafe', c) + (K.l > 1 ? '' : K.bush(8, 95, 0.8) + K.bush(94, 95, 0.7));
  },
  markt(K) {
    const st = (x, y, a, f) => K.box(x, x + 30, y + 4, y + 18, 0, 10, '#a9784a', '#c79a66') + f.map((k, i) => gC(stX(x + 5 + i * 5, y + 12), stY(x + 5 + i * 5, y + 12, 13), 1.4, k)).join('') + [[x, y], [x + 30, y + 22], [x, y + 22], [x + 30, y]].map(p => K.ln('#8a6a48', 0.8, [...p, 0], [...p, 26])).join('') + [0, 1, 2, 3, 4].map(i => K.pg(K.W ? (i % 2 ? '#ffffff' : '#e9eff4') : i % 2 ? '#fffdf5' : a, [x - 2 + i * 6.8, y - 2, 33], [x - 2 + (i + 1) * 6.8, y - 2, 33], [x - 2 + (i + 1) * 6.8, y + 26, 25], [x - 2 + i * 6.8, y + 26, 25])).join('');
    let s = K.gr(1, 99, 1, 99, K.pf), d = ''; for (let i = 13; i < 99; i += 12.2) d += 'M' + sP(i, 1) + 'L' + sP(i, 99) + 'M' + sP(1, i) + 'L' + sP(99, i);
    return s + gL(d, '#b9ab90', 0.5, gO(0.6)) + st(14, 10, '#d8574a', ['#d8453a', '#e8a13a', '#7cb557', '#d8453a']) + st(58, 14, '#4f8fc4', ['#f3a5bd', '#ffd84d', '#c99ae0', '#ffffff']) + K.man(50, 44, '#5fa278') + K.man(30, 48, '#7f6bb0', '#6b4630') + st(12, 58, '#5fa278', ['#f2cf77', '#f7e7b8', '#f2cf77', '#e8c25a']) + st(58, 60, '#e0a24a', ['#b5773a', '#d9a05b', '#b5773a', '#8a5a30']) + K.man(50, 88, '#c65a50');
  },
  halt(K) {
    const gl = K.lit ? 'rgb(255,226,150)' : '#a9cfe2', X = stX(80, 78), Y = stY(80, 78, 40);
    return K.gr(4, 96, 4, 96, K.pf) + K.tree(14, 16, 0.8) + K.sh(24, 78, 34, 58) + gP(stPo([24, 34, 0], [78, 34, 0], [78, 34, 30], [24, 34, 30]), gl, gO(0.62)) + gP(stPo([24, 34, 0], [24, 58, 0], [24, 58, 30], [24, 34, 30]), gl, gO(0.5)) + K.bank(50, 42) + K.man(42, 50, '#5b8fbf') + K.man(64, 56, '#e08b48', '#8a5b3c') + [[24, 34], [78, 34], [24, 58], [78, 58]].map(p => K.ln('#4c5566', 1.1, [...p, 0], [...p, 31])).join('') + K.box(20, 82, 30, 62, 31, 34, '#5b6472') + K.ln('#4c5566', 1.1, [80, 78, 0], [80, 78, 36]) + gC(X, Y, 4.6, '#f7d23e', ' stroke="#2f8a4c" stroke-width="1.2"') + gL('M' + gn(X - 1.5) + ' ' + gn(Y - 2) + 'v4M' + gn(X + 1.5) + ' ' + gn(Y - 2) + 'v4M' + gn(X - 1.5) + ' ' + gn(Y) + 'h3', '#2f8a4c', 1.1) + K.bush(14, 88, 0.8);
  },
  radst(K) {
    const X = stX(50, 80), Y = stY(50, 80, 43); let s = K.gr(4, 96, 4, 96, K.pf) + K.sh(12, 88, 14, 80) + K.gr(12, 88, 14, 80, '#a7adb7') + gP(stPo([12, 14, 0], [88, 14, 0], [88, 14, 38], [12, 14, 38]), K.lit ? 'rgb(240,214,150)' : '#c3ccd6') + gP(stPo([12, 14, 0], [12, 80, 0], [12, 80, 38], [12, 14, 38]), K.lit ? 'rgb(222,196,138)' : '#b3bdc9');
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) s += stGrab(K, 22 + i * 14, 28 + j * 18, ['#c65a50', '#5b8fbf', '#5fa278', '#e08b48', '#7f6bb0'][(i + j * 2) % 5]);
    s += [[12, 80], [37, 80], [63, 80], [88, 80], [88, 47], [88, 14]].map(p => K.ln('#4c5566', 1.3, [...p, 0], [...p, 38])).join('') + K.box(8, 92, 10, 84, 38, 45, '#4b8a63', K.W ? '#ffffff' : '#7fb069') + (K.W ? '' : [[26, 26], [52, 34], [74, 24], [36, 58], [68, 62]].map(p => gE(stX(...p), stY(...p, 45), 4, 1.7, '#a5cc84')).join(''));
    return s + '<g transform="translate(' + gn(X) + ' ' + gn(Y - 7) + ')">' + gR(-7, -5, 14, 10, '#2f6fc0', ' rx="1.6"') + gC(-3, 1.4, 2, 'none', ' stroke="#fff" stroke-width=".9"') + gC(3, 1.4, 2, 'none', ' stroke="#fff" stroke-width=".9"') + gL('M-3 1.4l2-3.4h2.6L3 1.4M-1-2l1.4 3.2', '#ffffff', 0.9) + '</g>';
  },
  laden(K, c) {
    let s = K.gr(4, 196, 4, 96, K.W ? '#dde2e7' : '#b8bcc3') + K.sh(12, 150, 12, 62) + K.box(12, 150, 12, 62, 0, 38, '#f1eee6') + K.L(12, 150, 62.3, 28, 38, c) + K.R(150.3, 12, 62, 28, 38, c) + K.wL(14, 74, 62, 3, 26, 4, 1, 0.88, 0.94) + K.wL(98, 148, 62, 3, 26, 3, 1, 0.88, 0.94) + K.wL(76, 96, 62, 0, 26, 2, 1, 0.92, 0.98, '#4c5566') + K.box(70, 102, 62, 74, 27, 30, c) + K.box(40, 66, 24, 44, 38, 46, '#c9c6bd');
    s += '<g transform="translate(' + gn(stX(86, 62)) + ' ' + gn(stY(86, 62, 45)) + ')">' + gC(0, 0, 5.4, c, ' stroke="#fff" stroke-width="1"') + gL('M-3.2-1.8h1.2l1 3.2h2.8l.9-2.4h-4.2', '#ffffff', 0.9) + gC(-0.6, 2.7, 0.6, '#ffffff') + gC(1.6, 2.7, 0.6, '#ffffff') + '</g>' + [112, 130, 148, 166, 184].map(x => K.ln('#ffffff', 0.9, [x, 74, 0.2], [x, 94, 0.2])).join('');
    return s + stCar(K, 121, 84, 1, '#5b8fbf') + stCar(K, 157, 84, 1, '#c65a50') + K.man(66, 82, '#7f6bb0') + K.tree(178, 30, 0.9) + K.tree(182, 56, 0.7);
  },
  schule(K) {
    const c = '#e9c98f', X = stX(100, 74), Y = stY(100, 74, 68); return K.gr(4, 196, 4, 96, K.pf) + K.sh(12, 188, 16, 66) + K.box(12, 188, 16, 66, 0, 52, c) + K.wL(12, 76, 66, 6, 50, 4, 2, 0.6, 0.66) + K.wL(124, 188, 66, 6, 50, 4, 2, 0.6, 0.66) + K.wR(188, 16, 66, 6, 50, 3, 2, 0.5, 0.66) + K.walm(12, 188, 16, 66, 52, 26, '#a8503a', 4, 0.7) + K.box(76, 124, 14, 74, 0, 58, mix(c, '#ffffff', 0.35)) + K.wL(78, 122, 74, 30, 54, 3, 1, 0.6, 0.8) + K.L(92, 108, 74, 0, 24, '#7a4a30') + K.L(99.4, 100.6, 74.2, 0, 24, '#4e2e1c') + K.sat(76, 124, 14, 74, 58, 28, '#a8503a', mix(c, '#ffffff', 0.35), 1, 4) + gC(X, Y, 3.9, '#fffdf6', ' stroke="#7a4a30" stroke-width=".9"') + gL('M' + gn(X) + ' ' + gn(Y - 2.4) + 'V' + gn(Y) + 'L' + gn(X + 1.6) + ' ' + gn(Y + 1), '#3c4658', 0.8) + K.box(88, 112, 74, 80, 0, 3, '#cfc7b7') + K.tree(16, 84, 0.65) + K.tree(188, 80, 0.65) + (K.l > 1 ? '' : lbG(K, 'schule'));
  },
  bib(K) {
    let s = K.gr(4, 196, 4, 96, K.pf) + K.sh(12, 186, 14, 72) + K.box(12, 124, 14, 72, 0, 78, '#c9d6de') + K.wL(13, 123, 72, 3, 76, 8, 3, 0.84, 0.84, '#f4f6f7'); const bc = ['#c65a50', '#e0a24a', '#5b8fbf', '#5fa278', '#7f6bb0', '#f2cf77'], r = gRnd(11);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 26; i++) if (r() < 0.8) s += K.L(15 + i * 4.15, 18 + i * 4.15, 72.2, 6.6 + k * 24.3, 14 + k * 24.3 + r() * 5, bc[Math.floor(r() * 6)], gO(0.85));
    s += K.box(8, 128, 10, 76, 78, 83, '#8b95a5') + K.box(124, 186, 20, 72, 0, 50, '#b5694f') + K.wR(186, 20, 72, 8, 46, 3, 1, 0.36, 0.86) + K.wL(150, 186, 72, 10, 44, 3, 1, 0.4, 0.9) + K.L(129, 145, 72, 0, 28, '#3c4658') + K.box(120, 190, 16, 76, 50, 54, '#8b95a5');
    return s + '<g transform="translate(' + gn(stX(167, 78)) + ' ' + gn(stY(167, 78, 62)) + ')">' + gP('M0 0C-2-2-5-2.4-7.6-1.6V-7.8C-5-8.6-2-8.2 0-6.4C2-8.2 5-8.6 7.6-7.8V-1.6C5-2.4 2-2 0 0Z', '#fffdf6', ' stroke="#3c4658" stroke-width=".8"') + gL('M0-6.2V0', '#3c4658', 0.7) + '</g>' + K.bank(40, 88) + K.man(96, 86, '#e08b48') + stGrab(K, 160, 88, '#5b8fbf') + stGrab(K, 172, 88, '#c65a50') + K.tree(16, 90, 0.6);
  },
  feuer(K) {
    const c = '#c4523f', to = x => K.L(x, x + 21, 70, 0, 27, '#f4f1ea') + [7, 14, 21].map(z => K.L(x, x + 21, 70.2, z, z + 0.9, '#b9b3a8')).join('');
    return K.gr(4, 96, 4, 96, K.W ? '#dde2e7' : '#b8bcc3') + K.sh(10, 86, 14, 70) + K.box(10, 28, 18, 38, 0, 96, c) + K.wL(12, 26, 38, 62, 92, 1, 2, 0.6, 0.6) + K.wR(28, 18, 38, 62, 92, 1, 2, 0.5, 0.6) + K.walm(10, 28, 18, 38, 96, 14, '#5b6472', 3) + K.box(26, 88, 16, 70, 0, 44, c) + to(31) + to(60) + K.L(26, 88, 70.2, 31, 34, '#fffdf6') + K.R(88.2, 16, 70, 31, 34, '#fffdf6') + K.wR(88, 16, 70, 6, 28, 2, 1, 0.5, 0.8) + K.gr(30, 84, 20, 66, K.W ? '#ffffff' : '#9c8d84', 44) +
      stBus(K, 71, 82, '#d8372b') + K.ln('#e6eaef', 1.4, [71, 74, 17], [71, 94, 17]) + K.man(40, 84, '#2f3644', '#f2cf77');
  },
  bahn(K) {
    const c = '#c98468', X = stX(68, 62), Y = stY(68, 62, 60); let s = K.gr(4, 196, 4, 96, K.pf) + K.sh(12, 126, 10, 56) + K.box(12, 124, 12, 56, 0, 44, c) + K.wL(12, 50, 56, 5, 40, 3, 1, 0.56, 0.86) + K.wL(86, 124, 56, 5, 40, 3, 1, 0.56, 0.86) + K.wR(124, 12, 56, 5, 40, 3, 1, 0.5, 0.86) + K.walm(12, 124, 12, 56, 44, 20, '#5b6472', 4, 0.7) + K.box(50, 86, 10, 62, 0, 52, mix(c, '#ffffff', 0.3)) + K.wL(54, 82, 62, 0, 32, 2, 1, 0.8, 1) + K.sat(50, 86, 10, 62, 52, 20, '#5b6472', mix(c, '#ffffff', 0.3), 1, 3) + gC(X, Y - 0.5, 4, '#fffdf6', ' stroke="#3c4658" stroke-width=".9"') + gL('M' + gn(X) + ' ' + gn(Y - 3) + 'V' + gn(Y - 0.5) + 'L' + gn(X + 1.7) + ' ' + gn(Y + 0.4), '#3c4658', 0.8);
    s += K.bhU || ''; if (K.bhG) s += K.bhG; else { s += K.gr(1, 199, 70, 94, K.W ? '#dcdfe2' : '#a89c8c'); let d = ''; for (let x = 3; x < 199; x += 6) d += 'M' + sP(x, 73) + 'L' + sP(x, 91); s += gL(d, '#7a6248', 1.2) + K.ln('#8b95a5', 1, [1, 77], [199, 77]) + K.ln('#8b95a5', 1, [1, 87], [199, 87]); }
    return s + (K.bhG ? '' : K.box(60, 176, 75, 89, 3, 24, '#f4f1ea', K.W ? STSN : '#c9ced6') + K.L(60, 176, 89.2, 3, 8, '#c4392f') + K.wL(62, 158, 89, 11, 21, 9, 1, 0.8, 0.86, 0) + K.wR(176, 75, 89, 10, 21, 1, 1, 0.8, 0.9, 0) + K.L(116, 118, 89.2, 3, 24, '#8b95a5')) + K.box(140, 190, 30, 50, 26, 29, '#5b6472') + K.ln('#4c5566', 1, [146, 40, 0], [146, 40, 26]) + K.ln('#4c5566', 1, [184, 40, 0], [184, 40, 26]) + (K.bhL || (K.bhU ? K.man(40, 62, '#5b8fbf') + K.man(134, 62, '#e08b48', '#6b4630') : K.man(156, 58, '#5b8fbf') + K.man(168, 60, '#e08b48', '#6b4630'))) + (K.bhS || '') + (K.bhZ || '');
  },
  wind(K) { const X = stX(50, 50), Y = stY(50, 50, 172), b = gP('M-1.2 0C-2.2-8-1.4-22 0-30C1.4-20 1.6-8 1.2 0Z', '#fbfcfd', ' stroke="#b8c2cd" stroke-width=".5"'); return K.gr(4, 96, 4, 96, K.gras) + K.disc(50, 50, 0, 16, '#cfd4d8') + K.cyl(50, 50, 5, 0, 172, '#eef1f4', '#eef1f4', 2.6) + '<g transform="translate(' + gn(X) + ' ' + gn(Y) + ')"><g class="st-wr">' + [0, 120, 240].map(a => '<g transform="rotate(' + a + ')">' + b + '</g>').join('') + '</g>' + gC(0, 0, 2.1, '#dfe5ea') + '</g>' + K.box(66, 82, 66, 80, 0, 13, '#8fa58c') + K.bush(20, 76, 0.9, '#ffd84d') + K.bush(78, 24, 0.8, '#ffffff') + K.bush(34, 88, 0.8); },
  klinik(K) {
    const c = '#f3f1ec', X = stX(97, 120), Y = stY(97, 120, 101); let s = K.gr(4, 196, 4, 196, K.pf) + K.gr(10, 60, 150, 192, K.gras) + K.sh(20, 176, 20, 120) + K.box(116, 178, 24, 168, 0, 58, c) + K.wL(116, 178, 168, 4, 56, 4, 3, 0.6, 0.56) + K.wR(178, 24, 168, 4, 56, 8, 3, 0.6, 0.56) + K.box(18, 124, 20, 120, 0, 92, c) + K.wL(18, 80, 120, 4, 88, 4, 4, 0.62, 0.54) + K.wR(124, 24, 116, 60, 90, 6, 1, 0.6, 0.6) + K.L(80, 114, 120.3, 0, 92, '#5b8fbf') + K.wL(82, 112, 120, 24, 76, 2, 2, 0.7, 0.7) + K.L(88, 106, 120.5, 0, 20, '#3c4658');
    s += K.box(78, 116, 120, 138, 20, 24, '#5b8fbf') + K.gr(26, 116, 28, 112, K.W ? '#ffffff' : '#c3c7cc', 92) + K.disc(62, 68, 92, 27, '#5f6b7a') + K.disc(62, 68, 92, 22, 'none', ' stroke="#ffffff" stroke-width="1.2"') + gL('M' + sP(54, 60, 92) + 'L' + sP(54, 78, 92) + 'M' + sP(70, 60, 92) + 'L' + sP(70, 78, 92) + 'M' + sP(54, 69, 92) + 'L' + sP(70, 69, 92), '#ffffff', 1.6);
    s += '<g transform="translate(' + gn(X) + ' ' + gn(Y) + ')">' + gR(-6, -6, 12, 12, '#2f6fc0', ' rx="2"') + gL('M-2.6-3.4v6.8M2.6-3.4v6.8M-2.6 0h5.2', '#ffffff', 1.7) + '</g>'; return s + stBus(K, 96, 158, '#fbfbf9', '#d8453a') + K.tree(24, 164, 0.95) + K.tree(46, 182, 0.8, 1) + K.bush(20, 188, 0.8) + K.man(120, 184, '#5b8fbf') + K.lamp(70, 190) + hePark(K);
  },
  uni(K) {
    const c = '#c4735a', st = '#f3ead8'; let s = K.gr(4, 196, 4, 196, K.gras) + K.gr(90, 110, 118, 197, K.pf) + K.gr(4, 196, 150, 160, K.pf) + K.sh(12, 188, 34, 112);
    s += K.box(12, 188, 34, 104, 0, 60, c) + [[14, 62], [138, 186]].map(w => K.wL(w[0], w[1], 104, 4, 58, 4, 2, 0.5, 0.66, st)).join('') + K.wR(188, 34, 104, 4, 58, 5, 2, 0.46, 0.66, st) + K.L(12, 188, 104.4, 29, 32, st) + K.L(12, 188, 104.4, 57, 61, st) + K.R(188.4, 34, 104, 57, 61, st) + K.walm(12, 188, 34, 104, 60, 26, '#6b7482', 4, 0.75) + K.cyl(100, 76, 26, 74, 102, st) + K.wL(84, 116, 102, 78, 92, 4, 1, 0.4, 0.9, 0) + K.dome(100, 76, 28, 102, 40, '#5f8f86') + K.cyl(100, 76, 5, 138, 150, st) + K.cone(100, 76, 6, 150, 12, '#c9a24a');
    s += K.box(66, 134, 100, 112, 0, 58, st) + K.L(68, 132, 112.2, 4, 54, '#8a5a48') + K.L(92, 108, 112.4, 4, 34, '#4e2e1c') + K.box(64, 136, 112, 124, 0, 4, '#dcd3c0') + [70, 83, 113, 126].map(x => K.cyl(x, 120, 3.4, 4, 56, '#fbf6ea')).join('') + K.box(64, 136, 100, 124, 56, 62, st) + K.sat(64, 136, 100, 124, 62, 22, '#6b7482', st, 0, 1) + K.pg(shade(st, 1), [66, 124.4, 62], [134, 124.4, 62], [100, 124.4, 82]) + gC(stX(100, 124.4), stY(100, 124.4, 69), 2.4, '#c9a24a');
    return s + K.tree(24, 138, 0.9) + (K.l > 1 ? '' : K.tree(170, 136, 0.95, 1) + K.tree(176, 182, 0.95)) + K.tree(26, 182, 1) + (K.l ? '' : K.bank(140, 146)) + K.lamp(82, 172) + K.lamp(118, 186) + (K.l ? '' : lbG(K, 'uni'));
  },
  licht(K) {
    const f = ['rgb(255,120,110)', 'rgb(255,214,110)', 'rgb(130,225,160)', 'rgb(140,190,255)', 'rgb(230,150,255)'], lp = [[20, 26, 34], [36, 38, 30], [52, 47, 28], [68, 38, 30], [84, 26, 34], [22, 68, 30], [40, 76, 26], [60, 76, 26], [80, 68, 30]];
    return K.gr(1, 99, 1, 99, K.gras) + K.disc(50, 56, 0, 30, K.pf) + K.tree(10, 12, 1, 1) + K.tree(50, 10, 1) + K.tree(90, 12, 1, 1) + K.ln('#3c4658', 0.6, [12, 18, 40], ...lp.slice(0, 5).map(p => [p[0], p[1], p[2] + 5]), [90, 18, 40]) + K.ln('#3c4658', 0.6, [8, 60, 36], ...lp.slice(5).map(p => [p[0], p[1], p[2] + 5]), [94, 60, 36]) + K.ln('#6b4a2e', 1.2, [8, 60, 0], [8, 60, 37]) + K.ln('#6b4a2e', 1.2, [94, 60, 0], [94, 60, 37]) + K.bank(50, 88) + K.man(44, 62, '#7f6bb0') + K.man(56, 58, '#e08b48') +
      lp.map((p, i) => { const x = stX(p[0], p[1]), y = stY(...p); return (K.lit ? gE(x, y, 9, 8, 'url(#hg-stg)') : '') + gE(x, y, 2.3, 2.7, f[i % 5]); }).join('') + K.bush(20, 90, 0.8) + K.bush(84, 90, 0.8);
  },
  kino(K) {
    const c = '#6d4a86', y = K.lit ? 'rgb(255,220,120)' : '#f2cf77'; let s = K.gr(4, 96, 4, 96, K.pf) + K.sh(14, 84, 14, 74) + K.box(14, 86, 14, 74, 0, 64, c) + K.L(20, 80, 74.2, 40, 60, '#fbf6ea') + K.pg('#d8574a', [24, 74.4, 43], [42, 74.4, 43], [42, 74.4, 57], [24, 74.4, 57]) + K.L(45, 60, 74.4, 43, 57, '#4f8fc4') + K.L(63, 76, 74.4, 43, 57, '#e0a24a') + K.L(24, 76, 74.2, 0, 24, '#3a2748') + K.wL(26, 46, 74.4, 0, 22, 2, 1, 0.8, 1, 0) + K.wL(54, 74, 74.4, 0, 22, 2, 1, 0.8, 1, 0) + K.box(16, 84, 74, 86, 25, 33, '#c4392f');
    for (let i = 0; i < 9; i++) s += gC(stX(20 + i * 7.5, 86), stY(20 + i * 7.5, 86, 29), 1, y); for (let i = 0; i < 2; i++) s += gC(stX(84, 77 + i * 6), stY(84, 77 + i * 6, 29), 1, y);
    s += K.box(82, 90, 66, 74, 22, 88, '#c4392f'); for (let i = 0; i < 6; i++) s += gC(stX(86, 74), stY(86, 74, 30 + i * 10), 1.3, y); return s + (K.lit ? gE(stX(50, 88), stY(50, 88, 14), 26, 13, 'url(#hg-stg)', gO(0.8)) : '') + gP(vStar(stX(86, 70), stY(86, 70, 100), 5, 2.1, 5), y) + K.man(34, 92, '#5fa278') + K.man(42, 94, '#e08b48', '#8a5b3c');
  },
  stern(K) {
    const X = stX(50, 48), Y = stY(50, 48, 58); return K.gr(1, 99, 1, 99, K.gras) + K.tree(12, 14, 0.9) + K.fir(88, 16, 0.8) + K.disc(50, 50, 0, 36, '#1d2a20', gO(0.17)) + K.box(24, 76, 60, 82, 0, 20, '#e9e4d8') + K.wL(24, 44, 82, 5, 17, 2, 1, 0.6, 0.9) + K.wL(58, 76, 82, 5, 17, 2, 1, 0.6, 0.9) + K.L(46, 55, 82, 0, 17, '#39577c') + K.cyl(50, 48, 26, 0, 52, '#f1ede3') + K.cyl(50, 48, 28, 50, 55, '#c9ced6') + K.dome(50, 48, 27, 55, 46, '#dfe5ea') + gP('M' + gn(X - 2.6) + ' ' + gn(Y + 4) + 'Q' + gn(X - 5) + ' ' + gn(Y - 9) + ' ' + gn(X - 1) + ' ' + gn(Y - 16) + 'L' + gn(X + 3) + ' ' + gn(Y - 15.6) + 'Q' + gn(X + 1) + ' ' + gn(Y - 8) + ' ' + gn(X + 3.4) + ' ' + gn(Y + 4.4) + 'Z', '#2b3358') + gL('M' + gn(X) + ' ' + gn(Y - 4) + 'L' + gn(X - 5) + ' ' + gn(Y - 17), '#8b95a5', 3) + gL('M' + gn(X - 4.4) + ' ' + gn(Y - 15.4) + 'L' + gn(X - 5.4) + ' ' + gn(Y - 18), '#d5a64a', 3.4) + K.bush(16, 88, 0.8) + K.bush(86, 86, 0.9, '#ffffff');
  },
  rad(K) {
    const X = stX(100, 46), Y = stY(100, 46, 92), R = 31, n = 10, cl = ['#d8574a', '#e0a24a', '#5fa278', '#4f8fc4', '#7f6bb0'], y = K.lit ? 'rgb(255,226,140)' : '#fff3c4'; let sp = '', g = '';
    for (let i = 0; i < n; i++) { const a = i * 36 * Math.PI / 180, x = Math.cos(a) * R, z = Math.sin(a) * R; sp += 'M0 0L' + gn(x) + ' ' + gn(z); g += gC(x, z, 1.4, y) + '<g transform="translate(' + gn(x) + ' ' + gn(z) + ')"><g class="st-go">' + gL('M0 0V2.4', '#4c5566', 0.8) + gP('M-3.4 2.4H3.4L2.6 7.4H-2.6Z', cl[i % 5]) + gP('M-3.8 2.6Q0-1.2 3.8 2.6Z', mix(cl[i % 5], '#ffffff', 0.4)) + '</g></g>'; }
    return K.gr(4, 196, 4, 96, K.pf) + K.sh(70, 130, 26, 70) + K.box(60, 140, 30, 66, 0, 6, '#8b95a5') + gL('M' + sP(70, 32, 6) + 'L' + gn(X) + ' ' + gn(Y) + 'L' + sP(130, 32, 6), '#7a8494', 2.2) + (K.lit ? gE(X, Y, 46, 42, 'url(#hg-stg)', gO(0.7)) : '') + '<g transform="translate(' + gn(X) + ' ' + gn(Y) + ')"><g class="st-rr">' + gC(0, 0, R, 'none', ' stroke="#f4f1ea" stroke-width="2"') + gC(0, 0, R - 5, 'none', ' stroke="#c9ced6" stroke-width="1"') + gL(sp, '#c9ced6', 0.9) + g + '</g>' + gC(0, 0, 3.6, '#d8574a') + gC(0, 0, 1.5, y) + '</g>' + gL('M' + sP(70, 62, 6) + 'L' + gn(X) + ' ' + gn(Y) + 'L' + sP(130, 62, 6), '#eef1f4', 2.6) + K.box(20, 40, 56, 74, 0, 20, '#f2cf77') + K.walm(20, 40, 56, 74, 20, 10, '#d8574a', 3) + K.wL(20, 40, 74, 8, 18, 1, 1, 0.7, 0.9) + K.man(50, 82, '#5b8fbf') + K.man(60, 86, '#c65a50') + K.man(70, 84, '#5fa278', '#6b4630') + K.tree(180, 24, 0.9) + K.bush(170, 84, 0.9, '#f3a5bd') + K.lamp(150, 88);
  }
};
// Auto und Bus: ax 0 fährt entlang X, 1 entlang Y
function stCar(K, x, y, ax, c, z0) {
  const l = 14, w = 7, b = (a, d, e, z, h, k, t) => (ax ? K.box(x - e, x + e, y + a, y + d, z, h, k, t) : K.box(x + a, x + d, y - e, y + e, z, h, k, t)), W = K.W;
  return K.gr(...(ax ? [x - w - 2, x + w + 2, y - l - 2, y + l + 2] : [x - l - 2, x + l + 2, y - w - 2, y + w + 2]), '#1d2a20', 0, gO(0.22)) + b(-l, l, w, 2.4, 9, c, mix(c, '#ffffff', 0.28)) + b(-8, 7, w - 1, 9, 16, K.lit ? '#5d6b85' : '#a9cbe0', W ? STSN : mix(c, '#ffffff', 0.28)) + [[-8, 1], [8, 1]].map(p => { const q = ax ? [x + w, y + p[0]] : [x + p[0], y + w]; return gE(stX(...q), stY(...q, 2.4), 1.5, 1.7, '#2f3644'); }).join('');
}
function stBus(K, x, y, c, s) {
  const l = 16, w = 9; return K.gr(x - w - 2, x + w + 2, y - l - 2, y + l + 2, '#1d2a20', 0, gO(0.2)) + K.box(x - w, x + w, y - l, y + l, 3, 22, c, K.W ? STSN : mix(c, '#ffffff', 0.35)) + K.wL(x - w, x + w, y + l, 11, 20, 1, 1, 0.8, 0.9, 0) + K.wR(x + w, y - l, y + l, 12, 19, 3, 1, 0.8, 0.9, 0) + (s ? K.R(x + w + 0.2, y - l, y + l, 7, 9.4, s) : '') + [-9, 9].map(d => gE(stX(x + w, y + d), stY(x + w, y + d, 3), 1.6, 1.8, '#2f3644')).join('');
}
// Alle Bauwerke eines Zustands als Bild. Die Drehung 1 spiegelt das Bild, bei r 2 und 3 wechselt dazu die Bepflanzung
const stZ = (id, l) => (id === 'rat' ? PAZ[l || 0] : id === 'hoch' && l ? 214 + 27 * l + (l > 9 ? 34 : l > 8 ? 26 : 0) : id === 'see' && l > 1 ? 160 : id === 'film' && l > 1 ? 196 : id === 'eis' && l ? 92 : l && STH[id] ? Math.max(stIt(id).z, STH[id][l] - 30) : stIt(id).z); // Höhe je Stufe
// So viel Platz braucht ein Bild nach oben, damit nichts abgeschnitten wird: gemessen an der Zeichnung jeder Stufe
const STH = {ubahn: [104, 104, 104], sportc: [122, 128, 140], fit: [118, 140, 150], gesund: [124, 146, 160], efh: [101, 101, 108, 135], reihe: [112, 112, 129, 143], alt: [169, 169, 179, 213], wg: [159, 160, 177, 199], baumhaus: [150, 149, 196], hoch: [255, 270, 297, 319, 346, 373, 400, 427, 454, 518, 562], park: [102, 102, 107], wald: [101, 101, 101], teich: [104, 104, 104], see: [117, 117, 174], spiel: [99, 99, 106], garten: [99, 99, 99], brunnen: [97, 97, 113], sport: [126, 126, 149], schach: [97, 97, 97], eis: [99, 99, 99], zoo: [96, 96, 116], skate: [99, 99, 161], kletter: [162, 162, 181], buch: [107, 107, 109], kiosk: [104, 104, 107], spritz: [111, 137, 144], praxis: [105, 105, 117], dorfs: [114, 114, 118], baeck: [105, 105, 121], cafe: [102, 111, 111, 175], eisd: [146, 166, 207], apo: [108, 108, 156], markt: [93, 105, 111, 172], halt: [99, 99, 99], radst: [105, 108, 150], laden: [96, 99, 122], schule: [112, 112, 122, 126], bib: [144, 144, 174, 174], feuer: [157, 157, 185, 185], polizei: [103, 121, 183], musik: [123, 123, 148], theater: [141, 141, 150], museum: [116, 116, 143], film: [145, 162, 227], bahn: [106, 106, 106, 200], wind: [274, 274, 274], klinik: [200, 200, 213, 213], uni: [149, 149, 156, 156], postamt: [121, 121, 143], florist: [101, 101, 111], teehaus: [116, 116, 116], basar: [99, 99, 126], bake: [176, 176, 176], jazz: [125, 129, 129], ballon: [208, 208, 208], licht: [113, 113, 113], kino: [120, 120, 143], stern: [129, 129, 129]}, stH = (id, l) => (STH[id] ? STH[id][l || 0] : stZ(id, l));
let stDM = {}, stDN = 0;
function stDraw(id, q, r, c, P, l) { // gleiche Bauwerke werden nur einmal gezeichnet
  if (P || stIt(id).hof || PR !== PRS) return stDraw1(id, q, r, c, P, l); const k = [id, q.k, q.se, r, c, l || 0].join(); if (!stDM[k]) { if (++stDN > 260) { stDM = {}; stDN = 1; } stDM[k] = stDraw1(id, q, r, c, P, l); } return stDM[k];
}
function stDraw1(id, q, r, c, P, l) {
  const it = stIt(id), K = stKit(q, r), m = r & 1; const s = it.hof ? stHof(K, P) : it.te!=null ? stMiniTech(it,K,r) : stBau(id, K, it.c ? (STC[it.c][c] || STC[it.c][0])[1] : '', r, l || 0), t = gsTint(s, q.k);
  return m ? '<g transform="scale(-1 1)">' + t + '</g>' : t;
}
const stQ0 = (k, se) => { const gr = {spring: ['#a5d18a', '#94c578'], summer: ['#8fc672', '#80b963'], autumn: ['#bcbd74', '#adae65'], winter: ['#edf3f8', '#e2ebf3']}[se]; return {k, se, win: se === 'winter', lit: k === 'night' || k === 'dusk', c: {gr: gr[0], g2: gr[1]}}; };
const stDefs = () => '<defs><radialGradient id="hg-stg"><stop offset="0" stop-color="rgb(255,226,150)" stop-opacity=".85"/><stop offset=".4" stop-color="rgb(255,208,120)" stop-opacity=".32"/><stop offset="1" stop-color="rgb(255,198,96)" stop-opacity="0"/></radialGradient></defs>';
// --- Die Stadt als Hintergrund des Grundstücks: was auf der Karte hinter und neben dem Grundstück e steht, sieht man über dem Zaun.
// d ist die Entfernung in Feldern. Weiter weg wird alles kleiner und rückt nach oben und zur Mitte
const stUmT = d => 1 / (1 + 0.14 * d), stUmX = (e, x, d) => 400 + (x - e[1] - 1) * 112 * stUmT(d), stUmY = d => 264 + 42 * stUmT(d);
const stUmK = () => JSON.stringify([stBoard().p, stBoard().t, cityResidents().map(n => [n.id, n.own, n.wall, n.roof])]);
const stHofE = () => stBoard().p.find(e => e[0] === 'hof');
let stUmM = {};
function stUm(q, e) {
  if (!e) return ''; stMass(); const key = q.k + q.se + e.slice(0, 4) + stUmK(); if (stUmM[key]) return stUmM[key];
  // Ist das Grundstück gedreht, schaut es zur anderen Seite: Dann tauschen X und Y
  const g = e[3] & 1, um = p => (g ? [p[1], p[0]] : p); e = [e[0], ...um([e[1], e[2]])]; const Q = stQ0(q.k, q.se), T = s => gsTint(s, q.k), W = q.win, y0 = e[2], P = (x, y) => gn(stUmX(e, x, y0 - y)) + ' ' + gn(stUmY(y0 - y)), feld = (a, b, c, d) => 'M' + P(a, c) + 'L' + P(b, c) + 'L' + P(b, d) + 'L' + P(a, d) + 'Z';
  const F = {k: '', w: '', f: '', s: ''}; let s = '', wege = '';
  if (y0 > 0) {
    for (let y = 0; y < y0; y++) for (let x = 0; x < STN; x++) { const [a, b] = um([x, y]), c = stAt(a, b), r = stRd(c), M = art => { const m = stLang(stMask(a, b, art)); return g ? [m[1], m[0], m[3], m[2]] : m; }, arm = (z, h, m) => { if (m[0] || m[2]) F[z] += feld(m[0] ? x : x + 0.5 - h, m[2] ? x + 1 : x + 0.5 + h, y + 0.5 - h, y + 0.5 + h); if (m[1] || m[3]) F[z] += feld(x + 0.5 - h, x + 0.5 + h, m[1] ? y : y + 0.5 - h, m[3] ? y + 1 : y + 0.5 + h); }; if (stKa(c)) arm('k', 0.36, M('k')); if (r) arm(r, r === 'w' ? 0.15 : 0.32, M(r)); }
    wege = (F.k ? gP(F.k, W ? '#b4d4e3' : '#6bb3d0') : '') + (F.w ? gP(F.w, W ? '#d8d3c8' : '#dccda6') : '') + (F.f ? gP(F.f, W ? '#b4695e' : '#bb5a4b') : '') + (F.s ? gP(F.s, W ? '#7d8794' : '#7c8492') : '');
  }
  const L = stBoard().p.filter(o => o[0] !== e[0]).map(p => { const o = p.slice(), it = stIt(o[0]), [w, h] = um(stWh(it, o[3])); [o[1], o[2]] = um([o[1], o[2]]); o[3] = g ? o[3] ^ 1 : o[3]; return {o, it, w, h, d: Math.max(0, y0 - o[2] - h), da: o[2] < y0 + 2}; }).filter(l => l.da).sort((a, b) => b.d - a.d || Math.abs(b.o[1] - e[1]) - Math.abs(a.o[1] - e[1]));
  L.forEach(l => {
    const {o, it, w, h, d} = l, m = 1.8 * stUmT(d), x = stUmX(e, o[1] + w / 2, d), y = stUmY(d); if (x < -560 || x > 1360) return; let b = '';
    if (it.hof) { const n = stP(o), N = gsCtx({own: n.own || {}, wall: (PAINT.wall.find(c => c[0] === n.wall) || PAINT.wall[0])[0], roof: (PAINT.roof.find(c => c[0] === n.roof) || PAINT.roof[0])[0], st: n.st}, 'day', q.se, {who: 'x'}); N.lit = false; b = '<g transform="scale(.13) translate(-400 -345)">' + T(stFarb(['castle', 'mill', 'tree', 'treeh', 'bird', 'owl', 'fund', 'walls', 'roof', 'win', 'tower', 'door', 'solar', 'dormer', 'chim', 'boxes', 'hedge'].filter(id => N.o(id)).map(id => GPART[id](N)).join(''), N, Q.lit)) + '</g>'; }
    else { const r = o[3] & 1; b = '<g transform="translate(' + gn(h * 9 - w * 20) + ' ' + gn(-h * 5) + ')">' + stVorn(r, () => stDraw(o[0], Q, o[3], o[4], null, stLv(o))) + '</g>'; }
    s += '<g data-um="' + o[0].split(':')[0] + '" transform="translate(' + gn(x) + ' ' + gn(y) + ') scale(' + gn(m * 10) / 10 + ')">' + b + '</g>';
  });
  const r = s || wege ? '<g class="gs-um">' + T(wege) + s.replace(/hg-stg/g, 'hg-glow').replace(/ class="(?!gs-um)[^"]*"/g, '') + '</g>' : ''; if (Object.keys(stUmM).length > 8) stUmM = {}; return (stUmM[key] = r);
}
// --- Verbessern: Jedes Bauwerk hat drei Stufen, das Hochhaus zehn Ausbauten. l zeichnet das Haus schöner und moderner, t sagt, was dazukommt
const stHeb = (z, s) => '<g transform="translate(0 ' + gn(-z * SC) + ')">' + s + '</g>';
function stKitU(K) {
  const W = K.W, U = {}, pane = '#2b4f8c', holz = '#b98556', wm = K.lit ? 'rgb(255,224,140)' : '#fff3c4', bunt = ['rgb(255,120,110)', 'rgb(255,214,110)', 'rgb(130,225,160)', 'rgb(140,190,255)', 'rgb(230,150,255)']; U.holz = holz; U.wm = wm; U.bunt = bunt;
  U.pv = (x0, x1, y0, y1, z, n) => { let s = ''; const w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + i * w + 1, b = a + w - 2; s += K.L(a, b, y0, z, z + 6, '#8b95a5') + K.pg(pane, [a, y1, z + 1], [b, y1, z + 1], [b, y0, z + 8], [a, y0, z + 8]) + K.ln('#8fb2e6', 0.5, [a, (y0 + y1) / 2, z + 4.5], [b, (y0 + y1) / 2, z + 4.5]) + K.ln('#8fb2e6', 0.5, [(a + b) / 2, y1, z + 1], [(a + b) / 2, y0, z + 8]); } return s; };
  U.sd = (x0, x1, ya, za, yb, zb, n) => { const P = (t, u) => [x0 + (x1 - x0) * t, ya + (yb - ya) * u, za + (zb - za) * u + 0.8]; let s = K.pg(pane, P(0, 0), P(1, 0), P(1, 1), P(0, 1)); for (let i = 0; i <= n; i++) s += K.ln('#8fb2e6', 0.5, P(i / n, 0), P(i / n, 1)); return s + K.ln('#8fb2e6', 0.5, P(0, 0.5), P(1, 0.5)); }; // auf der vorderen Dachfläche
  U.gd = (x0, x1, y0, y1, z, b) => K.gr(x0, x1, y0, y1, W ? '#eef4f9' : '#7fb765', z) + stHeb(z, (b || []).map((p, i) => K.bush(p[0], p[1], p[2] || 0.6, ['#f3a5bd', '#ffd84d', '#ffffff'][i % 3])).join('')); // Dachgarten
  U.gl = (x0, x1, y0, y1, z0, z1, nx, ny, nz, c) => K.box(x0, x1, y0, y1, z0, z1, c || '#e8f0f4') + K.wL(x0, x1, y1, z0, z1, nx, nz, 0.88, 0.84, 0) + K.wR(x1, y0, y1, z0, z1, ny, nz, 0.88, 0.84, 0); // Glasbau
  U.bk = (x0, x1, y, z, d) => K.box(x0, x1, y - 1, y + (d || 4), z - 3, z, holz, W ? '#ffffff' : '#6b4a2e') + (W ? '' : Array.from({length: Math.max(2, Math.round((x1 - x0) / 4))}, (_, i, n = Math.max(2, Math.round((x1 - x0) / 4))) => { const x = x0 + 2 + i * (x1 - x0 - 4) / (n - 1); return gC(stX(x, y + 2), stY(x, y + 2, z + 1.6), 1.15, ['#f2496b', '#ffd23f', '#ffffff', '#7bb661'][i % 4]); }).join('')); // Blumenkasten
  U.li = (p, n, f) => { let s = ''; for (let k = 0; k + 1 < p.length; k++) { const a = p[k], b = p[k + 1], q = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - Math.sin(Math.PI * t) * 6]; s += K.ln('#3c4658', 0.45, q(0), q(0.25), q(0.5), q(0.75), q(1)); for (let i = 0; i < n; i++) { const v = q((i + 0.5) / n), x = stX(v[0], v[1]), y = stY(...v); s += (K.lit ? gE(x, y, 4.6, 4.2, 'url(#hg-stg)') : '') + gC(x, y + 0.6, 1.15, f ? bunt[(i + k) % 5] : wm); } } return s; }; // Lichterkette
  U.sc = (x, y, z, c) => stHeb(z, K.ln('#6b7482', 0.9, [x, y, 0], [x, y, 22]) + K.disc(x, y, 8, 6, '#f4efe4') + K.cone(x, y, 12, 17, 9, W ? '#f4f8fb' : c));
  U.ge = (x0, x1, y0, y1, z) => { let d = 'M' + sP(x0, y1, z + 8) + 'L' + sP(x1, y1, z + 8) + 'L' + sP(x1, y0, z + 8); for (let x = x0; x <= x1 + 0.1; x += 6) d += 'M' + sP(x, y1, z) + 'L' + sP(x, y1, z + 8); for (let y = y0; y <= y1; y += 6) d += 'M' + sP(x1, y, z) + 'L' + sP(x1, y, z + 8); return gL(d, '#dfe7ec', 0.6); }; // Geländer
  U.ra = (x0, x1, y, z0, z1) => { let s = ''; const r = gRnd(17), n = Math.round((x1 - x0) * (z1 - z0) / 38); for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0) * (0.4 + 0.6 * r()); s += gC(stX(x, y), stY(x, y, z), 1 + r() * 1.1, W ? '#6f8f7c' : ['#4f9553', '#6bae5e', '#86c274'][Math.floor(r() * 3)]); } return s; }; // begrünte Wand
  U.fa = (x, y, h, c) => K.ln('#8b95a5', 1, [x, y, 0], [x, y, h]) + K.pg(c, [x, y, h], [x + 14, y, h - 2], [x + 14, y, h - 11], [x, y, h - 10]);
  U.wa = W ? '#cfe3ee' : '#66bcd8';
  U.str = (x, y, z, h, c) => (W ? '' : gL('M' + sP(x, y, z) + 'v' + gn(-h * SC) + 'M' + sP(x, y, z + h) + 'q-3-2-4 3M' + sP(x, y, z + h) + 'q3-2 4 3', c || '#e6f7ff', 1.1));
  U.eauto = (x, y, c) => stCar(K, x, y, 1, c) + K.box(x - 3, x + 1, y - 21, y - 18, 0, 13, '#f4f6f7') + gC(stX(x - 1, y - 18), stY(x - 1, y - 18, 10), 0.9, '#39b36b');
  return U;
}
