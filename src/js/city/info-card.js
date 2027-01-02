// --- Infokarte: Ein Tipp auf ein Gebäude, im Shop oder auf der Karte, erklärt es zuerst. Erst darunter steht der Knopf zum Bauen oder Verbessern.
// ui.ik: id Bauwerk, i Platz auf der Karte oder -1, e der Eintrag dazu, l Stufe im großen Bild. Die kleine Karte aus stCard bleibt für alles, was danach kommt.
const IKI = LI('<circle cx="12" cy="12" r="9.500"/><path d="M12 11v5.500M12 7.500h.01"/>');
const IKPLAY = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.200v13.600L19 12Z" fill="currentColor"/></svg>', IKPAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 5h3.600v14H7zM13.400 5H17v14h-3.600z" fill="currentColor"/></svg>';
let ikLauf = null; // die laufende Vorführung: o Szene, an läuft sie
function ikHalt() { if (ikLauf) cancelAnimationFrame(ikLauf.raf); ikLauf = null; }
function ikWeg() { ikHalt(); const k = ui.ik; ui.ik = null; if (!k || !stNow()) return; if (k.i >= 0 && ui.sp >= 0) { stClear(); render(); stFoc(); } else if (!inFoc('.gstiles [data-it="' + k.id + '"]')) stFoc(); } // ohne Knopf geschlossen: nichts bleibt ausgewählt
const ikEintrag = () => { const k = ui.ik; if (!k || k.i < 0) return null; const e = stBoard().p[k.i]; return e && k.e && e[0] === k.e[0] && e[1] === k.e[1] && e[2] === k.e[2] ? e : stBoard().p.find(q => q[0] === k.e[0] && q[1] === k.e[1] && q[2] === k.e[2]) || null; };
function ikTile(id) { // Kachel im Shop
  const it = STM[id]; if (!it || it.t || (ui.sg && ui.sg.id === id && ui.sg.i == null)) return stTile(id); const steht = (id === 'rat' || it.te != null) && stFrei(id) < 1 ? stBoard().p.findIndex(e => e[0] === id) : -1;
  if (id === 'rat' && steht < 0) return stTile(id); stClear(); if (steht >= 0) ui.sp = steht; render(); ikAuf(id, steht);
}
function ikAuf(id, i) {
  const e = i >= 0 ? stBoard().p[i] : null; dlg(''); document.getElementById('toast').hidden = true; ui.ik = {id, i: e ? i : -1, e: e ? e.slice() : null, l: e ? stLv(e) : Math.max(0, stFrei(id) > 0 ? stLag(id)[0] || 0 : 0)}; ikMal(); const d = document.getElementById('dlg'); d.querySelector('.iks').scrollTop = 0; (d.querySelector('.ikf .btn.pri:not(:disabled)') || d.querySelector('.ikx')).focus({preventScroll: true});
}
const ikBereich = id => { const b = STBER.find(t => t[1].includes(id)); return b ? b[0] : ''; };
function ikWerte(it, l, von) { // Zahlen zur gewählten Stufe, grün dahinter, was sie gegenüber der jetzigen mehr bringt
  const w = [], z = (n, v, p) => w.push('<li><span>' + n + '</span><b>' + v + (p > 0 ? ' <i>+' + tsd(p) + '</i>' : '') + '</b></li>'), r = x => Math.round(stReich(it.id, x)); if (it.e) z('Einwohner', tsd(stEw(it, l)), von == null ? 0 : stEw(it, l) - stEw(it, von));
  if (STREI[it.id]) z('Reicht für', tsd(r(l)) + ' Leute', von == null ? 0 : r(l) - r(von)); if (ikBereich(it.id)) z('Hilft bei', ikBereich(it.id)); z('Größe', it.w * it.h === 1 ? '1 Feld' : it.w + ' × ' + it.h + ' Felder'); return '<ul class="ikw">' + w.join('') + '</ul>';
}
function ikBild(it, l, c) {
  const q = stQ0('day', gsSea()), b = [-it.h * 32 - 4, Math.min(-6, 20 - stH(it.id, l) * SC), (it.w + it.h) * 32 + 8, 0]; b[3] = (it.w + it.h) * 17.6 + 7 - b[1];
  return '<svg class="ikg" viewBox="' + b.map(gn).join(' ') + '" role="img" aria-label="' + esc(it.n) + (it.te == null ? ', ' + stLn(it, l) : '') + '">' + stDraw(it.id, q, 0, c, null, l).replace(/hg-/g, 'gt-') + '</svg>';
}
function ikStufen(it, da, l, steht) { // zuerst, was noch kommt, darunter, was schon steht: was dazukommt, was es kostet, ab welcher Stufe des Parlaments
  const n = stMx(it); if (!n) return ''; const rat = it.id === 'rat';
  const L = Array.from({length: n + 1}, (_, i) => {
    const neu = i > da || (!steht && stFrei(it.id) < 1), ab = rat ? 0 : i ? paBis(it, i - 1) : paAb(it.id), zu = neu && ab > paSt(), ew = i ? stEw(it, i) - stEw(it, i - 1) : 0, re = i && STREI[it.id] ? Math.round(stReich(it.id, i) - stReich(it.id, i - 1)) : 0;
    return '<li><button type="button" data-act="c-stufe" data-l="' + i + '" aria-pressed="' + (i === l) + '" class="' + (neu ? 'neu' : 'da') + '">' + stThumb(it.id, i) + '<span class="ikn"><b>' + stLn(it, i).replace('Ausbau 0', 'Am Anfang') + (steht && i === da ? '<em>jetzt</em>' : '') + '</b><span>' + (i ? STU[it.id].t[i - 1] : 'So fängt es an') + '</span>' + (ew || re ? '<small>' + [ew ? '+' + tsd(ew) + ' Einwohner' : '', re ? 'reicht für ' + tsd(re) + ' Leute mehr' : ''].filter(Boolean).join(', ') + '</small>' : '') + '</span>' +
      '<span class="ikp">' + (neu ? (it.night ? STNIGHT : STDAY) + tsd(i ? stUpP(it, i - 1) : it.p) + (zu ? '<small>' + LOCKI + 'Parlament ' + ab + '</small>' : '') : PAOK) + '</span></button></li>'; }), teil = (t, l) => (l.length ? '<section class="ikl"><h3>' + t + '</h3><ol>' + l.join('') + '</ol></section>' : '');
  return steht ? teil(da + 1 < n ? 'Das kommt bei den nächsten Stufen dazu' : 'Das kommt bei der nächsten Stufe dazu', L.slice(da + 1)) + teil('Das hast du schon', L.slice(0, da + 1)) : teil(it.id === 'hoch' ? 'So wächst es mit jedem Ausbau' : 'So kannst du es später verbessern', L);
}
function ikFuss(it, e, da) { // die Knöpfe unten bleiben immer sichtbar
  const gold = p => '<i>' + (it.night ? STNIGHT : STDAY) + tsd(p) + '</i>', go = (act, t, p, aus) => '<button type="button" class="btn pri gsgo" data-act="' + act + '"' + (aus ? ' disabled' : '') + '><span>' + t + '</span>' + (p ? gold(p) : '') + '</button>', zeile = t => '<p class="iknote">' + t + '</p>', parl = '<button type="button" class="btn pri" data-act="c-parl">Zum Parlament</button>';
  if (!e) {
    const fr = stFrei(it.id); if (paZu(it.id)) return zeile(LOCKI + cap1(it.a) + ' gibt es ab <b>Parlament Stufe ' + paAb(it.id) + '</b>. Deins hat Stufe ' + paSt() + '.') + parl; if (fr > 0) return zeile((fr > 1 ? fr + ' stehen' : it.pl ? 'Sie liegen' : 'Liegt') + ' im Bauhof und ' + (fr > 1 || it.pl ? 'kosten' : 'kostet') + ' nichts.') + go('c-bau', 'Aufstellen');
    const sh = it.p - stBalance(it); return (stOwn(it.id) >= STMAX ? zeile('Mehr als ' + STMAX + ' davon gibt es in keiner Stadt.') : sh > 0 ? zeile(stLack(sh, it.night)) : '') + go('c-bau', 'Bauen', it.p, sh > 0 || stOwn(it.id) >= STMAX);
  }
  if (it.te != null) return ''; if (it.id === 'rat') return zeile(paStand()) + '<button type="button" class="btn pri" data-act="c-parl">' + (da >= PAN - 1 ? 'Alle Stufen ansehen' : paGeht() ? 'Verbessern' : 'Was fehlt noch?') + '</button>';
  if (da >= stMx(it)) return zeile(PAOK + 'Voll ausgebaut. Schöner geht es nicht.'); if (paBis(it, da) > paSt()) return zeile(LOCKI + stLn(it, da + 1) + ' gibt es ab <b>Parlament Stufe ' + paBis(it, da) + '</b>. Deins hat Stufe ' + paSt() + '.') + parl;
  const p = stUpP(it, da), sh = p - stBalance(it); return (sh > 0 ? zeile(stLack(sh, it.night)) : '') + go('c-up', 'Auf ' + stLn(it, da + 1) + ' verbessern', p, sh > 0);
}
function ikTools(it, e) {
  if (!e) return ''; const b = (act, ic, t, ex) => '<button type="button" class="intl" data-act="' + act + '"' + (ex || '') + '>' + ic + '<span>' + t + '</span></button>';
  const mehr = it.te != null ? stFrei(it.id) > 0 : it.id !== 'rat' && stOwn(it.id) < STMAX && !paZu(it.id);
  return '<div class="ikz">' + (VISIT_PLACES[it.id] && !gsCalm() ? b('c-visit', LI('<circle cx="14" cy="4" r="2"/><path d="M5 12l3-4 5-1 3 5 4 1M12 8l-2 6 5 3 1 5M10 14l-2 4-4 3"/>'), 'Begleiten') : '') + b('c-move', LI('<path d="M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3"/>'), 'Versetzen') + b('c-rot', inIc.rot, 'Drehen') + (mehr ? b('c-more', PLUSI, 'Noch eins', ' data-it="' + it.id + '"') : '') + (it.id === 'ubahn' && !stBoard().sw ? b('c-schw', SWI, 'Zur Schwebebahn') : '') + (it.id === 'bahn' ? b('c-weiter', STTAB[0][3], 'Gleise legen', ' data-it="g"') + (uHalt(e) ? '' : b('c-weiter', SWI, 'U-Bahn anbinden', ' data-it="u"')) : '') + (it.id === 'rat' ? '' : b('c-away', inIc.box, 'Wegräumen')) + '</div>';
}
function ikMal() { // die ganze Karte zeichnen, die Rollstellung bleibt
  const k = ui.ik, it = STM[k.id], e = ikEintrag(), d = document.getElementById('dlg'); if (k.i >= 0 && !e) return closeDlg(); const s = d.querySelector('.iks'), top = s ? s.scrollTop : 0, da = e ? stLv(e) : stFrei(it.id) > 0 ? stLag(it.id)[0] || 0 : 0, l = k.l, c = e ? e[4] : 0, steht = !!e, n = stCnt(it.id), tab = STTAB.find(t => t[0] === it.g);
  const text = it.tx + (l > da || (!steht && l) ? '' : erKarte(it.id, da)) + (steht && nzText(e) ? ' <b>' + nzText(e) + '</b>' : ''), neu = l > da ? '<p class="ikneu"><b>' + stLn(it, l) + ':</b> ' + STU[it.id].t[l - 1] + '.</p>' : '', froh = steht && it.te == null && l === da + 1 && it.id !== 'rat' ? stMood(stBoard().p.map(x => (x === e ? [...e.slice(0, 5), l] : x))).v - stMood().v : 0;
  d.classList.add('ikdlg'); d.innerHTML = '<button type="button" class="ikx" data-act="close" aria-label="Schließen">' + XI + '</button><div class="iks"><div class="ikk"><div class="ikb' + (it.g === 'nacht' ? ' nacht' : '') + '" style="--gr:' + stQ0('day', gsSea()).c.g2 + '">' + ikBild(it, l, c) + (l !== da ? '<span class="ikv">Vorschau: ' + stLn(it, l) + '</span>' : '') + '<div class="ikvf" hidden><button type="button" data-act="c-vf" aria-label="Vorführung anhalten"></button><p></p></div></div><div class="ikt"><p class="kick">' + (it.te != null ? ERK[it.te][0] + ' erfunden' : tab ? tab[1] : '') + (n && !steht ? ', steht ' + (n > 1 ? n + '-mal' : 'schon einmal') + ' in deiner Stadt' : '') + '</p><h2 id="dlg-h">' + it.n + '</h2>' +
    (it.te == null ? stStern(it, l) : '') + '<p>' + text + '</p>' + neu + ikWerte(it, l, steht ? da : null) + (froh > 0 ? '<p class="ikfroh">Die Zufriedenheit steigt um ' + froh + '.</p>' : '') + (steht && it.c ? '<div class="indots" role="group" aria-label="Farbe">' + STC[it.c].map((f, i) => '<button type="button" class="indot" data-act="c-col" data-c="' + i + '" aria-pressed="' + (c === i) + '" title="' + f[0] + '" aria-label="Farbe ' + f[0] + '"><i style="background:' + f[1] + '"></i></button>').join('') + '</div>' : '') + '</div></div>' +
    ikStufen(it, da, l, steht) + ikTools(it, e) + '</div><div class="ikf">' + ikFuss(it, e, da) + '</div>'; d.querySelector('.iks').scrollTop = top; ikVor(it, l, c);
}
// --- Vorführung: eigene Uhr, unabhängig von der Karte dahinter. Wer weniger Bewegung eingestellt hat, sieht zuerst das stehende Bild und kann sie selbst starten
function ikVor(it, l, c) {
  const alt = ikLauf; ikHalt(); const A = lbArt(it.id), b = document.querySelector('#dlg .ikb'), t = vfText(it.id, l); if (!A || !t) return; const s = b.querySelector('.ikg'), g = s.querySelector('.' + (A.kl || 'lbg')); if (!g) return; let gb = s.querySelector('.lbgb'); if (!gb) { gb = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.parentNode.appendChild(gb); }
  const o = lbNeu(it.id, l, stQ0('day', gsSea()), 0, true, it.c ? (STC[it.c][c] || STC[it.c][0])[1] : ''); for (let i = 0; i < 200 && !o.A.length; i++) lbSchritt(o, 0.1); o.g = g; o.gb = gb; const v = ikLauf = {o, an: alt && alt.id === it.id ? alt.an : !gsCalm(), id: it.id, raf: 0, z: 0}, f = b.querySelector('.ikvf'); f.hidden = false; f.querySelector('p').textContent = t; if (v.an) { g.textContent = gb.textContent = ''; ikSchritt(0); } ikKnopf(); if (v.an) ikTick();
}
function ikSchritt(dt) { const o = ikLauf.o, gr = lbGr; lbGr = 1.2; for (let r = dt; r > 0.001; r -= 0.08) lbSchritt(o, Math.min(r, 0.08)); lbMal(o); lbGr = gr; }
function ikTick() { const v = ikLauf; if (!v) return; v.z = 0; const f = n => { if (ikLauf !== v || !v.an) return; if (!v.o.g.isConnected) return ikHalt(); const dt = v.z ? Math.min(0.1, (n - v.z) / 1000) : 0; if (!v.z || dt >= 0.03) { v.z = n; ikSchritt(dt); } v.raf = requestAnimationFrame(f); }; v.raf = requestAnimationFrame(f); }
function ikKnopf() { const b = document.querySelector('#dlg .ikvf button'), a = ikLauf.an; b.innerHTML = a ? IKPAUSE : IKPLAY; b.setAttribute('aria-label', a ? 'Vorführung anhalten' : 'Vorführung abspielen'); document.querySelector('#dlg .ikb').classList.toggle('steht', !a); }
function ikAct(act, b) { // true: erledigt. Alles andere macht stAct wie bisher, nur das Fenster geht vorher zu
  if (act === 'c-info') { const e = stBoard().p[ui.sp]; if (e) ikAuf(e[0], ui.sp); return true; } if (!ui.ik || !b.closest('#dlg')) return false; const k = ui.ik;
  if (act === 'c-vf') { const v = ikLauf; if (!v) return true; v.an = !v.an; if (v.an) { if (v.o.g.firstChild && !v.ga) v.o.g.textContent = v.o.gb.textContent = ''; ikSchritt(0); ikTick(); } v.ga = true; ikKnopf(); return true; }
  if (act === 'c-stufe') { k.l = +b.dataset.l; ikMal(); const s = document.querySelector('#dlg .iks'), h = document.querySelector('#dlg [data-act=c-stufe][data-l="' + k.l + '"]'); if (h) h.focus({preventScroll: true}); if (s.scrollTop > 40) s.scrollTo({top: 0, behavior: rm()}); return true; }
  const e = ikEintrag(); if (k.i >= 0) { if (!e) { closeDlg(); toast('Hier hat sich gerade etwas geändert. Tipp das Gebäude noch einmal an.'); return true; } ui.sp = k.i = stBoard().p.indexOf(e); }
  if (act === 'c-col') { if (cityShared()) { ui.ik = null; closeDlg(); return false; } e[4] = +b.dataset.c; save(); render(); ikMal(); const f = document.querySelector('#dlg .indot[data-c="' + b.dataset.c + '"]'); if (f) f.focus({preventScroll: true}); return true; }
  ui.ik = null; closeDlg(); if (act === 'c-bau') { stTile(k.id); if (!ui.fs) stHer(); return true; } return false;
}
