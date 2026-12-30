/* The room, party and patrols share the same foot coordinates. A route can
   start from any saved pixel. Followers retrace the walked line around walls. */
'use strict';
window.FarmSixWalk=(()=>{
  const W=352,H=216,SCALE=2,round=Math.round,sin=Math.sin,cos=Math.cos;
  const ink='#19162d',wine='#702e49',pink='#ff6585',bronze='#9e5237',orange='#e99547',
    gold='#ffd357',white='#fff8d6',slate='#556086',silver='#acb8d3',cyan='#6efbea',deep='#19436a';
  const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
  const clamp=(x,min,max)=>Math.max(min,Math.min(x,max));
  const dist=(x,y,u,v)=>Math.hypot(u-x,v-y);
  const facing=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';
  // One world pixel spans two canvas pixels, as in the bedroom and combat.
  // Keep the camera aligned to whole sprite pixels all the way through the gate.
  function view(map,x,y,pad=0){
    return {left:clamp(round(x-W/(2*SCALE)),0,map.w-W/SCALE),
      top:clamp(round(y-68),pad/SCALE,map.h-(H+pad)/SCALE),scale:SCALE};
  }
  // Last frame of the portal walk. The other entrances are a narrow
  // auditorium aisle, the dock and the hall, with room to stand in pairs.
  const arrival={jason:[0,0],jarrod:[-24,4],mei:[23,12],ramya:[-46,12],luna:[45,7]};
  const pairs={jarrod:[-22,20],ramya:[-22,-14],mei:[22,-14],luna:[22,18],gpt:[41,9],yhwh:[-42,3]};
  const young={2:[[332,233],[366,232]]};
  const friends=[['ramya',191,147],['mei',208,161],['jarrod',221,133],['luna',241,136],['gpt',267,150]];

  function create({index,x,y,points,trigger,nearby,cast,encounter}){
    const map=FarmSixPlaces.get(index),teens=young[index]||[],classmates=map.classmates||[];
    const roster=()=>cast?cast().filter(id=>id!=='jason'):['ramya','mei','luna','jarrod'];
    const busy=new Set(),patrols=new Map(),floor=new Int8Array(map.w*map.h);
    let pad=0,cameraX=0,cameraY=0,face='up',held=null,selected=null,path=[],near=null,clock=0,moving=false;
    let trail=[],companions=[];
    let arriving=x===map.spawn[0]&&y===map.spawn[1];
    // Count actual distance, so a slow phone, a menu or a blocked path never
    // rolls extra encounters. Guided walks are handled separately on arrival.
    const roaming=encounter&&index>=1&&index<=3;
    let untilEncounter=roaming?210+Math.random()*180:Infinity,lastEncounter;
    function free(u,v){
      u=round(u);v=round(v);
      if(!(u>=0&&u<map.w&&v>=0&&v<map.h))return false;
      const cell=u+v*map.w;
      if(!floor[cell]){
        const blocked=!map.walk(u,v)||teens.some(([a,b])=>(a-u)**2+(b-v)**2<17**2)
          ||classmates.some(q=>(q.x-u)**2+(q.y-v)**2<10**2)
          ||index===5&&friends.some(([,a,b])=>(a-u)**2+(b-v)**2<10**2);
        floor[cell]=blocked?-1:1;
      }
      return floor[cell]>0;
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
      ({left:cameraX,top:cameraY}=view(map,x,index===5?y-27:y,pad));
    }
    // A four-pixel flood, then visibility shortcuts. Blocked ground taps
    // resolve to the closest reachable floor, even across a split doorway.
    function route(tx,ty){
      if(clear(x,y,tx,ty))return [[tx,ty]];
      const step=4,w=Math.ceil(map.w/step),h=Math.ceil(map.h/step);
      const sx=Math.floor(x/step),sy=Math.floor(y/step),ox=x-sx*step,oy=y-sy*step;
      const prev=new Int32Array(w*h).fill(-2),queue=new Int32Array(w*h);
      const start=sx+sy*w;
      let best=start,cost=Infinity,first=0,last=1;
      prev[start]=-1;queue[0]=start;
      const offsets=[-1,1,-w,w,-w-1,-w+1,w-1,w+1];
      while(first<last){
        const j=queue[first++],a=ox+(j%w)*step,b=oy+Math.floor(j/w)*step;
        const value=(tx-a)**2+(ty-b)**2;
        if(value<cost){cost=value;best=j;}
        if(cost<=8)break;
        for(const off of offsets){
          const k=j+off;
          if(prev[k]!==-2)continue;
          const u=ox+(k%w)*step,v=oy+Math.floor(k/w)*step;
          if(!free(u,v)){prev[k]=-3;continue;}
          if(Math.abs(k%w-j%w)>1||!clear(a,b,u,v))continue;
          prev[k]=j;queue[last++]=k;
        }
      }
      const reversed=[];
      for(let j=best;j!==start;j=prev[j])reversed.push([ox+(j%w)*step,oy+Math.floor(j/w)*step]);
      const result=[];
      let a=x,b=y;
      for(let i=reversed.length-1;i>=0;){
        let j=i;
        while(j>0&&clear(a,b,...reversed[j-1]))j--;
        [a,b]=reversed[j];result.push([a,b]);i=j-1;
      }
      if(free(tx,ty)&&clear(a,b,tx,ty))result.push([tx,ty]);
      return result;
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
    function stop(){held=null;selected=null;path=[];moving=false;}
    function direction(dir){
      if(!Object.hasOwn(dirs,dir)){held=null;return;}
      selected=null;path=[];held=face=dir;
    }
    function spot(p){
      return patrols.get(p.i)||map.points[p.i];
    }
    function go(i){
      const p=points().find(q=>q.i===i);
      if(!p)return;
      stop();selected=i;path=route(...spot(p));
    }
    function tap(u,v){
      u=u/SCALE+cameraX;v=v/SCALE+cameraY;
      const pupil=classmates.find(q=>Math.abs(q.x-u)<12&&v>=q.y-31&&v<=q.y+4);
      if(pupil&&points().some(p=>p.i===pupil.i))return go(pupil.i);
      let best=null,min=Infinity;
      for(const p of points()){
        const [a,b]=spot(p);
        const dy=p.type==='friend'&&p.i===0?63:p.type==='boss'?48:p.type==='enemy'||p.type==='gate'?34:26;
        if(Math.abs(a-u)>16||v<b-dy||v>b+8)continue;
        const n=dist(u,v,a,b-dy*.35);
        if(n<min){best=p;min=n;}
      }
      if(best)return go(best.i);
      if(index===5&&points().some(p=>p.i===0)&&friends.some(([,a,b])=>Math.abs(a-u)<12&&v>=b-26&&v<=b+4))return go(0);
      if(teens.some(([a,b])=>Math.abs(a-u)<12&&v>=b-28&&v<=b+4)){
        const i=2;
        if(points().some(p=>p.i===i))return go(i);
      }
      stop();path=route(clamp(u,0,map.w-1),clamp(v,0,map.h-1));
    }
    function advance(dt){
      moving=false;
      let remaining=clamp(dt,0,.12)*89;
      while(remaining>.001&&(held||path.length)){
        const dest=path[0],span=held?Infinity:dist(x,y,...dest);
        if(span<.01){path.shift();continue;}
        const dx=held?dirs[held][0]:(dest[0]-x)/span,dy=held?dirs[held][1]:(dest[1]-y)/span;
        const n=Math.min(remaining,span,.95),u=x+n*dx,v=y+n*dy;
        face=held||facing(dx,dy);
        if(!free(u,v)){path=[];break;}
        arriving=false;place(u,v);moving=true;remaining-=n;
        if(roaming&&selected===null)untilEncounter-=n;
        if(span<=n)path.shift();
      }
    }
    function updatePatrols(list){
      for(const p of list){
        if(p.type!=='enemy')continue;
        const [a,b]=map.points[p.i];
        const [u,v]=spot(p);
        if(p.i===selected)continue;
        const phi=clock*.86+p.i*2;
        const tx=a+round(18*sin(phi)),ty=b+round(7*sin(2*phi));
        if(clear(a,b,tx,ty)&&clear(u,v,tx,ty))patrols.set(p.i,[tx,ty]);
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
        if(p.i===selected)action=p;
        else if(selected===null&&!action&&p.type==='enemy'&&n<12&&!p.locked&&!busy.has(p.i)&&moving)action=p;
      }
      if(closest!==near){near=closest;nearby(near);}
      if(!playing)return;
      if(action){
        const [a,b]=spot(action),guided=selected!==null;
        face=facing(a-x,b-y);stop();
        if(action.type==='enemy')busy.add(action.i);
        if(action.type==='enemy'||action.type==='boss')untilEncounter=Math.max(untilEncounter,210);
        trigger(action.i,guided);
      }else if(selected!==null&&!path.length)selected=null;
      else if(moving&&selected===null&&closest===null&&untilEncounter<=0){
        stop();
        untilEncounter=340+Math.random()*250;
        lastEncounter=FarmSixBattle.roaming(index,lastEncounter);
        encounter(lastEncounter);
      }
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
        height=isBoss?47:34;
        if(isBoss){
          for(let j=0;j<9;j++){
            const q=t*1.67+j*.698;
            r(u+cos(q)*18,v+sin(q)*5,3,1,lock?silver:pink);
          }
        }
        if(Number.isInteger(p.encounter))FarmSixBattle.foe(d,p.encounter,u,v,t);
        else flash(a,u,v-13,5,pink);
        if(!lock&&!isBoss&&dist(x,y,u,v)<39){
          box(u-2,v-height,5,8,pink,white);r(u-1,v-height+9,3,2,ink);r(u,v-height+9,1,1,white);
        }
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
        if(p.i===0){v-=41;height=22;}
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
      if(selected===p.i||near===p.i){
        const y=v-height-7+bob;
        f([[u-6,y],[u+7,y],[u,y+8]],ink);f([[u-4,y+1],[u+5,y+1],[u,y+6]],cyan);
      }
    }
    function paint(d,t,dt,speaker,lights,list,playing){
      d.save();d.imageSmoothingEnabled=false;
      pad=(d.canvas.height-H)/2;camera();
      d.beginPath();d.rect(0,-pad,W,H+pad*2);d.clip();d.scale(SCALE,SCALE);d.translate(-cameraX,-cameraY);
      map.draw(d,t,lights);
      const a=FarmPlacesArt.kit(d.canvas);
      if(playing)trailMarks(a,t);
      const actors=partyAt(dt);
      if(index===3&&!roster().includes('gpt')&&speaker==='gpt')actors.push({id:'gpt',x:x+pairs.gpt[0],y:y+pairs.gpt[1],face:'left'});
      const who=!playing&&classmates.find(q=>q.id===speaker||q.i===near);
      actors.push({id:'jason',x,y,face:who?facing(who.x-x,who.y-y):face});
      for(const pupil of classmates)actors.push({...pupil,standing:true});
      teens.forEach(([u,v],i)=>actors.push({id:i?'jarrod':'jason',young:true,x:u,y:v,face:i?'left':'right'}));
      for(const p of list){
        if(p.type==='talk'||!playing&&p.type==='memory')continue;
        const [u,v]=spot(p);
        if(u>cameraX-36&&u<cameraX+W/SCALE+36&&v>=cameraY-pad/SCALE-10&&v<cameraY+(H+pad)/SCALE+54)actors.push({p,x:u,y:v});
      }
      actors.sort((a,b)=>a.y-b.y);
      for(const actor of actors){
        const {id,x:u,y:v,p,young}=actor;
        if(p){marker(a,p,t,u,v);continue;}
        const speaking=speaker===(young?'young':'')+id;
        let pose=speaking?'talk':'idle';
        if(playing&&moving&&!young&&!actor.standing&&(index!==5||id==='jason'))pose='walk';
        else if(id==='jarrod'&&!young&&!speaking&&index!==5&&t%11<.85)pose='cough';
        const look=young?'teen':id==='yhwh'?'cloud':'plain';
        FarmSixArt.draw(d,id,u,v,t,{look,pose,face:speaking?'down':actor.face});
        if(speaking||id==='jason'&&!young&&playing){
          const py=round(v)-(id==='luna'?32:young?34:40)+round(sin(t*5));
          a.f([[u-5,py],[u+6,py],[u,py+7]],ink);
          a.f([[u-3,py+1],[u+4,py+1],[u,py+5]],speaking?white:gold);
        }
      }
      d.restore();
    }
    function draw(d,t,dt=0,playing=true,speaker='',lights=0){
      const list=points();
      if(playing){
        clock+=Math.min(dt,.12);
        updatePatrols(list);advance(dt);
      }else moving=false;
      interact(list,playing);
      paint(d,t,dt,speaker,lights,list,playing);
    }
    // Hold the field camera through an encounter. Keep the campus under
    // the party and hide navigation markers while the player picks moves.
    function backdrop(d,t){
      pad=(d.canvas.height-H)/2;camera();
      d.save();d.scale(SCALE,SCALE);d.translate(-cameraX,-cameraY);
      map.draw(d,t);d.restore();
    }
    place(x,y);
    return {draw,backdrop,go,tap,direction,stop,moveTo,position:()=>[round(x),round(y)]};
  }
  return {create,view,arrival,scale:SCALE};
})();
