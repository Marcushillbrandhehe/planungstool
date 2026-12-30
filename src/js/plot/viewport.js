// Nachtansicht: alle Grundstücke wie in der Nacht zeigen
function nightBtn(cls) { return '<button type="button" class="nightbtn' + (cls ? ' ' + cls : '') + '" data-act="nightview" aria-pressed="' + gsAn() + '" title="Nachtansicht">' + MOONI + '<span>Nachtansicht</span></button>'; }
// --- nach dem Zeichnen: weicher Übergang, Vergrößerung auf dem Handy, Platz für die Karte im Bild
let gsOld = null, gsLk = '';
const gsCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function gsKeep() { const w = document.querySelector('#gsstage .gsw:not(.gsold)'); gsOld = view === 'haus' && ui.hv !== 'nb' && w ? {w, key: w.dataset.key, lk: gsLk} : null; }
function gsAfter() {
  const st = document.getElementById('gsstage'), o = gsOld; gsOld = null;
  if (!st) { ui.gnew = ''; ui.gz = null; return; }
  const w = st.querySelector('.gsw');
  if (!o) ui.gz = null;
  else w.querySelectorAll('.gs-keep').forEach(e => { const n = o.w.querySelector('.' + e.dataset.l); if (n) e.replaceWith(n); });
  if (o && o.key !== w.dataset.key && !gsCalm()) {
    o.w.querySelectorAll('.gspins,.gs-pf').forEach(e => e.remove()); o.w.classList.add('gsold'); o.w.setAttribute('aria-hidden', 'true');
    const ld = o.w.querySelector('.gs-ld'); if (ld) ld.removeAttribute('role');
    // eigene Namen für die Verläufe, sonst färbt sich das alte Bild schon beim Ausblenden um
    o.w.querySelectorAll('[id^="hg-"]').forEach(e => { e.id = 'ho-' + e.id.slice(3); });
    ['fill', 'stroke', 'filter', 'clip-path'].forEach(a => o.w.querySelectorAll('[' + a + '^="url(#hg-"]').forEach(e => e.setAttribute(a, e.getAttribute(a).replace('#hg-', '#ho-'))));
    inAfter(w, o.w); w.parentNode.insertBefore(o.w, w.nextSibling); setTimeout(() => o.w.remove(), 700);
  } else inAfter(w, null);
  fsPlace(); fsStrip(); gsFit(true); ui.gnew = '';
  if (stNow()) { stAfter(w); tonPlan(); return; }
  if (voNow()) { voAfter(); tonPlan(); return; }
  if (inNow()) { ui.inew = null; tonPlan(); return; }
  boSeen(); moSeen(); tonPlan();
  if (ui.arr) st.querySelectorAll('[data-vp]').forEach(g => g.classList.toggle('on', g.dataset.vp === (ui.vp === -2 ? 's' : String(ui.vp))));
  if (ui.arr && st.scrollWidth > st.clientWidth + 1) { st.scrollLeft = ui.vpx == null ? (st.scrollWidth - st.clientWidth) / 2 : ui.vpx; st.onscroll = () => { ui.vpx = st.scrollLeft; }; }
}
// Rahmen der Auswahl im Bild. Am jüngsten Loch steht das Wildschwein, dort gehört es mit hinein
const holeBox = z => { const k = BZ[z], w = holes(S.plot)[0] === z || (ui.bout && ui.bout.z === z && ui.bout.p === z), x = [k.h[0] - 56, k.h[0] + 56].concat(w ? [k.b[0] - 36, k.b[0] + 36] : []); return [Math.min(...x), w ? 390 : 408, Math.max(...x), 457]; };
const gsBoxOf = sel => (sel.hole ? holeBox(sel.hole) : sel.hill ? hillBox(sel.hill) : hsBox(sel.it ? sel.id : sel.part === 'stil' ? 'stil' : HST[sel.part].need));
// Auf schmalen Bildschirmen fährt das Bild an das gewählte Teil heran und bleibt am Loch, solange es zugeschüttet wird
// Maßstab des Bildes in einem Feld von W mal H, wie --u im Stylesheet
const gsU = (W, H) => { const w = document.querySelector('#gsstage .gsw:not(.gsold)'); return Math.min(W / GSV.w, (H - (w && parseFloat(getComputedStyle(w).getPropertyValue('--gsk')) || 0)) / GSV.h); };
function gsZoom(anim) {
  const st = document.getElementById('gsstage'), w = st && st.querySelector('.gsw:not(.gsold)'); if (!w) return;
  const sel = gsSel(), zu = !sel && ui.bout && !gsCalm() && performance.now() - ui.bout.t < BOUT ? ui.bout.z : '', zm = !sel && !zu && ui.mout && !gsCalm() && performance.now() - ui.mout.t < MOUT ? ui.mout.z : '', b0 = zu ? holeBox(zu) : zm ? hillBox(zm) : sel ? gsBoxOf(sel) : null, pan = fsPan(), b = ui.fs ? null : b0, W = st.clientWidth, H = st.clientHeight, u = gsU(W, H); let z = {s: 1, x: 0, y: 0};
  if (pan && b0) fsPlace((b0[0] + b0[2]) / 2);
  if (b && W < 700) {
    const tools = st.querySelector('.gsctl'), top = tools ? tools.offsetTop + tools.offsetHeight + 4 : 0, room = Math.max(H * 0.62, H - top);
    const bw = (b[2] - b[0]) * u, bh = (b[3] - b[1]) * u, s = Math.max(1, Math.min(1.9, W * 0.72 / bw, room * 0.84 / bh)), cx = W / 2 + ((b[0] + b[2]) / 2 - 400) * u, cy = H - (460 - (b[1] + b[3]) / 2) * u;
    z = {s, x: Math.max(W - W * s, Math.min(0, W / 2 - cx * s)), y: Math.max(H - H * s, Math.min(0, H - room / 2 - cy * s))};
  }
  const css = v => 'translate(' + v.x.toFixed(1) + 'px,' + v.y.toFixed(1) + 'px) scale(' + v.s.toFixed(3) + ')', p = ui.gz || {s: 1, x: 0, y: 0};
  const pins=w.querySelector('.gspins');
  if (anim && !gsCalm() && !w.style.transform && (p.s !== z.s || p.x !== z.x || p.y !== z.y)) { w.style.transition = 'none'; w.style.transform = css(p); pins?.style.setProperty('--zs', p.s); void w.offsetWidth; w.style.transition = ''; }
  w.style.transform = z.s === 1 ? '' : css(z); pins?.style.setProperty('--zs', z.s); w.classList.toggle('zoomed', z.s > 1); ui.gz = z;
}
function gsFit(anim) {
  if (stNow()) { stFit(); return; }
  if (voNow()) { voFit(); return; }
  if (inNow()) { inFit(); return; }
  const st = document.getElementById('gsstage'), b = document.getElementById('gsbuy'); if (!st) return;
  gsZoom(anim);
  if (!b) return;
  b.style.left = b.style.top = '';
  const sel = gsSel(); if (!sel || getComputedStyle(b).position !== 'absolute') return;
  // Karte neben das Teil setzen, ohne es zu verdecken
  const W = st.clientWidth, H = st.clientHeight, u = gsU(W, H), X = v => W / 2 + (v - 400) * u, Y = v => H - (460 - v) * u, g = gsBoxOf(sel), w = b.offsetWidth, h = b.offsetHeight, m = 12, E = fsRand().map(v => v + m), bl = ui.fs && document.querySelector('#gscard .bals');
  const r = [X(g[0]), Y(g[1]), X(g[2]), Y(g[3])], cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2, ov = (l, t, q) => Math.max(0, Math.min(l + w, q[2]) - Math.max(l, q[0])) * Math.max(0, Math.min(t + h, q[3]) - Math.max(t, q[1]));
  const ctl = st.querySelector('.gsctl'), crs = ctl ? [...ctl.children].map(e => [ctl.offsetLeft + e.offsetLeft, ctl.offsetTop + e.offsetTop, ctl.offsetLeft + e.offsetLeft + e.offsetWidth, ctl.offsetTop + e.offsetTop + e.offsetHeight]) : [], hs = [X(150), Y(110), X(645), Y(330)], bz = sel.hole ? BZ[holes(S.plot)[0]] : null, br = bz ? [X(bz.b[0] - 36), Y(388), X(bz.b[0] + 36), Y(454)] : null, pins = [...st.querySelectorAll('.gsw:not(.gsold) .gspin:not(.indoor)' + (ui.fs ? '.fix' : ''))].map(e => { const p = ['--x', '--y'].map(v => +e.style.getPropertyValue(v)); return [X(p[0]) - 20, Y(p[1]) - 20, X(p[0]) + 20, Y(p[1]) + 20]; });
  if (bl) crs.push([W - E[1] - bl.offsetWidth, 50, W, 58 + bl.offsetHeight]);
  const big = !!sel.it && sel.it.g === 'ausbau', more = big ? gsGhost(sel).filter(id => id !== sel.id && GBOX[id]).map(id => { const q = GBOX[id]; return [X(q[0]), Y(q[1]), X(q[2]), Y(q[3])]; }) : [];
  let best = null; const near = sel.it && ['walls', 'win', 'door', 'roof', 'solar', 'chim', 'lights', 'boxes', 'dormer'].includes(sel.id) ? 0.9 : 0.35;
  for (const px of [r[2] + 14, r[0] - w - 14, r[2] + 2, r[0] - w - 2, cx - w / 2, r[2] + 60, r[0] - w - 60, ...Array(Math.max(0, Math.ceil((W - w) / 24))).keys()].map((v, i) => (i < 7 ? v : E[0] + v * 24))) for (let t = E[2]; t <= H - h - E[3]; t += 16) {
    const l = Math.max(E[0], Math.min(W - w - E[1], px)), gap = Math.hypot(Math.max(0, l - r[2], r[0] - l - w), Math.max(0, t - r[3], r[1] - t - h)), d = Math.hypot(l + w / 2 - cx, t + h / 2 - cy);
    const sc = ov(l, t, r) * (big ? 12 : 6) + crs.reduce((a, q) => a + ov(l, t, q) * 9, 0) + ov(l, t, hs) * near + (br ? ov(l, t, br) * 14 : 0) + more.reduce((a, q) => a + ov(l, t, q) * 3, 0) + pins.reduce((a, q) => a + ov(l, t, q) * (big ? 6 : 14), 0) + Math.abs(gap - 14) * 45 + d * 12;
    if (!best || sc < best.sc) best = {sc, l, t};
  }
  if (!best) best = {l: E[0], t: E[2]};
  b.style.left = Math.round(best.l) + 'px'; b.style.top = Math.round(best.t) + 'px';
}
// from: 'pin' Plus im Bild, 'box' Knopf in der Karte, 'key' Kachel per Tastatur, 'tile' Kachel per Maus oder Finger
// Eine Auswahl ohne Bauvorschau verändert nur Karte, Shop und Kamera.
// Tiere und Effekte behalten ihre laufenden Animationen und DOM-Knoten.
function gsSelection(prev,tab){
  const card=g$('gscard'),stage=g$('gsstage'),w=stage?.querySelector('.gsw:not(.gsold)');
  const next=gsSel(),unchanged=o=>!o||o.it&&owns(o.id);
  if(!w||!card||tab!==gsTab()||tab==='stil'||ui.in||ui.arr||ui.vo||stNow()||TUT.el||
     !unchanged(prev)||!unchanged(next)||voVornJa(prev)!==voVornJa(next)||
     w.dataset.k!==gsK()||w.dataset.se!==gsSea()||ui.gnew||ui.bout||ui.mout)return render();
  const box=gsBuyBox();
  g$('gsbuy')?.remove();
  if(box)stage.insertAdjacentHTML('afterend',box);
  for(const b of card.querySelectorAll('.gstile[data-act=gssel]')){
    const pressed=String(ui.gs===b.dataset.it);
    if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
  }
  if(ui.fs){
    const show=!next&&!!ui.fso;
    fsSo(show);
    card.classList.toggle('so',show);
    card.classList.toggle('wa',!!next);
    card.querySelector('.fsauf')?.setAttribute('aria-expanded',String(show));
    if(show)fsStrip();
  }
  gsFit(true);
}
function gsPick(id, from) {
  const prev=gsSel(),tab=gsTab();
  ui.gs = ui.gs === id && (from === 'tile' || from === 'key') ? '' : id;
  const it = ITEM[id]; if (it && ui.gs) { const g = it.night ? 'nacht' : it.g; if (g !== gsTab()) gsSetTab(g); }
  gsSelection(prev,tab);
  const el = ui.gs && from !== 'tile' ? document.querySelector('#gsbuy .gsgo:not(:disabled)') || document.getElementById('gsbuy') : document.querySelector('.gstiles [data-it="' + id + '"],.sws [data-it="' + id + '"]');
  if (el) el.focus({preventScroll: true});
  gsSee();
}
function gsSetTab(t) { if (t !== ui.gt) ui.ntDay = false; ui.gt = t; }
// Karte und gewähltes Teil in den sichtbaren Bereich holen, wenn sie unter der Leiste oben oder unter dem Rand liegen
function gsSee() {
  const b = document.getElementById('gsbuy'), st = document.getElementById('gsstage'), sel = gsSel(); if (ui.fs || !b || !st || !sel || getComputedStyle(b).position !== 'absolute') return;
  // die kleine Leiste unter den Reitern erscheint erst einen Moment nach dem Scrollen, ihr Platz zählt schon vorher
  const top = Math.max(0, navEnd()) + 10, low = innerHeight - 10 - navLow();
  const r = b.getBoundingClientRect(), s = st.getBoundingClientRect(), u = gsU(s.width, s.height), g = gsBoxOf(sel), y = v => Math.max(s.top, Math.min(s.bottom, s.bottom - (460 - v) * u));
  let a = Math.min(r.top, y(g[1])), z = Math.max(r.bottom, y(g[3]));
  if (z - a > low - top) { a = r.top; z = r.bottom; }
  const d = a < top ? a - top : z > low ? Math.min(z - low, a - top) : 0;
  if (Math.abs(d) > 1) window.scrollBy({top: d, behavior: rm()});
}
function gsOff() {
  const id = ui.gs; if (!id) return; const prev=gsSel(),tab=gsTab(); ui.gs = ''; gsSelection(prev,tab);
  const el = document.querySelector('.gstiles [data-it="' + id + '"],.sws [data-it="' + id + '"],.gspin.fix[data-it="' + id + '"]'); if (el) el.focus({preventScroll: true});
}
