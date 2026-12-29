// Die Küste folgt der nordöstlichen Stadtgrenze. Ein neuer Wohnplatz
// vergrößert die Karte ebenfalls, zählt aber nicht als gekaufter Ausbau.
const portExpansions=(board=stBoard())=>Math.max(0,((board.z||STN0)-STN0)/2-(board.districts||0));
const portOpen=(board=stBoard())=>portExpansions(board)>=2;
const portLevel=()=>stBoard().port||0;
const PORT=[
  {name:'Alter Steg',action:'Hafen reparieren',done:'Hafen repariert',price:120,
    info:'Ersetze die morschen Planken und richte den Anleger wieder her.'},
  {name:'Anleger',action:'Fährhafen ausbauen',done:'Fährhafen ausgebaut',price:240,
    info:'Baue ein Fährhaus und einen Leuchtturm. Danach kannst du vor der Küste eine Konzertinsel anlegen.'},
  {name:'Fährhafen',action:'Philharmonie bauen',done:'Inselphilharmonie gebaut',price:500,
    info:'Schütte eine Insel auf und baue die Philharmonie. Eine Fähre bringt deine Bewohner zum Konzert und wieder zurück.'},
  {name:'Inselphilharmonie',info:'Die Fähre pendelt zwischen dem Fährhaus und der Konzertinsel. Abends leuchtet die gläserne Wellenfront.'}
];
const portAnchor=()=>[16*STN+58,8.8*STN-64];
const portIcon=()=>LI('<circle cx="12" cy="5" r="2.6"/><path d="M12 8v13M7 11h10M3 15c1 4 5 6 9 6s8-2 9-6M3 18v-4l4 1m10 0 4-1v4"/>');
function portTile(){
  const p=PORT[portLevel()];
  return '<button type="button" class="gstile port-tile" data-act="c-port"><span class="gsth">'+portIcon()+'</span><b>Hafen</b><span class="gst">'+(portOpen()?p.name:'Mehr Fläche')+'</span></button>';
}
function portDialog(tab='main'){
  const level=portLevel(),open=portOpen(),q=stQ0(gsK(),gsSea());
  const options=Object.keys(PORT_KIT).filter(k=>open&&level>=PORT_KIT[k].requires);
  const part=options.includes(tab)?tab:null,rank=part?portRank(part):level;
  const kit=PORT_KIT[part],levels=kit?.levels||PORT,now=levels[rank],next=levels[rank+1];
  const preview=part&&next?rank+1:rank,feature=levels[preview];
  const price=part?next?.price:now.price,need=price-stBalance();
  const tabs=options.length?'<div class="port-tabs" role="group" aria-label="Hafenbereiche">'+['main',...options].map(k=>
    '<button type="button" data-act="c-marina" data-part="'+k+'" aria-pressed="'+(k===(part||'main'))+'">'+
    (k==='main'?'Hafen':PORT_KIT[k].title+' <small>'+portRank(k)+'/3</small>')+'</button>').join('')+'</div>':'';
  const picture=part?portDetail(q,part,preview):'<svg class="port-picture" aria-hidden="true" viewBox="'+(level>=2?'-62 -201 362 257':'-75 -116 210 163')+'">'+portScene(q,'preview')+'</svg>';
  const badge=part?(next?'Vorschau · Stufe '+preview:'Maximal ausgebaut'):(open?'Stufe '+rank+' von 3':'Gesperrt');
  const info=!open?'Für den Hafen brauchst du zwei Käufe von „Mehr Fläche“. Bisher hast du '+portExpansions()+' von 2 gekauft. Neue Mitglieder zählen separat.':
    part?(feature.info+(part==='ferry'?' Überfahrt in '+String(portDuration(preview)).replace('.',',')+' Sekunden.':'')):now.info;
  const watching=level===3&&open&&!part&&!gsCalm()&&portTrip;
  const buy=!open?'<button class="btn pri" data-act="c-land">Stadt erweitern</button>':
    price?'<button class="btn pri" data-act="'+(part?'c-upgrade-port':'c-port-buy')+'" data-part="'+(part||'')+'" data-level="'+rank+'"'+(need>0?' disabled':'')+'>'+
      (part?'Ausbauen':now.action)+' · '+tsd(price)+' '+STDAY+'</button>':'';
  dlg('<div class="port-panel"><div class="port-caption"><b>'+portIcon()+esc(stBoard().n)+'</b><span title="Freundschaftstaler in der Stadtkasse">'+STDAY+tsd(stBalance())+'</span></div>'+
    '<h2 id="dlg-h">'+feature.name+'</h2>'+tabs+
    '<div class="port-art">'+picture+'<span>'+badge+'</span></div>'+
    (part&&next?'<p class="port-current">Aktuell · '+now.name+'</p>':'')+'<p>'+info+'</p>'+
    (open&&need>0?'<p class="port-lack">Es fehlen noch '+tsd(need)+' Freundschaftstaler.</p>':'')+
    (watching?'<p class="small mute">Ziehe die Karte, um die Kamerafahrt zu beenden.</p>':'')+
    '<div class="dacts">'+buy+(watching?'<button class="btn pri" data-act="c-concert">Ausflug begleiten</button>':'')+
      '<button class="btn ghost" data-act="close">Zur Karte</button></div></div>');
}
function portBuy(level){
  const step=PORT[level];
  if(!portOpen()||!step?.price||portLevel()!==level)return portDialog();
  if(cityShared())return citySend('port',level);
  if(stBalance()<step.price)return portDialog();
  stBook(-step.price,step.done);
  stBoard().port=level+1;
  closeDlg();save();portFocus();toast(step.done+'.');
}
function portHit(f){
  if(!f)return false;
  const [a,b]=portAnchor(),x=stX(f[0]*100,f[1]*100)-a,y=stY(f[0]*100,f[1]*100)-b;
  return (x>-27&&x<94&&y<9&&y>-100) || (portLevel()===3&&x>=50&&x<162&&y>=-65&&y<=-10) || (portLevel()>=2&&x>-52&&x<5&&y>-155&&y<-62) ||
    (portLevel()>=2&&x>18&&x<74&&y>=-8&&y<=42) ||
    (portLevel()>=2&&x>117&&x<290&&y>-191&&y<-34);
}
function portFocus(){
  if(!portOpen())return;
  stCancelZoom();stClear();if(ui.fs)fsShop(false);
  ui.sz=true;ui.sxy=null;ui.portFocus=true;
  const v=stVw();
  if(v)ui.szk=Math.max(1.3,Math.min(v.p.clientWidth/387,v.p.clientHeight/310)*stK()/v.u);
  render();
}
function portVisit(){
  tripRelease();
  if(ui.fs&&ui.fso)fsShop(false);
  if(portOpen())portFocus();
  portDialog();
}
function portLayer(q){
  const [a,b]=portAnchor();
  return '<g transform="translate('+gn(a)+' '+gn(b)+')">'+portDunes(q)+portScene(q,'map')+'</g>';
}
