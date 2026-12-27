// Der Hund (v32, 2026-12-23): Er hat eine Hütte am rechten Zaun, läuft zwischen ihr und dem Haus hin und her und schläft nachts darin.
// Ist ein Wildschwein da, bellt er es an, auch nachts. GHU ist die Hütte (Mitte vorn am Boden), h sein Platz daneben, t der vor der Haustür,
// a und b sind die Größe von der Seite und im Sitzen. HUZZ sind die drei z über dem schlafenden Hund.
const GHU = {x: 756, y: 409, h: [711, 407], t: [400, 398], a: 0.84, b: 0.9};
const HUZZ = [[724, 372, 14], [713, 360, 10.5], [704, 350, 8]];
function gsHut(q) {
  const W = q.win, w = '#d9a066', wd = '#a36b38', rf = q.roof, n = q.k === 'night'; let s = '<g transform="translate(' + GHU.x + ' ' + GHU.y + ')">' + gShadow(-2, -1.4, 43, 6.6, 1);
  // linke Seite, Front mit Giebel
  s += gP('M-18 0V-31L-30-34.4V-4Z', wd) + gL('M-18-8.4L-30-12M-18-16L-30-19.4M-18-23.6L-30-27', shade(wd, 0.74), 1) + gP('M-18 0V-31L5-54L28-31V0Z', w) + gL('M-17-7.6H27M-17-15.4H27M-17-23.2H27M-16-31H26M-8.6-38.8H18.6', shade(w, 0.8), 1) + gL('M-17.3 0V-31', '#f0c48e', 1.5);
  s += gP('M-18 0V-3.4H28V0Z', shade(wd, 0.86)) + gP('M-18 0V-3.4L-30-7V-4Z', shade(wd, 0.66));
  // Eingang mit Kissen, darüber ein Knochen als Schild
  s += gP('M-9.4 0V-16.6a14.4 14.4 0 0 1 28.8 0V0Z', '#fff6e9') + gP('M-7 0V-16.4a12 12 0 0 1 24 0V0Z', '#2e1c11') + gP('M-7 0V-16.4a12 12 0 0 1 24 0V-11Q6-22-7-9Z', '#1d110a') + gP('M-7 0V-3.6Q-1-7.2 5-6.6T17-3.6V0Z', '#c8464c') + gP('M-7-3.6Q-1-7.2 5-6.6T17-3.6Q11-3.2 5-4.4T-7-3.6Z', '#e27a78');
  s += '<g transform="translate(5 -37.4)">' + gL('M-5.4 0H5.4', '#fffaf0', 4) + gC(-6.6, -1.9, 2.5, '#fffaf0') + gC(-6.6, 1.9, 2.5, '#fffaf0') + gC(6.6, -1.9, 2.5, '#fffaf0') + gC(6.6, 1.9, 2.5, '#fffaf0') + '</g>';
  // Dach in der Farbe des Hauses
  s += gP('M-24.4-27.4L5-57.4L-8-61.4L-37-31.4Z', shade(rf, 0.72)) + gL('M-17-35l-12.6-3.9M-9.7-42.4l-12.7-3.9M-2.3-49.9l-12.8-3.9', shade(rf, 0.55), 1, gO(0.75)) + gP('M-25.4-26.6L5-58.2L35.4-26.6L31.4-23L5-50.4L-21.4-23Z', rf) + gL('M-25-27L5-58.2L35-27', mix(rf, '#ffffff', 0.34), 1.5);
  if (W) s += gP('M-38-31.8L-9-63Q-1-64.4 6-60.4C13-53 27-39 37-27.6Q32.6-23.6 28.6-28.4Q23.4-28 21.4-34Q15.8-34.6 14.2-40Q9.4-41.6 6-46.8Q2.6-41 -2.6-40.6Q-5.4-34.4-11-34.4Q-13.4-28.6-18.4-28.8Q-25-22.6-38-31.8Z', 'url(#hg-snow)') + gSnow(-31, -17, 0.4, 3, 3) + gSnow(18, 31, 1, 3.2, 6);
  else if (q.o('grass')) s += gL('M-32 .6q-.8-4-2.8-5.6M-30.6 .6q0-4 .8-6.4M30 1q-.4-4-2-5.8M31.4 1q.2-4 1-6.6M32.8 1q.8-3 2.6-4.6', shade(q.c.tuft, 0.94), 1.3);
  return s + '</g>';
}
// Fell und Halsband, nachts heller, damit er im Dunkeln zu sehen ist
const huC = q => (q.k === 'night' ? ['#d08a52', '#9a5c34'] : ['#a9683a', '#7a4526']).concat('#fff6e9');
// Von der Seite, Füße bei 0, Blick nach rechts. hu-l Beine, hu-k Kopf, hu-m Unterkiefer, hu-t Schwanz
function huSide(q) {
  const [B, D, Wt] = huC(q), W = q.win, F = shade(B, 0.74), Wf = shade(Wt, 0.84);
  const leg = (x, y, c, p, k) => '<g transform="translate(' + x + ' ' + y + ')"><g class="hu-l ' + k + '">' + gP('M-5.2-3C-5.4-9.4 5.2-9.4 5-3C5 2 3.4 5 2.9 ' + gn(-y - 5) + 'H-3.2C-3.4 5-5.2 2-5.2-3Z', c) + gP('M-3.3 ' + gn(-y - 6) + 'H2.9L3.1 ' + gn(-y - 3.4) + 'Q6.2 ' + gn(-y - 3) + ' 6 ' + gn(-y) + 'H-3.2Z', p) + '</g></g>';
  let s = leg(-9, -14, F, Wf, 'b') + leg(16, -14, F, Wf, 'c');
  s += '<g transform="translate(-19.4 -26)"><g class="hu-t">' + gL('M1 1Q-8.4-1.6-11-12.4', D, 5.4) + gL('M-10.9-11.6q-.8-2.6-.4-4.8', Wt, 5) + '</g></g>';
  // Rumpf mit dunklem Sattel und heller Brust
  s += gP('M-21.6-21C-23.4-30-16-33.4-8-32.6C0-32 6-32.6 12-35C20-37.6 25.6-31 24.6-23.4C23.4-15 17-11 9.6-11.4C2-11.8-4-14-10-12C-17-10-20.6-14-21.6-21Z', B) + gP('M-21.8-22.6C-23-30-16-33.4-8-32.6C-2-32.2 3-32.4 8-33.6C6-26-2-23-9-23.4C-14-23.6-19-20-21.8-22.6Z', D) + gP('M24.8-27C25.6-17.6 19-11 9.6-11.4C5-11.6 0-12.8-4-13.2C4-14.6 10-17 13-24C15-29 24-33.6 24.8-27Z', Wt);
  s += leg(-14, -14, B, Wt, 'a') + leg(11.4, -14, B, Wt, 'd');
  // Kopf: Hals, Unterkiefer mit Zunge, Schädel, Schnauze, Ohr
  let h = gP('M-9 5C-9-5-4-13 3-16L15-6C14 2 10 9 3 10Z', B) + gP('M15-7C15 1 11 8 5 9.6C5 3 8-4 11-9Z', Wt);
  h += (W ? gL('M-7.6 1.4Q1 7.4 12.6 1', '#2f78b8', 6.4) + gP('M-5 3l-7.6 8.6 5 3.6 7.4-9.6z', '#2f78b8') + gL('M-10.6 9.8l4.8 3.6', '#fff', 1.3, gO(0.85)) : gL('M-7.6 .8Q1 6.6 12.8 .2', '#c8323a', 3.8) + gC(5.6, 6.6, 2.5, '#f0c04c'));
  h += '<g transform="translate(14 -9.6)"><g class="hu-m">' + gP('M-2-1C1 5 8 6.4 13.4 2.6L13.8-.8L0-3Z', shade(Wt, 0.9)) + gP('M0-1.4C3 3 8 3.8 12 1.4L12.4-1Z', '#7c2f33') + gP('M2.6-.6C5 2.8 9 3.6 12.4 1.8C14 .8 13.4-1.2 11.6-1.4Z', '#ef7d86') + '</g></g>';
  h += gE(6, -16.4, 12.4, 11.2, B) + gP('M7-27.5C13-27.6 18-23 18.4-17.6C24-18.4 29.4-15.8 30-11.8C30.4-8.4 25-7.2 20-7.6C14-8 10-10.4 9.6-15.6C9.4-20 9-24 7-27.5Z', Wt) + gE(28.6, -14.4, 3, 2.5, '#2b1a12') + gC(29.2, -15.2, 0.8, '#8a7466') + gL('M27-9.6Q21-7.8 16-9.8', '#6b4426', 1.1);
  h += '<g class="gs-blink">' + gE(14.2, -18.6, 2, 2.5, '#2b1a12') + gC(14.9, -19.6, 0.75, '#fff') + '</g>' + gL('M11.8-23.2q2-1.4 4-.4', D, 1.3, gO(0.7));
  h += '<g transform="translate(0 -23.6)"><g class="hu-o">' + gP('M4-1.4C-5-4-11 2-11.4 11C-11.6 17.4-7 20.6-3.4 16.4C-.8 13.2 2.4 11 4.4 6.4C5.4 4 5.8 .6 4-1.4Z', D) + gP('M-9.6 9C-9.4 15-6.4 17-3.8 14.4C-1.6 12 .6 10 2 7C-2 10-6 11-9.6 9Z', shade(D, 0.82), gO(0.6)) + '</g></g>';
  return s + '<g transform="translate(16 -32)"><g class="hu-k">' + h + '</g></g>';
}
// Schläft in der Hütte: Kopf auf den Pfoten im Eingang
function huNap(q) {
  const [B, D, Wt] = huC(q);
  return '<g transform="translate(' + huE(q) + ' ' + GHU.y + ')">' + gE(-6.6, -1.6, 5.2, 2.8, Wt) + gE(7.4, -1.6, 5.2, 2.8, Wt) + gL('M-8.2-2.6v1.6M-5.4-2.6v1.6M6-2.6v1.6M8.8-2.6v1.6', '#d8c3a6', 0.8) + gE(0.3, -10.4, 11.2, 8.6, B) + gP('M-2.2-18.8Q.4-19.6 3-18.8C2.8-14 6-11.6 7.4-7.6C7-3.4 3.6-2.2 .4-2.2S-6.2-3.4-6.8-7.6C-5.2-11.6-2-14-2.2-18.8Z', Wt) +
    gP('M-7-17.6C-13.6-19-15.8-12-14.4-6.2C-13.6-3-10.2-3.6-9-7.4C-8.2-10.4-7.8-12.6-6.6-14.8Z', D) + gP('M7.6-17.6C14.2-19 16.4-12 15-6.2C14.2-3 10.8-3.6 9.6-7.4C8.8-10.4 8.4-12.6 7.2-14.8Z', D) + gL('M-6.6-10.6q1.9 1.5 3.8 0M3.4-10.6q1.9 1.5 3.8 0', '#3b2414', 1.3) + gP('M-2.5-8.6q2.8-1.3 5.6 0q-.5 2.5-2.8 2.8q-2.3-.3-2.8-2.8z', '#2b1a12') + gL('M.3-5.8v1.4', '#6b4426', 1) + '</g>';
}
// Sitzt und schaut her: das Bild, das es seit dem Ausbau gibt
function huSit(q) {
  const [B, D, Wt] = huC(q);
  let s = '<g class="gs-wag">' + gL('M12-7q13-1 13-16', D, 5.4) + gL('M24.9-20q.2-1.6.1-3', Wt, 5) + '</g>';
  s += gE(-10.4, -8.6, 8.2, 9, D) + gE(10.4, -8.6, 8.2, 9, D) + gP('M-11-4C-14.4-18-9.6-33 0-34C9.6-33 14.4-18 11-4Q0 .8-11-4Z', B) + gP('M-6.4-5C-8.6-16-6-29 0-31C6-29 8.6-16 6.4-5Q0-2-6.4-5Z', Wt);
  s += gR(-8, -15, 6.8, 14.6, Wt, ' rx="3.2"') + gR(1.2, -15, 6.8, 14.6, Wt, ' rx="3.2"') + gE(-4.8, -1.6, 4.6, 2.6, Wt) + gE(4.8, -1.6, 4.6, 2.6, Wt) + gL('M-6.2-2.4v1.6M-3.6-2.4v1.6M3.6-2.4v1.6M6.2-2.4v1.6M0-14V-4', '#d8c3a6', 0.9);
  // Halsband, Ohren, Kopf
  s += gL('M-8.4-32Q0-27.4 8.4-32', q.win ? '#2f78b8' : '#c8323a', q.win ? 6 : 3.4) + (q.win ? gP('M4-31l6.4 2.4-2 9.6-5-1.4z', '#2f78b8') + gL('M3.8-21.4l5 1.2', '#fff', 1.3, gO(0.85)) : gC(0, -27.6, 2.4, '#f0c04c'));
  s += gE(0, -44, 12.4, 11, B) + gP('M-2.6-55Q0-56 2.6-55C2.4-49 6-46 7.6-40.6C7-35 3-33.4 0-33.4S-7-35-7.6-40.6C-6-46-2.4-49-2.6-55Z', Wt) + gE(0, -39.4, 8, 5.8, Wt);
  s += gP('M-8.6-53C-17-55-19.6-46-18-37.4C-17-33.6-12.6-34.4-11-39.4C-10-43-9.4-46-8-49Z', D) + gP('M8.6-53C17-55 19.6-46 18-37.4C17-33.6 12.6-34.4 11-39.4C10-43 9.4-46 8-49Z', D);
  s += '<g class="gs-blink">' + gE(-5.4, -46, 1.9, 2.4, '#2b1a12') + gE(5.4, -46, 1.9, 2.4, '#2b1a12') + gC(-4.8, -46.9, 0.7, '#fff') + gC(6, -46.9, 0.7, '#fff') + '</g>' + gP('M-3.2-43.4q3.2-1.6 6.4 0q-.6 3-3.2 3.4q-2.6-.4-3.2-3.4z', '#2b1a12') + gL('M0-40.4v1.8M-4.2-38q2.2 2 4.2 0q2 2 4.2 0', '#6b4426', 1.1) + gP('M-1.8-37.2h3.8v3.4q-1.9 2.2-3.8 0z', '#ef7d86');
  return s;
}
// Ganzes Bild für Kachel und Nachbarn: Hütte und Hund daneben, nachts schläft er darin
function huAll(q) {
  if (q.k === 'night') return (q.o('dog2') ? gsHut2(q) : gsHut(q)) + huNap(q);
  return (q.o('dog2') ? gsHut2(q) : gsHut(q)) + '<g transform="translate(' + huH(q).join(' ') + ') scale(' + GHU.b + ')">' + gShadow(-1, -1, 28, 5, 1) + huSit(q) + '</g>';
}
// Was er gerade tut: '' nicht da, 'nap' schläft in der Hütte, 'sit' sitzt davor (Vorschau und Aufstellen), 'go' läuft, 'wau' bellt.
// Nach dem Zuschütten bellt er, bis das Wildschwein aus dem Bild ist (BOGO)
const BOGO = 2600;
function huMode(q) {
  if (!q.o('dog')) return '';
  const me = q.own('dog') && !q.who && !q.arr;
  return me && (gsBz(q).length || (q.bout && performance.now() - q.bout.t < BOGO)) ? 'wau' : q.k === 'night' ? 'nap' : me ? 'go' : 'sit';
}
// Im eigenen Bild hat er eine eigene Ebene hinter Laterne, Zaun, Wildschwein und allen Stücken, die vor seinem Weg stehen
const huTop = q => q.o('dog') && !q.who;
// Eine Runde: Pause an der Hütte, Weg zum Haus, Pause vor der Tür, Weg zurück. HUP ist der Anteil einer Pause: ohne Wildschwein sitzt er
// je 8 Sekunden und läuft 4, beim Bellen sind es 2,5 und 3. Dieselben Anteile stehen im Stil bei hugos und hugo. HUX ist die Stelle, ab der er zur Tür
// abbiegt. Beim Neuzeichnen läuft er dort weiter, wo er war. Steht das Wildschwein vor der Hütte, bleibt er links vom Loch.
const HUT = {go: 24, wau: 11}, HUP = {go: 1 / 3, wau: 0.23}, HUX = 476;
let huQ = null;
// [Ebene mit dem Hund, Ebene mit den Sprechblasen], die Blasen liegen über Rosenbogen und Laterne
function huLay(q, keep) {
  const m = huMode(q); huQ = q; if (!m) { ui.hu = null; ui.hg = null; return ['', '']; }
  if (spS && !spPasst(q)) { spS = null; ui.hu = null; ui.hg = null; }
  if (spS) { ui.hu = null; return spLay(q); }
  const hg = goLay(q, m, keep), ob = !gsCalm() ? '<div class="gs-hw" aria-hidden="true"></div>' : '';
  const T = v => gsTint(v, q.k), cls = '<div class="gs-hu ' + m + (q.own('dog') ? (q.nw === 'dog' ? ' gs-neu' : '') : ' gs-ghost') + '" aria-hidden="true" style="';
  const box = (x, y, w, h, v) => '<svg viewBox="' + [x, y, w, h].join(' ') + '" style="--l:' + x + ';--o:' + y + ';--w:' + w + ';--h:' + h + '" focusable="false">' + v + '</svg>';
  if (m === 'nap') { ui.hu = null; return [cls + '--hx:' + (huE(q) - 5) + ';--hy:' + GHU.y + '"><div class="hu-p">' + box(-60, -76, 90, 80, '<g transform="translate(' + (5 - huE(q)) + ' ' + -GHU.y + ')">' + T(huNap(q)) + GLIT.dog(q) + '</g>') + '</div></div>' + hg, '']; }
  // Vor der Tür rückt er beim Bellen ein Stück zurück, damit sein Kopf nicht hinter den Rosen verschwindet
  const z = m === 'wau' ? gsBz(q)[0] || q.bout.p : '', to = x => (z && BZ[z].b[0] > x ? 1 : -1), hx = z === 'd' ? 592 : huH(q)[0], hy = huH(q)[1], fh = to(hx), ft = to(GHU.t[0]), tx = GHU.t[0] - (z ? ft * 12 : 0), ty = GHU.t[1], D = HUT[m] || 24, p = HUP[m] || 0.23, now = performance.now() / 1000, o = ui.hu;
  let f = m === 'go' ? 0.17 : 0;
  if (o && (gsOld || keep)) { f = ((now - o.t) / o.d) % 1; f = o.hx !== hx ? huFrac(huPos(f, o.hx, o.tx, o.p), hx, tx, p) : huUm(f, o.p, p); }
  ui.hu = HUT[m] ? {t: now - f * D, d: D, p, hx, tx, w: m === 'wau'} : null;
  const side = c => '<g class="' + c + '"><g transform="scale(' + GHU.a + ')"><g class="hu-j">' + T(huSide(q)) + '</g></g></g>';
  const wuff = (c, x, y, d) => '<b class="hu-w ' + c + (d < 0 ? ' l' : '') + '" style="left:calc(50cqw + ' + (x + d * 34 - 400) + '*var(--u));top:calc(100cqh - ' + (517 - y) + '*var(--u))">Wuff!</b>';
  const T0 = '--T:' + D + 's;--dg:' + (-f * D).toFixed(2) + 's;';
  return [cls + T0 + '--hx:' + hx + ';--hy:' + hy + ';--tx:' + tx + ';--ty:' + ty + ';--fh:' + fh + ';--ft:' + ft + '"><div class="hu-p">' + box(-46, -62, 92, 68, T(gShadow(0, -0.6, 25, 4.4, 1)) +
    (m === 'sit' ? '' : side('hu-r')) + (m === 'wau' ? side('hu-b') : '<g class="hu-s"><g transform="scale(' + GHU.b + ')">' + T(huSit(q)) + '</g></g>')) + '</div></div>' + hg, m === 'wau' ? '<div class="gs-hw" aria-hidden="true" style="' + T0 + '">' + wuff('h', hx, hy, fh) + wuff('t', tx, ty, ft) + '</div>' : ob];
}
// Ort auf der Runde, und der Anteil der Runde, bei dem er von dort aus zur Hütte läuft
const huPos = (f, hx, tx, p) => hx - (f < p ? 0 : f < 0.5 ? (f - p) / (0.5 - p) : f < 0.5 + p ? 1 : (1 - f) / (0.5 - p)) * (hx - tx);
const huFrac = (x, hx, tx, p) => (x >= hx - 1 ? 0 : 0.5 + p + (0.5 - p) * Math.max(0, x - tx) / (hx - tx));
// Dieselbe Stelle der Runde, wenn die Pausen einen anderen Anteil haben
const huUm = (f, a, b) => { const h = f < 0.5 ? 0 : 0.5, g = f - h; return h + (g < a ? g / a * b : b + (g - a) / (0.5 - a) * (0.5 - b)); };
// Ist das Wildschwein weg, hört er auf zu bellen, ohne dass das ganze Bild neu entsteht
function huSwap() {
  const w = view === 'haus' && huQ && document.querySelector('#gsstage .gsw:not(.gsold)'), el = w && w.querySelector('.gs-hu:not(.gs-ghost)'), b = w && w.querySelector('.gs-hw'); if (!el) return;
  const g = w.querySelector('.gs-hg'); if (g) g.remove(); huQ.bz = null; const l = huLay(huQ, true); el.outerHTML = l[0]; if (b) b.outerHTML = l[1]; tonPlan();
}
// --- Doppelhütte (v46, 2026-12-23): Zieht der zweite Hund ein, wird aus der Hütte ein Doppelhaus mit zwei Eingängen unter einem Dach.
// Links wohnt der erste Hund, rechts der Golden Retriever. x, y ist die Mitte vorn am Boden, e der Abstand der Eingänge von der Mitte
const HU2 = {x: 736, y: 409, e: 19, h: [652, 407]};
// Platz des ersten Hundes und die Mitte seines Eingangs, mit und ohne zweiten Hund
const huH = q => (q.o('dog2') ? HU2.h : q.o('wurf') ? [687, 407] : GHU.h), huE = q => (q.o('dog2') ? HU2.x - HU2.e : GHU.x + 5);
function gsHut2(q) {
  const W = q.win, a = '#d08f58', b = '#e8c48c', wd = '#94582f', rf = q.roof, we = '#fff6e9'; let s = '<g transform="translate(' + HU2.x + ' ' + HU2.y + ')">' + gShadow(-4, -1.4, 58, 6.8, 1);
  // linke Seite, dann die Front: jede Hälfte in ihrem eigenen Holz
  s += gP('M-38 0V-33L-50-36.4V-4Z', wd) + gL('M-38-8.4L-50-12M-38-16L-50-19.4M-38-23.6L-50-27M-38-31L-50-34.4', shade(wd, 0.74), 1) + gP('M-38 0V-33L0-61.5V0Z', a) + gP('M0 0V-61.5L38-33V0Z', b);
  s += gL('M-37-7.6H0M-37-15.4H0M-37-23.2H0M-37-31H0M-30-38.800H0M-20-46.400H0M-9.600-54H0', shade(a, 0.8), 1) + gL('M0-7.600H37M0-15.400H37M0-23.200H37M0-31H37M0-38.800H30M0-46.400H20M0-54H9.600', shade(b, 0.82), 1);
  s += gP('M-38 0V-3.400H0V0Z', shade(a, 0.84)) + gP('M0 0V-3.400H38V0Z', shade(b, 0.84)) + gP('M-38 0V-3.400L-50-7V-4Z', shade(wd, 0.66)) + gR(-1.7, -60, 3.4, 60, we) + gL('M1.900 0V-59', '#b9925f', 0.7) + gL('M-37.300 0V-33', '#ecb27c', 1.4) + gL('M37.300 0V-33', shade(b, 0.78), 1.2);
  // zwei Eingänge, das Kissen in der Farbe des Halsbands, darüber je ein Knochen
  const tor = (x, k, h) => '<g transform="translate(' + x + ' 0)">' + gP('M-14.400 0V-16.400a14.400 14.400 0 0 1 28.800 0V0Z', we) + gP('M-12 0V-16.400a12 12 0 0 1 24 0V0Z', '#2e1c11') + gP('M-12 0V-16.400a12 12 0 0 1 24 0V-11Q1-22-12-9Z', '#1d110a') + gP('M-12 0V-3.600Q-6-7.200 0-6.600T12-3.600V0Z', k) + gP('M-12-3.600Q-6-7.200 0-6.600T12-3.600Q6-3.200 0-4.400T-12-3.600Z', h) +
    '<g transform="translate(0 -36.400) scale(.84)">' + gL('M-5.400 0H5.400', '#fffaf0', 4) + gC(-6.6, -1.9, 2.5, '#fffaf0') + gC(-6.6, 1.9, 2.5, '#fffaf0') + gC(6.6, -1.9, 2.5, '#fffaf0') + gC(6.6, 1.9, 2.5, '#fffaf0') + '</g></g>';
  s += tor(-HU2.e, '#c8464c', '#e27a78') + tor(HU2.e, '#2b9169', '#5fbd97');
  // Herzfenster im Giebel, ein Dach über beiden Hälften in der Farbe des Hauses
  s += gC(0, -48.6, 5.4, we) + gP('M0-44.800C-3.600-47-4.400-49-3.500-50.700C-2.600-52.100-.7-51.900 0-50.300C.7-51.900 2.600-52.100 3.500-50.700C4.400-49 3.600-47 0-44.800Z', '#b5442f');
  s += gP('M-45-32.200L0-65.800L-13-69.800L-57.600-36.200Z', shade(rf, 0.72)) + gL('M-33.800-40.600l-12.700-3.900M-22.500-49l-12.800-3.900M-11.200-57.400l-12.900-3.900', shade(rf, 0.55), 1, gO(0.75)) + gP('M-46.400-31.500L0-66.300L46.400-31.500L42.400-27.600L0-59.400L-42.400-27.600Z', rf) + gL('M-46-31.800L0-66.300L46-31.800', mix(rf, '#ffffff', 0.34), 1.5);
  if (W) s += gP('M-59-36.800L-14-71.600Q-5-73 1-68.800C10-61.500 30-46.500 48.600-32.600Q44-28.400 40-33.400Q34.600-33 32.400-38.800Q26.400-39.400 24.600-45Q19-46 16.200-51.400Q8-52.400 1-59.400Q-2.600-54.600-9.600-52.800Q-12.600-46.800-19-46.200Q-21.600-40.400-28.400-39.600Q-31.400-33.200-38-33.400Q-46-27.400-59-36.800Z', 'url(#hg-snow)') + gSnow(-50, -36, 0.4, 3, 3) + gSnow(26, 41, 1, 3.2, 6);
  else if (q.o('grass')) s += gL('M-52 .6q-.8-4-2.8-5.600M-50.600 .6q0-4 .8-6.400M40 1q-.4-4-2-5.800M41.400 1q.2-4 1-6.600M42.800 1q.8-3 2.600-4.600', shade(q.c.tuft, 0.94), 1.3);
  return s + '</g>';
}

