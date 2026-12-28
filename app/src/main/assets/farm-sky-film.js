/* The first light in a whale's eye. The surface of the sea faces
   the town, so the drift and the foam are along the top of the frame. */
'use strict';
window.FarmSkyFilm=(()=>{
  const A=FarmSkyArt,S=FarmSky,H=FarmSkyHands;
  const {person}=S,{noise}=FarmArt;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  const {sparkle,pulse,skyline,parasol}=A;
  function canopy(a,n,h=38,mode=0){
    const {r,f,w}=a;
    r(0,0,w,h,mode===1?deep:royal);
    for(let x=0;x<w;x+=3){
      const y=h+pulse(x+n,2,.095)+pulse(n-x,1,.25),col=mode===1?teal:blue;
      r(x,5,3,y-6,col);r(x,9+noise(x,7)%7,3,1,'#fffeb831');
      r(x,y-7,3,5,pool);r(x,y-3,3,3,mint);r(x,y,3,1,pearl);
      if(noise(x,20)%4===0)r(x,y+2,3,1,mist);
      if(noise(x,12)%9===0)r(x,y+3,1,3,white);
    }
    for(let i=0;i<24;i++){
      const left=noise(i,21)%(w+100),y=noise(71,i)%h;
      const x=(left+noise(i,8)%4+n*.35)%(w+100)-50;
      const span=3+noise(i,19)%33;
      f([[x,y],[x+span,y],[x+span-7,y+4],[x+7,y+2]],'#94eef139');
    }
    for(let j=0;j<6;j++){
      const x=(n+noise(j,34))%(w+100)-50,y=h+3+pulse(n+j*4,1);
      f([[x,y-8],[x+13,y-8],[x+5,y+19],[x-17,y+45]],'#ffe39525');
    }
  }
  function whale(a,x,y,n,scale=1,dressed=true){
    const f=(points,c)=>a.f(points.map(([u,v])=>[Math.round(x+u*scale),Math.round(y+v*scale)]),c);
    const r=(u,v,w,h,c)=>a.r(x+u*scale,y+v*scale,w*scale,h*scale,c);
    const e=(u,v,rx,ry,c)=>a.e(x+u*scale,y+v*scale,rx*scale,ry*scale,c);
    const line=(u,v,h,j,c,w=1)=>a.line(x+u*scale,y+v*scale,x+h*scale,y+j*scale,c,scale*w);
    const k=pulse(n,4,.12),b=pulse(n+6,2,.13);
    // The two flukes move with a phase delay at the peduncle.
    f([[34,0],[51,-2+b],[64,-6+k],[75,-21+k],[84,-23+k],[80,-11+k],[73,-4+k],[80,0+k],
      [87,10+k],[76,7+k],[65,0+k],[57,2+k],[37,9]],ink);
    f([[32,2],[51,-1+b],[65,-5+k],[76,-19+k],[82,-21+k],[78,-10+k],[70,-4+k],[79,2+k],
      [84,8+k],[76,5+k],[65,-2+k],[58,k],[38,6]],royal);
    f([[64,-5+k],[76,-19+k],[82,-21+k],[75,-15+k],[70,-6+k]],pool);
    f([[22,-11],[30,-19],[39,-18],[33,-14],[38,-7]],ink);
    f([[25,-11],[31,-18],[36,-17],[31,-15],[35,-9]],blue);
    f([[-72,1],[-67,-8],[-52,-15],[-34,-22],[-11,-23],[15,-17],[39,-9],[54,-4+b],[60,-4+b],[57,2+b],[35,11],[11,19],
      [-14,23],[-36,22],[-53,18],[-66,13],[-72,6]],black);
    f([[-70,1],[-65,-7],[-51,-13],[-34,-20],[-11,-21],[13,-16],[38,-8],[56,-3+b],[55,1+b],[35,9],
      [10,17],[-13,21],[-36,20],[-53,16],[-66,11],[-70,6]],royal);
    f([[-69,1],[-65,-7],[-51,-13],[-34,-20],[-11,-21],[13,-16],[38,-8],[56,-3+b],[42,-4],
      [21,-6],[12,-3],[-3,-5],[-21,-4],[-38,-1],[-50,-3],[-65,4]],blue);
    f([[-64,-6],[-51,-13],[-34,-20],[-11,-21],[13,-16],[25,-12],[2,-14],[-16,-12],[-39,-12],[-47,-8]],pool);
    f([[-51,-13],[-34,-20],[-11,-21],[13,-16],[-11,-19],[-30,-17]],mint);
    // Pleated throat. Individual grooves follow the lower jaw.
    f([[-68,6],[-57,8],[-43,8],[-29,5],[-17,7],[-3,11],[15,11],[34,8],[10,17],[-13,21],[-36,20],[-53,16],[-66,11]],silver);
    f([[-68,6],[-57,8],[-43,8],[-29,5],[-16,8],[0,13],[-23,13],[-41,15],[-56,13],[-66,10]],mist);
    for(let i=0;i<8;i++)line(-60+i*5,9-Math.max(0,i-4),-50+i*6,16+Math.min(4,i),i<4?blue:royal);
    r(-66,5,22,1,black);line(-44,5,-32,3,black);line(-32,3,-25,5,black);
    for(let i=0;i<42;i++){
      const u=noise(3,i)%68-53,v=noise(84,i)%11-11;
      r(u,v,i%5===0?2:1,1,i%2?pool:mint);
    }
    // An eye the color of a house with the light still on.
    e(-33,0,5,3,deep);e(-33,0,3,3,black);
    if(n%71!==65){e(-34,0,2,2,gold);r(-35,-1,1,3,black);r(-33,-1,1,1,white);}
    r(-37,-4,6,1,sea);
    if(dressed)harness(a,x+2*scale,y-16*scale,n,scale);
    const v=pulse(n+4,4,.13);
    f([[-19,6],[-11,5],[0,9],[15,22+v],[28,26+v],[25,30+v],[10,28+v],[-6,20],[-15,13]],black);
    f([[-17,7],[-10,6],[-1,10],[14,23+v],[25,27+v],[23,28+v],[10,26+v],[-6,18]],blue);
    f([[-16,8],[-11,11],[9,24+v],[22,27+v],[11,27+v],[-6,19]],mint);
    for(let i=0;i<5;i++)r(-11+i*5,9+i*3+Math.round(i*v/5),2,1,mist);
  }
  function harness(a,x,y,n,s){
    const {r,box,e,line,f}=a;
    const d=pulse(n,1);
    r(x-4*s,y,8*s,34*s,ink);r(x-2*s,y,5*s,34*s,wood);r(x-1*s,y,1*s,28*s,gold);
    for(let i=0;i<6;i++)r(x-2*s,y+5*i*s,5*s,1*s,orange);
    box(x-6*s,y+12*s,12*s,9*s,gold,ink,pearl);
    r(x-4*s,y+14*s,8*s,5*s,plum);r(x-1*s,y+12*s,2*s,6*s,sand);
    r(x-9*s,y-3*s,18*s,5*s,black);r(x-7*s,y-8*s,14*s,7*s,plum);
    box(x-6*s,y-18*s,12*s,16*s,wood,ink,gold);
    f([[x-9*s,y-17*s],[x,y-27*s],[x+10*s,y-17*s]],ink);
    f([[x-7*s,y-18*s],[x,y-25*s],[x+3*s,y-18*s]],red);
    r(x-s,y-31*s,2*s,7*s,ink);r(x,y-31*s,5*s,2*s,red);
    e(x,y-12*s,6*s,6*s,ink);e(x,y-12*s,5*s,5*s,cream);
    r(x,y-16*s,s,5*s,ink);line(x,y-12*s,x+(3+d)*s,y-11*s,ink,s);
    for(let i of [-3,1])r(x+i*s,y-6*s,2*s,3*s,gold);
    if(n%24<2)sparkle(a,x+7*s,y-16*s,n);
  }
  function lineOfRoofs(a,n,height=98){
    const {r,e,f,w}=a;
    for(let i=0;i<10;i++){
      const x=-16+27*i,y=height+noise(i,72)%13-7,col=i%3?wine:deep;
      r(x,y,26,45,col);r(x+3,y-15,6,15,ink);r(x+4,y-14,3,12,wood);
      f([[x-4,y],[x+11,y-16],[x+30,y]],ink);
      f([[x-1,y-1],[x+11,y-15],[x+21,y-2]],i%2?royal:grape);
      for(let j=y-10;j<y;j+=4)r(x+10,j,4,1,iris);
      for(let j=0;j<2;j++){
        const u=x+3+j*12;
        r(u-1,y+3,9,11,ink);r(u,y+4,7,8,noise(i,j)%3?gold:deep);
        r(u+3,y+4,1,8,plum);r(u,y+7,7,1,plum);
      }
      for(let j=0;j<3;j++)e(x+7+Math.floor((n+j*4)%13/2),y-17-(n+j*4)%13,j+1,j+1,'#fdedcc55');
    }
  }
  function boat(a,x,y,n,team,yellow=false){
    const {r,e,f,line}=a;
    const v=y+pulse(n,2,.2);
    e(x,v+6,38,4,shadow);
    f([[x-37,v-9],[x+36,v-9],[x+23,v+1],[x,v+7],[x-25,v+1]],ink);
    f([[x-32,v-7],[x+31,v-7],[x+21,v+1],[x,v+5],[x-23,v+1]],wine);
    r(x-38,v-10,76,3,ink);r(x-35,v-9,70,1,orange);
    for(let j=0;j<Math.min(3,team.length);j++){
      const u=x-20+j*20;person(a,team[j],u,v-5,j===1?'up':n%23<12?'left':'right',0,.82);
    }
    r(x+7,v-42,3,38,ink);r(x+8,v-41,1,35,cream);
    e(x+13,v-42,6,5,ink);e(x+13,v-41,4,3,plum);
    r(x+7,v-43,3,4,gold);r(x+9,v-46,8,2,gold);r(x+16,v-44,2,5,gold);
    r(x+10,v-43,5,6,ink);r(x+16,v-39,3,4,ink);r(x+17,v-39,1,3,cream);
    f([[x-36,v-8],[x-30,v-11],[x-23,v-7],[x-16,v-10],[x-8,v-7],[x,v-10],[x+8,v-7],
      [x+16,v-10],[x+23,v-7],[x+29,v-11],[x+37,v-8],[x+24,v+2],[x,v+8],[x-25,v+1]],black);
    for(let j=-2;j<=2;j++){
      const u=x+j*15,jump=Math.abs(j);
      f([[u-6,v-7],[u,v-9],[u+6,v-7],[x,v+6]],j===0?red:jump===1?rust:wine);
      r(u-2,v-8,5,1,pink);
    }
    if(yellow){
      for(let j=-2;j<=2;j++){
        const u=x+j*15;
        f([[u-6,v-7],[u,v-9],[u+6,v-7],[x,v+6]],j===0?cream:Math.abs(j)===1?gold:orange);
      }
      f([[x-5,v-5],[x,v-8],[x+6,v-5]],red);r(x-1,v-6,1,5,wine);
    }
    r(x-2,v+5,5,3,ink);r(x-1,v+6,3,2,gold);
    for(let j of [-1,1]){
      r(x+24*j-12+pulse(n,3),v+4,18,1,mint);r(x+29*j-13+pulse(n-3,2),v+2,9,1,pearl);
    }
  }
  function laundry(a,n,kind,team){
    const {r,e,f,line,box,w}=a;
    r(0,0,w,113,royal);r(0,0,w,24,deep);
    for(let i=0;i<8;i++){
      const x=i*31;
      box(x-5,7,32,53,pool,ink,mint);
      r(x-3,9,27,34,blue);r(x-3,10,27,24,sea);
      r(x-3,10,27,12,royal);
      if(i===1||i===5){r(x+6,24,8,24,deep);r(x+9,18,2,11,deep);}
      r(x+9,7,3,52,ink);r(x-4,32,30,2,ink);
    }
    r(0,56,w,15,teal);r(0,58,w,4,mint);r(0,70,w,43,plum);
    for(let j=0;j<5;j++)for(let i=-1;i<=15;i++){
      r(i*17-j*2,71+j*9,16,8,(i+j)%2?blue:teal);
    }
    for(let j of [5,42,133,170]){
      box(j,35,35,43,silver,ink,pearl);r(j+2,41,31,2,deep);r(j+3,38,8,2,plum);
      for(let i=0;i<3;i++){r(j+18+i*5,37,4,4,ink);r(j+19+i*5,38,2,2,i===0?red:gold);}
      const x=j+17,y=59;
      e(x,y,14,14,ink);e(x,y,12,12,mist);e(x,y,10,10,deep);e(x,y,8,8,royal);
      e(x+pulse(n+j,4),y+pulse(n+j+6,3),4,3,j===5?pink:pool);e(x-4,y-4,2,2,white);
      r(j+4,74,25,1,ink);
    }
    box(79,7,52,63,sky,ink,cream);r(82,10,46,54,sea);r(82,33,46,30,teal);
    f([[83,11],[103,11],[85,41]],pool);r(97,10,3,52,mint);
    r(119,47,7,3,gold);r(79,66,53,4,wood);
    f([[0,84],[44,75],[90,85],[132,73],[210,78],[210,113],[0,113]],sea);
    if(kind==='dry'){
      person(a,'erin',57,95,'right',0,1.5);person(a,'debbie',150,95,'left',0,1.5);
      f([[66,69],[99,75],[142,68],[140,95],[101,99],[66,94]],deep);
      f([[67,69],[99,74],[141,68],[139,94],[101,98],[67,93]],pearl);
      for(let j=0;j<4;j++)r(76+j*18,74,2,17,cream);
      for(let j=0;j<12;j++)r(67+j*6,87+A.pulse(n+j,2,.2),5,2,j%2?mist:pool);
      return;
    }
    const lift=kind==='lift',v=lift?Math.floor((n%45)*1.4):0;
    for(let j=0;j<54;j++){
      let x=noise(j,9)%207+1,y=78+noise(j,5)%33;
      r(x,y,8,1,j%3?pool:mist);
      if(j%4===0)e(x,y,4+pulse(n+j,2),1,blue);
    }
    if(lift)boat(a,105,104-v,n,team);
    else{
      person(a,'debbie',64,96,'right',0,1.34);person(a,'breezy',146,96,'left',0,1.34);
      for(let j of [1,-1]){
        const x=105-39*j;
        line(x+6*j,68,x+16*j,95,ink,3);line(x+6*j,68,x+16*j,95,cream,1);
        r(x+16*j-10,95,22,6,ink);r(x+16*j-9,95,20,2,wood);r(x+16*j-7,97,16,2,lime);
      }
      parasol(a,107,100-((kind==='open')?Math.abs(pulse(n,19,.07)):0),n,kind==='open'?2:1);
    }
    for(let i=0;i<31;i++){
      const x=noise(i,6)%w,y=106-((2*n+noise(i,78))%112);
      r(x,y,1,2+i%6,mint);r(x,y,1,1,white);
      if(i%5===2)e(x,y-1,1,1,mist);
    }
  }
  function windowSeat(a,n,level,team,focus=false){
    const {r,e,f,line,box,w}=a;
    skyline(a,n,level,81);
    r(0,80,w,34,deep);
    for(let j=0;j<6;j++){
      r(0,84+5*j,w,1,sea);
      r((n+53*j)%w,84+5*j,18,1,mint);
    }
    r(0,0,9,113,ink);r(w-9,0,10,113,ink);r(0,0,w,6,ink);
    for(let x of [3,w-6])r(x,0,1,113,sand);
    for(let x=0;x<w;x+=15){
      f([[x,6],[x+8,17],[x+15,6]],ink);
      f([[x+1,6],[x+8,15],[x+14,6]],x%2?red:gold);
    }
    const lead=team[0],cx=focus?138:150;
    const cy=focus?54:53;
    for(let size of [38,32,29])e(cx,cy,size,size,'#ffe4a934');
    e(cx,cy,29,29,ink);e(cx,cy,27,27,gold);e(cx,cy,25,25,deep);e(cx-1,cy-1,23,23,royal);
    for(let j=0;j<8;j++){
      const q=j*Math.PI/4,x=cx+Math.round(27*Math.cos(q)),y=cy+Math.round(27*Math.sin(q));
      r(x-1,y-1,3,3,wood);r(x,y-1,2,2,cream);
    }
    FarmSkyItems.object(a,lead,cx,cy+pulse(n,2,.17),n,2);
    for(let j=0;j<5;j++)sparkle(a,cx+noise(18,j)%65-32,cy+noise(j,22)%45-22,n+j*3,j%2?gold:mint);
    for(let j=0;j<4;j++)box(0,90+j*6,w,7,wood,plum,sand);
    r(0,89,w,2,ink);r(0,71,91,4,plum);r(0,71,91,1,cream);
    for(let i of [23,81])box(i-2,67,5,24,wood,ink,cream);
    e(53,99,24,5,plum);person(a,lead,54,99,focus||n%48<13?'right':'down',0,2);
  }
  function droplet(a,n){
    const {r,e,f}=a;
    for(let i=0;i<34;i++){
      const u=(noise(i,11)-n%27+21)%210,v=113-(noise(i,65)+Math.floor(n*.8))%121;
      e(u,v,1,1,mist);r(u,v+2,1,3,'#69dbf3a6');
    }
  }
  function lighthouse(a,x,y,n,level){
    const {r,box,e,f,line}=a;
    e(x,y+2,25,7,ink);e(x,y,21,6,royal);
    box(x-12,y-24,25,25,wood,ink,sand);
    r(x-6,y-14,12,13,ink);r(x-4,y-13,9,11,gold);r(x,y-14,1,13,wood);
    box(x-7,y-47,15,24,pearl,ink,cream);
    r(x-6,y-39,13,6,wine);r(x-6,y-41,13,3,red);
    r(x-11,y-47,23,4,ink);
    box(x-7,y-58,15,11,gold,ink,pearl);r(x-2,y-56,4,8,white);
    f([[x-12,y-57],[x,y-69],[x+12,y-57]],black);
    f([[x-9,y-58],[x,y-66],[x+2,y-58]],red);
    const d=pulse(n,7,.15);
    f([[x,y-52],[x+101,y-53+d*3],[x+101,y-39+d*3]],'#fbd29747');
    for(let j=0;j<5;j++)r(x-9+j*4,y-20,2,2,j<=level%5?gold:deep);
  }
  function shore(a,n,team,level){
    const {r,e,f,line}=a;
    skyline(a,n,level,73);
    canopy(a,n,13,1);
    r(0,73,210,40,sea);
    for(let i=0;i<20;i++)r(5+(noise(11,i)+n)%204,75+noise(i,19)%32,10,1,pool);
    lighthouse(a,35,86,n,level);
    for(let j=0;j<13;j++){
      const u=j*13+61;
      r(u,93,12,19,wood);r(u,93,12,2,sand);r(u,98,12,1,plum);
    }
    r(59,103,152,4,ink);r(63,106,3,9,plum);r(187,105,4,8,plum);
    for(let i=0;i<team.length;i++){
      const x=198-(team.length-1-i)*27;
      person(a,team[i],x,99,(n+5*i)%24<20?'left':'down',0,1.23);
    }
    if(level>2)sparkle(a,35,34,n);
  }
  function firstFlight(a,n,team,level,wide){
    const {r,e}=a;
    skyline(a,n,level,100);
    lineOfRoofs(a,n,116);
    canopy(a,n,12);
    const ya=wide?95:72;
    if(wide){
      whale(a,107+pulse(n,5,.07),56+pulse(n,2,.12),n,1,false);
      for(let j of [3,8,15]){const v=95-pulse(n+j,2);r(15+j*11,v,18,1,mist);}
    }
    droplet(a,n);
    boat(a,wide?45:104+pulse(n,14,.08),ya,n,team);
  }
  function clock(a,n,team,close){
    const {r,e,f,box}=a;
    const C=[black,violet,plum,grape,iris];
    a.fade(0,113,C);
    for(let j=0;j<54;j++)r(noise(j,1)%210,noise(j,2)%113,1,1,gold);
    for(let k=0;k<3;k++){
      const x=[36,100,165][k],y=k===1?46:69,rad=k===1?38:22;
      e(x,y,rad,rad,ink);e(x,y,rad-2,rad-2,wood);e(x,y,rad-4,rad-4,gold);e(x,y,rad-7,rad-7,plum);
      for(let i=0;i<12;i++){
        const t=Math.PI*i/6+(k===1?1:-1)*(close?0:n*.028);
        const u=Math.round(rad*Math.cos(t)),v=Math.round(rad*Math.sin(t));
        box(x+u-4,y+v-4,9,9,wood,black,gold);
        if(i%2===0)a.line(x,y,x+u*.8,y+v*.8,sand,3);
      }
      e(x,y,7,7,black);e(x,y,5,5,gold);e(x,y,3,3,plum);
    }
    for(let i=0;i<3;i++)r(0,96+i*6,210,5,i%2?plum:sand);
    team.slice(0,3).forEach((k,i)=>person(a,k,67+i*32,100,'up',0,1.25));
  }
  function draw(a,n,id,team,level){
    if(['laundry','lift','open','dry'].includes(id))return laundry(a,n,id,team);
    if(id==='object'||id==='hand')return windowSeat(a,n,level,team,id==='object');
    if(id==='pier')return shore(a,n,team,level);
    if(id==='clock'||id==='stop')return clock(a,n,team,id==='stop');
    if(id==='ocean'||id==='flight')return firstFlight(a,n,team,level,id==='ocean');
    if(id==='girl')return FarmSkyTale.otherSide(a,n);
    skyline(a,n,level,113);
    lineOfRoofs(a,n,121);
    canopy(a,n,11);
    if(id==='rain')droplet(a,n);
    else whale(a,99+pulse(n,9,.04),62+pulse(n,2,.12),n,1,id!=='free');
  }
  return {draw,whale,canopy,boat,laundry,lineOfRoofs,droplet,lighthouse};
})();
