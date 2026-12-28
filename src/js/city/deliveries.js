// Zeichnungen im ursprünglichen Maßstab zentriert auf einem Feld.
function stMiniTech(it,K,r) {
  const scale=it.scale, x=50-it.artW*50*scale, y=50-it.artH*50*scale;
  const T=tkK(K);
  let detail='';
  if(it.id==='t12'&&!K.W){
    for(let i=0;i<6;i++)detail+=T.o(29+i*8,50,45,'<circle class="st-mist" style="animation-delay:-'+i*.27+'s" r="1.5" fill="#ffffff"/>');
  }
  if(it.id==='t13')detail='<g class="st-locker">'+K.L(51,60,58.8,15,25,'rgb(255,200,76)')+'</g>';
  if(it.id==='t34'||it.id==='t42')detail='<g class="st-scan">'+T.ri(50,50,16,30,TKC.c,1.3)+'</g>';
  if(it.id==='t21'||it.id==='t35'||it.id==='t51'){
    for(let i=0;i<3;i++)detail+=T.o(it.artW*50,it.artH*50,24,'<g class="st-scan" style="animation-delay:-'+i*.78+'s">'+gL('M-3 -2 0 -5 3 -2',TKC.g,1.4)+'</g>');
  }
  return '<g transform="translate('+sP(x,y)+') scale('+scale+')">'+STD[it.id](K,'',r)+detail+'</g>';
}
// Routen hängen an den Koordinaten der wirklich platzierten Gebäude.
// Hinflug mit Nutzlast, Übergabe, Rückflug ohne Paket. Kein zusätzlicher Timer.
function stFlights(skip=-1) {
  if(gsCalm())return '';
  const sites=stBoard().p.filter((e,i)=>i!==skip), ports=sites.filter(e=>e[0]==='t31');
  if(!ports.length)return '';
  const targets=sites.filter(e=>stIt(e[0]).hof || ['wohnen','stadt','nacht'].includes(stIt(e[0]).g));
  const point=e=>{
    const it=stIt(e[0]),[w,h]=stWh(it,e[3]),x=(e[1]+w/2)*100,y=(e[2]+h/2)*100;
    return [stX(x,y),stY(x,y)];
  };
  const routes=[];
  for(const port of ports.slice(0,6)){
    const [x,y]=point(port),base=y-19;
    const distance=e=>{const [a,b]=point(e);return Math.hypot(a-x,b-y);};
    const sorted=targets.slice().sort((a,b)=>distance(a)-distance(b));
    const stops=[...sorted.filter(e=>['postamt','klinik','bib'].includes(e[0])),...sorted.filter(e=>stIt(e[0]).hof),...sorted];
    const unique=[...new Set(stops)].slice(0,4);
    if(!unique.length)continue;
    for(let i=0;i<unique.length;i++){
      const e=unique[i],[a,b]=point(e),roof=b-Math.max(13,stZ(e[0],stLv(e))*.31);
      const duration=unique.length*10, offset=-((unique.length-i)*10+ports.indexOf(port)*1.3);
      const skyline=Math.max(-74,Math.min(base,roof)-36);
      const cycle=' dur="'+duration+'s" begin="'+offset+'s" repeatCount="indefinite"';
      const keys=times=>times.map(t=>t/duration).join(';')+';1';
      const dx=gn(a-x),dy=gn(roof-base),high=gn(skyline-base);
      const fly='<animateTransform attributeName="transform" type="translate"'+cycle+
        ' keyTimes="'+keys([0,.9,1.5,3.8,4.6,5.6,6.6,8.6,9.5])+'" values="0 0;0 '+high+';'+dx*.08+' '+high+';'+dx+' '+high+';'+dx+' '+dy+';'+dx+' '+dy+';'+dx+' '+high+';0 '+high+';0 0;0 0"/>';
      const show=(start,end)=>'<animate attributeName="opacity" calcMode="discrete"'+cycle+' keyTimes="'+keys([0,start,end])+'" values="0;1;0;0"/>';
      const parcel=gP('M-4 4 0 2 4 4 4 9 0 11 -4 9Z','#cf7835')+gP('M-4 4 0 6 4 4 0 2Z','#ffcb76')+gL('M-2 3 2 5V10','#fff0b0',1.25);
      const body=gL('M-7 -2 7 1M-7 1 7 -2','#30435a',1.6)+gR(-4,-2.5,8,5,'#fff9ed',' rx="2.2" stroke="#324960" stroke-width=".7"')+
        gC(0,.1,1.2,i%2?'#ff7b32':'#06b5b4')+[-7,7].map(xx=>gL('M'+xx+' 0v-3','#253955',1)+
          '<g class="st-blade">'+gE(xx,-3,4,1.1,'#c7eafa',' stroke="#33546e" stroke-width=".5"')+'</g>').join('');
      routes.push('<g transform="translate('+gn(x)+' '+gn(base)+')"><g class="st-route" opacity="0">'+fly+show(.01,9.6)+
        '<g>'+show(.01,5)+parcel+'</g>'+body+'</g></g><g transform="translate('+gn(a)+' '+gn(roof)+')" opacity="0">'+
        show(5,7.8)+parcel+gL('M-3 -2 0 1 5 -5','rgb(99,255,164)',2)+'</g>');
    }
  }
  return routes.join('');
}
