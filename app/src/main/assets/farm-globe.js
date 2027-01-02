/* Two views of the same offline atlas. Pins, routes and the ground all use the
   same projection. A map selection never moves a player on its own. */
'use strict';
window.FarmGlobe=(()=>{
  const W=256,H=160,radius=72,rad=Math.PI/180;
  const show=(...args)=>FarmPage.show(...args),ink='#292443',white='#fff2bc';
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const wrap=x=>((x%360)+540)%360-180;
  const pick=(id)=>FarmTowns.all.find(c=>c.id===id)||FarmTowns.here();
  function project(s,p){
    if(!s.globe)return [(p.lon+132)*W/69,(56-p.lat)*H/35];
    const a=p.lat*rad,b=wrap(p.lon-s.lon)*rad,c=s.lat*rad,y=Math.sin(a),z=Math.cos(a)*Math.cos(b);
    if(y*Math.sin(c)+z*Math.cos(c)<0)return null;
    return [s.cx+s.radius*Math.cos(a)*Math.sin(b),s.cy-s.radius*(y*Math.cos(c)-z*Math.sin(c))];
  }
  function inverse(s,x,y){
    if(!s.globe){
      // Alaska and Hawaii use their own inset scales.
      if(y>=122&&x<70)return [-174+x*.67,73-(y-122)*.58,1];
      if(y>=135&&x>=72&&x<107)return [-161.7+(x-72)*.22,23.5-(y-135)*.23,1];
      return [-132+x*69/W,56-y*35/H,1];
    }
    const u=(x-s.cx)/s.radius,v=(s.cy-y)/s.radius,square=1-u*u-v*v;
    if(square<0)return null;
    const z=Math.sqrt(square),a=s.lat*rad;
    return [wrap(s.lon+Math.atan2(u,z*Math.cos(a)-v*Math.sin(a))/rad),
      Math.asin(clamp(z*Math.sin(a)+v*Math.cos(a),-1,1))/rad,z];
  }
  function paint(d,s){
    const {rect:r,ellipse:e}=FarmArt.brush(d),map=FarmLand();
    const {width:W,height:H}=d.canvas,C=s.cx=W>>1,D=s.cy=H>>1,R=s.radius;
    r(0,0,W,H,'#182543');
    if(s.globe){
      for(let k=0;k<95;k++)r((13*k*k+45*k)%W,(37*k+8)%H,1,1,k%4?'#5e749a':white);
      e(C,D,R+4,R+4,'#294978');e(C,D,R+2,R+2,'#a2ede0');
    }
    const img=d.getImageData(0,0,W,H),rgb=img.data,grid=new Int16Array(W*H).fill(-1);
    const greens=[0x9ec55d,0xc6d272,0xb6d55b,0x90bb64,0xe1c972,0xaecf67];
    for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
      const pt=inverse(s,x+.5,y+.5);if(!pt)continue;
      const [lon,lat,z]=pt,a=clamp(Math.floor((lon+180)*4),0,1439),b=clamp(Math.floor((90-lat)*4),0,719);
      const j=b*1440+a,k=map[j],left=x?grid[i-1]:-1,top=grid[i-W];grid[i]=k;
      const coast=(!k&&(left>0||top>0))||(k&&(left===0||top===0));
      const border=left>0&&k!==left||top>0&&k!==top;
      const seed=((a*59+b*193+a*b)%43),ice=Math.abs(lat)>68;
      let colour=k?ice?0xd9f2ec:!s.globe&&k<199?0x69af84:greens[k%6]:0x3885ab;
      if(!k){
        if((map[j+2880]||map[j-2880]||map[j-2]||map[j+2]))colour=0x64cec9;
        else if(seed===2)colour=0x69b6ca;
        else if((b%60===0||a%60===0))colour=0x4698ba;
      }else if(border)colour=0x517958;
      else if(seed<2)colour=ice?0xffffff:0xc7d88a;
      if(coast)colour=k?0x396846:0x92ede0;
      const light=s.globe?(z<.25?.58:z<.5?.8:1)*(x>C+R*.47?.85:1):1;
      rgb[i*4]=(colour>>16)*light;rgb[i*4+1]=(colour>>8&255)*light;rgb[i*4+2]=(colour&255)*light;
    }
    d.putImageData(img,0,0);
    if(!s.globe){
      r(0,121,71,1,ink);r(70,121,1,39,ink);r(71,134,37,1,ink);r(107,134,1,26,ink);
    }
    const here=FarmTowns.here();
    const {text,line,box}=FarmPlacesArt.kit(d.canvas);
    // Keep north fixed as the globe turns. The red needle and four points
    // match the street signs and the directions on the controller.
    const cx=W-23,cy=s.globe&&W>=234?D:H-22;
    e(cx,cy,18,18,ink);e(cx,cy,17,17,'#396376');e(cx,cy,16,16,'#243751');
    text(cx,cy-15,'N','#ffc977');text(cx,cy+11,'S',white);
    text(cx-12,cy-2,'W',white);text(cx+13,cy-2,'E',white);
    for(let i=0;i<=8;i++){
      const tip=Math.floor((8-i)/3);
      r(cx-i,cy-tip,1,2*tip+1,'#d2a96d');r(cx+i,cy-tip,1,2*tip+1,white);
      r(cx-tip,cy+i,2*tip+1,1,'#ffe999');r(cx-tip,cy-i,2*tip+1,1,'#f7724e');
    }
    r(cx-1,cy-1,3,3,ink);r(cx,cy,1,1,white);
    // Show the route through the next crossroads, not an imaginary
    // straight line between two towns that don't share a footpath.
    let from=here,last;
    for(const {to} of FarmTowns.route(here.id,s.target.id)){
      for(let i=0;i<=48;i++){
        const f=i/48;
        const pt=project(s,{lon:from.lon+wrap(to.lon-from.lon)*f,lat:from.lat+(to.lat-from.lat)*f});
        if(!pt||last&&Math.hypot(pt[0]-last[0],pt[1]-last[1])<4)continue;
        last=pt;r(...pt,2,2,'#814737');r(...pt,1,1,white);
      }
      from=to;
    }
    s.labels=[];
    if(!s.globe){
      // Keep pins on their surveyed coordinates, but separate the captions
      // (especially in the Carolinas) into larger, independent tap targets.
      const labels={edmonton:[101,13],seattle:[30,17],waterloo:[164,36],newyork:[225,49],
        santabarbara:[30,60],losangeles:[26,88],escondido:[87,95],carlsbad:[24,103],lajolla:[26,118],sandiego:[67,126],
        saltlake:[93,39],pasadena:[82,78],woodstock:[229,68],rockyriver:[149,56],
        chapel:[222,86],greenville:[222,129],
        austin:[127,133],boone:[161,82],charlotte:[163,102],wilmington:[226,110]};
      for(const town of FarmTowns.all){
        if(!labels[town.id])continue;
        const [x,y]=labels[town.id],name=town.name.toUpperCase(),on=s.target.id===town.id;
        const half=name.length*2+(name.match(/[MNW]/g)||[]).length+3;
        line(...project(s,town),x,y,ink);
        box(x-half,y-5,half*2+1,11,on?'#a33839':'#293959',ink,on?'#fa9861':'#61749a');
        text(x,y-2,name,on?'#fff9ca':'#f7eeca');
        s.labels.push({town,x,y,half});
      }
    }
    for(const town of [...FarmTowns.all.filter(t=>t.id!==s.target.id),s.target]){
      const p=project(s,town);
      if(!p)continue;
      const [x,y]=p.map(Math.round),on=town.id===s.target.id;
      if(on){
        const head=y<14?y+8:y-8;
        r(x-1,Math.min(y,head),3,9,ink);r(x,Math.min(y,head),1,8,white);
        e(x,head,5,5,ink);e(x,head,4,4,'#d84343');e(x,head,2,2,white);r(x-2,head-2,2,1,'#fff');
      }else{
        e(x,y,3,3,ink);e(x,y,2,2,town.id===here.id?'#ffb645':white);
        if(town.id===here.id)r(x-1,y-1,2,2,'#b74233');
      }
    }
  }
  function openMap(globe,id,place){
    const city=FarmTowns.here(),target=pick(id);
    const s={globe,target,lon:target.lon,lat:target.lat,radius};
    const selected=()=>id===s.target.id?place:null;
    const navigate=()=>FarmTowns.guide(s.target.id,selected()?.id,selected()?.title,selected()?.target);
    const root=show(globe?'Earth':'Map',
      '<div class="geo"><nav><button type="button" data-geo="local">Pocket map · Search</button>'+
      '<button type="button" data-geo="switch">'+(globe?'US map':'Earth')+'</button></nav>'+
      '<canvas width="256" height="160" tabindex="0"></canvas>'+
      '<div class="geo-line" role="status"></div>'+
      '<div class="geo-picker"><button type="button" data-geo="prev" aria-label="Previous city">‹</button>'+
      '<select aria-label="Choose a city"></select><button type="button" data-geo="next" aria-label="Next city">›</button></div></div>',
      [['Walk with directions',navigate,'guide'],['Cars',cars,'cars'],['Flights',()=>FarmFlights.open(),'flights']],'globe');
    const canvas=root.querySelector('canvas'),d=canvas.getContext('2d'),chooser=root.querySelector('select');
    const button=(id,action)=>root.querySelector('[data-geo="'+id+'"]').onclick=action;
    for(const town of FarmTowns.all)chooser.add(new Option(town.place||town.name,town.id));
    function draw(){
      const leg=FarmTowns.route(city.id,s.target.id)[0];
      const drag=globe?' · Pinch to zoom':'';
      const here=city.id===s.target.id;
      root.querySelector('.geo-line').textContent=selected()?selected().title+' · '+s.target.name:
        here?'You’re in '+city.name+drag:'From '+city.name+' to '+s.target.name;
      canvas.setAttribute('aria-label',(globe?gestures:'United States and southern Canada')+' · '+s.target.name);
      const guide=root.querySelector('[data-choice=guide]');
      const cancel=here&&!selected()&&!!FarmTowns.guiding;
      guide.disabled=here&&!selected()&&!cancel;
      guide.textContent=guide.disabled?'Already here':cancel?'Stop directions':leg?'Walk '+leg.abbr+(leg.to===s.target?' to ':' via ')+leg.to.name:'Walk with directions';
      guide.onclick=cancel?()=>FarmTowns.guide(''):navigate;
      paint(d,s);
    }
    function choose(town){
      if(!s.globe&&town.lon>-63)return openMap(true,town.id,selected());
      s.target=town;chooser.value=town.id;
      s.lon=town.lon;s.lat=town.lat;draw();
    }
    choose(target);
    chooser.onchange=()=>choose(pick(chooser.value));
    function step(n){const rows=FarmTowns.all;choose(rows[(chooser.selectedIndex+n+rows.length)%rows.length]);}
    button('prev',()=>step(-1));button('next',()=>step(1));
    button('local',()=>FarmOverworld.open());
    button('switch',()=>globe&&s.target.lon>-63?openMap(false,'austin'):openMap(!globe,s.target.id,selected()));
    controls(canvas,s,draw,choose,step);
  }

  const gestures='Earth · Drag or use arrows to spin. Pinch or use + and − to zoom. Tap a pin to choose a city.';
  // Space Time shares the atlas projection, pin hit boxes and gesture rules.
  // Selection is local until the traveller explicitly confirms a jump.
  function picker(canvas,id,onChoose){
    const target=pick(id),s={globe:true,target,lat:target.lat,lon:target.lon,radius};
    const draw=()=>{
      paint(canvas.getContext('2d'),s);
      canvas.setAttribute('aria-label',gestures+' Selected · '+s.target.name);
    };
    function choose(town){
      Object.assign(s,{target:town,lat:town.lat,lon:town.lon});
      draw();onChoose(town);
    }
    // The orbit pane can be tall, square or wide. Fit its pixel grid to the
    // available space so that the planet and compass always stay circular.
    function fit(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const scale=H/Math.min(w,h);
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
      draw();
    }
    const observer=new ResizeObserver(()=>{if(canvas.isConnected)fit();else observer.disconnect();});
    observer.observe(canvas);
    fit();controls(canvas,s,draw,choose);
    return id=>choose(pick(id));
  }

  function controls(canvas,s,draw,choose,step){
    const globe=s.globe,touches=new Map();
    let press,frame;
    function coords(e){
      const rect=canvas.getBoundingClientRect();
      return [(e.clientX-rect.left-canvas.clientLeft)*canvas.width/canvas.clientWidth,
        (e.clientY-rect.top-canvas.clientTop)*canvas.height/canvas.clientHeight];
    }
    function fingers(){
      const [[x,y],[u,v]]=touches.values();
      return {x:(x+u)/2,y:(y+v)/2,span:Math.max(3,Math.hypot(x-u,y-v))};
    }
    function begin(drag){
      if(touches.size===1){
        const [[x,y]]=touches.values();
        press={x,y,lon:s.lon,lat:s.lat,drag};
      }else if(touches.size===2){
        const {x,y,span}=fingers();
        press={span,radius:s.radius,anchor:inverse(s,x,y),lon:s.lon,lat:s.lat,drag:true};
      }else press=null;
    }
    function zoom(value){
      s.radius=Math.round(clamp(value,radius,12*radius));
    }
    canvas.onpointerdown=e=>{
      if(e.button!==0)return;
      canvas.setPointerCapture(e.pointerId);
      touches.set(e.pointerId,coords(e));begin(false);
    };
    canvas.onpointermove=e=>{
      if(!globe||!touches.has(e.pointerId))return;
      touches.set(e.pointerId,coords(e));
      if(touches.size===2){
        const {x,y,span}=fingers();
        zoom(press.radius*span/press.span);
        // Keep the land under the midpoint of the two fingers in view.
        s.lon=press.lon;s.lat=press.lat;
        const point=inverse(s,x,y);
        if(press.anchor&&point){
          s.lat=clamp(s.lat+press.anchor[1]-point[1],-90,90);
          s.lon=wrap(s.lon+press.anchor[0]-inverse(s,x,y)[0]);
        }
      }else if(touches.size===1){
        const [x,y]=touches.get(e.pointerId),dx=x-press.x,dy=y-press.y;
        if(!press.drag&&Math.hypot(dx,dy)<3)return;
        const speed=.85*radius/s.radius;
        press.drag=true;s.lon=wrap(press.lon-dx*speed);s.lat=clamp(press.lat+dy*speed,-90,90);
      }else return;
      if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(canvas.isConnected)draw();});
    };
    // Lifting either finger can resume a drag, but cannot select a city.
    canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=e=>{
      if(!touches.delete(e.pointerId))return;
      const tap=e.type==='pointerup'&&!touches.size&&!press.drag;
      begin(true);
      if(!tap)return;
      const [x,y]=coords(e);
      const tag=s.labels.find(q=>Math.abs(q.x-x)<=q.half+1&&Math.abs(q.y-y)<=7);
      if(tag)return choose(tag.town);
      const hits=[];
      for(const town of FarmTowns.all){
        const p=project(s,town);if(!p||p[0]<0||p[0]>=canvas.width||p[1]<0||p[1]>=canvas.height)continue;
        const dist=Math.hypot(x-p[0],y-p[1]);if(dist<=15)hits.push({town,dist});
      }
      hits.sort((a,b)=>a.dist-b.dist);
      if(hits.length)choose(hits[0].town);
    };
    canvas.onkeydown=e=>{
      if(globe&&['+','=','-','0'].includes(e.key)&&!e.ctrlKey&&!e.metaKey){
        e.preventDefault();e.stopPropagation();
        zoom(e.key==='0'?radius:s.radius*(e.key==='-'?.75:4/3));draw();return;
      }
      if(!e.key.startsWith('Arrow'))return;
      e.preventDefault();e.stopPropagation();
      if(!globe)return step(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1);
      if(e.key==='ArrowRight'||e.key==='ArrowLeft')s.lon=wrap(s.lon+(e.key==='ArrowLeft'?-20:20));
      else s.lat=clamp(s.lat+(e.key==='ArrowUp'?15:-15),-90,90);
      draw();
    };
  }

  const rides=['Car','Horse','Sled dogs','Helicopter'];
  function cars(index=0,toGate=false){
    const town=FarmTowns.here(),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const {name,stops}=FarmOverworld.localRides();
    const airportIndex=stops.findIndex(s=>s.id==='airport');
    if(toGate&&airportIndex<0)return toast('Return to town for an airport ride.');
    const root=show('Cars','<div class="geo">'+FarmPage.canvas(192,88,'Local ride')+
      '<div class="geo-line" role="status">'+esc(name)+' · Free local rides</div>'+
      '<label class="geo-stop">To<select aria-label="Destination"></select></label>'+
      '<div class="geo-picker"><button type="button" aria-label="Previous ride" data-geo="prev">‹</button>'+
      '<select aria-label="Choose a ride">'+rides.map(name=>'<option>'+name+'</option>').join('')+'</select>'+
      '<button type="button" aria-label="Next ride" data-geo="next">›</button></div></div>',
      [['Take me there',depart,'ride'],['Other cities · Flights',()=>FarmFlights.open(),'flights']],'globe');
    const chooser=root.querySelector('.geo-picker select'),go=root.querySelector('[data-choice=ride]');
    const places=root.querySelector('.geo-stop select'),canvas=root.querySelector('canvas');
    for(const stop of stops)places.add(new Option(stop.name,stop.id));
    if(toGate)places.selectedIndex=airportIndex;
    const stop=()=>stops[places.selectedIndex];
    function choose(i){
      index=chooser.selectedIndex=(i+rides.length)%rides.length;
      const dest=stop();
      canvas.setAttribute('aria-label',rides[index]+' to '+dest.name);
      if(still)FarmPage.animate(root,drawRide,0);
      go.textContent=dest.id==='airport'?'Take me to '+town.code:'Take me to '+dest.name;
    }
    chooser.onchange=()=>choose(chooser.selectedIndex);
    places.onchange=()=>choose(index);
    root.querySelector('[data-geo=prev]').onclick=()=>choose(index-1);
    root.querySelector('[data-geo=next]').onclick=()=>choose(index+1);
    let moving=false,tick=0,arrived=false;
    function arrive(){
      if(!root.isConnected||!modal.open||arrived)return;
      arrived=true;
      const dest=FarmTowns.key===town.id&&FarmOverworld.localRides().stops.find(s=>s.id===stop().id);
      closeModal();
      if(!dest)return toast('This stop is no longer available.');
      dest.go();
      // A ticket can get you to the gate. Boarding still needs your tap there.
      const next=()=>{if(toGate&&FarmGame.inspect().area==='airport')FarmGame.walkTo({kind:'look',id:'board'});};
      if(!FarmTowns.guiding||modal.open)return next();
      FarmPage.show('Keep walking directions?',FarmPage.fine('From '+dest.name+' to '+FarmTowns.routeName()),[
        ['Keep the route',()=>{closeModal();next();},'keep-route'],
        ['Stop directions',()=>{FarmTowns.guide('');next();},'stop-route']
      ],'directions');
    }
    function depart(){
      if(moving||still)return arrive();
      moving=true;
      root.querySelectorAll('button,select').forEach(b=>b.disabled=b!==go);
      go.textContent='Skip ride';
      root.querySelector('[role=status]').textContent='Next stop · '+stop().name;
    }
    const person=FarmYears.player(FarmLife.profile,FarmGame.inspect().area);
    const sprite=FarmSprites.create(person.appearance,Number(person.avatar)||0,person.age,false,person.whorl);
    choose(index);
    if(!still)FarmPage.animate(root,drawRide,56);
    if(toGate)depart();
    function drawRide({rect:r,ellipse:e,poly:f},frame,d){
      if(moving&&++tick>26)return arrive();
      const snow=index===2,chopper=index===3,going=tick>8,travel=Math.max(0,tick-8);
      const drift=travel*7,bob=going&&frame%4<2?1:0;
      d.imageSmoothingEnabled=false;
      r(0,0,192,88,snow?'#819bc1':'#72c4d9');r(0,29,192,38,snow?'#efdae1':'#b2dedb');
      e(157,19,10,10,'#ffed9e');
      for(let k=0;k<6;k++){
        const x=(k*43+212-Math.floor(frame/4)-drift/5)%240-20,y=7+(k*11)%27;
        r(x,y+2,23,3,'#fbeddf');r(x+6,y-1,10,4,'#fbeddf');
      }
      for(let k=0;k<8;k++){
        const x=k*41-40-Math.floor(drift/4),y=31+k%3*6;
        f([[x-37,63],[x,y],[x+37,63]],snow?'#667999':'#519597');
        f([[x-8,y+7],[x,y],[x+8,y+7],[x+3,y+6],[x+1,y+9]],'#f2f5df');
      }
      r(0,56,192,32,snow?'#bbe2e9':'#9ab954');
      for(let k=0;k<15;k++){
        const x=23*k-12-drift,y=60-(k*17)%7;
        r(x-1,y-6,3,10,'#694338');
        for(let j=0;j<3;j++)f([[x-7+j,y-j*5],[x,y-j*5-10],[x+7-j,y-j*5]],snow?'#396371':'#346654');
      }
      r(0,66,192,17,snow?'#e9f9f7':index===1?'#d4a06a':'#635871');
      for(let i=0;i<12;i++)r(i*28-drift,77,14,2,snow?'#b9dbe8':'#fff0af');
      const x=96+Math.round(Math.max(0,travel-7)**2*.95),y=73-bob-(chopper?Math.round(20*Math.min(1,travel/8)):0);
      e(x,73,34,3,snow?'#82a0b5':'#46425a');
      const rider=(xx,yy,h=32)=>d.drawImage(sprite.frame('right',moving&&!going?1+frame%4:0),0,0,24,h,xx-12,yy-h,24,h);
      if(!going)rider(x-56+tick*6,73-Math.round(12*Math.sin(tick/8*Math.PI)));
      if(index===0){
        r(x-26,y-16,55,13,ink);r(x-15,y-27,30,14,ink);
        r(x-13,y-25,26,10,'#b1e2de');r(x-3,y-25,2,10,ink);
        if(going)rider(x+5,y-14,14);
        r(x-24,y-15,51,10,'#cf4946');r(x-23,y-14,49,3,'#fa8767');r(x+23,y-13,5,5,white);
        r(x-12,y-26,26,2,'#f66853');r(x+1,y-10,4,1,ink);
        for(const a of [-15,16]){e(x+a,y-4,6,6,ink);e(x+a,y-4,3,3,'#b7bfbd');r(x+a-1,y-5,2,2,ink);}
      }else if(chopper){
        r(x-21,y-2,43,2,ink);r(x-13,y-9,3,9,ink);r(x+10,y-9,3,9,ink);
        r(x-40,y-22,25,5,'#c54d39');r(x-41,y-30,5,12,'#f3a538');
        e(x-39,y-22,2,2,ink);r(x-39,y-29,1,15,white);r(x-46,y-22,15,1,white);
        r(x-2,y-37,5,10,ink);const len=frame%3?36:11;r(x-len,y-37,len*2,2,ink);
        e(x+1,y-18,23,14,ink);e(x+1,y-18,21,12,'#ea9b2d');e(x+9,y-20,12,9,'#70b8cb');
        if(going)rider(x+9,y-11,19);
        r(x-17,y-14,35,5,'#c24d33');r(x-12,y-24,7,7,'#6b89a4');
      }else{
        function feet(a,b,span,len){
          for(let i=0;i<4;i++){
            const top=a+(i<2?-span:span),phase=frame*1.15+Math.PI*(i%2)+Math.floor(i/2);
            const reach=going?Math.round(Math.sin(phase)*len*.55):i%2*3-2;
            const base=b+len-(going?Math.max(0,Math.round(3*Math.cos(phase))):0);
            f([[top-2,b],[top+2,b],[top+reach+2,base],[top+reach-1,base]],i%2?'#8c5032':'#583637');
            r(top+reach-1,base,4,2,ink);
          }
        }
        if(!snow){
          feet(x,y-16,11,14);
          for(let j=0;j<9;j++)r(x-17-j,y-23+j+Math.round(Math.sin(frame+j/4)*2),6,6,'#543032');
          e(x,y-19,19,9,'#9d5131');e(x,y-22,17,6,'#c57843');r(x-8,y-28,15,7,'#a12e3d');
          f([[x+8,y-17],[x+12,y-37],[x+23,y-34],[x+17,y-14]],'#ad6039');
          r(x+12,y-40,4,16,'#4a2930');r(x+17,y-41,3,7,'#a25a37');
          e(x+22,y-32,8,6,'#c57843');r(x+25,y-32,7,6,'#f1b777');
          r(x+22,y-35,2,2,ink);r(x+30,y-31,2,2,ink);
          if(going)rider(x,y-20,26);
        }else{
          r(x-37,y-2,26,2,ink);r(x-13,y-4,5,2,ink);r(x-36,y-15,3,13,'#7b3f2d');
          r(x-34,y-7,21,5,'#ca5538');r(x-17,y-10,52,1,'#574339');
          if(going)rider(x-24,y-5,26);
          for(const a of [x+2,x+25]){
            feet(a,y-8,5,6);e(a,y-10,9,5,'#3e475b');r(a-7,y-9,14,4,'#f9eedb');
            r(a-12,y-14,6,4,'#474155');r(a-13,y-17+bob,3,5,'#eee4d8');
            r(a+4,y-19,4,7,ink);e(a+8,y-14,5,5,'#4d5468');r(a+7,y-14,8,4,'#ffeedd');
            r(a+10,y-16,2,2,ink);r(a+13,y-14,3,2,ink);r(a+5,y-12,2,7,'#cd3e42');
          }
        }
      }
    }
  }
  return {picker,toGate:()=>cars(0,true),open:id=>openMap(true,id),usa:(id,place)=>openMap(pick(id).lon>-63,id,place),cars};
})();
