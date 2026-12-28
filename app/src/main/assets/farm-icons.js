// The picture belongs to the installation. Neither a visit to 2015 nor a
// different player's save should change tomorrow's launcher icon.
'use strict';
window.FarmIcons=(()=>{
  const album=[
    ['Two cups','One is still warm.'],
    ['The cardigan','You saved me a seat.'],
    ['Kitchen light','Somebody remembered the basil.'],
    ['Aisle seven','She let me go ahead of her.'],
    ['After class','I locked mine to yours.'],
    ['First snow','The little one used to fit.'],
    ['Enclosed','It kept its color all these years.'],
    ['Make a wish','We got down to two.'],
    ['Still up','I left it open for you.']
  ];
  const key='ancestral.icon.v1',count=album.length;
  const valid=n=>Number.isInteger(n)&&n>=0&&n<count;
  const wrap=i=>((i%count)+count)%count;
  const art=i=>'art/icon'+i+'.png';
  function day(){
    const n=new Date();
    return Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/86400000;
  }
  let prefs={};
  try{prefs=JSON.parse(localStorage.getItem(key))||{};}catch{}
  if(!prefs||typeof prefs!=='object'||Array.isArray(prefs)||!Number.isSafeInteger(prefs.start)||!valid(prefs.first))prefs={start:day(),first:0};
  if(!valid(prefs.pin))delete prefs.pin;
  if(!Array.isArray(prefs.opens)||prefs.opens.length!==count||!prefs.opens.every(v=>Number.isSafeInteger(v)&&v>=0))
    prefs.opens=album.map(()=>0);
  const index=()=>prefs.pin??wrap(day()-prefs.start+prefs.first);
  const current=()=>art(index());
  function save(){
    try{localStorage.setItem(key,JSON.stringify(prefs));return true;}catch{return false;}
  }
  const android=()=>typeof window.AncestralNative?.setGameIcon==='function'?window.AncestralNative:null;
  let applied=-1,lastDay,success=true;
  function refresh(){
    if(document.hidden)return;
    const i=index(),today=day(),api=android();
    // An open is the initial page load, or the first return on a new day.
    // Browsing the album, holding a button and resuming do not count again.
    if(today!==lastDay){prefs.opens[i]++;save();lastDay=today;}
    if(applied===i&&success)return;
    applied=i;
    for(const img of document.querySelectorAll('.farm-mark,.brand-mark img,#kit-icons img'))img.src=art(i);
    let tag=document.querySelector('link[rel="icon"]');
    if(!tag){tag=document.createElement('link');tag.rel='icon';document.head.append(tag);}
    tag.href=art(i);
    try{success=!api||api.gameIcon()===i||api.setGameIcon(i)===true;}
    catch{success=false;}
  }
  function button(panel){
    const b=document.createElement('button'),img=new Image();
    img.src=current();img.alt='';
    b.type='button';b.className='kit-action';b.id='kit-icons';b.append(img,'App icon');
    b.onclick=()=>albumPage(panel);
    return b;
  }
  function albumPage(panel){
    const ios=window.AncestralIconIOS;
    panel.dataset.page='icons';
    panel.innerHTML='<div class="icon-album">'+
      '<div class="kit-pages"><button class="kit-action" data-go="back">‹ Settings</button><small id="icon-count"></small></div>'+
      '<div class="icon-picture"><button class="kit-action" data-go="prev" aria-label="Previous icon">‹</button>'+
      '<img alt=""><button class="kit-action" data-go="next" aria-label="Next icon">›</button></div>'+
      '<div class="icon-caption" aria-live="polite"><strong></strong><p></p><small></small></div>'+
      '<div class="kit-switch"><button data-go="daily">Daily</button><button data-go="pin">Keep this one</button></div>'+
      (ios?'<button class="kit-action" data-go="ios">Use on Home Screen</button>':'')+
      '<small class="icon-result" role="status"></small></div>';
    const root=panel.firstChild,find=s=>root.querySelector(s),control=k=>find('[data-go="'+k+'"]');
    const status=find('.icon-result'),say=s=>status.textContent=s;
    let at=index(),home=-1,changing=false;
    function draw(){
      const [name,note]=album[at],n=prefs.opens[at];
      find('img').src=art(at);find('img').alt=name;
      find('#icon-count').textContent=(at+1)+' / '+count;
      find('strong').textContent=name;find('p').textContent=note;
      find('.icon-caption small').textContent=n+' open'+(n===1?'':'s')+(at===index()?'  ·  In use':'');
      control('daily').setAttribute('aria-pressed',String(prefs.pin===undefined));
      control('pin').setAttribute('aria-pressed',String(prefs.pin===at));
      if(ios){
        control('ios').disabled=at===home||changing;
        control('ios').textContent=home===at?'On Home Screen':'Use on Home Screen';
      }
      say(!success?'Launcher busy. Try again.':'');
    }
    function move(delta){at=wrap(at+delta);draw();}
    function choose(pin){
      if(pin)prefs.pin=at;
      else{delete prefs.pin;prefs.start=day();prefs.first=at;}
      const ok=save();refresh();draw();
      if(!ok)say('Couldn’t keep this choice.');
    }
    control('daily').onclick=()=>choose(false);
    control('pin').onclick=()=>choose(true);
    control('back').onclick=()=>document.getElementById('kit-tab-settings').click();
    control('prev').onclick=()=>move(-1);
    control('next').onclick=()=>move(1);
    root.onkeydown=e=>{
      if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}
    };
    if(ios){
      // iOS acknowledges a Home Screen change. Never ask on launch or resume.
      ios.gameIcon().then(i=>{if(home===-1&&valid(i)){home=i;draw();}}).catch(()=>{});
      control('ios').onclick=async()=>{
        const chosen=at;
        changing=true;draw();
        let ok=false;
        try{ok=await ios.setGameIcon(chosen);}catch{}
        if(ok)home=chosen;
        changing=false;draw();if(!ok)say('Couldn’t change the Home Screen icon.');
      };
    }
    draw();panel.scrollTop=0;control('next').focus({preventScroll:true});
  }
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  window.addEventListener('focus',refresh);
  refresh();
  return {button,refresh,current};
})();
