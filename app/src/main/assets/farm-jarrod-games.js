/* Jarrod's shelf. The titles and console names are labels on his collection.
   The sleeve illustrations, TV vignettes and offline score are original to Ancestral. */
'use strict';
window.FarmJarrodGames=(()=>{
  const clay='#a45a42',ink='#211932',night='#392958',red='#c84855',rose='#ed7265',peach='#ffa368',
    gold='#ffce61',cream='#fff2c2',sky='#74ccec',mint='#88efce',teal='#187678',blue='#284d89';
  const {noise}=FarmArt;
  const consoles={snes:'Super Nintendo',ps1:'PlayStation',ps2:'PlayStation 2'};
  // North American release months. The numbers on the two earlier boxes
  // are the ones a player in Wilmington would have seen in the store.
  const games=[
    ['chrono','snes',199508,'Chrono Trigger','March of the Bellmakers',gold,clock],
    ['mana','snes',199310,'Secret of Mana','Glowseed Hollow',mint,forest],
    ['earth','snes',199506,'EarthBound','The Midnight Local','#ff8ac3',suburb],
    ['iv','snes',199111,'Final Fantasy II (IV)','The Moon Ferry','#c6b9fd',ferry],
    ['vi','snes',199410,'Final Fantasy III (VI)','Ember Express',peach,express],
    ['vii','ps1',199709,'Final Fantasy VII','The Green Line','#6df4ab',city],
    ['viii','ps1',199909,'Final Fantasy VIII','Observatory Hill','#ffb3af',stars],
    ['v','ps1',199910,'Final Fantasy V','The Gale Crossing','#a1f7fc',bridge],
    ['ix','ps1',200011,'Final Fantasy IX','Lantern Court',gold,court],
    ['x','ps2',200112,'Final Fantasy X','Sea of Ribbons',sky,sail]
  ].map(([id,system,month,title,tune,color,draw])=>({id,system,month,title,tune,color,draw}));
  const month=t=>Math.floor(FarmDogs.day(t)/100);
  function systems(t){
    const m=month(t);
    return {snes:m>=199108,ps1:m>=199509,ps2:m>=200010};
  }
  const storage='jarrodConsoles';
  function loaded(system,m,saved){
    if(saved[system]===null)return null;
    const fits=g=>g.system===system&&g.month<=m;
    return games.find(g=>g.id===saved[system]&&fits(g))||games.find(fits);
  }
  function current(){
    const saved=FarmLife.get(storage,{});
    return loaded(saved.input===undefined?'snes':saved.input,month(),saved);
  }
  function change(g,insert){
    const s={...FarmLife.get(storage,{})};
    s[g.system]=insert?g.id:null;
    if(insert)s.input=g.system;
    else if((s.input??'snes')===g.system)s.input=null;
    FarmLife.set(storage,s);
  }

  // Render once at 128×96, then sample the same picture for the room
  // and the close-up. Avoid redrawing the TV at the map's full frame rate.
  const kit=(width,height)=>FarmPlacesArt.kit(Object.assign(document.createElement('canvas'),{width,height}));
  let tube,last,frame;
  function picture(d,x,y,w,h,g,t){
    if(!tube)tube=kit(128,96);
    const n=Math.floor(t*14);
    if(last!==g||frame!==n){
      if(g)g.draw(tube,n/14);
      else{tube.r(0,0,128,96,'#1e2030');tube.line(5,22,20,7,'#3b4058',3);}
      frame=n;last=g;
    }
    d.save();d.imageSmoothingEnabled=false;d.drawImage(tube.d.canvas,x,y,w,h);d.restore();
  }
  function screen(d,x,y,w,h,seconds=0){picture(d,x,y,w,h,current(),seconds);}

  function sparkle({r},x,y,c=cream){
    r(x-2,y,5,1,c);r(x,y-2,1,5,c);
  }
  function skybox(a,t,colors){
    const {r,e}=a;
    a.fade(0,96,colors);
    for(let i=0;i<37;i++){
      const x=noise(i,7)%128,y=noise(i,5)%46;
      if((i+Math.floor(t*2))%19===0)sparkle(a,x,y);else r(x,y,1,1,cream);
    }
    for(let i=0;i<7;i++){
      const x=(i*41+Math.floor(t*4))%170-20,y=28+noise(i,5)%22;
      e(x,y,14,2,'#fff6df59');e(x+6,y-2,7,2,'#fff6df75');
    }
  }
  function mountains({f},tone){
    for(let i=0;i<6;i++){
      const x=25*i,y=40+noise(i,17)%25;
      f([[x-31,83],[x,y],[x+31,83]],tone);f([[x,y],[x-6,y+19],[x+31,83]],'#19143548');
      f([[x-6,y+9],[x,y],[x+8,y+11],[x+1,y+7],[x-2,y+11]],'#ffefce84');
    }
  }
  function tower({r,f,box},x,y,w,wall,roof){
    box(x-w,y,2*w+1,83-y,wall,ink,cream);r(x+2,y+2,w-2,79-y,'#38253877');
    f([[x-w-2,y],[x,y-2*w],[x+w+3,y]],ink);
    f([[x-w,y-1],[x,y-2*w+2],[x+w+1,y-1]],roof);
    r(x,y-2*w-5,1,7,ink);f([[x+1,y-2*w-5],[x+8,y-2*w-3],[x+1,y-2*w]],rose);
    for(let v=y+4;v<77;v+=9){r(x-2,v,4,5,ink);r(x-1,v+1,2,3,gold);}
  }
  function dial(a,x,y,radius,t){
    const {e,r,line}=a;
    e(x,y,radius+2,radius+2,ink);e(x,y,radius+1,radius+1,gold);
    e(x,y,radius,radius,teal);e(x,y,radius-2,radius-2,night);
    for(let i=0;i<12;i++)r(x+Math.cos(i*Math.PI/6)*(radius-1),y+Math.sin(i*Math.PI/6)*(radius-1),1,1,cream);
    for(const [ang,len] of [[t*.77-1.5,radius-2],[t*.11+.55,radius*.57]])
      line(x,y,x+len*Math.cos(ang),y+len*Math.sin(ang),cream);
    e(x,y,1,1,gold);
  }
  function clock(a,t){
    const {e,r,line,box,f}=a;
    skybox(a,t,['#242352','#564b97','#b66c99','#f79b7b','#fabc7e','#754879']);
    e(85,26,17,17,'#ffd37766');e(85,26,13,13,cream);
    mountains(a,'#71567f');
    for(let i=0;i<11;i++){
      const x=i*13,y=53+noise(i,7)%11;
      box(x,y,14,23,'#97505e',night);f([[x-2,y],[x+6,y-8],[x+16,y]],night);
      for(let j=0;j<2;j++)r(x+3+5*j,y+4,2,3,gold);
    }
    for(const [x,y,w] of [[11,43,6],[41,47,7],[108,37,8],[122,51,5],[26,23,11]])tower(a,x,y,w,'#da9270',red);
    dial(a,26,36,9,t);
    r(0,71,128,25,blue);
    for(let i=0;i<45;i++)r((noise(i,8)+Math.floor(t*6))%128,75+i%20,2+i%7,1,i%2?sky:'#725588');
    for(let x=0;x<150;x+=22){
      box(x-5,73,10,23,'#77465c',ink);e(x,76,9,5,'#77465c');r(x-3,81,2,14,'#b9746a');
    }
    box(-1,71,130,7,'#ab6b60',ink,cream);for(let i=0;i<128;i+=7)r(i,73,1,4,night);
    // The drum keeps time with the dots and pickups in the fanfare.
    for(let i=0;i<3;i++){
      const x=(t*17+73)%190-7-i*14,step=Math.floor(t*7.2+i)%4,y=70-(step%2);
      const coat=[red,teal,'#784e9e'][i];
      for(const k of [-1,1])r(x-1+k*(step%2?1:3),y-4,3,5,ink);
      box(x-4,y-11,9,9,coat,ink,gold);e(x,y-13,4,4,ink);e(x+1,y-13,3,3,'#e4ac7d');
      r(x-4,y-17,8,4,coat);r(x-5,y-15,10,2,gold);r(x+2,y-13,1,1,ink);
      if(!i){
        line(x+5,y-5,x+5,y-29,ink,2);
        f([[x+5,y-29],[x-10,y-29+step],[x-4,y-23],[x-9,y-18],[x+5,y-19]],red);
        sparkle(a,x-1,y-24,gold);
      }else{
        box(x+1,y-8,8,6,rose,ink,cream);line(x-2,y-8,x+5,y-9-step,gold);
      }
    }
  }
  function forest(a,t){
    const {r,e,f,line}=a;
    a.fade(0,96,['#173854','#19645e','#209779','#70bb5d','#6ddebe','#27668b']);
    for(const x of [6,24,105,121]){
      const v=x>64?-1:1;
      line(x,70,x+v*11,-6,'#142843',9);line(x+v*3,50,x+v*20,18,'#37573b',5);
      for(let i=0;i<13;i++)e(x+noise(i,x)%44-21,noise(x,i)%25,12,8,i%2?teal:'#07394a');
    }
    for(let i=0;i<4;i++)f([[52+i*11,0],[57+i*11,0],[16+i*11,75],[-3+i*11,75]],'#e2ff9554');
    for(let i=0;i<29;i++)e((i*31)%128,56+i%10,9,7,i%3?'#16674d':'#366854');
    r(60,48,22,26,mint);for(let i=0;i<13;i++)r(61+i*1.6,47+(t*54+i*7)%21,1,7,cream);
    for(let i=0;i<12;i++)e(61+noise(i,1)%20,72+Math.sin(t*5+i)*2,6,2,i%2?mint:cream);
    for(let i=0;i<16;i++)e(noise(i,23)%128,79+i%15,7,2,i%2?teal:'#61cd71');
    for(let i=0;i<7;i++){
      const x=15+i*14+Math.sin(t*1.5+i)*10,y=36+20*Math.cos(t*.8+i*2);
      e(x,y,4,4,'#f9ff7d45');e(x,y,2,2,gold);sparkle(a,x,y);
    }
  }
  function suburb(a,t){
    const {e,r,box,line,text}=a;
    skybox(a,t,['#211349','#442483','#8c4087','#da598a','#ff9277']);
    e(31,25,13,13,'#f8ae57');e(30,24,9,9,'#e85373');
    for(let i=0;i<6;i++)e(31+Math.cos(t+i)*21,25+Math.sin(t+i)*5,2,2,i%2?mint:cream);
    for(let i=0;i<6;i++){
      const x=i*23-7;
      box(x,48+i%3*4,22,29,night,ink,rose);
      for(let j=0;j<4;j++)r(x+3+4*j,58,2,6,j%2?sky:gold);
      line(x,51,x+22,43,ink,3);
    }
    box(71,27,34,16,'#c83065',cream,gold);text(88,32,'24 HRS',cream);
    r(86,43,4,25,ink);r(0,69,128,27,'#353356');r(0,69,128,3,mint);
    for(let i=0;i<9;i++)r(i*16,87,10,2,cream);
    const x=(t*26+86)%196-54;
    box(x,59,48,22,'#fca838',ink,cream);r(x+2,73,44,3,red);
    for(let i=0;i<6;i++)box(x+3+i*7,63,7,8,blue,ink,mint);
    for(const k of [9,39]){e(x+k,81,4,4,ink);e(x+k,81,2,2,cream);}
    r(x+45,75,2,3,cream);a.f([[x+48,75],[x+69,81],[x+49,80]],'#ffd26673');
  }
  function ferry(a,t){
    const {e,line,f,r}=a;
    skybox(a,t,[night,'#594da6','#8e8ccc','#c1badc','#7c6891']);
    e(63,29,20,20,cream);e(56,24,17,17,'#9387c2');
    mountains(a,blue);
    tower(a,11,42,9,'#949aad',blue);tower(a,113,33,10,'#949aad',blue);
    for(let i=0;i<23;i++)e((i*39+t*8)%160-16,80+i%17,15,8,i%2?'#cac4dc':'#789bbc');
    const x=64+Math.cos(t*.6)*30,y=60+Math.sin(t*.9)*6;
    for(let j=0;j<4;j++)line(x-13+j*8,y-24,x-11+j*7,y,night);
    for(let i=0;i<7;i++)e(x+(i-3)*4,y-26,5,9-Math.abs(i-3),i%2?peach:gold);
    f([[x-17,y-4],[x+16,y-4],[x+9,y+3],[x-12,y+3]],ink);
    r(x-12,y-3,23,3,red);for(let j=-2;j<=2;j++)r(x+j*4,y-3,2,2,cream);
    sparkle(a,x+13,y,gold);
  }
  function express(a,t){
    const {r,e,line,box}=a;
    skybox(a,t,['#512c4e','#924860','#d8614d','#f99c5d','#ffd477']);
    e(90,37,18,18,gold);mountains(a,'#883d4e');
    r(0,73,128,23,night);
    for(let i=0;i<8;i++){
      const x=i*21-Math.floor(t*28)%21;
      line(x,74,x+18,96,clay,3);line(x+18,74,x,96,ink,3);
    }
    r(0,70,128,5,ink);r(0,71,128,1,cream);
    const x=76+Math.sin(t*1.2)*12;
    for(let i=1;i<=3;i++){
      box(x-i*36,51,35,15,'#843545',ink,cream);
      for(let j=0;j<4;j++)r(x-i*36+5+j*7,54,4,7,gold);
    }
    box(x,50,38,15,night,ink,red);box(x-2,41,16,23,red,ink,cream);
    box(x+1,44,9,8,gold);box(x+22,37,8,15,ink);r(x+20,36,12,4,ink);
    e(x+37,54,3,3,gold);for(let i=0;i<4;i++)e(x+2+i*10,65,5,5,ink);
    r(x+2,65+Math.sin(t*7)*2,32,2,peach);
    for(let j=0;j<8;j++){
      const age=(j+t*6)%8;
      e(x+25-age*7,34-age*3,3+Math.floor(age),3+Math.floor(age*.8),'#ffebcfab');
    }
  }
  function city(a,t){
    const {r,e,box,line}=a;
    skybox(a,t,['#112742','#136065','#22a083','#405965','#1d253b']);
    for(let i=0;i<14;i++){
      const x=i*10,y=18+noise(i,7)%41;
      box(x,y,10,100-y,i%2?'#17555e':'#1c394e',ink,mint);
      for(let j=0;j<7;j++)r(x+2+j%2*3,y+5+j*5,3,2,j%2?mint:peach);
      r(x+3,y-6,2,7,ink);r(x+3,y-6,2,2,Math.sin(t*3+i)>0?red:cream);
    }
    for(const x of [17,111]){
      r(x,16,4,80,ink);
      for(let j=0;j<9;j++)line(x-2,20+j*9,x+8,26+j*9,night,2);
      e(x+2,15,5,5,'#52ffc398');e(x+2,15,2,2,mint);
    }
    for(let j=0;j<2;j++)line(0,28+j*4,127,46+j*4,ink,2);
    const x=(t*20+85)%172-22,y=34+x*.14;
    r(x-2,y-2,4,10,ink);box(x-13,y+6,27,18,teal,ink,mint);
    for(let j=0;j<3;j++)box(x-11+j*8,y+9,7,8,gold,ink,cream);
    r(x-10,y+19,21,2,mint);
    for(let j=0;j<17;j++)e((t*9+j*17)%150-10,89+j%8,11,7,'#76f0bf52');
  }
  function stars(a,t){
    const {r,e,line,box}=a;
    skybox(a,t,[ink,'#3e386d','#9b5379','#ef7e83','#fba56a']);
    for(let j=0;j<5;j++){
      const x=147-(t*39+j*31)%199,y=(j*21)%36+(150-x)*.17;
      line(x,y,x+22,y-5,'#ffd8cf91',2);sparkle(a,x,y);
    }
    e(57,99,83,35,night);e(78,100,91,28,ink);
    e(77,66,24,23,'#6970a6');e(66,65,14,17,'#919bd6');
    box(50,64,55,24,night,ink,rose);
    for(let j=0;j<6;j++)box(54+j*8,68,6,14,j%2?peach:gold,ink,cream);
    for(const [k,c] of [[10,ink],[6,blue],[2,sky]])line(69-k*.5,50,43-k*.5,31,c,k);
    e(43,31,6,5,ink);e(42,30,4,3,mint);
    for(let i=0;i<32;i++)r(noise(i,1)%128,90+i%6,2,1,Math.cos(i+t)>0?cream:rose);
  }
  // Wind-up signal lamps trade sparks across a storm-swept suspension bridge.
  function bridge(a,t){
    const {r,e,line,box,f}=a;
    skybox(a,t,['#202857','#33548d','#2da0b2','#aafad7','#efc591']);
    e(64,28,20,20,'#a0eeee56');e(64,28,16,16,'#ecfadb');
    mountains(a,'#396981');
    r(0,75,128,21,'#145078');
    for(let i=0;i<56;i++)r((noise(i,5)+t*29)%144-10,76+i%20,4+i%11,1,i%2?sky:'#2388a0');
    for(let x=17;x<=111;x+=2){
      const y=44-23*((x-64)/47)**2;
      r(x-1,y,3,3,ink);r(x-1,y,3,1,peach);
      if(x%8===1)r(x,y+2,1,64-y,ink);
    }
    for(const x of [17,111]){
      box(x-5,22,11,67,'#af4543',ink,peach);r(x+1,24,3,62,'#702d46');
      for(const y of [21,29,73,83])box(x-8,y,17,5,red,ink,gold);
      r(x,9,1,12,ink);f([[x,10],[x-13,8+2*Math.sin(7*t+x)],[x,16]],gold);
      for(let i=0;i<5;i++)e(x-9+i*5,89+Math.sin(t*7+i)*2,5,2,i%2?sky:cream);
    }
    box(-1,63,130,8,'#ac4741',ink,gold);
    for(let x=0;x<130;x+=10){
      line(x,66,x+5,70,ink);line(x+5,70,x+10,66,ink);
    }
    const phase=t%1;
    for(const side of [-1,1]){
      const x=64+side*(27+5*Math.cos(t*4)),y=55-Math.abs(Math.sin(t*7))*4,c=side<0?peach:mint;
      line(x,y,x,62,ink,3);r(x-4,61,9,2,ink);
      box(x-6,y-6,13,12,night,ink,c);e(x-side,y,4,4,c);e(x-side,y,2,2,cream);
      r(x-1,y-10,3,4,ink);e(x,y-10,2,2,c);
      const u=64+side*21*Math.max(0,1-phase/.7),v=54-6*Math.sin(phase*Math.PI/.7);
      if(phase<.7){e(u,v,4,4,c);sparkle(a,u,v);}
    }
    if(phase>=.7)for(let i=0;i<8;i++){
      const radius=3+(phase-.7)*39;
      sparkle(a,64+radius*Math.cos(i*Math.PI/4),54+radius*Math.sin(i*Math.PI/4),i%2?cream:gold);
    }
  }
  function court(a,t){
    const {r,e,line,f,box}=a;
    skybox(a,t,['#20284c','#784979','#ee7f6c','#eaa957']);
    for(let i=0;i<6;i++){
      const x=i*24-8,y=37+noise(i,19)%15;
      box(x,y,27,42,clay,night,peach);f([[x-2,y],[x+13,y-18],[x+29,y]],night);
      for(let k=0;k<2;k++)box(x+5+k*11,y+6,7,13,gold,ink,cream);
    }
    for(let j=0;j<2;j++)line(0,j?29:8,128,j?8:29,ink);
    for(let i=0;i<10;i++){
      const x=8+i*12,y=13+Math.sin(t*2+i)*2+(i<5?i:10-i)*2;
      e(x,y,4,5,i%2?red:gold);r(x-1,y-2,2,5,cream);
    }
    box(0,75,128,24,'#8c4740',ink,peach);
    for(let i=0;i<14;i++)r(i*10,77,2,19,clay);
    for(const x of [8,119]){
      r(x-5,20,10,56,red);r(x-3,21,3,52,rose);r(x-5,51,10,4,gold);
    }
    const x=64+Math.sin(t*2)*5;
    e(x,83,11,3,ink);
    for(const k of [-1,1]){
      line(x,72,x+5*k,81,night,4);
      line(x,66,x+13*k,62+4*Math.cos(t*4+k),gold,3);
    }
    box(x-5,63,12,13,teal,night,mint);e(x,59,6,5,ink);e(x,59,5,4,peach);
    r(x-6,54,13,3,red);e(x,53,4,3,red);r(x-2,59,1,2,ink);r(x+2,59,1,2,ink);
    for(let i=0;i<3;i++){
      const f=(t*.92+i/3)%1,u=x+27*f-13,v=61-26*Math.sin(f*Math.PI);
      e(u,v,3,3,[gold,mint,rose][i]);r(u-1,v-2,2,1,cream);
    }
  }
  function sail(a,t){
    const {r,e,f,line}=a;
    a.fade(0,96,['#1b8ac4','#47c4dd','#71d8e7','#a3ede3','#f8edb7','#21adbc','#1678ae','#214e85']);
    e(39,32,17,17,'#f9fba878');e(39,32,12,12,cream);
    for(const x of [8,21,104,119]){
      const y=(x*7)%24+20;
      f([[x-16,63],[x-5,y],[x+9,y+4],[x+15,63]],teal);
      e(x,y,9,5,'#537f46');e(x-1,y-3,7,4,'#a4ca48');
      line(x-2,y+5,x-6,54,'#459594',2);
    }
    for(let i=0;i<55;i++){
      const x=(noise(i,2)+t*9)%128;r(x,58+i%38,4+i%7,1,i%2?mint:'#ffdf87');
    }
    const x=63+Math.sin(t*.45)*27,y=72+Math.sin(t*3)*2;
    f([[x-21,y-3],[x+21,y-3],[x+11,y+3],[x-16,y+3]],night);
    r(x-15,y-3,30,2,peach);r(x-1,y-37,2,34,ink);
    f([[x-2,y-35],[x-3,y-6],[x-19,y-6]],cream);
    f([[x+2,y-32],[x+18,y-7],[x+2,y-7]],rose);
    f([[x,y-37],[x+14,y-39+3*Math.sin(t*3)],[x,y-33]],gold);
    for(let i=0;i<4;i++){
      const u=(i*43+t*22)%140-5,v=17+i*6;
      for(const k of [-1,1])line(u,v,u+k*4,v+Math.sin(i+t*5)*3,night);
    }
  }
  // March of the Bellmakers. The town band trades a brass-like reed and
  // radio fanfare with a quieter bowed response, returning one octave up.
  function march(){
    const m=FarmHomeMusic,q=m.piece(96,30/108,'March of the Bellmakers');
    const bars=[
      [0,3,7,10],[5,9,12,14],[-2,2,5,9],[-5,-1,2,5],
      [-4,0,3,7],[-2,2,5,9],[0,3,7,10],[-5,-1,2,5],
      [0,3,7,10],[5,9,12,14],[-5,-1,2,5],[0,4,7,12]
    ];
    // Timing is in eighth notes. Leave room after each call for the drum.
    const calls=[
      [[0,7,1.5],[1.5,3,.55],[2,10,2.6],[5,7,1],[6,5,1.8]],
      [[0,12,2.8],[3,14,.85],[4,9,2],[6,5,.65],[7,9,.75]],
      [[0,10,1.5],[1.5,9,.5],[2,5,2.5],[5,2,.85],[6,5,1.9]],
      [[0,7,3.6],[4,2,1.55],[5.5,5,.5],[6,-1,1.6]],
      [[0,3,3.2],[4,0,1.8],[6,7,1.8]],[[0,9,2],[2,5,3],[5,2,1.2],[7,5,1]],
      [[0,7,1],[1,10,1.5],[3,12,3.5]],[[0,11,5],[6,2,1],[7,5,1]]
    ];
    bars.forEach((tones,i)=>{
      const t=i*8,soft=i>=4&&i<8;
      for(const k of [0,4]){
        m.put(q,t+k,tones[k?2:0]-24,'floor',3,.27);
        for(const n of tones.slice(1))m.put(q,t+k+1,n-12,'guitar',2.1,.12,-.5);
      }
      for(const k of [0,2,4,5.5,6,7.5]){
        if(soft&&k%2)continue;
        m.put(q,t+k,k%4?-8:-24,'knock',.84,soft ? .1 : .24);
        if(k%4)m.put(q,t+k,5,'swish',.47,soft ? .06 : .11,.32);
      }
      m.put(q,t,tones[1]-12,'bow',7.8,.12,.54);
      const line=i<8?calls[i]:i<10?calls[i-8]:i===10?[[0,14,1.5],[1.5,17,.55],[2,11,3],[5,7,1],[6,5,1],[7,11,.9]]:[[0,12,6.8]];
      for(const [k,n,len] of line){
        m.put(q,t+k,n,soft?'bow':'reed',len,.3,-.16);
        if(!soft)m.put(q,t+k,n-12,'radio',len*.85,.12,.18);
        if(i>=8)m.put(q,t+k,n+12,'bell',len*.72,.1,.52);
      }
      if(i===0||i===4||i===11)m.put(q,t,tones[2]+12,'bell',4.5,.16,.42);
    });
    return q;
  }
  const themes={
    mana:['bell',.235,[0,5,9,16,14,9,5,7,12,14,9,7,4,7,2,0]],
    earth:['radio',.16,[4,4,9,7,4,null,10,12,5,9,null,7,3,4,0,null]],
    iv:['reed',.31,[0,2,3,10,null,7,8,5,3,null,2,7,-1,2,0,null]],
    v:['guitar',.155,[7,3,0,5,10,null,12,7,5,9,7,2,3,0,-2,null]],
    vi:['ivory',.175,[0,7,10,7,3,8,5,3,2,5,7,10,9,5,2,-1]],
    vii:['felt',.2,[-5,0,null,3,7,2,3,8,7,null,0,7,3,2,-2,0]],
    viii:['bow',.29,[11,9,null,4,7,14,12,7,5,4,7,9,4,2,0,null]],
    ix:['guitar',.185,[7,9,11,14,12,7,9,4,5,9,12,null,11,7,4,2]],
    x:['felt',.275,[5,12,9,null,16,14,9,7,4,5,9,7,null,5,2,0]]
  };
  function score(g){
    if(g.id==='chrono')return march();
    const [voice,unit,notes]=themes[g.id],m=FarmHomeMusic,q=m.piece(48,unit,g.tune);
    for(let i=0;i<3;i++){
      const t=i*16,shift=[0,5,0][i];
      m.line(q,notes,voice,t,1,.29,-.23,shift,1.65);
      for(const k of [0,4,8,12]){
        const root=(notes[k]??0)+shift;
        m.put(q,t+k,root-24,'floor',3,.24,.1);
        m.put(q,t+k+1,root-5,'guitar',2.7,.15,.56);
        if(i)m.put(q,t+k+2,root+7,'ivory',2,.12,.22);
        if(unit<.21)m.put(q,t+k+2,-8,'knock',1,.18,.05);
      }
    }
    return q;
  }

  // Each jacket is a little print from the scene, with the system on
  // the binding and a number tab for the numbered titles.
  const jackets=new Map();
  function cover(g){
    if(jackets.has(g))return jackets.get(g);
    const a=kit(136,124),{box,r,d,text}=a;
    const snes=g.system==='snes',label=snes?'SNES':g.system.toUpperCase();
    box(0,0,136,124,ink,ink,g.color);
    const frame=kit(128,96);
    g.draw(frame,({chrono:1,earth:.4,v:.82,vii:0,viii:1,ix:3,x:4})[g.id]??2);
    d.drawImage(frame.d.canvas,4,4);
    r(4,4,2,96,'#fffde281');r(6,4,2,96,'#190e2966');
    box(4,4,31,12,ink,ink,g.color);text(20,8,label,g.color);
    if(g.id==='v'){box(39,86,58,12,ink,ink,g.color);text(68,90,'ANTHOLOGY',g.color);}
    const numbered=g.title.startsWith('Final Fantasy');
    if(numbered){
      const numeral=g.title.split(' ')[2];
      box(96,4,36,20,ink,ink,g.color);text(114,9,numeral,g.color,2);
    }
    r(5,102,126,1,g.color);
    text(68,108,numbered?'FINAL FANTASY':g.title.toUpperCase(),cream,2);
    jackets.set(g,d.canvas);return d.canvas;
  }
  function caseView(a,g,inBox){
    const {box,r,e,d,text,line}=a;
    a.plank(0,0,208,111,['#673c34','#a76445','#c88b62']);
    const cartridge=g.system==='snes';
    box(9,13,96,88,ink,ink,cream);d.drawImage(cover(g),10,12,93,85);
    box(105,13,95,88,night,ink,cream);box(111,19,83,76,'#514862',ink,'#807b96');
    for(let y=18;y<95;y+=8)r(105,y,3,5,'#8a899c');
    if(cartridge){
      box(114,30,77,56,'#332c42',ink,'#8a899c');
      if(inBox){
        box(116,31,73,53,'#b7b6c1',night,'#f4ece8');
        r(125,33,55,47,'#8c8897');d.drawImage(cover(g),131,33,43,40);
        for(let j=0;j<5;j++)for(const x of [118,182])r(x,39+j*5,5,2,'#78758c');
        for(let j=0;j<20;j++)r(124+j*3,80,2,3,gold);
      }else text(152,55,'IN SNES',cream,2);
    }else{
      e(152,57,37,37,ink);e(152,57,35,35,'#333043');
      if(inBox){
        for(let i=0;i<128;i++){
          const angle=i*Math.PI/64;
          line(152,57,152+Math.cos(angle)*33,57+Math.sin(angle)*33,
            ['#aaa3c0','#d0cbda',cream,sky,mint,'#9d96ae'][Math.floor(i/6)%6],2);
        }
        e(152,57,27,27,night);e(152,57,25,25,g.color);
        text(152,41,g.id==='v'?'ANTHOLOGY':'DISC 1',ink);text(152,69,'FF '+g.id.toUpperCase(),ink);
      }else text(152,40,'IN '+g.system.toUpperCase(),cream);
      e(152,57,7,7,ink);e(152,57,5,5,'#928fa4');e(152,57,3,3,night);
    }
  }

  const ost=FarmJarrodSoundtrack;
  const back=['Game shelf',()=>show(),'shelf'];
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function detail(g,ejected=false){
    const {show,canvas,text,fine}=FarmPage;
    const saved=FarmLife.get(storage,{}),now=loaded(g.system,month(),saved);
    const inside=now===g,system=consoles[g.system],item=g.system==='snes'?'cartridge':'disc';
    const copy=inside?'The '+item+' is in the '+system+'.':
      ejected?'The '+item+' is back in its case.':
      now?'Swapping puts '+now.title+' back in its case.':'The '+system+' is empty.';
    const actions=inside?[
      ['Watch on TV',()=>watch(g),'watch',ost.credit(g)],
      ['Eject and put back in case',()=>{change(g,false);detail(g,true);},'eject']
    ]:[['Insert '+item+' into '+system,()=>watch(g),'insert',ost.credit(g)]];
    if(g.id==='chrono'&&FarmSixQuest.season())actions.push(['Six Feet Apart',()=>{
      change(g,true);FarmSixQuest.open();
    },'cartridge']);
    const root=show(g.title,canvas(208,111,g.title+' · Open case')+text(copy)+
      fine(system+(g.id==='iv'?' · Also known as Final Fantasy IV':g.id==='vi'?' · Also known as Final Fantasy VI':'')),
      [...actions,back],'jarrod-case');
    caseView(FarmPlacesArt.kit(root.querySelector('canvas')),g,!inside);
  }
  function watch(g){
    if(g.month>month())return show();
    change(g,true);
    const root=FarmPage.show(g.title,FarmPage.canvas(160,114,g.title+' · Pixel scene')+ost.player(),[
        ['Eject',()=>{change(g,false);detail(g,true);},'eject'],
        ['TV off',()=>{FarmLife.set(storage,{...FarmLife.get(storage,{}),input:null});show();},'off'],back
      ],'jarrod-tv');
    const a=FarmPlacesArt.kit(root.querySelector('canvas')),{d,r,e,box}=a;
    box(0,0,160,114,'#57505f',ink,'#aaa2a2');
    box(4,4,136,104,night,ink,'#8d8195');
    for(const y of [18,36]){
      e(149,y,7,7,ink);e(149,y-1,5,5,'#aaa2a2');r(148,y-6,2,5,cream);
    }
    for(let y=55;y<92;y+=3)r(143,y,12,2,ink);
    r(146,99,6,3,mint);
    const start=performance.now();
    FarmPage.animate(root,()=>picture(d,8,8,128,96,g,(performance.now()-start)/1000),reduced()?0:70);
    ost.start(root,g,()=>score(g));
  }
  function show(){
    const m=month(),available=games.filter(g=>g.month<=m),active=current();
    if(!available.length)return FarmPage.scene('Jarrod’s game shelf','The shelf is still empty.',[['Put it down',closeModal,'done']]);
    const root=FarmPage.show('Jarrod’s game shelf','<div class="jarrod-shelf"></div>',[],'jarrod-games');
    const shelf=root.querySelector('.jarrod-shelf'),saved=FarmLife.get(storage,{});
    shelf.style.cssText='display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px';
    function button(id,title,onClick){
      const b=document.createElement('button');b.type='button';b.className='life-option';
      b.dataset.choice=id;b.setAttribute('aria-label',title);b.onclick=onClick;
      b.style.cssText='padding:4px clamp(2px,4vw - 11px,4px);text-align:center;font:clamp(16px,4.7vw,18px)/1.05 var(--farm-pixel);min-width:0';
      shelf.append(b);return b;
    }
    if(active){
      const tv=button('watch','Watch '+active.title,()=>watch(active));
      tv.style.cssText+=';grid-column:1/-1;display:flex;align-items:center;gap:12px;padding-inline:7px;text-align:left;background:#263546;color:#fff0c5';
      tv.innerHTML=FarmPage.canvas(128,96,active.tune);
      const preview=tv.querySelector('canvas');
      preview.style.cssText='flex:none;width:72px;height:54px;margin:2px;box-shadow:0 0 0 2px #16162c';
      const title=document.createElement('span'),music=document.createElement('small');
      music.textContent=ost.credit(active);music.style.color='#ffdc94';
      title.append('Watch '+active.title+' on TV',music);tv.append(title);
      FarmPage.animate(tv,(_,n,d)=>picture(d,0,0,128,96,active,n*.1),reduced()?0:100);
    }
    for(const g of available){
      const inside=loaded(g.system,m,saved)===g,b=button('case-'+g.id,g.title,()=>detail(g));
      b.style.cssText+=';display:flex;flex-direction:column;align-items:center';
      b.setAttribute('aria-label',g.title+' · '+consoles[g.system]+(inside?' · In console':' · In case'));
      if(inside){b.dataset.loaded='';b.style.borderColor='#236856';}
      const jacket=cover(g);
      jacket.style.cssText='display:block;width:100%;image-rendering:pixelated;height:auto;margin-bottom:4px';
      const caption=document.createElement('small');
      caption.textContent=g.system.toUpperCase()+(inside?' · Loaded':'');
      caption.style.cssText='font:clamp(13px,4vw,14px)/1 var(--farm-pixel);width:100%;margin-top:auto;padding:3px 0 2px';
      if(inside)caption.style.cssText+=';color:#fff9ce;background:#285947';
      b.append(jacket,g.title,caption);
    }
  }

  return {show,screen,systems};
})();
