/* Wide plates behind the camera. Each painting is three and a half
   inches wide in the album. Only a little over half fits in the finder. */
'use strict';
window.FarmWirePan=(()=>{
  const A=FarmSkyArt,{pulse,sparkle}=A,L=FarmWireLife,{noise}=FarmArt;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  const W=336,H=120,V=208;
  function pane(a,x,y,w,h,c,night=false){
    const {r,e,box}=a;
    box(x-3,y-4,w+6,h+9,ink,black,silver);box(x,y,w,h,c,black,cream);
    r(x+4,y+3,w-9,h-5,night?deep:gold);
    if(!night){r(x+5,y+4,w-10,h-9,cream);r(x+8,y+4,4,h-9,pearl);}
    r(x+w/2-1,y,2,h,ink);r(x,y+h*.44,w,2,ink);r(x-4,y+h+2,w+8,3,silver);
  }
  function skyline(a,n,bank=75,lit=1){
    const {fade,e,r,box,f}=a;
    const skies=[[sea,sky,pink,gold],[sky,grape,cloud,orange],[royal,iris,pink,cloud],[royal,sky,iris,pink],
      [deep,sea,sky,iris],[ink,royal,sea,blue],[ink,violet,royal,sky],[black,ink,violet,grape],
      [black,ink,royal,sea],[black,ink,violet,sky]];
    fade(0,bank,skies[n]);
    for(let i=0;i<65;i++){
      let x=noise(n,i)%W,y=noise(i,n+3)%bank;
      r(x,y,1,1,i%4===0?white:silver);
      if(i%9===1)r(x-1,y,3,1,pearl);
    }
    let x=n===2?168:31+noise(n,5)%275;
    e(x,17,17,17,'#ffedbd34');e(x,17,10,10,pearl);
    if(n>=6)e(x+4,14,9,9,ink);
    for(let i=-3;i<W;i+=15){
      let y=bank-11-noise(n+1,i+10)%23;
      r(i,y,16,bank-y,royal);r(i+3,y-4,4,6,royal);r(i+7,y+2,3,3,n%2?pink:gold);
    }
    for(let i=-5;i<W;i+=36){
      let y=bank-10-noise(n+2,i+10)%16;
      const col=[ink,deep,pine,plum][(i+5)/36%4];
      box(i,y,36,bank-y+1,col,black,silver);
      f([[i-3,y],[i+18,y-9],[i+40,y]],black);
      for(let j=0;j<3;j++){
        let on=lit&&noise(n+i*2+20,j+1)%3===0;r(i+4+j*10,y+3,6,6,on?gold:royal);
        if(on)r(i+5+j*10,y+4,2,4,pearl);
      }
    }
    r(0,bank,W,3,black);
  }
  function pier(a,y,shade=false){
    const {r,box}=a;
    r(0,y,W,H-y,shade?ink:plum);
    for(let v=y+1;v<H;v+=7){
      for(let u=-(v%4)*12;u<W;u+=52){
        r(u,v,51,6,shade?deep:wood);r(u+3,v+1,35,1,shade?sea:sand);
      }
    }
    r(0,y,W,6,shadow);
  }
  function wall(a,c,b,h){
    const {r,box}=a;
    r(0,0,W,h,c);
    for(let i=0;i<W;i+=16)box(i,2,16,h-4,c,b);
    r(0,0,W,6,ink);r(0,6,W,2,cream);
    box(0,h-13,W,14,b,ink,sand);
    pier(a,h);
  }
  function counter(a,x,y,w,c=wood){
    const {r,e,box}=a;
    e(x+w/2,y+17,w/2,5,shadow);
    for(let u of [x+6,x+w-12])box(u,y,6,19,c,ink,sand);
    box(x,y-6,w,9,c,ink,cream);r(x+2,y,w-4,2,plum);
  }
  function lamp(a,x,y,c=pearl){
    const {r,e,box}=a;
    r(x-1,0,3,y,black);e(x,y,19,17,'#ffee7b2d');e(x,y,7,8,c);
    e(x-2,y,3,4,white);box(x-9,y-8,19,6,red,black,pink);
  }
  function tree(a,x,y,q){
    const {r,e,box}=a;
    r(x-3,y-47,6,47,black);r(x-1,y-47,3,47,wood);
    for(let i=0;i<17;i++){
      const u=x+(noise(i,q)%53-26),v=y-35-noise(i+8,q)%39;
      e(u,v,14,13,ink);e(u,v-2,13,11,i%3?pine:deep);
      e(u-3,v-7,8,4,i%3?teal:sea);
      if(i%2)r(u,v-5,4,3,gold);
    }
  }
  function film(a,n){
    const {r,e,f,box,line,sign}=a;
    switch(n){
      case 0:
        wall(a,teal,pine,87);
        for(let i=0;i<6;i++){
          let x=10+57*i;
          box(x,26,52,59,silver,black,white);
          box(x+3,30,46,10,deep,ink,mint);
          for(let j=0;j<3;j++)r(x+7+j*6,34,4,2,i%2?pink:gold);
          e(x+40,35,3,3,mist);
          e(x+26,60,19,19,ink);e(x+26,60,17,17,pearl);e(x+26,60,15,15,royal);
          e(x+28,62,11,9,i%2?sea:sky);r(x+17,52,6,2,mint);
        }
        for(let x of [25,169,303])lamp(a,x,17);
        sign(91,9,'SPIN',wine);
        break;
      case 1:
        skyline(a,n);pier(a,77);
        tree(a,26,83,3);tree(a,288,79,7);
        r(0,77,W,2,sand);
        line(6,7,168,29,ink,2);line(168,29,335,6,ink,2);
        for(let i=0;i<18;i++){
          let x=9+i*19,y=32-Math.abs(x-168)*.136;
          e(x,y,5,6,'#ffd57155');e(x,y,3,3,gold);r(x,y,1,2,white);
        }
        break;
      case 2:
        skyline(a,n,54);r(0,55,W,50,royal);
        for(let i=0;i<120;i++){
          let x=noise(i,345)%W,y=58+noise(i,92)%40;
          r(x,y,5+noise(i,5)%14,1,i%2?blue:sea);
        }
        pier(a,94,true);box(17,7,57,89,plum,black,pink);pane(a,25,16,41,33,orange);
        r(15,52,61,8,ink);r(15,61,61,2,orange);
        for(let j=0;j<3;j++)box(251+j*12,76+j*7,96,11,pine,black,mist);
        break;
      case 3:
        wall(a,wood,plum,87);
        box(14,11,306,62,royal,ink,silver);
        for(let i=0;i<3;i++)pane(a,93+i*66,21,57,39,iris,true);
        r(27,20,55,37,blue);e(48,34,13,13,white);e(48,34,9,9,blue);
        lamp(a,46,17);lamp(a,290,21);
        break;
      case 4:
        skyline(a,n,52);r(0,52,W,41,grape);box(-4,50,W+8,5,plum,ink,cream);
        for(let x=0;x<W;x+=20)for(let y=56;y<88;y+=6)r(x+(y%4)*5,y,18,5,(x+y)%8?sky:iris);
        pier(a,89,true);r(0,93,W,1,mist);
        for(let x of [28,300]){
          r(x-3,14,6,78,ink);r(x,21,2,68,teal);
          e(x,18,19,19,'#ffc26552');e(x,18,10,11,gold);e(x,18,7,9,white);
          box(x-11,5,22,7,plum,black,pink);
        }
        break;
      case 5:
        skyline(a,n,67);pier(a,68,true);
        for(let i=0;i<4;i++)box(-6,64+i*14,W+12,15,[royal,deep,sea,pine][i],ink,mist);
        for(let i=0;i<4;i++)pane(a,33+76*i,9,32,31,grape,true);
        line(0,36,54,48,black);line(54,48,252,41,black);line(252,41,335,23,black);
        for(let i=0;i<10;i++)e(65+i*19,48-i*.6,2,2,gold);
        break;
      case 6:
        wall(a,grape,violet,84);
        for(let x=12;x<330;x+=88)pane(a,x,15,49,42,sky,true);
        for(let i=0;i<11;i++){
          let x=i*32+1,y=17+noise(i,25)%25;
          line(x,y,x+(i%2?-7:4),y+27,cream);
          e(x,y,9,12,black);e(x,y,8,11,[red,blue,gold,mint,pink][i%5]);r(x-5,y-5,3,4,white);
        }
        break;
      case 7:
        wall(a,deep,ink,86);lamp(a,26,16);lamp(a,222,22);lamp(a,305,12);
        for(let x of [14,289])for(let i=0;i<6;i++){
          const u=x+i%2*3,v=39+i*8;
          box(u,v,35,8,i%2?green:pine,ink,mint);r(u+5,v+2,28,4,cream);
        }
        box(103,24,85,61,pine,black,mint);sign(145,27,'TYPE',teal);
        for(let i=0;i<8;i++)r(120+i*7,65,4,19,teal);
        break;
      case 8:
        skyline(a,n,60);r(0,60,W,60,pine);
        tree(a,8,76,3);tree(a,315,65,8);
        for(let i=0;i<230;i++){
          let x=noise(i,66)%W,y=61+noise(i,77)%60;r(x,y,3,1,i%2?green:teal);
          if(i%10===1){r(x,y-3,1,4,green);e(x,y-4,2,2,i%3?gold:pink);}
        }
        box(250,18,9,66,wood,ink,sand);sign(252,19,'GARDEN',pine);
        break;
      case 9:
        skyline(a,n,45,0);r(0,60,W,60,royal);
        for(let i=0;i<10;i++){
          const x=i*34-7,y=21+noise(i,98)%8;
          box(x,y,33,70-y,i%2?deep:violet,black,sky);
          f([[x-2,y],[x+16,y-13],[x+34,y]],ink);
          box(x+5,36,23,21,ink,black,iris);
          r(x+6,58,21,2,sky);r(x+15,y-6,3,3,orange);
        }
        for(let i=0;i<60;i++)r(noise(i,13)%W,70+noise(i,14)%50,5+noise(i,4)%20,1,i%3?sea:deep);
        pier(a,110,true);
        break;
    }
  }
  const plates=[];
  function plate(n){
    if(!plates[n]){
      const c=Object.assign(document.createElement('canvas'),{width:W,height:H});
      film(FarmPlacesArt.kit(c),n);plates[n]=c;
    }
    return plates[n];
  }
  function clear(){plates.length=0;}
  return {W,H,V,pane,skyline,pier,wall,counter,tree,lamp,film,plate,clear};
})();
