// --- Vollbild (v32): nur das Bild. Wo der Browser es erlaubt, echtes Vollbild, sonst füllt das Bild das ganze Fenster.
// Am Handy liegt das Bild dabei immer quer: Der Browser dreht den Schirm, und wo er das nicht kann, dreht CSS das Bild.
// Dreht man das Handy selbst zur Seite, geht das Vollbild von allein auf (fsDreh) und beim Zurückdrehen wieder zu.
// Nur in einem hohen, schmalen Fenster am Computer wischt man zur Seite (gspan)
const FSA = LI('<path d="M15 3h6v6M21 3l-7 7M3 21l7-7M9 21H3v-6"/>'), FSZ = LI('<path d="m14 10 7-7M20 10h-6V4M3 21l7-7M4 14h6v6"/>');
const fsBtn = () => '<button type="button" class="nightbtn gsfsb" data-act="gsfs" title="' + (ui.fs ? 'Vollbild verlassen' : 'Vollbild') + '" aria-label="' + (ui.fs ? 'Vollbild verlassen' : 'Grundstück im Vollbild ansehen') + '">' + (ui.fs ? FSZ : FSA) + '</button>';
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
function fsExit() { const f = document.exitFullscreen || document.webkitExitFullscreen; if (f && fsEl()) { const p = f.call(document); if (p && p.catch) p.catch(() => {}); } }
function fsOff() { ui.returnHome=false; ui.fs = ui.fsd = ui.fso = false; document.documentElement.classList.remove('gsfs'); fsVp(false); fsExit(); }
function fsVoll() { // echtes Vollbild, wo der Browser es erlaubt. Über den Knopf bleibt der Schirm quer, beim Drehen folgt er dem Handy
  const r = document.documentElement, f = r.requestFullscreen || r.webkitRequestFullscreen, o = screen.orientation; if (!f) return;
  try {
    const p = f.call(r, {navigationUI: 'hide'});
    if (p && p.then) p.then(() => { if (!ui.fs) fsExit(); else if (!ui.fsd && o && o.lock && matchMedia('(pointer: coarse)').matches) return o.lock('landscape'); }).catch(() => {});
  } catch (e) {}
}
function fsSet(on, dreh) {
  if (!!ui.fs === on) return;
  if (on) {
    ui.fs = true; ui.fsd = !!dreh; ui.fso = false; ui.fsx = null; ui.fsy = scrollY; ui.gs = ''; document.documentElement.classList.add('gsfs'); fsVp(true); if(!ui.returnHome)fsVoll();
  } else { ui.fsn = fsLiegt(); if (ui.fsd && !ui.fsn) ui.fsy = fsHy; const back=ui.returnHome;fsOff();if(back){view=S.tab='heute';ui.in='';ui.vo=false;save();} }
  render();
  if (!on && ui.fsy != null) scrollTo(0, ui.fsy);
  if(!on&&view==='heute')g$('hero').focus({preventScroll:true});
  const b = document.querySelector('[data-act="gsfs"]'); if (b && !dreh) b.focus({preventScroll: true});
}
// Esc, die Zurück-Geste und F11 beenden das Vollbild am Tool vorbei
function fsChange() { if (fsEl()) return; if (ui.fs) fsSet(false); else if (ui.fsy != null && view === 'haus') { scrollTo(0, ui.fsy); ui.fsy = null; } }
// in einem hohen Fenster ist das Bild breiter als der Platz: Mitte zuerst, danach bleibt es, wo man hingewischt hat
const fsPan = () => { const p = ui.fs && document.getElementById('gspan'); return p && p.scrollWidth > p.clientWidth + 1 ? p : null; };
function fsPlace(x) {
  const p = fsPan(); if (!p) return;
  if (x != null) { p.scrollTo({left: p.scrollWidth / 2 + (x - 400) * Math.min(p.scrollWidth / GSV.w, p.clientHeight / GSV.h) - p.clientWidth / 2, behavior: rm()}); return; }
  p.scrollLeft = ui.fsx == null ? (p.scrollWidth - p.clientWidth) / 2 : ui.fsx * p.scrollWidth; p.onscroll = () => { ui.fsx = p.scrollLeft / p.scrollWidth; };
}
