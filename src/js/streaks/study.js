// Lernserie wie bei Duolingo: Ein Tag zählt ab 20 Minuten Timer-Lernzeit (bei kürzerer Einheit ab einer Einheit).
// Ein Serienschutz (20 Taler, höchstens zwei auf Vorrat) rettet einen Tag ohne Lernen, zählt aber nicht als Lerntag.
const FRZP = 20, FRZMAX = 2, MILES = [3, 7, 14, 30, 50, 100, 200, 365];
const FLAME = '<svg class="flame" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12.6 2.2c.5 2.6-.6 4.4-2 6C9 10 7 11.9 7 15.1 7 18.4 9.3 21 12.5 21s5.5-2.4 5.5-5.8c0-2.6-1.3-4.4-2.6-5.7.1 1.6-.4 2.8-1.4 3.4.6-3.7-.3-7.1-1.4-9.7z" fill="currentColor"/><path class="fi" d="M12.4 13c.8 1.2 2.1 2.2 2.1 3.9 0 1.4-.9 2.4-2.1 2.4s-2.2-1-2.2-2.3c0-1.5.9-2.5 2.2-4z"/></svg>';
const SHIELD = '<svg class="shield" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.6 4.6 5.4v5.8c0 4.5 3.1 8.4 7.4 9.9 4.3-1.5 7.4-5.4 7.4-9.9V5.4z" fill="#bae6fd" stroke="#0369a1" stroke-width="1.6" stroke-linejoin="round"/><path d="m8.7 12 2.3 2.3 4.4-4.6" fill="none" stroke="#0369a1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CHECK = '<svg class="chk" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CLOCK = '<svg class="clk" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let stkFx = false, frzNote = '';
function normStk(o) {
  const st = o.stk && typeof o.stk === 'object' ? o.stk : {};
  o.stk = {frz: Math.max(0, Math.min(FRZMAX, Math.floor(+st.frz || 0))), fd: [...new Set((Array.isArray(st.fd) ? st.fd : []).filter(okD))].sort().slice(-120), chk: okD(st.chk) ? st.chk : '', spent: Math.max(0, Math.floor(+st.spent || 0)), cel: okD(st.cel) ? st.cel : '', fa: normFa(st.fa), cb: normCb(st.cb)};
}
const stkThr = () => Math.max(5, Math.min(20, +S.set.unit || 20));
const lday = k => timerMins(S.days[k]) >= stkThr();
const frozen = k => S.stk.fd.includes(k);
// Lerntage einer Serie, die am Tag k endet; Tage mit Serienschutz überbrücken, zählen aber nicht
function runEnd(k) { let n = 0; for (let i = 0; i < 4000; i++) { if (lday(k)) n++; else if (!frozen(k) && !calOffS(k)) break; k = addD(k, -1); } return n; }
function streak() { const t = today(); return runEnd(lday(t) ? t : addD(t, -1)); }
function bestStreak() {
  const ks = Object.keys(S.days).filter(k => okD(k) && lday(k)).sort();
  let best = 0, cur = 0;
  for (let k = ks[0], t = today(), i = 0; k && k <= t && i < 4000; k = addD(k, 1), i++) { if (lday(k)) { cur++; if (cur > best) best = cur; } else if (!frozen(k) && !calOffS(k)) cur = 0; }
  return best;
}
// einmal pro Tag: verpasste Tage seit dem letzten Öffnen prüfen und, wenn eine Serie lief, Serienschutz einsetzen
function stkProcess() {
  const st = S.stk, y = addD(today(), -1);
  if (!okD(st.chk)) { st.chk = y; return true; }
  if (st.chk >= y) return false;
  let k = addD(st.chk, 1);
  if (k < addD(y, -400)) k = addD(y, -400);
  const used = [];
  for (; k <= y; k = addD(k, 1)) if (!lday(k) && !frozen(k) && !calOffS(k) && st.frz > 0 && runEnd(addD(k, -1)) > 0) { st.frz--; st.fd.push(k); used.push(k); }
  st.fd = st.fd.slice(-120); st.chk = y;
  if (used.length) frzNote = (used.length === 1 ? 'Dein Serienschutz hat am ' + dLabel(used[0]) + ' deine Lernserie gerettet.' : used.length + ' Serienschutz haben deine Lernserie gerettet.') + ' Noch ' + st.frz + ' auf Vorrat.';
  return true;
}
// für Freunde: 1 = gelernt, 2 = Serienschutz, 0 = nichts; Stelle 0 ist heute
function lsStr() { const t = today(); let r = ''; for (let i = 0; i < 100; i++) { const k = addD(t, -i); r += lday(k) ? '1' : frozen(k) || calOffS(k) ? '2' : '0'; } return r.replace(/0+$/, '') || '0'; }
function renderStk() {
  const c = document.getElementById('stkchip'); if (!c || !S.stk) return;
  const n = streak(), on = lday(today()), ci = cbInfo(), neu = !n && ci.re;
  c.classList.toggle('on', on); c.classList.toggle('neu', neu);
  document.getElementById('stkn').textContent = n;
  document.getElementById('stkt').textContent = neu ? 'Neustart' : n === 1 ? 'Tag' : 'Tage';
  const off = !on && calOffS(today());
  c.setAttribute('aria-label', 'Lernserie: ' + (neu ? 'Neustart' : n + (n === 1 ? ' Tag' : ' Tage')) + (on ? ', heute geschafft' : off ? ', heute pausiert' : ', heute noch offen'));
  c.title = on ? 'Heute zählt schon für deine Lernserie' : off ? 'Heute hast du einen ganztägigen Termin. Deine Lernserie pausiert.' : neu ? 'Lern heute, dann startet deine Lernserie neu.' + (ci.pay ? ' Dafür gibt es ' + CBP + ' Taler.' : '') : 'Lern heute noch, dann wächst deine Lernserie';
  const ns = nStk(), sm = document.getElementById('stkm'); sm.hidden = !ns; sm.innerHTML = ns ? NMOON + '<b>' + ns + '</b>' : '';
  if (ns) c.setAttribute('aria-label', c.getAttribute('aria-label') + '. Nachtserie: ' + abende(ns));
  const pb = document.getElementById('celbtn'), pn = celAbend(), pl = pn ? 'Animation der Nachtserie ansehen' : 'Animation der Lernserie ansehen';
  if (pb.title !== pl) { pb.title = pl; pb.setAttribute('aria-label', pl); pb.classList.toggle('nt', pn); pb.innerHTML = (pn ? NMOON : FLAME) + PLAYI; }
  if (stkFx) { stkFx = false; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
}
