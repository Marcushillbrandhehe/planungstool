// Wildschwein (2026-12-22): Es kommt, wenn man über dem Social-Media-Plan lag oder den Eintrag vergessen hat, bricht durch den Zaun
// und wühlt ein Loch in den Rasen. Es bleibt, bis alle Löcher zugeschüttet sind. Was gebaut ist, bleibt heil.
// Vier Stellen (BZ), an jeder höchstens ein Loch: b Stand des Wildschweins, h Mitte des Lochs, d Blickrichtung, f umgeworfenes Stück Zaun.
const BZ = {a: {b: [62, 439], h: [116, 435], d: 1, f: [29.3, 146.1]}, b: {b: [243, 433], h: [297, 428], d: 1, f: [204.5, 345]}, c: {b: [574, 433], h: [520, 428], d: -1, f: [477.7, 609.1]}, d: {b: [640, 433], h: [694, 430], d: 1, f: [601.5, 742]}};
// Offene Löcher P.ho = {Stelle: Tag}, das jüngste zuerst. Dort steht das Wildschwein
const holes = P => Object.keys(BZ).filter(z => P.ho && P.ho[z]).sort((a, b) => P.ho[b].localeCompare(P.ho[a]));
function gsBz(q) { return q.bz || (q.bz = q.who ? [] : holes(q.P)); }
const ERD = ['#6b452b', '#8a5c3a', '#a9754b'];
// Gezeichnet mit den Füßen bei 0, Blick nach rechts. rot neigt den Kopf, 0 schaut geradeaus
function boar(q, rot) {
  const n = q.lit, W = q.win, B = '#7f5d4b', D = '#5d4235', M = '#3c2a23', L = '#ac8b75', P = '#eaa99b', H = '#2c1f1a';
  const leg = (x, y, c, k) => '<g transform="translate(' + x + ' ' + y + ')"><g class="bo-l ' + k + '">' + gP('M-4-5C-4.6 1-3.4 5-3 ' + gn(-y - 2.6) + 'H3C3.4 5 4.8 1 4.4-5Z', c) + gP('M-3.3 ' + gn(-y - 3.4) + 'H3.5L4.2 ' + gn(-y) + 'H-3.2Z', H) + '</g></g>';
  let s = leg(-13, -13, M, 'b') + leg(15, -13, M, 'c');
  s += '<g transform="translate(-29.4 -27)"><g class="bo-t">' + gL('M1 1Q-6 0-6.6 7.4', D, 2.2) + gP('M-7.9 6.4q-2 4.6-.6 8.2q3-2.4 3.4-7.6z', M) + '</g></g>';
  // Rumpf: hoher Widerrist, helle Unterseite, Borsten auf dem Rücken
  s += gP('M-30-20C-32-30-25-38-14-40C-6-44 4-47.6 13-45C23-42 28-33 26-22C24.4-12 17-8 8-7.6C-3-6.4-16-6.4-23-9C-28-11-29.6-15-30-20Z', B);
  s += gP('M-29.6-17C-22-10-6-9.6 8-12.6C16-14.4 22-17 25.8-21C24-12 17-8 8-7.6C-3-6.4-16-6.4-23-9C-27-10.6-29-13-29.6-17Z', L, gO(0.75));
  s += gP('M-30-20C-32-30-25-38-14-40C-6-44 4-47.6 13-45C17-44 20-42 22.4-39C12-39.6 2-37-6-34.4C-16-31.4-25-28-30-20Z', D);
  s += gP('M-22-36.4l-2.4-3.8 5 1.6-1-4.4 4.8 2.4-.2-5 4.6 3.2 1-5.2 4 3.6 2-5.2 3.4 4.2 2.8-4.6 2.6 4.6 3.6-3.6 1.4 4.8 4-2 .2 4.4 3.8-.4-1.2 4C10-41.4-8-39.4-22-36.4Z', W ? mix(M, '#ffffff', 0.12) : M);
  s += gL('M-20-25q2 1.6 4 1.2M-12-29q2 1.8 4.4 1.2M-15-19q2.4 1.6 4.6.8M-4-24q2.2 1.8 4.6 1M4-31q2 1.6 4.2.8', D, 1.1, gO(0.6)) + (W ? gL('M-15-42.4h.01M-3-45h.01M7-47h.01', '#fff', 2.4) : '');
  s += leg(-20, -14, D, 'a') + leg(9, -14, D, 'd');
  // Kopf mit Rüssel, Hauern und Ohren; bo-h hebt ihn beim Laufen, bo-n nickt beim Wühlen
  let h = gP('M4-13C3-21 7-25 11-26C14-20 13-15 10-11Z', M) + gP('M-9-6C-7-15 4-19 13-15C20-12 24-8.4 30.4-6.8C33.4-6 34.4 5 31.4 6C26 7 22 10.4 14 12C4 14-7 11-10 4C-11 0-10-3-9-6Z', B);
  h += gP('M-10 4C-7 11 4 14 14 12C22 10.4 26 7 31.4 6C32.4 5.6 33 3 33 .6C27 2.6 22 4 15 5.4C6 7.4-4 7.6-10 4Z', L) + gP('M-9-6C-7-15 4-19 13-15C17-13.4 20-11.4 23.4-9.6C14-11 3-11-9-6Z', D, gO(0.7)) + gE(17.6, 2, 3.6, 2.3, '#e08a7c', gO(0.5));
  h += gE(31.8, -0.4, 3.2, 6.3, P) + gE(32.5, -2.6, 0.95, 1.5, '#8a4b40') + gE(32.5, 2, 0.95, 1.5, '#8a4b40') + gL('M18.6 8.8q5.4-.4 9.6-3.4', H, 1.1);
  h += gP('M22 8.4C21.6 4.2 23 1 26.2-1.2C26.8 2.2 26.2 5.2 24.6 7.6Z', '#fffaf0') + gP('M22 8.4C23.2 5.8 24.6 2.8 26.2-1.2C26.8 2.2 26.2 5.2 24.6 7.6Z', '#e2d6c2');
  h += gL('M8.6-11q3.4-1.8 7.2.4', M, 1.9) + gP('M-7-10C-11-18-9-25-6-28C1-24 4-18 3-11Z', D) + gP('M-5-12C-7.4-17.6-6.6-21.6-5-24C-1-21 .8-17 .4-12.4Z', P, gO(0.75));
  const T = v => gsTint(v, q.k), eye = '<g class="gs-blink">' + (n ? gC(12.6, -5.2, 6, 'url(#hg-glow)', gO(0.6)) + gC(12.6, -5.2, 2.7, '#ffe9a8') + gC(13, -5.2, 1.3, '#2b1a12') : gC(12.6, -5.2, 3, H) + gC(13.6, -6.3, 1.05, '#fff')) + '</g>';
  return T(s) + '<g transform="translate(19 -29)' + (rot ? ' rotate(' + rot + ')' : '') + '"><g class="bo-h"><g class="bo-n">' + T(h) + eye + '</g></g></g>';
}
// Loch im Rasen, Mitte bei 0: rundum aufgewühlte Erde mit Grasstücken, hinten der Hügel. vorn: der vordere Rand, er liegt über dem Rüssel.
// zu: Es wird gerade zugeschüttet. Dann haben Erde, Hügel, Füllung, Schaufel und neues Gras eigene Gruppen für die Bewegung (hz-)
function gsHole(q, seed, vorn, zu) {
  const W = q.win, r = gRnd(seed * 13 + 5), E = ERD, gr = q.o('grass'), G = shade(q.c.tuft, 0.92), T = v => gsTint(v, q.k), g = (c, v) => (zu ? '<g class="' + c + '">' + T(v) + '</g>' : T(v));
  const at = (x, y, a, z, v) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + z + ')">' + v + '</g>';
  if (vorn) {
    let s = gP('M-29 3C-24 9.6-12 12.4 1 12.4S25 9.6 29.6 2.6C25 6.6 13 8.4 1 8.4S-24 7-29 3Z', E[1]) + gP('M-28 5.4C-22 10.6-11 12.8 1 12.8S23 10.8 28.6 5C24 13-10 17-28 5.4Z', E[0], gO(0.55));
    for (let i = 0; i < 7; i++) s += gP(gFlat(-24 + i * 8 + r() * 3, 10.4 + r() * 2.4 - Math.abs(i - 3) * 0.9, 2 + r() * 1.7, 1.4 + r() * 0.9, i + seed), E[(i + 1) % 3]);
    if (!W && gr) [-33, -19, 12, 29].forEach((x, i) => { const y = [8, 14, 15.4, 11][i], h = 4 + r() * 1.6; s += gL('M' + x + ' ' + y + 'q-1-' + gn(h * 0.7) + '-2.6-' + gn(h) + 'M' + (x + 1) + ' ' + y + 'q.1-' + gn(h * 0.8) + ' .5-' + gn(h * 1.3) + 'M' + (x + 2) + ' ' + y + 'q1-' + gn(h * 0.6) + ' 2.6-' + gn(h * 0.9), G, 1.2); });
    if (W) s += gP('M-34 8q6 6 17 7.4t17 1 18-2.4 14-6q-3 9-15 11.4t-21 .6-22-4-8-8z', '#fff', gO(0.92));
    return g('hz-e', s) + (zu ? hoZu(q, seed) : '');
  }
  // herausgerissene Grasstücke, ohne Rasen nur Erdklumpen
  const sod = (x, y, z, a) => at(x, y, a, z, gP('M-7 .4C-7 3.6-3.6 5 .4 5S7 3.4 7 .2Q3.6-1 0-1T-7 .4Z', E[0]) + (gr || W ? gP('M-7.4 .8Q-7.6-1.8-4-2.4T1.4-2.9 7.4-1Q8 .8 6 1.3 3 .5 0 1.5-4 .6-7.4 .8Z', W ? '#ffffff' : shade(q.c.lawn[0], 0.9)) : gP('M-6-.4Q-3-2.4 1-2.2T6-.4Q2 1 0 .8T-6-.4Z', E[1])) + (gr && !W ? gL('M-4.4-2q-.4-2-1.8-3.2M-1-2.6q0-2.4-.6-4M2.4-2.4q.6-2 2-3.4', G, 1.1) : ''));
  let e = gP(gBlob(4, 2.6, 53, 14.6, 23, seed + 3), W ? '#c9b8a6' : E[0], gO(W ? 0.75 : 0.36)) + gP(gBlob(2, 1.8, 43, 12.8, 19, seed + 8), E[1]) + gL('M-38 4.4q3 2 7 2.6M-40-1q2 .6 4 .4M33 8.4q4-.6 7-2.4M38 2.6q2-.6 4-1.6', E[0], 1.5, gO(0.7));
  e += sod(-47, -4, 0.9, -12) + sod(51, 5.4, 1, 10) + sod(46, -9, 0.8, 26) + sod(-42, 8.6, 0.8, 6);
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + r() * 0.5, l = 1 + r() * 0.22; e += gP(gFlat(Math.cos(a) * 52 * l, 2 + Math.sin(a) * 14.4 * l, 1.2 + r() * 1.3, 0.9 + r() * 0.8, i + seed), E[i % 3]); }
  let h = gP('M-4-5C2-14 12-18.6 21.6-16C31-14 39-6.6 40 1C31 6 8 3-4-5Z', E[1]) + gP('M2-7.4C8-14 15-17 21.6-16C28-14.8 33.6-11 37-6C27-9.6 12-11 2-7.4Z', E[2]);
  for (let i = 0; i < 9; i++) h += gP(gFlat(4 + i * 3.9 + r() * 3, -9.6 + r() * 8 + Math.abs(i - 4) * 0.7, 2 + r() * 2, 1.4 + r() * 1.2, i * 3 + seed), E[i % 3]);
  const o = gE(0, 1.6, 28, 8.4, '#2a1810') + gP('M-28 1.6A28 8.4 0 0 1 28 1.6C22-1.6 12-3-0-3S-22-1.6-28 1.6Z', '#5b3a25') + gL('M-20-2.6l2.4 3M-9-5l1 4M6-5.4l-1 3.6M17-3.8l-2 3.4', '#7a5136', 1.2);
  let f = ''; if (zu) { f = gE(0, 1.6, 28, 8.4, E[1]) + gP('M-20 1.6C-13-4.6-5-7.2-.5-7.2S14-4 21 1.7C12 5.6-9 5.6-20 1.6Z', E[2]); for (let i = 0; i < 8; i++) f += gP(gFlat(-16 + i * 4.6 + r() * 3, -2 + r() * 5, 1.6 + r() * 1.6, 1.1 + r(), i * 5 + seed), E[i % 2]); f = '<g class="hz-f">' + T(f) + '</g>'; }
  return g('hz-e', e) + g('hz-h', h) + g('hz-e', o) + f;
}
// Zuschütten: Die Schaufel holt dreimal Erde vom Hügel, klopft die Stelle fest, dann wächst neues Gras darüber (im Winter fällt Schnee)
function hoZu(q, seed) {
  const E = ERD, W = q.win, r = gRnd(seed * 7 + 2), T = v => gsTint(v, q.k), G = [q.c.tuft, shade(q.c.lawn[1], 0.93), shade(q.c.tuft, 1.14)]; let s = '';
  [0.72, 1.42, 2.12].forEach((d, i) => [-9, 1, 10].forEach((x, j) => { s += '<g class="hz-c" style="--x:' + (x + i * 2 - 2) + 'px;--d:' + (d + j * 0.05).toFixed(2) + 's">' + T(gP(gFlat(0, 0, 2.5 + (i + j) % 3 * 0.7, 2 + j * 0.4, i * 3 + j + 2), E[(i + j) % 3])) + '</g>'; }));
  s += '<g class="hz-so"><g class="hz-s">' + T(gL('M0-13V-43', '#6f4a2c', 3.6) + gL('M-.8-15V-42', '#c19463', 1.3) + gL('M-4.8-47H4.8M-4.8-47Q-4.6-43 0-42.8 4.6-43 4.8-47', '#39404f', 2.4) + gP('M-7.2-14.6Q-7.6-6-4.8-2.6-2.2.2 0 .8 2.2.2 4.8-2.6 7.6-6 7.2-14.6 3.4-16 0-16T-7.2-14.6Z', '#8d99ae') + gP('M-7.2-14.6Q-7.6-6-4.8-2.6-2.2.2 0 .8V-16Q-3.4-16-7.2-14.6Z', '#c6cfdc') + gL('M-7.2-14.8H7.2', '#5b6474', 1.7)) +
    '<g class="hz-l">' + T(gP(gBlob(0, -8.4, 8.6, 6, 9, 3), E[1]) + gP(gBlob(-1, -10.4, 5.4, 3.2, 7, 5), E[2])) + '</g></g></g>';
  if (W) s += '<g class="hz-w">' + T(gP(gBlob(3, 2.4, 55, 15.4, 23, seed + 3), '#ffffff')) + '</g>';
  else if (q.o('grass')) {
    s += '<g class="hz-w">' + T(gP(gBlob(3, 2.4, 50, 13.6, 21, seed + 3), mix(q.c.lawn[0], q.c.lawn[1], 0.8))) + '</g>';
    for (let i = 0; i < 26; i++) { const a = i * 2.4, l = Math.sqrt((i + 0.6) / 26), x = gn(2 + Math.cos(a) * 45 * l), y = gn(2.4 + Math.sin(a) * 11.6 * l), h = 5 + r() * 3.4; s += '<g transform="translate(' + x + ' ' + y + ')"><g class="hz-g" style="--d:' + (2.9 + l * 0.32).toFixed(2) + 's">' + T(gL('M-1.6 0q-.8-' + gn(h * 0.6) + '-2.8-' + gn(h * 0.86) + 'M0 0q.1-' + gn(h * 0.7) + ' .3-' + gn(h * 1.2) + 'M1.6 0q.8-' + gn(h * 0.6) + ' 2.8-' + gn(h * 0.8), G[i % 3], 1.5)) + '</g></g>'; }
  }
  return s + [[-22, -9, 5], [8, -17, 7], [31, -7, 4.6]].map((p, i) => '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><g class="hz-p" style="--d:' + (3.2 + i * 0.12).toFixed(2) + 's">' + vSp(0, 0, p[2], q.lit ? '#fff3bf' : '#fffbe0') + '</g></g>').join('');
}
// Löcher und Wildschwein in der Ebene der Tiere. bin: gerade angekommen, bout: gerade zugeschüttet
function gsBoar(q) {
  const z = gsBz(q), nw = q.bin, out = q.bout, S = 0.98, H = 1.08; let a = '', b = '', m = '';
  const hole = (k, cl) => { const h = BZ[k].h, sd = k.charCodeAt(0) - 90, zu = cl === ' zu', w = v => '<g transform="translate(' + h[0] + ' ' + h[1] + ') scale(' + (BZ[k].d < 0 ? -H : H) + ' ' + H + ')"><g class="bo-ho' + cl + '">' + v + '</g></g>'; a += w(gsHole(q, sd, false, zu)); b += w(gsHole(q, sd, true, zu)); };
  const pig = (k, cl, dig) => { const p = BZ[k]; m += '<g class="bo' + cl + '" data-z="' + k + '" transform="translate(' + p.b[0] + ' ' + p.b[1] + ') scale(' + p.d * S + ' ' + S + ')"><g class="bo-mv">' + gShadow(0, -0.4, 36, 5.6, 1) + '<g class="bo-b">' + boar(q, dig ? 36 : 6) + '</g></g>' +
    (dig ? [[-40, -34, 0], [-30, -44, 0.5], [22, -30, 0.95], [-50, -26, 1.4], [-24, -38, 1.9], [-36, -30, 2.4]].map((c, i) => '<g transform="translate(47 -1)"><g class="bo-c" style="--x:' + c[0] + 'px;--y:' + c[1] + 'px;--d:' + c[2] + 's">' + gsTint(gP(gFlat(0, 0, 2.6 + i % 3 * 0.7, 2.1 + i % 2 * 0.6, i + 2), ERD[i % 3]), q.k) + '</g></g>').join('') : '') + '</g>'; };
  z.forEach(k => hole(k, nw && nw.z.includes(k) ? ' in' : ''));
  if (out && !z.includes(out.z)) hole(out.z, ' zu');
  // Das Wildschwein läuft vom zugeschütteten Loch weg und kommt, wenn noch eins offen ist, dort wieder herein
  if (out && out.p !== z[0]) pig(out.p, ' bo-out', false);
  if (z.length) pig(z[0], nw || (out && out.p !== z[0]) ? ' bo-in' : '', true);
  return a + m + b;
}
// Vorderer Zaun: Wo das Wildschwein durch ist, liegt er am Boden
function gsFence(q) {
  const f = gsTint(q.o('heck') ? heF(q) : GPART.fence(q), q.k), up = q.bout && !gsBz(q).includes(q.bout.z) ? [q.bout.z] : [], z = gsBz(q).concat(up); if (!z.length) return f;
  const g = z.map(k => BZ[k].f).sort((a, b) => a[0] - b[0]), rc = (a, b) => '<rect x="' + gn(a) + '" y="360" width="' + gn(b - a) + '" height="110"/>', st = []; let x = -40;
  g.forEach(v => { if (v[0] > x) st.push([x, v[0]]); x = Math.max(x, v[1]); }); st.push([x, 840]);
  const cl = k => (up.includes(k) ? ' up' : q.bin && q.bin.z.includes(k) ? ' in' : '');
  return '<defs><clipPath id="hg-fs">' + st.map(v => rc(v[0], v[1])).join('') + '</clipPath>' + z.map(k => '<clipPath id="hg-f' + k + '">' + rc(BZ[k].f[0], BZ[k].f[1]) + '</clipPath>').join('') + '</defs>' + z.map(k => '<g class="bo-fl' + cl(k) + '"><g clip-path="url(#hg-f' + k + ')">' + f + '</g></g>').join('') + '<g clip-path="url(#hg-fs)">' + f + '</g>';
}
// Maulwurf (v33, 2026-12-23): Er kommt, wenn das Handy nach der Abschaltzeit noch an war, und bleibt, bis alle Hügel abgetragen sind.
// Vier Stellen (MZ), an jeder höchstens ein Hügel: Mitte des Hügels, Größe, f vorn am Zaun. S.plot.mh = {Stelle: Abend}, der jüngste zuerst.
// Jeder Hügel hat einen eigenen kleinen Kasten im Bild, damit die flackernde Kerze nicht das ganze Grundstück neu zeichnen lässt.
const MZ = {l: {x: 175, y: 451, s: 1.1, f: 1}, r: {x: 631, y: 451, s: 1.1, f: 1}, a: {x: 177, y: 352, s: 0.8}, b: {x: 598, y: 353, s: 0.8}};
const hills = P => Object.keys(MZ).filter(z => P.mh && P.mh[z]).sort((a, b) => P.mh[b].localeCompare(P.mh[a]));
// Hügel, Mitte unten bei 0. vorn: der vordere Teil, er liegt über dem Maulwurf. zu: ohne Maulwurf, oben geschlossen
function moHill(q, seed, vorn, zu) {
  const E = ERD, r = gRnd(seed * 17 + 3), W = q.win, gr = q.o('grass'), G = shade(q.c.tuft, 0.94); let s = '';
  if (!vorn) {
    s = gP('M-37 1.4C-35-6-27-8.6-21-13.4C-14.6-18.8-7-21 0-21S14.6-18.8 21-13.4C27-8.6 35-6 37 1.4C25 5.4-25 5.4-37 1.4Z', E[1]) + gP('M-30-3.4C-25-9-19-13.6-12.6-17.2C-7-20.2-1-20.8 4.6-20.4C-4-17.6-14-12.6-20-5.6Z', E[2], gO(0.85));
    if (!zu) s += gE(0, -16.4, 16.4, 4.6, '#2a1810') + gP('M-16.4-16.4A16.4 4.6 0 0 1 16.4-16.4C12-18.6 6-19.4 0-19.4S-12-18.6-16.4-16.4Z', '#5b3a25');
    return s;
  }
  s = zu ? '' : gP('M-17.4-16C-11-11.6 11-11.6 17.4-16C24-11.4 34-7 37 1.4C25 5.4-25 5.4-37 1.4C-34-7-24-11.4-17.4-16Z', E[1]) + gP('M-17.4-16C-11-11.6 11-11.6 17.4-16C19-14.8 20.4-13.8 21.6-12.8C12-8.4-12-8.4-21.6-12.8C-20.4-13.8-19-14.8-17.4-16Z', E[2]);
  s += gP('M8-1C18-3 27-6.4 31.6-7C35-4 36.4-1 37 1.4C30 4.2 14 5 2 4.4Z', E[0], gO(0.5)) + gL('M-25-2q3-2.4 7-2.2M-8-5.4q3-1 6 .2M10-3.4q4-1.6 7-.6M-2 .6q3-1 6 0', E[0], 1.2, gO(0.65));
  for (let i = 0; i < 11; i++) { const x = -33 + i * 6.6 + r() * 3, y = 2.6 + r() * 2.2 - Math.abs(i - 5) * 0.25; s += gP(gFlat(x, y, 2 + r() * 2, 1.5 + r() * 1.1, i * 3 + seed), E[i % 3]); }
  for (let i = 0; i < 6; i++) s += gP(gFlat(-22 + i * 8.6 + r() * 4, -8.6 + r() * 5 + Math.abs(i - 2.5) * 0.8, 1.5 + r() * 1.5, 1.1 + r() * 0.9, i * 5 + seed), E[(i * 2 + 1) % 3]);
  s += gP(gFlat(-44, 2.4, 2.4, 1.7, seed + 4), E[1]) + gP(gFlat(43, 3, 2, 1.5, seed + 6), E[0]) + gP(gFlat(48, 0.6, 1.4, 1, seed + 9), E[2]);
  if (W) s += gP('M-41 2.6Q-37-1-31 .8T-19 3.4-6 2.8 7 3.8 19 2.6 31 1.6 41 3Q38 7 24 7.2T-4 7.8-28 7-41 2.6Z', '#ffffff', gO(0.95)) + gP('M-27-7.6Q-23-12-17.8-14.6Q-16.4-11.6-19-9.6T-27-7.6ZM18.4-14.6Q23.6-11.6 27.6-7.8Q23.6-6.6 21.4-9.2T18.4-14.6Z', '#ffffff', gO(0.92));
  else if (gr) [-36, -28, 27, 36].forEach((x, i) => { const y = [4.6, 6.4, 6.2, 4.4][i], h = 5 + r() * 2; s += gL('M' + x + ' ' + y + 'q-1-' + gn(h * 0.7) + '-2.8-' + gn(h) + 'M' + (x + 1) + ' ' + y + 'q.1-' + gn(h * 0.8) + ' .5-' + gn(h * 1.3) + 'M' + (x + 2) + ' ' + y + 'q1-' + gn(h * 0.6) + ' 2.8-' + gn(h * 0.9), G, 1.3); });
  return s;
}
const MOF = ['#5f566e', '#453d53', '#7d7390'];
// Im Dunkeln fällt das warme Licht der Kerze auf ihn
GTINT.kerze = [[0.9, 0.07], [0.76, 0.04], [0.66, 0.08]];
// Der Maulwurf schaut geradeaus, Mitte bei 0, die Kante des Hügels liegt bei y = -14. mo-h Kopf, mo-f Flamme
function mole(q) {
  const [F, D, L] = MOF, W = q.win, N = '#f28da0'; let s = '';
  s += gP('M-17 0C-20.4-13-20-27-14.6-34.6C-9.4-41.8-2-42.6 0-42.6S9.4-41.8 14.6-34.6C20-27 20.4-13 17 0Z', F) + gP('M17 0C20.4-13 20-27 14.6-34.6C11-39.4 6-41.6 3-42.2C11-36 14.4-25 12.4 0Z', D, gO(0.75)) + gP('M-16.8-19C-17.4-27.6-14-34.6-8.4-38.4C-11.4-32.6-13.4-26-13-16Z', L, gO(0.7));
  s += gP('M-10 0C-11.4-9-7-15.4 0-15.4S11.4-9 10 0Z', '#a89cb6');
  if (W) s += gL('M-14.6-13.6Q0-7.4 14.6-13.6', '#d9464f', 5.6) + gL('M-12.6-12Q0-6 12.6-12', '#fff', 1.1, gO(0.75));
  // Schnauze mit Nase, Mund und Schnurrhaaren
  s += gL('M-8.6-23.4l-8.4-1.6M-8.8-21l-8.2 1M8.6-23.4l8.4-1.6M8.8-21l8.2 1', '#d9cfe2', 0.7, gO(0.8)) + gE(0, -23, 9.8, 7.2, '#cdbfd3') + gE(-4, -21.4, 4.4, 4, '#dccfe0') + gE(4, -21.4, 4.4, 4, '#dccfe0');
  s += gP('M-3.2-18.8Q0-14.6 3.2-18.8Q1.6-18 0-19.4Q-1.6-18-3.2-18.8Z', '#7b3f50') + gR(-1.5, -18.7, 3, 2.3, '#fff', ' rx=".7"') + gL('M0-24.4V-20.2M0-20.2Q-2-17.8-4.6-19.4M0-20.2Q2-17.8 4.6-19.4', '#5c3b4c', 1);
  s += gE(0, -27.2, 4.7, 3.5, N) + gE(-1.5, -28.4, 1.5, 0.9, '#ffd9e0') + gE(-11.4, -24.6, 2.9, 1.9, N, gO(0.55)) + gE(11.4, -24.6, 2.9, 1.9, N, gO(0.55));
  // Knopfaugen
  s += '<g class="mo-e">' + gE(-6.6, -31.6, 2.5, 2.9, '#1d1626') + gE(6.6, -31.6, 2.5, 2.9, '#1d1626') + gC(-5.8, -32.7, 0.95, '#fff') + gC(7.4, -32.7, 0.95, '#fff') + gC(-7.4, -30.6, 0.5, '#fff', gO(0.7)) + gC(5.8, -30.6, 0.5, '#fff', gO(0.7)) + '</g>' + gL('M-9.4-36q2.2-1.5 4.4-.8M9.4-36q-2.2-1.5-4.4-.8', D, 1.2);
  return s;
}
// Kerze in einem kleinen Messinghalter, mit zwei Bändern unter dem Kinn festgebunden
function moCandle(q) {
  return gL('M-9.4-39.8Q-17-33.6-17.4-23.6M9.4-39.8Q17-33.6 17.4-23.6', '#c04a45', 1.3) + gP('M-9.4-41C-9.4-38.4-5-37.2 0-37.2S9.4-38.4 9.4-41Q6-42.8 0-42.8T-9.4-41Z', '#b9832c') + gE(0, -41.2, 9.4, 2.4, '#e3b252') + gE(0, -41.4, 6.8, 1.5, '#a06f22') + gL('M9-41.2q4.6-1.6 4 1.4q-.8 2.4-4.2 1.2', '#c9973b', 1.4) +
    gP('M-4-41.4V-55.4Q0-57.4 4-55.4V-41.4Q0-39.8-4-41.4Z', '#fff4dc') + gP('M1.4-56.2Q3-56.1 4-55.4V-41.4Q2.8-40.8 1.4-40.7Z', '#ecd8ae') + gP('M-4-55.4Q0-57.4 4-55.4V-51.4Q3.2-49.4 2.4-51.4T.6-51.6V-48.6Q-.2-46.6-1-48.6V-52Q-2-53.4-2.8-51.8T-4-52Z', '#fffdf4') + gE(0, -55.6, 4, 1.2, '#fff9e8') + gL('M0-55.4V-58.4', '#5a4632', 1.1);
}
const moFlame = () => '<g transform="translate(0 -57.4)"><g class="mo-f">' + gP('M0 .6C-5.4-3-4-8.6 0-14.4C4-8.6 5.4-3 0 .6Z', '#ff9d2e') + gP('M0 .2C-3.6-2.6-2.8-6.6 0-10.8C2.8-6.6 3.6-2.6 0 .2Z', '#ffd458') + gP('M0-.2C-1.8-1.8-1.4-3.8 0-6.2C1.4-3.8 1.8-1.8 0-.2Z', '#fffbe2') + '</g></g>';
// Große rosa Grabepfoten auf dem Rand des Hügels
const moPaw = d => '<g transform="translate(' + d * 14.4 + ' -13.4) scale(' + d + ' 1)"><g class="mo-w"><g transform="rotate(16)">' + gE(0, 0, 6.8, 4.8, '#e98a9b') + gE(-0.4, -0.9, 5.8, 3.6, '#f8b4bf') + gL('M-4.2 2.6l-.9 2.3M-1.5 3.7l-.4 2.6M1.4 3.7l.4 2.6M4 2.7l1 2.3', '#fff7ea', 2.1) + '</g></g></g>';
// Ein Hügel im Bild. cls: '' steht da, in kommt gerade, up der Maulwurf zieht hierher um, out wird abgetragen. wer: Der Maulwurf guckt heraus
function moBox(q, z, cls, wer) {
  const p = MZ[z], sd = z.charCodeAt(0) - 90, T = v => gsTint(v, q.k), K = v => gsTint(v, q.lit ? 'kerze' : q.k), g = (c, v) => '<g class="' + c + '">' + v + '</g>', id = 'hg-mo' + z, zu = !wer;
  let s = g('mo-g', gShadow(0, 2, 47, 7) + T(moHill(q, sd, false, zu)));
  if (wer) s += '<defs><clipPath id="' + id + '"><path d="M-70-140H70V-10H-70Z"/></clipPath></defs><g clip-path="url(#' + id + ')">' + g('mo-u', g('mo-b', '<g class="mo-l">' + gC(0, -62, q.lit ? 46 : 18, 'url(#hg-glow)', gO(q.k === 'night' ? 0.95 : q.lit ? 0.8 : 0.7)) + '</g>' + g('mo-h', K(mole(q) + moCandle(q)) + moFlame() + (q.lit ? gE(0, -38, 21, 17, 'url(#hg-glow)', gO(0.3)) : '')))) + '</g>';
  s += g('mo-g', T(moHill(q, sd, true, zu)) + (wer && q.lit ? gE(0, -9, 27, 9, 'url(#hg-glow)', gO(0.32)) : ''));
  if (wer) s += K(moPaw(-1) + moPaw(1));
  if (cls === 'in') [[0.42, 0], [1.02, 1], [1.62, 2]].forEach(([d, i]) => [-26, -11, 7, 24].forEach((x, j) => { s += '<g transform="translate(' + gn(x * 0.5) + ' ' + (-5 - i * 5) + ')"><g class="mo-c" style="--x:' + gn(x * (0.8 + i * 0.16)) + 'px;--y:' + gn(-13 - i * 4 - (j % 2) * 8) + 'px;--d:' + (d + j * 0.03).toFixed(2) + 's">' + T(gP(gFlat(0, 0, 1.9 + (i + j) % 3 * 0.6, 1.5 + j % 2 * 0.6, i * 4 + j + 2), ERD[(i + j) % 3])) + '</g></g>'; }));
  if (cls === 'out') {
    if (wer) s += [[-3, 0], [2.6, 0.16], [-0.6, 0.34]].map(a => '<g transform="translate(' + a[0] + ' -17)"><g class="mo-s" style="--d:' + (0.55 + a[1]).toFixed(2) + 's">' + gC(0, 0, 4.4, q.lit ? '#9d97b8' : '#e8e6ee') + '</g></g>').join('');
    // Mondlicht fällt auf den Hügel, er sinkt, neues Gras wächst darüber
    s += '<g class="mo-m">' + gP('M-13-150H13L46 4H-46Z', 'url(#hg-moe)') + gE(0, 2, 46, 8, '#dfe6ff', gO(0.5)) + '</g><defs><linearGradient id="hg-moe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4e9ff" stop-opacity="0"/><stop offset="1" stop-color="#cfd8ff" stop-opacity=".62"/></linearGradient></defs>';
    if (!q.win && q.o('grass')) [-27, -15, -3, 9, 21, 31].forEach((x, i) => { const h = 6 + i % 3 * 1.6; s += '<g transform="translate(' + x + ' ' + (1 + i % 2 * 2.6) + ')"><g class="mo-n" style="--d:' + (2.2 + i * 0.07).toFixed(2) + 's">' + T(gL('M-1.6 0q-.8-' + gn(h * 0.6) + '-2.8-' + gn(h * 0.86) + 'M0 0q.1-' + gn(h * 0.7) + ' .3-' + gn(h * 1.2) + 'M1.6 0q.8-' + gn(h * 0.6) + ' 2.8-' + gn(h * 0.8), q.c.tuft, 1.5)) + '</g></g>'; });
    s += [[-29, -14, 6.4, 0], [16, -27, 8.4, 0.16], [33, -8, 5.4, 0.34], [-9, -38, 5.8, 0.46], [2, -7, 7.4, 0.62], [-38, -34, 4.6, 0.72]].map(a => '<g transform="translate(' + a[0] + ' ' + a[1] + ')"><g class="mo-z" style="--d:' + (1.15 + a[3]).toFixed(2) + 's">' + vSp(0, 0, a[2], a[3] % 0.3 > 0.15 ? '#fff3bf' : '#e8ecff') + '</g></g>').join('');
  }
  return '<div class="mo-p' + (cls ? ' ' + cls : '') + (wer ? ' wer' : '') + '" data-z="' + z + '" style="--hx:' + p.x + ';--hy:' + p.y + '"><svg viewBox="-60 -100 120 116" style="--l:' + gn(-60 * p.s) + ';--o:' + gn(-100 * p.s) + ';--w:' + gn(120 * p.s) + ';--h:' + gn(116 * p.s) + '" focusable="false">' + s + '</svg></div>';
}
// [Ebene hinten im Garten, Ebene vor dem Zaun]
function moLay(q) {
  const l = q.who ? [] : hills(q.P), nw = q.min, out = q.mout; if (!l.length && !out) return ['', ''];
  const zs = out && !l.includes(out.z) ? l.concat(out.z) : l, now = performance.now() / 1000, v = '--mi:' + (now % 11).toFixed(2) + 's' + (nw ? ';--mt:' + (now - nw.t / 1000).toFixed(2) + 's' : '') + (out ? ';--ot:' + (now - out.t / 1000).toFixed(2) + 's' : '');
  const lay = f => { const s = zs.filter(z => !!MZ[z].f === f).map(z => { const o = out && out.z === z && !l.includes(z), wer = o ? out.p === z : z === l[0]; return moBox(q, z, o ? 'out' : nw && nw.z.includes(z) ? 'in' : out && wer && out.p === out.z ? 'up' : '', wer); }).join(''); return s ? '<div class="gs-mo" aria-hidden="true" style="' + v + '">' + s + '</div>' : ''; };
  return [lay(false), lay(true)];
}
// Neue Hügel, die im Bild noch nicht zu sehen waren, kommen mit Bewegung. S.plot.ms merkt sich die schon gezeigten
const MOIN = 5400, MOUT = 3900;
function moNew(P) {
  const l = hills(P), now = performance.now(), o = ui.min; ui.min = null;
  if (view !== 'haus' || ui.arr || gsCalm()) return null;
  const nw = l.filter(z => !(S.plot.ms || []).includes(z + P.mh[z]));
  if (!nw.length) return ui.min = o && now - o.t < MOIN && o.z.every(z => l.includes(z)) ? o : null;
  return ui.min = {z: nw, t: now};
}
const moOut = () => (ui.mout = ui.mout && !gsCalm() && performance.now() - ui.mout.t < MOUT + (hills(S.plot).length ? 1600 : 0) ? ui.mout : null);
function moSeen() {
  const l = hills(S.plot).map(z => z + S.plot.mh[z]), o = S.plot.ms || [];
  if (l.length === o.length && l.every(id => o.includes(id))) return;
  if (l.length) S.plot.ms = l; else delete S.plot.ms;
  save();
}
const hillBox = z => { const m = MZ[z]; return [m.x - 47 * m.s, m.y - 80 * m.s, m.x + 47 * m.s, m.y + 4]; };
// Knöpfe im Bild: eine Schaufel je Hügel, und der Maulwurf selbst führt zu dem Hügel, in dem er sitzt
const hillPins = sel => hills(S.plot).filter(z => !(sel && sel.hill === z)).map(z => { const m = MZ[z], d = z === 'l' || z === 'b' ? 1 : -1; return '<button type="button" class="gspin fix hil' + (d < 0 ? ' lf' : '') + (ui.min && ui.min.z.includes(z) ? ' in' : '') + '" data-act="gssel" data-it="hill-' + z + '" style="--x:' + gn(m.x + d * 40 * m.s) + ';--y:' + gn(m.y - 21 * m.s) + '" aria-label="Maulwurfshügel vom ' + dLabel(S.plot.mh[z]) + ' abtragen, ' + MOLP + ' Nachttaler"><i>' + SHOVEL + '</i><span aria-hidden="true">Hügel abtragen <b>' + MOON + MOLP + '</b></span></button>'; }).join('');
function moleBtn() {
  const l = hills(S.plot); if (!l.length) return '';
  const z = l[0], m = MZ[z];
  return '<button type="button" class="gsboar gsmole" data-act="gssel" data-it="hill-' + z + '" style="--x:' + m.x + ';--y:' + m.y + ';--ms:' + m.s + '" aria-label="Maulwurf vertreiben: ' + (l.length > 1 ? 'alle ' + l.length + ' Hügel' : 'Hügel') + ' abtragen"><span aria-hidden="true">' + (l.length > 1 ? 'Er bleibt, bis alle Hügel weg sind' : 'Maulwurf vertreiben') + '</span></button>';
}
// Abtragen kostet so viele Nachttaler, wie ein Abend mit pünktlich weggelegtem Handy bringt
function hillOff(z) {
  const d = S.plot.mh[z]; if (!d) return;
  if (S.ncoins < MOLP) { toast('Dir fehlen noch ' + (MOLP - S.ncoins) + ' Nachttaler.'); return; }
  const p = hills(S.plot)[0], w = 'Maulwurfshügel abgetragen';
  S.ncoins -= MOLP; S.plot.mp = (S.plot.mp || 0) + MOLP; delete S.plot.mh[z]; coinLog(-MOLP, w, true); S.plot.ms = (S.plot.ms || []).filter(x => x !== z + d);
  ui.gs = ''; ui.min = null; ui.mout = view === 'haus' ? {z, p, t: performance.now()} : null;
  save(); render();
  if (ui.mout) setTimeout(() => { if (view === 'haus' && !ui.gs) gsFit(true); }, MOUT + 60);
  const f = view === 'haus' ? document.querySelector('.gspin.fix') || document.getElementById('gstabh') : document.querySelector('.ab-c .hill .btn:not(:disabled)') || document.getElementById('evc-h'); if (f) f.focus({preventScroll: true});
  const n = hills(S.plot).length;
  toast('Der Hügel ist weg. ' + (n ? 'Noch ' + cntM(n) + '.' : 'Der Maulwurf zieht ab.'), 'Rückgängig', () => {
    if (S.plot.mh[z] || Object.values(S.plot.mh).includes(d)) return;
    S.ncoins += MOLP; S.plot.mp = Math.max(0, (S.plot.mp || 0) - MOLP); S.plot.mh[z] = d; S.plot.ms = (S.plot.ms || []).concat(z + d); ui.mout = null;
    const i = S.coinLog.findIndex(e => e.n === -MOLP && e.w === w); if (i >= 0) S.coinLog.splice(i, 1);
    save(); render();
  });
}
// Warum der Hügel da ist: der Abend, an dem das Handy nach der geplanten Zeit noch an war
function hillWhy(d, kurz) {
  const e = S.scr.ev[d]; if (!e || e.s !== 'use') return kurz ? 'Vom Maulwurf aufgeworfen.' : 'Der Maulwurf hat ihn am ' + dLabel(d) + ' aufgeworfen.';
  return kurz ? 'Nach ' + evUhr(e.t) + ' noch ' + dur(e.m) + ' am Handy.' : 'Der Maulwurf kam, weil dein Handy am ' + dLabel(d) + ' nach ' + evUhr(e.t) + ' noch ' + dur(e.m) + ' an war.';
}
const hillLack = () => 'Dir fehlen noch ' + (MOLP - S.ncoins) + ' Nachttaler. ' + (MOLP - S.ncoins <= 10 ? '10' : '15') + ' gibt es für einen Abend mit weggelegtem Handy.';
const moQ = k => gsCtx({own: {grass: 1}, wall: PAINT.wall[0][0], roof: PAINT.roof[0][0]}, k, seasonOf(today()), {});
// kleine Bilder: der Hügel allein für die Liste, der Maulwurf für den Hinweis
const hiPic = () => { const q = moQ('day'); return '<span class="ithumb" aria-hidden="true"><svg viewBox="-50 -38 100 58" focusable="false">' + moHill(q, 9, false, true) + moHill(q, 9, true, true) + '</svg></span>'; };
function moPic() {
  const q = moQ('day');
  return '<svg class="bopic mopic" viewBox="-54 -76 108 86" aria-hidden="true" focusable="false">' + (moHill(q, 9) + mole(q) + moCandle(q) + moFlame() + moHill(q, 9, true) + moPaw(-1) + moPaw(1)).replace(/ class="[^"]*"/g, '') + '</svg>';
}
function hillNote() {
  const n = hills(S.plot).length; if (!n) return '';
  return '<div class="dmgnote mole">' + moPic() + '<p>Ein Maulwurf hat ' + cntM(n) + ' aufgeworfen, weil dein Handy nach der Abschaltzeit noch an war. Tipp auf ' + (n === 1 ? 'ihn, um den Hügel' : 'eine Schaufel im Bild, um einen Hügel') + ' für ' + MOLP + ' Nachttaler abzutragen.</p></div>';
}
function hillRow(z) {
  const d = S.plot.mh[z], sh = MOLP - S.ncoins;
  return '<div class="item hill">' + hiPic() + '<div class="itxt"><b>Hügel vom ' + dLabel(d) + '</b><span>' + (sh > 0 ? 'Dir fehlen noch ' + sh + ' Nachttaler.' : hillWhy(d, true)) + '</span></div><button type="button" class="btn price nfix' + (sh > 0 ? '' : ' pri') + '" data-act="hill" data-z="' + z + '"' + (sh > 0 ? ' disabled' : '') + ' aria-label="Hügel vom ' + dLabel(d) + ' für ' + MOLP + ' Nachttaler abtragen"><span>Abtragen</span>' + MOON + MOLP + '</button></div>';
}
// Kleine Nachtszene für die Karte „Handy am Abend“: mit Maulwurf, oder ein ruhiger Rasen im Mondlicht, wenn das Handy weg war
function moScene(da) {
  const q = moQ('night'), sky = GSKY.night, T = v => gsTint(v, 'night'), K = v => gsTint(v, 'kerze'), W = q.win, r = gRnd(41); let st = '', f = '';
  for (let i = 0; i < 34; i++) st += gC(-146 + r() * 292, -104 + r() * 62, 0.4 + r() * 0.75, '#fff', gO(gn(0.35 + r() * 0.6)));
  for (let x = -160; x < 160; x += 14.6) f += 'M' + gn(x) + ' -16v-24l4.4-6 4.4 6v24z';
  const id = s => s.replace(/hg-glow/g, 'mn-glow').replace(/hg-/g, 'mn-'), g = (c, v) => '<g class="' + c + '">' + v + '</g>';
  let s = '<defs><linearGradient id="mn-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset=".6" stop-color="' + sky[1] + '"/><stop offset="1" stop-color="' + sky[2] + '"/></linearGradient><linearGradient id="mn-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + T(q.c.lawn[0]) + '"/><stop offset="1" stop-color="' + T(q.c.lawn[1]) + '"/></linearGradient><radialGradient id="mn-glow"><stop offset="0" stop-color="#ffe08c" stop-opacity=".95"/><stop offset=".4" stop-color="#ffd774" stop-opacity=".45"/><stop offset="1" stop-color="#ffcf66" stop-opacity="0"/></radialGradient><radialGradient id="mn-mo"><stop offset="0" stop-color="#e9ecff" stop-opacity=".45"/><stop offset="1" stop-color="#e9ecff" stop-opacity="0"/></radialGradient><clipPath id="mn-c"><path d="M-70-140H70V-10H-70Z"/></clipPath></defs>' +
    '<rect x="-160" y="-108" width="320" height="100" fill="url(#mn-sky)"/>' + st + gC(98, -76, 34, 'url(#mn-mo)') + gC(98, -76, 12, '#f6f1dc') + gC(94.6, -79, 2.2, '#e2dbc0') + gC(101, -72.6, 3, '#e4ddc4') +
    gP('M-160-30C-120-44-86-34-46-40S46-46 92-36 140-40 160-34V0H-160Z', T(q.c.h3)) + T(gP(gBlob(-118, -28, 30, 15, 11, 4) + gBlob(124, -27, 34, 15, 12, 8), q.c.hedge[0])) + '<rect x="-160" y="-18" width="320" height="50" fill="url(#mn-l)"/>' + T(gR(-160, -34, 320, 4, '#dcd4c3') + gR(-160, -23, 320, 4, '#dcd4c3') + gP(f, '#fdfbf5', ' stroke="#cfc6b3" stroke-width=".7"'));
  if (W) s += T(gE(-92, 8, 40, 6, '#ffffff', gO(0.7)) + gE(70, 14, 52, 6, '#ffffff', gO(0.7))); else s += T(gL('M-104 6q-1-5-4-7M-101 6q0-6 1-9M-98 6q1-4 4-6M62 12q-1-5-4-7M65 12q0-6 1-9M68 12q1-4 4-6M116 3q-1-4-3-6M119 3q0-5 1-7M-52 14q-1-4-3-6M-49 14q0-5 1-7', q.c.tuft, 1.4));
  if (da) s += id('<g transform="translate(0 15)">' + T(gE(0, 2, 47, 7, '#14222f', gO(0.3))) + T(moHill(q, 9)) + '<g clip-path="url(#mn-c)">' + g('mo-b', '<g class="mo-l">' + gC(0, -62, 54, 'url(#hg-glow)', gO(0.9)) + '</g>' + g('mo-h', K(mole(q) + moCandle(q)) + moFlame() + gE(0, -38, 21, 17, 'url(#hg-glow)', gO(0.3)))) + '</g>' + T(moHill(q, 9, true)) + gE(0, -9, 27, 9, 'url(#hg-glow)', gO(0.34)) + K(moPaw(-1) + moPaw(1)) + '</g>');
  else {
    // Das Handy schläft in einem kleinen Bett, mit Schlafmütze und Decke
    const st5 = (x, y, r) => vSp(x, y, r, '#c7d2fe');
    s += '<g transform="translate(0 13)">' + T(gE(0, 9, 48, 6, '#14222f', gO(0.35))) + gR(-37, -31, 74, 34, '#6d4a3a', ' rx="9"') + gR(-33.4, -27.4, 66.8, 28, '#7d5544', ' rx="6"') + gR(-26, -25, 52, 20, '#dfe5fb', ' rx="8"') + gP('M-24-9Q0-15 24-9V-6H-24Z', '#c3ccee') +
      '<g transform="rotate(-3)">' + gR(-12.4, -44, 24.8, 48, '#aeb9e6', ' rx="4.6"') + gR(-11.2, -42.8, 22.4, 46, '#1c2244', ' rx="3.6"') + gL('M-7.4-24.6q2.3 2.3 4.6 0M2.8-24.6q2.3 2.3 4.6 0', '#dfe6ff', 1.5) + gL('M-2.2-19q2.2 1.9 4.4 0', '#dfe6ff', 1.3) + gE(-7.8, -20.4, 2.1, 1.3, '#f28da0', gO(0.7)) + gE(7.8, -20.4, 2.1, 1.3, '#f28da0', gO(0.7)) +
      gP('M-13.4-41C-12-54-2-60 9-57C18-54.6 23-47 24.6-38C20-43.6 16.4-45.4 13.4-41Q0-46-13.4-41Z', '#5a6be0') + gP('M9-57C18-54.6 23-47 24.6-38C20-43.6 16.4-45.4 13.4-41Q12.6-50 5.4-57.6Z', '#4655c4') + gP('M-14.6-39.4Q0-45 14.6-39.4L14-44.4Q0-49.6-14-44.4Z', '#eef1ff') + gC(25, -36, 3.7, '#eef1ff') + '</g>' +
      gP('M-37.6-8Q-18-15 0-11T37.6-8V8H-37.6Z', '#4a58c8') + gP('M-37.6-8Q-18-15 0-11T37.6-8V-3Q18-6 0-6T-37.6-3Z', '#e3e8fd') + st5(-25, 2, 3.2) + st5(-6, 0.6, 2.4) + st5(13, 3.4, 3.2) + st5(28, 0, 2.4) + gR(-40, 3, 80, 8.4, '#6d4a3a', ' rx="3.4"') + gR(-40, 3, 80, 2.6, '#8a6250', ' rx="1.3"') + gR(-36, 10, 6, 4, '#573a2d') + gR(30, 10, 6, 4, '#573a2d') +
      '<text x="28" y="-46" class="mo-t" font-size="11" font-weight="800" fill="#c7d2fe">z</text><text x="37" y="-57" class="mo-t b" font-size="15" font-weight="800" fill="#c7d2fe">z</text></g>';
  }
  return '<div class="mosc" role="img" aria-label="' + (da ? 'Ein Maulwurf mit einer Kerze auf dem Kopf guckt aus seinem Hügel' : 'Ein ruhiger Garten in der Nacht. Das Handy schläft in einem kleinen Bett') + '"><svg viewBox="-150 -92 300 122" aria-hidden="true" focusable="false">' + s + '</svg></div>';
}
// vergangene Zeit für die Bewegung der Schaufeln neben neuen Hügeln
const moVar = q => (q.min ? '--mt:' + ((performance.now() - q.min.t) / 1000).toFixed(2) + 's;' : '');
// Himmel: Sonne, Mond, Sterne und Polarlicht
const GSTAR = (() => { const r = gRnd(99), a = []; for (let i = 0; i < 110; i++) a.push([-330 + r() * 1460, 8 + Math.pow(r(), 1.25) * 212, 0.6 + r() * r() * 1.5, r()]); return a; })();
const GSTAR2 = (() => { const r = gRnd(57), a = []; for (let i = 0; i < 150; i++) a.push([-330 + r() * 1460, 10 - r() * 640, 0.6 + r() * r() * 1.5, r()]); return a; })();
function gsHeaven(q) {
  const k = q.k, W = q.win; let s = '<defs>', b = '';
  const rg = (id, st) => '<radialGradient id="hg-' + id + '">' + st.map(t => '<stop offset="' + t[0] + '" stop-color="' + t[1] + '" stop-opacity="' + t[2] + '"/>').join('') + '</radialGradient>';
  if (k === 'day' || k === 'eve') {
    const e = k === 'eve', x = e ? 640 : 662, y = e ? 196 : W ? 92 : 78, c = e ? ['#ffd9a0', '#ff9a52', '#ffe9bd'] : W ? ['#fff6df', '#ffeebf', '#fffaf0'] : ['#ffe9a3', '#ffd35c', '#fff3c4'];
    s += rg('sun1', [[0, c[0], 0.95], [0.25, c[0], 0.5], [1, c[0], 0]]) + rg('sun2', [[0, c[2], 1], [0.6, c[2], 1], [1, c[1], 1]]);
    if (e || !gvAn(q)) b += gC(x, y, e ? 230 : 150, 'url(#hg-sun1)', gO(e ? 0.95 : 0.9)) + gC(x, y, e ? 38 : W ? 25 : 28, 'url(#hg-sun2)');
  } else {
    const n = k === 'night';
    s += rg('moon1', [[0, '#e9ecff', n ? 0.42 : 0.34], [1, '#e9ecff', 0]]);
    let d = '', t = ''; GSTAR.concat(ui.fs && !q.who ? GSTAR2 : []).forEach((p, i) => { if (!n && i % 4) return; if (p[3] > 0.86) t += gC(p[0], p[1], p[2] + 0.5, '#fff', ' class="gs-tw" style="animation-delay:-' + (p[3] * 40 % 4).toFixed(1) + 's"'); else d += 'M' + gn(p[0]) + ' ' + gn(p[1]) + 'h.01M' + gn(p[0]) + ' ' + gn(p[1]) + (p[2] > 1.1 ? 'h.02' : ''); });
    b += gL(d, '#fff', 1.5, gO(n ? 0.8 : 0.55)) + t;
    b += gC(664, 82, 92, 'url(#hg-moon1)') + gC(664, 82, n ? 29 : 24, '#f6f1dc') + (n ? gC(655, 74, 5.6, '#e2dbc0') + gC(671, 90, 7.4, '#e4ddc4') + gC(674, 70, 3.4, '#e2dbc0') + gC(657, 92, 3, '#e4ddc4') : gC(657, 76, 4.4, '#e6dfc8') + gC(669, 88, 5.6, '#e6dfc8'));
  }
  return s + '</defs>' + b;
}
const GAUD = '<linearGradient id="hg-au1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a78bfa" stop-opacity="0"/><stop offset=".55" stop-color="#2dd4bf" stop-opacity=".38"/><stop offset=".9" stop-color="#4ade80" stop-opacity=".85"/><stop offset="1" stop-color="#4ade80" stop-opacity="0"/></linearGradient><linearGradient id="hg-au2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0abfc" stop-opacity="0"/><stop offset=".6" stop-color="#c084fc" stop-opacity=".45"/><stop offset=".92" stop-color="#22d3ee" stop-opacity=".62"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></linearGradient><filter id="hg-bl" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="4.5"/></filter>';
function gsAurora(q, sm) { // sm: nur die Breite eines Nachbarbilds
  return '<g class="gs-p' + (q.own('aurora') ? (q.nw === 'aurora' ? ' gs-new gs-fade' : '') : ' gs-ghost') + '" data-p="aurora"' + gO(q.k === 'night' ? 1 : 0.62) + '><g class="aur" filter="url(#hg-bl)">' + (sm ? '<path d="M-30 158C60 124 150 158 240 126S410 72 500 100S640 130 830 110V46C700 32 560 58 430 38S270 16 190 48S40 66 -30 54Z" fill="url(#hg-au1)"/><path d="M-30 134C70 104 262 118 342 86S486 48 584 68S720 84 830 60V8C720 20 620 0 540 14S420 26 352 14S110 24 -30 62Z" fill="url(#hg-au2)"/>' : '<path d="M-460 150C-380 110 -300 170 -200 150S-60 190 0 168C60 144 150 168 240 130S410 72 500 100S600 140 700 120S900 60 1000 96S1180 150 1300 120V40C1180 60 1100 20 1000 24S800 20 700 42S560 32 500 40S430 14 350 30S270 16 190 48S40 66 -30 54S-300 40 -460 70Z" fill="url(#hg-au1)"/><path d="M-300 120C-200 80 -100 130 0 122S262 118 342 86S486 48 584 68S800 100 960 60V6C860 20 700 0 584 14S432 26 352 14S188 20 100 52S-200 20 -300 50Z" fill="url(#hg-au2)"/>') + '</g></g>';
}
const gsSky = q => GSKY[q.k] || q.c.sky;
