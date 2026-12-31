/* Use the player's actual footprints. On a broad pavement it is possible
   to walk abreast. When there isn't room, fall back to single file. These
   are guests, never additional obstacles, destinations or family data. */
'use strict';
window.FarmAlongRoad=(()=>{
  const L=FarmAlongLife,T=L.T;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const face=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';
  const owned=(g,t)=>g&&g.profile===FarmLife.profile&&t&&g.id===t.id&&g.age===L.age();
  let game=null,chip=null;
  function hide(){
    if(chip)chip.hidden=true;
  }
  function clear(){
    hide();game=null;
  }
  function shell(ui){
    if(chip?.parentElement===ui.stage)return chip;
    chip=document.createElement('button');
    chip.id='along-talk';chip.type='button';chip.hidden=true;
    chip.setAttribute('aria-live','polite');
    chip.onclick=()=>{
      if(!game||modal.open||!owned(game,L.walk()))return hide();
      const item=game.current;
      hide();
      if(item?.spot)return FarmAlongKeeps.found(game.index);
      if(item?.pair)return FarmAlongTalk.chat();
      if(item?.who)return FarmAlongTalk.person(item.who);
      FarmAlong.home();
    };
    ui.stage.appendChild(chip);
    return chip;
  }
  function flash(g,msg,seconds=6){
    if(!g)return;
    g.current=msg;g.until=g.clock+seconds;
    const button=shell(g.ui);button.hidden=false;
    button.classList.toggle('along-spot',!!msg.spot);
    button.classList.toggle('along-small',g.ui.stage.clientHeight<190);
    button.textContent=msg.body;
  }
  function floor(f,x,y){
    return f.groundClear(x,y,4,2);
  }
  function line(f,a,b){
    const steps=Math.max(1,Math.ceil(dist(a,b)/3));
    for(let j=1;j<=steps;j++)
      if(!floor(f,a.x+j*(b.x-a.x)/steps,a.y+j*(b.y-a.y)/steps))return false;
    return true;
  }
  function location(f,i){
    if(i<0)return null;
    const c=T.corners[i],b=f.bounds;
    const center={x:b.x+b.w*c[2],y:b.y+b.h*c[3]};
    let best=null,score=Infinity;
    for(let y=b.y+7;y<b.y+b.h-3;y+=6)for(let x=b.x+7;x<b.x+b.w-3;x+=6){
      if(!floor(f,x,y))continue;
      const p={x,y},d=dist(p,center);
      if(d>score)continue;
      const near=f.map?.targets.some(t=>dist(p,t)<21||
        (t.hitbox&&x>=t.hitbox.x-2&&x<=t.hitbox.x+t.hitbox.w+2&&y>=t.hitbox.y&&y<=t.hitbox.y+t.hitbox.h+9));
      const rating=d+(near?80:0)+(dist(p,f.player)<40?16:0);
      if(rating<score){best=p;score=rating;}
    }
    return best;
  }
  const actor=(a,k)=>[a.person?.stationRow,a.person?.tram,a.person?.noon,a.person?.bindery,a.person?.lotPort].includes(k);
  const free=(f,p,used)=>floor(f,p.x,p.y)&&!used.some(a=>dist(a,p)<14)&&
    !f.actors.some(a=>!a.carried&&Math.abs(p.x-a.x)<11&&Math.abs(p.y-a.y)<7);
  function berth(f,n,used){
    for(let r of [19,28,38,46,56]){
      for(let i of [0,1,-1,2,-2,3,-3,4]){
        const angle=(n===0?Math.PI:0)+i*Math.PI/4;
        const p={x:f.player.x+Math.round(r*Math.cos(angle)),y:f.player.y+Math.round(r*Math.sin(angle))};
        if(free(f,p,used)&&line(f,f.player,p))return p;
      }
    }
  }
  function setup(f,t){
    const area=f.area||'outside',index=T.at(area);
    const people=t.friends.map((k,n)=>({k,n,host:f.actors.find(a=>actor(a,k)),person:L.H.actor(k),face:'down',stride:0}));
    let track=[{x:f.player.x,y:f.player.y,step:0,face:f.player.face}];
    const g={profile:FarmLife.profile,age:L.age(),id:t.id,ui:f.ui,map:f.map,actors:f.actors,area,index,people,
      start:f.clock,clock:f.clock,until:0,wait:f.clock,move:0,due:f.clock+2.3,count:0,total:0,track,
      item:location(f,index),turn:t.log.length,current:null,close:false};
    L.visit(area);hide();
    return g;
  }
  function trail(f,g){
    const {player:p,clock}=f,path=g.track,prev=path[path.length-1];
    const d=dist(prev,p);
    if(d>12){
      flush();
      path.splice(0,path.length,{x:p.x,y:p.y,step:g.total,face:p.face});
      for(const b of g.people)b.here=false;
    }else if(d>.25){
      g.total+=d;g.count+=d;g.wait=clock;
      path.push({x:p.x,y:p.y,step:g.total,face:p.face});
      while(path.length>2&&g.total-path[0].step>118)path.shift();
      if(g.count>=265)flush();
    }
  }
  function flush(){
    if(!owned(game,L.walk()))return;
    const n=Math.floor(game.count/6);
    if(n>0){L.count(n);game.count-=n*6;}
  }
  function follow(f,g,b,used){
    if(b.host){used.push(b.host);return;}
    const p=f.player,n=b.n,side=n?1:-1;
    let best=null;
    const moving=p.walking||g.clock-g.wait<.32;
    const vertical=p.face==='up'||p.face==='down';
    // Leave a clear lane behind the player before drawing a second row.
    const parallel=vertical?{x:p.x+side*17,y:p.y+(p.face==='up'?8:-8)}:
      {x:p.x+(p.face==='left'?1:-1)*(n===0?14:31),y:p.y+side*10};
    if(moving&&free(f,parallel,used)&&line(f,p,parallel)&&(!b.here||line(f,b,parallel)))best=parallel;
    if(!best&&moving){
      const target=g.total-19*(n+1);
      for(let j=g.track.length-1;j>=0;j--){
        const point=g.track[j];
        if(point.step>target||!free(f,point,used))continue;
        if(b.here&&dist(point,b)>2&&!line(f,b,point))continue;
        best=point;break;
      }
    }
    if(!best&&b.here&&free(f,b,used)&&dist(b,p)<52)best=b;
    if(!best)best=berth(f,n,used);
    if(!best){b.here=false;return;}
    b.walking=false;
    if(!b.here||dist(b,p)>75||!line(f,b,best)){
      b.x=best.x;b.y=best.y;b.here=true;
    }else{
      const d=dist(best,b),step=Math.min(d,Math.max(.3,f.dt*86));
      if(d>.35){
        const x=best.x-b.x,y=best.y-b.y;
        b.face=face(x,y);b.x+=step*x/d;b.y+=step*y/d;
        b.stride+=step;b.walking=true;
      }
    }
    if(!b.walking)b.face=face(p.x-b.x,p.y-b.y);
    if(!floor(f,b.x,b.y)){b.here=false;return;}
    if(used.some(v=>dist(v,b)<8)){
      const q=berth(f,n,used);if(!q){b.here=false;return;}b.x=q.x;b.y=q.y;
    }
    used.push(b);
  }
  function raining(area,time){
    if(FarmDawn.has(area))return FarmLife.get('dawnwatch',{}).sky==='rain';
    if(!FarmWeather.outdoor(area))return false;
    const city=FarmClimate.cityId(area);
    if(city==='santabarbara'&&FarmIVHistory.clouds(time))return FarmIVHistory.storm(time);
    return FarmClimate.local(city,time).kind==='rain';
  }
  function remark(g,f,t){
    const k=t.friends[g.turn++%t.friends.length],still=f.clock-g.wait>5;
    if(g.total>72&&L.pair()&&!t.duet){
      const p=L.pair();L.recordPair();
      flash(g,{body:L.name(p.a)+' · '+p.lines[0],pair:true},8);
      return;
    }
    const types=[raining(g.area,f.time)&&'rain',T.side(g.area)&&'water',
      ['outside','yard','neighbor-street','neighborhood'].includes(g.area)&&'home',
      f.time.night&&'night',g.total>12&&'start',still&&'wait',g.total>140&&'laugh'];
    const next=types.find(s=>s&&!t.heard[k+s]);
    if(next&&L.speak(k,next))flash(g,{who:k,body:L.name(k)+' · '+L.line(k,next)},7.8);
  }
  function step(f){
    const area=f.area||'outside',t=L.walk();
    if(!t||!T.supports(area)||f.sitting||f.scene==='inside'&&!f.map||f.time.recording){
      if(game){flush();clear();}return;
    }
    if(!owned(game,t)||game.area!==area||game.map!==f.map||game.actors!==f.actors||f.clock<game.clock){
      if(game)flush();
      game=setup(f,t);
    }
    const g=game;g.clock=f.clock;
    trail(f,g);const used=[f.player];
    for(const b of g.people)follow(f,g,b,used);
    const here=g.item&&!L.pick(g.index)&&dist(f.player,g.item)<25&&line(f,f.player,g.item);
    if(here&&!g.close){
      g.close=true;flash(g,{spot:true,body:'Look down · '+T.corners[g.index][4]},30);return;
    }
    if(!here&&g.close){
      g.close=false;if(g.current?.spot)g.until=0;
    }
    if(g.current&&g.clock>=g.until){g.current=null;hide();}
    if(!g.current&&g.clock>g.due&&g.clock-g.start>1.8){
      remark(g,f,t);g.due=g.clock+8.4;
    }
  }
  function draw(f){
    const g=game;
    if(!owned(g,L.walk())||g.map!==f.map||g.area!==(f.area||'outside'))return;
    for(const b of g.people){
      const a=b.host||b;if(!b.host&&!b.here)continue;
      f.sprites.push({y:a.y+.1,draw:()=>{
        if(!b.host)f.character(f.d,f.p,b.person,a);
        const r=f.p.rect,x=Math.round(a.x),y=Math.round(a.y-32);
        r(x-3,y-2,7,3,'#3e2534');r(x-2,y-1,5,3,b.n?'#ff9b92':'#ffe488');r(x-1,y+2,2,1,'#3e2534');
        r(x-1,y-1,2,1,'#fffde2');
      }});
    }
    if(!g.item||L.pick(g.index))return;
    const {x,y}=g.item;
    f.sprites.push({y:y-.2,draw:()=>FarmAlongArt.clue(FarmPlacesArt.kit(f.d.canvas),x,y,g.index,g.close,f.clock)});
  }
  function tap(p){
    const g=game;if(!owned(g,L.walk()))return false;
    if(g.item&&!L.pick(g.index)&&dist(p,{x:g.item.x,y:g.item.y-8})<14){
      FarmAlongKeeps.found(g.index);return true;
    }
    for(const b of g.people){
      if(b.here&&!b.host&&Math.abs(b.x-p.x)<11&&p.y<b.y+4&&p.y>b.y-29){
        FarmAlongTalk.person(b.k);return true;
      }
    }
    return false;
  }
  function inspect(){
    const g=game;if(!owned(g,L.walk()))return null;
    return {area:g.area,id:g.id,steps:Math.floor(g.total/6),index:g.index,close:!!g.close,
      point:g.item?{...g.item}:null,people:g.people.map(b=>{
        const a=b.host||b;return {key:b.k,x:a.x,y:a.y,regular:!!b.host,here:!!(b.host||b.here),walking:!!a.walking};
      })};
  }
  return {step,draw,tap,inspect,flush,clear};
})();
