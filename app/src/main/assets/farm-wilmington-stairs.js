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
  // Looking straight up from the kitchen doorway, with the low bookcase
  // at the far end. Draw once per trip, in the same pixel grid as the room.
  function loftView(){
    const c=document.createElement('canvas');c.width=480;c.height=288;
    const d=c.getContext('2d'),{rect:r,ellipse:e,poly:f}=FarmArt.brush(d);
    d.translate(240,0);
    const ink='#36222c',walnut='#703f32',white='#fff4d7',brass='#e5aa5f';
    r(-240,0,480,288,'#dec0a0');
    f([[-240,0],[-46,0],[-46,72],[-87,268],[-240,288]],'#c69878');
    f([[240,0],[46,0],[46,72],[87,268],[240,288]],'#e3c3a3');
    // Warm light from the landing, papered wall and the 'Hit the Deck' sign.
    r(-46,0,92,72,'#f5ddba');
    for(let y=3;y<68;y+=7)for(let x=-44+y%2*4;x<45;x+=8)r(x,y,1,1,'#d2ab8a');
    e(-20,11,8,7,walnut);e(-27,9,3,3,walnut);e(-13,9,3,3,walnut);
    e(-20,13,5,2,'#e7ac76');r(-24,13,8,1,'#a03232');
    r(-23,8,2,2,ink);r(-19,8,2,2,ink);
    r(-34,20,68,16,ink);r(-32,22,64,12,'#ffe6ba');
    d.fillStyle=ink;d.font='bold 8px monospace';d.textAlign='center';d.fillText('HIT THE DECK',0,31);
    r(-40,36,80,28,'#ac846d');r(-38,38,76,25,white);
    for(const y of [49,61]){
      r(-36,y-10,72,10,ink);
      for(let i=0;i<23;i++){
        const h=7+(i*y%4);
        r(-35+i*3,y-h,2,h,['#c34e3e','#648c98','#dca960','#fff2d4','#596486'][(y+i*3)%5]);
        r(-35+i*3,y-h+1,2,1,'#ffe4a665');
      }
    }
    r(-46,64,92,8,'#ead3b3');r(-40,64,80,2,'#bc9578');
    // Fourteen broad, dark-stained treads. A pale carpet turns over each nose.
    for(let i=0;i<14;i++){
      const y=72+i*14,w=46+i*3,a=w-14-i;
      r(-w,y,w*2,14,ink);r(1-w,y+1,w*2-2,5,'#845038');
      r(1-w,y+6,w*2-2,2,'#ad6b42');r(2-w,y+9,w*2-4,4,'#583338');
      r(-a,y,a*2,14,'#b79179');r(-a,y+1,a*2,5,'#edd3b0');
      r(-a,y+5,a*2,2,'#fff1d3');r(-a,y+7,a*2,1,'#dbb897');
      r(-a,y+12,a*2,2,'#967263');r(-a+1,y+1,2,6,'#d0ac8e');
      r(a-3,y+1,2,6,'#e0bf9f');
      for(let j=0;j<10;j++)r((i*53+j*17)%(2*a-8)-a+2,y+1+j%4,2,1,'#ac846636');
      r(-w,y,2*w,14,'rgba(56,31,53,'+(i*.017)+')');
    }
    r(-240,268,480,20,'#ac7d61');r(-89,268,178,4,walnut);r(-89,269,178,1,brass);
    for(let x=-125;x<=125;x+=38)f([[x,272],[x+1,272],[x*1.2+1,288],[x*1.2,288]],'#815e53');
    // The upstairs guardrail is visible above the right half wall.
    f([[46,73],[65,0],[240,0],[240,71]],'#b48a66');
    for(let x=49;x<100;x+=8){
      const y=72-(x-46)*2;
      if(y<1)break;
      r(x,0,5,y,'#986b55');r(x,0,4,y,white);
      r(x-1,y-10,6,3,'#f9dfb7');r(x-1,y-17,6,3,'#f9dfb7');
    }
    f([[44,72],[80,0],[240,0],[240,288],[90,268]],'#dab797');
    f([[44,72],[80,0],[83,0],[47,75]],white);
    f([[44,37],[62,0],[69,0],[48,40]],ink);
    f([[44,36],[62,0],[66,0],[47,37]],walnut);
    for(const side of [-1,1]){
      f([[46*side,68],[52*side,68],[95*side,269],[87*side,269]],walnut);
      f([[49*side,68],[51*side,68],[95*side,269],[92*side,269]],'#f5dbb9');
    }
    // Wall-mounted handrail on the left, with brass brackets and a turned cap.
    for(let j=0;j<4;j++){
      const x=-58-11*j,y=62+48*j;
      r(x-9,y,11,3,walnut);e(x-9,y+1,3,4,ink);r(x-10,y-1,2,2,brass);
    }
    f([[-46,10],[-41,10],[-83,232],[-95,232]],ink);
    f([[-45,10],[-42,10],[-86,231],[-94,231]],walnut);
    f([[-44,10],[-43,10],[-88,231],[-90,231]],brass);
    e(-89,232,6,5,ink);e(-89,230,5,4,walnut);r(-92,228,5,1,brass);
    f([[92,178],[103,180],[103,201],[92,198]],'#a07663');
    f([[93,179],[102,181],[102,199],[93,197]],'#f5d9b0');r(96,187,3,5,walnut);
    return c;
  }
  function flight({area,map,target,next,player,clock,time,people}){
    const destination=next.targets.find(t=>t.to===area&&t.id===target.id);
    if(!destination)return null;
    const up=area==='parents',loft=target.id==='loft';
    // The top of the kitchen flight is in the west corner. Its fourteen
    // exposed treads run east, backed by the couch and spindle rail.
    const end=loft?-171:0,rise=loft?196:80,duration=loft?3.4:1.57;
    const lower=up?floor(map,target,player,0,0,clock,time,people):
      floor(next,destination,destination.arrival,0,0,clock,time);
    const higher=up?floor(next,destination,destination.arrival,end,-rise,clock,time):
      floor(map,target,player,end,-rise,clock,time,people);
    let progress=0;
    const turn=loft?.63:.83,threshold=loft?.1:.14;
    const stairwell=loft?loftView():null;
    function pose(t){
      let x=0,y=0,face;
      if(t<threshold){
        x=mix(lower.feet.x,0,t/threshold);y=mix(lower.feet.y,0,t/threshold);
        face=up!==loft?'up':'down';
      }else if(t<turn){
        // Lift the foot first and settle on each separate tread.
        const pitch=loft?14:4,k=ramp(threshold,turn,t)*(rise/pitch);
        y=-pitch*(Math.floor(k)+ease(ramp(.18,.94,k%1)));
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
      if(loft){
        // Reverse the same camera move on the way back. Fade across the
        // threshold, then turn west along the exposed upstairs run.
        const blend=ease(ramp(.035,threshold,t))*(1-ease(ramp(turn,turn+.062,t)));
        d.save();d.imageSmoothingEnabled=false;
        if(blend<1){
          const plan=t<turn?lower:higher,cam=t<turn?low:high;
          const room=t<turn?0:Math.min(w*.38,95)*(1-ease(ramp(turn,.88,t)));
          const x=Math.round(clamp(cam.x,actor.x-w+12+room,actor.x-12));
          const y=Math.round(clamp(cam.y,actor.y-h+4,actor.y-Math.min(40,h-4)));
          d.save();d.translate(-x,-y);
          d.fillStyle='#203239';d.fillRect(x,y,w,h);
          d.drawImage(plan.c,plan.x,plan.y);
          drawSelf(d,FarmArt.brush(d),actor);
          d.restore();
        }
        if(blend>0){
          const climb=ramp(threshold,turn,t),scale=Math.min(w/186,h/238);
          const viewH=h/scale,offset=mix(Math.max(0,288-viewH),0,climb);
          // The stairwell's own perspective stays legible at every map zoom.
          d.globalAlpha=blend;
          d.fillStyle='#ad8366';d.fillRect(0,0,w,h);
          d.translate(Math.round(w/2),Math.round((Math.max(0,viewH-288)/2-offset)*scale));
          d.scale(scale,scale);
          d.drawImage(stairwell,-240,0);
          const feet=268+clamp(actor.y,-rise,0),size=mix(2.2,1.5,climb);
          d.translate(0,feet);d.scale(size,size);
          drawSelf(d,FarmArt.brush(d),{...actor,x:0,y:0,face:up?'up':'down'});
        }
        d.restore();
        return;
      }
      const pan=ease(ramp(.08,.94,t));
      const x=Math.round(clamp(mix(low.x,high.x,pan),actor.x-w+12,actor.x-12));
      const y=Math.round(clamp(mix(low.y,high.y,pan),actor.y-h+4,actor.y-Math.min(40,h-4)));
      const reveal=.36,landing=clamp(-rise-y+29,0,h);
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
      const opacity=Math.min(ramp(.27,.38,t),1-ramp(turn,turn+.15,t));
      if(opacity>0){
        d.save();d.globalAlpha=opacity;
        const r=FarmArt.brush(d).rect;
        const exposed=clamp(seam+y,-52,0);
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
