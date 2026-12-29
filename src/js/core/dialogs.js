function eveSoon() { if (S.set.unplanned) return false; const m = mode(); return (m === 'free' || m === 'pause') && rel(shutdown()) - rel(nowMin()) <= 60; }
function extraActive() { const d = day(); return !!(d.extraUntil && nowMin() < d.extraUntil && ['morning', 'pause', 'free'].includes(mode())); }
function canStart() { return (!fixedBlocks() ? barNow()<workLimit() : mode() === 'work' || extraActive()) && !calNow(); }

function dlInfo(dl) {
  if (!dl) return null;
  const t = today(), a = pYmd(t), b = pYmd(dl);
  const diff = Math.round((b - a) / 864e5);
  const monday = x => { const d = new Date(x); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ymd(d); };
  const sameWeek = monday(a) === monday(b);
  let cat, cls = 'cool';
  if (diff < 0) { cat = 'Frist überfällig'; cls = 'hot'; }
  else if (diff === 0) { cat = 'Frist heute'; cls = 'hot'; }
  else if (diff === 1) { cat = 'Frist morgen'; cls = 'hot'; }
  else if (sameWeek) { cat = 'Frist diese Woche'; cls = 'warm'; }
  else if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) cat = 'Frist diesen Monat';
  else cat = 'Frist später';
  let wd = null;
  if (diff >= 0) { wd = 0; const d = new Date(a); for (let i = 0; i <= diff; i++) { const k = d.getDay(); if (k > 0 && k < 6 && !calOff(ymd(d))) wd++; d.setDate(d.getDate() + 1); } }
  const ms = diff >= 0 && !sameWeek ? dLabel(addD(t, (5 - a.getDay() + 7) % 7)) : null;
  return {cat, cls, wd, ms, diff};
}
const rank = x => x.dl ? dlInfo(x.dl).diff : 9999;

function toast(msg, label, fn) {
  const ce = document.getElementById('cel');
  if (ce && !ce.hidden) { celQ = [msg, label, fn]; return; }
  const el = document.getElementById('toast'); delete el.dataset.vz;
  el.innerHTML = '<span></span>' + (label ? '<button type="button">' + esc(label) + '</button>' : '');
  el.querySelector('span').textContent = msg;
  if (label) el.querySelector('button').onclick = () => { fn(); el.hidden = true; };
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, (label ? 7000 : 3500) + Math.max(0, msg.length - 90) * 45);
}
function dlg(html) { if(AC.removing)return; document.getElementById('dlg').classList.remove('vzdlg', 'smdlg', 'hdlg', 'acctdlg'); document.getElementById('dlg').innerHTML = html; document.getElementById('ov').hidden = false; const f = document.querySelector('#dlg input, #dlg button'); if (f) f.focus(); }
function closeDlg() {
  icsDraft=null;
  if(AC.removing)return;
  const ov = document.getElementById('ov'), d = document.getElementById('dlg'), sb = d.classList.contains('smdlg') ? ui.smBack : '', hw = d.classList.contains('hdlg') ? hdlgOff() : null;
  if (sb) smHold();
  ov.hidden = true; d.innerHTML = ''; d.classList.remove('vzdlg', 'smdlg', 'hdlg');
  if (hw) { hdlgFocus(hw.f); if (hw.m) toast(hw.m); }
  if (sb && ui.smDirty) { ui.smDirty = false; render(); }
  if (sb) { ui.smBack = ''; (document.querySelector(sb) || document.getElementById(view === 'handy' ? 'sm-head' : 'qbtn')).focus({preventScroll: true}); }
  const vb = ui.vzBack, wb = ui.whyBack && document.querySelector(ui.whyBack); ui.vzBack = 0; ui.whyBack = ''; if (vb) vzFocus(vb); else if (wb) wb.focus({preventScroll: true});
  if (!ov.classList.contains('pop')) return;
  ov.classList.remove('pop'); ov.style.height = ''; d.removeAttribute('style'); d.classList.remove('noarr'); ui.q = null; ui.tq = ''; ui.wq = null; ui.dq = null; const da = ui.dayA; ui.dayA = 0; if (da && !S.set.dayx) ui.dk = '';
  renderHead();
  const b = (ui.qBack && document.querySelector(ui.qBack)) || document.getElementById('qbtn'); ui.qBack = '';
  if (b && b.offsetParent) b.focus({preventScroll: true});
}

