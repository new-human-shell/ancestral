/* Over the garage. The landing looks straight at the two low white
   shelves. Follow the sloping ceiling clockwise past the dormer to the
   television and the two tall game shelves either side of the window. */
'use strict';
window.FarmWilmingtonLoft=(a,berth)=>{
  const {w,h,time,canvas,r,e,f,block,front,area,look,frame,box,noise,portal,spot,motion}=a;
  const {line,text}=FarmPlacesArt.kit(canvas);
  const ink='#392634',dark='#201e2d',cream='#fff5d8',ivory='#efdfbd',oak='#a65d32',
    gold='#ffcc63',rust='#884331',navy='#223457',blue='#4571a1',sky='#7bc9e3',
    red='#ba3841',green='#358869',shade='#502b4836',white='#fffbed';
  const colors=[cream,navy,'#d65641',gold,blue,'#ec9856',green,'#8a4772',ivory,red];
  function detail(id,x,y,label,l,t,width,height){
    look('scar-'+id,x,y,label,'',box(l,t,width,height));
  }
  function round(x,y,width,height,col){
    r(x+2,y,width-4,height,col);r(x,y+2,width,height-4,col);r(x+1,y+1,width-2,height-2,col);
  }
  function shadow(x,y,width){
    r(x+2,y-5,width,7,shade);r(x+6,y-2,width-2,6,shade);r(x+2,y-2,width-4,3,'#46233e4c');
  }
  function shell(){
    // Dotted paper under the eaves, a pale carpet with a short nap.
    r(8,7,w-16,45,'#f6e3c7');
    for(const side of [8,w-8]){
      const d=side===8?1:-1;
      f([[side,7],[side+d*98,7],[side+d*67,32],[side,32]],'#e2c6ae');
      line(side+d*97,7,side+d*66,32,'#ba947c');
      r(side+(d<0?-66:0),32,66,1,cream);
    }
    for(let y=10;y<48;y+=6)for(let x=10+y%4*2;x<w-9;x+=7)r(x,y,1,1,'#9f705e74');
    r(8,46,w-16,5,'#be977d');r(8,47,w-16,2,cream);
    r(8,51,w-16,h-63,'#e6cba9');
    for(let i=0;i<2600;i++){
      const x=9+noise(i,1)%(w-20),y=52+noise(i,3)%(h-65);
      r(x,y,1+i%3,1,i%2?'#fbe7c661':'#ad765329');
    }
    for(const n of [1,3,6,9]){
      r(8,51,n,h-63,'#5f364316');r(w-8-n,51,n,h-63,'#5f364316');
      r(8,h-12-n,w-16,n,'#5f364316');
    }
    r(8,51,w-16,7,shade);block('eaves',8,36,w-16,25);
    if(!time.night){
      f([[123,48],[157,48],[213,212],[139,212]],'#ffefb62d');
      for(let i=0;i<8;i++)r(130+i*2,63+i*7,30+i*2,3,'#fff7b64d');
    }
  }
  function shelf(x,y,width,height){
    shadow(x,y+height,width);
    frame(x,y,width,height,'#d0b699','#795451');
    frame(x+2,y+2,width-4,height-4,'#68464a','#a47d65');
    r(x+1,y+1,width-2,2,white);r(x+1,y+2,1,height-3,cream);
    r(x+2,y+height-3,width-4,2,ivory);
  }
  function spines(x,y,width,high,palette=colors){
    for(let i=x;i<x+width-1;){
      const n=noise(i,y),t=high-n%3,b=Math.min(2+n%4,width+x-i);
      r(i,y-t,b-1,t,palette[n%palette.length]);r(i,y-t,b-1,1,'#fdf3e299');
      r(i,y-3,b-1,1,n%2?'#4a304a69':'#fbebd8bd');i+=b;
    }
  }
  function teddy(x,y,fleece,muzzle){
    for(const d of [-4,4]){
      e(x+d,y-11,2,2,ink);e(x+d,y-11,1,1,muzzle);
      e(x+d,y-4,2,4,ink);e(x+d,y-4,1,3,fleece);
    }
    e(x,y-5,4,5,ink);e(x,y-5,3,4,fleece);e(x,y-3,2,2,muzzle);
    e(x,y-9,5,4,ink);e(x,y-9,4,3,fleece);e(x,y-8,2,1,muzzle);
    for(const d of [-3,3]){
      e(x+d,y,2,1,ink);e(x+d,y-1,2,1,fleece);r(x+d*.67,y-10,1,1,ink);
    }
    r(x,y-9,1,1,ink);
  }
  function bookWall(){
    // A sock monkey clock above the weathered sign and a small brass latch.
    e(40,15,5,5,oak);e(40,11,5,4,rust);
    for(const dx of [-5,5]){
      e(40+dx,11,2,2,rust);r(40+dx,15,2,4,oak);r(40+dx,18,2,2,ivory);
      r(40+dx*.4,10,1,1,ink);
    }
    e(40,12,3,1,cream);r(38,12,5,1,red);r(38,6,5,2,cream);r(39,5,2,2,red);
    e(40,17,2,2,ivory);
    motion.push(({rect},n)=>{
      const t=(time.minutes||0)*Math.PI/30;
      rect(40,17,1,1,ink);rect(40+Math.sin(t),17-Math.cos(t),1,1,ink);
      rect(40+Math.sin(n/10)*2,17-Math.cos(n/10)*2,1,1,ink);
    });
    frame(12,21,57,11,ink,'#694638');r(14,23,53,7,ivory);
    text(40,24,'HIT THE DECK',ink);
    shelf(11,33,60,28);shelf(71,33,45,28);
    for(const x of [11,71]){
      r(x+1,46,x===11?58:43,2,cream);r(x+2,48,x===11?56:41,1,'#4d3438');
    }
    spines(14,46,54,10);spines(14,58,54,9);
    frame(35,30,13,5,rust);r(36,31,11,1,oak);r(40,32,3,2,gold);
    frame(57,30,4,4,'#86c3bb');r(61,31,4,3,red);
    // Low toy shelves. A line of stuffed animals, tubes, storybooks and a bus.
    f([[88,9],[106,9],[106,23],[97,29],[88,23]],navy);
    r(89,10,17,11,red);e(97,17,5,5,white);r(95,14,2,5,red);r(98,15,2,5,red);
    teddy(80,32,'#363442','#9a7757');teddy(91,32,'#cab99f',cream);
    for(const x of [98,102]){e(x,21,1,5,'#ad7758');r(x,18,1,6,ivory);}
    e(100,29,4,4,blue);e(100,24,4,3,ivory);r(98,23,1,1,ink);r(101,23,1,1,ink);
    r(106,19,4,13,gold);e(108,19,3,3,oak);r(107,19,5,2,gold);
    for(let i=0;i<3;i++)r(106+i%2,23+3*i,2,2,rust);
    for(let j=0;j<3;j++){r(75,37+j*3,7,3,red);r(76,37+j*3,5,1,'#f89566');}
    for(let i=0;i<7;i++)r(85+i*3,42-i%3*2,4,3,colors[(i+2)%10]);
    r(75,50,7,8,blue);r(75,51,7,2,gold);r(76,55,2,3,red);
    frame(86,51,13,6,gold);r(88,52,7,2,sky);e(89,57,1,1,dark);e(96,57,1,1,dark);
    spines(102,58,11,9);
    detail('books',36,68,'Hit the Deck',10,5,60,56);
    detail('toys',98,66,'Toy shelves',71,8,45,53);
  }
  function dormer(){
    area('Reading nook',116,4,54,75);
    frame(117,6,52,56,'#a38172','#866659');
    frame(121,9,44,42,cream);frame(125,11,36,38,time.night?navy:sky);
    e(143,14,13,6,time.night?'#3c4673':'#a6dded');
    for(const x of [134,143,152])line(143,18,x,10,ivory);
    r(124,18,38,2,cream);
    r(126,38,34,10,time.night?'#283546':'#85a866');
    f([[142,32],[145,32],[154,47],[133,47]],time.night?'#69708b':'#bcb6a4');
    for(let i=0;i<7;i++)r(124,21+i*4,39,1,'#987053');
    for(const x of [119,157]){
      r(x,9,10,42,dark);r(x+2,9,4,41,navy);r(x+6,10,2,40,'#374669');
    }
    frame(119,49,48,12,'#8dacc0');
    for(let x=122;x<165;x+=8){r(x,52,5,2,green);r(x+2,55,3,2,ivory);r(x+1,55,2,1,rust);}
    r(120,58,46,2,cream);
    for(const x of [152,163]){r(x,34,2,28,dark);r(x+1,41,1,13,'#b4bbc2');r(x-2,61,6,2,dark);}
    r(152,34,12,2,dark);r(152,43,12,1,dark);
    detail('window',153,71,'Dormer window',117,7,52,42);
    look('wilm-nook',128,70,'Reading nook','Through the glass you can see the driveway. From here you know who’s coming home before anyone downstairs does.',box(119,49,48,13));
  }
  function tvStand(){
    // Honey pine media cabinet. VHS on the left, grey cartridges on the
    // right, TV and console in the middle, black PS2 case one shelf down.
    shadow(171,62,64);
    frame(171,12,63,50,oak);r(172,13,61,2,'#efb663');
    for(const x of [173,221]){
      r(x,16,11,44,ink);
      for(let row=0;row<5;row++){
        const y=24+row*9;
        if(x===221&&(row===2||row===3)){
          for(let i=0;i<5;i++)r(x+1+i*2,y-7,1,7,'#bac3c7');
        }else spines(x+1,y,10,7,[cream,red,navy,ivory,dark]);
        r(x,y,11,1,'#f8b867');
      }
    }
    r(186,15,33,45,'#663a33');
    for(const y of [34,44,53,60])r(185,y,35,2,'#e69848');
    frame(185,9,35,23,'#b3bfc3',ink);r(186,10,33,1,white);
    frame(188,11,29,18,dark,'#5d5f70');
    f([[189,12],[211,12],[197,28],[189,28]],'#2c3141');
    line(190,19,197,12,'#363d51');r(201,30,4,1,cream);r(214,30,1,1,red);
    r(199,32,8,2,'#b2a493');r(194,33,18,1,white);
    e(177,9,5,4,'#b57050');e(176,9,4,3,'#e7bd8a');r(174,6,6,2,rust);
    e(191,40,4,4,'#7eaaa9');r(189,39,4,4,red);r(188,42,7,1,cream);
    round(197,37,19,7,dark);r(202,36,8,2,dark);r(199,38,15,1,'#505262');
    for(let i=0;i<4;i++)e(201+i*4,41,1,1,'#a5abb8');
    r(205,39,2,1,green);r(209,36,9,2,ivory);
    frame(191,46,23,7,dark);for(let i=0;i<10;i++)r(193+i*2,47,1,4,i%3?cream:blue);
    r(187,55,13,5,ivory);r(189,57,8,1,blue);spines(203,60,15,5);
    detail('tv',204,71,'TV & games',170,5,65,58);
  }
  function stack(x,y,width,palette){
    for(let i=0;i<palette.length;i++){
      const a=x+i%2,b=width-i%3;
      y-=4;r(a,y,b,4,ink);r(a,y,b-1,3,palette[i]);
      r(a+1,y,b-3,1,'#fffffb46');r(a+2,y+1,b-7-i%3,1,'#fff4c29c');
      r(a+b-4,y+1,2,1,i%2?cream:navy);
    }
  }
  function gameWall(){
    for(const [x,side] of [[236,'left'],[330,'right']]){
      shelf(x,14,42,48);
      for(const y of [28,42,56])r(x+1,y,40,2,cream);
      detail(side+'-games',x+21,73,(side==='left'?'Left':'Right')+' game shelf',x,4,42,62);
    }
    // Differently shaped stacks, down to the wide Scrabble box underneath.
    stack(239,28,16,[cream,red]);stack(255,28,20,[navy,oak,red]);
    frame(240,31,9,11,'#52476c');e(244,37,3,3,ink);
    stack(250,42,25,[blue,cream,oak]);stack(239,56,17,[gold,navy,white]);
    stack(256,56,19,[red,blue,dark]);stack(243,64,31,[red,ivory]);
    r(241,8,20,6,blue);r(243,10,15,1,cream);e(267,10,4,4,'#aba8a1');e(267,10,2,2,ink);
    stack(333,28,15,[white,dark,green]);stack(348,28,21,[gold,ivory,navy]);
    stack(333,42,16,[gold,red,'#e06195']);stack(349,42,20,[red,green,ink]);
    stack(333,56,20,[cream,blue,dark]);stack(353,56,16,[navy,gold]);
    round(334,6,18,8,ink);round(335,7,16,6,'#d5aa73');r(337,8,11,2,red);
    e(358,10,6,4,dark);e(358,10,5,3,'#9c98a0');r(356,9,5,2,cream);
    // The second window is curtained. Its cedar chest serves as a third shelf.
    frame(279,8,50,41,dark);r(280,10,48,35,navy);
    for(let x=281;x<328;x+=6){r(x,10,2,34,'#324166');r(x+3,10,2,34,'#191e38');}
    r(303,10,1,32,time.night?'#57679c':'#fce5ac');
    shadow(280,62,49);frame(279,43,50,19,rust);
    frame(278,41,52,6,'#df8a42',rust);r(279,42,50,1,gold);
    r(281,48,46,10,oak);for(const y of [49,55])r(282,y,44,1,'#c27539');
    frame(301,46,6,5,gold);r(303,47,2,2,rust);
    stack(292,43,22,['#734783',gold,navy,blue]);r(282,39,9,5,red);
    frame(316,36,11,8,dark);r(318,37,7,2,green);
    frame(296,59,16,8,red);text(304,60,'UNO',gold);
    detail('chest',305,73,'Cedar chest',279,10,49,58);
  }
  function readingLamp(){
    frame(374,30,23,27,blue);f([[385,31],[385,52],[376,52]],cream);
    f([[386,32],[395,43],[391,51],[386,52]],navy);
    f([[386,32],[392,43],[390,50],[386,52]],green);
    r(378,52,16,2,ivory);
    e(397,60,10,3,shade);e(396,58,7,2,ink);e(396,57,6,1,'#79727c');
    r(395,28,3,30,'#6c6370');r(396,29,1,28,ivory);
    for(const [x,y,c] of [[380,15,'#16889e'],[392,13,'#a43d46'],[405,20,cream],[384,23,'#99b944'],[399,25,'#573658']]){
      line(396,31,x,y,ink,2);line(395,30,x,y,'#a69d94');
      e(x,y,5,4,dark);e(x,y,4,3,c);e(x+(x<395?-1:1),y+1,2,2,'#74615b');
      r(x-1,y,3,2,cream);r(x,y+2,1,1,gold);
      if(!time.bedtime&&time.night)e(x,y,8,7,'#ffcf7044');
    }
    detail('lamp',391,70,'Five shades & sailboat',373,7,38,55);
  }
  function barn(){
    shadow(62,94,30);frame(62,79,30,16,green);frame(63,78,28,15,red);
    for(const x of [64,77]){
      line(x,81,x+12,91,ivory);line(x+12,81,x,91,ivory);r(x,80,1,12,ivory);
      r(x+2,80,1,11,'#fff2ad2b');
    }
    frame(61,68,32,13,ivory);frame(69,71,16,8,red,rust);r(77,72,1,6,ink);
    frame(72,65,10,4,ivory,rust);r(74,66,6,2,'#e6cba9');r(73,68,8,1,ivory);
    r(74,86,5,1,white);r(76,87,1,2,white);
    frame(75,96,7,4,dark);r(76,97,1,1,white);r(79,98,2,1,white);
    detail('barn',76,104,'Fisher-Price barn',60,64,34,35);
  }
  function toys(){
    const brick=(x,y,c)=>{
      r(x+1,y+2,9,4,shade);r(x,y,9,5,ink);r(x,y,8,4,c);r(x,y+3,8,1,'#33143452');
      for(const dx of [1,5]){r(x+dx,y-1,2,2,c);r(x+dx,y-1,2,1,'#ffffff7a');}
    };
    // Little wheeled train beside the barn. No loose cartridge props.
    for(const [x,y,c] of [[85,123,blue],[93,123,green],[102,123,red],[88,119,gold],[88,115,blue],[99,119,gold],
      [111,131,red],[133,117,green],[141,143,gold],[121,138,blue],[86,153,gold],[131,158,red]])brick(x,y,c);
    for(const x of [88,97,106]){e(x,128,3,3,ink);e(x,128,2,2,gold);r(x,128,1,1,oak);}
    look('wilm-bricks',108,137,'LEGO bricks','The clear path through the bricks is exactly one little foot wide.',box(83,113,54,31));
    for(const [x,y,c] of [[98,157,red],[109,159,blue],[106,147,oak]]){
      frame(x,y,11,10,ivory,rust);r(x+3,y+3,5,4,c);r(x+2,y+2,2,2,c);r(x+7,y+2,2,2,c);
      r(x+4,y+4,1,1,white);r(x+7,y+4,1,1,white);
    }
    look('wilm-blocks',111,176,'Farm animal blocks','A cow under a pig under a chicken. The chicken has a very good view.',box(97,146,26,25));
    // Folded sleepwear on the black bench. Narrow stripes on the blanket.
    if(window.FarmMaterials?.prop('bench',178,139,{block:'bench',w:54,h:36,label:'Window bench'})!==false){
      shadow(152,136,54);frame(151,103,54,33,dark);
      r(152,104,52,17,'#383344');r(153,121,50,1,'#544553');
      block('bench',151,115,54,24);front(151,140,54,37);
    }
    for(let i=0;i<6;i++)r(154,123+i*2,16,1,i%2?'#c1bab2':'#8f8997');
    for(const [x,y,c] of [[155,107,cream],[171,110,'#c67b6f'],[185,106,navy],[190,112,ivory],[163,115,sky]]){
      round(x,y,11,6,c);r(x+3,y+1,6,1,'#fff3cf73');r(x+1,y+4,8,1,shade);
    }
    round(173,128,26,12,'#b59381');round(174,127,24,11,ivory);r(178,129,17,2,cream);
    detail('bench',177,148,'Clothes by the window',150,102,56,39);
    // Picture books lying askew at the end of the bench.
    f([[131,162],[140,148],[160,157],[151,171]],blue);
    f([[137,155],[154,149],[163,167],[145,173]],cream);
    f([[139,156],[153,151],[160,166],[146,171]],'#e59986');
    f([[141,157],[153,152],[158,165],[147,169]],'#9cb3d2');
    line(144,158,150,156,red);line(145,160,149,159,red);
    r(147,164,6,3,red);r(147,167,2,1,dark);r(152,166,2,1,dark);
    r(154,161,2,4,rust);r(154,165,3,1,gold);
    frame(161,140,13,18,'#675f9b');r(162,141,11,4,white);r(165,149,5,4,cream);
    detail('moon',150,181,'The Moon Came Too',132,150,30,23);
  }
  function landing(){
    // A short return wall above the open stairwell carries the surf print.
    frame(9,83,50,40,'#efdcc0','#af866b');r(10,84,48,2,cream);
    frame(11,85,46,21,sky,navy);r(12,86,44,7,'#aacdd8');r(12,99,44,6,blue);
    f([[12,100],[21,98],[33,89],[42,87],[56,87],[56,102],[43,101],[35,102]],navy);
    f([[14,100],[27,94],[40,91],[45,94],[41,99],[31,102]],blue);
    f([[13,101],[31,96],[38,95],[42,97],[37,101]],sky);
    for(let i=0;i<24;i++)r(19+i,98-Math.min(10,Math.round(i*.6))+i%2,2,1,cream);
    line(29,102,39,100,white);r(33,97,2,4,rust);r(34,96,1,2,ink);r(32,98,5,1,oak);
    detail('wave',66,109,'The wave',9,83,50,23);
    frame(16,106,34,16,cream,dark);text(33,107,'GHETTO',dark);text(33,115,'CHILD',dark);
    look('wilm-posters',67,126,'Ghetto Child','The skate poster hangs beneath the surfer. Jason could see it from his bed in high school.',box(15,106,35,16));
    block('print wall',9,112,50,10);front(9,122,50,39);
    // Looking down from the landing, the couch backs up to the white
    // spindles. The run descends east, towards the Santa Cruz roundel.
    frame(74,193,195,31,dark);
    for(let i=0;i<14;i++){
      const x=75+i*12;
      r(x,195,12,27,'#382b37');r(x,201,12,15,'#ae9185');
      r(x,201,9,15,ivory);r(x,201,2,15,cream);
      r(x,195,12,27,'rgba(26,17,44,'+(i*.047)+')');
    }
    frame(243,184,26,40,'#b49c8a');r(244,185,24,2,ivory);
    e(256,208,11,11,dark);e(256,208,10,10,ivory);e(256,208,9,9,dark);
    for(let i=0;i<3;i++)line(249+i*3,210+i*2,256+i*3,202+i*2,ivory);
    // White painted spindles and a continuous walnut rail at the open edge.
    for(let x=88;x<265;x+=7){
      r(x,180,3,16,'#927869');r(x,181,2,15,white);
      r(x-1,184,4,2,ivory);r(x-1,192,4,2,ivory);
    }
    frame(82,177,188,5,rust);r(83,178,186,1,'#e3a067');
    for(const x of [82,262]){
      frame(x,177,7,20,rust);r(x+1,178,2,17,oak);
      e(x+3,176,5,5,ink);e(x+3,175,4,4,rust);r(x+1,173,3,1,'#e3a067');
    }
    frame(82,202,14,13,navy);r(85,208,8,1,cream);
    for(let i=0;i<4;i++)r(92-i,208-i,1,1+i*2,cream);
    block('stairwell',74,194,195,30);front(74,224,195,54);
    portal('loft',69,207,'Kitchen stairs','parents','right',50,207,box(74,198,195,26));
    detail('down',172,184,'Looking downstairs',81,174,188,24);
  }
  function eaves(){
    frame(333,86,77,44,'#ecd6b8','#a78068');
    for(let y=88;y<128;y+=5)for(let x=335+y%3;x<409;x+=6)r(x,y,1,1,'#b49077');
    frame(341,108,26,22,ivory,'#bb977a');r(342,109,24,1,cream);e(363,119,1,1,rust);
    frame(373,109,18,17,white,dark);line(376,113,384,118,ink,3);r(383,115,4,1,ink);
    f([[335,89],[362,92],[335,100]],red);f([[336,90],[358,92],[336,98]],navy);
    e(340,94,4,4,ivory);r(339,91,2,5,red);r(341,94,2,2,red);
    frame(363,87,17,20,dark);r(366,89,10,1,red);r(366,91,10,1,red);
    e(370,96,2,2,cream);r(373,94,3,9,'#a9a6ad');
    for(let i=0;i<3;i++)r(365,100+i*2,5+i%2,1,ivory);
    frame(383,90,24,14,'#4c90bd',navy);text(395,92,'NC',white);
    for(let i=0;i<4;i++)r(386+i*5,100,3,1,ivory);
    block('attic wall',333,122,77,8);front(333,130,77,44);
    detail('posters',325,127,'Under the eaves',333,86,77,42);
  }
  function sofa(){
    const base='#544343',seam='#675147',lit='#ba956f',seat='#947656';
    function cushion(x,y,width,height,col){
      round(x+1,y+2,width,height,ink);round(x,y,width,height,seam);
      round(x+1,y+1,width-2,height-3,col);r(x+3,y+1,width-7,1,lit);
      r(x+1,y+3,1,height-7,'#d2b57a66');r(x+width-3,y+height-7,1,4,shade);
      r(x+3,y+height-4,width-6,1,shade);
      for(let i=0;i<14;i++)r(x+2+noise(x,i)%(width-5),y+2+noise(i,y)%(height-5),2,1,'#e4c99b32');
    }
    shadow(276,218,129);shadow(369,192,35);
    round(368,129,39,87,ink);round(273,184,134,35,ink);
    round(274,186,132,31,base);
    for(let i=0;i<3;i++){
      cushion(368,130+i*24,29,25,seat);cushion(393,128+i*25,13,28,'#745944');
    }
    for(let i=0;i<4;i++){
      cushion(276+i*31,184,33,26,'#a17d58');cushion(276+i*31,201,34,15,'#85674e');
    }
    cushion(367,124,36,10,'#917251');cushion(270,184,12,31,'#917251');
    cushion(359,165,19,14,'#bd9d76');cushion(370,132,16,14,base);
    for(let i=0;i<4;i++)r(372+i*3,134,1,8,i%2?oak:gold);
    block('sectional',368,130,40,89);block('chaise',270,189,99,30);
    front(270,219,137,35);front(368,190,39,60);
    detail('sofa',358,150,'Sectional',361,129,47,90);
    detail('sofa-chaise',324,178,'Chaise',270,184,91,35);
  }
  function tent(){
    // Slightly oblique, with a dark side panel and the door folded out.
    // Leave the full run of the handrail visible in front of the open flap.
    const lift=13,ctx=canvas.getContext('2d');
    ctx.save();ctx.translate(0,-lift);
    const border='#151320',black='#201e29',fold='#34313e';
    e(268,178,56,10,shade);e(268,178,49,7,shade);
    f([[218,179],[220,145],[228,117],[239,105],[252,100],[276,94],[292,98],[302,111],
      [311,141],[314,173],[297,181],[264,183]],border);
    f([[248,103],[277,96],[292,100],[301,115],[310,148],[311,172],[287,178],[282,134],[269,112]],fold);
    f([[269,112],[301,116],[311,164],[310,172],[284,178]],black);
    f([[280,138],[307,152],[311,171],[285,178]],'#25232f');
    f([[219,178],[222,141],[230,117],[240,106],[252,102],[264,107],[276,125],[283,151],[285,181]],'#292535');
    f([[225,175],[227,146],[231,132],[239,121],[249,117],[259,119],[268,128],[274,144],[277,175]],border);
    f([[228,165],[230,147],[237,133],[249,128],[260,132],[269,143],[274,162]],'#101121');
    // Pale blue sheet with little paw prints. The pillow is against the left side.
    f([[226,162],[237,146],[269,146],[276,168],[267,176],[227,175]],'#70a9c9');
    f([[228,163],[238,147],[268,147],[274,166],[261,173],[229,172]],'#abd9e8');
    for(const [x,y] of [[233,165],[263,156],[249,166],[258,171],[267,165],[253,150]]){
      e(x,y,2,1,blue);for(const dx of [-2,0,2])r(x+dx,y-2,1,1,blue);
    }
    round(233,147,20,12,'#a76585');round(234,147,18,10,'#f2a2bb');
    r(236,148,14,1,'#ffd4cc');r(240,152,7,2,gold);
    for(const x of [240,243,246])r(x,150,1,2,cream);
    f([[218,179],[227,161],[233,171],[256,173],[272,170],[260,183],[240,188],[226,186]],black);
    f([[224,180],[231,169],[247,174],[239,185]],fold);line(232,171,248,178,'#413f49');
    r(300,168,3,3,'#de762e');r(302,167,2,2,gold);
    block('tent',218,98-lift,96,82);
    spot('luna',245,166-lift,190-lift);
    berth('wilm-tent','Luna’s sleeping tent',['luna'],245,190-lift,43,31);
    detail('tent',211,159-lift,'Sleeping tent',217,94-lift,98,88);
    const bulbs=[];
    for(const arc of [[[218,178],[221,144],[230,116],[238,106],[252,101],[265,106],[276,125],[283,151],[286,180]],
      [[265,97],[279,95],[292,100],[302,114],[310,145],[313,173]]]){
      for(let i=1;i<arc.length;i++){
        const [x,y]=arc[i-1],[u,v]=arc[i],length=Math.ceil(Math.hypot(u-x,v-y));
        line(x,y,u,v,'#233c38',3);line(x+2,y,u+2,v,'#bac1b4');
        for(let k=0;k<length;k+=2){
          const l=Math.round(x+(u-x)*k/length),t=Math.round(y+(v-y)*k/length);
          r(l-1,t,4,2,k%4?'#215946':'#327255');r(l+k%4,t-1,1,2,'#6bad61');
          if(k%10===4)bulbs.push([l,t-lift]);
        }
      }
    }
    ctx.restore();
    // The foil catches the light even with the rest of the room dark.
    const glow=['#ff5976','#72ddff','#ffce41','#ac85fb','#63df87'];
    motion.push(({rect,ellipse},clock)=>{
      for(let i=0;i<bulbs.length;i++){
        const [x,y]=bulbs[i],c=glow[(i*3)%glow.length];
        const pulse=(i+Math.floor(clock*1.7))%7===0;
        ellipse(x,y,pulse?5:3,pulse?5:3,c+'38');
        ellipse(x,y,1,2,c);rect(x-1,y-1,1,1,white);
        if(pulse){rect(x-2,y,5,1,'#fff7cdac');rect(x,y-2,1,5,cream);}
      }
    });
  }
  area('Game shelves',224,4,w-224,80);
  shell();bookWall();dormer();tvStand();gameWall();readingLamp();
  area('Jason’s old room',8,4,216,182);
  landing();barn();toys();eaves();sofa();tent();
  if(time.bedtime||time.sleep){
    r(8,8,w-16,h-20,'#24205865');
    e(251,156,28,21,'#ffc97622');e(245,155,21,12,'#ffda932b');
  }
  return [[81,145],[187,83],[198,174],[342,164]];
};
