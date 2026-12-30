// Read the field's feet and terrain, then drive only with player controls.
// This helper is loaded by Playwright. It never installs in the cartridge.
(() => {
  const create=FarmSixWalk.create;
  let current,school,route,last;
  const root=()=>modal.querySelector('.six-game');
  const plots=[
    ['*','1','A','+','2','B','X'],
    ['A','1','B','+','2','C','*','X'],
    ['A','+','B','1','D','2','F','*','X']
  ];
  const key=(type,code)=>document.body.dispatchEvent(new KeyboardEvent(type,{key:code,code,bubbles:true,cancelable:true}));
  const stop=()=>{
    for(const code of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'])key('keyup',code);
  };
  // The walk down the cut-through borrows, then returns, the Hoggard
  // controller. The school instance survives all three garden maps.
  const activate=ctx=>{
    if(current!==ctx){current=ctx;route=last=null;}
  };
  FarmSixWalk.create=options=>{
    const ctx={options,map:options.area||FarmSixPlaces.get(options.index),near:null};
    const walk=create({...options,nearby:i=>{ctx.near=i;options.nearby(i);}});
    if(!options.area)school=ctx;
    ctx.walk=walk;activate(ctx);
    return {...walk,draw(...args){activate(ctx);return walk.draw(...args);}};
  };
  function terrain({map,options}){
    const {w,h,classmates=[]}=map,room=new Uint8Array(w*h);
    for(let j=0;j<w*h;j++)room[j]=map.walk(j%w,Math.floor(j/w))?255:0;
    const actors=classmates.map(({x,y})=>[x,y,10]);
    if(options.index===2)actors.push([332,233,17],[366,232,17]);
    // Take the long way around the younger selves. A held arrow into
    // their path hits the causality warning just like a real player's.
    if(!options.area)for(const {left,right,y} of FarmSixWalk.doubles(options.index))
      for(let x=left;x<=right;x++)actors.push([x,y,17]);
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
    if(root()?.dataset.six!=='field')return stop();
    activate(school);advance(i);
  }
  function garden(){
    const ui=root();
    if(ui?.dataset.six!=='garden')return stop();
    if(!ui.hasAttribute('data-deck')){
      stop();
      const first=ui.querySelector('.six-controls button');
      if(!first)throw Error('Missing garden choice in '+modal.innerText);
      first.click();return;
    }
    const {options}=current,active=options.points();
    // Staff can engage by proximity. Re-read the live list after each
    // fight, including when walking past them to a different destination.
    const order=plots[options.index-6];
    const goal=order?.map(tag=>active.find(p=>p.tag===tag)).find(Boolean);
    if(!goal)throw Error('No garden goal '+JSON.stringify([options.index,active]));
    advance(goal.i);
  }
  function advance(i){
    const [x,y]=current.walk.position();
    const {options,map,near}=current;
    // Vines change the collision mask and can shorten a route even if
    // the previous destination hasn't changed.
    if(current.revision!==map.revision){
      current.revision=map.revision;current.room=null;route=last=null;
    }
    if(!options.points().some(p=>p.i===i))throw Error('Missing destination '+[options.index,i]+' at '+[x,y]);
    if(near===i){
      stop();document.querySelector('#farm-action').click();
      return;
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
  window.sixPilot={step,garden,stop,advance,report:()=>({map:current?.options.index,xy:current?.walk.position(),target:route?.i,near:current?.near})};
})()
