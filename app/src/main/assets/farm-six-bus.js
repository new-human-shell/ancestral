/* The same bench, one decision apart. Times are relative to the cut. */
'use strict';
window.FarmSixBus=(()=>{
  const ink='#191930',deep='#29344c',teal='#24616b',green='#428889',
    mint='#86c6ba',gold='#ffd075',honey='#d89045',cream='#fff4ce',rust='#914031',round=Math.round;
  function brush(d){
    const {rect:r,ellipse:e,poly}=FarmArt.brush(d);
    function box(x,y,w,h,c,lit){
      r(x,y,w,h,ink);r(x+2,y+2,w-4,h-4,c);
      if(lit)r(x+2,y+2,w-4,2,lit);
    }
    function p(c,...xy){
      const points=[];
      for(let i=0;i<xy.length;i+=2)points.push([xy[i],xy[i+1]]);
      poly(points,c);
    }
    function l(c,w,x,y,u,v){
      const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
      for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,w,w,c);
    }
    return {d,r,e,p,l,box};
  }
  function bench({r,box},x,y,w,h){
    box(x+7,y+9,8,h+35,deep);box(x+w-14,y+9,8,h+35,deep);
    box(x,y+5,w,h-5,teal,mint);box(x+5,y,w-10,11,green,mint);
    r(x+2,y+10,w-4,h-20,green);r(x+4,y+11,w-8,2,teal);
    r(x+4,y+14,w-8,1,mint);r(x+7,y+15,2,h-25,teal);
    for(let i=16;i<w-10;i+=20)r(x+i,y+14,2,2,teal);
    box(x-2,y+h-9,w+4,20,teal,mint);r(x+1,y+h-6,w-2,8,green);
    r(x,y+h+3,w,2,deep);
  }
  function cabin(a){
    const {r,p,e,l,box}=a;
    r(0,0,352,216,honey);
    box(25,7,175,105,'#b47a51',gold);box(61,11,104,97,honey,gold);
    for(const [x,w] of [[-12,68],[65,96],[170,81],[256,112]]){
      box(x,14,w,57,'#a1d5da',cream);
      r(x+3,38,w-6,30,'#f8d88f');
      const leaves=['#658b6c','#db8143','#bd5844','#d49c43'];
      for(let j=x+12;j<x+w-8;j+=13){
        r(j,44,3,23,rust);e(j,43+j%9,10,12,leaves[Math.abs(j)%4]);
        e(j-3,40+j%9,6,6,'#ffcb6969');
      }
      p('#fff5cf52',x+5,17,x+19,17,x+5,39);
      r(x+2,30,w-4,3,deep);r(x+2,30,w-4,1,cream);
    }
    r(0,0,352,8,deep);r(0,6,352,3,gold);
    for(const x of [54,162,247]){box(x,8,9,68,honey,gold);r(x+3,26,2,3,rust);}
    box(-3,69,358,13,honey,gold);r(0,79,352,2,rust);
    r(0,105,352,111,deep);p('#45435a',88,104,137,104,163,216,54,216);
    for(const x of [86,137])l(honey,2,x,106,x<100?52:165,216);
    for(let y=111;y<216;y+=9)r(60,y,100,2,'#13162c50');
    for(let i=0;i<3;i++){
      const y=58+6*i;
      bench(a,-6,y,94-13*i,36+18*i);bench(a,140+8*i,y,209-14*i,36+18*i);
      if(i===1)r(0,0,352,216,'#23143428');
    }
    p('#ffdd8d28',312,15,352,15,352,98,176,181,131,181);
  }
  function passenger(d,id,x,y,t,face,walking=false,scale=5){
    d.save();d.translate(round(x),round(y));d.scale(scale,scale);
    cast.draw(d,id,0,0,t,{look:'teen',pose:walking?'walk':'idle',face});
    d.restore();
  }
  function bag({d,e,r,box,l},x,y){
    d.save();d.translate(round(x),round(y));
    e(0,27,27,4,'#17132888');box(-9,-32,18,13,honey,gold);
    for(const k of [-1,1]){l(ink,5,k*19,-9,k*29,23);l(honey,2,k*19+1,-8,k*29+1,23);}
    box(-21,-20,42,47,'#ae512f',gold);box(-16,-25,32,11,honey,gold);
    r(-18,-17,36,34,'#f39a37');r(-16,-18,32,4,gold);
    box(-17,1,34,21,honey,gold);r(-15,5,30,2,rust);r(9,6,4,6,cream);
    for(const u of [-13,8]){r(u,-13,5,16,rust);box(u-1,-1,7,7,cream);}
    e(0,-7,6,6,ink);e(0,-7,4,4,cream);r(-2,-9,4,4,'#c63643');
    d.restore();
  }
  let room,cast,lastStage,lastTime;
  function draw(d,t,stage){
    if(!room){
      room=Object.assign(document.createElement('canvas'),{width:352,height:216});
      cabin(brush(room.getContext('2d')));
    }
    if(!cast||lastStage!==stage||t<lastTime)cast=FarmSixRoomCast.create();
    lastStage=stage;lastTime=t;
    const a=brush(d),ease=(start,duration)=>{
      const u=Math.min(1,Math.max(0,(t-start)/duration));return u*u*(3-2*u);
    };
    const walk=stage===1?ease(.08,1.65):0,move=stage===2?ease(.34,.7):0,
      sit=stage===2?ease(.92,.86):0,lift=Math.sin(move*Math.PI);
    d.save();d.imageSmoothingEnabled=false;d.drawImage(room,0,0);
    // With the window-seat passenger turned towards the aisle, the
    // near strap meets his hand before the bag crosses to his lap.
    const reach=stage===2?ease(.04,.30)*(1-move):0;
    passenger(d,'jarrod',278-39*reach,182+3*reach,t,move<.58?'left':'down');
    bag(a,203+75*move,123-12*lift*(1-move)+17*move);
    const face=walk>0?'up':sit>.74?'down':'right';
    const walking=(walk>0&&walk<1)||(sit>0&&sit<.74);
    passenger(d,'jason',107+91*sit+3*walk,190-77*walk-8*sit-12*Math.sin(sit*Math.PI),
      t,face,walking,5-2.65*walk);
    // The seat in front conceals the legs of the seated passengers.
    bench(a,-103,187,176,68);bench(a,149,162,190,68);
    d.restore();
  }
  return {draw};
})();
