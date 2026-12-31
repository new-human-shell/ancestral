/* Scarborough, from the landing to the little things on the table.
   The screens are original title illustrations for each programme. */
'use strict';
window.FarmHomeLiving=(id,k)=>{
  if(!Object.hasOwn(window.FarmHomeLiving.ratios,id))return false;
  const {level:L,ink,cream}=k;
  let {r,line,oval:o,frame,poly:p,text,sprite}=k;
  const white='#fffbe3',paper='#f4dca9',sand='#d3a275',honey='#f49e51',gold='#ffcf54',
    oak='#a95434',wood='#733738',bark='#4f2c34',wine='#83273e',red='#e43c43',coral='#ff8563',
    blush='#f9a6aa',plum='#5c3758',navy='#212341',blue='#435c90',sky='#87cce1',teal='#21778a',
    ice='#96f6eb',pine='#134547',moss='#358259',lime='#b6d85c',leaf='#70b851',shade='#240d3045';
  let seed=4361;
  function dice(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;}
  function path(a,c,b=1){for(let i=2;i<a.length;i+=2)line(a[i-2],a[i-1],a[i],a[i+1],c,b);}
  function grain(x,y,w,h,n,c,wid=1){
    if(L===1)return;
    const before=seed;
    for(let i=0;i<n*(L-1);i++)r(x+dice(w*4)/4,y+dice(h*4)/4,wid,.6,c);
    seed=before;
  }
  // Use the same drawing at furniture, prop and detail scales.
  function panel(x,y,w,h,paint){
    const [rect,stroke,oval,border,poly,label,pic]=[r,line,o,frame,p,text,sprite];
    const a=w/240,b=h/240,q=Math.min(a,b),X=u=>x+a*u,Y=v=>y+b*v;
    r=(u,v,s,t,c)=>rect(X(u),Y(v),s*a,t*b,c);
    o=(u,v,s,t,c)=>oval(X(u),Y(v),s*a,t*b,c);
    frame=(u,v,s,t,c,d,n=1)=>border(X(u),Y(v),s*a,t*b,c,d,n*q);
    line=(u,v,s,t,c,n=1)=>stroke(X(u),Y(v),X(s),Y(t),c,n*q);
    p=(points,c)=>poly(points.map(([u,v])=>[X(u),Y(v)]),c);
    text=(str,u,v,s,t,...args)=>label(str,X(u),Y(v),s*a,t*b,...args);
    sprite=(id,u,v,s,t)=>pic(id,X(u),Y(v),s*a,t*b);
    paint();
    [r,line,o,frame,p,text,sprite]=[rect,stroke,oval,border,poly,label,pic];
  }
  function sparkle(x,y,s,c=white){r(x-s,y,2*s+1,1,c);r(x,y-s,1,2*s+1,c);o(x,y,s/3,s/3,c);}
  function pad(x,y,w,h,c,hi,lo){
    r(x+3,y+4,w-3,h-1,shade);r(x+3,y,w-6,h,ink);r(x,y+3,w,h-6,ink);
    r(x+3,y+1,w-6,h-2,lo);r(x+1,y+3,w-2,h-6,lo);
    r(x+3,y+1,w-7,h-5,c);r(x+1,y+4,w-3,h-11,c);
    path([x+2,y+h*.5,x+2,y+6,x+6,y+2,x+w-7,y+2],hi,1.5);
    if(L>1)path([x+5,y+h-5,x+w-7,y+h-5,x+w-3,y+h-9,x+w-3,y+6],hi,.65);
  }
  function boards(y=0,step=30){
    r(0,y,240,240-y,wood);
    for(let j=y,i=0;j<240;j+=step,i++){
      const h=Math.min(step,240-j);
      r(0,j,240,h-1,['#b86138','#984636','#ad5232','#bc683f'][i%4]);
      r(0,j,240,1,'#ee955e');r(68+i*79%140,j,1,h,wood);
      for(let z=0;z<12;z++)r(dice(230),j+1+dice(h-1),4+dice(48),.75,z%2?shade:'#fcb05c78');
      grain(0,j,240,h,55,'#f69b593f',3);
    }
  }
  function wall(floor){
    r(0,0,240,floor,paper);
    for(let i=1;i<floor;i+=6)for(let j=i%4;j<240;j+=6)r(j,i,1,1,'#d9ae80');
    for(const y of [floor-57,floor-7]){
      r(0,y,240,7,sand);r(0,y,240,4,cream);r(0,y,240,1,white);
    }
    boards(floor,11);
    r(0,floor,240,5,shade);
  }
  function blossom(x,y,s,c,hi){
    const points=[];
    for(let i=0;i<16;i++){
      const d=i%2?.66:1,t=i*Math.PI/8;
      points.push([x+s*d*Math.cos(t),y+s*d*Math.sin(t)]);
    }
    p(points,c);
    for(let i=0;i<8;i++){
      const u=Math.cos(i*Math.PI/4),v=Math.sin(i*Math.PI/4);
      o(x+s*.63*u,y+s*.63*v,s*.21,s*.21,hi);
      line(x,y,x+s*.69*u,y+s*.69*v,c,s*.07);
    }
    o(x,y,s*.46,s*.46,wood);o(x,y,s*.34,s*.34,gold);o(x,y,s*.19,s*.19,wine);
    r(x-s*.18,y-s*.19,s*.16,s*.14,cream);
  }
  function carpet(){
    frame(0,0,240,240,'#17404a',bark,3);
    for(let j=0;j<2;j++)for(let x=8;x<240;x+=15){
      const y=j?224:7;
      p([[x-6,y+4],[x,y-2],[x+6,y+4],[x,y+11]],honey);
      o(x,y+4,3,4,x%2?wine:teal);r(x-1,y+3,2,3,cream);
    }
    frame(4,20,232,200,sand,honey,2);frame(7,25,226,190,'#27616a',wood,2);
    for(let j=0;j<8;j++){
      const x=16+26*j,y=j%2?196:42,d=j%2?-1:1;
      path([x,y,x+12,y+d*32,x+8,y+d*60,x+17,y+d*83],paper,1.5);
      for(let i=0;i<3;i++){
        const b=y+d*(20+22*i),a=x+(i%2?13:8),e=i%2?-1:1;
        p([[a,b],[a+e*8,b-11],[a+e*12,b-22],[a+e*3,b-18]],i%2?gold:'#9cbb77');
        line(a,b,a+e*8,b-16,wood,1);
      }
    }
    for(let i=0;i<12;i++){
      const x=i*17+16,y=134+Math.round(Math.cos(.93*i)*17);
      path([x-4,y+14,x+1,y,x+13,y-5],sand,2);
      p([[x+3,y+1],[x+7,y+8],[x+10,y+16],[x+2,y+11]],i%2?coral:'#85ae76');
      o(x-3,y+12,3,6,wood);o(x-3,y+11,2,4,i%2?gold:blush);
      if(L>=2)line(x,y,x+6,y+10,oak);
    }
    for(const [x,y,s] of [[34,98,49],[108,54,35],[155,114,49],[62,178,27],[122,192,27],[196,171,34],[214,51,21]]){
      panel(x-s*.5,y-s,s,2*s,()=>blossom(120,120,117,x%3?oak:wine,x%3?paper:coral));
    }
    grain(0,0,240,240,920,'#fae4af29',2);
  }
  function settee(){
    o(117,211,112,22,shade);r(28,194,14,31,bark);r(197,194,15,31,bark);
    pad(14,14,211,178,sand,cream,'#975b4b');
    pad(18,19,201,96,'#ecd2a7',white,'#c79070');
    for(let i=0;i<6;i++){
      line(39+i*31,27,36+i*31,35,sand,1);
      path([39+i*31,27,41+i*31,34,44+i*31,37],cream,1.2);
      o(37+i*31,52,3,4,sand);o(37+i*31,51,2,2,cream);
    }
    pad(11,145,218,56,paper,cream,'#b17861');
    pad(18,98,202,64,cream,white,sand);
    pad(123,70,75,48,oak,honey,bark);blossom(160,91,20,wood,paper);
    pad(0,79,32,111,paper,cream,'#af7761');pad(206,79,32,111,paper,cream,'#af7761');
    p([[42,10],[110,10],[117,55],[108,132],[115,182],[51,188],[44,135],[50,54]],navy);
    p([[43,8],[108,8],[113,50],[105,135],[112,178],[53,183],[47,130],[53,49]],teal);
    for(let j=16;j<177;j+=10)path([52,j,74,j+3,94,j-1,108,j],j%3?sky:ice,2);
    for(let i=52;i<111;i+=4)line(i,181,i+3,188-i%3,cream,1.5);
    grain(35,121,163,26,84,'#622b381c');
  }
  function remote(){
    const light=id==='coffee';
    pad(1,1,237,236,light?paper:'#3e3950',light?white:'#817580',light?sand:navy);
    frame(20,10,200,31,navy);o(52,25,16,9,red);o(47,22,6,4,blush);
    text('TV',89,13,105,25,white);
    for(let i=0;i<12;i++){
      const x=24+(i%3)*66,y=49+Math.floor(i/3)*20;
      frame(x,y,56,16,light?sand:'#635b6e');text('123456789-0+'[i],x,y,56,16,light?bark:white);
    }
    o(119,158,66,26,ink);o(119,157,56,20,'#b3afbd');o(119,157,28,13,blue);
    text('OK',94,148,51,18,white);
    [red,leaf,gold,sky].forEach((c,i)=>o(45+50*i,197,18,7,c));
    for(let i=0;i<3;i++)r(26+i*66,212,50,12,navy);
  }
  function stocking(x,y){
    frame(x,y,8,11,red,wine);r(x-3,y+8,8,4,red);r(x-2,y-1,11,3,white);r(x-3,y+9,2,3,white);
  }
  function lights(x,y,w){
    for(let j=0;j<w;j++){
      const v=y+Math.round(Math.sin(j*.21)*1.8);
      line(x+j,v-3,x+j+2,v+3,pine,2);line(x+j,v,x+j-2,v-2,j%2?moss:leaf);
      if(j%5)continue;
      const c=[coral,gold,ice,blush,lime][(j/5)%5];
      o(x+j,v,3,3,c+'45');o(x+j,v,1,1.6,c);r(x+j,v,1,1,white);
    }
  }
  function mantel(){
    frame(0,65,240,171,paper,wood,3);frame(28,98,184,138,bark,cream,8);
    frame(39,106,162,130,'#351e34',oak,3);
    for(let x=57;x<194;x+=17){
      const h=15+dice(56);
      p([[x-14,217],[x,221-h],[x+11,213]],red);
      o(x,209,8,h*.45,honey);o(x-3,214,5,h*.28,gold);
    }
    for(let j=0;j<2;j++)for(let i=0;i<2;i++)frame(45+i*72,214+11*j,72,11,wood);
    frame(0,51,240,21,cream,bark,2);r(3,54,234,4,white);
    for(let j=0;j<7;j++){
      const x=11+j*31,h=34-(j%3)*5;
      frame(x,51-h,26,h,cream,wood,3);
      o(x+13,52-h*.58,6,7,oak);r(x+6,52-h*.34,14,h*.23,[teal,red,blue][j%3]);
    }
    for(let j=0;j<3;j++)panel(15+j*66,61,680,880,()=>stocking(4,4));
    panel(0,42,240,480,()=>lights(4,4,232));
  }
  function plant(x,y,s){
    o(x,y+1,s,s*.17,shade);
    frame(x-s*.63,y-s*.86,s*1.26,s*.86,teal);r(x-s*.5,y-s*.8,s*.26,s*.69,sky);
    frame(x-s*.75,y-s,s*1.5,s*.33,pine);r(x-s*.7,y-s*.93,s*1.4,s*.09,ice);
    for(let i=0;i<17;i++){
      const a=x+s*(i-8)*.16,b=y-s*(1.4+(i%5)*.29);
      line(x,y-s,a,b,pine,1.5);o(a,b,s*.33,s*.42,pine);
      o(a-.6,b-.7,s*.26,s*.33,i%2?leaf:moss);line(a,b,a-s*.13,b-s*.24,lime);
    }
  }
  function globe(x,y,s){
    o(x,y,s,s,navy);o(x,y,s*.93,s*.93,blue);o(x-s*.17,y-s*.13,s*.76,s*.73,sky);
    for(const [u,v,d] of [[-.39,-.3,.4],[.15,.08,.38],[.47,-.18,.24],[.16,.44,.23]])o(x+u*s,y+v*s,d*s,d*s,teal);
    o(x-s*.35,y-s*.6,s*.29,s*.13,ice);sparkle(x-s*.45,y-s*.53,s*.26);
  }
  function tvBench(){
    frame(6,152,176,85,navy,ink,3);
    for(let j=0;j<3;j++)frame(12+55*j,163,50,61,ink,'#43344a',3);
    for(let i=0;i<8;i++)r(14+i*5,176+i%3*3,4,43-i%3*3,[red,sky,cream,paper,teal][i%5]);
    for(let i=0;i<2;i++)frame(71,173+i*23,42,18,blue);
    r(80,178,21,5,ice);r(104,200,5,4,red);r(122,174,45,5,blue);
    frame(3,8,182,140,'#362d45',ink,5);frame(10,16,168,116,navy,ink,2);
    sprite('broadcast',12,18,164,112);text('Panasonic',60,133,70,10,white);
    r(47,148,91,6,ink);r(169,137,4,3,leaf);
    frame(190,135,55,10,bark);r(192,145,6,88,ink);r(229,145,5,88,ink);r(192,185,47,6,bark);
    frame(189,73,53,58,navy,ink,3);r(193,77,44,44,'#363452');
    p([[195,78],[225,78],[195,112]],'#664c63');
    r(201,131,28,4,ink);r(228,124,4,3,red);
    panel(188,196,46,28,consoleDeck);
    panel(0,145,240,550,()=>lights(8,4,168));
  }
  function topLanding(){
    wall(132);
    frame(71,21,48,109,cream,wood,2);frame(75,25,40,99,'#44557a');
    for(const x of [88,101])r(x,25,2,98,cream);
    for(const y of [52,85])r(76,y,39,2,cream);
    frame(70,9,50,15,red,wood);text('NOEL',74,12,42,9,cream);
    sprite('whale',147,8,30,23);
    panel(119,45,69,97,tvBench);
    for(let i=0;i<3;i++){
      frame(190,6+i*13,13,11,cream,bark);o(196,10+i*13,2,2,wood);r(193,13+i*13,7,2,blue);
    }
    frame(209,3,38,49,teal,wood,2);blossom(223,23,13,honey,cream);
    panel(185,42,61,99,mantel);
    panel(59,139,171,72,carpet);
    panel(171,126,77,60,settee);
    r(93,157,5,36,bark);r(150,157,5,36,bark);
    frame(87,144,76,23,oak,bark);r(89,161,72,4,wood);
    sprite('harry',116,146,14,12);sprite('notes',133,148,17,12);sprite('peppa',94,136,16,23);
    globe(148,138,9);plant(185,143,6);
    // The landing cuts diagonally across the room. Stockings and coats
    // are in front of the rail, and the balusters show between the steps.
    p([[0,0],[63,0],[92,240],[0,240]],'#c98a60');
    for(let i=0;i<10;i++){
      const y=i*24,w=48+i*4;
      r(0,y,w,24,'#b57e65');r(0,y,w,13,sand);r(0,y+12,w,2,cream);r(0,y+19,w,5,'#825247');
      frame(w-4,y-62,5,85,paper,wood);r(w-2,y-50,1,65,white);
    }
    line(55,-7,91,224,wood,7);line(55,-7,91,224,honey,2);
    for(let j=0;j<13;j++){
      const u=55+j*3,v=j*18;
      path([u,v,u+8,v+3,u+12,v+13,u+4,v+18],pine,2);
      line(u+5,v+4,u+11,v,moss,2);line(u+8,v+9,u+18,v+7,moss,2);
      lights(u+2,v+8,10);
    }
    for(let j=2;j>=0;j--){
      const a=76+j*13,b=142+j*6;
      p([[a,b],[a+13,b-12],[a+31,b+1],[a+38,b+58],[a+30,b+66],[a+26,b+93],[a,b+89],[a-6,b+54]],ink);
      p([[a+1,b+1],[a+14,b-10],[a+29,b+2],[a+36,b+55],[a+28,b+58],[a+24,b+88],[a+2,b+86],[a-4,b+53]],[cream,paper,blue][j]);
      path([a,b,a+13,b+7,a+26,b+46,a+26,b+82],j===0?wine:wood,2);
    }
    for(let j=0;j<4;j++){const x=121+8*j,y=205+j%2*8;o(x,y,4,10,ink);o(x,y-1,3,8,sand);o(x,y-3,2,4,bark);}
  }
  function workshop(){
    frame(0,0,240,240,'#f6dbb2','#af735a',3);r(7,6,227,3,cream);
    p([[7,6],[91,6],[76,20],[7,23]],'#ffe9c7');
    frame(106,10,124,73,'#ffe9c7',sand);
    frame(199,16,24,53,'#f6dbb2',sand);text('Be in the right',109,15,86,12,bark);
    text('place, at the right',109,30,86,12,bark);text('time, doing the',109,45,86,12,bark);text('right thing.',109,60,86,12,bark);
    frame(108,88,122,93,'#ffedcf','#e1a372',4);
    ['Life is like','a 10 speed','bicycle. Most of','us have gears','we never use.'].forEach((s,i)=>text(s,116,96+i*15,105,13,oak,'left'));
    for(let j=0;j<4;j++)for(let x=0;x<116;x++)r(109+x,190+j*10+Math.round(3*Math.sin(x*.19+j)),1,2,j%2?teal:moss);
    for(const x of [22,77]){o(x,50,18,20,wood);o(x,50,16,18,paper);for(let i=0;i<4;i++)line(x,50,x+15*Math.cos(i*1.57),50+17*Math.sin(i*1.57),sand);}
    path([22,50,48,50,34,24,22,50,65,25,77,50],teal,2);path([66,26,62,15,74,15],teal,2);r(28,22,13,3,bark);
    text('( ) ! . ? : -',11,80,83,15,wood);
    frame(9,109,93,27,cream,sand,2);text('Writing Workshop',11,113,88,19,wood);
    for(let i=0;i<7;i++)r(14,149+i*11,81-i%3*5,1,sand);
    frame(31,168,40,36,paper,sand);r(46,186,10,18,sand);p([[26,170],[50,148],[76,170]],'#c8885e');
    p([[205,236],[235,205],[235,236]],sand);p([[205,236],[206,208],[234,205]],cream);
    grain(2,1,236,238,370,'#995a3423');
  }
  function harry(){
    frame(0,0,240,240,'#e8cfa0',bark,2);r(2,3,8,233,'#c69268');r(12,4,2,230,cream);
    text('Harry',26,12,202,25,'#ac7954');text('Harry',25,10,201,25,bark);
    text('the Dirty Dog',20,40,212,13,bark);
    frame(27,61,96,132,'#b8b257',oak);frame(123,61,97,132,'#e49b3d',oak);
    // Two dog-shaped weathervanes, one at each end of a row of paw prints.
    for(let j=0;j<2;j++){
      const x=72+j*98,c=j?bark:cream,d=j?cream:ink;
      o(x,177,40,6,'#9e683c');
      p([[x-27,129],[x-25,108],[x-38,94],[x-40,108]],ink);
      p([[x-25,173],[x-28,117],[x-12,113],[x+5,124],[x+10,100],[x+20,85],[x+24,98],[x+41,101],[x+34,112],[x+24,114],[x+22,164],[x+29,176],[x+11,176],[x+10,144],[x+4,145],[x-10,150],[x-10,168],[x,175],[x-25,176]],ink);
      p([[x-23,171],[x-26,119],[x-13,115],[x+7,127],[x+12,101],[x+19,90],[x+22,100],[x+38,103],[x+33,110],[x+22,112],[x+20,165],[x+25,174],[x+13,174],[x+12,142],[x-12,149],[x-12,169],[x-7,173],[x-23,174]],c);
      for(const [a,b,s] of [[-18,130,6],[-6,138,3],[13,132,4],[18,105,2],[37,102,3]])o(x+a,b,s,s,d);
      path([x+8,119,x+22,122],red,3);o(x+20,125,2,3,gold);
      for(let i=0;i<3;i++){
        const u=x-34+i*12,v=93-i%2*15;
        o(u,v,4,3,bark);for(let j=-1;j<2;j++)o(u+j*3,v-5+Math.abs(j),1,1,bark);
      }
    }
    text('by Gene Zion',17,200,215,11,bark);text('Pictures by Margaret Bloy Graham',20,216,210,11,bark);
    grain(2,3,234,231,450,'#8a553527');
  }
  function fly(){
    frame(0,0,240,240,'#f7e7b8',wood,2);
    for(let i=0;i<430;i++)r(4+dice(230),4+dice(230),1+dice(4),2,[sand,sky,'#acbb93'][i%3]);
    const words=['Hi!','Fly Guy'];
    words.forEach((s,i)=>{text(s,20,15+i*33,200,30,ink);text(s,18,12+i*33,200,30,red);});
    o(107,136,57,55,bark);o(107,136,54,52,cream);o(107,136,50,48,sky);o(108,138,46,45,'#caf3e2');
    line(145,172,193,209,bark,10);line(152,177,195,210,oak,6);line(152,175,195,208,honey,2);
    path([25,176,33,157,42,154,49,166,46,179,25,190,12,167,25,141,64,139],teal,1.5);
    for(let i=-1;i<=1;i+=2){
      for(let j=0;j<3;j++)path([103,139+j*6,103+i*18,135+11*j,103+i*24,127+17*j],ink,2);
      o(106+i*15,149,12,22,blue);o(106+i*15,149,10,20,white);line(106+i*9,135,106+i*20,164,sky);
    }
    o(106,145,10,25,ink);o(106,128,14,12,navy);o(99,125,6,7,red);o(113,125,6,7,red);
    o(98,123,2,2,white);o(111,123,2,2,white);r(99,154,14,3,gold);r(101,160,11,2,honey);
    sparkle(71,113,6);sparkle(132,103,3);text('Tedd Arnold',9,211,179,15,ink);
  }
  function crisps(){
    const bag=[[12,5],[223,5],[229,20],[215,54],[229,111],[222,162],[232,228],[11,235],[20,202],[6,110],[22,42]];
    p(bag,ink);
    p([[15,8],[220,8],[224,19],[211,52],[225,109],[218,164],[228,225],[15,231],[23,202],[10,108],[26,39]],moss);
    p([[23,209],[13,115],[24,93],[40,112],[60,76],[115,180],[178,87],[222,114],[218,168],[224,225],[17,230]],'#80b83a');
    p([[19,23],[221,23],[175,42],[73,147],[47,63]],pine);
    p([[204,48],[216,79],[201,165],[223,207],[187,179]],lime);
    for(let x=20;x<219;x+=4)for(const y of [10,219])r(x,y,1.5,7,lime);
    text('Kettle',43,39,141,34,cream);text('Brand',57,78,101,13,gold);
    frame(37,96,158,38,paper,pine,2);text('Air fried',43,103,145,24,pine);
    for(let j=0;j<5;j++){
      const x=71+j*21,y=155+(j%2)*23;
      o(x,y,23,17,oak);o(x,y-2,21,15,honey);o(x,y-4,19,12,gold);
      for(let i=0;i<6;i++)r(x-12+i*5,y-9+i%2*4,2,9,cream);
    }
    text('Sea salt',36,196,170,14,pine);
    path([29,34,35,39,24,87,26,182,43,215],ice,3);path([207,32,196,41,206,81],lime,3);
  }
  function tablet(one=false){
    o(116,57,106,53,wine);o(116,54,101,50,red);o(116,50,81,36,wine);o(116,46,78,33,wood);
    for(let x=60;x<188;x+=7)r(x,7+Math.floor((x-116)**2/500),2,6,wine);
    pad(3,44,234,193,red,coral,wine);pad(14,54,212,166,navy,bark,ink);
    o(120,59,3,2,blue);r(119,58,1,1,sky);
    if(one){
      r(21,65,198,145,'#82d6c5');
      for(let j=0;j<9;j++)r(21,65+16*j,198,8,'#f2ffcf21');
      text('Numberblocks',30,75,180,18,navy);
      o(123,181,38,6,teal);
      p([[89,106],[100,99],[150,99],[140,106]],blush);p([[140,106],[150,99],[150,171],[140,178]],wine);
      frame(89,105,52,73,red,wine,2);text('1',91,116,48,49,white);
      sparkle(78,139,6);sparkle(163,114,4);text('One',35,187,170,17,navy);
    }else sprite('peppa-show',21,65,198,145);
    p([[21,65],[70,65],[37,210],[21,210]],'#fffad42a');r(91,225,58,3,wine);
  }
  function play(){
    r(0,0,240,240,'#51ade8');
    for(const [x,y] of [[28,32],[195,81],[74,96]])for(let j=0;j<3;j++)o(x+j*12,y+(j%2)*-7,14,12,white);
    o(209,35,19,29,gold);o(208,33,15,24,'#fff477');
    o(44,226,170,102,leaf);o(190,234,166,110,lime);
    r(0,155,240,85,'#e3bf74');o(110,200,73,23,oak);o(107,197,68,19,'#ac7047');o(110,200,41,14,'#dc965b');
    for(let j=0;j<8;j++)r(57+j*13,193+j%3*7,7,2,paper);
    for(let i=0;i<7;i++){const x=15+i*18;r(x,163+i%2*5,5,1,cream);r(x+3,213+i%2*5,4,2,paper);}
    for(const x of [180,205]){
      frame(x,107,17,65,red,wine,2);frame(x-10,156,27,18,red,wine,2);r(x-9,169,26,6,navy);
      frame(x-2,103,21,9,honey,wine);r(x+4,116,3,33,coral);
    }
    for(const [x,y,h] of [[35,111,41],[55,122,29],[80,104,56]]){
      line(x,y,x,y+h,pine,2);o(x,y,8,11,red);o(x,y,4,6,gold);
    }
    o(112,52,70,41,blue);text('Peppa Pig',53,37,118,31,navy);text('Peppa Pig',52,34,118,31,'#ffd1da');
  }
  function table(){
    panel(0,0,240,240,carpet);
    r(0,0,195,240,bark);r(0,0,188,240,'#994c30');
    for(let i=0;i<40;i++)r(dice(142),dice(240),22+dice(24),1,i%2?'#c6734157':'#59283069');
    grain(0,0,188,240,430,'#ffb65a49',4);
    frame(105,3,80,118,blue);sprite('fly-guy',107,5,76,114);sprite('notes',69,17,94,88);
    panel(2,5,62,66,tablet);panel(5,77,43,58,crisps);
    frame(24,129,108,100,plum);frame(17,122,110,102,blue);
    sprite('harry',15,115,106,104);panel(146,119,27,89,remote);
    o(168,53,8,10,pine);o(168,51,7,8,leaf);o(173,43,6,6,lime);r(168,43,2,2,white);
    path([58,83,63,93,61,100,52,106,48,110],gold,3);
    for(let j=0;j<3;j++){const x=128+j*5,y=155-j*7;o(x,y,5,6,bark);o(x,y-1,4,5,[red,sky,gold][j]);r(x-2,y-3,2,2,white);}
  }
  function marine(){
    r(0,0,240,240,'#162c59');
    for(let i=0;i<7;i++)r(0,8+i*28,240,28,['#17729a','#19668f','#1d5885','#23497a','#244070','#253663','#282b59'][i]);
    for(let i=0;i<32;i++)r(dice(229),dice(35),5+dice(17),2,'#83ffee55');
    for(let i=0;i<24;i++){
      const x=14+i*9,y=99+dice(76);
      o(x,y,14,30,plum);o(x,y-10,12,20,i%2?teal:blue);
      for(let j=0;j<8;j++)o(x+dice(15)-7,y+dice(30)-26,2,4,i%3?navy:wine);
    }
    for(const x of [7,21,48,63,76,124,138,155,220,232]){
      const h=78+dice(100),cl=[moss,teal,red,leaf,lime][dice(5)];
      let u=x;
      for(let i=0;i<h;i+=6){
        const v=x+Math.sin(i*.08+x)*4,y=171-i,d=i%4?1:-1;
        line(u,y,v,y-6,pine,2);u=v;
        p([[u,y],[u+10*d,y-13],[u+8*d,y-2],[u+2*d,y+2]],pine);
        p([[u,y-2],[u+9*d,y-12],[u+7*d,y-4],[u+1*d,y]],cl);
        line(u,y,u+6*d,y-7,x%2?ice:lime,1);
      }
    }
    p([[0,156],[66,160],[138,147],[240,163],[240,240],[0,240]],navy);
    for(let i=0;i<1140;i++){
      const x=dice(240),y=158+dice(82),s=1+dice(3),c=[teal,blue,sky,ice,'#416fdf','#2299eb','#9da1ff'][dice(7)];
      o(x,y,s,s+1,navy);o(x,y-1,s,s,c);r(x-1,y-2,1,1,white);
    }
    // Little stone face with two dark windows, the bleached skull and bubbler.
    o(38,180,24,7,shade);frame(25,80,25,99,blue,navy,2);
    p([[26,81],[32,72],[50,74],[50,81]],sky);
    frame(23,107,28,59,'#7796c8',navy);r(25,109,3,51,sky);
    frame(19,97,35,14,sky,navy,2);
    for(const x of [28,45]){o(x,119,6,10,navy);o(x,116,4,7,ink);r(x-2,112,2,2,sky);}
    o(37,159,7,15,navy);r(31,156,13,21,navy);
    p([[36,109],[41,109],[42,142],[33,142]],blue);r(36,110,3,28,sky);
    o(101,196,36,9,navy);o(98,167,29,30,'#968ca6');o(96,164,27,28,paper);o(95,155,22,17,cream);
    for(const x of [84,105]){o(x,166,10,13,oak);o(x,168,9,11,navy);o(x,171,6,6,ink);}
    p([[94,172],[89,184],[99,184]],bark);
    for(let j=0;j<5;j++)frame(81+j*6,185,6,9,cream,sand);
    path([109,143,103,151,109,151,106,157],sand,1.2);
    o(185,203,45,14,navy);
    p([[141,201],[154,133],[171,96],[196,96],[209,124],[229,201],[192,212]],bark);
    for(let i=-4;i<=4;i++){
      const x=185+9*i,y=199+dice(9),a=183+3*i;
      p([[a-2,98],[a+4,101],[x+5,y-8],[x,y],[x-7,y-12]],i%2?wine:'#9e3846');
      path([a,102,a+i*3,141,x,y-7],i%2?'#dc4c49':coral,2);
      path([a,106,a+i*3,132,x-2,y-17],i%2?honey:blush);
    }
    o(183,98,15,7,red);o(183,97,13,5,coral);o(183,96,9,4,ink);
    for(let i=0;i<34;i++){
      const y=91-dice(94),x=183+dice(8+Math.floor((94-y)*.24))-(94-y)*.13,s=1+dice(4);
      o(x,y,s,s*1.3,ice);o(x,y,s-.7,s,teal);r(x-s*.6,y-s*.6,1.5,1.5,white);
    }
    for(const [x,y] of [[96,41],[111,65],[28,52]]){
      p([[x-9,y],[x-16,y-8],[x-14,y+7]],red);o(x,y,11,7,wine);o(x,y-1,10,6,honey);
      r(x-4,y-7,3,12,cream);r(x+4,y-4,3,4,navy);r(x+4,y-4,1,1,white);
    }
    p([[35,1],[71,1],[125,206],[90,206]],'#b6fff12b');p([[74,1],[84,1],[138,206],[128,206]],'#b6fff12b');
    o(134,6,63,47,'#ffcb5223');o(134,5,37,35,'#ffda6542');
  }
  function tank(){
    r(0,0,240,240,wood);frame(14,194,211,56,bark,ink,2);
    frame(19,208,95,68,'#633131',ink,2);frame(119,208,98,68,'#633131',ink,2);r(104,226,4,13,honey);r(126,226,4,13,honey);
    frame(6,17,228,183,teal,navy,3);panel(12,29,215,156,marine);
    r(0,20,6,171,wood);r(234,20,6,171,wood);r(9,29,2,155,ice);r(228,29,2,155,ice);
    frame(5,15,231,15,'#494151',ink,2);r(9,18,224,2,'#948187');
    frame(15,2,211,15,bark,ink,2);r(18,5,204,3,'#976352');
    frame(3,184,234,19,bark,ink,3);r(7,188,226,2,'#855355');
  }
  function carving(){
    wall(176);frame(-3,-2,78,169,cream,wood,3);
    for(let i=0;i<22;i++){r(0,i*7,70,6,paper);r(0,i*7,70,1,white);r(0,i*7+5,70,2,sand);}
    line(52,0,52,123,wood);r(50,121,5,7,oak);
    frame(87,3,137,121,wood,bark,3);r(91,7,129,112,'#cb7139');
    for(let i=0;i<24;i++){const x=94+i*5;line(x,8,x+3,118,i%2?'#bb602f':'#da824c');}
    for(let j=0;j<2;j++){
      const x=j?157:154,d=j?1:-1;
      path([x,18,x+32*d,21,x+54*d,53,x+48*d,89,x+15*d,109,x,115],wood,2);
      path([x,45,x+18*d,31,x+38*d,35,x+48*d,51,x+13*d,53,x+5*d,71,x+14*d,81,x,87],wood,2);
      path([x+9*d,60,x+24*d,53,x+38*d,57,x+28*d,64,x+15*d,63,x+10*d,59],bark,2);
      o(x+24*d,59,4,4,wood);r(x+22*d,56,2,2,honey);
      path([x,96,x+13*d,92,x+22*d,94,x,99],wood,1);
      line(x,14,x,111,oak,1);
    }
    grain(90,7,129,106,122,shade);
    for(const x of [132,175])line(x,166,x,220,ink,3);
    frame(124,159,59,8,bark);frame(124,199,59,5,bark);plant(154,158,18);
    for(let j=0;j<11;j++){const x=164+Math.sin(j*.79)*8,y=153+j*6;line(x,y,x+4,y-6,pine,2);o(x+(j%2?-4:4),y,6,5,moss);r(x,y-2,2,4,lime);}
    r(59,179,48,47,sand);o(83,226,24,9,sand);r(60,180,38,46,paper);o(83,179,24,11,white);o(83,179,19,8,sand);
    for(let i=0;i<8;i++)r(69+4*i,176,2,6,wood);
    r(65,192,3,30,cream);
  }
  function daybed(){
    wall(169);
    frame(89,12,16,25,cream,bark,2);frame(89,39,16,13,cream,bark,2);
    frame(21,4,53,60,teal,wood,2);blossom(41,31,20,honey,cream);blossom(58,47,11,wine,paper);
    panel(-5,45,93,119,mantel);
    frame(117,21,81,57,'#efe0b6',sand);
    for(let i=0;i<8;i++){
      const x=127+i*8,y=63+i%3*4;
      path([158,46,x+3,57,x-4,y,x,y+3,x+3,y],wood,1);
    }
    o(156,39,9,13,wood);o(154,37,7,10,oak);r(151,41,2,2,white);r(157,41,2,2,white);
    o(102,85,47,49,'#ffcf4d42');o(102,86,33,30,'#fff7857a');
    r(101,82,4,71,wood);p([[93,72],[113,72],[122,94],[84,94]],honey);p([[94,73],[110,73],[117,92],[86,92]],white);
    panel(164,84,84,103,tank);
    panel(-125,175,197,88,carpet);
    panel(21,105,123,119,settee);
    frame(173,194,77,45,wood,bark);sprite('harry',185,194,45,38);plant(228,239,18);
  }
  function consoleDeck(){
    frame(5,54,230,175,ink,navy,4);r(11,60,218,144,'#3a3341');
    for(let x=149;x<221;x+=7)r(x,88,4,106,navy);
    frame(18,83,205,35,navy,ink,4);frame(23,5,193,105,'#948b86',ink,3);r(27,10,184,4,'#ded1b8');
    for(let i=0;i<13;i++)r(34,20+i*6,25,3,'#655d63');
    frame(67,12,128,91,navy,ink,2);
    for(let i=0;i<18;i++)frame(70+i%6*20,94-Math.floor(i/6)*9,18,8,[teal,red,gold,blue,coral,moss,plum][i%7]);
    text('Tetris',71,19,120,20,sky);text('2',91,42,80,29,coral);
    text('RetroN',24,120,102,16,paper);
    o(78,165,44,20,ink);o(78,162,41,16,sand);o(78,160,39,14,'#e6d9c1');r(75,146,6,33,ink);r(46,155,6,6,red);
    text('Power',26,184,45,9,paper);text('Reset',83,184,45,9,paper);
    for(const x of [32,135])frame(x,211,71,12,navy,'#5a4753');
  }
  function whale(){
    r(0,0,240,240,'#bb9e87');r(0,0,240,222,'#d8bb99');
    grain(0,0,240,220,670,'#a173543d');
    for(const d of [-1,1])for(let j=0;j<=15;j++){
      const x=121+d*j*3.4,y=12+j*5;
      o(x,y,2,4,ink);o(x,y,1,2,paper);
    }
    o(121,12,3,5,bark);r(120,8,2,3,honey);
    const body=[[11,70],[28,87],[53,74],[77,91],[58,95],[48,108],[56,129],[71,139],[97,135],[124,94],[148,74],[183,62],[207,69],[220,92],[218,133],[207,153],[176,158],[176,163],[208,160],[197,173],[161,187],[118,193],[76,183],[54,163],[34,120],[17,105]];
    p(body.map(([x,y])=>[x+2,y+9]),'#846459');p(body,ink);
    p([[14,77],[27,92],[52,79],[71,89],[54,92],[45,108],[55,132],[70,143],[99,139],[127,97],[149,78],[183,66],[205,73],[216,94],[215,132],[205,150],[172,155],[173,166],[202,163],[193,170],[160,183],[119,189],[77,179],[56,161],[36,117],[19,102]],wood);
    for(let i=0;i<70;i++){
      const u=125+dice(72),v=103+dice(45);
      line(u,v,u+dice(12),v-4,i%2?oak:bark);
    }
    path([24,96,36,110,55,150,81,165,112,170,150,158,213,119],oak,2);
    p([[148,168],[166,163],[155,194],[134,218],[114,222],[132,207]],ink);
    p([[150,170],[162,167],[151,193],[133,215],[120,219],[136,205]],wood);line(154,174,135,210,oak,2);
    o(176,123,7,11,ink);o(176,122,5,8,navy);o(174,118,2,3,white);
    p([[181,56],[190,39],[205,43],[226,64],[232,108],[219,85],[200,76]],wine);
    p([[186,54],[193,43],[205,46],[222,65],[228,98],[215,75],[200,68]],red);
    line(195,46,219,68,coral,2);
    for(let i=0;i<6;i++){o(182+5*i,56+6*i,7,11,sand);o(182+5*i,54+6*i,6,10,white);}
    o(230,108,7,11,paper);o(229,106,6,9,white);
  }
  function christmasCard(){
    frame(0,0,240,240,'#803739',ink,3);frame(6,6,228,228,cream,honey,2);frame(10,10,220,220,'#f4dfba',bark);
    grain(12,13,215,212,420,'#85747830');
    const pen='#4e3546';
    function kid(x,y,s){
      o(x,y,s*.22,s*.24,pen);o(x,y,s*.14,s*.16,cream);line(x,y+s*.2,x,y+s,pen);
      path([x-s*.4,y+s*.2,x,y+s*.52,x+s*.44,y+s*.1],pen);
      path([x-s*.3,y+s*1.45,x,y+s,x+s*.35,y+s*1.45],pen);
    }
    path([28,42,28,32,35,29,48,31,53,39,67,38,68,33,71,34,70,45,39,47,28,42,46,42,46,32],pen);
    path([33,50,54,50,58,47,38,48,38,43],pen);path([39,29,39,24,24,20,54,26,29,25],pen);
    line(42,52,40,66,pen);kid(40,67,7);
    for(let i=0;i<4;i++){o(86+i*8,34-i%2*5,8,8,pen);o(86+i*8,34-i%2*5,7,7,paper);}
    for(let i=0;i<11;i++)line(84+i*3,44,79+i*3,58+i%3*5,pen);
    o(151,40,15,5,pen);o(151,40,13,4,paper);o(151,37,7,5,pen);o(151,37,6,4,paper);
    path([148,45,141,72,161,71,154,45],pen);kid(152,55,6);kid(171,44,8);kid(177,54,5);
    o(200,35,10,10,pen);o(200,35,9,9,paper);line(188,31,212,34,pen);o(196,33,3,3,pen);o(204,34,3,3,pen);path([198,38,201,40,204,38],pen);
    for(let j=0;j<8;j++)line(200+12*Math.cos(j*.785),35+12*Math.sin(j*.785),200+15*Math.cos(j*.785),35+15*Math.sin(j*.785),pen);
    path([21,98,25,88,32,84,40,87,45,97,21,98,33,111,45,97,33,110,33,85],pen);kid(33,112,7);
    path([70,113,72,82,167,84,169,114,70,113],pen);text('Merry Christmas',75,90,89,17,pen);
    line(69,83,60,127,pen);line(168,85,180,127,pen);
    for(const x of [54,149]){
      path([x,217,x+1,127,x+11,128,x+17,151,x+20,129,x+33,131,x+37,217,x+25,217,x+22,177,x+17,190,x+13,180,x+12,217,x,217],pen);
      kid(x+7,115,8);kid(x+24,117,8);
    }
    o(121,172,25,44,pen);o(121,172,24,43,'#f4dfba');o(122,180,10,24,pen);o(122,180,9,23,'#f4dfba');
    kid(122,178,8);kid(119,117,8);kid(129,120,6);
    frame(16,202,35,21,paper,pen);text('Woodstock',18,205,31,7,pen);text("’99",19,214,30,7,pen);
    for(let i=0;i<3;i++)kid(23+i*9,188,9);
    path([190,215,194,207,196,212,204,212,207,204,209,214,215,215,220,204],pen);
    line(53,217,219,217,pen);
  }
  function titleCard(){
    r(0,0,240,240,'#611733');
    for(let i=0;i<4;i++)o(129,112,181-i*23,134-i*16,['#831c2a','#a51c26','#b82224','#c72e21'][i]);
    grain(0,0,240,240,650,'#efa43d23',2);
    path([8,14,232,14,232,226,8,226,8,14],gold);
    // An illuminated storybook letter B with a long curling descender.
    const swash=[[70,59,72,173,67,196,53,207,41,200,40,181,45,174,49,180],
      [71,70,63,51,48,42,34,49,29,68,33,88,44,97,63,92,85,61,95,59,102,69,101,91,95,109,72,118,95,119,107,132,110,151,105,171,98,179,88,181,81,173,83,155,92,151]];
    for(const a of swash){path(a,navy,4);path(a,honey,3);path(a,white,1.4);}
    for(const a of [
      [114,111,119,101,130,99,137,106,137,154,141,160,148,153],
      [136,123,127,118,117,123,112,141,115,157,121,163,130,157,136,142],
      [148,56,152,64,151,155,154,161,165,158,173,142,175,116,172,102,165,98,155,108,151,127],
      [182,137,204,119,208,107,203,100,194,99,186,110,182,131,184,152,190,161,200,160,211,147]
    ]){path(a,navy,4);path(a,honey,3);path(a,cream,1.4);}
    path([95,76,118,68,153,70,171,76,184,88],honey,2);
    path([95,75,118,67,153,69,171,75,184,87],cream);
    path([111,179,142,186,181,182,202,174],honey,1.5);
    for(const [x,y] of [[17,22],[223,22],[17,217],[223,217],[55,46],[71,115],[167,96],[200,177]])sparkle(x,y,5,cream);
  }
  function salon(){
    r(0,0,240,240,'#957eb4');
    for(let i=0;i<14;i++)r(0,i*16,240,16,i%2?'#c7a3bf':'#b594c2');
    frame(44,0,144,225,plum,gold,3);frame(49,3,134,219,'#493967',paper,2);
    r(57,7,117,191,'#245394');o(135,51,18,26,'#ffefad');
    for(let i=0;i<22;i++)r(61+dice(100),11+dice(91),2,2,cream);
    for(let i=0;i<11;i++){
      const x=54+i*11,y=112+dice(30);
      r(x,y,14,57,navy);p([[x-1,y],[x+6,y-11],[x+15,y]],navy);
      r(x+3,y+6,3,6,honey);r(x+8,y+15,3,6,paper);
    }
    r(104,66,3,110,navy);p([[88,171],[101,108],[105,75],[110,109],[121,171]],navy);
    r(98,104,15,3,honey);r(92,141,24,4,gold);r(55,180,124,39,'#836a98');
    for(let i=0;i<10;i++)line(i*26,240,101+i*4,178,'#5a486e',2);
    for(const x of [0,158]){
      frame(x,0,82,224,'#d3c5dd',plum,2);
      for(const [y,h] of [[11,119],[146,67]]){frame(x+8,y,66,h,paper,plum);frame(x+10,y+4,61,h-7,'#aa99ca',cream,2);}
      const u=x?165:71;o(u,141,6,10,wood);o(u,138,5,8,gold);o(u-1,135,2,3,cream);
    }
    for(const x of [40,198]){
      const corner=[x-20,54,x-12,54,x,30,x+12,54,x+20,54,x+12,86,x,103,x-12,86,x-20,54];
      path(corner,plum,2);path(corner,paper);o(x,68,8,18,plum);o(x,67,7,16,paper);
      p([[x-3,74],[x,55],[x+3,74],[x,70]],oak);
      r(x-10,26,20,2,cream);r(x-10,108,20,2,cream);
    }
    if(id==='butler'){
      // White gloves, morning coat and tray arriving through the door.
      p([[83,134],[107,118],[147,123],[155,139],[165,235],[63,240]],ink);
      p([[100,122],[145,129],[122,223]],oak);p([[99,120],[140,121],[120,171]],cream);
      p([[103,130],[120,134],[134,127],[134,143],[120,138],[104,144]],ink);
      p([[107,117],[94,97],[95,64],[105,44],[129,43],[143,55],[149,86],[142,106],[137,113],[137,126]],bark);
      p([[110,115],[98,98],[97,66],[106,48],[128,46],[140,58],[146,85],[139,103],[132,112],[134,122]],'#cf8760');
      p([[87,76],[91,53],[109,35],[139,41],[145,58],[116,53],[103,68],[101,91],[94,101]],'#635368');
      path([107,76,114,72,119,75],ink,2);path([132,68,139,70],ink,2);r(114,81,3,5,ink);r(135,77,3,5,ink);
      path([127,76,133,90,127,92],bark,2);path([113,101,127,96,138,97],ink,3);
      line(145,143,178,171,ink,20);line(179,168,208,136,ink,16);o(212,140,9,14,white);
      o(73,176,16,13,white);o(70,163,36,8,ink);o(70,160,36,7,gold);o(70,158,33,5,cream);
      frame(56,138,27,19,sky,blue);o(69,138,13,5,cream);o(69,138,11,3,oak);
    }else{
      frame(27,158,186,53,navy,gold,2);text('The',41,164,158,10,gold);text('Aristocats',34,177,172,25,cream);
    }
  }
  function dance(){
    r(0,0,240,240,'#549ddb');frame(12,9,95,128,blue,navy,3);frame(15,14,89,119,sky,gold,2);
    for(let j=0;j<3;j++)frame(19+j*28,19,25,108,blue,cream);
    o(55,43,11,18,cream);r(15,97,91,5,gold);
    for(let j=0;j<3;j++){
      const x=135+j*42;
      p([[x-40,0],[x+6,0],[x+38,185],[x-12,185]],plum);
      p([[x-36,0],[x,0],[x+32,185],[x+1,185]],blush);
    }
    r(0,183,240,57,'#775485');o(137,212,101,21,'#e8a8c8');
    // Two distant silhouetted dancers. The foreground is a flurry of confetti.
    o(141,62,12,18,navy);o(111,74,10,17,wine);o(101,62,7,8,wine);
    p([[129,80],[149,77],[158,125],[184,173],[153,153],[166,204],[178,212],[159,211],[140,155],[129,209],[110,212],[117,200],[133,130]],navy);
    p([[102,87],[120,90],[127,132],[144,159],[161,175],[130,192],[96,202],[62,198],[40,182],[73,157],[95,129]],wine);
    p([[103,91],[118,95],[122,130],[151,173],[97,198],[51,183],[98,131]],'#f98793');
    p([[105,138],[131,177],[77,184]],blush);
    path([141,89,156,99,178,55],navy,6);path([114,95,142,89,179,55],paper,4);path([105,99,88,121,57,107],paper,4);
    for(let i=0;i<28;i++)sparkle(dice(235),dice(224),1+dice(3),i%2?cream:gold);
    for(let i=0;i<12;i++)r(46+9*i,183+Math.sin(i*.48)*9,2,2,cream);
    path([104,90,110,100,119,94],gold,1.5);r(111,98,3,3,cream);
    for(let i=0;i<3;i++)r(139+i,101+i*7,2,3,gold);
  }
  function movie(){
    r(0,0,240,240,navy);
    for(let i=0;i<10;i++)r(0,i*19,240,19,['#af4935','#984234','#853848','#76344a','#62314e','#583052','#402d4f','#35294c','#282548','#222442'][i]);
    for(let i=0;i<14;i++){
      const x=128+(i%7)*17,y=i<7?96:141;
      frame(x,y,17,47,cream,navy);r(x+2,y+1,13,5,sand);
      if(i%7!==2&&i%7!==6)r(x+13,y,8,31,navy);
    }
    for(const [x,y] of [[143,78],[166,59],[190,41],[216,24]]){
      o(x,y,7,7,ink);for(let i=0;i<3;i++)o(x-7+i*7,y-9-i%2*3,2.5,4,ink);
    }
    text('Disney',13,23,82,12,white);text('The',11,41,111,9,gold);text('Aristocats',9,55,115,18,white);
    text('1970 · 1h 23m',12,82,104,10,cream);
    ['A pedigreed cat and her','kittens are catnapped','by a greedy butler.'].forEach((s,i)=>text(s,9,105+i*11,111,9,white,'left'));
    frame(12,147,52,24,white);text('Play',26,151,33,15,blue);p([[17,153],[17,165],[23,159]],navy);
    frame(70,147,19,24,blue,white);text('+',72,151,15,16,white);
    text('Suggested     Extras     Details',8,196,172,10,sky);r(10,209,51,2,white);
    for(let i=0;i<5;i++){const x=8+i*46;r(x,216,42,24,[teal,blue,wine,plum,oak][i]);o(x+10,224,5,5,gold);p([[x,240],[x+26,221],[x+40,240]],ink);}
  }
  switch(id){
    case 'living':topLanding();break;
    case 'coffee':table();break;
    case 'notes':workshop();break;
    case 'harry':harry();break;
    case 'fly-guy':fly();break;
    case 'snacks':
      boards(0,45);panel(21,56,49,172,remote);panel(54,10,169,215,crisps);
      frame(11,-5,38,59,pine);o(30,52,19,7,pine);r(16,0,5,49,moss);r(15,21,30,5,leaf);
      frame(204,-2,34,58,paper);for(let i=0;i<4;i++)blossom(215+i%2*10,6+i*14,6,red,blush);
      for(let i=0;i<4;i++){const x=26+i*12,y=211-i%2*8;o(x,y,6,7,ink);o(x,y-1,5,6,[red,sky,gold,lime][i]);r(x-2,y-3,2,2,white);}
      break;
    case 'peppa':
    case 'one':
      boards();panel(2,-6,107,142,crisps);panel(130,2,90,88,workshop);
      r(67,183,129,16,shade);o(120,193,117,9,shade);panel(4,48,232,147,()=>tablet(id==='one'));
      for(let i=0;i<3;i++){const x=177+i*18,y=219-i%2*11;o(x,y+4,11,6,shade);o(x,y,9,8,wood);o(x,y-2,8,7,[red,sky,lime][i]);r(x-4,y-5,4,2,white);}
      break;
    case 'peppa-show':play();break;
    case 'sofa-blue':
      r(0,0,240,240,navy);
      for(let i=0;i<2;i++){pad(-23+i*178,-15,175,103,blue,'#697eab','#303052');pad(-22+i*180,87,177,140,'#35496d',blue,navy);}
      for(const i of [0,1]){
        const x=i*178-21;
        for(const y of [18,61]){
          for(const u of [x+39,x+127]){
            p([[u-26,y+12],[u,y-2],[u+20,y+9],[u,y+4]],'#3d507c');
            o(u,y,5,4,navy);o(u,y-1,4,3,'#617f9f');
            path([u-4,y-1,u-18,y-11,u-26,y-13],blue,1.3);
          }
        }
        for(let j=0;j<18;j++){
          r(x+5+9*j,77,5,.7,'#87a0c8');r(x+5+9*j,211,5,.7,'#617ea2');
        }
        p([[x+5,96],[x+13,102],[x+14,132],[x+27,151],[x+11,143],[x+4,111]],'#2a3d5a');
        p([[x+141,209],[x+154,199],[x+152,178],[x+161,201]],'#526582');
      }
      p([[0,0],[85,0],[32,223],[0,222]],'#8ebced1e');p([[108,0],[126,0],[76,223],[55,223]],'#8ebced1e');
      grain(0,0,240,240,1290,'#98c0f332');panel(57,101,48,87,remote);
      path([132,163,111,191,149,199,174,169,144,147,132,163],ink,2);
      frame(97,179,51,21,navy,'#786275',2);r(102,184,41,12,ink);r(106,188,24,3,blue);break;
    case 'rug':
      carpet();p([[175,0],[240,0],[240,240],[190,240],[161,28]],bark);
      pad(162,-11,113,204,sand,cream,'#a9715f');pad(156,-13,112,173,paper,white,'#c79272');
      pad(152,-31,128,160,cream,white,sand);grain(156,0,82,105,90,'#88655432');
      for(let i=0;i<10;i++)r(155+i*9,116,4,1.5,sand);
      p([[153,0],[180,0],[161,119],[153,112]],'#e8ba7a42');break;
    case 'chaise':daybed();break;
    case 'aquarium':tank();break;
    case 'volcano':marine();break;
    case 'carving':carving();break;
    case 'broadcast':titleCard();break;
    case 'aristocats':case 'butler':salon();break;
    case 'waltz':dance();break;
    case 'movie':movie();break;
    case 'small-tv':
      wall(153);panel(6,26,230,156,tvBench);panel(53,2,57,26,whale);sprite('mom',120,4,24,24);globe(131,206,34);break;
    case 'retron':boards();consoleDeck();break;
    case 'whale':whale();break;
    case 'mom':christmasCard();break;
  }
  return true;
};
window.FarmHomeLiving.ratios={living:.96,coffee:1.1,notes:1.1,harry:.93,'fly-guy':1.1,snacks:1.31,
  peppa:.82,'peppa-show':1.78,one:.82,'sofa-blue':.7,rug:2,chaise:.91,aquarium:1.64,volcano:1.41,carving:.8,
  broadcast:1.78,aristocats:1.78,butler:1.34,waltz:1.36,movie:1.26,'small-tv':.89,retron:.81,whale:1.61,mom:1.09};
