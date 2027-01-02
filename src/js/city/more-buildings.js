// --- Zehn weitere Gebäude. Jede Zeichnung bekommt die Zahl der Ausbauten l (0 bis 2) und zeichnet alles, was bis dahin dazugekommen ist.
// Wo sich Leute treffen, steht die Szene dazu in LB, sie läuft auf der Karte und in der Vorführung der Infokarte.
LBI.eis = gP('M-1.400 0L0 3L1.400 0Z', '#d9a066') + gC(-0.8, -0.7, 1.1, '#f3a5bd') + gC(0.8, -0.7, 1.1, '#fff4d8') + gC(0, -1.7, 1.1, '#8a5a34');
LBI.maske = gP('M-2.400-1.800H2.400V0A2.400 2.400 0 0 1-2.400 0Z', '#e0b23c') + gC(-0.9, -0.6, 0.4, '#3a2a10') + gC(0.9, -0.6, 0.4, '#3a2a10') + gL('M-1 .7Q0 1.500 1 .7', '#3a2a10', 0.5);

// Baumhäuser: Krone hinter und neben der Hütte, damit man sie gut sieht
const bhLaub = K => ({spring: ['#5fa45c', '#7cbd6f', '#a3d694'], summer: ['#3f8a4a', '#5aa35a', '#7fc07a'], autumn: ['#c1662c', '#dc8a3a', '#f1b85a'], winter: ['#8aa0b1', '#dce7ef', '#ffffff']})[K.q.se];
function bhHaus(K, x, y, z, c, d) {
  const L = bhLaub(K), X = stX(x, y), Y = stY(x, y, z), k = (a, b, r, i) => gC(X + a, Y - b, r, L[i]);
  let s = K.disc(x, y, 0, 24, '#1d2a20', gO(0.18)) + K.cyl(x, y, 6, 0, z, '#8a6242', '#8a6242', 4.5) + K.ln('#75502f', 1.6, [x, y, z * 0.5], [x + 15, y, z - 2]) + K.ln('#75502f', 1.6, [x, y, z * 0.5], [x, y + 15, z - 2]);
  s += k(-10, 9, 8, 0) + k(10, 9, 8, 0) + k(0, 20, 9.5, 0) + k(-6, 17, 7.5, 1) + k(7, 18, 7, 1) + k(-1, 24, 6, 2);
  s += K.box(x - 18, x + 18, y - 18, y + 18, z - 4, z, '#a9743f', K.W ? STSN : '#cda06a') + K.box(x - 13, x + 11, y - 15, y + 7, z, z + 24, c);
  for (let i = 0; i < 4; i++) s += K.ln(shade(c, 0.8), 0.5, [x - 13, y + 7.2, z + 5 + i * 5], [x + 11, y + 7.2, z + 5 + i * 5]);
  s += K.L(x - 11, x - 3, y + 7.4, z, z + 18, '#5b3a2a') + K.wL(x - 1, x + 10, y + 7.5, z + 7, z + 19, 1, 1, 0.8, 0.9) + K.wR(x + 11, y - 13, y + 5, z + 7, z + 19, 1, 1, 0.6, 0.9) + K.sat(x - 13, x + 11, y - 15, y + 7, z + 24, 13, d, c, 1, 4);
  let g = 'M' + sP(x - 18, y + 18, z + 8) + 'L' + sP(x + 18, y + 18, z + 8) + 'L' + sP(x + 18, y - 18, z + 8); for (let i = -18; i <= 18; i += 9) g += 'M' + sP(x + i, y + 18, z) + 'L' + sP(x + i, y + 18, z + 8) + 'M' + sP(x + 18, y + i, z) + 'L' + sP(x + 18, y + i, z + 8);
  return s + gL(g, '#8a5a34', 0.8) + k(-13, 3, 4.5, 1) + k(13, 4, 4.5, 0) + k(14, 7, 3, 2);
}
const bhLeiter = (K, x, y, z) => { let s = K.ln('#8a5a34', 1, [x - 4, y + 8, 0], [x - 4, y, z]) + K.ln('#8a5a34', 1, [x + 4, y + 8, 0], [x + 4, y, z]); for (let i = 1; i < 6; i++) s += K.ln('#8a5a34', 0.9, [x - 4, y + 8 - i * 8 / 6, z * i / 6], [x + 4, y + 8 - i * 8 / 6, z * i / 6]); return s; };
function bhBruecke(K, a, b) { // Hängebrücke, in der Mitte hängt sie durch
  const q = (t, d, z) => [a[0] + (b[0] - a[0]) * t + d, a[1] + (b[1] - a[1]) * t - d, a[2] + (b[2] - a[2]) * t - Math.sin(Math.PI * t) * 6 + z]; let s = ''; for (let i = 0; i < 9; i++) s += K.pg(i % 2 ? '#c08a52' : '#a9743f', q(i / 9, -4, 0), q((i + 0.8) / 9, -4, 0), q((i + 0.8) / 9, 4, 0), q(i / 9, 4, 0));
  for (const d of [-4, 4]) { s += K.ln('#8a5a34', 0.8, ...[0, 0.25, 0.5, 0.75, 1].map(t => q(t, d, 10))); for (const t of [0.2, 0.4, 0.6, 0.8]) s += K.ln('#8a5a34', 0.5, q(t, d, 0), q(t, d, 10)); } return s;
}
function bhBild(K, U, l) {
  let s = K.gr(4, 96, 4, 96, K.gras) + K.disc(52, 60, 0, 40, K.W ? '#e3e7ea' : '#dccdae') + K.bush(12, 46, 0.8, '#f3a5bd') + K.bush(46, 10, 0.8, '#ffd84d');
  if (!l) return s + bhHaus(K, 46, 44, 44, '#d9a86a', '#a8503a') + bhLeiter(K, 40, 64, 42) + K.ln('#6b4a2e', 1.1, [66, 62, 42], [66, 62, 16]) + K.box(60, 72, 59, 65, 13, 15, '#c65a50') + K.man(74, 80, '#5b8fbf') + K.man(28, 84, '#e08b48', '#6b4630') + K.bush(86, 88, 0.9, '#ffffff');
  if (l > 1) s += bhHaus(K, 34, 30, 78, '#e9dcc0', '#4f8f86') + bhBruecke(K, [26, 46, 78], [24, 54, 50]);
  s += bhHaus(K, 74, 30, 44, '#b5cdaa', '#3f6f9a') + bhBruecke(K, [44, 62, 46], [60, 44, 44]) + bhHaus(K, 28, 68, 46, '#d9a86a', '#a8503a') + bhLeiter(K, 20, 87, 44);
  s += K.man(56, 84, '#5b8fbf') + K.man(66, 76, '#e08b48', '#6b4630') + K.box(50, 66, 90, 96, 0, 5, '#7a5233', K.W ? '#ffffff' : '#6ea15c');
  if (l < 2) return s + K.bush(90, 84, 0.9, '#ffffff') + K.lamp(40, 94, 11);
  s += K.pg('#f2b84b', [92, 36, 44], [92, 46, 44], [93, 84, 2], [93, 74, 2]) + K.ln('#d08a2c', 1.3, [92, 46, 47], [93, 84, 5]) + K.ln('#d08a2c', 1.3, [92, 36, 47], [93, 74, 5]);
  return s + U.li([[46, 86, 52], [68, 66, 48], [92, 46, 50]], 9) + U.li([[10, 86, 52], [6, 96, 20]], 3) + K.lamp(40, 94, 11) + K.bush(78, 90, 0.8, '#ffffff');
}

// Streichelzoo: Tiere schauen nach rechts, d -1 dreht sie um, p 0 oder 1 Beine im Schritt, 2 Kopf unten
function zoTier(a, d, p, rei) {
  const w = p === 1 ? 0.8 : 0, B = (x, h, c, v) => gL('M' + x + '-' + h + 'L' + gn(x + (v ? w : -w)) + ' 0', c, 0.9), ab = p === 2;
  let s = gE(0, 0.2, a === 'pony' ? 6 : 4, 1.3, '#1d2a20', gO(0.18));
  if (a === 'schaf') s += B(-2, 2.5, '#4a4038', 1) + B(-0.8, 2.5, '#4a4038') + B(1.4, 2.5, '#4a4038', 1) + B(2.4, 2.5, '#4a4038') + gE(0, -4, 3.9, 2.5, '#f7f2e6') + gC(-2.4, -5.3, 1.5, '#fffdf6') + gC(0, -6, 1.7, '#fffdf6') + gC(2.1, -5.3, 1.5, '#fffdf6') + (ab ? gE(4.3, -1.6, 1.1, 1.6, '#4a4038') : gE(4, -6, 1.5, 1.2, '#4a4038') + gC(4.5, -6.3, 0.3, '#ffffff') + gC(3.2, -7, 0.8, '#f7f2e6'));
  else if (a === 'ziege') s += B(-2, 2.5, '#8f6a45', 1) + B(-1, 2.5, '#8f6a45') + B(1.5, 2.5, '#8f6a45', 1) + B(2.3, 2.5, '#8f6a45') + gE(0, -4, 3.3, 1.8, '#c99c6a') + gL('M-3.100-4.600l-.9-1.200', '#c99c6a', 0.8) + (ab ? gL('M2.600-4.400L4-2.100', '#c99c6a', 1.7) + gE(4.3, -1.6, 1, 1.3, '#dcb484') : gL('M2.400-4.600L3.500-6.600', '#c99c6a', 1.7) + gE(4.1, -7, 1.4, 0.95, '#dcb484') + gL('M3.500-7.800L2.300-9.300M4-7.900L3.200-9.600', '#6b5a48', 0.6) + gL('M4.300-6.100v1.100', '#f4efe4', 0.6) + gC(4.3, -7.2, 0.28, '#2b2118'));
  else if (a === 'alpaka') s += B(-2, 3.5, '#c9b896', 1) + B(-0.9, 3.5, '#c9b896') + B(1.5, 3.5, '#c9b896', 1) + B(2.4, 3.5, '#c9b896') + gE(0, -5, 3.7, 2.4, '#efe3c8') + gC(-3, -5.8, 1.1, '#efe3c8') + gL('M2.400-5.500L3-10.500', '#efe3c8', 2.3) + gE(3.7, -11.3, 1.5, 1, '#e2d2b0') + gC(2.7, -12.2, 1.3, '#f8efd9') + gL('M2.400-12.800l-.2-1.300M3.100-13l.2-1.200', '#e2d2b0', 0.7) + gC(4, -11.5, 0.3, '#2b2118');
  else s += B(-3.2, 4, '#7a4f2e', 1) + B(-2, 4, '#7a4f2e') + B(2, 4, '#7a4f2e', 1) + B(3.1, 4, '#7a4f2e') + gE(0, -5.8, 4.7, 2.5, '#9a683f') + gL('M-4.400-6.600q-1.700 1.200-1.200 4', '#f1dfbd', 1.3) + gL('M3.400-6.700L5.300-10', '#9a683f', 2.5) + gL('M2.700-7.700L4.300-11.100', '#f1dfbd', 1.3) + gE(6.3, -10.1, 1.9, 1.15, '#9a683f') + gL('M5-11.100l.1-1', '#9a683f', 0.8) + gC(6.3, -10.5, 0.3, '#2b2118') + gE(0, -8, 1.8, 0.8, '#c4392f') + (rei || '');
  return d < 0 ? '<g transform="scale(-1 1)">' + s + '</g>' : s;
}
const ZOZ = (K, x0, x1, y) => { let s = ''; for (let x = x0; x <= x1 + 0.1; x += 12) s += K.ln('#a9743f', 1.1, [x, y, 0], [x, y, 13]); return s + K.ln('#c08a52', 0.9, [x0, y, 6], [x1, y, 6]) + K.ln('#c08a52', 0.9, [x0, y, 11], [x1, y, 11]); }, ZOS = (K, x, y0, y1) => { let s = ''; for (let y = y0; y <= y1 + 0.1; y += 12) s += K.ln('#a9743f', 1.1, [x, y, 0], [x, y, 13]); return s + K.ln('#c08a52', 0.9, [x, y0, 6], [x, y1, 6]) + K.ln('#c08a52', 0.9, [x, y0, 11], [x, y1, 11]); };
function zoBild(K, U, l) {
  const rot = '#b5523f', w = '#fffaf0', er = K.W ? '#e6e3dc' : '#d8c294'; let s = K.gr(4, 196, 4, 96, K.gras) + K.gr(4, 196, 84, 97, K.pf) + K.gr(8, 116, 42, 82, mix(K.gras, er, 0.45));
  s += ZOZ(K, 8, 116, 12) + ZOS(K, 8, 12, 82);
  if (l < 2) s += K.sh(16, 62, 14, 40) + K.box(16, 62, 14, 40, 0, 28, rot) + K.L(28, 46, 40.3, 0, 22, '#6b2c22') + K.ln(w, 1, [28, 40.5, 0], [28, 40.5, 22], [46, 40.5, 22], [46, 40.5, 0]) + K.wR(62, 16, 38, 8, 22, 1, 1, 0.5, 0.8) + K.sat(16, 62, 14, 40, 28, 17, '#6b7482', rot, 0, 4);
  else s += K.sh(14, 90, 10, 42) + K.box(14, 90, 10, 42, 0, 40, rot) + K.L(36, 64, 42.3, 0, 30, '#6b2c22') + K.ln(w, 1.2, [36, 42.5, 0], [36, 42.5, 30], [64, 42.5, 30], [64, 42.5, 0]) + K.ln(w, 1, [36, 42.5, 0], [64, 42.5, 30]) + K.ln(w, 1, [64, 42.5, 0], [36, 42.5, 30]) + K.wL(16, 34, 42, 12, 30, 1, 1, 0.6, 0.8) + K.wL(68, 88, 42, 12, 30, 1, 1, 0.6, 0.8) + K.wR(90, 12, 40, 10, 30, 2, 1, 0.5, 0.8) + K.sat(14, 90, 10, 42, 40, 24, '#5b6472', rot, 0, 4) + U.sd(22, 82, 43, 38, 28, 60, 6) + K.cyl(104, 26, 11, 0, 56, '#dfe3e6') + K.dome(104, 26, 11, 56, 14, '#b9c3cc');
  s += K.box(70, 80, 46, 52, 0, 7, '#8a5a34', '#e3c25f') + (l < 2 ? K.tree(88, 24, 0.9) + K.tree(104, 16, 0.7, 1) : '') + K.disc(102, 54, 0, 8, '#6b7482') + K.disc(102, 54, 1, 6.5, U.wa);
  if (!l) s += K.tree(140, 26, 1) + K.tree(178, 30, 0.9, 1) + K.tree(186, 66, 0.8) + K.cyl(138, 62, 8, 0, 12, '#e3c25f', '#f0d98c') + K.cyl(152, 54, 8, 0, 12, '#e3c25f', '#f0d98c') + K.bank(166, 76) + K.bush(122, 40, 0.8, '#ffd84d');
  else s += K.disc(156, 50, 0, 37, er) + K.disc(156, 50, 0, 22, K.gras) + K.tree(156, 46, 0.7) + K.bush(150, 54, 0.6, '#f3a5bd') + K.tree(188, 10, 0.8) + K.tree(126, 12, 0.7, 1);
  return s + lbG(K, 'zoo') + U.fa(122, 86, 34, '#5fa278') + K.lamp(190, 92, 12) + (l > 1 ? U.li([[122, 90, 30], [156, 94, 34], [190, 92, 32]], 8, 1) : '');
}
LB.zoo = {vor: 16, vorn: n => !!n.gast, neu(o, l) {
  const K = o.K, N = o.nacht, Z = o.ti = []; for (let x = 8; x < 116; x += 12) lbE(o, x + 6, 82, ZOZ(K, x, x + 12, 82)); for (let y = 42; y < 82; y += 13.3) lbE(o, 116, y + 6, ZOS(K, 116, y, y + 13.3));
  const art = ['schaf', 'ziege', 'schaf', ...(l ? ['ziege'] : []), ...(l > 1 ? ['alpaka', 'alpaka'] : [])];
  art.forEach((a, i) => { const n = lbD(o, 20 + i * 15, 52 + (i * 11) % 24, '', {a2: a, s: 1, u: 0, v: a === 'ziege' ? 15 : 10, ph: o.r()}); n.mi = o.r() < 0.5 ? -1 : 1; Z.push(n); if (!N) n.G = (function* () { for (;;) { n.fr = false; const p = [14 + o.r() * 94, 48 + o.r() * 29]; n.mi = p[0] - p[1] < n.x - n.y ? -1 : 1; n.lauf = true; yield [p]; n.lauf = false; yield 0.6; if (o.r() < 0.6) { n.fr = true; yield lbZ(o, 2, 5); n.fr = false; } yield lbZ(o, 0.5, 2.5); } })(); else n.fr = true; });
  if (l) { const t = o.po = lbD(o, 156, 80, '', {s: 1}), k = {c: '#f2cf77', h: LBHT[1], r: 2, g: 0.74, a: 'shoch', f: 0, m: 'helm'}; t.w = o.r() * 6; t.rei = N ? '' : '<g transform="translate(-.6 -7.200) scale(.74)">' + lbFig(k, K).replace(/^<ellipse[^>]*>/, '') + '</g>'; if (!N) o.fu = lbM(o, {x: 156, y: 80, a: 'geh', c: '#4f8f86'}); }
  if (N) return; const wo = [26, 56, 88]; wo.slice(0, l ? 3 : 2).forEach((x, i) => lbF(o, (function* () { yield i * 3.5; for (;;) { // eine Familie am Zaun: füttern und streicheln
    const n = i % 2 ? lbKind(o, {x: 199, y: 90, bl: 0, bz: 1, gast: 1}) : lbKommt(o, {gast: 1}); n.ga = 'geh'; n.v = 20; let fertig = false; n.G = (function* () { yield [[Math.min(n.x, 194), 92], [x, 92], [x, 87]]; n.b = true; n.s = 1; n.a = 'halt'; const t = Z.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)); t.L = null; t.w = 0; const alt = t.G; t.G = (function* () { t.fr = false; t.lauf = true; t.mi = x - 77 < t.x - t.y ? -1 : 1; yield [[x + 2, 77]]; t.lauf = false; t.mi = -1; yield () => fertig; t.fr = false; })(); yield () => !t.lauf; t.fr = true; yield 1.2; lbB(o, n, lbW(o, ['herz', 'lach', 'herz']), 2); yield lbZ(o, 3, 5); n.a = 'wink'; yield 1.2; fertig = true; yield 0.3; t.G = alt; n.b = false; yield* lbHeim(o, n); })(); yield () => n.weg; yield lbZ(o, 2, 6);
  } })()));
}, takt(o, dt) {
  o.ti.forEach(n => { const p = n.fr ? 2 : n.lauf ? Math.floor((o.u * 5 + n.ph * 2) % 2) : 0; n.s2 = n.x + n.y; n.k = n.a2 + n.mi + p; n.t = zoTier(n.a2, n.mi, p); });
  const t = o.po; if (t) { if (!o.nacht) t.w += dt * 0.42; const f = w => [156 + 30 * Math.cos(w), 50 + 30 * Math.sin(w)], [x, y] = f(t.w), q = f(t.w + 0.1), d = (q[0] - x) - (q[1] - y) < 0 ? -1 : 1, p = o.nacht ? 0 : Math.floor((o.u * 4) % 2); t.x = x; t.y = y; t.s2 = x + y; t.k = 'po' + d + p; t.t = zoTier('pony', d, p, t.rei); const g = o.fu; if (g) { const [a, b] = f(t.w + 0.52), z = f(t.w + 0.62); g.x = a; g.y = b; g.a = 'geh'; g.s = (z[0] - a) - (z[1] - b) < 0 ? -1 : 1; g.b = (z[0] - a) + (z[1] - b) < -1.5; } }
}};

// Skatepark: Höhe der Rampe an der Stelle x, links und rechts gleich
const skH = (l, x) => { const R = l > 1 ? 44 : 32, h = l > 1 ? 46 : 30, d = Math.min(x - 12, 188 - x); return d >= R ? 0 : d <= 0 ? h : h * (1 - Math.sqrt(1 - (1 - d / R) ** 2)); };
function skRampe(K, l, re, y0, y1) {
  const R = l > 1 ? 44 : 32, c = '#c9a06a', f = '#dfe4e9', n = 7, X = i => (re ? 188 - R * i / n : 12 + R * i / n), h = skH(l, 12); let s = '', p = [[X(n), y1, 0]];
  const st = []; for (let i = 0; i < n; i++) { const a = X(i), b = X(i + 1); st.push(K.pg(K.W ? mix(f, '#ffffff', 0.5) : shade(f, re ? 0.78 + i * 0.03 : 1 - (n - i) * 0.012), [a, y0, skH(l, a)], [b, y0, skH(l, b)], [b, y1, skH(l, b)], [a, y1, skH(l, a)])); } s += (re ? st.reverse() : st).join('');
  for (let i = n; i >= 0; i--) p.push([X(i), y1, skH(l, X(i))]); const e = re ? 198 : 2; p.push([e, y1, h], [e, y1, 0]); s += K.gr(Math.min(e, X(0)), Math.max(e, X(0)), y0, y1, K.W ? STSN : '#c9a06a', h) + K.pg(shade(c, K.r ? 0.83 : 1), ...p) + (re ? K.R(198, y0, y1, 0, h, c) : '');
  return s + K.ln('#8b95a5', 1.5, [X(0), y0, h + 0.6], [X(0), y1, h + 0.6]) + K.ln('#dfe7ec', 0.8, [e, y0, h + 11], [e, y1, h + 11]) + [y0, (y0 + y1) / 2, y1].map(y => K.ln('#dfe7ec', 0.8, [e, y, h], [e, y, h + 11])).join('');
}
function skBild(K, U, l) {
  let s = K.gr(4, 196, 4, 96, K.W ? '#dde2e7' : '#b4bbc3') + K.gr(4, 196, 84, 97, K.pf);
  if (l) { s += K.box(50, 152, 8, 13, 0, 30, '#e9edf0'); [['#e0483a', 60, 12], ['#f5b301', 76, 18], ['#3f9fd0', 94, 12], ['#7f6bb0', 112, 19], ['#39b36b', 132, 13]].forEach(([c, x, z], i) => { const X = stX(x, 13.4), Y = stY(x, 13.4, z); s += gE(X, Y, 5, 4.6, c, gO(0.92)) + gL('M' + gn(X - 3) + ' ' + gn(Y + 1) + 'q2-' + (4 + i % 2) + ' 3.200-.6t3-1', '#ffffff', 0.9); }); } else s += K.tree(70, 12, 0.8) + K.tree(132, 12, 0.9, 1) + K.bush(100, 12, 0.8, '#ffd84d');
  if (l > 1) s += [30, 170].map(x => K.ln('#5b6472', 1.6, [x, 8, 0], [x, 8, 96]) + K.box(x - 9, x + 9, 5, 9, 92, 104, '#3c4658') + [x - 5, x, x + 5].map(a => gC(stX(a, 9.4), stY(a, 9.4, 98), 1.4, K.lit ? 'rgb(255,246,205)' : '#eef4f9')).join('') + (K.lit ? gE(stX(x, 9), stY(x, 9, 98), 20, 16, 'url(#hg-stg)') : '')).join('');
  s += skRampe(K, l, 0, 22, 74) + K.ln('#8fa0b0', 0.5, [56, 48, 0], [144, 48, 0]); s += skRampe(K, l, 1, 22, 74);
  if (l) s += K.disc(100, 48, 0, 25, '#9aa4ae') + K.disc(100, 48, -2.5, 20, '#7f8a95') + K.disc(100, 48, -4.5, 13, '#6d7782') + K.disc(100, 48, 0, 25, 'none', ' stroke="#eef2f5" stroke-width="1.1"');
  else s += K.box(82, 118, 42, 54, 0, 7, '#c9a06a') + K.ln('#8b95a5', 1.3, [78, 64, 0], [78, 64, 9], [122, 64, 9], [122, 64, 0]);
  return s + lbG(K, 'skate') + K.bank(70, 90) + (l ? K.bank(130, 90) : '') + K.lamp(18, 92, 12) + K.lamp(182, 92, 12) + (l > 1 ? U.fa(100, 88, 40, '#e0483a') : '');
}
const SKB = '<g>' + gL('M-3.200-.9L-2.300-.3H2.300L3.200-.9', '#c4392f', 0.9) + gC(-1.7, 0.3, 0.5, '#2f3644') + gC(1.7, 0.3, 0.5, '#2f3644') + '</g>';
LB.skate = {vor: 10, neu(o, l) {
  const Y = l ? [30, 68, ...(l > 1 ? [48] : [])] : [30, 68]; o.sk = Y.map((y, i) => { const n = lbM(o, {x: 100, y, a: 'halt', m: 'helm', c: ['#e08b48', '#5b8fbf', '#c65a50'][i], g: i === 1 ? 0.84 : 1}), b = lbD(o, 100, y, SKB, {}); return {n, b, t: o.r() * 6, y, v: l > 1 ? 1.25 : 1.1}; });
  const P = (x, y, i) => { const n = lbM(o, {x, y, a: 'steh', b: true, m: i % 2 ? 'kappe' : ''}); n.G = (function* () { for (;;) { yield lbZ(o, 2, 5); n.a = lbW(o, ['klatsch', 'jubel', 'wink', 'klatsch']); if (o.r() < 0.5) lbB(o, n, lbW(o, ['stern', 'lach']), 1.6); yield 1.8; n.a = 'steh'; } })(); }; [[62, 84], [136, 85], ...(l ? [[76, 86], [150, 84]] : []), ...(l > 1 ? [[88, 84], [122, 86], [164, 87]] : [])].forEach((p, i) => P(p[0], p[1], i));
}, takt(o, dt) {
  const l = o.l, H = skH(l, 12); o.sk.forEach(s => { // hin und her wie ein Pendel, oben an der Kante ein kleiner Sprung
    const A = l > 1 ? 94 : 88; s.t += dt * s.v; const c = Math.cos(s.t), q = Math.sin(s.t), x = 100 + A * c, r = Math.max(12, Math.min(188, x)), hoch = Math.max(0, Math.abs(c) - 0.93) / 0.07 * (l > 1 ? 24 : l ? 9 : 3); let z = skH(l, r) + hoch; if (l && Math.abs(s.y - 48) < 20 && Math.abs(r - 100) < 24) z -= 3;
    else if (!l && s.y === 68 && Math.abs(r - 100) < 30) z += 15 * (1 - ((r - 100) / 30) ** 2); s.n.x = r; s.n.y = s.y; s.n.z = z + 2.5; s.n.s = -q < 0 ? -1 : 1; s.n.a = hoch > 7 ? 'jubel' : z > H * 0.3 ? 'knie' : 'halt'; s.b.x = r; s.b.y = s.y; s.b.z = z; s.b.s2 = r + s.y - 0.5;
  });
}};

// Kletterturm: bunte Griffe, das Seil läuft oben über eine Rolle
const klGr = (K, x0, x1, z0, z1, f) => { const r = gRnd(x0 * 7 + z1 * 13 + 5), c = ['#e0483a', '#f5b301', '#39b36b', '#3f7fd0', '#a45fc0', '#f08a3c']; let s = ''; for (let z = z0 + 5; z < z1 - 3; z += 8) for (let x = x0 + 4; x < x1 - 2; x += 9) { const p = f(x + r() * 5, z + r() * 4); s += gE(p[0], p[1], 0.95, 0.75, c[Math.floor(r() * 6)]); } return s; };
function klBild(K, U, l) {
  const w = '#eae4d8', L = (x0, x1, y, z0, z1) => klGr(K, x0, x1, z0, z1, (x, z) => [stX(x, y), stY(x, y, z)]), R = (x, y0, y1, z0, z1) => klGr(K, y0, y1, z0, z1, (y, z) => [stX(x, y), stY(x, y, z)]);
  let s = K.gr(4, 96, 4, 96, K.pf) + K.gr(8, 92, 50, 82, '#4f8fc4') + K.gr(66, 92, 14, 82, '#4f8fc4') + K.tree(12, 12, 0.8) + K.sh(26, 66, 18, 50);
  s += K.box(26, 66, 18, 50, 0, 100, w) + K.pg(shade('#f2b84b', K.r ? 0.83 : 1), [26, 50.2, 0], [42, 50.2, 0], [34, 50.2, 46], [26, 50.2, 60]) + K.pg(shade('#5fa278', K.r ? 0.83 : 1), [66, 50.2, 100], [66, 50.2, 52], [50, 50.2, 74], [46, 50.2, 100]) + L(26, 66, 50.4, 0, 98) + K.pg(shade('#c65a50', K.r ? 1 : 0.83), [66.2, 50, 30], [66.2, 32, 0], [66.2, 50, 0]) + R(66.4, 18, 50, 0, 98);
  s += K.box(23, 69, 15, 56, 100, 106, '#5b6472') + (l > 1 ? '' : stHeb(106, U.fa(46, 30, 22, '#e0483a')));
  if (l) s += K.box(70, 92, 20, 44, 0, 50, '#d9cfbd') + klGr(K, 70, 92, 0, 48, (x, z) => [stX(x, 44.3), stY(x, 44.3, z)]) + R(92.3, 20, 44, 0, 48) + K.box(70, 92, 20, 44, 50, 53, '#5fa278') + K.ln('#3c4658', 0.9, [68, 50, 100], [92, 46, 53]) + U.li([[68, 52, 98], [92, 46, 54]], 5, 1);
  if (l > 1) s += K.pg('#2f3644', [28, 50.6, 4], [45, 50.6, 4], [45, 50.6, 98], [28, 50.6, 98]) + [32.5, 41].map(x => Array.from({length: 9}, (_, i) => gP('M' + sP(x - 1.5, 50.8, 9 + i * 10) + 'l1.800-1.200 .9 1.700z', '#ff5a4a')).join('')).join('') + K.box(30, 43, 50, 53, 88, 97, '#14181f') + K.L(32, 41, 53.3, 90, 95, K.lit ? 'rgb(255,110,90)' : '#ff6a52') + K.box(28, 64, 20, 46, 106, 126, '#e8f0f4') + K.wL(28, 64, 46, 107, 125, 4, 1, 0.88, 0.84, 0) + K.wR(64, 20, 46, 107, 125, 3, 1, 0.88, 0.84, 0) + K.box(25, 67, 17, 50, 126, 129, '#5fa278') + U.pv(30, 62, 22, 40, 129, 4);
  return s + lbG(K, 'kletter') + K.lamp(10, 92, 11) + K.bush(90, 92, 0.8, '#ffd84d');
}
LB.kletter = {vor: 14, neu(o, l) {
  const B = l ? [[36, 0], [56, 1]] : [[46, 0]]; o.se = B.map(([x, i]) => { const s = {x, t: lbD(o, x, 52, '', {roh: 1, s: x + 52})}; s.n = lbM(o, {x, y: 53, a: 'steh', b: true, c: ['#e08b48', '#5b8fbf'][i], m: 'helm gel', g: 0.95}); s.u = lbM(o, {x: x + 8, y: 72, a: 'halt', b: true, c: ['#5fa278', '#c65a50'][i]}); return s; });
  o.se.forEach((s, i) => { const n = s.n; n.G = (function* () { yield i * 4 + 0.5; for (;;) { const top = 84 - (l > 1 && !i ? 4 : 0); n.a = 'klett'; n.kl = l > 1 && !i ? 17 : 8.5; while (n.z < top) { yield () => n.z >= n.zi; if (n.zi >= top) break; n.kl2 = n.kl; n.kl = 0; yield lbZ(o, 0.2, 0.8); n.kl = n.kl2; n.zi = Math.min(top, n.z + 12 + o.r() * 18); } n.kl = 0; n.a = 'jubel'; lbB(o, n, 'stern', 2); s.u.a = 'klatsch'; yield 2; s.u.a = 'halt'; n.a = 'halt'; n.kl = -26; n.zi = 0; yield () => n.z <= 0; n.kl = 0; n.a = 'steh'; n.b = false; n.s = -1; s.u.b = true; lbB(o, s.u, 'lach', 1.6); yield 1.8; n.b = true; yield lbZ(o, 1, 3); n.zi = 14; } })(); n.zi = 14; });
  [[20, 88], [72, 88]].slice(0, l + 1).forEach(p => { const n = lbM(o, {x: p[0], y: p[1], b: true}); n.G = (function* () { for (;;) { yield lbZ(o, 3, 7); n.a = lbW(o, ['rede', 'wink', 'klatsch']); yield 2; n.a = 'steh'; } })(); });
}, takt(o, dt) { o.se.forEach(s => { const n = s.n; if (n.kl) n.z = Math.max(0, Math.min(90, n.z + n.kl * dt)); const k = Math.round(n.z); if (s.z === k) return; s.z = k; const r = (x, y, z) => gn(stX(x, y) - stX(s.x, 52)) + ' ' + gn(stY(x, y, z) - stY(s.x, 52)); s.t.k = 'seil' + k; s.t.t = gL('M' + r(s.x, 53, k + 12) + 'L' + r(s.x, 52, 99) + 'L' + r(s.x + 7, 70, 12), '#f4efe4', 0.5); }); }};

// Theater: Die Bühne steht vor dem Haus, der Vorhang hängt im Rahmen davor
function thBild(K, U, l) {
  const c = l > 1 ? '#f6efe0' : '#f1e4cc', r = '#a8323a', g = '#d9ae45'; let s = K.gr(4, 196, 4, 96, K.pf) + K.sh(24, 176, 10, 46) + K.box(24, 176, 10, 46, 0, 78, c);
  s += K.L(24, 176, 46.2, 0, 5, '#c9b893') + K.R(176.2, 10, 46, 0, 5, '#c9b893') + K.wL(25, 47, 46, 10, 70, 1, 2, 0.6, 0.7) + K.wL(153, 175, 46, 10, 70, 1, 2, 0.6, 0.7) + K.wR(176, 12, 44, 10, 70, 2, 2, 0.5, 0.7) + K.L(24, 176, 46.4, 74, 78, l ? g : '#c9b893') + K.R(176.4, 10, 46, 74, 78, l ? g : '#c9b893');
  if (l < 2) s += K.walm(24, 176, 10, 46, 78, 24, '#6b7482', 4, 0.8); else s += K.box(22, 178, 8, 48, 78, 82, c) + K.cyl(100, 28, 22, 82, 94, c) + [-0.5, 0.1, 0.7, 1.3, 1.9].map(a => K.ln('#c9b893', 1.2, [100 + 22 * Math.cos(a), 28 + 22 * Math.sin(a), 82], [100 + 22 * Math.cos(a), 28 + 22 * Math.sin(a), 94])).join('') + K.dome(100, 28, 23, 94, 32, g) + K.cone(100, 28, 4, 125, 14, '#f2cf77') + U.ge(26, 176, 14, 46, 82) + [38, 162].map(x => K.cyl(x, 34, 5, 82, 92, c) + K.dome(x, 34, 5.5, 92, 8, g)).join('');
  s += K.box(52, 148, 46, 68, 0, 12, '#8a5a34', '#c98f58') + K.L(56, 144, 46.5, 12, 62, '#3a2030') + K.pg(mix(r, '#3a2030', 0.35), [66, 46.7, 12], [134, 46.7, 12], [126, 46.7, 54], [74, 46.7, 54]) + K.disc(100, 46.8, 40, 10, '#f2cf77', gO(0.35));
  if (l) s += K.gr(90, 110, 69, 97, r) + [[30, 52], [170, 52]].map(p => K.box(p[0] - 9, p[0] + 9, 46, 54, 32, 36, c) + K.L(p[0] - 9, p[0] + 9, 54.2, 36, 42, g)).join('') + [34, 166].map(x => K.cyl(x, 62, 4, 0, 5, c) + K.fir(x, 62, 0.5)).join('');
  return s + lbG(K, 'theater') + K.lamp(14, 90, 13) + K.lamp(186, 90, 13) + (l ? [[56, '#fff3c4'], [144, '#fff3c4']].map(([x]) => gP('M' + sP(x, 70, 76) + 'L' + sP(x < 100 ? 78 : 104, 58, 13) + 'L' + sP(x < 100 ? 100 : 126, 58, 13) + 'Z', '#fff3c4', gO(K.lit ? 0.28 : 0.13))).join('') : '') + (l > 1 ? stHeb(82, U.fa(30, 24, 24, r) + U.fa(162, 24, 24, r)) : '');
}
function thVor(K, w) { // der Vorhang, w 0 zu bis 1 offen
  const r = '#b5343c', d = '#8f2630', h = 42 - w * 34; let s = ''; for (const q of [0, 1]) for (let i = 0; i < 6; i++) { const a = h / 6, x = q ? 142 - (i + 1) * a : 58 + i * a; s += K.L(x, x + a, 69, 13, 61, i % 2 ? d : r); } return s;
}
LB.theater = {vor: 15, vorn: n => !!n.pub, neu(o, l) {
  const K = o.K, c = '#f6efe0', g = '#d9ae45', r = '#b5343c'; o.w = 1; o.vo = 1; o.vh = lbD(o, 0, 0, '', {roh: 1, s: 400});
  lbE(o, 0, 0, K.box(50, 58, 66, 72, 12, 62, c) + K.box(142, 150, 66, 72, 12, 62, c) + K.box(48, 152, 46, 73, 62, 72, l ? r : c) + K.L(48, 152, 73.3, 62, 64, g) + gC(stX(94, 73.5), stY(94, 73.5, 68), 2.1, '#fffdf6') + gL('M' + gn(stX(94, 73.5) - 1) + ' ' + gn(stY(94, 73.5, 68) + 0.3) + 'q1 1.200 2 0', '#a8323a', 0.5) + gC(stX(106, 73.5), stY(106, 73.5, 68), 2.1, '#f2cf77') + gL('M' + gn(stX(106, 73.5) - 1) + ' ' + gn(stY(106, 73.5, 68) + 1) + 'q1-1.200 2 0', '#a8323a', 0.5), {s: 410});
  const S = l > 1 ? [[44, 82], [58, 82], [72, 82], [122, 82], [136, 82], [150, 82], [52, 93], [66, 93], [128, 93], [142, 93]] : l ? [[48, 84], [64, 84], [80, 84], [120, 84], [136, 84], [152, 84]] : [[58, 84], [76, 84], [106, 84], [124, 84]];
  S.forEach(p => lbE(o, 0, 0, K.box(p[0] - 5, p[0] + 5, p[1] - 3, p[1] + 3, 0, 6, l ? '#a8323a' : '#8a5a34'), {s: 500 + p[0] + p[1]})); const P = S.map((p, i) => lbM(o, {x: p[0], y: p[1], z: 4, a: 'sitz', b: true, s: i % 2 ? -1 : 1, s2: 500 + p[0] + p[1] + 1, pub: 1}));
  const KO = [['#e0b23c', 'kappe'], ['#7f6bb0', 'talar'], ['#5fa278', '']], A = KO.slice(0, l ? 3 : 2).map((k, i) => lbM(o, {x: 84 + i * 16, y: 57, z: 12, c: k[0], m: k[1] + ' frei', v: 17}));
  lbF(o, (function* () { for (;;) { // ein kurzes Stück: Auftritt, Gespräch, Applaus, Verbeugung, Vorhang
    o.vo = 1; yield 1.6; for (let i = 0; i < 6; i++) { const a = A[i % A.length], b = A[(i + 1) % A.length]; a.a = 'rede'; lbAn(a, b); a.b = false; lbB(o, a, lbW(o, ['herz', 'maske', 'note', 'frage', 'idee', 'stern']), 2); yield 2.2; a.a = 'steh'; if (i % 2) { a.L = [[a.x, a.y, 12], [Math.max(70, Math.min(130, a.x + (o.r() < 0.5 ? -12 : 12))), 55 + o.r() * 6, 12]]; a.u = 0; } yield 0.7; }
    A.forEach(a => { a.a = 'hilf'; a.b = false; a.s = 1; }); P.forEach(p => { p.a = 'sklatsch'; }); lbB(o, P[1], 'stern', 2.2); if (l) lbB(o, P[4], 'herz', 2.2); yield 1.6; A.forEach(a => { a.a = 'jubel'; }); yield 1.6; o.vo = 0; yield 2.4; P.forEach(p => { p.a = 'sitz'; }); A.forEach((a, i) => { a.x = 84 + i * 16; a.y = 57; a.a = 'steh'; }); lbB(o, P[2], 'lach', 2); yield 3;
  } })());
}, takt(o, dt) { o.w += Math.max(-dt * 0.8, Math.min(dt * 0.8, o.vo - o.w)); const k = Math.round(o.w * 30) / 30; if (k !== o.wk) { o.wk = k; o.vh.k = 'vh' + k; o.vh.t = thVor(o.K, k); } }};

// Museum: Skelett aus hellen Knochen, im dritten Schritt gleitet darüber ein Flugsaurier
function muDino(K, x, y) {
  const X = stX(x, y), Y = stY(x, y, 8), b = (d, w) => gL(d, '#f7f1de', w); let s = K.box(x - 30, x + 30, y - 9, y + 9, 0, 8, '#b9a98a', '#d6c9ae');
  return s + '<g transform="translate(' + gn(X) + ' ' + gn(Y) + ')' + (K.r ? ' scale(-1 1)' : '') + '">' + b('M-4-10L-5-5L-3.500 0M1-10L0-5L2 0', 1.5) + b('M-17-8Q-11-13-4-12T5-13Q9-15 9-22', 1.7) + [-3, -1, 1, 3, 5].map(i => b('M' + i + '-12.600q1.800 2.200.4 5', 0.9)).join('') + b('M6-12L9-9.500L8-8', 0.9) + gP('M7.500-25.500L14-25.200Q16-24.500 15.500-22.800L9.500-21Q6.500-22.500 7.500-25.500Z', '#f7f1de') + b('M10-20.500L14.500-21', 1.1) + gC(10, -24, 0.8, '#5b4a34') + '</g>';
}
function muBild(K, U, l) {
  const st = '#efe6d2', d = '#5f8f86'; let s = K.gr(4, 196, 4, 96, K.pf) + K.gr(6, 60, 62, 84, K.gras) + K.sh(14, 142, 12, 50) + K.box(14, 142, 12, 50, 0, 56, st) + K.wL(18, 52, 50, 8, 50, 2, 1, 0.5, 0.86) + K.wL(106, 140, 50, 8, 50, 2, 1, 0.5, 0.86) + K.wR(142, 14, 48, 8, 50, 3, 1, 0.5, 0.86) + K.L(14, 142, 50.3, 52, 56, '#d8c9a8') + K.R(142.3, 12, 50, 52, 56, '#d8c9a8');
  s += l > 1 ? K.box(16, 140, 14, 48, 56, 60, st) + K.cyl(78, 30, 21, 60, 72, st) + K.dome(78, 30, 22, 72, 30, K.lit ? '#ffe3a0' : '#a9d0e4') + K.cone(78, 30, 3, 101, 10, '#d9ae45') : K.walm(14, 142, 12, 50, 56, 20, d, 3, 0.7);
  s += K.box(56, 102, 50, 62, 0, 5, '#d6c9ae') + K.L(70, 88, 50.5, 5, 40, '#5b3a2a') + [60, 71, 87, 98].map(x => K.cyl(x, 58, 3, 5, 48, '#fbf6ea')).join('') + K.box(55, 103, 48, 63, 48, 54, st) + K.pg(shade(st, K.r ? 0.83 : 1), [55, 63.3, 54], [103, 63.3, 54], [79, 63.3, 69]) + K.pg(K.W ? STSN : shade(d, 0.95), [103, 63, 54], [103, 48, 54], [79, 48, 69], [79, 63, 69]) + gC(stX(79, 63.5), stY(79, 63.5, 59), 1.7, '#d9ae45');
  [[24, 46, '#c65a50'], [112, 134, '#3f7fb0']].forEach(([a, , c]) => { s += K.L(a + 6, a + 15, 51, 14, 46, c) + gC(stX(a + 10.5, 51.2), stY(a + 10.5, 51.2, 34), 1.5, '#fffaf0'); });
  if (!l) s += K.tree(162, 24, 1) + K.tree(184, 44, 0.85, 1) + K.bank(160, 66) + K.bush(178, 74, 0.8, '#f3a5bd');
  else { const g = K.lit ? 'rgb(255,226,150)' : '#cfe6f2', x = 168, y = 50; s += K.sh(148, 188, 30, 70) + K.pg(mix(g, '#7fa9c6', 0.25), [148, 70, 0], [188, 70, 0], [x, y, 52]) + K.pg(mix(g, '#4f7f9f', 0.45), [188, 70, 0], [188, 30, 0], [x, y, 52]); for (let i = 1; i < 5; i++) { const t = i / 5; s += K.ln('#ffffff', 0.6, [148 + 20 * t, 70 - 20 * t, 52 * t], [188 - 20 * t, 70 - 20 * t, 52 * t], [188 - 20 * t, 30 + 20 * t, 52 * t]) + K.ln('#ffffff', 0.5, [148 + 40 * t, 70, 0], [x, y, 52]) + K.ln('#ffffff', 0.5, [188, 70 - 40 * t, 0], [x, y, 52]); } s += K.L(162, 174, 70.3, 0, 15, '#3c4658') + K.tree(184, 12, 0.75) + K.tree(156, 12, 0.7, 1); }
  s += muDino(K, 40, 74) + K.man(66, 82, '#5b8fbf') + K.man(74, 86, '#e08b48', '#6b4630') + K.man(104, 78, '#7f6bb0') + K.lamp(112, 90, 13);
  if (l) s += K.man(150, 82, '#c65a50') + K.man(158, 86, '#4f8f86', '#7a4c30') + K.cyl(128, 78, 7, 0, 10, '#d6c9ae') + gP('M' + sP(128, 78, 10) + 'q-5-4-1-8q5-3 3-7q5 5 1 9q-1 3 0 6z', '#4f8f86');
  if (l > 1) { const X = stX(40, 60), Y = stY(40, 60, 112); s += '<g transform="translate(' + gn(X) + ' ' + gn(Y) + ')"><g class="st-float">' + gP('M-16-5Q-8-9 0-1Q8-9 16-5Q9-4 4 2L0 5L-4 2Q-9-4-16-5Z', '#a8683f') + gP('M-1-1L-1-6L7-9L2-5L1-1Z', '#8a5230') + gL('M-16-5Q-8-7 0 0Q8-7 16-5', '#e0a873', 0.7) + '</g></g>' + U.pv(112, 138, 18, 34, 60, 3) + U.gd(18, 50, 16, 46, 60, [[24, 42], [44, 42]]) + U.li([[112, 90, 32], [150, 92, 34], [188, 90, 32]], 7, 1) + K.lamp(188, 90, 13); }
  return s;
}

// Polizeiwache
const poLicht = (K, x, y, z) => { const X = stX(x, y), Y = stY(x, y, z); return (K.lit ? gE(X, Y - 2, 15, 12, '#4f8fff', gO(0.28)) : '') + gR(X - 2.2, Y - 1, 4.4, 1.4, '#2f3644', ' rx=".4"') + '<g class="tk-pu">' + gP('M' + gn(X - 1.8) + ' ' + gn(Y - 1) + 'v-1.600a1.800 1.800 0 0 1 3.600 0v1.600z', K.lit ? 'rgb(120,180,255)' : '#2f7fe0') + '</g>'; };
const poAuto = (K, x, y) => stCar(K, x, y, 0, '#f4f7fa') + K.L(x - 14, x + 14, y + 7.3, 4, 7, '#2f6fc0') + K.R(x + 14.3, y - 7, y + 7, 4, 7, '#2f6fc0') + gR(stX(x, y) - 2.4, stY(x, y, 16) - 1.3, 2.4, 1.3, '#2f7fe0') + gR(stX(x, y), stY(x, y, 16) - 1.3, 2.4, 1.3, '#7fb5ff');
function poBild(K, U, l) {
  const w = '#f3f5f8', b = '#2f5f9f', sch = (y, z) => kiV(K, 32, 68, y, z, gR(0, 0, 36, 10, b, ' rx="1"') + kiT('POLIZEI', 18, 7.9, 7.6, '#ffffff', 30)); let s = K.gr(4, 96, 4, 96, K.pf) + K.gr(8, 92, 70, 94, K.W ? '#dde2e7' : '#b9bfc6') + K.tree(10, 10, 0.8);
  if (l < 2) {
    const h = l ? 62 : 36; s += K.sh(18, 82, 18, 60) + K.box(18, 82, 18, 60, 0, h, w) + K.L(18, 82, 60.2, 0, 4, '#b9c3cc') + K.wL(20, 42, 60, 8, 26, 2, 1, 0.7, 0.9) + K.wL(58, 81, 60, 8, 26, 2, 1, 0.7, 0.9) + K.L(44, 56, 60.3, 0, 23, '#3c4658') + K.L(45.5, 54.5, 60.5, 2, 21, K.lit ? STLIT : '#a9cbe0') + K.wR(82, 20, 58, 8, 26, 3, 1, 0.6, 0.9) + K.L(18, 82, 60.4, 30, 36, b) + K.R(82.4, 18, 60, 30, 36, b);
    if (l) s += K.wL(20, 81, 60, 41, 57, 5, 1, 0.7, 0.9) + K.wR(82, 20, 58, 41, 57, 3, 1, 0.6, 0.9); s += K.box(15, 85, 15, 63, h, h + 4, '#e3e8ee', K.W ? STSN : '#8b95a5') + sch(61, l ? 41 : 40) + poLicht(K, 76, 54, h + 4) + (l ? U.pv(24, 60, 22, 42, h + 4, 4) + K.ln('#6b7482', 1.1, [72, 24, h + 4], [72, 24, h + 34]) + K.ln('#6b7482', 0.8, [67, 24, h + 26], [77, 24, h + 26]) : K.box(28, 42, 26, 36, h + 4, h + 10, '#c5ced7'));
  } else {
    s += K.sh(12, 88, 14, 62) + K.box(12, 88, 14, 62, 0, 50, w) + K.wL(14, 42, 62, 5, 46, 3, 2, 0.84, 0.84) + K.wL(58, 87, 62, 5, 46, 3, 2, 0.84, 0.84) + K.L(44, 56, 62.3, 0, 24, '#3c4658') + K.L(45.5, 54.5, 62.5, 2, 22, K.lit ? STLIT : '#a9cbe0') + K.wR(88, 16, 60, 5, 46, 3, 2, 0.7, 0.84) + K.box(38, 62, 62, 74, 25, 28, b) + U.gd(14, 86, 16, 60, 50, [[18, 56], [82, 56]]) + U.ge(13, 87, 16, 61, 50);
    s += K.box(20, 46, 20, 46, 50, 92, b) + K.wL(22, 44, 46, 54, 88, 1, 3, 0.7, 0.6, 0) + K.wR(46, 22, 44, 54, 88, 1, 3, 0.7, 0.6, 0) + U.gl(14, 52, 14, 52, 92, 110, 4, 4, 1) + K.box(12, 54, 12, 54, 110, 114, w, K.W ? STSN : '#5b6472') + poLicht(K, 46, 46, 114) + K.ln('#6b7482', 1.1, [26, 26, 114], [26, 26, 138]) + K.disc(26, 26, 128, 6, '#c5ced7') + U.pv(56, 82, 22, 40, 50, 3) + sch(63, 48);
  }
  s += poAuto(K, 30, 82) + K.man(58, 78, '#2f4f86') + K.bush(92, 64, 0.8, '#ffffff'); if (l) s += poAuto(K, 72, 84) + K.man(50, 90, '#2f4f86', '#6b4630'); return s + K.lamp(8, 92, 12) + (l > 1 ? stGrab(K, 92, 78, '#2f6fc0') + U.fa(8, 66, 48, b) : '');
}

// Apotheke
function apKreuz(K, x, y, z, r) { const X = stX(x, y), Y = stY(x, y, z), a = r * 0.36; return (K.lit ? gE(X, Y, r * 3, r * 2.6, '#39d07a', gO(0.25)) : '') + gP('M' + gn(X - a) + ' ' + gn(Y - r) + 'h' + gn(2 * a) + 'v' + gn(r - a) + 'h' + gn(r - a) + 'v' + gn(2 * a) + 'h' + gn(a - r) + 'v' + gn(r - a) + 'h' + gn(-2 * a) + 'v' + gn(a - r) + 'h' + gn(a - r) + 'v' + gn(-2 * a) + 'h' + gn(r - a) + 'Z', K.lit ? 'rgb(90,235,150)' : '#1f9a55', ' stroke="#ffffff" stroke-width=".8"'); }
function apBild(K, U, l) {
  const w = l > 1 ? '#fbfaf6' : '#f2ead6', g = '#2f8a5c'; let s = K.gr(4, 96, 4, 96, K.pf) + K.tree(12, 12, 0.8) + K.sh(22, 80, 20, 62);
  const laden = (x0, x1, y) => K.L(x0, x1, y + 0.2, 0, 28, g) + K.L(x0 + 3, x0 + 22, y + 0.4, 5, 25, K.lit ? STLIT : '#dff0e6') + stReihe(K, x0 + 4, x0 + 21, y + 0.6, 7, 6, 6, 1) + stReihe(K, x0 + 4, x0 + 21, y + 0.6, 16, 6, 6, 3) + K.L(x0 + 25, x0 + 35, y + 0.4, 0, 24, '#1f5f40') + K.L(x0 + 26.5, x0 + 33.5, y + 0.6, 7, 22, K.lit ? STLIT : '#bfe0ee') + K.L(x0 + 38, x1 - 3, y + 0.4, 5, 25, K.lit ? STLIT : '#dff0e6') + stReihe(K, x0 + 39, x1 - 4, y + 0.6, 7, 9, 4, 2);
  if (l < 2) s += K.box(22, 80, 20, 62, 0, 54, w) + laden(22, 80, 62) + K.R(80.2, 20, 62, 0, 28, g) + K.wR(80.3, 24, 58, 6, 25, 2, 1, 0.66, 0.9, 0) + K.wL(24, 79, 62, 33, 50, 3, 1, 0.5, 0.9) + K.wR(80, 22, 60, 33, 50, 2, 1, 0.5, 0.9) + K.walm(22, 80, 20, 62, 54, 22, '#a8503a', 4, 0.4) + stMark5(K, 22, 47, 62.5, 32, 9, '#3fa070');
  else s += K.box(18, 84, 16, 62, 0, 84, w) + laden(20, 82, 62) + K.R(84.2, 16, 62, 0, 28, g) + K.wR(84.3, 20, 58, 6, 25, 2, 1, 0.7, 0.9, 0) + K.wL(20, 83, 62, 32, 80, 4, 2, 0.74, 0.76) + K.wR(84, 18, 60, 32, 80, 3, 2, 0.66, 0.76) + U.ra(19, 30, 62.6, 30, 84) + K.gr(18, 84, 16, 62, '#cfe0d2', 84) + U.gl(24, 64, 20, 50, 84, 104, 5, 4, 1) + K.sat(24, 64, 20, 50, 104, 10, '#cfe6f2', '#dcecf4', 0, 1) + stHeb(84, K.bush(72, 54, 0.7, '#c99ae0') + K.bush(40, 56, 0.6, '#f3a5bd')) + U.ge(20, 83, 18, 61, 84);
  s += K.ln('#6b7482', 1, [80, 62, l > 1 ? 50 : 42], [90, 68, l > 1 ? 50 : 42]) + (l > 1 ? '<g class="tk-pu">' + apKreuz(K, 91, 69, 50, 5.5) + '</g>' : apKreuz(K, 90, 68, 42, 4.6));
  s += K.man(40, 76, '#ffffff') + K.man(48, 80, '#7f6bb0', '#6b4630') + K.lamp(90, 92, 12); if (!l) return s + K.bush(14, 78, 0.9, '#f3a5bd') + K.bank(22, 90);
  return s + [[10, 72, ['#c99ae0', '#a98fd0']], [10, 86, ['#8fcf6c', '#ffd84d']]].map(([x, y, c]) => K.box(x - 4, x + 20, y - 4, y + 5, 0, 5, '#8a5a34', K.W ? '#ffffff' : '#6b8f4a') + (K.W ? '' : [0, 4, 8, 12, 16].map((i, k) => K.ln('#4f8a4a', 0.8, [x + i, y, 5], [x + i, y, 11]) + gC(stX(x + i, y), stY(x + i, y, 12), 1.1, c[k % 2])).join(''))).join('') + K.bank(66, 90) + (l > 1 ? stGrab(K, 62, 82, '#2f8a5c') : '');
}

// Musikschule: unten eine Klaviatur über die ganze Front, aus den Fenstern steigen Noten
const muNote = (x, y, z, c, v) => '<g transform="translate(' + gn(stX(x, y)) + ' ' + gn(stY(x, y, z)) + ')"><g class="st-note" style="animation-delay:-' + v + 's">' + gE(-1.1, 0, 1.5, 1.1, c) + gE(3.1, -0.9, 1.5, 1.1, c) + gL('M.2-.1V-6.400L4.400-7.300V-1', c, 0.8) + '</g></g>';
const muTast = (K, x0, x1, y, z0, z1, n) => { const w = (x1 - x0) / n; return K.L(x0, x1, y, z0, z1, '#fffdf6') + Array.from({length: n - 1}, (_, i) => K.ln('#8b95a5', 0.35, [x0 + (i + 1) * w, y + 0.1, z0], [x0 + (i + 1) * w, y + 0.1, z1]) + (i % 7 !== 2 && i % 7 !== 6 ? K.L(x0 + (i + 0.68) * w, x0 + (i + 1.32) * w, y + 0.2, z0 + (z1 - z0) * 0.42, z1, '#242a36') : '')).join(''); };
function mkBild(K, U, l) {
  const c = '#e6a95c', d = '#7a3f5c'; let s = K.gr(4, 96, 4, 96, K.pf) + K.tree(12, 12, 0.85) + K.tree(90, 12, 0.7, 1);
  if (l < 2) s += K.sh(20, 80, 20, 60) + K.box(20, 80, 20, 60, 0, 56, c) + muTast(K, 20, 80, 60.3, 26, 36, 17) + K.wL(22, 42, 60, 5, 23, 1, 1, 0.74, 0.9) + K.wL(58, 78, 60, 5, 23, 1, 1, 0.74, 0.9) + K.L(44, 56, 60.3, 0, 22, d) + K.wL(22, 78, 60, 39, 54, 4, 1, 0.56, 0.86) + K.wR(80, 22, 58, 5, 23, 2, 1, 0.56, 0.9) + K.wR(80, 22, 58, 37, 54, 2, 1, 0.56, 0.86) + K.sat(20, 80, 20, 60, 56, 24, d, c, 0, 5) + (l ? U.sd(26, 54, 62, 52.8, 47, 69, 4) : '');
  else s += K.sh(14, 86, 14, 62) + K.box(14, 86, 14, 62, 0, 66, '#fbf3e4') + U.gl(15, 85, 58, 63, 0, 30, 8, 1, 1) + muTast(K, 14, 86, 63.4, 32, 46, 20) + K.R(86.3, 14, 62, 32, 46, '#242a36') + K.wL(16, 84, 62, 49, 63, 6, 1, 0.66, 0.86) + K.wR(86, 16, 60, 5, 28, 3, 1, 0.7, 0.9) + K.wR(86, 16, 60, 49, 63, 3, 1, 0.66, 0.86) + K.L(44, 57, 63.6, 0, 25, d) + K.cyl(50, 38, 25, 66, 76, '#f0dfc2') + K.dome(50, 38, 26, 76, 30, d) + K.cone(50, 38, 3, 105, 10, '#d9ae45') + U.pv(70, 84, 18, 34, 66, 2);
  const X = stX(l > 1 ? 80 : 72, 60), Y = stY(l > 1 ? 80 : 72, 60, l > 1 ? 72 : 50); if (l > 1) s += '<g transform="translate(' + gn(X) + ' ' + gn(Y) + ') scale(' + (K.r ? -1 : 1) + ' 1)">' + gL('M2-4Q5-8 2.500-11Q0-8 1-3L2 5Q2 8-.5 7', '#d9ae45', 1.3) + gL('M-1.500-2Q-4 2 0 3.500T4 0T0-1.500', '#d9ae45', 1.2) + '</g>';
  s += K.man(36, 82, '#5b8fbf') + K.ln('#a9642e', 1.8, [38, 84, 9], [44, 84, 15]) + K.man(62, 78, '#c65a50', '#6b4630') + muNote(32, 60, 50, d, 0.4) + muNote(62, 60, 54, '#3f6fa0', 1.7);
  if (!l) return s + K.bush(86, 84, 0.9, '#ffd84d') + K.bush(12, 80, 0.8, '#f3a5bd') + K.lamp(90, 92, 12);
  s += K.disc(24, 84, 0, 15, '#1d2a20', gO(0.14)) + K.cyl(24, 84, 14, 0, 5, '#c98f58', '#e0b27c') + [[12, 80], [32, 76], [18, 95], [36, 90]].map(p => K.ln('#fffaf0', 1.2, [...p, 5], [...p, 30])).join('') + stHeb(5, K.man(22, 84, '#7f6bb0') + K.man(28, 86, '#5fa278', '#7a4c30')) + K.cone(24, 84, 18, 30, 13, d) + muNote(24, 90, 42, '#e0b23c', 1);
  return s + K.lamp(90, 92, 12) + K.bank(66, 92) + (l > 1 ? K.man(74, 84, '#2f3644') + K.man(82, 80, '#2f3644', '#eab98f') + muNote(50, 62, 80, '#d9ae45', 2.2) + U.li([[42, 90, 28], [66, 96, 26], [90, 92, 32]], 6) : K.bush(86, 82, 0.8, '#ffd84d'));
}

// Eisdiele mit Riesenwaffel
const eiWaffel = (K, x, y, z, n) => { const X = stX(x, y), Y = stY(x, y, z), f = ['#f3a5bd', '#fff1cf', '#8a5a34', '#a9dcc0']; return '<g transform="translate(' + gn(X) + ' ' + gn(Y) + ')">' + gP('M-7.500-14Q0-10.500 7.500-14L0 4Z', '#d9a066') + gL('M-5-9.500L2.500-1.500M-7-14L4.500-5M5-9.500L-2.500-1.500M7-14L-4.500-5', '#b87d42', 0.6) + (n > 2 ? gC(0, -30, 6, f[3]) + gC(-1.800, -31.800, 1.800, '#ffffff', gO(0.45)) : '') + (n > 1 ? gC(0, -24.500, 6.600, f[2]) : '') + gC(-4.400, -17, 6.200, f[0]) + gC(4.400, -17, 6.200, f[1]) + gC(-6, -19, 1.800, '#ffffff', gO(0.45)) + gC(0, n > 2 ? -36.500 : n > 1 ? -31.500 : -23.800, 1.700, '#d8372b') + '</g>'; };
function eiBild(K, U, l) {
  const c = '#bfe3d4', r = '#e8879c', w = '#fffaf0'; let s = K.gr(4, 96, 4, 96, K.pf) + K.sh(20, 78, 12, 50) + K.tree(8, 14, 0.75); const h = l > 1 ? 66 : 38;
  s += K.box(20, 78, 12, 50, 0, h, c) + K.L(20, 78, 50.2, 0, 6, r) + K.R(78.2, 12, 50, 0, 6, r) + K.L(26, 56, 50.3, 10, 28, K.lit ? STLIT : '#3f5a5f') + K.L(28, 54, 50.5, 11, 15, w) + [0, 1, 2, 3, 4].map(i => gC(stX(31 + i * 5, 50.6), stY(31 + i * 5, 50.6, 15.5), 1.2, ['#f3a5bd', '#fff1cf', '#8a5a34', '#a9dcc0', '#f2b84b'][i])).join('') + K.man(44, 51, '#ffffff') + K.L(25, 57, 50.8, 6, 12, w) + K.L(61, 73, 50.3, 0, 26, r) + K.L(63, 71, 50.5, 9, 23, K.lit ? STLIT : '#dff0e6') + K.wR(78, 14, 48, 9, 28, 2, 1, 0.66, 0.9) + K.box(17, 81, 9, 53, h, h + 4, w, K.W ? STSN : '#f6dfe3');
  if (l > 1) s += K.wL(22, 76, 50, 42, 62, 4, 1, 0.76, 0.86) + K.wR(78, 14, 48, 42, 62, 3, 1, 0.7, 0.86) + U.ge(18, 80, 11, 52, h + 4) + U.sc(70, 22, h + 4, r) + stHeb(h + 4, K.man(64, 40, '#5b8fbf') + K.man(72, 44, '#e08b48', '#6b4630') + K.bush(26, 46, 0.6, '#f3a5bd'));
  s += stMark5(K, 20, 78, 50.5, 33, 11, r); return s + eiWaffel(K, 42, 28, h + 4, l + 1) + lbG(K, 'eisd') + K.lamp(94, 62, 12) + (l ? U.li([[20, 62, 27], [50, 66, 28], [94, 62, 30]], 8, 1) : K.bush(90, 20, 0.8, '#f3a5bd'));
}
LB.eisd = {vor: 20, neu(o, l) {
  const c = o.K.W ? '#f4f8fb' : '#e8879c'; if (l) lbGastro(o, l > 1 ? [[24, 86], [78, 82]] : [[78, 82]], [66, 54], {schirm: [c, mix(c, '#ffffff', 0.4)]}); o.q2 = []; const platz = i => [40 - i * 1, 60 + i * 10];
  lbF(o, (function* () { yield 0.5; for (;;) { if (o.q2.length < 3) { const n = o.r() < 0.4 ? lbKind(o, {x: 99, y: 90, bl: 0, bz: 1, ga: 'geh', v: 22}) : lbKommt(o); o.q2.push(n); n.G = (function* () { // anstellen, aufrücken, bestellen, schlecken
    let i = o.q2.indexOf(n); yield [[Math.min(n.x, 94), 92], [52, 92], platz(i)]; for (;;) { n.b = true; const j = o.q2.indexOf(n); if (j < i) { i = j; yield [platz(i)]; continue; } if (!i) break; yield () => o.q2.indexOf(n) < i; }
    n.b = true; n.a = 'rede'; lbB(o, n, 'eis', 1.8); yield 2.2; n.a = 'halt'; yield 0.8; n.b = false; n.m = (n.m || '') + ' eis'; n.ga = 'trag'; o.q2.shift(); yield [[56, 62], [60, 78]]; n.a = 'trag'; n.s = 1; lbB(o, n, lbW(o, ['lach', 'herz']), 1.8); yield 2; n.ga = 'geh'; yield* lbHeim(o, n); })(); } yield lbZ(o, 2.5, 6); } })());
}};

[['baumhaus', bhBild, ['Zweites Baumhaus mit Hängebrücke', 'Drittes Baumhaus, Rutsche und Lichterketten']], ['zoo', zoBild, ['Ponyreiten auf der Runde', 'Große Scheune und Alpakas']], ['skate', skBild, ['Mulde und bunte Graffitiwand', 'Hohe Halfpipe mit Flutlicht und Publikum']],
  ['kletter', klBild, ['Zweites Seil und ein Felsblock', 'Speedwand mit Uhr und Hütte ganz oben']], ['theater', thBild, ['Roter Teppich, Logen und Scheinwerfer', 'Opernhaus mit goldener Kuppel']], ['museum', muBild, ['Gläserne Pyramide mit neuer Ausstellung', 'Glaskuppel und ein Flugsaurier über dem Eingang']],
  ['polizei', poBild, ['Zweites Stockwerk, Funkmast und Streifenwagen', 'Moderne Leitstelle mit Turm']], ['apo', apBild, ['Kräutergarten und Bank', 'Gesundheitshaus mit Gewächshaus auf dem Dach']], ['musik', mkBild, ['Musikpavillon im Hof', 'Konzertsaal mit Kuppel']], ['eisd', eiBild, ['Tische im Freien und neue Sorten', 'Dachterrasse und Riesenwaffel mit vier Kugeln']]
].forEach(([id, f, t]) => { STD[id] = K => f(K, stKitU(K), 0); STU[id] = {t, d: (K, U, c, r, l) => f(K, U, l)}; });
Object.assign(STREI, {zoo: 90, skate: 80, kletter: 75, theater: 150, museum: 160, polizei: 130, apo: 80, musik: 95, eisd: 45});
[['apo', 0], ['polizei', 1], ['musik', 2], ['eisd', 3], ['zoo', 4], ['skate', 4], ['kletter', 4], ['theater', 5], ['museum', 5]].forEach(([id, b]) => STBER[b][1].push(id));
Object.assign(PAF, {baumhaus: 2, apo: 2, eisd: 2, zoo: 2, polizei: 3, skate: 3, kletter: 3, musik: 4, theater: 5, museum: 5});
