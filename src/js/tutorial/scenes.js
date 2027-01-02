// --- Szenen im Tutorial (v77): der Flug über eine fertige Stadt zu Beginn und das Bauen des Fundaments
// Die Traumstadt wird mit denselben Zeichnungen gemalt wie die echte. Dafür steht sie für einen Moment in S, danach ist alles wie vorher. Gespeichert wird sie nie
function tutTraumStadt() {
  const t = {}, p = [], own = {}, P = (...e) => { p.push([e[0], e[1], e[2], e[3] || 0, e[4] || 0, ...(e[5] ? [e[5]] : [])]); own[e[0]] = (own[e[0]] || 0) + 1; };
  for (let x = 0; x < 12; x++) t[x + ',7'] = 's'; for (let y = 0; y < 12; y++) { if (y !== 7) t['8,' + y] = 's'; t['3,' + y] = y === 7 ? 'ks' : y === 4 ? 'kf' : 'k'; } for (let x = 0; x < 8; x++) if (x !== 3) t[x + ',4'] = 'f'; for (let y = 8; y < 12; y++) t['6,' + y] = 'w'; [2, 4, 5, 7].forEach(x => { t[x + ',10'] = 'w'; }); t['3,10'] = 'kw';
  P('hof', 5, 5); P('rat', 9, 5, 0, 0, 5); P('uni', 4, 2, 0, 0, 2); P('klinik', 9, 8, 1, 0, 1); P('park', 4, 8); P('park', 5, 8, 1); P('wald', 4, 9); P('teich', 5, 9); P('brunnen', 1, 3); P('bahn', 9, 3, 0, 0, 1); P('cafe', 7, 5, 1, 1, 1); P('baeck', 7, 6, 1, 0, 1); P('markt', 7, 8); P('hoch', 7, 0, 0, 1, 4); P('alt', 11, 5, 1, 3, 1); P('alt', 11, 6, 1, 5, 2); P('wg', 0, 8, 0, 2, 1); P('schule', 0, 1, 0, 0, 1); P('rad', 6, 0); P('wind', 0, 0); P('hoch', 11, 8, 0, 3, 3); P('alt', 11, 9, 0, 2, 2); P('cafe', 4, 6, 0, 2, 2); P('markt', 7, 2); P('efh', 9, 2, 1); P('efh', 9, 1, 1, 2); P('efh', 1, 5, 0, 1); P('reihe', 4, 1); P('sport', 0, 10, 0, 0, 1); P('baeck', 7, 9, 0, 0, 1); P('spiel', 5, 11, 0, 0, 1); P('garten', 4, 11); P('reihe', 1, 6, 0, 3); P('licht', 7, 11);
  // Lücken mit Häusern und Grün füllen, Doppeltes fällt später weg
  const L = ['efh', 'park', 'reihe', 'garten', 'efh', 'wald', 'alt', 'spiel']; for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) if (!t[x + ',' + y]) P(L[(x * 3 + y * 5) % 8], x, y, (x + y) % 2, (x * 2 + y) % 6, 1);
  return {v: 2, n: STNAME, t, p: p.filter(e => stIt(e[0])), own, g: 1, pa: 1, z: 12, pop: {v: 0, d: today()}};
}
function tutTraum() { // {svg, b, h, ort(X, Y), autos} oder null
  const alt = [S.st, S.plot, STV, STO, STN, STAUS, STMAX, STTMAX, stQ, gsLk, ui.hu];
  try {
    S.st = tutTraumStadt(); S.plot = Object.assign({}, S.plot, {own: Object.fromEntries(TSHOP.concat(NSHOP).filter(i => !['aurora'].includes(i.id)).map(i => [i.id, today()])), wall: 'weiss', roof: 'rot', ho: {}, mh: {}, st: undefined}); stMass();
    const occ = {}; S.st.p = S.st.p.filter(e => { const F = stFelder(stIt(e[0]), e[1], e[2], e[3]); if (!stDrin(stIt(e[0]), e[1], e[2], e[3]) || F.some(k => S.st.t[k] || occ[k])) return false; F.forEach(k => { occ[k] = 1; }); return true; });
    const q = stQ0('day', 'summer'), nz = stNetz(q, -1), K = stKit(q, 0), [b, h] = STV, [ox, oy] = STO, ort = (X, Y) => [ox + stX(X, Y), oy + stY(X, Y)];
    // drei Blätter übereinander: Boden, Verkehr, Häuser. Boden und Häuser stehen still, so bleibt der Flug auch auf schwachen Handys flüssig. Boote sind unter Brücken kurz unsichtbar
    const bl = (c, s) => '<svg class="' + c + '" viewBox="0 0 ' + gn(b) + ' ' + gn(h) + '" aria-hidden="true" focusable="false"><g transform="translate(' + ox + ' ' + oy + ')">' + s + '</g></svg>';
    const svg = bl('t-fest', stDefs() + stBoden(q) + nz[0] + nz[1]) + bl('t-fahrt', '') + bl('t-fest', stObjT(stObj(q, -1), q).join(''));
    const A = []; [['s', 2, 7, STCOL[1], 0, 1.05], ['s', 6.5, 7, STCOL[4], 0, 1.05], ['s', 10, 7, STCOL[2], 0, 1.05], ['s', 1, 7, STCOL[3], 2, 1], ['s', 5.5, 7, STCOL[0], 2, 1], ['s', 9, 7, STCOL[5], 2, 1], ['s', 8, 1, STCOL[2], 3, 0.9], ['s', 8, 10, STCOL[6], 1, 0.9], ['f', 1, 4, STCOL[2], 2, 0.6], ['f', 6, 4, STCOL[0], 0, 0.6], ['w', 6, 9, STCOL[4], 3, 0.22], ['k', 3, 2, '#c65a50', 3, 0.35], ['k', 3, 9, '#3f6fa0', 1, 0.35]].forEach(([a, x, y, c, d, v]) => A.push({a, x, y, d, v, s: stFahr(a, c, K)[d]}));
    return {svg, b, h, ort, A};
  } catch (e) { return null; } finally { [S.st, S.plot, STV, STO, STN, STAUS, STMAX, STTMAX, stQ, gsLk, ui.hu] = alt; }
}
const tutTraumOrt = (o, t, m) => { const D = STDI[o.d], R = STDI[(o.d + 1) % 4], q = STOFF[o.a], w = (v, i) => { const z = v + D[i] * o.v * t; return D[i] ? ((z + 0.5) % 12 + 12) % 12 - 0.5 : z; }; return m(w(o.x, 0) * 100 + 50 + R[0] * q, w(o.y, 1) * 100 + 50 + R[1] * q); };
function tutHimmel(zu, gleich) { // Wolken vor das Bild ziehen oder öffnen
  const h = TUT.el.querySelector('.tut-himmel'); if (gsCalm()) { h.innerHTML = ''; return; } if (!h.firstChild) h.innerHTML = TUTW(); h.classList.toggle('t-sofort', !!gleich); if (gleich) void h.offsetWidth; h.classList.toggle('t-zu', zu);
}
function tutAuftakt() {
  const el = TUT.el, ruhig = gsCalm(); TUT.fz = 0; tutHimmel(true, true); tutUhr(30, () => {
    const T = tutTraum(); if (!T) { tutFilmZu(); return; }
    const f = document.createElement('div'), W = innerWidth, H = innerHeight, b = Math.max(W * 2.05, H * 1.95), h = b * T.h / T.b, k = b / T.b; f.className = 'tut-film';
    f.innerHTML = '<div class="tut-flug" style="width:' + gn(b) + 'px;height:' + gn(h) + 'px">' + T.svg + '</div><p class="tut-schrift"><span>Aus kleinen Aufgaben</span><span>wird eine ganze Stadt!</span></p><button type="button" class="tut-tipp">Tippen zum Weitergehen</button>';
    el.insertBefore(f, el.firstChild); f.querySelector('.tut-tipp').focus({preventScroll: true}); const g = f.querySelector('.tut-flug'), S1 = 'http://www.w3.org/2000/svg';
    T.A.forEach(o => { const e = document.createElementNS(S1, 'g'); e.innerHTML = o.s; f.querySelector('.t-fahrt > g').appendChild(e); o.el = e; });
    const auto = t => T.A.forEach(o => { const [x, y] = tutTraumOrt(o, t, (X, Y) => [stX(X, Y), stY(X, Y)]); if (o.a === 'k') { const Y = (((o.y + STDI[o.d][1] * o.v * t + 0.5) % 12) + 12) % 12, n = [4, 7, 10].some(b => Math.abs(Y - b - 0.5) < 0.72); if (n !== o.n) { o.n = n; o.el.style.opacity = n ? 0 : 1; } } o.el.setAttribute('transform', 'translate(' + gn(x) + ' ' + gn(y) + ')'); }); auto(0);
    // Kamera: vom Parlament über die Straße zum eigenen Haus. So nah am Rand bleiben, dass man nie darüber hinaus schaut
    const kam = (X, Y, z, hy) => { const [x, y] = T.ort(X, Y), c = (v, a, w) => Math.min(0, Math.max(w - a * z, v)); return 'translate3d(' + gn(c(W / 2 - x * k * z, b, W)) + 'px,' + gn(c(H * hy - y * k * z, h, H)) + 'px,0) scale(' + z + ')'; };
    const a = kam(950, 330, 1.1, 0.55), m = kam(900, 800, 1.02, 0.6), e = kam(600, 620, 1.16, 0.6); g.style.transform = ruhig ? e : a; if (ruhig) return;
    g.animate([{transform: a, easing: 'ease-in-out'}, {transform: m, offset: 0.5, easing: 'ease-in-out'}, {transform: e}], {duration: 7600, fill: 'both'});
    let t0 = 0, tl = 0; TUT.fahr = t => { if (!t0) t0 = t; if (t - tl < 30) return; tl = t; auto((t - t0) / 1000); };
    tutUhr(60, () => tutHimmel(false)); tutUhr(900, () => f.classList.add('t-an')); tutUhr(7300, tutFilmZu);
  });
}
function tutFilmZu() { // Szene vorbei oder weggetippt
  const s = tutS(); if (!s.film || TUT.fz) return; TUT.fz = 1; tutUhrZu(); const i = TUT.i, el = TUT.el, weg = () => { TUT.fahr = null; el.querySelectorAll('.tut-film,.tut-bau').forEach(e => e.remove()); document.documentElement.classList.remove('tutbau'); };
  if (s.id !== 'auftakt' || gsCalm()) { weg(); tutHimmel(false); tutZu(i + 1); return; }
  tutHimmel(true); TUT.ft.push(setTimeout(() => { if (!TUT.el) return; weg(); tutZu(i + 1); if (TUT.el) { void TUT.el.offsetWidth; tutHimmel(false); } }, 780));
}
// Das Fundament: Taler fliegen vom Zähler auf die Baustelle, Toni hämmert, es staubt, dann steht es da
function tutBau() {
  const el = TUT.el; TUT.fz = 0; const ziel = tutQ('#gsstage .gsw:not(.gsold) [data-p=fund]'); if (!ziel || gsCalm()) { tutUhr(0, tutFilmZu); return; }
  const flach = innerHeight < 480, r0 = ziel.getBoundingClientRect(), d = r0.top + r0.height / 2 - innerHeight * (flach ? 0.6 : 0.42); if (Math.abs(d) > 40) scrollBy({top: d, behavior: 'instant'}); document.documentElement.classList.add('tutbau');
  const b = document.createElement('div'); b.className = 'tut-bau'; el.appendChild(b); const r = ziel.getBoundingClientRect(), z = tutQ('#mini-c') || tutQ('#coinchip'), q = z ? z.getBoundingClientRect() : {left: innerWidth - 60, top: 10, width: 0, height: 0}, mx = r.left + r.width / 2, my = r.top + r.height * 0.55, rn = gRnd(31), tw = Math.min(150, Math.max(92, innerWidth * 0.27));
  let s = ''; const st = tutQ('#gsstage').getBoundingClientRect(); el.classList.add('t-baut'); el.querySelector('.tut-dunkel').style.clipPath = 'path(evenodd,"' + tutPfad(innerWidth, innerHeight, [st.left, st.top, st.width, st.height, 0]) + '")'; for (let i = 0; i < 10; i++) { const X = mx + (rn() - 0.5) * r.width * 0.6; s += '<i class="tut-zahl" style="left:' + gn(q.left + q.width / 2 - 14) + 'px;top:' + gn(q.top + q.height / 2 - 14) + 'px;--zx:' + gn(X - q.left - q.width / 2) + 'px;--zy:' + gn(my - q.top - q.height / 2) + 'px;animation-delay:' + i * 70 + 'ms">' + COIN + '</i>'; }
  const staub = (n, t, g) => { for (let i = 0; i < n; i++) { const X = r.left + r.width * (0.06 + 0.88 * rn()), G = (26 + rn() * 34) * g; s += '<i class="tut-staub" style="left:' + gn(X - G / 2) + 'px;top:' + gn(my - G / 2 + (rn() - 0.4) * r.height * 0.7) + 'px;width:' + gn(G) + 'px;height:' + gn(G) + 'px;--dx:' + gn((X - mx) * 0.35) + 'px;animation-delay:' + gn(t + rn() * 160) + 'ms"></i>'; } };
  [1250, 1690, 2130].forEach(t => staub(9, t, 1)); staub(20, 2560, 1.7);
  const tx = Math.max(4, Math.min(innerWidth - tw - 4, r.left - tw * 0.52)); s += '<div class="tut-toni" style="width:' + gn(tw) + 'px;left:' + gn(tx) + 'px;top:' + gn(r.bottom - tw * 1.02) + 'px">' + TUTF + '</div><p class="tut-schrift klein"><span>Dein Fundament steht!</span></p>'; b.innerHTML = s;
  const pose = c => { el.className = el.className.replace(/ t-(ruh|lauf|hammer|froh)\b/g, '') + ' t-' + c; }; pose('lauf'); b.querySelector('.tut-schrift').style.top = gn(flach ? r.bottom + 16 : Math.max(40, st.top - Math.min(84, innerHeight * 0.13))) + 'px';
  tutUhr(900, () => pose('hammer')); tutUhr(2850, () => document.documentElement.classList.remove('tutbau')); tutUhr(3000, () => { pose('froh'); b.classList.add('t-an'); tutKonfetti(); }); tutUhr(5000, tutFilmZu);
}

