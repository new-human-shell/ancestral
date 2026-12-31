/* Each map has a static painted floor and depth-sorted furniture. World units
 * are art pixels. Targets stand on the accessible side of their objects. */
'use strict';
window.FarmTown=(()=>{
  const ink='#532d30',cream='#ffedb4',sun='#ffd363',wood='#ad582b',leaf='#398347';
  const point=(x,y)=>({x,y});
  const intact=(...args)=>window.FarmMaterials?.prop(...args)!==false;
  const block=(key,x,y,w,h)=>({key,x,y,w,h});
  // Hitboxes follow the visible art. The separate x/y is where the walker goes.
  const area=(x,y,w,h)=>({x,y,w,h});
  const portal=(id,label,to,dir,x,y,ax,ay,hitbox)=>({kind:'portal',id,label,to,dir,x,y,arrival:point(ax,ay),hitbox});
  const look=(id,label,x,y,hitbox,text)=>({kind:'look',id,label,x,y,hitbox,text});
  const patrol=(...path)=>({...path[0],path});
  const noise=(...args)=>FarmArt.noise(...args);
  // Glyphs painted by hand to keep the storefronts legible at 1:1 zoom.
  const letters={
    A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',
    Q:'25573',V:'55552',X:'55255',Z:'71247','-':'00700',4:'55711',0:'25552',I:'72227',J:'11152',K:'55655',L:'44447',O:'25552',P:'65644',
    R:'65655',S:'34216',T:'72222',U:'55557',Y:'55222',1:'26227',2:'61247',3:'61216'
  };
  const wide={M:[17,27,21,17,17],N:[17,25,21,19,17],W:[17,17,21,27,17]};
  function text(p,x,y,str,c,scale=1){
    let left=Math.round(x-(str.length*4-1+2*(str.match(/[MNW]/g)||[]).length)*scale/2);
    for(const ch of str){
      const rows=wide[ch]||letters[ch],width=wide[ch]?5:3;
      if(rows)for(let i=0;i<5;i++)for(let j=0;j<width;j++)
        if(rows[i]&(1<<(width-1-j)))p.rect(left+j*scale,y+i*scale,scale,scale,c);
      left+=(width+1)*scale;
    }
  }
  function stamp(d,name,x,y,v=0){
    const s=FarmArt.stamp(name,v);
    if(window.FarmMaterials?.stamp(name,x,y,s)===false)return;
    d.drawImage(s,Math.round(x-s.width/2),y-s.height+2);
  }
  function box(p,x,y,w,h,fill,edge=ink,light){
    p.rect(x,y,w,h,edge);p.rect(x+1,y+1,w-2,h-2,fill);
    if(light)p.rect(x+1,y+1,w-2,1,light);
  }
  function path(p,x,y,x2,y2,width){
    const n=Math.ceil(Math.hypot(x2-x,y2-y));
    for(const [size,c] of [[width+2,'#9baa49'],[width,'#de9f51'],[width-2,'#f6c87b']])
      for(let i=0;i<=n;i+=3)p.ellipse(Math.round(x+(x2-x)*i/n),Math.round(y+(y2-y)*i/n),size,size-3,c);
    for(let j=0;j<n;j++){
      const a=noise(x,j)%n,b=noise(y,j)%width-Math.floor(width/2);
      p.rect(x+(x2-x)*a/n+b,y+(y2-y)*a/n+(j%9-4),1+j%3,1,j%2?'#eab566':'#ffda8e');
    }
  }
  function flowers(p,x,y,n){
    const r=p.rect;
    for(let i=0;i<n;i++){
      const u=x+i*4,v=y+noise(i,x)%4;
      r(u,v-3,1,5,'#246441');r(u-2,v,2,1,'#308136');r(u+1,v-1,2,1,'#bee542');
      r(u-1,v-4,3,3,['#fa4e76','#fff8cd','#f8aa23','#a273e3'][noise(i,y)%4]);r(u,v-3,1,1,sun);
    }
  }
  function meadow(d,p,w,h){
    const {rect:r,ellipse:e}=p;
    r(0,0,w,h,'#89c94f');
    for(let i=0;i<w*h/65;i++){
      const x=noise(i,41)%w,y=noise(i,42)%h;
      e(x,y,3+i%6,2+i%2,['#8dcf55','#80c44c','#8dca4c'][i%3]);
      r(x-2,y,3,1,'#a4df59');
      if(i%5===0){r(x,y,2,2,'#55a647');r(x+2,y-1,1,2,'#55a647');r(x-1,y-1,2,1,'#bfec65');}
    }
    for(let x=2;x<w;x+=16)stamp(d,x%3===0?'pine':'tree',x,36+noise(x,34)%9,1);
  }
  function light(p,x,y,rx,ry){
    for(let i=3;i>0;i--)p.ellipse(x,y,Math.ceil(rx*i/3),Math.ceil(ry*i/3),'rgba(255,187,83,.12)');
  }
  function fireflies(p,clock,points){
    for(const [i,[x,y]] of points.entries()){
      const t=clock+i*7,l=Math.round(x+6*Math.sin(t)),v=Math.round(y+3*Math.sin(t*1.6));
      if(Math.sin(t*2)>.05){p.ellipse(l,v,4,3,'rgba(255,245,89,.12)');p.rect(l,v,1,1,'#ffffb4');}
    }
  }

  // A shallow stream curves round the yard. The contact strips and the
  // painting share the bank curve, including the gap under the footbridge.
  function stream(y){return Math.round(137+7*Math.sin(y/32)+4*Math.cos(y/17));}
  // Keep both banks clear at the footbridge. Loose stones sit on the
  // dry lip of the bank, so even the smallest can be hit from the path.
  function creekStones(){
    return [['sandstone',-1,95,.35],['granite',1,68,.6],['limestone',1,111,.5],
      ['limestone',-1,164,.5],['granite',1,182,.6],['sandstone',-1,201,.35],
      ['limestone',1,232,.5]].map(([kind,side,y,size])=>({kind,x:stream(y)+side*22,y,size}))
      .filter(({kind,x,y,size})=>intact(kind,x,y,{w:18,h:14,size}));
  }
  function creekStone({rect:r,ellipse:e},{kind,x,y}){
    e(x,y,9,2,'#27483772');
    if(kind==='sandstone'){
      // A weathered slab with two visible beds.
      e(x,y-3,8,4,'#653f38');r(x-6,y-5,13,5,'#bf6f46');
      e(x-1,y-6,6,3,'#f0ac63');r(x-5,y-8,6,1,'#ffdf94');
      r(x-6,y-3,11,1,'#92452f');r(x-4,y-2,9,1,'#ea9653');
    }else if(kind==='limestone'){
      e(x,y-4,7,5,'#635856');e(x,y-5,6,4,'#b99f80');
      e(x-1,y-7,5,3,'#ebd59b');r(x-4,y-9,5,1,'#fff5d6');
      r(x+2,y-6,2,1,'#af8960');r(x,y-5,1,1,'#af8960');
    }else{
      e(x,y-5,8,6,'#323347');e(x,y-6,7,5,'#60617c');
      e(x-2,y-8,5,4,'#a0a1b8');r(x-5,y-11,5,1,'#e3e4ef');
      for(const [i,j] of [[-4,-8],[0,-10],[-2,-5],[3,-7],[4,-4]]){
        r(x+i,y+j,2,1,'#443f57');r(x+i-1,y+j+1,1,1,'#e7dbda');
      }
    }
  }
  function garden(){
    const blocks=[block('fountain',50,72,46,23),block('swings',182,77,78,21),
      block('bench',23,171,32,12),block('basket',235,181,17,12),
      block('tree',32,96,10,7),block('tree',263,144,10,8),
      block('tree',165,203,9,9),block('tree',108,64,9,6)];
    for(let y=40;y<246;y+=4)if(y<124||y>=148)blocks.push(block('creek',stream(y)-14,y,29,4));
    return {
      name:'Backyard',w:288,h:264,bounds:{x:19,y:48,w:250,h:195},spawn:point(76,216),
      hasBench:intact('bench',39,182,{block:'bench',w:33,h:18}),
      hasFountain:intact('fountain',73,95,{block:'fountain',target:'fountain',w:51,h:54}),
      stones:creekStones(),
      blocks,targets:[
        portal('exit','Back inside','rabbit','down',76,237,76,216,area(57,228,39,26)),
        look('fountain','Fountain',73,102,area(48,42,51,54),'A little rainbow flickers in the spray. There’s a penny on the bottom.'),
        {kind:'swing',id:'swings',label:'Ride the swing',x:207,y:105,hitbox:area(179,42,82,57)},
        look('bridge','Footbridge',129,136,area(100,112,62,43),'A tiny gold fish slips under the bridge.'),
        look('picnic','Picnic basket',230,197,area(195,170,57,33),'Someone has packed apple slices and a little stack of napkins.')
      ],spots:{swing:{x:207,y:93,face:'down'}},seats:[],base:gardenFloor,animate:gardenLife,
      swingAt:t=>point(207,93+swingMotion(t,0,true).dy)
    };
  }
  function bench(p,x,y){
    for(const i of [-13,11])p.rect(x+i,y-17,3,18,ink);
    for(let i=0;i<3;i++)box(p,x-16,y-17+i*5,33,5,'#c77b43',ink,'#ffc476');
    p.rect(x-16,y-7,33,2,'#f4a553');p.rect(x-16,y-3,33,2,'#874122');
  }
  function gardenFloor(d,p){
    const {rect:r,ellipse:e}=p;
    meadow(d,p,288,264);
    path(p,76,244,76,119,13);path(p,74,137,221,137,12);path(p,221,138,221,99,12);
    for(const [x,y] of [[76,137],[221,137]]){
      r(x-10,y-11,21,12,'#f6c87b');r(x-9,y-4,3,1,'#eab566');r(x+4,y-7,2,1,'#ffda8e');
    }
    r(66,137,21,15,'#f6c87b');r(71,141,4,1,'#eab566');r(79,147,3,1,'#ffda8e');
    for(let x=19;x<280;x+=42)stamp(d,'fence',x,49);
    for(let y=33;y<265;y+=22)for(const x of [3,287])stamp(d,'tree',x,y,Number(y%3!==0));
    for(let x=30;x<274;x+=17)if(x<101||x>163)flowers(p,x,50,4);
    for(let y=0;y<264;y++){
      const x=stream(y);
      r(x-17,y,35,1,'#65a343');r(x-15,y,31,1,'#d2a354');r(x-13,y,27,1,'#237892');
      r(x-11,y,23,1,'#3ba7bf');r(x-10,y,19,1,'#56c9ce');
      if(y%3===0)r(x+noise(y,1)%19-10,y,1+y%5,1,y%2?'#a3ebdc':'#318fac');
      if(y%29===0){const k=x+(y%2?-7:7);e(k,y,4,2,'#277c5e');e(k,y-1,3,1,'#93ce55');r(k,y-3,3,2,'#ff8da9');}
    }
    for(const y of [79,110,175,214])for(let i=0;i<4;i++){
      const x=stream(y)-23+i*2;
      r(x,y-i%3*2,1,8,'#337a38');r(x,y-i%3*2-3,2,4,'#9c5029');r(x-2,y+4,2,2,'#467d35');
    }
    // The arched bridge has separate rear and near rails for depth sorting.
    e(131,145,29,6,'#307477');
    for(let i=0;i<10;i++){
      const x=101+6*i,y=123+Math.floor((i-4.5)**2/5);
      r(x,y,6,27,ink);r(x,y+1,5,22,i%3?'#d88745':'#c27437');r(x,y+1,1,22,'#f9af5c');
      r(x+2,y+3+i%3,2,5,'#b86532');r(x,y+24,5,2,'#924320');
    }
    rail(p,124);
    // Gingham blanket, plate of apples and ball on the east bank.
    r(195,170,57,33,'#884339');
    for(let i=0;i<11;i++)for(let j=0;j<6;j++)r(196+i*5,171+j*5,5,5,[cream,'#f79a79','#d14b45'][(i%2)+(j%2)]);
    e(215,183,7,4,'#bf6b54');e(215,182,7,4,'#fff4d5');
    for(let i=0;i<3;i++){e(212+i*3,181+i%2,2,2,'#db393c');r(212+i*3,178+i%2,2,1,leaf);}
    e(230,210,6,2,'#518f3b');e(229,205,5,5,'#bf3041');e(228,204,4,4,'#ff6552');r(225,203,8,2,cream);
    for(const [x,y] of [[20,150],[83,180],[242,221],[164,85],[184,162],[36,215],[92,115]])flowers(p,x,y,5);
    for(const x of [18,51,101,164,206,248,282])stamp(d,'fence',x,254);
    for(const x of [49,102])stamp(d,'sunflowers',x,239);
    box(p,59,231,35,14,wood,ink,sun);text(p,76,235,'HOWSE',cream);
    for(let j=0;j<4;j++)r(72+j,246+j,9-j*2,1,cream);
    e(218,94,41,9,'#73ab44');
  }
  function rail(p,y){
    for(let i=0;i<10;i++){
      const x=101+i*6,v=y-9+Math.floor((i-4.5)**2/5);
      p.rect(x,v,6,4,ink);p.rect(x,v+1,6,2,'#e8823c');p.rect(x,v,6,1,'#ffc15d');
      if(i%3===0){box(p,x,v-3,5,14,wood,ink,'#ffcf7b');p.rect(x+1,v,1,8,'#f59852');}
    }
  }
  function fountain(p,t){
    const {rect:r,ellipse:e}=p;
    e(73,83,25,12,'#484053');e(73,82,24,11,'#88706b');e(73,79,24,11,'#ead1a2');
    e(73,79,21,9,'#574d69');e(73,80,20,8,'#369bba');e(73,81,18,6,'#5ad5dc');
    for(let i=0;i<11;i++){
      const a=i*Math.PI/10;
      r(73+23*Math.cos(a),80+11*Math.sin(a),2,3,'#806869');
      r(73+22*Math.cos(a),79+10*Math.sin(a),2,1,'#fff2ce');
    }
    box(p,68,63,11,18,'#ba987e');r(69,64,3,16,'#ffe6ad');
    e(73,64,13,6,'#75606b');e(73,62,14,5,'#e5bf8f');e(73,61,13,4,'#ffefc7');e(73,61,11,3,'#4db6d2');
    for(const sign of [-1,1]){
      for(let i=0;i<11;i++){
        r(73+sign*i,60-11*Math.sin(i*.31),1,2,'#e0fdfa');
        r(73+sign*(11+i*.48),62+i*1.7,1,2,i%3?'#b1fff3':'#43bfe1');
      }
      for(let i=0;i<4;i++){
        const a=(t*1.6+i*.25)%1;
        r(73+sign*(11+6*a),62+a*a*17,2,2,'#efffff');
        r(73+sign*(9+i*2),82+Math.sin(i+t*5),3,1,'#c2fff5');
      }
    }
    e(73,55,4,3,'#877572');r(71,48,4,7,'#f5dd9b');e(73,47,3,3,'#58dfed');
    r(72,43+Math.sin(t*5),2,6,'#e9fff7');r(67,45+Math.cos(t*3),1,2,cream);
  }
  // The farther the seat moves from rest, the higher it arcs. Its shadow
  // stays on the ground, while the rider and board share one projected Y.
  function swingMotion(t,i,riding){
    const angle=Math.sin(t*(i?2.6:2.4)+i)*(riding?.42:.11);
    const shadow=Math.round(17*Math.sin(angle));
    return {shadow,dy:shadow-Math.round(37*(1-Math.cos(angle)))};
  }
  function swings(p,t,riding){
    const {rect:r,poly:f,ellipse:e}=p;
    for(const x of [193,246])for(const side of [-1,1]){
      const dx=10*side;
      f([[x-3,45],[x+3,45],[x+dx+3,96],[x+dx-3,96]],ink);
      f([[x-2,46],[x+2,46],[x+dx+2,95],[x+dx-2,95]],side<0?'#f05336':'#ac3732');
      f([[x-2,46],[x-1,46],[x+dx-1,94],[x+dx-2,94]],sun);
    }
    box(p,187,42,66,7,'#d6453e',ink,'#ffbd51');
    for(let i=0;i<2;i++){
      const x=207+i*25,{dy,shadow}=swingMotion(t,i,!i&&riding);
      e(x,94+shadow,10,2,'#53813e');
      for(const u of [x-7,x+6]){
        r(u,46,2,38+dy,'#784439');r(u,46,1,38+dy,sun);r(u-1,47,4,2,ink);
        for(let v=50;v<83+dy;v+=4)r(u,v,1,1,'#a45a35');
      }
      box(p,x-9,83+dy,18,6,i?'#36a8b3':'#559e44',ink,i?'#99f9ec':'#c0f07c');
    }
  }
  function gardenLife(d,p,t,time,layer,room){
    for(let i=0;i<45;i++){
      const y=Math.floor((i*13+t*7)%264);
      if(y<120||y>154)p.rect(stream(y)+noise(i,42)%16-9,y,2+i%3,1,'#c4fce4');
    }
    const fishY=181+20*Math.sin(t*.8),fishX=stream(fishY)+5*Math.cos(t*.8);
    p.ellipse(fishX,fishY,2,3,'#f6902e');p.rect(fishX-1,fishY-1,3,2,cream);
    p.rect(fishX-2,fishY-4*Math.sign(Math.cos(t*.8)),4,1,'#ff9136');
    // The paper boat fits under the bridge. Draw only the part above water
    // on either side of the deck so it disappears under the boards.
    if(window.FarmDay&&!FarmDay.clue()){
      const y=Math.floor(t*13%288)-8,x=stream(y)+Math.round(Math.sin(t*2)*2);
      const boat=['....v.v....','....v.v....','...vvvvv...','...viviv...','...vvwvv...','w..vvvvv..w','wwwwwwwwwww','.ggggggggg.','..ggggggg..','...bbbbbb..'];
      const colors={v:'#9c55b9',i:'#321849',w:'#ffefd7',g:'#ffb23e',b:'#258ba3'};
      boat.forEach((row,j)=>{
        if(y+j>=112&&y+j<=150)return;
        for(let i=0;i<row.length;i++)if(row[i]!=='.')p.rect(x+i-5,y+j,1,1,colors[row[i]]);
      });
    }
    for(const [x,y] of room.trees)layer(y,()=>stamp(d,'tree',x,y,Number(x%3===0)));
    for(const stone of room.stones)layer(stone.y,()=>creekStone(p,stone));
    if(room.hasFountain){p.ellipse(74,92,28,7,'#629c36');layer(95,()=>fountain(p,t));}
    layer(room.swinging?76:98,()=>swings(p,t,room.swinging));layer(149,()=>rail(p,149));
    if(room.hasBench)layer(182,()=>bench(p,39,182));
    layer(193,()=>stamp(d,'basket',243,193));
    if(time.night)layer(10000,()=>{
      p.rect(0,0,288,264,'rgba(27,29,94,.53)');if(room.hasFountain)light(p,73,76,32,23);
      fireflies(p,t,[[52,130],[86,91],[154,173],[209,159],[184,68],[262,120],[123,98],[40,212],[69,170]]);
    });
  }

  const lamps=[68,223,285,448,674,846,1036];
  function town(){
    return {
      name:'Pflugerville, Texas · Main Street',w:1052,h:260,bounds:{x:4,y:93,w:1038,h:139},spawn:point(38,151),
      hasBench:intact('bench',244,206,{block:'bench',w:33,h:18}),
      hasTerrace:intact('table',122,208,{block:'terrace',w:58,h:54,label:'Patio table'}),
      blocks:[block('bakery',77,89,135,26),block('preschool',296,89,142,26),
        block('grocer',495,89,164,26),block('diner',693,89,142,26),block('gym',859,89,158,26),block('bicycle',875,201,42,10),block('square',237,93,32,26),block('bench',227,196,35,10),
        block('terrace',96,186,50,22),block('bus',348,191,73,22),
        ...lamps.flatMap(x=>[block('lamp',x-3,125,6,5),block('tree',x-7,204,14,9)]),
        block('maple',25,105,18,10),block('maple',462,105,18,10),
        block('hedge',0,93,10,39),block('hedge',0,170,10,63)],
      targets:[portal('hospital','Community hospital','call-street','down',550,212,550,179,area(513,187,74,37)),
        portal('court','Jing’s upstairs apartment','jing-landing','down',750,212,750,179,area(714,187,74,37)),
        portal('neighborhood','East · Briarwood Road','neighborhood','right',1035,152,1016,152,area(993,127,59,50)),
        portal('panera','Panera Bread · Stone Hill','panera','up',144,120,144,132,area(72,25,145,95)),
        portal('school','Preschool','school','up',367,120,367,132,area(287,11,160,109)),
        portal('heb','H-E-B · Pflugerville Parkway','heb','up',577,120,577,132,area(489,27,176,93)),
        portal('ihop','IHOP · 24 hours','ihop','up',764,120,764,132,area(687,27,154,93)),
        portal('cowboys','Cowboys Fit · Gym','cowboys','up',938,120,938,132,area(852,21,172,99)),
        portal('lane','Homestead lane','outside','left',11,151,38,151,area(0,105,50,29)),
        look('clock','Town clock',253,126,area(236,74,34,46),'The little brass hands tell the same time as your phone.'),
        look('bus','School bus',382,184,area(347,178,75,37),'A tiny yellow bus. There’s a paper dinosaur taped to the back window.')],
      seats:[patrol(point(115,150),point(72,167),point(209,167),point(190,150)),
        patrol(point(257,160),point(342,160),point(342,143),point(257,143)),
        patrol(point(429,181),point(468,186),point(468,148),point(429,148)),
        patrol(point(316,201),point(279,183),point(311,175))],
      spots:{mei:point(157,182),luna:point(171,182)},base:street,animate:streetLife
    };
  }
  function pastry(p,x,y){
    p.ellipse(x,y+1,7,3,'#783726');p.ellipse(x,y,7,3,'#d27526');p.ellipse(x-1,y-1,5,2,'#f1a537');
    for(let i=-4;i<=4;i+=4){p.rect(x+i,y-2,1,2,'#fff097');p.rect(x+i-1,y,1,1,'#fff097');}
  }
  function windowPane(p,x,y,w,h,night){
    const {rect:r}=p;
    box(p,x-2,y-2,w+4,h+5,'#c57535',ink,cream);
    box(p,x,y,w,h,night?'#fa9c48':'#3d9ba8',ink);
    r(x+2,y+2,w-4,h-7,night?'#ffdf80':'#8cdeda');
    for(let j=0;j<7;j++)r(x+10-j,y+3+j,3,1,night?'#fff3a5':'#d6f3e6');
    r(x+1,y+8,w-2,2,'#714039');r(x+Math.floor(w/2),y+1,2,h-2,'#714039');
    r(x-3,y+h,w+6,2,'#ffcb66');r(x-3,y+h+2,w+6,2,ink);
  }
  function entrance(p,x,school){
    const {rect:r}=p;
    box(p,x-14,74,29,39,'#88412b',ink,sun);
    box(p,x-10,78,21,34,school?'#cf3936':'#305847',ink);
    windowPane(p,x-7,81,15,12,true);
    r(x-7,99,15,9,school?'#fc6b37':'#537944');r(x-6,100,13,1,sun);r(x+6,96,3,3,sun);
    for(let i=0;i<3;i++){
      r(x-13-i*2,110+i*3,27+i*4,3,'#86524a');r(x-13-i*2,110+i*3,26+i*4,2,'#e0b07a');
    }
  }
  function brick(p,x,y,w,h){
    p.rect(x,y,w,h,'#843a2c');
    for(let j=0;j<h-4;j+=5)for(let k=0;k<w;k+=10){
      const a=k+(j%2?0:-5);
      p.rect(x+Math.max(0,a),y+j,Math.min(w-a,9,9+a),4,['#bc553d','#d3633d','#da7147'][noise(k,j)%3]);
      if(a>0)p.rect(x+a+1,y+j,5,1,'#e58149');
    }
  }
  function bakery(p,night){
    const {rect:r,poly:f}=p;
    box(p,77,37,135,78,'#eca253',ink);
    brick(p,79,41,130,72);
    for(const x of [81,123,161,201])box(p,x,55,7,58,'#dca064',ink,'#fbd38a');
    // Recessed bread windows and striped canvas shades.
    for(const x of [91,167]){
      windowPane(p,x,75,31,26,night);
      for(let j=0;j<2;j++)pastry(p,x+8+j*14,97);
      box(p,x-5,106,41,8,wood,ink,cream);flowers(p,x-2,104,9);
      f([[x-1,61],[x+31,61],[x+38,77],[x-8,77]],ink);
      for(let j=0;j<7;j++){
        const a=x-1+j*5,b=x-6+j*6;
        f([[a,62],[a+5,62],[b+6,75],[b,75]],j%2?'#f1e4ae':'#5b893c');
        r(b,75,6,4,j%2?'#d5b682':'#347344');r(b+1,79,4,1,j%2?'#d5b682':'#155040');
      }
    }
    entrance(p,144,false);
    box(p,89,25,111,19,'#475e38');r(91,26,107,2,'#859539');
    for(let x=92;x<198;x+=7)r(x,27,2,14,'#314b37');
    box(p,72,39,145,8,'#9f5635',ink,'#f2af52');box(p,75,47,139,13,'#f5c875',ink,cream);
    box(p,76,44,137,19,'#2e5941',ink,'#ffc54c');
    text(p,144,49,'PANERA BREAD',cream,2);
    for(const x of [86,202])pastry(p,x,54);
    f([[121,75],[128,64],[160,64],[167,75]],ink);r(126,72,37,2,sun);
    for(let j=0;j<7;j++)r(131+j*4,65,2,7,'#718c44');
  }
  function rainbow(p,x,y,radius){
    for(const [i,c] of ['#ff5b5a','#ffac33','#fff265','#5cc56a','#49bce7','#7668ba'].entries()){
      for(let k=0;k<60;k++){
        const t=k*Math.PI/59;
        p.rect(x+(radius-i*2)*Math.cos(t)-1,y-(radius-i*2)*Math.sin(t),3,3,c);
      }
    }
    for(const a of [-radius+3,radius-3]){
      p.ellipse(x+a,y+1,6,2,'#fffbdf');p.ellipse(x+a,y-1,3,3,'#fffbdf');
    }
  }
  function preschool(p,night){
    const {rect:r,poly:f}=p;
    box(p,296,59,142,56,'#ffcb69',ink);
    for(let y=61;y<114;y+=5){r(298,y,138,1,'#ce7931');r(298,y+1,138,1,'#fff395');}
    for(const x of [298,340,388,430])box(p,x,59,6,55,'#4daeaa',ink,'#bbf2c6');
    f([[287,66],[307,31],[427,31],[447,66]],ink);
    f([[291,64],[308,33],[426,33],[443,64]],'#c73832');
    for(let j=0;j<6;j++){
      const x=309-j*3,y=34+j*5;
      r(x,y,116+6*j,2,'#f36937');
      for(let i=x+j%2*4;i<729-x;i+=8)r(i,y,1,4,'#983038');
    }
    r(306,31,122,2,'#ffb451');r(289,65,156,3,ink);
    // Bell tower and little flag above the entrance.
    r(366,1,2,28,ink);f([[368,2],[384,5],[368,10]],'#e23737');
    box(p,354,24,26,19,'#ffd674');box(p,359,26,16,18,ink);
    p.ellipse(367,34,4,6,'#f4a730');r(361,37,12,3,sun);
    f([[348,26],[367,11],[386,26]],ink);f([[352,24],[367,14],[382,24]],'#2a9691');r(351,24,33,1,'#98ead0');
    entrance(p,367,true);
    box(p,325,47,84,21,'#397278',ink,'#8ee0d5');text(p,367,52,'PRESCHOOL',cream,2);
    box(p,346,67,42,9,'#268079');r(350,70,34,2,'#92edeb');
    for(const x of [307,395]){
      windowPane(p,x,77,29,21,night);
      for(let i=0;i<3;i++){box(p,x+i*10,103,10,10,['#be4d3f','#237789','#497937'][i]);text(p,x+5+i*10,105,'ABC'[i],cream);}
    }
  }
  function marketFront(p,x,w,label,color,night){
    const {rect:r,poly:f}=p,l=x-w/2;
    box(p,l,36,w,79,'#d7a484',ink,cream);
    for(let y=64;y<113;y+=5)r(l+2,y,w-4,1,'#aa6e53');
    f([[l-5,46],[l+12,27],[l+w-12,27],[l+w+5,46]],ink);
    f([[l,44],[l+14,29],[l+w-14,29],[l+w,44]],color);
    box(p,l+5,47,w-10,19,color,ink,cream);
    text(p,x,52,label,cream,2);
    for(const a of [l+12,l+w-49])windowPane(p,a,76,36,25,night);
    entrance(p,x,false);
    if(label==='IHOP')text(p,x,67,'24 HOURS',ink);
    else {text(p,l+31,105,'BBQ',ink);text(p,l+w-31,105,'RX',ink);}
  }
  function gymFront(p,night){
    const {rect:r,ellipse:e,poly:f}=p,steel='#1e3452',rim='#9ebed1',ice='#effeff';
    e(938,112,85,6,'#43233568');
    brick(p,859,43,158,70);
    for(const x of [857,911,958,1010]){
      box(p,x,37,10,78,rim,steel,ice);r(x+2,40,2,71,'#d0e2d9');r(x-1,110,12,5,steel);
    }
    for(const x of [870,969]){
      box(p,x,67,38,42,night?'#fbba6b':'#7dccd6',steel,ice);
      for(let i=0;i<4;i++){
        const u=x+5+i*9;
        r(u,73,2,22,night?'#ffd687':'#a6e6dc');
        r(u-2,100-i%2*4,6,5,steel);r(u,93-i%2*4,2,9,steel);
      }
      for(let i=0;i<15;i++)r(x+25-i,69+i,5,1,night?'#ffda8d':'#cef6e2');
      r(x+18,68,2,40,steel);r(x,86,38,2,steel);r(x-1,109,40,2,ice);
    }
    box(p,854,35,168,30,steel,ink,rim);r(855,38,166,2,ice);r(855,61,166,2,rim);
    text(p,938,46,'COWBOYS FIT',ice,2);
    for(const x of [872,1004]){
      r(x-10,50,21,2,rim);
      for(const dx of [-7,-4,4,7]){r(x+dx-1,46,2,10,'#62cfdd');r(x+dx-1,46,2,2,ice);}
    }
    f([[899,36],[917,19],[959,19],[977,36]],steel);
    for(let j=0;j<16;j++){r(902+j,35-j,3,2,rim);r(972-j,35-j,3,2,rim);}
    r(917,19,42,2,ice);
    for(let i=0;i<7;i++)r(925+i*4,34-[3,6,5,10,5,6,3][i],2,[3,6,5,10,5,6,3][i],'#62cfdd');
    entrance(p,938,false);box(p,918,66,41,10,steel,ink,rim);text(p,938,69,'GYM',ice);
    for(const x of [864,1012]){
      e(x,115,11,3,'#6f4c3d');box(p,x-7,105,15,10,'#bf6934',ink,sun);
      for(let i=-2;i<=2;i++)e(x+i*3,101+i*i,4,6,i%2?'#34764b':'#53973a');
      flowers(p,x-7,104,4);
    }
    // A bike is locked to the rail across the path.
    for(const x of [884,907]){
      e(x,202,9,9,steel);e(x,202,7,7,'#d2dd9c');e(x,202,5,5,'#89c94f');
    }
    for(let i=0;i<13;i++){r(884+i,202-i,2,2,'#c74a32');r(896+i,190+i,2,2,steel);r(890+i,192+i,2,2,'#ac462d');}
    r(884,201,19,2,'#c74a32');r(885,190,9,3,steel);r(895,186,2,6,steel);r(894,186,7,2,steel);
  }
  function street(d,p,time){
    const {rect:r,ellipse:e}=p;
    meadow(d,p,1052,260);
    r(0,0,1052,24,time.night?'#313169':'#99dcf4');
    for(let i=0;i<29;i++)e(i*38,26+noise(i,0)%10,34,14,time.night?'#534671':'#78bfc1');
    for(let x=4;x<1062;x+=19)stamp(d,x%3?'tree':'pine',x,56+noise(x,4)%14,1);
    for(let x=7;x<1058;x+=24)stamp(d,'tree',x,90+noise(x,20)%10,0);
    path(p,0,151,92,151,19);
    // Sandstone pavers and a double course of narrow brick curbs.
    r(54,108,988,73,'#b58167');
    for(let y=110;y<180;y+=6)for(let x=54+(y%4?0:7);x<1041;x+=14){
      const z=noise(x,y);r(x,y,13,5,['#dcac85','#e6bd8a','#deb184','#e0b789'][z%4]);
      r(x+1,y,11,1,'#f4ce99');r(x+1+z%7,y+3,3,1,'#cd997a');
    }
    for(const y of [132,171])for(let x=53;x<1042;x+=7){
      r(x,y,6,3,'#b46547');r(x,y,6,1,'#ffe290');
    }
    for(const x of [34,471])if(intact('tree',x,115,{w:38,h:45,material:'maple',block:'maple'}))stamp(d,'tree',x,115);
    for(let x=13;x<1052;x+=44)stamp(d,'fence',x,244);
    for(let x=7;x<1057;x+=22)stamp(d,'tree',x,265,1);
    for(const x of [54,191,278,431])flowers(p,x,193,8);
    for(let x=33;x<1037;x+=30)flowers(p,x,231,4);
    for(const x of [84,303]){r(x,103,138,13,'#8e654d');r(x,116,133,2,'#b27f61');}
    bakery(p,time.night);preschool(p,time.night);
    box(p,350,84,34,11,'#246653',ink,'#91f4cb');
    text(p,366,87,'OPEN',cream);
    gymFront(p,time.night);
    marketFront(p,577,164,'H-E-B','#c73838',time.night);marketFront(p,764,142,'IHOP','#3e77aa',true);
    for(const x of [10,50]){r(x,225,4,8,ink);r(x+1,227,1,6,cream);}
    box(p,3,207,58,21,'#205654',ink,'#aad08a');
    text(p,32,211,'PFLUGERVILLE',cream);text(p,32,219,'TEXAS',sun);
    for(let i=0;i<=70;i++){
      const y=59+Math.round(Math.sin(i*Math.PI/70)*13);
      r(218+i,y,1,2,ink);
      if(i%9===0)for(let j=0;j<4;j++)r(215+i+j,y+1+2*j,7-j*2,2,['#ffd957','#ff7070','#60dcbb','#ece6ad'][i%4]);
    }
    r(25,116,4,18,ink);box(p,6,107,44,16,wood,ink,sun);text(p,32,112,'FARM',cream);
    for(let j=0;j<5;j++)r(10+j,114-j,1,1+j*2,cream);
    r(14,113,5,3,cream);
    r(1019,139,4,15,ink);box(p,991,128,59,15,wood,ink,sun);text(p,1016,133,'BRIARWOOD',cream);
    for(let j=0;j<5;j++)r(1045-j,135-j,1,1+j*2,cream);
    r(1038,134,5,3,cream);
    r(448,93,1,35,'#61713a');
    for(const x of lamps)stamp(d,'pot',x+10,123);
    for(let y=191;y<220;y+=7)for(let x=94;x<150;x+=8)r(x,y,7,6,'#d79f60');
  }
  function clocktower(p,time){
    const {rect:r,ellipse:e}=p;
    box(p,247,90,12,25,'#176464');
    r(249,92,2,18,'#6ccab2');box(p,243,109,20,7,'#397773',ink,cream);
    box(p,237,114,32,5,'#ad7959',ink,'#f2d084');
    for(const [rad,c] of [[14,ink],[13,'#3a7965'],[11,sun],[10,ink],[9,cream]])e(253,89,rad,rad,c);
    for(let i=0;i<12;i++)r(253+Math.cos(i*Math.PI/6)*8,89+Math.sin(i*Math.PI/6)*8,1,1,ink);
    const now=new Date();
    if(Number.isFinite(time.minutes))now.setHours(0,time.minutes);
    for(const [hour,length] of [[now.getMinutes()/60,7],[(now.getHours()+now.getMinutes()/60)/12,5]]){
      for(let j=0;j<=length;j++)r(253+j*Math.sin(hour*Math.PI*2),89-j*Math.cos(hour*Math.PI*2),1,1,ink);
    }
    r(252,88,3,3,'#bf4623');
  }
  function bus(p){
    const {rect:r,ellipse:e}=p;
    box(p,350,179,57,30,'#f7af28',ink,cream);
    box(p,405,190,15,19,'#f4a62a',ink,'#ffd856');
    r(349,196,57,3,ink);r(348,205,73,4,ink);
    for(let i=0;i<6;i++){
      const x=352+9*i;box(p,x,183,9,12,'#35748d');r(x+1,184,6,5,'#70c3ce');r(x+2,184,2,4,'#ace4d4');
    }
    r(354,189,5,3,'#83d35b');r(358,187,3,4,'#83d35b');r(417,196,2,4,cream);r(350,199,2,4,'#c23032');
    text(p,382,199,'SCHOOL',ink);
    for(const x of [361,405]){e(x,207,7,7,'#353146');e(x,207,4,4,'#a49381');e(x,207,2,2,'#625668');}
  }
  function terrace(p){
    const {rect:r,ellipse:e}=p;
    for(const x of [96,143]){box(p,x,183,9,23,wood);r(x,198,10,3,sun);}
    for(const x of [114,131])r(x,190,3,18,ink);
    e(122,193,20,7,ink);e(122,191,20,7,'#fdd79c');pastry(p,129,190);
    box(p,119,161,5,32,wood);
    for(let i=0;i<6;i++){
      const x=95+i*9;
      p.poly([[122,156],[x,170],[x+10,170]],i%2?'#ff6a43':'#fff2b8');
      r(x,170,9,4,i%2?'#b93836':'#e6b578');r(x+1,174,7,1,ink);
    }
    r(120,154,4,4,sun);
  }
  function streetLife(d,p,t,time,layer,room){
    for(const x of lamps){
      if(room.trees.some(([u])=>u===x))layer(213,()=>stamp(d,'tree',x,213));
      layer(131,()=>{
        box(p,x-2,103,5,27,'#477062');box(p,x-4,126,9,5,'#3b5455');
        box(p,x-5,93,11,13,'#efae55');p.rect(x-2,95,5,8,'#fff7ba');
        p.poly([[x-8,94],[x,86],[x+8,94]],'#254648');p.rect(x-6,93,13,1,'#7fb284');
      });
    }
    for(const [x,title,color] of [[550,'HOSPITAL','#2b7266'],[750,'FLATS','#635089']]){
      layer(212,()=>{
        p.rect(x-2,197,5,19,ink);box(p,x-32,189,65,16,color,ink,sun);text(p,x,194,title,cream);
        p.poly([[x-5,207],[x+5,207],[x,213]],cream);
      });
    }
    layer(119,()=>clocktower(p,time));
    if(room.hasBench)layer(206,()=>bench(p,244,206));
    layer(214,()=>bus(p));
    if(room.hasTerrace)layer(208,()=>terrace(p));
    if(time.night)layer(10000,()=>{
      p.rect(0,0,1052,260,'rgba(19,20,76,.46)');
      light(p,27,114,29,13);text(p,32,112,'FARM',cream);
      for(const x of lamps){light(p,x,99,21,21);light(p,x,129,23,9);p.rect(x-2,95,5,8,'#fff7ba');}
      for(const x of [107,182,321,409,519,630,712,807,894,982])light(p,x,87,30,22);
      for(const x of [144,367,577,764,938]){light(p,x,108,26,24);light(p,x,54,50,15);}
      fireflies(p,t,[[55,211],[237,188],[451,174],[78,121],[311,201]]);
    });
  }

  function interior(name,x){
    return {name,w:222,h:208,bounds:{x:10,y:48,w:202,h:148},spawn:point(x,172),
      targets:[portal('exit','Main Street','town','down',x,192,x,172,area(92,180,37,25))]};
  }
  function cafe(){
    const room=interior('Panera Bread · Stone Hill',109);
    room.h=224;room.bounds={x:10,y:60,w:202,h:156};
    room.targets[0].y=208;room.targets[0].hitbox=area(91,200,37,24);
    room.targets.push(look('bread','Bakery case',57,81,area(52,39,38,31),'The sourdough has a crackly crust. The baguettes are still warm.'),
      look('sip-club','Coffee · Phone number',116,81,area(106,36,21,35),'The little green screen lights up.'),
      look('coffee','Coffee bar',169,81,area(149,34,34,37),'The dark roast smells like chocolate. There’s an empty outlet by the window.'));
    // Staff can step into the open end of the counter or stand by the urns.
    room.blocks=[block('fireplace',10,60,42,11),block('counter',52,60,77,11),block('coffee',146,60,37,11),
      block('table',15,106,57,36),block('table',15,169,68,26),
      block('plant',13,83,18,9),block('plant',195,66,13,8),block('plant',14,203,16,8),block('plant',190,203,16,8)];
    room.spots={};
    for(const [id,y,label] of [['work',120,'Plug in & work'],['work2',178,'Plug in at the second booth']]){
      room.targets.push({kind:'work',id,spot:id,label,x:143,y:y+12,hitbox:area(149,y-25,62,48)});
      room.blocks.push(block('work-seat',151,y-17,59,19),block('desk',150,y+2,59,20));
      room.spots[id]={x:167,y,face:'down'};
    }
    // The last two places share the table by the hearth, clear of both work booths.
    room.seats=[[97,81,'down'],[82,130,'left'],[47,156,'up'],[136,64,'down'],[193,78,'left'],
      [38,103,'down'],[65,103,'down']]
      .map(([x,y,face])=>({x,y,face,fixed:true}));
    return {...room,...FarmCafeArt({box,text,light,noise,pastry}),...FarmMissionaries.street};
  }
  function school(){
    const room=interior('Preschool · Pflugerville',111);
    room.hasTable=intact('table',45,114,{block:'paint',target:'art',w:49,h:30,label:'Drawing table'});
    room.targets.push(look('art','Drawing table',47,123,area(21,84,49,30),'A purple rabbit, a very tall moon and two blue handprints.'),
      look('toys','Play corner',156,139,area(155,122,51,46),'A block tower is balanced on a wooden train. It’s almost tall enough to reach the moon.'));
    return {...room,blocks:[block('paint',23,94,45,19),block('board',61,47,98,12),
      block('house',168,48,35,20),block('shelf',16,48,31,14),block('books',20,155,30,13),
      block('train',162,145,36,16)],
      spots:{luna:point(110,107)},seats:[point(82,77),point(132,122),point(84,134)],
      base:classFloor,animate:classLife};
  }

  // Three interiors use the same targets, collision engine and art brush as Panera.
  function shopShell(name,w,h,x,to='town'){
    return {name,w,h,bounds:{x:10,y:41,w:w-20,h:h-51},spawn:point(x,h-28),
      targets:[portal('exit',to==='heb'?'Grocery store':'Main Street',to,'down',x,h-14,x,h-28,area(x-20,h-26,40,25))],
      blocks:[],spots:{},seats:[],animate:()=>{}};
  }
  function heb(){
    const room=shopShell('H-E-B · Pflugerville Parkway',372,232,86);
    room.blocks=[block('carts',151,179,55,15),...([100,156,212].flatMap(x=>[block('shelf',x,64,22,83)])),
      block('checkout',282,133,46,22),block('pharmacy',286,43,68,27),block('wall',272,39,5,79),block('bbq wall',8,40,86,93),
      block('pier',8,132,16,12),block('pier',80,132,14,12)];
    room.targets.push(portal('bbq','True Texas BBQ','bbq','up',51,140,51,160,area(6,51,90,122)),
      look('groceries','Groceries',144,159,area(96,51,140,104),'Browse the produce and grocery shelves.'),
      look('checkout','Checkout',304,164,area(282,123,46,38),'Pick up groceries for the house.'),
      look('pharmacy','Pharmacy',319,82,area(286,35,68,36),'The pharmacy counter.'));
    room.seats=[point(244,163),point(343,105)];
    room.base=(d,p,time)=>{
      const r=p.rect;
      storeFloor(p,372,232,'#ded2b1','#a6a99b');
      sign(p,137,22,'H-E-B','#bd3b38');sign(p,319,22,'PHARMACY','#3c736e');
      FarmBBQArt.entrance(p,text);
      for(const x of [100,156,212]){
        box(p,x,64,22,83,'#95724c',ink,cream);
        for(let y=68;y<145;y+=9)for(let i=0;i<3;i++)box(p,x+2+i*6,y,6,6,['#d7513e','#69a65f','#efc45b','#82a9d1'][(i+y+x)%4],ink);
        r(x,72,22,1,cream);
      }
      box(p,286,43,68,27,'#70a298',ink,cream);for(let x=293;x<347;x+=7)box(p,x,48,5,8,'#f9eee0',ink,'#df5550');
      r(286,62,68,4,'#316763');text(p,319,58,'RX',cream);
      box(p,282,133,46,22,'#c66d56',ink,cream);box(p,299,126,13,10,'#333849');r(301,128,9,3,'#e9ffe0');
      for(let x=153;x<199;x+=12){box(p,x,179,12,11,'#bfc2bd',ink);r(x+2,181,8,6,'#707778');r(x+2,190,2,2,ink);r(x+8,190,2,2,ink);}
      r(68,211,36,8,'#b63932');text(p,86,212,'EXIT',cream);
    };
    room.animate=(d,p,t)=>FarmBBQArt.arrows(p,t);
    room.roomAt=(x,y)=>x>277&&y<120?'H-E-B Pharmacy':room.name;
    return room;
  }

  function barbecue(){
    const room=shopShell('H-E-B BBQ',268,236,119,'heb');
    room.blocks=[
      block('wall tables',7,40,118,30),block('counter',125,40,136,31),block('kiosk',159,66,19,11),
      block('table',24,100,54,27),block('table',187,93,54,34),block('booth',24,148,54,35),
      block('wall table',214,151,32,35),block('condiments',22,202,51,13)
    ];
    room.targets.push(
      look('order','Self-order kiosk & counter',168,85,area(124,5,138,68),'Order at the counter.'),
      look('booth','Restaurant table',85,169,area(22,135,58,49),'Have something to eat.'),
      look('trivia','Wednesday trivia',212,84,area(201,73,47,17),'Trivia night.'));
    // The front edge is the approach. The chair is occupied only after
    // plugging in, so both outlets remain easy to tap from the entrance.
    for(const [id,x,label] of [['work',172,'Plug in & work'],['work2',114,'Plug in at second table']]){
      room.blocks.push(block('desk',x-22,166,48,24),block('work-seat',x-8,152,17,14));
      room.spots[id]={x,y:162,face:'down'};
      room.targets.push({kind:'work',id,spot:id,label,x,y:197,hitbox:area(x-24,145,52,47)});
    }
    const seat=(x,y,face='down')=>({x,y,fixed:true,face});
    room.seats=[seat(129,79),point(189,84),point(178,115),point(85,135),point(84,174),
      seat(39,97),seat(62,97)];
    room.roomAt=()=>room.name;
    room.base=(d,p)=>FarmBBQArt.room(p,text);
    room.animate=(d,p,t,time,layer)=>FarmBBQArt.activity(p,t,time,layer,room);
    return room;
  }
  function restaurant(){
    const room=shopShell('IHOP · 24 hours',268,236,135);
    room.blocks=[block('counter',17,42,233,28),block('table',24,94,54,28),block('table',187,94,54,28),
      block('work-seat',158,151,18,12),block('desk',150,166,55,18),block('booth',24,150,62,30)];
    room.targets.push({kind:'work',id:'work',label:'Plug in & work',x:143,y:179,hitbox:area(149,143,65,41)},
      look('order','Pancake counter',135,79,area(17,38,233,32),'Order at the counter.'),
      look('booth','Family breakfast booth',99,167,area(22,140,65,42),'Have something to eat.'));
    room.targets.push(look('ketchup','Ketchup & chocolate milk',92,119,area(23,96,57,26),'Eat eat katchup!'));
    room.spots={work:{x:166,y:162,face:'down'},luna:{x:51,y:147,fixed:true,booth:true},mei:{x:72,y:148,fixed:true},ramya:{x:43,y:129,fixed:true},jason:{x:212,y:136,fixed:true,face:'up'}};
    room.seats=[point(136,85),{x:177,y:102,fixed:true,face:'right'}];
    room.roomAt=()=>room.name;
    room.base=(d,p,time)=>{
      const r=p.rect;
      storeFloor(p,268,236,'#c9dbe1','#91adc3');
      sign(p,135,21,'IHOP','#376da2');
      box(p,17,42,233,28,'#4f87a8',ink,cream);
      for(let x=23;x<244;x+=22){box(p,x,47,14,10,'#f4d9b6',ink);p.ellipse(x+7,51,5,3,'#e1a350');}
      for(const [x,y] of [[24,94],[187,94],[24,150]]){
        box(p,x,y-9,54,11,'#597eaa',ink,cream);box(p,x,y+21,54,12,'#597eaa',ink,cream);
        box(p,x+4,y,46,25,'#f6d9a0',ink,cream);
        box(p,x+10,y+1,5,7,'#be3034');box(p,x+18,y+1,4,6,'#d0bf94');
        p.ellipse(x+33,y+12,10,8,'#fdf4dc');p.ellipse(x+33,y+12,8,6,'#dba04d');r(x+30,y+10,2,2,'#5d3730');r(x+35,y+10,2,2,'#5d3730');r(x+31,y+14,5,1,'#5d3730');
      }
      box(p,150,144,55,12,'#496356',ink,cream);text(p,177,148,'WORK',cream);
      box(p,206,153,11,10,'#fff5cf');r(209,155,1,3,ink);r(213,155,1,3,ink);
      box(p,158,152,18,12,'#4e636f');box(p,150,166,55,18,'#ba803d',ink,cream);
      box(p,119,218,32,7,'#52706c',ink,cream);text(p,135,220,'EXIT',cream);
    };
    room.animate=(d,p,t,time,layer,room)=>{
      if(room.working)layer(184,()=>{
        const r=p.rect,left=155,outlet=211;
        r(left+22,172,outlet-left-22,2,'#302c36');r(outlet,158,2,15,'#302c36');
        box(p,left,159,23,14,'#566c81',ink,cream);r(left+2,161,19,10,'#eee6cd');r(left+2,161,19,2,'#22212b');
        for(const [i,c] of ['#8d3138','#425f83','#d3a944'].entries())r(left+4+i*5,164,4,6,c);
      });
      if(time.ihopBreakfast)layer(181,()=>{
        const r=p.rect;box(p,64,158,8,9,'#754a38',ink,'#ceac87');r(65,159,6,3,'#d8b286');r(75,161,4,5,'#cf382f');
        if(Math.floor(t/5)%3===1)for(let i=0;i<6;i++)r(35+noise(i,11)%20,158+noise(i,12)%8,1,1,'#524c46');
      });
    };
    return room;
  }
  function storeFloor(p,w,h,color,accent){
    const r=p.rect;r(0,0,w,h,'#402c37');r(6,5,w-12,h-11,color);
    for(let y=40;y<h-6;y+=10)for(let x=8;x<w-8;x+=10)r(x,y,9,9,(x+y)%20===0?accent:color);
    r(7,35,w-14,5,ink);r(7,36,w-14,2,cream);r(7,5,w-14,29,accent);
  }
  function sign(p,x,y,label,color){const w=label.length*4+12;box(p,x-w/2,y-4,w,13,color,ink,cream);text(p,x,y,label,cream);}
  const maps={town,yard:garden,panera:cafe,school,heb,bbq:barbecue,ihop:restaurant};
  function make(id,time={}){
    const room=id==='cowboys'?FarmCowboys.make(time):maps[id]();
    if(id==='ihop'&&time.ihopWork&&window.FarmBooth?.eligible())room.targets.find(t=>t.id==='booth').label='The corner by the outlet';
    if(id==='ihop'&&time.lateLaptop){room.spots.ramya={x:212,y:134,face:'up',fixed:true};room.spots.jason={x:111,y:130,face:'right',fixed:true};}
    // The baked floor and animated props share a single set of tool targets.
    const trees=id==='yard'?[[36,104],[112,70],[268,152],[170,212]]:id==='town'?lamps.map(x=>[x,213]):[];
    room.trees=trees.filter(([x,y])=>intact('tree',x,y,{w:36,h:45}));
    if(id==='school')room.shelf=intact('shelf',35,168,{w:33,h:21});
    let floor,night;
    function bake(now){
      floor=document.createElement('canvas');floor.width=room.w;floor.height=room.h;
      const ctx=floor.getContext('2d');
      room.base(ctx,FarmArt.brush(ctx),now);night=now.night;
    }
    if(window.FarmMaterials?.collecting)bake(time);
    room.paint=(d,p,t,now=time,sprites=[])=>{
      if(!floor||night!==now.night)bake(now);
      d.drawImage(floor,0,0);
      room.animate(d,p,t,now,(y,draw)=>sprites.push({y,draw}),room);
    };
    return room;
  }
  function floor(p,school){
    const {rect:r}=p;
    r(0,0,222,208,'#392635');
    r(4,5,214,197,'#8d4531');r(6,9,210,194,'#ce8441');
    if(school){
      for(let y=42;y<196;y+=7){
        r(9,y,204,7,'#c07a42');r(9,y,204,6,'#eeb566');r(9,y+1,204,1,'#f3c579');
        for(let x=17+noise(0,y)%23;x<211;x+=39){
          r(x,y,1,6,'#c48143');r(x-7,y+4,5,1,'#e3a45f');r(x-13,y+3,4,1,'#f8cd83');
        }
      }
    }else{
      for(let y=42;y<196;y+=10)for(let x=10;x<211;x+=12){
        const col=noise(x,y)%4;
        r(x,y,12,10,'#b46842');r(x,y,11,9,['#df965b','#e89d62','#e7a168','#df9962'][col]);
        r(x+1,y+1,8,1,'#efb272');r(x+3,y+6,3,1,'#d88c5e');
      }
    }
    r(9,9,204,37,school?'#f6dc9c':'#9e4a34');
    if(!school)brick(p,9,9,204,38);
    r(6,43,209,6,ink);r(6,44,209,3,'#b45e32');
    for(const x of [5,211])box(p,x,7,6,191,wood,ink,sun);
    for(const x of [5,126])box(p,x,195,90,8,wood,ink,sun);
    box(p,94,181,33,14,school?'#3c9685':'#43704c');r(94,182,33,1,sun);r(94,193,33,1,sun);
    text(p,110,185,'TOWN',cream);
    for(let i=0;i<4;i++)r(106+i,197+i,9-i*2,1,cream);
  }
  const paints=['#e8534a','#ffbe36','#4fa37e','#339cdc','#9556a0'];
  function classFloor(d,p,time){
    const {rect:r,ellipse:e,poly:f}=p;
    floor(p,true);
    for(const x of [20,170])windowPane(p,x,15,31,21,time.night);
    box(p,59,10,103,34,wood,ink,sun);
    box(p,62,13,97,27,'#295852');
    rainbow(p,110,32,14);
    text(p,79,21,'ABC','#fbf9d0',2);text(p,141,21,'123',sun,2);
    for(let i=0;i<3;i++)r(68+i*7,39,5,2,[sun,cream,'#f19d91'][i]);
    r(137,37,12,4,'#bc763e');r(137,40,12,1,ink);
    for(let i=0;i<20;i++){
      const x=11+i*10;
      f([[x,7],[x+9,7],[x+5,13]],paints[i%5]);
    }
    stamp(d,'shelf',32,62);
    // A row of low cubbies, each with a different color and a brass name plate.
    box(p,61,44,98,16,'#b66231',ink,'#ffd278');
    for(let i=0;i<8;i++){
      const x=63+i*12;
      box(p,x,47,11,11,paints[i%5]);r(x+3,50,5,2,cream);r(x+4,54,3,1,ink);
    }
    // Three-room dollhouse with a tiny attic.
    box(p,168,44,35,24,'#eb8682',ink,cream);
    f([[163,46],[185,31],[208,46]],ink);f([[167,45],[185,33],[204,45]],'#b1373f');
    e(185,40,4,4,ink);e(185,40,3,3,sun);
    for(const x of [171,192]){
      box(p,x,50,8,9,'#74cbca',ink,cream);
      r(x+3,51,1,7,cream);r(x+1,54,6,1,cream);r(x-1,59,10,1,ink);
    }
    box(p,181,55,10,13,'#348c8b');r(187,61,2,2,sun);
    // The reading rug leaves a quiet center for circle time.
    for(const [j,c] of ['#985336','#b93e48','#ff8d60','#ffcf70','#ffefab','#43968f','#66c1b0','#429f95'].entries())
      e(111,113,51-j*2,42-j*2,c);
    for(let j=0;j<10;j++){
      const angle=j*Math.PI/5;
      const x=111+Math.round(40*Math.cos(angle)),y=113+Math.round(31*Math.sin(angle));
      r(x-2,y,5,1,cream);r(x,y-2,1,5,cream);
    }
    e(111,113,16,13,'#5ab4a1');e(111,112,13,11,'#ffee93');e(116,109,12,10,'#5ab4a1');
    for(const x of [113,121]){r(x-1,113,3,1,cream);r(x,112,1,3,cream);}
    // A little railway winds round the corner.
    for(const [j,c] of ['#a45027','#7d492f','#eaba68','#805331','#fac878'].entries())
      e(180,149,25-j,18-j,c);
    for(let i=0;i<30;i++){
      const a=i*Math.PI/15;
      r(179+24*Math.cos(a),148+17*Math.sin(a),2,3,'#714634');
    }
  }
  function drawingTable(p){
    const {rect:r,ellipse:e}=p;
    for(const x of [25,62])box(p,x,101,4,13,'#aa562e');
    box(p,22,88,47,21,'#9e452a');box(p,21,85,49,20,'#f69e51',ink,sun);
    r(24,88,15,14,'#fffbe7');e(31,97,4,3,paints[4]);r(28,90,2,5,paints[4]);r(33,90,2,5,paints[4]);
    r(29,96,1,1,ink);r(33,96,1,1,ink);
    r(41,89,16,14,'#fffbe7');
    for(const x of [43,50]){
      r(x,95,5,3,paints[3]);r(x+1,92,1,3,paints[3]);r(x+3,93,1,2,paints[3]);
    }
    for(let i=0;i<5;i++){
      r(59+i*2,84+i%3,1,8,paints[i]);r(42+i*3,100,2,2,paints[i]);
    }
    box(p,59,90,9,9,'#368578',ink,cream);
  }
  function toyTrain(p,t){
    const {rect:r,ellipse:e}=p;
    // Three letter blocks on the flatcar and a little blue steam engine.
    box(p,161,151,16,6,wood);
    for(let i=0;i<3;i++){
      const x=165+i%2,y=143-i*9;
      box(p,x,y,9,10,paints[i],ink,cream);text(p,x+4,y+2,'ABC'[i],cream);
    }
    box(p,177,145,22,12,paints[3]);box(p,177,136,12,15,paints[0]);
    box(p,180,139,6,8,cream);r(175,135,15,3,ink);r(192,140,4,7,ink);r(191,139,6,2,ink);
    r(178,153,20,3,sun);r(196,148,4,3,cream);
    for(const x of [164,173,182,194]){e(x,157,4,4,ink);e(x,157,2,2,'#efcd6b');}
    for(let i=0;i<3;i++){
      const age=(t*6+i*6)%18;
      e(194+Math.round(age*.45),136-Math.round(age),2+i,2,'rgba(255,255,240,.64)');
    }
  }
  function classLife(d,p,t,time,layer,room){
    if(room.hasTable)layer(113,()=>drawingTable(p));
    if(room.shelf)layer(168,()=>{stamp(d,'shelf',35,168);stamp(d,'pot',34,149);});
    layer(161,()=>toyTrain(p,t));
    if(time.night)layer(10000,()=>p.rect(0,0,222,208,'rgba(27,19,70,.26)'));
  }
  return {make,creekStone};
})();
