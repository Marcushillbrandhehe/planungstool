// Wert zum Element unter dem Zeiger, nach dem Antippen oder per Pfeiltaste, für alle Diagramme im Rückblick
function chShow(plot, i) {
  const tip = plot.querySelector('.vtip'), cs = plot.querySelectorAll('.chi'), c = cs[i], d = (TIPS[plot.dataset.ch] || [])[i];
  if (!tip || !c || !d) return;
  cs.forEach(e => e.classList.toggle('act', e === c));
  tip.replaceChildren(...d.map((x, j) => { const e = document.createElement(j === 1 ? 'b' : 'span'); e.textContent = x; return e; }));
  tip.hidden = false;
  const pr = plot.getBoundingClientRect(), cr = c.getBoundingClientRect(), top = c.children.length ? Math.min(...[...c.children].map(e => e.getBoundingClientRect().top)) : cr.top;
  const w = tip.offsetWidth, h = tip.offsetHeight;
  tip.style.left = Math.max(-6, Math.min(pr.width - w + 6, cr.left + cr.width / 2 - pr.left - w / 2)) + 'px';
  tip.style.top = (top - pr.top - h - 10) + 'px';
  plot.dataset.act = String(i);
}
function chHide(plot) {
  const tip = plot.querySelector('.vtip');
  if (tip) tip.hidden = true;
  plot.querySelectorAll('.chi.act').forEach(e => e.classList.remove('act'));
  delete plot.dataset.act;
}
// Wann du lernst: Minuten jeder Einheit ab ihrer Startzeit auf die Stunden verteilt, Spalten Montag bis Sonntag
const WDL = [1, 2, 3, 4, 5, 6, 0];
const HMC = ['#eff1f5', '#f0a12e', '#d97f12', '#b25f0a', '#7a3d06'];
function hmBox(us) {
  const g = {}, dd = {}, wk = tMin(S.set.wake) || 0, wh = Math.floor(wk / 60), ho = h => (h - wh + 24) % 24;
  let tot = 0, nU = 0, lo = 24, hi = -1;
  for (const u of us) {
    const st = tMin(u.s); if (st == null || !(u.min > 0)) continue;
    const wd = pYmd(u.d).getDay(); let m = st, left = Math.min(u.min, 720); nU++;
    while (left > 0) { const h = Math.floor(m / 60) % 24, take = Math.min(left, 60 - m % 60), key = wd + '|' + h; g[key] = (g[key] || 0) + take; (dd[key] = dd[key] || new Set()).add(u.d); lo = Math.min(lo, ho(h)); hi = Math.max(hi, ho(h)); left -= take; m += take; tot += take; }
  }
  if (!tot) return '';
  for (const w of S.set.wins) { const a = tMin(w.s), z = tMin(w.e); if (a == null || z == null) continue; lo = Math.min(lo, ho(Math.floor(a / 60))); hi = Math.max(hi, ho((Math.ceil(z / 60) + 23) % 24)); }
  const rows = []; for (let o = lo; o <= hi; o++) rows.push((wh + o) % 24);
  const mx = Math.max(...Object.values(g)), lvl = v => (v ? Math.min(4, Math.max(1, Math.ceil(v / mx * 4))) : 0);
  let pk = null; const tips = [];
  rows.forEach(h => WDL.forEach(wd => { const v = g[wd + '|' + h] || 0, n = dd[wd + '|' + h] ? dd[wd + '|' + h].size : 0; if (v && (!pk || v > pk.v)) pk = {v, wd, h, i: tips.length}; tips.push([DAYS[wd] + ', ' + h + ' bis ' + (h + 1) + ' Uhr', v ? dur(v) : 'keine Lernzeit', v ? 'an ' + n + (n === 1 ? ' Tag' : ' Tagen') : ''].filter(Boolean)); }));
  TIPS.hm = tips;
  const lead = 'Am meisten lernst du ' + WDADV[pk.wd] + ' zwischen ' + pk.h + ' und ' + (pk.h + 1) + ' Uhr.';
  const cells = rows.map((h, r) => '<span class="hmy">' + h + '<i> Uhr</i></span>' + WDL.map((wd, c) => '<i class="hmc chi h' + lvl(g[wd + '|' + h] || 0) + '" data-i="' + (r * 7 + c) + '" style="--r:' + r + ';--c:' + c + '"></i>').join('')).join('');
  const tb = rows.map(h => '<tr><td>' + h + ' bis ' + (h + 1) + ' Uhr</td>' + WDL.map(wd => '<td class="num">' + (g[wd + '|' + h] ? dur(g[wd + '|' + h]) : '') + '</td>').join('') + '</tr>').join('');
  return '<section class="chartbox hmbox"><h3 id="hm-h">Wann du lernst</h3><p class="lzsum">' + esc(lead) + '</p><div class="hmwrap">' +
    '<div class="hmplot chplot" data-ch="hm" data-cols="7" data-start="' + pk.i + '" tabindex="0" role="group" aria-labelledby="hm-h" aria-describedby="hm-kb"><span class="hmh hmc0">Uhr</span>' + WDL.map(w => '<span class="hmh">' + WD[w] + '</span>').join('') + cells + '<div class="vtip" role="status" hidden></div></div>' +
    '<div class="hmlg" aria-hidden="true"><i style="background:' + HMC[0] + '"></i><span>keine</span><span class="sp"></span><span>weniger</span>' + HMC.slice(1).map(c => '<i style="background:' + c + '"></i>').join('') + '<span>mehr</span></div></div>' +
    '<p class="mute small">Aus ' + nU + ' Einheit' + (nU === 1 ? '' : 'en') + ' mit Startzeit, zusammengezählt pro Wochentag und Stunde.</p><p id="hm-kb" class="vh">Mit den Pfeiltasten gehst du durch Wochentage und Stunden.</p>' +
    '<details class="tv"><summary class="disc">Als Tabelle</summary><div class="tbl"><table><thead><tr><th>Uhrzeit</th>' + WDL.map(w => '<th class="num">' + WD[w] + '</th>').join('') + '</tr></thead><tbody>' + tb + '</tbody></table></div></details></section>';
}
// Lernzeit nach Projekt: nur unter „Alle Aufgaben“ und ab zwei Projekten, höchstens sechs Zeilen
function pjBox(us) {
  const tp = {}; S.tasks.forEach(x => { tp[x.id] = projOf(x); });
  const m = new Map(); let tot = 0;
  for (const u of us) { if (!(u.min > 0)) continue; const p = tp[u.id] || '', e = m.get(p) || {p, min: 0, n: 0}; e.min += u.min; e.n++; m.set(p, e); tot += u.min; }
  let list = [...m.values()].sort((a, b) => b.min - a.min);
  if (list.length < 2) return '';
  if (list.length > 6) { const rest = list.slice(5); list = list.slice(0, 5).concat([{p: null, k: rest.length, min: rest.reduce((a, e) => a + e.min, 0), n: rest.reduce((a, e) => a + e.n, 0)}]); }
  const mx = list[0].min, pct = v => Math.round(v / tot * 100) + '\u00a0', nm = e => (e.p == null ? e.k + ' weitere Projekte' : e.p || 'Ohne Projekt');
  TIPS.pj = list.map(e => [nm(e), dur(e.min), (e.n === 1 ? '1 Einheit' : e.n + ' Einheiten') + ', ' + pct(e.min) + '% deiner Lernzeit']);
  const top = list[0], lead = top.p ? 'Am meisten Lernzeit ging in „' + top.p + '“: ' + pct(top.min) + '%.' : 'Am meisten Lernzeit hatten Aufgaben ohne Projekt: ' + pct(top.min) + '%.';
  return '<section class="chartbox pjbox"><h3 id="pj-h">Lernzeit nach Projekt</h3><p class="lzsum">' + esc(lead) + '</p>' +
    '<div class="pjlist chplot" data-ch="pj" data-cols="1" data-start="0" tabindex="0" role="group" aria-labelledby="pj-h">' +
    list.map((e, i) => '<div class="pjr chi" data-i="' + i + '"><span class="pjn"><i class="pdot" style="background:' + (e.p ? pcol(e.p) : 'var(--field)') + '"></i><span>' + esc(nm(e)) + '</span></span><span class="pjv"><b>' + hrs(e.min) + '</b> ' + pct(e.min) + '%</span><span class="pjb"><i style="width:' + Math.max(1, e.min / mx * 100).toFixed(1) + '%;--i:' + i + '"></i></span></div>').join('') +
    '<div class="vtip" role="status" hidden></div></div>' +
    '<details class="tv"><summary class="disc">Als Tabelle</summary><div class="tbl"><table><thead><tr><th>Projekt</th><th class="num">Lernzeit</th><th class="num">Anteil</th><th class="num">Einheiten</th></tr></thead><tbody>' +
    list.map(e => '<tr><td>' + esc(nm(e)) + '</td><td class="num">' + dur(e.min) + '</td><td class="num">' + pct(e.min) + '%</td><td class="num">' + e.n + '</td></tr>').join('') + '</tbody></table></div></details></section>';
}

