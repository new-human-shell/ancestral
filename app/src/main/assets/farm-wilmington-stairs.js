/* Join two cutaway plans at their paired portal. During a climb the lower
   threshold is the origin. The upper plan slides into view from above it.
   The stairwell, including the loft's turn, works in both directions. */
'use strict';
window.FarmWilmingtonStairs=(()=>{
  const upper={stairs:'parents-up',loft:'parents-loft'};
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ramp=(a,b,t)=>clamp((t-a)/(b-a),0,1);
  const ease=t=>t*t*(3-2*t);
  function connects(area,t){
    const top=upper[t.id];
    return !!top&&t.kind==='portal'&&
      (area==='parents'&&t.to===top||area===top&&t.to==='parents');
  }
  function floor(map,door,at,x,y,clock,time,people){
    const c=document.createElement('canvas');c.width=map.w;c.height=map.h;
    const d=c.getContext('2d'),p=FarmArt.brush(d),sprites=[];
    d.imageSmoothingEnabled=false;
    map.paint(d,p,clock,time,sprites,at);
    if(people)people(d,p,sprites);
    sprites.sort((a,b)=>a.y-b.y).forEach(s=>s.draw());
    return {c,x:x-door.x,y:y-door.y,feet:{x:x-door.x+at.x,y:y-door.y+at.y},
      camera(w,h){
        return {
          x:this.x+(w>=c.width?(c.width-w)/2:clamp(at.x-w*.5,0,c.width-w)),
          y:this.y+(h>=c.height?(c.height-h)/2:clamp(at.y-h*.56,0,c.height-h))
        };
      }};
  }
  function flight({area,map,target,next,player,clock,time,people}){
    const destination=next.targets.find(t=>t.to===area&&t.id===target.id);
    if(!destination)return null;
    const up=area==='parents',loft=target.id==='loft';
    // The top of the kitchen flight is in the west corner. Its fourteen
    // exposed treads run east, backed by the couch and spindle rail.
    const end=loft?-171:0,rise=loft?56:80,duration=loft?2.15:1.57;
    const lower=up?floor(map,target,player,0,0,clock,time,people):
      floor(next,destination,destination.arrival,0,0,clock,time);
    const higher=up?floor(next,destination,destination.arrival,end,-rise,clock,time):
      floor(map,target,player,end,-rise,clock,time,people);
    let progress=0;
    const turn=loft?.39:.83;
    function pose(t){
      let x=0,y=0,face;
      if(t<.14){
        x=mix(lower.feet.x,0,t/.14);y=mix(lower.feet.y,0,t/.14);
        face=up?'up':'down';
      }else if(t<turn){
        // Lift the foot first and settle on each separate tread.
        const steps=rise/4,k=ramp(.14,turn,t)*steps;
        y=-4*(Math.floor(k)+ease(ramp(.18,.94,k%1)));
        face=up?'up':'down';
      }else if(loft&&t<.9){
        x=end*ramp(turn,.9,t);y=-rise;
        face=up?'left':'right';
      }else{
        const a=ramp(loft?.9:turn,1,t);
        x=mix(end,higher.feet.x,a);y=mix(-rise,higher.feet.y,a);
        face=loft?(up?'left':'right'):(up?'down':'up');
      }
      return {x:Math.round(x),y:Math.round(y),face,walking:true,stride:progress*duration*78};
    }
    function paint(d,w,h,drawSelf){
      const t=up?progress:1-progress,actor=pose(t);
      const low=lower.camera(w,h),high=higher.camera(w,h);
      // Travel with the player around the loft turn even on a very
      // narrow screen. Ease the camera back onto its normal bounds.
      const pan=ease(ramp(.08,loft?.76:.94,t)),side=loft?ramp(turn,.9,t):pan;
      const x=Math.round(clamp(mix(low.x,high.x,side),actor.x-w+12,actor.x-12));
      const y=Math.round(clamp(mix(low.y,high.y,pan),actor.y-h+4,actor.y-Math.min(40,h-4)));
      const reveal=loft?.38:.36,landing=clamp(-rise-y+(loft?18:29),0,h);
      const edge=clamp(higher.y+higher.c.height-y,landing,h);
      const seam=Math.round(t<reveal?landing*ease(ramp(.02,reveal,t)):
        mix(landing,edge,ease(ramp(reveal,.76,t)))+(h-edge)*ease(ramp(.76,1,t)));
      d.save();d.imageSmoothingEnabled=false;
      d.fillStyle='#203239';d.fillRect(0,0,w,h);
      d.drawImage(lower.c,lower.x-x,lower.y-y);
      if(seam>0){
        d.save();d.beginPath();d.rect(0,0,w,seam);d.clip();
        d.fillStyle='#203239';d.fillRect(0,0,w,seam);
        d.drawImage(higher.c,higher.x-x,higher.y-y);
        d.restore();
        if(seam<h){
          d.fillStyle='#21172955';d.fillRect(0,seam,w,4);
          d.fillStyle='#392435';d.fillRect(0,seam-2,w,2);
          d.fillStyle='#a85934';d.fillRect(0,seam-3,w,1);
        }
      }
      d.translate(-x,-y);
      // The foyer's first twelve steps are already part of the plan.
      // Join them to the revealed landing with the same carpet and oak.
      const opacity=Math.min(loft?ramp(.04,.16,t):ramp(.27,.38,t),1-ramp(turn,turn+.15,t));
      if(opacity>0){
        d.save();d.globalAlpha=opacity;
        const r=FarmArt.brush(d).rect;
        const exposed=loft?0:clamp(seam+y,-52,0);
        for(let j=-rise;j<exposed;j+=4){
          r(-22,j,44,4,'#533132');r(-21,j,42,2,'#b16a3a');
          r(-12,j,24,4,'#b9967c');r(-12,j,24,2,'#ead4b8');r(-11,j,22,1,'#fff0d5');
          r(-24,j,3,4,'#6b412e');r(21,j,3,4,'#6b412e');
          r(-24,j,1,4,'#f5b866');r(21,j,1,4,'#f5b866');
        }
        d.restore();
      }
      drawSelf(d,FarmArt.brush(d),actor);
      d.restore();
    }
    return {target,paint,
      advance(dt){progress=Math.min(1,progress+dt/duration);return progress>=1;},
      inspect:()=>({to:target.to,progress,...pose(up?progress:1-progress)})};
  }
  return {connects,flight};
})();
