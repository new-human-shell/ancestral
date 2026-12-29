/* Paint the square around the real compass bearings. The path back to
   arrivals is a covered arch, with the landscape visible through it. */
'use strict';
window.FarmJunction=(()=>{
  // left and right architecture, trim, garden, street surface
  const streets={
    austin:['porch','mercado','#287474','oak','dust'],
    boone:['college','lodge','#bf7132','fir','pool'],
    charlotte:['porch','lodge','#357c63','oak','field'],
    wilmington:['porch','porch','#3e86a0','oak','pool'],
    sandiego:['mission','lodge','#20837b','palm','pool'],
    escondido:['mission','mercado','#bf502c','palm','dust'],
    santabarbara:['mercado','mission','#287d81','palm','pool'],
    losangeles:['dome','deco','#337778','palm','dust'],
    seattle:['market','loft','#b3453e','fir','pool'],
    edmonton:['college','deco','#396591','fir','field'],
    waterloo:['college','loft','#bf8c28','oak','field'],
    newyork:['deco','brownstone','#406573','oak','stone'],
    london:['clock','brownstone','#ad3640','oak','stone'],
    paris:['mansard','cafe','#346d75','oak','stone'],
    changchun:['deco','lodge','#346978','fir','stone'],
    shanghai:['deco','gate','#b94736','willow','pool'],
    fujian:['market','court','#ab5436','palm','pool'],
    yunnan:['court','gate','#397956','willow','field'],
    beijing:['gate','court','#b43129','willow','stone'],
    hyderabad:['minaret','market','#257770','palm','dust']
  };
  const ink='#402637',dark='#663440',oak='#9c5238',sun='#ffca6d',milk='#fff1ba',navy='#26495e';
  const noise=FarmArt.noise;
  function square(a,c,t,legs,spawn){
    const {d,r,e,f,box,line,text,flowers,stamp,w,h}=a;
    const [left,right,trim,garden,street]=streets[c.id],{night,month}=t;
    const ice=['waterloo','edmonton','boone','changchun'].includes(c.id)&&(month>=10||month<3);
    const stone=street==='stone',pool=street==='pool';
    const horizon=FarmWalks.scene(c,t).canvas;
    const [cx,cy]=[spawn.x,spawn.y],blocks=[],pools=[];
    const wind=c.lon<0?-1:1,market=['seattle','beijing','hyderabad','escondido','paris'].includes(c.id);
    const doors=[{x:pool?55:stone?69:58,y:pool?104:111},
      {x:cx+wind*(market?12:pool?19:0),y:market?97:102},
      {x:w-(market?72:52),y:stone?101:111}];
    d.drawImage(horizon,0,0,280,84,0,0,w,94);
    const grass=ice?'#daece9':stone?'#9cbb72':street==='dust'?'#b7c755':'#8bc653';
    r(0,86,w,h-86,grass);
    for(let i=0;i<1300;i++){
      const x=noise(i,8)%w,y=86+noise(i,9)%(h-86);
      e(x,y,2+i%5,1+i%2,i%2?'#394f5714':'#f8ffab26');
      if(i%4===0){r(x,y-1,1,3,'#38634861');r(x-2,y,2,1,'#38634861');r(x+1,y-1,1,2,milk);}
    }
    // A pavement joins the shops. Roads share the same edges and cobbles,
    // including at bends and crossings. Keep the tile grid in world space.
    const paths=[];
    const streetY=stone?116:122;
    function lane(width,...pts){
      for(let j=1;j<pts.length;j++)paths.push([...pts[j-1],...pts[j],width]);
    }
    lane(stone?11:8,[-2,streetY],[w+2,streetY]);
    for(const {x,y} of doors)lane(9,[x,y-16],[x,streetY]);
    lane(9,[doors[1].x,streetY],[cx,streetY+13],[cx,cy]);
    for(const {dx,dy} of legs){
      const end=!dy?[dx>0?w+2:-2,cy]:dy<0?[cx+dx*(cy-streetY),streetY]:[cx+dx*(h-cy+5),h+5];
      lane(9,[cx,cy],end);
    }
    // Coastal paths follow the water. On city streets the kerb runs
    // past terraces instead, with cut-throughs behind the gardens.
    if(pool){
      for(const q of [-1,1])lane(6,[cx+q*88,streetY],[cx+q*100,164],[cx+q*100,230],[cx+q*119,284]);
    }else if(stone){
      for(const {x} of [doors[0],doors[2]])lane(7,[x,streetY],[x,284]);
    }else if(market)lane(7,[doors[0].x,streetY],[42,157],[42,202],[67,245],[67,h+2]);
    const gravel=ice?['#91aabd','#c5d4dd','#eff4ed']:stone?['#80665e','#c09374','#ecc5a4']:['#ad7948','#de9e59','#ffcf83'];
    const mask=new Uint8Array(w*h);
    for(const [x,y,u,v,size] of paths){
      const n=Math.max(Math.abs(x-u),Math.abs(y-v));
      for(let i=0;i<=n;i++){
        const a=Math.round(x+(u-x)*i/n),b=Math.round(y+(v-y)*i/n);
        for(let j=-size;j<=size;j++){
          const width=Math.round(Math.sqrt(size*size-j*j));
          for(let k=-width;k<=width;k++){
            if(a+k<0||a+k>=w||b+j>=h)continue;
            const d=(b+j)*w+a+k;
            mask[d]=Math.max(mask[d],Math.min(3,size+1-Math.round(Math.hypot(j,k))));
          }
        }
      }
    }
    for(let y=78;y<h;y++)for(let x=0;x<w;){
      const level=mask[y*w+x];
      if(!level){x++;continue;}
      let end=x+1;while(end<w&&level===mask[y*w+end])end++;
      r(x,y,end-x,1,gravel[level-1]);x=end;
    }
    for(let y=91;y<h;y+=5)for(let x=(y%2)*4;x<w-8;x+=9){
      if(mask[y*w+x+4]!==3)continue;
      const seed=noise(x,y);
      if(!stone&&y>streetY+10&&seed%3){
        r(x+1,y+1,1+seed%4,1,seed%2?'#af624549':'#fff7c986');continue;
      }
      r(x+1,y,7,4,seed%3?'#a1593f42':'#fbf7c386');
      r(x,y+1,8,2,'#f3bd9359');r(x+1,y,5,1,'#fff6deaa');r(x+2,y+3,6,1,'#662f2f47');
    }
    // Paving in the open centre has no pedestal or collision footprint.
    const paving=stone?24:17;
    for(let i=0;i<4;i++)e(cx,cy,paving-i,paving*.67-i,[gravel[0],milk,gravel[1],gravel[2]][i]);
    for(let row=-1;row<=1;row++)for(let col=-2;col<=2;col++){
      const x=cx+6*col,y=cy+5*row;
      if(Math.abs(row)+Math.abs(col)>2)continue;
      f([[x,y-2],[x+3,y],[x,y+2],[x-3,y]],(row+col)%2?milk:gravel[1]);
    }
    function tree(x,y){
      if(garden==='palm'){
        e(x,y,12,3,'#46623885');
        for(let j=0;j<30;j++){
          const u=x+Math.round(4*Math.sin(j/9));
          r(u-2,y-j,5,1,oak);r(u-2,y-j,j%4?1:4,1,'#db9452');
        }
        for(let i=-3;i<=3;i++)for(let j=0;j<14;j++){
          const u=x+i*j*.52,v=y-29-j*(2.3-Math.abs(i)*.43)+j*j*.10;
          r(u-2,v,4,5,'#1c6247');r(u-2,v,3,2,i%2?'#7fbb34':'#4c9d46');
          if(j%3)r(u-2,v,2,1,'#c2dc5e');
        }
        for(let i=-1;i<2;i++)e(x+i*3,y-27+i%2,2,2,oak);
      }else{
        stamp(garden==='fir'||ice?'pine':'tree',x,y,x%3);
        if(ice)for(let i=0;i<4;i++)e(x-1,y-39+i*8,3+2*i,2,'#ecfaff');
        if(garden==='willow')for(let j=-16;j<19;j+=3){
          const n=noise(j,x)%12;
          r(x+j,y-26,1,n+9,'#285c4b');r(x+j+1,y-28,1,n+9,'#9bc73f');
        }
      }
    }
    for(let x=-7;x<w+8;x+=24){
      if(Math.abs(x-doors[1].x)<38)continue;
      tree(x,89+noise(x,2)%7);
    }
    // The archway frames a glimpse of the skyline, not a third shop.
    const arch=['beijing','yunnan','fujian'].includes(c.id),pier=c.id==='hyderabad';
    d.save();d.translate(doors[1].x-150,doors[1].y-107);
    e(150,102,32,5,'#3e324448');
    for(const x of [125,175]){
      box(x-5,56,11,47,arch?'#b7342c':trim,ink,sun);
      r(x-3,65,2,33,sun);
      for(const y of [64,91,98])box(x-7,y,15,6,oak,ink,sun);
      if(arch||pier){e(x,50,7,7,ink);e(x,50,6,6,sun);r(x,38,1,8,ink);}
    }
    f([[116,64],[116,56],[150,43],[184,56],[184,64],[166,64],[150,55],[134,64]],ink);
    for(let i=0;i<3;i++)for(const dx of [-1,1])line(149,46+i*3,149+dx*32,58+i*2,i===1?trim:sun,2);
    for(const x of [137,163])line(x,63,x+(x<150?-9:9),77,oak,3);
    for(let y=96;y<108;y+=4){r(131, y,38,4,oak);r(131,y,38,2,milk);}
    for(const x of [119,181]){r(x,65,1,9,ink);box(x-3,73,7,10,arch?'#e94e30':sun,ink,milk);r(x-1,75,2,6,milk);}
    d.restore();
    const lamps=[],signs=[];
    // Keep the airport legible in the dark and recognizable without knowing
    // its three-letter code. Boone's entrance leads to the airport bus.
    function airportSign({x,y}){
      const v=y-51;
      box(x-26,v,53,14,navy,ink,sun);
      if(c.id==='boone')return text(x,v+5,'AIRPORT BUS',milk);
      text(x+7,v+5,'AIRPORT',milk);
      r(x-22,v+6,11,2,milk);r(x-11,v+7,1,1,milk);
      r(x-22,v+4,2,3,sun);r(x-22,v+8,2,2,sun);
      for(let i=0;i<4;i++)r(x-18+i,v+3+i,2,8-2*i,milk);
    }
    function clockFace({x,y},minutes,{rect:r,ellipse:e}){
      y-=80;
      e(x,y,8,8,ink);e(x,y,7,7,milk);
      for(const [angle,length] of [[minutes*Math.PI/360,4],[minutes*Math.PI/30,6]])
        for(let j=0;j<=length;j++)r(x+Math.sin(angle)*j,y-Math.cos(angle)*j,1,1,ink);
      r(x,y,1,1,oak);
    }
    function building(x,kind,name,variant){
      const shift=doors[variant?2:0].y-107;d.save();d.translate(0,shift);
      const tiled=['mission','mercado','gate','court'].includes(kind);
      const city=['loft','deco','brownstone','mansard','cafe','clock','college'].includes(kind);
      const oriental=kind==='gate'||kind==='court';
      const awning=['market','mercado','cafe'].includes(kind);
      const roof=oriental?'#376875':tiled?'#c1502b':city?'#415777':variant?'#396779':'#c04934';
      const wall=oriental?'#b2392a':tiled||kind==='dome'||kind==='minaret'?'#ffe2a1':
        ['cafe','mansard'].includes(kind)?'#f2c996':city?'#bd6a4c':variant?'#f4b767':'#ffdb88';
      const base=city?43:58;
      e(x,101,42,6,'#4024374f');
      if(kind==='porch'||kind==='lodge'){
        const image=FarmArt.stamp('cottage',variant+(kind==='lodge'?1:0));
        d.drawImage(image,x-46,27,92,82);
      }else{
        box(x-33,base,67,102-base,wall,ink,milk);
        for(let y=base+4;y<98;y+=4){
          r(x-32,y,65,1,'#7e393635');
          for(let j=0;j<7;j++)r(x-31+j*9+y%8,y-3,1,3,'#88454235');
        }
        r(x+27,base,5,101-base,'#71383a63');
        for(const i of [-32,-28,26,30])r(x+i,base+1,2,100-base,milk);
        if(city){
          for(const dx of [-21,-7,7,21]){
            box(x+dx-5,43,11,13,navy,ink,milk);
            r(x+dx-3,45,7,9,night?sun:'#77bfc9');r(x+dx,44,1,11,milk);r(x+dx-4,48,9,1,navy);
          }
          if(kind==='mansard'||kind==='cafe'){
            f([[x-37,42],[x-26,22],[x+26,22],[x+37,42]],ink);
            f([[x-34,41],[x-25,24],[x+25,24],[x+34,41]],roof);
            for(const dx of [-20,0,20]){box(x+dx-6,29,13,12,navy,ink,milk);r(x+dx-3,31,7,8,night?sun:'#87c5d0');}
            box(x+16,18,8,11,oak,ink,milk);
          }else{
            for(let i=0;i<3;i++)box(x-34+i*8,36-i*5,69-16*i,7,kind==='deco'?trim:wall,ink,sun);
            if(kind==='clock'){
              box(x-10,15,21,23,oak,ink,sun);
              f([[x-12,16],[x,2],[x+12,16]],navy);
            }
          }
        }else if(['minaret','dome'].includes(kind)){
          e(x,54,26,24,ink);e(x,54,24,22,trim);
          e(x-7,47,12,13,'#ffffff29');r(x-1,24,3,8,ink);r(x,24,1,6,sun);
          for(const dx of [-27,27]){
            if(kind==='minaret'){box(x+dx-5,34,11,29,wall,ink,sun);e(x+dx,34,6,5,trim);r(x+dx,24,1,6,ink);}
            else box(x+dx-6,46,13,14,milk,ink,sun);
          }
        }else{
          for(const y of (kind==='gate'?[42,58]:[58])){
            const edge=oriental?5:0;
            f([[x-41,y-edge],[x-26,y-18],[x+26,y-18],[x+41,y-edge],[x+34,y+3],[x-34,y+3]],ink);
            for(let i=0;i<5;i++){
              const n=24+i*3;
              r(x-n,y-16+i*3,n*2,3,roof);
              for(let j=-n;j<n;j+=5)r(x+j,y-16+i*3,1,3,'#ffda8366');
              r(x-n,y-14+i*3,n*2,1,'#29244370');
            }
            if(oriental)for(const dx of [-1,1])line(x+31*dx,y-1,x+42*dx,y-9,sun,2);
          }
        }
        for(const dx of [-19,19]){
          box(x+dx-7,74,15,18,navy,ink,milk);
          r(x+dx-5,76,11,12,night?sun:'#77bdca');
          r(x+dx-4,76,2,11,milk);r(x+dx,76,1,13,navy);r(x+dx-5,81,11,1,navy);
          box(x+dx-8,90,17,5,oak,ink,sun);flowers(x+dx-6,89,4);
        }
        if(awning)for(let j=0;j<12;j++)box(x-36+j*6,67,7,9,j%2?milk:trim,ink,sun);
        box(x-8,74,17,28,oak,ink,milk);box(x-5,77,11,12,night?sun:navy,ink,sun);r(x+4,93,2,2,sun);
      }
      for(const dx of [-19,19])lamps.push([x+dx,83+shift]);
      box(x-12,101,25,5,oak,ink,milk);
      const n=Math.max(22,3+Math.ceil(name.length*2+(name.match(/[MNW]/g)||[]).length));
      box(x-n,56,n*2+1,13,variant?trim:'#873930',ink,sun);
      if(variant)r(x-n+1,58,n*2-1,10,'#27152145');
      signs.push({x,y:60+shift,name});
      for(const dx of [-34,34])flowers(x+dx-6,101,4);
      d.restore();
    }
    building(doors[0].x,left,c.l,0);building(doors[2].x,right,c.r,1);
    function lamp(x,y){
      r(x-2,y-30,4,29,ink);r(x,y-29,1,26,sun);
      box(x-5,y-32,11,13,sun,ink,milk);r(x-2,y-29,4,8,milk);
      r(x-5,y-3,11,4,ink);r(x-1,y-35,3,4,ink);lamps.push([x,y-25]);
      blocks.push({key:'lamp',x:x-4,y:y-3,w:8,h:4});
    }
    function stall(x,y){
      e(x,y,24,4,'#45283f47');
      for(const i of [-18,16])box(x+i,y-33,4,34,oak,ink,sun);
      box(x-20,y-33,41,29,'#764338',ink);
      for(let i=0;i<7;i++)box(x-24+i*7,y-36,8,12,i%2?milk:trim,ink,sun);
      box(x-23,y-12,47,12,oak,ink,sun);
      for(let i=0;i<3;i++){
        box(x-21+14*i,y-10,14,9,'#cc8044',dark,sun);
        for(let j=0;j<5;j++)e(x-20+i*14+j*3,y-13-(j%2)*3,3,3,['#ec6742','#aade50',sun][i]);
      }
      blocks.push({key:'stall',x:x-23,y:y-13,w:46,h:14});
    }
    function seat(x,y){
      e(x,y,18,3,'#47343e50');
      for(const dx of [-14,11])box(x+dx,y-16,4,17,navy,ink);
      for(let i=0;i<3;i++)box(x-18,y-17+i*5,36,6,oak,ink,sun);
      blocks.push({key:'bench',x:x-18,y:y-10,w:36,h:11});
    }
    for(const side of [-1,1]){
      const west=side<0,edge=west?0:w,offset=v=>edge-v*side;
      const wet=pool&&!(legs.some(l=>l.dx===side&&!l.dy));
      if(wet){
        for(const [i,color] of ['#598344','#dfb261','#39607a','#4595ac','#66bbbe'].entries())
          e(edge,205,67-i*3,58-i*3,color);
        for(let j=0;j<31;j++)r(offset(noise(j,1)%40+6),176+noise(j,3)%55,5+j%7,1,'#fff1aa94');
        for(let j=0;j<6;j++){const u=offset(12+j*5);e(u,226+j,5,2,'#2b8156');r(u,223+j,2,3,j%2?milk:'#ffb5a2');}
        for(const [y,width,height] of [[156,40,98],[173,55,60],[191,64,28]])
          blocks.push({key:'water',x:west?0:w-width,y,w:width,h:height});
        pools.push(offset(23));
        for(let j=0;j<13;j++)box(offset(69)-3,150+j*9,7,10,oak,ink,sun);
        for(let j=0;j<5;j++)box(offset(69)-4,150+j*26,9,6,sun,dark,milk);
        tree(offset(23),157);
      }else{
        tree(offset(13),153);tree(offset(28),163);
        if(market)stall(offset(west?82:57),164);
        else if(stone)seat(offset(33),163);
        else {stamp('planter',offset(58),162);flowers(offset(58)-14,159,8);}
        if(stone)stall(offset(31),245);
        else {
          tree(offset(21),241);
          seat(offset(50),242);flowers(offset(41)-15,247,9);
        }
      }
      const x=offset(92);
      if(!market||!west)lamp(x,161);
      else lamp(offset(114),164);
      if(!pool){
        tree(offset(93),256);tree(offset(11),277);
        stamp('fence',offset(37),275);flowers(offset(33)-16,272,8);
      }
      for(const y of [140,221,260]){
        const u=offset(105);
        if(!mask[y*w+u])flowers(u-11,y,6);
      }
      for(let j=0;j<10;j++)flowers(offset(12+6*j)-4,134+j%3,2);
    }
    // A small patch of activity in the foreground, left clear where a road runs.
    if(!legs.some(l=>l.dy>0)){
      if(market)stall(cx,262);else seat(cx,253);
      for(const dx of [-33,33]){stamp('planter',cx+dx,258);flowers(cx+dx-6,251,4);}
    }
    for(const dx of [-1,1]){
      const x=cx+dx*35;
      if(!legs.some(l=>l.dy>0&&l.dx===dx))flowers(x-16,238,8);
    }
    if(night){
      r(0,73,w,h-73,'#24234d72');r(0,27,w,46,'#23234030');
      for(const [x,y] of lamps){e(x,y,13,12,'#ffc45031');e(x,y,7,7,'#ffd77045');r(x-1,y-2,3,5,milk);}
    }
    airportSign(doors[1]);
    for(const s of signs)text(s.x,s.y,s.name,milk);
    if(left==='clock')clockFace(doors[0],t.minutes,{rect:r,ellipse:e});
    function move(p,clock,now=t){
      if(left==='clock')clockFace(doors[0],now.minutes,p);
      for(const x of pools)for(let i=0;i<5;i++)
        p.rect(x+Math.round(9*Math.sin(i+clock)),180+i*7,i+2,1,night?'#9dbded':'#fff1bb');
      for(let i=0;i<9;i++){
        const x=(i*37+Math.floor(Math.sin(clock+i)*6))%w,y=207+Math.round(10*Math.cos(clock+i*2));
        if(Math.sin(clock*2+i)>.27)p.rect(x,y,2,1,night?'#fff591':'#fffce4');
      }
    };
    return {blocks,move,doors};
  }
  return {square};
})();
