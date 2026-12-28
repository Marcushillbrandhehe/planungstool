// Rückmeldungen zu bestätigten Freundschaftsaktionen. Die Ebene bleibt beim
// Neuzeichnen der Karten bestehen und gehört nur zur aktuellen Kontositzung.
const friendMotifs = {
  request: '<path class="fx-trail" d="M2 62Q33 74 35 48C37 31 16 32 19 45Q23 58 51 35" fill="none" stroke="#6982d8" stroke-width="2.5" stroke-dasharray="4 5"/>'+
    '<g class="fx-plane" stroke-linejoin="round"><path fill="#4a59bf" d="m23 32 59-21-19 53-18-14-12 8 2-17Z"/><path fill="#c0d8ff" d="m35 41 45-28-43 39Z"/><path fill="#fff" d="m23 32 57-19-45 28Z"/><path fill="#94b4ff" d="M40 43 80 13 61 58Z"/><path fill="#718ee8" d="m40 43 40-30-28 38Z"/></g>',
  friends: ['#ffac49','#7464da'].map((color,i)=>'<g class="fx-pal-'+i+'"><circle cx="'+(i?62:34)+'" cy="49" r="20" fill="'+color+'" stroke="#fff" stroke-width="3"/><g transform="translate('+(i?60:36)+' 49)" fill="#222343" stroke="#222343" stroke-linecap="round"><path d="M-8-4v3M5-4v3" stroke-width="3.5"/><path d="M-6 4Q0 10 5 4" stroke-width="2.5" fill="none"/></g></g>').join('')+
    '<path class="fx-heart" fill="#ef4660" stroke="#fff" stroke-width="2" d="M48 33C43 29 32 22 32 14a9 9 0 0 1 16-5 9 9 0 0 1 16 5c0 8-11 15-16 19Z"/>',
  streak: '<g class="fx-moon"><path fill="#594bca" stroke="#fff" stroke-width="2.5" d="M66 9a26 26 0 1 0 18 37A25 25 0 0 1 66 9Z"/><path fill="#fcb724" d="m75 16 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/></g>'+
    '<g class="fx-fire"><path fill="#fa6428" stroke="#fff" stroke-linejoin="round" stroke-width="2.5" d="M35 7c7 21-19 23-19 44 0 29 45 29 45 0 0-10-4-18-11-25 1 8-2 12-4 13C49 25 43 15 35 7Z"/><path fill="#ffdd5a" d="M38 37c0 8-11 12-11 21a12 12 0 0 0 24 0q0-10-13-21"/></g>',
  nudge: '<g class="fx-waves" stroke="#117e76" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="M15 22Q7 30 9 42M23 27q-6 6-5 13M81 22q8 8 6 20M73 27q6 6 5 13"/></g>'+
    '<g class="fx-bell"><circle cx="48" cy="61" r="9" fill="#a45723"/><circle cx="48" cy="16" r="7" stroke="#b65d19" stroke-width="4" fill="none"/><path d="M28 37a20 20 0 0 1 40 0c0 12 8 12 8 20a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4c0-8 8-8 8-20Z" fill="#ffbf35" stroke="#bb681b" stroke-width="2.5"/><path d="M36 37q1-9 10-12" fill="none" stroke="#fff2b0" stroke-width="5" stroke-linecap="round"/><path d="M27 55h42" stroke="#ec8d1d" stroke-width="4" stroke-linecap="round"/></g>'
};

function friendFlash(s,kind,title,detail) {
  if (!acCurrent(s)) return;
  if (!s.flash) {
    const box=document.createElement('div');
    box.className='friend-flash';
    box.setAttribute('role','status');
    box.setAttribute('aria-atomic','true');
    document.body.appendChild(box);
    const fx=s.flash={box,queue:[],timer:0};
    const show=()=>{
      if (!acCurrent(s) || fx.timer || document.hidden || !fx.queue.length) return;
      const item=fx.queue.shift();
      const art='<svg aria-hidden="true" viewBox="0 0 96 80">'+friendMotifs[item.kind]+'</svg>';
      const sparks=Array.from({length:10},(_,i)=>'<i style="--angle:'+i*36+'deg;--delay:'+(i%3)*55+'ms"></i>').join('');
      box.innerHTML='<div class="fx-card fx-'+item.kind+'"><div class="fx-art" aria-hidden="true">'+sparks+art+'</div>'+
        '<div class="fx-message"><strong>'+esc(item.title)+'</strong><span>'+esc(item.detail)+'</span></div></div>';
      fx.timer=setTimeout(()=>{box.replaceChildren();fx.timer=0;show();},2950);
    };
    fx.show=show;
    document.addEventListener('visibilitychange',show);
    s.off.push(()=>{
      document.removeEventListener('visibilitychange',show);
      clearTimeout(fx.timer);box.remove();
    });
  }
  const fx=s.flash;
  if (fx.queue.length>=4) fx.queue.shift();
  fx.queue.push({kind,title,detail});
  fx.show();
}

// Nur Änderungen auf dem Server feiern. Offene eigene Anfragen auch über
// einen Neustart merken, damit eine zwischenzeitliche Annahme sichtbar wird.
const pendingFriendKey=uid=>KEY+'-pending-friends-'+uid;
function friendTransitions(s,field,rows) {
  if (field==='recipient') {
    if (s.requestsLoaded) for (const x of rows) {
      if (!x.accepted && !s.recipient.some(old=>old.id===x.id))
        friendFlash(s,'request','Neue Freundschaftsanfrage','Von @'+x.fromName);
    }
    s.requestsLoaded=true;
    return;
  }
  let pending=s.sender.filter(x=>!x.accepted).map(x=>x.id);
  if (!s.sentLoaded) {
    try {
      const earlier=JSON.parse(localStorage.getItem(pendingFriendKey(s.uid)));
      if (Array.isArray(earlier)) pending=earlier;
    } catch {}
    s.sentLoaded=true;
  }
  for (const x of rows) if (x.accepted && pending.includes(x.id))
    friendFlash(s,'friends','Ihr seid jetzt Freunde!','@'+x.toName+' hat deine Anfrage angenommen.');
  try {
    localStorage.setItem(pendingFriendKey(s.uid),JSON.stringify(rows.filter(x=>!x.accepted).map(x=>x.id)));
  } catch {}
}
