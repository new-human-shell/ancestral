/* Short streets, long horizons. Scene geometry and signs are painted
   together so an entrance on the canvas is also a walkable doorway. */
'use strict';
window.FarmAbroadArt=(()=>{
  const ink='#37283b',blue='#355977',slate='#586783',teal='#216168',mint='#63b7a9',sky='#91d4ec',
    gold='#ffca5b',cream='#fff1cf',tan='#d59563',sand='#e5b680',brown='#874335',red='#c43844',
    moss='#4c8b49',pine='#1d5144',green='#9bc956',pink='#ef679d',snow='#e5f3f0',shadow='#442d502f';
  const n=(x,y)=>FarmArt.noise(x,y);
  function skyline(a,t,base,height=55){
    const {w,r,e,fade,line}=a;
    fade(0,base,t.night?['#242449','#333863','#434c7f','#755d89','#bc797d']:
      ['#62a7d8','#75bdea','#8dd5ea','#bce6ed','#ffdda9']);
    if(t.night){
      for(let i=0;i<78;i++)r(n(i,7)%w,n(i,9)%base,1,1,cream);
      e(w-34,23,10,10,cream);e(w-30,21,9,9,'#333863');
    }else{
      for(let x=0;x<w;x+=80){
        const y=10+n(x,10)%26;
        for(const [dx,dy,s] of [[0,0,21],[9,-3,12],[-8,-7,7],[-14,-4,9]])
          e(x+dx,y+dy,s,dy===0?3:5,cream);
        r(x-27,y+6,32,1,snow);
      }
    }
    for(let i=0;i<2;i++){
      for(let x=-2;x<w;x+=13+n(x,i)%17){
        const y=base-height+8+i*12+n(2*x,i)%Math.max(2,height-24),width=16+n(x,22)%18;
        const c=t.night?['#454668','#343654'][i]:['#869ab1','#627e95'][i];
        r(x,y,width,base-y,c);r(x+2,y-4,7,5,c);line(x+6,y-7,x+6,y,c);
        for(let z=x+3;z<x+width-2;z+=5)for(let h=y+4;h<base-3;h+=7)
          r(z,h,2,3,t.night?(n(z,h)%4?'#63668a':gold):'#aec8c6');
      }
    }
  }
  function walk(a,t,base,stone,snowing=false){
    const {w,h,r,e}=a;
    r(0,base,w,h-base,snowing?snow:stone);
    for(let y=base;y<h;y+=12){
      r(0,y,w,1,snowing?'#c3dce7':shadow);
      for(let x=(y%24?0:-11);x<w;x+=22)r(x,y,1,12,snowing?'#d1e4e6':shadow);
    }
    for(let i=0;i<160;i++)r(n(i,21)%w,base+n(i,31)%(h-base),2+i%5,1,i%2?'#fffadb4a':'#40486817');
    r(0,h-36,w,36,'#60596b');r(0,h-36,w,2,cream);r(0,h-34,w,3,'#493d53');
    for(let x=5;x<w;x+=32)r(x,h-16,17,2,sand);
    for(let i=0;i<7;i++)r(w/2-34+i*10,h-30,6,28,'#e1cdb2');
    e(w/2,h-19,36,6,shadow);
  }
  function lamp(a,t,x,y){
    const {r,e,box}=a;
    e(x,y,10,3,shadow);r(x-2,y-35,4,35,ink);r(x,y-32,1,25,slate);box(x-4,y-6,8,6,blue);
    box(x-5,y-46,11,13,t.night?gold:cream);r(x,y-45,1,10,brown);
    r(x-7,y-47,15,2,ink);r(x-4,y-49,9,2,ink);r(x-1,y-52,3,4,ink);
    if(t.night){e(x,y-41,16,15,'#ffdb6c27');e(x,y-41,10,10,'#ffec7847');}
  }
  function leaves(a,x,y,autumn){
    const {e,r,line}=a;
    const pal=autumn?[brown,'#cb673a','#f8983e',gold]:[pine,moss,'#74a94d',green];
    e(x,y,22,5,shadow);r(x-4,y-37,8,37,brown);r(x-3,y-37,2,32,tan);
    line(x,y-12,x+14,y-36,brown,3);line(x,y-14,x-12,y-30,brown,3);
    e(x,y-40,25,15,pal[0]);
    for(let i=0;i<45;i++){
      const u=x+n(i,x)%40-20,v=y-31-n(x,i)%17-Math.floor((20-Math.abs(u-x))*.65);
      e(u,v,6,5,pal[0]);e(u-1,v-2,5,4,pal[1+i%2]);r(u-4,v-5,4,1,pal[3]);
    }
  }
  function apartment(a,t,x,y,w,color){
    const {box,r,line}=a;
    box(x,y-104,w,104,color,ink,sand);box(x-3,y-110,w+6,8,brown,ink,sand);
    for(let i=0;i<44;i++)r(x+3+n(i,x)%(w-12),y-5-n(i,w)%94,6,1,'#fff9cd3b');
    for(let i=0;i<3;i++){
      const u=x+12+i*((w-36)>>1);
      for(const v of [y-94,y-66,y-38]){
        if(v===y-38&&i===1)continue;
        box(u,v,14,19,t.night&&i!==2?gold:blue,ink,sky);
        r(u+6,v+1,2,16,brown);r(u+1,v+7,12,1,brown);r(u-2,v+18,18,3,sand);
      }
    }
    for(const v of [y-75,y-47]){
      r(x+4,v,58,2,ink);r(x+4,v+8,58,3,ink);
      for(let u=4;u<62;u+=5)r(x+u,v,1,8,ink);
    }
    for(let j=0;j<7;j++)line(x+9+j*4,y-64+j*4,x+22+j*4,y-64+j*4,ink);
    const mid=x+w/2;
    box(mid-13,y-33,26,32,teal,ink,mint);box(mid-9,y-28,18,11,t.night?gold:sky);
    r(mid+7,y-13,2,3,gold);box(mid-19,y-6,38,4,tan);box(mid-22,y-3,44,4,sand);
  }
  function newyork(a,t,m){
    const {r,box,e,line,text,sign,flowers}=a;
    skyline(a,t,123,78);walk(a,t,129,'#ddb597');
    // Setbacks and the tiny steel spire of the Empire State Building.
    for(let i=0;i<5;i++){
      const w=7+i*8,y=34+i*12;
      box(81-(w>>1),y,w,126-y,'#bc9b88',slate,cream);
      for(let x=83-(w>>1);x<79+(w>>1);x+=4)r(x,y+4,2,10,t.night?gold:blue);
    }
    line(81,13,81,36,ink,2);box(78,23,7,12,sand,ink,cream);r(81,12,2,2,red);
    r(0,113,156,16,teal);r(0,116,156,2,mint);
    box(118,72,40,55,red,ink,sand);box(123,88,28,40,teal);box(127,92,20,23,sky);
    sign(139,74,'DELI',red);flowers(95,132,6);
    apartment(a,t,163,129,96,'#b7674d');
    sign(211,79,'APARTMENTS',pine);
    // A roof tank on trestles.
    for(const i of [0,23])r(179+i,12,3,10,ink);
    box(177,7,30,13,tan,ink);for(let x=178;x<207;x+=4)r(x,8,1,11,brown);
    a.f([[175,8],[191,1],[209,8]],ink);
    leaves(a,276,131,t.month===9||t.month===10);
    // A flight of steps under the green entrance globes.
    box(301,107,82,22,teal);box(309,110,66,16,ink);
    for(let i=0;i<4;i++)r(310,117+3*i,64,1,slate);
    for(const x of [304,379]){r(x,87,4,38,ink);e(x+2,87,5,5,cream);e(x+2,85,5,3,moss);}
    box(308,94,71,15,ink);text(344,99,'EXCHANGE');
    lamp(a,t,26,133);
    m.door('home','newyork-home','Up the stoop',211,136,'up',50,60);
    m.door('exchange','trading','Subway · The trading floor',342,136,'up',79,53);
    sign(250,214,'WALL STREET',teal);
    m.door('exchange-street','exchange-street','Wall Street · Charging Bull and GameStop',250,224,'down',72,28);
    m.prop('empire','Empire State Building',78,139,68,110);
    m.prop('deli','Corner deli',139,139,38,58);
  }
  function losangeles(a,t,m){
    const {r,e,line,f,box,text,sign}=a;
    skyline(a,t,121,53);walk(a,t,132,'#dfbd95');
    // High chaparral behind the white sign. Leave a slice of downtown
    // visible between the tail of the hill and the apartment block.
    f([[0,52],[26,40],[67,34],[105,43],[148,72],[172,132],[0,132]],t.night?pine:'#977959');
    f([[0,87],[58,53],[98,70],[181,132],[0,132]],t.night?'#294a4e':'#a29e61');
    for(let i=0;i<54;i++){
      const x=n(i,2)%147,y=66+n(i,3)%62;
      if(y>35+x*.44)e(x,y,6,3,t.night?teal:i%2?moss:pine);
    }
    for(let x=18;x<94;x+=8)r(x,56,1,10,slate);
    text(56,49,'HOLLYWOOD',ink,2);text(56,47,'HOLLYWOOD',snow,2);
    // Copper domes and the long wings of Griffith Observatory.
    box(108,108,159,24,cream,brown,snow);
    for(const [x,y,radius] of [[123,89,16],[187,71,29],[251,89,16]]){
      e(x,y,radius,radius,ink);e(x,y,radius-1,radius-1,teal);
      for(const z of [-1,1])line(x,y-radius+1,x+z*(radius>>1),y,mint);
      box(x-radius-1,y-2,radius*2+3,5,blue,ink,mint);
      box(x-radius,y+3,radius*2+1,129-y,cream,brown,snow);
      for(let u=x-radius+4;u<x+radius-3;u+=6)r(u,y+9,3,111-y,t.night?gold:slate);
    }
    for(const x of [150,222])for(let i=0;i<3;i++)r(x-6+i*5,114,3,14,brown);
    box(171,108,34,23,brown,ink,cream);
    for(let x=175;x<201;x+=10)box(x,110,8,20,t.night?gold:teal,ink,sky);
    for(let i=0;i<4;i++)r(162-3*i,125+2*i,52+6*i,2,i%2?cream:tan);
    sign(187,89,'GRIFFITH',teal);
    apartment(a,t,306,132,77,'#df9469');sign(344,85,'HOME',brown);
    for(const [x,y] of [[3,132],[91,131],[287,132],[389,132]]){
      const h=y-58-n(x,y)%40;
      e(x,y,9,3,shadow);line(x,y,x+4,h,brown,4);line(x+2,y,x+6,h,tan);
      for(const [dx,dy] of [[-17,-9],[-19,3],[-12,12],[1,-16],[16,-9],[20,4],[13,13]]){
        f([[x+4,h],[x+4+dx/2,h+dy/2-5],[x+4+dx,h+dy+3],[x+4+dx/2,h+dy/2]],pine);
        line(x+4,h,x+4+dx/2,h+dy/2-4,moss);
      }
    }
    a.flowers(34,131,10);a.flowers(250,131,6);
    // Keep the destination above the phone dock even when it hides the bus.
    for(const x of [222,273])box(x,209,3,18,slate);
    sign(249,201,'MONTEREY PARK',blue);
    e(269,252,39,4,shadow);
    box(233,222,72,29,'#e77438',ink,gold);box(238,220,44,3,cream);
    box(235,224,68,13,blue);r(235,237,68,2,cream);
    box(236,225,22,11,ink);text(247,228,'ELAC',gold);
    for(let x=259;x<=286;x+=9){
      r(x,226,7,9,t.night?gold:sky);line(x,231,x+5,226,cream);
    }
    box(279,235,14,16,teal);r(285,236,2,14,ink);
    r(295,226,7,9,sky);r(301,243,4,3,cream);r(234,242,3,4,red);
    for(const x of [246,271,297]){
      e(x,250,5,5,ink);e(x,250,3,3,slate);r(x-1,249,2,2,cream);
    }
    m.block('bus',233,229,72,26);
    m.door('monterey','losangeles-monterey','Bus to Monterey Park · ELAC',259,225,'down',92,60);
    m.prop('hollywood','Hollywood Hills',55,139,84,103);
    m.prop('griffith','Griffith Observatory',187,139,161,101);
    m.door('home','losangeles-home','Upstairs apartment',344,139,'up',66,57);
  }
  function waterloo(a,t,m){
    const {r,e,box,line,f,sign,text}=a;
    const winter=t.month<3||t.month===11;
    skyline(a,t,112,36);walk(a,t,132,winter?snow:'#b8c88c',winter);
    // Mathematics & Computer, with the welcome-week pink tie.
    box(13,37,126,95,'#99847a',slate,sand);
    for(let v=42;v<113;v+=16){
      r(14,v-2,124,2,cream);r(14,v,124,10,blue);
      for(let u=14;u<138;u+=8)r(u,v,2,10,tan);
    }
    box(48,112,56,21,slate);sign(76,110,'MATH   CS',ink);
    f([[53,32],[96,32],[83,47],[93,92],[75,105],[58,92],[66,47]],ink);
    f([[56,33],[93,33],[81,46],[91,91],[75,102],[60,91],[68,46]],pink);
    r(64,44,21,3,'#b34079');line(64,80,85,68,'#f7b9d5',4);
    // Davis Centre library, a glass drum under bright exposed pipes.
    box(154,65,140,68,teal,ink,cream);
    for(let x=156;x<290;x+=11){
      box(x,68,11,53,t.night?slate:sky,blue,t.night?gold:snow);
      line(x,82,x+8,75,'#ffffff96');
    }
    box(152,57,142,9,'#df5860',brown,cream);box(171,40,7,39,red,brown,cream);
    box(181,45,7,34,gold,brown,cream);
    e(219,66,30,19,teal);r(189,66,61,57,blue);
    for(let x=0;x<=50;x+=10)box(190+x,67,10,56,t.night?gold:mint,teal,sky);
    box(186,90,68,12,blue,teal);text(220,94,'DAVIS CENTRE');
    box(202,110,35,23,teal);r(219,111,2,19,gold);
    apartment(a,t,305,132,78,'#998a86');sign(344,85,'HOME',teal);
    if(winter){
      r(12,34,128,4,snow);r(304,20,80,3,snow);r(156,55,136,3,snow);
      for(let i=0;i<5;i++)e(22+i*8,130,11,4,snow);
    }else{
      leaves(a,141,136,t.month===9);a.flowers(152,132,11);
    }
    lamp(a,t,287,139);
    m.door('home','waterloo-home','Uncle’s apartment',344,139,'up',67,57);
    m.prop('pink-tie','Mathematics & Computer',76,139,86,113);
    m.prop('davis','Davis Centre Library',219,139,85,74);
  }
  function seattle(a,t,m){
    const {r,e,line,f,box,text,sign}=a;
    skyline(a,t,117,42);walk(a,t,132,'#a2a9b4');
    // White crown of Mount Rainier behind the Sound.
    f([[0,101],[32,72],[55,78],[111,33],[183,99]],'#8498ba');
    f([[70,65],[111,33],[147,68],[114,53],[109,60],[105,50]],snow);
    r(0,106,143,26,blue);r(0,109,132,2,mint);
    for(const dx of [-16,0,16]){
      line(59,47,59+dx,130,ink,4);line(59,47,59+dx,130,cream,2);
    }
    line(60,13,60,43,red,2);line(60,21,60,41,cream,4);
    for(const [y,w,c] of [[40,24,cream],[42,30,ink],[44,28,teal],[46,24,sky],[48,22,cream],[52,15,brown]])e(61,y,w,3,c);
    for(let x=42;x<84;x+=6)r(x,45,2,3,blue);
    box(126,82,150,49,'#ce835a',brown,cream);
    box(123,76,156,20,ink,brown);
    text(201,80,'PUBLIC MARKET',pink);text(201,88,'CENTER',gold);
    e(140,65,14,14,ink);e(140,65,12,12,red);e(140,65,10,10,cream);
    r(140,57,1,9,ink);line(140,65,146,69,ink,2);r(138,64,4,3,red);
    for(let i=0;i<3;i++){
      const x=131+i*48;
      box(x,105,44,24,teal);
      for(let j=0;j<10;j++)r(x-2+5*j,97,5,11,j%2?cream:red);
      for(let j=0;j<9;j++)e(x+5+j*4,118+n(i,j)%5,3,2,[gold,pink,'#cc503c',green][(i+j)%4]);
      box(x,123,44,7,brown);
    }
    apartment(a,t,305,132,78,'#8f654a');sign(344,85,'HOME',teal);
    lamp(a,t,289,136);leaves(a,111,132,t.month===9);
    for(let x=34;x<400;x+=30)e(x,146+n(6,x)%60,14,2,'#596e9250');
    m.door('home','seattle-home','Family apartment',344,139,'up',66,57);
    m.prop('needle','Space Needle',60,139,70,112);
    m.prop('market','Pike Place Market',203,139,140,76);
  }
  function clockTower(a,t,x,y){
    const {box,r,f,e,line}=a;
    box(x-14,y-82,28,82,sand,brown,cream);
    for(let z=-11;z<=11;z+=5)r(x+z,y-56,2,55,tan);
    for(let i=0;i<3;i++)box(x-16,y-50+i*19,32,4,tan,brown,gold);
    box(x-17,y-88,34,34,teal,ink,cream);
    e(x,y-71,15,15,gold);e(x,y-71,13,13,ink);e(x,y-71,12,12,cream);
    for(let h=0;h<12;h++){
      const ang=h*Math.PI/6;
      r(x+10*Math.sin(ang),y-71-10*Math.cos(ang),1,2,ink);
    }
    const minute=t.minutes/30*Math.PI,hour=t.minutes/360*Math.PI;
    for(const [angle,len,size] of [[minute,10,1],[hour,6,2]])line(x,y-71,x+Math.sin(angle)*len,y-71-Math.cos(angle)*len,ink,size);
    f([[x-17,y-88],[x-5,y-103],[x+6,y-103],[x+17,y-88]],teal);
    box(x-7,y-111,14,10,tan,ink,gold);
    f([[x-7,y-110],[x,y-127],[x+7,y-110]],ink);r(x-1,y-127,2,6,gold);
    for(const i of [-1,1]){r(x+16*i,y-95,2,9,gold);r(x+17*i,y-88,2,34,brown);}
  }
  function stone(a,t,x,y,w,h,c){
    const {r,box}=a;
    box(x,y-h,w,h,c,brown,cream);
    for(let j=y-h+8;j<y-5;j+=16){
      r(x+1,j-3,w-2,1,cream);
      for(let u=x+5;u<x+w-8;u+=10)box(u,j,6,10,t.night&&n(j,u)%3?gold:slate,brown,sky);
    }
    box(x-2,y-h-4,w+4,6,c,brown,cream);
  }
  function london(a,t,m){
    const {r,box,f,line,e,text}=a;
    skyline(a,t,126,49);walk(a,t,132,'#c5b49d');
    stone(a,t,5,132,112,49,tan);
    for(let x=13;x<126;x+=16){
      r(x,65,3,67,sand);r(x+1,62,1,7,gold);
      f([[x,73],[x+8,80],[x+16,73],[x+16,79],[x,79]],brown);
    }
    clockTower(a,t,110,132);
    leaves(a,161,130,t.month===9||t.month===10);
    const up=179;
    stone(a,t,up,125,140,64,'#ccb79c');
    for(let i=0;i<5;i++){
      const x=220+i*14;
      box(x,64,7,60,'#d6b98f',brown,cream);r(x+1,66,2,56,cream);
      box(x-2,66,11,4,cream,brown);
    }
    f([[208,64],[252,42],[292,64]],brown);f([[212,63],[252,45],[288,63]],cream);f([[222,61],[252,47],[279,61]],sand);
    r(251,22,2,23,slate);r(253,21,18,11,blue);line(253,21,270,31,cream);line(253,31,270,21,cream);r(260,21,3,11,red);r(253,25,18,3,red);
    r(177,113,143,2,ink);r(177,127,143,4,ink);
    for(let i=0;i<35;i++){r(179+i*4,110,1,20,ink);r(179+i*4,109,1,3,gold);}
    box(166,99,13,33,sand);box(313,99,13,33,sand);
    // Phone box at the edge of Green Park.
    e(152,91,10,6,red);box(140,90,24,42,red,brown,cream);
    for(let x=0;x<3;x++)for(let y=0;y<5;y++)r(143+x*6,101+y*6,5,5,t.night?gold:blue);
    r(143,94,17,4,cream);
    // A tiny London bus with a side destination blind for the Thames.
    box(331,93,62,39,red,ink,pink);
    for(let j=0;j<2;j++)for(let i=0;i<5;i++)box(335+i*11,97+j*14,10,10,t.night?gold:blue,ink,sky);
    for(const x of [341,382]){e(x,130,5,5,ink);e(x,130,2,2,slate);}
    box(343,107,38,10,ink);text(362,110,'THAMES',gold);
    m.prop('big-ben','Westminster · Big Ben',109,138,43,128);
    m.prop('booth','Red telephone box',152,139,27,51);
    m.prop('palace','Buckingham Palace',249,139,122,92);
    m.door('river','london-river','Bus to the Thames',361,139,'up',64,53);
  }
  function paris(a,t,m){
    const {r,box,e,f,line,text,sign}=a;
    skyline(a,t,121,46);walk(a,t,132,'#dcb790');
    stone(a,t,-4,132,58,57,sand);
    stone(a,t,135,132,74,61,sand);
    stone(a,t,314,132,91,66,sand);
    for(const [x,w] of [[-6,62],[133,79],[312,96]]){
      r(x+20,46,8,12,brown);f([[x,75],[x+10,53],[x+w-8,53],[x+w,75]],slate);
      for(let u=x+8;u<x+w-5;u+=17){box(u,61,9,10,cream,ink);r(u+2,64,5,7,blue);}
    }
    // The four feet and three platforms of the Eiffel Tower.
    for(let side of [-1,1]){
      const edge=(v)=>94+side*(1+Math.round(47*v*v));
      for(let i=0;i<13;i++){
        const dx=i+1,hi=10+9*i,lo=hi+9,x=edge(i/13),u=edge(dx/13);
        const thick=side*(3+i);
        line(x,hi,u,lo,ink,2);line(x-thick,hi,u-thick-side,lo,brown,2);
        line(x,hi,u-thick-side,lo,brown);line(x-thick,hi,u,lo,tan);
      }
    }
    for(const [y,w] of [[34,13],[83,43],[101,66]])box(94-(w>>1),y,w,5,tan,ink,gold);
    r(94,4,2,15,brown);
    for(let i=-30;i<31;i++)r(94+i,106,1,2+Math.round(i*i/67),brown);
    // Triumphal arch, with trees visible through it.
    leaves(a,248,129,false);
    for(const x of [214,271]){stone(a,t,x,132,26,64,'#efd4ad');box(x+5,87,16,32,sand,brown,cream);}
    box(214,61,83,19,'#ecd3ad',brown,cream);
    for(let i=-16;i<=16;i++)r(255+i,80,1,19-Math.round(Math.sqrt(256-i*i)),sand);
    box(210,57,91,8,tan,brown,cream);box(214,50,83,9,sand,brown,cream);
    // Café scallops, a Métro roundel and a walk to the Seine.
    for(let i=0;i<11;i++){r(135+i*6,99,6,13,i%2?red:cream);e(138+i*6,111,3,2,i%2?red:cream);}
    sign(168,85,'CAFE',red);r(344,98,3,35,pine);e(345,91,10,10,ink);e(345,91,9,9,gold);text(345,89,'M',red);
    sign(354,110,'SEINE',teal);
    lamp(a,t,24,135);
    m.prop('eiffel','Tour Eiffel',93,139,78,124);
    m.prop('cafe','Un café',168,139,60,58);
    m.prop('arc','Arc de Triomphe',255,139,81,92);
    m.door('river','paris-river','Down to the Seine',355,139,'up',56,57);
  }
  function thames(a,t){
    const {r,e,f,line,box}=a;
    // The wheel turns above the embankment.
    for(const side of [-1,1])line(82,50,82+side*16,100,cream,3);
    for(let i=0;i<32;i++){
      const x=j=>82+44*Math.sin(j*Math.PI/16),y=j=>50+44*Math.cos(j*Math.PI/16);
      line(x(i),y(i),x(i+1),y(i+1),cream,2);
      if(i%2===0)line(82,50,x(i),y(i),'#fef6dd9c');
    }
    e(82,50,4,4,cream);
    // Opening span, footbridge and suspension cables.
    box(159,92,241,7,teal,blue,sky);
    box(231,47,101,9,sky,blue,cream);
    for(const [x,dir] of [[221,-1],[335,1]]){
      let edge=x+dir*10;
      for(let i=0;i<14;i++){
        const y=89-Math.round(48*(1-i/14)**2),z=89-Math.round(48*(1-(i+1)/14)**2);
        line(edge+i*dir*5,y,edge+(i+1)*dir*5,z,sky,2);r(edge+i*dir*5,y,1,92-y,teal);
      }
      box(x-16,29,34,78,'#a79b92',ink,cream);
      box(x-20,98,42,10,tan,ink,cream);
      f([[x-13,33],[x,8],[x+14,33]],teal);
      for(let i=-1;i<=1;i++)box(x+i*7-2,41,5,11,t.night?gold:slate);
      for(const i of [-16,11]){
        box(x+i,28,7,70,sand,brown,cream);f([[x+i-1,30],[x+i+3,16],[x+i+8,30]],blue);
      }
      box(x-8,74,18,21,blue);e(x+1,75,8,7,ink);r(x-6,75,15,18,ink);
    }
  }
  function seine(a,t){
    const {r,e,f,line,box}=a;
    stone(a,t,0,96,200,44,sand);
    for(let x=7;x<192;x+=72){
      f([[x,49],[x+9,26],[x+39,26],[x+48,49]],slate);r(x+12,22,25,6,ink);
      box(x+16,37,16,14,sand,brown,cream);e(x+24,36,8,6,cream);e(x+24,36,4,4,blue);
    }
    f([[54,98],[111,46],[167,98]],teal);
    f([[59,97],[111,49],[111,97]],sky);f([[111,49],[161,97],[111,97]],mint);
    for(let i=0;i<8;i++){
      line(57+i*7,97,111+i*6,48+i*6,cream);
      line(165-i*7,97,111-i*6,48+i*6,blue);
    }
    // Twin towers of Notre-Dame, rose window and western portals.
    for(const x of [270,328]){
      box(x,19,32,84,sand,brown,cream);
      for(const i of [5,17]){box(x+i,26,9,23,slate,brown);e(x+i+4,26,4,3,brown);}
      box(x-2,16,36,6,cream,brown);
    }
    box(274,50,80,47,'#e6c5aa',brown,cream);
    for(const y of [52,75,83])r(274,y,80,2,tan);
    for(const x of [290,314,337]){e(x,88,7,7,tan);e(x,90,5,6,ink);r(x-5,90,11,7,ink);}
    e(314,65,12,12,ink);e(314,65,10,10,blue);
    for(let i=0;i<8;i++)e(314+6*Math.sin(i*.785),65+6*Math.cos(i*.785),2,2,i%2?pink:gold);
    e(314,65,3,3,cream);
  }
  function river(a,t,m,london){
    const {r,box,e,sign}=a;
    skyline(a,t,95,35);walk(a,t,149,london?'#c2aa8f':'#e0be9d');
    r(0,95,400,54,t.night?'#294764':'#4586a1');r(0,98,400,2,t.night?slate:mint);
    for(let i=0;i<110;i++)r(n(i,4)%400,100+n(i,5)%47,4+i%13,1,i%2?'#ffefa958':'#82e6de66');
    if(london)thames(a,t);else seine(a,t);
    r(0,130,400,3,teal);r(0,130,400,1,gold);r(0,146,400,4,slate);
    for(let x=2;x<399;x+=12)r(x,132,2,16,teal);
    lamp(a,t,17,149);lamp(a,t,190,149);lamp(a,t,381,149);
    for(const x of [65,305]){box(x-21,135,42,12,brown,ink,tan);a.flowers(x-18,137,10);}
    sign(360,188,london?'WESTMINSTER':'PARIS',teal);
    m.door('street',london?'london-street':'paris-street',london?'Westminster':'Back into Paris',359,200,'right',73,30);
    m.prop(london?'eye':'louvre',london?'London Eye':'Musée du Louvre',88,156,152,140);
    m.prop(london?'bridge':'cathedral',london?'Tower Bridge':'Notre-Dame de Paris',295,156,144,140);
    m.prop(london?'thames':'seine',london?'Thames riverboat':'The banks of the Seine',198,160,52,53);
  }
  function home(a,t,m,id){
    const ny=id==='newyork-home',uni=id==='waterloo-home',la=id==='losangeles-home';
    const {r,box,sign,e,line}=a;
    const colors=ny?['#dfaf80','#eebd88',red]:uni?['#9ebebb','#acd6be',teal]:
      la?['#f6cb9d','#efdbb4','#ad4c65']:['#b59593','#ceaab1',blue];
    const cover=colors[2];
    a.room(colors[0],colors[1],0,64);
    // A picture window over the work table.
    box(19,12,78,45,'#814a36',ink,gold);
    r(22,15,72,39,t.night?'#303358':sky);
    for(let i=0;i<7;i++){
      const x=22+i*10,y=25+n(i,8)%18;
      r(x,y,11,54-y,slate);
      for(let u=x+2;u<x+9;u+=4)for(let v=y+2;v<51;v+=6)r(u,v,2,3,t.night?gold:cream);
    }
    for(let x=26;x<92;x+=20)r(x,15,2,39,brown);
    r(22,36,72,2,brown);box(15,53,85,6,tan);box(18,11,79,6,cover);
    for(const x of [17,88]){r(x,17,8,35,cover);r(x-1,37,10,4,gold);}
    box(112,12,56,36,tan,brown,cream);
    for(let i=0;i<5;i++)box(116+i*9,17+i%3*5,10,14,i%2?cream:gold,brown);
    a.table(55,91,80);a.books(23,64,5);
    const computer=!ny||t.year>=1994;
    if(computer){
      box(49,42,28,22,ny?'#ded2b4':slate,ink,snow);
      box(52,44,22,17,ink);
      for(let i=0;i<4;i++)r(55,46+i*3,5+n(i,1)%12,1,i===2?gold:mint);
      box(46,63,34,8,ny?cream:slate,ink);r(51,65,23,2,blue);
    }
    const shelf=(x,y)=>{
      box(x,y,57,53,brown,ink,tan);
      for(let i=0;i<3;i++){
        r(x+3,y+3+i*16,51,14,ink);
        a.books(x+4,y+17+i*16,12-i);
      }
    };
    if(ny){
      // A yellow duck, bright wooden blocks and a tiny shirt hung to dry.
      shelf(258,23);
      line(232,14,309,10,brown);line(232,14,210,12,brown);
      for(const x of [237,273]){
        r(x,12,14,10,x===237?mint:cream);r(x+2,21,10,9,x===237?mint:cream);
        r(x+2,10,2,6,tan);r(x+10,10,2,6,tan);
      }
      e(241,63,11,4,shadow);e(241,58,9,6,gold);e(236,51,5,5,gold);
      r(231,51,4,2,red);r(235,49,2,2,ink);
      for(const [i,x,y] of [[0,224,61],[1,233,62],[2,227,52]])box(x,y,10,10,[blue,red,moss][i],ink,cream);
    }else if(uni){
      box(235,13,79,43,pine,brown,sand);
      for(let i=0;i<3;i++){
        box(242+i*17,21+i*7,15,11,pine,cream);
        r(245+i*17,25+i*7,8,2,[pink,gold,mint][i]);
        line(255+i*17,26+i*7,260+i*17,26+i*7,cream);
      }
      box(231,53,87,5,tan,brown);r(271,51,8,2,cream);
      a.f([[296,32],[309,32],[304,40],[308,65],[302,72],[295,65],[299,40]],pink);
      r(297,38,9,2,'#b34079');line(297,60,305,54,cream,2);
      for(let i=0;i<5;i++)box(242+i*3,74-i*5,31,6,i%2?teal:gold,brown,cream);
    }else if(la){
      box(238,11,78,43,ink,brown,sand);r(242,15,70,35,blue);
      for(let i=0;i<60;i++)r(242+n(5,i)%68,16+n(6,i)%33,1,1,snow);
      for(const [x,y,u,v] of [[255,22,268,26],[268,26,281,20],[281,20,289,27],[289,27,303,31],[303,31,296,42],[296,42,282,38],[282,38,289,27]]){
        line(x,y,u,v,sky);e(x,y,2,2,gold);
      }
      for(const dx of [-15,0,15])line(272,49,272+dx,76,brown,2);
      line(258,55,291,36,ink,6);line(259,55,291,36,cream,3);line(285,36,292,47,ink,3);
      box(304,53,11,21,tan,brown,sand);e(309,49,9,8,moss);e(306,47,5,5,green);
    }else{
      // The view across the water stays put as the weather changes.
      box(233,10,83,49,brown,ink,sand);r(236,13,77,43,t.night?blue:'#abc5d3');
      a.f([[236,41],[260,19],[287,41]],slate);
      a.f([[247,30],[260,19],[274,30],[261,26],[255,29]],snow);
      r(236,40,77,14,teal);r(245,48,21,1,mint);r(284,45,19,2,sky);
      r(272,12,3,45,brown);r(235,36,80,3,brown);box(230,55,89,6,sand,brown,cream);
      box(292,48,13,11,cream,brown);box(276,47,13,12,red,brown);box(255,48,13,11,mint,brown);
    }
    // Kitchen, tea and a little strip of light under the stove.
    box(19,129,46,50,tan,brown,cream);
    box(21,135,42,40,brown,ink,tan);r(41,137,2,37,cream);
    box(15,113,51,28,sand,ink,cream);
    for(const x of [28,53]){e(x,126,9,6,slate);e(x,126,6,4,ink);}
    e(29,118,9,7,teal);r(22,111,14,6,mint);r(25,109,9,2,teal);r(28,106,3,4,ink);
    line(22,118,15,112,teal,3);line(37,113,40,118,teal,3);
    if(ny||uni)a.rug(100,100,129,57,[ny?brown:pine,cover,ny?'#ffcb92':'#99dbc1']);
    else{
      e(161,129,65,33,ink);e(161,129,63,32,cover);
      e(161,129,58,29,cream);e(161,129,56,28,la?tan:mint);
      for(let i=0;i<12;i++)e(161+41*Math.sin(i*Math.PI/6),129+20*Math.cos(i*Math.PI/6),6,3,cover);
      e(161,129,31,16,cover);e(161,129,26,12,la?gold:blue);
      e(161,129,18,9,cream);e(161,129,14,7,cover);
    }
    for(let i=0;i<2;i++){box(185+22*i,20,18,21,cream,brown);r(188+i*22,24,12,12,i?mint:blue);e(194+i*22,30,3,4,tan);}
    // The postcard tin slips down behind the couch.
    box(261,83,53,84,cover,ink,sand);
    for(let i=0;i<3;i++){
      box(263,84+i*27,38,27,colors[0],ink,cream);box(299,84+i*27,13,27,cover,brown,sand);
    }
    for(const y of [79,161])box(258,y,58,10,cover,ink,cream);
    for(const y of [90,138]){
      box(279,y,17,17,snow,brown);
      a.f([[287,y+3],[293,y+8],[287,y+14],[281,y+8]],cover);
    }
    if(uni||la){
      box(260,111,44,24,la?teal:'#cb5082',ink,cream);
      for(let i=0;i<5;i++)r(261,113+i*5,42,1,i%2?cream:gold);
      for(let i=0;i<6;i++)r(259,112+i*4,4,1,cream);
    }
    const ramya=ny&&FarmFamilyHistory.people(id,t).find(p=>p.historyId==='ramya');
    if(ramya){
      box(114,44,51,36,sand,brown,cream);box(118,49,42,24,snow,brown);
      r(120,52,12,17,cream);box(133,50,23,22,pink,brown);
      for(let x=116;x<165;x+=6)r(x,66,2,15,tan);
      box(112,65,55,4,gold,brown);r(139,27,1,24,brown);e(139,47,4,3,gold);
      if(ramya.age===0){
        // Leave a little blanket under the swaddled baby on the rug.
        box(121,104,28,18,cream,brown,snow);
        for(const x of [123,144])for(let y=106;y<121;y+=4)r(x,y,3,2,pink);
      }
    }else if(la){
      // Half-packed crate, a strip of packing tape and a route in blue.
      box(112,13,56,34,sand,brown,cream);r(114,15,51,29,sky);
      a.f([[118,15],[165,15],[165,44],[151,44],[148,35],[142,32],[136,32],[130,22]],cream);
      for(const [x,y] of [[150,38],[147,32],[141,30],[136,27],[132,23],[128,19]])e(x,y,2,2,red);
      box(117,54,47,25,tan,brown,sand);r(137,55,6,23,cream);
      box(110,51,26,7,sand,brown);box(145,51,24,7,sand,brown);
      box(124,61,33,12,cream,brown);a.text(141,65,'UCSB',blue);
    }else if(uni){
      box(116,52,45,28,teal,brown,cream);r(123,61,31,2,sky);r(134,46,12,6,brown);r(137,48,6,4,cream);
      a.books(127,53,5);
    }else{
      a.table(140,73,43);a.flowers(126,39,8);box(133,37,13,10,mint,blue);
    }
    const snowy=uni&&(t.month===11||t.month<3);
    if(snowy)r(19,52,77,3,snow);
    box(94,180,40,16,brown,ink);r(96,182,36,12,cover);
    for(let x=99;x<133;x+=6)r(x,184,2,7,tan);
    sign(146,210,uni?'CAMPUS':la?'GRIFFITH':ny?'STREET':'PIKE PLACE',teal);
    sign(238,184,'JUNCTION',blue);
    m.door('street',uni?'waterloo-campus':id.replace('-home','-street'),uni?'To campus':'Down to the street',146,219,'down',72,23);
    m.door('exit','crossroads','Back to the crossroads',238,193,'right',61,26);
    m.prop(ny?'parentsPC':uni?'notebook':la?'chart':'remote',ny?'The desk by the window':uni?'A computer science notebook':la?'A star chart':'Remote desk · Seattle',55,97,76,65);
    m.prop(ny?'crib':uni?'suitcase':la?'north':'vase',ny?'By the wall':uni?'A suitcase':la?'A box for Santa Barbara':'A blue vase',140,86,50,59);
    m.prop('chai','A pot of tea',74,151,63,64,12);
    m.prop('sofa','The family sofa',248,138,76,71,257);
    m.block('desk',15,63,80,27);m.block('wall',113,60,53,18);
    m.block('kitchen',16,123,50,54);m.block('couch',258,81,57,88);
  }
  function movement(id,t,clock,p,d){
    const {rect:r,ellipse:e,poly:f}=p;
    if(id.endsWith('-river')){
      const x=Math.floor((clock*12)%474)-54;
      for(let j=0;j<20;j++)r((clock*4+n(j,118))%400,107+n(j,112)%23,6+j%7,1,'#e4ecbd89');
      f([[x,118],[x+53,118],[x+46,125],[x+7,125]],ink);
      r(x,119,51,2,red);r(x+7,108,36,10,cream);
      for(let i=0;i<6;i++)r(x+8+6*i,110,4,5,t.night?gold:blue);
      r(x+4,106,40,2,teal);r(x-9,124,52,1,cream);
      if(id==='london-river'){
        for(let i=0;i<16;i++){
          const ang=clock*.093+i*Math.PI/8;
          const u=82+44*Math.sin(ang),v=50+44*Math.cos(ang);
          e(u,v,4,3,blue);e(u,v,3,2,t.night?pink:sky);r(u-1,v-1,2,1,cream);
        }
      }
    }
    if(id==='paris-street'&&t.night){
      for(let i=0;i<16;i++){
        const v=n(i,Math.floor(clock*3))%92;
        r(94+(i%2?-1:1)*Math.round(48*(v/117)**2),v+15,2,2,gold);
      }
    }
    if(id==='waterloo-campus'){
      const x=70+Math.floor((78*Math.sin(clock*.19))),dir=Math.cos(clock*.19)>0?1:-1;
      for(let i=0;i<3;i++){
        const u=x+i*19+34,y=187+i*5+Math.round(Math.sin(clock*4+i));
        e(u,y+5,8,2,shadow);e(u,y,7,4,ink);e(u,y+2,6,2,cream);e(u,y-1,6,2,brown);
        r(u+4*dir,y-8,3,9,ink);e(u+6*dir,y-9,3,3,ink);r(u+7*dir,y-9,3,1,gold);r(u+4*dir,y-8,2,1,cream);
      }
    }
    if(id==='losangeles-street'&&!t.night){
      const x=63+43*Math.cos(clock*.6),y=21+6*Math.sin(clock*.6);
      f([[x-7,y-3],[x,y],[x+6,y-3],[x+2,y+1],[x,y+3],[x-2,y+1]],ink);
    }
    if(id==='newyork-street'){
      for(let i=0;i<6;i++){
        const y=(clock*8+i*4)%22;
        e(296+Math.sin(y*.23)*3,129-y,7-y*.18,2,'#ffffff35');
      }
    }
    if(id.endsWith('-home')){
      for(let i=0;i<4;i++)r(15+2*Math.sin(4*clock+i),109-((clock*8+i*3)%13),2,2,'#fff6dddd');
      if(id==='seattle-home'&&FarmClimate.local('seattle',t).kind==='rain'){
        for(let i=0;i<15;i++){
          const x=238+n(i,38)%73,y=15+n(i,47)%28;
          if((x<272||x>274)&&(y<32||y>38))r(x,y,1,5,'#ffffffaa');
        }
      }
      if(id==='seattle-home'&&FarmLife.get('abroadFlowers',false)==='home'){
        for(let i=0;i<6;i++)e(125+i*5,34+n(i,5)%5,3,3,i%2?pink:gold);
      }
    }
  }
  const makers={'newyork-street':newyork,'losangeles-street':losangeles,'waterloo-campus':waterloo,'seattle-street':seattle,
    'london-street':london,'paris-street':paris};
  function map(id,t){
    const inside=id.endsWith('-home'),water=id.endsWith('-river'),w=inside?332:400,h=inside?238:264;
    const a=FarmPlacesArt.kit(Object.assign(document.createElement('canvas'),{width:w,height:h}));
    const targets=[],blocks=[],seats=[],top=inside?66:water?151:133;
    const m={
      block:(key,x,y,w,h)=>blocks.push({key,x,y,w,h}),
      prop(key,label,x,y,w,h,left=x-w/2){
        targets.push({kind:'look',label,id:key,abroad:id,x,y,hitbox:{x:left,y:y-h-3,w,h}});
      },
      door(id,to,label,x,y,dir,w,h){
        const dx=dir==='right'?-1:0,dy=dir==='up'?1:dir==='down'?-1:0;
        targets.push({kind:'portal',label,id,to,x,y,dir,arrival:{x:x+22*dx,y:y+22*dy},
          hitbox:{x:x-w/2,y:y-(dy===1?h:Math.floor(h/2)),w,h}});
      }
    };
    if(inside){
      home(a,t,m,id);
      const arrival={x:179,y:190};
      for(const door of targets)if(door.kind==='portal')door.arrival=arrival;
      const positions={
        'newyork-home':[[110,110],[181,100],[135,118]],
        'waterloo-home':[[102,134],[177,99]],
        'losangeles-home':[[160,129]],
        'seattle-home':[[103,132],[219,141],[161,109]]
      };
      for(const [x,y] of positions[id])seats.push({x,y,fixed:true});
    }else{
      if(water)river(a,t,m,id==='london-river');else makers[id](a,t,m);
      // On phones the inventory covers the bottom right of the street.
      // Plant the junction marker on the near curb, left of the crossing.
      a.sign(150,214,'JUNCTION',teal);m.door('exit','crossroads','To the crossroads',156,224,'down',66,28);
      targets.at(-1).arrival={x:200,y:220};
      for(const x of [47,352])a.flowers(x,226,7);
      seats.push({x:154,y:182,path:[{x:154,y:182},{x:228,y:182},{x:125,y:194}]},
        {x:282,y:184,fixed:true},{x:93,y:177,fixed:true});
    }
    if(t.night)a.r(0,0,w,h,inside?'#3d21461b':'#25175332');
    return {w,h,targets,blocks,seats,spots:{},bounds:{x:10,y:top,w:w-20,h:h-top-9},
      spawn:targets.find(q=>q.id==='exit').arrival,paint(d,p,clock,now=t){
        d.drawImage(a.d.canvas,0,0);movement(id,now,clock,p,d);
      }};
  }
  return {map};
})();
