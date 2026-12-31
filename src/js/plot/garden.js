// Hohe Hecke (v45, 2026-12-23): ersetzt den Lattenzaun. Hinten und an den Seiten ist sie hoch, vorn niedriger, damit der Garten zu sehen bleibt.
const heC = q => ({spring: ['#4f9850', '#39793f', '#86c46c'], summer: ['#3d8046', '#2c6237', '#6aa95f'], autumn: ['#64843f', '#4a6732', '#c79a3e'], winter: ['#3f7255', '#2c573f', '#6f9c80']}[q.se]);
// Blattmuster: n Blätter je Kachel, am Rand doppelt gezeichnet, damit keine Naht zu sehen ist
function heDefs(q) {
  if (!q.o('heck')) return '';
  const c = heC(q), g = gRnd(31), t = ['', '', '', '']; for (let i = 0; i < 74; i++) { const x = g() * 52, y = g() * 40, a = g() * 6.28, l = 3.2 + g() * 2, w = 1.5 + g() * 0.6, C = Math.cos(a), N = Math.sin(a), k = i % 9 === 0 ? 3 : i % 3; [0, x < 6 ? 52 : x > 46 ? -52 : 0].forEach((ox, n) => [0, y < 6 ? 40 : y > 34 ? -40 : 0].forEach((oy, m) => { if ((n && !ox) || (m && !oy)) return; t[k] += 'M' + gn(x + ox - C * l) + ' ' + gn(y + oy - N * l) + 'Q' + gn(x + ox - N * w) + ' ' + gn(y + oy + C * w) + ' ' + gn(x + ox + C * l) + ' ' + gn(y + oy + N * l) + 'Q' + gn(x + ox + N * w) + ' ' + gn(y + oy - C * w) + ' ' + gn(x + ox - C * l) + ' ' + gn(y + oy - N * l) + 'Z'; })); }
  const p = (id, tr, f) => '<pattern id="hg-' + id + '" width="52" height="40" patternUnits="userSpaceOnUse" patternTransform="' + tr + '">' + gR(0, 0, 52, 40, shade(c[0], f)) + gP(t[0], shade(c[1], f)) + gP(t[1], shade(mix(c[0], c[2], 0.4), f)) + gP(t[2], shade(mix(c[0], c[1], 0.55), f)) + gP(t[3], shade(c[2], f)) + '</pattern>';
  return p('hkv', 'scale(.92)', 1) + p('hkh', 'scale(.62)', 0.93) + p('hkl', 'matrix(.36 -.62 0 1 0 0)', 0.98) + p('hkr', 'matrix(-.36 -.62 0 1 0 0)', 0.76) + p('hko', 'scale(.7 .3)', 1.16);
}
// Oberkante aus kleinen Bögen von a nach b
function heKant(a, b, n, h, seed) { const g = gRnd(seed), dx = (b[0] - a[0]) / n, dy = (b[1] - a[1]) / n; let s = ''; for (let i = 0; i < n; i++) s += 'q' + gn(dx * 0.5) + ' ' + gn(dy * 0.5 - h * (0.6 + g() * 0.8)) + ' ' + gn(dx) + ' ' + gn(dy); return s; }
const heDk = (d, o) => gP(d, '#0f2418', gO(o));
// Blüten im Frühling, bunte Blätter im Herbst: Punkte in einem Viereck aus zwei senkrechten Kanten [x, oben, unten]
function heTupf(q, a, b, n, seed, r) {
  if (q.se !== 'spring' && q.se !== 'autumn') return '';
  const g = gRnd(seed), l = ['', '']; for (let i = 0; i < n; i++) { const u = g(), v = 0.06 + g() * 0.8, x = a[0] + (b[0] - a[0]) * u, o = a[1] + (b[1] - a[1]) * u, m = a[2] + (b[2] - a[2]) * u; l[i % 2] += q.se === 'spring' ? gBlob(x, o + (m - o) * v, r, r * 0.9, 5, i) : gFlat(x, o + (m - o) * v, r * 1.3, r * 0.8, i + seed); }
  return q.se === 'spring' ? gP(l.join(''), '#ffffff', gO(0.94)) : gP(l[0], '#e2a53a', gO(0.92)) + gP(l[1], '#c8602a', gO(0.92));
}
function heB(q) { // hinten und an den Seiten
  if (gvAn(q)) return gvHecke(q);
  const W = q.win; let s = '';
  // hinten: Schatten am Fuß, Wand, helle Oberseite
  s += gP('M58 254' + heKant([58, 254], [742, 254], 62, 2.6, 5) + 'V318H58Z', 'url(#hg-hkh)') + heDk('M58 300H742V318H58Z', 0.2) + heDk('M58 309H742V318H58Z', 0.22) + gP('M58 255' + heKant([58, 255], [742, 255], 62, 2.6, 5) + 'V259' + heKant([742, 259], [58, 259], 48, -1.6, 9) + 'Z', mix(heC(q)[2], '#ffffff', 0.12), gO(0.55)) + heTupf(q, [70, 262, 312], [730, 262, 312], 120, 3, 1.5);
  if (W) s += gP('M56 258' + heKant([56, 258], [744, 258], 40, 5, 7) + 'v3' + heKant([744, 261], [56, 261], 34, -4.4, 8) + 'Z', '#ffffff');
  [0, 1].forEach(k => {
    const X = x => (k ? 800 - x : x), P = a => 'M' + a.map(p => gn(X(p[0])) + ' ' + gn(p[1])).join('L') + 'Z', n = heKant([X(0), 336], [X(62), 254], 14, 3, 11 + k);
    // Stirnseite vorn, Innenseite, Oberseite. Innen liegt links in der Sonne und rechts im Schatten
    s += gP('M' + X(-24) + ' 335' + heKant([X(-24), 335], [X(0), 336], 3, 2.4, 14) + 'V454H' + X(-24) + 'Z', 'url(#hg-hkv)') + (k ? '' : heDk(P([[-24, 335], [0, 336], [0, 454], [-24, 454]]), 0.16));
    s += gP('M' + X(0) + ' 454V336' + n + 'V318Z', 'url(#hg-hk' + (k ? 'r' : 'l') + ')') + heDk(P([[0, 454], [0, 428], [62, 303], [62, 318]]), 0.2) + heDk(P([[0, 454], [0, 441], [62, 311], [62, 318]]), 0.22);
    s += gP('M' + X(-24) + ' 335' + heKant([X(-24), 335], [X(49), 252], 14, 2.6, 21) + 'L' + X(62) + ' 254' + heKant([X(62), 254], [X(0), 336], 14, -2.2, 11) + 'Z', 'url(#hg-hko)') + gP('M' + X(-24) + ' 335' + heKant([X(-24), 335], [X(49), 252], 14, 2.6, 21) + 'L' + X(62) + ' 254' + heKant([X(62), 254], [X(0), 336], 14, -2.2, 11) + 'Z', '#eaf7cf', gO(0.2));
    s += heTupf(q, [X(2), 346, 440], [X(58), 264, 312], 34, 40 + k, 2.2) + heTupf(q, [X(-22), 344, 440], [X(-2), 344, 440], 12, 50 + k, 2.4);
    if (W) s += gP('M' + X(-26) + ' 338' + heKant([X(-26), 338], [X(48), 252], 12, 3.6, 23) + 'L' + X(64) + ' 253' + heKant([X(64), 257], [X(2), 341], 11, -4.6, 25) + 'L' + X(-26) + ' 342Z', '#ffffff') + gP('M' + X(64) + ' 256' + heKant([X(64), 257], [X(2), 341], 11, -4.6, 25) + 'L' + X(0) + ' 338L' + X(62) + ' 254Z', '#cfdeec', gO(0.9));
  });
  return s;
}
function heF(q) { // vorn, mit zwei Kugelbüschen am Tor. Das Tor und seine Pfosten bleiben
  const W = q.win, c = heC(q), z = GPART.fence(q), tor = z.slice(z.indexOf('<path d="M355 424')); let s = gP('M-24 454H336V459H-24ZM464 454H824V459H464Z', '#000', gO(0.13));
  [0, 1].forEach(k => {
    const X = x => (k ? 800 - x : x), a = [X(-24), 430], b = [X(326), 430], wand = 'M' + a.join(' ') + heKant(a, b, 34, 2.8, 61 + k) + 'V456H' + X(-24) + 'Z', dk = 'M' + a.join(' ') + heKant(a, b, 34, 2.8, 61 + k) + 'V435' + heKant([b[0], 435], [a[0], 435], 28, -1.6, 63) + 'Z';
    s += gP(wand, 'url(#hg-hkv)') + heDk('M' + X(-24) + ' 442H' + X(326) + 'V456H' + X(-24) + 'Z', 0.16) + heDk('M' + X(-24) + ' 449H' + X(326) + 'V456H' + X(-24) + 'Z', 0.2) + gP(dk, mix(c[2], '#ffffff', 0.2), gO(0.6)) + heTupf(q, [X(-20), 436, 452], [X(322), 436, 452], 56, 70 + k, 2.3);
    if (W) s += gP('M' + X(-26) + ' 433' + heKant([X(-26), 433], [X(327), 433], 24, 5.4, 81) + 'v4' + heKant([X(327), 437], [X(-26), 437], 22, -5, 83) + 'Z', '#ffffff') + gP('M' + X(-26) + ' 437' + heKant([X(-26), 437], [X(327), 437], 22, 5, 83) + 'v1.600' + heKant([X(327), 438.6], [X(-26), 438.6], 22, -5, 83) + 'Z', '#c5d6e6', gO(0.7));
    // Pfeiler mit Kugel
    const m = X(330), r = gRnd(5 + k); s += gP('M' + (m - 10.6) + ' 456V414' + heKant([m - 10.6, 414], [m + 10.6, 414], 3, 2, 91) + 'V456Z', 'url(#hg-hkv)') + heDk('M' + (m - 10.6) + ' 414h5v42h-5zM' + (m - 10.6) + ' 446h21.200v10h-21.200z', 0.16) + gP(gBlob(m, 401, 13.4, 13.2, 15, 7 + k), 'url(#hg-hkv)') + gP(gBlob(m + 3, 396.4, 8, 6.4, 9, 3 + k), mix(c[2], '#ffffff', 0.24), gO(0.42)) + heDk('M' + (m - 12.8) + ' 403a13 13 0 0 0 25.600 1a16 12 0 0 1-25.600-1z', 0.22) + heTupf(q, [m - 9, 392, 412], [m + 9, 392, 412], 7, 95 + k, 2.2);
    if (W) s += gP('M' + (m - 12) + ' 398.600C' + (m - 11) + ' 390.400 ' + (m - 5) + ' 386.400 ' + m + ' 386.400S' + (m + 11) + ' 390.400 ' + (m + 12) + ' 398.600Q' + (m + 8.4) + ' 395.600 ' + (m + 5) + ' 399Q' + m + ' 395.600 ' + (m - 4.6) + ' 399.200Q' + (m - 8) + ' 395.800 ' + (m - 12) + ' 398.600Z', '#ffffff');
  });
  return (gvAn(q) ? gvVorn(q) : '') + s + tor;
}
// Die Hecke in klein für die Stadt: hinten hoch, vorn niedrig, vorn mit Lücke am Tor
function heHof(K, vorn) {
  const c = heC(K.q), W = K.W, S = mix(c[0], c[1], 0.35), T = W ? '#ffffff' : mix(c[2], c[0], 0.35), b = (a, z) => K.box(a[0], a[1], a[2], a[3], 0, z, S, T);
  if (!vorn) return b([3, 197, 3, 11], 29) + b([3, 11, 11, 197], 29);
  return b([189, 197, 11, 189], 12) + b([3, 97, 189, 197], 12) + b([127, 197, 189, 197], 12) + [97, 127].map(x => gC(stX(x, 193), stY(x, 193, 17), 4.6, S) + gC(stX(x, 193) + 1, stY(x, 193, 18.4), 2.6, W ? '#ffffff' : T)).join('');
}
// Flügel der Windmühle: vier gleiche Arme, gedreht um die Nabe
function gsMillW(q) {
  const l = GMH[2], W = q.win; let a = gL('M0 0V' + -l, '#6d4425', 1.8) + gR(1, -l + 0.6, 6.4, l - 7, W ? '#f4f8fc' : '#fffaf0', ' stroke="#8b5a33" stroke-width=".9"') + gL('M1 ' + gn(-l + 6) + 'h6.4M1 ' + gn(-l + 11.6) + 'h6.4M1 ' + gn(-l + 17) + 'h6.4M4.2 ' + gn(-l + 0.8) + 'V-6.6', '#b28a5e', 0.7);
  return '<g transform="translate(' + GMH[0] + ' ' + GMH[1] + ')"><g class="gs-mill">' + [20, 110, 200, 290].map(r => '<g transform="rotate(' + r + ')">' + a + '</g>').join('') + '</g>' + gC(0, 0, 2.8, '#5b3a20') + gC(-0.6, -0.6, 1, '#b28a5e') + '</g>';
}
Object.assign(GLIT, {
  balloon(q) { return gE(600, 46, 58, 54, 'url(#hg-glow)', gO(q.k === 'night' ? 0.75 : 0.5)) + gP('M572 45C572 28 584 17 600 17S628 28 628 45C628 59 615 68 607 80H593C585 68 572 59 572 45Z', '#ffb347', gO(q.k === 'night' ? 0.5 : 0.36)) + gE(600, 62, 13, 18, 'url(#hg-glow)', gO(0.9)) + gP('M597.6 87q-1.4-3.4 2.4-7q3.8 3.6 2.4 7q-2.4 2-4.8 0z', '#fff3b0') + gC(600, 85, 8, 'url(#hg-glow)', gO(0.8)); },
  dragon(q) { return q.k === 'eve' ? '' : '<g transform="translate(' + GDR.x + ' ' + GDR.y + ') scale(' + GDR.s + ')">' + gC(-50, -9, 15, 'url(#hg-glow)', gO(0.75)) + '<g class="gs-fire">' + gP('M-42.4-9.4C-47-14-54-13-61-9C-55-9-55-6-59-4C-52-3.4-46-4.6-42.4-9.4Z', '#ff9a3d') + gP('M-43-9.2C-47-11.6-51-11-55-8.4C-51-8.4-50-6.6-52-5.6C-48-5.6-45-6.6-43-9.2Z', '#fff0a8') + '</g></g>'; },
  castle(q) { const y = q.k === 'eve' ? '#ffe0a0' : '#ffd877'; return gC(697, 184, 62, 'url(#hg-glow)', gO(q.k === 'night' ? 0.3 : 0.16)) + gP('M655.6 184h3.2v5h-3.2zM655.8 195h2.8v4.4h-2.8zM696.4 154h3.2v5h-3.2zM696.6 164h2.8v4.4h-2.8zM728.6 168h3.2v5h-3.2zM728.8 182h2.8v4.4h-2.8zM728.6 196h3.2v5h-3.2zM672.6 169h2.6v4h-2.6zM684 192a2.4 2.4 0 0 1 4.8 0v5h-4.8zM695.6 192a2.4 2.4 0 0 1 4.8 0v5h-4.8zM707.2 192a2.4 2.4 0 0 1 4.8 0v5h-4.8zM697 176.4h4v4.6h-4z', y) + gC(697, 208, 9, 'url(#hg-glow)', gO(0.6)); },
  mill(q) { return gC(31.7, 265.7, 9, 'url(#hg-glow)', gO(0.55)) + gR(30, 263, 3.4, 5.4, '#ffd877') + gL('M31.7 263v5.4M30 265.6h3.4', '#8d7a5a', 0.8); },
  tower(q) {
    const n = q.k === 'night', g = n ? '#ffd877' : '#ffe6a6', b = n ? '#8d7a5a' : '#a89a8a', y = q.o('roof') && q.rf === 'flach' ? 184 : 172, w = (cx, a, h) => gP('M' + gn(cx - a) + ' ' + (y + 28) + 'V' + (y - h) + 'a' + a + ' ' + a + ' 0 0 1 ' + a * 2 + ' 0V' + (y + 28) + 'Z', g) + gL('M' + cx + ' ' + gn(y - h - a) + 'V' + (y + 28) + 'M' + gn(cx - a) + ' ' + (y - h + 1) + 'h' + a * 2 + 'M' + gn(cx - a) + ' ' + (y + 13) + 'h' + a * 2, b, 1.6);
    return gE(529.7, y + 6, 74, 48, 'url(#hg-glow)', gO(n ? 0.55 : 0.3)) + w(529.7, 11, 15) + w(504.7, 8.4, 9) + w(554.7, 8.4, 9);
  },
  dormer(q) { const n = q.k === 'night', g = n ? '#ffd877' : '#ffe6a6', b = n ? '#8d7a5a' : '#a89a8a'; return gE(503, 186, 38, 32, 'url(#hg-glow)', gO(n ? 0.5 : 0.28)) + gP('M491.4 201V178a11.6 11.6 0 0 1 23.2 0V201Z', g) + gP('M491.4 178a11.6 11.6 0 0 1 7-10.6q0 12-7 19zM514.6 178a11.6 11.6 0 0 0-7-10.6q0 12 7 19z', '#fff3d0', gO(0.75)) + gL('M503 166.4V201M491.4 184H514.6', b, 2); },
  treeh(q) { const n = q.k === 'night', g = n ? '#ffd877' : '#ffe6a6', b = n ? '#8d7a5a' : '#a89a8a'; return gC(83.4, 243.6, 22, 'url(#hg-glow)', gO(n ? 0.6 : 0.34)) + gC(83.4, 243.6, 5.1, g) + gL('M83.4 238.6v10M78.4 243.6h10', b, 1.3) + gP('M99 262V245.4a4.4 4.4 0 0 1 8.8 0V262Z', g, gO(0.85)); },
  dog(q) { return q.k === 'night' ? HUZZ.map(z => '<text class="hu-z" x="' + (z[0] - (q.o('dog2') ? 46 : 0)) + '" y="' + z[1] + '" font-size="' + z[2] + '" font-weight="800" fill="#c7d2fe">z</text>').join('') : ''; },
  gnome(q) { return gC(273.7, 341.6, 27, 'url(#hg-glow)', gO(0.9)) + gE(269, 347, 26, 6, 'url(#hg-glow)', gO(0.6)) + gR(271.4, 338.8, 4.6, 5.8, '#fff6c4', ' rx=".8"'); }
});
