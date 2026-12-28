// Miniature campus postcards. All four office portraits are still paintings,
// shared by the frame above each desk and the corresponding dialogue.
'use strict';
window.FarmCampusNorthArt=(()=>{
  const ink='#38293c',wood='#793b33',oak='#ba6438',gold='#ffc659',cream='#ffedbf',
    snow='#f3ffff',pine='#1a544d',teal='#297e78',leaf='#6ba74e',navy='#303857',
    slate='#627995',sky='#83c8de',ice='#b4e5eb',red='#cb4846',sand='#d6aa78';
  const noise=(i,j)=>FarmArt.noise(i,j);
  function portrait(key){
    if(!['jeff','rick','vicky','eric'].includes(key))return null;
    const c=Object.assign(document.createElement('canvas'),{width:40,height:40});
    const {r,e,f,line,box}=FarmPlacesArt.kit(c);
    const jeff=key==='jeff',rick=key==='rick',vicky=key==='vicky',eric=key==='eric';
    const shirt=jeff?'#6c9fd3':rick?'#38354b':vicky?'#145571':'#a9c9ee';
    const skin='#edab82',sun='#ffce9d',shade='#c77e65',hair='#442c31';
    r(0,0,40,40,vicky||eric?'#b6c7ae':'#e2c173');
    for(let i=0;i<24;i++)r(noise(i,6)%40,noise(i,7)%40,2,1,'#fff7c244');
    if(vicky){
      e(19,18,12,16,ink);e(20,19,12,16,hair);
      for(let i=0;i<4;i++)e(9+i*7,26,5,7,i%2?ink:hair);
    }
    e(20,40,17,11,ink);e(20,40,16,10,shirt);
    box(15,24,11,9,shade,wood);r(16,25,9,6,skin);
    if(eric){
      for(let i=7;i<35;i+=3)r(i,34,1,6,snow);
      for(const x of [11,29])f([[x,29],[20,33],[x,38]],snow);
      f([[20,32],[23,40],[17,40]],navy);r(18,32,5,2,navy);
    }else if(vicky){
      for(let i=5;i<36;i+=4){r(i,37,2,2,ice);r(i+2,36,2,1,cream);}
      for(let i=0;i<3;i++)line(12,30+i,19,33+i,teal);
      line(19,35,27,30,sky);
    }else for(const x of [11,29])f([[x,29],[20,33],[x,36]],rick?navy:sky);
    for(const x of [10,30]){e(x,19,2,3,wood);e(x,19,1,2,skin);}
    e(20,16,10,13,wood);e(20,16,9,12,shade);e(19,15,8,11,skin);e(18,14,7,9,sun);
    if(vicky){
      e(14,9,7,6,hair);e(24,8,6,5,hair);
      f([[20,8],[11,13],[10,26],[16,27],[25,26],[28,14]],skin);
      f([[20,8],[12,13],[12,20],[23,21],[25,14]],sun);
      for(let i=0;i<3;i++)line(17+i,5,9,13+i,'#7a5041');
      line(23,5,29,14,'#956450');
      for(const x of [9,30]){e(x,18,2,7,hair);line(x,20,x-2,29,hair,2);}
    }else{
      const side=jeff?'#ded9ce':rick?'#955b43':'#90716a';
      for(const x of [10,28])r(x,11,3,5,side);
      if(eric||rick)line(15,6,22,5,'#ffe2b6');
    }
    if(jeff||rick){
      e(20,24,9,6,jeff?'#cdc8bb':'#b37a57');
      e(19,24,7,4,jeff?snow:'#e4b68c');
      if(jeff){
        f([[11,22],[29,21],[27,30],[20,38],[13,31]],'#d7d3c4');
        f([[12,23],[27,23],[24,30],[20,36],[14,29]],snow);
        for(let x=14;x<27;x+=3)r(x,26,1,(x%4)+2,'#e4e7de');
      }
    }
    for(const x of [15,24]){
      r(x-2,13,5,1,jeff?slate:hair);r(x-1,16,4,2,cream);
      r(x,16,2,3,vicky?navy:ink);r(x,16,1,1,snow);
      if(!vicky){
        const rim=rick?'#3c4578':jeff?slate:navy;
        r(x-3,14,8,1,rim);r(x-3,15,1,4,rim);r(x+4,15,1,4,rim);
        r(x-2,19,6,1,rim);r(19,15,2,1,rim);
      }
    }
    r(19,19,1,2,shade);r(20,21,2,1,shade);
    r(17,24,6,1,vicky?red:wood);r(23,23,1,1,wood);
    if(rick||jeff){r(16,23,1,1,wood);r(18,24,4,1,snow);r(18,25,4,1,wood);}
    if(jeff){
      box(11,1,19,8,'#d8b48b',wood,cream);r(12,6,17,2,slate);
      e(20,9,15,2,wood);e(20,8,15,2,cream);r(8,9,25,1,sand);
    }
    return c;
  }
  function tree(a,x,y,climate){
    const {r,e}=a,{frost,fall}=climate;
    e(x,y,14,4,'#31446a49');r(x-3,y-27,7,26,wood);r(x-2,y-21,2,18,oak);
    for(const [dx,dy,size] of [[-8,-18,10],[8,-18,10],[0,-30,13],[-6,-27,9],[5,-24,10]]){
      const u=x+dx,v=y+dy;
      e(u,v,size,size,pine);e(u,v-2,size-1,size-2,fall?red:frost?teal:leaf);
      e(u-2,v-5,size-3,size-5,frost?snow:fall?gold:'#a4cf58');
    }
  }
  function outside(a,c,mountains){
    const {r,e,f,w,h,horizon,box}=a;
    horizon(80,c.dark);
    if(mountains){
      for(let i=0;i<3;i++){
        const peaks=[[0,96]];
        for(let x=0;x<=w+8;x+=8)peaks.push([x,40+i*12+Math.round(8*Math.sin(x/33+i*2))-noise(x,i)%7]);
        peaks.push([w,96]);f(peaks,[slate,'#568686',c.fall?'#b76645':pine][i]);
      }
    }else{
      for(let x=-6;x<w;x+=18){
        const y=27+noise(x,3)%42;
        box(x,y,19,86-y,slate,navy,ice);
        for(let u=x+3;u<x+18;u+=5)for(let v=y+6;v<80;v+=6)r(u,v,3,3,c.dark?gold:sky);
      }
    }
    r(0,83,w,h-83,c.frost?'#d1e8f1':c.fall?'#b1b057':'#86bb59');
    for(let i=0;i<650;i++){
      const x=noise(i,1)%w,y=85+noise(i,2)%(h-85);
      e(x,y,1+i%4,1,c.frost?(i%2?snow:'#a9c9df'):c.fall?(i%2?gold:oak):i%2?'#a6c955':leaf);
    }
    for(let x=0;x<w+20;x+=23)tree(a,x,112+noise(x,4)%14,c);
    const pavement=c.frost?'#a7b6c5':'#cd966a';
    for(const [x,y,b,d] of [[0,150,w,38],[w/2-17,115,34,h]]){
      box(x,y,b,d,pavement,slate,c.frost?snow:cream);
      for(let j=y+3;j<Math.min(h,y+d-8);j+=9)
        for(let i=x+2;i<x+b-6;i+=8)r(i,j,7,8,c.frost?'#bdcad3':'#e8b77c');
    }
  }
  function building(a,x,label,c,kind){
    const {r,e,f,box,sign}=a,brick=kind==='college',cab=kind==='cab',hall=kind==='hall';
    const wall=brick?'#a64e40':hall?'#75bcce':'#d1b384',w=brick?134:178,left=x-w/2,y=brick?63:48;
    e(x,127,w/2+4,9,'#36335250');box(left,y,w,126-y,wall,wood,cream);
    for(let i=y+4;i<125;i+=5)r(left+1,i,w-2,1,brick?'#883b36':sand);
    for(let row=y+7;row<114;row+=19){
      for(let col=left+6;col<left+w-10;col+=14){
        box(col,row,cab?14:10,14,c.dark?gold:navy,ink);
        r(col+1,row+1,cab?12:8,5,c.dark?cream:sky);r(col+2,row+2,1,8,ice);
        if(!cab)r(col-1,row+13,12,2,cream);
      }
      if(cab)r(left+1,row+14,w-2,4,cream);
    }
    box(left-4,y-4,w+8,7,cab?slate:wood,ink,c.frost?snow:gold);
    if(brick){
      f([[left-4,y-4],[x-38,42],[x+38,42],[left+w+4,y-4]],navy);
      for(let i=0;i<3;i++)r(x-36-i*10,44+i*5,72+i*20,2,slate);
      if(c.frost)r(x-39,41,78,4,snow);
    }
    if(hall){
      f([[x-63,90],[x,9],[x+64,90]],navy);
      f([[x-59,89],[x,14],[x+60,89]],sky);
      f([[x,14],[x,89],[x+60,89]],teal);
      for(let i=0;i<8;i++){
        const m=i*7;a.line(x-m,15+i*9,x+m,15+i*9,cream);
        a.line(x,15,x-57+i*16,89,slate);
      }
    }
    if(kind==='dome'){
      box(x-22,31,44,46,sand,wood);e(x,34,23,20,pine);e(x-2,31,19,17,teal);
      r(x-1,6,3,11,wood);r(x-1,5,8,4,red);
      for(let k=-2;k<=2;k++)r(x+k*8-2,48,5,15,cream);
      f([[x-54,80],[x,58],[x+55,80]],wood);f([[x-49,78],[x,60],[x+50,78]],cream);
      for(let i=-3;i<=3;i++)box(x+i*15-4,80,8,44,cream,wood,snow);
    }
    box(x-21,89,42,36,cream,wood,snow);
    box(x-17,95,34,31,teal,ink);
    for(const u of [x-14,x+2]){box(u,97,13,26,sky,navy,ice);r(u+2,110,9,12,teal);r(u+2,107,2,4,cream);}
    sign(x,83,label,brick?navy:pine);
    for(let j=0;j<3;j++)box(x-23-j*3,123+j*4,46+j*6,5,slate,navy,c.frost?snow:cream);
  }
  function weather(p,t,c,w,h){
    if(c.dark)p.rect(0,0,w,h,'#27235a49');
    if(!c.wet&&!c.fall)return;
    for(let i=0;i<(c.wet?64:14);i++){
      const drift=c.ice?8:c.wet?39:14,rate=c.ice?17:c.wet?106:23;
      const u=(noise(i,8)%w+t*drift)%w,v=(noise(i,4)%h+t*rate)%h;
      p.rect(u,v,c.wet?1:3,c.wet&&!c.ice?6:2,c.ice?snow:c.wet?'#b6e0eea6':gold);
    }
  }
  function shelf(a,x,y,n=12){
    a.box(x-2,y-53,n*4+5,55,wood,ink,gold);
    for(let j=0;j<3;j++){a.books(x,y-j*16-3,n);a.r(x-1,y-j*16-3,n*4+2,2,oak);}
  }
  function station(a,x,y){
    const {e,box,r,text}=a;
    e(x,y,35,4,'#23284c55');box(x-30,y-40,60,40,navy,ink,sky);
    for(let i=0;i<7;i++)r(x-20-i,y-22+i*3,40+i*2,2,i%2?slate:sky);
    box(x-34,y-47,68,19,'#24558a',navy,sky);text(x,y-43,'LRT',snow,2);
    for(let i=0;i<5;i++)r(x+20+i,y-42+i,9-2*i,1,cream);
  }
  function ride(a,n,river,back,c){
    const {r,e,box,line}=a;
    const offset=(back?-1:1)*n;
    r(0,0,164,58,river?c.dark?navy:sky:ink);
    for(let i=-1;i<11;i++){
      const x=18*i-(offset%18),y=7+noise(i,7)%16;
      if(river){
        box(x,y,18,33-y,slate,navy);
        for(let u=3;u<17;u+=5)for(let j=y+4;j<30;j+=6)r(x+u,j,2,3,c.dark?gold:ice);
        e(x,29,12,6,c.frost?snow:pine);
      }else{
        r(x,12,1,34,navy);r(x,16,12,2,cream);r(x,18,12,2,sky);
      }
    }
    r(0,34,164,23,river?(c.frost?ice:teal):slate);
    for(let i=0;i<14;i++)r((noise(i,2)%164+164-offset*2%164)%164,36+i%5*3,12,1,river?sky:navy);
    for(let i=-1;i<6;i++){
      const x=i*40-offset*5%40;
      line(x,47,x+20,33,navy,2);line(x+20,33,x+40,47,navy,2);
      r(x,0,4,47,navy);r(x+1,0,1,47,slate);
    }
    for(const x of [0,77,157])box(x,0,7,58,sand,wood,cream);
    box(0,47,164,11,navy,ink,ice);box(0,0,164,5,slate,navy,sky);
    for(const x of [23,112])box(x,50,28,9,red,ink,sand);
  }
  // Four pocket games, each on the same 164 x 66 card as the LRT window.
  function picture(root,paint){
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.box(0,0,a.w,a.h,navy,ink,slate);paint(a);
  }
  function book(a,x,y){
    a.box(x-15,y-17,30,18,oak,wood,gold);
    for(const dx of [-13,1]){
      a.box(x+dx,y-18,13,17,cream,wood,snow);
      for(let i=0;i<4;i++)a.r(x+dx+2,y-15+i*3,i===3?5:9,1,i===0?red:slate);
    }
  }
  function pottery(root,step,answer,done){
    picture(root,({r,e,box,line,text})=>{
      for(let i=0;i<95;i++)r(2+noise(i,2)%157,2+noise(i,3)%62,2,1,slate);
      // Pieces in the right column each have two painted bands. Follow
      // the colours, or just follow the heights, across the broken seam.
      function piece(x,y,left,variant,whole=false){
        const u=left?x-32:x;
        box(u,y,33,24,wood,ink,cream);
        r(u+1,y+2,31,19,'#e5a364');
        for(let k=0;k<2;k++){
          const v=y+4+9*k+((variant+k)%3)*2;
          r(u+1,v,31,3,k?teal:navy);
          for(let j=0;j<6;j++)r(u+3+j*5,v,2,1,cream);
        }
        if(!whole)for(let j=0;j<23;j++){
          const cut=Math.floor(j/4)%2?3:1;
          r(left?x-cut+1:x,y+j,cut,1,navy);
          r(left?x-cut:x+cut,y+j,1,1,ink);
        }
      }
      if(done){
        e(82,50,44,6,ink);piece(82,23,true,step,true);piece(82,23,false,step,true);
        box(47,18,70,6,oak,ink,cream);box(52,46,60,6,oak,ink,gold);
        e(82,18,34,3,cream);e(82,18,31,2,wood);text(82,56,'BOTH LINES MEET',gold);
      }else{
        piece(55,20,true,step);text(38,49,'BOOK',cream);
        for(const i of [0,1]){
          const y=5+i*31;
          piece(94,y,false,i===answer?step:step+1);
          text(143,y+9,i?'B':'A',gold,2);
          line(58,31,91,y+10,slate);
        }
      }
    });
  }
  function ducks(root,beat,print,frozen){
    picture(root,a=>{
      const {r,e,f,line}=a;
      a.fade(0,35,[sky,ice,cream]);
      for(let j=0;j<3;j++){
        const p=[[0,35]];
        for(let x=0;x<=168;x+=4)p.push([x,11+j*5+Math.round(Math.sin(x/17+j)*6)-noise(x,j)%3]);
        p.push([164,35]);f(p,[slate,teal,pine][j]);
      }
      r(0,32,164,34,frozen?ice:'#4f9cbe');
      for(let i=0;i<35;i++)r(noise(i,2)%162,33+noise(i,3)%31,6,1,i%2?sky:snow);
      function duck(x,y,d){
        e(x,y+2,12,2,sky);e(x,y,9,4,wood);e(x,y-1,8,3,cream);
        e(x-d,y-2,4,2,sand);e(x+d*6,y-6,4,4,pine);
        r(x+d*6,y-7,1,1,cream);r(x+(d>0?9:-13),y-5,5,2,gold);
      }
      duck(82+beat*21,43,1);duck(82-beat*21,56,-1);
      for(const x of [63,101]){
        r(x,31,1,31,print?cream:gold);
        for(const y of [31,61])r(x===63?x:x-6,y,7,1,cream);
      }
      if(print)for(let j=0;j<3;j++){
        r(j,j,164-j*2,1,cream);r(j,65-j,164-j*2,1,cream);r(j,j,1,66-j*2,cream);r(163-j,j,1,66-j*2,cream);
      }
    });
  }
  function balance(root,left,right){
    picture(root,({r,e,box,f,line,text})=>{
      const slope=Math.sign(left-2*right);
      f([[68,57],[82,27],[96,57]],gold);r(7,57,150,2,oak);
      const at=x=>30+Math.round((82-x)*slope*.19);
      line(17,at(17),147,at(147),wood,3);line(17,at(17),147,at(147),cream);
      for(let i=-10;i<=10;i++)r(82+6*i,at(82+6*i),1,3,oak);
      for(const x of [82-6*left,82+6*right]){
        const y=at(x);
        for(let j=0;j<(x<82?1:2);j++)box(x-9,y-9-j*8,18,9,x<82?red:teal,ink,cream);
      }
      e(82,31,4,4,ink);e(82,31,2,2,sky);
      text(82,6,'GARWOOD',gold);
    });
  }
  function cycle(root,distance,goal,c){
    picture(root,({r,e,box,line,text,fade})=>{
      fade(0,40,[c.dark?navy:sky,c.dark?slate:ice]);
      for(let x=0;x<162;x+=10){
        const y=13+noise(x,2)%18;
        box(x,y,11,41-y,slate,navy,cream);
        for(let j=y+3;j<36;j+=5)r(x+3,j,5,2,c.dark?gold:sky);
      }
      r(0,38,164,28,c.frost?ice:teal);
      r(0,44,164,7,wood);r(0,44,164,2,cream);
      for(let i=0;i<6;i++){
        const u=i*30;
        r(u,41,2,26,ink);line(u,64,u+15,50,navy,2);line(u+15,50,u+30,64,navy,2);
      }
      const x=18+Math.round(124*Math.min(distance/goal,1));
      r(144,17,2,28,ink);r(146,18,14,8,red);r(146,18,14,2,cream);
      for(const u of [x-8,x+8]){e(u,38,6,6,ink);e(u,38,4,4,ice);r(u,38,2,2,navy);}
      line(x-8,38,x-1,38,gold,2);line(x-1,38,x+4,30,gold,2);
      line(x-8,38,x-3,30,gold,2);line(x-3,30,x+5,30,gold,2);
      line(x-3,30,x-1,38,gold,2);line(x+8,38,x+3,24,ink,2);
      r(x-6,28,6,2,ink);r(x+2,24,5,2,ink);
      box(3,2,71,11,navy);text(38,5,distance+' OF '+goal+' KM',cream);
    });
  }
  function termBoard(a,x,y,year){
    for(const dx of [-15,13])a.box(x+dx,y-28,4,29,wood,ink,oak);
    a.box(x-24,y-30,48,25,pine,wood,gold);
    a.box(x-20,y-27,40,16,cream,wood,snow);a.text(x,y-24,String(year),wood,2);
    for(const dx of [-17,16])a.r(x+dx,y-25,2,2,red);
  }
  return {pottery,ducks,balance,cycle,termBoard,book,portrait,tree,outside,building,weather,shelf,station,ride};
})();
