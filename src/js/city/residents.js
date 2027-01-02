// Kleine Sprechblasen mit einem Bild, Spitze bei 0 0
const LBI = {
  herz: gP('M0 2.400C-3.200.2-2.800-2.200-1.200-2.200Q-.2-2.200 0-1.200Q.2-2.200 1.200-2.200C2.800-2.200 3.200.2 0 2.400Z', '#e0483a'), lach: gC(0, 0, 2.5, '#f5b301') + gC(-0.9, -0.6, 0.4, '#3a2a10') + gC(0.9, -0.6, 0.4, '#3a2a10') + gL('M-1.300.5Q0 2 1.300.5', '#3a2a10', 0.5),
  note: gE(-0.9, 1.5, 1.1, 0.85, '#39577c') + gL('M.1 1.500V-2.200L2-1.500V-.4', '#39577c', 0.6), buch: gP('M-2.600-1.600L0-1l2.600-.6v3.300L0 2.300l-2.600-.6z', '#5b8fbf') + gL('M0-1v3.300', '#ffffff', 0.5), idee: gC(0, -0.5, 1.8, '#f5b301') + gR(-0.8, 1.1, 1.6, 1.3, '#8b95a5'), tasse: gP('M-1.900-1.300h3.400v2a1.700 1.700 0 0 1-3.400 0z', '#8a5a34') + gL('M1.600-.8a.9.9 0 0 1 0 1.600', '#8a5a34', 0.5),
  stern: gP('M0-2.600L.8-.8L2.700-.7L1.200.5L1.700 2.300L0 1.300L-1.700 2.300L-1.200.5L-2.700-.7L-.8-.8Z', '#f5b301'), punkte: gC(-1.7, 0, 0.6, '#5b6472') + gC(0, 0, 0.6, '#5b6472') + gC(1.7, 0, 0.6, '#5b6472'), ball: gC(0, 0, 2.2, '#ffffff', ' stroke="#3c4658" stroke-width=".4"') + gP('M0-.9L.9-.2L.5.8H-.5L-.9-.2Z', '#3c4658'), frage: gL('M-1-1.200Q-1-2.300 0-2.300T1.100-1.200Q1.100-.4 0 .3V.9', '#5b8fbf', 0.7) + gC(0, 2.2, 0.45, '#5b8fbf'), brezel: gL('M-1.800 1.600C-3-.6-1.900-2-.7-1.400S.7 1.100 1.600 1.600M1.800 1.600C3-.6 1.900-2 .7-1.400S-.7 1.100-1.600 1.600', '#a86a2e', 0.8)
};
const lbBild = (t, K) => (LBI[t] ? '<g transform="scale(' + (K.r ? -1 : 1) + ' 1)">' + gP('M-3-10.600H3a2 2 0 0 1 2 2v3.600a2 2 0 0 1-2 2H1.300L0-1L-1.300-3H-3a2 2 0 0 1-2-2v-3.600a2 2 0 0 1 2-2Z', '#ffffff', ' stroke="rgba(20,26,46,.24)" stroke-width=".5"') + '<g transform="translate(0 -6.800)">' + LBI[t] + '</g></g>' : '<g transform="scale(' + (K.r ? -0.46 : 0.46) + ' .46)">' + heBlase(t, '#22304a').replace(' class="hl-b"', '') + '</g>');
// --- Treffpunkte, der Ablauf. Jede Person folgt ihrem eigenen Ablauf (G): eine Zahl heißt so viele Sekunden warten, eine Liste von Punkten dorthin gehen,
// eine Funktion warten, bis sie wahr ist. In lbL liegen die Szenen, die sich gerade bewegen
const lbArt = id => LB[id] || VF[id]; // VF: Szenen, die es nur in der Vorführung der Infokarte gibt
let lbL = {}, lbGr = 1; const lbFC = new Map();
const lbHaar = (c, k) => (Math.max(0, STCOL.indexOf(c)) * 5 + Math.round(k || 0)) % 6; // Haarfarbe der kleinen Leute, passend zur Jacke
const lbZ = (o, a, b) => a + o.r() * (b - a), lbW = (o, l) => l[Math.floor(o.r() * l.length)];
function lbM(o, x) { const i = Math.floor(o.r() * 1e6), n = Object.assign({x: 0, y: 0, z: 0, a: 'steh', f: o.r(), s: 1, c: STCOL[i % 7], h: LBHT[i % 4], r: i % 6, u: 0, v: 20, ga: 'geh', mensch: 1}, x); if (n.c === '#eceae4') n.c = '#4f8f86'; o.A.push(n); return n; } // jemand Neues
function lbD(o, x, y, t, ex) { const n = Object.assign({x, y, z: 0, t}, ex); o.A.push(n); return n; } // ein Ding, t Zeichnung ab 0 0
const lbE = (o, x, y, t, ex) => lbD(o, 0, 0, t, Object.assign({s: x + y}, ex)); // ein Ding, das schon an der richtigen Stelle gezeichnet ist, Tiefe wie bei x y
const lbF = (o, G) => { const f = {G}; o.F.push(f); return f; }; // ein Ablauf ohne Person
function lbB(o, n, t, d) { o.A.filter(b => b.an === n).forEach(b => { b.weg = true; }); const b = {an: n, x: n.x, y: n.y, z: 0, t: lbBild(t, o.K), k: 'b' + t, s: 9e3, bis: o.u + (d || 1.8), hz: ['sitz', 'srede', 'sdenk', 'strink', 'swink', 'szug', 'sklatsch'].includes(n.a) ? 8.6 : /^b/.test(n.a || '') ? 6.8 : 9.4}; o.A.push(b); return b; } // Sprechblase über n
const lbAus = n => { n.bl = 0.01; n.bz = 0; }, lbDa = n => { n.bl = null; }; // im Haus verschwinden, wieder herauskommen
const lbAn = (n, m) => { const d = (m.x - n.x) - (m.y - n.y); n.s = d < 0 ? -1 : 1; n.b = (m.x - n.x) + (m.y - n.y) < -Math.abs(d) * 0.6; }; // zu m schauen
function lbGeh(n, dt) { // ein Stück weiter auf dem Weg L, wahr am Ziel
  n.u += dt * n.v; for (;;) { const p = n.L[0], q = n.L[1]; if (!q) { [n.x, n.y] = p; n.z = p[2] || 0; return true; } const w = Math.hypot(q[0] - p[0], q[1] - p[1], ((q[2] || 0) - (p[2] || 0)) * 0.7), dx = q[0] - p[0] - q[1] + p[1], dy = q[0] - p[0] + q[1] - p[1];
    if (Math.abs(dx) > 1) n.s = dx < 0 ? -1 : 1; if (w > 1 && n.b !== undefined) n.b = false; if (dy < -Math.abs(dx) * 0.5 - 1) n.b = true; if (n.u < w) { const f = n.u / w; n.x = p[0] + (q[0] - p[0]) * f; n.y = p[1] + (q[1] - p[1]) * f; n.z = (p[2] || 0) + ((q[2] || 0) - (p[2] || 0)) * f; return false; } n.u -= w; n.L.shift(); }
}
function lbTu(n, dt) { // ein Schritt im Ablauf von n
  if (n.L) { if (n.ga && !n.rutscht) n.a = n.ga; if (!lbGeh(n, dt)) return; n.L = null; n.u = 0; if (n.ga && !n.rutscht) n.a = 'steh'; }
  for (let i = 0; i < 24; i++) {
    if (n.w > 0) { n.w -= dt; if (n.w > 0) return; } if (n.wenn) { if (!n.wenn()) return; n.wenn = null; } if (!n.G) return; const y = n.G.next(n); if (y.done) { n.G = null; return; }
    if (typeof y.value === 'number') n.w = y.value; else if (typeof y.value === 'function') n.wenn = y.value; else if (Array.isArray(y.value) && y.value.length) { n.L = [[n.x, n.y, n.z], ...y.value]; n.u = 0; return; } dt = 0;
  }
}
function lbSchritt(o, dt) {
  o.u += dt; const B = lbArt(o.id); if (B.takt) B.takt(o, dt); o.F.forEach(f => lbTu(f, dt)); o.F = o.F.filter(f => f.G || f.w > 0);
  [...o.A].forEach(n => { if (n.G || n.L) lbTu(n, dt); if (n.mensch) n.f = (n.f + dt * (LBTE[n.a] || 0) * (n.tp || 1)) % 1; if (n.an) { if (o.u > n.bis || n.an.weg) n.weg = true; n.x = n.an.x; n.y = n.an.y; n.z = n.an.z; } if (n.bl != null) { n.bl += dt * (n.bz == null ? 1 : n.bz) * 1.8; if (n.bl >= 1) n.bl = null; else if (n.bl <= 0) n.weg = true; } });
  if (o.A.some(n => n.weg)) o.A = o.A.filter(n => { if (n.weg && n.el) n.el.remove(); return !n.weg; });
}
function lbNeu(id, l, q, r, live, fa) { // eine Szene, die schon eine Weile läuft
  const it = stIt(id), o = {id, l, q, K: stKit(q, r), r: live ? Math.random : gRnd(97531 + l * 641 + id.length * 77), A: [], F: [], B: it.w * 100, H: it.h * 100, nacht: q.k === 'night', u: 0, live, fa}; o.U = stKitU(o.K);
  lbArt(id).neu(o, l); for (let t = lbArt(id).vor || 14; t > 0; t -= 0.1) lbSchritt(o, 0.1); return o;
}
const lbS = (o, n) => (n.s2 != null ? n.s2 : n.t != null && n.s != null ? n.s : n.x + n.y) + (lbArt(o.id).vorn && (n.s || 0) < 4e3 && lbArt(o.id).vorn(n.an || n) ? 6e3 : 0); // Tiefe, größer liegt weiter vorn
const lbSt = n => { const z = lbGr < 0.6 ? 4 : lbGr < 1 ? 6 : 8; return LBTE[n.a] ? Math.floor(n.f * z) / z : 0; };
function lbT(o, n) { // Schlüssel und Zeichnung
  if (n.t != null) return [n.k || n.t, () => (n.an || n.hell ? n.t : gsTint(n.t, o.q.k))]; const f = lbSt(n), k = [n.a, f, n.c, n.h, n.r, n.b ? 1 : 0, n.g < 1 ? 1 : 0, n.m || '', n.ho || '', n.w2 || 0, o.q.k, o.K.W ? 1 : 0].join('|');
  return [k, () => { let t = lbFC.get(k); if (!t) { if (lbFC.size > 2500) lbFC.clear(); t = gsTint(lbFig(Object.assign({}, n, {f, w: n.w2}), o.K), o.q.k); lbFC.set(k, t); } return t; }];
}
const lbTr = n => { // Stelle, dazu Blickrichtung und Größe. Leer, wenn nichts zu verschieben ist
  if (!n.mensch) return n.x || n.y || n.z || n.hz ? 'translate(' + gn(stX(n.x, n.y)) + ' ' + gn(stY(n.x, n.y, n.z) - (n.hz || 0) * (n.an && n.an.g || 1)) + ')' : ''; const g = n.g || 1, s = (n.s || 1) * g, h = lbHub({a: n.a, f: lbSt(n)}) * g;
  return 'translate(' + gn(stX(n.x, n.y)) + ' ' + gn(stY(n.x, n.y, n.z) + h) + ')' + (s === 1 ? '' : 'scale(' + gn(s) + ' ' + gn(g) + ')');
};
// Das Standbild in der Zeichnung des Bauwerks. Es ist auch die Vorschau im Shop und das Bild hinter dem Grundstück. K färbt später alles auf einmal ein
let lbBl = '';
function lbG(K, id, fa) { // Sprechblasen hängt stBau ganz am Ende an, über Lichterketten und Balken
  const o = lbNeu(id, K.l || 0, Object.assign({}, K.q, {k: K.q.k}), K.r, false, fa); const z = L => L.map((n, i) => [lbS(o, n), i, n]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, , n]) => '<g' + (lbTr(n) ? ' transform="' + lbTr(n) + '"' : '') + (n.bl != null ? ' opacity="' + n.bl.toFixed(2) + '"' : '') + '>' + (n.t != null ? n.t : lbFig(Object.assign({}, n, {f: lbSt(n), w: n.w2}), K)) + '</g>').join(''); lbBl = z(o.A.filter(n => n.an)); return '<g class="lbg">' + z(o.A.filter(n => !n.an)) + '</g>';
}
const lbGB = (id, t) => (LB[id] ? t + '<g class="lbgb">' + lbBl + '</g>' : t);
// Fertige Haltungen wandern in einen Vorrat und kommen von dort zurück, das spart dem Handy das ständige Neuzeichnen
const lbVo = new Map(); let lbVn = 0;
function lbHol(k, t) { const v = lbVo.get(k); if (v && v.length > 1) { lbVn--; return v.pop(); } if (v) return v[0].cloneNode(true); const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = t(); if (lbVn > 1800) { lbVo.clear(); lbVn = 0; } lbVo.set(k, [g.cloneNode(true)]); lbVn++; return g; }
function lbWeg(k, g) { const v = lbVo.get(k); if (v && v.length < 5) { v.push(g); lbVn++; } }
function lbMal(o) {
  o.A.forEach(n => {
    if (!n.el) { n.el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); n.ek = n.et = n.eo = null; o.neu = true; } const [k, t] = lbT(o, n); if (n.ek !== k && n.roh) { n.ek = k; n.el.innerHTML = t(); } else if (n.ek !== k) { const v = (n.t != null ? n.t : k) + '~' + o.q.k + (o.K.W ? 'w' : '') + o.K.r, g = lbHol(v, t), a = n.el.firstChild; if (a) { n.el.replaceChild(g, a); lbWeg(n.ev, a); } else n.el.appendChild(g); n.ev = v; n.ek = k; } const r = lbTr(n); if (n.et !== r) { n.et = r; if (r) n.el.setAttribute('transform', r); else n.el.removeAttribute('transform'); }
    const p = n.bl != null ? n.bl.toFixed(2) : null; if (n.eo !== p) { n.eo = p; if (p === null) n.el.removeAttribute('opacity'); else n.el.setAttribute('opacity', p); }
  });
  const L = o.A.map((n, i) => [lbS(o, n), i, n]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); for (const [g, M] of [[o.g, L.filter(e => !e[2].an)], [o.gb, L.filter(e => e[2].an)]]) { let z = null; for (let i = M.length - 1; i >= 0; i--) { const e = M[i][2].el; if (e.nextSibling !== z || e.parentNode !== g) g.insertBefore(e, z); z = e; } }
}
// Woher die Leute kommen: von einem Fußweg vorn oder rechts, sonst über den Rand
function lbTore(o) {
  if (!o.e) return [{p: [o.B * 0.36, o.H - 1]}, {p: [o.B - 1, o.H * 0.86]}]; if (o.T) return o.T; const e = o.e, [w, h] = stWh(stIt(e[0]), e[3]), L = []; for (let i = 0; i < w; i++) L.push([e[1] + i, e[2] - 1], [e[1] + i, e[2] + h]); for (let i = 0; i < h; i++) L.push([e[1] - 1, e[2] + i], [e[1] + w, e[2] + i]);
  const G = L.filter(f => stRd(stAt(f[0], f[1])) === 'w').map(f => ({f, p: seeO(e, f[0] * 100 + 50, f[1] * 100 + 50)})).filter(g => g.p[0] > o.B || g.p[1] > o.H); return (o.T = G.length ? G : [{p: [o.B * 0.36, o.H - 1]}, {p: [o.B - 1, o.H * 0.86]}]);
}
const lbRein = (o, p) => [...(p[0] >= o.B - 1 ? [[o.B - 5, Math.min(p[1], o.H - 5)], [o.B - 6, o.H - 6]] : [[Math.max(5, Math.min(o.B - 6, p[0])), o.H - 5]]), ...(lbArt(o.id).um ? lbArt(o.id).um(o) : [])]; // vom Tor auf den Platz vorn
function lbKommt(o, x) { // jemand kommt dazu, am liebsten ein Passant vom Fußweg
  const g = lbW(o, lbTore(o)), n = lbM(o, Object.assign({x: g.p[0], y: g.p[1], bl: 0, bz: 1}, x)); n.tor = g; if (STCOL.includes(n.c)) { n.h = STCOL.indexOf(n.c) % 2 ? '#eab98f' : '#7a4c30'; n.r = lbHaar(n.c); } if (!o.e || !g.f || (x && x.g)) return n;
  const v = stSim.find(v => v.a === 'w' && !(v.ru > 0) && v.x === g.f[0] && v.y === g.f[1]); if (v) { const a = stSpur('w', v.o); [n.x, n.y] = seeO(o.e, v.x * 100 + 50 + a[0], v.y * 100 + 50 + a[1]); n.c = v.c === '#eceae4' ? '#4f8f86' : v.c; n.h = STCOL.indexOf(v.c) % 2 ? '#eab98f' : '#7a4c30'; n.r = lbHaar(v.c); n.bl = null; if (v.el) v.el.remove(); stSim = stSim.filter(u => u !== v); } return n;
}
function* lbHeim(o, n) { // nach Hause, wer von einem Fußweg kam, läuft dort weiter
  const g = lbW(o, lbTore(o)); n.v = 20; n.ga = 'geh'; n.m = (n.m || '').replace(/frei|tasse/g, ''); yield [...lbRein(o, g.p).reverse(), [...g.p]]; if (g.f && o.e && stGehtA('w', ...g.f) && stSim.filter(v => v.a === 'w').length < 8 && !n.g) { const w = stWohin('w', ...g.f); if (w.length) { const d = lbW(o, w); n.weg = true; stSim.push(stPass({a: 'w', x: g.f[0], y: g.f[1], d, o: d, t: 0, c: STCOL.includes(n.c) ? n.c : STCOL[Math.floor(Math.random() * 7)], v: STSP.w, ru: 25})); return; } }
  n.bl = 0.99; n.bz = -1; yield 2;
}
// Nur was gerade zu sehen ist, bewegt sich, der Rest zeigt sein Standbild oder wartet. lbK: alles, was sich bewegen könnte
const LBMX = 16; // so viele Szenen bewegen sich höchstens zugleich, je Art drei
let lbK = [], lbAk = 0, lbSi = 0, lbMi = 0.033, lbMx = LBMX, lbKo = 0.033, lbRu = 0, lbNu = false; // lbKo: so lange dauert ein Bild, in dem sich die Szenen ändern. Ist das zu viel, laufen nur noch die lbMx in der Mitte
function lbKick() { // nach jedem Zeichnen: wer schon da war, macht weiter
  const alt = Object.assign({}, ...lbK.filter(c => c.o).map(c => ({[c.k]: c.o}))); lbK = []; lbL = {}; if (gsCalm()) return; const q = stQ.q;
  stBoard().p.forEach((e, i) => { if (!LB[e[0]]) return; const g = document.querySelector('#gsstage .gsw:not(.gsold) .st-ob .sto[data-i="' + i + '"] .lbg'), l = stLv(e), k = [...e.slice(0, 5), l, q.k, q.se].join(); if (g) lbK.push({k, e, g, l, o: alt[k], zu: true}); });
  lbSicht(99);
}
function lbSicht(neu) { // was ist im Bild? Höchstens so viele neue Szenen auf einmal
  lbSi = 0.4; const f = document.getElementById('gspan'), M = lbK.length && f && lbK[0].g.isConnected && lbK[0].g.closest('.sto').parentNode.getScreenCTM(); if (!M) return; const R = f.getBoundingClientRect(), P = (x, y, z) => [M.a * stX(x * 100, y * 100) + M.e, M.d * stY(x * 100, y * 100, z) + M.f], z = {}; let n = 0; lbGr = M.a;
  lbK.forEach(c => { // im Bild heißt laufen, knapp daneben heißt schon vorbereiten
    const [id, x, y, r] = c.e, [w, h] = stWh(stIt(id), r), d = Math.max(Math.max(0, R.left) - P(x + w, y, 0)[0], P(x, y + h, 0)[0] - Math.min(innerWidth, R.right), Math.max(0, R.top) - P(x + w, y + h, 0)[1], P(x, y, stZ(id, c.l) + 20)[1] - Math.min(innerHeight, R.bottom)); c.zu = d > 6; c.weit = d > 60; if (c.zu) c.aus = false;
  });
  if (lbKo > 0.07 && lbMx > 3) { lbMx = Math.min(lbMx, lbK.filter(c => !c.zu).length || 4) - 1; lbMx = Math.max(3, lbMx); lbKo = 0.05; lbRu = 20; } else if (lbKo < 0.045 && lbMx < LBMX && (lbRu -= 0.4) < 0) { lbMx++; lbRu = 6; }
  const mx = (Math.max(0, R.left) + Math.min(innerWidth, R.right)) / 2, my = (Math.max(0, R.top) + Math.min(innerHeight, R.bottom)) / 2, fern = c => { const [id, x, y, r] = c.e, [w, h] = stWh(stIt(id), r), p = P(x + w / 2, y + h / 2, 10); return Math.hypot(p[0] - mx, p[1] - my) - (lbL[c.k] && !c.aus ? 40 : 0); };
  lbK.filter(c => !c.weit).map(c => [fern(c), c]).sort((a, b) => a[0] - b[0]).forEach(([, c]) => { const id = c.e[0], da = lbL[c.k]; c.aus = !c.zu && ((z[id] = (z[id] || 0) + 1) > 3 || n >= lbMx); if (c.aus) c.zu = true; else if (!c.zu) n++; if (da) da.gb.setAttribute('visibility', c.aus ? 'hidden' : 'visible'); if (c.aus) return; if (da || neu-- < 1) return;
    const e = c.e, q = stQ.q, o = c.o || lbNeu(id, c.l, q, e[3] & 1, true, stIt(id).c ? (STC[stIt(id).c][e[4]] || STC[stIt(id).c][0])[1] : ''); c.o = lbL[c.k] = o; o.c = c; o.e = e; o.q = q; o.T = null; o.g = c.g; o.gb = c.g.closest('.sto').querySelector('.lbgb'); o.g.textContent = o.gb.textContent = ''; o.A.forEach(a => { a.el = null; }); lbMal(o);
  });
}
function lbTakt(dt) { // sind viele Szenen im Bild, ist alles klein oder kommt das Gerät nicht nach, rechnen alle seltener, dafür gemeinsam
  if ((lbSi -= dt) <= 0) lbSicht(1); lbMi += (dt - lbMi) * 0.05; if (lbNu) { lbKo += (dt - lbKo) * 0.15; lbNu = false; } const L = Object.values(lbL).filter(o => !o.c.zu); lbAk += dt; if (lbAk < (lbGr < 0.5 ? 0.2 : lbMi > 0.05 || lbGr < 0.75 ? 0.1 : L.length > 5 || lbMi > 0.042 ? 0.066 : 0) - 0.004) return;
  const d = Math.min(0.24, lbAk); lbAk = 0; lbNu = L.length > 0; L.forEach(o => { for (let r = d; r > 0.001; r -= 0.08) lbSchritt(o, Math.min(r, 0.08)); lbMal(o); });
}
// --- Café und Bäckerei: Zwei verabreden sich, begrüßen sich, werden bedient und reden. T Tische, da die Tür, allein: auf Stufe 1 kommt nur jemand für sich
const LBPL = [[-9, 9], [9, -9]]; // zwei Stühle an einem Tisch, im Bild links und rechts
const lbTasse = (K, s) => gR(s * 1.9 - 0.7, -0.9, 1.4, 1.2, '#ffffff', ' rx=".3"') + gE(s * 1.9, -0.8, 0.55, 0.25, '#6b4a34') + (K.W || K.q.se === 'autumn' ? gL('M' + gn(s * 1.9) + '-1.700q.5-.7 0-1.300t0-1.200', '#ffffff', 0.3, gO(0.8)) : '');
function lbTisch(o, t) { // Tisch mit Schirm und dem, was darauf steht
  const K = o.K, x = t.p[0], y = t.p[1]; const auf = (t.ware ? gE(-1.9, 0, 0.1, 0.1, '#ffffff') : '') + (t.ware & 1 ? lbTasse(K, -1) + (t.solo ? '' : lbTasse(K, 1)) : '') + (t.ware & 2 ? (t.brez ? gE(0, 0.2, 1.5, 0.6, '#dfe4ea') + gL('M-.8.1C-1.200-.7-.7-1-.2-.7S.3.200.7.1M.8.1C1.200-.7.7-1 .2-.7S-.3.200-.7.1', '#a86a2e', 0.4) : gE(0, 0.3, 1.4, 0.6, '#dfe4ea') + gP('M-1-.1l1.800-.9v1.100l-1.800.5z', '#e8879c') + gP('M-1-.1l1.800-.9.2.2-1.700 1z', '#fff4e4')) : '') + (o.K.lit ? gE(0, -0.6, 6, 4.4, 'url(#hg-stg)', gO(0.8)) + gR(-0.25, -1.2, 0.5, 1, '#fffdf4') + gC(0, -1.5, 0.4, 'rgb(255,214,102)') : '');
  t.it.k = 'ti' + t.ware + t.i; t.it.t = gE(0, 0, 3.8, 1.5, '#1d2a20', gO(0.16)) + gL('M0 0V-3', '#6b7482', 0.9) + gE(0, -3.2, 3.3, 1.5, '#f4efe4', ' stroke="#cfc6b4" stroke-width=".3"') + '<g transform="translate(0 -3.200)">' + auf + '</g>' + (t.schirm ? gL('M0-3.200V-10.500', '#6b7482', 0.6) : '');
}
const lbStuhl = d => gL('M-1.100 0v-2.200M1.100 0v-2.200', '#6b4a2e', 0.5) + gR(-1.4, -2.7, 2.8, 0.8, '#b07b48', ' rx=".3"') + gL('M' + d * -1.3 + '-2.600v-2.600', '#8a5a34', 0.6);
function lbGastro(o, T, tuer, x) {
  o.kell = false; o.TI = T.map((p, i) => { const t = {p, i, ware: 0, ph: '', da: 0, schirm: x.schirm && x.schirm[i], brez: x.brez, solo: x.allein}; t.it = lbD(o, p[0], p[1], ''); lbTisch(o, t); t.it.s = p[0] + p[1]; if (t.schirm) lbE(o, p[0], p[1], o.K.cone(p[0], p[1], 13, 27, 9, t.schirm), {s: p[0] + p[1] + 0.1}); LBPL.forEach((q, j) => { if (!j || !x.allein) lbD(o, p[0] + q[0], p[1] + q[1], lbStuhl(j ? -1 : 1), {s: p[0] + p[1] - 1}); }); lbF(o, lbTischG(o, t, tuer, x)); return t; });
}
function* lbGast(o, t, i, n) { // kommt, setzt sich, geht wieder
  const q = LBPL[i], P = [t.p[0] + q[0], t.p[1] + q[1]], vor = [P[0] + (i ? 5 : -1), P[1] + (i ? 1 : 6)]; yield [...lbRein(o, [n.x, n.y]), vor]; n.nah = true; if (i && t.g[0]) { n.s = -1; yield () => t.gruss; n.a = 'wink'; yield 1.2; }
  yield [P]; n.b = false; n.s = i ? -1 : 1; n.a = 'sitz'; n.s2 = t.p[0] + t.p[1] + 0.5; t.da++; yield () => t.ph === 'geht'; if (i) yield 0.6; n.s2 = null; n.a = 'steh'; yield [vor]; t.da--; if (!t.solo) { const m = t.g[1 - i]; lbAn(n, m); n.a = 'wink'; yield 1.5; } yield* lbHeim(o, n);
}
function* lbTischG(o, t, tuer, x) {
  yield lbZ(o, 0, 1.5) + t.i * 5; const alle = t.solo ? 1 : 2, reden = ['punkte', 'lach', 'buch', 'note', 'idee', 'ball', x.brez ? 'brezel' : 'tasse', 'stern'];
  for (;;) {
    Object.assign(t, {ph: '', da: 0, g: [], gruss: false}); const a = lbKommt(o); t.g.push(a); a.G = lbGast(o, t, 0, a); let b = null;
    if (!t.solo) { yield lbZ(o, 1.5, 4); b = lbKommt(o); if (b.c === a.c) b.c = a.c === '#5b8fbf' ? '#e08b48' : '#5b8fbf'; t.g.push(b); b.G = lbGast(o, t, 1, b); yield () => t.da > 0 && b.nah; a.a = 'swink'; t.gruss = true; lbB(o, a, 'herz', 1.6); yield 1.6; a.a = 'sitz'; }
    yield () => t.da === alle; yield lbZ(o, 0.6, 1.6); yield () => !o.kell; o.kell = true; // bedient wird immer nur ein Tisch
    const k = lbM(o, {x: tuer[0], y: tuer[1], bl: 0, c: x.brez ? '#f7f3ea' : '#2f3644', m: 'frei schurz' + (x.brez ? ' koch' : ''), v: 24}), hin = [t.p[0] + 3, t.p[1] - 15], weg = [[tuer[0], tuer[1] + 7], hin]; k.G = (function* () {
      yield weg; k.b = false; lbAn(k, a); k.a = 'rede'; k.m += ' zettel'; if (!t.solo) a.a = 'srede'; yield 1.8; a.a = 'sitz'; k.m = k.m.replace(' zettel', ''); yield [weg[0], tuer]; lbAus(k); yield 1.6; lbDa(k); k.m += ' tablett voll'; k.ga = 'geh'; yield weg; k.a = 'trag'; yield 0.5; t.ware = 1; lbTisch(o, t); k.m = k.m.replace(' voll', ''); yield 0.4; if (o.l > 1 || x.brez) { t.ware = 3; lbTisch(o, t); } k.a = 'steh'; yield 0.4; o.kell = false; yield [weg[0], tuer]; k.bl = 0.99; k.bz = -1; yield 2;
    })(); yield () => t.ware > 0; yield 0.8;
    for (let i = 0, n = 5 + Math.floor(o.r() * 4); i < n; i++) { // abwechselnd reden, zuhören, trinken, lachen
      if (t.solo) { a.m = 'frei buch'; a.a = i % 3 === 2 ? 'strink' : 'sitz'; yield lbZ(o, 2.4, 3.6); continue; } const [r, z] = i % 2 ? [b, a] : [a, b], was = lbW(o, reden); r.a = 'srede'; z.a = lbW(o, ['sitz', 'strink', 'sdenk']); lbB(o, r, was, 2.2); yield lbZ(o, 2.2, 3); r.a = 'sitz'; if (was === 'lach' || o.r() < 0.35) { lbB(o, z, 'lach', 1.3); z.a = 'sitz'; yield 1.1; }
    }
    a.m = a.m || ''; a.m = a.m.replace('buch', ''); t.g.forEach(n => { n.a = 'sitz'; }); t.ph = 'geht'; yield () => t.da < 1; t.ware = 0; lbTisch(o, t); yield lbZ(o, 5, 9);
  }
}
LB.cafe = {vor: 26, neu(o, l) { const c = o.K.W ? '#f4f8fb' : o.fa || '#5b8fbf'; lbGastro(o, l ? [[29, 73], [70, 76]] : [[29, 73]], [51, 53], {allein: !l, schirm: l < 2 ? [c, mix(c, '#ffffff', 0.4)] : null}); }};
LB.baeck = {vor: 26, neu(o, l) {
  const tu = l > 1 ? [54, 72] : [57, 72]; if (l) lbGastro(o, [[23, 86], [81, 85]], tu, {brez: true, schirm: l < 2 ? ['#d58b3e', '#f4efe4'] : null});
  lbF(o, (function* () { yield lbZ(o, 2, 5); for (;;) { // wer nur Brot holt
    const n = lbKommt(o); n.G = (function* () { yield [...lbRein(o, [n.x, n.y]), [tu[0], 94], tu]; lbAus(n); yield lbZ(o, 2.5, 4.5); lbDa(n); n.m = 'tuete'; if (l && o.r() < 0.5) lbB(o, n, 'brezel', 1.8); yield [[tu[0], 90]]; yield* lbHeim(o, n); })(); yield lbZ(o, 9, 16);
  } })());
}};
