// World coordinates, in pixels. One swing has a wind-up, one contact frame,
// then a short recovery. Use the simulation clock, including when paused.
'use strict';
window.FarmHands=(()=>{
  let motion;
  const kinds=['axe','pick','sickle','can','seeds','line'];
  const physical=k=>kinds.includes(k);
  function start(k,who,clock,hit,run){
    if(motion||!physical(k))return;
    const duration=k==='sickle'?.32:k==='can'?.66:.45;
    motion={k,start:clock,duration,face:who.face,hit,run,impact:k==='sickle'?.46:.57};
  }
  function advance(clock){
    const m=motion;if(!m)return;
    const f=(clock-m.start)/m.duration;
    if(f>=m.impact&&m.run){
      const run=m.run;m.run=null;run();
    }
    if(f>=1)motion=null;
  }
  function draw(p,who,clock){
    const m=motion;if(!m)return;
    const {rect:r}=p,ink='#3c2733',wood='#cc7034',brass='#ffd77a',steel='#acc8dc';
    const f=Math.min(1,(clock-m.start)/m.duration),sign=m.face==='left'?-1:1;
    const dy=m.face==='up'?-1:m.face==='down'?1:0;
    const x=Math.round(who.x),y=Math.round(who.y);
    const u=Math.min(1,f/m.impact),wind=Math.sin(Math.PI*u);
    const ease=u*u*(3-2*u),pull=Math.max(0,(f-m.impact)/(1-m.impact));
    const handX=x+sign*(dy?4:6),handY=y-12-Math.round(5*wind)-Math.round(3*pull);
    function dot(a,b,c,n=1){r(Math.round(a)-Math.floor(n/2),Math.round(b)-Math.floor(n/2),n,n,c);}
    function line(a,b,c,d,col,n=1){
      const len=Math.ceil(Math.max(Math.abs(c-a),Math.abs(d-b)))||1;
      for(let j=0;j<=len;j++)dot(a+(c-a)*j/len,b+(d-b)*j/len,col,n);
    }
    const k=m.k;
    const X=m.hit?.x??x+(dy?0:sign*17),Y=m.hit?.y??y+dy*14;
    if(k==='can'||k==='seeds'){
      const cx=handX+sign*3,cy=handY+Math.round(3*ease);
      r(cx-5,cy-4,11,9,ink);r(cx-4,cy-3,9,7,k==='can'?'#3785a0':wood);
      r(cx-3,cy-3,7,2,k==='can'?'#86dfeb':brass);
      if(k==='can'){
        line(cx,cy,cx+sign*9,cy+ease*4-3,ink,4);
        line(cx,cy,cx+sign*9,cy+ease*4-3,steel,2);
      }
      if(f>.23)for(let j=0;j<6;j++){
        const t=(f*2+j*.15)%1,b=cx+sign*(k==='can'?9:2);
        dot(b+(X-b)*t+(j%3-1)*3,cy+(Y-cy)*t-3*Math.sin(Math.PI*t),k==='can'?'#a2edff':brass,2);
      }
    }else{
      const sweep=k==='sickle',length=k==='line'?25:sweep?10:15;
      const angle=sweep?(-1.4+3.9*ease):(-2.15+2.84*ease-.9*pull);
      const dx=sign*Math.cos(angle),dz=Math.sin(angle);
      const tx=handX+(dy?(dx*length*(1-ease)-sign*4*ease):dx*length);
      const ty=handY+dz*length+(dy?dy*(sweep?7:10)*ease:0);
      line(handX,handY,tx,ty,ink,4);line(handX,handY,tx,ty,wood,2);
      line(handX,handY-1,tx,ty-1,brass);
      if(k==='line')line(tx,ty,X,Y,'#fcffe0');
      else{
        const edge=(a,b,c,n)=>dot(tx+dx*a-dz*sign*b,ty+dz*a+dx*sign*b,c,n);
        for(let i=-1;i<=1;i+=2)for(let j=0;j<8;j++){
          const b=k==='axe'?Math.max(-2,i*j):i*j;
          const a=k==='pick'?-b*b/13:sweep?2-b*b/12:0;
          edge(a,b,ink,k==='axe'?6:4);
        }
        for(let i=-7;i<=7;i++){
          if(k==='axe'&&i< -2)continue;
          edge(k==='pick'?-i*i/13:sweep?2-i*i/12:0,i,i===7?'#fffde4':steel,k==='axe'?4:2);
        }
      }
    }
    dot(handX,handY,ink,5);dot(handX,handY,'#efad70',3);
    if(m.hit&&pull>0&&['axe','pick','sickle'].includes(k)){
      for(let i=0;i<7;i++)dot(X+Math.sin(i*5)*pull*14,Y-3-12*Math.sin(pull*Math.PI)+i%3,
        [brass,'#fff8cf',k==='pick'?steel:'#9ad453'][i%3],pull<.64?2:1);
    }
  }
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  let packet;
  function seedBag(d,p,bag,clock){
    packet??=FarmYardArt.icon('seeds');
    const t=still.matches?1:Math.min(1,1+(clock-bag.lands)/.85);
    const x=Math.round(bag.sx+(bag.x-bag.sx)*t);
    const y=Math.round(bag.sy+(bag.y-bag.sy)*t*t-8*Math.sin(t*Math.PI));
    p.ellipse(bag.x,bag.y,8,2,'#34243591');
    d.drawImage(packet,x-12,y-22);
    const glow=still.matches?1:Math.floor(clock*3)%2;
    for(const side of [-1,1]){
      const xx=x+side*10,yy=y-15+side*(glow?4:-4);
      p.rect(xx-2,yy,5,1,'#ffce5f');p.rect(xx,yy-2,1,5,'#ffffcd');
    }
  }
  return {start,advance,draw,physical,seedBag,get busy(){return !!motion;},cancel(){motion=null;}};
})();
