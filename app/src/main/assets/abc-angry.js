/* Shared stage for Angry BTS and Family Fling. Only scores and sound
   preferences travel with the save. Player thumbnails stay on this device. */
'use strict';
window.AngryBTS=(()=>{
  const E=AngryStage;
  const names=BTSHouse.names.slice(0,7);
  const props=['Mint chocolate','Ghost','Horror movie','Cockroach','Roller coaster','Bitter coffee','Microwave'];
  const colors=BTSHouse.colors;
  const guideEnabled=()=>window.FarmKit?.option('angryGuide')==='on';
  const symbols={
    back:'M20 12H4m7-7-7 7 7 7',reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
    music:'M9 17V5l11-2v12M9 8l11-2M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M20 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
    sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
    mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
    photos:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    levels:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
  };
  const icon=key=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[key]+'"/></svg>';
  function portrait(i,src,ready){
    if(src){
      const img=new Image();
      img.alt='';img.draggable=false;
      img.onload=ready;
      img.src=src;
      return img;
    }
    return BTSHouse.face(i,256,ready);
  }
  function tile(button,paged){
    const i=BTSHouse.index('jk');
    button.innerHTML=paged?'<span>'+targetArt(i)+'</span><b>Angry BTS</b>':
      '<span></span><b>Angry BTS</b><span>'+targetArt(i)+'</span>';
    button.firstChild.prepend(portrait(i));
  }
  const url=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  const stars=(n,i)=>!n?0:n<=E.levels[i][1]?3:n<=E.levels[i][1]+2?2:1;
  const concert={names,props,colors,ids:BTSHouse.ids,portrait,targetArt,
    key:'angry',photoKey:'angry-bts',house:'BTS House',title:'Angry <em>BTS</em>',scene:'Concert'};
  function mount(host,book,save,theme=concert){
    const {names,props,colors,ids,targetArt,key:saveKey,house}=theme;
    const portrait=(i,src,ready)=>src?concert.portrait(i,src,ready):theme.portrait(i,null,ready);
    const band=theme===concert;
    const levels=band?E.levels:E.levels.slice(0,theme.stages.length);
    const titleAt=i=>theme.stages?.[i]??levels[i][0];
    const root=document.createElement('div');root.id='abc-angry';root.dataset.game=saveKey;
    root.innerHTML=`<div class="ab-game"><div class="ab-top">
      <button data-ab="back" aria-label="Back to ${house}">${icon('back')}</button>
      <strong>${theme.title}</strong>
      <button data-ab="photos" aria-label="Player photos">${icon('photos')}<span>Photos</span></button>
      <button data-ab="music" aria-label="Soundtrack" aria-haspopup="dialog">${icon('music')}</button>
      <button data-ab="sound" aria-label="Sound"></button>
      <button data-ab="reset" aria-label="Restart stage">${icon('reset')}</button></div>
      <div class="ab-field"><canvas class="ab-canvas" tabindex="0" aria-label="${theme.scene} stage. Pull back on the launcher, or tap a target. Arrow keys aim, Space fires or sends a sound wave."></canvas>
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
    const photoKey=i=>theme.photoKey+'.photo.v1.'+owner+'.'+i;
    const faces=names.map((_,i)=>{
      try{
        const src=localStorage.getItem(photoKey(i));
        if(src?.startsWith('data:image/jpeg;base64,'))return src;
      }catch{}
      return null;
    });
    const old=book[saveKey];
    const best=levels.map((_,i)=>Number.isSafeInteger(old?.best?.[i])&&old.best[i]>0?old.best[i]:0);
    let level=Number.isInteger(old?.stage)&&levels[old.stage]?old.stage:0;
    let sound=old?.sound!==false,stage,id,drag,v,raf,last,debt=0,editor,screen,focus,won,wrong,combo;
    const persist=()=>{book[saveKey]={stage:level,best,sound};save();};
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const particles=[],trail=[];
    const foley=makeFoley();
    window.FarmScore?.refresh?.();
    // BTS House owns the player. A stage borrows its controls for this visit.
    const shared=band&&ABCHouse.music();
    const soundtrack=shared||makeSoundtrack(root,owner,sound);
    const view={zoom:0,x:0,kick:0,slow:0,previous:[]};
    const render=()=>film?drawFilm():art.draw(stage,id,v,particles,trail,view);
    // Keep poses only for shots that can win. Replaying never runs a
    // second simulation or awards more tickets.
    let film,poses=[],recording=false;
    function capture(){
      const {age,items,ball}=stage;
      const actors=items.map(({id,label,w,h,member,position,angle,wear,life,bounds})=>({
        id,label,w,h,member,angle,wear,life,position:{...position},
        bounds:{min:{x:bounds.min.x},max:{...bounds.max}}
      }));
      const {position,angle,pulling,retired}=ball;
      poses.push({
        age,items:actors,ball:{position:{...position},angle,pulling,retired},
        particles:particles.map(p=>({...p})),trail:trail.slice(),
        camera:{zoom:view.zoom*1.28,x:view.x,kick:0}
      });
    }
    function drawFilm(){
      const frame=poses[Math.round(film.time)];
      art.draw(frame,id,null,frame.particles,frame.trail,frame.camera);
      film.slider.value=Math.round(film.time);
    }
    function playFilm(running){
      film.running=running;
      if(running&&film.time>=poses.length-1)film.time=0;
      film.toggle.textContent=running?'Pause':'Play';
      if(!running||film.time===0)drawFilm();
    }
    function watch(){
      const slider=$('.ab-film input');
      film={time:0,slider,toggle:$('[data-ab=toggle]')};
      panel.classList.add('ab-watching');
      slider.max=poses.length-1;
      slider.oninput=()=>{film.time=+slider.value;playFilm(false);};
      playFilm(true);film.toggle.focus({preventScroll:true});
    }
    function endFilm(){
      film=null;panel.classList.remove('ab-watching');
      $('[data-ab=slow]').focus({preventScroll:true});render();
    }
    function redraw(){if(root.isConnected)render();}
    function image(src){
      const img=new Image();img.onload=redraw;img.src=src;return img;
    }
    // Use the same texture for the member button, launch and slow-motion replay.
    const images=faces.map((src,i)=>portrait(i,src,redraw));
    const targets=names.map((_,i)=>theme.texture?.(i,redraw)??image(url(targetArt(i))));
    const art=painter(canvas,images,targets,theme);
    function soundButton(){
      foley.mute(!sound);soundtrack.mute(!sound);
      const b=$('[data-ab=sound]');
      b.setAttribute('aria-pressed',String(sound));b.innerHTML=icon(sound?'sound':'mute');
    }
    function status(){
      const targets=stage.targets(),n=targets.length;
      game.classList.toggle('ab-flight',!!stage.ball);
      count.textContent=stage.shots+' shot'+(stage.shots===1?'':'s')+' · '+n+' left';
      team.querySelectorAll('button').forEach((b,i)=>{
        b.setAttribute('aria-pressed',String(i===id));
        const active=targets.some(t=>t.member===i);
        b.classList.toggle('ab-live',!band&&active);
        b.classList.toggle('ab-smash',band&&active);
        b.setAttribute('aria-disabled',String(!!stage.ball));
      });
    }
    function primary(i){
      const targets=stage.targets();
      // Keep keyboard aim and the mission card on the same live prop.
      return targets.find(t=>t.member===i)||targets[0];
    }
    function choose(i,feedback=''){
      if(stage.ball||won)return;
      id=i;v=drag=null;status();
      const mission=$('.ab-mission');
      const target=primary(i),prop=band?target.member:id;
      mission.firstChild.innerHTML='<span>→</span>'+targetArt(prop);
      mission.firstChild.prepend(portrait(id,faces[id]));
      mission.querySelector('b').textContent=names[id]+' vs. '+props[prop];
      const par=levels[level][1];
      mission.lastChild.textContent='★★★  in '+par+' shot'+(par===1?'':'s');
      let hint='Pull back and release, or tap the target.';
      if(band){
        if(E.hitsNeeded(target,id)===2)hint='Two hits. Pick '+names[prop]+' to smash it in one!';
        else if(target.wear)hint='Already cracked! One more hit with anyone.';
        else if(stage.targets().some(t=>t!==target&&t.member===id))hint='★ One hit blasts nearby copies too!';
        else hint='★ One hit for '+names[id]+'. Everyone else needs two.';
      }else if(target.member!==i){
        hint=names[id]+' clears '+props[id].toLowerCase()+'. Pick a lit portrait to score.';
      }
      tip.textContent=feedback||hint;
      render();
    }
    for(const [i,name] of names.entries()){
      const b=document.createElement('button');
      b.style.setProperty('--member',colors[i]);b.setAttribute('aria-label',name+(band?' · One-hit smash against ':' · ')+props[i]);
      b.dataset.member=ids[i];
      b.innerHTML='<span>'+targetArt(i)+'</span><b>'+name+'</b>';
      b.firstChild.prepend(images[i]);
      b.onclick=()=>{
        if(stage.ball)return;
        choose(i);foley.play('pick');
        if(sound&&!band&&i<6)ABCHouse.familyLine(ids[i],name);
      };
      team.append(b);
    }
    function photo(i,src){
      faces[i]=src;
      const next=portrait(i,src,redraw);
      images[i].replaceWith(next);images[i]=next;
      try{if(src)localStorage.setItem(photoKey(i),src);else localStorage.removeItem(photoKey(i));}catch{}
    }
    const debris={
      wood:['#ffcb75','#de823c','#ab5631'],stone:['#ded0bf','#a89bae','#746e85'],
      glass:['#caffff','#74e3ff','#ffffff'],speaker:['#262440','#71406c','#ffc750']
    };
    function effect(kind,{x,y},member,{strength=1,range,smash=false,vx=0,vy=0,fragment=false}={}){
      if(kind==='wrong'){wrong=member;return;}
      if(kind==='crack'){
        tip.textContent=props[member]+' cracked! One more hit.';
        return;
      }
      if(kind==='miss'||kind==='hit')return;
      const goal=kind==='target',contact=kind==='bounce'||kind==='thud';
      foley.play(kind,fragment ? .34 : strength);
      if(goal){
        combo++;status();
        tip.textContent=combo>1?combo+' in one shot!':
          smash?'★ '+names[id]+' smashed the '+props[member].toLowerCase()+'!':props[member]+' cleared!';
      }
      if(range)particles.push({x,y,r:range,life:range/990,max:range/990,
        smash:smash&&!reduced,color:smash?'#ffdc54':goal?colors[id]:'#fff2ad'});
      if(reduced)return;
      if(kind==='bounce'||kind==='speaker'||goal){
        view.kick=Math.max(view.kick,4*strength);
        if(strength>.6&&stage.age<1.55)view.slow=.056;
      }
      if(contact||kind==='pulse')return;
      const palette=smash?['#fff9d9','#ffc434','#ff9044',colors[id]]:debris[kind]||[colors[id],'#ffdb72','#ff7ea0','#fff'];
      for(let j=0;j<(smash?36:goal?24:fragment?4:13)&&particles.length<140;j++){
        const a=Math.random()*Math.PI*2,speed=70+Math.random()*(smash?515:330);
        const k=1.5+Math.random()*3;
        particles.push({x,y,vx:vx*.55+Math.cos(a)*speed,vy:vy*.55+Math.sin(a)*speed-135,
          life:.36+Math.random()*.42,w:k,h:k*(kind==='wood'?2.6:1.2),rotation:a,spin:Math.sin(a)*14,
          color:palette[j%palette.length],edge:kind==='glass'?'#b8ffff':'#58324677'});
      }
    }
    function show(key,html){
      drag=v=null;focus=document.activeElement;screen=key;
      game.inert=true;panel.hidden=false;panel.innerHTML=html;
      panel.setAttribute('aria-label',({music:'Soundtrack',photos:'Player photos',levels:'Choose stage',won:'Stage clear'})[key]);
      if(key==='music')soundtrack.open(panel,()=>{sound=true;soundButton();persist();});
      if(key==='photos')editor=portraitEditor(panel,{names,faces,portrait,apply:photo,close:hide});
      (panel.querySelector('[data-ab=next]')||panel.querySelector('button'))?.focus({preventScroll:true});
    }
    function hide(){
      editor?.destroy();editor=null;panel.replaceChildren();panel.hidden=true;game.inert=false;
      if(screen==='photos'&&!stage.ball)choose(id);
      screen='';focus?.focus?.({preventScroll:true});last=0;render();
    }
    function pickLevel(){
      show('levels','<section class="ab-card"><div class="ab-heading">Choose stage<button data-ab="close">Done</button></div>'+
        '<div class="ab-list">'+levels.map((_,i)=>'<button data-level="'+i+'" aria-label="'+(i+1)+' · '+titleAt(i)+
        '" aria-current="'+(i===level)+'">'+(i+1)+'<small>'+('★'.repeat(stars(best[i],i))||'·')+'</small></button>').join('')+
        '</div><div>Fewer shots earn more stars.</div></section>');
    }
    function victory(){
      won=true;
      const first=!best[level],score=stars(stage.shots,level);
      best[level]=first?stage.shots:Math.min(best[level],stage.shots);
      if(first)book.tickets+=3;
      const next=level+1;
      book[saveKey]={stage:next<levels.length?next:level,best,sound};save();
      foley.play('win');
      show('won',`<section class="ab-card ab-win">
        <div class="ab-stars">${'★'.repeat(score)}<span>${'★'.repeat(3-score)}</span></div>
        <strong>${titleAt(level)} cleared!</strong>
        <div>${stage.shots} shot${stage.shots===1?'':'s'} · Best ${best[level]}${first?' · +3 tickets':''}</div>
        <button data-ab="slow">▷ Watch in slow motion</button>
        <div><button data-ab="back">${house}</button><button data-ab="reset">Replay</button>
        <button data-ab="next">${next===levels.length?'Stages':'Next stage'}</button></div></section>
        <div class="ab-film"><button data-ab="toggle">Pause</button><b>½×</b>
        <input type="range" min="0" value="0" aria-label="Winning shot position">
        <button data-ab="done">Done</button></div>`);
    }
    function begin(i){
      if(screen)hide();
      poses=[];
      Object.assign(view,{zoom:0,x:0,kick:0,slow:0,previous:[]});
      won=false;stage=E.create(i,effect,theme.roster?.(i));level=i;particles.length=trail.length=0;
      $('[data-ab=levels] span').textContent=(level+1)+' · '+titleAt(level);
      art.resize(level);choose(stage.targets()[0].member);persist();
    }
    function fire(velocity){
      if(stage.ball){
        if(stage.amplify()&&!combo)tip.textContent='Sound wave!';
      }else if(velocity&&stage.launch(id,velocity)){
        status();wrong=null;combo=0;last=debt=0;tip.textContent='Tap midair for a sound wave!';
        view.x=E.start.x;view.previous=guideEnabled()?[]:null;view.zoom=view.slow=view.kick=0;
        poses=[];recording=band||stage.targets().every(b=>b.member===id);
        if(recording)capture();
        foley.play('fire',.25+.75*Math.hypot(velocity.x,velocity.y)/E.reach);
      }
      v=drag=null;render();
    }
    function advance(){
      const moving=!!stage.ball;
      if(moving){
        stage.tick();
        const b=stage.ball;
        if(b&&!b.pulling&&!b.retired){
          const p=b.position;
          if(view.previous&&!stage.contact&&!reduced){
            const q=view.previous.at(-1);
            if(!q||Math.hypot(q.x-p.x,q.y-p.y)>29)view.previous.push({...p});
          }
          if(!reduced&&(!trail.length||Math.hypot(p.x-trail.at(-1).x,p.y-trail.at(-1).y)>11)){
            trail.push({...p});if(trail.length>9)trail.shift();
          }
          if(stage.contact&&trail.length)trail.shift();
          view.x+=(p.x-view.x)*.084;
        }
      }
      // Smooth pursuit on narrow displays. Keep the camera stationary
      // while aiming so screen coordinates still map exactly to the guide.
      if(!reduced){
        view.kick*=.82;view.slow=Math.max(0,view.slow-E.dt);
        const flying=stage.ball&&!stage.ball.pulling&&!stage.ball.retired;
        view.zoom+=((flying?1:0)-view.zoom)*(flying ? .033 : .11);
        if(view.zoom<.002)view.zoom=0;
      }
      for(let j=particles.length-1;j>=0;j--){
        const p=particles[j];p.life-=E.dt;
        if(p.life<=0){particles.splice(j,1);continue;}
        if(!p.r){
          p.x+=p.vx*E.dt;p.vy+=1200*E.dt;p.y+=p.vy*E.dt;p.rotation+=p.spin*E.dt;
          if(p.y>-p.w&&p.vy>0){
            p.y=-p.w;p.vy*=-.28;p.vx*=.68;p.spin*=.6;
          }
        }
      }
      if(recording&&stage.ball&&Math.round(stage.age/E.dt)%2===0)capture();
      if(moving&&!stage.ball){
        trail.length=0;
        const remaining=stage.targets();
        if(!remaining.length)return victory();
        const next=combo&&!remaining.some(t=>t.member===id)?remaining[0].member:id;
        let hint='';
        if(!combo){
          const cracked=remaining.find(t=>t.lastHit===stage.shots);
          if(cracked)hint=props[cracked.member]+' cracked! One more hit with anyone.';
          else hint=wrong!=null?'Try '+names[wrong]+' for '+props[wrong].toLowerCase()+'.':'Aim again. Tap in flight to hit nearby props.';
        }
        choose(next,hint);
      }
    }
    function frame(t){
      if(film?.running&&!document.hidden){
        film.time=Math.min(poses.length-1,film.time+Math.max(0,Math.min(.08,(t-last)/1000))*30);
        if(film.time>=poses.length-1)playFilm(false);
        else drawFilm();
      }else if(!screen&&!document.hidden&&(stage.ball||particles.length||view.zoom)){
        const rate=view.slow>0 ? .52 : stage.ball&&stage.age>2.1 ? 1.65 : 1;
        debt+=Math.min(.08,last?(t-last)/1000:0)*rate;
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
      v=drag.pull?(dx>9?E.limit(dx*E.spring,dy*E.spring):null):E.aim(p);
      if(v&&drag.pull){
        const power=Math.hypot(v.x,v.y)/E.reach;
        if(power>drag.strain+.2){foley.play('pull',power);drag.strain=power;}
      }
      tip.textContent=v?'Release to launch · '+Math.round(Math.hypot(v.x,v.y)*100/E.reach)+'%':'Pull left to aim';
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
      view.zoom=0;drag={...p,pointer:e.pointerId,pull:p.x<235,strain:0};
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
      if(code===' '||code==='Enter')return fire(v||E.aim(primary(id)?.position||E.start));
      if(stage.ball)return;
      view.zoom=0;
      const a=v||E.aim(primary(id).position);
      v=E.limit(Math.max(25,a.x+(code==='ArrowRight'?12:code==='ArrowLeft'?-12:0)),a.y+(code==='ArrowUp'?-12:code==='ArrowDown'?12:0));
      render();
    };
    root.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.level!==undefined){begin(+b.dataset.level);return;}
      switch(b.dataset.ab){
        case 'slow':watch();break;
        case 'toggle':playFilm(!film.running);break;
        case 'done':endFilm();break;
        case 'back':ABCHouse.back();break;
        case 'reset':begin(level);break;
        case 'next':if(level+1<levels.length)begin(level+1);else{hide();pickLevel();}break;
        case 'levels':pickLevel();break;
        case 'music':show('music','');break;
        case 'photos':show('photos','');break;
        case 'sound':sound=!sound;if(!band&&!sound)ABCHouse.stop();soundButton();foley.play('pick');persist();break;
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
        if(film){endFilm();return true;}
        if(editor?.back())return true;
        if(screen==='levels'&&won){begin(level);return true;}
        if(screen&&screen!=='won'){hide();return true;}
        if(v||drag){cancel();return true;}
        return false;
      },
      destroy(){
        observer.disconnect();cancelAnimationFrame(raf);editor?.destroy();foley.destroy();
        if(shared)shared.mute(false);else soundtrack.destroy();
        document.removeEventListener('visibilitychange',cancel);root.remove();
        window.FarmScore?.refresh?.();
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

  // Scenic plate, repainted only on resize or a stage change.
  function drawSeoul(ctx,width,height,groundY,variant=0){
    const c=ctx,W=width,g=groundY,k=Math.min(1.62,g/450),night=variant===1;
    const water=g-100*k,tower=W/2-140,sun=W/2+17,light=g-(night?290:257)*k;
    const [sky,cloud,lit,ridge,haze,near,river,beam]=[
      [['#46418c','#ab77bc','#ff9d98','#ffe3ae','#ffbd89'],'#925092','#ffcc85','#8e5993','#ffb994','#483466','#c06182','#ffb248'],
      [['#10123d','#1c3285','#435bcb','#a976d3','#ff9984'],'#29217c','#c287ee','#453483','#bd7bc3','#19214c','#293e8c','#86cfff'],
      [['#4167b4','#8b9ce7','#c6bcf9','#ffe2ef','#fadbcf'],'#9f80c7','#fff4fc','#7762aa','#ffdeec','#4e477c','#9f91cf','#ffcce7']
    ][variant];
    let seed=281;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    function grad(y,end,...colors){
      const a=c.createLinearGradient(0,y,0,end);
      colors.forEach((p,i)=>a.addColorStop(i/(colors.length-1),p));return a;
    }
    function oval(x,y,r,h,color){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fill();
    }
    function glow(x,y,r,color){
      const a=c.createRadialGradient(x,y,0,x,y,r);
      a.addColorStop(0,color);a.addColorStop(1,color.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,a);
    }
    function line(x,y,u,v,color,w=1){
      c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
    }
    function path(d,color){c.fillStyle=color;c.fill(new Path2D(d))}
    c.save();
    rect(0,0,W,water,grad(0,water,...sky));
    if(night)for(let i=0;i<250;i++){
      const x=rand()*W,y=rand()*light,r=rand()**6*1.1+.22;
      if(r>1.16)glow(x,y,6,'#aacfff85');
      oval(x,y,r,r,'#f8fbffb0');
    }
    glow(sun,light,410*k,beam+'78');
    glow(sun,light,160*k,night?'#8fbfff94':'#ffe2a7');
    glow(sun,light,75*k,night?'#bddeff97':'#fff8a5');
    oval(sun,light,27*k,27*k,'#ffffee');
    // Soft-edged cloud banks. Sample a small noise field once and light their lower edges.
    const clouds=document.createElement('canvas'),cw=clouds.width=Math.ceil(W*.38),ch=clouds.height=Math.ceil(water*.38);
    const skyCtx=clouds.getContext('2d'),img=skyCtx.createImageData(cw,ch),pixels=img.data;
    const field=Float32Array.from({length:65536},rand);
    function noise(x,y){
      const u=x|0,v=y|0,n=(u+256*v)&65535;
      let a=x-u,b=y-v;a*=a*(3-2*a);b*=b*(3-2*b);
      return (1-b)*((1-a)*field[n]+a*field[(n+1)&65535])+b*((1-a)*field[(n+256)&65535]+a*field[(n+257)&65535]);
    }
    const rgb=color=>[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
    const shade=rgb(cloud),rim=rgb(lit),clamp=t=>Math.max(0,Math.min(1,t));
    for(let y=ch-1;y>=0;y--){
      const f=y/ch,p=.028+.045*f*f;
      for(let x=0;x<cw;x++){
        const u=x*.01,v=y*p*1.14+1.5*noise(x*.004,y*.007);
        const n=.54*noise(u,v)+.24*noise(2.2*u,2*v)+.13*noise(4*u,4*v)+.06*noise(10*u,8*v)+.03*noise(21*u,15*v);
        const a=clamp((n-.49)*4.8),i=4*(x+y*cw);
        const edge=clamp(.81-a*.56+(a-(pixels[i+4*cw+3]||0)/182)*1.3);
        for(let j=0;j<3;j++)pixels[i+j]=shade[j]+(rim[j]-shade[j])*edge;
        pixels[i+3]=a*178;
      }
    }
    skyCtx.putImageData(img,0,0);c.drawImage(clouds,0,0,W,water);
    if(!night){
      glow(sun,light,118*k,'#ffac427d');
      glow(sun,light,51*k,'#fff3adcc');
      oval(sun,light,26*k,26*k,'#fffbe3c4');
    }
    // Three layers of receding ridgelines and a tree-covered Namsan.
    const woods=[],forest=grad(g-248*k,water,near,ridge,haze);
    for(let j=0;j<3;j++){
      const y=water-(110-32*j)*k;
      c.beginPath();c.moveTo(0,water);
      for(let x=0;x<=W+2;x+=2){
        const relief=70*noise(x*.006,j*3)+19*noise(x*.026,41+j)+5*noise(x*.07,28+j);
        const crest=j===2?Math.exp(-(((x-tower)/118)**2)):0;
        const top=(1-crest)*(y+(44-relief)*k)+crest*(g-245*k)+(j===2?Math.min(1,Math.abs(x-tower)/55)*(noise(x*.03,21)-.45)*14:0)-rand()*2;
        c.lineTo(x,top);
        if(j===2&&Math.abs(x-tower)<180)woods.push([x,top]);
      }
      c.lineTo(W,water);c.fillStyle=j===2?forest:grad(y-96*k,water,ridge+'ad',haze+'ab');c.fill();
    }
    for(const [x,y] of woods){
      const h=rand()*4+2;
      oval(x,y+1,3,h,forest);
      if(x>tower&&h>3.1)oval(x+2,y-h+2,1.6,1,lit+'71');
      for(let j=0;j<4;j++){
        const dy=(noise(x*.06,j)+noise(x*1.2,j)*.5)*41*k;
        oval(x,y+dy,3,3,j%2?near+'12':haze+'10');
      }
    }
    c.save();c.translate(tower,g-248*k);c.scale(k,k);
    // N Seoul Tower. Painted steel, glazed observation decks and antenna.
    rect(-1,-148,2,77,near);rect(-2,-126,4,45,near);rect(-4,-109,8,31,near);
    for(let y=-144;y<-107;y+=8)rect(-1.5,y,3,3,'#ffd1ba');
    path('M-6 0 L-3 -83 H3 L6 0Z',near);
    path('M0 0 L0 -82 H3 L6 0Z',lit+'91');
    for(let y=-102;y<-87;y+=5)rect(-6,y,12,2,near);
    path('M-15 -86 H15 L12 -69 L4 -64 H-4 L-12 -69Z',near);
    for(const y of [-86,-78,-71,-60]){
      const w=y===-60?10:17+(y+86)*-.2;
      rect(-w,y,2*w,3,near);rect(-w,y,2*w,1,lit);
      if(y<-72)for(let x=-w+4;x<w-2;x+=3)rect(x,y+3,2.4,4,rand()>.3?'#ffe990':'#ff9f72');
    }
    glow(0,-148,9,'#ff775b');oval(0,-148,1.5,1.5,'#fffdd7');
    rect(-18,-4,36,9,near);rect(-12,-8,24,4,near);
    for(let i=-15;i<16;i+=4)rect(i,-3,2,2,lit);
    c.restore();
    glow(sun,light+25*k,160*k,beam+'57');
    rect(0,water-92*k,W,92*k,grad(water-91*k,water,haze+'00',haze+'91'));
    // The riverfront. Vary the spacing, floors and reflected light across districts.
    for(let layer=0;layer<3;layer++){
      for(let x=-10;x<W;){
        const w=(7+layer*4+rand()*15)*k;
        const h=(19+rand()**1.6*(78-layer*17))*(1-.45*Math.exp(-(((x-tower)/75)**2)))*k;
        const y=water-h,fill=rand()>.5?near:ridge;
        rect(x,y,w,h,grad(y,water,fill,near));
        rect(x+w*.67,y,w*.33,h,'#140f4142');
        rect(x+(x<sun?w-1:0),y,1,h,lit+'bf');
        if(rand()>.5)rect(x+w*.23,y-4,w*.6,4,fill);
        if(h>62)line(x+w*.5,y,x+w*.5,y-10,near);
        const color=rand()>.45?'#ffe6ad':'#b8e3ff';
        for(let yy=y+4;yy<water-2;yy+=4*k){
          if(rand()<.23)continue;
          for(let u=x+2;u<x+w-2;u+=4*k)if(rand()<.47)
            rect(u,yy,2.7*k,1.6*k,rand()<.6?color+'ba':'#ffb453ce');
        }
        x+=w+rand()*5;
      }
      rect(0,water-k*112,W,k*112,grad(water-k*112,water,haze+'00',haze+(layer===2?'45':'a0')));
    }
    // Steel arches, lit roadway and piers.
    const span=158*k,deck=water-14*k;
    rect(0,deck,W,6*k,near);
    rect(0,deck,W,1.3*k,'#ffdda8');
    for(let x=tower-Math.ceil(tower/span)*span;x<W;x+=span){
      c.save();c.translate(x,deck);c.scale(k,k);
      rect(-5,6,10,9,near);rect(-7,6,14,2,near);
      const arch='M0 0 Q79 -58 158 0';
      c.strokeStyle=near;c.lineWidth=4;c.stroke(new Path2D(arch));
      c.strokeStyle='#ffba82';c.lineWidth=1.6;c.stroke(new Path2D(arch));
      for(let j=1;j<16;j++){
        const u=j/16;
        rect(158*u,-116*u*(1-u),1.4,116*u*(1-u),near);
        if(j%2===1){
          rect(158*u,-6,1,6,near);glow(158*u,-6,6,'#ffc370');rect(158*u,-7,2,1.5,'#fffadc');
        }
      }
      c.restore();
    }
    // Reflect the actual shoreline in short, displaced bands.
    const reflection=document.createElement('canvas'),rh=Math.ceil(g-water);
    reflection.width=Math.ceil(W);reflection.height=rh;
    const mirror=reflection.getContext('2d'),d=c.canvas.width/W;
    mirror.translate(0,rh);mirror.scale(1,-1);
    mirror.drawImage(c.canvas,0,(water-rh)*d,W*d,rh*d,0,0,W,rh);
    rect(0,water,W,rh,grad(water,g,river,near));
    c.globalAlpha=.47;
    for(let i=0;i<rh;i++)c.drawImage(reflection,0,i,W,1,(rand()-.5)*(3+i*.25),water+i,W,1);
    c.globalAlpha=1;
    for(let i=0;i<rh*6;i++){
      const x=rand()*W,y=rand()*rh;
      rect(x,water+y,rand()*24,.5+rand(),rand()<.55?lit+'44':near+'45');
      if(i%4===0)rect(sun+(rand()-.6)*(32+y*.9),water+y,rand()*23,1.2,lit+'9f');
    }
    glow(sun,water,100,beam+'6b');
    // Along the bank, willow trees frame the plaza.
    for(const sign of [-1,1]){
      c.save();c.translate(sign<0?W:0,g);c.scale(sign*k,k);
      path('M0 0 V-48 Q24 -45 66 -15 L128 0Z','#242048');
      for(let i=0;i<320;i++){
        const x=rand()*110,y=(rand()+.28)*(x-108)*.45-23*Math.exp(-(((x-28)/24)**2));
        oval(x,y,rand()*8+3,rand()*7+4,night?'#14172eaf':'#392448af');
        if(i%4===0)oval(x+5,y-4,rand()*2,2,lit+'55');
      }
      for(const s of [45,144]){
        path(`M12 0 L${s-64} -280 h128 L30 0Z`,grad(-280,0,'#fffcec00','#fff9df50'));
      }
      glow(18,0,75,'#fff7d7b0');
      c.restore();
    }
    const vignette=c.createRadialGradient(W/2,g/2,W*.31,W/2,g/2,Math.hypot(W,g)*.52);
    vignette.addColorStop(0,'#180d4900');vignette.addColorStop(1,'#1906306e');rect(0,0,W,g,vignette);
    // Stage deck. Brushed planks, metal trim, recessed lamps and audience glow.
    rect(0,g,W,height-g,grad(g,height,'#72365d','#27203d','#0e0b22'));
    rect(0,g,W,17,grad(g,g+17,'#ffd4a5','#a2615c','#572e44'));
    for(let x=-50;x<W+60;x+=100){
      const shift=(x-W*.5)*.06;
      line(x,g,x+shift,g+17,'#462a40',2);line(x+2,g,x+shift+2,g+17,'#ffbf8580');
      for(let i=0;i<28;i++){
        const y=rand()*17;
        rect(x+shift*y/17+rand()*74,g+y,rand()*34,.7,rand()>.6?'#ffcc965d':'#3a152a59');
      }
    }
    rect(0,g,W,2,'#ffefcb');
    rect(0,g+17,W,7,grad(g+17,g+24,'#ffe5b9','#7e637e','#151430'));
    for(let x=3;x<W;x+=42){
      const color=rand()<.5?'#ff7ae4':'#8dccff';
      rect(x,g+24,39,11,'#120f28');
      for(let i=0;i<6;i++){
        rect(x+3+i*6,g+26,4,5,color);rect(x+4+i*6,g+27,2,2,'#fffadf');
      }
      glow(x+20,g+27,29,color+'8c');
    }
    for(let x=0;x<W+10;x+=5+rand()*10){
      const y=height+rand()*18,color=['#ff97f7','#aa7aff','#a8edff','#ffce89'][Math.floor(rand()*4)];
      c.save();c.translate(x,y);c.rotate(rand()-.5);
      oval(0,-4,14,14,'#110e24');
      glow(0,-26,14,color+'ba');
      line(0,-16,0,-31,color,5);line(0,-17,0,-30,'#fff4ff',1.7);
      oval(0,-31,2.5,2.5,'#fff9f2');c.restore();
    }
    c.restore();
  }

  // Bake the bevels and surface textures at 3x. Bodies only need a new sprite
  // for a change of material, size or damage. Icons always face the player.
  function paintProp(c,item,id,icon,theme,blocks){
    const {w,h,angle=0,label,member}=item,target=label==='target';
    const selected=member===id;
    const brick=blocks&&!target&&label!=='speaker';
    const damage=Math.ceil(Math.min(1,item.wear||0)*4);
    const variant=label==='wood'||label==='stone'?Math.abs(item.id|0)%3:0;
    const cache=paintProp.cache??=new Map(),key=[target?theme.key:brick?'brick':'',label,w,h,member,damage,variant].join('/');
    const pad=4,sw=w+2*pad,sh=h+2*pad;
    let canvas=cache.get(key);
    if(!canvas){
      canvas=document.createElement('canvas');
      canvas.width=Math.ceil(sw*3);canvas.height=Math.ceil(sh*3);
      const g=canvas.getContext('2d');
      g.scale(3,3);g.translate(pad,pad);g.lineJoin=g.lineCap='round';
      const ink='#281e38',white='#fffdf5',glass=label==='glass',wood=label==='wood';
      let seed=815+variant*341;
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      function shade(a,...stops){
        stops.forEach((color,i)=>a.addColorStop(i/(stops.length-1),color));
        return a;
      }
      const grad=(x,y,u,v,...s)=>shade(g.createLinearGradient(x,y,u,v),...s);
      function finish(fill,edge,t=1){
        if(fill){g.fillStyle=fill;g.fill();}
        if(edge){g.strokeStyle=edge;g.lineWidth=t;g.stroke();}
      }
      function box(x,y,a,b,r,...style){
        g.beginPath();g.roundRect(x,y,a,b,r);finish(...style);
      }
      function disk(x,y,r,...style){
        g.beginPath();g.arc(x,y,r,0,Math.PI*2);finish(...style);
      }
      function line(points,color,t=1){
        g.beginPath();
        for(let j=0;j<points.length;j+=2)g.lineTo(points[j],points[j+1]);
        finish(null,color,t);
      }
      function screw(x,y,r){
        disk(x,y+.6,r+.5,'#25112e88','#fff7',.6);
        disk(x,y,r,grad(x,y-r,x,y+r,'#fff8d9','#bcb5b4','#6a627a'),ink,.8);
        line([x-r*.5,y+r*.5,x+r*.5,y-r*.5],ink,.85);
      }
      // The face is inset on two edges to expose the return and bottom.
      function shell(r,edge,side,face){
        box(0,0,w,h,r,side,edge,2.3);
        box(.5,.5,w-3,h-3,r-.5,face,edge,1);
        box(1.3,1.3,w-4.8,h-4.8,r-1.2,null,grad(0,0,5,h,'#fffbd7e6','#fff7','#24123044'),1.5);
      }
      if(target){
        const tint=theme.colors[member],x=w/2,y=h/2;
        shell(11,ink,'#4d395b',tint);
        box(1,1,w-4,h-4,10,grad(0,0,w/2,h,'#fff9','#fff0','#fff0','#48104462'));
        box(2,2,w-6,h-6,9,null,grad(0,0,12,h,white,'#fff4','#59165444'),1.8);
        disk(x,y,24.6,'#34203999');
        disk(x,y,23.3,grad(0,6,0,h,'#c8b0bf','#fff9e7',white,'#fff3d3'),white,1.1);
        for(const u of [6,w-8])for(const v of [6,h-8])screw(u,v,1.65);
      }else if(label==='speaker'){
        const metal=grad(0,0,w,h,'#a994b8','#37304c','#140e26','#493859');
        shell(5,ink,'#151021',metal);
        box(4,4,w-10,h-10,3,'#211c30',ink);
        for(let y=6;y<h-7;y+=2)for(let x=6+y%4/2;x<w-7;x+=2)disk(x,y,.55,'#554866');
        box(11,7,30,6,2,'#100c1e','#86719c',.7);
        for(let i=0;i<5;i++)box(13+i*5.5,8.2,4,3,1,['#78f5ec','#8dfcb7','#ffd352','#ff9545','#f05b7f'][i]);
        const x=w/2-1,y=h/2+3;
        disk(x,y,20,metal,'#0f081d',1.7);
        disk(x,y,17.6,'#100c1e','#b089d2',1);
        disk(x,y,15,shade(g.createRadialGradient(x,y,2,x,y,16),'#100c1e','#493a6b','#8c6bac','#3a2850'),'#9560d4',2);
        disk(x,y,7.5,grad(x-4,y-7,x+4,y+7,'#c5a3ec','#514166','#1e1533'),ink,1.8);
        for(const u of [5,w-7])for(const v of [5,h-7])screw(u,v,1.7);
      }else if(brick){
        // Studs sit above each body. Fragments keep the same material color.
        const [light,mid,dark]=glass?['#7ff8ff','#13aae6','#10589e']:
          wood?['#ff9680','#ef3948','#9e1537']:['#fff393','#ffc22a','#ca6409'];
        const count=Math.max(1,Math.round(w/21)),pitch=w/count;
        for(let j=0;j<count;j++){
          const x=pitch*(j+.5);
          box(x-6,-3,12,6,1.8,grad(x-6,0,x+6,0,mid,light,mid,dark),ink,1.5);
          box(x-5,-2.5,10,1.5,.7,light);
        }
        shell(2.7,ink,dark,grad(0,0,0,h,light,mid,mid));
        line([3,3,w-5,3],white,1.2);
        line([w-4,4,w-4,h-5],dark,1.5);
        for(let y=24;y<h-8;y+=24){
          line([.5,y,w-1,y],dark,1.7);
          line([2,y+1.4,w-4,y+1.4],light,1);
        }
      }else{
        const tall=h>w,L=Math.max(w,h),H=Math.min(w,h);
        if(wood)shell(3,'#592836','#834124',grad(0,0,tall?w:0,tall?0:h,'#ffd991','#f4a44e','#bf5829'));
        else if(glass)shell(3,'#235470','#198fc954',grad(0,0,tall?w:0,tall?0:h,'#cfffffe3','#76edff96','#3fa3dedb'));
        else shell(3,'#312e46','#474255',grad(0,0,tall?w:0,tall?0:h,'#d6d0c4','#a4a0a4','#756d80'));
        g.save();
        box(1,1,w-4,h-4,2);g.clip();
        if(wood){
          if(tall)g.transform(0,1,1,0,0,0);
          const x=L*[.57,.35,.67][variant],y=H*(.44+variant*.04);
          for(let i=0;i<H*1.3;i++){
            const points=[],off=rand()*H,start=rand()*L*.32-12;
            for(let t=start;t<L;t+=3){
              const k=Math.exp(-((t-x)**2)/110);
              points.push(t,off+Math.sin(t*.14+i)*.6+Math.sign(off-y)*k*3.4);
            }
            line(points,i%3?'#812d204a':'#ffecb679',.35+rand()*.72);
          }
          for(let r=4;r>0;r--){
            g.beginPath();g.ellipse(x,y,r*2.4,r*.87,-.09,0,Math.PI*2);
            finish(r===1?'#80402b':null,r%2?'#923f23c9':'#ffc66c',.86);
          }
          for(const t of [8,L-10])screw(t,H/2-1,2.65);
        }else if(glass){
          box(3,3,w-8,h-8,1,null,'#207baa96',1.1);
          line([4,h-6,w-6,h-6,w-6,5],'#e0ffff',1.6);
          for(let i=-h+9;i<w;i+=39){
            line([i,h,i+h*.76,0],'#ffffff8f',7);
            line([i+9,h,i+h*.76+9,0],'#fffd',2);
          }
          line([2,h-7,2,3,w-6,3],'#fff',1.7);
          line([3,3,6,6],'#60b6d6');
          line([w-4,h-4,w-7,h-7],'#227398');
        }else{
          for(let i=0;i<w*h/6;i++){
            const x=rand()*w,y=rand()*h,r=.19+rand()**3*1.25;
            if(i%4===0)disk(x,y+.8,r,'#fff5');
            disk(x,y,r,i%3?'#4e475845':'#fff9d640');
          }
          for(let i=0;i<6;i++){
            const t=rand()*L;
            line(tall?[1,t,5,t+4,3,t+8]:[t,1,t+4,4,t+11,2],'#584d645c',2.4);
          }
          line([3,h-5,w-5,h-5,w-5,4],'#4538517d',2);
        }
        g.restore();
      }
      if(damage){
        g.save();box(0,0,w,h,3);g.clip();
        if(h>w)g.transform(0,1,1,0,0,0);
        const l=Math.max(w,h),d=Math.min(w,h);
        const cut=wood?'#562530':glass?'#175782':ink;
        // Extend a fixed fracture, then add smaller secondary cracks.
        for(let j=0;j<damage;j++){
          const x=l*[.39,.72,.15,.57][j],y=j%2?d:0;
          const k=(j%2?-1:1)*d*.14,t=j%3?-1:1,points=[x,y];
          for(let a=1;a<=2+damage-j;a++){
            points.push(x+t*((j*4+a*7+3)%9*.8+(a%2?4:-3)),y+a*k);
            if(a===2||a===4){
              const u=points.at(-2),v=points.at(-1),z=(a===2?t:-t)*(wood?21:11);
              line([u,v,u+z*.35,v+k*.9,u+z,v+k*(wood ? .5 : 2.7)],cut,1);
            }
          }
          g.translate(1,0);line(points,glass?'#fff':'#ffdda6',2.4);g.translate(-1,0);
          line(points,cut,1+damage*.27);
          line([x-2,y,points[2],points[3],x+3,y],cut,1.8);
        }
        g.restore();
      }
      if(cache.size>=96)cache.delete(cache.keys().next().value);
      cache.set(key,canvas);
    }
    const band=theme===concert;
    const smash=target&&band&&selected;
    if(target&&(band||selected)){
      c.beginPath();c.arc(0,0,37,0,Math.PI*2);
      c.fillStyle=smash?'#ffba24':'#ffde5fb0';c.fill();
      c.lineWidth=4;c.strokeStyle='#fffef1';c.stroke();
    }
    c.rotate(angle);
    c.drawImage(canvas,-sw/2,-sh/2,sw,sh);
    if(target&&(icon instanceof HTMLCanvasElement||icon?.complete&&icon.naturalWidth)){
      c.rotate(-angle);
      c.drawImage(icon,-23,-23,46,46);
      if(band){
        c.beginPath();c.arc(23,-23,16,0,Math.PI*2);
        c.fillStyle=smash?'#ffda55':'#38204f';c.fill();
        c.lineWidth=2.5;c.strokeStyle='#fff';c.stroke();
        c.fillStyle=smash?'#38204f':'#fff';c.textAlign='center';c.textBaseline='middle';
        c.font='bold 24px sans-serif';c.fillText(smash?'★':String(E.hitsNeeded(item,id)),23,-22);
      }
    }
  }

  // The two native shells each cache verified tracks through a local media
  // route. Web editions use the same-origin Cloudflare path and their worker.
  const webScore=['ld0.org','thedynamiclinker.com'].includes(location.hostname);
  const firstSong=2; // IDOL opens on the beat.
  function scoreURL(index){
    return (webScore?'/bts-house/score/v1/':'bts-score/')+index+'.mp3';
  }
  const preference=owner=>'bts-house.music.'+owner;
  function musicOn(owner){
    try{return localStorage.getItem(preference(owner))!=='off';}catch{return true;}
  }
  let warm,primed=false;
  function preload(i){
    if(document.hidden||navigator.connection?.saveData||warm?.getAttribute('src')===scoreURL(i))return;
    warm??=new Audio();
    warm.preload='auto';
    warm.src=scoreURL(i);
    warm.onerror=()=>{warm=null;};
  }
  function seoul(){
    if(primed||document.hidden||!musicOn(FarmLife.keyFor(FarmLife.profile,FarmLife.visiting)))return;
    primed=true;preload(firstSong);
  }
  const setList=['Butter','Dynamite','IDOL','Boy With Luv (feat. Halsey)','Blood Sweat & Tears','Permission to Dance'];
  const songKeys=['butter','dynamite','idol','boy-with-luv','blood-sweat-and-tears','permission-to-dance'];
  function localSongs(owner,tracks){
    return new Promise((resolve,reject)=>{
      const open=indexedDB.open('angry-bts.soundtrack',1);
      open.onupgradeneeded=()=>open.result.createObjectStore('songs');
      open.onerror=reject;
      open.onsuccess=()=>{
        const db=open.result;
        try{
          const tx=db.transaction('songs',tracks===undefined?'readonly':'readwrite');
          const songs=tx.objectStore('songs');
          const request=tracks===undefined?songs.get(owner):tracks.length?songs.put(tracks,owner):songs.delete(owner);
          tx.oncomplete=()=>resolve(request.result);
          tx.onabort=reject;
        }catch(err){reject(err);}
        finally{db.close();}
      };
    });
  }
  function makeSoundtrack(root,owner,enabled=true,concert=false){
    const audio=document.createElement('audio');
    audio.hidden=true;audio.volume=concert ? .24 : .32;
    audio.preload=concert&&musicOn(owner)?'auto':'none';
    root.append(audio);
    const native=window.AncestralNative;
    const controls=root.querySelector('#abc-bts-music');
    let duckTimer,quietUntil=0;
    function duck(ms){
      if(!concert||closed)return;
      quietUntil=Math.max(quietUntil,performance.now()+ms);
      audio.volume=.045;
      clearTimeout(duckTimer);
      duckTimer=setTimeout(()=>{audio.volume=.24;},quietUntil-performance.now());
    }
    function access(){
      if(concert)return null;
      try{
        if(native?.platform!=='ios'&&native?.appPermissions){
          const rows=JSON.parse(native.appPermissions());
          const key=rows.music?'music':rows.media?'media':null;
          if(key)return {key,allowed:rows[key]==='allowed'};
        }
      }catch{}
      return null;
    }
    const current=()=>root.isConnected&&owner===FarmLife.keyFor(FarmLife.profile,FarmLife.visiting);
    let grant=access(),tracks=[],index=0,selected=false,paused=concert&&!musicOn(owner),away=false,closed=false;
    let url='',retry=false,revision=0,note='',failed=new Set();
    function render(){
      const playing=!!url&&!audio.paused;
      if(concert){
        for(const b of root.querySelectorAll('[data-bts-music]')){
          b.setAttribute('aria-pressed',String(!paused&&!!url));
          b.setAttribute('aria-label',!url?'Retry BTS music':paused||retry?'Play BTS music':'Mute BTS music');
          b.title=b.getAttribute('aria-label')+(url?' · '+tracks[index].title:'');
        }
      }
      const button=root.querySelector('[data-ab=music]');
      if(button){
        button.classList.toggle('ab-playing',playing);
        button.title=playing?'Playing · '+tracks[index].title:concert?'Soundtrack':url?'Music':'Add music';
      }
      const card=root.querySelector('.ab-music');
      if(!card)return;
      const title=tracks[index]?.title;
      const state=!enabled?'Sound off':paused?'Paused':retry?'Tap to play':
        audio.readyState<2?'Loading':'♪';
      const count=concert?' · '+(index+1)+' / '+tracks.length:'';
      card.querySelector('[role=status]').textContent=note||(!url?
        (concert?'Connect to download the soundtrack.':'Choose up to six MP3s. They stay on this device.'):
        state+' · '+title+count);
      const toggle=card.querySelector('[data-play]');
      toggle.textContent=concert&&!url?'Try again':playing?'Pause music':'Play music';
      toggle.hidden=!concert&&!url;
      card.querySelector('[data-skip]').hidden=!url||tracks.length-failed.size<2;
      if(!concert){
        card.querySelector('[data-find]').hidden=!grant||selected||!!url;
        card.querySelector('[data-clear]').hidden=!selected;
        card.querySelector('[data-pick]').textContent=selected?'Add songs':'Choose files';
      }
      const list=card.querySelector('.ab-tracks');
      while(list.children.length>tracks.length)list.lastElementChild.remove();
      tracks.forEach((track,i)=>{
        let row=list.children[i];
        if(!row){
          row=document.createElement('button');
          row.type='button';row.dataset.track=i;
          list.append(row);
        }
        row.hidden=!concert&&failed.has(i);
        row.textContent=track.title;
        row.setAttribute('aria-current',String(!!url&&index===i));
      });
    }
    function unload(){
      revision++;
      audio.pause();
      if(url){
        audio.removeAttribute('src');audio.load();
        if(url.startsWith('blob:'))URL.revokeObjectURL(url);
      }
      url='';retry=false;
    }
    function sync(){
      if(closed||!current()||!enabled||paused||away||document.hidden||!url){
        audio.pause();render();return;
      }
      if(!audio.paused){render();return;}
      const attempt=++revision;
      retry=false;
      audio.play().catch(error=>{
        if(closed||attempt!==revision||error.name==='AbortError')return;
        // Media errors are handled once, by onerror. A WebView may need
        // the next direct gesture after an async storage read or resume.
        if(!audio.error){retry=true;render();}
      });
    }
    function play(i){
      unload();index=i;
      const track=tracks[i];
      if(track){
        url=concert?scoreURL(i):track.blob?URL.createObjectURL(track.blob):'angry-bts/'+i+'.mp3';
        audio.src=url;
      }
      sync();render();
    }
    function next(){
      if(!tracks.length||closed||!current()||!url)return;
      if(failed.size===tracks.length){
        unload();
        note=concert?'Connect to download music, then tap Try again.':
          selected?'Couldn’t play these files. Choose audio again.':'No matching downloads found. Tap Choose files and select the MP3s together.';
        render();return;
      }
      let i=index;
      do{i=(i+1)%tracks.length;}while(failed.has(i));
      play(i);
    }
    audio.onended=next;
    audio.onerror=()=>{
      if(!url||!audio.error)return;
      failed.add(index);next();
    };
    audio.onpause=render;
    audio.onplaying=()=>{
      retry=false;render();
      // Wait for playback before competing for bandwidth. Preload at most one
      // track ahead, and never start a background playlist while muted.
      if(concert&&!paused&&enabled&&current())preload((index+1)%tracks.length);
    };
    function use(files){
      if(closed||!current())return;
      selected=!!files?.length;
      tracks=selected?files:(concert||grant?.allowed)?setList.map(title=>({title})):[];
      failed.clear();note='';play(concert?firstSong:0);
    }
    let changed=false;
    // Start within the tap that opened the game. Never wait for storage or
    // let a previous manual selection take priority over this soundtrack.
    const playlist=concert?owner:'fling:'+owner;
    const savedKey='angry-bts.songs.'+playlist;
    if(concert)use(null);
    else{
      let saved=false;
      try{saved=localStorage.getItem(savedKey)==='1';}catch{}
      if(grant?.allowed&&!saved)use(null);
      else localSongs(playlist).catch(()=>null).then(files=>{if(!changed)use(files);});
    }
    async function replace(files){
      changed=true;paused=false;use(files);
      try{
        await localSongs(playlist,files);
        if(files.length)localStorage.setItem(savedKey,'1');
        else localStorage.removeItem(savedKey);
      }
      catch{
        if(closed)return;
        note=files.length?'Playing for this visit. Couldn’t save the playlist.':'Couldn’t remove the saved playlist.';
        render();
      }
    }
    function granted(){
      if(closed||selected||!current())return;
      const previous=grant;grant=access();
      if(grant?.allowed!==previous?.allowed){changed=true;use(null);}
      else render();
    }
    function pause(value){
      paused=value;
      if(concert)try{localStorage.setItem(preference(owner),paused?'off':'on');}catch{}
    }
    function toggle(){
      if(!url){pause(false);use(null);}
      else pause(!paused&&!retry);
      sync();render();
    }
    if(controls)controls.onclick=toggle;
    function open(panel,unmute){
      const picker=concert?'':'<button data-find>Find on phone</button><button data-pick>Choose files</button>'+
        '<button data-clear>Forget selection</button><input type="file" accept="audio/*" multiple hidden>';
      panel.innerHTML='<section class="ab-card ab-music"><div class="ab-heading">Soundtrack<button data-ab="close">Done</button></div>'+
        '<p role="status"></p><div class="ab-tracks"></div><button data-play></button><button data-skip>Next song</button>'+
        picker+'</section>';
      const find=s=>panel.querySelector(s);
      find('.ab-tracks').onclick=e=>{
        const row=e.target.closest('[data-track]');
        if(!row)return;
        const chosen=+row.dataset.track;
        if(concert){failed.delete(chosen);note='';}
        pause(false);play(chosen);
        if(!enabled)unmute();
      };
      find('[data-play]').onclick=()=>{
        if(concert){
          if(!enabled){pause(false);unmute();if(!url)use(null);}
          else toggle();
        }else{
          paused=!audio.paused;
          if(!paused&&!enabled)unmute();
          sync();render();
        }
      };
      find('[data-skip]').onclick=()=>{pause(false);next();if(!enabled)unmute();};
      if(concert){render();return;}
      find('[data-find]').onclick=()=>{
        grant=access();
        if(grant?.allowed){changed=true;use(null);}
        else if(grant)native.requestAppPermission(grant.key);
      };
      find('[data-clear]').onclick=()=>replace([]);
      const input=find('input');
      find('[data-pick]').onclick=()=>input.click();
      input.onchange=()=>{
        if(closed||!current()||!input.isConnected)return;
        const files=Array.from(input.files||[]).filter(f=>f.size&&(!f.type||f.type.startsWith('audio/')));
        if(!files.length)return;
        // An Android picker can return a single document even in multiple
        // mode. Add the new songs to this player's previous selection.
        const songs=new Map();
        for(const file of files){
          const stem=file.name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
          const id=songKeys.findIndex(key=>stem.includes(key));
          const title=setList[id]||file.name.replace(/\.[^.]+$/,'');
          if(!songs.has(title))songs.set(title,{order:id<0?setList.length:id,title,
            blob:file.slice(0,file.size,file.type)});
        }
        if(selected)for(const t of tracks)if(!songs.has(t.title))songs.set(t.title,t);
        const chosen=Array.from(songs.values()).sort((a,b)=>a.order-b.order).slice(0,setList.length);
        input.value='';
        if(!enabled)unmute();
        replace(chosen);
      };
      render();
    }
    function gesture(e){
      if((retry||audio.paused)&&!paused&&enabled&&!e.target.closest?.('[data-play],[data-ab=sound],[data-skip],[data-bts-music],[data-track]'))sync();
    }
    function visibility(event){
      if(event.type==='pagehide')away=true;
      if(event.type==='pageshow')away=false;
      sync();
    }
    root.addEventListener('pointerup',gesture,true);
    root.addEventListener('keydown',gesture,true);
    document.addEventListener('visibilitychange',visibility);
    window.addEventListener('pagehide',visibility);
    window.addEventListener('pageshow',visibility);
    if(!concert)window.addEventListener('ancestral-permissions',granted);
    function online(){
      if(!paused&&current()&&failed.size){failed.clear();if(!url)use(null);}
    }
    if(concert)window.addEventListener('online',online);
    return {open,duck,toggle,render,on:()=>!paused,resume:sync,mute(on){enabled=!on;sync();render();},destroy(){
      closed=true;clearTimeout(duckTimer);
      if(controls)controls.onclick=null;
      window.removeEventListener('online',online);
      root.removeEventListener('pointerup',gesture,true);
      root.removeEventListener('keydown',gesture,true);
      document.removeEventListener('visibilitychange',visibility);
      window.removeEventListener('pagehide',visibility);
      window.removeEventListener('pageshow',visibility);
      window.removeEventListener('ancestral-permissions',granted);
      audio.onended=audio.onerror=audio.onplaying=audio.onpause=null;
      unload();audio.remove();tracks=[];
    }};
  }

  // One short noise bed and a few resonances per hit. Allocate only on first use.
  function makeFoley(){
    let ctx,bus,noise,muted=false,closed=false;
    const last=new Map();
    let seed=1972;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function init(){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio){closed=true;return;}
      ctx=new Audio();
      bus=ctx.createGain();
      const limiter=ctx.createDynamicsCompressor();
      limiter.threshold.value=-18;limiter.ratio.value=5;
      limiter.attack.value=.002;limiter.release.value=.12;
      limiter.connect(bus);bus.connect(ctx.destination);
      noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=2*random()-1;
    }
    function play(kind,strength=1){
      if(closed||muted||!(strength>0))return;
      try{
        if(!ctx)init();
        if(!ctx)return;
        const now=ctx.currentTime,energy=Math.min(strength,1);
        // A cascade can produce dozens of contacts in one solver step.
        if(now-(last.get(kind)??-1)<(kind==='pull' ? .11 : .055))return;
        last.set(kind,now);
        if(ctx.state==='suspended')ctx.resume?.()?.catch(()=>{});
        function voice(from,to,len,level,delay=0,type='sine',attack=.004){
          const t=now+delay,amp=ctx.createGain(),grain=type==='bandpass'||type==='lowpass';
          const src=grain?ctx.createBufferSource():ctx.createOscillator();
          const filter=grain?ctx.createBiquadFilter():src;
          if(grain){
            src.buffer=noise;src.connect(filter);filter.Q.value=1.25;
          }
          filter.type=type;
          filter.frequency.setValueAtTime(from,t);
          filter.frequency.exponentialRampToValueAtTime(to,t+len);
          amp.gain.setValueAtTime(0,t);
          amp.gain.linearRampToValueAtTime(level*Math.sqrt(energy),t+attack);
          amp.gain.exponentialRampToValueAtTime(.0001,t+len);
          filter.connect(amp);amp.connect(bus);
          if(grain)src.start(t,random()*.45);else src.start(t);
          src.stop(t+len+.005);
        }
        const pitch=.93+random()*.14;
        switch(kind){
          case 'pull':{
            const f=210+260*energy;
            voice(f,1.5*f,.14,.16,0,'bandpass');
            for(let i=0;i<3;i++)voice(f+i*29,.83*f,.045,.03,i*.033,'triangle');
            break;
          }
          case 'fire':
            voice(280,65,.16,.17,0,'triangle');
            voice(450,2200,.29,.21,.012,'bandpass',.044);
            break;
          case 'wood':
            voice(310*pitch,135,.095,.14,0,'triangle');
            for(const d of [0,.025,.064])voice(1650*random()+670,430,.09,.28,d,'bandpass');
            break;
          case 'glass':
            voice(3600,1290,.18,.13,0,'bandpass');
            [1350,2130,1740,2800].forEach((f,i)=>voice(f*pitch,f*pitch*.97,.18,.034,i*.029));
            break;
          case 'stone':
            voice(160,52,.19,.16,0,'triangle');
            for(const d of [0,.04,.11])voice(960*pitch,190,.15,.42,d,'lowpass');
            break;
          case 'thud':voice(138,57,.13,.14);voice(860,210,.09,.28,0,'lowpass');break;
          case 'bounce':voice(195*pitch,330*pitch,.12,.095,0,'triangle');break;
          case 'speaker':voice(152,49,.37,.2);voice(530,85,.29,.43,0,'lowpass');break;
          case 'pulse':voice(220,880,.31,.11);voice(370,2800,.29,.18,0,'bandpass',.03);break;
          case 'target':voice(784,784,.23,.084);voice(1175,1175,.29,.065,.055);break;
          case 'win':
            [587,740,880,988,1175].forEach((f,i)=>voice(f,f,i===4 ? .54 : .25,.105,[0,.105,.18,.33,.43][i],'triangle',.012));
            voice(440,440,.48,.07,.43);
            break;
          case 'pick':voice(540,680,.085,.074);break;
        }
      }catch{destroy();}
    }
    function mute(on){
      muted=!!on;
      if(bus&&!closed)bus.gain.setTargetAtTime(muted?0:1,ctx.currentTime,.005);
    }
    function destroy(){
      if(closed)return;
      closed=true;
      bus?.disconnect();
      ctx?.close?.()?.catch(()=>{});
      noise=bus=ctx=null;
    }
    return {play,mute,destroy};
  }

  // Cache the skyline, the texture atlas and the parts of the launcher that
  // don't flex. Only changes of the camera or actors require a new frame.
  function painter(canvas,images,targets,theme){
    const {colors}=theme;
    let blocks=false;
    const c=canvas.getContext('2d'),bg=document.createElement('canvas');
    const ink='#22142b',milk='#fff8ea';
    let scale,ground,offset,unit,origin,base,height,plate,ceiling;
    function resize(level){
      const {width:w,height:h}=canvas.getBoundingClientRect();
      if(!w||!h)return;
      const d=Math.min(devicePixelRatio||1,3,2400/Math.max(w,h));
      const key=[w,h,d,level].join('/');
      if(plate===key)return;
      plate=key;
      blocks=!!theme.brickStages?.includes(level);
      canvas.width=bg.width=Math.round(w*d);canvas.height=bg.height=Math.round(h*d);
      unit=Math.min(canvas.width/800,canvas.height/(level===5||level===9?492:404));
      height=bg.height/unit;
      scale=unit/d;ground=h-70*scale;offset=(w-800*scale)/2;
      origin=offset*d;base=ground*d;
      ceiling=-base/unit;
      const g=bg.getContext('2d');
      g.scale(unit,unit);
      drawSeoul(g,bg.width/unit,height,height-70,level%3);
      c.setTransform(unit,0,0,unit,origin,base);
      c.lineCap=c.lineJoin='round';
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
    function gradient(x,y,u,v,...stops){
      const g=c.createLinearGradient(x,y,u,v);
      stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
      return g;
    }
    function shadow(x,w,h){
      const fade=Math.max(0,1-h/420);
      if(fade<=0)return;
      c.save();c.translate(x+h*.07,3);c.scale(w*.74+8+h*.04,5+h*.027);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'#170e2fe8');g.addColorStop(1,'#3d153100');
      c.globalAlpha=fade;dot(0,0,1,g);c.restore();
    }
    function note(x,y,i,angle,pose){
      c.save();c.translate(x,y);
      const r=E.radius,img=images[i][pose]||images[i];
      if(img instanceof HTMLCanvasElement){
        // Leave the cutout silhouette visible as the head spins.
        const half=r+5;
        c.rotate(angle);
        c.drawImage(img,-half,-half,2*half,2*half);
        c.restore();
        return;
      }
      dot(0,0,r+2,colors[i],ink,3);
      dot(0,0,r-2,milk);
      c.save();c.beginPath();c.arc(0,0,r-2,0,Math.PI*2);c.clip();
      c.rotate(angle);
      if(img.complete&&img.naturalWidth)c.drawImage(img,1-r,1-r,2*r-2,2*r-2);
      c.restore();
      // Light is fixed in the scene even while the enamel rotates.
      const glaze=c.createRadialGradient(-10,-11,4,-6,-5,34);
      glaze.addColorStop(0,'#fffee122');glaze.addColorStop(.52,'#ffd6c300');
      glaze.addColorStop(.9,'#220c3666');glaze.addColorStop(1,'#41115b9c');
      dot(0,0,r+1,glaze);
      c.beginPath();c.arc(0,0,24,3.55,4.52);finish(null,'#ffffffdc',3);
      dot(4,-24,1.7,'#fff');
      c.restore();
    }
    function launcher(id,v,stage){
      const {ball,age}=stage,{x,y}=E.start;
      const loaded=!ball||ball.pulling;
      const t=Math.max(0,age-Math.PI/(2*E.spring));
      const recoil=loaded?0:24*Math.exp(-12*t)*Math.sin(t*31);
      const socket=ball?ball.pulling?ball.position:{x:x+recoil,y:y+6}:E.pouch(v||{x:0,y:0});
      const gold=(l,r)=>gradient(l,0,r,0,'#995427','#ffcf68','#fffad2','#d59139','#753422');
      const brass=(x,y,w,h)=>rect(x,y,w,h,3,gold(x,x+w),ink,2);
      c.save();c.translate(x,0);
      shadow(0,100,0);
      rect(-49,-12,98,13,4,gradient(0,-12,0,1,'#ffc566','#75342d','#2c142c'),ink,3);
      for(const u of [-38,38])dot(u,-7,3,'#ffe7ad',ink,1);
      rect(-13,y+48,26,-y-60,5,gradient(-13,0,13,0,'#6c2e29','#fcc572','#924432','#622626'),ink);
      for(let j=0;j<6;j++){
        const h=-62+j*7;
        line([-12,h,12,h+5],ink,9);line([-12,h,12,h+5],j%2?'#664879':'#9263a4',6);
      }
      brass(-17,-22,34,11);
      function prong(dir){
        const u=dir*41;
        const path=[0,y+61,u*.79,y+34,u,y+17,u,y-10];
        for(const [color,width,dx] of [[ink,26,0],['#713026',20,0],['#bb6440',14,-2],['#f4af62',7,-5],['#ffe3a3',2,-6]]){
          c.save();c.translate(dx,0);line(path,color,width);c.restore();
        }
        brass(u-13,y-11,26,25);dot(u,y,7,'#522144',ink,2);
      }
      function elastic(dir){
        const from=dir*41,to=socket.x-x,drop=socket.y;
        const band=[from,y,to,drop],width=loaded?10-Math.min(4,Math.hypot(to,drop-y)*.043):10;
        line(band,ink,width+4);line(band,'#9c254e',width);
        line([from,y-1.4,to,drop-1.4],'#ff8595',width*.32);
      }
      prong(1);elastic(1);
      prong(-1);elastic(-1);
      if(loaded){
        note(socket.x-x,socket.y,id,0,ball||v?'aim':'rest');
        c.beginPath();c.arc(socket.x-x,socket.y,29,Math.PI*.78,Math.PI*1.22);
        finish(null,ink,10);finish(null,'#ad5440',5);
      }else rect(socket.x-x-11,socket.y-7,22,16,5,'#a4503d',ink,3);
      brass(-16,y+52,32,17);dot(0,y+60,7,'#804582',ink,2);dot(-2,y+58,2,milk);
      if(v){
        const k=Math.hypot(v.x,v.y)/E.reach;
        rect(-70,6,140,13,6,'#1e1235',milk,1.8);
        rect(-67,9,134*k,7,4,gradient(-67,0,67,0,'#65fce5','#fff195','#ff5368'));
      }
      c.restore();
    }
    function particle(p){
      c.save();c.globalAlpha=Math.min(1,p.life*5);
      if(p.r){
        const progress=Math.min(1,(p.max-p.life)*990/p.r);
        c.globalAlpha=1-progress*.92;
        dot(p.x,p.y,progress*p.r,null,p.color,6-4*progress);
        dot(p.x,p.y,progress*p.r*.87,null,'#fff9',2);
        if(p.smash){
          // The flash stays centered on the broken prop, including in replays.
          c.translate(p.x,p.y);
          c.globalAlpha=(1-progress)**2;
          c.beginPath();
          for(let i=0;i<24;i++){
            const a=i*Math.PI/12,r=(i%2?29:i%4?66:93)*(1+progress);
            c.lineTo(Math.cos(a)*r,Math.sin(a)*r);
          }
          c.closePath();finish('#fff2a7','#ffad22',5);
        }
      }else{
        c.translate(p.x,p.y);c.rotate(p.rotation);
        const {w,h}=p;
        c.beginPath();c.moveTo(-w,-h);c.lineTo(w,-h*.45);
        c.lineTo(w*.25,h);c.lineTo(-w*.8,h*.9);c.closePath();
        finish(p.color,p.edge,.9);line([-w,-h,w,-h*.45],'#fff9',1);
      }
      c.restore();
    }
    function draw(stage,id,v,particles,trail,view){
      if(!plate)return;
      c.save();
      const {ball}=stage;
      const z=1+view.zoom*(height>650 ? .34 : .18);
      const anchor=Math.min(750,Math.max(90,view.x));
      const cx=origin+unit*anchor,cy=base-unit*110;
      const kick=Math.sin(97*stage.age)*view.kick;
      c.resetTransform();c.translate(cx,cy);c.scale(z,z);c.translate(-cx,-cy);
      c.drawImage(bg,0,0);c.translate(origin,base);c.scale(unit,unit);
      c.translate(kick,kick*.55);
      for(const b of stage.items){
        const w=b.bounds.max.x-b.bounds.min.x;
        shadow(b.position.x,w,Math.max(0,-b.bounds.max.y));
      }
      for(const item of stage.items){
        c.save();c.translate(item.position.x,item.position.y);
        if(item.life)c.globalAlpha=Math.min(1,item.life*4);
        paintProp(c,item,id,targets[item.member],theme,blocks);c.restore();
      }
      if(v&&guideEnabled()){
        for(const p of view.previous||[])dot(p.x,p.y,3,'#fff8','#3a1b426b',1);
        for(const p of E.guide(v,stage.items)){
          if(p.end){
            dot(p.x,p.y,E.radius,'#fff2','#35204988',6);
            dot(p.x,p.y,E.radius,null,milk,3);
          }
          else dot(p.x,p.y,4.5,milk,'#4518399c',2.5);
        }
      }
      launcher(id,v,stage);
      if(ball&&!ball.pulling&&!ball.retired){
        const {x,y}=ball.position;
        shadow(x,E.radius*2,-y-E.radius);
        for(const [j,p] of trail.entries()){
          const k=(j+1)/trail.length;
          c.globalAlpha=.64*k;dot(p.x,p.y,2+10*k,colors[id],milk,1.5);
        }
        c.globalAlpha=1;
        note(x,y,id,ball.angle,'flight');
        // A shot above the visible field still has a readable horizontal position.
        const top=ceiling+(height-180)*(1-1/z)+36;
        if(y<top-E.radius){
          dot(x,top,16,colors[id],ink,3);
          line([x-7,top+3,x,top-5,x+7,top+3],ink,4);
        }
      }
      for(const p of particles)particle(p);
      c.restore();
    }
    return {resize,point,draw};
  }

  // Only the square thumbnail leaves the editor. The source photo stays in memory.
  function portraitEditor(panel,{names,faces,portrait,apply,close}){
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
        tile.innerHTML='<button type="button"></button>';
        const pick=tile.firstChild;
        pick.append(portrait(i,faces[i]),name);
        pick.setAttribute('aria-label','Choose photo for '+name);
        pick.onclick=()=>{member=i;input.click()};
        if(faces[i]){
          const reset=document.createElement('button');
          reset.type='button';
          reset.textContent='Reset';
          reset.setAttribute('aria-label','Restore original photo for '+name);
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
  return {mount,tile,scoreURL,seoul,titles:Object.freeze(setList),houseMusic:(root,owner)=>makeSoundtrack(root,owner,true,true)};
})();
