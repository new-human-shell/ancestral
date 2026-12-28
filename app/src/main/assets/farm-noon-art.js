/* Flowers, terracotta and dark wood in the west arcade. */
'use strict';
window.FarmNoonArt=(()=>{
  const A=FarmLoopArt;
  const {ink,pitch,slate,plum,berry,red,pink,rose,peach,gold,sun,cream,white,sage,green,pine,foam,sea,lake,dusk,purple,brown,wood,cedar,flax}=A.colors;
  const {sign,clock,vines,cup,plate,ring}=A;
  const lilac='#c798dd',dark='#51416d',tile='#a84537',stone='#9c6463',sky='#91d1e8',plaster='#f4cd91',blue='#513a84';
  const noise=FarmArt.noise;
  function tree(a,x,y,s=1){
    const {r,e,line}=a;
    e(x,y,43*s,7*s,'#48336058');
    for(let j=0;j<6;j++){
      const u=x+(j-2)*s*15,v=y-s*(50+noise(2,j)%15);
      line(x-3*s,y-2,x-2*s,y-28*s,brown,6*s);line(x,y-26*s,u,v,brown,4*s);
      line(x,y-9*s,x,y-24*s,wood,2*s);line(x,y-25*s,u,v,wood,s);
    }
    for(let j=0;j<34;j++){
      const dx=noise(j,9)%93-46,dist=dx*dx/60;
      e(x+dx*s,y-(59+noise(j,5)%20-dist*.5)*s,13*s,13*s,dark);
    }
    for(let j=0;j<60;j++){
      const dx=noise(j,2)%89-44,dist=dx*dx/60;
      const u=x+dx*s,v=y-(65+noise(j,5)%21-dist*.5)*s,col=[blue,purple,lilac,purple][j%4];
      e(u,v,11*s,9*s,col);r(u-3*s,v-8*s,5*s,3*s,lilac);r(u+4*s,v-5*s,4*s,3*s,lilac);
      if(j%4===0)r(u-4,v-9*s,3*s,2*s,cream);
    }
    for(let j=0;j<17;j++)r(x+(noise(j,87)%104-52)*s,y+(noise(j,31)%16-6)*s,s*3,2*s,lilac);
  }
  function stack(a,x,y,n=5){
    const {r,box}=a;
    for(let i=0;i<n;i++){
      const w=24+noise(i,x)%9,u=x-(w>>1)-i%2*3;
      box(u,y-5*(i+1),w,6,cream,wood,white);
      r(u+2,y-5*(i+1)+3,w-4,1,flax);r(u,y-5*(i+1),3,5,i%2?sea:berry);
    }
  }
  function bell(a,x,y,s=1){
    const {e,r,box}=a;
    ring(a,x,y-22*s,5*s,6*s,flax);ring(a,x,y-8*s,12*s,13*s,gold);
    e(x,y+5*s,4*s,4*s,brown);box(x-15*s,y-4*s,30*s,9*s,gold,brown,sun);
    r(x-8*s,y-14*s,3*s,9*s,cream);r(x-13*s,y,26*s,s,sun);
  }
  function bag(a,x,y,s=1,mark=''){
    const {f,r,box,e}=a;
    e(x,y,14*s,4*s,'#29244150');
    f([[x-9*s,y],[x-14*s,y-22*s],[x-5*s,y-32*s],[x+9*s,y-28*s],[x+12*s,y-18*s],[x+11*s,y]],wood);
    box(x-10*s,y-24*s,19*s,24*s,flax,brown,peach);box(x-12*s,y-29*s,21*s,6*s,cedar,brown,flax);
    r(x+6*s,y-19*s,2*s,16*s,gold);r(x-8*s,y-8*s,4*s,s,cream);
    if(mark){r(x-7*s,y-19*s,11*s,10*s,cream);a.text(x-2*s,y-15*s,mark,brown);}
  }
  function paper(a,x,y,w,h,headline=''){
    const {r,box}=a;
    box(x-w/2+2,y+2,w,h,'#493c4a',ink);box(x-w/2,y,w,h,cream,brown,white);
    if(headline)a.text(x,y+5,headline,berry);
    for(let i=0;i<14&&16+i*4<h;i++)r(x-w/2+4,y+13+i*4,Math.max(1,w-9-noise(i,y)%9),1,i===3?red:stone);
  }
  function key(a,x,y,n=1){
    ring(a,x,y,6*n,6*n,gold);ring(a,x,y,3*n,3*n,ink);
    a.box(x-n*2,y+n*5,5*n,n*16,gold,ink);a.r(x,y+17*n,7*n,3*n,gold);a.r(x,y+12*n,5*n,n*2,gold);
  }
  function speaker(a,x,y,s=1){
    a.box(x-11*s,y-35*s,22*s,35*s,slate,ink,dusk);
    for(const [dy,w] of [[-27,5],[-11,9]]){
      ring(a,x,y+dy*s,w*s,w*s,dusk);ring(a,x,y+dy*s,w*s*.5,w*s*.5,slate);
    }
    a.r(x-9*s,y-3*s,2*s,2*s,red);
  }
  function kite(a,x,y,s=1,c=red){
    const {f,line}=a,u=s*14,v=s*26;
    f([[x,y-u],[x+u,y],[x,y+v],[x-u,y]],ink);
    const k=u-2;
    f([[x,y-k],[x+k,y],[x,y+v-2],[x-k,y]],c);
    f([[x,y-k],[x+k,y],[x,y]],sun);f([[x-k,y],[x,y],[x,y+v-2]],cream);
    line(x,y-u,x,y+v,ink);line(x-u,y,x+u,y,ink);
    for(let i=0;i<3;i++){
      const q=y+v+5*i*s;
      line(x,q,x,q+6*s,brown);a.r(x-2*s,q+3*s,5*s,s,i%2?sun:red);
    }
  }
  function seat(a,x,y,c){
    a.box(x-10,y-32,21,15,c,ink,sun);a.box(x-12,y-13,25,5,c,ink,cream);
    for(const d of [-9,8])a.r(x+d,y-17,3,18,ink);
  }
  function cart(a,x,y,withChairs=true){
    const {r,box,e}=a;
    e(x,y,42,6,'#32254452');
    for(const j of [-26,26])ring(a,x+j,y-4,7,7,slate);
    box(x-44,y-13,88,7,red,ink,flax);box(x-45,y-57,5,46,slate,ink);r(x-51,y-58,13,3,ink);
    if(withChairs)for(let i=0;i<4;i++)seat(a,x-22+i*15,y-13,i%2?green:red);
    else for(let i=0;i<3;i++)bag(a,x-24+i*24,y-13,1);
  }
  function arc(a,t){
    const {w,h,r,f,e,line,box}=a;
    a.horizon(125,t.night);
    for(let j=0;j<27;j++){
      const x=32*j;
      e(x,79-noise(j,2)%16,32,24,pine);e(x+1,78-noise(j,2)%16,24,23,green);
    }
    r(0,126,w,h,flax);
    for(let j=0;j<17;j++){
      const y=125+j*14;
      for(let i=-1;i<29;i++){
        const x=i*28+14*(j%2);
        r(x,y,27,13,[plaster,peach,flax,plaster][noise(i+8,j)%4]);r(x+1,y+1,26,1,'#fff0bb63');
      }
    }
    for(const y of [170,173,252,255,311,314])r(0,y,w,2,cedar);
    for(let i=0;i<70;i++)for(const y of [169,250,310]){
      r(i*11,y+1,5,3,brown);r(i*11+1,y+1,3,2,cream);
    }
    r(0,78,w,67,plaster);box(-3,72,w+6,9,wood,brown,peach);
    for(let i=0;i<7;i++){
      const x=64+i*100,k=FarmNoon.gates[i];
      f([[x-57,75],[x-37,52],[x+36,52],[x+57,75]],brown);
      for(let j=0;j<6;j++){
        const u=36+j*4;
        r(x-u,52+j*4,u*2,3,j%2?red:tile);
        for(let off=-u;off<u;off+=8)r(x+off,52+j*4,4,2,cedar);
      }
      if(i===3){
        box(x-35,15,70,65,plaster,brown,cream);box(x-40,18,80,6,cedar,brown,sun);
        f([[x-41,17],[x,0],[x+41,17]],tile);clock(a,x,46,20,t);
      }
      for(const dir of [-1,1]){
        const u=x+dir*49;
        box(u-6,76,12,70,cream,stone,white);box(u-10,76,20,8,plaster,stone,cream);
        box(u-10,139,20,11,plaster,stone,cream);r(u+3,85,2,54,flax);
        if(i%2===1)vines(a,u,125,3,true);
      }
      sign(a,x,78,FarmNoon.rooms[k][1],i%2?pine:berry);
      ring(a,x,118,24,23,wood,brown);r(x-24,118,49,27,wood);
      ring(a,x,118,19,18,t.night?gold:lake);r(x-19,118,39,28,pitch);
      r(x-18,119,9,26,cedar);r(x-17,120,7,24,tile);r(x-12,132,2,2,gold);
      r(x-22,116,45,2,brown);r(x,99,2,18,brown);
      box(x-25,145,50,7,stone,brown,peach);r(x-30,152,60,3,cream);
      r(x-42,155,84,3,'#6e3d3e35');
    }
    r(0,158,w,9,'#74395639');
    r(0,324,w,16,green);r(0,324,w,3,sage);r(313,324,102,21,flax);sign(a,364,316,'COURTYARD',pine);
    cart(a,89,283);tree(a,642,282,.94);
    box(236,230,66,57,wood,ink,cream);box(239,236,60,49,pine,ink);
    paper(a,253,242,18,30);paper(a,273,243,16,21);paper(a,287,241,8,27);sign(a,269,218,'HOURS',berry);
    box(433,278,52,8,stone,brown,cream);box(437,264,44,16,plaster,brown,cream);
    bell(a,459,255,1.24);sign(a,459,211,'11 55',pine);
    for(let j=0;j<100;j++)r(noise(j,85)%w,164+noise(j,9)%150,2,1,j%2?lilac:cream);
  }
  function inside(a,id,t){
    const {w,h,r,e,line,f,box}=a;
    const roof=id==='roof',patio=id==='lunch';
    const col=({hall:dusk,office:green,press:berry,tower:slate,club:lake,roof:purple,lunch:red})[id];
    if(roof||patio){
      a.horizon(100,t.night);
      r(0,79,w,29,lake);r(0,80,w,2,foam);
      for(let j=0;j<19;j++)r(j*24,82+noise(j,4)%16,16,1,foam);
      r(0,94,w,13,stone);
      for(let i=0;i<19;i++)box(i*24,87,24,13,plaster,stone,cream);
      if(patio){
        for(let i=0;i<20;i++){
          const x=i*21,c=i%2?red:cream;
          r(x,0,21,23,c);e(x+10,24,10,6,c);
        }
      }
    }else{
      r(0,0,w,h,col);r(0,5,w,7,brown);
      r(0,12,w,2,gold);r(0,14,w,2,wood);
      for(let i=0;i<27;i++){
        const x=i*16;r(x,16,2,81,'#ffead81f');r(x+2,16,1,81,'#382d3c2d');
        r(x,81,14,19,wood);
      }
      for(let i=0;i<2;i++){
        const x=139+139*i;
        box(x-13,23,26,46,t.night?dusk:foam,ink,white);
        r(x-10,24,3,38,'#ffeed852');r(x-1,23,2,46,wood);r(x-12,46,24,2,wood);
        box(x-16,69,32,5,flax,brown,cream);
      }
      r(0,78,w,2,flax);r(0,96,w,7,brown);
    }
    r(0,103,w,195,roof?peach:wood);
    for(let i=0;i<15;i++)for(let j=0;j<10;j++){
      const y=103+14*i,x=53*j-26*(i%2);
      r(x,y,52,13,roof?plaster:cedar);r(x,y,52,1,roof?cream:flax);
      r(x+3,y+6,noise(i,j)%41,1,roof?flax:wood);
      r(x+48,y+9,1,1,brown);
    }
    if(!roof){
      box(96,139,224,109,col,ink,sun);
      for(const ox of [0,214])for(let j=0;j<22;j++)r(92+ox*1.084,139+j*5,6,2,sun);
      for(const inset of [5,8]){
        const x=96+inset,y=139+inset;
        r(x,y,224-inset*2,1,cream);r(x,247-inset,224-inset*2,1,cream);
        r(x,y,1,109-inset*2,cream);r(319-inset,y,1,109-inset*2,cream);
      }
      for(let j=0;j<7;j++){
        const x=127+j*27;
        f([[x-10,191],[x,170],[x+10,191],[x,212]],'#f5dc942c');
      }
    }
    sign(a,208,274,'ARCADE',pine);
    sign(a,208,1,FarmNoon.rooms[id][1],col);
    e(13,248,18,6,'#3821325c');e(400,249,18,6,'#3821325c');
    vines(a,13,243,7,true);vines(a,400,243,8,true);
  }
  function table(a,x,y,w=99){
    const {box,r,e}=a;
    e(x,y,w/2+1,6,'#3123344e');
    for(const d of [-1,1])box(x+d*(w/2-7)-3,y-22,7,24,wood,brown,cedar);
    box(x-w/2,y-27,w,16,wood,brown,flax);r(x-w/2,y-19,w,1,brown);
    box(x-w/2-1,y-29,w+2,7,cedar,brown,peach);
  }
  function cabinet(a,x,y,m=3){
    const {r,box}=a;
    box(x-43,y-76,86,76,brown,ink,flax);r(x-44,y-79,88,5,flax);
    for(let j=0;j<4;j++)for(let i=0;i<m;i++){
      const w=78/m,u=x-39+w*i,v=y-72+17*j;
      box(u,v,w-1,16,wood,ink,cedar);
      r(u+3,v+4,w-7,4,cream);r(u+7,v+5,5,1,brown);
      r(u+w/2-4,v+9,8,3,ink);r(u+w/2-4,v+9,8,1,gold);
    }
  }
  function fixture(a,id,obj,i,t){
    const {x,y}=obj,{box,r,e,line,f}=a;
    const upper=i<3;
    const small=y-29;
    if(i>=3){
      table(a,x,y);
      if(id==='hall'){
        if(i===3){
          for(const d of [-17,17]){
            ring(a,x+d,small-12,14,14,slate);ring(a,x+d,small-12,4,4,gold);
          }
          line(x-52,small-8,x-17,small+1,ink,3);
        }else{stack(a,x+22,small,4);paper(a,x-17,small-29,33,31,'CALL');}
      }else if(id==='office'||id==='lunch'){
        if(i===3){seat(a,x,y-21,pine);cup(a,x+23,small,red);}
        else if(id==='office'){for(const d of [-1,0,1])stack(a,x+28*d,small,6-Math.abs(d)*2);}
        else{bag(a,x,small,.88,'J');cup(a,x-27,small,pine);cup(a,x+23,small,sea);}
      }else if(id==='press'||id==='club'){
        if(i===3){
          box(x-31,small-15,18,16,lake,ink,sea);r(x-25,small-20,6,7,ink);
          line(x-21,small-18,x-4,small-35,cream,3);
          paper(a,x+16,small-22,27,22);
        }else{stack(a,x+14,small,4);paper(a,x-24,small-29,32,30,id==='press'?'A OR B':'DRAFT');}
      }else if(id==='tower'){
        if(i===3){clock(a,x,small-11,13,t);line(x+22,small-28,x+11,small-3,flax);}
        else{plate(a,x,small,2);line(x-30,small,x-30,small-35,brown,2);line(x+30,small,x+30,small-35,brown,2);}
      }else{
        if(i===3){paper(a,x-14,small-25,44,27,'SIR');cup(a,x+24,small,green);}
        else{box(x-24,small-21,48,26,dusk,brown,cream);r(x-1,small-19,2,21,brown);r(x-22,small-9,44,2,brown);}
      }
      return;
    }
    if(id==='hall'){
      if(i===0){
        for(let j=0;j<5;j++)for(let k=0;k<5;k++){
          const u=x-39+k*19,v=y-64+j*13;
          box(u-7,v,15,13,j%2?lake:green,ink,foam);r(u-7,v+8,15,2,ink);
        }
      }else if(i===1){
        table(a,x,y);
        speaker(a,x-26,small,1.7);speaker(a,x+26,small,1.7);
        r(x-7,small-5,14,3,sun);
      }else{
        box(x-23,y-65,46,65,slate,ink,foam);
        for(let j=0;j<5;j++)ring(a,x,y-45,34-j*5,34-j*5,j%2?cedar:peach,brown);
        r(x+27,y-49,4,43,brown);r(x+24,y-6,9,4,slate);
      }
    }else if(id==='office'){
      if(i===0){box(x-40,y-77,80,74,cedar,ink,gold);
        for(let j=0;j<3;j++)key(a,x-27+27*j,y-54,1.4);
        sign(a,x,y-22,'KEYS',pine);
      }else if(i===1)cabinet(a,x,y,4);
      else{table(a,x,y);box(x-36,small-50,72,51,dusk,ink,foam);key(a,x,small-33,1.5);}
    }else if(id==='press'){
      if(i===0){table(a,x,y);for(let j=-1;j<2;j++)stack(a,x+27*j,small,8-Math.abs(j)*3);}
      else if(i===1){box(x-56,y-90,112,86,pine,ink,wood);paper(a,x,y-85,69,76,'WHICH DOOR');}
      else{cabinet(a,x,y);paper(a,x,y-67,53,58,'NOTES');}
    }else if(id==='tower'){
      if(i===0){box(x-41,y-70,82,69,wood,brown,plaster);paper(a,x,y-67,64,55,'LUNCH');}
      else if(i===1){box(x-48,y-95,96,95,brown,ink,flax);clock(a,x,y-49,40,t);}
      else{table(a,x,y);stack(a,x,small,4);paper(a,x,small-45,43,43,'ONE');}
    }else if(id==='club'){
      if(i===0)cabinet(a,x,y,2);
      else if(i===1){
        table(a,x,y,116);
        for(const j of [-1,1]){
          const u=x+28*j;
          paper(a,u,small-58,38,43);box(u-23,small-31,46,31,foam,ink,cream);r(u-18,small-21,36,10,pitch);
          paper(a,u,small-19,29,22);r(u+16,small-26,2,2,green);
        }
      }else{box(x-44,y-72,88,72,pine,ink,cream);a.text(x,y-54,'HAP',cream,2);a.text(x,y-31,'PY ?',sun,2);}
    }else if(id==='roof'){
      if(i===0){
        table(a,x,y);
        for(let j=0;j<8;j++)ring(a,x,small-16,35-3*j,21-j*2,j%2?gold:cream,wood);
      }else if(i===1){line(x,y,x-1,y-61,ink);kite(a,x,y-77,1.3);}
      else{
        for(let j=0;j<3;j++){
          const u=x-44+j*30,v=y-43-j*15;
          r(u,v,2,y-v,brown);
          f([[u,v],[u+28,v-4],[u+28,v+6],[u,v+14]],j===1?cream:red);
          r(u+6,v+1,5,10,j===1?red:cream);
        }
      }
    }else{
      if(i===0){table(a,x,y);plate(a,x,small,2);cup(a,x-33,small,berry);cup(a,x+31,small,lake);}
      else if(i===1){box(x-49,y-85,98,85,wood,brown,plaster);paper(a,x,y-81,82,76,'11 55');}
      else{seat(a,x,y,berry);vines(a,x+31,y,5,true);bag(a,x-28,y,1);}
    }
  }
  function map(c,id,t,objects){
    const a=FarmPlacesArt.kit(c);
    if(id==='arcade')arc(a,t);
    else{
      inside(a,id,t);
      objects.forEach((obj,i)=>fixture(a,id,obj,i,t));
    }
    const outdoors=['roof','arcade','lunch'].includes(id);
    if(t.night){
      a.r(0,0,c.width,c.height,outdoors?'#2819475a':'#280e4527');
      if(id==='arcade')for(let i=0;i<7;i++){
        const x=64+i*100;
        a.e(x,113,25,21,'#ffe08428');a.e(x,164,26,12,'#ffe18a2d');
      }
    }
    const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
    return (d,p,time)=>{
      d.drawImage(c,0,0);
      if(id==='hall'){
        const n=FarmNoon.book('vanessa').brought?.length||0;
        for(let j=0;j<n;j++){
          const x=26+19*j;
          p.rect(x,51,15,10,ink);p.rect(x+1,52,13,5,flax);p.rect(x+1,59,13,1,cream);
        }
      }
      if(quiet)return;
      if(id==='arcade')for(let i=0;i<20;i++){
        const x=583+noise(i,34)%123+Math.sin(time*1.5+i)*8,y=207+(noise(i,23)%84+time*13)%101;
        p.rect(x,y,2,1.5,i%3?lilac:cream);
      }
      if(id==='hall'){
        p.rect(165,94,3,3,FarmNoon.book('danielle').done?sage:red);
        p.rect(247,94,3,3,FarmNoon.book('danielle').done?sage:red);
      }
      if(id==='lunch'||id==='roof')for(let i=0;i<20;i++)p.rect((37*i+time*7)%416,79+noise(i,29)%9,7,1,white);
      if(id==='tower'){
        const angle=time*Math.PI;
        p.ellipse(208+11*Math.sin(angle),117,4,4,gold);
      }
      if(id==='office'||id==='press'||id==='club')for(let i=0;i<8;i++){
        const x=125+i*21;
        p.rect(x+Math.sin(time+i)*3,32+noise(i,61)%59+Math.cos(time+i)*4,1,1,'#fff9cd85');
      }
    };
  }
  return {map,tree,stack,bell,bag,paper,key,speaker,kite,seat,cart,table,cabinet};
})();
