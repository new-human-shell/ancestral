/* The eight harbors. The same windows can be seen from the wharf,
   the room above it and the water below. Only moving details are
   repainted while the crew walks. */
'use strict';
window.FarmSkyDocksArt=(()=>{
  const S=FarmSky,A=FarmSkyArt,F=FarmSkyFilm,H=FarmSkyHands;
  const {noise}=FarmArt;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  const {pulse,sparkle}=A;
  const palette=[
    [plum,wood,sand,red,gold],[deep,teal,pool,orange,pearl],[violet,wine,rust,red,cloud],
    [pine,green,lime,mint,cream],[plum,rust,sand,green,lime],[ink,royal,sky,rust,cream],
    [ink,grape,iris,gold,mist],[violet,wood,sand,pearl,pink]
  ];
  const names=['ROOFS','BELL BUOY','CINEMA','GLASSHOUSE','SCHOOL','KITE WORKS','LIBRARY','HIGH AND DRY'];
  const signs=['VANE','BELLS','BOOTH','SEEDS','CLASS','LOFT','BOOKS','RUTH'];
  function plaque(a,x,y,t,c=ink,light=cream){
    const w=14+t.length*4;
    a.box(x-w/2,y,w+1,13,c,black,light);
    a.r(x-w/2+2,y+6,2,2,gold);a.r(x+w/2-3,y+6,2,2,gold);
    a.text(x,y+4,t,pearl);
  }
  function timber(a,x,y,b,d=12,c=wood){
    const {r,box,e}=a;
    box(x-Math.floor(d/2),y-b,d,b,c,ink,sand);
    r(x-3,y-b+2,1,b-4,sand);r(x+2,y-b+2,3,b-4,plum);
    for(let j=0;j<3;j++)r(x-Math.floor(d/2)-1,y-b+6+j*2,d+2,2,j%2?wood:cream);
    e(x-1,y-b,Math.floor(d/2),2,ink);e(x-1,y-b-1,Math.floor(d/2)-1,2,sand);
    r(x-3,y-b-1,4,1,wood);
  }
  function flags(a,x,y,u,v,c,d=cream){
    const {r,f,line}=a;
    const k=Math.round((u-x)/13);
    let last=[x,y];
    for(let i=1;i<=k;i++){
      const b=i/k,h=x+(u-x)*b,j=y+(v-y)*b+14*Math.sin(b*Math.PI);
      line(...last,h,j,ink);
      if(i<k){
        f([[h-4,j],[h+5,j],[h,j+10]],black);
        f([[h-3,j+1],[h+4,j+1],[h,j+8]],i%2?c:d);
      }
      last=[h,j];
    }
  }
  function branch(a,x,y,q,j=1){
    const {r,e,line}=a;
    e(x,y,2*q,q,pine);
    for(let k=0;k<14;k++){
      const u=x-2*q+noise(j+k,89)%(4*q),v=y-q+noise(j+k,43)%(q+5);
      const z=Math.round(q/3)+noise(k,22)%9;
      e(u,v,z,z,pine);e(u-1,v-3,z-1,z-2,green);
      r(u-3,v-z,6,2,lime);r(u-4,v-z+2,2,2,mint);
      if(k%6===0)e(u+1,v+z-2,2,2,orange);
    }
  }
  function windowBox(a,x,y,z=1,lit=true){
    const {box,r}=a;
    box(x-8*z,y-19*z,16*z,20*z,deep,ink,pool);
    r(x-6*z,y-16*z,12*z,15*z,lit?gold:sea);
    r(x-6*z,y-16*z,12*z,9*z,lit?cream:blue);
    r(x-5*z,y-16*z,2*z,15*z,lit?pearl:pool);
    r(x-z,y-17*z,2*z,17*z,plum);r(x-6*z,y-10*z,12*z,2*z,ink);
    r(x-9*z,y,18*z,2*z,ink);r(x-8*z,y,16*z,z,sand);
  }
  function tile(a,x,y,w,h,c,d,lit){
    const {f,line,r}=a;
    f([[x-w*.5-6,y+3],[x,y-h-5],[x+w*.5+6,y+3]],black);
    f([[x-w*.5,y],[x,y-h],[x+w*.5,y]],d);
    f([[x-w*.5,y],[x,y-h],[x+w*.2,y]],c);
    for(let j=0;j<Math.floor(h/5);j++){
      const q=h?j*5/h:0;
      let u=x-w*.49*(1-q),v=y-1-j*5;
      r(u,v,w*.97*(1-q),1,ink);
      for(let k=u;k<x+w*.49*(1-q);k+=11)r(k,v,1,4,'#18112a66');
      r(u,v-1,6,1,lit);
    }
    line(x-w*.5,y,x,y-h,lit);
    r(x-w*.5-3,y,w+6,2,ink);
  }
  function dial(a,x,y,s){
    const {r,e,f,line}=a;
    e(x,y,s+2,s+2,ink);e(x,y,s,s,wood);e(x,y,s-2,s-2,gold);e(x,y,s-4,s-4,pearl);
    for(let i=0;i<12;i++){
      let t=i*Math.PI/6;r(x+Math.cos(t)*(s-6),y+Math.sin(t)*(s-6),2,2,plum);
    }
    line(x,y,x-3,y-s+7,ink,2);line(x,y,x+s-7,y+3,wine,2);e(x,y,2,2,black);
  }
  function rooftops(a,n){
    const {w,r,e,f,line,box}=a;
    if(!n){
      for(let i=-1;i<8;i++){
        const x=33+i*76,y=76+noise(i,7)%23;
        box(x-33,y,67,54,i%2?wood:grape,ink,sand);
        box(x-27,y-26,10,36,wood,ink,red);
        tile(a,x,y+9,69,29,i%2?rust:iris,i%2?wine:grape,pink);
        windowBox(a,x-15,y+31);windowBox(a,x+14,y+31,1,i%3);
        line(x-17,y-13,x+57,y-23,ink);
        for(let j=0;j<3;j++){
          let u=x+j*17,v=y-15-2*j;
          r(u,v,13,20,ink);r(u+1,v+1,11,18,[cream,cloud,mint][j]);
          r(u+2,v-2,2,4,wood);r(u+9,v-2,2,4,wood);
        }
      }
    }else if(n===1){
      F.lighthouse(a,141,110,1,4);
      for(let j=0;j<3;j++){
        let x=309+j*73,y=119-j*6;
        r(x,y-54,3,47,ink);
        f([[x,y-54],[x-29,y-11],[x,y-11]],plum);
        f([[x-2,y-48],[x-26,y-13],[x-2,y-14]],j%2?cloud:pearl);
        f([[x+3,y-41],[x+19,y-18],[x+3,y-15]],gold);
        f([[x-32,y-9],[x+24,y-9],[x+12,y],[x-19,y]],ink);
        r(x-30,y-8,52,3,j%2?red:mint);r(x-28,y+1,53,1,pool);
      }
      for(let j=0;j<4;j++){
        let x=20+j*40,y=121-(j%3)*6;
        A.buoy(a,x,y,0);
      }
    }else if(n===2){
      for(let x of [123,400]){
        box(x-93,46,185,85,wine,black,orange);box(x-79,50,157,79,grape,ink,red);
        for(let j=0;j<13;j++){
          r(x-76+12*j,53,9,71,red);r(x-76+12*j,53,5,71,rust);
        }
        box(x-55,60,111,54,pearl,ink,cream);
        for(let j=0;j<15;j++)r(x-86+j*12,48,4,4,bright);
        F.whale(a,x,88,6,.54,false);
        f([[x-55,61],[x-27,61],[x-43,92],[x-55,106]],wine);
        f([[x+55,61],[x+28,61],[x+43,92],[x+55,106]],wine);
      }
    }else if(n===3){
      for(let i=0;i<4;i++){
        const x=10+143*i;
        e(x,119,87,69,deep);e(x,119,84,66,teal);e(x,119,81,64,pool);e(x,119,79,62,mint);
        for(let j=-4;j<=4;j++){
          r(x+j*17,120-Math.sqrt(64**2-(j*13)**2),2,70,pine);
          line(x+j*17,121-Math.sqrt(64**2-(j*13)**2),x+j*17,119,pearl);
        }
        r(x-68,86,136,2,teal);r(x-78,97,156,1,green);
        for(let j=0;j<3;j++)branch(a,x-48+49*j,112,11+j*3,i+j+1);
      }
    }else if(n===4){
      for(let i=0;i<6;i++){
        const x=32+i*98;
        r(x-9,43,22,99,plum);r(x-7,55,7,80,wood);
        line(x,102,x+30,50,plum,8);line(x,80,x-25,55,plum,6);
        branch(a,x-7,51,24,i);branch(a,x+17,68,17,i);
        if(i%2===0){
          box(x-22,68,55,43,wood,ink,sand);tile(a,x+5,71,57,18,rust,wine,cream);
          windowBox(a,x-6,94,1,true);windowBox(a,x+18,94,1,true);
          line(x+20,100,x+60,117,sand,3);
        }
      }
    }else if(n===5){
      for(let j=0;j<10;j++){
        const x=(j*161)%528,y=36+noise(j,9)%56;
        line(x-22,125,x+11,y+15,pearl);line(x+11,y+15,x,y,cream);
        f([[x-11,y],[x,y-13],[x+12,y],[x,y+18]],ink);
        f([[x-10,y],[x,y-11],[x+11,y],[x,y+16]],j%2?red:blue);
        f([[x-10,y],[x,y-11],[x,y],[x,y+16]],j%2?cream:mint);
        for(let k=0;k<3;k++)r(x+8-k*3,y+16+k*6,6,3,gold);
      }
    }else if(n===6){
      for(let j=0;j<8;j++){
        const x=j*76,y=41+noise(j,54)%25;
        box(x-31,y,63,130-y,violet,black,grape);
        for(let k=0;k<3;k++){
          const v=y+17+k*19;
          for(let h=0;h<7;h++){
            const u=x-28+h*8,z=noise(h,k+j)%8;
            r(u,v-15+z,6,15-z,[teal,blue,red,rust,wood,grape][noise(j*h,k+j)%6]);
            r(u+1,v-3,4,1,gold);
          }
          r(x-31,v,62,2,wood);
        }
        e(x,y-7,2,3,gold);r(x-23,y-5,46,4,plum);
      }
    }else{
      for(let i=0;i<10;i++){
        const x=i*61,y=65+noise(i,93)%33;
        box(x-29,y,59,135-y,i%2?sand:cloud,plum,cream);
        tile(a,x,y,58,14,plum,grape,pink);
        windowBox(a,x+14,y+24);windowBox(a,x-10,y+24);
      }
      dial(a,374,62,32);
      r(0,111,w,12,cream);r(0,114,w,9,sand);
      for(let i=0;i<104;i++)r(noise(i,56)%w,112+noise(i,23)%11,11,1,i%2?white:cloud);
    }
  }
  function seaFloor(a,n){
    const {r,e,f,w,h,line}=a;
    const dark=[royal,teal,violet,deep,pine,wine,black,plum][n];
    const gleam=[pool,mint,pink,lime,gold,orange,silver,cream][n];
    a.fade(0,140,[pool,blue,dark,deep,ink]);r(0,125,w,h-125,black);
    for(let i=0;i<9;i++){
      const x=13+65*i;
      f([[x,0],[x+48,0],[x-9,131],[x-82,131]],'#b5ffe229');
      e(x+17,105,42,31,deep);e(x+17,118,40,37,ink);
      for(let j=0;j<8;j++)r(x-8+noise(i,j)%55,78+noise(j,5)%25,1,2,pool);
    }
    for(let i=0;i<11;i++){
      const x=15+i*51;
      r(x+1,25,5,99,black);r(x+4,28,5,99,deep);
      for(let j=0;j<6;j++)r(x-4,38+j*14,14,3,blue);
      for(let j=0;j<4;j++){
        let u=x+13+j*9,y=54+noise(i,9+j)%56;
        line(u,118,u+2,y,dark,3);
        for(let k=0;k<6;k++){
          const d=k%2?1:-1,v=y+7*k;
          f([[u+1,v+7],[u+1+d*5,v],[u+1+d*7,v-5],[u+2,v+4]],k%3?teal:pool);
        }
        e(u+3,y,2,2,gleam);
      }
      for(let j=0;j<8;j++){
        let u=x+noise(7*i,j)%53,v=111+noise(i,30+j)%11;
        e(u,v,8,8,black);e(u,v-3,7,6,dark);e(u+1,v-5,4,2,blue);
      }
    }
    r(0,0,w,21,ink);
    for(let x=0;x<w;x+=30){r(x,0,29,22,dark);r(x,19,29,2,black);}
    for(let x=15;x<w;x+=51){r(x-12,10,33,16,black);r(x-8,15,25,9,plum);r(x-6,21,21,1,wood);}
    for(let i=0;i<39;i++)r(noise(i,52)%w,29+noise(i,33)%53,3,1,pool);
    F.whale(a,175+noise(n,4)%158,59,1,.67,!S.state().ending);
  }
  function boards(a,n,kind){
    const {w,r,e,line,box,f}=a;
    const [dark,mid,light,trim,hot]=palette[n],deeply=kind==='deep',up=kind==='upper';
    const rim=deeply?royal:up?dark:plum;
    const floors=[['#d98655','#c87954','#e2935c'],['#359292','#3c8794','#4a969e'],
      ['#ab5a63','#b36261','#ca7173'],['#649a6e','#689b69','#74ae78'],
      ['#c98058','#c2754b','#cf895c'],['#7276b2','#685993','#78619b'],
      ['#896288','#825985','#91658e'],['#dba067','#d79769','#e29d78']][n];
    const timber=deeply?['#26537d','#2b4d79','#26436c']:floors;
    r(0,118,w,166,rim);
    for(let j=0;j<14;j++){
      const y=119+j*12;
      for(let i=-1;i<=9;i++){
        const width=70+(n%2)*9,x=i*width-18*(j%3);
        r(x,y,width-1,11,timber[noise(i,j)%3]);r(x+1,y,width-2,1,'#ffeb9926');
        r(x+noise(i,13)%35,y+noise(i+j,2)%5+3,17,1,shadow);
        r(x+2,y+4,2,2,rim);r(x+width-6,y+4,2,2,rim);
      }
    }
    if(up){
      box(161,140,207,111,ink,rim,cream);
      box(164,143,201,105,dark,hot);box(167,146,195,99,mid,trim);
      for(let i=0;i<12;i++){
        const x=177+16*i;
        f([[x,150],[x-5,153],[x,157],[x+5,153]],hot);
        f([[x,233],[x-5,236],[x,240],[x+5,236]],hot);
      }
      for(let j=0;j<3;j++){
        const u=264,d=32-j*7,v=196;
        f([[u-d*2,v],[u,v-d],[u+d*2,v],[u,v+d]],j===0?light:j===1?dark:trim);
      }
      r(212,195,104,3,mid);r(262,169,4,54,mid);
    }
    const bg=deeply?black:up?dark:n===7?cream:sea;
    r(0,272,w,28,bg);
    for(let j=0;j<6;j++){
      const x=j*108-6;
      r(x,273,16,27,ink);r(x+2,274,12,26,rim);r(x+3,275,2,22,wood);
      if(!up&&n!==7){
        r(x-3,291,24,1,mist);r(x-6,294,18,1,blue);
      }
    }
    r(0,263,w,15,black);r(0,264,w,10,rim);r(0,264,w,2,light);
    for(let k=0;k<6;k++)r(k*114,268,71,2,shadow);
    for(let x of [0,w-15]){
      r(x,123,14,141,rim);r(x+3,123,8,141,mid);
      r(x+4,123,2,141,light);
    }
    r(215,255,99,45,ink);r(217,257,95,43,mid);
    for(let j=0;j<4;j++){r(217,257+12*j,95,9,deeply?teal:wood);r(217,257+12*j,95,1,hot);}
    for(let j of [0,1])r(224+j*78,258,2,42,ink);
  }
  function table(a,x,y,w,c=wood){
    const {r,e,box}=a;
    const left=x-w/2;
    e(x,y+1,w*.59,5,shadow);
    for(let u of [left+2,x+w/2-9]){
      box(u,y-24,7,24,c,black,sand);
      r(u+1,y-13,5,2,plum);
    }
    box(left-1,y-24,w+3,14,c,black,cream);
    r(left+1,y-15,w-1,3,ink);r(left,y-13,w+1,2,sand);
    r(left+2,y-23,1,7,cream);r(left+w-4,y-23,1,7,cream);
  }
  function pages(a,x,y,z=1){
    const {r,box,f,line}=a;
    for(let j of [-1,1]){
      const q=j===1?x:x-17*z;
      box(q,y-14*z,18*z,16*z,red,ink,cream);
      f([[x,y-13*z],[x+5*j*z,y-17*z],[x+15*j*z,y-17*z],[x+15*j*z,y-3*z],[x+3*j*z,y-3*z],[x,y]],pearl);
      for(let i=0;i<4;i++)r(q+4*z,y-(13-i*2)*z,(i%2?6:9)*z,z,i===0?rust:wood);
    }
    r(x-1,y-z*13,z,z*14,sand);
    r(x+3*z,y-z*4,3*z,z*8,wine);r(x+3*z,y-3*z,z,z*6,red);
  }
  function wheel(a,x,y,d,teeth=8){
    const {e,r,line}=a;
    e(x,y,d+2,d+2,ink);e(x,y,d,d,sand);e(x,y,d-2,d-2,wood);e(x,y,d-4,d-4,deep);
    for(let j=0;j<teeth;j++){
      const u=Math.sin(Math.PI*2*j/teeth),v=Math.cos(Math.PI*2*j/teeth);
      line(x,y,x+u*d,y+v*d,gold,2);
      r(x+u*(d+2)-2,y+v*(d+2)-2,5,5,ink);r(x+u*(d+2)-1,y+v*(d+2)-1,3,3,sand);
    }
    e(x,y,6,6,ink);e(x,y,4,4,gold);e(x-1,y-1,2,2,plum);
  }
  function tower(a,n){
    const {r,e,f,line,box,w}=a;
    const [dark,mid,light,trim,hot]=palette[n];
    e(265,125,76,11,shadow);
    box(199,41,131,87,dark,black,cream);
    for(let i=0;i<10;i++){
      let x=202+13*i;
      r(x,43,10,80,mid);r(x,47,2,76,'#ffffdf23');
    }
    for(let x of [199,228,293,323]){r(x,51,7,76,black);r(x+1,52,4,74,dark);r(x+1,51,2,75,light);}
    for(let x of [217,311])windowBox(a,x,103);
    box(236,61,56,67,dark,ink,hot);
    r(241,66,46,59,black);r(244,68,40,57,ink);
    for(let i=0;i<6;i++){
      const u=244+i*7;r(u,73,6,49,i%2?light:mid);
      r(u,78,6,40,shadow);
    }
    const v=n===2||n===6;
    if(v){
      box(192,22,145,43,trim,ink,cream);
      box(199,28,131,31,dark,black,hot);
      for(let j=0;j<12;j++){r(195+12*j,24,4,3,gold);r(195+12*j,60,4,3,gold);}
      for(let j=0;j<3;j++)r(177-6*j,33+j*8,186+12*j,4,dark);
      box(204,32,121,24,mid,ink,cream);a.text(264,42,names[n],hot);
      if(n===6)pages(a,263,25);
    }else if(n===3){
      e(264,56,73,44,ink);e(264,54,70,41,green);e(264,54,66,38,mint);
      for(let j=-3;j<=3;j++)line(264+15*j,21+Math.abs(j)*3,264+21*j,74,pine,2);
      r(196,49,138,3,teal);
      branch(a,208,70,14,8);branch(a,320,69,14,2);
    }else{
      tile(a,264,61,154,39,trim,dark,hot);
      if(!n||n===5){
        r(263,1,3,27,ink);
        f([[266,3],[292,9],[266,14]],ink);f([[266,4],[288,9],[266,13]],trim);
      }else if(n===1)wheel(a,264,39,14);
      else if(n===7)dial(a,264,40,19);
      else if(n===4){branch(a,201,42,15,8);branch(a,321,53,16,9);}
    }
    box(241,78,47,49,ink,black,wood);r(244,82,40,44,deep);
    r(247,82,21,42,black);r(268,82,13,42,mid);
    r(268,82,2,42,cream);r(270,104,3,3,gold);
    for(let j=0;j<3;j++)box(232-4*j,119+6*j,64+8*j,7,wood,ink,cream);
    plaque(a,264,69,signs[n],dark,hot);
  }

  function dock(a,n){
    const {r,e,f,line,box,w}=a,[dark,mid,light,trim,hot]=palette[n];
    for(let j of [19,160,365,511])timber(a,j,127,48);
    flags(a,12,79,205,55,trim,hot);flags(a,327,55,513,79,trim,hot);
    tower(a,n);
    e(75,144,38,7,shadow);e(75,139,31,7,ink);e(75,137,27,6,wood);
    box(50,100,51,34,dark,ink,hot);r(55,103,40,26,plum);
    for(let i=0;i<6;i++)r(57+7*i,106,4,17,wood);
    box(60,76,31,29,orange,ink,gold);r(64,79,22,21,cream);
    for(let x of [64,84])r(x,77,3,27,plum);
    f([[48,77],[75,55],[102,77]],ink);f([[54,74],[75,57],[95,74]],trim);f([[59,74],[75,58],[76,74]],hot);
    e(75,55,4,4,ink);e(75,54,3,3,gold);plaque(a,75,122,'CROSS');
    table(a,444,142,69);pages(a,444,120,1.5);plaque(a,444,125,'LOG');
    for(let x of [58,88]){
      e(x,238,20,4,shadow);box(x-9,207,20,32,wood,black,cream);
      box(x-11,220,24,9,sand,plum,cream);r(x-8,215,18,2,plum);r(x-6,221,16,4,trim);
    }
    plaque(a,73,229,'TALK');
    table(a,425,242,74);wheel(a,425,212,16);plaque(a,425,228,'TIDE');
    box(485,172,43,60,deep,ink,mint);
    for(let j=0;j<5;j++)box(489+j*7,175+j*3,7,47-6*j,blue,royal,mint);
    plaque(a,503,166,'BELOW',royal,mint);
    f([[492,194],[517,203],[492,212]],ink);f([[494,197],[513,203],[494,209]],mint);
  }
  function underside(a,n){
    const {r,e,f,line,box,w}=a;
    for(let i=0;i<5;i++){
      const [x,y]=FarmSkyDocks.lower('',i),p=i+n;
      // Five cabinets, set just inside the glass.
      e(x,y,33,6,black);
      box(x-29,y-53,59,53,teal,black,pool);
      e(x,y-46,29,24,black);e(x,y-46,27,21,pool);e(x,y-46,24,19,teal);
      box(x-24,y-44,49,37,deep,ink,teal);
      r(x-21,y-44,43,33,ink);
      r(x-19,y-42,39,25,royal);
      e(x,y-45,21,16,ink);e(x,y-45,19,14,royal);
      r(x-22,y-41,44,3,royal);
      r(x-24,y-11,49,4,silver);r(x-24,y-10,49,1,mist);
      for(let j=0;j<4;j++)r(x-28+54*(j%2),y-45+Math.floor(j/2)*40,3,3,gold);
      r(x-16,y-49,2,7,mist);r(x-14,y-51,2,3,pearl);
      plaque(a,x,y-6,H.name(H.byPort(n)[i]).toUpperCase(),ink,mint);
    }
    for(let x of [109,419])table(a,x,244,85,teal);
    e(109,218,24,4,ink);box(92,207,35,13,sand,ink,cream);
    for(let i=0;i<5;i++){
      let x=98+i*5,y=211-(noise(i,36)%15);
      box(x,y,5,214-y,wood,ink,gold);r(x+1,y,3,2,cream);
    }
    box(396,194,45,26,wood,black,cream);r(398,203,41,4,plum);
    for(let i=0;i<3;i++)box(398+i*18,196,6,23,gold,ink,cream);
    r(418,205,2,5,ink);
    plaque(a,109,231,'LISTEN',deep,mint);plaque(a,419,231,'NAMES',deep,mint);
  }
  function workshop(a,n){
    const {r,e,f,line,box,w}=a;
    const [dark,mid,light,trim,hot]=palette[n];
    for(const x of [75,264,453]){
      let z=x===264?77:51;
      r(x-z-2,17,z*2+5,103,ink);r(x-z,17,z*2+1,101,dark);
      r(x-z+2,17,z*2-3,101,mid);r(x-z+5,17,z*2-9,101,dark);
      r(x-z+8,17,z*2-15,101,'#18152b66');
      for(let u=-z+12;u<=z-12;u+=11){
        r(x+u,21,2,4,hot);
        if((u+z)%2)r(x+u,29,2,2,light);
      }
      r(x-z+5,34,z*2-9,1,light);
    }
    r(0,0,w,12,dark);r(0,10,w,2,hot);r(0,14,w,5,ink);
    for(let i=0;i<4;i++){
      const x=[-10,146,367,525][i];
      box(x-14,0,28,126,dark,ink,hot);
      r(x-6,0,5,126,mid);r(x+5,19,6,106,mid);
      r(x-15,14,31,5,light);r(x-18,23,36,4,ink);
      for(let j of [-1,1]){
        line(x,70,x+57*j,16,ink,8);line(x,66,x+53*j,18,mid,5);
        line(x,68,x+56*j,19,light);
      }
      box(x-16,113,32,13,trim,ink,hot);
      if(n===3||n===4)branch(a,x+3,31,19,i+n);
    }
    for(let i=0;i<3;i++){
      const x=[75,264,453][i],y=i===1?133:142,ww=i===1?120:90;
      table(a,x,y,ww,mid);
      let b=y-23;
      if(n===0){
        const z=i===1?60:42;
        box(x-26,b-6,53,6,red,ink,cream);
        r(x-2,b-z,5,z,ink);r(x-1,b-z,2,z-2,gold);
        r(x-22,b-z+18,45,3,ink);r(x-20,b-z+18,41,1,cream);
        const d=i===1?-1:1;
        f([[x-20*d,b-z+19],[x-32*d,b-z+8],[x-32*d,b-z+28]],wine);
        f([[x+20*d,b-z+19],[x+14*d,b-z+12],[x+28*d,b-z+18],[x+14*d,b-z+25]],gold);
        e(x,b-z+18,6,6,ink);e(x,b-z+18,3,3,gold);
        e(x,b-z,4,4,red);e(x-1,b-z-2,2,2,cream);
      }else if(n===1){
        const size=11+5*i,cy=b-17;
        for(let u of [-1,1])box(x+u*32-2,b-50,5,50,wood,ink,sand);
        box(x-39,b-55,79,8,wood,ink,sand);box(x-3,b-51,7,29,pine,black,gold);
        e(x,cy,size,size,ink);e(x,cy,size-2,size-2,gold);
        e(x-4,cy-4,4,7,cream);
        f([[x-size,cy],[x+size,cy],[x+size+3,b-4],[x-size-3,b-4]],ink);
        f([[x-size+2,cy],[x+size-2,cy],[x+size,b-6],[x-size,b-6]],sand);
        r(x-size-4,b-9,size*2+9,4,ink);r(x-size-2,b-8,size*2+5,2,gold);
        e(x,b-4,4,4,plum);e(x,b-4,2,2,gold);
      }else if(n===2){
        if(i===1){
          box(x-51,b-57,102,55,cream,black,pearl);
          F.whale(a,x,b-29,0,.52,false);
          for(let j=0;j<15;j++)r(x-46+7*j,b-8,3,3,plum);
        }else{
          box(x-22,b-23,44,23,grape,ink,cloud);
          let d=i===0?1:-1;
          box(x+27*d-7,b-20,14,13,black,ink,sky);
          wheel(a,x-15,b-38,14,6);wheel(a,x+15,b-38,14,6);
          r(x-15,b-13,18,4,red);
        }
      }else if(n===3){
        for(let j=0;j<=2;j++){
          let u=x+(j-1)*23;
          box(u-10,b-17,20,17,rust,black,orange);
          r(u-11,b-13,22,3,sand);
          for(let k=0;k<4;k++){
            const d=k%2?1:-1,v=b-23-6*k;
            r(u-1,v,3,8,pine);e(u+7*d,v-1,9,3,pine);e(u+6*d,v-2,7,2,lime);
          }
          const v=b-43;
          e(u,v-4,6,6,cream);e(u-5,v+2,5,5,cloud);e(u+5,v+2,5,5,pearl);e(u,v,4,4,[red,orange,gold][i]);
        }
      }else if(n===4){
        if(i===1){
          box(x-51,b-59,102,57,wood,black,sand);box(x-48,b-56,96,51,pine,ink,teal);
          a.text(x,b-46,'FOUR',pearl);
          for(let j=0;j<4;j++){let u=x-29+j*19;e(u,b-27,6,6,cream);e(u,b-27,5,5,pine);}
          r(x+12,b-8,15,2,white);
        }else{pages(a,x,b,1.65);e(x+23,b,6,6,red);r(x+23,b-8,2,5,pine);}
      }else if(n===5){
        f([[x-24,b-42],[x,b-64],[x+25,b-42],[x,b-8]],black);
        for(let j of [-1,1]){
          f([[x,b-61],[x+22*j,b-42],[x,b-12]],j===1?trim:[mint,gold,pink][i]);
          line(x,b-12,x+23*j,b-41,pearl);
        }
        r(x-22,b-42,45,1,cream);r(x,b-62,1,49,cream);r(x-2,b-12,4,12,red);
        box(x-30,b-10,16,9,gold,ink,cream);
      }else if(n===6){
        if(i===1)pages(a,x,b,2.6);
        else for(let j=0;j<5;j++){
          const u=x-29+j*12,z=24+noise(34,j+i)%24;
          box(u,b-z,12,z,[royal,rust,pine,sky,grape][j],black,gold);
          r(u+1,b-12,10,2,gold);r(u+3,b-z+5,5,4,cream);
        }
      }else{
        if(i===1){
          line(x,b-60,x,b,ink,4);r(x,b-60,2,55,cream);
          f([[x-50,b-39],[x,b-64],[x+51,b-39]],black);
          f([[x-43,b-41],[x,b-62],[x+44,b-41]],red);
          r(x-45,b-40,89,4,pink);
        }
        e(x,b,30,6,ink);e(x,b-3,28,5,pearl);e(x,b-4,22,3,pool);e(x,b-4,15,2,gold);
        box(x+25,b-19,9,17,red,ink,cream);r(x+31,b-27,2,14,white);
        for(let j=0;j<4;j++){let u=x-12+j*7;e(u,b-7,5,4,cream);e(u,b-9,3,2,pearl);}
      }
      plaque(a,x,y-11,FarmSkyLoft.tag(n,i),dark,hot);
    }
    table(a,92,243,97,mid);table(a,435,243,96,mid);
    box(67,191,51,30,trim,ink,pearl);line(68,192,93,211,ink,2);line(93,211,117,192,ink,2);
    e(92,209,5,5,red);e(92,208,3,3,gold);
    pages(a,435,219,1.5);plaque(a,92,230,'POST',dark);plaque(a,435,230,'PAGE',dark);
  }
  function paint(bg,kind,n){
    const {w,h}=FarmPlacesArt.kit(bg),a=FarmPlacesArt.kit(bg);
    const deepView=kind==='deep',up=kind==='upper';
    if(deepView)seaFloor(a,n);
    else{
      A.skyline(a,0,n,100);a.r(0,100,w,26,sea);
      rooftops(a,n);
      if(!up)F.canopy(a,0,10,n%2);
    }
    boards(a,n,kind);
    if(deepView)underside(a,n);else if(up)workshop(a,n);else dock(a,n);
    if(up||deepView)plaque(a,264,265,'PIER');
    for(let x of [213,316])timber(a,x,275,32);
    const quiet=!A.motion(),keys=H.byPort(n);
    let b;
    return (d,p,clock,time,sprites)=>{
      d.drawImage(bg,0,0);
      if(!b||b.d!==d)b=FarmPlacesArt.kit(d.canvas);
      const i=quiet?0:Math.floor(clock*9),{r,e,f}=b;
      if(deepView){
        for(let j=0;j<5;j++){
          const [x,y]=FarmSkyDocks.lower(keys[j],j),back=S.found(keys[j]);
          if(back){
            boxTick(b,x,y-21);
            S.person(b,keys[j],x+1,y-23,'down',0,.91);
          }else{
            FarmSkyItems.object(b,keys[j],x,y-34+pulse(i+j*7,2,.17),i,.88);
            sparkle(b,x+13,y-50,i);
          }
        }
        for(let j=0;j<21;j++){
          const x=noise(2,j)%516+pulse(i+j*8,2),y=112-(i+noise(j,5))%99;
          e(x,y,2,2,'#d9ffff69');r(x,y-1,1,1,white);
        }
      }else if(!up){
        if(!S.state().ports?.[n]||n===7&&!S.state().ending){
          e(75,89,17+pulse(i,3),17+pulse(i,3),'#ffeb6055');e(75,89,6,9,white);
          sparkle(b,75,52+pulse(i,3),i);
        }else boxTick(b,75,97);
        for(let j=0;j<4;j++)r(490+j*8,201+Math.floor(i/2+j)%3,3,2,mint);
        if(n===2){
          for(let x of [123,400])r(x-53+(i%107),61,1,51,'#fffcea5f');
        }
        if(n===7&&S.state().ending)FarmSkyTale.girl(b,365,138,i);
        if(n===3||n===4){
          for(let j=0;j<8;j++)r((j*67+Math.floor(i/2))%518,42+(i+23*j)%73,3,2,j%2?lime:mint);
        }
        const lift=S.state().ending;
        F.boat(b,264,285,i,[],!!lift);
        plaque(b,264,283,'SAIL',deep);
      }else{
        if(S.state().lofts?.[n])boxTick(b,435,203);else sparkle(b,288,55,i,gold);
        if(S.state().postcards?.[n])boxTick(b,92,184);
        for(let j=0;j<6;j++)r(32+(noise(n+8,j)+i)%464,21+noise(j,8)%47+pulse(i+j,4,.17),1,1,cream);
      }
      if(up||deepView)f([[259,281],[270,281],[264,288]],gold);
      if(!up&&n!==7){
        for(let j=0;j<11;j++){
          const x=6+((noise(n,j)+i)%504);if(Math.abs(x-264)<65)continue;
          r(x,280+noise(j,4)%20,7,1,j%2?pool:mist);
        }
      }
    };
  }
  function boxTick(a,x,y){
    a.e(x,y-5,8,8,ink);a.e(x,y-5,6,6,teal);
    a.line(x-4,y-6,x-1,y-3,white,2);a.line(x-1,y-3,x+3,y-9,white,2);
  }
  return {paint,plaque,windowBox,wheel,pages,branch,tile,dial,palette};
})();
