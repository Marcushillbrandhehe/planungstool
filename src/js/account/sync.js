function acCurrent(s) {
  return !!s && AC.session===s && AC.core.au.currentUser?.uid===s.uid && acSigned();
}
function acDisconnect() {
  if(g$('xt-modal') || document.querySelector('#dlg .lp-modal'))closeDlg();
  cityExit();
  if(visiting?.key.startsWith('user:'))g$('visit').close();
  const s=AC.session;
  if(s) {
    s.off.forEach(stop=>stop()); clearTimeout(s.work);
    vzFeierAus();
  }
  clearTimeout(AC.timer);
  Object.assign(AC,{session:null,tokens:[],jobs:[],loaded:false,creating:false,apiError:'',lastState:'',conflict:'',status:''});
  paintInbox();
}
function acUserChanged(user) {
  if(AC.removing==='data')return;
  const next=user&&!user.isAnonymous?user.uid:'';
  if(next && LA.on) { API.off.forEach(stop=>stop()); API.off=[]; API.q={}; }
  if(AC.session && AC.session.uid!==next) {
    acDisconnect();
    if(document.querySelector('[data-acmode="profile"]')) closeDlg();
  }
  AC.user=user; AC.known=true;
  if(next && acPendingRemoval(next)) {
    acHaltSync();
    AC.status=AC.apiError='Löschung unvollständig. Bitte im Profil erneut starten.';
  } else if(next && !AC.session) acHydrate();
  if(view==='haus'&&ui.hv==='nb')render(); accountPaint(); apiCardUp();
}
function acNorm(raw) {
  const o=JSON.parse(raw);
  if(!o||!Array.isArray(o.tasks)||!o.days) throw Error('invalid-state');
  o.set=normSet(o.set); o.sleep=o.sleep||{};
  normDays(o); normCoins(o); normRep(o); normNb(o); normTasks(o); normStk(o); normScr(o); normCal(o); normStudy(o);
  normVz(o); normHm(o); normVo(o); normSt(o); normWm(o); normFw(o); normBrk(o); tutNorm(o);
  return o;
}
// Welcher Bereich gerade offen ist, zählt beim Vergleich nicht als Änderung.
function acKern(o) { return JSON.stringify({...o,tab:''}); }
// Merkt sich über das Neuladen hinweg, auf welchem Cloud-Stand die lokalen Daten aufbauen (base)
// und ob danach noch Änderungen offen sind (open). Sonst gingen Änderungen aus einem Ausfall verloren.
// AC.seen gehört zum Stand in diesem Fenster, denn ein zweites Fenster kann schon weiter sein.
function acHash(t) {
  let a=0xdeadbeef, b=0x41c6ce57;
  for(let i=0;i<t.length;i++) {const c=t.charCodeAt(i); a=Math.imul(a^c,2654435761); b=Math.imul(b^c,1597334677);}
  return t.length+'-'+(a>>>0).toString(36)+(b>>>0).toString(36);
}
function acSeenLoad() {
  const last=S.coinLog?.[0];
  AC.last=last?{...last}:null;
  try {
    const x=JSON.parse(localStorage.getItem(KEY+'-sync'));
    AC.seen=typeof x?.uid==='string'?x:null;
  } catch {AC.seen=null;}
}
function acMark(uid,raw,open) {
  const base=raw?acHash(raw):AC.seen?.uid===uid?AC.seen.base:'';
  AC.seen={uid,base,open:open?1:0};
  try {
    // Ohne gespeicherten lokalen Stand darf der nächste Start nicht auf ihn vertrauen.
    if(AC.stored) localStorage.setItem(KEY+'-sync',JSON.stringify(AC.seen));
    else localStorage.removeItem(KEY+'-sync');
  } catch {}
}
// Nach Abmelden, Zurücksetzen oder Importieren baut der lokale Stand nicht mehr auf dem Konto auf.
function acForget() {
  AC.seen=null; AC.last=null;
  try {localStorage.removeItem(KEY+'-sync');} catch {}
}
// Eine Änderung ist noch nicht im Konto. Wer abgemeldet weiterarbeitet, wird beim nächsten Anmelden gefragt.
function acMarkOpen() {
  const s=AC.session, seen=AC.seen, out=AC.known&&!acSigned();
  let uid=s?.uid||seen?.uid||'';
  if(!uid&&AC.bootError) try {uid=localStorage.getItem(KEY+'-owner')||'';} catch {}
  if(!uid||!AC.first) return;
  if(seen?.uid!==uid||!seen.open) {
    // Ohne Anmeldung zählt der Stand beim Öffnen der Seite als Vergleich.
    if(acKern(S)===(s?acKern(JSON.parse(s.local)):AC.first)) return;
  } else if(AC.stored&&!(out&&seen.base)) return;
  if(out&&seen) seen.base='';
  acMark(uid,'',true);
}
// Ist in a etwas erledigt, das in b fehlt oder noch offen ist?
function acAhead(a,b) {
  const done=o=>(Array.isArray(o.tasks)?o.tasks:[]).filter(t=>t?.done).map(t=>t.id), known=new Set(done(b));
  return done(a).some(id=>!known.has(id));
}
// Stände aus älteren Fassungen haben noch keinen Vermerk. Dann verraten Erledigtes, neue Aufgaben
// und die letzte Buchung, ob dem Konto etwas fehlt.
function acUnsent(cloud) {
  const list=x=>Array.isArray(x)?x:[], all=list(cloud.tasks), log=list(cloud.coinLog), last=AC.last;
  const ids=new Set(all.map(t=>t?.id)), day=[log[0]?.d,...all.flatMap(t=>[t?.created,t?.doneAt])].filter(Boolean).sort().pop()||'';
  return acAhead(S,cloud) || S.tasks.some(t=>t.created>=day&&!ids.has(t.id))
    || !!last && last.d>=(log[0]?.d||'') && !log.some(e=>JSON.stringify(e)===JSON.stringify(last));
}
function acApplyState(raw) {
  const o=acNorm(raw);
  S=o; AC.lastState=raw;
  const local=JSON.stringify(o); AC.session.local=local;
  try {localStorage.setItem(KEY,local); AC.stored=true;} catch(e){AC.stored=false; mem=o;}
  acMark(AC.session.uid,raw,false);
}
function acReceive(s,raw) {
  if(!acCurrent(s)||!raw) return;
  if(raw===AC.lastState) return;
  if(s.writing) {s.incoming=raw; return;}
  if(s.dirty && acKern(S)!==acKern(JSON.parse(s.local)) && JSON.stringify(S)!==raw) {
    if(!AC.conflict) acAsk();
    AC.conflict=raw; AC.status=''; accountPaint(); acTokenRender(); return;
  }
  s.dirty=false; AC.conflict=''; s.published='';
  acApplyState(raw); AC.status='Synchronisiert.'; render(); friendPublish(s); acSchedule(s);
}
// Der Gaststand gehört nur zu diesem Browser und der Anmeldung, die ihn ersetzt hat.
// Nie in den bestehenden Cloud-Stand mischen oder mit einem späteren Login überschreiben.
const acGuestKey=uid=>KEY+'-guest-before-'+uid;
function acGuestBackup() {
  if(!acSigned() || AC.core?.au.currentUser?.uid!==AC.user.uid) return '';
  try {return localStorage.getItem(acGuestKey(AC.user.uid)) || '';} catch {return '';}
}
function acRememberLocal(uid,local,initial) {
  const previous=localStorage.getItem(KEY+'-owner');
  let guestSaved=false;
  if(local!==initial && !previous) {
    localStorage.setItem(acGuestKey(uid),local);
    guestSaved=true;
  } else if(local!==initial) {
    localStorage.setItem(KEY+'-before-account',local);
    localStorage.setItem(KEY+'-backup-owner',previous);
  }
  if(previous!==uid) localStorage.setItem(KEY+'-owner',uid);
  return guestSaved;
}
async function acHydrate() {
  if(!acSigned()||AC.session||!AC.core||AC.removing||acPendingRemoval(AC.user.uid)) return;
  const {F,db}=AC.core, uid=AC.user.uid, root=F.doc(db,'users',uid);
  const s=AC.session={uid,off:[],state:F.doc(root,'playdo','state'),grants:F.collection(root,'apiTokens'),
    queue:F.collection(root,'apiJobs'),stand:F.doc(root,'api','stand'),local:JSON.stringify(S),dirty:false};
  AC.status='Konto wird geladen …';
  try {
    const initial=await F.runTransaction(db,async tx=>{
      const snap=await tx.get(s.state);
      if(!acCurrent(s)) throw Error('stale');
      if(snap.exists()) return snap.data().state;
      // A stale login on another device must not recreate a deleted account's document.
      await AC.core.B.reload(AC.user);
      if(!acCurrent(s)||acPendingRemoval(uid)) throw Error('stale');
      let previous='';
      try { previous=localStorage.getItem(KEY+'-owner')||''; } catch(e){}
      const state=JSON.stringify(previous&&previous!==uid?fresh():S);
      tx.set(s.state,{state,v:1,updatedAt:F.serverTimestamp()}); return state;
    });
    if(!acCurrent(s)) return;
    const local=JSON.stringify(S), cloud=JSON.parse(initial);
    let guestSaved, mine=false;
    try {
      mine=localStorage.getItem(KEY+'-owner')===uid;
      guestSaved=acRememberLocal(uid,local,initial);
    } catch {
      // Bei gesperrtem oder vollem Speicher weder Gastdaten ersetzen noch die Cloud beschreiben.
      AC.status='Laden pausiert. PlayDo kann den lokalen Stand nicht sichern. Erlaube Websitedaten oder schaffe Speicherplatz und lade PlayDo neu.';
      AC.apiError=AC.status;
      accountPaint(); acTokenRender(); toast(AC.status); return;
    }
    const before=acKern(JSON.parse(s.local)), seen=AC.seen?.uid===uid?AC.seen:null;
    const edited=s.dirty && acKern(S)!==before || mine && (seen?seen.open:acUnsent(cloud));
    const next=edited?acKern(acNorm(initial)):'';
    if(edited && acKern(S)!==next) {
      // Hat sich die Cloud seit dem letzten Abgleich nicht geändert, gehen nur die lokalen Änderungen hoch.
      // Fehlt lokal etwas Erledigtes, das im Konto steht, entscheidet trotzdem die Person.
      const same=seen?.base===acHash(initial) || initial===s.base || next===before;
      if(!same || acAhead(cloud,S)) AC.conflict=initial;
      AC.lastState=s.local=initial; s.dirty=true; stGr(S.st.z);
    } else {
      acApplyState(initial); s.dirty=false;
    }
    AC.status='Synchronisiert.'; AC.failed=null; s.ready=true;
    // Ein Fehler in der Anzeige darf den Abgleich und die Stadt nicht aufhalten.
    try {render();} catch(e) {console.error(e);}
    if(s.dirty&&!AC.conflict) acTouch();
    if(guestSaved) toast('Dein Gaststand ist in diesem Browser gesichert. Du kannst ihn im Profil herunterladen.');
    if(AC.conflict) acAsk();
    friendBoot(s);
    s.off.push(F.onSnapshot(s.state,{includeMetadataChanges:true},snap=>{
      if(!acCurrent(s)||snap.metadata.hasPendingWrites||snap.metadata.fromCache) return;
      if(!snap.exists()) {
        acHaltSync();
        AC.status='Die Kontodaten wurden auf einem anderen Gerät entfernt.';
        AC.core.B.signOut(AC.core.au).catch(()=>accountPaint());
        return;
      }
      acReceive(s,snap.data()?.state);
    },e=>acSyncFailed(s,e)));
    const unavailable=()=>{
      if(!acCurrent(s)) return;
      AC.apiError='Keine Verbindung zur API. Prüfe deine Internetverbindung.'; acTokenRender(); apiCardUp();
    };
    s.off.push(F.onSnapshot(s.grants,snap=>{
      if(!acCurrent(s)) return;
      const had=AC.tokens.length;
      AC.tokens=snap.docs.map(d=>({...d.data(),id:d.id})); AC.loaded=true;
      if(s.once&&!AC.tokens.some(t=>t.id===s.once)) document.getElementById('ac-once')?.remove();
      if(had&&!AC.tokens.length) acClearStand(s);
      if(!had&&AC.tokens.length&&!AC.conflict) acRefreshStand(s);
      acTokenRender(); apiCardUp(); acSchedule(s);
    },unavailable));
    s.off.push(F.onSnapshot(F.query(s.queue,F.orderBy('queuedAt'),F.limit(30)),snap=>{
      if(!acCurrent(s)) return;
      AC.jobs=snap.docs; acTokenRender(); acSchedule(s);
    },unavailable));
    acCleanup(s); acTokenRender(); accountPaint();
  } catch(e) { s.loadError=true; acSyncFailed(s,e); }
}
// Nach einem Ausfall neu verbinden. Nicht gespeicherte Änderungen bleiben auf diesem Gerät
// und werden nie still durch den Cloud-Stand ersetzt.
function acReconnect() {
  if(!AC.core) {AC.bootError=false; AC.status=''; acBoot(); return;}
  const old=AC.session, base=AC.lastState;
  if(!old||AC.conflict||AC.removing) return;
  acDisconnect(); acHydrate();
  const s=AC.session;
  if(s&&old.dirty) Object.assign(s,{dirty:true,local:old.local,base});
}
function acSyncFailed(s,e) {
  if(!acCurrent(s)) return;
  AC.failed=e;
  AC.status='Konto nicht verbunden. Deine Änderungen bleiben auf diesem Gerät. '+acWhy(e);
  AC.apiError=AC.status; accountPaint();acTokenRender();
}
async function acRefreshStand(s) {
  const {F,db}=AC.core, base=AC.lastState;
  try {
    const snapshot=JSON.stringify(apiStand());
    await F.runTransaction(db,async tx=>{
      const current=await tx.get(s.stand);
      if(!acCurrent(s)||!AC.tokens.length||AC.conflict||s.dirty||s.writing||base!==AC.lastState) return;
      if(current.data()?.data===snapshot) return;
      const saved=await tx.get(s.state);
      if(acCurrent(s)&&saved.data()?.state===base&&AC.tokens.length)
        tx.set(s.stand,{data:snapshot,updatedAt:F.serverTimestamp()},{merge:true});
    });
  } catch(e) { /* The next account update publishes the current plan. */ }
}
async function acClearStand(s) {
  const {F,db}=AC.core;
  try {
    const snap=await F.getDocFromServer(s.stand);
    if(!acCurrent(s)||!snap.exists()||AC.tokens.length) return;
    await F.runTransaction(db,async tx=>{
      const current=await tx.get(s.stand);
      if(acCurrent(s)&&!AC.tokens.length&&current.data()?.updatedAt?.isEqual(snap.data().updatedAt)) tx.delete(s.stand);
    });
  } catch(e) { /* Access is already blocked by the grant rule. */ }
}
async function acCleanup(s) {
  const {F,db}=AC.core;
  try {
    const stale=await F.getDocs(F.query(s.queue,F.where('finishedAt','<',new Date(Date.now()-7*864e5)),F.limit(100)));
    if(!acCurrent(s)||stale.empty) return;
    const batch=F.writeBatch(db); stale.forEach(d=>batch.delete(d.ref)); await batch.commit();
  } catch(e) { /* Retry at next sign-in. */ }
}
function acTouch() {
  const s=AC.session;
  acMarkOpen();
  if(!acCurrent(s)) return;
  s.dirty=true; clearTimeout(AC.timer);
  if(s.ready&&!AC.conflict) AC.timer=setTimeout(()=>acFlush(s),1200);
}
function acSchedule(s,delay=300) {
  if(!acCurrent(s)||!s.ready||s.work||AC.conflict||!AC.jobs.length||!AC.loaded) return;
  s.work=setTimeout(async()=>{
    s.work=0;
    if(!acCurrent(s)||AC.conflict||!AC.jobs.length) return;
    if(s.writing||s.dirty||apiWait()||document.hidden||navigator.onLine===false) { acSchedule(s,1800); return; }
    const ok=await acFlush(s,AC.jobs[0]);
    acSchedule(s,ok?300:15000);
  },delay);
}
function acStage(job) {
  // Compute synchronously on a copy. Nothing reaches local storage before the transaction commits.
  const before=S, fx=coinFx, ritual=ui.hrit;
  try {
    S=JSON.parse(JSON.stringify(before));
    const input=JSON.parse(job.data().payload);
    if(!input||typeof input!=='object'||Array.isArray(input)) throw Error('format');
    const queued=job.data().queuedAt?.toDate?.();
    const prev=dayFix;
    let reply;
    try{
      if(job.data().result && queued) dayFix=ymd(new Date(queued.getTime()-tMin(S.set.wake)*60000));
      reply=apiDo(input,job.id,true);
      if(reply.ok&&input.tu==='erledigt'&&queued&&job.data().result){
        const x=S.tasks.find(t=>t.id===reply.id);
        if(x&&!before.tasks.find(t=>t.id===x.id)?.done){x.doneTs=queued.getTime();x.doneT=hhmm(x.doneTs);}
      }
    }finally{dayFix=prev;}
    if(!reply.ok) return {reply};
    daySnap();
    return {reply,state:JSON.stringify(S),stand:JSON.stringify(apiStand())};
  } catch(e) {return {reply:{ok:false,text:'Ungültiger Auftrag.'}};}
  finally {calV++; S=before; coinFx=fx; ui.hrit=ritual;}
}
async function acFlush(s,job=null,override='') {
  if(!acCurrent(s)||!s.ready||AC.conflict&&!override) return false;
  if(s.writing) {
    try {await s.writing;} catch(e){return false;}
    if(job||override||!acCurrent(s)) return false;
    return acFlush(s);
  }
  clearTimeout(AC.timer);
  const local=JSON.stringify(S),base=override||AC.lastState;
  if(!job&&!override&&local===s.local) {s.dirty=false; acMark(s.uid,'',false); acSchedule(s);return true;}
  const {F,db}=AC.core;
  const staged=job?acStage(job):{state:local};
  if(!job&&AC.tokens.length) {
    try {staged.stand=JSON.stringify(apiStand());}
    catch(e) {AC.apiError='Der Tagesplan konnte nicht aktualisiert werden.';acTokenRender();}
  }
  s.writing=F.runTransaction(db,async tx=>{
    const current=(await tx.get(s.state)).data()?.state;
    if(!acCurrent(s)) throw Error('stale');
    if(current!==base) return {remote:current};
    if(job) {
      const entry=await tx.get(job.ref);
      if(!entry.data()?.queuedAt) return {skip:true};
      const token=await tx.get(F.doc(s.grants,entry.data().client));
      if(!token.exists()&&!entry.data().result) {tx.delete(job.ref);return {skip:true};}
      if(entry.data().result){
        const projection=await tx.get(s.stand);
        if(projection.data()?.last===job.id){
          const reset=F.deleteField();
          tx.update(s.stand,{external:reset,last:reset,changedAt:reset});
        }
      }
      tx.set(job.ref,{client:entry.data().client,result:JSON.stringify(staged.reply),finishedAt:F.serverTimestamp()});
    }
    if(staged.state && staged.state!==current) {
      tx.set(s.state,{state:staged.state,updatedAt:F.serverTimestamp(),v:1});
      if(AC.tokens.length && staged.stand && staged.stand!==s.published)
        tx.set(s.stand,{data:staged.stand,updatedAt:F.serverTimestamp()},{merge:true});
    }
    return {ok:true};
  });
  try {
    const result=await s.writing;
    if(!acCurrent(s)) return false;
    if(result.remote) {
      s.incoming=s.incoming||result.remote;
      if(override) AC.conflict=result.remote;
      return false;
    }
    if(result.skip) return true;
    if(job) {
      if(staged.state) s.incoming=s.incoming||staged.state;
      if(staged.reply.ok) toast('Über die API übernommen. '+staged.reply.text);
    } else {
      AC.lastState=local; s.local=local; AC.conflict='';
      s.dirty=JSON.stringify(S)!==local;
      acMark(s.uid,local,s.dirty);
    }
    if(staged.stand) s.published=staged.stand;
    friendPublish(s); AC.status='Synchronisiert.';
    if(s.xt?.rows.some(r=>r.buyer&&r.cap>xtFee()&&xtActive(r)))setTimeout(()=>xtRefresh(s),0);
    return true;
  } catch(e) {
    if(acCurrent(s)) {
      AC.status='Synchronisierung pausiert. PlayDo versucht es erneut.';
      if(!job&&!override) AC.timer=setTimeout(()=>acFlush(s),30000);
    }
    return false;
  } finally {
    s.writing=null;
    if(acCurrent(s)) {
      const raw=s.incoming; s.incoming='';
      if(raw) acReceive(s,raw);
      if(s.dirty&&!AC.conflict&&AC.status==='Synchronisiert.') acTouch();
      accountPaint();acTokenRender();
      if(!job) acSchedule(s);
    }
  }
}
// Der Abgleich ruht bis zur Entscheidung, also Bescheid geben, sobald keine andere Meldung im Weg ist.
// Eine andere Meldung kann den Hinweis verdrängen, deshalb kommt er nach zehn Minuten wieder.
function acAsk(wait=0) {
  clearTimeout(AC.ask);
  AC.ask=setTimeout(()=>{
    if(!AC.conflict) return;
    if(document.hidden||!g$('toast').hidden||!g$('ov').hidden) return acAsk(1200);
    toast('Dein Konto hat zwei verschiedene Stände. Bis du einen wählst, ruht der Abgleich.','Auswählen',()=>queueMicrotask(()=>citySyncAsk()));
    acAsk(6e5);
  },wait);
}
function acConflictResolve(useCloud) {
  if(!AC.conflict||!acCurrent(AC.session)) return;
  if(!useCloud) {acFlush(AC.session,null,AC.conflict);return;}
  acApplyState(AC.conflict); AC.conflict=''; AC.session.dirty=false;
  AC.status='Cloud-Version geladen.'; render(); acSchedule(AC.session);
}
