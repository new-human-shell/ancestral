/* The same little yellow case in every play space. A child can walk
   straight over the rug or play from the door. */
'use strict';
window.FarmABCTablets=(()=>{
  // Centre of the stand, in room pixels. The loft is up the kitchen stairs.
  const homes={
    school:[['class',172,110]],
    rabbit:[['rug',117,248]],
    upstairs:[['bedroom',115,138,0],['cinema',830,101]],
    yard:[['picnic',207,236,0]],
    parents:[['sofa',507,79,9]],
    'parents-loft':[['tent',121,105]],
    'parents-up':[['guest',80,140]]
  };
  const ink='#322242',sun='#ffd054',cream='#fff5c7';
  let stamp;
  function makeStamp(){
    const c=document.createElement('canvas');c.width=45;c.height=31;
    const {rect:r,poly:f}=FarmArt.brush(c.getContext('2d'));
    function rounded(x,y,w,h,color){
      r(x+2,y,w-4,h,color);r(x,y+2,w,h-4,color);r(x+1,y+1,w-2,h-2,color);
    }
    rounded(0,0,45,31,ink);rounded(1,1,43,29,'#c56a37');rounded(1,1,43,27,sun);
    r(3,1,39,1,cream);r(20,1,5,1,'#ab5b32');r(20,27,5,1,ink);
    rounded(4,3,37,23,ink);r(5,4,35,21,'#293d68');
    // Soft corner grips, a red roof, three chunky letters and a play key.
    for(const x of [1,41]){
      rounded(x-1,8,5,15,ink);r(x,9,3,13,'#29ad9f');r(x,10,2,10,'#9af4c5');
      r(x+1,13,1,4,'#29ad9f');
    }
    f([[7,11],[22,4],[38,11]],'#eb5a53');
    f([[7,11],[22,6],[38,11]],'#ff9574');
    r(10,10,25,2,ink);r(13,10,19,1,'#e95c5b');
    const glyphs=['25755','65656','34443'];
    for(let i=0;i<3;i++){
      const x=8+i*9;
      for(let j=0;j<5;j++)for(let k=0;k<3;k++){
        if(glyphs[i][j]&(4>>k))r(x+2*k,13+2*j,2,2,['#ff9486','#ffdc61','#91ffd4'][i]);
      }
    }
    f([[34,14],[39,18],[34,22]],cream);
    return c;
  }
  function draw(d,p,x,y,clock){
    p.ellipse(x,y,24,3,'#361f443f');
    d.drawImage(stamp||(stamp=makeStamp()),x-22,y-30);
    for(const side of [-1,1]){
      const pulse=Math.round(1.5+side*Math.sin(clock*2.2));
      const a=x+side*22,b=y-(side>0?30:24)-pulse;
      p.rect(a-pulse,b,2*pulse+1,1,sun);p.rect(a,b-pulse,1,2*pulse+1,cream);
      p.rect(a,b,1,1,'#fff');
    }
  }
  function place(room,map){
    const spots=homes[room];
    if(!spots)return;
    const tablets=spots.map(([key,x,y,approach=6])=>({
      kind:'look',id:'abc-'+key,abcTablet:true,label:'ABC House',x,y:y+approach,
      hitbox:room==='parents'?{x:x-13,y:y-17,w:26,h:20}:{x:x-25,y:y-31,w:50,h:37}
    }));
    map.abcTablets=tablets;
    map.targets.push(...tablets);
    const paint=map.paint;
    map.paint=function(d,p,clock,time,sprites,player){
      paint.call(this,d,p,clock,time,sprites,player);
      for(const [,x,y] of spots)sprites.push({y,draw:()=>room==='parents'?d.drawImage(stamp||(stamp=makeStamp()),x-11,y-15,23,16):draw(d,p,x,y,clock)});
    };
  }
  // Older saves predate the install choice. Keep existing lessons and shortcuts.
  // Playing at the school, on a shared tablet or in a duel mustn't add an app.
  function installed(){
    if(FarmLife.role==='luna'||FarmTogether.tabletActive())return true;
    const {get}=FarmLife;
    return get('abcHouseInstalled')??!!(get('abcHouse')||get('abcHouseFour')||get('abcHouseAge')||
      ['phonePins','appStars.phone'].some(k=>Array.isArray(get(k))&&get(k).includes('abcHouse')));
  }
  function beforePlay(){
    if(FarmLife.get('abcHouseInstalled')==null)FarmLife.set('abcHouseInstalled',installed());
  }
  const install=()=>installed()||FarmLife.merge({abcHouseInstalled:true});
  function play(){
    const {show,canvas,animate}=FarmPage;
    const leave=()=>FarmNavigation.pop()||closeModal();
    const open=()=>{leave();window.ABCHouse.open();};
    const root=show('ABC House',canvas(144,48,'The yellow ABC tablet on a desk beside a stack of books'),[
      !installed()&&['Play here',open,'abc-play','Keep your progress without installing.']
    ],'abc-tablet');
    FarmDevices.gift(root,'abcHouse','Trace letters, count and match.',installed,()=>{
      if(installed())return open();
      if(install()){leave();toast('ABC House added to your in-game phone.');}
    },installed()?'abc-open':'abc-install','abc-real');
    animate(root,(p,n,d)=>{
      const {rect:r,ellipse:e}=p;
      r(0,0,144,48,'#8accc1');r(0,30,144,3,'#9c5d42');r(0,33,144,15,'#e3ac68');
      for(let x=0;x<144;x+=12)r(x,0,2,30,'#70b8b3');
      e(26,38,17,2,'#ab714c');e(115,38,10,2,'#ab714c');
      ['#b64251','#425786',sun].forEach((color,i)=>{
        const x=13+i*2,y=33-i*6;
        r(x,y,24,6,ink);r(x+1,y+1,22,4,color);r(x+4,y+2,19,2,cream);
      });
      r(115,18,2,14,'#2d6e56');e(111,22,5,3,'#458457');e(120,17,5,3,'#397357');
      r(109,28,14,10,ink);r(110,29,12,8,'#d45a46');r(108,28,16,3,'#ff9872');
      draw(d,p,72,39,n/6);
    },160);
  }
  const caption=()=>installed()?'Trace, count and match':'Play or add to phone';
  function entry(){
    return ['ABC House',play,'abc-house',caption()];
  }
  function markEntry(root){
    const icon=makeStamp(),button=root.querySelector('[data-choice=abc-house]');
    icon.setAttribute('aria-hidden','true');
    button.prepend(icon);
    root.closest('form').addEventListener('farm-resume',()=>{button.querySelector('small').textContent=caption();});
  }
  return {place,makeStamp,entry,markEntry,installed,install,beforePlay,play};
})();
