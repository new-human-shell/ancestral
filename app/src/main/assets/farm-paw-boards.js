/* Cutaway sets. The edges of the lit floorboards are the actual edges
   used by the turn model. Each ladder joins the two planks it touches. */
'use strict';
window.FarmPawBoards=(()=>{
  const A=FarmPawPaint,T=FarmPawStages;
  const N=FarmArt.noise;
  const {night,black,wine,brick,red,vermilion,blush,ink,navy,slate,lavender,silk,mauve,plum,rain,sea,sky,pale,glass,
    teal,pool,fir,leaf,jade,mint,lime,aqua,wood,cocoa,oak,clay,honey,rust,amber,peach,gold,lemon,butter,milk,white}=A.p;
  const X=p=>16+32*T.xs(p),Y=p=>102-34*T.level(p);
  const cell=(x,y)=>Math.min(6,Math.max(0,Math.floor(x/32)))+7*Math.min(2,Math.max(0,Math.floor((103-y)/34)));
  function panels(a,x,y,w,h,c=slate){
    const {r,box}=a;
    r(x,y,w,h,c);
    for(let i=0;i<w;i+=16){
      r(x+i,y,1,h,black+'44');r(x+i+1,y,1,h,milk+'16');
      for(let j=y+5;j<y+h-3;j+=11){
        r(x+i+6,j,3,1,milk+'1a');r(x+i+7,j-1,1,3,milk+'1a');
      }
    }
    r(x,y+h-4,w,4,night+'78');r(x,y+h-4,w,1,milk+'36');
  }
  function arch(a,x,y,w,h,c=ink,edge=night){
    const {r,e}=a,u=Math.floor(w/2);
    e(x,y+u,u,u,edge);r(x-u,y+u,2*u+1,h-u,edge);
    e(x,y+u,u-2,u-2,c);r(x-u+2,y+u,2*u-3,h-u,c);
    r(x-u+1,y+u,1,h-u,white+'44');r(x+u-1,y+u,1,h-u,black+'62');
  }
  function pane(a,x,y,w,h,phase=0){
    const {r,line,box}=a;
    box(x-2,y-2,w+4,h+4,wood,night,clay);
    const sky=A.skies[phase];
    for(let j=0;j<6;j++)r(x,y+Math.floor(h*j/6),w,Math.ceil(h/6),sky[j]);
    for(let u=x;u<x+w;u+=5){
      const v=y+h-2-N(u,x)%Math.min(8,h);
      r(u,v,Math.min(5,x+w-u),y+h-v,navy);
      if(u+2<x+w&&N(u,x)%3)r(u+1,v+1,1,1,gold);
    }
    line(x+1,y+h*.7,x+h*.3,y+1,white+'26',2);
    r(x+Math.floor(w/2),y,2,h,night);r(x,y+Math.floor(h*.45),w,2,night);
    r(x-3,y+h+1,w+6,1,clay);
  }
  function room(a,hue=plum,phase=0){
    const {r}=a;
    panels(a,0,0,224,104,hue);
    for(const x of [0,64,156,220]){
      r(x,0,4,104,night+'8c');r(x,0,1,104,lavender);
    }
    for(const x of [30,100,168])pane(a,x,6,25,23,phase);
    r(0,0,224,3,night);
  }
  function kitchen(a,g){
    const {r,e,f,box,line,kettle,plant,pages,cup,lamp,n}=a;
    room(a,'#5a3f65',0);
    f([[31,12],[53,12],[90,67],[51,67]],silk+'21');
    pane(a,36,41,26,20,1);pane(a,164,41,25,20,1);
    arch(a,111,41,46,27,navy,wood);
    box(89,50,45,15,'#463659',night);
    // A little enamel range, warm pans and a cooling tea towel.
    box(78,79,68,24,wine,night,vermilion);
    for(const x of [83,119]){
      box(x,85,22,16,brick,night,red);
      r(x+3,88,16,2,honey);r(x+4,93,14,6,wine);
      for(let j=0;j<4;j++)r(x+5+j*3,95,2,3,(j+n)%3?amber:rust);
    }
    kettle(89,80,sky);box(120,74,17,6,cocoa);r(126,72,19,2,oak);
    plant(69,34);plant(151,68);plant(202,34);
    box(103,14,18,16,night,clay);
    for(let j=0;j<3;j++)r(105,17+j*4,14,2,slate);
    for(const x of [12,181]){r(x,3,1,15,black);lamp(x,18,plum);}
    for(const x of [33,180]){
      box(x,92,14,11,oak);r(x+5,93,2,7,honey);
      line(x+3,92,x+10,99,clay);
    }
    box(96,62,33,9,red,wood,milk);
    for(let j=0;j<8;j++)r(98+j*4,63,2,7,milk+'9d');
    r(97,65,30,2,milk+'99');
    cup(102,62,milk,true);
    pages(145,34,16,lavender);
  }
  function pipes(a,g){
    const {r,e,f,box,line,ring,text}=a;
    room(a,teal,1);
    r(0,40,224,62,pool);
    for(let j=0;j<7;j++){
      const x=X(j),u=X(g.horn(j));
      r(x-4,38,8,21,black);r(x-3,38,6,21,oak);r(x-2,38,2,21,honey);
      line(x-2,58,u-2,75,night,5);line(x-1,59,u-1,75,cocoa,3);
      line(x-1,59,u-1,75,honey);
      f([[x-7,62],[x-3,54],[x+3,54],[x+7,62]],honey);
      e(x,62,7,2,black);e(x,62,5,1,wood);
      e(u,75,6,2,black);e(u,74,5,1,honey);
      box(x-5,41,11,10,ink,night,gold);text(x,44,String(j+1),milk);
      r(x-12,80,1,20,slate);r(x+11,80,1,20,ink);
      r(x-16,102,32,10,night);r(x-16,102,32,2,oak);
      text(x,105,String(j+1),j===1?lemon:silk);
    }
    for(const x of [25,194]){
      box(x-7,17,15,16,wine,night,lavender);
      r(x-5,19,11,11,brick);ring(x,29);
    }
    box(95,1,35,35,wine,black,clay);arch(a,112,4,26,30,black,oak);
    for(const x of [68,146]){r(x,0,1,17,honey);ring(x,24);}
  }
  function stop(a,g){
    const {r,f,line,box,pages,text,plant,air,city}=a;
    air(1,81,[137,20,11]);city(81,slate,39,4,butter);city(82,navy,25,8);
    // The elevated station has people-sized doorways behind the hatches.
    for(const x of [22,74,143,198]){
      r(x-4,34,9,68,night);r(x-3,35,2,67,slate);r(x+3,35,2,67,black);
      line(x,54,x+12,38,night,2);line(x,54,x-13,38,night,2);
      r(x-6,96,13,8,ink);
    }
    for(const x of [36,164]){
      box(x,8,24,26,wood,night,honey);
      for(let j=0;j<2;j++){
        for(let i=0;i<6;i++)r(x+3+i*3,13+j*11,2,9,[red,sky,amber,leaf,silk,gold][(i+x+j)%6]);
        r(x+2,20+j*10,20,2,oak);
      }
    }
    box(60,4,39,12,ink,black,gold);text(79,8,'SUNDAYS',butter);
    r(0,100,224,12,ink);r(0,103,224,1,slate);
    for(let i=0;i<7;i++){
      r(i*32+2,105,27,2,clay);r(i*32+14,105,5,2,gold);
      r(i*32+9,34,1,34,navy);
    }
    for(let i=0;i<3;i++)pages(101,67-i*5,18,[red,rain,leaf][i]);
    plant(4,68);plant(219,68);
    box(100,44,24,10,teal,night,pale);
    for(const x of [9,110,210]){
      const d=g.b?-1:1;
      f([[x+5*d,91],[x-3*d,87],[x-3*d,95]],pale+'6c');
    }
  }
  function viewer(a,g){
    const {r,e,f,box,line,star,film,air,city}=a;
    air(2,96,[112,27,14]);city(98,slate,49,3,milk);
    r(0,0,224,102,night+'64');
    for(const x of [5,57,90,133,165,217]){
      r(x-2,0,6,102,night);r(x-1,0,1,102,mauve);r(x+1,0,1,102,slate);
    }
    for(const [x,y] of [[9,2],[76,39],[142,4],[175,73]]){
      f([[x,y],[x+13,y],[x+1,y+25],[x-5,y+25]],pale+'20');
      line(x+15,y,x+4,y+24,white+'4d');
    }
    box(96,2,33,31,pool,night,clay);
    box(100,6,25,23,night,slate,lavender);
    film(65,21,9,mauve);film(72,21,6,silk);
    box(59,27,21,6,ink,night,lavender);
    for(const x of [76,142]){
      r(x,78,2,22,night);r(x-4,80,9,6,ink);r(x-3,80,6,2,rain);
    }
  }
  function chimney(a,g){
    const {r,e,f,box,line,air,city,n}=a;
    air(2,103,[180,22,13]);city(103,mauve,51,5,butter);city(103,navy,32,9);
    for(const x of [10,198]){
      box(x,77,15,28,wine,night,clay);
      for(let j=0;j<3;j++)r(x+1,82+j*7,13,1,brick);
      box(x-2,72,19,7,brick,night,honey);
    }
    for(const off of [0,115]){
      f([[off+15,34],[off+45,5],[off+85,5],[off+99,34]],wine);
      for(let j=0;j<5;j++){
        const x=off+44-j*5;
        r(x,9+j*5,43+j*7,2,j===0?clay:brick);
        for(let k=0;k<5;k++)r(x+3+k*8,10+j*5,1,4,wood);
      }
    }
    box(102,10,21,24,brick,night,blush);
    for(let j=0;j<3;j++){r(103,16+j*6,19,1,wood);r(j%2?110:116,11+j*6,1,5,wood);}
    box(99,8,27,6,wood,night,honey);
    line(43,68,182,68,night,2);line(43,70,182,70,honey);
    r(42,73,141,2,night);
    for(let x=46;x<180;x+=7)r(x,70,2,4,cocoa);
    for(const x of [48,176]){r(x-3,70,7,31,night);r(x-2,70,2,31,rain);}
    for(const x of [78,145])line(x,73,x+(x<100?-27:27),95,night,3);
  }

  function movie(a,g){
    const {r,e,f,box,film,chair}=a;
    panels(a,0,0,224,103,wine);
    box(56,7,112,82,slate,black,lavender);
    box(61,10,102,75,navy,night,pale);
    e(112,41,25,22,'#5f699b');e(115,40,23,21,navy);
    for(let row=0;row<3;row++)for(let x=7+row%2*7;x<224;x+=20){
      const y=83+10*row;
      e(x,y,9,6,black);e(x,y,7,5,row===2?wine:brick);
      r(x-5,y-3,11,1,vermilion+'66');
    }
    for(let i=0;i<6;i++){
      const x=4+i*8;
      for(const v of [x,224-x]){
        e(v,21,6,39,i%2?wine:brick);r(v-1,2,2,51,red+'6e');
        f([[v-4,55],[v+4,55],[v+8,100],[v-8,100]],wine);
      }
    }
    r(0,95,224,8,night);
    for(const x of [10,215])film(x,16,12,mauve);
    r(0,0,224,103,black+'43');
    for(const p of g.cover){
      const x=X(p),y=Y(p);
      arch(a,x,y-28,28,28,ink,sea);
      r(x-14,y-15,2,14,aqua);r(x+13,y-15,2,14,aqua);
      r(x-10,y-25,20,2,pale);
    }
  }
  function chairs(a,g){
    const {r,box,pages,plant,chair}=a;
    room(a,'#413b55',4);
    for(const x of [15,74,142,204]){
      r(x,10,9,93,wood);r(x+1,10,1,92,clay);r(x+7,10,2,92,night);
      box(x-2,25,13,10,cocoa,night,honey);
    }
    for(let i=0;i<9;i++){
      const x=12+25*i;
      chair(x,67,i%3===0?sea:leaf);
      chair(x+3,88,ink);
    }
    r(0,70,224,32,night+'88');
    for(const x of [45,171])plant(x,34);
    box(99,2,26,33,navy,night,honey);
    for(let j=0;j<8;j++)r(101,4+j*4,22,2,j%2?slate:rain);
    pages(110,68,18,red);
  }
  function darkroom(a,g){
    const {r,e,f,box,line,pages,film,air,city}=a;
    air(3,67,[112,16,14]);city(67,slate,35,10);city(67,plum,22,7);
    for(const x of [1,206]){
      r(x,0,17,104,ink);r(x+1,0,2,104,lavender);
      for(let j=0;j<12;j++)r(x+6,4+j*8,6,4,night);
    }
    r(0,39,224,63,night+'53');r(0,70,224,32,ink);
    for(let j=0;j<7;j++){
      const x=7+j*31,y=80+j%3*3;
      line(x,73,x+32,73,wood);
      box(x,y-5,20,20,lavender,night,milk);
      r(x+3,y-3,14,13,navy);
      e(x+9,y+2,3,3,j%2?mauve:silk);e(x+9,y+9,5,3,plum);
      r(x+8,73,2,y-76,peach);
    }
    film(69,24,8,lavender);film(159,18,12,mauve);
    r(107,1,10,33,night);r(109,1,4,33,wood);
    for(let i=0;i<5;i++){r(99+i*2,5+i*4,26-i*4,3,ink);r(99+i*2,5+i*4,26-i*4,1,slate);}
  }
  function small(a,g){
    const {r,e,f,box,line,plant,pages,air,city,n}=a;
    const {look}=g.studio;
    if(look===0){
      room(a,wood,3);
      for(let j=0;j<14;j++){
        e(8+j*16,1,9,6,butter);e(8+j*16,2,6,3,milk);
        r(8+j*16,0,2,3,[red,sea][j%2]);
      }
      for(const x of [29,99,165]){pages(x,63,16,rust);pages(x-4,68,23,vermilion);}
    }else if(look===1){
      air(4);city(108,teal,51,2,lemon);
      for(let j=0;j<7;j++){
        const x=X(j);
        r(x,0,2,106,slate);
        line(x-31,2,x,32,pale+'65');
        if(j%2)plant(x,99,2);
        plant(x+10,68);
      }
      for(let j=0;j<31;j++)r(N(j,4)%224,(N(j,3)+n)%112,2,1,milk);
    }else if(look===2){
      air(0,112,[131,22,11]);city(112,slate,72,6);city(112,navy,40,8);
      for(let x=28;x<224;x+=54){
        r(x,0,4,107,night);r(x+1,0,1,107,slate);line(x-8,21,x+10,10,night,2);
      }
      for(let j=0;j<2;j++)r(0,8+j*7,224,1,night);
    }else{
      air(2,78,[178,16,19]);city(82,navy,49,9,peach);
      r(0,82,224,27,pool);
      for(let j=0;j<80;j++){
        const x=N(3,j)%223;
        r((x+Math.floor(n/3))%224,82+N(7,j)%22,1+j%6,1,j%3===1?rain:slate);
      }
      for(let j=0;j<27;j++){
        const x=(N(j,63)+n)%224,y=(N(j,8)+n*4)%112;
        line(x,y,x-1,y+4,pale+'87');
      }
    }
    r(0,0,224,112,black+'55');
  }
  const scenes=[kitchen,pipes,stop,viewer,chimney,movie,chairs,darkroom,small];
  function floor(a,x,y,c=clay,light=butter){
    const {r,f}=a;
    r(x-16,y,32,7,night);r(x-15,y+1,30,4,c);
    r(x-15,y+1,30,1,light);
    r(x-14,y+3,2,1,black+'a4');r(x+12,y+3,2,1,black+'a4');
    r(x-10,y+4,19,1,wine+'6e');
    if(y<96){
      f([[x-14,y+6],[x-9,y+6],[x-14,y+11]],night);
      f([[x+14,y+6],[x+9,y+6],[x+14,y+11]],night);
    }
  }
  function ladder(a,x,y,c=aqua,light=glass){
    const {r}=a;
    r(x-6,y-34,13,34,night+'81');
    for(let i=0;i<5;i++){
      r(x-5,y-30+i*6,11,3,night);r(x-5,y-30+i*6,11,1,light);
    }
    for(const q of [x-6,x+5]){
      r(q-1,y-35,4,35,night);r(q,y-34,2,34,c);r(q,y-34,1,34,light);
      r(q,y-36,2,3,light);
    }
  }
  function paint(a,g){
    scenes[g.i](a,g);
    for(const p of g.floor){
      const c=g.i===5?sea:g.i===8?[clay,leaf,rain,plum][g.studio.look]:oak;
      floor(a,X(p),Y(p),c,g.i===5?pale:butter);
    }
    for(const p of g.stairs)ladder(a,X(p),Y(p));
    if(g.i===4){
      for(const x of [48,176])ladder(a,x,102,sky,pale);
      for(const x of [80,144])ladder(a,x,68,gold,lemon);
    }
  }
  return {X,Y,cell,panels,arch,pane,room,scenes,floor,ladder,paint};
})();
