// Stil und Farbe sind unabhängig. Der Stil ändert das Material und die Verarbeitung,
// aber nie den Grundriss oder die Höhe einer tragenden Fläche.
function inTrim(design, w, h, fabric = false) {
  if (design >= 3) return '<g transform="translate(' + (-w / 2) + ' ' + -h + ')">' + inStylePanel(design, w, h, fabric) + '</g>';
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
  let svg = it.v ? inSeriesFurniture(it, color, o) : o.form && it.id !== 'insel' && inFormNames(it) ? inFormFurniture(it, color, o) : INDRAW[it.id](color, o);
  if (design) svg = inStylePaint(svg, design);
  if (it.v && vzM(it.v)) {
    vzEnsureDefs();
    svg = '<g filter="url(#vz-m' + vzM(it.v) + ')">' + svg + '</g>';
  }
  return svg;
}
function inStylePreview(it, color, i, form) {
  return inThumb(it, color, i, form).replace(/#gt-/g, '#preview-');
}
function inStyleHeader(label, heading) {
  return inThDefs().replace(/gt-/g, 'preview-') +
    '<div class="in-style-head"><p class="kick">' + esc(label) + '</p><span class="in-wallet">' + COIN + tsd(S.coins) +
    '<span class="vh"> Taler</span></span></div><h2 id="dlg-h">' + esc(heading) + '</h2>';
}
function inDesignDialog() {
  const e = inNow() && inPl(ui.in)[ui.ip];
  if (!e) return;
  const it = inIt(e[0]);
  const cards = IN_STYLES.map(({name, price}, i) => {
    const active = i === (e[7] || 0), owned = inStyleOwned(S.hm, i);
    const tag = active ? '✓ Aktiv' : owned ? (price ? 'Gekauft' : 'Gratis') :
      COIN + price + '<span class="vh"> Taler, Vorschau öffnen</span>';
    return '<button type="button" class="in-style" data-act="inchoose" data-design="' + i +
      '" aria-pressed="' + active + '">' + inStylePreview(it, e[3], i, e[8]) + '<b>' + name +
      '</b><span class="in-price' + (owned ? '' : ' buy') + '">' + tag + '</span></button>';
  });
  dlg('<div class="in-design">' + inStyleHeader(it.n, 'Design wählen') +
    '<p class="mute">Einmal kaufen, im ganzen Haus nutzen.</p><div class="in-styles">' + cards.join('') +
    '</div><div class="in-buy-style">' + (inFormNames(it) ? '<button type="button" class="btn" data-act="inform">Bauform wählen</button>' : '') +
    '<button type="button" class="btn" data-act="close">Schließen</button></div></div>');
}
let inStyleOffer = null;
function inDesignChoose(i) {
  const e = inNow() && inPl(ui.in)[ui.ip];
  if (!e || !inStyleValid(i)) return;
  if (inStyleOwned(S.hm, i)) {
    closeDlg();
    inTool(q => { q[6] ??= 0; q[7] = i; }, '[data-act=indesign]');
    return;
  }
  const it = inIt(e[0]), {name, price, text} = IN_STYLES[i], missing = price - S.coins;
  inStyleOffer = {e, i};
  const examples = ['sofa', 'bett', 'insel', 'kommode'].filter(id => id !== it.id).slice(0, 3);
  dlg('<div class="in-design">' + inStyleHeader(it.n, name) +
    '<p class="mute">' + text + '</p><div class="in-sample">' + inStylePreview(it, e[3], i, e[8]) +
    '<div aria-hidden="true">' + examples.map(id => inStylePreview(INM[id], 0, i)).join('') + '</div></div>' +
    '<p>Du schaltest „' + name + '“ für alle Möbel frei. Nur dieses Stück wechselt jetzt das Design.</p>' +
    (missing > 0 ? '<p class="in-short" role="status">Dir fehlen noch ' + tsd(missing) + ' Taler.</p>' : '') +
    '<div class="in-buy-style"><button type="button" class="btn" data-act="indesign">Zurück</button>' +
    '<button type="button" class="btn pri" data-act="inbuystyle" data-design="' + i + '"' +
    (missing > 0 ? ' disabled' : '') + '>Für ' + price + ' Taler kaufen</button></div></div>');
}
function inDesignBuy(i) {
  const offer = inStyleOffer;
  inStyleOffer = null;
  if (!offer || offer.i !== i || !inNow() || offer.e !== inPl(ui.in)[ui.ip]) {
    closeDlg();
    return;
  }
  // Preis und Guthaben beim Bestätigen erneut prüfen. Erst zusammen mit dem Möbel speichern.
  const bought = inStyleUnlock(i);
  inDesignChoose(i);
  if (bought) toast('„' + IN_STYLES[i].name + '“ ist jetzt für alle Möbel verfügbar.');
}

// Arbeitsinsel. Nur die freie Hälfte der Platte ist eine Abstellfläche.
INDRAW.insel = (c, o) => {
  const K = iM(o.r, o.design), metal = IN_STYLES[o.design]?.ink || (o.design === 1 ? '#775235' : '#d9ac68');
  const front = (w, h) => {
    let s = '';
    for (const x of [-80, -26, 28]) {
      for (const [y, height] of [[-h + 2, 20], [-h + 24, h - 26]]) {
        s += iTu(x, y, 52, height, c);
        if (height > 30 && o.design >= 3) s += '<g transform="translate(' + x + ' ' + (y + 10) + ')">' + inStylePanel(o.design, 52, height - 11, false) + '</g>';
        s += [3, 6, 7].includes(o.design) ? gC(x + 26, y + 7, 3.6, metal) : gR(x + 13, y + 5, 26, 3.2, metal, ' rx="1.5"');
      }
    }
    return s;
  };
  const top = () => {
    let s = o.design >= 3 ? inStyleTop(o.design, [-3, 85, -42, 42], false) : o.design === 1 ? iMa(176, 90, '#c78d57') :
      gL('M4-45l23 18 2 9 37 26 22 3 M29-18l-9 13 3 12 M-25 45l9-10 14-1 14-14 M64-45l24 14', '#908e96', 1.4, gO(0.4));
    s += gR(-79, -33, 70, 65, '#242938', ' rx="4"');
    for (const x of [-61, -28]) for (const y of [-17, 11]) {
      s += gC(x, y, x < -50 ? 12 : 10, '#33394a', ' stroke="#b1bbc4" stroke-width="1.3"') +
        gL('M' + (x - 3) + ' ' + y + 'h6m-3 -3v6', '#9ba6af', 1);
    }
    return s + gR(-55, 26, 22, 1.5, '#aabac7') + gC(-27, 27, 1.6, '#e57354');
  };
  K.sh(-82, 82, -38, 38);
  if (o.form === 1) {
    inFrame(K, -44, 0, 76, 80, 0, 86, c, 3, 1, false);
    inFrame(K, 38, 0, 88, 80, 0, 86, c, 2, 1, true);
    for (let j = 0; j < 3; j++) K.cyl(36, 16, 5 + j * 4, 9 + j * 4, 16, '#efdfbb');
  } else if (o.form === 2) {
    // Freier Überhang und zwei Hocker unter der Arbeitsplatte.
    inFrame(K, 0, -19, 162, 46, 0, 86, c, 2, 3, false);
    for (const a of [-39, 39]) K.cyl(a, 25, 0, 4, 16, metal).cyl(a, 25, 4, 54, 4, metal)
      .cyl(a, 25, 20, 22, 12, metal).cyl(a, 25, 54, 62, 18, shade(c, 0.77));
  } else {
    K.box([-76, 76, -33, 33, 0, 9], '#554945')
      .box([-82, 82, -38, 38, 9, 86], c, {f: front, b: (w, h) => inTrim(o.design || 1, w, h)});
  }
  return K.box([-88, 88, -45, 45, 86, 92], o.design === 1 ? '#d2a16a' : o.design === 2 ? '#4b5964' : '#eee8db', {t: top}).out();
};
