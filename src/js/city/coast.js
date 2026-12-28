// Projektion in Bildkoordinaten, relativ zum Fuß des Stegs.
const portAt=(x,y,s,k=1)=>'<g transform="translate('+gn(x)+' '+gn(y)+') scale('+k+')">'+s+'</g>';
function portScene(q,key){
  const level=portLevel(),d=portAnchor()[0],lit=q.lit,animate=!gsCalm()&&key==='map',r=gRnd(822);
  const grad=(id,colors,x=0,y=1)=>'<linearGradient id="port-'+key+id+'" x2="'+x+'" y2="'+y+'">'+
    colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  const paint=id=>'url(#port-'+key+id+')';
  let s='<defs>'+grad('sea',lit?['#132957','#24528a','#328492']:['#126cb5','#1eaccd','#41cacc'],.35,.9)+
    grad('glass',lit?['#1f3567','#4959a0','#cd89a1','#fbd79c']:['#2674a4','#62b9d1','#b9eff0','#4489aa'],.24,1)+
    grad('metal',lit?['#fff5d6','#c7e4ff','#729ccb','#d8eaff']:['#ffffff','#eef8ff','#a3c3d6','#ffffff'],.2,1)+
    grad('pane',lit?['#192643','#2a5b88','#78b2cf','#384a72','#de905c']:['#19496d','#469bc2','#cbf8fe','#519eba','#275c75'],.53,.81)+'</defs>';
  // Auslaufende Landzunge, trockenes und nasses Sandband, zwei Schaumkanten.
  const shore='M'+gn(-d+36)+' -6000 L'+gn(-d+42)+' '+gn(-.55*d-280)+' C'+gn(-d+80)+' '+gn(-.55*d-207)+' '+gn(-d-24)+' '+gn(-.55*d-192)+' '+gn(-d+5)+' '+gn(-.55*d-85)+' Q'+gn(-d+5)+' '+gn(-.55*d-20)+' '+gn(-d+76)+' '+gn(-.55*d+20)+
    ' C-101 -75 -36 -16 -4 -13 C54 -8 75 37 151 56 S253 134 342 156 L12000 6550 V-6000Z';
  s+=gsTint(gP(shore,'#d7bd85')+gP(shore,'#ffe2a1',' transform="translate(2 -4)"')+
    gP(shore,'#e6bb76',' transform="translate(6 -25)"')+gP(shore,'#fff5d5',' transform="translate(8 -30)"'),q.k);
  const sea='M'+gn(-d+55)+' -6000 L'+gn(-d+61)+' '+gn(-.55*d-280)+' C'+gn(-d+99)+' '+gn(-.55*d-207)+' '+gn(-d-5)+' '+gn(-.55*d-192)+' '+gn(-d+24)+' '+gn(-.55*d-100)+' Q'+gn(-d+22)+' '+gn(-.55*d-45)+' '+gn(-d+75)+' '+gn(-.55*d-16)+
    ' C-98 -112 -43 -50 -3 -48 C70 -44 86 13 154 20 S253 102 342 120 L12000 6510 V-6000Z';
  s+=gP(sea,lit?'#4b98ac':'#8de6d7')+gP(sea,lit?'#306f97':'#43c9cf',' transform="translate(9 -14)"')+
    '<defs><linearGradient gradientUnits="userSpaceOnUse" id="port-'+key+'deep" href="#port-'+key+'sea" x1="180" y1="-240" x2="95" y2="0"/></defs>'+
    gP(sea,paint('deep'),' transform="translate(18 -35)"');
  for(let i=0;i<3;i++){
    s+='<g opacity=".65" transform="translate('+(5*i)+' '+(-i*11)+')">'+
      (animate?'<animateTransform attributeName="transform" type="translate" values="6 -10;0 2;6 -10" dur="6s" begin="-'+(i*2)+'s" additive="sum" repeatCount="indefinite"/>':'')+
      gL(sea,'#efffff',i?1.1:2.1,' stroke-dasharray="'+(i?'14 9 23 5 4 8':'33 2 21 3')+'"')+'</g>';
  }
  let ripple='';
  for(let i=0;i<Math.max(145,STN*6);i++){
    const x=-d+52+r()*(d+Math.max(460,d*1.6)),y=.55*x-54-r()*Math.max(280,d*1.4);
    if(y<-.55*d-120||x>d*1.6+200)continue;
    ripple+='M'+gn(x)+' '+gn(y)+'q3 1 5 0t'+gn(2+r()*9)+' 0';
  }
  s+='<g opacity=".45">'+gL(ripple,'#bbfaff',1.25)+(animate?'<animate attributeName="opacity" values=".25;.75;.25" dur="4s" repeatCount="indefinite"/>':'')+'</g>';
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
    s+=portAt(x,y,'<g>'+gL('M-7 -3Q-2 -4 0 0Q2 -4 7 -3','#fbfeff',1.65)+(animate?'<animateTransform attributeName="transform" type="translate" values="-8 2;8 -3;-8 2" dur="9s" repeatCount="indefinite"/>':'')+'</g>',k);
  }
  return s;
}
// Küstenstreifen zwischen der letzten Häuserreihe und der Wasserlinie.
function portDunes(q){
  const [a]=portAnchor(),rng=gRnd(129),open=portOpen();
  let s='',start=54-a,end=2*a-60,trail='M-81 48C-63 63 -37 20 -16 9Q-3 5 2 -12';
  if(open)s+=gL(trail,'#b19b7b',12)+gL(trail,'#e2cb9f',10)+gL(trail,'#f9e3bc',.9,' stroke-dasharray="3 6"');
  for(let i=0;i<STN*4;i++){
    const x=start+rng()*end,y=.55*x+4+rng()*71;
    if(Math.abs(x+y*1.1)<24||x<-a+52||x>a-126)continue;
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
  if(q.lit)s+='<g>'+gP('M0 -54L130 -74 130 -49Z','#fff2bc',gO(.22))+
    (motion?'<animateTransform attributeName="transform" type="rotate" values="-12 0 -54;14 0 -54;-12 0 -54" dur="8s" repeatCount="indefinite"/>':'')+
    '</g>'+gC(0,-54,9,'#ffcc6f',gO(.3))+gC(0,-54,3.4,'#fff6b8');
  return portAt(-21,-79,s);
}
function portPier(q,l,motion){
  const wood=['#c08755','#ddab77','#cf955f','#e3b57c'];
  function piling(x,y){
    return portAt(x,y,gE(1,11,3.6,1.3,'#196581',gO(.4))+gR(-1.9,-4,3.8,15,'#65432e')+
      gR(-1.6,-4,1.3,14,'#a5734e')+gR(-2,-2,4,1,'#2e4247')+gE(0,-4,2,1.2,'#ffda9d')+gE(.2,-4,1,.55,'#af7644'));
  }
  let s=gP('M-10 -6L49 -66 84 -53 60 -34 22 -6Z','#19455a',gO(.29));
  for(const i of [0,4,8,12,16]){
    const x=3.1*i,y=-12-3*i;
    s+=piling(x-11,y-5);
    if(i<16)s+=gL('M'+(x+10)+' '+(y+14)+'l13 -20m-12 9 10 1','#77482d',1.6);
  }
  for(const offset of [-9,9])s+=gL('M'+offset+' '+(-9+offset*.44)+'l51 -49','#6c4633',2.4);
  for(let i=0;i<18;i++){
    if(!l&&[4,5,11,13,14].includes(i))continue;
    const board=gP('M-12 -5L12 5 15 2 -9 -8Z',l?wood[i%4]:['#987356','#aa805a','#c2966d'][i%3],' stroke="#885638" stroke-width=".42"')+
      gL('M-10 -5l21 8.8','#ffe6ab',.5,gO(.84))+gC(-8,-5, .47,'#4e504b')+gC(11,3,.47,'#4e504b');
    s+=portAt(i*3.1,-12-i*3,'<g transform="rotate('+(!l&&i%3===0?i%2?12:-9:0)+')">'+board+'</g>');
  }
  for(const i of [0,4,8,12,16])s+=piling(3.1*i+11,-7-3*i);
  if(!l){
    s+=gP('M-13 -27l20 9v6l-20 -9Z','#d4523b')+gL('M-9 -24v3m6 0v3m6 0v3','#fff1d2',2.7)+
      gL('M22 -31l5 -12 7 -5M39 -44l11 9m-45 -8 11 8','#68432f',1.6);
  }else{
    s+=piling(78,-58)+piling(58,-47)+piling(36,-58)+
      gP('M32 -65L53 -78 85 -62 60 -43 32 -60Z','#704025')+gP('M32 -65L53 -78 85 -62 60 -47Z','#d29a60');
    for(let i=1;i<9;i++)s+=gL('M'+(32+2.35*i)+' '+(-65-1.42*i)+'l29 17','#955a32',.6);
    s+=gL('M-11 -25L40 -74 53 -81 82 -66M-11 -25v8M2 -37v8M15 -50v8M28 -62v8M40 -74v9M53 -81v6M82 -66v6','#71472f',1.6)+
      gL('M-11 -26L40 -75 53 -82 82 -67','#ffe2ad',1.15)+
      gL('M11 -14q8 0 12 -12q8 0 13 -12q8 0 12 -12','#f9deaa',1.1)+
      gC(37,-34,3.9,'none',' stroke="#ed5635" stroke-width="2.4"')+gL('M37 -39v2m0 6v2','#fff',2);
  }
  if(l>=2){
    s+=portAt(-16,-11,gP('M-15 -13L2 -5 21 -15V-2L2 8 -15 0Z','#964f39')+
      gP('M-15 -13L2 -5V8L-15 0Z','#e7a65b')+gP('M-20 -12L-7 -26 6 -2Z','#fff3d4')+
      gP('M-7 -26L11 -36 25 -12 6 -2Z','#21657b')+gL('M-20 -12L-7 -26 6 -2 25 -12M-7 -26L11 -36','#fff6d8',1.8)+
      gL('M-2 -27l12 21m-7 -24 12 21m-7 -24 12 21','#558ea0',.7)+gP('M-10 2v-9l6 3v9Z','#205162')+
      gP('M6 -2l12 -6v6L6 4Z','#a7e4f0')+gL('M12 -5v6','#fff',1));
  }
  return (l>=2?portLight(q,motion):'')+gsTint(s,q.k);
}
// Ein geschwungenes Glasband zwischen den auskragenden Dachschalen und
// dem terrassierten Foyer. Fassadenrippen verlaufen auf den einzelnen Flächen.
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
  // Untergeschoss, Glasfoyer mit warmer Konzertsaalwand und Freitreppe.
  const ledge='M-56 -10C-43 6 20 24 56 -12';
  s+=gP(ledge+'v-19H-56Z','#20394a')+gL(ledge,'#9b795a',3)+
    gP('M-45 -17Q-14 3 19 -4V5Q-11 13 -45 -6Z',n?'#ffbf57':'#bd6e3c');
  for(let i=0;i<23;i++){
    const x=-53+i*4.8,y=-11+20*Math.sin(i/22*Math.PI);
    s+=gL('M'+gn(x)+' '+gn(y)+'v-13',i%3===0?glow:'#597382',i%3===0?1.5:.85);
  }
  s+=gL(ledge,silver,1.9,' transform="translate(0 -11)"')+gL(ledge,glow,.95);
  for(let i=0;i<5;i++)s+=gL('M'+(-51+i*2)+' '+(7-i*1.4)+'q10 6 21 7',i%2?'#b49d86':'#fff4df',2);
  s+=gP('M-50 -9Q-40 -9 -12 0L-25 3Q-42 0 -54 -6Z',silver)+gL('M-53 -6Q-42 1 -25 3L-12 0','#926f53',.85);
  // Gestaffelte, nach hinten aufsteigende Segel.
  s+=gP('M-52 -46Q-55 -75 -34 -92Q-10 -81 14 -111Q35 -92 38 -53Z',paint('metal'))+
    gP('M-42 -61Q-24 -75 14 -111Q9 -69 27 -47Z',paint('glass'))+
    gP('M-20 -66Q21 -82 48 -96Q62 -72 48 -39Z',paint('metal'));
  for(let i=1;i<=9;i++)s+=gL('M'+(-24+i*4)+' -60Q'+(i*2)+' -83 14 -110',silver,.62,gO(.72));
  s+=gL('M-39 -64Q-18 -81 14 -111Q33 -95 36 -81M-9 -71Q25 -83 48 -96Q58 -78 56 -65',silver,1.65);
  const cubic=(a,b,c,d,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3;
  function bay(t,h){
    const x0=-56+112*t,y0=-22+21*Math.sin(Math.PI*t)-2*t;
    const x1=-65+129*t,y1=t<.58?cubic(-89,-39,-25,-57,t/.58):cubic(-57,-80,-92,-72,(t-.58)/.42);
    return gn(x0+h*(x1-x0)+3*Math.sin(h*Math.PI)*(1-2*t))+' '+gn(y0+h*(y1-y0));
  }
  const row=(h,invert=false)=>Array.from({length:61},(_,i)=>bay(invert?1-i/60:i/60,h)).join('L');
  const front='M'+row(0)+'L'+row(1,true)+'Z';
  s+=gP(front,paint('pane'));
  for(let i=0;i<34;i++){
    const a=i/34,b=(i+1)/34;
    if(i%4===0||i>23)s+=gP('M'+bay(a,0)+'L'+bay(b,0)+'L'+bay(b,1)+'L'+bay(a,1)+'Z','#0a4768',gO(i>23 ? .22 : .12));
    if(n)for(let j=0;j<7;j++)if((i*3+j*5)%11<4)s+=gL('M'+bay(a+.005,(j+.54)/8)+'L'+bay(b-.005,(j+.54)/8),glow,1.5);
    s+=gL('M'+bay(a,0)+'L'+bay(b,1),silver,.34,gO(.61));
  }
  s+=gP('M'+bay(.08,.98)+'L'+bay(.26,1)+'L'+bay(.46,.19)+'L'+bay(.32,.23)+'Z','#ecffff',gO(.19))+
    gP('M'+bay(.75,.95)+'L'+bay(.83,.99)+'L'+bay(.57,.03)+'L'+bay(.5,.04)+'Z','#ffffff',gO(.17));
  for(let j=1;j<9;j++)s+=gL('M'+row(j/9),silver,.5,gO(.58));
  for(let i=0;i<=34;i++){
    const t=i/34;
    s+=gL('M'+bay(t,0)+'L'+bay(t,.5)+'L'+bay(t,1),i%3?'#aeebf8':silver,i%3 ? .55 : 1.24,gO(.89));
  }
  s+=gL('M'+row(0),glow,1.8);
  // Weiße, mit Metalllamellen verkleidete Dachkante.
  s+=gP('M-65 -89Q-41 -63 -13 -78C15 -98 42 -102 64 -72L'+row(1,true)+'Z',paint('metal'));
  for(let i=1;i<23;i++){
    const t=i/23,x=-65+t*129,y=t<.4?cubic(-89,-72,-69,-78,t/.4):cubic(-78,-98,-102,-72,(t-.4)/.6);
    s+=gL('M'+gn(x)+' '+gn(y)+'L'+bay(t,1),'#98b2ca',.52,gO(.66));
  }
  s+=gL('M-65 -89Q-41 -63 -13 -78C15 -98 42 -102 64 -72',silver,1.55)+gL('M'+row(1),'#497f9d',3)+gL('M'+row(1),silver,1.9)+
    gL('M'+row(.958),n?'#ffda88':'#ddfdff',.82);
  // Umlaufende Terrasse mit Lichtpunkten und Wasserspiegelung.
  for(let i=0;i<15;i++){
    const t=i*Math.PI/14;if(i===10||i===11)continue;
    s+=gL('M'+gn(75*Math.cos(t))+' '+gn(35*Math.sin(t)-4)+'v-4','#526579',1.2)+gC(75*Math.cos(t),35*Math.sin(t)-8,1.1,glow);
  }
  s+='<g>'+gL('M-24 43h42m-31 4h39m-47 4h26m-2 5h14m-25 4h11',n?'#ffd88a':'#abedf4',1.65,gO(.58))+
    (animate?'<animate attributeName="opacity" values=".4;1;.4" dur="3s" repeatCount="indefinite"/>':'')+'</g>';
  return portAt(202,-78,s);
}
function portFerry(motion,q){
  // Ein gemeinsamer Fahrplan für Boot, Kielwasser und beide Fahrgastgruppen.
  const clock=' dur="22s" repeatCount="indefinite"';
  const move=(times,values)=>motion?'<animateTransform attributeName="transform" type="translate" keyTimes="'+times+'" values="'+values+'"'+clock+'/>':'';
  const trip='0;.12;.21;.30;.4;.61;.71;.8;.9;1';
  const positions='73 -41;73 -41;88 -28;107 -27;132 -45;132 -45;107 -27;88 -28;73 -41;73 -41';
  function person(i){
    const c=['#e74f38','#ffd655','#295ba3','#b2468c'][i];
    return gL('M-1 -3L-2 0M1 -3L2 0','#263857',1.4)+gR(-2.2,-8,4.4,6,c,' rx="2"')+
      gC(0,-10,2.2,i%2?'#b46947':'#ffce99')+gP('M-2.5 -10q0 -5 5 -1l-2 -1Z','#463141');
  }
  let walkers='',aboard='';
  for(let i=0;i<4;i++){
    const a=73+(i-1.5)*5,b=132+(i-1.5)*5;
    const dock=(8+i*3)+' '+(-18-i*2),hall=(161+i*3)+' '+(-77+i);
    const path=[dock,(49+i*4)+' -54',a+' -45',b+' -49',(141+i*3)+' -58',hall,hall,(141+i*3)+' -58',b+' -49',a+' -45',(49+i*4)+' -54',dock].join(';');
    if(motion)walkers+='<g>'+move('0;.06;.12;.4;.45;.5;.51;.56;.61;.9;.95;1',path)+
      '<animate attributeName="opacity" calcMode="discrete" keyTimes="0;.12;.4;.61;.9;1" values="1;0;1;0;1;1"'+clock+'/>'+person(i)+'</g>';
    aboard+=portAt((i-1.5)*5,-4,person(i));
  }
  const boat=gE(0,2,21,5,'#155979',gO(.5))+gP('M-18 -6L19 -7 14 1Q0 6 -14 1Z','#103f66')+
    gP('M-19 -7L19 -8 16 -3Q0 1 -17 -3Z','#fff6da')+gL('M-16 -2Q0 1 16 -3','#ed5343',1.7)+
    '<g>'+(motion?'<animate attributeName="opacity" calcMode="discrete" keyTimes="0;.12;.4;.61;.9;1" values="0;1;0;1;0;0"'+clock+'/>':'')+aboard+'</g>'+
    gR(-13,-16,26,2.4,'#ffb22e',' rx="1.2"')+gL('M-11 -7v-8M0 -7v-8M11 -7v-8','#fff5da',1.15)+
    gP('M-14 -16L-9 -19H11L14 -16Z','#fff5e3')+gL('M3 -19v-6','#354354',1)+gP('M3 -26l7 2 -7 2Z','#ee4937')+
    gC(-13,-5,2.7,'#e94d36')+gC(-13,-5,1.3,'#fff')+gC(13,-6,1.5,q.lit?'#fff793':'#fff');
  const foam=gL('M-14 3q-9 4 -19 0m18 2q-10 5 -14 3M-15 0l-11 -1','#d5ffff',1.4);
  return '<g transform="translate(103 -28)">'+move(trip,positions)+
    (motion?'<g><animate attributeName="opacity" values="0;0;1;1;0;0;1;1;0;0" keyTimes="'+trip+'"'+clock+'/>'+
      '<animateTransform attributeName="transform" type="scale" calcMode="discrete" values="1 1;-1 1;1 1" keyTimes="0;.5;1"'+clock+'/>'+foam+'</g>':'')+boat+'</g>'+walkers;
}
