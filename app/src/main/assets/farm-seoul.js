/* The concert ticket comes with one purple star. Trading it for the game
   is local to this character and never contacts a payment service. */
'use strict';
window.FarmSeoul=(()=>{
  const has=id=>id==='seoul-concert'||id==='seoul-river';
  const installed=()=>FarmLife.get('btsHouseInstalled',false)===true;
  const ink='#261944',plum='#492969',lilac='#ad82ff',rose='#ff80ba',gold='#ffd274',
    cream='#fff5da',mint='#84ffe1',blue='#453977';
  const colors=[mint,rose,'#86ccff','#ffa255',gold,lilac,'#ff8c7c'];
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const home='https://ld0.org/bts-house/';
  function play(){
    if(installed())return ABCHouse.open('btsHouse');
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
    const {show,text,fine}=FarmPage;
    if(installed()){
      show('BTS House',text('It’s on your phone! Look for the purple house next to ABC House.')+
        fine('Hangul, counting, music and games for two · Ages 3 and 4'),[
        ['Play BTS House',play,'bts-open'],
        ['Get the real app',outside,'bts-real','For grown-ups · Free'],
        ['Back to the show',handleBack,'leave']]);
      return;
    }
    show('BTS House · Gift booth',text('Your concert ticket came with a purple star. Trade it for a little house full of games!')+
      fine('★ 1 to spend · No real money'),[
      ['Buy BTS House · ★ 1',()=>{
        if(!installed()&&!FarmLife.merge({btsHouseInstalled:true}))return;
        FarmLife.event('seoul-bts-house','I traded my purple star for BTS House at the concert in Seoul.');
        FarmNavigation.replace();booth();
      },'bts-install','Install on this character’s phone'],
      ['Back to the show',handleBack,'leave']]);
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
        ['Play',demo,'seoul-play'],['BTS House gift booth',booth,'booth'],['Leave stage',closeModal,'leave']]);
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
    const stage=id==='seoul-concert',w=280,h=247,canvas=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const a=FarmPlacesArt.kit(canvas),{box,r,e,text,line,fade}=a;
    const targets=[],blocks=[];
    function gate(to,label,x,y,dir='up',wide=58){
      targets.push({kind:'portal',id:to==='crossroads'?'exit':to,to,label,dir,x,y,arrival:{x,y:y+(dir==='up'?18:-20)},
        hitbox:{x:x-wide/2,y:y-(dir==='up'?34:11),w:wide,h:dir==='up'?36:26}});
    }
    function look(key,label,x,y,width,height){
      targets.push({kind:'look',seoul:true,id:key,label,verb:label,x,y,hitbox:{x:x-width/2,y:y-height,w:width,h:height}});
    }
    let motion;
    if(!stage){
      motion=river(a,t).animate;
      gate('crossroads','Seoul · town square',140,180,'down',70);
      gate('seoul-concert','BTS concert',140,128,'up',72);
      box(108,173,64,14,blue,ink,gold);text(140,178,'SEOUL',cream);
    }else{
      fade(0,247,[ink,'#42245f','#65347a','#402758','#291b44']);
      for(let i=0;i<170;i++)r(FarmArt.noise(i,4)%w,FarmArt.noise(i,1)%82,1,1,i%5?lilac:cream);
      for(let y=103;y<247;y+=14)r(0,y,280,1,'#794481');
      for(let x=-60;x<350;x+=25)line(140+(x-140)*.58,104,x,247,blue);
      for(const x of [14,246]){
        box(x,17,20,92,ink,plum,lilac);
        for(let y=22;y<103;y+=16){line(x+2,y,x+17,y+13,lilac);line(x+2,y+13,x+17,y,lilac);}
      }
      box(32,10,216,14,blue,ink,lilac);
      box(44,24,192,71,ink,lilac,rose);
      text(140,29,'BTS',cream,4);text(140,53,'SEOUL',rose);
      for(const x of [34,222]){
        box(x,71,25,41,blue,ink,lilac);
        for(const y of [81,100]){e(x+12,y,9,9,ink);e(x+12,y,5,5,plum);e(x+12,y,2,2,rose);}
      }
      box(57,92,166,23,plum,ink,lilac);text(140,99,'PLAY THE ENCORE',cream,2);
      r(60,113,160,2,rose);
      for(let j=0;j<4;j++)for(let i=0;i<9;i++){
        const x=11+12*i+(j%2)*4,y=122+16*j;
        r(x-5,y,10,10,blue);e(x,y,6,6,ink);r(x-5,y-1,10,2,colors[(j*3+i)%7]);
      }
      blocks.push({key:'crowd',x:0,y:116,w:117,h:67},{key:'gift',x:179,y:115,w:75,h:61});
      box(180,121,72,52,plum,ink,lilac);box(187,136,58,31,ink,cream,rose);
      for(let i=0;i<5;i++){
        r(189+i*11,140,9,12,colors[i]);r(191+i*11,142,5,5,cream);
        r(189+i*11,156,9,5,lilac);
      }
      box(175,113,82,24,'#8743b2',ink,cream);
      text(216,117,'BTS HOUSE',cream,2);text(216,129,'GIFT BOOTH',gold);
      box(195,164,43,12,ink,plum,rose);text(216,168,'BUY HERE',gold);
      for(const [x,label] of [[49,'HAN RIVER'],[140,'TOWN'],[233,'AIRPORT']]){
        box(x-32,221,64,19,blue,ink,lilac);text(x,228,label,cream);
      }
      gate('crossroads','Seoul · town square',140,231,'down');
      gate('seoul-river','Han River',49,231,'down');
      gate('airport','Shuttle to ICN',233,231,'down');
      targets[targets.length-1].arrival={x:166,y:195,face:'up'};
      look('booth','BTS House',216,184,86,76);
      look('stage','Play the encore',140,120,160,105);
      motion=(p,s)=>{
        for(let i=0;i<7;i++){
          const x=77+i*22,y=76+Math.round(Math.sin(s*4+i)*3),c=colors[i];
          p.rect(x-7,13,14,7,c);
          p.poly([[x-4,20],[x+4,20],[x+23+Math.sin(s+i)*10,91],[x-23+Math.sin(s+i)*10,91]],c+'22');
          p.ellipse(x,90,10,2,plum);
          p.rect(x-6,y+7,4,4,cream);p.rect(x+2,y+7,4,4,cream);
          p.ellipse(x,y,10,10,ink);p.ellipse(x,y,9,9,c);
          // The same seven instrument friends as in the house, in miniature.
          if(i===0){
            p.rect(x-7,y-9,14,2,cream);
            for(const dx of [-10,7])p.rect(x+dx,y-4,3,7,lilac);
          }else if(i===1){
            for(const dx of [-7,7])for(const dy of [-6,6])p.ellipse(x+dx,y+dy,2,2,gold);
          }else if(i===2){
            p.rect(x-9,y-7,18,13,c);p.rect(x-8,y+5,16,3,cream);
            for(let k=-6;k<7;k+=3)p.rect(x+k,y+5,1,2,ink);
          }else if(i===3){
            p.rect(x-9,y-7,18,13,c);p.ellipse(x,y-7,9,2,cream);
            for(const dir of [-1,1]){
              p.rect(x+dir*6,y-12,1,5,gold);p.ellipse(x+dir*6,y-12,2,2,cream);
            }
          }else if(i===4){
            p.ellipse(x,y-9,2,2,gold);p.rect(x-10,y+5,20,2,cream);
          }else if(i===5){
            p.ellipse(x,y,10,10,'#131031');p.ellipse(x,y,7,7,c);
            p.rect(x-7,y-6,3,1,cream);p.rect(x+5,y+5,3,1,cream);
          }else{
            for(let k=-4;k<=4;k+=4)p.rect(x+k,y-7,1,4,plum);
            p.rect(x-7,y-6,14,1,plum);p.rect(x-2,y+7,4,4,lilac);
          }
          p.rect(x-4,y-2,2,3,ink);p.rect(x+2,y-2,2,3,ink);
          p.rect(x-1,y+2,2,Math.sin(s*5+i)>0?2:1,ink);
        }
        for(let j=0;j<4;j++)for(let i=0;i<9;i++){
          const x=15+12*i+(j%2)*4,y=115+16*j+Math.round(Math.sin(i+s*3)*3);
          p.rect(x,y,1,8,cream);p.ellipse(x,y,2,2,colors[(i+j)%7]);
        }
        p.rect(199,159,33,2,Math.sin(s*3)>0?gold:cream);
      };
    }
    return {w,h,name:stage?'Seoul · BTS concert':'Seoul · Han River',targets,blocks,spots:{},seats:[],
      bounds:stage?{x:8,y:116,w:264,h:123}:{x:8,y:123,w:264,h:64},
      spawn:stage?{x:144,y:192}:{x:140,y:153},
      paint(d,p,clock){d.drawImage(canvas,0,0);motion(p,still.matches?1:clock);}};
  }
  return {has,installed,play,make,river,locals:()=>[],use:o=>o.id==='booth'?booth():encore()};
})();
