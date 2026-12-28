// One choice per installation, independent of the clock, player and save files.
'use strict';
window.FarmIcons=(()=>{
  const key='ancestral.icon.v2';
  // Installed alternate identities must stay stable across updates. Luna was
  // previously the primary image and moves to slot 10 to make room for home.
  const order=[0,10,1,2,3,4,5,6,7,8,9,11];
  const valid=i=>order.includes(i);
  const art=i=>'art/icon'+i+'.png';
  const android=()=>typeof window.AncestralNative?.setGameIcon==='function'?window.AncestralNative:null;
  const ios=()=>window.AncestralIconIOS;
  function read(k){
    try{return JSON.parse(localStorage.getItem(k));}catch{return null;}
  }
  let selected=0,changing=false;
  const current=()=>art(selected);
  function keep(i){
    selected=i;
    for(const img of document.querySelectorAll('.farm-mark,.brand-mark img,#kit-icons img'))img.src=current();
    let tag=document.querySelector('link[rel="icon"]');
    if(!tag){tag=document.createElement('link');tag.rel='icon';document.head.append(tag);}
    tag.href=current();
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
    if(document.hidden||changing||ios())return;
    let i=read(key);
    try{if(android())i=android().gameIcon();}catch{}
    if(valid(i)&&i!==selected)keep(i);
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
      '<small class="icon-result" role="status"></small></div>';
    const root=panel.firstChild,find=s=>root.querySelector(s),control=k=>find('[data-go="'+k+'"]');
    const status=find('.icon-result'),apply=control('apply');
    let at=selected;
    function draw(){
      const name=at===0?'Cabin':'Traveler';
      find('img').src=art(at);find('img').alt=at===0?'Cabin under the sun and moon':'Standing avatar '+order.indexOf(at);
      find('#icon-count').textContent=name+' · '+(order.indexOf(at)+1)+' / '+order.length;
      control('cabin').hidden=at===0;
      control('cabin').disabled=changing;
      apply.disabled=at===selected||changing;
      apply.textContent=changing?'Changing…':at===selected?'In use':api?'Use on Home Screen':'Use in game';
      apply.setAttribute('aria-pressed',String(at===selected));
      status.textContent='';
    }
    function move(delta){
      if(changing)return;
      at=order[(order.indexOf(at)+delta+order.length)%order.length];
      draw();
    }
    apply.onclick=async()=>{
      if(changing||at===selected)return;
      changing=true;draw();
      let success=false;
      try{success=!api||await api.setGameIcon(at)===true;}catch{}
      const saved=success&&keep(at);
      changing=false;draw();
      if(!success)status.textContent='Couldn’t change the Home Screen icon. Try again.';
      else if(!saved&&!api)status.textContent='This choice will last until you close the game.';
    };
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
  window.addEventListener('storage',e=>{if(e.key===key)refresh();});
  restore();
  return {button,refresh,current};
})();
