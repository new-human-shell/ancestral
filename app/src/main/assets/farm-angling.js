/* The same sky and riverbed for a shore cast or a trip to the docks.
   Only the water at the end of the line chooses the species. */
'use strict';
window.FarmAngling=(()=>{
  const ink='#172c45',cream='#fffad4',gold='#ffc856',foam='#9aeada';
  const {sin,round}=Math;
  function bank(a,habitat,t){
    const {r,e,f,box,line,fade}=a;
    fade(0,41,['#6e81ba','#979dc7','#f2ab9f','#ffc58b','#ffda99']);
    e(136,28,12,12,'#ffecac');e(136,28,10,10,cream);
    for(const [x,y] of [[26,14],[69,7],[150,19],[167,10]]){
      r(x,y,14,2,'#ffdcad');r(x+6,y-2,5,2,'#ffdcad');r(x+4,y+2,18,1,'#ffe5bd');
    }
    for(const [x,y] of [[93,19],[104,15],[111,20]]){
      line(x-3,y,x,y+2,ink);line(x,y+2,x+3,y,ink);
    }
    f([[0,21],[19,18],[57,36],[79,29],[118,39],[174,31],[192,21],[192,43],[0,43]],'#946c83');
    const ocean=habitat==='salt';
    for(let x=0;x<192;x+=3){
      const h=round(6+3*sin(x/15)+2*sin(x/6)+3*sin(x/47));
      if(ocean&&x>54&&x<166)continue;
      r(x,41-h,3,h+1,'#34536c');
      r(x,42-h,3,1,'#488486');
    }
    fade(41,104,ocean?['#64b8c6','#4488b9','#336697','#284571']:['#64c5b9','#3e9da5','#27768b','#265474']);
    for(let i=0;i<65;i++)r(FarmArt.noise(i,13)%192+3*sin(i+t),41+i*37%63,3+i%7,1,i%4?foam:'#f3d8b7');
    for(let i=0;i<22;i++)r(131+sin(t*2+i)*i*.7,41+i*2,12-i%9,1,i%3?'#ffd693':cream);
    // Planks, timber piles and rope.
    for(const x of [2,41]){
      box(x,71,8,30,'#693734',ink,'#cc7950');r(x+1,81,2,17,'#99503b');
    }
    box(-3,74,61,11,'#994833',ink,gold);
    for(let x=0;x<57;x+=10){
      box(x-3,71,10,9,'#d68342','#643736','#ffd775');
      r(x,76,2,1,ink);r(x-2,74,4,1,'#f4ad54');
    }
    box(0,56,12,26,'#814232',ink,'#df9348');e(6,56,5,1,gold);
    for(let i=0;i<3;i++)box(-1,61+i*3,14,4,'#ce9353',ink,'#ffe495');
    for(let x=152;x<201;x+=3){
      const h=round(4+(x-146)*(.5+.32*sin(x)));
      f([[x,104],[x-2-h/3,104-h],[x+5,104]],x%2?ink:'#19485b');
    }
  }
  function shore(a,s,t){
    const {r,e,box,line}=a;
    const bite=s.phase==='bite',power=s.phase==='charge'?s.power:0;
    const fly=s.phase==='flight'?Math.min(1,s.time/.48):0;
    const tipX=round(72-37*power+9*sin(fly*Math.PI)),tipY=round(27-18*power+(bite?7:0));
    // Cork grip, reel and a tapering three-piece cane.
    line(16,75,33,52,ink,6);line(17,75,33,53,'#e78c42',4);line(18,74,33,54,cream);
    line(32,55,tipX,tipY,ink,3);line(32,55,tipX,tipY,gold);
    for(let i=0;i<=3;i++)r(32+(tipX-32)*i/3,55+(tipY-55)*i/3,3,3,ink);
    e(34,64,6,6,ink);e(34,64,5,5,'#6798aa');e(34,64,3,3,cream);line(34,64,40,69,ink,2);
    const out=s.phase==='wait'||bite;
    const u=out?1:fly;
    const x=round(tipX+(91+75*s.power-tipX)*u+(bite?sin(t*20)*2:0));
    const y=round(tipY+16+(68-tipY-16-16*s.power)*u-24*sin(u*Math.PI)+sin(t*4)+(bite?5:0));
    if(out){
      e(x,y+4,10,2,foam);e(x,y+4,8,1,'#2b84a1');
    }
    line(tipX+1,tipY+2,x,y,ink);
    if(!bite){
      e(x,y,3,5,ink);e(x,y,2,4,'#ff453c');r(x-2,y,5,3,cream);r(x-1,y-3,1,2,cream);
    }else{
      e(x,y+3,3,2,'#d83639');r(x-2,y+3,5,1,cream);
      box(x-6,y-25,13,19,'#a62938',ink,gold);
      r(x-1,y-21,3,8,cream);r(x-1,y-11,3,3,cream);
      for(const side of [-1,1])line(x+side*6,y+1,x+side*10,y-5,cream,2);
    }
    if(s.phase==='charge'){
      box(53,86,86,11,ink,'#f2cb82');
      r(56,89,round(power*80),5,power>.8?gold:foam);
      for(let i=1;i<8;i++)r(55+10*i,89,1,2,ink);
    }
  }
  function fish(a,x,y,kind,scale){
    const {r,e,f,d,line}=a;
    const flat=/halibut|flounder|turbot/i.test(kind);
    const warm=/perch|sunfish|pumpkinseed|bluegill|goldfish|red drum/i.test(kind);
    const slim=/trout|salmon|bass|pike|mackerel|anchovy|walleye|smelt|weatherfish/i.test(kind);
    const earthy=/common carp|catfish|brown trout/i.test(kind);
    const [back,side]=flat?['#876047','#d29d65']:earthy?['#777448','#dfc487']:
      warm?['#db6437',gold]:slim?['#32817c','#9de3bc']:['#4779a3','#9cdceb'];
    const h=flat?7:slim?4:5;
    d.save();d.translate(round(x),round(y));d.scale(scale,scale);
    f([[-7,0],[-17,-6],[-15,0],[-17,6]],ink);
    f([[-8,0],[-15,-4],[-14,0],[-15,4]],back);
    if(!flat){f([[-7,-3],[-4,-h-3],[5,-3]],ink);r(-4,-h-1,3,2,back);}
    e(0,0,11,h+1,ink);e(0,0,10,h,back);e(0,1,10,h-1,side);
    r(-6,h-2,13,2,cream);r(-4,h,8,1,cream);
    for(let i=-5;i<=2;i+=3)r(i,-2,1,warm?4:1,back);
    if(/rainbow trout/i.test(kind))r(-8,0,11,1,'#fa8ca3');
    if(/bluegill/i.test(kind))r(1,-1,2,3,ink);
    if(/catfish/i.test(kind)){
      line(8,2,12,6,ink);line(8,2,6,6,ink);
    }
    if(flat){e(4,2,1,1,cream);r(4,2,1,1,ink);}
    f([[-5,5],[1,2],[-3,2]],back);
    e(6,-1,2,2,cream);e(6,-1,1,1,ink);r(9,2,2,1,ink);
    d.restore();
  }
  function submerged(a,s,t){
    const {r,e,f,line,box,fade}=a;
    fade(0,104,['#4ab4b8','#28989e','#157a8a','#24607d','#204767','#193552']);
    for(let i=0;i<7;i++)f([[i*30,0],[i*30+14,0],[i*30-20,75]],'#b8ffe71c');
    for(let i=0;i<25;i++){
      const x=i*41%188+sin(t+i)*3,y=103-(i*19+t*7)%105;
      e(x,y,1,1,'#a1fff686');r(x,y-1,1,1,cream);
    }
    for(let i=0;i<34;i++){
      const x=i*37%192,h=10+round(8*sin(i*7));
      f([[x,104],[x-6,104-h],[x+3,104]],i%2?'#17656a':ink);
      e(x,103,6,2+i%3,ink);
    }
    if(s.phase==='caught'){
      e(98,49,58,32,'#fff4a922');
      for(let i=0;i<12;i++){
        const x=98+72*sin(i*Math.PI/6),y=49+37*sin((i+3)*Math.PI/6);
        r(x-2,y,5,1,gold);r(x,y-2,1,5,cream);
      }
      fish(a,105,49,s.name,3);return;
    }
    const y=round(87-s.lift*70),color=s.inNet?foam:gold;
    line(53,y-11,80,0,cream);line(139,y-11,112,0,cream);
    box(53,y-13,87,27,s.inNet?'#4bd6987a':'#f5af3438',color);
    for(let i=0;i<10;i++){
      line(54+i*8,y+6,60+i*8,y+12,color);line(60+i*8,y+12,66+i*8,y+6,color);
    }
    for(const x of [53,135])box(x,y-14,5,29,color,ink,cream);
    fish(a,99+sin(t*2)*6,87-s.depth*70,s.name,1);
    box(172,7,12,90,ink,cream);
    const height=round(84*s.progress);
    r(175,94-height,6,height,color);
    for(let i=0;i<6;i++)r(175,10+i*14,2,1,ink);
  }

  // Same species, same fight regardless of the length of its display name.
  // Start every pattern in the net. Flatfish settle low, pike dart between
  // long pauses, and salmon make longer runs with short kicks.
  function movement(name){
    if(/halibut|flounder|turbot|catfish|lingcod|sucker/i.test(name))
      return t=>.31+.11*Math.cos(t*1.25)+.09*sin(t*2.1);
    if(/pike|mackerel|bluefish|anchovy|yellowtail/i.test(name))
      return t=>.45+.25*Math.tanh(2*sin(t*1.8))+.045*sin(t*4.4);
    if(/salmon|trout|bass|walleye|drum|zander/i.test(name))
      return t=>.46+.28*sin(t*2.12)+.068*sin(t*5.1-.6);
    if(/bluegill|sunfish|goldfish|perch|pumpkinseed/i.test(name))
      return t=>.44+.135*sin(t*1.6)+.035*sin(t*4.5-.5);
    return t=>.48+.22*sin(t*1.75)+.06*sin(t*4.7-1);
  }
  function cast(spot,onCatch){
    const {townId,habitat,label}=spot;
    const name=FarmFish.choose(townId,habitat);
    if(!name){FarmGame.note('No fish in this water.',3);return false;}
    const {show,canvas}=FarmPage;
    const title=label||({fresh:'Fresh water',tidal:'Tidal water',salt:'Salt water'})[habitat];
    const picture=canvas(192,104,'A rod and striped float at the water’s edge');
    const root=show(title,'<div class="angling">'+picture+
      '<p role="status"></p><button type="button" class="life-option" data-choice="angle" aria-keyshortcuts="Y C"></button>'+
      '<button type="button" class="life-option" data-choice="leave" data-dismiss>Done</button></div>',[],'angling');
    const panel=root.querySelector('.angling'),status=panel.querySelector('p');
    const pad=panel.querySelector('[data-choice=angle]'),surface=panel.querySelector('canvas');
    const a=FarmPlacesArt.kit(surface);
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s={name,time:0,power:0},swim=movement(name);
    const isOpen=()=>root.isConnected&&modal.open;
    const listeners=new AbortController();
    let pressed=null,last=performance.now(),elapsed=0;
    panel.querySelector('[data-choice=leave]').onclick=closeModal;
    function phase(key,hint,button){
      s.phase=panel.dataset.phase=key;
      status.textContent=hint;pad.textContent=button;s.time=0;
    }
    function ready(){
      s.power=0;
      phase('ready','Hold Y or the button for a longer cast. Let go to cast.','Cast');
    }
    function miss(message){
      phase('miss',message,'Cast again');s.power=0;
      surface.setAttribute('aria-label','Line back on the dock');
    }
    function land(){
      // Save only once, after the last reel tick. The yard commit may close
      // the dialog or replace it with a rest prompt if energy ran out.
      listeners.abort();
      if(!onCatch(name)){
        if(isOpen())closeModal();
        return;
      }
      const again=FarmYard.read().energy>0;
      const done=show(name,canvas(192,104,name)+FarmPage.fine(title+' · +1 Fish in the backpack'),[
        again&&['Cast again',()=>{FarmNavigation.replace();cast(spot,onCatch);},'again'],
        ['Done',closeModal,'done']],'angling');
      submerged(FarmPlacesArt.kit(done.querySelector('canvas')),{phase:'caught',name},0);
    }
    function press(id){
      if(!isOpen()||pressed!==null)return;
      pressed=id;
      pad.setAttribute('aria-pressed','true');
      if(s.phase==='ready'||s.phase==='miss'){
        phase('charge','Let go when the meter fills.','Release to cast');
      }else if(s.phase==='wait'){
        miss('Too early. Wait for the float to dive.');
      }else if(s.phase==='bite'){
        Object.assign(s,{progress:.32,lift:.42,depth:swim(0),velocity:0,inNet:true});
        surface.setAttribute('aria-label','Keep the fish inside the net until the gauge fills');
        phase('reel','Keep the fish in the net. Hold to lift, let go to sink.','Lift net');
      }else if(s.phase==='reel'){
        // Even a tap shorter than one frame should check a sinking net.
        s.velocity=Math.max(.53,s.velocity);
      }
    }
    function release(id,cancel=false){
      if(pressed===null||id!==pressed)return;
      pressed=null;
      pad.setAttribute('aria-pressed','false');
      if(s.phase==='charge'){
        if(cancel)return ready();
        s.wait=1.65+Math.random()*1.5-.65*s.power;
        phase('flight','When the float dives, tap to hook the fish.','Casting…');
      }
    }
    function step(dt){
      s.time+=dt;
      switch(s.phase){
        case 'charge':
          s.power=1-Math.abs((s.time%2)-1);break;
        case 'flight':
          if(s.time>=.48)phase('wait','When the float dives, tap to hook the fish.','Wait…');
          break;
        case 'wait':
          if(s.time>=s.wait){
            phase('bite','A bite! Tap now.','Hook it!');
            FarmScore.chime();
            if(navigator.vibrate)navigator.vibrate([40,50,40]);
          }
          break;
        case 'bite':
          if(s.time>3.2)miss('The fish got away. Tap when the float dives.');
          break;
        case 'reel':{
          s.depth=swim(s.time);
          // Integrate speed in normalized depths per second. Drag caps the
          // velocity so the same touch works on a 30 or 120 Hz screen.
          s.velocity+=((pressed!==null?4.5:-3.3)-4.6*s.velocity)*dt;
          s.lift+=dt*s.velocity;
          if(s.lift<0||s.lift>1){
            s.lift=Math.max(0,Math.min(1,s.lift));s.velocity=0;
          }
          s.inNet=Math.abs(s.lift-s.depth)<=.18;
          s.progress+=dt*(s.inNet?.235:-.13);
          if(s.progress>=1)return land();
          if(s.progress<=0)return miss('It slipped the net. Try short taps to hold it steady.');
          const caption='Lift net · '+round(s.progress*100)+'%';
          if(pad.textContent!==caption)pad.textContent=caption;
          break;
        }
      }
    }
    function frame(now){
      if(!isOpen()){listeners.abort();return;}
      const dt=Math.max(0,Math.min(.075,(now-last)/1000));last=now;
      if(!document.hidden){
        step(dt);elapsed+=dt;
        if(!isOpen())return;
        const t=still?0:elapsed;
        if(s.phase==='reel')submerged(a,s,t);
        else{bank(a,habitat,t);shore(a,s,t);}
      }
      requestAnimationFrame(frame);
    }
    for(const target of [surface,pad]){
      target.onpointerdown=e=>{
        if(e.button!==0||pressed!==null)return;
        e.preventDefault();target.setPointerCapture(e.pointerId);press(e.pointerId);
      };
      target.onpointerup=e=>release(e.pointerId);
      target.onlostpointercapture=target.onpointercancel=e=>release(e.pointerId,true);
      target.oncontextmenu=e=>e.preventDefault();
    }
    // Assistive activation without a preceding pointer event.
    pad.onclick=e=>{if(!e.detail){press('click');release('click');}};
    const keys=e=>{
      if(!isOpen()||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
      const id=e.key.toLowerCase();
      if(!['c','y'].includes(id)&&!(e.target===pad&&[' ','enter'].includes(id)))return;
      e.preventDefault();e.stopImmediatePropagation();
      if(e.type==='keyup')release(id);
      else if(!e.repeat)press(id);
    };
    const options={capture:true,signal:listeners.signal};
    window.addEventListener('keydown',keys,options);
    window.addEventListener('keyup',keys,options);
    window.addEventListener('blur',()=>release(pressed,true),options);
    ready();frame(last);
    return true;
  }
  return {cast};
})();
