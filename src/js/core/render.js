const SETS = ['wake', 'bed', 'offAt', 'unit', 'buffer', 'extra'];
function fillSet(force) {
  apiCardUp();
  for (const k of SETS) document.getElementById('s-' + k).value = S.set[k] ?? '';
  g$('s-times').hidden = !S.set.unplanned;
  g$('times-manual').hidden = !!S.set.unplanned;
  g$('s-offAt').value = S.set.unplanned ? '' : hm(shutdown());
  if (S.set.unplanned) g$('s-bed').value = g$('s-wake').value = '';
  const box = document.getElementById('s-wins'), n = S.set.wins.length;
  if (force || box.dataset.n !== String(n)) {
    box.dataset.n = String(n);
    box.innerHTML = S.set.wins.map((w, i) => '<fieldset><legend>Arbeitsfenster ' + (i + 1) + '</legend><div class="wrow"><input type="time" data-w="' + i + '" data-k="s" aria-label="Arbeitsfenster ' + (i + 1) + ' von"><span class="mute">bis</span><input type="time" data-w="' + i + '" data-k="e" aria-label="Arbeitsfenster ' + (i + 1) + ' bis">' + (n > 1 ? '<button type="button" class="btn ghost" data-act="delwin" data-w="' + i + '" aria-label="Arbeitsfenster ' + (i + 1) + ' entfernen">Entfernen</button>' : '') + '</div></fieldset>').join('');
  }
  box.querySelectorAll('input[data-w]').forEach(inp => { const w = S.set.wins[+inp.dataset.w]; if (w && document.activeElement !== inp) inp.value = w[inp.dataset.k]; });
  const mv = wins().filter(w => w.m);
  document.getElementById('s-mv').textContent = (mv.length ? 'Heute ' + (mv.length > 1 ? 'sind ' : 'ist ') + listDe(mv.map(w => wmWho(wmNr(w.i)) + ' auf ' + w.s + ' bis ' + w.e)) + ' verschoben. Hier stehen die üblichen Zeiten.' : 'Diese Zeiten gelten für jeden Tag. Nur für einen Tag verschiebst du ein Fenster über den Stift im Kalenderraster.');
  document.getElementById('s-addwin').disabled = n >= MAXWIN;
  document.getElementById('s-maxwin').hidden = n < MAXWIN;
  document.getElementById('s-demo').value = S.set.demo || '';
  g$('h-pause').checked = S.set.pause !== false; g$('h-wdh').checked = S.set.wdh !== false; g$('h-gong').checked = !!S.set.gong;
  document.querySelector('[data-act=savefile]').hidden = inArtifact && !dlNs;
  if (S.set.unplanned) {
    g$('s-info').textContent = 'Noch keine festen Zeiten. Du kannst Aufgaben jederzeit starten.';
    g$('s-warn').hidden = true; return;
  }
  const total = S.set.wins.reduce((a, w) => a + Math.max(0, rel(tMin(w.e)) - rel(tMin(w.s))), 0);
  document.getElementById('s-info').textContent = 'Arbeitszeit in den Fenstern: ' + dur(total) + '. Abschaltzeit: ' + hm(shutdown()) + ' bis ' + S.set.bed + ' Uhr.';
  const ws = winStd(), seq = [0];
  for (const w of ws) seq.push(rel(tMin(w.s)), rel(tMin(w.e)));
  seq.push(rel(shutdown()), rel(tMin(S.set.bed)));
  document.getElementById('s-warn').hidden = seq.every((v, i) => i === 0 || v >= seq[i - 1]) && ws.every(w => rel(tMin(w.e)) > rel(tMin(w.s)));
}

function stateKey() { const p = phase(), c = calNow(); return p.k + (p.w ? p.w.i : '') + '|' + extraActive() + '|' + eveSoon() + '|' + today() + '|' + (c ? c.id : '') + '|' + jtKey() + (S.brk && brkLeft() < -1800 ? 'p' : ''); }
function render() {
  if(cityView?.data && (!stNow() || cityView.session!==AC.session))cityExit();
  accountPaint();
  paintInbox();
  if (kgIv) setTimeout(kgSync, 0);
  if (brkTidy()) save();
  if (view==='heute' || view==='kal') lpRefreshBalance();
  fwLeave();
  const jn = jtNow(); ui.jt = jn ? jn.p : '';
  lastKey = stateKey();
  if (view !== 'heute') ui.dk = '';
  if (stkProcess()) save();
  if (scrMiss()) save();
  if (vzCheck()) save();
  if (esCheck()) save();
  if (!stNow()) stClear();
  if (view !== 'haus' || ui.hv === 'vz' || ui.hv === 'nb' || ui.hv === 'st' || !vzOwn().length) { ui.arr = false; ui.vp = -1; }
  if (ui.vo && !voNow()) ui.vo = false; if (!ui.vo && voUn.length + voRe.length) { voUn = []; voRe = []; }
  if (ui.in && !inNow()) ui.in = ''; if (!ui.in) inClear();
  if (ui.fs && (view !== 'haus' || ui.hv === 'vz' || ui.hv === 'nb' || ui.arr)) fsOff();
  if (view !== 'haus' || ui.hv !== 'vz') ui.vzNew = [];
  else {
    if (S.vz.u.length) { ui.vzNew = [...new Set([...(ui.vzNew || []), ...S.vz.u])]; S.vz.u = []; save(); }
    vzNews.forEach(q => { q.s = 1; });
    const te = document.getElementById('toast'); if (te.dataset.vz) te.hidden = true;
  }
  vzTab(); vzPlan();
  if (frzNote) { const m = frzNote; frzNote = ''; setTimeout(() => toast(m), 400); }
  if (scrNote) { const m = scrNote; scrNote = ''; setTimeout(() => (view === 'haus' && ui.hv === 'mine' && !ui.in || !holes(S.plot).length ? toast(m) : toast(m, 'Ansehen', () => goHaus())), 450); }
  const fo = focusOn();
  document.getElementById('top').classList.toggle('compact', view !== 'heute' || (fo && !hoOn()));
  document.getElementById('v-heute').classList.toggle('focus', fo);
  renderHead();
  document.querySelectorAll('.tabs [data-v]').forEach(b => b.setAttribute('aria-current', b.dataset.v === (view==='haus'?'heute':view) ? 'page' : 'false')); mehrZu(); g$('mbtn').classList.toggle('on', ['kal', 'wissen', 'set'].includes(view));
  scrTab();
  if (view !== 'heute') g$('hnext').innerHTML = g$('home-clock').innerHTML = g$('hunt').innerHTML = '';
  for (const v of VIEWS) { const e = document.getElementById('v-' + v); e.hidden = v !== view; if (v !== view && ['heute', 'schlaf', 'handy', 'rueck', 'kal', 'haus'].includes(v)) e.innerHTML = ''; }
  const el = document.getElementById('v-' + view);
  if (view === 'heute') el.innerHTML = vHeute();
  else if (view === 'schlaf') el.innerHTML = vSchlaf();
  else if (view === 'handy') el.innerHTML = vHandy();
  else if (view === 'rueck') { el.innerHTML = vRueck(); rvAfter(el); }
  else if (view === 'kal') { const kp = calKeep(); el.innerHTML = vKal(); calEditShow(); calRestore(kp); }
  else if (view === 'haus') { gsKeep(); el.innerHTML = (ui.fs ? '' : '<button type="button" class="home-return" data-act="htoday"><span aria-hidden="true">←</span> Zurück zu Heute</button>') + vHaus(); gsAfter(); fwKick(); }
  else if (view === 'set') fillSet();
  if(view==='wissen')g$('earning-rules').innerHTML=earningRules();
  visitRefresh();
  tick(); tutSpaeter();
}
function tick() {
  const el = document.getElementById('timer');
  if (S.timer && hoOn() && !g$('dstrip').hidden && dkey()===today()) dyLine(today()); helfTick(); inTick();
  if (!S.timer || !el) return;
  const sec = Math.floor((Date.now() - S.timer.ts) / 1000), unit = +S.set.unit || 20, total = tmTotal(sec), kl = S.timer.m && S.timer.m < unit;
  const u = total || tmU(), rem = u * 60 - sec, a = Math.abs(rem), x = kl && S.tasks.find(t => t.id === S.timer.id), o = x && stOpen(x), on = el.querySelector('[data-act=slon]');
  const ck = el.querySelector('.clock'); ck.textContent = (rem < 0 ? '+' : '') + (total && a >= 3600 ? Math.floor(a / 3600) + ':' + pad(Math.floor(a / 60) % 60) : pad(Math.floor(a / 60))) + ':' + pad(a % 60); ck.classList.toggle('lang', ck.textContent.length > 5);
  // Bei längeren Aufgaben füllt sich der Ring, sonst läuft er leer
  const ring = el.querySelector('.trf'), full = Math.min(100, sec / (u * 60) * 100), first = sec >= unit * 60;
  ring.style.strokeDashoffset = total ? 100 - full : rem > 0 ? full : 0;
  el.classList.toggle('ganz', !!total);
  tmPart(el, total ? unit / total : 0, first, first && sec < unit * 60 + 3);
  const of = el.querySelector('.tof'); of.hidden = !total || rem < 0; of.textContent = total ? 'von ' + (total > 60 && total % 60 ? Math.floor(total / 60) + ':' + pad(total % 60) + ' Std' : dur(total)) : '';
  el.querySelector('.tkick span').textContent = rem > 0 ? 'Einheit läuft' : 'Zeit geschafft';
  el.classList.toggle('over', rem <= 0); if (on) on.hidden = total ? first : rem > 0;
  const small = kl && !first, half = small ? S.timer.m : unit;
  el.querySelector('.tmsg').textContent = calTimerMsg() || (total
    ? rem <= 0 ? 'Die geplante Zeit ist geschafft. Weitermachen oder Einheit beenden?'
      : first || small ? half + ' Minuten geschafft. ' + (small ? 'Du bist drin.' : 'Der Timer läuft weiter, aufhören darfst du jederzeit.')
      : 'Erst nur ' + unit + ' Minuten. Danach darfst du neu entscheiden.'
    : rem > 0 ? 'Nur ' + u + ' Minuten' + (kl && o ? ': ' + o.t.replace(/[.!]+$/, '') + '.' : '. Danach darfst du neu entscheiden.') : u + ' Minuten geschafft. ' + (kl ? 'Du bist drin.' : 'Weitermachen oder Einheit beenden?'));
}

// o.m: kurze Einheit beim Loslegen, o.rw: die Belohnung danach
function startUnit(id, o) {
  const cb = calNowB();
  if (cb) { toast(cb[2].s ? 'Während deines Termins ' + calQ(cb[2]) + ' ist Starten gesperrt. Er geht bis ' + cb[2].e + '.' : 'Heute ist ganztägig ' + calQ(cb[2]) + ' eingetragen. Starten ist heute gesperrt.'); return false; }
  if (!canStart()) { toast('Außerhalb deiner Arbeitsfenster ist Starten gesperrt.'); return false; }
  if (S.timer) { toast('Es läuft schon eine Einheit.'); return false; }
  const d = day(), t = hm(nowMin());
  const unit=taskUnit(S.tasks.find(x=>x.id===id));
  if (unit<S.set.unit && (!o?.m || o.m>unit)) o={...o,m:unit};
  if (!d.first) d.first = t;
  S.timer = Object.assign({id, ts: Date.now(), start: t}, o && o.m ? {m: o.m} : {}, o && o.rw ? {rw: o.rw} : {}); delete S.brk;
  ui.focusOff = false; ui.dk = '';
  save(); render(); if(hoOn())window.scrollTo({top:0,behavior:rm()});
  const nx = calNext(Math.max(5, tmU()));
  if (nx) toast('Achtung: In ' + dur(nx.m) + ' beginnt ' + calQ(nx.e) + '. Beende die Einheit rechtzeitig.');
  return true;
}
