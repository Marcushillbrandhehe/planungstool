// --- Knopf im Bild mit kleinem Feld: zwei Regler und Ausschalten
function kgFeldH() {
  const t = kgT(), r = (k, ic, n) => '<label class="kgr" for="kg-' + k + '">' + ic + '<span>' + n + '</span><input type="range" id="kg-' + k + '" min="0" max="100" step="5" value="' + t[k] + '" style="--v:' + t[k] + '%" aria-valuetext="' + (t[k] ? t[k] + ' Prozent' : 'aus') + '"></label>';
  return '<div class="kgf" id="kgf" role="group" aria-label="Musik und Geräusche">' + r('m', KGMU, 'Musik') + r('g', KGGE, 'Geräusche') + '<button type="button" class="kgaus" data-act="kgaus">Ton ausschalten</button></div>';
}
const kgBtn = () => { const an = kgAn(), n = an ? 'Musik und Geräusche einstellen' : 'Musik und Geräusche einschalten'; return '<button type="button" class="nightbtn kgb" data-act="klang" aria-pressed="' + an + '"' + (an ? ' aria-expanded="' + !!ui.kgo + '"' : '') + ' title="' + n + '" aria-label="' + n + '">' + (an ? TONA : TONZ) + '</button>'; };
// Das Feld liegt mitten im Bild. Nach jedem Zeichnen kommt es wieder hinein, solange es offen ist
function kgZeig() { const st = document.getElementById('gsstage'), f = document.getElementById('kgf'), an = kgAn() && !!ui.kgo && !!st; if (!an) { if (f) f.remove(); } else if (!f) st.insertAdjacentHTML('beforeend', kgFeldH()); }
function kgNeu(foc) { const w = document.querySelector('#gscard .kgb'); kgZeig(); if (!w) return; w.outerHTML = kgBtn(); if (foc) { const b = document.querySelector('#gscard .kgb'); if (b) b.focus({preventScroll: true}); } }
function kgSet(ch) { S.set.ton = Object.assign({}, kgT(), ch); save(); }
function kgKlick() { // aus: einschalten und das Feld zeigen, an: das Feld auf und zu
  if (!kgAn()) { const t = kgT(); kgSet({a: true, m: t.m || t.g ? t.m : KGD.m, g: t.m || t.g ? t.g : KGD.g}); ui.kgo = true; tonInit(); if (!auC) toast('Dieser Browser kann hier keinen Ton abspielen.'); kgPegel(); tonPlan(); } else ui.kgo = !ui.kgo;
  kgNeu(true);
}
function kgAusM() { kgSet({a: false}); ui.kgo = false; kgPegel(); kgSync(); kgNeu(true); }
function kgRegler(e) { const k = e.id.slice(3), v = +e.value; e.style.setProperty('--v', v + '%'); e.setAttribute('aria-valuetext', v ? v + ' Prozent' : 'aus'); kgSet({[k]: v}); tonInit(); kgPegel(); tonPlan(); }
// Ein Tipp daneben oder Esc schließt das Feld. Nach dem Neuladen darf der Browser erst nach dem ersten Tipp etwas abspielen
document.addEventListener('pointerdown', e => { if (ui.kgo && !(e.target instanceof Element && e.target.closest('.kgb,.kgf'))) { ui.kgo = false; kgNeu(); } }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.kgo) { ui.kgo = false; kgNeu(true); e.stopPropagation(); } }, true);
['pointerdown', 'pointerup', 'click', 'keydown'].forEach(n => document.addEventListener(n, () => { if (S && kgAn() && view === 'haus' && (!auC || auC.state !== 'running')) { tonInit(); tonPlan(); } }, true));
