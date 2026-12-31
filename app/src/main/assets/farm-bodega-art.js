/* A walk through a family album. The two little frames on the wall use
   the same prints as the close-ups. Only the water and lamps move. */
'use strict';
window.FarmBodegaArt=(()=>{
  const {kit,bloom}=FarmPlacesArt,{noise}=FarmArt;
  const ink='#362e40',wine='#742e3b',red='#bc5746',wood='#854532',oak='#bc6b3d',honey='#e7a058',
    gold='#ffcc72',paper='#ffefbe',white='#fffae8',pine='#22554c',sage='#498067',lime='#a5bb66',
    sea='#206572',blue='#459aa2',aqua='#89c5bc',fog='#cbd9d9',lilac='#93638c';
  function surface(w,h){
    return kit(Object.assign(document.createElement('canvas'),{width:w,height:h}));
  }
  // A white sail is visible from the trail, the window and the stone.
  function sail({r,f,line},x,y,s){
    const point=(i,j)=>[x+i*s,y+j*s];
    line(x-8*s,y+2*s,x+7*s,y+2*s,'#204c646b',2);
    f([point(-8,0),point(9,0),point(5,3),point(-5,3)],wine);
    r(x-7*s,y,s*15,1,paper);r(x,y-17*s,1,17*s,ink);
    f([point(-1,-16),point(-1,-1),point(-8,-1)],white);
    f([point(1,-13),point(7,-1),point(1,-1)],paper);
    r(x+1,y-17*s,3*s,2,red);
  }
  function bay(a,night){
    const {w,h,r,e,f,fade,line}=a,sun=Math.floor(w*.54),y=46;
    fade(0,y,night?['#192240','#2c3656','#4d5479','#836f8a']:['#588fc0','#86bbd2','#b8d7d9','#ffdbac','#ffcb94']);
    for(let i=0;i<w/3;i++){
      const x=noise(i,35)%w,u=noise(i,14)%40;
      r(x,u,night?1:noise(i,8)%26+5,1,night?'#fffad898':'#fff7c944');
    }
    if(!night)for(let k=0;k<w;k+=61){
      const j=7+noise(k,6)%17;
      e(k,j,23,2,'#fff3ceae');e(k+10,j-2,13,3,'#fff3cecc');r(k-7,j+4,31,1,'#fff3cecb');
    }
    e(sun,26,15,15,'#ffe7a438');e(sun,26,11,11,white);
    if(night)e(sun-4,23,10,10,'#384168');
    for(const side of [-1,1])for(let n=0;n<3;n++){
      const coast=[];
      for(let i=0;i<=14;i++){
        const x=sun+side*(16+n*19+Math.round(i*w/24));
        coast.push([x,y-Math.round((6+4*Math.sin(i*1.4+n)+noise(i,n)%6)*(1-n*.16)*Math.min(i/3,1))]);
      }
      f([...coast,[coast.at(-1)[0],y]],night?['#505374','#363e59','#2b374c'][n]:['#9694a3','#7d9297','#517d79'][n]);
    }
    fade(y,h,night?['#41516f','#344a6b','#23405c','#263857']:['#95babe','#629eac','#468ca2','#2d7e8c']);
    r(0,y,w,1,'#ffe4b4a3');
    for(let i=0;i<w*2;i++){
      const u=noise(i,29)%(h-y-1),x=i%3?noise(i,44)%w:sun+noise(i,9)%(16+u)-8-(u>>1);
      r(x,y+1+u,1+noise(i,7)%9,1,i%3?night?'#8fa4ba39':'#deffef52':night?'#d4d4dc6c':'#ffdfa598');
    }
    for(let i=0;i<3;i++){
      const x=sun-30+i*8,v=i===1?11:14;
      line(x-2,v-1,x,v,sea);line(x,v,x+2,v-1,sea);
    }
    sail(a,sun+32,69,1);
    if(w>200){sail(a,sun-51,78,1);sail(a,sun+74,58,1);}
  }
  function cypress({line,e,r},x,y){
    e(x-9,y-1,21,3,'#35223830');
    for(const [u,v,l] of [[0,0,7],[-1,0,4],[0,3,2]]){
      const c=[ink,wood,oak][u?1:v?2:0];
      line(x-4+v,y-l,x+2+v,y-31,c,l);
      for(let i=-1;i<=1;i++)line(x+2+v,y-26,x+i*19-5+v,y-46-i*5,c,l-1);
    }
    for(let j=0;j<12;j++){
      const u=x-24+noise(j,5)%46,v=y-36-j*2;
      e(u,v,11,6,ink);e(u-2,v-1,15,5,pine);e(u-1,v-3,14,3,sage);
      for(let i=0;i<5;i++)r(u-11+i*4,v-5+noise(i,j)%4,3,1,lime);
    }
  }
  function cottage({r,e,f,line,box,sign},night){
    e(84,121,67,7,'#36454b50');
    box(25,65,118,55,wood,ink,paper);
    for(let i=0;i<8;i++){
      const y=65+i*6;
      r(26,y,116,5,i%2?oak:'#be7855');r(26,y,116,1,'#e7a470');
    }
    box(115,24,15,29,red,ink,honey);box(112,21,21,5,wood,ink,paper);
    f([[17,64],[37,33],[129,33],[151,64],[147,71],[21,71]],ink);
    for(let j=0;j<7;j++){
      const x=38-j*3,y=35+j*4;
      r(x,y,92+j*6,4,['#375164','#3a5c70','#3b6571'][j%3]);
      for(let i=2;i<91+j*6;i+=7){r(x+i+j%2*2,y,1,3,'#23394a');r(x+i-1,y+2,5,1,'#558594');}
    }
    box(16,64,137,6,paper,wood,white);
    f([[51,68],[84,35],[116,68]],ink);f([[55,67],[84,39],[112,67]],honey);
    line(51,67,84,34,paper,3);line(84,34,116,67,paper,3);
    e(85,54,7,7,wood);e(85,54,5,5,sea);r(80,54,11,1,paper);r(85,49,1,11,paper);
    for(const x of [36,106]){
      box(x-2,76,29,26,paper,wood,white);r(x,78,25,21,night?'#ffe293':'#82bdc3');
      for(let i=0;i<3;i++)r(x+1+i*6,82-i*2,5,2,night?gold:fog);
      r(x,87,25,2,paper);r(x+12,78,2,21,paper);
      box(x-3,100,31,7,red,ink,honey);r(x-1,99,26,2,pine);
      for(let i=0;i<6;i++)e(x+2+i*4,98-i%2,1,1,i%2?paper:gold);
    }
    box(69,73,28,43,paper,ink,white);box(73,76,20,39,sea,ink,blue);
    box(76,79,14,16,aqua,ink,paper);r(82,79,1,16,sea);r(76,87,14,1,sea);r(87,98,3,3,gold);
    for(let i=0;i<3;i++)box(64-i*2,113+i*4,39+i*4,5,oak,wood,paper);
    sign(83,63,'EILEEN',pine);
  }
  function stone(a,x,y,kind){
    const {r,e,box,text}=a;
    e(x,y,26,5,'#29595760');
    for(const [n,c] of [[1,ink],[0,'#b2ada1'],[-2,'#e3d8b6']]){
      e(x,y-23,17+n,10+n,c);r(x-17-n,y-23,35+2*n,19,c);
    }
    box(x-20,y-6,41,7,'#b8af9b',ink,paper);
    text(x,y-25,'JIM',ink);text(x,y-16,'CLEGG',ink);
    if(kind)bloom(a,kind,x+14,y-1,1);
  }
  function bench({r,box,e},x,y){
    e(x,y-1,26,4,'#45513d66');
    for(const u of [x-19,x+16])box(u,y-23,4,22,wood);
    for(let i=0;i<2;i++)box(x-23,y-23+i*6,47,6,oak,wood,honey);
    box(x-24,y-10,49,7,oak,wood,gold);
    r(x-23,y-6,47,1,wood);
  }
  function trail(a,night,memorial,{east,west}){
    const {r,e,line,w,h,box,text}=a;
    bay({...a,h:95},night);
    for(let i=0;i<4;i++){
      const points=[];
      for(let x=-5;x<w+10;x+=8)
        points.push([x,86+i*5+Math.round(Math.cos(x/32)*4)+noise(x,i)%6]);
      a.f([...points,[w,h],[0,h]],[pine,sage,'#759454','#96af5d'][i]);
    }
    for(let i=0;i<1380;i++){
      const x=noise(i,42)%w,y=107+noise(i,8)%(h-107);
      r(x,y,1+i%5,1,['#587d52','#829e51','#bcd46a','#a8b35d'][i%4]);
      if(i%6===0){r(x-1,y-3,1,3,lime);r(x,y-1,1,2,pine);r(x+1,y-2,1,2,sage);}
    }
    const paths=[[210,268],[210,191],[177,163],[131,159],[84,140],[84,117]];
    for(const [u,v,rad,c] of [[0,0,14,'#9a864b'],[0,0,12,'#cfaa68'],[-1,-2,10,'#eacc8d']]){
      function leg([x,y],[X,Y]){
        const n=Math.ceil(Math.hypot(X-x,Y-y)/3);
        for(let j=0;j<=n;j++)e(x+u+(X-x)*j/n,y+v+(Y-y)*j/n,rad,rad-1,c);
      }
      for(let i=1;i<paths.length;i++)leg(paths[i-1],paths[i]);
      leg([210,191],[271,148]);leg([271,148],[331,140]);leg([210,191],[210,108]);
      leg([210,191],[327,218]);leg([210,191],[87,219]);
    }
    for(let i=0;i<32;i++)r(200+noise(i,22)%19,196+i*2,2+i%3,1,i%2?'#c5a36d':paper);
    for(let j=0;j<2;j++){
      const left=j===0?4:242,len=j===0?180:176;
      for(const y of [91,97])r(left,y,len,3,'#e8cb95');
      for(let x=left;x<left+len;x+=17)box(x,86,5,21,'#ce9a6f',wood,paper);
    }
    for(let j=0;j<3;j++)for(let i=0;i<8;i++){
      const x=[29,158,266][j]+i*5,y=[149,115,127][j]+noise(i,7)%6;
      bloom(a,['poppy','lupine','daisy'][i%3],x,y,1);
    }
    cottage(a,night);
    for(const [x,y] of [[389,115],[369,109]]){
      if(window.FarmMaterials?.prop('tree',x,y,{block:'cypress',w:23,h:60,label:'Cypress'})!==false)cypress(a,x,y);
    }
    for(const x of [8,13,398,411])for(let j=0;j<9;j++){
      const y=124+15*j;
      e(x,y,9,6,sage);e(x-2,y-3,8,4,'#79964e');bloom(a,j%3?'rosemary':'poppy',x,y,1);
    }
    for(const x of [194,222])box(x,93,4,17,oak,wood,honey);
    box(180,88,60,13,pine,ink,sage);text(210,92,'BODEGA BAY',paper);
    if(memorial){
      for(let i=0;i<16;i++){
        const x=293+5*i,y=126+noise(i,87)%4;
        e(x,y,4,3,sage);bloom(a,i%3?'rosemary':'lupine',x,y,1);
      }
      if(east)stone(a,331,135);
    }else if(east)bench(a,331,135);
    if(west)bench(a,86,215);
    box(296,198,64,19,wood,ink,oak);box(293,192,70,14,oak,wood,honey);
    r(296,193,64,6,ink);
    for(const [i,kind] of ['poppy','daisy','lupine','rosemary'].entries())bloom(a,kind,304+i*16,197,2);
    for(let i=0;i<w;i+=5)if(i<184||i>238){
      const y=255+noise(i,33)%8;
      e(i,y,8,5,sage);bloom(a,i%3?'lupine':'poppy',i,y,1);
    }
    box(184,237,53,14,wine,ink,honey);text(210,242,'BRIARWOOD',paper);
    for(let j=0;j<3;j++)r(207+j,253+j,7-j*2,1,paper);
  }
  function oxford({r,f,e,box,line,d},jim){
    const black='#242433',plaster='#ede5ce';
    r(0,0,168,104,plaster);r(0,0,168,13,black);r(0,10,168,2,'#4b464b');
    for(const [x,u] of [[0,43],[120,165]]){
      line(x,49,u,11,black,6);line(x,11,u,49,black,6);
      box(x,46,48,34,black,black,'#625c61');
      for(let i=0;i<4;i++)for(let j=0;j<3;j++){
        const v=x+3+11*i,y=49+j*10;
        r(v,y,9,8,'#65788c');r(v,y,9,1,'#b7c2c3');
        line(v,y+5,v+5,y,'#91a4b1');
      }
      r(x,79,47,7,black);r(x,80,47,1,'#6b5754');r(x,86,47,10,'#959492');
    }
    box(44,4,79,94,black,black,'#4d413d');box(49,13,69,83,plaster,black,fog);
    box(54,17,59,80,'#4a3031',black,wood);
    r(58,21,51,74,'#221e25');
    for(let j=0;j<5;j++)r(58,27+j*13,11+j,2,'#724933');
    box(92,28,15,25,wood,ink,honey);r(94,30,11,21,'#e1af61');
    for(let x=95;x<106;x+=5)r(x,32,2,18,'#71503b');
    r(45,92,81,6,'#605255');r(43,92,83,1,'#ad9f93');
    r(0,98,168,6,'#8b8279');r(44,98,81,1,'#c2beb0');
    for(const x of [28,132]){
      box(x-11,87,25,11,red,ink,oak);
      for(let i=-2;i<=2;i++){
        e(x+4*i,84+i%2,5,4,pine);e(x+4*i,81+i%2,2,2,i%2?red:gold);
      }
    }
    d.drawImage(jim,60,31);
    // The green checks are visible through the open jacket.
    for(let y=69;y<79;y++){
      const n=Math.min(3,Math.floor((y-67)/2));
      for(let x=-n;x<=n;x++)r(84+x,y,1,1,x%3===0?y%3?pine:gold:y%3?sage:'#86aea0');
    }
  }
  function together(a,jim,eileen){
    const {r,e,line,d}=a;
    bay(a,false);r(0,83,168,21,sage);
    r(0,70,168,4,oak);r(0,70,168,1,paper);r(0,75,168,3,wood);
    for(let x=7;x<168;x+=25){r(x,68,6,27,wood);r(x,68,3,26,honey);}
    e(83,94,48,6,pine);
    d.drawImage(jim,39,28);d.drawImage(eileen,83,31);
    for(const x of [6,23,132,151])bloom(a,x%2?'lupine':'poppy',x,101,2);
  }
  function chart(a){
    const {w,h,r,line,e,text,box}=a;
    r(0,0,w,h,'#f8eac3');
    for(let y=6;y<h;y+=6)r(0,y,w,1,'#eddcab');
    for(let x=0;x<w;x+=6)r(x,0,1,h,'#f7e5b8');
    text(84,5,'FAMILY',ink);
    function link(x,y,u,v,c){line(x,y,u,v,c,2);}
    link(23,30,80,30,sage);link(80,30,144,30,lilac);
    link(51,30,51,50,sage);link(51,50,81,50,sage);
    link(81,50,112,71,sea);link(112,71,143,91,sea);
    for(const [x,y,name,c] of [[23,30,'HELEN',pine],[80,30,'JIM',wine],[144,30,'EILEEN',lilac],
      [81,50,'SUSIE',pine],[112,71,'JASON',sea],[143,91,'LUNA',wine]]){
      const width=name.length*2+6;
      box(x-width,y-7,width*2+1,15,white,c,gold);text(x,y-2,name,c);
    }
    bloom(a,'poppy',25,91,2);bloom(a,'lupine',40,93,2);bloom(a,'daisy',56,95,2);
    e(40,97,27,2,'#644a3933');
  }
  function shell(a,jim,ox,photo,night){
    const {r,e,line,d,room,box,rug,table,books}=a;
    room('#adb8a2','#cfd2a8',0,75);
    rug(87,107,126,59,[sea,blue,'#dcad72']);
    const light=surface(168,104);bay(light,night);
    box(97,11,106,56,oak,ink,paper);d.drawImage(light.d.canvas,101,15,98,47);
    r(131,13,3,51,wood);r(165,13,3,51,wood);
    r(100,36,100,2,wood);r(100,36,100,1,paper);
    box(94,62,112,7,oak,wood,paper);
    for(const [x,print] of [[24,ox],[222,photo]]){
      box(x,12,54,39,wood,ink,honey);r(x+3,15,48,33,paper);d.drawImage(print,x+5,17,44,29);
      box(x-5,76,65,26,wood,ink,honey);box(x-7,67,69,12,oak,wood,paper);
      for(const u of [x-1,x+28]){box(u,80,27,18,oak,wood,honey);r(u+12,86,4,2,gold);}
      books(x-1,67,6);
      const z=x+38;
      box(z-8,48,20,19,gold,wood,paper);r(z-6,50,16,15,blue);
      d.drawImage(jim,4,1,40,39,z-6,50,16,15);
    }
    for(const x of [81,218]){
      e(x,85,10,3,'#392b3a44');box(x-6,72,13,13,red,wine,honey);box(x-8,70,17,5,oak,wood,paper);
      for(let i=0;i<6;i++)e(x-5+i*2,70-noise(x,i)%13,3,6,i%2?sage:pine);
    }
    table(49,175,66);
    for(const u of [33,59])line(45,105,u,149,wood,3);
    const plan=surface(168,104);chart(plan);
    box(24,108,49,34,oak,wood,gold);d.drawImage(plan.d.canvas,26,110,45,30);
    for(let i=0;i<5;i++){
      const x=24+i*5;
      r(x,149+i%3,4,2,[pine,sea,red,lilac,ink][i]);r(x+2,149+i%3,2,1,paper);
    }
    box(51,145,17,9,paper,wood,white);
    table(250,175,65);
    box(226,142,36,15,wine,ink,red);r(243,142,1,14,gold);r(230,147,8,1,gold);r(248,149,9,1,gold);
    e(268,146,5,2,paper);r(263,138,10,8,paper);e(268,138,5,2,white);e(268,138,4,1,wood);
    box(116,187,68,17,wine,wood,honey);
    a.text(150,192,'BODEGA BAY',paper);
    for(let i=0;i<3;i++)r(147+i,198+i,7-i*2,1,paper);
    if(night){
      r(0,0,300,216,'#4c336549');e(150,75,43,12,'#ffdc9954');
    }
  }
  function pictures(jim,eileen){
    const j=AvatarMaker.worldSprite(jim),e=AvatarMaker.worldSprite(eileen);
    const ox=surface(168,104),pair=surface(168,104),paper=surface(168,104);
    oxford(ox,j);together(pair,j,e);chart(paper);
    return {jim:j,oxford:ox.d.canvas,family:pair.d.canvas,chart:paper.d.canvas};
  }
  function interior(photos,night){
    const a=surface(300,216);
    shell(a,photos.jim,photos.oxford,photos.family,night);
    return d=>d.drawImage(a.d.canvas,0,0);
  }
  function exterior(night,memorial,last,props={east:true,west:true}){
    const a=surface(420,264);
    trail(a,night,memorial,props);
    return (d,p,t)=>{
      d.drawImage(a.d.canvas,0,0);
      if(memorial){
        const kind=last();
        if(kind)bloom({r:p.rect},kind,345,133,1);
      }
      for(let i=0;i<21;i++){
        const x=168+noise(i,50)%108,y=47+noise(i,49)%35;
        p.rect(x+Math.sin(t+i)*2,y,2+Math.floor(2*Math.sin(t*2+i)),1,night?'#ece7f464':'#fff4caad');
      }
      if(night){
        p.rect(0,82,420,182,'#3329585c');
        for(const x of [48,118])p.ellipse(x,90,18,13,'#ffc34432');
      }
    };
  }
  function dedication(a,kind,night){
    const {e,r,box,text}=a;
    bay(a,night);
    e(84,96,99,21,pine);
    e(84,53,46,27,ink);r(38,53,93,38,ink);
    e(84,53,44,25,'#d7cfb9');r(40,53,89,36,'#d7cfb9');
    box(32,86,106,10,'#aaa390',ink,white);
    text(84,44,'JIM CLEGG',ink,2);text(84,64,'1933 - 2024',ink);
    for(let i=0;i<7;i++){
      bloom(a,i%2?'lupine':'rosemary',4+i*5,96+noise(i,44)%6,2);
      bloom(a,i%2?'poppy':'daisy',137+i*5,96+noise(i,43)%6,2);
    }
    if(kind)bloom(a,kind,113,96,3);
  }
  function garden(a,kind){
    const {r,box,text}=a;
    if(!kind){
      r(0,0,168,54,pine);
      for(const [i,k] of ['poppy','daisy','lupine','rosemary'].entries()){
        bloom(a,k,22+i*41,47,3);r(16+i*41,48,12,1,sage);
      }
      return;
    }
    a.plank(0,0,168,71);box(17,3,134,63,wine,ink,honey);
    for(const x of [22,85]){
      box(x,6,62,57,paper,wood,white);
      for(let j=0;j<6;j++)r(x+6,16+j*6,20+noise(x,j)%32,1,'#c8956b70');
    }
    bloom(a,kind,54,53,3);box(47,45,18,5,white,honey);
    text(116,28,'FOR JIM',ink);
  }
  return {exterior,interior,pictures,dedication,garden,bay};
})();
