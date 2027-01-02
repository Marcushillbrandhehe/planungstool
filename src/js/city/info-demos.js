// --- Vorführung in der Infokarte: was die Leute an einem Gebäude tun, läuft dort wie ein kurzes Video. Die Treffpunkte spielen dieselbe Szene
// wie auf der Karte (LB). Kino, See und Krankenhaus brauchen auf der Karte Wege und Nachbarn, hier bekommen sie eine eigene kleine Szene (VF).
// kl ist die Gruppe in der Zeichnung, die durch die Szene ersetzt wird.
const VF = {
  film: {kl: 'kileb', vor: 9, neu(o, l) {
    o.q3 = []; lbF(o, (function* () { for (;;) { if (o.q3.length < 4) { const n = lbM(o, {x: 196, y: 190, bl: 0, bz: 1}); o.q3.push(n); n.G = (function* () { // anstellen, Karte kaufen, hinein
      let i = o.q3.indexOf(n); yield [[KIS[i][0], 191], KIS[i]]; for (;;) { n.s = -1; const j = o.q3.indexOf(n); if (j < i) { i = j; yield [KIS[i]]; continue; } if (!i) break; yield () => o.q3.indexOf(n) < i; }
      n.a = 'rede'; lbB(o, n, lbW(o, ['stern', 'lach', 'herz']), 1.6); yield 1.8; o.q3.shift(); if (l && o.r() < 0.7) n.m = 'tuete'; yield [[50, 172], [94, 168], [94, 132]]; lbAus(n); n.weg = true; yield 1; })(); } yield lbZ(o, 1.6, 3.4); } })());
    lbF(o, (function* () { for (;;) { yield lbZ(o, 7, 11); for (let i = 0; i < 2; i++) { const n = lbM(o, {x: 175, y: 96, bl: 0, bz: 1}); n.G = (function* () { yield [[190, 96], [190, 150]]; lbB(o, n, lbW(o, ['lach', 'herz', 'stern']), 1.8); yield [[190, 194]]; n.bl = 0.99; n.bz = -1; yield 2; })(); yield 1.1; } } })());
  }},
  see: {kl: 'stang', vor: 7, neu(o, l) {
    o.an = seePl(l, o.q).map((a, i) => ({a, d: lbD(o, 0, 0, '', {roh: 1, s: a.p[0] + a.p[1]}), ph: 'w', t: 0, du: 1.5 + o.r() * 6, k: o.r() * 6, c: SEEJA[i][0], h: SEEJA[i][1]})); if (l && !o.q.win) o.an.push({a: SEEBO, d: lbD(o, 0, 0, '', {roh: 1, s: 276}), ph: 'w', t: 0, du: 4, k: 0, c: '#c1662c', h: '#eab98f'});
  }, takt(o, dt) {
    o.an.forEach((n, i) => { n.k += dt * 2.2; n.t += dt / (n.ph === 'w' ? n.du : SEED[n.ph]); if (n.t >= 1) { n.t = 0; if (n.ph === 'w') { n.ph = 'b'; n.fi = lbW(o, [...SEEFI, ...SEEFI, 'st']); } else if (n.ph === 'a') { n.ph = 'w'; n.du = 4 + o.r() * 7; } else n.ph = {b: 'f', f: 'z', z: 'a'}[n.ph]; } n.d.k = 'an' + i + n.ph + Math.round(n.ph === 'w' ? n.k * 4 : n.t * 24); n.d.t = seeAng(o.K, n.a, n); });
  }},
  klinik: {kl: 'klh', vor: 0, neu(o) { o.hs = lbD(o, 0, 0, '', {s: 0}); o.he = lbD(o, 0, 0, '', {s: 5e3, roh: 1}); o.t = 0; }, takt(o, dt) { // abheben, eine Runde drehen, landen
    o.t = (o.t + dt) % 19; const t = o.t, g = x => x * x * (3 - 2 * x), auf = t < 2.5 ? 0 : t < 5.5 ? g((t - 2.5) / 3) : t < 14 ? 1 : t < 17 ? 1 - g((t - 14) / 3) : 0, ru = t < 5 ? 0 : t > 14 ? 1 : g((t - 5) / 9), a = Math.PI * (1 + 2 * ru), R = 46, x = HEP[0] + R + R * Math.cos(a), y = HEP[1] + R * Math.sin(a), z = HEP[2] + 62 * auf, an = t > 1 && t < 18;
    const w = Math.round((Math.PI / 2 + 2 * Math.PI * ru) / (Math.PI / 16)) * Math.PI / 16, p = ru > 0 && ru < 1 ? 1 : 0, ho = o.l > 1 ? 1 : 0; o.he.x = x; o.he.y = y; o.he.z = z; const k = ['he', w.toFixed(2), p, an ? 1 : 0, ho].join(); if (o.he.k !== k) { o.he.k = k; o.he.t = heBild(w, ho, o.K, an, p); }
    o.hs.x = HEP[0]; o.hs.y = HEP[1]; o.hs.z = HEP[2]; const sh = Math.round(auf * 10) / 10; o.hs.k = 'hs' + sh; o.hs.t = gE(1, 1, 15 - 5 * sh, 6 - 2 * sh, '#1d2a20', gO(0.22 - 0.15 * sh));
  }}
};
// Ein Satz unter dem Bild, der letzte passende ab der angegebenen Zahl von Ausbauten gilt
const VFT = {
  cafe: [[0, 'Jemand trinkt in Ruhe einen Kaffee und liest.'], [1, 'Zwei verabreden sich, werden bedient und reden miteinander.']],
  baeck: [[0, 'Wer vorbeikommt, holt frisches Brot.'], [1, 'Zwei verabreden sich zum Frühstück, andere holen Brot.']],
  spiel: [[0, 'Die Kinder schaukeln und rutschen.'], [2, 'Auf dem Piratenschiff wird Fangen gespielt.']],
  schule: [[0, 'In der Pause kommen alle auf den Hof.']], uni: [[0, 'Auf der Wiese wird gelernt und geredet.'], [1, 'Lerngruppen treffen sich auf der Wiese.'], [2, 'Hier wird der Abschluss gefeiert.']],
  sport: [[0, 'Auf dem Platz wird trainiert.'], [1, 'Zwei Mannschaften spielen, und jedes Tor zählt.'], [2, 'Die Fans springen auf und machen die Welle.']],
  schach: [[0, 'Zwei spielen, die anderen schauen zu.'], [2, 'Auf dem großen Brett werden die Figuren getragen.']], eis: [[0, 'Im Sommer wird gebadet, sonst laufen alle Schlittschuh.']], rat: [[3, 'Auf der Treppe wird eine Rede gehalten.']],
  zoo: [[0, 'Familien füttern die Tiere am Zaun.'], [1, 'Die Tiere werden gefüttert, und das Pony dreht seine Runde.']], skate: [[0, 'Zwei fahren von Rampe zu Rampe.'], [2, 'Oben an der Kante springen sie, das Publikum jubelt.']],
  kletter: [[0, 'Jemand klettert nach oben, unten wird gesichert.'], [2, 'An der Speedwand geht es doppelt so schnell nach oben.']], theater: [[0, 'Ein kurzes Stück, Applaus, und der Vorhang fällt.']],
  eisd: [[0, 'Anstellen, Sorte wählen, schlecken.'], [1, 'Manche nehmen ihr Eis mit, andere setzen sich an den Tisch.']],
  film: [[0, 'Alle stellen sich an, kaufen eine Karte und gehen in den Film.'], [1, 'Mit Popcorn geht es in den Film.']], see: [[0, 'Am Ufer wird geangelt, manchmal hängt auch ein Stiefel dran.']], klinik: [[0, 'Der Hubschrauber startet vom Dach und hilft Leuten in der Stadt.']]
};
const vfText = (id, l) => { const t = (VFT[id] || []).filter(t => t[0] <= l).pop(); return t ? t[1] : ''; };
