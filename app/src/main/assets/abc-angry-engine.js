/* Stage coordinates in pixels, seconds, and radians. The deck is y=0.
   Matter uses units per 60 Hz frame for its public velocity setters. */
'use strict';
window.AngryStage=(()=>{
  const {Engine,Bodies,Body,Composite,Events}=Matter;
  const start={x:144,y:-128},gravity=1200,dt=1/120,reach=1120,spring=11,radius=27;
  const [RM,JIN,SUGA,HOPE,JIMIN,V,JK]=[0,1,2,3,4,5,6];
  // Each tower is [center, bottom-to-top floors, rooftop]. A floor can
  // specify its two supports, the lintel and what's inside the bay.
  const W='wood',G='glass',S='stone',A='speaker';
  const levels=[
    ['Mic check',1,[594,[W,G],JK],[448,[G],A],[731,[],A]],
    ['Mint condition',1,[510,[G],RM],[650,[W],RM],[366,[],A]],
    ['Ghost light',2,[440,[],JIN],[610,[[G,W,S,JIN],G],A],[753,[],A]],
    ['Double feature',2,[442,[[G,S,W]],SUGA],[580,[W],A],[719,[G,G],JIN]],
    ['Sound check',2,[412,[W],A],[563,[[W,G,W,HOPE]],HOPE],[733,[],HOPE]],
    ['High notes',2,[391,[],JIMIN],[537,[G],A],[686,[[G,S,W],W,G],JIMIN]],
    ['Coffee break',3,[425,[G],V],[574,[[W,S,W,JK]],A],[721,[[G,W,S],G],V]],
    ['Midnight snack',3,[426,[JK],null],[710,[JK],null],[568,[[G,G,S]],'bridge']],
    ['Stage fright',4,[410,[HOPE],JIN],[560,[[G,S,W],G],SUGA],[712,[[W,G,S,HOPE],W],SUGA]],
    ['The drop',4,[430,[G],JIMIN],[576,[V,[W,G,S],JK],JIMIN],[722,[G],V]],
    ['Backstage',5,[390,[[G,W,W,SUGA]],A],[535,[W,JIN],RM],[684,[V,[G,S,W,HOPE]],A]],
    ['Seven solos',7,[405,[JIMIN,[G,W,W,RM]],V],[555,[JIN],JK],[705,[[W,S,W,HOPE],G],SUGA]],
    ['Stereo',2,[386,[[G,W,W,JIN]],V],[525,[],A],[664,[[W,G,W,JK]],HOPE]],
    ['Front row',2,[321,[],JIMIN],[417,[],A],[532,[[G,G,S,HOPE],W],JIN],[647,[],A],[743,[],SUGA]],
    ['Night shift',2,[310,[],JK],[443,[[S,G,W,HOPE]],null],[582,[[G,G,S,A]],'bridge'],[721,[[G,S,W,SUGA]],null]],
    ['Silent disco',2,[361,[[S,G,W,JIN]],A],[537,[G,[S,W,G,JIMIN]],HOPE],[713,[[W,G,S,RM]],A]],
    ['Skybridge',2,[393,[JIN,[W,G,W,JK]],null],[536,[G,[G,G,W,A]],'bridge'],[679,[SUGA,[G,W,W,V]],null]],
    ['Bass drop',2,[364,[[G,G,S],JIN],A],[536,[[W,S,W,V]],JK],[708,[[W,G,S,A],[G,W,W,HOPE]],RM]],
    ['Trapdoor',3,[379,[[W,G,S,A]],JIMIN],[541,[[G,W,W,SUGA],G],V],[703,[],JK]],
    ['Headliner',3,[339,[],JIMIN],[475,[[W,S,G,A],JIN],JK],[620,[[S,W,G,RM],[G,G,S,V]],SUGA],[753,[],HOPE]],
    ['Blackout',3,[358,[[G,S,W,HOPE],G],V],[538,[[W,G,S,JK],[G,W,W,SUGA]],A],[718,[[S,G,W,RM],G],JIMIN]],
    ['B-sides',4,[350,[[W,G,S,JIN],G],SUGA],[531,[W],A],[712,[[G,W,S,JIN],G],SUGA]],
    ['Key change',4,[357,[[G,S,W,JK],G],SUGA],[544,[],V],[716,[[S,G,W,JIMIN],W],JIN]],
    ['Curtain call',4,[345,[[G,W,S,JIN],G],SUGA],[530,[[W,G,W,RM],[W,W,S,V]],HOPE],[715,[[W,S,G,JIMIN],W],JK]]
  ];
  // density, friction, restitution, energy required to fracture
  const materials={
    glass:[.00095,.42,.09,29500],wood:[.00135,.68,.16,104000],
    stone:[.0036,.78,.045,560000],speaker:[.0012,.58,.09,48000],
    target:[.00105,.55,.22,0]
  };
  function limit(x,y){
    const k=Math.min(1,reach/Math.hypot(x,y));
    return {x:x*k,y:y*k};
  }
  function aim(point){
    const x=Math.max(60,point.x-start.x),y=point.y-start.y;
    const t=.42+x/1240;
    return limit(x/t,y/t-gravity*(t+dt)/2);
  }
  const at=(v,t)=>({x:start.x+v.x*t,y:start.y+v.y*t+gravity*t*(t+dt)/2});
  const pouch=(v,t=0)=>{
    const k=Math.cos(Math.min(Math.PI/2,t*spring))/spring;
    return {x:start.x-v.x*k,y:start.y-v.y*k};
  };
  // The circular shot touches a rotated rectangle when its nearest point
  // is a radius away. Used only for the guide. Matter decides actual hits.
  function clearance(b,p){
    const x=p.x-b.position.x,y=p.y-b.position.y,c=Math.cos(b.angle),s=Math.sin(b.angle);
    return Math.hypot(Math.max(0,Math.abs(x*c+y*s)-b.w/2),Math.max(0,Math.abs(y*c-x*s)-b.h/2));
  }
  function guide(v,items){
    const dots=[];
    for(let step=1;step<=260;step++){
      const p=at(v,step*dt);
      if(p.x>830||p.y>=-radius||items.some(b=>clearance(b,p)<=radius)){
        dots.push({...p,end:true});break;
      }
      if(step%5===0)dots.push(p);
    }
    return dots;
  }

  // Read pre-solve displacement at the contact, including the velocity
  // of a rotating beam's tip. Tangential motion doesn't crush material.
  function impact({bodyA:a,bodyB:b,normal:n,supports,supportCount}){
    const p=supportCount===2?{x:(supports[0].x+supports[1].x)/2,y:(supports[0].y+supports[1].y)/2}:supports[0];
    const arm=body=>(p.x-body.position.x)*n.y-(p.y-body.position.y)*n.x;
    const speed=(body,r)=>((body.position.x-body.positionPrev.x)*n.x+
      (body.position.y-body.positionPrev.y)*n.y+(body.angle-body.anglePrev)*r)/dt;
    const ra=arm(a),rb=arm(b),closing=Math.max(0,speed(b,rb)-speed(a,ra));
    const inverse=a.inverseMass+b.inverseMass+ra*ra*a.inverseInertia+rb*rb*b.inverseInertia;
    return {a,b,x:p.x,y:p.y,closing,energy:.5*closing*closing/inverse};
  }
  // A concert match doubles the reach against copies of the same prop.
  // Other targets and the tower still take the ordinary pressure wave.
  const targetRange=180;
  const hitsNeeded=(target,member)=>target.member===member||target.wear?1:2;
  function create(index,fx=()=>{},roster){
    const engine=Engine.create({positionIterations:12,velocityIterations:9});
    engine.gravity.scale=gravity/1e6;
    const world=engine.world,items=[],hits=[],waves=[];
    let ball,age=0,burst=false,shots=0,quiet=0,hit=false,velocity,contact=false,rest=0,cleared=0;
    function add(body){Composite.add(world,body);return body;}
    function wall(x,y,w,h,mask){
      add(Bodies.rectangle(x,y,w,h,{isStatic:true,friction:.66,label:'wall',collisionFilter:{mask}}));
    }
    wall(400,45,2200,90,3);
    // Side curtains keep the prizes on stage. Missed notes fly past them.
    wall(245,-500,50,1100,1);wall(814,-500,50,1100,1);
    function piece(x,y,w,h,kind,id){
      const [density,friction,restitution]=materials[kind];
      const body=add(Bodies.rectangle(x,y,w,h,{label:kind,friction,density,frictionAir:.004,
        frictionStatic:1.15,restitution,slop:.025}));
      items.push(Object.assign(body,{w,h,member:id,wear:0}));
      return body;
    }
    function prize(x,y,id){
      if(id===A)piece(x,-y-31,54,62,A);
      else piece(x,-y-29,58,58,'target',roster?.[id]??id);
    }
    for(const [x,floors,roof] of levels[index].slice(2)){
      let base=0;
      for(const bay of floors){
        const [left,right,beam,inside]=Array.isArray(bay)?bay:
          typeof bay==='number'?[W,W,W,bay]:[bay,bay,bay];
        piece(x-49,-base-36,23,72,left);piece(x+49,-base-36,23,72,right);
        if(inside!=null)prize(x,base,inside);
        piece(x,-base-82,134,20,beam);base+=92;
      }
      if(roof==='bridge'){
        piece(x,-base-10,336,20,W);
        prize(x-72,base+20,RM);prize(x+72,base+20,RM);
        prize(x,base+20,A);
      }else if(roof!=null)prize(x,base,roof);
    }
    const targets=()=>items.filter(item=>item.label==='target');
    function remove(item){
      items.splice(items.indexOf(item),1);
      Composite.remove(world,item);
    }
    // Fracture after the solver has distributed momentum. Each piece keeps
    // the velocity at its own center and can knock the next support down.
    function split(b){
      const tall=b.h>b.w,span=Math.max(b.w,b.h),axis=b.angle+(tall?Math.PI/2:0);
      const vx=Math.cos(axis),vy=Math.sin(axis);
      for(const sign of [-1,1]){
        const dx=sign*span*.26*vx,dy=sign*span*.26*vy;
        const f=piece(b.position.x+dx,b.position.y+dy,tall?b.w:span*.46,tall?span*.46:b.h,b.label);
        f.life=1.15;f.wear=.55;
        Body.setAngle(f,b.angle);
        Body.setVelocity(f,{x:b.velocity.x-b.angularVelocity*dy+sign*vx*.3,
          y:b.velocity.y+b.angularVelocity*dx+sign*vy*.3});
        Body.setAngularVelocity(f,b.angularVelocity);
      }
    }
    // A pressure front travels outwards. Resonant targets answer one
    // another, but nearby scenery takes a mass-dependent impulse and torque.
    function wave(kind,p,range,strength,member=ball.member){
      const smash=kind==='target'&&!roster&&member===ball.member;
      const reach=smash?range*2:range;
      waves.push({x:p.x,y:p.y,range,reach,strength,r:0,touched:new Set()});
      fx(kind,p,member,{range:reach,smash});
    }
    function breakItem(b){
      remove(b);
      if(b.label==='target'){
        hit=true;cleared=age;wave('target',b.position,targetRange,420,b.member);
      }else if(b.label===A)wave(A,b.position,210,1650);
      else{
        fx(b.label,b.position,undefined,{vx:b.velocity.x*60,vy:b.velocity.y*60,fragment:!!b.life});
        if(!b.life&&b.label!==G&&items.length<42)split(b);
      }
    }
    function strikeTarget(b){
      // A pulse, falling beam and landing from one launch count as one hit.
      // Family Fling only lets the matching player hit a target at all.
      if(b.lastHit===shots)return;
      b.lastHit=shots;
      if(!roster&&hitsNeeded(b,ball.member)===2){
        b.wear=.5;
        fx('crack',b.position,b.member);
      }else breakItem(b);
    }
    function strain(b,energy){
      if(b.label==='target'||!materials[b.label])return;
      const fraction=energy/materials[b.label][3];
      if(fraction<.055)return;
      b.wear+=fraction;
      if(b.wear>=1)breakItem(b);
    }
    function propagate(){
      for(let i=waves.length-1;i>=0;i--){
        const w=waves[i];
        w.r+=dt*990;
        for(const b of items.slice()){
          if(w.touched.has(b))continue;
          const dx=b.position.x-w.x,dy=b.position.y-w.y,d=Math.max(1,Math.hypot(dx,dy));
          const match=b.label==='target'&&b.member===ball.member;
          const range=match?w.reach:w.range;
          if(d>w.r||d>=range)continue;
          w.touched.add(b);
          const power=1-d/range;
          if(b.label==='target'&&(!roster||match)&&power>.16){
            strikeTarget(b);
            if(!items.includes(b))continue;
          }
          const impulse=w.strength*power,delta=Math.min(620,impulse*b.inverseMass)/60;
          const x=dx/d*delta,y=dy/d*delta;
          Body.setVelocity(b,{x:b.velocity.x+x,y:b.velocity.y+y});
          // The pressure acts on the near face, not always the center.
          const c=Math.cos(b.angle),s=Math.sin(b.angle);
          const u=dx*c+dy*s,v=dy*c-dx*s;
          const lever=(Math.abs(u)*b.h>Math.abs(v)*b.w?-Math.sign(u)*b.w*v:Math.sign(v)*b.h*u)/(2*d);
          Body.setAngularVelocity(b,b.angularVelocity+lever*impulse*b.inverseInertia/60);
          strain(b,.5*impulse*impulse*b.inverseMass);
        }
        if(w.r>=w.reach)waves.splice(i,1);
      }
    }
    Events.on(engine,'collisionStart',({pairs})=>{
      for(const pair of pairs){
        const h=impact(pair.collision);
        if(h.a===ball||h.b===ball)contact=true;
        if(h.closing>65)hits.push(h);
      }
    });
    function resolveHits(){
      for(const h of hits){
        const {a,b,energy,closing}=h;
        if(energy>5000)fx(a===ball||b===ball?'bounce':'thud',h,undefined,{strength:Math.min(1,closing/720)});
        for(const item of [a,b]){
          if(!items.includes(item))continue;
          if(item.label!=='target'){strain(item,energy);continue;}
          const direct=a===ball||b===ball;
          if(!roster||item.member===ball.member){
            if(direct||energy>66500)strikeTarget(item);
          }else if(direct)fx('wrong',item.position,item.member);
        }
      }
      hits.length=0;
    }
    function launch(id,v){
      if(ball||!targets().length)return false;
      velocity=limit(v.x,v.y);
      const p=pouch(velocity);
      ball=Bodies.circle(p.x,p.y,radius,{frictionAir:0,friction:.34,restitution:.36,
        label:'note',density:.003,collisionFilter:{category:2}},32);
      ball.member=id;ball.pulling=true;
      shots++;age=quiet=rest=0;contact=burst=hit=false;
      return true;
    }
    function amplify(){
      if(!ball||burst||ball.pulling||ball.retired)return false;
      burst=true;
      wave('pulse',ball.position,164,1290);
      return true;
    }
    function tick(){
      if(!ball)return;
      age+=dt;
      if(ball.pulling){
        Body.setPosition(ball,pouch(velocity,age));
        if(age*spring>=Math.PI/2){
          ball.pulling=false;add(ball);
          Body.setVelocity(ball,{x:velocity.x/60,y:velocity.y/60});
          Body.setAngularVelocity(ball,velocity.x/18000);
        }
        return;
      }
      propagate();
      Engine.update(engine,dt*1000);
      resolveHits();
      for(let i=items.length-1;i>=0;i--){
        const b=items[i];
        if(b.life!=null&&(b.life-=dt)<=0)remove(b);
      }
      const p=ball.position;
      rest=contact&&ball.speed<.8?rest+dt:0;
      if(!ball.retired&&(p.x>845||p.x< -40||rest>.18||age>3)){
        Composite.remove(world,ball);ball.retired=true;
      }
      // Let load-bearing fragments fall away and wait for the last moving
      // structure. Victory needs only the short tail of the final impact.
      const still=items.every(b=>!b.life&&b.speed<.32&&Math.abs(b.angularVelocity)<.013);
      quiet=ball.retired&&!waves.length&&still?quiet+dt:0;
      if(age>6||(!targets().length?age-cleared>.82:quiet>.16)){
        if(!ball.retired)Composite.remove(world,ball);
        ball=null;
        fx(hit?'hit':'miss',p);
      }
    }
    return {items,targets,launch,amplify,tick,get ball(){return ball;},get shots(){return shots;},
      get contact(){return contact;},get age(){return age;},get amplified(){return burst;}};
  }
  return {levels,start,aim,at,limit,dt,create,pouch,guide,spring,reach,radius,hitsNeeded};
})();
