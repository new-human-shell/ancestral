// Read the field's feet and terrain, then drive only with player controls.
// This helper is loaded by Playwright. It never installs in the cartridge.
(() => {
  const create=FarmSixWalk.create;
  let current,route,near,last;
  const key=(type,code)=>document.body.dispatchEvent(new KeyboardEvent(type,{key:code,code,bubbles:true,cancelable:true}));
  const stop=()=>{
    for(const code of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'])key('keyup',code);
  };
  const field=()=>modal.querySelector('.six-game')?.dataset.six==='field';
  FarmSixWalk.create=options=>{
    const onNear=options.nearby;
    const walk=create({...options,nearby:i=>{near=i;onNear(i);}});
    current={options,walk,map:FarmSixPlaces.get(options.index)};
    route=near=last=null;
    return walk;
  };
  function terrain({map,options}){
    const {w,h,classmates}=map,room=new Uint8Array(w*h);
    for(let j=0;j<w*h;j++)room[j]=map.walk(j%w,Math.floor(j/w))?255:0;
    const actors=classmates.map(({x,y})=>[x,y,10]);
    if(options.index===2)actors.push([332,233,17],[366,232,17]);
    if(options.index===5)actors.push([191,147,10],[208,161,10],[221,133,10],[241,136,10],[267,150,10]);
    for(const [x,y,r] of actors){
      for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(a*a+b*b<r*r)room[x+a+(y+b)*w]=0;
    }
    // Distance from the closest locker, wall or actor. Give corners a
    // little clearance, enough for one keyboard frame in a narrow aisle.
    for(let j=w;j<room.length;j++)room[j]=Math.min(room[j],room[j-1]+1,room[j-w]+1);
    for(let j=room.length-w-1;j>=0;j--)room[j]=Math.min(room[j],room[j+1]+1,room[j+w]+1);
    return room;
  }
  function chart(i){
    const {w,h,points}=current.map,[tx,ty]=points[i];
    const room=current.room??=terrain(current),dist=new Int32Array(w*h),todo=new Int32Array(w*h);
    const [x,y]=current.walk.position(),start=y*w+x;
    for(const margin of [5,3,1]){
      let tail=0;
      dist.fill(-1);
      const end=tx+ty*w;
      if(room[end]<margin)continue;
      todo[tail++]=end;dist[end]=0;
      const offsets=[w,-w,1,-1];
      for(let head=0;head<tail;head++){
        const j=todo[head];
        for(const k of offsets){
          const q=j+k;
          if(room[q]<margin||dist[q]>=0)continue;
          todo[tail++]=q;dist[q]=dist[j]+1;
        }
      }
      if(dist[start]>=0)return {i,w,dist,room,tx,ty};
    }
    throw Error('No route from '+[x,y]+' to '+[tx,ty]+' in '+current.options.index);
  }
  function step(i){
    if(!field()){stop();return;}
    const [x,y]=current.walk.position();
    const {options,map}=current;
    if(!options.points().some(p=>p.i===i))throw Error('Missing destination '+[options.index,i]+' at '+[x,y]);
    if(near===i){
      stop();document.querySelector('#farm-action').click();
      if(!field())return;
    }
    if(!route||route.i!==i||route.dist[x+y*map.w]<0)route=chart(i);
    const {dist,w,room}=route;
    const pos=x+y*w;
    // Sample ahead on the distance field. A second perpendicular arrow
    // is legal only if the diagonal stays inside the same open corridor.
    let best=Infinity,vx=0,vy=0;
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
      if(!u&&!v)continue;
      const stride=u+v*w,count=u&&v?3:4;
      if(!room[pos+stride]||!room[pos+2*stride])continue;
      const n=pos+count*stride;
      if(dist[n]<0)continue;
      const rank=dist[n]+(u&&v?1.25:0)-Math.min(8,room[n])*.07;
      if(rank<best){best=rank;vx=u;vy=v;}
    }
    // A corner can end between two input frames. Use a finer sample.
    if(best>=dist[pos]){
      for(const [u,v] of [[0,-1],[1,0],[0,1],[-1,0]]){
        const q=pos+u+v*w;
        if(dist[q]>=0&&dist[q]<dist[pos]){vx=u;vy=v;break;}
      }
    }
    const spot=options.index+' / '+i+' @ '+[x,y];
    last=last?.spot===spot?{spot,stuck:last.stuck+1}:{spot,stuck:0};
    if(last.stuck>100)throw Error('Stopped at '+spot+' near '+near);
    stop();
    if(vx)key('keydown',vx<0?'ArrowLeft':'ArrowRight');
    if(vy)key('keydown',vy<0?'ArrowUp':'ArrowDown');
  }
  window.sixPilot={step,stop,report:()=>({map:current?.options.index,xy:current?.walk.position(),target:route?.i,near})};
})()
