/* The light at the end of the landing. The stationary layer is painted
   only once on entering the apartment. */
'use strict';
window.FarmFlatArt=(()=>{
  const A=FarmSkyArt,L=FarmFlatLife,O=FarmFlatObjects,{noise}=FarmArt,{pulse,sparkle}=A;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  // Wallpaper, trim, curtains, cushions, pattern.
  const swatch={
    sew:['#da7e66',wine,red,pink,cream],wire:['#428699',deep,teal,mint,gold],
    tea:['#f0b473',rust,pine,green,pearl],glow:['#7d639c',violet,grape,pink,gold],
    film:['#59699b',royal,wine,red,cream],keys:['#738cc1',deep,blue,mist,sand],
    glass:['#8abab2',pine,blue,pool,mist],plant:['#87ac79',pine,green,lime,gold],
    chair:['#b07864',plum,orange,sand,pearl]
  };
  const palette=k=>swatch[L.rooms[k][1]];
  const colors=[gold,green,sky,red,pool,cream,pink,teal,mist,rust,lime,orange];
  const shades=['#c78360','#c57d5d','#b87254','#d19068','#aa624e'];
  const w=392,h=248;
  function floor(a,x,y,width,height,n){
    const {r}=a;
    r(x,y,width,height,plum);
    for(let j=0;j<height;j+=10){
      for(let i=-56+noise(j,n)%54;i<width;i+=58){
        let u=Math.max(i,0),z=Math.min(i+57,width)-u;
        if(z<=0)continue;
        const seed=noise(i+166,j+n);
        r(x+u,y+j,z,9,shades[seed%5]);r(x+u,y+j,z,1,'#ffda866e');
        if(z>22){
          r(x+u+2,y+j+2,1,1,wood);r(x+u+3+seed%8,y+j+4,8+seed%4,1,'#66344f41');
          r(x+u+4,y+j+6,11,1,'#ffbe792d');
        }
      }
    }
  }
  function pot(a,x,y,q=1,year=0,c=rust){
    const {r,e,box,line}=a;
    e(x,y,12,3,shadow);
    for(let j=0;j<q+2;j++){
      const dx=Math.round(8*Math.sin(j*4.8+q)),v=y-14-(j%3)*6-2*year;
      line(x,y-10,x+dx,v,pine,2);
      for(let d of [-1,1]){
        e(x+dx+3*d,v+2*d,6,3,pine);e(x+dx+3*d,v+2*d-1,5,2,j%2?green:teal);
        r(x+dx+3*d-1,v+2*d-2,4,1,j%2?lime:mint);
      }
      if((year+j)%3===0){
        e(x+dx,v-3,4,4,j%2?pink:gold);e(x+dx,v-3,2,2,pearl);
      }
    }
    box(x-8,y-10,17,11,c,ink,sand);box(x-10,y-13,21,5,c,ink,cream);
    r(x-6,y-6,13,1,cream);r(x-5,y-4,3,2,sand);
  }
  function stool(a,x,y,c=red){
    const {box,r,e}=a;e(x,y,15,4,shadow);
    for(let u of [-8,5]){r(x+u,y-11,4,12,plum);r(x+u+1,y-8,2,8,wood);}
    box(x-11,y-15,23,7,c,black,cream);r(x-9,y-12,18,1,'#fff8a766');
  }
  function shelf(a,x,y,k,len=66,count=3){
    const {box,r,e}=a,n=L.index(k),c=palette(k);
    box(x-len/2,y-20*count-6,len,20*count+6,wood,black,sand);
    for(let j=0;j<count;j++){
      let v=y-4-j*20;
      r(x-len/2+3,v-17,len-6,17,plum);
      for(let u=5;u<len-11;u+=7){
        const z=noise(u+n,j+35),h=8+z%7;
        if((u+j+n)%5===0){
          box(x-len/2+u,v-7,9,7,c[3],ink,pearl);r(x-len/2+u+2,v-4,5,2,c[2]);continue;
        }
        const b=x-len/2+u;
        if(z%13===2)continue;
        box(b,v-h,6,h,colors[z%12],black,cream);
        r(b+1,v-4,4,1,c[4]);r(b+2,v-h+2,1,3,'#fff5cc65');
      }
      r(x-len/2+1,v,len-2,1,sand);
    }
    r(x-len/2-2,y-20*count-8,len+4,3,plum);r(x-len/2-1,y-20*count-8,len+2,1,cream);
  }
  function rug(a,x,y,w,h,c,n){
    const {r,e,box,line,f}=a;
    for(let j=0;j<w;j+=5)r(x-w/2+j,y-h/2-2,3,h+6,c[4]);
    box(x-w/2,y-h/2,w,h,c[1],plum,c[4]);
    box(x-w/2+4,y-h/2+4,w-8,h-8,c[2],c[4]);
    box(x-w/2+9,y-h/2+9,w-18,h-18,c[1],c[3]);
    for(let u=-w/2+16;u<w/2-11;u+=11)for(let d of [-1,1]){
      const v=y+d*(h/2-7);r(x+u,v-1,3,3,c[4]);
    }
    const diamond=(x,y,m,c)=>f([[x-m,y],[x,y-m*.53],[x+m+1,y],[x,y+m*.53+1]],c);
    for(let j=-2;j<=2;j++){
      const u=x+j*w/6;
      diamond(u,y,j?12:20,c[2]);diamond(u,y,j?9:15,c[3]);
      diamond(u,y,j?4:10,n%2?c[1]:c[4]);if(!j)diamond(u,y,4,c[4]);
    }
  }
  function scenery(a,x,y,width,height,k,j,night){
    const {r,e,f,box}=a,n=L.index(k),g=L.group(k),c=palette(k);
    box(x-5,y-6,width+10,height+12,c[1],ink,cream);
    const bg=night?[ink,royal,sky,grape]:[[blue,pool,mist,pearl],[teal,mint,mist,pearl],[iris,pink,cloud,gold],[sea,blue,pool,mist]][g];
    for(let i=0;i<4;i++)r(x,y+i*height/4,width,height/4,bg[i]);
    let sx=x+16+noise(n,1)%(width-32);
    e(sx,y+12,8,8,night?pearl:bright);
    if(night)e(sx-3,y+10,7,7,bg[0]);
    for(let m=0;m<17;m++)r(x+noise(m,n)%(width-6),y+noise(m,n+5)%22,night?1:6,1,night?cream:white);
    for(let i=2;i<width-11;i+=13){
      let v=height-8-noise(n+1,i)%(8+j*3),u=x+i;
      r(u,y+v,13,height-v,night?deep:c[1]);r(u+1,y+v-1,7,1,night?pool:cloud);
      for(let q=0;q<2;q++)r(u+2+q*4,y+v+2,2,4,q===0&&night?gold:c[3]);
      if(g===1||g===3){e(u+6,y+height-7,7,6,night?pine:green);r(u+4,y+height-10,5,1,night?teal:lime);}
    }
    for(let b of [0,width/2-1,width])r(x+b,y,2,height,c[1]);
    r(x,y+21,width,3,c[1]);r(x-8,y+height+2,width+16,5,plum);r(x-8,y+height+2,width+16,2,cream);
    r(x-12,y-7,width+24,2,ink);
    for(let i=0;i<2;i++){
      const u=x-6+i*(width+6),d=i?-1:1;
      e(u,y-6,4,4,gold);
      f([[u-4*d,y-4],[u+15*d,y-4],[u+5*d,y+height-20],[u+10*d,y+height+1],[u-4*d,y+height+3]],c[2]);
      r(u-3,y-4,6,height+6,c[1]);r(u+2*d,y-4,2,height+2,c[3]);
      box(u-5,y+height-19,12,5,gold,plum,pearl);
    }
  }
  function sofa(a,x,y,c,n){
    const {box,r,e}=a;
    e(x,y-3,46,8,shadow);
    box(x-40,y-43,80,40,c[2],ink,c[3]);
    for(let d of [-1,1]){
      const u=x+d*33;
      r(u-2,y-9,6,10,ink);
      box(u-7,y-32,15,23,c[3],ink,c[4]);
      box(x+d*13-13,y-38,26,22,c[1],ink,c[4]);
      box(x+d*13-12,y-37,24,20,c[2],c[1],c[3]);
      box(x+d*13-13,y-19,26,14,c[3],ink,c[4]);
      r(x+d*13-11,y-10,22,4,c[2]);
    }
    const v=x+(n%2?-21:9);
    box(v,y-32,16,15,c[4],ink,pearl);r(v+2,y-29,11,8,c[3]);
    for(let i=0;i<=2;i++)r(v+4+3*i,y-26,2,2,c[1]);
    box(x-10,y-19,25,4,plum,ink,cream);
  }
  function lamp(a,x,y,c){
    const {r,e,box,f}=a;
    r(x-1,y-49,3,47,plum);e(x,y-2,10,3,ink);e(x,y-3,8,2,sand);
    e(x,y-49,25,26,'#ffcd4f2f');e(x,y-45,7,6,gold);e(x,y-46,5,5,pearl);
    f([[x-14,y-46],[x-7,y-65],[x+7,y-65],[x+14,y-46]],ink);
    f([[x-12,y-47],[x-6,y-64],[x+6,y-64],[x+12,y-47]],c);
    r(x-8,y-53,17,3,pearl);r(x-10,y-49,20,2,gold);
  }
  function table(a,x,y,c){
    const {box,r,e}=a;
    e(x,y,41,6,shadow);
    for(let d of [-1,1]){r(x+28*d-3,y-21,7,22,ink);r(x+28*d-2,y-18,4,16,wood);}
    box(x-37,y-34,75,19,wood,ink,sand);box(x-40,y-36,81,16,sand,ink,cream);
    box(x-34,y-34,69,11,c[2],c[1],c[3]);r(x-31,y-27,63,1,c[4]);
    r(x-35,y-18,70,1,plum);
  }
  function landscape(a,x,y,k){
    const {r,e,box}=a,n=L.index(k),v=n%2;
    box(x-17,y-20,34,24,wood,ink,cream);
    box(x-15,y-18,30,20,mist,plum);
    r(x-13,y-16,26,10,v?blue:sky);e(x+8-v*15,y-11,4,4,pearl);
    for(let i=0;i<3;i++)e(x-8+i*8,y-5,6,4,v?teal:royal);
    r(x-13,y-5,26,5,v?green:pool);
    for(let i=0;i<3;i++)r(x-9+i*6,y-4+i,4,1,v?lime:mist);
  }
  function layout(k){
    const i=L.index(k),row=i%3,place=[60,196,332],obj=place[row],win=place[(row+(i%2?2:1))%3];
    return {obj,win,shelf:place.find(x=>x!==obj&&x!==win),sofa:i%2?332:60,plant:i%2?60:332};
  }
  function wall(a,k,x,u,z,j){
    const {r,e,box,line,f}=a,n=L.index(k),c=palette(k),type=L.rooms[k][1];
    const rail=(x,y,w)=>{box(x-w/2,y,w,5,c[1],ink,c[4]);r(x-w/2+6,y+4,3,5,plum);r(x+w/2-10,y+4,3,5,plum);};
    const bulb=(x,y,v)=>{r(x,8,1,y-10,ink);e(x,y,9,10,'#fffa9338');e(x,y,5,6,ink);e(x,y,4,5,v);r(x-2,y-3,2,5,pearl);};
    if(type==='sew'){
      for(let i=0;i<2;i++){
        const v=i*29+30;
        rail(x,v,82);
        for(let h=0;h<8;h++){
          const y=x-33+h*9,m=4+noise(i+n,h)%11;
          box(y,v-m,7,m,colors[(i*5+h+n)%12],ink,cream);r(y-1,v-m-1,9,2,sand);
        }
      }
      line(x+40,29,x+50,48,c[4]);line(x+50,48,x+46,67,c[4]);
    }else if(type==='wire'){
      for(let i=0;i<4;i++){
        const v=x-30+i*20,h=18+noise(i,n)%20;
        bulb(v,h,colors[(n+i)%12]);r(v-4,h,8,1,cream);
      }
      rail(x,65,84);
      box(x-32,45,41,20,wood,ink,sand);
      r(x-29,48,22,13,plum);
      for(let i=0;i<8;i++)r(x-29+i*3,49,1,12,sand);
      for(let h of [51,58])e(x+3,h,3,3,gold);
      r(x+18,36,3,29,ink);line(x+19,37,x+35,29,plum,2);
      for(let h of [0,1])box(x+14+h*13,50-h*3,11,15+h*3,h?silver:mint,plum);
    }else if(type==='tea'){
      const mugs=k==='erin'?[2,5,8,8,8][j]:4+n%5;
      for(let i=0;i<2;i++)rail(x,18+i*25,86);
      for(let i=0;i<mugs;i++){
        let v=x-34+(i%4)*20,h=23+Math.floor(i/4)*25;
        r(v,h,1,6,ink);e(v+6,h+9,5,4,plum);e(v+6,h+9,4,2,c[0]);
        box(v-6,h+4,13,12,colors[(n+i)%12],ink,white);
        r(v-4,h+6,2,6,white);if(j>2)r(v-4,h+8,8,1,c[1]);
      }
    }else if(type==='glow'){
      for(let i=0;i<6;i++)bulb(x-37+15*i,23+(i%3)*11+noise(n,i)%13,i%2?gold:pearl);
      if(k==='sakura')for(let i=0;i<4+j;i++){
        const v=u-36+10*i;
        box(v,85,8,7,colors[(n+i)%12],ink,pearl);r(v+5,89,5,3,ink);
      }
    }else if(type==='film'){
      box(x-43,18,86,47,black,plum,silver);box(x-38,21,76,40,pearl,ink);
      for(let i=0;i<10;i++)r(x-34+i*7,19,3,2,silver);
      if(k==='avery'){
        e(x+20,34,9,9,gold);
        for(let i=0;i<4;i++)f([[x-36+17*i,58],[x-29+17*i,33+noise(i,n)%14],[x-15+17*i,58]],i%2?pine:teal);
        for(let i=0;i<2;i++)stool(a,z-24+i*39,125,i?orange:blue);
      }else{landscape(a,x-16,48,k);landscape(a,x+14,51,k);}
    }else if(type==='keys'){
      if(k==='leda'){
        for(let i=0;i<7;i++){
          let v=x-43+i*12;
          box(v,36,13,14,i%2?mist:blue,deep,pearl);r(v+5,41,3,4,i%2?blue:mist);
        }
        for(let i=0;i<4;i++)bulb(x-30+i*22,19+i%2*5,i%2?gold:mint);
      }else{
        landscape(a,x-22,45,k);
        e(x+22,36,17,17,plum);e(x+22,36,15,15,gold);e(x+22,36,13,13,pearl);
        line(x+22,36,x+22,26,ink,2);line(x+22,36,x+28,38+j,ink,2);
      }
    }else if(type==='glass'){
      box(x-39,18,78,42,cream,ink,pearl);
      for(let i=0;i<3;i++){
        let v=x-36+i*24;
        r(v,21,23,36,[blue,pool,teal][i]);line(v+3,55,v+17,25,mist,2);line(v+9,55,v+21,31,mint);
        f([[v,60],[v+23,60],[v+50,183],[v+25,183]],[blue,green,gold][i]+'39');
      }
      if(j&&k==='isha')for(let i=0;i<5*j;i++){r(w-17,91-i*3,5,1,ink);r(w-19,90-i*3,2,2,colors[i%12]);}
    }else{
      for(let i=0;i<3;i++){
        const u=x-29+29*i,v=46+(i%2)*16;
        for(let d of [-1,1])line(u+d*9,v-12,u,8,ink);
        pot(a,u,v,2,i%2,c[1]);
        for(let h=0;h<3;h++){r(u+5,v+h*4,1,5,pine);e(u+(h%2?2:7),v+h*4,4,2,h%2?green:lime);}
      }
    }
  }
  function room(a,k,j,time){
    const {r,e,f,box,line}=a,c=palette(k),n=L.index(k),type=L.rooms[k][1];
    const night=!L.invited(k)&&(time.minutes>=1130||time.minutes<375);
    const {obj:x,win:u,shelf:z,sofa:b,plant:p}=layout(k);
    r(0,0,w,h,ink);r(6,5,w-12,93,c[0]);
    for(let i=8;i<w-8;i+=14){
      r(i,5,3,95,'#ffee9e22');
      for(let v=17;v<89;v+=17){
        const xx=i+(v%2?5:0);
        r(xx,v,3,2,'#ffe9bc59');r(xx+1,v-2,1,6,'#faf4d345');
        if(type==='keys'||type==='tea')r(i,v-6,14,1,c[1]+'50');
      }
    }
    for(let i=8;i<w;i+=44)box(i,76,44,23,c[1],plum,c[4]);
    floor(a,6,100,w-12,140,n);
    for(let y of [4,72,96]){box(5,y,w-10,7,wood,ink,sand);r(7,y+5,w-14,2,plum);}
    r(6,103,w-12,9,shadow);
    r(6,9,6,231,plum);r(w-12,9,6,231,plum);
    scenery(a,u-39,23,78,58,k,j,night);
    f([[u-33,102],[u+34,102],[u+54,147],[u-12,147]],night?'#91ace122':'#ffef9975');
    shelf(a,z,108,k,66,3);
    pot(a,z-16,41,3,j,colors[n%12]);landscape(a,z+16,35,k);
    wall(a,k,x,u,z,j);
    table(a,x,122,c);
    pot(a,u+(n%2?22:-22),104,1,j,c[2]);
    rug(a,196,170,164,58,c,n);
    stool(a,x+(x===332?-53:53),119,type==='sew'?red:c[3]);
    sofa(a,b,221,c,n);lamp(a,b===60?111:281,204,c[3]);
    rug(a,p,210,70,34,c,n+1);stool(a,p,213,c[2]);
    if(j>1)pot(a,p===60?27:366,186,3,j,c[3]);
    if(type==='plant')for(let i=0;i<3;i++)pot(a,z-25+i*25,116,2,j);
    if(k==='debbie'||k==='breezy'){
      const d=k==='debbie'?-1:1,ux=d<0?13:w-15;
      line(ux,218,ux,94,wine,3);line(ux,94,x-13,94,wine,3);
      line(ux-1,218,ux-1,94,red);line(ux,94,x-13,94,red);
    }
    box(148,211,96,26,c[1],ink,c[4]);box(151,214,90,19,c[2],c[4]);
    a.text(196,221,'LANDING',pearl);f([[191,236],[201,236],[196,241]],gold);
    for(let d of [0,1])box(5+d*243,232,139,16,c[1],black,sand);
    if(night)r(6,5,w-12,h-8,'#21144851');
  }
  function paint(bg,k,time){
    const j=L.age(),n=L.index(k),{obj:x,win:u,plant:p}=layout(k),quiet=!A.motion();
    room(FarmPlacesArt.kit(bg),k,j,time);
    let a;
    return (d,brush,clock,t,sprites)=>{
      d.drawImage(bg,0,0);
      if(!a||a.d!==d)a=FarmPlacesArt.kit(d.canvas);
      const i=quiet?0:Math.floor(clock*8);
      O.draw(a,k,x,95,i,j,1.12);
      if(!L.bit(k,j))sparkle(a,x+26,61,i);
      for(let v=0;v<6;v++)a.r(u-29+noise(v,n)%63,100+(i+noise(v,77))%40,1,1,'#fffdcdaf');
      pot(a,p,199,L.state().roots?.[k]?5:2,j,L.card(k)===1?teal:rust);
      if(L.state().roots?.[k])pot(a,p<180?p+24:p-24,213,1,0,gold);
      sparkle(a,p+14,160,i+9,gold);
    };
  }
  return {w,h,colors,palette,pot,rug,stool,table,landscape,scenery,sofa,floor,shelf,layout,paint,lamp,room};
})();
