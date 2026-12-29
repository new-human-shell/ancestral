/* A pocket-sized, playable detour through Genesis 12. The road, the king
   and the rain are all in this little book, separate from the farm clock. */
'use strict';
window.FarmAbraham=(()=>{
  const W=144,H=88,ink='#261c38',sand='#ffcf7a',light='#fff2bf',ochre='#bd623d';
  function draw(canvas,state,t){
    const c=canvas.getContext('2d'),{rect:r,ellipse:e,poly:f}=FarmArt.brush(c);
    const tick=Math.floor(t/140),bob=tick%4<2?1:0;
    const {x,phase,cloud}=state;
    const storm=phase==='storm',behind=phase==='palace',home=phase==='return'||phase==='end';
    const offset=Math.max(0,Math.min(118,Math.round(x-76)));
    const sun=118-Math.floor(offset/6);
    const line=(x,y,a,b,color)=>{
      const n=Math.max(Math.abs(x-a),Math.abs(y-b));
      for(let i=0;i<=n;i++)r(x+(a-x)*i/n,y+(b-y)*i/n,1,1,color);
    };
    ['#493664','#835079','#bc6170','#ed855b','#ffb65d','#ffcd7e'].forEach((v,i)=>r(0,i*9,W,9,v));
    for(let i=0;i<22;i++){
      const u=(i*41+50)%W,v=(i*i+7*i)%25;
      r(u,v,1,1,(tick+i)%8===0?'#fff8db':'#eaa7a2');
    }
    e(sun,29,13,13,'#ffb05c');e(sun,29,11,11,light);
    for(let i=0;i<3;i++)r(sun-12,32+i*3,26,1,'#ffa662');
    for(let i=0;i<9;i++){
      const u=i*26-22-Math.floor(offset*.22);
      const h=27+(i*17)%19;
      f([[u-34,53],[u,h],[u+29,53]],'#b65754');
      f([[u,53],[u,h],[u+29,53]],'#8e4051');
    }
    r(0,51,W,37,'#c96742');
    for(let i=0;i<9;i++){
      const u=i*27-24-Math.floor(offset*.48),h=42+(i*13)%10;
      f([[u-24,58],[u,h],[u+35,58]],'#f3a350');
      f([[u-24,58],[u,h],[u-1,58]],'#dc8144');
    }
    for(let i=0;i<21;i++)r((i*29+tick)%W,53+i%5,2+i%8,1,'#ffcd6e');
    c.save();c.translate(-offset,0);
    r(0,59,268,29,'#e1904c');r(0,63,268,14,sand);r(0,64,268,1,'#ffe28b');
    for(let i=0;i<262;i++){
      const v=60+FarmArt.noise(i,8)%28;
      r(i,v,i%4+1,1,v<76?'#e69b51':'#bf653e');
    }
    function palm(u,v,h){
      for(let i=0;i<h;i++)r(u+Math.floor(i/9),v-i,3,1,i%3?ink:ochre);
      for(const k of [-1,1])for(let i=0;i<10;i++){
        r(u+2+i*k,v-h+(i-5)**2/4-2,2,3,'#2b4843');
        r(u+2+i*k,v-h+(i-6)**2/6-4,2,2,'#408061');
        if(i<7)r(u+3+i*k,v-h-1-i,1,3,'#3b7659');
      }
      r(u+1,v-h+1,2,2,'#e6944a');
    }
    palm(6,63,23);palm(114,61,20);palm(222,62,25);palm(235,63,17);
    // Palace gate, lotus columns and a winged sun.
    r(9,41,44,23,ink);r(10,39,42,23,'#e38643');
    r(11,42,40,2,'#8a3440');r(24,48,14,15,ink);r(24,47,14,3,'#653046');
    for(const u of [9,18,40,49]){
      r(u,38,6,25,'#713644');r(u,41,4,21,'#ffbd59');r(u,41,1,21,'#fff096');
      for(const v of [40,43,57,60])r(u,v,5,1,'#116573');
      r(u-1,38,8,2,ink);r(u,38,6,1,'#78c2a5');
    }
    r(6,33,51,5,ink);r(7,34,49,2,'#feb451');r(8,36,47,1,'#3c8180');
    for(const k of [-1,1])for(let i=0;i<11;i++)r(31+k*i,34-i/3,1,3,'#2a7077');
    e(31,33,3,3,'#813742');e(31,33,2,2,'#ffc344');
    if(behind){
      r(25,50,12,12,'#983b4e');r(31,50,1,12,ink);
      for(let i=0;i<3;i++){const v=(tick+i*5)%16;r(27+i*4,48-v,2,3,light);r(28+i*4,48-v,3,1,light);}
    }
    // A tent at the other end of a very short wilderness.
    f([[230,63],[247,43],[268,63]],ink);f([[233,62],[247,45],[265,62]],'#a24545');
    f([[239,62],[247,46],[251,62]],'#ec9450');f([[246,62],[249,54],[252,62]],ink);
    r(147,54,2,11,ink);r(141,53,16,6,ink);r(142,54,14,4,'#b65f3a');
    r(144,55,8,1,light);r(144,56,2,1,light);r(145,54,1,3,light);
    function person(px,py,who,step){
      const u=Math.round(px),v=py-(step?bob:0),woman=who==='sarah',king=who==='king';
      const cloth=woman?'#ad3057':king?'#218a92':'#4674ac',trim=woman?'#ff9986':king?'#ffda4c':'#a3dbdb';
      e(u,py+1,6,1,'#b26344');
      for(const k of [-1,1])r(u+k*(step&&bob?3:2)-1,v-1,3,2,ink);
      r(u-4,v-8,9,7,ink);r(u-3,v-7,7,5,cloth);r(u-3,v-4,7,1,trim);
      r(u-2,v-7,2,4,trim);r(u-4,v-6,2,2,'#f19759');
      r(u-4,v-14,9,7,ink);r(u-5,v-12,11,4,ink);r(u-3,v-12,6,4,'#f3985a');
      r(u-2,v-11,1,1,ink);r(u+1,v-11,1,1,ink);
      if(king){
        r(u-3,v-16,7,4,ink);r(u-2,v-15,5,2,'#ffdc48');r(u,v-16,1,4,'#f48345');
        r(u-4,v-12,1,6,'#ffd740');r(u+4,v-12,1,6,'#ffd740');r(u,v-8,1,3,ink);
      }else if(woman){
        r(u-3,v-14,7,2,cloth);r(u-4,v-12,1,5,trim);r(u+3,v-13,2,8,cloth);r(u-4,v-13,8,1,trim);
      }else{
        r(u-3,v-9,6,3,'#623746');r(u-2,v-7,3,2,'#f0b57c');r(u-2,v-9,2,1,'#f8b173');
        r(u-3,v-14,7,2,light);r(u-4,v-13,9,1,'#ed9449');r(u+3,v-12,1,6,light);
        r(u-6,v-9,1,10,ink);r(u-7,v-10,2,2,ink);
      }
    }
    const moving=state.walking;
    if(phase==='gate'||home||storm)person(34,68,'king',storm);
    if(!behind&&!storm)person(home?x+13:x+14,67,'sarah',moving);
    person(x,72,'abe',moving);
    if(phase==='walk'){
      for(let i=0;i<4;i++){
        const u=Math.round(cloud)+i*3-6,v=25+(tick*2+i*11)%40;
        r(u,v,2,3,'#8a392c');r(u,v,1,2,'#ffee83');
      }
      for(let i=0;i<3;i++)r(x-15+i,68-i,1,1,ink);
      for(let i=0;i<3;i++)r(x-15+i,68+i,1,1,ink);
      r(x-14,68,5,1,ink);
    }
    if(storm){
      r(offset,0,W,H,'#29164b55');
      for(let i=0;i<44;i++){
        const v=(i*17+tick*5)%49,u=12+(i*23+tick)%39;
        line(u,22+v,u-1,25+v,'#c7e9f7');
      }
      if(tick%5<2){
        const u=32+(tick%9)-4;
        f([[u,21],[u+6,21],[u,34],[u+4,34],[u-6,48],[u-1,36],[u-5,36]],light);
      }
      for(let j=0;j<6;j++){
        const u=12+j*7,v=71-Math.abs((tick+j*2)%8-4);
        r(u,v,4,3,ink);r(u,v,3,2,'#6b9b57');r(u,v-1,1,1,light);
      }
    }
    const cx=Math.round(cloud),cy=16+bob;
    for(let i=0;i<12;i++)e(cx+Math.floor(Math.cos(i*1.7)*14),cy+(i*11+tick)%7-3,5+i%4,4,'#231d37');
    e(cx,cy-2,12,9,'#100e21');e(cx+12,cy+1,7,6,'#0c0a18');e(cx-12,cy,6,6,'#0c0a18');
    for(const k of [-1,1]){r(cx+k*4-1,cy-1,3,1,'#ffc653');r(cx+k*5,cy-2,2,1,'#ffc653');}
    if(phase==='walk'||phase==='storm')r(cx-2,cy+3,5,bob+1,'#ae4251');
    if(phase==='end'){
      for(let i=0;i<9;i++)r(x+((i*3)%17)-8,24+(tick+i*13)%38,2,2,'#fff6bc');
    }
    c.restore();
  }

  function open(back=()=>FarmWeBooks.open('genesis')){
    const child=FarmLife.role==='luna',reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state={phase:'walk',x:200,cloud:205,walking:false,when:performance.now()};
    showModal('Abraham!','farm-books','<div class="ab-road">'+
      '<div class="ab-head"><button type="button" data-road="back">‹ Book</button><span>Genesis 12</span><button type="button" data-road="sound" aria-pressed="true">Sound on</button></div>'+
      '<canvas width="144" height="88" aria-label="Abraham and Sarah. The palace is to the left."></canvas>'+
      '<div class="ab-speech" role="status"><b></b><p></p></div><div class="ab-act"></div></div>',()=>{});
    const root=modal.querySelector('.ab-road'),canvas=root.querySelector('canvas');
    const sound=root.querySelector('[data-road=sound]'),controls=root.querySelector('.ab-act');
    let voice,mode=true,goal=200,last=performance.now(),frame=0,beat=0;
    const active=()=>root.isConnected&&modal.open;
    function hush(){
      if(voice&&speechSynthesis.speaking)speechSynthesis.cancel();
      voice=null;
    }
    function say(who,words,aloud=''){
      root.querySelector('b').textContent=who;
      root.querySelector('p').textContent=words;
      if(aloud&&mode&&window.speechSynthesis&&window.SpeechSynthesisUtterance){
        hush();
        voice=new SpeechSynthesisUtterance(aloud);
        voice.lang='en-US';voice.pitch=who==='YHWH'?.49:1.14;voice.rate=who==='YHWH'?.94:1.04;
        const local=speechSynthesis.getVoices().find(v=>v.localService&&/^en/i.test(v.lang));
        if(local){voice.voice=local;speechSynthesis.speak(voice);}
      }
    }
    const btn=(id,label)=>'<button type="button" data-road="'+id+'">'+label+'</button>';
    function scene(phase){
      state.phase=phase;root.dataset.phase=phase;state.when=performance.now();
      state.walking=false;goal=state.x;
      switch(phase){
        case 'walk':
          say('YHWH','Abraham! I found Egypt. It’s fifty feet to your left.');
          controls.innerHTML=btn('left','← Walk to Egypt');
          break;
        case 'gate':
          say('King of Egypt','Welcome! And who’s this with you?');
          controls.innerHTML=btn('lie','Lie · “She’s my sister.”');
          break;
        case 'palace':
          say('Inside the palace',child?'“Did someone order a hundred frogs?”':'“Oh yeah, baby. Oh yeah!”',child?'':'Oh yeah, baby. Oh yeah!');
          controls.innerHTML=btn('storm','Call the cloud');
          if(mode)FarmDevices.sound([0,7,9,7,12]);break;
        case 'storm':
          say('YHWH','ABRAHAM. I SAID SPREAD YOUR SEED. NOT YOUR FAMILY TREE.','Abraham! I said, spread your seed!');
          controls.innerHTML=btn('return','Knock on the door');
          if(mode)FarmDevices.sound([-12,-13,-18,-19,-23]);break;
        case 'return':
          say('King of Egypt','Your WIFE? Why didn’t you tell me? I’m sorry. Please take her home. And take these frogs.');
          controls.innerHTML=btn('leave','Walk home with Sarah →');break;
        case 'leaving':
          goal=200;state.walking=true;
          say('Sarah','“Sister.” Really, Abraham?');controls.innerHTML=btn('skip','Go home →');break;
        case 'end':{
          const saved=FarmYard.addSeeds(5);
          const books=FarmLife.get('books',{});books.abraham={done:true};FarmLife.set('books',books);
          FarmLife.event('road-to-egypt','Sarah walked out of Egypt. The cloud sent five seeds.');
          say('YHWH','Spread that seed, baby!'+(saved?' Five seeds in your backpack. Plant them in the garden.':''),'Spread that seed, baby!');
          controls.innerHTML=btn('finish','Back to the book')+btn('again','Again');
          if(mode)FarmDevices.sound([0,4,7,12]);break;
        }
      }
      draw(canvas,state,state.when);
    }
    function walk(dir){
      if(state.phase!=='walk')return;
      if(dir>0&&state.x>=200)return;
      goal=dir<0?58:200;state.walking=true;
      // There is no road east of the starting point. Offer the return
      // trip only when the travelers have actually set off.
      controls.innerHTML=dir<0?btn('left','← Walking…')+btn('right','Turn back →'):btn('left','← Walk to Egypt');
      controls.firstChild.disabled=dir<0;
      if(dir<0&&!beat){beat=1;say('YHWH','ABRAHAM! Look at the skies and count the stars.','Abrahaaam!');}
    }
    root.onclick=ev=>{
      const id=ev.target.closest('[data-road]')?.dataset.road;
      if(ev.target===canvas&&state.phase==='walk')return walk(-1);
      if(id==='back'||id==='finish'){hush();return back();}
      if(id==='sound'){
        mode=!mode;if(!mode)hush();sound.setAttribute('aria-pressed',String(mode));sound.textContent=mode?'Sound on':'Sound off';return;
      }
      if(id==='left'||id==='right')return walk(id==='left'?-1:1);
      if(id==='again'){beat=0;state.x=200;state.cloud=205;scene('walk');}
      if(id==='lie')scene('palace');
      if(id==='storm'||id==='return')scene(id);
      if(id==='leave')scene('leaving');
      if(id==='skip'){state.x=200;state.cloud=205;scene('end');}
    };
    function keyboard(e){
      if(!active())return;
      if(state.phase==='walk'&&['ArrowLeft','ArrowRight','a','d'].includes(e.key)){
        e.preventDefault();e.stopImmediatePropagation();walk(['ArrowLeft','a'].includes(e.key)?-1:1);
      }else if(['Enter',' '].includes(e.key)&&!e.repeat&&!e.target.closest('button')){
        e.preventDefault();e.stopImmediatePropagation();controls.firstChild.click();
      }
    }
    document.addEventListener('keydown',keyboard,true);
    function tick(now){
      if(!active()){document.removeEventListener('keydown',keyboard,true);hush();return;}
      const dt=Math.min(.08,Math.max(0,(now-last)/1000));last=now;
      if(!document.hidden){
        if(state.walking){
          const dx=goal-state.x;
          state.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*(state.phase==='leaving'?75:46));
          if(beat===1&&state.x<123){beat=2;say('YHWH','That’s how much seed I’m sending. You got a bag?');}
          if(state.x===goal){
            state.walking=false;
            if(state.phase==='leaving')scene('end');else if(state.x===58)scene('gate');
            else{beat=0;scene('walk');}
          }
        }
        const target=state.phase==='storm'?32:state.x+4;
        state.cloud+=(target-state.cloud)*Math.min(1,dt*4);
        if(now-frame>55){
          frame=now;draw(canvas,state,reduced?0:now);
        }
      }
      requestAnimationFrame(tick);
    }
    scene('walk');modal.scrollTop=0;requestAnimationFrame(tick);
  }
  return {open};
})();
