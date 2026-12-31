/* Stone Hill. The pillars, windows and seating stay on the cached floor.
   Tabletops can hide a patron's lap, and only occupied desks draw power. */
'use strict';
window.FarmCafeArt=({box,text,light,noise,pastry})=>{
  const ink='#392228',cherry='#74342a',oak='#ad6035',gold='#ebb25b',cream='#ffebae',green='#304b38';
  function mug(p,x,y){
    const {ellipse:e,rect:r}=p;
    e(x+1,y+5,5,2,'#743827');e(x+1,y+4,5,2,'#fce4ab');
    e(x+4,y+2,2,2,cream);r(x+4,y+2,2,1,oak);
    r(x-3,y,7,5,'#dfa66c');r(x-2,y,5,5,'#fff6ce');
    e(x,y,3,1,'#ffe7b2');r(x-2,y,5,1,ink);r(x-1,y+2,2,2,green);
  }
  function plant(p,x,y,n=1){
    const {ellipse:e,rect:r,poly:f}=p;
    e(x,y,10,3,'#45212c69');box(p,x-6,y-10,12,11,cherry,ink,gold);
    r(x-4,y-9,3,9,'#cb6633');box(p,x-8,y-11,16,4,'#df803a',ink,'#ffbc66');
    for(let i=0;i<8;i++){
      const side=i%2?-1:1,u=x+side*(8-i+noise(i,x)%4),v=y-12-i*2*n;
      f([[x,y-10],[u,v+2],[u+2*side,v-4],[u-3*side,v-2]],i%3===0?'#3b5835':'#567139');
      f([[x,y-12],[u,v],[u+2*side,v-4],[u-3*side,v-2]],i%3===0?'#6c963f':'#94a948');
      r(u-side,v-3,2,1,'#d2d661');
    }
  }
  function pendant(p,x,y){
    const {rect:r,ellipse:e}=p;
    r(x,4,1,y-4,ink);r(x-2,y-2,5,4,ink);r(x-1,y-1,2,2,gold);
    light(p,x,y+10,17,17);e(x,y+6,5,6,'#672126');e(x,y+6,4,6,'#cc382b');
    r(x-5,y+6,11,5,'#9c2330');r(x-4,y+5,8,6,'#ea4029');r(x-2,y+2,2,8,'#ff9552');
    for(let i=-3;i<=3;i+=2)r(x+i,y+7,1,2,'#ffba62');
    r(x-5,y+11,11,1,'#821b22');r(x-4,y+11,9,1,'#ffd972');r(x-2,y+12,5,1,'#fff7c5');
    light(p,x,y+15,11,8);
  }
  function windowLight(p,night){
    const {rect:r,poly:f,ellipse:e}=p;
    box(p,172,10,39,40,oak,ink,gold);
    box(p,174,12,35,35,night?'#323659':'#a4e7ef','#643733');
    r(175,25,33,20,night?'#505177':'#dcf8de');
    e(196,22,5,5,night?'#ffe3af':'#fffcdc');
    if(night){e(194,20,5,5,'#323659');for(const x of [177,180,188,203])r(x,14+x%7,1,1,cream);}
    for(let i=0;i<7;i++){
      const x=177+i*5,y=39+noise(x,i)%4;
      e(x,y,3,3,night?'#26373b':'#78ad70');
      e(x,y-2,3,3,night?'#36535d':'#aec95d');
      r(x+1,y-3,1,1,night?'#e5af56':'#ffee9d');
    }
    r(175,44,33,2,night?'#304640':'#b9d674');
    for(const x of [177,195])f([[x,36],[x,31],[x+10,15],[x+10,20]],'#fffef85e');
    r(191,13,2,33,'#915637');r(192,13,1,33,cream);r(175,24,33,2,'#915637');r(175,25,33,1,cream);
    box(p,171,47,41,4,oak,ink,cream);
    if(!night){
      light(p,193,42,27,27);
      for(const x of [177,194])f([[x,53],[x+14,53],[x-15,101],[x-32,101]],'#fff0a326');
    }
  }
  function hearth(p){
    const {rect:r}=p;
    r(9,3,43,67,ink);r(10,4,40,65,'#a9734e');
    for(let i=0;i<9;i++){
      const y=5+7*i,split=24+(i%2)*12;
      for(const [x,width] of [[13,split-13],[split+1,49-split]]){
        const stone=noise(x,y);
        r(x,y,width,6,['#d19b6a','#c99063','#dba778','#deb078'][stone%4]);
        r(x,y,width,1,'#edc590');r(x+2,y+3,3+stone%6,1,'#b076543d');
        r(x+width-3,y+2,1,1,'#f3dba2');
      }
      r(10,y,3,6,'#916246');
    }
    r(50,4,2,64,'#805130');r(51,4,1,64,'#613427');
    box(p,8,65,45,6,'#945636',ink,'#efbf80');
    light(p,31,20,18,16);r(28,6,7,2,ink);r(29,8,5,1,cream);
    box(p,15,26,33,20,'#271c21','#50282a','#62392a');
    r(17,28,29,16,'#351d1c');r(18,41,27,2,'#6e3120');
    r(15,46,33,2,'#f0c190');
  }
  function flames(p,t){
    const {rect:r,ellipse:e}=p;
    const beat=Math.round(t*8);
    light(p,31,40,14,7);
    for(const x of [20,24,28,33,38,42]){
      const n=noise(x,beat),h=3+n%4+(x===33?4:0);
      e(x,40,3,2,'#c0391a');
      for(let i=0;i<h;i++){
        const u=x+Math.round(Math.sin(i*.5+t*4+x));
        r(u-1,39-i,i<h-2?3:1,1,i<h-3?'#ff9e22':'#ff6514');
        if(i<h-3)r(u,39-i,1,1,'#fff487');
      }
      r(x-1,41,4,1,'#452025');r(x-1,40,3,1,'#854420');r(x+1,40,1,1,'#ffb133');
      if(n%3===0)r(x,38-h,1,1,'#ffb645');
    }
    r(18,42,28,1,ink);
    e(31,40,19+(beat%3),8,'rgba(255,126,40,.09)');
  }
  function backWall(p){
    const {rect:r,ellipse:e,poly:f}=p;
    // Three framed pieces form a continuous painting of a wheat field.
    for(let i=0;i<3;i++){
      const x=55+i*13;
      box(p,x,12,12,23,'#ae4b30',ink,gold);
      if(i===1)e(x+6,19,4,4,'#ffce66');
      f([[x+1,28],[x+11,20+i*2],[x+11,34],[x+1,34]],'#df8b38');
      for(let u=3;u<10;u+=3){
        const h=4+noise(u,x)%7;
        r(x+u,34-h,1,h,'#efb94b');r(x+u-1,34-h,2,2,cream);
      }
    }
    box(p,99,11,43,23,green,ink,cream);
    text(p,120,24,'PANERA',cream);
    e(120,18,8,3,'#f6ba4c');r(112,19,17,1,'#de8739');
    for(const x of [116,120,124]){r(x,16,1,2,cream);r(x+1,17,1,2,cream);}
    box(p,147,12,22,23,'#57312d',ink,gold);
    for(let y=16;y<32;y+=3){r(150,y,6+noise(y,9)%5,1,cream);r(163,y,3,1,gold);}
    // A shallow ledge above the service counter.
    box(p,52,38,116,5,oak,ink,'#ffcc73');
    for(let i=0;i<6;i++)r(88+i,32-i%3,1,6+i%3,'#ffce71');
    r(86,34,10,4,'#823528');r(86,34,10,1,'#c75531');
  }
  function counter(p){
    const {rect:r,ellipse:e}=p;
    box(p,52,51,131,20,'#753b2b');
    for(let i=56;i<182;i+=7){r(i,56,5,12,'#96502e');r(i,57,1,11,'#ae6630');}
    r(52,69,130,1,'#552e27');box(p,52,47,131,8,oak,ink,'#ffd18a');
    // A glass case with wooden trays, scored loaves and iced ring pastries.
    box(p,53,39,38,28,'#57332b',ink,'#fbbf73');
    for(const x of [63,80]){
      pastry(p,x,46);
      e(x,59,6,4,'#b55d28');e(x,58,5,3,x===63?'#fcc659':'#ffb5a7');
      e(x,58,2,1,'#7f3a22');r(x-3,57,2,1,cream);r(x+2,56,2,1,cream);
    }
    for(const y of [50,63]){r(54,y,36,2,'#c17546');r(54,y,36,1,'#fed48a');}
    for(const x of [56,73])for(let i=0;i<14;i++)r(x+i,59-i,3,1,'#b5faff4f');
    r(71,41,1,24,'#d6a063');r(55,41,33,1,cream);
    for(let i=0;i<4;i++){r(95,46-i*2,7,2,'#e4b781');r(94,45-i*2,9,1,'#fff7cc');}
    // Small touch screen above the counter edge, with an illuminated keypad.
    box(p,107,62,20,6,ink,ink,'#cf9d78');r(114,54,5,11,'#38252b');
    box(p,107,37,19,23,'#26313a',ink,'#d8b597');
    r(109,40,15,17,'#fff0bd');r(109,40,15,7,'#327150');text(p,116,41,'SIP','#fffdec');
    for(let j=0;j<3;j++)for(let i=0;i<3;i++)r(111+i*4,48+j*3,3,2,j===2&&i===2?'#de6648':'#66816b');
    for(let i=0;i<3;i++){
      const x=150+i*11;
      box(p,x,36,10,18,'#ab8a6c',ink,cream);r(x+1,38,2,11,'#eae0c6');r(x+7,39,1,9,'#f0cda9');
      r(x,35,10,3,'#32272a');r(x+2,34,6,1,cream);
      r(x+1,41,8,3,['#812d2b',green,'#512f48'][i]);r(x+3,42,4,1,cream);
      r(x+3,46,5,2,ink);r(x+5,47,2,4,ink);r(x+4,47,1,1,'#fff3c6');
    }
    box(p,150,56,32,10,green,ink,gold);text(p,166,59,'COFFEE',cream);
  }
  function chair(p,x,y){
    const {rect:r}=p;
    for(const u of [x-7,x+5])r(u,y-3,3,10,ink);
    box(p,x-8,y-15,17,20,cherry,ink,gold);
    box(p,x-7,y-14,15,13,'#cf8737',oak,'#fadc89');
    for(let i=-5;i<6;i+=3)for(let j=-11;j<-2;j+=4){r(x+i,y+j,1,1,'#a95b2e');r(x+i,y+j-1,1,1,'#fdca5d');}
    box(p,x-9,y-4,19,8,'#b65929',ink,gold);
  }
  function table(p,x,y,paper,scripture=false){
    const {rect:r,ellipse:e}=p;
    e(x,y+15,20,4,'#42212884');r(x-3,y,7,15,ink);r(x-2,y,3,14,oak);
    e(x,y+14,10,3,ink);e(x,y+13,9,2,cherry);r(x-2,y+9,3,5,oak);
    e(x,y+3,22,10,ink);e(x,y+2,22,10,'#74362a');e(x,y,22,10,'#e39142');
    e(x,y-1,21,9,'#b76131');e(x,y-2,20,8,'#ca763b');
    for(let i=0;i<9;i++)r(x-15+noise(i,y)%21,y-6+i,5+i%6,1,i%3?'#d68242':'#c16e32');
    if(paper){
      // The bedside edition, open to the classifieds.
      r(x-13,y-6,16,11,ink);r(x-13,y-7,16,11,'#f6dfa3');
      r(x-12,y-6,14,2,'#825147');r(x-12,y-3,6,5,'#a68663');
      for(let i=0;i<3;i++)r(x-5,y-3+i*2,7-i,1,'#866445');
    }else{e(x-6,y-1,10,5,cream);pastry(p,x-6,y-2);}
    if(scripture){
      // Blue cover, gilt page edges and a ribbon just clear of the classifieds.
      box(p,x+6,y-5,10,12,'#283961',ink,'#5d7392');
      r(x+8,y+4,8,2,gold);r(x+8,y+4,7,1,cream);r(x+12,y+4,2,4,'#a72039');
      r(x+7,y-4,1,8,'#4f6284');r(x+9,y-3,5,1,gold);r(x+10,y-1,3,1,cream);
    }else mug(p,x+10,y-5);
  }
  function booth(p,y){
    const {rect:r}=p;
    box(p,151,y-24,60,29,'#78402a',ink,gold);
    for(let i=0;i<6;i++){
      const x=153+i*9;
      box(p,x,y-21,10,19,'#d98b37','#975126','#ffd46d');
      r(x+1,y-19,1,14,'#edac4f');r(x+7,y-19,1,14,'#c4712b');
      for(let j=0;j<3;j++){r(x+4,y-17+5*j,2,2,'#b76a32');r(x+4,y-18+5*j,2,1,'#f8c15d');}
    }
    box(p,151,y-5,61,10,'#a14d26',ink,'#f1af4f');r(154,y-3,53,2,'#df8543');
    // The gold bolt stays visible from the aisle on narrow phones.
    box(p,150,y-25,12,14,green,ink,gold);
    p.poly([[156,y-23],[160,y-23],[157,y-19],[160,y-19],[153,y-12],[155,y-17],[152,y-17]],'#ffdb63');
    box(p,173,y-25,37,12,green,ink,'#ffd88c');text(p,185,y-21,'PLUG',cream);
    box(p,196,y-24,12,12,'#fff2ce',ink,'#fff9ed');
    r(199,y-21,2,4,ink);r(203,y-21,2,4,ink);r(201,y-16,2,2,ink);
  }
  function desk(p,y,active){
    const {rect:r}=p;
    for(const x of [155,199]){box(p,x,y+9,6,13,oak);r(x+1,y+12,4,3,cherry);}
    box(p,150,y-1,59,18,'#7c3e2b',ink,gold);
    r(151,y+1,57,12,'#c87837');r(151,y+12,57,2,'#f6b05b');
    for(let i=0;i<7;i++)r(153+noise(i,y)%40,y+1+i,12,1,'#b26535');
    box(p,155,y+3,25,9,'#c0a59a',ink,'#e8cdb3');
    if(active){
      r(178,y+8,25,2,ink);r(201,y-16,2,26,ink);
      r(180,y+8,21,1,'#505152');r(201,y-15,1,24,'#505152');
      box(p,198,y-21,8,7,'#52434b',ink,'#826558');r(200,y-19,3,2,'#9aff60');
      box(p,155,y-4,25,14,'#333343',ink,'#cdbea4');
      r(157,y-2,21,10,'#446877');r(158,y,4,1,'#d3f3df');r(162,y+1,1,1,cream);r(165,y+1,6,1,'#fff1cd');
      r(159,y+4,10,1,'#a3c9b0');r(159,y+6,6,1,'#ffef9b');r(156,y+10,23,1,'#e2d3b7');
    }else{
      r(156,y+5,23,5,'#aeabb0');r(156,y+9,23,1,'#655565');
      r(165,y+6,5,2,'#f5ede2');r(180,y+6,3,2,ink);
    }
    mug(p,190,y+1);
  }
  function floor(d,p,time){
    const {rect:r,ellipse:e}=p;
    r(0,0,222,224,'#2c1b27');
    for(let y=48;y<218;y+=8){
      r(8,y,206,8,'#69392d');
      for(let x=10-noise(y,9)%27;x<211;x+=32){
        const a=Math.max(x,10),w=Math.min(211,x+31)-a,h=noise(x,y);
        r(a,y,w,7,['#915737','#995c3e','#95563b','#9d5d3d'][h%4]);
        r(a,y,w,1,'#bc784847');
        if(w>12){r(a+2,y+2,7,1,'#b7704444');r(a+w-10,y+5,6,1,'#70343355');}
      }
    }
    r(8,5,206,49,'#8a4131');r(8,43,206,12,'#70372a');r(8,53,206,6,'#592931');
    for(let x=11;x<209;x+=9)r(x,45,1,8,'#54212c');
    box(p,6,3,211,6,cherry,ink,oak);
    for(const x of [4,211])box(p,x,5,7,213,'#8c472b',ink,gold);
    for(const [x,w] of [[4,87],[128,90]])box(p,x,215,w,6,cherry,ink,'#d9914d');
    box(p,91,201,37,14,green,ink,gold);text(p,110,205,'TOWN',cream);
    for(let i=0;i<4;i++)r(105+i,216+i,9-i*2,1,cream);
    r(11,56,200,20,'#3e1d243e');
    backWall(p);windowLight(p,time.night);hearth(p);counter(p);
    for(const [x,y] of [[54,20],[95,13],[145,16],[172,13]])pendant(p,x,y);
    light(p,32,74,25,17);
    for(const y of [120,178]){
      e(178,y+19,33,6,'#3b1a214f');booth(p,y);
      e(45,y+17,30,7,'#3919274d');
    }
    for(const [x,y] of [[47,110],[23,131],[82,130],[47,157],[21,185],[76,187]])chair(p,x,y);
    plant(p,22,92);plant(p,202,74);
  }
  function animate(d,p,t,time,layer,room){
    flames(p,t);
    layer(71,()=>{
      box(p,128,53,21,17,cherry,ink,gold);
      for(let x=130;x<147;x+=5)p.rect(x,59,3,10,oak);
      box(p,127,52,23,6,oak,ink,'#ffd486');
      mug(p,143,50);
    });
    for(const [id,y] of [['work',120],['work2',178]]){
      layer(y+22,()=>desk(p,y,room.working&&room.workSpot===id));
    }
    const scripture=FarmDay.eldersAtPanera(time);
    layer(137,()=>table(p,50,126,true,scripture));
    layer(193,()=>table(p,48,179,false));
    layer(211,()=>{plant(p,22,211);plant(p,198,211);});
    for(const [x,y] of [[60,118],[58,171],[190,119],[190,177],[161,34]]){
      if(y===118&&scripture)continue;
      for(let j=0;j<2;j++){
        const n=(t*5+5*j)%10;
        p.rect(x+1.5*Math.sin(t*3+j),y-n,2,1,n>7?'#fffed839':'#fffed892');
      }
    }
  }
  return {base:floor,animate};
};
