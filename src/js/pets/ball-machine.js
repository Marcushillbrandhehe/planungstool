// --- Ballwurfmaschine (v54, 2026-12-24): steht hinter der Hundehütte und wirft Tennisbälle über die Wiese. Die Hunde rennen hinterher und bringen sie
// zum Trichter neben der Hütte, von dort saugt ein Rohr sie zurück in die Maschine. Ein Tipp auf die Maschine schaltet sie an und aus.
// Der Fuß (wuO) und der Trichter (wuT) rücken mit, wenn aus der Hütte eine Doppelhütte wird. WUR Drehpunkt des Rohrs, WUL seine Länge,
// WUA der Winkel nach oben: an und aus. Gehäuse und Rohrleitung liegen im festen Bild, was sich bewegt in einer eigenen Ebene (wuLay)
const WUC = ['#2f7fc4', '#1f5b93', '#74b8ee'], WUR = [-11, -27], WUL = 30, WUA = {an: 40, aus: -16};
const wuO = q => (q.o('dog2') ? [729, 352] : [742, 353]), wuT = q => (q.o('dog2') ? [680, 405.5] : [719, 406]);
// Tennisball, Mitte bei x, y
const wuBall = (x, y, r, w) => '<g transform="translate(' + gn(x) + ' ' + gn(y) + ') rotate(' + (w || 0) + ') scale(' + Math.round(r / 5 * 100) / 100 + ')">' + gC(0, 0, 5, '#d3e635') + gP('M-3.600 3.500A5 5 0 0 0 4.900 1A6 6 0 0 1-3.600 3.500Z', '#a9bf1f', gO(0.8)) + gL('M-3.900-3.100Q-.6-.4-1.600 4.700M4.600-1.900Q1.500-1.600 1.300-4.800', '#fbfdf0', 1) + gC(-1.500, -2.700, 1.100, '#f1fa9b', gO(0.9)) + '</g>';
// Rohrleitung vom Trichter zur Maschine: Weg der Mitte, für die Zeichnung und für den Ball, der hindurchläuft
function wuWeg(q) { const [x, y] = wuT(q), [a, b] = wuO(q); return [[x + 3, y - 6], [x + 3, b + 6], [x + 6, b - 8], [x + 16, b - 17], [a - 14, b - 21]]; }
const wuPfad = P => 'M' + P[0].map(gn).join(' ') + 'L' + P[1].map(gn).join(' ') + 'C' + gn(P[1][0]) + ' ' + gn(P[1][1] - 12) + ' ' + P[2].map(gn).join(' ') + ' ' + P[3].map(gn).join(' ') + 'L' + P[4].map(gn).join(' ');
// Gehäuse mit Beinen, Füße bei 0
function wuBau(q) {
  const [B, D, L] = WUC, W = q.win, g = '#39424f'; let s = '<g transform="translate(' + wuO(q).join(' ') + ')">' + gShadow(-3, -0.8, 31, 5, 1);
  s += gL('M-18-9L-20-1.600M-11-8L-13-.6M13-8L15-.6', g, 3.4) + gL('M-22-1.300h4M-15.400-.4h4.600M12.800-.4h4.600', '#222a35', 2.6);
  // linke Seite mit Lüftung, Front, Deckel
  s += gP('M-15-6.600V-37L-22.600-39.400V-9.400Z', D) + gL('M-20.600-30.400l3.600 1.100M-20.600-26.400l3.600 1.100M-20.600-22.400l3.600 1.100', shade(D, 0.6), 1.2) + gP('M-15-37H14.500Q18-37 18-33.500V-10Q18-6.600 14.500-6.600H-15Z', B) + gP('M-15-37H16.500Q12-39.400 9-39.400H-22.600Z', L);
  s += gP('M-15-14.500H18V-10Q18-6.600 14.500-6.600H-15Z', shade(B, 0.82)) + gR(-15, -16.4, 33, 2, '#ffc93c') + gL('M-14.200-36.200V-8', L, 1.2, gO(0.8)) + gL('M17-34V-10', D, 1.4, gO(0.6));
  // Pfote als Zeichen
  s += gE(4.600, -21.600, 3.400, 2.700, '#ffffff') + [[0.700, -24.800], [3, -27.100], [6.200, -27.100], [8.500, -24.800]].map(p => gE(p[0], p[1], 1.150, 1.500, '#ffffff')).join('');
  if (!W && q.o('grass')) s += gL('M-24 .4q-.6-3-2-4.400M-22.600 .4q0-3 .8-5M20 .6q-.4-3-1.600-4.600M21.400 .6q.2-3 1-5', shade(q.c.tuft, 0.94), 1.2);
  return s + '</g>';
}
// Trichter mit Sockel und Rohr. Das Rohr verschwindet hinter dem Dach der Hütte und kommt darüber wieder hervor
function wuTri(q) {
  const [B, D, L] = WUC, W = q.win, [x, y] = wuT(q), P = wuPfad(wuWeg(q)); let s = gL(P, '#5f7d99', 10.6) + gL(P, '#cfe6f7', 8.6) + gL(P, '#e9f5fd', 4.6, gO(0.8));
  const M = wuWeg(q); s += [[M[0][0], M[1][1] + 26], [M[1][0], M[1][1] + 2]].map(p => gR(p[0] - 6, p[1] - 1.300, 12, 2.6, B, ' rx="1.300"')).join('') + '<g transform="translate(' + x + ' ' + y + ')">' + gShadow(-1, 0, 14, 2.800, 1);
  s += gP('M-7.500 0V-7.500L-9.500-8.200V-.8Z', D) + gR(-7.500, -8, 16, 8, B, ' rx="1.400"') + gR(-7.500, -8, 16, 1.600, L, ' rx=".8"') + gP('M-1.600-2.400h2.600v1.400l3-2.400-3-2.400v1.400h-2.600z', '#ffffff', gO(0.9));
  // Trichter: hintere Wand, Öffnung, vordere Wand
  s += gP('M-12.500-20.600L-4-8H4.500L11.500-20.600Z', '#ffc93c') + gP('M-12.500-20.600L-4-8H-.5L-3.500-17.800Z', '#ffdf86') + gP('M11.500-20.600L4.500-8H2L6-18Z', '#e0a21e') + gE(-0.5, -20.6, 12, 3.600, '#ffe9ad') + gE(-0.5, -20.200, 9.800, 2.600, '#4a3a16');
  if (W) s += gP('M-12.500-21.400Q-8-25-.5-24.600T11.500-21.400Q6-22.600 0-22.800T-12.500-21.400Z', 'url(#hg-snow)');
  return s + '</g>';
}
// Rohr in seiner Achse gezeichnet, nach rechts; wuRohr dreht es um den Winkel w nach links oben
function wuRohrB(q) {
  const [B, D, L] = WUC;
  return gR(-9, -9.4, 19, 18.8, D, ' rx="4"') + gP('M6-7.200L25-8.600V8.600L6 7.200Z', '#e8eef5') + gP('M6 2.600L25 3.400V8.600L6 7.200Z', '#b7c3d1') + gP('M6-5.200L25-6.400V-4.200L6-3.200Z', '#ffffff') + gR(11, -7.900, 2.400, 15.800, B) + gR(22.600, -10.600, 6.600, 21.200, '#ffc93c', ' rx="2.600"') + gR(22.600, 3.400, 6.600, 7.200, '#dc9d1a', ' rx="2.400"') + gR(23, -9, 5.800, 2.200, '#ffe49a', ' rx="1.100"') + gE(29.200, 0, 3.200, 8.800, '#ffd766') + gE(29.700, 0, 2.500, 7.200, '#1c2836') +
    gC(0, 0, 8.600, B) + gC(0, 0, 8.600, 'none', ' stroke="' + L + '" stroke-width="1.400"') + gC(0, 0, 3.200, '#dfe7ef') + gL('M-1.700 0h3.400', '#6a7a8c', 1.200);
}
const wuRohr = (q, w) => '<g transform="translate(' + WUR.join(' ') + ') scale(-1 1)"><g class="wu-r" transform="rotate(' + -w + ')"><g class="wu-p" opacity="0">' + [[0, -5, 6], [5, 1, 7.4], [-1, 6, 5.6], [8, -5, 4.6]].map(c => gC(c[0], c[1], c[2], '#ffffff')).join('') + '</g><g class="wu-s">' + wuRohrB(q) + '</g></g></g>';
// Behälter aus durchsichtigem Kunststoff mit Bällen: [x, y, Drehung], von unten nach oben
const WUB = [[-6.800, -43.600, 20], [2.200, -43.200, 140], [11, -43.800, 250], [-10, -51, 80], [-1.400, -50.800, 200], [7.200, -51.200, 310], [14.600, -50.600, 40], [-6, -58.400, 160], [3, -58.600, 20], [11.600, -58.200, 100], [-1.800, -65.400, 240], [7, -65, 60]];
function wuKorb(q) {
  const [B, D, L] = WUC, W = q.win, ku = WUB.map((b, i) => '<g class="wu-b" data-i="' + i + '">' + wuBall(b[0], b[1], 4.700, b[2]) + '</g>');
  return gE(2, -39.200, 14, 3.200, D) + gP('M-17-62L-11.400-41Q2-35.600 15.400-41L21-62Q2-55 -17-62Z', '#bfe0f7', gO(0.55)) + gE(2, -62, 19, 4.800, '#9fc9e8', gO(0.55)) + gL('M-17-62A19 4.800 0 0 1 21-62', '#e7f4fd', 2) + '<g class="wu-k">' + ku.join('') + '</g>' + gP('M-17-62L-11.400-41Q2-35.600 15.400-41L21-62Q2-52.400-17-62Z', '#dff0fc', gO(0.34)) + gL('M-13.200-57.600L-9-43', '#ffffff', 2, gO(0.75)) + gL('M16.800-57.600L13-44', '#ffffff', 1.200, gO(0.5)) + gL('M-17-62A19 4.800 0 0 0 21-62', '#8cc3ec', 2.600) + gL('M-15-61A19 4.800 0 0 0 6-57.300', '#ffffff', 1, gO(0.85)) + gL('M-11.600-40.800Q2-35.400 15.600-40.800', B, 3) +
    (W ? gP('M-18.600-62.600Q-15-67-9-66.200Q-3-69.600 3-67.800Q10-70 15-66.600Q20-66.800 22.600-62.400Q18-63.400 14-61.200Q9-62.600 4-59.800Q-1-61.800-6-59.800Q-12-62.600-18.600-62.600Z', 'url(#hg-snow)') : '');
}
// Lampe an der Vorderseite: grün heißt an, rot heißt aus. wu-g leuchtet kurz vor einem Wurf auf
const wuLa = (c, d) => gC(12.800, -30.800, 6.400, c, gO(0.22)) + gC(12.800, -30.800, 3.200, c) + gC(12.800, -30.800, 3.200, 'none', ' stroke="' + d + '" stroke-width=".8"') + gC(11.800, -31.900, 1, '#ffffff', gO(0.8));
const wuLicht = an => gC(12.800, -30.800, 4.500, '#17395a') + '<g class="wu-an"' + (an ? '' : ' style="display:none"') + '>' + wuLa('#4be07c', '#1f9a4d') + '</g><g class="wu-aus"' + (an ? ' style="display:none"' : '') + '>' + wuLa('#e8574c', '#a5322a') + '</g>';
// Alles zusammen für Kachel, Vorschau und Stadt
const wuOben = (q, an) => '<g transform="translate(' + wuO(q).join(' ') + ')">' + wuKorb(q) + wuLicht(an) + wuRohr(q, an ? WUA.an : WUA.aus) + '</g>';
// Im eigenen Bild bewegt sich die Maschine in einer eigenen Ebene hinter den Hunden
const wuTop = q => q.own('wurf') && q.o('dog') && !q.who, wuAn = () => S.set.wurf !== false;
function wuLay(q) {
  if (!wuTop(q)) return '';
  const an = wuAn(), T = v => gsTint(v, q.k), zw = q.o('dog2');
  // Das Dach der Hütte verdeckt ein Stück vom Rohr, dort sieht man auch den Ball nicht: C Ecke hinten links, R First hinten, V Ecke vorn links
  const [C, R, V] = zw ? [[678.4, 372.8], [723, 339.2], [689.6, 377.5]] : [[719, 377.6], [748, 347.6], [730.6, 382.4]], dach = '<clipPath id="wu-da"><path d="M600 200H820V' + R[1] + 'H' + R[0] + 'L' + C.join(' ') + 'L' + V.join(' ') + 'V460H600Z"/></clipPath>';
  return '<div class="gs-wu' + (an ? ' an' : '') + (q.nw === 'wurf' ? ' gs-neu' : '') + '" aria-hidden="true"><div class="hu-p" style="--hx:0;--hy:0"><svg viewBox="650 270 120 145" style="--l:650;--o:270;--w:120;--h:145" focusable="false">' + dach + '<g clip-path="url(#wu-da)"><path class="wu-w" d="' + wuPfad(wuWeg(q)) + '" fill="none"/>' + ('<g class="wu-t" opacity="0">' + T(wuBall(0, 0, 3.700)) + '</g>').repeat(2) + '</g><g transform="translate(' + wuO(q).join(' ') + ')">' + T(wuKorb(q)) + wuLicht(an) + '<g class="wu-g" opacity="0">' + gC(12.800, -30.800, 9, '#b9ffcf', gO(0.5)) + gC(12.800, -30.800, 3.400, '#eafff0') + '</g>' + T(wuRohr(q, WUA.an)) + '</g></svg></div></div>';
}

// --- Tierklappe (v50, 2026-12-23): sitzt links neben der Haustür unter dem Fenster, an derselben Stelle und so groß wie innen (TIK in interior/pets.js), und ist da, sobald Wände und Tür stehen und ein Tier eingezogen
// ist. KL: x Mitte, o Oberkante, y Schwelle, w halbe Breite, v so weit vorn steht ein Tier davor
const KL = {get x() { return hsOf(S.plot).hf === 'mitte' && S.plot.st && S.plot.st.bl === 'gerade' || hsOf(S.plot).hf !== 'mitte' ? 361 : 330; }, o: 311, y: 341, w: 11.25, v: 346};
const klDa = q => !q.who && ['fund', 'walls', 'door'].every(id => q.own(id)) && (q.own('dog') || q.own('cat'));
const klLeb = q => klDa(q) && !q.arr && !gsCalm() && !fwMe();
function klBau(q) {
  const c = q.dcc, l = KL.x - KL.w, b = KL.w * 2, h = KL.y - KL.o, bo = (d, y) => 'M' + gn(l - d) + ' ' + y + 'V' + gn(KL.o + 6) + 'Q' + gn(l - d) + ' ' + gn(KL.o - d) + ' ' + gn(l + 6) + ' ' + gn(KL.o - d) + 'H' + gn(l + b - 6) + 'Q' + gn(l + b + d) + ' ' + gn(KL.o - d) + ' ' + gn(l + b + d) + ' ' + gn(KL.o + 6) + 'V' + y + 'Z', pf = (x, y, z) => gE(x, y + 1.6 * z, 3 * z, 2.4 * z, '#fffdf8', gO(0.85)) + [[-3.2, -1.2], [-1.2, -3], [1.2, -3], [3.2, -1.2]].map(p => gE(x + p[0] * z, y + p[1] * z, 1 * z, 1.3 * z, '#fffdf8', gO(0.85))).join('');
  return gP(bo(2.2, KL.y + 1), '#fffdf8', ' stroke="' + shade(q.wall, 0.62) + '" stroke-width="1"') + gP(bo(0, KL.y), '#241a16') + gP('M' + l + ' ' + KL.y + 'l3-4H' + (l + b - 3) + 'l3 4Z', '#4a382c') +
    '<g class="kl-t">' + gP(bo(-0.8, KL.y - 0.8), c) + gP(bo(-2.6, KL.y - 3), mix(c, '#ffffff', 0.14)) + gL('M' + gn(l + 4) + ' ' + (KL.o + 1.6) + 'H' + gn(l + b - 4), '#fff', 1, gO(0.35)) + pf(KL.x, KL.o + h * 0.52, 1.2) + gR(l + 1.4, KL.y - 3, b - 2.800, 2.2, shade(c, 0.66)) + '</g>' + gR(l - 3.4, KL.y - 0.4, b + 6.8, 2.8, '#c79a62', ' rx="1.1"') + gR(l - 3.4, KL.y + 1.5, b + 6.8, 1, '#94703f', ' rx=".6"');
}
const klLay = q => (klLeb(q) ? '<div class="gs-kl" aria-hidden="true"><div class="hu-p" style="--hx:0;--hy:0"><svg viewBox="' + [KL.x - 24, 298, 48, 50].join(' ') + '" style="--l:' + (KL.x - 24) + ';--o:298;--w:48;--h:50" focusable="false">' + gsTint(klBau(q), q.k) + '</svg></div></div>' : '');
// Die Klappe schwingt: Jeder Durchgang drückt sie auf, danach pendelt sie aus. Zeiten vom Ausflug der Hunde und von der Katze
function klBild(w, now) {
  const e = w && w.querySelector('.gs-kl .kl-t'); if (!e) return; let a = 0;
  for (const t of (spS && spS.p.kl ? spS.p.kl.map(t => t + spS.t) : []).concat(kaS ? kaS.kl : [])) { const d = now - t; if (d < 0 || d > 2.4) continue; const v = d < 0.16 ? 78 * Math.sin(Math.PI / 2 * d / 0.16) : d < 0.62 ? 78 : 78 * Math.exp(-3.6 * (d - 0.62)) * Math.cos(10 * (d - 0.62)); if (Math.abs(v) > Math.abs(a)) a = v; }
  spTr(e, a ? 'translate(0 ' + KL.o + ') scale(1 ' + Math.round(Math.cos(a * Math.PI / 180) * 1000) / 1000 + ') translate(0 ' + -KL.o + ')' : '');
}
// Ausschnitt der Öffnung für eine Ebene über das ganze Bild
const klClip = () => { const x = v => 'calc(50cqw + ' + (v - 400) + '*var(--u))', y = v => 'calc(100cqh - ' + (460 - v) + '*var(--u))', a = x(KL.x - KL.w), b = x(KL.x + KL.w), c = y(KL.o + 0.5), d = y(KL.y + 0.4); return 'polygon(' + [a + ' ' + c, b + ' ' + c, b + ' ' + d, a + ' ' + d].join() + ')'; };
// Durchgang: u von 0 (steht davor) bis 1 (drin). Höhe im Bild, Größe, Deckkraft, ab wann die Öffnung den Körper begrenzt
const klGang = u => ({y: KL.v + (KL.y - 1 - KL.v) * Math.min(1, u * 2.2), g: 1 - 0.24 * u, o: u < 0.6 ? 1 : Math.max(0, (1 - u) / 0.4), c: u > 0.2, d: 1 - 0.32 * Math.min(1, u * 2.6)}); // d: so weit duckt sich ein Hund
// Weiter hinten im Garten sind die Tiere kleiner
const klNah = y => (y >= 400 ? 1 : 1 - (400 - y) * 0.0041);

// --- Ausflug der Hunde ins Haus: derselbe Ablauf wie beim Spielen (spStand, spHund), nur mit anderen Abschnitten. wer ist 'a', 'b' oder 'ab'.
// a0 und b0 sind die Orte jetzt, b0 fehlt ohne zweiten Hund. T ist die Zeit im Haus
function klPlan(a0, b0, wer, T, ha0, hb0, dr) { // dr: sie sind schon drinnen und kommen nur noch heraus
  const kl = [], mk = (p0, h0, mit, warte) => {
    const L = []; let t = 0, x = p0[0], y = p0[1], r = 1;
    const ha = (d, p, q) => { if (d <= 0) return; if (q) r = q; L.push({t, d, x0: x, x1: x, y0: y, y1: y, p, r}); t += d; };
    const weg = (P, v) => { const pts = [[x, y]].concat(P), n = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0), e = pts[pts.length - 1]; if (n < 2) return; r = Math.sign(e[0] - x) || r; const d = n / v + 0.25; L.push({t, d, x0: x, x1: e[0], y0: y, y1: e[1], p: 'run', r, v, ta: 0.25, td: 0.25, pts, n}); t += d; x = e[0]; y = e[1]; };
    if (!mit) { weg([h0], 90); return {L, ende: e => ha(e - t, 'sit', 1)}; }
    if (!dr) {
    ha(warte, 'sit', 1); ha(0.45, 'st', x > KL.x ? -1 : 1);
    if (x > 446) weg([[446, 404], [428, 390], [408, 376]], 118);
    weg(x < KL.x ? [[372, 400], [377, 366], [373, 352], [KL.x + 2, KL.v]] : [[Math.min(x, 392), 364], [376, 352], [KL.x + 2, KL.v]], 104); kl.push(t + 0.42); }
    x = KL.x; y = KL.v; if (!dr) ha(1.15, 'rein', 1); ha(dr ? T + warte : T, 'weg', 1); kl.push(t + 0.02); ha(1.15, 'raus', 1);
    ha(0.35, 'st', 1); weg([[376, 352], [392, 364], [408, 376]], 100); weg([[428, 390], [446, 404], [h0[0] - 60, h0[1]], h0], 128); return {L, ende: e => ha(e - t, 'sit', 1)};
  };
  const A = mk(a0, ha0, wer !== 'b', 0.05), B = b0 && mk(b0, hb0, wer !== 'a', wer === 'ab' ? 1.7 : 0.05), z = l => (l.length ? l[l.length - 1].t + l[l.length - 1].d : 0), d = Math.max(z(A.L), B ? z(B.L) : 0) + 0.5; A.ende(d); if (B) B.ende(d);
  return {d, a: A.L, b: B ? B.L : null, w: [], f: [], ball: null, herz: null, haus: 1, wer, kl: kl.sort((p, q) => p - q)};
}
const KLA = [30000, 25000]; let klD = 0, klN = 0;
const klZeit = v => performance.now() + v + Math.random() * KLA[1];
const klGeht = q => !!q && !q.who && q.own('dog') && (!q.o('dog2') || q.own('dog2')) && huMode(q) === 'go' && klLeb(q);
// Passt der laufende Ablauf noch zum Bild?
const spPasst = q => (spS.p.wurf ? wuDa(q) && !!spS.p.b === !!q.own('dog2') : spS.p.haus ? klGeht(q) && !!spS.p.b === !!q.own('dog2') : spGeht(q));
function klStart(wer) {
  const w = document.querySelector('#gsstage .gsw:not(.gsold)'), a = w && w.querySelector('.gs-hu.go'), b = w && w.querySelector('.gs-hg.hgo'), q = huQ; if (!a || !klGeht(q) || (q.own('dog2') && !b) || (kaS && (kaS.m === 'rein' || kaS.m === 'raus' || (kaS.m === 'lauf' && kaS.w === 'k')))) return false;
  const v = b ? wer || ['b', 'a', 'ab'][klN++ % 3] : 'a'; spS = {t: performance.now() / 1000, p: klPlan(spWo(a), b ? spWo(b) : null, v, 6 + Math.random() * 6, huH(q), GGO.h)}; huSwap(); return true;
}

// --- Rückansichten: So verschwinden die Tiere in der Klappe. Füße bei 0
function goHeck(q) {
  const C = goC(q), sp = a => a + '<g transform="scale(-1 1)">' + a + '</g>';
  return goFell('hk', C, [[0, -56], [6, -55], [9.400, -50], [9, -43], [0, -40], [-9, -43], [-9.400, -50], [-6, -55]], {b: 3, f: 90, t: 2.8, g: 1.7, l: 4, w: 0.7}) + sp(goFell('ho', C, [[7, -53], [11, -51], [12.6, -45], [11.400, -40, 2], [8, -42], [7, -48]], {b: 1, f: 92, t: 1.2, g: 1.6, l: 4, w: 0.7})) +
    sp(goFell('hb', C, [[3, -23], [11, -24], [12.4, -15, 1.6], [10.600, -4], [11, 0], [3.4, 0], [3, -7]], {b: 2, f: 94, t: x => 2.2 + (x < 6 ? 1.2 : 0), g: 1.9, l: 5, w: 0.8}) + goPfo(C, 7.2, -1.6)) +
    goFell('hr', C, [[0, -47], [8, -46], [13, -38], [14, -27, 2.4], [11, -18, 4], [4, -15, 4], [0, -16, 4], [-4, -15, 4], [-11, -18, 2.4], [-14, -27], [-13, -38], [-8, -46]], {b: 2, f: (x, y) => 90 - x * 1.6, t: (x, y) => 2.3 + Math.max(0, y + 24) * 0.12 - Math.abs(x) * 0.03, g: 2, l: 6, w: 0.95}) +
    '<g transform="translate(0 -38)"><g class="hk-t">' + goFell('hs', C, [[-2.6, 0], [2.6, 0], [4.6, 8, 3], [5.4, 17, 4.4], [2, 24, 4.4], [-2, 24, 4], [-5.4, 17, 3], [-4.6, 8]], {b: 3, f: 90, t: x => 3.4 + (Math.abs(x) > 2 ? 0.8 : 0), g: 1.8, l: 6, w: 0.9}) + '</g></g>';
}
function huHeck(q) {
  const [B, D, Wt] = huC(q), b = x => gP('M' + (x - 3.6) + ' -16H' + (x + 3.6) + 'L' + (x + 3) + ' 0H' + (x - 3) + 'Z', B) + gE(x, -2, 4.2, 2.6, Wt);
  return gE(0, -45, 9.6, 8.4, B) + gP('M-7-52C-14-52-15-44-13-38C-12-35-9-37-8-41ZM7-52C14-52 15-44 13-38C12-35 9-37 8-41Z', D) + gP('M-9-12C-15-22-11-40 0-41C11-40 15-22 9-12Q0-7-9-12Z', B) + gP('M-10-26C-10-36-5-41 0-41C5-41 10-36 10-26Q0-20-10-26Z', D) + b(-6.4) + b(6.4) + gE(-6.4, -12, 5.4, 7, B) + gE(6.4, -12, 5.4, 7, B) + '<g transform="translate(0 -29)"><g class="hk-t">' + gL('M0 0Q3 8 1 13', D, 5.4) + gL('M1.2 12.200q0 2.200-.8 4', Wt, 5) + '</g></g>';
}

