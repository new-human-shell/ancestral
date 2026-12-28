/* Silent intertitles, stills, and the morning after the morning.
   The city carries the marks of the decisions in Jing's notebook. */
'use strict';
window.FarmPawCards=(()=>{
  const S=FarmPawState,A=FarmPawPaint,B=FarmPawBoards,V=FarmPawTokens,T=FarmPawStages;
  const N=FarmArt.noise;
  const {night,black,wine,brick,red,vermilion,blush,ink,navy,slate,lavender,silk,mauve,plum,rain,sea,sky,pale,glass,
    teal,pool,fir,leaf,jade,mint,lime,aqua,wood,cocoa,oak,clay,honey,rust,amber,peach,gold,lemon,butter,milk,white}=A.p;
  function border(a,wide=false){
    const {r,line,w,h,n}=a;
    for(const y of [0,h-4]){
      r(0,y,w,4,black);
      for(let x=4;x<w-5;x+=10)r(x,y+1,5,2,slate);
    }
    if(wide)for(const x of [1,w-3])r(x,4,2,h-8,black);
  }
  function meteor(a,wait=0){
    const {r,line,star,n}=a,t=(n+wait)%74;
    if(t>14)return;
    const x=184-t*6,y=11+2*t;
    for(let j=0;j<6;j++)line(x+j*6,y-j*2,x+5+j*6,y-2-j*2,[white,milk,butter,blush,silk,lavender][j]);
    star(x,y,white,2);
  }
  function title(a,s,p){
    const {r,e,f,box,line,air,city,moon,star,glow,human,cat,plant,lamp,film,pages,kettle,cup,n}=a;
    const dawn=p.kind==='dawn',later=p.later;
    air(dawn?4:0,87,[148,28,16]);city(87,dawn?rain:slate,40,2,peach);city(88,dawn?slate:navy,26,4);
    f([[78,87],[117,54],[151,87]],wine);
    for(let j=0;j<6;j++){r(117-j*6,55+j*5,7+j*11,2,j===0?clay:brick);}
    box(120,46,10,26,cocoa,night,clay);
    box(119,44,12,6,brick,night,peach);
    r(125,34,1,12,night);r(125,35,12,1,night);lamp(135,43);
    star(100,21,pale,n%35<5?4:2);
    if(!dawn)meteor(a,4);
    for(const x of [25,87,172,205]){
      r(x,3,5,84,night);r(x+1,4,1,83,mauve);
    }
    r(0,16,224,3,night);r(0,19,224,1,slate);
    r(0,4,40,89,night);r(191,3,33,88,night);
    for(let j=0;j<5;j++){
      for(const x of [2+j*8,224-j*7]){
        e(x,25,7,29,j%2?plum:wine);
        f([[x-3,47],[x+2,47],[x+7,88],[x-7,88]],j%2?plum:wine);
        r(x,4,2,36,mauve+'64');
      }
    }
    r(0,85,224,27,wood);r(0,83,224,4,night);r(0,84,224,1,clay);
    // A projector with its belt draped over the far side of the desk.
    box(4,63,32,23,ink,black,lavender);film(10,54,11);film(31,50,14,silk,-n*.08);
    r(36,68,10,7,black);r(41,69,4,5,gold);box(6,73,11,8,slate);r(22,68,10,6,black);
    r(24,69,2,3,red);r(28,69,2,3,jade);
    if(!dawn)f([[45,69],[170,30],[128,83],[45,74]],milk+'19');
    human('jing',64,84,{scale:2,face:1,wave:n%48<16});
    if(later){
      a.local(145,84,2,true,()=>a.chair(0,0,brick));
      r(133,66,22,5,peach);
      for(let j=0;j<4;j++)r(137+4*j,66,2,5,rust);
    }else cat(146,83,{scale:2,face:-1,turn:true,action:n%50<4?'m':''});
    plant(205,84,2);
    for(let j=0;j<3;j++)pages(21-j*3,105-5*j,37,[rain,red,leaf][j]);
    pages(122,103,32,mauve);pages(132,98,25,red);
    a.local(82,103,2,false,()=>kettle(0,0,sky));
    cup(105,98,milk,true);if(S.watched(s).length||dawn||p.two)cup(177,97,red,true);
    line(38,104,43,103,black);line(44,103,59,100,butter);
    r(153,99,28,1,clay);
  }
  function empty(a,s,p){
    const {r,e,f,box,line,air,city,chair,plant,pages,cup,human,cat,n}=a;
    air(4,79,[161,37,18]);city(79,rain,36,2,lemon);
    for(let j=0;j<6;j++){r(33+j*32,7,3,70,wine);r(34+j*32,7,1,69,clay);}
    r(19,20,185,4,wood);r(23,73,186,7,wood);
    r(0,0,38,104,teal);r(192,0,32,104,teal);
    box(8,16,25,54,ink,night,clay);
    for(let j=0;j<4;j++){
      r(9,27+j*12,22,3,wood);
      for(let k=0;k<5;k++)r(10+k*4,18+j*12,3,9,[red,leaf,mauve,amber,sky][(k+j)%5]);
    }
    plant(206,78,2);
    r(0,78,224,34,cocoa);
    for(let y=81;y<110;y+=6)r(0,y,224,1,wood);
    for(let q=0;q<10;q++)line(q*22,78,26*q-22,110,wood);
    f([[64,78],[155,78],[191,110],[109,110]],butter+'74');
    for(let j=0;j<6;j++){
      const x=15+j*34;
      a.local(x,87,1.4,j>2,()=>chair(0,0,j%2?sea:leaf));
    }
    for(const x of [36,172])box(x,83,8,22,cocoa);
    box(31,79,158,10,wood,night,honey);
    if(s.notes[0]?.choice===1||p.guest)cup(142,79,red,true);
    cup(60,79,glass);
    pages(98,79,21,leaf);pages(95,74,21,red);
    if(p.guest){human('mira',81,82,{wave:true});human('jing',131,78,{face:-1});}
    if(p.reveal){cat(193,100,{face:-1,scale:2});e(6,103,19,15,wood);}
    else{
      r(0,0,224,112,clay+'25');r(0,0,224,7,butter);r(0,105,224,7,butter);
      r(0,6,7,100,butter);r(217,5,7,100,butter);
      for(const x of [9,213])r(x,7,1,98,night+'3e');
    }
  }
  function desk(a,s,p){
    const {r,e,f,box,line,air,city,chair,plant,pages,cup,film,human,cat,star,n}=a;
    air(0,95,[172,20,12]);city(88,navy,38,2,gold);
    B.panels(a,0,3,133,76,teal);
    box(5,9,121,60,fir,night,clay);
    for(let j=0;j<8;j++){
      const x=20+j%4*26,y=23+Math.floor(j/4)*25,seen=S.seen(s,j);
      box(x-9,y-8,21,20,seen?wood:slate,night,seen?peach:lavender);
      if(seen)film(x+1,y+1,7,j%2?mauve:gold);
      else a.text(x+1,y-1,String(j+1),glass);
      if(s.notes[j])star(x+10,y+8,lemon,2);
      if(S.finished(s,j,2))r(x-7,y+7,4,2,mint);
    }
    r(133,0,5,92,night);r(166,0,4,94,night);r(206,0,9,94,night);r(133,37,91,4,night);
    r(134,71,90,22,wine);plant(198,72,2);if(p.who)cat(154,70,{turn:true});
    if(p.who)human(p.who,122,91,{scale:2,face:1});
    r(0,78,224,34,wood);r(0,78,224,4,oak);
    for(const x of [8,26,44]){film(x,88,10,silk);r(x-10,95,22,3,black);}
    for(let j=0;j<3;j++)pages(55+3*j,105-5*j,32,[sky,brick,jade][j]);
    cup(108,96,glass,true);
    if(!p.who)cat(154,102,{turn:true,scale:2,face:-1});
    cup(189,94,red,true);
  }

  function street(a,s,p){
    const {r,e,f,box,line,air,city,plant,lamp,pages,cup,ring,chair,human,cat,star,n}=a;
    const now=p.kind==='street',focus=p.i??-1;
    air(now?2:4,89,[119,22,15]);city(79,now?slate:rain,43,55,lemon);
    if(now)meteor(a,7);
    const choice=i=>s.notes[i]?.choice;
    for(let i=0;i<8;i++){
      const x=3+27*i,y=30+(i%3)*5;
      const c=[wood,teal,plum,wine,navy,brick,fir,wood][i],u=choice(i);
      box(x,y,29,55,c,night,clay);
      r(x+2,y+2,4,47,night+'3e');
      if(i%2===1){
        f([[x-1,y],[x+14,y-13],[x+30,y]],night);
        f([[x+2,y],[x+14,y-10],[x+26,y]],brick);
      }else{box(x-1,y-5,30,6,brick,night,honey);r(x+3,y-9,4,7,wood);}
      for(let k=0;k<3;k++){
        box(x+4+7*k,y+5,6,11,u==null?slate:[lemon,blush][u]);
        r(x+5+7*k,y+9,4,1,c);
      }
      B.arch(a,x+14,61,16,22,u==null?ink:teal,night);
      r(x+18,75,2,2,butter);
      if(now){
        box(x+7,47,15,13,S.open(s,i)?c:ink,night,S.open(s,i)?gold:mauve);
        a.text(x+14,51,String(i+1),S.open(s,i)?milk:lavender);
      }
      if(i===focus||p.kind==='street'&&i===S.next(s))V.badge(a,x+14,y-14);
      if(u==null)continue;
      const j=x+14;
      if(i===0){cup(j-5,62,sky,true);if(!u)cup(j+6,62,red,true);else r(x,61,29,2,honey);}
      if(i===1){ring(j,65);if(!u)line(x,57,24,77,milk);}
      if(i===2)pages(j-8,63,17,red);
      if(i===3){r(j-6,54,13,8,pale);f([[j-6,62],[j,57],[j+6,62]],slate);}
      if(i===4){r(j,41,1,9,black);lamp(j,54);}
      if(i===5&&!u)chair(j,68,sky);
      if(i===6)r(x+1,60,26,4,u?amber:blush);
      if(i===7){box(j-6,51,13,11,black,night,honey);e(j,56,4,4,slate);e(j,56,2,2,sky);}
    }
    r(0,82,224,30,slate);r(0,82,224,1,ink);r(0,91,224,3,navy);
    for(let j=0;j<38;j++){
      const x=N(j,4)%224,y=84+N(8,j)%21;
      r(x,y,2+N(j,6)%12,1,j%2?rain:navy);
    }
    if(!now){
      for(const [j,k] of ['mira','eli','tracy','eva','breezy','vanessa','mei','jing'].entries()){
        if(!s.notes[j])continue;
        human(k,16+27*j,90,{face:j<4?1:-1,wave:j===focus});
      }
    }
    const t=n%200;
    cat(now?13+(t<100?2*t:398-2*t):123,104,{walk:now,face:t<100?1:-1,turn:!now,scale:now?1:2});
  }
  function booth(a,s,p){
    const {r,e,f,box,line,air,city,film,human,cat,chair,cup,pages,star,n}=a;
    air(1,70,[77,19,14]);city(70,slate,31,22);
    for(const x of [0,34,74,109,143,175,210]){r(x,0,6,76,black);r(x+1,1,1,69,slate);}
    r(0,23,224,4,ink);
    r(0,65,224,47,ink);r(0,65,224,2,lavender);
    for(const x of [0,166]){r(x,0,58,91,wine);r(x+4,0,3,84,plum);}
    for(let j=0;j<4;j++)for(const x of [11,173]){
      box(x,7+j*14,39,13,navy,black,cocoa);
      for(let i=0;i<3;i++)film(x+7+i*12,14+j*14,5,j%2?lavender:mauve,1);
    }
    r(0,80,224,27,wood);
    for(const x of [65,149])a.local(x,91,2,x>100,()=>chair(0,0,brick));
    const people=p.people||['jing','mira'];
    human(people[0],68,88,{scale:2,sit:true,wave:n%66<11});
    human(people[1]||'jing',147,88,{scale:2,face:-1,sit:true,wave:n%72>55});
    box(76,75,69,10,oak,night,peach);r(80,85,5,20,night);r(135,85,5,20,night);
    cup(91,76,red,true);cup(126,75,glass,true);
    if(p.item)star(114,66,lemon,3);else pages(104,75,15,leaf);
    cat(106,102,{nap:true});a.plant(185,94,2);
    film(25,86,19,lavender);film(30,87,10,silk,-n*.08);
  }
  function hall(a,s,p){
    empty(a,s,{});
    const {r,e,f,box,line,film,human,cat,chair,cup,pages,star,n}=a;
    r(7,7,210,98,night+'6f');
    box(57,9,111,54,ink,night,butter);
    if(p.end===1){
      r(59,12,107,49,navy);r(60,14,104,44,rain);e(99,29,13,13,lemon);
      f([[61,57],[123,23],[165,57]],plum);a.lamp(128,35);
    }else if(p.end===2){
      r(60,12,105,47,night);star(86,24,pale,2);meteor(a,6);
    }else{
      r(60,13,105,46,teal);a.cat(113,57,{turn:true,scale:2});
    }
    r(0,98,224,14,ink);
    const cast=['mira','ruth','tracy','eva','breezy','tadeg','mei','jing'];
    for(let j=0;j<8;j++){
      if(!s.notes[j])continue;
      const x=19+j*27,y=91+j%2*7;
      human(cast[j],x,y,{face:j<4?1:-1,wave:(j*8+n)%64<7});
      chair(x-6,y+4,[sea,leaf,brick][j%3]);
    }
    cat(113,103,{walk:true,face:-1});
  }
  function cats(a,s,p){
    const {r,box,air,city,plant,lamp,pages,cup,film,human,cat,n}=a;
    air(2,80,[108,26,19]);city(82,mauve,39,3);city(82,navy,29,8);
    r(0,79,224,35,wood);r(0,79,224,2,honey);r(0,89,224,1,night);
    for(const x of [24,195]){r(x,0,2,52,night);lamp(x,39);}
    cat(62,96,{turn:true,scale:3,action:n%54<4?'m':''});
    cat(157,96,{turn:true,face:-1,scale:3,blue:true,action:n%54>46?'m':''});
    film(109,89,11,silk);plant(11,98);plant(208,98);
  }
  function still(a,s,p){
    const g=T.spec(p.i,p.b||0);
    const clip=S.clip(s,p.i,p.b||0);
    const v=FarmPawModel.run([g],p.start?'':clip.print||clip.film).boards[0];
    V.print(a,g,v,{plain:true,pose:true});
  }
  function paint(base,p,s,n=0){
    const a=A.kit(base,n);
    const q={title,dawn:title,empty,desk,street,after:street,booth,hall,cats,still};
    (q[p.kind]||title)(a,s,p);
    if(p.kind!=='empty'&&p.kind!=='still')border(a);
  }
  return {paint,border,meteor,title,empty,desk,street,booth,hall,cats,still};
})();
