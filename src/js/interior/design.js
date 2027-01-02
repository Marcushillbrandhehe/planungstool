// Stil und Farbe sind unabhängig. Der Stil ändert das Material und die Verarbeitung,
// aber nie den Grundriss oder die Höhe einer tragenden Fläche.
const IN_STYLES = ['Klassisch', 'Nordisch', 'Art déco'];
function inTrim(design, w, h) {
  if (design === 1) {
    let slats = '';
    for (let x = -w / 2 + 5; x < w / 2 - 2; x += 7) slats += 'M' + gn(x) + ' -2v' + gn(4 - h);
    return gL(slats, '#69513b', 1.7, gO(0.26)) + gL('M' + gn(-w / 2) + ' -2h' + gn(w), '#fff3de', 2);
  }
  const x = w / 2 - 4, y = h - 4;
  return gR(-x, -y, 2 * x, y - 4, 'none', ' stroke="#eac482" stroke-width="1.5"') +
    gL('M-6 ' + gn(-h / 2) + 'l6 -5 6 5 -6 5Z', '#ffdf95', 1.8);
}
function inStyled(it, index, design, opts) {
  const o = {...opts, design}, color = inCol(it, index);
  let svg = it.v ? inSeriesFurniture(it, color, o) : INDRAW[it.id](color, o);
  if (design) {
    // Auch frei gezeichnete Teile wie Leuchten und Teppiche erhalten das passende Material.
    const bright = design === 1, colors = new Map();
    svg = svg.replace(/(fill|stroke)="(#[\da-f]{6})"/gi, (s, prop, hex) => {
      if (['#ffdf95', '#eac482', '#fff1aa'].includes(hex)) return s;
      if (!colors.has(hex)) {
        const [r, g, b] = hex.slice(1).match(/../g).map(v => parseInt(v, 16));
        const l = (r + 2 * g + b) / 4;
        const tint = bright ? (l < 104 ? '#b58252' : '#fff5dd') : (l > 208 ? '#ffd48c' : '#142339');
        colors.set(hex, mix(hex, tint, bright ? 0.38 : 0.48));
      }
      return prop + '="' + colors.get(hex) + '"';
    });
  }
  if (it.v && vzM(it.v)) {
    vzEnsureDefs();
    svg = '<g filter="url(#vz-m' + vzM(it.v) + ')">' + svg + '</g>';
  }
  return svg;
}
function inDesignDialog() {
  const e = inNow() && inPl(ui.in)[ui.ip];
  if (!e) return;
  const it = inIt(e[0]);
  const cards = IN_STYLES.map((name, i) => {
    const active = i === (e[7] || 0);
    return '<button type="button" class="in-style" data-act="inchoose" data-design="' + i +
      '" aria-pressed="' + active + '">' + inThumb(it, e[3], i).replace(/#gt-/g, '#preview-') +
      '<b>' + name + '</b>' + (active ? '<span aria-hidden="true">✓</span>' : '') + '</button>';
  });
  dlg('<p class="kick">' + esc(it.n) + '</p><h2 id="dlg-h">Design wählen</h2>' +
    '<p class="mute">Du kannst jederzeit kostenlos wechseln.</p>' + inThDefs().replace(/gt-/g, 'preview-') +
    '<div class="in-styles">' + cards.join('') + '</div><div class="dacts"><button type="button" class="btn" data-act="close">Abbrechen</button></div>');
}
function inDesignChoose(design) {
  if (!IN_STYLES[design]) return;
  closeDlg();
  inTool(e => { e[6] ??= 0; e[7] = design; }, '[data-act=indesign]');
}

// Arbeitsinsel. Nur die freie Hälfte der Platte ist eine Abstellfläche.
INDRAW.insel = (c, o) => {
  const K = iM(o.r, o.design), metal = o.design === 1 ? '#775235' : '#d9ac68';
  const front = (w, h) => {
    let s = '';
    for (const x of [-80, -26, 28]) {
      for (const [y, height] of [[-h + 2, 20], [-h + 24, h - 26]]) {
        s += iTu(x, y, 52, height, c) + gR(x + 13, y + 5, 26, 3.2, metal, ' rx="1.5"');
      }
    }
    return s;
  };
  const top = () => {
    let s = o.design === 1 ? iMa(176, 90, '#c78d57') :
      gL('M4-45l23 18 2 9 37 26 22 3 M29-18l-9 13 3 12 M-25 45l9-10 14-1 14-14 M64-45l24 14', '#908e96', 1.4, gO(0.4));
    s += gR(-79, -33, 70, 65, '#242938', ' rx="4"');
    for (const x of [-61, -28]) for (const y of [-17, 11]) {
      s += gC(x, y, x < -50 ? 12 : 10, '#33394a', ' stroke="#b1bbc4" stroke-width="1.3"') +
        gL('M' + (x - 3) + ' ' + y + 'h6m-3 -3v6', '#9ba6af', 1);
    }
    return s + gR(-55, 26, 22, 1.5, '#aabac7') + gC(-27, 27, 1.6, '#e57354');
  };
  return K.sh(-82, 82, -38, 38).box([-76, 76, -33, 33, 0, 9], '#554945')
    .box([-82, 82, -38, 38, 9, 86], c, {f: front, b: (w, h) => inTrim(o.design || 1, w, h)})
    .box([-88, 88, -45, 45, 86, 92], o.design === 1 ? '#d2a16a' : o.design === 2 ? '#4b5964' : '#eee8db', {t: top}).out();
};

// Möbel aus gemeinsamen Serien. Dieselbe Geometrie in der Vitrine, im Shop und im Zimmer.
function inSeriesFurniture(it, c, o) {
  const {model, wide, nt, w, d, z, h} = it, x = w / 2, y = d / 2, K = iM(o.r, o.design);
  const wood = nt ? '#473c57' : '#9d6243', trim = nt ? '#e5b675' : '#754734', cream = nt ? '#d5d4ee' : '#ffebcd';
  const face = mix(c, '#ffffff', 0.13), light = nt && o.on ? '#fff1aa' : trim, dark = '#223047';
  const pad = (b, color, radius = 4) => K.soft(b, color, radius);
  const drawers = (w, h) => {
    const cols = w > 146 ? 2 : 1, col = w / cols;
    let art = '';
    for (let i = 0; i < cols; i++) for (let j = 0; j < 3; j++) {
      const left = col * i - w / 2, top = -h + j * h / 3;
      art += iTu(left + 1, top + 1, col - 2, h / 3 - 2, c) +
        gR(left + col / 2 - 11, top + 5, 22, 3.4, trim, ' rx="1.7"');
    }
    return art;
  };
  const slab = () => K.box([-x, x, -y, y, z - 6, z], nt ? face : '#d6a86f', {t: () => iMa(w, d, wood)});
  const desk = () => {
    iFuss(K, x - 7, y - 6, z - 6, wood);
    if (wide) {
      K.box([-x + 3, -x + 43, -y + 3, y - 3, 5, z - 6], c, {f: drawers});
      if (model === 'mirror') K.box([x - 43, x - 3, -y + 3, y - 3, 5, z - 6], c, {f: drawers});
    }
    K.box([-x + 2, x - 2, -y + 3, y - 3, z - 16, z - 6], c);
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
        const a = W / 2 - 3, b = H - 3;
        let art = gR(-a, -b, 2 * a, b - 3, nt ? '#514183' : '#81cddd');
        art += gC(a * 0.42, -b * 0.68, b * 0.18, '#ffe4a0');
        art += gP('M' + -a + ' -3V' + -b * 0.53 + 'L' + -a * 0.62 + ' ' + -b * 0.77 + 'L0 ' + -b * 0.38 + 'L' + a + ' ' + -b * 0.63 + 'V-3Z', nt ? '#817bc5' : '#4e9e9a');
        art += gP('M' + -a + ' -3V' + -b * 0.39 + 'L0 ' + -b * 0.22 + 'L' + a + ' ' + -b * 0.48 + 'V-3Z', nt ? '#323669' : '#225761');
        return art + (work ? gR(-a + 3, -b + 3, a * 0.6, b - 10, '#fffefa', gO(0.82)) +
          [0, 1, 2].map(j => gR(-a + 6, -b + 7 + 5 * j, a * 0.36, 2, '#4d797e')).join('') : '');
      }});
  };
  K.sh(-x + 2, x - 2, -y + 2, y - 2);
  if (['bed', 'bench', 'daybed'].includes(model)) {
    const bed = model === 'bed', count = wide ? 2 : 1;
    iFuss(K, x - 9, y - 9, 14, wood);
    K.box([-x, x, -y, y, 14, z - 16], wood);
    pad([-x, x, -y, -y + 12, 14, h], shade(c, 0.84), 5);
    pad([-x + 2, x - 2, -y + 12, y, z - 16, z], face, 6);
    if (bed) {
      pad([-x + 1, x - 1, -y + 62, y, z, z + 3], c, 2);
      pad([-x, x, y - 52, y - 24, z + 3, z + 5], cream, 1);
      const loops = Array.from({length: 7}, (_, i) => gL('M' + (-x + 4) + ' ' + (-y + 70 + 11 * i) + 'h' + (w - 8), shade(c, 0.78), 1.2, gO(0.5))).join('');
      K.flat([-x, x, -y + 62, y - 54, z + 3, z + 3.2], loops);
    } else {
      pad([-x, -x + 14, -y + 12, y, z - 12, h - 9], c);
      if (model === 'bench') pad([x - 14, x, -y + 12, y, z - 12, h - 9], c);
    }
    for (let i = 0; i < count; i++) {
      const a = (w - 36) / count, left = -x + 18 + i * a;
      pad([left, left + a - 2, -y + 13, -y + (bed ? 53 : 30), z, bed ? z + 14 : h - 6], i ? mix(cream, c, 0.48) : cream, 6);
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
    for (const a of [-x + 18, x - 18]) K.box([a - 5, a + 5, -y + 5, y - 5, 0, z - 6], c);
    K.box([-x + 23, x - 23, -4, 4, 20, 28], wood);
    slab();
  } else if (model === 'cart') {
    for (const a of [-x + 6, x - 6]) for (const b of [-y + 5, y - 5]) {
      K.cyl(a, b, 0, 8, 5, dark).cyl(a, b, 8, z - 6, 2.4, trim);
    }
    K.box([-x, x, -y, y, 11, 16], c).box([-x, x, -y, y, z - 10, z - 6], c);
    slab();
    K.wire([[-x + 3, -y + 4, z], [-x + 3, -y + 4, h], [-x + 3, y - 4, h], [-x + 3, y - 4, z]], trim, 3);
    if (wide) K.wire([[-x + 3, -y + 4, h], [x - 3, -y + 4, h], [x - 3, -y + 4, z]], trim, 3);
  } else {
    iFuss(K, x - 8, y - 7, 10, wood);
    K.box([-x + 2, x - 2, -y + 2, y - 2, 10, z - 6], c, {f: drawers});
    slab();
    if (model === 'shelf') {
      K.box([-x, x, -y, y, z, h], c, {f: (W, H) => {
        const rows = wide ? 4 : 3, step = H / rows, n = Math.min(60, o.n || 0);
        let s = gR(-x + 5, -H + 5, W - 10, H - 6, shade(c, 0.62));
        for (let j = 0; j < rows; j++) {
          const base = -step * j;
          if (j) s += gR(-x, base, W, 4, face);
          for (let i = 0; i < 2 + Math.floor(n / (rows * (wide ? 1 : 2))); i++) {
            const a = -x + 8 + i * 8, height = step - 10 - (i * 13 + j * 7) % 9;
            s += gR(a, base - height, 7, height, [cream, '#d47350', '#529892', '#e7ac4c', '#88a4c7'][(i + j) % 5]) + gR(a, base - 5, 7, 1.6, cream);
          }
        }
        return s;
      }});
    } else if (model === 'coffee') {
      const a = -x + 31;
      K.box([a - 24, a + 24, -23, 18, z, z + 44], dark, {f: () =>
        gR(-22, -42, 44, 13, '#d4d7d4') + gC(-13, -36, 4, trim) + gC(13, -36, 4, '#73be99') +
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
        return s + gR(-W / 2, -H, W, 5, dark) + gL('M-32-14l26-48m-15 48l19-34', '#e6fbff', 5, gO(0.25));
      }});
    }
  }
  if (nt) {
    const edge = model === 'bed' || model === 'bench' || model === 'daybed' ? z - 16 : z - 6;
    K.box([-x + 6, x - 6, y - 3, y, edge - 3, edge], light, {ng: 1});
  }
  return K.out();
}
