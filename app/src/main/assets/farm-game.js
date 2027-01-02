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
  const weather=FarmWeather.create();
  let prayer=null;
  let seedBags=[],nextSeed;
  let ui,cfg,model,camera={x:0,y:0},player={x:0,y:129,face:'down',walking:false,stride:0},scene='outside',houseId=null;
  let playing=false,paused=false,last=0,frameRequest=0,clock=0,moving=false,lastPaint=0;
  let route=[],destination=null,replanAt=0,failedPlans=0,lastHint='',statusMessage='',statusUntil=0,gateUntil=0,previousWorld='';
  let padPointer=null,held=new Map(),actors=[],doors=[],signs=[],phone=null,exitPoint=null,near=null;
  let moveX=0,moveY=0,pendingStep=null;
  let width=190,height=218,pixelScale=2,toolInset=0,resizeWatch,actorSprites=new Map(),terrain=new Map();
  let zoom=1,fit=1,zoomTimer,detailFocus;
  const desktop=()=>!!window.FarmDesktop?.enabled;
  const roomZoom=()=>['parents','parents-up','parents-loft','parents-yard'].includes(area)?3.5:desktop()?2:1;
  let currentHouse=null,bounds,blocks=[],solidColumns=new Map(),residentsByWing=[],returnSpot=null,selected=null;

  let map=null,area=null,time=null,nextTime=0,sitting=null,yardMap=null,banks=[],materials=null,garden=null,yardEntrance=null;
  function element(tag,cls,text){
    const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;
  }
  function button(id,label,cls){
    const btn=element('button',cls);btn.id=id;btn.type='button';btn.setAttribute('aria-label',label);return btn;
  }
  function build(){
    const root=element('section','farm-shell');root.id='farm-game';root.hidden=true;root.setAttribute('aria-label','Ancestral farm');
    const head=element('div','farm-head'),brand=element('div','farm-brand'),mark=element('img','farm-mark');
    mark.src=FarmIcons.current();mark.alt='';
    const names=element('div','farm-names'),title=element('strong','','Ancestral'),place=element('span','farm-place');place.id='farm-place';
    const translate=button('farm-translate','Translate with AI','pyongyang-translate');
    translate.hidden=true;translate.textContent='Translate with AI';
    translate.onclick=()=>{
      if(!available()||!map?.pyongyangStep)return;
      clearInput();
      FarmPyongyangText.signs(map,area,ui.context.hidden?'':ui.context.textContent);
    };
    names.append(title,translate,place);brand.append(mark,names);
    const settings=button('farm-settings','Settings','farm-settings');settings.append(element('span','farm-gear'),element('span','','Settings'));
    window.FarmUpdates?.badge(settings);
    settings.addEventListener('click',()=>FarmKit.open());const watch=button('farm-clock','Farm clock','farm-clock-btn');
    const clockFace=element('span'),clockNote=element('small');
    watch.append(clockFace,clockNote);
    const present=button('farm-now','Find a power outlet at Panera','farm-now');
    present.hidden=true;present.textContent='Outlet';present.onclick=()=>{if(available())FarmVoid.outlet();};
    const chart=button('farm-chart','Pocket map','farm-chart');
    chart.append(element('span','chart-fold'),element('span','','Map'));
    chart.onclick=()=>{if(available()){clearInput();FarmOverworld.open();}};
    watch.onclick=()=>invoke('watch');head.append(brand,chart,watch,present,settings);
    const stage=element('div','farm-stage'),canvas=element('canvas','farm-canvas');canvas.id='farm-canvas';canvas.tabIndex=0;
    canvas.setAttribute('aria-label','Farm. Use arrow keys or the direction pad to walk. Press Enter or the action button to interact.');
    const labels=element('div','farm-labels');
    const context=element('div','farm-context');context.id='farm-context';context.setAttribute('aria-live','polite');context.setAttribute('aria-atomic','true');
    const prompt=element('span','farm-prompt');
    const choices=element('div','night-choices');
    choices.hidden=true;
    for(const [id,label,action] of [['stay-awake','Stay awake',()=>FarmOutings.tv()],['lights-out','Get the girls to sleep',lightsOut]]){
      const choice=button('farm-'+id,label,'');
      choice.textContent=label;
      choice.onclick=()=>{if(available()&&sitting?.kind==='bed'&&!sitting.asleep)action();};
      choices.append(choice);
    }
    const era=button('farm-era','Switch calendar','farm-era');
    era.addEventListener('click',()=>{FarmFamilyHistory.toggle();updateHud();});
    const lens=button('farm-zoom','Zoom out to see the whole area','farm-zoom');
    const level=element('span','','100%'),marker=element('div','farm-player-pin');
    marker.hidden=true;labels.append(marker);
    lens.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path fill="#ffe9ad" d="M4 1h5v1h2v2h1v5h-1v1h1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1h-1v-1H9v1H4v-1H2V9H1V4h1V2h2z"/><path fill="#3a6366" d="M4 3h5v1h1v5H9v1H4V9H3V4h1z"/><path fill="white" d="M4 6h5v1H4z"/><path class="zoom-in" fill="white" d="M6 4h1v5H6z"/></svg>';
    lens.append(level);
    const lookAround=button('farm-look-around','Look around the room','farm-look-around');
    lookAround.hidden=true;lookAround.title='Look around the room (V)';
    lookAround.innerHTML='<svg viewBox="0 0 24 16" aria-hidden="true" shape-rendering="crispEdges"><path fill="#f9d793" d="M0 8l7-6h10l7 6-7 6H7z"/><path fill="#fff6d9" d="M3 8l5-5h8l5 5-5 5H8z"/><circle cx="12" cy="8" r="5" fill="#398283"/><circle cx="12" cy="8" r="3" fill="#202139"/><path fill="white" d="M10 5h2v2h-2z"/></svg>';
    lookAround.onclick=()=>{
      if(!available()||lookAround.hidden)return;
      clearInput();
      FarmWalls.open({area,roomName:map.roomAt(player.x,player.y),face:player.face,time});
    };
    lens.onclick=()=>{
      if(!available())return;
      setZoom(zoom===1?fit:1);canvas.focus({preventScroll:true});
    };
    const selfReturn=button('farm-self-return','Return to yourself','farm-self-return');
    const selfHead=element('canvas','farm-self-head');selfHead.width=24;selfHead.height=16;selfHead.setAttribute('aria-hidden','true');
    selfReturn.append(selfHead,element('span','','Self'));selfReturn.hidden=true;
    selfReturn.onclick=()=>{
      if(!available()||cartridge||!FarmSixChurch.form())return;
      clearInput();FarmSixChurch.restoreSelf();updateHud();paint();canvas.focus({preventScroll:true});
    };
    stage.append(canvas,labels,era,context,choices,lens,lookAround,selfReturn);
    window.FarmMail?.mount(stage);
    const deck=element('div','farm-deck'),pad=element('div','farm-dpad');pad.setAttribute('role','group');pad.setAttribute('aria-label','Movement');
    for(const dir of Object.keys(directions)){
      const b=button('farm-'+dir,'Walk '+dir,'farm-direction farm-'+dir);
      b.dataset.dir=dir;b.append(element('span','farm-arrow'));pad.append(b);
      b.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType){
          if(cartridge?.ready())cartridge.step(...directions[dir]);
          else if(available()){walk(...directions[dir],5);paint();}
        }});
    }
    pad.addEventListener('pointerdown',e=>{
      if(!canSteer()||e.button!==0||padPointer!==null)return;
      e.preventDefault();padPointer=e.pointerId;pad.setPointerCapture(padPointer);steer(e);
    });
    pad.addEventListener('pointermove',steer);
    for(const event of ['pointerup','pointercancel']){
      pad.addEventListener(event,e=>{if(e.pointerId===padPointer)releasePad(event==='pointerup');});
    }
    // Losing the touched child's implicit capture does not end capture on its parent.
    pad.addEventListener('lostpointercapture',e=>{if(e.target===pad&&e.pointerId===padPointer)releasePad();});
    const faces=element('div','farm-faces'),system=element('div','farm-system');
    faces.setAttribute('role','group');faces.setAttribute('aria-label','Actions');
    const action=controllerButton('action','A','Interact','farm-face face-a',useA);
    const cancel=controllerButton('cancel','B','B · Back or stop walking','farm-face face-b',back);
    const homes=controllerButton('homes','X','X · Homes on the farm','farm-face face-x',()=>invoke('homes'));
    const telephone=controllerButton('telephone','Y','Y · Use tool','farm-face face-y',useTool);
    faces.append(homes,telephone,action,cancel);
    const guide=controllerButton('select','Select','Select · SpaceTime or phone','farm-meta',()=>{
      if(FarmSpaceTime.allowed())return FarmSpaceTime.open();
      return FarmLife.visiting?invoke('phone'):FarmLife.open('phone');
    });
    const start=controllerButton('start','Start','Start · Settings','farm-meta',()=>FarmKit.open());
    system.append(guide,start);
    const previous=controllerButton('zl','L','L · Previous tool','farm-shoulder shoulder-l',()=>cycleTool(-1));
    const next=controllerButton('zr','R','R · Next tool','farm-shoulder shoulder-r',()=>cycleTool(1));
    // Select or an action button can replace the deck with a menu on pointerup.
    // Prevent the compatibility click from hitting the newly exposed row.
    deck.addEventListener('touchstart',e=>{
      if((cartridge?.ready()||e.target===telephone||e.target===guide||e.target===action)&&e.cancelable)e.preventDefault();
    },{passive:false});
    deck.dir='ltr';deck.setAttribute('role','group');deck.setAttribute('aria-label','Farm controller');
    deck.append(previous,prompt,next,pad,system,faces);root.append(head,stage,deck);document.body.append(root);
    root.addEventListener('contextmenu',e=>e.preventDefault());
    playfieldTouches(stage,canvas);
    canvas.addEventListener('wheel',e=>{
      if(!available()||!e.deltaY||e.ctrlKey||e.metaKey||e.altKey||desktop())return;
      e.preventDefault();cycleTool(Math.sign(e.deltaY));
    },{passive:false});
    ui={root,head,stage,era,watch,clockFace,clockNote,present,choices,canvas,d:canvas.getContext('2d',{alpha:false}),pad,action,place,translate,context,prompt,labels,lens,lookAround,level,marker,selfReturn,selfHead,selfProfile:null,nameTags:new Map()};
    window.FarmDesktop?.mount(root);
    resizeWatch=new ResizeObserver(()=>{if(playing){resize();paint();}});resizeWatch.observe(stage);
  }
  function controllerButton(id,cap,label,cls,onPress){
    const b=button('farm-'+id,label,cls);b.textContent=cap;b.title=label;
    const usable=()=>available()||!!cartridge?.ready();
    const use=()=>cartridge?.ready()?cartridge.press(id):onPress();
    // Secondary touches do not reliably synthesize clicks in mobile WebViews.
    // Keep each thumb's pointer independent, while retaining ordinary keyboard/AT clicks.
    let touch=null,lastRelease=-Infinity;
    b.addEventListener('pointerdown',e=>{
      if(!usable()||e.pointerType==='mouse'||e.button!==0||touch!==null)return;
      e.preventDefault();touch=e.pointerId;b.setPointerCapture(touch);b.classList.add('pressed');
    });
    function finish(e,activate){
      if(e.pointerId!==touch)return;
      touch=null;lastRelease=performance.now();b.classList.remove('pressed');
      if(activate&&usable()&&b.contains(document.elementFromPoint(e.clientX,e.clientY)))use();
    }
    b.addEventListener('pointerup',e=>finish(e,true));
    b.addEventListener('pointercancel',e=>finish(e,false));
    b.addEventListener('lostpointercapture',e=>finish(e,false));
    b.addEventListener('click',e=>{
      const synthetic=!e.detail&&!e.pointerType;
      if(usable()&&(synthetic||e.pointerType==='mouse'||performance.now()-lastRelease>500))use();
    });
    return b;
  }
  let stairFlight=null;
  function available(){return !stairFlight&&playing&&!paused&&!document.hidden&&!document.querySelector('dialog[open]');}
  let cartridge=null;
  const canSteer=()=>available()||!!cartridge?.ready();
  // The same stage, deck and touch targets run both the farm and the cartridge.
  // Move the live shell into the open dialog so native modal focus and Android
  // Back keep working. Leave the outside world and all its inputs suspended.
  function dock(game,hooks){
    if(!ui||ui.root.hidden)return ()=>{};
    const {root,prompt}=ui,anchor=document.createComment('farm');
    clearInput();root.before(anchor);game.before(root);root.append(game);
    root.classList.add('cartridge');
    ui.selfReturn.hidden=true;
    const old=prompt.textContent;
    const buttons=[...root.querySelectorAll('.farm-deck button:not([data-dir])')].map(b=>({
      b,key:b.id.slice(5),label:b.getAttribute('aria-label'),title:b.title
    }));
    cartridge=hooks;
    hooks.update=()=>{
      if(cartridge!==hooks||!hooks.ready())return;
      const text=hooks.prompt();
      if(prompt.textContent!==text)prompt.textContent=text;
      const labels=hooks.labels();
      for(const {b,key} of buttons){
        const name=labels[key]||b.textContent;
        if(b.title!==name||b.getAttribute('aria-label')!==name){
          b.title=name;b.setAttribute('aria-label',name);
        }
      }
    };
    const observer=new MutationObserver(hooks.update);
    observer.observe(prompt,{childList:true});
    return ()=>{
      observer.disconnect();
      if(cartridge!==hooks)return;
      clearInput();cartridge=null;
      for(const {b,label,title} of buttons){
        b.title=title;b.setAttribute('aria-label',label);
      }
      root.classList.remove('cartridge');prompt.textContent=old;
      game.remove();anchor.replaceWith(root);
    };
  }
  function releasePad(tapped=false){
    if(padPointer===null)return;
    const pointer=padPointer;padPointer=null;end('p'+pointer,tapped);
    if(ui.pad.hasPointerCapture(pointer))ui.pad.releasePointerCapture(pointer);
  }
  function steer(e){
    if(e.pointerId!==padPointer)return;
    const box=ui.pad.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;
    const reach=parseFloat(getComputedStyle(ui.pad).getPropertyValue('--pad-reach'));
    if(!canSteer()||x< -reach||y< -reach||x>box.width+reach||y>box.height+reach){releasePad();return;}
    const dx=x-box.width/2,dy=y-box.height/2,key='p'+e.pointerId;
    if(Math.hypot(dx,dy)<box.width*.14){end(key);return;}
    // Eight equal sectors. Each diagonal presses both neighboring arrows.
    const threshold=Math.SQRT2-1; // tan(22.5°)
    const vx=Math.abs(dx)<Math.abs(dy)*threshold?0:Math.sign(dx);
    const vy=Math.abs(dy)<Math.abs(dx)*threshold?0:Math.sign(dy);
    const old=held.get(key);
    if(!old||old[0]!==vx||old[1]!==vy)begin(key,[vx,vy]);
  }
  function clearInput(){pendingStep=null;releasePad();held.clear();selected=null;route=[];destination=null;moving=false;player.walking=false;player.stride=0;updatePad();}
  function begin(key,vector){
    if(!cartridge){FarmFollow.stop();if(key!=='edge')held.delete('edge');standUp();selected=null;}
    pendingStep=held.size?null:key;
    held.delete(key);held.set(key,vector);route=[];destination=null;updatePad();
  }
  function end(key,tapped=false){
    const vector=held.get(key);
    held.delete(key);updatePad();
    // A quick tap may start and finish between two frames, particularly
    // on a slow tablet. Give it one small step. Never step on cancellation.
    if(pendingStep!==key)return;
    pendingStep=null;
    if(cartridge&&tapped&&vector&&cartridge.ready())cartridge.step(...vector,true);
    if(tapped&&vector&&available()&&!FarmHands.busy){
      logWalk(walk(...vector,2));updateNear();centerCamera();updateHud();paint();
    }
  }
  function updatePad(){
    // A newer opposing key wins on its axis until released.
    moveX=moveY=0;
    for(const [x,y] of held.values()){if(x)moveX=x;if(y)moveY=y;}
    if(!ui)return;
    if(cartridge?.ready())cartridge.steer(moveX,moveY);
    ui.pad.querySelectorAll('[data-dir]').forEach(el=>{
      const [x,y]=directions[el.dataset.dir];
      el.classList.toggle('pressed',x*moveX+y*moveY>0);
    });
  }
  function keydown(e){
    if(!available()||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||e.isComposing||
      e.target.closest?.('input,textarea,select,[contenteditable]'))return;
    if(desktop()&&FarmDesktop.keydown(e))return;
    if(e.key.toLowerCase()==='v'&&!ui.lookAround.hidden){e.preventDefault();if(!e.repeat)ui.lookAround.click();return;}
    const dir=keys[e.key];
    if(dir){e.preventDefault();if(!e.repeat)begin(e.code||e.key,directions[dir]);return;}
    if(['-','+','=','0'].includes(e.key)){
      e.preventDefault();setZoom(e.key==='0'?1:zoom*(e.key==='-'?.8:1.25));return;
    }
    if(['y','c'].includes(e.key.toLowerCase())){e.preventDefault();if(!e.repeat)useTool();return;}
    if(e.key==='['||e.key===']'){e.preventDefault();cycleTool(e.key==='['?-1:1);return;}
    if(e.key==='Tab'){e.preventDefault();cycleTarget(e.shiftKey?-1:1);return;}
    if((e.key==='Enter'||e.key===' ')&&!e.repeat){
      // A keyboard-focused DOM button retains its normal keyboard action.
      if(e.target.closest?.('button'))return;
      e.preventDefault();useA();
    }else if(e.key==='Escape'&&!e.repeat){e.preventDefault();back();}
  }
  function keyup(e){if(keys[e.key])end(e.code||e.key,true);}
  function onVis(){
    clearInput();
    if(document.hidden){cancelAnimationFrame(frameRequest);frameRequest=0;}
    else{
      // Keep a Space Time rehearsal, an open dialog or a normal in-progress
      // flight on screen across app switches. Recheck its clock on resume.
      const exploring=FarmReturnTrip.has(area)||FarmReturnTerminals.has(area)||area==='airport';
      const inTrip=exploring&&time?.returnTrip&&(time.preview||tripAnchor&&tripAnchor.town===FarmTowns.key);
      if(inTrip||modal.open||FarmLife.get('activeFlight')||!openTravelDay())checkTime();
      schedule();
    }
  }
  // Follow the next boundary while exploring this flight or its terminals.
  // Leaving the itinerary deliberately releases the player.
  let tripAnchor=null;
  function enterTravelStage(stage,opening=false){
    tripAnchor=null;FarmReturnTrip.cancelDrive();
    if(!FarmReturnTrip.place(stage,opening))return false;
    tripAnchor={stage:stage.start,area,town:FarmTowns.key,x:player.x,y:player.y,preview:time.preview};
    return true;
  }
  function openTravelDay(){
    const stage=FarmReturnTrip.live();
    if(!playing||!stage)return false;
    FarmFollow.end();
    if(modal.open)closeModal();
    if(FarmYears.age()!==3){FarmDay.rememberVisit();FarmLife.set('age',3);}
    FarmDay.restoreClock({preview:null,previewDate:null});
    if(FarmTowns.guiding)FarmTowns.guide('');
    time=FarmNight.timeFor(model);
    return enterTravelStage(stage,true);
  }
  function onBlur(){clearInput();}
  // A second finger must never set off a walk, knock on a door or tap a
  // character. Only touches on the ground count, so a thumb can steer too.
  function playfieldTouches(stage,canvas){
    const touches=new Map();
    let tap,base,pivot;
    const field=t=>t===canvas||t===stage||t.matches('.farm-name-tag');
    // A WebView can still synthesize a click at the release point after
    // pointerup opens a dialog. Don't let it click through onto a new button.
    stage.addEventListener('touchstart',e=>{if(field(e.target))e.preventDefault();},{passive:false});
    // Retain an art pixel under the midpoint of a pinch, even if the
    // gesture begins with the entire house fitted inside the playfield.
    function midpoint(){
      const [a,b]=touches.values();
      return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2};
    }
    function at(point){
      const box=canvas.getBoundingClientRect();
      return {x:camera.x+(point.x-box.left)/pixelScale,y:camera.y+(point.y-box.top)/pixelScale};
    }
    function pinchStart(){
      base=zoom/span();pivot=roomZoom()>1?at(midpoint()):null;
    }
    stage.addEventListener('wheel',e=>{
      if(!available()||roomZoom()===1||!field(e.target)||e.metaKey||e.altKey||!e.deltaY)return;
      if(desktop()&&e.ctrlKey)return;
      e.preventDefault();
      const point={x:e.clientX,y:e.clientY};
      const delta=e.deltaY*(e.deltaMode===1?24:e.deltaMode===2?150:1);
      setZoom(zoom*Math.exp(-.003*delta),at(point),point);
    },{passive:false});
    function span(){
      const [a,b]=touches.values();
      return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
    }
    stage.addEventListener('pointerdown',e=>{
      if(!available()||e.button!==0)return;
      if(e.pointerType!=='touch'){if(e.target===canvas)tapWorld(e);return;}
      if(!field(e.target))return;
      e.preventDefault();stage.setPointerCapture(e.pointerId);
      touches.set(e.pointerId,e);
      tap=touches.size===1?e:null;
      if(touches.size===2)pinchStart();
    });
    stage.addEventListener('pointermove',e=>{
      if(!touches.has(e.pointerId))return;
      touches.set(e.pointerId,e);
      if(available()&&touches.size===2)setZoom(base*span(),pivot,midpoint());
    });
    function finish(e){
      // WebKit can deliver a quick pointerup to the original canvas before
      // capture moves to the stage. Only ignore a child's loss of capture.
      if(e.type==='lostpointercapture'&&e.target!==stage)return;
      if(!touches.delete(e.pointerId))return;
      if(touches.size===2)pinchStart();
      if(e.type!=='pointerup'||!tap||!available())return;
      if(tap.target===canvas)tapWorld(tap);
      else if(tap.target.isConnected&&tap.target!==stage)tap.target.click();
      tap=null;
    }
    for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,finish);
  }
  function setZoom(value,pivot,point){
    const next=clamp(Math.abs(value-1)<.005?1:value,fit,roomZoom());
    if(next!==zoom||pivot&&next>1){
      zoom=next;detailFocus=null;resize();
      if(pivot&&zoom>1){
        const box=ui.canvas.getBoundingClientRect();
        detailFocus={area,px:player.x,py:player.y,
          x:pivot.x-(point.x-box.left)/pixelScale,y:pivot.y-(point.y-box.top)/pixelScale};
        centerCamera();
      }
      paint();
    }
    clearTimeout(zoomTimer);
    ui.lens.classList.toggle('confirm',zoom===1);
    if(zoom===1)zoomTimer=setTimeout(()=>ui.lens.classList.remove('confirm'),1450);
  }
  function resize(){
    const box=ui.stage.getBoundingClientRect();if(box.width<1||box.height<1)return;
    // A 30px adult occupies about a tenth of a landscape screen. In portrait
    // measure the playable area between the header and the controller.
    const dpr=window.devicePixelRatio||1,wide=box.width>box.height;
    const available=wide?ui.root.getBoundingClientRect().height:box.height;
    const native=clamp(available/280,wide?1:Math.min(2,box.width/160),desktop()?8:4);
    // A short approach can frame its entire facade on narrow phones.
    const base=Math.min(Math.max(1,Math.round(native*dpr))/dpr,map?.viewWidth?box.width/map.viewWidth:Infinity);
    const townW=Math.min(4096,map?.w??(scene==='outside'?bounds.w+61:(rooms()-1)*roomW+178));
    const townH=map?.h??(scene==='outside'?306:roomH);
    const whole=zoom===fit;
    const overlay=wide&&available<=540&&!window.FarmDesktop?.compact;
    // In short landscapes sit between the two thumb pads, above the tool belt.
    const across=overlay?box.width-2*(ui.pad.offsetWidth+20):box.width-8;
    const space=Math.max(box.height*.5,box.height-(overlay?132:156));
    fit=Math.min(.85,Math.max(box.width*.45,across)/townW/base,space/townH/base);
    zoom=whole&&zoom<1?fit:clamp(zoom,fit,roomZoom());
    const out=zoom<1;
    pixelScale=base*zoom;
    // Trim the empty margins instead of allocating a huge canvas when
    // fitting a very wide street (London) into a portrait phone.
    width=Math.min(Math.max(townW,Math.ceil(box.width/base)),Math.ceil(box.width/pixelScale));
    height=Math.min(Math.max(townH,Math.ceil(box.height/base)),Math.ceil(box.height/pixelScale));
    const dx=Math.max(0,(box.width-width*pixelScale)/2);
    const spare=box.height-height*pixelScale;
    const dy=Math.max(0,overlay?Math.min(spare/2,spare-110):spare/2+Math.min(10,spare/8));
    ui.labels.style.left=ui.canvas.style.marginLeft=dx+'px';
    ui.labels.style.top=ui.canvas.style.marginTop=dy+'px';
    ui.stage.classList.toggle('zoomed',out);
    ui.lens.classList.toggle('magnified',zoom>1);
    ui.level.textContent=Math.max(1,Math.round(zoom*100))+'%';
    ui.lens.title=zoom!==1?'Return to 100%':'Zoom out to see the whole area';
    ui.lens.setAttribute('aria-label',zoom!==1?ui.level.textContent+' · Return to 100%':ui.lens.title);
    // In landscape the controller and the tool belt sit over the playing field.
    toolInset=overlay&&!out?Math.ceil(112/pixelScale):0;
    // Clip the spare edge of the last pixel instead of stretching every row.
    ui.canvas.style.width=width*pixelScale+'px';ui.canvas.style.height=height*pixelScale+'px';
    // Zoom changes the backing resolution, never the foot grid, camera
    // or tap coordinates. Only rooms with close-up art need higher density.
    const density=roomZoom()<=2?1:zoom>=2.45?3:zoom>=1.35?2:1;
    if(ui.canvas.width!==width*density)ui.canvas.width=width*density;
    if(ui.canvas.height!==height*density)ui.canvas.height=height*density;
    ui.d.setTransform(density,0,0,density,0,0);
    ui.d.imageSmoothingEnabled=false;centerCamera();
  }
  function sortedHouses(input){
    const homes=(input||[]).filter(h=>h&&typeof h.id==='string');
    return homes.length?homes:[{id:'home',name:'Home',residents:[]}];
  }
  const sharedWorld=()=>!model.visiting&&window.FarmTogether?.worldId?.()||'';
  const parentsHome=()=>({id:'story:parents',name:'Susie & Mark’s house',residents:['mark','susie'].map(FarmLife.storyActor)});
  function castHouses(input){
    model.alone=FarmKin.customHouses(FarmLife.cast(input));
    model.world=null;
  }
  function sharedHousehold(){
    const world=sharedWorld(),peers=world?FarmTogether.members():[];
    const pair=world?[FarmLife.role,...peers]:[];
    if(model.world===world&&String(model.pair)===String(pair))return;
    model.world=world;model.houses=model.alone;model.pair=pair;
    if(!world)return;
    // A shared home is a view, never an edit to either player's family book.
    // Keep an existing local card and its portrait. Move it into this cast only
    // once, even if the owner previously gave the same role a separate house.
    const home=model.alone.find(h=>h.id==='home');
    if(!home)return;
    const people=FarmDay.cast(model.alone.flatMap(h=>h.residents));
    model.houses=model.alone.map(h=>{
      const residents=h.residents.filter(p=>!model.pair.includes(FarmDay.role(p)));
      if(h===home)for(const peer of peers)residents.push(people[peer]||FarmLife.storyActor(peer));
      return {...h,residents};
    }).filter((h,i)=>h.id==='home'||h.residents.length||!model.alone[i].residents.length);
    if(!model.houses.some(h=>FarmDay.homeKind(h,model.profile)==='parents')){
      model.houses.push(parentsHome());
    }
  }
  function open(options){
    if(!ui)build();
    seedBags=[];
    actorSprites.clear();cfg=options;model={visiting:!!options.visiting,houseKey:!!options.houseKey,profile:options.profile||{id:'self',name:'You'},houses:sortedHouses(options.houses)};
    window.FarmOnTimeTrip?.switching(model);
    FarmLife.start(model);
    FarmYard.mount();
    time=FarmNight.timeFor(model);
    castHouses(model.houses);
    // A cold launch chooses the family's address. Coming back from Settings
    // or resuming a walk must leave the player exactly where they stood.
    const world=String(model.profile.id||'self');
    // Import and Undo restore a saved clock and position, even across roles.
    const launch=previousWorld!==world&&!options.restoring;
    const first=launch&&!model.visiting&&!time.preview&&FarmYears.age()===3;
    const chooser=first&&!FarmLife.role&&Homestead.newPlayer()&&!localStorage.getItem('ancestral.chosen.v1');
    const wilmington=first&&(FarmTowns.vacation(time)||chooser&&FarmTowns.holiday(time));
    const restore=!wilmington&&FarmNight.read(time,model)?.inBed===true&&!FarmYears.future();
    if(previousWorld!==world){zoom=1;sitting=null;scene='outside';houseId=null;player={x:0,y:129,face:'down',walking:false,stride:0};returnSpot=null;}
    if(options.restoring)tripAnchor=null;
    previousWorld=world;
    if(!playing){
      playing=true;document.body.classList.add('farm-active');ui.root.hidden=false;
      window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);
      window.addEventListener('blur',onBlur);document.addEventListener('visibilitychange',onVis);
    }
    if(restore){
      sitting=null;scene='inside';area='rabbit';houseId='home';returnSpot={x:0,y:doorY+9};
      FarmOutings.tvOff();
    }
    paused=false;clearInput();rebuild();resize();
    if(launch&&FarmReturnTrip.live())openTravelDay();
    else if(wilmington)visitParents();
    else if(restore&&map?.spots.jason)restInDark();
    else if(first&&FarmLife.household&&FarmDogs.day(time)>=20270102&&!sharedWorld())goHome();
    paint();schedule();
    // A linked profile can finish opening after the browser load event.
    window.FarmUpdates?.restore();
    window.FarmOnTimeTrip?.resume();
    FarmKin.welcome(ui.stage);
    ABCHouse.shortcut(ui.head);
    ui.canvas.focus({preventScroll:true});
  }
  function recast(){
    actorSprites.clear();checkTime(true);
    if(!FarmYears.future()&&FarmNight.read(time,model)?.inBed&&area==='rabbit')restInDark();
    paint();
  }
  // Re-enter through the same household gates as an ordinary visit. Only a
  // photograph in this profile can name the old point on the floor.
  function closedDoor(place,t=FarmDay.time()){
    if(!FarmWilmingtonVisit.locked(place,t))return false;
    if(modal.open)toast(FarmWilmingtonVisit.message);
    else note(FarmWilmingtonVisit.message,4);
    return true;
  }
  function standWhere(pic){
    const house=pic.house&&model.houses.find(h=>h.id===pic.house);
    const place=pic.map;
    if(closedDoor(place)||FarmCherokee.locked(place)||place==='cep-room'&&FarmCep.locked())return false;
    if(pic.scene==='inside'&&!elsewhere(place)&&!townMaps.includes(place)){
      if(!house){toast('The house has moved.');return false;}
      if(model.visiting&&house.id==='home'&&!FarmKeys.canEnter(model.houseKey)){
        toast('The house is closed for the night.');return false;
      }
      const base=FarmDay.homeKind(house,model.profile);
      if(!({rabbit:['rabbit','upstairs','yard'],parents:['parents','parents-up','parents-loft','parents-yard']}[base]||['outside']).includes(place)){
        toast('That room has changed.');return false;
      }
    }
    if(modal.open)closeModal();
    clearInput();standUp();
    if(scene==='inside')laneReturn();
    if(FarmTowns.has(place)&&FarmTowns.all.some(c=>c.id===pic.townId))FarmLife.set('townId',pic.townId);
    if(pic.scene==='inside'){
      if(elsewhere(place)||townMaps.includes(place))changeArea({to:place});
      else{enter(house.id,place==='parents-yard'?'driveway':null,true);if(place!=='outside'&&place!==area)changeArea({to:place,exact:true});}
    }
    Object.assign(player,{x:pic.x,y:pic.y,face:pic.face});
    placePlayer();centerCamera();updateNear();updateHud();paint();return true;
  }
  function returnHomeNow({frontDoor}={}){
    if(!playing)return;
    // Discard a path, a seat, a sleeping pose or a carried child from the
    // other year before walking the current household back through the gate.
    clearInput();sitting=null;actorSprites.clear();
    const previous=time;
    time=FarmNight.timeFor(model);FarmOutings.clockChanged(previous,time);
    // Space Time resolves the outdoor map on tap. Story returns still go inside.
    if(frontDoor?frontDoor==='parents-yard':FarmTowns.vacation(time)){
      visitParents(frontDoor?'front':undefined);note('Wilmington · '+time.label,3);
      ui.canvas.focus({preventScroll:true});return;
    }
    const canGoIn=!frontDoor&&(!model.visiting||FarmKeys.canEnter(model.houseKey));
    if(canGoIn&&(!FarmNight.read(time,model)?.inBed||area==='rabbit')&&houseId==='home'&&scene==='inside'&&['rabbit','upstairs','yard'].includes(area)){
      // Keep your spot beside the telephone when answering across years.
      rebuild();
    }else{
      scene='outside';houseId=null;area=null;returnSpot=null;statusMessage='';
      const home=doors.find(d=>d.id==='home');
      Object.assign(player,{x:home?.x??0,y:doorY+20,face:'up'});
      rebuild();
      if(canGoIn)enter('home');
    }
    if(FarmNight.read(time,model)?.inBed&&map?.spots.jason)restInDark();
    note('Back in the present · '+time.label,3);
    paint();ui.canvas.focus({preventScroll:true});
  }
  function visitParents(entrance){
    const yardDoor=entrance==='driveway'||entrance==='front'?entrance:null;
    if(!yardDoor&&closedDoor('parents'))return false;
    const h=model?.houses.find(h=>FarmDay.homeKind(h,model.profile)==='parents');
    if(!h){
      model.houses.push(parentsHome());
      return visitParents(entrance);
    }
    if(modal.open)closeModal();clearInput();
    if(scene==='inside')laneReturn();
    return enter(h.id,yardDoor)===true;
  }
  function goHome(){
    if(modal.open)closeModal();
    if(scene==='inside')laneReturn();
    enter('home');
  }
  function refresh(data={}){
    if(!model||model.visiting)return;
    const switched=data.profile&&FarmLife.keyFor(data.profile)!==FarmLife.keyFor(model.profile);
    if(data.profile)model.profile=data.profile;
    window.FarmOnTimeTrip?.switching(model);
    FarmLife.start(model);
    castHouses(data.houses?sortedHouses(data.houses):model.alone);
    time=FarmNight.timeFor(model);
    actorSprites.clear();rebuild();
    if(!FarmYears.future()&&FarmNight.read(time,model)?.inBed&&area==='rabbit'&&map?.spots.jason)restInDark();
    if(switched&&playing)openTravelDay();
    if(playing)paint();
  }
  function close(){
    window.FarmNavigation?.reset();
    FarmFollow.end();
    if(!playing)return;
    window.FarmAlongRoad?.flush();window.FarmAlongRoad?.clear();
    stairFlight=null;playing=false;paused=false;clearInput();cancelAnimationFrame(frameRequest);frameRequest=0;last=0;
    window.FarmScore?.update(area||"outside",time,false);
    window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);
    window.removeEventListener('blur',onBlur);document.removeEventListener('visibilitychange',onVis);
    ui.root.hidden=true;document.body.classList.remove('farm-active');
    pollAdminPad();
  }
  function pause(flag=true){paused=flag;clearInput();last=0;if(!paused&&playing){ui.canvas.focus({preventScroll:true});schedule();}}
  function invoke(name,arg){
    clearInput();
    if(typeof cfg?.[name]==='function')cfg[name](arg);
  }
  function back(){
    if(window.FarmMediaDock?.back())return true;
    if(stairFlight)return true;
    if(!playing||paused||document.querySelector('dialog[open]'))return false;
    if(FarmFollow.stop())return true;
    // B, Escape and phone Back all stop a walk before leaving the room.
    if(selected||destination||held.size){clearInput();updateHud();paint();return true;}
    const rider=actors.find(a=>a.carried);
    if(rider){carry(rider.id);return true;}
    if(sitting){standUp();updateHud();paint();return true;}
    if(scene!=='inside')return false;
    // The garage, patio and driveway share a yard. Back retraces the
    // entrance even if the room was rebuilt while the phone was open.
    if(area==='parents-yard'&&yardEntrance){
      const door=map.targets.find(t=>t.kind==='portal'&&t.id===yardEntrance);
      if(door){changeArea(door);return true;}
    }
    const parent={upstairs:'rabbit','parents-up':'parents','parents-loft':'parents','parents-yard':'parents',
      yard:'rabbit',school:'town',panera:'town',heb:'town',bbq:'heb',ihop:'town',cowboys:'town'}[area];
    const out=elsewhere(area)?exitPoint:map?.targets.find(t=>t.to===parent&&t.kind==='portal');
    if(out)changeArea(out);else leave();
    return true;
  }
  function carry(id){
    const a=actors.find(x=>x.id===id&&x.role==='luna');
    if(!a||a.asleep||a.bed)return;
    closeModal();clearInput();standUp();
    a.carried=!a.carried;a.trip=null;a.rest=1;
    if(!a.carried){
      const dx=player.face==='left'?1:-1;
      for(const [x,y] of [[10*dx,0],[-10*dx,0],[0,-7],[0,7],[12,8],[-12,-8]]){
        if(passable(player.x+x,player.y+y,a)){a.x=player.x+x;a.y=player.y+y;break;}
      }
      a.nextTask=clock+4;
    }else FarmLife.event('up','Two little hands clasped behind your neck.');
    note(a.carried?'Up! B to put Luna down.':'Back on her feet.');paint();
  }
  function note(text,seconds=2.4){statusMessage=text;statusUntil=clock+seconds;updateHud();}
  function isChild(p){let years=null;try{years=currentAge(p);}catch{}return (years!==null&&years<13)||(/^(son|daughter|child|kid|stepson|stepdaughter)$/i.test((p.relation||'').trim())&&years===null);}
  function rooms(){return Math.max(1,Math.ceil((currentHouse?.residents||[]).length/6));}
  // Ground contact, in art pixels relative to each stamp's (center,feet) anchor.
  // Roofs, tree crowns and tabletops can overlap a person standing behind them.
  const foundations={
    cottage:[-44,-38,86,32],tree:[-4,-9,8,6],pine:[-3,-8,6,6],
    rock:[-9,-7,17,6],bench:[-15,-9,30,8],
    well:[-11,-11,22,9],fence:[-22,-6,44,6],
    squash:[-14,-13,28,12],sunflowers:[-13,-6,26,6],bin:[-8,-10,16,9],hay:[-14,-15,29,14],
    planter:[-16,-13,32,13],pot:[-4,-7,8,7],sign:[-2,-2,5,5],
    bed:[-11,-23,22,24],table:[-15,-14,30,13],shelf:[-14,-9,28,10],
    stove:[-14,-16,28,17],phone:[-8,-8,16,9],chair:[-9,-10,18,10],basket:[-7,-6,14,6]
  };
  const shore=[[78,178],[87,170],[104,165],[123,166],[139,159],[161,160],[177,175],
    [183,194],[177,218],[147,225],[123,219],[99,216],[83,207],[76,197]];
  const yard=[
    ['well',72,106],['fence',-75,147],['planter',-59,133],['planter',-92,133],
    ['tree',-84,81],['pot',40,110],['tree',-94,198,2],['tree',-104,222,1],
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
    return block;
  }
  function addProp(key,x,y){
    const [dx,dy,w,h]=foundations[key];
    const block=addBlock(key,x+dx,y+dy,w,h);
    if(scene==='outside')block.yardId=(key==='pine'?'tree':key)+':'+x+':'+y;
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
      for(let i=1;i<xs.length;i+=2){
        addBlock('water',xs[i-1],y,xs[i]-xs[i-1],2);
        yardMap?.water.push({left:xs[i-1],right:xs[i],y});
      }
    }
  }
  // Town is reached along the extension of the lane. All other map changes
  // use two matching doorways, including the landing at the top of the stairs.
  const townGate={kind:'portal',id:'town',label:'Town',to:'town',dir:'right',x:246,y:148,arrival:{x:227,y:148}};
  const townMaps=['town','panera','school','heb','bbq','ihop','cowboys'];
  const elsewhere=id=>!!id&&!!window.FarmElsewhere?.isArea?.(id);
  function streetAt(id){
    if(!playing)return;
    if(modal.open)closeModal();
    houseId=null;changeArea({to:'town'});
    const target=map.targets.find(t=>t.id===id);
    if(!target)return;
    Object.assign(player,{x:target.x,y:target.y-21,face:'down'});
    placePlayer();centerCamera();updateNear();updateHud();paint();
  }
  function visitPlace(id,arriveAt){
    if(!playing||(!elsewhere(id)&&!townMaps.includes(id)))return;
    if(modal.open)closeModal();
    if(townMaps.includes(id))houseId=null;
    changeArea({to:id,arriveAt});
  }
  function sourceMap(){
    return currentHouse?FarmDay.homeKind(currentHouse,model.profile):'';
  }
  function areaFor(id){
    if(elsewhere(id))return FarmElsewhere.make(id,time);
    return (townMaps.includes(id)||id==='yard'?FarmTown:FarmHouses).make(id,time);
  }
  // Only walking through a paired stair portal starts the cutaway.
  // A restore, time change or Back shortcut still lands directly.
  function through(target){
    if(!window.FarmWilmingtonStairs?.connects(area,target))return changeArea(target);
    const people=(d,p,sprites)=>{
      for(const a of visibleActors())if(!a.carried)
        sprites.push({y:a.y,draw:()=>character(d,p,a.person,a)});
    };
    stairFlight=FarmWilmingtonStairs.flight({area,map,target,next:areaFor(target.to),player:{...player},clock,time,people});
    if(!stairFlight)return changeArea(target);
    clearInput();paint();
  }
  function changeArea(target){
    if(target.flightArrival)return FarmReturnTrip.airport(target.flightArrival)||FarmTowns.arrive(target.flightArrival);
    if(area==='end-of-time'&&target.id==='exit')return FarmEndOfTime.home();
    if(target.townLink||target.id==='road-sign')return FarmTowns.use(target);
    if(FarmWilmingtonVisit.inside(target.to)&&closedDoor(target.to))return;
    if(FarmCherokee.locked(target.to)){
      if(area!=='cherokee-lane')changeArea({to:'cherokee-lane'});
      note('The key doesn’t fit on this date.',4);
      return;
    }
    if(target.to==='outside'){leave();return;}
    const from=area||'outside';
    if(elsewhere(target.to)){houseId=null;returnSpot=townGate.arrival;}
    if(from==='outside'){returnSpot=townGate.arrival;houseId=null;}
    clearInput();standUp();
    // An invitation can sit open through the end of a shift. Populate
    // the street with the same clock the phone just used for directions.
    const previous=time;
    time=FarmNight.timeFor(model);FarmOutings.clockChanged(previous,time);
    scene='inside';area=target.to;gateUntil=clock+.45;statusMessage='';
    rebuild({from,doorId:target.id,arriveAt:target.arriveAt,exact:target.exact,meeting:target.meeting});FarmCards.check(area,time);paint();
    FarmJarrod.arrival(area,from,time,note);
  }
  function workOrRest(t){
    if(FarmYears.future()&&t.kind==='bed')return FarmPage.scene('The middle of the bed','The spot in the middle is still a little lower than the other two.',[['Find my room','growing'],['Put the quilt back',closeModal]]);
    const bedRole=FarmDay.role(model.profile);
    if(t.kind==='bed'&&model.visiting&&!model.houseKey)return note('This bed is for the household.');
    if(t.roles&&!t.roles.includes(bedRole))return note('That bed belongs to '+t.roles.map(k=>FarmLife.names[k]).join(' and ')+'.');
    const bedSpot=map.spots[bedRole];
    const at=t.kind==='bed'?(bedSpot?.approach?bedSpot:map.spots.jason):map.spots[t.spot||t.kind];
    if(!at)return;
    clearInput();sitting={kind:t.kind,id:t.id,spot:t.spot,x:t.x,y:t.y};
    if(t.roles&&at.approach)Object.assign(sitting,at.approach);
    Object.assign(player,{x:at.x,y:at.y,face:at.face||'down'});
    map.working=t.kind==='work';map.workSpot=t.id;
    map.swinging=t.kind==='swing';
    if(t.kind==='restroom'){map.occupied=true;note('A or B to step out.');}
    else if(t.kind==='meal')note('A for the tray. B to stand.');
    else if(t.kind==='rocker')note('B to stand.');
    else if(map.swinging)note('B to hop off.');
    else if(map.working)note('Laptop plugged in. A opens the laptop.');
    else{
      if(!time.preview&&!model.visiting&&!model.profile.story&&FarmDay.role(model.profile)==='jason')window.BedtimeAlerts?.goodnight();
      note(t.roles?'B to get up.':'Right in the middle. B to get up.');
    }
    centerCamera();updateHud();paint();
  }
  function restInDark(){
    const middle=map.spots.jason;
    sitting={kind:'bed',id:'king',...middle.approach,asleep:true};
    Object.assign(player,{x:middle.x,y:middle.y,face:'down'});
    statusMessage='';centerCamera();updateHud();
  }
  function lightsOut(){
    if(!FarmNight.canSettle(time,model,currentHouse))return;
    FarmNight.remember(time,model,true);
    FarmOutings.tvOff();
    clearInput();sitting=null;
    time=FarmNight.timeFor(model);
    rebuild();restInDark();paint();
  }
  function standUp(intentional=true){
    if(!sitting)return;
    if(intentional&&sitting.asleep)FarmNight.remember(time,model,false);
    Object.assign(player,{x:sitting.x,y:sitting.y,face:'down'});sitting=null;
    if(map){map.working=map.swinging=map.occupied=false;map.workSpot=null;}
    placePlayer();centerCamera();updateNear();
  }
  function makeActor(person,spot,i,key=''){
    const child=key==='luna'?FarmYears.age()<13:isChild(person),species=person.pet?.species;
    return {kind:'person',id:person.id,person,x:spot.x,y:spot.y,anchor:spot,seat:i%6,child,species,role:key,
      face:spot.face||'down',walking:false,stride:0,nextStop:1,rest:spot.cooking||spot.fixed?Infinity:(hash(person.id)%22)/10,
      speed:spot.path?16:species?14:child?12:9};
  }
  function bedPose(a,spot){
    a.x=spot.x;a.y=spot.y;a.face='down';a.rest=Infinity;a.bed=spot;
    const t=area==='parents-up'&&FarmWilmingtonVisit.bedtime(time)?time.wilmington||time:time;
    a.asleep=['luna','mark','susie'].includes(a.role)||a.role==='mei'&&t.meiSleep||a.role==='ramya'&&t.ramyaSleep||a.role==='jason'&&t.sleep;
    animate(a,0);
  }
  function addActors(previous,meeting){
    const locals=elsewhere(area)?FarmElsewhere.locals(area,time):FarmDay.locals(area,time);
    const source=sourceMap()||'rabbit';
    // Explicit assignments can put the two travelers in different houses.
    let family=townMaps.includes(area)?model.houses.filter(h=>FarmDay.homeKind(h,model.profile)==='rabbit')
      .flatMap(h=>h.residents):currentHouse?.residents||[];
    const holiday=FarmTowns.vacation(time)||source==='parents'&&FarmWilmingtonVisit.visiting(time);
    // No second copy of the travelers on the Austin side, including
    // older saves that placed a family card in a separate house.
    if(time.returnTrip&&!FarmReturnTrip.atHome(time.returnTrip)){
      family=family.filter(p=>!FarmReturnTrip.party.includes(FarmDay.role(p)));
    }
    if(holiday){
      const party=p=>['jason','mei','ramya','luna'].includes(FarmDay.role(p));
      if(source==='parents'&&area.startsWith('parents')){
        const guests=model.houses.filter(h=>FarmDay.homeKind(h,model.profile)==='rabbit').flatMap(h=>h.residents).filter(party);
        family=[...family,...guests.filter(p=>!family.includes(p))];
        if(FarmWilmingtonVisit.bedtime(time)){
          const cast=FarmDay.cast(family);
          for(const k of FarmWilmingtonVisit.party)
            if(!cast[k]&&k!==FarmLife.role)family.push(FarmLife.storyActor(k));
          family=family.filter(p=>FarmDay.role(p)!==FarmLife.role);
        }
      }else family=family.filter(p=>!party(p));
    }
    // A child met in another year must not also be waiting as an adult
    // in Austin. Keep personal contacts and live partners in their own saves.
    if(time.preview&&!model.world&&!model.visiting)
      family=family.filter(p=>!p.story||FarmFamilyHistory.residence(FarmDay.role(p),time)==='');
    if(FarmKin.pine(time))family=family.filter(p=>FarmDay.role(p)!=='susie');
    const roles=FarmDay.cast(family);
    const seats=map.seats;
    let slot=0;
    function position(person,key,spot){
      if(!spot)return;
      person=FarmYears.visual(person,key);
      const a=makeActor(person,spot,actors.length,key);
      if(!passable(a.x,a.y,a)){
        // Multiple pets and unrelated residents can outnumber the drawn stations.
        let found=false;
        for(let r=6;r<=Math.max(map.w,map.h)&&!found;r+=8){
          for(let d=-r;d<=r&&!found;d+=8)for(const [dx,dy] of [[d,r],[d,-r],[r,d],[-r,d]]){
            if(passable(spot.x+dx,spot.y+dy,a)){
              Object.assign(a,{x:spot.x+dx,y:spot.y+dy});a.anchor={x:a.x,y:a.y};found=true;break;
            }
          }
        }
        if(!found)return;
      }
      if(youngerSelf(a)&&!person.student)a.anchor={...spot,path:null,fixed:true};
      if(spot.task){a.anchor=spot;FarmHearth.attach(a,time,clock);}
      actors.push(a);
    }
    // A guest at Elsewhen lasts for this visit only, including clock ticks.
    if(area==='elsewhen'&&FarmSixChurch.admin()){
      const guest=meeting||previous?.find(a=>a.person.meeting)?.person;
      if(guest)position(guest,'',{x:250,y:155,face:'down',fixed:true});
    }
    for(const p of locals){
      const seat=p.studentSeat||(p.chinaVisit?map.spots.jing:seats[p.bbqRegular?4+p.bbqRegular:slot++]);
      // Keep earlier chapters readable as snapshots instead of making a
      // second playable Jason or Ramya. Boone's classmate is a namesake.
      if(model.world&&!p.historyId&&!p.pet&&p.termKey!=='friend'&&model.pair.some(k=>p.name===FarmLife.names[k])){
        if(seat&&elsewhere(area))map.targets.push({kind:'look',id:p.id,label:'A photograph',snapshot:p,
          x:seat.x,y:seat.y,hitbox:{x:seat.x-10,y:seat.y-22,w:21,h:23}});
      }else position(p,'',seat);
    }
    if(area==='town'&&window.FarmJing?.lunch(time)){
      const path=[{x:667,y:158},{x:788,y:157},{x:761,y:181},{x:645,y:176}];
      position(FarmJing.person(),'',{...path[0],path});
    }
    const stage=time.returnTrip;
    const onRoute=stage&&stage.townId===FarmTowns.key;
    const travelers=onRoute&&(map.tripParty||stage.map===area&&FarmReturnTrip.has(area)||area==='return-garage');
    if(travelers||FarmReturnTrip.driveInfo(area,time)){
      const people=FarmDay.cast(model.houses.flatMap(h=>h.residents));
      for(const [role,spot] of Object.entries(map.tripParty||FarmReturnTrip.seats(area))){
        if(role!==FarmLife.role)position(people[role]||FarmLife.storyActor(role),role,spot);
      }
    }
    if(!map.tripParty&&onRoute&&stage.map==='airport'&&FarmReturnTerminals.hall(area)&&FarmLife.role!=='ramya'){
      const people=FarmDay.cast(model.houses.flatMap(h=>h.residents));
      position(people.ramya||FarmLife.storyActor('ramya'),'ramya',{...map.spawn,x:map.spawn.x+21,fixed:true});
    }
    if(time.pineValley&&area==='food-pine-valley'){
      // Use the household's portraits where possible. As at home, localActors
      // hides each stand-in while that player is connected.
      const people=FarmDay.cast(model.houses.flatMap(h=>h.residents));
      for(const role of ['luna','susie','mark','jason','mei','ramya']){
        if(role!==FarmLife.role)position(people[role]||FarmLife.storyActor(role),role,map.spots[role]);
      }
    }
    if(elsewhere(area))return;
    if((holiday||stage&&!FarmReturnTrip.atHome(stage))&&area==='rabbit'){
      if(!family.some(p=>p.pet&&p.name?.trim().toLowerCase()==='solomon')){
        family=[...family,{id:'story:solomon',story:true,name:'Solomon',pet:{species:'cat',breed:'orange-tabby'}}];
      }
      const [mother,child]=FarmTowns.sitters(time);
      const feed=time.minutes<600||time.minutes>=1035;
      position(mother,'',{x:86,y:98,path:feed?[{x:86,y:98},{x:51,y:106},{x:38,y:93}]:[{x:86,y:98},{x:198,y:167}]});
      position(child,'',{x:63,y:258,path:[{x:63,y:258},{x:110,y:256},{x:87,y:286}]});
    }
    if(FarmYears.future()&&area==='rabbit'){
      for(const k of ['jason','mei','ramya']){
        const guest=roles[k]||(FarmDay.role(model.profile)===k?model.profile:null);
        if(guest)position(guest,k,{...({jason:{x:312,y:277},mei:{x:78,y:135},ramya:{x:249,y:284}}[k]),fixed:true});
      }
    }
    if(area==='panera'&&roles.luna&&FarmDay.location('luna','rabbit',time)==='panera'){
      position(roles.luna,'luna',{x:135,y:93,face:'right',fixed:true});
    }
    if(area==='panera'&&model.world&&!FarmYears.future()){
      for(const k of ['jason','ramya'])if(roles[k]&&FarmDay.location(k,'rabbit',time)===area)
        position(roles[k],k,FarmHearth.position(k,time,area));
    }
    if(!family.length||['yard','panera','heb','bbq'].includes(area))return;
    for(const person of family){
      const role=FarmDay.role(person),key=roles[role]===person?role:'';
      if(FarmYears.future()&&(['luna','jason','mei','ramya'].includes(key)||person.story&&person.id==='story:solomon'))continue;
      const dest=FarmDay.location(key,source,time);
      if(dest==='food-pine-valley')continue;
      const old=previous?.find(a=>a.id===person.id);
      const bed=FarmDay.inBed(key,area,time)&&map.spots[key]?.approach?map.spots[key]:null;
      if(dest!==area){
        // Walk to the stairs or front door when the schedule changes on screen.
        if(old&&(area===source||area==='parents-up'&&key==='mark')){
          if(old.bed&&key==='mark')Object.assign(old,old.bed.approach);
          const portal=map.targets.find(t=>t.to===dest)||map.targets.find(t=>t.id==='exit');
          if(portal)actors.push({...old,trip:{goal:portal,until:clock+25},rest:0,bed:null,asleep:false});
        }
        continue;
      }
      if(bed){
        const a=makeActor(FarmYears.visual(person,key),old||bed,actors.length,key);
        if(old&&!old.bed)a.trip={goal:bed.approach,bed,until:clock+25};
        else bedPose(a,bed);
        actors.push(a);
      }else if(old?.bed&&map.spots[key]?.cooking){
        const stove=map.spots[key],a=makeActor(person,old.bed.approach,actors.length,key);
        a.trip={goal:stove,stove,until:clock+24};
        actors.push(a);
      }else{
        const watch=key==='mark'&&area==='parents'&&window.FarmCall?.homeSpot(time);
        if(watch){
          const first=watch.returning&&!old;
          const a=makeActor(person,first?map.spawn:watch,actors.length,key);
          if(first)a.trip={goal:watch,stove:watch,until:clock+20};
          actors.push(a);continue;
        }
        if(area==='parents-up'&&key==='jason'&&holiday){
          const desk=map.targets.find(t=>t.id==='tiny-laptop');
          if(desk){position(person,key,{x:desk.x,y:desk.y,face:'up',fixed:true});continue;}
        }
        const task=window.FarmHearth?.position(key,time,area);
        const study=key==='luna'&&area==='upstairs'&&FarmYears.age()>=8;
        const spot=task||(study?{x:Math.min(784,map.w-30),y:132,face:'up',fixed:true}:null)|| (key==='luna'&&area==='upstairs'&&time.morningLuna?map.spots.morningLuna:
          key==='luna'&&area==='upstairs'&&time.cartoons?map.spots.cinemaLuna:map.spots[key]&&!map.spots[key].approach?map.spots[key]:seats[slot++%seats.length]);
        position(person,key,spot||map.spawn);
      }
    }
  }
  function followTrip(a,dt){
    const trip=a.trip;
    if(!trip.path?.length)trip.path=pathTo(trip.goal,null,a);
    const dest=trip.path[0];
    const step=dest?travel(a,dest.x,dest.y,dt*27):0;
    animate(a,step);
    if(dest&&dist(a,dest)<.1)trip.path.shift();
    if(dist(a,trip.goal)<5||clock>=trip.until){
      a.trip=null;
      if(trip.task)FarmHearth.arrive(a);
      else if(trip.bed)bedPose(a,trip.bed);
      else if(trip.stove){
        a.anchor=trip.stove;a.face=trip.stove.face;a.rest=Infinity;
        if(passable(trip.stove.x,trip.stove.y,a))Object.assign(a,{x:trip.stove.x,y:trip.stove.y});
        animate(a,0);
      }
      else{
        actors=actors.filter(p=>p!==a);
        if(destination?.hit===a||selected===a)clearInput();
      }
    }else if(!step){trip.path=null;a.rest=.65;}
  }
  let sleepView;
  function logWalk(distance){
    const asleep=!!(sitting?.asleep||sitting?.kind==='bed'&&time.night);
    if(!asleep&&time.lightsOut||asleep&&!time.lightsOut){
      if(sleepView?.source!==time||sleepView.lightsOut!==asleep)sleepView={...time,source:time,lightsOut:asleep};
      FarmYahweh.step(distance,sleepView);
    }else FarmYahweh.step(distance,time);
  }
  function checkTime(force=false){
    const current=FarmNight.timeFor(model),before=time;
    window.FarmScore?.update(area||"outside",current,playing);
    time=current;
    if(!before||!playing)return;
    FarmOutings.clockChanged(before,time);
    if(!force&&['parents','parents-up'].includes(area)&&!FarmYears.future()&&window.FarmCallClock){
      const start=FarmCallClock.state(before),next=FarmCallClock.state(time);
      if(start.phase!==next.phase&&next.phase==='ring')note('Mark’s pager is going off.',8);
      if(start.phase!==next.phase&&next.phase==='kitchen')note('A key turns in the front door.',8);
    }
    if(FarmReturnTrip.arriveDrive(area,time))return;
    if(tripAnchor){
      const airport=tripAnchor.area==='airport'&&(area==='airport'||FarmReturnTerminals.has(area));
      const cabin=FarmReturnCabins.has(area)&&area===tripAnchor.area;
      const stayed=area===tripAnchor.area&&player.x===tripAnchor.x&&player.y===tripAnchor.y;
      if(!(airport||cabin||stayed)||FarmTowns.key!==tripAnchor.town||
          time.preview!==tripAnchor.preview||!time.returnTrip)tripAnchor=null;
      else if(!modal.open&&time.returnTrip.start!==tripAnchor.stage){
        enterTravelStage(time.returnTrip);return;
      }
    }
    if(!time.returnTrip&&!time.preview&&!before.preview&&FarmTowns.vacation(before)&&!before.wilmingtonStay&&!FarmTowns.vacation(time)&&
        area?.startsWith('parents')&&!modal.open){
      goHome();note('Austin · Yayayay House. Solomon is waiting.',5);return;
    }
    if(guestClosing(time)){
      if(modal.open)closeModal();
      const wilmington=FarmWilmingtonVisit.inside(area);
      FarmFollow.end();leave();note(wilmington?FarmWilmingtonVisit.message:'Visiting hours are over. Good night!');return;
    }
    if(time.minutes===47&&(force||before.minutes!==47)&&FarmLife.household&&!FarmYears.future())note('A thought · Y → Notes → Late ideas',7);
    const bell=before.minutes!==time.minutes&&(area==='neighbor-scott'?
      FarmSchoolDays.atWinterPark(before)!==FarmSchoolDays.atWinterPark(time):
      FarmWilmingtonSchools.has(area)&&FarmSchoolDays.at(area,before).open!==FarmSchoolDays.at(area,time).open);
    const practice=area==='food-plaza'&&FarmTilt.changed(before,time);
    if(force||bell||practice||time.key!==before.key||sharedWorld()!==model.world){
      const previous=force||Math.abs(current.minutes-before.minutes)>1?null:actors;
      const morning=FarmWilmingtonVisit.inside(area)&&FarmWilmingtonVisit.bedtime(before)&&!FarmWilmingtonVisit.bedtime(time);
      const seat=force||morning||(sitting?.asleep&&!time.lightsOut)?null:sitting;
      rebuild({previous});FarmCards.check(area,time);
      if(seat&&map&&!sitting){
        const bedRole=FarmDay.role(model.profile);
        const bedSpot=map.spots[bedRole];
        const at=seat.kind==='bed'?(bedSpot?.approach?bedSpot:map.spots.jason):map.spots[seat.spot||seat.kind];
        if(at){sitting=seat;map.occupied=seat.kind==='restroom';map.working=seat.kind==='work';map.workSpot=seat.id;map.swinging=seat.kind==='swing';Object.assign(player,{x:at.x,y:at.y,face:at.face||'down'});centerCamera();}
      }
    }
    if(!force&&current.countdown&&FarmYears.age()<8&&current.countdown!==before.countdown&&actors.some(a=>a.role==='mei')&&actors.some(a=>a.role==='luna'))note('Mei: '+FarmOutings.bedtimeLine(current.countdown),8);
    updateHud();paint();
  }
  function walkTo({id,kind}){
    if(stairFlight)return;
    const live=targets().find(t=>(t.kind===kind||kind==='person'&&t.snapshot)&&t.id===id);
    if(live)approach(live,live);
  }
  function refreshYard(repaint=false){
    if(!playing||model.visiting)return;
    if(scene!=='outside'&&!repaint){
      if(garden){garden.refresh();updateNear();updateHud();paint();}
      return;
    }
    // A sprout or returning grass shouldn't cancel a walk in progress.
    const path=destination,focus=selected;
    rebuild({previous:actors});
    const live=t=>t&&targets().find(item=>item.id===t.id&&item.kind===t.kind);
    selected=live(focus);
    if(path){
      const hit=live(path.hit);
      if(!path.hit||hit){destination={hit,point:hit||path.point};failedPlans=0;replanAt=0;}
    }
    updateHud();paint();
  }
  // Only settle a player who has come inside. Standing up, opening a menu
  // or walking back down the stairs must never put them back in bed.
  let settled='';
  function settleOnce(exact){
    const v=FarmWilmingtonVisit;
    if(!v.bedtime(time)){settled='';return false;}
    if(!v.inside(area)||!v.party.includes(FarmLife.role)||FarmYears.future())return false;
    const w=time.wilmington||time;
    const night=Date.UTC(w.year,w.month,w.day-(w.minutes<405?1:0));
    const id=[model.profile.id,FarmLife.role,night,time.preview].join('.');
    if(settled===id)return false;
    settled=id;
    if(exact)return false;
    FarmFollow.end();clearInput();
    return true;
  }
  function rebuild({from,previous,doorId,arriveAt,meeting,exact=false}={}){
    stairFlight=null;
    const wasSeated=['wilm-queen','wilm-tent'].includes(sitting?.id)&&FarmWilmingtonVisit.bedtime(time);
    if(sitting)standUp(false);
    sharedHousehold();
    currentHouse=model.houses.find(h=>h.id===houseId)||null;
    if(scene==='inside'&&!currentHouse&&!townMaps.includes(area)&&!elsewhere(area)){scene='outside';houseId=null;Object.assign(player,{x:0,y:129});}
    if(scene==='outside')area=null;
    const concourse=FarmMall.closedWing(area,time);
    if(concourse){
      if(modal.open)closeModal();
      from=doorId=area==='food-spencer-back'?'food-spencer':area;
      area=concourse;previous=null;arriveAt=null;
      clearInput();note(from==='food-games'&&FarmTilt.era(time)?'Tilt is locked. You can see through the glass.':'The shops are closed. The mall doors are still open.',4);
    }
    const street=FarmIV.blocked(area,time);if(street){from=area;area=street;previous=null;}
    if(FarmCherokee.locked(area,time)){
      from=area;area='cherokee-lane';previous=null;
      clearInput();note('The key no longer fits.',4);
    }
    if(area==='cep-room'&&FarmCep.locked(time)){
      area='cep-court';from='cep-room';previous=null;
    }
    if(currentHouse){
      const base=sourceMap();
      if(!area||!({rabbit:['rabbit','upstairs','yard'],parents:['parents','parents-up','parents-loft','parents-yard']}[base]||[]).includes(area))area=base||null;
    }
    if(FarmWilmingtonVisit.travel(area,time))time=FarmNight.timeFor(model);
    if(FarmWilmingtonVisit.locked(area,time)){
      clearInput();currentHouse=houseId=null;previous=null;from='parents';
      area='neighbor-street';arriveAt=null;note(FarmWilmingtonVisit.message,4);
    }
    const settle=settleOnce(exact)||wasSeated&&FarmWilmingtonVisit.inside(area)&&FarmWilmingtonVisit.party.includes(FarmLife.role);
    if(settle){area=FarmLife.role==='luna'?'parents-loft':'parents-up';previous=null;}
    if(area!=='parents-yard')yardEntrance=null;
    else if(from)yardEntrance=doorId;
    window.FarmKit?.record?.(area,time);
    FarmKeepsakes.advance(time);
    FarmTowns.report(area);
    const place=FarmSoils.place(area||(scene==='outside'?'outside':'room-'+houseId));
    materials=model.visiting?null:FarmMaterials.region(place);
    map=area?(materials?materials.collect(()=>areaFor(area)):areaFor(area)):null;
    FarmTowns.addRoad(area,map);
    if(map&&(window.FarmPyongyang?.has(area)||FarmTowns.has(area)&&FarmTowns.key==='pyongyang'))
      FarmPyongyangPeople.attach(area,map);
    if(map){
      window.FarmBackroad?.prepare?.(area,map,time);
      window.FarmMidnight?.prepare?.(area,map,time);
      window.FarmSwap?.place?.(area,map);
      if(map)window.FarmDayOff?.place?.(area,map);
      if(map)window.FarmNocturne?.place?.(area,map);
      window.FarmSkyTown?.place?.(area,map);
      window.FarmFlats?.place?.(area,map);
      window.FarmWires?.place?.(area,map);
      window.FarmLot?.place?.(area,map);
      FarmWeDoors.place(area,map,time);
      FarmDeskCopies.place(area,map,time);
      FarmABCTablets.place(area,map);
      materials?.finish(map);
    }
    window.FarmScore?.update(area||"outside",time,playing);
    doors=model.houses.map((h,i)=>({kind:'door',id:h.id,y:doorY,index:i,home:FarmDay.homeKind(h,model.profile)}))
      .filter(d=>d.index===0||d.home!=='parents').map((d,i)=>({...d,x:-i*spacing}));
    signs=doors.map(door=>({kind:'sign',id:'post:'+door.id,label:'Porch sign',door,
      x:door.x-26,y:125,hitbox:{x:door.x-38,y:104,w:24,h:25}}));
    blocks=[];solidColumns.clear();actors=[];hasSwitchable=false;residentsByWing=[];phone=null;exitPoint=null;yardMap=null;
    if(scene==='outside'){
      bounds={x:-(doors.length-1)*spacing-119,y:43,w:(model.houses.length-1)*spacing+374,h:204};
      if(!model.visiting&&window.FarmYard&&window.FarmYardMap&&window.FarmYardArt)yardMap=FarmYardMap.make(addProp);
      function scenery(key,x,y){
        const local=yardMap?.natural(key,x,y);
        if(!local&&materials&&['tree','pine','fence','planter'].includes(key)){
          if(!materials.collect(()=>FarmMaterials.stamp(key,x,y,art().stamp(key))))return;
        }
        if(!yardMap?.removed(key,x,y))addProp(key,x,y);
      }
      for(const d of doors){
        if(d.home==='rabbit'){
          addBlock('cottage',d.x-51,72,96,32);
          FarmGarage.outsideBlocks(addBlock,d.x,time);
          scenery('tree',d.x+FarmHowse.oak.x,FarmHowse.oak.y);
        }else addProp('cottage',d.x+3,110);
        addProp('sign',d.x-26,120);
        for(const [key,dx,y] of FarmGarage.yard(yard,d))scenery(key,d.x+dx,y);
        if(d.index<doors.length-1)addProp('sign',d.x-57,158);
      }
      for(let n=Math.floor(bounds.x/24)-1;n<=Math.ceil((bounds.x+bounds.w)/24);n++){
        scenery((n%5+5)%5===1?'pine':'tree',n*24+art().noise(n,4)%12,38+art().noise(n,3)%9);
      }
      addWater();
      for(const x of [166,214]){scenery('tree',x,106);scenery('fence',x+6,188);}
    }else if(map){
      bounds=map.bounds;
      for(const b of map.blocks){
        const block=addBlock(b.key,b.x,b.y,b.w,b.h);
        if(b.yardId)block.yardId=b.yardId;
      }
      if(from){
        const landmark=arriveAt&&map.targets.find(t=>t.id===arriveAt);
        const arrival=landmark||map.targets.find(t=>from==='parents'&&t.to==='family-nc'||t.to===from&&t.id===doorId)?.arrival||map.targets.find(t=>t.to===from)?.arrival||map.spawn;
        Object.assign(player,{x:arrival.x,y:arrival.y,face:arrival.face||(from==='outside'&&area==='town'?'right':from==='outside'?'up':'down')});
      }
      phone=map.targets.find(t=>t.kind==='phone')||null;
      exitPoint=map.targets.find(t=>t.id==='exit')||null;
      addActors(previous,meeting);
      hasSwitchable=actors.some(a=>a.person.switchId);
      if(area==='parents')window.FarmWilmingtonVisit?.prepare(localActors(),time,passable);
      window.FarmChildWorld?.prepare?.({area,map,time,actors,clock,player,makeActor,passable,previous});
      window.FarmLater?.prepare?.({area,map,time,actors,player,passable});
      window.FarmFootsteps?.prepare?.({area,map,time,actors,makeActor,passable});
    }else{
      const count=rooms();
      bounds={x:-84,y:42,w:168+(count-1)*roomW,h:112};
      for(let i=0;i<count;i++){
        for(const o of roomObjects(i)){
          if(materials&&!materials.collect(()=>FarmMaterials.stamp(o.key,o.x,o.y,art().stamp(o.key))))continue;
          addProp(o.key,o.x,o.y);
        }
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
    if(!map&&materials)materials.finish({blocks,bounds,targets:[]});
    banks=materials?FarmBanks.make(place,map):[];
    const toolBin=place==='outside'&&doors[0]?.home==='rabbit'?FarmHowse.toolBin:undefined;
    garden=!model.visiting&&window.FarmYardMap?.garden(place,addBlock,map,blocks,materials,toolBin);
    FarmWalkies.place({area:area||'outside',model,time,actors,makeActor,passable,previous});
    placePlayer();
    map?.pyongyangStep?.(player,0,groundClear);
    route=[];destination=null;player.walking=false;player.stride=0;moving=false;
    if(settle){
      const spot=map.spots[FarmLife.role];
      sitting={kind:'bed',id:area==='parents-loft'?'wilm-tent':'wilm-queen',...spot.approach};
      Object.assign(player,{x:spot.x,y:spot.y,face:'down'});
    }
    selected=null;updateNear();resize();updateHud();
  }
  function guestClosing(t=FarmDay.time()){
    return FarmWilmingtonVisit.locked(area,t)||model.visiting&&!model.houseKey&&houseId==='home'&&!FarmKeys.canEnter(false);
  }
  function enter(id,yardDoor=null,exact=false){
    const parent=model.houses.find(h=>h.id===id&&FarmDay.homeKind(h,model.profile)==='parents');
    const door=doors.find(d=>d.id===id)||(parent&&{x:0});if(!door)return;
    if(parent){
      time=FarmNight.timeFor(model);
      if(!yardDoor&&closedDoor('parents',time))return false;
    }
    if(model.visiting&&id==='home'&&!FarmKeys.canEnter(model.houseKey))return note('Rabbit’s Howse is closed. Visiting hours: 6:45 AM–8:30 PM.');
    clearInput();returnSpot={x:door.x,y:doorY+9};scene='inside';houseId=id;Object.assign(player,{x:0,y:135,face:'up'});
    statusMessage='';gateUntil=clock+.35;
    if(yardDoor)area='parents-yard';
    rebuild(yardDoor?{from:yardDoor==='front'?'parents':'neighbor-street',doorId:yardDoor,exact}:{from:'outside',exact});
    paint();return true;
  }
  function leave(){
    if(area?.startsWith('parents')){
      // The front door always opens onto its own porch, including on a cold start.
      area='parents';houseId=null;
      changeArea({to:'neighbor-street',id:'family-nc'});return;
    }
    laneReturn();
  }
  function laneReturn(){
    clearInput();standUp();scene='outside';houseId=null;Object.assign(player,returnSpot||{x:0,y:129},{face:'down'});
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
    const playingKids=window.FarmChildWorld?.step?.({actors:localActors(),area,time,clock,player,dt,pathTo,travel,animate,sitting,dist,note});
    if(area==='food-games')FarmTiltStaff.tick(actors,dt,clock,player,travel,animate,pathTo);
    if(FarmWilmingtonSchools.has(area))FarmStudents.tick(actors,area,time,dt,clock,player,travel,animate,pathTo);
    for(const a of actors){
      if(playingKids?.has(a)||a.person.tiltStaff||a.person.studentSeat?.fixed)continue;
      if(prayer?.target===a&&clock<prayer.until&&!a.online){animate(a,0);continue;}
      if(a.role==='ramya'&&time.returnTrip&&(area==='airport'||FarmReturnTerminals.hall(area))&&!FarmFollow.target){
        if(dist(a,player)>29){
          if(clock>=(a.companionRetry||0)){
            a.companionPath=pathTo(player,{...player,kind:'person'},a);a.companionRetry=clock+.6;
          }
          const dest=a.companionPath?.[0];
          if(dest){
            const n=travel(a,dest.x,dest.y,dt*55);animate(a,n);
            if(dist(a,dest)<1||!n)a.companionPath.shift();
          }
        }else animate(a,0);
        continue;
      }
      if(map?.stepActor?.(a,{player,dt,clock,pathTo,travel,animate,dist,note}))continue;
      if(a.carried){a.x=player.x;a.y=player.y;a.face=player.face;continue;}
      if(a.awakeUntil&&clock>a.awakeUntil){a.awakeUntil=0;if(a.bed)a.asleep=true;}
      if(a.role==='luna'&&a.anchor.cinema){
        const jump=Math.floor(clock/12)%4===2,goal=jump?map.spots.trampoline:a.anchor;
        if(a.cinemaJump!==jump){a.cinemaJump=jump;a.cinemaPath=pathTo(goal,null,a);}
        const dest=a.cinemaPath?.[0];if(dest){const step=travel(a,dest.x,dest.y,dt*24);animate(a,step);if(dist(a,dest)<.1)a.cinemaPath.shift();else if(!step)a.cinemaPath=[];}
        else animate(a,0);continue;
      }
      if(a.role==='mei'&&time.countdown&&FarmYears.age()<8&&!a.bed&&!a.trip){
        const luna=actors.find(b=>b.role==='luna');
        if(luna&&dist(a,luna)>20){
          if(!a.countPath?.length&&clock>(a.countRetry||0)){a.countPath=pathTo(luna,luna,a);a.countRetry=clock+1;}
          const goal=a.countPath?.[0];if(goal){const step=travel(a,goal.x,goal.y,dt*20);animate(a,step);if(dist(a,goal)<.1||!step)a.countPath.shift();continue;}
        }
        if(luna&&dist(a,luna)<23){animate(a,0);continue;}
      }
      if(area==='ihop'&&a.id==='walk:Chef'&&FarmDay.role(model.profile)==='jason'&&time.day%3===0&&!a.greeted&&dist(a,player)<105){
        if(!a.greetPath?.length&&clock>(a.greetRetry||0)){a.greetPath=pathTo(player,{...player,kind:'person'},a);a.greetRetry=clock+1;}
        if(dist(a,player)<21){a.greeted=true;a.rest=4;a.face=facing(player.x-a.x,player.y-a.y);note('Chef: Hey man! ✋ High five!',5);animate(a,0);continue;}
        const goal=a.greetPath?.[0];if(goal){const step=travel(a,goal.x,goal.y,dt*23);animate(a,step);if(dist(a,goal)<.1||!step)a.greetPath.shift();continue;}
      }
      if(a.rest>0){a.rest-=dt;animate(a,0);continue;}
      if(a.trip){followTrip(a,dt);continue;}
      if(a.task&&FarmHearth.routine(a,time,clock))continue;
      if(a.anchor.path?.length){
        const path=a.anchor.path, dest=path[a.nextStop]||a.anchor;
        const step=travel(a,dest.x,dest.y,a.speed*dt);
        animate(a,step);
        if(a.person.ornament)FarmJing.step(a,clock,player,step);
        if(!step||dist(a,dest)<.01){
          if(a.walkies)FarmWalkies.turn(a,!step);
          else{a.nextStop=(a.nextStop+1)%path.length;a.rest=.45;}
        }
        continue;
      }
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
  // Both sides of a shared home use the same clock and the same casting
  // rules. A lookup doesn't visit the room, mutate a save or move a player.
  function routineFor(role){
    if(!model||!['jason','ramya','mei','luna'].includes(role))return null;
    const t=FarmNight.timeFor(model);
    if(FarmYears.future())return {place:'rabbit',activity:'Looking through old photographs'};
    const place=FarmDay.location(role,'rabbit',t);
    if(t.returnTrip&&!FarmReturnTrip.atHome(t.returnTrip))return {place,activity:t.returnTrip.label,townId:t.returnTrip.townId};
    const a=area===place&&time?.key===t.key&&actors.find(a=>a.role===role);
    const w=FarmWilmingtonVisit.inside(place)?t.wilmington||t:t;
    const asleep=role==='jason'?w.sleep:role==='ramya'?w.ramyaSleep:role==='luna'?w.bedtime||w.nap:w.meiSleep;
    let activity;
    if(FarmDay.inBed(role,place,t))activity=(a?.bed?a.asleep:asleep)?'Sleeping':'Settling in';
    else if(place==='food-pine-valley')activity=role==='luna'?'Playing in the sandbox':'Browsing the shelves';
    else if(place==='school')activity='At preschool';
    else if(place==='parents-up'&&role==='jason')activity='Working on Ancestral';
    else if(place==='parents')activity=t.breakfast?'Having breakfast':'Visiting Susie and Mark';
    else if(place==='ihop')activity=t.lateLaptop?'Working over coffee':'Having pancakes';
    else if(place==='cowboys')activity='At Cowboys Fit';
    else if(role==='ramya'&&FarmWalkies.walking(place))activity='Out for walkies';
    else if(place==='town')activity='Out for a walk';
    else if(place==='upstairs')activity=t.nap?'Resting':'Watching cartoons';
    else if(t.breakfast)activity='Having breakfast';
    else{
      const task=a?.task||FarmHearth.position(role,t,place)?.task;
      activity=task?.title==='Ancestral'?'Working on Ancestral':task?.title||'At home';
    }
    return {place,activity};
  }
  // Called by the porch on a returning player's first turn only. Never move
  // someone who has already started playing, or take them out of a visit.
  function takeTurn(role){
    if(!available()||!sharedWorld()||role!==FarmLife.role||FarmYears.age()!==3||FarmDay.time().preview||
      scene!=='outside'||held.size||destination||sitting||FarmHands.busy||dist(player,{x:0,y:129})>3)return false;
    const routine=routineFor(role);
    if(!routine)return false;
    const {place}=routine;
    sharedHousehold();
    time=FarmNight.timeFor(model);
    if(place==='rabbit'||place==='upstairs'){
      enter('home');
      if(place==='upstairs')changeArea({to:place});
    }else if(['parents','parents-up','parents-loft'].includes(place)){
      if(!visitParents())return false;
      if(sitting?.kind==='bed')return true;
      if(place!=='parents')changeArea({to:place});
    }else if(role==='ramya'&&FarmWalkies.walking(place)){
      if(place!=='outside')visitPlace(place);
      return true;
    }else if(townMaps.includes(place))visitPlace(place);
    if(area!==place||!map)return false;
    const spot=map.spots[role],desk=place==='parents-up'&&role==='jason'&&map.targets.find(t=>t.id==='tiny-laptop');
    const start=FarmDay.inBed(role,place,time)?spot?.approach:
      desk||FarmHearth.position(role,time,place)||(!spot?.approach&&spot)||map.seats[0];
    if(start)Object.assign(player,{x:start.x,y:start.y,face:desk?'up':start.face||'down'});
    placePlayer();centerCamera();updateNear();updateHud();paint();return true;
  }
  function sharedPlace(){
    if(scene==='outside')return 'outside';
    if(houseId&&houseId!=='home'&&sourceMap()==='rabbit')return null;
    return FarmTowns.has(area)?area+':'+FarmTowns.key:area||null;
  }
  const sharedDay=()=>(time.year+FarmYears.age()-3)*10000+(time.month+1)*100+time.day;
  function presence(){
    if(!playing||!time)return null;
    const townId=area&&time.wilmingtonStay&&FarmWilmingtonVisit.party.includes(FarmLife.role)?FarmTowns.cityFor(area):'';
    return {place:sharedPlace(),...(townId?{townId}:{}),day:sharedDay(),age:FarmYears.age(),minutes:time.minutes,preview:!!time.preview,ticking:!!time.ticking,x:Math.round(player.x),y:Math.round(player.y),face:player.face,walking:player.walking};
  }
  // Aim at the leader's footprints, not a fixed compass offset. Around a
  // corner the follower reaches the turn before facing in the new direction.
  let tracks=[],detour=[],blocked=0,tryAt=0;
  // Stay with the actual resident (including the walk to the door). Only
  // look up their next room once they have left the current scene. A local
  // trail never borrows a peer's last position, age or clock.
  function localTrail(role){
    if(!playing||!FarmSpaceTime.allowed()||role===FarmLife.role||
      !['jason','ramya','mei','luna'].includes(role)||FarmTogether.pose(role))return null;
    if(sharedWorld()!==model.world||modal.open&&FarmNight.timeFor(model).key!==time.key)checkTime();
    let actor=localActors().find(a=>a.role===role),origin;
    if(!actor){
      const home=model.houses.find(h=>h.residents.some(p=>FarmDay.role(p)===role));
      if(!home)return null;
      const person=home.residents.find(p=>FarmDay.role(p)===role);
      const past=time.preview&&!model.world&&person.story&&FarmFamilyHistory.residence(role,time)!=='';
      const place=past?FarmFamilyHistory.find(role,time)?.door:FarmDay.location(role,'rabbit',time);
      if(!place||FarmIV.blocked(place,time))return null;
      const house=place.startsWith('parents')?model.houses.find(h=>FarmDay.homeKind(h,model.profile)==='parents'):
        ['rabbit','upstairs'].includes(place)?home:null;
      const find=()=>localActors().find(a=>past?a.person.historyId===role||a.person.ivKey===role:a.role===role);
      const townId=time.returnTrip?.map===place?time.returnTrip.townId:null;
      if((area||'outside')!==place||house&&house.id!==houseId||place==='airport'&&townId&&FarmTowns.key!==townId){
        if(!house&&place!=='outside'&&!townMaps.includes(place)&&!elsewhere(place))return null;
        origin={map:area,house:houseId,townId:FarmTowns.key,scene,x:player.x,y:player.y,face:player.face};
        if(!standWhere({map:place,house:house?.id,townId,scene:place==='outside'?'outside':'inside',x:0,y:129,face:'up'}))return null;
        tracks=[];
      }
      actor=find();
      if(!actor){if(origin)standWhere(origin);return null;}
    }
    if(actor.carried)return null;
    // Deep beds can be more than a normal follow distance from the floor.
    const {x,y}=actor.bed?.approach||actor;
    return {...presence(),x,y,face:actor.face,walking:actor.walking,localActor:actor,origin};
  }
  // One jump to a resident uses the same collision checks as joining a walk.
  function landBeside(name){
    if(!playing||modal.open||!FarmSpaceTime.allowed())return false;
    return landByActor(localActors().find(a=>a.person?.name===name&&!a.carried),false);
  }
  function landByActor(actor,visiting=true){
    if(!actor||actor.carried)return false;
    const {x,y}=actor.bed?.approach||actor;
    return joinTrail({...presence(),x,y,face:actor.face,localActor:actor},visiting);
  }
  // Visit is a single trip. It never adopts the target's identity or starts Follow.
  function visitFace(id,home=false){
    if(!playing||!FarmSixChurch.admin()||!FarmFaces.ids.includes(id))return false;
    if(id===FarmLife.role||id===FarmSixChurch.form())return toast('You’re already here.');
    if(!FarmSpaceTime.allowed())return toast('Return to the present to visit.');
    FarmFollow.end();
    if(modal.open)closeModal();
    if(FarmTowns.guiding)FarmTowns.guide('');
    if(home){
      if(FarmReturnTrip.party.includes(id)){returnHomeNow({frontDoor:'outside'});return true;}
      if(FarmDay.parents(id))return visitParents('front');
      const address=FarmSpaceAtlas.visits[id];
      if(address&&['food-riverwalk','newyork-street'].includes(address))
        return note('No home is mapped for this person yet.',4);
      if(address&&FarmElsewhere.isArea(address)){visitPlace(address);return true;}
      return note('No home is mapped for this person yet.',4);
    }
    const role=FarmTogether.members().find(k=>FarmJoin.castId(k)===id)||id;
    const live=FarmTogether.pose(role);
    if(live)return joinTrail(live,true)||note('That door is closed right now.',3);
    if(FarmFollow.roles.includes(id)){
      if(joinTrail(localTrail(id),true))return true;
      return note('Can’t reach '+FarmFollow.name(id)+' right now.',3);
    }
    const now=FarmDay.time();
    if(FarmDay.parents(id)&&!(id==='susie'&&FarmKin.pine(now))){
      const room=FarmDay.location(id,'parents',now);
      if(FarmWilmingtonVisit.inside(room)){
        if(!visitParents())return false;
        if(area!==room)changeArea({to:room,exact:true});
      }else visitPlace(room);
      const parent=localActors().find(a=>a.role===id||id==='mark'&&a.id==='past:call-mark');
      if(parent)return landByActor(parent);
    }
    const stop=FarmSpaceAtlas.faceStop(id,now);
    if(stop){
      visitPlace(stop.place);
      const resident=localActors().find(a=>a.id===stop.actor);
      if(resident)return landByActor(resident);
    }
    // Profiles without a room meet at the public station. No home, contact,
    // shared player or persistent schedule is created for the character.
    const guest={...FarmSixChurch.actor(id,now),id:'meeting:'+id,meeting:id,switchId:id,
      name:FarmSixChurch.formName(id),line:'I’m glad you came.'};
    changeArea({to:'elsewhen',meeting:guest});
    return landByActor(localActors().find(a=>a.person.meeting===id));
  }
  function fallIn(p,visiting){
    if(p.localActor?.bed&&passable(p.x,p.y)){
      Object.assign(player,{x:p.x,y:p.y,face:'up',walking:false,stride:0});
      return;
    }
    const [u,v]=directions[p.face]||[0,1];
    const offsets=visiting?[[-1,0],[1,0],[0,1],[0,-1]]:[[-u,-v],[-v,u],[v,-u],[u,v]];
    // Arrive within talking distance for a visit. Following leaves walking room.
    for(const gap of visiting?[15,12,19,23,27]:[19,15,12,23,27]){
      for(const [x,y] of offsets){
        const a=p.x+gap*x,b=p.y+gap*y;
        if(!passable(a,b))continue;
        Object.assign(player,{x:a,y:b,face:facing(-x,-y),walking:false,stride:0});
        return;
      }
    }
    Object.assign(player,{x:p.x,y:p.y,face:p.face});placePlayer();
  }
  function joinTrail(p,visiting=false){
    if(!p||!playing||!FarmSpaceTime.allowed())return false;
    if(p.localActor){
      if(!localActors().includes(p.localActor))return false;
      const origin=p.origin||{x:player.x,y:player.y,face:player.face};
      if(modal.open)closeModal();
      clearInput();standUp();fallIn(p,visiting);
      if(dist(p,player)>42||!passable(player.x,player.y)){
        if(p.origin)standWhere(origin);else Object.assign(player,origin);
        return false;
      }
      return beginTrail(p);
    }
    const [place,city,extra]=p.place.split(':');
    if(extra!==undefined||!!city!==FarmTowns.has(place)||city&&!FarmTowns.all.some(t=>t.id===city))return false;
    const home=['rabbit','upstairs','yard'].includes(place)?'rabbit':
      ['parents','parents-up','parents-loft','parents-yard'].includes(place)?'parents':'';
    const house=home&&model.houses.find(h=>FarmDay.homeKind(h,model.profile)===home);
    if(home?!house:place!=='outside'&&!townMaps.includes(place)&&!elsewhere(place))return false;
    const age=p.age??3,year=Math.floor(p.day/10000)-age+3,m=Math.floor(p.day/100)%100,day=p.day%100;
    const date=new Date(Date.UTC(year,m-1,day));
    if(year<1900||year>2199||date.getUTCMonth()!==m-1||date.getUTCDate()!==day)return false;
    const before=FarmDay.position(),oldAge=FarmYears.age();
    const origin={map:area,house:houseId,townId:FarmTowns.key,scene,x:player.x,y:player.y,face:player.face};
    if(age!==oldAge)FarmLife.set('age',age);
    const preview=p.preview??(p.day!==sharedDay());
    FarmDay.restoreClock(preview?{previewDate:date.toISOString().slice(0,10),
      preview:p.minutes??time.minutes,ticking:!!p.ticking}:{previewDate:null,preview:null});
    recast();
    // Another character may have keys that this player doesn't. A redirect
    // to the street is not a landing and must not trigger a sync every frame.
    const landed=p.day===sharedDay()&&!FarmIV.blocked(place,time)&&standWhere({
      map:place,house:house?.id,townId:city,scene:place==='outside'?'outside':'inside',x:p.x,y:p.y,face:p.face});
    if(landed&&sharedPlace()===p.place)fallIn(p,visiting);
    if(!landed||sharedPlace()!==p.place||dist(p,player)>42||!passable(player.x,player.y)){
      if(age!==oldAge)FarmLife.set('age',oldAge);
      FarmDay.restoreClock(before);recast();
      if(landed)standWhere(origin);
      return false;
    }
    return beginTrail(p);
  }
  function beginTrail(p){
    if(FarmTowns.guiding)FarmTowns.guide('');
    tracks=[{x:p.x,y:p.y}];detour=[];blocked=tryAt=0;
    centerCamera();updateNear();updateHud();paint();ui.canvas.focus({preventScroll:true});
    return true;
  }
  function trailStep(p,dt){
    const last=tracks.at(-1);
    const changed=sharedPlace()!==p.place||p.day!==sharedDay()||p.age&&p.age!==FarmYears.age()||
      typeof p.preview==='boolean'&&(p.preview!==time.preview||p.preview&&
      (p.ticking!==time.ticking||Math.abs(time.minutes-p.minutes)>(p.ticking?1:0)));
    if(changed||!last||dist(p,last)>82||dist(p,player)>155){
      if(!joinTrail(p))FarmFollow.end('That doorway is closed. Follow stopped.');
      else FarmTogether.flush();
      return 0;
    }
    if(dist(p,last)>=1)tracks.push({x:p.x,y:p.y});
    let left=18,i=tracks.length-1;
    while(i>0&&left>=dist(tracks[i],tracks[i-1])){
      left-=dist(tracks[i],tracks[i-1]);i--;
    }
    let goal=tracks[i];
    if(i>0){
      const prev=tracks[i-1],k=left/dist(prev,goal);
      goal={x:goal.x+(prev.x-goal.x)*k,y:goal.y+(prev.y-goal.y)*k};
      tracks.splice(0,i-1);
    }else if(dist(p,player)<=21&&!detour.length){
      const target=p.localActor||p;
      player.face=facing(target.x-player.x,target.y-player.y);
      return 0;
    }
    const aim=detour[0]||goal,gap=dist(aim,player);
    if(gap<1){if(detour.length)detour.shift();return 0;}
    const amount=Math.min(dt*speed*(gap>15?1.45:1.1),gap);
    const moved=travel(player,aim.x,aim.y,amount);
    if(moved>.001){blocked=0;return moved;}
    blocked+=dt;
    if(blocked>1.45){
      fallIn(p);tracks=[{x:p.x,y:p.y}];detour=[];blocked=0;
    }else if(clock>=tryAt){
      tryAt=clock+.3;detour=pathTo(goal,null);
    }
    return 0;
  }
  function porchStart(host,friend){
    const beside=(reserveEntry=false)=>{
      const place=sharedPlace();
      const nearby=visibleActors().filter(a=>a.online);
      if(friend?.place===place)nearby.push(friend);
      if(!reserveEntry&&!nearby.some(a=>dist(player,a)<=17))return;
      // Guests can arrive before the organizer or at the same time. Give
      // each family member a different first choice and check everyone here.
      const spots=[[22,0],[-22,0],[0,-27],[22,-27],[-22,-27],[44,0],[-44,0]];
      const first=FarmLife.role==='ramya'?1:FarmLife.role==='luna'?2:0;
      for(let i=0;i<spots.length;i++){
        const [dx,dy]=spots[(first+i)%spots.length];
        const x=player.x+dx,y=player.y+dy;
        if(!passable(x,y)||nearby.some(a=>dist({x,y},a)<18))continue;
        Object.assign(player,{x,y,face:dx>0?'left':dx<0?'right':'down'});
        centerCamera();updateNear();paint();break;
      }
    };
    // A holiday arrival can already be in the same front hall as the host.
    // Leave room beside the door even before the first position arrives.
    if(scene!=='outside'){
      if(!host&&area==='parents'&&!FarmDay.time().preview){
        beside(true);
      }
      return;
    }
    if(Math.hypot(player.x,player.y-129)>3)return;
    // If the invitation came from home, ring that doorbell. Otherwise
    // meet on the lane and use directions for the rest of the walk.
    if(!host&&friend?.day===sharedDay()&&!FarmDay.time().preview){
      if(['parents','parents-up','parents-loft','parents-yard'].includes(friend.place)){
        if(!visitParents(friend.place==='parents-yard'?'driveway':undefined)||sitting?.kind==='bed')return;
        if(friend.place!==area)changeArea({to:friend.place});
        return beside();
      }
      if(['rabbit','upstairs','yard'].includes(friend.place)){
        goHome();
        if(friend.place!=='rabbit')changeArea({to:friend.place});
        return beside();
      }
    }
    const x=host?-14:14;
    if(passable(x,129))Object.assign(player,{x,face:host?'right':'left'});
    beside();
  }
  // A local routine keeps its place offstage while the other player is
  // online. Reactions, conversations and collision checks only see the
  // active cast. Keep the array stable for scenes that run over many frames.
  let castSource,castRole,castList,castCount,shownPeer='',castForm,hasSwitchable=false;
  function localActors(who=window.FarmTogether?.peerRole()){
    // A form can change while already in the room. Keep its stand-in on
    // schedule, but out of the drawing, collisions and interaction targets.
    const form=hasSwitchable&&window.FarmSixChurch?.form();
    // Partners can be playing different parts of the same day. Only swap
    // the seated family for a live sprite if that player is in this scene.
    if(who&&time?.returnTrip&&(map?.tripParty||FarmReturnTrip.has(area))){
      who=who.split(',').filter(k=>!FarmReturnTrip.party.includes(k)||FarmTogether.pose(k)?.place===sharedPlace()).join(',');
    }
    if(!who&&!form){castSource=castList=null;return actors;}
    if(castSource!==actors||castRole!==who||castCount!==actors.length||castForm!==form){
      castSource=actors;castRole=who;castCount=actors.length;castForm=form;
      const live=who?who.split(','):[];
      castList=actors.filter(a=>!live.includes(a.role)&&(!form||a.person.switchId!==form));
    }
    return castList;
  }
  function visibleActors(){
    const who=window.FarmTogether?.peerRole(),list=localActors(who);
    if(who&&FarmTogether.familyActive())return [...list,...FarmTogether.guests(sharedPlace(),sharedDay())];
    const visitor=who&&FarmTogether.companion(sharedPlace(),sharedDay());
    return visitor?[...list,visitor]:list;
  }
  // A packet lands on the player's side of walls and water, not directly
  // beneath a cloud that may be passing over rooftops.
  function dropSeeds(sx,sy,count){
    if(model.visiting||sitting?.asleep||!available())return false;
    const sign=sx<player.x?-1:1;
    const spots=[[32,4],[-32,4],[22,22],[-22,22],[0,30],[22,-22],[-22,-22],[0,-32],[20,0],[-20,0]];
    let x=Math.round(player.x),y=Math.round(player.y);
    for(const [dx,dy] of spots){
      const spot={x:Math.round(player.x+dx*sign),y:Math.round(player.y+dy)};
      if(spot.x<camera.x+12||spot.x>camera.x+width-12||spot.y<camera.y+40||spot.y>camera.y+height-24||
        seedBags.some(b=>dist(b,spot)<21)||map?.abcTablets?.some(({hitbox:b})=>
          spot.x>=b.x-12&&spot.x<=b.x+b.w+12&&spot.y>=b.y-3&&spot.y<=b.y+b.h+23))continue;
      let clear=true;
      for(let j=1;j<=8;j++)if(!passable(player.x+dx*sign*j/8,player.y+dy*j/8)){clear=false;break;}
      if(clear){x=spot.x;y=spot.y;break;}
    }
    if(seedBags.length>=3)seedBags.shift();
    const packet=FarmYard.seedPacket(count,seedBags.length?nextSeed:undefined);
    nextSeed=packet.next;
    seedBags.push({kind:'seeds',id:'cloud-seeds:'+clock,label:count+' seeds · '+packet.label,packet,sx,sy,x,y,count,
      place:sharedPlace(),house:houseId,day:sharedDay(),lands:clock+.85,hitbox:{x:x-12,y:y-23,w:24,h:26}});
    return true;
  }
  function pickSeeds(bag){
    if(!seedBags.includes(bag)||clock<bag.lands||bag.retry>clock||!reachable(player,bag))return;
    if(!FarmYard.addSeeds(bag.count,bag.packet.offset)){bag.retry=clock+3;return;}
    seedBags.splice(seedBags.indexOf(bag),1);
    note('+'+bag.count+' seeds · '+bag.packet.label,4);
  }
  function targets(){
    const people=visibleActors();
    const list=scene==='outside'?[...people,...doors,...signs,townGate,FarmTowns.gate,...(yardMap?.targets||[])]:map?[...people,...map.targets]:[...people,phone,exitPoint].filter(Boolean);
    if(materials)list.push(...materials.targets(FarmYard.selected));
    if(garden)list.push(...garden.targets);
    if(['line','can'].includes(FarmYard.selected))list.push(...banks);
    if(seedBags.length){
      seedBags=seedBags.filter(b=>b.place===sharedPlace()&&b.house===houseId&&b.day===sharedDay());
      for(const b of seedBags)if(clock>=b.lands)list.push(b);
    }
    return list;
  }
  function updateNear(){
    let best=null,score=Infinity;
    if(area==='london-city')FarmLondon.tick(player);
    yardMap?.bank(player);
    const list=targets();
    const stale=t=>(t?.kind==='person'||t?.kind==='seeds')&&!list.includes(t);
    if(stale(selected)||stale(destination?.hit))clearInput();
    for(const t of list){
      const d=dist(player,t.bed?.approach||FarmMaterials.point(t,player));
      if(t.kind==='seeds'&&d<=11&&available()){pickSeeds(t);continue;}
      // The guide is always within reach. Give nearby doors and objects priority.
      const weight=t.id==='party-guide'?20:t.resource==='prop'?-15:t.resource==='turf'?8:0;
      if(d+weight<score&&reachable(player,t)){best=t;score=d+weight;}
    }
    near=best;
  }
  function destinationName(t){
    if(t.label)return t.label;
    if(t.kind==='door')return model.houses[t.index]?.name||'Home';
    if(t.kind==='person')return t.person.name||'Family';
    return t.kind==='phone'?'House phone':'Homestead lane';
  }
  function cycleTarget(step){
    const list=scene==='outside'?[...visibleActors(),...doors,...signs,...seedBags.filter(b=>clock>=b.lands)]:targets();
    if(!list.length)return;
    const index=selected?list.findIndex(t=>t.id===selected.id&&t.kind===selected.kind):-1;
    clearInput();selected=list[index<0?(step<0?list.length-1:0):(index+step+list.length)%list.length];
    statusMessage='';updateHud();paint();
  }
  function cycleTool(step){
    if(model.visiting)return cycleTarget(step);
    if(!FarmHands.busy){clearInput();FarmYard.cycle(step);}
  }
  function swing(hit,quick=false){
    if(FarmHands.busy)return;
    clearInput();
    const k=FarmYard.selected;
    const contact=hit&&FarmMaterials.point(hit,player);
    if(contact&&(contact.x!==player.x||contact.y!==player.y))player.face=facing(contact.x-player.x,contact.y-player.y);
    const source=materials;
    FarmHands.start(k,player,clock,contact,()=>{
      if(source!==materials||FarmYard.selected!==k)return;
      if(k==='sword'||k==='sickle'){
        const [vx,vy]=directions[player.face]||[0,1];
        // Only explicit encounter targets can accept a sword hit. Story
        // characters, visitors and pets are never part of the hit test.
        if(k==='sword')map?.swordStrike?.({x:player.x,y:player.y,vx,vy,radius:21});
        let cut=false;
        for(const t of targets()){
          if(!['grass','turf'].includes(t.resource)&&!(k==='sickle'&&t.resource==='soil'&&FarmYard.visual(t).stage==='ripe'))continue;
          const x=t.x-player.x,y=t.y-player.y;
          if(x*vx+y*vy>=-2&&Math.hypot(x,y)<=21&&reachable(player,t,21)){
            if(FarmYard.use(t,quick))cut=true;
          }
        }
        return cut;
      }
      if(hit&&reachable(player,hit))return FarmYard.use(hit,quick);
    });
  }
  function toolTarget(k){
    const [vx,vy]=directions[player.face]||[0,1];
    let hit,best=Infinity;
    for(const t of targets()){
      const point=FarmMaterials.point(t,player);
      const dx=point.x-player.x,dy=point.y-player.y;
      if(k==='card'){
        if(!(t.kind==='person'&&!t.species)&&!t.cardPerson)continue;
      }else{
        if(t.kind!=='yard'||dx*dx+dy*dy>14*14||dx*vx+dy*vy< -2)continue;
        if(FarmYard.needs(t)!==k)continue;
      }
      if(!reachable(player,t))continue;
      // A nearby refill mustn't steal a pour aimed at a dry seedling.
      const penalty=k==='can'&&['soil','earth','turf'].includes(t.resource)&&FarmYard.visual(t).watered?30:0;
      const score=Math.hypot(dx-vx*11,dy-vy*11)+penalty+(t.resource==='turf'?20:0);
      if(score<best){hit=t;best=score;}
    }
    return hit;
  }
  function useTool(){
    if(!available()||FarmHands.busy)return;
    const k=model.visiting?'phone':FarmYard.selected;
    if(k==='phone')return FarmLife.visiting?invoke('phone'):FarmLife.open('phone');
    if(k==='pack')return FarmYard.pack();
    updateNear();
    const hit=toolTarget(k);
    if(k==='card')return hit?FarmCards.exchange(hit.cardPerson||hit.person,area,time):FarmCards.book();
    if(sitting)return;
    if(!hit&&k==='line')return FarmBanks.find(materials.place,
      [...banks,...(yardMap?.targets.filter(t=>t.resource==='pond')||[])],player);
    if(!hit&&k==='can')return note('Face a garden square to water it, or a pond, river or well to refill.');
    if(!hit&&k==='seeds')return note('Use seeds on empty soil. Hoe a patch of grass or dirt first.');
    if(!hit&&k==='hoe')return note('Face a patch of grass or bare dirt.');
    swing(hit,true);
  }
  function useA(){
    if(!available())return;
    if(selected){
      const target=selected;selected=null;approach(target,target);updateHud();return;
    }
    act();
  }
  function act(){
    if(!available())return;updateNear();
    if(sitting){
      if(sitting.kind==='meal')FarmCourt.tray();
      else if(sitting.kind==='work')FarmLaptop.open(map.name,model.profile);
      else if(sitting.kind==='bed'&&area?.startsWith('parents'))back();
      else if(sitting.kind==='bed'&&!sitting.asleep)FarmOutings.tv();
      else if(sitting.kind==='bed'&&sitting.asleep&&FarmHearth.sleepIn?.(sitting,player,localActors(),time))return;
      else back();
      return;
    }
    if(near)interact(near);
  }
  function watchNursery(memory=false){
    const loft=!memory&&area==='parents-up';
    let luna=loft?(FarmDay.cast(model.houses.flatMap(h=>h.residents)).luna||
      (FarmLife.role==='luna'?model.profile:FarmLife.storyActor('luna'))):FarmDay.cast(currentHouse.residents).luna;
    if(memory)luna={name:'Luna',id:'tape:luna',age:3,appearance:AvatarMaker.namedPreset('luna','Female')};
    else if(luna)luna=FarmYears.visual(luna,'luna');
    FarmNight.monitor(luna,(d,p,person,spot,asleep,tick)=>{
      const actor=makeActor(person,spot,0,'luna');
      if(asleep){actor.bed=spot;actor.asleep=true;actor.y+=Math.floor(tick/8)%2;}
      character(d,p,person,actor,false,tick/4);
    },memory,loft);
  }
  const contactCard=t=>t.kind==='person'&&!t.species&&!t.online&&!t.snapshot&&!model.visiting&&FarmYard.selected==='card';
  // Her screen is visible from the other seats, including across the aisle.
  function watchingTablet(actor){
    if(!time?.returnTrip||(actor===player?FarmLife.role:actor.role)!=='luna'||actor.walking||
        !(FarmReturnTrip.isRide(area)||FarmReturnCabins.has(area)))return false;
    const seat=map.spots.luna;
    return seat&&Math.round(actor.x)===seat.x&&Math.round(actor.y)===seat.y;
  }
  function lookAtTablet(){
    clearInput();
    FarmReturnTablet.open(area);
  }
  function interact(t,local=false){
    if(t.kind==='seeds')return pickSeeds(t);
    if(t.abcTablet){
      FarmFollow.stop();clearInput();
      return FarmABCTablets.play();
    }
    if(FarmHands.busy)return;
    if(t.snapshot)return FarmElsewhere.talk({id:t.id,person:t.snapshot},time);
    if(t.kind==='person'){
      if(!visibleActors().includes(t))return;
      if(watchingTablet(t))return lookAtTablet();
      // Story conversations return early. Turn to the speaker first, without
      // rotating a sleeping, seated, scripted or remote character.
      if(!sitting&&!t.bed&&!t.carried&&dist(player,t)>.01){
        player.face=facing(t.x-player.x,t.y-player.y);
        if(!t.online&&!t.task&&!t.trip&&!t.anchor?.fixed&&!t.anchor?.cooking)
          t.face=facing(player.x-t.x,player.y-t.y);
        paint();
      }
    }
    if(youngerSelf(t))return paradox(t);
    if(t.id==='kin-mirror'&&t.kind==='look')return FarmKin.mirror();
    if(area==='parents-up'&&t.id==='tiny-laptop')return FarmDesk.open('little',closeModal);
    if(t.flights)return FarmFlights.use(t,time);
    if(t.online)FarmReconnections.live(t.role);
    if(t.online)return FarmTogether.familyActive()?FarmTogether.choosePeer(t.role):FarmTogether.talk();
    if(t.kind==='sign')return readSign(t.door);
    if(t.kind==='yard'&&!model.visiting){
      const k=FarmYard.selected;
      if(FarmHands.physical(k)&&FarmYard.needs(t)===k)return swing(t);
      return FarmYard.use(t);
    }
    if(contactCard(t))
      return FarmCards.exchange(t.person,area,time);
    if(!local&&t.kind==='person'&&t.role&&FarmTogether.partner(t.role)){
      return FarmPage.show(t.person.name,FarmPage.portrait(t.role),[
        [t.asleep?'Check in quietly':'Sit together',()=>{closeModal();interact(t,true);},'stay'],
        ['Send a letter or call',FarmTogether.talk,'porch-write']
      ]);
    }
    window.FarmPassing?.touch?.(t,area,clock);
    if(t.kind==='person')FarmReconnections.meet(t);
    if(window.FarmFootsteps?.interact?.(t,area))return;
    if(window.FarmBackroad?.interact?.(t,area,time))return;
    if(t.deskBook)return FarmWeBooks.open(t.deskBook);
    if(FarmWeDoors.use(t))return;
    if(t.kind==='portal')through(t);
    else if(t.kind==='meal'){workOrRest(t);FarmCourt.tray();}
    else if(t.kind==='bed'||t.kind==='work'||t.kind==='swing'||t.kind==='rocker'||t.kind==='restroom')workOrRest(t);
    else if(t.kind==='look'){
      FarmTowns.reached(area,t);
      if((area==='town'&&t.id==='bus'||area==='call-hall'&&t.id==='book')&&window.FarmJing?.lend(t.id))return;
      if(t.familySwap&&window.FarmSwap?.use?.(t))return;
      if(t.fromWires&&window.FarmWires?.use?.(t,area))return;
      if(t.fromSky&&window.FarmSkyTown?.use?.(t))return;
      if(t.nocturneHome&&window.FarmNocturne?.useHome?.(t))return;
      if(t.id==='foosball')return FarmFoosball.table();
      if(area==='cowboys')return FarmCowboys.look(t,time);
      if(elsewhere(area)&&FarmElsewhere.use(t,time))return;
      if(window.FarmChildWorld?.look?.(t,area,time))return;
      if(t.id==='pager'&&window.FarmCall)return FarmLife.open('on-call');
      if(area==='parents-up'&&t.id==='baby-monitor')return watchNursery();
      if(FarmYears.look(t))return;
      if(window.FarmHearth?.look?.(t,area,time))return;
      if(area==='rabbit'){
        if(t.id==='baby-monitor')return watchNursery();
        const role=FarmDay.role(model.profile);
        if(FarmSuite.look(t,time,role)||FarmGarage.look(t,time,role))return;
      }
      if(map.use?.(t.id,clock))note(t.id==='car'?'Lights on! The cartoon changed.':'The fish dart up for a snack.');
      else FarmDay.look(t);
    }
    else if(t.kind==='door')enter(t.id);
    else if(t.kind==='exit')leave();
    else if(t.kind==='phone')invoke('phone');
    else if(t.kind==='person'){
      if(FarmWalkies.talk(t,time))return;
      if(t.person.counterRole)return FarmCoffee.chat(t.person);
      if(area==='town'&&t.person.jing)return FarmJing.meet(t.person);
      if(elsewhere(area)&&FarmElsewhere.talk(t,time))return;
      if(!t.asleep&&['mark','susie'].includes(t.role)&&window.FarmCall?.intercept(t.role,time))return;
      if(FarmYears.talk(t))return;
      if(t.asleep){
        if(['mei','ramya'].includes(t.role)&&(!model.visiting||model.houseKey))return FarmOutings.wake(t,()=>{t.asleep=false;t.awakeUntil=clock+120;paint();});
        return FarmDay.showText(t.person.name,'Fast asleep. You quietly tuck the blanket in.');
      }
      if(area==='ihop'&&t.role==='luna'&&FarmYears.age()<8)return FarmOutings.lunaBreakfast();
      if(t.role==='mei'&&time.countdown&&FarmYears.age()<8)return FarmDay.showText(t.person.name,FarmOutings.bedtimeLine(time.countdown));
      if(t.bed?.nap){
        t.caughtUntil=clock+3;
        return FarmDay.showText(t.person.name,'The phone disappears under the quilt. “I’m asleep!”');
      }
      if(t.bed&&area==='rabbit'&&['mei','ramya'].includes(t.role))
        return FarmNight.talk(t,localActors().find(a=>a.role==='mei'));
      if(t.carried)return carry(t.id);
      if(window.FarmHearth?.talk(t,time,area,model.visiting||t.person.story?null:()=>invoke('talk',t.person)))return;
      if(window.FarmRegulars?.meet?.(t,area,time,model.visiting||t.person.story?null:()=>invoke('talk',t.person)))return;
      if(window.FarmKeepsakes?.meet?.(t,area,time,model.visiting||t.person.story?null:()=>invoke('talk',t.person)))return;
      if(t.person.story&&t.id==='story:solomon')return FarmLife.open('solomon');
      if(t.person.story)return FarmDay.showText(t.person.name,t.person.line||'You’re here. Come sit with us.');
      if(t.person.line)return FarmDay.showText(t.person.name,t.person.line);
      invoke('talk',t.person);
    }
  }
  function updateHud(){
    if(!ui||!model)return;
    const transformed=!cartridge&&!window.FarmOnTimeTrip?.active()&&window.FarmSixChurch?.form();
    const showSigns=!!map?.pyongyangStep&&!cartridge;
    if(ui.translate.hidden===showSigns)ui.translate.hidden=!showSigns;
    ui.lookAround.hidden=!!cartridge||!['parents','parents-loft','parents-up'].includes(area);
    ui.selfReturn.hidden=!transformed;
    if(transformed&&ui.selfProfile!==model.profile){
      FarmSixChurch.head(ui.selfHead,model.profile);ui.selfProfile=model.profile;
      const label='Return to '+(model.profile.name||'yourself');
      ui.selfReturn.title=label;ui.selfReturn.setAttribute('aria-label',label);
    }
    if(!transformed)ui.selfProfile=null;
    const location=map?.roomAt?.(player.x,player.y)||map?.name||(scene==='outside'?'Homestead lane':currentHouse?.name||'Home');
    const eastern=FarmWilmingtonVisit.atHouse(area)||time.returnTrip&&time.returnTrip.townId!=='austin'&&
      (area==='airport'||FarmReturnTerminals.has(area)||FarmReturnTrip.has(area));
    const clocks=FarmWorld.travelClock(time);
    const watchLabel=eastern&&time.wilmington?.label||clocks?.local||time.label,clockNote=FarmDay.clockNote(time,area)||(clocks?'Home '+clocks.home:'');
    FarmFamilyHistory.counter(ui.era,time);
    if(ui.clockFace.textContent!==watchLabel||ui.clockNote.textContent!==clockNote){
      ui.clockFace.textContent=watchLabel;ui.clockNote.textContent=clockNote;
      const label='Farm clock · '+(clocks?clocks.lines.join(' · '):watchLabel)+(clockNote&&!clocks?' · Read '+clockNote.toLowerCase():'');
      ui.watch.setAttribute('aria-label',label);ui.watch.title=label;
    }
    const away=FarmDay.away(area,time);
    if(ui.present.hidden===away)ui.present.hidden=!away;
    ui.head.classList.toggle('in-transit',away);
    ui.watch.classList.toggle('preview',time.preview);
    const heading=area==='parents'&&location==='Front hall'?'Wilmington · Front hall':location;
    if(ui.place.textContent!==heading)ui.place.textContent=heading;
    const inBed=sitting?.kind==='bed';
    ui.choices.hidden=!(inBed&&!sitting.asleep&&FarmNight.canSettle(time,model,currentHouse));
    ui.labels.hidden=!!sitting?.asleep;
    let name='Look',hint='';
    if(sitting?.asleep){name='Stir';hint='B to stand';}
    else if(sitting){name=sitting.kind==='restroom'?'Step out':sitting.kind==='meal'?'My tray':sitting.kind==='work'?'Open laptop':sitting.kind==='swing'?'Hop off':area?.startsWith('parents')?'Stand':'Watch TV';hint='B to stand';}
    else if(selected){name='Walk to';hint=destinationName(selected);}
    else if(near){
      name=near.verb||(near.enter?'Enter':{seeds:'Collect',sign:'Read',door:'Enter',exit:'Leave',person:near.asleep?'Check on':near.species?'Greet':'Talk',phone:'Use phone',portal:'Go',meal:'Sit',work:'Plug in',swing:'Ride',look:near.abcTablet?'Play':near.id==='aquarium'?'Feed':near.id==='car'?'Lights':near.id==='scale'?'Step on':['fan','shower','jacuzzi'].includes(near.id)?'Switch':'Look',bed:'Get in'}[near.kind]);
      if(near.kind==='yard')name=FarmYard.action(near);
      if(contactCard(near))name='Contact card';
      if(near.deskBook)name='Read';
      hint=destinationName(near);
    }
    if(map?.pyongyangStep)name=({'Walk to':'이동',Look:'보기',Go:'이동',Enter:'들어가기',Talk:'말걸기'})[name]||name;
    const label=hint?(hint.endsWith(name)?hint:name+' · '+hint):name;
    if(ui.action.getAttribute('aria-label')!==label){ui.action.setAttribute('aria-label',label);ui.action.title=label;}
    // A short destination distinguishes adjacent doors just like nearby people.
    const named=near?.kind==='yard'||near?.kind==='person'||near?.kind==='portal'||near?.kind==='door'||near?.enter;
    const action=named&&hint&&label.length<=22?label:name;
    const prompt=selected?(map?.pyongyangStep?'A  이동':'A  Walk'):sitting?'A  '+name:near&&action?'A  '+action:'';
    if(ui.prompt.textContent!==prompt)ui.prompt.textContent=prompt;
    const caption=statusMessage&&clock<statusUntil?statusMessage:selected?label:'';
    if(caption!==lastHint){
      // Keep a new message off the player's head at bottom-edge doorways.
      ui.context.classList.toggle('above',!!caption&&player.y-camera.y>height*.60);
      ui.context.textContent=caption;ui.context.hidden=!caption;lastHint=caption;
    }
    window.FarmYard?.hud(scene,near);
  }
  function groundClear(x,y,rx,ry,ignoreYardId){
    if(x-rx<bounds.x||x+rx>bounds.x+bounds.w||y-ry<bounds.y||y+ry>bounds.y+bounds.h)return false;
    for(let n=Math.floor((x-rx)/64);n<=Math.floor((x+rx)/64);n++){
      for(const b of solidColumns.get(n)||[]){
        if(ignoreYardId&&b.yardId===ignoreYardId)continue;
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
  // Compare stable historical identities. Two people can have the same
  // first name. A normal relative or another live player is never a double.
  function youngerSelf(a){
    const p=a?.person;
    if(!p||a.online||p.pet||!(p.age<18||p.student==='jason'||p.tilt))return false;
    const then=p.historyId||(p.escondidoPort==='luna'?'luna':'');
    return then&&then===(FarmYears.future()?'luna':FarmLife.role);
  }
  let warned=null;
  function paradox(a){
    const line={
      jason:'You remember that green house. You don’t remember a grown man who looked exactly like you. Let’s keep it that way.',
      mei:'小心！ She’s about to turn around. You know because you remember almost seeing yourself.',
      ramya:'If she sees you now, you’ll remember this room twice. Back up a step.',
      luna:'She’s reaching for your hand. Somebody else needs to help you take that first step.'
    };
    const id=a.person.historyId||'luna';
    clearInput();
    return FarmPage.scene('Don’t touch your younger self',[a.person.tilt?'Causality warning. You can watch from here, but he can’t meet you.':a.person.student?'He’s already lived this moment once. If you meet him, which one of you remembers it?':line[id],'Give causality a little room.'],[
      ['Keep my distance',closeModal,'paradox-back']]);
  }
  function feetTouch(x,y,rx,a){
    return !a.carried&&Math.abs(a.x-x)<rx+footWidth(a)&&Math.abs(a.y-y)<4;
  }
  function passable(x,y,who=player){
    const rx=footWidth(who),ry=2;
    if(!groundClear(x,y,rx,ry))return false;
    if(scene!=='inside')return true;
    const overlaps=a=>a!==who&&feetTouch(x,y,rx,a);
    if(who!==player&&overlaps(player))return false;
    if(who===player&&actors.some(a=>youngerSelf(a)&&Math.hypot(a.x-x,a.y-y)<23))return false;
    if(who!==player&&youngerSelf(who)&&actors.includes(who)&&Math.hypot(player.x-x,player.y-y)<23)return false;
    if(map)return !actors.some(a=>{
      if(!overlaps(a))return false;
      // Return to self can bring a stand-in back on the player's exact
      // tile. Let the player take a step off that tile in any direction.
      if(a.person.switchId&&(a.person.switchId===FarmSixChurch.form()||
        who===player&&feetTouch(player.x,player.y,rx,a)))return false;
      return !a.role||!window.FarmTogether?.peerRole()?.split(',').includes(a.role);
    });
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
    Object.assign(player,map?map.spawn:scene==='inside'?{x:0,y:135}:{x:0,y:129});
  }
  function reachable(from,to,reach=14){
    if(to.bed)to=to.bed.approach;
    const aim=FarmMaterials.point(to,from);
    const d=dist(from,aim),radius=youngerSelf(to)?34:to.kind==='door'?23:to.kind==='exit'?13:to.id==='scale'?7:to.kind==='yard'?reach:18;
    if(d>radius)return false;
    // A nearby character or doorway across a wall is still out of reach.
    // A tree's own trunk can be struck from either side. Keep every
    // other obstruction in the sight line, and all of them when walking.
    const ignore=to.kind==='yard'?to.id:null,n=Math.ceil(d/2);
    for(let i=1;i<n;i++){
      if(!groundClear(from.x+(aim.x-from.x)*i/n,from.y+(aim.y-from.y)*i/n,0,0,ignore))return false;
    }
    return true;
  }
  // A straight press can brush past someone's feet or catch the very edge
  // of a chair. Probe both sides, then spend just this step moving toward
  // the nearest open lane. Never jump over a foot, a wall or a narrow gap.
  function sidestep(sx,sy){
    const {x,y}=player,rx=footWidth(player);
    const open=groundClear(x+sx,y+sy,rx,2);
    const other=open&&localActors().find(a=>feetTouch(x+sx,y+sy,rx,a));
    if(open&&!other)return 0; // Keep the distance around a younger self.
    if(other&&area==='london-city')FarmLondon.bump(other,clock);
    const dx=Math.sign(sx),dy=Math.sign(sy);
    // Allow one foot's width of correction at corners. When someone is
    // against the furniture, the open side may be a little farther away.
    const reach=other?rx+footWidth(other)+rx:rx;
    const ahead=other?(dx?2*(rx+footWidth(other)):8):4;
    let best=Infinity,side=0;
    for(const sign of [1,-1]){
      for(let i=1;i<=reach&&i<best;i++){
        const u=x+sign*i*dy,v=y+sign*i*dx;
        if(!passable(u,v))break;
        if(!passable(u+dx,v+dy))continue;
        // Avoid steering toward the sofa when a seated person is at its end.
        if(!groundClear(u+dx*ahead,v+dy*ahead,rx,2))continue;
        best=i;side=sign;break;
      }
    }
    if(!side)return 0;
    const step=Math.abs(sx||sy)*(other ? .72 : 1);
    const u=x+side*dy*step,v=y+side*dx*step;
    if(!passable(u,v))return 0;
    player.x=u;player.y=v;
    return step;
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
      }else if(slide&&who===player&&scene==='inside'&&(!sx||!sy)){
        const shift=sidestep(sx,sy);
        if(!shift)break;
        walked+=shift;
      }else if(slide&&passable(who.x+sx,who.y,who)){
        who.x+=sx;walked+=Math.abs(sx);
      }else if(slide&&passable(who.x,who.y+sy,who)){
        who.y+=sy;walked+=Math.abs(sy);
      }else break;
    }
    return walked;
  }
  function walk(dx,dy,amount){
    if(sitting)standUp();
    const diagonal=dx!==0&&dy!==0,step=diagonal?amount*Math.SQRT1_2:amount;
    const x=player.x+dx*step,y=player.y+dy*step;
    if(clock>gateUntil&&scene==='outside'&&dy>0&&y>225&&Math.abs(x-6)<10){FarmTowns.walk('austin');return 0;}
    if(clock>gateUntil&&scene==='outside'&&dx>0&&x>=townGate.x&&y>116&&y<165){changeArea(townGate);return 0;}
    if(clock>gateUntil&&map){
      const door=map.targets.find(t=>{
        if(t.kind!=='portal'||!t.dir)return false;
        const [vx,vy]=directions[t.dir];
        if(dx*vx+dy*vy<1)return false;
        if(area==='town'&&t.to==='outside')return x<=12&&y>=132&&y<=170;
        if(area==='town-walk')return Math.abs(t.x-x)<9&&Math.abs(t.y-y)<39;
        return Math.abs(t.x-x)<9&&Math.abs(t.y-y)<6&&reachable(player,t);
      });
      if(door){through(door);return 0;}
    }
    if(clock>gateUntil&&scene==='outside'&&dy<0&&y<=doorY-2&&player.y>=doorY-5){
      const door=doors.find(t=>Math.abs(t.x-x)<8);if(door){enter(door.id);return 0;}
    }else if(clock>gateUntil&&!map&&scene==='inside'&&dy>0&&y>=149&&Math.abs(x)<10){leave();return 0;}
    const distance=travel(player,x,y,amount,diagonal||scene==='inside');
    if(!distance&&area==='london-city')FarmLondon.bump(actors.find(a=>Math.hypot(a.x-x,a.y-y)<13),clock);
    // Use the input signs to keep the four-frame facing stable on diagonals.
    player.face=facing(dx,dy);
    return distance;
  }
  function centerCamera(){
    if(!model)return;
    // Resume following the player on the first step or room change.
    if(detailFocus&&(zoom<=1||area!==detailFocus.area||player.x!==detailFocus.px||player.y!==detailFocus.py))detailFocus=null;
    if(map){
      camera.x=width>=map.w?(map.w-width)/2:clamp(detailFocus?.x??player.x-width*.5,0,map.w-width);
      // In short landscape view the shoulder buttons cover both verges.
      // Keep the player and the east/west road signs above the controls.
      const anchor=height*.56-(area==='crossroads'?toolInset*.5:0);
      camera.y=height>=map.h?(map.h-height)/2:clamp(detailFocus?.y??player.y-anchor,0,map.h-height);
    }else if(scene==='outside'){
      const left=bounds.x-30,right=bounds.x+bounds.w+31;
      camera.x=width>=right-left?(left+right-width)/2:clamp(player.x-width*.50,left,right-width);
      const usable=yardMap&&toolInset?height-toolInset:height;
      camera.y=usable>=306?(274-32-usable)/2:clamp(player.y-usable*(usable<height?.52:.60),-32,274-usable);
    }else{
      const l=-89,r=(rooms()-1)*roomW+89;
      camera.x=width>=r-l?(l+r-width)/2:clamp(player.x-width*.5,l,r-width);
      camera.y=height>=roomH?(roomH-height)/2:clamp(player.y-height*.62,0,roomH-height);
    }
    camera.x=Math.round(camera.x);camera.y=Math.round(camera.y);
  }
  // Edge-trigger actions. A held button must never accept the reply that
  // appeared a frame after the player pressed A to finish a sentence.
  let padHeld=new Set(),padReady=false,adminFrame=0;
  // The world loop stops inside Family apps. Keep sampling the same button
  // edges so a held B cannot also close the screen we just returned to.
  function pollAdminPad(){
    if(playing||adminFrame||!padReady||!FarmFamilyKeys.authorized())return;
    adminFrame=requestAnimationFrame(()=>{
      adminFrame=0;
      if(!playing){gamepad();pollAdminPad();}
    });
  }
  window.addEventListener('gamepadconnected',()=>{padReady=true;pollAdminPad();});
  function gamepad(){
    if(!padReady||!navigator.getGamepads)return;
    const pad=Array.from(navigator.getGamepads()).find(p=>p?.connected&&p.mapping==='standard');
    const down=new Set(),before=padHeld;
    if(pad){
      pad.buttons.forEach((b,i)=>{if(b.pressed)down.add(i);});
      if(pad.axes[1]<-.5)down.add(12);if(pad.axes[1]>.5)down.add(13);
      if(pad.axes[0]<-.5)down.add(14);if(pad.axes[0]>.5)down.add(15);
    }
    padHeld=down;
    if(!pad&&!before.size){padReady=false;return;}
    const hit=i=>down.has(i)&&!before.has(i);
    for(let i=12;i<16;i++)if(before.has(i)&&!down.has(i))end('gamepad'+i);
    // The standard mapping reports positions. On Switch pads the
    // printed A is east and Y is west, like the touch controls.
    const switchPad=/Nintendo|057e|Joy-Con|Switch Pro/i.test(pad?.id||'');
    const a=switchPad?1:0,b=switchPad?0:1,x=switchPad?3:2,y=switchPad?2:3;
    if(!playing||paused||document.querySelector('dialog[open]:not(#modal)')){
      if(hit(b))handleBack();
      return;
    }
    if(modal.open&&cartridge){
      if(cartridge.ready()){
        ['up','down','left','right'].forEach((dir,i)=>{
          if(hit(i+12)&&cartridge?.ready())begin('gamepad'+(i+12),directions[dir]);
        });
        for(const [i,key] of [[a,'action'],[b,'cancel'],[x,'homes'],[y,'telephone'],
          [4,'zl'],[5,'zr'],[6,'zl'],[7,'zr'],[8,'select'],[9,'start']]){
          if(hit(i)){cartridge?.press(key);break;}
        }
      }else{
        const k=hit(a)?'Enter':hit(b)?'Escape':hit(12)?'ArrowUp':hit(13)?'ArrowDown':hit(14)?'ArrowLeft':hit(15)?'ArrowRight':null;
        if(k)cartridge.navigate(k);
      }
      return;
    }
    if(modal.open){
      if(modal.dataset.kind==='farm-kit'&&FarmKit.pad?.(hit,a,b))return;
      if(hit(b))handleBack();
      else if(hit(12))FarmSpeech.press('up');
      else if(hit(13))FarmSpeech.press('down');
      else if(hit(a))FarmSpeech.press('a');
      return;
    }
    if(!available())return;
    ['up','down','left','right'].forEach((dir,i)=>{if(hit(i+12))begin('gamepad'+(i+12),directions[dir]);});
    if(hit(a))useA();else if(hit(b))back();else if(hit(x))invoke('homes');else if(hit(y))useTool();
    else if(hit(6)||hit(4))cycleTool(-1);else if(hit(7)||hit(5))cycleTool(1);
    else if(hit(8))invoke('controls');else if(hit(9))FarmKit.open();
  }
  function schedule(){if(playing&&!document.hidden&&!frameRequest){last=0;frameRequest=requestAnimationFrame(tick);}}
  let nearJarrod=false;
  function approachJarrod(){
    // Walk up to him intentionally. Routes to other objects, following
    // another player and arriving by teleport must not interrupt play.
    if(model.visiting||sitting||!available()||destination?.hit&&destination.hit.id!=='past:neighbor-jarrod')return;
    const friend=visibleActors().find(a=>a.id==='past:neighbor-jarrod'&&!a.online);
    if(!friend||dist(player,friend)>24)nearJarrod=false;
    if(!friend||nearJarrod||!reachable(player,friend)||!FarmSixQuest.canStart(time))return;
    // Dismissing the story picker should let you walk away on the next step.
    nearJarrod=true;
    clearInput();player.face=facing(friend.x-player.x,friend.y-player.y);
    FarmSixQuest.open();
  }
  function tick(now){
    frameRequest=0;if(!playing||document.hidden)return;
    const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
    // A link may go quiet while a dialog is open or a path is in progress.
    // Retire stale hit areas and prompts before the next input is handled.
    const who=window.FarmTogether?.peerRole();
    const peer=who&&FarmTogether.familyActive()?who+':'+FarmTogether.guests(sharedPlace(),sharedDay()).map(p=>p.role).join(','):who&&FarmTogether.companion(sharedPlace(),sharedDay())||who;
    if(shownPeer!==peer){
      if(!who&&map&&!sitting)placePlayer();
      if(who&&modal.open&&modal.querySelector('[data-choice=porch-write]'))closeModal();
      shownPeer=peer;updateNear();updateHud();paint();
    }
    gamepad();
    if(!playing)return;
    // A visitor can have a dialog open as the door closes.
    if(!paused&&modal.open&&(model.visiting||FarmWilmingtonVisit.inside(area))&&now>=nextTime){
      nextTime=now+1000;
      if(guestClosing())checkTime();
    }
    if(stairFlight&&!paused&&!modal.open){
      clock+=dt;
      if(stairFlight.advance(dt))changeArea(stairFlight.target);
      else paint();
    }else if(available()){
      clock+=dt;
      FarmForage.step(materials?.place,player,dt);
      if(FarmHands.busy){
        FarmHands.advance(clock);updateHud();paint();
        frameRequest=requestAnimationFrame(tick);return;
      }
      if(now>=nextTime){nextTime=now+1000;checkTime();if(!model.visiting)FarmYard.rain(time);}
      updateActors(dt);
      window.FarmNocturne?.step?.(area,player,clock,time);
      if(area==='rabbit')FarmHearth.beat(localActors(),clock,player,time);
      const lead=FarmFollow.step();
      pendingStep=null;
      // Keep the route and held controls so the same walk resumes after the bow.
      const bowing=prayer?.target===player&&clock<prayer.until;
      const distance=bowing?0:held.size?walk(moveX,moveY,dt*speed):lead?trailStep(lead,dt):followRoute(dt*speed);
      if(!bowing&&held.has('edge')&&dt>0&&distance<.001)end('edge');
      animate(player,distance);moving=player.walking;
      logWalk(distance);
      map?.pyongyangStep?.(player,dt,groundClear);
      window.FarmAlongRoad?.step({area,scene,map,player,actors:localActors(),dt,ui,time,clock,groundClear,sitting,bounds});
      updateNear();centerCamera();
      if(area!=='neighbor-jarrod-up')nearJarrod=false;
      else if(!lead&&distance>0)approachJarrod();
      if(!lead&&!sitting)FarmSixChange.step({area,map,player,clock,distance:destination?.hit?0:distance,groundClear,profile:model.profile});
      const past=actors.find(a=>youngerSelf(a)&&dist(a,player)<33)||
        (map?.youngerJason&&FarmLife.role==='jason'&&!FarmYears.future()&&dist(player,map.youngerJason)<29?map.youngerJason:null);
      if(past&&warned!==past&&!modal.open)note('Careful! That’s you. Keep your distance.',3);
      warned=past;
      if(now-lastPaint>(scene==='outside'&&!moving&&!who?140:who?25:40)||moving||held.size||FarmForage.moving){updateHud();paint();lastPaint=now;}
    }else if(cartridge?.ready()){
      // The cartridge consumes the same held pointer on its own animation frame.
      pendingStep=null;
    }else if(held.size||destination)clearInput();
    window.FarmTogether?.motion();
    frameRequest=requestAnimationFrame(tick);
  }
  // Four-neighbor search on the same foot grid as manual walking. Anchor it to the player's
  // exact position so the first edge never jumps across a nearby corner.
  function pathTo(to,target,who=player){
    const step=4;
    const margin=map?Math.max(map.w,map.h):66;
    const x0=Math.floor((Math.max(bounds.x,Math.min(who.x,to.x)-margin)-who.x)/step);
    const y0=Math.floor((Math.max(bounds.y,Math.min(who.y,to.y)-margin)-who.y)/step);
    const cols=Math.ceil((Math.min(bounds.x+bounds.w,Math.max(who.x,to.x)+margin)-who.x)/step)-x0+1;
    const rows=Math.ceil((Math.min(bounds.y+bounds.h,Math.max(who.y,to.y)+margin)-who.y)/step)-y0+1;
    if(cols<1||rows<1)return [];
    const pos=i=>({x:who.x+(x0+i%cols)*step,y:who.y+(y0+Math.floor(i/cols))*step});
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
        const n=pos(j);if(!passable(n.x,n.y,who))continue;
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
    const distant=!map&&Math.abs(dx)>spacing*1.5;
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
        if(!hit||++failedPlans>=3)destination=null;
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
    // A tap opens the tablet right where the player is, including at the
    // screen edge. It should never start a walk or wait for a path.
    const tablet=map?.abcTablets?.find(({hitbox:b})=>p.x>=b.x&&p.x<b.x+b.w&&p.y>=b.y&&p.y<b.y+b.h);
    if(tablet)return interact(tablet);
    if(watchingTablet(player)&&Math.abs(p.x-player.x)<=11&&p.y>=player.y-25&&p.y<=player.y+9)
      return lookAtTablet();
    const bag=seedBags.find(b=>clock>=b.lands&&Math.abs(p.x-b.x)<=12&&p.y>=b.y-23&&p.y<=b.y+3);
    if(bag)return approach(bag,bag);
    if(Math.hypot(p.x-camera.x-12,p.y-camera.y-30)<=10){
      const m=window.FarmTogether?.remembered(sharedPlace(),sharedDay());
      if(m){
        clearInput();
        return FarmPage.show('We were here',FarmPage.text(m.line),[
          ['Letters & memories',FarmTogether.letters,'shared-letters'],['Step away',closeModal,'shared-back']
        ]);
      }
    }
    // An intentional tool tap wins over the story card painted on the same bench.
    const contains=t=>{const b=t.hitbox;return b&&p.x>=b.x&&p.x<b.x+b.w&&p.y>=b.y&&p.y<b.y+b.h;};
    let hit=(['line','can'].includes(FarmYard.selected)&&banks.find(contains))||
      materials?.targets(FarmYard.selected).filter(contains).sort((a,b)=>b.y-a.y)[0]||
      garden?.targets.find(t=>contains(t)&&FarmYard.needs(t)===FarmYard.selected)||
      FarmDeskCopies.tap(map,p)||area==='rabbit'&&FarmHearth.touch?.(p)||null;
    if(area==='town-walk'&&Math.abs(p.y-151)<11){
      const sign=Math.abs(p.x-85)<15?'exit':Math.abs(p.x-195)<15?'town':'';
      if(sign)hit=map.targets.find(t=>t.id===sign);
    }
    for(const t of targets().slice().sort((a,b)=>b.y-a.y)){
      if(hit)break;
      if(t.resource==='pond'){if(yardMap.wet(p))hit=t;continue;}
      const box=t.hitbox;
      if(box&&p.x>=box.x&&p.x<box.x+box.w&&p.y>=box.y&&p.y<box.y+box.h){hit=t;break;}
      // Visiting doors have a painted hitbox above a separate doorstep.
      // Tapping the step should ring the same bell, including after hours.
      if(box&&((t.kind==='look'&&!t.to)||t.kind==='yard'||t.kind==='sign'))continue;
      const door=t.kind==='door',w=door?49:t.kind==='exit'?16:12,h=door?(t.home?111:82):30;
      if(door&&t.home==='rabbit'&&p.x>t.x+43&&p.x<t.x+92&&p.y>=63&&p.y<=105){hit=t;break;}
      if(Math.abs(t.x-p.x)<=w&&p.y<=t.y+3&&p.y>=t.y-h){hit=t;break;}
    }
    // Close inspection from a pinched view leaves the player and camera in place.
    if(zoom>1&&hit?.kind==='look'&&(area==='parents'||area==='parents-loft')){
      const key=hit.id==='wilm-tv'?'broadcast':hit.id?.startsWith('scar-')?hit.id.slice(5):null;
      if(key&&FarmScarborough.spot(key)){clearInput();return FarmScarborough.open(key);}
    }
    if(hit?.id==='jarrod-paris'){clearInput();return interact(hit);}
    // Measure the playfield in CSS pixels so device pixel density and the
    // controls below it do not change the touch strip. Targets keep priority.
    if(e.pointerType==='touch'||e.pointerType==='pen'){
      const distances=[e.clientX-rect.left,rect.right-e.clientX,e.clientY-rect.top,rect.bottom-e.clientY];
      const gap=Math.min(...distances),edge=Math.min(34,rect.width*.095,rect.height*.105);
      if(!hit&&gap<=edge){
        const v=[directions.left,directions.right,directions.up,directions.down][distances.indexOf(gap)];
        const stop=held.get('edge')===v;
        clearInput();
        if(!stop)begin('edge',v);
        return;
      }
      if(held.has('edge')){
        clearInput();
        if(!hit)return;
      }
    }
    if(!hit&&e.pointerType==='mouse'&&FarmHands.physical(FarmYard.selected)&&dist(player,p)<31){
      player.face=facing(p.x-player.x,p.y-player.y);return useTool();
    }
    if(!hit&&window.FarmAlongRoad?.tap(p)){clearInput();return;}
    if(sitting&&hit?.kind===sitting.kind){act();return;}
    approach(hit,p);
  }
  function approach(hit,p){
    if(hit?.kind==='person'&&watchingTablet(hit))return lookAtTablet();
    FarmFollow.stop();
    ui.canvas.focus({preventScroll:true});
    if(sitting?.kind==='bed'&&!sitting.asleep&&hit&&(hit.bed||['baby-monitor','master-tv'].includes(hit.id))){
      clearInput();interact(hit);return;
    }
    standUp();clearInput();
    if(hit&&reachable(player,hit)){interact(hit);return;}
    destination={hit,point:p};failedPlans=0;replanAt=0;
  }
  function tile(cx,cy){
    const cacheKey=cx+','+cy;if(terrain.has(cacheKey))return terrain.get(cacheKey);
    const t=document.createElement('canvas');t.width=t.height=64;const d=t.getContext('2d'),p=art().brush(d),{rect:r,ellipse:e}=p,N=art().noise;
    r(0,0,64,64,'#8dcc58');
    // Broken bands of sunlit clover lend the meadow direction without making a tile grid.
    for(let i=0;i<4;i++){
      const x=N(cx,cy,i+119)%59,y=N(cy,cx,i+139)%56;
      p.poly([[x-12,y+3],[x-4,y],[x+8,y],[x+18,y+4],[x+6,y+7],[x-8,y+6]],i%2?'#99d75d':'#7cbe4c');
      for(let k=0;k<4;k++){const q=x-7+k*5,h=y+2+(k%2);r(q,h,3,1,'#acdf68');r(q-1,h+1,2,1,'#72b64b');}
    }
    for(let i=0;i<32;i++){
      const x=N(cx,cy,i)%68-2,y=N(cx,cy,i+65)%67-1;
      e(x,y,3+N(i,cx,cy)%7,1+(i%3),['#87c955','#93d15c','#85c551','#90ce55'][i%4]);
    }
    for(let i=0;i<57;i++){
      const x=N(i,cx,cy)%64,y=N(cy,i,cx+10)%64;
      if(i%4===0){r(x,y,1,2,'#398a48');r(x+1,y+1,2,1,'#57a446');r(x+2,y-1,1,2,'#b7e86a');
        if(i%8===0){r(x+3,y-2,2,1,'#ffe468');r(x-2,y-1,1,1,'#4b994b');}}
      else r(x,y,1+i%3,1,i%3?'#9fdc5f':'#73b94c');
    }
    if(N(cx,cy)%3!==0){
      const x=N(cy,cx)%54+3,y=N(cx,cy)%47+8;
      for(let k=0;k<4;k++){const xx=x+N(k,cy)%10-4,yy=y+N(cx,k)%7-2;r(xx,yy,1,3,'#307d44');r(xx-1,yy,3,1,k%3?'#fff4a6':'#f84a87');r(xx,yy-1,1,1,'#ffb747');}
    }
    if(terrain.size>180)terrain.clear();terrain.set(cacheKey,t);return t;
  }
  function stamp(d,key,x,feet,v=0){
    if(materials?.get('prop:'+materials.place+':'+key+':'+x+':'+feet)?.gone)return;
    const c=art().stamp(key,v);d.drawImage(c,Math.round(x-c.width/2),Math.round(feet-c.height+2));
  }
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
      r(x,y-7-fray,1,19+fray,'#bbab54');r(x,y-7,1,16+N(x>>2,5)%3,'#e5ab58');
      r(x,y-5,1,12,'#f5c575');
      if(N(x>>3,22)%4!==0){r(x,y-4+(x>>5&1),1,1,'#ecb564');r(x,y+5,1,1,'#ffd68a');}
      if(N(x,11)%29===0){r(x,y+8,3,1,'#bb9950');r(x+1,y+7,2,1,'#f2bc63');}
      if(N(x,9)%3===0)r(x,y+N(x,7)%13-5,2,1,'#d99d56');
    }
    for(const t of visibleDoors()){
      if(t.home==='rabbit'){FarmHowse.path(d,t.x);continue;}
      for(let y=105;y<track(t.x)+1;y++){
        const bend=Math.round(3*Math.sin((y-104)/17));
        r(t.x-9+bend,y,19,1,'#e8b461');r(t.x-6+bend,y,13,1,'#f6c97e');
        if(N(y,t.index)%3===1)r(t.x-5+N(t.index,y)%12,y,3,1,'#d69c59');
      }
      for(let j=0;j<3;j++){
        const x=t.x-3+(j%2)*4,y=111+j*6;
        f([[x-5,y+1],[x-2,y],[x+4,y],[x+5,y+2],[x+2,y+3],[x-4,y+3]],j%2?'#cda76e':'#c49969');r(x-2,y+1,5,1,'#f0d19c');
      }
    }
  }
  function visibleDoors(){const lo=clamp(Math.floor((-camera.x-width-145)/spacing),0,doors.length),hi=clamp(Math.ceil((-camera.x+145)/spacing)+1,0,doors.length);return doors.slice(lo,hi);}
  function pond(p){
    const {poly:f,rect:r}=p;
    const edge=shore;
    f(edge,'#5ca64d');f(edge.map(([x,y])=>[x+1,Math.round(194+(y-194)*.89)]),'#dfaa60');
    f(edge.map(([x,y])=>[x+2,Math.round(194+(y-194)*.81)]),'#3184a1');
    f(edge.map(([x,y])=>[x+3,Math.round(194+(y-194)*.67)]),'#53bdcf');
    for(const [x,y] of [[92,186],[100,190],[163,196],[155,204]]){
      p.ellipse(x,y,3,1,'#348661');r(x-2,y-1,4,1,'#a7e165');r(x,y,2,1,'#6ac26c');
    }
    r(99,188,3,1,'#f45399');r(100,187,1,1,'#fff0de');
    for(let i=0;i<26;i++){
      let x=87+art().noise(i,2)%80,y=182+art().noise(i,1)%19;
      if(i%4===0)x+=Math.floor((clock*.8+i)%3);
      r(x,y,2+i%6,1,i%3?'#a4ebda':'#43a3be');
    }
    for(const [x,y] of [[83,185],[87,176],[103,171],[139,213],[152,217],[99,211]]){
      for(let i=0;i<4;i++){r(x+i*2,y-i%2*2,1,5+(i%2)*2,'#447d37');if(i%2===0)r(x+2*i,y-2,1,3,'#89512d');}
    }
  }
  function landscape(d,p,drawables){
    const {rect:r,ellipse:e}=p;
    r(camera.x,camera.y,width,height,'#84cede');
    grassArea(d);
    if(camera.y<48){
      r(camera.x,camera.y-1,width,Math.max(0,23-camera.y),'#8edbf2');
      for(let n=Math.floor(camera.x/100)-1;n<=(camera.x+width)/100+1;n++){
        const x=n*100+12,y=-20+art().noise(n,5)%13;
        r(x,y+1,28,2,'#c5eced');r(x-2,y,25,2,'#fff4c6');r(x+5,y-3,14,4,'#fff8dc');
        r(x+9,y-5,8,3,'#fffde8');r(x+20,y-1,9,3,'#e2f4e8');r(x+28,y+1,6,1,'#c4e9f2');
      }
      ridge(p,6,30,13,'#7db7c2',118);ridge(p,16,24,13,'#67acaf',10);
      // Irregular strips of far pasture and a little windpump on the west ridge.
      for(let n=Math.floor((camera.x-120)/135);n<=Math.ceil((camera.x+width)/135);n++){
        const x=n*135+20;
        p.poly([[x,18],[x+32,11],[x+61,12],[x+42,20]],'#95c761');
        p.poly([[x+34,13],[x+44,10],[x+65,11],[x+58,13]],'#c4da72');
        for(let j=0;j<4;j++)r(x+8+j*8,16-(j%3),4,1,'#e4dd87');
        if(n%2===0){
          const sx=x+37;r(sx,5,1,12,'#568472');r(sx-2,15,5,2,'#78a862');
          r(sx-4,5,9,1,'#fff8cc');r(sx-1,2,1,8,'#fff7bb');r(sx+1,7,2,1,'#b1cca1');
        }
      }
      ridge(p,25,15,10,'#3c8b6c',22);
      for(let n=Math.floor(camera.x/12)-1;n<=(camera.x+width)/12+1;n++){
        const x=n*12,y=20+art().noise(n,4)%5;e(x,y,9,7+(n&3),'#397963');e(x-1,y-3,6,5,'#529a65');
      }
      r(camera.x,26,width,2,'#629d46');r(camera.x,28,width,2,'#7cb74f');
    }
    lane(d,p);pond(p);yardMap?.paint(p,clock,drawables,sprite,camera,width);
    for(let n=Math.floor(camera.x/24)-2;n<(camera.x+width)/24+2;n++){
      const x=n*24+art().noise(n,4)%12,y=38+art().noise(n,3)%9;
      const key=(n%5+5)%5===1?'pine':'tree';
      if(yardMap?.removed(key,x,y))continue;
      drawables.push({y,draw:()=>stamp(d,key,x,y,(Math.abs(n)+1)%3)});
    }
    function sprite(key,x,y,v=0,upper=false){
      if(x+57<camera.x||x-57>camera.x+width||yardMap?.removed(key,x,y))return;
      const box=foundations[key],depth=box?y+box[1]+box[3]:y;
      drawables.push({y:depth,draw:()=>{
        // Reveal the player briefly beneath a crown or roof while keeping the trunk solid.
        const span=key==='cottage'?48:key==='tree'?17:0;
        const obscured=span&&player.y<depth&&player.y>y-(key==='cottage'?90:42)&&Math.abs(player.x-x)<span;
        if(obscured)d.globalAlpha=.64;
        stamp(d,upper?'twoStorey':key,x,y,v);if(obscured)d.globalAlpha=1;
      }});
    }
    for(const h of visibleDoors()){
      if(h.home==='rabbit'){
        // Keep the front oak on the same harvest, stump and regrowth cycle as the orchard.
        const {x:dx,y}=FarmHowse.oak,x=h.x+dx;
        const standing=!yardMap?.removed('tree',x,y)&&!materials?.get('prop:'+materials.place+':tree:'+x+':'+y)?.gone;
        FarmGarage.exterior(d,p,drawables,h.x,player,time,standing);
      }else sprite('cottage',h.x+3,110,h.index===0?0:1+(hash(h.id)%2),!!h.home);
      drawables.push({y:120,draw:()=>porchSign(p,h.x-26,120)});
      if(h.index<doors.length-1){
        // A west-pointing timber sign marks the path to the next family home.
        const sx=h.x-57,sy=158;
        drawables.push({y:sy,draw:()=>{
          r(sx-1,sy-6,3,10,'#703e31');p.poly([[sx-10,sy-9],[sx-6,sy-12],[sx+8,sy-12],[sx+8,sy-6],[sx-6,sy-6]],'#98512d');
          r(sx-6,sy-11,13,1,'#f5b457');r(sx-5,sy-9,8,1,'#ffd48e');
        }});
      }
      for(const [key,dx,y,v] of FarmGarage.yard(yard,h))sprite(key,h.x+dx,y,v??(key==='tree'?h.index%3:0));
      if(h.home==='rabbit')continue;
      // A little smoke above the terracotta ridge.
      for(let i=0;i<3;i++){const age=(clock*.45+i*.9)%2.7,y=(h.home?-4:20)-Math.floor(age*5);r(h.x+24+Math.floor(age*1.3),y,1+Math.floor(age),2,age>1.7?'#c5d5c1':'#eae9cd');}
    }
    for(const x of [166,214]){sprite('tree',x,106,1);sprite('fence',x+6,188);}
    // A painted arrow and lamps lead through the trees to Main Street.
    for(const sx of [doors[0]?.home==='rabbit'?136:72,226]){
      r(sx-2,116,4,15,'#5c392b');r(sx-1,118,1,12,'#cd763c');
      p.poly([[sx-11,111],[sx+6,111],[sx+12,116],[sx+6,121],[sx-11,121]],'#573128');
      p.poly([[sx-10,112],[sx+5,112],[sx+10,116],[sx+5,119],[sx-10,119]],'#bb6733');
      r(sx-10,112,16,1,'#efac54');r(sx-7,115,12,2,'#ffe6a5');
      for(let j=-2;j<=2;j++)r(sx+5-Math.abs(j),116+j,2,1,'#fff1bc');
    }
    if(time.night)drawables.push({y:105,draw:()=>{
      r(camera.x,camera.y,width,height,'rgba(28,24,78,.49)');
      for(const house of visibleDoors()){
        const lit=(x,y)=>{
          e(x+6,y+5,12,10,'rgba(255,170,81,.12)');
          for(const dx of [0,7])for(const dy of [0,7]){
            r(x+dx,y+dy,5,4,'#ffb94c');r(x+dx,y+dy+2,5,2,'#ffe789');
          }
        };
        const l=house.x-52;
        if(house.home!=='rabbit'&&(!time.late||house.home!=='parents')){
          for(const dx of [22,73]){
            lit(l+dx,77);if(house.home)lit(l+dx,52);
          }
          if(house.home==='parents')lit(l+47,52);
        }
        e(house.x,110,12,5,'rgba(255,193,93,.22)');
      }
      for(let n=0;n<36;n++){
        const x=70+art().noise(n,17)%183+Math.sin(clock*.6+n)*3;
        const y=94+art().noise(n,19)%94+Math.cos(clock*.7+n)*4;
        if(Math.sin(clock+n*2)>0){e(x,y,3,2,'#f9de682f');r(x,y,1,1,'#ffe695');}
      }
    }});
    // Curving border of low shrubs and stepping stones along the southern edge.
    for(let n=Math.floor(camera.x/19)-1;n<(camera.x+width)/19+1;n++){
      const x=n*19,y=249+art().noise(n,1)%7;e(x,y+2,9,5,'#3c8747');e(x-1,y,8,5,'#66ad47');r(x-4,y-3,4,2,'#a5d448');
    }
  }
  function room(d,p,drawables){
    const {rect:r,poly:f,ellipse:e}=p;
    r(camera.x,camera.y,width,height,'#22383b');
    for(let y=Math.floor(camera.y/8)*8;y<camera.y+height;y+=8)for(let x=Math.floor(camera.x/12)*12;x<camera.x+width;x+=12)r(x+(Math.abs(y)/8%2)*5,y,2,1,'#293f3d');
    const count=rooms();
    for(let i=Math.max(0,Math.floor((camera.x+89)/roomW));i<Math.min(count,Math.ceil((camera.x+width+90)/roomW));i++){
      const x=i*roomW,left=x-87,top=13;
      // Cutaway roof: a small loft with exposed rafters sits above the walkable room.
      f([[left-5,top+3],[left+18,top-16],[left+68,top-34],[left+108,top-34],
         [left+154,top-17],[left+180,top+3]],'#422d3d');
      f([[left+2,top+1],[left+24,top-13],[left+69,top-30],[left+107,top-30],
         [left+151,top-13],[left+173,top+1]],'#985230');
      for(let j=0;j<6;j++){
        const ty=top-26+j*5,side=60-j*10;
        r(left+side,ty,175-2*side,2,j%2?'#a96136':'#b16a3a');
        r(left+side+1,ty+2,172-2*side,1,'#723938');
      }
      for(const xx of [left+47,left+85,left+124]){
        const yy=xx===left+85?top-30:top-22;
        r(xx,yy,4,top-yy,'#582f29');r(xx+1,yy,1,top-yy,'#d38843');
      }
      f([[left,top],[left+65,top-31],[left+110,top-31],[left+175,top],
         [left+171,top+2],[left+109,top-28],[left+65,top-28],[left+4,top+2]],'#eca250');
      r(left+2,top-1,171,4,'#5f3229');r(left+4,top-1,168,1,'#cf7836');
      // Arched loft window with leaded panes, plus jars and folded linens on the sill.
      r(x-8,top-19,16,15,'#422936');r(x-6,top-22,12,4,'#422936');
      r(x-6,top-18,12,12,'#4886a4');r(x-5,top-20,10,3,'#74c7db');r(x-5,top-16,4,4,'#b7ece1');
      r(x-6,top-10,12,4,'#8acf74');r(x-1,top-20,2,15,'#ffcc77');
      r(x-6,top-13,12,2,'#ffbe61');r(x-9,top-5,18,2,'#f8bd64');
      for(let k=0;k<3;k++){r(x-32+k*5,top-7,4,6,['#368c88','#dd7349','#926c78'][k]);r(x-31+k*5,top-8,2,1,'#fbd082');}
      r(x+23,top-5,15,4,'#559c93');r(x+25,top-7,13,2,'#e9a580');
      r(left+3,top+5,175,150,'#17282c');r(left,top,175,146,'#502b2a');
      r(left+3,top+3,169,27,'#f2be71');
      for(let k=0;k<169;k+=7){r(left+4+k,top+5,1,22,'#d79956');r(left+6+k,top+7,1,2,'#ffd98d');}
      for(let j=0;j<14;j++){
        const y=42+j*8;r(left+3,y,169,8,['#db8f53','#e69b5e','#e29856','#eaa660'][j%4]);
        r(left+3,y+7,169,1,'#b76c43');r(left+3,y,169,1,'#f6b96f');
        for(let k=-1;k<5;k++){
          const sx=left+3+k*42+(j%2)*19;
          if(sx>left+3&&sx<left+171){r(sx,y,1,7,'#b26843');r(sx+1,y+1,1,5,'#f7bb72');}
          if(sx+9>left+3&&sx+21<left+170){
            r(sx+9,y+4+(j%2),8,1,'#cd834b');r(sx+16,y+3+(j%2),4,1,'#d98c50');
            if((j+k)%3===0){r(sx+11,y+3,3,1,'#ca7f4b');r(sx+12,y+2,2,1,'#f2b26a');}
          }
        }
      }
      // A woven wall hanging, dried herbs and a short rail of copper utensils.
      r(x-43,19,17,2,'#673429');r(x-42,21,11,12,'#397478');r(x-42,22,11,2,'#e89c46');
      f([[x-41,28],[x-37,24],[x-33,28],[x-37,32]],'#fbd37a');r(x-38,27,3,2,'#c24946');
      for(let k=0;k<4;k++)r(x-42+k*3,33,1,2,'#f5be6b');
      r(x+30,23,10,1,'#7a3e32');
      for(let k=0;k<3;k++){r(x+31+k*3,24,1,4,'#a96d39');r(x+30+k*3,27,3,3,k%2?'#609449':'#d58040');}

      r(left+1,top+1,173,4,'#773c2a');r(left+3,top+2,170,1,'#db8444');r(left+2,38,171,4,'#843e28');r(left+3,39,169,1,'#c67938');
      for(const post of [left+2,left+166]){r(post,top+2,5,29,'#793e29');r(post+1,top+3,1,26,'#e18e41');}
      art().windowBox(p,x+11,21,18,11);r(x+10,20,3,10,'#379487');r(x+27,20,3,10,'#5aa37a');
      // Raised reading nook, complete with three shallow walkable steps.
      r(x-74,46,44,25,'#84462c');r(x-73,45,43,23,'#f6ca80');
      for(let yy=49;yy<68;yy+=5)r(x-73,yy,43,1,'#dd9a57');
      for(let j=0;j<3;j++){r(x-48,69+j*2,18+j*2,2,j%2?'#c98248':'#f0b86c');}
      r(x-73,67,24,3,'#b46638');r(x-62,57,19,7,'#a54843');r(x-60,58,15,5,'#e17753');
      // A handwoven runner: indigo border, ochre diamonds and little coral seed flowers.
      r(x-24,93,49,34,'#a95a39');r(x-24,91,48,35,'#403352');r(x-23,92,46,33,'#bb4d49');
      r(x-21,94,42,29,'#f5c575');r(x-20,95,40,27,'#336a77');
      for(let yy=97;yy<122;yy+=4)for(let xx=-19;xx<20;xx+=5)r(x+xx,yy+(xx%2),2,1,'#428790');
      for(let dx=-13;dx<=13;dx+=13){
        f([[x+dx-6,108],[x+dx,100],[x+dx+6,108],[x+dx,116]],'#f4c877');
        f([[x+dx-4,108],[x+dx,103],[x+dx+4,108],[x+dx,113]],'#bc564e');
        r(x+dx-1,107,2,2,'#f8a956');
      }
      for(let k=-22;k<23;k+=3){r(x+k,89,1,2,'#ffde92');r(x+k,126,1,2,'#e8ae68');}
      for(const o of roomObjects(i))drawables.push({y:o.y,draw:()=>stamp(d,o.key,o.x,o.y)});
      if(i===0){
        r(x-16,143,32,9,'#7a432e');r(x-14,144,28,6,'#d19254');
        r(x-11,144,22,6,'#9e5540');r(x-10,145,20,1,'#e6ad5c');
        for(let mx=-9;mx<11;mx+=4)r(x+mx,147,2,1,'#ffda80');
        r(x-12,151,24,8,'#443532');r(x-10,153,20,2,'#df9254');r(x-9,156,19,2,'#af653b');
        // A small brass handset marker makes the wall phone readable at arm’s length.
        f([[x+47,92],[x+49,90],[x+50,92],[x+53,94],[x+56,92],[x+58,94],[x+55,97],[x+52,96]],'#244c46');
      }
      if(i>0){
        r(left-5,75,9,35,'#dd9851');
        for(let sy=79;sy<110;sy+=6){r(left-5,sy,9,1,'#a96034');r(left-5,sy+1,9,1,'#f3b667');}
      }
      for(const y of [146,151]){r(left+2,y,2,4,'#673527');r(left+170,y,2,4,'#673527');}
      e(x+52,116,7,1,'#ae623a');
    }
  }
  const spriteKey=(person,asleep)=>String(person.id||'self')+(person.historyId||person.student||person.birthday||person.jarrodHouse?'#'+person.age:'')+(person.cepYear?'#'+person.cepYear:person.stationRow?'#'+person.age:'')+(person.appearance?.pockets?'#pockets':'')+(asleep?'#sleep':'');
  function personSprite(person,face,pose,asleep=false,toolHand=0){
    if(person.nameless&&window.FarmNameless?.active)return FarmNameless.frame(face,pose);
    if(person.historyId&&person.age===0&&!person.pet)return FarmFamilyHistory.newborn(person,pose);
    if(person.student==='nero')return FarmWilmingtonSchools.nero(face,pose);
    if(person.placeDog&&window.FarmElsewhere?.petFrame)return FarmElsewhere.petFrame(person,face,pose);
    if(window.PetArt?.isPet(person))return PetArt.frame(person,face,pose);
    if(typeof cfg.sprite==='function'){
      const custom=cfg.sprite(person,face,pose);
      if(custom)return custom;
    }
    const id=spriteKey(person,asleep)+(person.streetTint||'');
    if(!actorSprites.has(id)){
      const appearance=typeof appearanceFor==='function'?appearanceFor(person):person.appearance||{};
      const age=typeof currentAge==='function'?currentAge(person):null;
      actorSprites.set(id,FarmSprites.create(appearance,Number(person.avatar)||0,age,asleep,person.whorl));
    }
    return actorSprites.get(id).frame(face,pose,toolHand);
  }
  function character(d,p,person,actor,self=false,animTime=clock){
    if(self&&map?.drawSelf?.(d,p,actor,animTime))return;
    if(person.weKeeper)return FarmSixChurch.keeper(d,p,actor);
    if(person.meeting==='gpt'||person.meeting==='yhwh')return FarmSixChurch.player(d,actor,animTime,person.meeting);
    const form=self&&!window.FarmOnTimeTrip?.active()&&window.FarmSixChurch?.form();
    if(form==='yhwh'||form==='gpt'){
      if(!sitting&&!FarmHands.busy)return FarmSixChurch.player(d,actor,animTime,form);
    }else if(form)person=FarmSixChurch.actor(form,time);
    if(area==='rabbit'&&sitting?.kind==='bed'&&sitting.asleep)actor=FarmHearth.snuggle?.(actor,self,time,clock)||actor;
    // Household circuits have shorter, slower steps than the player's outdoor stride.
    const pixelsPerFrame=self?6:2.5;
    const pose=actor.walking?1+Math.floor(actor.stride/pixelsPerFrame)%4:0;
    const pretending=actor.bed?.nap&&actor.caughtUntil>clock;
    const still=!self&&!actor.online&&actor.anchor?.still?.(actor);
    if(still)person=still.person;
    if(area==='rabbit'&&!self&&!actor.online)person=FarmHearth.outfit?.(person,actor,time)||person;
    if(self&&!form)person=FarmMallShops.outfit(FarmLondonMap.outfit(FarmWalkies.outfit(person,area||'outside',time)));
    let src=personSprite(person,actor.face||'down',pose,!!(actor.asleep||pretending),self?FarmHands.side:0);
    if(!src)return;
    // visibleActors already swaps the local double for a live FarmTogether
    // guest. Recheck the actor on each draw, never recolor a cached outfit.
    if(!self&&FarmYard.glasses&&!actor.online&&!actor.species&&!person.pet&&!person.placeDog&&!window.PetArt?.isPet(person))
      src=FarmGlasses.frame(src,actor,pose,animTime,headOffset(actor));
    const x=Math.round(actor.x),y=Math.round(actor.y);
    const travelSeat=(FarmReturnTrip.isRide(area)||FarmReturnCabins.has(area))&&map.spots[self?FarmLife.role:actor.role];
    if(travelSeat&&!actor.walking&&x===travelSeat.x&&y===travelSeat.y){
      d.drawImage(src,0,0,24,27,x-12,y-25,24,27);
      if(FarmReturnTrip.isRide(area)&&travelSeat===map.spots.luna){
        p.rect(x-4,y-5,2,6,'#454454');p.rect(x+3,y-5,2,6,'#454454');p.rect(x-2,y,6,2,'#b4a78e');
      }
      if(travelSeat===map.spots.luna&&time.returnTrip)
        FarmReturnPixel.draw(d,x,y,animTime,FarmReturnTablet.app(area));
      return;
    }
    if(still?.draw&&prayer?.target!==actor)return still.draw(d,p,src,x,y,animTime);
    if(actor.bed||self&&sitting?.kind==='bed'){
      // The head rests against the pillow. Stop the sprite at the folded sheet.
      const tuck=actor.role==='luna'?11:7;
      const top=y-31-headOffset(actor)+(actor.asleep||actor.bed?.nap?5:1),h=y-tuck-top;
      d.save();
      if(time.night||time.bedtime)d.globalAlpha=actor.asleep?.85:.95;
      const snuggle=!self&&!actor.bed?.nap&&(area==='parents-up'?FarmWilmingtonVisit.bedtime(time):time.bedtime)&&['mei','ramya'].includes(actor.role);
      const lean=snuggle?(actor.role==='mei'?2:-2):0;
      d.drawImage(src,0,0,24,h,x-12+lean,top+(snuggle?1:0),24,h);d.restore();
      if(actor.asleep||pretending){
        if(actor.role==='mei'&&!actor.bed?.nap)FarmNight.mask(p,x+lean,top+headOffset(actor)+10+(snuggle?1:0));
        const rise=Math.floor((animTime*.8+actor.seat*.42)%2*4);
        if(rise<7){
          const left=x+7,base=top+4-rise;
          p.rect(left,base,3,1,'#f5eeef');p.rect(left+1,base+1,1,1,'#f5eeef');p.rect(left,base+2,3,1,'#f5eeef');
        }
      }else if(!self&&!time.lightsOut&&(actor.bed?.nap||time.bedtime&&(clock+(actor.role==='mei'?0:9))%17<5)){
        const px=x+(actor.role==='mei'?2:-7),py=y-16+(actor.bed?.nap?1:0);
        p.ellipse(px+2,py+2,8,8,'rgba(161,235,255,.18)');
        p.rect(px,py,5,8,'#272238');p.rect(px+1,py+1,3,5,'#79cff4');
        const scroll=actor.bed?.nap?Math.floor(clock*2)%4:1;
        p.rect(px+1,py+1+scroll,2,1,'#fff8e3');p.rect(px+2,py+1+(scroll+2)%5,2,1,'#e0f5ff');
        p.rect(px-1,py+5,2,2,'#d6967b');p.rect(px+4,py+5,2,2,'#d6967b');
      }
      return;
    }
    if(self&&sitting?.kind==='swing'){
      const pos=map.swingAt(clock),left=Math.round(pos.x)-12,top=Math.round(pos.y)-31;
      d.drawImage(src,0,0,24,24,left,top,24,24);
      d.drawImage(src,0,24,24,8,left,top+24,24,5);
      return;
    }
    if(self&&sitting&&sitting.kind!=='restroom'){
      const rock=sitting.kind==='rocker'?Math.round(Math.sin(clock*2)):0;
      d.drawImage(src,0,0,24,27,x-12,y-26+rock,24,27);
      return;
    }
    const radius=(headOffset(person)>5||window.PetArt?.isPet(person))?5:7;
    p.ellipse(x,y+1,radius,2,'rgba(36,15,40,.32)');
    p.ellipse(x,y,radius-2,1,'rgba(31,12,29,.25)');
    if(actor.role==='luna'&&actor.anchor?.cinema&&dist(actor,actor.anchor)<8){
      // Her head peeks above the back of the little SUV rather than standing on it.
      d.drawImage(src,0,0,24,17,x-12,y-36,24,17);return;
    }
    const hopping=actor.role==='luna'&&(actor.anchor?.booth&&Math.floor(clock/6)%3===1||actor.anchor?.cinema&&map?.spots.trampoline&&dist(actor,map.spots.trampoline)<8);
    const jump=hopping?Math.round(6*Math.abs(Math.sin(clock*5))):0;
    if(person.ornament&&actor.anchor?.fixed&&area==='jing-landing'){
      d.drawImage(src,0,0,24,28,x-12,y-22,24,28);
      FarmJingArt.ornament(p,actor,x,y+6);return;
    }
    if(prayer?.target===actor&&!(FarmYard.glasses&&!self&&!actor.online)){
      const pose=actorSprites.get(spriteKey(person,false))?.prayer?.(prayer.face,prayer.phase);
      if(pose){d.drawImage(pose,x-pose.width/2,y+1-pose.height);return;}
    }
    const leaning=self&&FarmHands.busy&&FarmHands.lean(d,x,y,animTime);
    if(person.student&&person.student!=='nero'||person.shiftRole==='mullis'){
      // Keep their feet on the path. The atlas already changes head and
      // torso proportions at 6, 13 and 18, so interpolate within each band.
      const age=person.age,k=person.student;
      const h=!k?35:k==='judy'?30:age<6?31:age<13?29+Math.floor((age-6)*.8):age<18?30+age-13:33;
      const w=!k||k==='mandi'?21:k==='judy'?26:age<9?21:age<13?22:24;
      d.drawImage(src,x-Math.floor(w/2),y+1-h,w,h);
    }else if(person.boutique==='sweeper')FarmBoutique.sprite(d,p,actor,src,x,y,clock);
    else if(person.jarrodHoliday&&!FarmSixQuest.reunited())FarmJarrod.sprite(d,p,actor,src,x,y,clock);
    else d.drawImage(src,x-12,y-31-jump,24,32);
    if(leaning)d.restore();
    if(person.briar==='cabin'&&person.cardKey==='chris'&&person.age>=18)FarmBriarArt.pack(p,actor,x,y);
    if(person.cane||person.appearance?.cane)FarmNeighborsArt.cane(p,actor,x,y,pose);
    if(person.student)FarmStudents.detail(p,actor,x,y,clock);
    if(person.tiltStaff)FarmTiltStaff.detail(p,actor,x,y,clock,d);
    if(person.wilmingtonAdult)FarmWilmingtonAdults.detail(p,actor,x,y,clock,d);
    if(person.musicBand)FarmWilmingtonMusic.instrument(p,person.musicBand,x,y,clock);
    if(person.counterName==='Jo'&&actor.face!=='up'){
      const dx=actor.face==='left'?-3:actor.face==='right'?3:0;
      p.rect(x+dx,y-16,1,4,'#69432c');
      p.rect(x+dx-1,y-15,3,1,'#ffca54');p.rect(x+dx,y-16,1,4,'#fff2a4');
    }
    if(person.ornament)FarmJingArt.ornament(p,actor,x,y);
  }
  // Follow the rendered proportions, including when the visual age is
  // different from the recorded age or family relationship.
  function headOffset(a){
    return actorSprites.get(spriteKey(a.person||a,a.asleep))?.headOffset??(a.child?4:0);
  }
  function activity(p,a){
    if(a.walking||a.species||a.face!=='down')return;
    const x=Math.round(a.x),y=Math.round(a.y)+Math.round(headOffset(a)*.55),{rect:r,poly:f}=p;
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
  function porchSign(p,x,y){
    const r=p.rect;
    p.ellipse(x,y,8,2,'#5a883e');
    r(x-2,y-8,5,10,'#593529');r(x-1,y-8,2,10,'#bf793b');r(x-1,y-4,1,5,'#ffb965');
    r(x-10,y-16,21,12,'#5d3428');r(x-9,y-15,19,9,'#bc733f');
    r(x-9,y-15,19,1,'#ffcf79');r(x-8,y-14,17,7,'#f0be76');
    r(x-9,y-11,1,2,'#714030');r(x+9,y-11,1,2,'#714030');
    r(x-4,y-13,9,1,'#82432e');r(x-6,y-11,12,1,'#985934');r(x-3,y-9,7,1,'#92532b');
    r(x+4,y-1,2,2,'#43804a');r(x+6,y-3,1,3,'#35753f');r(x+5,y-4,3,2,'#ffe998');
  }
  function readSign(door){
    const house=model.houses[door.index];
    if(!house)return;
    const names=house.residents.map(person=>person.name).filter(Boolean);
    if(door.id==='home'&&(!model.visiting||model.houseKey))names.unshift(model.profile.name||'You');
    FarmPage.scene(destinationName(door),names.length?names.join(', '):'An empty brass slot.',[
      ['Knock on the door',()=>{closeModal();walkTo(door);},'knock'],['Step away',closeModal,'leave']
    ],'sign');
  }
  // Invisible hit areas accommodate fingers and assistive technology.
  // Names only appear when a person speaks or the player reads the sign.
  function nameTags(){
    const visible=new Set();
    ui.marker.hidden=zoom===1||pixelScale>=1;
    if(!ui.marker.hidden){
      ui.marker.style.left=(player.x-camera.x)*pixelScale+'px';
      ui.marker.style.top=(player.y-camera.y-32)*pixelScale+'px';
    }
    const list=scene==='outside'?[...signs,...visibleActors()]:visibleActors();
    for(const a of list){
      if(a.x<camera.x-12||a.x>camera.x+width+12||a.y<camera.y||a.y>camera.y+height+34)continue;
      visible.add(a.id);
      const sign=a.kind==='sign';
      let label=ui.nameTags.get(a.id);
      if(!label){
        label=button('','',sign?'farm-name-tag porch-post':'farm-name-tag');label.removeAttribute('id');
        label.addEventListener('click',()=>{
          const live=(sign?signs:visibleActors()).find(t=>t.id===a.id);
          if(available()&&live)approach(live,live);
        });
        ui.labels.append(label);ui.nameTags.set(a.id,label);
      }
      const tablet=watchingTablet(a);
      const title=tablet?'Look at Luna’s tablet':sign?'Read porch sign':'Walk to '+(a.person.name||'family member');
      if(label.getAttribute('aria-label')!==title)label.setAttribute('aria-label',title);
      label.style.width=Math.max(zoom<1?10:26,(tablet||sign?22:18)*pixelScale)+'px';
      label.style.height=Math.max(zoom<1?12:30,(tablet?34:sign?22:a.species?17:30-headOffset(a))*pixelScale)+'px';
      label.style.left=(a.x-camera.x)*pixelScale+'px';
      label.style.top=(a.y-camera.y+(tablet?9:1))*pixelScale+'px';
      label.style.zIndex=String(Math.round(a.y));
    }
    // Share the canvas hit box with a real, labelled Android touch target.
    const tablets=map?.abcTablets||[];
    for(const t of seedBags.length?[...tablets,...seedBags]:tablets){
      const seeds=t.kind==='seeds';
      if(seeds&&clock<t.lands)continue;
      const b=t.hitbox;
      if(b.x+b.w<=camera.x||b.x>=camera.x+width||b.y+b.h<=camera.y||b.y>=camera.y+height)continue;
      visible.add(t.id);
      let label=ui.nameTags.get(t.id);
      if(!label){
        label=seeds?button('','Collect '+t.label,'farm-name-tag farm-seeds'):
          button('','Play ABC House','farm-name-tag farm-abc-tablet');
        label.removeAttribute('id');
        if(!seeds)label.dataset.tablet=t.id;
        label.onclick=()=>{if(available())seeds?approach(t,t):interact(t);};
        ui.labels.append(label);ui.nameTags.set(t.id,label);
      }
      label.style.width=b.w*pixelScale+'px';label.style.height=b.h*pixelScale+'px';
      label.style.left=(b.x+b.w/2-camera.x)*pixelScale+'px';
      label.style.top=(b.y+b.h-camera.y)*pixelScale+'px';
      // The packet is painted over pedestrians and can be tapped even
      // while one of them is passing directly behind it.
      label.style.zIndex=seeds?'100000':String(t.y);
    }
    for(const [id,label] of ui.nameTags)if(!visible.has(id)){label.remove();ui.nameTags.delete(id);}
  }
  function paint(){
    if(!playing||!ui||width<=0)return;
    if(stairFlight){
      ui.labels.hidden=true;ui.prompt.textContent='';
      ui.place.textContent=stairFlight.target.id==='loft'?'Loft stairs':'Main stairs';
      const traveler=window.FarmOnTimeTrip?.player()||FarmSixChange.dress(FarmYears.player(model.profile,area));
      return stairFlight.paint(ui.d,width,height,(d,p,pose)=>{
        if(pose.face!=='down')FarmHands.draw(d,p,pose,clock,traveler.appearance);
        character(d,p,traveler,pose,true);
        if(pose.face==='down')FarmHands.draw(d,p,pose,clock,traveler.appearance);
        const rider=actors.find(a=>a.carried);
        if(rider)character(d,p,rider.person,{...rider,x:pose.x+(pose.face==='left'?-6:6),y:pose.y-10,face:'down',walking:false});
      });
    }
    const d=ui.d;d.save();d.imageSmoothingEnabled=false;d.translate(-camera.x,-camera.y);
    const p=art().brush(d),sprites=[];
    let embracing;
    if(map){
      p.rect(camera.x,camera.y,width,height,'#203239');
      map.paint(d,p,clock,time,sprites,player);
      for(const t of map.targets)if(t.snapshot)sprites.push({y:t.y,draw:()=>{
        const x=Math.round(t.x),y=Math.round(t.y);
        p.rect(x-9,y-21,19,22,'#603a35');p.rect(x-8,y-20,17,20,'#ffebbb');
        p.rect(x-7,y-19,15,15,'#c48155');
        const frame=personSprite(t.snapshot,'down',0);
        if(frame)d.drawImage(frame,3,0,18,18,x-7,y-19,15,15);
        p.rect(x-4,y-3,9,1,'#a55f37');
      }});
      embracing=window.FarmChildWorld?.paint?.({p,d,area,time,actors:localActors(),clock,player,sprites});
      window.FarmLater?.paint?.({p,d,area,time,clock,sprites});
      window.FarmFootsteps?.paint?.({d,area,map,clock,sprites});
      FarmSixChange.paint(d,map,clock,sprites);
      window.FarmBackroad?.paint?.({area,map,time,d,clock,sprites});
      window.FarmPassing?.paint?.({d,p,area,map,time,clock,sprites,actors:localActors(),player,camera,width,height,sitting,near,selected,moving});
      window.FarmMidnight?.paint?.({area,map,time,d,clock,sprites});
    }else if(scene==='outside')landscape(d,p,sprites);else room(d,p,sprites);
    if(garden){
      garden.paint(p,clock,sprites);
      if(!sitting&&!FarmHands.busy&&['can','hoe','seeds'].includes(FarmYard.selected)){
        const tile=toolTarget(FarmYard.selected);
        if(tile&&['earth','turf','soil'].includes(tile.resource))sprites.push({y:tile.y,draw:()=>{
          const x=tile.x,y=(tile.soilY??tile.y-1)-6;
          for(const dx of [-1,1])for(const dy of [-1,1]){
            p.rect(x+dx*9-(dx>0?3:0),y+dy*6,4,1,'#fff5a5');
            p.rect(x+dx*9,y+dy*6-(dy>0?2:0),1,3,'#fff5a5');
          }
        }});
      }
    }
    const visible=visibleActors();
    for(const a of visible){
      if(a.carried||embracing?.has(a))continue;
      if(a.x<camera.x-20||a.x>camera.x+width+20)continue;
      sprites.push({y:a.y,draw:()=>{
        const bowing=prayer?.target===a;
        // A live player's position replaces their local stand-in. Preserve
        // the tucked-in pose only on their own pillow, never on the floor.
        const berth=a.online&&!a.walking&&FarmWilmingtonVisit.inside(area)&&map.spots[a.role];
        const seated=berth?.approach&&dist(berth,a)<1&&FarmDay.inBed(a.role,area,time);
        character(d,p,a.person,seated?{...a,bed:berth,asleep:a.role==='luna'}:a.lean&&!bowing?{...a,x:a.x+a.lean}:a);
        if(a.online){
          const x=Math.round(a.x),y=Math.round(a.y)-33+Math.floor(Math.sin(clock*3));
          p.rect(x-3,y-1,7,3,'#204235');p.rect(x-2,y-2,5,5,'#204235');p.rect(x-1,y-1,3,3,'#73f7a7');
        }else if(bowing)return;
        else map?.accessories?.(d,a,clock);
        if(a.task)FarmHearth.item(p,a,clock);
        if(!a.online&&!map&&!window.PetArt?.isPet(a.person))activity(p,a);
      }});
    }
    window.FarmSeasons?.decorate(p,area||(scene==='outside'?'outside':'room'),time,clock,camera,width,height);
    const squareMile=FarmClimate.cityRain(area,player);
    if(!squareMile)FarmClimate.paint(p,area||scene,time,clock,player,camera,width,height);
    const self=sitting?.asleep?{...player,id:model.profile.id,seat:1,asleep:true,role:'jason'}:
      sitting?.id==='wilm-tent'?{...player,role:'luna',seat:0,asleep:true}:player;
    const traveler=window.FarmOnTimeTrip?.player()||FarmSixChange.dress(FarmYears.player(model.profile,area));
    const sky=weather.prepare({d,p,area:area||scene,map,camera,width,height,clock,time,day:sharedDay(),dropSeeds,
      role:window.FarmOnTimeTrip?.view()||window.FarmHours?.view?.(area)||(FarmYears.future()?'luna':FarmLife.role),player,profile:traveler,actors:visible});
    prayer=sky?.prayer;
    if(prayer?.target===player&&(sitting||FarmHands.busy))prayer=null;
    if(!embracing?.has(player))sprites.push({y:player.y,draw:()=>{
      // The far hand carries the tool. Keep raised blades behind the face.
      const front=self.face==='down';
      if(!front)FarmHands.draw(d,p,self,clock,traveler.appearance);
      character(d,p,traveler,self,true);
      if(front)FarmHands.draw(d,p,self,clock,traveler.appearance);
    }});
    window.FarmAlongRoad?.draw({area,map,sprites,d,p,character});
    sprites.sort((a,b)=>a.y-b.y);for(const s of sprites)s.draw();
    if(area==='rabbit')FarmHearth.quilt?.(p,localActors(),player,sitting,time,clock);
    const rider=actors.find(a=>a.carried);
    if(rider){
      const x=player.x+(player.face==='left'?-6:6),y=player.y-10;
      character(d,p,rider.person,{...rider,x,y,face:'down',walking:false});
      p.rect(x-4,y-5,8,2,'#f5b684');
    }
    if(['cep-court','santabarbara'].includes(area)&&time.year===2017&&time.month===7&&time.day===21){
      const x=camera.x+width-33,y=camera.y+25;
      p.rect(camera.x,camera.y,width,height,'rgba(31,23,74,.38)');
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8,r=12+(i%3)+Math.round(Math.sin(clock*2+i));
        p.rect(Math.round(x+r*Math.cos(a)),Math.round(y+r*Math.sin(a)),2,2,'#ffe9b9');
      }
      for(let j=-11;j<=11;j++){
        const r=Math.floor(Math.sqrt(121-j*j));p.rect(x-r,y+j,2*r+1,1,'#fff3b9');
        if(Math.abs(j)<10){const m=Math.floor(Math.sqrt(99-j*j));p.rect(x-m,y+j,2*m+1,1,'#171433');}
      }
    }
    if(squareMile)FarmClimate.paint(p,area,time,clock,player,camera,width,height);
    // Seeds fall in front of the cloud but behind its lettering.
    function drawSeeds(){
      for(const bag of seedBags)FarmHands.seedBag(d,p,bag,clock);
    }
    if(sky)sky.draw(drawSeeds);
    else drawSeeds();
    FarmForage.draw(p,materials?.place);
    if(materials&&['pick','axe'].includes(FarmYard.selected)){
      const q=FarmLife.get('yard',{});
      for(const t of materials.targets(FarmYard.selected))FarmMaterials.draw(p,t,q);
      if(yardMap)for(const t of yardMap.targets)FarmMaterials.draw(p,t,q);
    }
    const clue=map&&FarmDay.clue();
    if(clue){
      const target=map.targets.find(t=>t.id===clue.id);
      if(target){
        const box=target.hitbox,cx=box?Math.round(box.x+box.w*.7):target.x+4;
        const cy=(box?box.y:target.y-15)-2+Math.round(1.6*Math.sin(clock*3));
        p.rect(cx-2,cy,5,1,'#ffc44d');p.rect(cx,cy-3,1,7,'#ffc44d');
        p.rect(cx-1,cy,3,1,'#fff8df');p.rect(cx,cy-1,1,3,'#fff8df');
      }
    }
    if(window.FarmTogether?.remembered(sharedPlace(),sharedDay())){
      const x=camera.x+12,y=camera.y+30+Math.round(Math.sin(clock*2));
      p.rect(x-3,y-1,7,3,'#814831');p.rect(x-1,y-4,3,9,'#814831');p.rect(x-2,y,5,1,'#ffe577');p.rect(x,y-3,1,7,'#ffe577');
    }
    FarmTowns.compass(p,player,targets(),area,clock);
    if(area==='london-city')FarmLondon.compass(p,player,camera,width,height);
    if(held.has('edge')){
      const [dx,dy]=held.get('edge'),x=camera.x+width/2+dx*(width/2-12),y=camera.y+height/2+dy*(height/2-12);
      p.ellipse(x,y,9,9,'#1a3346');
      for(let i=-1;i<=1;i+=2)p.poly([[4,-4],[4,4],[8,0]].map(([l,j])=>[x+(l+i*3-6)*dx-j*dy,y+(l+i*3-6)*dy+j*dx]),'#ffda73');
    }
    const marker=selected||near;
    if(!sitting&&marker&&marker.kind!=='exit'){
      // A road sign can be several steps to the side of its walking point.
      const x=Math.round(marker.post?.x??marker.x),top=marker.abcTablet||marker.post?marker.hitbox.y-7:Math.round(marker.y)-(marker.kind==='person'?(marker.species?22:35-headOffset(marker)):marker.kind==='door'?(marker.home?38:59):marker.kind==='phone'?30:19);
      // Keep the prompt above the player's head when a sign is just behind them.
      const feet=Math.round(player.y);
      const y=Math.abs(x-player.x)<16&&top<=feet&&top+5>=feet-31?feet-38:top;
      p.poly([[x-3,y],[x+4,y],[x,y+5]],'#725638');p.poly([[x-2,y],[x+3,y],[x,y+3]],'#ffe29a');
    }
    if(area==='rabbit'&&time.lightsOut){
      if(sitting?.asleep)p.rect(camera.x,camera.y,width,height,'rgba(5,6,24,.89)');
      else if(!FarmOutings.adultShow(time).on)p.rect(218,8,158,137,'rgba(9,12,44,.46)');
    }
    d.restore();nameTags();
  }
  function inspect(){
    const entry=t=>t?{kind:t.kind,id:t.id,label:destinationName(t),to:t.to,x:t.x,y:t.y,...(t.kind==='yard'?{resource:t.resource,...(t.habitat?{habitat:t.habitat,townId:t.townId}:{}),...(t.material?{material:t.material,work:t.work,tool:t.tool,drop:t.drop,amount:t.amount}:{})}:{}),...(t.kind==='person'?{face:t.face,walking:t.walking,stride:t.stride,child:t.child,species:t.species,bed:!!t.bed,asleep:!!t.asleep,trip:!!t.trip,activity:t.task?.title,role:t.role,pair:!!t.task?.pair,partner:t.task?.other,lean:t.lean,carried:!!t.carried}:{})}:null;
    return {scene,area,houseId,stairs:stairFlight?.inspect(),place:map?.name||currentHouse?.name||(scene==='outside'?'Homestead Lane':'The house'),yearAge:FarmYears.age(),viewpoint:window.FarmOnTimeTrip?.view()||window.FarmHours?.view?.(area)||(FarmYears.future()?'luna':FarmLife.role),visiting:model.visiting,role:FarmDay.role(model.profile),sitting:sitting?.kind,asleep:!!sitting?.asleep,time:{...time},player:{...player},bounds:{...bounds},blocks:blocks.map(b=>({...b})),doors:doors.map(entry),actors:visibleActors().map(entry),phone:entry(phone),exit:entry(exitPoint),near:entry(near),targets:targets().map(entry),walk:window.FarmAlongRoad?.inspect(),camera:{...camera,w:width,h:height},width,height};
  }
  function roomPlan(canvas){
    if(!map?.w||!map.h||map.w*map.h>4000000)return false;
    canvas.width=map.w;canvas.height=map.h;
    const d=canvas.getContext('2d'),sprites=[];
    d.imageSmoothingEnabled=false;
    map.paint(d,art().brush(d),clock,time,sprites,player);
    sprites.sort((a,b)=>a.y-b.y).forEach(s=>s.draw());
    return true;
  }
  return {dock,openTravelDay,enterTravelStage,releaseTravelStage:()=>{tripAnchor=null;},get zoom(){return zoom;},releaseControls:clearInput,joinTrail,localTrail,landBeside,visitFace,roomPlan,roomAt:(x,y)=>map?.roomAt?.(x,y),porchStart,routineFor,takeTurn,lane:()=>{if(modal.open)closeModal();returnSpot={x:6,y:209};laneReturn();},presence,editFamily:()=>invoke('enterSettings'),streetAt,standWhere,recast,visitParents,returnHomeNow,goHome,watchNursery,flashCar:()=>{if(area==="upstairs")map.use?.("car",clock);},open,close,refresh,refreshYard,pause,back,inspect,summonYahweh:()=>weather.summon(),walkTo,visitPlace,carry,note,changeTime:()=>checkTime(true),isOpen:()=>playing};
})();

