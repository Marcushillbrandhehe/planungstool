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
function portDialog(){
  const level=portLevel(),p=PORT[level],need=p.price-stBalance(),open=portOpen();
  const buy=!open?'<button class="btn pri" data-act="c-land">Stadt erweitern</button>':
    p.price?'<button class="btn pri" data-act="c-port-buy" data-level="'+level+'"'+(need>0?' disabled':'')+'>'+p.action+' · '+tsd(p.price)+' '+STDAY+'</button>':'';
  dlg('<p class="kick">Hafen · '+esc(stBoard().n)+'</p><h2 id="dlg-h">'+p.name+'</h2>'+
    '<svg class="port-picture" aria-hidden="true" viewBox="-58 -199 352 271">'+portScene(stQ0(gsK(),gsSea()),'preview')+'</svg>'+
    '<p>'+(open?p.info:'Der Hafen öffnet nach zwei Käufen von „Mehr Fläche“. Du hast '+portExpansions()+' von 2 Erweiterungen gekauft. Fläche für neue Mitglieder zählt separat.')+'</p>'+
    (open&&p.price?'<p class="small">'+(need>0?'Dir fehlen noch '+tsd(need)+' Freundschaftstaler.':'Stadtkasse · '+tsd(stBalance())+' Freundschaftstaler')+'</p>':'')+
    (level===3&&open&&!gsCalm()&&portTrip?'<p class="small">Folge den Bewohnern von zu Hause zum Konzert und zurück. Ziehe die Karte, um die Kamerafahrt zu beenden.</p>':'')+
    '<div class="dacts">'+buy+(level===3&&open&&!gsCalm()&&portTrip?'<button class="btn pri" data-act="c-concert">Ausflug begleiten</button>':'')+'<button class="btn ghost" data-act="close">Zur Karte</button></div>');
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
  return (x>-27&&x<94&&y<9&&y>-91) || (portLevel()>=2&&x>-52&&x<5&&y>-155&&y<-62) ||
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
