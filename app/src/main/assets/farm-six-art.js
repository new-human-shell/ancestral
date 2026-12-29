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
    return {id,quest:true,suit:[pine,sea,teal,mint],pose,t,walk,win,cough,hit,guard,cast,atk,down,stride,punch,bob,blink,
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
  // The silver-edged weather from the farm, gathered into a thunderhead.
  // Each bank rises on a different beat, while one fissure stays unbroken.
  const soot='#0b0d1b',ash='#181829',dusk='#29273d',slate='#433f5f',
    mist='#737592',edge='#c8cee3',indigo='#1f3674',lapis='#3157b5',iris='#87abff';
  function storm(a,u){
    const {e,r,f,l,star,path}=a,{t,hit,atk,cast,win,down}=u;
    const wind=t*2.4,charge=cast||atk||win;
    e(0,0,29,3,'#0b0d1b88');
    for(let i=0;i<6;i++){
      const k=(t*(charge?.84:.5)+i*.167)%1;
      const x=round((i%2?1:-1)*(11+3*i)+sin(k*5+i)*5),y=-31+round(29*k);
      if(!down){
        e(x,y,2,3,bronze);r(x-1,y-2,2,4,gold);r(x,y-2,1,2,cream);
        if(i%3===0){l(x,y-3,x+3,y-5,moss,2);r(x+2,y-5,3,2,lime);}
      }
    }
    const banks=[[-34,-33,9,8],[-23,-42,13,14],[-12,-51,12,14],
      [4,-53,17,17],[20,-45,12,12],[29,-40,12,13],[36,-32,7,7],
      [-16,-32,14,12],[0,-36,18,16],[17,-33,12,10]];
    a.d.save();a.d.translate(hit?2:0,round(sin(wind)*2)+(down?17:0));
    for(const [i,[x,base,w,h]] of banks.entries()){
      const y=base+round(sin(wind+i)*1.5),v=down?round(h*.7):h;
      e(x,y,w,v,hit?rose:edge);
      e(x,y+1,w-1,v,mist);e(x+1,y+2,w-1,v,slate);
      e(x-1,y+4,w-1,v-1,dusk);e(x,y+6,w-1,v-1,ash);
      e(x+1,y+7,w-3,v-2,soot);
      if(i%2===0){l(x-w+4,y-v+4,x-2,y-v+1,edge);r(x+2,y-v+1,2,1,mist);}
    }
    for(let i=0;i<15;i++){
      const q=(t*.71+i*.132)%1,x=round((i%2?-1:1)*(10+31*q)),y=-24-(i*3%17)+round(sin(i+wind)*2);
      r(x-2,y,round(6-4*q),1,i%3?dusk:mist);
    }
    // A golden seed splits as the weather gathers.
    const sway=round(sin(wind)*2);
    l(4,-65,6+sway,-74,soot,3);l(5,-66,7+sway,-73,gold);
    f([[6+sway,-70],[0,-70],[-6,-75],[-6,-78],[2,-77]],moss);
    l(-5,-77,3,-72,lime);l(-4,-76,0,-76,lemon);
    f([[6+sway,-71],[10,-78],[20,-79],[16,-73],[10,-70]],green);
    l(8,-72,18,-78,lime);r(13,-77,4,1,lemon);
    if(!down){
      const j=charge?round(3*sin(t*13)):0;
      const arc=[4,-63,-4+j,-48,4,-48,-8,-34,0,-34,-5+j,-26,0,-26,-8,charge?-2:-14];
      path(arc,charge?lapis:indigo,4);
      path(arc.map((p,i)=>p+(i%2?0:1)),ice,2);
      path(arc.map((p,i)=>p+(i%2?0:1)),white);
      star(-3+j,-47,charge?4:2,white);star(-6,-33,2,mint);
      if(charge)star(-7,-3,4,white);
      for(let i=0;i<5;i++){
        const q=(t*.74+i/5)%1;
        star(round(29*cos(q*6.28)),round(-44+18*sin(q*6.28)),i%2?1:2,charge?gold:iris);
      }
    }
    a.d.restore();
  }
  // The small thunderhead travels at shoulder height. A seed tumbles out
  // every few seconds, bounces and puts out a pair of leaves at ground level.
  function weather(a,u){
    const {e,r,l,f,path,star}=a,{t}=u;
    const bob=round(sin(t*2.7)*2),wind=round(2*cos(t*3.2));
    e(0,0,8+bob,2,'#17122d55');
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
    a.d.save();a.d.translate(0,-20+bob);
    for(const [x,y,w,h] of [[-10,1,5,4],[-5,-3,6,6],[3,-4,7,7],[10,0,5,5],[-2,1,9,6]]){
      const v=y+round(sin(3*t+x));
      e(x,v,w,h,soot);e(x,v-1,w-1,h-1,edge);e(x,v,w-1,h-1,slate);
      e(x,v+1,w-1,h-2,ash);e(x,v+2,w-2,h-2,soot);
    }
    l(-16+wind,5,-7,5,slate);r(-12+wind,7,4,1,mist);
    const arc=[2,-7,-1,-1,2,-1,-3,6];
    path(arc,lapis,2);path(arc,ice);
    if(u.talk||sin(5*t)>.92)star(0,-1,u.talk?2:1,white);
    f([[2,-8],[1,-13],[-4,-14],[-2,-11]],moss);l(-3,-14,1,-11,lime);
    f([[2,-9],[4,-14],[9,-15],[7,-11]],green);l(3,-11,7,-14,lemon);
    a.d.restore();
  }
  // The same lightning streak runs through his hair in the encounter
  // and the close-up. The turned-up collar frames both silhouettes.
  const chalk='#fffdf8',bone='#d5d5e4',lilac='#9e92b8',damson='#531e42';
  function sowerHead(a,u,x,y){
    const {d,f,e,l,r,path}=a;
    d.save();d.translate(x,y);
    for(const k of [-1,1]){
      d.save();d.scale(k,1);
      f([[2,17],[17,10],[24,-8],[27,-12],[14,-7],[5,1]],soot);
      f([[5,15],[16,8],[22,-6],[9,1]],damson);
      path([11,-3,23,-9,16,7,9,13],wine,2);
      l(10,-3,24,-10,gold);l(20,-4,15,7,red);
      d.restore();
    }
    f([[-12,6],[-17,-7],[-15,-17],[-9,-21],[0,-22],[5,-20],[12,-22],[10,-18],[17,-15],[13,-10],[15,-3],[10,9],[2,15]],soot);
    f([[-13,-5],[-15,-15],[-9,-19],[-1,-21],[8,-19],[13,-15],[8,-12],[-4,-10]],slate);
    f([[-13,-7],[-8,-16],[4,-18],[10,-16],[7,-11],[12,-7],[11,4],[0,12]],ash);
    path([-14,-15,-10,-19,-4,-20],mist);path([7,-19,12,-17,10,-15],mist);
    for(const k of [-1,1]){
      f([[k*9,6],[k*17,-4],[k*10,-2]],lilac);
      l(k*11,0,k*15,-3,edge);r(k*12,3,1,3,gold);
    }
    f([[-11,-6],[-8,-12],[0,-8],[7,-13],[12,-8],[10,5],[4,13],[0,15],[-8,9],[-11,4]],lilac);
    f([[-10,-7],[-7,-11],[0,-7],[7,-12],[11,-8],[9,5],[3,12],[0,14],[-7,8],[-10,3]],bone);
    f([[-7,-9],[-2,-5],[6,-10],[9,-7],[8,5],[3,11],[0,13],[-5,7],[-7,2]],chalk);
    path([-1,-21,-6,-15,-1,-15,-3,-11,2,-14,0,-7],mist,2);
    path([0,-21,-4,-16,1,-16,-1,-12,3,-14,0,-7],edge);
    for(const k of [-1,1]){
      const eye=k*5;
      l(k*2,-4,k*8,-6,soot,2);
      if(u.blink)l(k*2,0,k*8,-1,soot);
      else{
        // Each pupil sits against its own outer lid.
        e(eye,-1,4,3,soot);e(eye,-1,3,2,chalk);r(k,-1,1,2,chalk);
        const pupil=eye+k*2;
        e(pupil,-1,1,2,red);r(pupil,-2,1,3,soot);r(pupil+k,-2,1,1,gold);
      }
      l(k*8,3,k*6,5,bone);
    }
    l(0,1,-1,3,lilac);r(0,3,2,1,slate);
    const mouth=u.talk||u.atk||u.cast?11:10;
    f([[-7,4],[0,6],[7,4],[5,9],[2,mouth+1],[-2,mouth+1],[-5,9]],soot);
    r(-3,6,7,1,wine);r(-2,mouth,5,1,red);
    for(const k of [-1,1]){
      const x=k*3;
      r(x-1,6,3,2,chalk);r(x,8,1,2,chalk);r(x+k,8,1,1,bone);
    }
    d.restore();
  }
  // The storm becomes the mantle. The crook has a silver grain sickle at its living end.
  function sower(a,u){
    const {d,e,r,l,f,path,star,disc}=a,{t,cast,atk,hit}=u;
    const wave=round(3*sin(t*2.9)),wind=round(4*cos(t*2.2)),power=cast||atk;
    e(0,0,28,3,'#0b0d1b88');
    d.save();d.translate(hit?-2:0,wave-3);
    for(let j=0;j<12;j++){
      const k=t*.6+j*Math.PI/6,x=round(28*cos(k)),y=round(-57+28*sin(k));
      r(x,y,1,2,iris);if(!(j%3))star(x,y,2,gold);
    }
    for(const k of [-1,1]){
      d.save();d.scale(k,1);
      // Tattered cloth fans out behind the sleeves, with two bright selvedges.
      f([[0,-49],[19,-49],[22,-32],[30,-18],[37,-14+wind],[29,-14],[34,-6],[21,-10],[20,-4],[9,-9],[0,-2]],soot);
      f([[6,-41],[17,-42],[21,-29],[31,-10],[20,-14],[18,-8],[8,-12]],dusk);
      f([[8,-37],[14,-37],[23,-15],[15,-19],[16,-12],[10,-16]],ash);
      path([15,-34,21,-20,28,-14],indigo,2);l(23,-17,29,-13,iris);
      f([[0,-45],[11,-38],[9,-21],[16,-9+wave],[6,-11],[0,-2]],indigo);
      f([[0,-36],[5,-34],[5,-18],[10,-12],[3,-10],[0,-5]],ash);
      path([6,-39,7,-21,13,-11+wave],lapis,2);
      path([5,-22,8,-17,5,-13,2,-17,5,-22],gold);
      r(4,-18,2,3,cream);l(9,-35,14,-28,iris);
      f([[4,-51],[18,-52],[24,-41],[31,-37],[27,-24],[19,-28],[12,-36],[6,-33]],soot);
      f([[9,-47],[17,-49],[22,-40],[28,-37],[26,-29],[19,-34],[15,-40]],indigo);
      path([15,-45,20,-38,27,-36],lapis,2);
      // A rim of storm clouds rolls over each shoulder.
      for(const [x,y,n] of [[21,-48,7],[14,-51,9],[7,-47,7]]){
        const v=y+round(sin(t*3+x+k));
        e(x,v,n,n-2,soot);e(x,v-2,n-1,n-3,mist);
        e(x,v-1,n-1,n-3,slate);e(x,v+1,n-1,n-3,ash);
        l(x-2,v-n+1,x+2,v-n+1,edge);
      }
      path([4,-42,12,-41,22,-45],bronze,2);l(6,-42,12,-41,cream);r(21,-45,2,2,gold);
      d.restore();
    }
    sowerHead(a,u,1,-60);
    disc(0,-40,6,6,indigo,bronze);sprout(a,0,-39);
    // One hand sows. The other sweeps the blade forward.
    const palm=-38-(power?8:0)+wave;
    l(-24,-34,-32,palm,soot,5);l(-24,-33,-31,palm+1,slate,3);
    l(-29,palm+4,-24,palm-1,gold,2);
    disc(-32,palm,5,4,indigo);r(-36,palm-1,7,1,iris);
    for(let j=0;j<3;j++)r(-37+j*3,palm-4,2,3,ice);
    const seed=palm-11+round(2*sin(t*4));
    disc(-33,seed,4,6,honey,bronze);l(-34,seed+2,-32,seed-3,cream,2);
    if(power||wave===3)star(-32,seed-3,power?4:2,white);
    d.save();d.translate(28,-34);d.rotate((atk?u.punch*.55:0)+.035*sin(t*2.5));
    l(-3,28,4,-33,soot,5);l(-2,28,5,-33,bronze,3);l(-1,28,6,-33,gold);
    f([[2,-30],[2,-38],[10,-42],[17,-41],[22,-35],[22,-29],[19,-23],[19,-31],[16,-35],[11,-36],[7,-33]],soot);
    f([[4,-31],[4,-37],[10,-41],[16,-40],[21,-35],[21,-29],[20,-32],[16,-36],[10,-37]],steel);
    path([5,-37,11,-41,16,-40,21,-35,21,-30],white,2);
    disc(6,-32,4,4,gold,bronze);star(6,-32,2,white);
    for(let i=0;i<3;i++)l(4,-23+i*3,8,-25+i*3,cream);
    disc(2,0,5,5,indigo);for(let i=-1;i<2;i++)r(-1,i*2,6,1,i?iris:ice);
    d.restore();
    d.restore();
  }
  function thunderhead(a,u,reveal){
    if(!(reveal>0))return storm(a,u);
    if(reveal>=1)return sower(a,u);
    const {d,path,star}=a,k=reveal*reveal*(3-2*reveal),gap=round(57*k);
    // Open the cloud along the shape of its lightning. Both halves
    // roll down and out as the figure behind them comes into view.
    const seam=[4,-94,4,-63,-4,-48,4,-48,-8,-34,0,-34,-5,-26,0,-26,-8,-14,0,4];
    function clip(points){
      d.beginPath();for(let i=0;i<points.length;i+=2)d.lineTo(points[i],points[i+1]);
      d.closePath();d.clip();
    }
    const right=seam.map((p,i)=>i%2?p:p+gap),left=seam.map((p,i)=>i%2?p:p-gap);
    const back=[];
    for(let i=left.length-2;i>=0;i-=2)back.push(left[i],left[i+1]);
    d.save();clip([...right,...back]);sower(a,u);d.restore();
    for(const side of [-1,1]){
      d.save();d.globalAlpha*=Math.min(1,2.4*(1-k));
      d.translate(gap*side,round(12*k));d.save();clip([...seam,side*54,4,side*54,-94]);
      storm(a,u);d.restore();
      path(seam.slice(2,-2),iris,2);path(seam.slice(2,-2),white);star(-4,-48,3,gold);
      d.restore();
    }
  }
  function sprout({r,l},x,y){
    r(x-1,y,3,3,bronze);r(x,y-1,1,3,gold);
    l(x-1,y-1,x-3,y-3,honey,2);l(x+1,y-1,x+3,y-3,gold,2);
    r(x-3,y-3,2,1,cream);r(x+3,y-3,2,1,white);r(x,y,1,1,cream);
  }
  function reaper(a,u){
    const {r,l,f,path,star,disc}=a;
    const swing=u.atk?u.punch*1.6:u.guard?-.57:u.win?-.3:0;
    const angle=-1.32+swing+sin(u.t*3.5)*.055,x=7+u.reach,y=-13-(u.win?3:0);
    const c=cos(angle),s=sin(angle);
    function at(i,j){return [round(x+i*c-j*s),round(y+i*s+j*c)];}
    function edgeLine(pairs,c,w){path(pairs.flatMap(([i,j])=>at(i,j)),c,w);}
    l(...at(-10,0),...at(19,0),soot,3);l(...at(-10,1),...at(19,1),bronze,2);
    l(...at(-7,1),...at(18,1),gold);r(...at(-10,0),3,2,ice);
    const outer=[[18,0],[19,4],[18,9],[14,13],[8,15],[5,15]];
    const inner=[[10,12],[13,9],[14,6],[14,1]];
    f([...outer,...inner].map(([i,j])=>at(i,j)),steel);
    edgeLine(outer,soot,2);edgeLine(inner,navy);edgeLine([[17,1],[17,7],[14,11],[8,14]],white);
    edgeLine([[16,2],[16,7],[13,11],[9,13]],ice);
    disc(...at(16,0),3,3,gold);r(...at(16,0),1,1,white);
    disc(x,y,2,2,indigo);r(x,y-1,2,1,ice);
    if(sin(u.t*5)>.3||u.cast)star(...at(17,7),2,white);
  }
  function harvest(a,u){
    const {e,r,l,f,path,disc,star}=a,{side,rear,breeze:b,t,down}=u;
    if(!down)a.d.translate(0,-3+round(2*sin(2.7*t)));
    // Wind lifts the two ends of the same deep blue stole.
    for(const [j,y] of [-22,-16].entries()){
      const tip=-18-j*4;
      const streamer=[-4,y,-10,y+3+b,-15,y+b*2,tip,y+2+j*3];
      path(streamer,soot,4);path(streamer.map(p=>p+1),j?indigo:lapis,2);
      l(-13,y+2+b,-9,y+4+b,iris);r(tip+1,y+2+j*3,1,3,gold);
    }
    f([[-7,-23],[-11,-17],[-8,-12],[-11,-2+b],[-5,-4],[0,-1],[6,-3],[11,-1-b],[8,-12],[10,-17],[5,-24]],soot);
    f([[-6,-21],[-9,-17],[-6,-13],[-9,-4],[-2,-9],[0,-2],[5,-5],[9,-3],[6,-17],[3,-22]],indigo);
    f([[-4,-20],[-6,-8],[-2,-15],[0,-5],[3,-9],[6,-5],[4,-22]],ash);
    l(-5,-16,-8,-6,lapis,2);l(4,-17,7,-6,lapis);r(-2,-12,4,1,gold);
    for(const k of [-1,1]){
      const hand=k>0?7+u.reach:-9,hy=k<0&&u.cast?-21:-13;
      l(k*5-2,-20,hand-2,hy-2,soot,5);l(k*5-1,-19,hand-1,hy-1,indigo,3);
      r(hand-2,hy-2,4,1,gold);disc(hand,hy,2,2,lapis);r(hand-1,hy-1,2,1,ice);
      if(u.cast&&k<0)star(-10,-25,3,gold);
    }
    const cx=side?1:0;
    for(const k of [-1,1]){
      f([[k*3,-16],[k*10,-20],[k*13,-31],[k*4,-26]],soot);
      f([[k*5,-19],[k*9,-21],[k*11,-28],[k*6,-25]],wine);
      l(k*6,-26,k*12,-30,honey);
    }
    f([[-7,-21],[-9,-27],[-6,-33],[-2,-37],[4,-36],[8,-31],[8,-23],[3,-18],[-2,-18]],soot);
    path([-7,-25,-6,-31,-2,-35,3,-35],slate,2);l(-5,-32,-2,-35,mist);
    if(!rear){
      path([0,-36,-2,-33,1,-33,-1,-29],edge);
      f([[cx-6,-29],[cx-4,-32],[cx,-28],[cx+4,-32],[cx+6,-28],[cx+4,-22],[cx,-19],[cx-5,-23]],bone);
      f([[cx-4,-30],[cx,-27],[cx+4,-30],[cx+4,-24],[cx,-20],[cx-3,-24]],chalk);
      for(const k of [-1,1]){
        l(cx+k,-27,cx+k*4,-28,soot);
        if(!u.blink){r(cx+k*4,-27,1,2,red);r(cx+k*3,-26,1,1,soot);}
      }
      r(cx-3,-24,7,u.talk||u.cast?4:3,soot);
      for(const k of [-2,2])r(cx+k,-24,1,2,chalk);
      sprout(a,cx,-17);
    }else{path([-5,-30,0,-23,5,-30],lapis);r(-1,-26,2,2,gold);}
    if(!down){
      reaper(a,u);
      for(let j=0;j<3;j++){
        const q=(t*.85+j/3)%1;
        r(-12+j*11+round(2*sin(q*6.28)),-5-round(q*20),1,2,j===1?cream:iris);
      }
    }
  }
  function harvestPortrait(a,u){
    const {f,l,path,star}=a;
    f([[0,48],[0,37],[10,31],[12,27],[33,27],[48,38],[48,48]],soot);
    f([[0,48],[0,41],[13,34],[21,38],[36,34],[48,41],[48,48]],indigo);
    sowerHead(a,u,23,23);
    l(8,39,23,46,lapis,2);l(35,38,24,46,lapis,2);
    a.d.save();a.d.translate(23,43);a.d.scale(2,2);sprout(a,0,0);a.d.restore();
    path([39,49,42,22,44,15],bronze,3);l(41,43,43,20,gold);
    f([[40,18],[41,12],[34,6],[47,9],[50,17],[47,24],[45,18]],ice);l(36,7,45,10,white);
    if(sin(u.t*3)>.25)star(43,13,2,white);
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
    if(id==='cloud')thunderhead(a,u,options.reveal);
    else if(id==='yhwh'&&options.look==='cloud')weather(a,u);
    else{
      a.e(0,0,u.down?12:8,2,'#1d10284d');
      if(u.down){d.translate(14,-8);d.rotate(-Math.PI/2);}
      if(id==='gpt')feet(a,u);
      d.translate(u.hit?-2:u.guard?1:round(u.punch*2),u.bob);
      if(id==='yhwh')harvest(a,u);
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
    if(id==='cloud'){d.translate(24,46);d.scale(.52,.52);storm(a,u);}
    else if(id==='yhwh')harvestPortrait(a,u);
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
  return {draw,portrait,shade,useCast};
})();
