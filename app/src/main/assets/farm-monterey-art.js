/* Two views of Monterey Park. The San Gabriels sit behind both streets. */
'use strict';
window.FarmMontereyArt=(()=>{
  const ink='#34253c',navy='#254265',glass='#458eab',ice='#a5e7e1',ivory='#fff5d7',
    gold='#ffce56',red='#ba3d35',coral='#ef6944',wine='#76283c',brick='#b46847',
    ochre='#de9260',sand='#efc99c',pine='#234d49',green='#166556',jade='#489c76',
    leaf='#93ba50',lime='#d4df75',shade='#5034473f',n=FarmArt.noise;
  const shops=[
    [78,54,'麵包坊','BAKERY',wine,coral],
    [200,43,'茶屋','TEA HOUSE',green,jade],
    [322,55,'生鮮市場','FRESH MARKET',navy,glass]
  ];
  function foothills(a,t){
    const {w,r,e,f,line}=a;
    a.fade(0,133,t.night?['#1f2244','#393d72','#70557c','#ae7590']:['#5caadd','#89d3ed','#ace5ed','#ffdbb0']);
    e(96,20,11,11,t.night?ivory:'#fff1ad');
    if(t.night){
      e(92,17,10,10,'#1f2244');
      for(let j=0;j<65;j++)r(n(j,1)%w,n(j,2)%42,1,1,ivory);
    }else for(const x of [28,185,321,385]){
      const y=10+n(x,2)%15;
      e(x,y,24,2,ivory);e(x-6,y-3,11,5,ivory);e(x+5,y-1,10,4,ivory);
      r(x+7,y+4,23,1,'#fff8eca8');
    }
    for(let j=0;j<3;j++){
      const ridge=[[0,133]];
      for(let x=0;x<=w;x+=5){
        const y=43+j*17+Math.sin(.04*x+j*1.5)*9+Math.sin(.11*x+j)*3+n(x,j)%5;
        ridge.push([x,Math.round(y)]);
      }
      ridge.push([w,133]);
      f(ridge,(t.night?['#514e76','#393f62','#293758']:['#949bb7','#8a8491','#637d7d'])[j]);
    }
    for(let x=0;x<w;x+=9){
      const y=83+n(x,30)%15;
      r(x,y,10,133-y,t.night?navy:'#bba78f');r(x,y,9,2,t.night?glass:sand);
      r(x+1,y+4,4,3,t.night?gold:navy);e(x,125,15,19,pine);
    }
    for(const x of [12,138,262,388]){
      const v=23+n(x,50)%19,u=x+5;
      line(x-2,129,u-2,v,wine,5);line(x-1,129,u-1,v,brick,3);line(x-1,129,u-1,v,sand);
      for(let y=v+5;y<123;y+=6)r(u-2-(y-v)*.05,y,4,2,'#492c3d88');
      for(const side of [-1,1])for(const [dx,dy] of [[9,-11],[19,-5],[24,5],[17,13],[8,16]]){
        const m=u+side*dx,b=v+dy;
        f([[u,v],[u+side*dx*.53,v+dy*.4-6],[m,b],[u+side*dx*.48,v+dy*.5+1]],pine);
        line(u,v,u+side*dx*.53,v+dy*.4-5,t.night?green:jade);
        for(let i=3;i<8;i+=2)r(u+side*dx*i/8,v+dy*i/8-1,1,3,pine);
      }
    }
  }
  function plaza(a,t,campus){
    const {r,e,w,h}=a;
    r(0,132,w,h-132,campus?'#daa481':'#cb9c77');
    for(let y=132;y<h;y+=13)for(let x=-(y%26);x<w;x+=26){
      const v=n(x,y);
      r(x+1,y+1,25,12,(campus?['#e7c4a3','#e9c7a0','#eccda9']:['#e1b289','#edbf91','#eabe96'])[v%3]);
      r(x+2,y+1,24,1,'#ffefb86a');r(x+2+v%17,y+4+v%7,5,1,'#86594927');
    }
    if(campus){
      for(const y of [153,200]){
        r(0,y,w,6,brick);r(0,y,w,1,wine);r(0,y+1,w,1,sand);
        for(let x=0;x<w;x+=10)r(x,y,1,6,'#79353980');
      }
      for(const x of [0,300]){
        r(x,228,100,36,pine);r(x,230,100,34,leaf);
        for(let i=0;i<68;i++)e(x+n(i,8)%100,233+n(i,3)%33,3,1,i%2?jade:lime);
        for(let i=0;i<20;i++){
          const u=x+n(i,2)%100,v=237+n(i,4)%23;
          e(u,v,3,2,green);r(u-1,v-2,3,2,i%3?'#c084db':gold);
        }
      }
    }else{
      r(0,227,w,37,'#5f596f');r(0,227,w,2,ivory);r(0,229,w,3,ink);
      for(let x=7;x<w;x+=38)r(x,250,22,2,sand);
      for(let x=173;x<230;x+=10)r(x,235,6,29,'#d2cabb');
    }
    for(const x of [11,139,261,389]){
      e(x,133,16,4,shade);
      for(let i=0;i<14;i++){
        const u=x+n(i,x)%16-8,v=120+n(x,i)%11;
        e(u,v,4,4,pine);e(u-1,v-2,3,3,i%2?leaf:jade);r(u-2,v-4,3,2,i%3?gold:'#f180a0');
      }
      a.box(x-11,126,23,7,brick,wine,sand);r(x-12,126,25,2,ochre);
    }
    for(let i=0;i<60;i++){
      const x=n(i,9)%w,y=136+n(i,6)%88;
      if(Math.abs(x-200)<121&&y>152)continue;
      r(x,y,3,1,shade);r(x-1,y-1,2,1,i%2?'#ee9460':ivory);
    }
    const signs=campus?[[200,'GARVEY',0]]:[[145,'GRIFFITH',-1],[245,'ELAC',1]];
    for(const [x,label,side] of signs){
      e(x,225,31,3,shade);
      for(const q of [-19,18])a.box(x+q,217,4,9,brick,ink,sand);
      a.box(x-29,207,59,14,side===1?green:navy,ink,gold);
      a.text(x-4*side,212,label,ivory);
      if(!side)a.f([[x-5,221],[x+6,221],[x,226]],gold);
      else for(let j=0;j<5;j++)r(x+(25-j)*side,214-j,1,j*2+1,gold);
    }
  }
  function pane(a,t,x,y,w,h){
    const {r,box,line}=a;
    box(x,y,w,h,t.night?'#e18b48':glass,ink,t.night?gold:ice);
    r(x+1,y+h-6,w-2,5,t.night?gold:navy);
    for(let i=0;i<2;i++)line(x+2+i*4,y+9,x+8+i*4,y+3,'#fff8c875',2);
  }
  function store(a,t,shop){
    const {r,e,box,text}=a,[x,y,han,en,accent,light]=shop;
    const tea=x===200,bakery=x===78;
    r(x-54,129,112,6,shade);
    box(x-52,y,105,133-y,tea?'#e9af75':'#ffdda6',wine,ivory);
    r(x+46,y+1,6,131-y,ochre);
    if(tea){
      // Two sloping courses of terracotta tiles on the central parapet.
      for(let i=0;i<2;i++)for(let u=150-4*i;u<252+4*i;u+=5){
        r(u,35+i*5,5,6,wine);r(u,35+i*5,4,5,red);r(u,35+i*5,2,4,coral);r(u,35+i*5,1,2,sand);
      }
    }else{
      box(x-54,y-4,109,6,ochre,wine,ivory);
      box(x-34,y-10,69,7,sand,wine,ivory);
    }
    box(x-44,y+3,89,29,accent,ink,gold);
    FarmAsiaArt.sign(a,x,y+14,han,79,16,ivory);
    text(x,y+24,en,gold);
    for(const s of [-1,1])r(x+39*s,y+5,2,2,gold);
    const door=x+(tea?0:bakery?23:-22);
    for(const d of [-36,-17,2,21])pane(a,t,x+d-1,92,20,32);
    box(door-11,90,23,43,accent,ink,light);pane(a,t,door-8,97,17,24);
    r(door+5,114,2,6,gold);r(door-13,131,27,2,sand);
    if(tea){
      for(const u of [166,221]){
        box(u,98,13,27,green,ink,gold);
        for(let j=0;j<3;j++)for(let k=0;k<2;k++){
          r(u+2+5*k,101+8*j,4,5,j===k?gold:sand);
          r(u+2+5*k,100+8*j,4,1,wine);
        }
      }
      box(179,117,10,11,ivory,wine,gold);r(180,119,8,7,ochre);r(188,119,3,6,wine);r(188,120,2,4,ivory);
      r(173,128,21,4,brick);r(172,127,23,2,sand);
    }else if(bakery){
      box(33,101,52,31,'#f7c985',ink,ivory);
      for(let k=0;k<3;k++){
        const v=107+8*k;
        r(34,v+2,50,2,brick);r(35,v+2,48,1,ivory);
        for(let i=0;i<5;i++){
          const u=39+i*10;
          e(u,v,4,2,brick);e(u,v-1,4,2,ochre);
          e(u,v-2,3,1,k===1?gold:ivory);r(u-1,v-3,2,1,ivory);
        }
      }
      r(58,102,2,28,ivory);
    }else{
      for(const [u,v,c,hi] of [[314,116,red,coral],[342,116,jade,lime],[319,127,brick,gold],[347,127,pine,leaf],[274,127,green,lime]]){
        box(u-12,v-5,25,11,brick,wine,ochre);
        for(let i=0;i<8;i++){
          const px=u-8+(i%4)*5+(i<4?1:0),py=v-(i<4?8:5);
          e(px,py,3,3,c);e(px-1,py-1,2,2,hi);r(px-2,py-2,1,1,ivory);
        }
        r(u-12,v,25,2,sand);r(u-6,v+1,12,2,wine);
      }
    }
    // Awning, valance and their shadow over the display windows.
    r(x-49,96,99,5,shade);
    for(let i=-7;i<=7;i++){
      const u=x+7*i,c=(i%2?light:tea?accent:ivory);
      r(u-3,88,7,10,accent);r(u-3,88,6,8,c);r(u-2,96,4,2,c);
      r(u-3,88,6,1,tea?lime:ivory);r(u-3,93,6,1,shade);
    }
    if(tea){r(148,76,105,10,green);text(200,78,'GARVEY AVE',ivory);}
  }
  function college(a,t){
    const {r,e,f,box,text,line}=a;
    const concrete='#d6bda8',steel='#5a5980';
    // The museum's angled walls and the tall glazed wedge at its entry.
    f([[25,48],[120,39],[130,132],[25,132]],ink);
    f([[26,49],[118,40],[128,131],[26,131]],steel);
    f([[26,49],[91,43],[55,131],[26,131]],'#a57563');
    line(26,49,118,40,ivory);line(26,50,26,130,sand);
    for(let j=0;j<6;j++)line(28,55+12*j,83-5*j,50+12*j,'#744751');
    for(let i=0;i<6;i++){
      const y=113-11*i;
      box(56+11*i,y,12,132-y,glass,navy,ice);
      for(let v=y+11;v<130;v+=11)r(57+11*i,v,10,1,navy);
    }
    f([[47,131],[119,44],[109,43],[36,131]],concrete);
    line(47,131,119,44,ivory,2);
    box(33,61,68,23,'#2457a9',navy,ice);
    text(67,66,'VINCENT PRICE',ivory);text(67,75,'ART MUSEUM',ivory);
    for(let i=0;i<2;i++)pane(a,t,78+11*i,107,12,25);
    for(const [x,y,c] of [[34,102,coral],[43,108,gold],[53,104,ice]]){
      box(x,y,8,132-y,c);r(x+2,y+2,2,129-y,ivory);
    }
    // The quad is visible through the green entrance, behind the notices.
    box(149,66,103,67,concrete,wine,ivory);
    box(157,78,87,54,green,ink,jade);
    r(162,80,77,42,t.night?navy:ice);r(162,111,77,21,leaf);
    for(let x=166;x<238;x+=14){
      e(x,106,6,8,green);e(x+1,102,5,7,jade);
    }
    f([[195,110],[205,110],[232,132],[168,132]],sand);
    for(const x of [157,243]){
      box(x-6,54,13,79,ivory,wine,sand);r(x+2,55,4,77,concrete);
      box(x-8,124,17,9,green,ink,leaf);box(x-8,47,17,10,green,ink,ivory);
      r(x-1,39,3,9,navy);e(x,37,4,4,ink);e(x,37,3,3,t.night?gold:ivory);
    }
    box(147,56,107,24,green,ink,ivory);
    box(173,43,55,20,green,ink,ivory);
    r(174,58,53,9,green);text(200,50,'ELAC',ivory,2);text(200,69,'EAST LOS ANGELES COLLEGE',ivory);
    for(const x of [179,218])box(x,116,4,17,brick,ink,sand);
    box(175,96,51,28,brick,ink,sand);box(178,99,45,22,ochre,wine);
    box(171,92,59,9,green);text(200,94,'NOTICES',ivory);
    for(const [x,y,c] of [[180,103,ivory],[191,105,gold],[201,102,ice],[212,105,'#ffb0a5']]){
      r(x+1,y+1,9,13,wine);r(x,y,9,13,c);r(x+4,y,2,2,red);
      for(let j=0;j<3;j++)r(x+1,y+4+j*3,5+j%2,1,steel);
    }
    // Two storeys of brick with a projecting glass reading room.
    box(268,45,108,88,brick,wine,ochre);
    for(let y=48;y<130;y+=4)for(let x=269+(y%8);x<370;x+=9)r(x,y,8,3,n(x,y)%3?brick:'#c87d58');
    box(266,42,111,6,concrete,wine,ivory);
    for(let i=0;i<7;i++){
      pane(a,t,273+i*14,54,13,26);pane(a,t,273+i*14,96,13,32);
    }
    box(296,50,53,83,navy,ink,ice);
    for(let i=0;i<4;i++){
      pane(a,t,298+i*12,52,12,29);
      pane(a,t,298+i*12,98,12,34);
    }
    box(275,79,93,22,ivory,navy,concrete);text(321,83,'HELEN MILLER BAILEY',navy);
    text(321,91,'LIBRARY',green);
    for(const x of [276,351])for(let i=0;i<4;i++){
      r(x+4*i,118+i%3,3,8-i%3,[red,leaf,gold,coral][i]);r(x+4*i,121,3,1,ivory);
    }
    for(const x of [66,184,305])for(let j=0;j<3;j++)r(x-j*2,129+2*j,33+j*4,2,j%2?brick:concrete);
  }
  function map(id,t,w,h){
    const a=FarmPlacesArt.kit(Object.assign(document.createElement('canvas'),{width:w,height:h}));
    const campus=id==='losangeles-elac';
    function bake(){
      foothills(a,t);
      if(campus)college(a,t);else for(const shop of shops)store(a,t,shop);
      plaza(a,t,campus);
      if(t.night)a.r(0,0,w,h,'#23205c54');
    }
    bake();
    if(!campus&&document.fonts&&!document.fonts.check('16px "Ancestral Pixel"','麵')){
      document.fonts.load('16px "Ancestral Pixel"','麵').then(bake).catch(()=>{});
    }
    return (d,p,clock)=>{
      d.drawImage(a.d.canvas,0,0);
      const {rect:r,ellipse:e}=p;
      if(!campus){
        for(let i=0;i<3;i++){
          const j=Math.floor((clock*8+i*4)%13);
          e(184+Math.sin(j*.65)*2,115-j,1,2,'#fff8ddc0');
        }
        // A compact car passes just beyond the painted kerb.
        const x=Math.floor(clock*42%(w+206))-70;
        e(x+28,258,31,3,shade);
        r(x+9,239,33,10,ink);r(x+11,240,29,8,coral);
        for(const dx of [13,26])r(x+dx,241,11,6,t.night?gold:navy);
        r(x,247,55,10,ink);r(x+1,248,53,7,red);r(x+1,248,53,2,coral);
        r(x+51,249,4,3,ivory);r(x+4,253,45,1,sand);
        for(const u of [11,43]){e(x+u,256,5,5,ink);e(x+u,256,2,2,sand);}
      }
      if(!t.night)for(let i=0;i<3;i++){
        const x=Math.floor((clock*15+i*16)%(w+60))-25,y=19+4*Math.sin(clock+i)+i*2;
        const flap=Math.round(Math.sin(clock*7+i)*2);
        r(x,y,3,1,navy);r(x-2,y+flap,3,1,navy);r(x+2,y+flap,3,1,navy);
      }
    };
  }
  return {map};
})();
