// Kante im Bild: d Richtung, a b Anfang und Ende, c Linie (cm), s welche Farbe man sieht (1 A, 2 B), h Feld dahinter, v Feld davor
function voKb(x, y, d) {
  const p = voW(x, y), q = voW(x + (d ? 0 : 1), y + (d ? 1 : 0)), dd = Math.abs(p[1] - q[1]) < 0.5 ? 0 : 1, n = voW(d ? 1 : 0, d ? 0 : 1), pos = n[dd ? 0 : 1] > 0, A = d ? [x - 1, y] : [x, y - 1], B = [x, y];
  return {d: dd, a: Math.min(p[dd], q[dd]) * VOC, c: p[dd ? 0 : 1] * VOC, s: pos ? 2 : 1, h: pos ? A : B, v: pos ? B : A};
}
// Dasselbe wie iHint für den Blick von vorn: sc ist die Verschiebung zur Seite je Tiefe
function voHint(A, B, sc) { const e = 0.7; if (A[0] - A[3] * sc >= B[1] - B[2] * sc - e || B[0] - B[3] * sc >= A[1] - A[2] * sc - e) return 0; let g = -1e9, s = 0, hi = -1e9, vo = -1e9; for (const i of [2, 4, 0]) { const h = B[i] - A[i + 1], v = A[i] - B[i + 1]; hi = Math.max(hi, h); vo = Math.max(vo, v); if (h > g) { g = h; s = -1; } if (v > g) { g = v; s = 1; } } return hi > -e && vo > -e ? 0 : s; }
// Von hinten nach vorn ordnen wie iSort, aber verglichen wird nur, was sich im Bild nahe kommt
function voSort(L) {
  const E = {}, n = L.length, vor = L.map(() => []), sc = IJ === IJS ? 1 : IJ[1] / IJ[0], A = L.map(o => o.q[0] - o.q[3] * sc), B = L.map(o => o.q[1] - o.q[2] * sc);
  L.forEach((o, i) => { for (let k = Math.floor(A[i] / 200); k <= Math.floor(B[i] / 200); k++) (E[k] || (E[k] = [])).push(i); });
  Object.entries(E).forEach(([k, l]) => { for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) { const i = l[a], j = l[b]; if (Math.max(Math.floor(A[i] / 200), Math.floor(A[j] / 200)) !== +k) continue; const h = sc === 1 ? iHint(L[i].q, L[j].q) : voHint(L[i].q, L[j].q, sc); if (h < 0) vor[j].push(i); else if (h > 0) vor[i].push(j); } });
  const st = new Uint8Array(n), out = [], m = L.map(o => o.q[0] + o.q[1] + o.q[2] + o.q[3] + o.q[4] + o.q[5]), ix = L.map((_, i) => i).sort((a, b) => m[a] - m[b] || a - b);
  const go = i => { st[i] = 1; vor[i].sort((a, b) => m[a] - m[b]).forEach(j => { if (!st[j]) go(j); }); out.push(L[i]); }; ix.forEach(i => { if (!st[i]) go(i); }); return out;
}
// --- Türen und Fenster, flach auf der Wand gezeichnet: x längs, y nach oben negativ, Mitte unten ist 0. d Wand, wie iVor
const VOTUER = ['tuer', 'ztuer', 'gtuer', 'bogen', 'ltuer', 'mtuer', 'stuer'];
function voOeff(id, d, lit) {
  const gl = lit ? '#ffd98c' : '#b6dcec', wh = '#fbf8f1', [gx, gy] = iVor(d, -5), re = lit ? '' : 1, blitz = (x, y, w, h) => (re ? gP('M' + gn(x + w * 0.12) + ' ' + gn(y + h) + 'L' + gn(x + w * 0.5) + ' ' + gn(y) + 'h' + gn(w * 0.16) + 'L' + gn(x + w * 0.28) + ' ' + gn(y + h) + 'Z', '#fff', gO(0.4)) : '');
  if (id === 'bogen') return gP('M-42 0V-160A42 40 0 0 1 42-160V0Z', '#d9cfbc') + gP('M' + gn(-42 + Math.max(0, gx)) + ' 0V-158A42 40 0 0 1 ' + gn(42 + Math.min(0, gx)) + '-158V0Z', '#8f7f6a') + gP('M-42 0V-160A42 40 0 0 1 42-160V0', 'none', ' stroke="' + wh + '" stroke-width="5"');
  if (id === 'tuer' || id === 'ztuer') {
    const c = id === 'tuer' ? GDOOR : '#f2ecdf', k = shade(c, 0.76); let s = gR(-45, -206, 90, 206, wh, ' stroke="#cfc6b4" stroke-width="1"') + gR(-38, -199, 76, 199, shade(wh, 0.7)) + gR(-38 + Math.max(0, gx), -199 + gy, 76 - Math.abs(gx), 199 - gy, c);
    s += id === 'tuer' ? gR(-20, -178, 40, 58, wh, ' rx="19"') + gR(-16, -174, 32, 50, gl, ' rx="15"') + blitz(-16, -172, 32, 46) + gL('M0-174V-124M-16-149H16', wh, 3) + gR(-26, -104, 52, 84, 'none', ' rx="2" stroke="' + k + '" stroke-width="2"') : [[-190, 78], [-96, 80]].map(p => gR(-27, p[0], 54, p[1], 'none', ' rx="2" stroke="' + k + '" stroke-width="2"')).join('');
    return s + gC(28, -98, 4, '#e0b24a');
  }
  const rahm = (w, h, y, c) => gR(-w / 2, y - h, w, h, c || wh, ' stroke="#cfc6b4" stroke-width="1"'), bank = w => gP('M' + -w + '-80H' + w + 'L' + gn(w + iVor(d, 11)[0]) + ' ' + gn(-80 + iVor(d, 11)[1]) + 'H' + gn(-w + iVor(d, 11)[0]) + 'Z', '#fffdf8') + gR(-w + iVor(d, 11)[0], -80 + iVor(d, 11)[1], w * 2, 4, '#d8cfbd');
  if (id === 'ltuer') { const c = '#6f97a8', k = shade(c, 0.76); return rahm(90, 206, 0) + gR(-38, -199, 76, 199, c) + gR(-28, -188, 56, 62, gl) + blitz(-28, -186, 56, 58) + gL('M0-188V-126M-28-157H28', wh, 3.4) + gL('M-38-108H38', k, 3) + gL('M-28-14L28-94M28-14L-28-94', k, 2.4) + gR(-28, -94, 56, 80, 'none', ' stroke="' + k + '" stroke-width="2.4"') + gC(29, -116, 4, '#e0b24a'); }
  if (id === 'mtuer') return rahm(92, 208, 0, '#dfe2e4') + gR(-40, -202, 80, 202, '#3b444f') + gL('M-40-162H40M-40-121H40M-40-81H40M-40-40H40', '#2b323b', 1.6) + gR(14, -190, 13, 176, gl) + (re ? gR(15, -188, 4, 172, '#fff', gO(0.35)) : '') + gR(-32, -128, 4, 56, '#c3cad1', ' rx="2"');
  if (id === 'stuer') return gR(-46, -204, 92, 204, '#8f7f6a') + gL('M-50-212H50', '#4a4e58', 5) + gR(-40, -206, 80, 206, '#efe6d6') + [[-196, 92], [-96, 88]].map(p => gR(-32, p[0], 64, p[1], 'none', ' stroke="#cdbf9f" stroke-width="2.4"')).join('') + gL('M-32-104L32-196', '#cdbf9f', 2.4) + gL('M-24-212v10M24-212v10', '#4a4e58', 4) + gR(27, -116, 4, 30, '#4a4e58', ' rx="2"');
  if (id === 'laden') { const l = x => gR(x, -200, 21, 118, '#4f8a68') + [...Array(9)].map((_, i) => gR(x + 3, -194 + i * 12, 15, 7, '#3f7355')).join(''); return rahm(58, 122, -80) + gR(-24, -196, 48, 110, gl) + blitz(-24, -196, 48, 110) + gL('M0-196V-86M-24-158H24', wh, 3.6) + l(-49) + l(28) + bank(32); }
  if (id === 'blumf') { const a = iVor(d, 12); return voOeff('fen', d, lit) + '<g transform="translate(' + gn(a[0]) + ' ' + gn(a[1]) + ')">' + gR(-42, -82, 84, 18, '#a9683a', ' rx="2"') + [-36, -26, -16, -6, 4, 14, 24, 34].map((x, i) => gC(x, -85, 7, i % 2 ? '#4f9a55' : '#3f8449')).join('') + [-34, -23, -11, 0, 12, 23, 34].map((x, i) => gC(x, -89 + i % 2 * 5, 4.6, ['#e8697f', '#f7f3ea', '#f0b43c'][i % 3]) + gC(x, -89 + i % 2 * 5, 1.5, '#ffe27a')).join('') + '</g>'; }
  if (id === 'rbog') { const p = (w, y0, r) => 'M' + -w + ' ' + y0 + 'V-160A' + w + ' ' + r + ' 0 0 1 ' + w + '-160V' + y0 + 'Z'; return gP(p(42, -80, 44), wh, ' stroke="#cfc6b4" stroke-width="1"') + gP(p(36, -86, 38), gl) + blitz(-34, -190, 68, 104) + gL('M0-198V-86M-36-158H36M0-158L-24-186M0-158L24-186', wh, 3.4) + bank(48); }
  if (id === 'band') return rahm(96, 44, -164) + gR(-43, -203, 86, 34, gl) + blitz(-43, -203, 86, 34) + gL('M-14-203V-169M15-203V-169', wh, 3);
  if (id === 'schlitz') return rahm(42, 190, -14) + gR(-16, -199, 32, 180, gl) + blitz(-16, -199, 32, 180) + gL('M-16-140H16M-16-80H16', wh, 3);
  if (id === 'buntg') { const K = lit ? ['#ffb0a0', '#ffe08c', '#a8e6b0', '#a8d0ff', '#e6b8ff'] : ['#e0808a', '#f1c95e', '#7fbf8c', '#7fb0dc', '#b594d6']; return rahm(76, 126, -80) + [...Array(12)].map((_, i) => gR(-33 + (i % 3) * 22, -201 + Math.floor(i / 3) * 29, 22, 29, K[(i * 2 + Math.floor(i / 3)) % 5], ' stroke="#4a4e58" stroke-width="2"')).join('') + gC(0, -143, 17, K[1], ' stroke="#4a4e58" stroke-width="2.4"') + gP(vStar(0, -143, 13, 5, 8), '#fffaf0') + blitz(-33, -201, 66, 116); }
  if (id === 'gtuer') return gR(-48, -212, 96, 212, wh, ' stroke="#cfc6b4" stroke-width="1"') + gR(-42, -206, 40, 200, gl) + gR(2, -206, 40, 200, gl) + blitz(-42, -200, 40, 190) + blitz(2, -200, 40, 190) + gL('M-6-110v16M6-110v16', '#8b919c', 3);
  if (id === 'gross') return gR(-50, -214, 100, 206, wh, ' stroke="#cfc6b4" stroke-width="1"') + gR(-46, -209, 92, 196, gl) + blitz(-44, -209, 86, 196) + gL('M-46-64H46', wh, 3);
  if (id === 'rund') return gC(0, -142, 36, wh, ' stroke="#cfc6b4" stroke-width="1"') + gC(0, -142, 29, gl) + '<g transform="translate(0 -142)">' + (re ? gP('M-20 14L8-24h9L-11 24Z', '#fff', gO(0.4)) : '') + '</g>' + gL('M0-171V-113M-29-142H29', wh, 4);
  return gR(-43, -202, 86, 122, wh, ' stroke="#cfc6b4" stroke-width="1"') + gR(-37, -196, 74, 110, gl) + blitz(-37, -196, 74, 110) + gL('M0-196V-86M-37-158H37', wh, 4) + gP('M-49-80H49L' + gn(49 + iVor(d, 11)[0]) + ' ' + gn(-80 + iVor(d, 11)[1]) + 'H' + gn(-49 + iVor(d, 11)[0]) + 'Z', '#fffdf8') + gR(-49 + iVor(d, 11)[0], -80 + iVor(d, 11)[1], 98, 4, '#d8cfbd');
}
const voHell = {}; VOWALL.forEach(w => { voHell[w[0]] = w[2]; });
const voFl = (id, d, U) => { const w = VOWF[id] || VOWALL[0]; if (!w[3]) return w[2]; U[(d ? 'b' : 'a') + id] = 1; return 'url(#hg-v' + (d ? 'b' : 'a') + id + ')'; };
// Eine Wand von einem Feld Länge. K Kante im Bild, h Höhe, e Ende vorn sichtbar mit Farbe, a b wirkliche Länge
function voWand(k, e, K, z, h, a, b, end, U, q) {
  const d = K.d, c = K.c, id = e[K.s], P = (u, v, y) => (d ? [v, u, y] : [u, v, y]), f = c + VOT, low = h < VOH, KN = ' shape-rendering="crispEdges"', tuer = low && VOTUER.includes(e[3]);
  if (tuer) return '<g data-w="' + k + '">' + gP(voPo(P(a, c - VOT, z), P(b, c - VOT, z), P(b, f, z), P(a, f, z)), '#d9cfbc', gO(0.9)) + '</g>';
  const face = voPo(P(a, f, z), P(b, f, z), P(b, f, z + h), P(a, f, z + h)), inn = K.vi; let s = gP(face, voFl(id, d, U), KN);
  if (d) s += gP(face, '#1d1420', gO(0.13) + KN);
  if (!low) {
    if ((VOWF[id] || [])[3] === 'panel') s += gP(voPo(P(a, f, z), P(b, f, z), P(b, f, z + 74), P(a, f, z + 74)), d ? '#e3ddd0' : '#f7f3ea', KN) + gL('M' + iRe(...P(a, f, z + 74)) + 'L' + iRe(...P(b, f, z + 74)), '#fffdf8', 3);
    s += gP(voPo(P(a, f, z), P(b, f, z), P(b, f, z + (inn ? 10 : z ? 12 : 22)), P(a, f, z + (inn ? 10 : z ? 12 : 22))), inn ? (d ? '#e2dbce' : '#faf6ee') : z ? (d ? '#d3cbbb' : '#e6dfd0') : d ? '#a9a294' : '#c3bcae', KN);
    if (e[3]) { const m = (K.a + VOC / 2), M = d ? [IJ[1], -IJ[3], 0, IJ[4], voSx(f, m), voSy(f, m, z)] : [IJ[0], IJ[2], 0, IJ[4], voSx(m, f), voSy(m, f, z)]; s += iMx(M, voOeff(e[3], d, q.lit)); }
  }
  if (end) s += gP(d ? voPo([c - VOT, b, z], [f, b, z], [f, b, z + h], [c - VOT, b, z + h]) : voPo([b, c - VOT, z], [b, f, z], [b, f, z + h], [b, c - VOT, z + h]), VOWF[end] && VOWF[end][3] ? voFl(end, d ? 0 : 1, U) : shade(voHell[end] || '#f4f1ea', d ? 1 : 0.86));
  const top = low ? '#fffaf0' : '#efe8da'; s += gP(voPo(P(a, c - VOT, z + h), P(b, c - VOT, z + h), P(b, f, z + h), P(a, f, z + h)), top, low ? ' stroke="#cbbfa8" stroke-width=".8"' : '');
  return '<g data-w="' + k + '">' + s + '</g>';
}
// Zaunstück über ein Feld, Mitte ist 0. d Richtung im Bild, vi Tor
const voZm = {};
function voZaun(id, d, tor, se) {
  const key = [id, d, tor, se, IJ[1]].join(); if (voZm[key]) return voZm[key]; const K = iM(d), w = se === 'winter', h = '#f6f2e8', b = (q, c, o) => K.box(q, c, Object.assign({ng: 1}, o));
  if (tor) { [-50, 42].forEach(x => b([x, x + 8, -5, 5, 0, 116], id === 'mauer' ? '#b9b2a3' : h, w ? {tc: '#fff'} : {})); for (let i = 0; i < 6; i++) b([-39 + i * 13.4, -29 + i * 13.4, -1.5, 1.5, 8, 74 + [0, 8, 14, 14, 8, 0][i]], '#4f9468'); b([-41, 41, 1.5, 4, 24, 31], '#458059'); b([-41, 41, 1.5, 4, 60, 67], '#458059'); }
  else if (id === 'hecke') { const k = w ? ['#3a6b55', '#6f9a86', '#ffffff'] : se === 'autumn' ? ['#6f7f3a', '#8d9a48', '#aab35c'] : ['#2f6d43', '#3f8552', '#5aa066'], r = gRnd(19), f = W => { let s = ''; for (let i = 0; i < 26; i++) s += gE((r() - 0.5) * W, -4 - r() * 92, 5, 3.4, i % 2 ? k[1] : shade(k[0], 0.86), gO(0.7)); return s; }; b([-50, 50, -20, 20, 0, 100], k[0], {f, b: f, l: () => f(36), r: () => f(36), tc: k[w ? 2 : 1], t: () => { let s = ''; for (let i = 0; i < 16; i++) s += gE((r() - 0.5) * 92, (r() - 0.5) * 34, 5, 3.4, w ? '#dfeaf3' : k[2], gO(0.7)); return s; }}); }
  else if (id === 'mauer') { const f = W => gR(-W / 2, -56, W, 56, '#a59d8d') + (W > 50 ? [[-50, -56, 36, 18], [-12, -56, 26, 18], [16, -56, 34, 18], [-50, -37, 22, 18], [-26, -37, 38, 18], [14, -37, 36, 18], [-50, -18, 32, 18], [-16, -18, 30, 18], [16, -18, 34, 18]] : [[-14, -56, 28, 18], [-14, -37, 28, 18], [-14, -18, 28, 18]]).map((q, i) => gR(q[0] + 1, q[1] + 1, q[2] - 2, q[3] - 2, ['#c9c2b3', '#b9b1a1', '#d6cfc0'][i % 3], ' rx="3"')).join(''); b([-50, 50, -14, 14, 0, 56], '#b9b1a1', {f, b: f, l: f, r: f}); b([-50, 50, -17, 17, 56, 62], '#d6cfc0', w ? {tc: '#fff'} : {}); }
  else if (id === 'metal') { const k = '#343841'; b([-50, 50, -1.5, 1.5, 14, 18], k); b([-50, 50, -1.5, 1.5, 74, 78], k); for (let i = 0; i < 9; i++) K.wire([[-46 + i * 11.5, 0, 2], [-46 + i * 11.5, 0, 90]], k, 2.4).pic([-48 + i * 11.5, -44 + i * 11.5, -1, 1, 90, 97], gP('M-2.6 0L0-7 2.6 0Z', w ? '#fff' : k), 0, 1); }
  else if (id === 'sicht') { const f = W => { let s = ''; for (let y = 0; y < 13; y++) s += gR(-W / 2, -166 + y * 13, W, 11, y % 2 ? '#b98a5e' : '#c49a6e'); return s; }; b([-50, 50, -3, 3, 4, 170], '#8a6242', {f, b: f, tc: w ? '#fff' : '#a97c4f'}); b([-50, -44, -5, 5, 0, 178], '#7a5538', w ? {tc: '#fff'} : {}); }
  else if (id === 'halb') { b([-50, 50, -6, 6, 0, 98], '#f4ecdc', {f: W => gR(-W / 2, -10, W, 10, '#fffdf8')}); b([-50, 50, -9, 9, 98, 104], '#c79e68'); }
  else if (id === 'glasg') { b([-50, 50, -2, 2, 0, 8], '#8b919c'); K.box([-49, 49, -1.5, 1.5, 8, 92], '#cfe8ef', {ng: 1, f: W => gR(-W / 2, -84, W, 84, '#d9eef4') + gP('M-30 0L6-84h16L-14 0Z', '#fff', gO(0.55))}); b([-50, 50, -3, 3, 92, 97], '#aab1ba'); }
  else if (id === 'gelaend') { b([-50, 50, -2, 2, 6, 11], '#4a4e58'); for (let i = 0; i < 8; i++) K.wire([[-46 + i * 13, 0, 8], [-46 + i * 13, 0, 92]], '#4a4e58', 2.2); b([-50, 50, -4, 4, 92, 98], '#a97c4f'); }
  else { b([-50, 50, -3, 0, 24, 32], shade(h, 0.9)); b([-50, 50, -3, 0, 60, 68], shade(h, 0.9)); for (let i = 0; i < 6; i++) b([-48 + i * 16.7, -37 + i * 16.7, 0, 3, 4, 88], h, w ? {tc: '#fff'} : {}); }
  return (voZm[key] = K.out());
}
// --- Dach. Die Höhe über einem Punkt ist sein Abstand vom Rand des Hauses, daraus entstehen Walm, Kehle und Grat von selbst.
// F Felder im Bild, form, c Farbe. Je Feld ein Stück, damit Bäume und Nachbarhäuser richtig davor und dahinter liegen
const VODST = 0.62, VODU = 32; // Neigung, Überstand in cm
function voDachF(F, form) {
  const has = new Set(F.map(p => p.join())), xs = F.map(p => p[0]), ys = F.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs) + 1, y0 = Math.min(...ys), y1 = Math.max(...ys) + 1, re = F.length === (x1 - x0) * (y1 - y0), sat = voDgie(form) && re;
  if (sat) { const quer = voV() & 1 ? x1 - x0 > y1 - y0 : x1 - x0 >= y1 - y0; return {has, sat: quer ? 1 : 2, h: (x, y) => Math.max(-9, quer ? Math.min(y - y0, y1 - y) : Math.min(x - x0, x1 - x))}; }
  const W = (x1 - x0) * 2 + 1, H = (y1 - y0) * 2 + 1, D = new Float32Array(W * H).fill(99), at = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? 0 : D[j * W + i]), inn = (i, j) => { for (const a of i & 1 ? [(i - 1) / 2] : [i / 2 - 1, i / 2]) for (const b of j & 1 ? [(j - 1) / 2] : [j / 2 - 1, j / 2]) if (!has.has((x0 + a) + ',' + (y0 + b))) return false; return true; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (!inn(i, j)) D[j * W + i] = 0;
  for (const s of [1, -1]) for (let u = 0; u < H; u++) for (let v = 0; v < W; v++) { const j = s > 0 ? u : H - 1 - u, i = s > 0 ? v : W - 1 - v, n = Math.min(at(i - s, j), at(i, j - s), at(i - s, j - s), at(i + s, j - s)) + 0.5; if (n < D[j * W + i]) D[j * W + i] = n; }
  return {has, sat: 0, h: (x, y) => at(Math.round((x - x0) * 2), Math.round((y - y0) * 2))};
}
function voDach(F, form, c, z, se, wall, U, zu) { // zu: Felder, auf denen das Haus höher weitergeht. Dort endet das Dach an der Wand
  zu = zu || new Set();
  const w = se === 'winter', L = [], u = VODU / VOC, STG = voDst(form);
  if (voDflach(form)) {
    const has = new Set(F.map(p => p.join())), o = 12, k = '#e9e3d6';
    F.forEach(([x, y]) => { const X = x * VOC, Y = y * VOC, n = (a, b) => has.has((x + a) + ',' + (y + b)), a = X - (n(-1, 0) ? 0 : o), b = X + VOC + (n(1, 0) ? 0 : o), d = Y - (n(0, -1) ? 0 : o), e = Y + VOC + (n(0, 1) ? 0 : o); let s = gP(voPo([a, d, z + 20], [b, d, z + 20], [b, e, z + 20], [a, e, z + 20]), w ? '#f4f9fd' : form === 'terr' ? '#c79a6a' : mix(c, '#c9c7c0', 0.55));
      if (!n(0, -1)) s += gP(voPo([a, d, z + 20], [b, d, z + 20], [b, d + 14, z + 20], [a, d + 14, z + 20]), k); if (!n(-1, 0)) s += gP(voPo([a, d, z + 20], [a + 14, d, z + 20], [a + 14, e, z + 20], [a, e, z + 20]), k);
      if (!n(0, 1)) s += gP(voPo([a, e, z + 20], [b, e, z + 20], [b, e - 14, z + 20], [a, e - 14, z + 20]), k) + gP(voPo([a, e, z], [b, e, z], [b, e, z + 20], [a, e, z + 20]), '#d9d1c0'); if (!n(1, 0)) s += gP(voPo([b, d, z + 20], [b, e, z + 20], [b - 14, e, z + 20], [b - 14, d, z + 20]), k) + gP(voPo([b, d, z], [b, e, z], [b, e, z + 20], [b, d, z + 20]), '#bfb6a3');
      if (form === 'terr') { // Bretter und Geländer
        const v5 = 7, G = (p, q) => { let v = ''; for (let i = 0; i <= 5; i++) { const h = [p[0] + (q[0] - p[0]) * i / 5, p[1] + (q[1] - p[1]) * i / 5]; v += 'M' + iRe(...h, z + 22) + 'L' + iRe(...h, z + 104); } return gL(v, '#4a4e58', 2) + gL('M' + iRe(...p, z + 106) + 'L' + iRe(...q, z + 106), '#a97c4f', 5); }; let r = ''; for (let i = 1; i < 5; i++) r += 'M' + iRe(X + i * 20, d + (n(0, -1) ? 0 : 14), z + 20) + 'L' + iRe(X + i * 20, e - (n(0, 1) ? 0 : 14), z + 20); if (!w) s += gL(r, '#a57a4c', 1.2, gO(0.7));
        if (!n(0, -1)) s += G([a, d + v5], [b, d + v5]); if (!n(-1, 0)) s += G([a + v5, d], [a + v5, e]); if (!n(1, 0)) s += G([b - v5, d], [b - v5, e]); if (!n(0, 1)) s += G([a, e - v5], [b, e - v5]);
      }
      L.push({q: [a, b, d, e, z, z + 20], s}); }); return L;
  }
  const D = voDachF(F, form), zz = h => z + 4 + (h + u) * STG * VOC, FA = {n: w ? '#e9f0f6' : mix(c, '#ffffff', 0.12), w: w ? '#e3ebf3' : mix(c, '#ffffff', 0.05), s: w ? '#f6fafd' : c, e: w ? '#dbe6ef' : shade(c, 0.8), f: w ? '#fff' : mix(c, '#ffffff', 0.2)}, LI2 = w ? '#c3d3e0' : shade(c, 0.72);
  F.forEach(([x, y]) => {
    const T = [], tri = p => { const [A, B, C] = p, dx = (B[0] - A[0]) * (C[2] - A[2]) - (C[0] - A[0]) * (B[2] - A[2]), dy = (B[1] - A[1]) * (C[2] - A[2]) - (C[1] - A[1]) * (B[2] - A[2]), n = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); const gx = -dy / n, gy = dx / n; T.push({p, k: Math.abs(gx) < 0.1 && Math.abs(gy) < 0.1 ? 'f' : Math.abs(gx) > Math.abs(gy) ? (gx > 0 ? 'w' : 'e') : gy > 0 ? 'n' : 's', m: p.reduce((s, q) => s + q[0] + q[1], 0) / p.length}); };
    for (const i of [0, 0.5]) for (const j of [0, 0.5]) { const p = [[x + i, y + j], [x + i + 0.5, y + j], [x + i + 0.5, y + j + 0.5], [x + i, y + j + 0.5]].map(q => [q[0], q[1], D.h(q[0], q[1])]); if (Math.abs(p[0][2] + p[2][2] - p[1][2] - p[3][2]) < 0.01) tri(p); else if (Math.abs(p[0][2] - p[2][2]) > 0.01) { tri([p[0], p[1], p[2]]); tri([p[0], p[2], p[3]]); } else { tri([p[1], p[2], p[3]]); tri([p[0], p[1], p[3]]); } }
    // Überstand: je freier Kante ein Streifen, an Ecken länger, in Winkeln kürzer
    const has = (a, b) => D.has.has((x + a) + ',' + (y + b)), ec = (nx, ny, tx, ty) => (zu.has((x + tx) + ',' + (y + ty)) ? 0 : has(tx, ty) ? (has(tx + nx, ty + ny) ? -u : 0) : u); let gieb = '';
    [[0, -1, 1, 0], [1, 0, 0, 1], [0, 1, 1, 0], [-1, 0, 0, 1]].forEach(([nx, ny, tx, ty]) => {
      if (has(nx, ny) || zu.has((x + nx) + ',' + (y + ny))) return; const ax = x + (nx > 0 ? 1 : 0), ay = y + (ny > 0 ? 1 : 0), g = D.sat && (D.sat === 1 ? nx : ny), a = ec(nx, ny, -tx, -ty), b = ec(nx, ny, tx, ty), P = (t, o, h) => [ax + tx * t + nx * o, ay + ty * t + ny * o, h];
      if (!g) { const s0 = D.sat ? Math.max(0, a) : 0, s1 = D.sat ? Math.max(0, b) : 0; tri([P(-s0, 0, 0), P(1 + s1, 0, 0), P(1 + b, u, -u), P(-a, u, -u)]); return; }
      [0, 0.5].forEach(t => { const h0 = D.h(ax + tx * t, ay + ty * t), h1 = D.h(ax + tx * (t + 0.5), ay + ty * (t + 0.5)); tri([P(t, 0, h0), P(t + 0.5, 0, h1), P(t + 0.5, u, h1), P(t, u, h0)]); if (nx + ny > 0) { const q = t2 => (nx ? [ax * VOC + VOT, (ay + t2) * VOC] : [(ax + t2) * VOC, ay * VOC + VOT]), f = voPo([...q(t), z], [...q(t + 0.5), z], [...q(t + 0.5), zz(h1) - 3], [...q(t), zz(h0) - 3]); gieb += gP(f, voFl(wall, nx ? 1 : 0, U)) + (nx ? gP(f, '#1d1420', gO(0.13)) : ''); } });
    });
    T.sort((a, b) => a.m - b.m); let s = gieb, hi = 0, xs = [], ys = [];
    T.forEach(t => {
      const q = t.p.map(p => { xs.push(p[0]); ys.push(p[1]); hi = Math.max(hi, p[2]); return [p[0] * VOC, p[1] * VOC, zz(p[2])]; }), d = voPo(...q), f = FA[t.k]; let l = '';
      if (t.k !== 'f') for (let v = -0.25; v < 12; v += 0.25) { const lo = Math.min(...t.p.map(p => p[2])), h2 = Math.max(...t.p.map(p => p[2])); if (v < lo - 0.001) continue; if (v > h2 - 0.01) break; const c2 = []; t.p.forEach((p, i) => { const n = t.p[(i + 1) % t.p.length]; if ((p[2] <= v) !== (n[2] <= v)) { const g = (v - p[2]) / (n[2] - p[2]); c2.push(iRe((p[0] + (n[0] - p[0]) * g) * VOC, (p[1] + (n[1] - p[1]) * g) * VOC, zz(v))); } }); if (c2.length === 2) l += 'M' + c2[0] + 'L' + c2[1]; }
      s += gP(d, f, ' stroke="' + f + '" stroke-width=".8"') + (l ? gL(l, LI2, 1.2, gO(w ? 0.55 : 0.5)) : '');
    });
    const an = (a, b) => (zu.has((x + a) + ',' + (y + b)) ? 8 : 0); L.push({q: [Math.min(...xs) * VOC + an(-1, 0), Math.max(...xs) * VOC - an(1, 0), Math.min(...ys) * VOC + an(0, -1), Math.max(...ys) * VOC - an(0, 1), z, Math.max(zz(hi), z + 6)], s});
  });
  return L;
}
// Dach eines Hauses: Form und Farbe stehen beim Haus, sonst gilt, was vorn gewählt ist
const voDachR = (l, i) => { const m = voRaum().hs[l]; return S.vo.r.find(r => m[r[0] + ',' + r[1]] === i); };
const voDachS = (l, i) => { const r = voDachR(l, i), f = {flach: 'flach', sattel: 'sattel'}[(S.plot.st || {}).rf]; return r ? [r[2], r[3]] : [f || 'sattel', S.plot.roof || 'rot']; };
// --- Dinge. Kleines steht auf dem höchsten Möbel darunter
const voOb = {}, voHalb = (it, r) => (it.cw ? [it.cw / 2, it.cw / 2] : inHalb(it, r));
function voSvg(it, c, r, q) {
  const li = !!it.li && q.k !== 'day', key = [it.id, c, r, li, q.se, q.k, voFv ? IJ[1] : ''].join(); if (voOb[key] && !INDYN.includes(it.id)) return voOb[key];
  const l = it.c && INC[it.c], f = l ? (l[c] || l[0])[1] : '', o = Object.assign({r, on: li, se: q.se, k: q.k, w: 118, h: 108}, VOM[it.id] ? {} : inStat()); return (voOb[key] = (VOM[it.id] ? VODRAW : INDRAW)[it.id](f, o));
}
const voZh = (it, e) => (it.t === 'c' ? INHZ : it.t === 'w' ? e[6] || 150 : 0);
function voDing(e, i, q) { // Ding im gedrehten Bild
  const it = voIt(e[0]); if (!it) return null; const p = voW(e[2], e[3]), r = voRr(it, e[4]), z = e[1] * VOH, o = {i, e, it, r, X: p[0], Y: p[1], z: z + voZh(it, e)};
  if (it.t === 'd') return voDachDing(e, i); if (it.t === 'w') { if (r > 1) return null; const d = Math.max(4, it.dp || 0), h = it.h / 2, w = it.w / 2; o.q = r ? [o.X, o.X + d, o.Y - w, o.Y + w, o.z - h, o.z + h] : [o.X - w, o.X + w, o.Y, o.Y + d, o.z - h, o.z + h]; return o; }
  const [a, b] = inHalb(it, r); o.q = [o.X - a, o.X + a, o.Y - b, o.Y + b, o.z, o.z + it.h]; if (it.t === 'c') { o.q[4] -= 0; } return o;
}
function voKleinZ(o, L) { let z = o.e[1] * VOH; L.forEach(k => { if (k.it.t !== 'b' || k.e[1] !== o.e[1]) return; (k.it.top || []).forEach(t => { const b = iBx(k.r, [t[0], t[1], t[2], t[3], 0, 0]); if (o.X > k.X + b[0] - 4 && o.X < k.X + b[1] + 4 && o.Y > k.Y + b[2] - 4 && o.Y < k.Y + b[3] + 4) z = Math.max(z, k.z + t[4]); }); }); o.q[4] = z; o.q[5] = z + o.it.h; o.z = z; }
function voObj(o, q, cls) {
  if (o.d) { const it = o.it, l = it.c && INC[it.c], s = VODRAW[it.id](l ? (l[o.e[5]] || l[0])[1] : '', {r: o.r, st: o.st, dc: o.dc, on: q.k !== 'day' && q.k !== 'eve', se: q.se, k: q.k}); return '<g class="vo-o' + (cls || '') + '" data-o="' + o.i + '" transform="' + (it.lieg ? 'matrix(' + voDachM(o).map(v => Math.round(v * 1000) / 1000).join(' ') + ')' : 'translate(' + gn(voSx(o.X, o.Y)) + ' ' + gn(voSy(o.X, o.Y, o.z)) + ')') + '">' + s + '</g>'; }
  const it = o.it, flat = it.t === 'w' && !it.dp, X = o.X + (it.t === 'w' ? (o.r ? (it.dp || 0) / 2 : 0) : 0), Y = o.Y + (it.t === 'w' && !o.r ? (it.dp || 0) / 2 : 0), x = voSx(X, Y), y = voSy(X, Y, o.z), m = flat ? 'matrix(' + [o.r ? IJ[1] : IJ[0], o.r ? -IJ[3] : IJ[2], 0, IJ[4], gn(x), gn(y)].join(' ') + ')' : 'translate(' + gn(x) + ' ' + gn(y) + ')';
  return '<g class="vo-o' + (cls || '') + '" data-o="' + o.i + '" transform="' + m + '">' + voSvg(it, o.e[5], o.r, q) + '</g>';
}
