/* Only a whole release crosses the update boundary. The browser stages its
   offline cache. The two native bridges keep using their packaged scripts. */
'use strict';
window.FarmUpdates=(()=>{
  const android=window.AncestralUpdates;
  const web=window.AncestralNative?.platform==='web';
  const ios=window.AncestralNative?.platform==='ios'&&window.webkit?.messageHandlers?.homestead;
  const sw=web&&navigator.serviceWorker;
  const slot='ancestral.after-update';
  const period=15*60*1000;
  let step='idle',last=0,watchdog,registration,applying=false,noticed='';
  // Only the tab that is opening can switch automatically. As soon as the
  // player interacts, leave the verified update for Updates or the next load.
  let opening=!!sw?.controller&&!location.hash&&!location.search&&!document.hidden;
  function canSwitch(){
    if(!opening||document.hidden||performance.now()>=30000)return false;
    if(!modal.open)return true;
    // First launch shows the invitation form before the worker can finish.
    // Leave pasted links, in-flight requests and restored input alone.
    const entry=modal.querySelector('.invite-entry');
    return !!entry&&!entry.value&&!modal.querySelector('[aria-busy]')&&!location.hash&&!location.search;
  }
  let current=document.querySelector('meta[name="ancestral-version"]')?.content||'',next='';
  const ready=()=>['ready','permission','ipa','web','refresh','metered'].includes(step);
  const busy=()=>['checking','downloading','applying'].includes(step);
  const visible=()=>modal.open&&modal.dataset.kind==='life-updates';
  const status={
    idle:'Check for a new version of Ancestral.',
    checking:'Looking for an update…',
    downloading:'Downloading and checking the update…',
    applying:'Switching to the new version…',
    current:'You’re up to date.',
    ready:'Ready to install. Android will ask you to confirm.',
    permission:'Allow installs from Ancestral in Android settings. Then come back to install the update.',
    metered:'Download now or wait for Wi-Fi. Data charges may apply.',
    ipa:'This saves a file to Files. You’ll need to sign it before you can install the update.',
    web:'Refresh now or get the update next time you open Ancestral.',
    refresh:'Another window updated Ancestral. Refresh here when you’re ready.',
    failed:'Couldn’t verify an update. You can keep playing this version.',
    local:'This version can’t check for updates.'
  };
  function render(){
    const {show,text,fine}=FarmPage;
    const edition=web?'Home Screen & web':ios?'iPhone & iPad':android?'Android':'Local build';
    const info=web?'Refreshing keeps your saved game.':
      ios?'Ancestral checks for updates automatically.':
      android?'Ancestral checks automatically. Android may restart the app after an update.':'';
    show('Updates',text(edition+(current?' · '+current:'')+(next?' → '+next:''))+
      '<div role="status">'+text(status[step])+'</div>'+fine(info),[
        (step==='web'||step==='refresh')&&['Refresh now',apply,'apply-update'],
        step==='permission'&&['Allow installs',install,'allow-update'],
        step==='ready'&&['Install update',install,'install-update'],
        step==='ipa'&&['Save unsigned IPA',()=>check(true),'save-ipa'],
        step==='metered'&&['Download now',()=>check(true),'download-update'],
        !busy()&&step!=='local'&&step!=='refresh'&&['Check again',()=>check(),'check-update'],
        ['Keep playing',closeModal,'later']
      ],'updates');
  }
  function reply(value,before=current,after=''){
    clearTimeout(watchdog);
    if(!Object.hasOwn(status,value))value='failed';
    step=value;current=before;next=after;
    if(busy())watchdog=setTimeout(()=>{
      applying=false;
      reply('failed');
    },value==='downloading'?180000:45000);
    window.FarmMail?.badge();
    if(visible())render();
    else if(ready()&&noticed!==(next||step)){
      noticed=next||step;
      toast('An update is available. Open Updates on your in-game phone.');
    }
  }
  function install(){
    if(!['ready','permission'].includes(step))return;
    reply('applying',current,next);
    try{android.install();}catch{reply('failed');}
  }
  function staged(){
    if(canSwitch()&&registration.waiting)apply();
    else reply('web');
  }
  async function browserCheck(){
    if(!sw)return reply('local');
    const reg=await sw.getRegistration()||await sw.register('./sw.js');
    if(!reg.active)await sw.ready;
    registration=reg;
    // A waiting copy may already be several pushes behind. Offline, it is
    // still safe to apply the last complete copy.
    if(!reg.installing){
      try{await reg.update();}catch(error){if(!reg.waiting)throw error;}
    }
    if(step!=='checking')return;
    const worker=reg.installing;
    if(!worker)return reg.waiting?staged():reply('current');
    const watch=()=>{
      if(step!=='checking')return;
      if(worker.state==='installed')staged();
      else if(worker.state==='redundant')reg.waiting?staged():reply('failed');
    };
    worker.addEventListener('statechange',watch);watch();
  }
  function check(download=false){
    if(busy()||step==='refresh')return;
    last=Date.now();
    reply(download?'downloading':'checking',current,download?next:'');
    try{
      if(android)android.check(download);
      else if(ios)ios.postMessage({op:'release',args:[download?'download':'check']});
      else if(web)browserCheck().catch(()=>reply('failed'));
      else reply('local');
    }catch{reply('failed');}
  }
  function rememberSpot(onExit=false){
    // Saves are written on each action. Only the player's current spot needs
    // to cross this refresh. Keep it in this tab and bind it to this player.
    try{
      if(FarmGame.isOpen()&&!FarmLife.visiting&&!FarmGame.inspect().asleep)
        sessionStorage.setItem(slot,JSON.stringify({key:FarmLife.keyFor(FarmLife.profile),
          point:FarmDay.position(),town:FarmTowns.key,at:Date.now(),onExit}));
    }catch{}
  }
  function reload(){
    rememberSpot();
    location.reload();
  }
  function restore(){
    try{
      const raw=sessionStorage.getItem(slot);
      if(!raw)return;
      sessionStorage.removeItem(slot);
      const {key,point,town,at,onExit}=JSON.parse(raw);
      if(onExit&&performance.getEntriesByType('navigation')[0]?.type!=='reload')return;
      if(Date.now()-at>120000||!FarmGame.isOpen()||FarmLife.visiting||FarmGame.inspect().asleep||
        key!==FarmLife.keyFor(FarmLife.profile)||!point||![point.x,point.y].every(Number.isFinite))return;
      if(point.preview!==null||point.previewDate){FarmDay.restoreClock(point);FarmGame.recast();}
      if(FarmTowns.has(point.map)&&FarmTowns.all.some(c=>c.id===town)){
        // Exiting the opening house writes its own city. Step outside first.
        FarmGame.lane();
        FarmLife.set('townId',town);
      }
      FarmGame.standWhere(point);
    }catch{}
  }
  function apply(){
    if(step==='refresh')return reload();
    if(!registration?.waiting)return check();
    applying=true;reply('applying');
    registration.waiting.postMessage('ancestral-apply');
  }
  function resume(){
    if(!document.hidden&&(step==='permission'||Date.now()-last>=period))check();
  }
  function open(){
    opening=false;
    if(!busy()&&!ready())check();
    render();
  }
  if(ios||android||web){
    if(sw){
      const playing=()=>{opening=false;};
      for(const event of ['pointerdown','keydown','input','click','pagehide','visibilitychange'])
        window.addEventListener(event,playing,{capture:true,once:true});
      window.addEventListener('pagehide',event=>{
        if(!event.persisted&&!applying)rememberSpot(true);
      });
      let controlled=!!sw.controller;
      sw.addEventListener('controllerchange',()=>{
        if(!controlled){controlled=true;return;}
        if(applying&&(visible()||canSwitch()))reload();
        else{applying=false;reply('refresh');}
      });
    }
    window.addEventListener('load',()=>{
      if(web)restore();
      if(opening)check();
      else setTimeout(resume,5000);
      setInterval(resume,period);
    },{once:true});
    document.addEventListener('visibilitychange',resume);
    window.addEventListener('online',()=>{if(step==='failed'||step==='metered')check();});
  }
  function quick(){
    opening=false;
    if(!ready())return open();
    render();
    if(step==='web'||step==='refresh')apply();
    else if(step==='ready'||step==='permission')install();
    else if(step==='ipa'||step==='metered')check(true);
  }
  return {open,reply,resume,ready,quick,action:()=>({ipa:'Save unsigned IPA',metered:'Download update',permission:'Allow installs'})[step]||(ready()?'Update now':'Check for updates')};
})();
