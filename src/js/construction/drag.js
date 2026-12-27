// --- Ziehen. Mit der Maus: leere Stelle schiebt das Bild, ein Ding wandert, ein Bauteil wird aufgezogen. Mit dem Finger ebenso, zwei Finger schieben und vergrößern immer
let voF = new Map(), vg = null, voRaf = 0;
const voZieht = T => !!T && (T.a === 'p' || T.a === 'f' || (T.a === 'b' && 'rwza'.includes(T.b.k) && T.b.k !== 'o'));
function voDown(e) {
  if (ui.vmn && voNow() && !(e.target instanceof Element && e.target.closest('.vo-mn,[data-act=vomenu],.kgf'))) voMnZu();
  if (!voNow() || !(e.target instanceof Element) || !e.target.closest('#vosvg') || !document.getElementById('ov').hidden) return; const c = document.getElementById('gscard'); if (c && c.classList.contains('so')) return;
  voF.set(e.pointerId, voPx(e.clientX, e.clientY)); if (voF.size === 2) { voAb(); const p = [...voF.values()]; vg = {m: 'zwei', p, c: Object.assign({}, ui.voC)}; voStg().style.willChange = 'transform'; return; } if (voF.size > 2) return;
  const z = voZeig(e.clientX, e.clientY), T = voTyp(), tch = e.pointerType === 'touch', S0 = voStg(); if (S0) { S0.parentNode.classList.remove('kb'); S0.focus({preventScroll: true}); } if (e.pointerType === 'mouse') e.preventDefault();
  vg = {m: 'tipp', id: e.pointerId, z, T, tch, s: [e.clientX, e.clientY], l: z.l, c: Object.assign({}, ui.voC), knopf: e.button, zieh: e.button ? 'bild' : voZieht(T) && z.pl == null ? 'bau' : !T && z.h != null ? 'schub' : !T && z.o >= 0 && z.er === 'o' && (!tch || z.o === ui.vs) ? 'ding' : !T && ui.vz && z.pl == null && voZs() && voZs().C.some(c => voK(z.e, ...c) === voZwahl(z)) ? 'zimmer' : 'bild'};
}
function voAb() { const d = vg; vg = null; ui.vdr = null; ui.vzz = null; if (d && d.m === 'ding') voSzNeu(); ui.vmv = null; const s = voStg(); if (s) { s.style.willChange = ''; s.style.cursor = ''; } if (d && d.m !== 'tipp') voUeb(); return d; }
function voSchub(l, k) { // Bild schieben, erst beim Loslassen wird neu gezeichnet
  const s = voStg(); if (!s) return; s.style.transform = 'translate(' + gn(l[0]) + 'px,' + gn(l[1]) + 'px) scale(' + (Math.round(k * 10000) / 10000) + ')'; s.style.transformOrigin = '50% 50%';
}
function voMv(e) {
  if (!voNow() || !ui.voC) return; if (voF.has(e.pointerId)) voF.set(e.pointerId, voPx(e.clientX, e.clientY));
  if (vg && vg.m === 'zwei') { const p = [...voF.values()].slice(0, 2); if (p.length < 2) return; const a = vg.p, D = q => Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]) || 1, M = q => [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], [W, H] = voMass(), k = voKk(vg.c.k * D(p) / D(a)), f = k / vg.c.k, m0 = M(a), m1 = M(p); vg.t = [m1[0] - W / 2 - (m0[0] - W / 2) * f, m1[1] - H / 2 - (m0[1] - H / 2) * f]; vg.f = f; voSchub(vg.t, f); return; }
  if (!vg) { if (e.pointerType === 'mouse' && e.target instanceof Element && e.target.closest('#vosvg') && ui.vt) { voLetzt = [e.clientX, e.clientY]; if (!voRaf) voRaf = requestAnimationFrame(() => { voRaf = 0; if (voNow() && voStg() && !vg) voSchau(voZeig(...voLetzt)); }); } else if (!e.target.closest || !e.target.closest('#vosvg')) { if (ui.vgh && ui.vgh !== ui.vkb && e.pointerType === 'mouse') { ui.vgh = null; ui.vgk = ''; voUeb(); } } return; }
  if (e.pointerId !== vg.id) return; const d = vg, l = voPx(e.clientX, e.clientY);
  if (d.m === 'tipp') { if (Math.hypot(e.clientX - d.s[0], e.clientY - d.s[1]) < (d.tch ? 9 : 5)) return; d.m = d.zieh; ui.vgh = null; ui.vgk = ''; if (d.m === 'bild') voStg().style.willChange = 'transform'; if (d.m === 'schub' || d.m === 'zimmer') { d.h = d.z.h; d.Z = voZs(); if (!d.Z) d.m = 'bild'; else if (d.m === 'zimmer') d.M = voMRaum(d.Z.l, d.Z.C); } if (d.m === 'ding') { const o = S.vo.o[d.z.o], q = voQ.L.find(x => x.i === d.z.o); if (!o || !q) { d.m = 'bild'; } else { d.dx = voSx(q.X, q.Y) - d.z.u; d.dy = voSy(q.X, q.Y, q.it.t === 'w' || q.d ? q.z : o[1] * VOH) - d.z.v; ui.vs = d.z.o; ui.vfr = false; ui.vmv = {e: o, it: voIt(o[0]), p: null}; voSzNeu(d.z.o); } } }
  if (d.m === 'bild') { d.t = [l[0] - d.l[0], l[1] - d.l[1]]; d.f = 1; voSchub(d.t, 1); return; }
  d.xy = [e.clientX, e.clientY]; if (!voRaf) voRaf = requestAnimationFrame(voTakt);
}
let voLetzt = null;
function voTakt() {
  voRaf = 0; const d = vg; if (!d || !d.xy || !voNow() || !voStg()) return; const z = voZeig(...d.xy);
  if (d.m === 'ding') { const m = ui.vmv, q = Object.assign({}, z, {u: z.u + d.dx, v: z.v + d.dy}), b = voBo(q.u, q.v, z.e * VOH); if (m.it.t === 'c') { q.v = z.v + d.dy - IC * INHZ * 0.6; } q.X = b[0]; q.Y = b[1]; m.p = voHin(m.it, q, ui.vmr != null ? ui.vmr : m.e[4], d.z.o); voUeb(); return; }
  if (d.m === 'bau') voBauZ(d, z); else if (d.m === 'schub' || d.m === 'zimmer') voZzieh(d, z);
}
function voKlem(c) { const b = S.vo.b; return [Math.max(b[0], Math.min(b[2] - 1, c[0])), Math.max(b[1], Math.min(b[3] - 1, c[1]))]; }
const voKlE = g => { const b = S.vo.b; return [Math.max(b[0], Math.min(b[2], g[0])), Math.max(b[1], Math.min(b[3], g[1]))]; };
function voTat(d) { // die Handlung zum aufgezogenen Bereich
  const T = d.T, l = d.z.e, r = ui.vdr; if (!r) return null;
  if (T.a === 'p') return () => { r.K.forEach(k => voStreich(k, r.S[k], T.id, 1)); }; if (T.a === 'f') return () => { const E = voEck(r.a, r.b), C = []; for (let x = E[0]; x <= E[2]; x++) for (let y = E[1]; y <= E[3]; y++) C.push([x, y]); return voLegen(l, C, T.id); };
  if (T.b.k === 'r') return () => voZimmer(l, r.a, r.b); if (T.b.k === 'a') return () => { r.O.forEach(voWegO); r.K.forEach(voWegW); r.C.forEach(c => { delete S.vo.f[c]; }); }; return () => voZiehen(l, r.L, T.id);
}
function voBauZ(d, z) {
  const T = d.T, k = T.b ? T.b.k : ''; let r = ui.vdr;
  if (T.a === 'p') { r = r || {b: 1, K: [], S: {}}; const n = voKnah(z); if (n && !r.K.includes(n)) { r.K.push(n); r.S[n] = voSeite(n); } }
  else if (k === 'a') { r = r || {b: 1, K: [], O: [], C: []}; if (z.er === 'o' && z.o >= 0) { const e = S.vo.o[z.o]; if (!r.O.includes(e)) { r.O.push(e); const g = document.querySelector('#vosc [data-o="' + z.o + '"]'); if (g) g.setAttribute('opacity', '.3'); } } else { const n = z.er === 'w' && +z.w[0] === z.e ? z.w : voKnah(z, 1, 30) || voKnah(z, 0, 30); if (n && !r.K.includes(n)) r.K.push(n); } }
  else if (k === 'w' || k === 'z') { const a = voKlE([d.z.gx, d.z.gy]), b = voKlE([z.gx, z.gy]), L = voLinie(a, b); r = {a, b: L.length ? (L[0][2] ? [a[0], b[1]] : [b[0], a[1]]) : a, L}; }
  else r = {a: voKlem([d.z.cx, d.z.cy]), b: voKlem([z.cx, z.cy])};
  const key = JSON.stringify([r.a, r.b, (r.K || []).length, (r.O || []).length]); if (key === d.key) return; d.key = key; ui.vdr = r; const t = voProbe(voTat(d)); r.err = t.err === ' ' ? '' : t.err; r.pt = voPreisT(t); voUeb();
}
function voUp(e) { voPt0 = voF.has(e.pointerId) && voNow() ? voPx(e.clientX, e.clientY) : null; try { voUpI(e); } finally { voPt0 = null; } }
function voUpI(e) {
  if (!voF.has(e.pointerId)) return; voF.delete(e.pointerId); const d = vg; if (!d) return; const weg = e.type === 'pointercancel';
  if (d.m === 'zwei') { voNimmK(d); vg = null; voKam(); return; } if (e.pointerId !== d.id) return;
  if (d.m === 'bild') { voNimmK(d); voAb(); voKam(); return; }
  if (weg || !voNow()) { voAb(); if (voNow()) voMal(); return; }
  if (d.m === 'ding') { d.xy = [e.clientX, e.clientY]; voTakt(); const m = ui.vmv, i = d.z.o; voAb(); const p = m.p; if (!p || p.err) { if (p) toast(p.err); render(); return; } voDo(() => { const n = S.vo.o[i]; n[1] = p.l != null ? p.l : d.z.e; n[2] = Math.round(p.X); n[3] = Math.round(p.Y); n[4] = voRn(m.it, p.r); n[6] = p.h || 0; }); return; }
  if (d.m === 'bau') { d.xy = [e.clientX, e.clientY]; voTakt(); const f = voTat(d), T = d.T; voAb(); if (f) voDo(f, t => (t.neu && T.a !== 'b' ? (T.a === 'p' ? VOWF : VOFF)[T.id][1] + ' gehört jetzt dir.' : '')); return; }
  if (d.m === 'schub' || d.m === 'zimmer') { d.xy = [e.clientX, e.clientY]; voTakt(); const q = ui.vzz; voAb(); voZende(d, q); return; }
  vg = null; if (!d.knopf) voTipp(d.z);
}
function voNimmK(d) { if (!d.t) return; const c = d.c, k = c.k * d.f; ui.voC = {x: c.x - d.t[0] / k, y: c.y - d.t[1] / k, k}; const s = voStg(); if (s) { s.style.willChange = ''; s.style.transform = ''; } }
function voZo(f, l) { // um einen Punkt der Bühne herum vergrößern
  const c = ui.voC, [W, H] = voMass(), k = voKk(c.k * f), p = l || [W / 2, H / 2], a = voBi(...p); ui.voC = {x: a[0] - (p[0] - W / 2) / k, y: a[1] - (p[1] - H / 2) / k, k}; voKam();
}
function voRad(e) { if (!voNow() || !(e.target instanceof Element) || !e.target.closest('#vosvg') || vg || !(ui.fs || e.ctrlKey || document.activeElement === voStg())) return; const c = document.getElementById('gscard'); if (c && c.classList.contains('so')) return; e.preventDefault(); voZo(Math.exp(-Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 30 : 1))) * (e.ctrlKey ? 0.008 : 0.0022)), voPx(e.clientX, e.clientY)); }
// --- Drehen, Farbe, Wegräumen, Tastatur
function voDreh(n) { // das Bild um eine Vierteldrehung
  const c = ui.voC, m = c && !c.f ? voBo(c.x, c.y, 0) : null; ui.vv = (voV() + (n || 1) + 4) % 4; if (m) { const w = voW(...m); ui.voC = {x: voSx(...w), y: voSy(...w), k: c.k}; } else ui.voC = null; ui.vgh = null; render(); inFoc('[data-act=' + (n < 0 ? 'voviewl' : 'voview') + ']');
}
function voRot() {
  if (ui.vmv && vg) { const it = ui.vmv.it, n = 4; if (it.t !== 'w') { ui.vfr = true; ui.vmr = ((ui.vmv.p ? ui.vmv.p.r : ui.vmv.e[4]) + 1) % n; voTakt(); } return; }
  const T = voTyp(); if (T && T.a === 'm') { ui.vr = ((ui.vr || 0) + 1) % 4; if (voLetzt && voStg() && !vg) voSchau(voZeig(...voLetzt)); return; } if (!T && ui.vz && voZs()) { voZact('vozdre'); return; }
  if (T && T.it) { if (T.it.t === 'w' || T.it.t === 'd') return; ui.vr = ((ui.vgh && ui.vgh.p ? ui.vgh.p.r : ui.vr || 0) + 1) % 4; ui.vfr = true; ui.vgk = ''; if (ui.vgh && ui.vgh.p) { ui.vgh = {p: voOrt(T.it, voE(), ui.vgh.p.X, ui.vgh.p.Y, ui.vr), l: voE()}; voUeb(); } else if (voLetzt && voStg()) voSchau(voZeig(...voLetzt)); return; }
  const i = ui.vs, e = i >= 0 && S.vo.o[i], it = e && voIt(e[0]); if (!e || it.t === 'w' || it.t === 'd') return; ui.vfr = true; let ok = null; for (let k = 1; k < 4 && !ok; k++) { const p = voOrt(it, e[1], e[2], e[3], (e[4] + k) % 4, i); if (!p.err) ok = p; } ui.vfr = false; if (!ok) { toast('Zum Drehen ist hier zu wenig Platz.'); return; } voDo(() => { const n = S.vo.o[i]; n[2] = Math.round(ok.X); n[3] = Math.round(ok.Y); n[4] = ok.r; }); inFoc('#gsbuy [data-act=vorot]');
}
function voWegA() { const e = S.vo.o[ui.vs]; if (!e) return; const n = voIt(e[0]).n; ui.vs = -1; voDo(() => { voWegO(e); }, n + (INPLU.includes(e[0]) ? ' sind' : ' ist') + ' jetzt im Lager.'); }
function voWahl(t) { // Kachel im Shop
  const an = ui.vt === t; voZu(); ui.vfa = 0; ui.vr = 0; if (!an) { ui.vt = t; const T = voTyp(), gr = T.b && T.b.k; if (gr === 'd' || (T.it && T.it.t === 'd')) { ui.vm = 'dach'; const l = voTop(); if (gr && voRaum().hl[l].length) ui.vsd = l + ',0'; } else if (gr === 'f') { if (voM() === 'dach') ui.vm = 'raum'; ui.vl = 0; ui.vsl = null; } else if (T.a === 'm' || T.a === 'f' || (gr && 'rwos'.includes(gr)) || (T.it && !['garten', 'aussen'].includes(T.it.g))) { if (voM() === 'dach') { ui.vm = 'raum'; ui.vl = 0; } } } render(); const b = document.querySelector('#gscard [data-vt="' + t + '"]'); if (b) b.focus({preventScroll: true}); if (!an) voSee();
}
function voSee() { // das Bild in den Blick holen, sobald etwas zum Bauen gewählt ist
  const s = document.getElementById('gsstage'); if (ui.fs || !s) return; const r = s.getBoundingClientRect(), t = Math.max(0, navEnd()) + 8, u = innerHeight - navLow() - 8, d = r.top < t ? r.top - t : r.bottom > u ? Math.min(r.bottom - u, r.top - t) : 0; if (Math.abs(d) > 1) window.scrollBy({top: d, behavior: rm()});
}
function voKey(e) {
  const b = e.target; if (!voNow() || e.altKey || !(b instanceof Element) || b.closest('input,select,textarea,[contenteditable]') || !document.getElementById('ov').hidden) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, st = b.id === 'vosvg';
  if (e.ctrlKey || e.metaKey) { if (k === 'z' || k === 'y') { e.preventDefault(); voUndo(k === 'y' || e.shiftKey); } return; }
  if (k === 'r') { e.preventDefault(); voRot(); return; } if (k === 'q' || k === 'e') { e.preventDefault(); voDreh(k === 'q' ? -1 : 1); return; } if ((k === 'Delete' || k === 'Backspace') && ui.vs >= 0) { e.preventDefault(); voWegA(); return; }
  const hk = {h: 1, p: 'b:pip', k: 'b:weg', b: 'b:wand'}[k]; if (hk) { e.preventDefault(); if (hk === 1) { voZu(); render(); } else if (ui.vt !== hk) voWahl(hk); inFoc('#vosvg'); return; }
  if (k === 'g') { e.preventDefault(); ui.vgr = ui.vgr === false; render(); inFoc('#vosvg'); return; } if (k === 'l') { e.preventDefault(); gsUm(); render(); inFoc('#vosvg'); return; }
  if (k === 'PageUp' || k === 'PageDown') { const L = voEbs(), i = L.indexOf(voM() === 'dach' ? 'd' : '' + voL()) + (k === 'PageUp' ? 1 : -1); if (st) e.preventDefault(); if (st && L[i]) { voEbene(L[i]); inFoc('#vosvg'); } return; }
  if (!st) return; b.parentNode.classList.add('kb'); if (k === '+' || k === '-') { e.preventDefault(); voZo(k === '+' ? 1.25 : 0.8); return; }
  const P = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[k], T = voTyp();
  if (P) { e.preventDefault(); const q = voU(...P); // Pfeile laufen an den Kanten des Bildes entlang
    if (!T) { const i = ui.vs, o = i >= 0 && S.vo.o[i]; if (!o) { const c = ui.voC; ui.voC = {x: c.x + P[0] * 70 / c.k, y: c.y + P[1] * 70 / c.k, k: c.k}; voKam(); return; } const it = voIt(o[0]); if (it.t === 'w' || it.t === 'd') return; ui.vfr = true; const n = it.id === 'treppe' ? VOC : e.shiftKey ? 10 : 50; let p = null; for (let s = 1; s < 9 && !p; s++) { const a = voOrt(it, o[1], o[2] + q[0] * n * s, o[3] + q[1] * n * s, o[4], i); if (!a.err && (a.X - o[2]) * q[0] + (a.Y - o[3]) * q[1] > 0) p = a; } ui.vfr = false; if (p) voDo(() => { const m = S.vo.o[i]; m[2] = Math.round(p.X); m[3] = Math.round(p.Y); }); inFoc('#vosvg'); return; }
    const c = ui.vkc || voBo(ui.voC.x, ui.voC.y, voE() * VOH), n = T.it && !e.shiftKey ? 50 : VOC; ui.vkc = [Math.round(c[0] / 50) * 50 + q[0] * n, Math.round(c[1] / 50) * 50 + q[1] * n]; voTz(); return; }
  if ((k === 'Enter' || k === ' ') && T && (T.a !== 'b' || T.b.k !== 'f')) {
    e.preventDefault(); if (!ui.vkc) { ui.vkc = voBo(ui.voC.x, ui.voC.y, voE() * VOH); voTz(); return; } const z = voPunkt(...ui.vkc);
    if (voZieht(T) && T.b && T.b.k !== 'a') { if (!ui.vka) { ui.vka = z; voTz(); return; } const d = {T, z: ui.vka}; ui.vka = null; voBauZ(d, z); const f = voTat(d); ui.vdr = null; if (f) voDo(f); inFoc('#vosvg'); return; } voTipp(z); inFoc('#vosvg');
  }
}
const voPunkt = (X, Y) => { const w = voW(X, Y), e = voE(), u = voSx(...w), v = voSy(w[0], w[1], e * VOH); return {l: [0, 0], u, v, e, X, Y, cx: Math.floor(X / VOC), cy: Math.floor(Y / VOC), gx: Math.round(X / VOC), gy: Math.round(Y / VOC), o: voQ ? (voQ.L.find(o => o.e[1] === e && Math.abs(o.e[2] - X) < 45 && Math.abs(o.e[3] - Y) < 45) || {i: -1}).i : -1, w: '', d: '', pl: null, er: ''}; };
function voTz() { // Zeiger der Tastatur
  const z = voPunkt(...ui.vkc), T = voTyp(); if (ui.vka) { const d = {T, z: ui.vka}; voBauZ(d, z); return; } ui.vgk = ''; voSchau(z); if (!ui.vgh) { ui.vgh = {c: [z.cx, z.cy]}; voUeb(); }
}
// --- Bauen wie in einem Lebenssimulator (v80): fertige Zimmer, Zimmer auswählen, verschieben, drehen, kopieren, Wände ziehen, Pipette, Raster.
// Ein Muster ist ein Zimmer zum Hinstellen: {w, h Felder, C Felder, F Boden je Feld, W Wände und Zäune [x, y, d, Art, Farbe A, Farbe B, Öffnung], O Dinge [Kennung, X, Y, Drehung, Farbe, Höhe]}, alles von seiner Ecke aus
const VOZIM = {}, VOZIL = [
  {id: 'wohnz', n: 'Wohnzimmer', fl: '0', w: 5, h: 4, f: 'eiche', a: 'creme', op: [[1, 0, 0, 'fen'], [3, 0, 0, 'fen'], [0, 4, 0, 'ztuer']], o: [['fern', 250, 27, 0], ['teppich', 250, 205, 0, 1], ['couch', 250, 200, 0], ['sofa', 250, 351, 2], ['regal', 21, 110, 1], ['sessel', 432, 205, 3], ['palme', 460, 42, 0], ['stehl', 460, 350, 0], ['gross2', 6, 250, 1, 0, 160]]},
  {id: 'kuech', n: 'Küche', fl: '0', w: 4, h: 4, f: 'schach', a: 'creme', op: [[2, 0, 0, 'band'], [0, 4, 0, 'ztuer']], o: [['kuehl', 41, 37, 0], ['unter', 110, 36, 0], ['spuele', 191, 36, 0], ['herd', 270, 36, 0], ['runde', 280, 260, 0], ['stuhl', 280, 190, 0], ['stuhl', 280, 330, 2], ['stuhl', 210, 260, 1], ['stuhl', 350, 260, 3], ['haenge', 280, 260, 0], ['hschrank', 110, 6, 0, 0, 168], ['obst', 280, 260, 0], ['kaffe', 118, 34, 0]]},
  {id: 'diele', n: 'Diele', fl: '0', w: 2, h: 3, f: 'terra', a: 'creme', op: [[0, 3, 0, 'tuer'], [1, 3, 0, 'schlitz']], o: [['schuh', 54, 21, 0], ['garde', 164, 34, 0], ['spiegel', 54, 6, 0, 0, 152], ['fussm', 50, 262, 0], ['schir', 172, 268, 0], ['wleu', 6, 140, 1, 0, 160]]},
  {id: 'gwc', n: 'Gäste-WC', fl: '0', w: 2, h: 2, f: 'sechs', a: 'metro', op: [[0, 2, 0, 'ztuer']], o: [['klo', 36, 40, 0], ['wasch', 147, 31, 0], ['badsp', 147, 6, 0, 0, 152], ['seife', 175, 30, 0]]},
  {id: 'schlafz', n: 'Schlafzimmer', fl: '12', w: 4, h: 4, f: 'hell', a: 'rose', op: [[0, 0, 0, 'fen'], [3, 0, 0, 'fen'], [2, 4, 0, 'ztuer']], o: [['bett', 200, 110, 0], ['nachtt', 98, 25, 0], ['nachtt', 302, 25, 0], ['tischl', 98, 25, 0], ['tischl', 302, 25, 0], ['schrank', 35, 290, 1], ['schmi', 370, 220, 3], ['rund', 210, 290, 0], ['hock', 200, 262, 0]]},
  {id: 'badez', n: 'Badezimmer', fl: '12', w: 3, h: 3, f: 'mosaik', a: 'badbl', op: [[1, 3, 0, 'ztuer'], [2, 0, 0, 'band']], o: [['wanne', 47, 96, 1], ['wasch', 146, 31, 0], ['badsp', 146, 6, 0, 0, 152], ['klo', 244, 40, 0], ['dusche', 246, 240, 3], ['badt', 150, 120, 0], ['wama', 36, 232, 1], ['seife', 178, 30, 0]]},
  {id: 'kindz', n: 'Kinderzimmer', fl: '12', w: 4, h: 4, f: 'eiche', a: 'himmel', op: [[2, 0, 0, 'fen'], [1, 4, 0, 'ztuer']], o: [['etage', 59, 111, 0], ['spielk', 180, 30, 0], ['pupp', 320, 26, 0], ['strat', 235, 190, 0], ['tipi', 326, 320, 0], ['pferd', 70, 300, 0], ['papl', 230, 210, 0], ['wimp', 6, 240, 1, 0, 200]]},
  {id: 'lernz', n: 'Lernzimmer', fl: '12', w: 4, h: 3, f: 'fisch', a: 'senf', op: [[1, 0, 0, 'fen'], [0, 3, 0, 'ztuer']], o: [['desk', 180, 40, 0], ['dreh', 170, 87, 2], ['akten', 278, 33, 0], ['regal', 21, 110, 1], ['pinn', 334, 6, 0, 0, 150], ['rund', 250, 200, 0], ['sessel', 338, 226, 3], ['stehl', 366, 40, 0], ['lapt', 180, 42, 0], ['globus', 132, 34, 0]]},
  {id: 'hobbyz', n: 'Hobbyraum', fl: '2', w: 5, h: 5, f: 'dunkel', a: 'salbei', op: [[2, 0, 0, 'rund'], [2, 5, 0, 'ztuer']], o: [['billa', 240, 190, 0], ['kick', 400, 420, 0], ['tele', 445, 60, 0], ['staff', 52, 60, 0], ['sitz', 60, 420, 0], ['sitz', 60, 320, 0, 3], ['haenge', 240, 190, 0]]},
  {id: 'musikz', n: 'Musikzimmer', fl: '2', w: 4, h: 3, f: 'nuss', a: 'wald', op: [[1, 0, 0, 'rund'], [1, 3, 0, 'ztuer']], o: [['klavier', 80, 35, 0], ['hock', 80, 98, 0], ['trom', 300, 78, 0], ['gita', 27, 200, 1], ['sitz', 330, 236, 0]]},
  {id: 'fitz', n: 'Fitnessraum', fl: '2', w: 3, h: 3, f: 'grau', a: 'creme', op: [[2, 0, 0, 'rund'], [1, 3, 0, 'ztuer']], o: [['laufb', 55, 100, 0], ['laeuf', 180, 150, 0, 2], ['spiegel', 160, 6, 0, 0, 140], ['hanf', 262, 36, 0]]},
  {id: 'dterr', n: 'Dachterrasse', fl: '12', w: 4, h: 3, f: 'deck', z: 'gelaend', o: [['gtisch', 122, 118, 0], ['liege', 300, 100, 0], ['olive', 352, 250, 0], ['bkast', 100, 270, 0], ['kueb', 262, 256, 0, 1]]},
  {id: 'grillp', n: 'Grillplatz', fl: '0', w: 4, h: 4, f: 'platte', o: [['grill', 60, 50, 0], ['gtisch', 290, 120, 0, 2], ['feuer', 100, 280, 0], ['gbank', 290, 340, 2], ['laven', 60, 370, 0]]},
  {id: 'poolp', n: 'Pool mit Terrasse', fl: '0', w: 6, h: 5, f: 'deck', F: (x, y) => (x > 0 && x < 5 && y > 1 && y < 4 ? 'pool' : 'deck'), o: [['liege', 160, 96, 0, 3], ['liege', 290, 96, 0, 3], ['sschi', 225, 50, 0, 3], ['olive', 50, 50, 0], ['lounge', 450, 50, 0]]}
];
VOZIL.forEach(z => { VOZIM[z.id] = voMFest(z); });
function voMFest(z) { // aus der kurzen Beschreibung ein Muster
  const {w, h} = z, C = [], F = {}, W = [], op = {}; (z.op || []).forEach(o => { op[o.slice(0, 3)] = o[3]; }); for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { C.push([x, y]); F[x + ',' + y] = z.F ? z.F(x, y) : z.f; }
  const a = (x, y, d, s) => { if (z.a) W.push([x, y, d, 'w', s === 1 ? z.a : '', s === 2 ? z.a : '', op[[x, y, d]] || 0]); else if (z.z) W.push([x, y, d, z.z, 0, 0, 0]); }; for (let x = 0; x < w; x++) { a(x, 0, 0, 2); a(x, h, 0, 1); } for (let y = 0; y < h; y++) { a(0, y, 1, 2); a(w, y, 1, 1); }
  return {id: z.id, n: z.n, fl: z.fl, raum: !!z.a, w, h, C, F, W, O: z.o.map(o => [o[0], o[1], o[2], o[3] || 0, o[4] || 0, o[5] || 0])};
}
function voMDreh(M, r) { // um r Vierteldrehungen
  for (r = ((r % 4) + 4) % 4; r > 0; r--) {
    const h = M.h, F = {}; Object.entries(M.F).forEach(([k, f]) => { const [x, y] = voZ(k); F[(h - 1 - y) + ',' + x] = f; });
    M = Object.assign({}, M, {w: M.h, h: M.w, F, C: M.C.map(([x, y]) => [h - 1 - y, x]), W: M.W.map(([x, y, d, t, A, B, o]) => (d ? [h - 1 - y, x, 0, t, A, B, o] : [h - y, x, 1, t, B, A, o])), O: M.O.map(e => [e[0], h * VOC - e[2], e[1], voIt(e[0]).t === 'w' ? (e[3] + 3) % 4 : voRn(voIt(e[0]), e[3] + 3), e[4], e[5]])});
  } return M;
}
