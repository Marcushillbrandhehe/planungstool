// Projektion in Bildkoordinaten, relativ zum Fuß des Stegs.
const portAt=(x,y,s,k=1)=>'<g transform="translate('+gn(x)+' '+gn(y)+') scale('+k+')">'+s+'</g>';
function portScene(q,key){
  const level=portLevel(),d=portAnchor()[0],lit=q.lit,animate=!gsCalm()&&key==='map',r=gRnd(822);
  const grad=(id,colors,x=0,y=1)=>'<linearGradient id="port-'+key+id+'" x2="'+x+'" y2="'+y+'">'+
    colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  const paint=id=>'url(#port-'+key+id+')';
  let s='<defs>'+grad('sea',lit?['#132957','#24528a','#328492']:['#126cb5','#1eaccd','#41cacc'],.35,.9)+
    grad('glass',lit?['#1f3567','#4959a0','#cd89a1','#fbd79c']:['#2674a4','#62b9d1','#b9eff0','#4489aa'],.24,1)+
    grad('roof',lit?['#fff2d6','#b6dafe','#789fcf']:['#ffffff','#e3f7fc','#89bbce'],.15,1)+'</defs>';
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
  s+=gsTint(sand,q.k)+portPier(q,level);
  if(level===3)s+=portHall(q,paint,animate);
  if(level===2)s+=gE(202,-78,73,34,'#c0f8ef',' fill-opacity=".08" stroke="#fff9d8" stroke-width="1.6" stroke-dasharray="6 5"')+
    [[129,-78],[202,-44],[275,-78],[202,-112]].map(([x,y])=>portAt(x,y,gE(0,0,4,2,'#e85340')+gR(-1,-6,2,6,'#fff')+gC(0,-6,1.8,'#e85340'))).join('');
  if(level===3)s+=portFerry(animate,q);
  for(const [x,y,k] of [[82,-130,1],[95,-139,.75],[317,-28,.85],[-60,-129,.72]]){
    s+=portAt(x,y,'<g>'+gL('M-7 -3Q-2 -4 0 0Q2 -4 7 -3','#fbfeff',1.65)+(animate?'<animateTransform attributeName="transform" type="translate" values="-8 2;8 -3;-8 2" dur="9s" repeatCount="indefinite"/>':'')+'</g>',k);
  }
  return s;
}
function portPier(q,l){
  let s=gP('M-15 -9L46 -65 78 -49 12 -1Z','#244d61',gO(.34));
  for(let i=0;i<=12;i++){
    const x=i*4,y=-13-i*3.8;
    if(i%3===0)for(const off of [-1,1]){
      s+=gL('M'+gn(x+off*11)+' '+gn(y+off*5-4)+'v11','#774232',4)+gE(x+off*11,y+off*5-4,2.1,1.4,'#f1bc79');
    }
    if(!l&&[4,5,9,10].includes(i))continue;
    s+=portAt(x,y,'<g'+(!l&&i===6?' transform="rotate(-22)"':'')+'>'+gP('M-13 -6L11 5 15 2 -9 -9Z',l?i%2?'#eaa86c':'#f6c685':i%2?'#9a6951':'#b68b65',' stroke="#81543d" stroke-width=".65"')+'</g>');
  }
  if(!l){
    s+=gL('M-9 -21l7 -6 12 1m21 -30 11 -10 3 -7M21 -22l-5 -10M48 -41l5 -10','#6e4733',2.2)+
      gP('M-13 -27l20 9v6l-20 -9Z','#d4523b')+gL('M-9 -24v3m6 0v3m6 0v3','#fff1d2',2.7)+
      gP('M28 -34l10 3 8 -6 -11 -2Z','#ad784d');
  }else{
    s+=gL('M78 -59v10M59 -49v9M33 -60v10','#744434',3.6)+gP('M28 -61L53 -75 83 -60 59 -45 28 -57Z','#925736')+gP('M28 -61L53 -75 83 -60 59 -48Z','#f0b575')+
      gL('M36 -65l30 14m-24 -17 30 14m-24 -17 30 14','#ce8352',.9)+gL('M-12 -22L30 -62 52 -75M-12 -22v6M3 -36v6M18 -50v6M30 -62v7','#ffebc1',1.9)+
      gC(43,-57,4,'none',' stroke="#ec4d37" stroke-width="2.4"')+gL('M43 -62v2m0 6v2','#fff',2);
  }
  if(l>=2){
    s+=gP('M-16 -23L6 -34 26 -23 5 -11Z','#905938')+gP('M-16 -42L5 -31V-11L-16 -22Z','#f1af62')+gP('M5 -31L25 -42V-22L5 -11Z','#c46b48')+
      gP('M-21 -42L-5 -52 10 -30Z','#fff4d5')+gP('M-5 -52L16 -62 31 -41 10 -30Z','#25778c')+
      gL('M-21 -42L-5 -52 10 -30 31 -41M-5 -52L16 -62','#f7f3e5',2.2)+gP('M-9 -31l7 4v12l-7 -4Z','#16536a')+
      gP('M10 -30l11 -6v9l-11 6Z',q.lit?'#ffdc87':'#95edf4');
    s+=portAt(36,-68,gE(0,0,11,5,'#716054')+gP('M-8 0L-5 -29H5L8 0Q0 5 -8 0','#fffaf0')+
      gP('M-7 -9Q0 -5 7 -9L6 -18Q0 -15 -6 -18Z','#ec5940')+gR(-4,-38,8,11,'#ffde72')+
      gL('M-7 -27H7M-5 -28V-38H5V-28','#1e4551',2)+gP('M-8 -38L0 -46 8 -38Z','#b84239')+gC(0,-46,1.5,'#ffd979'));
  }
  let light='';
  if(l>=2&&q.lit)light+=gP('M10 -30l11 -6v9l-11 6Z','#ffde89');
  if(l>=2&&q.lit)light+=gP('M36 -101L140 -131 140 -90Z','#ffe998',gO(.17))+gC(36,-101,9,'#ffed96',gO(.22))+gC(36,-101,3,'#fff8b6');
  return gsTint(s,q.k)+light;
}

// Aufgeschüttete Insel mit Terrassen, rotem Sockel und gefalteter Glasfront.
function portHall(q,paint,animate){
  const light=q.lit?'#ffdc8c':'#d7fafa';
  let s=gE(0,6,82,39,'#194a65',gO(.32))+gE(0,2,79,37,'#3f6875')+gE(0,-2,79,37,'#e6c690')+
    gE(0,-3,76,35,'#fdf1d9')+gE(0,-4,72,32,q.lit?'#547583':'#8fcba6')+gE(0,-4,64,28,'#e4be8b')+
    gP('M-65 9L-35 22 -55 35 -83 23Z','#9a6446')+gP('M-65 6L-35 19 -55 32 -83 20Z','#f1c486')+
    gL('M-80 19l25 10 16 -10m-33 -5 25 10','#ffecb6',1.5);
  for(let i=0;i<18;i++){
    const t=i*Math.PI/17;
    s+=gL('M'+gn(75*Math.cos(t))+' '+gn(35*Math.sin(t)-4)+'v-4','#526579',1.3)+gC(75*Math.cos(t),35*Math.sin(t)-8,1.3,light);
  }
  for(const [x,y] of [[-60,1],[-69,-5],[-58,-12],[65,-4],[58,8],[50,13]]){
    s+=portAt(x,y,gE(0,1,6,2,'#326973')+gL('M0 0v-8','#6c4638',2)+gC(0,-10,5.6,'#217266')+gC(-2,-12,4,'#47a576'));
  }
  const base='M-53 -22L8 -3 56 -26V-8L8 16 -53 -4Z';
  s+=gP(base,'#a24e39')+gP('M-53 -22L8 -3V16L-53 -4Z','#ce7452');
  for(const side of [-1,1]){
    for(let i=0;i<10;i++){
      const x=8+side*i*(side<0?6:4.7),y=13-i*(side<0?2:2.35);
      s+=gR(x-1.6,y-12,3,9,i%3===0?light:'#533e46',' rx="1"');
    }
  }
  s+=gL('M-54 -20L8 0 57 -24','#fff7db',5)+gL('M-54 -18L8 2 57 -22','#744136',.9);
  // Die Fensterbänder folgen auf beiden Seiten dem geschwungenen Dach.
  const wave=(side,t)=>side<0?-90+39*Math.sin(Math.PI*t*.83)+(34-39*Math.sin(Math.PI*.83))*t:-56-20*t-12*Math.sin(2*Math.PI*t);
  for(const side of [-1,1]){
    const face=(t,h=0)=>[side<0?-54+t*62:8+49*t,side<0?-22+t*20:-2-t*24].map((v,i)=>gn(i?(1-h)*v+h*wave(side,t):v)).join(' ');
    const row=h=>Array.from({length:31},(_,i)=>face(i/30,h)).join('L');
    s+=gP('M'+row(1)+'L'+face(1)+'L'+face(0)+'Z',paint('glass'));
    if(side>0)s+=gP('M'+row(1)+'L'+face(1)+'L'+face(0)+'Z','#173f69',gO(.28));
    for(let i=1;i<7;i++)s+=gL('M'+row(i/7),light,.55,gO(.65));
    for(let i=0;i<15;i++){
      const a=i/15,b=(i+1)/15;
      s+=gL('M'+face(a)+'L'+face(a,1),'#eefbff',.85,gO(.88));
      if(i%3===1)s+=gP('M'+face(a)+'L'+face(b,1)+'L'+face(a,1)+'Z','#e7ffff',gO(.27));
      if(q.lit)for(let j=0;j<6;j++){
        if((i*3+j*5)%8<3)s+=gL('M'+face(a+.014,(j+.46)/7)+'L'+face(b-.014,(j+.46)/7),light,1.7);
      }
    }
    const ridge=Array.from({length:31},(_,i)=>face(1-i/30,1)).join('L');
    s+=gP('M'+face(0,1)+(side<0?'Q-24 -83 -5 -104Q10 -86 46 -87L8 -56':'L46 -87Q52 -82 57 -76')+'L'+ridge+'Z',paint('roof'));
    s+=gL('M'+row(1),'#ffffff',2.4);
  }
  s+=gL('M8 -56L46 -87','#f4faff',.85)+gL('M-54 -90Q-24 -83 -5 -104Q10 -86 46 -87L57 -76','#e2f6ff',1.25)+gL('M8 -2V-56M57 -26V-76M-54 -22V-90','#fff',1.7)+gL('M-55 -22L8 -2 58 -26',light,2.1);
  for(let i=0;i<3;i++)s+=gL('M-46 '+(-2+i*2)+'l12 4 5 -2','#f9d49e',1.6);
  if(q.lit)s+='<g>'+gL('M-24 39h42m-31 4h39m-47 4h26m-2 5h14m-25 4h11','#ffd689',1.6,gO(.65))+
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
