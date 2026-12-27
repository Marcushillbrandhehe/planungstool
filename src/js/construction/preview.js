// --- Vorschau über dem Bild: Fläche, Linie, Ding, Beschriftung
const voLin = (l, e, f) => { const [x, y, d] = e, z = l * VOH, a = voW(x * VOC, y * VOC), b = voW((x + (d ? 0 : 1)) * VOC, (y + (d ? 1 : 0)) * VOC), h = f || 60; return gP(voPo([a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], z + h], [a[0], a[1], z + h])); };
function voSchr(u, v, t, no) { // Schild, das unabhängig von der Vergrößerung gleich groß bleibt
  const s = 1 / ui.voC.k, w = t.length * 7.4 + 22; return '<g transform="translate(' + gn(u) + ' ' + gn(v) + ') scale(' + (Math.round(s * 1000) / 1000) + ')">' + gR(-w / 2, -44, w, 28, no ? '#b3261e' : '#141a2e', ' rx="14"') + '<text y="-25" text-anchor="middle" fill="#fff" font-size="14" font-weight="700" style="font-family:inherit">' + esc(t) + '</text></g>';
}
const voFla = (l, a, b, c) => { const [x0, y0, x1, y1] = voEck(a, b), z = l * VOH, P = [[x0, y0], [x1 + 1, y0], [x1 + 1, y1 + 1], [x0, y1 + 1]].map(p => [...voW(p[0] * VOC, p[1] * VOC), z]); return '<path class="' + c + '" d="' + voPo(...P) + '"/>'; };
const voBeide = (n, nt) => (n ? tsd(n) + ' Taler' : '') + (n && nt ? ' und ' : '') + (nt ? tsd(nt) + ' Nachttaler' : '');
function voPreisT(t) { return t.n || t.nt ? voBeide(t.n, t.nt) : t.lg ? 'aus dem Lager' : 'kostenlos'; }
function voUeb() {
  const g = document.getElementById('voov'); if (!g || !voNow()) return; const T = voTyp(), l = voE(), k = ui.voC ? ui.voC.k : 1, d = ui.vdr, h = ui.vgh; let s = '';
  // Plus an den vier Seiten
  if (!ui.vt && !(ui.vs >= 0) && !ui.vz && !l || ui.vt === 'b:land') {
    const b = S.vo.b, M = [[b[0] - 1, (b[1] + b[3]) / 2], [(b[0] + b[2]) / 2, b[1] - 1], [b[2] + 1, (b[1] + b[3]) / 2], [(b[0] + b[2]) / 2, b[3] + 0.9]]; if (ui.vt === 'b:land' && ui.vsl != null) { const n = voLandB(ui.vsl), q = [[[n[0], n[1]], [b[0] - 1, n[3] - 1]], [[n[0], n[1]], [n[2] - 1, b[1] - 1]], [[b[2], n[1]], [n[2] - 1, n[3] - 1]], [[n[0], b[3]], [n[2] - 1, n[3] - 1]]][ui.vsl]; s += voFla(0, q[0], q[1], 'vo-ok'); }
    M.forEach((m, i) => { if (!voLandOk(i)) return; const a = voW(m[0] * VOC, m[1] * VOC), q = Math.min(1.2, 1 / k * 1); s += '<g class="vo-plus' + (ui.vsl === i && ui.vt ? ' an' : '') + '" data-l="' + i + '" transform="translate(' + gn(voSx(a[0], a[1])) + ' ' + gn(voSy(a[0], a[1])) + ') scale(' + (Math.round(q / Math.min(1.2, 1 / k) / k * 1000) / 1000) + ')"><circle r="22" fill="transparent"/><circle class="vo-pk" r="15"/><path d="M-6 0H6M0-6V6"/></g>'; });
  }
  const mitt = (a, b, z) => { const p = voW((a[0] + b[0]) / 2 * VOC, (a[1] + b[1]) / 2 * VOC); return [voSx(p[0], p[1]), voSy(p[0], p[1], z)]; };
  if (d && T && d.b) {
    const no = !!d.err, c = no ? 'vo-no' : 'vo-ok'; if (d.L) { s += '<g class="' + c + ' vo-li">' + d.L.map(e => voLin(l, e, T.id === 'wand' ? 90 : 50)).join('') + '</g>'; const m = mitt(d.a, d.b, l * VOH + 60); if (d.L.length) s += voSchr(m[0], m[1], no ? d.err : d.L.length + ' m · ' + d.pt, no); }
    else if (d.K) { d.K.forEach(k2 => { const [, x, y, q] = voZ(k2); s += '<g class="' + c + ' vo-li">' + voLin(l, [x, y, q], 100) + '</g>'; }); }
    else { const E = voEck(d.a, d.b), m = mitt([E[0], E[1]], [E[2] + 1, E[3] + 1], l * VOH), w = E[2] - E[0] + 1, t = E[3] - E[1] + 1; s += voFla(l, d.a, d.b, c); if (T.id === 'zimmer') { const R = []; for (let x = E[0]; x <= E[2]; x++) R.push([x, E[1], 0], [x, E[3] + 1, 0]); for (let y = E[1]; y <= E[3]; y++) R.push([E[0], y, 1], [E[2] + 1, y, 1]); s += '<g class="' + c + ' vo-li">' + R.map(e => voLin(l, e, 70)).join('') + '</g>'; } if (d.pt || no) s += voSchr(m[0], m[1], no ? d.err : w + ' × ' + t + ' m · ' + w * t + ' m² · ' + d.pt, no); }
  } else if (h && T) {
    if (h.k) { const [q, x, y, r] = voZ(h.k); s += '<g class="vo-ok vo-li">' + voLin(q, [x, y, r], q === l && voM() !== 'dach' ? 100 : VOH) + '</g>'; }
    else if (h.c) s += voFla(l, h.c, h.c, h.err ? 'vo-no' : 'vo-ok'); else if (h.g) { const a = voW(h.g[0] * VOC, h.g[1] * VOC); s += gC(voSx(a[0], a[1]), voSy(a[0], a[1], l * VOH), 6 / k, '#1c9a50', ' stroke="#fff" stroke-width="' + gn(2 / k) + '"'); }
    else if (h.m) s += voMGeist(voMuster(T), h.m[0], h.m[1], h.l, h.err, h.pt); else if (h.p) s += voGeist(T.it, h.p, ui.vfa || 0, h.l);
  }
  if (ui.vzz) s += voZbild(); else if (!T && !ui.vmv && !(ui.vs >= 0)) { const Z = voZs(); if (Z) s += voGriffe(Z); }
  if (ui.vmv && ui.vmv.p) s += voGeist(ui.vmv.it, ui.vmv.p, ui.vmv.e[5], ui.vmv.p.l != null ? ui.vmv.p.l : ui.vmv.e[1]); else if (ui.vs >= 0 && voQ) { const o = voQ.L.find(q => q.i === ui.vs); if (o) s += voFuss(o, 'vo-sel'); }
  if (ui.vt === 'b:dach' && ui.vsd && voM() === 'dach') { const [m, i] = ui.vsd.split(',').map(Number), C = voRaum().hl[m] && voRaum().hl[m][i]; if (C) { const z = (m + 1) * VOH, H = new Set(C.map(c => c.join())); let q = ''; C.forEach(([x, y]) => VOND.forEach((n, j) => { if (H.has((x + n[0]) + ',' + (y + n[1]))) return; const e = voKant(x, y, j), a = voW(e[0] * VOC, e[1] * VOC), b = voW((e[0] + (e[2] ? 0 : 1)) * VOC, (e[1] + (e[2] ? 1 : 0)) * VOC); q += 'M' + iRe(a[0], a[1], z) + 'L' + iRe(b[0], b[1], z); })); s += gL(q, '#1c9a50', 4 / k, ' stroke-dasharray="' + gn(9 / k) + ' ' + gn(7 / k) + '"'); } }
  g.innerHTML = s;
}
function voFuss(o, c) { // Umriss am Boden, an der Wand oder auf dem Dach
  if (o.d) { const w = o.it.w / 2 + 5, h = o.it.lieg ? o.it.d / 2 + 5 : 0; return o.it.lieg ? '<path class="' + c + '" transform="matrix(' + voDachM(o).map(v => Math.round(v * 1000) / 1000).join(' ') + ')" d="M' + -w + ' ' + -h + 'H' + w + 'V' + h + 'H' + -w + 'Z"/>' : '<ellipse class="' + c + '" cx="' + gn(voSx(o.X, o.Y)) + '" cy="' + gn(voSy(o.X, o.Y, o.z)) + '" rx="' + gn(w * IA * 1.3) + '" ry="' + gn(w * IB * 1.3) + '"/>'; }
  if (o.it.t === 'w') { const m = [IA, o.r ? -IB : IB, 0, IC, voSx(o.X, o.Y), voSy(o.X, o.Y, o.z)]; return iMx(m, '<rect class="' + c + '" x="' + (-o.it.w / 2 - 5) + '" y="' + (-o.it.h / 2 - 5) + '" width="' + (o.it.w + 10) + '" height="' + (o.it.h + 10) + '" rx="4"/>'); }
  const [a, b] = inHalb(o.it, o.r), z = o.e[1] * VOH, q = 5; return '<path class="' + c + '" d="' + voPo([o.X - a - q, o.Y - b - q, z], [o.X + a + q, o.Y - b - q, z], [o.X + a + q, o.Y + b + q, z], [o.X - a - q, o.Y + b + q, z]) + '"/>';
}
function voGeist(it, p, c, l) {
  const e = [it.id, l == null ? voE() : l, p.X, p.Y, voRn(it, p.r), c, p.h || 0], o = voDing(e, -9, voQ ? voQ.q : {}); if (!o) { const w = voW(p.X, p.Y); return voSchr(voSx(...w), voSy(w[0], w[1], e[1] * VOH + (it.t === 'd' ? VOH : p.h || 0)), it.t === 'd' ? p.err || 'Von hier nicht zu sehen' : 'Hier hängt es, von hinten gesehen', it.t === 'd' && !!p.err); }
  if (it.t === 's' && voQ) voKleinZ(o, voQ.L); return voFuss(o, p.err ? 'vo-no' : 'vo-ok') + '<g opacity="' + (p.err ? 0.5 : 0.86) + '">' + voObj(o, voQ ? voQ.q : {k: 'day', se: gsSea()}).replace(/data-o="-9"/, '') + '</g>';
}
// Wo ein Ding hinkäme. Kleines landet auf dem Möbel unter dem Zeiger
function voHin(it, z, r, skip) {
  if (it.t === 'd') return voDachHin(it, z, skip);
  if (it.t === 'w') { let k = z.w; if (!k || !voIstW(S.vo.w[k]) || +k[0] !== z.e) k = voKnah(z); if (!k) return {X: z.X, Y: z.Y, r: r & 3, h: 150, err: 'Das hängt an einer Wand.'}; return voOrtW(it, k, z.u, z.v, skip); }
  let X = z.X, Y = z.Y; if (it.t === 's' && voQ) { let b = null; voQ.L.forEach(o => { if (o.it.t !== 'b' || o.e[1] !== z.e || o.i === skip) return; (o.it.top || []).forEach(t => { const [p, q] = voBo(z.u, z.v, o.z + t[4]), w = voW(p, q), a = iBx(o.r, [t[0], t[1], t[2], t[3], 0, 0]); if (w[0] > o.X + a[0] - 3 && w[0] < o.X + a[1] + 3 && w[1] > o.Y + a[2] - 3 && w[1] < o.Y + a[3] + 3 && (!b || t[4] > b.t)) b = {t: t[4], X: p, Y: q}; }); }); if (b) return {X: Math.round(b.X), Y: Math.round(b.Y), r, h: 0, err: ''}; }
  if (it.t === 'c') { const p = voBo(z.u, z.v, z.e * VOH + INHZ * 0.6); X = p[0]; Y = p[1]; } return voOrt(it, z.e, X, Y, r, skip);
}
// --- Hovern und Tippen
function voSchau(z) { // Vorschau unter der Maus
  const T = voTyp(); let h = null; if (T && T.a === 'm') { const M = voMuster(T), g = voMPlatz(M, z); if (ui.vgh && ui.vgh.m && ui.vgh.m.join() === g.join() && ui.vgh.r === (ui.vr || 0) && ui.vgh.l === z.e) return; const t = voProbe(() => voMSetz(M, z.e, ...g)); h = {m: g, r: ui.vr || 0, l: z.e, err: t.err, pt: voPreisT(t)}; } else if (T) {
    if (T.it) h = {p: voHin(T.it, z, ui.vr || 0), l: z.e}; else if (T.a === 'p') { const k = voKnah(z); h = k ? {k} : null; } else if (T.a === 'f') h = voBodenDa(z.e, z.cx, z.cy) || (z.e && voDrin(z.e - 1, z.cx, z.cy)) ? {c: [z.cx, z.cy]} : null;
    else if (T.b.k === 'r') h = {c: [z.cx, z.cy]}; else if (T.b.k === 'w' || T.b.k === 'z') h = {g: [z.gx, z.gy]}; else if (T.b.k === 'o') { const k = voKnah(z); h = k ? {k} : null; } else if (T.b.k === 't') { const k = voKnah(z, 1); h = k ? {k} : null; } else if (T.id === 'weg' || T.id === 'pip') { const k = z.er === 'w' ? z.w : ''; h = k ? {k} : null; }
  }
  const s = JSON.stringify(h); if (s === ui.vgk) return; ui.vgk = s; ui.vgh = h; voUeb();
}
function voTipp(z) {
  const T = voTyp(); if (z.pl != null) { ui.vs = -1; ui.vt = 'b:land'; ui.vsl = z.pl; render(); inFoc('#gsbuy .vo-los'); return; }
  if (z.h != null) return;
  if (!T) { // Ding, Dach oder ganzes Zimmer auswählen
    const d = z.o >= 0 && z.er !== 'o' && z.d ? -1 : z.o, v = ui.vs, k = ui.vz; ui.vs = -1; ui.vz = ''; if (d >= 0) { if (v !== d) ui.vs = d; } else if (voM() === 'dach') { if (z.d) { ui.vt = 'b:dach'; ui.vsd = z.d; ui.vtab = 'dach'; } } else if (v < 0) { const n = voZwahl(z), Z = k && voZs2(k); if (n && !(Z && Z.C.some(c => voK(Z.l, ...c) === n))) ui.vz = n; } render(); return;
  }
  if (T.a === 'm') { const M = voMuster(T), g = voMPlatz(M, z); voDo(() => voMSetz(M, z.e, ...g), t => M.n + (M.raum ? ' eingerichtet.' : ' steht.')) ; ui.vgh = null; ui.vgk = ''; return; }
  if (T.it) { const p = voHin(T.it, z, ui.vr || 0); if (p.err) { toast(p.err); ui.vgh = {p, l: z.e}; voUeb(); return; } voStell(T.it, p, p.l != null ? p.l : z.e); return; }
  if (T.a === 'p') { const k = voKnah(z); if (!k) { toast('Tipp dafür auf eine Wand.'); return; } voDo(() => voStreich(k, voSeite(k), T.id), t => (t.neu ? VOWF[T.id][1] + ' gehört jetzt dir, auch für deine Zimmer.' : '')); return; }
  if (T.a === 'f') { voDo(() => voLegen(z.e, voZiF(z.e, z.cx, z.cy).filter(c => voIm(z.e, c)), T.id), t => (t.neu ? VOFF[T.id][1] + ' gehört jetzt dir. Ab jetzt legst du es kostenlos.' : '')); return; }
  const B = T.b, k = B.k; if (k === 'r') { toast('Zieh ein Rechteck auf, von einer Ecke zur anderen.'); return; } if (k === 'w' || k === 'z') { toast('Zieh eine Linie, so lang wie du möchtest.'); return; }
  if (k === 'o' || k === 't') { const q = voKnah(z, k === 't'); if (!q) { toast(k === 'o' ? 'Tipp dafür auf eine Wand.' : 'Tipp dafür auf einen Zaun, eine Hecke oder eine Mauer.'); return; } voDo(() => (k === 'o' ? voOeffn(q, B.id) : voTorn(q))); return; }
  if (k === 'd') { if (z.d) { ui.vsd = z.d; render(); } else { voZu(); render(); } return; }
  if (k === 'e') { voPip(z); return; }
  if (k === 'a') { voDo(() => { if (voWegZ(z) === false) return voErr('Hier gibt es nichts abzureißen.'); }); return; }
  if (k === 'f') { ui.vsl = null; render(); }
}
const voIm = (l, c) => (l ? voDrin(l - 1, ...c) : voBodenDa(0, ...c));
function voWegZ(z) { // ein Tipp mit dem Abreißer
  if (z.er === 'o' && z.o >= 0) { voWegO(S.vo.o[z.o]); return; } if (z.w && S.vo.w[z.w]) { const e = S.vo.w[z.w]; if (e[3]) { voGib(e[3]); e[3] = 0; } else voWegW(z.w); return; }
  const k = voKnah(z) || voKnah(z, 1); if (k) { const e = S.vo.w[k]; if (e[3]) { voGib(e[3]); e[3] = 0; } else voWegW(k); return; } const f = voK(z.e, z.cx, z.cy); if (S.vo.f[f]) { delete S.vo.f[f]; return; } return false;
}
function voStell(it, p, l) { const e = [it.id, l, Math.round(p.X), Math.round(p.Y), voRn(it, p.r), ui.vfa || 0, p.h || 0]; if (voDo(() => { if (voKaufO(it) === false) return false; S.vo.o.push(e); })) { ui.vgh = null; ui.vgk = ''; } }
