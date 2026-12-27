// Nachthimmel für alle Karten, sobald irgendwo ein Feuerwerk läuft und es sonst nicht Nacht ist
function fwShare() { const s = document.querySelector('#v-haus .gsshare'); if (s && gsK() !== 'night' && !g$('nbn-air')) s.insertAdjacentHTML('afterend', gsShareK('night', 'nbn-')); }
function fwSwap(id, cls) {
  const i = S.nbs.findIndex(n => n.id === id), el = [...document.querySelectorAll('.nbcard')].find(e => e.dataset.nbid === id); if (i < 0 || !el) return;
  const nb = S.nbs[i], w = document.createElement('div'), foc = el.contains(document.activeElement); if (fwNb(nb)) fwShare();
  w.innerHTML = nbPic(nb, i); const n = w.firstElementChild; if (cls) n.classList.add(cls); el.querySelector('.scene').replaceWith(n);
  const g = el.querySelector('.nbgz'); if (g) { w.innerHTML = nbGoalHtml(nb); if (w.firstElementChild) g.replaceWith(w.firstElementChild); }
  if (foc) { const f = el.querySelector('[data-act=fwend],[data-act=fwplay]'); if (f) f.focus({preventScroll: true}); }
}
function fwEnd(id) {
  const e = FW.get(id); if (!e) return; FW.delete(id);
  if (id === 'me') {
    const d = S.days[e.k], foc = document.activeElement && document.activeElement.dataset.act === 'fwend'; if (d) d.fw = FWS; save();
    if (view === 'haus') { render(); if (foc) { const f = document.querySelector('.gsfwb'); if (f) f.focus({preventScroll: true}); } }
    return;
  }
  S.fwn[id] = e.k; save(); if (stNow()) render(); fwSwap(id, 'fwin'); vzTab(); fwDue();
}
function fwPlay(id) {
  if (id === 'me') { const k = gzDay(); if (!k) return; FW.set('me', fwNew(k, FWS)); ui.gs = ''; render(); const st = g$('gsstage'); if (st) st.scrollIntoView({block: 'center', behavior: rm()}); const f = document.querySelector('.fwbar button'); if (f) f.focus({preventScroll: true}); return; }
  const nb = S.nbs.find(n => n.id === id), g = nb && nbGz(nb); if (!g) return;
  FW.set(id, fwNew(g[0], FWS)); if (stNow()) { render(); const st = g$('gsstage'); if (st) st.scrollIntoView({block: 'center', behavior: rm()}); return; } fwSwap(id); fwKick(); const el = [...document.querySelectorAll('.nbcard')].find(e => e.dataset.nbid === id); if (el) el.querySelector('.scene').scrollIntoView({block: 'nearest', behavior: rm()});
}
// verlässt man das Bild mittendrin, geht es beim nächsten Mal dort weiter
function fwLeave() { const e = FW.get('me'); if (!e || fwMe()) return; FW.delete('me'); const d = S.days[e.k]; if (d) { d.fw = Math.max(d.fw || 0, Math.min(FWS, Math.floor(FWS - e.left))); save(); } }
let fwRaf = 0, fwT = 0;
function fwLoop(ts) {
  fwRaf = 0; const cs = [...document.querySelectorAll('canvas.fwc')].filter(c => !c.closest('.gsold')), el = Math.max(0, (ts - fwT) / 1000), calm = gsCalm(); fwT = ts; let go = false, end = null;
  for (const c of cs) {
    const e = FW.get(c.dataset.f); if (!e || e.left <= 0) continue; go = true;
    // die Minute läuft nur, solange das Bild zu sehen ist
    if (!(ts - (c._t || -1e4) < 220)) { const r = c.getBoundingClientRect(), v = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0), h = Math.min(r.right, innerWidth) - Math.max(r.left, 0); c._t = ts; c._v = r.height > 0 && v > Math.min(r.height, innerHeight) * 0.35 && h > 40; }
    if (!c._v) continue;
    e.left -= Math.min(1, el);
    if (e.left <= 0) { end = c.dataset.f; continue; }
    if (calm) { if (!c._s) { c._s = 1; fwStill(e, c); } continue; }
    const dt = Math.min(0.25, el), n = Math.max(1, Math.ceil(dt / 0.034)); for (let i = 0; i < n; i++) fwStep(e, dt / n);
    fwDraw(e, c, dt);
  }
  if (end) fwEnd(end);
  if (go) fwKick();
}
function fwKick() { if (fwRaf || !document.querySelector('canvas.fwc')) return; const n = performance.now(); if (n - fwT > 400) fwT = n; fwRaf = requestAnimationFrame(fwLoop); }
// Punkt am Umschalter „Freunde“, solange dort ein Feuerwerk wartet
function fwDue() { const b = document.querySelector('.hvswitch [data-t=nb]'); if (b) b.classList.toggle('due', ui.hv !== 'nb' && S.nbs.some(nbWait)); }
function goNb(id) {
  view = 'haus'; ui.hv = 'nb'; S.tab = view; save(); render(); window.scrollTo(0, 0);
  const el = [...document.querySelectorAll('.nbcard')].find(e => e.dataset.nbid === id); if (el) el.scrollIntoView({block: 'center', behavior: rm()});
}
const fwGo = () => goHaus();
// andere Angaben im Code: Der alte Code wird ausgeblendet
function nbOff() { save(); if (ui.nbCode) { ui.nbCode = ''; const w = g$('nb-outw'); if (w) w.remove(); } }
// Ein Freund hat gerade sein Ziel geschafft: einmal Bescheid geben, aber nicht mitten in einer Lerneinheit
function fwNews(a, b) {
  const g = nbGz(b), o = a && a.id === b.id ? nbGz(a) : null; if (!g || g[0] !== today() || (o && o[0] === g[0]) || !nbWait(b) || S.timer || (view === 'haus' && ui.hv === 'nb')) return;
  toast(b.n + ' hat das Tagesziel geschafft. Über dem Haus steigt ein Feuerwerk auf.', 'Ansehen', () => goNb(b.id));
}
