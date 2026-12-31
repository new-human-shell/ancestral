/* Wilmington mall interiors. Storefronts live in FarmMall. Inventory uses
   the same family bag and game money as the food court. */
'use strict';
window.FarmMallShops=(()=>{
  const {show,text,fine,canvas,get,set}=FarmPage;
  const ink='#281d38',dark='#39324e',plum='#5f2c56',pea='#6da851',foam='#88e5d4',
    sand='#e7ac66',gold='#ffcf57',cream='#fff0be',white='#fffbeb',red='#df4653',pink='#ff8faa',sky='#6caad6',brown='#874637';
  // Wall, trim, highlight, shopkeeper and greeting.
  const palettes={
    pants:['#e2b96d','#307265','#99d57a','Pat','Welcome to the only pants shop you’ll ever need. Please ignore the other four.'],
    'more-pants':['#87ad8a','#314d42','#eff4ae','Mo','Looking for more pants? You came to the right place.'],
    denim:['#91b7be','#223c67','#eead50','Dee','If it isn’t blue, it’s in the wrong store.'],
    noble:['#a68b7d','#651f49',gold,'Duke','Every pair comes with a small piece of land. Check the cuffs.'],
    twist:['#98cdb2','#4e3783','#f79259','Toni','We sorted them by dance move. Start with a little shuffle.'],
    hats:['#bd785b','#732934',gold,'Bo','What size? Never mind. Hold still.'],
    pretzel:['#eeb779','#244c82','#ffc24e','Penny','How much salt? Nod once for a little, twice for snow.'],
    cookie:['#efb29c','#7d3551','#9ee0cd','Chip','Yes, this counts as one cookie. Happy to put that in writing.'],
    games:['#3a335e','#131733','#82e6e1','Kit','The high score table is all initials. Mine are the three question marks.'],
    spencer:['#654879','#21172e','#ff8546','Lee','The lava lamps have a two-minute head start on us.'],
    pink:['#db7e9f','#271b30','#ffacca','Leslie','I tie every bow twice. Once for the box, once for me.'],
    music:['#678599','#302747','#ff8355','Mel','Side A for the drive down. Side B for getting lost on the way home.'],
    books:['#97b27b','#5e3834','#ffd787','Jo','There’s a chair in the corner. Stay until the chapter ends.']
  };
  // Wearables carry their real avatar-maker style index and fabric dye.
  const goods={
    pants:[['Garden cargos',17,4,'#659461'],['Sunshine chinos',14,1,'#f09b30'],['Beach shorts',9,2,'#ed5259']],
    'more-pants':[['Corduroy flares',16,5,'#af6c41'],['Mall-walking pants',12,0,'#39765f'],['Lemon linen',11,1,'#ebda86']],
    denim:[['Boardwalk blue jeans',16,0,'#416fa8'],['Midnight denim',19,5,'#1f345b'],['Stonewashed shorts',12,2,'#6faac7']],
    noble:[['Duke of Burgundy',24,6,'#852445'],['Royal plum',23,5,'#583e8b'],['Sunday best',18,6,'#343046']],
    twist:[['Tangerine twist',20,5,'#ef7427'],['Mint two-step',17,4,'#40b893'],['Disco violet',22,5,'#b454d3']],
    hats:[['Carolina cap',9,2,'#3586bb'],['Sunflower straw hat',12,1,'#eca93d'],['Red wool cap',11,15,'#cb3457'],['Fancy top hat',20,11,'#644694']],
    pretzel:[['Sea salt pretzel',3],['Cinnamon twist',4],['Pretzel with cheese',5]],
    cookie:[['Giant cookie cake',18]],
    pink:[['Rose ribbon gift box',7],['Peach blossom perfume',13],['Boxed star pajamas',15]],
    music:[['Saltwater Side A',9],['Traffic Lights',8],['Slow Ferry Home',9]],
    spencer:[['Pocket lava lamp',8],['Glow-in-the-dark stars',4],['Rubber duck in shades',6],
      ['Wind-up teeth',5],['Alien bobblehead',9],['X-ray specs',3]],
    books:[['The Last Bus to Wrightsville',7],['A Field Guide to Lost Socks',6],['The Lighthouse Keeper’s Cat',8]]
  };
  const label=k=>FarmMall.directory()[k];
  const slot=k=>k==='hats'?'hat':goods[k]?.[0].length===4?'pants':'';
  const bag=()=>state.farm?.pantry||[],cash=()=>state.farm?.coins??1000;
  const balance=()=>'$'+cash()+' in game money';
  const kit=(w,h)=>FarmPlacesArt.kit(Object.assign(document.createElement('canvas'),{width:w,height:h}));
  const finish=['Done',()=>closeModal(),'done'];
  function outfit(person){
    const worn=get('mallClothes',null);
    if(!person||!worn)return person;
    let result=person;
    for(const part of ['pants','hat']){
      const pair=worn[part];
      if(!Array.isArray(pair)||!Object.hasOwn(goods,pair[0])||slot(pair[0])!==part)continue;
      const item=goods[pair[0]][pair[1]];
      if(item&&bag().includes(item[0]))result=dress(result,part,item);
    }
    return result;
  }
  function dress(p,part,[name,price,style,color]){
    return {...p,id:p.id+':mall-'+name,appearance:{...p.appearance,[part]:style,[part+'Color']:color}};
  }
  function trousers(a,x,y,item){
    const {r,box}=a,c=item[3],h=item[2]===2?10:17,w=item[2]===5?8:6;
    for(const i of [-1,1]){
      const u=x+(i===1?1:-1-w);
      box(u,y-h,w,h,c);r(u+1,y-h+4,1,h-6,'#ffffff55');r(u+1,y-3,w-2,1,'#1005254d');
      if(item[2]===4)box(u-1,y-9,w,4,c);
    }
    box(x-w-1,y-h-3,2*w+2,8,c);r(x-w,y-h+3,2*w,2,c);
    r(x-w,y-h-1,2*w,2,brown);r(x-1,y-h-1,3,2,gold);
  }
  function hat(a,x,y,i){
    const {box,e,r}=a,c=goods.hats[i][3];
    if(i===3){box(x-6,y-16,13,14,c);r(x-5,y-6,11,3,gold);}
    else{
      e(x,y-6,8,6,ink);e(x,y-6,7,5,c);r(x-4,y-10,4,1,'#fff2aabb');
      if(i===2){e(x,y-13,3,3,cream);box(x-9,y-6,19,5,c);return;}
      r(x-7,y-6,15,3,i?'#9a432d':gold);
    }
    box(x-10+(i?0:4),y-4,i?21:19,4,c);r(x-6,y-3,8,1,cream);
  }
  function pretzel(a,x,y){
    for(const [c,size] of [[brown,4],['#ee922e',3],[gold,1]]){
      for(let i=0;i<90;i++){
        const t=i*Math.PI/45;
        a.r(x+Math.sin(t)*9-size/2,y+Math.sin(2*t)*5+Math.cos(t)*2-size/2,size,size,c);
      }
    }
    for(let j=0;j<6;j++)a.r(x-7+j*3,y+(j%3-1)*4,2,1,white);
  }
  function cake(a,x,y,m,icing,words=''){
    const {r,e}=a,h=Math.floor(m*.58);
    e(x,y+5,m+4,h+1,ink);e(x,y+4,m+3,h+1,white);
    e(x,y+3,m,h,brown);e(x,y,m,h,'#b96a35');e(x,y-1,m-1,h-1,'#f0ab57');
    for(let i=0;i<m;i++){
      const j=FarmArt.noise(i,32)%m,k=i*2.39;
      e(x+Math.sin(k)*j*.87,y+Math.cos(k)*j*.45,m>20?2:1,1,brown);
    }
    for(let i=0;i<2*m;i++){
      const k=i*Math.PI/m;
      e(x+Math.sin(k)*(m-2),y+Math.cos(k)*(h-1),m>20?3:1,m>20?2:1,i%3?icing:white);
    }
    if(words){
      const scale=words.length<10?2:1;
      const half=Math.ceil(words.length*2.5*scale)+3;
      a.box(x-half,y-3*scale-3,2*half,6*scale+6,brown,'#663948',icing);
      a.text(x,y-2*scale,words,white,scale);
    }
  }
  const demos=[
    ['Switch on','One bubble has been trying to pass the other for ten minutes.'],
    ['Turn out the lights','The Big Dipper. Plus two spares in case you lose a star.'],
    ['Squeeze','A single, extremely cool squeak.'],
    ['Wind up','Clack clack clack. They make a break for the edge of the counter.'],
    ['Ask a question','“Are we alone?” It nods. “Are you sure?” It nods again.'],
    ['Try on','You can see straight through the lenses.']
  ];
  function novelty({r,e,box,f,line},x,y,i,active){
    if(i===0){
      box(x-6,y-3,12,3,dark);f([[x-6,y-3],[x-3,y-21],[x+3,y-21],[x+6,y-3]],active?pink:'#7c52ca');
      e(x+1,y-8,3,3,active?gold:pink);e(x-1,y-15,2,3,active?white:red);r(x-3,y-21,6,3,ink);
    }else if(i===1){
      box(x-9,y-20,19,20,active?ink:dark,ink,foam);
      for(const [dx,dy] of [[-4,-6],[4,-8],[0,-14]]){
        if(active)e(x+dx,y+dy,4,4,'#88e5d447');
        r(x+dx-2,y+dy,5,1,foam);r(x+dx,y+dy-2,1,5,foam);r(x+dx,y+dy,1,1,white);
      }
    }else if(i===2){
      e(x,y-5,9,5,gold);e(x+3,y-12,6,6,gold);
      e(x-3,y-5,4,2,'#ea9138');r(x+6,y-11,5,3,'#ff7736');
      r(x-3,y-14,12,2,ink);r(x,y-13,4,3,ink);r(x+6,y-13,3,3,ink);r(x+1,y-13,1,1,white);
      if(active){r(x+11,y-14,3,1,cream);r(x+12,y-10,3,1,cream);}
    }else if(i===3){
      const top=y-(active?16:11);
      box(x-9,top,18,y-top,ink);box(x-10,y-5,20,5,red);box(x-10,top-2,20,6,red);
      for(let j=-7;j<8;j+=4){r(x+j,top+3,3,3,cream);r(x+j,y-7,3,3,white);}
      r(x-7,top,9,1,pink);r(x+8,y-4,4,1,cream);r(x+11,y-6,1,5,cream);
    }else if(i===4){
      const u=x+(active?3:0);
      box(x-7,y-4,15,4,'#8d58b6');line(x,y-5,u,y-10,cream,2);
      e(u,y-15,8,7,'#92e86b');e(u,y-11,5,4,'#92e86b');
      for(const side of [-1,1]){e(u+side*4,y-14,2,3,ink);r(u+side*4,y-15,1,1,white);}
      r(u-1,y-10,3,1,'#24836e');
    }else{
      for(const side of [-1,1]){
        const u=x+side*5;
        line(u+side*3,y-7,u+side*5,y-13,red,2);
        e(u,y-5,5,5,red);e(u,y-5,4,4,active?foam:ink);
        e(u,y-5,3,3,white);e(u,y-5,2,2,active?pink:'purple');r(u,y-5,1,1,white);
      }
    }
  }
  function goodsArt(a,k,x,y,i,active=false){
    const {r,e,box,f}=a,c=[red,foam,gold,sky][i%4];
    if(slot(k)==='pants')return trousers(a,x,y,goods[k][i%3]);
    if(k==='hats')return hat(a,x,y,i%4);
    if(k==='pretzel')return pretzel(a,x,y-9);
    if(k==='cookie')return cake(a,x,y-9,11,c);
    if(k==='books'){
      for(let j=0;j<5;j++){
        const h=13+FarmArt.noise(i,j)%8;
        box(x-10+4*j,y-h,5,h,[gold,red,sky,pea,pink][(j+i)%5]);r(x-9+4*j,y-h+4,3,1,cream);
      }
    }else if(k==='games'){
      box(x-12,y-24,24,24,dark,ink,c);box(x-9,y-21,18,12,ink,plum);
      for(let u=0;u<3;u++)r(x-6+u*5,y-18,3,2,c);
      r(x-2,y-13,5,1,gold);r(x-7,y-6,2,3,cream);r(x+4,y-5,3,2,red);
    }else if(k==='music'){
      box(x-11,y-22,23,22,c);e(x+1,y-11,9,9,ink);e(x+1,y-11,4,4,cream);
      e(x+1,y-11,2,2,red);r(x-4,y-18,6,1,'#ffffff66');
    }else if(k==='spencer'){
      novelty(a,x,y,i,active);
    }else if(i%3===1){
      box(x-6,y-13,13,13,pink);r(x-4,y-11,2,6,white);r(x-3,y-16,7,4,gold);box(x-4,y-20,9,5,dark);
    }else{
      box(x-10,y-13,20,13,i%2?ink:pink);box(x-11,y-15,22,4,cream);
      r(x-2,y-13,4,12,red);
      for(const j of [-1,1])f([[x,y-14],[x+j*7,y-20],[x+j*8,y-14]],red);
    }
  }
  function curtain({r,box,e,text,f}){
    box(8,12,66,84,plum,ink,pink);box(12,16,58,75,ink,dark);
    box(13,14,56,17,ink,'#bd62b7');text(54,16,'BACK',foam);text(54,23,'ROOM',foam);
    f([[19,21],[27,16],[27,19],[35,19],[35,24],[27,24],[27,27]],pink);
    r(12,31,58,3,'#e38164');
    for(let j=0;j<14;j++){
      const x=14+j*4,dy=[0,4,7,3][j%4],height=54-dy-(j===6||j===7?12:0);
      r(x,34,1,height,'#984fa9');
      for(let d=0;d<height;d+=5){
        e(x,35+d,1,2,[pink,'#8e5bc7',foam,gold][(j+dy+d)%4]);
        r(x,34+d,1,1,white);
      }
    }
    r(10,91,62,3,'#bd62b7');f([[35,105],[41,99],[47,105]],foam);
  }
  function inside(a,k){
    const {w,h,r,box,e,line,f}=a,[wall,trim,accent]=palettes[k];
    const night=['music','games','spencer'].includes(k),bakery=['cookie','pretzel'].includes(k);
    r(0,0,w,h,ink);r(4,4,w-8,h-8,wall);
    for(let x=5;x<w-6;x+=12)r(x,5,k==='pink'?6:3,77,k==='pink'?'#fff0e072':'#ffffff22');
    if(['books','denim','hats'].includes(k)){
      a.plank(4,80,w-8,h-84,k==='books'?['#743d35','#ae6649','#e4a871']:['#895649','#ca9067','#e4b781']);
    }else{
      const tile=k==='pink'?['#ebacb9','#ffd3c6']:k==='noble'?['#ad7375','#b7807b']:night?[dark,'#493754']:['#edc490','#dfb17f'];
      for(let y=80;y<h-4;y+=14)for(let x=4;x<w-5;x+=14){
        r(x,y,14,14,tile[(x+y)%28===0?0:1]);r(x+1,y+1,12,1,'#fff7de1e');
        if(k==='twist'||k==='games'||k==='music')r(x,y,2,2,accent);
      }
    }
    r(4,76,w-8,6,trim);r(4,80,w-8,1,accent);
    for(const x of [8,197]){
      if(k==='spencer'&&x===8){curtain(a);continue;}
      box(x,12,75,82,trim,ink,accent);
      for(let j=0;j<2;j++){
        box(x+4,18+j*36,67,33,night?'#242040':wall,ink);
        r(x+5,48+j*36,65,3,accent);
        for(let i=0;i<3;i++)goodsArt(a,k,x+16+21*i,46+j*36,k==='spencer'?i+j*3:i+j+(x>100?1:0));
      }
    }
    box(85,12,110,40,trim,ink,accent);
    box(88,15,104,34,trim,accent);
    const sign=label(k).sign,scale=sign.length<12?2:1;
    a.text(140,33-3*scale,sign,ink,scale);a.text(140,31-3*scale,sign,white,scale);
    for(const x of [96,185]){line(x,49,x,52,ink);e(x,57,5,6,cream);r(x-6,52,13,4,trim);e(x,58,10,10,'#ffda762b');}
    if(k==='noble')for(const x of [113,124,135,146,157])f([[x,9],[x+4,2],[x+9,9]],gold);
    if(bakery)for(let i=0;i<12;i++){r(86+9*i,48,9,10,i%2?accent:white);e(90+9*i,58,4,4,i%2?accent:white);}
    if(k==='music')for(const x of [68,212]){box(x-14,66,28,47,ink);for(const y of [78,99]){e(x,y,10,10,dark);e(x,y,6,6,ink);e(x,y,3,3,sand);}}
    if(k==='games')for(const x of [32,248]){
      box(x-23,60,46,63,trim,ink,accent);box(x-19,72,38,27,ink,dark);box(x-23,101,46,9,dark);
      a.text(x,64,'PLAY',accent);r(x-13,98,2,7,cream);e(x-12,97,3,3,red);r(x+7,103,6,3,foam);
    }
    if(k==='pink'){
      // The till hides the bottom of the teal book's spine.
      box(116,55,21,25,cream,ink,white);
      box(116,56,20,23,'#306174',ink,foam);r(118,58,2,18,'#204357');
      a.text(127,59,'KIDS',cream);
      e(126,70,4,4,gold);e(128,69,3,3,'#306174');r(132,70,1,1,white);
    }
    r(78,116,124,6,'#281c3349');
    box(82,82,116,35,trim,ink,accent);box(78,77,124,14,sand,ink,cream);
    if(k==='spencer'){
      box(86,92,108,24,'#382754',ink);
      for(let i=0;i<4;i++)goodsArt(a,k,101+i*26,113,i+2);
    }else for(let x=87;x<196;x+=16)r(x,94,12,17,wall);
    box(91,68,28,19,trim);box(94,70,22,10,ink);a.text(105,72,'OPEN',foam);
    if(k==='cookie')cake(a,156,75,20,pink);
    else if(k==='pretzel'){e(159,83,23,4,white);pretzel(a,149,78);pretzel(a,168,78);}
    else for(let i=0;i<2;i++)goodsArt(a,k,149+25*i,85,i);
    // Shelf ends at either side of a wide path to the checkout.
    for(const x of [31,249]){
      box(x-22,149,44,35,trim,ink,accent);
      box(x-24,144,48,18,wall,ink,cream);
      if(k==='cookie')cake(a,x,147,16,foam);else goodsArt(a,k,x,157,x<140?2:3);
      for(const u of [-16,16])r(x+u,165,2,15,accent);
    }
    for(const x of [36,244]){
      e(x,220,16,4,'#32143552');
      if(k==='music'){
        box(x-13,199,26,20,brown,ink,sand);
        for(let j=0;j<3;j++)box(x-11+j,190+j*4,21,12,[sky,pink,gold][j]);
        box(x-13,203,26,16,brown,ink,sand);a.text(x,209,'LP',cream);
      }else if(k==='games'||k==='spencer'){
        e(x,204,12,12,trim);e(x,204,9,9,accent);e(x,204,7,7,ink);
        r(x-3,202,7,4,accent);r(x+6,197,2,2,cream);
      }else if(k==='books'||k==='noble'){
        box(x-15,193,30,25,trim,ink,sand);box(x-10,193,20,16,wall,ink);
        box(x-12,207,24,10,wall);for(const j of [-16,10])box(x+j,201,7,17,trim);
      }else{
        box(x-9,205,18,15,trim,ink,accent);r(x-11,205,22,4,accent);r(x-6,211,2,6,wall);
        for(let j=-3;j<=3;j++){
          const y=190+Math.abs(j)*4;
          line(x,206,x+5*j,y,pea,2);e(x+j*5,y,5,4,j%2?'#3b7154':pea);
          if(k==='pink'||k==='cookie')e(x+j*5,y-2,2,2,j%2?cream:pink);
        }
      }
    }
    box(88,170,104,36,trim,ink,accent);box(92,174,96,28,trim,accent);
    for(const x of [97,182])for(let i=0;i<5;i++)r(x,178+5*i,2,2,cream);
    a.text(140,185,'WILMINGTON',white);
    a.sign(140,209,'MALL',trim);f([[135,223],[145,223],[140,228]],accent);
    r(0,0,4,h,ink);r(w-4,0,4,h,ink);r(0,h-4,104,4,ink);r(w-104,h-4,104,4,ink);
  }
  const displays=[
    ['Mint',foam,'No idea what’s going on here.','A bendy rubber tube. It looks like a question mark.'],
    ['Violet','#bb8cf1','No comment.','The little sign says “Do not bend.” Too late.'],
    ['Coral','#ff847e','When did they start selling this?','It looks like a piece of a very small water slide.'],
    ['Rose',pink],['Honey',gold],['Lagoon','#65d4fa']
  ];
  // One pixel per cell on the shelf. Only the inspection card magnifies it.
  const samples=[
    ['.ooo.','.*.oo','...oo','..oo.','.oo..','.o*..','.oo..','oooo.'],
    ['.oo...','o*oo..','o..oo.','...oo.','o..o*.','.ooo..','..oo..','.oooo.'],
    ['oo.....o','*o....oo','oo....*o','.oo..oo.','..o*oo..'],
    ['..o..','.o*o.','.ooo.','o*ooo','ooooo','.ooo.','..o..','.ooo.','ooooo'],
    ['.oo..','o..o.','.oo..','..o..','..*o.','..oo.','.oo..','o*o..','ooo..'],
    ['..o..o.','.*o..o.','..o.oo.','..ooo..','.o*ooo.','oo...oo','oo...oo','.ooooo.']
  ];
  const trinkets=[
    ['...o...','..ooo..','ooo*ooo','.ooooo.','..ooo..','.oo.oo.','.o...o.'],
    ['.oo.oo.','o*ooooo','ooooooo','.ooooo.','..ooo..','...o...'],
    ['...ooo..','..o*ooo.','..oooooo','.ooo..oo','oo..ooo.','..oooo..']
  ];
  function adultShopper(){
    const {profile,role,visiting}=FarmLife;
    if(!profile||visiting||role==='luna'||FarmYears.future())return false;
    const years=currentAge(profile);
    if(years===null?!['jason','mei','ramya','mark','susie'].includes(role):years<18)return false;
    const actor=FarmYears.player(profile,'food-spencer-back');
    return AvatarMaker.visualAge(actor.appearance||{},currentAge(actor))>=18;
  }
  function sample({r},x,y,i,color,adult,scale=1){
    const rows=adult||i<3?samples[i]:trinkets[i-3];
    const left=x-Math.floor(rows[0].length*scale/2),top=y-rows.length*scale;
    rows.forEach((row,v)=>{
      for(let u=0;u<row.length;u++){
        if(row[u]==='.')continue;
        const px=left+u*scale,py=top+v*scale;
        r(px,py,scale,scale,row[u]==='*'?white:color);
        if(row[u+1]!=='o'&&row[u+1]!=='*')r(px,py,scale,scale,'#40194d44');
      }
    });
  }
  function examine(i){
    const [name,color,quip,description]=displays[i],adult=adultShopper();
    const line=adult?quip:description;
    const root=show(name+' display',canvas(160,56,name+' display')+(line?text(line):''),[finish]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.r(0,0,160,56,ink);a.box(4,3,152,50,'#302445','#8e6495',color);
    a.e(80,28,31,20,color+'16');a.e(80,44,25,3,ink);
    a.box(61,39,38,6,'#765880',ink,'#e7c8ef');
    sample(a,80,39,i,color,adult,3);
  }
  function backRoom(){
    const w=224,h=200,a=kit(w,h),{r,box,e,text,line,f}=a;
    const spawn={x:112,y:160},targets=[{kind:'portal',id:'exit',to:'food-spencer',label:'Back to Spencer’s',
      x:112,y:187,dir:'down',arrival:spawn,hitbox:{x:79,y:172,w:66,h:28}}];
    r(0,0,w,h,ink);r(4,4,w-8,81,'#412754');
    for(let x=6;x<218;x+=8){r(x,6,3,76,'#552e65');r(x,8,1,70,'#694580');}
    for(let y=84;y<192;y+=12)for(let x=4;x<220;x+=12){
      r(x,y,12,12,(x+y)%24===4?'#30243e':'#392948');r(x+1,y+1,11,1,'#ffffff0c');
    }
    r(4,80,216,4,plum);r(4,80,216,1,pink);
    // Velvet runner, with three diamonds leading to the curtain.
    box(77,111,70,89,'#692958',ink,pink);
    for(const x of [81,141])r(x,115,2,85,'#df755c');
    for(const y of [122,139,156]){
      f([[112,y-5],[119,y],[112,y+5],[105,y]],'#ab4667');
      f([[112,y-2],[115,y],[112,y+2],[109,y]],'#e3826e');
    }
    for(let i=0;i<18;i++){
      const x=10+12*i,y=8+Math.round(8*Math.abs(Math.sin(i*Math.PI/8.5))),c=[gold,pink,foam][i%3];
      r(x-6,y,12,1,ink);r(x,y,1,4,ink);e(x,y+5,5,5,c+'22');e(x,y+5,2,2,c);
    }
    box(63,9,98,23,ink,'#da75bb',pink);
    text(112,16,'BACK ROOM','#b64b89',2);text(112,15,'BACK ROOM',cream,2);
    const lower=kit(w,h),alternatives=kit(w,h);
    for(let col=0;col<3;col++){
      const x=44+col*68,c=displays[col][1];
      e(x,107,30,5,'#211526');box(x-28,36,56,71,'#201932',ink,c);
      for(let row=0;row<2;row++){
        const i=col+row*3,[name,color]=displays[i],y=40+row*27;
        box(x-25,y,50,26,'#2b2043','#755887');
        r(x-18,y+1,36,1,color);
        for(const j of [-1,0,1]){
          const u=x+j*15,tint=j<0?'#d8adf5':j>0?'#ff967a':color;
          e(u,y+12,7,10,tint+'14');
          box(u-6,y+17,13,5,'#78557b',ink,'#e7c8ef');
          sample(row?lower:a,u,y+17,i,tint,true);
          if(row)sample(alternatives,u,y+17,i,tint,false);
        }
        line(x-23,y+8,x-17,y+2,'#ffffff44');line(x+18,y+23,x+23,y+18,'#ffffff44');
        targets.push({kind:'look',id:'display-'+i,mall:true,store:'spencer',display:i,
          label:'Examine '+name.toLowerCase()+' display',x:x+(row?9:-9),y:117,
          hitbox:{x:x-29,y:row?66:35,w:58,h:row?42:31}});
      }
      box(x-29,93,58,14,'#583861',ink,c);
      box(x-9,95,19,10,ink,'#a86da0');text(x,98,'?',c);
    }
    const blocks=[];
    for(const x of [26,198]){
      blocks.push({key:'boxes'+x,x:x-18,y:168,w:36,h:18});
      for(const [dx,y] of [[0,161],[5,144]]){
        box(x+dx-17,y,34,21,brown,ink,sand);r(x+dx-3,y+1,6,8,sand);
        r(x+dx-12,y+10,10,7,cream);text(x+dx-7,y+11,'?',plum);
      }
    }
    a.sign(112,173,'SHOP',plum);f([[107,189],[117,189],[112,194]],foam);
    return {name:'Spencer’s · Back room',w,h,blocks,targets,spawn,spots:{},seats:[],
      bounds:{x:8,y:108,w:208,h:84},paint(d){
        d.drawImage(a.d.canvas,0,0);
        d.drawImage((adultShopper()?lower:alternatives).d.canvas,0,0);
      }};
  }
  function make(id,t){
    if(id==='food-spencer-back')return backRoom();
    const k=id.slice(5),shop=label(k),w=280,h=232,a=kit(w,h);
    inside(a,k);
    const spawn={x:140,y:185},targets=[{kind:'portal',id:'exit',to:shop.wing,label:'Return to the mall',
      x:140,y:217,dir:'down',arrival:spawn,hitbox:{x:104,y:205,w:72,h:27}}];
    const blocks=[{key:'counter',x:78,y:77,w:124,h:38}];
    function look(id,label,x,y,bx,by,bw,bh){
      targets.push({kind:'look',id,mall:true,store:k,label,x,y,hitbox:{x:bx,y:by,w:bw,h:bh}});
    }
    look('counter',k==='games'?'Play at the arcade':shop.name,140,125,76,10,128,109);
    // The book's approach is one pixel nearer than the general counter so
    // its small tap area wins inside the wider checkout rectangle.
    if(k==='pink'&&FarmMall.open(t))look('parenting','Read Parenting Tricks for Kids',118,126,114,52,25,26);
    const theme=k==='games'?'Play':k==='cookie'?'Decorate a cake':'Browse';
    for(const x of [31,249]){
      const left=x<140;
      blocks.push({key:'shelf'+x,x:x-23,y:147,w:46,h:36},
        {key:'corner'+x,x:x-14,y:205,w:28,h:17});
      look(left?'window':'shelf',k==='spencer'?goods.spencer[left?2:3][0]:theme,left?64:216,157,x-27,123,54,63);
      if(k==='spencer'){
        if(left)targets.push({kind:'portal',id:'back-room',to:'food-spencer-back',label:'Through the beads',
          x:41,y:106,dir:'up',arrival:{x:41,y:123},hitbox:{x:8,y:12,w:66,h:101}});
        else look('right','Novelty shelf',234,116,204,10,68,101);
      }else look(left?'left':'right',theme,x,125,x-28,10,56,112);
      if(k==='games')blocks.push({key:'cabinet'+x,x:x-23,y:85,w:46,h:36});
    }
    const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seats=[{x:208,y:126,face:'left',fixed:true}];
    if(k==='pink')seats.push({x:88,y:154,face:'right',fixed:true});
    return {name:shop.name,w,h,blocks,targets,spawn,spots:{},seats,
      stepActor:k==='pink'?FarmBoutique.step:undefined,
      bounds:{x:11,y:98,w:258,h:123},
      paint(d,p,c){
        d.drawImage(a.d.canvas,0,0);
        if(!motion)c=0;
        for(let j=0;j<10;j++)p.rect(95+j*10,19,2,2,(Math.floor(c*4)+j)%4?palettes[k][2]:white);
        if(k==='games')for(const x of [32,248]){
          p.rect(x+Math.sin(c)*11,94,8,2,foam);
          p.rect(x+Math.sin(c*3)*14,84+7*Math.cos(c*4),3,3,gold);
          for(let j=-1;j<=1;j++)p.rect(x+j*9+Math.sin(c*5),77,6,3,pink);
        }
        if(k==='pretzel')for(let i=0;i<3;i++)p.ellipse(150+i*9+1.5*Math.sin(c*4+i),69-(c*9+i*5)%15,1,2,'#fffbddc8');
        if(k==='spencer'){
          p.ellipse(213,36+Math.sin(c*2)*5,2,2,pink);
          p.ellipse(149,75+Math.sin(c*2+1)*5,2,2,pink);
        }
      }};
  }
  function locals(id,t,local){
    if(id==='food-spencer-back')return [];
    if(id==='food-pink')return FarmBoutique.staff(local);
    const k=id.slice(5),[wall,trim,accent,name]=palettes[k];
    return [{...local(id+'-shop',name,32,['noble','hats','spencer','cookie'].includes(k)?'Male':'Female',3+k.length%6,
      {shirtColor:trim,hat:slot(k)?2:0,hatColor:accent}),mall:true,store:k}];
  }
  function meet(p){
    if(p.boutique)return FarmBoutique.meet(p,()=>menu(p.store));
    menu(p.store);
  }
  function use(o,t){
    if(o.store==='pink'&&o.id==='parenting'){
      if(FarmMall.open(t))return FarmParenting.read();
      return;
    }
    if(o.store==='spencer'){
      if(o.display!=null)return examine(o.display);
      if(o.id==='window'||o.id==='shelf')return view('spencer',o.id==='window'?2:3);
      return menu('spencer');
    }
    if(o.id==='counter'||o.store==='games'||o.store==='cookie')return menu(o.store);
    view(o.store,['shelf','right'].includes(o.id)?goods[o.store].length-1:0);
  }
  function menu(k){
    if(k==='games')return arcade();
    if(k==='cookie')return bakery(0,'');
    const browse=()=>FarmNavigation.returnTo(root)||menu(k);
    const inventory=()=>JSON.stringify([cash(),bag().length,get('mallClothes',{})[slot(k)]]);
    const before=inventory();
    const items=goods[k].map(([name,price],i)=>{
      const worn=get('mallClothes',{})[slot(k)];
      const own=slot(k)&&bag().includes(name);
      return [name+' · '+(own?worn?.[0]===k&&worn[1]===i?'Wearing':'In bag':'$'+price),()=>{
        // The item and its catalog share the store name.
        FarmNavigation.push();view(k,i,'',browse);
      },'item-'+i];
    });
    if(k==='pretzel'){
      const snack=bag().find(s=>goods[k].some(g=>g[0]===s));
      if(snack)items.push(['Eat '+snack,()=>taste(snack),'taste']);
    }
    const rows=k==='spencer'?[
      FarmPage.group('Lava lamp & stars',items.slice(0,2)),
      FarmPage.group('Duck & wind-up teeth',items.slice(2,4)),
      FarmPage.group('Alien & X-ray specs',items.slice(4))
    ]:items;
    const root=show(label(k).name,canvas(164,35,label(k).name)+text(palettes[k][4])+fine(balance()),[...rows,finish]);
    root.closest('form').addEventListener('farm-resume',()=>{
      if(inventory()!==before){FarmNavigation.replace();menu(k);}
    });
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.r(0,0,164,35,palettes[k][1]);a.r(0,28,164,7,sand);
    const step=Math.min(39,Math.floor(164/goods[k].length));
    for(let i=0;i<goods[k].length;i++)goodsArt(a,k,82+(i-(goods[k].length-1)/2)*step,29,i);
  }
  function order(name,cost){
    if(cash()<cost){toast('You need $'+(cost-cash())+' more in game money.');return false;}
    if(bag().length>=100){toast('Your family bag is full.');return false;}
    return FarmOutings.persist(farm=>{
      farm.coins=(farm.coins??1000)-cost;
      farm.pantry=[...(farm.pantry||[]),name];
    });
  }
  function taste(name){
    if(!bag().includes(name))return closeModal();
    if(!FarmOutings.persist(farm=>{farm.pantry.splice(farm.pantry.lastIndexOf(name),1);}))return;
    show(name,text(name.includes('cookie cake')?'Eight wedges, eight paper napkins. You keep the slice with the thickest icing.':
      'You eat the crisp ends first and save the soft knot in the middle for last.'),[finish]);
  }
  function receipt(k,name,cost,browse=()=>menu(k)){
    if(!order(name,cost))return;
    const food=k==='pretzel'||k==='cookie';
    show(label(k).name,text(name+' is in the family bag.')+fine('$'+cost+' paid · '+balance()),[
      food&&[k==='cookie'?'Share the cake':'Eat the pretzel',()=>{
        FarmNavigation.replace();taste(name);
      },'taste'],
      ['Keep shopping',browse,'again'],finish]);
  }
  function view(k,i,notice='',browse=()=>menu(k)){
    const item=goods[k][i],[name,cost]=item,part=slot(k),wearing=get('mallClothes',{}),worn=wearing[part];
    const owned=part&&bag().includes(name),on=owned&&worn?.[0]===k&&worn[1]===i;
    function buy(){
      if(!part)return receipt(k,name,cost,browse);
      if(!owned&&!order(name,cost))return;
      set('mallClothes',{...wearing,[part]:on?null:[k,i]});
      FarmGame.recast();view(k,i,on?'Back in the family bag.':owned?'Wearing it again.':'Bought and wearing it.',browse);
    }
    const extra={
      books:['Read a page',()=>read(i),'read'],
      music:['Play a sample',()=>play(i),'play'],
      spencer:k==='spencer'&&[notice?'Reset':demos[i][0],()=>view(k,i,notice?'':demos[i][1],browse),'demo']
    }[k];
    const root=show(label(k).name,canvas(162,62,name)+text(name)+
      (k==='spencer'&&notice?text(notice):'')+fine((part?(notice||'Fitting room · ')+' ':'')+balance()),[
      [on?'Take off':owned?'Wear again':(part?'Buy and wear':'Buy')+' · $'+cost,buy,'buy'],extra,
      ['Browse all',browse,'browse'],finish]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas')),[wall,trim]=palettes[k];
    a.r(0,0,162,62,trim);a.box(5,4,152,54,wall,ink,cream);
    if(part){
      const p=dress(outfit(FarmLife.profile),part,item);
      const s=FarmSprites.create(p.appearance,0,p.age);
      for(const [x,face] of [[33,'down'],[81,'right'],[129,'up']]){
        a.box(x-21,7,42,48,'#c7e4db',trim,white);a.e(x,52,13,2,'#45526966');
        a.d.drawImage(s.frame(face,0),x-18,7,36,48);
      }
    }else{
      a.d.save();a.d.scale(2,2);goodsArt(a,k,40,26,i,!!notice);a.d.restore();
    }
  }
  function bakery(color,message){
    const icing=[pink,foam,'#8a4d32'][color],name=goods.cookie[0][0],price=goods.cookie[0][1];
    const packed=bag().find(s=>s.startsWith(name+' · '));
    const root=show(label('cookie').name,canvas(168,85,'Your giant chocolate chip cookie cake')+
      '<label>Write in icing<input aria-label="Write in icing" placeholder="HAPPY BIRTHDAY" maxlength="14" autocomplete="off" style="width:100%;font-size:18px;text-transform:uppercase"></label>'+
      fine('Giant cookie cake · '+balance()),[
        ['Icing · '+['Strawberry','Mint','Chocolate'][color],()=>bakery((color+1)%3,message),'icing'],
        ['Buy cake · $'+price,()=>receipt('cookie',name+' · '+['Strawberry','Mint','Chocolate'][color]+(message?' · '+message:''),price),'buy'],packed&&['Share a cake from the bag',()=>taste(packed),'taste'],finish]);
    const field=root.querySelector('input'),a=FarmPlacesArt.kit(root.querySelector('canvas'));
    function draw(){
      message=field.value.toUpperCase().replace(/[^A-Z0-9 ?-]/g,'').trim().slice(0,14);
      a.r(0,0,168,85,plum);a.plank(0,0,168,85);cake(a,84,38,60,icing,message);
    }
    field.value=message;field.oninput=draw;draw();
  }
  function read(i){
    const excerpts=[
      'A bus pulled up just as I folded the timetable. Through the window I could see the ocean. Odd, I thought. We were still twelve blocks from the beach.',
      'The striped ankle sock prefers warm, dry places. In a quiet house its call is easy to mistake for a washing machine finishing a cycle.',
      'Every evening the keeper counted the ships. Every evening the cat counted the gulls. On Tuesday a ship came home with all the gulls on board.'
    ];
    show(goods.books[i][0],text(excerpts[i]),[['Slip in a bookmark',()=>FarmNavigation.pop()||view('books',i),'back'],finish]);
  }
  let audio,voice;
  function play(i){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return toast('No audio on this device.');
    try{
      audio??=new Audio();audio.resume().catch(()=>toast('Audio is unavailable.'));
      voice?.disconnect();voice=audio.createGain();voice.connect(audio.destination);
      const tune=[[60,67,72,71,67,64,62,67],[64,64,69,67,72,74,76,72],[55,59,62,67,66,64,59,55]][i];
      const beat=[.18,.13,.27][i];
      window.FarmScore?.duck?.(beat*tune.length*1000);
      tune.forEach((note,j)=>{
        const start=audio.currentTime+beat*j,osc=audio.createOscillator(),amp=audio.createGain();
        osc.type=i===1?'square':'triangle';osc.frequency.value=440*2**((note-69)/12);
        amp.gain.setValueAtTime(0,start);amp.gain.linearRampToValueAtTime(i===1?.025:.075,start+.02);
        amp.gain.linearRampToValueAtTime(0,start+beat);osc.connect(amp);amp.connect(voice);osc.start(start);osc.stop(start+beat);
      });
    }catch{toast('The turntable is off.');}
  }
  function arcade(seq=[],index=-1,retry=false){
    // Keep a single game in history, not each hint, result or retry.
    if(seq.length)FarmNavigation.replace();
    const best=get('mallMemory',0),level=seq.length;
    const restart=()=>{FarmNavigation.replace();arcade();};
    const again=['Play again',restart,'again'];
    if(index===level&&level){
      if(level>best)set('mallMemory',level);
      if(level===7)return show('Lights out!',text('Seven rounds. Kit slides a tiny gold star across the counter.'),[again,finish]);
      return show('Round '+level+' of 7',text('You got it! Next time there’s one more light.'),[
        ['Next round',()=>arcade(seq),'next'],finish]);
    }
    const demo=index<0,colors=['#ff7880',gold,foam];
    if(demo&&!retry)seq=[...seq,Math.floor(Math.random()*3)];
    const choose=k=>{
      if(k===seq[index])return arcade(seq,index+1);
      FarmNavigation.replace();
      show('One light off',text('Light '+(index+1)+' was '+(seq[index]+1)+'.'),[
        ['Try the same lights',()=>arcade(seq,-1,true),'retry'],['Start over',restart,'again'],finish]);
    };
    const rows=demo?[['Hide and play',()=>arcade(seq,0),'ready']]:['1 · Red','2 · Gold','3 · Mint'].map((name,k)=>[name,()=>choose(k),'pad-'+k]);
    const root=show(label('games').name,canvas(166,45,'Arcade light sequence')+
      text(demo?(seq.length===1?'Remember this number.':'Remember these numbers from left to right.'):
        seq.length===1?'Tap the number you saw.':'Tap in order · '+(index+1)+' of '+seq.length)+
      fine('Round '+seq.length+' of 7'+(best?' · Best '+best:'')),[...rows,finish],'arcade');
    if(!demo)root.querySelectorAll('[data-choice^=pad-]').forEach((pad,i)=>{
      pad.style.setProperty('--light',colors[i]);
    });
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.d.canvas.setAttribute('aria-label',demo?'Light sequence '+seq.map(k=>k+1).join(' '):
      index?'So far '+seq.slice(0,index).map(k=>k+1).join(' '):'Numbers hidden');
    a.r(0,0,166,45,ink);
    seq.forEach((k,j)=>{
      const x=83+(j-(seq.length-1)/2)*22,visible=demo||j<index;
      a.box(x-10,10,20,24,visible?colors[k]:dark,plum,visible?cream:dark);
      a.text(x,17,visible?String(k+1):'?',visible?ink:cream,2);
    });
  }
  return {make,locals,meet,use,outfit};
})();
