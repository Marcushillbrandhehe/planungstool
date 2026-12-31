// Lämpchen der Lichterkette unter der Dachrinne
// Birnen der Lichterkette, q.G.lk: von x bis x in Höhe y
const glBirnen = q => { if (q.G.birnen) return q.G.birnen(); const [x0, x1, y] = q.G.lk, n = Math.max(3, Math.round((x1 - x0) / 44.2)), w = (x1 - x0) / n, L = []; for (let i = 0; i < n; i++) for (const t of [0.2, 0.5, 0.8]) L.push([x0 + (i + t) * w, y + 30 * (1 - t) * t]); return L; };
Object.assign(GPART, {
  path(q) {
    const W = q.win, r = gRnd(6); let s = '', a = '', b = '', c = '';
    const st = [[405, 349, 11, 3], [424, 352, 7, 2.4], [412, 360, 14, 3.6], [394, 366, 8, 2.8], [406, 374, 16, 4.2], [427, 377, 8, 3], [400, 389, 17, 4.8], [422, 394, 12, 4], [396, 405, 19, 5.4], [423, 411, 14, 4.6], [401, 424, 23, 6.2], [430, 431, 13, 5], [394, 444, 20, 6.4], [424, 449, 18, 5.4]];
    s += gP('M389 342C382 372 370 412 361 455H446C440 412 437 372 433 342Z', W ? '#d3deea' : '#d9cca9') + gL('M389 342C382 372 370 412 361 455M433 342C437 372 440 412 446 455', W ? '#b9c9da' : '#b3a47e', 1.6, gO(0.75));
    let g = ''; for (let i = 0; i < 70; i++) { const y = 344 + r() * 108, t = (y - 342) / 113, x = 389 - 28 * t + 3 + r() * (38 + 41 * t); g += 'M' + gn(x) + ' ' + gn(y) + 'h' + gn(0.4 + r() * 1.4); } s += gL(g, W ? '#a9bacb' : '#b8a981', 1.3, gO(0.8));
    st.forEach((p, i) => { a += gFlat(p[0], p[1] + 1.8, p[2], p[3], i + 31); b += gFlat(p[0], p[1], p[2], p[3], i + 31); if (W) c += 'M' + gn(p[0] - p[2] * 0.96) + ' ' + gn(p[1] - p[3] * 0.05) + 'q' + gn(p[2] * 0.2) + ' ' + gn(-p[3] * 1.15) + ' ' + gn(p[2]) + ' ' + gn(-p[3] * 1.05) + 't' + gn(p[2] * 0.8) + ' ' + gn(p[3] * 0.62) + 'q' + gn(-p[2] * 0.6) + ' ' + gn(-p[3] * 0.3) + ' ' + gn(-p[2] * 1.05) + ' ' + gn(-p[3] * 0.05) + 'z'; });
    s += gP(a, '#9d927c') + gP(b, 'url(#hg-stone)') + gP(b, 'none', ' stroke="#fffdf6" stroke-width=".7" stroke-opacity=".8"');
    let k = ''; st.forEach(p => { if (p[2] > 13) k += 'M' + gn(p[0] - p[2] * 0.45) + ' ' + gn(p[1] + p[3] * 0.3) + 'q' + gn(p[2] * 0.3) + ' -1.6 ' + gn(p[2] * 0.6) + ' 0'; });
    return s + gL(k, '#c4b9a2', 1, gO(0.9)) + (c ? gP(c, '#fff') : '');
  },
  tree(q) {
    const c = q.c; let s = gShadow(88, 343, 92, 12, 1); if (q.win) return s + baApfel(q);
    const trunk = gP('M112 344C120 336 121 306 118 268L138 266C136 300 139 332 150 343C140 341 136 344 131 346C126 342 120 343 112 344Z', '#8a5d38') + gP('M112 344C120 336 121 306 118 262Q123 280 124 300C126 320 126 334 121 343.4Z', '#6b4426', gO(0.7)) + gL('M131 280C130 296 132 312 135 326M127 300C126 312 127 322 125 332', '#6b4426', 1.3, gO(0.6));
    const arm = !q.o('bird') && !q.o('owl') ? '' : gL('M130 284C146 268 170 252 198 243', '#7b5130', 6) + gL('M132 281C148 265 172 250 196 241.6', '#9c6d45', 1.6, gO(0.8));
    s += trunk + arm;
    const sp = q.se === 'spring', L = sp ? ['#eea9c0', '#f8cbd9', '#fff1f5'] : c.leaf;
    s += gP(gBlob(126, 224, 66, 57, 14, 5), shade(L[0], sp ? 0.9 : 0.86)) + gP(gBlob(128, 219, 61, 51, 13, 6), L[0]);
    if (sp) s += gP(gLeaves(126, 226, 60, 50, 44, 27, 4), '#86c46f', gO(0.85));
    s += gP(gBlob(98, 234, 27, 22, 9, 9) + gBlob(146, 238, 27, 21, 9, 10) + gBlob(112, 200, 28, 23, 9, 11) + gBlob(152, 206, 26, 23, 9, 12), L[1]);
    s += gP(gBlob(158, 200, 16, 13, 8, 13) + gBlob(120, 191, 17, 11, 8, 14) + gBlob(152, 231, 14, 9, 7, 15) + gBlob(104, 226, 14, 9, 7, 16), L[2], gO(0.8));
    if (sp) {
      const r = gRnd(41); let a = '', b = '', d = '';
      for (let i = 0; i < 120; i++) { const t = r() * 6.283, z = Math.sqrt(r()), x = 126 + Math.cos(t) * 62 * z, y = 221 + Math.sin(t) * 52 * z, w = 2 + r() * 2; if (i % 4 === 0) a += gBlob(x, y, w, w * 0.94, 5, i); else b += gBlob(x, y, w, w * 0.94, 5, i); if (i % 2) d += 'M' + gn(x) + ' ' + gn(y) + 'h.01'; }
      s += gP(gLeaves(122, 226, 58, 48, 26, 29, 3.6), '#9ed17f') + gP(b, '#fff', gO(0.95)) + gP(a, '#f3a6bf') + gL(d, '#ea7fa3', 1.1);
      let f = ''; for (let i = 0; i < 34; i++) { const x = 56 + r() * 150, y = 337 + r() * 20; f += 'M' + gn(x) + ' ' + gn(y) + 'h' + gn(1 + r()); } s += gL(f, '#fbd0de', 2.2);
      return s;
    }
    s += gP(gLeaves(126, 222, 58, 49, 70, 17, 3.6), L[2], gO(0.65)) + gP(gLeaves(118, 232, 52, 42, 46, 18, 3.6), shade(L[0], 0.8), gO(0.45));
    const ap = q.se === 'summer' ? [[92, 236], [118, 210], [146, 222], [130, 250], [168, 214], [106, 188], [152, 192], [76, 214]] : [[92, 236], [146, 222], [130, 250], [106, 188]];
    s += ap.map(p => gC(p[0], p[1], 5.2, '#d9302f') + gC(p[0] + 1, p[1] + 0.8, 3.6, '#ec4a3f') + gC(p[0] + 1.4, p[1] - 1.6, 1.4, '#fff', gO(0.75)) + gL('M' + p[0] + ' ' + (p[1] - 4.6) + 'q.4-2.4 2-3', '#6b4426', 1.2)).join('');
    if (q.se === 'autumn') s += ['#c9551f', '#e58c2e', '#f2b93f'].map((f, i) => gP(gLeaves(112, 347, 74, 11, 20, 30 + i, 3.8), f)).join('') + gC(96, 350, 4.2, '#d9302f') + gC(97, 348.6, 1.2, '#fff', gO(0.7)) + gC(166, 346, 4, '#d9302f');
    return s;
  },
  bird(q) {
    let s = gL('M197 242V256', '#6b4a2b', 1.8) + gR(186.6, 265, 21, 20, '#e6ad4a') + gP('M186.6 265h5v20h-5z', '#b9822c') + gP('M183 267L197 253.6L211.4 267L208 269.4L197 259L186.4 269.4Z', '#b4533a') + gC(198.6, 274, 3.7, '#4a3420') + gL('M194.6 281h8.4', '#6b4a2b', 2) + gR(185.4, 284, 23.4, 2.6, '#8c5f2c', ' rx="1"');
    if (q.win) s += gP('M182 266.6C186 260 193 252 197 249.8C201 252 208.6 260 212.4 266.6Q208 266 205 262Q200 261 197 257Q193 262 189 262Q186 266.4 182 266.6Z', '#fff');
    if (q.k === 'day' || q.k === 'eve') {
      const b = {spring: ['#3b82c4', '#f6d25a', '#2c5f94'], summer: ['#3b82c4', '#f6d25a', '#2c5f94'], autumn: ['#8a6a4a', '#e07a3a', '#6b4f36'], winter: ['#8a6a4a', '#e2572f', '#6b4f36']}[q.se], y = q.win ? 246 : 250;
      s += '<g transform="translate(197 ' + (y - 2) + ')"><g class="gs-bird">' + gL('M-6 1.6L-13-1.4', b[2], 3) + gE(0, 0, 7.4, 5.6, b[0]) + gE(2.4, 1.6, 4.8, 3.9, b[1]) + gC(5.2, -4.4, 4.2, b[0]) + (q.se === 'spring' || q.se === 'summer' ? gP('M1.6-5a4.2 4.2 0 0 1 7.4-1.4l-3 .8z', b[2]) + gC(6.6, -3.2, 1.8, '#fff') : gC(6.4, -2.8, 2.6, b[1])) + gP('M9-4.8l4 1.2-4 1.2z', '#e9a13a') + gC(6.6, -5, 0.9, '#10151f') + gP('M-3.4-1.6q4-2.4 6 1q-3.4 3-6-1z', b[2]) + '</g></g>';
    }
    return s;
  },
  owl(q) {
    const x = 160, y = 252, day = q.k === 'day' || q.k === 'eve'; let s = gL('M136 276C146 269 158 266 178 266', q.win ? '#6a5143' : '#7b5130', 4.4);
    s += gL('M' + (x - 5) + ' ' + (y + 14) + 'h3.8M' + (x + 1.4) + ' ' + (y + 14) + 'h3.8', '#e0a526', 2.4) + gE(x, y, 11.4, 14.4, '#8b5e3c') + gE(x + 0.8, y + 4, 7.6, 9.6, '#d9b88f') + gL('M' + (x - 4) + ' ' + (y + 1) + 'l1.8 1.8 1.8-1.8M' + (x + 0.6) + ' ' + (y + 1) + 'l1.8 1.8 1.8-1.8M' + (x - 1.8) + ' ' + (y + 6) + 'l1.8 1.8 1.8-1.8', '#a07a4f', 1.1) + gP('M' + (x - 11) + ' ' + (y - 2) + 'q-3 9 4 14q1-8-1-15z', '#6f4a2d') + gP('M' + (x + 11) + ' ' + (y - 2) + 'q3 9-4 14q-1-8 1-15z', '#6f4a2d');
    s += gP('M' + (x - 9.6) + ' ' + (y - 9) + 'l1.4-9.6 5 6.4zM' + (x + 3.2) + ' ' + (y - 12.2) + 'l5-6.4 1.4 9.6z', '#8b5e3c') + gC(x - 4.6, y - 6.6, 5.2, '#f3e1c3') + gC(x + 4.6, y - 6.6, 5.2, '#f3e1c3') + gP('M' + (x - 1.6) + ' ' + (y - 4) + 'h3.2l-1.6 3.8z', '#e0a526');
    if (day) s += gL('M' + (x - 7.4) + ' ' + (y - 6.2) + 'q2.8 2.2 5.6 0M' + (x + 1.8) + ' ' + (y - 6.2) + 'q2.8 2.2 5.6 0', '#5b3a1e', 1.4);
    if (q.win) s += gP('M174 264q-6-2.4-10-1.4l-.6 1.6q6 0 10.6 1.4zM150 266q-6 0-10 4l1 1q5-3 9-3z', '#fff');
    return s;
  },
  cat(q) {
    if (q.k !== 'night') return kaPas(q);
    const at = h => '<g transform="translate(140 9)">' + h + '</g>';
    return at(gShadow(74, 344, 28, 5, 1) + gE(76, 335, 18, 9.6, '#e8964a') + gL('M60 339q2 7 16 5.6q14-1 17-7', '#c4703a', 4.4) + gC(61, 333, 7.8, '#e8964a') + gP('M56 328.4l1-6.4 4.6 4zM63 326l3.8-4.4 1.6 6z', '#e8964a') + gL('M58 333.8q1.8 1.4 3.6 0', '#7a3f1a', 1.3) + gL('M72 328.4q4.4-3 9 0M80 331.6q4.4-3 8 0', '#c4703a', 1.8));
  },
  scope(q) {
    let s = gShadow(552, 344, 30, 5, 1) + gL('M566 302L549 343M566 302V344M566 302L584 342', '#475569', 3) + gL('M557 324H575', '#64748b', 1.6) + gR(560.4, 296, 11.2, 8.6, '#334155', ' rx="2"');
    s += '<g transform="rotate(-46 566 292)">' + gR(538, 286, 58, 12.6, 'url(#hg-tube)', ' rx="2.6" stroke="#64748b" stroke-width="1"') + gR(592, 283.6, 10, 17.4, '#94a3b8', ' rx="2"') + gE(602, 292.3, 2.2, 7.4, '#bfe3f7') + gR(530, 289, 9, 6.6, '#334155', ' rx="1.6"') + gR(549, 280, 19, 5, '#cbd5e1', ' rx="1.6" stroke="#64748b" stroke-width=".8"') + gR(560, 285.4, 4, 14, '#64748b', ' rx="1"') + '</g>';
    if (q.win) s += '<g transform="rotate(-46 566 292)">' + gP(gCap(570, 592, 286.4, 3, 4), '#fff') + '</g>' + gP('M544 346q6-5 12-1zM580 345q5-4 10 0z', '#fff');
    return s;
  },
  moonfl(q) {
    const lit = q.k === 'night' || q.k === 'dusk'; let s = '', a = '', b = '';
    glMond(q).forEach(f => { a += 'M' + f[0] + ' 344V' + (f[1] + 3); b += gBlob(f[0] - 4, f[1] + 14, 4.6, 2.2, 5, f[0]) + gBlob(f[0] + 4, f[1] + 19, 4.6, 2.2, 5, f[0] + 1); });
    s += gL(a, '#3f7f4f', 1.8) + gP(b, '#4a9a5c');
    if (!lit) s += glMond(q).map(f => gP('M' + f[0] + ' ' + (f[1] - 4.6) + 'q3.6 4 0 9.4q-3.6-5.4 0-9.4z', '#eef2f7', ' stroke="#b9c7d6" stroke-width=".9"')).join('');
    if (q.win) { const L = glMond(q).map(f => f[0]); s += gP((L.some(x => x < 400) ? gCap(q.G.b.x0 + 5, 342, 345, 4, 5) : '') + (L.some(x => x > 440) ? hpLuecke(q, 448, q.G.b.x1 - 20).map(([a, z], i) => gCap(a, z, 345, 4, 6 + i)).join('') : ''), '#fff'); }
    return s;
  },
  fount(q) {
    const W = q.win, w = W ? '#cfe6f5' : '#6fbfe8'; let s = gShadow(50, 408, 46, 8, 1);
    s += gP('M28 396a32 9.6 0 0 0 64 0v6a32 9.6 0 0 1-64 0z', '#8d97a2') + gE(60, 396, 32, 9.6, '#b7bfc8') + gE(60, 396, 27, 7, '#7f8a95') + gE(60, 396.8, 26, 6.2, w) + gE(52, 395.4, 10, 1.8, '#fff', gO(0.5));
    s += gP('M54.6 396C57 386 56 376 55 368H65C64 376 63 386 65.4 396Z', '#aab3bd') + gP('M54.6 396C57 386 56 376 55 368H58C59 378 59 388 58 396Z', '#818c98', gO(0.7)) + gP('M42 363H78C75 373 67 375 60 375S45 373 42 363Z', '#aab3bd') + gP('M42 363C44.6 372 52 375 58 375C52 372 48 368 47 363Z', '#818c98', gO(0.6)) + gE(60, 363, 18.4, 4, '#c6cdd5') + gE(60, 363.2, 15.4, 2.7, w);
    s += gP(CRES, '#eef1f5', ' transform="translate(45.4 329.6) scale(1.36)" stroke="#97a2ae" stroke-width=".9"') + gR(58.4, 353, 3.4, 9, '#aab3bd');
    if (W) s += gL('M44 366v6M49 369v8M71 369v7M76 366v6M55 371v5M65 371v6', '#e3f1fb', 2) + gSnow(26, 47, 396, 4, 3) + gSnow(76, 94, 395, 3.4, 4);
    else s += gL('M66 351q9 4 11 11M54 352q-9 4-11 10', '#dff3fc', 1.7, gO(0.95)) + gL('M44 366q-3 14-4 28M76 366q3 14 4 27', '#dff3fc', 1.8, gO(0.8));
    return s;
  },
  pond(q) {
    const W = q.win; let s = gP(gBlob(172, 396, 88, 29, 16, 7), q.o('grass') ? (W ? '#cddcea' : shade(q.c.lawn[0], 0.84)) : '#b79c69', gO(0.7));
    const r = gRnd(12); let a = '', b = '', c = '';
    for (let i = 0; i < 25; i++) { const t = i / 25 * 6.283, x = 172 + Math.cos(t) * 80, y = 394 + Math.sin(t) * 24.5, w = 9 + r() * 4, h = 4.6 + r() * 2.2 + Math.max(0, Math.sin(t)) * 1.4; b += gBlob(x, y + 2, w, h, 6, i + 5); if (i % 3 === 0) c += gBlob(x, y, w, h, 6, i + 5); else a += gBlob(x, y, w, h, 6, i + 5); }
    s += gE(172, 394, 78, 23.6, 'url(#hg-' + (W ? 'ice' : 'water') + ')') + gP('M96 392a76 22 0 0 1 152 0q-20-12-76-12t-76 12z', '#0b3b5e', gO(W ? 0.1 : 0.2));
    if (W) s += gL('M124 388l22 6 10-7 26 9 14-5 24 8M146 394l-6 12M182 396l8 12M196 391l6-8M156 387l-3-6', '#fff', 1.3, gO(0.9)) + gP('M120 402q24 8 46 5l-10 4q-22 0-36-9zM196 384l26 3-9 3-22-4z', '#fff', gO(0.55));
    else s += gP('M112 398q30 9 62 8t62-12q-12 16-62 17t-62-13z', '#a9e0f7', gO(0.45)) + gL('M122 388h26M116 395h16M150 392h12M204 386h20M214 400h16', '#e4f6fd', 1.5, gO(0.8));
    s += gP(b, W ? '#8e98a3' : '#7f868e') + gP(a, W ? '#bcc5ce' : '#b3b9c0') + gP(c, W ? '#d7dde3' : '#cfd3d7');
    if (W) { let k = ''; for (let i = 0; i < 25; i++) { const t = i / 25 * 6.283, x = 172 + Math.cos(t) * 80, y = 394 + Math.sin(t) * 24.5; if (i % 5 !== 2) k += gBlob(x, y - 2.6, 8.6, 3.2, 6, i + 5); } s += gP(k, '#fff'); }
    const pad = (x, y, z, f) => gP('M' + x + ' ' + y + 'l' + gn(9 * z) + ' ' + gn(-3.6 * z) + 'A' + gn(12 * z) + ' ' + gn(4.8 * z) + ' 0 1 1 ' + gn(x + 11.4 * z) + ' ' + gn(y + 1.4 * z) + 'Z', f);
    if (!W) {
      s += pad(204, 402, 1, '#4fae5f') + pad(182, 408, 0.8, '#3f9a50') + pad(134, 401, 0.72, '#4fae5f');
      if (q.se === 'summer' || q.se === 'spring') { const f = q.se === 'summer' ? ['#f48fb8', '#fbc3d8'] : ['#fff', '#ffeef4']; s += [[208, 398, 1], [135, 398, 0.8]].map(p => gP('M' + p[0] + ' ' + p[1] + 'q-7-1-7.6-5q4 0 5.4 1.6q-.4-4.6 2.2-7q2.6 2.4 2.2 7q1.4-1.6 5.4-1.6q-.6 4-7.6 5z', f[0]) + gP('M' + p[0] + ' ' + p[1] + 'q-3.4-2-3-5.6q2 .6 3 2.4q1-1.8 3-2.4q.4 3.6-3 5.6z', f[1])).join(''); }
      if (q.se === 'autumn') s += gP(gLeaves(170, 398, 54, 11, 9, 5, 4), '#e58c2e') + gP(gLeaves(176, 396, 56, 12, 7, 6, 4), '#c9551f') + gP(gLeaves(166, 396, 50, 11, 6, 9, 3.6), '#f2b93f');
    }
    // Schilf
    const g = W ? '#b79f6c' : q.se === 'autumn' ? '#a99a45' : '#4b9a55', g2 = W ? '#a08a58' : q.se === 'autumn' ? '#8d8238' : '#3b8347';
    s += gL('M106 396Q104 366 96 346M110 396Q110 364 112 336M114 397Q118 368 126 350', g, 2.6) + gL('M103 397Q98 378 88 366M118 398Q124 380 134 370M108 396Q106 376 102 360', g2, 2.2) + gR(108.8, 330, 5.4, 17, '#7a4a25', ' rx="2.7"') + gR(92.6, 340, 5, 15, '#7a4a25', ' rx="2.5" transform="rotate(-14 95 347)"') + gR(124, 343, 5, 14, '#7a4a25', ' rx="2.5" transform="rotate(16 126.5 350)"');
    if (W) s += gP('M108.4 333q0-5 3-5t3 5q-3-1.6-6 0zM89.4 341.6q0-4.4 2.8-4.6t3 3.6q-3-.8-5.8 1zM125.4 344q1.4-4 4-3t1.4 4.4q-2.4-2-5.4-1.4z', '#fff');
    return s;
  },
  bench(q) {
    const g = ['#b9794a', '#a56a3d', '#8a5630'], m = '#3b4654'; let s = gShadow(300, 398, 58, 8, 1);
    s += gL('M286 352L284 398M344 352L346 398', m, 3.4) + gL('M278 378L276 401M352 378L354 401', m, 3.4);
    [350, 358.6, 367.2].forEach((y, i) => { s += gR(274, y, 80, 6.4, g[i === 0 ? 0 : 1], ' rx="1.8"') + gR(274, y, 80, 1.6, '#fff', gO(0.24) + ' rx=".8"'); });
    s += gP('M276 376H352L358 387H270Z', g[0]) + gL('M274.4 379.8H353.6M272.4 383.6H355.6', g[2], 1, gO(0.8)) + gR(269.6, 387, 88.8, 4, g[2], ' rx="1.4"') + gL('M272 372q-3 4-1.6 12M356 372q3 4 1.6 12', m, 3) + gL('M270 371h9M349 371h9', m, 3.4);
    if (q.win) s += gSnow(273, 355, 351, 6, 5) + gP(gCap(271, 357, 385, 8.6, 8), 'url(#hg-snow)') + gSnow(268, 281, 371, 3.6, 3) + gSnow(347, 360, 371, 3.6, 4);
    return s;
  },
  lamp(q) {
    const m = '#2f3a47'; let s = gShadow(452, 418, 24, 5, 1) + gR(454, 412, 16, 6, m, ' rx="1.6"') + gR(456.6, 402, 10.8, 11, m, ' rx="2"') + gR(460, 346, 4, 58, m) + gR(460, 346, 1.4, 58, '#5b6a7b') + gR(457.6, 372, 8.8, 3.4, m, ' rx="1.4"') + gP('M456 346H468L466.6 341H457.4Z', m);
    s += gP('M456.4 341H467.6L471 320H453Z', q.k === 'day' ? '#dfeef7' : '#fff1ae', ' stroke="' + m + '" stroke-width="1.6"') + gL('M462 341V320', m, 1.2) + gP('M450 320H474L467 311H457Z', m) + gR(460, 306, 4, 6, m, ' rx="1.4"') + gC(462, 305, 2.2, m);
    if (q.win) s += gSnow(450, 474, 320, 5.6, 6) + gP('M457 312q5-7 10 0z', '#fff') + gP('M450 420q12-6 24 0z', '#fff');
    return s;
  },
  flowers(q) {
    const W = q.win; let s = gP(gBlob(530, 376, 54, 15.4, 15, 21), W ? '#d9e4ef' : q.o('grass') ? shade(q.c.lawn[0], 0.86) : '#c2a56f', gO(0.8)), a = '', b = '';
    const r = gRnd(17); for (let i = 0; i < 18; i++) { const t = i / 18 * 6.283, x = 530 + Math.cos(t) * 48, y = 375 + Math.sin(t) * 12.6; (i % 2 ? (a += gBlob(x, y, 6, 3.4, 6, i)) : (b += gBlob(x, y, 6, 3.4, 6, i))); }
    s += gE(530, 374.6, 47, 12.4, '#7b5232') + gE(530, 373.4, 44, 10, '#8f6340') + gP(a, '#b8b2a6') + gP(b, '#d2ccc0');
    if (W) {
      s += gP(gBlob(530, 374, 43, 9.6, 12, 4), '#fff', gO(0.95)) + gP(gLeaves(530, 370, 38, 7, 34, 3, 4.4), '#3f7d4d');
      [[496, 368], [512, 374], [528, 366], [545, 373], [561, 367], [519, 362], [551, 361]].forEach((p, i) => { s += gP(gBlob(p[0], p[1], 5.6, 5, 5, i + 2), i % 3 === 2 ? '#f3c9d8' : '#fff', ' stroke="#c9d6e2" stroke-width=".6"') + gC(p[0], p[1], 1.7, '#e8c33c'); });
      s += gP([...Array(18)].map((_, i) => gBlob(490 + r() * 82, 374 + r() * 8, 1.8, 1.7, 5, i)).join(''), '#c96aa8');
      return s + gP('M484 379q10-5 20-1t18 1q-18 5-38 0zM544 381q14-5 26-2q-10 5-26 2z', '#fff');
    }
    const T = {spring: [[492, 366, '#ef3f5f', 't'], [502, 371, '#ffd23f', 'n'], [511, 361, '#ff8fb5', 't'], [520, 369, '#ffd23f', 'n'], [529, 360, '#ef3f5f', 't'], [538, 370, '#a46be0', 't'], [547, 361, '#ffd23f', 'n'], [556, 369, '#ff8fb5', 't'], [566, 364, '#ef3f5f', 't'], [484, 372, '#ffd23f', 'n'], [574, 371, '#a46be0', 't']],
      summer: [[490, 366, '#f45b8c'], [501, 358, '#ffd23f'], [510, 368, '#8f6be8'], [519, 356, '#fff'], [528, 366, '#f0443e'], [537, 354, '#f45b8c'], [546, 366, '#ffd23f'], [555, 357, '#8f6be8'], [564, 366, '#f0443e'], [573, 360, '#fff'], [483, 373, '#fff'], [578, 371, '#f45b8c']],
      autumn: [[490, 366, '#8d4fb0'], [501, 360, '#e9862f'], [511, 369, '#c94f7c'], [520, 359, '#8d4fb0'], [530, 367, '#f0b23e'], [539, 358, '#c4452c'], [548, 367, '#8d4fb0'], [557, 360, '#e9862f'], [566, 368, '#c94f7c'], [574, 363, '#f0b23e'], [483, 373, '#f0b23e'], [579, 372, '#c4452c']]}[q.se];
    s += gP(gLeaves(530, 374, 42, 8, 44, 5, 4.2), q.se === 'autumn' ? '#7c8f42' : '#4b9a4f') + gL(T.map(f => 'M' + f[0] + ' ' + (f[1] + 14) + 'V' + (f[1] + 2)).join(''), q.se === 'autumn' ? '#6d7d38' : '#3f8a47', 1.8);
    T.forEach((f, i) => { const x = f[0], y = f[1]; s += f[3] === 't' ? gP('M' + (x - 4.4) + ' ' + (y - 5) + 'l2.4 2.6L' + x + ' ' + (y - 6.4) + 'l2 4 2.4-2.6q1.6 9-4.4 10q-6-1-4.4-10z', f[2]) : f[3] === 'n' ? gP(gBlob(x, y, 5, 4.6, 6, i), f[2]) + gC(x, y, 2.1, '#f59b23') : gP(gBlob(x, y, 5.8, 5.4, 7, i), f[2]) + gC(x, y, 2, f[2] === '#ffd23f' || f[2] === '#f0b23e' ? '#8a4b1e' : '#ffe38a'); });
    return s;
  },
  veg(q) {
    const W = q.win; let s = gShadow(664, 406, 90, 9, 1);
    s += gP('M612 380L588 362V386L612 405Z', '#7c4a26') + gR(612, 380, 142, 25, '#a8692e') + gR(612, 380, 142, 12, '#b97a3c') + gL('M612 392.4H754', '#80501f', 1.2) + gL('M660 380v25M708 380v25', '#8f5a28', 1.4) + gP('M612 380L588 362H730L754 380Z', '#c98d50') + gP('M615 378.4L593.6 363.6H728L748 378.4Z', W ? '#fff' : '#5f4027') + (W ? '' : gP('M606 372L599 367H732L739 372Z', '#7a5535', gO(0.6)));
    const R1 = [608, 630, 652, 674, 696, 718], R2 = [628, 651, 674, 697, 720, 741];
    if (W) {
      const kale = (x, y) => gL('M' + x + ' ' + y + 'v-9', '#7aa06a', 2.4) + gP(gBlob(x, y - 12, 9, 7.4, 9, x), '#2f7a4c') + gP(gBlob(x, y - 13, 6.4, 5, 8, x + 1), '#4f9a66') + gP(gCap(x - 7, x + 7, y - 15, 3.8, x), '#fff');
      s += R1.map((x, i) => (i % 2 ? '' : kale(x + 6, 370))).join('') + R2.map((x, i) => (i % 2 ? '' : kale(x, 380))).join('') + gP(gCap(610, 756, 381, 4.4, 6), '#fff') + gP('M588 362L612 380L615 377L592 360Z', '#fff');
      return s;
    }
    if (q.se === 'spring') {
      const sp = (x, y, z) => gL('M' + x + ' ' + y + 'v' + gn(-6 * z), '#5fae57', 1.6) + gP('M' + x + ' ' + gn(y - 5 * z) + 'q-6-1-6.4-6q6 0 6.4 6q.4-6 6.4-6q-.4 5-6.4 6z', '#7cc968');
      s += R1.map(x => sp(x + 2, 370, 0.9)).join('') + R2.map(x => sp(x, 379, 1.1)).join('') + gR(742, 352, 2, 22, '#c9a26a') + gR(735, 346, 16, 9, '#fffaf0', ' rx="1" stroke="#c9a26a" stroke-width=".8"') + gP('M741.4 348.4h3.2l-1.6 5z', '#f4801f');
      return s;
    }
    if (q.se === 'autumn') {
      const pk = (x, y, z) => gE(x, y, 11 * z, 8 * z, '#e2701c') + gE(x, y, 5.4 * z, 8 * z, '#f08b32') + gL('M' + gn(x - 7 * z) + ' ' + gn(y - 5 * z) + 'q-3 5 0 10M' + gn(x + 7 * z) + ' ' + gn(y - 5 * z) + 'q3 5 0 10', '#bf5914', 1) + gL('M' + x + ' ' + gn(y - 8 * z) + 'q1-4 4-4.6', '#5f7a35', 2.4);
      const kb = (x, y) => gP(gBlob(x, y, 9.4, 7.6, 8, x), '#7fae6a') + gP(gBlob(x, y - 1, 6, 4.8, 7, x + 2), '#b7d79b');
      s += gP(gLeaves(664, 370, 62, 7, 26, 4, 5), '#6f8f3e') + kb(618, 365) + pk(646, 363, 0.86) + kb(676, 365) + pk(706, 363, 0.86) + pk(632, 375, 1) + kb(662, 376) + pk(690, 375, 1.06) + kb(720, 376) + pk(742, 377, 0.8);
      return s;
    }
    const sal = (x, y) => gP(gBlob(x, y, 9.6, 7, 9, x), '#6dbf58') + gP(gBlob(x, y - 1.2, 6.4, 4.6, 8, x + 1), '#a2dd80') + gP(gBlob(x, y - 1.8, 3, 2.2, 6, x + 2), '#cdefa9');
    const moe = (x, y) => gL('M' + x + ' ' + y + 'q-5-7-9-12M' + x + ' ' + y + 'q-2-8-2-15M' + x + ' ' + y + 'q3-8 5-14M' + x + ' ' + y + 'q5-6 9-9', '#3f9a4a', 1.9) + gE(x, y + 0.6, 3.6, 2, '#f4801f');
    const tom = (x, y) => gL('M' + x + ' ' + y + 'V' + (y - 26), '#b98d57', 1.8) + gP(gLeaves(x, y - 14, 8, 12, 15, x, 4.4), '#3f9a4a') + gC(x - 4, y - 9, 2.9, '#e23b30') + gC(x + 4, y - 14, 2.9, '#e23b30') + gC(x + 1, y - 21, 2.5, '#f0693f');
    s += R1.map((x, i) => (i % 2 ? moe(x + 3, 370) : tom(x + 3, 370))).join('') + R2.map((x, i) => (i % 2 ? moe(x, 379) : sal(x, 376))).join('');
    return s;
  },
  sign(q) {
    return gShadow(388, 408, 60, 6, 0.9) + gR(350, 356, 7, 52, '#8b5a2b') + gR(443, 356, 7, 52, '#8b5a2b') + gR(320, 330, 160, 42, '#ecd29d', ' rx="7" stroke="#a9793f" stroke-width="2.4"') + gL('M326 341H474M326 362H474', '#dcbb7c', 1.4, gO(0.8)) + '<text x="400" y="357" text-anchor="middle" font-size="17.5" font-weight="700" fill="#6b4423">' + (q.who ? 'Noch leer' : 'Dein Grundstück') + '</text>' + (q.win ? gSnow(319, 481, 331, 7, 4) : '');
  }
});
// Mondblumen vor der Hauswand
const GMF = [[243, 317], [257, 323], [273, 315], [290, 324], [310, 316], [331, 323], [457, 323], [474, 315], [493, 324], [516, 316], [541, 323], [563, 315]];
// links und rechts der Tür verteilt, so breit wie das Haus
const glMond = q => { const b = q.G.b, l = (356 - b.x0) / 123, r = (b.x1 - 457) / 188; return GMF.map(f => [+gn(hpNeben(q, f[0] < 400 ? b.x0 + (f[0] - 233) * l : 457 + (f[0] - 457) * r, 10)), f[1]]).filter(f => !q.G.mo || q.G.mo(f[0])); };
// Licht über der eingefärbten Szene: Fenster, Laterne und Nachtschätze leuchten in ihren eigenen Farben
const GLIT = {
  door(q) { return gC(410, 277, 6.2, q.k === 'night' ? '#ffd877' : '#ffe6a6') + gL('M410 270.8v12.4M403.8 277h12.4', '#5a4a33', 1.4) + gE(410, 336, 46, 12, 'url(#hg-glow)', gO(0.35)); },
  lamp(q) { const o = q.k === 'eve' ? 0.5 : 1; return gC(462, 331, 82, 'url(#hg-glow)', gO(o * 0.9)) + gE(462, 416, 74, 17, 'url(#hg-glow)', gO(o * 0.8)) + gP('M457 340H467L470 321.6H454Z', '#fff6c4') + gL('M462 340V321.6', '#8a7a4a', 1); },
  lights(q) { return '<g' + (q.k === 'eve' ? gO(0.75) : '') + '>' + glBirnen(q).map((b, i) => gC(b[0], b[1] + 3.6, 13, 'url(#hg-b' + i % LBC.length + ')', ' class="twk" style="animation-delay:-' + (i * 0.37 % 2.6).toFixed(2) + 's"') + gE(b[0], b[1] + 3.6, 2.9, 3.9, LBC[i % LBC.length]) + gE(b[0], b[1] + 3, 1.2, 1.9, '#fff', gO(0.8))).join('') + '</g>'; },
  moonfl(q) { return q.k === 'eve' ? '' : glMond(q).map(f => gC(f[0], f[1], 14, 'url(#hg-mfl)') + petals(f[0], f[1]) + gC(f[0], f[1], 1.7, '#fde68a')).join(''); },
  owl(q) { return q.k === 'eve' ? '' : [155.4, 164.6].map(x => gC(x, 245.4, 7.4, '#fde68a', gO(0.26)) + gC(x, 245.4, 3.3, '#facc15') + gC(x + 0.4, 245.7, 1.6, '#1c1917') + gC(x + 1, 244.8, 0.6, '#fff')).join(''); },
  fount(q) { return q.k === 'eve' ? '' : gE(60, 394, 46, 17, 'url(#hg-aqua)') + gE(60, 396.6, 26, 6.2, '#a5f3fc') + gE(52, 395.4, 10, 1.8, '#fff', gO(0.7)) + gE(60, 363.2, 15.4, 2.7, '#a5f3fc') + gC(60, 343, 32, 'url(#hg-glow)', gO(0.7)) + gP(CRES, '#fef3c7', ' transform="translate(45.4 329.6) scale(1.36)"') + gL('M66 351q9 4 11 11M54 352q-9 4-11 10M44 366q-3 14-4 28M76 366q3 14 4 27', '#cffafe', 1.7); },
  cat(q) { return q.k === 'night' ? '<text x="222" y="330" font-size="13" font-weight="800" fill="#c7d2fe">z</text><text x="231" y="319" font-size="9.5" font-weight="800" fill="#c7d2fe" opacity=".75">z</text>' : ''; },
  fly(q) { const lit = q.lit; return '<g' + (lit ? '' : gO(0.6)) + '>' + FLIES.filter((f, i) => lit || i % 3 === 0).map((f, i) => '<g class="fly" style="animation-delay:-' + (i * 0.73 % 3.6).toFixed(2) + 's">' + gC(f[0], f[1], 13, 'url(#hg-fly)') + gC(f[0], f[1], 2.5, '#f7fee7') + '</g>').join('') + '</g>'; }
};
