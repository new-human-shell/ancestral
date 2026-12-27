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
  let ui,cfg,model,camera={x:0,y:0},player={x:0,y:129,face:'down',walking:false,stride:0},scene='outside',houseId=null;
  let playing=false,paused=false,last=0,frameRequest=0,clock=0,moving=false,lastPaint=0;
  let route=[],destination=null,replanAt=0,failedPlans=0,lastHint='',statusMessage='',statusUntil=0,gateUntil=0,previousWorld='';
  let padPointer=null,held=new Map(),actors=[],doors=[],phone=null,exitPoint=null,near=null;
  let moveX=0,moveY=0;
  let width=190,height=218,pixelScale=2,resizeWatch,actorSprites=new Map(),terrain=new Map();
  let currentHouse=null,bounds,blocks=[],solidColumns=new Map(),residentsByWing=[],returnSpot=null,selected=null;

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
      b.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType&&available()){walk(...directions[dir],5);paint();}});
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
      const synthetic=!e.detail&&!e.pointerType;
      if(available()&&(synthetic||e.pointerType==='mouse'||performance.now()-lastRelease>500))onPress();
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
    const reach=parseFloat(getComputedStyle(ui.pad).getPropertyValue('--pad-reach'));
    if(!available()||x< -reach||y< -reach||x>box.width+reach||y>box.height+reach){releasePad();return;}
    const dx=x-box.width/2,dy=y-box.height/2,key='p'+e.pointerId;
    if(Math.hypot(dx,dy)<box.width*.14){end(key);return;}
    // Eight equal sectors. Each diagonal presses both neighboring arrows.
    const threshold=Math.SQRT2-1; // tan(22.5°)
    const vx=Math.abs(dx)<Math.abs(dy)*threshold?0:Math.sign(dx);
    const vy=Math.abs(dy)<Math.abs(dx)*threshold?0:Math.sign(dy);
    const old=held.get(key);
    if(!old||old[0]!==vx||old[1]!==vy)begin(key,[vx,vy]);
  }
  function clearInput(){releasePad();held.clear();selected=null;route=[];destination=null;moving=false;player.walking=false;player.stride=0;updatePad();}
  function begin(key,vector){selected=null;held.delete(key);held.set(key,vector);route=[];destination=null;updatePad();}
  function end(key){held.delete(key);updatePad();}
  function updatePad(){
    // A newer opposing key wins on its axis until released.
    moveX=moveY=0;
    for(const [x,y] of held.values()){if(x)moveX=x;if(y)moveY=y;}
    if(!ui)return;
    ui.pad.querySelectorAll('[data-dir]').forEach(el=>{
      const [x,y]=directions[el.dataset.dir];
      el.classList.toggle('pressed',x*moveX+y*moveY>0);
    });
  }
  function keydown(e){
    if(!available()||e.ctrlKey||e.metaKey||e.altKey)return;
    const dir=keys[e.key];
    if(dir){e.preventDefault();if(!e.repeat)begin(e.code||e.key,directions[dir]);return;}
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
    // Keep at least a two-pixel view of each character pixel on compact phones.
    pixelScale=clamp(Math.floor(Math.min(box.width/160,box.height/156)),1,4);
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
    if(previousWorld!==world){scene='outside';houseId=null;player={x:0,y:129,face:'down',walking:false,stride:0};returnSpot=null;}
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
  // Ground contact, in art pixels relative to each stamp's (center,feet) anchor.
  // Roofs, tree crowns and tabletops can overlap a person standing behind them.
  const foundations={
    cottage:[-44,-38,86,32],tree:[-4,-9,8,6],pine:[-3,-8,6,6],
    rock:[-9,-7,17,6],well:[-11,-11,22,9],fence:[-22,-6,44,6],
    squash:[-14,-13,28,12],sunflowers:[-13,-6,26,6],bin:[-8,-10,16,9],hay:[-14,-15,29,14],
    planter:[-16,-13,32,13],pot:[-4,-7,8,7],sign:[-2,-2,5,5],
    bed:[-11,-23,22,24],table:[-15,-14,30,13],shelf:[-14,-9,28,10],
    stove:[-14,-16,28,17],phone:[-8,-8,16,9],chair:[-9,-10,18,10],basket:[-7,-6,14,6]
  };
  const shore=[[78,178],[87,170],[104,165],[123,166],[139,159],[161,160],[177,175],
    [183,194],[177,218],[147,225],[123,219],[99,216],[83,207],[76,197]];
  const yard=[
    ['well',72,128],['fence',-75,147],['planter',-59,133],['planter',-92,133],
    ['rock',81,152,1],['rock',-40,174],['tree',-84,81],['pot',40,110],
    ['tree',-94,198,2],['tree',-104,222,1],['rock',-83,214,1],
    ['tree',68,237,1],['tree',46,250],['fence',-46,243],
    ['squash',-53,203],['squash',-18,203],['sunflowers',-29,219],['bin',-72,164],['hay',105,98]
  ];
  function roomObjects(i){
    const x=i*roomW;
    return [
      {key:'bed',x:x-62,y:61},{key:'shelf',x:x-16,y:43},{key:'stove',x:x+50,y:46},
      {key:'pot',x:x-72,y:88},{key:'table',x:x-37,y:103},
      {key:'chair',x:x+61,y:76},{key:'basket',x:x+67,y:139},
      ...(i===0?[{key:'phone',x:x+53,y:111}]:[])
    ];
  }
  function addBlock(key,x,y,w,h){
    const block={key,x,y,w,h};
    blocks.push(block);
    for(let n=Math.floor(x/64);n<=Math.floor((x+w)/64);n++){
      if(!solidColumns.has(n))solidColumns.set(n,[]);
      solidColumns.get(n).push(block);
    }
  }
  function addProp(key,x,y){
    const [dx,dy,w,h]=foundations[key];
    addBlock(key,x+dx,y+dy,w,h);
  }
  function addWater(){
    // Scan the same outline used by the painter, leaving the curving banks walkable.
    const water=shore.map(([x,y])=>[x+2,Math.round(194+(y-194)*.81)]);
    for(let y=162;y<225;y+=2){
      const xs=[];
      for(let i=0;i<water.length;i++){
        const [ax,ay]=water[i],[bx,by]=water[(i+1)%water.length],scan=y+1;
        if((ay>scan)!==(by>scan))xs.push(ax+(scan-ay)*(bx-ax)/(by-ay));
      }
      xs.sort((a,b)=>a-b);
      for(let i=1;i<xs.length;i+=2)addBlock('water',xs[i-1],y,xs[i]-xs[i-1],2);
    }
  }
  function rebuild(){
    currentHouse=model.houses.find(h=>h.id===houseId)||null;
    if(scene==='inside'&&!currentHouse){scene='outside';houseId=null;Object.assign(player,{x:0,y:129});}
    doors=model.houses.map((h,i)=>({kind:'door',id:h.id,x:-i*spacing,y:doorY,index:i}));
    blocks=[];solidColumns.clear();actors=[];residentsByWing=[];phone=null;exitPoint=null;
    if(scene==='outside'){
      bounds={x:-(model.houses.length-1)*spacing-119,y:43,w:(model.houses.length-1)*spacing+258,h:179};
      for(const d of doors){
        addProp('cottage',d.x+3,110);
        for(const [key,dx,y] of yard)addProp(key,d.x+dx,y);
        if(d.index<doors.length-1)addProp('sign',d.x-57,158);
      }
      for(let n=Math.floor(bounds.x/24)-1;n<=Math.ceil((bounds.x+bounds.w)/24);n++){
        addProp((n%5+5)%5===1?'pine':'tree',n*24+art().noise(n,4)%12,38+art().noise(n,3)%9);
      }
      addWater();
    }else{
      const count=rooms();
      bounds={x:-84,y:42,w:168+(count-1)*roomW,h:112};
      for(let i=0;i<count;i++){
        for(const o of roomObjects(i))addProp(o.key,o.x,o.y);
        if(i>0){
          const seam=i*roomW-90;
          addBlock('partition',seam,42,5,33);
          addBlock('partition',seam,110,5,44);
        }
      }
      phone={kind:'phone',id:'phone',x:53,y:119};exitPoint={kind:'exit',id:'exit',x:0,y:150};
      const seats=new Set(),spots=[[-51,65],[-22,83],[23,80],[30,108],[-20,120],[-51,130]];
      (currentHouse.residents||[]).forEach((p,i)=>{
        const wing=Math.floor(i/6),start=isChild(p)?0:1;let seat=start;
        while(seats.has(wing+':'+seat))seat=(seat+1)%6;
        seats.add(wing+':'+seat);
        const [sx,sy]=spots[seat],x=wing*roomW+sx,y=sy;
        const seed=hash(p.id),child=isChild(p),species=p.pet?.species;
        const a={kind:'person',id:p.id,person:p,x,y,anchor:{x,y},seat,child,species,face:'down',walking:false,stride:0,
          nextStop:1,rest:(seed%35)/10,speed:species==='rabbit'?18:species?15:child?11:8+(seed%3)};
        actors.push(a);
        (residentsByWing[wing] ||= []).push(a);
      });
    }
    placePlayer();
    route=[];destination=null;player.walking=false;player.stride=0;moving=false;
    selected=null;updateNear();centerCamera();updateHud();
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
  function facing(dx,dy){
    return Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
  }
  function animate(who,distance){
    who.walking=distance>.001;
    who.stride=who.walking?who.stride+distance:0;
  }
  function updateActors(dt){
    // Residents walk a short circuit around their activity station, pausing at each corner.
    for(const a of actors){
      if(a.rest>0){a.rest-=dt;animate(a,0);continue;}
      const dx=[12,11,-10,-9,11,-9][a.seat],dy=[9,-9,-11,10,9,-10][a.seat];
      const x=a.anchor.x+([1,2].includes(a.nextStop)?dx:0);
      const y=a.anchor.y+(a.nextStop>=2?dy:0);
      const step=travel(a,x,y,a.speed*dt);
      animate(a,step);
      if(dist(a,{x,y})<.01||step<.001){
        // If another person occupies this leg, wait and try the next corner.
        a.nextStop=(a.nextStop+1)%4;
        a.rest=(a.nextStop===1?3+a.seat*.45:.7+a.seat*.12)*(a.species?0.7:1);
      }
    }
  }
  function targets(){return scene==='outside'?doors:[...actors,phone,exitPoint].filter(Boolean);}
  function updateNear(){
    let best=null,score=Infinity;
    for(const t of targets()){
      const d=dist(player,t);
      if(d<score&&reachable(player,t)){best=t;score=d;}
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
    if(selected||destination||held.size){clearInput();note('Stopped.');}
    else if(scene==='inside')leave();
    else note('You’re on the farm.');
  }
  function act(){
    if(!available())return;updateNear();
    if(!near){note(scene==='outside'?'Walk to a doorstep to enter.':'Walk up to someone, the phone, or the door.');return;}
    interact(near);
  }
  function interact(t){
    if(t.kind==='door')enter(t.id);
    else if(t.kind==='exit')leave();
    else if(t.kind==='phone')invoke('phone');
    else if(t.kind==='person'){
      if(dist(player,t)>.01){player.face=facing(t.x-player.x,t.y-player.y);t.face=facing(player.x-t.x,player.y-t.y);}
      invoke('talk',t.person);
    }
  }
  function updateHud(){
    if(!ui||!model)return;
    const location=scene==='outside'?'Homestead lane':currentHouse?.name||'Home';
    if(ui.place.textContent!==location)ui.place.textContent=location;
    let name='Look',hint='';
    if(selected){name='Walk to';hint=destinationName(selected);}
    else if(near){
      name={door:'Enter',exit:'Leave',person:near.species?'Greet':'Talk',phone:'Use phone'}[near.kind];
      hint=destinationName(near);
    }
    const label=hint?name+' · '+hint:name;
    if(ui.action.getAttribute('aria-label')!==label){ui.action.setAttribute('aria-label',label);ui.action.title=label;}
    const caption=statusMessage&&clock<statusUntil?statusMessage:hint?'A  '+label:'';
    if(caption!==lastHint){ui.context.textContent=caption;ui.context.hidden=!caption;lastHint=caption;}
  }
  function groundClear(x,y,rx,ry){
    if(x-rx<bounds.x||x+rx>bounds.x+bounds.w||y-ry<bounds.y||y+ry>bounds.y+bounds.h)return false;
    for(let n=Math.floor((x-rx)/64);n<=Math.floor((x+rx)/64);n++){
      for(const b of solidColumns.get(n)||[]){
        if(x+rx>b.x&&x-rx<b.x+b.w&&y+ry>b.y&&y-ry<b.y+b.h)return false;
      }
    }
    return true;
  }
  function footWidth(who){
    if(who.species==='rabbit')return 2;
    if(who.species==='cat'||who.child)return 3;
    return 4;
  }
  function passable(x,y,who=player){
    const rx=footWidth(who),ry=2;
    if(!groundClear(x,y,rx,ry))return false;
    if(scene!=='inside')return true;
    const overlaps=a=>a!==who&&Math.abs(a.x-x)<rx+footWidth(a)&&Math.abs(a.y-y)<ry+2;
    if(who!==player&&overlaps(player))return false;
    const wing=Math.floor((x+roomW/2)/roomW);
    for(let i=Math.max(0,wing-1);i<=Math.min(residentsByWing.length-1,wing+1);i++){
      if(residentsByWing[i]?.some(overlaps))return false;
    }
    return true;
  }
  function placePlayer(){
    player.x=clamp(player.x,bounds.x+4,bounds.x+bounds.w-4);
    player.y=clamp(player.y,bounds.y+2,bounds.y+bounds.h-2);
    if(passable(player.x,player.y))return;
    // A settings edit can remove a wing or put a resident at the current position.
    const x=player.x,y=player.y;
    for(let r=2;r<80;r+=2)for(let d=-r;d<=r;d+=2){
      for(const [dx,dy] of [[d,-r],[d,r],[-r,d],[r,d]]){
        if(passable(x+dx,y+dy)){player.x=x+dx;player.y=y+dy;return;}
      }
    }
    Object.assign(player,scene==='inside'?{x:0,y:135}:{x:0,y:129});
  }
  function reachable(from,to){
    const d=dist(from,to),radius=to.kind==='door'?23:to.kind==='exit'?13:18;
    if(d>radius)return false;
    // A nearby character or doorway across a wall is still out of reach.
    const n=Math.ceil(d/2);
    for(let i=1;i<n;i++){
      if(!groundClear(from.x+(to.x-from.x)*i/n,from.y+(to.y-from.y)*i/n,0,0))return false;
    }
    return true;
  }
  function travel(who,x,y,budget,slide=false){
    const dx=x-who.x,dy=y-who.y,length=Math.hypot(dx,dy),amount=Math.min(length,budget);
    if(amount<=.0001)return 0;
    who.face=facing(dx,dy);
    // Substeps share the same footprint for held input, routed steps and moving residents.
    const n=Math.ceil(amount),sx=dx/length*amount/n,sy=dy/length*amount/n;
    let walked=0;
    for(let step=0;step<n;step++){
      if(passable(who.x+sx,who.y+sy,who)){
        who.x+=sx;who.y+=sy;walked+=amount/n;
      }else if(slide&&passable(who.x+sx,who.y,who)){
        who.x+=sx;walked+=Math.abs(sx);
      }else if(slide&&passable(who.x,who.y+sy,who)){
        who.y+=sy;walked+=Math.abs(sy);
      }else break;
    }
    return walked;
  }
  function walk(dx,dy,amount){
    const diagonal=dx!==0&&dy!==0,step=diagonal?amount*Math.SQRT1_2:amount;
    const x=player.x+dx*step,y=player.y+dy*step;
    if(clock>gateUntil&&scene==='outside'&&dy<0&&y<=doorY-2&&player.y>=doorY-5){
      const door=doors.find(t=>Math.abs(t.x-x)<8);if(door){enter(door.id);return 0;}
    }else if(clock>gateUntil&&scene==='inside'&&dy>0&&y>=149&&Math.abs(x)<10){leave();return 0;}
    const distance=travel(player,x,y,amount,diagonal);
    // Use the input signs to keep the four-frame facing stable on diagonals.
    player.face=facing(dx,dy);
    return distance;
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
      clock+=dt;updateActors(dt);
      const distance=held.size?walk(moveX,moveY,dt*speed):followRoute(dt*speed);
      animate(player,distance);moving=player.walking;
      updateNear();centerCamera();
      if(now-lastPaint>(scene==='outside'&&!moving?140:40)||moving||held.size){updateHud();paint();lastPaint=now;}
    }else if(held.size||destination)clearInput();
    frameRequest=requestAnimationFrame(tick);
  }
  // Four-neighbor search on the same foot grid as manual walking. Anchor it to the player's
  // exact position so the first edge never jumps across a nearby corner.
  function pathTo(to,target){
    const step=4;
    const x0=Math.floor((Math.max(bounds.x,Math.min(player.x,to.x)-66)-player.x)/step);
    const y0=Math.floor((Math.max(bounds.y,Math.min(player.y,to.y)-66)-player.y)/step);
    const cols=Math.ceil((Math.min(bounds.x+bounds.w,Math.max(player.x,to.x)+66)-player.x)/step)-x0+1;
    const rows=Math.ceil((Math.min(bounds.y+bounds.h,Math.max(player.y,to.y)+66)-player.y)/step)-y0+1;
    if(cols<1||rows<1)return [];
    const pos=i=>({x:player.x+(x0+i%cols)*step,y:player.y+(y0+Math.floor(i/cols))*step});
    const start=-x0-y0*cols;
    const prev=new Int32Array(rows*cols).fill(-2),queue=new Int32Array(rows*cols);
    let head=0,tail=1,best=start,bestD=Infinity;
    queue[0]=start;prev[start]=-1;
    while(head<tail){
      const i=queue[head++],p=pos(i),d=dist(p,to);
      if(d<bestD){best=i;bestD=d;}
      if(target?reachable(p,target):d<=step*.72){best=i;break;}
      for(const offset of [-1,1,-cols,cols]){
        if((offset===1&&i%cols===cols-1)||(offset===-1&&i%cols===0))continue;
        const j=i+offset;if(j<0||j>=prev.length||prev[j]!==-2)continue;
        const n=pos(j);if(!passable(n.x,n.y))continue;
        prev[j]=i;queue[tail++]=j;
      }
    }
    if(best===start||(target?!reachable(pos(best),target):dist(pos(best),to)>16))return [];
    const out=[];let direction;
    for(let i=best;i!==start;i=prev[i]){
      const edge=i-prev[i];if(edge!==direction)out.push(pos(i));direction=edge;
    }
    return out.reverse();
  }
  function nextLeg(){
    const {hit,point}=destination,to=hit||point,dx=to.x-player.x;
    // Any size family can follow the main lane, without allocating a grid for the whole map.
    const distant=Math.abs(dx)>spacing*1.5;
    destination.intermediate=distant;
    const goal=distant?{x:player.x+Math.sign(dx)*spacing,y:scene==='outside'?153:91}:to;
    route=pathTo(goal,distant?null:hit);
    return route.length>0;
  }
  function followRoute(budget){
    if(!destination)return 0;
    const {hit}=destination;
    if(hit&&reachable(player,hit)){destination=null;route=[];interact(hit);return 0;}
    if(!route.length){
      if(clock<replanAt)return 0;
      if(!nextLeg()){
        if(!hit||++failedPlans>=3){destination=null;if(hit)note('Walk a little closer to '+destinationName(hit)+'.');}
        replanAt=clock+.4;return 0;
      }
    }
    let distance=0;
    while(route.length&&budget-distance>.001){
      const q=route[0],travelled=travel(player,q.x,q.y,budget-distance);
      distance+=travelled;
      if(dist(player,q)<.01){route.shift();continue;}
      if(travelled===0){route=[];replanAt=clock+.1;}
      break;
    }
    if(!hit&&!route.length&&!destination.intermediate&&replanAt<=clock)destination=null;
    return distance;
  }
  function tapWorld(e){
    if(!available()||e.button!==0)return;
    e.preventDefault();ui.canvas.focus({preventScroll:true});
    const rect=ui.canvas.getBoundingClientRect(),p={x:(e.clientX-rect.left)*width/rect.width+camera.x,y:(e.clientY-rect.top)*height/rect.height+camera.y};
    let hit=null;
    for(const t of targets().slice().sort((a,b)=>b.y-a.y)){
      const door=t.kind==='door',w=door?49:t.kind==='exit'?16:12,h=door?82:30;
      if(Math.abs(t.x-p.x)<=w&&p.y<=t.y+3&&p.y>=t.y-h){hit=t;break;}
    }
    approach(hit,p);
  }
  function approach(hit,p){
    ui.canvas.focus({preventScroll:true});
    clearInput();
    if(hit&&reachable(player,hit)){interact(hit);return;}
    destination={hit,point:p};failedPlans=0;replanAt=0;
  }
  function tile(cx,cy){
    const cacheKey=cx+','+cy;if(terrain.has(cacheKey))return terrain.get(cacheKey);
    const t=document.createElement('canvas');t.width=t.height=64;const d=t.getContext('2d'),p=art().brush(d),{rect:r,ellipse:e}=p,N=art().noise;
    r(0,0,64,64,'#a9ba72');
    // Broken bands of sunlit clover lend the meadow direction without making a tile grid.
    for(let i=0;i<4;i++){
      const x=N(cx,cy,i+119)%59,y=N(cy,cx,i+139)%56;
      p.poly([[x-12,y+3],[x-4,y],[x+8,y],[x+18,y+4],[x+6,y+7],[x-8,y+6]],i%2?'#b1bf75':'#9faf6c');
      for(let k=0;k<4;k++){const q=x-7+k*5,h=y+2+(k%2);r(q,h,3,1,'#bdc87a');r(q-1,h+1,2,1,'#9cab68');}
    }
    for(let i=0;i<32;i++){
      const x=N(cx,cy,i)%68-2,y=N(cx,cy,i+65)%67-1;
      e(x,y,3+N(i,cx,cy)%7,1+(i%3),['#a7b670','#afbc76','#a3b36b','#adba73'][i%4]);
    }
    for(let i=0;i<57;i++){
      const x=N(i,cx,cy)%64,y=N(cy,i,cx+10)%64;
      if(i%4===0){r(x,y,1,2,'#72915b');r(x+1,y+1,2,1,'#829d5b');r(x+2,y-1,1,2,'#bace78');
        if(i%8===0){r(x+3,y-2,2,1,'#dfcd84');r(x-2,y-1,1,1,'#859b5e');}}
      else r(x,y,1+i%3,1,i%3?'#b4c17a':'#97ab66');
    }
    if(N(cx,cy)%3!==0){
      const x=N(cy,cx)%54+3,y=N(cx,cy)%47+8;
      for(let k=0;k<4;k++){const xx=x+N(k,cy)%10-4,yy=y+N(cx,k)%7-2;r(xx,yy,1,3,'#708c59');r(xx-1,yy,3,1,k%3?'#ebdc9f':'#bd8391');r(xx,yy-1,1,1,'#e0bb70');}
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
      r(x,y-5,1,12,'#d5bf87');
      if(N(x>>3,22)%4!==0){r(x,y-4+(x>>5&1),1,1,'#c6ae77');r(x,y+5,1,1,'#dec991');}
      if(N(x,11)%29===0){r(x,y+8,3,1,'#a8a06a');r(x+1,y+7,2,1,'#cec087');}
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
    const edge=shore;
    f(edge,'#819668');f(edge.map(([x,y])=>[x+1,Math.round(194+(y-194)*.89)]),'#c4b380');
    f(edge.map(([x,y])=>[x+2,Math.round(194+(y-194)*.81)]),'#5f908b');
    f(edge.map(([x,y])=>[x+3,Math.round(194+(y-194)*.67)]),'#80b5aa');
    for(const [x,y] of [[92,186],[100,190],[163,196],[155,204]]){
      p.ellipse(x,y,3,1,'#658f76');r(x-2,y-1,4,1,'#a3bc85');r(x,y,2,1,'#83af95');
    }
    r(99,188,3,1,'#d29595');r(100,187,1,1,'#ead4b9');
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
    r(camera.x,camera.y,width,height,'#a1c4ba');
    grassArea(d);
    if(camera.y<48){
      r(camera.x,camera.y-1,width,Math.max(0,23-camera.y),'#b6cfc0');
      for(let n=Math.floor(camera.x/100)-1;n<=(camera.x+width)/100+1;n++){
        const x=n*100+12,y=-20+art().noise(n,5)%13;
        r(x,y+1,28,2,'#cbd4b9');r(x-2,y,25,2,'#eee4be');r(x+5,y-3,14,4,'#eee9ce');
        r(x+9,y-5,8,3,'#f1ead1');r(x+20,y-1,9,3,'#dfdfc4');r(x+28,y+1,6,1,'#cbd6bc');
      }
      ridge(p,6,30,13,'#a8b6ac',118);ridge(p,16,24,13,'#93ada0',10);
      // Irregular strips of far pasture and a little windpump on the west ridge.
      for(let n=Math.floor((camera.x-120)/135);n<=Math.ceil((camera.x+width)/135);n++){
        const x=n*135+20;
        p.poly([[x,18],[x+32,11],[x+61,12],[x+42,20]],'#b4b789');
        p.poly([[x+34,13],[x+44,10],[x+65,11],[x+58,13]],'#ccc395');
        for(let j=0;j<4;j++)r(x+8+j*8,16-(j%3),4,1,'#d4cba2');
        if(n%2===0){
          const sx=x+37;r(sx,5,1,12,'#849a88');r(sx-2,15,5,2,'#8d9b82');
          r(sx-4,5,9,1,'#e9dbaf');r(sx-1,2,1,8,'#e8d9ad');r(sx+1,7,2,1,'#b7b49b');
        }
      }
      ridge(p,25,15,10,'#719982',22);
      for(let n=Math.floor(camera.x/12)-1;n<=(camera.x+width)/12+1;n++){
        const x=n*12,y=20+art().noise(n,4)%5;e(x,y,9,7+(n&3),'#62886e');e(x-1,y-3,6,5,'#749478');
      }
      r(camera.x,26,width,2,'#8b9c70');r(camera.x,28,width,2,'#a0ac76');
    }
    lane(d,p);pond(p);
    for(let n=Math.floor(camera.x/24)-2;n<(camera.x+width)/24+2;n++){
      const x=n*24+art().noise(n,4)%12,y=38+art().noise(n,3)%9;
      const key=(n%5+5)%5===1?'pine':'tree';
      drawables.push({y,draw:()=>stamp(d,key,x,y,(Math.abs(n)+1)%3)});
    }
    function sprite(key,x,y,v=0){
      if(x+57<camera.x||x-57>camera.x+width)return;
      const box=foundations[key],depth=box?y+box[1]+box[3]:y;
      drawables.push({y:depth,draw:()=>{
        // Reveal the player briefly beneath a crown or roof while keeping the trunk solid.
        const span=key==='cottage'?48:key==='tree'?17:0;
        const obscured=span&&player.y<depth&&player.y>y-(key==='cottage'?90:42)&&Math.abs(player.x-x)<span;
        if(obscured)d.globalAlpha=.64;
        stamp(d,key,x,y,v);if(obscured)d.globalAlpha=1;
      }});
    }
    for(const h of visibleDoors()){
      sprite('cottage',h.x+3,110,h.index===0?0:1+(hash(h.id)%2));
      if(h.index<doors.length-1){
        // A west-pointing timber sign marks the path to the next family home.
        const sx=h.x-57,sy=158;
        drawables.push({y:sy,draw:()=>{
          r(sx-1,sy-6,3,10,'#796449');p.poly([[sx-10,sy-9],[sx-6,sy-12],[sx+8,sy-12],[sx+8,sy-6],[sx-6,sy-6]],'#806342');
          r(sx-6,sy-11,13,1,'#ddba78');r(sx-5,sy-9,8,1,'#e3c58b');
        }});
      }
      for(const [key,dx,y,v] of yard)sprite(key,h.x+dx,y,v??(key==='tree'?h.index%3:0));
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
      // Cutaway roof: a small loft with exposed rafters sits above the walkable room.
      f([[left-5,top+3],[left+18,top-16],[left+68,top-34],[left+108,top-34],
         [left+154,top-17],[left+180,top+3]],'#484953');
      f([[left+2,top+1],[left+24,top-13],[left+69,top-30],[left+107,top-30],
         [left+151,top-13],[left+173,top+1]],'#826450');
      for(let j=0;j<6;j++){
        const ty=top-26+j*5,side=60-j*10;
        r(left+side,ty,175-2*side,2,j%2?'#906e56':'#997657');
        r(left+side+1,ty+2,172-2*side,1,'#725c50');
      }
      for(const xx of [left+47,left+85,left+124]){
        const yy=xx===left+85?top-30:top-22;
        r(xx,yy,4,top-yy,'#61524b');r(xx+1,yy,1,top-yy,'#ae865e');
      }
      f([[left,top],[left+65,top-31],[left+110,top-31],[left+175,top],
         [left+171,top+2],[left+109,top-28],[left+65,top-28],[left+4,top+2]],'#c59b6e');
      r(left+2,top-1,171,4,'#675248');r(left+4,top-1,168,1,'#c29261');
      // Arched loft window with leaded panes, plus jars and folded linens on the sill.
      r(x-8,top-19,16,15,'#5e524e');r(x-6,top-22,12,4,'#5e524e');
      r(x-6,top-18,12,12,'#709c98');r(x-5,top-20,10,3,'#98b9aa');r(x-5,top-16,4,4,'#b2c7ad');
      r(x-6,top-10,12,4,'#91a88a');r(x-1,top-20,2,15,'#dbb17b');
      r(x-6,top-13,12,2,'#d2aa76');r(x-9,top-5,18,2,'#dbb482');
      for(let k=0;k<3;k++){r(x-32+k*5,top-7,4,6,['#738e80','#b97c5c','#8f817d'][k]);r(x-31+k*5,top-8,2,1,'#d9b886');}
      r(x+23,top-5,15,4,'#80958a');r(x+25,top-7,13,2,'#c59c7d');
      r(left+3,top+5,175,150,'#293e3d');r(left,top,175,146,'#65524a');
      r(left+3,top+3,169,27,'#d1b481');
      for(let k=0;k<169;k+=7){r(left+4+k,top+5,1,22,'#bb9c71');r(left+6+k,top+7,1,2,'#e5c993');}
      for(let j=0;j<14;j++){
        const y=42+j*8;r(left+3,y,169,8,['#c99767','#d1a477','#cfa073','#d5a77a'][j%4]);
        r(left+3,y+7,169,1,'#a97f60');r(left+3,y,169,1,'#dfb384');
        for(let k=-1;k<5;k++){
          const sx=left+3+k*42+(j%2)*19;
          if(sx>left+3&&sx<left+171){r(sx,y,1,7,'#a57b5d');r(sx+1,y+1,1,5,'#dfb484');}
          if(sx+9>left+3&&sx+21<left+170){
            r(sx+9,y+4+(j%2),8,1,'#bc9069');r(sx+16,y+3+(j%2),4,1,'#c3976d');
            if((j+k)%3===0){r(sx+11,y+3,3,1,'#b88b65');r(sx+12,y+2,2,1,'#dfb482');}
          }
        }
      }
      // A woven wall hanging, dried herbs and a short rail of copper utensils.
      r(x-43,19,17,2,'#89684f');r(x-42,21,11,12,'#777f76');r(x-42,22,11,2,'#b49b7d');
      f([[x-41,28],[x-37,24],[x-33,28],[x-37,32]],'#dabd86');r(x-38,27,3,2,'#a16a5d');
      for(let k=0;k<4;k++)r(x-42+k*3,33,1,2,'#b89a75');
      r(x+30,23,10,1,'#8a7154');
      for(let k=0;k<3;k++){r(x+31+k*3,24,1,4,'#9c8d61');r(x+30+k*3,27,3,3,k%2?'#8e9c70':'#a39376');}

      r(left+1,top+1,173,4,'#936f4c');r(left+3,top+2,170,1,'#c29b68');r(left+2,38,171,4,'#946e4d');r(left+3,39,169,1,'#ae8557');
      for(const post of [left+2,left+166]){r(post,top+2,5,29,'#856c4d');r(post+1,top+3,1,26,'#bf975e');}
      art().windowBox(p,x+11,21,18,11);r(x+10,20,3,10,'#859476');r(x+27,20,3,10,'#899477');
      // Raised reading nook, complete with three shallow walkable steps.
      r(x-74,46,44,25,'#946f51');r(x-73,45,43,23,'#d8ba89');
      for(let yy=49;yy<68;yy+=5)r(x-73,yy,43,1,'#c4a073');
      for(let j=0;j<3;j++){r(x-48,69+j*2,18+j*2,2,j%2?'#bd986d':'#d7b487');}
      r(x-73,67,24,3,'#ac8661');r(x-62,57,19,7,'#9e786d');r(x-60,58,15,5,'#c7997c');
      // A handwoven runner: indigo border, ochre diamonds and little coral seed flowers.
      r(x-24,93,49,34,'#a47c5e');r(x-24,91,48,35,'#655966');r(x-23,92,46,33,'#b97767');
      r(x-21,94,42,29,'#dcc28d');r(x-20,95,40,27,'#627f79');
      for(let yy=97;yy<122;yy+=4)for(let xx=-19;xx<20;xx+=5)r(x+xx,yy+(xx%2),2,1,'#779186');
      for(let dx=-13;dx<=13;dx+=13){
        f([[x+dx-6,108],[x+dx,100],[x+dx+6,108],[x+dx,116]],'#ebcd91');
        f([[x+dx-4,108],[x+dx,103],[x+dx+4,108],[x+dx,113]],'#ac776c');
        r(x+dx-1,107,2,2,'#e5aa74');
      }
      for(let k=-22;k<23;k+=3){r(x+k,89,1,2,'#e8c996');r(x+k,126,1,2,'#dec28e');}
      for(const o of roomObjects(i))drawables.push({y:o.y,draw:()=>stamp(d,o.key,o.x,o.y)});
      if(i===0){
        r(x-16,143,32,9,'#98785b');r(x-14,144,28,6,'#b39976');
        r(x-11,144,22,6,'#92766a');r(x-10,145,20,1,'#c6a274');
        for(let mx=-9;mx<11;mx+=4)r(x+mx,147,2,1,'#d6b78b');
        r(x-12,151,24,8,'#5c6050');r(x-10,153,20,2,'#b1966e');r(x-9,156,19,2,'#9b8466');
        // A small brass handset marker makes the wall phone readable at arm’s length.
        f([[x+47,92],[x+49,90],[x+50,92],[x+53,94],[x+56,92],[x+58,94],[x+55,97],[x+52,96]],'#5c715e');
      }
      if(i>0){
        r(left-5,75,9,35,'#c8a375');
        for(let sy=79;sy<110;sy+=6){r(left-5,sy,9,1,'#a78060');r(left-5,sy+1,9,1,'#d7b184');}
      }
      for(const y of [146,151]){r(left+2,y,2,4,'#6b5743');r(left+170,y,2,4,'#6b5743');}
      e(x+52,116,7,1,'#b89870');
    }
  }
  function personSprite(person,face,pose){
    if(window.PetArt?.isPet(person))return PetArt.frame(person,face,pose);
    if(typeof cfg.sprite==='function'){
      const custom=cfg.sprite(person,face,pose);
      if(custom)return custom;
    }
    const id=String(person.id||'self');
    if(!actorSprites.has(id)){
      const appearance=typeof appearanceFor==='function'?appearanceFor(person):person.appearance||{};
      const age=typeof currentAge==='function'?currentAge(person):null;
      actorSprites.set(id,FarmSprites.create(appearance,Number(person.avatar)||0,age));
    }
    return actorSprites.get(id).frame(face,pose);
  }
  function character(d,p,person,actor,self=false){
    // Household circuits have shorter, slower steps than the player's outdoor stride.
    const pixelsPerFrame=self?6:2.5;
    const pose=actor.walking?1+Math.floor(actor.stride/pixelsPerFrame)%4:0;
    const src=personSprite(person,actor.face||'down',pose);
    if(!src)return;
    const x=Math.round(actor.x),y=Math.round(actor.y);
    if(scene==='outside')shadow(p,x,y,6);else p.ellipse(x,y,6,2,'#ad8a67');
    d.drawImage(src,x-12,y-31,24,32);
    if(self){
      p.rect(x-8,y+1,2,1,scene==='outside'?'#cfbd81':'#e0ba81');
      p.rect(x+7,y+1,2,1,scene==='outside'?'#cfbd81':'#e0ba81');
    }
  }
  // Follow the rendered proportions, including when the visual age is
  // different from the recorded age or family relationship.
  function headOffset(a){
    return actorSprites.get(String(a.id))?.headOffset??(a.child?4:0);
  }
  function activity(p,a){
    if(a.walking||a.species)return;
    const x=Math.round(a.x),y=Math.round(a.y)+headOffset(a),{rect:r,poly:f}=p;
    if(a.child||a.seat===0){
      const h=12;
      f([[x-5,y-h],[x-1,y-h+1],[x,y-h+2],[x+5,y-h],[x+4,y-h+4],[x,y-h+5],[x-5,y-h+4]],'#8d6455');
      r(x-4,y-h,3,2,'#e4c997');r(x+1,y-h+1,3,2,'#f0d6a5');
    }else if(a.seat%2===0){
      r(x-6,y-12,4,3,'#b47757');r(x-6,y-12,4,1,'#f0d7a6');r(x-7,y-11,1,1,'#bb9269');
      if(Math.floor(clock)%3===0)r(x-7,y-14,1,2,'#dacda5');
    }else{
      r(x+2,y-11,4,3,'#b99369');r(x+4,y-13,1,3,'#688355');r(x+5,y-14,2,2,'#8c9e62');
    }
  }
  function nameTags(){
    const visible=new Set();
    const nearby=scene==='inside'?actors.filter(a=>a.x>=camera.x-5&&a.x<=camera.x+width+5&&a.y>=camera.y+6&&a.y<=camera.y+height+18):[];
    const faces=nearby.map(a=>({x:a.x,y:a.y-(a.species?10:21-headOffset(a))}));
    if(nearby.length)faces.push({x:player.x,y:player.y-21+headOffset(model.profile)});
    for(const a of nearby){
      visible.add(a.id);
      let label=ui.nameTags.get(a.id);
      if(!label){
        label=button('','Walk to '+(a.person.name||'family member'),'farm-name-tag');label.removeAttribute('id');
        label.addEventListener('click',()=>{if(!available())return;const live=actors.find(t=>t.id===a.id);if(live)approach(live,live);});
        ui.labels.append(label);ui.nameTags.set(a.id,label);
      }
      const name=a.person.name||'Family';
      if(label.textContent!==name||label.mapWidth!==width||label.mapScale!==pixelScale){
        label.textContent=name;label.setAttribute('aria-label','Walk to '+name);
        label.mapWidth=width;label.mapScale=pixelScale;
        label.half=label.offsetWidth/(2*pixelScale)+1;label.rows=label.offsetHeight/pixelScale+1;
      }
      // Move a tag beside the head if its usual spot covers someone else's face.
      const half=label.half,rows=label.rows;
      const limit=x=>clamp(x,camera.x+half,camera.x+width-half);
      const above=a.y-(a.species?18:33-headOffset(a));
      const normal=[limit(a.x),above],offset=half+10,side=above+(a.species?8:12)+rows/2;
      const positions=[normal,[limit(a.x+offset),side],[limit(a.x-offset),side],[limit(a.x),a.y+rows+2]];
      const [x,y]=positions.find(([x,y])=>y-rows>=camera.y&&y<=camera.y+height&&
        !faces.some(f=>Math.abs(f.x-x)<half+9&&y>f.y-8&&y-rows<f.y+8))||normal;
      const left=((x-camera.x)/width*100).toFixed(2)+'%',top=((y-camera.y)/height*100).toFixed(2)+'%';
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
      sprites.push({y:a.y,draw:()=>{character(d,p,a.person,a);if(!window.PetArt?.isPet(a.person))activity(p,a);}});
    }
    sprites.push({y:player.y,draw:()=>character(d,p,model.profile,player,true)});
    sprites.sort((a,b)=>a.y-b.y);for(const s of sprites)s.draw();
    const marker=selected||near;
    if(marker&&marker.kind!=='exit'){
      const x=Math.round(marker.x),y=Math.round(marker.y)-(marker.kind==='person'?(marker.species?22:35):marker.kind==='phone'?30:59);
      p.poly([[x-3,y],[x+4,y],[x,y+5]],'#725638');p.poly([[x-2,y],[x+3,y],[x,y+3]],'#ffe29a');
    }
    d.restore();nameTags();
  }
  function inspect(){
    const entry=t=>t?{kind:t.kind,id:t.id,x:t.x,y:t.y,...(t.kind==='person'?{face:t.face,walking:t.walking,stride:t.stride,child:t.child,species:t.species}:{})}:null;
    return {scene,houseId,player:{...player},bounds:{...bounds},blocks:blocks.map(b=>({...b})),doors:doors.map(entry),actors:actors.map(entry),phone:entry(phone),exit:entry(exitPoint),near:entry(near),targets:targets().map(entry),camera:{...camera,w:width,h:height},width,height};
  }
  return {open,close,refresh,pause,back,inspect,isOpen:()=>playing};
})();
