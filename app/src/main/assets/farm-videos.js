/* Each reel is a deterministic pixel scene. The player owns only the time
   cursor and transport controls. A library entry is an ID, never a URL. */
'use strict';
window.FarmVideos=(()=>{
  const ink='#262039',foam='#fffbde',yellow='#ffdc68',peach='#ff9345',rust='#ab4731',
    berry='#ef4364',teal='#14626c',blue='#4baed1',leaf='#528c49';
  const shorts=[
    {id:'supper',title:'Exact change',length:14,make:supper,tune:[0,4,7,12,11,7,4,2]},
    {id:'mail',title:'Air mail by sea',length:16,make:mail,tune:[0,5,9,12,9,5,2,7]},
    {id:'cloud',title:'A slight chance of dog',length:18,make:cloud,tune:[12,11,9,7,5,4,2,0]}
  ];
  function background(a,draw){
    const canvas=document.createElement('canvas');canvas.width=a.w;canvas.height=a.h;
    draw(FarmPlacesArt.kit(canvas));
    return ()=>a.d.drawImage(canvas,0,0);
  }
  function supper(a){
    const {r,e,f,line}=a;
    const bg=background(a,({r,box,horizon,text,stamp})=>{
      horizon(60,true);
      r(0,60,160,30,'#685370');
      for(let i=0;i<14;i++)r(i*13,60,1,32,'#493657');
      for(let y=66;y<90;y+=7)r(0,y,160,1,'#493657');
      for(let x=0;x<155;x+=35)stamp('pine',x,57);
      box(103,12,41,56,'#ab2d48',ink,berry);box(106,15,35,44,berry);
      box(109,17,29,9,teal,ink,blue);text(123,19,'FISH',foam);
      box(109,27,29,22,'#c1fff0',ink,foam);
      for(const y of [30,40]){
        r(110,y+6,27,1,teal);
        for(const x of [112,121,130]){
          r(x,y,5,5,teal);r(x+1,y+1,3,3,peach);r(x,y,5,1,ink);
        }
      }
      box(111,51,13,6,ink);r(130,52,4,2,yellow);
      box(111,60,25,7,ink,rust);
      stamp('bin',8,72);stamp('bin',24,70,1);
    });
    return s=>{
      bg();
      const x=Math.round(19+65*Math.min(1,s/4)),b=Math.min(1,Math.max(0,(s-10)/1.4));
      const y=65+(s<4?Math.sin(s*12):0);
      // Solomon's tail curls into a question mark when the fish escapes.
      e(x,y+4,14,3,'#392c52');
      line(x-6,y-3,x-15,y-7,peach,3);line(x-15,y-7,x-15,y-12-b*6,peach,3);
      r(x-14,y-12-b*6,5,3,foam);
      e(x,y-4,10,7,rust);e(x,y-5,9,6,peach);
      for(const i of [-6,4]){r(x+i,y-2,4,7,rust);r(x+i,y+3,4,2,foam);}
      const u=x+6,v=y-13-b*3;
      e(u,v,9,7,peach);
      for(const j of [-1,1]){
        f([[u+j*8,v],[u+j*8,v-12],[u+j,v-5]],peach);
        r(u+j*4,v-2,2,3,ink);
      }
      r(u-2,v+2,6,2,foam);r(u,v+1,2,1,rust);r(u-3,v-6,2,3,rust);
      if(s>=4&&s<6){
        const t=(s-4)*.5,px=94+24*t,py=64-11*t-12*Math.sin(t*Math.PI);
        e(px,py,3,3,rust);e(px,py-1,2,2,yellow);r(px,py-2,1,2,foam);
      }
      if(s>=6&&s<7.5)r(105,15,36,12,Math.floor(s*5)%2?'#ffc57377':'#ee387150');
      if(s>=7.5){
        const k=s-7.5,px=124-23*k,py=62-33*Math.min(1,k*.7)-5*Math.sin(k*4);
        e(px,py,7,4,blue);r(px-5,py-2,2,2,ink);r(px-1,py+1,6,1,foam);
        f([[px+4,py],[px+11,py-5],[px+11,py+4]],blue);
        for(let i=0;i<3;i++)e(px+12+i*6,py-1-i*3,1,1,foam);
      }
      if(b>0)a.text(x+7,24,'?',yellow,2);
    };
  }
  function mail(a){
    const {r,e,f,line}=a;
    const bg=background(a,({horizon,r})=>{
      horizon(65,false);
      r(0,53,160,37,'#388cb2');r(0,53,160,3,'#60c5cc');
      for(let i=0;i<86;i++)r(FarmArt.noise(i,8)%160,56+FarmArt.noise(i,4)%34,2+i%9,1,i%2?'#69c4ce':teal);
    });
    return s=>{
      bg();
      const k=Math.max(0,(s-5)*.1),x=11+75*Math.min(1,s*.2)+k*39;
      const y=s<5?26+32*s/5-15*Math.sin(s*1.2):60+Math.sin(s*3);
      const u=s<5?x:86+39*k,up=Math.max(0,Math.sin((s-5)/11*Math.PI));
      if(s>5){
        const v=90-27*up;
        e(u-4,v+5,29,15,ink);e(u-4,v+3,28,15,teal);
        e(u-27,v-4,9,4,teal);e(u-31,v-10,8,3,teal);r(u+12,v-2,3,3,ink);
        r(u+15,v+3,7,1,foam);
        for(let i=0;i<35;i++)r(u-40+i*2,v+6+Math.sin(i+s*5)*2,4,2,i%2?blue:foam);
        const lift=Math.max(0,Math.sin((s-7)/6*Math.PI));
        if(s>7&&s<13){
          for(let i=0;i<3;i++)line(u-8+i*2,v-8,u-5+i*2,v-8-37*lift,i===1?foam:'#b6f6ff',2);
          for(let i=-16;i<=16;i+=2)e(u-5+i*lift,v-8-37*lift+i*i*.04,2,2,foam);
        }
      }
      const py=y-(s>7&&s<13?47*Math.sin((s-7)/6*Math.PI):0);
      f([[x-11,py-6],[x+14,py-1],[x-5,py+5],[x,py]],ink);
      f([[x-11,py-7],[x+14,py-2],[x-5,py+3],[x,py-1]],foam);
      f([[x-5,py+3],[x+14,py-2],[x,py-2]],'#e8a96a');
      r(x-3,py-4,3,2,berry);
    };
  }
  function cloud(a){
    const {r,e,f,line}=a;
    const bg=background(a,({horizon,r,stamp,flowers})=>{
      horizon(64,false);r(0,64,160,26,'#7ebe4e');
      for(const x of [5,34,132,153])stamp('tree',x,72,1);
      for(const x of [24,70,116,158])stamp('fence',x,81);
      flowers(3,89,40);
    });
    return s=>{
      bg();
      const x=80+40*Math.sin(s*.5),y=27+6*Math.cos(s*1.3);
      e(x,77,20,3,'#36755290');
      const show=s>4&&s<15;
      if(show){
        f([[x-20,y],[x-15,y-20],[x-5,y-11],[x+16,y-20],[x+19,y]],peach);
        const b=x+21+5*Math.sin(s*12);
        line(x+14,y,b,y-9,peach,4);e(b,y-9,7,6,foam);
      }
      for(const [dx,dy,radius] of [[-19,2,8],[-10,-3,11],[0,-7,13],[10,-2,10],[18,2,7],[0,3,16]]){
        e(x+dx,y+dy,radius,radius-3,'#f3c697');e(x+dx,y+dy-2,radius,radius-3,foam);
      }
      if(show){
        for(const i of [-1,1]){e(x+i*6,y-3,2,2,ink);r(x+i*6,y-4,1,1,foam);r(x+10*i,y+1,3,1,peach);}
        e(x,y+1,3,2,ink);r(x-1,y+3,3,4,berry);
        for(let i=0;i<12;i++){
          const px=x-16+i*3,py=y+18+Math.floor((s*27+i*17)%35);
          if(py>74)continue;
          if(i%4){r(px,py,1,3,blue);r(px-1,py+2,2,1,foam);}
          else{r(px-2,py,5,2,foam);r(px-3,py-1,2,4,foam);r(px+2,py-1,2,4,foam);}
        }
      }
    };
  }
  const stamp=s=>'0:'+String(Math.floor(s)).padStart(2,'0');
  const library=()=>{
    const saved=FarmLife.get('reels',[]);
    return new Set(['supper',...(Array.isArray(saved)?saved:[])]);
  };
  function collect(id){
    const have=library();have.add(id);
    return FarmLife.set('reels',[...have]);
  }
  function reel(c){
    return {id:c.id,title:c.name+' · '+c.code,length:12,make:a=>{
      const clip=Object.assign(document.createElement('canvas'),{width:280,height:247});
      const context=clip.getContext('2d'),brush=FarmArt.brush(context);
      const day=FarmWalks.scene(c,{...FarmDay.time(),night:false,minutes:660});
      const night=FarmWalks.scene(c,{...FarmDay.time(),night:true,minutes:1230});
      return s=>{
        const shot=s<6?day:night;
        context.drawImage(shot.canvas,0,0);shot.animate?.(brush,s);
        a.d.drawImage(clip,Math.round((1-Math.cos(s*Math.PI/6))*44),14,192,108,0,0,160,90);
      };
    }};
  }
  function offer(c){
    if(library().has(c.id))return;
    return ['Save and watch the video',()=>{if(collect(c.id))play(reel(c));},'walk-video','“I filmed this place twice. Watch the light change.”'];
  }
  const films=()=>[...shorts,...FarmTowns.all.map(reel)].filter(v=>library().has(v.id));
  function open(trail=[]){
    const rows=films(),more=shorts.filter(v=>!library().has(v.id));
    const row=(v,owned)=>'<button type="button" data-film="'+v.id+'"><canvas width="160" height="90" aria-hidden="true"></canvas><span>'+
      esc(v.title)+'<small>'+stamp(v.length)+' · '+(owned?'Play':'Save and play')+'</small></span><strong aria-hidden="true">▶</strong></button>';
    const box=FarmPage.show('Videos','<div class="reel">'+
      '<div class="reel-tabs" role="group" aria-label="Video source"><button type="button" aria-pressed="true" data-reels="shorts">Pixel shorts</button>'+
      '<button type="button" aria-pressed="false" data-reels="device">Home movies</button></div>'+
      '<div class="reel-shorts"><div class="reel-head"><i></i>My videos · '+rows.length+'</div>'+
      rows.map(v=>row(v,true)).join('')+(more.length?'<div class="reel-head">More to watch</div>'+more.map(v=>row(v,false)).join(''):'')+
      '<p>Find more videos at sparkling spots on airport paths.</p></div><div class="reel-device" hidden></div></div>',[],'videos');
    FarmHomeMovies.attach(box,trail);
    for(const film of [...rows,...more]){
      const button=box.querySelector('[data-film="'+film.id+'"]');
      film.make(FarmPlacesArt.kit(button.querySelector('canvas')))(film===shorts[0]?9.4:8);
      button.onclick=()=>{
        if(!library().has(film.id)&&!collect(film.id))return;
        // The local movie is released as soon as its player leaves the DOM.
        // Preserve tab visits, never a file handle or a stale playback step.
        play(film,{trail:trail.filter(k=>k!=='picker'),id:film.id,top:modal.scrollTop});
      };
    }
  }
  let audio;
  function chime(note){
    if(!audio)return;
    const now=audio.currentTime,o=audio.createOscillator(),gain=audio.createGain();
    o.frequency.value=330*Math.pow(2,note/12);o.type='triangle';o.connect(gain);gain.connect(audio.destination);
    gain.gain.setValueAtTime(.04,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.18);
    o.start();o.stop(now+.19);window.FarmScore?.duck?.(260);
  }
  function play(film,source,expanded=false){
    FarmMediaDock.stop();
    const control=(id,label,glyph)=>'<button type="button" aria-label="'+label+'" title="'+label+'" data-v="'+id+'">'+glyph+'</button>';
    const root=FarmPage.show('Videos','<div class="reel reel-playing">'+
      control('back','Back','‹ Back')+'<div class="reel-head"><i></i><span>'+esc(film.title)+'</span>'+control('list','My videos','Videos')+'</div>'+
      '<button type="button" class="reel-image" aria-label="Play or pause video"><canvas width="160" height="90"></canvas></button>'+
      '<div class="reel-bar"><output>0:00</output><input type="range" min="0" max="'+film.length+'" step="0.1" value="0" aria-label="Playback position"><span>'+stamp(film.length)+'</span></div>'+
      '<div class="reel-buttons">'+control('prev','Previous video','❙◀')+control('rewind','Back five seconds','−5')+
      control('toggle','Pause','Ⅱ')+control('forward','Forward five seconds','+5')+control('next','Next video','▶❙')+'</div>'+
      '<div class="reel-buttons">'+control('loop','Repeat','↻')+control('speed','Playback speed','1×')+
      control('audio','Play music','Play music')+control('size','Cinema view','Expand')+'</div></div>',[],'videos');
    const at=id=>root.querySelector('[data-v="'+id+'"]');
    const draw=film.make(FarmPlacesArt.kit(root.querySelector('canvas')));
    const slider=root.querySelector('input'),elapsed=root.querySelector('output');
    const rates=[1,1.5,2,.5],rows=films(),index=rows.findIndex(v=>v.id===film.id);
    let speed=0,repeat=false,sound=false,position=0,playing=true,last=performance.now(),beat=-1;
    function paint(){
      draw(position);elapsed.value=stamp(position);slider.value=position;
      const step=Math.floor(position*3);
      if(sound&&playing&&step!==beat)chime((film.tune||shorts[1].tune)[step%8]);
      beat=step;
      at('toggle').textContent=playing?'Ⅱ':'▶';
      const label=playing?'Pause':'Play';
      at('toggle').setAttribute('aria-label',label);at('toggle').title=label;
    }
    function tick(){
      if(!root.isConnected||!modal.open)return;
      const now=performance.now();
      if(document.hidden&&playing){playing=false;paint();}
      if(playing){
        position+=Math.min(1,(now-last)/1000)*rates[speed];
        if(position>=film.length){
          if(repeat)position%=film.length;
          else{position=film.length;playing=false;}
        }
        paint();
      }
      last=now;setTimeout(tick,50);
    }
    function seek(t){
      position=Math.max(0,Math.min(film.length,t));last=performance.now();paint();
    }
    slider.oninput=()=>seek(Number(slider.value));
    at('rewind').onclick=()=>seek(position-5);
    at('forward').onclick=()=>seek(position+5);
    root.querySelector('.reel-image').onclick=at('toggle').onclick=()=>{
      playing=!playing;seek(position>=film.length?0:position);
    };
    at('speed').onclick=()=>{speed=(speed+1)%rates.length;at('speed').textContent=rates[speed]+'×';};
    at('loop').onclick=()=>{repeat=!repeat;at('loop').setAttribute('aria-pressed',String(repeat));};
    at('size').onclick=()=>{
      const wide=root.querySelector('.reel').classList.toggle('reel-large');
      at('size').setAttribute('aria-pressed',String(wide));
      at('size').textContent=wide?'Shrink':'Expand';
      at('size').title=wide?'Shrink video':'Expand video';
      at('size').setAttribute('aria-label',at('size').title);
    };
    at('audio').onclick=()=>{
      try{
        audio??=new (window.AudioContext||window.webkitAudioContext)();
        audio.resume().catch(()=>toast('Sound unavailable.'));
        sound=!sound;at('audio').textContent=sound?'Mute music':'Play music';
        at('audio').setAttribute('aria-pressed',String(sound));
        at('audio').title=at('audio').textContent;
        at('audio').setAttribute('aria-label',at('audio').title);
      }catch{toast('Sound unavailable.');}
    };
    const wide=()=>root.querySelector('.reel').classList.contains('reel-large');
    function list(){
      open(source?.trail);
      if(source){
        modal.scrollTop=source.top;
        modal.querySelector('[data-film="'+source.id+'"]')?.focus({preventScroll:true});
      }
    }
    FarmNavigation.onBack(()=>{
      if(wide())at('size').click();
      else if(source)list();
      else return false; // A movie collected while walking returns to its scene.
      return true;
    },root);
    at('prev').onclick=()=>play(rows[(index+rows.length-1)%rows.length],source,wide());
    at('next').onclick=()=>play(rows[(index+1)%rows.length],source,wide());
    at('back').onclick=()=>handleBack();
    at('list').onclick=list;
    if(expanded)at('size').click();
    tick();
  }
  return {open,offer};
})();
