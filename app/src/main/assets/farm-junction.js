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
    saltlake:['deco','lodge','#60659c','fir','stone'],
    pasadena:['mission','mercado','#e9734e','palm','dust'],
    woodstock:['clock','porch','#934638','oak','field'],
    rockyriver:['market','lodge','#247585','oak','pool'],
    chapel:['cafe','college','#4c91bc','oak','field'],
    greenville:['porch','college','#794c92','oak','field'],
    carlsbad:['mission','lodge','#c97046','palm','dust'],
    lajolla:['dome','deco','#20899a','palm','pool'],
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
    pyongyang:['deco','college','#bd343b','willow','stone'],
    seoul:['market','stadium','#984bb4','willow','pool'],
    hyderabad:['minaret','market','#257770','palm','dust']
  };
  const ink='#402637',dark='#663440',oak='#9c5238',sun='#ffca6d',milk='#fff1ba',navy='#26495e';
  const noise=FarmArt.noise;
  function square(a,c,t,layout){
    const {d,r,e,f,box,line,text,flowers,stamp,w,h}=a;
    const [left,right,trim,garden,street]=streets[c.id],{night,month}=t;
    const ice=['waterloo','edmonton','boone','changchun','pyongyang','rockyriver','saltlake'].includes(c.id)&&(month>=10||month<3);
    const stone=street==='stone',pool=street==='pool';
    // Only the skyline is copied from the airport path. Keep that path's
    // props out of this square's tool targets, even when coordinates overlap.
    const skyline=()=>FarmWalks.scene(c,t).canvas;
    const horizon=window.FarmMaterials?.collecting?
      FarmMaterials.region(FarmSoils.place('town-walk')).collect(skyline):skyline();
    const {spawn,airport,sites,slots,exits,streets:rows,avenues}=layout;
    const {x:cx,y:cy}=spawn,blocks=[],pools=[];
    const market=['seattle','beijing','hyderabad','escondido','paris'].includes(c.id);
    // Preserve each town's skyline at its original aspect ratio.
    const mid=Math.floor((w-280)/2);
    d.drawImage(horizon,0,0,280,84,mid,0,280,86);
    // Continue the sky on either side without stretching the entire
    // street into a skyline. Distant buildings break up the outer edges.
    for(const [src,x] of [[0,0],[279,mid+280]]){
      d.drawImage(horizon,src,0,1,84,x,0,mid,86);
      const rolling=['boone','escondido','santabarbara','fujian','yunnan','losangeles','sandiego','lajolla','carlsbad','woodstock','pasadena','saltlake'].includes(c.id);
      for(let j=0;j<mid;j++){
        const top=rolling?31+Math.round(10*Math.sin(j*.04)+5*Math.sin(j*.1)):44+Math.round(3*Math.sin(j*.1));
        r(x+j,top,1,86-top,night?'#263152':ice?'#95afb4':'#658e78');
        r(x+j,top+6,1,80-top,night?'#1c2947':ice?'#d7e9ed':'#507e56');
      }
      if(stone||['austin','waterloo','edmonton','losangeles','seattle','shanghai','hyderabad'].includes(c.id)){
        for(let j=0;j<mid;j+=16){
          const top=14+noise(j,x)%23,span=Math.min(15,mid-j);
          r(x+j,top,span,64-top,night?'#223250':'#527999');
          r(x+j,top,span,3,night?'#182039':'#456781');
          for(let k=3;k+2<span;k+=5)for(let b=top+6;b<56;b+=6)
            if(noise(k+j,b)%3)r(x+j+k,b,2,3,night?'#ffd877':'#9fc9d6');
        }
      }
    }
    const grass=ice?'#daece9':stone?'#9cbb72':street==='dust'?'#b7c755':'#8bc653';
    r(0,86,w,h-86,grass);
    for(let i=0;i<w*h/78;i++){
      const x=noise(i,8)%w,y=86+noise(i,9)%(h-86);
      e(x,y,2+i%5,1+i%2,i%2?'#394f5714':'#f8ffab26');
      if(i%4===0){r(x,y-1,1,3,'#38634861');r(x-2,y,2,1,'#38634861');r(x+1,y-1,1,2,milk);}
    }
    // A pavement joins the shops. Roads share the same edges and cobbles,
    // including at bends and crossings. Keep the tile grid in world space.
    const paths=[];
    const streetY=rows[0];
    function lane(width,...pts){
      for(let j=1;j<pts.length;j++)paths.push([...pts[j-1],...pts[j],width]);
    }
    // Blocks have a pavement along their fronts. Cross streets join both
    // ends, so the player can always walk around a corner to the next block.
    // Where two open plots meet the pavement gives way to a garden path.
    // A line of stepping stones is still walkable from end to end.
    const open=(u,v)=>slots.some(s=>s.u===u&&s.v===v),stones=[];
    for(const [j,y] of rows.entries()){
      for(let i=0;i<avenues.length-1;i++){
        if(y!==cy&&open(i,j-1)&&open(i,j)){
          stones.push([avenues[i],y,1,0]);
        }else lane(y===cy?12:j===0?5:8,[avenues[i],y],[avenues[i+1],y]);
      }
    }
    for(const [i,x] of avenues.entries()){
      for(let j=0;j<rows.length-1;j++){
        if(x!==cx&&open(i-1,j)&&open(i,j)){
          stones.push([x,rows[j],0,1]);
        }else lane(i===1||x===cx?9:6,[x,rows[j]],[x,rows[j+1]]);
      }
    }
    for(const [x,y,u,v] of stones){
      for(let j=3;j<140;j+=10){
        const sway=Math.round(3*Math.sin(j*.07));
        const sx=x+j*u+v*sway,sy=y+j*v+u*sway;
        e(sx,sy+1,u?3:5,u?5:3,'#739053');e(sx,sy,u?3:5,u?5:3,ice?'#b4d6dd':'#dabc7f');
        r(sx-3,sy-2,6,1,milk);
        if(j%30===3)flowers(sx+9,sy+6,2);
      }
    }
    for(const {x,y,v,kind} of sites){
      const doorX=kind==='jarrod'?x-21:x;
      lane(kind==='airport'?11:7,[doorX,y-7],[doorX,rows[v+1]]);
      if(kind==='walk')lane(7,[x,rows[v]],[x,y]);
      if(kind==='park'||kind==='water')lane(8,[x,y-43],[x,y]);
    }
    for(const {x,y,dx,dy} of exits){
      if(dy)lane(10,[x,dy<0?rows[0]:rows.at(-1)],[x,dy<0?81:h]);
      else lane(10,[dx<0?0:w,y],[dx<0?avenues[0]:avenues.at(-1),y]);
    }
    const gravel=ice?['#7996a9','#9bbccd','#b5ced9']:stone?['#80665e','#c09374','#ecc5a4']:['#ad7948','#de9e59','#ffcf83'];
    const mask=new Uint8Array(w*h);
    // The lanes are axis aligned. Paint three nested round-ended bands
    // from outside in, merging the crossings before drawing the cobbles.
    for(let level=1;level<=3;level++)for(const [x,y,u,v,size] of paths){
      const radius=size+1-level;
      const top=Math.min(y,v),bottom=Math.max(y,v),left=Math.min(x,u),right=Math.max(x,u);
      for(let row=Math.max(0,top-radius);row<=Math.min(h-1,bottom+radius);row++){
        const dy=Math.max(top-row,0,row-bottom);
        const reach=Math.round(Math.sqrt(radius*radius-dy*dy));
        mask.fill(level,row*w+Math.max(0,left-reach),row*w+Math.min(w,right+reach+1));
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
      const kind=garden==='fir'?'pine':'tree';
      if(garden!=='palm'||noise(x,y)%3||y<87)return FarmFieldArt.tree(a,FarmField.tree(c.id,x+':'+y),x,y,kind,ice);
      // Preserve a few of the planted palms on the older streets.
      if(window.FarmMaterials?.prop(kind,x,y,{block:'tree',w:32,h:45,label:'Palm'})===false)return;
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
    }
    for(let x=-7;x<w+8;x+=23){
      if(!exits.some(e=>e.dy<0&&Math.abs(e.x-x)<45))tree(x+noise(x,4)%6,79+noise(x,2)%8);
    }
    // The archway frames a glimpse of the skyline, not a third shop.
    const arch=['beijing','yunnan','fujian'].includes(c.id),pier=c.id==='hyderabad';
    d.save();d.translate(airport.x-150,airport.y-107);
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
      text(x+7,v+5,c.id==='pyongyang'?'비행장':'AIRPORT',milk);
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
    function building(x,y,kind,name,variant){
      const shift=y-107;d.save();d.translate(0,shift);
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
      const n=Math.max(22,3+Math.ceil(name.length*(c.id==='pyongyang'?5:2)+(name.match(/[MNW]/g)||[]).length));
      box(x-n,56,n*2+1,13,variant?trim:'#873930',ink,sun);
      if(variant)r(x-n+1,58,n*2-1,10,'#27152145');
      signs.push({x,y:60+shift,name});
      for(const dx of [-34,34])flowers(x+dx-6,101,4);
      d.restore();
    }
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
      if(window.FarmMaterials?.prop('bench',x,y,{block:'bench',w:36,h:18,label:'Park bench'})===false)return;
      e(x,y,18,3,'#47343e50');
      for(const dx of [-14,11])box(x+dx,y-16,4,17,navy,ink);
      for(let i=0;i<3;i++)box(x-18,y-17+i*5,36,6,oak,ink,sun);
      blocks.push({key:'bench',x:x-18,y:y-10,w:36,h:11});
    }
    function water(x,y){
      for(const [i,color] of ['#598344','#dfb261','#39607a','#4595ac','#66bbbe'].entries())
        e(x,y,47-i*2,27-i*2,color);
      for(let j=0;j<28;j++)r(x-27+noise(j,x)%50,y-14+noise(j,y)%28,3+j%4,1,'#fff1aa94');
      for(let j=0;j<4;j++){const u=x-24+j*4;e(u,y+j+5,4,2,'#2b8156');r(u,y+j+2,2,3,j%2?milk:'#ffb5a2');}
      for(const [dy,ww,hh] of [[-22,56,44],[-16,78,32],[-8,90,16]])
        blocks.push({key:'water',x:x-ww/2,y:y+dy,w:ww,h:hh});
      pools.push([x,y]);
    }
    function plaque(x,y,name,color){
      const half=Math.max(20,4+Math.ceil(name.length*(/[가-힣]/.test(name)?5:2)+(name.match(/[MNW]/g)||[]).length));
      box(x-half,y,2*half+1,13,color,ink,sun);
      signs.push({x,y:y+4,name});
    }
    function school({x,y,id,name}){
      const white='#fff5d9',brick='#b85f43',blue='#214571',glass=night?'#48637a':'#78b6c1';
      e(x,y-8,47,7,'#4024374f');
      const panes=(u,v,n,frame)=>{
        for(let i=0;i<n;i++){
          const left=x+u+i*9;
          box(left,y+v,10,14,navy,frame);
          r(left+1,y+v+2,8,7,glass);r(left+1,y+v+2,2,7,'#ffffff55');
          r(left+1,y+v+10,8,3,night?navy:'#4b8192');
        }
      };
      if(id==='winter-park'){
        // Brick piers, green sash, high front steps under a small pediment.
        box(x-43,y-53,87,44,brick,ink,'#f1a079');
        for(const v of [-47,-27])for(const u of [-38,12])panes(u,v,3,'#294b43');
        f([[x-47,y-52],[x-34,y-63],[x+34,y-63],[x+47,y-52]],ink);
        f([[x-44,y-53],[x-33,y-62],[x+33,y-62],[x+44,y-53]],'#a37961');
        box(x-12,y-52,25,32,brick,ink,'#f4ad7e');
        f([[x-15,y-52],[x,y-62],[x+15,y-52]],white);
        box(x-7,y-44,15,24,'#213d3e',ink,white);
        for(const u of [-5,1]){
          r(x+u,y-42,5,5,glass);r(x+u,y-35,5,8,night?navy:'#508585');r(x+u,y-27,1,2,sun);
        }
        for(let i=0;i<6;i++)box(x-8-i,y-21+3*i,17+2*i,3,'#ccafa1',dark,white);
      }else{
        const middle=id==='roland-grise';
        box(x-44,y-52,89,44,middle?'#a8563b':'#bf855d',ink,white);
        if(middle){
          box(x-36,y-58,11,49,brick,dark,'#e69267');
          for(const v of [-49,-27])panes(-13,v,6,white);
        }else{
          box(x-44,y-44,30,36,navy,ink);
          for(const v of [-50,-32])panes(-12,v,3,white);
          box(x-16,y-57,62,6,white,ink);
          for(let i=0;i<19;i++){
            const half=9-Math.floor(i*.4);
            for(const s of [-1,1]){
              r(x+28+s*half-3,y-44+i,7,1,white);r(x+28+s*half-2,y-44+i,5,1,blue);
            }
          }
        }
        box(x-45,y-55,91,5,white,ink);
        for(const u of [-41,-16,15])box(x+u,y-31,3,23,white,navy);
        box(x-47,y-34,middle?95:66,5,'#b6bec0',navy,white);
        box(x-9,y-29,19,22,navy,ink,white);panes(-9,-28,2,white);
        box(x-13,y-9,27,5,'#b6bec0',ink,white);
      }
      for(const u of [x-31,x+31]){
        e(u,y-10,11,5,'#31614a');e(u-2,y-13,8,4,'#699b49');flowers(u-6,y-10,4);
      }
      const signY=y-(id==='winter-park'?74:66);
      plaque(x,signY,name,id==='winter-park'?'#2d6350':id==='hoggard'?blue:'#793341');
    }
    function grove(x,y){
      for(const dx of [-34,-14,11,35]){
        const b=y-52+noise(x+dx,y)%21;
        tree(x+dx,b);
        blocks.push({key:'tree',x:x+dx-4,y:b-6,w:8,h:5});
      }
      for(let i=-2;i<=2;i++)flowers(x+i*19-9,y-13+noise(i,y)%14,4);
    }
    function boat(x,y,sail){
      e(x,y+2,15,2,'#24527173');
      f([[x-15,y-5],[x+14,y-5],[x+10,y+1],[x-10,y+1]],navy);
      r(x-14,y-5,28,2,'#fb8a48');
      if(sail){
        r(x-1,y-29,2,24,oak);
        f([[x+1,y-28],[x+1,y-8],[x+11,y-8]],milk);
        f([[x-2,y-23],[x-2,y-8],[x-12,y-8]],'#fff8ea');
        r(x+1,y-29,6,3,'#de4b3b');
      }else{
        box(x-11,y-11,22,7,milk,navy);
        for(let j=-8;j<9;j+=4)r(x+j,y-9,3,3,navy);
        box(x-6,y-17,4,7,oak,ink,sun);r(x-12,y-12,24,2,'#bd4139');
      }
    }
    // A stretch of river or coast between two banks, with a pier that
    // continues the path under the player's feet.
    function waterfront(x,y,id){
      const river=['food-riverwalk','london-river','paris-river','shanghai-bund'].includes(id);
      const port=id==='san-diego-city'||id==='fujian-coast';
      if(id==='duck-pond'){
        water(x,y-57);
        for(const dx of [-25,10,21]){
          const v=y-58+Math.round(dx/3);
          e(x+dx,v,5,3,milk);e(x+dx+3,v-3,3,3,'#397660');r(x+dx+5,v-3,3,2,sun);
        }
        return;
      }
      if(id==='yunnan-hills'){
        for(let j=0;j<7;j++){
          const u=x+Math.round(9*Math.sin(j)),v=y-84+j*8;
          for(const [i,col] of ['#376448','#7d9c31','#e3ce61','#86cac2'].entries())
            e(u,v-i,44-i*3,9-i,col);
        }
        blocks.push({key:'terraces',x:x-38,y:y-85,w:76,h:47});
        return;
      }
      for(let j=-56;j<=56;j++){
        const u=x+j,cap=Math.max(0,Math.abs(j)-44),rise=Math.round(4*Math.sin(j/19));
        const top=y-81+rise+cap,base=y-40+rise-cap;
        r(u,top-4,1,base-top+12,river?'#669040':'#ffc876');
        r(u,top-2,1,base-top+6,river?'#916248':'#ffe3a1');
        r(u,top,1,base-top,'#387295');
        r(u,top+4,1,base-top-6,river?'#438fac':'#389cbb');
        r(u,base-7,1,7,'#73c9bc');r(u,base,1,2,milk);
        if(j%4===0)r(u,top+8+noise(j,y)%(base-top-9),4,1,'#ffffeba9');
      }
      pools.push([x,y-53]);
      blocks.push({key:'shore',site:id,habitat:FarmBanks.coast[id]?.[0]||id,x:x-48,y:y-77,w:96,h:38});
      if(river){
        for(const dx of [-46,45])tree(x+dx,y-76);
        if(id==='london-river'||id==='paris-river'){
          const london=id==='london-river';
          line(x-49,y-77,x+47,y-77,navy,4);
          for(const dx of [-34,28]){
            const u=x+dx,top=y-(london?98:82);
            box(u-5,top,11,y-68-top,london?'#ceb791':'#e5bf8e',ink,milk);
            if(london)f([[u-6,top],[u,top-9],[u+6,top]],navy);
            else e(u,y-82,4,5,'#886744');
            for(let j=1;j<4;j++)r(u-5+j*3,top+2,1,4,navy);
          }
          if(london)for(let j=0;j<62;j++)r(x-34+j,y-96+13*Math.sin(j*Math.PI/62),1,2,navy);
        }
      }
      if(id==='campus-tide'){
        for(let j=0;j<6;j++)stamp('rock',x-37+j*14,y-59+noise(j,y)%10);
      }else{
        boat(x-24,y-49,!river);
        if(port||id==='shanghai-bund')boat(x+24,y-63,!port);
        else if(!river){
          tree(x+34,y-41);
          e(x-38,y-30,12,3,'#bd845664');r(x-39,y-50,2,21,ink);
          for(let j=-2;j<=2;j++)f([[x-38,y-55],[x-38+j*5-3,y-44],[x-38+j*5+3,y-44]],j%2?milk:'#ed6543');
        }
      }
      for(let j=0;j<7;j++)box(x-13,y-56+5*j,27,6,oak,ink,sun);
      for(const dx of [-16,12])for(let j=0;j<3;j++)box(x+dx,y-58+j*12,5,10,oak,ink,milk);
      if(river||port)for(const dx of [-1,1]){
        r(x+dx*31-15,y-36,32,4,oak);r(x+dx*31-15,y-36,32,1,sun);
        for(let j=0;j<4;j++)box(x+dx*(18+10*j)-2,y-39,5,9,oak,ink,milk);
      }
    }
    function residential(x,y,id){
      for(const side of [-1,1]){
        const u=x+side*32,v=y-(side<0?48:57);
        tree(u+side*12,v-5);
        const cottage=FarmArt.stamp('cottage',id==='cherokee-lane'?0:side+1);
        d.drawImage(cottage,u-22,v-40,44,40);
        r(u-4,v,8,10,'#f1c58f');
        for(let j=0;j<7;j++){
          const dx=x+side*(18+5*j);
          r(dx-2,v+4,5,2,oak);r(dx-1,v,3,9,milk);
        }
        flowers(u-6,v+9,4);
        blocks.push({key:'house',x:u-18,y:v-12,w:36,h:14});
      }
      r(x+12,y-52,2,14,oak);box(x+9,y-53,10,7,'#bb4635',ink,milk);
      r(x+17,y-57,1,9,navy);r(x+17,y-57,5,3,sun);
    }
    function arcade(x,y,id){
      const city=id==='london-city',beijing=id==='beijing-square';
      const campus=id==='campus-courtyard'||id==='campus-snow';
      const row=id==='food-row'||id==='iv-street'||id==='town';
      const red='#b64433',snow=ice?'#edf7fd':milk;
      for(const side of [-1,1]){
        const u=x+side*33,v=y-47,top=v-(row?23:city&&side>0?40:campus?33:29);
        const wall=beijing?red:campus?'#e1b98d':side<0?'#b4573c':'#cf9047';
        e(u,v+1,22,3,'#46352955');
        if(city&&side<0){
          e(u,v-31,14,17,navy);e(u,v-31,12,15,'#679b92');
          box(u-3,v-53,7,8,oak,ink,milk);r(u,v-60,1,9,ink);r(u-2,v-58,5,1,ink);
        }
        box(u-17,top,35,v-top,wall,ink,snow);
        if(beijing||campus){
          f([[u-22,top+1],[u-12,top-10],[u+12,top-10],[u+22,top+1]],beijing?'#d37822':navy);
          r(u-21,top,43,3,snow);
          if(beijing){r(u,top-22,1,12,ink);r(u+1,top-22,11,6,'#f32c22');}
          for(let j=-12;j<=12;j+=8)box(u+j-2,top+3,5,v-top-3,snow,oak);
        }else{
          if(!city||side>0)box(u-19,top-3,39,5,navy,ink,sun);
          for(let b=top+4;b<v-6;b+=10)for(let j=-12;j<=12;j+=8)
            box(u+j-2,b,6,7,night?sun:'#76c1c9',navy,milk);
          if(row)for(let j=0;j<8;j++)box(u-16+j*4,v-16,5,7,j%2?milk:trim,ink);
          if(city&&side>0){
            for(let j=0;j<3;j++)box(u-12+j*4,top-6-j*4,25-8*j,5,navy,ink,sun);
            r(u,top-22,1,10,navy);
          }
        }
        blocks.push({key:'arcade',x:u-17,y:v-17,w:34,h:18});
        flowers(u-7,v+4,5);
      }
      if(id==='food-downtown'||id==='town'){
        box(x-17,y-76,35,7,oak,ink,milk);
        for(let j=-14;j<=14;j+=4)r(x+j,y-74,2,2,sun);
        e(x,y-75,7,7,ink);e(x,y-75,6,6,milk);r(x,y-79,1,5,ink);r(x,y-75,4,1,ink);
      }
      if(row)for(let i=0;i<4;i++)r(x-6,y-54+i*4,13,2,milk);
    }
    function pavilion(x,y){
      e(x,y+2,26,5,'#34533f65');
      for(const dx of [-18,-10,10,18])box(x+dx-2,y-22,5,25,'#bc3531',ink,sun);
      for(let j=0;j<2;j++){
        const b=y-20-j*12,n=28-j*7;
        f([[x-n,b-6],[x-n+6,b-4],[x,b-16],[x+n-6,b-4],[x+n,b-6],[x+n-6,b+1],[x-n+6,b+1]],navy);
        r(x-n+4,b-2,n*2-7,2,sun);r(x-n+6,b+1,n*2-11,3,'#963331');
      }
      r(x-1,y-50,3,9,ink);e(x,y-49,2,3,sun);box(x-23,y,47,5,oak,ink,milk);
      blocks.push({key:'pavilion',x:x-23,y:y-11,w:46,h:16});
    }
    function parkGate(x,y,id){
      if(id==='yunnan-stone'){
        for(let j=-3;j<=3;j++){
          const u=x+14*j,v=y-45,b=v-29-noise(j,2)%29;
          if(window.FarmMaterials?.prop('limestone',u,v,{block:'rocks',w:15,h:v-b,size:1.6,label:'Spire'})===false)continue;
          const left=Math.max(x-47,u-7),right=Math.min(x+47,u+7);
          blocks.push({key:'rocks',x:left,y:y-72,w:right-left,h:28});
          f([[u-11,v],[u-6,b+12],[u+2,b],[u+9,b+23],[u+9,v]],navy);
          f([[u-9,v],[u-5,b+12],[u+1,b+3],[u+3,v]],'#a9c0b7');
          r(u-4,b+14,2,17,milk);flowers(u-5,v,4);
        }
      }else if(id==='iv-labyrinth'){
        for(let j=0;j<5;j++){
          e(x,y-62,50-9*j,28-j*5,'#4a6c40');e(x,y-62,47-9*j,26-j*5,'#eec17d');
          r(x+(j%2?-8:5),y-62,4,29-j*5,'#eec17d');
        }
        blocks.push({key:'hedge',x:x-43,y:y-77,w:86,h:29});
      }else if(id==='beijing-park'||id==='shanghai-garden'){
        for(const dx of [-38,38])tree(x+dx,y-47);
        pavilion(x,y-44);
      }else if(id==='san-diego-zoo'||id==='safari-park'){
        for(const dx of [-37,32])tree(x+dx,y-47);
        // A giraffe reaching up into the palms above the rail.
        for(const dx of [-11,-6,6,11]){
          r(x+dx-2,y-61,4,20,'#bb7125');r(x+dx-2,y-43,4,4,ink);
        }
        e(x,y-64,15,8,oak);e(x,y-65,14,6,sun);
        line(x+9,y-69,x+15,y-92,oak,7);line(x+10,y-69,x+16,y-92,sun,5);
        for(let j=0;j<6;j++)e(x-9+j*4,y-66+j%2*3,2,2,oak);
        for(let j=0;j<4;j++)r(x+13+j,y-74-j*4,3,2,oak);
        r(x+16,y-97,2,6,ink);r(x+20,y-97,2,6,ink);
        e(x+21,y-90,9,5,oak);e(x+21,y-91,8,4,sun);r(x+20,y-93,2,2,ink);
        r(x+24,y-90,5,2,oak);stamp('fence',x,y-37);
        blocks.push({key:'rail',x:x-22,y:y-64,w:44,h:28});
      }else{
        grove(x,y-8);stamp('fence',x-31,y-21);stamp('fence',x+31,y-21);
      }
    }
    // South 17th Street. A recessed glass entrance, two brick wings and
    // the blue H above the tower keep the front door visible at map scale.
    function hospital(x,y){
      d.save();d.translate(x,y);
      const stone='#e0b28f',brick='#b96550',shade='#824456',glass='#3f92aa';
      e(1,-7,56,8,'#34434566');
      // Roof plant, radio mast and the upper floors of the inpatient tower.
      box(-21,-85,25,9,'#9ca8a6',ink,milk);
      for(let u=-18;u<1;u+=3)r(u,-82,2,3,navy);
      box(11,-82,12,5,stone,ink,milk);
      r(18,-92,1,11,ink);r(15,-89,7,1,ink);r(17,-94,3,3,'#e84945');
      box(-33,-78,67,58,brick,ink,milk);
      r(-32,-73,3,42,stone);r(28,-73,5,41,shade);
      box(-35,-79,71,6,stone,ink,milk);
      function windowRow(u,v,n){
        r(u-1,v-1,n*8+1,9,shade);
        for(let i=0;i<n;i++){
          const lit=night&&noise(u+i,v)%3!==0,dx=u+i*8;
          r(dx,v,7,7,navy);r(dx+1,v+1,5,5,lit?sun:night?'#27557a':glass);
          r(dx+1,v+1,5,1,lit?milk:'#92d4d4');
          r(dx+2,v+2,1,3,lit?'#ef924f':'#67c5cf');
          r(dx+3,v+1,1,5,navy);
        }
        r(u-1,v+7,n*8+1,1,stone);
      }
      for(const v of [-70,-59,-48])windowRow(-27,v,7);
      // A projecting blue-glass stairwell and its illuminated wayfinding sign.
      box(-10,-82,21,48,navy,ink,milk);
      for(let v=-60;v<-36;v+=6){
        r(-8,v,17,5,glass);r(-7,v,3,5,'#95e1df');r(4,v,2,5,'#76c7d6');r(0,v,1,5,navy);
      }
      box(-11,-82,23,21,'#206b9b',ink,'#a4e4fa');
      box(-9,-80,19,17,'#265999',milk);
      for(const u of [-6,3])r(u,-77,4,11,'#fffef0');
      r(-3,-73,7,3,'#fffef0');
      for(const u of [-52,23]){
        box(u,-54,30,44,brick,ink,milk);
        box(u-1,-56,32,5,stone,ink,milk);
        r(u+25,-51,4,40,shade);
        for(const v of [-48,-37,-26])windowRow(u+3,v,3);
        r(u+1,-17,28,6,stone);
      }
      // Portico, automatic doors, lamps and two planters.
      box(-24,-32,49,26,navy,ink);
      for(let u=-18;u<18;u+=9){
        r(u,-21,8,13,night?'#f0b263':glass);
        r(u+1,-19,2,9,night?milk:'#92e1df');
        r(u,-15,8,1,milk);
      }
      r(-12,-7,25,2,'#e8c299');r(-13,-5,27,2,'#997370');
      for(const side of [-1,1]){
        box(side*21-2,-23,5,17,stone,ink,milk);
        r(side*21-1,-21,1,13,milk);
        r(side*15-2,-23,5,2,'#fffad3');
        lamps.push([x+side*15,y-22]);
        const u=side*30;
        box(u-5,-10,11,5,brick,ink,milk);
        e(u,-13,6,4,'#1a6048');e(u-1,-15,4,3,'#65a548');
        for(const dx of [-3,0,3])r(u+dx,-14+dx%2,2,2,dx?milk:sun);
      }
      box(-47,-38,95,16,'#ede2c4',ink,milk);
      box(-45,-36,91,12,'#52345e',ink,'#915e91');
      signs.push({x,y:y-33,name:'NEW HANOVER HOSPITAL'});
      r(-1,-21,2,13,navy);r(-3,-14,1,3,milk);r(2,-14,1,3,milk);
      // Ambulance at the curb with a pair of rooftop beacons.
      e(-41,-5,17,3,'#34533f88');
      box(-56,-23,21,17,'#f4f6e6',ink,'#fff');
      f([[-36,-20],[-30,-20],[-26,-15],[-24,-14],[-24,-6],[-36,-6]],ink);
      f([[-35,-19],[-31,-19],[-27,-14],[-25,-13],[-25,-7],[-35,-7]],milk);
      r(-55,-12,30,3,'#d54139');r(-51,-20,10,6,navy);
      r(-50,-19,8,2,glass);r(-46,-20,1,6,milk);
      r(-34,-18,4,5,navy);r(-30,-15,2,2,glass);
      r(-37,-22,2,14,ink);r(-26,-12,2,2,sun);
      for(const u of [-51,-31]){e(u,-7,3,3,ink);e(u,-7,1,1,milk);}
      box(-45,-26,9,4,'#387acc',ink);r(-43,-25,3,2,'#fc5852');
      d.restore();
    }
    const clocks=[];
    let stadium;
    for(const [i,site] of sites.entries()){
      const {x,y,name}=site;
      const kind=site.kind==='left'?left:site.kind==='right'?right:site.kind;
      if(kind==='airport')continue;
      if(site.id==='pyongyang-palace'){
        d.save();d.translate(x,y-14);d.scale(.34,.48);
        FarmPyongyangArt.palace(a,0,0,FarmDogs.day(t));d.restore();
        plaque(x,y-11,name,navy);continue;
      }
      if(kind==='hospital'){hospital(x,y);continue;}
      if(kind==='stadium'){stadium=site;continue;}
      if(kind==='teeter'){FarmLongLeaf.front(a,x,y,t);continue;}
      if(kind==='school'){school(site);continue;}
      if(kind==='jarrod'||kind==='parents'){
        const draw=kind==='jarrod'?window.FarmJarrod?.cottage:window.FarmNeighborsArt?.parents;
        if(draw){draw(a,x,y,t);plaque(x,y+3,name,navy);continue;}
      }
      if(['walk','park','water'].includes(kind)){
        // Streets and waterfronts look like outdoor paths, not shops that
        // mysteriously contain an entire district behind a door.
        const id=site.id;
        if(kind==='water')waterfront(x,y,id);
        else if(kind==='park')parkGate(x,y,id);
        else if(['family-nc','iv-abrego','cherokee-lane'].includes(id))residential(x,y,id);
        else if(id==='hyderabad-fish'){
          if(name==='FISH BUILDING'){
            const v=y-63;
            f([[x-24,v],[x-47,v-19],[x-44,v],[x-47,v+19]],navy);
            f([[x-19,v],[x-43,v-14],[x-41,v],[x-43,v+14]],'#73bcbd');
            f([[x-16,v-15],[x-3,v-29],[x+16,v-11]],navy);
            e(x+6,v,35,18,navy);e(x+6,v,33,16,'#9bc7bf');
            for(let j=-5;j<4;j++)for(let k=0;k<2;k++)box(x+j*4,v-7+k*9,4,5,navy,'#d4f6e5');
            e(x+28,v-3,5,5,milk);e(x+29,v-3,3,3,ink);r(x+33,v+5,8,2,navy);
            blocks.push({key:'fish',x:x-29,y:v-7,w:65,h:25});
          }else{tree(x-33,y-53);seat(x+32,y-49);}
        }else arcade(x,y,id);
        if(kind==='walk'&&!['family-nc','iv-abrego','cherokee-lane'].includes(id)){
          for(const u of [x-43,x+43])lamp(u,y-5);
        }else for(const u of [x-40,x+40])flowers(u-5,y-10,5);
        plaque(x,y-30,name,navy);
        for(let k=0;k<2;k++)for(let j=0;j<5;j++)for(const side of [-1,1])
          r(x+side*j,y-8+k*5+j,2,2,milk);
      }else{
        building(x,y,kind,name,site.kind==='right'?1:site.kind==='left'?0:i%2);
        if(kind==='clock')clocks.push(site);
      }
    }
    function picnic(x,y){
      const u=x-11,v=y-30;
      tree(x+31,y-41);tree(x-37,y-57);
      e(u,v,30,12,'#24452d42');
      for(let j=0;j<5;j++)for(let i=0;i<8;i++)
        r(u-24+i*6,v-11+j*4,6,4,(i+j)%2?'#cf4e3c':'#fff3d2');
      box(u-17,v-9,14,10,oak,ink,sun);e(u-10,v-11,6,4,sun);r(u-13,v-12,7,2,milk);
      for(let j=0;j<2;j++){
        e(u+5+j*10,v-4+j*6,4,3,milk);e(u+5+j*10,v-4+j*6,2,2,'#eb7147');
      }
      flowers(x+25,y-6,5);
      blocks.push({key:'tree',x:x+27,y:y-46,w:8,h:5});
    }
    function flowerBeds(x,y){
      if(ice){
        tree(x-30,y-47);tree(x+32,y-43);
        const v=y-35;
        e(x,v+3,25,5,'#7faabd');
        for(const [dy,rad] of [[-8,12],[-23,10],[-37,8]]){
          e(x,v+dy,rad+1,rad+1,'#769eb2');e(x,v+dy,rad,rad,'#f8ffff');
        }
        for(const side of [-1,1]){
          line(x+side*9,v-22,x+side*21,v-27,oak,2);
          r(x+side*3-1,v-39,2,2,ink);
        }
        r(x-9,v-45,19,3,navy);r(x-6,v-54,13,10,navy);r(x-6,v-48,13,2,'#df4631');
        r(x,v-36,6,2,'#ff7d31');r(x-9,v-31,18,3,'#d43a31');r(x+4,v-30,3,9,'#d43a31');
        for(let j=0;j<3;j++)r(x-1,v-24+6*j,2,2,ink);
        blocks.push({key:'snowman',x:x-12,y:v-16,w:24,h:21});
        return;
      }
      for(const side of [-1,1])for(const j of [0,1]){
        const u=x+side*26,v=y-16-j*32;
        for(const [i,col] of ['#376442','#78af3b','#bdd742','#864d31'].entries())e(u,v-i,22-2*i,13-i,col);
        for(let k=-2;k<=2;k++){
          const a=u+k*6,b=v+2-noise(k,u)%5;
          r(a,b-6,2,8,'#65ae43');e(a,b-8,2,3,j===1?'#ffe57d':'#f2736d');r(a,b-10,1,2,milk);
        }
        blocks.push({key:'flowers',x:u-19,y:v-10,w:38,h:19});
      }
    }
    function winterRink(x,y){
      const v=y-42;
      for(const [i,color] of ['#6294a9','#e5fbff','#8ebcce','#beddec'].entries())e(x,v,50-i*2,31-i*2,color);
      for(let j=0;j<18;j++)r(x-31+noise(j,y)%58,v-17+noise(j,x)%35,6,1,'#f0fcff');
      e(x,v,11,8,'#b25550');e(x,v,10,7,'#d8f6fb');
      r(x,v-24,1,49,'#be564e');
      for(const u of [x-38,x+38]){
        box(u-4,v-9,8,17,'#f3fafc','#ba4646');r(u-1,v-8,2,14,'#abcfd8');
      }
      blocks.push({key:'ice',x:x-39,y:v-21,w:78,h:43});
    }
    function terrace(x,y){
      const paris=c.id==='paris';
      for(const side of [-1,1]){
        const u=x+side*25,v=y-(side>0?52:19);
        if(window.FarmMaterials?.prop('table',u,v,{block:'table',w:43,h:18,label:'Café table'})===false)continue;
        e(u,v,20,6,'#38624366');r(u-2,v-10,4,9,ink);
        e(u,v-10,14,7,oak);e(u,v-12,14,6,milk);
        for(const dx of [-18,18])box(u+dx-3,v-11,7,9,oak,ink,sun);
        if(side>0||paris){
          r(u-1,v-33,2,23,ink);
          for(let i=-3;i<=3;i++)f([[u,v-39],[u+i*5-3,v-23],[u+i*5+3,v-23]],i%2?milk:trim);
        }
        e(u+6,v-11,3,2,navy);r(u+4,v-16,4,4,milk);
        blocks.push({key:'table',x:u-19,y:v-12,w:38,h:13});
      }
      tree(x-32,y-55);flowers(x+28,y-5,6);
    }
    function squareGarden(x,y){
      tree(x-40,y-50);tree(x+37,y-41);
      if(arch||c.id==='shanghai'||c.id==='changchun')pavilion(x,y-30);
      else if(c.id==='london'){
        // Cast-iron telephone kiosk with the illuminated crown.
        const u=x-13,v=y-74;
        e(x,y-18,22,4,'#38293644');
        box(u,v,26,57,'#bd2734',ink,'#ef6345');e(x,v,13,5,'#b73431');
        box(u+2,v,22,8,milk,ink);r(u+7,v+3,12,2,ink);
        for(let j=0;j<6;j++)for(let k=0;k<3;k++)box(u+3+k*7,v+9+j*7,6,6,night?sun:'#5b94aa',dark);
        box(u-2,v+54,30,5,'#8e2631',ink);
        blocks.push({key:'kiosk',x:u,y:v+32,w:26,h:26});
      }else if(window.FarmMaterials?.prop('marble',x,y-29,{block:'fountain',w:58,h:45,size:1.8,label:'Fountain'})!==false){
        const v=y-44;
        for(const [j,col] of ['#706265','#ffe0aa','#4691a7','#7bc9cc'].entries())e(x,v,29-j*3,15-j*2,col);
        box(x-5,v-18,11,20,'#ecc390',ink,milk);e(x,v-17,14,5,'#9d7358');e(x,v-19,14,5,milk);
        for(let k=-2;k<3;k++)line(x,v-29,x+5*k,v-20,'#6ec7d4',2);
        blocks.push({key:'fountain',x:x-28,y:v-14,w:56,h:28});
      }
      if(c.id!=='london')seat(x,y-3);
    }
    // Rotate the landmarks in each park by city. Sparse districts have
    // distinct walks rather than rows of the same market stall or pond.
    const offset=noise(c.id.charCodeAt(0),c.id.length)%9;
    // On full blocks the freshwater pool fits in the lawn south of the last road.
    const available=['fresh','salt','tidal'].filter(k=>FarmFish.list(c.id,k).length&&
      (k==='fresh'||!blocks.some(b=>b.habitat===k)));
    const sitesByWater=slots.concat([{x:103,y:h+3},{x:241,y:h+3},{x:517,y:h+3}]);
    const samples=FarmField.all(c.id).rocks;
    for(const [i,kind] of available.entries()){
      const {x,y}=sitesByWater[i];
      if(kind==='fresh')water(x,y-49);
      else waterfront(x,y,kind);
      if(i)continue;
      const row=y-17;
      samples.forEach((local,j)=>{
        const u=x+Math.round((j-(samples.length-1)/2)*21);
        FarmFieldArt.rock(a,blocks,local,u,row);
      });
    }
    for(const [i,{x,y}] of slots.entries()){
      if(i<available.length)continue;
      const mode=(i+offset)%9;
      if(mode===0){
        if(ice)winterRink(x,y);
        else if(pool){water(x,y-49);seat(x-14,y-4);}
        else picnic(x,y);
      }else if(mode===1&&market){
        for(const k of [-1,1])stall(x+k*29,y-34);
        for(const k of [-1,1])stamp('planter',x+k*48,y-5);
      }else if(mode===2)squareGarden(x,y);
      else if(mode===3)flowerBeds(x,y);
      else if(mode===5&&!ice)terrace(x,y);
      else if(mode===6&&!ice)picnic(x,y);
      else if(mode===7){
        const top=y-36;
        for(let j=0;j<5;j++){
          const u=x-36+j*18,v=top+Math.round(14*Math.sin(j*1.8));
          if(j%2){tree(u,v);blocks.push({key:'tree',x:u-4,y:v-5,w:8,h:6});}
          else {stamp('rock',u,v);flowers(u-9,v+6,5);}
        }
      }else{
        grove(x,y);
        if(mode!==4)seat(x,y);
      }
    }
    for(const [j,y] of rows.entries()){
      if(!j)continue;
      for(const [i,x] of avenues.entries()){
        if((i+j)%3===0)lamp(x+(i? -16:16),y-17);
        else flowers(x+(i?-32:12),y-15,5);
      }
    }
    if(night){
      r(0,73,w,h-73,'#24234d72');r(0,27,w,46,'#23234030');
      if(t.christmas)for(const {kind,x,y} of sites)if(kind==='parents')FarmWilmingtonLights.street(a,x,y);
      for(const [x,y] of lamps){e(x,y,13,12,'#ffc45031');e(x,y,7,7,'#ffd77045');r(x-1,y-2,3,5,milk);}
    }
    // Keep the floodlights and marquee bright after the night tint.
    if(stadium)FarmSeoul.exterior(a,stadium.x,stadium.y,{night});
    airportSign(airport);
    if(c.id==='pyongyang'){
      // The arrival fork is just out of sight of both doorways on a phone.
      const x=cx+50,y=cy+16;
      e(x,y+35,9,2,'#30293a66');box(x-2,y,5,35,oak,ink,sun);
      box(x-33,y,67,15,navy,ink,sun);text(x-6,y+5,'만수대',milk);
      box(x-33,y+14,67,15,trim,ink,sun);text(x-6,y+19,'김일성광장',milk);
      for(let j=0;j<5;j++){
        r(x+28-j,y+7-j,1,1+2*j,sun);
        r(x+24-j,y+24-j,1+2*j,1,sun);
      }
    }
    // Only the end of each intercity road bears a name. The small cardinal
    // tab is part of the edge marker, far away from the airport entrance.
    for(const {x,y,dx,dy,abbr,to} of exits){
      const u=dy?x:dx<0?39:w-39,v=y-29;
      plaque(u,v,c.id==='pyongyang'?'압록강':to.name.toUpperCase(),'#76402b');
      box(u-9,v-10,19,11,navy,ink,sun);text(u,v-7,c.id==='pyongyang'?'북':abbr,milk);
      for(let k=0;k<5;k++)for(const s of [-1,1]){
        const ux=dx||0,uy=dy||0;
        r(x+ux*(5-k)-s*k*uy,y+uy*(5-k)+s*k*ux,2,2,navy);
      }
    }
    for(const s of signs)text(s.x,s.y,s.name,milk);
    for(const site of clocks)clockFace(site,t.minutes,{rect:r,ellipse:e});
    function move(p,clock,now=t){
      for(const site of clocks)clockFace(site,now.minutes,p);
      for(const [x,y] of pools)for(let i=0;i<4;i++)
        p.rect(x+10+Math.round(9*Math.sin(i+clock)),y-12+i*7,i+2,1,night?'#9dbded':'#fff1bb');
      for(let i=0;i<9;i++){
        const x=(i*37+Math.floor(Math.sin(clock+i)*6))%w,y=207+Math.round(10*Math.cos(clock+i*2));
        if(Math.sin(clock*2+i)>.27)p.rect(x,y,2,1,night?'#fff591':'#fffce4');
      }
    };
    return {blocks,move};
  }
  return {square};
})();
