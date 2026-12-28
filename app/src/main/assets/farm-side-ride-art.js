/* A little neighborhood under the tracks. The drawings on the ticket,
   the trace, the lamp and the contact strip are the same paper stencils. */
'use strict';
window.FarmSideRideArt=(()=>{
  const ink='#282038',night='#263451',blue='#426b86',water='#58a4ac',ice='#a3e8e3',leaf='#417450',
    lime='#a5c95e',pine='#225248',mint='#77c196',plum='#6d3e5a',rose='#cd6e7b',pink='#ffb790',
    wood='#884333',rust='#642d31',red='#b63a43',scarlet='#ef6e4c',honey='#db8b42',gold='#ffca5c',
    rice='#fff0c5',white='#fffdef';
  const paints=[[pine,leaf,mint],[rust,wood,scarlet],[night,blue,water],[plum,rose,pink]];
  const masks=[
    ['0000111100000000','0001111110000000','0001111110000000','0001111110000000','0001000010000000','0111111111110000','1111111111011100','0100000000000111','0000000000000001'],
    ['0010011000000000','0011011000000000','0001111000000000','0011111001100000','0110111111110000','0011111111111100','0000111111111100','0000110011110000','0011110111111000'],
    ['0000000001100000','0000000011110000','0000000011011100','0011000111110000','0001111111100000','0000111111110000','0001111111111000','0011111111111100','0000010000100000']
  ];
  function stamp(a,x,y,i,c,z=1){
    const rows=masks[i]||masks[0];
    for(const [v,row] of rows.entries())for(let u=0;u<row.length;u++)if(row[u]==='1')a.r(x+(u-8)*z,y+(v-4)*z,z,z,c);
  }
  function dot(a,x,y,c=gold){
    a.e(x,y,5,5,c+'40');a.e(x,y,3,3,c);a.e(x,y-1,1,1,rice);
  }
  function rim(a,x,y,size,n,c=rice,offsets=null){
    const {e,line,r}=a;
    for(let i=0;i<8;i++){
      const point=k=>{const v=n+k*Math.PI/4,z=size+(offsets?.[k%8]||0)*3;
        return [x+z*Math.sin(v),y-z*Math.cos(v)];};
      const [u,v]=point(i);
      line(x,y,u,v,i%2?water:ice);
      if(offsets){
        for(let j=0;j<16;j++){
          const t=j/16,h=n+(i+t)*Math.PI/4,z=size+3*((1-t)*offsets[i]+t*offsets[(i+1)%8]);
          const l=x+z*Math.sin(h),b=y-z*Math.cos(h);
          r(l-1,b-1,3,3,ink);r(l,b,1,1,c);
        }
        e(u,v,3,3,ink);e(u,v,2,2,offsets[i]===0?mint:scarlet);
      }
    }
    if(!offsets)for(let i=0;i<36;i++){
      const v=i*Math.PI/18;
      r(x+size*Math.sin(v)-1,y+size*Math.cos(v)-1,3,3,ink);
    }
    if(!offsets)for(let i=0;i<36;i++)r(x+size*Math.sin(i*Math.PI/18),y+size*Math.cos(i*Math.PI/18),1,1,c);
    e(x,y,3,3,ink);e(x,y,2,2,gold);
  }
  function bike(a,x,y,n,p={}){
    const {line,r,e,box,f}=a,y0=y-9;
    e(x,y,24,3,'#3d203758');
    for(const u of [x-13,x+13])rim(a,u,y0,9,n,p.ring?gold:rice);
    for(const [u,v,i,j] of [[-13,0,-6,-11],[-6,-11,0,0],[0,0,9,-12],[-7,-11,9,-12],[13,0,7,-17],[-13,0,0,0]]){
      line(x+u,y0+v,x+i,y0+j,ink,3);line(x+u+1,y0+v,x+i+1,y0+j,scarlet,2);
    }
    box(x-10,y0-14,10,4,wood,ink,pink);
    line(x+7,y0-16,x+4,y0-19,ink,2);r(x+3,y0-20,7,2,ice);
    e(x,y0,3,3,wood);r(x,y0,1,1,gold);
    const dx=4*Math.cos(n),dy=4*Math.sin(n);
    line(x-dx,y0-dy,x+dx,y0+dy,ice);
    r(x+dx-2,y0+dy,6,2,ink);
    if(p.rider){
      const child=p.person==='Luna';
      box(x-21,y0-15,13,4,wood,ink,honey);
      const rider=(x,y,z,c)=>{
        e(x+1,y-z,6,6,ink);e(x+3,y-z+1,4,4,pink);
        r(x+5,y-z,1,1,ink);r(x-4,y-z-5,10,3,c);r(x+4,y-z-3,6,1,ink);
        box(x-4,y-z+5,10,z-3,c,ink,gold);
        line(x+1,y-z+6,x+9,y-z+10,pink,2);
      };
      rider(x-17,y0-15,child?10:13,p.person==='Mei'?water:p.person==='Ramya'?rose:lime);
      rider(x-5,y0-14,17,pine);
      line(x-6,y0-14,x,y0-8,night,4);line(x,y0-8,x+dx,y0+dy-2,night,3);
    }
    box(x+11,y0-18,12,9,honey,ink,rice);
    if(p.carry==='bread')e(x+16,y0-18,5,3,gold);
    if(p.ring&&!p.felt){r(x-20,y0-36,1,20,rice);f([[x-20,y0-36],[x-30,y0-34],[x-20,y0-30]],scarlet);}
    dot(a,x+22,y0-16,p.light?rice:gold);
  }
  function loaf(a,x,y,type,size=1){
    const {e,r,line}=a;
    e(x,y,11*size,6*size,rust);e(x,y-1,10*size,5*size,honey);e(x-1,y-3,8*size,3*size,gold);
    if(type===0){e(x,y-1,4*size,4*size,wood);e(x,y-1,3*size,3*size,gold);
      line(x-3*size,y,x+3*size,y,wood);line(x,y-4*size,x,y+2*size,wood);}
    else if(type===1){e(x,y-2,4*size,4*size,rice);e(x+2*size,y-2,3*size,3*size,honey);}
    else for(let i=-1;i<=1;i++)r(x-1+(i*5)*size,y-3*size,3*size,4*size,wood);
  }
  function house(a,x,i,t){
    const {r,e,f,line,box,text}=a,[lo,mid,hi]=paints[i];
    const lit=t.night||i===1;
    e(x,125,57,6,'#54213e38');
    box(x-52,38,105,86,mid,ink,hi);r(x-49,41,99,68,lo);
    for(let u=-49;u<48;u+=13)for(let v=46;v<106;v+=9)r(x+u+v%4,v,8,1,mid);
    box(x-56,35,113,9,lo,ink,hi);r(x-57,37,115,3,hi);
    for(const side of [-1,1]){
      const u=x+33*side;
      box(u-14,70,28,36,wood,ink,gold);box(u-11,73,22,30,lit?'#f1ae66':water,ink,lit?rice:ice);
      if(i===2)stamp(a,u,90,side>0?2:1,night);
      if(i===1)loaf(a,u,97,side===1?1:2);
      if(i===0)rim(a,u,89,9,0,rice);
      if(i===3)for(let j=0;j<4;j++)r(u-10,80+5*j,j*4+4,3,night);
      r(u-10,79,21,2,mid);r(u-17,105,34,4,ink);r(u-16,105,32,2,hi);
      if(lit)f([[u-8,107],[u+2,107],[u+17,132],[u-2,132]],'#ffd46431');
    }
    box(x-15,69,31,55,honey,ink,rice);box(x-11,73,23,49,lo,rust,mid);
    box(x-8,79,17,21,lit?gold:blue,ink,ice);r(x-1,80,2,18,lo);r(x-8,91,17,2,lo);
    r(x+6,106,2,3,gold);
    for(let j=0;j<3;j++)box(x-17-j,119+j*3,35+j*2,4,mid,ink,hi);
    box(x-44,47,89,19,lo,ink,hi);text(x,54,['BIKES','NIGHT OVEN','BLUE ROOM','LAST STOP'][i],rice);
    if(i===1)for(let j=-49;j<42;j+=10){
      box(x+j,64,10,10,j%20===-9?rice:scarlet,ink,rice);
    }
    for(const dx of [-10,10])dot(a,x+dx,68);
  }
  function roomItem(a,key,x,y,p,n){
    const {r,e,f,line,box}=a;
    if(key==='lamp'){
      bike(a,x,y-3,n,p);box(x+19,y-42,20,13,wood,ink,gold);a.text(x+29,y-38,'RIDE',rice);
      line(x+28,y-29,x+28,y-6,ink,2);return;
    }
    if(key==='gate'){
      for(const u of [x-27,x+24])box(u,y-53,5,52,wood,ink,gold);
      box(x-34,y-61,69,43,pine,ink,mint);
      for(let j=0;j<3;j++){box(x-29+j*19,y-55,20,27,j===1?gold:rice,wood);stamp(a,x-19+j*19,y-41,j,ink);}
      return;
    }
    a.table(x,y,78);
    const z=y-22;
    if(key==='stand'){
      box(x-28,z-5,57,6,blue,ink,ice);line(x-18,z-4,x,z-29,night,4);line(x+18,z-4,x,z-29,night,4);
      rim(a,x,z-29,23,n*.45,gold);
    }else if(key==='peg'||key==='route'){
      box(x-33,z-55,66,48,pine,ink,leaf);a.text(x,z-49,key==='peg'?'KEYS':'NO 4',rice);
      for(const dx of [-13,12]){
        if(key==='route'){box(x+dx-9,z-39,19,23,dx<0?gold:ice,ink);a.text(x+dx,z-32,'4',ink,2);continue;}
        e(x+dx,z-36,2,2,ice);
        if(dx>0&&p.key)continue;
        e(x+dx,z-32,5,5,gold);e(x+dx,z-32,3,3,pine);r(x+dx,z-29,2,14,gold);r(x+dx,z-19,6,3,gold);
      }
    }else if(key==='carrier'||key==='bag'||key==='paper'){
      for(let j=0;j<2;j++){
        const u=x-16+j*28;
        e(u,z-15,10,13,wood);e(u,z-15,8,11,rice);
        box(u-14,z-17,29,17,wood,ink,honey);
        for(let i=0;i<6;i++)r(u-10+4*i,z-13,2,11,honey);
        if(!j&&p.bundle==='bread')loaf(a,u,z-19,1);
      }
    }else if(key==='loaves'){
      box(x-32,z-55,64,55,rust,ink,red);e(x,z-29,23,18,ink);r(x-23,z-29,47,27,ink);
      for(let i=-4;i<=4;i++)f([[x+i*4-3,z-7],[x+i*4,z-15-8*Math.sin(n*3+i)],[x+i*4+5,z-5]],i%2?scarlet:gold);
      loaf(a,x,z-9,0);
    }else if(key==='tray'){
      for(let j=0;j<3;j++){
        const y=z-19*j;box(x-34,y-2,68,4,wood,ink,gold);
        for(let i=-1;i<=1;i++)loaf(a,x+i*21,y-8,(1+i+j)%3);
      }
    }else if(key==='mask'||key==='expose'||key==='black'||key==='glasshouse'){
      const c=key==='black'&&p.dark!=='chair'?night:rice;
      box(x-34,z-51,69,49,blue,ink,ice);box(x-30,z-48,61,41,c,night);
      if(c===night)dot(a,x-15,z-36,ice);
      else stamp(a,x,z-28,key==='mask'?0:key==='black'?1:p.color,ink,3);
      line(x-12,z-6,x+12,z-6,gold,2);
    }else if(key==='bell'||key==='case'||key==='tin'){
      box(x-24,z-19,49,21,night,ink,ice);box(x-26,z-29,53,15,blue,ink,ice);
      for(const dx of [-16,16])box(x+dx-2,z-18,5,6,gold,wood);
      if(key==='bell'){e(x,z-32,9,9,gold);r(x-13,z-32,27,4,wood);dot(a,x,z-44);}
    }else{
      for(let j=0;j<4;j++)box(x-22+j*5,z-8-j*3,26,14,j%2?ice:rice,wood);
      stamp(a,x+5,z-11,p.color,night);
    }
  }
  function map(k,w,h,t,points,plan){
    const floor=document.createElement('canvas');floor.width=w;floor.height=h;
    const a=FarmPlacesArt.kit(floor),{r,box,line,e}=a,street=k==='cutting';
    if(street){
      a.meadow(56,t.night);a.lane(0,175,w,175,29);a.lane(w/2,178,w/2,h,16);
      r(0,28,w,87,night);
      for(let i=0;i<4;i++){
        const x=75+i*130;a.lane(x,123,x,154,14);house(a,x,i,t);
      }
      for(let i=0;i<16;i++)box(i*36,27,37,8,wood,ink,honey);
      for(let j=0;j<54;j++)r(j*10,20,3,8,night);
      r(0,21,w,3,ink);
      for(let x=10;x<w;x+=130){
        box(x,35,6,111,blue,ink,ice);dot(a,x+2,83);
      }
      for(const side of [16,w-18]){
        for(let i=0;i<6;i++)a.flowers(side-9,208+10*i,5);
      }
      for(let i=0;i<26;i++)r(6+21*i,173,11,2,rice);
    }else{
      const ix=['shed','oven','glass','stairs'].indexOf(k),[lo,mid,hi]=paints[ix];
      a.room(lo,mid,0,92);a.plank(8,92,w-16,h-100,[rust,wood,'#be6944']);
      a.rug(26,137,311,33,[night,mid,hi]);a.rug(w/2-26,179,52,56,[night,mid,hi]);
      for(const x of [121,242]){
        a.window(x-15,29,30,51,t.night);a.f([[x-10,81],[x+7,81],[x+29,139],[x,139]],'#ffdb7328');
        line(x,9,x,26,ink);dot(a,x,25,hi);
      }
      for(const x of [25,334])a.books(x-5,90,4);
      if(k==='stairs'){
        for(let j=0;j<6;j++)box(262+j*12,240-j*5,13,5,honey,ink,gold);
      }
    }
    for(const p of points)roomItem(a,p.key,p.x,p.y,plan(),0);
    a.sign(w/2,h-20,street?'SIDE ST':'OUT');
    const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    return (d,_,clock)=>{
      d.drawImage(floor,0,0);
      const live=FarmPlacesArt.kit(d.canvas),n=animate?clock:0,p=plan();
      if(street){
        const x=Math.floor((n*29)%(w+160))-120;
        for(let i=0;i<2;i++){
          const u=x+i*59;
          live.box(u,5,58,20,red,ink,pink);
          for(let j=0;j<6;j++)live.box(u+4+j*9,9,7,9,t.night?gold:ice,ink);
          for(const v of [8,46])live.e(u+v,25,2,2,ink);
        }
        if(t.night||p.open)live.r(0,0,w,h,'#26335827');
        if(p.open)for(let i=0;i<4;i++)live.f([[75+i*130,80],[117+i*130,135],[87+i*130,135]],'#ffd66144');
      }
      for(const o of points){
        if(['stand','loaves','expose','peg','carrier','black','lamp','portraits'].includes(o.key))roomItem(live,o.key,o.x,o.y,p,n);
      }
    };
  }
  function near(a,k,n,w){
    if(k==='street'){
      a.box(w-40,119,38,18,pine,ink,mint);a.text(w-21,125,'BIKES',rice);
      a.r(w-34,137,3,17,ink);
      const x=w-16+Math.floor(2*Math.sin(n*3));
      a.f([[x,144],[x+8,149],[x,154]],ice);a.r(x-8,148,10,3,mint);
      return;
    }
    const q=FarmLife.get('lightRide',{});
    if(!q.first)return;
    if(k==='gage'){
      a.r(118,182,5,18,ink);a.box(109,181,23,12,pine,ink,gold);a.text(120,185,q.key==='carry'?'OUT':'OPEN',rice);
      if(q.loaf)loaf(a,58,74,q.loaf.cut);
    }else{
      a.box(197,58,37,25,rice,wood,gold);stamp(a,215,69,q.color??0,night,2);
    }
  }
  function ticket(a,p,g,n){
    const {box,r,e,line}=a;
    a.plank(0,0,184,70,[rust,wood,honey]);box(11,9,160,54,rust,ink);box(9,6,160,54,ice,night,rice);
    for(let x=20;x<162;x+=9)r(x,11,4,1,blue);
    for(let y=14;y<58;y+=7)r(118,y,1,3,night);
    bike(a,49,49,n*.2,{ring:p.ring});stamp(a,92,32,p.color,night,2);
    if(g){
      e(143,28,8,8,wood);e(143,28,6,6,gold);e(143,28,4,4,ice);
      line(143,35,143,49,wood,3);r(144,45,6,4,wood);
    }else{
      a.text(144,22,'730',night,2);a.text(144,39,'PM',blue);
      e(163,48,3,3,wood);
    }
    for(let i=0;i<4;i++)r(25+i*25,54,15,1,blue);
  }
  function gifts(a,g,both){
    const {r,box,e,line}=a;
    a.fade(0,84,[night,blue,rose,pink,gold]);
    for(let i=0;i<24;i++)r(FarmArt.noise(i,2)%184,FarmArt.noise(i,19)%34,1,1,rice);
    r(0,67,184,18,wood);
    if(!g||both){
      box(8,10,90,62,honey,ink,rice);box(12,14,82,54,rice,wood,gold);
      box(21,22,64,34,leaf,ink,mint);box(20,20,66,6,pine,night,mint);
      box(43,32,16,24,ink,wood,gold);r(46,47,2,2,ice);rim(a,72,42,9,0);
      a.text(53,59,'THE SHED',wood);
    }
    if(g||both){
      e(138,75,27,4,rust);
      for(const x of [116,145]){
        line(x,73,x+13,45,ink,5);line(x,73,x+13,45,gold,3);
        line(x+14,74,x,45,ink,5);line(x+14,74,x,45,honey,3);
        line(x+14,46,x+10,19,wood,4);
      }
      box(124,20,35,13,water,ink,ice);box(115,43,46,9,blue,ink,mint);
      for(const x of [119,151])e(x,47,1,1,gold);
    }
  }
  function wheel(a,tension,sel,angle){
    const {r,e,box,text}=a;
    a.plank(0,0,184,105,[ink,night,blue]);
    box(10,4,163,97,pine,ink,leaf);
    for(let i=0;i<160;i++)r(65+30*Math.sin(i*.03927),52+30*Math.cos(i*.03927),2,2,rice);
    rim(a,66,53,30,angle,ice,tension);
    for(let i=0;i<8;i++){
      const th=i*Math.PI/4+angle,x=66+41*Math.sin(th),y=52-41*Math.cos(th);
      e(x,y,5,5,i===sel?gold:night);text(x,y-2,String(i+1),i===sel?ink:rice);
    }
    box(118,12,47,80,night,ink,ice);text(141,17,'SPOKE '+(sel+1),rice);
    for(let i=-2;i<=2;i++){
      const y=52-i*10;
      r(128,y,25,1,i?blue:rice);
      if(tension[sel]===i){r(135,y-2,12,5,i?scarlet:mint);r(137,y-1,8,1,rice);}
    }
    text(141,80,tension[sel]===0?'TRUE':tension[sel]>0?'HIGH':'LOW',tension[sel]?gold:mint);
  }
  function mask(a,d){
    const {r,box,e}=a;
    a.plank(0,0,184,96,[rust,wood,honey]);box(14,5,156,84,night,ink,ice);
    box(22,9,140,76,rice,ink,white);
    const dx=d.x*4,dy=d.y*4;
    for(const x of [42,142])for(const y of [23,72]){
      r(x-4,y,9,1,red);r(x,y-4,1,9,red);
      r(x+dx-4,y+dy,9,1,night);r(x+dx,y+dy-4,1,9,night);
    }
    stamp(a,92,47,d.i,red,5);
    stamp(a,92+dx,47+dy,d.i,dx||dy?'#255385cc':ink,5);
    for(const x of [18,166])for(const y of [9,85])e(x,y,1,1,gold);
  }
  function loaves(a,sel,n){
    const {box,r}=a;
    a.plank(0,0,184,64,[rust,wood,honey]);box(4,7,176,49,night,ink,ice);
    for(let j=0;j<3;j++){
      const x=35+j*57;
      if(sel===j)box(x-26,12,52,38,rice,gold,white);
      loaf(a,x,34,j,2);
      for(let i=0;i<3;i++)r(x-8+8*i+Math.sin(n+i)*2,21-((n+i*4)%10),2,3,'#fff7cf85');
    }
  }
  function ride(a,r,goal,pos,mode,n){
    const {e,f,r:rect,box,line}=a;
    a.fade(0,112,[ink,night,blue,rose,pink]);
    for(let j=0;j<45;j++)rect(FarmArt.noise(j,12)%184,FarmArt.noise(j,35)%39,1,1,j%3?ice:rice);
    e(154,14,10,10,rice);e(158,11,9,9,night);
    for(let i=0;i<16;i++){
      const x=i*12,y=26+(i*11)%19;
      rect(x,y,13,50,i%2?night:blue);
      for(let j=0;j<3;j++)rect(x+4,y+3+j*10,4,6,(i+j)%3?plum:gold);
    }
    const home=mode==='home',x=home?48:27+pos*11,u=27+goal*11,mid=home?106:u,high=11;
    const [lo,bg,hi]=paints[r.stage];
    box(mid-33,high,66,68,bg,ink,hi);
    for(let j=0;j<8;j++)rect(mid-31,high+3+j*8,62,1,lo);
    box(mid-35,high-3,70,6,lo,ink,hi);
    box(mid-25,high+8,50,40,lo,ink,hi);
    const lit=mode==='lit'||mode==='home',windowColor=lit?rice:mode==='quiet'?night:glow(n);
    box(mid-21,high+11,42,31,windowColor,ink,lit?white:honey);
    if(mode==='quiet'){rect(mid-9,high+39,2,4,pink);rect(mid-5,high+37,2,6,pink);}
    if(r.stage===0&&!lit)loaf(a,mid,high+35,1);
    if(r.stage===2&&!lit){box(mid+6,high+24,10,18,wood,ink,pink);rect(mid+3,high+34,15,2,gold);}
    if(!lit)rect(mid-1,high+11,2,31,lo);
    rect(mid-28,high+44,56,4,hi);rect(mid-27,high+48,54,3,lo);
    if(!home&&r.stage===0)for(let j=0;j<8;j++)box(mid-28+7*j,high+5,8,7,j%2?red:rice,ink,gold);
    if(!home&&r.stage===1){
      box(mid+16,high-2,12,15,night,ink,ice);a.text(mid+22,high+3,'4',rice);
    }
    if(!home&&r.stage===2)for(let j=0;j<7;j++)rect(mid+31+j*3,high+40+j*3,7,3,ink);
    if(home){
      f([[mid-37,high+3],[mid,0],[mid+37,high+3]],red);
      for(const dx of [-31,31])dot(a,mid+dx,high+15);
      for(let j=0;j<8;j++)rect(mid-30+j*9,high+45,2,20,ink);
      rect(mid-32,high+44,65,2,ink);
    }
    rect(0,77,184,34,night);rect(0,94,184,4,blue);
    const y=91;
    if(lit||mode==='wall'){
      const center=home?mid:lit?u:x;
      f([[x+22,y-24],[center-22,27],[center+21,27],[center+21,54],[center-22,54]],'#fff49f53');
      stamp(a,center+Math.round(2*Math.sin(n*.42)),35,r.image,ink,2);
    }
    if(!mode)f([[u-5,69],[u,75],[u+5,69]],rice);
    bike(a,x,y,home?7*(1-Math.exp(-n/16)):n*.37+pos*.64,{...r,rider:!home,light:lit});
    if(!home)for(let i=0;i<=10;i++){
      const v=27+i*11;
      rect(v-4,101,9,5,i===goal?rice:blue);
      if(i===Math.round(pos))rect(v-2,99,5,9,i===goal?mint:scarlet);
    }
    if(mode==='home')for(let j=0;j<24;j++)rect(3+(47*j)%178,5+((n+j*29)%85),1,1,gold);
  }
  const glow=n=>n%8===2?gold:honey;
  function album(a,r){
    const {box,e,r:rect}=a;
    a.plank(0,0,184,82,[rust,wood,honey]);box(3,6,178,68,ink,rust,pink);
    for(let i=0;i<18;i++){rect(7+i*10,11,6,4,rice);rect(7+i*10,66,6,4,rice);}
    for(let i=0;i<3;i++){
      const x=34+i*58;
      box(x-25,20,50,40,paints[i][1],night,ice);
      box(x-17,24,34,30,r.shown[i]==='quiet'?night:rice,ink,gold);
      if(r.shown[i]==='quiet'){e(x+4,34,5,5,rice);e(x+6,32,5,5,night);}
      else stamp(a,x+(r.shown[i]==='wall'?13:0),39,r.image,ink,2);
      rect(x-20,54,40,3,wood);
    }
  }
  return {map,near,ticket,gifts,wheel,mask,loaves,ride,album};
})();
