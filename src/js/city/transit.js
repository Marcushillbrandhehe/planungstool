// --- Gleise, U-Bahn, Hochbahn und Brücken. Drei Ebenen liegen übereinander, jede auf denselben Feldern:
// stBoard().t Wege am Boden, dazu g Gleis (kg Gleis über den Kanal, gs gf gw Bahnübergang)
// stBoard().u 'x,y' zu u Strecke unter der Erde oder h Strecke auf Stützen. Liegt h neben u, wird das Feld zur Rampe
// stBoard().b Brücken [Art, x, y, Richtung, Felder]: b für alle, c nur Räder und Fußgänger. Das erste und letzte Feld sind die Rampen. Die Liste wird immer ersetzt, nie verändert
// stBoard().sw 1: Die Hochbahn ist zur Schwebebahn ausgebaut
const STUB = ['u', 'h'], STBR = ['b', 'c'], ZH = 40, ZB = 34, UT = -16, UMUND = 0.8, SWPREIS = 1200, BRMAX = 12;
const stGleis = c => !!c && c.includes('g'), stU = (x, y) => (stBoard().u || {})[x + ',' + y] || '', stGlY = () => STAUS + 3; // in dieser Reihe kommt die Bahnstrecke an
const brKeys = b => Array.from({length: b[4]}, (_, i) => (b[3] ? b[1] + ',' + (b[2] + i) : (b[1] + i) + ',' + b[2])), brMerk = new WeakMap();
function brAt(x, y) { // Brücke über oder auf diesem Feld: a Richtung, ra Rampe
  const L = stBoard().b; if (!L || !L.length) return null; let m = brMerk.get(L);
  if (!m) { m = {}; L.forEach((b, nr) => brKeys(b).forEach((k, i) => { m[k] = {b, nr, art: b[0], a: b[3], i, ra: !i || i === b[4] - 1}; })); brMerk.set(L, m); } return m[x + ',' + y] || null;
}
const brDarf = (B, a) => B.art === 'b' || a === 'f' || a === 'w';
// Liegt zwischen dem Feld und seinem Nachbarn in Richtung i eine Brücke längs? Dann geht es dort am Boden nicht weiter
const brLaengs = (x, y, i) => { const A = brAt(x, y), B = brAt(x + STDI[i][0], y + STDI[i][1]), q = i & 1; return !!((A && A.a === q) || (B && B.a === q)); };
const uNach = (x, y) => STDI.map((d, i) => i).filter(i => stU(x + STDI[i][0], y + STDI[i][1])), uRampe = (x, y) => stU(x, y) === 'h' && uNach(x, y).some(i => stU(x + STDI[i][0], y + STDI[i][1]) === 'u');
const glDa = (x, y) => stGleis(stAt(x, y)) || (x >= STN && x < STN + 10 && y === stGlY());
// Ein Bahnhof ist selbst ein Stück Gleis: Es läuft an seinem Bahnsteig entlang, BHG neben der Feldmitte, und schließt vorn und hinten an
const BHG = 32, bhDa = (x, y) => stBoard().p.find(e => e[0] === 'bahn' && (e[3] & 1 ? e[1] === x && (e[2] === y || e[2] + 1 === y) : e[2] === y && (e[1] === x || e[1] + 1 === x))) || null;
const glNach = (x, y) => { const B = bhDa(x, y); return STDI.map((d, i) => i).filter(i => { if ((x >= STN && i & 1) || (B && (i & 1) !== (B[3] & 1))) return false; const a = x + STDI[i][0], b = y + STDI[i][1], N = bhDa(a, b); return N ? (i & 1) === (N[3] & 1) : glDa(a, b) && !brLaengs(x, y, i); }); };
const glVers = (x, y, i) => { const B = bhDa(x, y) || bhDa(x + STDI[i][0], y + STDI[i][1]); return !B || (B[3] & 1) !== (i & 1) ? [0, 0] : B[3] & 1 ? [BHG, 0] : [0, BHG]; };
function glPkt(x, y, i, j, t) { // wie nzPkt, mit dem Versatz am Bahnhof
  const a = glVers(x, y, i), b = glVers(x, y, j); if (!a[0] && !a[1] && !b[0] && !b[1]) return nzPkt(i, j, t); const u = 1 - t;
  return [0, 1].map(k => { const A = 50 + 50 * STDI[i][k] + a[k], B = 50 + 50 * STDI[j][k] + b[k]; return (i + 2) % 4 === j ? u * u * u * A + 3 * u * u * t * (A - 50 * STDI[i][k]) + 3 * u * t * t * (B - 50 * STDI[j][k]) + t * t * t * B : u * u * A + 2 * u * t * (50 + a[k] + b[k]) + t * t * B; });
}
const glKurve = (x, y, [i, j]) => { const n = (i + 2) % 4 === j && glVers(x, y, i).join() === glVers(x, y, j).join() ? 1 : 10; return Array.from({length: n + 1}, (_, k) => { const p = glPkt(x, y, i, j, k / n); return [x * 100 + p[0], y * 100 + p[1], 0]; }); };
const bhAm = e => stFelder(stIt(e[0]), e[1], e[2], e[3]).some(k => { const [x, y] = k.split(',').map(Number); return glNach(x, y).some(i => !bhDa(x + STDI[i][0], y + STDI[i][1]) || bhDa(x + STDI[i][0], y + STDI[i][1]) !== e); });
let stRoh = 0; // beim Einlesen eines Standes zählen die Ebenen noch nicht, normNetz prüft sie danach
const stObenFrei = (it, k) => { if (stRoh) return true; const [x, y] = k.split(',').map(Number); return !brAt(x, y) && (stU(x, y) !== 'h' || (it.id === 'ubahn' && !uRampe(x, y))); };
const stFeldDa = k => { const [x, y] = k.split(',').map(Number); return !!(stBoard().t[k] || brAt(x, y) || stU(x, y) === 'h'); };
function normNetz(h, n, zahl) { // zahl: schon verbrauchte Stücke je Kennung
  const ob = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), occ = {}, u = {}, b = [], weg = {}; n.p.forEach(e => stFelder(stIt(e[0]), e[1], e[2], e[3]).forEach(k => { occ[k] = e[0]; }));
  const ok = (k, v) => { zahl[k] = (zahl[k] || 0) + v; if (zahl[k] <= (n.own[k] || 0)) return true; zahl[k] -= v; return false; };
  Object.entries(ob(h.u)).forEach(([k, v]) => { const m = /^(\d{1,2}),(\d{1,2})$/.exec(k); if (!m || String(+m[1]) !== m[1] || String(+m[2]) !== m[2] || +m[1] >= STN || +m[2] >= STN || !STUB.includes(v) || (v === 'h' && occ[k] && occ[k] !== 'ubahn') || !ok(v, 1)) return; u[k] = v; });
  (Array.isArray(h.b) ? h.b : []).slice(0, 400).forEach(e => {
    if (!Array.isArray(e) || !STBR.includes(e[0]) || ![1, 2, 3, 4].every(i => Number.isInteger(e[i])) || (e[3] !== 0 && e[3] !== 1) || e[4] < 3 || e[4] > BRMAX || e[1] < 0 || e[2] < 0) return; const q = e.slice(0, 5), F = brKeys(q);
    if (F.some((k, i) => { const [x, y] = k.split(','); return x >= STN || y >= STN || occ[k] || u[k] === 'h' || weg[k] || ((!i || i === F.length - 1) && n.t[k]); }) || !ok(e[0], e[4])) return; F.forEach(k => { weg[k] = 1; }); b.push(q);
  });
  if (Object.keys(u).length) n.u = u; if (b.length) n.b = b; if (h.sw) n.sw = 1;
}
const nzSchub = (B, d) => { if (B.u) B.u = Object.fromEntries(Object.entries(B.u).map(([k, v]) => [k.split(',').map(z => +z + d).join(), v])); if (B.b) B.b = B.b.map(b => [b[0], b[1] + d, b[2] + d, b[3], b[4]]); }; // die Karte ist rundherum gewachsen
function nzWuchs(b, old) { // die Karte wächst nur rechts und unten, das Gleis schließt wieder an die Bahnstrecke an
  const y = stGlY(); if (!stGleis(stAt(old - 1, y))) return; [[old, y], [old, y + 1], [old + 1, y + 1]].forEach(p => { b.t[p.join()] = 'g'; }); b.own.g = stOwn('g') + 3;
}
// --- Was eine Linie ändert: [Feld, vorher, nachher, Ebene], ohne Ebene sind es die Wege am Boden. n Felder für die Anzeige, f diese Felder
function stQuer(x, y, da, pf) { // kreuzt die Linie das, was hier schon liegt, im rechten Winkel?
  const N = STDI.map((d, i) => i).filter(i => da(x + STDI[i][0], y + STDI[i][1])); if (!N.length) return true; const q = N[0] & 1; return N.every(i => (i & 1) === q) && !STDI.some((d, i) => (i & 1) === q && pf.has((x + d[0]) + ',' + (y + d[1])));
}
function stPlan(tool, l) {
  if (STBR.includes(tool)) return brPlan(tool, l);
  const occ = stOcc(stBoard().p), out = [], f = {}, it = STM[tool], pf = new Set(l.map(p => p.join())), seen = {}, cap = it ? STTMAX - stOwn(tool) : 0; let vor = it ? stFrei(tool) : 0, geld = it ? Math.floor(stBalance() / it.p) : 0, kauf = 0, weg = 0, hart = 0;
  for (const [x, y] of l) {
    const k = x + ',' + y, c = stBoard().t[k] || '', u = stU(x, y), B = brAt(x, y), st = occ[k] && stBoard().p[occ[k] - 1][0] === 'ubahn'; if (seen[k]) continue; seen[k] = 1; let n, w;
    if (tool === 'x') { // von oben nach unten: Brücke, Hochbahn, Weg, Kanal oder Gleis, Strecke unter der Erde
      if (B) { const s = JSON.stringify(B.b); if (!seen[s]) { seen[s] = 1; out.push([s, '1', '', 'b']); brKeys(B.b).forEach(q => { f[q] = 1; }); } continue; }
      if (u === 'h') out.push([k, u, '', 'u']); else if (c) out.push([k, c, stRd(c) ? c.slice(0, -1) : c === 'kg' ? 'k' : '']); else if (u) out.push([k, u, '', 'u']); else continue; f[k] = 1; continue;
    }
    if (STUB.includes(tool)) {
      if (u === tool) continue; const N = STDI.map(d => [x + d[0], y + d[1]]);
      if (tool === 'h' ? (occ[k] && !st) || B || ((c || st) && N.some(q => stU(...q) === 'u' && !pf.has(q.join()))) : N.some(q => stU(...q) === 'h' && !pf.has(q.join()) && (stAt(...q) || occ[q.join()]))) { hart++; continue; }
      n = tool; w = 'u';
    } else {
      if (occ[k] || (B && (B.ra || STDI.some((d, i) => (i & 1) === B.a && pf.has((x + d[0]) + ',' + (y + d[1]))))) || uRampe(x, y)) { hart++; continue; }
      const r = stRd(c), gl = stGleis(c), ka = stKa(c);
      if (tool === 'k') n = ka ? c : gl && r ? '' : 'k' + c; else if (tool === 'g') n = gl ? c : !c ? 'g' : r ? (ka || !stQuer(x, y, (a, b) => !!stRd(stAt(a, b)), pf) ? '' : 'g' + r) : 'kg';
      else n = gl ? (ka || !stQuer(x, y, glDa, pf) ? '' : 'g' + tool) : (ka ? 'k' : '') + tool;
      if (!n) { hart++; continue; } if (n === c) continue;
    }
    if (vor > 0) vor--; else if (geld > 0 && kauf < cap) { geld--; kauf++; } else { weg++; continue; } out.push(w ? [k, u, n, w] : [k, c, n]); f[k] = 1;
  }
  return {ch: out, kauf, weg, hart, preis: it ? kauf * it.p : 0, n: Object.keys(f).length, f};
}
function brPlan(tool, l) { // Ein Tipp legt drei Felder quer über das, was dort liegt, gezogen wird sie so lang wie die Linie
  const nix = o => Object.assign({ch: [], kauf: 0, weg: 0, hart: 0, preis: 0, n: 0, f: {}}, o), occ = stOcc(stBoard().p), L = [];
  if (l.length === 1) { const [x, y] = l[0], c = stAt(x, y), v = [0, 1].filter(a => c && [0, 1, 2, 3].some(i => (i & 1) !== a && (stAt(x + STDI[i][0], y + STDI[i][1]) || glDa(x + STDI[i][0], y + STDI[i][1])))); (v.length ? v : [0, 1]).forEach(a => L.push([tool, a ? x : x - 1, a ? y - 1 : y, a, 3])); }
  else { const a = l[0][0] === l[l.length - 1][0] ? 1 : 0, n = l.length, x = Math.min(l[0][0], l[n - 1][0]), y = Math.min(l[0][1], l[n - 1][1]), b = [tool, x, y, a, n]; if (n > BRMAX) return nix({lang: 1, hart: 1}); if (n < 3) return nix({kurz: 1}); const F = new Set(brKeys(b)); if (l.some(p => !F.has(p.join()))) return nix({hart: 1}); L.push(b); }
  for (const b of L) {
    const F = brKeys(b), ch = [], q = b[3], geht = F.every((k, i) => {
      const [x, y] = k.split(',').map(Number), c = stAt(x, y), r = stRd(c), ra = !i || i === F.length - 1, seit = da => STDI.some((d, j) => (j & 1) !== q && da(x + d[0], y + d[1])), vorn = da => STDI.some((d, j) => (j & 1) === q && da(x + d[0], y + d[1]));
      if (x < 0 || y < 0 || x >= STN || y >= STN || occ[k] || brAt(x, y) || stU(x, y) === 'h') return false; if (ra) { if (c && c !== r) return false; if (c) ch.push([k, c, '']); return true; }
      if (stGleis(c) && !seit(glDa) && vorn(glDa)) return false; if (r && !seit((a, b) => !!stRd(stAt(a, b)))) ch.push([k, c, c.slice(0, -1)]); return true;
    }); if (!geht) continue;
    const n = b[4], kauf = Math.max(0, n - stFrei(tool)), p = STM[tool].p; if (kauf * p > stBalance() || stOwn(tool) + kauf > STTMAX) return nix({weg: kauf}); return {ch: [...ch, [JSON.stringify(b), '', '1', 'b']], kauf, weg: 0, hart: 0, preis: kauf * p, n, f: Object.fromEntries(F.map(k => [k, 1]))};
  }
  return nix({hart: 1});
}
function stSchreib(ch, rueck) {
  const B = stBoard(); ch.forEach(([k, c, n, w]) => { const v = rueck ? c : n; if (!w) { if (v) B.t[k] = v; else delete B.t[k]; } else if (w === 'u') { B.u = Object.assign({}, B.u); if (v) B.u[k] = v; else delete B.u[k]; if (!Object.keys(B.u).length) delete B.u; } else { B.b = (B.b || []).filter(b => JSON.stringify(b) !== k); if (v) B.b.push(JSON.parse(k)); if (!B.b.length) delete B.b; } });
}
const stSteht = (k, w) => (w === 'u' ? (stBoard().u || {})[k] || '' : w === 'b' ? ((stBoard().b || []).some(b => JSON.stringify(b) === k) ? '1' : '') : stBoard().t[k] || '');
function stZurueck(ch) { // lässt sich das noch rückgängig machen?
  const occ = stOcc(stBoard().p), neu = new Set(ch.filter(c => c[3] === 'b' && c[2]).flatMap(c => brKeys(JSON.parse(c[0])))), voll = k => { const B = brAt(...k.split(',').map(Number)); return !!(occ[k] || (B && !neu.has(k))); };
  return ch.every(c => stSteht(c[0], c[3]) === c[2] && !(c[1] && (c[3] === 'b' ? brKeys(JSON.parse(c[0])).some((k, i, F) => voll(k) || stU(...k.split(',').map(Number)) === 'h' || ((!i || i === F.length - 1) && stBoard().t[k])) : c[3] === 'u' ? c[1] === 'h' && voll(k0(c)) : voll(c[0]) && !(brAt(...c[0].split(',').map(Number)) && !brAt(...c[0].split(',').map(Number)).ra))));
}
const k0 = c => c[0];
// --- Zeichnen. Eine Strecke geht in einem Feld von Kante i nach Kante j, gerade oder im Bogen
const nzWege = N => (!N.length ? [[0, 2]] : N.length === 1 ? [[N[0], (N[0] + 2) % 4]] : N.length === 2 ? [N] : [[0, 2], [1, 3]].filter(p => p.every(i => N.includes(i))).concat(N.length === 3 ? N.filter(i => !N.includes((i + 2) % 4)).flatMap(i => N.filter(j => j !== i).map(j => [i, j])) : []));
const nzPkt = (i, j, t) => { const A = STDI[i], B = STDI[j], a = (1 - t) * (1 - t), b = t * t; return (i + 2) % 4 === j ? [50 + 50 * (A[0] * (1 - t) + B[0] * t), 50 + 50 * (A[1] * (1 - t) + B[1] * t)] : [50 + 50 * (a * A[0] + b * B[0]), 50 + 50 * (a * A[1] + b * B[1])]; };
const nzGlatt = t => t * t * (3 - 2 * t);
// Höhe der Strecke an einer Kante. Neben der Rampe beginnt sie schon ein Feld vorher zu sinken, wenn darunter nichts ist. In der Rampe geht es bis zum Portal (UMUND) auf UT hinab
const uAb = (x, y, i) => stU(x + STDI[i][0], y + STDI[i][1]) === 'u', uLeer = (x, y) => !stAt(x, y) && !stBoard().p.some(e => e[0] === 'ubahn' && e[1] === x && e[2] === y);
function uKante(x, y, i) { const a = x + STDI[i][0], b = y + STDI[i][1], c = stU(a, b); if (c === 'u') return UT; if (c !== 'h') return ZH; const r = uRampe(x, y); return r !== uRampe(a, b) && (r ? uLeer(a, b) : uLeer(x, y)) ? 16 : ZH; }
function uHoch(x, y, i, j, t) { const a = uKante(x, y, i), b = uKante(x, y, j), h = uAb(x, y, i), k = uAb(x, y, j); if (h && k) return UT; if (!h && !k) return a + (b - a) * nzGlatt(t); const s = Math.min(1, (k ? t : 1 - t) / UMUND), o = k ? a : b; return o + (UT - o) * (s + nzGlatt(s)) / 2; }
const nzKurve = (x, y, [i, j], z) => { const n = (i + 2) % 4 === j && !z ? 1 : 8; return Array.from({length: n + 1}, (_, k) => { const p = nzPkt(i, j, k / n); return [x * 100 + p[0], y * 100 + p[1], z ? z(k / n) : 0]; }); };
function nzSeit(P, d) { // Linie mit Abstand d rechts daneben
  return P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [p[0] - y / l * d, p[1] + x / l * d, p[2]]; });
}
const nzLin = (P, h) => 'M' + P.map(p => sP(p[0], p[1], p[2] + (h || 0))).join('L');
function nzBand(P, w, dz, oben, seite) { // Platte entlang einer Linie. dz Dicke, null bis zum Boden
  const A = nzSeit(P, -w / 2), B = nzSeit(P, w / 2); let s = ''; [[A, -1], [B, 1]].forEach(([Q, v]) => { for (let i = 0; i + 1 < Q.length; i++) { const a = Q[i], b = Q[i + 1], nx = -(b[1] - a[1]) * v, ny = (b[0] - a[0]) * v; if (nx + ny <= 0) continue; const u = q => (dz == null ? 0 : q[2] - dz); s += gP(stPo(a, b, [b[0], b[1], u(b)], [a[0], a[1], u(a)]), ny >= nx ? seite : shade(seite, 0.84)); } });
  return s + gP(stPo(...A, ...B.slice().reverse()), oben);
}
function glStueck(P, W, art) { // art 0 Schotter, 1 in der Straße, 2 auf dem Kanal
  let s = ''; if (art === 1) s += [-8, 8].map(d => gL(nzLin(nzSeit(P, d)), '#4e5664', 2.2)).join(''); else {
    s += art === 2 ? nzBand(P.map(p => [p[0], p[1], 3]), 40, 12, '#8d99a6', '#6b7886') : gP(stPo(...nzSeit(P, -18), ...nzSeit(P, 18).reverse()), W ? '#e3e7ea' : '#a89c8c'); let d = '';
    const n = 8; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * (P.length - 1), a = Math.floor(t), f = t - a, p = P[a], q = P[a + 1], x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f, l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = -(q[1] - p[1]) / l * 13, v = (q[0] - p[0]) / l * 13, z = art === 2 ? 3 : 0; d += 'M' + sP(x - u, y - v, z) + 'L' + sP(x + u, y + v, z); } s += gL(d, W ? '#8d7c68' : '#77604a', 1.5);
  }
  return s + [-8, 8].map(d => gL(nzLin(nzSeit(P, d), art === 2 ? 4 : 1), art === 1 ? '#c6cdd6' : '#8b95a5', 1)).join('');
}
// Wo das Gleis aufhört, steht ein Prellbock. X, Y, z Stelle auf der Mitte des Gleises, i Richtung zum Ende
function prell(K, X, Y, z, i, hell) {
  const [dx, dy] = STDI[i], F = (u, v, h) => [X + dx * u - dy * v, Y + dy * u + dx * v, z + h], vorn = i > 1, r = '#d8372b', st = '#5f6a77', R = F(0, 0, 14.5), b = (a, e, c) => gP(stPo(F(0, a, 6), F(0, e, 6), F(0, e, 11.5), F(0, a, 11.5)), vorn ? shade(c, 0.86) : c), ba = b(-11, 11, r) + b(-7.5, -3.5, '#fffdf6') + b(3.5, 7.5, '#fffdf6') + gP(stPo(F(0, -11, 11.5), F(0, 11, 11.5), F(vorn ? -3 : 3, 11, 11.5), F(vorn ? -3 : 3, -11, 11.5)), '#f0675a');
  const sr = [-7, 7].map(v => K.ln(st, 1.5, F(-11, v, 1), F(0, v, 9)) + K.ln(st, 1.5, F(0, v, 0), F(0, v, 9))).join(''), pu = vorn ? '' : [-6, 6].map(v => gE(stX(...F(-2, v)), stY(...F(-2, v, 9)), 1.1, 1.3, '#2c3645')).join('');
  return gP(stPo(F(-5, -12, 0.3), F(-5, 12, 0.3), F(4, 12, 0.3), F(4, -12, 0.3)), K.W ? '#cfd7de' : hell ? '#7d868f' : '#85796b') + (vorn ? sr + ba : ba + sr + pu) + K.ln(st, 0.9, F(0, 0, 11), R) + (K.lit ? gE(stX(...R), stY(...R), 5, 4.4, 'rgb(255,90,70)', gO(0.35)) : '') + gC(stX(...R), stY(...R), 1.2, 'rgb(255,82,66)');
}
function glOffen(x, y) { const N = glNach(x, y); return stRd(stAt(x, y)) ? [] : N.length === 1 ? [(N[0] + 2) % 4] : N.length ? [] : bhDa(x, y) ? [bhDa(x, y)[3] & 1, (bhDa(x, y)[3] & 1) + 2] : [0, 2]; }
const glPrell = (K, x, y, i) => { const v = glVers(x, y, i); return prell(K, x * 100 + 50 + STDI[i][0] * 44 + v[0], y * 100 + 50 + STDI[i][1] * 44 + v[1], stKa(stAt(x, y)) ? 3 : 0, i); };
function glBild(q) { let s = ''; for (let y = 0; y < STN; y++) for (let x = 0; x < STN; x++) { const c = stAt(x, y); if (stGleis(c)) s += nzWege(glNach(x, y)).map(w => glStueck(glKurve(x, y, w), q.win, stRd(c) ? 1 : stKa(c) ? 2 : 0)).join(''); } const K = stKit(q, 0); Object.entries(stBoard().t).forEach(([k, c]) => { if (!stGleis(c)) return; const [x, y] = k.split(',').map(Number); glOffen(x, y).filter(i => i < 2).forEach(i => { s += glPrell(K, x, y, i); }); }); return s + glStueck(glKurve(STN, stGlY(), [0, 2]), q.win, 0); } // Prellböcke vorn stehen in stObj, vor dem Zug
function glAussen(q) { // die Strecke von draußen bis an den Stadtrand
  const M = STN * 100, y = stGlY() * 100 + 50, W = q.win; let d = ''; for (let x = M + 106; x < M + 1500; x += 12.5) d += 'M' + sP(x, y - 13) + 'L' + sP(x, y + 13); return gP(stRe(M + 100, M + 2000, y - 18, y + 18), W ? '#e3e7ea' : '#a89c8c') + gL(d, W ? '#8d7c68' : '#77604a', 1.5) + [-8, 8].map(v => gL('M' + sP(M + 100, y + v, 1) + 'L' + sP(M + 2000, y + v, 1), '#8b95a5', 1)).join('');
}
// Bahnübergang: zwei Schranken, zgSchranke senkt sie, wenn ein Zug kommt
const buAchse = (x, y) => { const N = glNach(x, y); return N.length && !(N[0] & 1) ? 1 : 0; }; // Richtung der Straße: 1 entlang Y
function buBild(K, x, y, hinten) {
  const ax = buAchse(x, y), P = (u, v, z) => (ax ? [x * 100 + v, y * 100 + u, z] : [x * 100 + u, y * 100 + v, z]), u = hinten ? 24 : 76, v0 = hinten ? 12 : 88, v1 = hinten ? 62 : 38, arm = e => K.ln('#fffdf6', 1.5, P(u, v0, 11), e) + gL('M' + sP(...P(u, v0, 11)) + 'L' + sP(...e), '#d8372b', 1.5, ' stroke-dasharray="2.5 2.5" stroke-linecap="butt"');
  const X = stX(...P(u, v0, 0)), Y = stY(...P(u, v0, 24)); return '<g class="bue" data-bu="' + x + ',' + y + '">' + K.ln('#4c5566', 1.4, P(u, v0, 0), P(u, v0, 26)) + gL('M' + gn(X - 2.6) + ' ' + gn(Y - 1.6) + 'l5.2 3.2M' + gn(X + 2.6) + ' ' + gn(Y - 1.6) + 'l-5.2 3.200', '#fffdf6', 1.5) + gL('M' + gn(X - 2.6) + ' ' + gn(Y - 1.6) + 'l1 .6M' + gn(X + 2.6) + ' ' + gn(Y - 1.6) + 'l-1 .6M' + gn(X - 2.6) + ' ' + gn(Y + 1.6) + 'l1-.6M' + gn(X + 2.6) + ' ' + gn(Y + 1.6) + 'l-1-.6', '#d8372b', 1.5) + '<g class="bu-a">' + arm(P(u, v0 + (v1 - v0) * 0.12, 50)) + '</g><g class="bu-z">' + arm(P(u, v1, 11)) + gC(X, Y + 3, 1.1, 'rgb(255,70,60)') + '</g></g>';
}
// --- Brücken: u läuft längs, v quer. Die Fahrradbrücke schlängelt sich wie die Cykelslangen in Kopenhagen
const brZ = (b, u) => { const L = b[4] * 100; return ZB * nzGlatt(Math.max(0, Math.min(1, Math.min(u, L - u) / 100))); }, brMitte = (b, u) => (b[0] === 'c' ? 15 * Math.sin(2 * Math.PI * u / (b[4] * 100)) : 0), brPkt = (b, u, v, z) => (b[3] ? [b[1] * 100 + v, b[2] * 100 + u, z] : [b[1] * 100 + u, b[2] * 100 + v, z]);
function brLage(v, X, Y) { // steht das Fahrzeug auf einer Brücke? Dann bekommt es deren Höhe und Schwung
  const q = v.d & 1; for (const [x, y] of [[v.x, v.y], [v.x + STDI[v.d][0], v.y + STDI[v.d][1]]]) {
    const B = brAt(x, y); if (!B || B.a !== q) continue; const b = B.b, L = b[4] * 100, u = q ? Y - b[2] * 100 : X - b[1] * 100; if (u <= 0 || u >= L) continue;
    let w = q ? X - b[1] * 100 : Y - b[2] * 100; if (b[0] === 'c') w = 50 + brMitte(b, u) + (w - 50) * (1 - 0.6 * Math.min(1, u / 70, (L - u) / 70)); return {nr: B.nr, p: brPkt(b, u, w, brZ(b, u))};
  } return null;
}
function brBild(K, b, nr) {
  const L = b[4] * 100, n = b[4] * 8, P = (u, v, z) => brPkt(b, u, v, z), lin = (v, h) => Array.from({length: n + 1}, (_, i) => { const u = L * i / n; return P(u, v + brMitte(b, u), brZ(b, u) + (h || 0)); }), pf = (v, h, e) => { let d = ''; for (let u = 0; u <= L + 1; u += e) { const m = v + brMitte(b, u), z = brZ(b, u); d += 'M' + sP(...P(u, m, z)) + 'L' + sP(...P(u, m, z + h)); } return d; };
  const W = K.W, a = b[3] ? 0.84 : 1, e = b[3] ? 1 : 0.84, box = (u0, u1, v0, v1, z0, z1, c) => { const p = P(u0, v0), q = P(u1, v1); return K.box(p[0], q[0], p[1], q[1], z0, z1, c); }, band = (v0, v1, c) => gP(stPo(...lin(v0), ...lin(v1).reverse()), c), gr = '<g class="brg" data-br="' + nr + '"></g>';
  const sch = gP(stPo(P(70, 10), P(L - 70, 10), P(L - 70, 96), P(70, 96)), '#1d2a20', gO(0.18)), huelle = s => '<g class="stnz" data-k="' + brKeys(b)[1] + '">' + s + '</g>';
  if (b[0] === 'c') {
    const t = '#e8772e', st = '#8f9ba8'; let s = gL('M' + sP(...P(90, 62)) + 'L' + sP(...P(L - 90, 62)), '#1d2a20', 7, gO(0.15)); for (let u = 50; u < L; u += 50) { if (u % 100 && u > 100 && u < L - 100) continue; const m = 50 + brMitte(b, u), z = brZ(b, u); s += K.ln(st, 1.5, P(u, m, 0), P(u, m, z - 7)) + K.ln(st, 1.1, P(u, m, z - 7), P(u, m - 13, z - 2)) + K.ln(st, 1.1, P(u, m, z - 7), P(u, m + 13, z - 2)); }
    s += gL(nzLin(lin(33)), '#dfe5ea', 1) + nzBand(lin(50), 36, 4, W ? mix(t, '#ffffff', 0.25) : t, '#c3cbd3') + gL(nzLin(lin(50, 0.4)), '#fffaf0', 0.8, ' stroke-dasharray="4 3.5"') + gL(nzLin(lin(34, 0.4)), '#fffaf0', 0.6) + gL(nzLin(lin(66, 0.4)), '#fffaf0', 0.6) + gL(pf(32, 11, 12.5), '#aab5bf', 0.45) + gL(nzLin(lin(32, 11)), '#eef2f5', 1);
    return huelle(s + gr + gL(pf(68, 11, 12.5), '#aab5bf', 0.45) + gL(nzLin(lin(68, 11)), '#eef2f5', 1.1) + (K.lit ? [0.2, 0.35, 0.5, 0.65, 0.8].map(t => { const u = L * t, p = P(u, 68 + brMitte(b, u), brZ(b, u) + 4); return gE(stX(...p), stY(...p), 9, 6, 'url(#hg-stg)') + gC(stX(...p), stY(...p), 1, 'rgb(255,235,180)'); }).join('') : ''));
  }
  const m = W ? '#d3d9de' : '#c9c1b2', wand = (u0, u1) => { const p = []; for (let i = 0; i <= 8; i++) { const u = u0 + (u1 - u0) * i / 8; p.push(P(u, 93, brZ(b, u))); } return gP(stPo(...p, P(u1, 93, 0), P(u0, 93, 0)), shade(m, a)); }; let s = sch + wand(L - 100, L); for (let u = 200; u < L - 100; u += 100) s += box(u - 4, u + 4, 14, 22, 0, ZB - 5, '#e9e4da') + box(u - 4, u + 4, 78, 86, 0, ZB - 5, '#e9e4da');
  s += gP(stPo(P(100, 7, 0), P(100, 93, 0), P(100, 93, ZB), P(100, 7, ZB)), shade(m, e * 0.9)) + wand(0, 100) + band(7, 93, W ? '#eef2f6' : '#d9d6cc') + band(20, 80, W ? '#7d8794' : '#7c8492') + gL(nzLin(lin(50, 0.4)), '#f7f8fa', 1.1, ' stroke-dasharray="7 8"') + gL(pf(8, 8, 25), '#7d8996', 0.7) + gL(nzLin(lin(8, 8)), '#9aa6b2', 1.1);
  return huelle(s + gr + gP(stPo(...lin(93).slice(8, n - 7), ...lin(93, -5).slice(8, n - 7).reverse()), shade('#e9e4da', a)) + gL(pf(92, 8, 25), '#7d8996', 0.7) + gL(nzLin(lin(92, 8)), '#dfe5ea', 1.3));
}
// --- Hochbahn: helle Platte auf schlanken Stützen. Die Schwebebahn schwebt auf Magneten über einem schmalen weißen Fahrweg
function nzTeil(P, e, s) { // Punkte im Abstand e auf der Linie, mit der Richtung quer dazu
  const L = []; let rest = s == null ? e / 2 : s; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); if (!l) continue; while (rest < l) { const f = rest / l; L.push([[a[0] + x * f, a[1] + y * f, a[2] + (b[2] - a[2]) * f], -y / l, x / l]); rest += e; } rest -= l; } return L;
}
const nzFeld = (P, w) => stPo(...nzSeit(P, -w), ...nzSeit(P, w).reverse());
// Gleis der U-Bahn: dunkles Bett, Betonschwellen, Schienen mit blankem Kopf, daneben die gelbe Stromschiene. tief: unten im Einschnitt
const uBett = (P, K, tief) => gP(nzFeld(P, 12.5), K.W ? (tief ? '#c3ccd4' : '#ccd4db') : tief ? '#6d6860' : '#87919b');
const uSchwellen = (P, K, tief) => { let d = ''; nzTeil(P, 100 / 12).forEach(([p, a, b]) => { d += 'M' + sP(p[0] - a * 10.5, p[1] - b * 10.5, p[2] + 0.4) + 'L' + sP(p[0] + a * 10.5, p[1] + b * 10.5, p[2] + 0.4); }); return gL(d, tief ? '#aaa295' : '#dce1e5', 1.35, ' stroke-linecap="butt"'); };
const uSchienen = P => [-7, 7].map(v => { const L = nzSeit(P, v); return gL(nzLin(L, 1), '#424c58', 1.7) + gL(nzLin(L, 2), '#f2f5f7', 0.65); }).join('');
const uStrom = P => { const L = nzSeit(P, -13.5); return gL(nzLin(L, 1), '#5d5433', 1.5) + gL(nzLin(L, 2.4), '#f2c02e', 0.7); };
const uGleis = (P, K, tief) => uBett(P, K, tief) + uSchwellen(P, K, tief) + uStrom(P) + uSchienen(P);
const uBrust = (P, d) => { const L = nzSeit(P, d); return gP(stPo(...L, ...L.slice().reverse().map(p => [p[0], p[1], p[2] + 4])), d > 0 ? '#e9eef1' : '#dde3e8') + gL(nzLin(L, 4), '#ffffff', 1.1); }; // niedrige Brüstung
// Fahrweg der Magnetbahn: schlanker Träger, glatt und ohne Schienen, an beiden Kanten leuchtende Bänder
const SWL = 'rgb(96,226,240)';
function swWeg(P, K) {
  const fu = []; nzTeil(P, 50).forEach(([p, a, b]) => fu.push('M' + sP(p[0] - a * 10, p[1] - b * 10, p[2] + 0.3) + 'L' + sP(p[0] + a * 10, p[1] + b * 10, p[2] + 0.3))); // Fugen zwischen den Trägern
  return nzBand(P, 21, 6, K.W ? '#f4f8fb' : '#fbfdfe', '#d5dfe7') + gP(nzFeld(P, 3.8), K.W ? '#c9d6df' : '#c2ced8') + gL(nzLin(P, 0.4), '#8fa6b6', 0.6) + gL(fu.join(''), '#b4c2cd', 0.5) + [-8, 8].map(d => swLicht(P, d, K)).join('');
}
const swLicht = (P, d, K) => { const l = nzLin(nzSeit(P, d), 0.6); return gL(l, SWL, K.lit ? 4.6 : 2.6, gO(K.lit ? 0.4 : 0.22)) + gL(l, SWL, 0.95); };
const nzAussen = (P, e, d) => { const h = v => { const z = nzSeit(P, v)[P.length >> 1]; return z[0] * d[0] + z[1] * d[1]; }; return h(e) > h(-e) ? e : -e; }; // welche Seite der Linie liegt in Richtung d?
// Ende der Strecke in der Höhe: Prellbock, Brüstung quer darüber und die Stirnseite der Platte. Gibt zwei Teile zurück, hinter und vor dem Zug
function uEnde(K, x, y, i, sw, damm) {
  const [dx, dy] = STDI[i], Z = uKante(x, y, i), w = sw ? 10.5 : 17, F = (u, v, h) => [x * 100 + 50 + dx * u - dy * v, y * 100 + 50 + dy * u + dx * v, Z + h], vorn = i > 1, a = i === 3 ? 1 : 0.84, g = (c, z0, z1, u) => gP(stPo(F(u, -w, z0), F(u, w, z0), F(u, w, z1), F(u, -w, z1)), vorn ? shade(c, a) : c);
  const wand = g('#eef1f4', 0, 7, 49) + K.ln('#ffffff', 1.3, F(49, -w, 7), F(49, w, 7)), lam = [-w, w].map(v => K.ln('#6b7482', 1, F(49, v, 5), F(49, v, 15)) + gC(stX(...F(49, v)), stY(...F(49, v, 15)), 1.1, 'rgb(255,92,74)')).join('');
  const s = (vorn ? g(sw ? '#d5dfe7' : '#e6ebee', damm ? -Z : -6, 0, 50) : '') + (sw ? '' : prell(K, x * 100 + 50 + dx * 43, y * 100 + 50 + dy * 43, Z, i, 1)) + wand + lam; return vorn ? ['', s] : [s, ''];
}
const uGrp = (x, y, ex) => '<g class="ubg" data-u="' + x + ',' + y + '"' + (ex || '') + '></g>';
// --- Rampe: erst ein Damm, dann ein offener Einschnitt mit Mauern, am Ende das Portal. Gibt zwei Teile zurück, vor und nach dem Zug gezeichnet
const uHang = (x, y) => stU(x, y) === 'u' && !stAt(x, y) && !brAt(x, y) && !stOcc(stBoard().p)[x + ',' + y]; // hier darf der Hügel über dem Tunnel auslaufen
function uPortal(K, x, y, w, sw) {
  if (uAb(x, y, w[0])) w = [w[1], w[0]]; if (uAb(x, y, w[0])) return ['', '']; const [i, j] = w, n = 20, m = n * UMUND, g = '#d3d7da', id = 'hg-up' + x + '-' + y + '-' + j, zo = sw ? 13 : 12, vorn = j > 1;
  const P = Array.from({length: n + 1}, (_, k) => { const p = nzPkt(i, j, k / n); return [x * 100 + p[0], y * 100 + p[1], uHoch(x, y, i, j, k / n)]; }), k0 = P.findIndex(p => p[2] < 0), A = P[k0 - 1], B = P[k0], f = A[2] / (A[2] - B[2]), N0 = [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, 0], damm = [...P.slice(0, k0), N0], tief = [N0, ...P.slice(k0, m + 1)], eben = L => L.map(p => [p[0], p[1], 0]), M = P[m], V = P[m - 1], l = Math.hypot(M[0] - V[0], M[1] - V[1]), tx = (M[0] - V[0]) / l, ty = (M[1] - V[1]) / l, F = (v, z, u) => [M[0] - ty * v + tx * (u || 0), M[1] + tx * v + ty * (u || 0), z];
  const nah = d => { const a = tief[0], b = tief[tief.length - 1], q = Math.sign(d); return (-(b[1] - a[1]) + (b[0] - a[0])) * q > 0; }, kante = d => { const L = nzSeit(eben(tief), d); let p = ''; for (let k = 0; k < L.length; k += 2) p += 'M' + sP(L[k][0], L[k][1], 0) + 'L' + sP(L[k][0], L[k][1], 9); return gL(nzLin(L), '#f4f5f6', 1.9) + (nah(d) ? '' : gL(p, '#7d8996', 0.6) + gL(nzLin(L, 9), '#9aa6b2', 0.9) + gL(nzLin(L, 5), '#9aa6b2', 0.5)); };
  const wand = d => { const L = nzSeit(tief, d); let s = ''; for (let k = 0; k + 1 < L.length; k++) s += gP(stPo([L[k][0], L[k][1], 0], [L[k + 1][0], L[k + 1][1], 0], L[k + 1], L[k]), shade(g, 0.86 - k * 0.02)) + (k % 3 ? '' : K.ln('#8f969c', 0.35, [L[k][0], L[k][1], 0], L[k])); return s; };
  // Der Hügel: weich gewölbt, steigt neben dem Einschnitt an und läuft hinter dem Portal in der Wiese aus
  const lang = uHang(x + STDI[j][0], y + STDI[j][1]) ? 84 : 20, HT = lang > 20 ? 20 : 17, HB = 46, quer = v => Math.pow(Math.max(0, 1 - v * v / (HB * HB)), 1.4), laengs = u => (u < 0 ? Math.pow(Math.max(0, 1 + u / 16), 1.6) : 1 - nzGlatt(Math.min(1, u / lang))), hz = (u, v) => HT * quer(v) * laengs(u), gr = K.gras, herbst = K.q.se === 'autumn', gb = K.W ? STSN : mix(K.gras, herbst ? '#a08a3c' : '#5d9a4c', 0.16);
  const netz = (u0, u1, v0, v1) => { const a = Math.max(2, Math.round((u1 - u0) / 7)), b = Math.max(2, Math.round((v1 - v0) / 6.5)), Q = []; for (let p = 0; p < a; p++) for (let q = 0; q < b; q++) { const U = [u0 + (u1 - u0) * p / a, u0 + (u1 - u0) * (p + 1) / a], W = [v0 + (v1 - v0) * q / b, v0 + (v1 - v0) * (q + 1) / b], c = [[U[0], W[0]], [U[1], W[0]], [U[1], W[1]], [U[0], W[1]]].map(([u, v]) => F(v, hz(u, v), u)), h = c.map(z => z[2]); if (Math.max(...h) < 0.12) continue;
      const su = ((h[1] + h[2]) - (h[0] + h[3])) / 2 / (U[1] - U[0]), sv = ((h[2] + h[3]) - (h[0] + h[1])) / 2 / (W[1] - W[0]), nx = -(su * tx - sv * ty), ny = -(su * ty + sv * tx), L = Math.max(-0.2, Math.min(0.2, (ny * 0.34 - nx * 0.3) * 1.15)), co = mix(gr, gb, Math.min(1, Math.max(...h) / 5)), C = L < 0 ? mix(co, K.W ? '#a9bccb' : herbst ? '#6f6a2c' : '#2f6a3a', -L * 2.2) : mix(co, '#ffffff', L * 1.5); Q.push([c[0][0] + c[0][1] + c[2][0] + c[2][1], gP(stPo(...c), C, ' stroke="' + C + '" stroke-width=".45"')]); } return Q.sort((a, b) => a[0] - b[0]).map(q => q[1]).join(''); };
  const auf = (u, v, was) => { const p = F(v, 0, u); return [p[0] + p[1], stHeb(Math.max(0, hz(u, v) - 0.6), was(p[0], p[1]))]; }, bu = (s, f) => (a, b) => K.bush(a, b, s, f), pf = L => L.sort((a, b) => a[0] - b[0]).map(q => q[1]).join(''), pflanzen = pf(lang > 20 ? [auf(10, -31, bu(0.95)), auf(13, 30, bu(0.8, '#ffd84d')), auf(30, 12, bu(0.75, '#f3a5bd')), auf(34, -24, (a, b) => K.tree(a, b, 0.72)), auf(52, 26, bu(0.9)), auf(58, -8, bu(0.6, '#ffffff'))] : [auf(9, -30, bu(0.85)), auf(10, 30, bu(0.75, '#ffd84d'))]), huegel = netz(0, lang, -HB, HB) + pflanzen;
  const fl = d => { const q = Math.sign(d); return netz(-16, 0, q > 0 ? 21 : -HB, q > 0 ? HB : -21); }; // die Böschung neben dem Einschnitt
  let s = '', e = ''; if (sw) s += nzBand(damm.map(p => [p[0], p[1], Math.max(0, p[2] - 5)]), 13, null, '#dfe6ec', '#e9eef2') + swWeg(damm, K); else s += nzBand(damm, 34, null, K.W ? '#e6ebef' : '#c5ccd3', '#e3e6e8') + uGleis(damm, K) + [-16, 16].map(d => uBrust(damm, d)).join('');
  // der Einschnitt
  s += '<clipPath id="' + id + '"><path d="' + nzFeld(eben(tief), 20) + '"/></clipPath><g clip-path="url(#' + id + ')">' + gP(nzFeld(eben(tief), 20), '#565c63') + [-20, 20].filter(d => !nah(d)).map(wand).join('') + gP(nzFeld(tief, 20), K.W ? '#c9d0d6' : '#9da1a4') + (sw ? swWeg(tief, K) : uGleis(tief, K, 1)) + [3, 2, 1].map(k => gP(nzFeld(P.slice(m - k, m + 1), 20), K.lit ? 'rgb(255,196,104)' : '#171d28', gO(K.lit ? 0.13 : 0.16))).join('') + '</g>' + [-20, 20].filter(d => !nah(d)).map(d => kante(d) + fl(d)).join('');
  // Stirnwand mit rundem Abschluss, sie folgt dem Hügel
  const rund = o => Array.from({length: 17}, (_, k) => { const v = -35 + 70 * k / 16; return F(v, hz(0, v) + o); }), krone = gL(nzLin(rund(2.2).slice(2, -2)), vorn ? '#dfe3e6' : '#ffffff', 2);
  if (!vorn) { // Blick ins Portal
    const ar = (h, o) => { const p = [F(-h, UT)]; for (let k = 0; k <= 12; k++) { const a = Math.PI * k / 12; p.push(F(-h * Math.cos(a), zo - h * 0.62 + h * 0.62 * Math.sin(a) + o)); } return stPo(...p, F(h, UT)); }, li = F(0, 1);
    s += huegel + gP(stPo(...rund(2.2), F(35, 0), F(20, 0), F(20, UT), F(-20, UT), F(-20, 0), F(-35, 0)), shade(g, j ? 1 : 0.9)) + gP(ar(17, 1.8), '#f3f4f4') + gP(ar(15, 0), K.lit ? '#3a2f2a' : '#151b26') + '<clipPath id="' + id + 'b"><path d="' + ar(15, 0) + '"/></clipPath><g clip-path="url(#' + id + 'b)">' + gP(stPo(F(-15, UT), F(15, UT), F(15, UT, 16), F(-15, UT, 16)), '#3a3d44') + (sw ? gP(stPo(F(-10, UT), F(10, UT), F(10, UT, 16), F(-10, UT, 16)), '#aeb9c2') + [-8, 8].map(v => K.ln(SWL, 0.9, F(v, UT + 0.6), F(v, UT + 0.6, 16))).join('') : [-7, 7].map(v => K.ln('#aab3bd', 0.9, F(v, UT + 1), F(v, UT + 1, 16))).join('')) + (K.lit ? gE(stX(...F(0, 0, 4)), stY(...F(0, UT + 12, 4)), 6, 5, 'rgb(255,206,120)', gO(0.3)) : '') + [4, 11].map(u => { const q = F(-14, UT + 15, u); return gE(stX(...q), stY(...q), 3.4, 2.6, 'rgb(255,207,122)', gO(0.4)) + gC(stX(...q), stY(...q), 0.8, 'rgb(255,226,166)'); }).join('') + '</g>' + krone + (K.lit ? gE(stX(...li), stY(...li), 14, 8, 'url(#hg-stg)', gO(0.5)) : '');
    const q = F(24, 21, -5); s += K.ln('#4c5566', 1, F(24, 4, -5), F(24, 20, -5)) + gC(stX(...q), stY(...q), 1.5, '#26314f') + gC(stX(...q), stY(...q), 0.9, 'rgb(79,208,127)');
  } else if (K.lit) s += gE(stX(...F(0, 0, -8)), stY(...F(0, UT + 6, -8)), 13, 8, 'url(#hg-stg)');
  [-20, 20].filter(nah).forEach(d => { e += gP(stPo(...nzSeit(eben(tief), d), ...nzSeit(eben(tief), d * 2.1).reverse()), gr) + kante(d) + fl(d); });
  if (vorn) { const q = F(-25, 24, -5); e += K.ln('#4c5566', 1, F(-25, 6, -5), F(-25, 23, -5)) + gC(stX(...q), stY(...q), 1.5, '#26314f') + gC(stX(...q), stY(...q), 0.9, 'rgb(79,208,127)') + krone + huegel; }
  return [s, e];
}
function uhBild(K, x, y) {
  const N = uNach(x, y), X = x * 100, Y = y * 100, sw = stBoard().sw, ra = uRampe(x, y), W = nzWege(N), hm = ra ? 0 : uHoch(x, y, ...W[0], 0.5) - ZH, R = ra ? W.filter(w => uAb(x, y, w[0]) || uAb(x, y, w[1])).map(w => uPortal(K, x, y, w, sw)) : [], frei = !stAt(x, y) && !ra, ax = N.length && N.every(i => i & 1) ? 1 : 0, eck = N.length === 2 && (N[0] + 2) % 4 !== N[1], [mx, my] = eck ? nzPkt(N[0], N[1], 0.5) : [50, 50]; let s = '', e = ''; // in der Kurve steht die Stütze außen
  const offen = (N.length ? N.length === 1 ? [(N[0] + 2) % 4] : [] : [0, 2]).map(i => uEnde(K, x, y, i, sw, ra)), V = W.filter(w => !uAb(x, y, w[0]) && !uAb(x, y, w[1])).map(w => nzKurve(x, y, w, t => uHoch(x, y, w[0], w[1], t))), kreuz = N.length > 2;
  // an einer Abzweigung haben nur die Ränder außen Licht und Brüstung: die Seite ohne Strecke und die Innenseiten der Bögen
  const raender = !kreuz || V.length !== W.length ? [] : [...STDI.filter((d, i) => !N.includes(i)).map(d => [V[0], d]), ...W.map((w, k) => [V[k], [STDI[w[0]][0] + STDI[w[1]][0], STDI[w[0]][1] + STDI[w[1]][1]]]).filter(r => r[1][0] || r[1][1])];
  R.forEach(p => { s += p[0]; e += p[1]; });
  if (sw) {
    if (frei) { const c = '#f3f7fa', q = (v, z) => [X + mx + (ax || eck ? v : 0), Y + my + (ax || eck ? 0 : v), z]; s += K.disc(X + mx, Y + my, 0, 11, '#1d2a20', gO(0.2)) + K.cyl(X + mx, Y + my, 5.5, 0, ZH - 16 + hm, c, c, 3) + gP(stPo(q(-3, ZH - 18 + hm), q(3, ZH - 18 + hm), q(9, ZH - 5 + hm), q(-9, ZH - 5 + hm)), '#e3eaef') + K.ln(SWL, 0.9, q(-2, ZH - 15 + hm), q(-6.5, ZH - 7 + hm)); }
    s += V.map(P => swWeg(P, K)).join('') + (kreuz ? V.map(P => gP(nzFeld(P, 9), '#fbfdfe') + gP(nzFeld(P, 3.8), '#c2ced8')).join('') + raender.map(([P, d]) => swLicht(P, nzAussen(P, 8, d), K)).join('') : '');
  } else {
    if (frei) s += K.disc(X + mx, Y + my, 0, 12, '#1d2a20', gO(0.2)) + K.cyl(X + mx, Y + my, 5, 0, ZH - 14 + hm, '#eef1f4', '#eef1f4', 4) + (eck ? '' : K.ln('#eef1f4', 2.6, [X + 50, Y + 50, ZH - 15 + hm], [X + (ax ? 38 : 50), Y + (ax ? 50 : 38), ZH - 5 + hm]) + K.ln('#dfe5ea', 2.6, [X + 50, Y + 50, ZH - 15 + hm], [X + (ax ? 62 : 50), Y + (ax ? 50 : 62), ZH - 5 + hm]));
    const o = K.W ? '#e6ebef' : '#c5ccd3'; s += V.map(P => nzBand(P, 34, 6, o, '#f0f3f5')).join('') + (kreuz ? V.map(P => gP(nzFeld(P, 17), o)).join('') : '') + V.map(P => uBett(P, K)).join('') + V.slice(0, kreuz ? (N.length === 3 ? 1 : 2) : 9).map(P => uSchwellen(P, K)).join('');
    if (!kreuz) s += V.map(P => uStrom(P)).join(''); s += V.map(P => uSchienen(P)).join('');
    if (!kreuz) s += V.map(P => [-16, 16].map(d => uBrust(P, d)).join('')).join(''); else s += raender.map(([P, d]) => uBrust(P, nzAussen(P, 16, d))).join('');
  }
  return '<g class="stnz" data-k="' + x + ',' + y + '">' + s + offen.map(o => o[0]).join('') + uGrp(x, y) + offen.map(o => o[1]).join('') + e + '</g>';
}
// --- Station. Ohne Strecke auf Stützen ist es der Eingang unter die Erde, sonst ein Bahnsteig in der Höhe
const uSchild = (K, x, y, h) => { const X = stX(x, y), Y = stY(x, y, h); return K.ln('#4c5566', 1.3, [x, y, 0], [x, y, h]) + gR(X - 4.4, Y - 8, 8.8, 8.8, '#1f5fb4', ' rx="1.2" stroke="#fff" stroke-width=".7"') + gL('M' + gn(X - 2) + ' ' + gn(Y - 6) + 'v2.6a2 2 0 0 0 4 0v-2.6', '#ffffff', 1.5) + (K.lit ? gE(X, Y - 4, 13, 11, 'url(#hg-stg)', gO(0.7)) : ''); };
function ubUnten(K, U, l) {
  const gl = K.lit ? 'rgb(255,226,150)' : '#a9d3e6', w = '#fbfaf6'; let s = K.gr(4, 96, 4, 96, K.pf) + K.sh(20, 76, 26, 66);
  if (l > 1) s += K.box(14, 82, 14, 68, 0, 5, '#dfe5ea') + U.gl(16, 80, 16, 66, 5, 38, 6, 5, 1, w) + K.box(11, 85, 11, 71, 38, 43, w) + U.gd(13, 83, 13, 69, 43, [[24, 58], [46, 62], [70, 56], [74, 26]]) + U.pv(22, 62, 20, 36, 43, 4) + K.L(36, 60, 66.5, 0, 28, '#26314f') + K.L(38, 58, 66.8, 0, 26, gl) + K.L(47.4, 48.6, 67, 0, 26, '#26314f') + K.L(34, 62, 67, 29, 34, '#1f5fb4');
  else {
    // Treppe nach unten: dunkle Öffnung, Stufen, Glas ringsum und ein geschwungenes Dach
    s += K.box(20, 76, 26, 66, 0, 4, '#e6e1d6') + K.gr(25, 74, 31, 61, '#1f2735', 4.2); for (let i = 0; i < 6; i++) s += K.gr(66 - i * 7, 72 - i * 7, 32, 60, mix('#cfd4da', '#1f2735', i * 0.17), 4.4 - i * 0.1);
    s += gP(stPo([22, 28, 4], [76, 28, 4], [76, 28, 30], [22, 28, 30]), gl, gO(0.55)) + gP(stPo([22, 28, 4], [22, 64, 4], [22, 64, 30], [22, 28, 30]), gl, gO(0.45)) + K.man(64, 46, '#c65a50') + gP(stPo([22, 64, 4], [62, 64, 4], [62, 64, 15], [22, 64, 15]), gl, gO(0.5)) + [[22, 28], [22, 64], [72, 28], [72, 64]].map(p => K.ln('#4c5566', 1.2, [...p, 0], [...p, 34])).join('');
    s += K.pg('#dbe7ee', [16, 22, 33], [80, 22, 40], [80, 46, 44], [16, 46, 37]) + K.pg('#ffffff', [16, 46, 37], [80, 46, 44], [80, 70, 40], [16, 70, 33]) + K.R(80, 22, 70, 37.5, 40, '#1f5fb4') + K.ln('#1f5fb4', 1.6, [16, 70, 33], [80, 70, 40]);
  }
  if (l) s += (l > 1 ? '' : U.gl(8, 20, 70, 84, 0, 24, 1, 1, 1, w) + K.box(7, 21, 69, 85, 24, 27, '#1f5fb4')) + [30, 40, 50].map((x, i) => stGrab(K, x, 86, ['#c65a50', '#5b8fbf', '#5fa278'][i])).join('');
  return s + uSchild(K, 88, 80, 40) + K.man(70, 80, '#5b8fbf', '#7a4c30') + (l > 1 ? K.man(60, 84, '#e08b48') + K.bank(20, 84) : K.bush(88, 20, 0.8, '#ffd84d')) + K.tree(10, 12, 0.6) + '<g class="zgl" data-a="tief" data-x="0"></g>';
}
function ubOben(K, U, l, ax, grp, tr, leb) {
  const B = (u0, u1, v0, v1, z0, z1, c, t) => (ax ? K.box(v0, v1, u0, u1, z0, z1, c, t) : K.box(u0, u1, v0, v1, z0, z1, c, t)), P = (u, v, z) => (ax ? [v, u, z] : [u, v, z]), gl = K.lit ? 'rgb(255,226,150)' : '#a9d3e6', w = '#fbfaf6', st = '#8f9ba8', D = ZH + 36, treppe = (u0, u1, v0, v1) => gP(stPo(P(u0, v0, ZH + 3), P(u1, v0, ZH + 3), P(u1, v1, ZH + 3), P(u0, v1, ZH + 3)), '#3a4352') + [0, 1, 2].map(i => gP(stPo(P(u0 + 2 + i * 4, v0 + 1, ZH + 3.2), P(u0 + 4.6 + i * 4, v0 + 1, ZH + 3.2), P(u0 + 4.6 + i * 4, v1 - 1, ZH + 3.2), P(u0 + 2 + i * 4, v1 - 1, ZH + 3.2)), mix('#cfd6dd', '#3a4352', i * 0.3))).join('') + K.ln(st, 0.9, P(u0, v1, ZH + 9), P(u1, v1, ZH + 9)) + [u0, u1].map(u => K.ln(st, 0.9, P(u, v1, ZH + 3), P(u, v1, ZH + 9))).join(''), vg = a => '<g class="zgl" data-a="' + a + '" data-x="' + ax + '"></g>', man = (u, v, c, h) => stHeb(ZH + 3, K.man(...P(u, v).slice(0, 2), c, h));
  let s = K.gr(4, 96, 4, 96, K.pf) + K.sh(6, 94, 6, 94) + [[16, 16], [84, 16], [16, 84], [84, 84]].map(p => K.cyl(...p, 4, 0, ZH - 6, '#eef1f4')).join('') + U.gl(40, 58, 34, 52, 0, ZH - 6, 2, 2, 2, w) + K.man(30, 72, '#5fa278') + uSchild(K, 84, 97, 12);
  s += B(1, 99, 4, 96, ZH - 6, ZH - 1, w, '#dfe5ea') + B(1, 99, 4, 32, ZH - 1, ZH + 3, '#f0ece2', '#e4dfd3') + K.ln('#ffffff', 0.9, P(2, 30, ZH + 3), P(98, 30, ZH + 3)) + gP(stPo(P(2, 5, ZH + 3), P(98, 5, ZH + 3), P(98, 5, D), P(2, 5, D)), gl, gO(0.45)) + [4, 35, 65, 96].map(u => K.ln(st, 1.3, P(u, 5, ZH + 3), P(u, 5, D))).join('') + treppe(8, 24, 10, 22) + (leb ? vg('fern') : man(34, 24, '#c65a50') + man(70, 18, '#5b8fbf', '#7a4c30'));
  s += gP(stPo(P(1, 33, ZH - 1), P(99, 33, ZH - 1), P(99, 67, ZH - 1), P(1, 67, ZH - 1)), '#aeb7c0') + tr[0] + grp + tr[1];
  s += B(1, 99, 68, 96, ZH - 1, ZH + 3, '#f0ece2', '#e4dfd3') + K.ln('#ffffff', 0.9, P(2, 70, ZH + 3), P(98, 70, ZH + 3)) + treppe(76, 92, 80, 91) + (leb ? vg('nah') : man(36, 82, '#e08b48') + man(58, 80, '#7f6bb0', '#8a5b3c')) + gP(stPo(P(2, 95, ZH + 3), P(98, 95, ZH + 3), P(98, 95, ZH + 13), P(2, 95, ZH + 13)), gl, gO(0.5)) + K.ln(w, 1, P(2, 95, ZH + 13), P(98, 95, ZH + 13)) + [4, 96].map(u => K.ln(st, 1.3, P(u, 94, ZH + 3), P(u, 94, D))).join('');
  const dach = (v0, v1, z0, z1, c, o) => gP(stPo(P(-1, v0, z0), P(101, v0, z0), P(101, v1, z1), P(-1, v1, z1)), c, o == null ? '' : gO(o)); // zwei Flügel, in der Mitte bleibt der Blick auf den Zug frei
  s += dach(0, 30, D + 7, D, '#dbe7ee', l ? null : 0.9) + dach(74, 99, D, D + 7, '#ffffff', l ? 0.72 : 0.5) + K.ln('#1f5fb4', 1.5, P(-1, 99, D + 7), P(101, 99, D + 7)); if (l) s += dach(30, 74, D, D, gl, 0.22) + [1, 34, 67, 100].map(u => K.ln('#ffffff', 1, P(u, 0, D + 7), P(u, 30, D), P(u, 74, D), P(u, 99, D + 7))).join('');
  if (l > 1) s += [16, 50, 84].map(u => stHeb(D + 5, K.bush(...P(u, 8).slice(0, 2), 0.8, '#ffd84d'))).join('') + gP(stPo(P(4, 4, D + 7), P(96, 4, D + 7), P(96, 22, D + 3), P(4, 22, D + 3)), '#2b4f8c', gO(0.85));
  return s;
}
function ubKarte(q, e) { // die Station so, wie sie auf diesem Feld steht, sonst null
  const x = e[1], y = e[2]; if (stU(x, y) !== 'h') return null; const K = stKit(q, 0), N = uNach(x, y), ax = N.length && N.every(i => i & 1) ? 1 : 0, o = ' transform="translate(' + gn(-stX(x * 100, y * 100)) + ' ' + gn(-stY(x * 100, y * 100)) + ')"', sw = stBoard().sw, V = nzWege(N).map(w => nzKurve(x, y, w, t => uHoch(x, y, w[0], w[1], t))), E = (N.length ? N.length === 1 ? [(N[0] + 2) % 4] : [] : [0, 2]).map(i => uEnde(K, x, y, i, sw)), T = s => '<g' + o + '>' + s + '</g>';
  return gsTint(ubOben(K, stKitU(K), stLv(e), ax, uGrp(x, y, o), [T(V.map(P => (sw ? swWeg(P, K) : uGleis(P, K))).join('') + E.map(p => p[0]).join('')), T(E.map(p => p[1]).join(''))], !gsCalm()), q.k);
}
// --- Bahnhof mit Anschluss. K.bhG: Gleis am Bahnsteig und die Gruppe für die echten Züge statt des gemalten, K.bhU: Treppe und Schild der U-Bahn
const bhEin = K => { // offener Abgang mit Glas ringsum und blauem Rand, der Zug endet links davon
  const g = K.lit ? 'rgb(255,226,150)' : '#a9d3e6', b = '#1f5fb4', a = 157, e = 195; let s = K.box(a, e, 55, 67, 0, 3, '#f4f1ea') + K.gr(a + 2, e - 1, 56.5, 65.5, '#1b2230', 3.1); for (let i = 0; i < 7; i++) s += K.gr(e - 5 - i * 4.4, e - 1.8 - i * 4.4, 57, 65, mix('#e9ecef', '#1b2230', i * 0.14), 3.3);
  return s + (K.lit ? gE(stX(a + 9, 61), stY(a + 9, 61, 4), 5, 3, 'rgb(255,214,130)', gO(0.55)) : '') + K.ln('#f2c02e', 0.8, [e - 1, 57, 3.4], [e - 1, 65, 3.4]) + gP(stPo([a, 55, 3], [e - 6, 55, 3], [e - 6, 55, 13], [a, 55, 13]), g, gO(0.45)) + gP(stPo([a, 67, 3], [e - 6, 67, 3], [e - 6, 67, 13], [a, 67, 13]), g, gO(0.42)) + K.ln(b, 1.5, [a, 55, 13], [e - 6, 55, 13]) + K.ln(b, 1.5, [a, 55, 13], [a, 67, 13], [e - 6, 67, 13]) + [[e - 6, 55], [e - 6, 67], [a, 67]].map(p => K.ln('#4c5566', 0.9, [...p, 3], [...p, 13])).join(''); // K.bhS, das Schild, steht vor den Dächern und hinter dem Zug. Gespiegelt ist das U dasselbe
};
function bhKarte(q, e) {
  const gl = bhAm(e), u = uHalt(e); if (!gl && !u) return null; const r = e[3] & 1, K = stKit(q, e[3]), ox = stX(e[1] * 100, e[2] * 100), oy = stY(e[1] * 100, e[2] * 100); if (u) { K.bhU = bhEin(K); K.bhS = uSchild(K, 200, 54, 23); }
  if (gl) { let d = ''; for (let x = 6; x < 200; x += 12.5) d += 'M' + sP(x, 69) + 'L' + sP(x, 95); const B = [0, 1].map(k => [e[1] + (k && !r ? 1 : 0), e[2] + (k && r ? 1 : 0)]), auf = B.map((b, k) => !glNach(...b).includes(r + (k ? 2 : 0))), bock = k => (auf[k] ? prell(K, k ? 194 : 6, 82, 0, k ? 2 : 0) : ''); K.bhG = K.gr(0, 200, 66, 100, K.W ? '#e3e7ea' : '#a89c8c') + gL(d, K.W ? '#8d7c68' : '#77604a', 1.5) + [74, 90].map(y => K.ln('#8b95a5', 1, [0, y, 1], [200, y, 1])).join('') + bock(0); K.bhL = gsCalm() ? '' : '<g class="zgl" data-a="bahn" data-x="0"></g>'; K.bhZ = '<g class="ubg" data-g="' + e[1] + ',' + e[2] + '" transform="' + (r ? 'scale(-1 1) ' : '') + 'translate(' + gn(-ox) + ' ' + gn(-oy) + ')"></g>' + bock(1); }
  let s = stBau('bahn', K, '', e[3], stLv(e)); const t = gsTint(s, q.k); return r ? '<g transform="scale(-1 1)">' + t + '</g>' : t;
}
function bhSteig(g, X, Y) { // steht jemand hier zwischen Bahnhof und Gleis? Dann die Gruppe der Züge, sonst null
  if (g.bhz === undefined) g.bhz = g.querySelector('.ubg[data-g]'); const e = g.bhz && stBoard().p[+g.dataset.i]; if (!e || e[0] !== 'bahn') return null;
  const s = Y / SB, d = X / SA, x = (s + d) / 2 - e[1] * 100, y = (s - d) / 2 - e[2] * 100, [u, v] = e[3] & 1 ? [y, x] : [x, y]; return u > -5 && u < 210 && v > 0 && v < 78 ? g.bhz : null;
}
STD.ubahn = K => ubUnten(K, stKitU(K), 0); STU.ubahn = {t: ['Aufzug und Fahrradständer', 'Gläserne Halle mit Garten und Solardach'], d: (K, U, c, r, l) => ubUnten(K, U, l)};
STREI.ubahn = 110; STBER[5][1].push('ubahn'); PAF.ubahn = 3;
// --- Kachelbilder
const nzThumbs = {};
function nzThumb(id) {
  if (nzThumbs[id]) return nzThumbs[id]; const q = stQ0('day', 'summer'), K = stKit(q, 0), B = stBoard(), alt = [B.t, B.u, B.b, B.sw]; let s = '', b;
  try {
    B.t = {}; B.u = {}; B.b = []; delete B.sw;
    if (id === 'g') { B.t = {'3,3': 'g', '4,3': 'g', '5,3': 'g'}; s = gP(stRe(300, 600, 300, 400), '#8fc672') + [3, 4, 5].map(x => glStueck(nzKurve(x, 3, [0, 2]), 0, 0)).join(''); b = [0, 101, 134, 80]; }
    else if (id === 'u') { const P = [[310, 350, 0], [590, 350, 0]]; s = gP(stPo([300, 300, 0], [600, 300, 0], [600, 400, 0], [300, 400, 0]), '#8fc672') + gP(stPo([300, 400, 0], [600, 400, 0], [600, 400, -62], [300, 400, -62]), '#b98a5c') + gP(stPo([600, 400, 0], [600, 300, 0], [600, 300, -62], [600, 400, -62]), '#9a6f47') + gP(stPo([312, 400, -14], [600, 400, -14], [600, 400, -50], [312, 400, -50]), '#2c3546') + zgWagen(0, 'u', [430, 404, -44], 0, null, null, 0, 2) + zgWagen(0, 'u', [480, 404, -44], 0, null, null, 0, 1) + uSchild(K, 560, 380, 26); b = [0, 84, 134, 124]; }
    else if (id === 'h' || id === 'sw') { B.u = {'3,3': 'h', '4,3': 'h', '5,3': 'h'}; if (id === 'sw') B.sw = 1; s = gP(stRe(300, 600, 300, 400), '#8fc672') + [3, 4, 5].map(x => uhBild(K, x, 3)).join('').replace(/<g class="ubg" data-u="(\d),3"><\/g>/g, (a, x) => (x === '4' ? zgWagen(0, id === 'sw' ? 'sw' : 'u', [425, 350, ZH], 0, null, null, 0, 2) + zgWagen(0, id === 'sw' ? 'sw' : 'u', [475, 350, ZH], 0, null, null, 0, 1) : '')); b = [0, 78, 134, 104]; }
    else { B.t = {'4,2': 'g', '4,3': 'g', '4,4': 'g'}; B.b = [[id, 2, 3, 0, 5]]; s = gP(stRe(200, 700, 300, 400), '#8fc672') + gP(stRe(400, 500, 250, 450), '#8fc672') + [2, 3, 4].map(y => glStueck(nzKurve(4, y, [1, 3]), 0, 0)).join('') + brBild(K, B.b[0], 0); b = [-34, 78, 198, 104]; }
  } finally { [['t', alt[0]], ['u', alt[1]], ['b', alt[2]], ['sw', alt[3]]].forEach(([k, v]) => { if (v === undefined) delete B[k]; else B[k] = v; }); }
  return (nzThumbs[id] = '<svg viewBox="' + b.map(gn).join(' ') + '" focusable="false">' + s.replace(/hg-/g, 'gt-').replace(/ (?:class|data-[a-z]+)="[^"]*"/g, '') + '</svg>');
}
// --- Strecken unter der Erde: nur sichtbar, solange man daran baut oder eine Station gewählt ist
const uPlan = () => ui.sb === 'u' || ui.sb === 'h' || ui.sb === 'x' || (ui.sg && ui.sg.id === 'ubahn') || (ui.sp >= 0 && stBoard().p[ui.sp] && ['ubahn', 'bahn'].includes(stBoard().p[ui.sp][0]));
function uLinien() {
  let d = '', e = ''; Object.entries(stBoard().u || {}).forEach(([k, v]) => { const [x, y] = k.split(',').map(Number), N = uNach(x, y), s = nzWege(N).map(w => nzLin(nzKurve(x, y, w))).join(''); if (v === 'u') d += s; else e += s; });
  return gL(d, '#ffffff', 9, gO(0.75)) + gL(d, '#1f5fb4', 5.5) + gL(d, '#ffffff', 1.2, ' stroke-dasharray="4 4"') + gL(e, '#ffffff', 7, gO(0.7)) + gL(e, '#e0a11b', 4) + stBoard().p.map(q => uHalt(q) || (q[0] === 'ubahn' ? [q[1], q[2]] : null)).filter(Boolean).map(q => gE(stX(q[0] * 100 + 50, q[1] * 100 + 50), stY(q[0] * 100 + 50, q[1] * 100 + 50), 9, 5.5, '#ffffff', ' stroke="#1f5fb4" stroke-width="2.4"')).join('');
}
// --- Anschluss: Ein Bahnhof braucht Gleise bis an den Stadtrand, eine Station eine zweite auf derselben Strecke. Dann zählt sie mehr
const nzSuche = (S0, nach) => { const da = new Set(S0.map(p => p.join())), L = S0.slice(); while (L.length) { const [x, y] = L.pop(); nach(x, y).forEach(i => { const p = [x + STDI[i][0], y + STDI[i][1]], k = p.join(); if (!da.has(k)) { da.add(k); L.push(p); } }); } return da; };
const bhFelder = e => { const F = stFelder(stIt(e[0]), e[1], e[2], e[3]), s = new Set(F), L = {}; F.forEach(k => { const [x, y] = k.split(',').map(Number); STDI.forEach(d => { const n = (x + d[0]) + ',' + (y + d[1]); if (!s.has(n) && stGleis(stAt(x + d[0], y + d[1]))) L[n] = 1; }); }); return Object.keys(L); };
const uHalt = e => { if (e[0] === 'ubahn') return stU(e[1], e[2]) ? [e[1], e[2]] : null; if (e[0] !== 'bahn') return null; const k = stFelder(stIt(e[0]), e[1], e[2], e[3]).find(k => stU(...k.split(',').map(Number)) === 'u'); return k ? k.split(',').map(Number) : null; }; // auf diesem Feld hält die U-Bahn
const uVerb = e => { const h = uHalt(e); if (!h) return false; const da = nzSuche([h], uNach); return stBoard().p.some(q => { const z = q !== e && uHalt(q); return z && da.has(z.join()); }); };
const bhFern = e => { const da = nzSuche([[STN, stGlY()]], glNach); return [...stFelder(stIt(e[0]), e[1], e[2], e[3]), ...bhFelder(e)].some(k => da.has(k)); };
const nzAnschluss = e => (e[0] === 'bahn' ? bhFern(e) : e[0] === 'ubahn' && uVerb(e));
const nzMehr = e => (e[0] === 'bahn' ? 1 + (bhFern(e) ? 0.5 : 0) + (uVerb(e) ? 0.5 : 0) : e[0] === 'ubahn' && uVerb(e) ? (stBoard().sw ? 2 : 1.5) : 1);
const nzText = e => (e[0] === 'bahn' ? (bhFern(e) ? 'Hier halten Züge, das bringt die Hälfte mehr Leute.' : 'Leg Gleise vom rechten Stadtrand bis an ein Ende des Bahnsteigs, dann fahren die Züge direkt in den Bahnhof.') + (uVerb(e) ? ' Auch die U-Bahn hält hier, das bringt noch einmal so viel.' : uHalt(e) ? ' Die U-Bahn-Strecke liegt schon darunter, es fehlt noch eine zweite Station.' : ' Für die U-Bahn legst du eine Strecke unter dem Bahnhof hindurch.') : e[0] === 'ubahn' ? (nzAnschluss(e) ? (stBoard().sw ? 'Hier hält die Schwebebahn, die Station reicht für doppelt so viele Leute.' : 'Angeschlossen: Hier hält die U-Bahn, die Station reicht für die Hälfte mehr Leute.') : stU(e[1], e[2]) ? 'Die Strecke liegt schon. Es fehlt noch eine zweite Station.' : 'Hier fehlt noch die Strecke. Leg sie unter die Erde oder auf Stützen, direkt unter der Station durch.') : '');
// --- Ausbau zur Schwebebahn
const swGeht = () => stBoard().p.some(uVerb), SWI = LI('<path d="M6 4h12a3 3 0 0 1 3 3v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a3 3 0 0 1 3-3ZM3 9h18M9 4v5M15 4v5M2 20.500h20M7 17.300h1M11.500 17.300h1M16 17.300h1"/>');
function swKachel() { const da = stBoard().sw, sh = SWPREIS > stBalance(); return '<button type="button" class="gstile ' + (da ? 'is-own' : sh || !swGeht() ? 'is-short' : 'is-can') + '" data-act="c-schw" data-it="sw"><span class="gsth" aria-hidden="true">' + nzThumb('sw') + '</span><b>Schwebe&shy;bahn</b><span class="gst' + (da ? ' gow' : sh ? ' short' : ' can') + '">' + (da ? 'fährt schon' : STDAY + tsd(SWPREIS) + '<span class="vh"> Freundschaftstaler</span>') + '</span></button>'; }
function swDlg() {
  const da = stBoard().sw, g = swGeht(), sh = SWPREIS - stBalance(), bild = (id, t) => '<figure>' + nzThumb(id) + '<figcaption>' + t + '</figcaption></figure>';
  dlg('<p class="kick">' + esc(stBoard().n) + '</p><h2 id="dlg-h">' + (da ? 'Deine Schwebebahn' : 'U-Bahn zur Schwebebahn ausbauen') + '</h2><div class="swvor">' + (da ? bild('sw', 'Schwebebahn') : bild('h', 'Jetzt') + bild('sw', 'Schwebebahn')) + '</div><p>Über der Erde schweben die Wagen dann auf Magneten über einem schlanken weißen Fahrweg, ganz ohne Räder und fast lautlos. Was unter der Erde liegt, bleibt dort. Strecken und Stationen behältst du.</p><ul class="eriu"><li>Jede angeschlossene Station reicht für doppelt so viele Leute, mit der U-Bahn nur für die Hälfte mehr.</li><li>Neue Strecken auf Stützen werden gleich als Schwebebahn gebaut.</li></ul>' +
    (da ? '' : !g ? '<p><b>Vorher brauchst du zwei Stationen, die eine Strecke verbindet.</b></p>' : sh > 0 ? '<p><b>' + stLack(sh, false) + '</b></p>' : '') + '<div class="dacts">' + (da ? '' : '<button type="button" class="btn pri" data-act="c-schwk"' + (!g || sh > 0 ? ' disabled' : '') + '>Für ' + tsd(SWPREIS) + ' Freundschaftstaler ausbauen</button>') + '<button type="button" class="btn ' + (da ? 'pri' : 'ghost') + '" data-act="close">Zur Stadt</button></div>');
}
function swKauf() {
  if (stBoard().sw || !swGeht() || stBalance() < SWPREIS) return swDlg(); if (cityShared()) { closeDlg(); return citySend('schwebe', 1); } closeDlg(); stBoard().sw = 1; stBook(-SWPREIS, 'Schwebebahn'); save(); render(); stFoc();
  toast('Aus der U-Bahn ist eine Schwebebahn geworden.', 'Rückgängig', () => { if (!stBoard().sw) return; delete stBoard().sw; stRefund(SWPREIS, 'Schwebebahn'); save(); render(); });
}
// --- Ein Feld antippen: was dort oben liegt, kommt zuerst
const nzTipp = (x, y) => { const g = document.elementsFromPoint(x, y).map(e => e.closest && e.closest('#gsstage .gsw:not(.gsold) .stnz')).find(Boolean); return g ? g.dataset.k : ''; };
function nzKarte(k) {
  const [x, y] = k.split(',').map(Number), B = brAt(x, y), c = stAt(x, y);
  if (B) return {n: STM[B.art].n, w: B.art, t: (B.art === 'c' ? 'Räder und Fußgänger fahren und gehen hier über alles hinweg.' : 'Autos, Räder und Fußgänger kommen hier über alles hinweg.') + ' Sie ist ' + stFeld(B.b[4]) + ' lang. Beim Wegräumen kommt sie ganz in den Bauhof.'};
  if (stU(x, y) === 'h') { const sw = stBoard().sw; return {n: sw ? 'Schwebebahn' : uRampe(x, y) ? 'Rampe der U-Bahn' : 'U-Bahn auf Stützen', w: 'h', t: swGeht() ? '' : 'Damit sie fährt, braucht die Strecke zwei Stationen.', go: sw ? '' : '<button type="button" class="btn pri gsgo" data-act="c-schw"><span>Zur Schwebebahn</span><i>' + STDAY + tsd(SWPREIS) + '</i></button>'}; }
  if (stGleis(c)) return {n: stRd(c) ? 'Bahnübergang' : stKa(c) ? 'Eisenbahnbrücke' : 'Gleis', w: 'g', t: stRd(c) ? 'Kommt ein Zug, schließen sich die Schranken und alle warten.' : ''}; return null;
}
