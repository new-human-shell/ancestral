/* The old white stucco house is a memory, not a measured floor plan.
   The same stepped roofline fills the little print and the walkable hill. */
'use strict';
window.FarmCherokeeArt=(()=>{
  const ink='#36263b',wine='#703034',brick='#b84932',tile='#df673c',apricot='#ff9b54',
    cream='#ffefc1',milk='#fff9e8',stucco='#e4d4b9',sand='#c39269',gold='#ffcb5c',
    brown='#7e4a39',teal='#235559',mint='#6bb29b',aqua='#8dd6d6',slate='#445579',
    navy='#232b4d',pink='#dc4760',leaf='#5e973f',lime='#abd460',pine='#215644';
  const n=FarmArt.noise;
  function board(w,h){
    return FarmPlacesArt.kit(Object.assign(document.createElement('canvas'),{width:w,height:h}));
  }
  function crown(a,x,y,s){
    const {e,r}=a;
    e(x,y,s,Math.ceil(s*.75),pine);
    for(let i=0;i<26;i++){
      const u=x+n(x,i)%(s*2)-s,v=y+n(i,x)%s-s;
      const rad=4+i%7;
      e(u,v,rad,rad,pine);e(u,v-2,rad-1,rad-1,[leaf,'#417f44','#72ac47'][i%3]);
      r(u-3,v-rad,4,2,lime);r(u+3,v-rad+2,2,2,lime);
    }
  }
  function tree(a,x,y,h){
    const {line,e}=a;
    e(x,y,30,6,'#391c3944');
    line(x-4,y-8,x-6,y-h,ink,8);line(x-2,y-6,x-5,y-h,brown,5);
    for(const [dx,dy] of [[-14,9],[15,12],[-2,-6]]){
      line(x,y-24,x+dx,y-h+dy,brown,4);crown(a,x+dx,y-h+dy,16);
    }
  }
  function roof(a,x,y,w,h){
    const {r,f,line}=a;
    f([[x-5,y],[x+15,y-h],[x+w-15,y-h],[x+w+5,y]],wine);
    for(let j=1;j<h;j++){
      const u=15-Math.round(j*19/h),b=w-2*u;
      r(x+u,y-h+j,b,1,[wine,tile,apricot,brick][j%4]);
      for(let i=1;i<b;i+=6)r(x+u+i,y-h+j,1,1,i%4===1?wine:brick);
    }
    r(x-6,y,w+12,4,ink);r(x-5,y,w+10,2,brick);
    line(x-5,y,x+15,y-h,wine,2);line(x-4,y-1,x+15,y-h-1,apricot);
    line(x+w-16,y-h,x+w+4,y,wine,2);
  }
  function panes(a,x,y,w,h,night){
    const {r,box,line}=a;
    box(x-2,y-2,w+4,h+5,sand,milk);box(x,y,w,h,night?gold:slate,ink);
    r(x+2,y+2,w-4,4,night?cream:'#8fb9cd');r(x+1,y+7,w-2,1,cream);
    if(w>15)r(x+(w>>1),y+1,1,h-2,milk);
    line(x+2,y+h-5,x+6,y+h-9,night?milk:aqua);
  }
  function house(a,night){
    const {r,e,f,box,line}=a;
    // The third floor rises behind the two lower slopes.
    box(156,52,96,62,stucco,brown,milk);
    box(240,33,12,46,cream,brown);box(238,31,16,5,brown,ink,sand);
    f([[239,31],[246,25],[253,31]],wine);
    roof(a,156,56,86,18);panes(a,174,66,14,18,night);panes(a,213,66,14,18,night);
    box(189,94,88,75,stucco,brown,milk);r(191,98,84,9,'#b8a896');
    roof(a,186,94,94,18);
    panes(a,246,106,22,19,night);
    box(214,102,20,35,teal,ink,mint);box(217,105,14,14,night?gold:aqua,ink);
    r(230,123,2,2,gold);
    box(201,133,74,6,cream,brown);r(201,139,73,26,'#c09e8c');
    for(const u of [198,238,270])box(u,96,5,42,milk,brown);
    box(110,85,97,83,milk,brown,cream);
    f([[92,76],[110,85],[110,168],[92,159]],'#c0b6ab');
    f([[93,77],[111,60],[189,60],[207,85],[110,85]],stucco);
    roof(a,95,79,114,20);r(111,83,94,4,'#d5bfaa');
    for(const u of [122,156,185])panes(a,u,94,10,18,night);
    box(122,126,70,43,'#afa9ab',ink,cream);
    for(let j=0;j<5;j++){
      r(124,129+j*8,66,6,'#dad3be');
      for(let i=0;i<4;i++)box(126+i*16,130+j*8,14,4,j?'#cfc7b9':slate,'#ada59b',j?milk:'#90cbe1');
    }
    for(let j=0;j<10;j++){
      const x=214+j*2,y=135+j*4;
      r(x,y,31,5,brown);r(x+1,y,29,3,stucco);r(x+1,y,29,1,milk);
    }
    for(const u of [211,241]){
      f([[u,120],[u+23,161],[u+23,176],[u,140]],u===211?stucco:'#9d8783');
      line(u,119,u+22,159,ink,3);line(u,119,u+22,159,milk,2);
      r(u+21,160,4,16,cream);
    }
    for(const x of [115,198]){
      box(x,125,5,9,night?gold:cream,brown);r(x-1,124,7,2,ink);
      if(night)e(x+2,129,8,8,'#ffbf383c');
    }
    // The square stones curve up into the planted bank to the right.
    for(let i=0;i<8;i++)for(let j=0;j<2;j++)box(273+i*10,162+i*2-j*6,10,7,'#978c8b',slate,'#d6bbae');
  }
  function hill(a,t){
    const {r,e,f,line,sign,flowers}=a;
    a.meadow(86,t.night);
    for(const x of [45,115,156,279,343])tree(a,x,135,52+n(x,5)%37);
    r(0,177,380,128,'#aaa55b');
    f([[114,151],[266,154],[330,255],[34,255]],'#ded0ad');
    line(97,198,293,192,sand);line(165,170,147,254,sand);line(249,186,267,253,sand);
    for(let i=0;i<450;i++)r(n(i,67)%380,175+n(i,48)%81,2,1,i%2?'#8a673752':'#fff9b65b');
    house(a,t.night);
    tree(a,328,160,89);tree(a,51,171,73);
    for(const x of [12,40,68,89,301,346,370])crown(a,x,171,10);
    for(const x of [8,30,61,302,343])flowers(x,185,7);
    r(0,249,380,57,'#766776');r(0,251,380,3,'#554b60');r(0,254,380,2,stucco);
    for(let i=0;i<380;i+=32)r(i,285,18,2,gold);
    r(40,197,4,27,brown);sign(42,187,'CHEROKEE LN',teal);
    r(333,211,4,22,brown);sign(335,203,'PLAZA   ',teal);
    for(let i=0;i<4;i++)r(345+i,206+i,1,7-2*i,cream);
    r(124,241,4,13,brown);sign(126,235,'SAFARI PARK',teal);
    sign(190,278,'ESCONDIDO',wine);
    e(194,201,11,3,'#603d3244');r(194,188,2,9,cream);r(190,192,10,2,cream);
  }
  function beam(p,clock,night){
    if(night)return;
    const {rect:r,poly:f}=p;
    const at=251+Math.floor(4*Math.sin(clock*.25));
    for(const [dx,c] of [[22,'#fffbb62a'],[15,'#ffed951f'],[7,'#fff8c236'],[1,'#ffffed26']]){
      f([[at-dx,0],[at+dx,0],[209+dx,209],[172-dx,209]],c);
    }
    for(let j=0;j<22;j++){
      const y=Math.floor((n(2,j)%178+clock*(3+j%3))%187);
      r(at-y*.30+n(j,3)%36-18,y,1+(j%2),1,milk);
    }
    if(Math.sin(clock*2)>.1){r(194,187,2,12,milk);r(189,192,12,2,milk);}
  }
  let print;
  function postcard(d,clock){
    if(!print){print=board(380,306);hill(print,{night:false});}
    d.imageSmoothingEnabled=false;
    d.drawImage(print.d.canvas,6,0,368,220,0,0,184,110);
    d.save();d.scale(.5,.5);d.translate(-6,0);beam(FarmArt.brush(d),clock,false);d.restore();
  }
  function plaza(a,t){
    const {r,e,box,text,sign,flowers}=a;
    a.meadow(41,t.night);
    r(0,135,520,150,'#837382');r(0,129,520,52,'#e5bd8c');r(0,181,520,3,'#a1725f');
    for(let i=0;i<520;i+=24)r(i,130,1,50,sand);
    for(let x=0;x<520;x+=52)r(x,198,2,35,cream);
    for(let i=0;i<370;i++)r(n(i,17)%520,191+n(i,23)%78,2,1,'#322c4d40');
    box(14,49,492,89,sand,ink,cream);roof(a,14,60,492,20);
    const signs=[['GOOD SOURCE','COFFEE',teal],['','',slate],['FRANKIE S','BEER   WINE',wine],['CHICKEN LISA S','BURRITOS',brick],['','',slate]];
    signs.forEach(([name,sub,color],i)=>{
      const x=60+i*100;
      box(x-43,63,86,22,color,ink,cream);
      if(name){text(x,68,name,milk);text(x,76,sub,gold);}
      if(i===2||i===3)r(x+(i===2?12:20),67,1,3,milk);
      box(x-42,89,84,48,ink);panes(a,x-36,96,23,28,!!name&&t.night);panes(a,x+13,96,23,28,!!name&&t.night);
      box(x-9,94,18,43,color,ink,mint);box(x-6,98,12,29,!!name&&t.night?gold:slate,ink);
      r(x+4,115,2,5,gold);
      for(let j=0;j<14;j++)r(x-42+j*6,85,6,8,j%2?(name?color:'#967b72'):cream);
      if(!name){
        for(const u of [x-37,x+12]){r(u,96,25,29,stucco);r(u+2,98,21,20,'#dfbf9e');}
        sign(x,104,'FOR LEASE',brick);
      }
      box(x+44,66,10,74,stucco,brown,milk);box(x+42,132,14,7,brown,ink,sand);
      box(x-43,134,12,9,brick);flowers(x-42,135,3);
      if(name&&t.night)e(x,130,27,14,'#ffd25928');
    });
    sign(260,24,'ESCONDIDO HILLS',teal);sign(261,256,'CHEROKEE LN',teal);
    for(const x of [9,506])tree(a,x,183,45);
    for(const [x,c] of [[76,pink],[181,aqua],[385,cream]]){
      e(x,225,17,6,'#34243677');box(x-15,198,30,27,c,ink,milk);
      box(x-13,195,26,15,slate,ink,c);r(x-10,197,15,1,aqua);
      r(x-13,216,6,4,gold);r(x+7,216,6,4,gold);box(x-6,217,12,5,cream);
    }
  }
  function stair(a,x,y,up){
    const {r,box,text}=a;
    box(x-20,y-42,40,43,brown,ink);
    for(let j=0;j<8;j++){
      const off=up?8-j:j;
      r(x-19+off,y-39+j*5,37-off*2,3,sand);r(x-19+off,y-39+j*5,37-off*2,1,cream);
    }
    box(x-16,y-51,32,13,teal,ink,mint);
    text(x,y-47,up?'UP':'DOWN',cream);
  }
  function couch(a,x,y,c){
    const {box,r}=a;
    for(const dx of [1,55])r(x+dx,y-7,6,9,ink);
    box(x,y-32,62,31,c,ink,cream);box(x+5,y-26,52,18,c,ink);
    for(const dx of [5,31])box(x+dx,y-14,26,10,c,ink,cream);
    for(const dx of [-2,54])box(x+dx,y-22,10,19,c,ink,cream);
    box(x+7,y-24,13,13,gold,brown,cream);r(x+12,y-21,2,5,brick);
  }
  function floor(a,id,t){
    const {r,e,f,box,line,table,window:glass,crate,room,sign,books,rug}=a;
    const low=id==='house',high=id==='top';
    room(low?'#9fadaf':high?'#89b5b0':'#ffcd82',low?'#cad7d5':high?'#bfe1cf':cream,0,65);
    if(!low){
      glass(115,16,44,36,t.night);glass(173,16,44,36,t.night);
      if(!t.night)for(let i=0;i<2;i++)f([[115+i*58,51],[159+i*58,51],[119+i*58,174],[61+i*58,174]],'#fffaaf42');
      rug(90,102,154,72,high?[teal,mint,cream]:undefined);
    }
    if(low){
      r(9,67,322,177,'#908d98');
      for(let y=75;y<247;y+=27)for(let x=9;x<327;x+=32){
        r(x,y,31,1,'#6a6c87');r(x,y,1,26,'#777688');r(x+4,y+5,4,1,'#b1aca4');
      }
      box(93,15,125,55,slate,ink,mint);
      for(let i=0;i<4;i++)for(let j=0;j<5;j++)box(98+j*23,20+i*11,23,11,i?'#d4c5ad':aqua,slate,milk);
      for(const x of [24,60]){
        box(x,43,34,47,milk,ink);r(x+3,47,22,5,aqua);r(x+26,47,4,5,slate);
        e(x+16,69,13,13,slate);e(x+16,69,10,10,aqua);e(x+16,71,8,7,cream);
      }
      stair(a,293,86,true);
      for(const [x,y] of [[249,143],[285,146],[271,125]])crate(x,y,'MOVE');
      for(const x of [36,65]){e(x,174,13,13,ink);e(x,174,10,10,stucco);e(x,174,8,8,'#908d98');}
      line(36,174,44,151,teal,3);line(65,174,44,151,brick,3);line(39,163,62,162,brick,3);
      line(59,156,65,174,ink,2);r(53,156,12,3,teal);
    }else if(high){
      stair(a,46,83,false);
      glass(276,12,36,42,t.night);
      box(235,139,74,69,milk,brown,cream);box(234,121,76,19,sand,brown,cream);
      box(242,133,27,16,cream,sand,milk);box(272,133,27,16,cream,sand,milk);
      for(let j=0;j<4;j++)for(let i=0;i<6;i++)box(236+i*12,153+j*13,12,13,[teal,mint,cream][(i+j)%3],teal);
      table(54,188,62);books(28,162,5);
      box(54,139,23,25,cream,brown,gold);
      for(let i=0;i<6;i++)r(120+i*5,37,2,13,i%2?'#e4e0bd':'#558094');
    }else{
      stair(a,46,85,false);stair(a,293,85,true);
      box(258,123,65,65,brick,ink,apricot);
      for(let j=0;j<7;j++)for(let i=0;i<4;i++)box(259+i*15+(j%2)*3,126+j*8,15,8,tile,wine,apricot);
      box(269,151,43,36,ink,wine);box(254,120,73,8,brown,ink,sand);
      for(const x of [264,305])box(x,110,10,11,mint,teal,cream);
      table(53,178,71);box(16,146,74,19,milk,sand,cream);
      e(60,153,11,4,teal);for(let i=0;i<4;i++)e(54+i*4,150-i%2*3,4,4,i%2?tile:gold);
      line(27,152,36,149,brown,2);couch(a,137,136,teal);
    }
    if(!high)sign(170,226,'CHEROKEE LN',teal);
  }
  function roomDetails(p,id,clock,s){
    const {rect:r,ellipse:e,poly:f}=p;
    if(id==='house'){
      const t=clock*2;
      e(76+5*Math.cos(t),69+5*Math.sin(t),2,2,pink);
      if(!s.paper){r(279,129,13,9,cream);r(281,131,8,1,teal);}
    }else if(id==='up'){
      for(let i=0;i<6;i++){
        const x=272+i*6,y=169+Math.round(7*Math.sin(clock*3+i*9));
        f([[x,184],[x+4,y],[x+8,184]],i%2?gold:tile);r(x+2,179,3,4,milk);
      }
      if(s.drawing){r(30,151,18,11,stucco);r(31,151,16,9,cream);r(36,154,6,3,brick);r(38,151,2,9,gold);}
    }else{
      if(s.print){
        r(57,142,17,17,aqua);r(59,149,12,9,cream);r(58,147,13,3,brick);r(64,153,5,5,teal);r(68,142,3,15,gold);
      }
      if(s.framed){r(80,150,12,12,cream);r(82,154,8,3,tile);r(84,151,1,10,gold);}
    }
  }
  function shop(a,bar,t){
    const {box,r,e,text,table,sign}=a;
    a.room(bar?'#54334e':'#d99553',bar?'#734354':'#f8be60',0,57);
    if(bar){
      for(const x of [82,239]){
        box(x-32,11,64,39,ink,navy);r(x-14,49,28,4,navy);
      }
      for(let j=0;j<2;j++){
        for(let i=0;i<8;i++){
          const x=128+i*9,y=23+j*19;
          box(x,y-5,7,12,i%2?pine:wine,ink);r(x+2,y-11,3,7,i%2?pine:wine);
          r(x+1,y-2,5,4,cream);
        }
        box(125,30+j*19,78,4,sand,brown);
      }
      sign(39,136,'BEER',teal);sign(39,149,'WINE',wine);
    }else{
      box(83,13,169,37,teal,ink,mint);text(167,20,'CHICKEN LISA S',gold,2);r(209,19,2,5,gold);
      text(166,36,'CHARBROILED    BURRITOS    TACOS',cream);
      for(let i=0;i<8;i++)r(89+i*20,43,11,1,mint);
      a.window(284,18,33,31,t.night);
    }
    box(69,88,202,31,bar?wine:brick,ink,sand);box(64,80,212,22,bar?brown:cream,ink,milk);
    for(let j=0;j<10;j++)r(74+j*20,103,1,13,bar?brown:wine);
    if(bar){
      for(const x of [90,124,158,192,226,260]){
        e(x,142,8,4,ink);r(x-2,123,5,16,ink);r(x-1,128,2,10,mint);
        e(x,122,11,8,ink);e(x,121,10,6,wine);r(x-5,117,10,1,pink);
        e(x,94,5,2,cream);
      }
      sign(170,107,'FRANKIE S',teal);r(182,110,1,3,cream);
    }else{
      for(let i=0;i<7;i++){
        box(94+19*i,83,17,12,slate,ink,milk);r(96+19*i,85,13,8,[leaf,brick,brown,gold,milk,tile,teal][i]);
      }
      box(239,69,27,26,mint,ink,milk);box(241,72,22,13,slate);r(245,76,13,3,aqua);
      sign(170,107,'ORDER HERE',brick);
    }
    for(const x of [51,281]){
      table(x,210,67);
      for(const u of [-20,18]){
        e(x+u,187,7,4,cream);e(x+u,187,5,2,sand);
      }
      box(x-4,172,8,13,slate,ink);r(x-2,169,5,10,cream);
    }
    sign(bar?304:34,145,bar?'BURRITOS':'BAR',bar?brick:teal);
    sign(170,227,'PLAZA',teal);
  }
  function bout(p,x,y,t){
    const {rect:r,ellipse:e}=p;
    r(x,y,56,30,slate);r(x,y+11,56,19,navy);
    for(let i=0;i<30;i++)r(x+n(i,91)%53,y+n(i,64)%10,2,2,[cream,pink,aqua,navy][i%4]);
    r(x+4,y+19,48,9,mint);
    for(const j of [10,14,18])r(x+4,y+j,48,1,j===14?milk:brick);
    for(const u of [3,50])r(x+u,y+7,3,20,ink);
    for(const s of [1,-1]){
      const u=x+27+s*Math.round(8+3*Math.cos(t*4)),v=y+19+Math.round(2*Math.cos(t*8+s)),c=s===1?pink:aqua;
      e(u,y+24,6,2,teal);r(u-4,v,3,5,c);r(u+1,v,3,5,c);
      r(u-5,v+3,3,3,ink);r(u+2,v+3,3,3,ink);
      r(u-4,v-7,8,8,c);r(u-3,v-13,6,6,sand);r(u-3,v-13,6,2,c);
      r(u+(s===1?-8:2),v-7,6,3,apricot);r(u-8*s,v-7+Math.round(2*Math.sin(t*4)),3,3,c);
    }
    r(x+4,y+22,48,1,milk);r(x+23,y+28,12,2,gold);
  }
  function ring(d,t){
    const p=FarmArt.brush(d);
    p.rect(0,0,154,66,ink);
    d.save();d.translate(21,3);d.scale(2,2);bout(p,0,0,t);d.restore();
    for(let j=0;j<7;j++)for(const x of [8,142])p.rect(x,8+j*8,4,4,j===Math.floor(t*3)%7?milk:gold);
  }
  function map(id,t,pocket){
    const area=id.slice(9),outside=area==='lane',shops=area==='plaza',bar=area==='bar';
    const w=outside?380:shops?520:340,h=outside?306:shops?284:254;
    const a=board(w,h),targets=[],blocks=[],seats=[];
    const top=outside?178:shops?139:58;
    const block=(key,x,y,w,h)=>blocks.push({key,x,y,w,h});
    function door(id,to,label,x,y,dir='up',width=48,height=43){
      const dx=dir==='left'?1:dir==='right'?-1:0,dy=dir==='up'?1:dir==='down'?-1:0;
      targets.push({kind:'portal',to,id,label,x,y,dir,arrival:{x:x+22*dx,y:y+22*dy},
        hitbox:{x:x-width/2,y:y-(dy===1?height:Math.floor(height/2)),w:width,h:height}});
    }
    function prop(id,label,x,y,w,h,depth=0){
      const left=x-w/2;
      if(depth)block(id,left,y-depth-7,w,depth);
      targets.push({kind:'look',cherokee:true,id,label,x,y,hitbox:{x:left,y:y-h-5,w,h}});
    }
    function seat(x,y,face='down'){seats.push({x,y,face,fixed:true});}
    if(outside){
      hill(a,t);
      door('exit','escondido','Back to the moving boxes',190,286,'down',64,28);
      door('safari-park','safari-park','Shuttle to San Diego Zoo Safari Park',126,253,'up',72,26);
      door('garage','cherokee-house','Through the garage',157,181,'up',72,60);
      door('front','cherokee-up','Front steps · main floor',237,181,'up',52,82);
      door('plaza','cherokee-plaza','Escondido Hills Plaza',338,221,'right',62,40);
      prop('beam','The light on Cherokee Lane',195,210,28,28);
      prop('steps','On the steps',255,207,48,18);
      block('tree',16,170,72,22);block('bed',293,170,69,21);
    }else if(shops){
      plaza(a,t);
      door('exit','cherokee-lane','Uphill to Cherokee Lane',260,263,'down',72,30);
      door('bar','cherokee-bar','Frankie’s · beer and wine',260,145,'up',84,83);
      door('lisa','cherokee-lisa','Chicken Lisa’s · burritos',360,145,'up',84,83);
      prop('coffee','Good Source Coffee',60,151,82,84);
      prop('empty','An empty shop',160,151,84,84);
      prop('empty2','A vacant storefront',460,151,84,84);
      for(const x of [76,181,385])block('car',x-16,197,32,29);
    }else if(bar||area==='lisa'){
      shop(a,bar,t);
      door('exit','cherokee-plaza','Escondido Hills Plaza',170,234,'down',60,25);
      door('pass',bar?'cherokee-lisa':'cherokee-bar',bar?'Chicken Lisa’s':'Frankie’s · the bar',
        bar?305:34,151,bar?'right':'left',58,26);
      block('counter',66,82,208,35);
      for(const x of [51,281])block('booth',x-34,177,68,33);
      if(bar){
        seat(120,74);seats.push({x:204,y:74,path:[{x:204,y:74},{x:243,y:74}]});
        seat(124,136,'up');seat(226,136,'up');
        prop('tv','The wrestling match',82,68,64,54);
        prop('stools','A seat at Frankie’s',173,150,108,29);
      }else{
        seat(151,74);
        prop('menu','The menu',213,126,106,45);
        prop('window','The window table',281,218,76,44);
      }
    }else{
      floor(a,area,t);
      if(area==='top'){
        door('exit','cherokee-up','Down to the front room',46,94,'up');
        prop('glass','The view from upstairs',293,72,52,56);
        prop('frame','By the bed',54,197,69,65,39);
        block('bed',234,121,77,87);
      }else{
        const low=area==='house';
        door('exit','cherokee-lane','Outside · Cherokee Lane',170,233,'down',74,26);
        door('up',low?'cherokee-up':'cherokee-top',low?'Up to the kitchen':'Top floor',293,96);
        if(low){
          prop('box','The last box',283,181,76,54,38);
          prop('laundry','A red sock',60,100,73,59,38);
          block('bike',25,152,57,35);
        }else{
          door('down','cherokee-house','Down to the garage',46,94);
          prop('fire','The hearth',288,198,64,76,46);
          prop('table','The kitchen counter',54,188,74,44,32);
          block('couch',136,104,66,34);
        }
      }
      if(area!=='top')block('stairs',272,52,42,35);
      if(area!=='house')block('stairs',25,53,42,33);
    }
    return {w,h,targets,blocks,seats,spots:{},bounds:{x:9,y:top,w:w-18,h:h-top-10},
      spawn:targets[0].arrival,paint(d,p,clock){
        d.drawImage(a.d.canvas,0,0);
        if(outside)beam(p,clock,t.night);
        else if(bar){
          for(const x of [54,211])bout(p,x,15,clock);
        }else if(!shops&&area!=='lisa')roomDetails(p,area,clock,pocket());
      }};
  }
  return {map,ring,postcard};
})();
