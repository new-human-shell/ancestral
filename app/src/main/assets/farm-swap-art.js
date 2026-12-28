/* Saturday in cross section. Colors and furniture from the kitchen,
   hand-drawn on a smaller grid so an entire floor fits in the book. */
'use strict';
window.FarmSwapArt=(()=>{
  const w=210,h=152,round=Math.round;
  const ink='#292440',deep='#283454',blue='#465d83',cloud='#8badc6',aqua='#82d4ce',mint='#a1d8ac',
    teal='#276f70',pine='#254852',green='#55885b',leaf='#9fc065',light='#ffda82',gold='#eba23d',
    white='#fff6d6',cream='#ffe4b1',sand='#ebbb82',yellow='#fcce4d',peach='#ee9968',tomato='#da5745',
    red='#ac393f',rose='#ec7780',wine='#803551',lilac='#b391b1',purple='#72547f',bark='#663940',
    oak='#924d3b',wood='#b56945',brick='#c88751',fawn='#cf985e';
  const paint={ink,deep,blue,cloud,aqua,mint,teal,pine,green,leaf,light,gold,white,cream,sand,yellow,peach,tomato,
    red,rose,wine,lilac,purple,bark,oak,wood,brick,fawn};
  const rand=(i,j)=>FarmArt.noise(i,j),wave=(t,r=1)=>round(Math.sin(t)*r);
  const shelf={
    'the kitchen counter':'SINK','the dining table':'TABLE','the nightstand':'BED',
    'the library chair':'CHAIR','the sofa':'SOFA','the pile by the steps':'STAIRS',
    'the basket':'BASKET','the rug in the library':'RUG','the front mat':'DOOR','your pocket':'POCKET'
  };
  const shelves=Object.keys(shelf);
  const marks={sock:rose,cup:mint,truck:tomato,ribbon:rose,dots:wine,ring:mint,hum:aqua,
    count:yellow,clack:tomato,shade:gold,sleeve:lilac,schedule:cream,type:white,chime:gold,
    beat:blue,arch:leaf,seats:teal,sign:wood};
  const names=Object.keys(marks);
  function cloth(a,x,y,W,H,c,shade){
    const {r}=a;
    r(x,y,W,H,c);
    for(let i=0;i<W;i+=8)r(x+i,y,Math.min(W-i,4),H,shade);
    for(let i=0;i<H;i+=8)r(x,y+i,W,Math.min(H-i,4),'#ffeda857');
    r(x,y+H-2,W,2,'#56203655');
  }
  function grain(a,x,y,W,H,c=brick){
    a.r(x,y,W,H,c);
    for(let j=0;j<H;j+=7){
      a.r(x,y+j,W,1,'#4b243e66');
      for(let i=0;i<W/13;i++)a.r(x+rand(i,j)%(W-5),y+j+2+rand(i,5)%3,4,1,'#fff0c836');
    }
  }
  function pattern(a,n,sky=false){
    const {r,e,f}=a;
    if(sky){
      for(const [j,c] of [deep,blue,cloud,lilac,rose,peach,light].entries())r(0,j*14,w,14,c);
      e(149,46,19,19,light);e(149,46,16,16,cream);
      for(let i=0;i<16;i++)e((rand(i,13)+n*.13)%256-23,9+rand(i,25)%51,25,2,'#ffffd54f');
      for(let x=-4;x<220;x+=18){
        const y=65+rand(x,11)%15;
        r(x,y,19,99-y,teal);f([[x-2,y+1],[x+7,y-10],[x+20,y+1]],bark);
        for(let j=0;j<2;j++)r(x+4+j*6,y+5,3,6,rand(x,j)%3?gold:deep);
      }
      grain(a,0,94,w,h-94);
    }else{
      r(0,0,w,h,bark);a.box(3,3,w-6,h-6,cream,ink,white);
      for(let j=0;j<110;j++)r(6+rand(68,j)%(w-12),6+rand(j,7)%(h-12),2,1,'#bc754038');
      r(9,9,2,h-18,'#d767504e');r(w-11,9,2,h-18,'#d767504e');
    }
  }
  function bunting(a,n,top=2){
    const {f,line}=a;
    let y=top;
    for(let j=0;j<18;j++){
      const x=12*j,v=top+wave(Math.PI*(j%9+1)/9,11),k=wave(j+n*.29,2);
      line(x,y,x+12,v,ink);
      f([[x+1,y+1],[x+11,v],[x+5+k,y+10]],[rose,leaf,light,aqua][j%4]);
      y=v;
    }
  }
  function icon(a,id,x,y,z=1,n=0){
    const {d,r,e,f,line,box}=a;
    d.save();d.translate(round(x),round(y));d.scale(z,z);
    switch(id){
      case 'sock':case 'ribbon':
        if(id==='ribbon'){
          for(let j=-7;j<8;j++)r(j,wave(j*.5+n*.21,2)-2,1,4,rose);e(4,-3,4,4,wine);e(4,-3,3,3,rose);break;
        }
        box(-4,-7,8,12,rose,wine,white);e(3,4,6,3,wine);e(3,4,5,2,rose);
        r(-3,-4,6,2,cream);r(6,3,2,3,white);r(-3,2,2,2,cream);break;
      case 'cup':case 'tea':case 'hum':
        box(2,-3,6,7,aqua,ink);r(4,-1,2,3,wood);
        box(-6,-5,10,11,id==='tea'?gold:mint,ink,white);r(-4,-4,6,2,oak);r(-4,4,2,1,white);
        if(id==='hum')for(let j=0;j<2;j++)r(j*4-4,-8+wave(n*.6+j),2,2,teal);
        break;
      case 'truck':
        box(-8,-3,16,7,tomato,ink,peach);box(1,-7,6,6,tomato,ink);r(3,-6,3,3,aqua);
        r(-6,-1,6,2,gold);for(const dx of [-5,5]){e(dx,4,3,3,ink);r(dx-1,3,2,2,white);}break;
      case 'type':case 'schedule':case 'dots':case 'count':case 'book':
        box(-7,-6,14,12,white,oak,cream);
        if(id==='book')r(-1,-5,1,10,red);
        if(id==='dots'){for(let i=0;i<3;i++)for(let j=0;j<3;j++)e(i*4-4,j*3-3,1,1,wine);break;}
        for(let j=0;j<4;j++){
          r(-5,-4+j*2,id==='type'?9:5,1,j?blue:tomato);if(id!=='type')r(2,-4+j*2,2,1,teal);
        }break;
      case 'bottle':box(-3,-5,7,12,cloud,ink,aqua);r(-2,-7,5,3,teal);r(-1,-2,3,7,'#d6f0e9');break;
      case 'charger':case 'ring':
        e(-1,0,6,6,id==='ring'?teal:ink);e(-1,0,4,4,cream);
        if(id==='charger')box(1,1,6,5,deep,ink);
        else{e(3,0,5,5,green);e(3,0,3,3,cream);}break;
      case 'clack':case 'beat':
        for(let i=0;i<6;i++)e(6*Math.cos(i*1.047),6*Math.sin(i*1.047),2,2,ink);
        e(0,0,6,6,id==='clack'?tomato:blue);e(0,0,3,3,light);e(0,0,1,1,bark);break;
      case 'chime':case 'shade':
        r(-1,-8,2,5,ink);e(0,4,2,3,wood);e(0,-1,5,5,gold);box(-6,-2,12,6,yellow,bark,light);
        if(id==='shade'){r(-4,-2,2,5,rose);r(2,-2,2,5,rose);r(-7,3,14,2,oak);}break;
      case 'sleeve':case 'laundry':case 'quilt':
        box(-7,-4,14,10,lilac,purple,white);for(let j=0;j<3;j++)r(-5+j*4,-2,2,6,j%2?white:purple);break;
      case 'arch':
        e(0,2,8,9,green);e(0,3,5,7,sand);r(-6,5,12,6,sand);
        for(let i=-1;i<=1;i++){e(i*5,Math.abs(i)*3-5,3,3,light);e(i*5,Math.abs(i)*3-5,1,1,tomato);}break;
      case 'seats':
        box(-6,-6,12,10,teal,ink,aqua);box(-7,0,14,5,mint,ink);r(-6,5,2,2,bark);r(4,5,2,2,bark);break;
      case 'sign':r(-1,-5,3,12,oak);box(-8,-6,16,8,wood,bark,sand);line(-5,-2,4,-2,white);r(3,-3,1,3,white);break;
      case 'remote':box(-3,-7,6,14,deep,ink,blue);r(-2,-5,2,2,tomato);r(-1,0,2,4,white);break;
      default:box(-7,-5,14,11,fawn,bark,cream);r(-1,-5,3,11,sand);
    }
    d.restore();
  }
  function room(a,x,y,i){
    const {box,r,e,line}=a;
    const walls=[teal,wood,blue,red,green,lilac,cloud,teal,wood];
    box(x,y,66,44,walls[i],ink,light);x++;y++;
    for(let j=1;j<8;j++)r(x+j*8,y+2,2,21,'#ffecc933');
    grain(a,x,y+24,64,18);
    if([0,1,2,4].includes(i)){
      box(x+33,y+4,23,17,cloud,bark,light);r(x+44,y+5,1,14,bark);r(x+34,y+13,21,1,bark);
      e(x+39,y+8,3,3,cream);
    }
    switch(i){
      case 0:
        box(x+4,y+6,14,25,mint,blue,white);r(x+5,y+17,12,1,teal);
        box(x+18,y+16,41,15,teal,ink,light);box(x+28,y+17,20,6,aqua,pine);
        r(x+38,y+9,2,9,cream);r(x+34,y+9,4,2,cream);break;
      case 1:
        for(const u of [9,45])box(x+u,y+14,11,16,oak,ink,sand);
        box(x+12,y+18,44,13,bark,ink,white);cloth(a,x+13,y+19,42,10,red,rose);break;
      case 2:
        box(x+5,y+12,29,20,purple,ink,cream);r(x+6,y+18,27,12,lilac);
        r(x+9,y+14,15,4,white);box(x+37,y+19,16,13,oak,bark,sand);r(x+39,y+23,11,1,gold);break;
      case 3:
        box(x+3,y+3,26,28,oak,ink,brick);
        for(let i=0;i<5;i++)for(let j=0;j<3;j++)r(x+5+i*4,y+6+j*8,3,6,[teal,rose,light][(i+j)%3]);
        box(x+34,y+8,18,20,peach,ink,white);box(x+31,y+22,24,10,tomato,ink,rose);break;
      case 4:
        box(x+6,y+14,52,18,wine,ink,light);r(x+9,y+19,45,10,rose);
        for(const u of [6,50])box(x+u,y+21,8,11,tomato,bark,peach);break;
      case 5:
        for(let j=0;j<6;j++)box(x+33-j*4,y+4+j*5,24,6,wood,oak,sand);
        line(x+31,y+3,x+5,y+28,ink,2);break;
      case 6:
        for(let j=0;j<5;j++)box(x+4+j*4,y+24-j*4,6,5,j%2?blue:tomato);
        box(x+23,y+16,31,16,wood,bark,sand);r(x+24,y+19,29,2,light);r(x+24,y+25,29,2,sand);break;
      case 7:
        for(let j=0;j<3;j++)box(x+8+j*4,y+11+j*3,47-j*8,21-j*6,j%2?sand:red,bark,cream);
        e(x+31,y+22,7,3,light);break;
      case 8:
        box(x+19,y+3,24,24,oak,ink,sand);box(x+23,y+6,16,11,cloud,bark);r(x+38,y+20,2,2,light);
        box(x+14,y+26,34,7,light,bark,white);break;
    }
  }
  function house(a,n,items,look,point){
    const {r,e,box,text}=a;
    r(0,0,w,h,deep);
    for(let i=0;i<9;i++){
      const x=5+i%3*67,y=3+Math.floor(i/3)*46,k=shelves[i];
      room(a,x,y,i);
      if(point===k)box(x-1,y-1,68,46,'#fdfc9328',yellow,white);
      const here=Object.keys(items).filter(id=>items[id]===k);
      if(here.includes(look))here.push(...here.splice(here.indexOf(look),1));
      here.forEach((id,j)=>{
        const u=x+45-12*(j%3),v=y+19-Math.floor(j/3)*12;
        if(id===look)e(u,v,10+wave(n*.3),9,'#fef7b878');
        icon(a,id,u,v+wave(n*.27*(look===id?1:0)),.83);
      });
      text(x+33,y+35,shelf[k],white);
    }
    if(items[look]==='your pocket')r(32,140,146,10,red);
    text(105,142,'POCKET',cream);
    for(const id of Object.keys(items))if(items[id]==='your pocket')icon(a,id,77,144,.66);
  }
  const housePick=(x,y)=>x<5||x>205||y<3?null:shelves[y>=140?9:Math.floor((x-5)/67)+Math.floor((y-3)/46)*3];
  const nodes={home:[105,16],wash:[36,43],lunch:[105,43],night:[174,43],
    sail:[36,73],press:[105,73],voice:[174,73],leaf:[36,103],wire:[105,103],bridge:[174,103],yard:[105,135]};
  function routes(a,n,B,Q){
    const {box,text,e,line}=a;
    pattern(a,n);
    const {done,ready,seen,have}=Q;
    for(const [id,[from,to]] of Object.entries(B.links)){
      const [x,y]=nodes[from],[u,v]=nodes[to],taken=seen(id);
      line(x,y,u,v,taken?teal:have(id)?tomato:wood,taken?3:1);
      if(!taken&&have(id)){
        const part=(n%32)/32;
        e(x+(u-x)*part,y+(v-y)*part,3,3,red);
      }
    }
    for(const [k,[x,y]] of Object.entries(nodes)){
      const label=k==='home'?'HOME':k==='yard'?'GARDEN':B.names[k].toUpperCase();
      const wait=ready(k),ok=done(k);
      if(!ok&&wait)e(x,y,29,13+wave(.2*n),gold);
      box(x-26,y-9,52,18,ok?teal:wait?wine:deep,ink,ok?mint:light);
      text(x,y-2,label,white);
      if(ok){line(x+16,y,x+19,y+3,mint);line(x+19,y+3,x+23,y-3,mint);}
      if(!ok&&wait)e(x-21,y,2,2,light);
    }
  }
  const routePick=(x,y)=>Object.keys(nodes).find(id=>Math.abs(x-nodes[id][0])<=30&&Math.abs(y-nodes[id][1])<=13);
  function chair(a,x,y,c){
    for(const dx of [-10,8])a.r(x+dx,y+4,3,17,bark);
    a.box(x-12,y-16,24,24,c,ink,white);a.box(x-15,y+3,30,8,c,bark,sand);
  }
  function stand(a,n,spot,items,hero,closed=false){
    const {id}=spot,{r,e,box,line,text}=a;
    pattern(a,n,true);
    switch(id){
      case 'wash':
        for(let i=0;i<4;i++){
          const x=6+i*51;
          box(x,27,46,57,i%2?mint:aqua,deep,white);box(x+3,31,40,9,cream,teal);
          e(x+23,60,18,18,ink);e(x+23,60,16,16,cloud);e(x+23,60,13,13,blue);
          for(let j=0;j<4;j++)e(x+23+wave(.4*n+j*1.5,8),60+wave(.4*n+j*1.5+1.57,8),5,4,[rose,white,teal,light][j]);
          r(x+11,34,11,2,teal);
        }break;
      case 'lunch':
        for(let i=0;i<5;i++)chair(a,22+i*42,58,red);
        box(0,65,w,20,wood,bark,sand);r(0,67,w,5,white);
        for(let i=0;i<7;i++){
          e(17+29*i,67,11,2,ink);e(17+29*i,66,11,2,mint);icon(a,'tea',17+29*i,61,.75);
        }break;
      case 'night':
      case 'voice':
        box(9,20,192,67,deep,ink,aqua);
        if(id==='night'){
          for(let i=0;i<17;i++){
            const y=71-rand(i,16)%36-wave(n*.17+i,5);
            r(17+10*i,y,8,78-y,i%3===0?rose:mint);
          }
          text(105,26,'FRIDAY',light);
        }else{
          for(let j=0;j<2;j++){
            const u=38+134*j;
            e(u,52,23,23,ink);e(u,52,21,21,blue);e(u,52,4,4,aqua);
            for(let i=0;i<6;i++)e(u+13*Math.cos(n*.19+i*1.047),52+13*Math.sin(n*.19+i*1.047),4,4,deep);
          }
          for(let i=0;i<15;i++){const hi=6+wave(i*.7+n*.5,5);r(76+i*4,52-hi,3,hi*2,i%3?mint:rose);}
          box(77,25,56,13,tomato,wine,peach);text(105,29,'ON AIR',white);
        }break;
      case 'sail':
        for(let j=0;j<6;j++){
          const x=13+36*j,y=37+j%2*22+wave(n*.29+j,4);
          line(x,0,x,y,ink);e(x,y,17,17,'#fff0ac65');icon(a,'shade',x,y,1.6);
        }break;
      case 'press':
        for(let i=0;i<7;i++)box(21,67-4*i,48,6,white,oak);
        box(83,30,104,44,teal,ink,mint);
        for(let i=0;i<8;i++)box(91+11*i,38,10,20,deep,ink,aqua);
        box(121,52+wave(n*.45,6),24,25,oak,ink,wood);box(93,72+wave(n*.45,6),81,5,blue,ink);
        r(76,81,124,4,white);break;
      case 'leaf':
        for(let i=0;i<13;i++){
          const x=8+i*16,y=32+rand(i,12)%40,u=x+wave(.14*n+i,4);
          line(x,86,u,y,green,3);e(x-5,72,7,3,leaf);
          e(u,y,7,7,[cream,rose,yellow][i%3]);e(u,y,3,3,tomato);
        }break;
      case 'wire':
        for(let i=0;i<6;i++)chair(a,16+i*36,66,[teal,blue,red][i%3]);
        box(46,22,118,18,ink,deep,light);text(105,28,'ANY GATE',white);
        for(let j=0;j<3;j++)r(49+3*j,26,2,7,j<=Math.floor(n/3)%3?yellow:bark);break;
      case 'bridge':
        r(0,42,w,48,blue);
        for(let i=0;i<8;i++){
          const x=i*31-3;
          r(x,40,4,34,bark);line(x,39,x+30,39,red,4);line(x,49,x+30,49,red,3);
        }
        r(0,66,w,10,bark);r(0,66,w,2,peach);
        for(let j=0;j<7;j++)r(105+wave(j*1.4+n*.2,7)-j,77+j*2,14,1,light);
        icon(a,'sign',150,48,2);break;
      default:
        for(let j=0;j<5;j++)chair(a,30+j*37,71,j%2?teal:tomato);
        for(let j=0;j<3;j++)icon(a,'arch',33+j*72,50,2);
    }
    bunting(a,n);
    box(2,86,206,64,bark,ink,sand);
    cloth(a,4,88,202,60,closed?teal:red,closed?mint:peach);
    box(33,92,144,53,cream,oak,white);
    const list=hero?[hero]:items.slice(0,5);
    list.forEach((id,i)=>{
      const x=105+(i-(list.length-1)/2)*(list.length<4?41:27);
      e(x,128,15,3,'#64324b44');icon(a,id,x,115+wave(i+n*.24),hero?2.5:list.length<4?1.8:1.24,n);
    });
    text(105,134,spot.name.toUpperCase(),bark);
    if(closed){box(157,6,49,13,deep,ink,'#d6f0e9');text(182,10,'A NOTE',white);}
  }
  function stall(a,n,x,y,spot,ready,done,after){
    const {e,r,box,line,text}=a,c=ready?tomato:done?teal:blue,trim=ready?cream:done?mint:cloud;
    e(x,y-4,19,5,'#29193374');
    box(x-15,y-22,30,15,c,bark,light);
    r(x-13,y-12,3,9,bark);r(x+10,y-12,3,9,bark);
    box(x-18,y-19,36,10,wood,ink,light);cloth(a,x-17,y-17,34,6,c,trim);
    box(x-14,y-15,28,10,done?pine:deep,ink);text(x,y-13,after?'MAIL':'SWAP',white);
    for(const dx of [-13,13])r(x+dx,y-38,2,20,bark);
    for(let j=0;j<6;j++){
      const u=x-18+j*6;
      box(u,y-39,7,9,j%2?trim:c,ink,cream);e(u+3,y-30,3,2,j%2?trim:c);
    }
    if(ready||done){
      const dy=wave(.38*n,2);
      e(x,y-45+dy,8,8,ink);e(x,y-45+dy,7,7,ready?gold:mint);
      if(done){line(x-4,y-45+dy,x-1,y-42+dy,teal,2);line(x-1,y-42+dy,x+4,y-48+dy,teal,2);}
      else{r(x-1,y-50+dy,3,6,ink);r(x-1,y-43+dy,3,2,ink);}
    }
    icon(a,spot.need[0],x,y-23,.6,n);
  }
  return {w,h,paint,rand,wave,shelf,shelves,marks,names,cloth,grain,pattern,bunting,icon,room,house,housePick,
    nodes,routes,routePick,chair,stand,stall};
})();
