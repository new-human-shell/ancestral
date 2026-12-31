/* Small, connected impressions of the IV grid. The storefronts, bluffs and
   rooms are cached per visit. Riders share the depth of people on foot. */
'use strict';
window.FarmIVArt=(()=>{
  const ink='#36263d',night='#273058',sea='#238399',pine='#18534e',mint='#5cae83',leaf='#7fbc48',
    wine='#8c3442',rose='#db5658',peach='#ff9d79',sun='#ffce64',sand='#eec782',paper='#fff2ce',
    white='#ffffeb',clay='#b54836',tile='#ea7946',oak='#854031',plum='#744473',wood='#b7744a';
  function palm(a,x,y,h=65){
    if(window.FarmMaterials?.prop('tree',x,y,{w:23,h:h+14,label:'Palm'})===false)return;
    const {e,r,f}=a;
    e(x+3,y,17,4,'#43253945');
    for(let i=0;i<h;i+=4){
      const u=x+Math.round(5*Math.sin(i/h*2));
      r(u-4,y-i-4,8,5,oak);r(u-3,y-i-4,6,4,wood);r(u-2,y-i-4,3,2,sand);
    }
    x+=5;y-=h;
    for(const side of [-1,1])for(let j=0;j<3;j++){
      const d=side*(17+j*6),v=y-20+j*12;
      f([[x,y],[x+d*.4,v-4],[x+d,v+1],[x+d*1.1,v+10],[x+d*.7,v+4],[x+d*.45,v+8],[x+d*.4,v+3]],pine);
      f([[x,y-1],[x+d*.4,v-5],[x+d,v],[x+d*.5,v+1]],j===2?mint:leaf);
    }
    for(const i of [-3,3])e(x+i,y+4,3,4,oak);
  }
  function tiled(a,x,y,w,n){
    const {r}=a;
    r(x-2,y-1,w+4,n*4+5,oak);
    for(let j=0;j<n;j++)for(let u=0;u<w;u+=6){
      const b=y+j*4;
      r(x+u,b,5,5,clay);r(x+u+1,b,4,4,tile);r(x+u+1,b,2,3,peach);
    }
    r(x,y+n*4+2,w,1,sand);
  }
  function terrace(a,t,y){
    const {w,h,r,f,e}=a;
    a.meadow(58,t.night);
    r(0,y-9,w,h-y+9,'#d9a978');r(0,y-8,w,h-y+8,'#f3d498');
    for(let i=0;i<w*(h-y)/40;i++){
      const x=FarmArt.noise(i,y)%w,v=y+FarmArt.noise(i,w)%(h-y);
      e(x,v,i%3+1,1,i%3?'#ebc98f':'#ffdfab');
    }
    for(let x=0;x<w;x+=46)f([[x,y+1],[x+24,y+1],[x+30,y+7],[x+6,y+7]],'#9d4a3a23');
  }
  function sign(a,x,y,name,c=pine){
    a.e(x,y,12,3,'#5e3b463c');a.box(x-2,y-17,5,17,wood);a.sign(x,y-22,name,c);
  }
  function lane(a,y,name){
    const {w,r,line,text}=a;
    r(0,y-6,w,67,'#bc866a');r(0,y-4,w,63,paper);r(0,y,w,57,'#706576');r(0,y+1,w,53,'#877e87');
    for(let x=0;x<w;x+=16){
      r(x,y+26,8,2,sand);
      for(const n of [9,37])if(!(x%64)){
        const b=n===9?1:-1;
        for(let i=0;i<=3;i++){
          line(x+i,y+n,x+i+b*5,y+n+4,'#c6bab1');line(x+i+b*5,y+n+4,x+i,y+n+8,'#c6bab1');
        }
      }
    }
    r(w/2-39,y+21,78,12,'#706576');text(w/2,y+24,name,paper);
  }
  function bike(a,x,y,reverse,i,clock){
    const {d,r,e,line}=a;
    const c=[rose,mint,sun,sea,'#c783c6',peach][i%6],skin=[sand,'#e2a574','#aa6c4e'][i%3];
    d.save();d.translate(Math.round(x),y);if(reverse)d.scale(-1,1);
    const phase=clock*9+i,k=Math.cos(phase),j=Math.sin(phase);
    e(0,0,16,2,'#34233350');
    for(const u of [-10,10]){
      e(u,-6,6,6,ink);e(u,-6,5,5,'#968f96');
      for(let l=0;l<3;l++)line(u-5*Math.sin(phase+l),-6-5*Math.cos(phase+l),u+5*Math.sin(phase+l),-6+5*Math.cos(phase+l),'#cdbfb1');
    }
    for(const [u,v,m,n] of [[-10,-6,-4,-14],[-10,-6,0,-6],[0,-6,-4,-14],[-4,-13,7,-13],[7,-13,0,-6],[10,-6,6,-17]])line(u,v,m,n,c,2);
    r(3,-17,5,2,ink);r(-7,-15,6,2,ink);
    for(const side of [-1,1]){
      const fx=k*3*side,fy=-6+j*3*side,knee=2+k*2*side;
      line(-4,-15,knee,-12+j*side*3,night,3);line(knee,-12+j*side*3,fx,fy,night,2);
      r(fx-1,fy-1,5,2,white);
    }
    d.translate(0,Math.round(k*j*2));
    line(-5,-18,-1,-25,c,5);line(1,-24,6,-18,skin,2);
    r(-8,-25,5,8,pine);r(-7,-23,3,3,sand);e(3,-28,4,4,skin);r(6,-29,1,1,ink);
    e(2,-31,5,3,i%2?oak:ink);r(-2,-31,2,5,ink);
    if(i%3!==1){e(2,-32,6,3,c);r(-3,-33,6,1,white);r(3,-31,6,1,c);}
    if(i%4===2){r(13,-17,6,5,wood);r(14,-19,4,3,mint);r(16,-20,2,2,rose);}
    d.restore();
  }
  function cyclists(d,sprites,w,clock,y,count){
    const a=FarmPlacesArt.kit(d.canvas);
    for(let i=0;i<count;i++){
      const left=i%2,dist=w+60,gap=dist/Math.ceil(count/2);
      const x=(clock*(left?54:63)+Math.floor(i/2)*gap+(left?84:0))%dist-30;
      const base=y+(left?17:46);
      const draw=()=>bike(a,left?w-x:x,base,left,i,clock);
      if(sprites)sprites.push({y:base,draw});else draw();
    }
  }
  function shop(a,t,x,y,w,label,c,accent,kind){
    const {r,box,text,e,flowers}=a,l=x-w/2;
    r(l-4,y-3,w+12,7,'#9a493636');box(l,y-65,w,66,accent,oak,paper);
    tiled(a,l-2,y-77,w+4,3);
    const panes=t.night?sun:'#466b80';
    box(l+6,y-34,w-38,29,panes);box(l+w-27,y-40,22,41,c);box(l+w-25,y-32,18,21,panes);
    r(l+w-24,y-10,3,2,sun);r(l+9,y-28,2,18,paper);r(l+13,y-27,1,11,paper);
    for(let i=0;i<Math.floor((w-40)/18);i++){
      const u=l+20+18*i;
      if(kind==='laundry'){
        box(u-5,y-21,17,17,paper);e(u+3,y-13,6,6,sea);e(u+3,y-13,4,4,mint);r(u+1,y-17,3,2,white);
      }else if(kind==='bagel'){
        e(u,y-17,7,6,oak);e(u,y-18,6,5,sun);e(u,y-18,3,2,wood);r(u-3,y-22,3,1,white);
      }else if(kind==='ice'){
        a.f([[u-5,y-19],[u+6,y-19],[u,y-7]],sand);e(u,y-20,6,6,i%2?'#ff9db0':paper);
      }else{
        e(u,y-19,4,3,sun);r(u-1,y-27,2,7,oak);
        r(u-5,y-9,10,2,paper);e(u,y-11,4,2,i%2?tile:leaf);
      }
    }
    r(l-3,y-45,w+6,11,ink);
    for(let i=0;i<w+6;i+=8){
      const fill=i%16?paper:c;
      r(l-3+i,y-44,8,10,fill);e(l+i+1,y-34,4,3,fill);
    }
    box(l+3,y-63,w-6,17,c,ink,paper);text(x,y-57,label,white);
    if(kind==='owner'){r(x+17,y-58,1,2,white);box(x-26,y-35,52,10,wine);text(x,y-33,'ONAGIAI');}
    if(kind!=='laundry'){box(l+1,y-6,14,8,clay);flowers(l+2,y-7,3);}
  }
  function paint(a,id,t,io){
    const {look,gate,blocks,room}=io,{w,h,r,e,f,box,sign:plaque,text,flowers}=a;
    const direction=(key,x,y,title,to,color=pine,dir='down')=>{
      sign(a,x,y,title,color);gate(key,title,to,x,y,dir);
    };
    const shops=(list,y)=>list.forEach(([x,width,key,name,c,wall,kind])=>{
      shop(a,t,x,y,width,name,c,wall,kind);look(key,name,x,y,width,74);
    });
    let cycle=0,water=false;
    if(id==='iv-houses'){
      terrace(a,t,101);
      for(const x of [9,147,300,440])palm(a,x,119,70+x%13);
      for(const [x,paint,roof,title,key] of [[74,paper,wine,'DUPLEX','duplex'],[226,sand,pine,'RENTALS','office'],[373,'#86c2d0',sea,'FOR RENT','vacancy']]){
        box(x-58,48,116,68,paint,oak,paper);tiled(a,x-63,31,126,5);
        box(x-12,73,25,43,roof);box(x-8,77,17,15,t.night?sun:mint);r(x+6,99,3,3,paper);
        for(const u of [-47,18]){a.window(x+u,73,27,26,t.night);flowers(x+u,112,6);}
        if(key==='duplex'&&FarmIVHistory.shared(t))r(x-15,113,30,4,wine);
        if(key==='office')for(let i=0;i<4;i++)r(x-46+i*6,81+i%2*3,5,11,i%2?white:sun);
        if(key==='vacancy'){
          for(let i=-52;i<=52;i+=8)box(x+i,50,5,5,sea);
          a.line(x+10,40,x+36,23,ink);a.line(x+30,15,x+35,31,ink);
        }
        plaque(x,54,title,roof);look(key,title,x,116,118,86);
      }
      for(let x=7;x<w;x+=36){
        for(let i=0;i<3;i++)r(x+6*i,251+i%2,6,2,i%2?sand:paper);
        if(x>=150&&x<=284)continue;
        flowers(x,225+x%17,6);
      }
      const date=FarmIVHistory.marker(t);
      if(date){
        eventTable(a,226,203,date);look('iv-date',date,226,203,92,48);
        if(date==='Sunday')for(const [x,k,c] of [[76,'west',sea],[367,'east',sun]]){
          e(x,191,15,4,wood);e(x,186,8,10,c);r(x-7,184,15,3,white);
          plaque(x,194,k.toUpperCase(),pine);look(k,'Look in the nest',x,207,50,40,0);
        }
      }else{
        box(200,171,52,26,oak);box(203,174,46,18,paper);
        for(let u=0;u<3;u++)brass(a,214+12*u,180);
        plaque(226,195,'KEY RING',wine);look('iv-keys','Your key ring',226,207,54,37);
      }
      direction('exit',224,277,'ABREGO','iv-abrego',sea);
      direction('hive',352,274,'BEEHIVE','iv-beehive',wine);
      direction('pardall',92,274,'PARDALL','iv-street');
    }else if(FarmIVHistory.interior(id)&&id!=='iv-room'){
      suite(a,id,t,look);
      const [title,to]={'iv-erin':['DUPLEX','iv-houses'],'iv-bungalow':['RENTALS','iv-houses'],
        'iv-lease':['ABREGO','iv-abrego'],'iv-hive':['BEEHIVE','iv-beehive']}[id];
      direction('exit',153,225,title,to);
    }else if(id==='iv-street'){
      terrace(a,t,111);
      lane(a,156,'PARDALL');
      palm(a,20,113,81);palm(a,522,116,71);
      shops([[154,116,'silvergreens','SILVERGREENS',pine,'#c8d882'],
        [285,96,'drip','IV DRIP',plum,'#ffbf98','ice'],[421,126,'freebirds','FREEBIRDS',wine,sand]],112);
      palm(a,227,118,81);palm(a,348,116,73);
      direction('houses',33,217,'RENTALS','iv-houses',wine,'left');
      direction('abrego',55,125,'ABREGO','iv-abrego',sea,'up');
      direction('exit',510,230,'UCSB','santabarbara',night,'right');
      text(442,226,'GUIDE',pine);f([[419,228],[424,225],[424,231]],pine);
      direction('cep',446,265,'CEP','cep-court',night);
      direction('hive',53,264,'BEEHIVE','iv-beehive',wine);
      direction('plaza',154,264,'TRIGO','iv-plaza');
      direction('coast',357,264,'DEL PLAYA','iv-coast',sea);
      box(222,231,63,30,wood);box(225,234,57,21,paper);r(221,227,65,5,wine);
      for(let i=0;i<5;i++)r(229+i*10,238,8,10,[sea,leaf,rose,sun,mint][i]);
      plaque(254,246,'IV GUIDE',pine);look('guide','Isla Vista · guide',254,261,64,36);
      for(let x=16;x<w;x+=67)flowers(x,282,8);
      cycle=156;
    }else if(id==='iv-plaza'){
      terrace(a,t,107);lane(a,156,'TRIGO');
      shops([[56,92,'laundry','LAUNDRY',sea,sand,'laundry'],[159,96,'naan','NAAN STOP',wine,'#f8cc8e'],
        [279,120,'owner','OWNER GUYS',clay,'#ffd3a2','owner'],[418,126,'cafe','BAGEL CAFE',pine,sand,'bagel']],111);
      palm(a,211,117,89);palm(a,348,115,75);
      // Two posts and a velvet rope at the front of the breakfast line.
      for(const x of [380,415])box(x,122,4,15,wood);r(383,127,32,2,rose);
      direction('coast',395,257,'DEL PLAYA','iv-coast',sea);
      direction('exit',109,256,'PARDALL','iv-street');
      box(203,231,106,30,peach);box(211,236,91,18,wine);text(256,241,'PIZZA',paper,2);
      for(let i=0;i<13;i++)r(204+8*i,224,8,9,i%2?pine:paper);
      look('pizza','The pizza place',256,260,106,36);
      cycle=156;
    }else if(id==='iv-abrego'){
      terrace(a,t,103);lane(a,165,'ABREGO RD');
      for(const x of [10,125,291,397])palm(a,x,116,64+x%22);
      box(145,35,132,83,paper,oak,sand);tiled(a,139,19,144,5);
      for(const x of [157,231])a.window(x,62,31,32,t.night);
      box(195,62,30,57,pine);box(199,67,22,20,mint);r(217,95,4,3,sun);
      const lease=FarmIVHistory.chapter(t);
      plaque(210,42,room?'MEI':lease&&FarmIVHistory.keys(t).length&&!FarmIVHistory.entry(t)?'HOME':'ABREGO',pine);
      if(lease&&FarmIVHistory.entry(t)){a.crate(134,91,'');a.crate(245,92,'');}
      for(const x of [150,231])flowers(x,116,10);
      look('door',room?'Mei’s door':'Abrego Road',210,118,128,99);
      for(const x of [36,104]){
        a.line(x,69,x-9,121,clay,4);a.line(x,69,x+11,121,rose,4);
      }
      box(31,67,80,6,tile);for(const x of [53,85]){
        for(const dx of [-8,8])r(x+dx,73,1,34,ink);
        box(x-10,105,21,5,sea);
      }
      sign(a,71,126,'PLAY',sea);look('play','Children’s Park',71,125,92,62,0);
      direction('hive',344,124,'BEEHIVE','iv-beehive',wine,'up');
      direction('houses',105,259,'RENTALS','iv-houses',wine);
      direction('exit',210,259,'PARDALL','iv-street');
      for(const x of [25,110,262,342])flowers(x,261,12);
      cycle=165;
    }else if(id==='iv-room'){
      bedroom(a,t,look);direction('exit',147,225,'ABREGO','iv-abrego');
    }else if(id==='iv-beehive'){
      beehive(a,t,look);
      direction('houses',75,262,'RENTALS','iv-houses',pine);
      if(FarmIVHistory.marker(t)){
        plaque(342,201,FarmIVHistory.marker(t).toUpperCase(),plum);look('iv-date','A gathering',342,214,62,23,0);
      }
      direction('exit',213,281,'PARDALL','iv-street');
      direction('abrego',370,271,'ABREGO','iv-abrego',sea);
    }else if(id==='iv-coast'){
      terrace(a,t,93);lane(a,149,'DEL PLAYA');coast(a,t);
      direction('plaza',71,104,'TRIGO','iv-plaza',pine,'up');
      direction('exit',240,105,'PARDALL','iv-street',pine,'up');
      direction('lagoon',422,230,'LABYRINTH','iv-labyrinth',sea);
      sign(a,213,230,'BEACH',sea);look('stairs','The beach stairs',213,230,68,27,0);
      cycle=149;water=true;
    }else if(id==='iv-labyrinth'){
      labyrinth(a,t,blocks);look('center','The center',185,171,25,22,0);
      direction('exit',185,309,'DEL PLAYA','iv-coast',sea);
    }
    if(t.night&&!FarmIVHistory.interior(id)){
      r(0,0,w,h,'#181a565c');
      for(let i=0;i<w;i+=93){
        const x=i+45,y=id==='iv-beehive'?136:96;
        e(x,y,19,22,'#ffe8861a');e(x,y,10,14,'#ffdd7526');
      }
    }
    return (d,p,time,sprites)=>{
      if(cycle)cyclists(d,sprites,w,time,cycle,id==='iv-street'?8:6);
      if(id==='iv-labyrinth'&&t.night){
        for(let i=0;i<7;i++){
          const glint=Math.round(4*Math.sin(time*1.7+i*2.8));
          p.rect(w-43-i+glint,47+i*3,4+i*2,1,i%2?'#e4e7b4':'#9edbde');
        }
      }
      if(water)for(let i=0;i<w;i+=5){
        const height=Math.round(3*Math.sin(i/14+time*2)+2*Math.sin(i/9+time));
        p.rect(i,299+height,6,2,paper);p.rect(i,310+height,4,1,'#b3ece6');
      }
      if(id==='iv-beehive'){
        for(let i=0;i<8;i++){
          const x=140+i*21,y=86+Math.round(Math.sin(i*.9)*4);
          p.ellipse(x,y,2,2,Math.sin(time*3+i)>0?sun:paper);
        }
      }
    };
  }
  function bedroom(a,t,look){
    const {r,e,box,books,crate}=a;
    a.room('#e8a380','#f3c49c',0,61);a.rug(83,126,126,47,['#344362','#6e78a6','#bcdedd']);
    a.window(29,14,55,36,t.night);a.window(134,13,41,33,t.night);
    for(const x of [25,78])for(let i=0;i<3;i++)r(x+i*4,12,4,43-i*2,i%2?rose:wine);
    box(20,62,77,51,wood);box(20,58,77,51,paper);box(24,60,69,16,white,sand);
    box(20,75,77,31,'#77abb2',pine,'#b6e3dd');r(21,79,75,3,paper);
    for(let i=0;i<7;i++){
      const x=27+i*10;
      r(x,90,1,6,paper);r(x-2,92,5,2,paper);r(x,92,1,1,sun);
    }
    look('mattress','Floor mattress',58,113,78,56,53);
    a.table(158,88,79);books(167,62,5);box(147,60,17,13,white,wood);
    for(let i=0;i<4;i++)r(151,63+i*2,10-i,1,sea);
    a.line(145,67,156,72,wine,2);
    r(129,44,2,19,ink);r(124,61,12,2,ink);e(131,46,9,7,rose);r(122,47,18,5,sun);
    look('homework','Mei’s homework',158,88,80,49,29);
    box(216,25,57,69,wood,oak,sand);
    for(const y of [47,67,87]){
      r(218,y-17,53,17,oak);r(218,y,54,2,sand);
      for(let n=0;n<4;n++){
        const x=221+n*13;
        box(x,y-12,10,11,[wine,leaf,clay,sand][(n+y)%4]);r(x+1,y-14,8,3,paper);r(x+2,y-9,6,4,paper);
      }
    }
    crate(228,74,'HERBS');look('herbs','Chinese herbs',245,99,58,74,26);
    box(21,139,55,57,wood,oak,sand);
    for(let y=141;y<188;y+=17){
      r(24,y,49,15,oak);books(26,y+15,y===175&&t.year===2016?9:11);r(24,y+15,49,1,sand);
    }
    look('books','The bookshelf',48,196,56,57,22);
    crate(228,141,'');crate(206,164,'MAIL');crate(243,168,'');look('boxes','Open boxes',241,193,72,52,34);
    if(t.year===2017){
      e(181,181,9,4,wine);e(181,179,9,3,rose);e(181,178,7,2,oak);r(178,177,4,1,sand);
      e(111,141,4,4,tile);a.line(112,142,125,152,clay);
    }
  }
  function beehive(a,t,look){
    const {r,e,f,box,flowers,line}=a;
    a.meadow(67,t.night);a.lane(-10,199,438,199,38);a.lane(213,139,213,310,29);
    a.lane(56,200,367,269,16);a.lane(355,183,357,270,16);
    for(const x of [10,62,367,401])palm(a,x,139,79+x%28);
    box(77,66,272,75,sand,oak,paper);tiled(a,69,48,288,5);
    box(117,25,192,111,paper,oak,white);tiled(a,111,10,204,5);
    for(const x of [91,328])a.window(x-9,84,20,30,t.night);
    for(const x of [143,177,213,249,283]){
      e(x,50,12,11,oak);r(x-12,49,25,28,oak);e(x,50,9,8,t.night?sun:sea);
      r(x-9,49,19,24,t.night?sun:sea);r(x-1,42,3,33,ink);r(x-10,54,20,2,ink);
    }
    box(112,75,203,10,oak,ink,tile);r(114,85,198,6,'#872d3444');
    for(let x=117;x<315;x+=8)r(x,59,2,17,pine);
    r(113,58,202,3,pine);r(116,64,194,2,pine);
    for(const x of [129,238,272]){
      box(x,66,22,9,clay);flowers(x+1,66,5);
    }
    for(const x of [151,213,275]){
      e(x,113,25,21,wood);r(x-25,113,51,27,wood);
      e(x,113,21,18,pine);r(x-21,113,43,27,pine);
      if(x!==213){
        a.window(x-15,103,30,31,t.night);
      }else{
        box(x-16,102,33,39,clay,ink,tile);r(x,103,1,36,oak);r(x+6,123,3,3,sun);
        a.sign(x,106,'BEEHIVE',wine);box(x-29,138,59,6,tile,oak,sand);
      }
    }
    for(const x of [115,180,242,304]){
      box(x,87,9,54,sand,oak,paper);r(x-3,89,15,4,tile);r(x-2,136,13,5,tile);
    }
    line(134,83,212,90,oak);line(212,90,296,81,oak);
    for(const x of [71,303])for(let i=0;i<13;i++){
      const u=x+i*4,y=139-i%3*4;
      e(u,y,7,6,i%2?mint:pine);e(u,y-4,3,3,i%3?rose:peach);
    }
    look('bell','The Beehive',213,143,44,53);
    FarmPlacesArt.doorNote(a,249,110);
    look('bell-note','The Beehive · Note by the bell',249,143,28,48,0);
    box(26,145,38,26,wood);r(29,148,32,17,paper);
    for(let i=0;i<3;i++)r(31+i*10,149+i*2,8,10,[mint,sun,rose][i]);
    sign(a,45,181,'FLYERS',plum);look('flyers','Under a thumbtack',45,181,42,36,0);
    for(let x=0;x<180;x+=39)flowers(x,273+x%17,8);
  }
  function coast(a,t){
    const {w,h,r,e,f,box}=a;
    for(let i=0;i<5;i++){
      const x=i*96;
      box(x,44,89,48,[peach,paper,mint,sand,sun][i],oak,paper);
      if(i%2)tiled(a,x-2,29,90,4);
      else r(x-3,38,96,7,pine);
      a.window(x+6,50,28,23,t.night);a.window(x+54,52,26,24,t.night);
      box(x+37,57,14,34,i%2?pine:wine);r(x+46,74,3,2,sun);
      if(i%2===0)palm(a,x+5,100,52+i*3);
      for(let u=0;u<90;u+=8)e(x+u,82,2,2,u%3?rose:sun);
    }
    r(0,241,w,h-241,sand);
    for(let x=0;x<w;x+=6){
      const y=255+FarmArt.noise(17,x)%15;
      r(x,240,7,y-240,oak);r(x,243,4,y-246,wood);
      e(x,240,6,5,leaf);e(x,239,4,2,mint);
    }
    for(let i=0;i<12;i++){
      const y=235+4*i,x=206+i*3;
      box(x,y,32,6,wood,oak,paper);r(x-1,y,3,5,oak);r(x+30,y,3,5,oak);
    }
    r(0,298,w,40,sea);
    for(let i=0;i<w;i+=6)e(i,301,8,7,'#56b8bc');
  }
  function labyrinth(a,t,blocks){
    const {w,h,r,e,f}=a;
    a.horizon(54,t.night);r(0,45,w,44,sea);
    for(let i=0;i<84;i++)r(FarmArt.noise(i,17)%w,46+FarmArt.noise(i,9)%25,3+i%10,1,'#83d3cc');
    f([[24,51],[34,37],[34,51]],paper);r(24,52,14,2,ink);
    r(0,73,w,h-73,'#99ab57');
    for(let i=0;i<180;i++){
      const x=FarmArt.noise(4,i)%w,y=70+FarmArt.noise(76,i)%(h-90);
      e(x,y,i%6+5,5,i%2?mint:pine);e(x-2,y-2,4,3,i%2?leaf:'#77a256');
      if(i%4===0)a.flowers(x,y,3);
    }
    const cx=185,cy=177;
    e(cx,cy,115,113,wood);e(cx,cy,113,111,sand);r(cx-22,273,44,53,sand);
    for(let i=0;i<400;i++){
      const x=FarmArt.noise(i,42)%218-109,y=FarmArt.noise(i,17)%218-109;
      if(Math.hypot(x,y)<105)r(cx+x,cy+y,2,1,i%2?'#e8b16c':'#ffdb96');
    }
    // Fit the wall to the 4-pixel movement grid. Each visible river stone
    // has a matching footprint. The continuous path winds in from the south.
    for(let theta=0,i=0;theta<Math.PI*6;){
      const radius=18+theta*4.65;
      const x=Math.round(cx-Math.sin(theta)*radius),y=Math.round(cy+Math.cos(theta)*radius);
      const key='rock'+i;
      if(window.FarmMaterials?.prop('rock',x,y+2,{block:key,w:6,h:5,size:.3,label:'River stone'})!==false){
        blocks.push({key,x:x-2,y:y-2,w:4,h:4});
        e(x,y+1,3,3,'#77504b');e(x,y,3,2,['#a49285','#8c7c80','#ac9b86','#77878c'][i%4]);r(x-1,y-2,3,1,paper);
      }
      theta+=5/radius;i++;
    }
    e(cx,cy,7,4,oak);e(cx,cy-2,6,4,'#887c80');e(cx,cy-5,5,3,paper);e(cx,cy-8,3,2,sea);
  }

  function brass(a,x,y){
    a.e(x,y,4,4,oak);a.e(x,y,3,3,sun);a.e(x,y,1,1,oak);
    a.r(x-1,y+3,3,8,wood);a.r(x,y+3,1,7,sun);a.r(x+1,y+7,3,2,sun);
  }
  function eventTable(a,x,y,occasion){
    const {r,e,box,sign}=a;
    a.table(x,y,78);
    sign(x,y-46,occasion.toUpperCase(),wine);
    if(occasion==='Eclipse'){
      box(x-21,y-27,42,10,paper);
      for(let i=0;i<3;i++)for(let j=0;j<2;j++){
        const u=x-8+i*7,v=y-24+j*4;
        e(u,v,2,2,ink);e(u+1,v,2,2,paper);
      }
      e(x+26,y-24,8,6,sea);r(x+26,y-25,15,2,sea);
      for(let j=-5;j<=5;j+=3)r(x+26+j,y-24+j%2,1,1,paper);
    }else{
      for(let i=-2;i<=2;i++){
        e(x+i*13,y-21,6,3,oak);e(x+i*13,y-22,6,3,white);
        if(occasion==='Sunday')e(x+i*13,y-26,4,5,i%2?sea:sun);
        else r(x+i*13-2,y-28,5,6,i%2?rose:mint);
      }
    }
  }
  function suite(a,id,t,look){
    const {r,e,f,w,h,box,line,window:windowAt,table,crate,books}=a;
    const blue=id==='iv-bungalow',hive=id==='iv-hive',home=id==='iv-erin';
    a.room(blue?'#7398a7':hive?'#f6bf8b':home?'#c4cf96':'#c8ad89',blue?'#83b7c9':paper,0,62);
    if(hive){
      for(let i=-2;i<=2;i++){
        const x=153+i*39;
        e(x,28,16,15,oak);r(x-16,27,33,26,oak);
        e(x,28,13,12,t.night?night:sea);r(x-13,27,27,23,t.night?night:sea);
        r(x-13,40,27,4,t.night?plum:mint);r(x-14,42,29,3,ink);
        for(let u=-12;u<=12;u+=6)r(x+u,44,2,7,ink);
        e(x+8,29,2,2,t.night?sun:white);
      }
      look('iv-balcony','The balcony',153,59,184,48,0);
    }else{
      for(const x of [38,215])windowAt(x,14,52,33,t.night||blue);
      for(const x of [30,90,207,267]){
        for(let j=0;j<3;j++)r(x+j*3,13,3,39-j*2,blue?sea:j%2?plum:wine);
      }
    }
    if(home||hive){
      a.rug(85,111,131,60,hive?[pine,mint,sun]:[wine,rose,peach]);
      const c=hive?plum:pine,l=hive?'#ab6488':mint;
      e(60,102,40,5,'#67314166');box(19,62,83,39,c,ink,l);
      for(const x of [23,61]){box(x,67,36,15,l,ink,paper);box(x,81,36,15,l,ink);}
      for(const x of [17,93])box(x,76,11,24,c,ink,l);
      box(31,72,15,14,sun,oak,paper);box(66,82,21,9,paper,oak);r(76,82,1,9,oak);
      look('iv-sofa','The sofa',60,102,88,41,30);
      table(248,96,68);
      for(const [x,cup] of [[232,sea],[248,wine]]){
        box(x,63,9,10,cup);r(x+8,65,3,5,cup);r(x+1,63,7,2,oak);
      }
      look('iv-mugs','Two mugs',248,96,66,38,27);
      brass(a,48,167);a.sign(49,180,'KEYS',pine);look('iv-keys','Key ring',49,193,46,33,0);
      if(hive){
        crate(220,155,'');crate(246,164,'');crate(233,137,'IV');
        look('iv-boxes','By the window',249,190,64,54,29);
        const date=FarmIVHistory.marker(t);
        if(date){eventTable(a,151,145,date);look('iv-date',date,151,145,84,52);}
        else if(FarmIV.where('debbie',t)){
          box(145,125,16,13,paper,oak);r(147,128,10,1,sea);r(147,131,8,1,sea);
          look('iv-friends','Debbie’s list',153,138,30,19,0);
        }
      }else{
        box(228,141,49,57,wood);books(232,157,9);books(232,174,9);books(232,191,9);
      }
    }else if(blue){
      box(25,58,99,50,sea,ink,mint);box(29,60,91,17,paper);
      for(let i=0;i<3;i++){box(29+i*30,77,30,26,mint);r(40+i*30,81,8,2,ink);}
      e(55,68,18,5,night);e(55,68,16,3,sea);
      line(48,65,48,59,ink,3);line(48,59,58,59,ink,3);
      r(92,81,18,6,paper);r(94,83,11,1,rose);a.sign(76,103,'DRAWER',pine);
      look('drawer','Kitchen drawer',76,115,94,57,33);
      crate(218,61,'');crate(250,76,'');crate(225,83,'DRY');
      look('dry-box','A dry spot',248,109,66,49,26);
      e(166,157,47,13,sea);e(166,154,43,11,mint);e(163,151,24,5,'#9ed4d9');
      box(149,136,32,19,plum);e(165,137,16,6,paper);e(165,137,13,4,sea);
      for(let i=0;i<3;i++)r(164,74+i*22,2,6,sea);
      look('drip-pan','The drip',165,156,38,29,17);
    }else{
      e(78,95,45,26,'#e7b56d');r(41,74,71,43,'#e7b56d');r(65,87,12,3,sand);
      look('iv-mat','A sunny patch',74,115,70,46,0);
      table(217,100,99);books(234,71,7);
      box(188,60,20,27,ink,night);box(190,63,16,20,sea);
      for(let i=0;i<3;i++)r(192+i%2*2,65+i*6,9,4,i%2?mint:paper);
      r(197,84,3,1,paper);a.sign(202,94,'PHONE',pine);
      look('iv-thread','Messages',207,106,97,49,32);
      crate(26,148,'');crate(48,158,'');brass(a,65,169);
      look('iv-keys','Your key ring',55,184,65,37,25);
    }
  }
  function weather(a,id,t){
    if(FarmIVHistory.interior(id))return;
    const level=FarmIVHistory.clouds(t),eclipse=FarmIVHistory.marker(t)==='Eclipse';
    if(!level&&!eclipse)return;
    const {w,h,e,r}=a;
    if(eclipse){
      r(0,0,w,h,'#24174b66');const x=Math.floor(w/2);
      for(const radius of [39,27,18])e(x,22,radius,radius,'#ffcb7042');
      e(x,22,13,13,paper);e(x+2,21,12,12,ink);
      for(let i=0;i<31;i++){
        const x=FarmArt.noise(19,i)%w,y=127+FarmArt.noise(9,i)%(h-150);
        r(x,y,3,1,sun);r(x-1,y+1,2,1,sun);
      }
      return;
    }
    r(0,0,w,h,['','#50416922','#3433613d','#23265156','#191c4f70'][level]);
    for(let x=0;x<w;x+=19){
      const n=FarmArt.noise(x,12);
      for(let k=0;k<level;k++)e(x,5-k*4,18+n%15,level*3+3+n%7,['#5b6283','#494e72','#373753','#252847'][k]);
    }
    if(level<4)return;
    for(let i=0;i<18;i++){
      const x=FarmArt.noise(61,i)%w,y=134+FarmArt.noise(26,i)%(h-145);
      e(x,y,10+i%8,3,'#4563805e');r(x-7,y,8,1,'#c3d5da6b');
    }
    return (p,clock,sprites)=>{
      function draw(){
        for(let i=0;i<125;i++){
          const speed=143+13*(i%5),x=(i*113+clock*speed*.25)%w,y=(i*179+clock*speed)%h;
          p.rect(x,y,1,4,'#c3e8f3a6');p.rect(x+1,y+4,1,2,'#c3e8f36e');
          if((i+Math.floor(clock*8))%17===0)p.rect(x,136+i*37%(h-147),5,1,'#efffffbb');
        }
      }
      if(sprites)sprites.push({y:h+1,draw});else draw();
    };
  }
  function accessories(d,actor,clock,t){
    const key=actor.person.ivKey;
    const {rect:r}=FarmArt.brush(d),x=Math.round(actor.x),y=Math.round(actor.y);
    if(key==='bagel'&&actor.person.appearance?.pockets){
      const beat=clock%2,v=y-33-Math.round(beat*4),u=x+9+Math.round(Math.sin(beat*3)*2);
      r(u,v,4,3,ink);r(u+2,v-6,2,7,ink);r(u+3,v-6,4,3,ink);
      r(u,v,3,2,paper);r(u+2,v-5,1,6,paper);r(u+3,v-5,3,1,paper);
    }
    if(key==='breezy'){
      const left=actor.face==='left',side=left||actor.face==='right',u=x+(side?left?-2:1:-7);
      for(const [i,c] of [sun,rose,'#70eded'].entries())r(u,y-11+i,3,1,c);
    }
    if(FarmIVHistory.storm(t)&&['breezy','bagel','michelle'].includes(key)){
      const n=['breezy','bagel','michelle'].indexOf(key);
      if(clock&&Math.floor(clock/2)%3!==n)return;
      const v=y-42+Math.round(Math.sin(clock*4));
      r(x-5,v,11,10,ink);r(x-4,v+1,9,8,paper);r(x,v+10,2,2,paper);
      r(x,v+2,2,4,wine);r(x,v+7,2,1,wine);
    }
  }
  return {paint,weather,accessories};
})();
