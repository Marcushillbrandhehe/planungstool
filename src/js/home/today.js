// --- Startseite (v41): oben das eigene Haus mit Begrüßung, darunter eine Sache mit einem großen Knopf, der Tag in einer Zeile und eine schlanke Liste.
// Der große Zeitstrahl klappt auf Tippen auf (S.set.dayx merkt es sich). Während einer Einheit stehen darunter nur Uhr und Aufgabe.
const hoOn = () => view === 'heute';
const dayX = () => !!(S.set.dayx || ui.dayA);
const HO = {k: '', nav: matchMedia('(max-width:699px)')};
// Am Handy steht „Handy“ in der Leiste und „Kalender“ unter „Mehr“ (v71). Am Rechner bleibt die Reihenfolge.
function navTausch() {
  const k = document.querySelector('.tabs [data-v=kal]'), h = document.querySelector('.tabs [data-v=handy]');
  if (HO.nav.matches === (k.parentNode.id === 'msub')) return;
  const a = document.createComment(''); k.replaceWith(a); h.replaceWith(k); a.replaceWith(h);
}
navTausch(); HO.nav.addEventListener('change', () => { navTausch(); if (hoOn()) hoHead(); });
// Abendritual (v71): Nach dem letzten Schritt steht kurz „fertig“ da, dann klappt die Karte zu und bleibt bis morgen weg
const RITZU = 1700;
const ritFertig = d => ritLi(d).every(e => e.ok);
function ritKarte(d) {
  if (!ritFertig(d)) { HO.ro = today(); HO.rz = 0; return hoRit(d); }
  ui.hrit = null;
  if (HO.ro === today()) {
    HO.ro = '';
    if (rm() === 'smooth') { HO.rz = Date.now(); setTimeout(() => { if (!HO.rz) return; HO.rz = 0; const e = document.querySelector('.ritzu'); if (!e) return; e.remove(); if (view === 'heute') render(); }, RITZU); }
  }
  return HO.rz ? '<div class="ritzu" style="animation-delay:' + (HO.rz + RITZU - 500 - Date.now()) + 'ms"><div>' + hoRit(d) + '</div></div>' : '';
}
// Höhe, die oben und unten von Reitern und Statuszeile verdeckt ist
const navTop = () => (HO.nav.matches ? 0 : document.querySelector('nav.tabs').offsetHeight), navLow = () => (HO.nav.matches ? document.querySelector('nav.tabs').offsetHeight : 0);
const navEnd = () => { const n = document.querySelector('nav.tabs').getBoundingClientRect(), m = g$('mini'); return HO.nav.matches ? m.offsetHeight : n.bottom + (m.offsetHeight || (n.top <= 0 ? 52 : 0)); };
const PLAYI = '<svg class="play" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2Z" fill="currentColor"/></svg>', CHEV = LI('<path d="m6 9 6 6 6-6"/>');
function heroPic() {
  const m = mode(), k = m === 'sleep' ? 'night' : m === 'shutdown' ? 'dusk' : m === 'free' ? 'eve' : 'day', Pa = Object.assign({}, S.plot, {vz: vzShown(), vp: S.vz.p}), P = voEig() ? voVorn(Pa) : Pa, se = seasonOf(today());
  const key = JSON.stringify([HO.nav.matches,k, se, P.wall, P.roof, P.st, Object.keys(P.own).sort(), P.ho, P.mh, P.vz, P.vp, stUmK(), P.eig || 0]), el = g$('hero'); if (HO.k === key) return; HO.k = key;
  const q = gsCtx(P, k, se, {}), sky = gsSky(q); el.dataset.k = k; el.setAttribute('aria-label', 'Grundstück im Vollbild öffnen. ' + gsLabel(q));
  g$('hero-p').style.background = 'linear-gradient(' + sky[0] + ',' + sky[1] + ' 48%,' + sky[2] + ' 76%)';
  g$('hero-p').innerHTML = ('<svg viewBox="0 10 800 450" preserveAspectRatio="xMidYMax ' + (HO.nav.matches ? 'slice' : 'meet') + '" aria-hidden="true" focusable="false" font-family="Figtree,system-ui,sans-serif">' + gsDefs(q) + gsHeaven(q) + gsAir(q, ['rainbow', 'balloon', 'dragon'].filter(id => q.o(id))) + gsBack(q, stUm(q, stHofE())) + (q.o('aurora') && q.lit ? '<defs>' + GAUD + '</defs>' + gsAurora(q, true) : '') + gsLand(q, true) + '</svg>').replace(/hg-/g, 'ho-');
}
// Begrüßung nach der Uhrzeit, darunter in einem kurzen Satz, was gerade gilt
function hoSay() {
  const ph = phase(), m = ph.k, nm = nowMin(), ws = wins(), fn = w => (ws.length > 1 ? 'Fenster ' + (w.i + 1) : 'Dein Arbeitsfenster'), bis = x => dur(rel(tMin(x)) - rel(nm)), cb = calNowB(), nd = nowDate(), first = wins(addD(today(), 1))[0];
  const h = m === 'sleep' ? 'Gute Nacht' : nm < 660 && rel(nm) < 720 ? 'Guten Morgen' : nm < 1080 && m !== 'shutdown' ? 'Guten Tag' : 'Guten Abend';
  let p = m === 'work' ? fn(ph.w) + ' läuft noch ' + bis(ph.w.e) : m === 'morning' ? fn(ph.next) + ' beginnt in ' + bis(ph.next.s) : m === 'pause' ? 'Pause, weiter um ' + ph.next.s : m === 'free' ? (eveSoon() ? 'Abschaltzeit in ' + dur(rel(shutdown()) - rel(nm)) : !ws.length?'Heute ist frei':first?'Feierabend bis morgen '+first.s:'Morgen ist frei') : m === 'shutdown' ? 'Abschaltzeit, Schlafen um ' + S.set.bed : first?'Morgen geht es um ' + first.s + ' weiter':'Morgen ist frei';
  if (S.set.unplanned) p = 'Dein Tag ist noch frei planbar.';
  if (extraActive()) p = 'Zusatzzeit läuft noch ' + dur(day().extraUntil - nm); else if (cb && m !== 'shutdown' && m !== 'sleep') p = cb[2].s ? calQ(cb[2]) + ' bis ' + cb[2].e : calQ(cb[2]) + ', ganztägig';
  const set = (id, t) => { const e = g$(id); if (e.textContent !== t) e.textContent = t; };
  set('hi-d', DAYS[nd.getDay()] + ', ' + nd.getDate() + '. ' + MONTHS[nd.getMonth()] + (S.set.demo ? ', Demo-Uhr' : '')); set('hi-h', h + (S.nbName && !HO.nav.matches && !focusOn() ? ', ' + S.nbName : '')); set('hi-p', p);
}
function hoStrip() {
  g$('setup-times').hidden = !S.set.unplanned || !!S.timer;
  const t = today(), d = S.days[t], pt = d ? +d.prod || 0 : 0, sum = Math.floor(prodMins(d) + (S.timer ? Math.max(0, (Date.now() - S.timer.ts) / 60000) : 0)), x = dayX(), nx = calNext(180), b = g$('dayx');
  g$('dayw').hidden = !x; g$('dstrip').classList.toggle('auf', x); b.setAttribute('aria-expanded', x);
  g$('ds-action').textContent=x?'Zuklappen':'Öffnen';
  g$('ds-t').innerHTML = pt ? '<b>' + hc(sum) + '</b> von ' + hc(pt) + ' Std gelernt' : sum ? '<b>' + dur(sum) + '</b> gelernt' : 'Noch nichts gelernt';
  g$('ds-b').innerHTML = laneSegs(t, null).replace(/<span class="s[lx]"[^>]*><\/span>/g, '') + '<span class="mnow" style="left:' + laneGeo().pc(rel(nowMin())) + '"></span>';
  g$('ds-n').textContent = nx && !calNowB() ? 'Um ' + nx.e.s + ' beginnt ' + calQ(nx.e) + '.' : ''; g$('ds-n').hidden = !g$('ds-n').textContent;
}
function hoHead() { const o = hoOn(); g$('top').classList.toggle('home', o); g$('top').classList.toggle('lauf', o && focusOn()); if (!o) { g$('dayw').hidden = false; if (HO.k) { HO.k = ''; g$('hero-p').innerHTML = ''; } return; } heroPic(); hoSay(); hoStrip(); homeProgress(); }
// Zeitstrahl auf und zu. auto: nur solange ein kleines Fenster darin offen ist
function dayOpen(auto) { if (!hoOn() || dayX()) return; if (auto) ui.dayA = 1; else { S.set.dayx = true; save(); } dsKey = ''; renderHead(); }
function dayTog() { const x = dayX(); ui.dayA = 0; if (x) { delete S.set.dayx; ui.dk = ''; } else S.set.dayx = true; dsKey = ''; save(); render(); g$('dayx').focus({preventScroll: true}); if (x) g$('dstrip').scrollIntoView({behavior: rm(), block: 'nearest'}); else dayHin(); }
// Der aufgeklappte Zeitstrahl beginnt weit unten. Darum rückt die Seite nach, bis er ganz zu sehen ist
function dayHin() {
  const w = g$('dayw'), q = g$('dstrip').getBoundingClientRect(), u = g$('band').getBoundingClientRect().bottom + 12 - (innerHeight - navLow()), oben = navTop() + (g$('mini').offsetHeight || 46) + 6;
  w.classList.remove('auf'); void w.offsetWidth; w.classList.add('auf');
  if (u > 0 || q.top < oben) scrollTo({top: scrollY + q.top - oben, behavior: rm()});
}
// Der schmale Balken auf den anderen Reitern und in der Statuszeile führt zum großen Zeitstrahl
function tagAuf() { if (view !== 'heute') { view = S.tab = 'heute'; ui.dk = ''; } S.set.dayx = true; ui.dayA = 0; dsKey = ''; save(); render(); g$('dayx').focus({preventScroll: true}); dayHin(); }
// Abendritual: der nächste offene Schritt groß, die anderen als Zeilen
function hoRit(d) {
  const L = ritLi(d), a = L.findIndex(e => !e.ok), i = ui.hrit != null && L[ui.hrit] ? ui.hrit : a, m = mode(), zeit = eveSoon() ? 'Abschaltzeit um ' + hm(shutdown()) : m === 'shutdown' ? 'Abschaltzeit seit ' + hm(shutdown()) : 'Schlafenszeit seit ' + esc(S.set.bed);
  return '<section class="nowcard evecard hrit"><p class="kick">' + (a < 0 ? 'Alles erledigt' : 'Jetzt dran') + ', ' + zeit + '</p>' + (i < 0 ? '<h2>Dein Abendritual ist fertig</h2><p>Bis morgen. Schlaf gut.</p>' : '<div class="nchead"><h2>' + L[i].h + '</h2>' + (i ? '' : whyBtn('w-phone')) + '</div><div class="hrb">' + L[i].b + '</div>' + (i ? '' : '<p class="tip">Tipp des Dozenten: Handy zur Abschaltzeit weg, Ladekabel in die Küche, Wecker statt Handy.</p>')) +
    '<ul class="hrl">' + L.map((e, n) => (n === i ? '' : '<li><button type="button" data-act="hrit" data-i="' + n + '"><i class="' + (e.ok ? 'ok' : '') + '">' + (e.ok ? CHECK : '') + '</i><span>' + e.h + '</span>' + (e.ok ? '<small>erledigt</small>' : '') + CHEV + '</button></li>')).join('') + '</ul></section>';
}
// Kopfzeile einer schlanken Aufgabe: abhaken, Name, Frist oder Dauer. Tippen zeigt den Rest

function hoRow(x, dl, lm, later) {
  const o = ui.tauf === x.id, r = (dl && dl.cls === 'hot' ? '<em>' + dl.cat + '</em>' : '') + (later ? dLabel(x.plan) : x.dur ? (lm > 0 ? dur(lm) + ' von ' + dur(x.dur) : dur(x.dur)) : '');
  return '<div class="trow">' + (later ? '' : '<button type="button" class="tck" data-act="done" aria-label="' + esc(x.title) + ' erledigt" title="Erledigt" style="--pc:' + pcol(projOf(x)) + '">' + CHECK + '</button>') + '<button type="button" class="tti" data-act="tauf" aria-expanded="' + o + '"><b>' + esc(x.title) + '</b><span>' + r + '</span>' + CHEV + '</button></div>';
}
function hoHtml(p) { // p: die Teile aus vHeute
  g$('home-clock').innerHTML=S.timer?timerHtml():'';
  if (focusOn()) { g$('top').classList.remove('leer'); g$('hunt').innerHTML = ''; g$('hnext').innerHTML = p.karte; return ''; }
  const rows = (p.schlaf ? '<details class="hdue" data-ui="hslp"' + (ui.hslp ? ' open' : '') + '><summary><b>Wie war die letzte Nacht?</b><span>eintragen</span>' + CHEV + '</summary>' + p.schlaf + '</details>' : '') + p.scrc;
  // Alle Aufgaben stehen gemeinsam unter dem Zeitstrahl. Die laufende Uhr bleibt oben.
  const h=g$('hnext'); h.innerHTML=(p.eveq?ritKarte(p.d):'')+p.oben+p.karte; g$('hunt').innerHTML='';
  g$('top').classList.toggle('leer', !h.textContent.trim());
  return (p.n?'<h2 class="sec">Danach <span class="n">'+p.n+'</span></h2>':'')+'<div class="hli">'+p.side+p.addt+'</div><div class="home-extras">'+rows+(p.start&&S.es?'<details class="first-guide"><summary class="disc">Deine ersten Schritte</summary>'+p.start+'</details>':p.start)+'</div>';
}
function mehrZu() { document.querySelector('nav.tabs').classList.remove('more'); g$('mbtn').setAttribute('aria-expanded', 'false'); }
function vHeute() {
  const t = today(), d = day(), m = mode(), cs = canStart();
  const ph = phase(), fw = ph.k === 'work' ? ph.w.i : ph.next ? ph.next.i : -1, inW = x => (x.win === fw ? 0 : 1);
  const pos = {}, nr = rel(nowMin()); dayPlan(t).filter(p => p.w.i === fw).forEach(p => p.items.forEach(i => { pos[i.x.id] = i.at != null && i.at <= nr ? i.at - 1440 : i.a; }));
  const open = S.tasks.filter(x => !x.done && x.plan <= t).sort((a, b) => inW(a) - inW(b) || (inW(a) ? 0 : pos[a.id] - pos[b.id]) || rank(a) - rank(b) || b.bor - a.bor);
  const later = S.tasks.filter(x => !x.done && x.plan > t).sort((a, b) => a.plan.localeCompare(b.plan));
  const done = S.tasks.filter(x => x.done).sort((a, b) => (b.doneAt || '').localeCompare(a.doneAt || ''));
  const ni = S.timer ? Math.max(0, open.findIndex(x => x.id === S.timer.id)) : 0, rest = open.filter((x, i) => i !== ni);
  const eve = m === 'shutdown' || m === 'sleep', soon = eveSoon(), ho = hoOn(), abd = ho && (eve || soon) && !S.timer;

  let nowc = '';
  if (eve || soon) nowc = '<section class="nowcard evecard"><p class="kick">' + (soon ? 'Abschaltzeit um ' + hm(shutdown()) : m === 'shutdown' ? 'Abschaltzeit seit ' + hm(shutdown()) : 'Schlafenszeit seit ' + esc(S.set.bed)) + '</p><div class="nchead"><h2>Abendritual</h2>' + whyBtn('w-phone') + '</div>' +
    '<p class="tip">Tipps des Dozenten: Handy zur Abschaltzeit weglegen. Ladekabel in die Küche, Wecker statt Handy.</p>' + ritHtml(d) + '</section>';
  else if (!S.sleep[t] && ui.sleepLater !== t) nowc = '<section class="card nowcard"><p class="kick">Schlafprotokoll</p><div class="nchead"><h2>Wie war die letzte Nacht?</h2><button type="button" class="link" data-act="sleeplater">Später</button></div>' + sleepFields(null, S.set.bed, 'hs') + '</section>';
  const sy = addD(t, -1), sf = inArtifact || !scrDue() ? RQK : rqMiss(sy), scrc = scrDue() ? '<section class="card nowcard smdue"><p class="kick">Bildschirmzeit</p><div class="nchead"><h2>' + (sf.length > 1 ? 'Gestern fehlt noch' : sf.length ? 'Die Seite von ' + rqNm(sf[0]) + ' fehlt noch' : 'Gestern ist fast eingetragen') + '</h2></div><p>' + (!sf.length ? 'Beide Seiten sind gelesen. Tippe nur noch auf „Eintragen“.' : (inArtifact ? 'Trag noch heute deine Bildschirmzeit von gestern ein. Sonst' : sf.length > 1 ? 'Lade noch heute die Screenshots von Instagram und YouTube hoch, beide von gestern. Fehlt einer,' : rqNm(RQK.find(q => q !== sf[0])) + ' ist für gestern schon gelesen. Ohne ' + rqNm(sf[0])) + ' zählt der Tag wie über dem Plan, und ein Wildschwein wühlt ein Loch in deinen Rasen.') + '</p><p><button type="button" class="btn pri" data-act="smgo" data-k="' + addD(t, -1) + '" id="hs-go">Jetzt eintragen</button></p></section>' : '';
  // Neue Aufgaben entstehen oben über „Eintragen“ und das Plus im Zeitstrahl, das Arbeitstagebuch steht dort in einer Zeile (v30)
  const side = (rest.length ? grouped(rest) : '') +
    (later.length ? '<details class="laterbox" data-ui="later"' + (ui.later ? ' open' : '') + '><summary class="disc">Später geplant (' + later.length + ')</summary>' + grouped(later) + '</details>' : '') +
    (done.length ? '<details class="donebox" data-ui="done"' + (ui.done ? ' open' : '') + '><summary class="disc">Erledigt (' + done.length + ')</summary>' + done.map(x => '<div class="drow"><s>' + esc(x.title) + '</s>' + (tlAuf(x).g ? '<span class="drt">' + COIN + '+' + tsd(tlAuf(x).g) + '<span class="vh"> Taler</span></span>' : '') + '<button type="button" class="link" data-act="undone" data-id="' + x.id + '">Wieder öffnen</button></div>').join('') + '</details>' : '');
  const start = S.es ? esKarte() : S.tasks.length ? '' : '<section class="card start"><h2>Neu bei PlayDo?</h2><p>Die ersten Schritte findest du im kurzen Tutorial.</p><button type="button" class="link" data-act="tutneu">Tutorial ansehen</button></section>', karte = (open.length ? card(open[ni], 'next') : '<div class="card none0"><p>' + (S.tasks.length ? 'Für heute ist nichts offen.' : 'Noch steht keine Aufgabe in deinem Plan.') + '</p><p><button type="button" class="btn" data-act="qnew">Aufgabe planen</button></p></div>'), addt = (open.length && !focusOn() ? '<button type="button" class="addt" id="addt" data-act="qnew" aria-haspopup="dialog">' + PLUSI + '<span>Aufgabe planen</span></button>' : '');
  if (ho) return hoHtml({start, oben: brkHtml() + jtBar() + '<div id="fabar">' + (ui.fah = faBar()) + '</div>' + cbBar(), eveq: abd, d, schlaf: nowc && !eve && !soon ? sleepFields(null, S.set.bed, 'hs') + '<p><button type="button" class="link" data-act="sleeplater">Später</button></p>' : '', scrc, karte, n: rest.length, side, addt});
  g$('hnext').innerHTML = '';
  return start +
  '<h2 class="sec">Heute dran <span class="n">' + open.length + '</span></h2><div class="cols' + (side ? ' two' : '') + '"><div class="hcl">' + brkHtml() + jtBar() + '<div id="fabar">' + (ui.fah = faBar()) + '</div>' + cbBar() + nowc + scrc + timerHtml() +
  karte +
  '</div>' + (side ? '<div class="hcr">' + side + '</div>' : '') + addt + '</div>';
}

function calRitNote() {
  const tm = addD(today(), 1), nx = calFreeDay(tm);
  if (nx !== tm) return '<p class="dycal">Morgen ist ganztägig ' + esc(calQ(calOffE(tm))) + ' eingetragen. Deine Aufgaben landen deshalb am ' + esc(dLong(nx)) + '.</p>';
  const es = calOn(tm);
  return es.length ? '<p class="dycal">Morgen im Kalender: ' + calList(es, 2) + '.</p>' : '';
}
function ritLi(d) {
  const sd = shutdown();
  const lateBy = d.phone ? rel(tMin(d.phone)) - rel(sd) : 0, lt = rel(nowMin()) - rel(sd);
  const hint = d.phonePaid || d.nt ? '' : '<span class="cearn night">' + MOON + (lt < -60 ? '15 Nachttaler, wenn es zwischen ' + hm(sd - 60) + ' und ' + hm(sd + 10) + ' weg ist' : lt <= 10 ? '15 Nachttaler, wenn es bis ' + hm(sd + 10) + ' weg ist' : '10 Nachttaler fürs Weglegen') + '</span>';
  return [
  {ok: !!d.phone, h: 'Handy weglegen', b: '<p>Je weiter das Handy weg ist, desto schwächer zieht es. Außer Reichweite wirkt besser als jeder Vorsatz.</p>' +
  (d.phone ? '<p class="done">Weggelegt um ' + d.phone + (lateBy > 10 ? ', ' + lateBy + ' Min nach der Abschaltzeit' : '') + '</p>' + (d.nt > 0 ? '<p class="cearn night">' + MOON + '+' + d.nt + ' Nachttaler für deine Nachtschätze</p>' : d.phonePaid > 0 ? '<p class="cearn">' + COIN + '+' + d.phonePaid + ' Taler für dein Grundstück</p>' : '') + '<p><button type="button" class="link" data-act="phoneundo">Zurücksetzen</button></p>' : '<p class="phrow"><button type="button" class="btn pri" data-act="phone">Handy ist weg</button>' + hint + '</p>') + nZeile(d)},
  {ok: !!d.noted, h: 'Drei Aufgaben für morgen', b: '<p>Aufschreiben entlastet. Unerledigtes bleibt sonst als Spannung im Kopf.</p>' +
  (d.noted ? '<p class="done">Für morgen eingeplant.</p>' : calRitNote() + '<div class="three">' + [1, 2, 3].map(i => '<input id="m' + i + '" placeholder="Aufgabe ' + i + '" aria-label="Aufgabe ' + i + ' für morgen">').join('') + '</div><p class="phrow"><button type="button" class="btn" data-act="notetom">Für morgen eintragen</button><button type="button" class="link" data-act="dktom">Oben im Zeitstrahl planen</button></p>')},
  {ok: !!d.alarm, h: 'Wecker stellen', b: '<p>Ein einfacher Wecker ersetzt das Handy am Bett.</p><label class="chk"><input type="checkbox" data-act="alarm"' + (d.alarm ? ' checked' : '') + '> Wecker ist gestellt</label>'}];
}
function ritHtml(d) { const L = ritLi(d); return '<ol class="rit">' + L.map(e => '<li class="' + (e.ok ? 'ok' : '') + '"><h3>' + e.h + '</h3>' + e.b + '</li>').join('') + '</ol><p class="prog">' + L.filter(e => e.ok).length + ' von 3 Schritten erledigt</p>';
}

