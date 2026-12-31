/* The lab at the edge of campus. Only the water, the leaves and a few
   lights are redrawn each frame. Furniture and its footprints share anchors. */
'use strict';
window.FarmCepMap=(()=>{
  const ink='#322739',brown='#713833',oak='#a55736',warm='#d88046',honey='#f1ae58',gold='#ffd371',
    cream='#ffeabb',paper='#fff8dc',pink='#ff8a9a',red='#b74342',stone='#a6b9b0',silver='#dde5d5',
    pine='#1d5852',teal='#307b75',mint='#69b790',leaf='#529443',lime='#9aca51',sky='#75cbdf',
    navy='#262e49',slate='#485576',blue='#3786ad',aqua='#b7f0e6',plum='#854769';
  const fixed=(x,y,face='down')=>({x,y,face,fixed:true});
  const walk=(x,y,u,v)=>({x,y,path:[{x,y},{x:u,y:v}]});
  function make(id){
    const lab=id==='cep-room',w=444,h=lab?316:296;
    const canvas=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const a=FarmPlacesArt.kit(canvas),targets=[],blocks=[];
    const block=(key,x,y,w,h)=>blocks.push({key,x,y,w,h});
    function look(id,label,x,y,w,h,depth=12){
      const left=Math.round(x-w/2);
      if(depth)block(id,left,y-depth,w,depth);
      targets.push({kind:'look',id,label,x,y:y+6,hitbox:{x:left,y:y-h,w,h:h+2},cep:true});
    }
    const cx=lab?222:157;
    const spawn={x:cx,y:h-45};
    targets.push({kind:'portal',id:'exit',label:lab?'Outside the CEP':'Santa Barbara · by the sea',
      to:lab?'cep-court':'santabarbara',dir:'down',x:cx,y:h-18,arrival:spawn,
      hitbox:{x:cx-24,y:h-34,w:48,h:33}});
    if(!lab){
      targets.push({kind:'portal',id:'iv-street',label:'Isla Vista',to:'iv-street',dir:'left',
        x:26,y:227,arrival:{x:43,y:228},hitbox:{x:5,y:200,w:47,h:35}});
    }
    const room=lab?laboratory(a,look,block):court(a,look,block);
    if(!lab){
      a.box(23,215,4,12,oak,brown);a.box(7,203,37,15,pine,ink,gold);
      a.text(25,207,'< IV',cream);
    }
    const bounds={x:9,y:lab?60:128,w:w-18,h:h-(lab?69:137)};
    return {name:lab?'Center for Evolutionary Psychology':'CEP · The garden',w,h,targets,blocks,bounds,
      spawn,spots:{},seats:room.seats,
      paint(d,p,clock){
        d.drawImage(canvas,0,0);
        room.detail(p,clock);
      },
      accessories(d,actor,clock){window.FarmCEPPeople?.accessories(d,actor,clock);}
    };
  }

  function papers(a,x,y,n=0){
    const {r}=a;
    r(x+1,y+2,11,8,brown);r(x-1,y+1,11,8,silver);r(x,y,11,8,paper);
    r(x+1,y+1,7,1,n%2?teal:red);
    for(let i=0;i<2;i++)r(x+1,y+3+i*2,(n+i)%2?8:5,1,stone);
    if(n%3===0)r(x+7,y+5,4,3,gold);
  }
  function mug(a,x,y,c){
    const {e,r}=a;
    e(x,y+1,4,1,brown);r(x-3,y-5,6,6,ink);r(x+3,y-4,2,3,cream);
    r(x-2,y-4,4,5,c);r(x-2,y-4,1,4,paper);r(x-2,y-5,4,1,brown);
  }
  function chair(a,x,y,front){
    const {r,e,box}=a;
    e(x,y+2,10,3,'#27374f87');
    for(const n of [-6,5]){r(x+n,y-7,2,9,navy);r(x+n,y-6,1,6,steelBlue);}
    if(!front)box(x-8,y-22,17,13,teal,ink,mint);
    box(x-9,y-10,19,9,pine,ink,teal);
    r(x-7,y-8,15,4,'#4a9790');
    if(front){box(x-8,y-15,17,12,pine,ink,mint);r(x-6,y-12,13,6,teal);}
    for(const u of [-10,9])r(x+u,y-11,2,7,navy);
  }
  function bookcase(a,x,y,w){
    const {r,box}=a;
    box(x,y-52,w,53,oak,ink,honey);
    for(let row=0;row<3;row++){
      const base=y-4-row*15;
      r(x+3,base-13,w-6,13,brown);r(x+2,base,w-4,1,honey);
      for(let j=4;j<w-5;j+=4){
        const v=FarmArt.noise(j,row,x),h=7+v%6;
        r(x+j,base-h,3,h,[blue,red,mint,cream,gold,plum][v%6]);r(x+j,base-h+2,3,1,'#fff3ce9f');
        if(v%4===1)r(x+j,base-2,3,1,brown);
      }
    }
  }
  function files(a,x,y,count){
    const {box,r}=a;
    for(let i=0;i<count;i++,x+=21){
      box(x,y-48,22,49,slate,ink,silver);
      for(let j=1;j<=3;j++){
        const v=y-j*15;
        box(x+2,v,18,14,i%2?'#719395':'#91a79b',navy,stone);
        r(x+7,v+3,8,3,cream);r(x+8,v+4,5,1,oak);
        r(x+6,v+8,10,2,navy);r(x+7,v+8,8,1,silver);
      }
      if(i%2===0)papers(a,x+6,y-56,i);
    }
  }
  function desk(a,x,y,index){
    const {r,box,e,text}=a;
    const personal=index===0,w=personal?62:48,left=x-w/2;
    r(left-1,y-6,w+2,8,'#122c4160');
    box(left+2,y-20,w-4,21,oak,ink,warm);
    r(left+5,y-12,w-10,11,brown);r(left+5,y-8,12,1,oak);
    box(left,y-28,w,18,warm,brown,honey);
    r(left+1,y-14,w-2,2,honey);
    for(const n of [6,12,20])r(left+n,y-23,8,1,oak);
    const u=personal?x-8:x;
    box(u-15,y-22,14,3,slate,ink);r(u-11,y-26,6,5,ink);
    box(u-19,y-44,26,21,slate,ink,stone);
    box(u-17,y-42,22,15,index%3===0?blue:teal,navy);
    r(u-16,y-30,20,2,sky);
    const color=[silver,paper,gold,aqua][index%4];
    r(u-14,y-40,13,9,color);r(u-14,y-40,13,2,index%2?slate:plum);
    for(let i=0;i<3;i++)r(u-13,y-37+i*2,4+(index+i)%7,1,blue);
    for(let i=0;i<3;i++)r(u+1,y-40+3*i,2,2,i===1?gold:aqua);
    r(u-17,y-26,22,2,navy);r(u+3,y-25,2,1,lime);
    box(u+9,y-43,11,24,navy,ink,slate);
    r(u+11,y-40,7,2,ink);r(u+11,y-36,7,1,steelBlue);
    e(u+14,y-31,2,2,stone);r(u+13,y-32,3,3,navy);
    for(let i=0;i<3;i++)r(u+11,y-26+2*i,7,1,slate);
    box(u-18,y-20,22,6,stone,ink);
    for(let i=0;i<9;i++)for(let j=0;j<2;j++)r(u-16+2*i,y-19+2*j,1,1,paper);
    e(u+8,y-17,2,2,navy);r(u+8,y-18,1,2,silver);
    if(personal){
      papers(a,x+15,y-22,1);mug(a,x+19,y-26,red);
      for(let i=0;i<5;i++){r(x+22+i,y-39-(i%3)*2,1,9,pine);e(x+22+i,y-39-(i%3)*2,2,2,i%2?pink:plum);}
      r(x+21,y-35,7,7,sky);r(x+22,y-34,2,5,aqua);
      box(x-14,y-12,28,9,pine,ink,gold);text(x,y-10,'BAGEL',cream);
    }else{
      if(index%3===2)r(u-21,y-31,5,5,gold);
      box(x-10,y-11,21,8,navy,ink);text(x,y-10,'DELL',silver);
    }
  }
  const steelBlue='#8da6ba';
  function laboratory(a,look,block){
    const {r,e,box,line,text}=a;
    r(0,0,444,316,ink);r(4,5,436,307,'#53737b');
    for(let j=0;j<16;j++)for(let i=0;i<24;i++){
      const x=6+i*18,y=54+j*17;
      r(x,y,17,16,(i+j)%2?'#557984':'#5b8188');
      for(let k=0;k<4;k++)r(x+2+3*k,y+1+FarmArt.noise(i,j,k)%13,2,1,'#ffffff13');
    }
    r(4,5,436,52,'#e8bb7e');r(4,7,436,39,'#f9d697');r(4,47,436,5,brown);
    for(const x of [37,116,250,329]){
      box(x,10,76,35,sky,brown,paper);r(x+2,31,72,12,blue);
      r(x+5,35,48,1,aqua);r(x+16,39,56,1,sky);
      for(const k of [8,15,18])r(x+k,15+k%3,10,3,paper);
      for(const n of [1,25,50,73])r(x+n,11,2,34,cream);
      r(x+1,18,73,2,cream);r(x-2,44,80,3,oak);r(x-2,44,80,1,gold);
    }
    box(195,8,53,34,pine,brown,cream);
    text(221,15,'CEP',cream,2);text(221,30,String(FarmCep.year()),gold);
    for(const x of [7,416]){files(a,x,79,1);block('drawers-'+x,x,60,22,19);}
    let pc=0;
    function computer(x,y){
      desk(a,x,y,++pc);
      look('computer-'+pc,'Dell desktop '+pc,x,y,47,45,24);
    }
    for(const x of [54,108,162,282,336,390])computer(x,86);
    for(const x of [34,410])for(const y of [145,201,257])computer(x,y);
    desk(a,222,86,0);look('desk','Bagel’s desk',222,86,61,47,24);
    files(a,15,297,4);look('files','Filing cabinets',57,297,85,57,15);
    bookcase(a,340,297,89);look('books','The bookshelves',384,297,89,53,15);
    // Six chairs on each long side and three on the ends.
    const places=[135,170,205,240,275,310];
    for(const x of places)chair(a,x,150,false);
    chair(a,106,173,false);chair(a,106,204,false);chair(a,338,187,false);
    e(222,208,108,16,'#18243750');
    for(const x of [124,200,240,313])box(x,181,8,40,oak,ink,warm);
    box(116,154,212,60,oak,ink,honey);
    box(116,151,212,58,warm,brown,honey);
    box(120,155,204,50,'#db9053',oak,honey);
    for(let i=0;i<95;i++){
      const x=124+FarmArt.noise(i,0)%169,y=157+FarmArt.noise(i,1)%46;
      r(x,y,3+i%19,1,i%2?'#f3b066':'#ce7f42');
    }
    for(const x of [168,222,276])line(x,156,x,203,oak);
    for(const x of places){
      papers(a,x-6,160,x);papers(a,x-5,192,x+1);
      mug(a,x+8,165,x%2?cream:teal);mug(a,x-9,198,x%2?blue:gold);
      chair(a,x,232,true);
    }
    box(190,173,65,15,pine,brown,mint);text(222,178,'LAB MEETING',cream);
    for(const x of [139,296]){
      box(x,177,18,5,oak,ink,honey);r(x+2,175,14,4,paper);
      r(x+5,175,5,1,slate);r(x+11,177,3,1,red);
    }
    look('table','The meeting table',222,214,212,63,63);
    box(194,282,56,29,pine,ink,mint);text(222,291,'COURT',cream);
    for(let i=0;i<4;i++)r(218+i,300+i,8-2*i,1,honey);
    const seats=[fixed(135,149),fixed(170,149),walk(368,111,368,264),fixed(240,108),
      ...places.slice(2).map(x=>fixed(x,143)),...[135,170,275,310].map(x=>fixed(x,228,'up'))];
    return {seats,detail(p,t){
      if(Math.floor(t*2)%2)p.rect(285,61,2,1,gold);
      p.rect(238,68,3,1,Math.floor(t)%2?pink:plum);
    }};
  }

  function palm(a,x,y,h){
    const {e,f,r,line}=a;
    e(x,y,19,4,'#214c5150');
    f([[x-5,y],[x-2,y-h],[x+2,y-h],[x+5,y]],brown);
    for(let j=4;j<h;j+=5)r(x-2,y-j,j>h-15?3:5,3,j%2?oak:warm);
    const top=y-h;
    for(const [dx,dy] of [[-29,18],[30,14],[-26,-7],[24,-5],[-11,-17],[6,-20],[-9,25],[15,20]]){
      const mx=x+dx*.55,my=top-14+dy*.25;
      f([[x,top],[mx,my],[x+dx,top+dy],[mx,my+8]],pine);
      f([[x,top],[mx,my],[x+dx,top+dy],[mx,my+4]],dx>0?leaf:teal);
      line(x,top,mx,my,dx>0?lime:mint);
      for(let i=1;i<5;i++){
        const u=mx+(x+dx-mx)*i/5,v=my+(top+dy-my)*i/5;
        line(u,v,u-2,v+6-i,dx>0?leaf:pine);
      }
    }
    for(const k of [-4,1,5]){e(x+k,top+4+k%3,4,5,brown);e(x+k+1,top+3+k%3,2,3,oak);}
  }
  function bloom(p,x,y,c){
    const {ellipse:e,rect:r}=p;
    r(x,y+1,1,6,pine);r(x-2,y+4,2,2,leaf);r(x+1,y+3,2,2,lime);
    for(const [u,v] of [[0,-2],[0,2],[2,0],[-2,0]])e(x+u,y+v,1,1,c);
    r(x-1,y-1,2,2,gold);
  }
  function court(a,look,block){
    const {d,r,e,box,line,f,text}=a,p=FarmArt.brush(d),locked=FarmCep.locked(),grave=FarmCep.memorial();
    a.fade(0,88,['#75c5e8','#8bd8ee','#adecfa','#cff6f9','#fee4b0']);
    e(332,28,19,19,'#ffffef50');e(332,28,13,13,paper);
    for(let j=0;j<8;j++){
      const x=j*67,y=15+FarmArt.noise(j,1)%32;
      e(x,y,22,4,paper);e(x+12,y-3,9,4,paper);e(x+22,y,17,2,cream);
    }
    f([[0,63],[57,44],[116,47],[175,59],[220,35],[298,58],[330,71],[406,62],[444,47],[444,91],[0,91]],'#88afbd');
    r(0,71,444,50,blue);r(0,76,444,14,'#4bb4c9');r(0,90,444,31,'#6ecfc6');
    for(let j=0;j<35;j++){
      const x=FarmArt.noise(j,8)%444,y=72+FarmArt.noise(j,7)%38;
      r(x,y,3+j%14,1,j%3?aqua:paper);
    }
    f([[312,85],[319,73],[319,85]],paper);r(312,86,12,2,brown);
    r(0,113,444,183,'#78b954');r(0,109,444,8,lime);
    for(let j=0;j<360;j++){
      const x=FarmArt.noise(j,2)%444,y=117+FarmArt.noise(j,3)%179;
      r(x,y,4+j%7,2,j%2?'#8cc457':'#68a94c');r(x+1,y-1,3,1,'#a4d95e');
    }
    // Sandstone path between the building and the quiet end of the garden.
    f([[132,132],[182,132],[192,202],[377,199],[377,162],[401,161],[401,223],[187,234],[194,296],[118,296]],warm);
    f([[135,132],[179,132],[189,205],[380,202],[380,164],[398,164],[398,220],[184,231],[190,296],[122,296]],'#ebbf7c');
    for(let j=0;j<11;j++){
      const x=178+j*19,y=216-Math.floor(j/3);
      r(x,y,13,1,honey);r(x+3,y-4,5,1,cream);
    }
    for(let j=0;j<9;j++){
      const y=151+16*j;
      r(137-j,y,39+2*j,1,j%2?cream:honey);r(148+j,y+7,4,1,gold);
    }
    for(const [x,y,h] of [[26,150,96],[278,146,98],[428,146,88]]){
      if(window.FarmMaterials?.prop('tree',x,y,{w:18,h:h+20,label:'Palm'})!==false)palm(a,x,y,h);
    }
    const terracotta='#da6943',stucco='#ffe3ae';
    r(44,57,224,93,brown);r(47,58,218,88,stucco);r(48,132,216,14,'#c67d54');
    r(52,65,209,4,'#db965d');
    for(const [x,w] of [[56,47],[115,84],[211,44]]){
      e(x+w/2,98,Math.floor(w/2),27,'#cb8555');
      e(x+w/2,98,Math.floor(w/2)-3,24,cream);r(x,99,w,37,cream);
      box(x+5,93,w-10,45,teal,brown,honey);r(x+7,97,w-14,15,blue);
      r(x+7,97,w-14,8,sky);
      for(let n=x+10;n<x+w-6;n+=13)r(n,97,2,38,cream);
      for(const y of [110,122])r(x+6,y,w-12,2,cream);
      box(x+1,136,w-2,5,oak,brown,honey);
    }
    for(const x of [46,104,200,256]){
      box(x,66,10,80,cream,oak,paper);r(x+7,68,2,75,'#e8b770');
      box(x-3,69,16,8,stucco,brown,gold);box(x-2,134,14,12,oak,brown,cream);
    }
    f([[28,64],[56,32],[254,32],[285,64]],brown);
    f([[33,61],[58,33],[252,33],[280,61]],terracotta);
    for(let j=0;j<4;j++)for(let i=0;i<20+j*2;i++){
      const x=57-j*5+i*10,y=35+j*7;
      r(x,y,9,6,j%2?red:terracotta);r(x,y,2,5,warm);r(x+1,y,5,1,honey);r(x+6,y+5,4,1,brown);
    }
    box(53,30,204,5,red,brown,honey);r(32,62,249,3,brown);
    box(84,50,146,26,pine,ink,honey);box(86,52,142,22,teal,gold);
    text(157,56,'CENTER FOR',cream);text(157,65,'EVOLUTIONARY PSYCHOLOGY',paper);
    box(130,80,54,68,oak,brown,cream);box(134,84,46,63,pine,ink,gold);
    box(137,87,40,9,navy,ink);text(157,89,String(FarmCep.year()),cream);
    for(const x of [138,158]){
      box(x,99,18,29,locked?slate:teal,ink,sky);
      r(x+2,102,3,23,locked?steelBlue:mint);r(x+2,113,14,1,cream);
      box(x,131,18,12,teal,ink,mint);
    }
    r(156,98,2,47,ink);r(151,121,3,3,gold);r(160,121,3,3,gold);
    if(locked){
      for(let j=0;j<6;j++)box(139+j*6,119+j%2,8,4,slate,ink,silver);
      box(153,115,8,10,teal,cream);box(150,120,14,10,honey,ink,gold);r(156,123,2,4,brown);
    }else{
      r(156,100,8,46,navy);r(163,102,1,42,gold);
      f([[154,145],[165,145],[181,158],[139,158]],'#f7cf88');
    }
    for(let j=0;j<3;j++)box(126-j*3,147+j*4,62+j*6,5,'#d59a65',brown,cream);
    block('cep',43,128,226,20);
    look('door',locked?'The locked CEP door':'Center for Evolutionary Psychology',157,157,76,78,0);
    for(const x of [62,244])for(let j=0;j<26;j++){
      const u=x+FarmArt.noise(x,j)%31-15,v=71+FarmArt.noise(j,x)%19;
      e(u,v,5,4,pine);e(u+1,v-1,4,3,j%3?plum:leaf);r(u-2,v-1,3,2,j%3?pink:lime);
    }
    // A low announcement board, legible from the walk.
    for(const x of [47,91])box(x,164,5,33,oak,brown,honey);
    box(41,159,61,30,warm,brown,honey);box(44,162,55,23,pine,ink);
    text(71,165,'CEP',cream);text(71,176,'MEETINGS',gold);
    look('notice','The meeting notice',71,196,61,39,8);
    for(let j=0;j<4;j++){
      const x=311+j*33;
      e(x,140,20,10,pine);e(x-3,136,18,8,leaf);e(x+1,133,12,5,lime);
    }
    for(const x of [297,411]){e(x,120,11,34,pine);e(x-3,112,7,29,teal);r(x-2,145,5,13,brown);}
    if(grave&&window.FarmMaterials?.prop('granite',356,181,{key:'john-grave',block:'grave',w:69,h:60,label:'Headstone'})!==false){
      e(356,179,40,7,'#3b815f');e(356,142,29,20,slate);e(355,142,26,18,stone);
      box(327,142,59,35,stone,slate,silver);r(328,140,55,6,stone);r(330,144,51,27,silver);
      text(356,133,'JOHN',navy);text(356,151,'NOV 10 2023',navy);
      r(346,162,20,1,stone);r(354,161,4,3,teal);
      box(322,174,69,7,stone,slate,silver);
      look('grave','John’s stone',356,181,69,60,15);
    }else{
      for(let j=0;j<21;j++)bloom(p,330+FarmArt.noise(j,3)%53,150+FarmArt.noise(j,4)%26,j%2?paper:pink);
      if(grave)look('grave','Flowers for John',356,181,69,34,0);
    }
    box(209,169,70,22,oak,brown,honey);r(211,172,66,14,brown);
    for(let j=0;j<26;j++)bloom(p,214+FarmArt.noise(j,5)%61,162+FarmArt.noise(j,6)%18,[red,cream,pink,plum][j%4]);
    look('flowers','The cutting bed',244,190,70,33,16);
    // A small wayfinder is visible from the door on a portrait phone.
    box(211,205,44,13,pine,brown,cream);text(229,209,'GARDEN',paper);
    for(let i=0;i<4;i++)r(246+i,208+i,1,7-i*2,gold);
    for(const [x,y] of [[31,269],[50,259],[81,270],[274,274],[290,268],[416,265]]){
      e(x,y,24,11,pine);e(x-2,y-4,22,10,leaf);e(x-6,y-8,14,5,lime);
      for(let i=0;i<4;i++)bloom(p,x-11+i*7,y-9+i%2*5,i%2?cream:pink);
    }
    box(126,268,62,19,pine,ink,cream);text(157,273,'BY THE SEA',cream);
    for(let i=0;i<4;i++)r(153+i,281+i,8-2*i,1,gold);
    const seats=[fixed(108,193),fixed(202,196),walk(211,225,335,225),fixed(298,203),walk(45,238,114,238)];
    return {seats,detail(p,t){
      const phase=Math.floor(t*3);
      for(let i=0;i<6;i++)p.rect(304+(i*37+phase)%110,78+i*5,7+i,1,i%2?aqua:cream);
      if(grave){
        const count=Math.min(9,FarmCep.flowers());
        for(let j=0;j<count;j++)bloom(p,337+j*5,171-j%3*2,[paper,pink,gold][j%3]);
      }
    }};
  }
  return {make};
})();
