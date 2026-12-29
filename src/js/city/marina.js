// Steg und Fähre entwickeln sich unabhängig vom Ausbau der Konzertinsel.
// Der Index ist die gekaufte Stufe, der Preis gehört jeweils zur nächsten Ausstattung.
const PORT_KIT={
  pier:{title:'Steg',requires:1,levels:[
    {name:'Holzsteg',price:0},
    {name:'Yachtkai',price:150,info:'Ein breiterer Teakholzsteg mit Messinglampen, Sitzbank und einem Sonnensegel über dem Wartebereich.'},
    {name:'Glaspassage',price:320,info:'Ein geschwungenes Glasdach, Edelstahl und beleuchtete Geländer führen zum Anleger.'},
    {name:'Lichtkai',price:620,info:'Zwei leuchtende Bögen tragen das schwebend wirkende Dach. Türkise Lichtbänder markieren die Kaimauer.'}
  ]},
  ferry:{title:'Fähre',requires:3,levels:[
    {name:'Hafenfähre',price:0},
    {name:'Panoramafähre',price:200,info:'Ein verglastes Passagierdeck mit Sonnendach und mehr Platz am Bug.'},
    {name:'Tragflächenboot',price:440,info:'Auf der Überfahrt heben Tragflächen den Rumpf aus dem Wasser.'},
    {name:'Aurora',price:800,info:'Der schnelle Katamaran gleitet auf zwei Lichtspuren über das Wasser. Die Kabine leuchtet unter einem geschwungenen Solardach.'}
  ]}
};
const portRank=part=>stBoard()[part]||0;
const portDuration=rank=>[4.4,3.9,3.5,3.1][rank];
function portDeal(part,rank){
  if(typeof part!=='string'||!Object.hasOwn(PORT_KIT,part)||!Number.isInteger(rank))return null;
  const kit=PORT_KIT[part];
  if(!portOpen()||portLevel()<kit.requires||portRank(part)!==rank)return null;
  const next=kit.levels[rank+1];
  return next&&{price:next.price,done:kit.title+' verbessert · '+next.name};
}
function portUpgrade(part,rank){
  const step=portDeal(part,rank);
  if(!step||stBalance()<step.price)return portDialog(part);
  if(cityShared())return citySend('marina',part,rank);
  stBook(-step.price,step.done);
  stBoard()[part]=rank+1;
  closeDlg();save();portFocus();toast(step.done+'.');
}

// Anleger mit seitlicher Wartezone. Alle Teile verwenden die Projektion des
// durchgehenden Decks, damit Dach, Reling und Gangway dieselbe Flucht haben.
function portFittings(q,t,edge,at){
  const cool=t>=2,future=t===3,steel=cool?'#34708b':'#4a5057',trim=cool?'#e7fbff':'#fae2ad';
  const neon=future?'#71fff6':cool?'#89e9ff':'#ffe587';
  const line=(u,a,v,b,h,color,w)=>gL('M'+at(u,a,h)+'L'+at(v,b,h),color,w);
  const post=(u,v,h)=>gL('M'+at(u,v)+'v-'+h,steel,1.4)+gL('M'+at(u,v,h)+'v'+(h-.5),trim,.55);
  let s='',light='';
  // Fender am seeseitigen Rand und Poller, außerhalb des Einstiegs.
  for(const u of [43,49,56]){
    s+='<g transform="translate('+edge(u,1)+')">'+
      gP('M-1 .4L1 -.6 1.8 6 -1 7Z','#132f44')+gL('M0 1l.5 4','#5b8291',.9)+
      gE(0,-.8,1.6,.8,steel)+gL('M0 -1v-1.6',steel,1.3)+gE(0,-2.7,1.85,.85,trim)+'</g>';
  }
  for(const [u,side] of [[2,-1],[2,1],[27,1],[59,1],[58,-1]]){
    const h=t?14:10;
    s+='<g transform="translate('+edge(u,side)+')">'+gL('M0 0v-'+h,steel,1.35)+
      gR(-1.5,-h-2,3,4,'#223b52',' rx="1"')+gR(-1.05,-h-1.4,2.1,2.5,neon,' rx=".5"')+
      gE(0,-h-2,2,.75,trim)+'</g>';
    if(q.lit)light+='<g transform="translate('+edge(u,side,h)+')">'+gC(0,0,4.7,neon,gO(.22))+gC(0,0,1.45,'#fff8cd')+'</g>';
  }
  if(t){
    // Bank und Haltestellenanzeige am hinteren Rand.
    s+=line(37,-11,52,-11,2,steel,3.8)+line(37,-11,52,-11,3,trim,2.4)+line(37,-13,52,-13,5,trim,1.8);
    for(const u of [35,55])s+=post(u,-14,19)+post(u,-4,17);
    const roof='M'+at(32,-17,18)+'Q'+at(44,-15,29)+' '+at(58,-17,18)+'L'+at(58,-1,16)+'Q'+at(44,0,27)+' '+at(32,-1,16)+'Z';
    s+=gP(roof,cool?'#4aacc2':'#ffb53b',cool?gO(.79):'');
    for(let i=0;i<6;i++){
      const u=32+i*5,z=18+5.4*Math.sin(i*Math.PI/5);
      s+=line(u,-16,u,-1,z-1,cool?'#cdffff':i%2?'#f38937':'#ffedcd',cool ? .8 : 2);
    }
    const rim='M'+at(32,-1,16)+'Q'+at(44,0,27)+' '+at(58,-1,16);
    s+=gL(rim,steel,3)+gL(rim,trim,1.5)+post(18,9,13)+
      '<g transform="translate('+at(18,9,13)+')">'+gP('M-5 -3L5 1V6L-5 2Z',steel)+gL('M-3 -.6l6 2.5m-6 -.8 4 1.6',neon,.7)+'</g>';
    if(cool){
      const path=(side,h)=>'M'+[0,28,43,60].map(u=>edge(u,side,h)).join('L');
      for(const side of [-1,1]){
        s+=gL(path(side,0),steel,2.7);
        light+=gL(path(side,.4),neon,.88);
      }
      s+=line(2,0,55,0,.2,'#74a4b9',1.8)+line(2,0,55,0,.3,'#e5ffff',.5);
      if(future){
        for(const [u,h] of [[12,28],[30,35]]){
          const arc='M'+at(u,-12)+'Q'+at(u-8,-10,h+9)+' '+at(u,0,h)+'Q'+at(u+3,14,h-3)+' '+at(u,12);
          s+=gL(arc,'#203f70',4.4)+gL(arc,'#e4faff',2.8);
          light+=gL(arc,neon,1.2);
        }
        const sail='M'+at(12,0,28)+'Q'+at(22,0,30)+' '+at(30,0,35)+'L'+at(52,-5,24)+'Q'+at(26,3,21)+' '+at(12,0,28);
        s+=gP(sail,'#5072cd',gO(.8))+gL(sail,'#d0ecff',1.1);
        light+=gL('M'+at(9,-2)+'L'+at(49,-2),'#bb91ff',1.1)+gL(rim,neon,1.1);
      }
    }
  }
  return gsTint(s,q.k)+light;
}

// Dieselbe Passagiergruppe fährt auf allen vier Schiffen mit. Der Bug ist
// rechts, der Kapitän hat einen eigenen erhöhten Steuerstand.
function portFerry(motion,q,t=portRank('ferry')){
  const night=q.lit,foil=t>=2,aurora=t===3,glass=night?'#ffd880':'#357690';
  const blue=aurora?'#202656':foil?'#114865':'#173e62',stripe=['#d74833','#1685ae','#1acbbf','#8865ff'][t];
  const white=night?'#b8d5ee':'#fffced',led=aurora?'#69fff6':'#bafff8';
  const metal=night?'#668db8':'#a7c7cf';
  const water=gE(1,2,foil?35:30,4.9,'#103d5a',gO(.39))+
    gL('M-28 3q14 4 25 2m4 0q13 1 24 -3','#e0ffff',1.25,gO(.77));
  const foam=gL('M-23 0q-10 -2 -19 1M-22 2q-12 5 -25 2m23 0q-12 6 -17 5',aurora?led:'#edffff',1.1)+
    gP('M-23 -1L-49 -1Q-32 2 -51 7L-24 4Z','#d4feff',gO(.29));
  const wake='<g class="port-wake" opacity="0">'+foam+'</g>';
  let hull='',roof='',trim='';
  if(!foil){
    hull=gP('M-27 -9Q-9 -5 28 -11L21 -.5Q1 5 -24 0Z',blue)+
      gP('M-27 -10Q-6 -7 28 -12L25 -6Q-2 -2 -26 -5Z',white)+
      gL('M-25 -4Q-2 -.7 24 -5',stripe,1.8)+gL('M-27 -10Q-3 -7 28 -12',metal,1.15)+
      gP('M-24 -10L-20 -13H21L26 -11Q-1 -8 -24 -10',t?'#6e9aab':'#b68256');
    for(let i=-19;i<=18;i+=5)hull+=gC(i,-6.8-.003*i*i,.76,blue);
    // Fensterspiegelungen liegen hinter den vier offenen Sitzplätzen.
    hull+=gP('M-20 -22H14L21 -12H-21Z',t?'#347993':'#765542')+
      gR(-18,-20,31,9,t?'#85d5df':night?'#ffcd76':'#cfebed',' rx="1"');
    roof=gP('M10 -23L12 -28H18L23 -14H12Z',white)+gP('M13 -25H18L20 -19H13Z',glass)+
      gL('M11 -28h8',blue,1.6)+gL('M-21 -10v-12m32 12v-12',white,1.5);
    if(!t){
      roof+=gP('M-23 -22L-18 -26H12L10 -22Z',white)+gL('M-22 -22H11','#ea862f',2.4)+
        gR(-14,-30,4,5,blue)+gR(-14,-29,4,1.3,'#f76843')+
        gL('M0 -24v-10',blue,.94)+gP('M.5 -34L9 -32 .5 -30Z','#f34837');
    }else{
      roof+=gP('M-25 -20Q-20 -30 11 -27L13 -23Q-13 -23 -25 -20Z',white)+
        gP('M-21 -22Q-15 -28 9 -26L8 -24Z','#2e5983')+gL('M-22 -20Q-12 -22 11 -22','#33b7dc',1.4);
      for(const x of [-12,-6,0,6])roof+=gL('M'+x+' -26l-1 2','#92cae9',.64);
      roof+=gP('M-20 -20L-18 -12 -15 -12 -16 -20M0 -21L3 -12 6 -12 3 -21','#ffffff',gO(.32));
    }
    // Niedrige Sitzbänke, handlaufhohe Fensterbrüstung und die Reling.
    for(let i=0;i<4;i++)hull+=gR(-9.6+i*5,-14,4.35,4.4,t?'#24566d':'#985139',' rx=".9"');
    for(let i=-1;i<=1;i++)roof+=gL('M'+(-5+i*10)+' -20v10.5',white,.7);
    roof+=gL('M-20 -17L-18 -14M7 -19l2 3M14 -24l2 3','#ffffff',.9,gO(.5))+
      gL('M-22 -10h34',white,1.3)+gL('M-20 -11.2H10',t?'#125773':'#8c4c32',.75)+
      gL('M21 -11v-4h5l-1 3M-26 -10v-4h4',metal,.92)+gL('M16 -28v-2',blue,.8);
    trim=gC(-18,-9,3.2,'#ee5638')+gC(-18,-9,1.75,white)+gL('M-22 -11v-4h5m29 1h11v2',white,.8)+
      gL('M-23 -7v3m34 -4v3',blue,1.8)+gC(16,-30,1.2,'#ff815e');
  }else{
    // Getrennte Rümpfe, auskragende Tragflächen und getönte Panorama-Kuppel.
    hull=gP('M-29 -6L-12 -15 32 -10 23 -4Z',blue)+
      gP('M-29 -10Q-13 -12 -8 -18Q2 -24 11 -19L32 -11Q25 -2 -21 -3Z',white)+
      gP('M-22 -11Q-10 -28 6 -24Q16 -23 23 -12Z',blue)+
      gP('M-17 -12Q-10 -22 6 -22Q12 -21 19 -12Z',night?'#a1eaff':'#67c6d9')+
      gP('M-29 -9L-17 -3 25 -4 33 -10Q11 -6 -29 -9Z',blue);
    roof=gP('M-24 -15Q-9 -33 15 -22L24 -14Q1 -29 -24 -15',white)+
      gP('M-13 -22Q1 -31 14 -22Q3 -26 -13 -22Z',stripe)+
      gL('M-22 -14Q-2 -30 23 -14',led,.9)+gP('M-29 -11L-26 -21 -14 -12Z',blue)+
      gL('M-26 -19l8 6',led,1)+gP('M-15 -19L-10 -12 -5 -12 -10 -21M4 -21L8 -12 14 -12 9 -20','#e0fcff',gO(.35));
    trim=gP('M-31 -8L-26 -3Q2 3 28 -5L33 -10Q2 -5 -31 -8Z',blue)+
      gL('M-29 -7Q-2 0 32 -9',stripe,2.4)+gL('M-29 -8Q-4 -1 31 -10',led,1.1);
    if(aurora){
      roof+=gP('M-23 -15Q-24 -28 -33 -30Q-21 -30 -13 -20Z','#6e6cde')+
        gL('M-32 -30Q-22 -28 -18 -19',led,1.25)+
        gP('M-16 -23Q7 -37 27 -14Q6 -29 -16 -23',white)+gL('M-15 -24Q5 -34 26 -15',led,1.2);
      roof+=gL('M-11 -23Q2 -29 17 -21','#4272b0',.85)+gL('M-12 -17l3 4M10 -19l3 5','#ffffff',.72,gO(.7));
      trim+=gP('M-35 -4L-20 -10 -6 -7 22 -6 35 -10 27 -3Q4 4 -29 1Z','#4c5398')+
        gL('M-34 -4Q1 3 34 -9',led,1.7)+gL('M-23 -.4Q-4 3 26 -4','#daabff',1.1);
    }
  }
  if(foil){
    trim+=gL('M-21 -10Q0 -7 25 -11','#336183',1.25);
    for(const x of [-21,-17,-13,13,17,21])trim+=gL('M'+x+' -6.5l1.2 -.1',led,.8);
    roof+=gL('M-18 -13Q-3 -18 15 -13',white,.6,gO(.52));
    if(aurora)trim+=gL('M-30 -3Q-7 0 16 -4',led,.86)+gL('M-27 -2h8m3 .5h3','#caa0ff',1.1);
  }
  trim+=gC(23,-10,1.15,night?'#fff5b3':'#fcfffe')+gC(-24,-10,1.1,'#ff6c49');
  if(night)trim+=gE(17,-9,6,2,'#ffeb83',gO(.29));
  const struts=foil?gL('M-16 -4l4 8h-7M15 -4l-3 8h6',blue,1.8):'';
  const body=struts+hull+'<g class="port-seats"></g>'+roof+trim;
  return '<g class="port-boat" transform="translate('+(motion?'82 -31':'103 -19')+')">'+water+wake+
    '<g class="port-cabin">'+body+'</g></g>';
}
function portDetail(q,part,rank){
  const pier=part==='pier',box=pier?'-47 -108 160 112':'56 -62 94 58',r=gRnd(839);
  let s='';
  for(let i=0;i<44;i++){
    const x=pier?-82+230*r():27+150*r(),y=pier?-108+120*r():-65+67*r();
    s+=gL('M'+gn(x)+' '+gn(y)+'q2 1 4 0t'+gn(1+r()*6)+' 0','#ccffff',.56,gO(.25+r()*.24));
  }
  return '<svg class="port-picture detail" viewBox="'+box+'" aria-hidden="true">'+s+
    (pier?portPier(q,1,false,rank):portFerry(false,q,rank))+'</svg>';
}
