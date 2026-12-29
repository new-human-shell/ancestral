/* The six travellers. The field figures and dialogue portraits have separate
   pixel grids. Their colours come from the same presets as the walking cast. */
'use strict';
window.FarmSixArt=(()=>{
  const ink='#21172f',deep='#372640',wine='#792c45',red='#c73d45',scarlet='#f46a49',
    rust='#934832',bronze='#b66138',honey='#ea963e',gold='#ffce64',cream='#fff1b7',white='#fffae8',
    navy='#222944',blue='#344765',steel='#7394ab',ice='#c1e8ef',water='#59c8dc',
    pine='#134459',sea='#176a75',teal='#28aaa2',mint='#78f3cd',
    moss='#31634d',green='#5fab46',lime='#b0df5e',lemon='#e0fa96',rose='#ff8e86';
  const outfits={
    jason:[pine,sea,teal,mint],ramya:[wine,'#b54a52','#e26a59','#ffad76'],
    mei:[rust,bronze,honey,gold],luna:[moss,green,lime,lemon],
    jarrod:['#3d2c57','#624888','#8e6cba','#deb3ed'],gpt:[pine,sea,teal,mint]
  };
  const colours=new Map(),mix=(a,b,t)=>AvatarMaker.mix(a,b,t);
  function coloursFor(id,look){
    const key=id+look;
    if(!colours.has(key)){
      const quest=look==='quest',teen=look==='teen',small=id==='luna';
      const a=id==='gpt'?{skin:gold,hairColor:bronze,shirtColor:sea,eyes:mint}:
        id==='jarrod'?FarmStudents.friends.jarrod:AvatarMaker.namedPreset(id,id==='jason'?'Male':'Female');
      const s=a.skin,h=a.hairColor,c=teen&&id==='jason'?'#38678b':a.shirtColor;
      const suit=quest||id==='gpt'?outfits[id]:[mix(c,ink,.62),mix(c,ink,.27),c,mix(c,cream,.38)];
      colours.set(key,{id,quest,teen,small,suit,skin:s,light:mix(s,cream,.48),blush:mix(s,red,.37),
        shade:mix(s,wine,.46),hair:h,lock:mix(h,ink,.47),shine:mix(h,id==='jarrod'?gold:steel,.39),
        eyes:a.eyes,glasses:!!a.glasses&&!small});
    }
    return colours.get(key);
  }
  function brush(d){
    const {rect:r,ellipse:e,poly:f}=FarmArt.brush(d);
    function l(x,y,u,v,c,size=1){
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))));
      for(let j=0;j<=n;j++)r(x+(u-x)*j/n,y+(v-y)*j/n,size,size,c);
    }
    function path(points,c,w=1){
      for(let j=2;j<points.length;j+=2)l(points[j-2],points[j-1],points[j],points[j+1],c,w);
    }
    function disc(x,y,rx,ry,c,border=ink){
      e(x,y,rx,ry,border);e(x,y,rx-1,ry-1,c);
    }
    function box(x,y,w,h,c,lit){
      r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,c);
      if(lit)r(x+1,y+1,w-2,1,lit);
    }
    function star(x,y,n=2,c=gold){
      r(x-n,y,2*n+1,1,c);r(x,y-n,1,2*n+1,c);r(x,y,1,1,white);
    }
    return {d,r,e,f,l,path,disc,box,star};
  }
  const round=Math.round,sin=Math.sin,cos=Math.cos;
  function state(id,t,{look='quest',pose='idle',face='down'}){
    const phase=t*7,walk=pose==='walk',win=pose==='win',cough=pose==='cough',hit=pose==='hit',
      guard=pose==='guard',cast=pose==='cast',atk=pose==='attack',down=pose==='down';
    const stride=walk?round(sin(phase*1.7)*3):0;
    const punch=atk?Math.max(0,sin(phase*1.6)):0;
    const bob=walk?-Number(Math.abs(stride)===3):win?-round(Math.abs(sin(phase))*3):
      cough?round(Math.max(0,sin(phase*2))*2):guard?2:hit?1:-Number(sin(t*2.6)>.66);
    const blink=hit||cough||down||(t+id.length*.51)%3.7<.13;
    return {...coloursFor(id,look),pose,t,walk,win,cough,hit,guard,cast,atk,down,stride,punch,bob,blink,
      side:face==='left'||face==='right',rear:face==='up',talk:pose==='talk'&&sin(t*18)>-.1,
      breeze:round(sin(phase+1)),reach:round(punch*6)};
  }

  // Field scale. The local origin for each head is the bridge of the nose.
  function plume(a,u){
    const {f,r,l}=a,k=u.breeze;
    f([[-3,-5],[-5,-10],[-10,-11],[-17,-10+k],[-14,-7+k],[-18,-6+k],[-10,-4],[-7,-5],[-6,-2]],ink);
    f([[-4,-6],[-6,-9],[-9,-10],[-15,-9+k],[-12,-7+k],[-16,-6+k],[-10,-5],[-6,-6]],red);
    l(-13,-9+k,-7,-9,scarlet);l(-9,-8,-6,-7,gold);l(-13,-6+k,-10,-7,wine);
    r(-7,-6,3,4,bronze);r(-7,-6,3,1,gold);
  }
  function head(a,u,x,y){
    const {d,e,r,f,disc,l,path,box}=a;
    const {id,quest,teen,side,rear,blink,talk,win,skin,light,blush,shade,hair,shine,lock}=u;
    const cat=quest&&id==='mei',frog=quest&&id==='luna',bald=id==='jason'&&!teen;
    d.save();d.translate(x,y);
    if(quest&&bald)plume(a,u);
    if(cat||frog){
      disc(0,-1,8,8,cat?honey:green);
      e(-1,-2,6,6,cat?gold:lime);
      for(const k of [-1,1]){
        if(cat){
          f([[k*8,-4],[k*7,-12],[k,-7]],ink);
          f([[k*7,-5],[k*6,-10],[k*3,-7]],honey);
          r(k*6,-8,1,2,rose);r(k*3-1,-7,2,1,bronze);
          r(k*6-1,-5,2,2,deep);r(k*7,-2,1,2,rust);
        }else{
          const j=k*4+(side?1:0);
          disc(j,-7,3,3,lime);if(!rear){e(j,-7,2,2,white);r(j+(side?0:-1),-8,2,3,ink);r(j,-8,1,1,white);}
        }
      }
      if(!rear){
        e(side?2:0,1,6,5,cat?cream:wine);
        e(side?2:0,2,6,4,cat?cream:lemon);
      }
    }else{
      disc(0,-1,7,7,bald?shade:lock);
      e(-1,-2,5,5,bald?skin:hair);e(-2,-5,3,1,bald?light:shine);
      if(!bald){
        for(let j=0;j<3;j++){
          const b=-6+j*4;
          f([[b,-4],[b+1,-9+(j%2)],[b+5,-6]],ink);
          l(b+1,-6,b+3,-5,hair);r(b+1,-6,2,1,shine);
        }
      }
    }
    if(rear){
      if(id==='ramya'){disc(0,1,4,4,hair);r(-2,3,5,2,gold);}
      if(cat){r(-2,-3,2,2,deep);r(-4,0,2,1,deep);r(3,-1,2,2,bronze);}
      if(id==='jason'&&quest){r(-6,-4,13,2,wine);r(-6,-4,11,1,red);}
      if(id==='jarrod'){r(-5,1,10,2,hair);r(-3,1,2,1,shine);}
      d.restore();return;
    }
    const cx=side?2:0;
    if(!frog&&!cat){
      e(cx,1,5,5,shade);e(cx,0,5,5,skin);
      e(cx-1,-2,3,2,light);
      if(side){r(-4,0,3,3,shade);r(-4,0,2,2,skin);r(7,1,1,2,ink);r(6,1,1,1,light);}
    }else{
      e(cx,1,5,4,shade);e(cx,1,4,4,skin);r(cx-2,-2,5,1,light);
    }
    if(!bald){
      const top=cat||frog?-3:-5;
      for(let j=0;j<3;j++){
        const k=cx-5+3*j;
        f([[k,top+(cat||frog?0:-1)],[k+4,top],[k+1,top+(j===1?2:3)]],lock);
        r(k+1,top,2,1,hair);
      }
      if(!cat&&!frog){r(cx-5,-4,2,4,hair);r(cx-4,-4,1,2,shine);}
      if(id==='jarrod'){r(cx,-4,2,1,honey);r(cx+4,-5,2,3,hair);}
    }
    if(quest&&bald){
      r(-6,-5,13,2,wine);r(-5,-5,11,1,red);
      r(cx-1,-6,3,3,gold);r(cx,-5,1,1,white);
    }
    if(quest&&id==='ramya'){
      r(-6,-5,13,2,bronze);
      for(const j of side?[0,5]:[-3,3]){
        box(j-2,-8,5,5,honey,gold);r(j-1,-6,3,2,pine);r(j-1,-6,2,1,water);r(j,-6,1,1,white);
      }
      r(cx,-3,1,1,red);
    }
    const glasses=u.glasses&&!cat,ex=side?[3]:[-3,3];
    if(glasses)r(cx-5,-1,10,1,ink);
    for(const j of ex){
      if(glasses){
        box(j-2,-2,5,5,skin);r(j-1,-1,1,1,white);r(j+1,1,1,1,ice);
      }else if(!frog)r(j-1,-2,3,1,hair);
      if(blink||win){r(j-1,0,3,1,ink);if(win)r(j,-1,1,1,ink);}
      else if(u.pose==='phone'){r(j,0,2,2,ink);r(j-1,0,2,1,white);}
      else{r(j+(side?1:0),-1,1,3,ink);if(!glasses){r(j-1,0,1,1,white);r(j+1,-1,1,1,ink);}}
      r(j-1,glasses?3:2,2,1,blush);
    }
    if(bald){r(cx-3,4,7,2,lock);r(cx-2,5,5,1,hair);r(cx-1,4,3,1,shade);}
    r(cx+(side?1:-1),3,talk||win?3:2,talk||u.hit?2:1,wine);
    if(win)r(cx-1,3,3,1,white);
    if(id==='luna'&&!quest){
      r(-7,-5,4,2,rose);r(-6,-6,2,4,rose);r(-6,-5,1,1,gold);
    }
    if(cat){r(-6,2,2,1,bronze);r(-7,4,2,1,bronze);r(cx,1,1,1,red);}
    d.restore();
  }

  function machineHead(a,u,x,y){
    const {d,r,e,l,box,disc,star}=a;
    d.save();d.translate(x,y);
    const b=u.breeze;
    l(-3,-5,-5+b,-9,ink,2);disc(-4+b,-9,2,2,u.hit?rose:gold);r(-5+b,-10,1,1,cream);
    for(const k of [-1,1]){disc(k*8,0,2,3,bronze);r(k*8,-1,1,2,gold);}
    box(-8,-5,17,11,bronze,gold);r(-6,-6,13,1,ink);r(-5,-5,11,1,cream);
    if(u.rear){
      box(-6,-3,13,7,sea,teal);
      for(let j=-3;j<=3;j+=3)r(j,-1,1,3,ink);
      r(-4,2,8,1,pine);
    }else{
      const cx=u.side?2:0;
      box(cx-7,-4,14,9,pine,sea);r(cx-5,-2,10,5,navy);
      const color=u.hit?rose:mint;
      for(const k of [-3,2]){
        const j=cx+k;
        if(u.down||u.hit){r(j,-2,1,3,color);r(j-1,-1,3,1,color);}
        else if(u.win||u.blink){r(j-1,0,3,1,color);if(u.win)r(j,-1,1,1,color);}
        else{r(j,-2,2,3,color);r(j,-2,1,1,white);}
      }
      r(cx-1,2,2,u.talk?2:1,color);r(cx-2,1,1,1,color);r(cx+1,1,1,1,color);
      if(u.cast)star(5,-6,2,mint);
    }
    d.restore();
  }

  function curl({path,r},u){
    const b=u.breeze;
    const tail=[-4,-9,-10,-7,-14,-10+b,-14,-14+b,-12,-16+b];
    path(tail,ink,4);path(tail.map(v=>v+1),honey,2);
    r(-13,-13+b,2,2,deep);r(-10,-7,2,2,rust);r(-11,-15+b,2,2,cream);
  }
  function guitar({r,l,disc},x,y,v=0){
    const tx=x+11,ty=y-7-v;
    disc(x,y,5,4,red);disc(x+3,y-2,4,3,scarlet);
    l(x+2,y-2,tx,ty,ink,3);l(x+3,y-1,tx+1,ty+1,bronze);
    r(tx,ty-1,4,4,ink);r(tx+1,ty,2,2,honey);r(tx,ty-1,1,1,cream);r(tx+2,ty+2,1,1,cream);
    r(x-3,y-1,2,3,gold);r(x,y-2,2,3,ink);l(x-2,y,x+5,y-2,cream);
  }
  function carry(a,u){
    const {d,e,r,l,disc,box}=a;
    d.save();d.translate(0,u.bob);
    for(const k of [-11,10]){
      disc(k,-3,3,3,blue);r(k,-4,1,2,gold);r(k+u.breeze,-3,2,1,cream);
    }
    box(-17,-7,35,4,bronze,gold);
    disc(-9,-10,8,6,red);r(-14,-7,22,2,honey);
    box(-16,-16,13,10,ice,white);
    head(a,{...u,side:true,rear:false},-9,-15);
    e(2,-10,10,5,ink);e(3,-10,9,4,sea);
    r(-6,-13,18,7,pine);r(-6,-13,17,5,teal);r(-5,-13,15,1,mint);
    for(const x of [-4,2,8]){r(x,-13,2,7,sea);r(x,-13,1,5,gold);}
    r(-6,-10,19,1,sea);r(-6,-9,19,1,water);
    r(-7,-14,3,8,ice);r(-6,-13,1,6,white);
    box(11,-11,7,5,rust,gold);r(13,-9,4,1,cream);
    for(const x of [12,15]){r(x,-12,1,2,ink);r(x,-12,1,1,gold);}
    if(sin(u.t*3)>.2){l(-1,-14,0,-16,ice);r(2,-15,1,1,white);}
    d.restore();
  }
  function feet(a,u){
    const {r,l,box}=a;
    for(const k of [-1,1]){
      const lift=u.walk?Math.max(0,round(k*cos(u.t*11.9)*3)):0;
      const x=(u.side?k*1:k*3)+(u.side?k*u.stride:0)+(u.guard||u.atk?k*2:0);
      const y=-lift-(u.win?-u.bob:0);
      const leg=u.id==='gpt'?bronze:u.quest&&(u.id==='mei'||u.small)?u.suit[2]:blue;
      l(2*k-2,-9+u.bob,x-2,y-3,ink,4);l(2*k-1,-8+u.bob,x-1,y-3,leg,2);
      const boot=u.small&&u.quest?green:u.quest&&u.id==='mei'?honey:u.id==='gpt'?sea:deep;
      box(x-2,y-4,5,4,boot,u.quest?(u.small?lemon:gold):steel);
      r(x+(u.side||k>0?2:-3),y-2,2,2,ink);r(x+(u.side||k>0?2:-2),y-2,1,1,u.small?lime:steel);
    }
  }
  function body(a,u){
    const {id,quest,small,rear,side,suit:[lo,mid,hi,lit]}=u;
    const {r,f,l,e,box,disc}=a;
    const cx=side?2:0;
    if(id==='gpt'){
      box(-7,-17,15,11,sea,teal);r(-5,-14,3,6,pine);r(5,-15,1,7,honey);
      box(cx-4,-15,9,5,honey,cream);r(cx-3,-13,7,1,ink);
      if(!rear){
        const len=u.cast||u.talk?7:4;
        r(cx-2,-12,5,len,cream);r(cx-2,-12,1,len,gold);
        for(let j=1;j<len;j+=2)r(cx-1,-12+j,j===3?2:3,1,bronze);
      }else{r(-2,-12,5,4,blue);r(-1,-11,3,1,mint);}
      return;
    }
    const hem=small?-4:-6;
    f([[-4,-18],[4,-18],[6,-14],[5,-11],[6,hem],[-6,hem],[-5,-11],[-6,-14]],ink);
    r(-4,-17,9,17+hem,lo);r(-3,-16,7,16+hem-1,mid);r(-2,-16,4,16+hem-1,hi);
    if(!quest){
      if(!rear){
        r(cx-2,-17,4,2,u.shade);r(cx-1,-15,2,1,lit);
        if(small||id==='jarrod'){l(cx+1,-13,cx+1,-10,cream);r(cx-1,-10,2,2,cream);}
      }
      r(-4,-8,9,1,lit);return;
    }
    if(id==='luna'){
      e(cx,-11,3,5,rear?green:lemon);r(cx-1,-13,2,1,cream);r(cx,-9,1,2,lime);
    }else if(id==='mei'){
      if(!rear)e(cx,-12,2,5,cream);
      for(const [x,y] of [[-4,-14],[-2,-10],[2,-13],[3,-9],[-4,-8]]){
        r(x,y,2,1,deep);r(x,y+1,1,1,rust);
      }
      r(-4,-16,9,2,wine);r(cx,-15,2,2,gold);
    }else{
      if(id==='jason'){
        f([[-5,-14],[-8,-4],[-3,-5],[0,-10],[5,-5],[6,-5],[5,-14]],pine);
        l(-7,-5,-3,-6,teal);l(-2,-14,-3,-7,lit);
        r(-5,-17,10,2,red);r(cx,-16,2,2,gold);
      }
      if(id==='ramya'){
        r(-4,-12,9,4,blue);r(-1,-12,3,3,water);r(-1,-11,2,1,ice);
        for(const k of [-1,1]){r(k*3,-16,1,6,navy);r(k*3,-12,1,1,gold);}
        if(rear){box(-4,-15,9,8,bronze,gold);r(-2,-13,5,2,teal);}
      }
      if(id==='jarrod'){r(-5,-17,11,3,teal);l(-4,-14,2,-9,bronze,2);l(-3,-14,3,-9,gold);}
      r(-4,-10,9,2,deep);r(cx-1,-10,3,2,gold);r(cx,-10,1,1,cream);
      if(id==='ramya'){box(-6,-11,5,5,rust,honey);r(-4,-9,1,1,gold);}
    }
  }
  // A blade almost as long as the knight is tall. Rotate the facets and
  // crossguard together about her hand as the edge clears her hood.
  function moonblade(a,u,x,y){
    const {r,l,f,disc,star}=a;
    const angle=u.atk?-1.5+u.punch*1.62:u.walk?-1.15+u.stride*.06:
      u.cast||u.win?-1.02:-1.22+u.breeze*.03;
    const c=cos(angle),s=sin(angle),n=u.win||u.cast?19:26;
    function at(i,j){return [round(x+c*i-s*j),round(y+s*i+c*j)];}
    function shape(color,...pairs){f(pairs.map(([i,j])=>at(i,j)),color);}
    shape(ink,[1,-3],[n-6,-4],[n+1,0],[n-6,4],[1,3]);
    shape(ice,[2,-2],[n-6,-3],[n-1,0],[n-6,3],[2,2]);
    shape(teal,[2,0],[n-2,0],[n-6,3],[2,2]);
    l(...at(3,-1),...at(n-6,-2),white);
    l(...at(5,0),...at(n-5,0),mint);
    l(...at(-4,0),...at(4,0),ink,2);l(...at(-4,0),...at(4,0),bronze);
    shape(ink,[4,-6],[2,-3],[2,3],[4,6],[0,4],[0,-4]);
    l(...at(2,-4),...at(2,4),gold,2);disc(...at(2,0),3,3,bronze);
    disc(...at(2,0),2,2,rose,gold);r(...at(2,0),1,1,white);
    r(...at(-2,-1),3,2,lemon);
    star(...at(n-7-round(sin(u.t*4)*4),-3),2,white);
  }
  function phone(a,u){
    const {box,r,e,l,star}=a,swipe=round(1.5*sin(u.t*5));
    const x=9,y=-18+u.breeze;
    l(4,-10,x,-9,ink,3);l(5,-10,x,-9,honey,2);
    box(x,y,8,12,wine,rose);r(x+1,y+2,6,8,sea);r(x+2,y+2,5,7,mint);
    r(x+2,y+3,3,2,white);r(x+3,y+6,3,1,teal);
    r(x+3,y+10,2,1,cream);r(x-1,y+7,3,3,cream);r(x+1,y+6+swipe,2,2,gold);
    r(x+7,y+7,2,2,honey);r(4,-18,2,1,mint);
    if(sin(u.t*3)>.25)star(x+6,y-3,1,mint);
  }
  function arms(a,u,k){
    const {r,l,disc,box}=a;
    const {quest,id,suit:[lo,mid,hi,lit]}=u;
    const front=k>0,robot=id==='gpt';
    let x=k*7,y=-10;
    if(u.walk){x+=k*u.stride;y-=Math.abs(u.stride)/2;}
    if(u.hit){x=k*9;y=-14;}
    if(u.atk&&front){x=7+u.reach;y=-18+u.reach;}
    if(u.guard){x=k*3+(u.side?4:0);y=-14;}
    if(u.win||u.cast){x=k*(u.win?9:10);y=u.win?-21:-17;}
    if(u.cough&&front){x=3;y=-16;}
    l(k*4-2,-17,x-2,y-2,ink,5);l(k*4-1,-16,x-1,y-1,robot?bronze:mid,3);
    r(k*5-1,-15,3,2,hi);r(k*5-1,-15,2,1,lit);
    if(robot||quest&&(id==='ramya'||id==='jason'))r(x-1,y-2,3,1,gold);
    const hand=robot?honey:quest&&(id==='mei'||id==='luna')?lit:u.skin;
    disc(x,round(y),2,2,hand);r(x-1,y-1,1,1,cream);
    if(u.cough&&front){r(x-3,y-3,5,4,ice);r(x-2,y-3,4,3,white);}
    if(!quest||!front||u.rear||u.down||u.guard||u.cough||u.hit)return;
    const dx=u.atk?round(u.punch*10):0;
    if(id==='jason'){
      const tx=x+(u.atk?dx+3:u.cast||u.win?2:7),ty=y+(u.atk?-12+dx:u.cast||u.win?-13:6);
      l(x-1,y-1,tx-1,ty-1,ink,3);l(x,y,tx,ty,steel,2);l(x,y,tx,ty,ice);r(tx,ty,1,1,white);
      const g=ty<y?-1:1;
      l(x+1+2*g,y-2,x+1-2*g,y+2,ink,2);l(x+1+2*g,y-2,x+1-2*g,y+2,gold);
      r(x-1,y,2,2,bronze);r(x,y,1,1,cream);
    }
    if(id==='ramya'){
      const tx=x+(u.atk?dx+1:3),ty=y+(u.atk?-9+round(dx*.74):-6);
      l(x-1,y-1,tx-1,ty-1,ink,3);l(x,y,tx,ty,steel);disc(tx,ty,3,3,ice);
      r(tx-1,ty-3,3,3,navy);r(tx,ty,1,1,steel);r(tx-2,ty,1,1,white);
    }
    if(id==='mei'&&u.atk)for(let j=-1;j<=1;j++)l(x+1,y+j*2,x+5,y-2+j*2,cream);
    if(id==='luna')moonblade(a,u,x,round(y));
    if(robot&&(u.cast||u.atk)){box(x-1,y-2,6,5,bronze,gold);r(x+3,y-1,2,3,mint);}
  }

  function motes(a,u){
    const {r,l,path,star}=a,{t,id}=u;
    const c={jason:gold,mei:rose,ramya:water,luna:lime,jarrod:'#e2b9ff',gpt:mint}[id];
    if(u.guard){
      path([7,-22,12,-20,13,-12,9,-7,6,-5],sea,2);
      path([8,-22,12,-20,13,-12,9,-7,6,-5],mint);star(13,-15+u.breeze*2,1,white);
    }
    if(u.atk&&u.punch>.2){
      const j=round(u.punch*5);
      path([9,-29,15,-27,20,-23,23,-16,22,-11,19,-8].slice(0,2+j*2),c);
      star(10+round(13*sin(j*.38)),-29+j*4,2,cream);
    }
    if(u.hit)star(-9,-21+u.breeze,2,scarlet);
    if(u.win||u.cast)for(let j=0;j<4;j++){
      const q=(t*1.6+j/4)%1;
      const x=(j%2?-1:1)*(10+round(sin(q*6.28+j)*4)),y=-14-round(q*20);
      if(id==='jarrod'&&j%2){r(x,y,3,2,c);l(x+2,y,x+2,y-4,c);r(x+3,y-4,2,1,gold);}
      else star(x,y,q>.25&&q<.75?2:1,c);
    }
    if(u.cough){l(9,-19,11,-20-u.breeze,ice);r(9,-17,2,1,white);}
  }
  // Scale the completed drawing, never the individual pixels. Fractional
  // child sizes otherwise leave seams between neighbouring scanlines.
  let cell;
  function draw(d,id,x,y,t=0,options={}){
    const u=state(id,t,options),s=options.scale||1;
    const {small,quest,teen,rear,bob}=u;
    const sled=id==='jarrod'&&u.pose==='carry';
    if(!cell){
      cell=document.createElement('canvas');
      cell.width=92;cell.height=54;
    }
    const ctx=cell.getContext('2d'),a=brush(ctx);
    ctx.clearRect(0,0,92,54);ctx.save();ctx.translate(46,48);
    a.e(0,0,sled?15:u.down?12:small?5:8,2,'#1d10284d');
    if(sled)carry(a,u);
    else{
      if(u.down){ctx.translate(14,-8);ctx.rotate(-Math.PI/2);}
      feet(a,u);
      ctx.translate(u.hit?-2:u.guard?1:round(u.punch*2),bob);
      if(quest&&id==='mei')curl(a,u);
      if(quest&&(id==='jason'||id==='jarrod')){
        const b=u.breeze,h=id==='jason'?red:teal;
        a.f([[-3,-17],[-10,-14+b],[-15,-15+b],[-10,-11+b],[-3,-13]],ink);
        a.l(-12,-14+b,-8,-13+b,h,2);a.l(-8,-13+b,-4,-16,h,2);
      }
      if(id==='ramya'&&!rear){
        for(let i=0;i<4;i++)a.disc(-6-round(sin(i+u.breeze)),-21+i*3,2,3,u.hair);
        a.r(-7,-11,3,2,gold);
      }
      if(id==='mei'&&!quest)a.e(-3,-18,5,6,u.lock);
      arms(a,u,-1);body(a,u);
      if(!u.cough)arms(a,u,1);
      if(id==='gpt')machineHead(a,u,0,-22);
      else if(!small||u.down)head(a,u,u.pose==='phone'?1:0,u.pose==='phone'?-20:-22);
      if(u.cough)arms(a,u,1);
      if(id==='mei'&&u.pose==='phone')phone(a,u);
      if(id==='jarrod'&&quest&&!u.cough&&!u.down){
        guitar(a,-3,-10,u.breeze+(u.atk?u.reach:0));
        if(!rear){a.r(-4,-12+u.breeze,3,2,u.skin);a.r(4,-16,3,2,u.skin);}
      }
      if(!u.down)motes(a,u);
    }
    ctx.restore();
    const w=round(46*(small?.84:teen?.94:1)*s),h=round(48*(small?.74:teen?.88:1)*s);
    d.save();d.imageSmoothingEnabled=false;d.translate(round(x),round(y));
    if(options.face==='left')d.scale(-1,1);
    d.drawImage(cell,-w,-h,2*w,round(h*54/48));
    // Keep the toddler's face and the two frog eyes legible at 1x.
    if(small&&!u.down){
      d.scale(s,s);
      head(brush(d),u,u.hit?-2:round(u.punch),-15+round(bob*.75));
    }
    d.restore();
  }

  // Dialogue portraits use a larger grid so the speaker can blink, speak and
  // change expression without resampling the field face. The eyes sit at y=24.
  function shoulders(a,u){
    const {r,l,f,e,path,disc,box}=a,{id,quest,suit:[dark,mid,base,glint]}=u;
    f([[1,50],[4,42],[10,38],[18,36],[29,36],[37,38],[43,42],[47,50]],ink);
    f([[3,50],[5,43],[12,39],[21,37],[32,37],[41,42],[45,50]],dark);
    f([[4,50],[7,43],[13,40],[19,39],[36,40],[39,45],[40,50]],mid);
    f([[5,50],[8,43],[14,41],[11,47],[20,50]],base);l(8,43,12,41,glint);
    r(19,33,11,7,ink);r(20,33,9,8,u.shade);r(21,37,5,4,u.skin);
    if(!quest){
      e(24,40,6,3,dark);e(24,39,5,2,u.shade);r(21,40,5,1,u.skin);
      if(id==='jarrod'||u.small){r(25,44,2,4,cream);r(26,44,4,1,cream);}
      return;
    }
    if(id==='mei'||u.small){
      e(24,47,9,7,cream);r(14,41,20,2,dark);r(16,42,16,2,glint);
      if(id==='mei'){
        r(15,39,18,4,wine);r(16,40,15,1,scarlet);
        disc(24,43,4,4,bronze);e(23,42,2,2,gold);r(22,41,2,1,cream);r(24,43,1,3,deep);
        for(const x of [7,11,34,39])r(x,x%3?44:41,3,2,deep);
      }else{r(23,43,2,5,green);r(23,44,2,2,gold);}
    }else if(id==='ramya'){
      for(const k of [-1,1]){
        const x=22+10*k;
        r(x,40,5,10,navy);r(x+1,41,2,9,blue);
        box(x,43,5,4,honey,cream);r(x+2,45,1,1,rust);
      }
      r(18,46,13,2,navy);r(20,47,9,1,water);
    }else{
      const c=id==='jason'?[wine,red,scarlet]:[pine,sea,teal];
      f([[9,35],[21,39],[29,38],[38,34],[36,42],[27,48],[18,48],[11,43]],ink);
      f([[11,37],[21,40],[28,40],[37,36],[35,41],[26,47],[19,47],[12,42]],c[0]);
      f([[11,37],[19,40],[34,40],[26,45],[15,43]],c[1]);
      l(13,39,25,43,c[2]);l(27,41,35,38,c[1]);
      if(id==='jason'){disc(31,43,4,4,honey);disc(31,43,2,2,teal,pine);r(30,42,1,1,white);}
      else{l(9,39,18,48,deep,5);l(10,40,18,48,rust,3);l(11,40,19,48,gold);}
    }
  }
  function ears(a,u){
    const {r,l,e,disc,f}=a,cat=u.id==='mei',b=u.breeze;
    disc(23,21,20,18,cat?bronze:moss);
    e(23,20,18,16,cat?honey:green);
    e(20,17,15,13,cat?gold:lime);
    for(const k of [-1,1]){
      const x=23+11*k;
      if(cat){
        f([[x-6*k,9],[x+8*k,0],[x+7*k,19],[x-1*k,15]],ink);
        f([[x-4*k,9],[x+6*k,3],[x+6*k,16],[x-1*k,14]],honey);
        f([[x-2*k,10],[x+5*k,5],[x+4*k,14]],rust);
        f([[x,10],[x+4*k,7],[x+3*k,13]],rose);
        for(const [j,y] of [[3,14],[7,19],[5,26],[6,31]]){
          r(x+j*k-1,y,3,2,deep);r(x+j*k-1,y+2,2,1,rust);
        }
        r(x-4*k-1,9,3,2,deep);r(x-4*k,11,2,1,bronze);
      }else{
        const y=9+(k>0?b:0);
        disc(x,y,8,8,moss);e(x,y-1,7,6,green);e(x-1,y-1,6,6,lime);
        disc(x,y,5,6,cream);
        if(u.blink){r(x-4,y-1,9,2,ink);r(x-3,y-3,7,1,gold);}
        else{e(x+1,y,3,4,ink);r(x-1,y-3,2,2,white);r(x+2,y+1,1,1,teal);}
        r(x-k*8,12,2,2,moss);
        r(x+6*k,21,2,2,lime);r(x+5*k,26,2,2,lemon);
      }
    }
    disc(23,26,16,13,cat?cream:wine);
    if(!cat){e(23,28,15,11,red);e(23,30,14,10,lemon);}
    else{
      f([[19,6],[27,6],[23,10]],bronze);
      r(22,10,3,2,deep);r(23,12,1,1,wine);
    }
  }
  function face(a,u){
    const {r,e,f,l,path,disc}=a;
    const {id,quest,teen,blink,talk,skin,light,blush,shade,hair,eyes,win,hit,small}=u;
    const cat=quest&&id==='mei',hood=cat||quest&&small,bald=id==='jason'&&!teen;
    if(!hood){
      for(const x of [10,36]){
        disc(x,25,3,4,shade);r(x-1,23,2,4,skin);
        if(id==='ramya'||id==='mei')disc(x,30,2,2,gold,bronze);
      }
      disc(23,20,13,15,shade);e(23,19,12,13,skin);
    }
    f([[10,19],[16,13],[32,13],[37,19],[36,29],[32,35],[27,38],[19,38],[13,34],[10,29]],ink);
    f([[11,19],[16,14],[30,14],[36,19],[35,29],[31,34],[27,37],[19,37],[14,33],[11,28]],shade);
    f([[12,19],[16,15],[29,15],[34,20],[33,29],[30,33],[26,36],[20,36],[14,32],[12,28]],skin);
    f([[12,18],[19,14],[26,15],[21,19],[15,21],[12,26]],light);
    l(13,28,16,32,light);r(17,33,4,1,light);
    if(bald){
      e(23,17,11,10,skin);e(20,14,7,5,light);e(24,16,7,5,skin);
      r(16,11,4,1,cream);r(15,12,2,1,cream);r(12,17,1,5,hair);r(34,17,1,5,hair);
    }
    const gy=small?25:24;
    for(const k of [-1,1]){
      const cx=23+k*6;
      e(cx+k,gy+5,3,1,blush);r(cx-2,gy+4,2,1,light);
      if(id==='jarrod'){
        r(cx-2,28,1,1,bronze);r(cx+1,29,1,1,rust);r(cx+2,27,1,1,bronze);
      }
      const brow=gy-(hit||u.guard?3:5);
      if(!small){l(cx-3*k,brow+(u.atk||u.guard?2:0),cx+3*k,brow-1,hair);r(cx-1,brow-1,4,1,hair);}
      if(u.pose==='phone'){
        r(cx-2,gy,6,3,white);r(cx,gy,4,3,ink);
        r(cx+1,gy,1,1,mint);r(cx-2,gy-1,6,1,ink);
      }else if(blink||win){
        r(cx-2,gy,5,1,ink);r(cx-1,gy+(win?-1:1),3,1,ink);
        if(hit)r(cx+3*k,gy-1,1,1,ink);
      }else{
        r(cx-2,gy-1,6,4,white);r(cx-1,gy-2,4,1,ice);
        r(cx-1,gy-2,4,4,ink);r(cx,gy+1,2,1,eyes);
        r(cx-1,gy-2,1,2,white);r(cx+2,gy+1,1,1,steel);
        r(cx-2,gy-2,6,1,ink);r(cx-1,gy-3,4,1,ink);
        if(id==='mei'||id==='ramya'){r(cx+3*k,gy-3,2,1,ink);r(cx+2*k,gy-2,2,1,ink);}
      }
    }
    if(u.glasses&&!cat){
      const rim=id==='mei'?hair:ink;
      for(const x of [11,24]){
        path([x,21,x+2,20,x+10,20,x+11,21,x+11,25,x+8,28,x+3,28,x,25,x,21],rim);
        r(x+1,21,10,1,rim);r(x+2,22,2,1,white);r(x+1,23,1,1,ice);r(x+8,27,2,1,ice);
      }
      r(21,22,4,1,rim);r(10,21,3,2,rim);r(34,21,3,2,rim);
    }
    r(23,25,1,3,light);r(24,27,1,2,shade);r(22,28,2,1,blush);
    if(cat){
      r(22,28,4,1,rust);r(23,29,2,1,rose);
      for(const k of [-1,1]){l(23+k*7,31,23+k*13,30,bronze);l(23+k*8,32,23+k*12,33,rust);}
    }
    if(bald){
      f([[12,28],[17,33],[19,31],[28,31],[31,33],[35,28],[32,35],[28,38],[19,38],[14,34]],hair);
      l(16,34,20,37,u.lock);r(20,36,8,2,u.lock);r(23,35,3,1,u.shine);
      r(20,31,8,3,shade);r(21,31,6,2,skin);
    }
    if(talk||hit||win){
      e(24,32,4,talk?3:2,wine);r(21,31,6,1,cream);r(22,33,4,1,rose);
    }else{
      r(21,32,6,1,wine);r(27,31,1,1,wine);r(20,u.cough?33:31,1,1,wine);
      if(!bald)r(22,33,4,1,light);
    }
  }
  function curls(a,u){
    const {r,e,l,f,path,disc}=a;
    const {id,hair,lock,shine,small,quest,breeze}=u;
    const hood=quest&&(small||id==='mei');
    if(id==='jason'&&!u.teen){
      if(quest){
        r(10,14,27,4,wine);r(11,14,25,2,red);l(11,14,25,14,scarlet);
        f([[22,14],[27,11],[31,15],[27,19]],bronze);
        f([[23,15],[27,12],[30,15],[27,18]],gold);r(26,14,2,2,white);
      }
      return;
    }
    const y=hood?14:8;
    if(!hood){
      f([[8,23],[7,16],[5,17],[8,10],[5,9],[14,6],[12,3],[22,5],[25,2],[33,6],[38,5],[37,10],[42,11],[38,18],[36,24],[33,21],[31,15],[22,18],[23,15],[14,20],[13,17]],ink);
      f([[9,20],[10,14],[8,14],[11,10],[9,9],[17,7],[16,5],[22,7],[25,4],[32,8],[37,7],[35,11],[39,12],[36,16],[35,21],[32,14],[19,13],[11,19]],hair);
      path([11,12,18,8,22,9,28,7,34,10],shine,2);
      if(id==='jarrod'){r(12,10,5,1,gold);r(23,8,3,1,honey);r(31,10,3,1,honey);}
    }
    const h=hood?4:8;
    for(let i=0;i<4;i++){
      const x=11+5*i;
      const tip=x+(i===0?1:-1)+breeze;
      f([[x,y+1],[x+7,y],[x+5,y+h-1],[tip,y+h+(i%2?1:3)]],lock);
      f([[x,y],[x+6,y],[x+3,y+h-1],[tip,y+h+1]],hair);
      l(x+1,y+1,x+3,y+1,shine);
    }
    if(!quest&&small){
      for(const x of [6,12])disc(x,14,4,4,red);
      disc(9,14,3,3,rose,wine);r(8,13,2,1,cream);
    }
    if(id==='ramya'){
      r(23,18,2,2,red);
      if(quest){
        r(8,10,31,4,rust);r(9,10,29,1,honey);
        for(const x of [16,31]){
          disc(x,11,7,6,bronze);e(x-1,10,5,5,gold);
          disc(x,11,5,4,sea);l(x-3,12,x+1,8,water,2);r(x-1,10,2,2,white);r(x+2,13,2,1,mint);
          r(x-2,6,4,1,cream);
        }
        r(22,10,4,2,gold);
      }
    }
  }
  function automaton(a,u){
    const {r,l,e,box,disc,star,path}=a,k=u.breeze;
    box(6,35,36,18,pine,teal);box(12,37,24,14,sea,mint);
    box(16,39,16,5,honey,gold);r(18,41,12,1,navy);
    r(19,42,10,7,cream);r(19,42,1,6,gold);r(20,43,6,1,bronze);r(20,45,8,1,bronze);
    l(19,14,14+k,4,ink,3);l(20,14,15+k,4,honey);
    disc(15+k,5,4,4,bronze);e(14+k,4,2,2,gold);r(13+k,3,2,1,white);
    for(const x of [6,41]){
      disc(x,24,6,8,rust);e(x-1,23,4,6,honey);r(x-3,21,4,1,gold);
      box(x-2,22,5,6,sea,teal);
    }
    box(5,12,38,25,bronze,gold);box(8,10,32,29,honey,cream);
    r(10,12,28,3,gold);r(12,12,13,1,white);
    box(8,15,32,20,pine,sea);r(10,17,28,15,navy);
    for(let y=18;y<33;y+=3)r(10,y,28,1,'#304262');
    for(const x of [17,30]){
      if(u.win||u.blink)path([x-3,23,x-1,21,x+1,21,x+3,23],mint,2);
      else{e(x,22,3,4,sea);r(x-1,19,4,7,mint);r(x,19,2,2,white);}
      r(x-3,27,6,1,u.hit?rose:water);
    }
    if(u.talk)disc(24,29,3,2,sea,mint);
    else path([20,28,22,30,26,30,28,28],mint);
    for(const x of [11,35]){r(x,35,2,2,rust);r(x,35,1,1,white);}
    if(u.win||u.cast)star(36,8,3,white);
  }
  function closeUpProp(a,u){
    const {r,f,l,disc,box,star}=a;
    if(u.id==='luna'&&u.quest){
      f([[29,45],[43,19],[53,14],[52,27],[36,49]],ink);
      f([[31,45],[44,20],[50,17],[51,26],[35,48]],ice);
      f([[33,46],[50,17],[51,26],[35,48]],teal);
      l(32,42,44,22,white);l(35,42,44,27,mint);
      star(42,25+2*u.breeze,2);
      f([[24,39],[33,42],[41,48],[36,51],[26,46]],ink);l(26,41,37,47,gold,2);
      disc(32,46,4,4,honey);disc(32,46,2,2,red,gold);r(31,45,2,1,white);
    }
    if(u.id==='mei'&&u.pose==='phone'){
      const top=28+u.breeze;
      box(30,top,14,23,wine,scarlet);
      r(31,top+2,11,15,red);r(40,top+1,2,16,rose);
      disc(34,top+4,2,2,navy);r(33,top+3,1,1,mint);
      for(const x of [34,37,40])r(x-1,top+10,2,2,cream);
      r(35,top+12,4,3,gold);
      disc(42,top+15,3,4,honey);r(40,top+12,3,4,cream);
      r(27,29,3,1,mint);
    }
  }
  function portrait(d,id,x,y,t=0,options={}){
    const u=state(id,t,options),a=brush(d),{r,e,l,f,disc}=a;
    d.save();d.translate(round(x),round(y));
    d.beginPath();d.rect(0,0,48,48);d.clip();d.translate(0,u.cough?u.bob:u.win?round(u.bob/2):u.bob);
    if(id==='gpt')automaton(a,u);
    else{
      const hood=u.quest&&(id==='mei'||u.small);
      if(!hood&&(id==='mei'||id==='ramya'||u.small)){
        disc(23,23,17,19,u.hair);
        for(const k of [-1,1]){
          const p=23+15*k;
          f([[p-3,15],[p+1,19],[p+2*k,29],[p+3*k,36],[p-1,39],[p-4,35]],u.lock);
          l(p,25,p+k,34,u.shine);
        }
      }
      if(id==='jason'&&u.quest){
        const b=u.breeze;
        f([[15,21],[6,15],[1,16],[6,11],[-3,4],[10,5],[5,0],[29,1],[36,6],[32,17]],ink);
        f([[14,19],[7,13],[4,15],[9,11],[1,7+b],[14,7],[9,2],[25,2],[34,6],[28,13]],wine);
        f([[18,14],[6,8+b],[17,9],[12,3],[24,3],[31,7]],red);
        l(8,8+b,17,11,scarlet);l(14,3,25,5,scarlet);r(19,4,3,1,gold);
      }
      shoulders(a,u);
      if(hood)ears(a,u);
      face(a,u);curls(a,u);
      if(id==='jarrod'&&(u.cough||u.pose==='carry')){
        f([[9,47],[14,38],[24,31],[30,36],[34,46]],ice);l(14,39,23,33,white,3);
        disc(15,42,5,5,u.skin);l(12,40,17,36,u.light,2);
        r(32,29,2,1,white);r(34,27,1,1,ice);
      }
      if(id==='ramya'&&u.quest){
        disc(40,38,5,5,ice);r(38,33,5,5,navy);l(38,41,34,49,navy,4);l(39,41,35,48,steel,2);
      }
      closeUpProp(a,u);
    }
    d.restore();
  }

  // Modernity's four imitations. The clothes and hair follow the household
  // presets, but the hollow faces and unraveling silhouettes belong to the spell.
  function shade(d,id,x,y,t=0){
    const {r,l,e,f,path,disc}=brush(d);
    const mark=id==='mark',susie=id==='susie',roopa=id==='roopa',satish=id==='satish';
    const phase=t*3+(mark?0:susie?1.7:roopa?3.1:4.8);
    const rise=round(sin(phase)),wave=round(sin(phase*1.7));
    const coat=roopa?'#b45089':satish?'#4778ab':susie?'#ccdbbe':'#94a9b6';
    const cloth=roopa?'#6c386a':satish?'#293969':susie?'#679797':'#536680';
    const flesh=roopa||satish?'#588785':'#88bb9b',pallor=roopa||satish?'#83b99c':'#baefb7';
    const dark='#17243a',dim='#375666',glow='#7afad5';
    d.save();d.translate(round(x),round(y));
    e(0,0,7,1,'#27153580');
    d.translate(0,rise-(satish?1:0));d.globalAlpha*=.91;
    e(0,-18,9,11,'#6cfadf2e');
    for(let j=0;j<4;j++){
      const q=(t*.7+j*.25)%1;
      const sx=round((j%2?1:-1)*(7+2*sin(phase+j)));
      r(sx,-1-round(26*q),1,2,j%2?mint:'#c795ff');
    }
    // Each hem dissolves into ribbons instead of planted shoes.
    for(let j=-2;j<=2;j++){
      const px=j*2,tip=-3+round(sin(phase+j*2)*2);
      f([[px-2,-10],[px+2,-10],[px+3,-5],[px+wave+2,tip]],j%2?dim:dark);
      l(px,-8,px+wave+1,tip,j%2?cloth:sea);
      r(px+wave+1,tip,1,1,j%2?glow:water);
    }
    if(susie){e(2,-18,6,8,dark);l(5,-22,7,-15,steel);}
    if(roopa){
      disc(6,-21,3,4,dark);path([5,-22,7,-18,7+wave,-14,4,-12],dark,2);
      r(5,-23,3,1,rose);r(7,-18,1,2,steel);
    }
    // Crooked hand reaching from behind the far shoulder.
    path([-3,-15,-7,-13,-10,-14+wave],dark,3);
    l(-5,-14,-10,-14+wave,flesh);r(-10,-15+wave,1,2,pallor);
    f([[-6,-16],[4,-17],[6,-12],[7,-5],[2,-8],[0,-6],[-4,-9],[-6,-7]],dark);
    f([[-5,-15],[3,-16],[5,-12],[5,-7],[1,-9],[-1,-7],[-4,-10]],cloth);
    f([[-5,-15],[1,-15],[3,-11],[2,-8],[-2,-10],[-3,-9]],coat);
    if(roopa||susie){
      r(-3,-12,3,1,cream);r(-2,-13,1,3,cream);r(-2,-12,1,1,rose);
      r(2,-10,2,1,mint);r(2,-9,1,2,mint);
    }else{
      r(-2,-9,5,1,blue);r(1,-9,1,1,ice);
      if(satish){r(-3,-14,6,1,water);r(-1,-13,1,3,pine);}
    }
    d.save();d.translate(-1,wave);
    disc(0,-22,6,7,dark);e(-1,-22,5,6,flesh);
    f([[-6,-24],[3,-25],[2,-19],[0,-17],[-5,-18]],pallor);
    if(mark){
      r(-5,-26,10,2,dim);r(-4,-28,8,2,steel);l(-4,-27,2,-28,ice);
      r(3,-25,2,4,steel);r(4,-24,1,2,cream);
    }else{
      f([[-7,-24],[-4,-29],[1,-30],[6,-26],[5,-18],[3,-19],[1,-25],[-3,-23],[-2,-25]],dark);
      l(-4,-26,0,-28,susie?ice:dim);l(1,-27,4,-24,steel);
      if(susie){l(2,-26,4,-20,ice);r(-6,-25,1,4,steel);}
      if(satish){l(-4,-25,0,-26,steel);r(4,-24,1,3,dim);}
      if(roopa)r(-3,-24,1,1,rose);
    }
    for(const cx of [-5,0]){
      if(mark||satish){r(cx-2,-23,5,4,ink);r(cx-1,-23,3,1,steel);}
      e(cx,-21,2,1,dark);r(cx,-21,1,1,wave>0?white:mint);r(cx-1,-20,1,2,dim);
    }
    if(mark||satish)r(1,-22,4,1,ink);
    if(roopa)disc(4,-18,2,2,dark,gold);
    if(susie)r(4,-19,2,2,cream);
    r(-4,-18,4,2,ink);r(-3,-18,1,1,pallor);r(-1,-17,1,1,flesh);
    d.restore();
    // The near elbow lags the head by half a beat.
    const elbow=-10-rise;
    path([3,-15,2,elbow,-5,elbow-1,-8,elbow+1],dark,3);
    l(4,-14,3,elbow,coat,2);l(3,elbow+1,-5,elbow,flesh,2);
    l(-5,elbow,-8,elbow+1,pallor);r(-8,elbow+2,1,2,pallor);r(-6,elbow+2,1,1,glow);
    if(wave===1)r(-3,-7,10,1,'#83fdda82');
    d.restore();
  }
  return {draw,portrait,shade};
})();
