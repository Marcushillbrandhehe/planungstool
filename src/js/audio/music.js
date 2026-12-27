// --- Musik (v55): drei eigene Stücke mit demselben kleinen Motiv (Terz, Quinte, Oktave, Septime). „Garten“ für das Grundstück, „Stadt“ mit Swing und
// Besen, „Nacht“ als Wiegenlied im Dreivierteltakt für den Abend an beiden Orten. Noten: Ton:Schläge, r ist eine Pause, | nur fürs Auge.
// Akkorde: [Bass, Töne von unten nach oben]. kgStueck baut daraus eine Liste [Zeit, Instrument, Ton, Stärke, Links-Rechts, Länge], jedes Mal etwas anders besetzt
const KGNT = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11}, kgMidi = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 12 * (+m[3] + 1) + KGNT[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
const kgZeile = s => { let t = 0; const L = []; s.split(/[\s|]+/).filter(Boolean).forEach(w => { const [n, d] = w.split(':'), v = +d; if (n !== 'r') L.push([t, kgMidi(n), v]); t += v; }); L.len = t; return L; };
const kgAkk = s => s.split('|').map(t => t.trim().split(/\s+/).map(c => c.split(',').map(kgMidi)));
const KGM = {
  garten: {bpm: 88, takt: 4,
    a: kgZeile('A4:1 C5:1 F5:1.5 E5:.5 | E5:1 D5:.5 C5:.5 G4:2 | F4:1 A4:1 D5:1.5 C5:.5 | C5:.5 Bb4:.5 A4:1 F4:2 | A4:1 C5:1 F5:1.5 G5:.5 | A5:1 G5:.5 F5:.5 D5:2 | F5:1 D5:1 E5:1 C5:1 | F5:3 r:1'),
    b: kgZeile('D5:1.5 E5:.5 F5:1 A5:1 | G5:1 E5:1 C5:2 | D5:1.5 C5:.5 Bb4:1 D5:1 | C5:3 A4:1 | Bb4:1.5 C5:.5 D5:1 G5:1 | F5:1 C5:1 A4:2 | Bb4:1 D5:1 F5:1 G5:1 | G5:2 E5:1 r:1'),
    ak: {
      i: kgAkk('F2,A3,C4,E4,F4 | E2,G3,C4,D4,G4 | D2,A3,C4,F4,A4 | Bb2,F3,A3,D4,F4'),
      a: kgAkk('F2,A3,C4,F4,G4 | E2,G3,C4,D4,G4 | D2,F3,A3,C4,F4 | Bb2,F3,A3,D4,F4 | A2,F3,A3,C4,F4 | G2,F3,Bb3,D4,F4 | Bb2,F3,Bb3,D4,F4 C2,E3,G3,C4,E4 | F2,F3,A3,C4,F4'),
      b: kgAkk('D2,F3,A3,D4,F4 | A2,E3,G3,C4,E4 | Bb2,F3,Bb3,D4,F4 | F2,F3,A3,C4,F4 | G2,G3,Bb3,D4,G4 | A2,F3,A3,C4,F4 | Bb2,F3,Bb3,D4,G4 | C2,E3,G3,C4,E4'),
      o: kgAkk('Bb2,F3,A3,D4,F4 | C2,E3,G3,C4,E4 | F2,F3,A3,C4,G4 | F2,F3,A3,C4,F4')}},
  stadt: {bpm: 108, takt: 4, swing: 0.62,
    a: kgZeile('E5:.5 G5:1 C6:1 B5:1.5 | A5:.5 G5:.5 E5:1 r:.5 C5:.5 D5:.5 E5:.5 | F5:1.5 E5:.5 D5:1 A4:1 | B4:1 D5:1 F5:1.5 E5:.5 | E5:.5 G5:1 B5:1 G5:1.5 | A5:1 G5:.5 E5:.5 C#5:2 | D5:1 F5:1 G5:.5 F5:.5 D5:1 | C5:2 r:2'),
    b: kgZeile('A5:1.5 C6:.5 A5:1 F5:1 | G5:1.5 B5:.5 G5:2 | F5:1 D5:1 B4:1 D5:1 | E5:2.5 C5:.5 Bb4:1 | A4:1 C5:1 F5:1.5 E5:.5 | Eb5:1 C5:1 A4:2 | G4:1 C5:1 E5:1 C#5:1 | D5:1.5 E5:.5 F5:1 G5:1'),
    ak: {
      i: kgAkk('D2,F3,A3,C4,E4 | G2,F3,B3,E4 | C2,E3,A3,D4 | C2,E3,G3,B3,D4'),
      a: kgAkk('C2,E3,G3,B3,D4 | A2,E3,G3,C4 | D2,F3,A3,C4,F4 | G2,F3,B3,D4 | E2,G3,B3,D4 | A2,G3,C#4,E4 | D2,F3,A3,C4 G2,F3,B3,E4 | C2,E3,A3,D4'),
      b: kgAkk('F2,D3,A3,C4 | E2,D3,G3,B3 | D2,F3,A3,C4 G2,F3,B3,D4 | C2,E3,G3,B3 C2,E3,G3,Bb3 | F2,D3,A3,C4 | F#2,Eb3,A3,C4 | G2,E3,G3,C4 A2,G3,C#4,E4 | D2,F3,A3,C4 G2,F3,B3,D4'),
      o: kgAkk('D2,F3,A3,C4,E4 | G2,F3,B3,E4 | C2,E3,A3,D4 | C2,E3,A3,D4')}},
  nacht: {bpm: 74, takt: 3,
    a: kgZeile('D5:1 F5:1 Bb5:1 | A5:2 F5:1 | G5:1 F5:1 D5:1 | D5:2 Bb4:1 | D5:1 F5:1 D6:1 | C6:2 G5:1 | Bb5:1 G5:1 A5:1 | Bb5:3'),
    b: kgZeile('Bb5:2 A5:1 | F5:3 | G5:2 F5:1 | D5:3 | Eb5:1 F5:1 G5:1 | F5:2 D5:1 | C5:1 D5:1 Eb5:1 | F5:2 r:1'),
    ak: {
      i: kgAkk('Bb2,F3,D4 | F2,F3,C4 | Eb2,G3,Bb3 | F2,A3,C4'),
      a: kgAkk('Bb2,F3,Bb3,D4 | A2,F3,C4 | G2,F3,Bb3,D4 | Eb2,G3,Bb3,D4 | D2,F3,Bb3,D4 | C2,G3,Bb3,Eb4 | Eb2,G3,Bb3 | Bb2,F3,Bb3,D4'),
      b: kgAkk('G2,G3,Bb3,D4 | D2,F3,A3,D4 | Eb2,G3,Bb3,D4 | D2,F3,Bb3,D4 | C2,G3,Bb3,Eb4 | D2,F3,Bb3,D4 | Eb2,G3,Bb3,C4 | F2,A3,C4,Eb4'),
      o: kgAkk('Eb2,G3,Bb3,D4 | F2,A3,C4 | Bb2,F3,Bb3,D4 | Bb2,F3,Bb3,D4')}}
};
// n: der wievielte Durchlauf, wi: Winter mit Schellen und Glockenspiel
function kgStueck(name, z, n, wi) {
  const M = KGM[name], s = 60 / M.bpm, L = [], sw = M.swing || 0.5, T = b => { const g = Math.floor(b), f = b - g; return (g + (f <= 0.5 ? f * 2 * sw : sw + (f - 0.5) * 2 * (1 - sw))) * s; };
  const no = (b, i, m, v, p, d) => L.push([0.05 + T(b) + (z() - 0.5) * 0.012, i, m, v * (0.93 + z() * 0.14), p || 0, d == null ? 0 : T(b + d) - T(b)]);
  // Form: Abschnitt, wer die Melodie spielt, wie voll es ist (0 bis 2)
  const F = name === 'garten' ? [['i', '', 0], ['a', n % 2 ? 'klavier' : 'marimba', 1], ['a', 'floete', 2], ['b', n % 2 ? 'klari' : 'floete', 2], ['a', wi ? 'glocken' : n % 2 ? 'floete' : 'klavier', 2], ['o', '', 1]]
    : name === 'stadt' ? [['i', '', 0], ['a', 'vibra', 1], ['a', n % 2 ? 'vibra' : 'klari', 2], ['b', 'klavier', 2], ['a', n % 2 ? 'klari' : 'vibra', 2], ['o', '', 1]] : [['i', '', 0], ['a', 'spieluhr', 1], ['b', 'klavier', 2], ['a', 'floete', 2], ['o', '', 1]];
  const LS = {marimba: 0.56, klavier: 0.5, floete: 0.27, klari: 0.22, glocken: 0.26, vibra: 0.44, spieluhr: 0.34}, tk = M.takt; let b0 = 0;
  F.forEach(([t, wer, voll], fi) => {
    const A = M.ak[t], len = A.length * tk, letzt = fi === F.length - 1;
    if (wer) M[t].forEach(([b, m, d]) => { const v = LS[wer] * (b % tk === 0 ? 1.06 : 0.95) * (0.9 + 0.12 * Math.sin(Math.PI * b / len)), hoch = wer === 'glocken' ? 12 : 0; no(b0 + b, wer, m + hoch, v, wer === 'floete' || wer === 'klari' ? -0.12 : 0.1, d * 0.96); if (name === 'garten' && fi === 4 && d >= 1) no(b0 + b, 'glocken', m + 12, 0.13, 0.3); });
    A.forEach((C, ti) => C.forEach((ch, ci) => {
      const d = tk / C.length, b = b0 + ti * tk + ci * d, [ba, ...H] = ch, schluss = letzt && ti === A.length - 1;
      if (schluss && ci) return;
      if (name === 'garten') {
        // Kalimba zupft Achtel, der Bass kommt auf eins und drei, die Streicher liegen darunter
        const M8 = [0, 2, 1, 3, 2, 1, 3, 2]; if (schluss) H.forEach((m, i) => no(b + i * 0.14, 'kalimba', m + 12, 0.3, 0.2 * (i - 1.5), 0)); else for (let k = 0; k < d * 2; k++) if (voll || k % 2 === 0 || fi === 0) no(b + k / 2, 'kalimba', H[M8[k] % H.length] + 12, (k % 4 === 0 ? 0.3 : 0.21) * (fi === 0 ? 0.75 + ti * 0.1 : 1), k % 2 ? 0.32 : -0.3, 0);
        if (fi || ti > 1) { no(b, 'bass', ba, 0.52, 0, d); if (d === 4 && !schluss) no(b + 2, 'bass', ti % 2 ? ba + 12 : ba + 7, 0.34, 0, 2); }
        if (voll) H.slice(0, 3).forEach(m => no(b, 'streicher', m, voll > 1 ? 0.15 : 0.1, 0, schluss ? 3.4 : d + 0.15));
        if (voll > 1 && !schluss) for (let k = 0; k < d; k++) { no(b + k + 0.5, 'rassel', 0, k % 2 ? 0.42 : 0.27, 0.35); if (wi && k % 2 === 0) no(b + k, 'schellen', 0, 0.26, -0.35); }
      } else if (name === 'stadt') {
        // Bass läuft in Vierteln zum nächsten Akkord, Besen und Klavier dazwischen
        const nx = (C[ci + 1] || (A[ti + 1] || [[ba]])[0])[0], q = pc => { let m = pc; while (m < ba) m += 12; while (m > ba + 12) m -= 12; return m; }, g = [ba, q(H[Math.floor(z() * 2)]), q(H[H.length - 1 - Math.floor(z() * 2)]), nx + (z() < 0.5 ? 1 : -1)];
        if (schluss) { no(b, 'bass', ba, 0.6, 0, 3); H.forEach((m, i) => no(b + i * 0.06, 'klavier', m, 0.26, -0.15, 3)); no(b + 0.3, 'vibra', 88, 0.16, 0.25); no(b, 'wisch', 0, 0.45, 0); return; }
        for (let k = 0; k < d; k++) no(b + k, 'bass', k === d - 1 && k ? g[3] : g[k], k ? 0.46 : 0.56, 0, 0.95);
        if (voll && wer !== 'klavier') (ti % 2 ? [0.5, 2.5] : [0, 1.5]).filter(k => k < d).forEach(k => H.forEach(m => no(b + k, 'klavier', m, voll > 1 ? 0.17 : 0.13, -0.28, 0.6))); else if (voll) H.forEach(m => no(b, 'klavier', m, 0.13, -0.28, d));
        for (let k = 0; k < d; k++) { const j = (ci * d + k) % 4; no(b + k, 'besen', 0, j % 2 ? 0.62 : 0.32, 0.2); if (j % 2) no(b + k + 0.5, 'besen', 0, 0.24, 0.2); if (j % 2 === 0) no(b + k, 'wisch', 0, 0.3, -0.1); if (voll > 1 && j === 3) no(b + k, 'holz', 79, 0.13, -0.4); }
        if (wi && voll > 1) for (let k = 0; k < d; k++) no(b + k, 'schellen', 0, 0.17, -0.3);
      } else {
        no(b, 'bass', ba, 0.36, 0, d); if (schluss) { H.forEach((m, i) => no(b + i * 0.2, 'spieluhr', m + 12, 0.16, 0.15 * (i - 1))); no(b + 1, 'spieluhr', 94, 0.12, 0.2); } else if (d === tk) [1, 2].forEach(k => H.slice(k === 1 ? 0 : 1).forEach(m => no(b + k, 'klavier', m, 0.15, -0.2, 1)));
        if (voll) H.slice(0, 3).forEach(m => no(b, 'streicher', m, voll > 1 ? 0.15 : 0.11, 0, d + (schluss ? 2 : 0.2)));
        if (voll > 1 && !schluss && ti % 2 && z() < 0.7) no(b + 2.5, 'glocken', H[H.length - 1] + 24, 0.09, 0.4);
      }
    }));
    // Kleine Antwort des Glockenspiels, wo die Melodie ruht
    if (name === 'garten' && wer && t === 'a' && voll > 1) [[31, 84], [31.5, 81]].forEach(k => no(b0 + k[0], 'glocken', k[1], 0.17, 0.35)); if (name === 'stadt' && wer && t === 'a') [[30, 79], [30.5, 84], [31.5, 88]].forEach(k => no(b0 + k[0], 'glocken', k[1], 0.15, 0.35));
    b0 += len;
  });
  L.sort((a, b) => a[0] - b[0]); L.dauer = 0.05 + b0 * s + 2.5; return L;
}
