/* Turn at eye level. Each wall has its own elevation and objects. Cast one ray
   per column, including around the corners, so touch and rendering agree. */
'use strict';
window.FarmWalls=(()=>{
  const names=['Back wall','Right wall','Front wall','Left wall'];
  const bearing=['up','right','down','left'];
  const clamp=(x,l,r)=>Math.max(l,Math.min(x,r));
  const wrap=i=>((i%4)+4)%4;
  const tau=Math.PI/2;
  function resolve(area,name){
    if(area==='parents-loft')return 'loft';
    if(name.includes('bath'))return 'bathroom';
    if(area==='parents-up')return name.includes('room')?'bedroom':'landing';
    return ({'Living room':'living',Sunroom:'sunroom',Garage:'garage',Kitchen:'kitchen',
      'Dining & music room':'music'})[name]||'foyer';
  }
  function surface(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d');g.imageSmoothingEnabled=false;return c;
  }
  function makeWall(room,side,roomName,time,invalidate,density){
    const panel=surface(320*density,144*density),d=panel.getContext('2d'),hits=[],screens=[];
    d.scale(density,density);
    const ink='#362634',white='#fff1cc',ivory='#efd8b2',wood='#89503b';
    const r=(x,y,w,h,c)=>{d.fillStyle=c;d.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
    const e=(x,y,a,b,c)=>{
      for(let i=-Math.floor(b);i<=b;i++){
        const u=Math.round(a*Math.sqrt(1-(i/(b+.3))**2));r(x-u,y+i,u*2+1,1,c);
      }
    };
    const line=(x,y,X,Y,c)=>{
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
      for(let i=0;i<=n;i++)r(x+(X-x)*i/n,y+(Y-y)*i/n,1,1,c);
    };
    const frame=(x,y,w,h,c,b=ink)=>{r(x,y,w,h,b);r(x+1,y+1,w-2,h-2,c);};
    const text=(msg,x,y,c=ink)=>{
      d.font='bold 8px monospace';d.fillStyle=c;d.textBaseline='top';d.fillText(msg,x,y);
    };
    const hit=(id,x,y,w,h)=>{if(id)hits.push({id,x,y,w,h});};
    function pic(id,x,y,w,h){
      const spot=FarmScarborough.spot(id);
      if(!spot)return;
      r(x+2,y+2,w,h,'#4321303d');frame(x,y,w,h,ivory,wood);
      const illustrated=FarmLoftArt.has(id);
      const [u,v,a,b]=(!illustrated&&spot.crop)||[0,0,1,1];
      const draw=img=>{
        const sw=a*img.width,sh=b*img.height;
        d.save();d.imageSmoothingEnabled=!illustrated;
        d.drawImage(img,u*img.width,v*img.height,sw,sh,x+2,y+2,w-4,h-4);
        d.restore();invalidate();
      };
      if(illustrated)draw(FarmLoftArt.get(id,density));
      else if(spot.art.startsWith('portrait-'))draw(FarmMantel.picture(+spot.art.slice(9)));
      else if(spot.art==='fridge')FarmCloseLook.fridge().then(draw);
      else {const img=new Image();img.onload=()=>draw(img);img.src='art/scarborough/'+spot.art+'.webp';}
      hit(id,x,y,w,h);
    }
    function screen(kind,x,y,w,h){
      screens.push({kind,x,y,w,h});hit(kind==='tv'?'broadcast':'peppa',x,y,w,h);
    }
    function door(x,w,id){
      r(x-3,24,w+7,120,'#64394354');frame(x-2,22,w+4,123,ivory,'#976653');
      frame(x,24,w,121,white,'#caa081');frame(x+3,27,w-6,117,'#745150',wood);
      r(x+8,28,w-16,84,'#b59170');r(x+8,81,w-16,2,ivory);r(x+8,109,w-16,3,ivory);
      for(let i=0;i<32;i++)r(x+8-Math.floor(i/7),112+i,w-16+2*Math.floor(i/7),1,i%6?'#ac5e36':wood);
      r(x+4,141,w-8,3,'#d48d48');hit(id,x,23,w,121);
    }
    function win(x,y,w,h){
      frame(x-3,y-3,w+6,h+7,ivory,'#a87a62');frame(x-1,y-1,w+2,h+2,white);
      frame(x+2,y+2,w-4,h-4,time.night?'#1b223a':'#75bbd1','#a07d6c');
      for(let j=0;j<w-6;j+=3){
        const t=Math.floor((.12+Math.abs(Math.sin(j*21+x))*.25)*h);
        r(x+3+j,y+h-3-t,Math.min(w-6-j,3),t,time.night?'#132035':'#426e52');
      }
      for(let j=0;j<4;j++)line(x+5+j,y+h*.58,x+w*.32+j,y+6,'#fff4e327');
      r(x+w/2-1,y+1,3,h-1,ivory);r(x+1,y+h/2-1,w-2,3,white);r(x-5,y+h,w+10,3,white);
    }
    r(0,0,320,144,['#dabe8c','#e6c792','#f3d699','#e3c498'][side]);
    r(0,83,320,58,'#734f4121');
    for(const y of [0,80,136]){
      r(0,y,320,6,'#935948');r(0,y,320,5,ivory);r(0,y,320,2,white);r(0,y+3,320,1,'#bf946b');
    }
    for(let i=0;i<9;i++){
      r(i,0,1,144,'#532834'+(32-i*3).toString(16).padStart(2,'0'));
      r(319-i,0,1,144,'#532834'+(32-i*3).toString(16).padStart(2,'0'));
    }
    const k={r,e,line,frame,pic,door,win,hit,text,screen,sprite:(image,x,y,w,h)=>d.drawImage(image,x,y,w,h),roomName,night:time.night,christmas:time.christmas};
    if(['living','sunroom'].includes(room))FarmWallsLiving(room,side,k);
    else if(['loft','landing','bedroom','bathroom'].includes(room))FarmWallsUpstairs(room,side,k);
    else FarmWallsFoyer(room,side,k);
    return {panel,hits,screens,update(){
      for(const s of screens)FarmHouseScreens.paint(d,s.kind,s.x,s.y,s.w,s.h);
    }};
  }

  function open({area,roomName,face,time},state={}){
    const room=resolve(area,roomName),origin={area,roomName,face,time};
    const root=FarmPage.show(room==='foyer'?'Front hall':room==='landing'?'Upstairs landing':roomName,
      '<canvas class="wall-scene" width="448" height="260" aria-label="Look around the room" tabindex="0"></canvas>'+
      '<div class="wall-pad"><button aria-label="Turn left">‹</button><span aria-live="polite"></span>'+
      '<button aria-label="Turn right">›</button><button aria-label="Zoom in">+</button>'+
      '<button aria-label="Zoom out">−</button></div>',[],'wall');
    const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
    ctx.imageSmoothingEnabled=false;
    const [left,right,plus,minus]=root.querySelectorAll('.wall-pad button');
    const label=root.querySelector('.wall-pad span');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let angle=state.angle??Math.max(0,bearing.indexOf(face)),zoom=state.zoom??1,lift=state.lift??0;
    let dirty=true,last=-1,rotation,frame,auto=0,dead=false;
    // Repaint the source wall at each new density so a screen or picture
    // gains real detail while the projection and touch targets stay aligned.
    const layers=new Map();
    let density,walls;
    function resolveWalls(){
      density=zoom>=2.2?3:zoom>=1.35?2:1;
      if(!layers.has(density))layers.set(density,names.map((_,i)=>
        makeWall(room,i,roomName,time,()=>{dirty=true;},density)));
      walls=layers.get(density);
    }
    const W=canvas.width,H=canvas.height,projection=new Array(W);
    const empty=surface(W,H),floor=empty.getContext('2d'),under=floor.createImageData(W,H);
    const pattern=new Uint32Array(under.data.buffer);
    const fabric=['loft','bedroom','landing'].includes(room);
    const tiled=['kitchen','bathroom','sunroom','garage','foyer'].includes(room);
    // A continuous wooden floor, ceiling and carpet in room coordinates.
    const samples=surface(320,320),pen=samples.getContext('2d');
    for(let y=0;y<320;y+=tiled?36:12){
      for(let x=tiled?0:-((y*5)%107);x<320;x+=tiled?36:107){
        const i=Math.abs((y*379+x*37)%11);
        pen.fillStyle=tiled?'#a78775':fabric?'#9f745e':'#65383a';pen.fillRect(x,y,108,36);
        pen.fillStyle=tiled?['#ddb98c','#e5c296','#d6b78e'][i%3]:fabric?'#d8b88c':['#a85939','#ab5e39','#9d5135','#b16742'][i%4];
        pen.fillRect(x,y,tiled?35:106,tiled?35:fabric?12:11);
        pen.fillStyle='#ffc57533';pen.fillRect(x,y+1,tiled?35:106,1);
        if(!tiled)for(let j=0;j<4;j++)pen.fillRect(x+((i+j*23)%73),y+3+2*j,27,1);
      }
    }
    if(!tiled||room==='sunroom'){
      const c=room==='living'?'#28505c':room==='sunroom'?'#738794':'#963e42';
      for(const [v,col] of [[0,'#502b37'],[2,'#cb8059'],[5,c],[10,'#e9b77e'],[12,c]]){
        pen.fillStyle=col;pen.fillRect(59+v,61+v,202-v*2,198-v*2);
      }
      for(let j=0;j<5;j++)for(let i=0;i<5;i++){
        const x=87+i*36,y=88+j*36;
        pen.fillStyle=(i+j)%2?'#8c8b70':'#b87e60';
        for(let k=-7;k<=7;k++)pen.fillRect(x-7+Math.abs(k),y+k,15-2*Math.abs(k),1);
        pen.fillStyle='#f0bf7c';pen.fillRect(x-2,y-2,5,5);
      }
    }
    const tile=new Uint32Array(pen.getImageData(0,0,320,320).data.buffer);
    function layout(){
      const a=angle*tau,s=Math.sin(a),c=Math.cos(a),f=W*.427*zoom,h=H*.50+lift;
      pattern.fill(0xff9885ad);
      for(let i=0;i<W;i++){
        const b=(i+.5-W/2)/f,dx=s+b*c,dy=-c+b*s;
        const z=160/Math.max(Math.abs(dx),Math.abs(dy));
        const side=Math.abs(dy)>=Math.abs(dx)?dy<0?0:2:dx>0?1:3;
        const x=clamp(160+[dx,dy,-dx,-dy][side]*z,0,319.99);
        const top=Math.round(h-72*f/z),height=Math.round(144*f/z);
        projection[i]={x,side,top,height};
        for(let j=0;j<top&&j<H;j++){
          const k=72*f/(h-j),u=160+dx*k,v=160+dy*k;
          const band=(Math.abs(u-160)+Math.abs(v-160))|0;
          pattern[j*W+i]=band>210?0xff836ca2:band>140?0xff8b76af:0xff9581bb;
        }
        for(let j=Math.max(0,top+height);j<H;j++){
          const k=72*f/(j-h);
          pattern[j*W+i]=tile[clamp(Math.floor(160+dy*k),0,319)*320+clamp(Math.floor(160+dx*k),0,319)];
        }
      }
      floor.putImageData(under,0,0);
    }
    function details(id){
      if(id==='bookcase')return FarmUpstairsBookcase.open();
      FarmScarborough.open(id,()=>open(origin,{angle,zoom,lift}));
    }
    function showDirection(side){
      last=side;root.dataset.side=side;
      label.textContent=names[side];
    }
    function draw(){
      const side=wrap(Math.round(angle));
      if(side!==last)showDirection(side);
      if(dirty){resolveWalls();layout();dirty=false;}
      ctx.drawImage(empty,0,0);
      walls.forEach(w=>w.update());
      for(let i=0;i<W;i++){
        const ray=projection[i];
        ctx.drawImage(walls[ray.side].panel,Math.floor(ray.x*density),0,1,144*density,i,ray.top,1,ray.height);
      }
      plus.disabled=zoom>=3;minus.disabled=zoom<=1;
    }
    const points=new Map();
    function animate(now){
      if(dead||!root.isConnected||!modal.open)return dispose();
      if(rotation){
        const p=clamp((now-rotation.t)/335,0,1);
        angle=rotation.from+(rotation.to-rotation.from)*p*p*(3-2*p);
        if(p===1)rotation=null;
        dirty=true;
      }
      if(dirty||now>=auto&&walls.some(w=>w.screens.length)){draw();auto=now+100;}
      frame=requestAnimationFrame(animate);
    }
    function turn(dir){
      const to=(rotation?.to??Math.round(angle))+dir;
      if(reduced){angle=to;dirty=true;}
      else rotation={t:performance.now(),from:angle,to};
    }
    function magnify(n){
      zoom=clamp(n,1,3);lift=clamp(lift,-97*(zoom-1),97*(zoom-1));dirty=true;
    }
    function key(ev){
      if(ev.altKey||ev.ctrlKey||ev.metaKey||!root.isConnected)return;
      const act={ArrowRight:()=>turn(1),ArrowLeft:()=>turn(-1),'+':()=>magnify(zoom*1.5),
        '-':()=>magnify(zoom/1.5),'0':()=>magnify(1)}[ev.key];
      if(act){ev.preventDefault();ev.stopImmediatePropagation();act();}
    }
    function dispose(){
      dead=true;cancelAnimationFrame(frame);window.removeEventListener('keydown',key,true);
    }
    left.onclick=()=>turn(-1);right.onclick=()=>turn(1);
    plus.onclick=()=>magnify(zoom*1.5);minus.onclick=()=>magnify(zoom/1.5);
    window.addEventListener('keydown',key,true);
    canvas.onwheel=ev=>{ev.preventDefault();magnify(zoom*Math.exp(-ev.deltaY*.0025));};
    const point=ev=>{
      const b=canvas.getBoundingClientRect();
      return [(ev.clientX-b.left)*W/b.width,(ev.clientY-b.top)*H/b.height];
    };
    function fingers(){
      const [[u,v],[x,y]=[u,v]]=[...points.values()];
      return [(x+u)/2,(y+v)/2,Math.hypot(u-x,v-y)];
    }
    let drag;
    canvas.onpointerdown=ev=>{
      if(points.size===2)return;
      rotation=null;canvas.setPointerCapture(ev.pointerId);points.set(ev.pointerId,point(ev));
      drag={last:fingers(),moved:points.size>1};
    };
    canvas.onpointermove=ev=>{
      if(!points.has(ev.pointerId))return;
      points.set(ev.pointerId,point(ev));
      const [x,y,d]=fingers(),[u,v,l]=drag.last;
      if(!drag.moved&&Math.hypot(x-u,y-v)<6)return;
      if(d&&l)magnify(zoom*d/l);
      angle-=(x-u)/(W*.75*zoom);
      lift=clamp(lift+y-v,-97*(zoom-1),97*(zoom-1));
      drag={last:[x,y,d],moved:true};dirty=true;
    };
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=ev=>{
      if(!points.delete(ev.pointerId))return;
      if(points.size){drag.last=fingers();return;}
      if(ev.type!=='pointerup'||drag.moved)return;
      const [x,y]=point(ev),ray=projection[clamp(Math.floor(x),0,W-1)],v=(y-ray.top)*144/ray.height;
      const found=walls[ray.side].hits.filter(t=>ray.x>=t.x&&ray.x<t.x+t.w&&v>=t.y&&v<t.y+t.h)
        .sort((a,b)=>a.w*a.h-b.w*b.h)[0];
      if(found)details(found.id);
      else if(zoom>1)magnify(1);
      else {angle+=Math.atan((x-W/2)/(W*.427))/tau;magnify(2);lift=clamp(H-2*y,-97,97);}
    };
    draw();frame=requestAnimationFrame(animate);
  }
  return {open};
})();
