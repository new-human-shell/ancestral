/* The two stairways end on different landings. Looking west in the loft
   puts the dormer between the low shelves and the honey-pine TV tower. */
'use strict';
window.FarmWallsUpstairs=(room,side,k)=>{
  const {r,e,line,frame:F,pic,door,win,hit,text}=k;
  const ink='#352336',black='#1d1c2c',navy='#26385b',blue='#4774a4',sky='#91cddd',
    oak='#a55c34',walnut='#693b37',tan='#e4a463',gold='#ffcc57',milk='#fff9e6',
    cream='#f2dfbd',sand='#c49b79',green='#348364',red='#bd3844',pink='#ea9593',
    steel='#7a8494',mist='#d1e2df',shadow='#4d274326';
  const colors=[red,cream,'#ea7345',navy,blue,gold,green,milk,'#784567',sky];
  function trim(x,y,w,h,c,b=ink){
    r(x+3,y+3,w,h,shadow);F(x,y,w,h,c,b);
    r(x+1,y+1,w-2,1,'#fffae573');r(x+1,y+2,1,h-3,'#fffae54d');r(x+2,y+h-3,w-3,2,shadow);
  }
  function paper(c){
    for(let j=6;j<136;j+=7)for(let i=4+j%2*4;i<319;i+=9)r(i,j,1,1,c);
  }
  function shelf(x,y,w,rows,wood=false){
    const h=4+rows*20;
    trim(x,y,w,h,wood?oak:cream,wood?walnut:'#966d55');
    for(let n=0;n<rows;n++){
      const a=y+3+n*20;
      F(x+3,a,w-6,17,'#5b3a3e',ink);r(x+4,a+1,w-8,3,shadow);
      r(x+1,a+17,w-2,1,wood?tan:milk);
    }
  }
  function books(x,base,w,n=0){
    for(let a=0;a<w-1;){
      const d=Math.min(w-a,2+(a*7+n)%4),h=10+(a*3+n*7)%6;
      const c=colors[(a*3+n)%10];
      r(x+a,base-h,d,h,c);r(x+a+d-1,base-h,1,h,shadow);
      r(x+a,base-h+2,d-1,1,'#fffbd789');r(x+a,base-3,d-1,1,n%2?shadow:'#fffbd789');
      a+=d;
    }
  }
  function games(x,y,w,n,count=3){
    for(let j=0;j<count;j++){
      const a=x+(j+n)%2,b=y-j*5-5,v=w-(j+n)%3;
      r(a,b,v,5,ink);r(a,b,v-1,4,colors[(n+3*j)%10]);r(a+1,b,v-3,1,'#fffbd77a');
      r(a+2,b+2,v-9,1,(n+j)%2?milk:navy);r(a+v-5,b+1,2,2,j%2?milk:gold);
    }
  }
  function drawers(x,y,w,count,c=oak){
    const h=141-y;
    trim(x,y,w,h,c,walnut);
    for(let j=0;j<count;j++){
      const d=Math.floor((h-5)/count),v=y+4+j*d;
      F(x+2,v,w-4,d,c,walnut);r(x+3,v+1,w-6,1,'#fffac747');
      for(const offset of [Math.floor(w*.25),Math.floor(w*.75)]){
        r(x+offset-2,v+4,5,3,walnut);r(x+offset-1,v+4,3,1,gold);
      }
    }
    trim(x-2,y-3,w+4,6,c,walnut);
  }
  function fern(x,y){
    trim(x-10,y-17,20,17,'#b96947');F(x-12,y-19,24,5,tan,walnut);
    for(let j=-3;j<=3;j++){
      const a=x+j*6,b=y-40+Math.abs(j)*4;
      line(x,y-19,a,b,green);
      for(let i=1;i<4;i++){
        const u=x+j*2*i,v=y-19-Math.floor((y-19-b)*i/3);
        e(u,v,4,3,i===2?'#327056':'#579252');r(u-2,v-2,3,1,'#acc862');
      }
    }
  }
  function railing(x,w){
    for(let i=x+6;i<x+w-3;i+=7){
      r(i,104,4,37,'#aa826a');r(i,104,2,36,milk);
      for(const y of [109,131]){r(i-1,y,5,3,sand);r(i-1,y,4,2,cream);}
    }
    trim(x,99,w,6,walnut,ink);r(x+1,100,w-2,1,tan);
    for(const a of [x,x+w-7]){
      trim(a,97,7,44,walnut);r(a+1,99,2,40,oak);
      e(a+3,95,5,5,ink);e(a+3,94,4,4,walnut);r(a+1,91,3,1,tan);
    }
  }
  function curtains(x,y,w,h){
    r(x-3,y-2,w+6,3,walnut);
    for(const a of [x,x+w-14]){
      F(a,y,14,h,navy,black);
      for(const u of [a+2,a+7]){r(u,y+1,2,h-3,'#405075');r(u+2,y+2,1,h-2,'#1b2944');}
    }
  }
  function gable(){
    for(let i=0;i<64;i++){
      r(0,i,65-i,1,shadow);r(255+i,i,65-i,1,shadow);
    }
    line(65,0,1,64,sand);line(254,0,318,64,sand);
  }
  function gameWall(){
    gable();
    F(122,21,76,95,navy,ink);
    for(let x=124;x<197;x+=7){r(x,22,3,87,'#364669');r(x+3,22,2,87,'#202d49');}
    curtains(120,19,80,93);
    hit('room',120,17,80,62);
    drawers(123,113,74,2);
    games(149,110,31,2,5);games(126,110,21,9,2);games(181,110,14,5,2);
    hit('chest',121,82,78,60);
    for(const x of [51,203]){
      const right=x>160;
      shelf(x,37,66,5);
      for(let row=0;row<5;row++){
        const n=(right?7:0)+row,y=56+20*row;
        games(x+5,y,25+n%4,n,row===4?2:3);
        games(x+33,y,29,n+3,(n%4===0)?2:3);
      }
      hit(right?'right-games':'left-games',x,37,66,105);
    }
    trim(53,24,53,13,blue);text('PICTIONARY',55,26,milk);
    e(112,29,7,7,steel);e(112,29,5,5,mist);e(112,29,2,2,navy);
    hit('left-top',53,20,63,17);
    trim(206,20,34,17,sand);r(209,22,27,5,red);r(211,23,23,2,cream);
    for(const x of [213,232])e(x,33,3,3,ink);
    e(254,28,11,8,ink);e(254,28,10,7,steel);r(248,25,12,4,mist);
    hit('right-tins',205,18,62,19);
    games(57,141,48,0,3);
    hit('left-base',55,126,52,16);
    // Five bent necks and the sailboat print behind the lamp.
    pic('sail',272,95,28,43);line(291,77,304,83,steel);r(303,83,3,56,steel);e(305,139,12,2,ink);
    for(const [x,y,c] of [[276,49,blue],[287,38,red],[306,47,'#644260'],[309,63,milk],[281,65,'#94a833']]){
      line(291,77,x,y,steel);e(x,y,7,7,ink);e(x,y,6,6,c);e(x,y+1,3,3,cream);r(x-1,y,2,2,milk);
    }
    hit('lamp',271,30,46,54);
  }
  function bear(x,y,c){
    for(const d of [-5,5]){
      e(x+d,y-14,3,3,ink);e(x+d,y-14,2,2,c);
      e(x+d,y-4,3,4,ink);e(x+d,y-4,2,3,c);
    }
    e(x,y-5,5,6,c);e(x,y-11,7,6,ink);e(x,y-11,6,5,c);e(x,y-9,3,2,tan);
    r(x-3,y-12,1,1,black);r(x+2,y-12,1,1,black);r(x-1,y-10,2,1,black);
  }
  function media(){
    shelf(216,57,99,4,true);
    for(let i=0;i<4;i++){
      const y=76+i*20;
      books(220,y,15,i+2);books(296,y,15,i);
      if(i<2)continue;
      books(239,y,51,i+3);
    }
    trim(237,49,57,42,steel);F(241,52,49,34,black,navy);
    for(let i=0;i<19;i++)r(242,53+i,22-i,1,'#30384d');
    line(246,71,260,57,'#495269');r(262,88,7,1,mist);r(288,88,2,1,red);
    r(260,91,10,4,steel);r(251,94,28,2,mist);
    F(247,102,34,10,black,ink);r(254,100,20,3,black);
    for(let i=0;i<4;i++)e(254+6*i,107,2,2,steel);
    r(277,104,2,1,green);e(241,105,5,6,sky);r(238,106,6,3,red);
    for(let x=297;x<311;x+=3)r(x,102,2,13,mist);
    hit('tv',216,46,99,95);
    hit('tv-ps2',237,115,56,18);
    hit('tv-snes',295,96,19,42);
    hit('tv-dvd',218,58,18,80);
  }
  function shelves(){
    r(0,0,320,35,shadow);r(0,35,320,1,sand);
    trim(6,72,83,23,cream);text('HIT THE DECK',16,79,ink);
    bear(43,64,oak);e(43,61,4,4,cream);line(43,61,43,58,ink);line(43,61,46,63,ink);
    shelf(6,97,84,2);shelf(90,97,58,2);
    books(10,116,76);books(10,136,76,9);
    trim(36,90,21,8,walnut);r(45,93,3,3,gold);
    hit('books',5,45,84,95);
    for(let j=0;j<3;j++)bear(100+17*j,96,[black,sand,tan][j]);
    games(96,116,23,1,3);games(119,116,22,4,2);books(123,136,20,6);
    trim(96,124,23,10,gold);r(99,125,14,4,sky);
    for(const x of [101,114])e(x,134,2,2,black);
    hit('toys',91,77,56,64);
    trim(51,110,35,30,red);F(50,108,37,15,cream,walnut);r(59,111,19,10,red);
    for(const x of [53,68]){line(x,124,x+14,138,milk);line(x+14,124,x,138,milk);}
    hit('barn',50,108,37,34);
    win(151,22,60,77);curtains(150,20,62,81);
    for(let y=35;y<96;y+=6)r(163,y,36,1,oak);
    hit('window',150,16,62,84);
    trim(151,101,60,36,cream,sand);trim(150,99,62,11,'#7995a1');
    trim(146,121,69,20,black);
    for(let i=0;i<5;i++)trim(151+11*i,115-i%3*2,13,9,[pink,sky,cream,green,tan][i]);
    hit('bench',149,100,66,41);
    media();
  }
  function tent(){
    r(0,0,320,52,shadow);r(0,52,320,2,sand);
    pic('posters',87,7,142,41);
    pic('corner',240,21,34,43);
    trim(183,59,40,54,cream,sand);e(216,82,2,2,walnut);
    trim(69,91,226,49,'#675341');
    for(let j=0;j<4;j++){
      const x=76+52*j;
      trim(x,78+j%2*3,54,36,'#8a715a','#57483d');
      trim(x,110,54,17,'#a18a6a','#57483d');
      r(x+4,82+j%2*3,44,1,'#bba181');r(x+5,122,46,1,'#877058');
    }
    trim(273,96,24,40,'#907858');trim(211,119,63,22,'#9b856a');
    hit('sofa',142,75,156,41);hit('sofa-chaise',209,117,67,25);
    // Bent poles define the two arches. The opening looks onto a blue sheet.
    for(let y=0;y<90;y++){
      const s=Math.round(50*Math.sqrt(1-Math.pow((89-y)/89,2)));
      r(72-s,y+51,28+s*2,1,black);r(72-s,y+51,s*2,1,'#303141');
      if(y<45||y%4===0)r(72+s,y+51,6,1,'#414356');
    }
    e(72,102,32,37,'#565162');e(72,103,31,36,'#120f20');
    for(let y=0;y<10;y++)r(48+y,120+y,48-y*2,1,sky);
    trim(50,115,21,9,pink);
    for(let i=0;i<4;i++)r(53+4*i,117,2,2,cream);
    for(const d of [-1,1])for(let j=0;j<=36;j++){
      const x=72+d*Math.round(50*Math.sin(j/36*Math.PI/2)),y=53+Math.round(85*(1-Math.cos(j/36*Math.PI/2)));
      e(x,y,3,3,'#194932');e(x+1,y,2,2,green);
      if(j%3===0){e(x,y,2,2,[gold,red,sky,pink][j/3%4]);r(x,y-1,1,1,milk);}
    }
    hit('tent',19,49,129,92);hit('inside',43,67,58,66);
  }
  function stairs(){
    gable();
    pic('wave',95,8,133,54);
    for(const x of [237,261])pic(x===237?'up':'play',x,43,19,27);
    F(145,62,42,34,black,ink);text('GHETTO',150,63,cream);text('CHILD',153,86,cream);
    for(let x=153;x<186;x+=13){e(x,74,3,3,cream);e(x,81,5,5,cream);}
    e(48,70,20,20,black);e(48,70,18,18,cream);e(48,70,17,17,black);
    text('SANTA',35,62,milk);text('CRUZ',38,71,milk);
    for(let i=0;i<12;i++){
      const x=36+i*18,y=132-i*3;
      r(x,y,18,141-y,walnut);r(x,y,18,3,cream);r(x,y+3,18,3,sand);
    }
    line(25,127,248,88,walnut);line(25,128,248,89,oak);
    railing(37,221);hit('down',25,93,238,50);
    hit('down',26,47,46,44);hit('wave',145,62,42,33);
    fern(290,140);
  }
  function bookcase(){
    shelf(114,57,92,4,true);
    for(let j=0;j<4;j++)books(119,76+20*j,82,j+2);
    trim(143,43,33,39,'#efcf8f');r(147,49,25,2,red);r(148,75,23,1,green);
    for(let y=46;y<79;y+=4)r(142,y,4,2,milk);
    e(159,66,8,4,oak);e(154,61,5,6,tan);e(158,60,2,5,walnut);
    r(151,59,1,2,ink);r(148,62,3,2,ink);line(165,66,169,61,oak);
    for(const x of [154,162])r(x,69,3,4,oak);
    trim(132,102,48,15,tan);r(135,100,14,3,tan);r(143,105,26,3,cream);
    hit('bookcase',113,41,95,100);
  }
  function landing(){
    if(side===0){
      for(const x of [10,78,185,257])door(x,51,null);
      pic('hall',141,48,32,26);fern(156,140);
    }else if(side===2){
      pic('stairs',77,13,43,58);pic('step',196,21,33,46);
      door(132,51,'stairs');railing(6,120);railing(190,124);
      hit('stairs',5,91,121,51);hit('stairs',188,91,126,51);
    }else if(side===3){
      paper('#bc795a68');bookcase();win(21,23,50,76);pic('mom',239,33,48,42);fern(265,139);
    }else{
      win(113,17,91,86);curtains(104,15,109,90);
      drawers(85,113,144,2);pic('waltz',21,38,45,53);fern(271,140);
      for(const x of [105,125,198])trim(x,93,15,17,x===105?blue:green);
    }
  }
  function lamp(x){
    drawers(x-16,115,32,2);
    r(x-2,85,4,26,walnut);e(x,109,9,2,walnut);e(x,104,5,6,blue);
    for(let j=0;j<19;j++){
      const w=7+Math.floor(j/3);r(x-w,j+73,2*w,1,j%17?cream:tan);
      r(x-w+1,j+73,2,1,milk);
    }
  }
  function bedroom(){
    const rabbits=k.roomName?.includes('Ramya'),hosts=k.roomName?.includes('Susie');
    const bed=rabbits?'#8d9a5a':hosts?'#36888b':'#384566';
    const accent=rabbits?'#a0d8d3':hosts?'#92c5af':milk;
    r(0,0,320,136,rabbits?'#bbcae0':hosts?'#c7cd98':'#efcea4');
    paper('#7b434536');
    if(side===0){
      win(14,21,50,66);curtains(11,19,56,69);
      if(rabbits||hosts){win(257,21,50,66);curtains(254,19,56,69);}
      else pic('sail',261,29,39,55);
      pic(rabbits?'moon':hosts?'waltz':'wave',125,10,70,42);
      trim(91,62,138,77,rabbits?walnut:'#524956');
      for(let x=95;x<226;x+=11){
        r(x,65,2,27,oak);line(x,66,x+10,79,sand);line(x+10,66,x,79,sand);
      }
      for(const x of [96,162]){
        trim(x,81,62,25,milk,sand);
        for(let a=x+3;a<x+60;a+=6)r(a,83,1,20,accent===milk?navy:accent);
      }
      trim(87,99,146,42,bed);
      r(89,100,142,5,accent);r(89,130,142,7,accent);
      for(let i=0;i<140;i++){
        const v=Math.round(Math.sin(i*.31)*2);
        r(90+i,132+v,1,2,bed);
        if(!rabbits&&i%8<2)r(90+i,106,1,24,accent);
      }
      if(rabbits)for(let x=102;x<232;x+=23){
        for(const d of [-3,3]){e(x+d,114,2,5,milk);r(x+d,112,1,4,pink);}
        e(x,121,7,5,milk);r(x-3,119,1,2,ink);r(x+2,119,1,2,ink);r(x-1,122,2,1,pink);
      }
      lamp(62);lamp(258);
    }else if(side===1){
      if(hosts){shelf(53,37,85,5);for(let j=0;j<5;j++)books(57,56+20*j,77,j);fern(229,140);}
      else if(rabbits){
        pic('sail',39,19,57,80);win(183,17,77,64);
        trim(166,97,90,44,black);r(168,100,86,9,tan);
        for(let x=172;x<251;x+=10)e(x,104,2,2,ink);
        for(let y=111;y<139;y+=3)r(169,y,84,1,steel);
        line(244,104,278,121,gold);line(278,121,262,140,gold);
      }else{
        win(43,21,54,64);fern(69,140);
        drawers(141,105,127,3);trim(171,60,65,38,navy);r(174,63,59,31,sky);r(174,81,59,13,green);
        F(193,77,22,15,milk,walnut);r(202,83,5,9,oak);
        for(let i=0;i<10;i++)r(204-i,68+i,i*2+1,1,red);
        r(164,97,80,5,steel);r(168,98,72,2,black);
      }
    }else if(side===2){
      door(138,48,null);pic('wave',34,30,71,42);fern(69,139);
      for(let i=0;i<2;i++){
        const x=209+i*44;
        trim(x+14,105,14,10,walnut);trim(x,111,40,28,i?red:green);
        for(const a of [x+7,x+28])r(a,112,4,25,gold);
      }
    }else{
      drawers(81,84,158,4);pic('sail',138,13,44,65);
      fern(56,140);trim(101,60,19,21,blue);trim(207,68,17,13,cream);
      trim(254,43,49,9,oak,walnut);
      for(const x of [265,291]){
        e(x,48,3,3,gold);r(x-1,50,2,6,walnut);
        const c=x===265?navy:green;
        for(let i=0;i<9;i++)r(x-i,54+i,2*i+1,1,c);
        trim(x-8,62,17,39,c);r(x-1,62,2,38,ink);r(x+2,62,1,36,cream);
        for(const d of [-1,1]){r(x+d*10-2,62,5,29,c);r(x+d*10-2,90,5,2,walnut);}
      }
    }
  }
  function bathroom(){
    const small=k.roomName?.includes('Half'),sea=small?'#6b9892':'#bc8795';
    r(0,64,320,73,sea);
    for(let y=66;y<133;y+=10)for(let x=0;x<320;x+=16){
      r(x,y,15,9,y===66?mist:milk);
      if(y===66){e(x+7,y+4,3,3,sea);r(x+6,y+3,3,3,cream);}
    }
    if(side===0){
      e(236,52,36,41,oak);e(236,52,33,38,cream);e(236,52,30,35,sky);
      for(const x of [228,232,237])line(x,64,x+21,43,mist);
      drawers(179,103,113,3,cream);
      F(172,96,127,8,milk,steel);e(235,97,29,4,steel);e(235,96,28,3,mist);
      F(230,83,6,13,steel,navy);r(233,83,11,4,steel);r(232,83,1,12,mist);
      trim(269,82,11,13,green);r(272,78,4,5,mist);r(272,78,7,2,steel);
      if(small)toilet(80);
      else{
        win(62,16,68,51);r(22,24,3,81,steel);r(23,25,18,3,steel);e(41,28,7,3,steel);
        trim(18,104,131,32,mist,steel);trim(12,98,143,10,milk,steel);
        for(const x of [26,129])r(x,136,8,5,steel);
        for(let i=0;i<12;i++)e(28+10*i,97-i%3*2,5,5,milk);
      }
    }else if(side===1){
      pic('sail',133,12,48,58);
      r(67,77,185,4,steel);
      for(const x of [87,165]){
        trim(x,74,58,49,x===87?sea:mist,steel);
        for(let j=0;j<4;j++)r(x+2,109+3*j,54,1,milk);
      }
    }else if(side===2){door(128,64,null);fern(267,141);pic('flower',46,22,36,39);}
    else{
      win(194,16,77,69);
      if(!small)toilet(232);else fern(232,140);
      shelf(40,57,76,4);
      for(let j=0;j<4;j++)for(let i=0;i<3;i++)trim(46+i*21,64+j*20,17,11,[cream,mist,sea][(j+i)%3]);
    }
  }
  function toilet(x){
    trim(x-24,70,48,43,mist,steel);r(x-23,71,46,5,milk);r(x-18,81,8,3,steel);
    F(x-15,116,30,25,cream,steel);e(x,113,27,17,mist);e(x,107,29,7,steel);e(x,106,29,6,milk);
  }
  if(room==='loft'){paper('#a76f5b6b');[gameWall,tent,stairs,shelves][side]();}
  else if(room==='landing')landing();
  else if(room==='bedroom')bedroom();
  else if(room==='bathroom')bathroom();
  else return false;
  return true;
};
