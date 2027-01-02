// Die gemeinsame Stadt liegt im Konto. Hier steht, was zum Öffnen noch fehlt, und was dann hilft.
// Leer heißt: Die Stadt kann geöffnet werden.
function cityMissing(){
  const s=AC.session;
  if(!liveHost())return 'page';
  if(AC.conflict)return 'conflict';
  if(AC.bootError)return 'net';
  if(!AC.known)return 'wait';
  if(!acSigned())return 'login';
  if(!s)return 'stop';
  if(s.ready && s.handle)return '';
  if(s.loadError || s.friendError)return 'net';
  if(!s.ready)return AC.apiError?'stop':'wait';
  return s.friendsReady?'name':'wait';
}
const CITYWAIT='Deine Stadt wird geladen …';
const cityWaitOff=()=>{const el=document.getElementById('toast');if(el.textContent===CITYWAIT)el.hidden=true;};
let cityTry=0,cityPick=null;
// Wartet, bis das Konto geladen ist. Wer inzwischen woanders hingeht, wird nicht zurückgeholt.
async function cityReady(args){
  const no=++cityTry, open=()=>!document.getElementById('ov').hidden;
  const from=view+ui.hv, hadDlg=open(), end=Date.now()+15000;
  let tried=false,said=0;
  for(;;){
    if(no!==cityTry || view+ui.hv!==from || (open() && !hadDlg))return false;
    const why=cityMissing();
    if(!why){cityWaitOff();return true;}
    if(why==='net' && !tried){tried=true;acReconnect();}
    else if(why!=='wait' || Date.now()>end){
      // Hängt das Laden, beginnt der nächste Versuch von vorn.
      if(why==='wait' && AC.session)AC.session.loadError=true;
      cityTell(why,args);return false;
    }
    if(Date.now()-said>3000){said=Date.now();toast(CITYWAIT);}
    await new Promise(r=>setTimeout(r,150));
  }
}
function cityTell(why,args){
  if(why==='conflict')return citySyncAsk(args);
  if(why==='login')return toast('Deine Stadt liegt in deinem Konto. Melde dich an, um sie zu öffnen.','Anmelden',()=>acModal('login'));
  if(why==='name')return toast('Für die gemeinsame Stadt brauchst du einen Benutzernamen.','Namen wählen',()=>{closeDlg();goHaus();ui.hv='nb';render();});
  if(why==='page')return toast('Die gemeinsame Stadt öffnet sich nur auf der veröffentlichten PlayDo-Seite.');
  if(why==='stop')return toast(AC.status || AC.apiError || 'Dein Konto ist gerade nicht verfügbar. Bitte lade PlayDo neu.');
  toast(acWhy(AC.failed),'Erneut versuchen',()=>queueMicrotask(()=>cityOpen(...args)));
}
// Zwei Geräte haben gleichzeitig gespeichert: Erst die Entscheidung, dann mit args die Stadt.
function citySyncAsk(args){
  const sum=o=>{
    const all=Array.isArray(o?.tasks)?o.tasks:[], done=all.filter(x=>x?.done).length;
    return done+(done===1?' erledigte Aufgabe, ':' erledigte Aufgaben, ')+(all.length-done)+' offen, '+tsd(Math.floor(+o?.coins||0))+' Taler';
  };
  let cloud={};
  if(!AC.conflict)return toast('Dein Konto ist schon abgeglichen.');
  try{cloud=JSON.parse(AC.conflict);}catch{}
  cityPick=args;document.getElementById('toast').hidden=true; // sonst läge die Meldung über den Knöpfen
  dlg('<p class="kick">Konto</p><h2 id="dlg-h">Welcher Stand soll gelten?</h2>'+
    '<p>Dein Konto wurde auf zwei Geräten oder in zwei Fenstern gleichzeitig geändert. '+(args?'Wähle einen Stand, dann öffnet sich deine Stadt.':'Bis du einen Stand wählst, wird nichts mehr abgeglichen.')+'</p>'+
    '<p><b>Cloud:</b> '+sum(cloud)+'<br><b>Dieses Gerät:</b> '+sum(S)+'</p>'+
    '<p class="small mute">Der andere Stand wird ersetzt. Gemeinsam gebaute Gebäude bleiben in beiden Fällen stehen.</p>'+
    '<div class="dacts"><button class="btn" data-act="c-sync" data-pick="cloud">Cloud-Stand laden</button><button class="btn" data-act="c-sync" data-pick="device">Dieses Gerät behalten</button><button class="btn ghost" data-act="close">Später</button></div>');
}
async function citySyncPick(cloud){
  const args=cityPick, s=AC.session;
  closeDlg();
  if(AC.conflict && acCurrent(s)){
    if(cloud)acConflictResolve(true);
    else if(!await acFlush(s,null,AC.conflict))
      return toast('Dein Stand konnte nicht gespeichert werden. Bitte versuche es erneut.');
  }
  if(args)return cityOpen(...args);
  toast(cloud?'Der Cloud-Stand ist geladen.':'Der Stand dieses Geräts gilt.');
}
