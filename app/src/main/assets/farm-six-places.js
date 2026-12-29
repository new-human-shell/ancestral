/* Six places, seen through a child's game cartridge. Scenery and footprint
   masks are baked together. Only wind, fire, dust and the machinery move. */
'use strict';
window.FarmSixPlaces=(()=>{
  // Coordinates mark feet, in pixels. The three long walks use the same
  // order: four encounters, two caches, two patrols, gatekeeper and exit.
  const plans=[
    [416,272,[192,236],[[205,163],[83,106],[338,109]]],
    [704,464,[352,424],[[111,266],[183,149],[609,259],[356,306],
      [74,383],[642,146],[248,260],[456,324],[352,169],[352,431]]],
    [752,480,[239,441],[[61,298],[135,98],[358,254],[604,277],
      [74,436],[680,164],[138,274],[536,382],[244,222],[246,100]]],
    [768,512,[392,454],[[129,244],[251,157],[654,359],[387,348],
      [116,462],[667,182],[270,320],[516,252],[404,185],[404,139]]],
    [512,640,[256,592],[[118,523],[390,449],[256,382],[114,373],[256,308],[256,164],[256,240]]],
    [464,288,[210,194],[[233,146],[133,212],[318,98]]]
  ];
  const knightsPlan=[704,464,[352,341],[[240,254],[237,151],[110,247],[354,306],
    [111,333],[589,292],[286,167],[438,231],[352,141],[352,410]]];
  const ink='#19162d',shadow='#190f315e',navy='#293054',violet='#58406a',steel='#687099',
    silver='#b7c4d5',ice='#ddfbf5',cream='#fff2c9',gold='#ffd378',honey='#e49957',
    rust='#b4533f',oak='#ae6643',wood='#703f39',umber='#44263a',wine='#772743',
    red='#c6354a',peach='#ff8871',pink='#ff6680',cyan='#64e8e5',blue='#4286b0',
    lagoon='#205771',pine='#154453',leaf='#3b8368',mint='#88c882';
  const {noise}=FarmArt,round=Math.round,tau=2*Math.PI;
  const cache=[],battles=[];
  function build(index,arena){
    // The standalone cartridge can run without Wilmington's town scripts.
    const campus=!arena&&index===1&&window.FarmCampuses&&window.FarmSchoolDays&&window.FarmYears;
    const [w,h,spawn,points]=arena?[352,216]:campus?knightsPlan:plans[index];
    const canvas=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const a=FarmPlacesArt.kit(canvas),mask=new Uint8Array(w*h),animation=[];
    // pad the footprint by the width of a shoe, not by the sprite's height.
    a.block=(x,y,width,height)=>{
      if(arena)return;
      const left=Math.max(0,x-4),right=Math.min(w,x+width+4);
      for(let j=Math.max(0,y-2);j<Math.min(h,y+height+3);j++)mask.fill(1,j*w+left,j*w+right);
    };
    a.move=fn=>animation.push(fn);
    a.arena=arena;
    a.block(0,0,8,h);a.block(w-8,0,8,h);a.block(0,h-9,w,9);
    if(arena)stage(a,index);
    else if(campus)rolandGrise(a);
    else [bedroom,middle,high,river,bureau,reunion][index](a);
    // The first four pupils stand beside their own memory. The two officers
    // have repeatable conversations and never count towards a cleared chapter.
    const classmates=index===1&&!arena?[
      {id:'molly',i:0,x:points[0][0]+23,y:points[0][1],face:'left'},
      {id:'sarah',i:1,x:points[1][0]+23,y:points[1][1]+4,face:'left'},
      {id:'stokes',i:2,x:points[2][0]-23,y:points[2][1],face:'right'},
      {id:'brian',i:3,x:380,y:317,face:'left'},
      {id:'overton',i:10,x:campus?323:266,y:campus?310:370,face:'right'},
      {id:'deputy',i:11,x:campus?468:420,y:campus?316:378,face:'left'}
    ]:[];
    const stops=classmates.length?[...points,...classmates.slice(4).map(q=>[q.x+(q.face==='left'?-18:18),q.y+5])]:points;
    return {w,h,spawn,points:stops,classmates,
      walk(x,y){
        const u=round(x),v=round(y);
        return u>=0&&v>=0&&u<w&&v<h&&!mask[v*w+u];
      },
      draw(d,t,lights=0){
        d.drawImage(canvas,0,0);
        const {rect:r,ellipse:e}=FarmArt.brush(d);
        for(const animate of animation)animate(r,e,t,lights);
      }};
  }
  function get(i){return cache[i]||(cache[i]=build(i,false));}
  function arena(d,i,t,lights=0){
    if(!battles[i])battles[i]=build(i,true);
    battles[i].draw(d,t,lights);
  }

  function halo(e,x,y,w,h,color){
    for(let n=4;n;n--)e(x,y,round(w*n/4),round(h*n/4),color+'16');
  }
  function dust(a,color,n,from=0){
    a.move((r,e,t)=>{
      for(let i=0;i<n;i++){
        const x=(noise(3,i)%a.w+t*(2+i%5))%a.w;
        const y=from+(noise(i,22)%a.h+Math.sin(t+i)*5)%(a.h-from);
        if(Math.sin(1.7*t+i)>.1)r(x,y,i%3?1:2,1,color);
      }
    });
  }
  function board(a,x,y,w,h,palette){
    const {r}=a,[gap,c1,c2,edge]=palette;
    r(x,y,w,h,gap);
    for(let v=y;v<y+h-6;v+=8){
      r(x,v,w,7,noise(x,v)%3?c1:c2);
      r(x,v,w,1,edge);
      for(let u=x+noise(v,3)%38+2;u<x+w-18;u+=41){
        r(u,v,1,7,gap);r(u+2,v+2,1,1,gap);r(u-2,v+5,1,1,gap);
        r(u+4,v+4,5+noise(v,u)%10,1,edge);r(u+9,v+5,4,1,gap+'69');
      }
    }
  }
  function wall(a,x,y,w,h,dark=false){
    const {r}=a;
    r(x,y,w,h,dark?'#563550':'#904647');
    const colors=dark?['#704359','#693957','#7d4b61']:['#b7664b','#c67350','#b05c4e','#d58056'];
    for(let v=y+1;v<y+h-3;v+=5)for(let u=x+1+(v%2)*6;u<x+w-11;u+=12){
      r(u,v,11,4,colors[noise(u,v)%colors.length]);r(u,v,10,1,'#ffda922b');
    }
  }
  function tiles(a,x,y,w,h,edge,face,rim,size=16){
    const {r}=a;
    r(x,y,w,h,edge);
    for(let v=y;v<y+h;v+=size)for(let u=x;u<x+w;u+=size){
      const n=Math.min(x+w-u,size)-1,m=Math.min(y+h-v,size)-1;
      r(u,v,n,m,face);r(u,v,n,1,rim);r(u,v,1,m,rim);
      if(noise(u,v)%3===1)r(u,v,n,m,'#2619380c');
      if(n>8&&m>8)r(u+3,v+5,noise(u,v)%4+1,1,rim);
    }
  }
  function steps(a,x,y,w,n,colors=[violet,steel,silver]){
    const {r}=a;
    for(let i=0;i<n;i++){
      const u=x-i*2,v=y+i*5;
      r(u,v,w+4*i,5,colors[0]);r(u,v,w+4*i,3,colors[1]);r(u,v,w+4*i,1,colors[2]);
    }
  }
  function rug(a,x,y,w,h,c,edge,glint){
    const {box,r,f}=a;
    box(x,y,w,h,edge,ink,glint);box(x+3,y+3,w-6,h-6,c,glint);
    for(let i=0;i<2;i++)for(let u=x+8;u<x+w-5;u+=12){
      const v=y+(i?h-9:8);
      f([[u-4,v],[u,v-3],[u+4,v],[u,v+3]],edge);r(u-1,v-1,2,2,glint);
    }
    for(let i=3;i<w-2;i+=3)for(const v of [y-2,y+h])r(x+i,v,1,2,edge);
  }
  function flightCase(a,x,y,w=40){
    const {r,box,block}=a;
    r(x+4,y-3,w,7,shadow);box(x,y-24,w,24,navy,ink,steel);
    box(x+1,y-23,w-2,6,steel,ink,silver);
    for(const u of [x+2,x+w-5]){
      r(u,y-21,3,20,steel);r(u,y-21,1,19,silver);r(u,y-12,4,4,silver);
    }
    r(x+8,y-13,12,2,silver);r(x+10,y-13,8,1,ink);r(x+w-13,y-7,5,4,honey);
    block(x,y-17,w,17);
  }
  function envelope(a,x,y,c=cream){
    a.box(x,y,12,8,c,wood);a.line(x+1,y+1,x+6,y+4,oak);a.line(x+10,y+1,x+6,y+4,oak);a.r(x+5,y+3,2,2,red);
  }
  function clock(a,x,y,s){
    const {e,line,r}=a;
    e(x,y,s,s,ink);e(x,y,s-1,s-1,honey);e(x,y,s-3,s-3,wood);e(x,y,s-4,s-4,cream);
    for(let i=0;i<12;i++){
      const u=Math.sin(i*tau/12),v=Math.cos(i*tau/12);
      line(x+(s-5)*u,y+(s-5)*v,x+(s-7)*u,y+(s-7)*v,wood,i%3?1:2);
    }
    line(x,y,x-.3*s,y-.29*s,ink,2);line(x,y,x+.25*s,y-.55*s,ink,2);
    e(x,y,2,2,red);r(x,y,1,1,gold);
  }
  function speakers(a,x,y){
    const {box,e,r}=a;
    box(x,y,18,32,navy,ink,steel);
    for(let i=0;i<2;i++){
      const v=y+(i?22:8),s=i?7:5;
      e(x+9,v,s,s,ink);e(x+9,v,s-2,s-2,violet);e(x+9,v,2,2,ink);
      r(x+7,v-s+2,4,1,steel);
    }
  }
  function tv(a,x,y){
    const {r,box,e,block,move}=a;
    r(x-49,y-5,101,9,shadow);
    for(const u of [x-46,x+28])speakers(a,u,y-32);
    box(x-28,y-21,56,21,wood,ink,honey);
    for(let k=0;k<2;k++){
      const v=y-17+k*8;
      box(x-24,v,48,7,ink,umber);r(x-19,v+1,24,4,k?navy:silver);
      r(x-13,v+1,11,2,k?ink:steel);r(x+1,v+3,2,1,k?cyan:red);
      r(x+11,v+1,8,5,k?red:gold);
    }
    box(x-25,y-59,50,39,steel,ink,silver);
    box(x-22,y-56,44,31,ink,navy);
    for(let i=0;i<3;i++)r(x+12+i*3,y-24,2,2,i?ink:red);
    e(x+8,y-44,17,14,'#73f2ea18');
    block(x-46,y-23,92,24);
    move((r,e,t)=>{
      r(x-20,y-54,40,27,lagoon);
      for(let j=0;j<5;j++)r(x-20,y-53+j*5,40,1,navy);
      for(let j=0;j<4;j++){
        const u=x-20+(Math.floor(t*5)+j*7)%28;
        r(u,y-50+j*6,10,1,cyan);r(u+2,y-49+j*6,4,1,blue);
      }
      r(x-4,y-44,9,8,ink);r(x-3,y-43,7,6,gold);
      for(const j of [0,4])r(x-2+j,y-41,1,2,ink);
    });
  }
  function windowLight(a,x,y,w,h,dusk=false){
    const {r,e,f,box}=a;
    box(x-3,y-4,w+6,h+9,oak,umber,honey);
    r(x,y,w,h,dusk?'#714f90':'#2f4d80');r(x,y+11,w,h-11,dusk?'#fa9d72':'#476fa1');
    e(x+w-10,y+9,4,4,cream);
    for(let k=4;k<w;k+=6){
      const u=x+k,v=y+h-4;
      f([[u-6,v],[u,v-6-noise(u,y)%12],[u+6,v]],navy);
      r(u-1,v-2,2,6,navy);
    }
    r(x,y+h-4,w,4,steel);
    r(x+w/2,y,2,h,cream);r(x,y+16,w,2,silver);r(x-3,y+h,w+6,3,gold);
    for(const u of [x-4,x+w-4]){
      r(u,y-1,8,h,wine);r(u+2,y,3,h-2,red);r(u,y+18,8,2,gold);
    }
    r(x-7,y-4,w+14,2,umber);r(x-5,y-3,w+10,1,honey);
  }
  function home(a,down){
    const {r,w,h,block,box}=a;
    r(0,0,w,h,ink);
    const top=down?64:66;
    board(a,8,top,w-16,h-top-8,down?['#381f2c','#684036','#743e2f','#94563c']:['#45283c','#945243','#a65d45','#ca8153']);
    r(8,6,w-16,top-6,down?'#dc945f':'#659497');
    for(let x=10;x<w-11;x+=11)r(x,7,1,top-7,down?'#ecb77a':'#83b09e');
    for(const v of [4,top-6,h-9])box(3,v,w-6,7,wood,ink,honey);
    for(const x of [3,w-10])box(x,6,7,h-11,wood,ink,honey);
    block(0,0,w,top);
    r(10,top+1,w-20,6,shadow);r(10,top+7,4,h-top-16,shadow);
    for(const x of down?[30,139,221]:[143,w-92])windowLight(a,x,17,42,35);
  }
  function bedroom(a){
    const {r,e,box,line,block,move}=a;
    home(a,false);tv(a,83,77);
    // White sock wedged into the top cartridge slot.
    r(72,58,6,8,cream);r(68,63,9,4,cream);r(73,59,4,1,red);
    // Shelf of old games and the family's little still life in blue.
    box(202,13,83,62,wood,ink,gold);
    for(let j=0;j<3;j++){
      const y=16+j*19;
      box(205,y,77,18,umber,ink);
      for(let k=0;k<15;k++){
        const u=206+k*5,v=y+3+noise(k,j)%4;
        r(u,v,4,y+17-v,[honey,silver,red,steel,mint][noise(k,j)%5]);r(u,v+2,4,1,cream);r(u,v+5,3,2,wood);
      }
    }
    block(202,55,83,20);
    box(14,12,36,34,honey,ink,gold);box(17,15,30,28,blue,wood);
    e(31,27,9,8,honey);e(31,25,9,7,gold);
    for(const x of [27,34])r(x,22,2,3,ink);
    r(27,29,9,1,umber);r(23,33,18,9,navy);
    // Cord to a controller on the floor.
    line(77,72,70,84,ink);line(70,84,99,84,ink);line(99,84,111,94,ink);
    box(105,91,18,7,silver,ink);r(109,93,3,1,ink);r(110,92,1,3,ink);r(118,93,2,2,red);
    rug(a,129,122,154,87,lagoon,navy,'#90ceba');
    for(let i=0;i<3;i++){
      const x=182+i*23;
      line(x-11,165,x,154,steel);line(x,154,x+11,165,steel);line(x-11,165,x,176,steel);line(x,176,x+11,165,steel);
    }
    // An amplifier, instrument and open case.
    speakers(a,28,143);speakers(a,45,143);flightCase(a,30,211,56);
    for(const [u,v,s] of [[43,163,9],[49,151,7]]){
      e(u,v,s,s,ink);e(u,v,s-1,s-1,rust);e(u-2,v,s-4,s-4,honey);
    }
    line(43,164,62,122,umber,4);line(43,164,62,122,cream);
    box(60,116,7,12,oak,ink,honey);
    block(28,149,36,27);
    // Tall bed on the right with a stack of handwritten invitations.
    r(309,227,89,14,shadow);box(333,148,58,90,wood,ink,honey);box(336,154,52,78,cream,ink);
    box(343,155,39,16,'#f2dfb5',oak,cream);box(335,174,54,52,lagoon,pine,cyan);
    for(let y=180;y<225;y+=8)r(336,y,52,2,'#327d83');
    for(let x=340;x<388;x+=8)r(x,176,2,48,'#21516685');
    box(295,205,34,30,wood,ink,honey);box(292,198,39,21,oak,umber,gold);
    envelope(a,298,204);envelope(a,309,206);
    block(333,150,58,88);block(292,201,39,34);
    // Light spilling under the hall door.
    r(165,261,55,10,wood);r(166,261,53,2,gold);
    for(let n=0;n<4;n++)r(166,255-n*5,53,5,'#ffee7d'+['46','32','21','14'][n]);
    move((r,e,t)=>halo(e,83,48,45,36,Math.sin(t*3)>.5?'#a5fffa':'#7396ff'));
    dust(a,'#ffdf9280',34,82);
  }

  function grass(a,x,y,w,h,dusk){
    const {r,e}=a;
    r(x,y,w,h,dusk?'#335768':'#699555');
    for(let i=0;i<w*h/55;i++){
      const u=x+noise(i,y)%w,v=y+noise(i,x)%h;
      const color=(dusk?['#385468','#39625f','#305369']:['#779e55','#8da854','#669158'])[i%3];
      e(u,v,2+i%6,1+i%3,color);
      if(i%4===0){
        r(u,v,1,3,dusk?pine:leaf);r(u-2,v+1,2,1,dusk?leaf:mint);
        r(u+1,v+1,1,1,dusk?steel:gold);
      }
    }
  }
  function oakTree(a,x,y,dusk=false){
    const {r,e,line,block}=a;
    const colors=dusk?['#1b3044','#27405b','#335869','#488272','#76a677']:
      ['#534044','#954333','#c05932','#e68934','#ffc858'];
    e(x+9,y+2,39,10,shadow);
    for(let i=-1;i<2;i++){
      line(x-3,y-15,x+i*23,y-36,umber,6);line(x-3,y-13,x+i*23+1,y-36,oak,2);
      line(x,y-7,x+i*12,y,wood,3);
    }
    line(x-6,y-6,x-3,y-24,umber,10);line(x-4,y-5,x-2,y-23,wood,6);
    line(x-2,y-5,x,y-18,oak,2);
    // Irregular crowns, with light catching the outer leaves to the left.
    const branches=[];
    for(let i=0;i<17;i++){
      const angle=i*2.4,rad=Math.sqrt((17-i)/17),n=noise(x,i);
      branches.push([x+round(Math.cos(angle)*rad*32)+(n%7)-3,
        y-49+round(Math.sin(angle)*rad*20)+(n%11)-5,10+n%9,8+n%6]);
    }
    for(let j=0;j<4;j++){
      for(const [u,v,b,h] of branches)e(u-j,v-j*3,b-j,h-j,colors[j]);
    }
    for(let i=0;i<210;i++){
      const [u,v,b,h]=branches[i%branches.length],n=noise(x,i);
      const k=u-b+2+n%(2*b-5),m=v-h-5+(n>>>9)%13;
      const c=(n>>>8)%4===0?colors[2]:colors[4];
      r(k,m,1+n%3,2,c);r(k+2,m-1,2,1,c);
    }
    block(x-14,y-25,27,30);
  }
  function campusSky(a,dusk){
    const {r,e,w,fade}=a;
    fade(0,99,dusk?['#544976','#89558a','#c27587','#f6a270','#ffe78e']:['#60a1c8','#7fbedb','#a3d9de','#f7e3bb']);
    e(w-116,33,14,14,dusk?gold:cream);halo(e,w-116,33,43,33,dusk?peach:ice);
    for(let u=12;u<w;u+=41){
      const v=21+noise(u,1)%27;
      e(u,v,24,2,dusk?'#ffbd96':ice);e(u-8,v-2,8,3,dusk?'#ffb588':ice);
    }
    for(let x=0;x<w+16;x+=14)e(x,79,22,15+noise(x,37)%24,dusk?navy:leaf);
    r(0,98,w,18,dusk?navy:pine);
  }
  function facade(a,x,y,w,dusk=false){
    const {r,box}=a;
    wall(a,x,y,w,60,dusk);
    box(x-3,y-5,w+6,8,dusk?steel:silver,ink,cream);
    for(let i=x+9;i<x+w-35;i+=44){
      box(i,y+10,36,35,navy,ink,steel);
      for(let j=0;j<3;j++){
        const u=i+2+j*11;
        r(u,y+12,10,30,dusk?honey:lagoon);r(u,y+13,10,12,dusk?gold:blue);
        r(u+1,y+13,2,26,'#fff9d840');r(u,y+24,10,1,ink);
      }
      r(i-2,y+45,40,2,silver);
    }
    r(x,y+57,w,4,umber);
  }
  function lockerBank(a,x,y,n){
    const {r,box,block}=a;
    r(x-3,y-36,n*13+11,41,shadow);box(x-3,y-42,n*13+7,43,navy,ink,silver);
    for(let i=0;i<n;i++){
      const u=x+i*13;
      box(u,y-39,14,38,i%3===2?'#537182':'#598a9e',lagoon,silver);
      for(let j=0;j<3;j++)r(u+3,y-35+j*2,8,1,lagoon);
      r(u+9,y-22,3,6,navy);r(u+9,y-20,2,2,gold);
      if(i%4===3){r(u+2,y-26,6,7,cream);r(u+3,y-25,4,1,red);r(u+3,y-22,3,1,honey);}
    }
    block(x-2,y-24,n*13+6,25);
  }
  function computer(a,x){
    const {r,box}=a;
    box(x,190,31,23,cream,wood,silver);box(x+3,192,25,17,navy,ink);
    r(x+5,195,12,2,mint);r(x+5,199,18,1,mint);r(x+5,202,7,1,mint);
    box(x,214,28,6,silver,wood,cream);r(x+3,216,20,1,steel);
    a.move((r,e,t)=>{if(Math.sin(t*6+x)>.1)r(x+13,202,2,2,ice);});
  }
  function lab(a){
    const {r,box,block,text}=a;
    tiles(a,8,171,197,155,'#778da0','#c4cac0','#e4dfc9');
    box(8,171,197,53,'#74a98e',navy,mint);
    box(64,176,92,28,lagoon,wood,cream);text(110,181,'LAB 2000',cream);
    r(74,190,54,1,cyan);r(74,194,32,1,cyan);r(74,198,63,1,cyan);
    box(8,204,197,25,wood,ink,gold);
    for(let x=17;x<=173;x+=40)computer(a,x);
    block(7,172,201,57);
    for(const y of [218,284]){box(199,y,7,40,oak,ink,honey);block(199,y,7,40);}
    for(const [x,w] of [[8,79],[134,72]]){box(x,315,w,10,oak,ink,honey);block(x,315,w,10);}
    for(const u of [22,151]){
      box(u,260,37,26,wood,umber,honey);box(u-2,257,41,19,oak,ink,gold);
      envelope(a,u+5,262);r(u+22,263,10,7,blue);r(u+22,263,3,7,navy);
      block(u,257,38,30);
    }
  }
  function court(a){
    const {r,e,box,line,block}=a;
    box(498,180,192,160,leaf,pine,mint);
    box(507,188,174,144,'#ae6650',cream);
    for(const x of [507,642]){
      box(x,229,39,62,lagoon,cream);
      const u=x===507?545:642;
      e(u,260,17,22,cream);e(u,260,16,21,'#ae6650');
    }
    e(594,260,24,28,cream);e(594,260,23,27,leaf);r(594,188,1,144,cream);
    for(let k=0;k<32;k++)for(const d of [0,7]){
      const u=594+round(Math.cos(k*tau/32)*(61+d)),v=260+round(Math.sin(k*tau/32)*(44+d));
      r(u,v,2,3,'#5b314c6c');r(u+2,v+4,2,1,'#5b314c6c');
    }
    for(const x of [512,676]){
      r(x-2,248,4,29,ink);r(x-1,248,2,27,silver);
      box(x-12,223,25,20,cream,ink,silver);box(x-6,231,13,10,cream,red);
      for(let k=-1;k<=1;k++)line(x+6*k,242,x+4*k,251,cream);
      e(x,242,8,3,red);e(x,242,6,2,'#e7bf91');
      block(x-7,251,14,26);
    }
  }
  function bikeRack(a,left,v){
    const {e,line,r,block}=a;
    for(let i=0;i<4;i++){
      const u=left+i*35;
      e(u+15,v,18,4,shadow);
      for(const x of [u+3,u+25]){
        e(x,v-3,8,8,ink);e(x,v-3,6,6,silver);e(x,v-3,5,5,'#ba9e77');
        line(x,v-3,u+18,v-13,red,2);
      }
      line(u+25,v-4,u+21,v-19,ink,2);line(u+20,v-18,u+27,v-19,ink,2);
      r(u+10,v-17,8,3,navy);
    }
    block(left-10,v-19,146,23);
  }
  function rolandGrise(a){
    const {w,h,d,r,e,box,block,text}=a;
    // Keep the October 2000 afternoon independent of the player's farm clock.
    const time={night:false,year:2000-(FarmYears.age()-3),month:9,day:18,minutes:15*60+35};
    const campus=FarmCampuses.make('roland-grise',time);
    const left=(w-campus.w)/2;
    a.meadow(61,false);
    d.save();d.translate(left,0);campus.paint(d,FarmArt.brush(d),0,time);d.restore();
    block(0,0,w,campus.bounds.y);
    for(const b of campus.blocks)block(left+b.x,b.y,b.w,b.h);
    for(const x of [526,645])block(x,179,5,8);
    steps(a,553,261,70,3);
    lockerBank(a,193,124,8);
    // Cutaway lab off the west path, opposite the basketball court.
    tiles(a,182,184,120,83,'#778da0','#c4cac0','#e4dfc9');
    box(182,176,120,48,'#74a98e',navy,mint);
    box(197,178,90,11,lagoon,wood,cream);text(242,181,'COMPUTER LAB',cream);
    box(182,204,120,25,wood,ink,gold);
    for(const x of [187,226,265])computer(a,x);
    block(182,180,120,49);
    for(let k=0;k<32;k++)for(const offset of [0,6]){
      const u=110+round(Math.cos(k*tau/32)*(44+offset)),v=205+round(Math.sin(k*tau/32)*(60+offset));
      r(u,v,2,3,'#5b314c6c');r(u+2,v+4,2,1,'#5b314c6c');
    }
    bikeRack(a,44,308);
    e(352,235,42,15,wood);e(352,231,42,15,honey);e(352,231,38,12,leaf);
    oakTree(a,352,231);block(310,216,84,33);
    a.move((r,e,t)=>{
      for(let i=0;i<16;i++){
        const x=306+i*59%91+8*Math.sin(t+i),y=186+(i*19+t*13)%76;
        r(x,y,3,1,i%2?gold:peach);r(x+1,y+1,1,1,rust);
      }
    });
    // The next save opens across the crosswalk.
    tiles(a,0,320,w,28,'#b58b65','#e5c693',cream,28);
    r(0,348,w,h-348,'#696479');r(0,348,w,2,ink);
    for(let x=6;x<w;x+=44)r(x,413,24,3,gold);
    for(let x=330;x<377;x+=8)r(x,351,5,96,cream);
    for(let i=0;i<180;i++)r(noise(i,14)%w,353+noise(i,18)%95,2+i%4,1,'#2d254529');
    for(const x of [74,577]){
      r(x,382,30,4,silver);a.f([[x+29,376],[x+40,384],[x+29,392]],silver);
      r(x+10,431,30,4,silver);a.f([[x+11,425],[x,433],[x+11,441]],silver);
    }
    r(314,355,4,50,cream);text(276,374,'STOP',cream,2);
    r(386,419,4,27,cream);
    r(0,449,w,3,cream);r(0,452,w,12,steel);

  }
  function middle(a){
    const {w,h,r,f,e,line,box,text,block,move}=a;
    campusSky(a,false);
    for(const [x,y,b,h] of [[0,171,704,117],[0,337,704,58]])grass(a,x,y,b,h,false);
    tiles(a,0,105,w,67,'#ad866d','#d2b782','#e3c88f',24);
    tiles(a,218,145,55,h-145,'#bc9a6b','#d8bd88','#f1cd93',24);
    tiles(a,299,107,111,h-107,'#bc9a6b','#d8bd88','#f1cd93',24);
    tiles(a,432,151,58,h-151,'#bc9a6b','#d8bd88','#f1cd93',24);
    tiles(a,0,287,w,54,'#ad866d','#d2b782','#e3c88f',24);
    tiles(a,0,394,w,70,'#af8e72','#d9b984','#f3cd9a',24);
    facade(a,3,46,w-6);block(0,0,w,105);
    // A monumental brick pier between the window wall and the breezeway.
    wall(a,301,13,102,94);box(297,9,110,8,silver,ink,cream);
    clock(a,352,34,15);
    box(300,51,104,16,navy,ink,gold);text(352,57,'ROLAND-GRISE',cream);
    for(const x of [328,352]){
      box(x,67,24,40,lagoon,ink,silver);r(x+3,70,18,18,blue);r(x+3,86,18,2,ice);
      r(x+4,91,16,2,cream);
    }
    steps(a,322,104,60,3);
    for(const x of [277,411]){
      f([[x,48],[x+16,48],[x+16,79],[x+8,86],[x,79]],navy);
      text(x+8,58,'K',cream,2);
    }
    lockerBank(a,56,125,15);lockerBank(a,460,121,9);
    for(const [x,y] of [[175,97],[179,114],[184,98]]){
      line(179,105,x,y,lagoon);line(180,105,x+1,y,silver);
    }
    steps(a,605,104,68,3);
    lab(a);court(a);
    e(351,259,55,21,shadow);
    e(351,251,51,22,wood);e(351,246,51,22,honey);e(351,246,46,19,leaf);
    for(let i=0;i<29;i++)e(350+round(Math.cos(i)*40),246+round(Math.sin(i)*14),3,2,i%2?mint:gold);
    oakTree(a,351,248);block(304,219,94,51);
    oakTree(a,194,399);oakTree(a,521,414);
    bikeRack(a,23,430);
    for(let i=0;i<2;i++){r(0,451+i*4,310,4,navy);r(399,451+i*4,304,4,navy);}
    move((r,e,t)=>{
      for(let i=0;i<20;i++){
        const x=350+(i*123%105)-61+9*Math.sin(t+i),y=200+(i*19+t*13)%82;
        r(x,y,3,1,i%2?gold:peach);r(x+1,y+1,1,1,rust);
      }
    });
  }

  const theaterWood=['#472641','#965045','#a35e49','#c37856'];
  function velvet(a,x,y,w,h){
    const {r,e,box}=a;
    r(x,y,w,h,ink);
    for(let i=0;i<w-6;i+=8){
      const u=x+i,v=y+h-i%3;
      r(u,y,7,v-y,wine);r(u+1,y,4,v-y-2,'#ad2d50');r(u+2,y,1,v-y-3,red);
      r(u,v-3,7,2,honey);
    }
    for(let u=x+16;u<x+w;u+=32){
      e(u,y+2,16,10,umber);e(u,y,16,10,honey);e(u,y-1,16,10,red);e(u,y-4,16,9,wine);
    }
    box(x-2,y-6,w+4,6,wood,ink,gold);
  }
  function truss(a,x,y,w){
    const {r,e,line,box,f}=a;
    r(x,y,w,10,ink);
    for(let k=0;k<w-10;k+=12){
      line(x+k,y+2,x+k+6,y+7,steel);line(x+k+6,y+7,x+k+12,y+2,steel);
    }
    r(x,y,w,1,silver);r(x,y+8,w,1,steel);
    for(let n=0;n<4;n++){
      const u=round(x+(n+.5)*w/4),c=[gold,pink,cyan,gold][n];
      box(u-6,y+5,13,11,navy,ink,steel);e(u,y+15,5,2,c);
      f([[u-4,y+15],[u+4,y+15],[u+21,y+68],[u-21,y+68]],c+'1d');
      halo(e,u,y+16,17,12,c);
    }
  }
  function piano(a,x,y){
    const {e,r,box,f,line,block}=a;
    for(const u of [x+4,x+51]){
      r(u,y-14,5,15,ink);r(u+1,y-2,4,2,honey);
    }
    e(x+29,y-1,33,4,shadow);
    f([[x,y-9],[x,y-42],[x+22,y-56],[x+39,y-52],[x+47,y-37],[x+57,y-30],[x+57,y-9]],ink);
    f([[x+3,y-27],[x+3,y-42],[x+22,y-53],[x+35,y-49],[x+41,y-36],[x+52,y-27]],wood);
    for(let i=0;i<11;i++)line(x+5+i*4,y-28,x+5+i*2,y-42-i,honey);
    box(x-2,y-25,61,18,navy,ink,steel);r(x+2,y-18,53,8,cream);
    for(let i=0;i<17;i++)r(x+4+i*3,y-18,1,i%3?6:3,ink);
    for(const u of [x+17,x+30]){
      box(u,y-37,14,14,cream,ink,gold);
      for(let v=y-33;v<y-26;v+=2)r(u+2,v,10,1,wood);
    }
    block(x,y-37,57,37);
  }
  function bus(a,x,y,label='HOGGARD'){
    const {r,box,e,block,text}=a;
    r(x+6,y-5,120,8,shadow);
    for(const u of [x+21,x+97]){e(u,y-5,10,10,ink);e(u,y-5,5,5,steel);e(u,y-5,2,2,silver);}
    box(x,y-48,110,39,'#ec9832',ink,gold);box(x+107,y-26,18,17,honey,ink,gold);
    for(let v=y-24;v<y-13;v+=6)r(x+1,v,107,2,navy);
    for(let k=0;k<9;k++){
      const u=x+4+11*k;
      box(u,y-41,11,16,lagoon,ink,steel);r(u+2,y-39,3,9,blue);r(u+3,y-38,1,6,silver);
    }
    box(x+78,y-41,14,32,navy,ink,blue);r(x+84,y-40,2,29,steel);
    r(x-2,y-13,5,3,red);r(x+120,y-19,4,4,cream);r(x+118,y-10,9,3,steel);
    r(x+22,y-23,53,8,gold);text(x+49,y-21,label,wood);
    block(x,y-33,125,38);
  }
  function high(a){
    const {r,e,w,h,box,f,text,block,line,move}=a;
    grass(a,452,115,w-452,h-115,true);campusSky(a,true);
    facade(a,456,54,294,true);block(451,0,301,118);
    tiles(a,451,118,301,74,violet,'#896a79','#af8287',26);
    tiles(a,498,175,67,305,violet,'#896a79','#af8287',22);
    tiles(a,438,305,314,58,violet,'#896a79','#af8287',22);
    bus(a,596,127);
    oakTree(a,706,307,true);oakTree(a,469,242,true);oakTree(a,647,435,true);
    oakTree(a,731,459,true);
    box(566,202,120,45,navy,ink,silver);box(570,216,112,25,cream,umber,gold);
    text(626,207,'J T HOGGARD',gold);text(626,220,'AUDITORIUM',wine);text(626,231,'NEXT WEEK',ink);
    for(let k=573;k<680;k+=7)r(k,241,3,2,gold);
    block(566,216,120,31);
    for(let i=0;i<2;i++){
      const u=i?713:480,v=i?193:405;
      box(u-2,v-53,5,53,steel,ink,cream);
      box(u-8,v-56,17,15,gold,ink,cream);halo(e,u,v-47,30,28,gold);
      block(u-3,v-8,6,8);
    }
    // Cutaway performance hall. Follow either wing round the curtains.
    r(0,0,452,h,ink);
    board(a,9,56,435,260,['#221835','#483356','#50355a','#6d4363']);
    wall(a,8,0,436,61,true);block(0,0,452,61);
    for(let x=22;x<430;x+=63){
      box(x,13,43,36,navy,ink,steel);
      for(let k=0;k<4;k++){r(x+4,18+k*7,35,5,ink);r(x+7,19+k*7,3,2,k%2?gold:cyan);}
      line(x+21,48,x+32,61,ink,2);
    }
    flightCase(a,21,91,56);flightCase(a,77,88,26);flightCase(a,314,93,50);flightCase(a,371,98,42);
    box(89,47,11,17,red,ink,peach);box(88,57,17,8,red,ink,peach);r(88,63,18,2,ink);
    envelope(a,329,64);envelope(a,348,68);
    for(const y of [64,363]){box(442,y,10,y===64?235:111,wood,ink,honey);block(442,y,10,y===64?235:111);}
    for(const x of [452,455,458])r(x,299,2,64,honey);
    board(a,10,304,432,168,['#351b39','#58233f','#652542','#7b3451']);
    board(a,77,148,332,146,theaterWood);box(70,289,346,11,wood,ink,gold);
    steps(a,192,289,111,5,[wood,oak,gold]);
    for(const [x,w] of [[78,145],[276,132]]){
      velvet(a,x,112,w,48);block(x,122,w,38);
    }
    for(const x of [77,381]){
      velvet(a,x,133,29,69);block(x,157,29,45);
      speakers(a,x+6,189);block(x+6,195,19,26);
    }
    piano(a,314,224);
    truss(a,77,112,331);
    for(const x of [171,244,303]){
      const c=x===244?gold:cyan;
      f([[x-4,128],[x+4,128],[x+43,235],[x-43,235]],c+'16');e(x,235,43,11,c+'33');
    }
    // Tape marks on the stage floor and a live mixing desk.
    for(const x of [141,238,281,365]){
      line(x,267,x+6,273,'#f8ddac94');line(x,273,x+6,267,'#f8ddac94');
    }
    box(18,232,71,43,navy,ink,steel);r(23,237,61,11,ink);
    for(let i=0;i<10;i++){
      const u=24+i*6;
      r(u,252,2,18,ink);r(u-1,253+noise(i,0)%13,4,3,i%3?silver:red);
    }
    block(17,232,73,43);
    for(let i=0;i<6;i++){
      const y=333+22*i;
      for(let j=0;j<18;j++){
        const x=21+21*j+(j>=5?22:0)+(j>=9?16:0);
        if(j===8||j===9||(i>3&&j<5))continue;
        const u=x+round(Math.abs(j-8)*.4),v=y-round(Math.abs(j-8)*.9);
        r(u,v+7,20,5,shadow);
        box(u,v-4,16,12,red,ink,peach);box(u-2,v,20,11,wine,ink,rust);
        r(u+1,v+2,13,1,red);r(u-1,v+8,2,2,honey);
      }
    }
    for(const [u,b,h] of [[16,107,90],[145,66,140],[268,177,140]])block(u,320,b,h);
    move((r,e,t)=>{
      for(let i=0;i<10;i++){
        const k=round(4+3*Math.sin(i*11+6*t));
        r(24+i*6,246-k,4,k,k===7?gold:mint);
      }
      for(let i=0;i<16;i++)if((Math.floor(t*4)+i)%3===1)r(573+i*7,241,3,2,ice);
    });
    dust(a,'#ffdf8c98',87,78);
  }

  const deep='#10182e',slate='#253653',storm='#2e4c65',teal='#298d9c',acid='#a8ffe1';
  function horizon(a,level){
    const {r,e,f,w,line,fade}=a;
    fade(0,level,['#151838','#35335d','#694265','#b95268','#fe856e','#ffa468']);
    const cx=a.arena?119:184;
    e(cx,level-35,25,25,gold);
    for(let i=0;i<4;i++)r(cx-27,level-39+i*6,56,1+i,'#d35f6c');
    for(const side of [0,1]){
      for(let x=0;x<w;x+=9){
        const v=level-8-(noise(x,side)% (side?21:34));
        r(x,v,10,level-v,side?slate:violet);
        if(noise(x,side)%3===0){
          r(x+2,v-6,2,6,navy);r(x+2,v-7,1,2,pink);
          for(let y=v+2;y<level;y+=4)r(x+3,y,4,1,side?teal:peach);
        }
      }
    }
    // Cape Fear lift span, cantilevered over the empty port.
    const y=level-7;
    for(let x=0;x<w;x+=16){
      line(x,y,x+8,y-7,ink,2);line(x+8,y-7,x+16,y,ink,2);
    }
    r(0,y,w,4,deep);r(0,y-7,w,1,deep);
    for(const u of [cx-62,cx+62]){
      const v=y-45;
      r(u-7,v,15,3,deep);r(u-4,v-3,8,3,deep);r(u,v-5,1,2,pink);
      for(const x of [u-7,u+5])r(x,v,3,55,deep);
      for(let k=v+3;k<y-10;k+=10){
        line(u-6,k,u+6,k+10,deep);line(u+6,k,u-6,k+10,deep);
      }
      f([[u-14,y+13],[u-7,y+3],[u+8,y+3],[u+14,y+13]],deep);
    }
  }
  function water(a,x,y,w,h){
    const {r,move}=a;
    r(x,y,w,h,'#11233c');
    for(let k=0;k<w*h/29;k++){
      const u=x+noise(k,x)%w,v=y+noise(k,y)%h;
      r(u,v,3+noise(u,v)%11,1,k%6===1?lagoon:slate);
      if(u%126<22)r(u,v,1+k%6,1,k%3===1?'#5fc6de78':'#d66f8470');
    }
    move((r,e,t)=>{
      for(let i=0;i<w/5;i++){
        if(Math.cos(t*2+i)>.46)r(x+noise(i,x)%w+4*Math.sin(t+i),y+noise(i,y)%h,2+i%7,1,i%3?teal:peach);
      }
    });
  }
  function server(a,x,y,w){
    const {r,box,block,move}=a;
    box(x,y-55,w,55,slate,ink,blue);
    for(let i=0;i<6;i++){
      const v=y-50+i*8;
      box(x+3,v,w-6,7,navy,deep,steel);
      r(x+7,v+2,w-21,2,ink);r(x+w-11,v+2,4,2,teal);
    }
    r(x+6,y,w,4,shadow);block(x,y-44,w,44);
    move((r,e,t)=>{
      r(x+w-11,y-48+8*(Math.floor(t*3+x)%6),4,2,cyan);
    });
  }
  function beacon(a,x,y){
    const {r,e,box,block,move}=a;
    e(x,y-1,12,4,deep);box(x-3,y-47,7,46,storm,ink,teal);
    box(x-9,y-53,19,13,slate,ink,blue);
    r(x-7,y-51,15,9,ink);r(x-7,y-52,15,2,teal);
    block(x-6,y-7,12,8);
    move((r,e,t)=>{
      const off=Math.sin(1.3*t+x);
      r(x-2+5*off,y-48,4,4,pink);r(x-1+5*off,y-47,2,1,cream);
      halo(e,x+5*off,y-46,18,13,pink);
      e(x+20*off,y+8,12,3,'#ff668025');
    });
  }
  function river(a){
    const {w,h,r,e,f,line,text,box,block,move}=a;
    horizon(a,85);water(a,0,83,w,29);water(a,0,391,w,121);
    tiles(a,0,108,w,290,deep,slate,storm,32);block(0,0,w,109);
    for(const v of [183,270,368]){
      r(0,v,w,28,navy);r(0,v,w,2,teal);r(0,v+26,w,1,teal);
      for(let u=0;u<w;u+=18)r(u,v+12,10,2,steel);
    }
    for(const x of [234,373,526]){
      r(x,109,34,277,'#19253a');
      for(let y=124;y<382;y+=23){
        line(x+11,y+4,x+17,y,teal,2);line(x+17,y,x+23,y+4,teal,2);
      }
    }
    for(const [x,y] of [[147,273],[251,342],[452,225],[530,111],[612,369]]){
      // Reflected beacons and slabs broken by a century of tides.
      let u=x,v=y;
      for(let j=0;j<10;j++){
        const to=u+noise(x,j)%12-5;
        line(u,v,to,v+4,deep);line(u+1,v,to+1,v+4,storm);
        if(j%3===0)line(u,v,u-11,v+9,deep);
        u=to;v+=4;
      }
    }
    for(const x of [9,96,179,496,686]){
      r(x,388,71,5,ink);r(x,390,71,1,teal);
    }
    // Wooden river walk and the two surviving lengths of pier.
    board(a,0,384,w,30,[deep,slate,navy,storm]);
    for(const [x,b] of [[57,117],[337,109]]){
      board(a,x,407,b,90,[deep,slate,navy,storm]);
      for(const u of [x,x+b-7])for(const y of [424,456,490]){
        box(u,y-11,7,17,storm,ink,teal);r(u+1,y-9,5,2,silver);
      }
    }
    block(0,413,57,99);block(174,413,163,99);block(446,413,322,99);block(0,497,w,15);
    for(const x of [15,193,477,729])beacon(a,x,404);
    // The cafe still has two place settings in the reflection.
    wall(a,26,137,196,77,true);box(22,131,204,11,navy,ink,teal);
    box(46,114,151,26,ink,wood,peach);text(121,122,'OPEN 24 HOURS',peach,2);
    r(50,121,39,11,'#17142aa1');r(53,130,39,1,wine);
    for(const u of [34,155]){
      box(u,156,59,46,lagoon,ink,blue);
      for(let v=158;v<185;v+=4)r(u+1,v,57,2,storm);
      r(u+3,191,52,3,ink);
      for(const x of [u+13,u+35]){
        e(x+3,187,6,3,silver);e(x+3,186,5,2,rust);r(x-1,185,6,1,honey);
        r(x-2,195,10,2,wine);r(x,197,2,6,ink);
      }
    }
    box(100,158,47,55,storm,ink,steel);
    for(let y=162;y<211;y+=4)r(102,y,43,2,navy);
    line(103,176,143,197,wine,4);line(143,176,103,197,wine,4);
    for(let x=21;x<225;x+=13)r(x,144,13,13,x%2?wine:violet);
    r(22,157,208,5,shadow);block(23,133,203,82);
    // Raised drawbridge control and the unmanned sorting office.
    box(233,90,48,36,storm,ink,silver);box(238,94,38,22,navy,deep,teal);
    for(let i=0;i<14;i++)r(241+2*i,111-noise(i,12)%10,2,2,cyan);
    block(233,91,48,34);
    for(const x of [310,354,409,453]){
      const y=x%2?28:37;
      box(x,y,42,77,slate,deep,blue);
      for(let k=0;k<6;k++)r(x+4,y+4+k*9,33,4,deep);
      r(x+8,y-13,3,13,steel);r(x+8,y-15,3,2,pink);
    }
    box(297,58,213,55,storm,deep,blue);
    for(const x of [304,453])server(a,x,116,50);
    box(359,62,88,50,navy,ink,teal);box(375,75,55,37,ink,blue,cyan);
    text(403,66,'DISPATCH',cyan);steps(a,367,109,71,4,[ink,storm,teal]);
    block(297,73,213,39);
    for(let k=0;k<4;k++)server(a,558+45*k,151,42);
    // Dry civic fountain. The remaining clock hands point nowhere.
    e(388,292,56,25,deep);e(388,289,54,25,steel);e(388,287,53,24,storm);
    e(388,287,48,20,ink);e(388,290,42,16,slate);
    for(let i=0;i<20;i++){
      const x=388+round(Math.cos(i*tau/20)*50),y=287+round(Math.sin(i*tau/20)*22);
      r(x,y,3,1,teal);
    }
    box(377,249,22,43,slate,ink,teal);clock(a,388,239,20);
    line(386,220,392,231,navy,2);line(392,231,385,245,navy,2);line(385,245,393,253,navy,2);
    block(337,249,104,68);
    for(const x of [314,468])beacon(a,x,296);
    for(const x of [564,689])server(a,x,286,53);
    box(617,232,73,47,navy,ink,teal);text(653,240,'RSVP',acid,2);
    text(653,259,'PENDING',pink);
    for(let k=0;k<5;k++)r(570+37*k,316,10,13,ink);
    box(552,281,203,38,storm,ink,steel);r(554,287,199,24,deep);
    block(552,248,203,82);
    for(let u=37;u<740;u+=41){
      const v=338+noise(37,u)%36;
      r(u,v,8,1,steel);r(u+2,v+2,9,1,storm);
    }
    move((r,e,t)=>{
      r(376,79+(t*13)%29,53,1,cyan);
      for(let k=0;k<5;k++){
        const x=[141,266,448,502,639][k];
        for(let j=0;j<9;j++){
          const len=2+(noise(k,j)%16),v=320+k*13+j*2;
          r(x+Math.sin(t+k+j)*4-len/2,v,len,1,j%3===1?'#f767744a':'#64e8e535');
        }
      }
      for(let n=0;n<8;n++){
        const u=555+(n*23+Math.floor(t*14))%182;
        r(u,300,15,10,storm);r(u,297,15,10,silver);
        for(let j=0;j<5;j++){
          r(u+1+j,298+j,2,1,lagoon);r(u+12-j,298+j,2,1,lagoon);
        }
        r(u+6,302,3,2,wine);
      }
      for(let i=0;i<6;i++){
        const u=round(390+Math.sin(i*4+t*.6)*325),v=round(34+13*Math.sin(t*1.4+i*4));
        r(u-9,v,19,2,ink);r(u-4,v+1,9,5,slate);r(u-2,v+4,4,2,pink);
        r(u-10,v-2,5,1,steel);r(u+5,v-2,5,1,steel);
      }
      for(let i=0;i<136;i++){
        const u=(noise(i,1)%w+t*26)%w,v=(noise(i,7)%h+t*87)%h;
        r(u,v,1,3,'#9ae9fc60');r(u+1,v+3,1,2,'#9ae9fc45');
      }
    });
  }

  const basalt='#302740',stone='#463a58',rim='#594969',brass='#c58a57';
  function arch(a,x,y,w,h){
    const {r,e,box}=a;
    const radius=w/2;
    for(const [s,c] of [[0,ink],[2,rim],[4,brass],[5,basalt],[8,deep]]){
      e(x,y+radius,radius-s,radius-s,c);
      r(x-radius+s,y+radius,w-2*s,h-radius,c);
    }
    for(let i=0;i<9;i++){
      const u=x+Math.cos(i*Math.PI/8)*(radius-4),v=y+radius-Math.sin(i*Math.PI/8)*(radius-4);
      r(u-1,v-2,3,5,stone);r(u-1,v-2,3,1,silver);
    }
    for(const u of [x-radius,x+radius-8])box(u-1,y+radius,10,6,rim,ink,brass);
  }
  function pillar(a,x,y,h){
    const {box,r,block}=a;
    r(x-14,y-4,41,9,shadow);
    box(x-12,y-h,24,h,basalt,ink,brass);
    for(let u=x-10;u<x+9;u+=5){r(u,y-h,3,h,stone);r(u,y-h,1,h,rim);}
    for(const v of [y-h,y-13]){
      box(x-16,v,32,9,rim,ink,brass);box(x-18,v+7,36,6,stone,ink,brass);
    }
    r(x-6,y-21,12,6,ink);r(x-5,y-20,10,4,brass);
    block(x-16,y-h+17,32,h-16);
  }
  function fire(a,x,y,n){
    const {r,e,box,f,block,move}=a;
    e(x,y,14,4,shadow);box(x-6,y-18,13,19,stone,ink,brass);
    box(x-9,y-5,19,6,basalt,ink,brass);r(x-4,y-16,3,10,brass);
    f([[x-12,y-25],[x+13,y-25],[x+7,y-14],[x-6,y-14]],ink);
    f([[x-10,y-23],[x+11,y-23],[x+6,y-16],[x-5,y-16]],rust);
    r(x-11,y-24,23,2,brass);e(x,y-25,10,2,ink);e(x,y-24,6,1,wine);
    block(x-8,y-14,16,15);
    move((r,e,t,lights)=>{
      if(lights<=n)return;
      const k=Math.floor(t*9+n),u=x+(k%3)-1,v=y-26;
      halo(e,u,v-4,34+k%4,33,peach);
      for(let j=0;j<4;j++){
        const z=u+round(Math.sin(k+j*2)*5);
        r(z,v-9-(k+j*5)%11,1,2,j%2?gold:cream);
        e(z,v-3-j%3,3,4+j%3,red);
      }
      e(u,v-4,5,7,'#ff763a');e(u+1,v-9,3,4+k%4,honey);
      e(u,v-3,4,5,gold);e(u,v-2,2,4,cream);r(x-10,y-24,21,1,gold);
    });
  }
  function dais(a,x,y,w,h){
    const {e,r,line,f}=a;
    e(x,y+5,w+3,h+2,ink);
    for(const [n,c] of [[0,wood],[1,brass],[3,stone],[5,basalt],[9,brass],[10,stone],[19,basalt],[21,rim],[22,basalt]]){
      e(x,y,w-n,h-round(n*.7),c);
    }
    for(let i=0;i<60;i++){
      const angle=i*tau/60,c=Math.cos(angle),s=Math.sin(angle);
      const u=x+c*(w-12),v=y+s*(h-9),l=i%5===0?7:2;
      line(u,v,u-c*l,v-s*l,brass,i%5===0?2:1);
    }
    // The seal on a never-delivered envelope, inlaid in the stone.
    f([[x-35,y-13],[x+35,y-13],[x,y+8]],stone);
    line(x-35,y-13,x,y+8,brass);line(x+35,y-13,x,y+8,brass);
    for(const u of [x-35,x+35])line(u,y-13,u,y+18,stone,2);
    r(x-35,y+18,71,1,stone);e(x,y+6,7,5,wine);e(x,y+6,3,2,rust);
  }
  function archives(a,x,y,rows){
    const {box,r,block}=a;
    box(x,y,66,17*rows+4,stone,ink,brass);
    for(let j=0;j<rows;j++)for(let i=0;i<2;i++){
      const u=x+2+i*31,v=y+3+j*17;
      box(u,v,31,16,j%2?basalt:stone,ink,rim);
      r(u+10,v+3,12,5,brass);r(u+11,v+4,10,3,cream);r(u+8,v+10,15,2,ink);
    }
    block(x,y+12,66,17*rows-8);
  }
  function bureau(a){
    const {r,e,w,h,box,f,text,line,block,move}=a;
    tiles(a,0,0,w,h,ink,basalt,stone,32);block(0,0,w,66);
    for(const x of [0,464]){
      r(x,0,48,h,deep);
      for(let y=0;y<h;y+=32)box(x,y,48,31,basalt,ink,stone);
      block(x,0,48,h);
    }
    for(let x=66;x<486;x+=76){
      arch(a,x,6,66,69);
      for(let u=-16;u<=16;u+=8){
        const top=17+Math.abs(u);
        r(x+u-2,top,5,69-top,navy);r(x+u-1,top,2,69-top,steel);
      }
    }
    for(const x of [103,409]){
      for(let i=0;i<3;i++)pillar(a,x,132+i*69,61);
    }
    clock(a,256,37,31);
    box(176,59,160,14,ink,wood,brass);text(256,64,'BUREAU OF SOCIAL DISTANCE',gold);
    for(const x of [133,342]){
      f([[x,6],[x+37,6],[x+37,88],[x+19,71],[x,88]],wine);
      for(const u of [x+3,x+33])r(u,7,1,75,brass);
      box(x+8,35,22,17,wine,brass);line(x+9,36,x+19,44,gold);line(x+28,36,x+19,44,gold);
    }
    dais(a,256,161,129,86);
    for(let i=0;i<6;i++){
      const theta=tau*(i+.5)/6;
      fire(a,256+round(146*Math.sin(theta)),161-round(95*Math.cos(theta)),6+i);
    }
    // A broad split stair with a landing and two ways around the runner.
    for(const [x,w] of [[46,126],[340,126]]){
      box(x,269,w,15,basalt,ink,brass);box(x-2,266,w+4,8,stone,ink,brass);
      block(x,266,w,18);
    }
    steps(a,173,266,166,6,[ink,stone,rim]);
    rug(a,201,304,110,327,basalt,wine,brass);
    for(let y=321;y<610;y+=27){
      for(const x of [215,296])r(x,y,2,8,brass);
    }
    for(const [x,y] of [[118,523],[390,449],[256,382]]){
      e(x,y,33,20,ink);e(x,y,31,19,brass);e(x,y,29,18,wine);e(x,y,22,14,basalt);
      for(let n=0;n<8;n++)r(x+26*Math.sin(n*tau/8),y+16*Math.cos(n*tau/8),3,2,gold);
    }
    archives(a,69,290,3);archives(a,371,290,4);
    move((r,e,t)=>{
      if(Math.sin(4*t)>.1){r(114,327,4,2,pink);halo(e,116,328,6,4,pink);}
    });
    for(const x of [53,395])archives(a,x,551,4);
    for(let k=0;k<7;k++){
      const x=70+noise(k,2)%57,y=384+noise(4,k)%59;
      envelope(a,x,y);
    }
    for(const [u,v] of [[76,494],[152,491],[348,420],[424,417]]){
      for(const x of [u,u+5]){
        e(x,v,1,3,brass);r(x-1,v+4,3,2,brass);
      }
    }
    for(let i=0;i<3;i++){
      const y=573-i*109;
      for(let j=0;j<2;j++){
        const x=j?337:175;
        pillar(a,x,y-10,56);fire(a,x,y,i*2+j);
      }
    }
    dust(a,'#ffda9944',89,20);
  }

  function tree(a,x,y){
    const {r,e,box,f,block,move}=a;
    e(x,y,43,8,shadow);box(x-10,y-32,21,31,wood,ink,honey);
    for(let i=0;i<4;i++){
      const v=y-91+i*15,b=20+i*6;
      f([[x,v-6],[x-b,v+29],[x-4,v+23],[x+11,v+29],[x+b,v+27]],pine);
      f([[x,v-7],[x-b+2,v+25],[x-4,v+18],[x+11,v+24],[x+b-3,v+23]],leaf);
      f([[x,v-6],[x-b+7,v+21],[x-3,v+14],[x+4,v+16]],'#659954');
      for(let j=-3;j<=3;j++){
        const u=round(x+j*(b-5)/4),w=v+18-round(j*j/2);
        r(u-1,w-1,4,4,i%2?wine:pine);r(u,w,2,2,[gold,pink,cyan][(j+3+i)%3]);
      }
    }
    for(const [u,c] of [[-32,red],[-13,blue],[3,wine],[22,leaf]]){
      const v=y-(u%4===0?20:14);
      box(x+u,v,18,y-v+1,c,ink,cream);r(x+u+8,v,2,y-v,gold);r(x+u,v+6,18,2,gold);
      e(x+u+6,v-1,3,1,gold);e(x+u+12,v-1,3,1,gold);
    }
    halo(e,x,y-98,19,18,gold);
    f(Array.from({length:10},(_,j)=>[round(x+Math.sin(j*tau/10)*(j%2?4:9)),round(y-98-Math.cos(j*tau/10)*(j%2?4:9))]),gold);
    block(x-31,y-41,67,43);
    move((r,e,t)=>{
      for(let k=0;k<4;k++){
        const j=(Math.floor(3*t)+k*3)%7-3,u=round(x+j*(15+k*6)/4),v=y-73+k*15-round(j*j/2);
        e(u,v,1,1,cream);r(u-2,v,5,1,cream);r(u,v-2,1,5,cream);
      }
    });
  }
  function garland(a){
    const {r,e,w,move}=a;
    for(let i=10;i<w-9;i++){
      const y=10+round(4*Math.cos(i*.095));
      r(i,y,1,3,pine);if(i%4===0)r(i,y,2,2,leaf);
      if(i%11===0)e(i,y+4,2,2,[peach,gold,cyan][i%3]);
    }
    move((r,e,t)=>{
      for(let i=11;i<w-9;i+=11){
        const y=14+round(4*Math.cos(i*.095));
        if(Math.sin(i+t*3)>.25)r(i,y,1,2,cream);
      }
    });
  }
  function reunion(a){
    const {r,e,box,block,line}=a;
    home(a,true);garland(a);tv(a,402,77);
    // A group portrait in a gilt frame above the mantel.
    box(289,20,56,35,honey,umber,gold);box(292,23,50,29,navy,wood,cream);
    for(let j=0;j<6;j++){
      const u=298+j*7,v=j===2?42:37;
      r(u-3,v+2,7,49-v,[mint,red,cyan,gold,steel,pink][j]);
      e(u,v-3,3,4,j===5?gold:wood);r(u-2,v-4,5,5,j===2?honey:cream);
      r(u-2,v-3,1,1,ink);r(u+1,v-3,1,1,ink);
    }
    box(285,57,65,7,oak,umber,gold);
    tree(a,233,112);
    rug(a,26,98,162,99,wine,wood,honey);
    for(const [x,y,w,h] of [[23,88,37,91],[65,151,113,33]]){
      const tall=h>w;
      r(x+5,y+4,w,h,shadow);box(x,y,w,h,'#cf9583',umber,cream);
      for(let k=0;k<3;k++){
        const u=x+(tall?5:k*34+6),v=y+(tall?k*27+4:4);
        box(u,v,tall?31:34,tall?27:26,'#fff6d5','#bf8774',ice);
        if(tall)r(u+1,v+1,6,25,'#f1ceb0');
        else r(u+1,v+19,32,6,'#f1ceb0');
      }
      block(x,y,w,h);
    }
    for(const [x,y,c] of [[37,112,blue],[146,161,red]]){
      box(x,y,15,13,c,wood,cream);r(x+2,y+5,11,2,honey);
    }
    box(83,104,68,29,wood,ink,gold);box(81,99,72,27,oak,umber,gold);
    e(104,110,12,7,cream);
    for(const x of [98,104,110])e(x,110+(x===104?3:-1),3,2,honey);
    envelope(a,120,106);r(139,108,7,8,cream);r(140,108,5,2,wood);
    block(81,99,72,34);
    // Six places, six mugs. Nobody has to go home early this time.
    rug(a,291,133,139,95,pine,lagoon,honey);
    box(304,153,111,55,wood,ink,gold);box(302,147,115,54,oak,ink,honey);
    for(let i=0;i<6;i++){
      const u=322+i%3*36,v=160+(i>2?27:0);
      e(u,v,10,6,cream);e(u,v,7,4,honey);e(u,v,5,2,rust);
      r(u+11,v-4,2,8,silver);box(u-15,v-8,7,8,i%2?red:blue,ink,cream);
    }
    r(307,171,104,4,leaf);
    for(let k=0;k<9;k++){r(314+k*11,171,2,2,red);r(317+k*11,173,2,2,gold);}
    block(302,147,115,61);
    for(let k=0;k<3;k++)box(440+8*k,89,9,47,[oak,wood,umber][k],ink,honey);
    for(const y of [88,132])line(438,y,460,y,gold,2);
    block(440,88,24,49);
    dust(a,'#ffe5a080',50,76);
  }
  function stage(a,index){
    const {r,e,w,h,box,text}=a;
    if(index===0||index===5){
      home(a,index===5);tv(a,268,69);
      if(index===5){garland(a);tree(a,81,88);}
      else{speakers(a,57,39);speakers(a,76,39);}
      rug(a,49,103,254,76,index?wine:lagoon,umber,honey);
      dust(a,'#ffdfa76e',30,74);
    }else if(index===1){
      campusSky(a,false);facade(a,0,11,352);
      tiles(a,0,70,w,h-70,'#bc9a6b','#d6b379','#e4c889',28);
      for(const x of [18,226])lockerBank(a,x,74,8);
      box(136,14,79,58,navy,ink,silver);clock(a,176,34,15);
      text(176,53,'ROLAND-GRISE',gold);steps(a,140,68,72,3);
      dust(a,'#fff9bf99',26,73);
    }else if(index===2){
      board(a,0,47,w,h-47,theaterWood);
      velvet(a,0,0,w,69);truss(a,0,16,w);
      box(116,31,120,22,ink,wood,gold);text(176,38,'HOGGARD',cream,2);
      speakers(a,6,44);speakers(a,327,44);
      dust(a,'#ffdfaa8e',43,67);
    }else if(index===3){
      horizon(a,66);water(a,0,64,w,21);tiles(a,0,85,w,h-85,deep,navy,slate,32);
      server(a,4,79,48);server(a,302,79,46);
      for(let j=0;j<11;j++)r(32*j,148,17,2,storm);
      dust(a,'#67f0ed6a',35,48);
    }else{
      tiles(a,0,0,w,h,ink,basalt,stone,24);
      for(let u=16;u<350;u+=40)arch(a,u,5,38,56);
      clock(a,176,37,26);dais(a,176,135,149,66);
      for(let k=0;k<6;k++)fire(a,26+k*60,70,k);
      for(let k=0;k<6;k++)fire(a,k%2?338:14,98+43*Math.floor(k/2),6+k);
    }
  }
  return {get,arena};
})();
