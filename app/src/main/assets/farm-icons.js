// Icons belong to the installation. The optional slideshow follows real local
// dates, never the player's calendar, time travel or an imported save.
'use strict';
window.FarmIcons=(()=>{
  const key='ancestral.icon.v2';
  // Installed alternate identities must stay stable across updates. Luna was
  // previously the primary image and moves to slot 10 to make room for home.
  const order=[0,10,1,2,3,4,5,6,7,8,9,11];
  const travelers=order.slice(1),dailyKey='ancestral.icon.daily.v1';
  const valid=i=>order.includes(i);
  const art=i=>'art/icon'+i+'.png';
  const android=()=>typeof window.AncestralNative?.setGameIcon==='function'?window.AncestralNative:null;
  const ios=()=>window.AncestralIconIOS;
  function read(k){
    try{return JSON.parse(localStorage.getItem(k));}catch{return null;}
  }
  let selected=0,changing=false,timer;
  function today(){
    const d=new Date();
    return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
  }
  function slideshow(){
    const value=read(dailyKey);
    return !ios()&&Number.isSafeInteger(value?.day)&&travelers.includes(value.first)?value:null;
  }
  function setSlideshow(plan){
    try{
      if(plan)localStorage.setItem(dailyKey,JSON.stringify(plan));
      else localStorage.removeItem(dailyKey);
    }catch{return false;}
    schedule(plan);
    return true;
  }
  function schedule(plan){
    clearTimeout(timer);
    if(!plan||document.hidden)return;
    // Local midnight can be more or less than 24 hours away.
    const midnight=new Date().setHours(24,0,0,0);
    timer=setTimeout(refresh,Math.max(100,midnight-Date.now()));
  }
  // Separate from the system icon. The only persistent setting is an opt-in
  // flag. The service chooses one directly connected account per local day.
  const peopleKey='ancestral.icon.people.v1',deviceKey='ancestral.family-device.v1';
  const rotate=()=>read(peopleKey)===true;
  const help='Rotate your connections’ portraits daily in the game header only.';
  let portrait='',tip=help,request=0,checkTimer;
  const current=()=>portrait||art(selected);
  function paintPortrait(){
    for(const img of document.querySelectorAll('.farm-mark,#kit-icons img')){
      img.src=current();img.classList.toggle('connected-portrait',!!portrait);
    }
    const button=document.querySelector('.icon-album [data-go="people"]');
    if(!button)return;
    button.setAttribute('aria-pressed',String(rotate()));
    button.querySelector('span').textContent=rotate()?'Daily portraits · On':'Daily portraits';
    const preview=button.querySelector('img');
    preview.hidden=!portrait;
    if(portrait)preview.src=portrait;else preview.removeAttribute('src');
    document.querySelector('.icon-people-status').textContent=tip;
  }
  function stopPortrait(message=help){
    request++;clearTimeout(checkTimer);
    portrait='';tip=message;paintPortrait();
  }
  function forgetPortrait(message){
    try{localStorage.removeItem(peopleKey);}catch{}
    stopPortrait(message);
  }
  async function refreshPortrait(){
    if(!rotate()||!window.FarmTrust||document.hidden)return stopPortrait();
    const id=++request,day=today();
    clearTimeout(checkTimer);
    // A foreground game may be open overnight or across a revocation.
    const midnight=new Date().setHours(24,0,0,0);
    checkTimer=setTimeout(refreshPortrait,Math.max(100,Math.min(900000,midnight-Date.now())));
    try{
      if(!navigator.onLine)throw Error();
      const device=FarmTrust.device();
      const data=await FarmTrust.api('trust-me',{portraits:true,day});
      if(id!==request)return;
      if(device!==localStorage.getItem(deviceKey))return forgetPortrait();
      if(!data.linked)return forgetPortrait('Open your account invitation or paste its link in Phone → Invite → Enter code.');
      if(!Number.isSafeInteger(data.count))throw Error();
      const face=data.portrait,role=['jason','mei','ramya'][face?.preset];
      const look=role?AvatarMaker.namedPreset(role,role==='jason'?'Male':'Female'):face?.appearance;
      portrait=look?AvatarMaker.image(AvatarMaker.normalize(look),'portrait'):'';
      tip=portrait?(data.count===1?'One connection':'One of '+data.count+' connections')+' · Game header only':
        'Your first confirmed connection will appear here.';
    }catch{
      if(id!==request)return;
      portrait='';tip='Can’t check your connections. Showing your usual icon.';
    }
    paintPortrait();
  }
  function togglePortrait(){
    if(rotate())return forgetPortrait();
    try{localStorage.setItem(peopleKey,'true');}catch{
      tip='Couldn’t save your portrait setting.';paintPortrait();return;
    }
    tip='Checking connections…';paintPortrait();refreshPortrait();
  }
  function keep(i){
    selected=i;
    paintPortrait();
    for(const img of document.querySelectorAll('.brand-mark img'))img.src=art(i);
    let tag=document.querySelector('link[rel="icon"]');
    if(!tag){tag=document.createElement('link');tag.rel='icon';document.head.append(tag);}
    tag.href=art(i);
    try{
      localStorage.setItem(key,JSON.stringify(i));
      localStorage.removeItem('ancestral.faces.v1');
      return true;
    }catch{return false;}
  }

  function restore(){
    const saved=read(key),old=read('ancestral.faces.v1');
    const pinned=Number.isInteger(old?.pin)&&old.pin>=0&&old.pin<10;
    let i=valid(saved)?saved:pinned?(old.pin===0?10:old.pin):0;
    const api=android();
    if(api){
      try{
        // Retire a previous daily rotation once. After migration Android's
        // actual launcher selection wins, including after clearing WebView data.
        const home=api.gameIcon();
        if(!valid(saved)&&old&&i!==home){
          if(!api.setGameIcon(i)&&valid(home))i=home;
        }else if(valid(home))i=home;
      }catch{}
    }
    keep(i);
    // iOS has always required an explicit tap, even in the old rotating album.
    // Reflect that choice in the game without initiating a system prompt.
    if(ios())ios().gameIcon().then(home=>{
      if(valid(home)&&!changing&&selected===i&&home!==i)keep(home);
    }).catch(()=>{});
  }
  function refresh(){
    refreshPortrait();
    if(document.hidden||changing||ios())return;
    const api=android(),plan=slideshow(),before=selected;
    schedule(plan);
    let i=read(key);
    try{if(api)i=api.gameIcon();}catch{return;}
    if(valid(i)&&i!==selected)keep(i);
    if(plan){
      const offset=travelers.indexOf(plan.first)+Math.max(0,today()-plan.day);
      const next=travelers[offset%travelers.length];
      if(next!==selected){
        // A missed week needs at most one change. If the launcher refuses,
        // leave its actual icon visible and try again on a later visit.
        try{if(!api||api.setGameIcon(next)===true)keep(next);}catch{}
      }
    }
    if(selected!==before)document.querySelector('.icon-album')?.dispatchEvent(new Event('iconchange'));
  }

  function button(panel){
    const b=document.createElement('button'),img=new Image();
    img.src=current();img.alt='';
    b.type='button';b.className='kit-action';b.id='kit-icons';b.append(img,'App icon');
    b.onclick=()=>albumPage(panel);
    return b;
  }
  function albumPage(panel){
    const api=ios()||android();
    panel.dataset.page='icons';
    panel.innerHTML='<div class="icon-album">'+
      '<div class="kit-pages"><button class="kit-action" data-go="back">‹ Settings</button><small id="icon-count" aria-live="polite"></small></div>'+
      '<div class="icon-picture"><button class="kit-action" data-go="prev" aria-label="Previous icon">‹</button>'+
      '<img alt=""><button class="kit-action" data-go="next" aria-label="Next icon">›</button></div>'+
      '<div class="kit-switch"><button data-go="cabin">Cabin</button><button data-go="apply"></button></div>'+
      '<div class="kit-switch icon-daily"><button data-go="daily"></button></div>'+
      '<small class="icon-result" role="status"></small>'+
      '<div class="icon-people"><div class="kit-switch"><button data-go="people" aria-describedby="people-tip">'+
      '<img alt="" hidden><span></span></button></div><small id="people-tip" class="icon-people-status" role="status"></small></div></div>';
    const root=panel.firstChild,find=s=>root.querySelector(s),control=k=>find('[data-go="'+k+'"]');
    const status=find('.icon-result'),apply=control('apply'),daily=control('daily');
    let at=selected;
    function draw(){
      const name=at===0?'Cabin':'Traveler';
      find('img').src=art(at);find('img').alt=at===0?'Cabin under the sun and moon':'Standing avatar '+order.indexOf(at);
      find('#icon-count').textContent=name+' · '+(order.indexOf(at)+1)+' / '+order.length;
      control('cabin').hidden=at===0;
      control('cabin').disabled=changing;
      const on=!!slideshow(),fixed=at===selected&&!on;
      apply.disabled=fixed||changing;
      apply.textContent=changing?'Changing…':fixed?'In use':on&&at===selected?'Keep this icon':api?'Use on Home Screen':'Use in game';
      apply.setAttribute('aria-pressed',String(fixed));
      daily.disabled=changing;
      daily.textContent=ios()?'Preview today’s traveler':on?'Daily slideshow · On':api?'Daily slideshow on Home Screen':'Daily slideshow in game';
      if(!ios())daily.setAttribute('aria-pressed',String(on));
      status.textContent='';
    }
    function move(delta){
      if(changing)return;
      at=order[(order.indexOf(at)+delta+order.length)%order.length];
      draw();
    }
    async function choose(icon,plan){
      if(changing)return;
      const old=slideshow();
      if((old||plan)&&!setSlideshow(plan)){
        status.textContent='Couldn’t save the slideshow setting.';return;
      }
      at=icon;
      changing=true;draw();
      let success=false;
      try{success=icon===selected||!api||await api.setGameIcon(icon)===true;}catch{}
      if(!success&&(old||plan))setSlideshow(old);
      const saved=success&&keep(icon);
      changing=false;draw();
      if(!success)status.textContent='Couldn’t change the Home Screen icon. Try again.';
      else if(!saved&&!api)status.textContent='This choice will last until you close the game.';
    }
    control('people').onclick=togglePortrait;
    paintPortrait();
    apply.onclick=()=>choose(at,null);
    daily.onclick=()=>{
      if(changing)return;
      // iOS previews only. The separate Apply tap authorizes the system sheet.
      if(ios()){at=travelers[today()%travelers.length];draw();return;}
      if(slideshow())return choose(selected,null);
      const first=at||travelers[0];
      choose(first,{day:today(),first});
    };
    root.addEventListener('iconchange',()=>{at=selected;draw();});
    control('cabin').onclick=()=>{at=0;draw();};
    control('back').onclick=()=>document.getElementById('kit-tab-settings').click();
    control('prev').onclick=()=>move(-1);
    control('next').onclick=()=>move(1);
    root.onkeydown=e=>{
      if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}
    };
    draw();panel.scrollTop=0;control('next').focus({preventScroll:true});
  }
  window.addEventListener('pageshow',refresh);
  window.addEventListener('online',refreshPortrait);
  window.addEventListener('offline',refreshPortrait);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('storage',e=>{
    if(!e.key||e.key===deviceKey)return forgetPortrait();
    if(e.key===peopleKey)return refreshPortrait();
    if(e.key===key||e.key===dailyKey){
      refresh();
      if(e.key===dailyKey)document.querySelector('.icon-album')?.dispatchEvent(new Event('iconchange'));
    }
  });
  restore();
  refresh();
  return {button,refresh,current,refreshPortrait,forgetPortrait};
})();
