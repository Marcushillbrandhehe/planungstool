// Fenster werden über ihre Nummer in den Einstellungen gemerkt (Arbeitsfenster 1 = Index 0)
const winLab = i => (S.set.wins.length > 1 ? 'Arbeitsfenster ' + (i + 1) : 'deinem Arbeitsfenster');
const winShort = (i, k) => { const w = winAt(i, k); if(!w || w.flex)return "ohne festes Fenster"; return (S.set.wins.length > 1 ? 'Fenster ' + (i + 1) + ', ' : 'Fenster ') + w.s + ' bis ' + w.e; };
const winChip = x => { const k = x.done ? x.doneAt : x.plan > today() ? x.plan : today(), a = atNow(x, k); return a ? 'Start um ' + a : winShort(x.win, k); };
function winOpts(v, skipId, k) {
  const ws = wins(k), fr = {};
  dayPlan(k, skipId).forEach(p => { fr[p.w.i] = p.cap - p.used; });
  return '<option value="">kein festes Fenster</option>' + flexOption(v) + ws.map(w => '<option value="' + w.i + '"' + (w.i === v ? ' selected' : '') + '>' + (ws.length > 1 ? 'Fenster ' + (w.i + 1) + ', ' : '') + w.s + ' bis ' + w.e + (fr[w.i] == null ? '' : fr[w.i] > 0 ? ', ' + dur(fr[w.i]) + ' frei' : ', voll') + '</option>').join('');
}
const needTxt = id => 'Erst ' + ITEM[id].a + ' ' + (ITEM[id].i || {eingebaut: 'einbauen', gebaut: 'bauen'}[ITEM[id].v] || 'kaufen');
const listDe = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1] : (a[0] || ''));
function normCoins(o) {
  if (typeof o.coins !== 'number' || !isFinite(o.coins)) {
    // Taler gibt es erst ab dieser Version: was vorher erledigt war, zählt als bezahlt
    o.coins = 0;
    (o.tasks || []).forEach(x => { if (x && x.done && !x.paid) x.paid = -1; });
    Object.keys(o.days || {}).forEach(k => { const d = o.days[k]; if (d && d.phone && !d.phonePaid) d.phonePaid = -1; });
  }
  o.coins = Math.max(0, Math.floor(o.coins));
  // Nachttaler gibt es erst ab dieser Version; Handy-Abende davor wurden in Talern bezahlt
  if (typeof o.ncoins !== 'number' || !isFinite(o.ncoins)) o.ncoins = 0;
  o.ncoins = Math.max(0, Math.floor(o.ncoins));
  o.coinLog = (Array.isArray(o.coinLog) ? o.coinLog : []).filter(e => e && typeof e.n === 'number' && isFinite(e.n) && /^\d{4}-\d\d-\d\d$/.test(e.d)).slice(0, 40);
  o.coinLog.forEach(e => { if (e.c !== 'n') delete e.c; });
  if (!o.plot || typeof o.plot !== 'object') o.plot = {};
  if (!o.plot.own || typeof o.plot.own !== 'object') o.plot.own = {};
  Object.keys(o.plot.own).forEach(k => { if (!ITEM[k] && !/^(wall|roof)-/.test(k) && !hsKey(k)) delete o.plot.own[k]; });
  if (!PAINT.wall.some(c => c[0] === o.plot.wall)) o.plot.wall = PAINT.wall[0][0];
  if (!PAINT.roof.some(c => c[0] === o.plot.roof)) o.plot.roof = PAINT.roof[0][0];
  hsNorm(o.plot); hfNorm(o.plot); grNorm(o.plot);
  return o;
}
function coinLog(n, w, nt) { const e = {d: today(), t: hm(nowMin()), n, w: String(w || '')}; if (nt) e.c = 'n'; S.coinLog.unshift(e); if (S.coinLog.length > 40) S.coinLog.length = 40; if (n < 0) { ui.fso = false; kgKauf(); } }
function earn(n, w) { S.coins += n; coinLog(n, w); coinFx = {n: n + (coinFx && !coinFx.nt ? coinFx.n : 0), nt: false}; }
function earnN(n, w) { S.ncoins += n; coinLog(n, w, true); coinFx = {n, nt: true}; }
function renderCoins() {
  const chip = document.getElementById('coinchip'); if (!chip) return;
  const city=stNow(), day=city?stBalance():S.coins, night=city?stBalance({night:true}):S.ncoins;
  if((chip.dataset.act==='c-wallet')!==city){
    chip.dataset.act=city?'c-wallet':'hbalance';
    const labels=chip.querySelectorAll('.ct');
    for(const box of [chip,document.getElementById('mini-c')]){
      if(!box)continue;
      const icons=box.querySelectorAll('svg');
      icons[0].outerHTML=city?STDAY:COIN;
      icons[1].outerHTML=city?STNIGHT:MOON;
    }
    labels[0].textContent=city?'Freundschaft':'Taler';
    labels[1].textContent=city?'Nacht':'Nachttaler';
  }
  document.getElementById('coins').textContent = talK(day);
  document.getElementById('ncoins').textContent = tsd(night);
  chip.setAttribute('aria-label', tsd(day)+(city?' Freundschaftstaler und ':' Taler und ')+tsd(night)+(city?' Freundschafts-Nachttaler':' Nachttaler')+', Verlauf öffnen');
  const mc = document.getElementById('mini-c'); if (mc) { mc.querySelector('.mt').textContent = talK(day); mc.querySelector('.mn').textContent = tsd(night); }
  if (city) {coinFx=null;return;}
  if (!coinFx) return;
  const f = coinFx; coinFx = null;
  [chip, mc].forEach(el => {
    if (!el) return;
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
    const sp = document.createElement('span'); sp.className = 'cplus' + (f.nt ? ' nt' : ''); sp.setAttribute('aria-hidden', 'true'); sp.textContent = '+' + f.n;
    el.appendChild(sp); setTimeout(() => sp.remove(), 1500);
  });
}
function goHaus(t) { ui.vo = false; view = 'haus'; ui.hv = 'mine'; ui.gs = ''; ui.arr = false; ui.in = ''; if (t) gsSetTab(t); S.tab = view; save(); render(); window.scrollTo(0, 0); }
function buy(id) {
  const it = ITEM[id]; if (!it || owns(id)) return;
  if (it.req && !owns(it.req)) { toast(needTxt(it.req) + '.'); return; }
  const nt = !!it.night, bal = balOf(it);
  if (bal < it.p) { toast('Dir fehlen noch ' + tsd(it.p - bal) + ' ' + curOf(it) + '.'); return; }
  if (nt) S.ncoins -= it.p; else S.coins -= it.p;
  S.plot.own[id] = today(); coinLog(-it.p, it.n, nt);
  ui.gs = ''; ui.gnew = view === 'haus' ? id : '';
  save(); render();
  const f = document.querySelector('.gstile[data-it="' + id + '"]'); if (f) f.focus({preventScroll: true});
  toast(it.n + ' ' + it.v + '.', 'Rückgängig', () => {
    const used = ALL.some(o => o.req === id && owns(o.id)) || Object.keys(S.plot.own).some(k => hsKey(k) && HST[hsRe.exec(k)[1]].need === id);
    if (!owns(id) || used) return;
    delete S.plot.own[id]; if (nt) S.ncoins += it.p; else S.coins += it.p;
    const i = S.coinLog.findIndex(e => e.n === -it.p && e.w === it.n); if (i >= 0) S.coinLog.splice(i, 1);
    save(); render();
  });
}
const THUMB = {
  fund: '<rect x="5" y="24" width="30" height="9" rx="2" fill="#9aa3ad"/><rect x="5" y="24" width="30" height="3" rx="1.5" fill="#c3c9cf"/>',
  walls: '<rect x="8" y="12" width="24" height="20" fill="#f4f1ea" stroke="#bdb5a3" stroke-width="1.5"/><rect x="6" y="31" width="28" height="4" rx="1" fill="#9aa3ad"/>',
  roof: '<path d="M5 27 12 13h16l7 14z" fill="#b4533a"/><rect x="3" y="26" width="34" height="4" rx="1.5" fill="#8f3f2b"/>',
  door: '<path d="M13 33V18a7 7 0 0 1 14 0v15z" fill="#2f6b45"/><circle cx="20" cy="18" r="2.6" fill="#bfe3f7"/><circle cx="24" cy="26" r="1.4" fill="#f5c451"/><rect x="10" y="32" width="20" height="3" rx="1" fill="#b8c0c8"/>',
  win: '<rect x="8" y="9" width="24" height="22" rx="2" fill="#fff" stroke="#9aa3ad" stroke-width="1.5"/><rect x="11" y="12" width="18" height="16" fill="#bfe3f7"/><path d="M20 12v16M11 20h18" stroke="#fff" stroke-width="2.5"/>',
  chim: '<rect x="14" y="15" width="12" height="21" fill="#a1574a"/><path d="M14 21h12M14 27h12" stroke="#8a4a3e" stroke-width="1.2"/><rect x="12" y="12" width="16" height="4" rx="1" fill="#7d3f35"/><circle cx="22" cy="7" r="3" fill="#cbd5e1"/><circle cx="27.5" cy="4" r="2.2" fill="#cbd5e1"/>',
  solar: '<path d="M8 30 12 12h20l-4 18z" fill="#1e3a8a"/><path d="M10 21h20M18.7 12l-4 18M25.3 12l-4 18" stroke="#93c5fd" stroke-width="1.2"/>',
  grass: '<rect x="4" y="22" width="32" height="12" rx="4" fill="#7cc27a"/><path d="M9 22l2-6 2 6M18 22l2-7 2 7M27 22l2-6 2 6" fill="none" stroke="#4f9f52" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>',
  path: '<ellipse cx="20" cy="11" rx="6" ry="2.5" fill="#e7e1d3" stroke="#c9c0ac"/><ellipse cx="21" cy="20" rx="8" ry="3" fill="#e7e1d3" stroke="#c9c0ac"/><ellipse cx="19" cy="31" rx="10" ry="3.6" fill="#e7e1d3" stroke="#c9c0ac"/>',
  hedge: '<rect x="5" y="20" width="30" height="13" rx="3" fill="#2f8a4c"/><circle cx="11" cy="20" r="6" fill="#2f8a4c"/><circle cx="20" cy="17" r="7" fill="#2f8a4c"/><circle cx="29" cy="20" r="6" fill="#2f8a4c"/><circle cx="18" cy="14" r="2" fill="#45a463"/>',
  tree: '<rect x="18" y="22" width="4" height="13" fill="#8b5a2b"/><circle cx="20" cy="16" r="11" fill="#3f9d57"/><circle cx="15" cy="15" r="1.8" fill="#e23d3d"/><circle cx="24" cy="12" r="1.8" fill="#e23d3d"/><circle cx="23" cy="20" r="1.8" fill="#e23d3d"/>',
  veg: '<rect x="5" y="24" width="30" height="10" rx="1.5" fill="#a8692e"/><circle cx="12" cy="21" r="5" fill="#7bc96f"/><circle cx="28" cy="21" r="5" fill="#7bc96f"/><path d="M20 24l-2-7M20 24v-8M20 24l2-7" stroke="#4f9f52" stroke-width="1.6" stroke-linecap="round"/><path d="M17.5 24h5L20 28z" fill="#f97316"/>',
  pond: '<ellipse cx="20" cy="24" rx="16" ry="8" fill="#a3abb5"/><ellipse cx="20" cy="23.5" rx="14" ry="6.5" fill="#62b9e3"/><ellipse cx="16" cy="22" rx="6" ry="1.6" fill="#a2dbf3"/><ellipse cx="25" cy="25.5" rx="3.4" ry="1.5" fill="#4caf63"/>',
  fence: '<rect x="5" y="19" width="30" height="3" fill="#e5dfd1"/><rect x="5" y="27" width="30" height="3" fill="#e5dfd1"/><path d="M7 34V16l3-4 3 4v18zM17 34V16l3-4 3 4v18zM27 34V16l3-4 3 4v18z" fill="#fbfaf6" stroke="#bdb5a3" stroke-width="1.2"/>',
  flowers: '<path d="M12 34V22M20 34V18M28 34V23" stroke="#4f9f52" stroke-width="2"/><circle cx="12" cy="20" r="4" fill="#f472b6"/><circle cx="20" cy="15" r="4.5" fill="#facc15"/><circle cx="28" cy="21" r="4" fill="#a78bfa"/><circle cx="12" cy="20" r="1.3" fill="#7c2d12"/><circle cx="20" cy="15" r="1.4" fill="#7c2d12"/><circle cx="28" cy="21" r="1.3" fill="#7c2d12"/>',
  boxes: '<rect x="6" y="22" width="28" height="9" rx="1.5" fill="#9a5b34"/><circle cx="11" cy="19" r="3.2" fill="#f472b6"/><circle cx="17" cy="18" r="3.2" fill="#facc15"/><circle cx="23" cy="19" r="3.2" fill="#ef4444"/><circle cx="29" cy="18" r="3.2" fill="#a78bfa"/>',
  bench: '<rect x="8" y="11" width="3" height="16" fill="#24553a"/><rect x="29" y="11" width="3" height="16" fill="#24553a"/><rect x="6" y="11" width="28" height="3.5" rx="1" fill="#2f6b45"/><rect x="6" y="17" width="28" height="3.5" rx="1" fill="#2f6b45"/><rect x="4" y="24" width="32" height="4" rx="1" fill="#3a7d52"/><rect x="7" y="28" width="3" height="7" fill="#24553a"/><rect x="30" y="28" width="3" height="7" fill="#24553a"/>',
  lamp: '<rect x="18.5" y="16" width="3" height="18" fill="#374151"/><rect x="14" y="33" width="12" height="3" rx="1" fill="#374151"/><path d="M14 9 20 4l6 5z" fill="#374151"/><rect x="15" y="9" width="10" height="8" fill="#fde68a" stroke="#374151" stroke-width="1.5"/>',
  bird: '<rect x="18.5" y="30" width="3" height="6" fill="#8b5a2b"/><path d="M8 17 20 8l12 9z" fill="#b4533a"/><rect x="11" y="16" width="18" height="15" fill="#e9b44c"/><circle cx="20" cy="23" r="3" fill="#4a3420"/>',
  fly: '<circle cx="11" cy="14" r="6.9" fill="#d9f99d" opacity=".22"/><circle cx="11" cy="14" r="2.4" fill="#f7fee7"/><circle cx="28" cy="10" r="6.5" fill="#d9f99d" opacity=".22"/><circle cx="28" cy="10" r="2" fill="#f7fee7"/><circle cx="23" cy="27" r="7.1" fill="#d9f99d" opacity=".22"/><circle cx="23" cy="27" r="2.6" fill="#f7fee7"/><circle cx="8" cy="31" r="6.1" fill="#d9f99d" opacity=".22"/><circle cx="8" cy="31" r="1.6" fill="#f7fee7"/><circle cx="34" cy="24" r="6.1" fill="#d9f99d" opacity=".22"/><circle cx="34" cy="24" r="1.6" fill="#f7fee7"/>',
  moonfl: '<path d="M12 38V22M21 38V15M30 38V23" stroke="#4a9a5c" stroke-width="2"/><ellipse cx="9" cy="31" rx="4" ry="1.8" fill="#4a9a5c"/><ellipse cx="25" cy="29" rx="4" ry="1.8" fill="#4a9a5c"/><ellipse cx="33" cy="34" rx="4" ry="1.8" fill="#4a9a5c"/><circle cx="12" cy="20" r="8" fill="#e0f2fe" opacity=".22"/><ellipse cx="12.0" cy="16.8" rx="2.2" ry="3.2" fill="#f8fafc" transform="rotate(0 12.0 16.8)"/><ellipse cx="15.0" cy="19.0" rx="2.2" ry="3.2" fill="#f8fafc" transform="rotate(72 15.0 19.0)"/><ellipse cx="13.9" cy="22.6" rx="2.2" ry="3.2" fill="#f8fafc" transform="rotate(144 13.9 22.6)"/><ellipse cx="10.1" cy="22.6" rx="2.2" ry="3.2" fill="#f8fafc" transform="rotate(216 10.1 22.6)"/><ellipse cx="9.0" cy="19.0" rx="2.2" ry="3.2" fill="#f8fafc" transform="rotate(288 9.0 19.0)"/><circle cx="12" cy="20" r="1.6" fill="#fde68a"/><circle cx="21" cy="13" r="8" fill="#e0f2fe" opacity=".22"/><ellipse cx="21.0" cy="9.8" rx="2.2" ry="3.2" fill="#f8fafc" transform="rotate(0 21.0 9.8)"/><ellipse cx="24.0" cy="12.0" rx="2.2" ry="3.2" fill="#f8fafc" transform="rotate(72 24.0 12.0)"/><ellipse cx="22.9" cy="15.6" rx="2.2" ry="3.2" fill="#f8fafc" transform="rotate(144 22.9 15.6)"/><ellipse cx="19.1" cy="15.6" rx="2.2" ry="3.2" fill="#f8fafc" transform="rotate(216 19.1 15.6)"/><ellipse cx="18.0" cy="12.0" rx="2.2" ry="3.2" fill="#f8fafc" transform="rotate(288 18.0 12.0)"/><circle cx="21" cy="13" r="1.6" fill="#fde68a"/><circle cx="30" cy="21" r="8" fill="#e0f2fe" opacity=".22"/><ellipse cx="30.0" cy="17.8" rx="2.2" ry="3.2" fill="#f8fafc" transform="rotate(0 30.0 17.8)"/><ellipse cx="33.0" cy="20.0" rx="2.2" ry="3.2" fill="#f8fafc" transform="rotate(72 33.0 20.0)"/><ellipse cx="31.9" cy="23.6" rx="2.2" ry="3.2" fill="#f8fafc" transform="rotate(144 31.9 23.6)"/><ellipse cx="28.1" cy="23.6" rx="2.2" ry="3.2" fill="#f8fafc" transform="rotate(216 28.1 23.6)"/><ellipse cx="27.0" cy="20.0" rx="2.2" ry="3.2" fill="#f8fafc" transform="rotate(288 27.0 20.0)"/><circle cx="30" cy="21" r="1.6" fill="#fde68a"/>',
  cat: '<path d="M26 35q9 0 8-9" fill="none" stroke="#c4703a" stroke-width="3" stroke-linecap="round"/><ellipse cx="19" cy="27" rx="8.5" ry="10" fill="#e8964a"/><ellipse cx="21" cy="29" rx="4" ry="6.5" fill="#fdf2e3"/><circle cx="20.5" cy="13.5" r="7" fill="#e8964a"/><path d="M14 10l.7-7.5 4.3 5.4zM21.5 8l4.3-5.4.7 7.5z" fill="#e8964a"/><path d="M15.4 8.6l.4-3.6 2.2 2.6zM22.8 7.6l2.2-2.6.4 3.6z" fill="#f4b183"/><ellipse cx="18" cy="13" rx="1.1" ry="1.6" fill="#a3e635"/><ellipse cx="23" cy="13" rx="1.1" ry="1.6" fill="#a3e635"/><path d="M19.7 16h1.8l-.9 1.2z" fill="#e26d6d"/><ellipse cx="16.5" cy="36.5" rx="3" ry="1.6" fill="#fdf2e3"/><ellipse cx="22" cy="36.5" rx="3" ry="1.6" fill="#fdf2e3"/>',
  lights: '<path d="M3 13Q11.5 24 20 13Q28.5 24 37 13" fill="none" stroke="#94a3b8" stroke-width="1.3"/><circle cx="7.2" cy="20.6" r="5" fill="#fde047" opacity=".35"/><ellipse cx="7.2" cy="20.6" rx="2" ry="2.7" fill="#fde047"/><circle cx="11.5" cy="22.0" r="5" fill="#fb7185" opacity=".35"/><ellipse cx="11.5" cy="22.0" rx="2" ry="2.7" fill="#fb7185"/><circle cx="15.8" cy="20.6" r="5" fill="#67e8f9" opacity=".35"/><ellipse cx="15.8" cy="20.6" rx="2" ry="2.7" fill="#67e8f9"/><circle cx="24.2" cy="20.6" r="5" fill="#86efac" opacity=".35"/><ellipse cx="24.2" cy="20.6" rx="2" ry="2.7" fill="#86efac"/><circle cx="28.5" cy="22.0" r="5" fill="#f472b6" opacity=".35"/><ellipse cx="28.5" cy="22.0" rx="2" ry="2.7" fill="#f472b6"/><circle cx="32.8" cy="20.6" r="5" fill="#a78bfa" opacity=".35"/><ellipse cx="32.8" cy="20.6" rx="2" ry="2.7" fill="#a78bfa"/><path d="M3 27Q11.5 36 20 27Q28.5 36 37 27" fill="none" stroke="#94a3b8" stroke-width="1.3"/><circle cx="8.6" cy="34.0" r="4.5" fill="#fde047" opacity=".35"/><ellipse cx="8.6" cy="34.0" rx="1.8" ry="2.4" fill="#fde047"/><circle cx="14.4" cy="34.0" r="4.5" fill="#fb7185" opacity=".35"/><ellipse cx="14.4" cy="34.0" rx="1.8" ry="2.4" fill="#fb7185"/><circle cx="25.6" cy="34.0" r="4.5" fill="#67e8f9" opacity=".35"/><ellipse cx="25.6" cy="34.0" rx="1.8" ry="2.4" fill="#67e8f9"/><circle cx="31.4" cy="34.0" r="4.5" fill="#86efac" opacity=".35"/><ellipse cx="31.4" cy="34.0" rx="1.8" ry="2.4" fill="#86efac"/>',
  owl: '<path d="M7 37.5h26" stroke="#8b5a2b" stroke-width="3" stroke-linecap="round"/><ellipse cx="20" cy="23" rx="11" ry="13.5" fill="#8b5e3c"/><ellipse cx="20" cy="28" rx="7" ry="8.5" fill="#d9b88f"/><path d="M16.5 27l1.6 1.6 1.6-1.6M20.3 27l1.6 1.6 1.6-1.6M18.4 32l1.6 1.6 1.6-1.6" fill="none" stroke="#a07a4f" stroke-width="1"/><path d="M10.4 13.4l1.6-9 4.4 6.4zM23.6 10.8l4.4-6.4 1.6 9z" fill="#8b5e3c"/><circle cx="15.5" cy="17" r="5" fill="#f3e1c3"/><circle cx="24.5" cy="17" r="5" fill="#f3e1c3"/><circle cx="15.5" cy="17" r="2.9" fill="#facc15"/><circle cx="24.5" cy="17" r="2.9" fill="#facc15"/><circle cx="15.8" cy="17.2" r="1.3" fill="#1c1917"/><circle cx="24.8" cy="17.2" r="1.3" fill="#1c1917"/><path d="M18.5 20.5h3L20 24z" fill="#e0a526"/><path d="M15 37.2h3.5M21.5 37.2H25" stroke="#e0a526" stroke-width="2" stroke-linecap="round"/>',
  scope: '<circle cx="33" cy="6" r="1.3" fill="#fef3c7"/><circle cx="27" cy="3.5" r=".8" fill="#fff"/><path d="M19 23 11 38M19 23v15M19 23l8 15" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round"/><rect x="16" y="20" width="6" height="5" rx="1.2" fill="#64748b"/><g transform="rotate(-42 20 19)"><rect x="5" y="15" width="28" height="8" rx="2" fill="#e2e8f0" stroke="#94a3b8"/><rect x="31" y="13.5" width="5" height="11" rx="1.5" fill="#94a3b8"/><rect x="1.5" y="16.5" width="5" height="5" rx="1" fill="#64748b"/><rect x="11" y="11.5" width="9" height="3.5" rx="1" fill="#cbd5e1"/></g>',
  fount: '<ellipse cx="20" cy="33.5" rx="17" ry="6" fill="#67e8f9" opacity=".2"/><ellipse cx="20" cy="33.5" rx="15" ry="4.5" fill="#9aa3ad"/><ellipse cx="20" cy="32.5" rx="12" ry="3" fill="#67e8f9"/><rect x="18" y="20" width="4" height="12" fill="#a8b0b9"/><path d="M11 19h18q-2 5-9 5t-9-5z" fill="#a8b0b9"/><ellipse cx="20" cy="19" rx="9" ry="1.8" fill="#67e8f9"/><circle cx="19.5" cy="9.5" r="7" fill="#fef9c3" opacity=".2"/><path d="M11.07 6.8A5.2 5.2 0 1 0 15.67 14.28A4.4 4.4 0 0 1 11.07 6.8z" transform="translate(9.5 -1) scale(.86)" fill="#fef3c7"/><path d="M23 12.5q4 2 5 6.5M17 13q-4 2-5 6" fill="none" stroke="#a5f3fc" stroke-width="1.2" stroke-linecap="round"/>',
  aurora: '<circle cx="7" cy="6" r="1" fill="#fff"/><circle cx="31" cy="4.5" r=".9" fill="#fff"/><circle cx="35.5" cy="19" r=".8" fill="#fff"/><circle cx="16" cy="3" r=".7" fill="#fff"/><path d="M1 31C8 23 14 28 21 21S32 14 39 18V10C32 7 26 12 19 8S7 9 1 13Z" fill="#4ade80" opacity=".5"/><path d="M1 31C8 23 14 28 21 21S32 14 39 18" fill="none" stroke="#86efac" stroke-width="2" opacity=".9"/><path d="M7 23C13 17 19 20 25 14S33 9 39 11V3C32 2 27 6 21 3S12 5 7 9Z" fill="#a78bfa" opacity=".45"/><path d="M0 40V35q10-5 20 0t20-1V40z" fill="#0b0a24"/>',
  gnome: '<ellipse cx="20" cy="37" rx="12" ry="1.8" fill="#14331f" opacity=".16"/><path d="M10.5 36.5Q9 24 20 23t9.5 13.5z" fill="#2563a8"/><path d="M10.4 30h19.2v2.8H10.4z" fill="#3b2a1e"/><rect x="18" y="29.6" width="4" height="3.6" rx=".6" fill="#f5c451"/><circle cx="20" cy="18.5" r="6" fill="#f6c9a4"/><path d="M13.6 19q6.4 2.8 12.8 0 1 9.6-6.4 12.4Q12.6 28.6 13.6 19z" fill="#fff"/><circle cx="20" cy="19.4" r="1.9" fill="#ec9d78"/><circle cx="17.4" cy="16.9" r=".9" fill="#1c1917"/><circle cx="22.6" cy="16.9" r=".9" fill="#1c1917"/><path d="M12.2 16.8Q17 10 21 2q4.6 8 6.8 14.8-7.8-3-15.6 0z" fill="#dc2f35"/><path d="M21 2q4.6 8 6.8 14.8-2.4-1-5-1.3Q23.5 9 21 2z" fill="#b3212a"/>',
  arch: '<path d="M8.5 37V18a11.5 11.5 0 0 1 23 0v19" fill="none" stroke="#e9e2d2" stroke-width="5"/><path d="M8.5 37V18a11.5 11.5 0 0 1 23 0v19" fill="none" stroke="#3f9d57" stroke-width="5" stroke-dasharray="4.2 2.4" stroke-linecap="round"/><g fill="#f472b6"><circle cx="8.5" cy="33" r="2.3"/><circle cx="12" cy="10.2" r="2.5"/><circle cx="31.5" cy="25" r="2.4"/><circle cx="25" cy="8" r="2.3"/></g><g fill="#e23d5b"><circle cx="8.2" cy="24" r="2.4"/><circle cx="18" cy="6.8" r="2.5"/><circle cx="31.8" cy="33.5" r="2.3"/><circle cx="30.5" cy="13.5" r="2.3"/></g><g fill="#fff"><circle cx="8.8" cy="16.5" r="2"/><circle cx="31.6" cy="19" r="2"/><circle cx="31.2" cy="29.4" r="1.5"/></g>',
  dormer: '<path d="M2 37 8 18h24l6 19z" fill="#b4533a"/><path d="M5 28h30M3.5 33h33" stroke="#8f3f2b" stroke-width="1" opacity=".7"/><path d="M11 33V18l9-9 9 9v15z" fill="#fbfaf6" stroke="#bdb5a3"/><path d="M14.5 30v-9.5a5.5 5.5 0 0 1 11 0V30z" fill="#bfe3f7" stroke="#9aa3ad"/><path d="M20 15v15M14.5 23h11" stroke="#fff" stroke-width="1.8"/><path d="M7.5 20.5 20 7l12.5 13.5" fill="none" stroke="#8f3f2b" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/><rect x="10" y="32" width="20" height="2.6" rx="1" fill="#d8d1c2"/>',
  treeh: '<path d="M18 22h5l1.5 16h-8z" fill="#8b5a2b"/><circle cx="10" cy="14" r="8" fill="#2f8a4c"/><circle cx="31" cy="13" r="7.5" fill="#2f8a4c"/><circle cx="21" cy="8.5" r="7.5" fill="#3f9d57"/><rect x="10" y="15" width="20" height="13" fill="#c08a4c"/><path d="M10 19.3h20M10 23.6h20" stroke="#9a6a35"/><path d="M7 16.5 20 6l13 10.5z" fill="#3b6fa8"/><path d="M22 28v-7a2.5 2.5 0 0 1 5 0v7z" fill="#5b3a1e"/><circle cx="15.5" cy="21.5" r="2.6" fill="#bfe3f7" stroke="#fff" stroke-width="1.2"/><rect x="7" y="27.5" width="26" height="2.6" rx=".8" fill="#8b5a2b"/><path d="M28 30v8M32 30v8M28 32.5h4M28 35.5h4" stroke="#a8743d" stroke-width="1.4"/>',
  mill: '<path d="M14.5 37 16.5 17h7l2 20z" fill="#f1ece0"/><path d="M20.5 17h3l2 20h-4.5z" fill="#d6cebd"/><path d="M15.5 17.5q0-7 4.5-7t4.5 7z" fill="#8f3f2b"/><path d="M18 37v-4a2 2 0 0 1 4 0v4z" fill="#7a4a24"/><rect x="18.7" y="24" width="2.6" height="3.4" rx=".6" fill="#8fc4e4"/><g transform="rotate(24 20 14)"><path d="M20 14V1.5M20 14v12.5M20 14H7.5M20 14h12.5" stroke="#7a4a24" stroke-width="1.5" stroke-linecap="round"/><path d="M20 2h4v8.5h-4zM20 26h-4v-8.5h4zM8 14v-4h8.5v4zM32 14v4h-8.5v-4z" fill="#fff" stroke="#a98d6a" stroke-width=".8"/></g><circle cx="20" cy="14" r="1.7" fill="#5b3a1e"/><ellipse cx="20" cy="37.3" rx="9" ry="1.5" fill="#4f9f52"/>',
  tower: '<path d="M20 1v7" stroke="#6b7280" stroke-width="1.2"/><path d="M20.3 1.2 27 3.2l-6.7 2.2z" fill="#2f9e58"/><path d="M8.5 20 20 6.5 31.5 20z" fill="#b4533a"/><path d="M20 6.5 31.5 20H23z" fill="#8f3f2b"/><path d="M11 20h18v17H11z" fill="#f4f1ea"/><path d="M23 20h6v17h-6z" fill="#d6cebd"/><rect x="9" y="19.3" width="22" height="2.6" rx="1" fill="#e9e2d2" stroke="#bdb5a3" stroke-width=".8"/><path d="M13.5 29v-3a2 2 0 0 1 4 0v3zM19 29v-3a2 2 0 0 1 4 0v3zM24.3 29v-3a1.6 1.6 0 0 1 3.2 0v3z" fill="#8fc4e4" stroke="#fff" stroke-width=".9"/><rect x="9.5" y="35" width="21" height="3" rx="1" fill="#9aa3ad"/>'
};
const thumb = id => '<span class="ithumb" aria-hidden="true"><svg viewBox="0 0 40 40" focusable="false">' + THUMB[id] + '</svg></span>';
const mix = (a, b, t) => { const p = h => [16, 8, 0].map(k => (parseInt(h.slice(1), 16) >> k) & 255), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
function shade(hex, f) { const n = parseInt(hex.slice(1), 16), m = v => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0'); return '#' + m(n >> 16) + m((n >> 8) & 255) + m(n & 255); }
// Nachtschätze in der Szene
const FLIES = [[48, 300], [118, 356], [206, 322], [238, 284], [334, 346], [226, 410], [486, 330], [560, 356], [606, 312], [662, 348], [726, 324], [772, 290], [298, 428], [522, 430], [698, 432], [42, 432], [580, 404], [160, 296]];
const LBC = ['#fde047', '#fb7185', '#67e8f9', '#86efac', '#f472b6', '#a78bfa'];
const CRES = 'M11.07 6.8A5.2 5.2 0 1 0 15.67 14.28A4.4 4.4 0 0 1 11.07 6.8z';
const petals = (x, y) => [0, 72, 144, 216, 288].map(a => { const r = a * Math.PI / 180, px = (x + Math.sin(r) * 3.4).toFixed(1), py = (y - Math.cos(r) * 3.4).toFixed(1); return '<ellipse cx="' + px + '" cy="' + py + '" rx="2.3" ry="3.3" fill="#f8fafc" transform="rotate(' + a + ' ' + px + ' ' + py + ')"/>'; }).join('');
