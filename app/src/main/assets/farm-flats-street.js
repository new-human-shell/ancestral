/* Four shared landings. Every apartment opens toward an unobstructed
   gallery. A player coming back out appears at the corresponding mat. */
'use strict';
window.FarmFlatStreet=(()=>{
  const A=FarmSkyArt,L=FarmFlatLife,B=FarmFlatArt,{noise}=FarmArt,{pulse,sparkle}=A;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  const colors=[
    [wine,red,orange,pink,cream],[pine,teal,green,lime,cream],
    [violet,sky,iris,cloud,gold],[deep,sea,teal,mint,pearl]
  ];
  const width=n=>[552,744,744,744][n],height=338;
  function xy(k){
    const n=L.group(k),keys=L.groups[n],i=keys.indexOf(k),v=Math.ceil(keys.length/2);
    const a=i%v,b=Math.floor(v/2),y=i<v?92:242;
    const x=width(n)/2+(a-b+(a>=b?1:0))*96;
    return {x,y};
  }
  function unit(a,k,x,y){
    const {box,r,e,line,f}=a,c=B.palette(k),i=L.index(k),n=L.group(k),c2=colors[n];
    const door=x-11;
    r(x-46,y-74,92,75,c[0]);
    for(let u=0;u<9;u++)r(x-42+u*10,y-73,1,73,'#fff4cc38');
    r(x-46,y-16,92,17,c[1]);r(x-46,y-16,92,2,c[3]);
    for(let d of [-46,43])box(x+d,y-74,5,76,c2[0],ink,c2[3]);
    box(x-48,y-79,96,11,c2[0],ink,c2[4]);
    for(let j=0;j<12;j++){
      r(x-47+j*8,y-77,7,6,j%2?c2[1]:c2[2]);r(x-45+j*8,y-74,4,2,c2[3]);
    }
    box(door-20,y-54,41,55,c[1],black,c[4]);box(door-17,y-51,35,51,c[2],plum,c[3]);
    for(let j=0;j<2;j++)box(door-14+15*j,y-25,13,21,c[3],c[1],c[4]);
    box(door-12,y-47,25,18,c[4],ink,pearl);
    r(door-11,y-38,23,1,c[1]);r(door,y-46,1,16,c[1]);
    e(door+13,y-25,3,3,ink);e(door+13,y-25,2,2,gold);
    box(x+11,y-49,28,30,deep,ink,sand);r(x+12,y-47,26,26,royal);
    box(x+8,y-22,34,6,c[1],ink,c[4]);
    r(x+11,y-26,25,4,green);
    for(let v=0;v<5;v++)e(x+14+5*v,y-26-v%2*2,2,2,i%2?pink:gold);
    box(x-38,y-66,76,13,c[1],black,c[3]);a.text(x,y-62,L.name(k).toUpperCase(),pearl);
    box(x-33,y+1,49,9,c[2],ink,c[4]);r(x-31,y+5,45,1,c[3]);
    if(i%2===0)B.pot(a,x+27,y+5,1,L.age(),c[2]);
    else{
      box(x+20,y-5,16,10,c[1],ink,c[3]);box(x+18,y-11,19,8,cream,plum,pearl);
      r(x+26,y-10,2,7,c[2]);
    }
  }
  function front(a,k,x,y,t,i){
    const s=L.situation(k,t),{box,e,r}=a,on=s==='home';
    const u=x+25,v=y-35;
    r(u-11,v-10,22,17,on?cream:s==='quiet'?ink:deep);
    if(on){
      e(u,v,13,11,'#ffcc5368');
      if(L.memo(k).seen)FarmFlatObjects.draw(a,k,u,v+6,i,L.age(),.44);
      else{e(u,v-1,5,6,gold);e(u,v-2,3,4,white);}
    }else if(s==='quiet'){
      e(u,v-2,5,5,cream);e(u+2,v-4,4,4,ink);
      r(u+6,v+2,2,2,sky);
    }else{
      r(u-9,v-7,18,9,silver);r(u-6,v-5,12,1,deep);r(u-6,v-2,7,1,deep);
    }
    if(L.memo(k).choice!=null){
      e(x-35,y-33,5,5,ink);e(x-35,y-33,4,4,teal);
      a.line(x-37,y-33,x-35,y-31,pearl);a.line(x-35,y-31,x-32,y-35,pearl);
    }
    if(L.state().roots?.[k]){r(x-36,y-12,2,13,green);e(x-39,y-7,4,2,lime);e(x-36,y-12,4,4,pink);e(x-36,y-12,2,2,cream);}
    if(L.state().vine?.to===k){e(x-8,y-37,7,7,green);sparkle(a,x-8,y-37,i);}
    FarmPlacesArt.doorNote(a,x+26,y-18);
  }
  function stairs(a,x,y,n){
    const {r,e,box,f,line}=a,c=colors[n];
    e(x,y,18,5,shadow);
    for(let j=0;j<5;j++){
      box(x-14+j*4,y-6-5*j,18,7,c[0],ink,c[3]);
      r(x-12+j*4,y-4-5*j,14,3,c[2]);
    }
    box(x-6,y-44,22,17,c[0],ink,c[3]);
    f([[x-1,y-36],[x+5,y-42],[x+12,y-36]],pearl);r(x+4,y-38,3,8,pearl);
    r(x-13,y-22,2,17,ink);line(x-13,y-22,x+2,y-35,ink,2);
    line(x-13,y-23,x+2,y-36,gold);
  }
  function landing(a,n,night){
    const {r,e,box,line,f}=a,w=width(n),x=w/2,c=colors[n];
    r(0,0,w,height,ink);
    a.horizon(86,night);
    B.floor(a,4,82,w-8,250,n);
    for(let y of [98,248]){
      box(7,y,w-14,47,c[0],ink,c[4]);
      for(let j=0;j<w-29;j+=16){
        box(10+j,y+3,16,41,c[2],c[0],c[3]);
        r(13+j,y+9,10,2,c[3]);r(13+j,y+35,10,1,c[3]);
      }
      for(let u of [7,w-21])box(u,y-5,15,58,c[1],ink,c[3]);
    }
    box(x-44,81,88,225,c[0],plum,c[3]);box(x-38,84,76,219,c[1],c[4]);
    for(let i=0;i<17;i++){
      const v=88+i*13;
      for(let u of [x-32,x+30])r(u,v,3,8,c[3]);
      if(n===0&&i<16)r(x-1,v,3,15,'#d65956');
      if(n===1){e(x+6*(i%3-1),v,4,2,green);e(x-8+i%2*16,v+2,2,2,gold);}
      if(n===2&&i%2)f([[x-9,v],[x,v-6],[x+9,v],[x,v+6]],c[2]);
      if(n===3){r(x-8,v,16,2,mint);r(x-4,v+3,14,1,blue);}
    }
    box(x-46,25,92,17,c[0],black,c[3]);a.text(x,31,L.courts[n][0].toUpperCase(),pearl);
    for(let d of [-1,1]){r(x+d*37,42,3,47,c[0]);B.pot(a,x+37*d,91,2,n,c[2]);}
    for(let k of L.groups[n]){const pt=xy(k);unit(a,k,pt.x,pt.y);}
    const gaps=[...Array(n===0?4:6)].map((_,i)=>x+(i-(n===0?2:3)+(i>=(n===0?2:3)?1:0))*96);
    for(let u of gaps)for(let v of [92,242]){
      if(L.groups[n].some(k=>xy(k).x===u&&xy(k).y===v))continue;
      box(u-45,v-76,90,77,c[1],ink,c[4]);
      B.shelf(a,u,v-6,L.groups[n][0],68);B.pot(a,u-17,v,3,2,c[2]);B.pot(a,u+13,v,3,3,c[1]);
    }
    for(let i=0;i<2;i++){
      const u=i?w-34:34,d=i?1:-1;
      box(u-29,109,58,25,c[0],ink,c[4]);
      a.text(u,113,['RED STAIR','APRICOT','MEZZANINE','CARBON'][(n+d+4)%4],c[4]);
      f([[u+7*d,125],[u,120],[u,130]],cream);r(u-6,124,12,2,cream);
    }
    B.table(a,x,78,c);a.sign(x,49,'NOTES',c[0]);
    for(let d of [-1,1]){
      B.pot(a,x+61*d,326,3,n,c[1]);box(x+d*97-6,304,13,34,c[0],ink,c[3]);
    }
    box(x-53,301,106,35,c[0],ink,c[3]);a.text(x,309,'DOWNSTAIRS',pearl);
    f([[x-7,320],[x+7,320],[x,327]],gold);
    for(let u=0;u<w;u+=18)if(Math.abs(u-x)>58){
      r(u,314,5,24,c[0]);r(u+1,313,2,24,c[3]);r(u,315,18,4,c[1]);r(u,315,18,1,c[4]);
    }
    if(night)r(0,0,w,height,'#28154158');
  }
  function paint(bg,n,t){
    const quiet=!A.motion(),keys=L.groups[n],coords=keys.map(xy);
    landing(FarmPlacesArt.kit(bg),n,t.minutes>=1130||t.minutes<365);
    let a;
    return (d,p,clock,time,sprites)=>{
      d.drawImage(bg,0,0);
      if(!a||a.d!==d)a=FarmPlacesArt.kit(d.canvas);
      const i=quiet?0:Math.floor(clock*7);
      keys.forEach((k,j)=>front(a,k,coords[j].x,coords[j].y,time,i+j));
      sparkle(a,width(n)/2+18,49,i,gold);
    };
  }
  return {stairs,paint,landing,width,height,xy,colors};
})();
