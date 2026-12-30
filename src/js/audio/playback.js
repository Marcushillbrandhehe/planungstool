// --- Abspielen (v55): S.set.ton = {a an, m Musik 0 bis 100, g Geräusche 0 bis 100}. Aus, bis man den Lautsprecher im Bild antippt. Zu hören ist nur
// etwas auf der Seite Grundstück (Grundstück, Zimmer, Stadt), nie auf den anderen Seiten und nie im Hintergrund. kgTakt schaut viermal in der Sekunde
// nach, was im Bild gerade los ist, und plant die nächsten Töne ein kleines Stück voraus
const TONA = LI('<path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6a1.4 1.4 0 0 1-1 .4H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="M16 9a5 5 0 0 1 0 6M19.4 18.4a9 9 0 0 0 0-12.8"/>'), TONZ = LI('<path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6a1.4 1.4 0 0 1-1 .4H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="m22 9-6 6M16 9l6 6"/>');
const KGMU = LI('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'), KGGE = LI('<path d="M16 7h.01M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.300-2.300L2 20M20 7l2 .5-2 .5M10 18v3M14 17.750V21"/>');
const KGD = {a: false, m: 40, g: 65}, kgT = () => (S && S.set.ton) || KGD, kgAn = w => { const t = kgT(); return !!t.a && (!w || t[w] > 0); };
// Beim Laden säubern. Wer bis v54 das Bellen mit Ton anhatte (set.bell), behält Geräusche, die Musik bleibt dann aus
function normTon(s) {
  const t = s.ton, z = (v, d) => (typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : d); if (s.bell === true && !t) s.ton = {a: true, m: 0, g: KGD.g}; delete s.bell;
  if (t !== undefined) { if (t && typeof t === 'object' && !Array.isArray(t)) s.ton = {a: t.a === true, m: z(t.m, KGD.m), g: z(t.g, KGD.g)}; else delete s.ton; }
}
let auC = null, kgN = null, kgW = null, kgWh = null, kgWk = 0, kgIv = 0, kgSt = 0;
function tonInit() {
  if (auC) { if (auC.state === 'suspended') auC.resume().catch(() => {}); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  try { auC = new A(); } catch (e) { auC = null; }
}
// --- Leitungen: Musik und Geräusche mit eigener Lautstärke, eigenem Tiefpass (im Haus klingt alles von draußen dumpf), dazu gemeinsamer Hall
function kgNetz(ac) {
  const G = (v, z) => { const g = ac.createGain(); g.gain.value = v; if (z) g.connect(z); return g; }, F = z => { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 18000; f.Q.value = 0.4; f.connect(z); return f; };
  const k = ac.createDynamicsCompressor(); k.threshold.value = -12; k.ratio.value = 5; k.knee.value = 10; k.attack.value = 0.004; k.release.value = 0.22; k.connect(ac.destination); const aus = G(1, k), du = G(1, aus), mf = F(du), gf = F(aus), N = {ac, k, aus, du, mf, gf, m: G(0, mf), g: G(0, gf)};
  const R = ac.sampleRate, n = Math.floor(R * 1.9), b = ac.createBuffer(2, n, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / R; y += ((Math.random() * 2 - 1) - y) * (0.55 * Math.exp(-t * 2) + 0.06); d[i] = t < 0.012 ? 0 : y * Math.exp(-t * 3.4); } }
  const h = ac.createConvolver(); h.buffer = b; N.mh = G(0.3, h); N.mh.gain.value = 0.3; h.connect(mf); N.m.connect(N.mh); // der Hall der Musik geht durch denselben Tiefpass
  const h2 = ac.createConvolver(); h2.buffer = b; N.gh = G(1, h2); h2.connect(gf); return N;
}
// --- Töne holen. KGR: Rechenrate, wo weniger reicht. KGV: so viele Fassungen gibt es von einem Laut, damit er nicht jedes Mal gleich klingt
const KGR = {wind: 16000, laub: 32000, stimmen: 16000, rotor: 16000, grillen: 24000, streicher: 16000, bass: 22050, knall: 22050, brenner: 16000, zug: 22050, eule: 16000, grunz: 16000, taube: 16000, wasser: 24000}, KGV = {amsel: 4, meise: 3, spatz: 4, rotkehl: 4, kuckuck: 2, kraehe: 3, eule: 2, frosch: 3, ente: 3, taube: 2, biene: 2, miau: 2, wuff: 3, wau: 2, grunz: 3, plopp: 2, platsch: 3, knall: 3, knister: 2, rakete: 3}, KGSCH = {floete: 2, klari: 2, vibra: 2};
const kgB = new Map(), kgQ = []; let kgNr = 0;
function kgFertig(id, L, R) { const n = L[0].length, b = auC.createBuffer(L.length, n, R); L.forEach((o, i) => b.copyToChannel(o, i)); kgB.set(id, b); }
function kgRechne() { // einer nach dem anderen: im Worker, sonst hier in kleinen Schritten
  if (kgWk || !kgQ.length || !auC) return; const j = kgQ.shift(); kgWk = j;
  if (kgW === null) {
    try { const u = URL.createObjectURL(new Blob(['const w = (' + kgWerk + ')(); onmessage = e => { const j = e.data, L = w(j.n, j.R, j.s, j.f); postMessage({id: j.id, R: j.R, L}, L.map(o => o.buffer)); };'], {type: 'text/javascript'})); kgW = new Worker(u); kgW.onmessage = e => { const d = e.data; kgWk = 0; kgFertig(d.id, d.L, d.R); kgRechne(); }; kgW.onerror = () => { const o = kgWk; kgW = false; kgWk = 0; if (o) kgQ.unshift(o); kgRechne(); }; } catch (e) { kgW = false; }
  }
  if (kgW) { kgW.postMessage(j); return; }
  setTimeout(() => { kgWk = 0; kgWh = kgWh || kgWerk(); kgFertig(j.id, kgWh(j.n, j.R, j.s, j.f), j.R); setTimeout(kgRechne, 30); }, 0);
}
// Aufgenommenes Bellen auspacken: µ-Gesetz, 8 Bit
function kgHund(id, s) { const b = atob(s), o = new Float32Array(b.length); for (let i = 0; i < o.length; i++) { const v = (b.charCodeAt(i) - 128) / 127; o[i] = Math.sign(v) * (Math.pow(256, Math.abs(v)) - 1) / 255; } kgFertig(id, [o], 22050); }
function kgHol(n, v, f) { const id = n + ':' + (v || 0) + (f ? ':' + f : ''), b = kgB.get(id); if (b) return b; if (KGHU[n]) { kgHund(id, KGHU[n][f][v]); return kgB.get(id); } if (b === undefined) { kgB.set(id, null); kgQ.push({id, n, R: KGR[n] || 32000, s: ++kgNr * 977 + 13, f}); kgRechne(); } return null; }
// Ton m eines Instruments: gerechnet wird nur jeder dritte, dazwischen läuft er etwas schneller oder langsamer
const kgHoehe = (i, m) => { const s = KGSCH[i] || 3; return m ? Math.round(m / s) * s : 0; }, kgInst = (i, m) => { const h = kgHoehe(i, m); return [kgHol(i, h, h ? 440 * Math.pow(2, (h - 69) / 12) : 0), h ? Math.pow(2, (m - h) / 12) : 1]; };
const KGHALT = {floete: [0.02, 0.09], klari: [0.02, 0.09], streicher: [0.45, 0.7], klavier: [0, 0.22], bass: [0, 0.1], vibra: [0, 0.5]};
function kgNote(N, ziel, t0, e) { // e: [Zeit, Instrument, Ton, Stärke, Links-Rechts, Länge]
  const [b, r] = kgInst(e[1], e[2]); if (!b) return false; const ac = N.ac, t = Math.max(ac.currentTime + 0.005, t0 + e[0]), q = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner(), H = KGHALT[e[1]]; q.buffer = b; q.playbackRate.value = r; p.pan.value = Math.max(-0.8, Math.min(0.8, e[4])); q.connect(g); g.connect(p); p.connect(ziel);
  g.gain.setValueAtTime(H && H[0] ? 0 : e[3], t); if (H && H[0]) g.gain.linearRampToValueAtTime(e[3], t + H[0]); let bis = b.duration / r; if (H && e[5]) { const d = Math.max(H[0] + 0.02, e[5]); if (d < bis) { g.gain.setValueAtTime(e[3], t + d); g.gain.linearRampToValueAtTime(0, t + d + H[1]); bis = Math.min(bis, d + H[1] + 0.02); } } q.start(t); q.stop(t + bis); return true;
}
// Ein Geräusch: v Stärke, o {p Links-Rechts, h Hall, r Tempo, f Zahl für den Laut, t Zeit im Kontext}
const kgFass = (n, f) => { const N = KGV[n] || 1, i = Math.floor(Math.random() * N), L = [...Array(N)].map((_, k) => kgHol(n, (i + k) % N, f)); return L.find(Boolean) || null; }; // eine zufällige Fassung, solange noch gerechnet wird, eine fertige
function kgLaut(n, v, o) {
  if (!kgN || !kgAn('g')) return false; o = o || {}; const b = kgFass(n, o.f); if (!b) return false; const ac = auC, t = Math.max(ac.currentTime, o.t || 0), q = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner(); q.buffer = b; q.playbackRate.value = o.r || 0.97 + Math.random() * 0.06; g.gain.value = v; p.pan.value = Math.max(-0.9, Math.min(0.9, o.p || 0)); q.connect(g); g.connect(p); p.connect(kgN.g);
  if (o.h) { const h = ac.createGain(); h.gain.value = o.h; p.connect(h); h.connect(kgN.gh); } q.start(t); return true;
}
// --- Was ist gerade zu sehen? gs Grundstück, in Zimmer, st Stadt, nb die Seiten daneben (nur Musik)
const kgOrt = () => (view !== 'haus' || document.hidden ? '' : stNow() ? 'st' : inNow() ? 'in' : ui.hv === 'nb' || ui.hv === 'vz' ? 'nb' : 'gs');
const kgStk = (o, k) => (k === 'night' || k === 'dusk' ? 'nacht' : o === 'st' ? 'stadt' : 'garten');
// Dauergeräusche, Stärke je Ort. Rechnet nur, was wirklich da ist: ohne Brunnen kein Plätschern, ohne Markt keine Stimmen. Straßenverkehr ist mit Absicht nicht zu hören (Wunsch vom 24.12.2026)
const kgHat = (...l) => l.reduce((s, id) => s + S.st.p.filter(e => e[0] === id).length, 0), kgHe = () => Object.values(heL).filter(o => o.ph !== 'ruhe' && o.ph !== 'ruf' && !(o.ph === 'aus' && o.t > 0.9)), kgSx = (x, y) => { const V = stVw(); if (!V) return 0; const p = V.p, X = V.W / 2 + (STO[0] + stX(x, y) - STV[0] / 2) * V.u - p.scrollLeft; return Math.max(-0.8, Math.min(0.8, (X / Math.max(1, p.clientWidth) - 0.5) * 1.5)); };
function kgBett(o, k, se) {
  const nacht = k === 'night' || k === 'dusk', gr = se === 'summer' ? 1 : se === 'spring' ? 0.35 : 0, w = {spring: 0.1, summer: 0.07, autumn: 0.17, winter: 0.2}[se], l = {spring: 0.05, summer: 0.07, autumn: 0.13, winter: 0}[se];
  if (o === 'gs' || o === 'in') return {wind: w, laub: owns('tree') || owns('hedge') ? l : l * 0.4, grillen: nacht ? 0.16 * gr : 0, wasser: owns('fount') ? 0.09 : 0};
  if (o === 'st') { const m = kgHat('markt') * 1.2 + kgHat('cafe', 'baeck', 'kiosk', 'bahn', 'film', 'laden') * 0.5 + kgHat('schule', 'uni', 'spiel', 'rat', 'eis', 'schach') * 0.35; return {wind: w * 0.5, laub: Math.min(1, kgHat('park', 'wald', 'garten') / 3) * l * 0.7, stimmen: nacht ? 0 : Math.min(0.085, m * 0.02), wasser: kgHat('brunnen') ? 0.06 : kgHat('see', 'teich') || stCnt('k') > 2 ? 0.03 : 0, grillen: nacht && kgHat('park', 'wald', 'garten', 'teich', 'see') ? 0.09 * gr : 0, rotor: kgHe().length ? 0.17 : 0}; }
  return {};
}
// Einzelne Laute: [Kennung, Laut, im Schnitt alle s Sekunden, Stärke, Einstellungen]
function kgLaute(o, k, se) {
  const nacht = k === 'night', dam = k === 'dusk' || k === 'eve', tag = !nacht && k !== 'dusk', L = [], ad = (n, s, v, x) => L.push([n, n, s, v, x || {}]), wa = !!(huQ && holes(S.plot).length), fr = se === 'spring', so = se === 'summer', he = se === 'autumn', wi = se === 'winter';
  if (o === 'gs' || o === 'in') {
    const vh = owns('bird') ? 0.6 : 1;
    if (!nacht) { if (fr || so) { ad('amsel', (dam ? 9 : 16) * vh, 0.13, {h: 0.35}); if (tag) { ad('meise', 21 * vh, 0.075, {h: 0.25}); ad('spatz', 12 * vh, 0.075, {h: 0.15}); } } if (fr && tag) ad('kuckuck', 75, 0.05, {h: 0.6}); if (he) { ad('rotkehl', 24 * vh, 0.07, {h: 0.3}); ad('kraehe', 38, 0.06, {h: 0.5}); if (tag) ad('spatz', 24 * vh, 0.06, {h: 0.15}); } if (wi) { ad('rotkehl', 34 * vh, 0.06, {h: 0.35}); ad('kraehe', 55, 0.05, {h: 0.5}); if (tag) ad('meise', 45 * vh, 0.05, {h: 0.3}); } }
    if (nacht || k === 'dusk') ad('eule', owns('owl') ? 24 : 70, owns('owl') ? 0.13 : 0.06, {h: 0.6, p: owns('owl') ? -0.6 : 0.4});
    if (owns('pond') && !wi) { if (nacht || dam) ad('frosch', 11, 0.075, {h: 0.2, p: -0.5}); ad('platsch', 40, 0.05, {p: -0.5}); } if (owns('ducks') && !nacht) ad('ente', 21, 0.1, {p: -0.45, h: 0.12});
    if (tag && (fr || so) && (owns('flowers') || owns('veg') || owns('boxes'))) ad('biene', 26, 0.05); if (owns('cat') && !nacht) ad('miau', 80, 0.09, {p: -0.35, h: 0.1}); if (owns('mill')) ad('knarr', 19, 0.045, {p: -0.7, h: 0.15}); if (owns('balloon') && tag) ad('brenner', 48, 0.05, {p: 0.4, h: 0.3});
    if (wa && k !== 'night') ad('grunz', 7, 0.2, {p: 0.1});
  } else if (o === 'st') {
    const gr = kgHat('park', 'wald', 'garten');
    if (tag) { if (gr && !wi) ad('amsel', 34 / Math.min(3, gr), 0.06, {h: 0.4}); if (gr) ad('spatz', 26, 0.045, {h: 0.2}); ad('taube', 38, 0.06, {h: 0.3}); if (kgHat('schule', 'dorfs')) ad('schulgong', 150, 0.05, {h: 0.4}); if (kgHat('sport')) { ad('kick', 9, 0.09, {h: 0.2}); ad('pfiff', 46, 0.045, {h: 0.35}); } if (kgHat('spiel')) ad('knarr', 15, 0.03, {h: 0.15}); }
    if (kgHat('teich', 'see') && !nacht) ad('ente', 24, 0.06, {h: 0.2}); if (kgHat('bahn')) ad('zug', nacht ? 120 : 65, 0.1, {h: 0.3}); if (nacht && gr) ad('eule', 60, 0.05, {h: 0.6});
  }
  return L;
}
const kgBe = {}, kgNx = {}; let kgBz = 0, kgSpS = null, kgSpT = 0, kgKa = 0, kgAng = new WeakMap(), kgO = '', kgM = null, kgPos = {}, kgPa = 0, kgZu = 0;
const kgSoll = (p, v, z) => { p.cancelScheduledValues(auC.currentTime); p.setTargetAtTime(v, auC.currentTime, z); };
function kgPegel(z) { const t = kgT(); if (!kgN) return; kgSoll(kgN.m.gain, t.a ? Math.pow(t.m / 100, 1.6) * 1.2 : 0, z || 0.08); kgSoll(kgN.g.gain, t.a ? Math.pow(t.g / 100, 1.6) * 2.5 : 0, z || 0.08); }
// --- Musik: ein Stück, dann eine Pause nur mit Geräuschen, dann wieder eins. Wechselt der Ort oder wird es Abend, blendet sie um; kommt man zurück, geht es dort weiter
function kgHalt(z) { const M = kgM; kgM = null; if (!M) return; const p = auC.currentTime - M.t0; if (M.i && p < M.L.dauer - 8) kgPos[M.n] = {z: M.z, p, d: M.d}; kgSoll(M.g.gain, 0, z || 0.45); setTimeout(() => M.g.disconnect(), 1e3 * 5 * (z || 0.45)); }
function kgMusik(o, k, se) {
  if (!kgAn('m')) { kgHalt(0.15); return; } const n = kgStk(o, k), now = auC.currentTime; if (kgM && kgM.n !== n) { kgHalt(); kgPa = now + 1.4; }
  if (!kgM) {
    if (now < kgPa) return; const v = kgPos[n], d = v ? v.d : (kgZu + Math.floor(Math.random() * 2)) % 2, z = v ? v.z : 1 + Math.floor(Math.random() * 1e6), T = KGM[n].takt * 60 / KGM[n].bpm, L = kgStueck(n, gRnd(z), d, se === 'winter'), p = v ? Math.floor(v.p / T) * T : 0; delete kgPos[n]; kgZu = d + 1;
    const g = auC.createGain(); g.gain.value = 1; g.connect(kgN.m); kgM = {n, d, z, L, i: 0, p, t0: 0, g}; while (kgM.i < L.length && L[kgM.i][0] < p) kgM.i++; kgM.i0 = kgM.i;
  }
  const M = kgM; if (!M.t0) { let da = true; M.L.slice(M.i).forEach((e, j) => { if (!kgInst(e[1], e[2])[0] && j < 260) da = false; }); if (!da) return; M.t0 = now + 0.12 - M.p; if (M.p) { M.g.gain.setValueAtTime(0, now); M.g.gain.linearRampToValueAtTime(1, now + 1.2); } }
  while (M.i < M.L.length && M.t0 + M.L[M.i][0] < now + 1.3) { const e = M.L[M.i++]; if (M.t0 + e[0] > now - 0.05) kgNote(kgN, M.g, M.t0, e); }
  if (now > M.t0 + M.L.dauer) { M.g.disconnect(); kgM = null; kgPa = now + 22 + Math.random() * 20; }
}
// Was gerade im Bild geschieht, kommt auf die Sekunde genau: Hunde, Ballwurfmaschine, Tierklappe, Angler
function kgGenau(o) {
  const pn = performance.now() / 1000, ac = auC.currentTime, vor = 0.4, um = (t, n, v, x) => kgLaut(n, v, Object.assign({t: ac + t - pn}, x)); if (kgSpS !== spS) { kgSpS = spS; kgSpT = 0; }
  if (o === 'gs') {
    kgBellen(); if (spS) { const P = spS.p, b0 = Math.max(kgSpT, pn - 0.05), b1 = pn + vor, im = t => t != null && spS.t + t >= b0 && spS.t + t < b1, px = x => (x - 400) / 460; (P.lo || []).forEach(b => { if (im(b.t)) um(spS.t + b.t, 'plopp', 0.24, {p: 0.65, h: 0.08}); if (b.da && im(b.da + 0.1)) um(spS.t + b.da + 0.1, 'tock', 0.15, {p: 0.55}); if (b.da && im(b.da + WUZ[0])) um(spS.t + b.da + WUZ[0], 'rohr', 0.1, {p: 0.6, r: 1}); }); (P.kl || []).forEach(t => { if (im(t)) um(spS.t + t, 'klapp', 0.17, {p: -0.08}); }); if (b1 > kgSpT) kgSpT = b1; }
    if (kaS) { const n = kaS.kl.length ? Math.max(...kaS.kl) : 0; if (n > kgKa && n > pn - 0.5) um(n, 'klapp', 0.12, {p: -0.08, r: 1.15}); if (n > kgKa) kgKa = n; }
  }
  if (o === 'st') {
    Object.values(seeL).forEach(s => [...s.A, s.bo].forEach(n => { if (!n) return; const v = kgAng.get(n); if (v !== n.ph) { kgAng.set(n, n.ph); if (v && (n.ph === 'w' || n.ph === 'f')) kgLaut('platsch', n.ph === 'f' ? 0.1 : 0.05, {p: n.P ? kgSx(n.P[0], n.P[1]) : 0, r: n.ph === 'f' ? 0.9 : 1.5}); } }));
  }
}
// Beim Ankommen gleich alles vorrechnen, was hier bald zu hören ist, die kurzen Laute zuerst
function kgVor(o, k, se) {
  if (!kgAn('g') || o === 'nb') return; ['taler', 'hammer', 'setzen'].forEach(n => kgFass(n)); if (o === 'gs' && owns('dog')) { kgFass('klapp'); if (owns('wurf')) ['plopp', 'tock', 'rohr'].forEach(n => kgFass(n)); }
  if (fwMe() || (o === 'st' && stFwL().length)) ['rakete', 'knall', 'knister'].forEach(n => kgFass(n)); if (o === 'st' && (kgHat('see') || kgHat('teich'))) kgFass('platsch'); kgLaute(o, k, se).forEach(e => kgFass(e[1]));
}
function kgSzene(o, k, se) {
  const now = auC.currentTime, wo = kgAn('g') && o !== 'nb' ? kgBett(o, k, se) : {}; for (const n of new Set([...Object.keys(wo), ...Object.keys(kgBe)])) {
    const v = wo[n] || 0; let b = kgBe[n]; if (!b) { const u = v > 0.002 && kgHol(n); if (!u) continue; const q = auC.createBufferSource(), g = auC.createGain(), p = auC.createStereoPanner(); q.buffer = u; q.loop = true; g.gain.value = 0; q.connect(g); g.connect(p); p.connect(kgN.g); q.start(now, Math.random() * u.duration); b = kgBe[n] = {q, g, p, v: 0, aus: 0}; }
    if (n === 'rotor' && v) { const l = kgHe()[0]; if (l) { kgSoll(b.p.pan, kgSx(l.x, l.y), 0.2); kgSoll(b.q.playbackRate, l.ph === 'aus' ? 0.45 : l.ph === 'hoch' && l.t < 1 ? 0.75 : 1, 0.5); } }
    if (Math.abs(v - b.v) > 0.0005) { b.v = v; b.aus = v ? 0 : now; kgSoll(b.g.gain, v, n === 'rotor' ? 0.5 : 0.9); } else if (!v && now - b.aus > 7) { b.q.stop(); b.p.disconnect(); delete kgBe[n]; }
  }
  const L = kgAn('g') && o !== 'nb' ? kgLaute(o, k, se) : [], da = {}; L.forEach(([id, n, s, v, x]) => { da[id] = 1; if (kgNx[id] == null) kgNx[id] = now + s * (0.12 + Math.random() * 0.75); if (now < kgNx[id]) return; kgNx[id] = now + s * (0.45 + Math.random() * 1.1); kgLaut(n, v * (0.7 + Math.random() * 0.5), Object.assign({p: (Math.random() - 0.5) * 1.5}, x)); });
  for (const id in kgNx) if (!da[id]) delete kgNx[id];
}
function kgTakt() {
  const o = kgOrt(); if (!o || !kgAn()) { kgSync(); return; } if (!auC || auC.state !== 'running') return;
  if (!kgN) { kgN = kgNetz(auC); kgPegel(0.5); } const k = gsK(), se = gsSea();
  if (o !== kgO) { const im = o === 'in'; kgSoll(kgN.gf.frequency, im ? 620 : 18000, 0.25); kgSoll(kgN.mf.frequency, im ? 2600 : 18000, 0.35); kgSoll(kgN.aus.gain, 1, 0.1); if (kgO) for (const id in kgNx) delete kgNx[id]; kgO = o; kgBz = 0; kgVor(o, k, se); }
  if (kgAn('g')) kgGenau(o); if (auC.currentTime >= kgBz) { kgBz = auC.currentTime + 0.5; kgSzene(o, k, se); } kgMusik(o, k, se);
}
// Läuft der Takt, wenn er soll? Nach jedem Zeichnen, beim Wechsel der Seite und beim Zurückkommen gerufen
function kgSync() {
  const an = kgAn() && !!kgOrt(); if (an) { clearTimeout(kgSt); kgSt = 0; if (auC && auC.state === 'suspended') auC.resume().catch(() => {}); if (!kgIv) kgIv = setInterval(kgTakt, 250); return; }
  if (!kgIv) return; clearInterval(kgIv); kgIv = 0; kgO = ''; if (!auC || !kgN) return; kgHalt(0.12); kgSoll(kgN.aus.gain, 0, 0.12);
  kgSt = setTimeout(() => { for (const n in kgBe) { kgBe[n].q.stop(); kgBe[n].p.disconnect(); delete kgBe[n]; } if (!S.set.gong && auC.state === 'running') auC.suspend().catch(() => {}); }, 900); // der Gong nach der Pause braucht die Leitung noch
}
// Kaufen und Hinstellen. Beides ruft auch der Bauhof, deshalb nie doppelt
const kgKauf = () => { if (kgOrt() && kgLaut('taler', 0.16, {h: 0.12, r: 1})) { kgZt = performance.now(); kgLaut('hammer', 0.24, {t: auC.currentTime + 0.28, h: 0.14}); } }, kgSetz = () => { if (kgOrt() && performance.now() - kgZt > 400) kgLaut('setzen', 0.3, {h: 0.1}); }; let kgZt = 0;
// Feuerwerk: das Zischen beim Aufsteigen, der Knall, je nach Art mit Knistern
let kgFz = 0; const kgRak = q => { if (kgOrt()) kgLaut('rakete', 0.05, {p: (q.x - 400) / 460, r: 1.1 / Math.max(0.8, q.d)}); }, kgBum = q => { if (!kgOrt()) return; const n = performance.now(), dicht = n - kgFz < 260; kgFz = n; kgLaut('knall', (dicht ? 0.15 : 0.26) * q.z, {p: (q.x - 400) / 460, h: 0.4, r: (q.a === 'ring' ? 1.2 : 0.95) + Math.random() * 0.1}); if ((q.a === 'knister' || q.a === 'weide') && !dicht) kgLaut('knister', 0.12, {p: (q.x - 400) / 460, h: 0.2}); };
// Bellen gehört zur Sprechblase: jede Blase im Bild ein Laut, „Wuff!“ oder „Wau!“, im selben Moment. Es wird kurz vorher bestellt, abzüglich der Zeit bis zum Lautsprecher.
// Kommt der Takt zu spät, etwa gleich am Anfang einer Runde, bellt es sofort, solange die Blase noch steht. TONF: wann die Blasen am Loch aufgehen, dreimal an jedem Ende der Runde
const TONF = [0.031, 0.085, 0.139, 0.531, 0.585, 0.639], kgBelT = {};
const kgLat = () => { const v = (auC.baseLatency || 0) + (auC.outputLatency || 0); return isFinite(v) ? Math.min(0.3, v) : 0; };
function kgWau(k, t, tx, x) {
  const pn = performance.now() / 1000, z = kgBelT[k] || 0; if (t < pn - 0.35 || t > pn + 0.5 || (t < z + 0.25 && z < pn + 1)) return; const a = auC.currentTime + Math.max(0, t - pn - kgLat()), b = k === 'b';
  if (!kgLaut(/^Wau/.test(tx) ? 'wau' : 'wuff', b ? 0.8 : 0.72, {f: b ? 'b' : 'a', h: 0.1, t: a, p: (x - 400) / 460})) return; kgBelT[k] = t; const d = kgN.du.gain; d.setTargetAtTime(0.4, a, 0.03); d.setTargetAtTime(1, a + 0.45, 0.25); // die Musik macht kurz Platz
}
function kgBellen() {
  const h = ui.hu, st = document.getElementById('gsstage'), r = st && st.getBoundingClientRect(); if (!r || r.bottom < 60 || r.top > innerHeight) return; const pn = performance.now() / 1000;
  if (spS) spS.p.w.forEach(w => { const t = spS.t + w.t + 0.04; if (Math.abs(t - pn) < 0.7) kgWau(w.k, t, w.tx, spStand(spS.p, w.k, w.t).x); });
  else if (h && h.w) { // die Blasen am Loch bewegt der Browser, deshalb zählt seine Uhr
    const b = st.querySelector('.gsw:not(.gsold) .hu-w.h'), a = b && b.getAnimations && b.getAnimations()[0]; let t0 = h.t; if (a) { if (typeof a.currentTime !== 'number') return; t0 = pn - (a.currentTime - a.effect.getTiming().delay) / 1000; }
    const n = Math.floor((pn - t0) / h.d); for (const m of [n, n + 1]) TONF.forEach(x => kgWau('a', t0 + (m + x) * h.d, 'Wuff!', x < 0.5 ? h.hx : h.tx));
  }
}
function tonPlan() { spWart(); kaPlan(); tiLauf(); kgSync(); kgZeig(); if (kgIv && kgO) kgTakt(); }
