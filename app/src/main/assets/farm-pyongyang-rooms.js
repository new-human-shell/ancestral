/* The study and the hotel share a brass threshold. Small lettering is set
   directly on the tile grid so the baked rooms can load before the fonts. */
'use strict';
window.FarmPyongyangRooms=(()=>{
  const ink='#2d2135',shadow='#28163450',wood='#704039',walnut='#9c523b',ochre='#c07942',
    gold='#e5ae5c',light='#ffe295',cream='#fff4d2',wine='#7c233b',red='#b53140',
    coral='#e75845',blue='#305668',jade='#247279',mint='#73b0a1',plum='#4a2b3a';
  function trim({r,box},study){
    r(0,0,300,220,ink);
    const base=study?wood:blue,wall=study?'#8c4938':'#e9b577';
    r(9,6,282,70,wall);
    for(let x=10;x<290;x+=14){
      box(x,10,14,58,wall,study?wood:'#d79864',study?ochre:light);
      r(x+2,12,1,52,study?'#a45a42':'#f6c988');
    }
    for(const x of [2,291])box(x,4,7,212,base,ink,ochre);
    for(const y of [4,69,210]){
      box(5,y,290,7,base,ink,gold);
      r(8,y+4,284,1,study?walnut:jade);
    }
    if(study){
      r(9,76,282,134,'#8a4337');
      r(9,209,282,1,walnut);
      for(let y=76;y<209;y+=7)for(let x=9;x<291;x+=24){
        const v=FarmArt.noise(x,y),w=Math.min(23,291-x);
        r(x,y,w,6,['#a7583e','#b86140','#b25b43','#bf6c48'][v%4]);
        r(x,y,w,1,'#d47d4d');r(x+1,y+2+v%3,Math.min(w-1,4+v%8),1,'#ffb66054');
      }
    }else{
      for(let x=9;x<291;x+=16)for(let y=76;y<210;y+=12){
        const w=Math.min(16,291-x),h=Math.min(12,210-y);
        const col=['#b5a69c','#ccb79f','#d8bf9f'][FarmArt.noise(x,y)%3];
        box(x,y,w,h,col,'#ac9487','#eee1bf');
        r(x+2,y+2,Math.min(6,w-2),1,'#f1e5c46e');
      }
    }
    r(9,76,282,5,shadow);r(9,76,3,134,shadow);r(288,76,3,134,shadow);
  }
  function diamond({f},x,y,s,c){f([[x-s,y],[x,y-s],[x+s,y],[x,y+s]],c);}
  function rosette(a,x,y,s){
    for(const side of [-1,1])for(const tilt of [-1,1]){
      diamond(a,x+side*s,y+tilt*s,s,coral);
      diamond(a,x+side*s,y+tilt*s,s-2,gold);
    }
    for(const [size,c] of [[2*s-1,wine],[s+1,light],[s,blue],[s-2,mint]])diamond(a,x,y,size,c);
  }
  function rug(a,study){
    const {box,r}=a,x=study?92:107,y=study?80:76,w=300-2*x,h=study?106:135;
    for(let i=0;i<w;i+=3)r(x+i,y,1,h+3,gold);
    box(x,y,w,h,wine,ink,gold);box(x+2,y+2,w-4,h-5,red,gold);
    box(x+7,y+5,w-14,h-11,wine,ochre);
    box(x+10,y+8,w-20,h-17,study?red:'#aa2e40',gold);
    for(let j=y+9;j<y+h-9;j+=8)for(const i of [x+5,295-x])diamond(a,i,j,2,light);
    for(let j=y+17;j<y+h-12;j+=9)for(let i=x+18;i<282-x;i+=9)diamond(a,i,j,1,'#dc4a46');
    if(study){
      for(const i of [113,187])rosette(a,i,166,4);
      for(const [s,c] of [[31,wine],[29,gold],[27,red],[25,wine],[21,blue],[19,jade]])diamond(a,150,142,s,c);
      rosette(a,150,142,9);
    }else{
      for(const j of [102,143,184]){
        for(const [s,c] of [[22,wine],[20,gold],[18,red],[15,wine]])diamond(a,150,j,s,c);
        rosette(a,150,j,6);
      }
      for(const j of [122,163])for(const i of [130,170])rosette(a,i,j,4);
    }
    box(132,194,36,26,ink,wood,gold);
    for(let j=210;j<220;j+=4)r(133,j,34,2,ochre);
    a.f([[145,199],[155,199],[150,204]],light);
  }
  function bookcase({r,box},x,tablet){
    box(x,9,66,70,wood,ink,gold);
    for(const y of [12,27,42]){
      r(x+4,y,58,14,ink);r(x+3,y+14,60,1,ochre);
      for(let i=x+5;i<x+59;){
        const v=FarmArt.noise(i,y),h=8+v%5,w=2+v%3;
        const c=[red,ochre,wine,jade,blue,'#a95a40','#d8984a'][v%7];
        r(i,y+14-h,w,h,c);r(i,y+15-h,w,1,gold);r(i,y+12,w,1,'#eeb86880');
        r(i,y+14-h,1,h,'#170d2970');i+=w;
      }
    }
    for(const i of [x+4,x+34]){
      box(i,59,28,17,walnut,plum,ochre);box(i+3,62,22,11,wood,ochre);
      r(i+12,65,4,2,gold);
    }
    for(const i of [x+1,x+62]){
      r(i,11,2,65,walnut);r(i,12,1,64,ochre);r(i,61,2,2,gold);
    }
    if(tablet){
      // A violet house icon peeks out from behind a stack of hardbacks.
      box(50,43,16,13,'#7b42b2','#231d39','#ba78f1');
      for(let i=0;i<4;i++)r(58-i,45+i,2*i+1,1,'#f0d0ff');
      r(55,49,7,4,'#e4b4ff');r(57,50,3,3,'#8f45cc');
      for(let j=0;j<3;j++){
        r(44+j%2,50+j*2,10-j,2,[wood,jade,red][j]);r(46,50+j*2,6-j,1,light);
      }
    }
  }
  function sconce(a,x){
    const {r,box,e,f}=a;
    e(x,33,9,16,'#ffce5e30');e(x,33,7,10,'#ffd04460');
    box(x-2,28,5,19,ochre,plum,gold);
    f([[x-3,23],[x+4,23],[x+6,36],[x-5,36]],gold);
    r(x-3,24,7,10,light);r(x-1,24,3,10,cream);r(x,37,1,8,gold);r(x-1,47,3,3,gold);
  }
  function mountains({r,box,f,e,line}){
    box(109,12,82,43,plum,ink,gold);box(112,15,76,37,'#7fd2cf',gold,light);
    e(129,26,6,6,cream);
    for(const x of [116,139,167])r(x,23+x%7,11,1,'#fff5d5aa');
    f([[113,41],[124,34],[132,37],[153,19],[165,29],[172,25],[187,40],[187,51],[113,51]],blue);
    f([[129,42],[153,19],[165,29],[172,25],[181,35],[171,31],[167,32],[158,27],[157,31],[150,25],[139,37],[138,34]],cream);
    f([[113,34],[130,39],[142,36],[154,41],[169,35],[187,33],[187,51],[113,51]],jade);
    e(150,43,24,3,mint);r(141,43,7,1,cream);
    for(const x of [116,119,121,181,184])line(x,49,x,40+x%5,blue,2);
  }
  function desk({r,box,e}){
    // Empty leather chair. The visiting scene supplies its occupant.
    box(138,64,25,31,wine,ink,gold);box(141,67,19,19,red,ochre);
    for(let i=144;i<159;i+=5)for(let j=70;j<83;j+=5)r(i,j,1,1,gold);
    for(const i of [136,160])box(i,80,5,13,wood,ink,gold);
    r(114,108,78,12,shadow);
    box(114,93,73,23,wood,ink,gold);
    for(const i of [116,169])for(let j=100;j<115;j+=5){
      box(i,j,16,5,walnut,plum,ochre);r(i+6,j+2,4,1,gold);
    }
    box(133,100,35,14,walnut,ochre);box(135,102,31,10,wood,plum,ochre);
    box(111,89,79,11,walnut,ink,gold);r(113,97,75,1,ochre);
    box(134,90,33,7,jade,ink,mint);r(142,91,16,4,cream);r(146,93,7,1,'#a98861');
    r(158,94,6,1,ink);r(162,94,1,1,gold);
    box(168,89,11,6,plum,ink);r(168,87,10,2,ink);r(171,91,5,2,gold);
    e(123,93,5,1,plum);r(122,82,2,11,gold);
    box(116,79,15,7,jade,ink,mint);r(118,85,11,1,light);
  }
  function piano({r,f,box,line,e}){
    e(240,143,33,9,shadow);
    for(const i of [213,259]){
      box(i,129,6,20,plum,ink);r(i+1,146,4,2,gold);r(i+1,134,1,11,'#615173');
    }
    f([[210,134],[210,97],[219,89],[233,85],[244,87],[251,96],[251,106],[255,112],[269,119],[269,135]],'#201d32');
    f([[213,119],[213,99],[221,91],[234,88],[242,90],[247,96],[248,109],[255,116],[262,119]],'#c78043');
    for(let x=216;x<245;x+=3)line(x,96+Math.abs(234-x)/4,x+1,119,light);
    f([[209,120],[209,93],[217,83],[230,77],[241,78],[247,83],[246,90],[236,96],[229,110]],ink);
    f([[211,113],[211,93],[218,85],[230,79],[240,80],[244,84],[244,89],[231,97],[227,107]],'#3e3858');
    line(212,92,229,80,'#766389');line(213,96,225,88,'#544d70');
    line(229,109,229,120,light,2);
    box(212,119,55,6,plum,ink,gold);r(214,125,51,6,cream);
    for(let i=0;i<25;i++){
      r(215+i*2,125,1,6,'#c5b4a8');if(![2,6].includes(i%7))r(215+i*2,125,1,4,ink);
    }
    box(231,109,18,12,cream,ink);r(240,110,1,10,gold);
    for(let y=112;y<120;y+=3)for(const x of [233,242])r(x,y,5,1,'#9a7769');
    for(const i of [228,247])r(i,147,4,9,ink);
    box(226,140,27,11,wine,ink,coral);r(228,148,23,2,plum);
    for(let x=230;x<251;x+=4)r(x,144,1,1,ochre);
  }
  function home(a,day){
    trim(a,true);rug(a,true);
    bookcase(a,23,day>=20130613);bookcase(a,211,false);mountains(a);
    sconce(a,99);sconce(a,201);desk(a);piano(a);
    // A low turntable and the row of record sleeves beside it.
    const {box,e,r,line}=a;
    box(17,88,30,35,wood,ink,gold);
    for(let i=19;i<45;i+=3)r(i,103,2,17,[wine,gold,mint,ochre,red][i%5]);
    box(16,85,32,16,walnut,ink,gold);e(29,93,10,5,ink);
    e(29,93,7,4,'#48405d');e(29,93,5,3,ink);e(29,93,3,2,red);r(29,93,1,1,cream);
    line(42,88,38,96,cream);r(41,88,3,2,plum);r(36,95,3,2,gold);
  }
  function vista({r,box,f,e},x,pyramid,day){
    box(x-3,11,95,57,wood,plum,gold);
    r(x,14,89,50,'#83c9df');r(x,24,89,13,'#a3d9dd');r(x,33,89,7,'#ffda9a');
    if(pyramid)e(x+24,28,6,6,'#fff7cc');
    for(const j of [21,28,30])r(x+j*9%72,j,15,1,'#ffefcf');
    f([[x,39],[x+17,30],[x+32,38],[x+49,31],[x+55,33],[x+71,27],[x+89,33],[x+89,47],[x,47]],'#6a999c');
    for(let i=x;i<x+85;i+=5){
      const v=FarmArt.noise(x,i),h=5+v%10;
      r(i,49-h,6,h,[blue,'#546c89','#64929b'][v%3]);
      for(let j=51-h;j<48;j+=3)r(i+1,j,3,1,v%2?mint:gold);
    }
    const m=x+45;
    if(pyramid&&day>=19870828){
      f([[m-12,48],[m-1,23],[m+2,23],[m+12,48]],blue);
      f([[m-10,48],[m,24],[m+1,48]],'#9ecad6');
      r(m-1,21,3,4,blue);r(m,19,1,2,ink);
      for(let i=27;i<48;i+=3)r(m-1,i,4,1,'#6295b3');
    }else if(!pyramid&&day>=19820415){
      r(m-3,26,7,23,blue);r(m-2,26,4,23,'#ffe5ad');r(m-5,45,11,4,cream);
      f([[m-4,25],[m+1,16],[m+1,20],[m+4,18],[m+3,25]],red);
      r(m-1,22,2,3,coral);
    }
    r(x,48,89,16,'#4799ac');r(x,48,89,2,blue);r(x,59,89,5,'#398696');
    for(let i=0;i<38;i++)r(x+FarmArt.noise(i,x)%81,51+FarmArt.noise(x,i)%12,3+i%5,1,i%4?mint:'#bce0c7');
    r(x+18,54,11,2,cream);r(x+16,56,16,1,ink);r(x+20,52,3,2,red);
    for(const i of [x+27,x+60])box(i,13,3,52,ochre,wood);
    r(x,31,89,2,wood);r(x,31,89,1,gold);
    for(const i of [x-4,x+83]){
      r(i,10,10,57,wine);r(i+2,11,3,56,red);r(i+6,11,2,56,coral);
      r(i,46,10,3,gold);r(i+2,48,2,6,light);
    }
    box(x-5,9,99,5,wine,ink,gold);box(x-5,64,99,5,walnut,plum,light);
  }
  function poster({box,r,f,e}){
    // Screen-printed mountain, sunburst, streaming red pennants and 더 높이!
    r(125,15,55,55,shadow);box(123,12,55,55,cream,wine,gold);
    r(126,15,49,49,'#da5630');
    for(const x of [126,137,149,161,173])f([[150,40],[x,15],[Math.min(x+6,175),15]],gold);
    e(150,36,12,11,light);
    f([[126,45],[126,36],[134,31],[138,32],[153,21],[163,34],[170,31],[175,36],[175,50],[126,50]],blue);
    f([[132,40],[153,21],[163,34],[154,29],[154,32],[148,29],[138,39],[139,36]],cream);
    f([[126,39],[138,34],[149,34],[157,33],[175,23],[175,29],[161,38],[141,42],[126,49]],wine);
    f([[126,39],[137,34],[149,34],[157,33],[175,23],[164,33],[152,38],[141,38],[126,46]],'#eb2e2a');
    r(126,47,49,17,'#b62331');r(126,48,49,1,gold);
    // 더
    r(131,52,6,1,cream);r(131,52,1,9,cream);r(131,60,6,1,cream);
    r(139,51,1,11,cream);r(136,55,3,1,cream);
    // 높
    r(144,51,1,3,cream);r(144,53,7,1,cream);r(147,54,1,2,cream);r(143,56,9,1,cream);
    for(const y of [58,61])r(144,y,7,1,cream);
    for(const x of [145,149])r(x,59,1,2,cream);
    // 이!
    for(const y of [52,60])r(156,y,4,1,cream);
    for(const x of [155,160])r(x,53,1,7,cream);
    r(163,51,1,11,cream);r(167,51,2,7,light);r(167,60,2,2,light);
  }
  function hotel(a,day,taken=false){
    trim(a,false);rug(a,false);vista(a,20,true,day);vista(a,191,false,day);
    if(!taken)poster(a);
    else{
      a.r(123,12,55,55,'#f6ca8d');
      for(const x of [124,176])for(const y of [13,65])a.r(x,y,1,1,wood);
    }
    // Two brass luggage carts parked flush with the side walls.
    for(const x of [14,261]){
      const {r,box,e}=a;
      e(x+12,144,13,3,shadow);e(x+12,111,11,10,wood);e(x+12,111,10,9,gold);e(x+12,111,8,7,'#ceb79e');
      for(const i of [x+1,x+21]){
        r(i,110,3,30,wood);r(i+1,110,1,30,light);e(i+1,143,2,2,ink);
      }
      box(x,137,25,5,wine,wood,gold);box(x+3,124,19,13,walnut,plum,ochre);
      for(const i of [x+6,x+17])r(i,125,2,11,gold);
      box(x+6,115,14,9,jade,ink,mint);r(x+10,113,6,2,blue);
    }
  }
  return {home,hotel};
})();
