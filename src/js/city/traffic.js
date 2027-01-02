// --- Leben auf den Wegen: Autos, Räder, Spaziergänger und Boote. Bei „Bewegung reduzieren“ stehen sie still
let stSim = [], stRaf = 0, stLast = 0;
const STCOL = ['#c65a50', '#5b8fbf', '#f2cf77', '#5fa278', '#eceae4', '#7f6bb0', '#e08b48'];
function stFahr(a, c, K) { // a Art. Vier Bilder, je Fahrtrichtung eins (wie STDI): 0 und 1 fahren im Bild nach oben und zeigen den Rücken, 2 und 3 kommen auf uns zu
  const vier = f => [0, 1, 2, 3].map(d => f(d & 1, d < 2 ? -1 : 1)); // ax entlang X oder Y, w vorwärts auf der Achse
  if (a === 's') return vier(ax => stCar(K, 0, 0, ax, c));
  if (a === 'k') return vier((ax, w) => { // Bug immer in Fahrtrichtung
    const p = (u, v, z) => (ax ? [v, u * w, z] : [u * w, v, z]), H = w > 0 ? K.pg(shade(c, 0.85), p(14, 8, -4), p(24, 0, -4), p(24, 0, 2), p(14, 8, 2)) : K.pg(c, p(14, 8, -4), p(24, 0, -4), p(24, 0, 2), p(14, 8, 2)) + K.pg(shade(c, 0.85), p(-22, 8, -4), p(-22, -8, -4), p(-22, -8, 2), p(-22, 8, 2)), [x0, x1] = w > 0 ? [-12, 6] : [-6, 12];
    return K.pg(c, p(-22, 8, -4), p(14, 8, -4), p(14, 8, 2), p(-22, 8, 2)) + H + K.pg('#f4f1ea', p(-22, -8, 2), p(14, -8, 2), p(24, 0, 2), p(14, 8, 2), p(-22, 8, 2)) + (ax ? K.box(-5, 5, x0, x1, 2, 12, '#fffdf6') : K.box(x0, x1, -5, 5, 2, 12, '#fffdf6'));
  });
  if (a === 'w') return vier(() => K.man(0, 0, c, STCOL.indexOf(c) % 2 ? '#eab98f' : '#7a4c30'));
  return vier((ax, w) => { // Rad: links und rechts gespiegelt. Fährt es nach oben, liegt das Vorderrad höher als das Hinterrad
    const P = (x, y) => gn(w > 0 ? x : -x) + ' ' + gn(w > 0 ? y : y - 0.56 * x), L = (f, d, ...q) => gL('M' + q.map(v => P(v[0], v[1])).join('L'), f, d), R = (x, y) => { const q = P(x, y).split(' ').map(Number); return gC(q[0], q[1], 1.9, 'none', ' stroke="#2f3644" stroke-width=".8"'); }, k = P(0.3, -12).split(' ').map(Number);
    return gE(0, 0, 4.4, 1.6, '#1d2a20', gO(0.22)) + '<g transform="scale(' + (ax ? -1 : 1) + ' 1)">' + R(-3.2, -2.6) + R(3.2, -0.8) + L('#3c4658', 0.8, [-3.2, -2.6], [-0.8, -5.4], [1.4, -1.6], [-3.2, -2.6]) + L('#3c4658', 0.8, [-0.8, -5.4], [2.4, -4.4], [3.2, -0.8]) + L('#3c4658', 1.3, [-0.8, -6.2], [0.6, -3.8], [0.4, -1.6]) + (w > 0 ? '' : L(c, 1.1, [-0.2, -9.4], [2.4, -5.6])) + L(c, 2.4, [-0.9, -6.4], [-0.2, -10]) + (w > 0 ? L(c, 1.1, [-0.2, -9.4], [2.4, -5.6]) : '') +
      gC(k[0], k[1], 1.7, '#eab98f') + (w > 0 ? gP('M' + gn(k[0] - 1.8) + ' ' + gn(k[1] - 0.2) + 'a1.9 1.9 0 0 1 3.7 0z', c) : gP('M' + gn(k[0] - 1.9) + ' ' + gn(k[1] + 0.7) + 'a1.95 1.95 0 1 1 3.8 0z', c)) + '</g>'; // von hinten sieht man vor allem den Helm
  });
}
const stBodenA = (a, x, y) => { if (x < 0 || y < 0 || x >= STN || y >= STN) return false; const c = stAt(x, y), r = stRd(c); return a === 'k' ? stKa(c) : a === 's' ? r === 's' : a === 'f' ? r === 'f' || r === 's' : r === 'w'; };
const stGehtA = (a, x, y) => { const B = a !== 'k' && brAt(x, y); return stBodenA(a, x, y) || !!(B && brDarf(B, a)); };
// Geht es vom Feld in Richtung i weiter? Auf einer Brücke nur längs, darunter nur quer hindurch, auf die Rampen nur von ihrem Ende
function stKante(a, x, y, i) {
  const X = x + STDI[i][0], Y = y + STDI[i][1]; if (a === 'k') return stBodenA(a, X, Y); const q = i & 1, A = brAt(x, y), B = brAt(X, Y), auf = B && B.a === q && brDarf(B, a);
  if (A && A.a === q) return brDarf(A, a) && (B && B.nr === A.nr ? true : B && (B.a === q || B.ra) ? !!auf : stBodenA(a, X, Y));
  if (A && (A.ra || !stBodenA(a, x, y))) return false; return B && (B.a === q || B.ra) ? !!auf : stBodenA(a, X, Y);
}
const stWohin = (a, x, y, d) => { const A = d == null || a === 'k' ? null : brAt(x, y); return STDI.map((_, i) => i).filter(i => stKante(a, x, y, i) && (!A || (i & 1) === (d & 1))); }; // d: woher, auf und unter Brücken geht es nur geradeaus
const STSP = {s: 0.62, f: 0.36, w: 0.13, k: 0.2}, STOFF = {s: 14, f: 20, w: 5, k: 0};
function stBeleb() { // so viele, wie die Wege hergeben; wer noch auf seinem Weg ist, bleibt
  const n = {s: 0, f: 0, w: 0, k: 0}, F = {s: [], f: [], w: [], k: []}; const roads=Object.entries(stBoard().t); (stBoard().b || []).forEach(b => { n[b[0] === 'c' ? 'f' : 's'] += b[4]; brKeys(b).forEach(k => { if (!stBoard().t[k]) roads.push([k, '']); }); }); roads.forEach(([k, c]) => { const [x, y] = k.split(',').map(Number), r = stRd(c); if (r) n[r]++; if (stKa(c)) n.k++; Object.keys(F).forEach(a => { if ((a !== 'f' || r === 'f' || !c || roads.length > 6) && stGehtA(a, x, y) && stWohin(a, x, y).length) F[a].push([x, y]); }); });
  const z = {s: Math.min(6, Math.ceil(n.s / 7)), f: Math.min(7, Math.ceil(n.f / 2.5) + (n.s > 5 ? 1 : 0)), w: Math.min(6, Math.ceil(n.w / 2.5)), k: n.k > 3 ? Math.min(3, Math.ceil(n.k / 9)) : 0};
  stSim = stSim.filter(v => (!vkIst(v) || stGehtA(v.a, ...vkZ(v))) && stGehtA(v.a, v.x, v.y) && stWohin(v.a, v.x, v.y).length && z[v.a]-- > 0 && (stWohin(v.a, v.x, v.y).includes(v.d) || (v.d = stWohin(v.a, v.x, v.y)[0], v.t = 0, true)));
  Object.keys(z).forEach(a => { for (; z[a] > 0 && F[a].length; z[a]--) { if (a === 's' || a === 'f') { const v = vkNeu(a, F[a]); if (v) stSim.push(v); continue; } const p = F[a][Math.floor(Math.random() * F[a].length)], w = stWohin(a, ...p), d = w[Math.floor(Math.random() * w.length)]; stSim.push({a, x: p[0], y: p[1], d, o: d, t: Math.random() * 0.9, c: STCOL[Math.floor(Math.random() * STCOL.length)], v: STSP[a] * (0.85 + Math.random() * 0.3)}); } });
  vkPlan();
}
const stSpur = (a, d) => { const o = STOFF[a]; return [[0, -o], [o, 0], [0, o], [-o, 0]][d]; }; // Rechtsverkehr
function stSetzF(v) { if (vkIst(v)) return vkSetz(v); const s = Math.min(1, v.t / 0.3), a = stSpur(v.a, v.o), b = stSpur(v.a, v.d), d = STDI[v.d], X = v.x * 100 + 50 + d[0] * v.t * 100 + a[0] + (b[0] - a[0]) * s, Y = v.y * 100 + 50 + d[1] * v.t * 100 + a[1] + (b[1] - a[1]) * s; if (!v.el) return; v.tf = X + Y; brSetz(v, X, Y, v.a === 'k' ? -11 : 0); if (v.ax !== v.d) { v.ax = v.d; v.el.innerHTML = v.b[v.d]; } }
// --- Verkehr (v52): Autos und Räder fahren hintereinander, warten an Kreuzungen und Autos überholen Räder mit Abstand auf der Gegenspur, wenn dort Platz ist
// Je Fahrzeug: x, y, d, t Abschnitt von Feldmitte zu Feldmitte, o woher, n wohin danach, s Tempo, q Abstand von der Straßenmitte nach rechts,
// fr freigegebenes Feld (Kreuzung, Kurve, Ende), ue Räder, die gerade überholt werden. Längen in Feldern
const VKL = {s: 0.15, f: 0.06}, VKH = 0.56, VKR = 0.4, VKB = 0.34, VKQ = -14; // halbe Länge, Haltelinie, Kreuzung geräumt, Bogen, Spur beim Überholen
let vkK = {}, vkSig = '';
const vkIst = v => v.a === 's' || v.a === 'f', vkAb = (a, b) => VKL[a.a] + VKL[b.a] + 0.07, vkZ = v => [v.x + STDI[v.d][0], v.y + STDI[v.d][1]];
function vkFeld(x, y) { // k Kreuzung oder Ende, g gerade durch
  const k = x + ',' + y; if (vkK[k]) return vkK[k]; const f = stWohin('f', x, y), bu = stGleis(stAt(x, y)) && !!stRd(stAt(x, y)), B = brAt(x, y); if (B && !B.ra) { const u = [0, 1].map(q => f.filter(i => (i & 1) === q).length), e = u.some(n => n === 1); return (vkK[k] = {id: k, k: e, g: !e}); } const z = bu || f.length !== 2 || (stGehtA('s', x, y) && stWohin('s', x, y).length < 2);
  return (vkK[k] = {id: k, k: z, bu, g: !z && (f[0] + 2) % 4 === f[1]});
}
function vkWahl(v, nicht) { const [x, y] = vkZ(v), b = (v.d + 2) % 4, w = stWohin(v.a, x, y, v.d), l = w.filter(i => i !== b && i !== nicht); return l.length ? l[Math.floor(Math.random() * l.length)] : b; }
const vkLinie = (v, x, y) => { const d = STDI[v.d]; return (d[0] ? y === v.y : x === v.x) ? (x - v.x) * d[0] + (y - v.y) * d[1] : null; }; // Felder voraus auf derselben Geraden
const vkVor = (v, u) => { const l = u.d === v.d ? vkLinie(v, u.x, u.y) : null; return l === null ? null : l + u.t - v.t; };
const vkGegen = (v, u) => { const l = u.d === (v.d + 2) % 4 ? vkLinie(v, u.x, u.y) : null; return l === null ? null : l - u.t - v.t; };
function vkNeu(a, F) { // ein freier Platz auf einem Abschnitt, sonst keiner
  for (let i = 0; i < 14; i++) {
    const p = F[Math.floor(Math.random() * F.length)], w = stWohin(a, ...p), d = w[Math.floor(Math.random() * w.length)], v = {a, x: p[0], y: p[1], d, o: d, t: VKR + Math.random() * (VKH - VKR), c: STCOL[Math.floor(Math.random() * STCOL.length)], v: STSP[a] * (0.85 + Math.random() * 0.3), q: STOFF[a], fr: '', w: 0, ue: null};
    if (stSim.some(u => vkIst(u) && u.x === v.x && u.y === v.y && u.d === d && Math.abs(u.t - v.t) < vkAb(u, v) + 0.03)) continue; v.s = v.v; v.n = vkWahl(v); return v;
  }
  return null;
}
function vkPlan() { // nach jeder Änderung an den Wegen
  const s = STN + JSON.stringify([stBoard().t, stBoard().b]); if (s === vkSig) return; vkSig = s; vkK = {};
  stSim.filter(vkIst).forEach(v => { const [x, y] = vkZ(v), A = vkFeld(v.x, v.y), B = vkFeld(x, y); if (!stWohin(v.a, x, y, v.d).includes(v.n)) v.n = vkWahl(v); v.fr = v.t < VKR && !A.g ? A.id : v.t > VKH && !B.g ? B.id : ''; });
}
function vkKreuzt(a, b, c, e) { // stören sich zwei Wege über ein Feld: a nach b und c nach e
  const r = (i, j) => (j - i + 4) % 4; if (a === c || r(a, b) === 2 || r(c, e) === 2 || b === e) return true;
  return r(a, c) === 2 ? r(a, b) === 3 || r(c, e) === 3 : !(r(a, b) === 1 && r(c, e) === 1);
}
function vkFrei(v, T) { // darf v über das nächste Feld?
  const [x, y] = vkZ(v), B = vkFeld(x, y), z = [x + STDI[v.n][0], y + STDI[v.n][1]], C = vkFeld(...z); if (B.bu && zgZu.has(B.id)) return false;
  return !T.some(u => {
    if (u === v) return false; if (u.x === v.x && u.y === v.y && u.d === v.d && u.t > v.t) return true; if (u.ue && u.d === (v.n + 2) % 4) { const l = vkLinie(u, x, y); if (l !== null && l - u.t > 0 && l - u.t < 7) return true; } // von dort kommt jemand auf unserer Spur
    if (!B.k) return false; const da = u.x === x && u.y === y; if (u.fr === B.id && vkKreuzt(v.d, v.n, da ? u.o : u.d, da ? u.d : u.n)) return true;
    return da && u.d === v.n && (C.k ? u.fr !== C.id : u.t < VKR + vkAb(u, v)); // Kreuzung freihalten
  });
}
function vkKurz(v, p) { // Strecke p voraus. Der Bogen nach rechts ist innen nur halb so lang
  const re = (a, b) => (b - a + 4) % 4 === 1, h = (a, b) => Math.max(0, Math.min(p, b - v.t) - Math.max(0, a - v.t)); return p - 0.55 * ((re(v.o, v.d) ? h(-VKB, VKB) : 0) + (re(v.d, v.n) ? h(1 - VKB, 1 + VKB) : 0));
}
function vkUeb(v, T) { // lohnt und passt das Überholen? Liefert die Räder, an denen es vorbeigeht
  const A = vkFeld(v.x, v.y); if (v.t < VKR && !A.g) return null; const V = T.map(u => [u === v ? null : vkVor(v, u), u]).filter(e => e[0] !== null && e[0] > -1.6).sort((a, b) => a[0] - b[0]);
  if (V.some(e => e[1].ue && e[0] < 1.6)) return null; const L = V.filter(e => e[0] > 0); if (!L.length || L[0][0] > 0.6) return null;
  const P = []; let m = 0; for (const [p, u] of L) { if (P.length && p - m > 0.7) break; if (u.a !== 'f' || P.length > 2) return null; P.push(u); m = p; } if (v.v < P[0].v * 1.05 || P.some(u => u.fr)) return null;
  let e = 1 - v.t, [x, y] = vkZ(v), n = 0; while (vkFeld(x, y).g && n++ < 5) { x += STDI[v.d][0]; y += STDI[v.d][1]; e++; }
  const E = vkFeld(x, y), vb = Math.max(...P.map(u => u.v)), r = m + vkAb(v, P[0]) + 0.06, z = r / (vkTp(v) - vb) + 0.75, D = r + vb * z, N = L[P.length]; if (D > e - (E.g ? 0 : 1 - VKH) || (N && D > N[0] - vkAb(v, N[1]))) return null;
  const b = (v.d + 2) % 4; return T.some(u => { const g = vkGegen(v, u); if (g !== null && g > -0.4 && g < (u.ue ? 8 : D + u.v * z + 0.4)) return true; if (u.fr !== E.id || u.n !== b || u.d === b) return false; const [zx, zy] = vkZ(u); return zx === x && zy === y; }) ? null : P;
}
const vkTp = v => Math.min(1.1, v.v * 1.65);
function vkTakt(dt) {
  const T = stSim.filter(vkIst);
  T.forEach(v => {
    const [bx, by] = vkZ(v), B = vkFeld(bx, by), A = vkFeld(v.x, v.y); if (v.fr === A.id && v.t > VKR) v.fr = '';
    if (v.ue) { v.ue = v.ue.filter(u => T.includes(u)); v.vb = !v.ue.some(u => { const p = vkVor(v, u); return p !== null && p > -vkAb(v, u) - 0.04; }); if (v.vb && v.q > 10) v.ue = null; } else if (v.a === 's' && v.q > 13) { v.ue = vkUeb(v, T); v.vb = false; }
    const zq = v.ue && !v.vb ? VKQ : STOFF[v.a], dq = zq - v.q; v.q += Math.sign(dq) * Math.min(Math.abs(dq), 58 * dt);
    let f = v.ue && !v.vb ? vkTp(v) : v.v, w = 9; if ((v.n !== v.d && v.t > 0.62) || (v.o !== v.d && v.t < 0.3)) f = Math.min(f, v.a === 's' ? 0.44 : 0.34);
    T.forEach(u => { // Abstand zu allen, die auf unserem Weg voraus sind
      if (u === v || (v.ue && v.ue.includes(u) && v.q < 4) || (u.ue && u.q < 4 && !(v.ue && v.q < 4))) return; const p = u.x === v.x && u.y === v.y && u.d === v.d ? u.t - v.t : u.x === bx && u.y === by && u.d === v.n ? 1 - v.t + u.t : 0; if (p <= 0) return; const g = Math.max(0, vkKurz(v, p) - vkAb(v, u) - (v.n !== v.d && v.t > 0.5 || v.o !== v.d && v.t < 0.4 ? 0.07 : 0)); f = Math.min(f, u.s + g * 2.2); w = Math.min(w, g);
    });
    if (!B.g && v.fr !== B.id && v.t > VKH - 0.24) { // Haltelinie
      if (v.t <= VKH + 0.001 && vkFrei(v, T)) { v.fr = B.id; v.w = 0; } else { const g = Math.max(0, VKH - v.t); f = Math.min(f, g * 2.6 + 0.02); w = Math.min(w, g); if (B.bu) v.w = 0; else if ((v.w += dt) > 6) { v.w = 0; v.n = vkWahl(v, v.n); } }
    }
    v.s = Math.max(0, v.s + Math.max(-3.2 * dt, Math.min(1.3 * dt, f - v.s))); const vor = Math.min(v.s * dt, w); if (vor < v.s * dt) v.s = vor / dt; v.t += vor;
    if (v.t >= 1) { v.x = bx; v.y = by; v.t -= 1; v.o = v.d; v.d = v.n; v.n = vkWahl(v); }
  });
  T.forEach(vkSetz); vkTiefe(T);
}
function vkOrt(v) { // Platz auf der Karte: gerade in der Spur, über Kreuzungen und Kurven im Bogen
  const R = d => STDI[(d + 1) % 4], hin = v.t > 1 - VKB && v.n !== v.d, her = v.t < VKB && v.o !== v.d, D = STDI[v.d], q = v.q; if (!hin && !her) { const r = R(v.d); return [v.x * 100 + 50 + D[0] * v.t * 100 + r[0] * q, v.y * 100 + 50 + D[1] * v.t * 100 + r[1] * q, v.d]; }
  const [mx, my] = hin ? vkZ(v) : [v.x, v.y], a = hin ? v.d : v.o, b = hin ? v.n : v.d, u = hin ? (v.t - 1 + VKB) / (2 * VKB) : (v.t + VKB) / (2 * VKB), i = 1 - u, l = VKB * 100, A = STDI[a], B = STDI[b], ra = R(a), rb = R(b);
  const k = j => { const m = [mx, my][j] * 100 + 50, p = m - A[j] * l + ra[j] * q, e = m + B[j] * l + rb[j] * q; if ((a + 2) % 4 === b) return i * i * i * p + 3 * i * i * u * (p + A[j] * 45) + 3 * i * u * u * (e + A[j] * 45) + u * u * u * e; return i * i * p + 2 * i * u * (m + (ra[j] + rb[j]) * q) + u * u * e; };
  return [k(0), k(1), (a + 2) % 4 === b && u > 0.32 && u < 0.68 ? (a + 3) % 4 : v.d];
}
function vkSetz(v) { const [X, Y, d] = vkOrt(v); v.tf = X + Y; v.X = X; v.Y = Y; if (!v.el) return; brSetz(v, X, Y, 0); if (v.ax !== d) { v.ax = d; v.el.innerHTML = v.b[d]; } }
function brSetz(v, X, Y, z) { // auf der Brücke gehört das Fahrzeug in deren Gruppe, sonst auf die Straße
  const L = v.a === 'k' ? null : brLage(v, X, Y), g = L && nzGruppe('[data-br="' + L.nr + '"]'), p = g || (v.a === 'k' ? v.el.parentNode : stLay('st-tr')); if (p && v.el.parentNode !== p) p.appendChild(v.el); if (g) { v.el.tf = v.tf; const n = v.el.previousSibling; if (n && n.tf > v.tf + 1) g.insertBefore(v.el, n); } v.el.setAttribute('transform', 'translate(' + (L ? sP(...L.p) : gn(stX(X, Y)) + ' ' + gn(stY(X, Y, z))) + ')');
}
function vkTiefe(T) { // wer weiter vorn fährt, liegt im Bild vorn
  const nah = (a, b) => Math.abs(a.X - b.X) + Math.abs(a.Y - b.Y) < 90 && b.tf - a.tf > 1, tr = stLay('st-tr'), L = T.concat(stZug.flatMap(z => z.W || [])).filter(v => v.el && v.el.parentNode === tr).sort((a, b) => a.tf - b.tf);
  if (!L.some((a, i) => L.slice(i + 1).some(b => nah(a, b) && b.el.compareDocumentPosition(a.el) & 4))) return;
  let z = L[0].el; L.forEach(v => { if (z.compareDocumentPosition(v.el) & 4) z = v.el; }); const m = document.createComment(''), g = z.parentNode; g.insertBefore(m, z.nextSibling); L.forEach(v => g.insertBefore(v.el, m)); m.remove();
}
function stKick() {
  cancelAnimationFrame(stRaf); stRaf = 0; if (!stNow() || document.hidden) return; const tr = stLay('st-tr'), bo = stLay('st-bo'); if (!tr || !bo || !stQ) return;
  // Nach dem Tabwechsel dieselben Fahrzeuge und ihre Positionen behalten.
  // Nur eine neue Kartenebene braucht eine vollständige Initialisierung.
  if(tr.dataset.motion===String(!gsCalm()))return stResume();
  tr.dataset.motion=String(!gsCalm());
  tr.replaceChildren();bo.replaceChildren();
  zgGr = {}; document.querySelectorAll('#gsstage .gsw:not(.gsold) :is(.ubg,.brg)').forEach(g => g.replaceChildren()); stBeleb(); const K = stKit(stQ.q, 0), kk = stQ.q.k + stQ.q.se;
  stSim.forEach(v => { if (v.kk !== kk) { v.kk = kk; v.b = stFahr(v.a, v.c, K).map(s => gsTint(s, stQ.q.k)); if (v.a === 's' && stQ.q.lit) v.b = v.b.map(s => s + gE(0, 0, 13, 7, 'url(#hg-stg)', gO(0.75))); } v.ax = -1; v.el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); (v.a === 'k' ? bo : tr).appendChild(v.el); stSetzF(v); });
  seeKick(); kiKick(); heKick(); lbKick(); tripKick(); visitKick(); zgKick(); stResume();
}
function stResume(){
  if (gsCalm() || !stLebt()) return; stLast = 0; stRaf = requestAnimationFrame(stLauf);
}
const stLebt = () => { const e = stSim.length ? stSim[0].el : (Object.values(seeL)[0] || Object.values(kiL)[0] || Object.values(heL)[0] || Object.values(lbL)[0] || {}).g; return stZug.some(z => z.el && z.el.some(g => g.isConnected)) || !!cityVisits?.street.isConnected || !!portTrip?.boat.isConnected || (!!e && e.isConnected); };
function stLauf(t) {
  stRaf = 0; if (!stNow() || document.hidden || !stLebt()) return; stRaf = requestAnimationFrame(stLauf); if (stLast && t - stLast < 30) return; const dt = stLast ? Math.min(0.12, (t - stLast) / 1000) : 0; stLast = t;
  vkTakt(dt); stSim.forEach(v => { if (vkIst(v)) return; if (v.a === 'w' && v.t > 0.4 && v.t < 0.5 && zgZu.has(vkZ(v).join())) return; v.t += v.v * dt; if (v.t >= 1) { v.x += STDI[v.d][0]; v.y += STDI[v.d][1]; v.t -= 1; const back = (v.d + 2) % 4, w = stWohin(v.a, v.x, v.y, v.d), l = w.filter(i => i !== back); v.o = v.d; v.d = l.length ? l[Math.floor(Math.random() * l.length)] : w.length ? back : v.d; if (!w.length) { v.x -= STDI[v.o][0]; v.y -= STDI[v.o][1]; v.d = (v.o + 2) % 4; } } stSetzF(v); }); seeTakt(dt); kiTakt(dt); heTakt(dt); lbTakt(dt); tripTick(dt); visitTick(dt); zgTakt(dt);
}
