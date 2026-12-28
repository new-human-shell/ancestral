/* Four shop fronts on one little enamel sign. Windows light up for
   people at home. Feet on the pavement follow the board's chosen hour. */
'use strict';
window.FarmRollArt=(()=>{
  const T=FarmRollTimes,L=FarmLotArt,V=FarmWireFigures;
  const {ink,black,cream,pink,plum,sky,mint,green,red,gold,teal,leaf,pearl,sea,wood,cocoa,sand,white,edge,grape,blue,shadow}=L.C;
  const fronts=['STATION','GLASS','ARCADE','PRESS'];
  const wall=['#b65b3c','#278572','#8e586c','#345376'];
  function board(a,crowd,n,frame,group){
    const {r,e,f,box,line,text,fade}=a;
    const t=T.fields(n),late=t.minutes>=1140||t.minutes<360,warm=t.minutes<460||t.minutes>1005;
    const u=Math.floor(210*t.minutes/1440),y=8+Math.round(7*Math.abs(Math.sin(t.minutes/230)));
    fade(0,64,late?[ink,grape,blue,plum]:warm?[grape,pink,'#ff936f','#ffd487']:[blue,sky,mint,cream]);
    e(u,y,10,10,late?pearl:gold);
    if(late){
      e(u+4,y-3,9,9,ink);
      for(let j=0;j<33;j++)r(FarmArt.noise(j,0)%216,FarmArt.noise(j,1)%30,1,1,white);
    }else for(let j=0;j<4;j++){
      const x=(18+83*j+Math.floor(frame*.45))%249-16,h=10+j*3;
      e(x-5,h,9,3,'#fff9eeab');e(x+3,h-2,7,4,'#fffeec9c');e(x+11,h,5,2,cream);
    }
    r(0,66,216,32,late?'#6d4752':sand);
    for(let j=0;j<6;j++){r(0,66+j*6,216,1,late?plum:wood);for(let h=0;h<12;h++)r(h*20+j%2*10,66+j*6,1,6,late?plum:wood);}
    for(let i=0;i<4;i++){
      const x=1+i*54,h=[29,22,27,31][i],w=52,c=wall[i],z=crowd.filter(p=>p.group===i);
      const active=group===i;
      if(i===3)box(x+31,h-14,7,17,wood,edge,cream);
      box(x,h,w,69-h,c,edge,sand);
      if(i===0){
        f([[x-1,h],[x+26,h-12],[x+53,h]],edge);e(x+26,h-5,6,6,ink);e(x+26,h-5,4,4,gold);
        line(x+26,h-5,x+26+3*Math.sin(t.minutes*.105),h-5-3*Math.cos(t.minutes*.105),ink);
      }
      if(i===1)for(let j=0;j<5;j++)f([[x+j*10,h],[x+5+j*10,h-6],[x+10+j*10,h]],teal);
      if(i===2)for(let j=0;j<6;j++)box(x+2+j*9,h-4,4,6,c,edge,sand);
      box(x-1,h-1,w+2,4,active?gold:wood,ink,active?white:sand);
      z.forEach((p,j)=>{
        const y=36+Math.floor(j/6)*7;
        const xx=x+4+j%6*8;
        box(xx,y,6,6,p.status==='home'?gold:p.status==='out'?sky:ink,ink,p.status==='quiet'?plum:pearl);
        if(p.status==='home')r(xx+2,y+3,2,2,wood);
      });
      box(x+3,51,46,11,active?gold:edge,ink,cream);text(x+26,54,fronts[i],active?edge:pearl);
      for(let j=0;j<7;j++)r(x+4+j*7,62,5,6,j%2?cream:c);
      const movers=z.filter(p=>p.room);
      const page=movers.length?Math.floor(frame/26)%movers.length:0;
      for(let j=0;j<Math.min(3,movers.length);j++){
        const m=movers[(j+page)%movers.length],v=(j===1?-1:1);
        const dx=Math.round(3*Math.sin(frame*.23+i+j));
        V.actor(a,m.k,x+11+j*15+dx,84+j%2*6,v>0?'right':'left',frame?1+Math.floor(frame/2)%4:0,1,true,FarmYears.age());
      }
      if(active){
        r(x,93,52,4,ink);r(x+1,94,50,2,gold);
      }
    }
  }
  const tone=q=>q.status==='home'?'#ebad48':q.status==='quiet'?'#3c3460':T.hues[q.group];
  function ribbon(a,n,k,j){
    const {r,text}=a,d=T.noon(n),list=j?[k,j]:[k],top=j?13:11,height=j?16:14;
    r(0,0,240,a.h,ink);
    list.forEach((key,i)=>{
      const y=top+(height+4)*i;
      for(let p of T.shifts(key,n)){
        const x=Math.round((p.start-d)/6),w=Math.round((p.end-d)/6)-x;
        r(x,y,w,height,tone(p));r(x,y,1,height,ink);
        if(p.room&&w>9)r(x+2,y+3,w-4,1,cream);
      }
    });
    for(let i=0;i<24;i++)r(i*10,9,1,i%3?2:4,sand);
    for(let i=0;i<8;i++)text(10+i*30,2,['12A','3','6','9','12P','3','6','9'][i],cream);
    if(j)for(let p of T.shares(k,j,n)){
      const x=Math.round((p.start-d)/6),w=Math.round((p.end-d)/6)-x;
      r(x,29,w,4,white);
    }
    const x=Math.floor((n-d)/6);
    r(x,8,1,a.h-9,white);a.f([[x-3,a.h-1],[x+3,a.h-1],[x,a.h-6]],white);
  }
  function person(a,k,j,n){
    const {r,box,e}=a,info=T.state(k,n),b=wall[info.group],dark=T.fields(n).minutes<360||T.fields(n).minutes>=1140;
    a.fade(0,45,dark?[ink,grape,sky]:[blue,mint,pearl]);
    r(0,41,186,35,wood);r(0,58,186,2,edge);r(0,60,186,2,sand);
    for(let x=0;x<186;x+=11)box(x,61,12,12,wood,cocoa,sand);
    box(21,6,144,46,b,ink,cream);r(20,4,146,5,ink);r(21,5,144,2,sand);
    for(let i=0;i<5;i++)a.window(26+i*28,12,22,30,dark);
    L.pennants(a,0,9,93,4,dark);L.pennants(a,93,4,186,9,dark);
    L.lamp(a,11,57,dark);L.lamp(a,175,57,dark);
    const age=FarmYears.age();
    V.actor(a,k,j?73:93,66,j?'right':'down',0,2.16,true,age);
    if(j)V.actor(a,j,111,66,'left',0,2.16,true,age);
    if(T.starred(k))FarmSkyArt.sparkle(a,j?55:76,31,3,gold);
  }
  return {board,person,ribbon};
})();
