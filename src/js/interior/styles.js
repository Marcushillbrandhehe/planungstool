// Die Position in dieser Liste ist die gespeicherte Designnummer am Möbel.
// Neue Stile deshalb hinten anfügen. Der Kauf gilt für das ganze Haus.
const IN_STYLES = [
  {name: 'Klassisch', price: 0},
  {name: 'Nordisch', price: 0},
  {name: 'Art déco', price: 0},
  {name: 'Landhaus', price: 4, dark: '#805e3b', mid: '#92a87b', pale: '#fff2d6', ink: '#fff7dd', accent: '#6e8958', round: 1.05,
    text: 'Salbeigrün und warmes Holz mit Kassetten und Karostoff.'},
  {name: 'Loft', price: 5, dark: '#202b38', mid: '#535963', pale: '#c88d5b', ink: '#202a32', accent: '#ecaa6c', round: 0.45,
    text: 'Dunkler Stahl, kupferfarbene Nieten und sichtbare Streben.'},
  {name: 'Küste', price: 6, dark: '#184576', mid: '#3896b7', pale: '#e9fcff', ink: '#f0faff', accent: '#154e81', round: 0.9,
    text: 'Seeblau und Weiß mit Streifen und schmalen Planken.'},
  {name: 'Retro', price: 7, dark: '#673431', mid: '#de7043', pale: '#ffcb65', ink: '#ffe2a1', accent: '#af3f2a', round: 1.3,
    text: 'Runde Formen und Bögen in Orange, Honiggelb und Nussbraun.'},
  {name: 'Blüte', price: 8, dark: '#814261', mid: '#e590ac', pale: '#fff0e8', ink: '#fff4ee', accent: '#aa3966', round: 1.2,
    text: 'Rosé und Creme mit kleinen Blüten und geschwungenen Kanten.'},
  {name: 'Neon', price: 9, dark: '#130e35', mid: '#443183', pale: '#897bdf', ink: '#60fff3', accent: '#ff71d0', round: 0.5,
    text: 'Violette Flächen mit leuchtend türkisen Kanten und pinken Akzenten.'}
];
const inStyleValid = i => Number.isInteger(i) && i >= 0 && i < IN_STYLES.length;
const inStyleOwned = (hm, i) => inStyleValid(i) && (!IN_STYLES[i].price || !!hm.styles?.includes(i));
function inStyleUnlock(i) {
  if (!inStyleValid(i) || inStyleOwned(S.hm, i)) return false;
  const {name, price} = IN_STYLES[i];
  if (!(S.coins >= price)) return false;
  (S.hm.styles ??= []).push(i);
  inPay(price, false);
  coinLog(-price, 'Möbeldesign „' + name + '“', false);
  return true;
}

// Grundfarbe und Helligkeitsunterschiede bleiben unter dem Material erkennbar.
// Die Absetzungen der Beschläge und die Lichtquellen behalten ihre eigene Farbe.
function inStylePaint(svg, design) {
  const style = IN_STYLES[design], colors = new Map();
  return svg.replace(/(fill|stroke)="(#[\da-f]{6})"/gi, (s, prop, hex) => {
    if (hex === style.ink || hex === style.accent || hex === '#fff1aa' || hex === '#ffdf95' || hex === '#eac482') return s;
    if (!colors.has(hex)) {
      const [r, g, b] = hex.slice(1).match(/../g).map(v => parseInt(v, 16));
      const l = (r + 2 * g + b) / 4;
      if (style.price) {
        const base = l < 148 ? mix(style.dark, style.mid, l / 148) : mix(style.mid, style.pale, (l - 148) / 107);
        colors.set(hex, mix(hex, base, design === 8 ? 0.87 : 0.73));
      } else {
        const bright = design === 1;
        const tint = bright ? (l < 104 ? '#b58252' : '#fff5dd') : (l > 208 ? '#ffd48c' : '#142339');
        colors.set(hex, mix(hex, tint, bright ? 0.38 : 0.48));
      }
    }
    return prop + '="' + colors.get(hex) + '"';
  });
}

// Dekor in lokalen Koordinaten der Holz- oder Stofffläche, vor der Projektion.
// Der Rand bleibt frei, damit der Besatz auch auf gerundeten Kissen sitzt.
function inStylePanel(i, width, height, fabric) {
  const {ink, accent} = IN_STYLES[i], w = width - 6, h = height - 6;
  if (w < 13 || h < 8) return '';
  const frame = (d, col, r = 0, stroke = 2) => gR(d, d, w - 2 * d, h - 2 * d, 'none',
    ' rx="' + r + '" stroke="' + col + '" stroke-width="' + stroke + '"');
  const band = (x, y, a, b, color, alpha) => gR(x, y, a, b, color, gO(alpha));
  const corners = (r, color) => [4, w - 4].map(x => gC(x, 4, r, color) + gC(x, h - 4, r, color)).join('');
  let s = '';
  if (i === 3) {
    if (fabric) {
      for (let x = 2; x < w - 5; x += 14) s += band(x, 0, 5, h, ink, 0.42);
      for (let y = 2; y < h - 5; y += 14) s += band(0, y, w, 5, ink, 0.42);
    } else {
      s = frame(1, ink, 2, 2.5);
      if (w > 24 && h > 16) s += frame(5, accent, 1, 1.6);
      if (w > 78) s += band(w / 2 - 1.5, 1, 3, h - 2, ink, 1);
    }
  } else if (i === 4) {
    s = frame(1, ink, 0, 3);
    if (fabric) {
      for (let x = 7; x < w - 4; x += 12) s += gL('M' + x + ' 4V' + (h - 4), accent, 1.6, ' stroke-dasharray="3 3"');
    } else if (h > 18) {
      s += gL('M3 3L' + (w - 3) + ' ' + (h - 3) + 'M3 ' + (h - 3) + 'L' + (w - 3) + ' 3', ink, 3);
    }
    s += corners(1.7, accent);
  } else if (i === 5) {
    const n = Math.max(1, Math.round((fabric ? w : h) / 13));
    for (let j = 0; j < n; j++) {
      if (fabric) s += band((j + 0.22) * w / n, 0, w / n * 0.46, h, ink, 0.87);
      else s += band(0, j * h / n, w, 2.1, ink, 0.84) + band(0, j * h / n + 2, w, 1, accent, 0.58);
    }
    s += frame(1, ink, 1);
  } else if (i === 6) {
    const count = Math.max(1, Math.floor(w / 26)), cell = w / count, r = Math.min(cell / 2 - 2, h * 0.44);
    for (let j = 0; j < count; j++) {
      const x = (j + 0.5) * cell;
      if (fabric) {
        s += gC(x, h / 2, r, j % 2 ? ink : accent) + gC(x, h / 2, r * 0.55, j % 2 ? accent : ink);
      } else {
        s += gR(x - r, 1, 2 * r, h - 2, j % 2 ? ink : accent, ' rx="' + r + '"' + gO(0.82)) +
          gC(x, h - r, r * 0.52, j % 2 ? accent : ink);
      }
    }
  } else if (i === 7) {
    const cols = Math.max(1, Math.floor(w / 24)), rows = Math.max(1, Math.floor(h / 24));
    const r = Math.min(7.5, w / cols / 3, h / rows / 3);
    for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) {
      const x = (a + 0.5) * w / cols, y = (b + 0.5) * h / rows, swap = (a + b) % 2;
      for (let p = 0; p < 5; p++) {
        const t = p * 2 * Math.PI / 5;
        s += gC(x + r * Math.sin(t) * 0.68, y - r * Math.cos(t) * 0.68, r * 0.48, swap ? accent : ink);
      }
      s += gC(x, y, r * 0.4, swap ? ink : accent);
    }
    if (!fabric) s += frame(1, ink, 7);
  } else if (i === 8) {
    const l = Math.min(8, h / 3, w / 4);
    s = gL('M0 ' + l + 'L' + l + ' 0H' + w + 'V' + (h - l) + 'L' + (w - l) + ' ' + h + 'H0Z', ink, 2.3) +
      gL('M' + w * 0.23 + ' ' + (h - 4) + 'h' + w * 0.32 + 'M' + w * 0.6 + ' ' + (h - 4) + 'h' + w * 0.08, accent, 2.3);
  }
  return '<g transform="translate(3 3)">' + s + '</g>';
}
function inStyleTop(i, b, fabric) {
  const [x0, x1, y0, y1] = b, w = x1 - x0, h = y1 - y0;
  if (i < 3 || w < 24 || h < 19) return '';
  return '<g transform="translate(' + x0 + ' ' + y0 + ')">' + inStylePanel(i, w, h, fabric) + '</g>';
}
function inStyleBadge(i, x, y, w, h) {
  return i >= 3 ? '<g transform="translate(' + (x - w / 2) + ' ' + (y - h / 2) + ')">' + inStylePanel(i, w, h, true) + '</g>' : '';
}
