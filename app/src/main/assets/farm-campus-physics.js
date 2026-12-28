/* Three things you can leave for your younger self. Coordinates in the lab
   are in table units. The slate keeps a small list of paths, never a bitmap. */
'use strict';
window.FarmCampusPhysics=(()=>{
  const {show,text,fine,canvas,actions,event}=FarmPage;
  const cream='#fff2c9',mint='#85e1c6',gold='#ffc657',ink='#1d2238',blue='#559ddb',rose='#ff988f';
  const read=()=>FarmCampus.read(),write=patch=>FarmCampus.write(patch);
  const end=['Put it down',()=>closeModal(),'end'];
  const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kit=c=>FarmPlacesArt.kit(c);
  const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
  const key=(label,fn,id)=>[label,fn,id];
  const channel=(el,callback)=>{
    let pointer=null;
    el.style.touchAction='none';
    function move(e){
      if(e.pointerId!==pointer)return;
      const b=el.getBoundingClientRect();
      callback(clamp(Math.round((e.clientX-b.left)*el.width/b.width),0,el.width-1),
        clamp(Math.round((e.clientY-b.top)*el.height/b.height),0,el.height-1),e.type==='pointerdown');
    }
    el.onpointerdown=e=>{
      if(pointer!==null||e.button!==0)return;
      pointer=e.pointerId;el.setPointerCapture(pointer);move(e);
    };
    el.onpointermove=move;
    el.onlostpointercapture=()=>{pointer=null;};
  };

  // The centers are exactly two radii apart at contact. With smooth disks the
  // impulse acts along the normal only. Unit incoming mass and speed. Sticky
  // foam on the rails keeps a stray puck there while the other finishes.
  function impact(offset,mass){
    const ny=offset/14,nx=Math.sqrt(1-ny*ny);
    const cx=83-14*nx,cy=54-offset;
    const speed=2*nx/(1+mass),vx=speed*nx,vy=speed*ny;
    const ux=1-mass*vx,uy=-mass*vy;
    const edge=(p,v,hi)=>v>0?(hi-p)/v:v<0?(10-p)/v:Infinity;
    const t=Math.min(68/vx,edge(54,vy,98)),blueTime=Math.min(t,edge(cx,ux,176),edge(cy,uy,98));
    const bx=83+t*vx,by=54+t*vy;
    const split=Math.hypot(ux,uy)*Math.hypot(vx,vy);
    const degrees=split<1e-8?null:Math.round(Math.acos(clamp((ux*vx+uy*vy)/split,-1,1))*180/Math.PI);
    return {cx,cy,ux,uy,vx,vy,t,blueTime,bx,by,degrees,hit:Math.hypot(bx-151,by-86)<3};
  }
  function rink(a,m,weight,t,showTrace){
    const {r,e,line,box}=a;
    box(0,0,186,108,'#ad622f',ink,'#ffc780');box(2,2,182,104,'#25515d',ink,'#80acaa');
    for(let i=0;i<16;i++)for(let j=0;j<9;j++)r(12+i*11,9+j*11,1,1,'#b8dada66');
    for(let j=6;j<102;j+=6)r(151,j,1,3,'#a9cdce');
    e(151,86,8,8,'#ce7460');e(151,86,6,6,'#25515d');e(151,86,3,3,gold);
    const disk=(x,y,c,k)=>{
      e(x,y+1,7,7,ink);e(x,y,7,7,c);e(x,y,5,5,ink);e(x,y,4,4,c);
      if(k===2)e(x,y,2,2,ink);
      r(x-3,y-4,3,1,cream);
    };
    const contact=m.cx-18,dx=clamp(t-contact,0,m.t),dt=Math.min(dx,m.blueTime);
    const x=18+Math.min(t,contact)+m.ux*dt,y=m.cy+m.uy*dt;
    if(showTrace){
      line(18,m.cy,Math.min(x,m.cx),m.cy,mint);
      if(t>=contact){
        line(m.cx,m.cy,x,y,mint);
        line(83,54,83+m.vx*dx,54+m.vy*dx,gold);
        for(let j=0;j<dx;j+=13){if(j<dt)e(m.cx+j*m.ux,m.cy+j*m.uy,1,1,cream);e(83+j*m.vx,54+j*m.vy,1,1,cream);}
      }
    }else{
      for(let j=25;j<m.cx-4;j+=5)r(j,m.cy,3,1,cream);
    }
    disk(x,y,mint,1);disk(83+m.vx*dx,54+m.vy*dx,gold,weight);
    a.text(22,9,'ICE',cream);
  }
  function pucks(){
    const s=read(),trial=s.trial?{...s.trial}:{offset:0,mass:1};
    const done=s.glance;
    const root=show('Air table',canvas(186,108,'A blue puck, a gold puck and a red target below the centerline')+
      '<div class="cpus-row" data-slider></div><div class="cpus-row" data-launch></div>'+
      '<p role="status" class="cpus-status"></p>'+
      (done?fine('Your two tracings are under the blackboard.'):'')+
      '<details><summary>The apparatus</summary>'+text('Raise the blue puck to deflect the gold one downwards. The target is 32 below center. Only the mass of the gold puck changes. The collision is elastic. Foam rails catch stray pucks. The strobe stops when gold reaches the line or a rail.')+'</details>',[
      ['Draw on the board',()=>slate('rink'),'slate'],['See the lab book',()=>FarmCampus.notebook(),'book'],end],'campus');
    const el=root.querySelector('canvas'),note=root.querySelector('[role=status]');
    let animation;
    function stop(){if(animation)cancelAnimationFrame(animation);animation=0;}
    const refresh=()=>{
      stop();
      const m=impact(trial.offset,trial.mass);
      rink(kit(el),m,trial.mass,0,false);
      note.textContent=(read().glance?'Try a different impact.':read().equal?'Try the same shot with double the gold mass.':
        read().heavy?'How about equal masses?':'Can you send gold through the red ring?')+
        ' Blue starts '+(trial.offset?Math.abs(trial.offset)+(trial.offset>0?' up':' down'):'level')+'.';
      root.querySelector('[data-choice=mass]').textContent='Gold × '+trial.mass;
      write({trial});
    };
    function step(y){
      const next=clamp(y,-12,12);if(next===trial.offset)return;
      trial.offset=next;refresh();
    }
    function launch(){
      stop();
      const {mass,offset}=trial,m=impact(offset,mass),begin=performance.now(),duration=m.cx-18+m.t;
      function tick(now){
        if(!root.isConnected||!modal.open)return;
        const t=quiet()?duration:clamp((now-begin)*.125,0,duration);
        rink(kit(el),m,mass,t,true);
        if(t<duration){animation=requestAnimationFrame(tick);return;}
        const angle=m.degrees===null?'One stops.':'The tracks leave at '+m.degrees+'°.';
        if(!m.hit){
          note.textContent=angle+' '+(m.bx<150?'A rail got there first. Try a smaller offset.':m.by<86?'Above the ring. Raise blue a little.':'Below the ring. Try dropping blue.');
          return;
        }
        write({[mass===1?'equal':'heavy']:{offset,angle:m.degrees}});
        if(read().equal&&read().heavy){
          write({glance:true});event('campus-pucks','The same glancing hit made a right angle only when the disks weighed the same.');
          note.textContent='A hit. '+angle+' With matching disks the angle was '+read().equal.angle+'°. With a heavy one it was '+read().heavy.angle+'°. Both traces are in the lab book.';
        }else note.textContent='A hit. '+angle+' Leave blue there. Change the mass and launch again.';
      }
      note.textContent='Keep an eye on gold.';tick(begin);
    }
    actions([key('Raise 2',()=>step(trial.offset+2),'up'),key('Lower 2',()=>step(trial.offset-2),'down'),
      key('Center',()=>step(0),'center')],root.querySelector('[data-slider]'));
    actions([key('Gold × 1',()=>{trial.mass=3-trial.mass;refresh();},'mass'),key('Launch',launch,'launch')],root.querySelector('[data-launch]'));
    channel(el,(x,y)=>{if(x<83)step(Math.round((54-y)/2)*2);});refresh();
  }
  // A has 36 m of deep snow in front of it. B is 36 m beyond the swept
  // path. Survey pegs are four metres apart. Equal speeds recover a line.
  const seconds=(x,fast)=>Math.hypot(x-20,36)+Math.hypot(164-x,36)/fast;
  function fastest(fast){
    let best=20;
    for(let x=24;x<=164;x+=4)if(seconds(x,fast)<seconds(best,fast))best=x;
    return best;
  }
  function route(a,x,fast,t=Infinity){
    const {r,box,e,line}=a,d1=Math.hypot(x-20,36),d2=Math.hypot(164-x,36);
    r(0,0,184,108,'#d8e9f1');
    for(let i=0;i<58;i++)r((i*21)%184,(i*43)%52,2,1,i%2?'#a9bfd0':'#fff');
    r(0,54,184,54,fast===2?'#786b88':'#aac3d6');
    for(let j=55;j<108;j+=7)r(0,j,184,1,'#fff9e739');
    for(let u=20;u<=164;u+=4)r(u,52,1,5,u===x?rose:ink);
    if(x!==92)for(let i=0;i<72;i+=4)r(20+2*i,18+i,2,1,'#85629d');
    for(const [u,v,c] of [[20,18,'#516890'],[164,90,'#9b463e']]){
      box(u-10,v-9,20,13,c);a.f([[u-14,v-8],[u,v-17],[u+14,v-8]],ink);
      for(const offset of [-7,3])box(u+offset,v-6,5,6,gold);
    }
    line(20,18,x,54,ink,2);line(x,54,164,90,ink,2);
    line(20,18,x,54,'#c64745');line(x,54,164,90,gold);
    e(x,54,5,5,ink);e(x,54,3,3,gold);
    const start=t<=d1,q=start?t/d1:Math.min(1,(t-d1)*fast/d2);
    if(t!==Infinity){
      const u=start?20+q*(x-20):x+q*(164-x),v=(start?18:54)+36*q;
      e(u,v,4,4,ink);e(u,v-2,3,3,rose);r(u-3,v-6,7,3,redCap);
    }
    a.text(141,12,'1 M IN 1 S',ink);a.text(29,92,fast+' M IN 1 S',fast===2?cream:ink);
  }
  const redCap='#a1363f';
  function snow(){
    const trial=read().path?{...read().path}:{x:92,fast:2};
    const root=show('A shortcut to the library',canvas(184,108,'A red route meets the swept path at a movable yellow peg')+
      '<small class="life-note" data-condition></small>'+
      '<div class="cpus-row" data-steps></div><div class="cpus-row" data-run></div>'+
      '<p role="status" class="cpus-status"></p><details><summary>A note in the snow</summary>'+
      text('You can walk slowly through the snow or turn sooner and do more of the trip on cleared ground. Try the posts on both sides of the best one. Then let it snow over the whole path.')+'</details>',[
      ['Draw its twin in glass',()=>slate('glass'),'slate'],['Open the lab book',()=>FarmCampus.notebook(),'book'],end],'campus');
    const el=root.querySelector('canvas'),note=root.querySelector('[role=status]');
    let animation;
    const pretty=value=>value.toFixed(2)+' s';
    const stop=()=>cancelAnimationFrame(animation);
    function move(next){
      stop();
      trial.x=clamp(Math.round(next/4)*4,20,164);
      const {x,fast}=trial,time=seconds(x,fast),d=seconds(x-4,fast),u=seconds(x+4,fast);
      const hint=x===fastest(fast)?'Both neighbors take longer.':d<time?'Left is quicker.':u<time?'Right is quicker.':'';
      route(kit(el),x,fast);
      root.querySelector('[data-condition]').textContent=(fast===2?'Deep snow · 1 m/s. Cleared path · 2 m/s.':'Snow on both sides · 1 m/s.')+' Posts every four metres.';
      note.textContent=(x-20)+' m along · '+pretty(time)+' · '+hint;
      root.querySelector('[data-choice=change]').textContent=fast===2?'Snow over the path':'Clear the path';
      write({path:trial});
    }
    function tryPath(){
      stop();
      const {x,fast}=trial,limit=seconds(x,fast),start=performance.now();
      function tick(now){
        if(!root.isConnected||!modal.open)return;
        const t=quiet()?limit:clamp((now-start)*.095,0,limit);
        route(kit(el),x,fast,t);
        note.textContent='Walking · '+pretty(t);
        if(t<limit){animation=requestAnimationFrame(tick);return;}
        const hit=x===fastest(fast);
        if(hit)write({[fast===2?'bent':'straight']:x});
        const both=read().bent&&read().straight;
        if(both)event('campus-ray','I drew a bent path through the snow. In the optics book it was called a ray.');
        note.textContent=pretty(t)+' · '+(!hit?'A neighboring post gets you there sooner.':
          both?'Two best paths. One bends where the speed changes. The other runs straight across. See the glass diagram on the board.':
          fast===2?'Fastest post on the cleared path. What if snow covered both sides?':'Straight across. Try clearing the path.');
      }
      tick(start);
    }
    actions([key('‹ 4 m',()=>move(trial.x-4),'left'),key('Middle',()=>move(92),'center'),key('4 m ›',()=>move(trial.x+4),'right')],root.querySelector('[data-steps]'));
    actions([key('',()=>{trial.fast=3-trial.fast;move(trial.x);},'change'),key('Walk it',tryPath,'walk')],root.querySelector('[data-run]'));
    channel(el,x=>{if(clamp(Math.round(x/4)*4,20,164)!==trial.x)move(x);});move(trial.x);
  }
  const chalk=[cream,mint,gold,rose];
  const pens=[ink,'#176c59','#2761b4','#ab2f3c'];
  function strokes(a,lines,colors){
    for(const {color,points} of lines)for(let j=0;j<points.length;j+=2){
      a.line(points[j-2]??points[j],points[j-1]??points[j+1],points[j],points[j+1],colors[color],2);
    }
  }
  function board(a,id,lines,guides=true,data=read()){
    const {r,e,line,box}=a;
    box(0,0,184,108,'#28504c','#763d3f');box(1,1,182,106,'#215050','#ab6e42');
    for(let i=0;i<96;i++)r(i*31%181,i*77%106,1+i%7,1,'#d7eddb12');
    if(id==='meeting'){
      box(0,0,184,108,'#fff9ee','#65758e');
      if(guides){
        a.text(45,12,'HIGH',ink);a.text(139,12,'LOW',ink);
        for(const [i,[k,n]] of [[3,10],[1,5],[4,5],[9,12]].entries()){
          const x=12+Math.floor(i/2)*94,y=32+(i%2)*36;
          a.text(x+32,y-6,i%2?'SUN':'SHADE',ink);
          r(x,y+2,67,12,'#e6dcd2');
          if(data.samples?.[i]){
            r(x,y+2,Math.round(k/n*67),12,i%2?pens[3]:pens[2]);
            a.text(x+32,y+16,k+' OF '+n,ink);
          }else a.text(x+33,y+6,'?',ink);
        }
      }
    }else if(guides&&id==='glass'){
      const x=data.bent||data.path?.x||92;
      r(2,54,180,52,'#4787a58a');r(2,54,180,1,cream);
      line(20,18,x,54,gold);line(x,54,164,90,gold);
      for(let j=11;j<105;j+=5)r(x,j,1,2,cream);
      a.text(135,11,'GLASS',cream);a.text(30,85,'AIR',cream);
    }else if(guides&&id==='rink'){
      for(const [i,test] of [data.equal,data.heavy].entries())if(test){
        const m=impact(test.offset,i+1),x=41+i*88,y=49;
        line(x-29,y,x,y,cream);e(x,y,2,2,cream);
        line(x,y,x+m.vx*42,y+m.vy*42,gold,2);
        line(x,y,x+m.ux*42,y+m.uy*42,mint,2);
        a.text(x,86,test.angle+' DEG',cream);
      }
    }
    strokes(a,lines,id==='meeting'?pens:chalk);
  }
  function slate(id='class'){
    const state=read().slates?.[id]||{marks:[],color:0,guides:true};
    const lab=id==='glass'||id==='rink',meeting=id==='meeting',colors=meeting?pens:chalk;
    const branch=id==='glass'?'Glass and air':id==='rink'?'Two collisions':meeting?'Methods · whiteboard':'At the blackboard';
    const root=show(branch,canvas(184,108,'Draw by touch, mouse or arrow keys. Space starts or lifts the pen.')+
      '<div class="cpus-chalk" data-colors></div><div class="cpus-row" data-edit></div>'+
      '<p class="cpus-status" role="status"></p>'+
      (id==='glass'?fine('In this imaginary glass light travels half as fast as in air. The fastest path bends at the surface.'):
      id==='rink'?fine('Each arrow shows a puck’s velocity after the collision. The sketches start at the same point to show the angle between them.'):'')+
      '<details><summary>At the board</summary>'+text('Draw on the board. On a keyboard press Space to start, draw with the arrows, then press Space again. You can leave a separate copy in the classroom.')+'</details>',[
      [meeting?'Trace onto paper':'Take a rubbing',()=>{
        const {bent,path,equal,heavy,samples}=read();
        write({rubbing:{id,marks:state.marks.map(line=>({...line,points:[...line.points]})),guides:state.guides,
          data:{bent,path,equal,heavy,samples}}});
        event('campus-chalk','I rubbed the blackboard onto a piece of paper and left it under the tray.');
        note.textContent='You folded a copy into the classroom notebook.';
      },'print'],
      meeting&&['Back to the table',()=>FarmCampus.use('report'),'table'],
      lab&&[id==='glass'?'Walk the path':'Try a glancing hit',id==='glass'?snow:pucks,'try'],end],'campus');
    const el=root.querySelector('canvas'),note=root.querySelector('[role=status]');
    let drawing=false,current=null,cursor=null,backup;
    const save=()=>write({slates:{...read().slates,[id]:state}});
    function paint(){
      const a=kit(el);
      board(a,id,state.marks,state.guides);
      root.querySelector('[data-choice=wipe]').textContent=backup?'Restore':'Wipe';
      const button=root.querySelector('[data-choice=guides]');
      if(button)button.setAttribute('aria-pressed',String(state.guides));
      if(cursor){a.e(cursor.x,cursor.y,3,3,ink);a.e(cursor.x,cursor.y,2,2,colors[state.color]);}
      for(const [j,b] of [...root.querySelectorAll('[data-colors] button')].entries()){
        b.setAttribute('aria-pressed',String(j===state.color));b.classList.toggle('chosen',j===state.color);
      }
    }
    function draw(x,y,start){
      if(start){
        if(state.marks.length>=48){note.textContent='The slate is full. Lift a line to make room.';current=null;return;}
        current={color:state.color,points:[]};state.marks.push(current);
        note.textContent='';backup=null;
      }
      if(!current)return;
      const trail=current.points;
      if(trail.at(-2)===x&&trail.at(-1)===y)return;
      if(trail.length>500)current.points=trail.filter((v,j)=>j%4<2);
      current.points.push(x,y);paint();
    }
    channel(el,(x,y,start)=>{cursor=null;drawing=false;draw(x,y,start);});
    el.addEventListener('lostpointercapture',()=>{current=null;save();});
    el.addEventListener('blur',()=>{cursor=null;current=null;drawing=false;save();paint();});
    el.tabIndex=0;
    el.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))return;
      e.preventDefault();e.stopPropagation();
      cursor??={x:92,y:54};
      cursor.x=clamp(cursor.x+(e.key==='ArrowRight'?2:e.key==='ArrowLeft'?-2:0),2,181);
      cursor.y=clamp(cursor.y+(e.key==='ArrowDown'?2:e.key==='ArrowUp'?-2:0),2,105);
      if(e.key===' '&&e.repeat)return;
      if(e.key===' ')drawing=!drawing;
      if(drawing)draw(cursor.x,cursor.y,e.key===' ');else paint();
      save();
    };
    actions((meeting?['Black','Green','Blue','Red']:['White','Mint','Gold','Rose']).map((x,i)=>key(x,()=>{state.color=i;save();paint();},'color-'+i)),root.querySelector('[data-colors]'));
    actions([key('Lift a line',()=>{state.marks.pop();save();paint();},'undo'),
      key('Wipe',()=>{
        if(backup){state.marks=backup;backup=null;}
        else if(state.marks.length){backup=state.marks;state.marks=[];}
        save();paint();
      },'wipe'),(lab||meeting)&&key('Diagram',()=>{state.guides=!state.guides;save();paint();},'guides')],root.querySelector('[data-edit]'));
    paint();
  }
  // Fictional small fields, photographed from opposite ends of an orbit.
  // The whole plate slips in the holder. Align distant references first.
  // For the near points we use an exaggerated displacement proportional
  // to 1 / distance in a tangent plane perpendicular to the baseline.
  const fields=[
    ['The roof', 8,['Moth','Gull','Flame','Pine'],[2,16,4,8]],
    ['Above the stacks',-6,['Wing','Rose','Ash','Finch'],[8,2,4,16]],
    ['A gap in the clouds',10,['Salt','Pearl','Wave','Foam'],[16,8,2,4]]
  ];
  function plates(which=0){
    const [title,slip,names,shifts]=fields[which];
    const points=[[52,27],[136,32],[61,77],[136,79]];
    let view='both',adjust=0,pass=false;
    const root=show(title,canvas(186,111,'Two photographs of the same four stars six months apart')+
      '<div class="cpus-row" data-masks></div><div class="cpus-row" data-slide></div>'+
      '<p role="status" class="cpus-status"></p><div class="cpus-stars" data-pick></div>'+
      '<details><summary>On the envelope</summary>'+
      text('The winter plate slipped. Lay one over the other and slide winter until the faint background stars line up. The four named stars still move.')+
      text('Hold a finger in front of your face and look past it. Close one eye, then the other. What moves most? Try again with your finger further away. These imaginary stars shift enough to see by eye.')+'</details>',[
      ['Back to the optics book',()=>FarmCampus.use('index'),'book'],end],'campus');
    const el=root.querySelector('canvas'),a=kit(el),note=root.querySelector('[role=status]'),tray=root.querySelector('[data-pick]');
    function paint(){
      const delta=slip+adjust,both=view==='both';
      a.box(0,0,186,111,'#17234a',ink,'#687b91');
      for(let i=0;i<32;i++){
        const x=i*6,y=64-20*Math.sin(i/4+which);
        a.e(x,y,14,14,'#b869db0c');a.e(x,y,10,9,'#789df612');
      }
      for(const winter of [false,true]){
        if(!both&&winter!==(view==='winter'))continue;
        const c=winter?mint:gold;
        for(let i=0;i<127;i++){
          const x=13+FarmArt.noise(i,6+which)%159+(winter?delta:0),y=5+FarmArt.noise(i,20+which)%100;
          a.r(x,y,i%10===0?2:1,1,both&&delta===0?cream:c);
        }
        points.forEach(([x,y],i)=>{
          const u=x+(winter?delta-shifts[i]:0),radius=shifts[i]===2?4:shifts[i]===16?2:3;
          if(winter&&both&&delta===0)a.line(x,y,u,y,'#dee0f888');
          a.e(u,y,radius+3,radius+3,c+'26');a.r(u-radius,y,2*radius+1,1,c);a.r(u,y-radius,1,2*radius+1,c);
          a.e(u,y,1,1,cream);
        });
      }
      points.forEach(([x,y],i)=>a.text(x-5,y+9,names[i].toUpperCase(),cream));
      for(const b of root.querySelectorAll('[data-masks] button')){
        b.setAttribute('aria-pressed',String(b.dataset.choice===view));b.classList.toggle('chosen',b.dataset.choice===view);
      }
      tray.replaceChildren();
      if(!both){note.textContent=(view==='summer'?'Summer · gold.':'Winter · mint.')+' Lay one on top of the other to compare.';return;}
      if(delta){
        note.textContent='Slide winter to line up the faint stars. They’re '+Math.abs(delta)+' pixels too far '+(delta>0?'right.':'left.');
        return;
      }
      note.textContent=pass?'Which one is twice as far away as '+names[shifts.indexOf(16)]+'?':'The background holds still. Which named star is nearest?';
      actions(names.map((name,i)=>[name,()=>pick(i),'star-'+i,shifts[i]+' px apart']),tray);
    }
    function pick(i){
      if(!pass){
        if(shifts[i]!==16){
          note.textContent='“The closer my finger is to my nose, the more it jumps when I change eyes. How far does '+names[i]+' jump?”';return;
        }
        pass=true;paint();return;
      }
      if(shifts[i]!==8){
        note.textContent='The nearest star moves 16 pixels. Double its distance and the shift shrinks by half.';return;
      }
      const stars=[...new Set([...(read().stars||[]),which])];
      write({stars});
      event('campus-parallax','We closed one eye, then the other. The nearest star moved the most.');
      const notes=[
        '“I thought the brightest one had to be the closest. That’s the kind of thing you think when all the light bulbs in your house are the same.”',
        'He turns the page sideways. “You know what’s sitting there between those two photographs? Half a year of your life.”',
        'In the last envelope is a grain of sand and a small list of things to see if he ever makes it to California. First on the list is a tide pool.'
      ];
      show('On the back of the print',canvas(186,111,'Two aligned photographs of four nearby stars')+
        text('The pair of images for '+names[i]+' are eight pixels apart. For '+names[shifts.indexOf(16)]+', sixteen.')+
        text(notes[which]),[
        which<2&&['The next envelope',()=>plates(which+1),'next'],
        which===2&&['Walk down to the water','campus-tide','sea'],
        ['Compare the plates again',()=>plates(which),'again'],['Keep the notebook',()=>FarmCampus.notebook(),'book'],end],'campus')
        .querySelector('canvas').getContext('2d').drawImage(el,0,0);
    }
    function shift(n){view='both';adjust=clamp(adjust+n,-12,12);paint();}
    actions([['summer','Summer'],['winter','Winter'],['both','Overlay']].map(([id,name])=>
      [name,()=>{view=id;paint();},id]),root.querySelector('[data-masks]'));
    actions([['‹ 2 pixels',()=>shift(-2),'left'],['2 pixels ›',()=>shift(2),'right']],root.querySelector('[data-slide]'));
    channel(el,(x,y,start)=>{
      if(!start||view!=='both'||slip+adjust)return;
      const i=points.findIndex(([u,v])=>Math.abs(u-5-x)<23&&Math.abs(v+4-y)<14);
      if(i>=0)pick(i);
    });
    paint();
  }
  return {pucks,snow,slate,board,plates};
})();
