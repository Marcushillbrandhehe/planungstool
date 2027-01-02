// --- Züge und U-Bahnen. Ein Zug fährt eine Folge von Feldern ab (C), s ist die Stelle seines ersten Wagens darin, gezählt in Feldern von Mitte zu Mitte.
// Am Ende der Strecke fährt er mit dem letzten Wagen voran zurück. An Bahnhöfen und Stationen hält er
const ZGA = {
  g: {n: 3, l: 0.52, hl: 24, w: 9.5, z0: 3, z1: 23, v: 1.05, halt: 4.4, nase: 1.5, c: '#d23b30', o: '#eceff2', f: '#2c3a4e', st: '#ffffff'},
  u: {n: 2, l: 0.5, hl: 23, w: 9, z0: 2, z1: 21, v: 0.85, halt: 3.4, nase: 2.5, c: '#f2b91f', o: '#f6dd8d', f: '#26314f', st: '#26314f'},
  sw: {n: 2, l: 0.5, hl: 24, w: 9.5, z0: 6.5, z1: 24.5, v: 1.15, halt: 3.4, c: '#f6f9fb', o: '#ffffff', f: '#1f3a52', st: '#2fb9c9', m: 1, nase: 15}
};
let stZug = [], zgSig = '', zgZu = new Set(), zgOrt = {}, zgGr = {}, zgBild = {}, zgZeit = 0;
function zgWagen(a, art, p, lit, L, R, nei, ende) { // ein Wagen mit Blickrichtung a, von schräg oben. p: gleich an diese Stelle gestellt. L und R: nur dieser Teil schaut aus dem Tunnel, nei: Neigung
  const A = ZGA[art], c = Math.cos(a), s = Math.sin(a), P = (u, v, z) => [u * c - v * s, u * s + v * c, z + u * (nei || 0)], f = (F, n) => shade(F, 0.84 + 0.16 * Math.max(0, n[1]) / (Math.abs(n[0]) + Math.abs(n[1]))), gl = lit ? 'rgb(255,226,150)' : A.f; L = L == null ? -A.hl : L; R = R == null ? A.hl : R; const vo = R >= A.hl, hi = L <= -A.hl;
  let t = gP(stPo(P(L, -A.w - 2, 0), P(R, -A.w - 2, 0), P(R, A.w + 2, 0), P(L, A.w + 2, 0)), A.m ? '#16323f' : '#1d2a20', gO(0.2)); const E = A.hl - (A.m ? 5 : 2), er = vo ? Math.max(L, E) : R, el = hi ? Math.min(R, -E) : L, sp = A.m ? 0.42 : 0.55, bv = !vo ? 1 : ende > 1 ? 0.86 : sp, bh = !hi ? 1 : ende === 1 || ende === 3 ? 0.86 : sp; // zwischen zwei Wagen bleibt das Ende breit
  // Magnetbahn: Zwischen Fahrweg und Wagen ist Luft, darin leuchtet das Magnetfeld
  if (A.m) t += [[1.5, 0.28], [0, 0.4], [-2, 0.5]].map(([d, o], i) => gP(stPo(P(L, -A.w - d, 1 + i), P(R, -A.w - d, 1 + i), P(R, A.w + d, 1 + i), P(L, A.w + d, 1 + i)), SWL, gO(lit ? o + 0.2 : o))).join('');
  // Scheinwerfer: Nachts liegt vor dem ersten Wagen ein Lichtkegel
  if (lit && ende === 1 && vo) t += [[76, 22, 0.05], [66, 20, 0.05], [56, 17.5, 0.06], [46, 15, 0.07], [36, 12.5, 0.08], [26, 10, 0.1], [16, 7.5, 0.12]].map(([d, b, o]) => gP(stPo(P(R, -4, 1), P(R + d, -b, 1), P(R + d + 9, 0, 1), P(R + d, b, 1), P(R, 4, 1)), 'rgb(255,236,170)', gO(o))).join('');
  const nv = vo && !(ende > 1) ? A.nase : 0, nh = hi && ende !== 1 && ende !== 3 ? A.nase : 0, ring = (z, o) => [P(el + o * nh * 0.5, -A.w, z), P(er - o * nv * 0.5, -A.w, z), P(R - o * nv, -A.w * bv, z), P(R - o * nv, A.w * bv, z), P(er - o * nv * 0.5, A.w, z), P(el + o * nh * 0.5, A.w, z), P(L + o * nh, A.w * bh, z), P(L + o * nh, -A.w * bh, z)], N = [[0, -1], [0.7, -0.7], [1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7]], U = ring(A.z0, 0), O = ring(A.z1, 1), h = A.z1 - A.z0;
  N.forEach((n, i) => { const w = [n[0] * c - n[1] * s, n[0] * s + n[1] * c]; if (w[0] + w[1] <= 0.02) return; const j = (i + 1) % 8, offen = (i > 0 && i < 4 && !vo) || (i > 4 && !hi), q = (r, g, z0, z1, F) => { const m = (k, y) => [U[i][0] + (U[j][0] - U[i][0]) * k, U[i][1] + (U[j][1] - U[i][1]) * k, U[i][2] + (U[j][2] - U[i][2]) * k + h * y]; return gP(stPo(m(r, z0), m(g, z0), m(g, z1), m(r, z1)), F); };
    if (offen) return; t += q(0, 1, 0, 1, f(A.c, w)) + q(0, 1, 0.14, 0.24, f(A.st, w)); if (i % 4) { t += q(0.08, 0.92, 0.42, 0.86, gl); return; }
    for (let k = 0; k < 4; k++) { const u0 = Math.max(el, E * (-0.88 + k * 0.47)), u1 = Math.min(er, E * (-0.52 + k * 0.47)), y = n[1] * A.w; if (u1 - u0 > 1) t += gP(stPo(P(u0, y, A.z0 + h * 0.42), P(u1, y, A.z0 + h * 0.42), P(u1, y, A.z0 + h * 0.84), P(u0, y, A.z0 + h * 0.84)), gl); } });
  const d0 = Math.max(-9, L), d1 = Math.min(9, R); t += gP(stPo(...O), A.o) + (d1 > d0 ? gP(stPo(P(d0, -4, A.z1), P(d1, -4, A.z1), P(d1, 4, A.z1), P(d0, 4, A.z1)), shade(A.o, 0.9)) : '');
  // Lampen vorn weiß, hinten rot, nur an der Seite, die man sieht
  const la = (e, farbe) => [-1, 1].map(v => { const q = P(e * (A.hl - A.nase * 0.2), v * A.w * 0.36, A.z0 + h * 0.27), X = stX(...q), Y = stY(...q); return (lit ? gE(X, Y, e > 0 ? 5 : 3, e > 0 ? 4.4 : 2.6, farbe, gO(0.3)) : '') + gC(X, Y, 0.95, farbe); }).join('');
  if (c + s > 0.1 && vo && (!ende || ende === 1)) t += la(1, 'rgb(255,246,214)'); if (c + s < -0.1 && hi && (!ende || ende === 2)) t += la(-1, 'rgb(255,84,66)');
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
  const g = z.a === 'g', F = (q, t) => (g ? glPkt(c[0], c[1], a, b, t) : nzPkt(a, b, t)), e = 0.04, t1 = Math.min(1, t + e), t0 = Math.max(0, t - e), p = F(0, t), q = F(0, t1), r = F(0, t0), unten = !g && stU(...c) !== 'h', hh = t => (g ? (stKa(stAt(...c)) ? 3 : 0) : unten ? UT : uHoch(c[0], c[1], a, b, t)), l = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1;
  return {x: c[0] * 100 + p[0], y: c[1] * 100 + p[1], w: Math.atan2(q[1] - r[1], q[0] - r[0]), h: hh(t), nei: (hh(t1) - hh(t0)) / l, unten, c, j};
}
function zgSicht(z, u, o, hl) { // welcher Teil des Wagens schaut aus dem Tunnel? null: keiner
  if (z.a === 'g') return [-hl, hl]; let L = -hl, R = hl, da = !o.unten; for (let j = Math.max(0, o.j - 1); j <= Math.min(z.C.length - 1, o.j + 1); j++) { if (stU(...z.C[j]) !== 'h') continue; const v = z.C[j - 1], n = z.C[j + 1]; if (n && stU(...n) === 'u') { R = Math.min(R, (j - 0.5 + UMUND - u) * 100); da = true; } if (v && stU(...v) === 'u') { L = Math.max(L, (j + 0.5 - UMUND - u) * 100); da = true; } } return da && R - L > 3 ? [L, R] : null;
}
function zgBeleb() {
  const B = stBoard(), sig = STN + JSON.stringify([B.t, B.u, B.b, B.sw, B.p.filter(e => e[0] === 'bahn' || e[0] === 'ubahn').map(e => e.slice(0, 4))]); if (sig === zgSig && stZug.length) return; zgSig = sig; zgZu = new Set();
  const gut = z => z.C.every((c, i) => (z.a === 'g' ? glDa(...c) || !!bhDa(...c) : !!stU(...c)) && (!i || zgNach(z, ...z.C[i - 1]).includes(zgRi(z.C[i - 1], c)))), alt = stZug.filter(gut); stZug = [];
  const neu = (a, art, C, sig) => { const o = alt.find(z => z.a === a && z.art === art && z.C.some(c => sig.has(c.join()))); if (o) { zgWeiter(o); return o; } const z = {a, art, n: ZGA[art].n, C, s: 0, v: 0, w: 0, last: -1}; z.s = zgLang(z); zgWeiter(z); return z; };
  const halt = z => { z.H = {}; B.p.forEach((e, i) => { if (z.a === 'g' && e[0] === 'bahn') (bhAm(e) ? stFelder(stIt(e[0]), e[1], e[2], e[3]) : bhFelder(e)).forEach(k => { z.H[k] = i; }); const h = z.a === 'u' && uHalt(e); if (h) z.H[h.join()] = i; }); stZug.push(z); };
  if (B.p) { const y = stGlY(), da = nzSuche([[STN, y]], glNach); halt(neu('g', 'g', Array.from({length: 10}, (_, i) => [STN + 9 - i, y]), da)); }
  // jedes Netz mit zwei Stationen bekommt eine Bahn
  const weg = new Set(); B.p.forEach(e => { const h = uHalt(e); if (!h || weg.has(h.join())) return; const da = nzSuche([h], uNach); da.forEach(k => weg.add(k)); if (uVerb(e)) halt(neu('u', B.sw ? 'sw' : 'u', [h], da)); });
}
function zgZiel(z) { // nächster Halt: [Stelle, Bahnhof oder -1 für das Ende der Strecke]
  // d: am Bahnhof hält der Zug mitten zwischen dessen beiden Feldern
  const m = zgLang(z) / 2, n = z.C.length - 1, ende = z.ende ? n + 0.15 : Infinity; for (let j = Math.max(0, Math.ceil(z.s - m - 0.01)); j <= n; j++) { const h = z.H[z.C[j].join()]; if (h !== undefined && h !== z.last) { const B = z.a === 'g' && bhDa(...z.C[j]), d = !B ? 0 : j < n && bhDa(...z.C[j + 1]) === B ? 0.5 : j && bhDa(...z.C[j - 1]) === B ? -0.5 : 0; if (j + d + m < z.s - 0.01) continue; return [Math.min(ende, j + m + d), h]; } } return [ende, -1];
}
function zgTakt(dt) {
  zgZeit += dt; const zu = new Set(); stZug.forEach(z => {
    const A = ZGA[z.art]; if (z.w > 0) { z.w -= dt; if (z.w <= 0 && z.um) { z.um = false; zgWende(z); z.last = z.hl; } } else {
      const [ziel, h] = zgZiel(z), d = ziel - z.s; z.v = Math.min(A.v, z.v + 0.5 * dt, Math.sqrt(Math.max(0, d) * 0.9) + 0.03); z.s += Math.min(d, z.v * dt);
      if (ziel - z.s < 0.004) { z.v = 0; z.w = A.halt; z.hl = h; if (h >= 0) { z.last = h; zgHalt(h, z); } if (z.ende && z.s >= z.C.length - 1 - 0.01) { z.um = true; if (h < 0) z.w = z.C[z.C.length - 1][0] >= STN + 5 ? 9 : 2; } }
      while (z.s - zgLang(z) > 2.6) { z.C.shift(); z.s--; } zgWeiter(z);
    }
    if (z.a === 'g') { const vor = z.w > 0.8 ? 0.45 : 1.9; for (let j = Math.max(0, Math.round(z.s - zgLang(z) - 0.3)); j <= Math.min(z.C.length - 1, Math.round(z.s + vor)); j++) if (stRd(stAt(...z.C[j]))) zu.add(z.C[j].join()); }
  });
  if (zu.size !== zgZu.size || [...zu].some(k => !zgZu.has(k))) { zgZu = zu; zgSchranke(); } stZug.forEach(zgSetz); zgVolkTakt(dt);
}
function zgSchranke() { document.querySelectorAll('#gsstage .gsw:not(.gsold) .bue').forEach(g => g.classList.toggle('zu', zgZu.has(g.dataset.bu))); }
const nzGruppe = s => { let g = zgGr[s]; if (!g || !g.isConnected) g = zgGr[s] = document.querySelector('#gsstage .gsw:not(.gsold) .st-ob ' + s); return g; };
function zgSetz(z) {
  const A = ZGA[z.art], lit = stQ.q.lit; for (let i = 0; i < z.n; i++) {
    const g = z.el && z.el[i]; if (!g) return; const u = z.s - i * A.l, o = zgOrtU(z, u), S = zgSicht(z, u, o, A.hl), hl = A.hl / 100, a = Math.round(o.w / (Math.PI / 24)), r = v => Math.round(v / 2) * 2; g.setAttribute('opacity', S ? 1 : 0); g.tf = o.x + o.y; if (S) { const nei = Math.round(o.nei * 12) / 12, L = S[0] <= -A.hl ? null : r(S[0]), R = S[1] >= A.hl ? null : r(S[1]), k = [z.art, ((a % 48) + 48) % 48, stQ.q.k, L, R, nei, i ? i === z.n - 1 ? 2 : 3 : 1].join(); if (z.k[i] !== k) { z.k[i] = k; g.innerHTML = zgBild[k] || (zgBild[k] = gsTint(zgWagen(a * Math.PI / 24, z.art, null, lit, L, R, nei, i ? i === z.n - 1 ? 2 : 3 : 1), stQ.q.k)); } }
    g.setAttribute('transform', 'translate(' + gn(stX(o.x, o.y)) + ' ' + gn(stY(o.x, o.y, o.h + (A.m ? 0.7 * Math.sin(zgZeit * 2.4 + i) : 0))) + ')');
    if (z.a === 'g') { (z.W = z.W || [])[i] = {el: g, tf: o.x + o.y, X: o.x, Y: o.y}; let B = null; [u, u - hl, u + hl].forEach(q => { B = B || bhDa(...z.C[Math.max(0, Math.min(z.C.length - 1, Math.round(q)))]); }); const t = (B && nzGruppe('[data-g="' + B[1] + ',' + B[2] + '"]')) || stLay('st-tr'); if (t && g.parentNode !== t) t.appendChild(g); continue; } // am Bahnsteig gehört der Zug ins Bild des Bahnhofs, hinter das Glasdach
    // Der Wagen liegt in der Gruppe des vorderen der Felder, die er berührt, so bleiben Häuser davor und Strecke darunter richtig
    let p = null, b = -1; [u - hl, u, u + hl].forEach(q => { const c = z.C[Math.max(0, Math.min(z.C.length - 1, Math.round(q)))].join(); if (zgOrt[c] !== undefined && zgOrt[c] > b) { b = zgOrt[c]; p = c; } }); const t = p && nzGruppe('[data-u="' + p + '"]'); if (t && g.parentNode !== t) t.appendChild(g); if (!t && g.parentNode) g.remove();
  }
  if (z.el) z.el.slice().sort((a, b) => a.tf - b.tf).forEach((g, i, L) => { const n = L[i + 1]; if (n && g.parentNode && g.parentNode === n.parentNode && n.compareDocumentPosition(g) & 4) g.parentNode.insertBefore(g, n); });
}
// --- Leute am Bahnsteig: Sie warten, steigen ein, wenn der Zug steht, andere steigen aus und gehen zum Ausgang. Danach kommen neue
// u entlang des Gleises, v quer dazu. k Kante am Zug, w Warteplätze, a Ausgang, h Höhe
const ZGB = {bahn: {k: 73, h: 0, w: [[44, 65], [72, 63], [122, 64], [140, 62]], a: [[172, 61], [100, 61]], f: 100}, fern: {k: 33, h: ZH + 3, w: [[36, 24], [54, 21], [74, 25]], a: [[17, 16]], f: 50}, nah: {k: 67, h: ZH + 3, w: [[24, 80], [50, 84]], a: [[82, 85]], f: 50}, tief: {k: 0, h: 0, w: [], a: [[92, 93]], f: 76}};
const ZGK = ['#c65a50', '#5b8fbf', '#5fa278', '#e08b48', '#7f6bb0', '#2f3644', '#d6a03a'], ZGH = ['#eab98f', '#8a5b3c', '#6b4630', '#f2cf9f'];
let zgVolk = {}, zgVolkN = 0;
const zgMensch = (u, v, weg, warte) => { zgVolkN++; return {u, v, W: weg || [], t: warte || 0, c: ZGK[zgVolkN * 3 % 7], h: ZGH[zgVolkN % 4], n: zgVolkN}; };
function zgHalt(i, z) { // ein Zug hält am Bauwerk i
  const e = stBoard().p[i]; Object.values(zgVolk).forEach(o => { if (!e || o.i !== i) return; const A = ZGB[o.a], n = 1 + Math.floor(Math.random() * 3), aus = () => A.a[Math.floor(Math.random() * A.a.length)];
    if (o.a === 'tief' || (o.a === 'bahn' && z.a !== 'g')) { const [p, q] = o.a === 'tief' ? [[80, 48], [92, 93]] : [[172, 61], [100, 61]]; for (let k = 0; k < n; k++) o.L.push({...zgMensch(...p, [[q[0] - k * 6, q[1]]], 1 + k * 0.9), weg: 1}); o.L.push({...zgMensch(...q, [p], 0.4), weg: 1}); return; }
    o.L.forEach(m => { if (m.W.length || m.weg) return; const u = A.f + Math.sign(m.u - A.f) * Math.round(Math.abs(m.u - A.f) / 14) * 14; m.W = [[u, m.v], [u, A.k]]; m.weg = 1; m.t = 0.5 + Math.random() * 0.8; });
    for (let k = 0; k < n; k++) { const u = A.f + (Math.random() - 0.5) * (o.a === 'bahn' ? 110 : 60), a = aus(); o.L.push({...zgMensch(u, A.k, [[u, A.w[k % A.w.length][1]], a], 0.3 + k * 0.5), weg: 1}); } o.neu = z.w + 2.5 + Math.random() * 3; });
}
function zgVolkPlatz(o, m) { const q = o.x ? [m.v, m.u] : [m.u, m.v]; m.el.setAttribute('transform', 'translate(' + gn(stX(...q)) + ' ' + gn(stY(...q, ZGB[o.a].h) - (m.W.length && m.t <= 0 ? Math.abs(Math.sin(zgZeit * 9 + m.n)) * 0.5 : 0)) + ')'); m.el.setAttribute('opacity', m.t > 0 && m.weg && !m.da ? 0 : 1); }
function zgVolkEl(o, m) { if (!m.el) { m.el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); m.el.innerHTML = gsTint(stCitizen(0, 0, m.c, m.h, m.n, true), stQ.q.k); m.b = m.el.children[1]; } if (m.el.parentNode !== o.g) o.g.appendChild(m.el); zgVolkPlatz(o, m); }
function zgVolkTakt(dt) {
  for (const o of Object.values(zgVolk)) {
    if (o.neu > 0 && (o.neu -= dt) <= 0) { const A = ZGB[o.a]; A.w.forEach((w, k) => { if (o.L.some(m => m.p === k && !m.weg) || Math.random() < 0.2) return; const a = A.a[k % A.a.length]; o.L.push({...zgMensch(...a, [w], k * 0.7), p: k}); }); }
    o.L = o.L.filter(m => { if (!m.el || m.el.parentNode !== o.g) zgVolkEl(o, m); if (!m.W.length) { if (m.weg) m.el.remove(); return !m.weg; } if (m.t > 0) { m.t -= dt; if (m.t > 0) return true; m.da = 1; }
      const [u, v] = m.W[0], x = u - m.u, y = v - m.v, l = Math.hypot(x, y), s = 19 * dt; if (l <= s) { m.u = u; m.v = v; m.W.shift(); } else { m.u += x / l * s; m.v += y / l * s; } const geht = m.W.length && Math.sin(zgZeit * 14 + m.n) > 0; if (geht !== m.g) { m.g = geht; m.b.children[0].style.display = geht ? 'none' : ''; m.b.children[1].style.display = geht ? 'inline' : 'none'; } zgVolkPlatz(o, m); return true; });
  }
}
function zgVolkNeu() { // nach dem Zeichnen: Jeder Bahnsteig findet seine Leute wieder
  const alt = zgVolk, k0 = stQ.q.k; zgVolk = {}; document.querySelectorAll('#gsstage .gsw:not(.gsold) .st-ob .zgl').forEach(g => { const s = g.closest('.sto'); if (!s) return; const i = +s.dataset.i, e = stBoard().p[i], a = g.dataset.a; if (!e) return; const k = [a, g.dataset.x, ...e.slice(0, 4)].join(), v = alt[k], o = zgVolk[k] = {i, a, x: +g.dataset.x, g, L: v ? v.L : ZGB[a].w.map((w, n) => ({...zgMensch(...w), p: n})), neu: v ? v.neu : 0, k0}; g.textContent = ''; o.L.forEach(m => { if (v && v.k0 !== k0) m.el = null; else if (m.el) m.el.remove(); zgVolkEl(o, m); }); });
}
function zgKick() { // nach jedem Zeichnen der Karte
  const tr = stLay('st-tr'); if (!tr || !stQ) return; zgBeleb(); zgGr = {}; zgOrt = {}; stQ.L.forEach((o, i) => { if (o.uh) zgOrt[o.uh.join()] = i; else if (o.e && o.e[0] === 'ubahn') zgOrt[o.e[1] + ',' + o.e[2]] = i; });
  stZug.forEach(z => { z.k = []; z.el = Array.from({length: z.n}, () => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); if (z.a === 'g') tr.appendChild(g); return g; }); zgSetz(z); }); zgSchranke(); zgVolkNeu();
}
