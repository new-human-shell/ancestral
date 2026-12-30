/* Stand in the entrance, dining room, kitchen or garage and turn in place.
   The door to the loft is on the left on the way out to the garage. */
'use strict';
window.FarmWallsFoyer=(room,side,k)=>{
  if(!['foyer','music','kitchen','garage'].includes(room))return false;
  const {r,e,line,frame:f,door,win,hit,pic,text,christmas,night}=k;
  const dark='#241e30',ink='#472936',oak='#85442e',cedar='#ad623b',tan='#df9959',
    brass='#ebad47',gold='#ffe379',red='#ac2b38',berry='#dd404c',rose='#ed6282',
    ivory='#e6cfad',chalk='#fff6da',white='#fffcee',putty='#a48b7a',slate='#53627a',
    steel='#8797a3',silver='#c4cdd0',pine='#194839',moss='#467345',lime='#a6c457',
    blue='#264669',sea='#3b9490',aqua='#91ddd1',shadow='#3b24313d',gleam='#ffe6b845';
  const hues=[sea,tan,berry,blue,ivory,brass,slate];
  const round=Math.round;
  function trim(x,y,w,h,fill=ivory,border=putty){
    f(x,y,w,h,fill,border);r(x+1,y+1,w-2,1,chalk);r(x+1,y+2,1,h-3,gleam);
    r(x+2,y+h-3,w-3,2,shadow);
  }
  function panel(x,y,w,h){
    trim(x,y,w,h);f(x+3,y+3,w-6,h-6,'#f1dfc3','#c7ac90');r(x+4,y+h-4,w-8,1,chalk);
  }
  function knob(x,y){e(x,y,3,3,ink);e(x,y-1,2,2,brass);r(x-1,y-2,2,1,chalk);}
  function closet(x,w=47){
    trim(x,21,w,120);r(x+4,25,w-8,116,ivory);
    const a=Math.floor((w-12)/2);
    for(const u of [x+5,x+6+a])for(const [y,h] of [[27,25],[53,41],[95,40]])panel(u,y,a,h);
    knob(x+w-8,85);
  }
  function photo(x,y,w,h,i){
    r(x+2,y+2,w,h,shadow);const edge=[ink,cedar,brass,blue,putty][i%5];
    f(x,y,w,h,ivory,edge);f(x+2,y+2,w-4,h-4,[slate,sea,oak,blue][i%4],edge);
    for(let a=4;a<=w-5;a+=4){
      const v=y+h-5-(a+i)%Math.max(2,h-9);
      r(x+a-1,v+1,4,y+h-v-4,hues[(a+i)%7]);r(x+a-1,v-3,4,4,i%3?dark:oak);
      r(x+a,v-2,2,3,i%2?'#ffbe86':'#dd8c65');
    }
    r(x+1,y+1,w-2,1,gleam);r(x+3,y+3,1,h-7,gleam);
  }
  function fern(x,y){
    e(x,y-1,14,2,shadow);trim(x-9,y-18,19,17,sea,pine);r(x-11,y-19,23,4,pine);
    r(x-10,y-18,21,1,aqua);r(x-7,y-12,3,7,aqua);
    for(let j=-4;j<=4;j++){
      const u=x+4*j,v=y-48+Math.abs(j)*4+(j%2)*4;
      line(x,y-20,u,v,pine);e(u,v,4,7,pine);e(u-1,v-2,3,6,j%2?moss:'#579353');
      line(u-2,v-5,u,v+2,lime);
    }
  }
  function bottle(x,base,c,h=15){
    r(x+2,base-h-5,4,7,c);r(x+2,base-h-6,4,2,ink);
    f(x,base-h,8,h,c,ink);r(x+1,base-h+1,1,h-2,gleam);
    r(x+1,base-8,6,5,chalk);r(x+2,base-7,3,2,cedar);
  }
  function lamp(x,y,top=0){
    r(x,top,2,y-top,dark);e(x,y+6,23,23,'#ffda6226');e(x,y+5,15,16,'#fff49933');
    f(x-7,y,15,18,'#ffd973',oak);r(x-4,y-4,9,5,dark);
    r(x-5,y+2,2,13,white);r(x-1,y+3,4,13,white);r(x-5,y+16,12,1,chalk);
  }
  function chair(x){
    f(x,84,35,35,cedar,dark);r(x+2,87,31,25,oak);
    for(let u=x+4;u<x+32;u+=3)r(u,89,1,21,tan);
    for(let y=90;y<110;y+=4)r(x+4,y,27,1,cedar);
    for(const u of [x,x+31])r(u,118,4,23,dark);
    f(x-1,115,37,8,oak,dark);r(x,116,35,2,tan);
  }
  function rail(){
    r(0,92,320,5,ivory);r(0,92,320,2,chalk);r(0,97,320,2,shadow);
  }
  function stairs(){
    // Dark landing, bright wool runner, white risers, exposed oak edges.
    f(102,0,108,141,dark,ink);
    for(let i=0;i<14;i++){
      const y=28+8*i,w=34+i;
      r(156-w,y,2*w,8,ivory);r(156-w,y,2*w,3,oak);r(156-w,y,2*w,1,tan);
      r(129,y,55,8,'#b28c75');r(129,y,55,4,'#dfc6a7');r(130,y,53,1,chalk);
      for(let n=0;n<16;n++)r(131+(n*19+i*7)%51,y+2+n%5,1,1,gleam);
      if(i<10)r(156-w,y,2*w,8,'rgba(22,16,43,'+((10-i)*.081)+')');
    }
    for(let j=0;j<14;j++){
      const x=191+j,y=13+j*8;
      r(x,y,5,32,oak);r(x,y,2,32,cedar);r(x+4,y+1,1,25,chalk);
      if(christmas)for(let u=0;u<9;u++){
        const a=x+u-2,b=y+u;
        r(a,b,3,4,pine);r(a,b,2,2,u%3?moss:lime);
      }
    }
    // The tin, folded bag, shoes, winter coat and white throw.
    f(185,99,13,10,blue,ink);r(186,100,11,2,white);r(190,104,4,4,red);
    f(109,119,18,6,sea,pine);r(110,119,16,2,aqua);r(112,118,2,6,red);
    for(const x of [110,119]){trim(x,128,8,11,putty,ink);e(x+4,129,3,2,dark);}
    f(207,92,21,46,dark,ink);e(217,94,11,9,ink);
    r(211,87,15,37,ivory);r(212,88,9,34,chalk);r(224,90,2,33,red);
    r(213,121,12,2,red);r(216,114,3,4,red);
    hit('stairs',101,0,126,96);hit('step',103,96,126,45);
  }
  // The open jambs frame a smaller view into the adjacent room.
  function glimpse(x,w,id){
    door(x,w,id);
    const a=x+8,b=w-16,m=a+Math.floor(b/2);
    if(id==='living'){
      r(a,28,b,81,'#d1ad73');win(m-18,39,36,40);
      const u=a+4,v=b-8;
      trim(u,84,v,30,blue,dark);
      for(let j=0;j<3;j++){
        const z=Math.floor((v-8)/3);
        trim(u+4+j*z,85,z,18,slate,blue);trim(u+4+j*z,103,z,7,slate,blue);
      }
      for(const z of [u,u+v-6])trim(z,97,6,17,blue,dark);
      if(b>90){
        for(let j=0;j<3;j++)photo(a+7+14*j,49+j%2*7,12,16,j);
        if(christmas){
          const t=a+b-26;r(t-3,81,6,21,oak);
          for(let j=0;j<54;j++){
            const reach=Math.floor(j*.36);
            r(t-reach,39+j,reach*2+1,1,j%7?pine:moss);
            if(j%2)e(t+round(Math.sin(j*3)*reach),39+j,1,1,[gold,rose,aqua][j%3]);
          }
          e(t,38,3,3,gold);hit('tree',t-20,34,41,60);
        }
        hit('sofa-blue',u,94,v,20);
      }
    }else if(id==='dining'){
      r(a,28,b,81,'#e9ac6b');r(a,80,b,3,chalk);
      for(let j=0;j<Math.floor(b/13);j++)photo(a+2+j*13,46+(j%2)*8,11,15,j);
      for(const u of [a+6,a+b-9])r(u,98,3,21,ink);
      trim(a+2,91,b-4,8,cedar,oak);r(a+5,91,b-10,2,red);
      bottle(m-10,91,sea,9);r(m+3,87,11,5,dark);
      if(b>85){
        lamp(m,37,28);f(m+20,76,46,39,dark,ink);r(m+22,88,42,6,white);
        for(let j=0;j<13;j++)r(m+24+j*3,88,2,4,dark);
        r(m+37,69,14,13,chalk);e(m+59,72,5,5,sea);hit('piano',m+20,65,48,52);
      }
    }else if(id==='hall'){
      r(a,28,b,81,'#a99a53');r(a,80,b,2,ivory);
      if(b>75){
        r(m-31,28,62,85,dark);
        for(let i=0;i<10;i++){
          r(m-21-i,44+7*i,42+2*i,7,oak);
          r(m-16,44+7*i,32,7,putty);r(m-16,44+7*i,32,3,ivory);
        }
        hit('stairs',m-31,28,62,87);
      }
    }else if(id==='kitchen'||id==='pantry'){
      r(a,28,b,81,'#455d42');
      panel(a,42,b,23);panel(a,84,b,29);trim(a,78,b,6,chalk);
      bottle(a+3,78,red,9);bottle(a+13,78,blue,7);
    }
  }
  function entrance(){
    r(0,6,320,130,"#a99861");
    rail();
    if(side===0){
      glimpse(5,51,'dining');closet(57,44);stairs();glimpse(231,85,'living');
      if(christmas)pic('banner',237,4,72,14);
    }else if(side===1){
      // Looking past the stair spindles to the opening on the right.
      glimpse(81,168,'living');pic('aquarium',257,42,51,41);fern(283,141);
      for(let j=0;j<10;j++){
        const x=j*8,y=23+j*9;
        r(x,y,6,141-y,ivory);r(x+1,y,3,141-y,chalk);
        r(x,y+8,8,4,putty);r(x,y+20,8,3,ivory);
      }
      for(let x=0;x<81;x++){
        const y=19+round(x*1.12);
        r(x,y,1,7,oak);r(x,y,1,2,tan);if(christmas)r(x,y-2+x%5,1,4,x%3?pine:moss);
      }
      hit('stairs',0,19,80,121);
    }else if(side===2){
      win(31,35,64,81);win(222,35,64,81);fern(54,141);
      trim(110,10,100,131);f(115,14,90,127,'#7b2826',ink);
      e(159,51,37,32,ink);e(159,51,34,29,night?blue:'#a1d9da');r(121,51,76,35,'#7b2826');
      for(let j=-2;j<=2;j++)line(159,51,159+j*15,22+Math.abs(j)*7,oak);
      r(124,50,71,3,oak);for(const x of [121,161])trim(x,80,37,55,'#913631','#551b25');
      knob(198,70);knob(198,60);
      if(christmas){
        for(let i=0;i<57;i++){
          const x=159+round(Math.cos(.11*i)*23),y=56+round(Math.sin(.11*i)*21);
          e(x,y,6,6,i%3?ivory:white);r(x-3,y-4,4,2,chalk);
        }
        for(const x of [154,164])e(x,32,6,4,red);
        r(157,30,5,7,berry);line(156,34,152,43,red);line(163,34,168,44,red);
      }
      hit('foyer',110,10,100,131);pic('carving',252,91,33,43);
    }else{
      closet(242,61);glimpse(54,161,'dining');pic('piano',221,36,17,32);
      for(const [x,c] of [[10,ink],[19,red],[28,oak]]){
        line(x,140,x+7,73,c);e(x+8,72,3,3,c);r(x-3,133,8,8,c);
      }
      hit('hall',5,65,36,76);
    }
  }
  function keyboard(){
    for(let i=0;i<4;i++){
      const x=45+i*45;
      f(x,12,36,45,'#f6cd84',dark);
      for(let y=16;y<=48;y+=8)for(let u=0;u<4;u++){
        if(y!==16&&y!==48&&u>0&&u<3)continue;
        f(x+3+u*8,y,6,6,hues[(u+y+i)%7],ink);r(x+5+8*u,y+1,2,3,ivory);
      }
    }
    f(43,84,174,55,'#261f29',dark);r(46,87,168,13,'#46303a');r(46,88,166,2,oak);
    trim(40,80,179,6,'#453039',dark);r(44,101,172,14,dark);
    for(let i=0;i<55;i++){
      const x=47+3*i;r(x,102,2,10,chalk);
      if(i%7!==2&&i%7!==6)r(x+1,102,2,6,dark);
    }
    for(const x of [45,210])r(x,114,6,27,ink);
    for(const x of [124,130,136])r(x,134,3,5,brass);
    for(const x of [98,128]){
      f(x,70,30,30,white,putty);
      for(let j=0;j<4;j++){
        const y=74+j*6;
        for(let a=0;a<3;a++)r(x+3,y+a*2,24,1,silver);
        for(let a=0;a<4;a++){const u=x+4+a*6,v=y+(a+j)%4;r(u,v,2,2,dark);r(u+1,v-2,1,3,dark);}
      }
    }
    r(153,70,4,30,'#dd724d');
    for(const x of [56,70]){e(x,73,5,7,dark);r(x-2,61,5,14,dark);r(x-3,60,7,2,ink);r(x-3,69,2,6,steel);}
    e(198,71,10,10,pine);e(196,71,8,9,sea);r(193,60,10,5,moss);r(191,66,3,4,aqua);
    for(const x of [105,151])r(x,125,4,16,ink);
    trim(101,119,58,8,dark,ink);
    hit('piano',40,10,180,130);
  }
  function table(){
    for(const x of [76,132,187])chair(x);
    for(const x of [93,184])for(let i=0;i<4;i++){
      line(x+i,106,x+24+i,140,ink);line(x+i,140,x+24+i,106,ink);
    }
    trim(55,94,209,16,cedar,oak);r(57,96,205,5,tan);
    for(const x of [59,104,157,211])r(x,94,40,4,'#c81e4d');
    f(70,80,30,17,'#5e4a44',ink);e(85,80,12,7,ink);e(85,80,9,5,tan);
    r(75,81,18,13,'#6f5751');bottle(137,95,blue,10);bottle(223,94,ivory,18);
    f(154,87,51,8,dark,ink);r(154,87,42,3,white);
    r(61,124,92,8,oak);r(61,124,91,3,tan);for(const x of [65,143])r(x,131,4,10,ink);
    hit('dining',55,68,210,73);
  }
  function music(){
    r(0,5,320,130,'#e9ac6b');rail();
    if(side===0){
      keyboard();chair(223);trim(224,104,32,11,brass,oak);glimpse(264,54,'kitchen');
    }else if(side===1){
      glimpse(69,152,'hall');pic('foyer',240,30,42,52);chair(22);fern(272,141);
    }else if(side===2){
      win(24,22,85,79);win(210,22,85,79);lamp(159,28);table();
    }else{
      const frames=[[18,19,33,20],[67,27,25,20],[111,15,26,21],[158,21,18,23],[200,19,21,23],
        [34,49,22,22],[78,54,30,17],[122,43,21,26],[160,52,27,19],[205,49,15,19],
        [49,76,32,15],[129,74,22,16],[199,73,22,16]];
      line(67,27,79,17,oak);line(79,17,92,27,oak);
      frames.forEach(([x,y,w,h],i)=>photo(x,y,w,h,i));hit('piano',12,12,215,79);
      f(13,102,214,39,oak,ink);
      for(let i=0;i<6;i++)trim(17+34*i,107,32,29,cedar,ink);
      for(let i=0;i<6;i++)bottle(236+i*11,72,hues[i],13+i%3*5);
      r(230,72,80,69,ink);for(let i=0;i<2;i++)trim(234,77+30*i,72,28,oak,dark);
      hit('dining',13,94,295,47);
    }
  }
  function fridge(x,spare){
    const w=68;
    trim(x,19,w,122,spare?ivory:steel,ink);
    for(let j=0;j<2;j++){
      const a=x+1+33*j;
      f(a,21,33,spare?117:88,spare?chalk:silver,slate);
      r(a+3,22,4,spare?114:85,gleam);r(a+27,22,5,spare?114:85,shadow);
    }
    if(spare){
      trim(x+5,59,19,26,putty,slate);r(x+7,64,15,12,slate);r(x+11,64,6,5,ivory);
      for(const u of [x+27,x+37])trim(u,42,4,65,chalk,putty);
      for(let j=0;j<6;j++)photo(x+41+j%2*11,31+j*10,10,11,j);
      hit('garage',x,19,w,122);
    }else{
      trim(x+2,110,64,29,silver,slate);r(x+9,110,49,4,dark);r(x+10,115,48,1,chalk);
      for(const [u,v,i] of [[4,26,1],[18,24,2],[4,42,4],[4,67,3],[18,71,1],[12,87,0],
        [38,26,3],[51,33,2],[38,43,1],[38,57,2],[52,64,1],[52,80,3]])photo(x+u,v,12,12,i);
      // The two finger paintings are separately inspectable.
      pic('paint',x+16,40,17,29);pic('hands',x+36,74,21,23);
      hit('fridge',x,19,w,122);
    }
  }
  function counter(x,n){
    const w=n*29;
    r(x,51,w,40,ivory);
    for(let a=x;a<x+w-4;a+=5)for(let j=0;j<2;j++)
      r(a,68+j*4,4,3,[steel,putty,oak,slate][(a+j)%4]);
    for(let j=0;j<n;j++){
      const a=x+29*j;
      panel(a,10,29,47);r(a+(j%2?4:23),49,3,3,slate);
      panel(a,98,29,43);r(a+10,104,10,2,slate);
    }
    trim(x-1,89,w+2,10,chalk,putty);r(x,89,w,2,white);
  }
  function kitchen(){
    r(0,6,320,130,'#435c40');rail();
    if(side===0){
      counter(5,8);
      // Two windows, soap, swan-neck tap and the under-cabinet microwave.
      for(const x of [66,105])win(x,18,34,50);
      f(69,87,62,8,slate,ink);r(71,88,58,3,silver);
      for(let i=0;i<4;i++){
        line(103+i,89,103+i,76,steel);line(103+i,76,99+i,72,steel);
        line(99+i,72,93+i,73,steel);line(93+i,73,92+i,79,steel);
      }
      r(104,76,1,12,chalk);bottle(76,87,sea,8);
      f(13,59,24,31,dark,ink);r(14,63,22,11,silver);r(21,66,8,4,blue);r(23,67,5,2,aqua);
      r(19,78,12,9,steel);r(20,79,8,6,dark);r(31,79,3,5,slate);
      f(152,32,61,27,steel,ink);f(155,35,42,20,dark,slate);
      r(157,36,32,2,shadow);r(202,35,8,3,aqua);
      for(let i=0;i<3;i++)r(202,41+4*i,7,2,slate);
      e(158,81,12,8,steel);r(149,78,18,6,silver);r(143,64,6,25,chalk);r(143,63,22,6,chalk);r(159,68,2,11,steel);
      for(let j=0;j<4;j++)bottle(187+j*11,89,hues[j],8+j%2*4);
      hit('kitchen',5,10,232,130);
      trim(248,17,65,124);for(const x of [252,281]){win(x,26,27,85);panel(x,115,28,23);}
      knob(278,88);
    }else if(side===1){
      win(17,25,50,83);fern(29,141);fern(73,141);fern(295,141);
      f(93,93,180,48,cedar,oak);
      for(let i=0;i<4;i++){
        const x=97+43*i;
        trim(x,96,41,14,tan,oak);trim(x,111,41,29,tan,oak);
        for(let j=0;j<6;j++)r(x+4+j*6,115,3,21,cedar);
        r(x+15,102,9,3,dark);photo(x+7,73-i%2*7,17,19,i);
      }
      e(175,38,31,30,'#ffde6245');
      for(let i=0;i<5;i++){
        const x=175+round(28*Math.sin(i*1.257)),y=38-round(28*Math.cos(i*1.257));
        for(let j=0;j<20;j++)line(x,y,175+round(12*Math.cos(j*.32)),38+round(12*Math.sin(j*.32)),brass);
        e(x,y,3,3,white);
      }
      e(175,38,5,5,white);hit('kitchen',83,7,199,134);
    }else if(side===2){
      glimpse(15,71,'dining');glimpse(235,69,'living');
      for(const x of [93,160,227])lamp(x,23);
      f(48,88,224,53,pine,ink);trim(36,81,248,10,chalk,putty);
      for(const x of [59,118,177,236]){
        r(x,91,11,15,ivory);r(x+2,91,2,14,chalk);
        for(const u of [x+5,x+33])r(u,111,4,30,dark);
        f(x+2,106,38,7,dark,ink);r(x+7,128,29,2,ink);
      }
      r(63,103,24,4,blue);r(70,99,21,4,red);
      trim(121,95,33,12,ivory,oak);text('BEATLES',121,97,ink);
      bottle(86,81,pine,26);bottle(192,81,chalk);bottle(254,81,dark,21);
      for(const x of [72,85,99]){e(x,76,6,6,red);e(x-2,74,2,2,rose);r(x,68,1,4,oak);}
      trim(107,64,21,17,tan,oak);r(116,65,4,14,brass);
      f(135,64,16,17,white,steel);r(139,67,7,3,moss);
      e(170,79,20,5,moss);e(170,78,19,4,berry);
      for(let i=0;i<7;i++)r(154+i*5,73+i%3,5,4,i%2?ivory:tan);
      trim(218,59,14,22,chalk,putty);r(223,59,4,2,oak);
      hit('island',38,53,241,42);hit('stools',49,95,224,46);
    }else{
      fridge(8,false);counter(83,3);
      f(95,62,56,26,steel,dark);f(99,65,37,20,ink,slate);
      for(let y=76;y<83;y+=3)r(100,y,34,1,tan);
      for(let y=68;y<86;y+=7)e(143,y,2,2,silver);
      r(102,60,42,2,silver);hit('oven',83,11,87,129);
      // Facing the garage, the white loft door opens off the left of
      // the short passage. No treads are visible before opening it.
      closet(177,47);trim(185,54,31,14,pine,oak);text('LOFT',191,56,chalk);
      hit('up',176,20,49,121);
      door(231,72,'pantry');
      // Warm light, wire shelving and a blue mat beyond the threshold.
      r(236,28,62,83,'#e8a657');r(236,111,62,29,'#a7a4a2');
      for(const x of [238,266]){
        f(x,57,29,55,oak,slate);
        for(const y of [57,69,81,93,105]){
          r(x,y,29,2,silver);
          if(y<105)for(let j=0;j<4;j++){
            const u=x+2+j*6;
            r(u,y+5+j%3,5,7-j%3,hues[(u+y)%7]);r(u+1,y+4+j%3,3,2,chalk);
          }
        }
      }
      for(let i=0;i<16;i++)line(278,42,278+round(10*Math.cos(i*.393)),42+round(10*Math.sin(i*.393)),cedar);
      e(278,42,5,5,ink);trim(252,116,29,8,slate,blue);
      r(235,134,64,7,ivory);r(236,134,62,1,white);
      for(const y of [136,139])r(245,y,43,1,dark);
      r(301,25,9,114,ivory);r(304,25,3,113,chalk);knob(301,85);
    }
  }
  function rack(x,bins){
    r(x,34,91,107,shadow);
    for(const a of [x,x+87]){r(a,30,4,111,slate);r(a+1,31,2,110,silver);}
    for(let i=0;i<5;i++){
      const y=49+i*22;
      r(x,y,91,4,slate);r(x,y,91,1,white);
      for(let j=1;j<89;j+=4)line(x+j,y+1,x+j+3,y+3,silver);
      if(bins&&i===2){
        for(let j=0;j<3;j++){
          const u=x+5+27*j;f(u,y-18,25,18,slate,dark);r(u+6,y-15,13,2,ivory);
        }
      }else if(!bins&&i===2){
        for(let j=0;j<6;j++)bottle(x+7+13*j,y,[ivory,sea,white,steel,white,blue][j],11);
      }else{
        for(let j=0;j<5;j++){
          const a=x+6+j*16,h=7+(j*3+i*7)%10;
          trim(a,y-h,15,h,hues[(i*2+j)%7],ink);r(a+3,y-h+3,7,3,ivory);
        }
      }
    }
    hit('garage-shelves',x,29,91,112);
  }
  function garage(){
    r(0,6,320,130,'#da9758');
    if(side===0){
      rack(5,false);rack(97,true);
      for(let i=0;i<36;i++)line(141,18,141+round(Math.cos(i*.175)*20),18+round(Math.sin(i*.175)*16),oak);
      e(141,18,8,8,ink);e(141,18,6,6,oak);
      door(195,47,'garage');fridge(246,true);
    }else if(side===1){
      // Glass doors with the sock monkey hanging from the latch.
      panel(10,31,104,110);
      for(const x of [15,62]){
        trim(x,36,46,53,slate,ivory);
        for(let y=50;y<88;y+=16){r(x+2,y,42,2,ivory);for(let j=0;j<3;j++)r(x+6+j*11,y-9,8,9,hues[(y+j)%7]);}
        r(x+4,38,4,48,gleam);panel(x,98,46,40);
      }
      trim(6,89,114,8,tan,oak);trim(17,8,69,23,moss,pine);text('Bounty',34,15,white);
      e(61,64,7,7,oak);e(61,66,6,4,chalk);r(57,65,9,2,red);r(60,55,3,5,red);r(57,71,9,13,putty);
      for(const x of [54,65]){r(x,72,3,10,ivory);r(x+1,82,3,9,putty);}
      hit('cabinet',7,7,113,133);
      glimpse(129,83,'pantry');
      for(let j=0;j<4;j++){
        const x=130-4*j,y=100+10*j;
        trim(x,y,81+8*j,11,ivory,putty);
        for(let n=0;n<2;n++)for(let i=0;i<64+8*j;i++)r(x+8+i,y+2+n*4+i%11%2,1,2,dark);
      }
      hit('garage-steps',118,99,108,42);
      for(let j=0;j<4;j++){
        const x=235+19*j;f(x,120-j%2*12,16,21+j%2*12,hues[j],ink);r(x+1,122-j%2*12,14,5,dark);
      }
      e(268,61,36,7,oak);e(268,58,34,7,brass);e(268,48,17,15,tan);r(252,50,33,5,oak);
      hit('garage',228,31,86,110);
    }else if(side===2){
      trim(9,25,302,116,steel,slate);
      for(let y=30;y<140;y+=28)trim(14,y,292,25,silver,slate);
      for(let j=0;j<4;j++)win(26+70*j,34,57,15);
      r(151,0,4,21,dark);f(134,9,39,15,red,ink);r(137,10,31,2,berry);r(151,16,5,4,white);
      f(141,44,86,95,oak,ink);r(147,49,74,87,'#638775');
      for(let i=0;i<38;i++)e(152+i*17%61,60+i*31%69,6,8,i%2?moss:pine);
      for(const y of [82,114])r(142,y,84,5,oak);
      e(183,84,15,15,blue);e(183,83,12,12,sea);e(179,80,5,5,aqua);
      trim(225,46,77,95);for(let j=0;j<3;j++)for(let i=0;i<3;i++)f(230+22*i,51+18*j,20,16,slate,steel);
      knob(231,112);hit('garage',136,37,171,104);
      trim(19,95,102,22,ivory,oak);
      for(const x of [21,113])r(x,117,6,24,ivory);
      trim(65,65,39,30,tan,oak);r(60,64,21,5,cedar);r(85,64,25,5,cedar);
      trim(46,72,11,23,white,putty);bottle(29,95,blue);
      for(const x of [120,144])e(x,134,6,7,ink);
      trim(117,103,30,28,steel,dark);trim(121,84,23,22,ivory,dark);r(126,89,12,6,slate);
      e(132,117,10,10,dark);e(132,116,8,7,slate);
      hit('vac',15,59,134,82);
    }else{
      win(34,16,70,43);win(117,16,70,43);
      for(const x of [15,101]){
        trim(x,70,84,71,ivory,slate);trim(x+3,73,78,13,silver,steel);
        for(let j=0;j<4;j++)e(x+13+j*16,79,3,3,slate);
        e(x+42,112,24,23,slate);e(x+42,112,22,21,silver);e(x+42,112,18,17,blue);
        for(let j=0;j<6;j++)e(x+32+j*4,117-j%2*5,5,5,hues[j]);
        line(x+31,110,x+39,99,aqua);
      }
      bottle(23,70,red);bottle(35,70,sea);hit('garage',10,47,178,94);
      rack(219,false);
    }
  }
  ({foyer:entrance,music,kitchen,garage})[room]();
  return true;
};
