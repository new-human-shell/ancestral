/* A little glimpse of the dining room from the market aisle. Counter,
   limestone and the red wood paneling repeat inside at full scale. */
'use strict';
window.FarmBBQArt=(()=>{
  const ink='#301f27',iron='#252329',steel='#6e696b',silver='#c4c2b9',glint='#fffae2',
    straw='#fbd788',honey='#f7af3b',oak='#8c4629',sienna='#6e3124',red='#c22a2a',wine='#7c2527';
  const grain=(x,y)=>FarmArt.noise(x,y);
  function slab(p,x,y,w,h,base,top,edge=ink){
    const r=p.rect;
    r(x,y,w,h,edge);r(x+1,y+1,w-2,h-2,base);r(x+1,y+1,w-2,1,top);
  }
  function boards(p,x,y,w,h,light=false){
    const r=p.rect;
    r(x,y,w,h,light?'#a92728':'#6a1d26');
    for(let i=0;i<h-3;i+=4){
      const j=grain(x,y+i);
      r(x,y+i,w,3,(light?['#e64236','#e4392d','#dd322c']:['#b02429','#b82928','#a72427'])[j%3]);
      r(x,y+i,w,1,light?'#fa5943':'#d44532');
      r(x+j%(w-6),y+i+2,5,1,light?'#cc322e':'#95292b');
    }
  }
  function limestone(p,x,y,w,h){
    const r=p.rect;
    r(x,y,w,h,'#ad8060');
    for(let j=0;j<h;j+=4){
      for(let i=0;i<w;){
        const n=grain(x+i,y+j),len=Math.min(w-i,n%11+6);
        r(x+i,y+j,len-1,3,['#eac59a','#f8d7ac','#ffe2b7','#edcda5','#dab18d'][n%5]);
        r(x+i,y+j,len-1,1,'#fff0ca');
        if(len>5)r(x+i+2,y+j+2,3,1,'#cc926d70');
        i+=len;
      }
    }
  }
  // Bold squared-off lettering and a kicked-out Q, at the scale of the sign.
  function letters(p,x,y,s,face,side){
    const glyphs=['11110 11001 11001 11110 11001 11001 11110',
      '11110 11001 11001 11110 11001 11001 11110','01110 11001 11001 11001 11101 11011 01111'];
    function draw(dx,dy,c){
      glyphs.forEach((word,n)=>word.split(' ').forEach((row,i)=>{
        for(let j=0;j<5;j++)if(row[j]==='1')p.rect(x+(6*n+j)*s+dx,y+i*s+dy,s,s,c);
      }));
      p.rect(x+17*s+dx,y+6*s+dy,s,s,c);
    }
    draw(0,2,side);draw(-1,1,side);draw(0,0,face);
  }
  function screen(p,x,y,w,h,n){
    const r=p.rect;
    slab(p,x,y,w,h,'#fff1cb','#c4e0e5');
    r(x+1,y+2,w-2,3,n%2?red:sienna);
    for(let i=0;i<3;i++)r(x+3+i*5,y+3,3,1,glint);
    for(let i=0;i<4;i++){
      r(x+2,y+6+i*2,w-14-i%3,1,i===2?red:'#936651');
      r(x+w-11,y+6+i*2,1,1,oak);
    }
    r(x+w-9,y+6,6,7,'#ffbf60');
    p.ellipse(x+w-6,y+9,3,2,'#86352c');r(x+w-7,y+8,3,1,honey);r(x+w-9,y+12,3,1,'#67812e');
  }
  function entrance(p,text){
    const {rect:r,poly:f,ellipse:e}=p;
    // A red canopy, tall stone piers and three lit menu boards through the door.
    r(9,55,85,89,ink);
    for(const x of [10,81]){
      limestone(p,x,86,12,56);r(x,86,3,55,'#79422a66');r(x-1,141,14,3,sienna);
    }
    r(22,87,59,54,'#4d2c26');limestone(p,24,95,55,28);
    r(25,97,53,14,ink);
    for(let i=0;i<4;i++){
      const x=26+i*13;
      r(x,98,12,11,'#fff2d8');r(x,98,12,3,i%2?red:'#933125');
      r(x+1,99,5,1,straw);r(x+1,102,7,1,oak);r(x+1,104,6,1,oak);
      e(x+8,106,2,1,red);
    }
    r(23,111,57,11,'#50342b');r(24,112,55,4,'#926047');
    for(const x of [29,49,65]){
      r(x,113,7,5,ink);r(x+1,114,5,3,'#7cc7cd');r(x+3,118,1,2,iron);
    }
    boards(p,23,121,57,12);limestone(p,42,121,18,12);
    slab(p,23,118,57,4,oak,straw);
    f([[23,133],[80,133],[91,145],[11,145]],'#f3c17b');
    f([[36,133],[68,133],[102,182],[7,182]],'#ffd88d59');
    for(const x of [29,51,73]){
      r(x-3,90,7,2,'#ffffc1');
      e(x,94,10,6,'#ffcf552b');e(x,92,6,3,'#ffce6945');
    }
    slab(p,6,53,91,37,wine,red);boards(p,8,55,87,32,true);
    r(9,55,85,1,'#ff9c65');r(10,87,83,2,'#91202b');
    text(p,24,62,'TRUE',wine);text(p,25,61,'TRUE',glint);
    text(p,25,72,'TEXAS',wine);text(p,26,71,'TEXAS','#ffef64');
    r(12,80,9,1,honey);r(17,79,11,1,'#ffe462');r(24,78,11,1,'#ffe462');
    letters(p,39,60,3,glint,'#752228');
    // Along the floor a runner leads right up into the restaurant.
    f([[32,137],[70,137],[77,171],[25,171]],wine);
    f([[34,138],[68,138],[74,169],[28,169]],'#c5382b');
    for(const x of [32,70])r(x,169,3,1,straw);
    for(const x of [12,80]){
      r(x,122,11,18,ink);r(x+1,123,9,14,'#9a3928');
      r(x+2,124,7,1,glint);r(x+3,127,5,1,honey);r(x+2,129,7,1,straw);
      r(x+3,131,5,1,glint);r(x+2,134,7,1,straw);
    }
  }
  function arrows(p,t){
    for(let j=0;j<3;j++){
      const y=141+j*9;
      const c=Math.floor(t*3+j)%3===0?'#fffef0':'#ffd77a';
      p.poly([[41,y+6],[51,y],[61,y+6],[55,y+6],[51,y+4],[47,y+6]],c);
    }
  }
  function pendant(p,x,y){
    const {rect:r,poly:f,ellipse:e}=p;
    r(x,4,1,y-4,iron);r(x-2,y-5,5,4,iron);
    f([[x-4,y-2],[x+4,y-2],[x+10,y+5],[x-10,y+5]],ink);
    f([[x-3,y-2],[x+3,y-2],[x+8,y+4],[x-8,y+4]],'#ba2924');
    r(x-4,y,3,2,'#f66c42');r(x-8,y+5,17,2,glint);
    e(x,y+8,13,6,'#ffd05220');e(x,y+6,8,3,'#ffdb692a');r(x-3,y+7,7,1,'#ffffcb');
  }
  function vase(p,x,y){
    const {rect:r,ellipse:e}=p;
    e(x,y,6,1,'#2f18266b');
    for(const [dx,dy] of [[-4,-13],[4,-11],[0,-17]]){
      const a=x+dx,b=y+dy;
      p.poly([[a-1,b],[a+1,b],[x+2,y-1],[x-1,y-1]],'#40602c');
      r(a-3,b+3,3,2,'#456a2d');r(a-4,b+2,3,2,'#7f9a37');
      r(a+1,b+4,4,2,'#618331');r(a+4,b+3,2,2,'#365a30');
      e(a,b,3,3,'#d4681c');r(a-1,b-4,3,8,'#ffd22f');r(a-4,b-1,9,3,'#ffcc32');
      r(a-2,b-2,5,5,'#ffad25');r(a-1,b-1,3,3,'#6b3123');r(a-1,b-1,1,1,'#a44920');
    }
    slab(p,x-3,y-7,7,8,'#71aaac',glint);r(x-2,y-6,1,5,'#d0f3db');
    r(x+1,y-5,1,3,'#447884');r(x-3,y-8,7,1,'#acd9cc');
  }
  function chair(p,x,y){
    const r=p.rect;
    r(x-7,y-1,15,2,'#5a3b2940');
    for(const dx of [-6,5]){
      r(x+dx,y-15,2,16,steel);r(x+dx,y-14,1,14,glint);
      r(x+dx,y,2,1,iron);
    }
    for(const dx of [-2,1]){r(x+dx,y-15,2,8,steel);r(x+dx,y-15,1,8,silver);}
    slab(p,x-5,y-17,12,4,silver,glint,steel);slab(p,x-7,y-8,15,6,silver,glint,steel);
    r(x-4,y-6,9,2,'#aca698');
  }
  function table(p,x,y,w){
    const r=p.rect;
    r(x-1,y+16,w+3,8,'#5c35294a');
    for(const dx of [2,w-6]){
      r(x+dx,y+9,4,15,iron);r(x+dx+1,y+10,1,12,steel);
    }
    slab(p,x,y,w,17,'#3b3332','#857669');
    r(x+1,y+14,w-2,2,iron);r(x+3,y+2,w-6,1,'#544640');
    for(let i=0;i<7;i++)r(x+2+grain(i,y)%(w-12),y+4+i,6,1,'#483c39');
  }
  function dining(p,x,y){
    chair(p,x+15,y+1);chair(p,x+38,y+1);
    table(p,x,y,54);vase(p,x+8,y+10);
    chair(p,x+15,y+33);chair(p,x+38,y+33);
    p.rect(x+41,y+3,4,6,red);p.rect(x+42,y+1,2,3,glint);p.rect(x+42,y+6,2,1,glint);
  }
  function workstation(p,text,x,y){
    chair(p,x,y-1);
    table(p,x-22,y,47);
    slab(p,x-18,y+2,31,11,'#34615c','#75b9a3');
    text(p,x-3,y+5,'WORK',glint);
    const plug=x+19;
    // A brass bolt and a white, three-prong socket on each table.
    slab(p,plug-5,y-11,12,22,'#ffe37e',glint);
    for(const dx of [-2,2])p.rect(plug+dx,y,2,4,iron);
    p.rect(plug,y+6,2,2,iron);
    p.rect(plug-4,y-10,10,9,'#2b5755');
    p.poly([[plug,y-9],[plug+4,y-9],[plug+1,y-6],[plug+4,y-6],[plug-1,y-2],[plug,y-5],[plug-3,y-5]],'#ffe044');
    p.rect(plug-3,y-8,1,1,glint);
  }
  function laptop(p,x,y,t){
    const r=p.rect;
    r(x+9,y+5,11,2,iron);r(x+18,y+3,2,4,iron);r(x+17,y,5,5,ink);
    slab(p,x-12,y-11,25,17,'#494752','#a89e8f');
    r(x-10,y-9,21,12,'#efefce');r(x-10,y-9,21,2,'#315662');
    for(let j=0;j<3;j++)r(x-8,y-6+3*j,4+j*2,1,'#629ca6');
    r(x+2,y-5,7,6,'#e79048');if(Math.floor(t*2)%2)r(x+3,y-6,4,2,'#976336');
    slab(p,x-13,y+5,27,7,silver,glint);
    for(let i=0;i<10;i++)r(x-10+i*2,y+7,1,2,steel);
  }
  function room(p,text){
    const {rect:r,ellipse:e}=p;
    r(0,0,268,236,ink);r(6,5,256,225,'#d1a57f');
    for(let j=0;j<10;j++)for(let i=0;i<12;i++){
      const x=6+i*22,y=70+j*16,n=grain(x,y);
      r(x,y,Math.min(21,262-x),15,['#eac092','#eec497','#ecc299','#f0c79a'][n%4]);
      r(x+1,y+1,Math.min(20,261-x),1,'#ffe5ba6a');
      if(i<11)r(x+(n%14),y+4+n%8,5,1,'#b980561f');
    }
    r(6,70,256,5,'#774e3645');r(6,75,256,5,'#774e3622');
    for(const [x,y] of [[61,139],[169,119],[120,200]])e(x,y,31,6,'#fff0ad25');
    // Limestone mural on the left. On the right, a bank of screens above
    // the serving line and a dedicated touchscreen at the customer end.
    limestone(p,6,5,119,40);boards(p,6,43,119,28);
    r(6,41,120,3,iron);r(6,44,120,1,straw);
    r(6,5,119,2,'#865138');r(6,7,119,3,'#97644963');
    text(p,77,10,'TRUE TEXAS',sienna);
    letters(p,58,15,2,iron,'#986d54');
    for(const x of [19,108])pendant(p,x,24);
    for(const x of [29,78]){table(p,x,47,44);vase(p,x+7,54);chair(p,x+26,68);}
    for(const x of [12,256]){
      r(x-4,72,8,138,'#6633293d');r(x-5,72,6,132,'#8a3730');
      for(let j=0;j<132;j+=6)r(x-5,72+j,4,5,red);
    }
    r(125,5,137,65,'#40282a');
    for(let j=0;j<4;j++){r(126,5+6*j,135,5,'#774533');r(128,6+6*j,131,1,'#9f6442');}
    for(let i=0;i<4;i++)screen(p,132+23*i,8,23,20,i);
    text(p,243,12,'PICKUP',straw);
    r(130,34,128,18,'#754837');
    for(let i=0;i<8;i++){
      const x=132+15*i;
      slab(p,x,38,14,10,silver,glint);
      r(x+2,40,10,5,[sienna,honey,'#874432','#f5b750'][i%4]);
      r(x+3,41,7,1,'#fab05d');
    }
    boards(p,125,51,136,18);limestone(p,161,51,51,16);
    slab(p,125,46,137,7,oak,straw);
    r(126,49,133,1,'#c68648');r(128,52,131,2,'#582b2088');
    for(const x of [146,219]){
      slab(p,x-6,36,13,10,'#436368',silver);r(x-4,39,8,4,'#93d7c7');
      r(x-1,45,3,3,iron);r(x-5,48,11,1,iron);
    }
    for(let i=0;i<4;i++){
      const x=172+i*9;
      r(x,35,6,11,i%2?'#8a392b':red);r(x+1,33,4,3,glint);r(x+1,38,4,5,straw);
    }
    // Kiosk stands proud of the counter.
    const x=168;
    r(x-9,76,19,3,'#532b2940');r(x-7,74,15,3,iron);r(x-2,65,5,10,iron);
    slab(p,x-9,38,19,31,'#343237',steel);r(x-7,40,15,23,'#9bd8de');
    r(x-7,40,15,4,'#fff1cf');e(x,50,5,4,glint);e(x,50,4,2,'#ab4b2a');r(x-4,49,8,1,honey);
    r(x-6,56,13,5,red);r(x-3,58,7,1,glint);r(x-3,65,7,1,silver);
    slab(p,137,55,22,12,'#9d2128',straw);text(p,148,59,'ORDER',glint);
    slab(p,203,74,43,13,'#472b3a',honey);text(p,225,78,'TRIVIA',straw);
    for(const [x,y] of [[24,96],[187,96],[24,151]])dining(p,x,y);
    for(const x of [114,172])workstation(p,text,x,166);
    // The last patch of wall is a narrow standing table, with napkins
    // and a cut-glass jar of flowers.
    table(p,214,153,32);vase(p,231,161);chair(p,225,187);
    slab(p,22,205,51,10,oak,straw);r(27,199,14,7,iron);
    for(let i=0;i<4;i++){r(29,197+i*2,11,2,silver);r(31,197+i*2,8,1,glint);}
    for(let i=0;i<3;i++){r(47+i*6,198,4,9,red);r(48+i*6,197,2,2,glint);r(48+i*6,201,2,3,straw);}
    slab(p,97,211,44,10,wine,honey);text(p,119,213,'H-E-B',glint);
    p.poly([[115,225],[123,225],[119,229]],straw);
  }
  function activity(p,t,time,layer,room){
    layer(78,()=>{
      if(Math.floor(t*2)%3===0)p.rect(165,58,6,1,'#ffcf66');
      for(let i=0;i<4;i++){
        const phase=(t*4+i*2)%9;
        p.rect(189+i*5+Math.sin(t*2+i),41-phase,2,1,'#fff8d791');
      }
      if(time.trivia)for(let j=0;j<6;j++)p.rect(205+j*7,75,2,1,(Math.floor(t*2)+j)%2?glint:honey);
    });
    if(room.working)layer(184,()=>laptop(p,room.workSpot==='work2'?114:172,166,t));
  }
  return {entrance,arrows,room,activity};
})();
