/* Seven windows on one early morning. The solar shadows on the walk
   match the shadows in the stick experiment. */
'use strict';
window.FarmDawnArt=(()=>{
  const W=454,H=302,w=188,h=114;
  const ink='#28243f',dark='#1c2641',deep='#2c3e61',blue='#4879a5',cloud='#96bbcf',sky='#badee2',
    water='#397591',foam='#85cfc1',pine='#245458',spruce='#326966',fern='#51916e',moss='#84ac62',
    leaf='#b7cb70',sage='#d4da88',teal='#34958d',plum='#644263',rasp='#a44d66',pink='#f58882',
    orange='#e27240',red='#c9413e',crimson='#812f41',rose='#dd5864',gold='#fabd4d',light='#ffda7a',
    sand='#f1bd83',cream='#ffe4b8',white='#fffae6',oak='#77413d',bark='#543845',wood='#aa5c45',brick='#cb7850',
    iris='#7c6d99',lilac='#c293ac',reed='#a08b50';
  const palette={ink,dark,deep,blue,cloud,sky,water,foam,pine,spruce,fern,moss,leaf,sage,teal,plum,
    rasp,pink,orange,red,crimson,rose,gold,light,sand,cream,white,oak,bark,wood,brick,iris,lilac,reed};
  const n=(i,j)=>FarmArt.noise(i,j),wave=(z,t=1)=>Math.round(Math.sin(z)*t);
  const round=Math.round,pi=Math.PI;
  const horizon=[
    [dark,deep,'#4d527f','#7b719a','#c28499','#f5a171'],
    ['#394675','#6c6998','#af78a1',pink,sand,light],
    [blue,'#728eb9',cloud,lilac,'#fca978',light],
    [blue,'#7fa7cf',cloud,'#ede3c1',light,cream],
    ['#689ad3','#7cb6d7','#9dced9',sky,'#cae9d8','#ffefbe'],
    ['#43395e','#68426d','#af5271',pink,'#fa9960',gold]
  ];
  const trees=[
    [pine,spruce,fern,moss,leaf],['#21544d','#33775a','#5b9760','#97b860','#ced16c'],
    ['#623b45','#984433','#c65837','#e1853f','#f9b859'],[deep,water,blue,cloud,white]
  ];
  const floors=[[spruce,fern,moss,leaf],['#386653','#57905b','#7eb15b','#bbcd69'],
    ['#785641','#ae7546','#c19854','#e5bb61'],['#7197af','#98bdce','#c4dbe0','#f4f5df']];
  const shadow=env=>[24,42,34,22,9,-36][env.phase];
  const tones=env=>trees[env.season];
  const nights=env=>env.phase===0||env.phase===5;
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sun(a,x,y,R,env){
    const {r,e}=a,moon=env.phase===0;
    for(let i=3;i>0;i--)e(x,y,R+i*6,R+i*6,moon?'#ffccbb12':'#fff7b222');
    e(x,y,R,R,moon?cream:white);
    if(moon)e(x+round(R*.45),y-round(R*.32),round(R*.91),round(R*.91),horizon[0][1]);
    else if(env.phase<3||env.phase===5)for(let i=0;i<3;i++)r(x-R-2,y+3+i*3,R*2+4,1,'#ffa86755');
  }
  function skyBand(a,width,height,env,place='hill'){
    const {r,e,f}=a,band=horizon[env.phase];
    for(let i=0;i<6;i++)r(0,i*height/6,width,Math.ceil(height/6)+1,band[i]);
    if(nights(env))for(let j=0;j<width/4;j++){
      const x=n(j,46)%width,y=n(j,18)%Math.max(5,round(height*.64));
      if(j%15===0)r(x-1,y,3,1,cream);
      r(x,y,1,j%15?1:3,white);
    }
    const x0=round(width*[.67,.25,.33,.43,.57,.78][env.phase]);
    const y0=round(height*[.33,.68,.55,.45,.28,.61][env.phase]);
    sun(a,x0,y0,width>300?17:11,env);
    for(let j=0;j<width/24;j++){
      const x=n(j,4)%width,y=3+n(j,29)%round(height*.55),d=9+n(61,j)%23;
      const c=nights(env)?'#f5939e3d':'#ffeed991';
      e(x,y,d,2,c);e(x-3,y-2,d/2,3,c);e(x+5,y-1,d/3,3,c);
    }
    const hills=nights(env)?[plum,deep,dark]:env.sky==='fog'?[cloud,blue,water]:[iris,blue,spruce];
    for(let j=0;j<3;j++){
      const pts=[[0,height]];
      for(let x=0;x<=width+12;x+=12)pts.push([x,Math.max(6,height-[21,14,8][j]+wave(j*4+x*.044,8)+wave(x*.14+j,3)-n(x,j)%6)]);
      f([...pts,[width,height]],hills[j]);
    }
    if(['hill','porch'].includes(place))for(let j=0;j<18;j++){
      const x=n(j,72)%width,y=height-5-n(40,j)%14;
      r(x-4,y,11,height-y,nights(env)?deep:water);f([[x-6,y],[x+1,y-7],[x+9,y]],oak);
      if(j%3===0)r(x-1,y+2,3,3,nights(env)?gold:sand);
    }
    for(let j=0;j<width/6;j++){
      const x=n(61,j)%width,y=height-3-n(11,j)%5;
      e(x,y,5,6,hills[2]);e(x-2,y-3,3,5,hills[2]);
    }
  }
  function lake(a,x,y,width,height,env){
    const {r}=a,sh=nights(env);
    r(x,y,width,height,sh?deep:water);
    for(let j=0;j<Math.round(width*height/150);j++){
      const u=x+n(j,43)%width,v=y+n(12,j)%height;
      r(u,v,Math.min(x+width-u,n(23,j)%9+4),1,j%3?sh?blue:'#4c94a0':sh?lilac:foam);
    }
    for(let j=0;j<height/4;j++){
      const k=n(j,4)%15+3;
      r(x+width*.6+wave(j*3,5)-k/2,y+j*4,k,1,env.phase===0?cream:sh?pink:light);
    }
  }
  function grass(a,x,y,c,size=1){
    const {r,line}=a;
    line(x,y,x-2*size,y-3*size,c);line(x,y,x+1,y-5*size,c);
    line(x+1,y,x+4*size,y-3*size,c);r(x-1,y,3,1,c);
  }
  function reeds(a,x,y,hue,n0=0){
    const {r,line}=a;
    for(let j=-2;j<=2;j++){
      const u=x+j*4,v=y-6-n(j+3,x)%21,b=wave(n0+j*.3,2);
      line(u,y,u+j+b,v,hue,2);
      if(j%2===0){r(u+j+b-1,v-6,4,10,oak);r(u+j+b,v-6,2,7,wood);}
      else line(u,y-4,u+j*3+b,v+3,leaf,2);
    }
  }
  function bow(a,x,y,width,c){
    const {line}=a;
    line(x,y,x-width,y-6,c,2);line(x-width,y-6,x-width-5,y-2,c);
    line(x,y,x+width,y-5,c,2);line(x+width,y-5,x+width+5,y-1,c);
  }
  function tree(a,x,y,sz,env,fruit=false,material){
    if(y<H&&window.FarmMaterials?.prop('tree',x,y,{w:sz*.8,h:sz+15,material,label:fruit?'Pear':undefined})===false)return;
    const {r,e,f,line}=a,t=tones(env),z=sz/52;
    const u=round(x),v=round(y),len=shadow(env)*z;
    e(u+len*.42,v+1,sz*.43,5,'#2d284655');
    f([[u-5,v],[u+6,v],[u+len+12,v+9],[u+len-12,v+7]],'#2f23383d');
    f([[u-9*z,v],[u-4*z,v-12*z],[u-5*z,v-42*z],[u+4*z,v-38*z],[u+4*z,v-10*z],[u+10*z,v]],bark);
    r(u-3*z,v-32*z,5*z,30*z,oak);
    for(let i=0;i<4;i++){
      const side=i%2?1:-1;
      line(u+side*3*z,v-(16+i*4)*z,u+side*(12+i*2)*z,v-(27+i*6)*z,bark,3);
    }
    for(let i=0;i<13;i++){
      const dx=(n(i,71)%39-19)*z;
      const X=u+dx,Y=v-sz+Math.abs(dx)*.5+(n(i,3)%16)*z;
      const v0=(n(i,21)%6+9)*z;
      e(X,Y,v0,v0*.88,t[0]);e(X-1,Y-3*z,v0*.93,v0*.8,t[i<9?1:2]);
      e(X-3*z,Y-7*z,v0*.68,v0*.53,t[i%4?3:4]);
      if(fruit&&env.season!==3){e(X+3,Y-2,3,3,env.season===0?white:red);r(X+2,Y-4,2,1,cream);}
    }
    for(let j=0;j<13;j++)r(u+(n(j,42)%38-19)*z,v-sz+(n(j,8)%24-9)*z,3*z,1*z,t[j%2?4:0]);
  }
  function roof(a,x,y,w,h,env){
    const {r,box,f}=a;
    box(x,y-h,w,h,wood,bark,sand);
    for(let j=5;j<h;j+=6){r(x+1,y-h+j,w-2,1,oak);r(x+1,y-h+j+1,w-2,1,brick);}
    f([[x-11,y-h],[x+8,y-h-22],[x+w-8,y-h-22],[x+w+11,y-h]],plum);
    for(let j=0;j<4;j++)r(x-10+j*5,y-h-4-j*5,w+20-10*j,3,red);
    r(x-11,y-h,w+22,3,ink);
    for(let i=15;i<w-24;i+=43){
      box(x+i,y-h+10,25,h-20,deep,bark,sand);r(x+i+2,y-h+12,21,h-24,env.phase>2?cloud:gold);
      r(x+i+11,y-h+11,3,h-21,oak);r(x+i,y-h+20,24,2,oak);
    }
  }
  function path(a,x,y,u,v,w,c,seed=0){
    const l=Math.max(1,Math.floor(Math.hypot(u-x,v-y)));
    for(let i=0;i<=l;i+=3){
      const j=i/l,z=Math.sin(j*pi)*wave(j*4+seed,3);
      a.e(x+(u-x)*j+z,y+(v-y)*j,w/2+n(i,31)%2,w*.37+n(i,6)%3,c);
    }
  }
  function tracks(a,x,y){
    for(let j=0;j<7;j++){
      const u=x+j*5,v=y+wave(j*1.28,3);
      a.line(u-2,v,u+2,v-2,bark);a.line(u,v,u,v-3,bark);a.r(u+1,v,1,1,bark);
    }
  }
  function shadows(a,x,y,env,size=1){
    const dx=round(shadow(env)*size);
    a.f([[x-4,y-2],[x+5,y],[x+dx+7,y+10],[x+dx-7,y+9]],'#32294652');
    a.e(x+dx,y+9,8,3,'#31234842');
  }
  function rail(a,x,y,width,env){
    const {r}=a;
    for(let i=0;i<=width;i+=21){
      shadows(a,x+i,y,env,.34);
      r(x+i-2,y-20,6,20,bark);r(x+i-1,y-19,3,18,wood);r(x+i-1,y-19,3,2,sand);
    }
    for(const j of [6,15]){r(x,y-j,width,4,oak);r(x,y-j,width,1,brick);}
  }
  function bridge(a,y,env){
    const {r,box}=a;
    box(163,y-32,128,67,bark,ink,sand);
    for(let i=164;i<=285;i+=9){r(i,y-31,8,64,wood);r(i,y-31,2,63,brick);}
    for(let j=-1;j<=1;j+=2)rail(a,164,y+j*31,123,env);
    for(let i=0;i<29;i++)r(168+n(i,11)%112,y-27+n(i,16)%56,1,5,oak);
  }
  function plank(a,x,y,w,h){
    const {r}=a;r(x,y,w,h,bark);
    for(let j=0;j<h;j+=9){r(x,y+j,w,8,wood);r(x,y+j,w,1,brick);}
    for(let j=0;j<h/9;j++)for(let i=1;i<=w/43;i++)r(x+43*i+(j%2)*14-24,y+9*j,1,9,oak);
  }
  function base(k,env){
    const c=Object.assign(document.createElement('canvas'),{width:W,height:H}),a=FarmPlacesArt.kit(c);
    const {r,e,f,box}=a,soil=floors[env.season],sh=nights(env);
    skyBand(a,W,100,env,k);
    r(0,96,W,H-96,soil[1]);r(0,96,W,11,soil[0]);
    for(let i=0;i<280;i++){
      const x=n(2,i)%W,y=99+n(i,3)%197;
      e(x,y,5+n(2,i)%7,1+n(i,11)%3,i%3?'#ffef9c13':'#1a453422');
      if(i%3===0)grass(a,x,y,soil[i%4]);
      if(i%7===0)r(x-1,y-3,3,2,env.season===0?pink:gold);
    }
    const tint=env.season===3?'#abbdca':env.season===2?'#d89459':'#c8ac70';
    for(const [x,y,u,v,z] of [[0,191,454,191,35],[227,187,227,302,39],[102,121,102,251,27],
      [348,121,348,251,27],[102,126,348,126,19],[102,249,348,249,19]])path(a,x,y,u,v,z,tint,x*.12);
    if(k==='bridge'){
      path(a,151,245,151,301,37,tint);
      lake(a,175,89,104,213,env);
      for(const x of [172,281])for(let y=102;y<299;y+=9)e(x,y,7,7,soil[y%3]);
      bridge(a,191,env);
      for(const x of [176,276])for(const y of [142,263])reeds(a,x,y,pine,4);
      for(const [kind,x,y,size] of [['sandstone',161,129,.35],['limestone',291,149,.5],['granite',289,247,.6]]){
        if(window.FarmMaterials?.prop(kind,x,y,{w:18,h:14,size})!==false)FarmTown.creekStone({rect:r,ellipse:e},{kind,x,y});
      }
    }else if(k==='reed'||k==='hide'){
      lake(a,0,82,W,83,env);
      for(let i=0;i<27;i++)reeds(a,n(5,i)%W,159+n(i,2)%8,soil[i%2]);
      plank(a,56,108,344,58);plank(a,76,148,54,56);plank(a,321,148,54,56);
      rail(a,57,107,343,env);
      if(k==='hide'){roof(a,174,113,106,57,env);plank(a,204,122,46,40);}
    }else if(k==='porch'){
      roof(a,122,100,209,50,env);
      plank(a,38,100,378,61);plank(a,195,156,63,47);
      rail(a,39,102,109,env);rail(a,292,102,116,env);
      for(let j=0;j<4;j++){r(195,163+j*11,64,3,oak);r(195,164+j*11,64,1,sand);}
    }else if(k==='wood'){
      for(let x=9;x<W;x+=34)tree(a,x,100+n(x,32)%7,47+n(13,x)%25,env,false,'cedar');
      for(let j=0;j<6;j++){
        const x=60+j*64;
        f([[x,42],[x+14,41],[x-9,253],[x-63,269]],'#ffdf921d');
      }
    }else if(k==='orchard'){
      for(let x=32;x<W;x+=65)tree(a,x,103,58,env,true);
      for(let j=0;j<33;j++){
        const x=n(2,j)%W,y=112+n(j,52)%162;
        e(x,y,3,2,red);r(x,y-3,2,2,leaf);
      }
    }else if(k==='hill'){
      for(let j=0;j<3;j++)rail(a,22+j*148,104,107,env);
      for(const x of [28,157,284,424]){shadows(a,x,137,env,.75);box(x-5,110,11,27,iris,plum,lilac);}
    }
    if(!['reed','hide','wood','orchard'].includes(k)){
      for(let i=0;i<2;i++)tree(a,i?430:23,112,i?71:58,env,k==='porch');
    }
    for(let i=0;i<140;i++){
      const x=n(i,66)%W,y=163+n(8,i)%128;
      if(k!=='bridge'||x<165||x>291)r(x,y,3,1,i%2?'#fff1a437':'#56253b30');
    }
    for(const x of [10,430])for(let j=0;j<3;j++)tree(a,x+j*6,283+j*19,42+j*8,env,k==='orchard');
    if(k!=='bridge')tracks(a,232,157);
    if(sh)r(0,0,W,H,env.phase===0?'#241d5360':'#97395637');
    if(env.sky==='rain')r(0,0,W,H,'#2e42724f');
    if(env.sky==='fog')r(0,0,W,H,'#d9e6ea57');
    return c;
  }

  const coats={
    comma:[red,crimson,orange],wren:[wood,oak,sand],jay:[blue,deep,white],
    tap:[ink,deep,cream],duck:[fern,bark,sand],king:[teal,water,orange],
    swallow:[deep,ink,cream],hawk:[wood,bark,sand],finch:[light,ink,gold]
  };
  function animal(a,id,x,y,s=0,z=1,face=1,flying=false){
    const {d,e,r,line,f}=a;
    d.save();d.translate(round(x),round(y));d.scale(z*face,z);
    const flight=wave(s,4),breath=wave(.6*s);
    if(id==='frog'){
      e(0,4,11,5,pine);e(0,2,8,5,fern);
      e(0,3,5+breath,3,leaf);
      for(const u of [-5,5]){e(u,-2,4,4,leaf);e(u,-2,3,3,pine);r(u,-3,1,1,cream);}
      r(-2,1,4,1,pine);
    }else if(id==='heron'){
      for(const u of [-4,1]){line(u,2,u+1,15,bark);line(u+1,15,u+5,15,ink);}
      f([[-12,3],[0,-5],[7,2]],cream);e(0,0,8,5,white);
      line(3,0,6,-6,cream,4);line(6,-6,3,-12,white,3);line(3,-12,7,-15+breath,white,3);
      e(7,-14+breath,5,3,white);r(8,-15+breath,2,1,ink);
      f([[11,-15+breath],[22,-13+breath],[11,-12+breath]],gold);
    }else if(id==='owl'){
      e(0,0,8,10,bark);e(0,-4,10,8,wood);
      for(const u of [-4,4]){e(u,-4,5,5,cream);e(u,-4,3,3,ink);r(u,-5,1,1,white);}
      f([[-2,-1],[2,-1],[0,2]],gold);
      for(let j=0;j<3;j++)r(-3+j%2,3+j*2,5,1,oak);
    }else if(['bee','firefly'].includes(id)){
      const c=id==='bee'?gold:leaf;
      if(id==='firefly')for(let i=0;i<3;i++)e(0,0,4+i*4+breath,4+i*4+breath,'#e6fa8755');
      for(const u of [-4,4])e(u,-4,4,4+breath,'#eff5efdd');
      e(0,0,6,4,ink);e(-2,0,4,3,c);r(3,-2,1,1,white);if(id==='bee')r(-2,-3,2,6,bark);
    }else{
      const [body,wing,bib]=coats[id];
      const up=id==='wren'?7:id==='duck'?2:-4;
      if(id!=='duck'&&!flying)for(const j of [-3,3]){r(j,3,1,5,bark);r(j,7,3,1,bark);}
      f([[-5,-1],[-14,-up+breath],[-13,-up+3+breath],[-4,3]],wing);
      if(id==='comma')r(-13,4+breath,2,2,white);
      if(id==='swallow')line(-5,0,-14,8,ink,2);
      e(0,0,9,6,body);e(4,2,5,4,bib);
      const tall=id==='duck'?2:0;
      const v=-5+breath-tall;
      e(6,v,5,5,body);
      if(['comma','jay','king'].includes(id))f([[1,v-9],[9,v-3],[2,v]],body);
      if(id==='comma')e(8,v+1,3,3,ink);
      if(id==='tap'){r(2,v-5,7,3,red);r(7,v-4,2,2,rose);}
      if(id==='finch')r(2,v-5,7,3,ink);
      r(6,v-1,2,2,ink);r(6,v-1,1,1,white);
      f([[10,v-1],[id==='king'||id==='duck'?17:14,v],[10,v+2]],id==='king'?ink:gold);
      if(flying||id==='hawk'||id==='swallow'){
        f([[3,-1],[-6,-10+flight],[-17,-13+flight],[-8,-3+flight*.6],[-8,2]],wing);
        f([[0,-1],[1,-7-flight],[-2,-11-flight],[6,-6-flight],[6,1]],body);
      }else{
        e(-3,0,6,4,wing);r(-7,-2,5,1,id==='jay'||id==='tap'?white:body);
        r(-8,1,5,1,id==='finch'||id==='jay'?cream:body);
      }
    }
    d.restore();
  }
  function air(a,width,height,v,z){
    const {r,e,line}=a;
    if(v.sky==='fog'){
      for(let i=0;i<9;i++){
        const x=(n(43,i)%width+z*(i%3+1)*.6)%(width+132)-66;
        const y=23+n(2,i)%(height-33);
        e(x,y,84,9,'#fffbf331');e(x-20,y-5,34,9,'#ecf2f825');
      }
    }else if(v.sky==='rain'){
      for(let i=0;i<width/4;i++){
        const y=(n(i,21)%height+z*9)%height,x=(n(i,14)+width-y*.2)%width;
        line(x,y,x-1,y+7,'#d7f8fc90');
      }
    }else for(let j=0;j<width/16;j++){
      const x=n(j,64)%width+wave(z*.085+j,4),y=7+n(25,j)%(height-11)+wave(z*.08+j*2,3);
      if(v.season===3)r(x,(y+z*.5)%height,2,2,white);
      else r(x,y,1,1,j%2?light:cream);
    }
  }
  function object(a,t,env,z){
    const {r,e,line,f,box,sign}=a,x=t.x,y=t.y-6;
    shadows(a,x,y,env);
    if(t.kind==='portal'){
      if(t.dir==='down'){
        sign(x,y-1,t.sign,pine);f([[x-5,y+8],[x+5,y+8],[x,y+14]],cream);
      }else{
        const dir=t.dir==='left'?-1:1,u=x-dir*13;
        r(u-2,y-25,5,29,bark);r(u-1,y-21,2,22,brick);
        sign(u,y-27,t.sign,pine);f([[u+6*dir,y-7],[u+15*dir,y-2],[u+6*dir,y+2]],white);
      }
      return;
    }
    if(t.pic==='scope'||t.pic==='horn'){
      const right=t.pic==='horn';
      for(const i of [-1,0,1])line(x,y-24,x+10*i,y-1,bark,3);
      box(x-7,y-25,14,7,wood,ink,sand);
      if(!right){
        for(let i=0;i<2;i++){
          const u=x-13+i*7;
          line(u,y-35,u+16,y-27,ink,8);line(u,y-34,u+16,y-26,gold,5);
          e(u+2,y-31,6,7,ink);e(u+1,y-32,4,5,water);r(u-1,y-35,3,2,white);
        }
      }else{
        box(x-13,y-34,20,11,wood,bark,cream);
        f([[x-4,y-32],[x+14,y-47],[x+16,y-25]],gold);
        e(x+15,y-36,7,12,wood);e(x+15,y-36,5,10,bark);
        if(Math.floor(z*.4)%3===0)r(x+22,y-46,3,3,light);
      }
    }else if(t.pic==='blanket'){
      box(x-22,y-13,44,17,teal,deep,sage);
      for(let j=-18;j<=18;j+=6)r(x+j,y-12,2,15,sage);
    }else if(t.pic==='bench'){
      for(const j of [-17,17])r(x+j-2,y-25,5,25,bark);
      for(let j=0;j<3;j++)box(x-24,y-25+6*j,48,6,wood,bark,sand);
      box(x-25,y-10,50,8,brick,bark,sand);
    }else{
      for(const j of [-17,17])r(x+j-2,y-15,5,15,bark);
      box(x-23,y-21,46,13,wood,bark,sand);r(x-22,y-13,44,2,brick);
      if(t.pic==='desk'){
        for(let j=0;j<3;j++)box(x-19+13*j,y-26,9,10,[rose,gold,teal][j],ink,white);
        r(x+13,y-35,3,21,bark);r(x+13,y-31,3,4,cream);
      }else{
        box(x-16,y-30,33,15,leaf,ink,sage);
        for(const j of [-14,1]){
          r(x+j,y-29,13,12,cream);
          for(let i=0;i<3;i++)r(x+j+2,y-26+i*3,8,1,wood);
        }
      }
    }
    sign(x,y+1,t.flag,deep);
  }
  function scene(k,v,targets,animals,permitted){
    const src=base(k,v),b=FarmPlacesArt.kit(src),reduced=still();
    for(const t of targets){
      if(t.kind==='portal')object(b,t,v,0);
      // A blanket keeps the listening spot usable after chopping the seat.
      if(t.pic==='bench'&&window.FarmMaterials?.prop('bench',t.x,t.y-6,{block:t.id,w:52,h:25})===false)t.pic='blanket';
    }
    let a;
    return function(d,p,clock,time,sprites){
      a??=FarmPlacesArt.kit(d.canvas);d.drawImage(src,0,0);
      const z=reduced?0:clock*5;
      if(permitted){
        for(const t of targets)if(t.kind!=='portal')sprites.push({y:t.y-8,draw:()=>object(a,t,v,z)});
        for(let j=0;j<2;j++){
          const u=j?333:107,y=j?76:86,phase=reduced?0:Math.max(0,Math.sin(z*.083+pi*j));
          const id=animals[j];
          if(id==='duck'){
            const x=230+wave(z*.07,30),y=111+wave(z*.06,3);
            a.e(x,y+5,16,2,'#dbf2d779');animal(a,id,x,y,z,.81,Math.cos(z*.07)<0?-1:1);
          }else if(id==='heron'||id==='frog'){
            const jump=id==='frog'?Math.max(0,wave(z*.38,6)-2):0;
            animal(a,id,j?315:96,id==='frog'?101-jump:95,z,.83,j?-1:1);
          }else if(id==='bee'||id==='firefly'){
            animal(a,id,u+wave(z*.12,23),y+wave(z*.2,9),z,.92,-1);
          }else animal(a,id,u+(j?-1:1)*phase*117,y-phase*49,z,.85,j?-1:1,phase>0);
        }
      }
      if(!reduced&&k==='bridge')for(let j=0;j<9;j++){
        const y=223+(j*13+clock*6)%72;
        p.rect(182+n(j,7)%75,y,9,1,foam);
      }
      air(a,W,H,v,z);
    };
  }
  function small(a,z,k,v,id){
    const {r,e,line}=a;
    skyBand(a,w,78,v,k);
    if(k==='porch'){
      r(0,73,w,41,wood);for(let j=0;j<8;j++)r(0,74+6*j,w,2,oak);
      rail(a,0,87,w,v);tree(a,26,86,54,v,true);
    }else if(['reed','hide','bridge'].includes(k)){
      lake(a,0,70,w,44,v);
      for(let j=0;j<7;j++)reeds(a,9+j*28,115,fern,z*.15+j);
    }else{
      r(0,72,w,h-72,floors[v.season][2]);
      for(const x of [24,51,164])tree(a,x,79,45,v,k==='orchard');
      for(let j=0;j<10;j++)grass(a,13+j*19,h-3,pine,2);
    }
    line(0,101,109,78,bark,5);line(46,91,68,80,oak,3);
    animal(a,id||({porch:'comma',wood:'jay',bridge:'king',reed:'heron',hill:'hawk',orchard:'finch',hide:'swallow'})[k],91,68,z*.7,1.8);
    air(a,w,h,v,z);
  }
  const points={porch:[87,88],wood:[39,80],bridge:[29,45],reed:[61,20],hide:[115,18],hill:[158,39],orchard:[149,78]};
  const marks=['PORCH','WOOD','BRIDGE','REED','HIDE','HILL','PEAR'];
  function map(a,z,here,q,v){
    const {r,e,line,box,text}=a;
    r(0,0,w,h,dark);box(2,2,w-4,h-4,pine,ink,leaf);e(87,52,48,23,water);
    for(let j=0;j<9;j++)r(64+n(j,31)%34,39+j*4,12,1,foam);
    const p=Object.values(points);
    p.forEach(([x,y],i)=>line(x,y,...p[(i+1)%p.length],sand,4));
    Object.entries(points).forEach(([k,[x,y]],i)=>{
      const w=marks[i].length*4+8;
      if(k===here)e(x,y,w*.65,12+wave(.2*z),gold);
      box(x-w/2,y-7,w,14,deep,ink,white);text(x,y-2,marks[i],cream);
    });
    animal(a,'comma',91,55,z,1.2);
  }
  return {W,H,w,h,n,wave,palette,shadow,tones,nights,still,sun,skyBand,lake,grass,reeds,bow,tree,roof,rail,
    tracks,shadows,animal,air,scene,small,points,map};
})();
