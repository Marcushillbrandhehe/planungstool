// --- Züge und U-Bahnen. Ein Zug fährt eine Folge von Feldern ab (C), s ist die Stelle seines ersten Wagens darin, gezählt in Feldern von Mitte zu Mitte.
// Am Ende der Strecke fährt er mit dem letzten Wagen voran zurück. An Bahnhöfen und Stationen hält er
const ZGA = {
  g: {n: 3, l: 0.52, hl: 24, w: 9.5, z0: 3, z1: 23, v: 1.05, halt: 4, c: '#d23b30', o: '#eceff2', f: '#2c3a4e', st: '#ffffff'},
  u: {n: 2, l: 0.5, hl: 23, w: 9, z0: 2, z1: 21, v: 0.85, halt: 3, c: '#f2b91f', o: '#f6dd8d', f: '#26314f', st: '#26314f'},
  sw: {n: 2, l: 0.5, hl: 23.500, w: 9.500, z0: 0, z1: 20, v: 1.1, halt: 3, c: '#f6f9fb', o: '#ffffff', f: '#1f3a52', st: '#3fb3ad', h: 1}
};
let stZug = [], zgSig = '', zgZu = new Set(), zgOrt = {}, zgGr = {}, zgBild = {};
function zgWagen(a, art, p, lit) { // ein Wagen mit Blickrichtung a, von schräg oben. p: gleich an diese Stelle gestellt
  const A = ZGA[art], c = Math.cos(a), s = Math.sin(a), P = (u, v, z) => [u * c - v * s, u * s + v * c, z], f = (F, n) => shade(F, 0.84 + 0.16 * Math.max(0, n[1]) / (Math.abs(n[0]) + Math.abs(n[1]))), gl = lit ? 'rgb(255,226,150)' : A.f; let t = A.h ? '' : gP(stPo(P(-A.hl - 2, -A.w - 2, 0), P(A.hl + 2, -A.w - 2, 0), P(A.hl + 2, A.w + 2, 0), P(-A.hl - 2, A.w + 2, 0)), '#1d2a20', gO(0.2));
  const E = A.hl - (A.h ? 5 : 2), ring = z => [P(-E, -A.w, z), P(E, -A.w, z), P(A.hl, -A.w * 0.55, z), P(A.hl, A.w * 0.55, z), P(E, A.w, z), P(-E, A.w, z), P(-A.hl, A.w * 0.55, z), P(-A.hl, -A.w * 0.55, z)], N = [[0, -1], [0.7, -0.7], [1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7]], U = ring(A.z0), O = ring(A.z1), h = A.z1 - A.z0;
  N.forEach((n, i) => { const w = [n[0] * c - n[1] * s, n[0] * s + n[1] * c]; if (w[0] + w[1] <= 0.02) return; const j = (i + 1) % 8, q = (r, g, z0, z1, F) => { const m = (k, y) => [U[i][0] + (U[j][0] - U[i][0]) * k, U[i][1] + (U[j][1] - U[i][1]) * k, A.z0 + h * y]; return gP(stPo(m(r, z0), m(g, z0), m(g, z1), m(r, z1)), F); };
    t += q(0, 1, 0, 1, f(A.c, w)) + q(0, 1, 0.14, 0.24, f(A.st, w)); if (i % 4 === 0) for (let k = 0; k < 4; k++) t += q(0.06 + k * 0.235, 0.24 + k * 0.235, 0.42, 0.84, gl); else t += q(0.08, 0.92, 0.42, 0.86, gl); });
  t += gP(stPo(...O), A.o) + gP(stPo(P(-9, -4, A.z1), P(9, -4, A.z1), P(9, 4, A.z1), P(-9, 4, A.z1)), shade(A.o, 0.9)) + (A.h ? [-13, 13].map(u => gL('M' + sP(...P(u, 0, A.z1)) + 'L' + sP(...P(u, 0, A.z1 + 4)), '#6b7886', 1.6)).join('') : '');
  return p ? '<g transform="translate(' + sP(...p) + ')">' + t + '</g>' : t;
}
const zgNach = (z, x, y) => (z.a === 'g' ? glNach(x, y) : uNach(x, y)), zgRi = (a, b) => STDI.findIndex(d => a[0] + d[0] === b[0] && a[1] + d[1] === b[1]);
function zgWeiter(z) { // die Strecke vor dem Zug auswürfeln, bis sie weit genug reicht oder endet
  z.ende = false; while (z.C.length - 1 < Math.ceil(z.s) + 3) { const c = z.C[z.C.length - 1], v = z.C[z.C.length - 2], b = v ? zgRi(c, v) : -1, N = zgNach(z, ...c).filter(i => i !== b); if (!N.length) { z.ende = true; return; } const i = N[Math.floor(Math.random() * N.length)]; z.C.push([c[0] + STDI[i][0], c[1] + STDI[i][1]]); }
}
const zgLang = z => (z.n - 1) * ZGA[z.art].l;
function zgWende(z) { const n = z.C.length; z.C.reverse(); z.s = n - 1 - (z.s - zgLang(z)); z.v = 0; zgWeiter(z); }
function zgOrtU(z, u) { // Ort, Richtung und Höhe an der Stelle u
  const n = z.C.length, j = Math.max(0, Math.min(n - 1, Math.round(u))), t = Math.max(0, Math.min(1, u - j + 0.5)), c = z.C[j], A = z.C[j - 1], B = z.C[j + 1]; let a = A ? zgRi(c, A) : -1, b = B ? zgRi(c, B) : -1; if (a < 0) a = b < 0 ? 0 : (b + 2) % 4; if (b < 0) b = (a + 2) % 4;
  const p = nzPkt(a, b, t), e = 0.04, q = nzPkt(a, b, Math.min(1, t + e)), r = nzPkt(a, b, Math.max(0, t - e)), unten = z.a === 'u' && stU(...c) !== 'h', h = z.a === 'g' ? (stKa(stAt(...c)) ? 3 : 0) : unten ? 0 : uHoch(c[0], c[1], a, b, t); let o = unten ? 0 : 1;
  if (!unten && z.a === 'u') { if (!uKante(c[0], c[1], a)) o = Math.max(0, Math.min(1, (t - 0.3) * 8)); if (!uKante(c[0], c[1], b)) o = Math.min(o, Math.max(0, Math.min(1, (0.7 - t) * 8))); }
  return {x: c[0] * 100 + p[0], y: c[1] * 100 + p[1], w: Math.atan2(q[1] - r[1], q[0] - r[0]), h, o, c, j};
}
function zgBeleb() {
  const B = stBoard(), sig = STN + JSON.stringify([B.t, B.u, B.b, B.sw, B.p.filter(e => e[0] === 'bahn' || e[0] === 'ubahn').map(e => e.slice(0, 4))]); if (sig === zgSig && stZug.length) return; zgSig = sig; zgZu = new Set();
  const gut = z => z.C.every((c, i) => (z.a === 'g' ? glDa(...c) : !!stU(...c)) && (!i || zgNach(z, ...z.C[i - 1]).includes(zgRi(z.C[i - 1], c)))), alt = stZug.filter(gut); stZug = [];
  const neu = (a, art, C, sig) => { const o = alt.find(z => z.a === a && z.art === art && z.C.some(c => sig.has(c.join()))); if (o) { zgWeiter(o); return o; } const z = {a, art, n: ZGA[art].n, C, s: 0, v: 0, w: 0, last: -1}; z.s = zgLang(z); zgWeiter(z); return z; };
  const halt = z => { z.H = {}; B.p.forEach((e, i) => { if (z.a === 'g' && e[0] === 'bahn') bhFelder(e).forEach(k => { z.H[k] = i; }); if (z.a === 'u' && e[0] === 'ubahn') z.H[e[1] + ',' + e[2]] = i; }); stZug.push(z); };
  if (B.p) { const y = stGlY(), da = nzSuche([[STN, y]], glNach); halt(neu('g', 'g', Array.from({length: 10}, (_, i) => [STN + 9 - i, y]), da)); }
  // jedes Netz mit zwei Stationen bekommt eine Bahn
  const weg = new Set(); B.p.filter(e => e[0] === 'ubahn' && stU(e[1], e[2])).forEach(e => { if (weg.has(e[1] + ',' + e[2])) return; const da = nzSuche([[e[1], e[2]]], uNach); da.forEach(k => weg.add(k)); if (nzAnschluss(e)) halt(neu('u', B.sw ? 'sw' : 'u', [[e[1], e[2]]], da)); });
}
function zgZiel(z) { // nächster Halt: [Stelle, Bahnhof oder -1 für das Ende der Strecke]
  const m = zgLang(z) / 2, n = z.C.length - 1, ende = z.ende ? n + 0.15 : Infinity; for (let j = Math.max(0, Math.ceil(z.s - m - 0.01)); j <= n; j++) { const h = z.H[z.C[j].join()]; if (h !== undefined && h !== z.last) return [Math.min(ende, j + m), h]; } return [ende, -1];
}
function zgTakt(dt) {
  const zu = new Set(); stZug.forEach(z => {
    const A = ZGA[z.art]; if (z.w > 0) { z.w -= dt; if (z.w <= 0 && z.um) { z.um = false; zgWende(z); z.last = z.hl; } } else {
      const [ziel, h] = zgZiel(z), d = ziel - z.s; z.v = Math.min(A.v, z.v + 0.5 * dt, Math.sqrt(Math.max(0, d) * 0.9) + 0.03); z.s += Math.min(d, z.v * dt);
      if (ziel - z.s < 0.004) { z.v = 0; z.w = A.halt; z.hl = h; if (h >= 0) z.last = h; if (z.ende && z.s >= z.C.length - 1 - 0.01) { z.um = true; if (h < 0) z.w = z.C[z.C.length - 1][0] >= STN + 5 ? 9 : 2; } }
      while (z.s - zgLang(z) > 2.6) { z.C.shift(); z.s--; } zgWeiter(z);
    }
    if (z.a === 'g') { const vor = z.w > 0.8 ? 0.45 : 1.9; for (let j = Math.max(0, Math.round(z.s - zgLang(z) - 0.3)); j <= Math.min(z.C.length - 1, Math.round(z.s + vor)); j++) if (stRd(stAt(...z.C[j]))) zu.add(z.C[j].join()); }
  });
  if (zu.size !== zgZu.size || [...zu].some(k => !zgZu.has(k))) { zgZu = zu; zgSchranke(); } stZug.forEach(zgSetz);
}
function zgSchranke() { document.querySelectorAll('#gsstage .gsw:not(.gsold) .bue').forEach(g => g.classList.toggle('zu', zgZu.has(g.dataset.bu))); }
const nzGruppe = s => { let g = zgGr[s]; if (!g || !g.isConnected) g = zgGr[s] = document.querySelector('#gsstage .gsw:not(.gsold) .st-ob ' + s); return g; };
function zgSetz(z) {
  const A = ZGA[z.art], lit = stQ.q.lit; for (let i = 0; i < z.n; i++) {
    const g = z.el && z.el[i]; if (!g) return; const u = z.s - i * A.l, o = zgOrtU(z, u), hl = A.hl / 100, a = Math.round(o.w / (Math.PI / 24)), k = z.art + ((a % 48) + 48) % 48 + stQ.q.k; if (z.k[i] !== k) { z.k[i] = k; g.innerHTML = zgBild[k] || (zgBild[k] = gsTint(zgWagen(a * Math.PI / 24, z.art, null, lit), stQ.q.k)); }
    g.setAttribute('transform', 'translate(' + gn(stX(o.x, o.y)) + ' ' + gn(stY(o.x, o.y, o.h)) + ')'); g.setAttribute('opacity', gn(o.o)); if (z.a === 'g') { (z.W = z.W || [])[i] = {el: g, tf: o.x + o.y, X: o.x, Y: o.y}; continue; }
    // Der Wagen liegt in der Gruppe des vorderen der Felder, die er berührt, so bleiben Häuser davor und Strecke darunter richtig
    let p = null, b = -1; [u - hl, u, u + hl].forEach(q => { const c = z.C[Math.max(0, Math.min(z.C.length - 1, Math.round(q)))].join(); if (zgOrt[c] !== undefined && zgOrt[c] > b) { b = zgOrt[c]; p = c; } }); const t = p && nzGruppe('[data-u="' + p + '"]'); if (t && g.parentNode !== t) t.appendChild(g); if (!t && g.parentNode) g.remove();
  }
  if (z.a === 'u' && z.el) { const L = z.el.map((g, i) => [g, z.s - i * A.l]).map(([g, u]) => { const o = zgOrtU(z, u); return [g, o.x + o.y]; }).sort((a, b) => a[1] - b[1]); if (L.length > 1 && L[0][0].parentNode && L[0][0].parentNode === L[1][0].parentNode && L[0][0].compareDocumentPosition(L[1][0]) & 2) L[0][0].parentNode.insertBefore(L[0][0], L[1][0]); }
}
function zgKick() { // nach jedem Zeichnen der Karte
  const tr = stLay('st-tr'); if (!tr || !stQ) return; zgBeleb(); zgGr = {}; zgOrt = {}; stQ.L.forEach((o, i) => { if (o.uh) zgOrt[o.uh.join()] = i; else if (o.e && o.e[0] === 'ubahn') zgOrt[o.e[1] + ',' + o.e[2]] = i; });
  stZug.forEach(z => { z.k = []; z.el = Array.from({length: z.n}, () => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); if (z.a === 'g') tr.appendChild(g); return g; }); zgSetz(z); }); zgSchranke();
}
