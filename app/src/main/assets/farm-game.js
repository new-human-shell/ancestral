/* Walkable family homestead. Distances are measured in art pixels at the character's feet. */
'use strict';
window.FarmGame=(()=>{
  const spacing=214,doorY=109,roomW=177,roomH=170,speed=65;
  const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  const keys={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};
  const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const hash=s=>Array.from(String(s)).reduce((n,c)=>(Math.imul(n,31)+c.codePointAt(0))>>>0,1);
  const art=()=>window.FarmArt;
  let ui,cfg,model,camera={x:0,y:0},player={x:0,y:129,face:'down'},scene='outside',houseId=null;
  let playing=false,paused=false,last=0,frameRequest=0,clock=0,walkClock=0,moving=false,lastPaint=0;
  let route=[],routeTarget=null,lastHint='',statusMessage='',statusUntil=0,gateUntil=0,previousWorld='';
  let padPointer=null,held=new Map(),actors=[],doors=[],phone=null,exitPoint=null,near=null;
  let width=190,height=218,pixelScale=2,resizeWatch,actorSprites=new Map(),terrain=new Map();
  let currentHouse=null,bounds,blocks=[],returnSpot=null,selected=null;

  function element(tag,cls,text){
    const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;
  }
  function button(id,label,cls){
    const btn=element('button',cls);btn.id=id;btn.type='button';btn.setAttribute('aria-label',label);return btn;
  }
  function build(){
    const root=element('section','farm-shell');root.id='farm-game';root.hidden=true;root.setAttribute('aria-label','Ancestral farm');
    const head=element('div','farm-head'),brand=element('div','farm-brand'),mark=element('img','farm-mark');
    mark.src='art/seed.png';mark.alt='';
    const names=element('div','farm-names'),title=element('strong','','Ancestral'),place=element('span','farm-place');place.id='farm-place';
    names.append(title,place);brand.append(mark,names);
    const settings=button('farm-settings','Settings','farm-settings');settings.append(element('span','farm-gear'),element('span','','Settings'));
    settings.addEventListener('click',()=>invoke('enterSettings'));head.append(brand,settings);
    const stage=element('div','farm-stage'),canvas=element('canvas','farm-canvas');canvas.id='farm-canvas';canvas.tabIndex=0;
    canvas.setAttribute('aria-label','Farm. Use arrow keys or the direction pad to walk. Press Enter or the action button to interact.');
    const labels=element('div','farm-labels');
    const context=element('div','farm-context');context.id='farm-context';context.setAttribute('aria-live','polite');context.setAttribute('aria-atomic','true');
    stage.append(canvas,labels,context);
    const deck=element('div','farm-deck'),pad=element('div','farm-dpad');pad.setAttribute('role','group');pad.setAttribute('aria-label','Movement');
    for(const dir of Object.keys(directions)){
      const b=button('farm-'+dir,'Walk '+dir,'farm-direction farm-'+dir);
      b.dataset.dir=dir;b.append(element('span','farm-arrow'));pad.append(b);
      b.addEventListener('click',e=>{if(e.detail===0&&available()){walk(dir,5);paint();}});
    }
    pad.addEventListener('pointerdown',e=>{
      if(!available()||e.button!==0||padPointer!==null)return;
      e.preventDefault();padPointer=e.pointerId;pad.setPointerCapture(padPointer);steer(e);
    });
    pad.addEventListener('pointermove',steer);
    for(const event of ['pointerup','pointercancel']){
      pad.addEventListener(event,e=>{if(e.pointerId===padPointer)releasePad();});
    }
    // Losing the touched child's implicit capture does not end capture on its parent.
    pad.addEventListener('lostpointercapture',e=>{if(e.target===pad&&e.pointerId===padPointer)releasePad();});
    const faces=element('div','farm-faces'),system=element('div','farm-system');
    faces.setAttribute('role','group');faces.setAttribute('aria-label','Actions');
    const action=controllerButton('action','A','Interact','farm-face face-a',useA);
    const cancel=controllerButton('cancel','B','B · Back or stop walking','farm-face face-b',cancelWalk);
    const homes=controllerButton('homes','X','X · Homes on the farm','farm-face face-x',()=>invoke('homes'));
    const telephone=controllerButton('telephone','Y','Y · House phone','farm-face face-y',()=>invoke('phone'));
    faces.append(homes,telephone,action,cancel);
    const guide=controllerButton('select','Select','Select · Controls','farm-meta',()=>invoke('controls'));
    const start=controllerButton('start','Start','Start · Settings','farm-meta',()=>invoke('enterSettings'));
    system.append(guide,start);
    const previous=controllerButton('zl','ZL','ZL · Previous destination','farm-shoulder shoulder-l',()=>cycleTarget(-1));
    const next=controllerButton('zr','ZR','ZR · Next destination','farm-shoulder shoulder-r',()=>cycleTarget(1));
    deck.dir='ltr';deck.setAttribute('role','group');deck.setAttribute('aria-label','Farm controller');
    deck.append(previous,next,pad,system,faces);root.append(head,stage,deck);document.body.append(root);
    root.addEventListener('contextmenu',e=>e.preventDefault());
    canvas.addEventListener('pointerdown',tapWorld);
    ui={root,head,stage,canvas,d:canvas.getContext('2d',{alpha:false}),pad,action,place,context,labels,nameTags:new Map()};
    resizeWatch=new ResizeObserver(()=>{if(playing){resize();paint();}});resizeWatch.observe(stage);
  }
  function controllerButton(id,cap,label,cls,onPress){
    const b=button('farm-'+id,label,cls);b.textContent=cap;b.title=label;
    // Secondary touches do not reliably synthesize clicks in mobile WebViews.
    // Keep each thumb's pointer independent, while retaining ordinary keyboard/AT clicks.
    let touch=null,lastRelease=-Infinity;
    b.addEventListener('pointerdown',e=>{
      if(!available()||e.pointerType==='mouse'||e.button!==0||touch!==null)return;
      e.preventDefault();touch=e.pointerId;b.setPointerCapture(touch);b.classList.add('pressed');
    });
    function finish(e,activate){
      if(e.pointerId!==touch)return;
      touch=null;lastRelease=performance.now();b.classList.remove('pressed');
      if(activate&&available()&&b.contains(document.elementFromPoint(e.clientX,e.clientY)))onPress();
    }
    b.addEventListener('pointerup',e=>finish(e,true));
    b.addEventListener('pointercancel',e=>finish(e,false));
    b.addEventListener('lostpointercapture',e=>finish(e,false));
    b.addEventListener('click',e=>{
      if(available()&&(!e.detail||e.pointerType==='mouse'||performance.now()-lastRelease>500))onPress();
    });
    return b;
  }
  function available(){return playing&&!paused&&!document.hidden&&!document.querySelector('dialog[open]');}
  function releasePad(){
    if(padPointer===null)return;
    const pointer=padPointer;padPointer=null;end('p'+pointer);
    if(ui.pad.hasPointerCapture(pointer))ui.pad.releasePointerCapture(pointer);
  }
  function steer(e){
    if(e.pointerId!==padPointer)return;
    const box=ui.pad.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;
    if(!available()||x<0||y<0||x>box.width||y>box.height){releasePad();return;}
    const dx=x/box.width-.5,dy=y/box.height-.5,key='p'+e.pointerId;
    if(Math.max(Math.abs(dx),Math.abs(dy))<=1/6){end(key);return;}
    const dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
    if(held.get(key)!==dir)begin(key,dir);
  }
  function clearInput(){releasePad();held.clear();selected=null;route=[];routeTarget=null;moving=false;updatePad();}
  function begin(key,dir){selected=null;held.delete(key);held.set(key,dir);route=[];routeTarget=null;updatePad();}
  function end(key){held.delete(key);updatePad();}
  function updatePad(){
    if(!ui)return;const values=new Set(held.values());
    ui.pad.querySelectorAll('[data-dir]').forEach(el=>el.classList.toggle('pressed',values.has(el.dataset.dir)));
  }
  function keydown(e){
    if(!available()||e.ctrlKey||e.metaKey||e.altKey)return;
    const dir=keys[e.key];
    if(dir){e.preventDefault();if(!e.repeat)begin(e.code||e.key,dir);return;}
    if((e.key==='Enter'||e.key===' ')&&!e.repeat){
      // A keyboard-focused DOM button retains its normal keyboard action.
      if(e.target.closest?.('button'))return;
      e.preventDefault();useA();
    }else if(e.key==='Escape'&&!e.repeat){e.preventDefault();back();}
  }
  function keyup(e){if(keys[e.key])end(e.code||e.key);}
  function onVis(){clearInput();if(document.hidden){cancelAnimationFrame(frameRequest);frameRequest=0;}else schedule();}
  function onBlur(){clearInput();}
  function resize(){
    const box=ui.stage.getBoundingClientRect();if(box.width<1||box.height<1)return;
    pixelScale=clamp(Math.floor(Math.min(box.width/175,box.height/160)),1,4);
    width=Math.max(1,Math.round(box.width/pixelScale));height=Math.max(1,Math.round(box.height/pixelScale));
    if(ui.canvas.width!==width)ui.canvas.width=width;
    if(ui.canvas.height!==height)ui.canvas.height=height;
    ui.d.imageSmoothingEnabled=false;centerCamera();
  }
  function sortedHouses(input){
    const homes=(input||[]).filter(h=>h&&typeof h.id==='string');
    return homes.length?homes:[{id:'home',name:'Home',residents:[]}];
  }
  function open(options){
    if(!ui)build();
    actorSprites.clear();cfg=options;model={profile:options.profile||{id:'self',name:'You'},houses:sortedHouses(options.houses)};
    const world=String(model.profile.id||'self');
    if(previousWorld!==world){scene='outside';houseId=null;player={x:0,y:129,face:'down'};returnSpot=null;}
    previousWorld=world;
    if(!playing){
      playing=true;document.body.classList.add('farm-active');ui.root.hidden=false;
      window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);
      window.addEventListener('blur',onBlur);document.addEventListener('visibilitychange',onVis);
    }
    paused=false;clearInput();rebuild();resize();paint();schedule();
    ui.canvas.focus({preventScroll:true});
  }
  function refresh(data={}){
    if(!model)return;
    if(data.profile)model.profile=data.profile;
    if(data.houses)model.houses=sortedHouses(data.houses);
    actorSprites.clear();rebuild();if(playing)paint();
  }
  function close(){
    if(!playing)return;
    playing=false;paused=false;clearInput();cancelAnimationFrame(frameRequest);frameRequest=0;last=0;
    window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);
    window.removeEventListener('blur',onBlur);document.removeEventListener('visibilitychange',onVis);
    ui.root.hidden=true;document.body.classList.remove('farm-active');
  }
  function pause(flag=true){paused=flag;clearInput();last=0;if(!paused&&playing){ui.canvas.focus({preventScroll:true});schedule();}}
  function invoke(name,arg){
    clearInput();
    if(typeof cfg?.[name]==='function')cfg[name](arg);
  }
  function back(){if(!playing||paused||document.querySelector('dialog[open]'))return false;if(scene==='inside'){leave();return true;}return false;}
  function note(text){statusMessage=text;statusUntil=clock+2.4;updateHud();}
  function isChild(p){let years=null;try{years=currentAge(p);}catch{}return (years!==null&&years<13)||(/^(son|daughter|child|kid|stepson|stepdaughter)$/i.test((p.relation||'').trim())&&years===null);}
  function rooms(){return Math.max(1,Math.ceil((currentHouse?.residents||[]).length/6));}
  function roomObjects(i){
    const x=i*roomW;
    return [
      {key:'bed',x:x-58,y:50,box:[-10,-20,20,21]},
      {key:'shelf',x:x-16,y:43,box:[-13,-8,26,9]},
      {key:'stove',x:x+50,y:46,box:[-11,-16,23,17]},
      {key:'pot',x:x-72,y:88,box:[-5,-5,10,6]},
      {key:'table',x:x-37,y:103,box:[-14,-12,29,13]},
      ...(i===0?[{key:'phone',x:x+53,y:111,box:[-8,-6,16,7]}]:[])
    ];
  }
  function rebuild(){
    currentHouse=model.houses.find(h=>h.id===houseId)||null;
    if(scene==='inside'&&!currentHouse){scene='outside';houseId=null;Object.assign(player,{x:0,y:129});}
    doors=model.houses.map((h,i)=>({kind:'door',id:h.id,x:-i*spacing,y:doorY,index:i}));
    blocks=[];actors=[];phone=null;exitPoint=null;
    if(scene==='outside'){
      bounds={x:-(model.houses.length-1)*spacing-119,y:43,w:(model.houses.length-1)*spacing+258,h:179};
      for(const d of doors){
        blocks.push({x:d.x-47,y:48,w:94,h:56});
        blocks.push({x:d.x+62,y:117,w:20,h:10});
        blocks.push({x:d.x-95,y:141,w:41,h:5});
      }
      blocks.push({x:84,y:171,w:65,h:54});
    }else{
      const count=rooms();
      bounds={x:-76,y:38,w:150+(count-1)*roomW,h:113};
      for(let i=0;i<count;i++)for(const obj of roomObjects(i)){
        const [dx,dy,w,h]=obj.box;blocks.push({x:obj.x+dx,y:obj.y+dy,w,h});
      }
      phone={kind:'phone',id:'phone',x:53,y:119};exitPoint={kind:'exit',id:'exit',x:0,y:150};
      const seats=new Set(),spots=[[-51,65],[-22,83],[23,80],[30,108],[-20,120],[-51,130]];
      (currentHouse.residents||[]).forEach((p,i)=>{
        const wing=Math.floor(i/6),start=isChild(p)?0:1;let seat=start;
        while(seats.has(wing+':'+seat))seat=(seat+1)%6;
        seats.add(wing+':'+seat);
        const [sx,sy]=spots[seat],x=wing*roomW+sx,y=sy;
        actors.push({kind:'person',id:p.id,person:p,x,y,anchor:{x,y},seed:hash(p.id),seat,child:isChild(p)});
      });
    }
    player.x=clamp(player.x,bounds.x,bounds.x+bounds.w);player.y=clamp(player.y,bounds.y,bounds.y+bounds.h);
    selected=null;updateActors();updateNear();centerCamera();updateHud();
  }
  function enter(id){
    const door=doors.find(d=>d.id===id);if(!door)return;
    clearInput();returnSpot={x:door.x,y:doorY+9};scene='inside';houseId=id;Object.assign(player,{x:0,y:135,face:'up'});
    statusMessage='';gateUntil=clock+.35;rebuild();paint();
  }
  function leave(){
    clearInput();scene='outside';houseId=null;Object.assign(player,returnSpot||{x:0,y:129},{face:'down'});
    statusMessage='';gateUntil=clock+.35;rebuild();paint();
  }
  function updateActors(){
    for(const a of actors){
      // Each resident walks a little circuit, then pauses to read, cook or watch the yard.
      const period=9+(a.seed%7),t=(clock+(a.seed%101)/9)%period;
      const f=t<2?t/2:t<4?1:t<6?1-(t-4)/2:0;
      a.x=a.anchor.x+f*(a.seat===0?5:a.seat%2?10:-9);a.y=a.anchor.y;
      a.walking=(t<2||(t>4&&t<6));a.left=t>=4&&t<6;
    }
  }
  function targets(){return scene==='outside'?doors:[...actors,phone,exitPoint].filter(Boolean);}
  function updateNear(){
    let best=null,score=Infinity;
    for(const t of targets()){
      const d=dist(player,t),limit=t.kind==='door'?23:t.kind==='exit'?13:20;
      if(d<=limit&&d<score){best=t;score=d;}
    }
    near=best;
  }
  function destinationName(t){
    if(t.kind==='door')return model.houses[t.index]?.name||'Home';
    if(t.kind==='person')return t.person.name||'Family';
    return t.kind==='phone'?'House phone':'Homestead lane';
  }
  function cycleTarget(step){
    const list=targets();
    if(!list.length)return;
    const index=selected?list.findIndex(t=>t.id===selected.id&&t.kind===selected.kind):-1;
    clearInput();selected=list[index<0?(step<0?list.length-1:0):(index+step+list.length)%list.length];
    statusMessage='';updateHud();paint();
  }
  function useA(){
    if(!available())return;
    if(selected){
      const target=selected;selected=null;approach(target,target);updateHud();return;
    }
    act();
  }
  function cancelWalk(){
    if(selected||route.length||held.size){clearInput();note('Stopped.');}
    else if(scene==='inside')leave();
    else note('You’re on the farm.');
  }
  function act(){
    if(!available())return;updateNear();
    if(!near){note(scene==='outside'?'Walk to a doorstep to enter.':'Walk up to someone, the phone, or the door.');return;}
    if(near.kind==='door')enter(near.id);
    else if(near.kind==='exit')leave();
    else if(near.kind==='phone')invoke('phone');
    else if(near.kind==='person')invoke('talk',near.person);
  }
  function updateHud(){
    if(!ui||!model)return;
    const location=scene==='outside'?'Homestead lane':currentHouse?.name||'Home';
    if(ui.place.textContent!==location)ui.place.textContent=location;
    let name='Look',hint='';
    if(selected){name='Walk to';hint=destinationName(selected);}
    else if(near){
      name={door:'Enter',exit:'Leave',person:'Talk',phone:'Use phone'}[near.kind];
      hint=destinationName(near);
    }
    const label=hint?name+' · '+hint:name;
    if(ui.action.getAttribute('aria-label')!==label){ui.action.setAttribute('aria-label',label);ui.action.title=label;}
    const caption=statusMessage&&clock<statusUntil?statusMessage:hint?'A  '+label:'';
    if(caption!==lastHint){ui.context.textContent=caption;ui.context.hidden=!caption;lastHint=caption;}
  }
  function passable(x,y){
    if(x<bounds.x||x>bounds.x+bounds.w||y<bounds.y||y>bounds.y+bounds.h)return false;
    return !blocks.some(b=>x>b.x-2&&x<b.x+b.w+2&&y>b.y-1&&y<b.y+b.h+1);
  }
  function walk(dir,amount){
    const d=directions[dir];if(!d)return false;
    const x=player.x+d[0]*amount,y=player.y+d[1]*amount;player.face=dir;
    if(clock>gateUntil&&scene==='outside'&&dir==='up'&&y<=doorY-2&&player.y>=doorY-5){
      const door=doors.find(t=>Math.abs(t.x-x)<8);if(door){enter(door.id);return false;}
    }else if(clock>gateUntil&&scene==='inside'&&dir==='down'&&y>=149&&Math.abs(x)<10){leave();return false;}
    if(!passable(x,y))return false;
    player.x=x;player.y=y;return true;
  }
  function centerCamera(){
    if(!model)return;
    if(scene==='outside'){
      const left=bounds.x-30,right=bounds.x+bounds.w+31;
      camera.x=width>=right-left?(left+right-width)/2:clamp(player.x-width*.50,left,right-width);
      camera.y=height>=306?(274-32-height)/2:clamp(player.y-height*.60,-32,274-height);
    }else{
      const l=-89,r=(rooms()-1)*roomW+89;
      camera.x=width>=r-l?(l+r-width)/2:clamp(player.x-width*.5,l,r-width);
      camera.y=height>=roomH?(roomH-height)/2:clamp(player.y-height*.62,0,roomH-height);
    }
    camera.x=Math.round(camera.x);camera.y=Math.round(camera.y);
  }
  function schedule(){if(playing&&!document.hidden&&!frameRequest){last=0;frameRequest=requestAnimationFrame(tick);}}
  function tick(now){
    frameRequest=0;if(!playing||document.hidden)return;
    const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
    if(available()){
      clock+=dt;updateActors();moving=false;
      const activeDirections=[...held.values()],dir=activeDirections[activeDirections.length-1];
      if(dir)moving=walk(dir,dt*speed);
      else if(route.length){
        const point=route[0],dx=point.x-player.x,dy=point.y-player.y,distance=Math.hypot(dx,dy);
        const travel=Math.min(dt*speed,distance);
        if(distance>.03&&passable(player.x+dx*travel/distance,player.y+dy*travel/distance)){
          player.x+=dx*travel/distance;player.y+=dy*travel/distance;
          player.face=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';moving=true;
        }else if(distance>.03)route=[];
        if(travel>=distance-.03)route.shift();
        if(!route.length&&routeTarget){const t=routeTarget;routeTarget=null;updateNear();if(near?.kind===t.kind&&near.id===t.id)act();}
      }
      if(moving)walkClock+=dt;
      updateNear();centerCamera();
      if(now-lastPaint>(scene==='outside'&&!moving?140:40)||moving||dir){updateHud();paint();lastPaint=now;}
    }else if(held.size||route.length)clearInput();
    frameRequest=requestAnimationFrame(tick);
  }
  // A tap has the same collision rules as the D-pad. Search only the visible neighborhood.
  function pathTo(to){
    const step=4,left=Math.floor((Math.min(player.x,to.x)-48)/step)*step,top=Math.floor((Math.min(player.y,to.y)-48)/step)*step;
    const cols=Math.ceil((Math.max(player.x,to.x)+48-left)/step)+1,rows=Math.ceil((Math.max(player.y,to.y)+48-top)/step)+1;
    if(cols*rows>40000)return [];
    const pos=i=>({x:left+(i%cols)*step,y:top+Math.floor(i/cols)*step});
    const start=Math.round((player.x-left)/step)+Math.round((player.y-top)/step)*cols;
    const prev=new Int32Array(rows*cols).fill(-2),queue=new Int32Array(rows*cols);let head=0,tail=1,best=start,bestD=Infinity;
    queue[0]=start;prev[start]=-1;
    while(head<tail){
      const i=queue[head++],p=pos(i),d=dist(p,to);
      if(d<bestD){best=i;bestD=d;if(d<=step*.72)break;}
      for(const [dx,dy] of Object.values(directions)){
        const j=i+dx+dy*cols;if(j<0||j>=prev.length||prev[j]!==-2||(dx===1&&i%cols===cols-1)||(dx===-1&&i%cols===0))continue;
        const n=pos(j);if(!passable(n.x,n.y))continue;prev[j]=i;queue[tail++]=j;
      }
    }
    if(bestD>12)return [];
    const out=[];for(let i=best;i!==start;i=prev[i])out.push(pos(i));return out.reverse();
  }
  function tapWorld(e){
    if(!available()||e.button!==0)return;
    e.preventDefault();ui.canvas.focus({preventScroll:true});
    const rect=ui.canvas.getBoundingClientRect(),p={x:(e.clientX-rect.left)*width/rect.width+camera.x,y:(e.clientY-rect.top)*height/rect.height+camera.y};
    let hit=null;
    for(const t of targets()){
      const door=t.kind==='door',w=door?49:t.kind==='exit'?16:12,h=door?82:30;
      if(Math.abs(t.x-p.x)<=w&&p.y<=t.y+3&&p.y>=t.y-h){hit=t;break;}
    }
    approach(hit,p);
  }
  function approach(hit,p){
    ui.canvas.focus({preventScroll:true});
    if(hit&&near?.id===hit.id&&near.kind===hit.kind){act();return;}
    clearInput();route=pathTo(hit?{x:hit.x,y:hit.y+(hit.kind==='person'?5:0)}:p);routeTarget=route.length?hit:null;
    if(hit&&!route.length)note('Walk a little closer to '+destinationName(hit)+'.');
  }
  function tile(cx,cy){
    const cacheKey=cx+','+cy;if(terrain.has(cacheKey))return terrain.get(cacheKey);
    const t=document.createElement('canvas');t.width=t.height=64;const d=t.getContext('2d'),p=art().brush(d),{rect:r,ellipse:e}=p,N=art().noise;
    r(0,0,64,64,'#aab972');
    for(let i=0;i<32;i++){
      const x=N(cx,cy,i)%68-2,y=N(cx,cy,i+65)%67-1;
      e(x,y,3+N(i,cx,cy)%7,1+(i%3),['#a7b670','#afbc76','#a3b36b','#adba73'][i%4]);
    }
    for(let i=0;i<57;i++){
      const x=N(i,cx,cy)%64,y=N(cy,i,cx+10)%64;
      if(i%4===0){r(x,y,1,2,'#849f5f');r(x+1,y+1,2,1,'#98ad61');r(x+2,y-1,1,2,'#b7c57b');}
      else r(x,y,1+i%3,1,i%3?'#b4c17a':'#97ab66');
    }
    if(N(cx,cy)%3!==0){
      const x=N(cy,cx)%54+3,y=N(cx,cy)%47+8;
      for(let k=0;k<4;k++){const xx=x+N(k,cy)%10-4,yy=y+N(cx,k)%7-2;r(xx,yy,1,3,'#708c59');r(xx-1,yy,3,1,k%3?'#ece6b1':'#d99a69');r(xx,yy-1,1,1,'#e0bb70');}
    }
    if(terrain.size>180)terrain.clear();terrain.set(cacheKey,t);return t;
  }
  function stamp(d,key,x,feet,v=0){
    const c=art().stamp(key,v);d.drawImage(c,Math.round(x-c.width/2),Math.round(feet-c.height+2));
  }
  function shadow(p,x,y,w){p.ellipse(Math.round(x+1),Math.round(y),w,2,'#819060');}
  function grassArea(d){
    const startX=Math.floor(camera.x/64),endX=Math.floor((camera.x+width)/64),startY=Math.max(0,Math.floor(camera.y/64)),endY=Math.floor((camera.y+height)/64);
    for(let y=startY;y<=endY;y++)for(let x=startX;x<=endX;x++)d.drawImage(tile(x,y),x*64,y*64);
  }
  function ridge(p,y,size,amp,col,seed){
    const left=Math.floor(camera.x/size)-1,right=Math.ceil((camera.x+width)/size)+1,points=[];
    for(let n=left;n<=right;n++){const peak=art().noise(n,seed)%amp;points.push([n*size,y-peak]);}
    points.push([right*size,45],[left*size,45]);p.poly(points,col);
  }
  function lane(d,p){
    const {rect:r,poly:f}=p,N=art().noise;
    const x0=camera.x-3,x1=camera.x+width+3;
    function track(x){return Math.round(146+3*Math.sin(x/62)+2*Math.sin(x/27));}
    for(let x=x0;x<x1;x++){
      const y=track(x),fray=N(x>>2,2)%3;
      r(x,y-7-fray,1,19+fray,'#a9a368');r(x,y-7,1,16+N(x>>2,5)%3,'#ccba80');
      r(x,y-5,1,12,'#d5c18a');
      if(N(x,9)%3===0)r(x,y+N(x,7)%13-5,2,1,'#b7a575');
    }
    for(const t of visibleDoors()){
      for(let y=105;y<track(t.x)+1;y++){
        const bend=Math.round(3*Math.sin((y-104)/17));
        r(t.x-9+bend,y,19,1,'#ccb67e');r(t.x-6+bend,y,13,1,'#d6c38d');
        if(N(y,t.index)%3===1)r(t.x-5+N(t.index,y)%12,y,3,1,'#baa679');
      }
      for(let j=0;j<3;j++){
        const x=t.x-3+(j%2)*4,y=111+j*6;
        f([[x-5,y+1],[x-2,y],[x+4,y],[x+5,y+2],[x+2,y+3],[x-4,y+3]],j%2?'#b6ae8c':'#ada88a');r(x-2,y+1,5,1,'#d5c6a1');
      }
    }
  }
  function visibleDoors(){const lo=clamp(Math.floor((-camera.x-width-145)/spacing),0,doors.length),hi=clamp(Math.ceil((-camera.x+145)/spacing)+1,0,doors.length);return doors.slice(lo,hi);}
  function pond(p){
    const {poly:f,rect:r}=p;
    const edge=[[78,178],[87,170],[104,165],[123,166],[139,159],[161,160],[177,175],[183,194],[177,218],[147,225],[123,219],[99,216],[83,207],[76,197]];
    f(edge,'#819668');f(edge.map(([x,y])=>[x+1,Math.round(194+(y-194)*.89)]),'#c4b380');
    f(edge.map(([x,y])=>[x+2,Math.round(194+(y-194)*.81)]),'#668f80');
    f(edge.map(([x,y])=>[x+3,Math.round(194+(y-194)*.67)]),'#84ae98');
    for(let i=0;i<26;i++){
      let x=87+art().noise(i,2)%80,y=182+art().noise(i,1)%19;
      if(i%4===0)x+=Math.floor((clock*.8+i)%3);
      r(x,y,2+i%6,1,i%3?'#acd0ad':'#78a694');
    }
    for(const [x,y] of [[83,185],[87,176],[103,171],[139,213],[152,217],[99,211]]){
      for(let i=0;i<4;i++){r(x+i*2,y-i%2*2,1,5+(i%2)*2,'#6b8c58');if(i%2===0)r(x+2*i,y-2,1,3,'#997c4e');}
    }
  }
  function landscape(d,p,drawables){
    const {rect:r,ellipse:e}=p;
    r(camera.x,camera.y,width,height,'#a7c8bb');
    grassArea(d);
    if(camera.y<48){
      r(camera.x,camera.y-1,width,Math.max(0,23-camera.y),'#b6cfc0');
      for(let n=Math.floor(camera.x/100)-1;n<=(camera.x+width)/100+1;n++){
        const x=n*100+12,y=-20+art().noise(n,5)%13;
        r(x,y,18,2,'#e4e3bc');r(x+5,y-2,9,3,'#e5e6c9');r(x+11,y,14,1,'#dde1c0');
      }
      ridge(p,9,23,18,'#98b3a2',118);ridge(p,17,14,14,'#85a491',10);ridge(p,23,9,11,'#749b80',22);
      for(let n=Math.floor(camera.x/12)-1;n<=(camera.x+width)/12+1;n++){
        const x=n*12,y=20+art().noise(n,4)%5;e(x,y,9,7+(n&3),'#62886e');e(x-1,y-3,6,5,'#749478');
      }
      r(camera.x,26,width,2,'#8b9c70');r(camera.x,28,width,2,'#a0ac76');
    }
    lane(d,p);pond(p);
    for(let n=Math.floor(camera.x/24)-2;n<(camera.x+width)/24+2;n++){
      const x=n*24+art().noise(n,4)%12,y=38+art().noise(n,3)%9;
      drawables.push({y,draw:()=>stamp(d,n%4===1?'pine':'tree',x,y,Math.abs(n)%3)});
    }
    function sprite(key,x,y,v=0){if(x+57>=camera.x&&x-57<=camera.x+width)drawables.push({y,draw:()=>stamp(d,key,x,y,v)});}
    for(const h of visibleDoors()){
      sprite('cottage',h.x+3,110,h.index===0?0:1+(hash(h.id)%2));
      if(h.index<doors.length-1){
        // A west-pointing timber sign marks the path to the next family home.
        const sx=h.x-57,sy=158;
        r(sx-1,sy-6,3,10,'#796449');p.poly([[sx-10,sy-9],[sx-6,sy-12],[sx+8,sy-12],[sx+8,sy-6],[sx-6,sy-6]],'#806342');
        r(sx-6,sy-11,13,1,'#ddba78');r(sx-5,sy-9,8,1,'#e3c58b');
      }
      sprite('well',h.x+72,128);sprite('fence',h.x-75,147);
      sprite('planter',h.x-59,133);sprite('planter',h.x-92,133);
      sprite('rock',h.x+81,152,1);sprite('rock',h.x-40,174);
      sprite('tree',h.x-84,81,h.index%3);sprite('pot',h.x+40,110);
      sprite('tree',h.x-94,198,2);sprite('tree',h.x-104,222,1);sprite('rock',h.x-83,214,1);
      sprite('tree',h.x+68,237,1);sprite('tree',h.x+46,250);sprite('fence',h.x-46,243);
      // A little smoke above the terracotta ridge.
      for(let i=0;i<3;i++){const age=(clock*.45+i*.9)%2.7,y=20-Math.floor(age*5);r(h.x+24+Math.floor(age*1.3),y,1+Math.floor(age),2,age>1.7?'#bcc7ab':'#cad0b4');}
    }
    // Curving border of low shrubs and stepping stones along the southern edge.
    for(let n=Math.floor(camera.x/19)-1;n<(camera.x+width)/19+1;n++){
      const x=n*19,y=249+art().noise(n,1)%7;e(x,y+2,9,5,'#798f5f');e(x-1,y,8,5,'#91a467');r(x-4,y-3,4,2,'#aeb26d');
    }
  }
  function room(d,p,drawables){
    const {rect:r,poly:f,ellipse:e}=p;
    r(camera.x,camera.y,width,height,'#354b45');
    for(let y=Math.floor(camera.y/8)*8;y<camera.y+height;y+=8)for(let x=Math.floor(camera.x/12)*12;x<camera.x+width;x+=12)r(x+(Math.abs(y)/8%2)*5,y,2,1,'#3b5148');
    const count=rooms();
    for(let i=Math.max(0,Math.floor((camera.x+89)/roomW));i<Math.min(count,Math.ceil((camera.x+width+90)/roomW));i++){
      const x=i*roomW,left=x-87,top=13;
      r(left+2,top+5,176,150,'#2c403b');r(left,top,175,146,'#614f41');
      r(left+3,top+3,169,27,'#d1b481');
      for(let k=0;k<169;k+=7){r(left+4+k,top+5,1,22,'#bb9c71');r(left+6+k,top+7,1,2,'#e5c993');}
      for(let j=0;j<14;j++){const y=42+j*8;r(left+3,y,169,8,['#c5a071','#cca779','#c9a373'][j%3]);r(left+3,y+7,169,1,'#af8a63');
        for(let k=-1;k<5;k++){const sx=left+3+k*42+(j%2)*19;if(sx>left+3&&sx<left+171)r(sx,y,1,7,'#b89167');const xx=sx+9;if(xx>left+3&&xx<left+156)r(xx,y+4+(j%2),7,1,'#c0996c');}
      }
      r(left+1,top+1,173,4,'#936f4c');r(left+3,top+2,170,1,'#c29b68');r(left+2,38,171,4,'#946e4d');r(left+3,39,169,1,'#ae8557');
      for(const post of [left+2,left+166]){r(post,top+2,5,29,'#856c4d');r(post+1,top+3,1,26,'#bf975e');}
      art().windowBox(p,x+11,21,18,11);r(x+10,20,3,10,'#859476');r(x+27,20,3,10,'#899477');
      // Raised reading nook, complete with three shallow walkable steps.
      r(x-74,46,44,25,'#946f51');r(x-73,45,43,23,'#d8ba89');
      for(let yy=49;yy<68;yy+=5)r(x-73,yy,43,1,'#c4a073');
      for(let j=0;j<3;j++){r(x-48,69+j*2,18+j*2,2,j%2?'#bd986d':'#d7b487');}
      r(x-73,67,24,3,'#ac8661');r(x-62,57,19,7,'#9e786d');r(x-60,58,15,5,'#c7997c');
      // Flatwoven diamond rug.
      r(x-23,93,48,35,'#b38c68');r(x-24,91,48,35,'#91635b');r(x-22,93,44,31,'#ce9b77');r(x-20,95,40,27,'#6c8580');
      for(let dx=-15;dx<=15;dx+=15){f([[x+dx-6,108],[x+dx,101],[x+dx+6,108],[x+dx,115]],'#dac399');f([[x+dx-3,108],[x+dx,104],[x+dx+3,108],[x+dx,112]],'#ae7c65');}
      for(let k=-22;k<23;k+=4){r(x+k,89,1,2,'#e0c495');r(x+k,126,1,2,'#d1b58b');}
      for(const o of roomObjects(i))drawables.push({y:o.y,draw:()=>stamp(d,o.key,o.x,o.y)});
      if(i===0){
        r(x-16,143,32,9,'#98785b');r(x-14,144,28,6,'#b39976');
        r(x-12,151,24,8,'#5c6050');r(x-10,153,20,2,'#b1966e');r(x-9,156,19,2,'#9b8466');
        // A small brass handset marker makes the wall phone readable at arm’s length.
        f([[x+47,92],[x+49,90],[x+50,92],[x+53,94],[x+56,92],[x+58,94],[x+55,97],[x+52,96]],'#5c715e');
      }
      if(i>0)r(left-3,75,7,35,'#c8a375');
      for(const y of [146,151]){r(left+2,y,2,4,'#6b5743');r(left+170,y,2,4,'#6b5743');}
      e(x+52,116,7,1,'#b89870');
    }
  }
  function personSprite(person,rear=false){
    const id=String(person.id||'self')+(rear?':rear':':front');if(actorSprites.has(id))return actorSprites.get(id);
    let sprite;
    if(typeof cfg.sprite==='function')sprite=cfg.sprite(person,rear?'up':'down');
    if(!sprite){
      const appearance=typeof appearanceFor==='function'?appearanceFor(person):person.appearance||{};
      const age=typeof currentAge==='function'?currentAge(person):null;
      sprite=window.AvatarMaker.worldSprite(appearance,Number(person.avatar)||0,age,rear?'up':'down');
    }
    if(actorSprites.size>180)actorSprites.clear();actorSprites.set(id,sprite);return sprite;
  }
  function character(d,p,person,x,y,left,walking,phase,self=false){
    const src=personSprite(person,self&&player.face==='up');if(!src)return;
    x=Math.round(x);y=Math.round(y);
    if(scene==='outside')shadow(p,x,y,6);else p.ellipse(x,y,6,2,'#ad8a67');
    d.save();d.translate(x,y);if(left)d.scale(-1,1);
    const bob=walking&&Math.sin(phase*16)>0?1:0;
    d.drawImage(src,0,0,48,54,-12,-31-bob,24,27);
    d.drawImage(src,0,54,24,10,-12,-4-bob,12,5+(walking?bob:0));
    d.drawImage(src,24,54,24,10,0,-4-bob,12,5);
    d.restore();
    if(self){
      // Two soft ochre flecks underfoot distinguish the controlled character in a crowd.
      p.rect(x-8,y+1,2,1,scene==='outside'?'#cfbd81':'#e0ba81');
      p.rect(x+7,y+1,2,1,scene==='outside'?'#cfbd81':'#e0ba81');
    }
  }
  function activity(p,a){
    if(a.walking)return;
    const x=Math.round(a.x),y=Math.round(a.y),{rect:r,poly:f}=p;
    if(a.child||a.seat===0){
      const h=a.child?10:13;
      f([[x-5,y-h],[x-1,y-h+1],[x,y-h+2],[x+5,y-h],[x+4,y-h+4],[x,y-h+5],[x-5,y-h+4]],'#8d6455');
      r(x-4,y-h,3,2,'#e4c997');r(x+1,y-h+1,3,2,'#f0d6a5');
    }else if(a.seat%2===0){
      r(x-6,y-12,4,3,'#b47757');r(x-6,y-12,4,1,'#f0d7a6');r(x-7,y-11,1,1,'#bb9269');
      if(Math.floor(clock)%3===0)r(x-5,y-15,1,2,'#dacda5');
    }else{
      r(x+2,y-12,4,3,'#b99369');r(x+3,y-14,1,3,'#688355');r(x+4,y-15,2,2,'#8c9e62');
    }
  }
  function nameTags(){
    const visible=new Set();
    if(scene==='inside')for(const a of actors){
      if(a.x<camera.x-5||a.x>camera.x+width+5||a.y<camera.y+6||a.y>camera.y+height+18)continue;
      visible.add(a.id);
      let label=ui.nameTags.get(a.id);
      if(!label){
        label=button('','Walk to '+(a.person.name||'family member'),'farm-name-tag');label.removeAttribute('id');
        label.addEventListener('click',()=>{if(!available())return;const live=actors.find(t=>t.id===a.id);if(live)approach(live,live);});
        ui.labels.append(label);ui.nameTags.set(a.id,label);
      }
      const name=a.person.name||'Family';
      if(label.textContent!==name){label.textContent=name;label.setAttribute('aria-label','Walk to '+name);}
      const left=(clamp(a.x-camera.x,13,width-13)/width*100).toFixed(2)+'%',top=((a.y-camera.y-(a.child?26:34))/height*100).toFixed(2)+'%';
      if(label.style.left!==left)label.style.left=left;if(label.style.top!==top)label.style.top=top;
    }
    for(const [id,label] of ui.nameTags)if(!visible.has(id)){label.remove();ui.nameTags.delete(id);}
  }
  function paint(){
    if(!playing||!ui||width<=0)return;
    const d=ui.d;d.save();d.imageSmoothingEnabled=false;d.translate(-camera.x,-camera.y);
    const p=art().brush(d),sprites=[];
    if(scene==='outside')landscape(d,p,sprites);else room(d,p,sprites);
    for(const a of actors){
      if(a.x<camera.x-20||a.x>camera.x+width+20)continue;
      sprites.push({y:a.y,draw:()=>{character(d,p,a.person,a.x,a.y,a.left,a.walking,clock+a.seed%11);activity(p,a);}});
    }
    sprites.push({y:player.y,draw:()=>character(d,p,model.profile,player.x,player.y,player.face==='left',moving,walkClock,true)});
    sprites.sort((a,b)=>a.y-b.y);for(const s of sprites)s.draw();
    const marker=selected||near;
    if(marker&&marker.kind!=='exit'){
      const x=Math.round(marker.x),y=Math.round(marker.y)-(marker.kind==='person'?35:marker.kind==='phone'?30:59);
      p.poly([[x-3,y],[x+4,y],[x,y+5]],'#725638');p.poly([[x-2,y],[x+3,y],[x,y+3]],'#ffe29a');
    }
    d.restore();nameTags();
  }
  function inspect(){
    const entry=t=>t?{kind:t.kind,id:t.id,x:t.x,y:t.y}:null;
    return {scene,houseId,player:{...player},bounds:{...bounds},blocks:blocks.map(b=>({...b})),doors:doors.map(entry),actors:actors.map(entry),phone:entry(phone),exit:entry(exitPoint),near:entry(near),targets:targets().map(entry),camera:{...camera,w:width,h:height},width,height};
  }
  return {open,close,refresh,pause,back,inspect,isOpen:()=>playing};
})();
