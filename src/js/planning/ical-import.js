// Eine Datei wird zu einem eigenen Kalender. Nur die benötigten Felder
// werden gespeichert, ohne Beschreibungen, E-Mail-Adressen oder Anhänge.
const ICS_COLORS=['#087e71','#7246bd','#bc4820','#bc3767','#3365c8','#58751c'];
const icsColor=c=>/^#[a-f0-9]{6}$/i.test(c)?c:ICS_COLORS[0];
const icsCalendars=()=>S.calendars||[];
const icsFind=id=>icsCalendars().find(c=>c.id===id);
const icsKey=(k,s,e,t)=>k+'|'+s+'|'+e+'|'+t.trim().replace(/\s+/g,' ').toLocaleLowerCase('de');
const icsName=n=>String(n||'').trim().replace(/\s+/g,' ').slice(0,55);
function icsNormalize(list){
  const out=[],seen=new Set();
  for(const c of Array.isArray(list)?list:[]){
    if(!c||!Array.isArray(c.rows)||!icsName(c.name)||!c.id||!/^[a-z0-9]{1,20}$/i.test(c.id)||seen.has(c.id))continue;
    const rows=[];
    for(const a of c.rows){
      if(!Array.isArray(a))continue;
      const [d,s,e,t,r]=a;
      if(!okDay(d)||typeof t!=='string'||!t.trim())continue;
      if(!(s===''&&e==='')&&!(calT(s)&&(calT(e)||e==='24:00')&&s<e))continue;
      rows.push([d,s,e,t.slice(0,80),r?1:0]);
    }
    if(!rows.length)continue;
    seen.add(c.id);
    out.push({id:c.id,name:icsName(c.name),color:icsColor(c.color),hidden:!!c.hidden,created:okDay(c.created)?c.created:today(),rows});
  }
  return out;
}
function icsIndex(){
  const days=new Map();
  for(const source of icsCalendars()){
    if(source.hidden)continue;
    source.rows.forEach(([d,s,e,t,series],n)=>{
      if(!days.has(d))days.set(d,[]);
      days.get(d).push({id:'ics-'+source.id+'-'+n,t,d,s,e,series,source,c:source.created});
    });
  }
  return days;
}
function icsAppend(day,manual){
  const incoming=calMemo.imports.get(day);
  if(!incoming)return manual;
  const seen=new Set(manual.map(e=>icsKey(day,e.s,e.e,e.t)));
  for(const ev of incoming){
    const key=icsKey(day,ev.s,ev.e,ev.t);
    if(!seen.has(key)){manual.push(ev);seen.add(key);}
  }
  return manual;
}
function icsUnique(rows,replace){
  const keys=new Set(),out=[];
  for(const c of icsCalendars())if(c!==replace)for(const a of c.rows)keys.add(icsKey(...a));
  const checked=new Set();
  for(const a of rows){
    if(!checked.has(a[0])){
      checked.add(a[0]);
      for(const e of calOn(a[0]))if(!e.source)keys.add(icsKey(a[0],e.s,e.e,e.t));
    }
    const key=icsKey(...a);
    if(keys.has(key))continue;
    keys.add(key);out.push(a);
  }
  return out.sort(([d,s],[k,t])=>d.localeCompare(k)||s.localeCompare(t));
}
const icsStyle=e=>e.source?' style="--ics:'+e.source.color+'" data-ics="1"':'';
function icsDetails(id){
  const [,key,n]=id.split('-'),c=icsFind(key),a=c?.rows[n];if(!a)return;
  const [d,s,e,t,r]=a;
  dlg('<p class="kick">'+esc(c.name)+'</p><h2 id="dlg-h">'+esc(t)+'</h2><p>'+esc(dLong(d))+', '+calTime({s,e})+(r?' · Serientermin':'')+'</p>'+
    '<p class="small">Ändere diesen Termin im ursprünglichen Kalender und ersetze die Datei in PlayDo.</p><div class="dacts"><button class="btn pri" data-act="close">Schließen</button></div>');
}
function icsCard(){
  const list=icsCalendars();
  return '<section class="card ics-card" aria-labelledby="ics-h"><div class="ics-head"><h2 id="ics-h">Meine Kalender</h2>'+
    '<button type="button" class="btn pri" data-act="ics-add">'+CALI+' Kalender importieren</button></div>'+
    (list.length?'<ul class="ics-list">'+list.map(c=>'<li style="--ics:'+c.color+'">'+
      '<button class="ics-toggle" type="button" aria-pressed="'+!c.hidden+'" data-act="ics-toggle" data-c="'+c.id+'" title="'+(c.hidden?'Einblenden':'Ausblenden')+'">'+
      '<span class="ics-mark" aria-hidden="true">'+(c.hidden?'':'✓')+'</span><span>'+esc(c.name)+'</span><small>'+(c.hidden?'Ausgeblendet':c.rows.length+' '+(c.rows.length===1?'Eintrag':'Einträge'))+'</small></button>'+
      '<button type="button" class="link" data-act="ics-edit" data-c="'+c.id+'">Verwalten<span class="vh"> '+esc(c.name)+'</span></button></li>').join('')+
      '</ul><p class="small mute">Ausgeblendete Kalender lassen deine Lernzeit frei.</p>':'')+
    '<details class="ics-help"'+(document.getElementById('ics-help')?.open?' open':'')+' id="ics-help"><summary>Wie bekomme ich eine .ics-Datei?</summary>'+
    '<p>Eine .ics-Datei ist eine Kopie deiner Termine. Suche im Kalender nach „Exportieren“, „iCal“ oder „ICS“.</p>'+
    '<h3>Windows und Mac</h3><ul>'+
    '<li><b>Google Kalender</b> im Browser öffnen. Unter „Meine Kalender“ beim Kalender auf ⋮ klicken und „Einstellungen und Freigabe“ → „Kalender exportieren“ wählen. Eine ZIP-Datei zuerst entpacken.</li>'+
    '<li><b>Apple Kalender am Mac</b> öffnen, links den Kalender auswählen und „Ablage“ → „Exportieren“ → „Exportieren“ wählen. Speichere die .ics-Datei.</li>'+
    '<li><b>Klassisches Outlook für Windows</b> öffnen, Kalender auswählen und „Datei“ → „Kalender speichern“ wählen. Unter „Weitere Optionen“ den Zeitraum einstellen. Fehlt der Menüpunkt im neuen Outlook, nutze die klassische Version, falls verfügbar.</li>'+
    '<li><b>Uni-Kalender</b> im Browser öffnen. Im Stundenplan nach „iCal“, „ICS“ oder „Kalender exportieren“ suchen und die Datei herunterladen. Ein Abo-Link allein reicht hier nicht.</li></ul>'+
    '<h3>iPhone und Android</h3><p>Speichere die .ics-Datei aus deinem Uni-Portal, einer E-Mail oder der Cloud in „Dateien“ oder „Downloads“. Die Google-Kalender-App bietet keinen Export. Falls deine App keinen Export hat, erstelle die Datei am Computer und übertrage sie zum Beispiel per iCloud Drive oder Google Drive.</p>'+
    '<h3>In PlayDo importieren</h3><p>Wähle „Kalender importieren“ → „Datei auswählen“. Öffne die .ics-Datei, prüfe Zeitraum und Vorschau, wähle eine Farbe und tippe auf „Importieren“.</p>'+
    '<p>Änderungen kommen nicht automatisch an. Über „Verwalten“ → „Datei ersetzen“ kannst du eine neue Kopie einlesen.</p>'+
    '<p class="small">Anleitungen von <a href="https://support.google.com/calendar/answer/37111?hl=de" target="_blank" rel="noopener noreferrer">Google</a>, <a href="https://support.apple.com/de-de/108306" target="_blank" rel="noopener noreferrer">Apple</a> und <a href="https://support.microsoft.com/de-de/outlook/export-an-outlook-calendar-to-google-calendar" target="_blank" rel="noopener noreferrer">Microsoft</a></p></details></section>';
}
let icsDraft=null;
function icsFields(name,color){
  return '<div class="ics-fields"><label>Name<input id="ics-name" type="text" maxlength="55" placeholder="z. B. Uni" value="'+esc(name)+'"></label>'+
    '<label>Farbe<input type="color" id="ics-color" value="'+color+'"></label></div>';
}
function icsStart(c){
  const from=addMon(today(),-12),to=addMon(today(),24);
  icsDraft={state:S,replace:c,version:0};
  dlg('<div class="ics-modal"><h2 id="dlg-h">'+(c?'Datei ersetzen':'Kalender importieren')+'</h2>'+
    '<p class="small">'+(c?'Nach Bestätigung werden alle bisherigen Einträge von „'+esc(c.name)+'“ durch diese Vorschau ersetzt.':'Wähle eine .ics-Datei aus. PlayDo liest sie auf deinem Gerät und zeigt dir vor dem Speichern eine Vorschau.')+'</p>'+
    '<label class="ics-file"><span id="ics-filename">Datei auswählen</span><input aria-label="Datei auswählen" id="ics-file" type="file" accept=".ics,text/calendar"></label>'+
    '<div class="ics-dates"><label>Von<input type="date" id="ics-from" value="'+from+'"></label><label>Bis einschließlich<input type="date" id="ics-to" value="'+to+'"></label></div>'+
    '<p class="small mute">Auch Serientermine werden nur für diesen Zeitraum übernommen.</p>'+
    '<div id="ics-inputs" hidden>'+icsFields(c?.name||'',c?.color||ICS_COLORS[icsCalendars().length%ICS_COLORS.length])+'</div>'+
    '<div id="ics-preview" role="status"></div><p class="small mute">Sichtbare Termine blockieren Lernzeit. Mit Konto werden die übernommenen Termine synchronisiert.</p>'+
    '<div class="dacts"><button class="btn pri" data-act="ics-save" id="ics-save" disabled>'+(c?'Kalender ersetzen':'Importieren')+'</button><button class="btn ghost" data-act="close">Abbrechen</button></div></div>');
}
async function icsPreview(file){
  const draft=icsDraft,box=g$('ics-preview'),button=g$('ics-save');
  if(!draft||!box)return;
  if(file){
    draft.file=file;g$('ics-filename').textContent=file.name;
    if(!draft.replace)g$('ics-name').value='';
  }
  file=draft.file;
  if(!file)return;
  const from=g$('ics-from').value,to=g$('ics-to').value,version=++draft.version;
  draft.rows=null;button.disabled=true;
  if(!okDay(from)||!okDay(to)||from>to){box.textContent='Wähle einen gültigen Zeitraum.';return;}
  if(!/\.ics$/i.test(file.name)){box.textContent='Bitte wähle eine .ics-Datei. ZIP-Dateien zuerst entpacken.';return;}
  if(file.size>5*1024*1024){box.textContent='Die Datei ist größer als 5 MB. Exportiere einen kürzeren Zeitraum.';return;}
  box.textContent='Termine werden gelesen …';
  try{
    const result=await icsParse({text:await file.text(),from,to});
    if(icsDraft!==draft||version!==draft.version)return;
    const rows=icsUnique(result.rows,draft.replace),dups=result.duplicates+result.rows.length-rows.length;
    const count=rows.filter(a=>a[4]).length;
    const name=g$('ics-name');
    if(!name.value)name.value=icsName(result.name||file.name.replace(/\.ics$/i,''))||'Mein Kalender';
    g$('ics-inputs').hidden=false;
    draft.rows=rows;
    box.innerHTML='<strong>'+(rows.length?rows.length+(rows.length===1?' Eintrag':' Einträge')+(count?' · davon '+count+' aus Serien':''):dups?'Keine neuen Termine':'Keine Termine im gewählten Zeitraum')+'</strong>'+
      (dups?'<p>'+dups+(dups===1?' Duplikat übersprungen.':' Duplikate übersprungen.')+'</p>':'')+
      (result.skipped?'<p>'+result.skipped+' Einträge konnten nicht gelesen werden. Prüfe Zeitangaben und Zeitzonen.</p>':'')+
      (rows.length?'<ul>'+rows.slice(0,100).map(([k,s,e,t,r])=>'<li><span>'+k.split('-').reverse().join('.')+' · '+calTime({s,e})+(r?' · Serie':'')+'</span>'+esc(t)+'</li>').join('')+'</ul>':'')+
      (rows.length>100?'<p>Die Vorschau zeigt die ersten 100 Einträge.</p>':'');
    button.disabled=!rows.length;
  }catch(err){
    if(icsDraft===draft&&version===draft.version)box.textContent=err.message==='limit'?'Zu viele Wiederholungen. Wähle einen kürzeren Zeitraum oder eine kleinere Datei.':'Die Datei konnte nicht gelesen werden. Exportiere den Kalender erneut als .ics-Datei.';
  }
}
function icsCommit(list,message){
  if(new Blob([JSON.stringify({...S,calendars:list})]).size>940000&&JSON.stringify(list).length>JSON.stringify(icsCalendars()).length){
    toast('Nicht genug Platz. Wähle einen kürzeren Zeitraum.');return;
  }
  S.calendars=list;calV++;closeDlg();save();render();toast(message);
}
function icsAction(b){
  const act=b.dataset.act,list=icsCalendars(),c=icsFind(b.dataset.c);
  if(act==='ics-add')return icsStart();
  if(act==='ics-save'){
    const draft=icsDraft;
    if(!draft?.rows?.length)return;
    if(draft.state!==S||draft.replace&&!list.includes(draft.replace)){closeDlg();toast('Der Kalender hat sich geändert. Bitte öffne die Vorschau erneut.');return;}
    const name=icsName(g$('ics-name').value),color=icsColor(g$('ics-color').value);
    if(!name){g$('ics-name').focus();return toast('Gib dem Kalender einen Namen.');}
    const rows=icsUnique(draft.rows,draft.replace);
    if(rows.length!==draft.rows.length)return icsPreview();
    const source={id:draft.replace?.id||uid(),name,color,hidden:draft.replace?.hidden||false,created:today(),rows};
    return icsCommit(draft.replace?list.map(item=>item===draft.replace?source:item):[...list,source],name+' gespeichert.');
  }
  if(!c)return;
  const key=' data-c="'+c.id+'"';
  if(act==='ics-toggle'){
    c.hidden=!c.hidden;calV++;save();render();
    document.querySelector('[data-act="ics-toggle"][data-c="'+c.id+'"]')?.focus({preventScroll:true});
  }else if(act==='ics-edit'){
    dlg('<div class="ics-modal"><h2 id="dlg-h">Kalender verwalten</h2>'+icsFields(c.name,c.color)+
      '<div class="dacts"><button class="btn pri" data-act="ics-update"'+key+'>Speichern</button><button class="btn ghost" data-act="close">Abbrechen</button></div>'+
      '<div class="ics-more"><button class="link" data-act="ics-replace"'+key+'>Datei ersetzen</button><button class="link" data-act="ics-remove"'+key+'>Kalender entfernen</button></div></div>');
  }else if(act==='ics-update'){
    const name=icsName(g$('ics-name').value);
    if(!name)return toast('Gib dem Kalender einen Namen.');
    icsCommit(list.map(item=>item===c?{...c,name,color:icsColor(g$('ics-color').value)}:item),'Kalender geändert.');
  }else if(act==='ics-replace')icsStart(c);
  else if(act==='ics-remove')dlg('<h2 id="dlg-h">Kalender entfernen?</h2><p>Alle Einträge von „'+esc(c.name)+'“ werden aus PlayDo entfernt. Deine Originaldatei bleibt erhalten.</p><div class="dacts"><button class="btn ghost" data-act="close">Abbrechen</button><button class="btn pri" data-act="ics-delete"'+key+'>Entfernen</button></div>');
  else if(act==='ics-delete')icsCommit(list.filter(item=>item!==c),'Kalender entfernt.');
}
