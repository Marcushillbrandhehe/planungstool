// --- Tagesziel und Feuerwerk (v34, 2026-12-23): Ziel ist die geplante produktive Zeit des Tages. Macht eine Einheit sie voll, merkt sich der Tag
// die Uhrzeit (S.days[k].gz). Schaut man danach auf das Grundstück, steigt eine Minute lang ein Feuerwerk über dem Haus auf (fw: schon gesehene
// Sekunden). Nachbarn sehen es auch: Code und Live-Daten enthalten nur Ziel, Uhrzeit und ob die letzten sieben Tage geklappt haben.
const FWS = 60;
const gzOf = k => { const d = S.days[k]; return d && calT(d.gz) && prodReached(d) ? d.gz : ''; };
const gzDay = () => [today(), addD(today(), -1)].find(gzOf) || '';
// Tag, dessen Feuerwerk man selbst noch nicht zu Ende gesehen hat
const fwWait = () => [today(), addD(today(), -1)].find(k => gzOf(k) && (S.days[k].fw || 0) < FWS - 1) || '';
// Für die Nachbarn: heute und gestern [Tag, Ziel in Minuten, Uhrzeit oder ''], dazu die letzten sieben Tage ab heute: 1 geschafft, 0 nicht, - kein Ziel
// 23:59 heißt: geschafft, aber ohne gemerkte Uhrzeit. Das steht in der Karte, löst dort aber wie beim eigenen Haus kein Feuerwerk aus
const GZX = '23:59';
function tzOut() {
  const t = today(), a = [];
  for (const k of [t, addD(t, -1)]) { const d = S.days[k], g = d ? Math.round(+d.prod || 0) : 0; if (g > 0 && !(k === t && prodReached(d) && !gzOf(k))) a.push([k, g, gzOf(k) || (prodReached(d) ? GZX : '')]); }
  let w = ''; for (let i = 0; i < 7; i++) { const d = S.days[addD(t, -i)]; w += d && d.prod > 0 ? (prodReached(d) ? '1' : '0') : '-'; }
  return a.length || /[01]/.test(w) ? {tz: a, tw: w} : null;
}
function tzIn(o) {
  const z = (Array.isArray(o.tz) ? o.tz : []).slice(0, 2).filter(e => Array.isArray(e) && okDay(e[0]) && e[1] > 0 && e[1] <= 1440).map(e => [e[0], Math.round(+e[1]), calT(e[2]) ? e[2] : '']);
  return {tz: z.length ? z : undefined, tw: typeof o.tw === 'string' && /^[01-]{7}$/.test(o.tw) ? o.tw : undefined};
}
// das jüngste geschaffte Ziel eines Nachbarn von heute oder gestern
const nbGz = nb => { const y = addD(today(), -1), l = addD(today(), 1); return (nb.tz || []).find(e => e[2] && e[2] !== GZX && e[0] >= y && e[0] <= l) || null; };
const nbWait = nb => { const g = nbGz(nb); return !!g && S.fwn[nb.id] !== g[0]; };
// Punkt am Reiter: etwas wartet und läuft nicht gerade vor deinen Augen
const fwAny = () => (!!fwWait() && !(view === 'haus' && fwMe())) || (!(view === 'haus' && ui.hv === 'nb') && S.nbs.some(nbWait));
function normFw(o) { const m = o.fwn && typeof o.fwn === 'object' && !Array.isArray(o.fwn) ? o.fwn : {}, r = {}; (o.nbs || []).forEach(nb => { if (okD(m[nb.id])) r[nb.id] = m[nb.id]; }); o.fwn = r; }

// Feuerwerk: Raketen steigen hinter dem Haus auf, Funken folgen Schwerkraft und Luftwiderstand. Alles in Einheiten des Bildes (800 breit, Boden bei 460).
// Ein Motor je Bild: k Tag, left verbleibende Sekunden, t Zeit im Ablauf, R Raketen, P Funken, G Blitze. FW: 'me' oder Kennung des Nachbarn
const FW = new Map();
const FWC = [['#ff5a5f', '#ffd9a0'], ['#59d2ff', '#ffffff'], ['#b18cff', '#ffc2f1'], ['#74f7a0', '#f0ffd6'], ['#ffd35c', '#fff4c9'], ['#ff9448', '#ffe3b8'], ['#ff77c6', '#ffe1f2'], ['#7c9bff', '#d9f0ff']];
const fwNew = (k, left, seed) => ({k, left, t: FWS - left, r: gRnd(seed || Math.floor(performance.now()) + 7), R: [], P: [], G: [], nx: FWS - left + 0.5, n: 0, h: left < FWS - 19, s: left < FWS - 36});
const FWN = {kugel: 112, doppel: 132, ring: 64, weide: 104, palme: 72, knister: 96, herz: 84, stern: 90};
function fwUp(e, a, x, y, c, z) { const r = e.r; e.R.push({a, x, y, c: c || FWC[Math.floor(r() * FWC.length)], z: z || 0.85 + r() * 0.35, x0: x + (r() - 0.5) * 70, y0: 344, t: 0, d: 0.85 + r() * 0.4, px: 0, py: 0}); kgRak(e.R[e.R.length - 1]); }
function fwBoom(e, q) {
  const r = e.r, n = FWN[q.a], V = 172 * q.z, w = r() * 6.28, col = i => q.c[i], add = (vx, vy, m, c, g, o) => e.P.push(Object.assign({x: q.x, y: q.y, vx, vy, m, l: 0, c, g, w: 2.5}, o));
  for (let i = 0; i < n; i++) {
    const b = i / n * 6.283 + w, m = 1.45 + r() * 0.6;
    if (q.a === 'ring') { const cx = Math.cos(b) * V * 0.86, cy = Math.sin(b) * V * 0.34, k = (w % 1) - 0.5; if (i % 4) add(cx * Math.cos(k) - cy * Math.sin(k), cx * Math.sin(k) + cy * Math.cos(k), m, col(0), 26); else add(Math.cos(b * 3) * V * 0.25, Math.sin(b * 3) * V * 0.25, m, col(1), 26); }
    else if (q.a === 'herz') { const s = Math.sin(b); add(V * 0.055 * 16 * s * s * s, -V * 0.055 * (13 * Math.cos(b) - 5 * Math.cos(2 * b) - 2 * Math.cos(3 * b) - Math.cos(4 * b)), 1.9 + r() * 0.2, i % 5 ? '#ff4d6d' : '#ffc2cf', 9, {w: 3.2}); }
    else if (q.a === 'stern') { const k = (i / n * 10) % 10, j = Math.floor(k), f = k - j, pt = u => { const R = u % 2 ? 0.42 : 1, h = u * Math.PI / 5 - Math.PI / 2; return [Math.cos(h) * R, Math.sin(h) * R]; }, A = pt(j), B = pt(j + 1); add((A[0] + (B[0] - A[0]) * f) * V, (A[1] + (B[1] - A[1]) * f) * V, 1.8 + r() * 0.2, i % 4 ? '#ffd35c' : '#ffffff', 9, {w: 3}); }
    else if (q.a === 'palme') { const a = Math.floor(i / 6) / 9 * 6.283 + w, v = V * (0.62 + (i % 6) * 0.085); add(Math.cos(a) * v, Math.sin(a) * v - 18, 1.7 + r() * 0.3, col(i % 6 > 3 ? 1 : 0), 52, {w: 3.2}); }
    else {
      // gleichmäßig auf einer Kugel verteilt, davon sieht man den Schatten in der Ebene
      const z = 1 - 2 * (i + 0.5) / n, s = Math.sqrt(1 - z * z), a = i * 2.39996 + w, inn = q.a === 'doppel' && i % 3 === 0, v = V * (inn ? 0.46 : 1) * (0.95 + r() * 0.1);
      if (q.a === 'weide') add(Math.cos(a) * s * v * 0.78, Math.sin(a) * s * v * 0.78 - 14, 2.5 + r() * 0.7, i % 3 ? '#ffc861' : '#fff0bd', 40, {w: 2.2});
      else add(Math.cos(a) * s * v, Math.sin(a) * s * v, q.a === 'knister' ? 1.5 + r() * 0.8 : m, q.a === 'knister' ? (i % 2 ? '#ffffff' : col(0)) : col(inn || i % 7 === 0 ? 1 : 0), 26, q.a === 'knister' ? {f: 1} : null);
    }
  }
  e.G.push({x: q.x, y: q.y, t: 0, c: q.a === 'herz' ? '#ff4d6d' : q.a === 'stern' || q.a === 'weide' ? '#ffc861' : q.c[0], z: q.z});
}
const FWA = ['kugel', 'ring', 'weide', 'doppel', 'palme', 'knister', 'kugel'];
// Ablauf: einzelne Raketen, ein Herz, ein Stern, am Ende das Finale. Die letzten drei Sekunden klingen aus
function fwPlan(e) {
  // links vom Haus, rechts davon und seltener genau darüber, dort höher, damit das Dach nichts verdeckt
  const r = e.r, at = () => { const u = r(); return u < 0.38 ? [90 + r() * 200, 56 + r() * 78] : u < 0.76 ? [512 + r() * 200, 54 + r() * 80] : [310 + r() * 180, 36 + r() * 26]; };
  if (!e.h && e.t > 19) { e.h = true; fwUp(e, 'herz', 612, 118, null, 1.02); e.nx = Math.max(e.nx, e.t + 1.9); }
  if (!e.s && e.t > 36) { e.s = true; fwUp(e, 'stern', 196, 112, null, 1.05); e.nx = Math.max(e.nx, e.t + 1.9); }
  if (e.t < e.nx || e.t > 56.4) return;
  const a = FWA[e.n++ % FWA.length], fin = e.t > 48.5;
  if (fin) { fwUp(e, a, 70 + r() * 660, 34 + r() * 110, null, 0.85 + r() * 0.4); e.nx = e.t + 0.16 + r() * 0.2; return; }
  const [x, y] = at(); fwUp(e, a, x, y);
  // jede dritte Salve ist ein Paar links und rechts vom Haus
  if (e.n % 3 === 0) { const c = FWC[e.n % FWC.length], u = 120 + r() * 90; fwUp(e, 'kugel', u, 92, c, 0.78); fwUp(e, 'kugel', 800 - u, 92, c, 0.78); }
  e.nx = e.t + 0.5 + r() * 0.55;
}
function fwStep(e, dt) {
  e.t += dt; fwPlan(e);
  for (const q of e.R) { q.t += dt; const p = Math.min(1, q.t / q.d); q.px = q.cx == null ? q.x0 : q.cx; q.py = q.cy == null ? q.y0 : q.cy; q.cx = q.x0 + (q.x - q.x0) * p; q.cy = q.y0 + (q.y - q.y0) * (1 - (1 - p) * (1 - p)); if (e.r() < 0.7) e.P.push({x: q.cx, y: q.cy, vx: (e.r() - 0.5) * 16, vy: 20 + e.r() * 20, m: 0.32 + e.r() * 0.22, l: 0, c: '#ffcf87', g: 30, w: 1.3}); if (p >= 1) { q.off = true; fwBoom(e, q); kgBum(q); } }
  if (e.R.some(q => q.off)) e.R = e.R.filter(q => !q.off);
  const k = Math.exp(-1.62 * dt);
  for (const p of e.P) { p.l += dt; p.px = p.x; p.py = p.y; p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  if (e.P.some(p => p.l >= p.m)) e.P = e.P.filter(p => p.l < p.m);
  for (const f of e.G) f.t += dt;
  if (e.G.some(f => f.t > 1.4)) e.G = e.G.filter(f => f.t <= 1.4);
}
// Maße: wie das Bild selbst unten in der Mitte verankert
function fwFit(c) { const d = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight, s = Math.min(d, 1500 / Math.max(1, w)), W = Math.round(w * s), H = Math.round(h * s); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } if (c.dataset.st) { const z = W / STFW.w; return {W, H, u: z, X: x => W / 2 + (x - 400) * z, Y: y => H - (STFW.b - y) * z}; } const u = Math.min(W / 800, H / 446); return {W, H, u, X: x => W / 2 + (x - 400) * u, Y: y => H - (460 - y) * u}; }
function fwDraw(e, c, dt) {
  const g = c.getContext('2d'), m = fwFit(c), fade = 1 - Math.exp(-dt * 5.2); if (!g || !m.W) return;
  g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1;
  if (!e.P.length && !e.R.length) g.clearRect(0, 0, m.W, m.H); else { g.fillStyle = 'rgba(0,0,0,' + fade.toFixed(3) + ')'; g.fillRect(0, 0, m.W, m.H); }
  g.globalCompositeOperation = 'source-over'; g.lineCap = 'round';
  for (const p of e.P) { const a = 1 - p.l / p.m; g.globalAlpha = Math.max(0, Math.min(1, a * 1.5)) * (p.f ? 0.25 + Math.random() * 0.75 : 1); g.strokeStyle = p.m > 1 && p.l < 0.07 ? '#fff' : p.c; g.lineWidth = Math.max(0.7, p.w * m.u * (0.55 + a * 0.55)); g.beginPath(); g.moveTo(m.X(p.px == null ? p.x : p.px), m.Y(p.py == null ? p.y : p.py)); g.lineTo(m.X(p.x), m.Y(p.y) + 0.01); g.stroke(); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; g.strokeStyle = '#ffe9c2'; g.lineWidth = Math.max(1, 2.4 * m.u);
  for (const q of e.R) if (q.cx != null) { g.beginPath(); g.moveTo(m.X(q.px), m.Y(q.py)); g.lineTo(m.X(q.cx), m.Y(q.cy)); g.stroke(); }
  for (const f of e.G) if (f.t < 0.2) { const R = 46 * f.z * m.u, x = m.X(f.x), y = m.Y(f.y), l = g.createRadialGradient(x, y, 0, x, y, R); l.addColorStop(0, '#fff'); l.addColorStop(0.3, f.c); l.addColorStop(1, f.c + '00'); g.globalAlpha = (1 - f.t / 0.2) * 0.8; g.fillStyle = l; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
  fwGlow(e, c, m);
}
// Lichtschein auf Haus und Garten
function fwGlow(e, c, m) {
  const o = c.parentNode.querySelector('.fwg'); if (!o) return;
  let b = null, a = 0; for (const f of e.G) { const v = Math.exp(-f.t * 2.6) * f.z; if (v > a) { a = v; b = f; } }
  if (b && c._g !== b) { c._g = b; o.style.background = 'radial-gradient(circle at ' + (m.X(b.x) / m.W * 100).toFixed(1) + '% ' + (m.Y(b.y) / m.H * 100).toFixed(1) + '%,' + b.c + ' 0,transparent 62%)'; }
  o.style.opacity = (Math.min(1, a) * 0.42).toFixed(3);
}
// Bei „Bewegung reduzieren“ steht ein fertiges Feuerwerk still am Himmel
function fwStill(e, c) {
  const g = c.getContext('2d'), m = fwFit(c), q = fwNew(e.k, FWS, 11); if (!g || !m.W) return;
  g.clearRect(0, 0, m.W, m.H); q.r = gRnd(5);
  [['kugel', 120, 112, 0, 0.72], ['weide', 236, 62, 4, 0.66], ['ring', 400, 44, 1, 0.7], ['herz', 566, 82, 0, 0.72], ['doppel', 690, 124, 2, 0.72]].forEach(b => fwBoom(q, {a: b[0], x: b[1], y: b[2], c: FWC[b[3]], z: b[4]}));
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const k = Math.exp(-1.62 * 0.03);
  for (let i = 0; i < 24; i++) for (const p of q.P) { const x = p.x, y = p.y; p.vx *= k; p.vy = p.vy * k + p.g * 0.03; p.x += p.vx * 0.03; p.y += p.vy * 0.03; if (i < 5) continue; g.globalAlpha = Math.min(1, 0.12 + (i - 5) * 0.05); g.strokeStyle = p.c; g.lineWidth = Math.max(0.8, p.w * m.u); g.beginPath(); g.moveTo(m.X(x), m.Y(y)); g.lineTo(m.X(p.x), m.Y(p.y)); g.stroke(); }
}

// läuft oder wartet gerade das eigene Feuerwerk im Bild?
function fwMe() {
  if (view !== 'haus' || ui.hv === 'nb' || ui.hv === 'vz' || ui.arr || ui.in) return null;
  const e = FW.get('me'); if (e) return e.left > 0 ? e : null;
  const k = fwWait(); if (!k) return null;
  const n = fwNew(k, FWS - (S.days[k].fw || 0)); FW.set('me', n); return n;
}
function fwNb(nb) {
  const g = nbGz(nb), e = FW.get(nb.id); if (!g) { FW.delete(nb.id); return null; }
  if (e && e.k === g[0]) return e.left > 0 ? e : null;
  if (!nbWait(nb)) return null;
  const n = fwNew(g[0], FWS); FW.set(nb.id, n); return n;
}
const fwCv = id => '<canvas class="fwc" data-f="' + esc(id) + '" aria-hidden="true"></canvas>';
const fwPill = (id, t, s) => '<div class="fwbar" role="status"><b>' + t + '</b>' + (s ? '<span>' + s + '</span>' : '') + '<button type="button" data-act="fwend" data-f="' + esc(id) + '">Beenden</button></div>';
function fwBar() { const e = fwMe(); if (!e) return ''; const d = S.days[e.k]; return fwPill('me', e.k === today() ? 'Tagesziel geschafft!' : 'Tagesziel gestern geschafft!', dur(d.prod)); }
// eigene Zeile unter dem Bild
function gzLine() {
  const t = today(), d = S.days[t], g = d ? +d.prod || 0 : 0, mi = prodMins(d), k = gzDay(), m = mode(), nb = S.nbs.length && S.nbGoal !== false ? ' Mit deinem Code oder deiner Live-ID sehen es auch deine Freunde.' : '', late = m === 'shutdown' || m === 'sleep';
  const play = k && !(FW.get('me') && FW.get('me').left > 0) ? '<button type="button" class="link" data-act="fwplay" data-f="me">Feuerwerk ansehen</button>' : '';
  let h, x = '';
  if (g && prodReached(d)) h = '<b>Tagesziel geschafft:</b> ' + dur(g) + ' produktive Zeit' + (gzOf(t) ? ', um ' + gzOf(t) + ' Uhr.' + nb : '.') + ' ' + play;
  else if (g) { h = '<b>Tagesziel:</b> ' + dur(mi) + ' von ' + dur(g) + '.' + (late ? ' Morgen ist ein neuer Tag.' : ' Schaffst du es, steigt eine Minute lang ein Feuerwerk über deinem Haus auf.' + (nb ? ' Deine Freunde können es über den Code oder die Live-ID sehen.' : '')) + (play ? ' ' + play.replace('Feuerwerk ansehen', 'Feuerwerk von gestern') : ''); x = '<div class="dybar"><i style="width:' + Math.min(100, Math.round(mi / g * 100)) + '%"></i></div>'; }
  else h = 'Setz dir ein Tagesziel für deine produktive Zeit. Schaffst du es, steigt eine Minute lang ein Feuerwerk über deinem Haus auf. ' + (late ? '' : '<button type="button" class="link" data-act="gzset">Tagesziel setzen</button> ') + (play ? play.replace('Feuerwerk ansehen', 'Feuerwerk von gestern') : '');
  return '<div class="gzline' + (g && prodReached(d) ? ' ok' : '') + '">' + FWI + '<div><p>' + h.trim() + '</p>' + x + '</div>' + whyBtn('w-ziel') + '</div>';
}
// Knopf im Bild, auch im Vollbild: das Feuerwerk von heute oder gestern noch einmal ansehen
const fwBtn = () => (gzDay() ? '<button type="button" class="nightbtn gsfwb" data-act="fwplay" data-f="me" title="Feuerwerk ansehen" aria-label="Feuerwerk ansehen">' + FWI + '</button>' : '');
const FWI = '<svg class="fwi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M12 3v3.4M12 13.6V21M4.6 6.2l2.5 2M19.4 6.2l-2.5 2M3.4 13l3.2-.9M20.6 13l-3.2-.9M8.2 16.6l1.4-2.4M15.8 16.6l-1.4-2.4"/><circle cx="12" cy="10" r="1.6" fill="currentColor" stroke="none"/></svg>';
// Karte des Nachbarn: heutiges oder gestriges Ziel und die letzten sieben Tage
function nbGoalHtml(nb) {
  if (!nb.tw && !nb.tz) return '';
  const t = today(), y = addD(t, -1), e = (nb.tz || []).find(z => z[0] === t), g = (nb.tz || []).find(z => z[0] === y), n = esc(nb.n), w = nb.tw || '', off = okD(nb.le) ? Math.round((pYmd(t) - pYmd(nb.le)) / 864e5) : 0;
  const at = e && e[2] ? ' um ' + e[2] + ' Uhr' : '', gz = nbGz(nb), run = FW.get(nb.id) && FW.get(nb.id).left > 0 && FW.get(nb.id).k === (gz && gz[0]);
  // ein alter Stand sagt über heute nichts
  const neu = nb.le === t; if (off > 1 && !e) return '';
  const txt = e ? (e[2] ? '<b>Tagesziel geschafft:</b> ' + dur(e[1]) + at + '.' : '<b>Tagesziel heute:</b> ' + dur(e[1]) + ', noch offen.') : g ? (g[2] ? '<b>Gestern Tagesziel geschafft:</b> ' + dur(g[1]) + '.' : neu ? 'Gestern hat es mit dem Tagesziel nicht geklappt. Vielleicht lernt ihr heute zusammen?' : 'Das Tagesziel von gestern war zuletzt noch offen.') : neu ? 'Heute hat ' + n + ' noch kein Tagesziel.' : 'Von heute gibt es noch keinen Stand.';
  const days = [...w].map((c, i) => ({c, k: addD(okD(nb.le) ? nb.le : t, -i)})).reverse(), ok = [...w].filter(c => c === '1').length, all = [...w].filter(c => c !== '-').length;
  return '<div class="nbgz' + ((e && e[2]) || (!e && g && g[2]) ? ' ok' : '') + '">' + FWI + '<p>' + txt + (gz && !run ? ' <button type="button" class="link" data-act="fwplay" data-f="' + esc(nb.id) + '">Feuerwerk ansehen</button>' : '') + '</p>' + (all && off < 7 ? '<div class="gzd" role="img" aria-label="An ' + ok + ' von ' + all + ' Tagen mit Tagesziel geschafft">' + days.map(d => '<i class="' + (d.c === '1' ? 'on' : d.c === '0' ? 'no' : '') + '" title="' + dLabel(d.k) + (d.c === '1' ? ' geschafft' : d.c === '0' ? (d.k === t ? ' noch offen' : ' nicht geschafft') : ' ohne Ziel') + '">' + WD[pYmd(d.k).getDay()] + '</i>').join('') + '</div>' : '') + '</div>';
}
// Bild eines Nachbarn, während sein Feuerwerk läuft: Himmel und Berge, Feuerwerk, dann Haus und Garten
function sceneFw(P, pre, nb) {
  const q = gsCtx(P, 'night', seasonOf(today()), {who: nb.n}), W = '#' + (gsK() === 'night' ? 'nbw-' : 'nbn-'), R = s => s.replace(/hg-/g, pre + '-'), sv = (s, l) => '<svg viewBox="0 10 800 450" ' + (l ? 'role="img" aria-label="' + esc(l) + '"' : 'aria-hidden="true"') + ' font-family="Figtree,system-ui,sans-serif">' + s + '</svg>'; q.fw = true;
  return sv('<use href="' + W + 'air"/>' + R(gsDefs(q) + gsAir(q, ['rainbow', 'balloon', 'dragon'])) + '<use href="' + W + 'back"/>' + (q.o('aurora') ? R('<defs>' + GAUD + '</defs>' + gsAurora(q, true)) : '')) + fwCv(nb.id) + sv(R(gsDefs(q) + gsLand(q, true)), gsLabel(q)) + '<i class="fwg" aria-hidden="true"></i>';
}
