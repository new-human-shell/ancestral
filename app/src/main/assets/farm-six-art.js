/* Field, menus and fights use the same household sprites. Only the cloud, GPT,
   combat effects and the mirror’s illusions are drawn here. */
'use strict';
window.FarmSixArt=(()=>{
  const ink='#21172f',deep='#372640',wine='#792c45',red='#c73d45',scarlet='#f46a49',
    rust='#934832',bronze='#b66138',honey='#ea963e',gold='#ffce64',cream='#fff1b7',white='#fffae8',
    navy='#222944',blue='#344765',steel='#7394ab',ice='#c1e8ef',water='#59c8dc',
    pine='#134459',sea='#176a75',teal='#28aaa2',mint='#78f3cd',
    moss='#31634d',green='#5fab46',lime='#b0df5e',lemon='#e0fa96',rose='#ff8e86';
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
    return {id,face,quest:true,suit:[pine,sea,teal,mint],pose,t,walk,win,cough,hit,guard,cast,atk,down,stride,punch,bob,blink,
      side:face==='left'||face==='right',rear:face==='up',talk:pose==='talk'&&sin(t*18)>-.1,
      breeze:round(sin(phase+1)),reach:round(punch*6)};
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
    if(robot&&(u.cast||u.atk)){box(x-1,y-2,6,5,bronze,gold);r(x+3,y-1,2,3,mint);}
  }

  function motes(a,u){
    const {r,l,path,star}=a,{t,id}=u;
    const c={jason:gold,mei:rose,ramya:water,luna:lime,jarrod:'#e2b9ff',gpt:mint,yhwh:iris}[id];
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
  // One cloud silhouette throughout the game. No permanent lightning,
  // luminous piping, face or sprout grows out of the smoke itself.
  const soot='#0b0d1b',ash='#181829',dusk='#29273d',slate='#433f5f',
    mist='#737592',edge='#c8cee3',indigo='#1f3674',lapis='#3157b5',iris='#87abff';
  function storm(a,u){
    const {t,down}=u;
    // The airborne form stays quiet between attacks. Plant Seed only
    // releases a kernel when the hand actually opens.
    a.e(0,0,29,3,'#0b0d1b88');
    FarmWeather.drawCloud(a.d,u.hit?2:0,-44+(down?17:round(sin(t*2.4)*2)),92,t);
  }
  // The party cloud is the farm weather at the same human scale. Only
  // an occasional falling seed appears outside the moving smoke.
  function weather(a,u){
    const {e,r,l,star}=a,{t}=u;
    const bob=round(sin(t*2.7)*2);
    e(0,0,12+bob,2,'#17122d55');
    const fall=t%4.8;
    if(fall<1.5){
      const q=Math.min(1,fall/.82),v=Math.max(0,1-Math.abs(1.01-fall)*5.3);
      const x=round(-4-4*q+2*sin(q*4)),y=round(-13+12*q*q-3*v);
      if(fall<1.17){
        r(x-1,y-1,3,3,bronze);l(x,y+1,x+1,y-1,gold);r(x,y-1,1,1,white);
      }else{
        l(x,y,x,y-3,moss);l(x,y-2,x-3,y-4,green,2);l(x,y-2,x+2,y-5,lime,2);
        if(fall>1.3)star(x+2,y-4,1,cream);
      }
    }
    FarmWeather.drawCloud(a.d,0,-23+bob,54,t);
  }
  // Large field reveal. Draw the eyes and hanging jewel in screen space
  // relative to the head so the earring stays on the right of the picture.
  const raven='#080b17',charcoal='#161c34',plume='#263050',quill='#424f80',
    shadowBlue='#586797',lavender='#8e9bd5',lightBlue='#b9c5f0',glaze='#d9ddf7',
    yellow='#ffdb61',umber='#ba722d',lip='#431a32',tooth='#ffe493';
  // A split husk with two pointed seed leaves. The
  // same little drawing travels from the palm into the planting bed.
  function kernel(d,x,y,growth=1,face=1){
    const {poly,rect}=FarmArt.brush(d);
    d.save();d.translate(round(x),round(y));d.scale(face,1);
    poly([[-5,-3],[1,-2],[5,0],[2,4],[-2,3]],raven);
    poly([[-4,-2],[1,-1],[4,0],[1,3],[-1,2]],bronze);
    poly([[-4,-2],[1,-1],[3,0],[0,1]],gold);
    rect(-2,-1,2,1,cream);rect(0,1,2,1,honey);
    if(growth>.12){
      const k=round(5*growth);
      rect(1,-k,1,k,moss);
      poly([[1,-2],[1-k,-k],[0,-k],[2,-3]],green);
      poly([[1,-3],[3,-k-1],[3+k,-k-2],[k,-3]],moss);
      poly([[1,-3],[4,-k-1],[k+2,-k-2],[k-1,-4]],lime);
      rect(1,-3,1,2,lemon);
      if(k>3){rect(-2,-5,2,1,lime);rect(5,-6,1,1,lemon);}
    }
    d.restore();
  }
  function sowerHead(a,u){
    const {d,r,l,e,f,path}=a;
    d.save();d.translate(round(2*sin(3*u.t)),-61+(u.hit?2:0));if(u.face==='left')d.scale(-1,1);
    // The silhouette leans against the updraft. Groups of highlighted
    // spines break the outer edge rather than outlining every hair.
    f([[-13,1],[-22,-9],[-18,-8],[-25,-18],[-19,-15],[-24,-25],[-15,-21],
      [-18,-26],[-10,-23],[-9,-26],[-3,-23],[-4,-27],[4,-24],[7,-26],[9,-22],
      [15,-26],[15,-20],[21,-24],[18,-16],[23,-19],[18,-10],[22,-12],[14,1]],raven);
    for(const [x,y,u,v] of [[-23,-17,-14,-3],[-22,-23,-12,-8],[-16,-25,-8,-13],
      [-9,-26,-5,-12],[-3,-26,1,-7],[7,-25,3,-13],[14,-24,11,-13],[20,-21,14,-7]]){
      f([[x,y],[u+3,v-2],[u,v],[u-2,v-4]],x<0?plume:charcoal);
      l(x,y+1,u,v-2,x<1?quill:plume);
    }
    path([-20,-19,-15,-13,-13,-6],shadowBlue);
    path([-14,-23,-10,-17,-9,-13],shadowBlue);
    path([-4,-25,-1,-18,0,-10],shadowBlue);
    r(-16,-17,1,2,lavender);r(-2,-22,1,3,lavender);
    for(const k of [-1,1]){
      f([[k*11,-2],[k*16,-3],[k*17,0],[k*15,4],[k*12,5]],raven);
      f([[k*12,-1],[k*15,-2],[k*16,0],[k*14,3],[k*12,3]],k<0?lavender:shadowBlue);
      l(k*15,-1,k*14,1,plume);
    }
    // High forehead, narrow brow bridge and the small flat plane of the nose.
    f([[-13,-4],[-12,-10],[-9,-14],[-6,-15],[-3,-12],[1,-6],[4,-11],[9,-14],[13,-9],
      [14,-3],[12,6],[9,12],[5,20],[1,22],[-5,20],[-11,11],[-13,5]],raven);
    f([[-12,-5],[-11,-10],[-8,-13],[-6,-14],[-2,-11],[1,-5],[6,-11],[9,-13],[12,-8],
      [12,4],[9,10],[6,17],[3,20],[-3,20],[-8,13],[-11,7]],shadowBlue);
    f([[-12,-3],[-10,-10],[-8,-12],[-6,-13],[-2,-10],[0,-4],[8,-11],[11,-7],[8,4],
      [10,6],[6,15],[1,18],[-5,17],[-10,8]],lavender);
    f([[-11,-5],[-7,-10],[-2,-8],[0,-3],[3,-5],[8,-6],[11,-4],[9,5],[6,9],[9,11],
      [6,15],[3,17],[-5,16],[-9,11],[-11,5]],lightBlue);
    f([[-11,1],[-4,3],[1,1],[0,6],[-3,8],[-7,7],[-10,6]],glaze);
    f([[3,3],[11,0],[10,6],[7,9],[3,8]],lavender);
    f([[-10,6],[-6,9],[-1,9],[4,10],[9,8],[6,15],[0,16],[-6,15]],shadowBlue);
    for(const k of [-1,1]){
      const x=k*7;
      path([k*2,-3,k*6,-6,k*9,-6,k*11,-5],k<0?lavender:shadowBlue);
      f([[k*12,-4],[k*4,-3],[k,0],[k*3,3],[k*7,5],[k*11,3]],plume);
      e(x,0,4,4,raven);
      if(u.blink){
        l(x-3,0,x+3,0,umber);r(x-2,0,4,1,yellow);
      }else{
        e(x,0,3,3,yellow);
        l(x-2,2,x+2,2,'#f1ab39');r(x,3,1,1,umber);
        r(x-2,-2,2,1,white);r(x-1,-1,1,1,white);
        r(x+(k<0?-2:1),-1,2,3,raven);
      }
      l(0,1,k*3,0,raven,2);l(k*3,3,k*5,4,shadowBlue);
      r(k*9,4,1,1,glaze);
    }
    path([-3,6,-2,4,-1,4],plume);path([1,4,2,4,3,6],plume);
    r(-3,6,2,1,shadowBlue);r(2,6,2,1,shadowBlue);r(-1,4,2,3,glaze);
    // Two serrated rows. There is still space between them when he smiles.
    const open=Number(u.talk||u.cast||u.atk),jaw=15+open;
    f([[-12,5],[-7,9],[6,9],[12,5],[8,11],[6,jaw+1],[-5,jaw+1],[-8,11]],raven);
    f([[-6,10],[6,10],[5,jaw],[-5,jaw]],lip);
    r(-5,12,11,open+1,'#933642');
    for(let j=-5;j<=5;j++){
      const n=Number(j%2===0);
      r(j,10,1,1+n,n?tooth:umber);
      r(j,jaw-1,1,1,n?umber:tooth);
      if(j===-3||j===1)r(j,jaw-2,1,1,umber);
    }
    l(-8,9,-10,7,raven);l(8,9,10,7,raven);
    l(-4,jaw+1,3,jaw+1,lavender);
    path([-4,17,0,18,4,17],lightBlue);r(-1,17,3,1,raven);r(0,18,1,1,plume);
    const x=14+round(sin(u.t*3));
    l(14,3,x,10,navy,2);l(14,3,x,10,edge);
    r(14,4,1,1,white);r(x,7,1,1,white);
    f([[x,8],[x+3,11],[x,14],[x-2,11]],steel);
    r(x-1,10,3,2,ice);r(x,10,1,1,white);
    d.restore();
  }

  function sower(a,u){
    const {d,e,r,l,f,path,star,disc}=a,{t,cast,atk,hit}=u;
    const wave=round(2*sin(t*2.9)),power=cast||atk;
    e(0,0,22,3,'#0b0d1b88');
    d.save();d.translate(hit?-2:0,wave-1);
    for(let j=0;j<12;j++){
      const k=t*.6+j*Math.PI/6,x=round(33*cos(k)),y=round(-56+26*sin(k));
      r(x,y,1,2,iris);if(!(j%3))star(x,y,2,gold);
    }
    for(const k of [-1,1]){
      d.save();d.scale(k,1);
      // Boots and silver-buckled trousers, swaying under the weight of the chain.
      f([[-2,-25],[10,-27],[9,-18],[12,-12],[10,-5],[15,-2],[14,0],[5,-1],[2,-13],[-1,-17]],raven);
      f([[2,-21],[8,-23],[7,-17],[9,-12],[8,-5],[6,-7]],plume);
      l(5,-11,10,-12,steel);l(6,-10,8,-10,ice);l(7,-3,11,-2,quill);
      // Arm, then the large swept feathers on top.
      f([[12,-48],[27,-45],[28,-35],[33,-25],[31,-19],[24,-27],[21,-32],[13,-34]],raven);
      f([[16,-46],[24,-42],[24,-35],[30,-26],[27,-26],[21,-30]],plume);
      l(19,-41,22,-34,quill,2);l(26,-27,30,-30,steel,2);
      for(const [j,[x,y,bx,by]] of [[42,-65,12,-47],[36,-67,12,-46],[47,-56,14,-44],
        [49,-46,13,-43],[44,-36,12,-42],[35,-31,13,-42],[29,-32,10,-44]].entries()){
        const v=y+round(2*sin(t*2+j+k));
        f([[bx,by-9],[x-7,v-3],[x,v],[x-3,v],[x+1,v+6],[x-8,v+3],[bx+2,by+5]],raven);
        f([[bx,by-5],[x-6,v],[x-2,v+2],[x-8,v+1],[bx+9,by+3]],charcoal);
        path([bx+2,by,bx+10,round((v+by)/2)-1,x-6,v],plume,2);
        if((j+k)%2)l(bx+9,(by+v)/2,x-6,v,quill);
      }
      d.restore();
    }
    f([[-14,-49],[13,-49],[17,-39],[11,-29],[10,-23],[-10,-23],[-12,-30],[-18,-40]],raven);
    f([[-15,-41],[0,-43],[14,-43],[10,-31],[6,-26],[-9,-27],[-11,-33]],plume);
    for(const k of [-1,1]){
      d.save();d.scale(k,1);
      f([[1,-38],[12,-42],[12,-34],[6,-32],[1,-33]],k<0?quill:charcoal);
      path([1,-31,7,-31,10,-34],raven);
      path([2,-36,8,-37,11,-39],k<0?shadowBlue:quill,2);
      l(2,-29,6,-30,quill);
      d.restore();
    }
    path([-11,-26,0,-23,10,-26],raven,5);
    path([-12,-25,0,-22,10,-25],steel);
    for(const x of [-8,-4,5,9])r(x,-25,2,2,ice);
    disc(0,-23,4,4,steel,raven);sprout(a,0,-22);
    path([0,-22,6,-16,13,-18],steel);
    for(let j=0;j<4;j++)r(1+3*j,-21+Math.min(j*2,4),1,2,edge);
    // The bare collar is scalloped with short pieces of silver.
    f([[-13,-58],[-22,-50],[-15,-43],[0,-35],[16,-44],[21,-51],[11,-58]],raven);
    f([[-12,-57],[-21,-50],[-15,-45],[0,-37],[16,-45],[19,-50],[12,-57]],shadowBlue);
    f([[-12,-57],[-19,-50],[-14,-46],[0,-38],[7,-44],[1,-50]],lightBlue);
    path([-13,-54,-15,-48,-9,-45],lavender,2);
    path([11,-54,12,-49,6,-44],plume,2);
    for(const k of [-1,1])for(const [x,y] of [[18,-48],[14,-44],[10,-42],[6,-40],[2,-38]]){
      l(k*x,y,k*(x+1),y+3,raven,3);l(k*x+1,y,k*(x+1)+1,y+2,steel,2);r(k*x+1,y,1,2,white);
    }
    sowerHead(a,u);
    // A hand opens under the golden seed. The other reaches for the player.
    for(const k of [-1,1]){
      d.save();d.scale(k,1);
      const rise=sin((u.progress??.4)*Math.PI);
      const y=-21-(power?round((k<0?17:7)*rise):0)+wave+round(2*sin(t*4+k));
      l(29,-25,35,y,raven,6);l(29,-25,35,y,quill,3);
      path([32,y-1,37,y+1,40,y-3],raven,4);
      for(let j=0;j<3;j++){
        const v=y+2*j;
        path([34,v,40+j,v-1,42+j,v-4],raven,2);
        path([35,v,40+j,v-1,42+j,v-4],j===1?edge:steel);
      }
      if(k<0){
        const v=y-9+round(2*sin(t*4));
        kernel(d,37,v,1);
        if(power||wave===2)star(43,v-6,power?3:1,white);
      }else if(power)star(42,y-5,4,ice);
      d.restore();
    }
    d.restore();
  }
  const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
  // Root, two handles, tip, width. Swept crown feathers transition
  // into heavier curls behind the ear. Stagger their highlights too.
  const locks=[
    [3,-11,-10,-21,-19,-14,-28,-21,4],
    [1,-8,-11,-20,-24,-6,-37,-13,5],
    [-3,-6,-12,-17,-29,-3,-48,-7,6],
    [-5,-3,-17,-9,-29,9,-56,1,6],
    [0,0,-12,-6,-23,16,-53,10,7],
    [1,3,-7,-5,-22,23,-44,16,7],
    [4,6,-2,1,-13,24,-35,24,6],
    [7,7,3,14,-8,26,-25,27,4],
    [8,-8,1,-19,-9,-12,-24,-23,3],
    [6,-5,-4,-14,-19,1,-39,-7,4],
    [8,0,-1,-9,-14,16,-43,8,5],
    [8,4,8,14,-4,17,-17,24,3]
  ];
  // Each lock has a fixed root and tangent on the skull. Curl travels
  // down its length, with the fine ends catching the wind last. Stroke
  // both edges along the curve normal so a bend never breaks a strand.
  function mane(a,u,gust,glance){
    const {d,e,r,path,l,f,star}=a,{t}=u;
    const nod=sin(1.85*t+.5),dip=2+1.5*nod+(u.guard?4:0)+(u.hit?5:0);
    d.save();d.translate(round(2*nod+3*glance),-68+round(dip));
    e(-1,0,14,15,raven);
    if(glance>.1){
      const x=round(9+10*glance);
      f([[4,-8],[x-3,-9],[x,-3],[x-1,1],[x+2,5],[x,6],[x-2,12],[x-6,14],[4,12]],raven);
      f([[5,-7],[x-4,-8],[x-1,-3],[x-2,1],[x,4],[x-4,5],[x-2,6],[x-4,12],[8,11]],lavender);
      f([[x-6,4],[x-2,3],[x-4,6],[x-7,6]],glaze);
      path([x-8,-3,x-3,-4,x-1,-2],raven,2);
      e(x-5,0,4,4,raven);
      if(!u.blink&&glance>.48){
        e(x-4,0,2,2,yellow);r(x-3,-1,1,3,raven);r(x-5,-1,1,1,white);
      }else l(x-7,1,x-2,0,umber);
      path([x-8,5,x-6,8,x-2,7],raven,2);r(x-4,8,2,1,cream);
      if(glance>.7){r(x-6,7,1,2,tooth);r(x-4,10,1,1,plume);}
    }
    const flow=sin(t*2.8-.4);
    for(let i=0;i<locks.length;i++){
      const [x,y,b,c,m,n,end,tail,width]=locks[i];
      const phase=t*3.8-i*.48;
      const sweep=gust*(i<3?2:8)+flow*3;
      const bend=3*sin(phase-1.4)-gust*5;
      const tipX=end-sweep+3*sin(phase-1.8),tipY=tail+(i===0||i===8?6+3*sin(phase-2.7):5*sin(phase-2.7)-gust*(i<2?1:9));
      const strand=(j)=>{
        const q=j/15,k=1-q;
        return [k*k*k*x+3*k*k*q*b+3*k*q*q*(m-sweep*.48)+q*q*q*tipX,
          k*k*k*y+3*k*k*q*c+3*k*q*q*(n+bend)+q*q*q*tipY+
          2.6*q*q*sin(phase-5*q)];
      };
      const spine=Array.from({length:16},(_,j)=>{
        const [x,y]=strand(j);
        // In the party line the wind blows down into his cape. Leave
        // clear space above the shorter curls for the back row.
        if(u.companion){
          const drop=smooth((-x-10)/28);
          return [x+drop*9,y+drop*13];
        }
        return [x,y];
      });
      const edgeAt=(j,offset)=>{
        const [px,py]=spine[j],a=spine[Math.max(0,j-1)],b=spine[Math.min(15,j+1)];
        const dx=b[0]-a[0],dy=b[1]-a[1],k=offset/Math.max(.1,Math.hypot(dx,dy));
        return [round(px-k*dy),round(py+k*dx)];
      };
      const lo=[],hi=[],lit=[],glint=[];
      for(let j=0;j<16;j++){
        const w=width*(.57+.52*sin(j*.26))*(1-(j/15)**2);
        lo.push(edgeAt(j,-w));hi.push(edgeAt(j,w));
        lit.push(edgeAt(j,w*.47));glint.push(edgeAt(j,w*.68));
      }
      f(lo.concat(hi.reverse()),raven);
      path(spine.slice(-6).flat(),raven);
      f(lit.concat(spine.slice().reverse()),i%3?plume:charcoal);
      path(lit.slice(1,14).flat(),i%3?quill:plume);
      if(i%3!==1)path(glint.slice(4,9).flat(),i===0?lavender:shadowBlue);
    }
    // A sharp sideburn frames the moving eye. The pin swings below it.
    const x=11-round(5*glance);
    f([[x+1,-5],[x-4,-3],[x-5,9],[x-8,15],[x+1,7]],raven);
    path([x+1,-4,x-3,5,x-6,11],plume,2);
    path([x+2,-1,x+4,1,x+3,5,x+1,6],lavender,2);
    const bx=x+3+round(2*sin(3.7*t+.6));
    l(x+3,4,bx,11,gold);star(bx,11,2,ice);
    d.restore();
  }
  // The wrist winds in, then opens on the same frame as the projectile.
  // Between spells he rolls the kernel in his fingers and lets it sprout.
  function offer(a,u){
    const {d,l,path,f,star}=a,{t,cast,atk,guard,progress:p}=u;
    const sow=u.spell==='Plant Seed',idle=!(cast||atk||guard);
    const cycle=(t+.75)%6.6,lazy=sin(t*2.4);
    const lift=idle?smooth((cycle-1.2)/.83)*(1-smooth((cycle-4.9)/1.14)):
      guard ? .45 : p===undefined?1:smooth(p/.15)*(1-smooth((p-.6)/.38));
    const flick=sow?smooth((p-.09)/.11)*(1-smooth((p-.4)/.32)):0;
    const elbowX=23+round(5*flick),elbowY=-32+round(2*lazy-6*flick);
    const x=round(30+lift*3+9*flick+(guard?-7:2*lazy)),y=round(-25-24*lift+9*flick-7*Number(guard));
    path([13,-47,elbowX-2,elbowY-2,x-2,y-2],raven,7);
    path([15,-46,elbowX,elbowY,x,y],quill,3);
    path([16,-46,elbowX+1,elbowY-1,x+1,y-1],shadowBlue);
    l(x-3,y,x+2,y+3,raven,3);l(x-2,y,x+2,y+3,steel,2);l(x,y,x+2,y+1,edge);
    f([[x,y],[x+6,y-2],[x+8,y+1],[x+4,y+4],[x+1,y+3]],raven);
    for(let j=0;j<3;j++){
      const r=y+j-1,h=r-1-round(lift*(5-j)*.8)+round(flick*j);
      path([x+2,r,x+7+j,r-1,x+9+j,h],raven,2);
      path([x+2,r,x+7+j,r-1,x+9+j,h],j===1?steel:lightBlue);
    }
    l(x+1,y,x+3,y-4,lavender,2);
    if((sow&&p<.18)||(idle&&cycle>1.54&&cycle<5.42)){
      const sprouting=sow?1:smooth((cycle-2.14)/.84);
      const dy=sow?0:round(4*sin(t*4.5)*sprouting);
      const height=y-7-round(5*lift)+dy;
      kernel(d,x+7,height,sprouting);
      if(sow||cycle>2.9&&cycle<3.5)star(x+13,height-6,2,cream);
    }else if(cast&&!sow&&lift>.54)star(x+8,y-9,round(lift*4),ice);
  }
  let smallMantle;
  // Rasterise the full-size figure before reducing it. Painting fractional
  // rectangles directly would leave translucent cracks in his hair and cape.
  function companion(a,u){
    if(!smallMantle)smallMantle=Object.assign(document.createElement('canvas'),{width:152,height:104});
    const d=smallMantle.getContext('2d');
    d.clearRect(0,0,152,104);d.save();d.translate(76,98);
    mantle(brush(d),{...u,companion:true});d.restore();
    a.d.drawImage(smallMantle,-33,-43,66,46);
  }
  function mantle(a,u){
    const {d,e,f,path,l}=a,{t,cast}=u;
    d.save();
    const gust=cast?(u.progress===undefined?1:sin(Math.PI*u.progress)):.08;
    const wind=t*4.4,billow=sin(t*2.5)*3+gust*5;
    e(0,0,22,3,'#0b0d1b88');
    d.translate(u.hit?-3:0,round(sin(2.5*t)*1.4)-1);
    for(const side of [-1,1]){
      d.save();d.scale(side,1);
      f([[2,-33],[10,-32],[9,-15],[12,-4],[16,-1],[6,0],[3,-13]],raven);
      path([8,-18,10,-6,14,-2],quill,2);l(5,-11,10,-12,steel);
      d.restore();
    }
    // A tapering gold border follows the moving cut of the cloth.
    const cloth=(i,v)=>{
      const gust=sin(wind-4*v+i*.82),x=-22+i*6.3;
      return [round(x*(1+.42*v)-v*(15+billow+gust*5)),round(-54+Math.abs(i-3)*2+
        v*(47-(i%2)*5+4*gust)-v*v*(7-i)*(2+.45*billow))];
    };
    for(let i=0;i<7;i++){
      const points=[];
      for(let j=0;j<6;j++)points.push(cloth(i,j/5));
      for(let j=5;j>=0;j--)points.push(cloth(i+1,j/5));
      f(points,[charcoal,plume,'#342952','#48396b',plume,charcoal,raven][i]);
      path(points.slice(4,8).flat(),i%2?shadowBlue:quill,2);
      l(...points[5],...points[6],i%2?gold:bronze);
      f([points[1],points[6],points[3]],i%2?charcoal:quill);
      if(i===0)path(points.slice(0,6).flat(),lavender);
      if(i===6)path(points.slice(6).flat(),raven,2);
    }
    offer(a,u);
    f([[-28,-49],[-20,-61],[-10,-55],[17,-63],[24,-49],[4,-37],[-16,-41]],raven);
    path([-26,-50,-15,-43,4,-39,20,-49],quill,3);
    path([-27,-52,-15,-45,4,-41,19,-50],steel);
    path([-4,-39,-6,-30,-4,-25],gold,2);
    f([[-5,-33],[-14,-37],[-12,-32],[-5,-30],[3,-37],[1,-32]],gold);
    mane(a,u,gust,u.glance||0);
    d.restore();
  }
  function thunderhead(a,u,reveal,glimpse){
    const figure=glimpse?sower:mantle;
    if(!(reveal>0))return storm(a,u);
    if(reveal>=1)return figure(a,u);
    const {d}=a,k=reveal*reveal*(3-2*reveal),gap=round(74*k);
    // Open the cloud at the center of the smoke. Both halves
    // roll down and out as the figure behind them comes into view.
    const seam=[4,-94,4,-63,-4,-48,4,-48,-8,-34,0,-34,-5,-26,0,-26,-8,-14,0,4];
    function clip(points){
      d.beginPath();for(let i=0;i<points.length;i+=2)d.lineTo(points[i],points[i+1]);
      d.closePath();d.clip();
    }
    const right=seam.map((p,i)=>i%2?p:p+gap),left=seam.map((p,i)=>i%2?p:p-gap);
    const back=[];
    for(let i=left.length-2;i>=0;i-=2)back.push(left[i],left[i+1]);
    d.save();clip([...right,...back]);figure(a,u);d.restore();
    for(const side of [-1,1]){
      d.save();d.globalAlpha*=Math.min(1,2.4*(1-k));
      d.translate(gap*side,round(12*k));d.save();clip([...seam,side*54,4,side*54,-94]);
      storm(a,u);d.restore();
      d.restore();
    }
  }
  function sprout({r,l},x,y){
    r(x-1,y,3,3,bronze);r(x,y-1,1,3,gold);
    l(x-1,y-1,x-3,y-3,honey,2);l(x+1,y-1,x+3,y-3,gold,2);
    r(x-3,y-3,2,1,cream);r(x+3,y-3,2,1,white);r(x,y,1,1,cream);
  }
  // Same features at party scale. Keep the two gold eyes readable even
  // at one screen pixel per sprite pixel, and hide them from behind.
  function harvest(a,u){
    const {d,e,r,l,f,path,star}=a,{t,down,rear}=u;
    if(!down)d.translate(0,u.walk?-Math.abs(round(sin(t*11.9))):-2+round(1.6*sin(t*2.7)));
    for(const k of [-1,1]){
      d.save();d.scale(k,1);
      d.save();if(u.walk)d.translate(0,Math.round(k*sin(t*11.9)*2));
      f([[0,-12],[5,-10],[4,-7],[6,-3],[8,0],[2,0],[1,-6]],raven);
      l(3,-9,4,-4,quill);r(3,-5,2,1,edge);d.restore();
      const x=10+(k>0?u.reach:0),y=-9-(u.cast?5:0);
      l(7,-17,x-1,y-1,raven,3);l(8,-17,x,y,quill);
      l(x,y,x+2,y-2,lightBlue);r(x-1,y+1,3,1,steel);
      f([[0,-24],[13,-29],[11,-25],[17,-27],[13,-22],[18,-21],[12,-19],[15,-16],
         [10,-17],[10,-14],[3,-18]],raven);
      path([6,-21,14,-23,10,-21,14,-20,9,-19,11,-17],plume);
      l(8,-22,12,-24,quill);
      d.restore();
    }
    f([[-7,-20],[7,-20],[5,-10],[-5,-10]],raven);
    r(-4,-17,9,5,plume);r(-4,-16,4,2,shadowBlue);r(1,-16,3,2,quill);
    // More readable layered armor and shoulder feather edges at field scale.
    path([-10,-21,-7,-19,-4,-18,0,-17,4,-18,7,-19,10,-21],shadowBlue);
    r(-6,-14,2,1,steel);r(4,-14,2,1,steel);r(-2,-13,4,1,quill);
    r(-5,-11,11,1,steel);r(-1,-12,3,3,edge);r(0,-11,1,1,navy);
    path([-9,-21,0,-16,9,-21],quill,2);
    for(const k of [-1,1])for(let i=1;i<=4;i++)r(k*2*i,-16-i,1,2,i%2?ice:steel);
    d.save();if(u.face==='left')d.scale(-1,1);
    d.translate(u.side?u.face==='left'?-1:1:0,-29);
    f([[-7,1],[-13,-9],[-9,-7],[-12,-13],[-6,-10],[-6,-14],[-2,-11],[-1,-14],
       [3,-10],[7,-14],[7,-8],[11,-11],[9,-6],[12,-8],[7,3],[0,8]],raven);
    path([-10,-11,-6,-5,-8,-10,-3,-5,-5,-12,-1,-6,-1,-10,1,-5],plume);
    l(-8,-10,-6,-7,shadowBlue);l(-4,-11,-3,-8,quill);
    if(!rear){
      f([[-7,-2],[-5,-7],[-2,-6],[0,-3],[5,-7],[7,-3],[7,3],[3,9],[0,11],[-4,9],[-7,4]],raven);
      f([[-6,-2],[-4,-6],[-2,-5],[0,-2],[4,-6],[6,-3],[6,3],[3,8],[0,10],[-3,8],[-6,3]],lavender);
      f([[-6,-1],[-4,-5],[0,-2],[5,-4],[5,3],[3,7],[-4,6]],glaze);
      for(const k of [-1,1]){
        const x=k*4;
        e(x,0,3,3,raven);
        if(!u.blink){
          e(x,0,2,2,yellow);r(x+k,-1,1,2,raven);r(x-k,-1,1,1,white);
          r(x,2,1,1,umber);
        }else r(x-1,0,3,1,umber);
        r(k*7,2,1,2,shadowBlue);
      }
      r(-1,0,3,1,raven);r(-1,2,1,1,shadowBlue);r(1,2,1,1,quill);
      const jaw=u.talk||u.cast?7:6;
      f([[-6,3],[6,3],[3,jaw+2],[-3,jaw+2]],raven);
      r(-4,4,9,jaw-3,lip);r(-3,5,7,jaw-5,wine);
      for(let x=-3;x<=3;x+=2){r(x,4,1,1,tooth);r(x+1,jaw,1,1,tooth);}
      r(-1,8,3,1,quill);r(-2,9,4,1,lightBlue);
      r(-5,3,1,1,shadowBlue);r(5,3,1,1,shadowBlue);
      r(8,2,1,4,steel);r(7,5,3,2,edge);r(8,6,1,1,white);
    }else{
      path([-6,-6,-3,3,-1,-4,2,5,6,-5],plume,2);
      l(-4,-5,-2,0,quill);
    }
    d.restore();
    if(!down&&(u.cast||u.atk||u.win)){
      const x=12+u.reach,y=-18+round(2*sin(t*5));
      kernel(d,x,y,1);star(x+5,y-6,1,white);
    }
  }
  let family;
  function useCast(cast){family=cast;}
  const stock=()=>family||(family=FarmSixRoomCast.create());
  function draw(d,id,x,y,t=0,options={}){
    const u=state(id,t,options),s=options.scale||1,other=id==='cloud'||id==='yhwh'||id==='gpt';
    if(!other){
      stock().draw(d,id,x,y,t,options);
      if(u.atk||u.hit||u.cast||u.guard||u.win){
        d.save();d.translate(round(x),round(y));
        if(options.face==='left')d.scale(-1,1);
        motes(brush(d),u);d.restore();
      }
      return;
    }
    d.save();d.imageSmoothingEnabled=false;d.translate(round(x),round(y));
    d.scale(options.face==='left'?-s:s,s);
    const a=brush(d);
    if(id==='cloud'||id==='yhwh'){
      u.progress=options.progress;u.spell=options.spell;u.glance=options.glance;
    }
    if(id==='cloud')thunderhead(a,u,options.reveal,options.glimpse);
    else if(id==='yhwh'&&options.look==='cloud')weather(a,u);
    else{
      a.e(0,0,u.down?12:8,2,'#1d10284d');
      if(u.down){d.translate(14,-8);d.rotate(-Math.PI/2);}
      if(id==='gpt')feet(a,u);
      d.translate(u.hit?-2:u.guard?1:round(u.punch*2),u.bob);
      if(id==='yhwh'){
        if(options.glimpse)harvest(a,u);else companion(a,u);
      }
      else{arms(a,u,-1);body(a,u);arms(a,u,1);machineHead(a,u,0,-22);}
      if(!u.down)motes(a,u);
    }
    d.restore();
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
  function portrait(d,id,x,y,t=0,options={}){
    if(!['cloud','yhwh','gpt'].includes(id))return stock().portrait(d,id,x,y,t,options);
    const u=state(id,t,options),a=brush(d);
    d.save();d.translate(round(x),round(y));
    d.beginPath();d.rect(0,0,48,48);d.clip();d.translate(0,u.cough?u.bob:u.win?round(u.bob/2):u.bob);
    if(id==='cloud'||id==='yhwh'){FarmWeather.drawCloud(d,24,24,48,0,true);}
    else if(id==='gpt')automaton(a,u);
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
  return {draw,portrait,shade,useCast,kernel};
})();

