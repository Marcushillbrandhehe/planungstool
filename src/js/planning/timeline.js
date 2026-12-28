// Maße des gezeigten Tages: Abschaltzeit, Schlafenszeit und Ende in Minuten ab dem Aufstehen, pc rechnet Minuten in Prozent um
function laneGeo() { const sd = rel(shutdown()), bd = S.set.unplanned ? 1440 : rel(tMin(S.set.bed)), span = Math.min(1440, Math.max(bd, sd) + 60); return {sd, bd, span, pc: v => (Math.max(0, Math.min(span, v)) / span * 100).toFixed(3) + '%'}; }
// Flächen des Tages dy: Fenster, Abschaltzeit, Schlaf, Termine und freie Zeit, dazu die Lerneinheiten für das schmale Band
function laneSegs(dy, v) {
  const s = S.set, {sd, bd, span, pc} = laneGeo(), ws = v ? winPv(dy, v) : wins(dy), wname = w => (ws.length > 1 ? 'Arbeitsfenster ' + (w.i + 1) : 'Arbeitsfenster');
  const seg = (k, a, z, t, tt, sub, w, color) => '<i class="seg ' + k + '"' + (w == null ? '' : ' data-w="' + w + '"') + ' style="left:' + pc(a) + ';width:' + pc(z - a) + (color?';--ics:'+color:'') + '" title="' + esc(tt) + '"><span class="sl" data-t="' + esc(t) + '"></span>' + (sub ? '<span class="sx" data-t="' + esc(sub) + '"></span>' : '') + '</i>';
  let segs = ''; const iv = [];
  for (const w of ws) { const a = rel(tMin(w.s)), z = Math.min(rel(tMin(w.e)), sd); if (z > a) { const n = wname(w); segs += seg('work' + (drag && drag.on && drag.w === w.i ? ' drop' : '') + (v && v.w === w.i ? ' pv' : ''), a, z, ws.length > 1 ? n + '|Fenster ' + (w.i + 1) + '|Arbeit' : n + '|Arbeit', n + ': ' + w.s + ' bis ' + w.e + (w.m ? ', verschoben, sonst ab ' + w.m : ''), w.s + ' bis ' + hm(z + tMin(s.wake)) + (w.m ? ', verschoben|' + w.s + ' bis ' + hm(z + tMin(s.wake)) : '') + '|ab ' + w.s, w.i); iv.push([a, z]); } }
  if (bd > sd) { segs += seg('eve', sd, bd, 'Abschaltzeit|Handy weg', 'Abschaltzeit, Handy weg: ' + hm(shutdown()) + ' bis ' + s.bed); iv.push([sd, bd]); }
  if (!s.unplanned) { segs += seg('sleep', bd, span, 'Schlaf', 'Schlaf: ' + s.bed + ' bis ' + s.wake); iv.push([bd, span]); }
  // Termine im schmalen Band; ganztägige decken den Tag bis zur Abschaltzeit ab. Im Tageskalender stehen sie als Kästen in laneHtml.
  for (const b of calBlk(dy)) {
    const e = b[2], a = Math.min(b[0], span), z = Math.min(e.s ? b[1] : Math.max(sd, 1), span);
    if (z <= a) continue;
    const tt = e.t.replace(/\|/g, '/'), sh = tt.length > 16 ? tt.slice(0, 15).trim() + '…' : '';
    segs += seg('cal' + (e.source?' imported':'') + (e.s ? '' : ' all'), a, z, (e.s ? [tt, sh, 'Termin'] : [tt + ', ganztägig', tt, sh, 'Ganztägig']).filter(Boolean).join('|'), 'Termin: ' + e.t + ', ' + calTime(e), null, null, e.source?.color);
    iv.push([a, z]);
  }
  let gap = null, gc = 0;
  iv.sort((x, y) => x[0] - y[0]).forEach(v => { if (v[0] - gc > (gap ? gap[1] - gap[0] : 0)) gap = [gc, v[0]]; gc = Math.max(gc, v[1]); });
  if (gap && !s.unplanned) segs += seg('gap', gap[0], gap[1], 'Freie Zeit|frei', 'Freie Zeit: ' + hm(gap[0] + tMin(s.wake)) + ' bis ' + hm(gap[1] + tMin(s.wake)));
  return segs + dayUnits(dy).filter(u => u.a < span).map(u => '<i class="mu' + (u.run ? ' run' : '') + '" style="left:' + pc(u.a) + ';width:' + pc(Math.min(u.z, span) - u.a) + '"></i>').join('');
}
// Zeitstrahl des Tages dk mit Fenstern, Aufgaben, Lerneinheiten, Fähnchen und Beschriftung
function laneDraw(dk) {
  const s = S.set, nm = nowMin(), td = dk === today(), {sd, bd, span, pc} = laneGeo(), nr = Math.min(rel(nm), span), wv = wqPv();
  // oben die Ereignisse des Tages, unten eine gleichmäßige Skala: jede volle Stunde eine Linie und eine Zahl, dazu feine Linien zur halben Stunde
  const labs = s.unplanned ? [] : [[0, s.wake, 'Aufstehen', 'up first', 6], [sd, hm(shutdown()), 'Handy weg', 'up', 4, 'eve'], [bd, s.bed, 'Schlafen', 'up', 5, 'sleep']];
  if (td) labs.push([nr, 'Jetzt ' + hm(nm), '', 'down nowlab', 9]);
  let ticks = '';
  const h0 = (60 - tMin(s.wake) % 60) % 60;
  for (let x = h0 % 30; x < span; x += 30) {
    const full = (x - h0) % 60 === 0;
    ticks += '<i class="tick' + (full ? '' : ' half') + '" style="left:' + pc(x) + '"></i>';
    if (full) labs.push([x, hm(x + tMin(s.wake)), '', 'down hr', 0]);
  }
  g$('track').innerHTML = laneSegs(dk, wv) + (td ? '<span class="past" style="width:' + pc(nr) + '"></span>' : '') + ticks;
  const band = g$('dayin'), tray = g$('tray'), pi = g$('planinfo'), fk = laneKey(document.activeElement);
  band.style.setProperty('--hs', (span / 60).toFixed(3));
  g$('lane').innerHTML = laneHtml(dayPlan(dk, drag && drag.on ? drag.id : null, Object.assign(qPrev(), {wv})), pc, sd, span, dk);
  tray.innerHTML = trayHtml(dk, dayPlan(dk)); tray.hidden = !tray.firstChild;
  if (fk) { const e = document.querySelector(fk); if (e && e !== document.activeElement) e.focus({preventScroll: true}); }
  pi.innerHTML = planInfo(dayPlan(dk), dk); pi.hidden = !pi.firstChild;
  dyLane(dk, pc, span, sd, bd); dyLine(dk);
  band.querySelectorAll('.lab,.now,.nowt').forEach(e => e.remove());
  band.insertAdjacentHTML('beforeend', labs.map(l => '<span class="lab ' + l[3] + '" data-pr="' + l[4] + '"' + (l[5] ? ' data-k="' + l[5] + '"' : '') + ' style="left:' + pc(l[0]) + '"><b>' + esc(l[1]) + '</b>' + (l[2] ? '<i> ' + l[2] + '</i>' : '') + '</span>').join('') + (td ? '<span class="now" style="left:' + pc(nr) + '" title="Jetzt ' + hm(nm) + '"></span><span class="nowt" style="left:' + pc(nr) + '" aria-hidden="true"></span>' : ''));
}
// Taste im Tageskalender wiederfinden, wenn er neu gezeichnet wird
function laneKey(e) {
  if (!(e instanceof Element) || !e.closest('#lane,#tray')) return '';
  const d = e.dataset;
  return e.classList.contains('twin') ? '#lane .twin[data-w="' + d.w + '"]' : d.o ? '#lane [data-o="' + d.o + '"],#tray [data-o="' + d.o + '"]' : d.id ? '#lane button[data-id="' + d.id + '"],#tray [data-id="' + d.id + '"]' : d.c ? '#lane [data-c="' + d.c + '"]' : d.w != null ? '#lane .tfree[data-w="' + d.w + '"]' + (d.e ? '[data-e="' + d.e + '"]' : '') : d.z ? '#lane .tgap[data-z="' + d.z + '"]' : '';
}
// Abstand der ersten Stunde zum Rand der Fläche
const dayPad = () => parseFloat(getComputedStyle(document.getElementById('dayin')).marginLeft) || 0;
// Schmale Bildschirme: Der Tag lässt sich seitlich wischen. Die Jetzt-Linie, an anderen Tagen das erste Arbeitsfenster, steht beim Öffnen
// links im Bild, danach nur wieder, wenn sie aus dem Bild gelaufen ist und du zwei Minuten nicht gewischt hast.
let dsKey = '', dsUser = 0;
function dayScroll() {
  const c = document.getElementById('dayscroll'), n = document.querySelector('#dayin .now'), f = n || [...document.querySelectorAll('#track .seg.work,#runits .tu')].sort((a, b) => a.offsetLeft - b.offsetLeft)[0];
  if (!f || document.getElementById('top').classList.contains('compact') || c.scrollWidth <= c.clientWidth + 4) return;
  const x = f.offsetLeft + dayPad(), key = dkey() + '|' + c.clientWidth, out = n && (x < c.scrollLeft + 8 || x > c.scrollLeft + c.clientWidth * .85);
  if (key !== dsKey || (out && document.getElementById('ov').hidden && Date.now() - dsUser > 120000)) { dsKey = key; c.scrollLeft = Math.max(0, x - (n ? c.clientWidth * .28 : 24)); }
}
// Kästen im Tageskalender: breite zeigen Name und Zeit, schmale stellen den Namen hochkant, ganz schmale zeigen nur die Farbe.
// Der Name bekommt so viele Zeilen, wie neben der Zeit Platz haben; die Zeit steht in der längsten Form da, die passt.
function fitBoxes() {
  const bx = [...document.querySelectorAll('#lane .tb,#lane .tcal')], ws = bx.map(e => e.getBoundingClientRect().width);
  bx.forEach((e, i) => { const w = ws[i], hf = e.classList.contains('half'), c = (n, v) => e.classList.toggle(n, v); c('tiny', w < 19); c('vert', w >= 19 && w < 60 && !hf); c('slim', w >= 19 && w < 36); c('nar', w < 96); c('notd', false); });
  const rg = document.createRange();
  bx.forEach((e, i) => {
    const td = e.querySelector('.td'), tt = e.querySelector('.tt'), vert = e.classList.contains('vert'); if (!td || ws[i] < 19) return;
    let ok = false;
    for (const t of td.dataset.t.split('|')) { td.textContent = t; rg.selectNodeContents(td); const a = rg.getBoundingClientRect(), b = td.getBoundingClientRect(); ok = vert ? a.height <= b.height + .1 : a.width <= b.width + .1; if (ok) break; }
    if (vert) return;
    const cs = getComputedStyle(e), h = e.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), lh = parseFloat(getComputedStyle(tt).lineHeight) || 16;
    let n = Math.floor((h - td.offsetHeight - 2) / lh);
    if (n < 1 || !ok) { e.classList.add('notd'); n = Math.floor(h / lh); }
    tt.style.webkitLineClamp = Math.max(1, n);
  });
  document.querySelectorAll('#lane .tfree').forEach(e => { const w = e.getBoundingClientRect().width; e.classList.toggle('tiny', w < 58); e.classList.toggle('nano', w < 26); });
}
function fitLabels() {
  const din = document.getElementById('dayin'), nowEl = din.querySelector('.now'), nx = nowEl ? nowEl.getBoundingClientRect().left + 1 : -1e9, pad = dayPad(), fl = g$('flag'), fx = fl.offsetWidth ? fl.getBoundingClientRect().left : -1e9;
  document.querySelectorAll('#lane .twin').forEach(e => { const w = e.getBoundingClientRect().width; e.classList.toggle('tiny', w < 84); e.classList.toggle('nar', w < 128); });
  const groups = {}, named = {}, more = [...document.querySelectorAll('#lane .tmore,#lane .twr')].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect()), low = [...document.querySelectorAll('#lane .tmore')].map(e => e.getBoundingClientRect());
  // Namen der Bereiche links oben, neben der Jetzt-Linie und neben dem Zähler für Aufgaben ohne Platz
  const free = ps => cut(cut(ps, nx - 6, nx + 6), fx - 3, fx + 3), cut = (ps, a, z) => ps.flatMap(p => z <= p[0] || a >= p[1] ? [p] : [[p[0], a], [z, p[1]]].filter(v => v[1] - v[0] > 2));
  document.querySelectorAll('#track .sl').forEach(el => {
    const sg = el.parentNode, k = sg.classList[1], sx = el.nextElementSibling; if (k === 'cal' || k === 'gap') { el.textContent = ''; return; }
    const r = sg.getBoundingClientRect(), end = k === 'sleep' ? r.left + parseFloat(getComputedStyle(sg).width) + pad : r.right;
    const parts = more.reduce((ps, q) => cut(ps, q.left - 3, q.right + 3), free([[r.left + 4, end]])).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));
    let p = null;
    for (const t of el.dataset.t.split('|')) { el.textContent = t; const w = el.getBoundingClientRect().width; p = parts.find(q => q[1] - q[0] - 8 >= w); if (p) break; }
    if (!p) el.textContent = '';
    const left = p ? (p[0] + 5 - r.left).toFixed(1) + 'px' : '';
    el.style.left = left;
    // die Uhrzeit darunter darf bis unter die Zeichen rechts oben reichen
    if (sx) { sx.style.left = left; sx.textContent = ''; const q = p && low.reduce((ps, q) => cut(ps, q.left - 3, q.right + 3), free([[r.left + 4, end]])).find(q => p[0] >= q[0] && p[0] < q[1]); if (q) for (const t of sx.dataset.t.split('|')) { sx.textContent = t; if (sx.getBoundingClientRect().width <= q[1] - p[0] - 6) break; sx.textContent = ''; } }
    groups[k] = 1; named[k] = named[k] || !!p;
  });
  fitBoxes();
  const labs = [...document.querySelectorAll('#band .lab')], placed = [];
  labs.forEach(el => { el.style.visibility = ''; el.style.marginLeft = ''; el.classList.remove('kurz'); });
  const br = din.getBoundingClientRect(), b0 = br.left - Math.max(0, pad - 4), b1 = br.right + Math.max(0, pad - 4);
  labs.forEach(el => { const r = el.getBoundingClientRect(); if (!r.width || el.classList.contains('hr')) return; if (r.left < b0) el.style.marginLeft = (b0 - r.left).toFixed(1) + 'px'; else if (r.right > b1) el.style.marginLeft = (b1 - r.right).toFixed(1) + 'px'; });
  if (fl.offsetWidth) { const pn = fl.querySelector('.fpen'); fl.classList.remove('l'); if (pn.getBoundingClientRect().right > b1) fl.classList.add('l'); placed.push({row: 'up', r: pn.getBoundingClientRect()}); }
  // wird es eng, steht nur jede zweite Stunde da, immer im gleichen Abstand
  const hrs = labs.filter(e => e.classList.contains('hr')), hx = hrs.map(e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.width]; }), hst = hrs.length > 1 ? Math.max(1, Math.ceil((Math.max(...hx.map(v => v[1])) + 8) / Math.max(1, hx[1][0] - hx[0][0]))) : 1;
  hrs.forEach((e, i) => { if (i % hst) e.style.visibility = 'hidden'; });
  labs.sort((x, y) => y.dataset.pr - x.dataset.pr).forEach(el => {
    if (el.style.visibility) return;
    const row = el.classList.contains('up') ? 'up' : 'down', hit = r => placed.some(q => q.row === row && r.left < q.r.right + 8 && r.right > q.r.left - 8);
    let r = el.getBoundingClientRect(); if (hit(r) && row === 'up') { el.classList.add('kurz'); r = el.getBoundingClientRect(); }
    if (hit(r)) el.style.visibility = 'hidden'; else placed.push({row, r});
  });
  evFit(); rlFit();
  labs.forEach(el => { if (el.dataset.k && el.style.visibility !== 'hidden') named[el.dataset.k] = true; });
  const lg = document.getElementById('legend');
  if (lg) { let any = false; lg.querySelectorAll('[data-k]').forEach(e => { const show = e.dataset.k in groups && !named[e.dataset.k]; e.hidden = !show; any = any || show; }); lg.hidden = !any; }
}

// „Handy ist weg“ braucht auf schmalen Bildschirmen weniger Platz
function evFit() { const e = g$('ev'); if (!e || e.hidden) return; const w = e.getBoundingClientRect().width; e.classList.toggle('nar', w < 104); e.classList.toggle('tiny', w < 62); }
