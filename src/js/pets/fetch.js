// --- Werfen (v54, 2026-12-24): Eine Runde hat WUN Würfe. wuPlan baut daraus die Abschnitte für beide Hunde und den Weg jedes Balls, abgespielt wird
// das wie beim Spielen (spStand, spHund). Dieselbe Saat ergibt immer denselben Ablauf: Schaltet man die Maschine mittendrin aus, entsteht der Plan neu
// mit so vielen Würfen, wie schon geflogen sind. Alles davor bleibt gleich, danach gehen die Hunde an ihren Platz.
// WUM so weit liegt das Maul vor der Mitte des Hundes, wenn er den Ball in den Trichter gibt, WUK Maul am Kopf und Größe, WUV die Arten der Würfe
const WUN = 5, WUM = {a: 37.6, b: 40.4}, WUK = {a: [16, -32, 28, -6, GHU.a], b: [17, -34, 26, -4, GGO.a]}, WUV = [['lauf', 'fang', 'lauf', 'fang', 'lauf'], ['lauf', 'fang', 'zwei', 'lauf', 'fang'], ['fang', 'lauf', 'fang', 'lauf', 'zwei'], ['lauf', 'zwei', 'fang', 'lauf', 'fang']];
// Rohrpost: so lange nach dem Loslassen kommt der Ball unten ins Rohr, und so lange ist er darin unterwegs
const WUZ = [0.3, 0.66];
let wuD = 0, wuF = 0, klW = 0;
// o: a0, b0 Orte jetzt, ha, hb Plätze danach, F Trichter, M Mündung, y Boden der Maschine, s Saat, f wer zuerst holt, n Würfe, aus Zeit des Ausschaltens
function wuPlan(o) {
  const z = gRnd(o.s), ak = (k, p, ye) => p && {k, t: 0, x: p[0], y: p[1], l: [], r: 1, ye}, A = ak('a', o.a0, 406.5), B = ak('b', o.b0, 410.5), D = B ? [A, B] : [A], w = [], f = [], wu = [], lo = [], bo = 411;
  const st = (k, t, x, n) => f.push({t, x, y: k.ye, n: n || 1});
  const go = (k, x, v, e) => { const w0 = Math.abs(x - k.x); if (w0 < 3 && !(e && e.y != null)) return; const y = e && e.y != null ? e.y : k.ye, r = Math.sign(x - k.x) || 1, hop = e && e.hop, ta = hop ? 0 : Math.min(0.3, w0 / v * 0.6), td = hop || (e && e.td === 0) ? 0 : Math.min(0.34, w0 / v * 0.6), d = Math.max(0.12, w0 / v + (ta + td) / 2); if (v > 190 && !hop) { st(k, k.t + 0.04, k.x - r * 16); if (td) st(k, k.t + d - td * 0.7, x + r * 6, 1.3); } if (hop) st(k, k.t + d, x, 1.2); k.l.push(Object.assign({t: k.t, d, x0: k.x, x1: x, y0: k.y, y1: y, p: 'run', r, v}, e, {ta, td})); k.t += d; k.x = x; k.y = y; k.r = r; };
  const ha = (k, d, p, r, e) => { if (d <= 0) return; k.l.push(Object.assign({t: k.t, d, x0: k.x, x1: k.x, y0: k.y, y1: k.y, p, r: r || k.r}, e)); k.t += d; k.r = r || k.r; }, bis = (k, t, p, r, e) => ha(k, t - k.t, p, r, e);
  const sag = (k, t, d, tx) => w.push({k: k.k, t, d, tx}), vor = k => o.F[0] - WUM[k.k], hin = o.F[0] - 95;
  // Den Ball zum Trichter tragen und hineingeben
  const geben = (k, b) => { ha(k, 0.16, 'st', 1, {bl: 1}); go(k, vor(k), 190, {bl: 1}); ha(k, 0.72, 'geb', 1, {bl: 1}); b.da = k.t - 0.72 + 0.36; };
  // Ein Ball, der aufspringt und ausrollt: bei X bleibt er liegen. T ist die Zeit bis zum ersten Aufkommen
  const roll = (L, X) => { const X1 = X + 108, T = 0.72 + (o.M[0] - X1) * 0.0011; return {t: L, l: [[o.M[0], o.y, X1, bo, T, 40 + (o.M[0] - X1) * 0.12], [X1, bo, X1 - 58, bo, 0.52, 21], [X1 - 58, bo, X1 - 86, bo, 0.3, 6], [X1 - 86, bo, X, bo, 0.55, 0]], ru: L + T + 1.37}; };
  const holen = (k, b, X) => { b.k = k.k; const zi = X + 35, v = Math.max(140, Math.min(250, Math.abs(k.x - zi) / Math.max(0.5, b.ru - 0.15 - k.t - 0.32))); go(k, zi, v); bis(k, b.ru - 0.1, 'st', -1); b.weg = k.t + 0.2; ha(k, 0.52, 'auf', -1, {fa: 0.2}); };
  // Zusammenkommen: einer am Trichter, der andere dahinter
  sag(A, 0.1, 0.7, 'Wuff!'); D.forEach((k, i) => { const x = i ? hin : vor(k); ha(k, 0.2 + i * 0.15, 'st', x < k.x ? -1 : 1); go(k, x, Math.abs(x - k.x) > 70 ? 190 : 105); });
  const V = WUV[B ? 1 + o.s % 3 : 0]; let ab = Math.max(...D.map(k => k.t));
  for (let i = 0; i < o.n; i++) {
    const L = Math.max(...D.map(k => k.t)) + (i ? 0.62 : 0.95) + z() * 0.4, H = B && (i + o.f) % 2 ? B : A, N = B ? (H === A ? B : A) : null, r1 = z(), r2 = z(), r3 = z(), v = V[i]; wu.push(L);
    if (r3 < 0.55) sag(r1 < 0.5 || !B ? A : B, L - 0.55, 0.6, r2 < 0.5 ? 'Wuff!' : 'Wau!');
    if (v === 'zwei') { // zwei Bälle kurz hintereinander: der hintere Hund holt den weiten, der vordere den nahen
      const P1 = A.x > B.x ? A : B, P2 = P1 === A ? B : A, X = 300 + r1 * 34, Y = 424 + r2 * 40, b1 = roll(L, X), b2 = roll(L + 0.55, Y); lo.push(b1, b2);
      bis(P2, L + 0.24, 'erw', 1); holen(P2, b1, X); bis(P1, L + 0.8, 'erw', 1); holen(P1, b2, Y); geben(P1, b2); go(P1, hin, 120);
      ha(P2, 0.16, 'st', 1, {bl: 1}); go(P2, hin - 34, 200, {bl: 1}); bis(P2, P1.t - 0.4, 'st', 1, {bl: 1}); go(P2, vor(P2), 130, {bl: 1}); ha(P2, 0.72, 'geb', 1, {bl: 1}); b1.da = P2.t - 0.36;
    } else {
      let b, halt;
      if (v === 'fang') { // im Sprung aus der Luft
        const an = Math.max(458, H.x - (195 + r1 * 40) * 0.764), s = an - 536, V0 = (H.x - an) / 0.764; b = {t: L, k: H.k, fg: 1, l: [[o.M[0], o.y, 500 + s, bo, 1, 62 + r2 * 14], [500 + s, bo, 380 + s, bo, 0.8, 68]]}; lo.push(b); bis(H, L + 0.25, 'erw', 1); go(H, an, V0, {td: 0}); b.weg = H.t + 71.4 / 215; go(H, an - 140, 215, {hop: 27, fang: 1}); go(H, an - 164, 120, {bl: 1}); halt = an - 60;
      } else { const X = 306 + r1 * 118; b = roll(L, X); lo.push(b); bis(H, L + 0.24, 'erw', 1); holen(H, b, X); halt = X + 128; }
      // Der andere rennt ein Stück mit, bellt und geht vor dem Holer zurück an den zweiten Platz
      if (N) { bis(N, L + 0.4, 'erw', 1); if (halt < N.x - 40) go(N, halt, 210); bis(N, H.t - 0.25, r2 < 0.5 ? 'bow' : 'st', -1); if (r2 < 0.6) sag(N, N.t - 0.75, 0.7, 'Wuff!'); go(N, hin, 200); }
      geben(H, b); ha(H, 0.12, 'st', 1);
    }
    ab = Math.max(...D.map(k => k.t));
  }
  // Nach Hause. Nach dem Ausschalten erst, wenn der letzte Ball zurück ist
  const hm = Math.max(ab, o.aus || 0) + 0.1; D.forEach((k, i) => { bis(k, hm + 0.2 + i * 0.25, 'st', 1); const p = i ? o.hb : o.ha; go(k, p[0], 90, {y: p[1]}); }); const e = Math.max(...D.map(k => k.t), ...lo.map(b => b.da + WUZ[0] + WUZ[1])) + 0.4; D.forEach(k => bis(k, e, 'sit', 1));
  const P = {d: e, a: A.l, b: B ? B.l : null, w, f, ball: null, herz: null, wurf: 1, wu, lo, o, ab};
  // Beim Fangen geht der zweite Bogen des Balls genau durch die Stelle, an der dann das Maul ist
  for (const b of lo) if (b.fg) { const m = wuMaul(spStand(P, b.k, b.weg), b.k), g = b.l[1], v = (b.weg - b.t - b.l[0][4]) / g[4]; g[2] = g[0] + (m[0] - g[0]) / v; g[5] = (bo - m[1]) / (4 * v * (1 - v)); }
  return P;
}
// Haltungen: warten und zur Maschine hinaufschauen, den Ball aufheben, ihn in den Trichter geben
const WUH = {
  erw(o, t, P, wd) { const h = Math.max(0, Math.sin((t + (o.g.x0 % 7) * 0.3) * 6.6)), g = Math.min(1, o.z * 3); P.j = [0, -2.2 * h * g, -5 * h * g, -15, -3, 1, 1 + 0.015 * h]; P.k = -15 * g + 5 * h * g; P.m = 15 + 4 * h; P.t = wd * 21; P.o = -5 * g + 9 * h; P.l = [4 * h * g, 4 * h * g, (-9 - 6 * h) * g, (5 + 9 * h) * g]; return P; },
  auf(o, t, P, wd) { const g = o.g, e = Math.sin(Math.PI / 2 * Math.min(1, o.z / 0.16)) * Math.min(1, Math.max(0, (g.d - o.z) / 0.18)); P.j = [-2 * e, 0.5 * e, 16 * e, -14, -6, 1, 1]; P.k = 34 * e; P.m = o.z < g.fa ? 26 * Math.min(1, o.z / 0.1) : 6; P.t = -8 * e + wd * 16; P.o = 14 * e; P.l = [-16 * e, -16 * e, -50 * e, -34 * e]; return P; },
  geb(o, t, P, wd) { const e = Math.sin(Math.PI / 2 * Math.min(1, o.z / 0.2)) * Math.min(1, Math.max(0, (o.g.d - o.z) / 0.2)); P.j = [1.5 * e, 0, 2.5 * e, -14, -6, 1, 1]; P.k = 20 * e; P.m = o.z < 0.36 ? 6 : 24 - 40 * Math.min(0.3, o.z - 0.36); P.t = wd * 24; P.o = 9 * e; P.l = [-2.5 * e, -2.5 * e, -7 * e, -2.5 * e]; return P; }
};
// Wo das Maul im Bild ist, Unterkante eines Balls darin
function wuMaul(o, k) {
  const K = WUK[k], dr = (x, y, w, a, b) => { const c = Math.cos(w * Math.PI / 180), s = Math.sin(w * Math.PI / 180); x -= a; y -= b; return [a + x * c - y * s, b + x * s + y * c]; }, j = o.q.j;
  let p = dr(K[2], K[3], o.q.k, 0, 0); p = dr((p[0] + K[0]) * j[5], (p[1] + K[1]) * j[6], j[2], j[3], j[4]); return [o.x + o.fm * (p[0] + j[0]) * K[4], o.y - o.h + (p[1] + j[1]) * K[4] + 4.6];
}
// Ein Ball zur Zeit t: fliegt und rollt, steckt im Maul, fällt in den Trichter. h Höhe über dem Boden, g Größe
function wuOrt(P, b, t, z) {
  const F = P.o.F; if (t < b.t || t > b.da + 0.17) return null;
  const flug = () => { let k = b.t; for (const s of b.l) { if (t < k + s[4]) { let u = (t - k) / s[4]; const y = s[1] + (s[3] - s[1]) * u, h = (s === b.l[0] ? (P.o.y - P.o.M[1] - 4.6) * (1 - u) : 0) + 4 * s[5] * u * (1 - u); if (!s[5]) u = 1 - (1 - u) * (1 - u); return {x: s[0] + (s[2] - s[0]) * u, y, h, g: klNah(y)}; } k += s[4]; } const s = b.l[b.l.length - 1]; return {x: s[2], y: s[3], h: 0, g: 1}; };
  if (t >= b.da) { const a = wuMaul(spStand(P, b.k, b.da), b.k), v = (t - b.da) / 0.17; return {x: a[0] + (F[0] - 0.5 - a[0]) * v, y: F[1], h: F[1] - a[1] - (F[1] - 17.5 - a[1]) * v * v, g: 1 - 0.25 * v * v, m: 1, o: v < 0.55 ? 1 : (1 - v) / 0.45}; }
  if (t >= b.weg) { const s = z[b.k], a = wuMaul(s, b.k), m = {x: a[0], y: s.y, h: s.y - a[1], g: 1, m: 1}, v = (t - b.weg) / 0.08; if (v >= 1) return m; const f = flug(); return {x: f.x + (m.x - f.x) * v, y: f.y + (m.y - f.y) * v, h: f.h + (m.h - f.h) * v, g: 1, m: 1}; }
  return Object.assign(flug(), {w: (t - b.t) * -540});
}
const wuGeht = q => wuDa(q) && wuAn(), wuDa = q => !!q && !q.who && q.own('wurf') && q.own('dog') && (!q.o('dog2') || q.own('dog2')) && huMode(q) === 'go' && !gsCalm() && !fwMe();
// Läuft gerade etwas, bei dem die Katze nicht durch die Klappe soll? Beim Bällewerfen darf sie
const spEng = () => !!spS && !spS.p.wurf;
function wuStart() {
  const w = document.querySelector('#gsstage .gsw:not(.gsold)'), a = w && w.querySelector('.gs-hu.go'), b = w && w.querySelector('.gs-hg.hgo'), q = huQ; if (!a || spS || !spDa() || !wuGeht(q) || (q.own('dog2') && !b)) return false;
  const O = wuO(q), W = WUA.an * Math.PI / 180, M = [O[0] + WUR[0] - Math.cos(W) * WUL, O[1] + WUR[1] - Math.sin(W) * WUL];
  spS = {t: performance.now() / 1000, p: wuPlan({a0: spWo(a), b0: b ? spWo(b) : null, ha: huH(q), hb: GGO.h, F: wuT(q), M, y: O[1], s: 1 + Math.floor(Math.random() * 1e6), f: wuF++ % 2, n: WUN, aus: null})}; huSwap(); return true;
}
// Während einer Runde: Bälle auf der Wiese, dazu Rückstoß, Lampe, Behälter und Rohrpost an der Maschine
function wuBild(w, h, P, t, z, u) {
  const N = P.lo.filter(b => t >= b.t - 0.7 && t < b.da + 2);
  h.querySelectorAll('.sp-b').forEach((e, i) => { const b = N.filter(b => P.lo.indexOf(b) % 2 === i && t <= b.da + 0.17)[0], B = b && wuOrt(P, b, t, z), o = B ? (B.o == null ? 1 : gn(B.o)) : 0; if (e.wuO !== o) { e.wuO = o; e.style.opacity = o; } if (!B) return; const E = e.wuE || (e.wuE = [e.querySelector('.sp-z'), e.querySelector('.sp-s')]); e.style.transform = u(B.x, B.y - B.h) + (B.g < 1 ? ' scale(' + Math.round(B.g * 100) / 100 + ')' : ''); e.classList.toggle('m', !!B.m); spTr(E[0], 'rotate(' + Math.round(B.w || 0) + ' 0 -4.6)'); if (!B.m) spTr(E[1], 'translate(0 ' + gn(B.h / B.g) + ') scale(' + Math.round(100 * (1 - B.h / 260)) / 100 + ')'); });
  const e = w.querySelector('.gs-wu'); if (!e) return; const E = e.wuE || (e.wuE = ['wu-s', 'wu-k', 'wu-g', 'wu-p', 'wu-w'].reduce((a, c) => (a[c] = e.querySelector('.' + c), a), {b: [...e.querySelectorAll('.wu-b')], t: [...e.querySelectorAll('.wu-t')]})), n = v => Math.round(v * 100) / 100, op = (g, v) => { if (g.wuO !== v) { g.wuO = v; g.setAttribute('opacity', v); } };
  let x = 0, k = 0, l = 0, p = -1, weg = 0;
  for (const b of N) {
    const a = t - b.t, an = t - (b.da + WUZ[0] + WUZ[1]); if (a >= 0 && an < 0) weg++;
    if (a < 0 && a > -0.6) { const v = 1 + a / 0.6; x -= 4 * v * v; k += 0.5 * v * Math.sin(t * 70); l = Math.max(l, Math.sin(a * 31) > 0 ? 1 : 0.15); }
    if (a >= 0 && a < 0.7) { x -= 9 * Math.exp(-8 * a) * Math.cos(20 * a); k += 1.8 * Math.exp(-6 * a) * Math.cos(34 * a); l = Math.max(l, 1 - a / 0.7); if (a < 0.42) p = a / 0.42; }
    if (an >= 0 && an < 0.6) k -= 2.2 * Math.exp(-7 * an) * Math.cos(26 * an);
  }
  spTr(E['wu-s'], 'translate(' + n(x) + ' 0)'); spTr(E['wu-k'], 'translate(0 ' + n(k) + ')'); op(E['wu-g'], n(l)); op(E['wu-p'], p < 0 ? 0 : n(0.9 * (1 - p))); if (p >= 0) spTr(E['wu-p'], 'translate(' + n(WUL + 3 + 13 * Math.sqrt(p)) + ' 0) scale(' + n(0.45 + 0.95 * Math.sqrt(p)) + ')');
  E.b.forEach((g, i) => op(g, i >= E.b.length - weg ? 0 : 1));
  E.t.forEach((g, i) => { const b = N.filter(b => P.lo.indexOf(b) % 2 === i && t >= b.da + WUZ[0] && t < b.da + WUZ[0] + WUZ[1])[0]; op(g, b ? 1 : 0); if (!b) return; const v = (t - b.da - WUZ[0]) / WUZ[1], L = E.L || (E.L = E['wu-w'].getTotalLength()), q = E['wu-w'].getPointAtLength(L * v * (0.55 + 0.45 * v)); spTr(g, 'translate(' + n(q.x) + ' ' + n(q.y) + ') rotate(' + Math.round(v * 500) + ')'); });
}
// Fliegt gerade ein Ball? Dann schaut die Katze hinterher
const wuFlug = now => { const P = spS && spS.p.wurf && spS.p, t = P && now - spS.t; return !!P && P.lo.some(b => t > b.t && t < b.weg); };
// Ein- und Ausschalten: durch einen Tipp auf die Maschine oder auf ihrer Karte. Das Bild bleibt stehen, nur Rohr und Lampe bewegen sich
const wuWort = an => (an ? 'Ausschalten' : 'Einschalten');
function wuSatz(an) {
  if (!an) return 'Die Ballwurfmaschine ist aus.'; const m = huQ ? huMode(huQ) : '', zw = owns('dog2'), P = spS && !spS.p.wurf && spS.p;
  return 'Die Ballwurfmaschine ist an. ' + (m === 'wau' ? 'Sobald das Wildschwein weg ist, fliegen wieder Bälle.' : m === 'nap' ? 'Nachts ' + (zw ? 'schlafen deine Hunde' : 'schläft dein Hund') + ', am Morgen fliegen wieder Bälle.' : gsCalm() ? 'Dein Gerät zeigt keine Bewegungen, deshalb bleiben die Bälle liegen.' : P ? (P.haus ? 'Sobald ' + (P.wer === 'ab' ? 'deine Hunde' : zw ? 'beide Hunde' : 'dein Hund') + ' draußen ' + (P.wer === 'ab' || zw ? 'sind' : 'ist') : 'Sobald deine Hunde fertig gespielt haben') + ', fliegt der erste Ball.' : 'Gleich fliegt der erste Ball.');
}
function wuSchalt() {
  const an = !wuAn(), now = performance.now(), t = spS ? now / 1000 - spS.t : 0; if (an) delete S.set.wurf; else S.set.wurf = false; save();
  document.querySelectorAll('#gsstage .gs-wu').forEach(e => e.classList.toggle('an', an));
  document.querySelectorAll('[data-act="wurf"]').forEach(b => { b.setAttribute('aria-pressed', an); (b.querySelector('span') || b).textContent = wuWort(an); });
  if (spS && spS.p.wurf) {
    const P = spS.p, o = P.o;
    if (!an) spS.p = wuPlan(Object.assign({}, o, {n: P.wu.filter(L => L < t + 0.2).length, aus: t}));
    else if (o.aus != null && t < P.ab) spS.p = wuPlan(Object.assign({}, o, {n: WUN, aus: null}));
    else if (o.aus != null) wuD = now;
  } else if (an) { wuD = now; clearTimeout(spT); spT = 0; if (!spS && wuGeht(huQ)) spT = setTimeout(() => { spT = 0; if (!wuStart()) spWart(); }, 450); else spWart(); }
  toast(wuSatz(an));
}
// Knopf über der Maschine im Bild
function wuBtn() {
  if (!owns('wurf') || !owns('dog') || fwMe()) return ''; const an = wuAn(), O = wuO({o: owns});
  return '<button type="button" class="wubtn" data-act="wurf" aria-pressed="' + an + '" aria-label="Ballwurfmaschine" style="--x:' + (O[0] - 3) + ';--y:' + (O[1] - 34) + '"><span aria-hidden="true">' + wuWort(an) + '</span></button>';
}
// Merkt den nächsten Termin vor: Spielen (alle drei Minuten), eine Runde an der Ballwurfmaschine, ein Ausflug ins Haus. Nach einer Runde ruht die
// Maschine einen Moment, dann ist der Ausflug dran. Wird nach jedem Zeichnen und beim Zurückkommen auf die Seite gerufen
function spWart() {
  const sp = spGeht(huQ), kl = klGeht(huQ), wu = wuGeht(huQ); if (!spDa() || (!sp && !kl && !wu)) { clearTimeout(spT); spT = 0; if (spS && spDa()) spLauf(); return; }
  if (spS) { spLauf(); return; }
  const now = performance.now(); if (sp && !spD) spD = now + SPV; if (!klD) klD = klZeit(sp ? KLA[0] + SPV : 14000); if (wu && !wuD) wuD = now; if (spT) return;
  const ziel = Math.min(sp ? spD : Infinity, kl ? klD : Infinity, wu ? wuD : Infinity);
  spT = setTimeout(() => {
    spT = 0; const t = performance.now() + 20, da = spDa() && !spS, spiel = spGeht(huQ);
    if (da && spiel && t >= spD) { if (!spStart()) spD = t + 4000; }
    // Steht das Spielen gleich an, wartet der Ausflug. Die Maschine wartet nur, wenn das Spielen in wenigen Sekunden dran ist
    else if (da && klGeht(huQ) && t >= klD) { if (spiel && spD - t < 26000 && !wuGeht(huQ)) klD = Math.max(klD, spD) + KLA[0]; else if (klStart()) klW = 0; else { const m = wuGeht(huQ), w = m && klW++ < 9; if (!w) klW = 0; klD = t + (w ? 900 : m ? 20000 : 5000); if (w) wuD = Math.max(wuD, t + 2600); } } // geht gerade die Katze durch die Klappe, warten Hunde und Maschine kurz auf sie
    else if (da && wuGeht(huQ) && t >= wuD) { if (!wuStart()) wuD = t + 3000; }
    spWart();
  }, Math.max(ziel - now, SPW * 600));
}
