/* Two branches of the same game shop. The street in this version of
   Manhattan keeps both bronze sculptures together, facing each other. */
'use strict';
window.FarmGameStop=(()=>{
  const ink='#15162b',deep='#252444',blue='#39466b',steel='#7a89a8',mist='#bad5de',
    white='#fff8dc',cream='#ffe3a4',gold='#ffbd53',red='#e83346',light='#ff6870',wine='#932348',
    pool='#159299',mint='#7af6dd',violet='#8463dd';
  function logo(a,x,y,s){
    a.text(x-8*s,y,'GAME',white,s);
    a.text(x+9*s,y,'STOP',light,s);
  }
  function pad(a,x,y){
    const {r,e}=a;
    for(const i of [-1,1]){
      e(x+7*i,y+2,6,7,ink);e(x+7*i,y+2,5,6,mist);e(x+7*i,y,5,5,white);
    }
    r(x-7,y-5,14,10,white);r(x-8,y-3,2,7,deep);r(x-10,y-1,6,3,deep);
    r(x-2,y+2,4,1,steel);e(x+6,y+1,1,1,red);e(x+9,y-1,1,1,pool);
  }
  function clock(a,x,y,s){
    const {e,line,r}=a;
    e(x,y,s+2,s+2,ink);e(x,y,s+1,s+1,gold);e(x,y,s,s,cream);e(x,y,s-1,s-1,white);
    for(const i of [-1,1]){
      r(x-1,y+i*(s-1),3,1,wine);r(x+i*(s-1),y-1,1,3,wine);
    }
    line(x,y,x,y-s+3,deep,2);line(x,y,x+s*.5,y+s*.25,deep,2);r(x,y,2,2,red);
  }
  // A row of illustrated boxes with little white price stickers.
  function rack(a,x,y,n,seed){
    const {r,box}=a;
    box(x-2,y-17,n*8+4,19,ink,blue);
    for(let i=0;i<n;i++){
      const u=x+i*8,c=[red,violet,pool,blue,steel,gold][(i*5+seed)%6];
      r(u,y-14,7,14,c);r(u,y-14,1,14,'#ffffff64');r(u+1,y-13,5,2,white);
      r(u+1,y-9,4,5,deep);r(u+2,y-8,3,3,i%2?gold:mint);r(u+4,y-3,3,2,white);
    }
    r(x-3,y,n*8+6,3,steel);r(x-3,y,n*8+6,1,mist);
  }
  function ticker(a,x,y){
    const {r,box,text,line}=a;
    box(x-21,y-18,42,37,ink,steel,mist);text(x,y-14,'GME 2021',mint);
    for(let i=-1;i<3;i++)r(x-18,y+3+i*5,36,1,deep);
    const tape=[10,8,11,7,9,7,1,4,-5,6,1,-2,5];
    for(let i=1;i<tape.length;i++)line(x-21+i*3,y+tape[i-1],x-18+i*3,y+tape[i],tape[i]>tape[i-1]?light:mint,2);
  }
  function front(a,x,y,ny=false,open=true){
    const {box,r,f,text}=a;
    box(x-85,y-97,170,98,blue,ink,mist);
    for(let i=-4;i<5;i++)r(x+i*20,y-85,1,81,deep);
    box(x-82,y-92,164,24,ink,deep,steel);
    logo(a,x,y-87,3);
    pad(a,x-65,y-80);pad(a,x+65,y-80);
    r(x-84,y-68,168,4,wine);r(x-84,y-68,168,2,light);r(x-81,y-64,162,3,deep);
    for(const i of [-1,1]){
      const u=x+i*53;
      box(u-27,y-61,54,54,ink,deep,steel);box(u-25,y-59,50,49,blue,ink,mint);
      if(i===-1){
        box(u-21,y-55,42,41,wine,ink,light);
        clock(a,u,y-41,10);text(u,y-24,'ON TIME',white);
      }else if(ny)ticker(a,u,y-34);
      else{
        rack(a,u-20,y-36,5,1);rack(a,u-20,y-15,5,4);
      }
      f([[u-24,y-56],[u-9,y-56],[u-24,y-24]],'#dafcff3b');
      f([[u+21,y-11],[u+8,y-11],[u+21,y-40]],'#bdfaff24');
      r(u-27,y-8,54,2,mist);r(u-27,y-6,54,3,deep);
    }
    box(x-23,y-61,46,61,ink,ink,steel);
    for(const i of [-1,1]){
      const u=x+i*10;
      box(u-9,y-57,19,55,pool,steel,mint);
      r(u-7,y-54,15,47,deep);r(u-7,y-54,15,24,blue);
      f([[u-7,y-54],[u+7,y-54],[u-7,y-40]],'#9edbea55');
      r(u-6*i,y-31,2,13,cream);r(u-8,y-10,16,3,steel);
    }
    if(open){box(x-14,y-55,28,12,wine,ink,light);text(x,y-52,'OPEN',white);}
    r(x-24,y-2,48,3,steel);r(x-26,y+1,52,2,mist);
  }

  // A waxy dark patina in the recesses, worn to bright bronze at the tips.
  const dark='#291c29',shadow='#5a3434',bronze='#965135',copper='#d88347',gleam='#ffc56a';
  function plinth(a,x,y,width){
    a.e(x,y-2,width/2+3,6,'#19122791');
    a.box(x-width/2,y-10,width,10,blue,ink,mist);
    a.r(x-width/2+3,y-11,width-6,3,steel);
    a.r(x-11,y-6,22,4,bronze);a.r(x-11,y-6,22,2,gleam);
  }
  function bull(a,x,y){
    const {d,f,e,r,line}=a;
    plinth(a,x,y,110);
    d.save();d.translate(x,y-11);
    // Back pair of legs and a curling tail.
    for(const dx of [-18,29]){
      f([[dx-7,-37],[dx+1,-22],[dx-5,-4],[dx+2,-4],[dx+6,0],[dx-12,0],[dx-9,-18],[dx-19,-35]],dark);
      line(dx-5,-29,dx,-20,shadow,3);
    }
    for(const [size,c] of [[6,dark],[3,copper]]){
      const path=[[-39,-38],[-52,-52],[-49,-64],[-40,-68],[-38,-61],[-43,-55]];
      for(let i=1;i<path.length;i++)line(...path[i-1],...path[i],c,size);
    }
    f([[-44,-58],[-48,-49],[-38,-54]],dark);
    // Haunch, the line of the spine, front shoulder.
    f([[-42,-30],[-39,-49],[-19,-50],[-4,-53],[6,-57],[21,-54],[37,-34],[16,-17],[-11,-15]],dark);
    e(-30,-36,17,20,dark);e(-29,-37,15,17,bronze);
    e(-7,-34,24,17,shadow);e(10,-36,21,22,dark);e(10,-36,19,20,bronze);
    f([[-34,-50],[-16,-48],[-1,-52],[10,-56],[20,-52],[8,-48],[-15,-39],[-34,-43]],copper);
    f([[-43,-41],[-40,-49],[-32,-53],[-25,-52],[-34,-48]],gleam);
    f([[-44,-34],[-29,-40],[-16,-30],[-25,-23],[-38,-15],[-36,-4],[-29,-3],[-26,1],[-45,1],[-46,-17],[-39,-24]],dark);
    f([[-43,-36],[-34,-42],[-24,-33],[-28,-27],[-41,-17],[-41,-5],[-44,-5],[-44,-17],[-39,-26]],bronze);
    f([[-43,-37],[-38,-45],[-27,-38],[-37,-39],[-42,-26]],copper);
    f([[0,-37],[18,-42],[29,-19],[16,-8],[14,-4],[21,1],[6,1],[5,-12],[9,-20],[2,-22]],dark);
    f([[3,-42],[12,-45],[22,-21],[12,-10],[11,-5],[8,-5],[11,-21],[5,-26]],bronze);
    f([[-7,-36],[-3,-49],[10,-55],[20,-51],[9,-50],[0,-41],[3,-29]],gleam);
    f([[2,-39],[10,-47],[16,-44],[9,-40],[11,-28]],copper);
    // Head turned into the charge, with the far horn seen over its brow.
    f([[34,-40],[49,-44],[56,-57],[55,-37],[43,-31]],dark);
    f([[37,-38],[50,-43],[55,-54],[52,-39],[41,-35]],gleam);
    f([[15,-40],[29,-48],[45,-44],[51,-27],[57,-17],[52,-9],[36,-8],[19,-21]],dark);
    f([[19,-38],[31,-46],[43,-42],[47,-26],[53,-17],[43,-12],[26,-23]],bronze);
    f([[25,-40],[38,-44],[44,-39],[36,-38],[31,-36]],copper);
    f([[33,-30],[46,-34],[43,-30],[38,-26]],dark);r(39,-31,3,2,cream);
    f([[22,-31],[8,-36],[14,-28],[24,-26]],shadow);
    f([[25,-34],[12,-46],[10,-59],[18,-48],[30,-43],[32,-36]],dark);
    f([[27,-36],[14,-46],[11,-58],[19,-48],[30,-42]],gleam);
    e(48,-17,11,8,dark);e(48,-18,9,6,copper);r(43,-22,9,2,gleam);
    for(const j of [46,54])e(j,-18,1,2,dark);
    d.restore();
  }
  function girl(a,x,y){
    const {d,f,e,line,r}=a;
    plinth(a,x,y,40);
    d.save();d.translate(x,y-11);
    for(const i of [-1,1]){
      f([[i*3,-23],[i*8,-22],[i*12,-4],[i*14,0],[i*4,0],[i*4,-3],[i*7,-5]],dark);
      line(i*5,-18,i*9,-5,copper,2);
      f([[i*4,-39],[i*15,-32],[i*8,-23],[i*4,-24],[i*9,-32],[0,-35]],dark);
      line(i*6,-38,i*12,-32,copper,2);line(i*12,-31,i*7,-25,bronze,2);
    }
    f([[-7,-37],[-2,-43],[7,-38],[6,-25],[13,-17],[5,-16],[-11,-18],[-6,-28]],dark);
    f([[-6,-36],[-2,-41],[5,-38],[4,-28],[-4,-28]],bronze);
    f([[-6,-36],[-3,-40],[3,-37],[-3,-36],[-4,-32]],gleam);
    f([[-4,-26],[4,-26],[10,-19],[-8,-20]],bronze);
    line(-3,-25,-6,-20,copper,2);line(1,-26,2,-21,copper,2);
    e(-2,-47,8,8,dark);e(6,-52,3,3,shadow);e(10,-50,5,3,bronze);
    f([[10,-53],[19,-47],[14,-47],[20,-42],[11,-45],[7,-50]],shadow);
    r(9,-53,5,2,copper);e(-3,-47,6,6,bronze);
    f([[-9,-50],[-12,-46],[-10,-46],[-9,-42],[-4,-41],[-3,-48]],copper);
    f([[-10,-50],[-7,-54],[1,-55],[5,-52],[4,-45],[-2,-50]],shadow);
    r(-7,-53,7,2,copper);r(-9,-49,3,2,dark);r(-10,-45,2,1,gleam);
    d.restore();
  }
  function statue(id){
    const {show,text,canvas}=FarmPage,b=id==='bull';
    const room=show(b?'Charging Bull':'Fearless Girl',
      canvas(204,91,'Two bronze figures. A girl with her hands on her hips stands nose to nose with a bull.')+
      text(b?'They put him on Wall Street, pointed him at a video game store and expected the market to behave itself. In January 2021.':'The bull has had his head down for years. She’s still waiting for him to say it to her face.'),
      [['Walk to GameStop',()=>{closeModal();FarmGame.walkTo({kind:'portal',id:'gamestop'});},'gamestop'],
       ['Step away',closeModal,'leave']]);
    const a=FarmPlacesArt.kit(room.querySelector('canvas'));
    a.fade(0,91,[deep,blue,steel]);a.r(0,71,204,20,blue);
    bull(a,73,84);girl(a,168,84);
  }

  function inside(a,ny){
    const {r,box,e,f,text,w,h}=a,trim=ny?pool:violet;
    r(0,0,w,h,ink);
    for(let i=0;i<8;i++)for(let j=0;j*30<w;j++){
      const u=j*30,v=88+i*20;
      r(u,v,29,19,(i+j)%2?blue:'#475376');
      r(u,v,29,1,'#ffffff26');r(u+2,v+2,10,1,'#ffffff14');
    }
    // Ribbed sales wall, ribbon of light and a hanging logo.
    box(0,2,w,94,deep,ink,steel);
    for(let y=7;y<94;y+=5)r(3,y,w-6,1,blue);
    r(0,27,w,9,wine);r(0,27,w,3,light);r(0,31,w,2,red);
    for(const x of [14,w-76]){
      box(x,10,61,8,steel,ink);r(x+2,11,57,4,white);
      f([[x+2,18],[x+56,18],[x+72,92],[x-12,92]],'#ffefda14');
    }
    box(27,4,166,34,ink,blue,mist);
    logo(a,110,13,3);
    pad(a,45,19);pad(a,175,19);
    for(const x of [2,137]){
      box(x,38,81,58,ink,blue,steel);
      for(let i=0;i<3;i++)rack(a,x+5,54+i*19,9,i+(x%5));
      r(x,94,81,5,ink);r(x,95,81,1,trim);
    }
    // A framed ticker at one branch, an unreasonably big clock at the other.
    box(83,42,54,53,trim,ink,steel);
    box(87,46,46,45,deep,ink,blue);
    if(ny)ticker(a,110,68);else clock(a,110,68,16);
    box(83,90,54,11,ink,deep);
    text(110,93,ny?'WALL ST':'PLAZA',mint);
    // Register, glass counter and trade-in stack.
    e(50,135,45,8,'#14122899');
    box(9,102,81,35,deep,ink,steel);
    box(6,99,87,12,steel,ink,mist);
    box(14,115,71,17,wine,ink,light);
    text(50,121,'CHECKOUT',white);
    box(16,95,38,9,deep,ink,mist);
    box(19,76,32,20,deep,ink,steel);
    box(22,79,26,13,ink,blue,mist);text(35,83,'PLAY',mint);
    for(let j=0;j<3;j++)box(61+(j%2)*3,99-5*j,21,6,[violet,pool,red][j],ink,white);
    // Featured shelf, with one cart playing on the store's demo CRT.
    e(170,136,44,8,'#14122899');
    box(129,73,82,62,trim,ink,mint);
    box(133,77,74,34,deep,ink,steel);
    rack(a,138,129,8,4);
    box(143,62,54,36,blue,ink,steel);
    box(146,65,48,30,ink,deep,mist);
    clock(a,170,80,9);
    box(133,96,74,18,wine,ink,light);text(170,100,'ON TIME',white,2);
    // Sloped cases along both walls leave a broad, clear aisle to the door.
    for(const x of [6,173]){
      e(x+21,204,22,6,'#14122899');
      box(x,160,41,44,deep,ink,steel);
      rack(a,x+5,178,4,2);rack(a,x+5,198,4,3);
    }
    box(60,202,100,35,ink,deep,blue);
    r(64,206,92,2,red);r(64,232,92,2,red);
    text(110,213,ny?'WALL STREET':'MALL',white);
    f([[105,222],[115,222],[110,228]],gold);
  }
  function make(id){
    const ny=id==='exchange-gamestop',w=220,h=238,spawn={x:110,y:177,face:'up'};
    const canvas=Object.assign(document.createElement('canvas'),{width:w,height:h});
    inside(FarmPlacesArt.kit(canvas),ny);
    const targets=[{kind:'portal',id:'exit',dir:'down',x:110,y:219,arrival:spawn,
      to:ny?'exchange-street':'food-plaza',label:ny?'Back to Wall Street':'Back to Garden Plaza · Food court',
      hitbox:{x:59,y:201,w:102,h:37}}];
    function look(id,label,x,y,bx,by,w,h){
      targets.push({kind:'look',id,label,x,y,dir:'up',gameStop:true,mall:!ny,exchange:ny,hitbox:{x:bx,y:by,w,h}});
    }
    look('counter','GameStop checkout · On Time',50,147,6,38,77,100);
    look('shelf','On Time · Cartridge shelf',170,147,137,38,77,100);
    look('frame',ny?'January 2021, framed':'The lunch clock',110,111,83,42,54,60);
    const blocks=[
      {key:'counter',x:6,y:99,w:87,h:38},{key:'shelf',x:129,y:96,w:82,h:39},
      {key:'left',x:6,y:160,w:41,h:44},{key:'right',x:173,y:160,w:41,h:44}
    ];
    const moving=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {name:ny?'GameStop · Wall Street':'GameStop · Independence Mall',w,h,targets,blocks,
      seats:[{x:93,y:149,face:'down',fixed:true}],spawn,spots:{},bounds:{x:9,y:102,w:w-18,h:125},
      paint(d,p,n){
        d.drawImage(canvas,0,0);
        if(!moving)return;
        for(let i=0;i<6;i++)p.rect(149,68+((i+Math.floor(n*16))%24),42,1,'#d5fff928');
        p.rect(47,97,3,2,Math.floor(n*2)%2?mint:pool);
      }};
  }
  function locals(id,local){
    const ny=id==='exchange-gamestop';
    return [{...local(id+'-clerk',ny?'Dee':'Kit',ny?29:24,ny?'Female':'Male',ny?5:2,
      {shirtColor:'#d02c39',glasses:ny?1:0,facial:0}),mall:!ny,exchange:ny?'gamestop':'',gameStop:true}];
  }
  function offer(title,line){
    return FarmPage.scene(title,line,[['See On Time',()=>FarmCartridge.shop(),'shop'],['Keep browsing',closeModal,'leave']]);
  }
  function meet(p){
    return offer(p.name,p.mall?'“If you hear a beeping sound, that’s my lunch. Or the game. Either way, you’ve got about thirty seconds.”':
      '“Guy came in and asked how many shares I had left. I told him it was a single-player game.”');
  }
  function use(o){
    if(o.id==='frame')return o.mall?
      offer('The lunch clock','It runs five minutes fast. It’s the only way Kit can make it back from the food court on time.'):
      offer('January 2021','The chart goes straight up, then straight down. There’s a little note on the glass. “Still only worth $3.50 in store credit.”');
    return FarmCartridge.shop();
  }
  return {front,bull,girl,statue,make,locals,meet,use};
})();
