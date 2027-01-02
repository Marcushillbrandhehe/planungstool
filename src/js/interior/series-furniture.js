// Möbel aus gemeinsamen Serien. Dieselbe Geometrie in der Vitrine, im Shop und im Zimmer.
function inSeriesFurniture(it, c, o) {
  const {model, wide, nt, w, d, z, h} = it, x = w / 2, y = d / 2, K = iM(o.r, o.design);
  const wood = nt ? '#403852' : '#9d6e50', trim = nt ? '#e5bc7b' : '#b3835e', cream = nt ? '#eee8ff' : '#ffedd4';
  const face = mix(c, '#ffffff', 0.13), light = nt && o.on ? '#82fff0' : trim, dark = '#1c2a38';
  const stone = nt ? '#62678d' : '#f1eadc', steel = nt ? '#242341' : '#344249';
  const pad = (b, color, radius = 4) => K.soft(b, color, radius);
  // Grifflose Fronten mit geriffelter Schiebetür und schmalen Schattenfugen.
  const fascia = (W, H) => {
    const a = -W / 2, split = W * (wide ? 0.38 : 0.44);
    let s = gR(a, -H, W, H, steel);
    for (let i = 1; i < split - 2; i += 4.5) {
      s += gR(a + i, -H + 1, 3.8, H - 2, iHi(c), ' rx="1.5"') + gR(a + i, -H + 1, 1, H - 2, '#fff', gO(0.35));
    }
    const end = W - split - 2, cols = wide ? 2 : 1;
    for (let i = 0; i < cols; i++) {
      const px = a + split + i * end / cols;
      for (let j = 0; j < 2; j++) {
        const top = -H + j * H / 2 + 1;
        s += gR(px, top, end / cols - 1, H / 2 - 1.8, j ? c : face, ' rx="1.7"');
        s += gR(px + 4, top + 1, end / cols - 9, 1.4, trim, ' rx=".7"');
      }
    }
    return s;
  };
  const slab = () => {
    const material = ['coffee', 'mirror', 'bar', 'garden', 'cart'].includes(model) ? stone : nt ? face : iHi(c);
    K.box([-x + 2, x - 2, -y + 2, y - 2, z - 6, z - 4], steel, {ng: 1});
    K.soft([-x, x, -y, y, z - 4, z], material, 1.8);
  };
  const desk = () => {
    if (o.form) { inTableBase(K, x, y, z - 6, c, o.form === 1, true); slab(); return; }
    for (const a of [-1, 1]) {
      const p = a * (x - 9);
      K.wire([[p, y - 4, 2], [p, -y + 5, 2], [p, -y + 5, z - 6], [p, y - 5, z - 6]], steel, 4.5);
      K.wire([[p, -y + 5, z - 20], [p, y - 7, z - 6]], trim, 2.8);
    }
    K.box([-x + 8, x - 8, -y + 5, -y + 9, z - 25, z - 6], c);
    const length = wide ? x * 0.81 : x * 0.62;
    K.box([-x + 13, -x + 13 + length, -y + 10, y - 4, z - 23, z - 6], c, {f: (W, H) =>
      gR(-W / 2 + 1, -H + 2, W - 2, H - 3, face, ' rx="2"') + gR(-8, -H + 4, 16, 2, steel, ' rx="1"')});
    slab();
  };
  const speaker = (cx, size) => {
    const r = size * 0.31;
    K.box([cx - r, cx + r, -y + 4, y - 23, z, z + size], dark, {f: () =>
      gC(0, -size * 0.35, r * 0.8, trim) + gC(0, -size * 0.35, r * 0.64, '#111827') +
      gC(0, -size * 0.35, r * 0.28, '#485779') + gC(0, -size * 0.77, r * 0.36, '#b8ccdb')});
  };
  const monitor = (cx, width, height, work) => {
    const cy = -y + 12;
    K.box([cx - 14, cx + 14, cy - 7, cy + 7, z, z + 2], dark)
      .box([cx - 3, cx + 3, cy - 2, cy + 2, z + 2, z + 12], dark)
      .box([cx - width / 2, cx + width / 2, cy - 3, cy + 3, z + 10, z + height], dark, {f: (W, H) => {
        const a = W / 2 - 1.7, b = H - 1.7;
        let art = gR(-a, -b, 2 * a, b - 3, nt ? '#514183' : '#81cddd');
        art += gC(a * 0.42, -b * 0.68, b * 0.26, '#fff0bd', gO(0.18)) +
          gC(a * 0.42, -b * 0.68, b * 0.18, '#ffe4a0') +
          gL('M' + (-a * 0.46) + ' ' + (-b * 0.75) + 'h' + a * 0.34, '#fff', 1.5, gO(0.6));
        art += gP('M' + -a + ' -3V' + -b * 0.53 + 'L' + -a * 0.62 + ' ' + -b * 0.77 + 'L0 ' + -b * 0.38 + 'L' + a + ' ' + -b * 0.63 + 'V-3Z', nt ? '#817bc5' : '#4e9e9a');
        art += gP('M' + -a + ' -3V' + -b * 0.39 + 'L0 ' + -b * 0.22 + 'L' + a + ' ' + -b * 0.48 + 'V-3Z', nt ? '#323669' : '#225761');
        return art + (work ? gR(-a + 3, -b + 3, a * 0.6, b - 10, '#fffefa', gO(0.82)) +
          [0, 1, 2].map(j => gR(-a + 6, -b + 7 + 5 * j, a * 0.36, 2, '#4d797e')).join('') : '');
      }});
  };
  K.sh(-x + 2, x - 2, -y + 2, y - 2);
  const open = o.form === 1;
  if (o.form && model === 'bed') {
    inBedShape(K, x, y, z, h, c, open, false);
  } else if (o.form && ['bench', 'daybed'].includes(model)) {
    inSeatShape(K, x, y, z, h, c, open);
  } else if (o.form && model === 'shelf') {
    inShelfShape(K, x, y, h, c, open, o.n);
  } else if (o.form && model === 'bar') {
    inTableBase(K, x, y, z - 6, c, open, false);
    slab();
  } else if (['bed', 'bench', 'daybed'].includes(model)) {
    const bed = model === 'bed', count = wide ? 2 : 1;
    // Eingerückter Sockel, gepolsterte Inseln und versetzte Kissen.
    K.box([-x + 14, x - 14, -y + 10, y - 11, 0, z - 22], steel);
    pad([-x, x, -y, y, z - 22, z - 15], wood, 3);
    if (bed) {
      const panels = wide ? 7 : 5;
      for (let j = 0; j < panels; j++) {
        const a = -x + w * j / panels, b = a + w / panels;
        pad([a, b, -y, -y + 13, z - 16, h - (j === 0 || j === panels - 1 ? 9 : 0)], c, 5);
      }
      pad([-x + 1, x - 1, -y + 13, y, z - 15, z - 3], cream, 6);
      pad([-x, x, -y + 55, y, z - 3, z], c, 1.5);
      pad([-x, x, -y + 54, -y + 70, z, z + 4], iHi(c), 2);
      pad([-x, x, y - 55, y - 22, z, z + 2], nt ? '#938ec2' : '#d49b73', 1);
      for (let i = 0; i < count; i++) {
        const left = -x + 10 + i * (w - 20) / count;
        pad([left, left + (w - 20) / count - 2, -y + 16, -y + 50, z - 3, z + 13], cream, 7);
      }
    } else {
      const parts = wide ? 3 : 2;
      for (let j = 0; j < parts; j++) {
        const a = -x + w * j / parts, b = a + w / parts;
        pad([a, b, -y + 2, y, z - 15, z], face, 6);
        if (model === 'bench' || j === 0) pad([a, b, -y, -y + 17, z, h - 4 * (j % 2)], c, 8);
      }
      pad([-x, -x + 18, -y + 15, y - 4, z, h - 14], c, 8);
      if (model === 'bench' && wide) pad([x - 18, x, -y + 15, y - 4, z, h - 14], c, 8);
      pad([-x + 18, -x + 49, -y + 17, -y + 30, z, z + 28], cream, 6);
      pad([-x + 45, -x + 66, -y + 19, -y + 30, z, z + 20], nt ? '#b7acf9' : '#d88c62', 5);
      if (model === 'daybed') pad([x - 49, x - 14, -y + 5, y, z, z + 2], cream, 1);
    }
  } else if (['desk', 'mirror', 'studio', 'garden'].includes(model)) {
    desk();
    if (model === 'mirror') {
      const r = (h - z) / 2;
      K.box([-r, r, -y + 2, -y + 8, z, h], wood, {f: () => gC(0, -r, r - 2, trim) +
        gC(0, -r, r - 6, '#acd3dd') + gL('M-16 ' + (-r + 10) + 'l24-24m-15 32l24-24', '#ffffff', 5, gO(0.62)) +
        (wide ? Array.from({length: 14}, (_, i) => gC((r - 4) * Math.sin(i * Math.PI / 7), -r + (r - 4) * Math.cos(i * Math.PI / 7), 2.8, '#fff2b5')).join('') : '')});
    } else if (model === 'studio') {
      (wide ? [-45, 45] : [-9]).forEach(cx => monitor(cx, wide ? 86 : 76, h - z, true));
      K.box([-27, 24, 6, 24, z, z + 2], dark, {t: () => [9, 13, 17, 21].map(v => gR(-25, v, 47, 2, '#a9b5cb')).join('')});
    } else if (model === 'garden') {
      K.box([-x + 4, x - 4, -y + 3, -2, z, z + 16], wood, {tc: '#563831'});
      for (let i = 0; i < (wide ? 2 : 1); i++) for (let a = -x + 17; a < x - 10; a += 24) {
        const mid = -y + (wide ? 11 + i * 18 : 18);
        K.pic([a - 9, a + 9, mid - 5, mid + 5, z + 16, h], gP('M0 0Q-25-10-15-26Q-1-21 0-5Q-10-32 2-38Q14-23 4-6Q6-20 18-21Q21-6 0 0', i ? '#5d9348' : '#34806a') + gC(3, -27, 4, nt ? '#d6c3fd' : '#ffd255'), true);
      }
    }
  } else if (model === 'bar') {
    for (const a of [-x * 0.53, x * 0.53]) {
      K.box([a - 17, a + 17, -y + 7, y - 7, 0, 4], steel);
      for (let j = -1; j <= 1; j++) K.box([a + j * 9 - 3, a + j * 9 + 3, -y + 10, y - 10, 4, z - 6], j ? c : trim);
    }
    slab();
  } else if (model === 'cart') {
    for (const a of [-x + 6, x - 6]) for (const b of [-y + 5, y - 5]) {
      K.cyl(a, b, 0, 8, 5, dark).cyl(a, b, 8, z - 6, 2.4, trim);
    }
    if (open) K.box([-x, x, -y, y, 41, 46], c);
    if (o.form === 2) inFrame(K, 0, 0, w - 17, d - 14, 16, z - 26, c, 2, 1, false);
    K.soft([-x, x, -y, y, 11, 17], c, 2).box([-x + 1, x - 1, -y + 1, y - 1, z - 10, z - 6], steel);
    K.wire([[-x + 5, y - 4, 17], [-x + 5, y - 4, 25], [x - 5, y - 4, 25], [x - 5, y - 4, 17]], trim, 2.8);
    slab();
    K.wire([[-x + 3, -y + 4, z], [-x + 3, -y + 4, h], [-x + 3, y - 4, h], [-x + 3, y - 4, z]], trim, 3);
    if (wide) K.wire([[-x + 3, -y + 4, h], [x - 3, -y + 4, h], [x - 3, -y + 4, z]], trim, 3);
  } else {
    if (o.form) {
      if (open) iFuss(K, x - 8, y - 7, 14, wood);
      inFrame(K, 0, 0, w - 4, d - 4, open ? 14 : 0, z - (open ? 20 : 6), c, open ? 1 : 2, wide ? 3 : 2, open);
    } else {
      K.box([-x + 12, x - 12, -y + 8, y - 8, 0, 10], steel);
      K.box([-x + 3, x - 3, -y + 3, y - 3, 10, z - 6], c, {f: fascia, r: (W, H) =>
        gR(-W / 2 + 1, -H + 1, W - 2, H - 2, shade(c, 0.92), ' rx="3"')});
    }
    slab();
    if (model === 'shelf') {
      K.box([-x + 3, x - 3, -y, y - 3, z, h - 4], shade(c, 0.8), {f: (W, H) => {
        const rows = wide ? 4 : 3, step = H / rows, n = Math.min(60, o.n || 0);
        let s = gR(-W / 2 + 4, -H + 2, W - 8, H - 3, steel);
        for (let j = 0; j < rows; j++) {
          const base = -step * j;
          if (j) s += gR(-W / 2, base, W, 3.5, face);
          const px = W * (j % 2 ? 0.2 : 0.31);
          s += gR(px, base - step + 3, 3.5, step - 3, c) +
            gR(-W / 2 + 5, base - step + 4, W - 10, 1.8, light);
          if (j % 2 === 0) s += gC((W / 2 + px) / 2, base - 8, 7, trim);
          for (let i = 0; i < Math.min(Math.floor(W * 0.6 / 8), 2 + Math.floor(n / (rows * (wide ? 1 : 2)))); i++) {
            const a = -x + 8 + i * 8, height = step - 10 - (i * 13 + j * 7) % 9;
            s += gR(a, base - height, 7, height, [cream, '#d47350', '#529892', '#e7ac4c', '#88a4c7'][(i + j) % 5]) + gR(a, base - 5, 7, 1.6, cream);
          }
        }
        return s;
      }});
      K.soft([-x, x, -y, y, h - 4, h], face, 2);
    } else if (model === 'coffee') {
      const a = -x + 31;
      K.soft([a - 24, a + 24, -23, 18, z, z + 44], dark, 2, {f: () =>
        gR(-21, -39, 42, 11, '#d4d7d4', ' rx="2"') + gR(-5, -36, 10, 5, '#377878') + gC(-13, -33, 3, trim) + gC(13, -33, 3, '#73be99') +
        gR(-4, -29, 8, 8, '#c2c2bf') + gL('M-3-24h-10', '#d2ad71', 3) + gR(-10, -16, 20, 13, cream, ' rx="4"') + gR(-22, -3, 44, 3, '#adadac')});
      if (wide) for (const b of [-13, 14]) K.cyl(a + 42, b, z, z + 13, 9, cream, {i: '#623b25'});
    } else if (model === 'screen') {
      monitor(0, w - (wide ? 62 : 14), h - z, false);
      if (wide) for (const a of [-x + 16, x - 16]) speaker(a, 42);
    } else if (model === 'music') {
      for (const a of [-x + 24, x - 24]) speaker(a, h - z);
      const cy = -10;
      K.box([-32, 32, cy - 19, cy + 17, z, z + 10], wood, {t: () =>
        gC(-6, cy, 16, '#172132') + gC(-6, cy, 5, '#d4664c') + gC(-6, cy, 1.3, cream) +
        gL('M21-22l-5 19-8 3', '#fdf9dc', 3)});
    } else if (model === 'aquarium') {
      K.box([-x + 3, x - 3, -y + 3, y - 3, z, h], '#509daa', {tc: dark, f: (W, H) => {
        let s = gR(-W / 2, -H, W, H, nt ? '#2b597c' : '#41b9bd') +
          gP('M' + -W / 2 + ' 0v-12q' + W / 2 + ' 14 ' + W + ' 0v12Z', '#f5cc8d');
        for (let j = 0; j < (wide ? 9 : 5); j++) {
          const a = -W / 2 + 16 + j * 20, b = -H + 18 + (j * 17) % (H - 38);
          s += gL('M' + a + ' -8q-8-7 0-' + (12 + j % 3 * 7), '#1f7e6a', 5) +
            gE(a, b, 7, 4, j % 2 ? '#f28a64' : '#ffdd6e') + gP('M' + (a - 5) + ' ' + b + 'l-6-5v10Z', cream) + gC(a + 4, b, 1, dark);
        }
        return s + gR(-W / 2, -H, W, 5, dark) + gR(-W / 2 + 4, -H + 5, W - 8, 2, '#bafff8') + gL('M-32-14l26-48m-15 48l19-34', '#e6fbff', 5, gO(0.25));
      }});
    }
  }
  if (nt) {
    const edge = model === 'bed' || model === 'bench' || model === 'daybed' ? z - 16 : z - 6;
    K.box([-x + 6, x - 6, y - 3, y, edge - 3, edge], light, {ng: 1, tc: light});
  }
  return K.out();
}
