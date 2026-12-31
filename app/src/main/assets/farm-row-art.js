/* One long block on the disused platform. Each shop has a separate
   silhouette. Static scenery is painted once per visit. */
'use strict';
window.FarmRowArt=(()=>{
  const ink='#282039',night='#242440',indigo='#353756',blue='#455f7a',mist='#82a9ae',dawn='#b9dcc9',
    cream='#fff3ce',amber='#ffe080',orange='#ea9854',sienna='#b95035',coral='#db6254',pink='#e88a8c',
    brown='#744046',claret='#7a3e5a',iris='#955d84',violet='#615380',green='#396852',leaf='#8eb968',
    sea='#236565',water='#418896',aqua='#4da998',sun='#f6c563',paper='#f5dda5',sand='#dca776',
    walnut='#94503a',rose='#b86553',taupe='#926555',copper='#aa6848';
  const hash=FarmArt.noise;
  const trim={wash:sea,signal:claret,lockup:blue,cinema:sienna,river:green,table:brown,studio:violet,roof:indigo};
  const colors=[sea,coral,amber,iris,water,leaf,pink,sienna,orange,blue,aqua,cream];
  const stars=(a,k,w,h)=>{
    for(let j=0;j<k;j++)a.r(hash(j,71)%w,hash(j,72)%h,j%16?1:2,1,cream);
  };
  function skyline(a,base,t){
    const {r,w,e}=a;
    a.horizon(base,t.night);
    for(let i=0;i<w/14;i++){
      const x=i*14,ht=8+hash(i,9)%21;
      r(x,base-ht,14,ht,t.night?indigo:mist);
      r(x+6,base-ht-4,3,5,t.night?indigo:mist);
      for(let j=0;j<3;j++)r(x+2+j*4,base-ht+3,2,4,hash(i,j)%4?t.night?blue:dawn:amber);
    }
    if(t.night){e(86,31,13,13,cream);e(82,28,11,11,'#293762');}
  }
  function books(a,x,y,num,t){
    for(let j=0;j<num;j++){
      const v=hash(j,t),h=6+v%9,k=x+4*j;
      a.r(k,y-h,3,h,colors[v%11]);a.r(k,y-h+2,3,1,paper);
      if(h>10)a.r(k,y-3,3,1,brown);
    }
  }
  function pane(a,x,y,w,h,t){
    const {box,r,line}=a;
    box(x,y,w,h,t.night?orange:water,ink,cream);
    r(x+2,y+3,w-4,h-6,t.night?amber:mist);
    for(let j=0;j<(w-17)/8;j++){
      line(x+2+8*j,y+21,x+13+8*j,y+5,'#fcffff66',2);
    }
    r(x+Math.floor(w*.5),y+1,2,h-2,ink);r(x+1,y+11,w-2,2,ink);
    box(x-2,y+h-2,w+4,5,brown,ink,sand);
  }
  function wall(a,x,y,w,h,body,point){
    a.box(x,y,w,h,body,ink,point);
    for(let j=0;j<(h-8)/6;j++)for(let i=0;i<(w-9)/12;i++){
      a.r(x+i*12+2+(j%2)*5,y+j*6+3,8,4,hash(i,j)%2?'#2517351d':'#fff7c51a');
    }
  }
  function sign(a,x,y,s,c=sea){
    const w=Math.round(s.length*4.6)+13;
    a.box(x-w/2,y,w,15,c,ink,orange);
    a.text(x,y+5,s,cream);
  }
  function front(a,k,x,t,index){
    const {r,e,box,line,f,text}=a,c=trim[k];
    if(k==='river'){
      r(x-60,80,120,44,water);
      for(let i=0;i<11;i++)r(x-57+i*10,81+hash(i,99)%33,10,1,dawn);
      for(const pos of [x-49,x+46]){
        r(pos,51,6,52,brown);e(pos+3,62,20,21,green);e(pos,53,19,21,leaf);
        for(let j=0;j<19;j++)r(pos-14+hash(j,1)%32,38+hash(j,2)%27,2,3,j%3?green:paper);
      }
      f([[x-20,71],[x+20,71],[x+33,124],[x-33,124]],walnut);
      for(let j=0;j<11;j++)r(x-20-j,72+5*j,41+2*j,4,sand);
      for(const side of [-1,1]){
        for(let i=0;i<4;i++)box(x+(20+4*i)*side-2,56+17*i,5,17,brown,ink,honey);
        line(x+19*side,56,x+32*side,106,brown,3);
      }
      sign(a,x,48,'BRIDGE',green);return;
    }
    const top=[41,29,45,37,40,32,42,30][index],facade=[sand,rose,blue,claret,green,cream,iris,blue][index];
    wall(a,x-54,top,108,119-top,facade,c);
    box(x-57,top-5,114,8,c,ink,orange);
    for(const s of [-1,1]){
      pane(a,x+33*s-13,top+26,26,74-top,t);
      if(k==='wash'){
        e(x+33*s,90,8,8,ink);e(x+33*s,90,6,6,aqua);r(x+33*s-3,87,2,3,cream);
      }
      if(k==='cinema')for(let i=0;i<7;i++)r(x+s*48,57+i*8,2,3,amber);
    }
    box(x-14,65,28,55,c,ink,dawn);
    pane(a,x-10,69,20,25,t);r(x+6,103,3,3,amber);
    box(x-17,116,34,6,brown,ink,sand);
    if(k==='signal'){
      for(const side of [-1,1])line(x,1,x+side*9,27,ink,2);
      for(let j=0;j<3;j++)r(x-6,11+j*6,14,1,indigo);
      r(x-2,3,6,4,coral);
    }
    if(k==='cinema'){
      box(x-45,25,90,27,ink,brown,orange);box(x-42,28,84,20,paper,ink,cream);
      text(x,33,'CINEMA',sienna,2);
      for(let i=0;i<15;i++)r(x-43+i*6,26,3,2,amber);
    }else{
      const title={wash:'WASH',signal:'RADIO',lockup:'UNIT 14',table:'TABLE',studio:'PHOTO',roof:'ROOF'}[k];
      sign(a,x,top+3,title,c);
      for(let j=0;j<12;j++){
        const u=x-54+j*9,cloth=j%2?c:paper;
        r(u,top+19,9,10,cloth);e(u+4,top+28,4,4,cloth);
      }
    }
    for(const s of [-1,1])a.stamp('pot',x+s*48,121);
  }
  const honey='#f2bc69';
  function bus(a,x,y,color=sea){
    const {r,box,e}=a;
    for(const dx of [-23,23]){
      e(x+dx,y-4,7,7,ink);e(x+dx,y-4,3,3,blue);r(x+dx-1,y-5,2,2,dawn);
    }
    box(x-41,y-37,81,31,color,ink,dawn);box(x-36,y-41,68,6,color,ink,dawn);
    r(x-40,y-17,79,3,amber);
    for(let j=0;j<7;j++){
      const u=x-37+j*9;
      box(u,y-33,9,13,blue,ink,mist);
      if(FarmRow.entry(FarmRow.keys[j]).piece)r(u+2,y-30,5,8,amber);
    }
    box(x+27,y-33,10,26,blue,ink,mist);r(x+31,y-32,1,22,ink);
    r(x+38,y-14,3,3,cream);r(x-40,y-15,2,3,coral);
  }
  function bench(a,x,y){
    for(let i=0;i<3;i++)a.box(x-30,y-26+i*6,60,7,brown,ink,sand);
    a.box(x-33,y-10,66,6,walnut,ink,orange);
    for(const side of [-1,1])a.r(x+side*27,y-24,3,24,ink);
  }
  function square(a,t,{centers,order}){
    const {r,e,w,h,box,line,f}=a;
    skyline(a,78,t);
    r(0,78,w,48,green);
    r(0,126,w,h-126,t.night?indigo:taupe);
    for(let y=124;y<h;y+=12)for(let x=0;x<w+22;x+=22){
      r(x-y/12%2*10,y,21,11,t.night?hash(x,y)%3?blue:'#3f5270':hash(x,y)%2?sand:'#d19b75');
      if(hash(y,x)%4===0)r(x+3,y+2,7,1,'#ffffff26');
    }
    for(let j=0;j<4;j++)r(0,171+j*6,w,2,j%2?ink:t.night?mist:paper);
    for(let i=0;i<w;i+=11)r(i,175,4,9,'#48304269');
    order.forEach((k,i)=>{
      const x=centers[i];
      front(a,k,x,t,i);
      if(i%2===0){
        box(x-25,179,50,31,brown,ink,amber);box(x-21,182,42,24,paper,ink,cream);
        for(let j=0;j<4;j++){
          r(x-17,186+j*4,6,3,colors[(i+j)%12]);r(x-9,187+j*4,13+hash(j,i)%14,1,ink);
        }
        for(const s of [-1,1])r(x+19*s,209,4,9,ink);
        sign(a,x,168,'WHO IS HERE',indigo);
      }else if(i===1)bus(a,x,220);
      else if(window.FarmMaterials?.prop('bench',x,214,{block:'seat-'+i,target:'seat-'+i,w:66,h:26,label:'Bench'})!==false)bench(a,x,214);
      if(t.night)f([[x-12,116],[x+12,116],[x+41,183],[x-40,183]],'#ffd56023');
      const u=x+58;
      r(u,84,2,53,ink);
      box(u-4,80,10,14,orange,ink,cream);r(u-2,83,6,8,cream);
      if(t.night)e(u,88,11,11,'#ffe3893c');
      line(x-57,79,x,93,ink);line(x,93,x+59,79,ink);
      for(let j=0;j<9;j++){
        const x0=x+(j-4)*12,y=95-Math.abs(j-4)*3;
        r(x0,y-2,1,5,ink);e(x0,y+3,2,3,j%2?coral:honey);
      }
    });
    r(101,h-15,58,15,ink);sign(a,130,242,'MAIN ST',sea);
    for(let j=0;j<30;j++){
      const x=237+j*25;box(x,h-20,24,20,green,ink,leaf);
      for(let i=0;i<4;i++)e(x+2+5*i,h-17+hash(i,j)%6,2,2,i%2?pink:cream);
    }
  }
  function indoors(a,k,t){
    const {w,h,box,r,e,line}=a,c=trim[k];
    wall(a,0,0,w,95,c,ink);
    r(0,92,w,8,ink);r(0,92,w,2,orange);
    for(let j=0;j<19;j++)for(let i=0;i<7;i++){
      const x=i*67-(j%2)*34,y=100+j*9;
      r(x,y,67,9,brown);r(x,y,66,8,hash(i,j)%2?copper:taupe);
      r(x,y,66,1,'#ffef9c3a');r(x+6+hash(i,j)%29,y+4,8+hash(i,j)%19,1,'#331c3628');
    }
    r(0,0,w,6,ink);r(0,0,6,h,ink);r(w-6,0,6,h,ink);
    pane(a,82,22,38,52,t);pane(a,234,22,38,52,t);
    for(const x of [89,257]){
      r(x,2,1,20,ink);e(x,22,11,5,ink);e(x,23,9,4,honey);r(x-3,26,6,3,cream);
    }
    box(100,125,154,95,ink,walnut);box(102,127,150,91,c,paper);box(109,133,136,78,c,amber);
    for(const offset of [-5,5])for(let j=0;j<8;j++){
      const u=120+16*j;
      r(u,172+offset*7,5,2,cream);r(u+2,170+offset*7,1,6,cream);
    }
    for(let i=1;i<4;i++){
      const wx=11*i,wy=8*i;
      for(const s of [-1,1]){
        line(177,173-wy,177+s*wx,173,paper);
        line(177+s*wx,173,177,173+wy,paper);
      }
    }
  }
  function counter(a,x,y,c=walnut){
    a.e(x,y,43,4,'#2c143951');
    for(const s of [-1,1])a.box(x+s*35-2,y-19,5,20,brown,ink,sand);
    a.box(x-41,y-27,83,23,c,ink,sand);
    a.box(x-43,y-29,87,7,walnut,ink,orange);
  }
  function notes(a,x,y){
    for(let i=0;i<4;i++){
      const left=x-31+i*16,top=y-46+hash(i,x)%10;
      a.box(left,top,15,16,i%2?paper:cream,ink);
      for(let j=0;j<3;j++)a.r(left+3,top+3+j*3,7+(j%2)*3,1,blue);
      a.r(left+5,top+1,4,2,coral);
    }
  }
  function camera(a,x,y){
    a.box(x-14,y-19,28,18,blue,ink,mist);a.box(x-10,y-22,9,5,mist,ink,cream);
    a.e(x,y-10,8,8,ink);a.e(x,y-10,5,5,water);a.r(x+1,y-14,2,2,dawn);a.r(x+8,y-16,3,2,coral);
  }
  function monitor(a,x,y,c){
    a.box(x-30,y-56,61,51,c,ink,dawn);
    a.box(x-25,y-51,50,37,indigo,ink);a.r(x+20,y-11,4,2,leaf);
    a.box(x-24,y-5,48,6,blue,ink,mist);
  }
  function cups(a,x,y,n){
    for(let i=0;i<n;i++){
      const u=x-(n-1)*7+i*14,v=y-i%2*3;
      a.e(u,v,6,2,ink);a.box(u-5,v-9,10,10,i%2?aqua:paper,ink);
      a.r(u-4,v-8,8,2,walnut);a.e(u+5,v-4,2,2,cream);a.r(u+5,v-5,1,2,brown);
    }
  }
  function prop(a,k,i,x,y){
    const {r,e,box,line,f}=a,c=trim[k];
    if(i>=3&&k==='roof'){
      if(i===3){
        if(window.FarmMaterials?.prop('bench',x,y,{block:'seats',target:'seats',w:66,h:26,label:'Roof bench'})!==false)bench(a,x,y);
      }else a.stamp('planter',x,y);
      return;
    }
    if(k==='river'){
      if(i===0||i===2){
        box(x-3,y-64,6,64,walnut,ink,orange);
        for(let j=0;j<3;j++)sign(a,x+(j%2?4:-4),y-61+18*j,(i===2?['WORD','MOON','TREE']:['EAST','WEST','HOME'])[j],j%2?sea:brown);
      }else if(i===1){
        e(x,y-40,21,21,cream);e(x+9,y-48,18,18,blue);
        for(let j=0;j<4;j++)r(x-22+j*4,y-12+j*3,42-j*8,1,dawn);
      }else if(i===3){
        counter(a,x,y);e(x,y-32,21,9,coral);e(x,y-37,22,6,cream);e(x,y-37,18,4,orange);
        line(x,y-38,x+16,y-56,brown,2);line(x+3,y-38,x+21,y-56,brown,2);
      }else if(window.FarmMaterials?.prop('bench',x,y,{block:'waves',w:66,h:26,label:'Riverside bench'})!==false)bench(a,x,y);
      return;
    }
    counter(a,x,y,c);
    if(i>2){
      if(k==='wash'&&i===4){
        e(x,y-29,15,4,green);e(x,y-33,10,7,leaf);e(x+13,y-33,5,4,green);r(x+14,y-35,2,1,ink);
        for(const s of [-1,1])r(x+s*7,y-30,3,3,green);
      }else if(k==='wash'){
        e(x,y-39,16,14,orange);e(x,y-39,9,12,coral);r(x-2,y-55,6,5,green);box(x-11,y-43,23,10,ink);a.text(x,y-41,'05 00',amber);
      }else if(k==='cinema'&&i===3){
        box(x-24,y-48,48,18,water,ink,dawn);
        for(let j=-19;j<20;j+=6)r(x+j,y-46,2,14,mist);
        for(const s of [-1,1])e(x+15*s,y-28,4,4,ink);
      }else if(k==='table'&&i===3)cups(a,x,y-28,5);
      else if(k==='studio'&&i===3){
        for(let j=-2;j<=2;j++){box(x+j*13-6,y-48,12,21,indigo,ink,blue);r(x+j*13-3,y-43,5,4,leaf);}
      }else if(k==='studio'||k==='cinema')camera(a,x,y-26);
      else if(k==='signal'){
        for(let j=0;j<4;j++)box(x-27+j*14,y-45,12,17,j===i-3?orange:cream,ink);
        line(x-29,y-45,x+28,y-45,ink,2);
      }else if(k==='lockup'&&i===4){
        for(const s of [-1,1]){r(x+20*s,y-47,4,21,ink);box(x+20*s-4,y-49,12,6,sand,ink);}
      }else notes(a,x,y);
      return;
    }
    if(k==='wash'){
      if(i===0){
        for(let j=0;j<4;j++){
          const u=x-24+j*16,h=13+hash(x,j)%12;
          box(u-7,y-30-h,14,h,colors[1+j*2],ink,dawn);e(u,y-30-h,7,3,ink);e(u,y-30-h,5,2,colors[1+j*2]);
          r(u-3,y-31-h,2,6,cream);
        }
        a.text(x,y-17,'WET PAINT',cream);
      }else if(i===1){
        box(x-35,y-89,71,55,brown,ink,sand);
        for(let j=0;j<3;j++)notes(a,x,y-40+j*15);
      }else{
        box(x-25,y-64,52,34,blue,ink,dawn);r(x-20,y-56,42,20,ink);
        e(x+26,y-55,12,12,ink);e(x+26,y-55,8,8,orange);e(x+26,y-55,3,3,brown);
        r(x-15,y-44,30,15,cream);r(x-11,y-42,15,2,brown);r(x-11,y-38,21,2,brown);
      }
    }else if(k==='signal'){
      if(i===0){
        e(x,y-29,19,3,ink);r(x-1,y-58,3,30,ink);
        box(x-9,y-78,18,27,mist,ink,cream);
        for(let j=0;j<5;j++)r(x-7,y-74+j*4,14,2,blue);
        e(x+22,y-57,12,12,ink);e(x+22,y-57,9,9,blue);
      }else if(i===1){
        sign(a,x,y-86,'ON AIR',sienna);monitor(a,x,y-26,blue);
        for(let j=0;j<18;j++){const h=hash(j,9)%20;r(x-18+j*2,y-58-h/2,1,h,j%4?leaf:amber);}
      }else{
        box(x-36,y-74,72,47,blue,ink,dawn);
        for(const u of [x-17,x+17]){
          e(u,y-55,15,15,ink);e(u,y-55,11,11,mist);e(u,y-55,3,3,ink);
        }
        r(x-28,y-37,57,3,indigo);
      }
    }else if(k==='lockup'){
      if(i===0){
        e(x,y-52,13,16,ink);e(x,y-52,10,14,c);
        e(x,y-42,21,14,coral);box(x-11,y-58,21,5,orange,ink);f([[x+16,y-44],[x+29,y-52],[x+21,y-38]],orange);
      }else if(i===1){
        for(let j=0;j<3;j++)a.stamp('basket',x+20*(j-1),y-26-8*j);
      }else{
        box(x-32,y-64,64,34,mist,ink,dawn);
        for(let j=0;j<14;j++)r(x-27+j*4,y-47,1,j%4?8:14,ink);
        line(x-25,y-34,x+32,y-66,sun,3);
      }
    }else if(k==='cinema'){
      if(i===0){
        e(x,y-34,23,8,walnut);e(x,y-40,24,7,honey);e(x,y-40,21,5,claret);
        for(let j=-3;j<=3;j++)r(x+j*5,y-44,2,9,sun);r(x-20,y-41,40,2,sun);
      }else if(i===1){
        box(x-30,y-82,61,55,ink,walnut,honey);box(x-27,y-77,55,42,paper);
        for(const s of [-1,1])e(x+s*10,y-58,10,10,walnut);
        r(x-15,y-50,30,9,walnut);r(x+12,y-47,10,5,walnut);
      }else{books(a,x-30,y-31,15,20);notes(a,x,y-15);}
    }else if(k==='table'){
      if(i===0){
        e(x,y-43,30,14,ink);e(x,y-49,30,12,mist);e(x,y-49,12,5,indigo);
        for(let j=0;j<16;j++)r(x+19*Math.cos(j*.392),y-49+8*Math.sin(j*.392),3,2,ink);
      }else if(i===1){
        box(x-39,y-85,79,55,sea,ink,honey);a.text(x,y-74,'WHO SAW',cream,2);a.text(x,y-55,'WHAT?',cream,2);
      }else notes(a,x,y-14);
    }else if(k==='studio'){
      if(i===0){
        monitor(a,x,y-27,blue);
        for(let j=0;j<28;j++)r(x-22+hash(17,j)%42,y-72+hash(8,j)%30,2,2,j%2?coral:leaf);
      }else if(i===1)camera(a,x,y-29);
      else{
        box(x-29,y-83,58,54,ink,ink,orange);
        for(let j=0;j<2;j++)pane(a,x-26+j*27,y-80,25,43,{night:!!j});
      }
    }else if(k==='roof'){
      if(i===0){
        r(x,y-69,2,41,brown);
        for(let j=0;j<4;j++){const u=j*Math.PI/2;f([[x,y-66],[x+17*Math.cos(u),y-66+17*Math.sin(u)],[x+15*Math.cos(u+.8),y-66+15*Math.sin(u+.8)]],colors[j+1]);}
      }else if(i===1)bus(a,x,y-27);
      else{r(x-1,y-55,4,29,ink);line(x-12,y-48,x+16,y-71,blue,9);line(x+14,y-72,x+20,y-66,ink,3);}
    }
  }


  function room(c,k,t,dims){
    const a=FarmPlacesArt.kit(c),{w,h,r,box}=a;
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(k==='square'){
      square(a,t,dims);
      sign(a,952,151,'TRAM',sea);
      a.line(946,171,961,171,cream,2);a.line(956,166,961,171,cream,2);a.line(961,171,956,176,cream,2);
    }
    else{
      if(k==='river'||k==='roof'){
        skyline(a,75,t);r(0,75,w,36,k==='river'?water:indigo);
        r(0,110,w,h-110,brown);
        for(let y=110;y<h;y+=12)r(0,y,w,11,t.night?blue:taupe);
        for(let j=0;j<15;j++)r(12+24*j,90,4,24,ink);
        box(0,88,w,6,brown,ink,sand);
        if(k==='roof')for(let i=0;i<11;i++)r(19+i*31,155,26,3,amber);
      }else indoors(a,k,t);
      dims.fixtures.forEach(([x,y],i)=>prop(a,k,i,x,y));
      r(152,h-14,50,14,ink);sign(a,177,241,'STATION',sea);
    }
    return (d,p,clock)=>{
      d.drawImage(c,0,0);
      if(still)return;
      if(k==='square'){
        const x=Math.round(clock*92%(w+155))-95;
        for(let j=0;j<15;j++)p.rect(x-j*5,177+(j%2)*4,4,2,'#ffedad40');
        p.ellipse(194,208,4,2,Math.floor(clock)%2?cream:orange);
      }
      if(k==='river'||k==='roof'){
        for(let i=0;i<18;i++)p.rect((i*102+clock*8)%w,78+hash(i,68)%13,7,1,'#fffdd04a');
      }
      if(k==='signal')p.rect(155,44,Math.round(21+19*Math.sin(clock*6)),2,coral);
      if(k==='lockup'||k==='table')for(let i=0;i<9;i++)p.rect((k==='lockup'?57:50)+2*Math.sin(i*.4+clock*2),(k==='lockup'?43:178)-i*2,2,2,'#fff5ca6e');
      if(k==='cinema')p.rect(152,37,51,30,'#fff5ca0c');
    };
  }
  function notesInAir(r,x,y,t){
    for(let i=0;i<2;i++){
      const beat=(t+i*1.8)%4.4;
      if(beat>2.6)continue;
      const u=Math.round(x+3*Math.sin(beat*2+i)),v=Math.round(y-5*beat);
      const color=i?pink:amber;
      r(u-1,v-1,5,4,ink);r(u+1,v-6,3,6,ink);r(u+3,v-6,3,4,ink);
      r(u,v,3,2,color);r(u+2,v-5,1,6,color);r(u+3,v-5,2,2,color);
      r(u,v,1,1,cream);
    }
  }
  // Use the real actor for the tune. If the walking path is blocked she
  // can turn round as usual and the notes stay beside her.
  function moonwalk(map){
    const paint=map.paint,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let singer;
    map.stepActor=a=>{
      if(a.person.stationRow!=='sakura')return false;
      singer=a;
      if(a.y<112&&a.rest>0){
        if(!a.watchingMoon)a.rest+=2.4;
        a.watchingMoon=true;a.face='up';
      }else a.watchingMoon=false;
      return false;
    };
    map.paint=(d,p,t,...rest)=>{
      paint(d,p,t,...rest);
      if(!singer)return;
      const {x,y,face}=singer;
      notesInAir(p.rect,x+(face==='left'?-16:12),y-18,still?0:t);
    };
  }
  // Close view of the same walk. Keep the sky and its broken reflection
  // stationary while the shoes and the little music notes have their own beat.
  function lilac(a,n,sprite){
    const {r,e,d,box}=a;
    r(0,0,176,87,night);
    for(const [y,c] of [[8,'#2d3058'],[18,'#3a426b'],[26,'#514f7d'],[32,'#9b6d87']])r(0,y,176,39-y,c);
    stars(a,29,176,32);
    for(const [radius,color] of [[17,'#ffe0ac12'],[13,'#ffe0ac22'],[10,cream]])e(132,17,radius,radius,color);
    e(128,13,9,9,'#303760');
    for(let j=0;j<24;j++){
      const x=j*8,h=4+hash(20,j)%11;
      r(x,45-h,8,h,night);
      if(j%3)r(x+2,47-h,2,2,j%4?orange:cream);
    }
    r(0,44,176,20,'#264460');
    for(let j=0;j<8;j++){
      r(125+Math.sin(j+n*.15)*5,45+j*2,16-j,1,j%2?amber:dawn);
      for(let k=0;k<3;k++)r((j*19+k*47+n*.4)%176,46+j*2,8,1,'#90bcca65');
    }
    r(0,64,176,23,ink);
    for(let i=0;i<5;i++)r(0,65+i*5,176,4,i%2?walnut:brown);
    for(let j=0;j<6;j++)box(8+32*j,53,5,15,brown,ink,sand);
    box(0,52,176,4,walnut,ink,honey);
    for(const x of [9,165]){
      r(x,28,3,35,ink);box(x-3,22,9,12,orange,ink,cream);
      r(x-4,21,11,2,ink);r(x-1,25,5,6,cream);e(x+1,28,14,14,'#ffd87922');
    }
    const t=(n+16)%184,side=t<64?'right':t<92?'up':t<156?'left':'up';
    const x=42+Math.min(t,64,Math.max(0,156-t)),pose=side==='up'?0:1+Math.floor(t/3)%4;
    e(x,77,10,2,ink);
    d.drawImage(sprite.frame(side,pose),x-12,46);
    notesInAir(r,x+(side==='left'?-15:10),55,n*.1);
  }
  return {room,skyline,sign,bus,bench,monitor,camera,books,cups,colors,moonwalk,lilac};
})();
