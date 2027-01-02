function importJson(txt) {
  try {
    const o = JSON.parse(txt);
    if (!o || !Array.isArray(o.tasks) || typeof o.days !== 'object') throw new Error('Format');
    o.set = normSet(o.set); o.sleep = o.sleep || {}; normDays(o); normCoins(o); normRep(o); normNb(o); normTasks(o); normStk(o); normScr(o); normCal(o); normStudy(o); normVz(o); normHm(o); normVo(o); normSt(o); normWm(o); normFw(o); normBrk(o);
    delete o.tut; delete o.tutk; tutNorm(o); S = o; vzNews = []; FW.clear(); ui.in = ''; ui.dk = ''; ui.slk = null; acForget(); save(); view = 'heute'; render(); liveKick(); toast('Daten importiert.');
  } catch (err) { toast('Das sind keine gültigen Daten für PlayDo.'); }
}

function start(hot) {
  S = (hot && Array.isArray(hot.tasks) && !hot.sampled) ? hot : load();
  let removed=false;
  try {removed=sessionStorage.getItem(KEY+'-removed')==='1';sessionStorage.removeItem(KEY+'-removed');} catch(e){}
  if (!S || !Array.isArray(S.tasks)) { S = fresh(); acForget(); if(!removed)tutErst(); save(); } else acSeenLoad();
  tutNorm(S);
  S.set = normSet(S.set); S.sleep = S.sleep || {}; normDays(S); normCoins(S); normRep(S); normNb(S); normTasks(S); normStk(S); normScr(S); normCal(S); normStudy(S); normVz(S); normHm(S); normVo(S); normSt(S); normWm(S); normFw(S); normBrk(S);
  view = VIEWS.includes(S.tab) ? S.tab : 'heute';
  const acct = document.getElementById('acctchip'), navwrap = document.querySelector('.tabs .wrap'); if (acct && navwrap) navwrap.appendChild(acct);
  liveBoot(); apiBoot(); acBoot();
  if(removed) toast('Dein PlayDo-Konto wurde gelöscht.');
  if (view === 'rueck') rvFx = 'all';
  if (stkProcess()) save();
  const cb = payBack(); if (cb) { save(); setTimeout(() => toast(cbSay(cb)), 500); }
  const sb = payBonus(); if (sb) { save(); setTimeout(() => toast('Serienbonus für Tag ' + sb.n + ' deiner Lernserie: +' + talK(sb.b) + ' Taler.'), 500); }
  document.addEventListener('click', fsKlick, true); bind(); render(); AC.first = acKern(S); if (S.tut) { if (S.tut.k === 'start') tutAn(); else setTimeout(tutAn, 600); }
  // Liegt das Handy schon quer, öffnet auch der Weg zum Grundstück gleich das Vollbild
  document.addEventListener('click', () => { if (!fsVor && !ui.fsn && fsLiegt() && fsDarf()) fsSet(true, true); }); (screen.orientation && screen.orientation.addEventListener ? screen.orientation : matchMedia('(orientation: landscape)')).addEventListener('change', fsDreh);
  window.addEventListener('scroll', () => { if (!ui.fs && !fsLiegt()) fsHy = scrollY; }, {passive: true});
  document.addEventListener('fullscreenchange', fsChange); document.addEventListener('webkitfullscreenchange', fsChange);
  document.addEventListener('visibilitychange', () => { tonPlan(); fwKick(); stKick(); });
  let rz = 0; window.addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fsPlace(); gsFit(); }); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { gsFit(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { document.querySelector('.tabs').classList.toggle('scrolled', !es[es.length - 1].isIntersecting); }).observe(document.getElementById('top'));
  setInterval(tick, 1000);
  setInterval(() => {
    const a = document.activeElement;
    const typing = a && ((a.tagName === 'INPUT' && !['checkbox', 'radio', 'range', 'button'].includes(a.type)) || a.tagName === 'TEXTAREA');
    const nextExpired = hoOn() && !S.timer && HO.nextEnd<=barNow();
    if ((stateKey() !== lastKey || nextExpired) && !typing && !ind && !vg && document.getElementById('ov').hidden) render(); else renderHead();
    jtToast();
  }, 30000);
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => S);
  if (inArtifact) { try { window.claude.use('downloads').then(ns => { dlNs = ns; if (view === 'set') fillSet(); }, () => {}); } catch (err) {} }
}
if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(start);
else start(window.claude && window.claude.hot ? window.claude.hot.data : null);
