/* Five little places on the east coast. Static scenery is drawn once per
   visit. Time changes the skyline, the light and the people on the path. */
'use strict';
window.FarmChinaCoast=(()=>{
  const {show,text,animate,canvas,get,set}=FarmPage;
  const places={
    'fujian-coast':'Xiamen · 厦门',
    'fujian-village':'Fujian · 山村',
    'fujian-home':'The little house · 林家',
    'shanghai-bund':'The Bund · 外滩',
    'shanghai-garden':'Yu Garden · 豫园'
  };
  const has=id=>Object.hasOwn(places,id);
  const ink='#38273b',wood='#87422e',bark='#552d30',red='#bd393c',orange='#ef7942',
    gold='#ffca63',ivory='#fff0bf',sky='#80d2e0',jade='#347970',leaf='#599540',lime='#a2ca50';
  const {noise}=FarmArt;
  const pin=(x,y,face='down')=>({x,y,face,fixed:true});
  function make(id,t){
    const home=id==='fujian-home',w=home?280:420,h=home?218:266,top=home?72:149;
    const targets=[],blocks=[],seats=[],spots={};
    function portal(key,label,to,x,y,dir='up',width=48,height=30){
      const dx=dir==='left'?1:dir==='right'?-1:0,dy=dir==='up'?1:dir==='down'?-1:0;
      targets.push({kind:'portal',id:key,label,to,x,y,dir,arrival:{x:x+23*dx,y:y+23*dy},
        hitbox:{x:x-width/2,y:y-(dir==='up'?height:height/2),w:width,h:height}});
    }
    function look(key,label,x,y,width,height,depth=0){
      targets.push({kind:'look',id:key,label,x,y,chinaCoast:id,hitbox:{x:x-width/2,y:y-height,w:width,h:height}});
      if(depth)blocks.push({key,x:x-width/2,y:y-7-depth,w:width,h:depth});
    }
    function walk(x,y,u,v){seats.push({x,y,path:[{x,y},{x:u,y:v}]});}
    portal('exit',home?'Village path':'Town & airport',home?'fujian-village':'crossroads',w/2,h-18,'down',57,27);
    switch(id){
      case 'fujian-coast':
        look('temple','South Putuo Temple · 南普陀寺',58,154,103,138);
        look('island','Ferry to Gulangyu · 鼓浪屿',207,154,179,137);
        look('noodles','Satay noodles · 沙茶面',355,170,79,86,19);
        portal('village','Inland · the village','fujian-village',401,212,'right',36,41);
        seats.push(pin(302,181,'left'));walk(79,202,161,194);walk(274,222,334,223);
        break;
      case 'fujian-village':
        look('tulou','Earthen house · 土楼',75,155,138,106);
        portal('fujian-home','The little house · 林家','fujian-home',210,154,'up',106,105);
        look('wuyi','Mount Wuyi · 武夷山',350,154,122,141);
        look('harvest','Bamboo drying trays',325,226,72,47,20);
        portal('coast','Xiamen waterfront','fujian-coast',19,212,'left',36,41);
        seats.push(pin(282,220,'right'));walk(83,178,154,189);
        break;
      case 'fujian-home':
        look('quilt','The patchwork quilt',51,120,68,61,42);
        look('fold','Squared paper · 折纸',63,180,66,43,20);
        look('sill','Window over the hills',141,79,83,74);
        look('stove','The kettle · 水壶',226,105,66,74,25);
        blocks.push({key:'chest',x:213,y:145,w:49,h:24});
        spots.jing=pin(115,141,'down');
        break;
      case 'shanghai-bund':
        look('clock','Customs House · 海关大楼',62,153,112,147);
        look('pudong','Pudong skyline · 浦东',211,153,174,151);
        look('boat','Huangpu River · 黄浦江',360,153,116,134);
        look('nanjing','Nanjing Road · 南京路',68,222,80,52,22);
        portal('garden','Yu Garden','shanghai-garden',401,212,'right',36,41);
        spots.jing=pin(232,178,'down');
        walk(124,188,193,192);seats.push(pin(310,169,'up'));walk(258,230,332,230);
        break;
      case 'shanghai-garden':
        look('gate','The moon gate · 月洞门',60,154,103,118);
        look('tea','Huxinting Teahouse · 湖心亭',207,154,144,139);
        look('bridge','Nine-Turn Bridge · 九曲桥',348,154,136,128);
        look('buns','Soup dumplings · 小笼包',333,225,83,69,17);
        portal('bund','The Bund','shanghai-bund',19,212,'left',36,41);
        walk(124,182,175,170);seats.push(pin(278,220,'left'));walk(85,230,167,232);
        break;
    }
    if(!home&&id!=='fujian-village')for(const x of [104,w-108]){
      blocks.push({key:'bench-'+x,x:x-20,y:h-30,w:40,h:19});
      for(const dx of [-40,20])blocks.push({key:'planter',x:x+dx,y:h-30,w:20,h:19});
    }
    const surface=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const a=FarmPlacesArt.kit(surface);
    const motion=paint(a,id,t);
    return {name:places[id],w,h,bounds:{x:9,y:top,w:w-18,h:h-top-8},targets,blocks,seats,spots,
      spawn:targets[0].arrival,paint(d,p,n){d.drawImage(surface,0,0);motion?.(p,n);}};
  }
  const neighbors={
    'fujian-coast':[
      ['lao','老吴 · Mr Wu','Male',57,'#29577b','面好了！ Come get your noodles while the broth is hot.','noodles'],
      ['jie','阿洁 · Jie','Female',27,'#c84743','The little ferry’s just setting out. Want to go across?','island'],
      ['student','小林 · Lin','Male',19,'#40766b','The lotus leaves at the temple are as wide as my hat.','temple']],
    'fujian-village':[
      ['aunt','陈姨 · Auntie Chen','Female',62,'#ae4640','帮个忙？ Could you turn the persimmons over? The ones in the middle get the most sun.','harvest'],
      ['raft','阿峰 · Feng','Male',35,'#22655a','I take people out on bamboo rafts up in Wuyi. Keep your shoes in your lap.','wuyi']],
    'shanghai-bund':[
      ['lens','小罗 · Luo','Male',27,'#294d79','See the reflection? If you crouch down a little you can get both towers in the picture.','pudong'],
      ['li','李奶奶 · Grandma Li','Female',72,'#8e4874','那边！ The lights look like ribbons when a boat passes.','boat'],
      ['ming','明明 · Mingming','Female',22,'#c94036','I go down Nanjing Road when it rains. All those little signs under my shoes!','nanjing']],
    'shanghai-garden':[
      ['pond','阿平 · Ping','Male',51,'#39574f','慢慢走。 Take the bridge slowly. There’s a different view around every corner.','bridge'],
      ['chef','师傅 · The cook','Female',48,'#98414a','先咬个小口。 A little bite first. Let the steam out.','buns'],
      ['sketch','安安 · An’an','Female',25,'#397aa0','My sketchbook has almost nothing in it but round windows. I’m trying to get the shadows right.','gate']]
  };
  function locals(id,t,local){
    return (neighbors[id]||[]).map(([key,name,sex,age,shirtColor,line,activity],i)=>({
      ...local('east-coast-'+key,name,age,sex,3+i,{hairColor:age>60?'#675765':'#291e30',
        hair:sex==='Female'?[8,9,20][i]:[2,3,7][i],hat:0,facial:0,glasses:i===1?1:0,shirtColor,skin:['#e9aa76','#f0b886','#d99b70'][i]}),
      chinaCoast:id,line,activity
    }));
  }
  const leave=['Step away',()=>closeModal(),'leave'];
  function meet(person,t){
    const title=person.name;
    const choice=makeTarget(person.activity);
    return show(title,'<div class="life-speaker">'+avatar(person,'life-portrait')+'<div><b>'+esc(title)+'</b>'+text(person.line)+'</div></div>',
      [[choice.label,()=>use(choice,t),choice.id],leave],'talk');
  }
  function makeTarget(key){return {id:key,label:attractions[key][0]};}
  function skybox(a,t,h){
    const {fade,r,e,w}=a;
    fade(0,h,t.night?['#1b2143','#2a3260','#3d4677','#715787','#cd8191']:['#4da0d7','#64b9de','#8dd7e6','#ace3df','#ffdcac']);
    if(t.night){
      for(let j=0;j<w/3;j++)r(noise(j,10)%w,noise(j,11)%h,1,1,j%2?'#bfc8e2':ivory);
      e(w-83,22,10,10,ivory);e(w-78,19,9,9,'#2a3260');
    }else{
      e(w-80,24,17,17,'#fff2ba7a');e(w-80,24,12,12,'#fff1bd');
      for(let j=0;j<w;j+=74){
        const y=9+noise(8,j)%28;
        e(j,y,29,2,'#ffefd9');e(j+10,y-2,12,5,'#fff6d9');e(j-4,y-1,10,3,'#ffefd9');
      }
    }
  }
  function bough(a,x,y,s=1,palette=['#224f46','#397841','#71ad41','#c7d957']){
    const {e,r}=a;
    for(const [dx,dy,radius] of [[-7,1,7],[5,1,9],[0,-5,9]]){
      const u=x+dx*s,v=y+dy*s;
      e(u,v,radius*s,(radius-1)*s,palette[0]);e(u-1,v-2,radius*s-1,(radius-2)*s,palette[1]);
      e(u-2,v-4,radius*s-2,(radius-4)*s,palette[2]);
      for(let j=0;j<10*s;j++)r(u-radius*s+2+noise(j,u)%((radius*2-4)*s),v-radius*s+noise(u,j)%(radius*s),2,1,j%3?palette[3]:palette[1]);
    }
  }
  function lantern(a,x,y,small=false){
    const {r,e}=a,s=small?3:5;
    r(x,y-5,1,5,bark);r(x,y+s+2,1,6,red);r(x-1,y+s+3,3,2,gold);
    e(x,y,s+1,s+2,bark);e(x,y,s,s+1,red);e(x-1,y,s-1,s,orange);
    r(x-1,y-s+1,2,s*2-1,gold);r(x-2,y-s-2,5,2,gold);r(x-2,y+s,5,2,gold);
  }
  function roof(a,x,y,r,h){
    const {f,line:l,box}=a;

    for(const s of [-1,1]){
      const shape=[[x,y-h],[x+s*Math.round(r*.5),y-h],[x+s*(r-16),y-8],[x+s*(r-5),y-6],[x+s*r,y-11],[x+s*(r-4),y-3],[x+s*(r-14),y],[x,y]];
      f(shape,ink);
      for(let j=0;j<r-12;j+=4){
        const dx=Math.round(j*.58);
        l(x+dx*s,y-h+2,x+j*s,y-3,'#375868',3);
        l(x+dx*s,y-h+1,x+j*s,y-4,'#62978e');
      }
      l(x+s*(r-15),y-2,x+s*(r-4),y-5,gold);l(x+s*(r-4),y-5,x+s*r,y-12,gold);
    }
    box(x-Math.floor(r/2)-2,y-h-3,r+5,4,gold,bark,ivory);
    box(x-r+11,y-3,2*r-21,5,red,bark,gold);
  }
  function pavilion(a,x,y,r,floors,night){
    for(let i=0;i<floors;i++,y-=30,r-=7){
      a.box(x-r,y-26,2*r,27,red,bark,orange);
      for(let u=x-r+4;u<=x+r-11;u+=11){
        a.box(u,y-22,9,16,night?gold:'#73b3b9',bark);
        a.r(u+4,y-21,1,14,wood);a.r(u+1,y-16,7,1,wood);
        a.r(u-3,y-24,1,23,orange);
      }
      a.box(x-r-4,y-5,2*r+8,5,wood,bark,gold);
      roof(a,x,y-24,r+13,17);
      for(const s of [-1,1])lantern(a,x+s*(r-2),y-18,true);
    }
  }
  function paving(a,y,forest=false){
    const {w,h,r,box}=a;
    const col=forest?['#bda468','#d9b978','#efd08d','#ffe0a0']:['#ac8c7d','#c9b29a','#e1cbb2','#f5ddbc'];
    r(0,y,w,h-y,col[0]);
    for(let b=y;b<h;b+=9)for(let x=(b%2?-11:0);x<w;x+=22){
      r(x,b,21,8,col[1]);r(x,b,20,7,col[2]);r(x,b,20,1,col[3]);
      if(noise(x,b)%4===0)r(x+4,b+4,3,1,col[1]);
    }
    for(let i=0;i<2;i++)for(let x=0;x<w;x+=24){
      if(Math.abs(x+12-w/2)<30)continue;
      const b=h-17+8*i;
      box(x,b,25,10,forest?'#827c52':'#a67763','#775444',forest?'#d0c680':'#deb693');
      if(!i&&(x<60||x>w-80)){a.flowers(x,b-3,5);}
    }
    a.box(w/2-24,h-24,49,22,'#874633',ink,'#f0be67');
    for(const x of [104,w-108]){
      if(window.FarmMaterials?.prop('bench',x,h-11,{block:'bench-'+x,w:42,h:27,label:'Bench'})!==false){
        for(let j=0;j<2;j++)box(x-18+31*j,h-27,4,15,wood);
        for(let j=0;j<3;j++)box(x-21,h-38+j*6,42,7,'#a65137',ink,'#e49e56');
      }
      for(const u of [x-30,x+30]){
        box(u-8,h-22,16,12,'#c76239',wood,gold);box(u-10,h-27,20,7,'#df854e',wood,gold);
        flowersAt(a,u,h-28);
      }
    }
    for(const x of [19,w-19]){
      if(forest?x===19:x>19)continue;
      box(x-2,h-47,5,35,wood);box(x-6,h-21,13,10,'#914433');
      box(x-10,h-58,20,17,'#ffcd79');r(x-5,h-57,3,13,ivory);r(x+1,h-57,3,13,ivory);
      box(x-11,h-61,22,5,wood);r(x-3,h-64,7,3,wood);
    }
    a.text(w/2,h-19,'BACK');a.f([[w/2-5,h-11],[w/2+6,h-11],[w/2,h-5]],gold);
  }
  function flowersAt(a,x,y){
    a.e(x,y,11,5,'#3c7439');
    for(let j=0;j<2;j++)a.flowers(x-9+j,y-j*3,5);
  }
  function way(a,left,str){
    const x=left?27:a.w-27,s=left?-1:1;
    a.box(x-2,186,5,23,wood,ink,gold);a.sign(x,180,str,'#276568');
    for(let j=0;j<2;j++){
      const u=x+s*8+j*s*6;
      a.line(u-4*s,210,u,214,wood,2);a.line(u,214,u-4*s,218,wood,2);
    }
  }
  function lake(a,y,h,night,green=false){
    a.fade(y,y+h,night?['#465380','#354c72','#224666','#1d3452']:green?['#469772','#5daf82','#7eb47e','#86cba2']:['#348ba9','#38aabd','#43bfc1','#68cccd']);
    for(let i=0;i<a.w*h/55;i++){
      const u=noise(i,1)%a.w,v=y+noise(i,2)%h;
      a.r(u,v,1+i%10,1,['#f6ffcf90','#12205637','#d3ece852'][i%3]);
    }
  }
  function rail(a,y){
    const {r,box,w}=a;
    r(0,y-5,w,5,'#584448');r(0,y-4,w,2,'#c09d7d');
    for(let x=0;x<w;x+=8)r(x,y-15,2,11,'#314259');
    r(0,y-18,w,4,'#3b3443');r(0,y-17,w,1,'#eaa858');
    for(let x=0;x<w;x+=32){box(x-3,y-20,8,20,'#caab87',ink,'#fae1b0');box(x-4,y-21,10,5,'#a67e66',ink,ivory);}
  }
  function ferry(p,x,y,night){
    const {rect:r,poly:f}=p;
    r(x-36,y+1,71,2,'#c0efd6');r(x-44,y+3,54,1,'#c0efd6');
    f([[x-26,y-6],[x+29,y-6],[x+22,y+1],[x-23,y+1]],ink);
    r(x-24,y-5,49,3,red);r(x-21,y-13,42,8,ivory);r(x-14,y-19,28,6,'#eae4bd');
    for(let i=0;i<8;i++)r(x-19+i*5,y-12,4,4,night?gold:jade);
    for(let i=0;i<5;i++)r(x-12+i*5,y-18,4,3,night?gold:jade);
    r(x-23,y-14,46,2,ink);r(x-16,y-20,32,2,wood);
    r(x-7,y-27,1,7,ink);r(x-11,y-27,5,3,red);
  }
  function stand(a,x,y,name){
    const {box,r,e}=a;
    e(x,y,41,4,'#59283a5e');
    box(x-31,y-54,62,47,wood);box(x-25,y-47,50,31,'#553032');
    for(let j=-2;j<=2;j++){
      box(x+j*11-5,y-34,10,10,['#79af9b',red,'#eb914a'][Math.abs(j)]);
      r(x+j*11-5,y-33,9,1,ivory);
    }
    box(x-36,y-23,72,22,wood,bark,gold);
    for(let i=-3;i<=3;i++)r(x+i*10,y-20,2,18,'#ae5f38');
    for(let j=-1;j<=1;j++){
      const u=x+j*23;
      e(u,y-25,10,4,ink);e(u,y-26,9,3,'#cf783c');e(u,y-28,8,3,gold);
      for(let k=-1;k<=1;k++)e(u+k*5,y-28+(k?1:-1),2,2,ivory);
    }
    box(x-39,y-54,78,13,bark);
    for(let j=0;j<9;j++)r(x-36+j*8,y-53,8,11,j%2?'#ffe3a0':red);
    a.sign(x,y-62,name,red);
    for(let s of [-1,1])lantern(a,x+s*34,y-35,true);
  }
  function fujian(a,t){
    skybox(a,t,102);
    const {w,r,e,f,line,box}=a;
    // Sunlight Rock, villas below the lookout and the red dome above the trees.
    for(let x=6;x<w;x+=8){
      const y=83-Math.round(38*Math.exp(-(((x-214)/74)**2)))-noise(x,12)%10;
      e(x,y+22,14,24,'#326e56');e(x-2,y+7,12,11,'#62a249');
    }
    for(let j=0;j<8;j++){
      const u=176+j*6,y=48-Math.round(10*Math.sin(j*.47));
      e(u,y,6,13,'#826c56');e(u-2,y-3,5,11,'#d8af7b');r(u-4,y-8,3,5,'#fbde9a');
    }
    r(184,28,27,3,wood);r(184,25,27,1,bark);
    for(let j=184;j<=211;j+=4)r(j,25,1,5,bark);
    for(let i=0;i<22;i++){
      const x=97+(i*61)%225,y=63+Math.floor(i/8)*14+noise(i,19)%9;
      box(x-11,y-14,22,14,i%2?'#e4bd8e':'#ffdb9e',wood);
      for(let j=0;j<3;j++)box(x-8+j*6,y-10,5,8,t.night?gold:jade,bark);
      f([[x-15,y-13],[x-4,y-21],[x+6,y-21],[x+14,y-13]],red);r(x-11,y-15,22,1,orange);
      e(x+10,y,6,6,'#28684a');e(x+10,y-3,5,5,'#52923d');
    }
    const x=256;
    box(x-19,51,38,36,'#ffcb88',wood);e(x,51,18,17,bark);e(x,51,16,15,red);
    r(x-1,29,3,8,bark);r(x-3,32,6,3,gold);
    for(let i=-2;i<=2;i++)line(x+i*3,37+Math.abs(i),x+i*7,50,orange,2);
    box(x-21,51,42,5,'#fff1c5');
    for(let i=-2;i<=2;i++)box(x+i*7-2,58,5,17,t.night?gold:jade,wood);
    for(let j=0;j<w;j+=13)e(j,91,9,6,'#286348');
    lake(a,93,50,t.night);paving(a,144);rail(a,145);
    plaque(a,207,136,66,'鼓浪屿');
    // Temple steps and lotus pots.
    for(let j=0;j<3;j++)box(6+j*5,140-j*6,105-j*10,7,'#baa391',wood,ivory);
    pavilion(a,57,129,44,3,t.night);
    for(const i of [17,96]){box(i-8,129,16,13,wood,bark,gold);a.flowers(i-8,128,5);}
    stand(a,355,164,'');plaque(a,355,107,60,'沙茶面');way(a,false,'VILLAGE');
    return (p,n)=>{
      const x=80+(n*14)%275;
      if(x>125&&x<302)ferry(p,x,122+Math.sin(3*n),t.night);
      gulls(p,119,18,n);steam(p,358,131,n);
    };
  }
  function gulls(p,x,y,n){
    for(let j=0;j<4;j++){
      const u=x+j*13+Math.sin(n*.6+j)*8,v=y+Math.cos(n*.8+j)*5;
      const dy=Math.round(Math.sin(n*4+j));
      p.rect(u,v,2,1,ink);p.rect(u-2,v+dy,2,1,ink);p.rect(u+2,v+dy,2,1,ink);
    }
  }
  function steam(p,x,y,n){
    for(let i=0;i<3;i++){
      const q=(Math.floor(n*9)+i*4)%14;
      p.rect(x-5+i*4+Math.sin(n*4+i)*2,y-q,2,2,'#ffffd89a');
    }
  }
  function hills(a,base){
    const {w,f,e,r}=a;
    for(let i=0;i<3;i++){
      const shape=[[0,base]];
      for(let x=0;x<w+10;x+=8)shape.push([x,base-68+i*22+Math.sin(x/24+i)*11+noise(x,i)%10]);
      shape.push([w,base]);f(shape,['#548794','#357471','#336847'][i]);
      for(let j=0;j<7;j++){
        const y=base-40+i*14+j%3;
        e(j*75+i*30,y,37,2,'#b9ece148');
      }
    }
    r(0,base-8,w,60,'#8daf43');
    for(let i=0;i<6;i++)for(let x=0;x<w;x++){
      const y=base-12+i*8+6*Math.sin(x/35+i*.32);
      r(x,y,1,8,'#418446');r(x,y,1,5,i%2?'#80ad40':'#a7c044');r(x,y,1,1,'#e0d956');
    }
  }
  function tulou(a,x,y){
    const {e,r,box}=a;
    r(x-63,y-41,127,37,'#cd8357');e(x,y-4,63,12,'#865339');e(x,y-9,63,13,'#cd8357');
    for(let i=-61;i<62;i++){
      const d=Math.round(13*Math.sqrt(1-(i/62)**2));
      r(x+i,y-38+d,1,29,i<-47?'#b06642':i>45?'#af583a':'#e7a35d');
      if(i%3)r(x+i,y-22+d,1,8,'#cc785548');
      if(!(i%9)){r(x+i,y-32+d,4,7,bark);r(x+i,y-32+d,3,1,ivory);}
    }
    e(x,y-41,69,20,ink);e(x,y-44,68,18,'#415161');
    for(let i=-60;i<=60;i+=4){
      const dy=Math.round(16*Math.sqrt(1-(i/62)**2));
      a.line(x+i,y-43+dy,x+i*.8,y-47+dy*.8,'#839493');
    }
    e(x,y-45,55,12,bark);e(x,y-44,50,10,'#bb653a');e(x,y-42,46,7,'#6a4237');
    for(let j=-44;j<=44;j+=5)r(x+j,y-48+Math.abs(j/16),2,5,'#eaac65');
    box(x-10,y-16,20,21,wood,bark,ivory);e(x,y-13,7,6,bark);r(x-7,y-13,15,17,bark);
    r(x,y-15,1,18,wood);
    for(const u of [-13,13])lantern(a,x+u,y-13,true);
  }
  function shack(a,x,y,t){
    const {box,r,f,line}=a;
    box(x-43,y-58,86,58,'#92583d',ink,gold);
    for(let i=-40;i<39;i+=7){
      r(x+i,y-54,6,53,['#c88850','#bc7748','#a7643f'][Math.floor((i+40)/7)%3]);
      for(let j=0;j<4;j++)r(x+i+3,y-40+j*11,1,3,'#976443');
    }
    box(x-12,y-39,24,39,wood,bark,gold);
    r(x-9,y-36,18,35,ink);r(x-7,y-34,13,33,'#624638');r(x+4,y-17,2,2,gold);
    for(let i of [-29,29]){
      box(x+i-9,y-37,18,21,t.night?gold:'#82b8ad',bark);
      r(x+i,y-36,2,20,wood);r(x+i-9,y-28,18,2,wood);
      box(x+i-10,y-17,20,4,wood,bark,gold);
      box(x+i-12,y-10,24,9,wood);a.flowers(x+i-10,y-12,6);
    }
    f([[x-53,y-45],[x-36,y-68],[x+33,y-67],[x+53,y-45]],ink);
    for(let j=0;j<4;j++){
      const v=y-66+5*j;
      for(let i=-36-4*j;i<35+4*j;i+=8){
        const shade=noise(i,j)%4;
        box(x+i,v,9,6,['#685354','#765552','#55515a','#765552'][shade],ink,'#b38562');
      }
    }
    box(x-51,y-48,103,6,wood,bark,'#d7904e');box(x-36,y-70,72,5,wood,bark,gold);
    line(x-37,y-62,x-23,y-49,'#aa7045',3);line(x+20,y-59,x+39,y-59,'#b38658',4);
    for(let i of [-15,15]){r(x+i-1,y-35,3,31,red);for(let j=0;j<5;j++)r(x+i,y-31+j*5,1,3,gold);}
    lantern(a,x+20,y-37);
    box(x-17,y-2,34,6,'#bf9d7c',bark,'#e9d6a9');
  }
  function village(a,t){
    skybox(a,t,96);hills(a,90);
    const {r,e,w,h,box,flowers}=a;
    for(let x=0;x<w;x+=20)bough(a,x,106+noise(x,0)%9);
    r(0,130,w,h-130,'#89b645');
    for(let i=0;i<560;i++){
      const x=noise(i,4)%w,y=130+noise(i,3)%143;
      r(x,y,i%4+1,1,i%2?'#abc74d':'#628b3a');
    }
    for(let i=0;i<8;i++){
      const u=342+i*9;
      e(u,59+noise(i,3)%12,14,33,'#975237');
      e(341+i*9,54+noise(i,3)%12,11,26,'#cd7852');
      for(let j=0;j<4;j++)r(u-4+j*3,41+noise(i,j)%15,2,10+noise(j,i)%14,j%2?'#bd6844':'#e09061');
      bough(a,340+i*9,29+noise(i,3)%12);
    }
    for(let i=0;i<3;i++)bough(a,351+i*26,103,2);
    a.lane(74,146,207,198,12);a.lane(210,142,210,198,12);
    a.lane(357,146,213,198,12);
    a.lane(-9,211,209,198,16);a.lane(211,191,210,270,20);
    for(let i=0;i<6;i++)flowers(19+71*i,153,9);
    tulou(a,76,137);shack(a,210,143,t);box(326,128,6,20,wood);plaque(a,329,120,61,'武夷山');
    for(let x of [152,278]){
      box(x-4,102,9,45,wood);bough(a,x,95,2);
      for(let j=0;j<12;j++)e(x-24+noise(j,x)%48,85+noise(j,3)%19,2,2,orange);
    }
    for(let i=0;i<3;i++){
      const u=303+22*i;
      box(u-9,192,5,25,wood);box(u+5,192,5,25,wood);
      e(u,193,12,8,bark);e(u,192,11,7,gold);
      for(let j=0;j<6;j++){
        const x=u-7+(j%3)*7,y=188+Math.floor(j/3)*6;
        e(x,y,3,3,red);e(x-1,y-1,2,2,orange);r(x,y-3,2,1,jade);
      }
    }
    for(const x of [20,60,275,322,373,407]){
      bough(a,x,256,2);flowers(x-14,262,7);
    }
    way(a,true,'XIAMEN');
    a.sign(210,236,'TOWN');a.f([[206,251],[215,251],[210,256]],wood);
    return (p,n)=>{gulls(p,184,17,n);steam(p,228,69,n*.5);};
  }
  function house(a,t){
    const {box,r,e,line}=a;
    a.room('#bb7140','#d8924e',0,67);
    for(const x of [11,86,187,262])box(x,5,7,64,wood,bark,'#ffbc5f');
    for(let j=0;j<4;j++)box(6,9+j*16,266,4,'#aa5a31',wood,'#d08842');
    for(let j=0;j<5;j++){
      const x=26+j*12;
      r(x,12,1,22,ink);for(let k=0;k<4;k++)e(x,19+k*6,4,3,k%2?red:orange);
      r(x,39,1,4,leaf);
    }
    box(97,13,86,50,wood,bark,gold);
    a.d.save();a.d.beginPath();a.d.rect(100,16,80,42);a.d.clip();
    skybox(a,t,81);hills(a,89);bough(a,109,61);a.d.restore();
    for(let j=0;j<4;j++)r(100+j*26,16,2,42,bark);
    r(100,38,80,2,bark);box(94,57,93,6,'#b66436',bark,gold);
    box(152,48,16,11,red);a.flowers(152,48,4);
    a.rug(104,107,76,60,['#854240','#b45645','#d89854']);
    box(17,60,68,54,wood,bark,gold);box(20,61,62,44,'#ffca77',bark,ivory);
    box(30,63,41,11,'#fff3bf','#c68852',ivory);
    for(let j=0;j<4;j++)for(let i=0;i<6;i++){
      const x=21+i*10,y=75+j*8;
      r(x,y,10,8,[red,jade,'#e68b50',ivory][(i+j)%4]);r(x+3,y+3,4,2,gold);
    }
    box(207,18,48,7,wood);a.books(211,18,7);
    box(198,68,62,29,'#9b5e3b',bark,'#e4b782');box(195,62,68,14,'#715050',bark,'#dab789');
    box(213,77,27,17,bark,ink);e(226,88,10,4,red);
    e(230,56,12,11,ink);e(230,57,10,10,'#a4603c');e(230,62,14,9,ink);e(228,60,11,7,jade);
    line(218,60,211,55,ink,3);box(222,52,15,4,wood);r(228,50,3,2,ink);
    a.table(63,172,64);a.books(39,146,4);box(62,144,24,13,ivory,'#b0764b');
    for(let j=0;j<3;j++)r(65,147+j*3,18,1,'#b89878');
    r(76,150,17,2,red);
    box(212,142,49,27,wood,bark,gold);box(212,136,49,14,'#c47a43',bark,gold);
    box(231,146,11,8,gold);
    lantern(a,87,28);lantern(a,191,28);
    a.rug(115,187,50,18);box(124,190,32,12,wood);a.text(140,194,'EXIT');
    return (p,n)=>{
      steam(p,212,54,n);
      for(let j=0;j<4;j++)p.rect(219+j*4,89,2,-2-Math.floor(4*Math.sin(n*6+j)**2),gold);
    };
  }
  function plaque(a,x,y,w,str){
    a.box(x-w/2,y-10,w,21,'#862934',bark,gold);
    FarmAsiaArt.sign(a,x,y,str,w-6,13,ivory);
  }
  function skyline(a,t){
    const {r,e,f,line,box}=a;
    const light=t.night?'#f4bb6f':'#b5e5e4',shade=t.night?'#272949':'#40678c',glass=t.night?'#415189':'#6a9db7';
    for(let x=90;x<a.w;x+=14){
      const y=55+noise(38,x)%36;
      box(x,y,17,100-y,glass,shade);
      r(x+4,y-5,8,6,shade);
      for(let j=y+6;j<99;j+=6)for(let k=3;k<16;k+=4)r(x+k,j,2,3,noise(x+k,j)%3?shade:light);
    }
    if(t.year>=1994){
      const x=157;
      for(let k=-1;k<=1;k++){
        line(x+k*4,37,x+k*6,101,ink,3);line(x+k*5,69,x+k*23,99,shade,4);
      }
      r(x-1,7,3,33,shade);r(x,8,1,29,light);
      for(const [y,z] of [[27,5],[45,10],[79,15]]){
        e(x,y,z+1,z,ink);e(x,y,z,z-1,'#a22e55');e(x-1,y-2,z-2,z-3,'#e84f78');
        e(x-z*.33,y-z*.42,Math.max(1,z>>2),2,'#ffcfac');r(x-z,y,2*z,1,gold);
        for(let k=1;k<z;k+=2)r(x-z+k*2,y+2,1,2,'#ee9db3');
      }
    }
    if(t.year>=1999){
      r(198,18,2,21,ink);
      for(let i=0;i<10;i++){
        const y=27+i*7;
        box(195-i,y,8+2*i,10,glass,shade,light);
        for(let k=0;k<3;k++)r(196-i,y+2+k*2,6+i*2,1,shade);
        r(197,y,3,8,light);
      }
    }
    if(t.year>=2008){
      f([[222,15],[243,15],[249,99],[214,99]],shade);f([[225,19],[241,19],[244,33],[223,33]],t.night?'#2e3761':'#68bddc');
      f([[222,35],[243,35],[248,98],[215,98]],glass);
      for(let i=0;i<15;i++)r(222-i*.4,36+i*4,21+i,1,light);
      line(222,15,215,98,light,2);line(243,15,248,98,shade,2);
    }
    if(t.year>=2015){
      for(let j=0;j<90;j++){
        const y=8+j,x=273+Math.sin(j/20)*4,v=10+Math.round(j*.08);
        r(x-v,y,2*v,1,shade);r(x-v+1,y,v,1,glass);r(x+Math.sin(j/26)*9,y,2,1,light);
        if(j%4===0)r(x-v+2,y,2*v-5,1,'#87d2d4');
      }
      e(273,8,10,3,light);e(273,8,8,2,shade);
    }
    for(let x=90;x<a.w;x+=7){
      const y=91+noise(41,x)%7;
      r(x,y,8,100-y,shade);r(x,y+1,5,1,light);
    }
  }
  function bund(a,t){
    const {r,e,line,box}=a;
    skybox(a,t,100);skyline(a,t);lake(a,100,45,t.night);paving(a,144);rail(a,145);
    for(let i=0;i<130;i++){
      const x=[153,201,232,270,320,372][i%6]-12+noise(i,13)%22;
      r(x,100+noise(34,i)%24,2+i%7,1,i%3?'#fff7c88a':'#f86e8990');
    }
    // Bund clock tower framed by two identical colonnades.
    box(0,64,114,80,'#deb58b',ink,ivory);box(-2,60,119,8,'#bd835a',wood,ivory);
    for(let x=1;x<114;x+=13){
      box(x,71,11,60,t.night?gold:'#557983',wood,ivory);
      for(let i=0;i<4;i++)r(x,79+i*13,11,3,'#efd5a4');
    }
    box(26,35,61,94,'#c18359',wood,ivory);box(31,22,51,83,'#d8a67b',bark,ivory);
    for(let x=35;x<83;x+=9)box(x,27,7,60,t.night?gold:'#557983',wood);
    box(26,56,61,6,'#d8a57a',bark,ivory);box(28,18,57,6,'#c08356',bark,ivory);box(35,13,42,6,'#d8a57a',bark,ivory);
    r(55,1,2,13,bark);r(57,1,12,7,red);r(59,2,2,2,gold);
    e(56,40,15,15,bark);e(56,40,13,13,ivory);
    for(let j=0;j<12;j++)r(56+11*Math.cos(j*Math.PI/6),40+11*Math.sin(j*Math.PI/6),1,1,bark);
    for(const [angle,radius] of [[t.minutes*Math.PI/360,7],[t.minutes*Math.PI/30,10]])line(56,40,56+radius*Math.sin(angle),40-radius*Math.cos(angle),ink);
    box(18,84,77,54,bark);box(15,78,83,12,'#edc797',wood,ivory);
    for(let j=0;j<5;j++){
      const x=21+j*16;
      box(x,90,8,45,'#edc195',wood,ivory);r(x+2,91,2,41,ivory);box(x-2,90,12,4,'#ecbe93',wood);
    }
    for(let i=0;i<3;i++)box(12-3*i,132+i*4,87+6*i,5,'#ca9676',wood,ivory);
    plaque(a,56,79,68,'海关大楼');
    a.box(29,174,78,41,'#27586b',ink,'#6ca9b1');a.box(26,165,84,9,bark,ink,gold);
    for(let j=0;j<3;j++)a.box(34+j*24,177,21,22,'#7497a0',ink,ivory);
    plaque(a,68,188,70,'南京路');a.text(68,205,'NANJING RD');
    way(a,false,'GARDEN');
    return (p,n)=>{
      const x=139+(n*14)%315;
      if(x<440)ferry(p,x,122+Math.sin(n*2),t.night);
      for(let i=0;i<24;i++){
        p.rect(121+noise(i,1)%290+Math.sin(i+n)*2,103+noise(i,26)%19,2+(i+Math.floor(n*4))%6,1,'#feeabc8e');
      }
      if(t.year>=1994)p.rect(156,6,3,2,n%2<1?'#ff4c33':ivory);
    };
  }
  function koi(p,x,y,k,scale=1){
    const {ellipse:e,poly:f,rect:r}=p;
    const d=k<0?-scale:scale;
    f([[x-d*2,y],[x-d*10,y-3*d],[x-d*10,y+3*d]],orange);
    e(x,y,6*scale,3*scale,ivory);e(x-d,y,3*scale,2*scale,red);
    r(x+d*4,y-1,1,1,ink);r(x-3*d,y+2,2,1,orange);
  }
  function garden(a,t){
    const {r,e,box,line}=a;
    skybox(a,t,113);lake(a,89,58,t.night,true);paving(a,147,true);
    for(let x=0;x<a.w;x+=29)bough(a,x,70+noise(x,3)%14,2);
    for(let i=0;i<3;i++)bough(a,316+i*22,47+noise(3,i)%14,2);
    for(let j=0;j<12;j++){
      const x=303+j*7,y=44+noise(j,7)%13;
      for(let i=y;i<84+noise(j,9)%15;i+=4)r(x+Math.sin(i*.5)*2,i,2,5,i%3?leaf:lime);
    }
    // A white wall around a round opening with a glimpse of a second garden.
    const cut=58;
    box(-10,67,136,76,'#f0d39a',wood,ivory);roof(a,58,69,80,12);
    e(cut,108,34,34,ink);e(cut,108,30,30,ivory);e(cut,108,27,27,'#79c59e');
    a.d.save();a.d.beginPath();a.d.arc(cut,108,26,0,7);a.d.clip();
    r(26,107,67,39,'#77af4b');a.lane(69,104,46,141,6);
    bough(a,37,102);bough(a,81,96);
    a.d.restore();
    box(22,138,72,6,'#c69874',wood,ivory);
    e(207,107,64,5,'#2d6656');
    pavilion(a,207,105,48,3,t.night);plaque(a,207,82,49,'湖心亭');
    // Nine-turn zigzag crossing to the water pavilion.
    const path=[[238,104],[271,104],[283,114],[302,114],[315,104],[337,104],[349,114],[375,114],[364,126],[392,126],[405,140]];
    for(let j=1;j<path.length;j++){
      const [x,y]=path[j-1],[u,v]=path[j];
      line(x,y,u,v,bark,8);line(x,y,u,v,'#eaad74',5);
      line(x,y-8,u,v-8,bark,3);line(x,y-8,u,v-8,'#ef9454');
      box(x,y-12,4,16,red,wood,gold);
    }
    for(let i=0;i<17;i++){
      const x=131+noise(i,8)%259,y=126+noise(i,9)%16;
      e(x,y,5,2,jade);e(x,y-1,4,1,lime);
      if(i%3===0){e(x,y-3,3,2,'#f2a5a6');r(x,y-4,1,2,gold);}
    }
    for(let x of [13,113,262,400])lantern(a,x,82);
    stand(a,333,217,'');plaque(a,333,160,62,'小笼包');way(a,true,'BUND');
    return (p,n)=>{
      for(let i=0;i<3;i++){
        const v=n*.55+i*2.2;
        koi(p,186+Math.sin(v)*55,116+i*5+3*Math.cos(v*3),Math.cos(v));
      }
      steam(p,333,188,n);
    };
  }
  function paint(a,id,t){
    const render={'fujian-coast':fujian,'fujian-village':village,'fujian-home':house,
      'shanghai-bund':bund,'shanghai-garden':garden}[id];
    const motion=render(a,t);
    if(t.night){
      a.r(0,0,a.w,a.h,id==='fujian-home'?'#36234035':'#15245452');
      for(let i=0;i<64;i++)a.r(noise(2,i)%a.w,noise(1,i)%a.h,1,1,'#fff6a15a');
    }
    return motion;
  }

  // A day trip stays in its own little frame so the player always returns
  // to the same corner of the promenade. The paper boat travels between towns.
  const attractions={
    temple:['South Putuo Temple · 南普陀寺','A lotus leaf tips in the breeze. A bead of rain rolls all the way to the edge.','Wait for it to fall','Plip. Every fish in the pond turns at once.'],
    island:['Gulangyu · 鼓浪屿','There’s a piano behind an open window on the island. Someone keeps missing the last three notes.','Take the ferry','Up on Sunlight Rock you can hear them get it right.'],
    noodles:['Satay noodles · 沙茶面','The broth smells of roasted peanuts. The cook puts the chili oil within easy reach.','Add a spoonful','The noodles are gone. There’s still a ring of orange oil around the bowl.'],
    tulou:['Inside the tulou · 土楼','One door brings you into a courtyard ringed with wooden galleries. A little red ball comes rolling out.','Roll it back','Little feet patter along the gallery. The ball appears one floor higher.'],
    wuyi:['Mount Wuyi · 武夷山','Bamboo poles knock gently against the landing. Beyond the bend, a red cliff rises straight from the river.','Raft the Nine Bend River','The pole touches bottom. A kingfisher cuts across the bow.'],
    harvest:['The drying trays','All the persimmons are dark on top. The ones underneath are still golden.','Turn them over','One little orange sun after another.'],
    quilt:['The patchwork quilt','A square of blue cotton has a buttonhole in it.','Look on the other side','It’s a pocket! Inside is a dry, perfectly flat persimmon leaf.'],
    fold:['Squared paper · 折纸','Somebody drew a dotted line from corner to corner.','Fold a paper boat','You slip the little boat into your pocket. Try taking it to the Huangpu River in Shanghai.'],
    sill:['The hillside','From here the earth house looks like a soup bowl.','Open the shutters','Warm air and the scent of fruit come in together.'],
    stove:['The kettle · 水壶','A teapot, a sieve and three tiny cups wait in a row.','Pour oolong','The leaves unfold slowly. The last cup gets the very last drop.'],
    clock:['Customs House · 海关大楼','The long hand on the clock tower moves a little.','Look up','The face reads '],
    pudong:['Across to Pudong · 浦东','The river puts a second skyline at your feet.','Watch the lights','The first windows shine. A moment later, there are hundreds.'],
    boat:['Huangpu River · 黄浦江','A little wind blows upriver.','Take a river cruise','You look back at the clock tower until the numbers disappear.'],
    nanjing:['Nanjing Road · 南京路','Shop signs hang over the pavement like the pages of a book.','Walk after rain','A tram bell rings. Red and gold letters ripple in the puddles.'],
    gate:['The moon gate · 月洞门','One round doorway turns a whole garden into a painting.','Step through','On the other side, the same circle frames the teahouse.'],
    tea:['Huxinting Teahouse · 湖心亭','From the window you can see every turn of the bridge.','Pour a cup','The tea leaves stand on end in the bottom of your glass.'],
    bridge:['Nine-Turn Bridge · 九曲桥','A fish with one red spot follows you round the first turn.','Follow the fish','At the last corner you look down and find a whole school.'],
    buns:['Soup dumplings · 小笼包','A bamboo basket comes out in a cloud of steam.','Try one','One careful bite. The broth fills the spoon.']
  };
  function paper(a,x,y,s=1){
    a.f([[x-12*s,y],[x+12*s,y],[x+6*s,y+5*s],[x-6*s,y+5*s]],ivory);
    a.f([[x-6*s,y],[x,y-8*s],[x+6*s,y]],'#ffe1a2');
    a.f([[x,y],[x,y-8*s],[x+6*s,y]],'#d78657');
    a.line(x-5*s,y+1,x+5*s,y+1,wood);
  }
  function view(a,key,n,done,t){
    const {box,r,e,line,f}=a;
    skybox(a,t,82);
    if(key==='pudong'){
      a.d.save();a.d.translate(-76,0);a.d.scale(.68,.68);
      const dusk={...t,night:done||t.night};
      skybox(a,dusk,103);skyline(a,dusk);a.d.restore();lake(a,68,16,dusk.night);
      for(let i=0;i<20;i++)r(8*i,69+(i+n)%11,3,1,done?gold:ivory);
    }else if(key==='nanjing'){
      r(0,46,160,36,'#544861');
      for(let i=0;i<12;i++){
        const x=i*15,y=3+noise(i,2)%19,c=[red,'#287e7e','#954595','#a14c37'][i%4];
        box(x,y,15,56-y,c,ink,gold);
        for(let j=y+5;j<38;j+=7)r(x+4,j,7,4,ivory);
        if(done)r(x+noise(i,n>>2)%6,59,7,11+noise(i,n>>1)%10,c);
      }
      for(let i=0;i<5;i++)lantern(a,18+i*31,31+i%2*5,true);
      plaque(a,80,27,61,'南京路');
      if(done)for(let j=0;j<24;j++)r(noise(n>>1,j)%152,57+noise(j,8)%23,8,1,'#faef9e65');
    }else if(key==='tulou'||key==='sill'){
      hills(a,73);tulou(a,80,70);
      if(key==='tulou'&&done)e(81+48*Math.sin(n*.1),26+5*Math.cos(n*.1),4,4,red);
      if(key==='sill'&&!done)for(const x of [5,78,151])box(x,0,6,83,wood);
    }else if(key==='wuyi'){
      for(let i=0;i<5;i++){
        const x=16+i*35,y=21+noise(i,3)%13;
        e(x,y+21,22,34,'#924535');e(x-3,y+18,19,31,'#c8754a');
        for(let j=0;j<4;j++)r(x-11+j*7,y,3,12+noise(j,i)%17,'#d99457');
        bough(a,x,y-6);
      }
      lake(a,52,32,t.night,true);
      const x=done?((n*2+34)%218)-22:46;
      for(let i=0;i<4;i++)box(x-22,61+i*3,44,4,'#cc994d',wood,gold);
      line(x+5,47,x+17,72,bark,2);
      if(done)gulls(FarmArt.brush(a.d),87,16,n*.14);
    }else if(key==='boat'||key==='island'||key==='fold'||key==='clock'){
      for(let i=0;i<12;i++){
        const x=i*14,y=16+noise(i,0)%26;
        box(x,y,13,55-y,i%2?wood:jade);f([[x-2,y],[x+6,y-7],[x+16,y]],red);
        r(x+3,y+4,6,9,gold);
      }
      lake(a,50,32,t.night);
      if(key==='fold'){
        a.plank(0,0,160,84);
        if(done)paper(a,80,45,4);
        else{
          box(44,10,72,62,ivory);
          for(let i=0;i<9;i++){r(48+i*8,15,1,52,'#e7c993');r(48,14+i*6,64,1,'#e7c993');}
          for(let i=0;i<12;i++)r(47+i*6,14+i*5,3,1,wood);
        }
      }else if(key==='clock'){
        e(80,42,36,36,bark);e(80,42,33,33,ivory);
        for(let j=0;j<12;j++)r(79+29*Math.cos(j*Math.PI/6),41+29*Math.sin(j*Math.PI/6),2,2,bark);
        for(const [ang,z] of [[t.minutes*Math.PI/360,16],[t.minutes*Math.PI/30,25]])line(80,42,80+z*Math.sin(ang),42-z*Math.cos(ang),ink,2);
      }else{
        const x=done?(n+60)%214-27:75;
        if(done==='paper')paper(a,x,60+Math.sin(n*.2),2);
        else ferry(FarmArt.brush(a.d),x,65+Math.sin(n*.2),t.night);
      }
    }else if(['gate','temple','bridge'].includes(key)){
      for(let x=0;x<160;x+=17)bough(a,x,35);
      lake(a,38,44,t.night,true);pavilion(a,80,44,29,1,t.night);
      if(key==='gate'&&!done){
        for(let y=0;y<82;y++){
          const dx=Math.round(Math.sqrt(Math.max(0,38**2-(y-41)**2)));
          r(0,y,80-dx,1,'#efce91');r(80+dx,y,80-dx,1,'#efce91');
        }
      }else{
        for(let i=0;i<(done?7:1);i++){
          const s=n*.1+i;
          koi(FarmArt.brush(a.d),80+Math.sin(s)*59,49+i*4+Math.cos(s*2)*2,Math.cos(s));
        }
        e(86,60,18,5,jade);e(86,59,16,4,lime);
        if(!done)e(86+Math.sin(n*.1)*8,58,2,2,ivory);
      }
    }else{
      a.plank(0,0,160,84);
      if(key==='quilt'){
        a.rug(10,8,140,66);box(67,22,26,34,jade);r(69,28,22,2,gold);
        if(done){e(84,24,6,11,'#c37132');line(83,16,83,31,wood);}
      }else{
        e(80,48,52,27,bark);e(80,43,52,26,gold);e(80,43,49,23,wood);
        const tea=key==='stove'||key==='tea';
        if(tea){
          for(let i=0;i<3;i++){
            const x=55+i*25;
            e(x,43,10,12,ivory);e(x,37,11,7,sky);e(x,37,8,5,done?'#cb6021':ivory);
          }
        }else if(key==='noodles'){
          e(80,42,31,19,ivory);e(80,38,28,15,done?red:orange);
          for(let j=0;j<7;j++)line(63,30+j*3,92,29+j*3,gold);
          line(77,38,115,10,bark,2);line(81,43,123,13,bark,2);
        }else for(let i=0;i<9;i++){
          const x=56+i%3*23,y=29+Math.floor(i/3)*12;
          if(done&&key==='buns'&&i===4)continue;
          e(x,y,9,7,key==='harvest'?done?orange:red:ivory);
          e(x,y-4,3,2,key==='harvest'?jade:gold);
        }
        if(key!=='harvest')steam(FarmArt.brush(a.d),75,25,n*.1);
      }
    }
  }
  function use(o,t,done=false){
    const [title,intro,label,result]=attractions[o.id],canLaunch=o.id==='boat'&&get('paperBoat',false);
    const line=done==='paper'?'The paper boat from Fujian glides across the reflection of the city.':done?
      result+(o.id==='clock'?t.label+'.':o.id==='harvest'?' Thank you!':''):intro;
    const root=show(title,canvas(160,82,title)+text(line),[
      !done&&canLaunch&&['Launch your paper boat',()=>{set('paperBoat',false);use(o,t,'paper');},'launch'],
      !done&&[label,()=>{if(o.id==='fold')set('paperBoat',true);use(o,t,true);},'try'],
      done&&['Look again',()=>use(o,t),'again'],leave]);
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    animate(root,(_,n,d)=>view(FarmPlacesArt.kit(d.canvas),o.id,still?12:n,done,t),still?0:115);
  }
  return {has,make,locals,meet,use};
})();
