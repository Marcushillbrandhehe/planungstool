// Karte in eine freie Ecke oder neben das Stück setzen, ohne es zu verdecken. Auf schmalen Bildschirmen steht sie als Leiste unter dem Bild
function inFit() {
  const st = document.getElementById('gsstage'), b = document.getElementById('gsbuy'); inPanTo(); const V = inVw(); if (!st || !b || !V || !inQ) return;
  const o = inFocus(), g = o && inBox(o), r = g && [V.X(g[0]), V.Y(g[1]), V.X(g[2]), V.Y(g[3])], W = st.clientWidth, H = st.clientHeight; b.style.left = b.style.top = ''; b.classList.toggle('up', !!r && (r[1] + r[3]) / 2 > H * 0.55); b.classList.toggle('rgt', !!r && (r[0] + r[2]) / 2 < V.p.clientWidth / 2);
  if (getComputedStyle(b).position !== 'absolute') return;
  const sl=-inKt[0], sy=-inKt[1];
  const w = b.offsetWidth, h = b.offsetHeight, m = 12, top = Math.min(62, H - h - m), cx = r ? (r[0] + r[2]) / 2 : W, cy = r ? (r[1] + r[3]) / 2 : H, on = (x, y) => { const p = iFl(400 + (x + sl - V.W / 2) / V.u, 460 - (V.H - y - sy) / V.u), t = Math.max(0, -Math.min(p[0], p[1])); return p[0] + t < INL && p[1] + t < INT && t * IQ < INZ; }; let best = {c: 1 / 0, l: W - w - m, t: H - h - m}; // on: gehört der Punkt zum Zimmer?
  const xs = [m, W - w - m].concat(r ? [r[2] + 14, r[0] - w - 14] : []).map(x => Math.max(m, Math.min(W - w - m, x)));
  for (const l of xs) for (let t = top; t <= H - h - m; t += 10) {
    const ov = r ? Math.max(0, Math.min(l + w, r[2] + 8) - Math.max(l, r[0] - 8)) * Math.max(0, Math.min(t + h, r[3] + 8) - Math.max(t, r[1] - 8)) : 0; let n = 0; for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) if (on(l + w * i / 4, t + h * k / 3)) n++;
    const c = ov * 3 + n * 26 + Math.hypot(l + w / 2 - cx, t + h / 2 - cy) * 0.5; if (c < best.c) best = {c, l, t};
  }
  b.style.left = best.l.toFixed(0) + 'px'; b.style.top = best.t.toFixed(0) + 'px';
}
// Stück und Karte in den sichtbaren Bereich holen. Am Handy bleibt das Bild beim Aussuchen ohnehin stehen
function inSee() {
  const st = document.getElementById('gsstage'), b = document.getElementById('gsbuy'), V = inVw(); if (!st || !b || !V || ui.fs || (!(ui.ip >= 0) && !ui.ig) || getComputedStyle(b).position !== 'absolute') return;
  const top = Math.max(0, navEnd()) + 10, low = innerHeight - 10 - navLow();
  const o = inFocus(), g = o ? inBox(o) : [0, 80, 0, 400], r = b.getBoundingClientRect(), s = st.getBoundingClientRect(), y = v => Math.max(s.top, Math.min(s.bottom, s.top + V.Y(v))); let a = Math.min(r.top, y(g[1])), z = Math.max(r.bottom, y(g[3]));
  if (z - a > low - top) { a = y(g[1]); z = Math.min(y(g[3]), a + low - top); }
  const d = a < top ? a - top : z > low ? Math.min(z - low, a - top) : 0; if (Math.abs(d) > 1) window.scrollBy({top: d, behavior: rm()});
}
// --- Kacheln und Seite
const inTh = {}, INDYN = ['uhr', 'kal', 'urk', 'pinn', 'regal', 'vase', 'kratz']; // diese Bilder ändern sich mit Uhrzeit, Aufgaben oder Jahreszeit
function inThumb(it, c, design = 0, form = 0) {
  const dy = INDYN.includes(it.id) || it.model === 'shelf', key = [it.id, c || 0, design, form].join('-'), b = it.t === 'g' ? [-90, -76, 180, 162] : it.t === 'w' && !it.dp ? [-it.w / 2, -it.h / 2, it.w, it.h + 3] : inPb(it, 0);
  if (dy || !inTh[key]) inTh[key] = '<svg viewBox="' + [b[0] - 3, b[1] - 3, b[2] + 6, b[3] + 6].map(gn).join(' ') + '" focusable="false">' + inStyled(it, c || 0, design, Object.assign({form, r: 0, on: !!it.v || it.g === 'licht' || it.g === 'nacht' || it.id === 'kamin' || it.id === 'tanne', se: seasonOf(today()), k: 'day', cord: 48, w: 118, h: 108}, dy ? inStat() : {})).replace(/hg-/g, 'gt-').replace(/ class="[^"]*"/g, '') + '</svg>';
  return '<span class="gsth" aria-hidden="true">' + inTh[key] + '</span>';
}
const inThDefs = () => '<svg class="gsshare" width="0" height="0" aria-hidden="true" focusable="false">' + inDefs().replace(/hg-/g, 'gt-') + '</svg>';
// Lange Namen dürfen auf den Kacheln getrennt werden
const inShy = t => t.replace(/(Schreibtisch|Ballwurf|Kleider|Weihnachts|Umzugs|Hänge|Abreiß|Glühwürmchen|Sternen|Freundschafts)(?=[a-zäöü]{4})/g, '$1&shy;');
function inKach(it) {
  const id = it.id, n = it.v ? S.vz.g[it.v][0] : inOwn(id), fr = it.v ? inStoredGift(it.v) : inFree(id), w = inWhere(id), l = inPl(ui.in), h = inLast(ui.in, id), lock = !n && it.req && !owns(it.req), short = it.p > balOf(it), on = ui.ig === id || (ui.ip >= 0 && !!l[ui.ip] && l[ui.ip][0] === id);
  const placed = h >= 0 ? l[h] : null, saved = it.v && fr > 0 ? S.hm.kept?.[id]?.at(-1) : null;
  const st = fr > 0 ? '<span class="gst can">' + (it.v ? (fr > 1 ? fr + ' verfügbar' : 'Geschenk') : (fr > 1 ? fr + ' ' : '') + 'im Lager') + '</span>' : n ? '<span class="gst gow">' + (h >= 0 ? 'steht hier' : w.length ? w[0].n : 'draußen') + (n > 1 ? ' ×' + n : '') + '</span>' : lock ? '<span class="gst glk">' + LOCKI + 'erst ' + ITEM[it.req].n + '</span>' : '<span class="gst ' + (short ? 'short' : 'can') + '">' + (it.night ? MOON : COIN) + tsd(it.p) + '<span class="vh"> ' + curOf(it) + '</span></span>';
  return '<button type="button" class="gstile ' + (n ? 'is-own' : lock ? 'is-lock' : short ? 'is-short' : 'is-can') + '" data-act="intile" data-it="' + id + '" aria-pressed="' + on + '">' + inThumb(it, saved?.[0] ?? placed?.[3] ?? 0, saved?.[2] ?? placed?.[7], saved?.[3] ?? placed?.[8]) + '<b>' + inShy(esc(it.n)) + '</b>' + st + '</button>';
}
// Muster als kleine Bilder: Ausschnitt der Tapete oder ein Stück Boden
const inSwPic = {};
function inSwatch(p) {
  const r = inNow(), l = p === 'w' ? INWALL : INFLOOR, nm = p === 'w' ? 'Tapete' : 'Boden', now = inOf(l, S.hm[p][r.id]);
  return '<div class="swrow"><h3>' + nm + ' <span class="mute">' + now[1] + '</span></h3><div class="insws" role="group" aria-label="' + nm + '">' + l.map(c => {
    const own = inHas(p, c[0], r), key = p + '-' + c[0], id = 'gt-' + key, pr = INP + (c[4] ? ' Nachttaler' : ' Taler');
    if (!inSwPic[key]) inSwPic[key] = '<svg viewBox="' + (p === 'w' ? '0 0 100 75' : '336 232 124 93') + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' + (p === 'w' ? '<defs>' + inPat(c, id) + '</defs>' + gR(0, 0, 100, 75, 'url(#' + id + ')') : iMx(INTF, inFloor(c, id))) + '</svg>';
    return '<button type="button" class="insw' + (ui.ig === key ? ' sel' : '') + '" data-act="inpaint" data-p="' + p + '" data-c="' + c[0] + '" aria-pressed="' + (now === c) + '" title="' + c[1] + (own ? '' : ', ' + pr) + '" aria-label="' + nm + ' ' + c[1] + (own ? '' : ' ansehen, ' + pr) + '">' + inSwPic[key] + (own ? '' : c[4] ? MOON : COIN) + '</button>';
  }).join('') + '</div></div>';
}
// Wie gemütlich ein Zimmer ist, hängt davon ab, wie viele verschiedene Stücke darin stehen
const INCOZY = [[0, 'Noch leer'], [1, 'Frisch eingezogen'], [4, 'Wohnlich'], [8, 'Gemütlich'], [12, 'Richtig gemütlich'], [16, 'Traumzimmer']];
const inCozy = r => { const n = new Set(inPl(r.id).map(e => e[0])).size, i = INCOZY.reduce((a, c, k) => (n >= c[0] ? k : a), 0); return {n, t: INCOZY[i][1], nx: INCOZY[i + 1]}; };
const inRooms = () => '<div class="inrooms" role="group" aria-label="Zimmer"><button type="button" class="inout" data-act="inout" aria-label="Nach draußen">' + inIc.out + '<span>Nach draußen</span></button><div class="inrl">' + INROOM.map(r => { const ok = inRoomOk(r); return '<button type="button" data-act="' + (ok ? 'inroom' : 'inlock') + '" data-r="' + r.id + '"' + (ok ? ' aria-pressed="' + (r.id === ui.in) + '"' : ' class="lk" aria-label="' + r.n + ', gesperrt. ' + needTxt(r.need) + '."') + '>' + (ok ? '' : LOCKI) + r.n + (ok ? TIPF : '') + '</button>'; }).join('') + '</div></div>';
const inPlanBtn = () => { const an = inWeit(), t = an ? 'Zurück ins Zimmer' : 'Ganzes Stockwerk zeigen'; return '<button type="button" class="nightbtn inzo" data-act="inplan" aria-pressed="' + an + '" title="' + t + '" aria-label="' + t + '">' + inIc.plan + '</button>'; };
const inZoomBtn = () => { const nah = !!ui.iz && !inWeit(), t = nah ? 'Ganzes Zimmer zeigen' : 'Näher heran'; return '<button type="button" class="nightbtn inzo" data-act="inzoom" aria-pressed="' + nah + '" title="' + t + '" aria-label="' + t + '">' + (nah ? inIc.zout : inIc.zin) + '</button>'; };
function vInnen() {
  const r = inNow(), tab = inTab(), nt = tab === 'nacht', z = inCozy(r);
  const st = INI.filter(it => inFree(it.id) > 0), gifts = inGiftInventory().map(k => inIt('v' + k));
  const groups = inRoomGroups(r, tab, gifts, st);
  const tabs = '<div class="gstabs intabs" role="group" aria-label="Was möchtest du aufstellen?">' + inTabs().map(t => {
    if (t[0] === 'vz') {
      const count = inInventoryCount();
      return '<button type="button" data-act="intab" data-t="vz" aria-pressed="' + (tab === 'vz') + '">' + t[3] + '<span>Inventar</span><i>' + count + '</i></button>';
    }
    const l = inItems(t[0]), o = l.filter(it => inOwn(it.id)).length;
    return '<button type="button" data-act="intab" data-t="' + t[0] + '" aria-pressed="' + (t[0] === tab) + '">' + (t[3] || GEMI) + '<span>' + t[1] + '</span><i>' + o + '<span class="vh"> von </span><span aria-hidden="true">/</span>' + l.length + '</i></button>';
  }).join('') + '</div>';
  const hint = tab === 'vz' ? 'Geschenke und weggeräumte Möbel bleiben hier, bis du sie antippst und im Zimmer aufstellst.' : st.length ? 'Im Lager: ' + listDe(st.slice(0, 4).map(it => it.n)) + (st.length > 4 ? ' und mehr' : '') + '. Ein Tipp auf die Kachel stellt es wieder auf.' : nt ? 'Diese Stücke gibt es nur für Nachttaler, also fürs weggelegte Handy.' : tab === 'wand' ? 'Eine neue Tapete oder ein neuer Boden kostet einmalig ' + INP + ' Taler. Danach nutzt du beides in jedem Zimmer.' : tab === 'licht' ? 'Lampen leuchten ab dem Abend. Mit der Nachtansicht siehst du es schon jetzt.' : tab === 'moebel' ? 'Zieh ein Möbel an seinen Platz. Tippe es an, um das Design zu wechseln oder es zu drehen.' : 'Zieh ein Stück im Zimmer an seinen Platz. Kleine Dinge passen auch auf Möbel und Fensterbänke.';
  const card = '<section class="card gscard plotcard inn' + (nt ? ' night' : '') + fsCl() + (ui.iz ? ' iz' : '') + '" id="gscard" aria-label="' + inDein(r) + '"><div class="gsstick">' + inRooms() + '<div class="scene gsstage" id="gsstage"><div class="gspan" id="gspan"><div class="gsroom">' + inStage() + '</div></div><div class="gsctl inctl">' + nightBtn() + inPlanBtn() + inZoomBtn() + kgBtn() + fsBtn() + '</div>' + (fwWait() ? '<div class="fwbar"><b>Draußen wartet dein Feuerwerk</b><button type="button" data-act="inout">Ansehen</button></div>' : '') + '</div>' + inCard() + '</div>' +
    fsFeld() + '<div class="gsshop"><div class="gshead">' + (ui.fs ? fsKopf() : '') + tabs + '<div class="bals"><p class="bal">' + COIN + '<b>' + tsd(S.coins) + '</b><span> Taler</span></p><p class="bal nbal">' + MOON + '<b>' + tsd(S.ncoins) + '</b><span> Nachttaler</span></p></div></div><h3 class="vh" id="gstabh" tabindex="-1">' + INTAB.find(t => t[0] === tab)[2] + '</h3>' +
    '<div class="gsgrid"><div class="gstiles">' + (groups.length ? inGroupTiles(groups) : '<p class="in-room-title">Dein Inventar ist leer.</p>') + '</div>' + (tab === 'wand' ? '<div class="paints">' + inSwatch('w') + inSwatch('f') + '</div>' : '') + '</div><p class="phint">' + hint + '</p></div>' + inThDefs() + '</section>';
  return {top: '<div class="gsprog"><h2 id="inh" tabindex="-1">' + inDein(r) + '</h2><div class="pbar" role="progressbar" aria-label="Wie gemütlich ist es?" aria-valuemin="0" aria-valuemax="16" aria-valuenow="' + Math.min(16, z.n) + '"><i style="width:' + Math.min(100, Math.round(z.n / 16 * 100)) + '%"></i></div><p class="prow">' + z.t + (z.nx ? '. Noch ' + (z.nx[0] - z.n) + ' bis „' + z.nx[1] + '“' : '') + '</p></div>', card};
}
// --- Zeigen und Ziehen: Die Maus nimmt jedes Stück, der Finger nur das ausgewählte. Sonst verschiebt beides das Bild (camera.js)
let ind = null;
const inTch = e => (e.pointerType ? e.pointerType === 'touch' : matchMedia('(pointer: coarse)').matches);
const inRotd = () => { const c = document.getElementById('gscard'), m = c && /^matrix\(([^,]+),([^,]+)/.exec(getComputedStyle(c).transform); return !!m && Math.abs(+m[2]) > 0.5; }; // Vollbild am Handy, um 90 Grad gedreht
function inG() { // Bildkoordinaten zu einem Punkt auf dem Schirm
  const w = document.querySelector('#gsstage .gsw:not(.gsold)'); if (!w) return null;
  const r = w.getBoundingClientRect(), rot = inRotd(), W = rot ? r.height : r.width, H = rot ? r.width : r.height, u = Math.min(W / INS.w, H / INS.h);
  return {u, at: (x, y) => { const lx = rot ? y - r.top : x - r.left, ly = rot ? r.right - x : y - r.top; return [(lx - W / 2) / u + 400, 460 - (H - ly) / u]; }};
}
// Welches Stück liegt unter dem Zeiger? Zuerst zählt, was dort gezeichnet ist. Der Finger trifft kleine Dinge auch knapp daneben
function inAt(cx, cy, tch) {
  const G = inG(); if (!G || !inQ) return -1;
  const p = G.at(cx, cy), pad = (tch ? 15 : 3) / G.u, L = inQ.L.filter(o => !o.gh), near = l => l.map(o => ({o, b: inBox(o)})).filter(q => p[0] > q.b[0] - pad && p[0] < q.b[2] + pad && p[1] > q.b[1] - pad && p[1] < q.b[3] + pad).map(q => ({o: q.o, d: Math.hypot(p[0] - (q.b[0] + q.b[2]) / 2, p[1] - (q.b[1] + q.b[3]) / 2)})).sort((a, b) => a.d - b.d)[0];
  const hit = document.elementsFromPoint(cx, cy).map(e => e.closest && e.closest('.in-ob .ip:not(.gh)')).find(Boolean), h = hit ? L.find(o => o.i === +hit.dataset.ip) : null; if (h && h.it.t === 's') return h.i;
  const s = near(L.filter((o, i) => o.it.t === 's' && (!h || i > L.indexOf(h)))); if (s) return s.o.i;
  if (h && h.it.t !== 'r') return h.i;
  const n = near(L.filter(o => { const b = inPb(o.it, o.r, o.ww, o.wh); return o.it.t !== 'r' && Math.min(b[2], b[3]) < 56; })); return n ? n.o.i : h ? h.i : -1;
}
function inHov(e) { // Name und Zeiger unter der Maus, auch an den Türen
  const bg = e.target instanceof Element && e.target.closest('.inbg,.inp.sel'), m = bg && e.pointerType === 'mouse', i = m ? inAt(e.clientX, e.clientY) : -1, k = m && i < 0 ? inDoorAt(e.clientX, e.clientY) : -1; if (i === ui.iho && k === ui.idr) return; ui.iho = i; ui.idr = k;
  document.querySelectorAll('.inp').forEach(b => b.classList.toggle('hov', +b.dataset.i === i)); document.querySelectorAll('.inw .indr,.inw .indl').forEach(b => b.classList.toggle('on', +b.dataset.k === k));
  const g = document.querySelector('.gsw:not(.gsold) .inbg'); if (g) { g.classList.toggle('hit', i >= 0); g.classList.toggle('door', k >= 0); }
}
function inDown(e) {
  if (ind) inStop(); cancelAnimationFrame(inRo); if (inNow()) dragEnd = false; // nach dem Ziehen mit dem Finger folgt kein Klick, den es zu verschlucken gilt
  if (!inNow() || e.button || !(e.target instanceof Element) || !document.getElementById('ov').hidden) return;
  const b = e.target.closest('.inbg,.inp.sel'), tch = e.pointerType === 'touch'; if (!b) return;
  const preview = b.classList.contains('preview');
  const i = preview ? -1 : tch ? (b.classList.contains('sel') ? +b.dataset.i : -1) : inAt(e.clientX, e.clientY);
  const o = inQ.L.find(k => preview ? k.gh : !k.gh && k.i === i), G = inG();
  const at = {id: e.pointerId, tch, sx: e.clientX, sy: e.clientY, cx: e.clientX, cy: e.clientY, on: false}; if (!G) return;
  if (!o) { ind = Object.assign(at, {pan: true, kx: inKt[0], ky: inKt[1], h: []}); return; }
  const a = G.at(e.clientX, e.clientY); ind = Object.assign(at, {i, o, r: o.r, dx: inSx(o) - a[0], dy: inSy(o) - a[1], up: 0, v: o, kn: []});
}
function inMv(e) {
  if (!ind || e.pointerId !== ind.id) { if (!ind && inQ && ui.in) inHov(e); return; }
  const d = ind; d.cx = e.clientX; d.cy = e.clientY;
  if (!d.on) {
    if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < (d.tch ? 6 : 4)) return; d.on = true; document.body.classList.add('dragging');
    if (!d.pan) {
      d.k = d.o.gh ? [] : inKids(inQ.r, d.i);
      d.E = inEnv(inQ.r, [d.i]);
      const m = [d.i, ...d.k.map(o => o.i)];
      d.B = inQ.L.filter(o => !o.gh && !m.includes(o.i));
      document.body.classList.add('indrag'); document.body.classList.toggle('inwl', ['w', 'g', 'c'].includes(d.o.it.t)); document.body.classList.toggle('intep', d.o.it.t === 'r');
      if (!d.o.gh) {
        inClear(); ui.ip = d.i;
        document.querySelectorAll('.inp').forEach(b => { b.classList.toggle('sel', +b.dataset.i === d.i); b.classList.remove('hov'); });
        document.querySelectorAll('.in-ob .ip').forEach(g => { const s = +g.dataset.ip === d.i, f = g.querySelector('.inft'); g.classList.toggle('sel', s); if (!s && f) f.remove(); });
        document.getElementById('ip-g')?.remove();
        document.querySelector('.inp.preview')?.remove();
      }
      d.L = inQ.L.map(o => o.i).join(); inNeu(d.o); inLoop();
    }
  }
  if (d.pan) { inZieh(d); return; }
  d.moved=true;
}
// Am Rand fährt das vergrößerte Zimmer mit, kleine Stücke heben sich über den Finger
function inLoop() {
  const d = ind; if (!d || !d.on) return; const p = ui.iz && document.getElementById('gspan'); let mv = false;
  if (d.tch && d.o.it.t === 's' && d.up < 34) { d.up = Math.min(34, d.up + 6); mv = true; }
  if (p) {
    const r = p.getBoundingClientRect(), rot = inRotd(), x = rot ? d.cy - r.top : d.cx - r.left, y = rot ? r.right - d.cx : d.cy - r.top, W = p.clientWidth, H = p.clientHeight, f = (v, n) => (v < 38 ? v - 38 : v > n - 38 ? v - n + 38 : 0);
    const sx = Math.max(-9, Math.min(9, f(x, W) / 5)), sy = Math.max(-9, Math.min(9, f(y, H) / 5)); if ((sx || sy) && inSchieb(inKt[0] - sx, inKt[1] - sy, true)) mv = true;
  }
  if (mv||d.moved){d.moved=false;inFollow();}
  d.raf = requestAnimationFrame(inLoop);
}
// Eintrag für ein Stück, dessen Fußpunkt im Bild bei x, y liegen soll. r Drehung, fix: von Hand gedreht
function inZiel(o, x, y, r, E, fix) {
  const it = o.it, R = E.r, mk = (a, b, q, z) => inEin(R, [it.id, a, b, o.e[3], q, o.e[5], z, o.e[7], o.e[8]]);
  if (it.t === 'g') { const f = R.w.map((w, j) => ({j, d: Math.hypot((w.k ? iX(0, w.gp || w.p) : iX(w.gp || w.p, 0)) - x, iY(w.gp || w.p, 0, w.z + w.h / 2) - y)})).filter(f => !R.w[f.j].gn && !E.L.some(k => k.it.t === 'g' && k.j === f.j)).sort((a, b) => a.d - b.d)[0]; return f ? mk(f.j, 0, 0) : null; }
  if (it.t === 'w') {
    const h = (it.dp || 0) / 2, s = x - INO[0], k = Math.abs(s) < 10 ? r : s < 0 ? 1 : 0, p = Math.abs(s) / IA + h, z = (INO[1] + IB * (p + h) - y) / IC; let q = inPlatzW(it, k, p, z, E); if (q) return mk(q.x, q.y, k);
    q = inPlatzW(it, 1 - k, p, z, E); return q ? mk(q.x, q.y, 1 - k) : null;
  }
  if (it.t === 's') { const q = inFall(it, x, y, E); return mk(q.x, q.y, r, q.z); }
  let [X, Y] = iFl(x, y + (it.t === 'c' ? IC * INHZ : 0)); if (it.t === 'c') return mk(inKl(X, 40, INL - 40), inKl(Y, 40, INT - 40), 0);
  const t = -Math.min(X, Y); if (t > 0) { X += t; Y += t; } // zeigt der Zeiger auf die Wand, zählt der Boden davor
  if (it.t === 'r') { const [a, b] = inHalb(it, r); return mk(inKl(X, a, INL - a), inKl(Y, b, INT - b), r); }
  if (it.wa && r < 2 && !fix) { const n = it.d / 2 + 30, a = X < n, b = Y < n; if (a !== b) r = a ? 1 : 0; } // an der anderen Wand dreht es sich mit
  const q = inPlatz(it, r, X, Y, E, true); return q ? mk(q.x, q.y, r) : null;
}
const inBild = (E, n, i, it) => (it.t !== 's' ? inObj(E.r, n, i, it) : (o => { o.z = n[6]; const [x, y] = inHalb(it, o.r); o.q = [o.X - x, o.X + x, o.Y - y, o.Y + y, o.z, o.z + it.h]; return o; })({i, e: n, it, r: n[4], X: n[1], Y: n[2]}));
const inPieceEl = o => document.getElementById(o.i === -1 ? 'ip-g' : 'ip-' + o.i);
function inNeu(o) { const g = inPieceEl(o); if (g) g.innerHTML = inMal(o) + '<g>' + inDraw(o, inQ.q) + '</g>'; ind.key = o.r + '.' + o.j; }
function inFollow() {
  const d = ind, G = inG(), w = document.querySelector('#gsstage .gsw:not(.gsold)'); if (!d || !d.on || d.pan || !G || !w) return;
  const a = G.at(d.cx, d.cy), x = a[0] + d.dx, y = a[1] + d.dy - d.up / G.u, it = d.o.it, n = inZiel(d.o, x, y, d.r, d.E, d.fix); if (!n) return;
  const v = inBild(d.E, n, d.i, it), lx = inSx(v), ly = inSy(v); if (it.t !== 'g') d.r = v.r; d.n = n; d.v = Object.assign({}, v); d.fall = 0;
  // Kleine Dinge folgen dem Zeiger durch die Luft und rasten ein, sobald sie nah an ihrem Platz sind
  if (it.t === 's' && Math.hypot(lx - x, ly - y) > 7) { v.fx = Math.max(90, Math.min(710, x)); v.fy = Math.max(-40, Math.min(452, y)); d.fall = ly - v.fy; }
  if (d.key !== v.r + '.' + v.j) inNeu(v);
  d.kn = d.k.map(k => { const p = inMitO(k, d.o, d.v), [hx, hy] = inHalb(k.it, p.r); return Object.assign({}, k, p, {r: k.r, q: [p.X - hx, p.X + hx, p.Y - hy, p.Y + hy, p.z, p.z + k.it.h]}); });
  [v, ...d.kn].forEach(o => { const g = inPieceEl(o), b = w.querySelector('.inp[data-i="' + o.i + '"]'); if (g) g.setAttribute('transform', inTf(o)); if (b) b.setAttribute('style', inBv(o)); });
  inOrdn(w, v.fx == null ? inEinf(d.B, [v, ...d.kn]) : d.B.concat([v]), [v, ...d.kn]);
  // Das Licht wandert mit
  [[d.o, v], ...d.k.map((o, j) => [o, d.kn[j]])].forEach(([p, q]) => { if (p.it.li) w.querySelectorAll('.in-li[data-l="' + p.i + '"]').forEach(g => g.setAttribute('transform', 'translate(' + gn(inSx(q) - inSx(p)) + ' ' + gn(inSy(q) - inSy(p)) + ')')); });
  if (it.t !== 's') return;
  let m = document.getElementById('inmark'); if (!m) { m = document.createElement('i'); m.id = 'inmark'; m.className = 'vpmark'; m.setAttribute('aria-hidden', 'true'); w.appendChild(m); }
  m.hidden = v.fx == null; m.style.setProperty('--x', gn(lx)); m.style.setProperty('--y', gn(ly)); m.style.setProperty('--s', gn((it.w + it.d) * 0.64));
}
// Die gezogenen Stücke M zwischen die stehenden B einreihen, ohne deren Reihenfolge anzutasten, solange das geht
function inEinf(B, M) {
  const rk = inRang(M[0]), end = B.findIndex(o => inRang(o) > rk), e = end < 0 ? B.length : end; let lo = B.findIndex(o => inRang(o) >= rk), hi = e; if (lo < 0) lo = B.length;
  if (rk === 5) { M = iSort(M); for (let i = lo; i < e; i++) M.forEach(m => { const h = iHint(B[i].q, m.q); if (h < 0) lo = Math.max(lo, i + 1); else if (h > 0) hi = Math.min(hi, i); }); if (lo > hi) return inReih(B.concat(M)); }
  return [...B.slice(0, hi), ...M, ...B.slice(hi)];
}
function inOrdn(w, N, M) {
  const s = N.map(o => o.i).join(); if (ind.L === s) return; ind.L = s; const ob = w.querySelector('.in-ob'), last = ob.querySelector('.inbl'), el = inPieceEl; let nx = last;
  M.map(m => N.indexOf(m)).sort((a, b) => b - a).forEach(k => { const g = el(N[k]), n = k + 1 < N.length ? el(N[k + 1]) : last; if (g && g.nextElementSibling !== n) ob.insertBefore(g, n); });
  for (let i = N.length - 1; i >= 0; i--) { const g = el(N[i]); if (!g) continue; if (g.nextElementSibling !== nx) ob.insertBefore(g, nx); nx = g; }
}
function inStop() { const d = ind; ind = null; if (!d || !d.on) return null; cancelAnimationFrame(d.raf); document.body.classList.remove('dragging', 'indrag', 'inwl', 'intep'); const m = document.getElementById('inmark'); if (m) m.remove(); dragEnd = true; return d; }
function inDrop(e) {
  if (!ind || e.pointerId !== ind.id) return;
  // Auch eine schnelle letzte Bewegung vor dem nächsten Bild übernehmen.
  if(ind.moved)inFollow();
  const d = inStop(); if (d && d.pan) inSchwung(d); if (!d || d.pan) return;
  if (d.o.gh) {
    if (d.n) inSetz(-1, d.n); else render();
    return;
  }
  const l = inPl(inQ.r.id), t = l[d.i]; if (!d.n || !t || t[0] !== d.o.it.id) { render(); return; }
  if (d.k.length) inMit(d.k, l, d.o, d.v); t.splice(0, 9, ...d.n); inSettle(inQ.r);
  ui.ip = d.i; ui.inew = d.fall > 2 ? {i: d.i, f: -d.fall} : null; save(); render(); inFoc('.inp[data-i="' + d.i + '"]');
}
// Mit der Tastatur: Pfeiltasten verschieben, mit Umschalt in kleinen Schritten, Bild auf und ab zur nächsten Ablage, R dreht, Entfernen räumt weg
function inKey(e) {
  const k = e.key, b = e.target; if (e.altKey || e.ctrlKey || e.metaKey || !inNow() || !(b instanceof Element)) return;
  if ((k === 'r' || k === 'R') && !b.closest('input,select,textarea,[contenteditable]') && document.getElementById('ov').hidden) {
    const d = ind; if (d && d.on && !d.pan) { const n = inDreh(d.o.it); if (n > 1 && d.o.it.t !== 'w') { d.r = (d.r + 1) % n; d.fix = true; inFollow(); } e.preventDefault(); return; }
    const i = b.classList.contains('inp') ? +b.dataset.i : ui.ip; if ((i >= 0 && !ui.ig) || b.classList.contains('preview')) { e.preventDefault(); inRot(i); } return;
  }
  if (!b.classList.contains('inp') || ind) return;
  const i = +b.dataset.i, o = inQ && inQ.L.find(q => q.i === i); if (!o) return;
  if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); if (o.gh) inOff(); else inAway(i); return; }
  const m = /^(?:Arrow(Left|Right|Up|Down)|Page(Up|Down))$/.exec(k); if (!m) return; e.preventDefault();
  const n = inPfeil(o, m[1] || '', m[2] || '', e.shiftKey); if (n) inSetz(i, n);
}
// Neuer Eintrag nach einer Pfeiltaste oder Bild auf und ab, sonst null. Rechts und links laufen an der rechten Wand entlang, auf und ab an der linken
function inPfeil(o, a, pg, small) {
  const it = o.it, E = inEnv(inQ.r, [o.i]), n = o.e.slice(), sg = a === 'Left' || a === 'Up' ? -1 : 1, st = small ? 2 : it.t === 's' ? 8 : 20, hor = a === 'Left' || a === 'Right';
  if (it.t === 'g') { const F = E.r.w.map((w, j) => ({j, x: w.k ? -(w.gp || w.p) : w.gp || w.p})).filter(f => !E.r.w[f.j].gn && !E.L.some(q => q.it.t === 'g' && q.j === f.j)), x = o.r ? -o.p : o.p, f = hor && F.filter(q => (q.x - x) * sg > 0).sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0]; if (!f) return null; n[1] = f.j; return n; }
  if (it.t === 'w') {
    if (!a) return null; let q = null; if (!hor) { for (let s = st; s <= 90 && !q; s += st) { q = inPlatzW(it, o.r, o.p, o.z - sg * s, E); if (q && (q.y - o.z) * -sg < 0.9) q = null; } }
    else { const x = o.r ? -o.p : o.p; for (let s = st; s <= 960 && !q; s += st) { const t = x + sg * s, k = t < 0 ? 1 : 0; if (t < -INT || t > INL) break; q = inPlatzW(it, k, Math.abs(t), o.z, E); if (q && ((k ? -q.x : q.x) - x) * sg < 0.9) q = null; else if (q) n[4] = k; } }
    if (!q) return null; n[1] = q.x; n[2] = q.y; return n;
  }
  if (it.t === 's') {
    const m = Math.min(it.w, it.d) * 0.3, kl = (f, x, y) => [inKl(x, f.q[0] + m, f.q[1] - m), inKl(y, f.q[2] + m, f.q[3] - m)], hin = (x, y, z) => { n[1] = x; n[2] = y; n[6] = z; return n; }, bod = (x, y) => { const q = inPlatz({w: m * 2, d: m * 2}, 0, x, y, E); return q ? hin(q.x, q.y, 0) : null; };
    if (pg) { // nächste Ablage darüber oder darunter
      const f = E.F.filter(f => (pg === 'Up' ? f.z > o.z + 3 : f.z < o.z - 3)).map(f => { const p = kl(f, o.X, o.Y); return {f, p, d: Math.hypot(p[0] - o.X, p[1] - o.Y) + Math.abs(f.z - o.z) * 0.6}; }).sort((p, q) => p.d - q.d)[0]; return f ? hin(f.p[0], f.p[1], f.f.z) : pg === 'Down' && o.z > 0 ? bod(o.X, o.Y) : null;
    }
    const x = o.X + (hor ? sg * st : 0), y = o.Y + (hor ? 0 : sg * st), f = o.k != null && E.F.find(q => q.k === o.k); if (f) { const p = kl(f, x, y); if (Math.hypot(p[0] - o.X, p[1] - o.Y) > 0.9) return hin(p[0], p[1], f.z); }
    const X = f ? (hor ? (sg < 0 ? f.q[0] - m - 2 : f.q[1] + m + 2) : o.X) : x, Y = f ? (hor ? o.Y : sg < 0 ? f.q[2] - m - 2 : f.q[3] + m + 2) : y; if (X < m || Y < m || X > INL - m || Y > INT - m) return null; // über den Rand: nächste Ablage dort oder der Boden
    const u = inUnter(X, Y, o.z, E.F, 0); if (u) { const p = kl(u, X, Y); return hin(p[0], p[1], u.z); } const b = bod(X, Y); if (b && !f && ((hor ? b[1] - o.X : b[2] - o.Y) * sg < 0.9)) { for (let s = st * 2; s < 300; s += st) { const c = bod(o.X + (hor ? sg * s : 0), o.Y + (hor ? 0 : sg * s)); if (c && (hor ? c[1] - o.X : c[2] - o.Y) * sg > 0.9) return c; } return null; } return b;
  }
  if (!a) return null; const [hx, hy] = it.t === 'c' ? [40, 40] : it.t === 'r' ? inHalb(it, o.r) : [0, 0];
  for (let s = st; s <= 420; s += st) {
    const x = o.X + (hor ? sg * s : 0), y = o.Y + (hor ? 0 : sg * s), q = it.t === 'b' ? inPlatz(it, o.r, x, y, E) : {x: inKl(x, hx, INL - hx), y: inKl(y, hy, INT - hy)}; if (q && ((hor ? q.x - o.X : q.y - o.Y) * sg > 0.9)) { n[1] = q.x; n[2] = q.y; return n; }
    if (it.t !== 'b') return null;
  }
  return null;
}
// Die Wanduhr geht weiter, ohne das Zimmer neu zu zeichnen
let inMin = -1;
function inTick() { const m = nowMin(); if (m === inMin || !inNow()) return; inMin = m; [['hh', (m % 720) / 2], ['mm', (m % 60) * 6]].forEach(k => document.querySelectorAll('.in-ob .in-' + k[0]).forEach(e => e.setAttribute('transform', 'rotate(' + gn(k[1]) + ')'))); }
// Nach dem Zeichnen: neue Namen im alten Bild, Gang durch die Tür. w neues, o altes Bild, das gerade ausblendet
function inAfter(w, o) {
  const a = ui.inA; ui.inA = ''; ui.iho = ui.idr = -1; if (!o) return; o.className = o.className.replace(/ inn-\w+/g, '');
  if (o.classList.contains('inw')) {
    o.querySelectorAll('[id^="ip-"]').forEach(e => { e.id = 'io-' + e.id.slice(3); }); o.querySelectorAll('use[href^="#ip-"]').forEach(e => e.setAttribute('href', '#io-' + e.getAttribute('href').slice(4)));
    o.querySelectorAll('[mask]').forEach(e => e.setAttribute('mask', 'url(#ho-imk)')); o.querySelectorAll('[role=img]').forEach(e => e.removeAttribute('role'));
  }
  if (a) { o.classList.add('ino-' + a); w.classList.add('inn-' + a); } if (a === 'next' && ui.inV) [o, w].forEach(e => { e.style.setProperty('--ax', gn(ui.inV[0])); e.style.setProperty('--ay', gn(ui.inV[1])); });
}
// --- Von außen: Knopf im Bild und Klick auf die Haustür. Bis zum ersten Besuch macht ein Zeichen an der Tür darauf aufmerksam
// Der Umriss folgt dem Türrahmen: Form der Tür, Ort und Blick des Hauses
let inTuK = '', inTuM = null;
function inTuer() {
  const P = S.plot, k = JSON.stringify([P.st, P.gr || 0, Object.keys(P.own).sort()]); if (k === inTuK) return inTuM;
  const q = gsCtx(P, 'day', 'summer', {}), G = q.G, L = [], d = pvPfad(HSTU[q.ds] || HSTU.bogen, (x, y) => { const p = G.tuerB ? G.tuerB(x, y) : [x, y + hfDy(G, x)]; L.push(p); return p; }), X = L.map(p => p[0]), Y = L.map(p => p[1]), x = Math.min(...X), y = Math.min(...Y);
  inTuK = k; return (inTuM = {d, x, y, w: Math.max(...X) - x, h: Math.max(...Y) - y});
}
const inKnopf = (x, y, st, um) => '<button type="button" class="gspin indoor" data-act="ingo" style="--x:' + x + ';--y:' + y + st + '" aria-label="Ins Haus gehen">' + um + '<i>' + inIc.door + '</i><span aria-hidden="true">Ins Haus gehen</span></button>';
const inPin = () => { if (!inOk()) return ''; const t = inTuer(); return inKnopf(gn(t.x + t.w / 2), gn(t.y + t.h / 2), ';--w:' + gn(t.w) + ';--h:' + gn(t.h), '<svg class="tuum" viewBox="' + [t.x, t.y, t.w, t.h].map(gn).join(' ') + '" focusable="false"><path d="' + t.d + '"/></svg>'); };
const inBtnOut = cls => (inOk() ? '<button type="button" class="' + (cls || 'nightbtn') + ' ingo" data-act="ingo" title="Ins Haus gehen" aria-label="Ins Haus gehen">' + inIc.door + '<span>Ins Haus</span></button>' : '');
// --- Tiere im Haus (v54, 2026-12-24): Gehen Hunde oder Katze durch die Klappe, sieht man sie drinnen weiter, jedes in seinem Zimmer: die Hunde dort,
// wo der Hundekorb steht, die Katze dort, wo der Kratzbaum steht, sonst im Wohnzimmer. Ist man in einem anderen Zimmer, kommen sie auch dorthin.
// Alles läuft nur im Bild, gespeichert oder geteilt wird nichts. Bei "Bewegung reduzieren" liegen und sitzen sie still auf ihren Möbeln wie vorher.
// Zuerst die Zeichnungen, Füße bei 0: zusammengerollt mit dem Kopf links, dazu die Katze von hinten am Fenster
function goKorb(q) {
  const C = goC(q), R = 180 / Math.PI, rund = (x, y) => Math.atan2((y + 14) * 1.6, x) * R + 90;
  let s = goFell('nk', C, [[-20, -3], [-27, -9], [-27, -17], [-20, -24.6], [-9, -29.4], [4, -30.6], [16, -28], [25, -20.6], [28, -11, 1], [24, -3], [10, 0], [-8, 0]], {b: 2, f: rund, t: (x, y) => 2.2 + (y < -25 ? 0.9 : 0) + Math.max(0, y + 12) * 0.05, g: 2, l: 7, w: 0.95});
  // Keule mit Hinterpfote, die buschige Rute liegt vorn herum
  s += goFell('nh', C, [[5, -12], [9, -18.6], [16, -20], [23, -16], [26, -9], [22, -3], [11, -1], [5, -5]], {b: 2, f: (x, y) => rund(x, y) + 14, t: (x, y) => 2.9 + (y < -15 ? 0.9 : 0) - (x < 9 ? 0.9 : 0), g: 1.9, l: 5.6, w: 0.85}) + goPfo(C, 2, -3);
  s += goFell('ns', C, [[27, -9], [25.6, -2], [16, 2.4], [2, 3.6], [-10, 3, 2.4], [-19, 0.4, 3.4], [-12, -3.2, 2.6], [0, -3.4, 1.4], [12, -4.4], [20, -8]], {b: 3, f: x => 176 + x * 0.5, t: (x, y) => 3 + (y + 3) * 0.24 - (x > 18 ? 0.6 : 0), g: 1.8, l: 6.4, w: 0.85});
  return s + goPfo(C, -23, -2.4) + goPfo(C, -13, -1.6) + '<g transform="translate(-16.500 -12.400) rotate(-9) scale(.74)">' + goKopf(C, true) + '</g>';
}
const huKorb = () => iDogNap().replace(/<g class="in-zz">.*<\/g>$/, '');
function kaKorb(q) {
  const C = kaC(q), R = 180 / Math.PI, w = (x, y) => Math.atan2((y + 9) * 1.5, x), d = 'M13.500-5.500Q11 .8 2 1.400Q-6 1.600-12-1.600';
  return goFell('kx', C, [[-13, -2], [-16, -8], [-13, -14.6], [-5, -18.6], [4, -19.2], [12, -15.6], [16, -8.6], [13, -1.6], [2, 0], [-8, 0]], {b: 2, z: 1, f: (x, y) => w(x, y) * R + 90, t: (x, y) => kaSt(Math.sin(w(x, y) * 9), 1, 2.7), g: 1.25, l: 3, w: 0.5}) +
    gL(d, C[2], 5) + gL(d, C[1], 4.6, ' stroke-dasharray="2 3.600"').replace('stroke-linecap="round"', 'stroke-linecap="butt"') + gE(-3, -2.4, 2.8, 1.7, C[5]) + '<g transform="translate(-6.500 -9.500) rotate(-8) scale(.86)">' + kaKopf(q, true) + '</g>';
}
function kaRueck(q) {
  const C = kaC(q), sp = a => a + '<g transform="scale(-1 1)">' + a + '</g>';
  return goFell('kw', C, kaSpg([[0, -31], [5.600, -29.400], [8.600, -21], [11.400, -11], [11.600, -4], [7, 0], [0, 0]]), {b: 2, z: 1, f: 90, t: (x, y) => kaSt(Math.sin(y * 1.2 + Math.abs(x) * 0.3), 1, 2.7), g: 1.3, l: 3, w: 0.5}) + '<g class="ka-rt">' + kaRt(C, 4.400) + '</g><g transform="translate(0 -28)"><g class="ka-kf"><g transform="translate(0 28)">' +
    sp(gP('M3-37.600C4.600-42 7.400-46 9.800-47.200C11.400-43.600 11.600-38 9.800-33.600Z', C[1])) + goFell('kk2', C, kaSpg([[0, -40], [5, -39.400], [9, -35.600], [9.600, -29], [0, -25]]), {b: 2, z: 1, f: 90, t: x => kaSt(Math.cos(x * 1.45), 1, 2.6), g: 1.2, l: 2.6, w: 0.45}) + '</g></g></g>';
}

