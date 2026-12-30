/* At the back of Roland Grise. Only a step, a strike or a deliberate
   wait advances Miss Trainer's turn. Looking at the board costs nothing. */
'use strict';
window.FarmSixTrailer=(()=>{
  const {floor,round,sin,max,min,sign}=Math;
  const ink='#17152c',navy='#283357',slate='#536187',silver='#96abd1',cream='#fff0c8',gold='#ffd371',
    amber='#e79543',pink='#f78977',red='#e04450',wine='#7c324a',wood='#754039',oak='#a25b39',
    mint='#81f5b7',pine='#163d42',teal='#28635f',sky='#88e6fa';
  const seals=new Map([[16,2],[11,4],[20,7]]);
  const tile=n=>[44+44*(n%7),104+44*floor(n/7)];
  const attacks=Array.from({length:6},(_,pattern)=>Array.from({length:21},(_,i)=>i).filter(i=>{
    const x=i%7,y=floor(i/7);
    return [x===1||x===5,x+y===3||x+y===6,x===3,y===2,x-y===2||x-y===4,y===0][pattern];
  }));
  const target=turn=>attacks[turn%attacks.length];
  const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  const clamp=(v,a,b)=>max(a,min(b,v));
  const classList=['ramya','mei','luna','jarrod','jason','trainer'];
  function flame(a,x,y,t,scale=1){
    const {f,e,r}=a,u=round(3*sin(t*9+x)),v=round(2*sin(t*15+x));
    e(x,y-6,17*scale,19*scale,'#ff932e20');e(x,y-5,11*scale,14*scale,'#ff94273d');
    for(const [k,c] of [[1,'#fa6231'],[.74,gold],[.44,'#fffbc8']]){
      const h=k*scale;
      f([[-5,-3],[-7,-12],[-3,-9],[u,-21-v],[4,-10+v],[6,-13],[6,-3],[2,0],[-3,0]]
        .map(([i,j])=>[x+round(i*h),y+round(j*h)]),c);
    }
    r(x+u*scale,y-23*scale+round(t*12+x)%5,2,2,gold);
  }
  function torch(a,x,y,t){
    const {box,r}=a;
    box(x-3,y,6,22,oak,ink,cream);r(x-2,y+10,1,10,amber);
    box(x-8,y,16,6,slate,ink,silver);box(x-5,y+6,10,4,navy,ink,amber);
    flame(a,x,y,t);
  }

  // A corrugated portable, cinder blocks, aluminum stairs and the rows
  // of dark school windows beyond it. The building has its own layer so
  // the entire class can stand in front of the spell as it disappears.
  function portable(a){
    const {r,e,line,box,text}=a;
    e(176,142,139,9,'#101a2e75');
    for(const x of [54,102,236,284]){
      box(x,123,14,18,slate,ink,silver);r(x+1,132,12,1,navy);
    }
    box(44,43,264,84,'#a19cb2',ink,silver);
    for(let x=46;x<306;x+=6){
      r(x,46,2,78,'#cebdba');r(x+2,46,1,78,'#8986a5');
    }
    box(42,115,268,13,navy,ink,silver);r(44,117,264,4,teal);r(44,123,264,2,amber);
    box(39,34,274,13,navy,ink,cream);r(41,38,270,4,slate);
    r(45,47,263,6,'#372b555d');
    for(const x of [57,104,216,263]){
      box(x,62,34,40,navy,ink,silver);
      for(const i of [x+3,x+18]){
        r(i,65,13,34,amber);r(i,70,13,24,gold);r(i,79,13,9,cream);
        r(i,82,13,2,navy);r(i,95,13,4,oak);
      }
      for(let y=66;y<76;y+=3)r(x+2,y,30,1,wood);
      r(x-2,102,38,2,slate);
    }
    box(153,59,46,68,navy,ink,silver);box(157,63,38,61,teal,ink,mint);
    box(164,68,24,27,gold,ink,cream);r(165,77,22,2,amber);r(187,101,4,4,gold);
    box(150,44,52,13,navy,ink,gold);text(176,48,'ALGEBRA',cream);
    for(let k=0;k<4;k++)box(148-k*2,124+k*6,56+k*4,7,slate,ink,silver);
    for(const u of [-1,1]){
      const x=176+u*29;
      for(let k=0;k<2;k++)line(x+u*k*8,107+18*k,x+u*k*8,125+19*k,navy,3);
      line(x,107,x+u*8,125,ink,4);line(x,107,x+u*8,125,silver,2);
    }
  }
  function yard(a,pad){
    const {r,e,f,box}=a;
    a.fade(-pad,88,['#172143','#263661','#414574','#71568a','#ce7780','#ffac76']);
    for(let i=0;i<55;i++)r(i*71%351,-pad+(i*41)%(pad+29),1,1,i%5?cream:'#fff');
    const y=19-floor(pad/2);
    e(274,y,13,13,cream);e(268,y-4,12,12,'#394774');
    for(let i=0;i<19;i++){
      const u=i*23-19,v=50+(i*43)%22;
      f([[u-37,119],[u,v],[u+37,119]],navy);e(u,v+18,12,13,'#293a5c');
    }
    r(0,101,352,pad+115,'#215259');
    for(let x=0;x<352;x+=13){
      box(x,84,13,32,'#475168',navy,slate);r(x+3,86,1,29,'#3b405a');
      if(x%2===0)e(x,114,13,9,'#25444c');
    }
    for(let i=0;i<235;i++){
      const x=i*47%351,v=116+(i*23)%(98+pad);
      r(x,v,3+i%4,2,i%3?'#2a615f':'#39716b');
    }
    for(let k=0;k<pad+84;k+=12){
      const h=round(66+k*.23);
      box(176-h/2,139+k,h,14,'#6d687e','#383f5d','#9e8d94');
    }
  }
  function classroom(a,pad){
    const {r,e,f,box,line}=a;
    r(0,-pad,352,295+2*pad,navy);
    for(let y=55;y>-pad-16;y-=12)for(let x=y%24-48;x<352;x+=33)
      box(x,y,34,13,(x+y)%3?'#414067':'#494672','#252743','#605478');
    for(let x=0;x<352;x+=22){
      box(x,64,22,14,wood,ink,oak);r(x+4,66,1,9,'#512f3c');
    }
    for(const u of [7,330]){
      box(u,-pad,14,81+pad,navy,ink,slate);
      for(let y=52;y>-pad;y-=28)box(u-3,y,20,7,slate,ink,silver);
    }
    for(const x of [66,289]){
      box(x-7,7,14,38,navy,ink,silver);
      r(x-4,11,8,30,'#fca568');r(x-3,13,6,27,gold);r(x-6,23,12,2,navy);r(x,10,1,32,navy);
    }
    box(83,-5,185,65,oak,ink,amber);box(87,-1,177,57,pine,wood,teal);
    for(let i=0;i<23;i++)r(89+i*13%139,3+i*7%51,9+i%21,2,'#a2edc40b');
    box(82,58,187,6,wood,ink,amber);r(208,55,9,3,cream);r(226,52,23,6,navy);
    box(37,33,15,31,navy,ink,silver);r(31,45,27,5,ink);r(31,45,27,1,silver);
    for(let j=0;j<3+Math.ceil(pad/44);j++)for(let i=-1;i<8;i++){
      const x=22+i*44,y=72+j*44;
      box(x,y,44,44,(i+j)%2?'#645779':'#716181',navy,'#9281a0');
      r(x+3,y+42,38,1,'#493954');r(x+1,y+3,1,35,'#8a7995');r(x+41,y+4,1,35,slate);
      for(let k=0;k<4;k++)r(x+6+k*9,y+4+((i+2)*j*9+k*11)%32,4,1,'#dbc1b825');
    }
    // Only the extra scenery changes with screen height. Signs, walking
    // distances, enemies and actor scale stay fixed on all controllers.
    if(pad>=54){
      for(const x of [40,260]){
        const b=-floor(pad/2)-16;
        box(x,b,53,34,navy,ink,slate);r(x+3,b+4,47,24,'#624675');
        r(x+3,b+16,47,12,'#ab6281');r(x+3,b+21,47,7,'#e88e7b');
        r(x+24,b+1,4,31,navy);r(x+2,b+12,50,2,navy);
        r(x-4,b+31,61,5,wood);r(x-4,b+31,61,1,amber);
      }
      const h=-floor(pad/2);
      e(176,h,17,17,ink);e(176,h,15,15,cream);
      for(let i=0;i<12;i++)r(175+12*sin(i*Math.PI/6),h-1+12*sin(i*Math.PI/6+Math.PI/2),2,2,navy);
      line(176,h,181,h-6,ink,2);line(176,h,186,h+6,wine,2);
    }
    for(const x of [113,223]){
      const y=-pad+4,k=min(58,pad-7);
      if(k<24)continue;
      f([[x,y],[x+19,y],[x+19,y+k],[x+9,y+k-8],[x,y+k]],wine);
      r(x+8,y+6,3,13,gold);r(x+4,y+9,11,3,gold);
    }
    for(let y=248;y<231+pad;y+=68)for(const x of [15,83,211,279]){
      box(x+3,y-16,43,25,wine,ink,pink);
      for(const i of [x+3,x+42])r(i,y+6,5,23,navy);
      box(x,y,49,20,oak,ink,amber);r(x+1,y+3,47,10,'#c38761');
      box(x+13,y-3,20,16,cream,wood);r(x+16,y,11,1,slate);r(x+16,y+4,13,1,slate);
      r(x+6,y,3,13,gold);
    }
  }

  function start({d,controls,button,fx,score,state:s,deck,heading,save,done,leave}){
    const a=FarmPlacesArt.kit(d.canvas),{r,e,box,line,f,text}=a;
    const sheet=FarmSprites.create({...AvatarMaker.preset(0,'Female'),visualAge:43,hair:10,hairColor:'#543639',
      shirt:1,shirtColor:'#963753',glasses:1,hat:0,pantsColor:'#243750'},0,43);
    const mobile=document.createElement('canvas');
    mobile.width=352;mobile.height=161;portable(FarmPlacesArt.kit(mobile));
    let mode='',t=0,last,started=0,held=null,again=0,face='up',route=null,pad,room,field,previous,
      message='',until=0,stepAt=-1,hurtAt=-1,missAt=-1,spent=[],closed=false,won=false;
    const keys=new Map();
    function actor(id,x,y,face,pose='idle'){
      d.save();d.translate(round(x),round(y));d.scale(FarmSixWalk.scale,FarmSixWalk.scale);
      if(id==='trainer'){
        e(0,0,7,2,'#1d15355a');
        d.drawImage(sheet.frame(face,pose==='walk'?1+floor(t*10)%4:0),-12,-31);
      }else FarmSixArt.draw(d,id,0,0,t,{face,pose,look:'plain'});
      d.restore();
    }
    function scene(){
      const h=(d.canvas.height-216)/2;
      if(h===pad)return;
      pad=h;
      function paint(draw){
        const canvas=document.createElement('canvas');canvas.width=352;canvas.height=216+2*h;
        const brush=FarmPlacesArt.kit(canvas);brush.d.translate(0,h);draw(brush,h);
        return canvas;
      }
      room=paint(classroom);field=paint(yard);
    }
    function label(str,x,y,c=cream,size=17,width=318){
      d.save();d.textAlign='center';d.font=size+'px "Ancestral Pixel",monospace';
      d.fillStyle=ink;d.fillText(str,x,y+1,width);d.fillStyle=c;d.fillText(str,x,y,width);d.restore();
    }
    function prompt(){
      if(!s.torch&&s.pos===0)return 'A  Take torch';
      if(s.torch&&seals.has(s.pos))return 'A  Light '+seals.get(s.pos);
      return s.torch?'B  Wait    Y  Hint':'A  Strike    B  Wait';
    }
    function modeTo(next){
      if(mode==='fight')deck.hide();
      mode=next;started=t;route=held=null;keys.clear();
      controls.replaceChildren();controls.dataset.trailerScene=mode;
    }
    function action(key,title,fn,primary=true){
      const b=button(controls,title,()=>{if(!closed)fn();},primary?'six-primary':'');
      b.dataset.trailer=key;
    }
    function speech(who,line){
      const h=document.createElement('h3'),p=document.createElement('p');
      h.textContent=who;p.textContent=line;controls.append(h,p);
    }
    function tell(str,seconds=2.1){
      message=str;until=t+seconds;deck.update();
    }
    function stop(){
      if(closed)return;
      closed=true;
      if(mode==='fight')deck.hide();
      delete controls.dataset.trailerScene;
    }
    function depart(){stop();save();leave();}
    function enter(){
      if(!s.hp){
        Object.assign(s,{pos:17,turn:0,hp:4,torch:false});
        stepAt=hurtAt=missAt=-1;
      }
      modeTo('fight');
      deck.show({dir,press,prompt});
      heading('Miss Trainer','Eighth grade algebra');
      score.cue('principal');
      if(!s.turn)tell('Miss Trainer   “Find x.”',2.8);
      else tell(s.torch?'Use the torch on the value of x.':'Look for a torch on the wall.');
      save();
    }
    function options(){
      modeTo('options');
      speech('Eighth grade algebra','Each step gives Miss Trainer a turn. Avoid the red squares. B waits one turn. Y gives a hint.');
      action('resume','Resume',enter);
      action('leave','Back to the concert hall',depart,false);
    }
    function finish(){
      if(mode==='clear')return;
      modeTo('clear');score.cue('victory',true);
      speech('Miss Trainer','Right answer. Where’s your work?');
      action('continue','Continue',()=>{stop();s.completed=true;done();});
    }
    function evacuate(){
      modeTo('out');score.cue('silence');fx('warp');
      speech('Miss Trainer','Everybody out. Leave your bags.');
      action('skip','Skip',finish,false);
    }
    // Telegraph the NEXT cast, then hit the announced tiles only. A tap
    // to walk several spaces stops at the first hit, never auto-attacks.
    function attack(error=false){
      spent=target(s.turn++);
      if(error||spent.includes(s.pos)){
        hurtAt=t;s.hp--;route=held=null;keys.clear();fx('hurt');
        if(!s.hp){
          modeTo('lost');score.cue('lost');
          speech('Miss Trainer','Try that one again.');
          action('retry','Try again',enter);
          action('leave','Back to the concert hall',depart,false);
        }
      }
      save();
      deck.update();
    }
    function use(){
      route=held=null;
      keys.clear();
      if(s.pos===0&&!s.torch){
        s.torch=true;fx('find');save();tell('Jarrod   “Which number?”');return;
      }
      if(!s.torch){
        missAt=t;fx('guard');attack();
        if(mode==='fight')tell('Jarrod   “Dude, try the torch.”');
        return;
      }
      const x=seals.get(s.pos);
      if(!x)return tell('Stand on the value of x.');
      if(2*x+3!==11){
        attack(true);
        if(mode==='fight')tell('Miss Trainer   “That gives you '+(2*x+3)+'. I need eleven.”');
        return;
      }
      s.solved=true;save();evacuate();
    }
    function move(dx,dy){
      if(mode!=='fight'||t-stepAt<.15)return;
      const x=clamp(s.pos%7+sign(dx),0,6),y=clamp(floor(s.pos/7)+sign(dy),0,2),next=x+y*7;
      if(s.pos===next)return;
      face=dx?dx>0?'right':'left':dy<0?'up':'down';
      until=0;previous=s.pos;s.pos=next;stepAt=t;fx('step');
      if(next===route)route=null;
      attack();
    }
    function dir(dx,dy){
      if(!dx&&!dy){held=null;return;}
      route=null;held=[dx,dy];again=t+.33;move(dx,dy);
    }
    function press(key){
      if(mode!=='fight'||closed)return;
      if(key==='action')return use();
      if(key==='telephone'||key==='zr'){
        route=held=null;keys.clear();
        return tell(!s.torch?'Take the torch from the left wall.':'11 − 3 = 8. Divide by 2. Light the 4.',4);
      }
      if(key==='cancel'){
        if(route!==null||held){route=held=null;return;}
        until=0;attack();return;
      }
      options();
    }
    // A landscape menu reserves the right edge. Walking instead uses the
    // middle of the glass between the two halves of the real controller.
    const offset=()=>mode==='fight'?(d.canvas.width-352)/2-(d.canvas.sixLeft||0):0;
    function tap(x,y){
      x-=offset();
      if(closed||mode!=='fight'||x<0||x>352)return;
      if(x<74&&y<72){
        if(!s.torch)return s.pos===0?use():route=0;
        return;
      }
      if(y<72){
        if(x>255)use();
        else press('telephone');
        return;
      }
      if(y>216)return;
      const n=clamp(round((x-44)/44),0,6)+7*clamp(round((y-98)/44),0,2);
      if(n===s.pos)return use();
      held=null;route=n;
    }
    function input(key,source=key){
      if(closed)return false;
      if(mode!=='fight'){
        if(key==='back'){
          if(mode==='options')enter();
          else if(mode==='out')finish();
          else depart();
          return true;
        }
        return false;
      }
      if(key==='ok')use();
      else if(key==='back')options();
      else if(directions[key]){
        keys.set(source,directions[key]);
        const v=[...keys.values()];
        dir(...[0,1].map(i=>sign(v.reduce((n,q)=>n+q[i],0))));
      }
      return true;
    }
    function up(source){
      if(!keys.delete(source))return;
      held=[...keys.values()].pop()||null;
    }
    function outside(age){
      d.drawImage(field,0,-pad);
      const live=mode!=='arrival',escape=live?age:-1;
      // Every actor has reached the lawn before the enchantment spreads.
      const burn=live?max(0,age-3.45):0;
      if(burn>0&&!won){won=true;fx('cast');}
      const drop=clamp((burn-1)/1.4,0,1);
      const roof=round(34+drop*drop*113);
      if(drop<1){
        d.save();d.beginPath();d.rect(0,roof,352,150-roof);d.clip();
        d.drawImage(mobile,0,roof-34);
        if(live&&age<3.45)box(157,61,38,62,ink,navy,gold);
        d.restore();
      }
      if(burn){
        for(let i=0;i<25;i++){
          const u=53+10*i,k=min(1,(burn-Math.abs(i-12)*.035)*3,3.45-burn);
          if(k>0){
            const v=round(139+sin(i*13)*6);
            flame(a,u,v,t+i,k*(1.52+.54*sin(i*43+t*5)));
            if(roof<126)flame(a,u,roof+11,t+i*.5,k*(1.1+.31*sin(t*4+i)));
          }
          if(drop>0)e(u,143+(i*133)%8,8,round(4*drop),i%2?'#4d3946':'#2b293d');
        }
        for(let i=0;i<52;i++){
          const age=(t+i*.11)%1.8;
          if(age>burn||burn-age>2.9)continue;
          const u=(i*37)%235+54+round(7*sin(t+i)),v=133-round((70+6*(i%4))*age);
          if(i%6)r(u,v,2,2,i%2?amber:cream);else text(u,v,'X',gold,2);
        }
      }
      for(const [i,id] of classList.entries()){
        if(!live&&id==='trainer')continue;
        const progress=live?clamp((escape-i*.38)/1.35,0,1):1;
        if(!progress)continue;
        const u=live?51+i*50:76+i*50,v=191+min(pad,33)+(i%2)*11;
        const lane=clamp((progress-.25)/.75,0,1);
        actor(id,176+(u-176)*lane,121+(v-121)*progress,progress<1?'down':'up',progress<1?'walk':'idle');
      }
      if(live&&age>3.4){
        box(104,1,144,21,ink,teal,mint);label('Everybody’s out.',176,16,mint);
      }
    }
    function inside(){
      const margin=(d.canvas.width-352)/2;
      if(margin&&mode==='fight'){
        r(-margin,-pad,d.canvas.width,d.canvas.height,navy);
        for(let y=-pad;y<216+pad;y+=14){
          const start=y%28?0:18;
          for(let i=0;i<margin+18;i+=36){
            for(const x of [-36-i+start,352+i-start])
              box(x,y,37,15,'#39395b',navy,'#494568');
          }
        }
      }
      d.drawImage(room,0,-pad);
      label('2x + 3 = 11',175,34,cream,30);
      if(!s.torch)torch(a,44,30,t);
      actor('trainer',291,67,'down',t-stepAt<.2?'talk':'idle');
      // Her chalk ward flashes at the point of contact.
      if(t-missAt<.27){
        const [x,y]=tile(s.pos);
        const q=(t-missAt)/.27;
        const u=round(x+(291-x)*q),v=round(y-29+(65-y)*q);
        line(u-8,v+2,u+8,v-5,sky,3);line(u-8,v+2,u+7,v-5,cream);
      }
      if(t-missAt<1.1){
        for(let j=0;j<8;j++)e(291+24*sin(j*Math.PI/4),38+27*sin((j+2)*Math.PI/4),2,2,sky);
        label('0',263,36-round((t-missAt)*18),gold,22);
      }
      if(pad>83)for(const [i,id] of ['ramya','mei','jarrod','luna'].entries())
        actor(id,[40,108,236,304][i],283,'up');
      const danger=target(s.turn);
      for(const n of danger){
        const [x,y]=tile(n);
        box(x-21,y-31,42,42,'#9224409a',red,pink);
        for(let i=0;i<4;i++)line(x-19,y-21+i*8,x-11+i*8,y-29,'#d4596d');
        r(x-18,y+6,36,2,pink);
      }
      const k=t-stepAt;
      if(k<.22)for(const n of spent){
        const [x,y]=tile(n);
        for(let i=0;i<5;i++){
          const u=x-16+8*i,v=y+3-round(k*37);
          f([[u-4,v],[u,v-16],[u+4,v]],pink);line(u,v-16,u-4,v,cream);
        }
      }
      if(route!==null){
        const [x,y]=tile(route);
        for(const u of [-20,20]){
          r(x+u,y-29,2,37,sky);r(x+u-(u>0?6:0),y-29,8,2,sky);
        }
      }
      const [x,y]=tile(s.pos),[px,py]=tile(previous??s.pos),ratio=clamp(k/.15,0,1);
      const u=round(px+(x-px)*ratio),v=round(py+(y-py)*ratio);
      e(u,v,20,6,ink);e(u,v-1,18,5,sky);e(u,v-2,16,4,teal);
      actor('jason',u,v,face,ratio<1?'walk':t-hurtAt<.6?'hit':t-missAt<.4?'attack':'idle');
      if(s.torch){
        const power=mode==='out'?clamp((t-started)*2.1,0,1):0;
        torch(a,round(u+(face==='left'?-19:19)*(1-power)),round(v-44+41*power),t);
        if(power>0)for(let i=0;i<17;i++){
          const arc=i*2*Math.PI/17;
          const x=round(u+power*46*sin(arc)),y=round(v+power*27*sin(arc+Math.PI/2));
          r(x-1,y-2,2,5,cream);r(x-2,y-1,5,2,gold);
        }
      }
      for(const [cell,n] of seals){
        const [x,y]=tile(cell),lit=s.torch&&cell===s.pos;
        box(x-15,y-8,30,18,lit?gold:ink,s.torch?gold:silver);
        text(x,y-4,String(n),lit?ink:cream,2);
      }
      // Reserve the status line for a short response. At rest, show the
      // command at the player's feet as well as above the handheld pad.
      const y0=pad>=35?-30:47;
      const info=mode==='out'?'2 × 4 + 3 = 11':t<until?message:t-hurtAt<.85?'−1    '+s.hp+' left':prompt();
      const width=min(pad<35?188:344,max(122,round(info.length*7.1)+8));
      box(176-width/2,y0,width,21,ink,t<until?gold:slate);
      label(info,176,y0+15,t<until?gold:cream,17,width-8);
      box(5,2,68,15,ink,slate);
      for(let i=0;i<4;i++){
        const x=11+i*16,y=6,c=i<s.hp?pink:'#594357';
        r(x+1,y,3,2,c);r(x+6,y,3,2,c);
        for(let j=0;j<5;j++)r(x+j,y+2+j,10-2*j,1,c);
      }
    }
    function draw(ctx,now,play=true){
      if(closed)return;
      const dt=last==null?0:clamp(now-last,0,.2);last=now;
      if(play&&!document.hidden){
        t+=dt;
        if(mode==='fight'&&t-stepAt>=.16){
          if(held&&t>=again){move(...held);again=t+.22;}
          else if(route!==null)move(route%7-s.pos%7,floor(route/7)-floor(s.pos/7));
        }
        if(mode==='out'&&t-started>7.1)finish();
      }
      scene();
      if(mode==='arrival'||mode==='out'&&t-started>=.6||mode==='clear')
        outside(mode==='clear'?7:t-started-.6);
      else{
        d.save();d.translate(offset(),0);inside();d.restore();
      }
    }
    if(s.solved)finish();
    else if(s.hp)enter();
    else{
      modeTo('arrival');heading('Trailer 8','Roland Grise');score.cue('steps');
      speech('Miss Trainer','There you are. Get in here.');
      action('enter','Go in',enter);
      action('leave','Back to the concert hall',depart,false);
    }
    return {draw,tap,input,up,stop,idle(){held=route=null;keys.clear();}};
  }
  return {start};
})();
