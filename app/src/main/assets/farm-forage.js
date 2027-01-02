// A drop and the stump it came from are saved together. Only the animation
// lives in memory. Returning to the map restores any uncollected bundles.
'use strict';
window.FarmForage=(()=>{
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const motion=new WeakMap();
  let local=[],moving=false;
  function scatter(q,t,profile){
    const {drop,amount,material,hardwood,color}=profile;
    const spot={x:t.x,y:t.y,place:t.place||'outside',drop,amount,material,hardwood,color};
    q.debris=[...(q.debris||[]),spot];
  }
  function record(q,group,name,n,town,guide){
    const key=group+' · '+name;
    q.finds={...q.finds,[key]:(q.finds?.[key]||0)+n};
    // Keep the old totals. Attribute each new find to the water or tree
    // that produced it, even when a loose bundle is picked up much later.
    const entry=town+'/'+guide+'/'+name;
    q.townFinds={...q.townFinds,[entry]:(q.townFinds?.[entry]||0)+n};
  }
  function collect(spot){
    const q=FarmYard.read();
    if(!q.debris?.includes(spot))return false;
    const {drop,amount,material,hardwood}=spot;
    q.debris=q.debris.filter(item=>item!==spot);
    q.stuff[drop]=(q.stuff[drop]||0)+amount;
    const group=drop==='wood'?(hardwood?'Hardwood':'Wood'):'Stone';
    record(q,group,material,amount,FarmBanks.placeTown(spot.place),drop==='wood'?'trees':'rocks');
    if(!FarmLife.merge({yard:q}))return false;
    FarmGame.note('+'+amount+' '+material+' · '+group,2.2);
    return true;
  }
  function step(place,player,dt){
    local=[];moving=false;
    if(!place)return;
    for(const s of FarmLife.get('yard',{}).debris||[]){
      if(s.place!==place)continue;
      let m=motion.get(s);
      if(!m){
        m={age:0,parts:Array.from({length:s.amount},(_,i)=>({
          x:s.x,y:s.y,dx:(i-(s.amount-1)/2)*10,dy:3+(i*5)%8,speed:24
        }))};
        motion.set(s,m);
      }
      m.age+=dt;
      let arrived=0;
      for(const [i,a] of m.parts.entries()){
        const t=still.matches?1:Math.min(1,m.age/(.48+.04*i));
        if(!a.magnet){
          a.x=s.x+a.dx*t;a.y=s.y+a.dy*t;
          a.lift=t<.7?Math.sin(t*Math.PI/.7)*14+8*(1-t/.7):Math.sin((t-.7)*Math.PI/.3)*4;
          if(t===1&&Math.hypot(player.x-s.x,player.y-s.y)<34)a.magnet=true;
        }
        if(a.magnet){
          const dx=player.x-a.x,dy=player.y-9-a.y,d=Math.hypot(dx,dy);
          a.speed=Math.min(220,a.speed+dt*490);
          const u=still.matches?1:Math.min(1,a.speed*dt/Math.max(.01,d));
          a.x+=u*dx;a.y+=u*dy;a.lift=0;
          if(u>=1||d<1)arrived++;
        }
        if(t<1||a.magnet)moving=true;
      }
      if(arrived===m.parts.length&&m.age>=(m.retry||0)){
        if(collect(s))continue;
        m.retry=m.age+2;
      }
      local.push([s,m]);
    }
  }
  function draw(p,place){
    const {rect:r,ellipse:e}=p;
    for(const [s,m] of local){
      if(s.place!==place)continue;
      for(const [i,a] of m.parts.entries()){
        const x=Math.round(a.x),base=Math.round(a.y);
        const y=base-4-Math.round(a.lift+(!a.magnet&&!still.matches?Math.sin(m.age*4+i):0));
        e(x,base,5,1,'#34243580');
        if(s.drop==='wood'){
          const dark=s.hardwood?'#733330':'#a2592f';
          r(x-5,y-3,10,7,'#392431');r(x-4,y-2,8,5,dark);
          r(x-4,y-2,6,1,'#ffa852');r(x-4,y,4,1,'#552932');
          e(x+3,y,3,3,'#462631');e(x+3,y,2,2,'#ffce79');r(x+3,y,1,1,dark);
          r(x-2,y-4,2,2,dark);
        }else{
          e(x,y,5,4,'#423440');e(x,y-1,4,3,s.color||'#9298ae');
          r(x-3,y-3,4,1,'#fff7c5');r(x+1,y,3,2,'#493a5266');
        }
        if(!still.matches&&Math.sin(m.age*6+i*2)>.73){
          r(x-5,y-6,5,1,'#fff5a5');r(x-3,y-8,1,5,'#fff');
        }
      }
    }
  }
  function guide(){
    const q=FarmYard.read();
    const discoveries=Object.entries(q.finds||{}).sort(([a],[b])=>a.localeCompare(b));
    const page=FarmPage.show('Field notes',FarmPage.fine('Lifetime finds · Wood, stone and fish go into your supplies.')+
      '<div class="yard-counts field-records"></div>',[['Backpack',FarmYard.pack,'pack']],'yard');
    const list=page.querySelector('.field-records');
    if(!discoveries.length)list.textContent='Land a fish or walk near fallen logs and broken rocks.';
    for(const [name,n] of discoveries){
      const row=document.createElement('div'),count=document.createElement('b');
      count.textContent=n;row.append(name,count);list.append(row);
    }
  }
  return {step,draw,record,scatter,guide,get moving(){return moving;}};
})();
