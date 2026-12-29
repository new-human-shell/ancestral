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
    const face=who.face,side=face==='left'||(face==='up'||face==='down')&&hit?.x<who.x?-1:1;
    motion={k,start:clock,duration,face,side,hit,run,impact:k==='sickle'?.46:.57};
  }
  function advance(clock){
    const m=motion;if(!m)return;
    const f=(clock-m.start)/m.duration;
    if(f>=m.impact&&m.run){
      const run=m.run;m.run=null;m.landed=run()===true;
    }
    if(f>=1)motion=null;
  }
  const tools={};
  const icon=k=>tools[k]??=FarmYardArt.icon(k);
  function pose(m,f){
    const swing=Math.min(1,f/m.impact),pull=Math.max(0,(f-m.impact)/(1-m.impact));
    const lift=Math.min(1,swing/.42),fall=Math.max(0,(swing-.42)/.58)**1.65;
    return {pull,lift,fall,weight:fall*(1-pull),raise:lift*(1-fall)};
  }
  // Give the blow some weight, pivoting about the feet without moving
  // the walking or collision point. Respect a request for less motion.
  function lean(d,x,y,clock){
    const m=motion;
    if(still.matches||!m||m.k!=='axe'&&m.k!=='pick')return false;
    const {weight,raise}=pose(m,(clock-m.start)/m.duration);
    const side=m.face==='left'?-1:m.face==='right'?1:0;
    const dx=side*Math.round(2*weight-raise),dy=Math.round(2*weight-raise);
    d.save();d.translate(x,y);d.transform(1,0,-dx/31,1-dy/31,0,0);d.translate(-x,-y);
    return true;
  }
  // Join the raised hand to the sleeve. Keep the outfit and skin of the
  // current player, even when changing characters or looking into the past.
  function grip(p,x,y,hx,hy,look){
    const sx=x+Math.sign(hx-x)*3,sy=y-14;
    const steps=Math.max(1,Math.abs(hx-sx),Math.abs(hy-sy));
    for(const [size,color] of [[5,'#392636'],[3,look?.shirtColor||'#69432c']]){
      for(let i=0;i<=steps;i++){
        const u=sx+Math.round((hx-sx)*i/steps),v=sy+Math.round((hy-sy)*i/steps);
        p.rect(u-(size>>1),v-(size>>1),size,size,color);
      }
    }
    p.rect(hx-2,hy-2,5,5,'#392636');p.rect(hx-1,hy-1,3,3,look?.skin||'#e9a465');
    p.rect(hx-1,hy-1,2,1,'#ffffff55');
  }
  // Swing the actual tool from the belt. The blades have different
  // contact points measured from the grip at pixel (5,18) in the stamp.
  function strike(d,p,m,x,y,f,look){
    const axe=m.k==='axe',sickle=m.k==='sickle',up=m.face==='up',down=m.face==='down';
    const sign=m.side;
    const X=m.hit?.x??x+(up||down?0:sign*16),Y=(m.hit?.y??y+(up?-14:down?14:0))-6;
    const {pull,lift,fall,weight,raise}=pose(m,f);
    const hx=x+sign*(6+Math.round(2*raise-(down?2:0)*weight)),hy=y-12-Math.round(6*raise)+Math.round((down?4:2)*weight);
    const dx=sign*(X-hx),dy=Y-hy;
    const reach=up?Math.atan2(Math.min(-4,dy),dx):Math.atan2(dy,down?dx:Math.max(4,dx));
    const wind=sickle?-.28:up?.12-.52*lift:-.22-.90*lift;
    const angle=wind+(reach-wind)*fall+(up?1:-1)*pull*(sickle?-.58:.92);
    const radius=axe?14:17;
    const scale=.88+weight*(Math.max(.55,Math.min(1.15,Math.hypot(dx,dy)/radius))-.88);
    d.save();d.translate(hx,hy);d.scale(sign,1);d.rotate(angle);
    d.scale(scale,up?-scale:scale);d.rotate(axe?.18:sickle?.70:-.16);
    d.drawImage(icon(m.k),-5,-18);d.restore();
    grip(p,x,y,hx,hy,look);
    if(!m.landed||still.matches)return;
    // A short glint and chips at the cut, only after the harvest succeeds.
    const cx=Math.round(X),cy=Math.round(Y);
    if(sickle){
      for(let i=0;i<7;i++)p.rect(cx+Math.round(Math.sin(i*5)*pull*14),cy+3-Math.round(12*Math.sin(pull*Math.PI))+i%3,
        pull<.64?2:1,1,['#ffd77a','#fff8cf','#9ad453'][i%3]);
      return;
    }
    if(pull<.35){
      const r=Math.round(5-9*pull);
      p.rect(cx-r,cy,2*r+1,1,'#fffce0');p.rect(cx,cy-r,1,2*r+1,'#fffce0');
    }
    for(let i=0;i<6;i++){
      const u=cx+Math.round((i%2?1:-1)*(4+i*2)*pull);
      const v=cy+Math.round((5+i%3)*pull-(8+i*1.6)*4*pull*(1-pull));
      const size=pull<.7?2:1;
      p.rect(u,v,size+(axe?1:0),size,axe?'#834228':'#515375');
      p.rect(u,v,size,1,axe?'#ffcc75':'#e1f5fc');
    }
  }
  function draw(d,p,who,clock,look){
    const m=motion;if(!m)return;
    const {rect:r}=p,ink='#3c2733',wood='#cc7034',brass='#ffd77a';
    const f=still.matches?m.impact:Math.min(1,(clock-m.start)/m.duration);
    const dy=m.face==='up'?-1:m.face==='down'?1:0;
    const x=Math.round(who.x),y=Math.round(who.y);
    const sign=m.side;
    if(m.k==='axe'||m.k==='pick'||m.k==='sickle')return strike(d,p,m,x,y,f,look);
    const u=Math.min(1,f/m.impact),wind=Math.sin(Math.PI*u);
    const ease=u*u*(3-2*u),pull=Math.max(0,(f-m.impact)/(1-m.impact));
    const handX=x+sign*(dy?4:6),handY=y-12-Math.round(5*wind)-Math.round(3*pull)-(m.k==='can'?Math.round(3*ease):0);
    function dot(a,b,c,n=1){r(Math.round(a)-Math.floor(n/2),Math.round(b)-Math.floor(n/2),n,n,c);}
    function line(a,b,c,d,col,n=1){
      const len=Math.ceil(Math.max(Math.abs(c-a),Math.abs(d-b)))||1;
      for(let j=0;j<=len;j++)dot(a+(c-a)*j/len,b+(d-b)*j/len,col,n);
    }
    const k=m.k;
    const X=m.hit?.x??x+(dy?0:sign*17),Y=m.hit?.y??y+dy*14;
    if(k==='can'||k==='seeds'){
      const angle=k==='can'?-.48+.75*ease-.55*pull:0;
      d.save();d.translate(handX,handY);d.scale(sign,1);d.rotate(angle);d.scale(-.70,.70);
      d.drawImage(icon(k),k==='can'?-19:-15,k==='can'?-10:-7);d.restore();
      // Pour from the spout only when the bed actually takes water.
      if(k==='can'&&m.landed&&m.hit?.resource==='soil'&&!still.matches)for(let j=0;j<6;j++){
        const t=(pull-j*.09)*2;
        if(t<0||t>1)continue;
        const sx=handX+sign*12*Math.cos(angle),sy=handY+12*Math.sin(angle);
        dot(sx+(X-sx+(j%3-1)*4)*t,sy+(Y-6-sy)*t*t,'#a2edff',2);
      }
    }else{
      const length=25,angle=-2.15+2.84*ease-.9*pull;
      const dx=sign*Math.cos(angle),dz=Math.sin(angle);
      const tx=handX+(dy?(dx*length*(1-ease)-sign*4*ease):dx*length);
      const ty=handY+dz*length+dy*10*ease;
      line(handX,handY,tx,ty,ink,4);line(handX,handY,tx,ty,wood,2);
      line(handX,handY-1,tx,ty-1,brass);
      line(tx,ty,X,Y,'#fcffe0');
    }
    grip(p,x,y,handX,handY,look);
  }
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  function seedBag(d,p,bag,clock){
    const t=still.matches?1:Math.min(1,1+(clock-bag.lands)/.85);
    const x=Math.round(bag.sx+(bag.x-bag.sx)*t);
    const y=Math.round(bag.sy+(bag.y-bag.sy)*t*t-8*Math.sin(t*Math.PI));
    p.ellipse(bag.x,bag.y,8,2,'#34243591');
    d.drawImage(icon('seeds'),x-12,y-22);
    const glow=still.matches?1:Math.floor(clock*3)%2;
    for(const side of [-1,1]){
      const xx=x+side*10,yy=y-15+side*(glow?4:-4);
      p.rect(xx-2,yy,5,1,'#ffce5f');p.rect(xx,yy-2,1,5,'#ffffcd');
    }
  }
  return {start,advance,draw,lean,physical,seedBag,get busy(){return !!motion;},get side(){return motion?.side||0;},cancel(){motion=null;}};
})();
