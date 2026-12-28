/* The back roads in enamel, wood and afternoon light. Terrain and the
   objects with depth are baked into one small canvas when entering a map. */
'use strict';
window.FarmBackroadArt=(()=>{
  const ink='#2d2841',bark='#633645',wine='#973946',red='#e54641',pink='#ff937a',
    peach='#ffa74f',sun='#ffdb61',milk='#fff0b6',white='#fffbea',pine='#26554e',
    leaf='#519557',lime='#abd55f',blue='#305389',aqua='#7ddcd2',lake='#34849b',
    sea='#216778',night='#39335c',plum='#855983',slate='#636787',clay='#bf6746',oak='#e19652';
  const noise=(x,y)=>FarmArt.noise(x,y);
  function wheel(a,x,y,m,n,rim=milk){
    const {e,line}=a;
    e(x,y,m,m,ink);e(x,y,m-2,m-2,rim);e(x,y,m-3,m-3,sea);
    if(m>5)for(let i=0;i<6;i++){
      const p=n*.17+i*Math.PI/3;
      line(x,y,x+(m-3)*Math.cos(p),y+(m-3)*Math.sin(p),rim);
    }
    e(x,y,2,2,ink);a.r(x,y,1,1,white);
  }
  function cycle(a,x,y,n=0,small=false,left=false){
    const {r,e,line}=a;
    const flip=left?-1:1,m=small?6:11,u=small?9:17,w=small?1:2;
    for(const side of [-1,1])wheel(a,x+side*u,y,m,n);
    function rod(l,t,v,b,c=red){
      line(x+l*flip,y+t,x+v*flip,y+b,ink,w+1);line(x+l*flip,y+t,x+v*flip,y+b,c,w);
    }
    rod(-u,0,0,0);rod(-u,0,-m,-m);rod(0,0,-m-1,-u);
    rod(-m,-m,m,-m);rod(0,0,m,-m);rod(u,0,m-1,-u,milk);
    r(x-(m+1)*flip-4,y-u-1,8,3,ink);r(x+(m-1)*flip-4,y-u-2,8,2,ink);
    e(x+m*flip,y-u-3,2,1,sun);e(x,y,w+1,w+1,ink);
    const v=x+Math.cos(n*.4)*m*.5,b=y+Math.sin(n*.4)*m*.5;
    line(x,y,v,b,milk,w);r(v-2,b,5,2,ink);
  }
  function daisy(a,x,y,m=1){
    for(let j=0;j<8;j++)a.e(x+Math.cos(j*.785)*m*2.5,y+Math.sin(j*.785)*m*2.5,m,m,white);
    a.e(x,y,m+1,m+1,sun);a.r(x-1,y,2,1,peach);
  }
  function sack(a,x,y,m){
    const {box,e,line}=a;
    e(x,y-m,m-1,m,oak);e(x,y-m,m-3,m-1,peach);
    for(let i=-1;i<=1;i++)line(x-3,y-m+i*4,x+3,y-m+i*4-2,bark);
    box(x-m,y-m+1,m*2,m,red,ink,pink);
  }
  function river(a,y,deep=false){
    const {r,w,h,e}=a;
    r(0,y,w,h-y,deep?blue:lake);
    for(let i=0;i<w;i++){
      const x=noise(i,y)%w,t=y+noise(i,9)%(h-y);
      r(x,t,3+i%11,1,(deep?[night,slate,sea]:[aqua,sea,'#5daeba'])[i%3]);
    }
    for(let j=0;j<4;j++)e(w-24-(j%2)*8,y+4+j*6,10-j*2,1,deep?plum:milk);
  }
  function bank(a,y,key,t){
    const {e,r,f,w}=a,late=t.night,autumn=t.month===9||t.month===10;
    a.horizon(y,late);
    for(let i=0;i<w;i+=12){
      const h=noise(i,10)%27+(key==='hill'?Math.floor((w-i)*.08):0);
      r(i,y-h,12,h,late?night:i%24?lake:sea);r(i+1,y-h+4,2,3,i%24?sun:aqua);
    }
    if(key==='gate'||key==='lights'){
      for(const x of [20,65,w-100,w-56]){
        const h=42+noise(x,4)%23;
        a.box(x,y-h,38,h,bark,ink,oak);
        r(x-2,y-h,42,4,red);r(x+2,y-h+6,34,2,clay);
        for(let i=0;i<4;i++)for(let j=1;j<4;j++)a.box(x+4+i*8,y-j*12,6,8,late?sun:aqua,ink,white);
      }
    }
    if(key==='hill'||key==='yard'){
      for(let i=0;i<w;i+=11){
        const h=12+noise(i,7)%28;
        f([[i-15,y],[i,y-h],[i+15,y]],late?blue:pine);
        f([[i,y-h],[i,y-4],[i+12,y-5]],late?night:leaf);
      }
    }
    for(const x of [4,43,w-46,w-7]){
      const z=y-8+noise(x,10)%15;
      r(x-3,z-50,7,57,bark);r(x-3,z-42,2,46,clay);
      for(let i=0;i<9;i++){
        const u=x-15+noise(x,i)%28,v=z-18-noise(i,x)%31;
        e(u,v,14,12,late?night:pine);e(u,v-4,13,10,late?blue:autumn?red:leaf);
        e(u-4,v-9,9,5,late?slate:autumn?peach:lime);
      }
    }
  }
  function route(a,t){
    const {box,r,text,f}=a,{roadSign:str,dir,x,y}=t;
    const m=Math.round(str.length*2.35)+4;
    if(str==='STAIRS'){
      for(let j=0;j<4;j++){
        box(x-18-j,y+j*4-4,36+j*2,5,slate,ink,milk);
      }
    }
    r(x-2,y-17,5,16,bark);r(x-1,y-17,1,16,oak);
    box(x-m,y-23,2*m,13,wine,ink,pink);text(x,y-19,str,white);
    const u=x+(dir==='left'?-8:dir==='right'?8:0),v=y-5;
    const arrow=(d,c)=>f(dir==='down'?[[u-4,v-2+d],[u+5,v-2+d],[u,v+4+d]]:
      dir==='left'?[[u+2,v-5+d],[u+2,v+5+d],[u-4,v+d]]:[[u-2,v-5+d],[u-2,v+5+d],[u+4,v+d]],c);
    arrow(2,ink);arrow(0,sun);
  }
  function object(a,k,x,y,n,s){
    const {box,r,e,line,f}=a;
    e(x,y,16,3,'#2a254556');
    box(x-13,y-10,26,10,clay,ink,oak);
    r(x-12,y-6,24,2,bark);box(x-15,y-13,30,5,oak,ink,peach);
    if(k==='radio'){
      box(x-12,y-26,24,14,blue,ink,aqua);line(x-9,y-26,x-4,y-33,ink);
      e(x-5,y-19,5,5,ink);e(x-5,y-19,3,3,slate);
      r(x+2,y-23,8,3,sun);r(x+3+n%6,y-23,1,3,red);e(x+6,y-16,2,2,milk);
    }else if(k==='photo'){
      box(x-10,y-28,20,17,lake,ink,aqua);wheel(a,x,y-20,6,n);
      line(x+4,y-16,x+10,y-24,white);
    }else if(k==='loaf'){
      sack(a,x-4,y-12,9);sack(a,x+5,y-12,7);
    }else{
      if(k==='chair')r(x-9,y-30,18,17,bark);
      box(x-12,y-24,24,12,k==='paper'?white:milk,ink,white);
      r(x-1,y-23,2,10,oak);
      for(let i=0;i<3;i++)r(x-10,y-22+3*i,7,1,slate);
      if(k==='flower'||k==='chair')daisy(a,x+5,y-19);
      if(k==='stem'||k==='plate')line(x+3,y-15,x+7,y-22,leaf,2);
      if(k==='plate'){line(x-14,y-27,x+13,y-27,blue,2);e(x+12,y-27,3,3,red);}
      if(k==='paper')r(x+2,y-22,7,6,red);
    }
    r(x-3,y-8,6,6,wine);r(x-1,y-7,2,4,sun);r(x-2,y-6,4,2,sun);
    if(s.gift?.day===undefined&&s.gift)e(x+9,y-12,2,2,red);
  }
  function basket(a,x,y,s){
    const {box,r,e,line}=a;
    if(s.pressRun)sack(a,x-10,y-12,9);
    if(s.photo)box(x,y-28,18,21,lake,ink,aqua);
    if(s.echo)wheel(a,x+12,y-19,7,0,sun);
    if(s.daisy){line(x,y-5,x-3,y-32,pine,2);daisy(a,x-3,y-32,2);}
    box(x-21,y-17,42,18,oak,ink,sun);
    for(let i=-18;i<19;i+=4)r(x+i,y-16,2,15,clay);
    for(let j=0;j<4;j++)r(x-20,y-14+j*4,40,2,j%2?peach:bark);
    box(x-23,y-19,46,5,red,ink,pink);
    box(x-5,y-17,11,11,milk,ink,sun);e(x,y-12,3,3,wine);r(x,y-13,1,3,sun);
  }
  function shed(a,k,x,y){
    const {box,r,e,line,f}=a;
    e(x,y,59,7,'#2a25458c');
    if(k==='lights'){
      box(x-49,y-57,98,11,sea,ink,aqua);
      for(const u of [x-37,x,x+37]){
        box(u-3,y-64,6,64,slate,ink,milk);
        box(u-11,y-64,22,42,blue,ink,aqua);
        for(let i=0;i<3;i++)e(u,y-56+i*12,5,5,[red,sun,lime][i]);
      }
    }else if(k==='ferry'){
      f([[x-54,y-17],[x+54,y-17],[x+41,y],[x-40,y]],bark);
      r(x-47,y-14,94,6,red);r(x-43,y-7,86,3,milk);
      box(x-28,y-45,56,27,oak,ink,sun);
      for(let u=-22;u<=18;u+=16)box(x+u,y-40,12,17,blue,ink,aqua);
      r(x-34,y-49,68,6,wine);r(x-7,y-70,3,21,ink);f([[x-4,y-69],[x+18,y-63],[x-4,y-57]],red);
      for(const u of [-38,38])wheel(a,x+u,y-15,7,0);
    }else if(k==='bank'){
      for(let i=-4;i<=4;i++)box(x+i*11-5,y-14-(i%2)*2,11,15,oak,ink,sun);
      for(const u of [x-37,x+36]){box(u-4,y-44,10,41,bark,ink,oak);r(u-5,y-45,12,4,milk);}
      for(let i=0;i<73;i++)r(x-36+i,y-39+Math.floor(Math.sin(i*.043)*12),1,3,milk);
      daisy(a,x-35,y-48,2);daisy(a,x+36,y-49,2);
    }else{
      for(const u of [x-41,x+41])box(u-5,y-52,11,52,clay,ink,peach);
      if(k==='gate'){
        for(let i=0;i<9;i++)box(x-34+i*8,y-28-(i%2)*5,5,28,pine,ink,lime);
        box(x-36,y-23,73,5,leaf,ink,aqua);
      }else if(k==='hill'){
        box(x-36,y-45,72,45,bark,ink,red);
        for(let j=0;j<2;j++)for(let i=-29;i<30;i+=5)box(x+i,y-40+j*18,6,15,[red,milk,aqua,leaf][(i+29+j)%4],ink,sun);
      }
      f([[x-57,y-45],[x,y-79],[x+57,y-45]],ink);
      f([[x-51,y-47],[x,y-76],[x+51,y-47]],wine);
      f([[x-47,y-47],[x,y-74],[x-17,y-47]],red);
      r(x-54,y-47,108,4,oak);
      if(k==='gate'){e(x,y-59,11,11,ink);e(x,y-59,9,9,milk);line(x,y-65,x,y-59,bark,2);line(x,y-59,x-6,y-59,bark,2);}
    }
    a.sign(x,y-(k==='bank'?19:43),({yard:'RACK',lights:'WAVE',hill:'GEARS',ferry:'FERRY',bank:'FORD',gate:'BELL'})[k],wine);
  }
  function floor(a,k,t,targets){
    const {r,e,w,h,box}=a;
    const wet=k==='bank'||k==='ferry',dim=t.night;
    bank(a,91,k,t);river(a,91,dim);
    const turf=dim?pine:wet?sea:leaf,grass=dim?sea:wet?lake:lime;
    r(0,111,w,h-111,turf);
    for(let i=0;i<490;i++){
      const x=noise(i,27)%w,y=115+noise(i,45)%154;
      e(x,y,5+noise(i,7)%10,2+i%3,grass);
      if(!wet&&i%13===0)daisy(a,x,y);
    }
    const doors=targets.filter(t=>t.roadSign);
    const paths=[[90,180,340,180],[215,174,215,122],[118,183,118,236],[312,183,312,236]];
    for(const t of doors)paths.push([t.x,t.y,Math.min(344,Math.max(88,t.x)),179]);
    for(let layer=0;layer<3;layer++)for(const [x,y,u,v] of paths){
      const count=Math.max(Math.abs(u-x),Math.abs(v-y));
      for(let j=0;j<=count;j+=3){
        const px=x+j*(u-x)/count,py=y+j*(v-y)/count;
        if(!layer)e(px,py+3,29,21,dim?night:bark);
        else if(layer===1)e(px,py,28,22,dim?blue:wet?clay:oak);
        else e(px,py-1,26,20,dim?slate:wet?oak:'#f5bd72');
      }
    }
    if(wet){
      for(const x of [24,78,131,299,352,406]){
        const y=122+noise(x,37)%8;
        e(x,y,12,4,pine);e(x+8,y+5,7,3,leaf);daisy(a,x+4,y-3);
      }
      for(let x=74;x<357;x+=14){
        r(x,160,1,37,clay);r(x+1,161,1,37,peach);
        r(x+3,163,2,2,bark);r(x+3,193,2,2,bark);
      }
      for(let y=128;y<153;y+=9)r(190,y,51,1,clay);
    }
    for(const x of [6,68,144,282,351,410]){
      const y=266+noise(x,89)%6;
      for(let j=0;j<8;j++){
        const u=x+noise(j,x)%30-15,v=y+noise(x,j)%8;
        e(u,v,9,8,dim?night:pine);e(u-2,v-4,8,6,dim?blue:leaf);e(u-4,v-7,4,3,dim?slate:lime);
        if(j===5)daisy(a,u,v-8);
      }
    }
    for(const x of [143,286]){
      e(x,125,11,3,'#311b3545');box(x-2,95,5,32,sea,ink,aqua);
      box(x-5,87,11,13,dim?sun:milk,ink,white);r(x-7,86,15,3,ink);
      a.f([[x-7,87],[x,81],[x+7,87]],wine);
    }
    for(let i=0;i<70;i++){
      const x=78+noise(i,5)%277,y=164+noise(i,9)%32;
      r(x,y,2+i%5,1,dim?night:clay);
    }
    for(let i=0;i<9;i++)r(73+i*34,179,17,2,milk);
    for(let x of [118,312]){
      e(x,234,41,7,'#2a25454f');box(x-34,216,68,20,bark,ink,oak);
      for(let j=0;j<3;j++)r(x-33,220+j*4,66,2,clay);
      box(x-37,211,74,8,oak,ink,milk);
    }
    shed(a,k,215,121);
    const post={yard:'loaf',lights:'radio',hill:'flower',bank:'stem',ferry:'photo',gate:'photo'}[k];
    if(k!=='bank')object(a,post,118,212,0,{});
    for(const t of doors)route(a,t);
    a.sign(118,221,({yard:'OVEN',lights:'AIR',hill:'BOOK',bank:'BIRD',ferry:'PRINT',gate:'PRINT'})[k],sea);
    a.sign(312,221,'BASKET',sea);
    if(dim)r(0,0,w,h,'#19103d2e');
  }
  function gull(a,x,y,n){
    const {r,e,f}=a;
    e(x,y,10,6,white);e(x+6,y-5,5,5,white);r(x+7,y-7,2,2,ink);
    f([[x+10,y-5],[x+17,y-3],[x+10,y-2]],peach);
    f([[x+2,y-1],[x-15,y-3-(n%6)*2],[x-6,y+3]],slate);
    r(x-3,y+6,2,3,oak);r(x+4,y+6,2,3,oak);
  }
  function motion(a,k,t,n,s){
    basket(a,312,212,s);
    if(k==='yard'&&!s.ride)cycle(a,215,111,n);
    if(k==='yard'&&s.gift?.day!==undefined)cycle(a,162,117,0,true,true);
    if(k==='bank')gull(a,119,203,n);
    if(k==='hill'){wheel(a,197,107,11,n);wheel(a,225,102,15,-n);}
    if(k==='gate'||k==='ferry')gull(a,264,76,n);
    if(k==='lights')for(let i=0;i<3;i++){
      const j=Math.floor((n+i*4)%24/8);
      a.e(178+i*37,65+j*12,4,4,white);
    }
    for(let i=0;i<12;i++){
      const x=16+((i*67+n*2)%400);
      if(x<152||x>273)a.r(x,94+i*13%15,4+i%7,1,milk);
    }
    if(s.ride&&[['lights','hill'],['ferry','bank'],['gate']][s.ride.length].includes(k)){
      const x=215,y=24+Math.floor(2*Math.sin(n*.5));
      a.f([[x-6,y],[x+7,y],[x,y+7]],wine);a.f([[x-5,y-2],[x+6,y-2],[x,y+4]],sun);
    }
  }

  function card(a,p,n){
    const {box,e,r,f,line,text,w,h}=a;
    const backdrop=()=>{
      r(0,0,w,h,night);
      for(let i=0;i<10;i++)box(-2,i*10,w+4,11,i%2?bark:wine,ink,clay);
      box(7,6,194,88,sea,ink,aqua);
    };
    if(p.kind==='ride'||p.kind==='bird'||p.kind==='gift'){
      bank(a,56,p.place||'yard',{month:5});river(a,56);
      r(0,84,w,16,oak);r(0,83,w,3,bark);
      for(let j=0;j<13;j++)r(18*j-(n*2%18),86,1,15,bark);
      if(p.kind==='bird'){
        box(70,75,69,12,red,ink,pink);gull(a,102,66-p.n*3,n);
        line(94,67,83,48,ink,2);e(81,46,5,5,sun);r(78,44,6,3,ink);
        daisy(a,119,74,2);
      }else if(p.kind==='gift'){
        cycle(a,74,74,0);cycle(a,132,74,0);
        box(95,53,23,16,blue,ink,aqua);r(105,53,4,16,sun);
        for(const x of [102,111])e(x,51,4,3,red);
        if(p.later)daisy(a,106,50,2);
      }else{
        cycle(a,104,74,n);r(55,13,100,14,ink);text(105,17,'BACK ROADS',sun);
        for(let j=0;j<p.path.length;j++)e(94+10*j,35,3,3,p.path[j]?pink:aqua);
      }
      return;
    }
    backdrop();
    if(p.kind==='lights'){
      for(let i=0;i<3;i++){
        const x=43+i*61;
        box(x-18,10,36,79,ink,ink,slate);
        for(let j=0;j<3;j++){
          const y=24+j*24,on=['red','yellow','green'][j]===p.row[i];
          e(x,y,10,10,on?[red,sun,lime][j]:slate);
          if(on)e(x-2,y-3,4,3,white);
        }
      }
    }else if(p.kind==='hill'){
      for(let i=0;i<2;i++){
        const x=i?145:63,j=i?p.b:p.a,m=12+j*2;
        wheel(a,x,47,m,j,sun);
        for(let b=0;b<j;b++){
          const u=b*2*Math.PI/j;
          box(x+Math.cos(u)*m-4,43+Math.sin(u)*m,9,9,peach,ink,milk);
        }
        text(x,42,String(j),white,2);
        text(x,83,i?'WHEEL':'PEDALS');
      }
      for(const d of [-1,1])line(63,47+d*(12+p.a*2),145,47+d*(12+p.b*2),milk,2);
    }else if(p.kind==='ferry'){
      a.horizon(46);river(a,46);
      const y=i=>59+(p.d-3)*i*.8;
      for(let j=-7;j<=7;j++)box(99+j*12,y(j),13,11,oak,ink,milk);
      f([[104,64],[93,80],[115,80]],wine);
      cycle(a,32,y(-6)-10,0);
      sack(a,99+p.d*12,y(p.d)-1,9);sack(a,111+p.d*12,y(p.d)-2,7);
      for(let i=0;i<6;i++)e(104+i*12,y(i)+5,2,2,i===p.d?red:milk);
    }else if(p.kind==='bank'){
      river(a,0);
      for(let j=0;j<5;j++)for(let i=0;i<2;i++){
        const x=52+i*54,y=80-j*19,good=p.dry[j]===i;
        box(x,y,49,15,good?oak:pine,ink,good?sun:leaf);
        if(good)r(x+5,y+6,40,2,sun);
        if(j===p.step&&good)daisy(a,x+25,y+7);
        if(j<p.step&&good)e(x+22,y+7,8,4,ink);
      }
      gull(a,34,45,1);
    }else if(p.kind==='print'){
      box(38,11,132,77,blue,ink,aqua);
      for(let i=1;i<12;i++)r(44+i*10,16,1,65,lake);
      if(!p.v||p.marks?.[0])wheel(a,85,49,29,0,white);
      if(p.v||p.marks?.[1])for(let i=0;i<5;i++)line(127+i*3,69,93+i*12,27-i%3*8,aqua,5);
      if(p.want!==undefined){
        const x=104+p.offset*10;
        box(x-23,20,46,60,'#2cb5b791',milk,aqua);
        e(104+p.want*10,50,5,5,white);e(x,50,3,3,red);
      }
    }else if(p.kind==='photo'){
      for(let i=0;i<3;i++){
        const x=18+59*i,on=p.i>=i;
        box(x,16,54,69,on?blue:night,ink,aqua);
        if(on){
          if(i===0){line(x+24,42,x+24,79,milk,3);e(x+24,36,15,15,white);e(x+23,35,12,12,aqua);}
          if(i===1){wheel(a,x+27,61,21,n);e(x+27,33,13,10,sun);r(x+14,33,27,8,blue);}
          if(i===2){
            const shift=p.i===3?Math.round(3*Math.cos(n/4)):0;
            for(let j=0;j<5;j++)line(x+22+j*3,75,x+8+j*9+shift,38-j%3*7,aqua,4);
          }
        }
      }
      if(p.i===3){line(40,35,105,31,milk,2);line(105,31,166,48,milk,2);}
    }else if(p.kind==='bread'){
      box(77,12,107,76,milk,ink,white);
      for(let j=0;j<3;j++){
        box(86,18+j*21,91,16,j%2?white:oak,bark,milk);
        if(p.order?.[j]!==undefined)text(131,23+j*21,['ON ONE SIDE','THE BEST BREAD','IN TOWN'][p.order[j]],ink);
        else for(let i=0;i<3;i++)r(91,22+j*21+i*3,69-i*9,1,bark);
      }
      sack(a,41,70,19);sack(a,60,81,16);r(29,40,15,6,bark);daisy(a,60,66,2);
    }else if(p.kind==='flower'){
      box(23,13,78,73,milk,ink,white);box(101,13,80,73,milk,ink,white);
      if(p.ink){r(87,10,32,82,leaf);r(90,12,26,78,lime);}
      if(p.head)daisy(a,p.ink?103:59,p.ink?35:46,5);
      if(p.stem){
        const x=p.ink?103:145;
        line(x,45,x,74,pine,2);f([[x,62],[x+14,52],[x+14,61]],leaf);
        f([[x,66],[x-15,55],[x-12,64]],pine);
      }
      if(p.a!==undefined){
        for(let i=0;i<2;i++){
          const x=i?145:59,j=i?p.b:p.a;
          line(x,46,x+[0,30,0,-30][j],46+[-28,0,29,0][j],bark,4);
          e(x,46,5,5,red);
        }
      }else if(!p.ink){
        text(60,72,'D',wine);text(136,72,'S',wine);
      }
    }else if(p.kind==='radio'){
      box(21,17,166,66,oak,ink,peach);
      box(24,20,44,60,bark,ink,pink);
      wheel(a,46,39,13,n);wheel(a,46,65,11,-n);
      for(let i=0;i<4;i++){
        const x=77+i*27;
        box(x,22,23,57,ink,bark,slate);
        for(let j=0;j<5;j++){
          r(x+3,46-j*5,17,3,p.call[i]===j?sun:sea);
          r(x+3,73-j*5,17,3,p.reply[i]===j?aqua:slate);
        }
      }
    }else if(p.kind==='basket'){
      for(let i=0;i<4;i++){
        const x=24+i*42;
        box(x,18,36,58,night,ink,aqua);
        const good=[p.s.photo,p.s.pressRun,p.s.daisy,p.s.echo][i];
        if(good)object(a,['photo','loaf','flower','radio'][i],x+18,64,0,p.s);
        else text(x+18,41,'?',sun,2);
      }
      basket(a,104,90,p.s);
    }
  }
  return {card,floor,motion,cycle,route,object};
})();
