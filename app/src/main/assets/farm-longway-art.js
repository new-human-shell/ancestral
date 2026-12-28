/* The long way home · a street that circles back on itself, even in
   the distance. Each skyline has an integral number of tiles per lap. */
'use strict';
window.FarmLongWayArt=(()=>{
  const ink='#161629',deep='#242441',sky='#4b537d',tv='#80e2db',rose='#ed7c85',
    red='#ae3f5c',aqua='#4eabb1',tree='#20616a',copper='#c46a51',orange='#ea9058',
    gold='#ffc568',lit='#fff0ae',white='#fffadc',blue='#636aa2',lilac='#ae99c0';
  const n=FarmArt.noise;
  const mod=(x,y)=>(x%y+y)%y;
  function star(a,x,y,c,m=2){
    a.r(x-m,y,m*2+1,1,c);a.r(x,y-m,1,m*2+1,c);a.r(x,y,1,1,white);
  }
  function air(a,v,t){
    const {r,e,f,line}=a;
    const colors=['#121733','#192047','#232c5c','#303865','#424579','#605986','#815e8c','#b36f92','#e38c93','#ffc998'];
    for(let i=0;i<10;i++)r(0,i*8,256,9,colors[i]);
    const end=v.end,light=end?tv:lit;
    for(let i=0;i<80;i++){
      const x=mod(n(i,3)-Math.round(v.camera/6),320),y=n(i,99)%58;
      if(i<7)star(a,x,y,i%2?lit:tv,1+Number((i+Math.floor(t/7))%7===0));
      else r(x,y,1,1,i%3?lilac:white);
    }
    const x=60+Math.round(6*Math.sin(t/56)),y=23;
    e(x,y,22,22,'#ffde7e0d');e(x,y,16,16,'#ffde7e1a');e(x,y,13,13,light);e(x-1,y-1,11,11,white);
    e(x+5,y-6,3,2,lit);e(x-7,y+2,2,3,lit);e(x+3,y+6,2,2,lit);
    for(let i=0;i<8;i++){
      const x=mod(n(32,i)-Math.round(v.camera/4+t/10),480)-72,y=33+n(52,i)%22;
      e(x,y,18,3,'#80668f');e(x+13,y-1,8,4,'#80668f');r(x-29,y+2,70,1,'#cb8da5');
      r(x-25,y+4,20,1,lilac);
    }
    for(let i=-1;i<20;i++){
      const p=Math.floor(v.camera/3),j=mod(Math.floor(p/16)+i,40);
      const x=16*i-mod(p,16),h=8+n(j,64)%31,y=82-h,c=j%2?'#423e65':'#35355b';
      r(x,y,15,h,c);r(x+2,y-3,7,4,c);
      if(j%4===2){r(x+9,y-12,1,13,c);r(x+9,y-12,1,1,rose);}
      for(let u=0;u<h-3;u+=5)for(let l=0;l<3;l++)
        if(n(j+u,l)%5<2)r(x+2+l*4,y+2+u,2,2,[rose,orange,gold,blue][n(l,j+u)%4]);
    }
    r(0,80,256,26,'#333661');r(0,79,256,1,rose);
    for(let i=0;i<78;i++)r(mod(n(i,17)-Math.floor(v.camera/2+t/6),320),81+n(i,11)%20,i%7+1,1,[rose,lilac,sky,blue][i%4]);
    for(let i=0;i<17;i++){
      const x=i*16-mod(Math.floor(v.camera/2),16);
      r(x,90,2,14,deep);r(x-1,90,4,1,lilac);
    }
    r(0,92,256,2,deep);r(0,98,256,1,deep);
  }
  function oak(a,x,y,h,q){
    const {r,e,line}=a;
    r(x-3,y-h,6,h,ink);r(x+1,y-h,2,h,'#654156');
    for(let i=0;i<7;i++){
      const dx=x+n(q,i)%45-22,dy=y-h-(n(q,i+7)%24);
      line(x,y-h+16,dx,dy,ink,3);
    }
    for(let i=0;i<14;i++){
      const dx=x+n(q,i)%45-22,dy=y-h-(n(q,i+7)%24);
      e(dx,dy,11,10,ink);e(dx,dy-2,10,8,'#233350');e(dx+3,dy-4,7,6,tree);
      r(dx+3,dy-8,5,1,aqua);r(dx+5,dy-6,5,1,'#378186');
      if(i%2)e(dx+2,dy+1,1,2,gold);
    }
  }
  function lamp(a,x,y,t,on=true){
    const {r,e}=a;
    r(x-2,y-54,4,54,ink);r(x,y-54,1,54,blue);r(x-4,y-7,8,7,ink);
    r(x-4,y-54,8,3,ink);r(x-3,y-62,6,9,on?white:sky);r(x-5,y-63,10,2,ink);
    r(x-2,y-65,4,3,ink);r(x,y-67,1,3,gold);
    if(!on)return;
    e(x,y-58,8,8,'#ffde7833');e(x,y-58,14,14,'#ffde781b');
    a.f([[x-2,y-56],[x+2,y-56],[x+30,y+7],[x-30,y+7]],'#ffda730c');
    for(let i=0;i<4;i++)r(x+Math.sin(t/7+i*2)*8,y-51+(i*23+Math.floor(t/4))%28,1,1,lit);
  }
  function shop(a,k,x,t,bits,on,c){
    const {box,r,e,f,text,line}=a;
    const trim=k===1?tree:k===2?red:'#64345d';
    const z=k===1?tv:k===2?lit:'#f598b2';
    box(x-54,29,108,77,trim,ink,rose);r(x-53,33,106,4,'#16162970');
    box(x-47,25,94,6,copper,ink,orange);
    if(k===1){
      for(let l=0;l<3;l++)r(x-30+l*10,14,2,12,ink);
      box(x-33,9,28,12,tree,deep,aqua);
      for(let l=0;l<4;l++)r(x-30+l*7,10,1,10,aqua);
      f([[x-36,9],[x-19,3],[x-2,9]],copper);
    }
    if(k===2){
      for(let j=0;j<2;j++){
        const u=j*6,y=16+8*j;
        f([[x-63+u,y],[x-32,y+3],[x,y],[x+27,y+3],[x+63-u,y],[x+46,y+8],[x-46,y+8]],red);
        r(x-48,y+6,96,2,rose);
        for(let i=-42;i<=42;i+=6)r(x+i,y+3,2,4,copper);
      }
    }
    if(k===5){
      e(x,28,32,15,red);e(x,28,30,14,rose);e(x,30,27,14,deep);
      for(let i=-4;i<=4;i++){
        const u=x+i*6,y=26-Math.round(9*Math.cos(i/3));
        e(u,y,1,1,i%2?gold:tv);
      }
      text(x,22,'PICTURES',lit);r(x-48,31,96,3,red);
    }
    for(let j=-43;j<41;j+=18){
      box(x+j,38,14,14,(on||j%5)?orange:blue,ink);
      r(x+j+1,40,12,6,lit);r(x+j+6,39,1,12,deep);r(x+j+1,47,12,1,deep);
      if(j%4){r(x+j+1,39,3,12,red);r(x+j+11,39,2,12,red);}
    }
    box(x-52,58,104,46,'#492940',ink);
    for(const s of [-1,1]){
      const w=x+16*s+(s<0?-33:0);
      box(w,73,34,24,on?lit:orange,deep,white);
      r(w+1,75,32,7,gold);r(w+1,74,32,3,copper);
      if(k===1){
        for(let j=0;j<2;j++){
          const p=w+3+15*j;
          box(p,79,13,17,white,deep);e(p+6,88,5,5,tree);e(p+6,88,4,4,aqua);
          e(p+6+2*Math.sin(j+t/4),88+2*Math.cos(j+t/4),2,2,on?c:rose);r(p+2,81,4,1,red);
        }
      }else if(k===2){
        r(w+1,90,32,6,copper);r(w+1,90,32,1,ink);
        for(let j=0;j<3;j++){
          const p=w+6+j*10;
          e(p,88,4,2,white);r(p-4,86,9,1,red);
          r(p+Math.sin(t/5+j)*2,81+j%2,1,3,white);
        }
      }else{
        r(w+1,74,32,22,'#342849');
        for(let j=0;j<3;j++){
          const b=(s>0?3:0)+j,p=w+7+10*j;
          e(p,84,4,6,bits[b]?lit:red);r(p,74,1,6,gold);r(p-2,90,5,1,rose);
          if(bits[b])e(p,84,6,9,'#ffd56733');
        }
      }
    }
    box(x-11,73,23,32,on?lit:copper,ink);
    if(!on){r(x-9,75,19,18,gold);r(x+6,92,2,2,ink);}
    else{r(x+6,75,4,29,copper);r(x-8,96,14,8,copper);}
    for(let j=-56;j<56;j+=8){
      const shade=j%16===0?z:trim;
      r(x+j,62,8,8,shade);e(x+j+4,70,4,3,shade);
    }
    box(x-37,53,74,12,ink,z);
    text(x,56,({1:'WASH - 24',2:'SOUP',5:'THE RIALTO'})[k],z);
    for(let i=-34;i<=34;i+=68)star(a,x+i,59,white,1);
  }
  function landmark(a,x,k,t,v){
    const {r,e,f,line,box,text}=a;
    const mark=v.stops[k],on=mark!=null,c=[tv,rose,lit][mark]||gold;
    const base=104;
    if([1,2,5].includes(k)){
      shop(a,k,x,t,v.switches,on,c);
      if(k===1){
        for(let j=-100;j<-49;j++)r(x+j,60+Math.round(5*Math.sin((j+100)/50*Math.PI)),1,1,ink);
        for(let j=0;j<4;j++){
          const p=x-94+j*11,y=61+Math.sin((j+.5)/4*Math.PI)*5;
          r(p,y,5,8,j%2?rose:tv);r(p+Math.sin(t/8+j)*2,y+6,6,3,j%2?rose:tv);
        }
      }else if(k===2)for(const j of [-1,1]){
        r(x+57*j,65,1,11,ink);e(x+57*j,80,5,8,red);e(x+57*j,79,4,6,rose);r(x+57*j-3,79,7,2,lit);
        r(x+57*j,88,1,4,red);
      }
    }else if(k===0){
      r(x-57,54,5,51,ink);r(x+50,54,5,51,ink);
      box(x-54,56,106,41,'#263452dc',deep);
      for(let j=-54;j<50;j+=27)r(x+j,57,2,41,ink);
      f([[x-63,54],[x-56,45],[x+55,45],[x+61,54]],red);r(x-56,45,112,2,rose);r(x-62,54,124,2,ink);
      box(x-20,41,40,12,ink,gold);text(x,44,'LAST TRAM',gold);
      box(x-48,63,21,25,lit,ink);line(x-45,70,x-31,82,red,2);line(x-44,82,x-31,65,tree,1);
      r(x-24,91,60,4,copper);r(x-24,90,60,1,lit);
      for(let j=-20;j<40;j+=50)r(x+j,95,3,10,ink);
      r(x+64,60,3,45,ink);box(x+59,56,14,14,red,white);text(x+66,60,'7',white);
      // A very small passenger checks the timetable.
      const q=x+20;
      e(q,85,5,5,ink);e(q,80,5,4,ink);
      for(let j=-3;j<5;j+=6){r(q+j-1,75,2,5,ink);r(q+j,79,1,1,lit);}
      line(q+2,87,q+10,85+Math.sin(t/9)*2,ink,2);
      if(on)r(q-4,83,9,2,c);
      else{
        r(q+7,79,2,8,ink);box(q+7,81,9,9,lit,red);e(q+11,84,8,8,'#ffd47828');
      }
    }else if(k===3){
      // The footbridge has three shallow bowls with water in them.
      for(let j=-60;j<60;j++){
        const y=82-Math.floor(17*Math.cos(j/60*Math.PI/2));
        r(x+j,y,1,3,copper);r(x+j,y,1,1,gold);
        if(j%9===0)r(x+j,y+3,2,102-y,deep);
      }
      for(let j=0;j<3;j++){
        const p=x+32*(j-1),glow=v.frog===j,y=glow?78:83,c=[tv,rose,lit][j];
        e(p,94,15,4,tree);e(p,92,13,2,aqua);
        e(p,y+3,8,5,tree);e(p,y+1,7,4,c);
        for(let j=-4;j<=4;j+=8){e(p+j,y-3,3,3,c);r(p+j,y-4,2,3,ink);}
        r(p-3,y+2,7,1,red);
        if(glow)star(a,p+6,y-14,c);
      }
    }else if(k===4){
      // Pass the telescope back and forth over the low rail.
      for(let j=-1;j<=1;j++)line(x,83,x+j*10,104,ink,2);
      const sign=mark===1?-1:1;
      line(x-8*sign,87,x+14*sign,69,ink,6);line(x-6*sign,87,x+14*sign,70,gold,4);
      e(x+17*sign,70,4,5,deep);e(x+18*sign,70,3,3,tv);
      for(let j=-34;j<39;j+=6){r(x+j,100,5,5,copper);r(x+j,100,5,2,lit);}
      const points=[
        [[-38,27],[-23,15],[-19,30],[-14,15],[8,27],[19,20],[10,34],[-25,38],[-38,27]],
        [[-23,41],[-25,20],[-11,29],[-4,15],[12,30],[24,18],[17,40],[-23,41]],
        [[-32,12],[-3,21],[15,14],[20,24],[32,30],[22,35],[-11,36],[-32,12]]
      ][mark??0];
      for(let l=0;l<points.length;l++){
        const [u,y]=points[l],p=points[l-1];
        if(p&&on)line(x+p[0],p[1],x+u,y,c+'88');
        star(a,x+u,y,c,1+(Math.floor(t/8+l)%4===0));
      }
    }else if(k===6){
      const y=57;
      for(let i=-1;i<=1;i+=2)line(x,y,x+i*22,104,ink,4);
      const point=i=>[x+Math.round(38*Math.cos(t/120+i*Math.PI/6)),y+Math.round(38*Math.sin(t/120+i*Math.PI/6))];
      for(let i=0;i<12;i++){
        const [u,w]=point(i);
        line(u,w,...point(i+1),deep,2);line(x,y,u,w,red);
      }
      for(let i=0;i<12;i++){
        const [u,w]=point(i);
        box(u-5,w-1,11,9,i%2?orange:red,ink);r(u-4,w+1,9,3,on?c:lit);
        if(i%3===mark||(!on&&!i))star(a,u,w-1,white);
      }
      e(x,y,7,7,red);star(a,x,y,lit,4);
      for(let i=-32;i<=32;i+=64){
        r(x+i,64,2,39,ink);e(x+i,72,4,5,gold);r(x+i-5,75,11,2,orange);r(x+i,77,1,2,ink);
      }
    }else{
      r(x-41,51,85,54,deep);r(x-10,26,9,27,ink);
      f([[x-49,51],[x-4,21],[x+50,51]],ink);f([[x-44,51],[x-4,27],[x+47,51]],'#5b425d');
      line(x-49,51,x-4,21,copper,2);line(x-4,21,x+50,51,copper,2);
      box(x-7,37,11,12,lit,ink);
      for(let j=0;j<3;j++){
        const p=x-33+j*25;
        box(p,56,18,17,on?lit:sky,ink);r(p+8,57,2,15,ink);r(p,61,17,1,ink);
        r(p+1,57,3,15,copper);r(p+13,57,3,15,copper);r(p-1,73,20,2,rose);
        if(on)e(p+9,65,13,13,'#ffd97114');
      }
      box(x-9,78,19,27,red,ink);r(x-7,80,15,9,on?lit:tv);r(x+6,93,2,2,white);
      r(x-18,76,37,3,copper);r(x-11,103,23,2,copper);
      for(let j=-60;j<61;j+=5)if(Math.abs(j)>21){r(x+j,88,3,17,lilac);r(x+j,90,5,1,white);}
      if(on){
        // A second moon in the pane above the door.
        e(x-2,42,3,3,white);e(x-2,42,11,11,'#fff89a41');
      }
    }
    if(k!==4&&k!==6)oak(a,x+89,104,30+7*(k%3),k+97);
    lamp(a,x-72,105,t,k!==5||on);
    if(on||v.end){
      for(let j=-103;j<=105;j++){
        const y=(k===0?17:34)+Math.round(10*Math.cos(j*Math.PI/104));
        r(x+j,y,1,1,deep);
        if(j%13===0){r(x+j,y+1,1,3,deep);e(x+j,y+4,2,2,j%3?c:white);e(x+j,y+4,4,4,'#ffe39d20');}
      }
    }
    if(!on&&!v.talking&&v.active===k){
      const y=(k===0?31:[1,2,5].includes(k)?68:k===4?49:48)+Math.sin(t/5)*2;
      f([[x-5,y],[x+5,y],[x,y+6]],white);r(x-3,y-2,7,2,gold);
    }
  }
  function roof(a,v,t){
    const {r,e,box,line,text,d}=a;
    const b=36+Math.round(4*Math.sin(t/20));
    for(let i=0;i<84;i++){
      const x=mod(n(i,191)-v.camera,320);
      r(x,82+n(i,3)%49,3+i%11,1,[sky,tv,gold,blue][i%4]);
    }
    // The tram rides along the power lines. There are seats but the
    // moon is so close to the glass that everybody stands up to see.
    r(0,b+65,256,2,ink);r(0,b+65,256,1,tv);
    for(let j=0;j<3;j++){
      const x=j*128-mod(v.camera,128);
      r(x,b+67,4,36,ink);line(x,b+82,x+17,b+67,ink,2);line(x,b+81,x-16,b+67,ink,2);
    }
    for(let j=0;j<4;j++){
      const x=69+j*39;
      e(x,b+60,5,5,ink);e(x,b+60,2,2,rose);
    }
    box(44,b+1,168,60,red,ink,orange);box(49,b+6,158,44,'#322743',ink);
    r(42,b,172,4,copper);r(43,b,171,1,gold);
    for(let j=0;j<5;j++){
      const x=53+j*31;
      box(x,b+9,26,39,'#97555b',ink);
      r(x+2,b+11,22,32,gold);r(x+3,b+16,20,24,lit);
      r(x+1,b+14,24,2,copper);
      r(x+2,b+13,22,1,white);
    }
    for(const [i,p] of v.party.entries()){
      const x=128+(1-i)*31,y=b+46;
      const face=(v.chime===i&&v.burst>6)?'down':i?'right':'left';
      if(i)FarmWireFigures.actor(a,p.key,x,y,face,0,1,false,v.age);
      else d.drawImage(v.look.frame(face,0),x-12,y-32);
      if(face==='down')star(a,x,b+8,white,3);
    }
    e(66,b+40,6,6,ink);e(66,b+34,5,4,ink);r(62,b+29,2,6,ink);r(69,b+29,2,6,ink);
    r(64,b+34,1,1,lit);r(68,b+34,1,1,lit);
    e(190,b+28,8,8,white);e(190,b+28,16,16,'#fffee547');
    box(44,b+46,168,12,red,ink,gold);text(128,b+50,'7   -   HOME',lit);
    e(211,b+51,3,3,lit);e(211,b+51,9,9,'#ffdb8944');
    for(let i=0;i<8;i++)star(a,mod(27*i-v.camera/3,256),118+Math.sin(t/6+i)*6,i%3?lit:tv);
  }
  function lane(a,v,t){
    const {r,e}=a;
    r(0,105,256,14,'#6c566b');r(0,105,256,1,lilac);
    for(let i=-1;i<12;i++){
      const x=i*24-mod(v.camera,24),k=Math.floor(v.camera/24)+i;
      r(x,106,1,13,deep);r(x+1,106,1,13,'#997082');
      r(x+1,116,22,3,'#453c5e');r(x+1,115,22,1,blue);
      r(x+1,116,8,1,lilac);
      for(let j=0;j<3;j++)r(x+2+n(mod(k,80),j)%18,107+j*3,n(j,mod(k,80))%4+1,1,j===2?lilac:sky);
    }
    r(0,119,256,22,ink);r(0,120,256,1,blue);r(0,124,256,1,sky);
    for(let i=0;i<60;i++){
      const x=mod(n(i,42)-v.camera,320);
      r(x,121+n(7,i)%20,3+i%10,1,i%3?sky:deep);
    }
    for(let j=-1;j<=1;j++){
      const k=Math.round(v.camera/240)+j,x=k*240+120-v.camera;
      if(x<-48||x>304)continue;
      e(x,116,30,5,'#343755');e(x,116,27,4,blue);
      r(x-18,112,27,1,lilac);r(x-24,114,18,1,tv);
      r(x-8,118,20,1,rose);r(x+8,116,18,1,lilac);
      if(!(v.wet&(1<<mod(k,8)))){
        const y=94+Math.sin(t/6)*2;
        e(x,y,7,7,'#ffcc6638');star(a,x,y,gold,3);star(a,x,115,lit,1);
      }else{
        e(x,115,5,3,lit);e(x-2,114,4,2,white);
      }
    }
  }
  function paint(d,t,v){
    const a=FarmPlacesArt.kit(d.canvas),{e,r}=a;
    const camera=v.camera=Math.round(v.x)-128+(v.ride?v.rideOffset:v.pan);
    air(a,v,t);
    if(v.ride)return roof(a,v,t);
    for(let k=Math.floor((camera-124)/240);k<=(camera+376)/240;k++){
      const x=k*240-camera;
      if(x>=-126)landmark(a,x,mod(k,8),t,v);
    }
    lane(a,v,t);
    for(const [i,p] of v.party.entries()){
      const x=Math.round(p.x)-camera,y=114-i,pose=p.lift>0?2:p.walking?1+Math.floor(p.step/5)%4:0;
      const face=v.talking?((i>0)===(v.party[0].facing>0)?'right':'left'):p.facing<0?'left':'right';
      e(x,y,8,1,deep);
      if(i)FarmWireFigures.actor(a,p.key,x,y-p.lift,face,pose,1,false,v.age);
      else d.drawImage(v.look.frame(face,pose),x-12,y-32-p.lift);
      if(v.carrier===i&&v.stops[0]!=null){
        const j=x+(face==='right'?9:-9),u=y-8-p.lift;
        r(j-3,u,7,6,red);r(j-2,u,5,5,lit);r(j-3,u-1,7,1,copper);e(j,u+2,8,8,'#ffda6922');
      }
      if(p.splash>0)for(let b=-3;b<=3;b++){
        const s=10-p.splash;
        r(x+b*(1+s/3),y-2-((b*b+1)%6)*Math.sin(s*.3),2,2,b%2?tv:white);
      }
    }
    d.save();d.globalAlpha=.46;
    // The street is wet enough to see some of the people below it.
    for(let j=1;j<10;j++)d.drawImage(d.canvas,0,114-j*2,256,1,Math.round(2*Math.sin(t/4+j*2)),120+j,256,1);
    d.restore();
    for(let j=0;j<4;j++){
      const q=Math.floor((camera*1.25)/160)+j,x=q*160-Math.round(camera*1.25);
      if(x<-50||x>306)continue;
      for(let k=0;k<16;k++){
        const h=x+n(k,mod(q,15))%70-30,y=133-n(mod(q,15),k)%5;
        e(h,y,10,5,ink);e(h,y-2,7,4,deep);e(h+1,y-4,4,2,tree);
        if(k%3===0)e(h+4,y-6,2,2,k%2?rose:gold);
      }
    }
    if(v.end&&v.wet===255){
      // With all eight reflections in the road, the moon gets companions too.
      for(let i=0;i<v.party.length;i++){
        const phase=i*2*Math.PI/v.party.length+t/90;
        const x=60+Math.round(6*Math.sin(t/56)+21*Math.cos(phase)),y=23+Math.round(17*Math.sin(phase));
        e(x,y,3,3,i?tv:rose);e(x-1,y,2,2,white);
      }
    }
    if(v.burst>0){
      for(let j=0;j<10;j++){
        const life=22-v.burst;
        star(a,128-v.pan+Math.round(Math.cos(j*2.4)*(life+1)*1.2),83+Math.round(Math.sin(j*2.4)*life)-life,(j%2?lit:tv),j%3+1);
      }
    }
  }
  return {paint};
})();
