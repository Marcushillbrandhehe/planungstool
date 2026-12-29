// --- Tutorial (v76, neu gestaltet in v77): Toni vom Bau führt beim ersten Öffnen durch PlayDo. Hier die Zeichnungen, der Ablauf steht darunter.
// Toni ist ein Kinderbuch-Männchen: großer Kopf, runde Augen, Wuschelhaare, Helm und Latzhose. Füße bei 110 232.
// Haltungen als Klasse am Kasten: ruh, wink (winkt), zeig (zeigt auf etwas), froh (jubelt), lauf (rennt), hammer. Der Stil dreht Arme und Beine an den Gelenken
const TUTF = (() => {
  const H = '#ffd0a6', HS = '#f3ac7c', HL = '#c9794c', A = '#a9542b', AD = '#7e391a', G = '#27a562', GL = '#5fd08f', R = '#ff7043', RD = '#cf4a22', Y = '#ffc928', YD = '#e79c0c', YL = '#ffe98f';
  const st = (c, w) => ' stroke="' + c + '" stroke-width="' + (w || 2.6) + '" stroke-linejoin="round" stroke-linecap="round"';
  const arm = (k, h) => '<g class="tut-arm ' + k + '"><path d="M0 0Q-8 10-8 24" fill="none"' + st(RD, 22) + '/><path d="M0 0Q-8 10-8 24" fill="none"' + st(R, 17) + '/><g class="tut-ua"><path d="M-8 24Q-8 36-3 46" fill="none"' + st(HL, 17) + '/><path d="M-8 24Q-8 36-3 46" fill="none"' + st(H, 12.4) + '/><path d="M-17 25q9 5 18 0" fill="none"' + st(RD, 6.4) + '/><path d="M-16.500 24.600q8.500 4.400 17 0" fill="none"' + st('#ff9470', 2.8) + '/>' + h + '</g></g>';
  const auf = '<g transform="translate(-2 52)"><path d="M-8-5C-13 3-11 12-3 14 5 16 11 11 10 3 14 2 16-3 13-6 10-8 8-5 7-4 4-9-4-10-8-5Z" fill="' + H + '"' + st(HL) + '/><path d="M-4 13.500v-5M1.500 14.500v-5" fill="none"' + st(HL, 1.8) + '/></g>';
  const zei = '<g transform="translate(-2 52)"><path d="M-8-5C-12 1-11 8-6 11L-6 25C-6 31 3 31 3 25L3 13C9 13 12 8 10 3 13 1 15-3 12-6 9-8 7-5 6-4 3-9-4-9-8-5Z" fill="' + H + '"' + st(HL) + '/><path d="M3 13q3-2 2.500-5" fill="none"' + st(HL, 1.8) + '/></g>';
  const ham = '<g class="tut-ham" transform="translate(-1 55) rotate(128)"><path d="M0 10V-34" fill="none"' + st('#8a4d22', 8.6) + '/><path d="M0 10V-34" fill="none"' + st('#c98243', 4.6) + '/><path d="M-15-45h26q6 0 6 6v5q0 5-6 5h-26q-4 0-4-4v-8q0-4 4-4Z" fill="#9fb0c4"' + st('#56667c') + '/><path d="M-13-41h24" fill="none"' + st('#dfe8f2', 3) + '/></g>';
  const bein = (k, x) => '<g class="tut-bein ' + k + '" style="transform-origin:' + x + 'px 194px"><path d="M' + x + ' 192V216" fill="none"' + st('#177944', 23) + '/><path d="M' + x + ' 192V216" fill="none"' + st(G, 18) + '/><path d="M' + (x - 11) + ' 231C' + (x - 13) + ' 219 ' + (x - 6) + ' 215 ' + x + ' 215C' + (x + 6) + ' 215 ' + (x + 13) + ' 219 ' + (x + 11) + ' 231Q' + x + ' 235 ' + (x - 11) + ' 231Z" fill="#f2a54a"' + st('#9c5a1c') + '/><path d="M' + (x - 11.500) + ' 229.500q11.500 3.500 23 0" fill="none"' + st('#7a4414', 3.4) + '/></g>';
  const auge = x => '<g class="tut-auge" style="transform-origin:' + x + 'px 98px"><g class="tut-blick"><ellipse cx="' + x + '" cy="98" rx="9.800" ry="12.600" fill="#43230f"/><ellipse cx="' + x + '" cy="103" rx="6.600" ry="6" fill="#8a4f26"/><circle cx="' + (x - 3) + '" cy="92.500" r="4.200" fill="#fff"/><circle cx="' + (x + 3.6) + '" cy="101.500" r="2" fill="#fff"/></g></g>';
  return '<svg viewBox="0 0 220 240" aria-hidden="true" focusable="false"><g class="tut-leib">' + bein('l', 96) + bein('r', 124) +
    // Pullover, Latzhose mit Haus auf der Tasche
    '<path d="M76 158Q78 140 110 140 142 140 144 158L147 190Q147 206 130 206H90Q73 206 73 190Z" fill="' + R + '"' + st(RD) + '/><path d="M75 178Q92 182 110 182T145 178L147 192Q148 209 131 209H89Q72 209 73 192Z" fill="' + G + '"' + st('#177944') + '/><path d="M86 160Q110 166 134 160L136 190H84Z" fill="' + G + '"' + st('#177944') + '/><path d="M87 162Q83 152 82 146M133 162Q137 152 138 146" fill="none"' + st('#177944', 9.5) + '/><path d="M87 162Q83 152 82 146M133 162Q137 152 138 146" fill="none"' + st(G, 5) + '/><path d="M89 164.500Q110 169.500 131 164.500" fill="none"' + st(GL, 2.4) + '/>' +
    '<circle cx="88" cy="165" r="4.200" fill="' + Y + '"' + st(YD, 1.8) + '/><circle cx="132" cy="165" r="4.200" fill="' + Y + '"' + st(YD, 1.8) + '/><path d="M97 176h26v11q0 9-13 9t-13-9Z" fill="#1d8c50"' + st('#177944', 2) + '/><path d="M103.500 184l6.500-5.500 6.500 5.500v6.500h-13z" fill="' + Y + '"/>' +
    '<g transform="translate(81 154)">' + arm('l', '<g class="tut-auf">' + auf + '</g><g class="tut-zei">' + zei + '</g>') + '</g><g transform="translate(139 154) scale(-1 1)">' + arm('r', ham + auf) + '</g>' +
    '<g class="tut-kopf"><path d="M60 78C48 84 46 96 51 104 46 108 50 116 58 114 60 121 68 120 71 114L149 114C152 120 160 121 162 114 170 116 174 108 169 104 174 96 172 84 160 78Z" fill="' + A + '"' + st(AD) + '/>' +
    '<circle cx="57" cy="103" r="9.500" fill="' + H + '"' + st(HL) + '/><circle cx="163" cy="103" r="9.500" fill="' + H + '"' + st(HL) + '/><circle cx="57.500" cy="103.500" r="4" fill="' + HS + '"/><circle cx="162.500" cy="103.500" r="4" fill="' + HS + '"/>' +
    '<path d="M58 92C58 72 80 64 110 64S162 72 162 92C164 124 142 142 110 142S56 124 58 92Z" fill="' + H + '"' + st(HL) + '/><ellipse cx="76" cy="117" rx="10.500" ry="7" fill="#ff8f7d" opacity=".62"/><ellipse cx="144" cy="117" rx="10.500" ry="7" fill="#ff8f7d" opacity=".62"/><path d="M71 115l3-2M76 116l3-2M139 116l3-2M144 117l3-2" fill="none"' + st('#fff', 1.6) + ' opacity=".55"/>' +
    // Wuschelhaare unter dem Helm
    '<path d="M59 90C60 76 70 68 82 66L138 66C150 68 160 76 161 90C154 90 149 86 147 80 142 87 134 88 128 81 122 90 110 90 105 81 100 89 90 90 86 82 80 90 68 92 59 90Z" fill="' + A + '"' + st(AD, 2.4) + '/><path d="M96 74q3 5 7 5M132 73q3 5 7 5M72 78q-3 5-7 6" fill="none"' + st('#cf7a45', 2.6) + '/>' +
    auge(88) + auge(132) + '<g class="tut-zu"><path d="M78 99q10 9 20 0M122 99q10 9 20 0" fill="none"' + st('#43230f', 4) + '/></g><path d="M105.500 109q4.500 4.500 9 0" fill="none"' + st('#e08a5a', 3.4) + '/>' +
    '<g class="tut-lach"><path d="M95 119Q110 125 125 119 123 136 110 136T95 119Z" fill="#9c2f2a"' + st('#7a231c', 2.4) + '/><path d="M97 120.500Q110 125.500 123 120.500L121.800 125.500Q110 128.500 98.200 125.500Z" fill="#fff"/><path d="M102 133Q110 126.500 118 133 110 138 102 133Z" fill="#ff8a80"/></g><g class="tut-red"><ellipse cx="110" cy="126" rx="7.500" ry="8.500" fill="#9c2f2a"' + st('#7a231c', 2.4) + '/><path d="M104.500 131Q110 126 115.500 131 110 136 104.500 131Z" fill="#ff8a80"/></g>' +
    // Helm mit Haus
    '<path d="M62 66C58 32 80 14 110 14S162 32 158 66Z" fill="' + Y + '"' + st(YD) + '/><path d="M140 25C153 35 157 48 156 65L141 65C145 49 145 36 140 25Z" fill="#f5ae16" opacity=".7"/><path d="M98 12.500Q110 8 122 12.500 126 38 125 64H95Q94 38 98 12.500Z" fill="#ffd84f"' + st(YD) + '/><path d="M73 54C73 41 78 32 86 26" fill="none"' + st('#fff6cf', 6.5) + '/><circle cx="72.500" cy="62" r="2.600" fill="#fff6cf"/>' +
    '<path d="M48 71C49 61 70 58 110 58S171 61 172 71C173 80 155 74 110 74S47 80 48 71Z" fill="#ffcf38"' + st(YD) + '/><path d="M57 67Q110 58.500 163 67" fill="none"' + st(YL, 2.8) + '/><circle cx="110" cy="39" r="12.500" fill="#fff"' + st(YD, 2) + '/><path d="M102.500 39.500l7.500-7 7.500 7v7.500h-15z" fill="' + G + '"/></g></g></svg>';
})();
// Wolken, die sich vor dem Bild schließen und wieder öffnen
const TUTW = (() => {
  const w = (s, n) => { const r = gRnd(s); let a = '', b = ''; for (let i = 0; i < n; i++) { const y = (i + 0.5) / n * 1000, x = 560 + Math.sin(i * 2.1) * 70, d = 120 + r() * 60; a += gC(x, y + 14, d, '#cfe0f2'); b += gC(x - 12, y, d, '#ffffff') + gC(x - 170, y + 30, d + 40, '#f4f9ff'); } return '<svg viewBox="0 0 760 1000" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 0H470V1000H0Z" fill="#f4f9ff"/>' + a + b + '</svg>'; };
  return () => '<div class="tut-wo l">' + w(5, 8) + '</div><div class="tut-wo r">' + w(9, 7) + '</div>';
})();
// Der Finger, der zeigt, wohin man tippt. Die Spitze liegt oben bei 20 4
const TUTH = '<svg viewBox="0 0 60 68" aria-hidden="true" focusable="false"><path d="M20 4c5 0 7.500 3.500 7.500 8v14c1.500-2.500 9-2.500 9.500 2 2.500-2.500 8.500-1.500 9 3 3-1.500 8 0 8 5v10c0 12-7 19-19 19-9 0-14-3-18-10L6 39c-2.500-4.500 3-9 7-5V12c0-4.500 2.500-8 7-8Z" fill="#fff" stroke="#1d2338" stroke-width="3.400" stroke-linejoin="round"/><path d="M28 27v9M37.500 30v7M46.500 33v6" stroke="#1d2338" stroke-width="2.600" stroke-linecap="round"/><path d="M17.500 16c0-4 1-6.500 3-7" fill="none" stroke="#dfe3ee" stroke-width="2.600" stroke-linecap="round"/></svg>';
// --- Deine ersten Schritte (v77): drei kleine Ziele für die ersten Tage, je mit ein paar Talern. S.es = {d seit, p {Ziel: 1 bezahlt}, f Tag, an dem alles geschafft war}
// Nur wer neu anfängt, bekommt die Liste. Am Tag nach dem letzten Ziel verschwindet sie
const esTage = () => Object.keys(S.days).filter(lday).length;
const ESL = [
  {id: 'zeit', n: 10, t: () => 'Lerne ' + stkThr() + ' Minuten mit dem Timer', w: () => 'Starte eine Aufgabe und bleib dran.', s: () => [Math.min(1, esTage()), 1]},
  {id: 'fertig', n: 10, t: () => 'Hake deine erste Aufgabe ab', w: () => 'Dafür gibt es auch die Taler der Aufgabe.', s: () => [S.tasks.some(x => x.done) ? 1 : 0, 1]},
  {id: 'drei', n: 20, t: () => 'Lerne an drei Tagen', w: () => 'Es müssen nicht drei Tage hintereinander sein.', s: () => [Math.min(3, esTage()), 3]}
];
let esNeu = [];
function esCheck() { // beim Zeichnen: neue Ziele bezahlen, true heißt speichern
  const e = S.es; if (!e) return false; if (e.f && e.f !== today()) { delete S.es; return true; } const L = ESL.filter(q => !e.p[q.id] && q.s()[0] >= q.s()[1]); if (!L.length) return false;
  const n = L.reduce((a, q) => a + q.n, 0); L.forEach(q => { e.p[q.id] = 1; S.coins += q.n; coinLog(q.n, 'Erste Schritte: ' + q.t()); esNeu.push(q.id); }); if (ESL.every(q => e.p[q.id])) e.f = today();
  // die Meldung zur Aufgabe oder zur Feier zuerst ausreden lassen
  setTimeout(() => { if (S.es) toast((S.es.f ? 'Alle ersten Schritte geschafft: +' : 'Erster Schritt geschafft: +') + n + ' Taler.'); }, 4300); return true;
}
function esKarte() {
  const e = S.es, n = ESL.filter(q => e.p[q.id]).length, neu = esNeu; esNeu = [];
  return '<section class="card esk" aria-labelledby="es-h"><div class="esk-k"><div class="esk-t t-froh">' + TUTF + '</div><div><h2 id="es-h">' + (e.f ? 'Geschafft!' : 'Deine ersten Schritte') + '</h2><p>' + (e.f ? 'Alle drei Ziele sind erreicht. Toni ist stolz auf dich.' : n + ' von 3 geschafft') + '</p></div></div><ol>' + ESL.map(q => { const ok = !!e.p[q.id], [a, b] = q.s(); return '<li class="' + (ok ? 'ok' : '') + (neu.includes(q.id) ? ' t-neu' : '') + '"><i aria-hidden="true">' + (ok ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>' : b > 1 ? a + '/' + b : '') + '</i><div><b>' + q.t() + '</b>' + (ok ? '<span class="vh">geschafft</span>' : '<span>' + (b > 1 && a ? a + ' von ' + b + ' Tagen. ' : '') + q.w() + '</span>') + '</div><em>' + COIN + '+' + q.n + '<span class="vh"> Taler</span></em></li>'; }).join('') + '</ol></section>';
}
// Der Ablauf in Kapiteln (v77): start läuft beim ersten Öffnen, st (Stadt), handy und rueck erst, wenn man sie danach zum ersten Mal aufmacht.
// Jeder Schritt sagt einen Satz oder zwei. z sucht das Ding, das hell bleibt, v bereitet die Seite vor, tu heißt: Hier tippt man selbst, film ist eine kleine Szene ohne Sprechblase.
// Ein Tipp irgendwohin schreibt zuerst den Satz fertig, der nächste geht weiter. Schritte mit tu gehen mit dem Tipp auf das helle Ding weiter oder mit dem auf die Sprechblase.
// Stand: S.tut = {k Kapitel, s Schritt, e 1 beim ersten Mal, g 1 Startgeld schon bekommen}, nur solange ein Kapitel läuft. S.tutk sind die Kapitel, die noch kommen.
// Alte Stände haben beides nicht, dort startet nichts von selbst
const TUTG = 50; // Startgeld: Fundament (10) und Wände (40)
const tutQ = s => [...document.querySelectorAll(s)].find(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }) || null;
const tutNix = () => !SHOP.some(it => owns(it.id)), tutLeer = () => tutNix() && S.coins >= 10;
function tutSeite(v, hv) {
  const o = view + ui.hv; if (ui.fs) fsOff(); if (!g$('ov').hidden) closeDlg(); if (hv === 'mine' && v === 'haus' && (view !== v || ui.hv !== 'mine' || ui.in || ui.gs)) { goHaus('haus'); return; }
  if (view === v) return; ui.gs = ''; ui.in = ''; view = v; S.tab = v; save(); render(); if (o !== view + ui.hv) scrollTo(0, 0);
}
const tutTab = v => tutQ('nav.tabs [data-v=' + v + ']');
const tutGeh = v => () => { const b = tutTab(v); if (b) b.click(); };
const TUTK = {
  start: [
    {id: 'auftakt', film: () => tutAuftakt()},
    {id: 'hallo', h: 'wink', rein: 1, v: () => tutSeite('haus', 'mine'), z: () => tutQ('#gsstage'), ohne: 1, t: () => 'Hallo, ich bin Toni! Das hier ist dein Grundstück.' + (tutNix() ? ' Lass uns etwas Schönes daraus machen!' : ' Hier wächst dein Haus mit Garten.')},
    {id: 'geschenk', wenn: () => !!S.tut.e && !S.tut.g, h: 'froh', v: () => { tutSeite('haus', 'mine'); tutGeschenk(); }, z: () => tutQ('#mini-c') || tutQ('#coinchip'), t: () => 'Zum Start bekommst du ' + TUTG + ' Taler von mir. Damit legen wir gleich los!'},
    {id: 'plus', wenn: () => tutLeer(), v: () => tutSeite('haus', 'mine'), z: () => tutQ('.gspins .gspin[data-it=fund]') || tutQ('.gstile[data-it=fund]'), tu: () => gsPick('fund', 'tile'), t: () => 'Ein Plus zeigt dir, wo du bauen kannst. Tipp darauf!'},
    {id: 'kauf', wenn: () => tutLeer() && ui.gs === 'fund', z: () => tutQ('#gsbuy [data-act=buy]'), tu: () => buy('fund'), t: () => 'So wird es aussehen. Tipp auf „Kaufen“!'},
    {id: 'bau', wenn: () => TUT.bau, film: () => tutBau()},
    {id: 'steht', wenn: () => TUT.bau, h: 'froh', v: () => tutSeite('haus', 'mine'), z: () => tutQ('.gstile[data-it=walls]'), t: () => 'Super gemacht! ' + (S.coins >= 40 ? 'Deine Taler reichen auch noch für die Wände. Die baust du später selbst.' : 'Als Nächstes kommen die Wände.')},
    {id: 'shop', wenn: () => !TUT.bau, v: () => tutSeite('haus', 'mine'), z: () => tutQ('#gscard .gstabs'), t: () => 'Hier findest du alles für Haus und Garten. Was unter „Nacht“ steht, kaufst du mit Nachttalern.'},
    {id: 'heim', wenn: () => view !== 'heute', z: () => tutTab('heute'), tu: tutGeh('heute'), t: () => 'Neue Taler bekommst du für erledigte Aufgaben. Tipp auf „Heute“!'},
    {id: 'plan', wenn: () => !S.tasks.length, v: () => tutSeite('heute'), z: () => tutQ('#hunt [data-act=qnew],#v-heute [data-act=qnew],#hnext [data-act=qnew]'), tu: () => { const b = TUT.e; if (b) b.click(); else { ui.qBack = '#qbtn'; quickOpen(); } }, t: () => 'Was möchtest du schaffen? Plane deine erste Aufgabe!'},
    {id: 'form', wenn: () => !S.tasks.length && !g$('ov').hidden && !!g$('qf'), form: 1, t: () => 'Schreib kurz auf, was du vorhast. Tipp dann auf „Aufgabe planen“.'},
    {id: 'neu', wenn: () => !TUT.neu && TUT.alt, v: () => tutSeite('heute'), z: () => tutQ('#dstrip'), t: () => 'Unter „Mein Tag“ planst du Aufgaben in freien Zeiten. Das kleine i erklärt feste Zeitblöcke. Das Arbeitstagebuch findest du direkt unter dem Raster.'},
    {id: 'start', wenn: () => S.tasks.some(x => !x.done), h: () => (TUT.neu ? 'froh' : ''), v: () => tutSeite('heute'), z: () => tutQ('#hnext [data-act=start],#v-heute [data-act=start]'), t: () => (TUT.neu ? 'Super! ' : '') + (tutQ('#hnext [data-act=start],#v-heute [data-act=start]') ? 'Hier startest du 20 Minuten.' : 'In deinem Arbeitsfenster erscheint die Aufgabe hier mit einem großen Startknopf.') + ' Bist du fertig, hakst du sie ab und bekommst Taler.'},
    {id: 'schritte', wenn: () => !!S.es, v: () => tutSeite('heute'), z: () => tutQ('.esk'), t: () => 'Das sind deine ersten Schritte. Für jeden gibt es ein paar Taler extra.'},
    {id: 'ende', h: 'froh', v: () => { tutSeite('heute'); scrollTo(0, 0); tutKonfetti(); }, k: 'Los geht’s', t: () => 'Stadt, Handy und Rückblick zeige ich dir, wenn du sie zum ersten Mal öffnest. Viel Spaß!'}
  ],
  st: [
    {id: 'stadt', h: 'wink', rein: 1, v: () => tutStadt(), z: () => tutQ('#gsstage'), t: () => 'Willkommen in deiner Stadt! Für die Stadt verdient ihr mit gemeinsamen Lern- und Nachtserien Freundschaftstaler. Im Tab „Freunde“ könnt ihr einander um einen Platz in der Stadt bitten.'},
    {id: 'parl', v: () => tutStadt(), z: () => { const i = S.st && Array.isArray(S.st.p) ? S.st.p.findIndex(e => e && e[0] === 'rat') : -1; return i < 0 ? null : tutQ('#gsstage .sto[data-i="' + i + '"]'); }, k: 'Alles klar', t: () => 'Das ist dein Parlament. Verbessere es, dann kannst du immer mehr Gebäude bauen.'}
  ],
  handy: [
    {id: 'handy', h: 'wink', rein: 1, v: () => tutSeite('handy'), z: () => tutQ('#sm-go') || tutQ('#sm-head'), t: () => 'Hier trägst du jeden Tag ein, wie lange du in Social Media warst. Bis zu deinem Plan gibt es 20 Taler.'},
    {id: 'loch', v: () => tutSeite('handy'), z: () => tutQ('#v-handy .smring'), t: () => 'Aber aufgepasst: Liegst du über deinem Plan, gräbt ein Wildschwein ein Loch in deinen Rasen!'},
    {id: 'nacht', v: () => tutSeite('handy'), z: () => tutQ('#mini-c') || tutQ('#coinchip'), k: 'Alles klar', t: () => 'Legst du abends dein Handy rechtzeitig weg, bekommst du Nachttaler. Damit kaufst du Sachen, die nachts leuchten.'}
  ],
  rueck: [
    {id: 'rueck', h: 'wink', rein: 1, v: () => tutSeite('rueck'), z: () => tutQ('#v-rueck .rvswitch'), t: () => 'Hier siehst du, was du geschafft hast, wie lange du gelernt hast und wie du schläfst.'},
    {id: 'serie', v: () => { tutSeite('rueck'); scrollTo(0, 0); }, z: () => tutQ('#stkchip'), k: 'Alles klar', t: () => 'Und die Flamme zählt deine Lernserie. Lerne jeden Tag ein bisschen, dann wächst auch dein Bonus!'}
  ]
};
const TUTKAP = Object.keys(TUTK).slice(1), tutL = () => TUTK[TUT.k] || TUTK.start;
// Beim allerersten Öffnen: das ganze Tutorial und die Liste der ersten Schritte
const tutErst = () => { S.tut = {k: 'start', s: '', e: 1}; S.tutk = TUTKAP.slice(); S.es = {d: today(), p: {}}; };
function tutNorm(o) { // beim Laden säubern
  if (o.tut && (typeof o.tut !== 'object' || typeof o.tut.s !== 'string')) delete o.tut; if (o.tut && !TUTK[o.tut.k]) { o.tut.k = 'start'; o.tut.s = ''; }
  if (o.tutk) { o.tutk = Array.isArray(o.tutk) ? TUTKAP.filter(k => o.tutk.includes(k)) : []; if (!o.tutk.length) delete o.tutk; }
  if (o.es) { const e = o.es, p = e && typeof e.p === 'object' && e.p || {}; if (!okD(e.d)) delete o.es; else { o.es = {d: e.d, p: {}}; ESL.forEach(q => { if (p[q.id]) o.es.p[q.id] = 1; }); if (okD(e.f)) o.es.f = e.f; } }
}
// Nach jedem Zeichnen: Ist eine Seite zum ersten Mal offen, erklärt Toni sie kurz
let tutWt = 0;
const tutHier = () => (view === 'haus' ? (stNow() ? 'st' : '') : view);
function tutSpaeter() {
  if (TUT.el || !S.tutk || !S.tutk.includes(tutHier())) return; clearTimeout(tutWt);
  tutWt = setTimeout(() => { const k = tutHier(); if (TUT.el || !S.tutk || !S.tutk.includes(k) || ui.fs || ui.sb || ui.sg || !g$('ov').hidden || !g$('cel').hidden) return; S.tut = {k, s: ''}; S.tutk = S.tutk.filter(q => q !== k); if (!S.tutk.length) delete S.tutk; save(); tutAn(); }, 450);
}
function tutStadt() { if (view !== 'haus') tutSeite('haus', 'mine'); if (!stNow()) { const b = tutQ('.hvswitch [data-t=st]'); if (b) b.click(); } }
const tutGeld = () => { if (!S.tut || !S.tut.e || S.tut.g) return false; S.tut.g = 1; S.coins += TUTG; coinLog(TUTG, 'Startgeld'); return true; };
function tutGeschenk() {
  if (!tutGeld()) return; save(); render(); if (gsCalm()) return; const el = TUT.el; for (let i = 0; i < 10; i++) { const m = document.createElement('i'); m.className = 'tut-muenze'; m.innerHTML = COIN; m.style.animationDelay = 250 + i * 75 + 'ms'; el.appendChild(m); TUT.mz.push(m); }
}
function tutKonfetti() {
  if (gsCalm()) return; const F = ['#f7b71d', '#1f8f50', '#e9653a', '#5b8fbf', '#f3a5bd', '#ffffff'], b = document.createElement('div'); b.className = 'tut-konf';
  b.innerHTML = Array.from({length: 46}, (_, i) => '<i style="left:' + gn((i * 37) % 100) + '%;background:' + F[i % 6] + ';animation-delay:' + (i * 53) % 900 + 'ms;animation-duration:' + (2100 + (i * 131) % 1300) + 'ms;--dx:' + ((i * 29) % 120 - 60) + 'px"></i>').join(''); TUT.el.insertBefore(b, TUT.el.querySelector('.tut-block')); setTimeout(() => b.remove(), 4600);
}

// --- Bedienung. TUT.el ist die Ebene, TUT.i der Schritt, TUT.e das helle Ding, TUT.r sein Rahmen im Bild (läuft weich hinterher), TUT.n so viele Zeichen stehen schon da
const TUT = {el: null, k: 'start', i: -1, e: null, r: null, o: null, zy: 0, zt: -1e4, n: 0, t: '', raf: 0, t0: 0, mz: [], ft: []};
const tutOn = () => !!TUT.el;
const tutS = () => tutL()[TUT.i] || {};
const tutUhr = (ms, f) => TUT.ft.push(setTimeout(() => { if (TUT.el) f(); }, ms)), tutUhrZu = () => { TUT.ft.forEach(clearTimeout); TUT.ft = []; };
function tutAn(neu) { // neu: aus den Einstellungen gestartet
  if (TUT.el || !S) return; if (neu) { S.tut = {k: 'start', s: ''}; S.tutk = TUTKAP.slice(); } if (!S.tut) return;
  if (S.tut.k==='start' && S.set.unplanned && !S.tut.timesDone) { timeGuide(true); return; }
  tutSchrift();
  if (!g$('ov').hidden) closeDlg(); if (!g$('cel').hidden) closeCel(); if (ui.fs) fsOff(); g$('toast').hidden = true;
  const el = document.createElement('div'); el.id = 'tut'; el.className = 'tut'; Object.assign(TUT, {el, k: S.tut.k, i: -1, e: null, r: null, o: null, ls: null, mz: [], ft: [], neu: false, bau: false, alt: S.tasks.length > 0, ort: 0, foc: document.activeElement});
  el.innerHTML = '<div class="tut-himmel" aria-hidden="true"></div><div class="tut-dunkel"></div><div class="tut-ring" aria-hidden="true"></div><div class="tut-block" role="dialog" aria-label="Tutorial mit Toni" aria-describedby="tut-v"><div class="tut-toni">' + TUTF + '</div><div class="tut-blase"><b class="tut-name" aria-hidden="true">Toni</b><p class="tut-text" aria-hidden="true"><span></span><span class="tut-rest"></span></p><p class="vh" id="tut-v" aria-live="polite"></p>' +
    '<div class="tut-fuss"><button type="button" class="tut-raus">Tutorial beenden</button><span class="tut-pt" aria-hidden="true"><i></i></span><button type="button" class="tut-weiter"><span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg></button></div></div></div><div class="tut-hd" aria-hidden="true"><div>' + TUTH + '</div></div>';
  document.body.appendChild(el); document.documentElement.classList.add('tutan');
  // Was auf der Ebene passiert, bleibt dort. Durch das helle Loch gehen Tipps ganz normal an die Seite
  ['click', 'pointerdown', 'pointerup', 'mousedown', 'touchstart'].forEach(n => el.addEventListener(n, e => e.stopPropagation(), {passive: true})); ['wheel', 'touchmove'].forEach(n => el.addEventListener(n, e => { if (e.cancelable) e.preventDefault(); }, {passive: false}));
  el.addEventListener('click', tutKlick); document.addEventListener('click', tutDurch, true); window.addEventListener('keydown', tutTaste, true);
  const i = Math.max(0, tutL().findIndex(s => s.id === S.tut.s)); tutZu(i); if (!TUT.el) return; TUT.raf = requestAnimationFrame(tutBild);
}
// Runde, freundliche Schrift für Toni und den Schriftzug, ohne Netz bleibt es bei der Schrift der App
function tutSchrift() { if (g$('tut-font')) return; const l = document.createElement('link'); l.id = 'tut-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&display=swap'; document.head.appendChild(l); }
function tutZu(i) { // zum Schritt i, Schritte ohne Anlass fallen weg
  const L = tutL(); while (L[i] && L[i].wenn && !L[i].wenn()) i++; const s = L[i]; if (!s) { tutAus(true); return; }
  tutUhrZu(); const ort = view + ui.hv; TUT.i = i; TUT.e = null; TUT.sc = 0; TUT.td = s.rein && !gsCalm() ? 900 : 160; TUT.t0 = performance.now(); if (s.v) s.v(); if (!TUT.el) return;
  if (s.id !== 'form') { S.tut.s = s.id; save(); }
  const el = TUT.el, q = c => el.querySelector(c); TUT.t = s.t ? s.t() : ''; TUT.n = gsCalm() ? TUT.t.length : 0; TUT.e = s.z ? s.z() : null; const h = typeof s.h === 'function' ? s.h() : s.h;
  el.className = 'tut t-' + (h || (s.z ? 'zeig' : 'ruh')) + (s.tu ? ' t-tu' : '') + (s.form ? ' t-form' : '') + (s.film ? ' t-film' : '') + (s.rein ? ' t-rein' : '') + (view === 'haus' ? ' t-bunt' : '') + (TUT.tast ? ' t-tast' : '');
  if (s.film) { TUT.r = null; q('#tut-v').textContent = ''; s.film(); return; }
  q('.tut-raus').hidden = s.id === 'ende'; q('.tut-weiter span').textContent = s.k || (s.form ? 'Später' : 'Weiter'); q('#tut-v').textContent = TUT.t; q('.tut-pt i').style.width = Math.round((i + 1) / L.length * 100) + '%';
  const b = q('.tut-block'); b.classList.remove('t-neu'); void b.offsetWidth; b.classList.add('t-neu'); TUT.ort = -1; tutText(); if (s.form) { if (!tutMini()) { const f = g$('q-t'); if (f) f.focus({preventScroll: true}); } } else { q('.tut-weiter').focus({preventScroll: true}); tutRoll(ort !== view + ui.hv); } tutLage(true);
}
const tutMini = () => matchMedia('(pointer: coarse)').matches; // am Handy geht die Tastatur erst auf, wenn man selbst ins Feld tippt
function tutText() { const p = TUT.el.querySelectorAll('.tut-text span'); p[0].textContent = TUT.t.slice(0, TUT.n); p[1].textContent = TUT.t.slice(TUT.n); TUT.el.classList.toggle('t-red', TUT.n < TUT.t.length); }
function tutRoll(gleich) { // das helle Ding in die Mitte des freien Platzes rücken, auf einer neuen Seite ohne Weg dorthin
  const e = TUT.e; TUT.sc = performance.now(); if (!e || e.closest('nav.tabs')) return; const r = e.getBoundingClientRect(), nv = document.querySelector('nav.tabs').getBoundingClientRect(), kl = document.querySelector('#gscard .gsstick'), kc = kl && !kl.contains(e) && e.closest('#gscard') ? getComputedStyle(kl) : null; let o = HO.nav.matches ? 0 : nv.height; if (kc && kc.position === 'sticky') o = Math.max(o, (parseFloat(kc.top) || 0) + kl.offsetHeight); // das Bild bleibt beim Rollen oben kleben
  const u = HO.nav.matches ? nv.height : 0, fr = innerHeight - o - u - (innerWidth > innerHeight && innerHeight < 560 ? 0 : TUT.el.querySelector('.tut-block').offsetHeight);
  const d = r.top - o - Math.max(14, (fr - r.height) / 2); if (Math.abs(d) > 8) { TUT.zy = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, scrollY + d)); TUT.zt = TUT.sc; scrollBy({top: d, behavior: gleich ? 'instant' : rm()}); }
}
function tutWeiter() { // Tipp auf die Sprechblase oder ins Dunkle
  const s = tutS(); if (s.film) { tutFilmZu(); return; } if (TUT.n < TUT.t.length) { TUT.n = TUT.t.length; tutText(); return; }
  if (s.form) { closeDlg(); return; } if (s.tu) { const i = TUT.i; TUT.selbst = true; s.tu(); TUT.selbst = false; tutNach(i); return; } tutZu(TUT.i + 1);
}
function tutNach(i) { if (!TUT.el || TUT.i !== i) return; if (tutS().id === 'kauf' && owns('fund')) TUT.bau = true; tutZu(i + 1); }
function tutKlick(e) {
  const t = e.target instanceof Element ? e.target : null; if (!t) return; if (performance.now() - TUT.t0 < 120) return; // doppelt getippt überspringt keinen Schritt
  if (t.closest('.tut-raus')) { tutAus(false); return; } const s = tutS();
  if ((s.tu || s.form) && !t.closest('.tut-block')) { if (TUT.n < TUT.t.length) { TUT.n = TUT.t.length; tutText(); return; } const h = TUT.el.querySelector(TUT.e ? '.tut-hd > div' : '.tut-blase'); h.classList.remove('t-hopp'); void h.offsetWidth; h.classList.add('t-hopp'); return; }
  if (s.form && !t.closest('.tut-weiter')) return; tutWeiter();
}
function tutDurch(e) { // Tipp durch das Loch auf das helle Ding: die Seite macht ihre Arbeit, danach geht es weiter
  const s = tutS(); if (!TUT.el || TUT.selbst || !s.tu || !TUT.e || !(e.target instanceof Node) || !TUT.e.contains(e.target)) return; const i = TUT.i; setTimeout(() => tutNach(i), 0);
}
function tutTaste(e) {
  if (!TUT.el || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return; const s = tutS(); if (s.form) return; if (s.film) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; if (e.key === 'Escape') tutAus(false); else tutFilmZu(); } return; } TUT.tast = true; TUT.el.classList.add('t-tast'); const el = TUT.el, a = document.activeElement, w = el.querySelector('.tut-weiter'), r = el.querySelector('.tut-raus'), halt = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (e.key === 'Tab') { halt(); const z = s.tu && TUT.e ? (TUT.e.matches('button') ? TUT.e : null) : null, L = [w, z, r].filter(Boolean), k = L.indexOf(a); L[(k + (e.shiftKey ? L.length - 1 : 1) + L.length) % L.length].focus({preventScroll: true}); return; }
  if (e.key === 'Escape') { halt(); if (!e.repeat) tutAus(false); return; }
  if (e.key === 'ArrowRight' || ((e.key === 'Enter' || e.key === ' ') && !(s.tu && TUT.e && TUT.e.contains(a)))) { halt(); if (e.repeat) return; if (a === r && e.key !== 'ArrowRight') tutAus(false); else tutWeiter(); return; }
  if (!(s.tu && TUT.e && TUT.e.contains(a))) halt(); else e.stopImmediatePropagation();
}
function tutAus(ganz) { // ganz: bis zum Ende gesehen
  const el = TUT.el; if (!el) return; cancelAnimationFrame(TUT.raf); tutUhrZu(); if (tutGeld()) setTimeout(render, 0); const o = S.tut, ok = S.tutk; TUT.el = null; TUT.i = -1; delete S.tut; if (!ganz) delete S.tutk; save(); mehrZu();
  document.removeEventListener('click', tutDurch, true); window.removeEventListener('keydown', tutTaste, true); document.documentElement.classList.remove('tutan', 'tutbau'); el.classList.add('t-weg'); setTimeout(() => el.remove(), gsCalm() ? 0 : 260);
  const f = tutTab(view) || g$('mbtn'); if (f) f.focus({preventScroll: true});
  if (!ganz) toast('Du findest das Tutorial jederzeit unter Einstellungen.', 'Fortsetzen', () => { S.tut = o; if (ok) S.tutk = ok; save(); tutAn(); });
}
function tutBild(t) { // jedes Bild: Text weiterschreiben, dem hellen Ding folgen, auch wenn die Seite neu gezeichnet wurde
  if (!TUT.el) return; TUT.raf = requestAnimationFrame(tutBild); const s = tutS(); TUT.dt = Math.min(250, t - (TUT.tz || t)); TUT.tz = t; if (s.film) { if (TUT.fahr) TUT.fahr(t); return; }
  if (s.form) { if (g$('ov').hidden) { TUT.neu = S.tasks.length > 0; tutZu(TUT.i + 1); return; } }
  if (TUT.n < TUT.t.length) { const n = Math.min(TUT.t.length, Math.floor((t - TUT.t0 - TUT.td) / 17)); if (n > TUT.n) { TUT.n = n; tutText(); } }
  if (s.z) { const e = s.z(); if (e !== TUT.e) { const war = !!TUT.e; TUT.e = e; if (e && !war) tutRoll(); TUT.o = null; } if (TUT.e && t - TUT.sc > 900 && TUT.sc) { TUT.sc = 0; const r = TUT.e.getBoundingClientRect(); if (!TUT.e.closest('nav.tabs') && (r.bottom < 40 || r.top > innerHeight - 40)) tutRoll(); } }
  tutLage(false);
}
const tutPfad = (W, H, r) => { // alles dunkel, nur r nicht: [x, y, breit, hoch, Rundung]
  const a = 'M0 0H' + gn(W) + 'V' + gn(H) + 'H0Z'; if (!r) return a; const [x, y, w, h] = r, k = Math.min(r[4], w / 2, h / 2), b = 'a' + gn(k) + ' ' + gn(k) + ' 0 0 1 ';
  return a + 'M' + gn(x + k) + ' ' + gn(y) + 'h' + gn(w - 2 * k) + b + gn(k) + ' ' + gn(k) + 'v' + gn(h - 2 * k) + b + gn(-k) + ' ' + gn(k) + 'h' + gn(2 * k - w) + b + gn(-k) + ' ' + gn(-k) + 'v' + gn(2 * k - h) + b + gn(k) + ' ' + gn(-k) + 'Z';
};
function tutLage(sofort) {
  const el = TUT.el, s = tutS(), W = innerWidth, H = innerHeight, d = el.querySelector('.tut-dunkel'), rg = el.querySelector('.tut-ring'), hd = el.querySelector('.tut-hd'), bl = el.querySelector('.tut-block'); let z = null;
  if (TUT.e && TUT.e.isConnected) { const q = TUT.e.getBoundingClientRect(), p = s.tu ? 7 : 6, x = Math.max(3, q.left - p), y = Math.max(3, q.top - p), x2 = Math.min(W - 3, q.right + p), y2 = Math.min(H - 3, q.bottom + p); if (x2 - x > 8 && y2 - y > 8) z = [x, y, x2 - x, y2 - y, s.tu && Math.min(x2 - x, y2 - y) < 64 && Math.abs(q.width - q.height) < 14 ? 99 : 16]; }
  if (s.ohne) z = null; // Das Licht gleitet zur neuen Stelle. Gemerkt wird nur der Abstand dorthin (o), so läuft es beim Rollen der Seite nicht hinterher
  if (!z) { TUT.r = null; TUT.o = null; TUT.oe = null; } else { if (TUT.oe !== TUT.e || !TUT.o) { const c = TUT.r || TUT.ls || [z[0] - 70, z[1] - 70, z[2] + 140, z[3] + 140, z[4] + 50]; TUT.o = gsCalm() ? [0, 0, 0, 0, 0] : c.map((v, i) => v - z[i]); TUT.oe = TUT.e; } const f = Math.exp(-(sofort ? 0 : TUT.dt || 16) / 110); TUT.o = TUT.o.map(v => (Math.abs(v) < 0.4 ? 0 : v * f)); TUT.r = z.map((v, i) => v + TUT.o[i]); TUT.r[2] = Math.max(8, TUT.r[2]); TUT.r[3] = Math.max(8, TUT.r[3]); TUT.ls = null; }
  const r = TUT.r; d.style.clipPath = s.form ? 'none' : 'path(evenodd,"' + tutPfad(W, H, r) + '")'; const gm = r || (() => { const g = tutQ('#gsstage'), q = g && s.ohne ? g.getBoundingClientRect() : {left: 0, top: 0, width: W, height: H * 0.7}; return [q.left, q.top, q.width, q.height]; })(), lx = Math.round(gm[0] + gm[2] / 2) + 'px', ly = Math.round(gm[1] + gm[3] / 2) + 'px'; if (TUT.lx !== lx + ly) { TUT.lx = lx + ly; d.style.setProperty('--lx', lx); d.style.setProperty('--ly', ly); }
  rg.hidden = !r; if (r) { rg.style.transform = 'translate(' + gn(r[0]) + 'px,' + gn(r[1]) + 'px)'; rg.style.width = gn(r[2]) + 'px'; rg.style.height = gn(r[3]) + 'px'; rg.style.borderRadius = gn(Math.min(r[4], r[3] / 2)) + 'px'; }
  // Platz für Toni und die Sprechblase: möglichst wenig vom hellen Ding verdecken
  const bw = bl.offsetWidth, bh = bl.offsetHeight, m = 10, nav = HO.nav.matches && !(TUT.e && TUT.e.closest('nav.tabs')) ? document.querySelector('nav.tabs').offsetHeight : 0, ob = s.form ? m : 22, mx = (W - bw) / 2, un = H - bh - m - (s.form ? 0 : nav), hl = s.tu ? (TUT.e && TUT.e.closest('nav.tabs') ? 82 : 62) : 14;
  if (z && performance.now() - TUT.zt < 700) { z = z.slice(); z[1] -= TUT.zy - scrollY; } // die Seite rollt noch: gleich dorthin rechnen, wo das helle Ding ankommt
 
  let P = [[mx, un], [mx, ob], [m, un], [W - bw - m, un], [m, ob], [W - bw - m, ob]]; if (z) P.splice(1, 0, [mx, z[1] - hl - bh], [mx, z[1] + z[3] + hl]); if (s.form) { const g = g$('dlg').getBoundingClientRect(); z = [g.left, g.top, g.width, g.height, 0]; P = [[W - bw - m, m], [W - bw - m, un], [mx, m], [mx, un]]; }
  const U = P.map(p => { if (p[0] < 0 || p[1] < (s.form ? 4 : 18) || p[0] + bw > W || p[1] + bh > H - 2) return 1e9; if (!z) return 0; const f = s.tu ? hl - 12 : 6; return Math.max(0, Math.min(p[0] + bw, z[0] + z[2] + 6) - Math.max(p[0], z[0] - 6)) * Math.max(0, Math.min(p[1] + bh, z[1] + z[3] + f) - Math.max(p[1], z[1] - f)); });
  const best = U.indexOf(Math.min(...U)); if (sofort || TUT.ort < 0 || TUT.ort >= P.length || U[TUT.ort] > U[best] + 400) TUT.ort = best; const p = U[TUT.ort] < 1e9 ? P[TUT.ort] : [Math.max(0, mx), Math.max(18, un)]; el.classList.toggle('t-ab', !!z && z[1] > p[1] + bh / 2); if (z && !s.form) { const tx = z[0] + z[2] / 2 - p[0] - 60, ty = z[1] + z[3] / 2 - p[1] - bh / 2, n = Math.hypot(tx, ty) || 1; bl.style.setProperty('--bx', gn(tx / n * 2.6) + 'px'); bl.style.setProperty('--by', gn(ty / n * 3) + 'px'); } else { bl.style.setProperty('--bx', '0px'); bl.style.setProperty('--by', '0px'); }
  bl.style.left = gn(p[0]) + 'px'; bl.style.top = gn(p[1]) + 'px';
  // Der Finger sitzt unter dem hellen Ding und zeigt nach oben. Ist dort kein Platz, sitzt er darüber und zeigt nach unten
  hd.hidden = !r || !s.tu; if (!hd.hidden) { const hx = r[0] + r[2] / 2, unten = r[1] + r[3] + 66 < H && !(p[1] < r[1] + r[3] + 60 && p[1] + bh > r[1] + r[3] && p[0] < hx + 30 && p[0] + bw > hx - 20); const li = hx > W - 46; hd.style.transform = 'translate(' + gn(hx) + 'px,' + gn(unten ? r[1] + r[3] - 4 : r[1] + 4) + 'px) scale(' + (li ? -1 : 1) + ',' + (unten ? 1 : -1) + ')'; }
  if (TUT.mz.length) { const cc = tutQ('#mini-c') || tutQ('#coinchip'), q = cc && cc.getBoundingClientRect(), tb = el.querySelector('.tut-toni').getBoundingClientRect(); if (q) TUT.mz.forEach(e => { e.style.left = gn(tb.left + tb.width * 0.55) + 'px'; e.style.top = gn(tb.top + tb.height * 0.62) + 'px'; e.style.setProperty('--zx', gn(q.left + q.width / 2 - tb.left - tb.width * 0.55) + 'px'); e.style.setProperty('--zy', gn(q.top + q.height / 2 - tb.top - tb.height * 0.62) + 'px'); }); if (performance.now() - TUT.t0 > 2400) { TUT.mz.forEach(e => e.remove()); TUT.mz = []; } }
}
