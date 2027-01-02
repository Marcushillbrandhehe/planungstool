// --- Große Feier (v43): Glut sammelt sich im Dunkeln, die Flamme zündet, die neue Zahl schlägt ein, ein Funke entzündet den heutigen Tag.
// Hintergrund, Strahlen, Ringe, Funken und Konfetti malt eine Leinwand hinter dem Text, die Flamme ist ein SVG, dessen Umriss bei jedem Bild neu züngelt.
// Zeiten in Millisekunden, die Verzögerungen in feier.css gehören dazu. Bei „Bewegung reduzieren“ läuft nichts davon.
const CELT = {ign: 950, slam: 1240, set: 2050, wipe: 2020, ball: 2900, land: 3350, end: 5200};
// Umriss als Zahlenpaare: Startpunkt, dann je drei Punkte pro Bogen; unten ist y = 0, oben negativ
const CELP = {
  fa: [0, 0, -30, 0, -52, -20, -52, -48, -52, -64, -45, -77, -38, -88, -35, -92, -31, -92, -28, -87, -26, -82, -23, -78, -18, -75, -14, -90, -10, -106, -2, -120, 0, -124, 5, -124, 8, -120, 20, -100, 52, -78, 52, -46, 52, -20, 30, 0, 0, 0],
  fi: [0, -5, -18, -5, -31, -17, -31, -34, -31, -49, -14, -60, -4, -75, -2, -78, 3, -78, 5, -75, 14, -60, 31, -50, 31, -34, 31, -17, 18, -5, 0, -5],
  fk: [0, -9, -9, -9, -16, -15, -16, -24, -16, -33, -7, -38, -2, -46, -1, -48, 1, -48, 2, -46, 7, -38, 16, -33, 16, -24, 16, -15, 9, -9, 0, -9]
};
// k: welcher Umriss, t: Sekunden, p: wie heftig er züngelt (0 steht still)
function celD(k, t, p) {
  const a = CELP[k], v = {fa: 1, fi: 1.25, fk: 1.5}[k], o = {fa: 0, fi: 0.9, fk: 1.8}[k], q = [];
  for (let i = 0; i < a.length; i += 2) {
    const h = Math.max(0, -a[i + 1]) / 120, w = p * Math.pow(h, 1.35);
    q.push((a[i] + w * (7 * Math.sin(t * 6.3 * v - h * 4.2 + o) + 3.5 * Math.sin(t * 11.7 * v - h * 7 + o))).toFixed(1) + ' ' + (a[i + 1] * (1 + p * h * 0.05 * Math.sin(t * 8.1 * v + o + a[i] * 0.05))).toFixed(1));
  }
  let d = 'M' + q[0]; for (let i = 1; i < q.length; i += 3) d += 'C' + q[i] + ' ' + q[i + 1] + ' ' + q[i + 2];
  return d + 'Z';
}
const celFlame = () => '<svg class="flame" viewBox="-66 -128 132 132" aria-hidden="true" focusable="false">' + ['fa', 'fi', 'fk'].map(k => '<path class="' + k + '" d="' + celD(k, 0, 0) + '"/>').join('') + '</svg>';
let celA = null;
const celIntro = () => !!celA && celA.t < 2600;
function celStop() { if (!celA) return; cancelAnimationFrame(celA.raf); if (celA.ball) celA.ball.remove(); celA = null; }
// Antippen während des Vorspanns springt ans Ende, die Flamme brennt weiter
function celSkip() {
  if (!celA) return;
  celA.t0 -= CELT.end - celA.t; celA.sk = true; document.getElementById('cel').classList.add('fertig');
}
// n: Tage, big: Meilenstein, rec: neuer Rekord
function celRun(n, big, rec, nacht) {
  celStop();
  const el = document.getElementById('cel'), cv = document.getElementById('celfx'), fl = el.querySelector('.celfl'), hero = el.querySelector('.celhero'), cc = document.getElementById('celc'), g = cv.getContext('2d');
  el.classList.remove('fertig'); el.scrollTop = 0;
  if (gsCalm() || !g) { el.classList.add('fertig'); return; }
  // im Vorspann steht die Flamme groß in der Mitte
  const hh = hero.offsetHeight, W0 = el.clientWidth, H0 = el.clientHeight, hs = Math.max(1, Math.min(2.3, W0 * 0.86 / fl.offsetWidth, H0 * 0.74 / hh));
  hero.style.setProperty('--hs', hs.toFixed(3)); hero.style.setProperty('--dy', Math.round(H0 * 0.47 - (cc.offsetTop + hero.offsetTop + hh / 2)) + 'px');
  const ball = document.createElement('i'); ball.className = 'celball'; ball.setAttribute('aria-hidden', 'true'); el.appendChild(ball);
  const gemeinsam = el.classList.contains('gemeinsam');
  const paths = ['fa', 'fi', 'fk'].flatMap(k => [...fl.querySelectorAll('.' + k)].map((e, i) => [k, e, i * 0.37])), R = Math.random, A = celA = {t0: performance.now(), t: 0, ball, raf: 0, sk: false};
  const hot = nacht ? ['#ffffff', '#fde68a', '#c7d2fe', '#a5b4fc', '#818cf8'] :
    gemeinsam ? ['#ffffff', '#b8ffdc', '#54f1ca', '#23d3bf', '#ffc760'] : ['#fff3b0', '#fde047', '#fbbf24', '#fb923c', '#f97316'], bunt = nacht ? ['#fde68a', '#c7d2fe', '#a78bfa', '#818cf8', '#ffffff', '#fcd34d'] : ['#ea580c', '#f5b301', '#15803d', '#4338ca', '#db2777', '#0ea5e9'];
  // f: dunkler Grund, Glut, drei Farben der Fläche, Strahlen vorn und hinten, zweiter Ring, Blitz und seine Stärke
  const F = nacht ? {g: '#05040f', o: '129,140,248', v: ['#6a5fe0', '#3a339c', '#141038'], s: '199,210,254', sa: 0.26, h: '165,180,252', ha: 0.13, r: '253,230,138', b: '199,210,254', ba: 0.16, k: ['#ffffff', '#e0e7ff', '#fde68a', '#c7d2fe']}
    : {g: '#1d120d', o: '249,115,22', v: ['#ffc04a', '#f97a1c', '#c93a0e'], s: '255,236,170', sa: 0.42, h: '249,146,40', ha: 0.2, r: '255,224,130', b: '255,246,214', ba: 0.6, k: ['#ffffff', '#fff3b0', '#fde047', '#ffd36b']};
  if (gemeinsam && !nacht) {
    Object.assign(F, {g:'#031c21', o:'35,218,175', v:['#56edd0','#08a48c','#075565'],
      s:'195,255,234', h:'31,164,141', ha:0.14, r:'255,227,144', b:'221,255,239', ba:0.38});
  }
  const ster = nacht ? [...Array(46)].map(() => [Math.random(), Math.random() * 0.94, 0.7 + Math.random() * 1.5, Math.random() * 6.3, 0.8 + Math.random() * 1.8]) : [];
  const kraft = Math.min(1.5, 1 + n / 100); // je länger die Serie, desto mehr Funken
  let P = [], rings = [], last = 0, w = 0, h = 0, once = {}, acc = 0, from = null;
  const mal = (k, f) => { if (!once[k]) { once[k] = 1; if (!A.sk) f(); } };
  const burst = (x, y, m, v, cols, k) => { for (let i = 0; i < m; i++) { const a = R() * 6.283, s = v * (0.35 + 0.65 * R()); P.push({k: k || 's', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * 0.15, r: 2.5 + R() * 5, l: 0, m: 0.7 + R() * 0.8, c: cols[i % cols.length], a: R() * 6, w: (R() - 0.5) * 14}); } };
  const konf = (x, dir, m) => { for (let i = 0; i < m; i++) { const a = -1.571 + dir * (0.2 + R() * 0.55), s = Math.sqrt(h) * (30 + R() * 44); P.push({k: 'c', x, y: h + 8, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 4 + R() * 4, l: 0, m: 2 + R() * 1.4, c: bunt[i % bunt.length], a: R() * 6, w: (R() - 0.5) * 12}); } };
  const ring = (x, y, r, d, c, b) => rings.push({x, y, r, d, c, b, l: 0});
  const ease = x => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
  const kreis = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 6.2832); };
  const strahlen = (x, y, r, rot, c, al) => {
    const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(' + c + ',' + al + ')'); q.addColorStop(1, 'rgba(' + c + ',0)');
    g.fillStyle = q; g.beginPath();
    for (let i = 0; i < 14; i++) { const a = rot + i * 6.2832 / 14; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a + 0.224) * r, y + Math.sin(a + 0.224) * r); g.closePath(); }
    g.fill();
  };
  const bild = now => {
    if (celA !== A) return;
    A.raf = requestAnimationFrame(bild);
    const t = A.t = Math.max(0, now - A.t0), dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1), cw = el.clientWidth, ch = el.clientHeight;
    if (cw !== w || ch !== h || !cv.dataset.on) { w = cw; h = ch; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.dataset.on = '1'; }
    const b = fl.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height * 0.56, diag = Math.hypot(w, h);
    // Flamme
    const p = t < CELT.ign ? 0.35 : 1 + 1.6 * Math.exp(-(t - CELT.ign) / 420);
    for (const [k, e, phase] of paths) e.setAttribute('d', celD(k, t / 1000 + phase, p));
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    // Hintergrund: dunkel, dann Orange, dann der helle Grund darunter
    const aus = ease((t - CELT.wipe) / 560);
    if (aus < 1) {
      const an = ease((t - CELT.ign) / 480);
      if (an < 1) { g.fillStyle = F.g; g.fillRect(0, 0, w, h); const gl = t < CELT.ign ? t / CELT.ign : 1, q = g.createRadialGradient(x, y, 0, x, y, b.width * 0.95); q.addColorStop(0, 'rgba(' + F.o + ',' + (0.42 * gl * gl).toFixed(3) + ')'); q.addColorStop(1, 'rgba(' + F.o + ',0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
      if (an > 0) {
        g.save(); kreis(x, y, an * diag); g.clip();
        const q = g.createRadialGradient(x, y, 0, x, y, diag * 0.62); q.addColorStop(0, F.v[0]); q.addColorStop(0.38, F.v[1]); q.addColorStop(1, F.v[2]); g.fillStyle = q; g.fillRect(0, 0, w, h);
        strahlen(x, y, diag * 0.8, t / 1700, F.s, F.sa); g.restore();
      }
      if (aus > 0) { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; kreis(x, y, aus * diag); g.fill(); g.globalCompositeOperation = 'source-over'; }
    }
    if (aus > 0) strahlen(x, y, Math.min(diag * 0.5, 460) * aus, t / 5200, F.h, F.ha * aus);
    for (const [a, c, r, f, v] of ster) { g.globalAlpha = Math.max(aus, t < CELT.ign ? 0.6 : 0) * (0.35 + 0.65 * Math.abs(Math.sin(t / 1000 * v + f))); g.fillStyle = '#eef2ff'; kreis(a * w, c * h, r); g.fill(); } g.globalAlpha = 1;
    // was zu welcher Zeit losgeht
    if (t < CELT.ign - 120) { acc += dt * 95; while (acc > 1) { acc--; const a = R() * 6.283, d = b.width * (0.8 + R() * 0.9); P.push({k: 'q', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: 1.5 + R() * 2.5, l: 0, m: 0.42, c: hot[(R() * 5) | 0], x0: x + Math.cos(a) * d, y0: y + Math.sin(a) * d}); } }
    if (t >= CELT.ign) mal('ign', () => { P = P.filter(e => e.k !== 'q'); burst(x, y, Math.round(110 * kraft), diag * 1.5, F.k); ring(x, y, diag * 0.55, 0.7, '255,255,255', 16); ring(x, y, diag * 0.38, 0.85, F.r, 10); celRuck([0, 45]); });
    if (t >= CELT.slam) mal('slam', () => { const u = el.querySelector('.celnum').getBoundingClientRect(), ux = u.left + u.width / 2, uy = u.top + u.height / 2; ring(ux, uy, b.width * 0.75, 0.5, '255,255,255', 9); burst(ux, uy, Math.round(36 * kraft), diag * 0.5, F.k.slice(0, 3)); });
    if (t >= CELT.set + 250) mal('konf', () => { if (big || rec || gemeinsam) { konf(0, 1, big ? 70 : 36); konf(w, -1, big ? 70 : 36); } });
    if (big && t >= CELT.land + 150) mal('konf2', () => { konf(0, 1, 45); konf(w, -1, 45); });
    if (aus > 0.4) { acc += dt * (t < CELT.end ? 16 : 7); while (acc > 1) { acc--; P.push({k: 'e', x: x + (R() - 0.5) * b.width * 0.6, y: y + b.height * 0.12, vx: (R() - 0.5) * 26, vy: -45 - R() * 75, r: 1.6 + R() * 3, l: 0, m: 1.3 + R() * 1.3, c: hot[1 + ((R() * 4) | 0)], a: R() * 6}); } }
    // der Funke fliegt im Bogen zum heutigen Tag
    if (t >= CELT.ball && t < CELT.land && !A.sk) {
      const e = celZiel(el);
      if (e) {
        if (!from) from = [x, y];
        const z = e.getBoundingClientRect(), f = (t - CELT.ball) / (CELT.land - CELT.ball), u = f * f * (3 - 2 * f), zx = z.left + z.width / 2, zy = z.top + z.height / 2, mx = zx + (zx >= from[0] ? 90 : -90), my = Math.min(from[1], zy) - 60, i = 1 - u;
        const bx = i * i * from[0] + 2 * i * u * mx + u * u * zx, by = i * i * from[1] + 2 * i * u * my + u * u * zy;
        ball.style.visibility = 'visible'; ball.style.transform = 'translate(' + bx.toFixed(1) + 'px,' + by.toFixed(1) + 'px) scale(' + (1.5 - 0.6 * u).toFixed(2) + ')';
        for (let j = 0; j < 3; j++) P.push({k: 'e', x: bx + (R() - 0.5) * 12, y: by + (R() - 0.5) * 12, vx: (R() - 0.5) * 40, vy: (R() - 0.5) * 40, r: 2 + R() * 4, l: 0, m: 0.45 + R() * 0.3, c: hot[1 + ((R() * 4) | 0)], a: 0});
      }
    } else ball.style.visibility = 'hidden';
    if (t >= CELT.land) mal('land', () => { const e = celZiel(el); if (!e) return; const z = e.getBoundingClientRect(), zx = z.left + z.width / 2, zy = z.top + z.height / 2; ring(zx, zy, 62, 0.55, nacht ? F.r : F.o, 7); burst(zx, zy, 26, 300, hot.slice(1)); celRuck(20); });
    // Ringe und Teilchen
    rings = rings.filter(o => (o.l += dt) < o.d);
    for (const o of rings) { const f = o.l / o.d; g.strokeStyle = 'rgba(' + o.c + ',' + (0.9 * (1 - f)).toFixed(3) + ')'; g.lineWidth = Math.max(0.5, o.b * (1 - f)); kreis(o.x, o.y, o.r * ease(f)); g.stroke(); }
    P = P.filter(o => (o.l += dt) < o.m && o.y < h + 60);
    for (const o of P) {
      const f = o.l / o.m;
      if (o.k === 'q') { const u = f * f; o.x = o.x0 + (x - o.x0) * u; o.y = o.y0 + (y - o.y0) * u; }
      else {
        if (o.k === 'e') o.vx += Math.sin(o.a + o.l * 5) * 60 * dt; else { const z = Math.exp(-dt * (o.k === 'c' ? 1.5 : 3)); o.vx *= z; o.vy = o.vy * z + (o.k === 'c' ? 520 : 340) * dt; }
        o.x += o.vx * dt; o.y += o.vy * dt;
      }
      g.globalAlpha = o.k === 'q' ? Math.min(1, f * 3) : Math.min(1, (1 - f) * 2.2); g.fillStyle = o.c;
      if (o.k === 'c') { o.a += o.w * dt; g.save(); g.translate(o.x, o.y); g.rotate(o.a); if (nacht) { const e = o.r * 1.5; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.7854, r = i % 2 ? e * 0.36 : e; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); } else { g.scale(1, Math.cos(o.a * 1.7)); g.fillRect(-o.r, -o.r * 0.55, o.r * 2, o.r * 1.1); } g.restore(); }
      else { kreis(o.x, o.y, o.r * (o.k === 'q' ? 1 : 1 - f * 0.7)); g.fill(); }
    }
    g.globalAlpha = 1;
    // ein einziger kurzer Lichtblitz beim Zünden
    const bl = t - CELT.ign; if (bl >= 0 && bl < 260) { g.fillStyle = 'rgba(' + F.b + ',' + (F.ba * (1 - bl / 260)).toFixed(3) + ')'; g.fillRect(0, 0, w, h); }
    if (t >= CELT.end && !el.classList.contains('fertig')) el.classList.add('fertig');
  };
  last = A.t0; A.raf = requestAnimationFrame(bild);
}
// kurzes Rütteln am Handy, wo es das gibt
function celRuck(m) { try { if (navigator.vibrate && matchMedia('(pointer: coarse)').matches) navigator.vibrate(m); } catch (e) {} }
// aus dem Fenster der Serie noch einmal ansehen, solange der Tag gefeiert ist. Gebucht wird dabei nichts
function celAgain() { const q = ui.celR || {}; closeDlg(); celebrate(streak(), q.d === today() ? q.b0 : Infinity, {re: 1, cb: q.d === today() ? q.cb : null, vz: q.d === today() ? q.vz : []}); }
// Feier, sobald der Tag für die Lernserie zählt: Flamme, hochzählende Zahl, Wochenpunkte, Funken.
// Bei „Bewegung reduzieren“ steht alles sofort still da. Der Weiter-Knopf wirkt vom ersten Moment an.
let celQ = null, celRet = null, celFx = 0;
// o.b: gerade gebuchter Serienbonus, o.c: alle Taler aus diesem Schritt, sie steigen nach der Feier noch einmal auf
function celebrate(n, b0, o) {
  const el = document.getElementById('cel'), t = today(), st = S.stk;
  const re = !!(o && o.re);
  if (!el || !n || (st.cel === t && !re)) return false;
  if (!re) { st.cel = t; save(); }
  const vs = re && o.vs, da = streak(); el.classList.remove('nacht'); celNt = false;
  const bi = bonInfo(), vz = re ? o.vz : vzHeute(); celFx = (o && o.c) || 0;
  if (!re) ui.celR = {d: t, b0, cb: o && o.cb, vz};
  const thr = stkThr(), ms = MILES.includes(n), rec = n >= 3 && n > (b0 || 0);
  const fr = seriesFriends().map(nb => [nb, nbStk(nb)]).filter(p => p[1] && p[1].on && p[1].n > 0).sort((a, b) => b[1].n - a[1].n);
  const cb = o && o.cb, neu = n === 1 && !vs && cbInfo().re, goal = !!cb && cb.k === 'g';
  const head = neu ? 'Wieder dabei!' : vs && da === 1 ? '<span class="vh">1 </span>Tag geschafft!' : n === 1 ? 'Deine Lernserie startet!' : '<span class="vh">' + n + ' </span>Tage am Stück!';
  const nx = MILES.find(m => m > n);
  const txt = vs ? (calOffS(t) ? 'Heute pausiert deine Serie, morgen geht es weiter.' : 'Lern heute ' + (da ? 'noch ' : '') + dur(Math.max(0, thr - timerMins(S.days[t]))) + (da ? ', dann sind es ' + tage(n + 1) + '.' : ', dann startet deine Lernserie.')) : neu ? 'Ein verpasster Tag macht nichts kaputt. Dein neues Ziel: ' + CBN + ' Tage am Stück' + (cbInfo().goal ? ', dafür gibt es ' + CBG + ' Taler.' : '.') : goal ? 'Dein kleines Ziel nach dem Neustart ist geschafft. ' + (nx ? 'Der nächste Meilenstein wartet bei ' + tage(nx) + '.' : '') : n === 1 ? 'Du hast heute ' + dur(prodMins(S.days[t])) + ' mit dem Timer gelernt. Lern morgen wieder, dann sind es 2 Tage, und du kannst ' + bonOf(2) + ' Taler Serienbonus bekommen.' : ms ? 'Meilenstein geschafft. ' + (nx ? 'Der nächste wartet bei ' + tage(nx) + '.' : 'Ein ganzes Jahr am Stück!') : 'Dein Lerntag zählt. Lern morgen wieder, dann sind es ' + tage(n + 1) + '.';
  const badges = (ms ? '<span class="celb ms">Meilenstein</span>' : '') + (rec ? '<span class="celb rec">Neuer Rekord</span>' : '');
  const cbl = cb ? '<p class="celbon">' + COIN + '+' + cb.c + ' Taler ' + (cb.k === 'c' ? 'Comeback-Bonus' : 'für dein kleines Ziel') + '</p>' : '';
  const bon = vs ? '' : cbl + (bi.paid ? '<p class="celbon">' + COIN + '+' + talK(bi.paid) + ' Taler Serienbonus</p>' : bi.b ? '<p class="celbon open">Erledige eine Aufgabe oder lerne mit dem Timer 20 Minuten an einer längeren Aufgabe. Dann kommen ' + talK(bi.b) + ' Taler Serienbonus dazu.</p>' : '');
  let frl = fr.length ? '<p class="celfr">' + FLAME + '<span>Gemeinsame Serie mit ' + esc(fr[0][0].n) + ': ' + tage(fr[0][1].n) + (fr.length > 1 ? ', dazu ' + (fr.length - 1) + ' weitere' : '') + '</span></p>' : '';
  if (re && vz.length) frl = vzCel(vz);
  const fa = faCel(vz.length > 0);
  celRet = document.activeElement;
  const cc = document.getElementById('celc'); cc.className = 'celc' + (ms ? ' ms' : '') + (re && vz.length ? ' hasvz' : '') + (fa ? ' hasfa' : '');
  cc.innerHTML = '<p class="kick">' + (vs && !da ? 'Vorschau' : 'Lernserie') + '</p><div class="celhero"><div class="celfl" aria-hidden="true"><span class="glow"></span>' + celFlame() + '</div>' +
    '<div class="celnum" aria-hidden="true"><span class="o">' + (n - 1) + '</span><span class="n">' + n + '</span></div></div>' +
    '<h2 id="cel-h">' + head + '</h2>' + (badges ? '<p class="celbs">' + badges + '</p>' : '') + stkWeek() +
    '<p id="cel-p">' + esc(txt) + '</p>' + bon + frl + fa +
    '<div class="celacts"><button type="button" class="btn pri" data-act="celok">' + (!re && vz.length ? 'Weiter zur Freundesserie' : 'Weiter') + '</button><button type="button" class="btn ghost" data-act="celstk">Serie ansehen</button></div>';
  el.hidden = false; document.body.classList.add('celon'); celRun(n, ms, rec);
  const b = el.querySelector('[data-act=celok]'); if (b) b.focus({preventScroll: true});
  return true;
}

// Gemeinsame Serien nutzen denselben Zähler, Funkenflug und Bewegungsschutz
// wie die eigene Serie. Die Beträge wurden bereits einmalig in vzLauf gebucht.
function celFreunde(gruppe) {
  const p = gruppe[0], nt = vzNt(p.r), n = p.n, mehrere = gruppe.length > 1;
  const zahl = mehrere ? gruppe.length : n;
  const el = g$('cel'), cc = g$('celc'), flamme = nt ? celFlameN() : celFlame();
  const einheit = nt ? (n === 1 ? 'Abend' : 'Abende') : (n === 1 ? 'Tag' : 'Tage');
  const titel = mehrere ? (nt ? 'gemeinsame Nachtserien' : 'Freundesserien') : einheit + ' mit ' + esc(p.w);
  const summe = gruppe.reduce((sum, item) => sum + item.bonus, 0);
  const geschenke = gruppe.map(item => '<li>' + vzPic(item.r) + '<div><small>' +
    (mehrere ? esc(item.w) + ' · ' + (nt ? 'Abend ' : 'Tag ') + item.n : 'Im Inventar') +
    '</small><strong>' + esc(vzName(item.r)) + '</strong></div>' +
    (mehrere ? '<b>+' + tsd(item.bonus) + '</b>' : '') + '</li>').join('');
  celRet = document.activeElement;
  celNt = nt;
  celFx = 0;
  el.classList.toggle('nacht', nt);
  el.classList.add('gemeinsam');
  cc.className = 'celc';
  cc.innerHTML = '<p class="kick">' + (mehrere ? 'Heute geschafft' : nt ? 'Gemeinsame Nachtserie' : 'Freundesserie') + '</p>' +
    '<div class="celhero" aria-hidden="true"><div class="celfl"><span class="glow"></span>' +
    '<span class="celduo left">' + flamme + '</span><span class="celduo right">' + flamme + '</span>' +
    '<span class="celsiegel">' + stToken(nt) + '</span></div>' +
    '<div class="celnum"><span class="o">' + (mehrere ? 0 : n - 1) + '</span><span class="n">' + zahl + '</span></div></div>' +
    '<h2 id="cel-h"><span class="vh">' + zahl + ' </span>' + titel + '</h2>' +
    '<p id="cel-p" class="celbetrag"><span>' + stToken(nt) + '<b>+' + tsd(summe) + '</b></span> ' + stCurrency({night:nt}) + '</p>' +
    '<ul class="celgeschenke" aria-label="Gemeinsame Belohnungen">' + geschenke + '</ul>' +
    '<div class="celacts"><button type="button" class="btn pri" data-act="celok">Weiter</button>' +
    '<button type="button" class="btn ghost" data-act="celgift" data-alle="' + Number(mehrere) + '" data-r="' + p.r + '" data-neu="' + Number(p.neu) + '">' +
    (mehrere ? 'Alle Geschenke ansehen' : 'Geschenk ansehen') + '</button></div>';
  el.hidden = false;
  document.body.classList.add('celon');
  celRun(zahl, gruppe.some(item => MILES.includes(item.n)), false, nt);
  cc.querySelector('[data-act=celok]').focus({preventScroll:true});
}
