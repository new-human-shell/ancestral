/* Wilmington mall interiors. Storefronts live in FarmMall. Inventory uses
   the same family bag and game money as the food court. */
'use strict';
window.FarmMallShops=(()=>{
  const {show,text,fine,canvas,get,set}=FarmPage;
  const ink='#281d38',dark='#39324e',plum='#5f2c56',pea='#6da851',foam='#88e5d4',
    sand='#e7ac66',gold='#ffcf57',cream='#fff0be',white='#fffbeb',red='#df4653',pink='#ff8faa',sky='#6caad6',brown='#874637';
  // Wall, trim, highlight, shopkeeper and greeting.
  const palettes={
    pants:['#e2b96d','#307265','#99d57a','Pat','Welcome to the only pants shop you’ll ever need. Please ignore the other three.'],
    denim:['#91b7be','#223c67','#eead50','Dee','If it isn’t blue, it’s in the wrong store.'],
    noble:['#a68b7d','#651f49',gold,'Duke','Every pair comes with a small piece of land. Check the cuffs.'],
    twist:['#98cdb2','#4e3783','#f79259','Toni','We sorted them by dance move. Start with a little shuffle.'],
    hats:['#bd785b','#732934',gold,'Bo','What size? Never mind. Hold still.'],
    pretzel:['#eeb779','#244c82','#ffc24e','Penny','How much salt? Nod once for a little, twice for snow.'],
    cookie:['#efb29c','#7d3551','#9ee0cd','Chip','Yes, this counts as one cookie. Happy to put that in writing.'],
    games:['#3a335e','#131733','#82e6e1','Kit','The high score table is all initials. Mine are the three question marks.'],
    spencer:['#654879','#21172e','#ff8546','Lee','The lava lamps have a two-minute head start on us.'],
    pink:['#db7e9f','#271b30','#ffacca','Rose','I tie every bow twice. Once for the box, once for me.'],
    music:['#678599','#302747','#ff8355','Mel','Side A for the drive down. Side B for getting lost on the way home.'],
    books:['#97b27b','#5e3834','#ffd787','Jo','There’s a chair in the corner. Stay until the chapter ends.']
  };
  // Wearables carry their real avatar-maker style index and fabric dye.
  const goods={
    pants:[['Garden cargos',17,4,'#659461'],['Sunshine chinos',14,1,'#f09b30'],['Beach shorts',9,2,'#ed5259']],
    denim:[['Boardwalk blue jeans',16,0,'#416fa8'],['Midnight denim',19,5,'#1f345b'],['Stonewashed shorts',12,2,'#6faac7']],
    noble:[['Duke of Burgundy',24,6,'#852445'],['Royal plum',23,5,'#583e8b'],['Sunday best',18,6,'#343046']],
    twist:[['Tangerine twist',20,5,'#ef7427'],['Mint two-step',17,4,'#40b893'],['Disco violet',22,5,'#b454d3']],
    hats:[['Carolina cap',9,2,'#3586bb'],['Sunflower straw hat',12,1,'#eca93d'],['Red wool cap',11,15,'#cb3457'],['Fancy top hat',20,11,'#644694']],
    pretzel:[['Sea salt pretzel',3],['Cinnamon twist',4],['Pretzel with cheese',5]],
    cookie:[['Giant cookie cake',18]],
    pink:[['Rose ribbon gift box',7],['Peach blossom perfume',13],['Boxed star pajamas',15]],
    music:[['Saltwater Side A',9],['Traffic Lights',8],['Slow Ferry Home',9]],
    spencer:[['Pocket lava lamp',8],['Glow-in-the-dark stars',4],['Rubber duck in shades',6]],
    books:[['The Last Bus to Wrightsville',7],['A Field Guide to Lost Socks',6],['The Lighthouse Keeper’s Cat',8]]
  };
  const label=k=>FarmMall.stores[k];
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
  function goodsArt(a,k,x,y,i){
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
      box(x-6,y-3,12,3,dark);f([[x-6,y-3],[x-3,y-21],[x+3,y-21],[x+6,y-3]],c);
      e(x+1,y-8,3,3,pink);e(x-1,y-15,2,3,red);r(x-3,y-21,6,3,ink);
    }else if(i%3===1){
      box(x-6,y-13,13,13,pink);r(x-4,y-11,2,6,white);r(x-3,y-16,7,4,gold);box(x-4,y-20,9,5,dark);
    }else{
      box(x-10,y-13,20,13,i%2?ink:pink);box(x-11,y-15,22,4,cream);
      r(x-2,y-13,4,12,red);
      for(const j of [-1,1])f([[x,y-14],[x+j*7,y-20],[x+j*8,y-14]],red);
    }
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
      box(x,12,75,82,trim,ink,accent);
      for(let j=0;j<2;j++){
        box(x+4,18+j*36,67,33,night?'#242040':wall,ink);
        r(x+5,48+j*36,65,3,accent);
        for(let i=0;i<3;i++)goodsArt(a,k,x+16+21*i,46+j*36,i+j+(x>100?1:0));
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
    r(78,116,124,6,'#281c3349');
    box(82,82,116,35,trim,ink,accent);box(78,77,124,14,sand,ink,cream);
    for(let x=87;x<196;x+=16)r(x,94,12,17,wall);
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
  function make(id,t){
    const k=id.slice(5),shop=label(k),w=280,h=232,a=kit(w,h);
    inside(a,k);
    const spawn={x:140,y:185},targets=[{kind:'portal',id:'exit',to:shop.wing,label:'Return to the mall',
      x:140,y:217,dir:'down',arrival:spawn,hitbox:{x:104,y:205,w:72,h:27}}];
    const blocks=[{key:'counter',x:78,y:77,w:124,h:38}];
    function look(id,label,x,y,bx,by,bw,bh){
      targets.push({kind:'look',id,mall:true,store:k,label,x,y,hitbox:{x:bx,y:by,w:bw,h:bh}});
    }
    look('counter',k==='games'?'Play at the arcade':shop.name,140,125,76,10,128,109);
    const theme=k==='games'?'Play':k==='cookie'?'Decorate a cake':'Browse';
    for(const x of [31,249]){
      const left=x<140;
      blocks.push({key:'shelf'+x,x:x-23,y:147,w:46,h:36},
        {key:'corner'+x,x:x-14,y:205,w:28,h:17});
      look(left?'window':'shelf',theme,left?64:216,157,x-27,123,54,63);
      look(left?'left':'right',theme,x,125,x-28,10,56,112);
      if(k==='games')blocks.push({key:'cabinet'+x,x:x-23,y:85,w:46,h:36});
    }
    const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {name:shop.name,w,h,blocks,targets,spawn,spots:{},seats:[{x:208,y:126,face:'left',fixed:true}],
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
        if(k==='spencer')for(const x of [24,45,66,213,234,255])p.ellipse(x,36+Math.sin(x+c*2)*5,2,2,pink);
      }};
  }
  function locals(id,t,local){
    const k=id.slice(5),[wall,trim,accent,name]=palettes[k];
    return [{...local(id+'-shop',name,32,['noble','hats','spencer','cookie'].includes(k)?'Male':'Female',3+k.length%6,
      {shirtColor:trim,hat:slot(k)?2:0,hatColor:accent}),mall:true,store:k}];
  }
  function meet(p){menu(p.store);}
  function use(o,t){
    if(o.id==='counter'||o.store==='games'||o.store==='cookie')return menu(o.store);
    view(o.store,['shelf','right'].includes(o.id)?goods[o.store].length-1:0);
  }
  function menu(k){
    if(k==='games')return arcade();
    if(k==='cookie')return bakery(0,'');
    const items=goods[k].map(([name,price],i)=>{
      const worn=get('mallClothes',{})[slot(k)];
      const own=slot(k)&&bag().includes(name);
      return [name+' · '+(own?worn?.[0]===k&&worn[1]===i?'Wearing':'In bag':'$'+price),()=>view(k,i),'item-'+i];
    });
    if(k==='pretzel'){
      const snack=bag().find(s=>goods[k].some(g=>g[0]===s));
      if(snack)items.push(['Eat '+snack,()=>taste(snack),'taste']);
    }
    const root=show(label(k).name,canvas(164,35,label(k).name)+text(palettes[k][4])+fine(balance()),[...items,finish]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.r(0,0,164,35,palettes[k][1]);a.r(0,28,164,7,sand);
    for(let i=0;i<goods[k].length;i++)goodsArt(a,k,82+(i-(goods[k].length-1)/2)*39,29,i);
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
  function receipt(k,name,cost){
    if(!order(name,cost))return;
    const food=k==='pretzel'||k==='cookie';
    show(label(k).name,text(name+' is in the family bag.')+fine('$'+cost+' paid · '+balance()),[
      food&&[k==='cookie'?'Share the cake':'Eat the pretzel',()=>taste(name),'taste'],
      ['Keep shopping',()=>menu(k),'again'],finish]);
  }
  function view(k,i,notice=''){
    const item=goods[k][i],[name,cost]=item,part=slot(k),wearing=get('mallClothes',{}),worn=wearing[part];
    const owned=part&&bag().includes(name),on=owned&&worn?.[0]===k&&worn[1]===i;
    function buy(){
      if(!part)return receipt(k,name,cost);
      if(!owned&&!order(name,cost))return;
      set('mallClothes',{...wearing,[part]:on?null:[k,i]});
      FarmGame.recast();view(k,i,on?'Back in the family bag.':owned?'Wearing it again.':'Bought and wearing it.');
    }
    const extra={
      books:['Read a page',()=>read(i),'read'],
      music:['Play a sample',()=>play(i),'play']
    }[k];
    const root=show(label(k).name,canvas(162,62,name)+text(name)+fine((notice|| (part?'Fitting room · ':''))+' '+balance()),[
      [on?'Take off':owned?'Wear again':(part?'Buy and wear':'Buy')+' · $'+cost,buy,'buy'],extra,
      ['Browse all',()=>menu(k),'browse'],finish]);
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
      a.d.save();a.d.scale(2,2);goodsArt(a,k,40,26,i);a.d.restore();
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
    show(goods.books[i][0],text(excerpts[i]),[['Slip in a bookmark',()=>view('books',i),'back'],finish]);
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
    const best=get('mallMemory',0),level=seq.length;
    const again=['Play again',()=>arcade(),'again'];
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
      show('One light off',text('Light '+(index+1)+' was '+(seq[index]+1)+'.'),[
        ['Try the same lights',()=>arcade(seq,-1,true),'retry'],['Start over',()=>arcade(),'again'],finish]);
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
