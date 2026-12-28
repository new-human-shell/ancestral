/* Baked scenery. The course of the short road comes from the surviving
   roll, the roofline from the generation, water and sky from the watch. */
'use strict';
window.FarmRiverWall=(()=>{
  const S=FarmRiver,noise=FarmArt.noise;
  const {color,dyes,kit}=FarmRiverArt;
  const {ink,coal,plum,wood,cedar,clay,copper,leaf,fig,olive,frond,light,bone,sand,gold,cream,brick,rust,rose,wine,
    teal,jade,lagoon,pool,foam,sky,blue,deep,lapis,navy,storm,purple,orchid,stone,ash}=color;
  const trim={ford:teal,market:brick,gate:wine,ridge:fig,sluice:deep,court:lapis,well:jade,archive:wine,dig:plum,road:clay};
  const tau=Math.PI*2;
  function canopy(a,x,y,w,c=brick){
    const {r,f,e,line}=a,wd=Math.floor(w/9);
    for(let i=0;i<9;i++){
      const xx=x+i*wd,col=i%2?bone:c;
      f([[xx+4,y],[xx+wd+4,y],[xx+wd,y+16],[xx,y+16]],col);
      e(xx+(wd>>1),y+15,wd>>1,4,col);r(xx+1,y+13,wd,2,'#4a1b343e');
    }
    line(x+3,y,x+wd*9+4,y,plum,2);
  }
  function tower(a,x,y,width,height,paint=copper,c=brick){
    const {face,r,frieze,panel}=a,top=y-height;
    face(x-width/2,top,width,height,paint,wood);
    for(let m=x-width/2-1;m<x+width/2-4;m+=12)panel(m,top-13,9,10,paint);
    frieze(x-width/2+1,top+6,width-2,c);
    panel(x-6,top+21,12,22,plum);
    r(x-3,top+23,6,13,gold);
  }
  function column(a,x,y,h=77,paint=ash){
    const {r,panel}=a;
    panel(x-7,y-h,15,h,paint);r(x-4,y-h+4,3,h-12,bone);
    panel(x-10,y-9,21,11,sand);panel(x-12,y-5,25,8,cedar);
    panel(x-10,y-h-4,21,9,copper);panel(x-12,y-h-6,25,6,bone);
  }
  function stair(a,x,y,w=78,n=4,c=stone){
    for(let i=0;i<n;i++){
      const span=w-i*7;
      a.panel(x-(span>>1),y-i*5-5,span,6,c,i%2?bone:sand);
    }
  }
  function wind(a,x,y,k=1){
    const {transform,panel,r,e,f}=a;
    transform(x,y,k,()=>{
      panel(-3,-47,6,47,wood);r(-1,-49,2,47,sand);
      f([[1,-45],[31,-42],[22,-36],[34,-28],[0,-30]],brick);r(1,-39,17,2,bone);
      e(0,-49,3,3,gold);
    });
  }
  function camel(a,x,y,k=1){
    a.transform(x,y,k,()=>{
      const {e,r,line,box}=a;
      for(let u of [-14,-9,7,12]){line(u,-22,u+3,-3,wood,3);r(u+2,-3,7,3,ink);}
      e(0,-22,19,11,wood);e(1,-24,17,9,clay);e(-3,-31,9,10,clay);
      line(12,-22,22,-41,wood,7);line(13,-24,23,-42,clay,5);
      e(27,-42,9,5,copper);r(24,-50,3,6,wood);r(29,-43,2,2,ink);r(33,-41,4,1,plum);
      box(-13,-35,21,15,wine);r(-12,-28,19,4,sand);
      line(-20,-27,-25,-15,wood,2);
    });
  }
  function shop(a,s,z){
    const {x,y,key}=z,info=FarmRiverCity.maps[key],h=S.homes[info.shop],age=S.gen(s);
    const {r,e,f,line,box,panel,face,jar,good,leafStem,shade,tag,arch,frieze,palm,grove,lantern}=a;
    const c=h?dyes[h.i]:trim[key],lighted=S.night(s)?gold:sky;
    shade(x,y,71,7);
    if(key==='dock'){
      for(let j=0;j<6;j++){
        const y1=y-j*3;
        e(x,y1-36,61,43,plum);e(x,y1-38,58,42,j%2?cedar:copper);
      }
      arch(x,y,112,91,cedar,teal);
      for(let j of [-1,1])for(let u=0;u<3;u++)panel(x+j*(47+u*6)-2,y-51,5,51,copper);
      a.boat(x,y-7,1.31);wind(a,x-16,y-79,.81);
    }else if(key==='sluice'){
      panel(x-56,y-73,112,73,stone);
      arch(x,y,76,83,deep,teal);
      panel(x-34,y-65,68,11,wood);
      for(let j of [-1,1])tower(a,x+j*46,y,30,89,ash,c);
      for(let j=-2;j<=2;j++){
        const u=x+10*j;
        f([[u,y-49],[u+10,y-49],[u+j*4+10,y-5],[u+j*4,y-5]],j%2?pool:lagoon);
        r(u+4,y-45,2,38,foam);
      }
      panel(x-36,y-8,75,7,wood);
    }else if(key==='kiln'){
      f([[x-65,y-49],[x-36,y-109],[x+34,y-109],[x+67,y-49]],wood);
      for(let j of [-1,1]){
        panel(x+j*28-10,y-114,21,42,clay);panel(x+j*28-15,y-120,31,12,wood);
        line(x+42*j,y-116,x+64*j,y-51,copper,3);
      }
      face(x-61,y-58,122,58,clay);
      arch(x,y,46,48,brick,plum);
      for(let j of [-1,1])jar(x+j*42,y-5,1.18,j>0?blue:copper);
      lantern(x,y-4,.86);
    }else if(key==='oven'||key==='vat'){
      e(x,y-56,55,38,plum);e(x,y-58,53,34,key==='oven'?clay:stone);
      panel(x-23,y-97,46,29,wood);face(x-59,y-62,118,62,key==='oven'?copper:ash);
      arch(x,y,42,54,c,key==='oven'?plum:deep);
      canopy(a,x-64,y-71,128,c);
      for(let j of [-1,1]){
        const u=x+j*42;
        panel(u-14,y-44,28,37,key==='oven'?ash:deep);
        for(let k=-1;k<2;k++)r(u+6*k,y-42,4,26,k?c:lighted);
        if(key==='oven')a.basket(u,y-5,.85);
        else good(3,u,y-6,.87);
      }
    }else if(key==='court'){
      face(x-58,y-86,116,74,copper,lapis);
      panel(x-49,y-104,98,22,copper);frieze(x-60,y-84,120,lapis);
      arch(x,y-17,56,65,wood,deep);
      for(let j of [-1,1])for(let u of [31,51])column(a,x+u*j,y-15,58);
      stair(a,x,y,136,5,ash);
    }else if(key==='press'){
      for(let j of [-1,1])grove(x+j*43,y-16,1.23);
      e(x,y-39,60,44,fig);face(x-54,y-56,108,49,ash);
      arch(x,y,49,54,fig,teal);
      e(x-36,y-21,19,19,plum);e(x-37,y-23,17,17,stone);e(x-37,y-23,7,7,plum);
      good(4,x+35,y-6,.95);leafStem(x+22,y-48);leafStem(x-25,y-56);
    }else if(key==='well'){
      a.well(x,y-4,1.5);jar(x-45,y-5,.87);jar(x+45,y-7,1,blue);
      stair(a,x,y,127,2);
    }else if(key==='pan'){
      face(x-53,y-62,106,61,ash);
      for(let j of [-1,1]){
        const u=x+j*39;
        panel(u-4,y-87,9,71,wood);e(u,y-85,23,19,plum);e(u,y-85,21,17,gold);e(u-3,y-89,15,10,cream);
        line(u,y-66,x+30*j,y-31,gold,2);
        f([[u-24,y-8],[u,y-42],[u+23,y-8]],bone);
        f([[u-6,y-8],[u,y-42],[u+23,y-8]],light);
      }
      arch(x,y-1,38,50,wine,wood);
    }else if(key==='archive'){
      tower(a,x,y-8,104,94,clay,wine);stair(a,x,y,117,3);
      for(let j of [-1,1]){
        const u=x+j*24;
        arch(u,y-13,45,42,wood,plum);lantern(u,y-14,.9);leafStem(x+j*48,y-85,6);
      }
    }else if(key==='dig'){
      face(x-53,y-60,106,60,stone);
      arch(x,y-2,69,81,ash,ink);
      for(let j=0;j<5;j++)panel(x-26+j*3,y-7-j*5,53-j*6,5,[ash,copper,cedar,stone,storm][j]);
      for(let j of [-1,1])lantern(x+42*j,y-29);
    }else if(key==='road'){
      face(x-55,y-76,110,74,clay);
      for(let j of [-1,1])tower(a,x+j*47,y-5,31,94,clay,c);
      arch(x,y-5,84,80,copper,wood);camel(a,x-6,y-10,.98);stair(a,x,y,124,2);
    }
    for(let j=0;j<age;j++)wind(a,x+(j?46:-46),y-79,.67);
    tag(x,y-(key==='well'?104:key==='court'?102:82),info.sign,c,2);
  }
  function outside(a,k,s,objects){
    const {r,w,h,e,f,line,desert,earth,river,palm,paving,grove,jar,lantern,frieze}=a;
    const flood=S.flood(s),shade=trim[k],dark=S.night(s);
    desert(96,s,k);
    if(k==='ford'){
      river(96,166,dark);
      a.boat(168,119,.75);a.boat(340,123,.81,sand);
      earth(165,copper);frieze(0,164,w,teal);
      for(const x of [82,256,430]){
        paving(x-60,137,120,39,clay);
        for(let j of [-1,1])for(let v=0;v<3;v++)a.panel(x+j*56-2,129+16*v,5,16,wood);
      }
    }else if(k==='market'){
      earth(98,sand);
      for(let x=0;x<w;x+=10){
        const y=24+11*Math.sin(x*.062);
        line(x,y,x+10,24+11*Math.sin((x+10)*.062),ink);
        f([[x,y],[x+8,y+1],[x+5,y+10]],dyes[x/10%6]);
      }
      for(let x of [6,169,343,505])palm(x,152,1.2);
    }else if(k==='ridge'){
      earth(94,'#d6a363');
      for(let x=0;x<w+38;x+=37)grove(x,109,.88);
      for(let j=0;j<3;j++)paving(0,110+12*j,w,11,ash);
      for(let x of [13,163,342,503])grove(x,156,.93);
    }else{
      earth(90,stone);
      for(let x=0;x<w+60;x+=31){
        a.panel(x,77,33,36,clay);a.panel(x,66,17,16,copper);r(x+2,102,6,2,wood);
      }
      for(let x of [171,342])wind(a,x,95,1.5);
    }
    const path=k==='gate'?ash:k==='ridge'?sand:k==='ford'?copper:'#d68d50';
    paving(0,181,w,57,path);paving(w/2-38,138,76,h-138,path);
    for(let y of [186,228])for(let x=0;x<w+7;x+=16)if(Math.abs(x-w/2)>=38)a.diamond(x,y,3,bone,clay);
    for(const z of objects.slice(0,3))shop(a,s,z);
    for(let j of [-1,1]){
      const u=w/2+j*237;
      if(k==='ridge')grove(u,305,.93);else if(k==='gate')column(a,u,306,69);else palm(u,306,.82);
      jar(w/2+j*104,292,.92,j>0?blue:clay);lantern(w/2+j*111,266,.62);
      for(let y of [174,240]){r(w/2+j*88,y-12,3,13,plum);lantern(w/2+j*88,y-13,.62);}
    }
    if(flood){river(h-17,h,dark);a.boat(w-46,h-7,.57);a.boat(38,h-8,.63,rose);}
    a.tag(w/2,225,FarmRiverCity.maps[k].sign,shade);
  }
  function wall(a,k,map,s){
    const {r,e,w,h,panel,earth,paving,face,frieze,arch,rug,desert,river,palm,grove,leafStem}=a;
    const idx=map.home??map.shop,accent=trim[k]||dyes[idx];
    const dark=S.night(s),g=S.gen(s);
    const front=['dock','pan','sluice','well','road','press','vat'].includes(k);
    if(front){
      desert(76,s,k);
      if(['dock','pan','sluice','vat'].includes(k)){
        river(76,123,dark);
        for(let j=0;j<w;j+=28){panel(j,84,6,30,wood);r(j,89,28,2,ink);}
        earth(113,clay);
      }else{
        earth(78,olive);
        for(let x=0;x<w+48;x+=46)if(k!=='road')grove(x,104,.8);
      }
      paving(0,113,w,h-113,k==='road'?copper:k==='well'?sand:ash);
      if(k!=='sluice')for(let u of [9,131,273,397])palm(u,106,.8);
      for(let x of [7,131,271,398]){r(x,75,3,41,wood);a.lantern(x,75,.68);}
    }else{
      const paint=k==='dig'?plum:k==='archive'?stone:map.home!=null?['#d18b4a',clay,'#c78566','#ab6449','#c69b5c','#d3a270'][idx]:copper;
      r(0,0,w,h,paint);paving(0,103,w,h-103,k==='dig'?wood:k==='court'?stone:clay);
      for(let y=0;y<92;y+=12){
        r(0,y,w,1,'#44213452');
        for(let x=0;x<w+32;x+=32)r(x+(y%8?16:0),y,1,12,'#3920343d');
      }
      if(k!=='dig'){
        for(let x of [45,123,201,279,357]){
          arch(x,82,51,68,cedar,dark?lapis:sky);
          e(x+5,45,7,7,dark?light:gold);
          for(let j of [-1,1]){r(x+10*j-9,58,18,23,dark?navy:brick);r(x+10*j,63,5,9,cream);}
          r(x,22,2,59,plum);r(x-19,48,39,2,wood);panel(x-29,79,58,8,wood);
        }
      }else{
        for(let j=0;j<31;j++)panel(noise(j,9)%w,noise(77,j)%97,37,17,j%2?plum:wood);
      }
      if(k==='archive'||k==='clay')for(let x=3;x<w;x+=67)racks(a,x,92,64,k==='archive');
      if(k==='oven'||k==='kiln')for(let x of [11,103,220,284,360])r(x,0,12,93,wood);
      if(k==='court')for(let x=20;x<w;x+=73)column(a,x,102,89,ash);
      if(map.home!=null){
        const f=s.furnish[idx];
        if(f?.goods.includes(3)){
          for(const x of [95,274]){
            panel(x,10,33,64,lapis);
            for(let j=0;j<4;j++)a.diamond(x+16,21+14*j,7,j%2?bone:gold,dyes[(f.pattern+2)%6]);
            frieze(x,68,33,teal);
          }
        }else for(let x of [100,299])leafStem(x,16,7+idx);
        if(f?.goods.includes(4))a.lantern(117,88);
        if(f?.goods.includes(2))a.jar(278,94,1.17,blue);
        if(f?.goods.includes(1))a.good(1,119,96,.8);
        if(f?.goods.includes(5))a.good(5,276,93,.75);
        if(f?.goods.includes(0))rug(w/2-53,238,106,26,fig);
      }
      panel(0,87,w,15,wood);frieze(0,91,w,accent);
      panel(0,-2,w,12,wood);frieze(0,2,w,accent);
      for(const x of [7,131,270,395]){
        panel(x-3,6,7,109,wood);
        if(map.home!=null&&idx%2)leafStem(x,5,7);
        else a.lantern(x+5,56,.58);
      }
    }
    if(!front||k==='road'||k==='well')rug(42,137,318,71,accent);
    else{
      paving(0,135,w,71,k==='pan'?ash:copper);
      for(let x=30;x<w-20;x+=16)for(let y of [141,197])a.diamond(x,y,4,accent===brick?bone:gold,accent);
    }
    for(let i=0;i<g;i++)for(let sign of [-1,1]){
      const x=w/2+sign*(69+18*i);a.jar(x,h-10,.71,i?teal:clay);
    }
    if(S.flood(s)&&k!=='dig')river(h-9,h,dark);
  }
  function racks(a,x,y,w=62,roll=true){
    a.panel(x,y-75,w,76,wood);
    for(let j=0;j<3;j++){
      const v=y-j*24;
      a.r(x+3,v-23,w-6,21,plum);
      for(let u=x+10;u<x+w-6;u+=17){
        if(roll){
          for(let q=0;q<3;q++)a.panel(u-5+5*q,v-21+q,5,18-q,bone);
          a.r(u-4,v-16,13,4,brick);
        }else a.jar(u,v-3,.67,u%2?blue:clay);
      }
    }
  }
  function bench(a,x,y,i){
    const {r,e,f,line,arch,panel,box,shade,jar}=a;
    shade(x,y,48);
    if(i===0){
      for(let q of [-1,1])panel(x+q*35-4,y-28,8,28,wood);
      a.boat(x,y-13,1.72);a.good(0,x-44,y,.79);
    }else if(i===1){
      e(x,y-38,50,46,plum);e(x,y-38,47,44,brick);
      panel(x-49,y-38,98,37,clay);panel(x-14,y-91,28,15,wood);
      arch(x,y,56,55,copper,plum);
      for(let j=0;j<6;j++)e(x-13+j*6,y-16+4*Math.sin(j),4,6,j%2?gold:rose);
      a.good(1,x+34,y-1,.93);
    }else if(i===2){
      tower(a,x,y,73,87,clay,brick);
      for(let i=0;i<3;i++){
        panel(x-25,y-22-i*17,50,15,plum);
        r(x-22,y-16-i*17,44,8,i%2?rust:rose);
        for(let j=-1;j<=1;j++)jar(x+j*14,y-10-i*17,.51,j%2?sand:blue);
      }
      a.lantern(x+41,y-9);
    }else if(i===3){
      for(let sign of [-1,1])panel(x+42*sign-4,y-88,8,88,wood);
      panel(x-49,y-85,98,9,cedar);
      for(let j=-7;j<=7;j++){
        r(x+5*j,y-76,3,55,j%2?bone:ash);
        r(x+5*j-1,y-52-Math.cos(j*1.6)*7,5,34,j%2?blue:lapis);
      }
      panel(x-48,y-29,96,8,wood);a.frieze(x-36,y-22,72,lapis);
      a.basket(x-30,y,.74);
    }else if(i===4){
      panel(x-46,y-19,92,19,cedar);
      e(x,y-17,46,11,ink);e(x,y-18,44,9,olive);
      e(x-3,y-44,28,28,plum);e(x-6,y-46,25,25,stone);e(x-9,y-46,20,20,ash);
      e(x-6,y-45,6,6,plum);line(x-5,y-45,x+42,y-63,ink,6);line(x-4,y-44,x+40,y-61,wood,3);
      a.good(4,x+32,y-1,.74);
    }else{
      for(let j of [-1,1]){
        const u=x+j*28;
        panel(u-4,y-76,9,76,wood);
        e(u,y-59,25,24,plum);e(u,y-60,22,21,copper);e(u,y-60,19,18,gold);e(u-5,y-67,11,9,light);
        line(u,y-47,x,y-13,gold,2);
      }
      panel(x-51,y-25,103,25,ash);r(x-46,y-22,92,13,pool);
      for(let j=-1;j<=1;j++)a.good(5,x+j*21,y-11,.72);
    }
  }
  function object(a,k,s,z){
    const {r,e,f,w,shade,line,box,table,jar,good,lantern,panel,scroll,tag,grove,basket,seal,arch}=a;
    const {x,y,key}=z,h=FarmRiverCity.maps[k],i=h.shop??h.home;
    const c=i==null?trim[k]:dyes[i],d=z.width;
    shade(x,y,d*.46);
    if(z.to){
      arch(x,y,78,86,wood,c);
      panel(x-24,y-60,47,59,cedar);r(x,y-60,2,57,plum);r(x-19,y-30,37,6,wood);
      tag(x,y-79,S.homes[i].hSign,c);stair(a,x,y,63,2);
      if(S.house(s)?.i===i)seal(x,y-34,.58);
      else a.diamond(x,y-31,6,gold,c);
      return;
    }
    if(key==='bench'){bench(a,x,y,i);return;}
    if(key==='well'){a.well(x,y,1.4);return;}
    if(key==='grove'||key==='land'){
      grove(x,y,key==='grove'?1.18:.84);
      if(key==='grove'&&s.grove){
        const growth=FarmRiverHouse.growthStage(s);
        jar(x+24,y-1,.93);a.leafStem(x+26,y-18-5*growth,growth+2);
        if(growth===4)basket(x-20,y,.67);
      }else tag(x,y-23,key==='land'?'ROOMS':'GROVE',fig);
      return;
    }
    if(key==='dig'||key==='cave'){
      arch(x,y-2,78,key==='dig'?91:78,stone,ink);
      for(let j=0;j<5;j++)panel(x-24+j*3,y-5-j*7,48-j*6,7,[ash,copper,cedar,wood,plum][j]);
      lantern(x-29,y-7,.72);lantern(x+30,y-7,.72);return;
    }
    if(key==='sluice'){
      for(let j=0;j<6;j++){
        const u=x-53+18*j;
        panel(u,y-79,17,79,wood);panel(u+3,y-65,11,58,teal);
        r(u+6,y-54,5,44,pool);r(u+7,y-55,2,43,foam);
        panel(u-1,y-(s.applied?.[j]?58:36),19,18,clay);
      }
      panel(x-58,y-85,116,9,cedar);return;
    }
    if(key==='caravan'){camel(a,x,y,1.6);basket(x-39,y-2,.83);return;}
    if(key==='raft'){a.boat(x,y-1,1.3);return;}
    if(key==='bed'){
      a.rug(x-39,y-43,78,41,c);
      for(let j of [-1,1])panel(x+j*37-3,y-52,6,50,wood);
      panel(x-27,y-51,55,16,bone);a.frieze(x-33,y-30,66,c);return;
    }
    if(key==='family'){
      a.face(x-37,y-64,74,62,sand,wood);
      for(let j=0;j<3;j++)for(let u=0;u<j+1;u++){
        const center=x-j*11+u*22;
        if(j>0)line(center,y+j*16-53,x,y-55,wood);
        a.seal(center,y+j*17-53,.55,(j+u)%3);
      }
      tag(x,y-80,'FAMILY',c);return;
    }
    if(key==='stool'){
      a.rug(x-55,y-40,110,36,c);for(let m of [-1,1])panel(x+m*40-3,y-28,7,25,wood);
      panel(x-50,y-40,100,17,clay);lantern(x,y-38);
      jar(x-29,y-37,.64);good(i,x+29,y-37,.75);
      if(s.homeStories[i]?.[S.gen(s)])seal(x,y-17,.53,i);
      return;
    }
    if(key==='issue'){
      stair(a,x,y,110,5,ash);panel(x-28,y-78,56,56,clay);
      panel(x-32,y-87,64,15,copper);scroll(x,y-41,1.03);
      for(let j of [-1,1])lantern(x+j*36,y-28);
      return;
    }
    if(key==='trade'||key==='sale'||key==='requests'){
      for(let j of [-1,1])panel(x+j*39-2,y-51,6,49,wood);
      table(x,y,88);canopy(a,x-45,y-61,90,c);
      for(let j=-1;j<=1;j++)good(i??(j+3)%6,x+25*j,y-22,.71);
      return;
    }
    if(key==='public'||key==='homecopy'||key==='witness'){
      racks(a,x-37,y,74);tag(x,y-83,key==='public'?'STEPS':key==='homecopy'?'FIRE':'HEARD',c);return;
    }
    if(key==='clock'){
      e(x,y-10,45,13,plum);e(x,y-13,43,13,sand);
      for(let j=0;j<6;j++)e(x+32*Math.cos(j*tau/6),y-13+8*Math.sin(j*tau/6),3,2,wood);
      const v=S.watch(s)*tau/6-Math.PI;
      line(x,y-12,x+31*Math.cos(v),y-12+8*Math.sin(v),plum,2);
      f([[x-3,y-11],[x,y-57],[x+12,y-11]],clay);return;
    }
    if(key==='guide'||key==='work'){
      panel(x-42,y-56,84,51,wood);panel(x-38,y-50,76,40,bone);
      for(let q=0;q<2;q++)for(let p=0;p<3;p++){
        const u=x-24+p*24,v=y-32+q*19;
        if(key==='work')good(q*3+p,u,v,.57);
        else{
          panel(u-6,v-9,12,9,dyes[q*3+p]);
          if(p<2)r(u+5,v-4,12,2,copper);
        }
      }
      tag(x,y-61,key==='guide'?'SEAL':'TRADES',c);return;
    }
    table(x,y,d-12);
    if(key==='raw'||key==='loads'||key==='basket'||key==='gift'){
      basket(x-8,y-23,1.22);good(i??1,x+24,y-23,.8);
    }else if(key==='feast'||key==='bowl'){
      e(x,y-27,26,7,plum);e(x,y-30,25,7,bone);e(x,y-30,19,5,copper);
      for(let j=0;j<10;j++)r(x-14+noise(j,8)%28,y-33+noise(7,j)%6,2,2,leaf);
      line(x+12,y-30,x+28,y-48,wood,3);
    }else if(key==='lamp'||key==='future'||key==='master'){
      lantern(x-7,y-22,1.28);jar(x+18,y-21,.73,c);
    }else if(key==='tradition'||key==='draft'||key==='volumes'){
      for(let j of [-1,1])scroll(x+j*21,y-22,.93,j===1?bone:ash);
      seal(x,y-22,.56);
    }else if(key==='rope'){
      for(let j=0;j<4;j++){e(x,y-29-j*4,28,8,plum);e(x,y-30-j*4,26,7,sand);e(x,y-30-j*4,15,5,cedar);}
      line(x+20,y-41,x+37,y-28,sand,2);
    }else if(key==='basin'||key==='watermarks'){
      for(let j=-1;j<=1;j++){
        const nx=x+25*j;jar(nx,y-24,.97,teal);e(nx,y-46,5,2,pool);
      }
    }else if(key==='stone'||key==='names'||key==='rules'){
      panel(x-29,y-59,58,36,ash);
      for(let j=0;j<4;j++){r(x-19,y-54+j*7,34-j*2,2,wood);r(x-16+j*3,y-56+j*7,3,5,stone);}
    }else{scroll(x-4,y-22,1);seal(x+21,y-27,.57);}
  }
  function build(bg,k,map,s,{objects,exits}){
    const a=kit(FarmPlacesArt.kit(bg)),{r,e,w,h,tag,panel,f}=a,out=!!map.front;
    if(out)outside(a,k,s,objects);else wall(a,k,map,s);
    for(const item of objects.slice(out?3:0))object(a,k,s,item);
    if(S.night(s))r(0,0,w,h,out?'#170e4e4f':'#200c3428');
    for(const z of exits){
      const sign=FarmRiverCity.maps[z.key].sign;
      if(z.dir==='down'){
        panel(z.x-30,h-25,60,27,plum);tag(z.x,h-24,sign);
        f([[z.x-7,h-9],[z.x+7,h-9],[z.x,h-2]],gold);
      }else{
        const x=z.x+(z.dir==='left'?4:-4),y=z.y,m=z.dir==='left'?-1:1;
        const path=['dock','kiln','press','pan'].includes(k)&&['dock','kiln','press','pan'].includes(z.key);
        panel(x-16,y-17,33,34,path?teal:plum);f([[x+9*m,y],[x-6*m,y-9],[x-6*m,y+9]],gold);
        tag(x-m*3,y-28,sign,path?teal:brick);
      }
    }
    if(k==='ford')tag(w/2,h-17,'WE',wine);
    a.seal(w/2,h-58,.91,S.gen(s));
    const low=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const moving=objects.filter(v=>!v.to),rain=S.flood(s),dark=S.night(s);
    return (d,p,time)=>{
      d.drawImage(bg,0,0);
      const n=low?0:Math.floor(time*9);
      if(out&&rain)for(let i=0;i<70;i++){
        const u=(noise(i,23)+w-(n*2)%w)%w,v=(noise(i,11)+n*5)%h;
        p.rect(u,v,1,4,'#e7ffdb6b');
      }
      if(['ford','sluice','dock','pan','vat'].includes(k)){
        for(let i=0;i<18;i++){
          const x=(i*97+n*2)%w,y=(out?149:102)+i%9;
          if(!out&&Math.abs(x-201)<66)continue;
          p.rect(x,y,4,1,'#d9ffc688');
        }
      }
      if((k==='ford'||k==='market')&&!rain){
        for(let j=0;j<8;j++){
          const step=(n+j*8)%34,x=(k==='ford'?430:82)+(j%2?33:-33)+2*Math.sin(step);
          p.ellipse(x+step*.33,(k==='ford'?31:46)-step,2+Math.floor(step/9),2+Math.floor(step/10),'#fff2c36a');
        }
      }
      if(k==='kiln'||k==='oven'||k==='archive'||k==='dig'){
        for(let j=0;j<6;j++)p.rect(184+j*7,84-(n+7*j)%30,1,2,'#ffe56ba8');
      }
      if(dark&&out)for(let j=0;j<24;j++){
        const x=(j*93+n)%w;
        if(n%17!==j%17)continue;
        p.ellipse(x,180+j*4,2,2,'#ffd7637d');p.rect(x,180+j*4,1,1,gold);
      }
      for(const [j,v] of moving.entries()){
        const x=v.x,y=v.y+5+Math.round(Math.sin(j+n*.4));
        p.rect(x-3,y,7,1,ink);p.rect(x,y-3,1,7,ink);p.ellipse(x,y,2,2,gold);p.rect(x,y,1,1,light);
      }
    };
  }
  return {build,shop,bench,camel,canopy,column,wind};
})();
