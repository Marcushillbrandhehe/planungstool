// --- Das Haus wächst mit den Zimmern (rooms-grow.js): Ein Schritt (GRS, ein Kauf bringt zwei) nach links oder rechts rückt die Hausecke um 40 cm im Maßstab der Hausform hinaus, ein Schritt nach vorn oder hinten macht den Giebel tiefer.
// q.gs zählt die Schritte. Wo Fenster, Gaube und Turm dann stehen, rechnet die Hausform selbst aus (house-forms.js), Tür und Klappe bleiben immer an ihrem Platz
function grCtx(q, P) { const g = (!P.eig && P.gr) || {}, z = d => Math.max(0, Math.min(GRM, Math.floor(+g[d] || 0))); q.gs = {l: z('l'), r: z('r'), t: z('v') + z('h')}; }
// Rahmen und Pluszeichen der Teile am Haus folgen der Hausform, der Dachform und der Größe. Gerechnet wird nur, wenn sich daran etwas geändert hat
const hfBoxA = {}; let hfBoxK = '';
function hfBoxen() {
  const P = S.plot, st = hsOf(P), k = [st.hf, st.bl, st.rf, st.fe, grKey(), ...['roof', 'win', 'tower', 'dormer', 'chim'].map(i => (P.own[i] ? 1 : 0))].join(); if (k === hfBoxK) return; hfBoxK = k;
  const [box, pin] = hfKasten(gsCtx(P, 'day', 'summer', {})); Object.assign(GBOX, box); Object.assign(GPIN, pin);
}
function hfKasten(q) {
  const G = q.G, b = G.b, f = G.vf[0], u = G.vf.filter(v => v.y > 230), um = (o, r) => { const z = (o && o[2]) || 1, x = o ? o[0] : 0, y = o ? o[1] : 0; return r.map((v, i) => v * z + (i % 2 ? y : x)); };
  const box = {fund: [b.x0 - b.d - 8, 312, b.x1 + 8, 341], walls: [b.x0 - b.d, b.e - 14, b.x1, 326], roof: [b.X(117), b.f - 7, b.X(664), b.e + 15], win: [Math.min(...u.map(v => v.x - 37 * (v.kx || 1))), 238, Math.max(...u.map(v => v.x + 37 * (v.kx || 1))), 294], boxes: [Math.min(...u.map(v => v.x - 26 * (v.kx || 1))), 280, Math.max(...u.map(v => v.x + 26 * (v.kx || 1))), 304], lights: [G.lk[0] - 2, G.lk[2] - 2, G.lk[1] + 2, G.lk[2] + 14], chim: um(G.ch, [449, 58, 491, 147]), dormer: G.gaB || um(G.ga, q.rf === 'flach' ? [436, 146, 521, 217] : [466, 144, 533, 210]), tower: G.tuB || [b.X(384), 20, b.X(664), 226], door: G.vs && G.vs.r || [372, 238, 448, 342]};
  const mit = r => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2], pin = {fund: [b.x0 - b.d / 2, 324], walls: [466, 268], roof: [440, (b.e + b.f) / 2 + 6], win: [f.x, 256], boxes: [f.x, 296], lights: [(G.lk[0] + G.lk[1]) / 2, G.lk[2] + 6], chim: um(G.ch, [484, 100]), dormer: G.gaB ? mit(G.gaB) : um(G.ga, [q.rf === 'flach' ? 478.5 : 503, 184])}; pin.tower = G.tuP || mit(box.tower);
  { const {y0, H, k: s} = soMass(q), fl = q.rf === 'flach', L = fl ? [] : soFeld(q), F = fl ? soFlach(q) : []; if (F.length) box.solar = [F[0] - 7 * b.sk, b.Y(119) - 20 * b.sk, F[F.length - 1] + 38 * b.sk, b.Y(119)]; else if (L.length) box.solar = [Math.min(...L.map(l => l[0] + s * l[2])), y0 + H * Math.min(...L.map(l => l[2])), Math.max(...L.map(l => l[0] + l[1] * soMass(q).w + s * l[3])), y0 + H * Math.max(...L.map(l => l[3]))]; else box.solar = [b.X(188), b.Y(99), b.X(420), b.Y(119)]; pin.solar = mit(box.solar); }
  [...Object.keys(GVER), 'lamp', 'flowers'].forEach(id => { const x = G.ver[id] || 0; if (!hfBoxA[id]) hfBoxA[id] = [GBOX[id].slice(), GPIN[id].slice()]; const [r, p] = hfBoxA[id]; box[id] = [r[0] + x, r[1], r[2] + x, r[3]]; pin[id] = [p[0] + x, p[1]]; });
  if (G.dreh) { const v = (id, x) => hfDy(G, x); ['fund', 'walls', 'roof', 'win', 'boxes', 'lights', 'chim', 'dormer', 'tower', 'solar'].forEach(id => { const r = box[id], d = [v(id, r[0]), v(id, r[2])]; box[id] = [r[0], r[1] + Math.min(...d), r[2], r[3] + Math.max(...d)]; pin[id] = [pin[id][0], pin[id][1] + v(id, pin[id][0])]; }); }
  return [Object.assign(box, G.box), Object.assign(pin, G.pin)];
}
