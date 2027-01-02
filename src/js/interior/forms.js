// Die Bauform ist unabhängig von Stil und Farbe. Die Varianten teilen sich
// Stellfläche, Drehpunkte, Lichtquellen und Ablagen mit dem Original.
const IN_FORMS = {
  sofa: ['Holzrahmen', 'Modulsofa'], sessel: ['Loungesessel', 'Clubsessel'],
  stuhl: ['Freischwinger', 'Polsterstuhl'], dreh: ['Lamellenlehne', 'Chefsessel'],
  couch: ['Glastisch', 'Truhentisch'], esst: ['Kreuzgestell', 'Doppelsäule'],
  desk: ['Bockgestell', 'Doppelcontainer'], insel: ['Offenes Regal', 'Frühstücksbar'],
  kamin: ['Panoramakamin', 'Säulenkamin'], regal: ['Leiterregal', 'Fächerregal'],
  herd: ['Offener Unterbau', 'Doppelofen'], spuele: ['Waschtisch', 'Landhausbecken'],
  unter: ['Küchenregal', 'Breite Auszüge'], kuehl: ['Doppeltür', 'Gefrierschubladen'],
  bett: ['Schwebebett', 'Stauraumbett'], himmel: ['Dachgestell', 'Baldachin'],
  nachtt: ['Ablagetisch', 'Schubfächer'], schrank: ['Offene Garderobe', 'Drehtüren'],
  kommode: ['Offenes Sideboard', 'Schubfächer'], klavier: ['Bühnenpiano', 'Konzertklavier'],
  sitz: ['Runder Pouf', 'Sitzwürfel'], korb: ['Hundeliege', 'Hundesofa'],
  kratz: ['Kletterstufen', 'Katzenturm'], brett: ['Schwebebord', 'Mit Fächern'],
  hschrank: ['Offene Fächer', 'Klappfront'], stehl: ['Dreibein', 'Lichtsäule'],
  tischl: ['Dreibein', 'Pilzleuchte'], haenge: ['Pendellampen', 'Laterne'],
  teppich: ['Oval', 'Läufer'], rund: ['Blumenform', 'Achteck'],
  bench: ['Holzrahmen', 'Polsterbank'], daybed: ['Offene Liege', 'Polsterliege'],
  bed: ['Schwebebett', 'Stauraumbett'], shelf: ['Leiterregal', 'Fächerregal'],
  cart: ['Drei Ebenen', 'Mit Auszügen'], bar: ['Kreuzgestell', 'Doppelsäule']
};
const inFormNames = it => IN_FORMS[it.model || it.id] ||
  (it.v ? (['studio', 'garden', 'mirror'].includes(it.model) ? IN_FORMS.desk : IN_FORMS.kommode) : null);

function inFormDialog() {
  const e = inNow() && inPl(ui.in)[ui.ip];
  if (!e) return;
  const it = inIt(e[0]), forms = inFormNames(it);
  if (!forms) return;
  const cards = ['Original', ...forms].map((label, form) => {
    const on = (e[8] || 0) === form;
    return '<button type="button" class="in-form" data-act="inchooseform" data-form="' + form +
      '" aria-pressed="' + on + '">' + inStylePreview(it, e[3], e[7] || 0, form) +
      '<b>' + label + '</b><span aria-hidden="true">' + (on ? '✓' : '') + '</span></button>';
  });
  dlg('<div class="in-design"><p class="kick">' + esc(it.n) + '</p><h2 id="dlg-h">Bauform wählen</h2>' +
    '<p class="mute">Kostenlos wechseln. Farbe und Design bleiben erhalten.</p><div class="in-forms">' +
    cards.join('') + '</div><div class="in-buy-style"><button type="button" class="btn" data-act="indesign">Zum Design</button>' +
    '<button type="button" class="btn" data-act="close">Schließen</button></div></div>');
}
function inFormChoose(form) {
  const e = inNow() && inPl(ui.in)[ui.ip];
  if (!e || !inFormNames(inIt(e[0])) || ![0, 1, 2].includes(form)) return;
  closeDlg();
  inTool(q => { q[6] ??= 0; q[7] ??= 0; q[8] = form; }, '[data-act=inform]');
}

// Rahmen mit einer offenen Seite, tatsächlich getrennten Fächern oder einzelnen Schubladen.
function inFrame(K, x, y, w, d, z, h, c, rows, cols, open) {
  const left = x - w / 2, right = x + w / 2, back = y - d / 2, front = y + d / 2;
  const t = Math.min(4, w / 12, h / 8), cell = (w - t) / cols, step = (h - t) / rows;
  if (!open) K.box([left, right, back, front - 3, z, z + h], shade(c, 0.78));
  else {
    K.box([left, right, back, back + 2, z, z + h], shade(c, 0.64));
    // Die Trennwände zwischen die Böden setzen. Sich schneidende
    // Bretter könnten in der isometrischen Ansicht ganze Fächer verdecken.
    for (let j = 0; j <= rows; j++) {
      const pz = z + j * step;
      K.box([left, right, back + 2, front, pz, pz + t], iHi(c), {ng: 1});
      if (j === rows) break;
      for (let a = 0; a <= cols; a++) {
        const px = left + a * cell;
        K.box([px, px + t, back + 2, front, pz + t, pz + step], c);
      }
    }
    return;
  }
  for (let j = 0; j < cols; j++) for (let a = 0; a < rows; a++) {
    const px = left + t / 2 + j * cell, pz = z + t / 2 + a * step;
    K.box([px, px + cell - 1, front - 3, front, pz, pz + step - 1], a % 2 ? c : iHi(c), {
      f: (W, H) => W > 35 ? gR(-W / 5, -H * 0.65, W * 0.4, 3, '#735238', ' rx="1.5"') : iK(0, -H / 2, 2.4)
    });
  }
}
function inTableBase(K, x, y, z, c, open, desk) {
  if (open) {
    for (const a of [-x + 12, x - 12]) {
      const s = y - 5;
      for (const side of [-1, 1]) K.wire([[a + side * 2, side * s, 2], [a + side * 2, -side * (s - 4), z - 2]], '#584538', 5);
      K.box([a - 5, a + 5, -s, s, z - 5, z], c);
    }
    K.box([-x + 10, x - 10, -3, 3, z * 0.45, z * 0.45 + 5], c);
  } else if (desk) {
    const width = Math.min(x * 0.52, 46);
    for (const a of [-1, 1]) inFrame(K, a * (x - width / 2 - 3), 0, width, 2 * y - 6, 0, z, c, 3, 1, false);
  } else for (const a of [-x / 2, x / 2]) {
    const r = Math.min(x / 2 - 4, y - 3, 28);
    K.cyl(a, 0, 0, 5, r, shade(c, 0.65)).lat(a, 0, [[5, r * 0.82], [z / 2, r * 0.39], [z, r * 0.78]], c);
  }
}
function inSeatShape(K, x, y, z, h, c, open) {
  const wood = '#975e39', edge = shade(c, 0.79), pillows = x > 64 ? 2 : 1;
  if (open) {
    for (const a of [-x + 6, x - 6]) {
      for (const b of [-y + 6, y - 6]) K.wire([[a, b, 2], [a * 0.92, b * 0.8, z - 14]], wood, 5.2);
      K.box([a - 3, a + 3, -y, -y + 6, z - 18, h], wood);
    }
    K.box([-x, x, -y, y, z - 19, z - 13], wood);
    for (const k of [0.2, 0.56, 0.92]) {
      const b = z + (h - z - 6) * k;
      K.box([-x, x, -y, -y + 5, b, b + 6], wood);
    }
    K.soft([-x + 2, x - 2, -y + 6, y, z - 13, z], c, 5);
    for (let j = 0; j < pillows; j++) {
      const l = -x + 10 + (x * 2 - 20) / pillows * j;
      K.soft([l, l + (x * 2 - 20) / pillows - 1, -y + 6, -y + 22, z, h - 4], j ? c : iHi(c), 6);
    }
  } else {
    const a = x - 17, n = x > 64 ? 3 : 1;
    K.box([-x + 6, x - 6, -y + 6, y - 6, 0, 8], '#563931');
    K.soft([-x, x, -y, y, 7, z - 13], edge, 6);
    for (const s of [-1, 1]) K.soft([s < 0 ? -x : a, s < 0 ? -a : x, -y, y, z - 13, h - 12], c, 7);
    for (let j = 0; j < n; j++) {
      const left = -a + 2 * a * j / n, right = left + 2 * a / n;
      K.soft([left, right, -y + 21, y, z - 13, z], iHi(c), 5);
      K.soft([left, right, -y, -y + 21, z - 13, h], c, 8);
    }
  }
}
function inBedShape(K, x, y, z, h, c, open, canopy) {
  const head = canopy ? 92 : h, wood = '#94613c', linen = mix(c, '#ffffff', 0.65);
  if (open) {
    K.box([-x * 0.64, x * 0.64, -y + 15, y - 22, 0, z - 22], shade(c, 0.53))
      .box([-x, x, -y, y, z - 22, z - 15], wood);
    for (const a of [-x + 5, x - 5]) K.box([a - 3, a + 3, -y, -y + 6, 8, head], wood);
    for (let b = z; b < head - 6; b += 11) K.box([-x, x, -y + 6, -y + 10, b, b + 7], wood);
  } else {
    inFrame(K, 0, 0, x * 2, y * 2, 0, z - 15, c, 1, 3, false);
    for (let j = 0; j < 5; j++) {
      const left = -x + x * 2 * j / 5;
      K.soft([left, left + x * 2 / 5, -y, -y + 12, z - 15, head - Math.abs(2 - j) * 5], c, 6);
    }
  }
  K.soft([-x + 1, x - 1, -y + 12, y - 1, z - 15, z - 5], '#fff5e3', 4)
    .soft([-x + 1, x - 1, -y + 55, y, z - 5, z], c, 2);
  for (const a of [-x / 2, x / 2]) K.soft([a - x * 0.42, a + x * 0.42, -y + 15, -y + 49, z - 5, z + 10], linen, 6);
  if (canopy) {
    const level = open ? h - 44 : h - 6;
    for (const a of [-x + 3, x - 3]) for (const b of [-y + 3, y - 3]) K.cyl(a, b, 0, level, 3, wood);
    for (const a of [-x + 3, x - 3]) K.wire([[a, -y + 3, level], [a, y - 3, level]], wood, 4);
    if (open) {
      for (const b of [-y + 3, y - 3]) K.wire([[-x + 3, b, level], [0, b, h], [x - 3, b, level]], wood, 4);
      K.wire([[0, -y + 3, h], [0, y - 3, h]], wood, 4);
    } else {
      K.soft([-x, x, -y, y, level, h], linen, 2);
      for (const a of [-x + 6, x - 6]) K.box([a - 6, a + 6, -y, y, level - 18, level], c);
    }
  }
}
function inShelfShape(K, x, y, h, c, open, n) {
  const count = h > 165 ? 5 : 4, step = (h - 5) / count;
  if (open) {
    for (const a of [-x + 3, x - 3]) for (const b of [-1, 1]) {
      K.wire([[a, (y - 2) * b, 0], [a, (y - 4) * b, h - 4]], '#654833', 4);
    }
    for (let j = 0; j <= count; j++) K.box([-x, x, -y, y, j * step, j * step + 5], c, {ng: 1});
  } else inFrame(K, 0, 0, 2 * x, 2 * y, 0, h, c, count, 3, true);
  let books = Math.min(60, n ?? 32);
  for (let j = 0; j < count && books > 0; j++) {
    const cols = open ? 1 : 3, cell = (x * 2 - 4) / cols, z = (h - 4) * j / count + 5;
    for (let k = 0; k < cols && books > 0; k++) {
      const start = -x + 7 + k * cell, max = Math.min(books, Math.floor((cell - 8) / 5));
      let art = '';
      for (let a = 0; a < max; a++) {
        const height = step - 10 - (a * 3 + j) % 8;
        art += gR(5 * a - max * 2.5, -height, 4.7, height, INBC[(a + j + k) % INBC.length]) +
          gR(5 * a - max * 2.5, -height + 4, 4.7, 1.5, '#fff3d4');
      }
      if (max) K.box([start, start + max * 5, -y + 3, y - 3, z, z + step - 10], '#c89b68', {f: () => art});
      books -= max;
    }
  }
}
function inFormFurniture(it, c, o) {
  const {id, h} = it, x = it.w / 2, y = (it.d || it.dp || it.w) / 2, open = o.form === 1;
  const K = iM(o.r, o.design), metal = '#425166', wood = '#98613e', shadeC = shade(c, 0.76);
  const plate = z => K.box([-x, x, -y, y, z - 5, z], c);
  if (id === 'stehl' || (id === 'sitz' && open)) K.rs(x * 0.9);
  else if (it.t === 'b') K.sh(-x + 3, x - 3, -y + 3, y - 3);
  switch (id) {
    case 'sofa': case 'sessel':
      inSeatShape(K, x, y, 43, h, c, open);
      break;
    case 'bett': case 'himmel':
      inBedShape(K, x, y, 55, h, c, open, id === 'himmel');
      break;
    case 'stuhl': case 'dreh': {
      const office = id === 'dreh';
      if (office) {
        K.cyl(0, 0, 5, 40, 4, metal);
        for (const a of [-16, 16]) for (const b of [-16, 16]) {
          K.cyl(a, b, 0, 5, 4, metal).wire([[0, 0, 11], [a, b, 5]], metal, 4);
        }
      } else if (open) {
        for (const a of [-17, 17]) K.wire([[a, -18, 2], [a, 18, 2], [a, 18, 40], [a, -18, 40], [a, -18, 85]], metal, 3.2);
      } else iFuss(K, 16, 17, 39, wood);
      K.soft([-x, x, -y + 5, y, 38, 47], c, 4);
      if (open) {
        if (office) K.box([-3, 3, -y, -y + 5, 38, h - 5], metal);
        for (let j = 0; j < 3; j++) K.box([-x, x, -y, -y + 5, h - 28 + j * 10, h - 21 + j * 10], c);
      } else {
        K.soft([-x, x, -y, -y + 10, 39, h], shadeC, 5);
        for (const a of [-x + 3, x - 3]) K.soft([a - 3, a + 3, -y + 9, y - 4, 46, 64], c, 3);
      }
      break;
    }
    case 'couch':
      if (open) {
        K.box([-43, 43, -43, 43, 6, 9], wood);
        iFuss(K, 40, 40, 35, metal);
        K.box([-47, 47, -47, 47, 35, 38], '#77b9c9', {tc: '#c4e3e5', t: () => gL('M-42-10l20-31M-38-3l25-38', '#fff', 3, gO(0.65))});
      } else {
        inFrame(K, 0, 0, 90, 90, 0, 33, c, 1, 2, false);
        plate(h);
      }
      break;
    case 'esst': case 'desk':
      inTableBase(K, x, y, h - 5, c, open, id === 'desk');
      plate(h);
      break;
    case 'regal':
      inShelfShape(K, x, y, h, c, open, o.n);
      break;
    case 'schrank':
      if (open) {
        inFrame(K, 0, 0, x * 2, y * 2, 0, h, c, 1, 1, true);
        K.wire([[-x + 3, 0, h - 16], [x - 3, 0, h - 16]], metal, 3);
        for (let a = -x + 17, j = 0; a < x - 10; a += 18, j++) {
          K.wire([[a, 0, h - 16], [a, 0, h - 25], [a, 17, h - 32]], wood, 2);
          K.soft([a - 6, a + 6, -16, 16, 65 + j % 3 * 12, h - 28], INBC[j], 4);
        }
        inFrame(K, 0, 0, 2 * x - 10, 2 * y - 4, 4, 45, c, 1, 2, false);
      } else {
        K.box([-x + 3, x - 3, -y, y - 5, 7, h - 7], shadeC);
        for (const a of [-39, 0, 39]) K.box([a - 19, a + 19, y - 5, y, 8, h - 7], a ? c : iHi(c), {f: () => iGrf(-2, -95, 29)});
        K.box([-x, x, -y, y, 0, 7], wood).box([-x, x, -y, y, h - 7, h], c);
      }
      break;
    case 'nachtt': case 'kommode': case 'unter':
      if (open) iFuss(K, x - 5, y - 5, 12, wood);
      inFrame(K, 0, 0, x * 2 - 3, y * 2 - 3, open ? 12 : 0, h - (open ? 17 : 5), c, open ? 2 : 3, id === 'kommode' ? 2 : 1, open);
      plate(h);
      break;
    case 'brett':
      if (open) K.box([-x, x, -y, y, 1, 4], c);
      else inFrame(K, 0, 0, 2 * x, 2 * y, -10, 14, c, 1, 3, true);
      break;
    case 'hschrank':
      inFrame(K, 0, 0, 2 * x, 2 * y, -28, 56, c, open ? 2 : 1, open ? 2 : 1, open);
      break;
    case 'kuehl':
      K.box([-x, x, -y, y - 6, open ? 3 : 62, h], shadeC);
      if (open) {
        for (const a of [-17, 17]) K.box([a - 16, a + 16, y - 6, y, 4, h], c, {f: () => iGrf(a < 0 ? 9 : -12, -112, 62)});
      } else {
        inFrame(K, 0, 0, 2 * x, 2 * y, 0, 62, c, 2, 1, false);
        K.box([-x, x, y - 6, y, 62, h], c, {f: () => iGrf(-26, -76, 46) + gR(-16, -77, 20, 26, '#fff3d4') + gC(-6, -75, 3, '#cb6654')});
      }
      break;
    case 'spuele': case 'herd': {
      const sink = id === 'spuele';
      if (open) {
        iFuss(K, x - 4, y - 4, 62, metal);
        K.box([-x, x, -y, y, 12, 16], c).box([-x, x, -y, y, 62, 86], c, {
          f: sink ? undefined : () => [-20, -7, 7, 20].map(a => gC(a, -12, 4, metal) + gL('M' + a + '-15v3', '#fff', 1.2)).join('')
        });
      } else if (sink) {
        inFrame(K, 0, 0, 2 * x, 2 * y, 0, 64, c, 1, 2, false);
        K.box([-x, x, -y, y - 7, 64, 86], c);
      }
      else for (const z of [0, 43]) K.box([-x, x, -y, y, z, z + 42], c, {
        f: () => gR(-25, -30, 50, 25, o.on ? '#9a5226' : '#263344', ' rx="3"') + gR(-23, -38, 46, 4, metal)});
      if (sink) {
        K.box([-x, x, -y, open ? y : y - 7, 86, 91], '#eae2d0', {t: () => gR(-38, -20, 49, 42, '#879caa', ' rx="6"') + gC(-14, 0, 3, metal)});
        if (!open) K.soft([-39, 12, y - 7, y, 64, 91], '#fdf9ea', 3);
        K.wire([[-12, -24, 91], [-12, -24, 117], [-12, -5, 117], [-12, -5, 109]], metal, 4);
      } else {
        K.box([-x, x, -y, y, 86, 91], metal, {t: () => [-15, 15].flatMap(a => [-14, 14].map(b => gC(a, b, 11, '#202936', ' stroke="#baced5" stroke-width="1.6"'))).join('')});
        K.cyl(15, -13, 91, 105, 12, '#be5e38').cyl(15, -13, 105, 108, 4, metal);
      }
      break;
    }
    case 'kamin': {
      const z = open ? 30 : 8, top = open ? 92 : 113;
      K.box([-x, x, -y, y, 0, z], shadeC).box([-x + 7, x - 7, -y, -y + 6, z, top], '#352b2d');
      for (const a of [-1, 1]) {
        if (open) K.box([a * 65 - 4, a * 65 + 4, -y, y, z, top], metal);
        else K.cyl(a * 54, 0, z, top, 16, c);
      }
      K.box([-x + 6, x - 6, -y, y, top, h - 7], c).box([-x, x, -y, y, h - 7, h], wood);
      for (const a of [-23, 0, 23]) {
        K.box([a - 11, a + 11, 0, 12, z, z + 6], wood);
        if (o.on) K.pic([a - 11, a + 11, -9, 0, z + 5, top - 4], iFire(open ? 0.62 : 0.8));
      }
      break;
    }
    case 'klavier': {
      if (open) {
        inTableBase(K, x, y, 58, metal, true, true);
        for (const a of [-60, 60]) K.box([a - 3, a + 3, -23, -18, 54, h - 5], metal);
      } else {
        K.box([-x, x, -y, -2, 0, h - 5], c);
        for (const a of [-58, 58]) K.cyl(a, 16, 0, 59, 9, wood);
        K.box([-21, 21, -2, 11, 0, 7], '#b28e49');
      }
      K.box([-x, x, -y, -4, h - 5, h], c).box([-x, x, -y, y, 58, 66], c, {t: () =>
        gR(-61, -2, 122, 26, '#fffdf5') + Array.from({length: 21}, (_, j) =>
          gR(-59 + j * 5.7, -2, 1, 26, '#9d9b99') + ([2, 6].includes(j % 7) ? '' : gR(-60 + j * 5.7, -2, 3, 14, '#21212d'))).join('')});
      break;
    }
    case 'sitz':
      if (open) K.lat(0, 0, [[0, 28], [7, 37], [30, 40], [43, 36]], c).cyl(0, 0, 43, 48, 34, iHi(c));
      else K.soft([-35, 35, -35, 35, 1, 48], c, 7).soft([-35, 35, -35, 35, 46, 55], iHi(c), 4);
      break;
    case 'korb':
      iFuss(K, 30, 28, 8, wood);
      K.soft([-37, 37, -34, 34, 8, 17], c, 4);
      if (!open) {
        K.soft([-37, 37, -37, -26, 12, 36], c, 5);
        for (const a of [-32, 32]) K.soft([a - 5, a + 5, -26, 34, 11, 29], c, 4);
      }
      if (o.dog !== false) K.pic([-24, 24, -23, 23, 16, 35], iDogNap(), true);
      break;
    case 'kratz':
      K.box([-x, x, -y, y, 0, 5], c);
      if (open) {
        K.cyl(0, 0, 5, 120, 6, wood);
        for (let j = 0; j < 3; j++) K.box([j % 2 ? -32 : -4, j % 2 ? 4 : 32, -20, 20, 31 + 32 * j, 37 + 32 * j], c);
      } else {
        inFrame(K, -6, 0, 49, 44, 5, 76, c, 2, 1, true);
        K.cyl(11, 0, 81, 120, 8, wood);
      }
      K.soft([-8, 32, -19, 19, 120, 125], c, 2);
      if (o.cat !== false) K.pic([-4, 30, -16, 16, 125, 156], iCat(0, 1, 0.92, o.k === 'night'), true);
      break;
    case 'stehl': case 'tischl': case 'haenge': {
      const lamp = o.on ? '#fff0b9' : iHi(c), p = it.li[0][2], radius = x * 0.88;
      if (id === 'haenge') {
        for (const a of (open ? [-20, 0, 20] : [0])) {
          const base = a ? 11 : 0;
          K.wire([[0, 0, o.cord || 82], [a, 0, base + 19]], metal, 1.8);
          if (open) K.cyl(a, 0, base, base + 19, 9, lamp);
          else K.box([-21, 21, -21, 21, 0, 29], lamp).box([-22, 22, -22, 22, 28, 32], metal);
        }
      } else if (open) {
        for (const [a, b] of [[-1, 0], [1, -0.5], [0.35, 1]]) K.wire([[a * radius, b * radius, 0], [0, 0, p]], wood, 3);
        K.lat(0, 0, [[p - 9, radius], [h, radius * 0.65]], lamp);
      } else if (id === 'stehl') {
        K.cyl(0, 0, 0, 8, 18, metal).cyl(0, 0, 8, h - 5, 13, lamp).cyl(0, 0, h - 5, h, 14, metal);
      } else K.cyl(0, 0, 0, 38, 6, c).lat(0, 0, [[38, 18], [45, 17], [54, 11], [58, 5]], lamp);
      break;
    }
    case 'teppich': case 'rund': {
      let art = '';
      if (id === 'teppich') art = open ? gE(0, 0, x, y, c) + gE(0, 0, x - 9, y - 9, iHi(c)) :
        gR(-x, -y * 0.52, x * 2, y * 1.04, c, ' rx="6"') + gL('M-100-30H100M-100 30H100', '#ffedca', 3);
      else if (open) {
        for (let j = 0; j < 8; j++) art += gC(53 * Math.cos(j * Math.PI / 4), 53 * Math.sin(j * Math.PI / 4), 35, c);
        art += gC(0, 0, 46, iHi(c));
      } else art = gP('M-36-85H36L85-36V36L36 85H-36L-85 36V-36Z', c, ' stroke="#fff1d1" stroke-width="4"');
      K.flat([-x, x, -y, y, 0, 0.5], art);
      break;
    }
  }
  return K.out();
}
