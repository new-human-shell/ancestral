/* A concert puzzle for BTS House. Local player thumbnails never go into
   the portable save or the shared concert. */
'use strict';
window.AngryBTS=(()=>{
  const E=AngryStage;
  const names=['RM','Jin','SUGA','j-hope','Jimin','V','Jung Kook'];
  const props=['Mint chocolate','Ghost','Horror movie','Cockroach','Roller coaster','Bitter coffee','Microwave'];
  const colors=BTSHouse.colors;
  const symbols={
    back:'M20 12H4m7-7-7 7 7 7',reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
    sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
    mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
    photos:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    levels:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
  };
  const icon=key=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[key]+'"/></svg>';
  const tile=paged=>paged?'<span>'+BTSHouse.avatar(6)+targetArt(6)+'</span><b>Angry BTS</b>':'<span>'+BTSHouse.avatar(6)+'</span><b>Angry BTS</b><span>'+targetArt(6)+'</span>';
  const url=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  const stars=(n,i)=>!n?0:n<=E.levels[i][1]?3:n<=E.levels[i][1]+2?2:1;
  function mount(host,book,save){
    const root=document.createElement('div');root.id='abc-angry';
    root.innerHTML=`<div class="ab-game"><div class="ab-top">
      <button data-ab="back" aria-label="Back to BTS House">${icon('back')}</button>
      <strong>Angry <em>BTS</em></strong>
      <button data-ab="photos" aria-label="Player photos">${icon('photos')}<span>Photos</span></button>
      <button data-ab="sound" aria-label="Sound"></button>
      <button data-ab="reset" aria-label="Restart stage">${icon('reset')}</button></div>
      <div class="ab-field"><canvas class="ab-canvas" tabindex="0" aria-label="Concert stage. Pull back on the launcher, or tap a target. Arrow keys aim, Space fires or sends a sound wave."></canvas>
      <div class="ab-score">
        <button data-ab="levels" aria-label="Choose stage">${icon('levels')}<span></span></button>
        <span class="ab-count"></span></div>
      <div class="ab-mission"><div></div><b></b><small></small></div></div>
      <div class="ab-bottom"><div class="ab-tip" role="status"></div>
      <div class="ab-team" role="group" aria-label="Pick a member"></div></div></div>
      <div class="ab-panel" role="dialog" aria-modal="true" hidden></div>`;
    host.append(root);
    const $=s=>root.querySelector(s),game=$('.ab-game'),panel=$('.ab-panel'),team=$('.ab-team');
    const canvas=$('.ab-canvas'),tip=$('.ab-tip'),count=$('.ab-count');
    const owner=FarmLife.keyFor(FarmLife.profile,FarmLife.visiting);
    const photoKey=i=>'angry-bts.photo.v1.'+owner+'.'+i;
    const defaults=names.map((_,i)=>url(BTSHouse.avatar(i).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')));
    const faces=defaults.map((def,i)=>{
      try{
        const src=localStorage.getItem(photoKey(i));
        if(src?.startsWith('data:image/jpeg;base64,'))return src;
      }catch{}
      return def;
    });
    const old=book.angry;
    const best=E.levels.map((_,i)=>Number.isSafeInteger(old?.best?.[i])&&old.best[i]>0?old.best[i]:0);
    let level=Number.isInteger(old?.stage)&&E.levels[old.stage]?old.stage:0;
    let sound=old?.sound!==false,audio,stage,id,drag,v,raf,last,debt=0,editor,screen,focus,won,wrong,combo;
    const persist=()=>{book.angry={stage:level,best,sound};save();};
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const particles=[],trail=[];
    const render=()=>art.draw(stage,id,v,particles,trail);
    function image(src){
      const img=new Image();img.onload=()=>{if(root.isConnected)render();};img.src=src;return img;
    }
    const images=faces.map(image),targets=names.map((_,i)=>image(url(targetArt(i))));
    const art=painter(canvas,images,targets);
    function tone(freq,end=freq,duration=.13,delay=0){
      if(!sound)return;
      try{
        audio??=new AudioContext();
        if(audio.state==='suspended')audio.resume().catch(()=>{});
        const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay;
        o.type='triangle';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
        gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.09,t+.012);
        gain.gain.exponentialRampToValueAtTime(.001,t+duration);
        o.connect(gain).connect(audio.destination);o.start(t);o.stop(t+duration+.01);
      }catch{} // Silent play is always available.
    }
    function soundButton(){
      const b=$('[data-ab=sound]');
      b.setAttribute('aria-pressed',String(sound));b.innerHTML=icon(sound?'sound':'mute');
    }
    function status(){
      const n=stage.targets().length;
      count.textContent=stage.shots+' shot'+(stage.shots===1?'':'s')+' · '+n+' left';
      team.querySelectorAll('button').forEach((b,i)=>{
        b.setAttribute('aria-pressed',String(i===id));
        b.classList.toggle('ab-live',stage.targets().some(t=>t.member===i));
        b.setAttribute('aria-disabled',String(!!stage.ball));
      });
    }
    function choose(i,feedback=''){
      if(stage.ball||won)return;
      id=i;v=drag=null;status();
      const mission=$('.ab-mission');
      mission.firstChild.innerHTML='<img alt=""><span>→</span>'+targetArt(id);
      mission.querySelector('img').src=faces[id];
      mission.querySelector('b').textContent=names[id]+' vs. '+props[id];
      const par=E.levels[level][1];
      mission.lastChild.textContent='★★★  in '+par+' shot'+(par===1?'':'s');
      const match=stage.targets().some(t=>t.member===i);
      tip.textContent=feedback||(match?'Pull back and release, or tap the target.':
        names[id]+' clears '+props[id].toLowerCase()+'. Pick a lit portrait to score.');
      render();
    }
    for(const [i,name] of names.entries()){
      const b=document.createElement('button');
      b.style.setProperty('--member',colors[i]);b.setAttribute('aria-label',name+' · '+props[i]);
      b.dataset.member=BTSHouse.ids[i];
      b.innerHTML='<span><img alt="" draggable="false">'+targetArt(i)+'</span><b>'+name+'</b>';
      b.firstChild.firstChild.src=faces[i];
      b.onclick=()=>{if(!stage.ball){choose(i);tone(380+i*55);}};
      team.append(b);
    }
    function photo(i,src){
      faces[i]=src||defaults[i];images[i]=image(faces[i]);
      team.children[i].querySelector('img').src=faces[i];
      try{if(src)localStorage.setItem(photoKey(i),src);else localStorage.removeItem(photoKey(i));}catch{}
    }
    function effect(kind,{x,y},member){
      if(kind==='wrong'){wrong=member;return;}
      if(kind==='miss'||kind==='hit')return;
      const goal=kind==='target',wave=kind==='pulse'||kind==='speaker';
      if(goal){
        combo++;status();tone(550*1.18**combo,960,.2);
        tip.textContent=combo>1?combo+' in one shot!':props[member]+' cleared!';
      }else if(wave)tone(240,800,.27);
      else if(particles.length<45)tone(kind==='wood'?165:975,85,.09);
      if(wave||goal)particles.push({x,y,r:wave?146:84,life:.45,color:wave?'#fff8ec':colors[id]});
      if(reduced)return;
      const palette=goal||wave?[colors[id],'#fff1a4','#fa6fab','#fff']:
        kind==='glass'?['#caffff','#4ad8fe']:['#ffbe5a','#dc7649'];
      for(let j=0;j<(goal?27:9)&&particles.length<165;j++)
        particles.push({x,y,vx:(Math.random()-.5)*530,vy:Math.random()*-450,life:.3+Math.random()*.4,color:palette[j%palette.length]});
    }
    function show(key,html){
      drag=v=null;focus=document.activeElement;screen=key;
      game.inert=true;panel.hidden=false;panel.innerHTML=html;
      panel.setAttribute('aria-label',({photos:'Player photos',levels:'Choose stage',won:'Stage clear'})[key]);
      if(key==='photos')editor=portraitEditor(panel,{names,faces,apply:photo,close:hide});
      (panel.querySelector('[data-ab=next]')||panel.querySelector('button'))?.focus({preventScroll:true});
    }
    function hide(){
      editor?.destroy();editor=null;panel.replaceChildren();panel.hidden=true;game.inert=false;
      if(screen==='photos'&&!stage.ball)choose(id);
      screen='';focus?.focus?.({preventScroll:true});last=0;render();
    }
    function pickLevel(){
      show('levels','<section class="ab-card"><div class="ab-heading">Choose stage<button data-ab="close">Back</button></div>'+
        '<div class="ab-list">'+E.levels.map(([name],i)=>'<button data-level="'+i+'" aria-label="'+(i+1)+' · '+name+
        '" aria-current="'+(i===level)+'">'+(i+1)+'<small>'+('★'.repeat(stars(best[i],i))||'·')+'</small></button>').join('')+
        '</div><div>Fewer shots earn more stars.</div></section>');
    }
    function victory(){
      won=true;
      const first=!best[level],score=stars(stage.shots,level);
      best[level]=first?stage.shots:Math.min(best[level],stage.shots);
      if(first)book.tickets+=3;
      const next=level+1;
      book.angry={stage:next<E.levels.length?next:level,best,sound};save();
      [523,659,784,1047].forEach((f,i)=>tone(f,f,.35,.1*i));
      show('won',`<section class="ab-card ab-win">
        <div class="ab-stars">${'★'.repeat(score)}<span>${'★'.repeat(3-score)}</span></div>
        <strong>${E.levels[level][0]} cleared!</strong>
        <div>${stage.shots} shot${stage.shots===1?'':'s'} · Best ${best[level]}${first?' · +3 tickets':''}</div>
        <div><button data-ab="back">BTS House</button><button data-ab="reset">Replay</button>
        <button data-ab="next">${next===E.levels.length?'Stages':'Next stage'}</button></div></section>`);
    }
    function begin(i){
      if(screen)hide();
      won=false;stage=E.create(i,effect);level=i;particles.length=trail.length=0;
      $('[data-ab=levels] span').textContent=(level+1)+' · '+E.levels[level][0];
      art.resize(level);choose(stage.targets()[0].member);persist();
    }
    function fire(velocity){
      if(stage.ball){
        if(stage.amplify())tip.textContent='Sound wave!';
      }else if(velocity&&stage.launch(id,velocity)){
        status();wrong=null;combo=0;last=debt=0;tip.textContent='Tap midair for a sound wave!';
        tone(310,950,.22);
      }
      v=drag=null;render();
    }
    function advance(){
      const moving=!!stage.ball;
      if(moving){
        stage.tick();
        if(stage.ball&&!reduced){
          const p=stage.ball.position;
          if(!trail.length||Math.hypot(p.x-trail.at(-1).x,p.y-trail.at(-1).y)>11){
            trail.push({...p});if(trail.length>10)trail.shift();
          }
        }
      }
      for(let j=particles.length-1;j>=0;j--){
        const p=particles[j];p.life-=E.dt;
        if(p.life<=0){particles.splice(j,1);continue;}
        if(!p.r){p.x+=p.vx*E.dt;p.y+=p.vy*E.dt;p.vy+=920*E.dt;}
      }
      if(moving&&!stage.ball){
        trail.length=0;
        const remaining=stage.targets();
        if(!remaining.length)return victory();
        const next=remaining.some(t=>t.member===id)?id:remaining[0].member;
        choose(combo?next:id,combo?'':wrong!=null?'Try '+names[wrong]+' for '+props[wrong].toLowerCase()+'.':'Aim again. Tap in flight to hit nearby props.');
      }
    }
    function frame(t){
      if(!screen&&!document.hidden&&(stage.ball||particles.length)){
        debt+=Math.min(.07,last?(t-last)/1000:0);
        while(debt>=E.dt&&!screen){advance();debt-=E.dt;}
        render();
      }
      last=t;
      raf=requestAnimationFrame(frame);
    }
    function aim(e){
      if(!drag||e.pointerId!==drag.pointer)return;
      const p=art.point(e);
      const dx=drag.x-p.x,dy=drag.y-p.y;
      v=drag.pull?(dx>9?E.limit(dx*11,dy*11):null):E.aim(p);
      if(v)tip.textContent='Release to launch!';
      render();
    }
    function cancel(){
      if(drag||v){drag=v=null;choose(id);}
    }
    canvas.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||drag||screen)return;
      if(stage.ball){fire();return;}
      const p=art.point(e);
      canvas.setPointerCapture(e.pointerId);
      drag={...p,pointer:e.pointerId,pull:p.x<235};
      aim(e);
    };
    canvas.onpointermove=aim;
    canvas.onpointerup=e=>{
      if(drag?.pointer!==e.pointerId)return;
      aim(e);if(v)fire(v);else cancel();
    };
    canvas.onpointercancel=canvas.onlostpointercapture=()=>{if(drag)cancel();};
    canvas.onkeydown=e=>{
      if(screen)return;
      const code=e.key;
      if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Enter'].includes(code))return;
      e.stopPropagation();e.preventDefault();
      if(e.repeat&&[' ','Enter'].includes(code))return;
      if(code===' '||code==='Enter')return fire(v||E.aim(stage.targets().find(b=>b.member===id)?.position||stage.targets()[0]?.position||E.start));
      if(stage.ball)return;
      const a=v||E.aim(stage.targets()[0].position);
      v=E.limit(Math.max(25,a.x+(code==='ArrowRight'?12:code==='ArrowLeft'?-12:0)),a.y+(code==='ArrowUp'?-12:code==='ArrowDown'?12:0));
      render();
    };
    root.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.level!==undefined){begin(+b.dataset.level);return;}
      switch(b.dataset.ab){
        case 'back':ABCHouse.back();break;
        case 'reset':begin(level);break;
        case 'next':if(level+1<E.levels.length)begin(level+1);else{hide();pickLevel();}break;
        case 'levels':pickLevel();break;
        case 'photos':show('photos','');break;
        case 'sound':sound=!sound;soundButton();tone(740);persist();break;
        case 'close':if(won)begin(level);else hide();break;
      }
    };
    function resize(){art.resize(level);cancel();render();}
    const observer=new ResizeObserver(resize);
    soundButton();begin(level);observer.observe(canvas);
    raf=requestAnimationFrame(frame);
    $('[data-ab=back]').focus({preventScroll:true});
    document.addEventListener('visibilitychange',cancel);
    return {
      back(){
        if(editor?.back())return true;
        if(screen==='levels'&&won){begin(level);return true;}
        if(screen&&screen!=='won'){hide();return true;}
        if(v||drag){cancel();return true;}
        return false;
      },
      destroy(){
        observer.disconnect();cancelAnimationFrame(raf);editor?.destroy();audio?.close().catch(()=>{});
        document.removeEventListener('visibilitychange',cancel);root.remove();
      }
    };
  }


  function targetArt(i){
    const ink='#302047',cream='#fff9e8';
    const p=(d,fill='none',width=3.8,stroke=ink)=>
      `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
    const dot=(x,y,r,fill=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
    const icons=[
      // Mint chip
      ()=>p('M14 26H50L35 59Q32 64 29 59Z','#e89a49')+
        p('M19 32L37 50M31 32L41 42M44 32L26 50M33 32L23 42','none',2.2,'#ffd681')+
        p('M11 23C10 -4 54 -4 53 23Q64 33 50 36Q44 37 41 34Q42 45 35 44Q29 44 29 34Q23 39 17 34Q2 37 7 26Z','#5de4b9')+
        p('M8 28Q21 33 29 27Q39 32 54 23Q58 25 56 31Q53 35 43 32L39 30Q40 43 35 42Q30 43 31 30Q23 37 17 32Q7 35 8 28','#2bb8a6',0)+
        p('M17 19Q21 10 30 10','none',4,cream)+
        p('M31 15L39 11L41 17L34 20ZM18 25L24 22L26 28L21 30ZM42 24L48 21L50 27L44 29Z','#563041',0),
      // Ghost
      ()=>p('M7 29C7 -5 57 -5 57 29Q56 46 61 51Q63 56 56 55L46 50L38 59Q35 62 32 59L23 51L12 58Q6 60 6 54Z','#dcd5ff')+
        p('M9 29C9 2 43 0 49 21Q53 39 42 45L33 52L24 45L9 52Z','#fffefa',0)+
        p('M20 25V30M42 25V30','none',7)+
        p('M26 41C26 32 36 32 36 41Q35 47 31 44Q26 47 26 41Z',ink,0)+
        p('M14 37H19M43 37H48','none',4,'#ff86ae'),
      // Horror film
      ()=>p('M6 20L58 5L61 17L9 32Z M6 21H59V55Q59 59 55 59H10Q6 59 6 55Z','#534378')+
        p('M7 21L59 21V31H7Z M6 20L57 5L60 15L9 30Z',ink)+
        p('M11 21L17 19L21 13L14 15ZM28 17L36 15L39 8L32 10ZM46 12L54 10L56 4L50 5ZM10 23H18L24 29H16ZM30 23H38L44 29H36ZM50 23H57V29H56Z',cream,0)+
        p('M22 50C12 43 21 32 32 32C43 32 52 43 42 50L41 56H23Z',cream,2.3)+
        dot(26,43,4)+dot(38,43,4)+p('M29 52V56M35 52V56','none',2.8),
      // Wind-up bug
      ()=>p('M24 44L13 48L8 56M21 34L9 36L4 42M20 25L11 23L6 18M40 44L51 48L56 56M43 34L55 36L60 42M44 25L53 23L58 18M26 16Q20 3 9 5M38 16Q44 3 55 5')+
        dot(9,5,3)+dot(55,5,3)+
        p('M32 15C5 15 10 61 32 61C54 61 59 15 32 15Z','#eb7534')+
        p('M29 30Q24 44 32 58Q47 54 47 34Z','#bf4734',0)+
        p('M32 30V60M16 36Q32 31 48 36M18 46Q32 41 46 46','none',2.8)+
        p('M16 24C17 4 47 4 48 24C48 38 16 38 16 24Z','#7a4048')+
        dot(25,22,6,cream)+dot(39,22,6,cream)+dot(26,23,3.5)+dot(38,23,3.5)+
        p('M20 37L22 47','none',3,'#ffd884'),
      // Roller coaster
      ()=>p('M36 50V59H57V22ZM8 60H61','none',3.2)+
        p('M4 50Q34 51 55 16L61 22Q40 58 5 58Z','#5ce2eb')+
        p('M8 32L5 23L16 16L25 25L30 21L25 11L36 4L45 16Z','#8d60e6')+
        p('M6 31L20 27L46 11Q51 9 52 14L52 21Q40 39 17 43Z','#ff526e')+
        p('M14 32L23 30L46 16','none',3,'#ffc4bc')+
        p('M27 28L30 31L35 29L34 34L37 36L32 37L29 41L27 37L23 35L27 33Z','#ffe258',0)+
        dot(18,44,6.5)+dot(18,44,2.5,cream)+dot(43,32,6.5)+dot(43,32,2.5,cream),
      // Coffee
      ()=>p('M19 17C24 12 14 10 19 6M31 16C37 11 25 9 31 3M43 17C48 12 38 10 43 6','none',4.6)+
        p('M47 28C66 20 65 48 45 44','none',8)+p('M47 28C66 20 65 48 45 44','none',3,cream)+
        p('M4 51H57Q57 60 30 60Q4 60 4 51Z','#a8e6f6')+
        p('M7 27C7 15 52 15 52 27Q52 55 30 55Q7 55 7 27Z',cream)+
        p('M13 42Q43 56 46 27H50Q49 53 30 53Q19 53 13 42Z','#f49ba4',0)+
        p('M8 27C8 17 51 17 51 27C51 37 8 37 8 27Z','#7b392c',3)+
        p('M17 27Q22 24 33 25','none',2.6,'#ffd58c'),
      // Microwave
      ()=>p('M12 48V55H20V48M45 48V55H53V48',ink)+
        p('M9 9H55Q61 9 61 15V46Q61 51 55 51H9Q3 51 3 46V15Q3 9 9 9Z','#fff5db')+
        p('M5 44H59V47Q59 49 54 49H10Q5 49 5 47Z','#b5afd2',0)+
        p('M44 10V50M10 17H38V42H10Z','#443969',3.4)+
        p('M12 19H26L12 33ZM36 26V32L28 40H22Z','#766a9a',0)+
        p('M15 31Q19 34 24 30T33 30','none',3.3,'#ffcc63')+
        p('M50 19H55','none',5)+p('M50 19H55','none',2.4,'#51f8be')+
        dot(52.5,30,3.6)+dot(52.5,41,4)+dot(52.5,41,2.3,'#ff7189')
    ];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[i]()}</svg>`;
  }

  // Painted once per stage. Keep the positions of the lights fixed across redraws.
  function drawSeoul(ctx,width,height,groundY,variant=0){
    ctx.save();
    ctx.scale(width/800,1);
    const g=groundY,k=Math.min(1.35,g/420),water=g-51,peak=g-160*k;
    const [sky,rose,peach,hill,city,glow]=[
      ['#8570d3','#f2a6d6','#ffdfaf','#ac84c8','#765ca9','#ff96d0'],
      ['#637acb','#b7bef9','#ffe0d1','#8789d5','#6059a0','#8cfff4'],
      ['#af6eb8','#ffaaa9','#ffedb5','#c77da7','#834e91','#ffba70']
    ][variant%3];
    let seed=62;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function shade(y,y2,...colors){
      const p=ctx.createLinearGradient(0,y,0,y2);
      colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c));
      return p;
    }
    function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
    function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
    function haze(x,y,r,c){
      const p=ctx.createRadialGradient(x,y,0,x,y,r);
      p.addColorStop(0,c);p.addColorStop(1,c.slice(0,7)+'00');box(x-r,y-r,2*r,2*r,p);
    }
    function paint(d,c){ctx.fillStyle=c;ctx.fill(new Path2D(d))}
    box(0,0,800,g,shade(0,g*.76,sky,rose,peach));
    haze(343,peak-20,284,'#ffefbe77');
    for(let i=0;i<64;i++){
      const x=rand()*800,y=rand()*g*.5,r=rand()*1.2+.5;
      dot(x,y,r,'#fffdeb9e');
      if(i%8===0){
        ctx.save();ctx.translate(x,y);
        paint('M0 -7 Q1 -1 5 0 Q1 1 0 7 Q-1 1 -5 0 Q-1 -1 0 -7','#ffffef');
        ctx.restore();
      }
    }
    ctx.save();ctx.translate(674,g*.16);ctx.rotate(-.34);
    haze(0,0,75,'#fff9c277');
    paint('M1 -24 A24 24 0 1 0 24 1 A22 22 0 0 1 1 -24','#fffad8');
    ctx.restore();
    for(const [x,f,w] of [[-54,.22,1.1],[549,.37,.77],[323,.18,.54],[72,.51,.6],[713,.29,.98],[401,.46,1.23]]){
      ctx.save();ctx.translate(x,g*f);ctx.scale(w,w);
      paint('M0 0 Q10 -4 51 -5 Q57 -14 75 -11 C92 -34 120 -29 134 -12 Q148 -18 164 -6 Q203 -6 246 0Z',shade(-28,0,'#fff5ec15','#fff0df82'));
      box(28,5,92,2,'#fff1d85e');box(148,4,40,1,'#fff1d885');
      ctx.restore();
    }
    // The ridgelines behind Namsan.
    ctx.save();ctx.translate(0,g);ctx.scale(1,k);
    paint('M0 -173 Q61 -195 120 -160 T240 -146 L355 -142 Q413 -164 448 -149 T582 -171 Q633 -199 711 -162 T800 -178 V0 H0Z',shade(-192,-94,hill+'73',peach));
    paint('M0 -98 Q41 -119 71 -117 C136 -118 137 -153 176 -135 Q205 -118 266 -111 T379 -115 Q428 -143 489 -117 T635 -133 T800 -122 V0 H0Z',hill+'88');
    paint('M114 -68 Q212 -92 267 -143 Q301 -174 344 -145 C374 -141 391 -102 490 -100 Q560 -86 614 -43 L0 0Z',shade(-160,-40,city+'ae',hill+'77'));
    ctx.restore();
    // N Seoul Tower's lattice, observation deck and illuminated antenna.
    ctx.save();ctx.translate(301,peak+4);ctx.scale(k,k);
    paint('M-7 1 L-4 -105 H4 L7 1Z',city);
    box(-3,-105,3,104,'#ffebe087');
    box(-1,-184,2,70,city);box(-2,-162,4,48,city);box(-4,-145,8,27,city);
    for(let i=0;i<6;i++)box(-3,-171+i*7,6,2,'#ffddd8');
    for(const [y,w] of [[-132,7],[-126,9],[-120,11],[-114,17],[-105,15],[-95,14],[-82,11]]){
      box(-w,y,2*w,4,city);box(-w,y,2*w,1,'#fff2cb');
    }
    paint('M-16 -111 H16 L12 -94 L5 -87 H-5 L-12 -94Z',city);
    box(-14,-109,28,4,'#ffe4b2');box(-12,-101,24,3,'#ffacce');
    for(let x=-10;x<=10;x+=5)box(x,-109,1,11,city);
    haze(0,-184,11,'#fff4bf');dot(0,-184,2.5,'#fffced');
    ctx.restore();
    // Window lights, Han River and bridge.
    for(let layer=0;layer<2;layer++){
      const color=layer?city:hill;
      for(let x=-8;x<800;){
        const w=9+rand()*25,y=water-(16+rand()*(layer?46:78))*k;
        box(x,y,w,water-y,color);
        if(rand()<.5)box(x+w*.25,y-4,w*.5,4,color);
        box(x,y,w*.21,water-y,'#fff2cd32');
        for(let j=y+4;j<water-3;j+=6)
          for(let i=x+3;i<x+w-3;i+=6)if(rand()<.31)box(i,j,3,2,'#ffedbda8');
        x+=w+rand()*4;
      }
    }
    box(0,water,800,51,shade(water,g,hill,city));
    for(let i=0;i<110;i++)box(rand()*800,water+rand()*51,rand()*25+3,1.5,'#fff1d053');
    box(0,water+9,800,5,city);
    for(let x=0;x<800;x+=80){
      ctx.save();ctx.translate(x,water+13);
      paint('M0 0 H80 V25 H75 Q69 4 40 4 Q11 4 5 25 H0Z',city);
      for(let i=0;i<80;i+=16)dot(i,-5,1.6,'#ffe4a6');
      ctx.restore();
    }
    box(0,water-140,800,191,shade(water-140,g,"#fff5ed00","#ffe2eb47"));
    for(const x of [25,775]){
      const dir=x<400?1:-1;
      for(const s of [55,208]){
        const y=g-314*k;
        paint(`M${x-7} ${g} L${x+s*dir-64} ${y} h128 L${x+7} ${g}Z`,shade(y,g,'#fffcec00','#fff9df66'));
      }
      haze(x,g,84,'#fff7d7bf');
    }
    // Lit stage lip, LED wall and audience light sticks.
    box(0,g,800,height-g,shade(g,height,'#704ca3','#311e5c','#21133e'));
    box(0,g,800,5,'#fffaeb');box(0,g+5,800,4,glow);box(0,g+9,800,5,'#41255d');
    for(let x=0;x<800;x+=40){
      box(x+2,g+15,36,8,'#392467');box(x+4,g+16,32,4,x%120?glow:'#b5fcff');
    }
    ctx.lineCap='round';
    for(let x=0;x<812;x+=6+rand()*10){
      const y=height+rand()*18,c=['#ffd7fb','#ff99ee','#bba5ff','#93f4ff'][Math.floor(rand()*4)];
      ctx.save();ctx.translate(x,y);ctx.rotate(rand()-.5);
      dot(0,-4,14,'#211337');
      haze(0,-26,14,c+'6a');ctx.lineWidth=5;ctx.strokeStyle=c;
      ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(0,-32);ctx.stroke();
      dot(0,-32,1.8,'#fff9f2');ctx.restore();
    }
    ctx.restore();
  }

  // World-space paint. The skyline is cached, so only the actors redraw in flight.
  function painter(canvas,images,targets){
    const c=canvas.getContext('2d'),bg=document.createElement('canvas');
    const ink='#302047',milk='#fff8ea';
    let scale,ground,offset;
    function resize(level){
      const {width:w,height:h}=canvas.getBoundingClientRect();
      if(!w||!h)return;
      const d=Math.min(devicePixelRatio||1,3,2400/Math.max(w,h));
      canvas.width=bg.width=Math.round(w*d);canvas.height=bg.height=Math.round(h*d);
      const unit=Math.min(canvas.width/800,canvas.height/(level===5||level===9?540:440));
      scale=unit/d;ground=h-68*scale;offset=(w-800*scale)/2;
      const g=bg.getContext('2d');
      g.scale(unit,unit);
      drawSeoul(g,bg.width/unit,bg.height/unit,bg.height/unit-68,level%3);
      c.setTransform(unit,0,0,unit,offset*d,ground*d);
    }
    function point(e){
      const r=canvas.getBoundingClientRect();
      return {x:(e.clientX-r.left-offset)/scale,y:(e.clientY-r.top-ground)/scale};
    }
    function finish(color,edge,width){
      if(color){c.fillStyle=color;c.fill();}
      if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
    }
    function rect(x,y,w,h,r,color,edge,width=3){
      c.beginPath();c.roundRect(x,y,w,h,r);finish(color,edge,width);
    }
    function dot(x,y,r,color,edge,width=3){
      c.beginPath();c.arc(x,y,r,0,2*Math.PI);finish(color,edge,width);
    }
    function line(coords,color,width){
      c.beginPath();
      for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
      finish(null,color,width);
    }
    function picture(img,side){
      if(img.complete&&img.naturalWidth)c.drawImage(img,-side/2,-side/2,side,side);
    }
    function block({position:p,w,h,angle,label,member:i},selected){
      c.save();c.translate(p.x,p.y);
      if(label==='target'){
        // Keep the pictogram upright even as the crate tumbles.
        if(i===selected)dot(0,0,37,'#ffeb7a66','#fffcde',4);
        c.rotate(angle);
        rect(-29,-29,58,58,14,colors[i],ink,4);
        rect(-24,-24,48,48,11,milk);
        c.rotate(-angle);picture(targets[i],46);
      }else if(label==='speaker'){
        c.rotate(angle);
        rect(-27,-31,54,62,7,'#674795',ink,4);
        dot(0,7,19,'#ca9bf7',ink,3);dot(0,7,9,ink);
        for(let j=-1;j<=1;j++)rect(10*j-3,-23,6,6,2,'#ffee94');
      }else{
        c.rotate(angle);
        if(h>w){c.rotate(Math.PI/2);[w,h]=[h,w];}
        c.translate(-w/2,-h/2);
        const glass=label==='glass';
        rect(0,0,w,h,5,glass?'#8ce4f1':'#ef994b',glass?'#265078':'#673047',3.8);
        line([5,4,w-5,4],glass?'#edffff':'#ffe494',3);
        line([4,h-4,w-4,h-4],glass?'#58bddd':'#c56842',3);
        if(glass){
          for(let x=12;x<w-10;x+=41){
            line([x,h-5,x+9,5],'#fff9',5);line([x+8,h-5,x+17,5],'#fff9',2);
          }
        }else{
          for(const x of [9,w-9])dot(x,h/2,2.7,'#8e4343');
          line([18,h-8,w*.5,h-11,w-19,h-9],'#bc5b38',2);
          dot(w*.57,9,3,'#e28240');
        }
      }
      c.restore();
    }
    function note(x,y,i,angle){
      c.save();c.translate(x,y);c.rotate(angle);
      dot(0,2,34,colors[i],ink,4);dot(0,-1,29,milk);
      c.beginPath();c.arc(0,-1,29,0,Math.PI*2);c.clip();
      picture(images[i],60);c.restore();
    }
    function draw(stage,id,v,particles,trail){
      c.save();c.resetTransform();c.drawImage(bg,0,0);c.restore();
      c.lineCap=c.lineJoin='round';
      for(const b of stage.items)block(b,id);
      const {x,y}=E.start;
      const px=x-(v?.x||0)/11,py=y-(v?.y||0)/11;
      // A concert microphone stand, with twin elastic leads.
      rect(x-46,-15,92,14,7,'#9a6ae5',ink,4);
      rect(x-11,y+50,22,-y-62,5,'#8460b6',ink,4);
      rect(x-5,y+53,6,-y-68,3,'#f5c5fd');
      for(const dir of [1,-1]){
        const tip=x+dir*35;
        const path=[x,y+61,tip,y+32,tip,y-4];
        line(path,ink,24);line(path,'#b585f5',15);line(path,'#efc4ff',5);
        dot(tip,y-5,13,'#ffcc55',ink,4);
        if(!stage.ball){line([tip,y-4,px,py],ink,10);line([tip,y-4,px,py],'#ff6697',5);}
      }
      if(!stage.ball)note(px,py,id,-.14);
      if(v){
        for(let t=.05;t<2;t+=.045){
          const p=E.at(v,t);
          if(p.y>=-5||p.x>800)break;
          dot(p.x,p.y,5,milk,'#5a348f',2.5);
        }
      }
      for(const [j,p] of trail.entries()){
        c.globalAlpha=(j+1)/trail.length*.65;dot(p.x,p.y,j*.85+2,colors[id],'#fff',2);
      }
      c.globalAlpha=1;
      if(stage.ball){
        const b=stage.ball;
        note(b.position.x,b.position.y,id,Math.sin(b.angle)*.38);
      }
      for(const p of particles){
        c.save();c.globalAlpha=Math.min(1,p.life*4);
        if(p.r)dot(p.x,p.y,p.r*(1-p.life/.45),null,p.color,7);
        else{
          c.translate(p.x,p.y);c.rotate(p.life*p.vx*.06);
          rect(-5,-8,10,16,3,p.color,'#fff7',1.5);
        }
        c.restore();
      }
    }
    return {resize,point,draw};
  }

  // Only the square thumbnail leaves the editor. The source photo stays in memory.
  function portraitEditor(panel,{names,faces,apply,close}){
    const card=document.createElement('section');
    card.className='ab-photos';
    panel.append(card);
    const find=s=>card.querySelector(s);
    let photo=null,member=-1;
    function release(){
      photo?.bitmap?.close();
      photo=null;
    }
    function gallery(message='Tap a member to pick a photo. Photos stay on this device.'){
      release();
      card.innerHTML=`<div class="ab-photo-title"><strong>Player photos</strong><button type="button">Done</button></div>
        <div role="status"></div><div class="ab-photo-grid"></div><input type="file" accept="image/*" hidden>`;
      find('[role=status]').textContent=message;
      find('button').onclick=close;
      const input=find('input');
      names.forEach((name,i)=>{
        const tile=document.createElement('div');
        tile.innerHTML='<button type="button"><img alt="" draggable="false"></button>';
        const pick=tile.firstChild;
        pick.firstChild.src=faces[i];
        pick.append(name);
        pick.setAttribute('aria-label','Choose photo for '+name);
        pick.onclick=()=>{member=i;input.click()};
        if(faces[i].startsWith('data:image/jpeg')){
          const reset=document.createElement('button');
          reset.type='button';
          reset.textContent='Reset';
          reset.setAttribute('aria-label','Restore mascot for '+name);
          reset.onclick=()=>{member=i;apply(i,null);gallery()};
          tile.append(reset);
        }
        find('.ab-photo-grid').append(tile);
        if(i===member)pick.focus();
      });
      input.onchange=async()=>{
        const file=input.files[0];
        if(!file||!card.contains(input)||!panel.contains(card))return;
        release();
        const pending=photo={};
        find('.ab-photo-grid').inert=true;
        find('[role=status]').textContent='Opening photo…';
        try{
          const image=await createImageBitmap(file);
          if(photo!==pending){image.close();return}
          pending.bitmap=image;
          crop(image);
        }catch{
          if(photo===pending)gallery('Couldn’t open this photo. Try a JPEG or PNG.');
        }
      };
      card.scrollTop=0;
    }
    function crop(image){
      card.innerHTML=`<div class="ab-crop">
        <canvas width="192" height="192" tabindex="0" aria-label="Move the photo by dragging or using arrow keys"></canvas>
        <div><strong></strong><div>Drag to center the face.</div>
        <label>Zoom<input type="range" min="1" max="10" step=".05" value="1"></label>
        <div class="ab-photo-actions"><button type="button">Cancel</button><button type="button">Use photo</button></div></div></div>`;
      find('strong').textContent=names[member];
      const canvas=find('canvas'),ctx=canvas.getContext('2d'),zoom=find('input');
      const {width:w,height:h}=image;
      let x=w/2,y=h/2,drag=null;
      const size=()=>Math.min(w,h)/Number(zoom.value);
      function draw(){
        const s=size();
        x=Math.max(s/2,Math.min(w-s/2,x));
        y=Math.max(s/2,Math.min(h-s/2,y));
        ctx.fillStyle='#fff4dc';
        ctx.fillRect(0,0,192,192);
        ctx.imageSmoothingQuality='high';
        ctx.drawImage(image,x-s/2,y-s/2,s,s,0,0,192,192);
      }
      zoom.oninput=draw;
      canvas.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0)return;
        canvas.setPointerCapture(e.pointerId);
        drag=e;
      };
      canvas.onpointermove=e=>{
        if(drag?.pointerId!==e.pointerId)return;
        const scale=size()/canvas.getBoundingClientRect().width;
        x-=(e.clientX-drag.clientX)*scale;y-=(e.clientY-drag.clientY)*scale;
        drag=e;draw();
      };
      canvas.onlostpointercapture=()=>{drag=null};
      canvas.onkeydown=e=>{
        if(!e.key.startsWith('Arrow'))return;
        e.preventDefault();e.stopPropagation();
        x+=((e.key==='ArrowLeft')-(e.key==='ArrowRight'))*size()/40;
        y+=((e.key==='ArrowUp')-(e.key==='ArrowDown'))*size()/40;
        draw();
      };
      find('button').onclick=()=>gallery();
      find('button:last-child').onclick=()=>{apply(member,canvas.toDataURL('image/jpeg',.88));gallery()};
      draw();card.scrollTop=0;
    }
    gallery();
    return {
      back(){if(!photo)return false;gallery();return true},
      destroy(){release();card.remove()}
    };
  }
  return {mount,tile};
})();
