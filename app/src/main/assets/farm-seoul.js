/* The concert booth and the in-game phone open the same BTS House save. */
'use strict';
window.FarmSeoul=(()=>{
  const has=id=>id==='seoul-concert'||id==='seoul-river';
  const ink='#261944',plum='#492969',lilac='#ad82ff',rose='#ff80ba',gold='#ffd274',
    cream='#fff5da',mint='#84ffe1',blue='#453977';
  const colors=[mint,rose,'#86ccff','#ffa255',gold,lilac,'#ff8c7c'];
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const home='https://ld0.org/bts-house/';
  function play(){
    return ABCHouse.open('btsHouse');
  }
  function outside(){
    const {show,text,fine}=FarmPage;
    show('For grown-ups',text('Open BTS House in your browser. Choose Add to Home Screen to install it. The first visit needs internet.')+
      fine(home)+fine('The standalone game has its own save.'),[
      ['Open in browser',()=>{
        if(window.AncestralNative?.openBook)AncestralNative.openBook(home);
        else window.open(home,'_blank','noopener,noreferrer');
      },'bts-browser'],['Back to the booth',handleBack,'booth']]);
  }
  function booth(){
    const {show,actions}=FarmPage;
    const root=show('BTS gift booth','<div class="seoul-feature"></div>',[
      ['Play BTS House',play,'bts-open'],
      ['Get the real BTS House app',outside,'bts-real','For grown-ups · Free'],
      ['BTS Ideas',FarmBtsIdeas.shelf,'bts-ideas','18 app ideas · In game, Android and iPhone'],
      ['Back to the show',handleBack,'leave']]);
    // Keep the two-player game up front without hiding the other gifts.
    const feature=root.querySelector('.seoul-feature');
    const label=()=>FarmTelepathy.installed()?'Open Telepathy':'Install Telepathy';
    actions([[label(),()=>{
      FarmTelepathy.installAndOpen();
      title.data=label();
    },'telepathy','Free in Ancestral · Two phones, one clue. Will you meet?']],feature);
    const button=feature.querySelector('button'),title=button.firstChild;
    const icon=document.createElement('canvas');
    icon.width=icon.height=36;icon.setAttribute('aria-hidden','true');
    FarmDevices.appIcon(icon,'telepathy',false);
    button.prepend(icon);
  }

  // A call and response with no beat deadline. A parent can play the
  // color first. Each correct answer brings one more light up on stage.
  let audio;
  function bell(index){
    try{
      audio??=new AudioContext();
      audio.resume().catch(()=>{});
      const o=audio.createOscillator(),g=audio.createGain(),time=audio.currentTime;
      o.type='sine';o.frequency.value=[392,493.88,587.33,783.99,880,987.77,1174.66][index];
      g.gain.setValueAtTime(.001,time);g.gain.linearRampToValueAtTime(.10,time+.018);
      g.gain.exponentialRampToValueAtTime(.001,time+.52);
      o.connect(g);g.connect(audio.destination);o.start();o.stop(time+.55);
    }catch{/* The lights and the labels work with sound off. */}
  }
  function encore(){
    const {canvas,show,fine}=FarmPage;
    const root=show('BTS · Sing it back',canvas(210,70,'Seven stage lights')+
      fine('Tap Play. Copy the lights in order.')+
      '<div class="seoul-keys">'+['Mint','Pink','Blue'].map((c,i)=>
        '<button class="life-option" data-note="'+i+'">'+['★','♥','●'][i]+' '+c+'</button>').join('')+'</div>',[
        ['Play',demo,'seoul-play'],['BTS gift booth',booth,'booth'],['Leave stage',closeModal,'leave']]);
    const keys=root.querySelectorAll('[data-note]'),label=root.querySelector('.life-note');
    const draw=FarmPlacesArt.kit(root.querySelector('canvas'));
    const phrases=[[0,1],[2,0],[0,2,1],[1,1,2],[2,0,2,1],[1,0,2,0],[0,1,2,1,0]];
    let part=0,position=0,run=0,pending=false;
    function light(note=-1){
      draw.r(0,0,210,70,ink);
      for(let i=0;i<7;i++){
        const x=21+28*i,c=colors[i];
        draw.e(x,52,12,3,plum);draw.r(x-3,25,6,27,i<part?c:blue);
        draw.e(x,24,12,12,note===i?cream:plum);draw.e(x,24,9,9,i<part||note===i?c:blue);
        if(i<part||note===i)draw.e(x-3,21,3,2,cream);
      }
      for(let i=0;i<phrases[part].length;i++)draw.r(105-7*phrases[part].length+i*14,60,10,4,i<position?gold:blue);
      keys.forEach((b,i)=>b.classList.toggle('seoul-lit',i===note));
    }
    function demo(){
      const token=++run,notes=phrases[part];
      position=0;pending=true;
      label.textContent='Listen and watch…';
      function step(i){
        if(token!==run||!root.isConnected||!modal.open)return;
        if(i===notes.length){
          pending=false;light();label.textContent='Your turn!';return;
        }
        light(notes[i]);bell(notes[i]);
        setTimeout(()=>{if(token===run&&root.isConnected)light();},480);
        setTimeout(()=>step(i+1),720);
      }
      step(0);
    }
    keys.forEach((b,i)=>b.onclick=()=>{
      if(pending)return;
      const token=++run;
      light(i);bell(i);
      if(i===phrases[part][position]){
        position++;
        label.textContent='Keep going!';
        if(position===phrases[part].length){
          position=0;part++;
          if(part===phrases.length){
            FarmLife.event('seoul-encore','We lit all seven lights together in Seoul.');
            label.textContent='All seven lights! Take a bow together.';
            part=0;
            for(let j=0;j<7;j++)draw.e(21+j*28,24,11,11,colors[j]);
            return;
          }
          label.textContent='You lit a light! Tap Play for a new tune.';
        }
      }else label.textContent='Try that note again, or tap Play to hear it.';
      setTimeout(()=>{if(token===run&&root.isConnected)light();},380);
    });
    light();
  }

  // Han River skyline doubles as the view from the airport footpath.
  function river(a,t){
    const {r,e,f,box,text,line,fade}=a;
    fade(0,89,t.night?[ink,blue,'#704b90','#ec8caa']:['#618add','#93ceef','#ffc1be','#ffe1ac']);
    e(197,26,11,11,cream);
    for(let i=0;i<38;i++){
      const x=i*8,y=41+FarmArt.noise(i,23)%23;
      r(x,y,9,78-y,i%2?blue:plum);
      for(let j=y+3;j<74;j+=5)r(x+2,j,4,2,j%3?lilac:gold);
    }
    e(77,74,66,31,'#35446c');e(86,76,51,28,'#213557');
    r(75,7,2,45,cream);r(75,12,2,4,rose);r(73,30,6,21,cream);
    box(68,21,16,10,plum,ink,gold);r(70,24,12,3,rose);r(74,6,4,2,gold);
    fade(73,126,['#474784','#4b70a4','#448db2','#699abe']);
    for(let x=0;x<280;x+=5)r(x,79+FarmArt.noise(x,77)%38,5,1,x%3?lilac:gold);
    for(let x=0;x<280;x+=40){
      r(x,85,5,19,ink);line(x,84,x+20,73,rose,2);line(x+20,73,x+40,84,rose,2);
      for(let k=0;k<40;k+=8)r(x+k,82,2,2,cream);
    }
    r(0,85,280,4,ink);r(0,86,280,1,gold);
    r(0,120,280,127,'#70547a');r(0,124,280,64,'#b58491');
    for(let y=127;y<193;y+=9)r(0,y,280,1,'#76566b');
    for(let y=190;y<247;y+=11)for(let x=0;x<290;x+=18)e(x,y,13,8,y%2?'#174254':'#21556a');
    r(139,106,3,24,ink);box(106,102,69,17,plum,ink,rose);text(140,108,'BTS CONCERT',cream);
    return {name:'Han River',look:{x:140,y:131,label:'Across the Han River',line:'Follow the purple lights to the BTS concert.'},
      animate(p,clock){
        const x=Math.floor((clock*12)%314)-26;
        p.rect(x,100,25,4,cream);p.rect(x+5,95,14,5,rose);p.rect(x+6,96,10,2,ink);
      }};
  }
  function make(id,t){
    if(id==='seoul-concert')return FarmSeoulStadium.make();
    const w=280,h=247,canvas=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const a=FarmPlacesArt.kit(canvas),{box,text}=a;
    const targets=[],blocks=[];
    function gate(to,label,x,y,dir='up',wide=58){
      targets.push({kind:'portal',id:to==='crossroads'?'exit':to,to,label,dir,x,y,arrival:{x,y:y+(dir==='up'?18:-20)},
        hitbox:{x:x-wide/2,y:y-(dir==='up'?34:11),w:wide,h:dir==='up'?36:26}});
    }
    const motion=river(a,t).animate;
    gate('crossroads','Seoul · town square',140,180,'down',70);
    gate('seoul-concert','BTS concert',140,128,'up',72);
    box(108,173,64,14,blue,ink,gold);text(140,178,'SEOUL',cream);
    return {w,h,name:'Seoul · Han River',targets,blocks,spots:{},seats:[],
      bounds:{x:8,y:123,w:264,h:64},spawn:{x:140,y:153},
      paint(d,p,clock){d.drawImage(canvas,0,0);motion(p,still.matches?1:clock);}};
  }
  function use(o){
    if(o.id==='booth')return booth();
    if(o.id==='stage')return encore();
    if(o.id==='watch'||o.action==='watch')return FarmSeoulShow.watch(o.angle);
    return FarmSeoulStadium.visit(o);
  }
  return {has,play,make,river,locals:()=>[],use};
})();
