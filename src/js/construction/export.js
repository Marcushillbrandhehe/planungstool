// Foto holen. Ist es noch nicht fertig, steht solange das vorige da
function voFoto(art, k, se) {
  const m = voMasz(art), key = [art, k, se, voVer()].join('-'); let f = voFo[key];
  if (!f) { f = voFo[key] = {key, art, url: '', n: voVn}; Object.values(voFo).forEach(o => { if (o.n !== voVn && o.url && voFl0[o.art] !== o) { delete voFo[o.key]; if (o.url.startsWith('blob:')) URL.revokeObjectURL(o.url); } }); setTimeout(() => voEntw(f, art, k, se, m), 0); }
  return {m, key, url: f.url || (voFl0[art] && voFl0[art].url) || ''};
}
function voFertig(f, url) { f.url = url; voFl0[f.art] = f; document.querySelectorAll('image[data-vof="' + f.key + '"]').forEach(e => e.setAttribute('href', url)); }
function voEntw(f, art, k, se, m) {
  if (!voOk() || f.n !== voVn) { delete voFo[f.key]; return; }
  let u = ''; try { const h = document.createElement('div'); h.innerHTML = voFotoSvg(art, k, se, m); const e = h.firstChild, g = art === 'v' ? 2.2 * Math.max(1, Math.min(1.4, (devicePixelRatio || 1) / 1.5)) * m.s : 8 * m.s, q = Math.min(g, 2600 / m.w, 2000 / m.h); e.setAttribute('width', Math.round(m.w * q)); e.setAttribute('height', Math.round(m.h * q)); u = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(e)); } catch (x) { delete voFo[f.key]; return; }
  const i = new Image(); i.onerror = () => { voKein = true; HO.k = ''; if (!voNow()) render(); }; i.onload = () => {
    try { const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); c.toBlob(b => { if (!b) { voFertig(f, u); return; } const v = URL.createObjectURL(b), t = new Image(); t.onload = () => { f.im = t; voFertig(f, v); }; t.onerror = () => { URL.revokeObjectURL(v); voFertig(f, c.toDataURL('image/png')); }; t.src = v; }); } catch (x) { voFertig(f, u); }
  }; i.src = u;
}
const voFotoB = f => '<image class="vof" data-vof="' + f.key + '" x="' + gn(f.m.x) + '" y="' + gn(f.m.y) + '" width="' + gn(f.m.w) + '" height="' + gn(f.m.h) + '" preserveAspectRatio="none" pointer-events="none"' + (f.url ? ' href="' + f.url + '"' : '') + '/>';
// --- Bild von vorn. Was es von oben gibt oder nur am bisherigen Haus hängt, fällt hier weg. Tiere, Himmel, Burg und Mühle bleiben
const VOWEG = ['fund', 'walls', 'roof', 'door', 'win', 'chim', 'solar', 'boxes', 'dormer', 'lights', 'moonfl', 'owl', 'treeh', 'tree', 'bird', 'veg', 'path', 'pond', 'ducks', 'hedge', 'fence', 'heck', 'flowers', 'bench', 'lamp', 'fount', 'gnome', 'arch', 'scope', 'tower'];
// Beim Aufstellen, beim Gestalten und bei der Vorschau eines solchen Teils zeigt das Bild das bisherige Haus
const voVornJa = sel => voEig() && !ui.arr && !ui.gnew && !(sel && (sel.part || (sel.it && VOWEG.includes(sel.id)))) && !TUT.el;
function voVorn(P) {
  const own = Object.assign({}, P.own); VOWEG.forEach(k => { delete own[k]; });
  return Object.assign({}, P, {own, eig: voVer(), turm: !!P.own.tower, vp: (P.vp || []).map(e => [e[0], e[1], Math.round(404 + Math.max(0, Math.min(1, (e[2] - 343) / 113)) * 50), ...e.slice(3)])});
}
function voVornB(q) { const f = voFoto('v', q.k, q.se), m = f.m, T = q.P.turm ? '<g transform="translate(332 86) scale(.72)">' + gsTint(GPART.tower(q), q.k) + '</g>' : ''; return T + '<g transform="translate(' + gn(m.X) + ' ' + gn(m.Y) + ') scale(' + m.s.toFixed(4) + ')">' + voFotoB(f) + '</g>'; }
// Mitte der Haustür im Bild von vorn, sonst die Mitte des Hauses
function voTuerP() { const m = voMasz('v'), W = Object.entries(S.vo.w).filter(([k, e]) => e[3] === 'tuer' && k[0] === '0' && k.endsWith(',0')).map(([k]) => voZ(k)).sort((a, b) => b[2] - a[2])[0], c = [...voRaum().inn[0]].map(voZ), p = W ? [W[1] + 0.5, W[2]] : c.length ? [c.reduce((n, q) => n + q[0], 0) / c.length + 0.5, Math.max(...c.map(q => q[1])) + 1] : null; return p && [m.X + m.s * 100 * (m.j[0] * p[0] - m.j[1] * p[1]), m.Y + m.s * (m.j[3] * p[1] * 100 - IC * 110)]; }
// --- Stadt: dasselbe Grundstück auf der Karte. Tiere und Sammelstücke suchen sich die nächste freie Stelle
function voStHof(K, P, s, h) {
  const f = voFoto('s', K.q.k, K.q.se), k = f.m.s * 2, b = S.vo.b, ox = 100 - (b[0] + b[2]) * 50 * k, oy = 196 - b[3] * 100 * k, {o, stueck, licht, VP, vz} = h, kl = Math.max(0.55, Math.min(1, 19 / Math.max(b[2] - b[0], b[3] - b[1]))), at = (x, y, z, m, ...t) => h.at(x, y, z, z ? m : m * kl, ...t), teil = (id, x, y, z, m, ...t) => h.teil(id, x, y, z, z ? m : m * kl, ...t), R = voRaum(); // auf großem Grund sind auch die Tiere kleiner
  const U = (x, y) => [(x - ox) / k, (y - oy) / k], zu = []; R.inn[0].forEach(c => { const [x, y] = voZ(c); zu.push([x * 100, x * 100 + 100, y * 100, y * 100 + 100]); }); Object.entries(S.vo.f).forEach(([c, id]) => { if (c[0] === '0' && voNass(id)) { const [, x, y] = voZ(c); zu.push([x * 100, x * 100 + 100, y * 100, y * 100 + 100]); } }); Object.keys(S.vo.w).forEach(c => { const [l, x, y, d] = voZ(c); if (!l) zu.push(voWb(x, y, d)); }); S.vo.o.forEach(e => { const it = voIt(e[0]); if (!e[1] && it && it.t === 'b' && !it.luft) zu.push(voBx(e)); });
  // frei heißt: r Einheiten Platz ringsum, und nichts Hohes verdeckt die Stelle
  const platz = (x, y, r) => { let be = null; for (let i = 0; i < 26; i++) for (let j = 0; j < 26; j++) { const a = 9 + i * 7.2, c = 9 + j * 7.2, d = Math.hypot(a - x, c - y); if (be && d >= be[2]) continue; if (a - r < 5 || c - r < 5 || a + r > 195 || c + r > 195) continue; const p = U(a - r, c - r), q = U(a + r, c + r); if (zu.some(z => p[0] < z[1] && q[0] > z[0] && p[1] < z[3] && q[1] > z[2])) continue; be = [a, c, d]; } if (be) { const p = U(be[0] - r * 0.6, be[1] - r * 0.6), q = U(be[0] + r * 0.6, be[1] + r * 0.6); zu.push([p[0], q[0], p[1], q[1]]); } return be; };
  const D = [], add = (x, y, r, fn) => { const p = platz(x, y, r); if (p) D.push([p[0] + p[1], fn(p[0], p[1])]); };
  if (o('castle')) add(176, 22, 12, (x, y) => teil('castle', x, y, 0, 0.24, 700, 266)); if (o('mill')) add(20, 40, 8, (x, y) => teil('mill', x, y, 0, 0.36, 31, 306) + at(x, y, 0, 0.36, 31, 306, stWing)); if (o('tower')) add(170, 56, 9, (x, y) => at(x, y, 0, 0.16, 562, 334, stFarb(GPART.tower(h.Q).replace(/^<[^>]+>/, ''), h.Q, K.lit)));
  if (o('dog')) add(170, 180, 10, (x, y) => (o('dog2') ? at(x, y, 0, 0.19, HU2.x, HU2.y, stFarb(gsHut2(h.Q), h.Q, K.lit)) : at(x, y, 0, 0.19, 736, 404, stFarb(gsHut(h.Q), h.Q, K.lit))));
  if (o('dog')) add(128, 184, 6, (x, y) => at(x, y, 0, 0.19 * GHU.b, 0, 0, stFarb(gShadow(-1, -1, 28, 5, 1) + huSit(h.Q), h.Q, K.lit))); if (o('dog2')) add(104, 150, 7, (x, y) => at(x, y, 0, 0.17, ...GGO.h, stFarb(GPART.dog2(h.Q), h.Q, K.lit))); if (o('cat')) add(61, 130, 6, (x, y) => teil('cat', x, y, 0, 0.17, 214, 353));
  if (o('wurf')) add(172, 150, 7, (x, y) => at(x, y, 0, 0.22, ...wuO(h.Q), stFarb(wuBau(h.Q) + wuOben(h.Q, wuAn()), h.Q))); if (o('scope')) add(172, 124, 7, (x, y) => teil('scope', x, y, 0, 0.18, 566, 344));
  (P.mh ? hills(P) : []).forEach(z => { const p = stHP(MZ[z].x, MZ[z].y); add(p[0], p[1], 7, (x, y) => gE(stX(x, y), stY(x, y), 6.4, 2.6, '#5b4030') + gP('M' + gn(stX(x, y) - 5.4) + ' ' + gn(stY(x, y)) + 'q1.6-6.2 5.4-6.4t5.4 6.4z', '#7a573f')); });
  (P.ho ? holes(P) : []).forEach((z, i) => { const p = stHP(...BZ[z].h); add(p[0], p[1], 12, (x, y) => '<g class="sthl">' + gE(stX(x, y), stY(x, y), 9.4, 4.6, '#8a6244') + gE(stX(x, y), stY(x, y) + 0.3, 7, 3.1, '#3a281c') + '</g>' + (i ? '' : at(x - 8, y + 8, 0, 0.27, 0, 0, '<g class="stsau">' + boar(h.Q, 6) + '</g>'))); });
  VP.forEach(v => add(v.p[0], v.p[1], 5, (x, y) => stueck(v.e.r, x, y, 0, 8)));
  // Umriss zum Antippen, das Foto selbst fängt keine Tipps ab
  const [X0, Y0] = voSpan(R, ox, oy, k), T = R.inn.filter(q => q.size).length, um = X0 ? K.box(X0[0], X0[1], Y0[0], Y0[1], 0, (T * VOH + 90) * k, '#000000').replace(/fill="[^"]*"/g, 'fill="#000" fill-opacity="0"') : '';
  // Was hinter der Mitte des Hauses steht, kommt vor dem Foto dran und wird davon verdeckt
  const mi = X0 ? (X0[0] + X0[1] + Y0[0] + Y0[1]) / 2 : 0, lay = l => l.sort((a, c) => a[0] - c[0]).map(d => d[1]).join('');
  s += lay(D.filter(d => d[0] < mi)) + '<g transform="translate(' + sP(ox, oy, 0) + ') scale(' + (k / 2).toFixed(4) + ')">' + voFotoB(f) + '</g>' + um + lay(D.filter(d => d[0] >= mi));
  if (o('fly')) s += [[30, 170, 20], [62, 168, 32], [128, 176, 30], [176, 120, 34]].filter(() => K.lit).map(p => licht(...p, 5) + gC(stX(p[0], p[1]), stY(...p), 1, 'rgb(236,252,160)')).join('');
  if (vz) s += K.box(131, 149, 190, 199, 0, 11, '#d8cfbd') + stueck(P.vz, 140, 195, 11, 13);
  if (o('balloon')) s += '<g class="stfl">' + teil('balloon', 176, 60, 158, 0.42, 600, 91) + '</g>'; if (o('dragon')) s += '<g class="stfl b">' + teil('dragon', 34, 100, 150, 0.32, GDR.x, GDR.y) + '</g>';
  if (o('aurora') && K.lit) s += [['120,255,190', 0, 0.5], ['140,190,255', 7, 0.4], ['205,140,255', 13, 0.32]].map(a => gL('M-58 ' + gn(-34 - a[1]) + 'Q-30 ' + gn(-58 - a[1]) + ' 0 ' + gn(-42 - a[1]) + 'T58 ' + gn(-50 - a[1]), 'rgb(' + a[0] + ')', 6, gO(a[2]))).join('');
  return s;
}
function voSpan(R, ox, oy, k) { const c = [...R.inn[0]].map(voZ); if (!c.length) return ['', '']; const x = c.map(p => p[0] * 100), y = c.map(p => p[1] * 100); return [[ox + Math.min(...x) * k, ox + (Math.max(...x) + 100) * k], [oy + Math.min(...y) * k, oy + (Math.max(...y) + 100) * k]]; }
const voPinT = () => { const p = inOk() && voTuerP(); return p ? inPin().replace(/--x:[^;]*;--y:[^"]*"/, '--x:' + gn(p[0]) + ';--y:' + gn(p[1]) + '"') : ''; };
