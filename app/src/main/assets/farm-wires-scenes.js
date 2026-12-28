/* Little moving pictures. The extra exposures are physical details
   inside the scene. A person can see one before ever reading a hint. */
'use strict';
window.FarmWireScenes=(()=>{
  const A=FarmSkyArt,{pulse,sparkle}=A,P=FarmWirePan;
  const G=FarmWireFigures,{walker,hand,face,camera,photographer,step,lerp,ease,near}=G;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  function spin(a,t,secret){
    const {r,e,box,line,f}=a;
    const d=lerp(t,0,15,0,30);
    for(let i of [0,1,2,5]){
      let x=36+i*57;
      for(let u=0;u<3;u++){
        let theta=(t+7*i+3*u)*.41;
        e(x+Math.round(9*Math.sin(theta)),60+Math.round(8*Math.cos(theta)),4,4,[mist,pink,cream][u]);
      }
    }
    walker(a,0,3,314,92,'left',0,1.3);
    walker(a,0,2,26,94,'right',t%13<7?0:1,1.24);
    camera(a,40,67,plum);
    // The round door swings across the tiny dark room and catches a face.
    let w=lerp(t,0,15,6,30);
    e(206+w,59,w+4,37,ink);e(206+w,59,w+2,35,silver);
    e(206+w,59,w,33,black);e(206+w,59,w-2,30,deep);
    e(206+w,59,w-4,26,secret?blue:sea);
    if(secret)photographer(a,238,53,t===16);
    else if(t>=11){e(211+w,64,8,9,royal);e(200+w,54,9,11,royal);}
    line(207+w,36,202+w,43,white,2);r(208,50,5,17,ink);
    walker(a,0,0,172-d,104,'left',d===30?0:step(t),2.03);
    walker(a,0,1,98,106,t<11?'right':'down',0,2);
    const y=lerp(t,0,15,61,39)+pulse(t,2,.41),v=142+26-d;
    f([[77,61],[98,56],[v,y],[v+8,y+12],[91,78],[78,74]],ink);
    f([[79,62],[98,57],[v-1,y+2],[v+6,y+11],[91,76],[79,73]],cream);
    line(82,69,v+2,y+8,red,3);r(78,68,12,24,pearl);r(78,85,12,3,red);
    hand(a,v+8,70,v-2,y+4,blue);
    if(d===30)hand(a,94,73,120,68,rust);
    e(27,109,25,4,plum);box(5,92,46,17,blue,black,silver);
    for(let i=0;i<4;i++)e(10+i*11,93-i%2*5,9,6,i%2?mist:pearl);
  }
  function level(a,t,secret){
    const {r,e,box,line}=a,x=Math.round(91+t*6.9),s=Math.sin(t*.31)*4;
    walker(a,1,2,47,92,'right',0,1.19);
    walker(a,1,3,281,92,'left',0,1.3);
    walker(a,1,0,94,97,t<8?'right':'down',0,1.86);
    walker(a,1,1,248,97,t<19?'left':'down',0,1.83);
    for(let u of [70,258])box(u-4,71,10,38,wood,ink,sand);
    e(188,109,30,4,shadow);
    e(179,101,11,6,plum);box(180,96,27,10,red,ink,pink);
    face(a,169,98,9,plum,t%11===3);
    for(let i=0;i<2;i++){
      let u=189+i*10,y=secret?79+i*2:93;
      line(u,99,u+5,y,deep,7);box(u+4,y-2,12,6,gold,ink,pearl);
    }
    if(secret){r(204,75,2,5,pearl);r(208,78,2,2,gold);}
    let j=secret?-1:1;
    line(49,67-s*j,275,67+s*j,ink,11);line(49,68-s*j,274,68+s*j,wood,8);
    line(50,69-s*j,274,69+s*j,sand,3);
    const y=Math.round(66+s*j*(x-160)/113);
    e(x+9,y-7,6,6,ink);e(x+9,y-7,4,4,wood);
    box(x-8,y-16,17,16,pool,ink,white);e(x,y-15,7,2,pearl);e(x,y-15,5,1,rust);r(x-5,y-12,3,6,mint);
    for(let u=0;u<3;u++)r(x-4+u*4+pulse(t+u),y-20-u*2,2,3,pearl);
    hand(a,250,60,253-lerp(t,12,22,3,24),55,pine);
  }
  function moon(a,t,secret){
    const {r,e,box,line}=a;
    walker(a,2,3,46,48,'down',0,.94,false);e(53,39,4,4,cream);
    for(let i=0;i<10;i++)r((i*72+2*t)%332,60+(i%5)*6,13,1,'#a8d9ff91');
    for(let i=0;i<7;i++)e(168+pulse(t+i*3,3),61+i*3,11-i,1,i%2?cream:pearl);
    walker(a,2,2,297,95,'left',step(t),1.46);
    walker(a,2,1,243,107,'left',0,1.69);
    const u=lerp(t,1,18,92,139),v=secret?168:u+24;
    walker(a,2,0,u,109,'right',t>16?0:step(t),1.76);
    hand(a,u+4,81,v-9,74,wine);
    e(v,77,16,8,ink);e(v,77,15,6,mist);e(v,75,16,5,white);
    e(v,74,14,4,blue);e(v+pulse(t),74,secret?9:3,3,gold);
    if(secret){
      line(168,31,168,54,'#fff9db6a');e(168,66,8,8,pearl);sparkle(a,178,70,t);
    }
    r(134,98,2,7,mist);e(270,106,18,5,ink);e(270,105,17,4,gold);e(270,104,15,3,plum);
    e(271,104,5,2,pearl);
  }
  function seat(a,t,secret){
    const {r,e,box,line}=a;
    for(let i=0;i<3;i++){
      const x=122+66*i;
      r(x-26,23,53,36,secret?wood:sky);
      if(secret){
        walker(a,3,i+1,x,60,'down',0,1.18,false);
        box(x-26,49,53,9,rust,ink,cream);e(x+8,48,10,2,mist);
        r(x-13,42,5,7,teal);
      }else{
        r(x-19,34,38,4,red);r(x-14,40,28,3,pink);
        line(x-25,48,x-11,25,mist,2);
      }
    }
    r(22,20,52,36,secret?pine:sea);
    a.text(48,34,'OPEN',secret?deep:pink,2);
    walker(a,3,0,72,100,t<6||t>18?'down':'right',0,1.9);
    P.counter(a,27,88,260,wine);
    for(let i=0;i<6;i++){
      let x=137+i*25;
      e(x,79,14,4,ink);e(x,78,12,3,pearl);e(x,76,9,4,i%2?orange:green);
      e(x+2,73,4,3,i%2?rust:cream);
    }
    r(122,48,2,32,ink);e(123,48,10,13,gold);e(121,47,7,11,pearl);r(115,76,16,3,wood);
    FarmFlatObjects.draw(a,'rachel',93,83,t,0,.76);
    box(49,70,29,14,mist,ink,white);r(62,71,1,11,wood);
    for(let i=0;i<3;i++){r(52,73+i*3,8,1,blue);r(66,73+i*3,7,1,blue);}
    hand(a,63,68,39,64,pine);r(37,56,7,12,cream);r(37,59,7,3,teal);
  }
  function bike(a,t,secret){
    const {r,e,box,line,f}=a,x=lerp(t,0,23,129,328),y=92,u=t<9?x-57:lerp(t,9,23,146,183);
    walker(a,4,1,46,96,'right',0,1.55);
    walker(a,4,3,286,86,'left',step(t),1.15);
    f([[x-25,93],[x+27,93],[x+60,112],[x+49,115],[x-9,104]],shadow);
    e(x+51,113,21,5,shadow);e(x,94,44,4,shadow);
    for(let i of [-1,1]){
      const h=x+26*i,k=t*.59;
      e(h,y-12,15,15,ink);e(h,y-12,13,13,mist);e(h,y-12,12,12,deep);
      for(let j=0;j<6;j++)line(h,y-12,h+12*Math.cos(k+1.047*j),y-12+12*Math.sin(k+1.047*j),sky);
      e(h,y-12,2,2,gold);
    }
    for(let [i,j,h,l] of [[-26,-12,-8,-31],[-26,-12,0,-10],[-11,-38,0,-10],[0,-10,17,-29],[-10,-33,15,-30],[26,-12,13,-39]]){
      line(x+i,y+j,x+h,y+l,black,4);line(x+i+1,y+j+1,x+h+1,y+l+1,red,2);
    }
    walker(a,4,2,x-7,y-16,'right',step(t),1.82,false);
    box(x-21,y-36,22,5,plum,black,silver);
    r(x+8,y-42,16,4,ink);hand(a,x-6,y-51,x+12,y-45,royal);
    for(let i of [1,-1]){
      let u=x+Math.sin(t*.56)*6*i,v=y-10+Math.cos(t*.56)*6*i;
      line(x-9,y-32,x+5,y-26,deep,5);line(x+5,y-26,u,v,deep,5);box(u-2,v,10,4,cream,black);
    }
    e(x-25,y-34,7,7,'#fe436467');e(x-25,y-34,4,4,red);r(x-27,y-35,3,2,pearl);
    walker(a,4,0,u,104,'right',step(t),2.14);
    hand(a,u+6,69,u+23,55,wine);
    if(secret){r(u+34,49,1,5,gold);r(u+37,52,2,2,gold);}
  }
  function sing(a,t,secret){
    const {r,e,box,line}=a,y=lerp(t,8,17,38,78);
    if(secret){
      r(110,10,30,29,gold);face(a,131,30,8,wood);
      let v=lerp(t,18,22,29,15);
      line(113,36,117,v,plum,3);e(117,v,4,4,rust);r(115,v-5,1,6,rust);r(118,v-6,1,7,rust);
      r(109,37,30,2,sand);sparkle(a,104,v+2,t);
    }
    for(let j=0;j<3;j++){
      let x=162+58*j;
      walker(a,5,j+1,x,79+j*10+(t+j)%2,'down',0,1.45+j*.15);
      if(t>13){
        let m=79+j*10+(t+j)%2-Math.round(19*(1.45+j*.15));
        e(x,m,2,2,ink);r(x,m+1,1,1,pink);
        let u=x+17+pulse(t+j,2),v=31+j*7+pulse(t+j,4);
        e(u,v,4,3,pearl);r(u+2,v-11,2,11,pearl);r(u+4,v-11,4,2,pearl);
      }
    }
    walker(a,5,0,67,110,t<17?'right':'down',0,2.3);
    hand(a,77,72,93,y-5,grape);r(95,y-14,4,18,ink);
    box(93,y-24,13,22,white,ink);box(98,y-11,16,9,white,ink);
    r(99,y-12,6,8,pearl);r(95,y-21,9,3,red);r(111,y-10,2,6,red);
    for(let j=0;j<6;j++){
      let u=j*64+21,v=117+pulse(t+j,2);
      e(u,v+8,18,16,ink);e(u,v+6,12,12,j%2?plum:rust);
      if(j%2===0&&t>14)hand(a,u+3,v+3,u+12,v-14,mist);
    }
  }
  function cake(a,t,secret){
    const {r,e,box,line}=a;
    for(let j=0;j<4;j++){
      const x=[64,286,125,185][j],y=94+pulse(t+j,1);
      walker(a,6,j,x,y,j===1?'left':'down',0,1.93);
      if(j!==1&&t>14)e(x,y-36,2,2,rust);
    }
    P.counter(a,30,85,203,wine);
    e(101,87,42,8,ink);e(101,86,40,6,pearl);
    box(71,66,60,21,wood,ink,cream);r(72,76,58,4,pink);
    for(let j=0;j<10;j++)e(74+j*6,70,3,4,white);
    e(101,66,30,6,pearl);
    r(98,46,6,20,red);r(99,46,2,18,pink);
    if(t<17){
      e(101,42,12,14,'#ffc14742');e(101+pulse(t),42,5,7,gold);e(101,43,3,4,white);
    }else for(let i=0;i<7;i++)r(100+pulse(t+i,4)+i,46-i*4,2,2,mist);
    hand(a,276,64,251,71,teal);box(222,23,43,66,black,ink,silver);
    box(224,28,39,54,secret?mist:deep,ink,secret?pearl:blue);
    if(secret){
      r(226,31,13,21,gold);r(227,32,9,20,cream);r(226,41,13,2,silver);
      e(244,73,15,6,blue);face(a,244,55,14,wood,t===13);
      r(241,63,7,2,red);r(242,63,5,1,white);
    }else{
      e(243,54,12,12,sea);e(243,49,6,6,mist);e(243,62,10,8,mist);
      r(229,69,lerp(t,0,13,1,28),2,blue);
    }
    r(225,77,36,4,deep);e(243,78,4,2,red);r(241,77,5,1,white);
    e(263,70,5,7,sand);r(260,66,3,5,cream);
    for(let i=0;i<16&&t>11;i++){
      let x=FarmArt.noise(i,0)%216,y=(FarmArt.noise(i,1)+t*4)%104;
      r(x,y,2,4,[gold,pink,mint][i%3]);
    }
  }
  function print(a,t,secret){
    const {r,e,box,line,f,text}=a;
    walker(a,7,0,44,91,'right',0,1.8);
    walker(a,7,1,286,91,'left',0,1.62);
    walker(a,7,2,83,83,'right',0,1.26);
    walker(a,7,3,233,91,t>12?'left':'down',0,1.83);
    hand(a,223,67,181,64,red);
    for(let x of [121,168]){
      e(x,51,14,14,black);e(x,51,11,11,deep);e(x,51,7,7,blue);
      line(x,51,x+10*Math.sin(.42*t),51+10*Math.cos(.42*t),silver,2);
    }
    box(104,66,76,7,teal,black,mint);
    P.counter(a,10,97,304,wood);
    let u=15,v=lerp(t,0,15,160,187);
    for(let j=0;j<2;j++){
      let x=j?v:u,y=j?lerp(t,3,14,72,82):80;
      e(x+64,102,59,4,shadow);box(x,y,119,23,pearl,ink,white);
      r(x+11,y+4,84,1,sand);r(x+11,y+6,97,1,sand);
      text(x+58,y+11,j?'WHEN WE WERE HER':'WHEN WE WERE HERE',ink);
      text(x+111,y+16,'11',rust);
    }
    let x=t<8?lerp(t,0,7,114,173):lerp(t,8,16,173,199),y=t<8?50:Math.round(62-Math.sin(ease(t,7,16)*Math.PI)*22);
    if(t>20)y+=(t-20)*8;
    box(x-5,y-6,10,11,ink,black,silver);text(x,y-3,'E',gold);
    if(secret)sparkle(a,x+6,y-6,t,white);
  }
  function seed(a,t,secret){
    const {r,e,box,f,line,text}=a;
    walker(a,8,0,39,79,'right',0,1.75);
    walker(a,8,1,87,65,'down',0,1.48);
    walker(a,8,2,203,68,'left',0,1.6);
    walker(a,8,3,278,86,'left',0,1.97);
    box(251,36,52,6,wood,ink,cream);e(260,36,6,6,ink);e(259,36,4,4,gold);
    const u=150+pulse(t,38,.31);
    f([[258,33],[u-90,68],[u-76,110],[u+88,102],[258,40]],'#ffeda635');
    box(51,67,235,45,teal,ink,mint);box(55,64,228,43,cream,ink,white);
    for(let i=0;i<3;i++)r(61,98+i*3,218,1,sand);
    box(58,60,111,38,pearl,wood,white);box(169,60,112,38,pearl,wood,white);
    for(let i=0;i<8;i++)r(63,64+i*4,81-i%3*7,1,sand);
    r(167,61,2,39,rust);
    if(secret){
      box(75,62,61,33,mist,ink,white);
      text(105,66,'BORROWED',ink);r(78,73,55,1,sky);text(105,77,'KIRA',royal);
      r(78,84,55,1,sky);text(105,87,'EVA',royal);
    }
    let h=Math.round(37*Math.sin(Math.PI*ease(t,4,22)));
    if(h){
      f([[59,60],[59+h,60-h],[167,59],[167,64],[59+h,68-h],[59,68]],wood);
      f([[60,59],[60+h,60-h],[167,60],[167,62],[60+h,65-h],[60,66]],white);
    }
    function flower(x,y,d){
      line(x,y,x-4,y-11,green,2);
      e(x-9,y-6,5,3,lime);e(x-6,y-4,5,3,green);
      e(x-4,y-13,6,6,orange);e(x-1,y-13,5,5,red);e(x-4,y-12,3,3,gold);
    }
    flower(227,87);text(223,89,'NASTURTIUM',wood);
    const x=160+pulse(t,4);
    line(160,74,x,41,ink,5);line(161,74,x+1,41,green,3);e(x-8,51,10,6,green);e(x+7,45,9,6,lime);
    line(159,70,154,83,wood,2);line(155,81,141,87,rust);line(154,82,158,94,wood);
    line(x-8,49,x+1,53,lime);
  }
  function light(a,t,secret){
    const {r,e,box,f,line}=a;
    for(let i=0;i<10;i++){
      let x=i*34+9,m=[12,5,1,10,3,9,16,19,8,14][i];
      if(t<m)continue;
      e(x,46,22,22,'#ffdb6333');r(x-9,38,19,16,gold);r(x-7,40,15,13,cream);
      r(x-1,36,2,21,wood);r(x-10,45,22,2,wood);
      if(i%3===0||i===4){
        e(x+3,47,3,4,plum);e(x+3,53,5,4,plum);line(x,52,x-5,46+pulse(i+t,3),plum,2);
      }
      for(let j=0;j<9;j++){
        let u=x+pulse(i+t+j*4,3),y=72+j*4;
        r(u-6,y,13,1,j%2?wood:orange);r(u-3,y,7,2,j%3?gold:pearl);
      }
    }
    for(let i=0;i<11;i++)r((i*44+t)%340,74+i%6*6,8,1,sky);
    if(secret){
      for(let i=0;i<5;i++)r(227+pulse(t+i,2),97+i*2,10,1,i%2?white:mint);
      e(232,101,9,9,'#aaeeff54');sparkle(a,232,101,t,white);
    }
    f([[272,120],[288,109],[307,111],[319,120]],plum);
    line(287,113,277,87,ink,6);box(263,76,31,17,ink,black,silver);
    r(265,78,27,13,sea);r(265,84,27,7,royal);
    for(let i=0;i<5&&2*i<t;i++){r(266+5*i,80,3,3,gold);r(267+5*i,85,1,3,gold);}
    e(293,88,4,6,sand);
    for(let i=0;i<3;i++){r(i*103+10,103,6,16,ink);r(i*103+9,103,8,2,silver);}
  }
  const render=[spin,level,moon,seat,bike,sing,cake,print,seed,light];
  function draw(a,n,t){a.d.drawImage(P.plate(n),0,0);render[n](a,t,near(n,t));}
  return {draw};
})();
