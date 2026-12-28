/* The two doors. These are pictures of minutes, not other versions
   of the places themselves. No other map or clock is advanced here. */
'use strict';
window.FarmLiftArt=(()=>{
  const G=()=>FarmLift,P=()=>FarmLiftPassengers,H=()=>FarmLiftRoom;
  const ink='#211c33',navy='#25334b',port='#4d2940',fig='#773649',
    red='#b93947',tomato='#f66545',amber='#f4a753',gold='#ffda76',
    ivory='#fff1c5',white='#ffffe9',salt='#b9f5d9',pool='#64c5ce',
    aqua='#3b95ad',sea='#34766f',pine='#224260',moss='#4c824c',
    leaf='#93c153',earth='#734443',cedar='#b46143',oat='#ecbe77',
    brass='#c38b4f',blue='#306497',mist='#b3dbef',lilac='#c3a6ce',
    shade='#231b3e72',light='#fff4bd44';
  const theme=[
    ['#b66e53','#854843','#9f5942','#c78859','#764141'],
    ['#ac6a49','#854040','#de935e','#d68c4e','#b35a3e'],
    ['#8a9380','#6f7574','#b69b7b','#6e9689','#547773'],
    ['#665267','#3a304d','#895868','#72606f','#5b495f'],
    ['#68828e','#3f586d','#537883','#91b4ad','#527587'],
    ['#8599b2','#574c71','#69789d','#7c8ca7','#55628a'],
    ['#98505b','#5f3658','#b97660','#bb7164','#803d54'],
    ['#594874','#363355','#987887','#605683','#373752'],
    ['#ce995f','#94514a','#a56352','#c48053','#b2724c'],
    ['#917470','#4f4562','#bd9180','#aa7d74','#785365'],
    ['#5162a4','#443872','#8063ac','#6463a5','#3b467b'],
    ['#899070','#665656','#97af91','#b89e70','#8f8466'],
    ['#476a52','#2c4551','#688854','#51684c','#425f53'],
    ['#a96142','#664045','#c98850','#b07545','#8c533c'],
    ['#cea469','#ab644c','#dc9554','#e3ac60','#c77f50'],
    ['#c38259','#8f4d4e','#e99658','#e09a62','#cb7050']
  ];
  const labels=['DOCK','MUSIC','CUTTING','DESKS','THE COAST','ICE','RADIO B','LAST BUS',
    'WHARF','THE LOCK','SEA','ARCADE','GARDEN','BICYCLES','THE GYM','THREE','HOME'];
  const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const kit=c=>FarmPlacesArt.kit(c);
  const noise=(x,y,z=0)=>FarmArt.noise(x,y,z);
  function glow(a,x,y,r=10,c=gold){
    for(let n=3;n>=1;n--)a.e(x,y,r*n,r*n,c+['','19','11','0b'][n]);
  }
  const cache=new Map();
  function figure(a,k,x,y,s=1,face='down',pose=0){
    let sprite=cache.get(k);
    if(!sprite){
      const p=P().actor(k);
      sprite=FarmSprites.create(p.appearance,0,p.age,false);
      cache.set(k,sprite);
    }
    a.e(x,y-s,s*7,2*s,shade);
    a.d.drawImage(sprite.frame(face,pose),Math.round(x-12*s),Math.round(y-30*s),24*s,32*s);
  }
  const mover=(a,p)=>figure(a,'worker',Math.round(p.x),Math.round(p.y),1,p.face,p.walking?1+Math.floor(p.stride/5)%4:0);
  function board(a,x,y,title,c=port,scale=1){
    const w=6+Math.ceil(title.length*2.4*scale);
    a.box(x-w,y,w*2,8+5*scale,c,ink,gold);
    a.text(x,y+4,title,ivory,scale);
  }
  function halo(a,x,y,c=gold){
    a.r(x-3,y,7,1,c);a.r(x,y-3,1,7,c);a.r(x-1,y-1,3,3,white);
  }
  function arrow(a,x,y,dx,dy,c=ivory){
    for(let i=-4;i<=4;i++)a.r(x+(3-Math.abs(i))*dx+dy*i,y+(3-Math.abs(i))*dy+dx*i,3,3,c);
    a.r(x-5*dx,y-5*dy,3+5*Math.abs(dx),3+5*Math.abs(dy),c);
  }
  function pianoSprite(pad){
    const c=make(90,69),a=kit(c),{r,e,line:l,box:b}=a;
    // Soundboard, cheek blocks, pedals, fallboard, keys and a bent left corner.
    b(7,4,76,61,port,ink,amber);
    b(11,8,68,52,earth,ink,cedar);r(12,49,66,6,shade);
    for(const x of [8,73]){
      r(x,6,9,57,port);b(x,5,7,58,earth,ink,brass);
      r(x+1,9,1,51,cedar);r(x+5,6,1,55,fig);
      b(x,56,8,6,earth,ink,brass);b(x+1,61,6,5,navy,ink,cedar);r(x+2,66,4,2,ink);
    }
    b(18,48,53,12,port,ink,cedar);r(19,55,51,4,earth);
    for(const x of [37,44,51]){b(x,58,5,7,brass,ink,gold);r(x+1,62,2,2,gold);}
    b(2,1,86,6,earth,ink,brass);r(4,5,82,1,port);r(5,7,80,1,ink);
    b(9,9,72,23,cedar,ink,brass);b(12,11,66,19,earth,port,port);
    r(13,12,64,1,brass);r(13,17,64,11,'#65323e');
    b(30,15,30,14,port,ink,cedar);r(34,17,22,1,earth);
    e(45,22,4,3,earth);r(39,22,13,1,brass);r(44,20,2,5,gold);
    for(const x of [10,73]){
      b(x,9,6,23,earth,port,brass);r(x+1,11,1,18,brass);
      r(x+2,14,2,1,amber);r(x+2,24,2,1,amber);
    }
    r(7,31,76,2,ink);r(9,32,72,1,brass);
    b(6,32,78,16,port,ink,brass);r(9,34,72,1,red);
    r(10,35,70,8,oat);
    for(let j=0;j<35;j++){
      const x=10+2*j;r(x,35,2,6,j%7===4?ivory:white);r(x,41,1,2,ivory);
      if(j%7!==2&&j%7!==6){r(x+1,35,2,5,ink);r(x+1,35,1,3,port);}
    }
    r(9,43,72,1,ink);r(7,44,76,1,brass);
    for(const x of [4,80]){
      b(x,32,6,14,earth,ink,brass);r(x+2,33,2,7,cedar);
      b(x-1,41,8,6,earth,ink,cedar);
    }
    r(3,39,4,1,oat);r(4,38,2,1,amber);
    for(const x of [22,67])r(x,13,1,14,'#bd755451');
    if(pad){
      b(13,0,18,60,sea,ink,salt);r(16,2,11,55,pine);
      for(let y=4;y<55;y+=7){l(16,y,20,y+4,pool);l(20,y+4,26,y,pool);r(20,y,2,2,amber);}
      r(14,31,16,1,navy);r(14,33,16,1,pool);r(14,46,16,1,navy);r(16,58,11,1,gold);
      b(9,53,72,5,earth,ink,oat);b(0,52,11,6,red,ink,tomato);b(79,52,11,6,blue,ink,pool);
      for(const x of [14,75]){e(x,63,5,5,ink);e(x,63,4,4,navy);e(x,62,2,2,brass);r(x,61,1,1,gold);}
    }
    return c;
  }
  const pianos=[];
  function piano(a,x,y,pad=true,w=90){
    const j=Number(!!pad);
    const src=pianos[j]??=pianoSprite(pad);
    const h=Math.round(69*w/90);
    a.e(x,y,Math.round(w*.56),Math.round(w*.085),shade);
    a.d.drawImage(src,Math.round(x-w/2),y-h,w,h);
  }
  function box(a,x,y,w=30,h=23,c=brass){
    const {r,box:b}=a;
    a.e(x,y,Math.round(w*.52),4,shade);x-=Math.floor(w/2);y-=h;
    b(x,y,w,h,c,port,oat);r(x+1,y+2,w-2,4,oat);
    r(x+1,y+5,w-2,1,earth);r(x+w-7,y+1,6,h-2,shade);r(x+4,y+1,3,h-2,'#f3cd8a8a');
    b(x+8,y+8,11,8,ivory,earth);r(x+10,y+10,6,1,port);r(x+10,y+12,4,1,earth);
  }
  function table(a,x,y,w,h=21,c=earth){
    const {r,e,box:b}=a;
    e(x,y,Math.round(w/2)+2,5,shade);
    x-=Math.floor(w/2);
    for(const u of [x+4,x+w-10])b(u,y-h,6,h,c,ink,cedar);
    b(x+4,y-12,w-8,5,earth,ink,brass);
    b(x+2,y-h+5,w-4,h-12,c,ink,cedar);
    b(x,y-h,w,9,cedar,ink,oat);r(x+1,y-h+5,w-2,2,brass);
  }
  function clock(a,x,y,z,face=ivory){
    const {r,e,line:l}=a;
    e(x,y,z+2,z+2,ink);e(x,y-1,z,z,brass);e(x,y-1,z-2,z-2,port);
    e(x,y-1,z-3,z-3,face);
    for(let j=0;j<12;j++)r(x-1+Math.cos(j*Math.PI/6)*(z-5),y-2+Math.sin(j*Math.PI/6)*(z-5),2,2,earth);
    l(x,y-1,x-1,y-z+7,ink,2);l(x,y-1,x-z*.41,y-z*.54,ink,2);e(x,y-1,2,2,red);
  }
  function bench(a,x,y,w=53,blanket=false){
    const {box:b,r,e}=a;
    e(x,y,Math.round(w*.58),4,shade);
    for(const dx of [5-w/2,w/2-10])b(x+dx,y-18,5,18,earth,ink,cedar);
    b(x-w/2+2,y-17,w-4,8,earth,ink,brass);
    b(x-w/2,y-22,w,9,fig,ink,tomato);r(x-w/2+3,y-19,w-6,2,red);
    if(blanket){
      b(x-14,y-24,23,19,pool,ink,salt);r(x-13,y-20,21,3,blue);r(x-13,y-9,21,1,ivory);
      for(let k=x-13;k<x+8;k+=3)r(k,y-5,1,3,salt);
    }
  }
  function sheet(a,x,y,w=18,h=19){
    const {r,box:b}=a;
    b(x,y,w,h,ivory,earth,white);
    for(let j=5;j<h-2;j+=3)r(x+3,y+j,w-6-((j%2)*4),1,brass);
    r(x+3,y+2,w/2,2,port);
  }
  function mug(a,x,y,c=aqua){
    const {r,box:b,e}=a;
    b(x+3,y-8,6,7,c,ink);r(x+4,y-6,3,3,earth);
    b(x-5,y-10,11,11,c,ink,white);r(x-3,y-7,1,4,salt);e(x,y-9,5,1,ivory);r(x-3,y-9,7,1,earth);
  }
  function record(a,x,y,r=14){
    a.e(x,y,r,r,ink);a.e(x,y,r-2,r-2,navy);a.e(x,y,r-3,r-3,ink);
    a.e(x,y,Math.round(r*.5),Math.round(r*.5),tomato);a.e(x,y,1,1,ivory);
  }
  function lamp(a,x,y){
    glow(a,x,y,5);a.r(x-2,y-20,4,18,ink);a.box(x-5,y-3,11,11,gold,ink,amber);
    a.r(x-6,y-3,13,2,earth);a.r(x-2,y,5,5,white);
  }
  function fern(a,x,y,h=22){
    const {r,line:l,e}=a;
    e(x,y,12,3,shade);
    for(let j=-3;j<=3;j++){
      const u=x+4*j,v=y-8-h+Math.abs(j)*4;
      l(x,y-8,u,v,sea,2);
      for(let k=0;k<2;k++){e(u+j*k,v-3*k,4,5,k?moss:sea);r(u-1+j*k,v-5-4*k,2,3,leaf);}
    }
    a.box(x-7,y-12,14,12,cedar,ink,brass);a.box(x-9,y-13,18,5,tomato,port,amber);
  }

  function sky(a,w,h,colors){
    for(let j=0;j<colors.length;j++){
      const y=Math.round(j*h/colors.length);
      a.r(0,y,w,Math.round((j+1)*h/colors.length)-y,colors[j]);
    }
    for(let j=1;j<colors.length;j++){
      const y=Math.round(j*h/colors.length);
      for(let x=0;x<w;x+=4){
        a.r(x,y-1,2,1,colors[j]);a.r(x,y,1,1,colors[j-1]);
      }
    }
  }
  function stars(a,w,h,c=white){
    for(let j=1;j<w*.35;j++){
      const x=noise(j,7)%w,y=noise(j,16)%h;
      if(j%22===0)halo(a,x,y,c);else a.r(x,y,1,j%4===0?2:1,j%3?c:lilac);
    }
  }
  function cloud(a,x,y,c=ivory){
    const {e,r}=a;
    e(x,y-2,20,4,c);e(x-5,y-5,9,5,c);e(x+7,y-2,13,4,c);
    r(x-21,y+1,59,2,c);r(x-27,y-2,19,1,c);r(x+21,y-1,8,2,c);
  }
  function town(a,w,y,top=port,hi=fig,lit=amber,max=27){
    const {r}=a;
    for(let x=-12;x<w;){
      const h=10+noise(x,y)%max,u=14+noise(x,10)%19;
      r(x,y-h,u,h,top);r(x+2,y-h-2,u-4,2,top);
      r(x+u-8,y-h-7,4,6,top);
      r(x,y-h,u-5,1,hi);r(x+u-4,y-h,3,h,shade);
      for(let j=3;j<h-3;j+=6)for(let k=2;k<u-7;k+=5)r(x+k,y-h+j,2,3,noise(k+j,x)%6?hi:lit);
      x+=u;
    }
  }
  function mountains(a,w,y,c=mist,h=39){
    const points=[[0,y]];
    for(let x=0;x<w+23;x+=21)points.push([x,y-6-noise(x,y)%h]);
    points.push([w,y]);a.f(points,c);
  }
  function seaLine(a,w,y,h,c1,c2,c3){
    const {r}=a;
    r(0,y,w,h,c1);r(0,y,w,1,c3);
    for(let j=0;j<w;j++)r(noise(y,j)%w,y+1+noise(j,4)%Math.max(1,h-1),1+j%10,1,j%5?c2:c3);
  }
  function birch(a,x,y,h=42,c=sea,d=moss){
    const {line:l,e,r}=a;
    r(x-2,y-h,4,h,port);l(x,y-h*.6,x+10,y-h+2,port,3);l(x,y-h*.5,x-11,y-h+5,port,2);
    for(let j=0;j<12;j++){
      const u=x+noise(j,x)%27-13,v=y-h-7+Math.abs(u-x)+noise(3,j)%13;
      e(u,v,7,8,c);e(u-1,v-6,8,5,d);r(u+2,v-10,4,2,light);
    }
  }
  function wheeled(a,x,y,w=59){
    const {r,e,line:l}=a;
    const z=Math.round(w*.22),u=Math.round(w*.3);
    for(const i of [-1,1]){
      e(x+i*u,y-z,z+1,z+1,ink);e(x+i*u,y-z,z-1,z-1,oat);e(x+i*u,y-z,z-2,z-2,navy);
      for(let j=0;j<8;j++)l(x+i*u,y-z,x+i*u+(z-3)*Math.cos(j*Math.PI/4),y-z+(z-3)*Math.sin(j*Math.PI/4),'#839bba');
      e(x+i*u,y-z,2,2,ink);
    }
    const h=y-z,bar=x+u-7;
    l(x-u,h,x-8,h-z,red,2);l(x-u,h,x-1,h+1,tomato,2);l(x-1,h+1,x-10,h-z-7,red,2);
    l(x-1,h+1,bar,h-z-1,red,2);l(x-7,h-z+2,bar,h-z-1,tomato,2);e(x,h+1,3,3,ink);
    l(x+u,h-1,bar-2,h-z-7,gold,2);l(bar-2,h-z-7,bar+7,h-z-10,ink,2);
    r(x-14,h-z-7,10,3,ink);r(x-6,h+4,7,2,brass);
  }
  function boat(a,x,y,d=1){
    const {r,f}=a;
    r(x-1,y-24*d,2,24*d,earth);
    f([[x-15*d,y-4*d],[x+17*d,y-4*d],[x+10*d,y],[x-8*d,y]],red);
    f([[x+2,y-24*d],[x+14*d,y-6*d],[x+2,y-6*d]],white);
    f([[x-2,y-21*d],[x-10*d,y-6*d],[x-2,y-6*d]],oat);
    r(x-9*d,y-25*d,10*d,3,blue);
  }
  function whale(a,x,y){
    const {e,r,f}=a;
    f([[x+8,y-16],[x+58,y-15],[x+71,y-22],[x+62,y-5],[x+29,y+5],[x+9,y+14]],navy);
    f([[x+51,y-12],[x+43,y-30],[x+56,y-28],[x+64,y-19],[x+71,y-29],[x+85,y-31],[x+67,y-13]],navy);
    e(x,y-1,45,19,navy);e(x-31,y,17,14,navy);
    e(x-8,y+5,38,12,pool);e(x-2,y-3,44,16,navy);e(x-24,y-3,22,12,navy);
    r(x-19,y-18,27,1,blue);r(x-31,y-15,11,1,aqua);
    f([[x+5,y+4],[x+24,y+24],[x+19,y+25],[x-8,y+8]],blue);
    e(x-34,y,3,3,ink);r(x-34,y-1,2,2,white);
    for(const [u,v] of [[8,3],[18,-7],[26,-9],[39,-9],[38,-12],[49,-11],[-10,-9]])r(x+u,y+v,3,2,blue);
    r(x-47,y+5,22,1,ink);
  }
  function umbrella(a,x,y){
    const {e,r,line:l}=a;
    r(x-1,y-20,2,24,earth);l(x,y-20,x+5,y-22,earth,2);r(x+5,y-22,2,5,earth);
    for(let j=-13;j<=13;j++){
      const d=Math.floor(Math.sqrt(169-j*j)*.7);if(d>0)r(x+j,y,1,d+1,(j+15)%8<3?red:tomato);
    }
    r(x-14,y,29,2,port);e(x,y+10,1,1,amber);
  }
  function coach(a,x,y,tram=false){
    const {r,box:b,e}=a;
    for(const i of [-1,1]){e(x+38*i,y-7,7,7,ink);e(x+38*i,y-7,4,4,pine);}
    b(x-57,y-46,114,39,tram?red:sea,navy,ivory);r(x-54,y-49,104,3,ivory);
    r(x-56,y-37,112,16,port);r(x-56,y-19,112,3,oat);
    for(let u=x-54;u<x+53;u+=12){
      r(u,y-35,10,13,gold);r(u+2,y-33,3,8,ivory);
      if(noise(u,y)%2){e(u+6,y-27,3,3,port);r(u+2,y-25,8,3,port);}
    }
    r(x-55,y-15,4,4,white);
    b(x-34,y-36,14,29,navy,ivory);r(x-32,y-34,10,14,gold);r(x-27,y-35,1,27,ink);
    if(tram){a.line(x-6,y-50,x-12,y-59,pine,2);a.line(x-12,y-59,x,y-63,pine,2);}
  }
  // One band of scenery. Also seen through the little holes in the
  // cage, and out the end window while the player is running the brake.
  function view(a,i,w=248){
    const {r,e,f,box:b,line:l,text:t}=a,x=w>>1;
    if(i===0||i===1||i===15||i===16){
      sky(a,w,102,i===1||i===16?['#73a5c6','#83c6d5','#e4dfbc',ivory]:['#f8b07a','#fabe79','#f9d695','#fff1bc']);
      e(x-39,25,13,13,ivory);cloud(a,x+44,35,ivory);cloud(a,16,43);
      town(a,w,81,'#b57968','#cd936b',gold);
      town(a,w,102,'#68506a','#9f595f',oat,35);
      r(0,85,w,18,navy);r(0,87,w,1,brass);
      if(i===0){
        for(let p=5;p<w;p+=65){
          b(p,49,53,47,cedar,port,amber);r(p+4,65,46,30,fig);
          for(let j=0;j<45;j+=8)r(p+j+3,61,6,9,j%16?ivory:red);
          r(p+25,70,2,25,cedar);
          for(let k=0;k<2;k++)r(p+8+22*k,72,14,18,k?oat:amber);
        }
      }else{
        for(let u=9;u<w+40;u+=82)birch(a,u,103,32+noise(1,u)%24);
        l(0,22,x,35,port);l(x,35,w,21,port);
        for(let u=19;u<w;u+=79){l(u,3,u+2,97,port,3);r(u-4,20,13,2,port);}
      }
    }
    if(i===2||i===3){
      b(0,0,w,106,i===2?'#447478':'#483654',navy,brass);
      for(let u=0;u<w;u+=36){
        r(u,0,2,104,i===2?sea:port);r(u+2,0,1,103,light);
        for(let y=7;y<99;y+=33){
          b(u+4,y,28,21,i===2?sea:port,ink);
          for(let k=0;k<4;k++){
            const z=10+noise(u+k,y)%10,x0=u+6+k*6;
            r(x0,y+20-z,5,z,[ivory,cedar,red,amber,pool,blue][(u+y+k)%6]);
            r(x0+1,y+23-z,3,2,light);r(x0+1,y+16,3,2,shade);
          }
          r(u+2,y+21,33,3,earth);r(u+2,y+21,33,1,oat);
        }
      }
      if(i===2){
        l(0,8,x,19,ink,2);l(x,19,w,8,ink,2);
        for(let j=0;j<w;j+=19){
          const y=18-Math.floor(Math.abs(j-x)*11/x);
          f([[j,y],[j+16,y+1],[j+6,y+17]],j%3===0?gold:j%3===1?tomato:pool);
        }
      }else{
        for(let u=37;u<w;u+=120){
          r(u,2,2,18,ink);f([[u-5,15],[u+6,15],[u+13,26],[u-11,26]],sea);r(u-10,25,20,3,gold);
          f([[u-8,28],[u+9,28],[u+38,98],[u-33,98]],'#f1aa5426');glow(a,u,30,8);
        }
      }
    }
    if(i===4||i===5||i===8||i===9){
      const cold=i===5,paper=i===8;
      sky(a,w,102,cold?['#323f72','#7b6e9f','#e3a9b7',mist]:paper?['#ead9b1','#f1e3cb',ivory,white]:
        i===4?['#446189','#5f95af','#9bc7cf','#ded4bf']:['#625283','#cc6f86','#e8946e',gold]);
      if(paper)for(let j=6;j<93;j+=9)r(0,j,w,1,'#678bc158');
      e(x+22,31,15,15,paper?amber:ivory);cloud(a,53,31,cold?mist:white);
      mountains(a,w,67,cold?mist:paper?oat:'#608e92');
      mountains(a,w,76,cold?'#565883':paper?cedar:'#37657b',23);
      seaLine(a,w,65,37,cold?'#829ab0':paper?pool:aqua,cold?mist:blue,ivory);
      if(cold){
        for(let u=0;u<w;u+=13){
          const h=17+noise(2,u)%30;
          r(u+4,86-h,3,h,pine);
          f([[u-5,80],[u+5,80-h],[u+16,80]],navy);
          f([[u-3,78],[u+5,78-h],[u+9,78]],mist);
        }
        r(0,85,w,17,white);e(x,86,68,10,mist);e(16,88,45,6,white);stars(a,w,88,white);
      }else{
        boat(a,x+41,79);boat(a,43,72);boat(a,w-12,86);
        if(i===8||i===9){
          r(0,89,w,6,earth);r(0,88,w,2,amber);
          for(let u=11;u<w;u+=47){b(u,77,7,25,earth,port,brass);r(u+2,80,2,17,cedar);}
          for(const u of [17,w-41]){
            b(u,39,21,48,ivory,earth,brass);r(u+1,55,19,6,red);
            r(u-2,36,25,4,earth);r(u+3,29,15,7,gold);
            f([[u-2,29],[u+10,20],[u+23,29]],red);r(u+8,69,6,13,navy);
          }
        }else{
          for(let j=0;j<38;j++){const u=noise(1,j)%w,y=noise(j,3)%93;l(u,y,u-2,y+9,'#e2f3fa6a');}
        }
      }
    }
    if(i===6||i===7){
      const morn=i===6;
      sky(a,w,104,morn?['#704e78','#c3707d','#fdac64',gold]:[ink,'#344777','#6e608a','#a87387']);
      if(!morn)stars(a,w,55);
      e(x+35,22,10,10,ivory);town(a,w,85,morn?'#7d5066':navy,morn?'#a56864':pine);
      for(let u=10;u<w;u+=107){
        r(u,10,3,90,navy);r(u-3,16,37,3,navy);r(u+21,17,12,3,ivory);glow(a,u+23,20,5);
      }
      r(0,22,w,1,navy);r(0,85,w,19,'#70445c');r(0,90,w,2,brass);r(0,95,w,1,amber);
      coach(a,x,90,morn);
      for(let j=0;j<2;j++)r(0,92+j*6,w,3,shade);
    }
    if(i===10){
      sky(a,w,104,[ink,'#333261','#4c549a','#6486c1','#e692a1']);
      stars(a,w,85);e(x-49,28,16,16,gold);e(x-43,24,14,14,'#333261');
      cloud(a,48,70,lilac);cloud(a,w-25,54,'#9a9fc7');
      town(a,w,104,'#3a467b',blue,ivory,9);
      whale(a,x,42);umbrella(a,x+51,79);
      for(let j=0;j<17;j++){
        const u=noise(j,1)%w,y=noise(4,j)%100;
        r(u,y,1,3,pool);r(u,y+4,1,2,salt);
      }
    }
    if(i===11){
      sky(a,w,104,['#84abb4',pool,'#e1bf9c',ivory]);
      town(a,w,104,'#869f94','#aabd92',ivory,42);
      for(let u=x-228;u<w+48;u+=76){
        b(u-8,20,16,83,sea,navy,brass);b(u-12,17,24,10,brass,port,gold);
        r(u-6,29,3,68,salt);r(u-11,92,22,9,cedar);
        l(u,26,u+38,1,navy,3);l(u,26,u-38,1,navy,3);
        r(u+10,34,55,2,ivory);r(u+10,37,55,1,sea);
      }
      clock(a,x,34,30);
    }
    if(i===12||i===13){
      const film=i===12;
      sky(a,w,104,film?['#332c50','#644064','#9a5777','#db786b']:['#d66f50','#ec8d50','#ffc575',ivory]);
      if(film)stars(a,w,46);e(x+36,22,12,12,ivory);
      mountains(a,w,102,film?pine:'#b65842',45);
      for(let u=-7;u<w+30;u+=38)birch(a,u,103,25+noise(3,u)%57,film?navy:sea,film?'#255456':'#668340');
      l(0,8,x,22,ink);l(x,22,w,8,ink);
      for(let u=3;u<w;u+=19){
        const y=27-Math.round(Math.abs(u-x)*14/x);
        r(u+1,y-4,1,5,ink);e(u+1,y,2,3,u%2?gold:tomato);if(film)glow(a,u+1,y,4);
      }
      if(film){
        b(x-59,36,118,60,ivory,port,white);
        a.d.save();a.d.globalAlpha=.34;wheeled(a,x,89,73);a.d.restore();
      }else{
        for(let u=3;u<w;u+=10){b(u,68,9,33,earth,port,brass);r(u+1,69,3,29,cedar);}
        r(0,76,w,5,earth);r(0,76,w,1,oat);
      }
    }
    if(i===14){
      sky(a,w,104,[earth,'#764f53',cedar,oat]);
      for(let u=5;u<w;u+=48){
        b(u,3,39,50,blue,pine,pool);r(u+2,18,35,33,pool);r(u+2,38,35,13,ivory);
        r(u+19,4,1,49,pine);r(u+2,25,35,1,pine);
        f([[u,53],[u+38,53],[u+61,104],[u+24,104]],light);
      }
      for(const u of [42,w-42]){
        b(u-23,25,46,30,ivory,navy,oat);b(u-9,37,18,14,white,red);
        r(u-10,46,20,3,tomato);
        for(let j=-9;j<9;j+=3)l(u+j,49,u+j*.56,65,ivory);
      }
    }
  }

  function key(a,x,y,c=gold){
    a.e(x-7,y,6,6,ink);a.e(x-7,y,5,5,c);a.e(x-7,y,2,2,earth);
    a.r(x-3,y-2,15,4,ink);a.r(x-3,y-2,14,3,c);a.r(x-3,y-2,14,1,ivory);
    a.r(x+9,y,2,6,c);a.r(x+5,y,2,4,c);
  }
  function spool(a,x,y,c=tomato){
    a.box(x-6,y-17,12,16,c,ink);a.r(x-4,y-15,2,12,light);
    for(let dy=4;dy<16;dy+=3)a.r(x-5,y-dy,10,1,shade);
    a.box(x-8,y-18,16,4,brass,port,oat);a.box(x-8,y-4,16,4,brass,port,oat);
  }
  function bag(a,x,y){
    a.box(x-14,y-25,27,25,brass,earth,oat);a.r(x+6,y-24,6,22,cedar);
    a.box(x-15,y-25,29,5,oat,earth,ivory);
    a.e(x-3,y-12,5,4,red);a.r(x-3,y-18,2,4,sea);a.r(x-5,y-16,3,1,leaf);
  }
  function tool(a,x,y){
    a.line(x-15,y-13,x+14,y+5,ink,3);a.line(x-14,y-13,x+14,y+4,mist,2);
    a.line(x-15,y-14,x-3,y-7,pine,6);a.line(x-14,y-14,x-3,y-7,moss,4);
    a.line(x-13,y-13,x-3,y-7,leaf,1);
  }
  function notes(a,x,y,k=6){
    for(let j=0;j<k;j++){
      const u=x+8*j,v=y+[0,-2,1,-5,0,-3,0,5][j%8];
      a.e(u,v,2,1,ink);a.r(u+1,v-7,1,7,ink);
    }
  }
  function goods(a,x,y,f,j){
    const {e,r,line:l,box:b}=a;
    const c=[red,sea,blue,brass,lilac][j];
    const id=f*4+j;
    if(j===4){
      if(f===7)return key(a,x,y-8);
      if(f===5)return spool(a,x,y,cedar);
      if(f===3)return sheet(a,x-9,y-18,20,18);
      if(f===2)return l(x-8,y-14,x+11,y-3,gold,3);
      if(f===6){e(x,y-8,9,9,pine);e(x,y-8,6,6,pool);halo(a,x,y-9);return;}
      b(x-11,y-15,23,16,[sea,fig,blue,cedar,blue][f],ink,gold);r(x-8,y-6,20,3,ivory);return;
    }
    if(id===0)return record(a,x,y-10,10);
    if([1,8,11,12,15,23,28,29].includes(id)){
      sheet(a,x-9,y-20,19,20);r(x-7,y-18,15,3,c);
      if(id===28)notes(a,x-5,y-5,2);return;
    }
    if(id===2||id===3)return mug(a,x,y-2,id===2?ivory:cedar);
    if(id===4){b(x-9,y-19,19,19,navy,ink,pine);b(x-7,y-18,10,7,pool,pine);r(x-7,y-8,15,6,ivory);return;}
    if(id===5){l(x-9,y-5,x+7,y-17,port,4);l(x-8,y-5,x+6,y-16,amber,3);return;}
    if(id===6||id===7)return spool(a,x,y,id===6?sea:red);
    if(id===9){e(x,y-11,9,9,pine);e(x,y-11,7,7,pool);r(x-4,y-15,4,3,white);return;}
    if(id===10){e(x,y-7,7,6,moss);e(x,y-12,4,5,leaf);l(x,y-14,x+5,y-21,earth,2);return;}
    if(id===13){b(x-11,y-15,21,14,brass,port,gold);r(x-6,y-13,14,4,port);return;}
    if(id===14){glow(a,x,y-11,5);e(x,y-11,7,7,gold);halo(a,x,y-11);return;}
    if(id===16){b(x-12,y-10,24,6,brass,port,oat);for(const u of [-8,-1,7])r(x+u,y-13,3,14,earth);return;}
    if(id===17){b(x-9,y-17,18,18,cedar,port,oat);l(x-5,y-12,x+6,y-8,earth,2);l(x+6,y-8,x-2,y-5,earth,2);return;}
    if(id===18||id===25){b(x-6,y-17,13,16,gold,ink,ivory);e(x,y-10,4,4,white);glow(a,x,y-10,4);return;}
    if(id===19){b(x-6,y-14,13,14,oat,earth,ivory);r(x-5,y-4,11,2,blue);return;}
    if(id===20)return umbrella(a,x,y-8);
    if(id===21)return clock(a,x,y-10,9);
    if(id===22){e(x,y-8,8,8,navy);r(x-1,y-14,3,8,white);return;}
    if(id===24){b(x-6,y-21,13,8,sea,ink);l(x-6,y-15,x+8,y,ink,2);l(x+7,y-14,x-7,y,ink,2);return;}
    if(id===26){b(x-10,y-17,21,17,pool,pine,salt);l(x-8,y-6,x-3,y-13,white,2);return;}
    if(id===27){e(x,y-11,9,10,earth);e(x,y-11,7,8,cedar);b(x-11,y-12,22,12,brass,earth,oat);return;}
    if(id===30){b(x-11,y-12,23,9,tomato,port,amber);b(x-9,y-18,10,8,red,port,gold);for(const u of [-7,6])e(x+u,y-2,3,3,ink);return;}
    e(x,y-6,12,5,navy);e(x,y-7,11,4,pool);e(x,y-7,7,2,blue);
  }
  // Work surfaces and machines at the two ends of a landing.
  function desk(a,x,y,i){
    const {r,e,line:l,box:b}=a;
    if(i===0){
      for(let j=0;j<3;j++)box(a,x+(j===2?-21:j===1?21:0),y-(j===0?24:0),41,27,j===1?cedar:brass);
      tool(a,x-5,y-51);return;
    }
    if(i===1||i===14){
      piano(a,x,y,false,72);sheet(a,x-9,y-60,18,21);notes(a,x-4,y-45,2);return;
    }
    if(i===2){
      table(a,x,y,80,25,sea);b(x-41,y-28,82,7,ivory,earth,white);
      b(x-13,y-30,49,22,red,port,amber);
      for(let j=0;j<4;j++){r(x-5+j*10,y-29,4,19,tomato);r(x-12,y-26+j*5,47,1,gold);}
      b(x-22,y-56,33,10,ivory,navy,white);b(x-22,y-52,9,24,ivory,navy,oat);
      r(x+5,y-49,5,12,earth);r(x+7,y-40,1,11,ink);r(x-23,y-54,26,2,sea);spool(a,x+23,y-29);
      return;
    }
    if(i===3){
      table(a,x,y,82,24);b(x-25,y-56,44,29,ink,navy,pine);r(x-23,y-54,40,25,pine);
      for(let j=0;j<6;j++)r(x-18+(j%3)*3,y-51+j*3,12+j,1,j%3===0?gold:salt);
      b(x-27,y-29,48,6,blue,ink,pool);r(x-17,y-29,28,2,mist);mug(a,x+30,y-23,ivory);return;
    }
    if(i===4||i===5){
      for(const u of [x-28,x+24])b(u,y-50,5,51,earth,port,brass);
      b(x-39,y-64,78,47,i===4?'#224445':blue,ink,brass);r(x-38,y-18,75,4,brass);
      if(i===4){
        l(x-31,y-27,x+24,y-27,ivory);l(x-31,y-27,x-31,y-55,ivory);
        for(let j=0;j<50;j++)r(x-30+j,y-34-6*Math.sin(j/6)-j*.2,1,2,salt);
        r(x+17,y-19,7,2,white);r(x-30,y-23,13,5,brass);
      }else{
        r(x-37,y-61,74,40,mist);e(x-9,y-39,17,15,blue);e(x-6,y-40,14,11,navy);
        e(x-8,y-34,16,4,white);starsOn(a,x,y);r(x+15,y-23,15,7,red);r(x+12,y-25,5,8,tomato);
      }
      return;
    }
    if(i===6||i===12){
      table(a,x,y,73,24);
      b(x-23,y-43,45,20,sea,ink,pool);
      for(const u of [x-13,x+13]){e(u,y-50,12,12,ink);e(u,y-50,9,9,blue);e(u,y-50,3,3,ivory);}
      r(x-20,y-38,24,5,gold);r(x-17,y-38,1,5,red);e(x+12,y-33,4,4,ink);e(x+12,y-33,2,2,gold);
      b(x+20,y-47,18,11,pine,ink,mist);
      if(i===6){r(x-30,y-45,2,21,ink);e(x-30,y-50,5,9,ink);e(x-30,y-52,4,6,ivory);board(a,x,y-73,'ON AIR',red);}
      else a.f([[x+36,y-44],[x+76,y-81],[x+70,y-26],[x+36,y-38]],light);
      return;
    }
    if(i===7){
      bench(a,x,y,76);bag(a,x+10,y-20);sheet(a,x-26,y-34,17,15);return;
    }
    if(i===8||i===9){
      for(const u of [x-30,x+29]){
        b(u-6,y-51,13,51,earth,ink,brass);r(u-4,y-44,2,39,cedar);
        for(let j=0;j<3;j++)r(u-7,y-40+3*j,16,2,pool);
      }
      table(a,x,y,75,18,brass);
      if(i===8){
        boat(a,x,y-16);r(x-2,y-41,16,4,blue);
        l(x-30,y-39,x-6,y-34,blue,3);l(x+30,y-39,x+40,y-29,pool,3);
      }else{
        e(x,y-36,17,17,ink);e(x,y-36,15,15,brass);e(x,y-36,12,12,pine);
        for(let j=0;j<6;j++)l(x,y-36,x+19*Math.cos(j*Math.PI/3),y-36+19*Math.sin(j*Math.PI/3),oat,2);
        e(x,y-36,4,4,brass);
      }
      return;
    }
    if(i===10){
      for(const u of [-36,36]){b(x+u-2,y-64,5,64,cedar,ink,oat);r(x+u,y-62,1,61,brass);}
      l(x-37,y-57,x+36,y-50,ink,2);
      for(let j=0;j<4;j++){
        const u=x-30+j*15,v=y-57+2*j;
        b(u,v,14,20,j===1?gold:j===2?blue:ivory,earth,white);r(u+4,v-3,4,5,brass);r(u+2,v+15,10,2,j===2?salt:tomato);
      }
      umbrella(a,x+5,y-11);return;
    }
    if(i===11){table(a,x,y,74,17);clock(a,x,y-36,26);r(x-1,y-58,2,22,red);return;}
    if(i===13){wheeled(a,x,y-4,78);r(x+20,y-25,4,26,sea);r(x+10,y-4,22,3,navy);return;}
    door(a,x,y-4);
  }
  function starsOn(a,x,y){
    for(let j=0;j<14;j++)a.r(x-30+noise(j,2)%60,y-60+noise(j,7)%34,1,2,white);
  }
  function door(a,x,y){
    a.box(x-29,y-78,58,79,earth,ink,brass);a.box(x-24,y-75,48,74,sea,port,salt);
    a.box(x-17,y-68,34,24,pine,navy,salt);a.box(x-17,y-33,34,26,pine,navy,pool);
    a.text(x,y-60,'3',ivory,2);a.e(x+16,y-36,4,4,earth);a.e(x+16,y-37,3,3,gold);
    a.r(x-33,y-3,66,4,cedar);a.r(x-23,y-3,12,2,pool);
  }
  function crate(a,x,y,f,j){
    const {r,box:b,e}=a;
    e(x,y,40,6,shade);
    b(x-34,y-61,68,46,cedar,port,brass);b(x-31,y-58,62,35,earth,port,brass);
    b(x-36,y-24,72,24,cedar,ink,brass);b(x-36,y-32,72,15,port,earth,brass);
    for(const u of [-32,25])b(x+u,y-24,7,24,brass,earth,oat);
    b(x-8,y-15,16,8,brass,port,gold);r(x-1,y-12,3,3,ink);
    goods(a,x-14,y-19,f,j??4);if(j!==undefined&&j!==4)goods(a,x+13,y-18,f,4);
    board(a,x,y-54,'PADS',sea);
  }
  function lever(a,x,y){
    const {r,e,line:l,box:b}=a;
    table(a,x,y,56,15,pine);b(x-21,y-25,42,13,blue,ink,pool);
    e(x,y-24,13,10,ink);e(x,y-24,11,9,brass);
    l(x,y-24,x+15,y-43,port,6);l(x+1,y-25,x+15,y-42,amber,2);
    e(x,y-23,6,6,port);e(x,y-23,3,3,gold);
    e(x+16,y-41,7,7,port);e(x+16,y-42,5,5,tomato);r(x+14,y-45,4,2,ivory);
    board(a,x,y-15,'BRAKE',pine);
  }
  function pass(a,x,y,title='PASS'){
    table(a,x,y,74,22);a.box(x-24,y-47,48,28,sea,ink,pool);
    for(let j=0;j<5;j++){a.r(x-17,y-43+j*4,34,2,j%2?oat:ivory);a.r(x-5,y-43+j*4,10,1,ink);}
    a.r(x-3,y-46,6,20,gold);board(a,x,y-18,title,pine);
  }
  function meal(a,x,y,gift=1){
    table(a,x,y,82,22);
    a.e(x,y-21,17,6,navy);a.e(x,y-22,15,5,pool);a.e(x,y-22,12,4,ivory);
    a.r(x-8,y-29,17,7,cedar);a.r(x-10,y-27,21,3,leaf);a.r(x-9,y-32,19,5,oat);
    mug(a,x+28,y-21,red);if(gift)bag(a,x-23,y-22);else tool(a,x-21,y-25);
  }

  function floor(a,i,y=96,w=436,h=282){
    const {r,e,box:b,line:l}=a,[base,sub,accent,top,low]=theme[i];
    r(0,y,w,h-y,sub);
    const tile=i===4||i===5||i===11,grass=i===12;
    if(grass){
      r(0,y,w,h-y,base);
      for(let j=0;j<720;j++){
        const u=noise(j,0)%w,v=noise(4,j)%(h-y)+y;
        e(u,v,2+j%4,1,[top,low,base][j%3]);if(j%7===0){r(u,v-2,1,3,sub);r(u+1,v-1,2,1,moss);}
        if(j%16===0){r(u,v,2,2,tomato);r(u+1,v-1,2,2,gold);}
      }
    }else{
      const step=tile?25:i===8?17:13,wide=tile?34:i%2?83:71;
      for(let j=0;y+j*step<h;j++){
        const z=y+j*step;
        for(let x0=tile?-8:(j*37%wide-wide);x0<w;x0+=wide){
          const tone=[base,top,low,base][noise(j,x0)%4];
          r(x0+1,z+1,wide-1,step-1,tone);
          r(x0+2,z+1,wide-4,1,'#fff6ce21');
          if(tile){r(x0+2,z+2,1,step-4,'#fff6ce17');r(x0+4,z+step-3,wide-6,1,'#34234417');}
          else{
            for(let m=0;m<4;m++){
              const u=x0+4+noise(m,j,x0)%(wide-24),v=z+3+noise(x0,j,m)%(step-5);
              r(u,v,2+noise(x0,m)%14,1,m%2?'#ffd47716':'#201a3519');
            }
            r(x0+3,z+4,1,2,sub);r(x0+wide-4,z+step-4,2,1,sub);
          }
        }
      }
    }
    if(i===4||i===5||i===14||i===15){
      for(let u=32;u<w;u+=75){
        a.f([[u,y],[u+58,y],[u+128,259],[u+60,259]],'#fff1b723');
        l(u+1,y,u+61,258,'#fffac935');
      }
    }
    if(i===14){
      r(0,239,w,2,ivory);r(217,96,3,145,ivory);
      e(218,176,54,34,ivory);e(218,176,51,32,top);e(218,176,10,7,ivory);e(218,176,8,5,top);
    }
    if(i===6||i===7){
      for(const v of [169,179]){
        r(0,v,w,3,sub);
        for(let x=2;x<w;x+=26)r(x,v+2,16,2,gold);
      }
    }
    if(i===8){
      for(let v=108;v<h;v+=36){
        r(0,v,w,1,'#743b4250');r(0,v+2,w,1,light);
      }
    }
    r(0,y,w,12,shade);r(0,y,w,4,shade);
  }
  function column(a,x,y,h,c=brass){
    const {r,box:b}=a;
    b(x-5,y,11,h,earth,ink,brass);r(x-3,y+4,2,h-6,c);r(x,y+2,2,h-6,port);
    for(let v=y+3;v<y+h-5;v+=20){r(x+3,v,1,2,amber);r(x+2,v,1,2,ink);}
    b(x-8,y+h-7,17,7,port,ink,brass);
    b(x-7,y,15,8,earth,ink,brass);r(x-3,y+2,7,2,c);
  }
  function grille(a,x,y,w,h,c=brass){
    const {r,line:l}=a;
    for(let u=x+2;u<x+w-12;u+=12){
      for(let v=y+3;v<y+h-13;v+=16){
        l(u,v,u+12,v+16,c,2);l(u+12,v,u,v+16,c,2);r(u+6,v+8,2,2,port);
      }
    }
    r(x,y,w,4,port);r(x,y+1,w,1,c);r(x,y+h-3,w,3,port);r(x,y+h-3,w,1,c);
  }
  function cart(a,x,y){
    const {r,e,box:b}=a;
    e(x,y,53,6,shade);
    b(x-45,y-15,90,12,earth,ink,oat);r(x-44,y-9,87,4,cedar);
    for(const u of [-37,36]){
      e(x+u,y-4,5,5,ink);e(x+u,y-4,3,3,brass);
      b(x+u-3,y-31,6,16,port,ink,brass);b(x+u-7,y-33,14,7,u<0?red:blue,ink,u<0?tomato:pool);
    }
    piano(a,x,y-13,true,58);
  }
  function opening(a,x,y,width,caption,lit=true){
    const {r}=a;
    const u=x-Math.floor(width/2);
    column(a,u,y-86,87);column(a,u+width,y-86,87);
    r(u-6,y-88,width+12,8,port);r(u-4,y-88,width+8,2,amber);
    r(u-6,y-3,width+12,4,port);r(u-6,y-4,width+12,2,oat);
    board(a,x,y-86,caption,lit?sea:port);
    if(lit)for(const j of [-1,1]){a.e(x+j*(width/2-10),y-81,2,2,gold);glow(a,x+j*(width/2-10),y-81,4);}
  }
  function exit(a,title,y=269){
    const {r}=a;
    r(0,y-4,436,23,ink);r(0,y-4,436,2,brass);r(0,y-2,436,2,earth);
    r(180,y-5,76,20,port);r(183,y-3,70,20,cedar);
    for(let j=0;j<4;j++){r(184,y-2+j*5,67,1,amber);r(184,y-1+j*5,67,1,earth);}
    board(a,218,y-10,title,navy);arrow(a,217,y+6,0,1,gold);
    for(const x of [176,259]){column(a,x,y-15,32);glow(a,x,y-14,5);a.e(x,y-13,3,3,gold);}
  }
  function side(a,left,title){
    const {r}=a,x=left?0:396,u=left?11:424;
    r(x,132,40,46,shade);r(x,143,40,25,port);
    for(let j=0;j<4;j++){r(x+6+j*8,145,3,20,cedar);r(x+7+j*8,145,1,20,brass);}
    r(u-8,150,16,16,navy);arrow(a,u-2,157,left?-1:1,0,gold);
    board(a,left?23:412,130,title,navy);
    for(const y of [127,178]){a.box(left?1:420,y-5,15,9,earth,ink,brass);r(left?7:426,y-3,3,4,gold);}
  }
  function truck(a){
    const {r,e,box:b}=a;
    for(const x of [154,318]){
      e(x,116,20,17,ink);e(x,115,12,12,pine);e(x,115,6,6,oat);e(x,115,2,2,earth);
    }
    b(121,90,244,20,red,ink,tomato);r(122,104,242,4,fig);b(111,102,256,8,earth,ink,brass);
    b(279,40,65,62,red,ink,tomato);b(288,44,57,29,pine,ink,pool);
    r(293,48,44,21,blue);r(316,46,4,24,navy);a.line(297,52,305,60,mist,2);
    b(335,69,35,34,tomato,fig,red);r(354,83,16,8,gold);r(360,85,9,4,ivory);
    r(365,100,15,9,ink);r(368,100,8,5,brass);
    b(283,72,44,31,red,fig,tomato);r(291,76,11,3,port);
    b(119,58,162,36,cedar,port,brass);
    for(let y=62;y<92;y+=11){r(121,y,158,2,oat);r(121,y+6,158,2,earth);}
    for(let x=130;x<282;x+=47)b(x,53,8,43,earth,port,oat);
    a.f([[190,98],[244,98],[268,130],[157,130]],pine);
    for(let j=0;j<7;j++)r(188-4*j,101+j*4,59+8*j,2,blue);
    piano(a,213,126,true,94);board(a,219,25,'ON THREE',sea,2);
  }
  function checkTable(a,x,y,caption){
    table(a,x,y,72,26,earth);sheet(a,x-25,y-48,26,25);sheet(a,x+1,y-48,24,25);
    a.line(x+11,y-26,x+27,y-35,amber,2);board(a,x,y-21,caption,sea);
  }
  function apartment(a,s,x=H().position()){
    const {r,e,box:b}=a,windowX=x>218?88:348;
    view(a,16,436);floor(a,15);
    r(0,0,436,12,cedar);r(0,12,436,3,brass);r(0,90,436,9,earth);r(0,90,436,2,oat);
    for(const u of [0,128,255,387]){r(u,0,46,97,cedar);r(u+2,15,40,74,'#dda060');}
    for(const u of [43,170,298]){r(u+40,15,2,75,earth);r(u,42,84,2,earth);r(u,88,86,4,brass);}
    for(let j=0;j<4;j++)b(x-52+25*j,14,28,80,'#e9b075','#deb17d',oat);
    r(x-54,14,108,3,amber);r(x-53,89,105,4,brass);
    b(x-42,20,84,25,sea,earth,salt);r(x-38,23,76,18,navy);
    for(let j=0;j<8;j++){
      const which=s.riders?.[j],u=x-35+j*10;
      r(u,26,7,12,which===undefined?earth:theme[which][0]);r(u+1,28+j%5,5,3,which===undefined?port:gold);
    }
    e(x,137,76,14,shade);b(x-60,111,120,34,red,port,oat);b(x-55,114,110,27,fig,amber);
    piano(a,x,127,!!s.begun&&!s.moved&&G().stage()===8,96);
    if(s.moved){sheet(a,x-12,52,17,18);sheet(a,x+5,52,15,18);notes(a,x-8,66,4);}
    table(a,windowX,127,82,23);fern(a,windowX-17,105,19);
    sheet(a,windowX-3,89,15,16);mug(a,windowX+23,105,pool);
    if(x===95){box(a,225,120,52,35);box(a,238,86,28,26);box(a,183,126);}
    else if(x===341){box(a,199,123,42,32);box(a,241,121,29,25);box(a,205,90);}
    else{box(a,72,122,54,36);box(a,85,87);box(a,110,127);}
    fern(a,18,149,36);fern(a,418,203,30);
    meal(a,80,217,s.gift??1);bench(a,348,218,76,true);
    table(a,217,216,61,16);key(a,218,194);r(195,207,40,2,oat);
    if(s.after)board(a,218,5,'NUMBER THREE',port);
    exit(a,'LIFT');
  }
  function panorama(a,i,j){
    if(i===j)view(a,i,436);
    else{
      for(const k of [0,1]){
        const c=make(218,103);
        view(kit(c),k?j:i,218);a.d.drawImage(c,k*218,0);
      }
    }
    const {r}=a;
    floor(a,i);
    if(i!==j){
      const c=make(218,282);
      floor(kit(c),j,96,218);a.d.drawImage(c,0,96,218,186,218,96,218,186);
      r(214,92,8,181,ink);r(215,92,2,181,brass);r(220,92,1,181,brass);
      for(let v=110;v<260;v+=8)r(217,v,3,4,gold);
    }
    for(const x of [9,427])column(a,x,0,273,cedar);
    r(0,0,436,6,port);r(0,2,436,2,brass);
    for(const x of [128,307]){
      column(a,x,5,98);lamp(a,x,34);
    }
    r(0,94,436,3,port);r(0,94,436,1,amber);
  }
  function landing(a,i,j=i){
    const {r,box:b}=a,s=G().read(),f=i>>1,seam=i!==j;
    const active=s.begun&&G().stage()===f,lit=G().lit(s.extras,f);
    panorama(a,i,j);
    const sign=seam?'BETWEEN':labels[i];
    board(a,218,6,sign,port,2);
    if(seam){
      desk(a,80,126,i);desk(a,349,126,j);
      opening(a,218,128,114,'RETURN RAIL',lit);
      if(!lit)grille(a,165,59,106,60,brass);
      if(lit){
        r(169,52,98,69,'#ffefaa26');glow(a,218,66,16);halo(a,218,67);
        bench(a,218,123,78,true);
      }else cart(a,218,131);
      checkTable(a,95,224,'MARKS');pass(a,336,224,'PASS');side(a,false,'NEXT');
      exit(a,'BACK');
    }else{
      crate(a,76,122,f,s.gear?.[f]);desk(a,348,126,i);
      opening(a,218,129,110,active?'UPRIGHT':'RAIL',active);
      if(active)piano(a,218,129);
      else cart(a,218,129);
      if(i===15){r(138,139,158,3,pool);r(278,139,3,36,pool);}
      lever(a,83,225);pass(a,351,223,'PASS');side(a,true,'GAP');side(a,false,'NEXT');exit(a,'LIFT');
      if(f===7){
        table(a,168,221,60,21,pine);
        pulley(a,157,193,0,13);pulley(a,180,193,.41,12);
        a.r(157,192,25,3,ink);a.e(155,192,4,4,tomato);a.e(181,192,4,4,pool);
        board(a,168,204,'CHAIRS',pine);
      }
      if(s.minutes?.[i]!==undefined)halo(a,386,78);
    }
  }
  function yard(a){
    panorama(a,0,0);truck(a);
    checkTable(a,67,127,'ORLA');crate(a,353,126,0,G().read().gear?.[0]);
    table(a,73,222,78,22);buzzer(a,73,204);
    pass(a,344,221);side(a,false,'LIFT');exit(a,'MUSIC');
  }
  function buzzer(a,x,y){
    a.box(x-35,y-22,70,23,earth,ink,cedar);
    a.r(x-31,y-18,62,14,ivory);
    for(let j=1;j<15;j++){a.r(x-32+4*j,y-18,1,14,brass);if(j%7!==3&&j%7!==0)a.r(x-32+4*j,y-18,3,9,ink);}
  }

  function pulley(a,x,y,k=0,z=17){
    const {r,e,line:l}=a;
    e(x,y,z+1,z+1,ink);e(x,y,z,z,brass);e(x,y,z-2,z-2,earth);e(x,y,z-3,z-3,navy);
    for(let n=0;n<7;n++){
      const t=k+n*2*Math.PI/7;
      l(x,y,x+Math.cos(t)*(z-4),y+Math.sin(t)*(z-4),brass,2);
    }
    e(x,y,4,4,port);e(x,y,2,2,gold);r(x-1,y-1,1,1,ink);
  }
  function rope(a,x,y,h){
    a.r(x-2,y,5,h,ink);a.r(x-1,y,3,h,earth);a.r(x-1,y,1,h,brass);
    for(let v=y;v<y+h-2;v+=5)a.line(x-1,v,x+1,v+2,oat);
  }
  function well(a,s){
    const {r,e,line:l,box:b}=a;
    const floor=s.floor||0;
    r(0,0,436,1476,ink);
    for(let y=0;y<1476;y+=11){
      for(let u=(y%2?-20:0);u<436;u+=31){
        r(u,y,30,10,noise(y,u)%3===0?port:'#372238');r(u+1,y+1,26,1,'#83545141');
      }
    }
    for(const x of [3,176,260,429])column(a,x,0,1432,x%2?cedar:pine);
    r(184,21,68,1376,navy);r(189,27,58,1373,pine);
    for(let v=25;v<1400;v+=51){
      l(189,v,245,v+49,navy,3);l(245,v,189,v+49,navy,3);
    }
    for(const u of [189,243]){
      r(u-2,14,6,1380,ink);r(u-1,14,1,1370,brass);r(u+1,14,2,1370,sea);
      rope(a,u,39,1290-floor*153);
    }
    r(0,3,436,4,earth);r(0,6,436,2,brass);
    for(let f=8;f>=0;f--){
      const y=1352-f*153;
      for(const side of [0,1]){
        const x=side?346:90,i=f*2+side,back=make(192,102),label=labels[i]||'SKY';
        const mini=kit(back);
        if(i===17){
          sky(mini,192,104,[blue,pool,mist,ivory]);cloud(mini,89,36);cloud(mini,53,70);umbrella(mini,130,50);
        }else view(mini,i,192);
        // This slice of the landing is the only part visible from the well.
        b(x-73,y-107,146,110,earth,ink,brass);b(x-69,y-103,138,104,pine,port,navy);
        a.d.drawImage(back,30,0,132,102,x-66,y-101,132,102);
        r(x-66,y-27,132,29,'#1c1a296d');r(x-66,y-9,132,9,navy);
        for(const d of [-62,62])column(a,x+d,y-106,106,brass);
        board(a,x,y-99,label,navy);
        if(i===16)door(a,x,y-7);
        else if(i<16){
          const k=G().info(i)[3],seen=s.minutes?.[i]!==undefined;
          figure(a,k,x+(side?14:-14),y-6,1,side?'left':'right');
          if(seen){glow(a,x+(side?14:-14),y-46,5);halo(a,x+(side?14:-14),y-46);}
        }
        if(i!==17){
          r(x-12,y-22,24,19,shade);arrow(a,x-1,y-15,0,-1,gold);
        }else halo(a,x,y-20);
        // Distinct tiled platforms keep both directions of travel legible.
        const u=side?263:9;
        b(u,y-6,165,46,theme[Math.min(i,15)][1],ink,brass);
        for(let v=0;v<4;v++){
          for(let d=0;d<6;d++)r(u+d*27+2,y-3+10*v,26,9,theme[Math.min(i,15)][d%3===v%3?0:3]);
        }
        r(u,y+38,166,4,earth);r(u,y+38,166,1,gold);
        for(let v=0;v<6;v++){l(u+v*27,y+42,u+12+v*27,y+56,brass,2);l(u+12+v*27,y+56,u+26+v*27,y+42,earth,2);}
        if(i===17)continue;
        if(f!==floor||!s.begun)lamp(a,x+(side?-48:48),y-51);
        else{glow(a,x+(side?-48:48),y-45,14);halo(a,x+(side?-48:48),y-45);}
      }
      b(165,y-5,106,46,earth,ink,brass);
      for(let j=0;j<5;j++)r(166,y-3+j*8,104,7,cedar);
      if(f<8){
        for(let v=0;v<12;v++){
          const o=y-11-v*9;
          r(195,o,46,9,navy);r(195,o,46,6,pine);r(195,o,46,1,blue);r(195,o+6,46,1,'#ccefdc59');
        }
        arrow(a,216,y-63,0,-1,pool);
      }
      const here=s.begun&&f===floor;
      if(here){
        r(185,y-12,66,9,earth);r(185,y-13,66,2,gold);
        b(186,y-74,64,62,navy,ink,amber);
        grille(a,188,y-71,60,54,earth);
        for(const u of [185,248])column(a,u,y-74,63);
        if(f<8)piano(a,218,y-13,true,57);else bench(a,217,y-14,40);
        r(181,y-73,74,4,brass);r(183,y-74,70,2,gold);glow(a,217,y-73,9);
        for(let v=0;v<2;v++)r(178,y+v*31,81,1,amber);
      }
      b(242,y-46,25,39,here?red:sea,ink,here?ivory:pool);
      a.text(254,y-36,f===8?'3':String(f+1),gold,2);r(247,y-20,15,2,ivory);
      if(f!==8)for(let d=0;d<3;d++)if(G().lit(s.coins,d<2?2*f+d:16+f))e(249+d*5,y-13,1,1,gold);
    }
    r(6,1398,424,76,earth);
    for(let v=1398;v<1465;v+=10){
      r(6,v,424,9,cedar);r(6,v+1,424,1,brass);
    }
    board(a,76,6,'THE FREIGHT LIFT',fig);
    for(const x of [189,243])pulley(a,x,24,0,20);
    pass(a,159,1421);lever(a,312,1421);exit(a,'TRUCK',1463);
  }
  function room(c,k){
    const a=kit(c),s=G().read(),still=G().quiet();
    const car=k==='car',yardK=k==='yard',flat=k==='flat',two=k.startsWith('seam');
    const i=two?Number(k.slice(4))*2:Number(k);
    if(car)well(a,s);
    else if(yardK)yard(a);
    else if(flat)apartment(a,s);
    else landing(a,i,two?i+1:i);
    return (d,p,n)=>{
      d.drawImage(c,0,0);if(still)return;
      const b=kit(d.canvas),{r,e,line:l}=b,t=Math.floor(8*n);
      if(car){
        if(Math.floor(t/10)%3===0){
          const y=1352-(s.floor||0)*153;
          halo(b,228,y-34-t%8);
        }
        return;
      }
      if(!Number.isFinite(i)){
        const x=flat?H().position()>218?111:371:213;
        if(flat){
          for(let j=0;j<6;j++)r(x+(j+t)%4,95-2*j,2,1,'#fffae088');
        }else halo(b,x+32,Math.round(64+Math.sin(n)*2));
        return;
      }
      const first=two?[i,i+1]:[i];
      for(const which of first){
        const w=two?218:436,origin=two&&i!==which?218:0;
        if([4,5,8,9,10,12].includes(which)){
          for(let j=0;j<19;j++){
            const x=origin+noise(j,which)%w,y=(noise(j,41)+t*(which===10?-1:1)+21000000)%87;
            if(which===4)l(x,y,x-1,y+4,'#d4fbff99');
            if(which===5)r(x+(y%4),y,2,2,'#f4ffffc4');
            if((which===8||which===9)&&(t+j)%5===0)r(x,67+y%24,4,1,white);
            if(which===10&&j%3===0)r(x,y,1,3,pool);
            if(which===12&&j%4===0)e(x,85+y,1,1,'#ffde82b1');
          }
        }
      }
      if(!two&&s.hand?.[i>>1]===i)halo(b,375,81+Math.round(Math.sin(n)*3));
      if(two&&G().lit(s.extras,i>>1))glow(b,218,72,10+Math.round(Math.cos(n*2)*2));
    };
  }

  const cameo=i=>G().info(i)[3];
  function skyline(a,n,w=248,h=137){
    const {r,e,line:l}=a;
    sky(a,w,h,['#292045','#494573','#955b7a','#df7d65','#ffc872','#ffea9e']);
    stars(a,w,42);
    e(68,39,23,23,ivory);glow(a,68,39,15,ivory);
    cloud(a,187,44,'#ffbd83');cloud(a,39,58,'#ffdb91');
    const y=h-17+(Math.floor(n/5)%7);
    town(a,w,y,'#87506a','#a05a67',gold,34);
    town(a,w,h,'#392742','#66405c',amber,24);
    for(let j=0;j<7;j++)r(0,h-4*j-1,w,1,'#51425d46');
    for(let u=0;u<w;u+=15){
      const v=23+noise(u,9)%83;
      if((n+u)%11===0)halo(a,u,v);
    }
    for(let j=0;j<4;j++){
      const x=(Math.floor(n*.67)+j*7)%330-7,v=Math.round(39+6*Math.sin(n/4+j*.5)+j%2);
      l(x-3,v+j%3,x,v+2,navy);l(x,v+2,x+3,v+(n+j)%3,navy);
    }
  }
  function cover(a,n){
    const {r,line:l}=a;
    skyline(a,n);
    for(const x of [8,240]){
      column(a,x,0,137,brass);
      for(let y=(2*n)%23-23;y<143;y+=23){
        r(x+6,y,7,3,earth);r(x-8,y+11,5,4,port);
      }
    }
    for(const x of [57,189])rope(a,x,0,43);
    const v=122+Math.round(Math.sin(n/4)*2);
    l(45,v-1,55,11,port,3);l(55,11,100,v,port,3);
    l(202,v-1,189,11,port,3);l(189,11,156,v,port,3);
    a.box(37,v,174,10,earth,ink,oat);r(44,v+5,161,2,cedar);
    for(let x=41;x<205;x+=16)r(x,v+2,2,2,gold);
    for(const x of [57,189])pulley(a,x,22,n*.22,13);
    r(59,22,131,3,brass);r(59,24,130,2,earth);board(a,124,11,'ON THREE',sea,2);
    piano(a,124,v,true,107);
    figure(a,'driver',52,v,2,'right');figure(a,'luna',193,v+2,2,'left');
    if(n%7<2)halo(a,164,v-78);
  }
  function news(a,n){
    const {r,e,line:l,box:b,text:t}=a;
    floor(a,1,0,248,116);
    b(38,11,177,99,port,ink);b(31,6,177,99,ivory,earth,white);
    t(119,11,'THE SATURDAY PAPER',navy,2);r(37,25,165,1,navy);r(37,28,165,1,port);
    for(const [x,w] of [[38,32],[169,32]])for(let j=0;j<15;j++){
      r(x,35+4*j,w-2*(j%3),j===0||j===7?3:1,j===0||j===7?port:earth);
    }
    b(76,32,87,64,'#f7dba0',port,white);
    t(119,36,'UPRIGHT',port);piano(a,116,81,false,48);
    t(115,85,'FORTY DOLLARS',port);
    for(let j=0;j<44;j++){
      const u=j*Math.PI/22;e(115+Math.round(36*Math.cos(u)),87+Math.round(8*Math.sin(u)),1,1,red);
    }
    l(146,91,169,98,red);t(185,96,'I KNOW',red);
    mug(a,42,105,sea);tool(a,211,101);
    for(let j=0;j<3;j++)r(41+(n+j)%3,91-(n+j*3)%8,1,2,'#fff8ca99');
  }
  function smallView(a,i,x,y,w,h){
    const src=make(w,104);
    const mini=kit(src);view(mini,i,w);
    a.d.drawImage(src,0,0,w,102,x,y,w,h);
  }
  function pair(a,n,f,both){
    const {r}=a,h=a.d.canvas.height;
    r(0,0,248,h,ink);
    for(const j of [0,1]){
      const i=f*2+j,u=j*124;
      smallView(a,i,u,0,124,h-24);
      r(u,h-27,124,26,theme[i][1]);r(u,h-25,124,2,theme[i][3]);
      board(a,u+62,5,labels[i],j?pine:port);
      figure(a,cameo(i),j?173:75,h-14,3,both?j?'left':'right':'down');
      if(G().read().minutes?.[i]!==undefined)halo(a,u+21,29);
      const base=u+(j?100:24);table(a,base,h-11,36,18);
      goods(a,base,h-29,f,j);
    }
    if(!both){
      column(a,124,0,h);pulley(a,124,h-28,n*.1,12);
    }else{
      bench(a,124,h-4,76,true);
      rope(a,124,0,22);lamp(a,124,23);glow(a,124,23,9);
    }
    r(0,h-6,248,6,port);r(0,h-6,248,1,brass);
  }
  function ledge(a,n,i,mode){
    const {r}=a,h=a.d.canvas.height,finished=mode==='finish',ride=mode==='aboard';
    const y=h-14;
    view(a,i);r(0,h-42,248,42,theme[i][1]);r(0,h-39,248,3,theme[i][3]);
    if(!ride)board(a,124,4,labels[i],port);
    if(ride){
      for(const x of [23,221])column(a,x,0,h);
      for(let j=n%7-7;j<105;j+=25){r(7,j,235,3,'#552c4777');r(7,j,235,1,'#eec183aa');}
      bench(a,124,y-2,141,true);
      figure(a,cameo(i),77,y,3,'right');figure(a,i===15?'driver':'luna',175,y,3,'left');
      rope(a,11,0,h);rope(a,237,0,h);
      r(0,y,248,7,earth);r(0,y,248,1,oat);r(0,y+7,248,12,ink);
      return;
    }
    for(const x of [21,227]){column(a,x,0,h);lamp(a,x,34);}
    if(finished){
      table(a,124,y,86,18);key(a,124,y-25);glow(a,124,y-29,10);halo(a,117,y-30);
      figure(a,'driver',66,y,2,'right');figure(a,cameo(i),187,y,2,'left');
    }else{
      const x=124+Math.round(Math.sin(n/7)*7);
      r(54,y,141,4,ink);r(54,y+1,141,1,brass);
      piano(a,x,y,true,89);
      figure(a,'driver',x-61,y+4,2,'right');figure(a,'luna',x+61,y+4,2,'left');
      for(let j=0;j<2;j++)r(x+(j?37:-41),y+1,5,2,gold);
    }
  }
  function portrait(a,n,i,late,who){
    const {r}=a,h=a.d.canvas.height,y=h-9;
    const k=who||(i===-1?'driver':cameo(i)),j=i<0?0:i;
    view(a,j);
    r(0,h-36,248,36,theme[j][1]);r(0,h-33,248,2,theme[j][3]);
    r(0,h-20,248,1,theme[j][3]);column(a,4,0,h);column(a,242,0,h);
    r(0,0,248,6,port);r(0,0,248,1,brass);
    figure(a,k,67,y+8,4,'down');
    if(i<0){
      table(a,169,y,85,32);pass(a,167,y-26,'ORLA');
      pulley(a,159,32,n*.05);rope(a,187,0,61);
    }else desk(a,168,y-9,j);
    if(late){
      table(a,109,y+3,30,15);
      const side=G().read().minutes?.[i]||0;
      goods(a,109,y-12,i>>1,side+2);
      if(n%6<3)halo(a,119,y-33);
    }
  }
  const pickFloor=(x,y)=>{
    if(x<5||x>243||y<6||y>=168)return null;
    return 8-Math.floor((y-6)/18);
  };
  function cross(a,n,f){
    const {r,text:t,box:b}=a,s=G().read();
    r(0,0,248,171,ink);rope(a,104,0,168);rope(a,144,0,168);
    for(let j=0;j<9;j++){
      const y=6+18*(8-j),hot=j===f;
      for(const side of [0,1]){
        const i=j*2+side,x=side?149:7;
        const pal=theme[Math.min(i,15)];
        b(x,y,94,16,pal[1],ink,hot?gold:pal[3]);r(x+5,y+4,84,9,port);
        t(x+47,y+6,labels[i]||'SKY',hot?gold:ivory);
        if(s.minutes?.[i]!==undefined)halo(a,x+10,y+8);
        r(x+(side?91:0),y+1,3,14,hot?gold:brass);
      }
      b(109,y,30,16,hot?red:pine,port,hot?ivory:pool);
      t(124,y+5,j===8?'3':String(j+1),hot?gold:white);
      if(hot&&n%10<6)halo(a,114,y+8);
    }
  }
  function ledger(a,n,bits){
    const {r,e,box:b,text:t}=a;
    r(0,0,248,116,ink);b(7,6,234,105,earth,port,oat);
    for(let f=0;f<8;f++){
      const x=15+f*28;
      b(x,12,22,91,pine,port,brass);t(x+11,18,String(f+1),ivory);
      for(let j=0;j<3;j++){
        const y=38+j*25,idx=j===2?f+16:2*f+j,seen=G().lit(bits,idx);
        e(x+11,y,9,9,ink);e(x+11,y-1,8,8,seen?gold:navy);
        if(seen){
          e(x+11,y-1,6,6,amber);e(x+11,y-2,5,5,gold);t(x+11,y-5,'1',earth);
          if((n+idx)%15===0)halo(a,x+16,y-8);
        }else{r(x+8,y-6,7,1,blue);r(x+6,y-4,2,3,blue);}
      }
    }
  }
  function drawer(a,n,p){
    const {r,box:b}=a;
    floor(a,1,0,248,116);
    b(12,11,224,93,earth,port,brass);b(18,18,212,77,port,ink,cedar);
    for(let j=0;j<5;j++){
      const x=40+j*42,hot=j===p.which;
      b(x-20,20,40,72,hot?sea:earth,port,hot?gold:brass);
      if(j===4||p.bits.includes(j)){
        goods(a,x,66,p.f,j);if(hot)halo(a,x+2,32);else r(x-5,78,10,2,brass);
      }else for(let u=0;u<3;u++)r(x-9+u*7,51,2,3,port);
    }
    b(106,99,36,9,brass,ink,gold);r(117,103,14,3,port);
  }
  const labelsFor={
    cover:'An upright, Luna and Orla riding a freight platform over the roofs.',
    call:'A circled advertisement for an upright piano in the Saturday paper.',
    van:'Orla lets down the rails on the truck.',
    cross:'A brass directory of nine stops. The same stops are listed below.',
    ledger:'The penny slots on eight brass rails, three per landing.',
    drawer:'The familiar things in the drawer. Orla’s spare is at the right.',
    seam:'The two service gates nearly touch.',
    finish:'There’s a brass key on the other side of the rail.'
  };
  function label(kind,p){
    if(kind==='pair'||kind==='both')return G().name(p.f*2)+' and '+G().name(p.f*2+1)+' on either side of the lift.';
    if(kind==='threshold')return 'The upright on the rail at '+G().info(p.i)[0]+'.';
    if(kind==='friend'||kind==='aboard')return p.i===-1?'Orla, the driver.':G().name(p.i)+' at '+G().info(p.i)[0]+'.';
    if(kind==='companion')return P().looks[p.key][0]+' at the gate.';
    return labelsFor[kind]||'The service lift over the town.';
  }
  function card(a,n,kind,p){
    const {r}=a;
    if(kind==='cover')cover(a,n);
    if(kind==='call')news(a,n);
    if(kind==='van'){
      view(a,0);r(0,78,248,46,earth);r(0,86,248,2,brass);
      a.d.save();a.d.translate(-112,-21);truck(a);a.d.restore();
      table(a,43,110,64,17);if(p.gift)bag(a,43,93);else tool(a,42,91);
    }
    if(kind==='pair'||kind==='both')pair(a,n,p.f,kind==='both');
    if(['finish','threshold','aboard'].includes(kind))ledge(a,n,p.i<16?p.i:2*p.f,kind);
    if(kind==='friend')portrait(a,n,p.i,p.late);
    if(kind==='companion'){
      const i={small:1,five:2,eight:6,moss:9,campbell:13}[p.key];
      portrait(a,n,i,false,p.key);
    }
    if(kind==='drawer')drawer(a,n,p);
    if(kind==='ledger')ledger(a,n,p.bits);
    if(kind==='seam'){
      pair(a,n,p.f,false);
      const v=Math.round(16*Math.sin(n*.26));
      grille(a,-9+v,0,123,116);grille(a,127+v,0,130,116);
    }
    if(kind==='cross')cross(a,n,p.f);
  }
  return {room,mover,figure,label,card,pickFloor,view,skyline,goods,
    rope,grille,column,opening,glow,halo,pulley,piano,board,clock,table,desk,
    sheet,tool,bag,mug,meal,key,door,box,bench,fern,floor,labels,theme,notes,ledger};
})();
