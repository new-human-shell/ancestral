/* Only a whole release crosses the update boundary. The browser stages its
   offline cache. The two native bridges keep using their packaged scripts. */
'use strict';
window.FarmUpdates=(()=>{
  // Native checks start before app.js (and its global modal binding) loads.
  const modal=document.getElementById('modal');
  const android=window.AncestralUpdates;
  // The public walk revalidates static files on navigation. It has neither
  // a family storage bridge nor a service worker.
  const guest=!!window.FarmNameless?.active;
  const web=guest||window.AncestralNative?.platform==='web';
  const ios=window.AncestralNative?.platform==='ios'&&window.webkit?.messageHandlers?.homestead;
  const linux=web&&window.AncestralNative?.linux;
  const sw=web&&!guest&&!linux&&navigator.serviceWorker;
  const slot='ancestral.after-update';
  const wifiKey='ancestral.updates.wifi-only';
  let wifiOnly=false;
  if(android)try{wifiOnly=localStorage.getItem(wifiKey)==='1';}catch{wifiOnly=true;}
  const period=15*60*1000;
  let step='idle',last=0,watchdog,webRequest,applying=false,noticed='';
  let rollouts=0;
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
  const installable=()=>step==='ready'||(ios?step==='requested':step==='permission');
  const ready=()=>installable()||step==='family'&&!!next||['web','linux','refresh'].includes(step);
  const shortcut=()=>step==='ready'||step==='permission'||step==='web'||step==='refresh';
  const busy=()=>['checking','downloading','applying'].includes(step);
  const visible=()=>modal.open&&modal.dataset.kind==='life-updates';
  const status={
    linux:'A newer release is available. Update your Linux package or download the latest AppImage.',
    idle:'Check for a new version of Ancestral.',
    checking:'Looking for an update…',
    publishing:'A release is going live. You can keep playing while it finishes.',
    downloading:'Downloading and checking the update…',
    applying:ios?'Checking the update before installation…':'Switching to the new version…',
    current:'You’re up to date.',
    ready:ios?'iOS will ask you to confirm before it downloads the update.':'Downloaded and checked. Android will ask you to confirm.',
    requested:'Tap Install when iOS asks you to confirm. If the prompt didn’t appear, try again.',
    family:'Open family installs in Safari and choose Ancestral to update this device.',
    permission:'Allow installs from Ancestral in Android settings. Then come back to install the update.',
    metered:'Download now or wait for Wi-Fi. Data charges may apply.',
    web:guest?'A new version is ready.':'Refresh now or get the update next time you open Ancestral.',
    refresh:'Another window updated Ancestral. Refresh here when you’re ready.',
    failed:'Couldn’t verify an update. You can keep playing this version.',
    local:'This version can’t check for updates.'
  };
  function render(){
    const {show,text,fine}=FarmPage;
    const edition=guest?'Ancestral · Nameless':linux?'Linux':web?'Home Screen & web':ios?'iPhone & iPad':android?'Android':'Local build';
    const info=guest?'Updating keeps your robe and location. Other changes to this world reset.':
      linux?'Your saved game stays on this computer when you update.':web?'Refreshing keeps your saved game.':
      ios?'Ancestral checks automatically. Update in place to keep your sign-in and saved game.':
      android?'New updates download as you play. You choose when to install.':'';
    const root=show(guest?'Update All':'Updates',text(edition+(current?' · '+current:'')+(next?' → '+next:''))+
      '<div role="status">'+text(status[step])+'</div>'+fine(info),[
        step==='linux'&&['Linux downloads',()=>window.open('https://github.com/new-human-shell/ancestral/releases','_blank','noopener'),'linux-downloads'],
        (step==='web'||step==='refresh')&&[guest?'Update now':'Refresh now',apply,'apply-update'],
        step==='permission'&&['Allow installs',install,'allow-update'],
        step==='ready'&&['Install update',install,'install-update'],
        step==='requested'&&['Try again',install,'install-update'],
        (step==='requested'||step==='family')&&['Open family installs',familyInstalls,'family-update'],
        step==='metered'&&['Download now',()=>check(true),'download-update'],
        !busy()&&step!=='local'&&step!=='refresh'&&['Check again',()=>check(),'check-update'],
        ['Keep playing',closeModal,'later']
      ],'updates');
    if(android){
      const label=document.createElement('label'),box=document.createElement('input');
      label.className='update-wifi';box.type='checkbox';box.checked=wifiOnly;
      label.append(box,'Only use Wi-Fi for automatic downloads');
      root.append(label);
      box.onchange=()=>{
        wifiOnly=box.checked;
        try{localStorage.setItem(wifiKey,wifiOnly?'1':'0');}catch{}
        if(!wifiOnly&&step==='metered')check(true);
      };
    }
  }
  function badge(button){
    if(!button)return;
    button.toggleAttribute('data-update-ready',shortcut());
    button.setAttribute('aria-label',shortcut()?'Settings · Update ready':'Settings');
  }
  function reply(value,before=current,after=''){
    clearTimeout(watchdog);
    const heartbeat=value==='downloading'&&step===value&&current===before&&next===after;
    if(!Object.hasOwn(status,value))value='failed';
    step=value;current=before;next=after;
    if(busy())watchdog=setTimeout(()=>{
      applying=false;
      reply('failed');
    },value==='downloading'?180000:45000);
    if(heartbeat)return;
    if(value==='publishing'&&rollouts<6)watchdog=setTimeout(()=>{
      if(!document.hidden)check(false,true);
    },10000);
    badge(document.getElementById('farm-settings'));
    for(const node of document.querySelectorAll('[data-app="updates"],.sys-home [data-system="updates"],[data-kit-action="install-update"]'))
      node.dispatchEvent(new Event('updatebadge'));
    if(visible())render();
    else if(web&&ready()&&noticed!==(next||step)){
      noticed=next||step;
      toast(guest?'New version available. Open Update All on your phone.':'An update is available. Open Updates on your in-game phone.');
    }
  }
  function familyInstalls(){
    if(!ios||!['requested','family'].includes(step))return;
    rememberSpot();
    try{ios.postMessage({op:'release',args:['family']});}catch{reply('failed');}
  }
  function install(){
    if(!installable())return;
    rememberSpot();
    reply('applying',current,next);
    try{
      if(ios)ios.postMessage({op:'release',args:['install']});
      else android.install();
    }catch{reply('failed');}
  }
  function staged(worker,refreshNow){
    if(!worker)return reply('current');
    if(!canSwitch()&&!(refreshNow&&visible()&&!document.hidden))return reply('web');
    applying=true;reply('applying');
    worker.postMessage('ancestral-apply');
  }
  // Both the public walk and Linux can check the version without a worker.
  async function checkpointCheck(){
    const response=await fetch('./ancestral-checkpoint.json?latest',{
      cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(12000)});
    if(!response.ok)throw Error();
    const {version}=await response.json();
    if(!/^\d+\.\d+\.\d+$/.test(version))throw Error();
    const installed=current.split('.').map(Number);
    const diff=version.split('.').map((v,i)=>Number(v)-installed[i]).find(d=>d!==0);
    if(diff>0)reply(guest?'web':'linux',current,version);
    else reply('current');
  }
  async function browserCheck(request){
    if(!sw)return reply('local');
    const pending=()=>webRequest===request&&step==='checking';
    const reg=await sw.getRegistration()||await sw.register('./sw.js');
    if(!reg.active)await sw.ready;
    if(!pending())return;
    // A waiting copy may already be several pushes behind. Offline, it is
    // still safe to apply the last complete copy.
    try{await reg.update();}catch(error){if(!reg.waiting&&!reg.installing)throw error;}
    if(!pending())return;
    const worker=reg.installing;
    if(!worker)return staged(reg.waiting,request.refreshNow);
    const watch=()=>{
      // A waiting worker later becomes redundant as the next one installs.
      // Its old Refresh now request must never apply to the next check.
      if(pending()&&worker.state==='installing')return;
      worker.removeEventListener('statechange',watch);
      if(!pending())return;
      if(worker.state==='redundant'&&!reg.waiting)return reply('failed');
      staged(reg.waiting,request.refreshNow);
    };
    worker.addEventListener('statechange',watch);watch();
  }
  function check(download=false,retry=false,refreshNow=false){
    if(busy()||step==='refresh')return;
    rollouts=retry?rollouts+1:0;
    last=Date.now();
    reply(download?'downloading':'checking',current,download?next:'');
    try{
      if(android)android.check(download||!wifiOnly);
      else if(ios)ios.postMessage({op:'release',args:['check']});
      else if(linux||guest)checkpointCheck().catch(()=>reply('failed'));
      else if(web){
        const request=webRequest={refreshNow};
        browserCheck(request).catch(()=>{
          if(webRequest===request&&step==='checking')reply('failed');
        });
      }
      else reply('local');
    }catch{reply('failed');}
  }
  const release=()=>document.querySelector('meta[name="ancestral-version"]')?.content||window.AncestralBundleVersion;
  function rememberSpot(onExit=false){
    if(!window.FarmGame?.isOpen()||FarmLife.visiting)return;
    try{
      const key=FarmLife.keyFor(FarmLife.profile),saved=slot+'.'+key;
      if(FarmGame.inspect().asleep){
        localStorage.removeItem(saved);
        if(web)sessionStorage.removeItem(slot);
        return;
      }
      const point=FarmDay.position();
      delete point.label;
      const raw=JSON.stringify({key,point,town:FarmTowns.key,at:Date.now(),onExit,release:release()});
      // Keep ordinary reloads tab-local. A new native process, installed PWA
      // or closed browser tab can only consume the copy after a version change.
      if(web)sessionStorage.setItem(slot,raw);
      if(!guest)localStorage.setItem(saved,raw);
    }catch{}
  }
  function reload(){
    rememberSpot();
    location.reload();
  }
  function valid(point){
    return point&&['outside','inside'].includes(point.scene)&&
      typeof point.map==='string'&&/^[a-zA-Z0-9:_-]{1,100}$/.test(point.map)&&
      (point.scene!=='outside'||point.map==='outside')&&
      (point.house==null||typeof point.house==='string')&&
      [point.x,point.y].every(n=>Number.isFinite(n)&&Math.abs(n)<1000000)&&
      ['up','down','left','right'].includes(point.face)&&
      (point.preview===null||Number.isInteger(point.preview)&&point.preview>=0&&point.preview<1440)&&
      (point.previewDate===null||/^\d{4}-\d\d-\d\d$/.test(point.previewDate)&&Number.isFinite(Date.parse(point.previewDate)));
  }
  function restore(){
    if(!(web||android||ios)||!FarmGame.isOpen()||FarmLife.visiting)return;
    const key=FarmLife.keyFor(FarmLife.profile),saved=slot+'.'+key;
    let spot;
    try{
      const raw=web&&sessionStorage.getItem(slot);
      if(raw){
        const tab=JSON.parse(raw);
        if(tab.key===key){
          sessionStorage.removeItem(slot);
          if(Date.now()-tab.at<120000&&(!tab.onExit||performance.getEntriesByType('navigation')[0]?.type==='reload'))spot=tab;
        }
      }
      const old=localStorage.getItem(saved);
      if(old){
        localStorage.removeItem(saved);
        const copy=JSON.parse(old);
        if(!spot&&copy.release&&copy.release!==release())spot=copy;
      }
    }catch{}
    if(spot?.key!==key||!valid(spot.point)||FarmGame.inspect().asleep)return;
    const {town,point}=spot;
    // An update can land between bedtime and the morning. Preserve the
    // new bedroom routine for someone already inside, never recall a walk.
    if(point.preview===null&&!point.previewDate&&FarmWilmingtonVisit.inside(point.map)&&
        FarmGame.inspect().sitting==='bed'&&FarmWilmingtonVisit.bedtime(FarmDay.time()))return;
    const before=FarmDay.position();
    if(point.preview!==null||point.previewDate){FarmDay.restoreClock(point);FarmGame.recast();}
    if(point.house==='story:parents'&&point.map.startsWith('parents'))FarmGame.visitParents();
    // Shared junctions need the original city. Other interiors identify
    // their own city, and standWhere checks doors and moved obstacles.
    if(FarmCherokee.locked(point.map)){
      FarmGame.visitPlace('cherokee-lane');
      FarmGame.note('The key no longer fits.',4);
      return;
    }
    const townGone=FarmTowns.has(point.map)&&!FarmTowns.all.some(c=>c.id===town);
    if(!townGone&&FarmGame.standWhere({...point,townId:town}))return;
    FarmDay.restoreClock(before);
    FarmEndOfTime.enter();
  }
  function apply(){
    if(step==='refresh'||guest&&step==='web')return reload();
    // The waiting copy may have been overtaken while Updates was open.
    if(step==='web')check(false,false,true);
  }
  function resume(){
    if(document.hidden||busy())return;
    const age=Date.now()-last;
    if(step==='permission'||step==='publishing'||step==='failed'||step==='metered'||
        age>=period||((android||ios)&&!ready()&&age>=10000))check();
  }
  function open(){
    opening=false;
    if(webRequest)webRequest.refreshNow=false;
    // Native installation already revalidates the displayed version on tap.
    // Opening a completed download should never put the player back in a queue.
    if(!busy()&&(web||(!ready()&&step!=='metered')))check();
    render();
  }
  if(ios||android||web){
    if(sw){
      const playing=()=>{opening=false;};
      for(const event of ['pointerdown','keydown','input','click','pagehide','visibilitychange'])
        window.addEventListener(event,playing,{capture:true,once:true});

      let controlled=!!sw.controller;
      sw.addEventListener('controllerchange',()=>{
        if(!controlled){controlled=true;return;}
        if(applying&&(visible()||canSwitch()))reload();
        else{applying=false;reply('refresh');}
      });
    }
    // A guest carries a spot only across an explicit Update now, never an ordinary reload.
    if(!guest){
      window.addEventListener('pagehide',event=>{
        if(!event.persisted&&!applying)rememberSpot(true);
      });
      document.addEventListener('visibilitychange',()=>{
        if(document.hidden&&!applying)rememberSpot(true);
      });
    }
    // Publish FarmUpdates before a fast native cache hit can answer. No
    // need to wait for the game's remaining scripts, art or an open menu.
    if(android||ios)queueMicrotask(()=>check());
    // browser-bridge registers and downloads the first web release on load.
    // Only an existing controller needs to look for its replacement.
    else if(!sw||sw.controller)window.addEventListener('load',()=>check(),{once:true});
    setInterval(resume,period);
    document.addEventListener('visibilitychange',resume);
    window.addEventListener('online',()=>{if(step==='failed'||step==='metered')check();});
  }
  function quick(){
    opening=false;
    if(!ready())return open();
    render();
    if(step==='web'||step==='refresh')apply();
    else if(step==='family')familyInstalls();
    else if(installable())install();
  }
  return {open,reply,resume,ready,quick,restore,badge,shortcut,
    get version(){return current||((android||ios)&&window.AncestralBundleVersion)||'';},
    get offered(){return next;},
    action:()=>({requested:'Try again',family:'Open family installs',metered:'Download update',permission:'Allow installs'})[step]||
      (ready()?(ios||android?'Install update':'Update now'):'Check for updates')};
})();
