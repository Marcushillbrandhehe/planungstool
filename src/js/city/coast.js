// Projektion in Bildkoordinaten, relativ zum Fuß des Stegs.
const portAt=(x,y,s,k=1)=>'<g transform="translate('+gn(x)+' '+gn(y)+') scale('+k+')">'+s+'</g>';
function portScene(q,key){
  const level=portLevel(),d=portAnchor()[0],lit=q.lit,animate=!gsCalm()&&key==='map',r=gRnd(822);
  const grad=(id,colors,x=0,y=1)=>'<linearGradient id="port-'+key+id+'" x2="'+x+'" y2="'+y+'">'+
    colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  const paint=id=>'url(#port-'+key+id+')';
  let s='<defs>'+grad('sea',lit?['#132957','#24528a','#328492']:['#126cb5','#1eaccd','#41cacc'],.35,.9)+
    grad('glass',lit?['#172545','#34618c','#94b6ce','#31436c','#17273e']:['#4681a3','#96c7dd','#eef7f7','#76a1b3','#366277','#172e42'],.24,.91)+
    grad('metal',lit?['#84acd5','#e7f2fe','#84a4c4','#425880']:['#bed1d9','#ffffff','#e1e9ed','#9eb5bf'],.12,1)+
    grad('pane',lit?['#23425c','#10203a','#406081','#102742']:['#172d44','#467491','#b2d8e6','#457994','#24405c','#10263a'],.52,.79)+'</defs>';
  // Auslaufende Landzunge, trockenes und nasses Sandband, zwei Schaumkanten.
  const shore='M'+gn(-d+36)+' -6000 L'+gn(-d+42)+' '+gn(-.55*d-280)+' C'+gn(-d+80)+' '+gn(-.55*d-207)+' '+gn(-d-24)+' '+gn(-.55*d-192)+' '+gn(-d+5)+' '+gn(-.55*d-85)+' Q'+gn(-d+5)+' '+gn(-.55*d-20)+' '+gn(-d+76)+' '+gn(-.55*d+20)+
    ' C-101 -75 -36 -16 -4 -13 C54 -8 75 37 151 56 S253 134 342 156 L12000 6550 V-6000Z';
  s+=gsTint(gP(shore,'#d7bd85')+gP(shore,'#ffe2a1',' transform="translate(2 -4)"')+
    gP(shore,'#e6bb76',' transform="translate(6 -25)"')+gP(shore,'#fff5d5',' transform="translate(8 -30)"'),q.k);
  const edge='L'+gn(-d+61)+' '+gn(-.55*d-280)+' C'+gn(-d+99)+' '+gn(-.55*d-207)+' '+gn(-d-5)+' '+gn(-.55*d-192)+' '+gn(-d+24)+' '+gn(-.55*d-100)+' Q'+gn(-d+22)+' '+gn(-.55*d-45)+' '+gn(-d+75)+' '+gn(-.55*d-16)+
    ' C-98 -112 -43 -50 -3 -48 C70 -44 86 13 154 20 S253 102 342 120 ';
  const sea='M'+gn(-d+55)+' -6000 '+edge+'L12000 6510 V-6000Z';
  // Nur die offene Wasserlinie braucht Schaum, nicht die weit außerhalb
  // liegenden Kanten der geschlossenen Meeresfläche.
  const extent=Math.ceil(STV[0]+420);
  const surf='M'+gn(-d+60)+' -'+extent+' '+edge+'L'+extent+' '+gn(120+(extent-342)*6390/11658);
  s+=gP(sea,lit?'#4b98ac':'#8de6d7')+gP(sea,lit?'#306f97':'#43c9cf',' transform="translate(9 -14)"')+
    '<defs><linearGradient gradientUnits="userSpaceOnUse" id="port-'+key+'deep" href="#port-'+key+'sea" x1="180" y1="-240" x2="95" y2="0"/></defs>'+
    gP(sea,paint('deep'),' transform="translate(18 -35)"');
  for(let i=0;i<3;i++){
    const motion=animate?' class="port-surf" style="animation-delay:-'+(i*2)+'s"':'';
    s+='<g opacity=".65" transform="translate('+(5*i)+' '+(-i*11)+')">'+
      gL(surf,'#efffff',i?1.1:2.1,motion+' stroke-dasharray="'+(i?'14 9 23 5 4 8':'33 2 21 3')+'"')+'</g>';
  }
  let ripple='';
  for(let i=0;i<Math.max(145,STN*6);i++){
    const x=-d+52+r()*(d+Math.max(460,d*1.6)),y=.55*x-54-r()*Math.max(280,d*1.4);
    if(y<-.55*d-120||x>d*1.6+200)continue;
    ripple+='M'+gn(x)+' '+gn(y)+'q3 1 5 0t'+gn(2+r()*9)+' 0';
  }
  s+='<g opacity=".45"'+(animate?' class="port-ripples"':'')+'>'+gL(ripple,'#bbfaff',1.25)+'</g>';
  let sand='';
  for(let i=0;i<74;i++){
    const x=-d+72+r()*(d+240),y=.55*x-21-r()*12;
    sand+=gE(x,y,1+r()*1.7,.7,i%3?'#fff1c0':'#ddac67');
  }
  for(const [x,y,col] of [[-72,-60,'#ef6854'],[-110,-80,'#159f9f'],[101,27,'#ed7052'],[133,41,'#178bce']]){
    sand+=portAt(x,y,gE(-3,1,11,4,'#a8754a',gO(.35))+gP('M3 3l6 -4 10 5 -6 4Z','#fff7db')+
      gL('M7 3l7 3',col,3)+gL('M0 0v-13','#995b40',1.5)+gE(0,-12,11,5,'#fff7dd')+
      gP('M-11 -12Q-9 -18 0 -18L-4 -7Q-9 -8 -11 -12M0 -18Q10 -17 11 -12L5 -8Z',col)+gC(0,-18,1.3,'#fff6df'));
  }
  for(const [x,y,k] of [[-148,-101,.9],[-156,-100,.52],[173,65,.8],[184,69,.65],[191,71,.4],[79,20,.48],[-35,-32,.48]]){
    sand+=portAt(x,y,gP('M-10 0L-6 -9 3 -12 12 -5 11 1 3 4Z','#697e88')+gP('M-10 0L-6 -9 3 -12 4 -4Z','#bdc6bd')+gP('M4 -4L3 -12 12 -5Z','#95aaa9'),k);
  }
  s+=gsTint(sand,q.k)+portPier(q,level,animate);
  if(level===3)s+=portHall(q,paint,animate);
  if(level===2)s+=gE(202,-78,73,34,'#c0f8ef',' fill-opacity=".08" stroke="#fff9d8" stroke-width="1.6" stroke-dasharray="6 5"')+
    [[129,-78],[202,-44],[275,-78],[202,-112]].map(([x,y])=>portAt(x,y,gE(0,0,4,2,'#e85340')+gR(-1,-6,2,6,'#fff')+gC(0,-6,1.8,'#e85340'))).join('');
  if(level===3)s+=portFerry(animate,q);
  for(const [x,y,k] of [[82,-130,1],[95,-139,.75],[317,-28,.85],[-60,-129,.72]]){
    s+=portAt(x,y,gL('M-7 -3Q-2 -4 0 0Q2 -4 7 -3','#fbfeff',1.65,animate?' class="port-gull"':''),k);
  }
  return s;
}
// Küstenstreifen zwischen der letzten Häuserreihe und der Wasserlinie.
function portDunes(q){
  const [a]=portAnchor(),rng=gRnd(129),open=portOpen();
  let s='',start=54-a,end=2*a-60,trail='M-81 48C-63 63 -37 20 -16 9Q-3 5 2 -12';
  if(open)s+=gL(trail,'#b19b7b',12)+gL(trail,'#e2cb9f',10)+gL(trail,'#f9e3bc',.9,' stroke-dasharray="3 6"');
  if(open&&portLevel()>=2){
    const path='M-5 0Q7 7 15 18T35 32';
    s+=gL(path,'#b19b7b',9)+gL(path,'#e2cb9f',7.6)+gL(path,'#f9e3bc',.8,' stroke-dasharray="3 5"');
  }
  for(let i=0;i<STN*4;i++){
    const x=start+rng()*end,y=.55*x+4+rng()*71;
    if((x>0&&x<80&&y<55)||Math.abs(x+y*1.1)<24||x<-a+52||x>a-126)continue;
    const k=.48+rng()*.6;
    if(i%6===0){
      const tree=gE(1,0,13,4,'#405744',gO(.19))+gR(-1.7,-14,3.4,14,'#88593f')+
        [-4,-11,-17].map((z,j)=>{
          const w=11-j*2;
          return gP('M'+(-w)+' '+z+'l'+w+' -17 '+w+' 17q-'+w+' 5 -'+2*w+' 0Z',['#32605c','#3b7863','#609067'][j])+
            (q.win?gP('M'+(-w*.8)+' '+(z-3)+'l'+w*.8+' -14 '+w*.8+' 14q-'+w+' 3 -'+1.6*w+' 0Z','#f3fafd'):'');
        }).join('');
      s+=portAt(x,y,tree,k);
    }else s+=portAt(x,y,gE(0,0,6,2,'#746341',gO(.14))+gL('M-3 0l-2 -4m5 4 -1 -6M2 0l3 -4',q.win?'#9ca8a3':'#718b4f',1.25),k);
  }
  return gsTint(s,q.k);
}
function portLight(q,motion){
  let s=gE(0,1,27,11,'#126580',gO(.54))+gE(0,0,29,12,'none',' stroke="#c5ffff" stroke-dasharray="6 4" opacity=".8"');
  for(const [x,y,k] of [[-15,-2,1.1],[12,-2,1.3],[20,1,.65],[-21,2,.56],[-11,5,.9],[3,4,1.18],[15,5,.66]]){
    s+=portAt(x,y,gP('M-9 0L-6 -7 2 -10 9 -5 10 0 0 3Z','#445d69')+
      gP('M-9 0L-6 -7 2 -10 0 -3Z','#91a3ad')+gP('M0 -3L2 -10 9 -5 10 0Z','#627a85'),k);
  }
  s+=gE(0,-7,15,6,'#323f51')+gE(0,-9,15,6,'#d7cdb8')+
    gP('M-10 -10L-6 -48H6L10 -10Q0 -5 -10 -10','#fff6da');
  for(const z of [-17,-34]){
    const a=10+(z+10)*.105,b=a-.9;
    s+=gP('M-'+a+' '+z+'q'+a+' 4 '+a*2+' 0l-.9 -8q-'+b+' 4 -'+2*b+' 0Z','#ea503b');
  }
  s+=gP('M1 -8L1 -48H6L10 -10Q6 -8 1 -8','#282849',gO(.24))+
    gL('M-7 -13L-4.5 -46','#ffffff',.9,gO(.5))+gP('M-6 -9v-6a2 2 0 0 1 4 0v7Z','#193c50')+gR(-3,-31,2,4,'#203d58')+gR(-2,-45,2,4,'#203d58')+
    gE(0,-48,10,3.6,'#143246')+gR(-6,-60,12,11,'#ffde87')+gE(0,-60,7,2.4,'#214056')+
    gP('M-9 -60L0 -68 9 -60Q1 -56 -9 -60','#cb442c')+gL('M0 -68v-5M-6 -60v10M6 -60v10M-2 -58v10M3 -58v10','#142d45',.9)+
    gC(0,-73,1.2,'#ffc554')+gE(0,-53,10,3,'none',' stroke="#29394c" stroke-width=".8"');
  for(const x of [-10,-6,0,6,10])s+=gL('M'+x+' '+(-53+Math.sqrt(100-x*x)*.3)+'v5','#1e394c',.85);
  s=gsTint(s,q.k);
  if(q.lit)s+='<g'+(motion?' class="port-beam"':'')+'>'+gP('M0 -54L130 -74 130 -49Z','#fff2bc',gO(.22))+
    '</g>'+gC(0,-54,9,'#ffcc6f',gO(.3))+gC(0,-54,3.4,'#fff6b8');
  return portAt(-21,-79,s,1.08);
}
// Fährhaus an Land, neben dem Zugang. Die rechte Traufe bleibt
// vollständig auf der gepflasterten Fläche.
function portOffice(q){
  const pane=q.lit?'#ffcd79':'#85b9c9';
  let s=gP('M-29 -6L-6 -17 27 -3 4 11Z','#bca884')+
    gP('M-29 -8L-6 -19 27 -5 4 9Z','#e7d4b0')+
    gP('M-20 -6L1 -14 22 -6 22 0 7 6 -20 -3Z','#493b36',gO(.23))+
    gP('M-16 -23L3 -15V4L-16 -4Z','#d08a50')+
    gP('M3 -15L18 -22V-3L3 4Z','#a65735');
  for(let i=0;i<7;i++)s+=gL('M-16 '+(-5-i*2.35)+'l19 8 15 -7','#65311c',.4,gO(.5));
  s+=gP('M-16 -21L-7 -33 3 -13Z','#efa96c')+
    gP('M-11 -2L-11 -14 -5 -11.5 -5 .5Z','#1b4556')+
    gP('M-10 -13L-6 -11.5V-6L-10 -7.5Z',pane)+
    gP('M6 -13L15 -17V-9L6 -5Z',pane,' stroke="#f8eaca" stroke-width="1"')+
    gL('M10.5 -15v8M6 -9l9 -4','#fff4d8',.8)+
    gL('M-16 -20V-4L3 4V-15M3 4L18 -3V-21','#ffe7b9',1.25)+
    gP('M-8 -33L9 -41 21 -22 3 -13Z','#205066');
  for(let i=0;i<6;i++)s+=gL('M'+(-7+i*3)+' '+(-33-i*1.4)+'l11 18','#4a7983',.65);
  s+=gL('M-19 -19L-8 -33 3 -13 21 -22M-8 -33L9 -41','#fff5d5',1.8)+
    gL('M-18 -4l19 8','#74513b',1.8)+gC(-6,-5,.55,'#ffd582')+
    gP('M-13 -6L-4 -2 -8 1 -17 -3Z','#f3e4c4');
  s=gsTint(s,q.k)+gC(-7,-21,3.8,'#103d50')+gC(-7,-21,3.1,q.lit?'#ffdc94':'#fff2d6')+
    gL('M-7 -23v2l2 1','#184153',.7);
  if(q.lit)s+=gP('M-10 -13L-6 -11.5V-6L-10 -7.5Z',pane)+
    gP('M6 -13L15 -17V-9L6 -5Z',pane)+gL('M10.5 -15v8M6 -9l9 -4','#714633',.8)+
    gE(-11,0,9,3,'#ffb148',gO(.32));
  // Holzterrasse mit Laterne und Fahrplankasten neben dem Eingang.
  s+=gL('M-22 -6v-13','#174559',1.2)+gR(-24,-21,4,4,'#174559',' rx="1"')+
    gR(-23.3,-20.4,2.6,2.9,'#ffe79d')+gP('M-25 -21l3 -2 3 2Z','#1d4160')+
    gP('M-5 1l6 2v-8l-6 -2Z','#164560')+gL('M-4 -5l4 1.6m-4 .2 3 1.2m-3 .5 4 1.6','#f3e5b7',.58);
  if(q.lit)s+=gC(-22,-19,5,'#ffb242',gO(.18));
  return portAt(48,33,s,1.09);
}
function portPier(q,l,motion,rank=portRank("pier")){
  // Längs- und Querkoordinaten des durchgehenden Decks. Die letzten
  // Bohlen werden zum Anlegen breiter, ohne zweite Plattform.
  const width=u=>(l?12+rank:10)+Math.max(0,Math.min(10,.67*(u-28)));
  const at=(u,v,h=0)=>gn(2+u+v)+' '+gn(-12-.95*u+.46*v-h);
  const edge=(u,side,h=0)=>at(u,side*width(u),h);
  const outline='M'+[0,28,43,60].map(u=>edge(u,-1)).join('L')+'L'+[60,43,28,0].map(u=>edge(u,1)).join('L')+'Z';
  let s=gP(outline,'#173544',' opacity=".26" transform="translate(2 8)"');
  // Zuerst Unterkonstruktion, dann Deck, zuletzt das Geländer.
  for(const side of [-1,1]){
    for(const u of [4,16,28,43,50,59]){
      const v=side*(width(u)-2);
      s+='<g transform="translate('+at(u,v)+')">'+
        gE(0,11,3.8,1.2,'#174559',gO(.38))+gR(-1.65,0,3.3,11,'#583b30')+
        gR(-1.3,0,.85,10,'#b37a54')+gR(-1.7,7,3.4,1.4,'#342f31')+'</g>';
      if(u<28)s+=gL('M'+at(u,v,-10)+'L'+at(u+12,v,-3),'#684636',1.4);
    }
    s+=gL('M'+at(0,side*8,-2)+'L'+at(60,side*8,-2),'#683e2b',2.5);
  }
  if(l)s+=gP(outline,rank>=2?'#31486d':'#5d3523',' transform="translate(0 3)"')+gP(outline,rank>=2?'#31486d':'#9b603a',' transform="translate(0 1.7)"')+gP(outline,rank>=2?'#31486d':'#99582e');
  const wood=!l?['#876649','#b18963','#926b46']:[
    ['#bf8354','#dda96d','#ce955d','#e3b67e'],['#a96943','#bb7850','#d4945e','#c58356'],
    ['#b2d7e2','#add0de','#dae9ec','#c2dbe3'],['#3c557d','#405987','#506e9c','#4d648b']
  ][rank];
  const metal=rank>=2;
  const cut=[0,3,6,9,12,15,18,21,24,26,28,31,34,37,40,43,46,49,52,55,58,60];
  for(let i=1;i<cut.length;i++){
    if(!l&&[4,5,11,14,15,19].includes(i))continue;
    const a=cut[i-1],b=cut[i],v=width(a);
    const plank=gP('M'+edge(a,-1)+'L'+edge(a,1)+'L'+edge(b,1)+'L'+edge(b,-1)+'Z',wood[i%wood.length],
      ' stroke="'+(metal?'#344d73':'#7e4c2b')+'" stroke-width=".36"')+
      gL('M'+at(a+.4,-v+.45)+'L'+at(a+.4,v-.45),metal?'#cdf9ff':'#ffe3ab',.44,gO(.8))+
      gL('M'+at(a+1.3,-v+2)+'l'+gn(v*.81)+' '+gn(.46*v*.81),metal?'#609fbb':'#975932',.22,gO(.64))+
      [-1,1].map(side=>'<circle transform="translate('+at((a+b)/2,side*(v-1.6))+')" r=".35" fill="#573e2e"/>').join('');
    s+=!l&&i%3===0?'<g transform="rotate(-13 '+at(a,0)+')">'+plank+'</g>':plank;
  }
  if(!l){
    s+=gL('M-10 -24v9M5 -17v9','#805637',1.7)+gP('M-13 -27l20 9v6l-20 -9Z','#d4523b')+
      gL('M-9 -24v3m6 0v3m6 0v3','#fff1d2',2.7)+gL('M22 -31l5 -12 7 -5M39 -44l11 9','#68432f',1.6);
  }else{
    for(const side of [-1,1]){
      const posts=side<0?[1,12,22,28,36,43,51,60]:[1,12,22,28,34];
      for(const u of posts)s+=gL('M'+edge(u,side)+'v-6.5',rank>=2?'#31486d':'#73452d',1.55)+gL('M'+edge(u,side,6.6)+'h.55',rank>=2?'#dbfcff':'#fbe5be',1.25);
      const rail='M'+posts.map(u=>edge(u,side,6)).join('L');
      s+=gL(rail,rank>=2?'#31486d':'#865734',1.75)+gL(rail,rank>=2?'#dbfcff':'#ffe0a6',.72,' transform="translate(0 -.65)"');
      for(const u of posts.slice(1))s+=gL('M'+edge(posts[posts.indexOf(u)-1],side,3)+'L'+edge(u,side,3),rank>=2?'#dbfcff':'#e9c696',.72);
    }
    s+=gL('M'+edge(60,-1,6)+'L'+edge(60,1,6)+'v6',rank>=2?'#31486d':'#7a4930',1.5)+
      gL('M'+edge(60,-1,6.6)+'L'+edge(60,1,6.6),rank>=2?'#dbfcff':'#ffdfaa',.85)+
      gC(35,-32,3.6,'none',' stroke="#e54a31" stroke-width="2.15"')+gL('M35 -36v1.1m0 5.7v1.1','#fff',1.9);
  }
  s=gsTint(s,q.k);
  if(q.lit&&l)for(const [u,side] of [[1,-1],[1,1],[28,-1],[34,1],[60,-1],[60,1]]){
    s+='<g transform="translate('+edge(u,side,6.6)+')">'+gC(0,0,4.2,'#ffd174',gO(.23))+gC(0,0,1.2,'#ffecac')+'</g>';
  }
  if(l)s+=portFittings(q,rank,edge,at);
  if(l===3){
    // Flache Gangway zum offenen Bereich des Passagierdecks.
    s+=gP('M68 -51L75 -48 84 -39 77 -37Z','#e7e1ca',' stroke="#55677a" stroke-width=".8"')+
       gL('M69 -50l9 12M75 -48l8 9','#fbfcff',1.25);
  }
  return (l>=2?portLight(q,motion)+portOffice(q):'')+s;
}

function portHall(q,paint,animate){
  const n=q.lit, glow=n?'#ffe098':'#fff3d4',silver=n?'#bddaf9':'#f3fcff';
  let s=gE(1,7,84,38,'#0e4767',gO(.33))+gE(0,4,80,36,'#2c5064')+
    gE(0,1,80,36,'#628493')+gE(0,-1,80,36,'#d7c6a9')+gE(0,-3,78,35,'#f8e9d1')+
    gE(0,-4,74,33,n?'#485a75':'#b8c2bb')+gE(0,-4,71,31,n?'#746777':'#e6d6c3');
  for(let i=0;i<34;i++){
    const t=i*Math.PI/33;
    s+=gL('M'+gn(79*Math.cos(t))+' '+gn(35*Math.sin(t))+'v5','#294c61',.65);
  }
  s+=gP('M-65 9L-35 22 -55 35 -83 23Z','#714d3b')+gP('M-65 6L-35 19 -55 32 -83 20Z','#e5ad71');
  for(let i=0;i<8;i++)s+=gL('M'+(-82+i*2.35)+' '+(19-i*1.6)+'l26 11','#946340',.6);
  s+=gL('M-80 19l25 10 16 -10','#ffe4af',1.25);
  for(const [x,y] of [[-60,1],[-69,-5],[-58,-12],[65,-4],[58,8],[50,13]]){
    s+=portAt(x,y,gE(0,1,6,2,'#326973')+gL('M0 0v-8','#6c4638',2)+gC(0,-10,5.6,'#145e60')+gC(-2,-12,4,n?'#247879':'#47a576'));
  }
  // Zwei Glasfassaden mit gemeinsamer Gebäudeecke. Höhen über dem
  // Sockel und Dachkontur werden aus denselben Punkten projiziert.
  const rand=gRnd(146),left=-59,corner=13,right=58;
  const front=x=>x<=corner?-90+26*((x-left)/72)+23*Math.sin(Math.PI*(x-left)/72)
    :-64-25*((x-corner)/45)+18*Math.sin(Math.PI*(x-corner)/45);
  const back=x=>x< -12?-90-19*((x-left)/47)+21*Math.sin(Math.PI*(x-left)/47)
    :-109+20*((x+12)/70)+27*Math.sin(Math.PI*(x+12)/70);
  const pt=(x,y)=>gn(x)+' '+gn(y);
  const strip=(a,b,f,step=2)=>{
    const count=Math.ceil(Math.abs(b-a)/step);
    return Array.from({length:count+1},(_,i)=>{const x=a+(b-a)*i/count;return pt(x,f(x));}).join('L');
  };
  s+=gP('M-58 -11L17 14 60 -11 70 -2 23 22 -41 5Z','#213645',gO(.33));
  function face(a,b,y0,y1,bays,side){
    const floor=x=>y0+(y1-y0)*(x-a)/(b-a);
    const pos=(x,h)=>pt(x,floor(x)-h);
    function band(x,x2,h,h2){
      return 'M'+pos(x,h)+'L'+pos(x2,h)+'L'+pos(x2,h2)+'L'+pos(x,h2)+'Z';
    }
    const width=(b-a)/bays;
    // Lagerhaus aus Klinker mit tief sitzenden Fenstern und Gesims.
    s+=gP(band(a,b,0,17),n?(side?'#482c36':'#6d3940'):(side?'#783e35':'#ad5d40'));
    let courses='',windows='',sills='';
    for(let i=1;i<17;i++)courses+='M'+pos(a,i)+'L'+pos(b,i);
    for(let i=0;i<bays;i++){
      const x=a+i*width;
      for(const h of [2,9]){
        windows+=band(x+.9,x+width-.9,h,h+4.4);
        sills+='M'+pos(x+.6,h)+'L'+pos(x+width-.6,h);
        if(n&&rand()>.42)s+=gP(band(x+.9,x+width-.9,h,h+4.4),'#ffad55');
      }
    }
    s+=gL(courses,'#ffd3ae',.22,gO(.27))+gP(windows,'#172732',gO(n?.45:.9))+
      gL(sills,'#ffd4a7',.38,gO(.75))+gP(band(a,b,15,17),'#4a2d2c')+
      gP(band(a,b,16,26),side?'#162934':'#214352')+gP(band(a,b,17,23),n?'#ffbf6a':side?'#9b6645':'#e6a965');
    // Die zurückgesetzte Plaza liegt unter der auskragenden Glasfront.
    for(let i=0;i<bays;i++){
      const x=a+i*width;
      s+=gL('M'+pos(x,16)+'L'+pos(x,26),side?'#253546':'#444047',.9);
      if(i%3===0)s+=gL('M'+pos(x,17)+'L'+pos(x+width,24),'#f1dfbf',.68);
    }
    s+=gP(band(a,b,15.4,16.6),'#ebe6d5')+gL('M'+pos(a,18)+'L'+pos(b,18),glow,.5);
    // Spiegelungen einzelner Scheiben und durchgehende Geschossbänder.
    s+=gP('M'+strip(a,b,front)+'L'+pos(b,26)+'L'+pos(a,26)+'Z',paint(side?'pane':'glass'));
    let mullions='',floors='',lights='';
    for(let i=0;i<bays;i++){
      const x=a+i*width,end=x+width;
      const panel='M'+pt(x,front(x))+'L'+pt(end,front(end))+'L'+pos(end,26)+'L'+pos(x,26)+'Z';
      s+=gP(panel,rand()>.5?'#ebfeff':'#10334d',gO(.05+rand()*.23));
      mullions+='M'+pt(x,front(x))+'L'+pos(x,26);
      for(let h=32;h<112;h+=6){
        if(floor(x)-h<front(x)+1||floor(end)-h<front(end)+1)break;
        floors+='M'+pos(x,h)+'L'+pos(end,h);
        if(n&&rand()>.61)lights+=band(x+.55,end-.75,h-4.9,h-1.6);
      }
    }
    if(lights)s+=gP(lights,'#ffce87',gO(.79));
    s+=gL(floors,'#14283d',.54,gO(.55))+gL(floors,silver,.24,' transform="translate(0 -.52)" opacity=".58"')+
      gL(mullions,'#0e2939',.64,gO(.83))+gL(mullions,silver,.32,' transform="translate(.55 0)" opacity=".93"')+
      gP(band(a,b,25.5,26.8),silver)+gL('M'+pos(a,27.7)+'L'+pos(b,27.7),'#234257',1);
  }
  face(left,corner,-10,14,18,false);
  face(corner,right,14,-10,13,true);
  // Gewelltes Metalldach mit Falzen und eingelassenen Oberlichtern.
  const ridge='M'+strip(left,right,front);
  s+=gP(ridge+'L'+strip(right,left,back)+'Z',paint('metal'))+
    gL('M'+strip(left,right,back),silver,1.1);
  for(let i=1;i<39;i++){
    const x=left+3*i,top=back(x),depth=front(x)-top;
    s+=gL('M'+pt(x,top)+'l0 '+gn(depth),'#486077',.33,gO(.42));
    if(i%2===0&&depth>15){
      const y=top+depth*.45;
      s+=gE(x,y,1.92,1.3,silver)+gE(x,y-.5,1.58,1.06,'#537489')+
        gE(x-.36,y-.86,1,.43,'#a5cfde');
    }
  }
  s+=gL(ridge,'#294b64',3.3,' transform="translate(0 1.1)"')+gL(ridge,silver,2.1)+
    gP('M-41 -5L-23 1 -37 12 -55 6Z','#887e70');
  for(let i=0;i<6;i++)s+=gL('M'+pt(-41-2.4*i,-4+1.84*i)+'l18 6','#ede1c9',1.45);
  // Eingang an der Freitreppe. Die Tür öffnet sich für die Konzertgäste.
  s+=portAt(-33,-2,gP('M-5 -10L5 -6V4L-5 0Z','#1d3148')+
    '<g class="port-door" data-color="'+(n?'#ffcd72':'#458ca3')+'">'+gP('M-5 -10L5 -6V4L-5 0Z',n?'#ffcd72':'#458ca3')+
    gL('M0 -8V2M-5 -10L5 -6',glow,.75)+'</g>'+gL('M-6 0v-10l12 4v10',silver,.85));
  // Umlaufende Terrasse mit Lichtpunkten und Wasserspiegelung.
  for(let i=0;i<15;i++){
    const t=i*Math.PI/14;if(i===10||i===11)continue;
    s+=gL('M'+gn(75*Math.cos(t))+' '+gn(35*Math.sin(t)-4)+'v-4','#526579',1.2)+gC(75*Math.cos(t),35*Math.sin(t)-8,1.1,glow);
  }
  s+='<g'+(animate?' class="port-halo"':'')+'>'+gL('M-24 43h42m-31 4h39m-47 4h26m-2 5h14m-25 4h11',n?'#ffd88a':'#abedf4',1.65,gO(.58))+'</g>';
  s+=gP('M-71 24L-62 28 -71 41 -78 38Z','#cedbe2',' stroke="#42526a" stroke-width=".9"')+
    gL('M-70 23l-8 14M-62 28l-9 12','#effbff',1.1)+
    gP('M-79 37l10 4v3l-10 -4Z','#305065')+
    gL('M-72 27l7 3m-9 .5 7 3m-9 0 7 3m-9 0 7 3','#879da6',.72)+
    gL('M-70 23v-5l-8 14v5M-62 28v-5l-9 12v5','#476577',.82)+
    gC(-78,32,1.25,glow)+gC(-71,35,1.25,glow);
  return portAt(202,-78,s);
}
