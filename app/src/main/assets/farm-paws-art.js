/* Low enough to see the mattress ticking. Furniture and the view outside
   the window are painted once. The cat's spine, paws, face, tail and shadow
   are posed in local coordinates at the current step of the simulation. */
'use strict';
window.FarmPawsArt=(()=>{
  const ink='#2e2135',night='#242542',indigo='#403c68',purple='#653e6b',violet='#966596',
    lilac='#cd91b0',wood='#995044',oak='#703948',sienna='#b36146',ginger='#eb833f',
    butter='#ffbd5c',gold='#ffdb73',peach='#f4b581',rose='#bb3f60',pink='#f17c77',
    tea='#fcdaad',ivory='#fff7da',ocean='#25476b',blue='#4484a3',aqua='#8cd1ce',
    pine='#225257',leaf='#487d64',green='#9cc979';
  const tau=2*Math.PI,rnd=Math.round,sin=Math.sin,cos=Math.cos,clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const band=(x,n,v=0)=>FarmArt.noise(x,n,v);
  const palettes={
    teal:[ocean,'#32626c','#36757b','#98bf9e',pine],
    apricot:[oak,'#aa6458','#c5775e','#ffc57a','#884847'],
    claret:['#452b4d','#773b53','#8d465b','#d87970','#532943'],
    violet:[indigo,'#54497a','#655289','#bb85aa','#443062'],
    blue:[ocean,'#4a74a1','#5a83ab','#b1cfce','#345276'],
    shadow:['#17162c',night,'#302a4b','#50406a','#17162c'],
    sun:[wood,'#af655a','#c97868',peach,oak]
  };
  const cycle=[rose,blue,ginger,leaf,purple,green,lilac];
  function paw(a,x,y,c,scale=1){
    const {r,e}=a,s=scale;
    e(x,y,3*s,2*s,c);
    for(const [u,v] of [[-4,-2],[-1,-4],[2,-4],[4,-2]])r(x+u*s,y+v*s,2*s,2*s,c);
  }
  function cat(a,s,still=false){
    const {r,e,f,line,d}=a;
    const time=still?0:s.t;
    const air=s.feet==null,speed=Math.min(1,Math.abs(s.vx)/124),p=(s.pace%1)*tau;
    const stillFor=s.idle%14;
    const how=s.action;
    const sit=stillFor>3.1&&stillFor<8&&!still||how==='sit';
    const sleeping=how==='sleep'||!still&&stillFor>=8&&stillFor<12;
    const bat=how==='bat'||how==='purr';
    const stretch=!still&&stillFor>=12&&!air&&speed<.1;
    const impact=still?0:Math.sin(Math.PI*Math.min(1,s.land/.2));
    const lift=air?clamp(-s.vy/260,-1,1):0,bounce=air?0:sin(p*2-.4)*1.3*speed;
    const crouch=s.duck?5:stretch?3:0;
    const waist=rnd(-10+bounce+impact*4+crouch*.4+(sit?2:0));
    const rumpX=-6-rnd(air?2:speed);
    const rump=waist+rnd(lift*3-(stretch?4:0));
    const chestX=4+(air?2:0)-(sit?2:0);
    const chest=waist-rnd(lift*4)+(stretch?3:0)-(sit?4:0);
    const headX=chestX+4+(stretch?4:0)+rnd(air?1:speed)-(sit?3:0);
    const blink=stillFor>0&&stillFor%3.3>3.12||impact>.85||how==='purr'||sleeping;
    const headY=chest-6+rnd(lift*-1)+(sit?-1:0)+(s.duck?2:0)+(how==='purr'?-2:0);
    d.save();d.translate(rnd(s.x),rnd(s.y));d.scale(s.dir,1);
    function tail(x,y){
      let k=x,b=y;
      const nodes=[];
      const swish=sin(time*3.25),height=air?8:14;
      for(let i=1;i<=14;i++){
        const j=i/14,walk=sin(time*7-j*4),u=sin(j*Math.PI);
        const xx=x-j*(air?18:speed*9+8)+swish*j*2-(air?0:u*3);
        const yy=y-j*(height-6*speed)+(air?lift*10*j:0)+j*(speed*walk*3+swish*2)+(s.duck?11*j:0);
        nodes.push([rnd(xx),rnd(yy)]);
      }
      for(const big of [true,false]){
        k=x;b=y;
        for(let i=0;i<nodes.length;i++){
          const [u,v]=nodes[i],color=i>11?tea:i%5<2?wood:ginger;
          line(k-(big?2:1),b-(big?2:1),u-(big?2:1),v-(big?2:1),big?ink:color,big?5:3);
          k=u;b=v;
        }
      }
    }
    function head(x,y){
      for(const i of [-1,1]){
        const dir=i===1?1:0,u=x+i*5,v=y-11+(i===-1&&time%5>4.75?2:0);
        f([[u-i*4,y-3],[u+i*2,v],[u+i*3,y]],ink);
        f([[u-i*3,y-2],[u+i,v+2],[u+i*2,y]],ginger);
        r(u-1,v+4,2,3,pink);
      }
      e(x,y,9,8,ink);e(x,y,8,7,ginger);e(x+2,y+3,6,4,tea);
      e(x-5,y,3,2,sienna);e(x+7,y,2,2,sienna);
      for(let i=-1;i<=1;i++)r(x+i*3,y-6,2,i?2:4,wood);
      const glance=s.turn>.01?-1:1;
      for(const i of [-1,1]){
        const u=x+glance+i*4;
        r(u-1,y,3,blink?1:3,ink);
        if(!blink)r(u,y,1,1,ivory);
        line(x+3*i,y+4,x+10*i,y+3,tea);
        if(!sleeping)line(x+5*i,y+5,x+10*i,y+6,tea);
      }
      r(x,y+3,3,1,wood);r(x+1,y+4,1,1,wood);
      if(how==='call'){e(x+1,y+5,2,2,ink);r(x,y+6,2,1,pink);}
    }
    if(sleeping){
      const b=rnd(sin(time*3));
      e(0,-7,15,8,ink);e(0,-7,14,7+b,ginger);
      for(let i=0;i<4;i++)r(-9+4*i,-13-b,2,4,wood);
      head(7,-9+b);e(-3,-3,11,3,wood);e(-3,-4,10,2,ginger);
      r(-12,-5,5,3,tea);d.restore();return;
    }
    tail(rumpX-3,rump+1);
    function leg(front,near){
      const u=front?chestX:rumpX,v=front?chest:rump;
      const phase=p+(near?0:Math.PI)+(front?0:Math.PI*.74);
      const push=speed*cos(phase)*6;
      const reach=bat&&front&&near?Math.sin(Math.PI*s.age/.57):0;
      let x=u+rnd(front?1:-1)+rnd(push),y=-1-rnd(Math.max(0,sin(phase))*speed*5);
      if(air){
        x=u+(front?1:-1)*rnd(4+(front?-lift:lift)*4);
        y=v+5+(front?-1:1)*rnd(lift*3);
      }else if(sit){x=front?3+Number(near)*3:-6;y=-1;}
      if(stretch&&front)x+=8;
      if(reach>0){x+=rnd(reach*11);y-=rnd(6*reach);}
      const kneeX=rnd((x+u)/2)+(front?-1:3),kneeY=rnd((v+y)/2);
      for(const b of [1,0]){
        const c=b?ink:near?ginger:sienna;
        line(u-2-b,v-b,kneeX-2-b,kneeY-b,c,4+2*b);
        line(kneeX-2-b,kneeY-b,x-2-b,y-2-b,c,3+2*b);
      }
      e(x,y-1,3,2,ink);r(x-2,y-2,5,2,near?ivory:peach);
    }
    leg(false,false);leg(true,false);
    for(const b of [1,0]){
      const c=b?ink:ginger;
      e(rumpX,rump,7+b,6+b,c);
      f([[rumpX,rump-6-b],[chestX,chest-6-b],[chestX,chest+5+b],[rumpX,rump+6+b]],c);
      e(chestX,chest,6+b,6+b,c);
    }
    for(let j=0;j<3;j++){
      const x=rumpX+3*j,y=rnd(rump+(chest-rump)*(x-rumpX)/(chestX-rumpX));
      r(x,y-5,2,j===1?5:3,wood);
    }
    leg(false,true);leg(true,true);
    e(rumpX,rump+1,5,4,ginger);e(chestX,chest+1,4,4,ginger);
    e(chestX+2,chest+2,3,3,tea);
    head(headX,headY);
    d.restore();
  }

  function garden(a,room,t){
    const {d,r,e,f,line,box}=a,[x,y,w,h]=room.view;
    const dark=t.night||room.key==='under',late=t.hour>=16&&t.hour<=19;
    box(x-7,y-6,w+14,h+10,oak,ink,peach);
    d.save();d.beginPath();d.rect(x,y,w,h);d.clip();
    const colors=dark?[night,indigo,purple,violet,peach]:late?[purple,lilac,pink,butter,tea]:[blue,aqua,'#b8e6ce',tea,peach];
    for(let i=0;i<5;i++)r(x,y+i*h/5,w,h/5+1,colors[i]);
    if(dark)for(let i=0;i<w/4;i++)r(x+band(3,i)%w,y+band(i,4)%(h-12),1,1,ivory);
    e(x+w*.68,y+h*.32,13,13,ivory);
    if(dark)e(x+w*.68+5,y+h*.32-5,12,12,indigo);
    for(let i=0;i<w/20;i++){
      const u=x+band(3,i)%w,v=y+h*.13+band(2,i)%19;
      if(!dark){e(u,v,21,3,'#fff6deaa');e(u+3,v-3,10,4,'#fff6deaa');}
    }
    for(let i=0;i<w/16;i++){
      const u=x+i*17,v=y+h-19-band(i,4)%21;
      e(u,v,21,14,dark?ocean:leaf);e(u-4,v-4,15,10,dark?indigo:green);
      r(u-1,v+2,3,y+h-v,oak);
    }
    r(x,y+h-13,w,13,dark?pine:leaf);
    for(let j=0;j<=w;j+=7){
      const v=y+h-14-(band(j,31)%5);
      r(x+j,v,5,24,dark?indigo:sienna);r(x+j,v,5,1,dark?violet:peach);
    }
    r(x,y+h-8,w,3,dark?night:wood);
    for(let u=x+39;u<x+w-7;u+=41){r(u,y,5,h,oak);r(u,y,2,h,peach);}
    r(x,y+h*.52,w,4,oak);r(x,y+h*.52,w,1,peach);
    d.restore();
    for(const u of [x-8,x+w-8]){
      for(let j=0;j<3;j++){
        const a=u+j*6,b=h-(j===1?4:0);
        r(a,y-2,6,b,purple);r(a+2,y,3,b-2,rose);
        r(a+2,y,1,b-2,pink);
      }
      r(u-1,y+h*.65,20,4,butter);
    }
    box(x-13,y-8,w+26,6,wood,ink,peach);
  }
  function wall(a,room,t){
    const {r,e,line,box,f}=a,w=room.w,[base,middle,bright,lit,base2]=palettes[room.wall];
    r(0,0,w,room.h,base);
    for(let j=0;j<5;j++)r(0,20+j*36,w,36,[middle,middle,bright,middle,base][j]);
    for(let x=0;x<w;x+=24){
      r(x,15,2,186,'#1c1d411e');
      for(let y=35;y<189;y+=27){
        const u=x+12+(Math.floor(y/27)%2?5:0);
        e(u,y,2,4,'#ffddbc19');e(u,y,4,2,'#ffddbc16');
        r(u,y,1,1,lit);
      }
    }
    box(0,3,w,12,oak,ink,sienna);r(0,16,w,4,base2);
    for(let y=202;y<246;y+=15){r(0,y,w,14,base2);r(0,y,w,1,middle);}
    for(let u=0;u<w;u+=81)r(u,202,2,44,base);
    r(0,232,w,14,oak);r(0,232,w,3,sienna);
    for(let i=0;i<4;i++){
      const y=246+i*8;
      r(0,y,w,8,[sienna,wood,sienna,oak][i]);r(0,y,w,1,peach);
      for(let j=0;j<w;j+=59)r(j+23*(i%2),y,1,8,oak);
    }
    if(room.key==='galley'){
      for(let x=0;x<w;x+=21)for(let y=201;y<243;y+=21){
        box(x,y,20,20,(x+y)%2?blue:ocean,pine,aqua);e(x+10,y+10,4,4,leaf);
      }
    }else if(room.key==='study'){
      for(const x of [31,373]){
        box(x,34,150,212,oak,ink,sienna);
        for(let y=52;y<226;y+=32){
          r(x+4,y,141,28,ink);
          for(let u=x+6;u<x+141;u+=8){
            const h=13+band(u,y)%14;
            r(u,y+28-h,7,h,cycle[band(u,1)%7]);r(u,y+31-h,7,2,peach);
          }
        }
      }
    }
    garden(a,room,t);
    const [u,v,b,h]=room.view;
    if(room.key!=='under'){
      f([[u,v+h],[u+b,v+h],[u+b-57,246],[u-87,246]],t.night?'#85c9ef18':'#ffe79629');
      for(let j=0;j<4;j++)r(u-80,246+j*2,b+20,2,'#ffd16d17');
    }
    if(room.key==='den'){
      for(const x of [55,123,192]){
        box(x,42,53,49,wood,ink,peach);box(x+4,46,45,41,tea,oak);
        r(x+8,50,37,31,x===123?rose:blue);
        e(x+26,73,13,9,x===123?ginger:green);
        e(x+30,61,7,7,ivory);
        for(let i=0;i<3;i++)r(x+18+5*i,74,2,2,indigo);
      }
    }
    if(room.key==='under'){
      for(let x=0;x<w;x+=33){
        r(x,0,30,23,oak);r(x,20,30,3,wood);
        const y=23+band(x,77)%17;
        r(x+15,22,1,y-20,sienna);e(x+15,y,2,2,lilac);
      }
      for(let x=0;x<w;x+=23)e(x,239,12,7,'#57374b66');
    }
    for(const x of [25,w-26]){
      box(x-21,174,43,72,wood,oak,peach);r(x-16,180,32,66,ink);
      for(let j=0;j<6;j++)r(x-15,202+j*8,30,8,[night,indigo,purple,violet,wood,sienna][j]);
    }
    if(t.night)r(0,0,w,room.h,'#24174246');
  }

  function furniture(a,p,room){
    const {r,e,box,line,f,text}=a,{x,y,w,type}=p,base=246,h=base-y,u=x+(w>>1);
    if(!p.id)return;
    if(['table','desk','chair','seat','counter','steel'].includes(type)){
      e(u,base+2,w/2,4,'#281f3944');
      for(const i of [x+6,x+w-14]){r(i,y,9,h,ink);r(i+2,y,5,h-1,oak);r(i+2,y,1,h-2,sienna);}
    }
    switch(type){
      case 'table':case 'desk':case 'chair':
        box(x+4,y+2,w-8,16,wood,oak,sienna);
        box(x+7,y+6,w-14,9,sienna,oak);e(u,y+10,3,2,butter);
        if(type==='chair')for(let j=0;j<3;j++)r(x+8+j*6,y-25,4,25,oak);
        break;
      case 'box':case 'basket':
        box(x,y+1,w,h-1,type==='box'?sienna:oak,ink,peach);
        if(type==='box'){
          box(x-2,y-1,w+4,8,wood,ink,peach);r(u-5,y+1,10,h-3,'#ffd28188');
          r(x+5,y+12,9,8,tea);r(x+7,y+13,2,6,oak);r(x+11,y+13,1,6,oak);
          if(room.key==='den')paw(a,x+w-12,y+18,ink);
        }else{
          for(let j=y+5;j<base-4;j+=6)for(let i=x+3;i<x+w-9;i+=10){
            r(i,j,9,5,(Math.round((i+j)/6))%2?sienna:wood);
            r(i,j,8,1,peach);
          }
          box(x-3,y-1,w+6,8,wood,ink,peach);
        }
        break;
      case 'counter':
        box(x+1,y+2,w-2,h-3,ocean,ink,aqua);
        for(let j=0;j<2;j++){
          const i=x+5+j*(w/2-2);
          box(i,y+9,w/2-7,h-15,blue,ink,aqua);e(i+(j?9:w/2-16),y+18,3,3,gold);
        }
        break;
      case 'seat':
        box(x+2,y-48,w-4,52,purple,ink,violet);
        for(let i=0;i<3;i++){
          const u=x+8+i*42;
          box(u,y-44,38,40,rose,purple,pink);e(u+19,y-27,4,3,wood);
        }
        box(x+4,y,w-8,28,rose,ink,pink);r(x+6,y+21,w-12,4,purple);
        for(const i of [x-3,x+w-17]){
          e(i+8,y-9,10,10,ink);box(i-1,y-8,20,31,rose,ink,pink);e(i+8,y-8,9,8,rose);
        }
        break;
      case 'quilt':
        box(x,y-1,w,42,indigo,ink,aqua);box(x+2,y+28,w-4,13,wood,ink,peach);
        for(let j=0;j<2;j++)for(let i=0;i<w-12;i+=14){
          const b=x+i+3,v=y+5+11*j;
          f([[b+6,v],[b+12,v+5],[b+6,v+10],[b,v+5]],(j+i/14)%2?violet:blue);
          r(b+5,v+4,3,3,aqua);
        }
        for(const i of [x+3,x+w-11])r(i,y+40,9,h-41,oak);
        break;
      case 'pillow':case 'cushion':
        box(x,y,w,23,purple,ink,pink);
        box(x+2,y+1,w-4,19,type==='pillow'?tea:rose,purple,lilac);
        for(let i=8;i<w-4;i+=12)e(x+i,y+11,2,2,type==='pillow'?peach:violet);
        break;
      case 'books':
        for(let j=0;j<h/12;j++){
          const i=x+band(y,j)%6,v=y+12*j;
          box(i,v,w-5,12,cycle[band(j,x)%7],ink,tea);
          r(i+4,v+4,w-9,5,peach);r(i+4,v+4,w-10,1,tea);
        }
        break;
      case 'steel':
        box(x,y+1,w,h-1,ocean,ink,blue);box(x+5,y+7,w-10,h-14,indigo,night,blue);
        for(const i of [y+11,base-21])box(x+3,i,5,10,ocean,ink,blue);
        e(u,y+31,10,10,night);e(u,y+31,9,9,blue);e(u,y+31,6,6,indigo);r(u,y+24,1,5,ivory);
        break;
      case 'sill':case 'wood':
        for(const i of [x+7,x+w-18]){
          f([[i,y+6],[i+12,y+6],[i+1,y+16]],oak);
          r(i,y+6,2,13,wood);
        }
        break;
    }
    const light=type==='sill'||type==='counter';
    box(x-1,y,w+2,6,light?blue:wood,ink,light?aqua:peach);
    r(x+1,y,w-2,1,light?ivory:tea);
  }
  const people=new Map();
  function atWork(a,t,s,older,still){
    const {d,e,r,box}=a,id=t.id,y=t.y;
    const age=id==='luna'?(older?3:FarmYears.age()):null;
    const key=id+'-'+age;
    if(!people.has(key)){
      const face=AvatarMaker.namedPreset(id,id==='jason'?'Male':'Female');
      if(age!=null)face.visualAge=age;
      people.set(key,{skin:face.skin,frames:[false,true].map(sleep=>FarmSprites.create(face,0,age,sleep))});
    }
    const dx=s.x-t.x;
    const close=Math.abs(dx)<38&&Math.abs(s.y-y)<43;
    const x=t.x+({ramya:-10,mei:-22,jason:24,luna:12})[id];
    const n=still?0:s.t;
    const blink=(n+t.x)%4.3>4.15;
    const face=close?'down':id==='ramya'||id==='mei'?'right':'left';
    const {skin,frames}=people.get(key),frame=frames[blink?1:0].frame(face);
    const offset=close?0:Math.round(Math.sin(n*2));
    const depth=id==='luna'?24:22;
    const z=2.5;
    d.drawImage(frame,0,0,24,depth,x-12*z,y-depth*z+offset,24*z,depth*z);
    // Fingers rest on the other side of the same surface as the cat.
    const k=close?Math.max(-4,Math.min(4,dx/2)):0;
    for(const side of [-1,1]){
      const u=x+side*12+k,v=y+(close&&side===Math.sign(dx)?Math.round(2*Math.sin(n*3)):0);
      e(u,v-3,4,3,ink);e(u,v-3,3,2,skin);
    }
    r(x-15,y,31,1,tea);
  }
  function item(a,t,q,s,older,still){
    const n=still?0:s.t,x=t.x,y=t.y,completed=q.marks?.[t.id]!=null||q.found?.includes(t.id);
    const {r,e,box,line,f,text}=a;
    const t0=sin(n*3+t.x),u=x-12,v=y-16;
    if(t.id.startsWith('to-')){
      const far=t.id==='to-eaves';
      if(t.ledge){
        box(x-14,y-25,29,25,oak,ink,peach);
        box(x-11,y-22,23,22,indigo,ink);
      }
      const col=far?gold:aqua;
      if(t.id==='to-under'){
        f([[x-7,y-13],[x+7,y-13],[x,y-6]],col);
        r(x-1,y-18,3,8,col);
      }else if(!t.ledge){
        const dir=x>100?-1:1;
        line(x-6*dir,y-14,x+6*dir,y-14,col,2);
        line(x-7*dir,y-14,x-2*dir,y-19,col,2);
        line(x-7*dir,y-14,x-2*dir,y-9,col,2);
      }else{
        f([[x-6,y-9],[x,y-16],[x+6,y-9]],col);r(x-1,y-11,3,7,col);
      }
      return;
    }
    const family=['jason','luna','ramya','mei'].includes(t.id);
    if(family)atWork(a,t,s,older,still);
    switch(t.kind||t.id){
      case 'ramya':case 'proof':case 'train':
        for(const d of [-1,1]){
          f([[x,y-4],[x+14*d,y-9],[x+14*d,y-2],[x,y]],ink);
          f([[x,y-7],[x+13*d,y-11],[x+13*d,y-4],[x,y-1]],tea);
          line(x+d*3,y-6,x+d*10,y-8,wood);
        }
        r(x+5,y-4,2,10,blue);
        break;
      case 'jason':case 'film':
        box(x-16,y-23,32,20,indigo,ink,blue);box(x-14,y-21,28,16,night,ink);
        for(let j=0;j<3;j++)r(x-11,y-18+j*4,4+((j+Math.floor(n*2))%4)*4,1,j===1?pink:green);
        box(x-20,y-4,40,5,ocean,ink,aqua);r(x+6,y-6,2,1,ivory);break;
      case 'mei':
        for(const d of [-13,10])r(x+d,y-18,3,18,oak);
        box(x-13,y-20,26,5,wood,ink,peach);
        for(let j=0;j<9;j++)r(x-9+2*j,y-15,2,15,j%2?green:blue);
        r(x-6,y-7,15,2,tea);r(x-4,y-4,11,2,ivory);r(x+7,y-11,1,16,lilac);break;
      case 'home':case 'doze':case 'sleep':
        e(x,y-4,14,5,t.id==='home'?oak:indigo);e(x,y-5,12,4,t.id==='home'?wood:lilac);
        e(x,y-6,9,2,t.id==='home'?ink:purple);break;
      case 'luna':
        e(x-4,y-4,8,4,peach);r(x-18,y-7,12,6,blue);r(x-10,y-7,3,6,aqua);
        for(let i=0;i<4;i++)r(x+i,y-9+i*2,7-i,2,tea);
        r(x-1,y-10,3,6,peach);break;
      case 'clock':case 'cent':case 'pinwheel':
        e(x,y-10,11,11,ink);e(x,y-10,10,10,butter);e(x,y-10,8,8,tea);
        for(let j=0;j<(t.id==='clock'?2:5);j++){
          const k=j*1.2+(t.id==='clock'?n*.19:n);
          line(x,y-10,x+sin(k)*7,y-10-cos(k)*7,t.id==='clock'?ink:cycle[j],2);
        }
        break;
      case 'mouse':case 'charger':
        e(x-4,y-4,7,4,ink);e(x-4,y-5,5,3,blue);
        line(x,y-4,x+8,y-8,night,2);line(x+8,y-8,x+15,y-4,night,2);
        r(x+12,y-5,6,5,indigo);r(x+16,y-4,3,2,ivory);break;
      case 'sock':
        box(x-4,y-15,8,15,ocean,ink);for(let j=0;j<3;j++)r(x-3,y-12+4*j,6,2,pink);
        box(x-8,y-5,12,6,rose,ink,lilac);break;
      case 'truck':case 'car':
        box(x-12,y-10,25,8,t.id==='car'?ivory:rose,ink,peach);
        box(x-7,y-16,14,8,blue,ink,aqua);r(x-3,y-18,6,3,t0>0?pink:aqua);
        for(const i of [-7,7])e(x+i,y-3,3,3,ink);
        break;
      case 'remote':
        box(x-11,y-7,22,7,indigo,ink,blue);r(x-9,y-5,3,3,pink);
        for(let i=0;i<4;i++)r(x-4+i*3,y-4,2,2,aqua);break;
      case 'hello':
        box(u,y-11,25,10,butter,ink,tea);e(x,y-7,4,4,rose);e(x,y-7,2,2,ivory);
        box(u,y-16,25,6,rose,ink,pink);for(const j of [-8,8])e(x+j,y-1,3,3,ink);break;
      case 'spool':
        box(x-7,y-15,15,15,rose,ink,pink);
        for(let j=1;j<5;j++)line(x-6,y-12+2*j,x+5,y-13+2*j,butter);
        for(const v of [y-16,y-3])box(x-9,v,19,4,wood,ink,tea);
        break;
      case 'kettle':case 'shell':case 'bean':
        e(x+6,y-8,7,7,tea);e(x+6,y-8,4,4,blue);box(x-8,y-14,15,15,blue,ink,aqua);
        for(let j=0;j<3;j++)e(x+t0*3+j-2,y-17-4*j,2,1,'#fff1c0aa');
        break;
      case 'mint':
        box(x-7,y-9,15,9,sienna,ink,tea);
        for(const i of [-6,0,6]){line(x,y-10,x+i,y-20,leaf,2);e(x+i,y-20,4,4,green);}
        break;
      case 'moth':{
        const j=y-16+rnd(sin(2*n)*4);
        for(const i of [-5,5]){e(x+i,j,rnd(3+t0),5,gold);e(x+i,j+1,2,2,peach);}
        r(x-1,j-4,3,10,ink);break;
      }
      case 'secret':case 'star':case 'pin':case 'rest':case 'high':
        e(x,y-10,10+t0*2,10+t0*2,'#ffdc6488');r(x-1,y-16,3,13,ivory);r(x-7,y-11,14,3,gold);e(x,y-10,4,4,ivory);break;
      case 'cold':
        e(x,y-4,13,5,'#8cecff55');
        for(let j=0;j<4;j++)r(x+j*5-7,y-10-4*sin(2*n+j),1,2,aqua);break;
      default:
        f([[x-10,y-7],[x+8,y-16],[x+2,y-1]],ink);
        f([[x-12,y-8],[x+9,y-17],[x+3,y-3]],ivory);line(x-7,y-8,x+6,y-14,peach);break;
    }
    if(family||completed){
      const yy=y-34+rnd(t0*1.8),u=x+(family?(t.id==='jason'||t.id==='luna'?-22:22):0);
      e(u,yy,9,8,ink);e(u,yy,8,7,completed?pine:gold);
      paw(a,u-1,yy+1,completed?ivory:oak);
    }
  }
  function backdrop(room,t){
    const image=Object.assign(document.createElement('canvas'),{width:room.w,height:room.h});
    const a=FarmPlacesArt.kit(image);
    wall(a,room,t);
    for(const p of [...room.platforms].sort((a,b)=>b.y-a.y))furniture(a,p,room);
    return image;
  }

  function draw(a,base,room,q,s,camera,options){
    const {d,r,e,w,h}=a,{still,older,guide,near}=options;
    const t=still?0:s.t;
    const x0=Math.round(camera.x),y0=Math.round(camera.y);
    d.save();r(0,0,w,h,ink);d.translate(-x0,-y0);d.drawImage(base,0,0);
    if(!still)for(let j=0;j<42;j++){
      const x=band(13,j)%room.w+sin(.46*t+j)*6,y=56+band(j,3)%166+sin(.23*t+j)*9;
      r(x,y,1,j%3?1:2,j%2?'#fff3ac88':'#ffe1a346');
    }
    for(const thing of room.things){
      if(thing.x<x0-28||thing.x>x0+w+28)continue;
      item(a,thing,q,s,older,still);
      if(near===thing||guide===thing){
        const x=thing.x,y=thing.y-(['jason','luna','ramya','mei'].includes(thing.id)?49:41)+rnd(sin(4*t));
        a.f([[x-6,y-5],[x+6,y-5],[x,y+2]],ink);
        a.f([[x-4,y-5],[x+4,y-5],[x,y]],guide===thing?gold:aqua);
      }
    }
    const p=room.platforms.filter(p=>p.x-3<=s.x&&p.x+p.w+3>=s.x&&p.y+.5>=s.y)
      .sort((a,b)=>a.y-b.y)[0];
    if(p)e(s.x,p.y,Math.max(3,13-(p.y-s.y)/11),2,'#28162b88');
    if(s.aim){
      const u=s.aim.x,v=s.aim.y;
      e(u,v,10,3,ink);e(u,v-1,8,2,gold);
      if(!still&&s.route)for(let j=0;j<s.route.length;j++){
        const next=s.route[j],p=room.platforms[next.b];
        e(next.end,p.y-1,4,2,gold);
      }
    }
    if(!still)for(const part of s.effects){
      if(part.t>part.life)continue;
      const x=rnd(part.x),y=rnd(part.y);
      if(part.type==='purr'){
        r(x-2,y-3,2,2,pink);r(x+1,y-3,2,2,pink);r(x-2,y-1,5,1,rose);r(x-1,y,3,1,rose);r(x,y+1,1,1,rose);
      }else r(x,y,part.t<part.life*.5?2:1,1,ivory);
    }
    cat(a,s,still);
    if(older){
      r(x0,y0,w,h,'#f7a15215');
      for(let i=0;i<6;i++)r(x0+i,y0+i,w-i*2,1,'#34183422');
      for(let i=0;i<h;i+=4)r(x0,y0+i,w,1,'#291a2e0c');
      for(const x of [x0+7,x0+w-16]){r(x,y0+8,9,1,tea);r(x,y0+h-9,9,1,tea);}
      for(const x of [x0+7,x0+w-8]){r(x,y0+8,1,8,tea);r(x,y0+h-16,1,8,tea);}
    }
    d.restore();
  }
  return {backdrop,cat,draw,paw,palettes};
})();
