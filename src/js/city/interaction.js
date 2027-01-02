// --- Zeigen und Ziehen
let sdr = null, stNoCl = false;
// --- Zoomen mit zwei Fingern (v41d): im Vollbild der Stadt. Ein Finger schiebt die Karte, beim Bauen setzt oder zeichnet er wie bisher.
// Während der Geste wird das fertige Bild nur vergrößert (transform), erst beim Loslassen zeichnet der Browser es in der neuen Größe scharf.
const SPT = new Map(), stK = () => (ui.sz ? ui.szk || stLupe() : 1); // Finger auf der Karte, Vergrößerung (1 = ganze Karte)
let spz = null, sroll = 0;
// Kamera der Stadt (v72): Das Bild wird nur einmal in der Größe des Rahmens gesetzt, vergrößert wird es allein über transform. So muss der Browser beim
// Zoomen nichts neu anordnen, er zeichnet nur nach dem Loslassen im Hintergrund scharf nach. Schilder und Knöpfe behalten über --ik ihre Größe.
const stTrf = (k, x, y) => 'translate3d(' + (x || 0).toFixed(1) + 'px,' + (y || 0).toFixed(1) + 'px,0) scale(' + k.toFixed(4) + ')';
const stIk = () => (1 / stK()).toFixed(4);
function stSkal(w) { w.style.transform = stTrf(stK()); w.querySelectorAll('.stlbs,.stlb.tip,.stok,.erpin').forEach(e => e.style.setProperty('--ik', stIk())); }
const stWeit = () => { const w = ui.sz ? (100 * stK()).toFixed(2) + '%' : '0'; return 'width:' + w + ';height:' + w; };
// Beim Skalieren die vorhandenen Ebenen weiterverwenden. Erst wenn die
// Eingaben aufhören, wird die Karte in der endgültigen Auflösung gezeichnet.
function stZoomStart(w){
  clearTimeout(w.zoomEnd);
  w.style.willChange='transform';
}
function stZoomEnd(w){
  w.zoomEnd=setTimeout(()=>{w.style.willChange='';},160);
}
// Ein gemeinsamer Transform für Touch, Rad und Touchpad. Während der Geste
// bleiben Scrollfläche und Scrollposition unverändert.
function stPreviewScale(z,k,x,y){
  z.w.style.transform=stTrf(k,z.sl-x,z.st-y);
  const ik=(1/k).toFixed(4);
  if(ik===z.ik)return;
  z.ik=ik;
  z.labels??=z.w.querySelectorAll('.stlbs,.stlb.tip,.stok,.erpin');
  for(const el of z.labels)el.style.setProperty('--ik',ik);
}
function stPz(e) { // true: Die Geste gehört hierher, die anderen Funktionen lassen sie in Ruhe
  if (e.pointerType !== 'touch') return false; const id = e.pointerId;
  if (e.type === 'pointerdown') {
    if (e.isPrimary) { tripRelease();stCancelZoom();SPT.clear(); if (spz) stPzAus(); } cancelAnimationFrame(sroll);
    if (!stNow() || !(e.target instanceof Element) || !e.target.closest(SPT.size ? '#gsstage,#toast' : '#gspan,#toast')) return false;
    SPT.set(id, [e.clientX, e.clientY]); if (SPT.size === 2) stPzAn(); return SPT.size > 1;
  }
  if (!SPT.has(id)) return false;
  if (e.type === 'pointermove') { SPT.set(id, [e.clientX, e.clientY]); if (!spz) return false; if (!spz.raf) spz.raf = requestAnimationFrame(stPzMv); return true; }
  const z = spz; if (z && [...SPT.keys()].indexOf(id) < 2) { cancelAnimationFrame(z.raf); stPzMv(); stPzAus(); } SPT.delete(id); if (!z) return false;
  if (!spz && SPT.size > 1) stPzAn(); else if (!spz && SPT.size === 1 && !ui.sb && !ui.sg) { const [n, q] = [...SPT][0], V = stVw(); if (V) { sdr = {id: n, t: true, sx: q[0], sy: q[1], on: true, m: 'p', p: V.p, sl: V.p.scrollLeft, st: V.p.scrollTop, h: []}; } }
  return true;
}
const stPzP = z => { const [a, b] = [...SPT.values()].slice(0, 2).map(q => (z.rot ? [q[1] - z.r.top, z.r.right - q[0]] : [q[0] - z.r.left, q[1] - z.r.top])); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(30, Math.hypot(a[0] - b[0], a[1] - b[1]))]; };
// Auch die Hafenansicht kann näher sein als die normale Lupe. Beim
// ersten Vergrößern darf die Kamera deshalb nie nach hinten springen.
function stMaxZoom(v){
  const k=stK();
  return Math.max(k,stLupe(),170*k/(64*v.u),Math.min(STV[0]/280,STV[1]/240));
}
function stPzAn() {
  const V = stVw(), d = sdr; if (!V) return; if (d) { if (d.m === 'g') { stStop(); if (d.on && ui.sg) { ui.sg.x = d.x; ui.sg.y = d.y; stNeu(); } } else if (d.m === 'l') stAbbr(); else stStop(); } // angefangene Wege und Verschiebungen gelten nicht
  const k = stK(), p = V.p, z = {rot: inRotd(), r: p.getBoundingClientRect(), k0: k, k, mx: stMaxZoom(V), W: p.clientWidth, H: p.clientHeight, sl: p.scrollLeft, st: p.scrollTop, x: p.scrollLeft, y: p.scrollTop, raf: 0};
  z.w=p.querySelector('.stw:not(.gsold)');if(!z.w)return;
  z.f=stPzP(z);spz=z;stNoCl=true;stZoomStart(z.w);
}
function stPzMv() {
  const z=spz;if(!z)return;
  z.raf=0;if(!z.w.isConnected||SPT.size<2)return;
  const f = stPzP(z), k = Math.max(1, Math.min(z.mx, z.k * f[2] / z.f[2])), v = (o, m, n, W) => Math.max(0, Math.min(W * (k - 1), (o + m) / z.k * k - n)); // der Punkt zwischen den Fingern bleibt unter ihnen
  z.x = v(z.x, z.f[0], f[0], z.W); z.y = v(z.y, z.f[1], f[1], z.H); z.k = k; z.f = f;
  stPreviewScale(z,k,z.x,z.y);
}
// Browser senden eine Touchpad-Zoomgeste als Strg+Rad oder als gesturechange.
let stGestureScale=0,stZoomJob=null;
function stCancelZoom(){
  const job=stZoomJob;if(!job)return;
  stZoomJob=null;cancelAnimationFrame(job.frame);
  if(job.w.isConnected&&stNow()&&job.p===g$('gspan'))stSetScale(job.current);
  stZoomEnd(job.w);
}
// Die aktuelle und die angestrebte Kameraposition sind getrennt. Auch viele
// Touchpad-Ereignisse pro Bild brauchen nur einen gemeinsamen Zeichenaufruf.
function stZoomTo(p,k,x,y,duration){
  cancelAnimationFrame(sroll);
  const dest={k,x:Math.min(p.clientWidth*(k-1),Math.max(0,x)),y:Math.min(p.clientHeight*(k-1),Math.max(0,y))};
  if(gsCalm()||!duration){stCancelZoom();return stSetScale(dest);}
  if(stZoomJob?.p!==p)stCancelZoom();
  if(stZoomJob){
    const job=stZoomJob;
    Object.assign(job,dest,{duration,t0:job.last,start:job.current});
    return;
  }
  const w=p.querySelector('.stw:not(.gsold)');if(!w)return;
  const start={k:stK(),x:p.scrollLeft,y:p.scrollTop},t0=performance.now();
  const job=stZoomJob={p,w,...dest,sl:start.x,st:start.y,start,current:start,duration,t0,last:t0};
  stZoomStart(w);
  function tick(now){
    if(stZoomJob!==job)return;
    if(!w.isConnected||!stNow()){stCancelZoom();return;}
    job.last=now;
    const t=Math.max(0,Math.min(1,(now-job.t0)/job.duration)),ease=1-(1-t)**3;
    const at=key=>job.start[key]+ease*(job[key]-job.start[key]);
    job.current={k:at('k'),x:at('x'),y:at('y')};
    if(t>=1){stCancelZoom();return;}
    stPreviewScale(job,job.current.k,job.current.x,job.current.y);
    job.frame=requestAnimationFrame(tick);
  }
  job.frame=requestAnimationFrame(tick);
}
function stWheel(e){
  if(!stNow() || spz || sdr || !e.target.closest?.('#gspan') || !document.getElementById('ov').hidden)return;
  const V=stVw();if(!V)return;
  const p=V.p,rot=inRotd(),rect=p.getBoundingClientRect();
  const x=rot?e.clientY-rect.top:e.clientX-rect.left,y=rot?rect.right-e.clientX:e.clientY-rect.top;
  const gesture=e.type!=='wheel';
  tripRelease();e.preventDefault();cancelAnimationFrame(sroll);
  if(e.type==='gesturestart'){stGestureScale=e.scale||1;return;}
  if(e.type==='gestureend'){stGestureScale=0;return;}
  if(!gesture && stGestureScale)return;
  const pinch=e.ctrlKey||e.metaKey;
  if(!gesture && !pinch && !e.deltaMode && (e.deltaX || ![100,120].includes(Math.abs(e.deltaY)))){
    stCancelZoom();p.scrollLeft+=rot?e.deltaY:e.deltaX;
    p.scrollTop+=rot?-e.deltaX:e.deltaY;
    return;
  }
  const pending=stZoomJob?.p===p?stZoomJob:null;
  const start=pending?.k||stK(),max=stMaxZoom(V);
  const factor=gesture?e.scale/(stGestureScale||1):Math.exp(-Math.max(-.22,Math.min(.22,e.deltaY*(e.deltaMode ? .04 : pinch ? .008 : .0013))));
  if(gesture)stGestureScale=e.scale;
  const k=Math.max(1,Math.min(max,start*factor));
  if(!Number.isFinite(k)||k===start)return;
  stZoomTo(p,k,((pending?.x??p.scrollLeft)+x)*k/start-x,((pending?.y??p.scrollTop)+y)*k/start-y,gesture||pinch?72:185);
}
function stPzAus(){
  const z=spz;spz=null;if(!z)return;
  if(z.w.isConnected&&stNow())stSetScale(z);
  stZoomEnd(z.w);
}
function stSetScale(z) {
  const V = stVw(), w = document.querySelector('#gsstage .gsw:not(.gsold)'), c = document.getElementById('gscard'), b = c && c.querySelector('[data-act=c-zoom]'); if (!V || !w) return;
  ui.sz = z.k > 1.001; ui.szk = ui.sz ? z.k : null; c.classList.toggle('iz', ui.sz); V.p.querySelector('.stweit').style.cssText = stWeit();
  stSkal(w); V.p.scrollLeft = z.x; V.p.scrollTop = z.y; ui.sxy = ui.sz ? [V.p.scrollLeft / V.p.scrollWidth, V.p.scrollTop / V.p.scrollHeight] : null;
  V.p.onscroll = () => { if (ui.sz) ui.sxy = [V.p.scrollLeft / V.p.scrollWidth, V.p.scrollTop / V.p.scrollHeight]; }; if (b && b.getAttribute('aria-pressed')!==String(ui.sz)) { const t = stZoT(); b.title = t; b.setAttribute('aria-label', t); b.setAttribute('aria-pressed', ui.sz); b.innerHTML = ui.sz ? inIc.zout : inIc.zin; }
}
const stZoT = () => (ui.sz ? 'Ganze Karte zeigen' : 'Näher heran');
function stRoll(d) { // Schwung nach dem Loslassen
  const h = d.h, a = h && h[0], b = h && h[h.length - 1], p = d.p; if (!a || b[0] - a[0] < 8 || performance.now() - b[0] > 70 || gsCalm()) return; let vx = (b[1] - a[1]) / (b[0] - a[0]), vy = (b[2] - a[2]) / (b[0] - a[0]), x = p.scrollLeft, y = p.scrollTop, t = performance.now(); if (Math.hypot(vx, vy) < 0.12) return;
  const f = n => { const q = Math.min(50, n - t), g = Math.pow(0.996, q); t = n; if (!p.isConnected || spz) return; x = Math.max(0, Math.min(p.scrollWidth - p.clientWidth, x + vx * q)); y = Math.max(0, Math.min(p.scrollHeight - p.clientHeight, y + vy * q)); p.scrollLeft = x; p.scrollTop = y; vx *= g; vy *= g; if (Math.hypot(vx, vy) > 0.02) sroll = requestAnimationFrame(f); }; sroll = requestAnimationFrame(f);
}
function stHin() { // einmal erklären, wie es geht
  if (!ui.fs || S.set.pz || !matchMedia('(pointer: coarse)').matches) return; S.set.pz = 1; save(); setTimeout(() => { if (ui.fs && stNow()) toast('Mit zwei Fingern zoomst du, mit einem Finger verschiebst du die Karte.'); }, 700);
}
const stLinH = (t, p) => (t === 'x' ? (p.ch.length ? stFeld(p.n) : 'Nichts zum Wegräumen') : p.ch.length ? stFeld(p.n) + (p.preis ? ', ' + tsd(p.preis) + ' Freundschaftstaler' : ' aus dem Bauhof') : '');
function stDown(e) {
  stNoCl = false; if (sdr) stStop(); if (!stNow() || e.button || !(e.target instanceof Element) || e.target.id !== 'stpad' || !document.getElementById('ov').hidden) return; stCancelZoom();
  const f = stZu(e.clientX, e.clientY), t = e.pointerType === 'touch', a = {id: e.pointerId, t, sx: e.clientX, sy: e.clientY, f, on: false}; if (ui.sck) { ui.sck = 0; stNeu(); }
  if (ui.sb) { if (!stIn(f)) return; sdr = Object.assign(a, {m: 'l', a: stInt(f), l: [stInt(f)]}); stLinZ(); return; }
  if (ui.sg) { sdr = Object.assign(a, {m: 'g', x: ui.sg.x, y: ui.sg.y}); return; }
  tripRelease();cancelAnimationFrame(sroll);
  const V = stVw(); if (V && (V.p.scrollWidth > V.p.clientWidth + 1 || V.p.scrollHeight > V.p.clientHeight + 1)) sdr = Object.assign(a, {m: 'p', p: V.p, sl: V.p.scrollLeft, st: V.p.scrollTop, h: []});
}
function stLinZ() {
  const d = sdr, [s, p] = stLinSvg(ui.sb, d.l), g = stLay('st-sl'), t = stLinH(ui.sb, p); if (g) g.innerHTML = stMark() + s; let h = document.getElementById('sttip'); const w = document.querySelector('#gsstage .gsw:not(.gsold)'); if (!h && w) { h = document.createElement('span'); h.id = 'sttip'; h.className = 'stlb tip'; h.style.setProperty('--ik', stIk()); h.setAttribute('aria-hidden', 'true'); w.appendChild(h); }
  if (h) { const z = d.l[d.l.length - 1]; h.hidden = !t || d.l.length < 2; h.textContent = t; h.style.setProperty('--x', gn(STO[0] + stX(z[0] * 100 + 50, z[1] * 100 + 50))); h.style.setProperty('--y', gn(STO[1] + stY(z[0] * 100 + 50, z[1] * 100 + 50) - 22)); }
}
function stMv(e) {
  const d = sdr; if (!d) { if (stNow()&&!stZoomJob&&!spz) stHov(e); return; } if (e.pointerId !== d.id) return;
  if (!d.on) { if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < (d.t ? 7 : 4)) return; d.on = true;document.getElementById('sthov')?.remove(); if (!d.t || d.m !== 'p') document.body.classList.add('dragging'); if (d.m !== 'p') document.body.classList.add('indrag'); if (d.m === 'g' || d.m === 'l') { d.cx = e.clientX; d.cy = e.clientY; stRand(); } }
  d.cx = e.clientX; d.cy = e.clientY; if (d.m === 'p') { const x = d.sx - d.cx, y = d.sy - d.cy, rot = inRotd(); d.p.scrollLeft = d.sl + (rot ? y : x); d.p.scrollTop = d.st - (rot ? x : -y); if (d.t) { const n = performance.now(); d.h.push([n, d.p.scrollLeft, d.p.scrollTop]); while (n - d.h[0][0] > 90) d.h.shift(); } return; } stZieh();
}
function stZieh() {
  const d = sdr, f = d && stZu(d.cx, d.cy); if (!f) return;
  if (d.m === 'l') { const z = stInt(f), l = stLinie(d.a, z); if (l.length !== d.l.length || l[l.length - 1].join() !== d.l[d.l.length - 1].join()) { d.l = l; stLinZ(); } return; }
  const g = ui.sg; if (!g || !d.f) return; const [w, h] = stWh(stIt(g.id), g.r), x = Math.max(0, Math.min(STN - w, Math.round(d.x + f[0] - d.f[0]))), y = Math.max(0, Math.min(STN - h, Math.round(d.y + f[1] - d.f[1]))); if (x !== g.x || y !== g.y) { g.x = x; g.y = y; stNeu(); }
}
function stRand() { // am Rand der vergrößerten Karte fährt das Bild mit
  const d = sdr; if (!d || !d.on || d.m === 'p') return; const V = stVw(), p = V && V.p; if (p && (p.scrollWidth > p.clientWidth + 1 || p.scrollHeight > p.clientHeight + 1)) { const r = p.getBoundingClientRect(), rot = inRotd(), x = rot ? d.cy - r.top : d.cx - r.left, y = rot ? r.right - d.cx : d.cy - r.top, f = (v, n) => (v < 34 ? v - 34 : v > n - 34 ? v - n + 34 : 0), a = [p.scrollLeft, p.scrollTop]; p.scrollLeft += Math.max(-7, Math.min(7, f(x, p.clientWidth) / 5)); p.scrollTop += Math.max(-7, Math.min(7, f(y, p.clientHeight) / 5)); if (p.scrollLeft !== a[0] || p.scrollTop !== a[1]) stZieh(); }
  d.raf = requestAnimationFrame(stRand);
}
function stStop() { const d = sdr; sdr = null; if (!d) return null; cancelAnimationFrame(d.raf); document.body.classList.remove('dragging', 'indrag'); const h = document.getElementById('sttip'); if (h) h.remove(); return d; }
function stAbbr() { const d = stStop(); if (!d) return false; stNoCl = true; if (d.m === 'g' && d.on && ui.sg) { ui.sg.x = d.x; ui.sg.y = d.y; render(); } else stNeu(); return d.on || d.m === 'l'; }
function stUp(e) {
  const d = sdr; if (!d || e.pointerId !== d.id) return; if (e.type === 'pointercancel') { stAbbr(); return; } stStop(); if (!stNow()) return;
  if (d.m === 'l') { stNoCl = true; stBauWeg(ui.sb, d.l); return; } if (!d.on) return; stNoCl = true; if (d.m === 'p') { if (d.t) stRoll(d); return; } if (d.m === 'g') render();

}
function stClick(e) { // Tipp auf die Karte
  if (stNoCl) { stNoCl = false; return; } if (ui.sb) return; const f = stZu(e.clientX, e.clientY);
  if (ui.sg) { if (!stIn(f)) return; stSetz(f[0], f[1]); return; } if(portHit(f))return portVisit(); const i = stHaus(e.clientX, e.clientY); if (i >= 0) stWahl(i, ''); else if (nzTipp(e.clientX, e.clientY)) stWahl(-1, nzTipp(e.clientX, e.clientY)); else if (stIn(f) && stFeldDa(stInt(f).join())) stWahl(-1, stInt(f).join()); else if (stAny()) stOff();
}
function stSetz(X, Y) { const g = ui.sg, [w, h] = stWh(stIt(g.id), g.r); g.x = Math.max(0, Math.min(STN - w, Math.round(X - w / 2))); g.y = Math.max(0, Math.min(STN - h, Math.round(Y - h / 2))); render(); }
function stWahl(i, q) { const a = ui.sp, b = ui.sq; stClear(); if (i >= 0 && i !== a) ui.sp = i; else if (q && q !== b) ui.sq = q; render(); stFoc(); if (ui.sp >= 0 && !stIt(stBoard().p[ui.sp][0]).hof) ikAuf(stBoard().p[ui.sp][0], ui.sp); }
let stHo = '';
function stHov(e) { // Name unter der Maus
  const pad = e.target instanceof Element && e.target.id === 'stpad' && e.pointerType === 'mouse', i = pad && !ui.sb && !ui.sg ? stHaus(e.clientX, e.clientY) : -1, w = document.querySelector('#gsstage .gsw:not(.gsold)'); let h = document.getElementById('sthov'); if(pad&&!ui.sb&&!ui.sg&&portHit(stZu(e.clientX,e.clientY))){stHo='port';e.target.classList.add('hit');h?.remove();return;} if (stHo === String(i) && (i < 0 || h)) return; stHo = String(i); if (pad) e.target.classList.toggle('hit', i >= 0); if (h) h.remove(); if (i < 0 || !w || !stBoard().p[i]) return;
  const q = stBoard().p[i], it = stIt(q[0]), [a, b] = stWh(it, q[3]), X = (q[1] + a / 2) * 100, Y = (q[2] + b / 2) * 100; h = document.createElement('span'); h.id = 'sthov'; h.className = 'stlb tip'; h.style.setProperty('--ik', stIk()); h.setAttribute('aria-hidden', 'true'); h.textContent = stTitel(q[0]); h.style.setProperty('--x', gn(STO[0] + stX(X, Y))); h.style.setProperty('--y', gn(Math.max(26, STO[1] + stY(X, Y, stZ(q[0], stLv(q))) - 8))); w.appendChild(h);
}
function stWas(x, y) { const i = stOcc(stBoard().p)[x + ',' + y], c = stAt(x, y); return 'Feld ' + (x + 1) + ' zu ' + (y + 1) + ': ' + (i ? stTitel(stBoard().p[i - 1][0]) : nzKarte(x + ',' + y) ? nzKarte(x + ',' + y).n : c ? (stRd(c) && stKa(c) ? 'Brücke' : STM[stRd(c) || 'k'].n) : 'frei') + (stU(x, y) === 'u' ? ', darunter U-Bahn-Strecke' : ''); }
function stKeyd(e) {
  if (!stNow() || e.altKey || e.ctrlKey || e.metaKey || sdr || !document.getElementById('ov').hidden) return; const on = e.target && e.target.id === 'stpad', D = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key];
  if ((e.key === 'r' || e.key === 'R') && (ui.sg || ui.sp >= 0) && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); const a = document.activeElement, s = a && a.dataset.act ? '[data-act="' + a.dataset.act + '"]' + (a.dataset.it ? '[data-it="' + a.dataset.it + '"]' : '') : ''; stRot(); if (on) stFoc(); else if (s) inFoc(s); return; }
  if (!on) return;
  if (D) { e.preventDefault(); if (ui.sg) { const g = ui.sg, [w, h] = stWh(stIt(g.id), g.r); g.x = Math.max(0, Math.min(STN - w, g.x + D[0])); g.y = Math.max(0, Math.min(STN - h, g.y + D[1])); render(); stFoc(); stSag(stOkG(g) ? 'Feld ' + (g.x + 1) + ' zu ' + (g.y + 1) + ', frei' : 'Hier ist kein Platz'); return; } const h = stBoard().p.find(q => q[0] === 'hof'), c = ui.sc || [h[1], h[2]]; ui.sc = ui.sck ? [Math.max(0, Math.min(STN - 1, c[0] + D[0])), Math.max(0, Math.min(STN - 1, c[1] + D[1]))] : c; ui.sck = 1; stNeu(); stSag(stWas(...ui.sc)); return; }
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (ui.sg) { stBuild(); return; } if (!ui.sck || !ui.sc) return; if (ui.sb) { stBauWeg(ui.sb, [ui.sc]); return; } const i = stOcc(stBoard().p)[ui.sc.join()]; if (i) stWahl(i - 1, ''); else if (stFeldDa(ui.sc.join())) stWahl(-1, ui.sc.join()); else if (stAny()) stOff(); return; }
  if ((e.key === 'Delete' || e.key === 'Backspace') && ui.sp >= 0) { e.preventDefault(); stAway(ui.sp); }
}
function stAct(act, b, e) {
  const it = b.dataset.it; if (ikAct(act, b)) return;
  if(act==='c-visit')return visitWatch(ui.sp);
  if(act==='c-concert')return tripWatch();
  if(act==='c-port')return portVisit();
  if(act==='c-marina')return portDialog(b.dataset.part);
  if(act==='c-upgrade-port')return portUpgrade(b.dataset.part,Number(b.dataset.level));
  if(act==='c-port-buy')return portBuy(Number(b.dataset.level));
  if(act==='c-history')return cityHistory();
  if(act==='c-sync')return citySyncPick(b.dataset.pick==='cloud');
  if (act === 'c-taler-info') stTalerInfo(b.dataset.night==='1'); else if (act === 'c-wallet') cityHistory(); else if (act === 'c-go') stGo(); else if (act === 'c-out' || act === 'c-heim') stOut(); else if (act === 'c-name') stNameDlg(); else if (act === 'c-zoom') stZoom(); else if (act === 'c-off') stOff(); else if (act === 'c-build') stBuild(); else if (act === 'c-tile') ikTile(it); else if (act === 'c-more') stTile(it);
  else if (act === 'c-tab') { if (b.dataset.t !== ui.sk) ui.ntDay = false; ui.sk = b.dataset.t; stClear(); render(); inFoc('.intabs [data-t="' + ui.sk + '"]'); }
  else if (act === 'c-rot') { stRot(); inFoc('[data-act=c-rot]'); } else if (act === 'c-move') stMove(ui.sp); else if (act === 'c-away') stAway(ui.sp);
  else if (act === 'c-col') { const c = +b.dataset.c, q = ui.sg || stBoard().p[ui.sp]; if (!q) return; if (ui.sg) q.c = c; else if(cityShared())return citySend('move',q,q[1],q[2],q[3],c); else { q[4] = c; save(); } render(); inFoc('.indot[data-c="' + c + '"]'); }
  else if (act === 'c-weiter') { stClear(); ui.sk = 'weg'; ui.sb = it; if (stEng()) ui.sz = true; render(); stFoc(); } else if (act === 'c-wegf') { const l = [ui.sq.split(',').map(Number)]; stClear(); stBauWeg('x', l); }
  else if (act === 'c-up') stBesser(); else if (act === 'c-schw') swDlg(); else if (act === 'c-schwk') swKauf(); else if (act === 'c-gesund') gsDlg(); else if (act === 'c-mood') stMoodDlg(); else if (act === 'c-erf') erDlg(); else if (act === 'c-tset') erSetz(it); else if (act === 'c-eri') erInfo(); else if (act === 'c-parl') paDlg(); else if (act === 'c-parlk') paBesser(); else if (act === 'c-parlb') paBau(it); else if (act === 'c-land') stLandDlg(); else if (act === 'c-landk') stLand();
  else if (act === 'c-mtab' && it === 'rat') paDlg(); else if (act === 'c-mtab') { closeDlg(); if (b.dataset.t !== ui.sk) ui.ntDay = false; stClear(); ui.sk = b.dataset.t; render(); paHol(it); }
  else if (act === 'c-fw') { stClear(); fwPlay(b.dataset.f); }
  else if (act === 'c-besuch') { const q = stBoard().p[ui.sp], id = q && q[0].slice(3); stClear(); ui.hv = 'nb'; render(); const a = [...document.querySelectorAll('.nbcard')].find(n => n.dataset.nbid === id); if (a) { a.scrollIntoView({block: 'center', behavior: rm()}); a.classList.add('hl'); setTimeout(() => a.classList.remove('hl'), 2200); } }
}
