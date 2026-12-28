// Eigene Stadtkasse. Alte Einzelboni bleiben auf den bisherigen Konten.
function normFriendMoney(o) {
  const clean = n => Number.isSafeInteger(n) && n > 0 ? n : 0, w = o.friendMoney;
  o.friendMoney = {day:clean(w?.day), night:clean(w?.night),
    log:(Array.isArray(w?.log) ? w.log : []).filter(e => e && Number.isSafeInteger(e.n) &&
      typeof e.w === 'string' && typeof e.d === 'string').slice(0,40)};
}
const stCurrency = it => it?.night ? 'Freundschafts-Nachttaler' : 'Freundschaftstaler';
const stBalance = it => S.friendMoney[it?.night ? 'night' : 'day'];
const stLack = (n,night) => 'Dir fehlen noch ' + tsd(n) + ' ' + stCurrency({night}) +
  '. Mit einer gemeinsamen ' + (night ? 'Nachtserie' : 'Lernserie') + ' verdient ihr beide welche.';
function stBook(n,w,night=false) {
  const wallet = S.friendMoney, k = night ? 'night' : 'day';
  if (!Number.isSafeInteger(n) || wallet[k]+n < 0) throw Error('Ungültiger Stadtbetrag');
  wallet[k]+=n;
  wallet.log.unshift({d:today(),w,n,night:!!night});
  wallet.log.length=Math.min(40,wallet.log.length);
  document.querySelectorAll('[data-stmoney]').forEach(el=>{el.textContent=tsd(stBalance({night:el.dataset.stmoney==='1'}));});
}
function stRefund(n,w,night=false) {
  const wallet=S.friendMoney, i=wallet.log.findIndex(e=>e.n===-n && e.w===w && e.night===!!night);
  if(i>=0)wallet.log.splice(i,1);
  wallet[night?'night':'day']+=n;
}
function stToken(night) {
  const edge=night?'#5031ac':'#087b75', fill=night?'#795ce2':'#11a897';
  return '<svg class="coin" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="13" fill="'+edge+'"/><circle cx="14" cy="13" r="11" fill="'+fill+'" stroke="'+(night?'#cfc4ff':'#8af5d9')+'" stroke-width="1.5"/>'+
    (night?'<path fill="#ffe392" d="M16 3a5 5 0 0 0 6 6 5 5 0 0 1-6-6"/>':'')+
    '<g fill="#fff"><circle cx="10" cy="10" r="3.1"/><circle cx="18" cy="12" r="2.6"/><path d="M4.6 18q.6-9 10.6-3-3 2-2 5H6Zm9 2q0-7.5 8-4 2 1 1 4Z"/></g></svg>';
}
const STDAY=stToken(false), STNIGHT=stToken(true);
function stMoneyBar(short=false) {
  return '<div class="bals st-wallet">'+[false,true].map(night=>'<button type="button" class="bal" data-act="'+(short?'c-taler-info':'c-wallet')+
    '" data-night="'+Number(night)+'" aria-haspopup="dialog" title="'+(short?stCurrency({night})+' erklärt':'Guthaben und Verlauf')+'">'+
    (night?STNIGHT:STDAY)+'<b data-stmoney="'+Number(night)+'">'+tsd(stBalance({night}))+'</b><span>'+stCurrency({night})+'</span></button>').join('')+'</div>';
}
function stTalerInfo(night) {
  const hint=night
    ? 'Legt ihr beide rechtzeitig das Handy weg, verdient ihr diese Taler mit eurer Nachtserie. Im Shop unter „Nacht“ bezahlt ihr damit Gebäude und Ausbauten.'
    : 'Eure gemeinsame Lernserie bringt euch beiden Taler für jeden gemeinsamen Lerntag. Damit bezahlst du Gebäude, Wege, mehr Fläche und Ausbauten.';
  dlg('<div class="st-coin-info"><p class="kick">'+(night?STNIGHT:STDAY)+'Dein Guthaben · '+tsd(stBalance({night}))+'</p>'+
    '<h2 id="dlg-h">'+stCurrency({night})+'</h2><p>'+hint+'</p>'+
    '<div class="dacts"><button type="button" class="btn pri" data-act="close">Verstanden</button></div></div>');
}
function stWalletDialog() {
  dlg('<p class="kick">Stadtkasse</p><h2 id="dlg-h">Deine Freundschaftstaler</h2>'+stMoneyBar()+
    '<p>Gemeinsam lernen bringt euch beiden Freundschaftstaler. Legt ihr abends beide das Handy rechtzeitig weg, verdient ihr Freundschafts-Nachttaler für das Nachtleben. Dein Guthaben gilt nur für deine Stadt.</p>'+
    '<ul class="st-ledger">'+S.friendMoney.log.map(e=>'<li>'+(e.night?STNIGHT:STDAY)+'<span>'+esc(e.w)+'<small>'+esc(e.d.split('-').reverse().join('.'))+'</small></span><b>'+(e.n>0?'+':'')+tsd(e.n)+'</b></li>').join('')+
    '</ul><div class="dacts"><button class="btn pri" data-act="tonb">Zu Freunden</button><button class="btn ghost" data-act="close">Schließen</button></div>');
}
