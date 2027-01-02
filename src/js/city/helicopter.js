// --- Hubschrauber (v46): Er steht auf dem Dach vom Krankenhaus, fliegt los, wenn jemand in der Stadt Hilfe braucht, holt die Person mit dem
// Seil und bringt sie her. Er ist aus Linien und Punkten im Raum gebaut und zeigt deshalb in jede Richtung, die Nase fliegt immer voran.
// Farben: Rumpf, Streifen, Kreuz. Der kleine gelbe fliegt von Anfang an, auf der letzten Stufe kommt der große weiße
const HEF = [['#f3b52f', '#d8372b', '#ffffff'], ['#f7f8fa', '#e0483a', '#e0483a']], HEP = [62, 69, 92], HEZ = 196, HEH = 128;
// w Richtung der Nase, an: die Rotoren drehen sich, p 1: Nase im Flug nach unten. Kufen bei 0
function heBild(w, typ, K, an, p) {
  const c = Math.cos(w), s = Math.sin(w), f = HEF[typ], m = typ ? 1.38 : 1.22, P = (a, b, z) => [(a * c - b * s) * m, (a * s + b * c) * m, (z - a * (p || 0) * 0.16) * m], x = v => stX(v[0], v[1]), y = v => stY(v[0], v[1], v[2]), L = (h, d, ...v) => gL('M' + v.map(t => gn(x(t)) + ' ' + gn(y(t))).join('L'), h, d * m), O = (v, r, h, e) => gC(x(v), y(v), r * m, h, e);
  const n = c - s > 0 ? 1 : -1, weg = c + s < -0.15, quer = Math.abs(c - s) > 0.4, gl = K.lit ? STLIT : '#7fa9c6', dk = '#4c5566', ku = b => L(dk, 1.1, P(-15, b, 1), P(19, b, 1), P(25, b, 5)) + L(dk, 0.9, P(-7, b, 1), P(-5, b * 0.5, 12)) + L(dk, 0.9, P(12, b, 1), P(10, b * 0.5, 12));
  const nase = O(P(19, 0, 21), 4.7, shade(f[0], 0.94)) + O(P(23, 0, 22.5), 3.7, gl) + (weg ? '' : O(P(25, -n * 3, 26), 0.8, '#ffffff', gO(0.8)));
  const heck = L(shade(f[0], 0.86), 3.4, P(-12, 0, 24), P(-50, 0, 29)) + L(f[0], 1.8, P(-12, 0, 27), P(-50, 0, 30.5)) + gP('M' + [P(-44, 0, 29), P(-53, 0, 46), P(-60, 0, 46), P(-55, 0, 26)].map(v => gn(x(v)) + ' ' + gn(y(v))).join('L') + 'Z', f[1]) + (an ? gE(x(P(-55, n * 4, 37)), y(P(-55, n * 4, 37)), 3.6 * m, 4 * m, '#8b95a5', gO(0.5)) : '') + O(P(-55, n * 4, 37), 0.9, dk);
  const rumpf = L(shade(f[0], 0.84), 10.6, P(-9, 0, 18.5), P(14, 0, 17.5)) + L(f[0], 9.2, P(-9, 0, 21), P(14, 0, 20)) + L(f[1], 2, P(-13, n * 9, 15), P(16, n * 9, 14)) + (quer ? L(gl, 3.4, P(6, n * 9, 25), P(13, n * 9, 24.5)) : '');
  const kx = P(-7, n * 10, 24), X = x(kx), Y = y(kx), kr = !quer ? '' : gL('M' + gn(X - 1.9) + ' ' + gn(Y) + 'h3.800M' + gn(X) + ' ' + gn(Y - 1.9) + 'v3.800', f[2], 1.5), r = P(0, 0, 43), RX = x(r), RY = y(r);
  return ku(-n * 12) + (weg ? nase + rumpf + kr + ku(n * 12) + heck : heck + rumpf + nase + kr + ku(n * 12)) + L(shade(f[0], 0.76), 4.4, P(-11, 0, 33), P(4, 0, 33)) + L(dk, 1.4, P(0, 0, 35), P(0, 0, 43)) + (K.lit ? O(P(-57, 0, 47), 1.1, 'rgb(255,90,80)') : '') +
    (an ? gE(RX, RY, 42 * m * PR[4], 42 * m * PR[5], '#8b95a5', gO(0.2)) : '') + '<g transform="matrix(' + [PR[0], PR[2], -PR[1], PR[3], RX, RY].map(v => Math.round(v * 1000) / 1000).join(' ') + ')"><g' + (an ? ' class="hl-r"' : '') + '>' + gL('M' + gn(-42 * m) + ' 0H' + gn(42 * m) + 'M0 ' + gn(-42 * m) + 'V' + gn(42 * m), dk, 3.2) + '</g></g>' + gC(RX, RY, 1.5, dk);
}
// Auf dem Dach geparkt. Fliegt er gerade, blendet heMal diese Gruppe aus
const hePark = K => '<g class="klh"><g transform="translate(' + sP(...HEP) + ')">' + gE(1, 1, 15, 6, '#1d2a20', gO(0.22)) + heBild(Math.PI / 2, K.l > 1 ? 1 : 0, K, false, 0) + '</g></g>';
let heL = {};
const heKr = o => (o.e[3] & 1 ? [o.e[1] * 100 + HEP[1], o.e[2] * 100 + HEP[0], 0] : [o.e[1] * 100 + HEP[0], o.e[2] * 100 + HEP[1], Math.PI / 2]); // Landeplatz auf der Karte und Richtung beim Parken
// Wer Hilfe braucht, sitzt auf einem Feld ohne Gebäude, das von vorn gut zu sehen ist, am liebsten an einem Weg
function heZiel(o) {
  const occ = stOcc(stBoard().p), zu = (x, y) => !!occ[x + ',' + y], P = heKr(o), L = []; let sum = 0;
  for (let y = 0; y < STN; y++) for (let x = 0; x < STN; x++) {
    const c = stAt(x, y), r = stRd(c), d = Math.hypot(x * 100 + 50 - P[0], y * 100 + 50 - P[1]); if (zu(x, y) || stKa(c) || stGleis(c) || brAt(x, y) || stU(x, y) === 'h' || d < 200 || (o.z && o.z.x === x && o.z.y === y)) continue;
    const v = zu(x + 1, y + 1) ? 0.05 : zu(x + 1, y) || zu(x, y + 1) ? 0.5 : zu(x + 2, y + 2) ? 0.7 : 1, g = v * v * (d < 1100 ? 3 : 1) * ({f: 5, w: 4, s: 0.5}[r] || 1); sum += g; L.push({x, y, r, g});
  }
  let n = Math.random() * sum; const f = L.find(q => (n -= q.g) <= 0) || L[L.length - 1]; if (!f) return null; const a = f.r === 's' ? 38 : f.r ? 22 : 0;
  return {x: f.x, y: f.y, r: f.r, X: f.x * 100 + 50 + a + 6, Y: f.y * 100 + 50 + a - 6, c: STCOL[Math.floor(Math.random() * STCOL.length)], h: Math.random() < 0.5 ? '#eab98f' : '#7a4c30'};
}
// Die Person am Boden mit aufgeschürftem Knie, daneben winkt jemand. Am Radweg liegt das Rad im Gras. Füße bei 0
const heSitz = z => gE(1, 0, 5, 1.6, '#1d2a20', gO(0.22)) + gL('M-1-1.200L2.600-2.600L5-.4', '#3c4658', 1.9) + gC(2.6, -2.8, 0.9, '#d8372b') + gR(-3, -6, 3.2, 5.4, z.c, ' rx="1.300"') + gL('M-1.200-4.600L2-3', z.c, 1.2) + gC(-1.2, -7.6, 1.7, z.h);
const heWink = z => gE(0, 0, 1.9, 0.8, '#1d2a20', gO(0.22)) + gR(-1.2, -3, 2.4, 3, '#39577c', ' rx=".5"') + gR(-1.5, -6.4, 3, 3.8, '#5fa278', ' rx="1"') + '<g transform="translate(1.200 -5.600)"><g class="hl-w">' + gL('M0 0L1.800-3.800', '#5fa278', 1.1) + gC(1.9, -4.2, 0.8, z.h) + '</g></g>' + gL('M-1.400-5.400L-2.400-3', '#5fa278', 1.1) + gC(0, -7.8, 1.5, '#7a4c30');
const heRad = () => gE(-12, -1, 2.8, 1.5, 'none', ' stroke="#2f3644" stroke-width=".9"') + gE(-5.4, 1, 2.8, 1.5, 'none', ' stroke="#2f3644" stroke-width=".9"') + gL('M-12-1L-8.800-2.400L-5.400 1M-8.800-2.400L-7.400-.2L-12-1M-7-3L-5.400 1', '#d8372b', 1);
const heRet = () => gR(-1.3, -3, 2.6, 3.4, '#39404f', ' rx=".6"') + gR(-1.7, -7, 3.4, 4.6, '#ef7d2b', ' rx="1.200"') + gL('M-1.700-4.600H1.700', '#fff3bf', 0.8) + gC(0, -8.4, 1.8, '#ffffff') + gR(-1.3, -8.6, 2.6, 1, '#39404f');
const heBlase = (t, c) => { const w = t.length * 6.1 + 12; return '<g class="hl-b">' + gP('M' + gn(-w / 2 + 6) + '-21H' + gn(w / 2 - 6) + 'a6 6 0 0 1 6 6v3a6 6 0 0 1-6 6H4L0-1L-4-6H' + gn(-w / 2 + 6) + 'a6 6 0 0 1-6-6v-3a6 6 0 0 1 6-6Z', '#ffffff', ' stroke="rgba(20,26,46,.22)" stroke-width=".8"') + '<text x="0" y="-9.600" font-family="Figtree,system-ui,sans-serif" font-weight="800" font-size="11" text-anchor="middle" fill="' + c + '">' + t + '</text></g>'; };
const heG = p => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); p.appendChild(g); return g; };
function heKick() { // nach jedem Zeichnen: wer unterwegs ist, fliegt weiter
  const alt = heL; heL = {}; const lu = stLay('st-lu'), tr = stLay('st-tr'); if (gsCalm() || !lu || !tr) return; lu.textContent = '';
  stBoard().p.map((e, i) => ({e, i})).filter(o => o.e[0] === 'klinik').slice(0, 2).forEach(({e, i}, nr) => {
    const g = document.querySelector('#gsstage .gsw:not(.gsold) .st-ob .sto[data-i="' + i + '"] .klh'); if (!g) return; const k = e.slice(0, 4).join(), q = stQ.q, o = alt[k] || {ph: 'ruhe', t: 0, d: nr ? seeZu(14, 22) : seeZu(3, 5)}; Object.assign(o, {e, g, q, l: stLv(e), K: stKit(q, 0), bk: ''});
    if (!alt[k]) { const P = heKr(o); Object.assign(o, {x: P[0], y: P[1], h: HEP[2], w: P[2], s: 0, p: 0}); }
    // Wurde das Feld inzwischen bebaut, fliegt er ohne jemanden zurück
    if (o.z && o.z.da && (o.z.x >= STN || o.z.y >= STN || stOcc(stBoard().p)[o.z.x + ',' + o.z.y])) { o.z.da = false; if (['hin', 'runter', 'ab', 'halt'].includes(o.ph)) hePh(o, 'heim'); }
    o.sh = heG(tr); o.sh.innerHTML = gE(0, 0, 15, 7, '#1d2a20', gO(0.2)); o.pa = heG(tr); o.el = heG(lu); o.bu = heG(lu); o.pk = null; heL[k] = o; heMal(o);
  });
}
// Eine neue Aufgabe im Ablauf: ruhe, ruf (jemand winkt), hoch, hin, runter, ab (Seil), halt, auf, heim, sink, aus
function hePh(o, ph) {
  o.ph = ph; o.t = 0; o.a = [o.x, o.y, o.h, o.s]; const P = heKr(o), fern = p => Math.hypot(p[0] - o.x, p[1] - o.y) / 200 + 1.1;
  if (ph === 'ruf') { o.z = heZiel(o); if (o.z) o.z.da = true; }
  if (ph === 'hin') o.b = o.z ? [o.z.X, o.z.Y] : [STN * 50, STN * 50]; if (ph === 'heim') o.b = [P[0], P[1]];
  o.d = {ruhe: o.l > 1 ? seeZu(10, 18) : seeZu(20, 32), ruf: 2.6, hoch: 1.9, runter: 1.1, ab: 1.5, halt: 1.5, auf: 1.7, sink: 2, aus: 1.8}[ph] || fern(o.b);
}
const heE = u => u * u * (3 - 2 * u), heNext = {ruhe: 'ruf', ruf: 'hoch', hoch: 'hin', hin: 'runter', runter: 'ab', ab: 'halt', halt: 'auf', auf: 'heim', heim: 'sink', sink: 'aus', aus: 'ruhe'};
function heTakt(dt) {
  Object.values(heL).forEach(o => {
    o.t += dt; const u = Math.min(1, o.t / o.d), v = heE(u), mix1 = (a, b) => a + (b - a) * v, P = heKr(o); let w = null; o.p = 0;
    if (o.ph === 'hoch') { o.h = mix1(o.a[2], HEZ); if (u > 0.3) w = o.z ? Math.atan2(o.z.Y - o.y, o.z.X - o.x) : 0; }
    else if (o.ph === 'hin' || o.ph === 'heim') { o.x = mix1(o.a[0], o.b[0]); o.y = mix1(o.a[1], o.b[1]); o.h = o.a[2] + (HEZ - o.a[2]) * Math.min(1, u * 3); o.p = u > 0.06 && u < 0.86 ? 1 : 0; if (u < 0.97) w = Math.atan2(o.b[1] - o.a[1], o.b[0] - o.a[0]); }
    else if (o.ph === 'runter') o.h = mix1(o.a[2], o.z ? HEH : HEZ); else if (o.ph === 'ab') o.s = v; else if (o.ph === 'auf') o.s = 1 - v;
    else if (o.ph === 'sink') { o.h = mix1(o.a[2], HEP[2]); w = P[2]; } else if (o.ph === 'aus') o.w = P[2];
    if (w != null) { const d = Math.atan2(Math.sin(w - o.w), Math.cos(w - o.w)), m = 3 * dt; o.w += Math.abs(d) <= m ? d : Math.sign(d) * m; }
    if (o.ph === 'halt' && o.z && u > 0.5) o.z.da = false;
    if (u >= 1) hePh(o, o.ph === 'hin' && (!o.z || !o.z.da) ? 'heim' : heNext[o.ph]);
    heMal(o);
  });
}
function heMal(o) {
  const an = o.ph !== 'ruhe' && !(o.ph === 'ruf' && o.t < 0.7), X = gn(stX(o.x, o.y)), Y = gn(stY(o.x, o.y, o.h)), T = s => gsTint(s, o.q.k), sicht = (e, a) => { if (a) e.removeAttribute('visibility'); else e.setAttribute('visibility', 'hidden'); }, V = stVw(), bz = Math.max(1, Math.min(2.8, 1.05 / ((V && V.u) || 1)));
  sicht(o.g, !an); sicht(o.el, an); sicht(o.sh, an && o.h > HEP[2] + 20); o.sh.setAttribute('transform', 'translate(' + X + ' ' + gn(stY(o.x, o.y)) + ')');
  if (an) {
    const st = Math.round(o.w / (Math.PI / 16)), k = [st, o.p, o.l > 1 ? 1 : 0].join(); if (!o.el.firstChild) { o.el.innerHTML = '<g></g><g></g><g></g>'; o.hk = ''; o.sk = ''; } const [li, se, he] = o.el.children;
    if (o.hk !== k) { o.hk = k; he.innerHTML = T(heBild(st * Math.PI / 16, o.l > 1 ? 1 : 0, o.K, true, o.p)); } o.el.setAttribute('transform', 'translate(' + X + ' ' + Y + ')');
    // Seil mit der Rettungskraft, auf dem Rückweg hängt die Person mit daran. Nachts leuchtet er nach unten
    const seil = ['ab', 'halt', 'auf'].includes(o.ph), mit = o.z && !o.z.da && (o.ph === 'auf' || (o.ph === 'halt' && o.t / o.d > 0.5)), sk = seil ? (mit ? 2 : 1) : 0, hz = o.h * SC - 1;
    if (o.sk !== sk) { o.sk = sk; se.innerHTML = sk ? T(heRet() + (mit ? '<g transform="translate(3.600 .6)">' + gR(-1.2, -2.6, 2.4, 3.2, '#3c4658', ' rx=".6"') + gR(-1.5, -6.4, 3, 4.4, o.z.c, ' rx="1.100"') + gC(0, -7.7, 1.6, o.z.h) + '</g>' : '')) : ''; }
    if (seil) { const e = 3 + (hz - 3) * o.s; se.setAttribute('transform', 'translate(0 ' + gn(e) + ')'); li.innerHTML = gL('M0-3V' + gn(e - 8), o.q.lit ? '#cbd5e1' : '#4c5566', 0.7); } else li.innerHTML = '';
    const nah = o.q.lit && o.z && (seil || o.ph === 'runter'); if (nah) li.innerHTML = gP('M-2-2L-15 ' + gn(hz) + 'A15 6 0 0 0 15 ' + gn(hz) + 'L2-2Z', 'rgb(255,244,200)', gO(0.3)) + li.innerHTML;
  }
  // Person am Boden: erst zu zweit, dann bleibt nur, wer gewunken hat, und geht seiner Wege
  const z = o.z, da = !!z && o.ph !== 'ruhe' && (z.da || ['halt', 'auf'].includes(o.ph)), pk = da ? (z.da ? 2 : 1) : 0;
  if (o.pk !== pk) { o.pk = pk; o.pa.innerHTML = da ? T((z.r === 'f' ? heRad() : '') + (z.da ? heSitz(z) : '') + '<g transform="translate(8 3)">' + heWink(z) + '</g>') : ''; if (da) o.pa.setAttribute('transform', 'translate(' + gn(stX(z.X, z.Y)) + ' ' + gn(stY(z.X, z.Y)) + ')'); }
  const hilf = da && z.da && ['ruf', 'hoch', 'hin'].includes(o.ph), dank = da && !z.da, gut = !!z && !z.da && o.ph === 'aus', bk = hilf ? 'Hilfe!' : dank ? 'Danke!' : gut ? 'Geschafft!' : '', B = gut ? [o.x, o.y, HEP[2] + 48] : z ? [z.X, z.Y, 26] : null;
  if (o.bk !== bk) { o.bk = bk; o.bu.innerHTML = bk ? heBlase(bk, hilf ? '#c8323a' : '#157f3f') : ''; }
  if (bk) o.bu.setAttribute('transform', 'translate(' + gn(stX(B[0], B[1])) + ' ' + gn(stY(...B)) + ') scale(' + gn(bz * 100) / 100 + ')');
}
