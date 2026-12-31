/* Salt, snow and chalk dust. All the large sets have a cached back layer.
   Only the little moving parts and things left behind are redrawn. */
'use strict';
window.FarmCampusArt=(()=>{
  const ink='#29213a',aubergine='#46324c',plum='#673640',cedar='#9d5038',copper='#d87944',honey='#f5b966',
    sand='#f5ce8d',cream='#fff1c8',snow='#f5f7f6',dusk='#768bd1',deep='#2b437a',water='#218899',
    ice='#a5e0e5',mint='#71d9ae',jade='#267b72',forest='#194a52',rose='#eb715c',red='#af3f45',gold='#ffce5f';
  const kit=el=>FarmPlacesArt.kit(el),noise=(x,y)=>FarmArt.noise(x,y);
  function light(a,x,y,c=gold){
    for(const n of [13,8,4])a.e(x,y,n,n,c+(n===4?'88':'24'));
    a.r(x-2,y-4,5,9,c);a.r(x-1,y-2,3,5,cream);
  }
  function pine(a,x,y,k=1){
    if(globalThis.FarmMaterials?.prop('pine',x,y,{w:38*k,h:61*k,size:1.5*k})===false)return;
    const {r,e,f}=a;
    e(x,y,19*k,5*k,'#22204c38');r(x-2*k,y-21*k,5*k,23*k,plum);
    for(let i=0;i<3;i++){
      const h=y-(9+i*12)*k,w=(19-i*3)*k;
      f([[x-w,h],[x,h-28*k],[x+w,h]],forest);e(x,h,w,w/4,forest);
      f([[x-w*.86,h-4*k],[x,h-28*k],[x+w*.86,h-4*k]],ice);
      f([[x-w*.8,h-6*k],[x,h-28*k],[x+w*.52,h-8*k]],snow);
      r(x-w*.62,h-3*k,5*k,2*k,snow);
    }
  }
  function palm(a,x,y){
    if(globalThis.FarmMaterials?.prop('tree',x,y+4,{w:34,h:99,label:'Palm'})===false)return;
    const {r,e,f,line}=a;
    e(x,y,15,5,'#a76c4f6a');
    for(let i=0;i<16;i++){
      const u=x-6*Math.sin(i*.17);
      r(u-4,y-5*i,7,5,cedar);r(u-3,y-5*i,5,4,copper);r(u-3,y-5*i,1,3,honey);
    }
    for(let i=0;i<7;i++){
      const u=x-5,v=y-77,theta=i*.93,dx=35*Math.cos(theta),dy=17*Math.sin(theta);
      f([[u,v],[u+.7*dx,v+dy-8],[u+dx,v+dy+4],[u+dx*.48,v+dy]],i%2?forest:jade);
      line(u,v,u+dx*.66,v+dy-6,i%2?jade:'#91cc6a',2);
    }
    e(x-5,y-76,4,4,cedar);e(x,y-74,3,3,plum);
  }
  function window(a,x,y,w,h,winter){
    const {r,box,e}=a;
    box(x,y,w,h,winter?deep:'#69cbd8',ink,cream);r(x+2,y+h-14,w-4,12,winter?snow:water);
    if(winter){
      e(x+w-11,y+9,5,5,cream);
      for(let j=2;j<w-4;j+=6)r(x+j,y+h-13-j%9,3,j%9+1,'#f1ffffc0');
      for(let j=0;j<10;j++)r(x+2+noise(x,j)%(w-4),y+2+noise(y,j)%(h-4),1,1,snow);
    }else{
      e(x+11,y+11,7,7,gold);for(let j=3;j<w-6;j+=9)r(x+j,y+h-6-j%7,4,1,cream);
    }
    r(x+w/2-1,y,2,h,cedar);r(x,y+h/2-1,w,2,cedar);box(x-2,y+h-2,w+4,5,honey);
  }
  function paper(a,x,y,w=25,h=18){
    a.box(x,y,w,h,cream,cedar);
    for(let j=4;j<h-2;j+=3)a.r(x+3,y+j,w-7-j%6,1,'#a87f68');
    a.r(x+6,y+1,1,h-2,'#e58a6f77');
  }
  function mug(a,x,y,c=red){
    const {r,e}=a;
    e(x+6,y-5,4,4,c);e(x+6,y-5,2,2,cream);r(x-6,y-9,12,9,c);
    e(x,y-9,6,3,cream);e(x,y-9,5,2,plum);r(x-4,y-6,2,4,'#fffeca77');
  }
  function desk(a,style,n){
    const {r,e,w,h,box,line}=a;
    a.room('#608392','#70949d',0,36);a.plank(1,32,w-2,h-33,[cedar,copper,honey]);
    window(a,90,2,54,33,style==='library');a.books(51,31,7);
    box(12,44,32,6,plum);line(27,42,16,18,ink,3);line(16,18,36,11,ink,3);light(a,39,24);
    box(26,11,26,11,jade,ink,mint);
    for(let i=0;i<2;i++){paper(a,51+i*32,29,32,29);r(54+i*32,34,17,2,ink);}
    r(82,31,2,27,cedar);line(101,55,125,46,ink,2);mug(a,132,52,teal);
    for(let i=0;i<3;i++)r(127+i*4+2*Math.sin(n/3+i),39-(n+i*3)%10,1,2,'#fff4ccbb');
  }
  const teal='#1e6c79';
  function panes(a,n,seen){
    const {w,h,r,e,box}=a;
    r(0,0,w,h,ink);
    for(let i=0;i<2;i++){
      const x=4+i*83;
      window(a,x,4,79,h-11,i===0);
      for(let j=0;j<7;j++)r(x+6+j*9,7,1,10+j*3,'#fffdf782');
    }
    if(seen){
      const x=85+2*Math.sin(n/6);
      box(x-9,0,19,h,ink,plum);light(a,x,26);
      for(let i=0;i<4;i++)r(x-2-i*2,45+i*5,5+i*4,2,honey);
    }
    for(let i=0;i<24;i++)e(7+noise(i,10)%73,7+(n+5*i)%46,1,1,cream);
  }
  function shore(a,n,shade=false,night=false){
    const {w,h,r,e,line}=a,y=Math.floor(h*.45);
    a.horizon(y,night);r(0,y,w,h-y,night?deep:water);
    e(37,y-10,7,7,night?cream:gold);
    for(let j=1;j<10;j++)r(32+4*Math.sin(j+n/6),y+j*2,12+j%3,1,j%2?honey:cream);
    for(let i=0;i<48;i++)r((noise(i,3)+n/3)%w,y+noise(i,7)%(h-y),3+i%7,1,i%2?ice:'#6eb5c6');
    for(let x=0;x<w;x++){
      const v=h-7+Math.sin(x/12+n/4)*3;
      r(x,v,1,h-v+1,night?aubergine:sand);r(x,v,1,2,cream);
    }
    e(w-21,h,18,11,plum);e(w-19,h-6,13,6,cedar);
    if(shade)r(0,0,w,h,'#23325855');
    line(114,y,114,y-16,ink);a.f([[114,y-16],[114,y-3],[104,y-3]],cream);r(104,y,20,2,ink);
  }
  function tile(a,index,part,dug,layer){
    const {r,e,box}=a;
    const shades=[['#c07342','#df9852','#eebb72'],['#a35642','#ba7044','#d38355'],['#754043','#934b3c','#b76d4a']][layer];
    r(0,0,28,26,shades[dug?0:1]);
    for(let i=0;i<35;i++)r(noise(i,index)%28,noise(index,i)%26,1+i%3,1,shades[i%3]);
    if(part<0){if(dug){e(13,17,7,3,shades[1]);r(10,15,7,1,shades[2]);}return;}
    const right=part%2,lower=part>=2,x=right?0:3,y=lower?0:3;
    if(!dug){
      const u=right?18:5,v=lower?18:5;
      r(u,v,5,5,cream);r(u+(right?-5:3),v+1,7,2,cream);r(u+1,v+(lower?-4:3),2,5,cream);
      return;
    }
    r(x,y,25,23,cream);
    for(let i=0;i<4;i++)r(x+(right?0:4),y+5+i*4,right?16+i%2*5:21,1,cedar);
    if(!right)r(x+6,y,1,23,rose);
    if(!part)box(5,4,9,3,deep);
  }
  function shell(a,j,seen,crab){
    const {r,e,line}=a;
    r(0,0,28,26,seen?deep:water);
    for(let i=0;i<8;i++)r(noise(i,j)%26,noise(j,i)%25,3,1,'#b0f7eb55');
    e(14,19,11,4,'#20213c66');
    if(!seen){
      e(14,14,9,7,plum);e(14,13,9,7,j%2?cream:sand);
      for(let i=0;i<4;i++)e(8+i*4,9+Math.abs(i-1),3,3,cream);
      for(let i=0;i<4;i++)line(14,18,8+4*i,10,honey);r(11,18,7,3,copper);
    }else if(crab){
      for(const s of [-1,1]){
        for(let k=0;k<3;k++)line(14,13,s*9+14,12+k*4,rose,2);
        e(14+s*9,8,3,3,rose);r(14+s*9,5,2,3,deep);r(13+s*4,7,2,6,cream);
        r(13+s*4,8,2,2,ink);
      }
      e(14,15,7,5,red);e(14,14,6,4,rose);r(11,17,6,1,plum);
    }else{e(14,14,9,7,ice);e(14,14,7,5,teal);e(14,14,4,3,deep);}
  }
  function facade(a,x,id,winter){
    const {r,e,box,f,line}=a;
    const col=winter?deep:cedar,wall=winter?'#965455':'#edb978',roof=winter?dusk:rose;
    e(x,108,50,6,'#38243c35');box(x-46,38,92,70,wall,ink,sand);
    if(winter)for(let j=42;j<=101;j+=5){
      r(x-45,j,90,1,'#47143855');
      for(let i=0;i<8;i++)r(x-43+i*11+j%2*5,j,1,5,'#47143855');
    }
    f([[x-51,45],[x-34,18],[x+34,18],[x+51,45]],ink);
    f([[x-48,43],[x-32,20],[x+32,20],[x+48,43]],col);
    for(let i=0;i<4;i++)r(x-33-4*i,23+6*i,67+8*i,2,roof);
    box(x-49,43,98,6,col,ink,roof);
    for(const u of [-31,31]){
      const y=58;
      box(x+u-10,y,20,37,col);
      for(let j=0;j<3;j++)for(let k=0;k<2;k++)r(x+u-8+k*9,y+3+j*10,7,8,winter?gold:'#7bc4ca');
      box(x+u-12,y+34,24,5,sand);
    }
    e(x,77,17,18,col);r(x-17,76,34,29,col);
    box(x-12,73,24,34,plum,ink,copper);
    for(let i=0;i<2;i++){box(x-10+i*11,76,9,17,winter?honey:ice);r(x-3+i*5,96,2,2,gold);}
    box(x-21,105,42,8,winter?ice:copper,ink,cream);r(x-23,113,46,3,winter?snow:sand);
    if(winter){
      r(x-49,42,98,3,snow);r(x-32,18,64,4,snow);
      for(let i=0;i<14;i++)r(x-44+i*7,45,2,noise(x,i)%12+2,ice);
      for(let i=0;i<2;i++)e(x-35+i*70,104,14,5,snow);
    }else{
      for(const j of [-1,1])box(x+19*j-2,56,5,50,cream,col);
      for(let i=0;i<8;i++)e(x-41+12*i,43,5,3,red);
    }
    a.sign(x,57,({office:'OFFICES',class:'CLASS',meeting:'RESEARCH',tide:'TO SEA',rink:'AIR LAB',shelves:'LIBRARY',glass:'OPTICS'})[id],col);
  }
  function quad(a,winter){
    const {w,h,r,box,e}=a;
    if(winter){
      a.horizon(72,true);r(0,72,w,h-72,'#cbdeed');
      for(let i=0;i<200;i++)e(noise(i,3)%w,73+noise(i,9)%(h-73),3+i%7,1,i%2?ice:snow);
      r(0,140,w,42,'#8a94b5');r(w/2-20,150,40,h-150,'#8a94b5');
      for(let i=0;i<21;i++)r(8+15*i,138,8,2,snow);
    }else{
      a.meadow(56);a.lane(0,158,w,158,22);a.lane(w/2,165,w/2,h,17);
    }
    const buildings=winter?['rink','shelves','glass']:['office','class','meeting','tide'];
    for(const [i,k] of buildings.entries()){
      const x=64+i*112;
      if(winter)r(x-15,104,30,46,'#8a94b5');else a.lane(x,149,x,100,12);
      facade(a,x,k,winter);
      if(i&&winter)pine(a,x-54,123,.68);
      else if(i)palm(a,x-56,116);
    }
    for(const x of [15,w-12]){
      if(winter)pine(a,x,207,.76);else{palm(a,x,216);a.flowers(x-19,211,11);}
    }
    if(winter){
      for(let j=0;j<14;j++)e(w/2-6+j%2*5,226-j*4,1,2,deep);
    }else{
      for(const x of [92,w-91]){box(x,193,9,13,cedar);e(x+4,190,10,8,forest);e(x+3,187,8,7,jade);}
    }
  }
  function telescope(a,x,y){
    const {box,line,e,r}=a;
    for(let i=-1;i<=1;i++)line(x,y-35,x+i*14,y,ink,3);
    line(x-20,y-24,x+16,y-53,ink,10);line(x-19,y-23,x+17,y-52,blue,6);
    line(x+11,y-53,x+22,y-41,ink,4);e(x,y-31,5,5,honey);r(x-17,y-16,10,3,plum);
  }
  const blue='#497eb0';
  function fixture(a,k,x,y,s){
    const {r,e,box,line,table,books,f}=a;
    switch(k){
      case 'wayfinder':case 'notices':case 'schedule':
        for(let i of [-21,17])box(x+i,y-33,5,33,cedar);
        box(x-32,y-51,64,38,cedar,plum,honey);
        for(let j=0;j<3;j++){
          paper(a,x-28+18*j,y-46+j%2*4,19,24);r(x-21+18*j,y-47+j%2*4,3,3,j%2?red:deep);
        }break;
      case 'frost':case 'glass-pane':
        window(a,x-28,y-60,56,60,true);
        for(let j=0;j<18;j++)r(x-23+3*j,y-58,2,4+noise(x,j)%22,'#deeef8ac');
        r(x-26,y-5,52,3,snow);break;
      case 'drawer':case 'papers':case 'agenda':case 'lesson':case 'notes':case 'rub':case 'postcard':case 'join':case 'slip':
        table(x,y,61);
        for(let i=0;i<4;i++)paper(a,x-13+i*2,y-33-i*3,24,19);
        line(x-14,y-24,x+16,y-26,ink,2);
        mug(a,x-20,y-22,k==='drawer'?red:deep);break;
      case 'pigeon':case 'index':case 'drawer-label':
        box(x-29,y-59,58,58,plum,ink,copper);
        for(let i=0;i<12;i++){
          const u=x-26+(i%3)*17,v=y-55+Math.floor(i/3)*13;
          box(u,v,16,12,k==='pigeon'?ink:cedar);
          r(u+4,v+6,8,3,cream);if(!(i%4))r(u+4,v+5,8,1,rose);
        }break;
      case 'copier':
        box(x-25,y-41,50,41,'#8b7d8d');box(x-25,y-45,50,12,snow);box(x-24,y-33,49,8,deep);
        r(x+11,y-30,5,3,mint);r(x-20,y-19,40,7,ink);r(x-15,y-17,31,8,cream);
        paper(a,x-17,y-54,23,14);break;
      case 'chalk':
        a.crate(x-17,y-25,'CHALK');
        for(let j=0;j<5;j++)r(x-10+j*5,y-35-j%3*2,4,13,[snow,mint,gold,rose,dusk][j]);
        break;
      case 'board':case 'whiteboard':case 'rink-board':case 'glass-board':
        box(x-37,y-64,74,59,forest,ink,honey);r(x-38,y-8,76,4,cedar);r(x-17,y-11,12,3,cream);
        if(k==='glass-board'){line(x-19,y-57,x+7,y-31,mint);line(x+7,y-31,x+28,y-25,gold);}
        else{e(x-6,y-35,15,15,mint);e(x-6,y-35,14,14,forest);r(x-30,y-35,57,1,cream);}
        break;
      case 'plan':
        box(x-16,y-43,32,43,cedar,plum,sand);box(x-22,y-48,44,12,copper,plum,sand);
        paper(a,x-13,y-57,22,17);r(x-19,y-4,38,5,plum);break;
      case 'trap':
        a.plank(x-35,y-31,70,32);box(x-24,y-23,46,19,ink);
        for(let i=0;i<3;i++)r(x-16,y-19+i*6,33,2,cedar);
        line(x-31,y-30,x+24,y-38,sand,5);break;
      case 'brush':
        box(x-34,y-33,68,27,'#c7763e',plum,honey);
        for(let i=0;i<14;i++)e(x-30+noise(i,2)%55,y-25+noise(i,3)%12,3,2,honey);
        paper(a,x-8,y-27,21,18);line(x+7,y-24,x+24,y-49,cedar,4);r(x+3,y-29,10,11,cream);
        break;
      case 'dry':
        for(const u of [-24,21])box(x+u,y-57,4,57,cedar);
        line(x-31,y-50,x+31,y-50,ink,2);
        for(let i=0;i<3;i++){paper(a,x-27+i*18,y-50,17,22);r(x-21+i*18,y-54,3,7,copper);}break;
      case 'report':
        table(x,y,73);
        for(let i=0;i<4;i++){e(x-24+16*i,y-24,7,5,ice);e(x-24+16*i,y-25,5,3,red);}
        break;
      case 'tidemap':
        box(x-27,y-41,54,39,sand);
        for(let i=0;i<32;i++)r(x-25,y-38+i,15+Math.sin(i*.28)*8,1,water);
        for(let j=0;j<4;j++)e(x+5+j*4,y-11-j*6,2,2,red);break;
      case 'sit':
        for(let i of [-26,21])box(x+i,y-26,6,26,plum);
        box(x-32,y-37,64,12,copper,ink,sand);box(x-35,y-22,70,12,cedar,ink,honey);break;
      case 'shortcut':
        for(const u of [-15,15])box(x+u,y-29,5,29,plum);
        box(x-28,y-47,56,28,dusk);line(x-24,y-42,x-5,y-31,cream,2);
        line(x-5,y-31,x+23,y-26,gold,2);r(x-27,y-47,54,3,snow);break;
      case 'pucks':
        box(x-35,y-43,70,40,blue,ink,ice);box(x-32,y-42,64,30,forest,ink,mint);
        r(x,y-40,1,26,cream);e(x-16,y-22,6,5,mint);e(x+13,y-29,6,5,gold);
        break;
      case 'prints':
        box(x-26,y-58,52,54,deep,ink,cream);
        for(let i=0;i<4;i++){
          const u=x-22+(i%2)*22,v=y-53+Math.floor(i/2)*24;
          box(u,v,20,21,ink,cream);for(let j=0;j<5;j++)e(u+4+2*j,v+3+3*j,1,1,mint);
        }break;
      case 'books':
        box(x-33,y-63,66,61,cedar);
        for(let j=0;j<3;j++){box(x-30,y-59+j*18,60,17,plum);books(x-28,y-43+j*18,14);}
        break;
      case 'tea':
        table(x,y,55);mug(a,x+10,y-25);box(x-13,y-46,10,25,mint,deep,cream);r(x-14,y-46,12,4,plum);
        break;
      case 'light':
        telescope(a,x,y);break;
      case 'cold':case 'sea':case 'both':
        window(a,x-33,y-72,66,71,k!=='sea');if(k==='both'){light(a,x,y-41);paper(a,x-10,y-30,21,16);}break;
    }
  }
  function cove(a,points){
    const {w,h,r,e}=a;
    a.horizon(42,false);r(0,42,w,h-42,water);
    for(let i=0;i<220;i++)r(noise(i,5)%w,44+noise(i,17)%84,5+noise(i,4)%13,1,i%2?ice:'#3aa4b3');
    for(let x=0;x<w;x++){
      const y=104+Math.sin(x/40)*12+Math.sin(x/19)*5;
      r(x,y-5,1,12,ice);r(x,y,1,h-y+2,'#eab36c');r(x,y+8,1,h-y,sand);
    }
    for(let j=0;j<280;j++){
      const x=noise(j,1)%w,y=126+noise(j,2)%(h-126);
      e(x,y,1+j%3,1,j%2?honey:cream);
    }
    for(const {key,x,y} of points.slice(0,4)){
      const i=Number(key.at(-1)),shade=!(i%2);
      e(x,y-14,45,24,'#af7857');e(x,y-15,39,20,ink);e(x,y-15,37,19,water);
      for(let j=0;j<19;j++){
        const u=x+39*Math.cos(.33*j),v=y-15+18*Math.sin(.33*j);
        e(u,v,8,6,plum);e(u,v-1,7,5,shade?deep:cedar);e(u-2,v-3,3,2,shade?dusk:copper);
      }
      for(let j=0;j<12;j++)e(x-19+10*(j%5),y-16+6*(Math.floor(j/5)-1),3,2,j%4?sand:rose);
      if(shade){e(x,y-15,37,18,'#30245465');palm(a,x-42,y+2);}
      a.sign(x,y+3,(i<2?'HIGH':'LOW')+' '+(shade?'SHADE':'SUN'),shade?deep:cedar);
    }
  }
  function inside(a,place){
    const {r,box,w,h}=a;
    const cold=['rink','glass','shelves'].includes(place);
    if(place==='dig'){
      r(0,0,w,h,plum);
      for(let i=0;i<12;i++)for(let x=0;x<w;x++){
        r(x,12+21*i+5*Math.sin(x*.1+i*.3),1,19,[cedar,copper,'#b85c39','#844334'][i%4]);
      }
      for(let x=14;x<w;x+=99){box(x,7,10,h-12,cedar);box(x+2,75,7,11,plum);}
      for(let x=28;x<w-15;x+=46)light(a,x,29);
      box(0,3,w,14,copper,ink,honey);return;
    }
    a.room(cold?'#485486':'#bb775d',cold?'#6574aa':'#d6866a',0,88);
    if(cold)a.plank(9,88,w-18,h-97,['#473e5d','#755468','#936e73']);
    for(const x of [110,222]){
      window(a,x-15,25,30,44,cold||place==='window'&&x<160);
      a.f([[x-9,66],[x+10,66],[x+58,163],[x+4,163]],cold?'#a6e9eb2e':'#ffeb843d');
      r(x,6,1,13,ink);light(a,x,20,cold?mint:gold);
    }
    const colors=({class:[forest,jade,mint],meeting:[plum,'#875578',rose],glass:[ink,deep,dusk],shelves:[ink,plum,honey]})[place]||
      (cold?[deep,dusk,ice]:[plum,red,honey]);
    a.rug(42,132,w-84,36,colors);a.rug(w/2-22,175,44,60,colors);
    if(place==='window'){
      r(9,9,w/2-9,h-18,'#5478bf66');r(w/2,9,w/2-9,h-18,'#ffbd3b33');
      r(w/2,12,2,h-34,cream);
    }
    if(place==='class'){
      for(let i=0;i<7;i++){
        if(i===3)continue;
        const x=15+46*i;
        box(x,232,30,16,cedar);box(x-2,228,34,14,copper,plum,honey);
        if(i%2===0)paper(a,x+9,226,14,10);
      }
    }
    if(place==='shelves'){
      for(let i=0;i<2;i++){
        const x=i===0?9:w-121;
        box(x,228,112,20,cedar);a.books(x+4,245,27);
      }
    }
  }
  function make(place,w,h,t,points,read){
    const floor=document.createElement('canvas');floor.width=w;floor.height=h;
    const a=kit(floor),s=read(),winter=place==='snow',wet=place==='tide';
    if(wet)cove(a,points);else if(winter||place==='courtyard')quad(a,winter);else inside(a,place);
    for(const {key,x,y} of points)fixture(a,key,x,y,s);
    a.sign(w/2,h-19,'OUT');
    if(winter)a.r(0,0,w,h,'#23366233');
    const moving=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    const board=points.find(({key})=>['board','whiteboard','rink-board','glass-board'].includes(key));
    let preview,lastBook;
    function redraw(book){
      if(!board||lastBook===book)return;
      lastBook=book;
      const slate=book.slates?.[place];
      if(!slate&&(place==='class'||place==='rink'&&!book.equal&&!book.heavy)){preview=null;return;}
      preview??=document.createElement('canvas');preview.width=184;preview.height=108;
      FarmCampusPhysics.board(kit(preview),place,slate?.marks||[],slate?.guides,book);
    }
    return (d,p,clock,now)=>{
      d.drawImage(floor,0,0);
      const n=moving?clock:0,book=read();
      redraw(book);
      if(preview)d.drawImage(preview,board.x-35,board.y-61,70,49);
      if(winter){
        if(book.bent){
          const middle=64+112*(book.bent-20)/144;
          for(let i=0;i<26;i++){
            const x=i<9?64+(middle-64)*i/9:middle+(i-9)*(176-middle)/17;
            const y=i<9?117+22*i/9:139+(i-9)*25/17;
            p.rect(x,y+i%2*3,3,2,deep);
          }
        }
        for(let i=0;i<140;i++){
          const x=(noise(i,4)%w+w+5*Math.sin(n*1.1+i*14)+n*(i%3+1))%w;
          const y=(noise(i,9)%h+n*(7+i%4*4))%h;
          p.rect(x,y,i%5===0?2:1,1,snow);
        }
      }else if(wet){
        for(let i=0;i<77;i++)p.rect((noise(i,1)%w+n*9)%w,45+noise(i,2)%45,5,1,cream);
        for(let j=0;j<4;j++){
          const x=w-((n*13+j*14+208)%(w+20)),y=66+5*Math.sin(j*.85+n*.4)+j%2*6;
          p.rect(x,y,3,1,plum);
          for(let k=1;k<4;k++){
            const u=y+Math.sin(n*3+j)*k;
            p.rect(x-2*k,u,3,1,cream);p.rect(x+2*k,u,3,1,cream);
          }
        }
        if(now.night||book.blue)p.rect(0,0,w,h,'#19245070');
        for(let i=0;i<4;i++){
          const {x,y}=points[i];
          for(let j=0;j<4;j++){
            const z=(n+j*1.5)%6;
            p.rect(x-27+12*j,y-14+6*Math.sin(z+j),4,1,ice);
          }
          if(book.samples?.[i]){p.rect(x+33,y-37,1,26,ink);p.rect(x+33,y-37,12,6,gold);}
        }
      }else if(place==='class'&&book.rubbing){
        p.rect(22,105,15,9,cream);p.rect(26,107,9,2,copper);
      }else if(place==='glass'&&book.stars?.length){
        for(let j=0;j<book.stars.length;j++){
          const x=252+j*12,y=49+3*Math.sin(n+j);
          p.rect(x,y-2,1,5,gold);p.rect(x-2,y,5,1,cream);
        }
      }else if(place==='window'){
        for(let i=0;i<30;i++)p.rect(noise(i,15)%164,12+(noise(i,17)%211+n*14)%211,1,1,snow);
      }else if((place==='shelves'||place==='office')&&(book.glance&&book.straight&&book.bent||book.layers===3&&book.discussion&&book.taught)){
        const x=place==='office'?w-57:277,y=place==='office'?219:110;
        p.rect(x-1,y-60,3,55,gold);p.ellipse(x,y-27+Math.sin(n*1.7)*19,5,5,'#ffee93ad');
      }
    };
  }
  return {make,desk,panes,shore,tile,shell};
})();
