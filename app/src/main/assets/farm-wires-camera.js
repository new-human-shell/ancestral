/* Only a game canvas. Does not open a camera, photo picker or messaging
   app. Plate and focus are local to the open modal. */
'use strict';
window.FarmWireCamera=(()=>{
  const L=FarmWireLife,F=FarmWireFilm,{wrap,option,canvas,inbox,chat}=F;
  const speed=335;
  function slide(id,label,max,v){
    return '<label class="wire-slider"><span>'+label+'</span><input aria-label="'+label+'" type="range" data-wire="'+id+'" min="0" max="'+max+'" step="1" value="'+v+'"><output></output></label>';
  }
  function camera(n,p,hold=false){
    if(!L.own()||!L.is(n))return;
    if(L.choice(n)==null)return FarmWireTalk.show(n);
    const ns=L.nights[n],again=!!L.photo(n);
    const scene=L.locate(n,p)||{f:0,x:37};
    let playing=!hold&&FarmSkyArt.motion(),prior=null,last=null,pointer=null;
    const root=FarmPage.show(ns.spot,wrap(
      '<div class="wire-time"><span>'+esc(ns.time)+'</span><span data-wire="where"></span></div>'+
      canvas(ns.view+' Drag to look around. Tap to stop or start.')+
      '<div class="wire-tools">'+option('play',playing?'Pause':'Play')+option('shutter','Take photo','wire-main')+'</div>'+
      slide('pan','View',128,scene.x)+slide('frame','Frame',23,scene.f)+
      '<div class="wire-move">'+option('left','← Left')+option('prev','−1')+option('next','+1')+option('right','Right →')+'</div>'+
      '<p>'+esc(ns.view)+'</p><details class="wire-cue"><summary>Help finding a small detail</summary>'+
      '<p>'+esc(ns.cue)+'</p>'+option('assist','Find that moment')+'</details>',
      'elevenseconds'),[
      again&&['What we kept',()=>FarmWirePhotos.stack(n),'roll'],chat(n),inbox,L.back
    ],'wire');
    const el=id=>root.querySelector('[data-wire="'+id+'"]');
    const play=el('play'),where=el('where'),xbar=el('pan'),time=el('frame');
    const c=root.querySelector('canvas'),d=c.getContext('2d'),draw=F.make();
    c.classList.add('wire-finder');
    function paint(){
      const snap=scene.f*129+scene.x;
      if(last===snap)return;
      last=snap;draw(d,n,scene,true);
      xbar.value=scene.x;time.value=scene.f;
      xbar.nextElementSibling.textContent=scene.x===64?'·':(scene.x<64?'L ':'R ')+Math.abs(scene.x-64);
      time.nextElementSibling.textContent=(scene.f+1)+'/24';
      time.setAttribute('aria-valuetext',(scene.f+1)+' of 24');
      const focus=L.judge(n,scene.f,scene.x)===2;
      where.textContent=focus?'In focus':scene.x<64?'Left side':'Right side';
      where.classList.toggle('in-focus',focus);
    }
    let tick=0;
    function schedule(){
      clearTimeout(tick);
      if(playing)tick=setTimeout(()=>{
        if(!c.isConnected||!modal.open)return;
        if(!document.hidden){scene.f=(scene.f+1)%24;paint();}
        schedule();
      },speed);
    }
    function run(value){
      playing=value;play.textContent=playing?'Pause':'Play';
      schedule();
    }
    function stopAt(f){
      run(false);scene.f=(f+24)%24;paint();
    }
    function pan(x){scene.x=F.pan(x);paint();}
    xbar.oninput=()=>pan(+xbar.value);
    time.oninput=()=>stopAt(+time.value);
    el('assist').onclick=()=>{Object.assign(scene,F.exact(n));stopAt(scene.f);};
    el('left').onclick=()=>pan(scene.x-24);
    el('right').onclick=()=>pan(scene.x+24);
    el('prev').onclick=()=>stopAt(scene.f-1);
    el('next').onclick=()=>stopAt(scene.f+1);
    play.onclick=()=>run(!playing);
    el('shutter').onclick=()=>{run(false);proof(n,{...scene});};
    c.onpointerdown=e=>{
      if(e.button!==0||pointer!==null)return;
      c.setPointerCapture(e.pointerId);pointer=e.pointerId;
      prior={x:e.clientX,origin:scene.x,tap:true};
    };
    c.onpointermove=e=>{
      if(pointer!==e.pointerId)return;
      const delta=e.clientX-prior.x;
      if(Math.abs(delta)>4)prior.tap=false;
      if(!prior.tap)pan(prior.origin-delta*208/c.getBoundingClientRect().width);
    };
    c.onpointerup=e=>{
      if(pointer!==e.pointerId)return;
      if(prior.tap)run(!playing);
      pointer=null;
    };
    c.onlostpointercapture=()=>{pointer=null;};
    paint();schedule();
  }
  function proof(n,p){
    if(!L.own()||L.choice(n)==null||!L.locate(n,p))return;
    const ns=L.nights[n],i=L.judge(n,p.f,p.x),taken=L.frames(n)[i],title=ns.angles[i];
    const send=()=>{
      if(L.shoot(n,p)){
        FarmScore.chime(i+1);FarmWireTalk.answers(n,i);
      }
    };
    const root=FarmPage.show(title,wrap(canvas(title)+'<div class="wire-time"><span>'+esc(ns.spot)+'</span>'+
      '<span>'+(p.f+1)+' / 24</span></div><p>'+esc(L.who(n))+'</p>'+(taken?
        '<p>You have this angle already. Sending this one will replace it in the album.</p>':''),'elevenseconds'),[
      [taken?'Replace and send':'Send to the group',send,'send','In the game only'],
      ['Try another frame',()=>camera(n,p,true),'retake'],
      taken&&['Keep the earlier one',()=>FarmWirePhotos.print(n,i),'retain'],chat(n),L.back
    ],'wire');
    F.still(root.querySelector('canvas'),n,p);
  }
  return {camera,proof};
})();
