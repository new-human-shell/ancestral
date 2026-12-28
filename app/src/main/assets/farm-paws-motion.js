/* Solomon's feet. Fixed-step motion with one-way surfaces, a buffered
   takeoff, a brief grace period at ledges and optional tap-to-pounce.
   Guided jumps solve the same ballistic arc as held jumps. */
'use strict';
window.FarmPawsMotion=(()=>{
  const G=580,V=282,speed=124,dt=1/120;
  const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  const chase=(v,target,amount)=>v+clamp(target-v,-amount,amount);
  const inside=(x,p,margin=0)=>x>=p.x-margin&&x<=p.x+p.w+margin;
  const on=(x,p)=>clamp(x,p.x+Math.min(7,p.w/2),p.x+p.w-Math.min(7,p.w/2));
  const time=(dy,v=V)=>(v+Math.sqrt(v*v+2*G*dy))/G;
  function make(room,spawn){
    const {ledge=0,x,dir=1}=spawn;
    const p=room.platforms[ledge]||room.platforms[0];
    return {x:on(x,p),y:p.y,vx:0,vy:0,dir,feet:p.id,pace:0,idle:0,t:0,
      coyote:.1,buffer:0,extra:0,skip:null,fast:false,jump:false,duck:false,
      lift:0,land:0,turn:0,sway:0,ask:null,route:null,aim:null,arrival:null,
      effects:[],action:'',age:0,leg:null};
  }
  // Crossing points sit seven pixels inside each ledge. The route can
  // wind back on itself to get to a shelf directly above the player.
  function arc(p,q,at,target){
    const dest=on(target,q),x=on(dest,p),end=on(x,q);
    const dy=q.y-p.y,drop=dy>16&&Math.abs(end-x)<26;
    if(dy< -54)return null;
    const v=drop?0:V,t=time(dy,v);
    if(Math.abs(end-x)>speed*t*.95)return null;
    return {a:p.id,b:q.id,x,end,v,t,drop,cost:t+Math.abs(x-at)/speed};
  }
  function path(room,from,x,to,desired){
    const ps=room.platforms,dist=ps.map(()=>Infinity),paths=[],landings=[],todo=new Set(ps.map(q=>q.id));
    paths[from]=[];dist[from]=0;landings[from]=x;
    while(todo.size){
      let a;
      for(const id of todo)if(a==null||dist[id]<dist[a])a=id;
      if(a===to||!Number.isFinite(dist[a]))break;
      todo.delete(a);
      for(const id of todo){
        const q=ps[id],link=arc(ps[a],q,landings[a],id===to?desired:clamp(landings[a],q.x,q.x+q.w));
        if(link&&link.cost+dist[a]<dist[id]){
          paths[id]=[...paths[a],link];dist[id]=link.cost+dist[a];landings[id]=link.end;
        }
      }
    }
    return paths[to];
  }
  function cancel(s){
    s.aim=s.route=s.leg=s.arrival=null;
  }
  function aim(s,room,target){
    cancel(s);
    s.buffer=0;
    s.aim=target;
    if(s.feet!=null)s.route=path(room,s.feet,s.x,target.ledge,target.x);
    return s.feet==null||!!s.route;
  }
  function gesture(s,key){s.action=key;s.age=0;s.idle=0;}
  function spit(s,type,n=4){
    for(let i=0;i<n;i++){
      const u=Math.sin(4.9*s.t+i*11),v=Math.sin(5.1*s.t+i*7);
      s.effects.push({type,t:0,x:s.x+(type==='purr'?s.dir*8:6*u),y:s.y-(type==='purr'?20:1),
        vx:18*u,vy:-13+v*9,life:type==='purr'?.85:.22+.1*Math.abs(v)});
    }
  }
  function jump(s){
    cancel(s);s.buffer=.145;
  }
  function drop(s){
    cancel(s);
    if(s.feet!=null&&s.feet!==0)launch(s,0,null);
  }
  function launch(s,v,leg){
    s.skip=s.feet;s.feet=null;s.coyote=0;s.buffer=0;s.vy=-v;s.land=0;
    s.lift=v?.19:0;s.fast=!!v;s.idle=0;s.leg=leg;
    if(v){spit(s,'dust',3);s.takeoffs=(s.takeoffs||0)+1;}
  }
  function land(s,p){
    s.land=.13+Math.min(.08,s.vy*.00023);s.lift=0;
    s.y=p.y;s.vy=0;s.feet=p.id;s.coyote=.105;s.fast=false;s.skip=null;
    if(s.leg){
      s.x=s.leg.end;s.vx=0;s.route?.shift();s.leg=null;
    }
    s.landings=(s.landings||0)+1;spit(s,'dust',5);
  }
  function drive(s,dir,duck){
    const accel=s.feet==null?720:s.vx*dir<0?1260:890;
    const drag=s.feet==null?470:1020;
    s.vx=chase(s.vx,dir*(duck?41:speed),(dir?accel:drag)*dt);
    if(dir&&dir!==s.dir&&Math.abs(s.vx)<82){
      if(s.feet!=null&&Math.abs(s.vx)>40)spit(s,'dust',2);
      s.dir=dir;s.turn=.13;
    }
    s.x+=s.vx*dt;
  }
  function guide(s,room){
    const q=s.aim;
    if(!s.route)s.route=path(room,s.feet,s.x,q.ledge,q.x);
    if(!s.route){cancel(s);return;}
    const arc=s.route[0];
    const target=arc?arc.x:on(q.x,room.platforms[q.ledge]),dx=target-s.x;
    const braking=s.vx*s.vx/(2*1020)>=Math.abs(dx)-.7;
    drive(s,braking&&Math.sign(dx)===Math.sign(s.vx)?0:Math.sign(dx),false);
    if(Math.abs(s.x-target)>1.2)return;
    s.x=target;s.vx=0;
    if(arc){
      s.dir=Math.sign(arc.end-arc.x)||s.dir;
      launch(s,arc.v,arc);
      s.vx=(arc.end-arc.x)/arc.t;
    }else{
      const item=s.aim;cancel(s);s.arrival=item;
    }
  }
  function step(s,room,input){
    const ps=room.platforms;
    s.t+=dt;s.age+=dt;s.land=Math.max(0,s.land-dt);s.lift=Math.max(0,s.lift-dt);s.turn=Math.max(0,s.turn-dt);
    if(s.action&&s.age>.57)s.action='';
    s.coyote=Math.max(0,s.coyote-dt);
    const ox=s.x,oy=s.y;
    if(input.dir&&s.aim)cancel(s);
    s.duck=input.duck&&!s.aim&&s.feet!=null;
    if(s.buffer>0&&s.coyote>0)launch(s,V,null);
    s.buffer=Math.max(0,s.buffer-dt);
    if(s.aim&&s.feet!=null)guide(s,room);
    else if(s.leg)s.x+=s.vx*dt;
    else drive(s,input.dir||0,s.duck);
    s.x=clamp(s.x,7,room.w-7);
    if(s.x===7||s.x===room.w-7)s.vx=0;
    if(s.feet!=null){
      if(!inside(s.x,ps[s.feet],3))s.feet=null;
      else s.coyote=.105;
    }
    if(s.feet==null){
      if(s.fast&&!s.leg&&!input.high&&s.vy< -219){s.vy=-219;s.fast=false;}
      s.y+=s.vy*dt+G*dt*dt/2;
      s.vy+=G*dt;
      if(s.skip!=null&&Math.abs(s.y-ps[s.skip].y)>2)s.skip=null;
      if(s.vy>=0){
        let edge;
        for(const p of ps){
          // On an aimed leap Solomon reaches for the selected surface.
          if(s.leg&&s.leg.b!==p.id)continue;
          if(p.id===s.skip||p.y<oy-.001||p.y>s.y+.001)continue;
          if(!s.leg&&!inside(s.x,p,4))continue;
          if(!edge||edge.y>p.y)edge=p;
        }
        if(edge)land(s,edge);
        else if(s.y>ps[0].y+2){cancel(s);land(s,ps[0]);}
      }
    }
    if(s.feet!=null)s.pace+=Math.abs(s.x-ox)/21;
    s.idle=s.feet==null||Math.abs(s.vx)>2||s.action||s.duck?0:s.idle+dt;
    s.sway=chase(s.sway,s.vx/speed,dt*4.7);
    for(const part of s.effects){
      part.t+=dt;part.x+=part.vx*dt;part.y+=part.vy*dt;part.vy+=dt*(part.type==='purr'?-8:35);
    }
    while(s.effects.length&&s.effects[0].t>=s.effects[0].life)s.effects.shift();
  }
  function advance(s,room,input,seconds){
    s.extra+=Math.min(.0625,Math.max(0,seconds));
    while(s.extra>=dt){
      step(s,room,input);s.extra-=dt;
      if(s.arrival)break;
    }
    const item=s.arrival;s.arrival=null;return item;
  }
  function pick(room,x,y){
    let best=Infinity,item;
    for(const t of room.things){
      const d=Math.hypot(x-t.x,y-(t.y-10));
      if(d<=16&&d<best){best=d;item=t;}
    }
    if(item)return item;
    for(const p of room.platforms){
      const d=Math.abs(y-p.y)+(p.id?0:3);
      if(inside(x,p,9)&&d<best){
        best=d;item={x:on(x,p),y:p.y,ledge:p.id};
      }
    }
    return item;
  }
  function close(s,room){
    if(s.feet==null)return null;
    return room.things.filter(t=>t.ledge===s.feet&&Math.abs(t.x-s.x)<=17)
      .sort((a,b)=>Math.abs(a.x-s.x)-Math.abs(b.x-s.x))[0]||null;
  }
  return {make,path,aim,cancel,jump,drop,spit,gesture,advance,pick,close};
})();
