/* The room, party and patrols share the same foot coordinates. A route can
   start from any saved pixel. Followers retrace the walked line around walls. */
'use strict';
window.FarmSixWalk=(()=>{
  const W=352,H=216,SCALE=2,round=Math.round,sin=Math.sin,cos=Math.cos;
  const ink='#19162d',wine='#702e49',pink='#ff6585',bronze='#9e5237',orange='#e99547',
    gold='#ffd357',white='#fff8d6',slate='#556086',silver='#acb8d3',cyan='#6efbea',deep='#19436a';
  const clamp=(x,min,max)=>Math.max(min,Math.min(x,max));
  const dist=(x,y,u,v)=>Math.hypot(u-x,v-y);
  const facing=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';
  // One world pixel spans two canvas pixels, as in the bedroom and combat.
  // Keep the camera aligned to whole sprite pixels all the way through the gate.
  function view(map,x,y,pad=0,side=0,width=W){
    const axis=(n,min,max)=>max<min?round((min+max)/2):clamp(round(n),min,max);
    return {left:axis(x-W/(2*SCALE),side/SCALE,map.w-(width-side)/SCALE),
      top:axis(y-68,pad/SCALE,map.h-(H+pad)/SCALE),scale:SCALE};
  }
  // Last frame of the portal walk. The other entrances are a narrow
  // auditorium aisle, the dock and the hall, with room to stand in pairs.
  const arrival={jason:[0,0],jarrod:[-24,4],mei:[23,12],ramya:[-46,12],luna:[45,7]};
  const pairs={mandi:[-40,28],judy:[41,30],jarrod:[-22,20],ramya:[-22,-14],mei:[22,-14],luna:[22,18],gpt:[47,9],yhwh:[-42,3]};
  const young={2:[[332,233],[366,232]]};
  const friends=[['ramya',191,147],['mei',208,161],['jarrod',221,133],['luna',241,136],['gpt',267,150]];

  // The endpoints are on the painted school floors. Each route has its own
  // save key, including the two separate appearances of Miss Rawls.
  const paths={
    1:[[44,196,294,154,19],[45,478,642,152,25],[46,524,528,277,.75],[15,168,266,333,17]],
    2:[[44,287,410,114,16],[45,575,700,187,26]],
    3:[[47,96,198,341,22],[47,456,584,354,24],[48,820,945,104,15],
      [49,106,185,124,16],[49,545,623,207,18],[50,41,140,386,17],
      [51,432,519,137,13],[23,341,437,427,18]]
  };
  const routesByMap=new Map();
  function routes(index){
    if(!paths[index])return [];
    if(!routesByMap.has(index))routesByMap.set(index,paths[index].map(([encounter,left,right,y,speed],i)=>({
      i:20+i,key:index+':'+i,name:FarmSixBattle.name(encounter),encounter,type:'enemy',
      lane:{left,right,y,speed},mounted:encounter===45||encounter===46
    })));
    return routesByMap.get(index);
  }
  function doubles(index){
    return index===3?[
      {id:'jason',left:155,right:214,x:163,y:296,speed:15},
      {id:'jarrod',left:333,right:371,x:337,y:225,speed:17},
      {id:'brian',left:540,right:615,x:563,y:391,speed:14}
    ]:[];
  }
  function create({index,x,y,points,trigger,nearby,cast,roam,area}){
    const map=area||FarmSixPlaces.get(index),teens=young[index]||[],classmates=map.classmates||[];
    const leader=area?.leader||'jason';
    const roster=()=>cast?cast().filter(id=>id!==leader):['ramya','mei','luna','jarrod'];
    const busy=new Set(),patrols=new Map(),floor=new Int8Array(map.w*map.h);
    let pad=0,side=0,width=W,cameraX=0,cameraY=0,face='up',held=null,path=[],near=null,clock=0,moving=false;
    let trail=[],companions=[];
    let arriving=x===map.spawn[0]&&y===map.spawn[1];
    const past=area?[]:doubles(index);
    let warning='',warnUntil=0;
    function warn(who){
      const name={jason:'Jason',jarrod:'Jarrod',brian:'Bryan'}[who.id];
      warning='Causality error · Give '+name+' room.';warnUntil=clock+1.6;
    }
    function movePast(dt){
      for(const q of past){
        const nx=q.x+q.speed*dt;
        if(nx<q.left||nx>q.right||dist(x,y,nx,q.y)<17&&dist(x,y,nx,q.y)<dist(x,y,q.x,q.y)){
          q.speed=-q.speed;
        }else q.x=nx;
      }
    }
    function free(u,v){
      u=round(u);v=round(v);
      if(!(u>=0&&u<map.w&&v>=0&&v<map.h))return false;
      const cell=u+v*map.w;
      if(!floor[cell]){
        const blocked=!map.walk(u,v)||teens.some(([a,b])=>(a-u)**2+(b-v)**2<17**2)
          ||index===5&&friends.some(([,a,b])=>(a-u)**2+(b-v)**2<10**2);
        floor[cell]=blocked?-1:1;
      }
      return floor[cell]>0&&!classmates.some(q=>(q.x-u)**2+(q.y-v)**2<10**2&&!roster().includes(q.id));
    }
    // Visit every crossed cell, including the sliver beside a seat corner.
    // This keeps a shortcut safe at any frame rate and fractional start.
    function clear(a,b,u,v){
      let i=round(a),j=round(b);
      const p=round(u),q=round(v),sx=Math.sign(u-a),sy=Math.sign(v-b);
      const dx=Math.abs(u-a),dy=Math.abs(v-b);
      let tx=(.5+sx*(i-a))*dy,ty=(.5+sy*(j-b))*dx;
      while(i!==p||j!==q){
        if(i===p||j!==q&&tx>ty){j+=sy;ty+=dx;}
        else{
          if(j!==q&&Math.abs(tx-ty)<1e-8&&!free(i,j+sy))return false;
          i+=sx;tx+=dy;
        }
        if(!free(i,j))return false;
      }
      return true;
    }
    function camera(){
      // Look a little farther into the room as the family comes into view.
      ({left:cameraX,top:cameraY}=view(map,x,index===5?y-27:y,pad,side,width));
    }
    function seedTrail(){
      let best=[],score=-1;
      for(const [dx,dy] of [[1,0],[-1,0],[0,-1],[0,1]]){
        const line=[];
        for(let j=0;j<133;j++){
          const u=x+j*dx,v=y+j*dy;
          if(!free(u,v))break;
          line.push([u,v,facing(-dx,-dy)]);
        }
        const n=line.length+(dx?6:0);
        if(n>score){best=line;score=n;}
      }
      trail=best.length?best:[[x,y,face]];companions=[];
    }
    function place(u,v){
      if(!Number.isFinite(u)||!Number.isFinite(v)||!free(u,v))[u,v]=map.spawn;
      const reset=!trail.length||dist(x,y,u,v)>32;
      x=u;y=v;
      if(reset)seedTrail();
      else{
        const [a,b]=trail[0],length=dist(a,b,x,y),dir=facing(x-a,y-b);
        for(let j=1;j<=length;j++)trail.unshift([a+(x-a)*j/length,b+(y-b)*j/length,dir]);
        if(trail.length>136)trail.length=136;
      }
      camera();
    }
    // The hall stretches below the whole group at once. Preserve formation
    // instead of walking the leader back through the other five.
    function moveTo(u,v){
      arriving=false;
      stop();
      if(!free(u,v)||!trail.length){place(u,v);return;}
      const dx=u-x,dy=v-y;
      x=u;y=v;
      for(const pt of trail){pt[0]+=dx;pt[1]+=dy;}
      for(const actor of companions){actor.x+=dx;actor.y+=dy;}
      if(trail.some(([a,b])=>!free(a,b)))seedTrail();
      camera();
    }
    function refresh(){
      floor.fill(0);near=null;nearby(null);
    }
    function replant(u,v){
      refresh();stop();arriving=false;trail=[];place(u,v);
    }
    function stop(){held=null;path=[];moving=false;}
    function direction(dx,dy){
      const length=Math.hypot(dx,dy);
      if(!length){held=null;return;}
      path=[];face=facing(dx,dy);
      held=[dx/length,dy/length];
    }
    function step(dx,dy){
      if(held||moving)return;
      const span=Math.max(1,Math.hypot(dx,dy));
      path=[[x+dx*3/span,y+dy*3/span]];
    }
    function spot(p){
      return patrols.get(p.i)||(p.lane?[p.lane.left,p.lane.y]:map.points[p.i]);
    }
    const bubbleLift=p=>p.type==='friend'&&p.i===0?41:0;
    function tap(u,v){
      const a=u/SCALE+cameraX,b=v/SCALE+cameraY;
      const other=past.find(q=>Math.abs(q.x-a)<11&&b>=q.y-29&&b<=q.y+4);
      if(other){stop();warn(other);return;}
      const pupil=classmates.find(q=>!roster().includes(q.id)&&Math.abs(q.x-a)<12&&b>=q.y-31&&b<=q.y+4);
      // Only a nearby point responds to an interaction. Tapping the ground
      // walks a straight line. There is no pathfinder around walls or guards.
      for(const p of points()){
        const [tx,ty]=spot(p),height=Math.max(43,bubbleLift(p)+24);
        const target=pupil?pupil.i===p.i:Math.abs(tx-a)<16&&b>=ty-height&&b<=ty+7;
        if(!target)continue;
        if(dist(x,y,tx,ty)<=(p.type==='boss'?31:20)&&clear(x,y,tx,ty)){
          stop();face=facing(tx-x,ty-y);
          if(p.type==='enemy')busy.add(p.i);
          trigger(p.i);return;
        }
        stop();path=[[tx,ty]];return;
      }
      stop();
      const dx=u<14-side?-1:u>width-side-14?1:0,dy=v<14-pad?-1:v>H+pad-14?1:0;
      if(dx||dy)return direction(dx,dy);
      path=[[a,b]];
    }
    // If the player just missed an aisle, ease sideways at walking speed.
    // Both legs of the turn must fit. A tap also needs a clear line onward
    // to its destination, so it cannot drift along a wall looking for a door.
    function sidestep(dx,dy,n,dest){
      const horizontal=Math.abs(dx)>Math.abs(dy);
      for(let gap=1;gap<=6;gap++)for(const sign of [1,-1]){
        const a=x+(horizontal?0:sign*gap),b=y+(horizontal?sign*gap:0);
        if(!free(a+dx,b+dy)||!clear(x,y,a,b))continue;
        if(!clear(a,b,...(dest||[a+dx,b+dy])))continue;
        if(dest)path.unshift([a,b]);
        return [x+(a-x)*n/gap,y+(b-y)*n/gap];
      }
    }
    function advance(dt){
      moving=false;
      let remaining=clamp(dt,0,.12)*79;
      while(remaining>.001&&(held||path.length)){
        const dest=path[0],span=held?Infinity:dist(x,y,...dest);
        if(span<.01){path.shift();continue;}
        const dx=held?held[0]:(dest[0]-x)/span,dy=held?held[1]:(dest[1]-y)/span;
        const n=Math.min(remaining,span,.95);
        let u=x+n*dx,v=y+n*dy;
        face=facing(dx,dy);
        if(!clear(x,y,u,v)){
          // A diagonal against a locker slides along it, never through it.
          if(held&&dx&&dy&&clear(x,y,u,y))v=y;
          else if(held&&dx&&dy&&clear(x,y,x,v))u=x;
          else{
            const turn=sidestep(dx,dy,n,dest);
            if(!turn){path=[];break;}
            [u,v]=turn;
          }
        }
        // A younger self is a moving obstruction, never a combat target.
        // Let the player back out if a legacy save is already inside the radius.
        const other=past.find(q=>dist(u,v,q.x,q.y)<16&&dist(u,v,q.x,q.y)<dist(x,y,q.x,q.y));
        if(other){warn(other);path=[];break;}
        arriving=false;place(u,v);moving=true;remaining-=n;
        if(span<=n)path.shift();
      }
    }
    function updatePatrols(list){
      for(const p of list){
        if(p.type!=='enemy')continue;
        if(p.lane){
          const {left,right,y,speed}=p.lane,len=right-left;
          const pos=(clock*speed+(p.i%4)*len/2)%(len*2);
          patrols.set(p.i,[left+Math.min(pos,2*len-pos),y,pos<len?'right':'left']);
          continue;
        }
        const [a,b]=map.points[p.i];
        const [u,v]=spot(p);

        const phi=clock*.86+p.i*2;
        const tx=a+round(18*sin(phi)),ty=b+round(7*sin(2*phi));
        if(clear(a,b,tx,ty)&&clear(u,v,tx,ty))patrols.set(p.i,[tx,ty,cos(phi)>0?'right':'left']);
        else patrols.set(p.i,[a,b]);
      }
    }
    function interact(list,playing){
      let closest=null,action=null,min=Infinity;
      for(const p of list){
        const [u,v]=spot(p),n=dist(x,y,u,v);
        if(n>24)busy.delete(p.i);
        if(n>(p.type==='boss'?31:20)||!clear(x,y,u,v))continue;
        if(n<min){min=n;closest=p.i;}
        if(!action&&p.type==='enemy'&&n<(p.mounted?13:11)&&!p.locked&&!busy.has(p.i)&&moving&&(!roam||roam()))action=p;
      }
      if(closest!==near){near=closest;nearby(near);}
      if(!playing)return;
      if(action){
        const [a,b]=spot(action);
        face=facing(a-x,b-y);stop();
        busy.add(action.i);trigger(action.i);
      }
    }
    function engage(i){
      if(i==null)return;
      busy.add(i);stop();trigger(i);
    }
    function partyAt(dt){
      const party=roster();
      if(index===5)return (party.includes('yhwh')?[...friends,['yhwh',283,173]]:friends).map(([id,u,v])=>({id,x:u,y:v,face:u<230?'right':'left'}));
      if(arriving){
        const layout=index===1?arrival:pairs;
        companions=party.map(id=>{
          const [dx,dy]=layout[id]||pairs[id];
          return {id,x:x+dx,y:y+dy,face:index===1?'up':facing(-dx,-dy)};
        });
        return companions.slice();
      }
      const actors=[];
      let offset=0;
      for(let j=0;j<party.length;j++){
        const id=party[j],old=companions[j];
        for(let gap=1;gap>.001&&offset<trail.length-1;){
          const dir=trail[offset++][2],northSouth=dir==='up'||dir==='down';
          gap-=1/(northSouth?12:19);
        }
        const [u,v,dir]=trail[offset];
        let a=u,b=v;
        // Small side steps make each face visible while walking north/south.
        const stagger=(j%2?1:-1)*13;
        const [tx,ty]=dir==='up'||dir==='down'?[u+stagger,v]:[u,v+stagger*.45];
        if(clear(u,v,tx,ty)){a=tx;b=ty;}
        else if(clear(u,v,2*u-tx,2*v-ty)){a=2*u-tx;b=2*v-ty;}
        // Fold back around the leader on an about-turn without stacking faces.
        const close=(px,py)=>dist(x,y,px,py)<18||actors.some(q=>dist(q.x,q.y,px,py)<17);
        if(close(a,b))for(const [da,db] of [[stagger,0],[-stagger,0],[0,18],[0,-18],[stagger,18],[-stagger,-18]]){
          if(!close(a+da,b+db)&&clear(a,b,a+da,b+db)){a+=da;b+=db;break;}
        }
        if(old&&clear(old.x,old.y,a,b)){
          const weight=clamp(dt*19,0,1);
          a=old.x+(a-old.x)*weight;b=old.y+(b-old.y)*weight;
        }
        actors.push({id,x:a,y:b,face:moving?dir:facing(x-a,y-b)});
      }
      // The paint pass adds props and sorts by depth. Keep the follower
      // array in roster order so each sprite eases from its own last position.
      companions=actors;return actors.slice();
    }
    function trailMarks(a,t){
      const {r,e}=a;
      if(!path.length)return;
      let u=x,v=y,gap=6+(t*23)%11;
      for(const [tx,ty] of path){
        const len=dist(u,v,tx,ty);
        for(;gap<len;gap+=11){
          const px=u+(tx-u)*gap/len,py=v+(ty-v)*gap/len;
          r(px-1,py,3,2,ink);r(px,py-1,2,2,cyan);
        }
        gap-=len;u=tx;v=ty;
      }
      e(u,v,6,3,deep);e(u,v,4,2,cyan);e(u,v,3,1,deep);
    }
    function flash(a,u,v,size,c){
      a.r(u-size,v,size*2+1,1,c);a.r(u,v-size,1,size*2+1,c);a.r(u,v,1,1,white);
    }
    function marker(a,p,t,u,v){
      const {r,e,f,line,box,d}=a;
      const bob=round(2*sin(t*3+p.i)),lock=p.locked,lit=lock?silver:gold;
      let height=27;
      e(u,v,10,3,'#21133277');
      if(p.type==='enemy'||p.type==='boss'){
        const isBoss=p.type==='boss';
        height=isBoss?47:p.mounted?56:p.lane?40:34;
        if(isBoss){
          for(let j=0;j<9;j++){
            const q=t*1.67+j*.698;
            r(u+cos(q)*18,v+sin(q)*5,3,1,lock?silver:pink);
          }
        }
        if(Number.isInteger(p.encounter))FarmSixBattle.foe(d,p.encounter,u,v,t,true,spot(p)[2]||'left',!isBoss&&(!p.lane||p.lane.speed>1));
        else flash(a,u,v-13,5,pink);
        if(!lock&&!isBoss&&!busy.has(p.i)&&(!roam||roam())&&dist(x,y,u,v)<39){
          box(u-2,v-height,5,8,pink,white);r(u-1,v-height+9,3,2,ink);r(u,v-height+9,1,1,white);
        }
      }else if(p.type==='patch'){
        height=16;
        flash(a,u+6,v-10+bob,2,gold);
      }else if(p.type==='chest'){
        height=19;
        box(u-10,v-12,21,13,bronze,orange);box(u-9,v-15,19,8,wine,orange);
        r(u-8,v-12,17,3,'#c84242');r(u-8,v-5,17,3,wine);
        for(const j of [-7,5]){
          r(u+j,v-14,3,13,bronze);r(u+j,v-13,2,11,gold);r(u+j,v-10,2,1,white);
        }
        r(u-9,v-8,19,1,ink);box(u-2,v-9,5,6,lit,white);r(u,v-6,1,2,bronze);
        if(bob>0)flash(a,u+7,v-14,bob,white);
      }else if(p.type==='gate'){
        height=39;
        for(const [rad,c] of [[14,ink],[13,lock?slate:cyan],[11,deep],[9,ink]]){
          e(u,v-17,rad,rad+3,c);
        }
        for(let j=0;j<12;j++){
          const q=t*1.3+j*.524;
          r(u+cos(q)*12,v-17+sin(q)*15,2,2,lock?silver:white);
        }
        if(!lock)for(const k of [-2,3]){
          line(u-5,v-16+k,u,v-21+k,cyan,2);line(u,v-21+k,u+5,v-16+k,cyan,2);
        }
      }else if(p.type==='friend'){
        if(p.i===0){v-=bubbleLift(p);height=22;}
        const y=v-14+bob;
        box(u-8,y-5,17,10,white,white);r(u-3,y+4,4,3,ink);r(u-3,y+3,3,2,white);
        for(const j of [-5,-1,3])r(u+j,y-1,2,2,deep);
      }else{
        const y=v-15+bob;
        e(u,v,6,2,lock?slate:bronze);e(u,v,4,1,lit);
        e(u,y,10,11,lock?'#78488144':'#ff943537');e(u,y,7,8,'#ffde6150');
        f([[u,y-10],[u+7,y],[u,y+10],[u-7,y]],ink);
        f([[u,y-8],[u+5,y],[u,y+8],[u-5,y]],lock?slate:orange);
        f([[u,y-8],[u+5,y],[u,y+2],[u-5,y]],lit);
        f([[u,y-7],[u,y+1],[u-4,y]],white);
        if(!lock)for(const j of [0,Math.PI]){
          const q=t*2.1+j;
          flash(a,u+round(9*cos(q)),y+round(7*sin(q)),1+Number(sin(q)>.5),lit);
        }
      }
      if(lock){
        const y=v-height+6;
        box(u-3,y-6,7,7,deep,silver);box(u-5,y-2,11,8,slate,silver);
        r(u-1,y+1,3,2,white);r(u,y+3,1,1,white);
      }
      if(near===p.i){
        const y=v-height-7+bob;
        f([[u-6,y],[u+7,y],[u,y+8]],ink);f([[u-4,y+1],[u+5,y+1],[u,y+6]],cyan);
      }
    }
    function paint(d,t,dt,speaker,lights,list,playing,visitor){
      d.save();d.imageSmoothingEnabled=false;
      pad=(d.canvas.height-H)/2;side=d.canvas.sixLeft||0;width=d.canvas.width;camera();
      if(width>map.w*SCALE||d.canvas.height>map.h*SCALE){
        d.fillStyle=ink;d.fillRect(-side,-pad,width,d.canvas.height);
      }
      d.beginPath();d.rect(-side,-pad,width,H+pad*2);d.clip();d.scale(SCALE,SCALE);d.translate(-cameraX,-cameraY);
      map.draw(d,t,lights);
      const a=FarmPlacesArt.kit(d.canvas);
      if(playing)trailMarks(a,t);
      const actors=partyAt(dt);
      if(visitor)actors.push({...visitor,x:x+pairs[visitor.id][0]+visitor.offset,y:y+pairs[visitor.id][1]});
      const who=!playing&&classmates.find(q=>q.id===speaker||q.i===near);
      actors.push({id:leader,x,y,face:who?facing(who.x-x,who.y-y):face});
      for(const pupil of classmates)if(!roster().includes(pupil.id))actors.push({...pupil,standing:true});
      for(const other of past)actors.push({...other,face:other.speed>0?'right':'left',young:true,walking:true});
      teens.forEach(([u,v],i)=>actors.push({id:i?'jarrod':'jason',young:true,x:u,y:v,face:i?'left':'right'}));
      for(const p of list){
        if(p.type==='talk'||!playing&&p.type==='memory')continue;
        const [u,v]=spot(p);
        if(u>cameraX-side/SCALE-36&&u<cameraX+(width-side)/SCALE+36&&v>=cameraY-pad/SCALE-10&&v<cameraY+(H+pad)/SCALE+54)actors.push({p,x:u,y:v});
      }
      actors.sort((a,b)=>a.y-b.y);
      for(const actor of actors){
        const {id,x:u,y:v,p,young}=actor;
        if(p){marker(a,p,t,u,v);continue;}
        const speaking=speaker===(young?'young':'')+id;
        let pose=speaking?'talk':'idle';
        if(playing&&actor.walking)pose='walk';
        else if(playing&&moving&&!young&&!actor.standing&&(index!==5||id==='jason'))pose='walk';
        else if(id==='jarrod'&&!area?.leader&&!young&&!speaking&&index!==5&&t%11<.85)pose='cough';
        const look=(id==='mandi'||id==='judy'||index===3&&(young||actor.standing))?'high':young?'teen':id==='yhwh'?'cloud':'plain';
        FarmSixArt.draw(d,id,u,v,actor.time??t,{look,pose:actor.pose||pose,face:speaking?'down':actor.face});
        if(speaking||id===leader&&!young&&playing){
          const py=round(v)-(id==='luna'?32:young?34:actor.pose==='excited'?46:40)+round(sin(t*5));
          a.f([[u-5,py],[u+6,py],[u,py+7]],ink);
          a.f([[u-3,py+1],[u+4,py+1],[u,py+5]],speaking?white:gold);
        }
      }
      d.restore();
      if(playing&&clock<warnUntil){
        d.save();d.font='19px "Ancestral Pixel", monospace';d.textAlign='center';
        const top=10-pad;
        d.fillStyle=ink;d.fillRect(27,top,298,28);
        d.fillStyle=pink;d.fillRect(27,top,3,28);d.fillRect(322,top,3,28);
        d.fillStyle=white;d.fillText(warning,176,top+19,279);
        d.restore();
      }
    }
    function draw(d,t,dt=0,playing=true,speaker='',lights=0,visitor){
      const list=points();
      if(playing){
        clock+=Math.min(dt,.12);
        movePast(Math.min(dt,.12));updatePatrols(list);advance(dt);
      }else moving=false;
      interact(list,playing);
      paint(d,t,dt,speaker,lights,list,playing,visitor);
    }
    // Hold the field camera through an encounter. Keep the campus under
    // the party and hide navigation markers while the player picks moves.
    function backdrop(d,t){
      pad=(d.canvas.height-H)/2;side=d.canvas.sixLeft||0;width=d.canvas.width;camera();
      if(width>map.w*SCALE||d.canvas.height>map.h*SCALE){
        d.fillStyle=ink;d.fillRect(-side,-pad,width,d.canvas.height);
      }
      d.save();d.scale(SCALE,SCALE);d.translate(-cameraX,-cameraY);
      map.draw(d,t);d.restore();
    }
    function overview(d,t,target){
      const h=d.canvas.height,top=(216-h)/2;
      const zoom=Math.min(338/map.w,(h-20)/map.h);
      const left=(352-zoom*map.w)/2,up=108-zoom*map.h/2;
      d.save();d.fillStyle=ink;d.fillRect(-(d.canvas.sixLeft||0),top,d.canvas.width,h);
      d.translate(left,up);d.scale(zoom,zoom);map.draw(d,t);
      d.restore();
      const dot=(u,v,c,r)=>{
        const cx=round(left+zoom*u),cy=round(up+zoom*v);
        d.fillStyle=ink;d.fillRect(cx-r-1,cy-r-1,2*r+3,2*r+3);
        d.fillStyle=c;d.fillRect(cx-r,cy-r,r*2+1,r*2+1);
      };
      for(const p of points()){
        if(p.type==='chest')continue;
        const [u,v]=spot(p);
        dot(u,v,p.i===target?gold:p.type==='enemy'?pink:white,p.i===target?4:2);
      }
      dot(x,y,cyan,round(4+sin(t*6)));
    }
    place(x,y);
    return {draw,backdrop,overview,engage,replant,refresh,tap,direction,step,stop,moveTo,position:()=>[round(x),round(y)]};
  }
  return {create,view,arrival,routes,doubles,scale:SCALE};
})();
