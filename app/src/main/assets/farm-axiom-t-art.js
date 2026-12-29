/* The Beweis Bar. One grid of pixels for the little guests, a double-size
   close-up for the rather consequential lapel pin at the door. */
'use strict';
window.FarmAxiomTArt=(()=>{
  const ink='#16132e',blue='#28284d',slate='#474c77',plum='#4b2547',
    wine='#852f49',red='#cf3b46',rose='#ff7771',copper='#ad573c',amber='#ef9148',
    gold='#ffd26b',cream='#fff2bf',white='#fff9e6',jade='#206165',
    sea='#36968d',mint='#6ee3c9',ice='#c9fff0',lilac='#ae90e5';
  const noise=FarmArt.noise;
  function glint({r},x,y,c=gold){
    r(x-2,y,5,1,c);r(x,y-2,1,5,c);r(x,y,1,1,white);
  }
  function lamp(a,x,y){
    const {r,e,box,f}=a;
    r(x-1,0,3,y,ink);r(x,0,1,y,copper);
    for(const k of [1,2,3])e(x,y+7,k*8,k*8,'#ffb94814');
    box(x-4,y-2,9,7,copper,ink,gold);
    e(x,y+8,7,6,amber);e(x,y+7,5,6,cream);e(x,y+8,3,4,white);
    f([[x-12,y+7],[x-5,y],[x+6,y],[x+13,y+7]],ink);
    f([[x-9,y+6],[x-4,y+1],[x+4,y+1],[x+10,y+6]],copper);
    r(x-4,y+2,5,1,gold);r(x-11,y+6,23,2,gold);r(x-9,y+8,19,1,white);
  }
  function marquee(a,x,y){
    const {r,e,box,line,text}=a;
    for(const k of [-1,1]){
      for(let i=0;i<3;i++){
        const u=x+k*(68-i*4);
        line(u,y+8+i*5,x+47*k,y+8+i*5,copper,2);
        line(u,y+7+i*5,x+47*k,y+7+i*5,gold);
      }
      e(x+k*49,y+13,9,9,ink);e(x+k*49,y+13,8,8,copper);
    }
    box(x-52,y,105,27,ink,copper,gold);
    box(x-49,y+2,99,22,'#193b49',gold,sea);
    r(x-42,y+6,29,1,sea);r(x+14,y+6,29,1,sea);
    text(x,y+4,'THE',mint);
    text(x,y+12,'BEWEIS BAR',copper,2);text(x,y+11,'BEWEIS BAR',cream,2);
    glint(a,x-54,y+13);glint(a,x+54,y+13);
  }
  function mathematics(a,x,y,flipped,big=false){
    const {d,r,e,line,f,box}=a;
    d.save();d.translate(x,y);if(big)d.scale(2,2);
    // A dinner jacket, satin lapels and a little red silk bow.
    f([[0,68],[3,47],[8,41],[22,36],[42,36],[56,41],[61,46],[64,68]],ink);
    f([[3,68],[6,47],[10,43],[24,37],[40,37],[54,42],[59,47],[61,68]],blue);
    f([[21,37],[43,37],[32,61]],cream);
    f([[27,42],[38,42],[32,57]],white);
    for(const k of [-1,1]){
      const lapel=[[0,62],[16,48],[12,46],[18,42],[10,36]];
      f(lapel.map(([u,v])=>[32+u*k,v]),slate);
      line(32+10*k,37,32,61,ink);line(32+17*k,42,32+11*k,38,lilac);
      line(32+25*k,47,32+21*k,66,ink);
      line(32+23*k,43,32+27*k,48,k<0?amber:sea);
    }
    r(31,54,2,2,ink);r(31,60,2,2,gold);
    // A scrap of the night sky wearing an infinity sign like spectacles.
    e(32,19,26,18,'#70ffe725');e(32,19,24,17,sea);e(32,19,23,16,ink);
    for(let i=0;i<53;i++){
      const u=noise(i,8)%41-20,v=noise(i,1)%29-14;
      if(u*u+v*v*2<395)r(32+u,19+v,1,1,i%3?slate:lilac);
    }
    for(let i=0;i<140;i++){
      const t=i*Math.PI/70,u=32+21*Math.sin(t),v=18+7*Math.sin(t*2);
      r(u-1,v,3,3,jade);r(u-1,v-1,3,3,mint);r(u,v-1,1,1,ice);
    }
    for(const u of [18,43]){r(u,16,3,5,cream);r(u,16,2,2,white);}
    line(16,9,22,12,gold);line(42,10,48,8,gold);
    line(28,29,33,30,cream);line(33,30,38,27,cream);
    for(const k of [-1,1]){
      f([[32,40],[32+k*11,35],[32+k*11,46]],wine);
      f([[32,40],[32+k*10,36],[32+k*10,43]],red);
      line(32+k*9,37,32+k*4,39,rose);
    }
    box(29,37,7,7,red,ink,rose);
    // Reflect the strokes themselves, including the crossbar.
    e(48,52,9,9,ink);e(48,52,8,8,amber);e(48,51,8,8,gold);e(48,51,7,7,ink);
    const top=flipped?46:55,base=flipped?55:46;
    line(47,top,43,base,cream,2);line(47,top,51,base,cream,2);
    r(45,flipped?52:49,7,1,cream);glint(a,54,45);
    glint(a,9,8);glint(a,56,26,mint);glint(a,39,5,ice);
    d.restore();
  }
  function doorway(a,flipped){
    const {r,f,e,box,line}=a;
    a.fade(0,107,['#191736','#25244a','#323668','#54416d','#7d4766']);
    for(let i=0;i<67;i++)r(noise(i,3)%320,noise(i,4)%60,1,1,i%2?lilac:cream);
    for(let x=145;x<320;x+=14){
      const y=39+noise(x,11)%40;
      r(x,y,14,74,blue);r(x+4,y-4,8,4,blue);
      for(let j=y+3;j<101;j+=6)for(let i=0;i<2;i++)if(noise(j,x+i)%3===0)r(x+3+i*5,j,2,3,amber);
    }
    r(0,103,320,29,'#282441');
    for(let i=0;i<96;i++)r(noise(i,43)%320,104+noise(i,6)%27,noise(i,7)%15+1,1,i%3?slate:plum);
    // Recessed double doors, etched glass, brass handles and a velvet rope.
    r(0,0,158,106,ink);
    for(let j=0;j<13;j++)for(let i=0;i<9;i++)
      r(i*19-9*(j%2),j*8,18,7,[plum,'#5d2c48','#693143'][noise(i,j)%3]);
    for(const x of [3,148]){
      box(x,0,9,108,plum,ink,copper);r(x+2,0,1,106,copper);
      box(x-3,95,15,13,ink,copper);
    }
    box(31,0,98,105,copper,ink,gold);box(34,0,92,105,ink,plum);
    for(const x of [38,81]){
      box(x,29,41,74,jade,ink,sea);
      box(x+4,34,33,44,'#ffb559',ink);
      for(let i=0;i<6;i++)r(x+5,35+i*7,31,7,['#ec7647','#ffa34f','#ffd56b','#ffe990','#ef9950','#b8503d'][i]);
      for(const i of [-1,1]){
        line(x+20,36,x+20+i*15,54,plum,2);
        line(x+20+i*15,54,x+20,73,plum,2);
      }
      r(x+19,35,2,42,plum);r(x+5,55,31,2,plum);
      box(x+4,81,33,17,ink,sea);box(x+7,84,27,11,jade,copper);
    }
    for(const x of [73,86]){r(x-1,63,3,12,ink);r(x,64,2,9,gold);r(x,64,1,8,white);}
    for(let i=0;i<3;i++)box(30-i*7,102+i*5,100+i*14,6,plum,ink,copper);
    f([[53,104],[107,104],[136,132],[24,132]],wine);
    for(const k of [-1,1]){
      line(80+22*k,104,80+48*k,132,gold);
      for(let j=0;j<3;j++)line(80+(26+j*5)*k,107+j*5,80,107+j*5,'#481a3755',2);
      const x=80+k*58;
      lamp(a,x,38);
      for(const [u,v] of [[x,109],[x+14*k,127]]){
        e(u,v,7,2,ink);e(u,v-1,5,1,copper);
        box(u-2,v-26,5,25,copper,ink);r(u,v-24,1,21,gold);
        e(u,v-26,4,4,ink);e(u,v-26,3,3,amber);e(u-1,v-27,1,1,white);
      }
      for(let j=0;j<14;j++)r(x+k*j,86+j*2-j*j*.07,3,5,red);
    }
    marquee(a,80,4);
    mathematics(a,175,1,flipped,true);
    // A few loose operators drift out of the dark.
    for(const [x,y] of [[170,23],[309,41],[190,63],[264,8]])glint(a,x,y,mint);
    r(171,57,9,2,gold);r(175,53,2,10,gold);
    r(298,13,10,2,lilac);r(298,18,10,2,lilac);
    line(177,76,181,85,mint,2);line(181,85,187,69,mint,2);r(187,69,7,2,mint);
  }
  function backBar(a){
    const {r,e,box}=a;
    r(0,0,320,132,ink);
    for(const left of [3,111,219]){
      box(left,0,98,82,'#3c2647',copper,amber);
      for(let shelf=0;shelf<3;shelf++){
        const y=23+24*shelf;
        r(left+2,y-16,94,15,'#7d3a42');r(left+2,y-10,94,9,copper);
        r(left+2,y-4,94,3,amber);
        for(let i=0;i<10;i++){
          const x=left+8+i*9,n=noise(x,shelf),h=6+n%6;
          const c=[jade,sea,wine,'#55436e','#a9492c'][n%5];
          r(x-2,y-h-6,5,8,ink);r(x-1,y-h-5,3,8,c);
          r(x-2,y-h-6,5,2,n%2?cream:amber);
          e(x,y-h+1,3,2,c);box(x-3,y-h+1,7,h,c,ink);
          r(x-2,y-h+2,1,h-2,'#fffddd77');r(x-1,y-4,4,3,n%3?gold:cream);
        }
        box(left+1,y+1,96,5,plum,ink,amber);
      }
    }
    r(0,0,320,81,'#140f363b');
    for(const x of [101,209]){
      box(x,0,10,86,plum,ink);r(x+2,0,1,83,amber);r(x+6,0,2,83,copper);
    }
    r(0,0,320,4,ink);r(0,4,320,1,amber);
    marquee(a,160,1);
    for(const x of [62,252])lamp(a,x,11);
    for(let i=0;i<5;i++){
      const x=33+63*i;
      e(x,73,23,19,ink);e(x,73,21,17,wine);e(x,73,19,15,plum);
    }
  }
  function guest(a,x,y,who){
    const {r,e,box,line,f}=a;
    const prof=who===0,writer=who===1,server=who===2,reader=who===3;
    const coat=['#70604a','#a03944','#18444f','#2c727c'][who];
    const light=[gold,rose,mint,ice][who];
    const skin=['#efaf77','#f1b17e','#bb6e4f','#c78858'][who];
    const sun=['#ffd7a2','#ffcf99','#e79c6c','#f2b579'][who];
    const hair=['#c3bcc2','#472538','#34213d','#62333a'][who];
    const edge=prof?'#817c96':ink;
    const dir=reader?-1:1;
    if(reader||server){
      e(x,y+6,18,18,ink);e(x,y+5,16,17,hair);
      if(server){e(x-9,y-12,10,8,ink);e(x-9,y-13,8,6,hair);}
    }
    // A seated posture, lit on one shoulder by the hanging lamps.
    e(x,y+29,23,17,ink);e(x,y+29,21,15,coat);
    r(x-19,y+25,39,15,coat);line(x-17,y+21,x-11,y+17,light);
    f([[x-11,y+15],[x+11,y+15],[x,y+34]],cream);
    box(x-5,y+9,11,10,skin,ink);
    if(prof||writer){
      for(const k of [-1,1])f([[x+k*9,y+15],[x+k*16,y+20],[x+k*10,y+22],[x+k*13,y+25],[x,y+37]],prof?'#a48559':wine);
      if(prof){f([[x,y+17],[x+3,y+21],[x,y+32],[x-3,y+21]],wine);r(x-14,y+27,6,1,gold);}
    }
    if(server){
      for(const k of [-1,1])line(x+k*12,y+17,x+k*8,y+32,cream,3);
      box(x-10,y+29,21,14,white,slate,cream);
      r(x+1,y+21,1,6,copper);
    }
    if(reader){r(x-11,y+18,23,5,wine);r(x-10,y+18,20,2,rose);r(x-10,y+20,4,10,wine);}
    e(x,y,16,16,ink);e(x,y,15,15,prof?skin:hair);
    for(const k of [-1,1]){
      e(x+14*k,y+3,3,4,ink);e(x+14*k,y+3,2,3,skin);
      if(server)e(x+15*k,y+7,1,2,gold);
    }
    e(x,y+2,13,13,skin);e(x+dir,y+1,12,12,sun);
    if(prof){
      for(const k of [-1,1]){
        e(x+k*13,y-4,3,6,edge);e(x+k*13,y-6,3,4,hair);
        r(x+7*k-3,y-4,6,2,edge);
      }
      for(let i=0;i<3;i++)line(x-10+i*3,y-11-i,x-3+i*3,y-13,cream);
    }else{
      e(x-9*dir,y-6,6,8,hair);
      e(x-4*dir,y-10,10,6,hair);
      e(x+9*dir,y-9,6,5,hair);
      for(let i=0;i<3;i++)line(x-10+i*3,y-11,x-5+i*3,y-13,writer?'#8a4b3c':plum);
      if(server){
        line(x-14,y-7,x-7,y-14,red,2);line(x-7,y-14,x+5,y-14,red,2);
        e(x-11,y-10,3,3,rose);e(x-11,y-10,1,1,gold);
      }
      if(writer){line(x+11,y+1,x+18,y-11,gold,2);r(x+17,y-12,2,2,rose);}
    }
    if(writer){
      e(x,y+9,11,7,hair);r(x-12,y+4,3,5,hair);r(x+10,y+4,3,5,hair);
      e(x+1,y+8,6,3,sun);
    }
    for(const k of [-1,1]){
      const u=x+k*6+dir;
      if(prof){
        e(u,y+2,6,5,ink);e(u,y+2,5,4,'#cfdbcb');
        r(u-3,y,2,2,white);
      }
      r(u+dir-1,y+1,3,4,ink);r(u+dir-1,y+1,1,1,white);
      if(!prof&&!writer)r(u-2,y+6,5,1,'#d87056');
    }
    if(prof)r(x,y,3,1,ink);
    r(x+dir*2,y+4,1,3,copper);
    r(x-2,y+9,6,1,writer?ink:wine);r(x+4,y+8,1,1,wine);
    if(server)r(x-1,y+10,4,1,red);
    for(const k of [-1,1]){
      const hand=x+k*17;
      line(x+k*17,y+24,hand,y+34,ink,6);
      line(x+k*17+1,y+24,hand+1,y+33,coat,4);
      e(hand,y+34,5,4,ink);e(hand,y+34,4,3,skin);r(hand-2,y+32,5,2,sun);
    }
  }
  function counter(a,hatsScene,hats){
    const {r,e,line,box,text}=a;
    r(0,87,320,45,ink);
    for(const [y,h,c] of [[88,1,cream],[89,3,amber],[92,12,copper],[104,2,gold],[106,4,wine],[110,1,amber],[112,20,plum]])r(0,y,320,h,c);
    for(let i=0;i<114;i++)r(noise(i,7)%320,91+noise(i,2)%13,1+i%13,1,i%2?'#f7c36d55':'#79303766');
    for(let x=0;x<320;x+=64){
      box(x+2,113,61,20,wine,ink,copper);box(x+6,116,53,16,plum,amber);
      for(let j=0;j<3;j++)line(x+21+j*6,120,x+26+j*6,125,copper);
      glint(a,x+32,123);
    }
    if(hatsScene){
      box(113,107,94,25,ink,copper,gold);
      for(let i=0;i<3;i++){
        const x=131+i*29;
        box(x-13,109,27,22,blue,jade,sea);
        text(x,118,'YES'[i],ice,2);
        if(hats){line(x-5,115,x,111,amber,2);line(x,111,x+5,115,amber,2);r(x,111,2,1,white);}
      }
    }
    for(const x of [36,98,223,284]){
      e(x,101,15,3,'#5622389c');e(x,99,13,3,plum);e(x,98,12,2,cream);
    }
  }
  function drinks(a){
    const {r,e,box,line,f}=a;
    // Mahlo in a wide stemmed glass with a cherry.
    r(35,82,3,16,ice);r(30,97,13,2,cream);
    f([[22,75],[51,75],[36,90]],ice);f([[26,78],[47,78],[36,88]],red);
    r(23,75,27,2,white);line(43,80,50,69,ink);e(46,74,3,3,red);r(45,72,2,1,rose);
    // A twist on a tall tonic, with three separate ice cubes.
    box(90,75,17,24,ice,white);r(92,81,13,15,'#62c9bf');
    for(const [x,y] of [[92,82],[98,85],[93,90]])box(x,y,6,6,ice,sea,white);
    line(100,82,104,68,red,2);e(91,76,5,5,gold);e(91,76,4,4,'#98bc59');line(91,73,91,79,cream);
    // The Reader's three shots.
    for(let j=0;j<3;j++){
      const x=207+j*12,y=97-j%2*4;
      box(x,y-11,10,13,ice,ink,white);r(x+2,y-7,6,6,amber);r(x+3,y-7,1,4,gold);
    }
    // A little galaxy in Mathematics's glass.
    e(284,97,8,2,ice);r(283,86,3,11,ice);
    e(284,80,11,11,ice);r(273,67,23,13,ice);e(284,81,9,8,'#7745a8');
    r(275,74,19,8,'#7745a8');r(275,74,19,2,lilac);r(273,67,23,2,white);
    line(281,76,274,62,mint,2);line(274,62,270,62,mint,2);
    for(const [x,y] of [[278,78],[288,81],[290,71],[298,64]])glint(a,x,y);
    for(const [x,y] of [[283,71],[288,65],[284,59]])e(x,y,1,1,ice);
  }
  function draw(canvas,stage,flipped=false,hats=false){
    const a=FarmPlacesArt.kit(canvas);
    if(stage==='tie')return doorway(a,flipped);
    backBar(a);
    guest(a,160,46,2);
    guest(a,34,55,0);guest(a,96,55,1);guest(a,221,55,3);
    mathematics(a,252,28,flipped);
    counter(a,stage==='hats',hats);
    const {r,e,box,line}=a;
    // Waitress's silver tray and order pad.
    e(160,98,21,4,ink);e(160,96,21,4,slate);e(160,95,18,3,ice);
    if(stage==='toast'){
      a.f([[154,94],[151,76],[169,76],[166,94]],'#95a8ba');
      r(155,77,3,15,ice);box(151,73,18,5,slate,ink,ice);box(155,69,10,5,ice);
      drinks(a);
    }else{
      box(149,78,21,18,cream,ink,white);r(152,78,15,3,copper);
      for(let i=0;i<3;i++)r(153,84+i*3,12-i*2,1,slate);
      line(164,92,174,80,ink,3);line(165,92,175,80,gold,2);
    }
  }
  return {draw};
})();
