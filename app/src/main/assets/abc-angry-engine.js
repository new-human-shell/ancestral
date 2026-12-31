/* The stage floor is y=0. Physics uses 800 logical units across on every device.
   Use the same fixed time step for a finger's dotted sight line and for flight. */
'use strict';
window.AngryStage=(()=>{
  const {Engine,Bodies,Body,Composite,Events}=Matter;
  const start={x:144,y:-128},gravity=1200,dt=1/120,reach=1120;
  const [RM,JIN,SUGA,HOPE,JIMIN,V,JK]=[0,1,2,3,4,5,6];
  // Each stack is [center, bottom-to-top floors, rooftop]. A number puts
  // a target between the pillars. Glass and speakers open shortcuts.
  const levels=[
    ['Mic check',1, [594,['wood','glass'],JK],[448,['wood'],'speaker'],[730,[],'speaker']],
    ['Mint condition',1,[510,['glass'],RM],[650,['wood'],RM]],
    ['Ghost light',2,[475,[],JIN],[635,[JIN,'glass'],'speaker']],
    ['Double feature',2,[475,['glass'],SUGA],[655,['wood'],JIN]],
    ['Sound check',2,[465,['wood'],'speaker'],[614,[HOPE],HOPE],[732,[],HOPE]],
    ['High notes',2,[412,[],JIMIN],[548,['wood'],'speaker'],[685,['glass','wood','glass'],JIMIN]],
    ['Coffee break',3,[435,['glass'],V],[585,[JK],'speaker'],[728,['wood','glass'],V]],
    ['Midnight snack',3,[426,[RM],JK],[570,['glass','glass'],RM],[715,[JK],'speaker']],
    ['Stage fright',4,[425,[HOPE],JIN],[567,['wood','glass'],SUGA],[709,[SUGA],HOPE]],
    ['The drop',4,[430,['glass'],JIMIN],[576,[V,'wood',JK],JIMIN],[722,['glass'],V]],
    ['Backstage',5,[390,[SUGA],'speaker'],[535,['wood',JIN],RM],[684,[V,HOPE],'speaker']],
    ['Seven solos',7,[405,[JIMIN,RM],V],[555,[JIN],JK],[705,[HOPE,'glass'],SUGA]]
  ];
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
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
  function create(index,fx=()=>{}){
    const engine=Engine.create({positionIterations:9,velocityIterations:7});
    engine.gravity.scale=gravity/1e6;
    const world=engine.world,items=[],damage=new Set();
    let ball,age=0,burst=false,shots=0,quiet=0,hit=false;
    function add(body){Composite.add(world,body);return body;}
    function wall(x,y,w,h,mask){
      add(Bodies.rectangle(x,y,w,h,{isStatic:true,label:'wall',collisionFilter:{mask}}));
    }
    wall(400,45,2200,90,3);
    // Side curtains keep the prizes on stage. Missed notes fly past them.
    wall(245,-500,50,1100,1);wall(814,-500,50,1100,1);
    function put(x,base,w,h,kind,id){
      const body=add(Bodies.rectangle(x,-base-h/2,w,h,{label:kind,friction:.65,
        density:kind==='glass' ? .0008 : .0014,frictionAir:.012,restitution:.06}));
      items.push(Object.assign(body,{w,h,member:id}));
    }
    function prize(x,y,id){
      if(id==='speaker')put(x,y,54,62,'speaker');
      else put(x,y,58,58,'target',id);
    }
    for(const [x,floors,roof] of levels[index].slice(2)){
      let base=0;
      for(const fill of floors){
        const kind=fill==='glass'?'glass':'wood';
        put(x-49,base,23,72,kind);put(x+49,base,23,72,kind);
        if(typeof fill==='number')prize(x,base,fill);
        put(x,base+72,134,20,kind);base+=92;
      }
      prize(x,base,roof);
    }
    const targets=()=>items.filter(item=>item.label==='target');
    function remove(item){
      items.splice(items.indexOf(item),1);
      Composite.remove(world,item);
    }
    function pop(item){
      remove(item);
      fx(item.label,item.position,item.member);
    }
    function pulse(point,radius){
      // A chord can clear adjacent matching props. No debris, explosion or
      // wrong member can remove another member's goal.
      const notes=[{point,radius}];
      for(const note of notes){
        for(const item of items.slice()){
          const d=distance(note.point,item.position);
          if(item.label==='target'&&item.member===ball.member&&d<note.radius){
            hit=true;pop(item);
            notes.push({point:item.position,radius:155});
          }else if(d<note.radius&&item.label!=='target'){
            if(item.label==='speaker')notes.push({point:item.position,radius:185});
            pop(item);
          }else if(d<note.radius+60){
            const k=(note.radius+60-d)/60;
            Body.setVelocity(item,{x:Math.sign(item.position.x-note.point.x)*k*3,y:-k*4});
          }
        }
      }
    }
    Events.on(engine,'collisionStart',({pairs})=>{
      if(!ball)return;
      for(const {bodyA:a,bodyB:b} of pairs){
        const speed=distance(a.velocity,b.velocity);
        for(const [item,other] of [[a,b],[b,a]]){
          if(other===ball&&item.label==='target'&&item.member!==ball.member&&!hit)
            fx('wrong',item.position,item.member);
          if(['wall','target','note'].includes(item.label))continue;
          if(other===ball||speed>(item.label==='glass'?2.4:4.5))damage.add(item);
        }
      }
    });
    function launch(id,v){
      if(ball||!targets().length)return false;
      ball=add(Bodies.circle(start.x,start.y,27,{frictionAir:0,friction:.3,restitution:.32,
        label:'note',density:.003,collisionFilter:{category:2}}));
      ball.member=id;
      Body.setVelocity(ball,{x:v.x/60,y:v.y/60});
      Body.setAngularVelocity(ball,.055);
      shots++;age=quiet=0;burst=hit=false;
      return true;
    }
    function amplify(){
      if(!ball||burst)return false;
      burst=true;
      fx('pulse',ball.position,ball.member);pulse(ball.position,142);
      return true;
    }
    function tick(){
      if(!ball)return;
      Engine.update(engine,dt*1000);
      age+=dt;
      const p=ball.position;
      // Allow a grazing hit, even when the glass in front took the contact.
      if(targets().some(b=>b.member===ball.member&&distance(p,b.position)<64))pulse(p,78);
      for(const item of damage){
        if(!items.includes(item))continue;
        pop(item);
        if(item.label==='speaker')pulse(item.position,185);
      }
      damage.clear();
      const still=items.every(b=>b.speed<.26&&Math.abs(b.angularVelocity)<.018);
      const gone=p.x>845||p.x< -40||ball.speed<1.1||age>2;
      quiet=gone&&still?quiet+dt:0;
      if(quiet>.12||age>3.2||(!targets().length&&age>.95)){
        Composite.remove(world,ball);ball=null;
        fx(hit?'hit':'miss',p);
      }
    }
    return {items,targets,launch,amplify,tick,get ball(){return ball;},get shots(){return shots;},
      get amplified(){return burst;}};
  }
  return {levels,start,aim,at,limit,dt,create};
})();
