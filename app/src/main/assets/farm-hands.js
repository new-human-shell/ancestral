// World coordinates, in pixels. One swing has a wind-up, one contact frame,
// then a short recovery. Use the simulation clock, including when paused.
'use strict';
window.FarmHands=(()=>{
  let motion;
  const kinds=['axe','pick','hoe','sickle','can','seeds','line','sword'];
  const physical=k=>kinds.includes(k);
  function start(k,who,clock,hit,run){
    if(motion||!physical(k))return;
    const duration=k==='sword'?.36:k==='sickle'?.32:k==='can'?.66:k==='seeds'?.54:.45;
    const face=who.face,side=face==='left'||(face==='up'||face==='down')&&hit?.x<who.x?-1:1;
    motion={k,start:clock,duration,face,side,hit,run,impact:k==='sword'?.49:k==='sickle'?.46:k==='seeds'?.4:.57};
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
    if(still.matches||!m||m.k!=='axe'&&m.k!=='pick'&&m.k!=='hoe')return false;
    const {weight,raise}=pose(m,(clock-m.start)/m.duration);
    const side=m.face==='left'?-1:m.face==='right'?1:0;
    const bend=Math.round((m.k==='hoe'?4:2)*weight-raise);
    const dx=side*bend,dy=bend;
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
    const axe=m.k==='axe',hoe=m.k==='hoe',sickle=m.k==='sickle',up=m.face==='up',down=m.face==='down';
    const sign=m.side;
    const X=m.hit?.x??x+(up||down?0:sign*16),Y=(m.hit?.soilY??m.hit?.y??y+(up?-14:down?14:0))-6;
    const {pull,lift,fall,weight,raise}=pose(m,f);
    const hx=x+sign*(6+Math.round(2*raise-(down?2:0)*weight)),hy=y-12-Math.round(6*raise)+Math.round((down?4:2)*weight);
    const dx=sign*(X-hx),dy=Y-hy;
    const reach=up?Math.atan2(Math.min(-4,dy),dx):Math.atan2(dy,down?dx:Math.max(4,dx));
    const wind=sickle?-.28:up?.12-.52*lift:-.22-.90*lift;
    const angle=wind+(reach-wind)*fall+(up?1:-1)*pull*(sickle?-.58:.92);
    const radius=axe?14:hoe?13:17;
    const scale=.88+weight*(Math.max(.55,Math.min(1.15,Math.hypot(dx,dy)/radius))-.88);
    d.save();d.translate(hx,hy);d.scale(sign,1);d.rotate(angle);
    d.scale(scale,up?-scale:scale);d.rotate(axe?.18:hoe?-.04:sickle?.70:-.16);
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
    if(!hoe&&pull<.35){
      const r=Math.round(5-9*pull);
      p.rect(cx-r,cy,2*r+1,1,'#fffce0');p.rect(cx,cy-r,1,2*r+1,'#fffce0');
    }
    for(let i=0;i<6;i++){
      const u=cx+Math.round((i%2?1:-1)*(4+i*2)*pull);
      const v=cy+Math.round((5+i%3)*pull-(8+i*1.6)*4*pull*(1-pull));
      const size=pull<.7?2:1;
      p.rect(u,v,size+(axe||hoe?1:0),size,hoe?'#70362d':axe?'#834228':'#515375');
      p.rect(u,v,size,1,hoe?'#c47743':axe?'#ffcc75':'#e1f5fc');
    }
  }
  function draw(d,p,who,clock,look){
    const m=motion;if(!m)return;
    const {rect:r}=p,ink='#3c2733',wood='#cc7034',brass='#ffd77a';
    const f=still.matches?m.impact:Math.min(1,(clock-m.start)/m.duration);
    const dy=m.face==='up'?-1:m.face==='down'?1:0;
    const x=Math.round(who.x),y=Math.round(who.y);
    const sign=m.side;
    if(m.k==='sword'){
      const hx=x+sign*(dy?3:6),hy=y-12+dy*4;
      const bearing=dy*Math.PI/2,angle=bearing+2.6*(f-.49);
      d.save();d.translate(hx,hy);d.scale(sign,1);
      if(!still.matches&&f>.18&&f<.9){
        d.beginPath();d.arc(0,0,18,angle-.73,angle);
        d.strokeStyle='#9ff9ffcf';d.lineWidth=3;d.stroke();
        d.beginPath();d.arc(0,0,20,angle-.45,angle);
        d.strokeStyle='#ffffd9';d.lineWidth=1;d.stroke();
      }
      d.rotate(angle+Math.PI/4);d.drawImage(icon('sword'),-5,-18);d.restore();
      grip(p,x,y,hx,hy,look);return;
    }
    if(m.k==='axe'||m.k==='pick'||m.k==='hoe'||m.k==='sickle')return strike(d,p,m,x,y,f,look);
    const u=Math.min(1,f/m.impact),wind=Math.sin(Math.PI*u);
    const ease=u*u*(3-2*u),pull=Math.max(0,(f-m.impact)/(1-m.impact));
    const handX=x+sign*(dy?4:6),handY=y-12-Math.round(5*wind)-Math.round(3*pull)-(m.k==='can'?Math.round(3*ease):0);
    function dot(a,b,c,n=1){r(Math.round(a)-Math.floor(n/2),Math.round(b)-Math.floor(n/2),n,n,c);}
    function line(a,b,c,d,col,n=1){
      const len=Math.ceil(Math.max(Math.abs(c-a),Math.abs(d-b)))||1;
      for(let j=0;j<=len;j++)dot(a+(c-a)*j/len,b+(d-b)*j/len,col,n);
    }
    const k=m.k;
    const X=m.hit?.x??x+(dy?0:sign*17),Y=m.hit?.soilY??m.hit?.y??y+dy*14;
    if(k==='seeds'){
      // Reach with a pinch of seeds, then scatter them over the three
      // marks in the soil. The packet stays in the player's inventory.
      const reach=ease*(1-pull);
      const hx=x+sign*(5+Math.round(4*reach)),hy=y-12+Math.round(dy*4*reach-3*wind);
      grip(p,x,y,hx,hy,look);
      if(!m.landed||still.matches)return;
      for(let j=0;j<3;j++){
        const t=(pull-j*.10)/.8;
        if(t<0||t>1)continue;
        const sx=x+sign*9,sy=y-12+dy*4;
        const a=sx+(X+(j-1)*4-sx)*t,b=sy+(Y-7-sy)*t-(6+j)*4*t*(1-t);
        dot(a,b,ink,3);dot(a,b,brass,2);dot(a-1,b-1,'#fff4c6');
      }
      return;
    }
    if(k==='can'){
      const angle=-.48+.75*ease-.55*pull;
      d.save();d.translate(handX,handY);d.scale(sign,1);d.rotate(angle);d.scale(-.70,.70);
      d.drawImage(icon(k),-19,-10);d.restore();
      // Pour from the spout only when the bed actually takes water.
      if(m.landed&&['soil','turf','earth'].includes(m.hit?.resource)&&!still.matches)for(let j=0;j<6;j++){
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
      const mx=(handX+tx)/2,my=(handY+ty)/2-3;
      line(handX,handY,mx,my,ink,4);line(handX,handY,mx,my,wood,2);
      line(mx,my,tx,ty,ink,3);line(mx,my,tx,ty,brass);
      dot(handX+sign*4,handY+2,ink,6);dot(handX+sign*4,handY+2,'#8cdde1',4);
      dot(handX+sign*4,handY+2,ink,2);
      line(tx,ty,X,Y,'#fcffe0');dot(X,Y,ink,5);dot(X,Y,'#ed5740',3);dot(X,Y-1,'#fff');
    }
    grip(p,x,y,handX,handY,look);
  }
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  // Distinct silhouettes remain legible without the colour cues. Build each
  // sprite once at map resolution, including the dark edge and a glint.
  const seedArt={
    carrot:['#b64422','#ff9232','#ffdc70',
      '     ##  ','   ##33# ','  #2322# ',' #3221#  ','  #212#  ',' #321#   ',' #21#    ','#11#     ',' ##      '],
    wild:['#673a90','#c17dee','#ffe597',
      '   ##    ','  #22#   ','##232### ','#222322# ',' #2332#  ',' #2122#  ','#21##21# ',' ##  ##  '],
    sunflower:['#34334b','#736483','#fff2b4',
      '   ##    ','  #33#   ',' #3213#  ',' #3123#  ','#321123# ','#321123# ','#231132# ',' #2122#  ','  ####   '],
    bean:['#387049','#9fd94d','#f7ffab',
      '    #### ','  ##3332#',' #332222#','#322111# ','#3223##  ','#2222#   ',' #221#   ','  ###    '],
    pumpkin:['#b56a33','#ffcf65','#fffcce',
      '    #    ','   #3#   ','  #332#  ',' #32332# ','#3233323#','#3233323#','#3222223#',' #31113# ','  #####  '],
    turnip:['#692953','#da69a3','#ffd5ef',
      '  ####  ',' #3322# ','#332222#','#322222#','#222221#','#221111#',' #1111# ','  ####  '],
    tomato:['#a72634','#fa5140','#ffdfa3',
      '     ### ','  ###32# ',' #33222# ','#32232#  ','#22221#  ','#2111#   ',' ####    '],
    corn:['#c5731e','#ffcc20','#fff89d',
      ' ######  ','#333322# ','#3222222#','#3221221#',' #22221# ',' #12221# ','  #131#  ','   ###   '],
    soybean:['#975832','#e9b94a','#fff0a8',
      '   ####  ',' ##3332# ',' #322122#','#3221122#','#3221222#','#2222221#',' #22211# ','  #####  '],
    rice:['#779692','#e6f7ea','#ffffff',
      '      ## ','     #32#','    #332#','   #332# ','  #332#  ',' #332#   ',' #22#    ',' #1#     ','  #      '],
    wheat:['#ab5228','#f49031','#ffe08a',
      '   # #   ','  #3#2#  ','  #332#  ',' #32122# ',' #32122# ',' #22121# ','  #211#  ','   #1#   ','    #    '],
    strawberry:['#a62058','#f45678','#ffe383',
      '    #    ',' ##232## ','#2322232#','#3223221#',' #23212# ',' #12231# ','  #121#  ','   #1#   ','    #    '],
    pepper:['#9e2d2b','#fc6431','#ffed7b',
      '  ###    ',' #332#   ','#33222#  ','#32221#  ',' #2221#  ','  #221###','   #1211#','    #### '],
    pea:['#25725a','#6ed447','#eeff85',
      '   ###   ',' ##332## ',' #33222# ','#3322222#','#3222212#','#2222111#',' #22111# ','  #####  '],
    millet:['#9b531f','#efac40','#fff3ba',
      '   ##    ','  #32#   ','  #21#   ',' ##1###  ','#32##32# ','#21##21# ',' ##  ##  '],
    cucumber:['#217d5c','#92cc5a','#edffae',
      '      ## ','    ##32#','   #3321#','  #3321# ',' #3321#  ','#3321#   ','#221#    ',' ###     '],
    cabbage:['#276766','#58ba90','#d6ffb0',
      '  ####   ',' #3332## ','#3211222#','#3212321#','#3222211#',' #12122# ','  #212#  ','   ###   '],
    potato:['#80402f','#bd7a46','#ffdc8f',
      '   ####  ',' ##3312# ','#3322222#','#3212231#','#2222221#',' #22321# ',' #1111#  ','  ####   ']
  };
  const seedSprites={};
  function seedSprite(kind){
    if(seedSprites[kind])return seedSprites[kind];
    const [shade,body,light,...rows]=seedArt[kind],colors={'#':'#27192f',1:shade,2:body,3:light};
    const c=document.createElement('canvas');c.width=c.height=9;
    const d=c.getContext('2d');
    rows.forEach((row,y)=>[...row].forEach((v,x)=>{
      if(colors[v]){d.fillStyle=colors[v];d.fillRect(x,y,1,1);}
    }));
    return seedSprites[kind]=c;
  }
  const handful=[[0,-15],[-5,-6],[5,-6]];
  const heap=[[-4,-19],[5,-19],[-8,-12],[0,-12],[8,-12],[-4,-5],[5,-5]];
  // Four staggered rows of three still fit the original 24 × 26 pickup area.
  const cityHeap=[[-7,-19],[0,-19],[7,-19],[-8,-14],[-1,-14],[6,-14],
    [-7,-9],[0,-9],[7,-9],[-8,-4],[-1,-4],[6,-4]];
  function seedBag(d,p,bag,clock){
    const t=still.matches?1:Math.max(0,Math.min(1,1+(clock-bag.lands)/.85));
    const {kinds}=bag.packet,spots=kinds.length===3?handful:kinds.length<=heap.length?heap:cityHeap;
    p.ellipse(bag.x,bag.y,10,2,'#34243591');
    // All twelve city seeds fall. Like kinds settle together into one
    // tappable pile. Stagger the launch, keeping the original landing time.
    for(let i=0;i<(t===1?kinds.length:bag.count);i++){
      const k=i%kinds.length,[dx,dy]=spots[k%spots.length],lag=(i%3)*.065;
      const u=Math.max(0,(t-lag)/(1-lag)),arc=Math.sin(u*Math.PI);
      if(!u&&lag)continue;
      const fan=bag.count===3?[0,-12,12][i]:(i%6-2.5)*10;
      const x=bag.sx+(bag.x+dx-bag.sx)*u+fan*arc;
      const y=bag.sy+(bag.y+dy-bag.sy)*u*u+(i>=6?12:i%3*2)*arc;
      d.drawImage(seedSprite(kinds[k]),Math.round(x)-4,Math.round(y)-4);
    }
    if(t<1)return;
    const glint=still.matches||Math.floor(clock*3)%2;
    for(const side of [-1,1]){
      const x=bag.x+side*10,y=bag.y-17+side*(glint?3:-3);
      p.rect(x-2,y,5,1,'#ffce5f');p.rect(x,y-2,1,5,'#ffffcd');
    }
  }
  return {start,advance,draw,lean,physical,seedBag,get busy(){return !!motion;},get side(){return motion?.side||0;},cancel(){motion=null;}};
})();
