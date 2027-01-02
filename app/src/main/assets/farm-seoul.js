/* The concert booth and the in-game phone open the same BTS House save. */
'use strict';
window.FarmSeoul=(()=>{
  const has=id=>id==='seoul-concert'||id==='seoul-river';
  const ink='#261944',plum='#492969',lilac='#ad82ff',rose='#ff80ba',gold='#ffd274',
    cream='#fff5da',mint='#84ffe1',blue='#453977';
  const colors=[mint,rose,'#86ccff','#ffa255',gold,lilac,'#ff8c7c'];
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  function play(){
    return ABCHouse.open('btsHouse');
  }
  function booth(){
    const root=FarmPage.show('BTS gift booth','',[
      ['Back to the show',handleBack,'leave']
    ],'seoul-booth');
    const {gift}=FarmDevices;
    gift(root,'telepathy','One clue, seven places. Will you meet?',
      FarmTelepathy.installed,FarmTelepathy.installAndOpen,'telepathy','telepathy-real');
    // BTS House already ships on every phone, including older saves.
    gift(root,'btsHouse','Learn Hangul and play Angry BTS.',
      ()=>true,play,'bts-open','bts-real');
    gift(root,'btsIdeas','Explore 18 ideas for ARMY and try a Hangul puzzle.',
      FarmBtsIdeas.installed,FarmBtsIdeas.installAndOpen,'ideas-open','ideas-real');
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

  // Anchor the steps to the town portal. Draw the little skyline and map
  // version on their own pixel grid so the rim and light banks stay sharp.
  function exterior({d,r,e,f,box,line,text},x,y,{small=false,night=false}={}){
    const silver=night?'#9986d7':'#c9cdff',steel=night?'#564e85':'#706da2',violet='#823acc',white='#fffaff';
    d.save();d.translate(x,y);
    if(small){
      for(const u of [-16,16]){
        r(u-1,-33,3,13,ink);r(u,-33,1,13,silver);
        box(u-5,-37,11,6,blue,ink);
        for(let j=-3;j<=3;j+=3)r(u+j-1,-36,2,3,cream);
      }
      e(0,-9,19,7,ink);f([[-23,-22],[23,-22],[19,-8],[-19,-8]],ink);
      for(const u of [-18,-13,-8,8,13,18]){
        const v=Math.round(u*.85);
        line(u,-19,v,-5-Math.round(v*v/44),silver,2);
      }
      e(0,-21,23,9,ink);e(0,-22,22,8,silver);e(0,-22,19,6,violet);
      e(0,-20,15,4,ink);
      for(let j=-12;j<=12;j+=4)r(j,-25+Math.round(j*j/60),2,2,j%8?rose:cream);
      box(-9,-14,19,10,plum,ink,rose);text(0,-11,'BTS',white);
      r(-4,-4,9,4,ink);r(-6,-1,13,2,silver);
      d.restore();return;
    }
    e(0,-10,46,10,'#281c4266');
    // Lattice floodlight towers and fluttering pennants behind the bowl.
    for(const s of [-1,1]){
      const u=s*34;
      for(const dx of [-3,2])r(u+dx,-70,2,26,ink);
      for(let j=-69;j<-51;j+=6){
        line(u-2,j,u+2,j+5,steel);line(u+2,j,u-2,j+5,silver);
      }
      box(u-10,-80,21,12,blue,ink,silver);
      for(let i=-7;i<=5;i+=4)for(const j of [-77,-73])r(u+i,j,3,3,white);
      if(night)e(u,-74,18,15,'#ffeaff25');
      e(u,-74,13,9,night?'#fff5ce66':'#fff5ce36');
      r(s*13,-77,2,20,ink);
      f([[s*13,-76],[s*23,-73],[s*13,-69]],plum);
      f([[s*13,-76],[s*21,-73],[s*13,-71]],rose);
    }
    // The glass concourse and its ribs taper toward the oval foundation.
    e(0,-20,40,14,ink);f([[-46,-46],[46,-46],[40,-19],[-40,-19]],ink);
    for(let i=-40;i<=40;i++){
      const v=-20+Math.round(13*Math.sqrt(1-i*i/1600));
      r(i,-44,1,v+44,Math.abs(i)<31?blue:plum);
      r(i,v-12,1,4,violet);r(i,v-13,1,1,rose);r(i,v-4,1,3,ink);
    }
    for(const s of [-1,1])for(const u of [12,20,27,33,37,40]){
      const v=-20+Math.round(13*Math.sqrt(1-u*u/1600));
      line(s*u-1,v-2,s*(u+5)-1,-45,steel,3);
      line(s*u-1,v-2,s*(u+5)-1,-45,silver,1);
    }
    // Overhanging roof, tiers of lights, and seven spots across the stage.
    e(0,-44,46,18,ink);e(0,-45,45,17,rose);
    e(0,-47,46,17,ink);e(0,-47,44,16,silver);
    for(let i=0;i<28;i++){
      const theta=i*Math.PI/14,c=Math.cos(theta),s=Math.sin(theta);
      line(c*37,-47+s*11,c*44,-47+s*16,s<0?white:steel);
    }
    e(0,-47,38,12,ink);e(0,-47,36,11,violet);e(0,-44,30,7,ink);
    for(let i=-32;i<=32;i+=2){
      const v=-47-Math.round(9*Math.sqrt(1-i*i/1089));
      for(let row=0;row<3;row++)r(i,v+2*row,1,1,colors[FarmArt.noise(i,row)%7]);
    }
    for(let i=-3;i<=3;i++){
      line(i*3,-41,i*5,-51,colors[i+3]+'88',2);
      r(i*3,-43,2,2,white);
    }
    box(-11,-20,23,14,ink,silver);
    for(const u of [-8,-3,2,7])r(u,-16,2,9,lilac);
    for(let j=0;j<3;j++){
      r(-12-j*2,-7+j*2,25+j*4,2,steel);r(-12-j*2,-7+j*2,25+j*4,1,silver);
      r(-5-j,-7+j*2,11+j*2,2,violet);
    }
    box(-27,-30,55,14,plum,ink,rose);text(0,-25,'BTS CONCERT',white);
    for(let i=-24;i<=24;i+=4)r(i,-18,2,1,gold);
    d.restore();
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
    exterior(a,140,72,{small:true,night:t.night});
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
        p.rect(x,97,25,4,cream);p.rect(x+5,92,14,5,rose);p.rect(x+6,93,10,2,ink);
      }};
  }
  function make(id,t){
    if(id==='seoul-concert')return FarmSeoulStadium.make();
    const w=280,h=247,canvas=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const a=FarmPlacesArt.kit(canvas),{box,text}=a;
    const targets=[],blocks=[];
    function gate(to,label,x,y,dir,wide,rise){
      targets.push({kind:'portal',id:to==='crossroads'?'exit':to,to,label,dir,x,y,arrival:{x,y:y+(dir==='up'?18:-20)},
        hitbox:{x:x-wide/2,y:y-rise,w:wide,h:rise+(dir==='up'?2:15)}});
    }
    const motion=river(a,t).animate;
    gate('crossroads','Seoul · town square',140,180,'down',70,11);
    // Touch either the far-bank stadium or its sign on this side.
    gate('seoul-concert','BTS concert',140,128,'up',72,94);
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
  return {has,play,exterior,make,river,locals:()=>[],use};
})();
