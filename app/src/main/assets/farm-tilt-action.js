/* Original coin-op games at Tilt. One credit buys one run or one bout.
   Input and animation live only as long as this cabinet's dialog. */
'use strict';
window.FarmTiltAction=(()=>{
  const W=288,H=162,ground=130;
  const ink='#191632',dusk='#382751',violet='#71427c',red='#ee5263',peach='#ff9a64',
    yellow='#ffdf71',mint='#80ffdc',blue='#168aaa',navy='#214973',milk='#fff4cb';
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function play(key,again){
    const duel=key==='duel',title=duel?'Rooftop Rivals':'Breakwater Run';
    const tip=duel?'Move in. Guard when the red fist flashes.':'Jump the mines. Hold Fire to blast drones.';
    const pad=(k,label,hot)=>'<button type="button" data-control="'+k+'" aria-keyshortcuts="'+hot+'">'+label+'</button>';
    showModal(title,'tilt-action','<section class="ta-game" data-game="'+key+'">'+
      '<canvas tabindex="0" width="288" height="162" aria-label="'+title+'"></canvas>'+
      '<div class="ta-row ta-pad">'+pad('left','◀','ArrowLeft')+pad('right','▶','ArrowRight')+
      pad('aux',duel?'Guard':'Jump','Z')+pad('hit',duel?'Punch':'Fire','X')+'</div>'+
      '<div class="ta-row ta-result" hidden><button type="button" data-choice="again">Play again</button>'+
      '<button type="button" data-choice="exit">Leave</button></div>'+
      '<div class="ta-row ta-info"><span role="status">'+tip+'<br>← → Move · Z '+(duel?'Guard':'Jump')+' · X '+(duel?'Punch':'Fire')+
      '</span><button type="button" data-choice="pause">Start</button></div></section>',()=>{});
    const root=modal.querySelector('.ta-game'),q=s=>root.querySelector(s);
    const canvas=q('canvas'),{r,e,f,box,text,line}=FarmPlacesArt.kit(canvas);
    const pause=q('[data-choice=pause]'),abort=new AbortController(),{signal}=abort;
    const inputs=new Map(),particles=[];
    const bestKey='tilt-best-'+key;
    let best=FarmLife.get(bestKey,0),ready=true,paused=false,over='',time=0,score=0,frame,last,carry=0;
    let hitBuffer=0;
    const down=k=>[...inputs.values()].includes(k);
    const firing=()=>down('hit')||hitBuffer>0;
    const dir=()=>Number(down('right'))-Number(down('left'));
    const sound=notes=>FarmDevices.sound(notes);
    function sparks(x,y,color){
      for(let i=0;i<9;i++)particles.push({x,y,color,vx:Math.cos(i*2.4)*48,vy:Math.sin(i*2.4)*53-20,t:.32});
    }
    function finish(message,win){
      if(over)return;
      over=message;score=Math.floor(score);
      if(score>best){best=score;FarmLife.set(bestKey,best);}
      sound(win?[0,4,7,12]:[3,-2,-7]);
      q('.ta-pad').hidden=true;q('.ta-result').hidden=false;pause.hidden=true;
      q('[role=status]').textContent=message+' · '+score+' points · Best '+best;
      root.dataset.result=win?'win':'loss';
    }
    // The two games share a horizon and a pier. The cranes scroll at a
    // different rate from the lights on the far bank and the boards underfoot.
    function harbor(scroll){
      const sky=duel?[ink,'#2a2559','#423679','#694992','#a55791','#e57e98']:
        ['#704078','#ac526f','#db625f','#f8845a','#ffac65','#ffce7b'];
      for(let i=0;i<sky.length;i++)r(0,i*16,W,17,sky[i]);
      if(duel)for(let i=0;i<50;i++)r(FarmArt.noise(i,2)%W,17+FarmArt.noise(i,4)%52,1,1,milk);
      const sx=215-Math.floor(scroll/56);
      e(sx,56,20,20,duel?milk:yellow);
      if(duel)e(sx+8,51,17,17,'#423679');
      else for(let i=0;i<4;i++)r(sx-22,60+5*i,44,i+1,sky[3+Number(i>0)]);
      for(let i=0;i<22;i++){
        const x=i*15-Math.floor(scroll*.12)%15,y=95-(FarmArt.noise(i+Math.floor(scroll*.12/15),3)%28+7);
        r(x,y,16,96-y,duel?navy:violet);r(x+3,y-5,3,5,dusk);
        for(let k=0;k<4;k++)r(x+2+k%2*5,y+3+Math.floor(k/2)*5,3,2,k%3?peach:dusk);
      }
      for(let i=0;i<4;i++){
        const x=i*148-Math.floor(scroll*.27)%148;
        r(x,53,5,46,dusk);line(x-16,63,x+42,50,dusk,3);
        line(x-7,59,x+1,43,dusk);line(x+1,43,x+42,50,dusk);
        r(x+34,53,1,14,dusk);r(x+32,67,5,3,ink);r(x,42,3,2,red);
      }
      r(0,96,W,35,duel?'#2a2754':'#594077');
      for(let i=0;i<80;i++){
        const x=(FarmArt.noise(i,5)%300+300-Math.floor(scroll*.43)%300)%300;
        r(x,98+FarmArt.noise(i,7)%30,3+i%9,1,i%4?violet:peach);
      }
      r(0,109,W,3,ink);r(0,109,W,1,duel?mint:peach);
      for(let x=-Math.floor(scroll)%48;x<W;x+=48){
        r(x,104,5,27,ink);r(x-1,103,7,4,dusk);r(x,103,5,2,yellow);
      }
      r(0,ground,W,H-ground,ink);r(0,ground,W,4,duel?mint:yellow);
      for(let x=-Math.floor(scroll)%32;x<W;x+=32){
        box(x,134,32,9,dusk,ink,violet);r(x+5,137,2,2,peach);r(x+25,137,2,2,peach);
        f([[x,144],[x+6,144],[x+21,162],[x+15,162]],navy);
      }
    }
    // Breakwater Run. Shots can hit the propeller drones. Mines stay below
    // the blaster muzzle and require a jump. Gold cells restore one shield.
    const runner={x:43,y:ground,vy:0,hp:3,shield:0,cool:0};
    let distance=0,spawn=.9,next=0,jump=0;
    const foes=[],shots=[];
    function hurt(){
      if(runner.shield>0)return;
      runner.hp--;runner.shield=1.35;sparks(runner.x,runner.y-11,red);sound([-6]);
    }
    function run(dt){
      const a=runner,speed=50+time*.85;
      distance+=speed*dt;score+=dt*10;
      a.x=clamp(a.x+dir()*dt*94,13,250);
      if(jump>0&&a.y===ground){a.vy=-186;sound([6]);jump=0;}
      jump-=dt;a.vy+=435*dt;a.y=Math.min(ground,a.y+dt*a.vy);
      a.cool-=dt;a.shield-=dt;
      if(firing()&&a.cool<=0){
        shots.push({x:a.x+9,y:a.y-12,v:211});a.cool=.16;hitBuffer=0;
      }
      spawn-=dt;
      if(spawn<=0){
        const type=['drone','mine','drone','cell','mine','drone','high','mine'][next++%8];
        foes.push({type,x:302,y:type==='mine'?125:type==='cell'?94:type==='high'?87:117,shot:false});
        spawn=1.88-time*.016;
      }
      for(const b of shots){
        b.x+=dt*b.v;
        if(b.v<0&&Math.abs(b.x-a.x)<7&&b.y>a.y-22&&b.y<a.y){hurt();b.dead=true;}
      }
      for(const obj of foes){
        obj.x-=dt*speed;
        const {type,x,y}=obj;
        if(type==='drone'||type==='high'){
          if(!obj.shot&&x<179&&time>8){
            obj.shot=true;shots.push({x:x-9,y,v:-107});
          }
          const hit=shots.find(b=>b.v>0&&!b.dead&&Math.abs(x-b.x)<12&&Math.abs(y-b.y)<9);
          if(hit){hit.dead=obj.dead=true;sparks(x,y,yellow);score+=100;continue;}
        }
        if(Math.abs(x-a.x)<12&&y+6>a.y-22&&y-6<a.y){
          obj.dead=true;
          if(type==='cell'){a.hp=Math.min(3,a.hp+1);score+=150;sound([7,12]);sparks(x,y,mint);}
          else hurt();
        }
      }
      for(const group of [foes,shots])for(let i=group.length-1;i>=0;i--){
        const o=group[i];if(o.dead||o.x< -15||o.x>310)group.splice(i,1);
      }
      if(!a.hp)finish('OUT OF SHIELDS',false);
      else if(time>=45){score+=a.hp*200;finish('HARBOR CLEAR',true);}
    }
    function drawRun(){
      harbor(distance);
      for(const {x,y,type} of foes){
        if(type==='mine'){
          e(x,y,8,5,ink);box(x-6,y-6,13,9,red,ink,peach);
          for(let i=-4;i<=4;i+=4)f([[x+i-2,y-5],[x+i,y-10],[x+i+2,y-5]],milk);
          r(x-2,y-3,5,2,Math.floor(time*7)%2?yellow:ink);
        }else if(type==='cell'){
          e(x,y,9,9,ink);e(x,y,7,7,yellow);e(x,y,5,5,peach);
          r(x-1,y-4,3,9,milk);r(x-4,y-1,9,3,milk);
        }else{
          const wing=Math.floor(time*14)%2?7:3;
          for(const k of [-1,1]){
            r(x+7*k-1,y-7,3,8,ink);r(x+7*k-wing,y-8,wing*2,2,milk);
          }
          box(x-9,y-5,19,11,red,ink,peach);box(x-6,y-3,9,6,ink);
          r(x-5,y-2,3,3,yellow);r(x+1,y+5,5,3,ink);
        }
      }
      for(const b of shots){r(b.x-4,b.y-2,9,5,b.v<0?red:blue);r(b.x-2,b.y-1,5,2,milk);}
      const {x,y,shield,hp}=runner,leg=Math.round(Math.sin(distance*.25)*4);
      e(x,131,9,2,'#140f29a0');
      if(shield<=0||Math.floor(shield*10)%2){
        for(const k of [-1,1]){
          line(x+k*2,y-8,x+k*(2+leg),y-4,ink,3);
          r(x+k*(2+leg),y-3,6,3,blue);
        }
        box(x-6,y-16,13,11,blue,ink,mint);
        f([[x-4,y-17],[x-17,y-15+leg],[x-10,y-11],[x-5,y-13]],red);
        box(x-6,y-25,15,12,mint,ink,milk);box(x-1,y-22,10,6,navy,ink);
        r(x+2,y-21,5,2,milk);box(x+2,y-14,14,6,navy,ink,milk);r(x+12,y-13,3,3,mint);
      }
      r(0,0,W,18,ink);
      for(let i=0;i<3;i++)box(7+i*14,5,12,8,i<hp?mint:dusk);
      text(144,6,'SCORE '+Math.floor(score),milk);text(258,6,'TIME '+Math.ceil(45-time),yellow);
      r(0,159,Math.floor(W*time/45),3,mint);
    }

    // Rooftop Rivals. Both machines use the same reach, guard and recoil.
    const boxer=(x,facing)=>({x,facing,hp:100,cool:0,wind:0,extend:0,stun:0,guard:false});
    const me=boxer(72,1),cpu=boxer(216,-1);
    let think=.7,guardUntil=0;
    function punch(a,b,dt){
      a.cool=Math.max(0,a.cool-dt);a.stun=Math.max(0,a.stun-dt);a.extend=Math.max(0,a.extend-dt);
      if(a.wind<=0)return;
      a.wind=Math.max(0,a.wind-dt);
      if(a.wind>0)return;
      a.extend=.15;
      if(Math.abs(a.x-b.x)>51)return;
      if(b.guard){
        sparks(b.x+13*b.facing,99,mint);a.stun=.46;
        if(b===me)score+=30;
      }else{
        b.hp=Math.max(0,b.hp-14);b.stun=.24;b.wind=0;b.x=clamp(b.x+9*a.facing,23,265);
        sparks(b.x,98,yellow);sound([a===me?-3:-9]);if(a===me)score+=120;
      }
    }
    function fight(dt){
      const gap=cpu.x-me.x;
      me.guard=down('aux')&&me.wind<=0&&me.extend<=0&&!me.stun;
      if(!me.stun&&!me.wind){
        me.x=clamp(me.x+dir()*dt*(me.guard?34:80),23,cpu.x-31);
        if(!me.guard&&firing()&&!me.cool){me.wind=.115;me.cool=.51;hitBuffer=0;}
      }
      think-=dt;
      if(think<=0){
        think=.25+Math.random()*.23;
        if(gap<58&&!cpu.stun&&!cpu.wind&&!cpu.cool){
          if(Math.random()<.23)guardUntil=time+.48;
          else if(time>guardUntil){cpu.wind=.36;cpu.cool=.97;}
        }
      }
      cpu.guard=time<guardUntil&&!cpu.stun;
      if(!cpu.stun&&!cpu.wind&&!cpu.guard){
        const step=gap>40?-53:gap<37||cpu.cool>.5?30:0;
        cpu.x=clamp(cpu.x+step*dt,me.x+31,265);
      }
      punch(me,cpu,dt);punch(cpu,me,dt);
      if(!me.hp||!cpu.hp||time>=45){
        const win=me.hp>cpu.hp;
        if(win)score+=me.hp*5+Math.max(0,Math.ceil(45-time))*10;
        finish(me.hp===cpu.hp?'DRAW':win?'YOU WIN':'RIVAL WINS',win);
      }
    }
    function drawFight(){
      harbor(0);
      for(const b of [me,cpu]){
        const {x,facing:k,wind,stun,extend,guard}=b;
        const fill=b===me?blue:red,lit=b===me?mint:peach;
        const offset=stun?-4:extend?4:wind?-3:0,y=ground+Math.round(1.5*Math.sin(time*5+k));
        const u=x+offset*k;
        e(x,131,21,3,'#110f2da0');
        for(const j of [-1,1]){
          line(u+4*j-3,y-20,x+j*10-3,124,ink,6);
          line(u+4*j-2,y-19,x+j*10-2,123,fill,4);
          box(x+j*10-6,123,13,7,fill,ink,lit);
        }
        box(u-12,y-36,25,21,fill,ink,lit);box(u-8,y-23,17,8,navy,ink);
        r(u-3,y-31,7,5,yellow);
        box(u-11,y-51,23,18,lit,ink,milk);
        box(u+(k>0?-5:-12),y-46,18,9,ink,ink);
        r(u+k*5-3,y-44,7,3,stun?red:milk);
        const fist=u+k*(extend?33:guard?16:wind?7:13),fy=y-(guard?43:extend?38:wind?29:34);
        line(u-6*k-3,y-32,fist-3,fy-3,ink,7);line(u-6*k-2,y-31,fist-2,fy-2,lit,4);
        box(fist-7,fy-6,15,14,wind&&Math.floor(time*20)%2?milk:fill,ink,lit);
        box(u-6*k-5,y-31,11,11,fill,ink,lit);
        if(guard)r(u+k*25,y-51,3,29,mint);
        if(wind)text(u,y-61,'HIT',yellow);
        if(stun)for(let i=0;i<3;i++)e(u-7+i*7,y-56+Math.sin(i+time*10)*2,2,1,yellow);
      }
      r(0,0,W,25,ink);text(22,4,'YOU',mint);text(263,4,'RIVAL',peach);
      text(144,7,String(Math.max(0,Math.ceil(45-time))),yellow,2);
      for(const x of [7,181])r(x,12,100,7,dusk);
      r(7,12,me.hp,7,mint);r(281-cpu.hp,12,cpu.hp,7,red);
      text(144,144,'SCORE '+Math.floor(score),milk);
    }
    function draw(){
      if(duel)drawFight();else drawRun();
      for(const s of particles)r(s.x,s.y,2,2,s.color);
      if(ready||paused||over){
        const title=over||(paused?'PAUSED':'READY');
        box(47,36,194,36,ink,violet,peach);text(144,42,title,yellow,2);
        text(144,59,over?'SCORE '+score+'   BEST '+best:paused?'PRESS P TO RESUME':'PRESS ANY CONTROL',milk);
      }
    }
    function stop(){abort.abort();cancelAnimationFrame(frame);inputs.clear();}
    function loop(now){
      if(!root.isConnected||!modal.open){stop();return;}
      carry+=Math.min(.09,(now-last)/1000);last=now;
      while(carry>=1/60&&!ready&&!paused&&!over){
        const dt=1/60;carry-=dt;time+=dt;
        if(duel)fight(dt);else run(dt);
        hitBuffer-=dt;
        for(let i=particles.length-1;i>=0;i--){
          const s=particles[i];s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=150*dt;s.t-=dt;
          if(s.t<0)particles.splice(i,1);
        }
      }
      draw();
      if(!paused&&!ready&&!over)frame=requestAnimationFrame(loop);
    }
    function start(){
      ready=false;paused=false;pause.textContent='Pause';carry=0;last=performance.now();
      frame=requestAnimationFrame(loop);
    }
    function clear(){
      inputs.clear();jump=hitBuffer=0;root.querySelectorAll('[data-down]').forEach(b=>delete b.dataset.down);
    }
    function suspend(){
      if(over||paused||ready)return;
      clear();paused=true;pause.textContent='Resume';cancelAnimationFrame(frame);draw();
    }
    function toggle(){if(paused||ready)start();else suspend();}
    function input(id,key){
      if(paused||over)return;
      if(ready&&key)start();
      if(key){inputs.set(id,key);if(key==='aux')jump=.13;if(key==='hit')hitBuffer=.13;}
      else inputs.delete(id);
      for(const b of root.querySelectorAll('[data-control]'))b.toggleAttribute('data-down',down(b.dataset.control));
    }
    for(const b of root.querySelectorAll('[data-control]')){
      b.onpointerdown=ev=>{
        ev.preventDefault();b.setPointerCapture(ev.pointerId);input(ev.pointerId,b.dataset.control);
      };
      b.onlostpointercapture=b.onpointercancel=b.onpointerup=ev=>input(ev.pointerId);
    }
    const keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',
      ArrowUp:'aux',KeyW:'aux',KeyZ:'aux',KeyX:'hit',Space:'hit'};
    function keypress(ev){
      if(!root.isConnected||!modal.open){stop();return;}
      if(over||ev.ctrlKey||ev.altKey||ev.metaKey)return;
      const k=keys[ev.code];if(!k&&ev.code!=='KeyP')return;
      ev.preventDefault();ev.stopPropagation();
      if(ev.repeat)return;
      if(ev.code==='KeyP'){if(ev.type==='keydown')toggle();}
      else input(ev.code,ev.type==='keydown'?k:null);
    }
    pause.onclick=toggle;
    q('[data-choice=exit]').onclick=closeModal;
    q('[data-choice=again]').onclick=()=>{stop();again();};
    for(const type of ['keydown','keyup'])window.addEventListener(type,keypress,{capture:true,signal});
    window.addEventListener('blur',suspend,{signal});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();},{signal});
    modal.addEventListener('close',stop,{signal});
    const observer=new MutationObserver(()=>{if(!root.isConnected)stop();});
    observer.observe(modal,{childList:true,subtree:true});
    signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
    canvas.focus({preventScroll:true});draw();
  }
  return {play};
})();
