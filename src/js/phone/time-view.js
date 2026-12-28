// Social-Media-Zeit aushandeln. Nur die beiden Beteiligten sehen die Konditionen.
const xtClock='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg>';
const xtLabel={ask:'Anfrage',offer:'Angebot',bid:'Gegenangebot',yes:'Zugestimmt',paid:'Bezahlt',ack:'Vereinbart',close:'Beendet'};
function xtTitle(r){
  if(r.kind==='paid')return r.buyer?'Zeit freigegeben · Übertragung läuft':'Gutschrift ausstehend';
  if(r.kind==='yes')return r.buyer?'Gegenangebot angenommen':'Warte auf Abrechnung';
  if(xtClosed(r))return xtLabel[r.kind];
  return xtLabel[r.kind]+(r.sent?' gesendet':' erhalten');
}
function xtButton(r,text='Öffnen'){
  return '<button type="button" class="btn '+(xtTurn(r)?'pri':'ghost')+'" data-act="xt-view" data-rev="'+esc(r.rev)+'">'+text+'</button>';
}
function xtBanner(){
  const rows=xtList().filter(xtTurn);
  return rows.length?'<aside class="fr-inbox xt-banner">'+rows.map(r=>'<div><p>'+xtClock+'<span><b>Zusatzzeit · '+esc(xtPeer(AC.session,r.peer).name)+'</b> '+r.min+' Min'+(r.kind==='ask'?' angefragt':' für '+r.cost+' Taler')+'</span></p>'+xtButton(r,'Verhandeln')+'</div>').join('')+'</aside>':'';
}
function xtCard(){
  const day=today(),p=xtLimit(day),extra=S.timePlans?.[day]?.extra||0,used=xtUsed(day),s=AC.session;
  const rows=xtList().sort((a,b)=>Number(xtTurn(b))-Number(xtTurn(a)));
  const friends=xtFriends(s),ready=!!s?.xt;
  let hint=used>=p?'Dein Limit ist erreicht. Frag einen Freund nach mehr Zeit.':
    (used?dur(used)+' gemeldet. ':'')+'Wenn du das Limit erreichst, kannst du hier deinen aktuellen Stand melden.';
  if(!acSigned())hint='Melde dich an, um mit Freunden über zusätzliche Social-Media-Zeit zu verhandeln.';
  else if(s?.xtError||!crypto.subtle)hint='Der private Austausch ist nicht verfügbar. Öffne PlayDo über HTTPS und prüfe deine Verbindung.';
  else if(!friends.length)hint='Du kannst nur bestätigte Freunde um mehr Zeit bitten.';
  else if(p>=1440)hint='Für heute ist keine weitere Zusatzzeit möglich.';
  const label=!acSigned()?'Anmelden':!friends.length?'Zu Freunden':'Mehr Zeit anfragen';
  return '<section class="card xt-card" id="xt-card"><div class="xt-head"><div class="xt-icon">'+xtClock+'</div><div><p class="kick">Social Media · heute</p>'+
    '<h2>'+dur(p)+' erlaubt</h2></div>'+(extra?'<strong class="xt-plus">+'+extra+' Min</strong>':'')+'</div>'+
    '<div class="xt-bottom"><p class="mute">'+hint+'</p><button type="button" class="btn pri" data-act="'+(!acSigned()?'acopen':!friends.length?'xt-friends':'xt-new')+'"'+
    (friends.length&&(!ready||p>=1440)?' disabled':'')+'>'+label+'</button></div>'+
    (rows.length?'<ul class="xt-list">'+rows.map(r=>'<li><div><b>'+esc(xtPeer(s,r.peer).name)+' · '+xtTitle(r)+'</b><span>'+r.min+' Min'+(r.kind==='ask'?'':' · '+r.cost+' Taler')+' '+(r.buyer?'für dich':'für deinen Freund')+'</span></div>'+xtButton(r)+'</li>').join('')+'</ul>':'')+
    '<p class="small mute">Zusatzzeit gilt nur für deinen heutigen PlayDo-Tag. Dein Gerätelimit bleibt unverändert.</p></section>';
}
function xtPaint(s){
  if(!acCurrent(s))return;
  paintInbox();homeBadges();
  const card=g$('xt-card');if(card)card.outerHTML=xtCard();
  const box=g$('xt-modal');
  if(!box||s.xtBusy)return;
  if(box.dataset.owner!==s.uid){closeDlg();return;}
  if(box.dataset.rev){
    const row=xtList(s).find(r=>r.peer===box.dataset.peer&&String(r.buyer)===box.dataset.buyer);
    if(!row){closeDlg();return;}
    if(row.rev!==box.dataset.rev||row.cap!==+box.dataset.cap)xtDialog(row);
  }
}
function xtBoard(r,name){
  const who=r.buyer?'Du':name,other=r.buyer?name:'Du';
  const face=(n,c)=>'<div class="xt-face '+c+'"><span aria-hidden="true">'+esc(n.replace('@','').slice(0,1).toUpperCase())+'</span><b>'+esc(n)+'</b></div>';
  return '<div class="xt-board">'+face(who,'xt-left')+'<div class="xt-flow"><div>'+xtClock+'<b>+'+r.min+' Min</b></div><i></i>'+
    (r.kind==='ask'?'<small>Preis offen</small>':'<div>'+COIN+'<b>'+r.cost+' Taler</b></div><i></i>')+'</div>'+face(other,'xt-right')+'</div>';
}
const xtField=(id,label,v,max,min)=>'<label>'+label+'<input id="xt-'+id+'" type="number" inputmode="numeric" step="1" min="'+min+'" max="'+max+'" value="'+v+'" required></label>';
const xtBtn=(act,t,pri=false)=>'<button type="button" class="btn '+(pri?'pri':'ghost')+'" data-act="xt-'+act+'">'+t+'</button>';
function xtDialog(r=null,edit=false){
  const s=AC.session;if(!s?.xt)return;
  const first=!r,buyer=first||r.buyer,p=first?xtLimit(today()):r.base,used=xtUsed(today()),max=1440-p;
  const cap=buyer?xtFee():r.cap,friend=r&&xtPeer(s,r.peer);
  const title=first?'Mehr Zeit anfragen':edit?'Gegenangebot machen':'Zusatzzeit verhandeln';
  let html='<div id="xt-modal" data-owner="'+esc(s.uid)+'"'+(first?'':' data-peer="'+esc(r.peer)+'" data-buyer="'+buyer+'" data-rev="'+esc(r.rev)+'" data-cap="'+r.cap+'"')+'>'+
    '<p class="kick">Social Media · '+(first?'Heute':xtTitle(r))+'</p><h2 id="dlg-h">'+title+'</h2>';
  let buttons='';
  if(first){
    const peers=xtFriends(s).filter(f=>!xtList(s).some(t=>t.buyer&&t.peer===f.id&&(xtActive(t)||t.kind==='paid')));
    html+='<p>Dein heutiges Limit liegt bei '+dur(p)+'. Trage die bisher genutzten Social-Media-Minuten vom Handy ein.</p>'+
      '<label>Freund auswählen<select id="xt-peer">'+peers.map(f=>'<option value="'+esc(f.id)+'">'+esc(f.name)+'</option>').join('')+'</select></label>'+
      '<div class="xt-fields">'+xtField('used','Genutzt (Min)',used||'',1440,Math.max(p,used))+xtField('min','Zusätzlich (Min)',Math.min(60,max),max,1)+'</div>'+
      '<p class="small mute">Ab '+p+' genutzten Minuten kannst du anfragen. Trage am Abend wie gewohnt die Gesamtzeit ein.</p>'+
      '<p class="xt-note">'+COIN+'<span>Dein Freund sieht dein Tageslimit, die gewünschten Minuten und dein Guthaben von <b>'+cap+' Talern</b>. Erst bei einer Einigung zahlst du.</span></p>';
    if(!peers.length)html='<div id="xt-modal" data-owner="'+esc(s.uid)+'"><h2 id="dlg-h">Anfrage läuft</h2><p>Du hast bei allen verfügbaren Freunden schon eine offene Anfrage. Öffne sie unter „Handy“.</p>';
    else buttons=xtBtn('ask','Anfrage senden',true);
  }else{
    const writing=xtTurn(r)&&(!buyer&&r.kind==='ask'||edit);
    html+=xtBoard(writing?{...r,kind:'draft',cost:Math.min(cap,r.cost)}:r,friend.name);
    const changed=(writing?[...r.trail,r]:r.trail).filter(t=>['ask','bid','offer'].includes(t.kind));
    if(changed.length)html+='<ol class="xt-history">'+changed.map(t=>'<li><span>'+xtLabel[t.kind]+'</span> '+t.min+' Min'+(t.kind==='ask'?'':' · '+t.cost+' Taler')+'</li>').join('')+'</ol>';
    if(writing){
      html+='<div class="xt-fields">'+xtField('min','Zusätzlich (Min)',r.min,max,1)+xtField('cost','Preis (Taler)',Math.min(cap,r.cost),cap,0)+'</div>'+
        '<p class="xt-note">'+COIN+'<span>Maximal <b>'+cap+' Taler</b> · 0 ist kostenlos. '+(buyer?'Stimmt dein Freund zu, zahlst du automatisch den angebotenen Preis.':'Du erhältst die Taler bei Einigung.')+'</span></p>';
      buttons=xtBtn(buyer?'bid':'offer',buyer?'Verbindlich anbieten':r.kind==='ask'?'Angebot senden':'Gegenangebot senden',true);
    }else if(xtTurn(r)){
      if(buyer){
        if(p!==xtLimit(today()))html+='<p>Dein Limit hat sich geändert. Bitte beende diese Verhandlung und frage neu an.</p>';
        else{
          html+='<p>Neuer Tagesplan <b>'+dur(p+r.min)+'</b> · Guthaben <b>'+cap+' Taler</b></p>';
          if(cap<r.cost)html+='<p>Deine Taler reichen nicht mehr. Du kannst einen niedrigeren Preis anbieten.</p>';
          else buttons=xtBtn('paid',r.cost?'Für '+r.cost+' Taler annehmen':'Kostenlos annehmen',true);
          buttons+=xtBtn('counter','Gegenangebot');
        }
      }else{
        if(r.cost>r.cap)html+='<p>Das Guthaben reicht nicht mehr. Mach ein günstigeres Gegenangebot.</p>';
        else buttons=xtBtn('yes','Gegenangebot annehmen',true);
        buttons+=xtBtn('counter','Gegenangebot');
      }
    }else if(xtActive(r))html+='<p>'+esc(friend.name)+' ist am Zug. Du kannst das Fenster schließen.</p>';
    else if(r.kind==='ack')html+='<p>Abgeschlossen. '+(buyer?'Die Zusatzzeit gilt für diesen Tag.':r.cost?'Du hast '+r.cost+' Taler erhalten.':'Du hast die Zeit kostenlos freigegeben.')+'</p>';
    else if(r.kind==='paid')html+='<p>Die Zeit ist freigegeben. Die Gutschrift erfolgt, sobald beide Konten synchronisiert sind.</p>';
    if(xtActive(r))buttons+=xtBtn('close',r.sent?'Zurückziehen':'Ablehnen');
  }
  dlg(html+'<p class="xt-error" id="xt-error" role="alert"></p><div class="dacts">'+buttons+'<button type="button" class="btn ghost" data-act="close">Schließen</button></div></div>');
}
function xtPreview(){
  g$('xt-error').textContent='';
  const labels=document.querySelectorAll('#xt-modal .xt-flow b');
  if(labels.length!==2)return;
  for(const [i,id,unit] of [[0,'xt-min',' Min'],[1,'xt-cost',' Taler']]){
    const input=g$(id);
    if(input)labels[i].textContent=(input.validity.valid?input.valueAsNumber:'–')+unit;
  }
}
function xtAction(b){
  const act=b.dataset.act.slice(3),s=AC.session;
  if(act==='friends'){goHaus();ui.hv='nb';render();return;}
  if(!acCurrent(s)||!s.xt)return toast('Bitte melde dich erneut an.');
  if(act==='new')return xtDialog();
  const box=g$('xt-modal'),rev=act==='view'?b.dataset.rev:box?.dataset.rev;
  const row=xtList().find(r=>r.rev===rev);
  if(act!=='ask'&&!row)return toast('Diese Anfrage ist nicht mehr aktuell.');
  if(act==='view'||act==='counter')return xtDialog(row,act==='counter');
  if(!box||box.dataset.owner!==s.uid)return;
  const peer=row?.peer||g$('xt-peer')?.value;
  const error=text=>{g$('xt-error').textContent=text;};
  if(!xtPeer(s,peer))return error('Wähle einen bestätigten Freund aus.');
  const val=k=>g$('xt-'+k)?.valueAsNumber;
  const min=val('min'),cost=val('cost'),used=val('used');
  if(act==='ask'&&!xtInt(used,Math.max(xtLimit(today()),xtUsed(today())),1440))return error('Trage den aktuellen Stand ein. Dein Tageslimit muss erreicht sein.');
  if(['ask','offer','bid'].includes(act)&&!xtInt(min,1,1440-(row?.base||xtLimit(today()))))return error('Wähle ganze Minuten bis maximal '+(1440-(row?.base||xtLimit(today())))+'.');
  if(['offer','bid'].includes(act)&&!xtInt(cost,0,row.buyer?xtFee():row.cap))return error('Der Preis muss zwischen 0 und '+(row.buyer?xtFee():row.cap)+' Talern liegen.');
  xtSend({peer,buyer:row?.buyer??true,kind:act,rev,min,cost,used});
}
