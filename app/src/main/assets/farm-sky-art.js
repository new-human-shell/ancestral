/* The Upstairs Ocean. Shipwrights and ordinary household articles.
   Integer art at one, two and three times the board's native resolution. */
'use strict';
window.FarmSkyArt=(()=>{
  const ink='#191635',black='#11122d',shadow='#110f2847',violet='#3d2c5f',grape='#6a4277',iris='#8367a4',
    royal='#294283',sea='#215995',blue='#2e7fba',pool='#54b6ca',teal='#1c818d',deep='#244369',pine='#25585f',
    pearl='#fff5d7',cream='#ffdfa1',white='#fffcf6',mist='#c4e9ee',mint='#83e4ce',green='#58916b',lime='#b7df75',
    rust='#a4454a',wine='#80264a',red='#e1374c',pink='#ff8882',orange='#fa9151',gold='#ffca58',sand='#e3a568',
    wood='#a15d49',plum='#5b3648',silver='#91aecb',cloud='#f7c4bb',sky='#6968ae',bright='#f5ffac';
  const C={ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright};
  const {noise}=FarmArt;
  const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pulse=(n,amp=1,rate=.27)=>Math.round(amp*Math.sin(n*rate));
  function sparkle(a,x,y,n,c=pearl){
    const {r}=a,j=1+Math.round(1.19+1.16*Math.cos(n*.24+x));
    r(x,y-j,1,2*j+1,c);r(x-j+1,y,2*j-1,1,c);
    if(j===3){r(x-1,y-1,1,3,c);r(x+1,y-1,1,3,c);}
  }
  function buoy(a,x,y,n,lit=true){
    const {e,r}=a;
    e(x,y,8,3,deep);r(x-6,y-3,13,4,ink);r(x-5,y-2,11,2,lit?red:royal);
    r(x-4,y-6,9,5,ink);r(x-3,y-6,7,4,lit?pearl:silver);
    r(x-2,y-14,5,9,ink);r(x-1,y-13,3,8,lit?gold:pool);
    if(lit)e(x,y-14,7+pulse(n),7+pulse(n),'#ffdf5444');
    e(x,y-14,4,3,ink);e(x,y-14,3,2,lit?pearl:teal);
    r(x-9,y,6,1,mint);r(x+4,y,7,1,mist);
  }
  function parasol(a,x,y,n,s=1,lean=1){
    const r=(u,v,w,h,c)=>a.r(x+u*s,y+v*s,w*s,h*s,c);
    const f=(pts,c)=>a.f(pts.map(([u,v])=>[x+u*s,y+v*s]),c);
    a.e(x,y+3*s,10*s,2*s,shadow);
    r(-1,-11,3,13,ink);r(0,-10,1,9,gold);
    r(-2,-12,5,2,ink);r(-1,-11,3,1,cream);
    r(2*lean-(lean===-1?2:0),-11,2,4,ink);r(2*lean,-10,1,2,gold);
    r(-10,-4,21,2,ink);r(-9,-3,19,1,pink);
    f([[-10,-4],[-7,1],[0,4],[7,1],[11,-4]],ink);
    f([[-8,-3],[-6,0],[0,3],[6,0],[9,-3]],red);
    f([[-8,-3],[-6,0],[0,2],[-4,-3]],wine);
    f([[4,-3],[1,2],[6,0],[9,-3]],rust);
    r(-3,-3,7,1,cream);r(-1,-1,3,2,pink);
    r(-11+pulse(n),2,6,1,mist);r(5+pulse(n),3,6,1,mint);
    r(-1,3,3,2,ink);r(0,3,1,2,gold);
  }
  // A leather school case, the lantern of a little ferry, a can of film...
  function cargo(a,x,y,type,n){
    const {e,r,f,line}=a;
    e(x,y+4,7,2,deep);
    y+=pulse(n);
    e(x,y,8,8,'#ffff8f19');
    if(type===0){
      r(x-4,y-6,9,12,ink);r(x-3,y-5,3,10,gold);r(x+1,y-5,3,10,cream);
      r(x-3,y-5,2,3,pearl);r(x-4,y-2,9,3,wood);r(x-2,y-1,5,1,cream);
    }else if(type===1){
      e(x,y-5,3,3,ink);e(x,y+5,2,2,ink);e(x,y-4,1,2,cream);e(x,y,6,5,ink);e(x,y,5,4,gold);
      r(x-7,y+2,15,3,ink);r(x-6,y+2,13,2,orange);r(x-3,y-2,2,4,bright);
    }else if(type===2){
      e(x,y,7,7,ink);e(x,y,6,6,gold);e(x,y,2,2,pearl);
      for(const [u,v] of [[0,4],[4,0],[0,-4],[-4,0]])e(x+u,y+v,1,1,plum);
      r(x+3,y+5,6,2,ink);
    }else if(type===3){
      e(x,y,5,6,ink);e(x,y,4,5,gold);r(x-3,y-2,2,4,bright);
      e(x+4,y-6,4,2,ink);e(x+4,y-6,3,1,lime);r(x-1,y-7,2,3,plum);
    }else if(type===4){
      r(x-7,y-5,14,11,ink);r(x-6,y-4,12,9,gold);r(x-5,y-3,10,6,pine);
      line(x-3,y+1,x+2,y-2,pearl);r(x+2,y,2,2,white);
    }else if(type===5){
      f([[x,y-7],[x+7,y-1],[x,y+7],[x-7,y-1]],ink);
      f([[x,y-6],[x+6,y-1],[x,y+6],[x-6,y-1]],gold);
      line(x,y-5,x,y+5,rust);line(x-4,y-1,x+5,y-1,cream);
    }else if(type===6){
      r(x-6,y-6,12,13,ink);r(x-5,y-5,10,11,gold);r(x-4,y-4,8,8,pearl);
      for(let j=-3;j<4;j+=2)r(x-3,y+j,j===3?4:6,1,wood);
    }else{
      e(x,y,7,7,ink);e(x,y,6,6,orange);e(x-1,y-1,5,5,gold);
      e(x-2,y-3,2,1,bright);r(x-1,y-1,3,5,type===8?red:wood);
    }
    sparkle(a,x+5,y-5,n);
  }
  function reef(a,x,y,i){
    const {r,e,f}=a;
    e(x,y+3,11,7,deep);e(x,y+2,10,6,teal);
    f([[x-9,y+2],[x-6,y-6],[x-1,y-9],[x+3,y-9],[x+7,y-6],[x+10,y+3],[x+4,y+7],[x-5,y+7]],ink);
    f([[x-8,y+2],[x-5,y-5],[x-1,y-8],[x+3,y-8],[x+6,y-5],[x+9,y+2],[x+4,y+4],[x-6,y+5]],violet);
    e(x-2,y-5,5,3,grape);r(x-5,y-7,6,1,silver);r(x-7,y-1,3,4,grape);
    r(x-8,y+5,5,1,mint);r(x+4,y+5,3,1,pool);
    if(i%3===0){
      r(x+2,y-3,2,7,rust);r(x+1,y-5,2,7,red);
      for(let j of [-1,1]){r(x+1+2*j,y-3+j,3,2,pink);r(x+1+3*j,y-5+j,1,3,red);}
    }
  }
  function teeth(a,x,y,n,big){
    const {r,e,f}=a;
    for(let side of [-1,1]){
      const u=x+side*(7+pulse(n,1));
      r(u-1,y-8,2,17,red);r(u-(side>0?3:0),y-8,4,2,pink);
      r(u-(side>0?4:0),y+7,5,1,pink);
    }
    if(big){
      const v=y+pulse(n);
      e(x,v,6,5,wine);r(x-4,v-2,9,4,ink);r(x,v-7,1,3,gold);
      r(x-3,v-2,2,2,cream);r(x+2,v-2,2,2,cream);
      for(let i=-3;i<=3;i+=2)r(x+i,v+1,1,2,red);
    }else{
      r(x-1,y-5,3,6,pearl);r(x-1,y+3,3,2,gold);
    }
  }
  // Five strip clouds on the lower shore. The roofs are upside down
  // in the water each time the last page of the chart is turned.
  function skyline(a,n,level=0,h=34){
    const {r,e,f,w,fade}=a;
    const colors=[
      [royal,sky,iris,pink,cream],[deep,blue,pool,mint,cream],[violet,grape,rust,orange,gold],
      [sea,teal,pool,mint,white],[grape,iris,cloud,sand,cream],[ink,grape,iris,pink,orange],
      [black,violet,royal,blue,pool],[ink,violet,grape,pink,gold],[black,ink,violet,wine,red]
    ][level];
    fade(0,h,colors);
    const u=Math.floor(w*.73);
    for(let i=0;i<24;i++){
      const x=noise(i,84)%w,y=noise(i,78)%Math.max(h-6,5);
      if(i%4===0&&level>4)sparkle(a,x,y,n);else r(x,y,1,1,pearl);
    }
    const radius=Math.min(24,Math.floor(h*.44));
    e(u,h-radius-3,radius+4,radius+4,'#fee97e40');
    e(u,h-radius-3,radius-1,radius-1,level>6?pink:cream);
    e(u-1,h-radius-4,radius-2,radius-2,level>6?gold:pearl);
    for(let i=0;i<7;i++){
      const x=Math.round((noise(i,65)+Math.floor(n*.15))%(w+46))-23,y=noise(i,54)%Math.max(h-7,4);
      r(x-16,y+2,33,1,'#fff2ba85');r(x-10,y+1,16,1,cloud);r(x-4,y,9,1,cream);
    }
    for(let i=0;i<w;i+=7){
      const x=i,y=h-3-noise(i,44)%Math.min(h-4,13);
      r(x,y,7,h-y,level>5?violet:royal);r(x+3,y-4,1,4,royal);
      if(noise(x,45)%2)r(x+4,y+1,1,2,gold);
    }
    const inc=Math.max(7,Math.floor(h*.26));
    for(let x=0;x<w+inc;x+=inc){
      const y=h-noise(x,27)%inc;
      f([[x-inc,y+5],[x+1,y-inc/2],[x+inc,y+5]],ink);
      r(x-5,y+1,11,h+3-y,ink);
      if(x%3===0)r(x+2,y,2,3,gold);
    }
    r(0,h-2,w,2,deep);r(0,h-3,w,1,mint);
  }
  const tile=22,ox=9,oy=32;
  function chart(a,q,n,mode=''){
    const B=FarmSkyWake,{r,e,f,line,box,text}=a,m=B.map(q),storm=B.trouble(q);
    const pos=i=>[ox+11+tile*B.X(i),oy+11+tile*B.Y(i)];
    const last=m.index===8,big=B.stage(q)===2,left=B.left(q),on=B.done(q);
    r(0,0,a.w,a.h,ink);skyline(a,n,m.index,oy+3);
    const sea1=last?royal:sea,sea2=last?deep:blue;
    for(let i=0;i<54;i++){
      const [x,y]=pos(i);
      r(x-11,y-11,22,22,i%2?sea1:sea2);
      r(x-11,y-11,22,1,'#131a4332');r(x-11,y-11,1,22,'#1a255042');
      r(x-11,y-11,1,1,'#c1f2ff85');
      if(m.open[i]){
        const vx=noise(i,46)%12-6+pulse(n+i*.2,2,.12);
        r(x+vx-1,y+4,5,1,'#7ce9f85e');r(x-vx-3,y-6,3,1,'#70dddd61');
      }else reef(a,x,y,i);
    }
    for(let x of [4,208]){
      r(x,oy-3,4,139,plum);r(x+1,oy-3,2,139,wood);
      for(let y=oy-2;y<166;y+=11){r(x-1,y,6,3,ink);r(x,y,4,2,cream);}
    }
    for(let i of storm){
      const [x,y]=pos(i);
      r(x-10,y-10,21,21,big?'#931d4385':'#5a214d70');
      teeth(a,x,y,n,big);
    }
    const [dx,dy]=pos(m.dock);
    if(!left.length)e(dx,dy-2,10,10,'#c8ff685a');
    buoy(a,dx,dy+4,n,!left.length);
    for(let i of left){
      const [x,y]=pos(i);cargo(a,x,y,m.index,n+i);
    }
    const [x,y]=pos(q.i);
    if(!on)for(const d of ['n','s','e','w']){
      const u=m.move[q.i][d];if(u===q.i)continue;
      const [h,k]=pos(u),cx=(h-x)/22,cy=(k-y)/22;
      const t=mode===d?8:3,px=x+cx*13,py=y+cy*13,col=mode===d?gold:'#c8fff3cd';
      f([[px+cx*t,py+cy*t],[px-cy*t,py+cx*t],[px+cy*t,py-cx*t]],col);
    }
    if(q.hold||q.clear)e(x,y-1,10,9,q.hold?'#fada886a':'#90ffe375');
    parasol(a,x,y+2+pulse(n),n);
    if(on)for(let j=0;j<6;j++)sparkle(a,x+noise(j,11)%24-12,y+noise(j,21)%15-11,n);
    r(0,165,a.w,8,ink);r(8,165,200,1,pool);
    for(let j=0;j<q.max;j++){
      r(11+j*8,168,6,3,j<q.ribs?red:grape);
      if(j<q.ribs)r(12+j*8,168,4,1,pink);
    }
    for(let i=0;i<3;i++)r(97+8*i,168,6,3,i<B.stage(q)?grape:mint);
    for(let i=0;i<m.items.length;i++)r(198-i*9,168,6,3,q.mask&(1<<i)?gold:grape);
  }
  return {C,motion,pulse,sparkle,buoy,parasol,cargo,reef,teeth,skyline,chart,tile,ox,oy};
})();
