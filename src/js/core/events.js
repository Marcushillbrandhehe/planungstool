function bind() {
  visitBind();
  document.addEventListener('change',e=>{
    if(!e.target.matches('.fr-legacy-invite select'))return;
    const s=AC.session,peer=e.target.value;
    if(!confirmedPeer(s,peer))return;
    s.cardPeers??=new Map();
    const card=e.target.closest('[data-nbid]');
    s.cardPeers.set(card.dataset.nbid,peer);
    updateLegacyInvites();
    card.querySelector('.fr-invite button')?.focus();
  });
  g$('mini').addEventListener('click', tagAuf);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.querySelector('nav.tabs').classList.contains('more')) { mehrZu(); g$('mbtn').focus(); } });
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='fr-name'){e.preventDefault();e.target.nextElementSibling.click();}});
  document.addEventListener('click', e => {
    if (!e.target.closest('nav.tabs')) mehrZu();
    document.querySelectorAll('details.menu[open]').forEach(m => { if (!m.contains(e.target) || e.target.closest('[data-act]')) m.open = false; });
    const b = e.target.closest('[data-act],[data-v]'); if (!b) { if (ui.gs && view === 'haus' && e.target.closest('#gsstage')) { ui.fso = false; gsOff(); } return; }
    if (b.dataset.v) { if (b.dataset.v==='heute' && view==='haus' && !b.closest('#dlg')) {backToToday();return;} HO.origin=null; if(b.closest('#dlg')) closeDlg(); if (b.dataset.v === 'rueck' && view !== 'rueck') rvFx = 'all'; ui.gs = ''; ui.in = ''; ui.vo = false; view = b.dataset.v; S.tab = view; save(); render(); const h = view === 'heute' ? 0 : document.getElementById('top').offsetHeight; if (window.scrollY > h) window.scrollTo(0, h); return; }
    const act = b.dataset.act, host = b.closest('[data-id]'), id = b.dataset.id || (host && host.dataset.id);
    const x = id ? S.tasks.find(t => t.id === id) : null, d = day();
    // Aktion im kleinen Fenster unter dem Zeitstrahl: erst schließen, dann ausführen
    const wb = ui.dq && act === 'why' ? ui.qBack : '', inEv = !!b.closest('#ev');
    if ((ui.tq || ui.q || ui.dq) && b.closest('#dlg') && ['why', 'start', 'end', 'done', 'undone', 'pull', 'pp', 'edit', 'del', 'goto', 'caldel', 'calskip', 'calgo', 'sl'].includes(act)) closeDlg();
    if (act==='study-details' && x) {
      const ref=lpTaskRef(x);
      if (ref) { closeDlg(); lpItem(ref.p,ref.u,ref.a); }
      return;
    }
    if (act==='study-time' && x && !S.timer) {
      closeDlg();
      return gridTaskSheet(x);
    }
    if (act==='pt-new') {
      qRead();
      const q=ui.q;
      if (q.rep) return toast('Deaktiviere die Wiederholung, um diese Aufgabe auf mehrere Tage zu verteilen.');
      return portionEditor({start:dkey(),title:q.t,dl:q.dl,minutes:q.dur,then:q.then,when:q.when,bor:q.bor,proj:q.proj});
    }
    if (act==='pt-edit' || (x?.portions && act==='pp')) {
      if (S.timer?.id===id) return toast('Beende zuerst die laufende Einheit.');
      if (x) portionEditor({x});
      return;
    }
    if (act==='done' && x?.portions) return portionFinish(x);
    if(act.startsWith('lp-')){lpAction(b);return;}
    if(act.startsWith('grid-')){gridAction(b);return;}
    if(act==='ms-open'){msOpen(b);return;}
    if(act.startsWith('bar-')){barAction(b);return;}
    if(act.startsWith('xt-')){xtAction(b);return;}
    if(act.startsWith('ics-')){icsAction(b);return;}
    if(act==='visit'){visitOpen(b);return;}
    if(act.startsWith('fr-')){friendAction(b);return;}
    if (act === 'acopen') { if (acSigned()) acProfileModal(); else if (!liveHost()) toast(AC.status || 'Anmeldung ist erst auf der veröffentlichten PlayDo-Seite verfügbar.'); else acModal('login'); }
    else if(act==='acfriends'){closeDlg();goHaus();ui.hv='nb';render();}
    else if (act === 'acprofile') acProfileModal();
    else if (act === 'accloud') acConflictResolve(true);
    else if (act === 'acdevice') acConflictResolve(false);
    else if (act === 'acsaveprofile') acSaveProfile();
    else if (act === 'acdelete') acDeleteModal();
    else if (act === 'acdeleteconfirm') acDeleteConfirm(b.dataset.provider);
    else if (act === 'accreatetoken') acTokenCreate();
    else if (act === 'acrevoketoken') acTokenRevoke(b.dataset.id);
    else if (act === 'accopytoken') acTokenCopy();
    else if (act === 'acapi' && acSigned()) { acProfileModal(); document.getElementById('ac-api').open=true; document.getElementById('ac-token-name').focus(); }
    else if (act === 'acretry' && acSigned()) { const old=AC.session; if(old?.dirty||AC.conflict) toast('Bitte zuerst die Synchronisierung unter Einstellungen prüfen.'); else { acDisconnect(); acHydrate(); acTokenRender(); } }
    else if (act === 'acmode') acModal(b.dataset.mode || 'create');
    else if (act === 'acclose') closeDlg();
    else if (act === 'acemail') acEmail();
    else if (act === 'acgoogle') acGoogle();
    else if (act === 'acreset') acReset();
    else if (act === 'acsignout') acSignOut();
    else if(act==='start'){
      if(!S.timer&&!canStart()){
        dlg('<h2 id="dlg-h">Wann kann ich starten?</h2>'+lockHtml(mode(),d)+'<div class="dacts"><button type="button" class="btn" data-act="close">Schließen</button></div>');
      }else if (x && b.closest('.dg-next') && x.win!=null) {
        startPlannedUnit(x,barStatus(x,dayPlan(today())).next);
      }else startUnit(id);
    }
    else if (['hgo','hbuild','hdetails','hbalance','hcity','hcollection','hfriends'].includes(act)) homePlot(act,b,e);
    else if (act === 'htoday') backToToday();
    else if (act === 'tagauf') tagAuf();
    else if (act === 'mehr') { const o = document.querySelector('nav.tabs').classList.toggle('more'); b.setAttribute('aria-expanded', o); if (o) { const f = document.querySelector('.msub button'); if (e.detail === 0) f.focus(); } }
    else if (act === 'tauf') { ui.tauf = ui.tauf === id ? '' : id; render(); const f = document.querySelector('.task[data-id="' + id + '"] .tti'); if (f) f.focus({preventScroll: true}); }
    else if (act === 'hrit') { ui.hrit = +b.dataset.i; render(); const f = document.querySelector('.hrit input,.hrit .btn'); if (f && !HO.nav.matches) f.focus({preventScroll: true}); }
    else if (act === 'end') endUnit();
    else if (act === 'pp') openPP(id);
    else if (act === 'done' && x) taskDone(x);
    else if (act === 'undone' && x) { lpReopenTask(x); save(); render(); }
    else if (act === 'pull' && x) { if (!portionPull(x)) return; if (!lpShiftTask(x,today())) return toast('Prüfe den Lerntag und die Reihenfolge im Lernplan.'); x.plan = today(); save(); render(); toast('„' + x.title + '“ steht jetzt auf heute.'); }
    else if (act === 'edit') openEdit(id);
    else if (act === 'esave' && x) {
      const g = k => document.getElementById(k).value.trim(), at = g('e-at').slice(0, 5), ab = atHalf(g$('e-at')) || atBad(at, ui.ek), aw = calT(at) ? winFor(at, ui.ek) : null;
      if (ab) { toast(ab); g$('e-at').focus(); return; }
      if (g('e-title')) x.title = g('e-title');
      x.proj = g('e-proj'); if (!x.portions) x.dl = g('e-dl'); x.bor = +document.getElementById('e-bor').value; const pk = planKey(x); planSet(x, g('e-when'), g('e-then'));
      const rk = x.portions?'':g('e-rep'); if (!REPN[rk]) delete x.rep; else if (!x.rep) x.rep = {k: rk, a: x.plan, on: x.plan}; else x.rep.k = rk;
      const du = x.portions?x.dur:+g('e-dur') || 0;
      if (du) x.dur = du; else delete x.dur;
      // Bei reinen Textänderungen bleiben frühere Zuweisungen und geteilte Aufgaben intakt.
      if (fixedBlocks() || at!==atOf(x,ui.ek)) {
        const wi=g$('e-win')?.value || '';
        if (aw) { x.win=aw.i; x.at=atStd(at,aw); }
        else {
          delete x.at;
          if (wi!=='' && +wi!==FLEX_WIN && winAt(+wi,ui.ek)) x.win=+wi;
          else delete x.win;
        }
      }
      const pn = planNew(x, pk); closeDlg(); save(); render(); if (!pn || !wrAsk(x, 'Gespeichert.')) toast('Gespeichert.');
    }
    else if (act === 'del' && x) deleteTask(x);
    else if (act === 'addstep' && x) stAddNow(x);
    else if (act === 'step' && x) stTick(x, b.dataset.sid, b.checked);
    else if (act === 'stdel' && x) stDel(x, b.dataset.sid);
    else if (act === 'stmore' && x) { ui.stAdd = x.id; render(); const f = g$('st-' + x.id); if (f) f.focus({preventScroll: true}); }
    else if (act === 'thenset' && x) {
      const f = g$('th-' + x.id), v = f.value.trim(), h = v ? thVag(v, x.title) : 'Schreib deinen ersten Handgriff auf, zum Beispiel „Folien öffnen“.';
      // ein vager Anfang wird einmal nachgefragt, beim zweiten Mal gilt er
      if (h && (!v || ui.thv !== v)) { ui.thv = v; g$('thh-' + x.id).textContent = h; f.focus(); return; }
      planSet(x, null, v); save(); render();
      if (!wrAsk(x, '')) { const nb = document.querySelector('article.task[data-id="' + x.id + '"] .acts .btn:not(:disabled)'); if (nb) nb.focus({preventScroll: true}); }
    }
    else if (act === 'hwhy') hwhyTog(b);
    else if (act === 'wr') wrOpen(id);
    else if (act === 'wrgo') wrGo(false);
    else if (act === 'wroff') wrGo(true);
    else if (act === 'sl') slOpen(id);
    else if (act === 'slgo' && x) startUnit(id, {m: SLM, rw: x.rw});
    else if (act === 'slpick') slPick(b);
    else if (act === 'slback') { slRead(); ui.sl.s--; slDraw(); }
    else if (act === 'slon') slOn();
    else if (act === 'mi') miOpen(id);
    else if (act === 'miend') miEnd();
    else if (act === 'miback') { const q = ui.mi; clearInterval(miIv); ui.mi = null; if (q) openPP(q.id, q.keep); }
    else if (act === 'brkend') brkEnd();
    else if (act === 'cbhide') { S.stk.cb.x = today(); save(); render(); g$('stkchip').focus({preventScroll: true}); }
    else if (act === 'jthide' && x) { x.jx = today(); save(); render(); g$('qbtn').focus({preventScroll: true}); }
    else if (act === 'fwend') fwEnd(b.dataset.f);
    else if (act === 'fwplay') fwPlay(b.dataset.f);
    else if (act === 'gzset') { view = 'heute'; S.tab = view; ui.dk = ''; save(); render(); window.scrollTo(0, 0); dqOpen('pr', '#dy-pr', '#dy-pr'); }
    else if (act === 'wgo') { const e = g$(b.dataset.w); if (e) { e.scrollIntoView({block: 'start', behavior: rm()}); e.focus({preventScroll: true}); } }
    else if (act === 'extra') { if(b.closest('#dlg'))closeDlg(); if(!prodReached(d)||d.extraUsed||!['morning','pause','free'].includes(mode()))return; d.extraUntil = nowMin() + S.set.extra; d.extraUsed = true; save(); render(); toast('Zusatzzeit freigeschaltet: ' + S.set.extra + ' Min.'); }
    else if (act === 'phone') { ui.hrit = null;
      d.phone = hm(nowMin());
      let msg = 'Handy ist weg.';
      let pay = false;
      if (!d.phonePaid && !d.nt) {
        const late = rel(nowMin()) - rel(shutdown());
        if (late >= -60) { const n = late <= 10 ? 15 : 10; d.nt = n; pay = true; earnN(n, 'Handy weggelegt'); msg = 'Handy ist weg. +' + n + ' Nachttaler für deine Nachtschätze.'; }
        else msg = 'Handy ist weg. Nachttaler gibt es ab ' + hm(shutdown() - 60) + ', eine Stunde vor der Abschaltzeit.';
      }
      const nv = nStk(), nr = nBuch(d); if (nr) { pay = true; msg += ' Dazu ' + talK(nr.b) + ' Nachttaler Nachtbonus für Abend ' + nr.n + '.'; } else if (!d.np && nv && rel(nowMin()) - rel(shutdown()) > 10) msg += ' Für die Nachtserie war es zu spät, sie startet am nächsten rechtzeitigen Abend neu.';
      const rf = ritFertig(d); if (rf) msg += ' Dein Abendritual ist fertig.';
      save(); render(); liveTouch(true); const nf = nr && nFeier(nr, {c: nr.b + (d.nt || 0)}); if (nf && inEv) celRet = g$('ev');
      if (pay && !rf && NSHOP.some(it => avail(it) && it.p <= S.ncoins)) toast(msg, 'Zum Grundstück', () => goHaus('nacht')); else toast(msg, 'Rückgängig', () => { d.phone = null; save(); render(); });
      if (inEv && !nf) g$('ev').focus({preventScroll: true});
    }
    else if (act === 'nstreak') openStreak('#nsh');
    else if (act === 'nagain') celZeig(true);
    else if (act === 'celplay') celZeig(celAbend());
    else if (act === 'celtag') celWechsel(false);
    else if (act === 'celnacht') celWechsel(true);
    else if (act === 'phoneundo') { d.phone = null; save(); render(); }
    else if (act === 'alarm') { ui.hrit = null; d.alarm = b.checked; save(); render(); if (d.alarm && ritFertig(d)) toast('Dein Abendritual ist fertig. Schlaf gut.', 'Rückgängig', () => { d.alarm = false; save(); render(); }); }
    else if (act === 'notetom') { ui.hrit = null;
      const tm1 = addD(today(), 1), tom = calFreeDay(tm1), moved = tom !== tm1, wn = moved ? DAYS[pYmd(tom).getDay()] : 'morgen'; let n = 0;
      for (const i of [1, 2, 3]) { const v = document.getElementById('m' + i).value.trim(); if (v) { S.tasks.push({id: uid(), title: v, proj: S.lastProj || '', dl: '', bor: 3, when: wn + ' ' + firstStart(tom) + ' am Schreibtisch', then: '', why: '', steps: [], pp: 0, ppLog: [], plan: tom, done: false, doneAt: null, created: today()}); n++; } }
      if (!n) { toast('Trag mindestens eine Aufgabe ein.'); return; }
      d.noted = true; save(); render(); toast(n + ' Aufgabe' + (n === 1 ? '' : 'n') + (moved ? ' für ' + dLong(tom) + ' eingeplant. Morgen ist ganztägig ' + calQ(calOffE(tm1)) + '.' : ' für morgen eingeplant.') + (ritFertig(d) ? ' Dein Abendritual ist fertig.' : ''));
    }
    else if (act === 'sleepsave') {
      const box = b.closest('.view') || document, bed = box.querySelector('[data-sl=bed]').value, af = box.querySelector('[data-sl=asl]'), asl = af ? af.value : '', f = box.querySelector('[data-sl=fat]:checked'), en = box.querySelector('[data-sl=en]:checked');
      if (!bed) { toast('Bitte eine Uhrzeit eintragen.'); return; }
      if (asl && slLat(bed, asl) == null) { toast('Eingeschlafen bist du erst nach dem Zubettgehen. Prüf bitte die Uhrzeit.'); if (af) af.focus(); return; }
      S.sleep[today()] = {bed, asl: asl || null, fat: f ? +f.value : null, en: en ? en.value : null}; save(); render(); toast('Schlafprotokoll gespeichert.');
    }
    else if (act === 'ppnow') { closeDlg(); if (canStart()) startUnit(id); else toast(startWhy()); }
    else if (act === 'ppok' && x) {
      const r = document.querySelector('#dlg input[name=rs]:checked'), date = document.getElementById('pp-date').value;
      if (!lpShiftTask(x,date)) return toast('Wähle einen freien Lerntag vor der Klausur und lasse zwischen zwei Versuchen eine Nacht.');
      const pk = planKey(x); x.plan = date; delete x.sl; planSet(x, document.getElementById('pp-when').value, document.getElementById('pp-then').value);
      x.pp = (x.pp || 0) + 1; (x.ppLog = x.ppLog || []).push({d: today(), r: r ? r.value : 'grund'});
      planNew(x, pk); const pm = 'Verschoben auf ' + dLabel(date) + ' Der neue Plan steht.';
      closeDlg(); save(); render(); if (!wrAsk(x, pm)) toast(pm);
    }
    else if (act === 'sleeplater') { ui.sleepLater = today(); render(); }
    else if (act === 'focus') { ui.focusOff = !ui.focusOff; render(); }
    else if (act === 'why') { openWhy(b.dataset.w); ui.whyBack = wb; }
    else if (act === 'buy') buy(b.dataset.it);
    else if (act === 'paint') paint(b.dataset.part, b.dataset.c);
    else if (act === 'fill') fillHole(b.dataset.z);
    else if (act === 'smshot') { const f = document.getElementById('sm-shot'); if (f && !ui.smBusy) f.click(); }
    else if (act === 'smgo') smOpen(b.dataset.k, b.id ? '#' + b.id : '.wk7 [data-k="' + b.dataset.k + '"]');
    else if (act === 'smneu') smNeu(b.dataset.k);
    else if (act === 'smtxt') smTxtTgl();
    else if (act === 'smzero') rqZero(b.dataset.k, b.dataset.q);
    else if (act === 'smhand') smHandTgl();
    else if (act === 'smedit') smEdit();
    else if (act === 'evgo') smOpen('', '#ev-go', true);
    else if (act === 'hill') hillOff(b.dataset.z);
    else if (act === 'smread') smRead();
    else if (act === 'smuse') { if (ui.smImp) { ui.smImp.ok = true; smResRender(true); smPut(); } }
    else if (act === 'smdrop') smDrop();
    else if (act === 'smless') { smPlan(smLess()); g$('sm-head').focus({preventScroll: true}); }
    else if (act === 'smstay') smStay();
    else if (act === 'whopen') whOpen();
    else if (act === 'whset') whPick(b);
    else if (act === 'whdel') whSet(null, 'Der Wenn-dann-Plan ist gelöscht.');
    else if (act === 'calday') calPick(b.dataset.k, b.classList.contains('cmd') ? 'grid' : 'list');
    else if (act === 'calmon') {
      const n = +b.dataset.n || 0, m = addMon(okDay(ui.calM) ? ui.calM : monFirst(today()), n), t = today();
      ui.calM = monFirst(m); ui.calD = t.slice(0, 7) === m.slice(0, 7) ? t : ui.calM; calRefresh(false);
      const nb = document.querySelector('#cal-mon [data-act=calmon][data-n="' + n + '"]'); if (nb) nb.focus();
    }
    else if (act === 'caltoday') { const t = today(); ui.calM = monFirst(t); ui.calD = t; calRefresh(true); }
    else if (act === 'calnew') { ui.calEd = ''; ui.calFresh = true; if (okDay(b.dataset.k)) ui.calD = b.dataset.k; render(); calFormFocus(); }
    else if (act === 'caledit') calOpen(b.dataset.c);
    else if (act === 'calopen') calOpen(b.dataset.c, b.dataset.k);
    else if (act === 'calcancel') calEditClose();
    else if (act === 'caldel') calDel(b.dataset.c);
    else if (act === 'calskip') calSkip(b.dataset.c, b.dataset.k);
    else if (act === 'whyall') {
      const w = b.dataset.w; closeDlg(); view = 'wissen'; S.tab = view; save(); render();
      const el = document.getElementById(w); if (el) { el.scrollIntoView({block: 'center'}); el.classList.add('hl'); setTimeout(() => el.classList.remove('hl'), 2200); }
    }
    else if (act === 'hvtab') { ui.vo = false; ui.gs = ''; ui.arr = false; ui.in = ''; if (b.dataset.t === 'st' && ui.hv !== 'st') { stGo(); return; } ui.hv = ['nb', 'vz', 'st'].includes(b.dataset.t) ? b.dataset.t : 'mine'; render(); const h = document.getElementById('top').offsetHeight; if (window.scrollY > h) window.scrollTo(0, h); const hb = document.querySelector('.hvswitch [aria-pressed=true]'); if (hb) hb.focus({preventScroll: true}); }
    else if (act === 'vzopen') vzOpen(+b.dataset.r, false, b.dataset.i == null ? null : +b.dataset.i);
    else if (act === 'vpgo') vpStart(+b.dataset.r || 0, b.dataset.i == null ? null : +b.dataset.i);
    else if (act === 'arr') vpStart(0);
    else if (act === 'fsauf' || act === 'fszu') fsShop(act === 'fsauf');
    else if (act === 'gsfs') fsSet(!ui.fs);
    else if (act === 'wurf') wuSchalt();
    else if (act === 'klang') kgKlick();
    else if (act === 'kgaus') kgAusM();
    else if (act === 'vpdone') vpDone();
    else if (act === 'vpput') vpPut(+b.dataset.r);
    else if (act === 'vptake') { if (ui.vp === -2) inKeepGift(vzShown(), -2); else vpTake(ui.vp); }
    else if (act === 'vpclear') vpClear();
    else if (act === 'vpsel') { const i = b.dataset.i == null ? -2 : +b.dataset.i; ui.vp = ui.vp === i ? -1 : i; render(); const vb = document.querySelector(i < 0 ? '.arr .gsvz' : '.arr .gsvp[data-i="' + i + '"]'); if (vb) vb.focus({preventScroll: true}); }
    else if (act === 'vpat') { const G = vpU(), o = vpNow(ui.vp), so = ui.vp === -2 && vzShown(); if (G && o) vpSet(ui.vp, S.vz.p[ui.vp][0], G.x(e.clientX), G.y(e.clientY), [o.x, o.y]); else if (G && so) vpSet(-1, so, G.x(e.clientX), G.y(e.clientY), [GVZ.x, GVZ.y]); }
    else if (act === 'vzshow') vzShow(+b.dataset.r);
    else if (act === 'vzset') { ui.vzm = +b.dataset.m; render(); const vb = document.querySelector('.vzsets [aria-pressed=true]'); if (vb) vb.focus({preventScroll: true}); }
    else if (act === 'vzgo') goVz(b.dataset.nt === '1');
    else if (act === 'vznt') { ui.vznt = b.dataset.nt === '1'; ui.vzm = null; render(); const vb = document.querySelector('.vzart [aria-pressed=true]'); if (vb) vb.focus({preventScroll: true}); }
    else if (act === 'nightview') { gsUm(); render(); const nv = document.querySelector('[data-act="nightview"]'); if (nv) nv.focus({preventScroll: true}); }
    else if (act === 'gssel') gsPick(b.dataset.it, b.matches('.gspin,.gsboar') ? 'pin' : b.closest('#gsbuy') ? 'box' : e.detail === 0 ? 'key' : 'tile');
    else if (act === 'gsoff') gsOff();
    else if (act.startsWith('vo') && voAct(act, b)) return;
    else if (act === 'ingo') inGo();
    else if (act === 'inout') inOut();
    else if (act === 'inroom') { if (b.dataset.r !== ui.in) inGo(b.dataset.r); }
    else if (act.startsWith('c-')) stAct(act, b, e);
    else if (act === 'inlock') { const r = INR[b.dataset.r]; toast(needTxt(r.need) + '.', 'Ansehen', () => inNeed(r.need)); }
    else if (act === 'inbg') { const i = inAt(e.clientX, e.clientY, inTch(e)), k = i < 0 && !(ui.ip >= 0) && !ui.ig ? inDoorAt(e.clientX, e.clientY) : -1; if (i >= 0) inPick(i); else if (k >= 0) inDoorGo(k); else if (inPlanZu(e.clientX, e.clientY)) inGo(inPlanZu(e.clientX, e.clientY).id); else { ui.fso = false; inOff(); } }
    else if (act === 'inpick') { const i = +b.dataset.i, j = e.detail ? inAt(e.clientX, e.clientY, inTch(e)) : i; inPick(j < 0 ? i : j); }
    else if (act === 'inoff') inOff();
    else if (act === 'intab') { inClear(); if (b.dataset.t !== ui.it) ui.ntDay = false; ui.it = b.dataset.t; render(); inFoc('.intabs [data-t="' + ui.it + '"]'); }
    else if (act === 'intile') inTile(b.dataset.it);
    else if (act === 'inpreview') inFoc('#gsbuy .btn:not(:disabled)');
    else if (act === 'inplace') inPlace();
    else if (act === 'inbuy') inBuy(b.dataset.it);
    else if (act === 'inmore') { inShow(b.dataset.it, true); render(); if (!inFoc('#gsbuy .gsgo:not(:disabled)')) inFoc('#gsbuy'); }
    else if (act === 'infetch') inFetch(b.dataset.it);
    else if (act === 'inneed') inNeed(b.dataset.it);
    else if (act === 'inpaint') inPaint(b.dataset.p, b.dataset.c);
    else if (act === 'inbuyp') inPaint(b.dataset.p, b.dataset.c, true);
    else if (act === 'indesign') inDesignDialog();
    else if (act === 'inform') inFormDialog();
    else if (act === 'inchooseform') inFormChoose(+b.dataset.form);
    else if (act === 'inchoose') inDesignChoose(+b.dataset.design);
    else if (act === 'inbuystyle') inDesignBuy(+b.dataset.design);
    else if (act === 'incol') inTool(q => { q[3] = +b.dataset.c; }, '.indot[data-c="' + b.dataset.c + '"]');
    else if (act === 'inrot') { inRot(ui.ip); inFoc('[data-act=inrot]'); }
    else if (act === 'ingr') grZeig(b.dataset.d);
    else if (act === 'ingrb') grKauf(b.dataset.d);
    else if (act === 'inzoom') inZoom();
    else if (act === 'inplan') inPlan();
    else if (act === 'inlit') inTool(q => { q[5] = q[5] ? 0 : 1; }, '[data-act=inlit]');
    else if (act === 'inlook') { const q = inPl(ui.in)[ui.ip]; if (q) vzOpen(+q[0].slice(1)); }
    else if (act === 'inaway') inAway(ui.ip);
    else if (act === 'inbulb') { if (S.hm.u[ui.in]) delete S.hm.u[ui.in]; else S.hm.u[ui.in] = 1; save(); render(); inFoc('.inbu'); }
    else if (act === 'vzkeep') inKeepGift(+b.dataset.r, b.dataset.i == null ? null : +b.dataset.i);
    else if (act === 'vzbag') inShowGifts();
    else if (act === 'vzroom' && inOk()) { closeDlg(); ui.it = 'vz'; inGo(); }
    else if (act === 'invz') inVz(+b.dataset.r, b.dataset.i == null ? null : +b.dataset.i);
    else if (act === 'hspart') hsGeh(b.dataset.p);
    else if (act === 'gstab') { ui.gs = ''; gsSetTab(b.dataset.t); render(); const tb = document.querySelector('.gstabs [data-t="' + ui.gt + '"]'); if (tb) tb.focus({preventScroll: true}); }
    else if (act === 'gssea') { ui.sea = b.dataset.s === seasonOf(today()) ? '' : b.dataset.s; render(); const sb = document.querySelector('.gssea [data-s="' + b.dataset.s + '"]'); if (sb) sb.focus({preventScroll: true}); }
    else if (act === 'tonight') { ui.gs = ''; gsSetTab('nacht'); render(); const el = document.getElementById('gscard'), h3 = document.getElementById('gstabh'); if (el) el.scrollIntoView({behavior: rm(), block: 'start'}); if (h3) h3.focus({preventScroll: true}); }
    else if (act === 'nbmake') {
      const nm = document.getElementById('nb-name'); if (nm) S.nbName = nm.value.trim().slice(0, 30);
      if (!S.nbName) { toast('Trag zuerst deinen Namen ein, damit deine Freunde wissen, wessen Grundstück das ist.'); if (nm) nm.focus(); return; }
      ui.nbCode = nbCode(); save(); render();
      const ta = document.getElementById('nb-out'); if (ta) { ta.focus(); ta.select(); }
      try { navigator.clipboard.writeText(ui.nbCode).then(() => toast('Code kopiert. Schick ihn an deine Freunde.' + (LV.on && live.uid ? ' Er enthält auch deine Live-ID.' : '')), () => toast('Kopieren nicht erlaubt. Der Code steht markiert im Textfeld.')); } catch (err) { toast('Der Code steht markiert im Textfeld.'); }
    }
    else if (act === 'nbadd') {
      const f = document.getElementById('nb-in'), raw = f ? f.value.trim() : '', nb = parseNb(raw);
      if (!nb && LIVEID.test(raw)) { liveAddId(raw, f); return; }
      if (!nb) { toast(liveHost() ? 'Das ist weder ein Grundstück-Code noch eine Live-ID.' : 'Das ist kein gültiger Grundstück-Code.'); if (f) f.focus(); return; }
      if (nb.id === S.nbId) { toast('Das ist dein eigener Code.'); return; }
      const i = S.nbs.findIndex(n => n.id === nb.id);
      if (i >= 0 && S.nbs[i].at > nb.at) {
        if (nb.lid && S.nbs[i].lid !== nb.lid) { S.nbs[i].lid = nb.lid; ui.nbIn = ''; save(); render(); liveKick(); toast('Das Grundstück von ' + S.nbs[i].n + ' ist jetzt mit der Live-ID verbunden.'); return; }
        toast('Du hast schon einen neueren Stand von ' + S.nbs[i].n + '.'); return;
      }
      if (i < 0 && S.nbs.length >= 30) { toast('Du kannst bis zu 30 Grundstücke per Code oder Live-ID hinzufügen.'); return; }
      if (i >= 0 && !nb.lid && S.nbs[i].lid) nb.lid = S.nbs[i].lid;
      if (i >= 0) S.nbs[i] = nb; else S.nbs.push(nb);
      ui.nbIn = ''; save(); render(); liveKick(); toast('Grundstück von ' + nb.n + (i >= 0 ? ' aktualisiert.' : ' hinzugefügt.') + (nb.lid && liveHost() ? ' Ab jetzt siehst du es live.' : ''));
    }
    else if (act === 'nbdel') {
      const i = S.nbs.findIndex(n => n.id === b.dataset.nb); if (i < 0) return;
      const gone = S.nbs.splice(i, 1)[0]; save(); render(); liveFollow();
      toast('Grundstück von ' + gone.n + ' entfernt.', 'Rückgängig', () => { if (!S.nbs.some(n => n.id === gone.id)) { S.nbs.splice(Math.min(i, S.nbs.length), 0, gone); save(); render(); liveFollow(); } });
    }
    else if (act === 'lvcopy') {
      const inp = document.getElementById('lv-id'); if (inp) { inp.focus(); inp.select(); }
      try { navigator.clipboard.writeText(live.uid).then(() => toast('Live-ID kopiert. Schick sie deinen Freunden.'), () => toast('Kopieren nicht erlaubt. Die Live-ID steht markiert im Feld.')); } catch (err) { toast('Die Live-ID steht markiert im Feld.'); }
    }
    else if (act === 'apicopy' || act === 'apineu') apiAct(act);
    else if (act === 'lvretry') location.reload();
    else if (act === 'lzg') { const nv = b.dataset.g === 'woche' ? 'woche' : 'tag', old = nv !== ui.lz ? [...document.querySelectorAll('.lzbox .vbar')].map(e => e.style.height) : []; ui.lz = nv; render(); lzGlide(old); const nb = document.querySelector('[data-act=lzg][aria-pressed=true]'); if (nb) nb.focus(); }
    else if (act === 'rvtab') { const nv = ['aufg', 'buch'].includes(b.dataset.t) ? b.dataset.t : 'woche'; if (nv !== ui.rv) rvFx = 'all'; ui.rv = nv; render(); const h = document.getElementById('top').offsetHeight; if (window.scrollY > h) window.scrollTo(0, h); }
    else if (act === 'streak') openStreak();
    else if (act === 'celok') closeCel(false, true);
    else if (act === 'celgift') {
      const {r, neu, alle} = b.dataset;
      closeCel();
      if (alle === '1') goVz(vzNt(+r)); else vzOpen(+r, neu === '1');
    }
    else if (act === 'celstk') closeCel(true);
    else if (act === 'celre') celZeig(false);
    else if (act === 'frzbuy') buyFreeze();
    else if (act === 'fago') faGo(b.dataset.nb || '', b);
    else if (act === 'fahide') faHide();
    else if (act === 'tonb') { closeDlg(); view = 'haus'; ui.hv = 'nb'; S.tab = view; save(); render(); window.scrollTo(0, 0); }
    else if (act === 'goto') gotoTask(b.dataset.id);
    else if (act === 'tgo') { ui.qBack = '#qbtn'; taskOpen(id); }
    else if (act === 'dkgo') { const n = +b.dataset.n; setDay(n ? addD(dkey(), n) : today()); if (!b.isConnected) { gridShow(); return; } const f = b.disabled ? g$(b.id === 'dk-next' || (b.id === 'dk-lab' && g$('dk-next').disabled) ? 'dk-prev' : 'dk-next') : null; if (f) f.focus(); }
    else if (act === 'dynext') { setDay(addD(today(),1)); gridShow(); }
    else if (act === 'stopen') dqOpen('st','#dy-st','#dy-st');
    else if (act === 'propen') dqOpen('pr', '#dy-pr', '#dy-pr');
    else if (act === 'djgo') { const n = +b.dataset.n; ui.dj = n ? addD(djDay(), n) : ''; render(); const f = g$(b.id); if (f) (f.disabled ? g$(b.id === 'dj-prev' ? 'dj-next' : 'dj-prev') : f).focus({preventScroll: true}); }
    else if (act === 'prstep') prStep(+b.dataset.n);
    else if (act === 'dktom') { setDay(calFreeDay(addD(today(),1))); gridShow(); }
    else if (act === 'qnew') { if (dkey()<today()) setDay(today()); ui.qBack = b.id === 'addt' ? '#addt' : '#qbtn'; quickOpen(); }
    else if (act === 'calq') { ui.qBack = '#qbtn'; calQuick(b.dataset.c); }
    else if (act === 'wopen') { ui.qBack = '#qbtn'; winOpen(+b.dataset.w); }
    else if(act==='wskip'&&ui.wq) {const {i,k}=ui.wq;closeDlg();changeDayWindow(i,k);}
    else if(act==='wrestore') changeDayWindow(+b.dataset.w,b.dataset.k,true);
    else if (act === 'wback') { const q = ui.wq; if (!q) return; closeDlg(); winMove(q.i, q.k, rel(tMin(S.set.wins[q.i].s))); const f = document.querySelector('#day-grid .dg-times'); if (f) f.focus({preventScroll: true}); }
    else if (act === 'wall') { const q = ui.wq; if (q) winAll(q.i, q.k); }
    else if (act === 'qkind') { if (!ui.q || ui.q.k === b.dataset.k) return; qRead(); ui.q.k = b.dataset.k; popOpen(quickHtml()); g$('q-t').focus({preventScroll: true}); }
    else if (act==='qstudy' && ui.q) {
      if (S.timer) return toast('Beende zuerst die laufende Einheit.');
      qRead();
      const quick=ui.q;
      closeDlg();
      gridTaskSheet(null,null,null,{quick});
    }
    else if (act === 'qmore') quickMore();
    else if (act === 'qtom') quickTom();
    else if (act === 'calgo') { const ev = S.cal.find(k => k.id === b.dataset.c), k = dkey(); if (!ev) return; ui.calEd = ev.id; ui.calFresh = true; ui.calD = calOn(k).includes(ev) ? k : addD(k, 1); ui.calM = monFirst(ui.calD); view = 'kal'; S.tab = view; save(); render(); calFormFocus(); }
    else if (act === 'close') closeDlg();
    else if (act === 'rvall') { rvAll = !rvAll; render(); }
    else if (act === 'addwin') {
      if (S.set.unplanned) return timeGuide();
      if (S.set.wins.length >= MAXWIN) return;
      const wk = tMin(S.set.wake), sd = rel(shutdown()), le = rel(tMin(lastWin().e));
      let a = le + 60, z = a + 60;
      if (z > sd) { a = le + 15; z = Math.min(a + 60, sd); }
      const fits = z - a >= 30;
      if (!fits) { a = le + 60; z = a + 60; }
      const w = {s: hm(a + wk), e: hm(z + wk)};
      planFollow(() => S.set.wins.push(w)); save(); render();
      const inp = document.querySelector('#s-wins input[data-w="' + (S.set.wins.length - 1) + '"][data-k="s"]'); if (inp) inp.focus();
      toast('Arbeitsfenster ' + S.set.wins.length + ' hinzugefügt: ' + w.s + ' bis ' + w.e + '. ' + (fits ? 'Passe die Zeiten bei Bedarf an.' : 'Es liegt nach deiner Abschaltzeit, passe die Zeiten an.'));
    }
    else if (act === 'delwin') {
      const i = +b.dataset.w; if (S.set.wins.length <= 1 || !S.set.wins[i]) return;
      if(wmLock(i,today())) {toast('Beende zuerst die laufende Einheit.');return;}
      if(ui.wq) closeDlg();
      const savedSkips=JSON.stringify(S.winSkip||{});
      const moved = [], bakW = JSON.stringify(S.wm), gone = planFollow(() => { const g = S.set.wins.splice(i, 1)[0]; wmDrop(i); for(const [k,l] of Object.entries(S.winSkip||{})) S.winSkip[k]=l.filter(j=>j!==i).map(j=>j>i?j-1:j); return g; });
      S.tasks.forEach(x => { if (x.win == null || x.win === FLEX_WIN) return; if (x.win === i) { moved.push([x,x.win,x.at]); delete x.win; delete x.at; } else if (x.win > i) { moved.push([x, x.win]); x.win--; } });
      save(); render();
      const nt = moved.filter(m => m[1] === i).length;
      toast('Arbeitsfenster ' + (i + 1) + ' entfernt.' + (nt ? ' ' + nt + (nt === 1 ? ' Aufgabe hat' : ' Aufgaben haben') + ' jetzt kein festes Fenster.' : ''), 'Rückgängig', () => { if (S.set.wins.length < MAXWIN) { planFollow(() => { S.set.wins.splice(i, 0, gone); S.winSkip=JSON.parse(savedSkips); S.wm = JSON.parse(bakW); normWm(S); }); moved.forEach(m => { if (S.tasks.includes(m[0])) {m[0].win=m[1];if(m[2])m[0].at=m[2];} }); save(); render(); } });
    }
    else if (act === 'atclr') { const f = g$(b.dataset.f); f.value = ''; f.dispatchEvent(new Event('change', {bubbles: true})); atTgl(f); f.focus({preventScroll: true}); }
    else if (act === 'times') timeGuide();
    else if (act === 'tutneu') tutAn(true);
    else if (act === 'preset') { S.set.demo = b.dataset.t; save(); render(); toast('Demo-Uhr: ' + b.dataset.t); }
    else if (act === 'demo') { const v = document.getElementById('s-demo').value; if (v) { S.set.demo = v; save(); render(); toast('Demo-Uhr: ' + v); } }
    else if (act === 'demooff') { S.set.demo = null; save(); render(); toast('Echte Uhrzeit aktiv.'); }
    else if (act === 'reset') dlg('<h2 id="dlg-h">Alles löschen?</h2><p>Aufgaben, Termine, Protokolle, Einstellungen, Taler, Nachttaler, Möbel und dein Grundstück in diesem Browser werden entfernt. Sichere sie vorher mit „Daten kopieren“, wenn du sie behalten willst.' + (LV.on ? ' Live teilen wird ausgeschaltet und dein Grundstück bei Firebase gelöscht.' : '') + (LA.on ? ' Die API wird ausgeschaltet.' : '') + '</p><div class="dacts"><button type="button" class="btn pri" data-act="resetok">Ja, alles löschen</button><button type="button" class="btn ghost" data-act="close">Abbrechen</button></div>');
    else if (act === 'resetok') { ui.vo = false; S = fresh(); tutErst(); setTimeout(() => { if (S.tut) tutAn(); }, 900); vzNews = []; FW.clear(); ui.in = ''; stClear(); ui.slk = null; ui.dk = ''; calV++; ui.calEd = ''; ui.calFresh = true; if (LV.on) liveStop(true); if (LA.on) apiStop(true); acForget(); save(); liveFollow(); closeDlg(); view = 'heute'; render(); toast('Alles gelöscht. PlayDo ist jetzt wieder leer.'); }
    else if (act === 'copy') {
      const json = JSON.stringify(S); document.getElementById('s-io').value = json;
      try { navigator.clipboard.writeText(json).then(() => toast('Daten in die Zwischenablage kopiert.'), () => toast('Kopieren nicht erlaubt. Die Daten stehen im Textfeld.')); } catch (err) { toast('Die Daten stehen im Textfeld zum Kopieren.'); }
    }
    else if (act === 'savefile' || act === 'acguestfile') {
      const guest=act==='acguestfile';
      const json=guest?acGuestBackup():JSON.stringify(S,null,1);
      if(!json) {toast('In diesem Browser ist kein Gaststand verfügbar.');return;}
      const fn=(guest?'playdo-gast-':'playdo-')+today()+'.json';
      const failed=guest?'Gaststand konnte nicht heruntergeladen werden. Versuche es in diesem Browser erneut.':'Speichern nicht möglich. Nutze „Daten kopieren“.';
      if (dlNs) dlNs.save({filename: fn, data: json}).then(() => toast('Datei gespeichert.'), err => toast(err && err.code === 'declined' ? 'Speichern abgebrochen.' : 'Speichern ist hier nicht möglich. Nutze „Daten kopieren“.'));
      else if (inArtifact) toast('Speichern ist hier nicht möglich. Nutze „Daten kopieren“.');
      else {
        const a=document.createElement('a');
        try {
          a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
          a.download=fn;
          document.body.appendChild(a); a.click(); toast('Datei wird gespeichert.');
        } catch {toast(failed);}
        finally {
          a.remove();
          if(a.href) setTimeout(()=>URL.revokeObjectURL(a.href),30000);
        }
      }
    }
    else if (act === 'import') importJson(document.getElementById('s-io').value);
  });
  document.addEventListener('input', e => {
    if(e.target.closest('#xt-modal')){xtPreview();return;}
    if (e.target.id === 'kg-m' || e.target.id === 'kg-g') { kgRegler(e.target); return; }
    const t = e.target; if (t.type === 'range') rgSet(t);
    if (t.dataset.f === 'why') { const x = S.tasks.find(k => k.id === t.closest('[data-id]').dataset.id); if (x) { x.why = t.value; save(); } }
    else if (t.id === 'nb-in') ui.nbIn = t.value;
    else if (t.id === 'nb-name') { S.nbName = t.value.slice(0, 30); save(); accountPaint(); if (ui.nbCode) { ui.nbCode = ''; const w = document.getElementById('nb-outw'); if (w) w.remove(); } }
    else if (t.id === 'e-bor') document.getElementById('e-bo').textContent = t.value;
    if (/^[qe]-(win|at)$/.test(t.id)) atSync(t);
    if (t.closest('#qf')) { qSync(); return; }
    if (t.closest('#wf')) { winSync(); return; }
    if (t.closest('#stf,#prf')) { dqSync(); return; }
    if (t.closest('#whf')) { whSync(); return; }
    if (t.id === 'sl-v') { slSync(); g$('sl-hint').textContent = ''; return; }
    if (/^th-/.test(t.id)) { const h = g$('thh-' + t.id.slice(3)); if (h) h.textContent = ''; return; }
    if (t.id === 'sm-min' || t.id === 'sm-tot') { g$('sm-err').textContent = ''; return; }
    if (t.closest('#dlg')) ppValidate();
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'in-room') { inMove(ui.ip, t.value); return; }
    if (t.id === 'c-all' || t.id === 'c-r' || t.id === 'c-d' || t.id === 'c-u') { calFormSync(); return; }
    if (/^[qe]-(win|at)$/.test(t.id)) atSync(t);
    if (t.id === 'q-then' && ui.q) ui.q.vg = t.value;
    if (t.closest('#qf')) { qSync(); return; }
    if (t.closest('#wf')) { winSync(); return; }
    if (t.closest('#stf,#prf')) { dqSync(); return; }
    if (t.id === 't-win' || t.id === 't-dur' || t.id === 't-at') { taskField(t); return; }
    if (t.id === 'sm-day') { smDayPick(t.value); return; }
    if (t.id === 'sm-shot') { const f = [...(t.files || [])]; t.value = ''; smShot(f); return; }
    if (t.dataset && t.dataset.smapp != null) { smToggle(+t.dataset.smapp, t.checked); return; }
    if (t.id === 'sm-plan') { smPlan(+t.value); g$('sm-plan').focus(); return; }
    if (t.id === 'h-pause' || t.id === 'h-wdh') { const hk = t.id.slice(2); if (t.checked) delete S.set[hk]; else S.set[hk] = false; if (!t.checked && hk === 'pause') delete S.brk; save(); return; }
    if (t.id === 'h-gong') { if (t.checked) { S.set.gong = true; tonInit(); if (auC) gongTon(auC, auC.currentTime + 0.08); } else delete S.set.gong; save(); return; }
    if (t.id === 'nb-goal') { if (t.checked) delete S.nbGoal; else S.nbGoal = false; nbOff(); }
    if (t.id === 'nb-titles') { S.nbTitles = t.checked; nbOff(); }
    if (t.id === 'api-on') { if (t.checked) apiStart(); else apiStop(); return; }
    if (t.id === 'lv-on') { if (t.checked) liveStart(); else liveStop(); }
    if (t.id === 'rv-proj') { S.rvProj = t.value; rvAll = false; rvFx = 'all'; save(); render(); const el = document.getElementById('rv-proj'); if (el) el.focus(); }
    if (t.name === 'rs') { ppAns(t.value); ppValidate(); }
    if (t.dataset.w != null && t.dataset.k && t.closest('#s-wins')) { const w = S.set.wins[+t.dataset.w]; if (w && t.value) { planFollow(() => { w[t.dataset.k] = t.value.slice(0, 5); wmVoid(+t.dataset.w); }); save(); render(); } }
    if (t.id && t.id.indexOf('s-') === 0 && SETS.includes(t.id.slice(2))) {
      const k = t.id.slice(2); if (!t.value) return;
      if (k === 'offAt' && (rel(tMin(t.value)) >= rel(tMin(S.set.bed)) || rel(tMin(t.value)) === 0 || winStd().some(w=>rel(tMin(w.e))>rel(tMin(t.value))))) {
        t.value = hm(shutdown()); toast('Die Abschaltzeit muss nach den Arbeitsfenstern und vor dem Schlafengehen liegen.'); return;
      }
      S.set[k] = ['unit', 'buffer', 'extra'].includes(k) ? Math.max(0, +t.value || DEF[k]) : t.value;
      save(); render();
    }
    if(t.id==='ics-file'&&t.files?.[0]){icsPreview(t.files[0]);t.value='';}
    if(t.id==='ics-from'||t.id==='ics-to')icsPreview();
    if (t.id === 's-file' && t.files && t.files[0]) { const fr = new FileReader(); fr.onload = () => importJson(String(fr.result)); fr.readAsText(t.files[0]); t.value = ''; }
  });
  document.addEventListener('focusin', e => { if (e.target.id === 'nb-out' || e.target.id === 'lv-id') e.target.select(); });
  // Diagramme im Rückblick: Wert unter dem Zeiger, nach dem Antippen oder per Pfeiltaste
  document.addEventListener('pointerover', e => { const c = e.target instanceof Element && e.target.closest('.chplot .chi'); if (c) chShow(c.closest('.chplot'), +c.dataset.i); });
  document.addEventListener('pointerout', e => { if (e.pointerType === 'touch') return; const p = e.target instanceof Element && e.target.closest('.chplot'); if (p && !p.contains(e.relatedTarget) && !(document.activeElement === p && p.matches(':focus-visible'))) chHide(p); });
  document.addEventListener('pointerdown', e => { document.querySelectorAll('.chplot[data-act]').forEach(p => { if (!p.contains(e.target)) chHide(p); }); });
  document.addEventListener('focusin', e => { const p = e.target; if (p instanceof Element && p.classList.contains('chplot') && p.dataset.act == null) { const n = (TIPS[p.dataset.ch] || []).length; if (n) chShow(p, p.dataset.start != null ? Math.min(n - 1, +p.dataset.start) : n - 1); } });
  document.addEventListener('keyup', e => { const t = e.target; if (!/^[qte]-at$/.test(t.id)) return; if (t.id === 't-at' && !t.value && /^(Backspace|Delete)$/.test(e.key)) taskField(t); else atTgl(t); });
  document.addEventListener('focusout', e => { const p = e.target; if (p instanceof Element && p.classList.contains('chplot')) chHide(p); });
  document.addEventListener('keydown', e => {
    const p = e.target;
    if (!(p instanceof Element) || !p.classList.contains('chplot')) return;
    const n = (TIPS[p.dataset.ch] || []).length, k = e.key, cols = +p.dataset.cols || 0;
    if (!n) return;
    let i = p.dataset.act != null ? +p.dataset.act : p.dataset.start != null ? +p.dataset.start : n - 1;
    if (k === 'ArrowLeft') i = Math.max(0, i - 1); else if (k === 'ArrowRight') i = Math.min(n - 1, i + 1);
    else if (k === 'ArrowUp' && cols) i = i - cols >= 0 ? i - cols : i; else if (k === 'ArrowDown' && cols) i = i + cols < n ? i + cols : i;
    else if (k === 'Home') i = 0; else if (k === 'End') i = n - 1;
    else { if (k === 'Escape') chHide(p); return; }
    e.preventDefault(); chShow(p, i);
  });
  document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'stnf') stNameOk(); else if (e.target.id === 'slf') slNext(); else if (e.target.id === 'smf') smSubmit(); else if (e.target.id === 'whf') whSubmit(); else if (e.target.id === 'calf') calSubmit(); else if (e.target.id === 'qf') quickSubmit(); else if (e.target.id === 'wf') winSubmit(); else if (e.target.id === 'stf' || e.target.id === 'prf') dqSubmit(); });
  // Monat per Tastatur: Pfeile wechseln den Tag, Pos1 und Ende die Woche, Bild auf und ab den Monat
  document.addEventListener('keydown', e => {
    const b = e.target; if (!(b instanceof Element) || !b.classList.contains('cmd') || e.altKey || e.ctrlKey || e.metaKey) return;
    const k = b.dataset.k, wd = (pYmd(k).getDay() + 6) % 7, st = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7}[e.key];
    let n = null;
    if (typeof st === 'number') n = addD(k, st);
    else if (e.key === 'Home') n = addD(k, -wd);
    else if (e.key === 'End') n = addD(k, 6 - wd);
    else if (e.key === 'PageUp' || e.key === 'PageDown') n = addMon(k, (e.key === 'PageUp' ? -1 : 1) * (e.shiftKey ? 12 : 1));
    if (!n) return;
    e.preventDefault(); calPick(n, 'key');
  });
  // Eingabetaste in „Schritt hinzufügen“ und „Womit fängst du genau an?“
  document.addEventListener('keydown', e => { const f = e.target; if (e.key !== 'Enter' || e.isComposing || !(f instanceof Element) || !f.matches('.task .stepadd input')) return; e.preventDefault(); f.closest('.stepadd').querySelector('button').click(); });
  document.addEventListener('keydown', e => {
    const ce = document.getElementById('cel');
    if (ce && !ce.hidden && e.key === 'Tab') {
      const bs = [...ce.querySelectorAll('button')], i = bs.indexOf(document.activeElement);
      if (bs.length && (i < 0 || (e.shiftKey && i === 0) || (!e.shiftKey && i === bs.length - 1))) { e.preventDefault(); bs[e.shiftKey ? bs.length - 1 : 0].focus(); }
      return;
    }
    if (e.target.closest?.('#day-sheet')) return;
    if (e.key==='Tab' && document.querySelector('#dlg .lp-modal')) {
      const bs=[...document.querySelectorAll('#dlg button,#dlg input,#dlg select,#dlg textarea,#dlg summary')].filter(el=>!el.disabled && el.getClientRects().length);
      const i=bs.indexOf(document.activeElement);
      if (bs.length && (e.shiftKey ? i<=0 : i===bs.length-1)) { e.preventDefault(); bs[e.shiftKey?bs.length-1:0].focus(); }
      return;
    }
    if (e.key === 'Tab' && (ui.q || ui.tq || ui.wq || ui.dq || g$('dlg').matches('.smdlg,.hdlg'))) {
      const bs = [...document.querySelectorAll('#dlg button:not(:disabled),#dlg input:not([hidden]),#dlg select:not([tabindex]),#dlg textarea,#dlg summary')], i = bs.indexOf(document.activeElement);
      if (bs.length && ((i < 0 && !document.activeElement.closest('#dlg')) || (e.shiftKey && i === 0) || (!e.shiftKey && i === bs.length - 1))) { e.preventDefault(); bs[e.shiftKey ? bs.length - 1 : 0].focus(); }
      return;
    }
    if (e.key !== 'Escape') return;
    if (vpd) { if (vpStop()) render(); return; }
    if (ind) { if (inStop()) render(); return; }
    if (vg) { voAb(); voF.clear(); if (voNow()) { voKam(); voMal(); } return; }
    if (sdr) { stAbbr(); return; }
    if (ce && !ce.hidden) { closeCel(); return; }
    if (!document.getElementById('ov').hidden) { closeDlg(); return; }
    const m = document.querySelector('details.menu[open]'); if (m) { m.open = false; m.querySelector('summary').focus(); return; }
    if (stNow() && stAny()) stOff();
    else if (voNow() && ui.vmn) voMnZu(true);
    else if (voNow() && (ui.vt || ui.vs >= 0 || ui.vz)) { voZu(); render(); }
    else if (inNow() && (ui.ip >= 0 || ui.ig || ui.igr)) inOff();
    else if (ui.gs && view === 'haus') gsOff();
    else if (ui.fs && ui.fso) fsShop(false);
    else if (ui.fs) fsSet(false);
    else if (ui.arr && view === 'haus') { if (ui.vp === -1) vpDone(); else { const i = ui.vp; ui.vp = -1; render(); const vb = document.querySelector(i < 0 ? '.arr .gsvz' : '.arr .gsvp[data-i="' + i + '"]'); if (vb) vb.focus({preventScroll: true}); } }
  });
  document.addEventListener('toggle', e => {
    const t = e.target; if (!(t instanceof HTMLDetailsElement)) return;
    if (t.dataset.ui) ui[t.dataset.ui] = t.open;
    if (t.open && t.classList.contains('smhelp') && t.closest('.smdlg')) t.scrollIntoView({block: 'nearest', behavior: rm()});
    if (t.classList.contains('borx')) { const host = t.closest('[data-id]'); if (host) { if (t.open) borOpen.add(host.dataset.id); else borOpen.delete(host.dataset.id); } }
    if (t.classList.contains('menu') && t.open) document.querySelectorAll('details.menu[open]').forEach(m => { if (m !== t) m.open = false; });
  }, true);
  document.getElementById('ov').addEventListener('click', e => {
    if (e.target.id !== 'ov') return;
    if (ui.q && !ui.q.ed) { qRead(); ui.qt=ui.q.t; }
    closeDlg();
  });
  bindGridDrag();
  // Sammelstücke im Bild ziehen
  duInit();
  document.addEventListener('pointerdown', vpDown); document.addEventListener('pointermove', vpMove); document.addEventListener('pointerup', vpDrop); document.addEventListener('keydown', vpKey);
  document.addEventListener('pointercancel', () => { if (vpStop()) render(); });
  // Möbel im Zimmer ziehen
  for(const name of ['wheel','gesturestart','gesturechange','gestureend'])document.addEventListener(name,stWheel,{passive:false});
  document.addEventListener('pointerdown', e => { if (!stPz(e)) stDown(e); }); document.addEventListener('pointermove', e => { if (!stPz(e)) stMv(e); }); ['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, e => { if (!stPz(e)) stUp(e); })); document.addEventListener('keydown', stKeyd); document.addEventListener('click', e => { if (e.target instanceof Element && e.target.id === 'stpad') stClick(e); });
  document.addEventListener('pointerdown', voDown); document.addEventListener('pointermove', voMv); document.addEventListener('pointerup', voUp); document.addEventListener('pointercancel', voUp); document.addEventListener('keydown', voKey); document.addEventListener('wheel', voRad, {passive: false}); document.addEventListener('contextmenu', e => { if (voNow() && e.target instanceof Element && e.target.closest('#vosvg')) e.preventDefault(); });
  document.addEventListener('pointerdown', e => { if (!inPz(e)) inDown(e); }); document.addEventListener('pointermove', e => { if (!inPz(e)) inMv(e); }); document.addEventListener('pointerup', e => { if (!inPz(e)) inDrop(e); }); document.addEventListener('pointercancel', e => { if (!inPz(e) && ind && ind.pan && e.pointerId === ind.id) inStop(); }); document.addEventListener('focusin', inFokus); document.addEventListener('keydown', inKey);
  document.addEventListener('pointercancel', () => { if (inStop()) render(); });
  window.addEventListener('blur', () => { if (vpStop()) render(); if (inStop()) render(); });
  // der Klick, den das Loslassen nach dem Ziehen auslöst, öffnet nichts
  document.addEventListener('click', e => { if (dragEnd && e.detail) { dragEnd = false; e.stopPropagation(); e.preventDefault(); } }, true);
  document.getElementById('cel').addEventListener('click', e => { if (celIntro() && !e.target.closest('button')) celSkip(); else if (e.target.id === 'cel') closeCel(); });
}
// Gemeinsamer Abschluss über Timer, Erledigt-Knopf oder API.
function taskDone(x, staged=false, stopped=null) {
  if (x.done) return;
  const study=lpTaskRef(x);
  if (study && !study.a.done && today()<study.p.exam && !lpFinishStep(study.p,study.u,study.a,today())) {
    const message='Prüfe zuerst den Lerntag und die Reihenfolge im Lernplan.';
    if (!staged && !stopped) toast(message,'Lernplan öffnen',()=>lpPlan(study.p));
    return message;
  }
  // Läuft der Timer dafür, endet zuerst die Einheit. Gefeiert wird nach dem Abhaken, dann gehört der Serienbonus schon dazu.
  const eu = stopped || (S.timer && S.timer.id === x.id ? unitStop() : null);
  x.done = true; x.doneAt = today(); x.doneT = hm(nowMin()); x.doneTs = Date.now();
  const hit = (x.portions && shareFinish(x, portionNext(x))) || eu?.hit;
  let msg = 'Erledigt. Das war deine Leistung.', sum = 0;
  const pay = !x.paid;
  if (pay) {
    const n=reward(x), prior=x.unitPaid||0;
    x.paid=prior+n;
    delete x.unitPaid;
    if (n) earn(n,x.title);
    sum=n;
    msg=(stopped?'Geplante Zeit erreicht. Aufgabe erledigt.':'Aufgabe erledigt.')
      +(n?' +'+n+' Taler.':'')+(prior?' Insgesamt '+x.paid+' Aufgabentaler.':'')
      +(onTime(x)?' Frist eingehalten.':'');
  }
  const cb = eu ? payBack() : null; if (cb) { sum += cb.c; msg += ' ' + cbSay(cb); }
  if (eu) brkStart(eu);
  const bo = payBonus(); if (bo) { sum += bo.b; msg += ' Dazu ' + talK(bo.b) + ' Taler Serienbonus für Tag ' + bo.n + '.'; }
  const nx = x.rep && !(x.rep.next && S.tasks.some(t => t.id === x.rep.next)) ? spawnNext(x) : null;
  if (nx) msg += ' Wieder dran am ' + dLabel(nx.plan);
  if (!lday(today())) { const bi = bonInfo(); msg = msg.replace(/([^.!?])$/, '$1.') + ' Für deine Lernserie fehlen heute noch ' + dur(Math.max(1, stkThr() - timerMins(S.days[today()]))) + ' mit dem Timer' + (bi.b && !bi.paid && !bi.off ? ', dann kommen ' + talK(bi.b) + ' Taler Serienbonus dazu.' : '.'); }
  if(staged) return;
  save(); render();
  if (eu && eu.sk && !celebrate(streak(), eu.b0, {c: sum, cb})) { stkFx = true; renderStk(); }
  if (study) {
    msg='Lernzeit erledigt.'+(sum?' +'+talK(sum)+' Taler.':'');
    if (bo) msg+=' Davon '+talK(bo.b)+' Serienbonus.';
    msg+=lpRetryNote(study.u);
  }
  if (hit) { toast(msg.replace(/([^.!?])$/, '$1.') + ' Dein Tagesziel ist geschafft.', 'Feuerwerk ansehen', fwGo); return; }
  const unrated=a=>a.done && (a.kind==='test' ? !a.result : a.kind==='mock' && !a.weak);
  if (study && unrated(study.a)) {
    toast(msg, study.a.kind==='mock'?'Probeklausur auswerten':'Selbsttest bewerten',()=>{
      const ref=lpTaskRef(x);
      if (ref && unrated(ref.a)) lpItem(ref.p,ref.u,ref.a);
    });
    return;
  }
  if (study) return toast(msg);
  const ci = pay && TSHOP.find(it => avail(it) && it.p <= S.coins); if (ci) toast(msg, 'Zum Grundstück', () => goHaus(ci.g)); else toast(msg);
}
