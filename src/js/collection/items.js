const VZT = [['Wohnideen', '#64748b'], ['Schöne Stücke', '#15803d'], ['Seltene Stücke', '#2563eb'], ['Magische Stücke', '#7c3aed'], ['Legendäre Stücke', '#c2410c']];
const vStar = (x, y, R, r, n, rot) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = (rot || 0) * Math.PI / 180 + i * Math.PI / n - Math.PI / 2, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + gn(x + Math.cos(a) * q) + ' ' + gn(y + Math.sin(a) * q); } return d + 'Z'; };
const vSp = (x, y, s, f, o) => gP('M' + gn(x) + ' ' + gn(y - s) + 'Q' + gn(x + s * 0.14) + ' ' + gn(y - s * 0.14) + ' ' + gn(x + s) + ' ' + gn(y) + 'Q' + gn(x + s * 0.14) + ' ' + gn(y + s * 0.14) + ' ' + gn(x) + ' ' + gn(y + s) + 'Q' + gn(x - s * 0.14) + ' ' + gn(y + s * 0.14) + ' ' + gn(x - s) + ' ' + gn(y) + 'Q' + gn(x - s * 0.14) + ' ' + gn(y - s * 0.14) + ' ' + gn(x) + ' ' + gn(y - s) + 'Z', f || '#fff', o ? gO(o) : '');
const VZM = [['', ''], ['aus Gold', 'Gold'], ['aus Kristall', 'Kristall'], ['aus Sternenlicht', 'Sternenlicht']];
function vzDefs() {
  return inDefs().replace(/hg-/g, 'vr-') +
    [['m1', '.27 .64 .91 1 1', '.11 .37 .65 .86 .98', '0 .03 .12 .4 .88'], ['m2', '.04 .1 .3 .66 1', '.17 .44 .7 .91 1', '.44 .8 .95 1 1'], ['m3', '.14 .44 .88 1 1', '.05 .13 .34 .7 .98', '.42 .78 .82 .74 .9']].map(m => '<filter id="vz-' + m[0] + '" color-interpolation-filters="sRGB" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix type="matrix" values=".3 .56 .14 0 0 .3 .56 .14 0 0 .3 .56 .14 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues="' + m[1] + '"/><feFuncG type="table" tableValues="' + m[2] + '"/><feFuncB type="table" tableValues="' + m[3] + '"/></feComponentTransfer></filter>').join('');
}

// Die Reihenfolge ist Teil des Speicherformats. Tag und Nacht behalten je 30
// Freischaltungen mit denselben Kennungen über alle vier Materialstufen hinweg.
// Modell, Name am Tag und am Abend, Breite, Tiefe, Plattenhöhe, Gesamthöhe, Beschreibung
const VZ_ROOMS = [
  ['bench', 'Lesebank', 'Mondbank', 138, 64, 46, 86, 'Eine gepolsterte Bank mit Lesekissen und einer freien Sitzfläche.'],
  ['chest', 'Flurkommode', 'Dämmerkommode', 102, 46, 84, 84, 'Eine geriffelte Schiebetür, grifflose Auszüge und eine Ablage für deine Lieblingsstücke.'],
  ['desk', 'Schreibpult', 'Nachtpult', 118, 62, 76, 76, 'Platz für Bücher und eine Schreibtischlampe.'],
  ['cart', 'Teewagen', 'Mitternachtswagen', 90, 50, 80, 90, 'Zwei Etagen auf Rollen und oben Platz für dein Teeservice.'],
  ['shelf', 'Leseregal', 'Mondregal', 98, 42, 48, 142, 'Je mehr Aufgaben du erledigst, desto mehr Bücher stehen im Regal.'],
  ['coffee', 'Kaffeebar', 'Espressobar', 122, 64, 92, 136, 'Eine Siebträgermaschine mit Platz für Tassen daneben.'],
  ['daybed', 'Fensterliege', 'Sternenliege', 194, 86, 46, 76, 'Mit gepolsterter Lehne, Kissen und einem weichen Überwurf.'],
  ['bar', 'Frühstückstheke', 'Abendtheke', 156, 72, 102, 102, 'Ein hoher Tisch mit einer großen freien Arbeitsplatte.'],
  ['screen', 'Medienbank', 'Nachtkino', 152, 54, 54, 130, 'Ein großer Bildschirm mit Bergpanorama auf einem niedrigen Sideboard.'],
  ['mirror', 'Frisiertisch', 'Mondspiegel', 118, 62, 78, 162, 'Auf dem Tisch vor dem runden Spiegel kannst du Deko abstellen.'],
  ['garden', 'Kräutertisch', 'Nachtgarten', 136, 68, 80, 132, 'Ein kleines Beet mit freier Ablage vor den Kräutern.'],
  ['studio', 'Studiotisch', 'Nachtstudio', 138, 74, 76, 128, 'Ein eigener Arbeitsplatz mit Monitor, Tastatur und freier Ablage.'],
  ['aquarium', 'Riffaquarium', 'Leuchtaquarium', 124, 54, 72, 148, 'Ein Aquarium mit Sandboden, Wasserpflanzen und einem kleinen Fischschwarm.'],
  ['music', 'Plattenbar', 'Jazzbar', 142, 60, 82, 110, 'Ein Plattenspieler zwischen zwei Lautsprechern.'],
  ['bed', 'Gästebett', 'Traumbett', 120, 204, 54, 110, 'Ein Polsterbett mit abgerundetem Kopfteil und einem farbigen Überwurf.'],
  ['bench', 'Lounge-Sofa', 'Aurora-Sofa', 206, 84, 46, 98, 'Ein breites Polstersofa mit zwei Armlehnen und großen Rückenkissen.'],
  ['chest', 'Wohnsideboard', 'Samt-Sideboard', 180, 52, 74, 74, 'Ein langes Sideboard mit vier Auszügen und Platz für Lampen.'],
  ['desk', 'Zeichentisch', 'Ateliertisch', 182, 84, 78, 78, 'Eine extrabreite Arbeitsplatte mit einer schwebenden Schublade.'],
  ['cart', 'Servierwagen', 'Cocktailwagen', 122, 62, 90, 100, 'Ein breiter Wagen mit Griff, Reling und großer Abstellfläche.'],
  ['shelf', 'Hausbibliothek', 'Sternenbibliothek', 164, 44, 48, 204, 'Ein hohes Bücherregal, das sich mit deinen erledigten Aufgaben füllt.'],
  ['coffee', 'Cafétheke', 'Nachtcafé', 188, 78, 96, 140, 'Kaffeemaschine, zwei Tassen und eine freie Theke für deine Einrichtung.'],
  ['daybed', 'Recamiere', 'Lunarecamiere', 218, 112, 46, 86, 'Ein breites Tagesbett mit seitlicher Lehne und zwei Kissen.'],
  ['bar', 'Familientafel', 'Festtafel', 226, 100, 78, 78, 'Ein langer Tisch mit zwei Lamellengestellen. Die ganze Platte ist frei.'],
  ['screen', 'Heimkino', 'Polarlichtkino', 214, 64, 62, 172, 'Eine Kinoleinwand mit zwei Lautsprechern und einem Panorama.'],
  ['mirror', 'Schminkkonsole', 'Operngarderobe', 168, 70, 82, 192, 'Eine schwebende Schublade und ein großer Spiegel mit Lichtrahmen.'],
  ['garden', 'Pflanzstation', 'Wintergarten', 190, 86, 84, 144, 'Eine breite Pflanzbank mit zwei Reihen Kräutern und einer Ablage.'],
  ['studio', 'Doppelmonitor-Tisch', 'Regiepult', 210, 88, 78, 138, 'Zwei Monitore, Tastatur und viel Platz neben dem Arbeitsplatz.'],
  ['aquarium', 'Panoramariff', 'Tiefseeriff', 204, 76, 76, 176, 'Ein wandbreites Korallenbecken auf einem Unterschrank.'],
  ['music', 'Hi-Fi-Konsole', 'Konzertkonsole', 200, 74, 88, 138, 'Ein Plattenspieler, zwei Standboxen und seitliche Ablagen.'],
  ['bed', 'Doppelbett', 'Polarlichtbett', 198, 218, 56, 128, 'Ein großes Bett mit zwei Kissen und gepolstertem Kopfteil.']
];
function vzRoom([model, day, night, w, d, z, h, info], i, nt) {
  const x = w / 2, y = d / 2, wide = i >= 15;
  let surface = [-x + 6, x - 6, -y + 6, y - 6, z];
  if (model === 'coffee') surface[0] = -x + (wide ? 94 : 67);
  if (model === 'studio') surface[0] = wide ? 54 : 31;
  if (model === 'mirror') surface[2] += 12;
  if (model === 'garden') surface[2] = 4;
  if (model === 'screen' || model === 'music') surface[2] = y - 22;
  if (model === 'aquarium' || model === 'shelf') surface[4] = h;
  if (['bed', 'daybed', 'bench'].includes(model)) surface = [-x + 21, x - 21, -y + (model === 'bed' ? 56 : 31), y - 8, z];
  const wall = !['cart', 'bar'].includes(model);
  const piece = {model, wide, nt, t: 'b', ro: 4, c: nt ? 'midnight' : ['bench', 'daybed', 'bed'].includes(model) ? 't' : 'studio',
    w, d, z, h, top: [surface], at: [240, wall ? y : 230, 0], wa: wall};
  if (nt) piece.li = [[0, y, z - 6, Math.min(115, x + 24), 0]];
  return {n: nt ? night : day, piece, d: info + (nt ? ' Das indirekte Licht lässt sich abends einschalten.' : ''),
    s: () => {
      const [, top, width, height] = inPb(piece, 0), scale = 56 / Math.max(width, height);
      const art = inSeriesFurniture(piece, inCol(piece, 0), {r: 0, on: nt, n: 32});
      return '<g transform="translate(32 ' + gn(59 - (top + height) * scale) + ') scale(' + gn(scale) + ')">' + art.replace(/hg-/g, 'vr-') + '</g>';
    }};
}
const VZ = VZ_ROOMS.map((row, i) => vzRoom(row, i, false));
const NZ = VZ_ROOMS.map((row, i) => vzRoom(row, i, true));
