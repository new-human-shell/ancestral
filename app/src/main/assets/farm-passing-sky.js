/* Enough weather to see it under your feet. Most of the sky is off
   camera. Reflections stay on one paving stone as the camera follows
   the player. Keep all motion on the game's own paint clock. */
'use strict';
window.FarmPassingSky=(()=>{
  const {mod}=FarmPassingData;
  const {C,wave,hash,ring,glint}=FarmPassingArt;
  const indoors={
    rabbit:[[67,60,18],[241,80,11],[341,69,12],[558,71,14]],
    upstairs:[[116,75,16],[286,92,16],[448,92,16],[575,71,18],[670,71,18]],
    parents:[[302,70,15],[531,66,14]],'parents-up':[[35,64,12],[643,62,15]],'parents-loft':[[270,65,13]],
    school:[[34,72,15],[184,88,15]],panera:[[170,76,17]],
    'jing-flat':[[55,121,18]],'jing-club':[[65,117,17],[270,117,17]],
    'call-hall':[[41,128,9],[271,128,11]],
    'loop-counter':[[124,139,12],[265,139,12]],'loop-garden':[[115,137,17],[263,136,20]]
  };
  const row=[[94,109,19],[248,108,14]],noon=[[131,117,14],[280,120,12]],dock=[[117,121,11],[287,118,14]];
  function pane(q){
    if(q.outside)return null;
    if(indoors[q.area])return indoors[q.area];
    if(q.kind==='row')return row;
    if(q.kind==='noon')return noon;
    if(q.kind==='bindery'&&!['bindery-wire','bindery-dinner'].includes(q.area))return dock;
    return null;
  }
  function place(map,x,y,pad){
    const b=map.bounds;
    if(x<b.x+pad||x>b.x+b.w-pad||y<b.y+4||y>b.y+b.h-4)return false;
    for(const o of map.blocks){
      if(x>=o.x-pad&&x<=o.x+o.w+pad&&y>=o.y-3&&y<=o.y+o.h+3)return false;
    }
    return true;
  }
  function start(q,map){
    const {outside,climate:w,seed}=q;
    const ground=[],sky=[],windows=pane(q);
    if(outside){
      const b=map.bounds;
      // Stable from one end of the road to the other, without a canvas
      // the size of the whole map or pixels stored in the save file.
      const lim=Math.max(4,Math.ceil(map.w/65));
      for(let i=0;i<lim;i++){
        const f=hash(i,w.day,seed),x=b.x+14+Math.floor((i+.24+(f%37)/100)*(b.w-25)/lim);
        for(let j=0;j<4;j++){
          const y=b.y+6+(hash(f,j,seed)%Math.max(1,b.h-14));
          if(place(map,x,y,10)){ground.push({x,y,f:f%499,z:6+f%6});break;}
        }
      }
      if(w.wet||w.fog||w.snow||w.sky==='wind'){
        const n=Math.ceil(map.w/11);
        for(let i=0;i<n;i++){
          const f=hash(i,seed,w.day);
          sky.push({x:Math.floor(map.w*i/n),y:f%map.h,z:3+f%3,offset:f%157});
        }
      }
    }
    return {ground,sky,windows,steps:[],lastX:null,lastY:null,stride:0};
  }
  function onCamera(x,y,frame,pad=14){
    const {camera:v,width,height}=frame;
    return x>=v.x-pad&&x<=v.x+width+pad&&y>=v.y-pad&&y<=v.y+height+pad;
  }
  function dust(p,x,y,n,seed,k){
    const lift=mod(n+seed,32);
    if(lift<21)p.rect(x+wave((lift+seed)*.15,3),y-lift,1,1,k);
    if(lift>12)p.rect(x-5+wave(lift*.27,2),y+9-lift,1,1,k);
  }
  function ray(p,x,y,u,n,w,i){
    const {rect:r}=p;
    const dir=w.angle,indoor=w.night||w.wet||w.fog||w.snow;
    const fill=w.wet||w.snow?'#c5f7ff25':w.fog?'#d7f3ff38':w.night?'#8594ed16':
      w.nightfall?'#ffa46236':w.morning?'#fff0a341':'#fffdd827';
    const offset=Math.round(dir*9);
    for(let j=0;j<5;j++){
      const v=x-offset-Math.floor(dir*j*1.5),Y=y-7+j*3;
      r(v,Y,u-2,2,fill);r(v+u+2,Y,Math.floor(u*.48),2,fill);
    }
    if(!indoor)dust(p,x-offset+4,y,n>>1,i*7,'#fff9c6c0');
    else if(w.wet&&n%41<14)r(x+u-offset,y+n%41-8,1,2,C.mist);
  }
  function footprints(frame,q,s,n){
    const {player:a,p,moving}=frame,w=q.climate;
    if(s.lastX===null||Math.abs(a.x-s.lastX)+Math.abs(a.y-s.lastY)>30){
      s.lastX=a.x;s.lastY=a.y;s.steps.length=0;return;
    }
    if(moving&&(a.x-s.lastX)**2+(a.y-s.lastY)**2>45){
      const side=++s.stride%2===0?1:-1;
      const horizontal=Math.abs(a.x-s.lastX)>Math.abs(a.y-s.lastY);
      s.steps.push({x:s.lastX+(horizontal?0:2*side),y:s.lastY+(horizontal?side:0),born:n,horizontal});
      if(s.steps.length>7)s.steps.shift();
      s.lastX=a.x;s.lastY=a.y;
    }
    while(s.steps.length&&s.steps[0].born<n-21)s.steps.shift();
    for(const foot of s.steps){
      const {x,y,born,horizontal}=foot,age=n-born;
      const tint=w.snow?age<8?'#668aa391':'#6383a453':age<6?'#2e5c846e':age<13?'#41517b4a':'#42406b22';
      p.rect(x-1,y,horizontal?4:2,horizontal?1:2,tint);
      if(age<5&&w.wet)ring(p,x,y,age+1,age<3?'#fff9e48c':'#cce8f561');
    }
  }
  function paving(frame,q,v,n,still){
    const {p,player}=frame,{x,y,f,z}=v,w=q.climate;
    const {rect:r}=p;
    if(w.wet){
      r(x-z,y-1,z*2,2,'#2f668d55');r(x-z+4,y-2,z,1,'#37528256');r(x-z+3,y+1,z+3,1,'#cde8e586');
      r(x-3,y-1,4,1,w.night?'#ffd27d88':'#c8f8ff89');
      const t=mod(n+f,43);
      if(t<7)ring(p,x+3,y-1,2+(t>>1),'#cee9fa8a');
      if(!still&&(player.x-x)**2+(player.y-y)**2<16*16&&frame.moving){
        ring(p,x-1,y,2+n%6,C.cloud);
        r(x+3,y-3-n%3,1,2,C.cyan);
      }
      return;
    }
    if(w.snow){
      r(x-z,y,z*2,1,'#c3e0f9b4');r(x-2,y-1,z,1,C.cloud);r(x+3,y+2,3,1,C.paper);
      if(w.sunny||w.morning)glint(p,x,y-2,n,f,C.paper);
      return;
    }
    if(w.fog){r(x-z,y,z*2,1,'#ecffff55');return;}
    const spring=w.season==='spring',fall=w.season==='fall';
    if(fall||spring||w.sky==='wind'){
      const u=still?0:wave(.04*n+f,Math.abs(w.air)+1),lift=mod(n+f,59);
      const v=!still&&lift<11?wave(lift*.3,w.wind):0;
      r(x+u,y-v,3,1,fall?C.honey:spring?C.blush:C.mint);
      r(x+1+u,y-1-v,2,1,fall?C.fire:spring?C.pink:C.green);
      if(f%3===0)r(x+6,y+2,2,1,fall?C.oat:spring?C.linen:C.sprout);
    }else if(w.night){
      if(w.season==='summer')dust(p,x,y,n>>1,f,C.butter);
    }else if(f%3===0)r(x-2,y,5,1,'#ffeac46a');
  }
  function paint(frame,q,s,still){
    const {p,map,camera,width,height}=frame;
    const n=still?0:Math.floor(frame.clock*10),w=q.climate,sky=w.sky;
    if(!q.outside){
      if(s.windows)for(let i=0;i<s.windows.length;i++){
        const [x,y,u]=s.windows[i];
        if(onCamera(x,y,frame,46))ray(p,x,y,u,n,w,i);
      }
      return;
    }
    // Leave the seasonal layer's leaves and fireflies in place. This
    // layer only puts down individual marks and short local showers.
    if(w.fog||w.wet||w.snow)p.rect(camera.x,camera.y,width,height,w.fog?'#d8e8fc25':w.wet?'#22478415':'#d8f3fe0f');
    for(const v of s.ground)if(onCamera(v.x,v.y,frame))paving(frame,q,v,n,still);
    if(!still&&(w.wet||w.snow))footprints(frame,q,s,n);
    if(!s.sky.length)return;
    for(const v of s.sky){
      const offset=mod(n+v.offset,50);
      const x=v.x+(w.wet?Math.floor(offset*w.air*.23):wave((v.offset+n)*.08,w.wind*4));
      const y=mod(v.y+n*(w.wet?v.z:w.snow?1:0),map.h);
      if(!onCamera(x,y,frame,34))continue;
      if(w.fog){
        const drift=wave(n*.027+v.offset,12);
        if(v.z===3)p.rect(x+drift-9,y,18+v.offset%24,2,'#eefcf729');
      }else if(w.wet){
        p.rect(x,y,1,v.z,'#bcdfed80');p.rect(x+(w.air>0?1:-1),y+v.z,1,2,'#bcdfed58');
      }else if(w.snow){
        p.rect(x,y,v.z===5?2:1,1,C.cloud);if(v.z===5)p.rect(x,y+1,1,1,C.paper);
      }else if(sky==='wind'&&v.z===4){
        const u=wave(n*.09+v.offset,14);
        p.rect(x+u,y+wave(n*.22,2),3,1,w.season==='fall'?C.gold:C.sprout);
      }
    }
  }
  return {start,onCamera,place,paint,dust,ray};
})();
