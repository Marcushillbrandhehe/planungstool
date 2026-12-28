// Kleine Betriebe und Nachtleben. Alle Stufen benutzen dieselbe isometrische Projektion.
const stFestoon = (K,x,y,z,n,dx,dy) => {
  const T=tkK(K), point=i=>[x+i*dx,y+i*dy,z-9*Math.sin(i*Math.PI/n)];
  let s=K.ln('#39374f',.75,...Array.from({length:n+1},(_,i)=>point(i)));
  for(let i=0;i<=n;i++){
    const [a,b,h]=point(i), c=[STLIT,'rgb(251,119,124)','rgb(111,237,226)'][i%3];
    s+=T.le(a,b,h-3,c,1.3);
  }
  return s;
};
function stQuarter(K,id,l){
  const T=tkK(K), gold=STLIT, ink='#334161', ruby='#b34542', teal='#317a79', cream='#f9e3b6';
  const w=id==='basar'?200:100;
  let s=K.gr(3,w-3,3,97,K.gras)+K.gr(9,w-9,9,91,K.W?'#e4e6ed':'#d6c6ab');
  const bulbs=(x,y,z,n,dx,dy)=>stFestoon(K,x,y,z,n,dx,dy);
  const post=(x,y,h)=>K.cyl(x,y,1.7,0,h,ink);
  const at=(x,y,z,art)=>T.o(x,y,z,art);
  const glow=(x,y,z,r,c)=>K.lit?T.gl(x,y,z,r,c):'';
  const floating=(cls,art)=>'<g class="st-'+cls+'">'+art+'</g>';
  const facade=(c,h)=>K.sh(16,82,14,70)+K.box(16,82,14,70,0,h,c)+K.wR(82,17,68,6,h-5,3,Math.max(1,Math.floor(h/24)),.58,.65)+
    K.wL(18,54,70,7,28,2,1,.73,.85)+K.L(58,73,70.2,0,26,ink)+K.L(61,70,70.3,9,23,K.lit?gold:'#a9d8df');
  if(id==='postamt'){
    s+=K.tree(11,28,.76)+facade('#e8b052',39)+K.sat(14,84,12,72,39,20,teal,cream,0,3)+
      K.box(22,45,24,49,40,67,cream)+K.walm(20,47,22,51,67,17,teal)+
      at(34,49,59,gC(0,0,3.2,ink)+gC(0,0,2.7,'#fff4d8')+gL('M0-2V0L1.6 1',ink,.65))+
      K.box(18,78,69,79,29,33,ruby)+at(43,79,37,gR(-5,-3,10,6,'#fff6dc')+gL('M-5-3 0 1 5-3',ruby,.8))+
      K.box(18,31,81,92,0,19,'#ffb620')+K.L(20,29,92,12,15,ink);
    if(l)s+=K.box(76,93,76,88,0,14,'#bd7940')+K.L(83,86,88,0,14,cream)+bulbs(17,79,29,5,12,0);
    if(l===2)s+=K.ln(ink,1,[34,36,82],[34,36,106])+K.L(34,56,36,94,105,ruby)+K.man(48,88,teal);
  }else if(id==='florist'){
    s+=K.box(12,86,14,65,0,31,'#70b5ad')+K.sat(12,86,14,65,31,24,'#9bddd8','#75b7ae',0,2);
    for(let i=0;i<6;i++){
      const x=12+14.8*i;
      s+=K.ln('#fffae4',.9,[x,65,2],[x,65,31],[x,39.5,55],[x,14,31]);
    }
    s+=K.ln(cream,1,[12,65,30],[86,65,30],[86,14,30])+K.L(42,56,65,0,25,teal);
    for(let i=0;i<5+l*2;i++){
      const x=i<5?16+i*17:92,y=i<5?80:16+(i-5)*16;
      s+=K.cyl(x,y,6,0,9,'#b76043')+K.bush(x,y-2,.66,['#ff8b8b','#f4bd38','#bc7eda'][i%3]);
    }
    if(l===2)s+=K.tree(12,8,.95)+bulbs(13,66,34,8,9,0);
  }else if(id==='teehaus'){
    s+=K.tree(12,16,1.1)+K.box(12,88,12,88,0,6,'#986344')+K.box(22,78,22,78,6,39,ruby)+K.wL(22,78,78,10,37,4,1,.78,.9)+K.wR(78,22,78,10,37,4,1,.78,.9)+
      K.walm(10,90,10,90,39,22,teal,4,.2)+K.box(33,67,33,67,51,65,ruby)+K.walm(26,74,26,74,65,19,ink)+T.le(50,50,86,gold,1.5);
    for(const x of [18,82])s+=K.cyl(x,83,5,21,35,'rgb(246,102,79)')+glow(x,83,28,8,gold);
    if(l)s+=bulbs(13,84,40,6,12,0)+K.bush(86,28,.8,'#ffafbb');
    if(l===2)s+=K.tree(91,15,.9)+K.man(45,90,ruby)+K.man(58,90,teal);
  }else if(id==='basar'){
    for(let i=0;i<3;i++){
      const x=12+62*i,c=[ruby,teal,'#895594'][i];
      s+=K.sh(x,x+46,17,60)+K.box(x,x+46,17,60,0,36,'#aa6548')+K.L(x+3,x+43,60,11,33,K.lit?gold:cream)+
        K.walm(x-3,x+49,12,66,36,22,c)+K.box(x-1,x+47,59,68,0,14,c);
      for(let j=0;j<4;j++)s+=K.disc(x+5+j*11,64,15,5,[ruby,'#e7ae31','#76a34d',cream][j]);
      if(i<=l)s+=K.man(x+23,79,c);
    }
    s+=post(9,72,66)+post(191,72,66)+bulbs(9,72,66,14,13,0);
    if(l)s+=K.lamp(105,86,14);
    if(l===2)s+=bulbs(10,18,70,12,15,0)+K.man(71,86,ink);
  }else if(id==='bake'){
    s+=K.disc(50,45,0,44,'#99aeba')+K.cyl(50,45,31,0,12,ink);
    for(let i=0;i<5;i++)s+=K.cyl(50,45,25-i*2,12+i*19,31+i*19,i%2?ruby:'#fff4dd',null,23-i*2);
    s+=K.cyl(50,45,24,107,114,ink)+K.cyl(50,45,15,114,134,gold)+K.cone(50,45,21,134,17,ruby)+glow(50,45,123,17,gold)+
      at(50,45,123,floating('beam',gP('M0 0 32-6 32 6Z',gold,gO(K.lit?.44:.21))))+
      K.box(48,87,56,82,0,25,cream)+K.sat(48,87,56,82,25,16,ruby,cream);
    if(l)s+=K.fir(18,58,1)+K.lamp(76,88,15);
    if(l===2)s+=bulbs(18,85,42,6,11,0)+K.man(42,88,ink);
  }else if(id==='jazz'){
    s+=facade('#594777',61)+K.box(13,85,11,73,60,66,ink)+K.box(15,83,69,86,29,37,ruby)+bulbs(16,87,37,8,8,0)+
      K.L(21,77,70.2,40,56,ink)+at(49,71,48,'<text text-anchor="middle" fill="rgb(255,215,132)" font-size="5" font-weight="900" transform="skewY(28)">JAZZ</text>');
    for(let i=0;i<l+1;i++)s+=at(31+i*19,40,76+i%2*13,floating('note',gE(0,0,2.5,1.7,gold)+gL('M2 0V-8l4 2',gold,1.3)));
    if(l)s+=K.man(36,87,ruby);
    if(l===2)s+=K.man(48,84,ink)+K.lamp(83,80,16);
  }else{
    s+=K.cyl(50,50,43,0,9,teal)+K.disc(50,50,10,36,'#dbc68c');
    for(let i=0;i<8;i++){const a=i*Math.PI/4;s+=T.le(50+40*Math.cos(a),50+40*Math.sin(a),11,gold,1.4);}
    s+=at(50,50,88,floating('float',gL('M-4 0 -7-14M4 0 7-14',ink,1)+gR(-5,-2,10,7,'#a46741')+
      gP('M-5-9C-24-26-16-43 0-43S24-26 5-9Z',ruby)+gP('M-3-9C-14-26-10-43 0-43S14-26 3-9Z',cream)+
      gP('M-1-9C-6-28-3-43 0-43S6-28 1-9Z',teal)+gE(0,-8,3,2,gold)+gE(0,-5,1.8,3,'rgb(255,183,68)')));
    if(l)s+=K.man(82,78,ruby)+K.tree(13,40,.8);
    if(l===2)s+=K.box(8,38,64,88,0,22,cream)+K.walm(6,40,62,90,22,15,teal);
  }
  return s;
}
for(const [id,t] of Object.entries({
  postamt:['Paketstation','Briefträger und Fahne'],florist:['Weitere Pflanztische','Blütengarten mit Girlande'],
  teehaus:['Lampionkette','Teegarten mit Gästen'],basar:['Beleuchteter Platz','Zweite Lichterkette und Gäste'],
  bake:['Uferweg mit Laterne','Festbeleuchtung'],jazz:['Zweite Note und Gast','Trio und Straßenlaterne'],
  ballon:['Bodencrew','Fahrkartenschalter']
})){
  STD[id]=K=>stQuarter(K,id,0);
  STU[id]={t,d:(K,U,c,r,l)=>stQuarter(K,id,l)};
}
