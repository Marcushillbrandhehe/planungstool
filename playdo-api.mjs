// PlayDo Spark client for modern browsers and Node.js 20+.
// Public Firebase web configuration, identical to the PlayDo web app.
const webKey = 'AIzaSyBJA7O6f0V-Lqx-ynFOO12iG_nxP7Df_5k';
const base = 'projects/planungstool-nachbarn/databases/(default)/documents';
const rest = 'https://firestore.googleapis.com/v1/' + base;

export function playdo(token) {
  const match = /^pd1\.([a-zA-Z0-9_-]{1,128})\.(\S+)$/.exec(String(token || '').trim());
  if (!match) throw Error('Ungültiger PlayDo-Token.');
  const user = '/users/' + match[1];
  let refresh = match[2], access, client, expires = 0, pending;
  async function login() {
    const response = await fetch('https://securetoken.googleapis.com/v1/token?key=' + webKey, {
      method: 'POST', body: new URLSearchParams({grant_type:'refresh_token', refresh_token:refresh}),
      cache: 'no-store', redirect:'error'
    });
    if (!response.ok) throw Error('PlayDo-Anmeldung fehlgeschlagen (' + response.status + ').');
    const data = await response.json();
    if (!data.id_token || !data.user_id) throw Error('Ungültige Firebase-Antwort.');
    access = data.id_token;
    client = data.user_id;
    refresh = data.refresh_token || refresh;
    expires = Date.now() + (Number(data.expires_in) - 90) * 1000;
  }
  async function auth() {
    if (access && Date.now() < expires) return;
    if (!pending) pending = login().finally(()=>{pending=null;});
    await pending;
  }
  async function request(path, body) {
    await auth();
    const response = await fetch(rest + path, {
      method: body ? 'POST' : 'GET', cache:'no-store', redirect:'error',
      headers: {Authorization:'Bearer ' + access, 'Content-Type':'application/json'},
      body: body ? JSON.stringify(body) : undefined
    });
    if (!response.ok) {
      const error = Error(response.status===403 ? 'Kein Zugriff. Prüfe den Token in PlayDo.' : 'Firestore-Fehler ' + response.status);
      error.status=response.status; throw error;
    }
    return response.json();
  }
  function jobPath(id) {
    if (!/^[a-f0-9]{32}$/.test(id)) throw Error('Die Auftrags-ID muss aus 32 kleinen Hex-Zeichen bestehen.');
    return user + '/apiJobs/' + id;
  }
  const planPath=user+'/api/stand';
  return {
    async stand() {
      return readPlan((await request(planPath)).fields).plan;
    },
    async senden(auftrag,id=crypto.randomUUID().replaceAll('-','')) {
      const path=jobPath(id);
      // The updateTime precondition serializes edits from multiple clients, including the web app.
      for(let attempt=0;attempt<5;attempt++){
        const snap=await request(planPath);
        const {plan,delta}=readPlan(snap.fields);
        const {command,result}=applyChange(plan,delta,auftrag,id);
        const payload=JSON.stringify(command),external=JSON.stringify(delta);
        const size=x=>new TextEncoder().encode(x).length;
        if(size(payload)>12000||size(external)>450000)throw Error('Auftrag zu groß. Öffne PlayDo, um die Änderungen abzugleichen.');
        const changes={
          update:{name:base+planPath,fields:{external:{stringValue:external},last:{stringValue:id}}},
          updateMask:{fieldPaths:['external','last']},currentDocument:{updateTime:snap.updateTime},
          updateTransforms:[{fieldPath:'changedAt',setToServerValue:'REQUEST_TIME'}]
        };
        const job={
          update:{name:base+path,fields:{client:{stringValue:client},payload:{stringValue:payload},result:{stringValue:JSON.stringify(result)}}},
          currentDocument:{exists:false},updateTransforms:[{fieldPath:'queuedAt',setToServerValue:'REQUEST_TIME'}]
        };
        try {await request(':commit',{writes:[changes,job]});return id;}
        catch(e){
          if(![400,409,412].includes(e.status)||attempt===4)throw e;
          await new Promise(resolve=>setTimeout(resolve,60*(attempt+1)));
        }
      }
    },
    async antwort(id) {
      const {fields}=await request(jobPath(id));
      return fields.result ? JSON.parse(fields.result.stringValue) : {wartet:true};
    }
  };
}

// Only the public plan is used here. Rewards and private activity stay in the app.
function readPlan(fields){
  const plan=JSON.parse(fields.data.stringValue);
  const delta=JSON.parse(fields.external?.stringValue||'{"tasks":{},"events":{}}');
  plan.aktualisiert=[fields.updatedAt.timestampValue,fields.changedAt?.timestampValue||''].sort().pop();
  plan.termine ||= {};
  for(const [id,item] of Object.entries(delta.tasks)){
    if(!/^[a-zA-Z0-9_-]{1,60}$/.test(id)||Object.hasOwn(Object.prototype,id))continue;
    if(item===null)delete plan.aufgaben[id];else plan.aufgaben[id]=item;
    for(const [tag,day] of Object.entries(plan.zeitstrahl)){
      day.eintraege=day.eintraege.filter(e=>{
        if(e.art!=='aufgabe'||e.id!==id)return true;
        if(!item||item.tag> tag||item.neuPlanen)return false;
        e.titel=item.titel;e.erledigt=item.erledigt;return true;
      });
      day.ohne_platz=day.ohne_platz.filter(k=>k!==id);
      if(item&&!item.erledigt&&tag===(item.tag<plan.heute?plan.heute:item.tag)&&!day.eintraege.some(e=>e.id===id))day.ohne_platz.push(id);
    }
    if(item)delete item.neuPlanen;
  }
  for(const [id,event] of Object.entries(delta.events)){
    if(!/^[0-9a-f]{20}$/.test(id))continue;
    plan.termine[id]=event;
    const day=plan.zeitstrahl[event.tag];if(!day||day.eintraege.some(e=>e.id===id))continue;
    if(!event.von){if(!day.ganztaegig.includes(event.titel))day.ganztaegig.push(event.titel);}
    else {day.eintraege.push({art:'termin',id,...event});day.eintraege.sort((a,b)=>a.von.localeCompare(b.von));}
  }
  return {plan,delta};
}

const validDay=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const validTime=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
function applyChange(plan,delta,input,q){
  const check=(test,msg)=>{if(!test)throw Error(msg);};
  check(input&&typeof input==='object'&&!Array.isArray(input),'Auftrag fehlt.');
  const o=JSON.parse(JSON.stringify(input));
  const {tu}=o;
  const text=(v,n)=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,n):'';
  const edit=['titel','projekt','tag','frist','dauer','fenster','start','langeweile'];
  const keys={neu:[...edit,'wiederholen','wenn','dann','schritte'],aendern:['id',...edit],loeschen:['id'],erledigt:['id'],offen:['id'],termin:['titel','tag','von','bis']};
  check(Object.hasOwn(keys,tu)&&typeof tu==='string'&&Object.keys(o).every(k=>k==='tu'||keys[tu].includes(k)),'Unbekannter Befehl oder ungültiges Feld.');
  const has=k=>Object.hasOwn(o,k);
  const newTask=tu==='neu', event=tu==='termin';
  const now=new Date(),date=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  const today=plan.kalendertag===date?plan.heute:date;
  let id=newTask?q:event?q.slice(0,20):o.id;
  if(!newTask&&!event){
    check(typeof id==='string','Die Aufgaben-ID fehlt.');
    if(!Object.hasOwn(plan.aufgaben,id))id=Object.keys(plan.aufgaben).find(k=>plan.aufgaben[k].auftrag===o.id);
    check(id&&Object.hasOwn(plan.aufgaben,id),'Aufgabe nicht gefunden.');
    check(plan.laeuft?.id!==id,'Beende zuerst den Timer dieser Aufgabe.');
    o.id=id;
  }
  if(event||newTask||has('titel')){o.titel=text(o.titel,event?80:200);check(o.titel,'Der Titel fehlt.');}
  if(newTask&&!o.tag)o.tag=today;
  if(event||has('tag'))check(validDay(o.tag)&&o.tag>=today,'Ungültiges oder vergangenes Datum.');
  if(event){
    check((!has('von')&&!has('bis'))||(validTime(o.von)&&validTime(o.bis)&&o.von<o.bis),'Ungültige Terminzeit.');
    check((plan.terminAnzahl||0)+Object.keys(delta.events).length<1000,'Terminkalender voll.');
    delta.events[id]={titel:o.titel,tag:o.tag,von:o.von||'',bis:o.bis||''};
  }else if(tu==='loeschen')delta.tasks[id]=null;
  else if(tu==='erledigt'||tu==='offen'){
    const item={...plan.aufgaben[id],erledigt:tu==='erledigt'};
    if(item.erledigt){item.erledigt_am ||= today;item.erledigt_um ||= now.toTimeString().slice(0,5);}
    else {delete item.erledigt_am;delete item.erledigt_um;}
    delta.tasks[id]=item;
  }else{
    check(newTask||Object.keys(o).length>2,'Gib mindestens eine Änderung an.');
    if(has('dauer'))check(Number.isInteger(o.dauer)&&o.dauer>=5&&o.dauer<=600,'Dauer von 5 bis 600 Minuten angeben.');
    if(has('frist')&&o.frist!=='')check(validDay(o.frist),'Ungültige Frist.');
    if(has('langeweile'))check(Number.isInteger(o.langeweile)&&o.langeweile>=0&&o.langeweile<=7,'Langeweile muss zwischen 0 und 7 liegen.');
    if(has('projekt'))o.projekt=text(o.projekt,80);
    if(has('wiederholen'))check(['taeglich','werktags','woechentlich','zweiwoechentlich','monatlich'].includes(o.wiederholen),'Unbekannte Wiederholung.');
    if(has('schritte'))check(Array.isArray(o.schritte)&&o.schritte.length<=15&&o.schritte.every(t=>text(t,200)),'Erwarte bis zu 15 Schritte.');
    const item=newTask?{erledigt:false,auftrag:q,gelernt:0,langeweile:3}:{...plan.aufgaben[id]};
    const day=plan.zeitstrahl[o.tag||item.tag||today];
    if(has('fenster')&&o.fenster!==null)check(day?.fenster.some(w=>w.nr===o.fenster),'Arbeitsfenster ist im Zeitstrahl nicht verfügbar.');
    if(has('start')&&o.start!==''){
      const w=day?.fenster.find(w=>w.von<=o.start&&w.bis>o.start);
      check(validTime(o.start)&&w&&(!o.fenster||o.fenster===w.nr)&&o.start<day.abschaltzeit,'Start liegt außerhalb des Arbeitsfensters.');
      o.fenster=w.nr;
    }
    for(const k of [...edit,'wiederholen'])if(has(k)){if(o[k]===null||o[k]==='')delete item[k];else item[k]=o[k];}
    if(has('schritte'))item.schritte=o.schritte.map(t=>({text:text(t,200),erledigt:false}));
    if(['tag','dauer','fenster','start'].some(has)){delete item.von;delete item.bis;item.neuPlanen=true;}
    delta.tasks[id]=item;
  }
  const msg={neu:'Aufgabe angelegt.',aendern:'Aufgabe geändert.',loeschen:'Aufgabe gelöscht.',erledigt:'Aufgabe erledigt.',offen:'Aufgabe geöffnet.',termin:'Termin angelegt.'};
  return {command:o,result:{ok:true,id,text:msg[tu]}};
}
