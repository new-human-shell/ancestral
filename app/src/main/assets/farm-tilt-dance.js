/* Neon Tides. An original thumb rhythm game. The beat grid, backing and
   keyboard/touch judgements use one audio transport, even on slow frames. */
'use strict';
window.FarmTiltDance=(()=>{
  const tracks=[
    ['Pier Lights',132,[4,7,9,14,11,7,4,2],[0,-3,-5,-7]],
    ['Paint the Sky',150,[9,2,5,7,5,12,9,7],[0,3,5,-2]],
    ['Riptide',168,[0,7,3,10,7,3,2,0],[0,-4,-2,-5]]
  ];
  const arrows=['←','↓','↑','→'],labels=['Left','Down','Up','Right'];
  const palette=['#5ff1de','#ff79a7'],ink='#181531',gold='#ffd769',snow='#fff4de';
  const bestKey=(i,dual,oni)=>'tilt.score.'+i+'.'+Number(dual)+'.'+Number(oni);
  const div=content=>'<div class="tilt-play">'+content+'</div>';
  function choose(credit){
    let index=0,dual=false,oni=false,last=-Infinity;
    const root=FarmPage.show('Neon Tides',div(
      '<div class="tilt-ribbon"><strong class="tilt-head">Select a track</strong><span class="tilt-meter">HEAVY</span></div>'+
      '<div class="tilt-pick">'+tracks.map(([name,bpm],i)=>'<button type="button" data-song="'+i+'"><span>0'+(i+1)+'　'+name+'</span><span>'+bpm+' BPM</span></button>').join('')+'</div>'+
      '<div class="tilt-ribbon"><button data-choice="single">Singles</button><button data-choice="double">Doubles</button></div>'+
      '<small class="tilt-best"></small><small>Tap ↓ twice for Oni. Tap twice again for Heavy.</small>'+
      '<div class="tilt-ribbon"><button data-choice="down" aria-label="Down">↓</button><button data-choice="launch">Play · 1 quarter</button></div>'),[],'tilt-pad');
    const pick=k=>root.querySelector('[data-choice="'+k+'"]');
    function update(){
      root.querySelectorAll('[data-song]').forEach((el,j)=>el.setAttribute('aria-pressed',String(j===index)));
      pick('single').setAttribute('aria-pressed',String(!dual));pick('double').setAttribute('aria-pressed',String(dual));
      root.querySelector('.tilt-meter').textContent=oni?'ONI':'HEAVY';
      root.querySelector('.tilt-best').textContent=(dual?'Two pads · D F J K / A S L ;':'One pad · arrows or D F J K')+
        ' · Best '+FarmPage.get(bestKey(index,dual,oni),0);
    }
    root.querySelectorAll('[data-song]').forEach((el,j)=>el.onclick=()=>{index=j;update();});
    pick('single').onclick=()=>{dual=false;update();};
    pick('double').onclick=()=>{dual=true;update();};
    pick('down').onclick=()=>{
      const now=performance.now();
      if(now-last<650){oni=!oni;last=-Infinity;update();}else last=now;
    };
    root.closest('form').addEventListener('farm-resume',update);
    pick('launch').onclick=()=>credit(()=>play({index,dual,oni,again:()=>FarmNavigation.pop()||choose(credit)}));
    root.onkeydown=e=>{if(e.key==='ArrowDown'&&!e.repeat){e.preventDefault();pick('down').click();}};
    pick('single').focus({preventScroll:true});update();
  }
  function compose(index,dual,oni){
    const [name,bpm,lead,bass]=tracks[index],m=FarmHomeMusic;
    // Four count-in beats, sixteen bars, then a short ring-out.
    const q=m.piece(140,30/bpm,name),notes=[];
    const motifs=[[0,1,3,2,1,3,0,2],[1,2,0,1,3,2,1,3],[3,1,2,0,2,3,0,1]];
    for(let i=0;i<8;i+=2)m.put(q,i,7,'cup',.9,.28);
    for(let i=0;i<128;i++){
      const bar=i>>3,k=i%8,root=bass[Math.floor(bar/2)%4],at=i+8;
      if(k%2===0)m.put(q,at,-26,'knock',.72,.54);
      if(k===2||k===6)m.put(q,at,-6,'swish',.6,.32);
      if(k%2)m.put(q,at,11,'swish',.45,.13,.25);
      if([0,3,4,6].includes(k))m.put(q,at,root,'floor',1.75,.35);
      const pitch=lead[(k+2*Math.floor(bar/4))%8]+root;
      if(k%2===0||bar%2===1||k===3)m.put(q,at,pitch,index===1?'bell':'ivory',1.68,.25,-.18);
      if(!k||k===4)m.put(q,at,root+7,'radio',2,.18,.22);
      const pad=dual&&((bar+Number(k>3))%2)?4:0;
      const lane=pad+motifs[(index+Math.floor(bar/2))%3][k];
      if(oni||k%2===0||k===3||bar%4===3&&k!==7)notes.push({at,lane});
      if(oni&&bar%2&&k===6)notes.push({at,lane:dual?(lane+4)%8:(lane+2)%4});
    }
    m.put(q,136,7,'bell',3,.3);
    return {q,notes};
  }
  function arrow({f,r},x,y,j,color,s){
    const points=[[-7,-2],[0,-8],[7,-2],[3,-2],[3,6],[-3,6],[-3,-2]];
    const turn=[3,2,0,1][j%4];
    f(points.map(([u,v])=>{
      for(let i=0;i<turn;i++)[u,v]=[-v,u];
      return [x+Math.round(u*s),y+Math.round(v*s)];
    }),color);
    r(x,y,1,1,color);
  }
  function play({challenge=false,opponent,seed=0,finish,quit,index=0,dual=false,oni=false,again}={}){
    if(challenge){index=Math.abs(seed%tracks.length);dual=false;oni=false;}
    const {q,notes}=compose(index,dual,oni),count=dual?8:4,m=FarmHomeMusic;
    const pads=Array.from({length:count},(_,i)=>'<button aria-label="Pad '+(i<4?1:2)+' '+labels[i%4]+'" data-pad="'+i+'">'+arrows[i%4]+'</button>').join('');
    const root=FarmPage.show(tracks[index][0],div(
      '<div class="tilt-ribbon"><span>'+(challenge?'vs '+esc(opponent):oni?'ONI':'HEAVY')+'</span><b class="tilt-meter">0</b><span class="tilt-combo">0 combo</span></div>'+
      '<canvas class="tilt-chart" width="240" height="222" aria-label="Tap as each arrow reaches the gold line"></canvas>'+
      '<small>Tap on the gold line'+(dual?' · turquoise first pad, pink second pad':'')+'</small>'+
      '<div class="tilt-keys'+(dual?' dual':'')+'">'+pads+'</div>'),[],'tilt-play');
    const canvas=root.querySelector('canvas'),kit=FarmPlacesArt.kit(canvas),{r,e,text,f,line}=kit;
    const buttons=[...root.querySelectorAll('[data-pad]')];
    let score=0,combo=0,best=0,hits=0,perfect=0,verdict='',stamp=-9,closed=false,frame;
    const flashes=Array(count).fill(-9);
    const tint=i=>palette[dual?Number(i>=4):Number(i%2===1)];
    const center=i=>Math.round((i+.5)*240/count);
    const started=performance.now();
    // A blocked sound device should not take away the visual game.
    const position=()=>m.playing(root)?m.position(root):(performance.now()-started)/(1000*q.unit);
    const refresh=()=>{
      root.querySelector('.tilt-meter').textContent=String(score).padStart(6,'0');
      root.querySelector('.tilt-combo').textContent=combo+' combo';
    };
    function press(i){
      const beat=position();
      if(closed||beat<7)return;
      flashes[i]=beat;
      const note=notes.find(n=>!n.hit&&n.lane===i&&Math.abs(n.at-beat)*q.unit<=.15);
      stamp=beat;
      if(!note){combo=0;verdict='OFF BEAT';refresh();return;}
      note.hit=true;hits++;combo++;best=Math.max(combo,best);
      const error=Math.abs(note.at-beat)*q.unit;
      const pts=error<=.053?1000:error<=.105?750:400;
      if(pts===1000)perfect++;
      score+=pts;verdict=pts===1000?'SPOT ON':pts===750?'GREAT':note.at>beat?'EARLY':'LATE';
      refresh();
    }
    buttons.forEach((el,i)=>{
      el.onpointerdown=ev=>{ev.preventDefault();press(i);};
      el.onclick=ev=>{if(ev.detail===0)press(i);};
    });
    function key(e){
      if(!root.isConnected||!modal.open)return;
      let j=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'].indexOf(e.key);
      if(j<0)j=['KeyD','KeyF','KeyJ','KeyK','KeyA','KeyS','KeyL','Semicolon'].indexOf(e.code);
      if(j>=0&&j<count){e.preventDefault();e.stopPropagation();if(!e.repeat)press(j);}
    }
    function stop(){
      if(closed)return;
      closed=true;watch.disconnect();cancelAnimationFrame(frame);document.removeEventListener('keydown',key,true);
      if(m.playing(root))m.stop();
    }
    function cancel(){if(!closed&&(!root.isConnected||!modal.open)){stop();quit?.();}}
    const watch=new MutationObserver(cancel);
    watch.observe(modal,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
    document.addEventListener('keydown',key,true);
    function result(){
      stop();
      FarmNavigation.replace();
      if(challenge)return finish(score);
      const k=bestKey(index,dual,oni),prior=FarmPage.get(k,0);
      if(score>prior)FarmPage.set(k,score);
      FarmPage.scene(tracks[index][0]+' · '+(oni?'Oni':'Heavy'),[
        (score>prior?'New record!  ':'')+score.toLocaleString()+' points · '+(dual?'Doubles':'Singles'),
        hits+' / '+notes.length+' on time · '+perfect+' spot on · '+best+' best combo'
      ],[['Choose a track',again,'again'],['Step away',closeModal,'done']]);
    }
    function draw(){
      cancel();if(closed)return;
      const beat=position();
      if(beat>=q.span-.02)return result();
      r(0,0,240,222,ink);e(188,61,31,31,'#943863');
      for(let j=0;j<8;j++)r(151,61+j*4,70,2,ink);
      for(let i=0;i<24;i++){
        const h=6+(i*29)%45;
        r(i*10,113-h,9,h,'#3b305a');r(i*10+3,118-h,2,3,'#ffbb6877');
      }
      for(let i=0;i<10;i++)r((i*29+beat*7)%270-30,119+3*i,18,1,'#573e81');
      for(let i=0;i<count;i++){
        const x=center(i),w=240/count,hot=(beat-flashes[i])*q.unit<.13;
        buttons[i].classList.toggle('hot',hot);
        r(x-w/2,0,1,222,dual&&i===4?'#ffbd69':'#755995');
        if(hot)r(x-w/2,0,w,222,'#fdeea72c');
        arrow(kit,x,174,i,hot?gold:'#977ba9',1.52);arrow(kit,x,174,i,ink,1.14);
      }
      r(0,174,240,2,gold);
      for(const n of notes){
        if(n.hit)continue;
        if((beat-n.at)*q.unit>.15){n.hit=true;combo=0;verdict='MISS';stamp=beat;refresh();continue;}
        const y=174+(beat-n.at)*q.unit*138;
        if(y< -16)break;
        arrow(kit,center(n.lane),Math.round(y)+2,n.lane,'#04061c',1.68);
        arrow(kit,center(n.lane),Math.round(y),n.lane,tint(n.lane),1.42);
      }
      r(0,0,240,3,'#54417a');r(0,0,240*beat/q.span,3,gold);
      if(beat<7)text(120,67,beat<2?'READY':String(4-Math.floor(beat/2)),snow,3);
      else if((beat-stamp)*q.unit<.38)text(120,204,verdict,combo?gold:snow,2);
      frame=requestAnimationFrame(draw);
    }
    m.play(root,q,{external:true});draw();
    return root;
  }
  return {choose,play,compose};
})();
