/* A bright public December on one bank. The view from beneath the ice
   has a different horizon. All the lights are drawn on the game canvas. */
'use strict';
window.FarmWinterArt=(()=>{
  const W=()=>FarmWinter;
  const ink='#18203d',night='#1b2143',berry='#743456',wine='#973e57',red='#d4454d',coral='#ff8062',
    peach='#ffba76',gold='#ffd45f',lemon='#fff19e',cream='#fff5ce',white='#faffff',snow='#d1f5f6',
    frost='#8dcedd',teal='#39778e',cobalt='#385489',blue='#6375ac',plum='#6b5284',purple='#9a7ab1',
    ivy='#256157',pine='#40835b',mint='#84cf9b',jade='#63c9bc',wood='#783946',bark='#a55540',toast='#d78a51';
  const noise=FarmArt.noise;
  const dyes=[red,jade,gold,purple];
  const tones=[gold,jade,coral,purple],paper=[red,cobalt,ivy,purple];
  function star(a,x,y,s,c=cream){
    const {r,f}=a;
    if(s<3){r(x-s,y,s*2+1,1,c);r(x,y-s,1,s*2+1,c);return;}
    f([[x,y-s],[x+2,y-2],[x+s,y],[x+2,y+2],[x,y+s],[x-2,y+2],[x-s,y],[x-2,y-2]],c);
    r(x,y,1,1,white);
  }
  function bulb(a,x,y,c,g=7){
    a.e(x,y,g,g,c+'2d');a.e(x,y,Math.max(2,g*.57),Math.max(2,g*.57),c+'60');
    a.e(x,y,2,2,c);a.r(x-1,y-1,2,2,white);
  }
  function flakes(a,n,w,h,up=false,count=47){
    for(let i=0;i<count;i++){
      const u=noise(i,59),v=noise(i,89);
      const y=(v+n*(i%3+1)*1.5)%h,x=u%w+4*Math.sin((n+i)*.2);
      const z=up?h-y:y;
      if(i%17===0)star(a,x,z,1,snow);else a.r(x,z,1+(i%3===0),1+(i%4===0),i%2?snow:white);
    }
  }
  function evergreen(a,x,y,h,lights=false){
    const {r,f}=a;
    r(x-3,y-h/2,6,h/2,wood);
    for(let j=0;j<4;j++){
      const v=y-h+.165*j*h,s=h*(.12+.075*j),u=v+.325*h;
      f([[x-s,u],[x,v],[x+s,u],[x+2,u-2]],j%2?ivy:pine);
      f([[x-s,u-2],[x,v],[x+s,u-2],[x+4,v+.2*h],[x-1,u-4],[x-.3*s,u-8]],j%2?frost:snow);
    }
    if(lights)for(let j=0;j<4;j++)for(let i=1;i<=j+2;i++){
      const t=i/(j+3),s=h*(.12+.075*j),u=y-h+(.16*j+.31)*h;
      bulb(a,x+s*(t*2-1),u-5+4*Math.sin(t*3.14),dyes[(i+2*j)%4],4);
    }
  }
  function sky(a,n,ground=82){
    const {w,r,e}=a;
    a.fade(0,ground,[night,'#202949','#293564','#345281',blue,'#c58799']);
    for(let i=0;i<58;i++)r(noise(i,25)%w,noise(i,17)%ground,1,1,i%3?white:gold);
    e(155,19,10,10,cream);e(159,16,9,9,'#26325a');
    for(let i=-2;i<w+22;i+=14){
      const y=ground-5-noise(i,865)%22;
      a.box(i,y,15,ground-y+2,cobalt,ink);
      for(let j=0;j<3;j++)r(i+2+j*4,y+3,2,3,noise(i,j)%3?gold:teal);
      r(i-1,y-2,17,3,snow);r(i+1,y+1,9,1,frost);
    }
    r(0,ground,w,a.h-ground,frost);r(0,ground,w,6,white);
    for(let i=0;i<45;i++)r(noise(i,3)%w,ground+5+noise(i,7)%Math.max(1,a.h-ground-5),5,1,snow);
  }
  function garland(a,x,y,length,n,count=14){
    const wave=i=>y+7*Math.sin(i/count*3.14159);
    for(let i=0;i<count;i++){
      const x0=x+length*i/count,u=x+length*(i+1)/count;
      a.line(x0,wave(i),u,wave(i+1),ivy,2);
      a.r(x0,wave(i),1,5,ink);bulb(a,x0,wave(i)+5,dyes[i%4],(n+i)%6<2?7:4);
    }
  }
  function parcel(a,x,y,w=24,h=18,v=0,cloth){
    const {r,box,e}=a;
    box(x,y,w,h,paper[v]||red,ink,peach);
    if(v===3&&cloth){
      for(let i=1;i<w-1;i++)for(let j=1;j<h-1;j++)r(x+i,y+j,1,1,cloth.colors[+cloth.design[((j-1)%8)*8+(i-1)%8]]);
    }else for(let i=0;i<(w>>2);i++)r(x+1+i*4,y+1,1,h-2,'#fee89b46');
    r(x+1,y+h*.41,w-2,3,cream);r(x+w*.43,y+1,3,h-2,lemon);
    for(let d of [-1,1]){
      e(x+w*.48+3*d,y-2,4,3,gold);e(x+w*.48+3*d,y-2,2,1,red);
    }
  }
  function wreath(a,x,y,s=14){
    const {e}=a;
    for(let i=0;i<18;i++){
      const t=i*Math.PI/9,u=x+Math.cos(t)*s,v=y+Math.sin(t)*s;
      e(u,v,4,4,i%2?ivy:pine);e(u-1,v-1,2,2,i%4?mint:red);
    }
    e(x-3,y+s,5,4,red);e(x+3,y+s,5,4,berry);e(x,y+s,3,3,gold);
  }
  function platform(a,id,n,s,up){
    const j=W().stops.indexOf(id),c=tones[j],{r,box,e,line}=a;
    const phase=n*4;
    for(const [i,x] of [92,426].entries()){
      for(let u=0;u<14;u++)e(x-65+u*10,54+Math.sin(u)*2,6,4,snow);
      garland(a,x-65,81,134,phase,12);wreath(a,x+(i?47:-47),117,10);
    }
    for(let i=0;i<23;i++)e(197+i*5.7,82,4,2,snow);
    for(let i=0;i<11;i++)star(a,197+i*12,96+Math.sin(i*9),1,i%3?gold:cream);
    const x=309,y=239;
    e(x,y,32,31,c+'24');e(x,y,22,21,c+'41');
    box(x-11,y-13,23,28,c,ink,white);r(x-2,y-12,3,26,ink);
    r(x-15,y-17,30,5,ink);r(x-13,y-18,25,3,white);
    const q=2+Math.sin(phase*.5);
    star(a,x,y,8+q,white);star(a,x,y,5,gold);
    for(let i=0;i<3;i++){
      const left=x-16+i*16,v=y+22+2*(i%2),k=W().keys[j+i*4];
      line(x,y+9,left,v-1,ink);
      box(left-6,v,13,10,W().done(k,s)?gold:W().wrapped(k,s)?jade:cream,ink);
      line(left-5,v+1,left,v+5,red);line(left,v+5,left+5,v+1,red);
    }
    if(up){
      r(0,0,a.w,a.h,'#4c4eb537');
      for(let i=0;i<7;i++)star(a,206+18*i,146-Math.sin(i*.5)*9,3,white);
    }
    flakes(a,phase,a.w,a.h,up,82);
  }
  function advent(a,n,s,today){
    const {r,e,box,text}=a;
    sky(a,n);evergreen(a,18,102,61);evergreen(a,171,103,86);
    box(30,17,128,81,berry,ink,peach);
    for(let i=0;i<12;i++){
      const x=35+30*(i%4),y=22+24*Math.floor(i/4),k=W().keys[i],on=W().done(k,s);
      box(x,y,27,22,on?gold:W().wrapped(k,s)?teal:night,ink,on?cream:blue);
      if(on){r(x+13,y,2,21,wood);r(x,y+11,25,2,wood);bulb(a,x+12,y+10,cream,7);}
      else{text(x+13,y+8,String(i+13),cream);e(x+22,y+15,1,1,gold);}
      if(today===i+13)star(a,x+23,y+3,5,white);
    }
    garland(a,18,4,154,n);flakes(a,n,188,110,false,16);
  }
  function lantern(a,n,where,s,m){
    const {r,e,f,box}=a;
    sky(a,n);evergreen(a,33,94,72,true);evergreen(a,149,86,54);
    const i=W().stops.indexOf(where),c=tones[i];
    e(92,39,39,39,c+'2c');e(92,39,27,27,c+'45');
    r(90,0,4,23,ink);box(74,20,38,42,c,ink,white);
    r(69,19,48,5,ink);r(72,16,42,4,white);r(70,61,46,4,ink);
    for(let x of [76,108])r(x,20,2,43,wood);
    star(a,93,40,14+Math.sin(n),white);star(a,93,40,8,lemon);
    for(let j=0;j<3;j++){
      const key=W().keys[i+4*j],x=53+40*j,y=73+7*(j%2),done=W().done(key,s);
      a.line(93,62,x,y,ink);
      if(W().wrapped(key,s)&&!done){const gift=W().wrapped(key,s);parcel(a,x-14,y+2,28,20,gift.i,gift.cloth);continue;}
      box(x-14,y,29,21,done?mint:cream,ink);
      f([[x-13,y+1],[x,y+10],[x+14,y+1]],done?teal:frost);
      a.text(x,y+11,String(13+i+4*j),night);
    }
    flakes(a,n,188,110,m,36);
  }
  function car(a,n,where,backward){
    sky(a,n);
    evergreen(a,15,81,62);evergreen(a,175,82,44);
    a.r(0,94,188,2,ink);a.r(0,96,188,2,gold);
    const x=94+Math.sin(n*.15)*8;
    if(backward){a.d.save();a.d.translate(188,0);a.d.scale(-1,1);}
    FarmLoopArt.tram(a,x,91,{night:true},backward?berry:ivy,true,1);
    garland(a,x-62,31,128,n,11);
    if(backward)a.d.restore();
    flakes(a,n,188,110,backward,42);
  }
  function tree(a,n,s){
    const {r,w,h,box}=a;
    a.room('#873954','#cc765d');r(0,0,w,h,'#1e264177');
    for(const x of [8,137]){a.window(x,17,40,44,true);r(x,59,40,2,snow);}
    for(const [x,h] of [[17,9],[27,14],[37,11],[144,13],[154,10],[164,15]]){
      r(x,61-h,3,h,cream);bulb(a,x+1,59-h,peach,9);
    }
    evergreen(a,95,101,89,true);star(a,95,13,12,s.sky?tones[s.sky.order[0]]:gold);star(a,95,13,7,white);
    for(let j=0;j<12;j++)if(s.sent?.[W().keys[j]]){
      const x=95+(j%2?1:-1)*(8+(j%3)*5),y=34+j*4;
      star(a,x,y,4,dyes[j%4]);
    }
    const items=Object.values(s.wrapped||{});
    for(let j=0;j<5;j++){const item=items[j];parcel(a,26+j*28,82+7*(j%2),23,16,item?.i??j%3,item?.cloth);}
    garland(a,0,0,190,n,18);
  }
  function gift(a,n,k,g,delivered=false){
    const {r,e,box,text}=a,i=W().index(k),j=i%4;
    sky(a,n,71);evergreen(a,13,77,57,true);evergreen(a,165,76,53);
    a.plank(0,75,188,35,[wood,bark,toast]);garland(a,24,3,150,n,15);
    if(g?.paper&&!delivered){
      parcel(a,64,39,59,48,g.i,g.cloth);
      box(90,54,44,18,cream,wood);text(112,60,W().name(W().recipient(k)).toUpperCase(),night);
    }else{
      box(51,23,88,66,teal,ink,frost);
      if(j===0){
        for(let x of [70,97])for(let y of [29,56])box(x,y,25,25,toast,bark,peach);
        if(g?.work?.pattern){for(let u=0;u<8;u++)for(let v=0;v<8;v++)if(g.work.pattern[v][u]==='1')r(72+u*6,33+v*6,5,5,cream);
        }
        else star(a,96,54,20,cream);
      }else if(j===1){
        const hands=g?.work?.hands||[11,5,7];
        dial(a,94,56,25,hands[1],0);
        for(let m of [0,2]){
          const t=hands[m]*Math.PI/6,d=m===0?19:10;
          a.line(94,56,94+Math.sin(t)*d,56-Math.cos(t)*d,m===0?coral:jade,2);
        }
        e(94,56,2,2,cream);
      }
      else if(j===2){
        box(64,28,62,55,frost,ink);star(a,76,45,5,cream);star(a,111,36,5,white);
        const p=g?.work?.path||[20,0,4,24];
        for(let i=1;i<p.length;i++)a.line(72+11*(p[i-1]%5),33+11*Math.floor(p[i-1]/5),72+11*(p[i]%5),33+11*Math.floor(p[i]/5),red,2);
      }else{
        box(57,28,76,54,cobalt,ink);boat(a,102,74,true);
        const beam=g?.work?.trace;
        if(beam)for(let i=1;i<beam.length;i++){
          const [x,y]=beam[i-1],[u,v]=beam[i];
          a.line(68+x*9,31+y*7,68+u*9,31+v*7,gold,2);
        }
        else star(a,101,38,5,gold);
      }
      if(delivered){parcel(a,32,75,21,14,g.i,g.cloth);r(30,76,26,2,gold);}
    }
    flakes(a,n,188,110,false,18);
  }
  function icing(a,pattern,twist,j){
    const {d,r,e,box}=a;
    a.plank(0,0,188,110,[bark,wood,toast]);
    function biscuit(x,y,size,rot){
      box(x-3,y-3,2*size+6,size*2+6,berry,ink,coral);
      const gap=Math.floor(size/4);
      for(let i=0;i<4;i++){
        const u=i%2,v=i>>1;
        d.save();d.translate(x+size*(u+.5),y+size*(v+.5));d.rotate((rot?.[i]||0)*Math.PI/2);d.translate(-size/2,-size/2);
        box(0,0,size,size,toast,bark,peach);
        for(let m=0;m<4;m++)for(let n=0;n<4;n++){
          const filled=pattern[n+v*4][m+u*4]==='1';
          r(m*gap+1,n*gap+1,gap-1,gap-1,filled?cream:'#a14b365f');
        }
        e(u?size-4:3,v?size-4:3,2,2,red);
        d.restore();
      }
    }
    biscuit(9,6,48,twist);biscuit(122,27,28);
    a.text(150,90,'SAMPLE',white);a.text(150,14,['PEAR','HOUSE','WHEEL'][j],white);
  }
  function dial(a,x,y,r,v,goal){
    const {e,line}=a;
    const point=(p,d)=>[x+d*Math.sin(p*Math.PI/6),y-d*Math.cos(p*Math.PI/6)];
    for(let i=0;i<18;i++){
      const [u,b]=point(i*2/3,r+2);e(u,b,3,3,toast);
    }
    e(x,y,r,r,ink);e(x,y,r-2,r-2,peach);e(x,y,r-4,r-4,night);
    for(let i=0;i<12;i++){const [u,b]=point(i,r-7);e(u,b,i===goal?3:1,i===goal?3:1,i===goal?gold:frost);}
    line(x,y,...point(v,r-9),cream,2);e(x,y,3,3,red);
  }
  function dials(a,hands,goal){
    a.r(0,0,188,110,night);garland(a,6,0,183,1);
    for(let i=0;i<3;i++){
      const x=34+60*i;dial(a,x,52,25,hands[i],goal[i]);
      a.text(x,88,String(hands[i]||12),white,2);
      if(i<2)a.text(x+30,90,'-',gold);
    }
  }
  function ice(a,path,blocks,picks,last){
    const {r,e,box,line,f}=a;
    a.r(0,0,188,110,cobalt);for(const x of [12,29,155,175])evergreen(a,x,18+x%4*23,39);
    box(42,3,104,104,snow,ink);
    const pos=v=>[54+20*(v%5),15+20*Math.floor(v/5)];
    for(let j=0;j<25;j++){
      const [x,y]=pos(j);r(x-9,y-9,19,19,j%2?frost:'#9cd6e4');r(x-8,y-7,9,1,snow);
      if(blocks.includes(j)){e(x,y+4,10,5,cobalt);e(x,y-1,9,8,white);e(x+3,y,5,6,snow);}
      if(picks.includes(j)){e(x,y,7,7,path.includes(j)?teal:red);star(a,x,y,6,path.includes(j)?mint:gold);}
    }
    for(let j=1;j<path.length;j++)line(...pos(path[j-1]),...pos(path[j]),white,2);
    let [x,y]=pos(last);r(x-5,y-8,1,14,ink);f([[x-4,y-8],[x+5,y-4],[x-4,y]],red);
    [x,y]=pos(path.at(-1));
    e(x,y+5,6,2,teal);r(x-4,y-2,8,8,berry);e(x,y-3,4,4,peach);r(x-5,y-7,10,3,red);r(x-3,y-9,6,2,gold);
    for(let i=0;i<2;i++)r(x-4+i*5,y+5,4,2,ink);
  }
  function boat(a,x,y,on){
    a.f([[x-12,y-6],[x+12,y-6],[x+8,y],[x-7,y]],red);
    a.r(x-7,y-13,14,7,wood);a.r(x-4,y-11,7,5,on?lemon:ink);a.r(x+3,y-18,3,5,ink);
    if(on)bulb(a,x,y-9,gold,8);
  }
  function harbor(a,posts,bits,out,ray){
    const {r,line,box,text}=a;
    a.fade(0,110,[night,cobalt,teal,ivy]);
    for(let i=0;i<85;i++)r(noise(i,5)%188,noise(i,4)%110,3+noise(i,1)%7,1,'#c3eef64c');
    const pos=([u,v])=>[28+21*u,13+21*v];
    for(let i=1;i<ray.trace.length;i++)line(...pos(ray.trace[i-1]),...pos(ray.trace[i]),gold,2);
    for(const [i,p] of posts.entries()){
      const [x,y]=pos(p),q=bits[i]?6:-6;
      box(x-8,y-8,17,17,night,ray.touched.has(i)?gold:teal);
      line(x-6,y-q,x+6,y+q,snow,2);text(x-4,y+(q>0?1:-6),String(i+1),lemon);
    }
    bulb(a,7,55,gold,9);boat(a,175,22+21*out,ray.right);
  }
  function ribbon(a,x,y,n){
    const {f,line}=a;
    for(let j=0;j<24;j++){
      const phase=n*.09+j*.2;
      const z=y+7*Math.sin(phase),h=7+Math.sin(j*.4+n*.12)*4;
      f([[x+j*3,z],[x+j*3+3,z+1],[x+j*3+3,z-h],[x+j*3,z-h-1]],j%2?'#7ef4b981':'#85b7e287');
      line(x+j*3,z,x+j*3+2,z,j%2?jade:mint);
    }
  }
  function gleam(a,x,y,q){
    const {line,r}=a;
    for(let i=0;i<8;i++){
      const t=i*Math.PI/4+q;
      line(x,y,x+Math.cos(t)*13,y+Math.sin(t)*13,white);
    }
    star(a,x,y,6,cream);r(x-1,y-1,3,3,gold);
  }
  function carriage(a,x,y){
    const {r,box,f,e}=a;
    e(x,y,26,3,night);
    box(x-25,y-10,50,9,red,ink,coral);box(x-15,y-19,28,11,red,ink,peach);
    r(x-13,y-17,10,6,frost);r(x,y-17,11,6,teal);
    for(let u of [x-16,x+16]){e(u,y,5,5,ink);e(u,y,2,2,blue);}
    f([[x+24,y-7],[x+24,y-4],[x+53,y-1],[x+53,y-13]],'#fff29973');
    bulb(a,x+24,y-6,cream,6);
  }
  function chime(a,x,y,k=1){
    const {r,e,d,f,line}=a;
    d.save();d.translate(x,y);d.scale(k,k);
    line(0,-50,0,-39,wood,3);e(0,-36,5,5,peach);
    e(0,0,5,5,bark);e(0,-23,15,15,gold);
    f([[-21,-1],[-15,-22],[14,-22],[20,-1]],gold);
    f([[7,-34],[15,-22],[18,-3],[9,-3]],toast);r(-18,-6,36,4,toast);
    r(-21,-4,42,3,lemon);r(-13,-23,3,10,lemon);r(-12,-27,3,5,white);
    e(-5,-36,8,4,red);e(6,-36,8,4,wine);e(0,-36,3,3,coral);d.restore();
  }
  function chair(a,x,y){
    const {r,box}=a;
    box(x-13,y-35,23,17,bark,ink,peach);box(x-14,y-21,4,21,bark,ink);
    box(x+6,y-15,4,15,bark,ink);box(x-14,y-15,29,5,bark,ink,coral);
    for(let j=0;j<5;j++)r(x-6+j%2,y-25+j*2,16,2,j%2?blue:paperColor(j));
  }
  function paperColor(j){return [cream,frost,white,snow,gold][j];}
  // Each image behind the clock is also the view through a station arch.
  function memory(a,i,n,turn=0){
    const {r,e,f,line,box}=a;
    sky(a,n);r(0,0,188,110,'#101a3a3f');
    if(i===0){
      for(let x of [10,26,142,160,178])evergreen(a,x,83,42+x%21);
      f([[8,110],[56,68],[120,68],[177,110]],ink);
      for(let j=0;j<3;j++)r(85,69+j*14,2+j,j+7,lemon);
      carriage(a,83-5*turn,82);
    }else if(i===1){
      box(38,6,111,92,wood,ink,peach);box(44,13,99,83,night,ink);
      e(94,53,44,40,blue);e(94,53,40,36,night);
      for(let j=0;j<12;j++){
        const q=j*Math.PI/6;e(94+37*Math.cos(q),53+33*Math.sin(q),2,2,gold);
      }
      a.d.save();a.d.translate(94,23);a.d.rotate(-.065*turn);chime(a,0,54,1.18);a.d.restore();
      r(21,96,145,6,wood);r(20,96,147,2,snow);
    }else if(i===2){
      e(92,82,84,24,teal);e(92,82,81,22,frost);
      for(let j=0;j<146;j++){
        const q=j/23;r(92+Math.sin(q)*54,81+Math.sin(2*q)*14,2,1,white);
      }
      for(let x of [17,155])evergreen(a,x,77,54,true);
      const phase=n*.09-turn*Math.PI/6,x=92+54*Math.sin(phase),y=81+14*Math.sin(phase*2);
      e(x,y,10,2,teal);r(x,y-11,2,11,ink);line(x,y-10,x-11,y-1,ink,2);
      f([[x-8,y-23],[x+6,y-23],[x+5,y-8],[x-8,y-9]],berry);
      line(x-13,y-13,x+13,y-28,coral,2);e(x,y-27,5,6,peach);r(x-6,y-33,12,4,ink);r(x-7,y-32,4,10,ink);
    }else{
      ribbon(a,37,33,n+turn*4);r(0,70,188,40,teal);
      for(let j=0;j<37;j++)r(noise(j,9)%188,73+noise(j,5)%34,6,1,frost);
      f([[0,110],[23,76],[125,76],[161,110]],snow);chair(a,79,95);
      line(62,99,77,76,blue);line(77,76,99,100,blue);
      for(let j=0;j<7;j++)star(a,35+19*j,79+j%4*7-turn*4,2,white);
    }
  }
  function echo(a,n,i,pos){
    memory(a,i,n,pos>6?pos-12:pos);
    const {e,line}=a,x=94,y=54,t=pos*Math.PI/6;
    for(let j=0;j<12;j++){
      const q=j*Math.PI/6,u=x+76*Math.sin(q),v=y-43*Math.cos(q);
      e(u,v,3,3,ink);e(u,v,1,1,frost);
    }
    const u=x+76*Math.sin(t),v=y-43*Math.cos(t);
    if(pos)line(x,y,u,v,'#b8ffde81');
    bulb(a,94,11,gold,11);bulb(a,u,v,jade,9);star(a,u,v,6,white);
    if(!pos)gleam(a,94,11,n*.1);
    flakes(a,n,188,110,true,20);
  }
  const stars=[[54,29],[134,26],[48,78],[141,80]];
  function skyMap(a,n,s,order){
    const {r,e,line,box}=a;
    a.fade(0,110,[night,'#223463',cobalt,blue,'#3e5279']);
    for(let i=0;i<93;i++)r(noise(i,7)%188,noise(i,2)%110,1,1,noise(i,9)%2?snow:frost);
    ribbon(a,94,18,n);ribbon(a,0,79,n+25);
    for(let j=0;j<12;j++){
      const u=94+82*Math.sin(j*Math.PI/6),v=55-48*Math.cos(j*Math.PI/6),c=tones[j%4];
      if(W().done(W().keys[j],s))bulb(a,u,v,c,6);
      else{e(u,v,3,3,night);e(u,v,2,2,teal);}
    }
    for(let i=1;i<order.length;i++)line(...stars[order[i-1]],...stars[order[i]],cream,2);
    if(order.length===4)line(...stars[order[3]],...stars[order[0]],cream,2);
    for(let j=0;j<4;j++){
      const [x,y]=stars[j],c=tones[j];
      if(s.windows?.[W().mirrors[j]]){
        e(x,y,13,13,c+'4d');star(a,x,y,11,c);star(a,x,y,7,cream);
      }else {e(x,y,6,6,cream);e(x,y,4,4,night);}
      const i=order.indexOf(j);
      if(i!==-1){box(x-6,y+9,13,10,night,c);a.text(x,y+11,String(i+1),white);}
    }
    if(W().number(s)===12)gleam(a,94,55,.1*n);
  }
  function breakfast(a,n,s){
    const {r,e,w,box}=a;
    a.room('#9f4e42','#f8a962');a.window(17,16,38,32,false);a.window(134,16,38,32,false);
    wreath(a,94,29,15);garland(a,2,0,187,n);
    e(94,84,84,23,wood);e(94,79,84,22,red);e(94,79,81,20,peach);
    for(let i=0;i<4;i++){
      const x=35+39*i,y=72+5*(i%2);e(x,y+5,15,6,wood);e(x,y+3,14,6,white);
      if(s.chairs?.[W().mirrors[i]]){
        FarmLoopArt.cup(a,x,y+5,tones[i]);
        for(let j=0;j<4;j++)r(x+j%2*2+Math.sin(n+j),y-9-j*3,1,2,snow);
      }else e(x,y+3,9,3,snow);
    }
    for(let j=0;j<5;j++)star(a,48+23*j,91,2,red);
    if(s.later){a.line(10,85,151,91,red);a.line(151,91,176,80,red);parcel(a,120,84,24,15,1);}
    if(s.sky)star(a,94,27,8,tones[s.sky.order[0]]);
  }
  function arch(a,x,y,i,w,h){
    const {d,e,r,box,f}=a;
    const c=tones[i];
    e(x,y-h+25,w/2,29,frost);r(x-w/2,y-h+25,w,h-25,blue);
    e(x,y-h+26,w/2-5,26,teal);r(x-w/2+5,y-h+26,w-10,h-26,ink);
    const p=document.createElement('canvas');p.width=188;p.height=110;
    memory(FarmPlacesArt.kit(p),i,6);d.drawImage(p,x-w/2+8,y-h+27,w-16,h-36);
    for(let side of [-1,1]){
      const u=x+side*(w/2-5);box(u-4,y-h+20,9,h-20,cobalt,ink,snow);r(u-3,y-h+21,2,h-25,frost);
      box(u-7,y-10,15,10,teal,ink,white);
      for(let j=0;j<3;j++)star(a,u,y-h+29+j*18,3,c);
    }
    for(let j=0;j<5;j++){
      const u=x-27+j*12,v=y-h+24;f([[u,v],[u+6,v],[u+2,v+5+(j%2)*6]],frost);
    }
    box(x-23,y-h+7,46,14,night,c);
    a.text(x,y-h+11,['GLASS','BELLS','RINK','TIDE'][i],snow);
    r(x-w/2,y-6,w,6,frost);r(x-w/2,y-7,w,2,white);
  }
  // When the camera follows someone down to the tracks they can still
  // tell which arch is above them from the reflection below their feet.
  function reflection(a,i){
    const {r,e,line,f,d}=a;
    d.save();d.globalAlpha=.48;
    if(i===0){
      f([[214,132],[260,132],[350,284],[124,284]],ink);
      for(let side of [-1,1]){
        line(237+24*side,132,237+115*side,285,frost,2);
        for(let j=0;j<6;j++)bulb(a,237+side*(28+j*16),145+25*j,gold,5);
      }
      for(let j=0;j<8;j++)r(236,138+19*j,3,8,lemon);
    }else if(i===1){
      e(237,208,97,60,ink);e(237,208,94,58,gold);e(237,208,91,56,night);
      e(237,208,72,45,teal);e(237,208,70,44,night);
      for(let j=0;j<60;j++){
        const q=j*Math.PI/30;
        e(237+81*Math.sin(q),208-49*Math.cos(q),j%5?1:3,j%5?1:2,j%5?frost:lemon);
      }
      star(a,237,208,6,gold);
    }else if(i===2){
      e(237,202,110,58,jade);e(237,202,106,55,cobalt);
      for(let j=0;j<250;j++){
        const q=j*Math.PI/125,x=Math.sin(q)*96,y=Math.sin(q*2)*39;
        r(237+x,203+y,2,1,white);r(237+x*.84,203+y*.77,2,1,frost);
      }
      for(let j=0;j<13;j++)star(a,146+15*j,244+9*Math.sin(j*2),2,peach);
    }else{
      f([[210,126],[262,126],[356,288],[117,288]],teal);
      for(let j=0;j<64;j++){
        const x=noise(j,37)%240,y=137+noise(j,6)%128;
        r(114+x,y,15,1,frost);
        if(j%4===0)star(a,119+x,y,2,white);
      }
      d.save();d.translate(0,414);d.scale(1,-1);
      for(let x of [165,237,305]){
        boat(a,x,196,true);line(x,185,x,156,wood,2);
        f([[x+2,157],[x+16,182],[x+2,183]],white);f([[x-2,164],[x-11,182],[x-2,182]],peach);
      }
      d.restore();
    }
    d.restore();
  }
  function under(k,w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const a=FarmPlacesArt.kit(c),{d,r,e,f,box,line,sign}=a;
    const yard=k==='yard',i=W().mirrors.indexOf(k);
    d.save();d.translate(0,131);d.scale(1,-1);sky(a,0,119);d.restore();
    r(0,0,w,132,'#0e123265');
    for(let x=-5;x<w;x+=12){
      f([[x,0],[x+11,0],[x+6,5+noise(x,3)%22]],x%3?snow:frost);
    }
    a.fade(121,h,[teal,'#27607a','#314f78','#263d6c','#242f59',night]);
    for(let j=0;j<132;j++){
      const x=noise(j,13)%w,y=132+noise(j,71)%(h-135);
      r(x,y,4+noise(j,8)%18,1,'#b9f2f334');
      if(j%6===0)star(a,x,y,2,frost);
    }
    if(!yard)reflection(a,i);
    const center=yard?177:164;
    for(let j=-20;j<w;j+=13)r(j,center-8,5,20,'#a4eee234');
    for(let off of [-6,8]){r(0,center+off,w,3,ink);r(0,center+off,w,1,frost);}
    if(yard){
      for(let j=0;j<4;j++)arch(a,93+149*j,137,j,111,105);
      for(let x of [11,167,317,465,620])evergreen(a,x,145,73,true);
      box(65,193,92,68,teal,ink,cream);box(68,196,86,61,night,teal);
      sign(111,250,'STARS',ink);
      a.table(221,261,79);FarmLoopArt.cup(a,205,240,berry);FarmLoopArt.cup(a,230,240,frost);
      sign(221,245,'PLACES',wood);
      e(410,224,35,35,ink);e(410,224,32,32,frost);e(410,224,30,30,night);
      for(let j=0;j<12;j++)e(410+24*Math.cos(j*Math.PI/6),224+24*Math.sin(j*Math.PI/6),2,2,cream);
      star(a,410,224,6,gold);sign(410,249,'HOUR',ink);
      FarmLoopArt.tram(a,535,259,{night:true},berry,true,1);
      garland(a,470,201,133,0);
    }else{
      arch(a,237,127,i,141,114);
      for(let x of [12,136,326,457])evergreen(a,x,131,85,true);
      for(let j=0;j<3;j++){line(39+j*29,46,39+j*29,103,cream);parcel(a,24+j*28,96-j%2*11,32,28,j);}
      sign(70,108,'TAGS',wood);chime(a,403,112,1.4);sign(403,110,'RING',wood);
      chair(a,90,228);sign(90,227,'SEAT',wood);
      e(383,212,42,25,cobalt);e(383,211,37,21,teal);
      for(let j=0;j<5;j++){e(361+j*10,205+7*(j%2),3,5,snow);e(362+j*10,212+7*(j%2),2,2,snow);}
      sign(386,227,'TRACKS',wood);
      for(let side of [-1,1])for(let j=0;j<2;j++){
        const u=237+side*(202+j*11);line(u,162,u+7*side,169,gold,2);line(u,176,u+7*side,169,gold,2);
      }
    }
    sign(w/2,h-28,yard?'UP':'13',wood);
    const moving=W().moving();
    return (ctx,p,clock)=>{
      ctx.drawImage(c,0,0);
      const a=FarmPlacesArt.kit(ctx.canvas),n=moving?clock*6:0,s=W().read();
      for(let j=0;j<4;j++)ribbon(a,j*149,22+8*Math.cos(j+n*.06),n+j);
      if(yard){
        for(let j=0;j<4;j++){
          const u=93+149*j;
          if(s.windows?.[W().mirrors[j]])bulb(a,u,31,tones[j],18);
          if(s.chairs?.[W().mirrors[j]])gleam(a,u,143,n*.08);
        }
        for(let j=0;j<4;j++){
          const [x,y]=stars[j];star(a,69+x*.45,193+y*.59,5,tones[j]);
        }
        if(s.sky)for(let j=0;j<4;j++){
          const [x,y]=stars[s.sky.order[j]],[u,v]=stars[s.sky.order[(j+1)%4]];
          a.line(69+x*.45,193+y*.59,69+u*.45,193+v*.59,cream);
        }
        if(W().number(s)===12)gleam(a,316,221,n*.07);
        bulb(a,410+24*Math.cos(n*.1),224-24*Math.sin(n*.1),gold,6);
      }else{
        const q=(s.dials?.[k]??[4,9,6,2][i])*Math.PI/6;
        if(i===1)a.line(237,208,237+78*Math.sin(q),208-49*Math.cos(q),lemon,2);
        if(i===2)gleam(a,237+96*Math.sin(q),203+39*Math.sin(q*2),n*.1);
        if(i===3)ribbon(a,176,248,n);
        if(s.chairs?.[k])star(a,90,190,6,tones[i]);
        for(let j=0;j<3;j++){
          const gift=W().wrapped(W().keys[i+4*j],s);
          if(gift)parcel(a,24+j*28,96-j%2*11,32,28,gift.i,gift.cloth);
        }
        bulb(a,237,21,tones[i],s.windows?.[k]?25:10);
        if(!s.windows?.[k])bulb(a,237+12*Math.sin(n*.2),21+7*Math.cos(n*.2),white,9);
      }
      flakes(a,n,w,h,true,78);
    };
  }
  return {advent,lantern,platform,car,tree,gift,icing,dials,ice,harbor,echo,skyMap,breakfast,under};
})();
