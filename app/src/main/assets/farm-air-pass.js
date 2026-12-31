/* Flight shop. A recovery key controls purchased upgrades, independently
   of game saves, local coins and the organizer's phone. Never put it in a URL. */
'use strict';
window.FarmAirPass=(()=>{
  const {show,text,fine,canvas}=FarmPage;
  const slot='ancestral.air-wallet.v1',waiting=slot+'.pending',valid=k=>/^[a-f0-9]{64}$/.test(k||'');
  const names={nap:'Cabin Nap',pass:'Forever Flyer'},prices={nap:'$0.50',pass:'$5.00'};
  let lifetime=false,returnCheck=null;
  function wallet(){
    let key=localStorage.getItem(slot);
    if(!valid(key)){
      key=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
      localStorage.setItem(slot,key);
      if(localStorage.getItem(slot)!==key)throw Error('Storage disabled');
    }
    return key;
  }
  const pending=()=>{try{return localStorage.getItem(waiting)==='yes';}catch{return false;}};
  function open(ticket,back,skip){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    const flightId=ticket?.flightId,origin=modal.querySelector('#editor');
    const flying=()=>!!flightId&&FarmLife.get('activeFlight')?.flightId===flightId&&ticket.endsAt>Date.now();
    let panel=null,walletPage=null,checking=false;
    const current=()=>!!panel?.isConnected&&modal.open;
    const done=[ticket?'Back to my seat':origin?.querySelector('[data-choice=access-wallet]')?'Back to Space Time':'Back to Flights',()=>{
      returnCheck=null;
      if(!origin||!FarmNavigation.returnTo(origin))back();
    },'air-back'];
    function page(title,body,list,tag=''){
      returnCheck=null;
      // A status request replaces its progress message. Leaving the wallet
      // must never bring back an inert “Checking…” page or a stale checkout.
      if(checking&&current())FarmNavigation.replace();
      panel=show(title,canvas(178,39,'Airline upgrade ticket')+body,[...list,done],'air');
      if(checking)walletPage=panel;
      const pageRoot=panel;
      pageRoot.closest('form').addEventListener('farm-resume',()=>{
        panel=pageRoot;
        returnCheck=tag==='CHECKOUT'||pageRoot.querySelector('[data-choice=air-cancel]')?()=>{if(current())query();}:null;
      });
      const a=FarmPlacesArt.kit(panel.querySelector('canvas')),{r,e,box,text:label}=a;
      box(0,0,178,39,'#214568','#152843','#589fbc');
      for(let x=1;x<177;x+=8){r(x,1,4,2,'#ffcc69');r(x,36,4,2,'#f0a657');}
      const c='#fff2c5';
      for(let x=9;x<56;x+=7)r(x,19,3,1,c);
      // A little crescent with a folded paper wing.
      e(31,17,11,11,'#f8bc54');e(35,14,10,10,'#214568');
      a.f([[12,17],[49,11],[32,27],[29,21]],c);a.line(29,21,46,13,'#bf8855');
      label(91,12,'ANCESTRAL AIR',c);label(91,23,tag||'UPGRADES','#ffc560');
      for(let y=5;y<34;y+=5)r(126,y,1,2,c);
      for(let x=133;x<171;x+=3)r(x,10,1+FarmArt.noise(x,3)%2,17,c);
    }
    function checkout(url){
      if(!/^https:\/\/checkout\.stripe\.com\/c\/pay\/[a-zA-Z0-9_-]+(?:[?#].*)?$/.test(url))return failure();
      try{
        if(window.PorchNative?.checkout)window.PorchNative.checkout(url);
        else window.open(url,'_blank','noopener,noreferrer');
      }catch{return failure();}
    }
    const check=['Check payment',()=>query(),'air-check'];
    function failure(){
      page('Payment unconfirmed',text('No upgrade has been applied. If you already paid, check the receipt again. Your free flight timer is still running.'),[check]);
    }
    async function query(op='air-status',product=null,recover=null){
      if(checking)return;
      // A fresh receipt supersedes any older wallet and purchase forms.
      if(walletPage&&panel!==walletPage)FarmNavigation.returnTo(walletPage);
      checking=true;
      page('Flight wallet',fine('Checking with the ticket desk…'),[]);
      const loading=panel;
      try{
        const key=recover||wallet();
        const result=await FarmTogether.transport({air:true,id:key.slice(0,32),key,op,flightId,product});
        const info=result?.body;
        if(loading!==panel||!current())return;
        if(result?.code!==200||!info){
          if(op==='air-restore'&&result?.code===404)return page('No wallet found',text('Check your private recovery code.'),[restore]);
          return failure();
        }
        if(!info.enabled){
          lifetime=false;
          return page('Flight upgrades',text('The shop is closed. You can finish every flight for free.')+
            fine('Cabin Nap · 50¢ for one skip. Forever Flyer · $5 once for unlimited skips. Real USD. No subscription.'),[['Check again',()=>query(),'air-refresh']]);
        }
        if(recover)localStorage.setItem(slot,key);
        if(info.pending)localStorage.setItem(waiting,'yes');else localStorage.removeItem(waiting);
        lifetime=info.pass===true&&!info.test;
        if(lifetime||recover)FarmAccess.refresh();
        if(op==='air-use'&&info.used&&flying())return skip(true);
        if(op==='air-use'&&info.pass&&flying())return skip(false);
        if(info.pending){
          const label=names[info.pending],amount=prices[info.pending];
          page(label,text(info.test?'Stripe test mode. No real payment.':amount+' USD once. Stripe will open in your browser. Return here after checkout.')+
            fine('Your flight keeps moving. If it lands first, a paid nap is saved for another flight.'),[
              info.checkout&&['Open Stripe · '+amount,()=>checkout(info.checkout),'air-pay'],
              check,['Cancel checkout',()=>query('air-cancel'),'air-cancel'],backup
            ],info.test?'TEST':'CHECKOUT');
          returnCheck=()=>{if(current())query();};
          return;
        }
        options(info);
      }catch{if(loading===panel&&current())failure();}
      finally{checking=false;}
    }
    function confirm(product,test){
      if(!flying())return back();
      const nap=product==='nap';
      page(names[product],text(nap?'One make-believe sleeping pill. The screen fades to black and you wake up at your destination. No physical product.':
        'Skip any flight, now or later. Keep your recovery code to use this pass on another device.')+
        fine(test?'Test checkout. No real charge.':prices[product]+' USD · one payment · no renewal. Keep the recovery code before clearing this device.'),[
          ['Continue · '+prices[product],()=>flying()?query('air-create',product):back(),'air-create'],
          backup
        ],test?'TEST':nap?'ONE NAP':'LIFETIME');
    }
    const backup=['My recovery code',()=>{
      page('Keep this code private',text('Anyone with this code can use the upgrades. Save it somewhere private before moving to another device or clearing app data.')+
        '<textarea class="porch-box" aria-label="Private flight recovery code" rows="4" readonly></textarea>',[
          ['Select code',()=>panel.querySelector('textarea').select(),'air-select'],['Wallet',()=>query(),'air-wallet']
        ],'WALLET');
      panel.querySelector('textarea').value=wallet();
    },'air-code'];
    const restore=['Restore purchases',()=>{
      page('Restore flight wallet',text('Paste your private flight code. A valid code replaces the active wallet. Save your current code first.')+
        '<textarea class="porch-box" aria-label="Restore flight code" autocomplete="off" spellcheck="false" rows="4" maxlength="96"></textarea>',[
          ['Restore',()=>{
            const key=panel.querySelector('textarea').value.replace(/\s/g,'').toLowerCase();
            if(!valid(key))return toast('Check the 64 characters in your recovery code.');
            query('air-restore',null,key);
          },'air-restore'],backup
        ],'RESTORE');
    },'air-recover'];
    function options(info){
      const can=flying(),pass=info.pass===true,nap=info.nap||info.used;
      page(ticket?'Flight upgrades':'Flight wallet',
        text(pass?'Forever Flyer is active. Skip a flight whenever you like.':nap?'Your Cabin Nap is ready.':can?
          'Landing is free. Want to sleep through the flight?':'Buy an upgrade during a flight. Purchased naps wait here until you use them.')+
        fine(info.test?'Stripe test mode. No real charge.':'All upgrades are optional. Prices in real USD, charged once. No subscription.'),[
          pass&&can&&['Skip this flight',()=>skip(false),'air-skip'],
          nap&&!pass&&can&&['Take a nap',()=>flying()?query('air-use'):back(),'air-use','Use one skip and wake up at the gate'],
          !pass&&!nap&&can&&['Cabin Nap · $0.50',()=>confirm('nap',info.test),'air-nap','Skip one flight'],
          !pass&&!nap&&can&&['Forever Flyer · $5',()=>confirm('pass',info.test),'air-pass','Unlimited skips'],
          backup,restore
        ],info.test?'TEST':pass?'LIFETIME':nap?'ONE NAP':'WALLET');
    }
    query();
  }
  const checkReturn=()=>{if(!document.hidden)returnCheck?.();};
  window.addEventListener('focus',checkReturn);
  document.addEventListener('visibilitychange',checkReturn);
  return {open,pending,premium:()=>lifetime};
})();
