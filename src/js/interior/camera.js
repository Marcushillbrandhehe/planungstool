// Kamera im Zimmer: Leeren Boden, Wände oder die blassen Nachbarzimmer ziehen verschiebt das Bild, zwei Finger vergrößern es.
// ui.inx ist der Punkt des Bildes in der Mitte der Bühne (null: Ausgangslage), ui.izk die Vergrößerung. Beides wird nicht gespeichert.
const INLU = 1.9, INKX = 3; // Vergrößerung der Lupe, größte mit zwei Fingern. Die kleinste zeigt das ganze Stockwerk (inKHaus)
const INPT = new Map(); // Finger auf dem Bild
let inKt = [0, 0], inPzg = null, inRo = 0, inFok = ''; // Verschiebung in Bildpunkten, Geste mit zwei Fingern, Schwung, zuletzt gezeigte Auswahl
const inK = () => (ui.iz ? ui.izk || INLU : 1);
// Maße des Bildes in der Bühne: u Bildpunkte je Einheit, X Y Lage eines Punkts, W0 H0 Bühne, W H Bild
function inVw(k = inK()) {
  const p = document.getElementById('gspan'); if (!p || !p.firstElementChild) return null; const W0 = p.clientWidth, H0 = p.clientHeight, W = W0 * k, H = H0 * k, u = Math.min(W / INS.w, H / INS.h);
  return {p, u, W, H, W0, H0, X: v => W / 2 + (v - 400) * u + inKt[0], Y: v => H - (460 - v) * u + inKt[1]};
}
// Wie weit die Kamera darf: die Ausgangslage und dazu die Nachbarzimmer mit etwas Rand. own: nur das eigene Zimmer
function inGrenz(V, own) {
  const u1 = Math.min(V.W0 / INS.w, V.H0 / INS.h); let a = 400 - V.W0 / 2 / u1, z = 400 + V.W0 / 2 / u1, t = 460 - V.H0 / u1, b = 460;
  if (!own) { const R = inHausR(inNow()); if (V.W < V.W0) { [a, t, z, b] = R; t -= Math.min(64, V.H0 * 0.14) / V.u; } else { a = Math.min(a, R[0]); t = Math.min(t, R[1]); z = Math.max(z, R[2]); b = Math.max(b, R[3]); } }
  return {x: [V.W0 - V.W / 2 - (z - 400) * V.u, (400 - a) * V.u - V.W / 2], y: [V.H0 - V.H + (460 - b) * V.u, (460 - t) * V.u - V.H]};
}
const inZw = (v, g) => (g[0] > g[1] ? (g[0] + g[1]) / 2 : Math.max(g[0], Math.min(g[1], v))); // was kleiner ist als die Bühne, steht in der Mitte
// Rahmen des ganzen Stockwerks im Bild: links, oben, rechts, unten
function inHausR(r) { const [x0, x1, y0, y1] = inHaus(r), h = inRauf(r).reduce((m, n) => Math.max(m, inHh(n)), 0), m = 40; return [iX(x0, y1) - m, iY(x0, y0, h) - m, iX(x1, y0) + m, iY(x1, y1, -INWD) + m]; }
// Vergrößerung, bei der das ganze Stockwerk in die Bühne passt.
function inKHaus() { const p = document.getElementById('gspan'), R = inHausR(inNow()); if (!p || !p.clientWidth) return 0.5; const u = Math.min(p.clientWidth / INS.w, p.clientHeight / INS.h); return Math.max(0.25, Math.min(0.95, p.clientWidth / (R[2] - R[0]) / u, (p.clientHeight - 64) / (R[3] - R[1]) / u)); } // oben liegt die Zimmerwahl
const inWeit = () => !!ui.iz && inK() < 0.98;
function inStell() { const m = document.querySelector('.inn:not(.stc) .gsroom'); if (!m) return; m.style.setProperty('--ik', inK()); m.style.transform = inKt[0] || inKt[1] ? 'translate(' + inKt[0].toFixed(1) + 'px,' + inKt[1].toFixed(1) + 'px)' : ''; }
// Bild an eine Stelle schieben, soweit es geht, und sich die Mitte merken
function inSchieb(x, y, own) {
  const V = inVw(); if (!V || !inNow()) return false; const G = inGrenz(V, own), was = inKt; inKt = [inZw(x, G.x), inZw(y, G.y)];
  ui.inx = [400 + (V.W0 / 2 - inKt[0] - V.W / 2) / V.u, 460 - (V.H - V.H0 / 2 + inKt[1]) / V.u]; inStell(); return was[0] !== inKt[0] || was[1] !== inKt[1];
}
// Weich von der vorigen Stelle hierher
function inWeich(von) {
  const m = document.querySelector('.inn:not(.stc) .gsroom'); if (!m || !m.animate || gsCalm() || Math.hypot(von[0] - inKt[0], von[1] - inKt[1]) < 2) return;
  const f = a => 'translate(' + a[0].toFixed(1) + 'px,' + a[1].toFixed(1) + 'px)'; m.animate([{transform: f(von)}, {transform: f(inKt)}], {duration: 320, easing: 'cubic-bezier(.3,.75,.25,1)'});
}
// Nach jedem Zeichnen: Kamera wieder einrichten. Eine neue Auswahl, die außerhalb liegt, holt sie ins Bild
function inPanTo() {
  const ch = document.querySelector('.inrl [aria-pressed=true]'); if (ch) { const l = ch.parentNode; if (ch.offsetLeft < l.scrollLeft || ch.offsetLeft + ch.offsetWidth > l.scrollLeft + l.clientWidth) l.scrollLeft = ch.offsetLeft - (l.clientWidth - ch.offsetWidth) / 2; }
  const V = inVw(); if (!V) return; const was = inKt, neu = !ui.inx;
  if (neu && inWeit()) inSchieb(0, 0); else if (neu) { inKt = [(V.W0 - V.W) / 2, (V.H0 - V.H) * 0.6]; inStell(); } else inSchieb(V.W0 / 2 - V.W / 2 - (ui.inx[0] - 400) * V.u, V.H0 / 2 - V.H + (460 - ui.inx[1]) * V.u);
  const o = inFocus(), key = o ? [inNow().id, o.i, o.it.id, o.X, o.Y, o.z, o.p, o.r].join() : ''; if (key !== inFok) {
    inFok = key; const b = o && inBox(o), f = (a, z, len) => (z - a > len ? (a + z - len) / 2 : a < 0 ? a : z > len ? z - len : 0);
    if (b) { const dx = f(V.X(b[0]) - 24, V.X(b[2]) + 24, V.W0), dy = f(V.Y(b[1]) - 20, V.Y(b[3]) + 20, V.H0); if (Math.abs(dx) > 1 || Math.abs(dy) > 1) inSchieb(inKt[0] - dx, inKt[1] - dy, true); }
  }
  if (!inPzg && !(ind && ind.pan)) inWeich(was);
}
function inZoomZeig() { const c = g$('gscard'), b = c?.querySelector('[data-act=inzoom]'), h = c?.querySelector('[data-act=inplan]'); if (!b) return; c.classList.toggle('iz', !!ui.iz); if (b.getAttribute('aria-pressed') !== String(!!ui.iz && !inWeit())) b.outerHTML = inZoomBtn(); if (h && h.getAttribute('aria-pressed') !== String(inWeit())) h.outerHTML = inPlanBtn(); }
function inZoom() {
  if (!inNow() || !g$('gspan')) return;
  cancelAnimationFrame(inRo); ui.iz = !ui.iz || inWeit(); ui.izk = null; ui.inx = null; inFok = '';
  inZoomZeig(); inFit(); inFoc('[data-act=inzoom]');
}
// Das ganze Stockwerk zeigen und wieder zurück ins Zimmer. Dort führt ein Tipp auf ein blasses Zimmer hinein
function inPlan() {
  if (!inNow() || !g$('gspan')) return;
  cancelAnimationFrame(inRo); const an = !inWeit(); ui.iz = an; ui.izk = an ? inKHaus() : null; ui.inx = null; inFok = '';
  inZoomZeig(); inFit(); inFoc('[data-act=inplan]');
}
function inPlanZu(cx, cy) { // Zimmer an einer Stelle des Bildschirms
  const s = document.querySelector('#gsstage .gsw.inw:not(.gsold) .in-ob'), m = s && s.getScreenCTM(); if (!m || !inWeit()) return null; const p = new DOMPoint(cx, cy).matrixTransform(m.inverse()), [X, Y] = iFl(p.x, p.y), r = inNow();
  return inNbNah(r).find(n => { const [a, b] = inNbAt(r, n); return X > a - INWD && X < a + inMas(n)[0] && Y > b - INWD && Y < b + inMas(n)[1]; }) || null;
}
// Bewegung des Zeigers im gedrehten Vollbild am Handy
const inRd = (x, y) => (inRotd() ? [y, -x] : [x, y]);
function inZieh(d) { // das Bild folgt dem Zeiger
  const [x, y] = inRd(d.cx - d.sx, d.cy - d.sy), n = performance.now(); inSchieb(d.kx + x, d.ky + y);
  d.h.push([n, inKt[0], inKt[1]]); while (d.h.length > 2 && n - d.h[0][0] > 90) d.h.shift();
}
function inSchwung(d) { // und gleitet nach dem Loslassen aus
  const a = d.h[0], b = d.h[d.h.length - 1], n0 = performance.now(), aus = () => { if (inNow()) inFit(); }; if (!a || b[0] - a[0] < 8 || n0 - b[0] > 70 || gsCalm()) return aus();
  let vx = (b[1] - a[1]) / (b[0] - a[0]), vy = (b[2] - a[2]) / (b[0] - a[0]), t = n0; if (Math.hypot(vx, vy) < 0.12) return aus(); const p = document.getElementById('gspan');
  const f = n => { const q = Math.max(0, Math.min(50, n - t)), g = Math.pow(0.994, q); t = n; if (!p.isConnected || ind || inPzg || !inNow()) return; const go = inSchieb(inKt[0] + vx * q, inKt[1] + vy * q); vx *= g; vy *= g; if ((go || !q) && Math.hypot(vx, vy) > 0.02) inRo = requestAnimationFrame(f); else aus(); };
  inRo = requestAnimationFrame(f);
}
// --- Zwei Finger. true: Die Geste gehört hierher, das Ziehen lässt sie in Ruhe
function inPzP() { const w = document.getElementById('gspan').getBoundingClientRect(), rot = inRotd(), [a, b] = [...INPT.values()].slice(0, 2).map(q => (rot ? [q[1] - w.top, w.right - q[0]] : [q[0] - w.left, q[1] - w.top])); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(30, Math.hypot(a[0] - b[0], a[1] - b[1]))]; }
function inPz(e) {
  if (e.pointerType !== 'touch') return false; const id = e.pointerId;
  if (e.type === 'pointerdown') {
    if (e.isPrimary) { INPT.clear(); inPzAus(); } if (!inNow() || !(e.target instanceof Element) || !e.target.closest('#gspan') || !document.getElementById('ov').hidden) return false;
    INPT.set(id, [e.clientX, e.clientY]); if (INPT.size < 2) return false;
    if (INPT.size === 2 && !(ind && ind.on && !ind.pan)) { inStop(); cancelAnimationFrame(inRo); inPzg = {f: inPzP(), k0: inK(), k: inK(), min: Math.min(1, inKHaus()), t: inKt}; } return true; // wer gerade ein Möbelstück zieht, zieht weiter
  }
  if (!INPT.has(id)) return false;
  if (e.type === 'pointermove') { INPT.set(id, [e.clientX, e.clientY]); if (!inPzg) return false; if (!inPzg.raf) inPzg.raf = requestAnimationFrame(inPzMv); return true; }
  INPT.delete(id); if (!inPzg) return false; inPzAus(); INPT.clear(); return true;
}
// Der Punkt zwischen den Fingern bleibt unter ihnen. Während der Geste wird das Bild nur vergrößert, erst danach neu gesetzt
function inPzMv() {
  const z = inPzg; if (!z) return; z.raf = 0; const m = document.querySelector('.inn:not(.stc) .gsroom'); if (!m || !inNow() || INPT.size < 2) return;
  const f = inPzP(), k = Math.max(z.min, Math.min(INKX, z.k * f[2] / z.f[2])), G = inGrenz(inVw(k)); z.t = [inZw(f[0] - (z.f[0] - z.t[0]) * k / z.k, G.x), inZw(f[1] - (z.f[1] - z.t[1]) * k / z.k, G.y)]; z.k = k; z.f = f;
  m.style.transform = 'translate(' + z.t[0].toFixed(1) + 'px,' + z.t[1].toFixed(1) + 'px) scale(' + (k / z.k0).toFixed(4) + ')';
}
function inPzAus() {
  const z = inPzg; if (!z) return; if (z.raf) { cancelAnimationFrame(z.raf); inPzMv(); } inPzg = null; if (!inNow()) return;
  ui.iz = Math.abs(z.k - 1) > 0.02; ui.izk = ui.iz ? z.k : null; inSchieb(z.t[0], z.t[1]); inZoomZeig(); inFit();
}
// Mit der Tabulatortaste erreichte Stücke kommen ins Bild
function inFokus(e) {
  const b = e.target; if (!inNow() || !(b instanceof Element) || !b.matches('.inp:focus-visible')) return; const o = inQ && inQ.L.find(q => q.i === +b.dataset.i && !q.gh), V = o && inVw(); if (!V) return;
  const g = inBox(o), f = (a, z, len) => (a < 0 ? a : z > len ? z - len : 0); inSchieb(inKt[0] - f(V.X(g[0]) - 24, V.X(g[2]) + 24, V.W0), inKt[1] - f(V.Y(g[1]) - 20, V.Y(g[3]) + 20, V.H0), true);
}
