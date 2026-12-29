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
  // The crown bends over the driveway. Paint individual paired leaflets so
  // the gaps let the sky and the white rails show through.
  function palm(a,x,y,h,lean,size){
    const {e,r,line}=a,cx=x+lean,cy=y-h;
    e(x,y,10,2,'#342b4852');
    for(let i=0;i<h;i++){
      const u=x+Math.round(lean*(i/h)**1.4),w=i<h/3?5:4;
      r(u-2,y-i,w,1,i%4?'#755243':'#493144');
      if(i%4!==0)r(u-2,y-i,w-2,1,i%4===1?'#b68767':'#deb68a');
    }
    e(cx,cy+2,4,5,'#58392b');
    const branches=[[-8,19,8],[17,16,9],[-21,10,12],[27,8,12],[-26,0,10],[18,-5,11],[-13,-13,6],[7,-19,5],[2,13,10]];
    branches.forEach(([dx,dy,arch],i)=>{
      const col=i<4?pine:'#32734a',lit=[leaf,'#76b148','#8ec34e','#5eab51'][i%4];
      const count=Math.round(size*Math.max(Math.abs(dx),Math.abs(dy)));
      for(let j=0;j<=count;j++){
        const t=j/count,u=cx+size*dx*t,v=cy+size*(dy*t-4*arch*t*(1-t));
        const len=size*(2+5*Math.sin(t*Math.PI));
        if(j%2===0&&j<count){
          const tip=u+Math.sign(dx)*len*(1-t)*.75;
          line(u,v,tip,v+len,col);
          line(u,v-1,tip,v+len*.52,lit);
        }
        r(u,v,2,1,col);r(u,v-1,1,1,j%4?lit:lime);
      }
    });
  }
  // The red barrel tiles follow the changing pitch of each roof.
  function clay({r},path,rows=2){
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],[u,v]=path[i];
      for(let j=x;j<u;j++){
        const top=Math.round(y+(v-y)*(j-x)/(u-x)),d=rows*3;
        r(j,top+d,1,6,'#91534646');r(j,top+d,1,3,brown);r(j,top+d,1,1,cream);
        for(let k=0;k<rows;k++){
          const edge=top+k*3,p=(j+k*2)%5;
          r(j,edge,1,3,p===0?wine:brick);
          r(j,edge,1,1,p===0?brick:p===1?apricot:tile);
          if(p===1||p===2)r(j,edge+1,1,1,tile);
          if(!k)r(j,edge-1,1,1,p===0?wine:brown);
        }
        r(j,top+d-1,1,1,wine);
      }
    }
  }
  function rail({r,line},x,y,u,v){
    for(let i=x+1;i<u;i+=3){
      const top=y+(v-y)*(i-x)/(u-x);
      r(i,top,2,12,'#846d74');r(i,top,1,11,milk);
    }
    for(const k of [0,11]){
      line(x,y+k,u,v+k,brown,2);
      line(x,y+k-1,u,v+k-1,milk,2);
    }
  }
  function house(a){
    const {r,e,f,box,line}=a;
    const light='#fff8e5',ivory='#f7e5c9',shadow='#c09b8c',shade='#966c68',rim='#f7cc98';
    // In the back, one last roof rises above the inside corner of the veranda.
    f([[149,80],[207,59],[216,63],[224,90],[151,105]],shadow);
    f([[151,80],[207,62],[216,68],[222,89],[153,105]],ivory);
    clay(a,[[148,73],[207,55],[216,59],[225,81]]);
    // The left-hand tower and the sweep of the chimney down to the garden.
    f([[79,168],[89,70],[113,44],[133,43],[173,75],[173,169]],brown);
    f([[81,168],[90,71],[115,45],[134,45],[171,77],[171,168]],ivory);
    f([[83,168],[91,72],[112,53],[106,164]],shadow);
    clay(a,[[85,63],[110,39],[134,40],[173,67]],3);
    f([[79,169],[81,129],[87,98],[96,70],[106,51],[111,32],[122,32],[118,70],[103,169]],shade);
    f([[81,169],[83,127],[89,98],[98,70],[108,51],[113,33],[122,33],[117,72],[102,169]],shadow);
    f([[90,168],[91,131],[97,94],[106,64],[113,48],[116,34],[121,34],[116,81],[106,167]],light);
    f([[110,33],[117,26],[124,31],[124,35]],brown);
    line(110,33,117,28,milk,2);line(118,28,123,31,tile,2);r(111,35,11,1,sand);
    // Recessed door, tiled balcony, turned posts and a return along the right.
    f([[126,73],[166,96],[205,83],[205,168],[123,168]],shade);
    f([[126,80],[166,102],[166,127],[124,113]],'#bb8263');
    f([[166,102],[202,89],[202,124],[166,132]],'#e1af7f');
    r(140,96,9,20,'#593844');r(142,98,5,13,'#88504b');
    box(172,100,15,26,'#724139',ink,rim);box(175,103,9,10,slate,ink);
    r(176,104,6,2,'#83adc5');r(175,115,9,7,'#a75a39');r(183,114,2,2,gold);
    f([[119,112],[167,127],[167,169],[113,169]],shadow);
    f([[166,126],[203,116],[203,171],[166,171]],'#dcb6a3');
    for(const [x,y,bottom] of [[128,81,114],[149,90,120],[165,97,126],[187,91,121],[201,86,119]]){
      r(x-2,y,5,bottom-y,shade);r(x-2,y,3,bottom-y,ivory);r(x-2,y,1,bottom-y,milk);
      for(const yy of [y+3,bottom-5])box(x-4,yy,8,4,rim,brown,milk);
    }
    rail(a,118,102,165,116);rail(a,187,111,205,107);
    clay(a,[[115,64],[139,73],[166,88],[201,77]],2);
    // The garage wing steps up once toward the ridge over the two sash windows.
    f([[200,83],[234,75],[260,57],[295,58],[308,174],[200,174]],brown);
    f([[201,85],[235,76],[261,58],[294,59],[306,173],[201,173]],ivory);
    f([[202,85],[235,79],[261,61],[294,61],[306,173],[260,173]],light);
    f([[201,84],[235,77],[263,60],[295,61],[296,78],[257,72],[235,89],[201,98]],'#c4917044');
    r(201,86,3,86,shadow);r(204,87,2,85,'#fff8de');
    clay(a,[[197,75],[234,68],[260,51],[296,52],[301,56]],3);
    for(const [x,y,w,h] of [[111,89,8,18],[216,91,12,16],[253,80,13,14]]){
      box(x-2,y-2,w+4,h+5,shadow,milk);
      box(x,y,w,h,'#34445e',brown);
      r(x+1,y+1,w-2,5,'#688fad');r(x+2,y+1,2,4,aqua);
      r(x,y+7,w,1,milk);r(x-1,y+h,w+2,1,milk);
    }
    // The garage door has four separate fanlights above the panels.
    box(213,132,76,43,shade,brown,shadow);
    r(215,135,72,39,'#e3e4dc');r(216,135,70,2,light);
    for(let i=0;i<4;i++){
      const x=224+18*i;
      e(x,145,7,7,'#a7a19d');e(x,145,7,6,i%2?slate:'#788fa0');
      line(x-5,141,x,145,milk);line(x+5,141,x,145,milk);r(x,139,1,6,milk);
      r(x-8,145,17,3,milk);
      for(let j=0;j<3;j++){
        const y=148+8*j;
        r(x-8,y,16,7,'#b3b4b4');r(x-7,y+1,15,6,'#fffdf3');r(x-6,y+2,13,4,'#d4d6d3');
      }
    }
    r(215,173,72,2,'#87787b');
    // Two flights of red steps turn at the landing. The white parapet
    // overlaps the inner flight, leaving the front room door in sight.
    for(let j=0;j<7;j++){
      const x=168-j*2,y=122+3*j;
      r(x,y,19,3,wine);r(x,y,19,1,tile);
    }
    f([[154,134],[186,113],[186,149],[155,151]],ivory);
    line(154,134,186,113,brown,2);line(154,133,186,112,milk,2);
    for(let j=0;j<9;j++){
      const x=151+2*j,y=140+j*4;
      r(x,y,23,4,'#713233');r(x,y+1,23,2,'#a6462e');r(x,y,23,1,'#ed824d');
    }
    f([[167,131],[193,158],[193,174],[188,174],[188,165],[167,142]],shade);
    line(166,130,191,157,brown,3);line(166,129,191,156,milk,3);
    f([[119,116],[142,122],[168,153],[168,175],[111,174]],ivory);
    f([[118,116],[140,123],[167,156],[167,174],[130,174]],light);
    line(117,115,142,122,milk,3);line(141,121,167,152,milk,3);
    r(167,153,2,22,shadow);
    r(165,175,27,2,'#96796e');r(164,177,29,2,milk);
    for(const [x,y] of [[169,103],[208,134]]){
      r(x-1,y-2,3,9,ink);r(x-2,y,5,5,ink);r(x-1,y+1,3,3,gold);r(x,y+1,1,3,cream);
    }
  }
  function hill(a,t){
    const {r,e,f,line,sign,flowers,fade}=a;
    fade(0,120,t.night?['#171634','#252451','#353975','#515492','#926493']:
      ['#429fe0','#57b6eb','#71c6ee','#8ad6ee','#b0e5ed','#fce0b9']);
    if(t.night){
      for(let i=0;i<104;i++)r(n(i,4)%380,n(i,34)%97,i%15?1:2,1,milk);
    }else{
      e(257,21,19,19,'#ffef9e46');e(257,21,12,12,cream);e(257,21,10,10,'#fffde3');
      for(const [x,y] of [[33,32],[86,44],[169,25],[198,30],[315,41],[362,15]]){
        e(x,y,24,2,'#c6ecff');e(x+1,y-2,14,3,'#e7fbff');e(x+5,y-4,7,4,'#fffbea');
        r(x-30,y,32,1,milk);r(x+12,y+5,17,1,'#d2f0ff');
      }
    }
    for(let j=0;j<2;j++){
      const ridge=[[0,150]];
      for(let x=0;x<=390;x+=13)ridge.push([x,81+j*18-n(x,j)%16]);
      ridge.push([390,151]);f(ridge,j?'#548e86':'#7baab1');
    }
    r(0,126,380,128,'#9abd52');
    for(const x of [12,49,79,309,348,373])tree(a,x,151,43+n(x,5)%41);
    f([[94,157],[293,154],[380,239],[380,253],[42,253]],'#ded8ca');
    f([[92,165],[248,170],[331,250],[47,250]],'#f4e5cc');
    line(104,170,52,252,sand);line(146,171,119,251,'#bea89a');
    line(251,172,278,251,'#afa09c');line(77,210,350,210,'#b9a6a0');
    f([[111,180],[187,171],[303,171],[336,194],[273,185],[190,179]],'#59405248');
    for(let i=0;i<460;i++)r(n(i,67)%380,175+n(i,48)%81,2,1,i%2?'#79583225':'#fffbe392');
    house(a);
    f([[0,161],[117,154],[145,176],[78,194],[0,207]],'#ad5139');
    f([[0,155],[106,153],[126,166],[65,190],[0,201]],'#7e3936');
    for(const x of [7,35,54,79,96,314,340,368])crown(a,x,169,10);
    for(const [x,y] of [[105,165],[138,173],[307,173],[325,181],[350,184]]){
      for(let j=-3;j<=3;j++)f([[x,y],[x+4*j,y-14+Math.abs(j)*3],[x+2,y]],j%2?pine:leaf);
      flowers(x-6,y-4,4);
    }
    for(let j=0;j<8;j++)a.box(298+j*10,174+2*j,10,6,'#9c847a',brown,'#ffe0a6');
    for(const [x,y] of [[9,180],[55,182],[92,178],[311,169],[348,178]])flowers(x,y,6);
    palm(a,81,179,57,11,.86);
    palm(a,121,173,86,12,1.14);
    palm(a,196,171,81,-3,.9);
    palm(a,340,169,95,-9,1.27);
    r(0,249,380,57,'#766776');r(0,251,380,3,'#554b60');r(0,254,380,2,stucco);
    for(let i=0;i<380;i+=32)r(i,285,18,2,gold);
    if(t.night){
      r(0,0,380,306,'#1321539c');
      for(let i=0;i<48;i++){
        const x=n(i,4)%380,y=n(i,34)%38;
        if(x<109||x>125)r(x,y,1,1,milk);
      }
      e(246,26,17,17,'#f8d89610');
      for(let j=-11;j<=11;j++)for(let i=-11;i<=11;i++){
        if(i*i+j*j<=121&&(i+4)**2+(j+3)**2>100)r(246+i,26+j,1,1,cream);
      }
      for(const [x,y,w,h] of [[111,89,8,18],[216,91,12,16],[253,80,13,14],[175,103,9,10]]){
        e(x+(w>>1),y+(h>>1),w+4,h+2,'#ffa33822');
        r(x+1,y+1,w-2,h-2,'#ffab48');r(x+1,y+2,w-2,3,cream);r(x,y+7,w,1,brown);
      }
      for(const [x,y] of [[169,103],[208,134]]){
        for(const radius of [20,13,8,5])e(x,y+2,radius,radius,'#ffae4228');
        r(x-1,y+1,3,3,cream);
      }
      f([[202,174],[213,174],[241,202],[179,202]],'#ffb22f29');
    }
    r(40,197,4,27,brown);sign(42,187,'CHEROKEE LN',teal);
    r(333,211,4,22,brown);sign(335,203,'PLAZA   ',teal);
    for(let i=0;i<4;i++)r(345+i,206+i,1,7-2*i,cream);
    r(124,241,4,13,brown);sign(126,235,'SAFARI PARK',teal);
    sign(190,278,'ESCONDIDO',wine);
    e(216,201,11,3,'#603d3244');r(215,188,2,9,cream);r(211,192,10,2,cream);
  }
  function beam(p,clock,night){
    if(night)return;
    const {rect:r,poly:f}=p;
    const at=257+Math.floor(3*Math.sin(clock*.25));
    for(const [dx,c] of [[14,'#fff59828'],[8,'#ffed951f'],[3,'#fff8c23a']]){
      f([[at-dx,21],[at+dx,21],[223+dx,204],[208-dx,204]],c);
    }
    for(let j=0;j<18;j++){
      const y=Math.floor((n(2,j)%171+clock*(3+j%3))%171)+21;
      r(at-(y-21)*.228+n(j,3)%26-13,y,1+(j%2),1,milk);
    }
    if(Math.sin(clock*2)>.1){r(215,187,2,12,milk);r(210,192,12,2,milk);}
  }
  let print;
  function postcard(d,clock){
    if(!print){print=board(380,306);hill(print,{night:false});}
    d.imageSmoothingEnabled=false;
    d.drawImage(print.d.canvas,43,7,294,176,0,0,184,110);
    d.save();d.scale(184/294,110/176);d.translate(-43,-7);beam(FarmArt.brush(d),clock,false);d.restore();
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
      door('garage','cherokee-house','Through the garage',251,181,'up',76,50);
      door('front','cherokee-up','Front steps · main floor',178,181,'up',54,85);
      door('plaza','cherokee-plaza','Escondido Hills Plaza',338,221,'right',62,40);
      prop('beam','The light on Cherokee Lane',216,210,28,24);
      prop('steps','On the steps',178,204,40,18);
      block('tree',16,170,72,22);block('bed',299,170,63,21);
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
