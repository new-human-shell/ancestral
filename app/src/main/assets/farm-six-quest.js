/* The cartridge never changes the host's clock or moves a real player.
   Save only story milestones. Closing a scene rolls back to its last safe beat. */
'use strict';
window.FarmSixQuest=(()=>{
  const saveKey='sixFeetApart',read=()=>FarmLife.get(saveKey,null);
  const reunited=()=>!!read()?.reunion;
  const season=t=>FarmLife.role==='jason'&&FarmJarrod.christmas2026(t||FarmDay.time());
  const canStart=t=>season(t)&&!read();
  const offer=()=>[read()?'Six Feet Apart · Continue':'Six Feet Apart · Call home',()=>open(),'cartridge'];
  const cast=['jason','ramya','mei','luna','jarrod','gpt'];
  const names={jason:'Jason',ramya:'Ramya',mei:'Mei',luna:'Luna',jarrod:'Jarrod',gpt:'GPT',
    clock:'Wilmington',distance:'Social Distance',youngjarrod:'Jarrod · then',youngjason:'Jason · then'};
  let active;
  function open(){
    active?.close();
    showModal('Six Feet Apart','six','<section class="six-game" data-score="mute">'+
      '<header class="six-head"><span>✦</span><div><strong>Six Feet Apart</strong><small>Jarrod’s room  ·  Dec 2026</small></div>'+
      '<button type="button" data-music aria-label="Music">♪</button><button type="button" data-exit aria-label="Save and leave">×</button></header>'+
      '<div class="six-display"><canvas width="352" height="216" aria-label="Six Feet Apart"></canvas></div>'+
      '<div class="six-controls"></div>'+FarmSixMusic.html+'</section>',()=>{});
    const root=modal.querySelector('.six-game'),canvas=root.querySelector('.six-display canvas'),d=canvas.getContext('2d'),
      controls=root.querySelector('.six-controls'),playlist=root.querySelector('.six-playlist'),
      score=FarmSixMusic.attach(root),fx=FarmSixMusic.effect,art=FarmSixArt,story=FarmSixStory.scenes;
    const saved=read(),s=saved?JSON.parse(JSON.stringify(saved)):
      {phase:'start',map:0,done:[],wins:[],items:[],wear:{},falls:0};
    const save=()=>FarmLife.set(saveKey,JSON.parse(JSON.stringify(s)));
    let frame=0,closed=false,scene='room',speaker='',lineAt=0,stageAt=0,now=0,last=0,next=null,
      call=false,family=false,costume=false,field=null,override='',caption='';
    const watcher=new MutationObserver(()=>{if(!modal.open||!root.isConnected)close();});
    watcher.observe(modal,{attributes:true,attributeFilter:['open'],childList:true,subtree:true});
    const connected=()=>!closed&&root.isConnected&&modal.open;
    function close(){
      if(closed)return;closed=true;active=null;watcher.disconnect();
      document.removeEventListener('keydown',key,true);
      document.removeEventListener('keyup',up,true);
      window.removeEventListener('blur',blur);
      window.removeEventListener('pagehide',close);
      cancelAnimationFrame(frame);field?.close();score.close();
    }
    function leave(){close();closeModal();}
    active={close};
    function key(e){
      const cmd=({ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',
        w:'up',s:'down',a:'left',d:'right',Enter:'ok',' ':'ok',Escape:'back'})[e.key];
      if(!cmd||!connected()||e.target.tagName==='SELECT'||e.ctrlKey||e.metaKey||e.altKey)return;
      e.stopPropagation();e.preventDefault();
      if(e.repeat)return;
      if(!playlist.hidden){if(cmd==='back')music();return;}
      score.unlock();
      if(next&&cmd==='ok')return next();
      if(field?.input(cmd))return;
      if(cmd==='back')return leave();
      const buttons=[...controls.querySelectorAll('button:not(:disabled)')];
      if(!buttons.length)return;
      const i=buttons.indexOf(document.activeElement);
      if(cmd==='ok')buttons[Math.max(i,0)].click();
      else buttons[(Math.max(0,i)+(cmd==='up'||cmd==='left'?-1:1)+buttons.length)%buttons.length].focus();
    }
    function up(e){field?.up(e.key);}
    function blur(){field?.halt();}
    function music(){blur();score.toggle();}
    function exit(){if(!playlist.hidden)music();else if(!field?.pause())leave();}
    root.querySelector('[data-music]').onclick=music;
    root.querySelector('[data-return]').onclick=music;
    root.querySelector('[data-exit]').onclick=exit;
    document.addEventListener('keydown',key,true);document.addEventListener('keyup',up,true);
    window.addEventListener('blur',blur);window.addEventListener('pagehide',close);
    root.addEventListener('pointerdown',()=>score.unlock(),true);
    canvas.onclick=e=>{if(!playlist.hidden)return;if(next)next();else field?.tap(e);};
    function heading(a,b){
      root.querySelector('.six-head strong').textContent=a;
      root.querySelector('.six-head small').textContent=b;
    }
    function button(host,label,fn,cls=''){
      const el=document.createElement('button');el.type='button';el.className=cls;
      el.textContent=label;el.onclick=()=>{if(el.isConnected&&connected()){score.unlock();fn();}};
      host.append(el);return el;
    }
    function blank(mode){
      speaker='';next=null;root.dataset.six=mode;
      controls.replaceChildren();controls.scrollTop=0;
    }
    function choose(title,text,choices){
      blank('choice');const h=document.createElement('h3'),p=document.createElement('p');
      h.textContent=title;p.textContent=text;controls.append(h,p);
      for(const [i,[v,f]] of choices.entries())button(controls,v,()=>{fx('click');f();},i===0?'six-primary':'');
    }
    function say(lines,end){
      let idx=0;
      function line(){
        blank('say');
        if(idx>=lines.length){end();return;}
        const entry=lines[idx++],cut=entry.indexOf(' ');speaker=entry.slice(0,cut);lineAt=now;
        const id=speaker.replace('young',''),isActor=cast.includes(id);
        if(id==='luna')score.cue('luna');
        else if(override)score.cue(override);
        else if(isActor||id==='distance')score.cue(id);
        const pane=document.createElement('div');pane.className='six-speech';
        if(isActor){
          const face=document.createElement('canvas');face.width=face.height=48;
          art.portrait(face.getContext('2d'),id,0,0,now,{look:id!==speaker?'teen':costume?'quest':'plain',pose:'talk'});
          pane.append(face);
        }
        const copy=document.createElement('div'),name=document.createElement('h3'),words=document.createElement('p');
        name.textContent=speaker==='clock'?(caption||'The clock'):names[speaker];words.textContent=entry.slice(cut+1);
        copy.append(name,words);pane.append(copy);controls.append(pane);
        next=()=>{fx('click');line();};
        button(controls,idx===lines.length?'Go on   ›':'Next   ›',next,'six-primary six-next');
      }
      line();
    }
    function pixel(x,y,w,h,c){d.fillStyle=c;d.fillRect(Math.round(x),Math.round(y),w,h);}
    function text(str,x,y,size,color='#fff3ce'){
      d.font=size+'px "Ancestral Pixel",monospace';d.textAlign='center';d.fillStyle='#11152c';d.fillText(str,x,y+1);
      d.fillStyle=color;d.fillText(str,x,y);
    }
    function opening(t){
      const {ellipse}=FarmArt.brush(d);
      d.save();d.translate(-32,-24);FarmSixPlaces.get(0).draw(d,t,0);d.restore();
      const r=t-stageAt;
      if(scene==='tear'){
        pixel(0,0,352,216,'#130f306b');
        for(let i=0;i<17;i++){
          const h=16+i*2+2*Math.sin(i+t*4);
          ellipse(296,80,Math.floor(h*.52),Math.round(h),i%3===0?'#87dce710':'#1d102d36');
        }
        ellipse(296,80,18,36,'#17142d');ellipse(296,80,8,19,'#6081a9');
        for(let i=0;i<28;i++)pixel(296+Math.sin(t*1.1+i)*29,80+Math.cos(i*2+t)*46,2,2,i%3?'#8beade':'#fff1ce');
      }
      function person(id,x,y,face,enter=0){
        const dy=enter&&scene==='room'?Math.max(0,1-(r-enter)*1.1)*95:0;
        const talk=speaker===id;
        art.draw(d,id,x,Math.round(y+dy),t,{face:talk?'down':face,
          pose:talk?'talk':dy>0?'walk':id==='jarrod'&&t%4<.65?'cough':'idle',look:costume?'quest':'plain'});
        if(talk){const u=y+dy-(id==='luna'?29:39)+Math.round(1.2*Math.sin(t*6));
          pixel(x-3,u,7,2,'#ffe9a1');pixel(x-2,u+2,5,2,'#ffe9a1');pixel(x-1,u+4,3,1,'#ffe9a1');}
      }
      person('jarrod',196,131,'left');
      person('jason',139,138,'right');
      if(family){person('ramya',114,161,'right',.05);person('mei',218,163,'left',.28);person('luna',167,174,'up',.43);}
      if(scene==='costume'&&r<1.2){
        for(let j=0;j<64;j++)pixel(90+j*37%148,180-((j*11+r*85)%96),2,3,j%2?'#ffca69':'#66dfda');
      }
      if(call){
        pixel(0,0,352,216,'#0f102590');pixel(102,10,148,196,'#0c0f1e');pixel(105,13,142,190,'#43647b');
        pixel(107,15,138,186,'#162139');pixel(159,18,34,3,'#0b1425');
        text('Family',176,47,21);text(call===3?'CALL ENDED':call===1?'GROUP CALL':'CONNECTED',176,63,11,call===3?'#f89573':'#82edcd');
        ['mei','ramya','luna'].forEach((id,i)=>{
          const x=135+41*i;ellipse(x,100,19,19,speaker===id?'#80e7d7':'#41647c');
          d.save();d.translate(x-16,84);d.scale(2/3,2/3);art.portrait(d,id,0,0,t,{look:'plain'});d.restore();
          text(names[id],x,135,11);
        });
        const color=call!==2?'#4bcea9':'#cf6256';
        ellipse(176,169,15,15,color);
        for(let i=-7;i<=7;i++)pixel(176+i,165+i*i/12,2,Math.abs(i)>4?5:3,'#fff9dd');
      }
    }
    function tick(ms){
      if(!connected())return close();
      const dt=Math.max(0,Math.min(.05,(ms-last)/1000));last=ms;now+=dt;
      d.imageSmoothingEnabled=false;
      if(field)field.draw(now,dt,playlist.hidden,speaker,now-lineAt);else opening(now);
      frame=requestAnimationFrame(tick);
    }
    function launch(){
      s.phase='adventure';if(!s.map)s.map=1;save();
      if(!window.FarmSixWorld){
        choose('Roland-Grise   ·   October 2000','The bell rings twenty-six years early. The cartridge saved your place.',[
          ['Replay the opening',intro],['Return to Jarrod’s room',leave]]);return;
      }
      call=false;costume=true;override='';caption='';
      field=FarmSixWorld.create({s,save,root,controls,canvas,d,button,blank,choose,say,score,fx,leave,heading,
        setTheme(key,title=''){override=key;caption=title;},opening:intro});
      field.enter();
    }
    function portal(){
      scene='tear';stageAt=now;fx('warp');
      say(story.gate,()=>choose('October 2000','Through the window, two kids are waiting for a bus.',[
        ['Step through together',launch],['Save and leave',leave]]));
    }
    function friday(fast){
      fx('warp');s.message=fast?'door':'pizza';
      const lines=story.early.slice();
      if(!fast)lines[0]='jason “I’ll be there at six. I’m bringing pizza.” Sent.';
      say(lines,portal);
    }
    function insert(){
      scene='costume';costume=true;stageAt=now;fx('find');
      say(story[1],()=>choose('Friday   ·   5:59 PM','One message can get there before the call from the promoter.',[
        ['Coming over at six. Leave the door open.',()=>friday(true)],['Six o’clock. I’m bringing pizza.',()=>friday(false)]]));
    }
    function arrive(){
      s.phase='team';save();family=true;call=false;stageAt=now;fx('warp');
      say(['mei I got Luna. Ramya brought a soldering iron. Should I be worried?',
        'luna I brought my frog.',
        'jarrod Is that Ramya? Man, I had a whole first impression planned.',
        'ramya Hi, Jarrod. I’m saving your first impression for Friday. Do you still have the cartridge he borrowed in eighth grade?',
        'jarrod In the machine on the left. You can tell because there’s a sock holding it in.'],
        ()=>choose('Super Nintendo','The red light is off. A familiar label peeks out from under the sock.',[
          ['Reseat Chrono Trigger and press Power',insert],['Save and leave',leave]]));
    }
    function dial(){
      call=2;fx('note',72);
      say(['mei Bunny, what’s wrong?',
        'ramya You would normally rather die than make a phone call.',
        'jason Not today, girls. This is important.',
        'jason It’s about time.',
        'mei ...Did you make your first outgoing call in eleven years just to say that?',
        'jason Almost. I want you to meet Jarrod. And I need you to have already met him last Friday.',
        'ramya Friday. Six o’clock. I can get us there.',
        'mei Okay. Luna’s nap doesn’t end for fifteen minutes.'],
        ()=>{
          call=3;score.cue('silence');fx('note',42);
          choose('Call ended','The fate of the universe will have to wait until 2:00.',[
            ['Call Mei back',callback],
            ['Wait fifteen minutes',()=>{fx('warp');say(['clock 1:46 PM.  1:47 PM.  1:48 PM.',
              'clock 2:00 PM.  Time travel complete.',
              'jarrod That’s how I usually do it.'],callback);}]
          ]);
        });
    }
    function callback(){
      call=2;fx('note',72);
      say(['mei Two calls? In one day?',
        'jason Can you come fifteen minutes early, just this once?',
        'mei You have a time machine. Can’t we leave after her nap and get there fifteen minutes ago?',
        'ramya ...I’m giving Mei the soldering iron.',
        'luna Daddy? Do I need shoes?',
        'jason Bring the red ones. Both.'],
        ()=>choose('Family   ·   Group call','Share Jarrod’s room as a destination in SpaceTime.',[
          ['Bring everyone here',arrive]]));
    }
    function phone(){
      s.phase='phone';save();call=1;fx('note',64);
      choose('Phone   /   Family','Mei, Ramya and Luna  ·  In-game call',[
        ['Call all three',dial],['Maybe just text them',()=>say(['jason “Hey, quick question about reversing the last twenty-six years.”',
          'jarrod You know what? I think this one’s a phone call.'],phone)]]);
    }
    function intro(){
      if(field){field.close();field=null;}
      scene='room';family=costume=call=false;caption=override='';
      heading('Six Feet Apart','Jarrod’s room  ·  Dec 2026');
      say([...story[0].slice(0,8),'jason Drobot. Hand me my phone.','jarrod ...You’re not going to use the PHONE part of it, are you?'],phone);
    }
    score.unlock();frame=requestAnimationFrame(tick);
    if(s.phase==='adventure')launch();
    else if(s.phase==='team')arrive();
    else if(s.phase==='phone')phone();
    else {save();intro();}
  }
  return {open,canStart,reunited,offer,season};
})();
