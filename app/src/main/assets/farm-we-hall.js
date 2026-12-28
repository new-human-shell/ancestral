/* The Church of We. One long room, three noisy tables. Everything on a
   child's workbench can be tried from either side of the conversation. */
'use strict';
window.FarmWeHall=(()=>{
  const W=648,H=286,C=W/2,ink='#362337',dark='#241d31',bark='#68353a',clay='#b95438',oak='#ad6038';
  const honey='#ec9e45',gold='#ffcf60',paper='#fff0bf',milk='#fffbe2',teal='#276568',lapis='#243c58',mint='#7be6bf',sky='#67bccc';
  const dyes=['#ff8052','#61d4d1','#ffda5a','#a48ad8','#99c853'];
  const titles={genesis:'We · The Nameless · Genesis',samuel:'We · The Nameless · Samuel',math:'Burn Math Class',sudocode:'Sudocode'};
  const profiles={
    church:['#b05c39','#dd8f48','#fdc76d','#1b5662','#4eafb2','Front steps'],
    sewer:['#385264','#628486','#84b8a1','#99402f','#f19549','Manhole'],
    cellar:['#755154','#a57056','#dba877','#324964','#5d9cba','Stone stairs'],
    attic:['#904433','#bf7343','#eba961','#4c3766','#b26181','Trapdoor'],
    shed:['#6b5142','#aa8054','#d2a456','#325437','#92b554','Garden door']
  };
  // A new set of neighbors through every door. The first pair make the
  // gliders. Then come the reader, tea maker, tilers and computer club.
  const chapters={
    austin:['June Leo Bea Sid Dani Max Pearl Gus Tessa Kay Ari','“We promised the tax lady a church. She stayed for two hours and made a bird that could turn left.”'],
    wilmington:['Piper Lee Opal Dean Alma Jack Polly Ben Milly Gwen Asa','“We tried folding the map of the river. The first plane went straight into the Cape Fear.”'],
    edmonton:['Ivy Mats Mae Fred Liv Cal Dawn Paul Kira Lyn Bo','“Leave your boots by the hot pipe. It’s the only thing down here with a steady job.”'],
    santabarbara:['Paz Nico Alba Jaime Pilar Cruz Sol Hugo Frida Anya Tito','“We can tell when the train goes past. All the hanging planets wobble at once.”'],
    escondido:['Rosa Juan Eva Omar Flor Luis Luz Andrés Paloma Kim Diego','“We gave up hiding the key under a lemon. Someone kept taking the lemon.”'],
    boone:['Tess Kit Fern Al Bonnie Ben Hazel Glen Beth Delia Mo','“That low beam has thirty years of pencil marks. See the one that says Dad?”'],
    charlotte:['Josie Will Ruth Buck Anna Clay Elsie Ed June Ella Tom','“We were supposed to give the shed back in April. The owner brought a fiddle instead.”'],
    losangeles:['Nell Sam Joy Rob Ava Moe Lily Yves Dot Marla Luis','“My pigeon has a stunt double. Yours might want one too.”'],
    seattle:['Ada Finn Jo Walt Ruby Dan Lee Gus Eva Thuy Keo','“That pattering is the rain on the grate. We recorded it so the kids could make drum loops.”'],
    waterloo:['Mira Jay Shreya Ali Rae Saul Beth Don Nyla Lin Joe','“A goose has appointed itself head of admissions. I think you’ll find the side door easier.”'],
    newyork:['Inez Ty Lyla Theo Nia Lou Hattie Rudy Ida Leigh Kai','“The train goes right over our heads. We used to pause the lesson. Now we count cars.”'],
    london:['Elsie George Flo Ed Poppy Reggie Mo Bill Kat Lily Ash','“We submitted a plan for an upstairs. Apparently we are already underneath somebody else’s upstairs.”'],
    paris:['Lou Rémi Inès Jean Rose Hugo Agnès Luc Jeanne Anne Eli','“The pigeons outside have started copying our designs. Fair play. We did start it.”'],
    hyderabad:['Geetha Ravi Anu Manu Kavya Tej Vani Ram Nitya Indu Dev','“రా, come sit. The kettle whistles every time someone finishes a row of code. Or when the tea boils.”'],
    changchun:['Yan Bo Wen Hai Xin An Fang Jun Yun Ling Rui','“One night a tram bell rang through the wall. Now the little ones use it to start the races.”'],
    shanghai:['Hui Hao Fei Lin Yi Yu Lan Zhe Yue Qin Nan','“We weighed a page before and after folding it. One of the children insisted we weigh the air too.”'],
    fujian:['Min Jian Ying Bao Xiu Ming Xue Bin Shi Fen Kang','“We tried flying the birds outside. The breeze from the water took three of them. We got one back in a fishing net.”'],
    yunnan:['Hua Shan Li Dong Ning Sen Jin Wei Ping Xiao Tao','“From the road this looks like the tiniest room in town. Even the roof seems surprised.”'],
    beijing:['Meiwen Peng Xia Yang Jingyi Feng Hong Cheng Hui Qiu Qi','“The littlest one found this place by following the sound of scissors.”']
  };
  function work(){
    const saved=FarmLife.get('weWorkshop',{})||{};
    return {wing:[1,2,3].includes(saved.wing)?saved.wing:0,square:[2,3,4,5].includes(saved.square)?saved.square:0,
      song:!!saved.song,stamp:!!saved.stamp};
  }
  function keep(values){
    const next={...work(),...values};
    FarmLife.set('weWorkshop',next);
    if(next.wing&&next.square===5&&next.song)
      FarmLife.event('we-flock','A paper bird of my own flew under the rafters of the Church of We.');
  }
  const fixed=(x,y,face)=>({x,y,face,fixed:true});
  function loop(...points){
    const path=points.map(([x,y])=>({x,y}));
    return {...path[0],path};
  }
  function make(city,t,door){
    const {area,style}=door,colors=profiles[style]||profiles.church;
    const name=FarmTowns.all.find(x=>x.id===city)?.name||city;
    const canvas=Object.assign(document.createElement('canvas'),{width:W,height:H});
    const a=FarmPlacesArt.kit(canvas);
    hall(a,t,style,colors);
    const spawn={x:C,y:216},targets=[{kind:'portal',id:'exit',label:colors[5],to:area,dir:'down',x:C,y:263,
      hitbox:{x:C-26,y:245,w:52,h:41},arrival:spawn}];
    const blocks=[];
    function station(id,label,x,y,w,h){
      targets.push({kind:'look',weHall:true,city,id,label,x,y,hitbox:{x:x-w/2,y:y-h,w,h}});
    }
    for(const [id,x] of [['math',108],['genesis',C],['samuel',394],['sudocode',540]])
      station(id,titles[id],x,122,id==='samuel'?40:66,id==='samuel'?44:70);
    station('leaf','A loose page',254,122,44,54);
    station('glider','Fold a bird',265,222,52,47);
    station('square','Lay a mosaic',82,222,54,47);
    station('song','The bird terminal',535,222,38,55);
    station('desk-copy','Sudocode · desk copy',564,222,20,38);
    station('press','A tray of clay stamps',388,222,44,45);
    station('orbit','The turning planets',169,221,46,59);
    station('kettle','Share the tea',613,220,42,43);
    for(const [x,w] of [[82,48],[169,38],[265,48],[388,37],[543,56],[613,32]])
      blocks.push({key:'bench',x:x-w/2,y:198,w,h:21});
    for(const x of [216,432])blocks.push({key:'pillar',x:x-10,y:108,w:20,h:31});
    const seats=[
      fixed(235,205,'right'),fixed(292,206,'left'),fixed(362,206,'right'),
      loop([375,149],[347,164],[282,144],[252,162],[310,170]),
      fixed(53,204,'right'),fixed(112,205,'left'),loop([145,146],[85,161],[41,139],[66,151]),
      fixed(577,203,'left'),fixed(510,204,'right'),loop([586,146],[508,166],[475,139]),
      loop([14,241],[105,247],[195,235],[125,237])
    ];
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {name:'Church of We · '+name,w:W,h:H,spots:{},seats,targets,blocks,spawn,bounds:{x:10,y:120,w:W-20,h:147},
      accessories(d,actor,clock){if(actor.person.weHall)hands(FarmArt.brush(d),actor,still?0:clock);},
      paint(d,p,n){
        d.drawImage(canvas,0,0);
        alive(p,still?0:n);
      }};
  }
  function locals(city,t,local){
    const names=(chapters[city]||chapters.austin)[0].split(' ');
    const ages=[17,5,11,68,16,7,74,62,9,15,6];
    return names.map((name,i)=>{
      const sex=[1,3,5,7,10].includes(i)?'Male':'Female';
      const asian=['changchun','shanghai','beijing','yunnan','fujian'].includes(city);
      const extra={shirtColor:[teal,'#f09639','#c34c51','#599a93','#85518a','#458b49','#ab4270','#3b6585','#ffb445','#cf5147','#3878a7'][i],
        glasses:[3,6,8].includes(i)?2:0,hat:0};
      if(asian||city==='hyderabad'){
        extra.skin=(city==='hyderabad'?['#ac6446','#c9865a','#965637']:['#df9f76','#efb989','#f2bc96'])[i%3];
        extra.hairColor=ages[i]>60?'#b8aaa7':'#30202a';
      }
      return {...local('we-'+city+'-'+i,name,ages[i],sex,(i*5+name.length)%16,extra),weHall:true,seat:i,city};
    });
  }
  function hands(p,actor,n){
    const i=actor.person.seat,x=Math.round(actor.x),y=Math.round(actor.y)-(actor.child?9:12);
    const dir=actor.face==='left'?-1:1,u=x+dir*6,v=y+Math.round(1.2*Math.sin(n*3+i));
    // A question crosses the table, then the older student has an idea.
    if(n&&[0,1,4,5,7,8].includes(i)){
      const offset=i===1||i===5||i===7?0:1.7;
      const beat=(n+(i<4?0:i<7?1:2)*3)%11-offset;
      if(beat>0&&beat<1.5){
        const bx=x+dir*3,by=y-23-Math.round(Math.sin(beat*2));
        p.rect(bx-4,by-5,9,11,ink);p.rect(bx-5,by-4,11,9,ink);
        p.rect(bx-3,by-4,7,9,paper);p.rect(bx-4,by-3,9,7,paper);
        p.rect(bx-1,by+2,2,2,clay);
        if(!offset){
          p.rect(bx-2,by-3,4,1,ink);p.rect(bx+1,by-2,1,2,ink);
          p.rect(bx-1,by,3,1,ink);
        }else p.rect(bx-1,by-3,2,4,teal);
      }
    }
    if(i===1||i===10)return bird(p,u,v,i===10?mint:paper,1);
    if(i===2||i===9){p.rect(u-4,v-2,9,6,clay);p.rect(u-3,v-2,7,5,paper);p.rect(u,v-2,1,5,honey);return;}
    if(i===3||i===7){
      p.rect(u-4,v,9,4,bark);p.rect(u-4,v,9,1,mint);p.rect(u-2,v-5,1,3,'#fff5cdba');
    }else{
      const c=dyes[i%5];
      p.rect(u-2,v-2,5,5,ink);p.rect(u-1,v-1,3,3,c);p.rect(u-1,v-1,2,1,paper);
    }
  }
  function bird(p,x,y,color,s=1){
    const f=(pts,c)=>p.poly(pts.map(([u,v])=>[x+s*u,y+s*v]),c);
    f([[-7,-2],[8,0],[-1,4]],ink);f([[-7,-3],[8,0],[-3,1]],color);
    f([[-4,3],[0,-1],[8,0]],milk);f([[-3,1],[-1,4],[1,0]],honey);
  }
  // Lamps and paper birds sit over baked stonework, so even a room full of
  // tiny moving things needs only one copy of the scenery.
  function hall(a,t,style,colors){
    const {r,e,f,line,box,text}=a,p=FarmArt.brush(a.d),[base,face,lit,trim,tile]=colors;
    const piped=style==='cellar'||style==='sewer',timber=style==='attic'||style==='shed';
    const night=t.night||style==='sewer';
    // Quartered planks. Stagger the seams and paint an occasional dark knot.
    r(0,0,W,H,ink);
    const grain=['#ca7e4b','#db9359','#c87946','#db8b50','#ce844d'];
    for(let y=103;y<H-6;y+=9)for(let x=-(y%5)*10;x<W;x+=46){
      const k=FarmArt.noise(x,y);
      r(x,y,46,9,'#9a523c');r(x,y,45,8,grain[k%5]);r(x,y,45,1,'#f5ae69');
      r(x+3+k%13,y+5,7+k%14,1,'#a7613a6b');r(x+24+k%8,y+2,6+k%6,1,'#ffe09562');
      if(k%4===0){r(x+5,y+4,5,1,'#995438');r(x+6,y+3,3,3,'#995438');r(x+7,y+4,1,1,honey);}
    }
    for(const [w,k] of [[W,0],[W-12,6]])for(const y of [1,H-8])r(k,y,w,7,bark);
    for(const x of [0,W-8])box(x,1,8,H-2,bark,ink,honey);
    for(const y of [117,120,123,130])r(7,y,W-14,y===130?5:3,'#51273718');
    for(const [x,c] of [[108,'#873844'],[324,trim],[540,lapis]]){
      mat(a,x,132,114,132,c);
      r(x-106,0,213,106,base);
      for(let y=0;y<105;y+=9)for(let j=0;j<10;j++){
        const u=x-106+(y%2?11:0)+j*22,k=FarmArt.noise(u,y);
        const w=Math.min(21,x+107-u);
        r(u,y,w,8,face);r(u,y,w,1,lit+'97');
        if(k%3===0)r(u+1,y+5,Math.min(6,w),1,base+'80');
      }
      if(timber)for(let i=-106;i<106;i+=11){
        r(x+i,0,1,104,base);r(x+i+1,1,1,104,lit);
      }
      box(x-108,96,216,13,bark,ink,honey);r(x-107,99,214,5,oak);
      for(let u=x-105;u<x+104;u+=10){r(u,99,1,5,bark);r(u+1,99,1,5,clay);}
      if(piped){
        // Copper service pipes follow the old vault.
        for(let j=0;j<2;j++){
          const y=4+j*8;
          box(x-108,y,216,7,oak,ink,honey);r(x-107,y+2,214,1,paper);
          for(const u of [-76,14,71])box(x+u,y-1,6,9,teal,ink,sky);
        }
      }else{
        for(const s of [-1,1]){
          const u=x+s*105;
          f([[u,0],[x,0],[u,46]],ink);
          line(x,1,u,49,bark,7);line(x,4,u,52,honey,2);line(x,7,u,55,oak);
          for(let i=10;i<100;i+=14)r(x+s*i,4+Math.round(i*.46),2,2,gold);
        }
      }
      for(const s of [-1,1]){
        const u=x+s*72;
        if(!piped)archedWindow(a,u,55,night,trim,lit);
        else roundWindow(a,u,53,style==='sewer',trim);
        if(x===C)continue;
        shelf(a,u,112,43);
      }
    }
    for(const x of [10,216,432,638]){
      e(x,131,15,5,'#3623374a');
      box(x-6,8,13,124,bark,ink,honey);
      r(x-4,19,7,110,oak);r(x-4,19,1,110,honey);
      for(const [y,w,h] of [[16,25,6],[22,19,5],[102,18,5],[107,17,21],[127,21,5]])box(x-(w>>1),y,w,h,oak,ink,honey);
      for(let j=27;j<101;j+=10)r(x-2,j,3,2,clay);
      lantern(a,x,77);
    }
    // Three related arches. An old sun window, a chalkboard and a CRT.
    sun(a,C,56,colors);
    box(61,31,94,51,bark,ink,honey);box(64,34,88,45,'#24524e',ink,'#416c5c');
    text(108,39,'MATH',paper);
    for(let y=0;y<4;y++)for(let x=0;x<4;x++)r(73+x*6,49+y*6,4,4,dyes[Math.max(x,y)]);
    line(100,70,121,46,milk);line(121,46,121,70,milk);line(100,70,121,70,milk);
    r(117,65,4,1,gold);r(116,65,1,5,gold);
    for(let i=0;i<3;i++)for(let j=0;j<=i;j++)e(137-i*3+6*j,50+i*7,2,2,mint);
    r(72,76,8,2,milk);r(82,76,5,2,gold);
    box(495,30,91,52,bark,ink,gold);box(498,33,85,46,dark,ink,teal);
    text(540,38,'SHELL LAB',gold);
    for(let j=0;j<2;j++){
      const y=49+j*11;
      line(504,y,507,y+2,mint);line(507,y+2,504,y+4,mint);
    }
    text(531,49,'ECHO WE',mint);text(522,60,'WE',paper);r(531,65,5,1,mint);
    FarmWeMarks.ld(p,557,49,18,paper);
    for(const x of [108,324,540]){
      // A sloped copy desk. Two squat brass lamps flank the book.
      e(x,114,39,6,'#43253966');
      for(const d of [-1,1]){
        const u=x+d*26;
        box(u-3,99,7,17,oak,ink,gold);box(u-5,112,11,4,bark,ink,honey);
        lantern(a,u,88);
      }
      box(x-24,92,49,20,bark,ink,gold);box(x-21,96,43,12,x===324?trim:clay,ink,honey);
      f([[x-35,101],[x-30,84],[x+31,84],[x+36,101]],ink);
      f([[x-33,99],[x-29,86],[x+30,86],[x+34,99]],oak);
      r(x-32,98,65,1,honey);
      if(x===324)FarmWeBooks.drawOpen(p,x,91);
      else FarmWeBooks.draw(p,x,92,x===108?'math':'sudocode');
      text(x,101,x===324?'GENESIS':x===108?'BURN':'SUDOCODE',paper);
      for(const s of [-1,1]){
        const u=x+s*88;
        e(u,116,8,3,'#45233763');pot(a,u,114);
      }
    }
    // A page pinned to cork, and a companion volume on a low stand.
    box(234,72,41,35,bark,ink,gold);r(237,75,35,29,'#ca7d3f');
    for(const u of [239,254]){
      r(u,79,15,20,paper);r(u+6,78,3,3,clay);
      for(let j=0;j<3;j++)r(u+2,86+j*3,10-j,1,j?lapis:clay);
    }
    FarmWeMarks.we(p,243,83,11,ink);
    shelf(a,394,115,41);box(376,81,37,22,trim,ink,honey);
    FarmWeBooks.draw(p,394,88,'samuel');text(394,96,'SAMUEL',paper);
    // Both arrows fit in a phone viewport on arrival.
    for(const s of [-1,1]){
      const x=C+69*s;
      box(x-18,53,37,14,trim,ink,honey);
      text(x-s*4,58,s===1?'LAB':'MATH',paper);
      f([[x+s*16,60],[x+s*10,56],[x+s*10,64]],gold);
    }
    // Amber bulbs strung on sagging wires. A second row carries paper flags.
    for(let k=0;k<3;k++)for(let j=0;j<216;j++){
      const x=j+216*k,y=9+Math.round(Math.sin(j*Math.PI/216)*14);
      r(x,y,1,1,ink);
      if(j%16===0){
        r(x,y+1,1,3,bark);e(x,y+5,2,3,'#ffce5267');r(x-1,y+3,3,3,gold);r(x,y+4,1,2,milk);
      }else if(j%16===8)f([[x-4,y+1],[x+4,y+1],[x,y+8]],dyes[(k+(j>>2))%5]);
    }
    if(!night)for(const x of [36,185,257,395,470,610])for(let i=0;i<2;i++){
      const u=x+i*12;
      f([[u,112],[u+10,112],[u+45,185],[u+34,185]],'#fff0a52f');
    }
    // Broad aisles let the two classes trade supplies without walking
    // through the tables. Each worktop has its own silhouette.
    for(const [x,width] of [[82,50],[169,39],[265,48],[388,40],[543,58],[613,34]]){
      e(x,220,(width>>1)+5,6,'#4c263767');
      a.table(x,220,width);
      r(x-(width>>1)+1,205,width-2,4,clay);
    }
    for(let j=0;j<4;j++)for(let i=0;i<4;i++)box(64+i*4,186+j*4,5,5,dyes[Math.max(i,j)]);
    for(let j=0;j<3;j++)box(86+j*5,190+j%2*4,6,6,dyes[j],ink,paper);
    e(169,197,12,4,bark);r(167,178,5,19,honey);
    for(const radius of [12,19])for(let j=0;j<96;j++)r(169+Math.cos(j/15)*radius,175+Math.sin(j/15)*(radius>>1),1,1,bark);
    e(169,175,6,6,clay);e(168,174,5,5,gold);e(167,173,2,2,milk);
    for(let i=0;i<3;i++){r(246+i*2,190-i*2,16,12,ink);r(247+i*2,191-i*2,14,10,i?paper:milk);}
    bird(p,275,196,mint);
    for(let j=0;j<2;j++)for(let i=0;i<3;i++){
      const u=374+i*10,v=185+j*9;
      box(u,v,10,9,clay,ink,honey);r(u+2,v+2,5,4,bark);r(u+4,v+2,1,3,paper);
    }
    box(523,170,31,25,'#b5a68c',ink,paper);box(526,173,24,17,dark,ink,teal);
    r(528,176,4,2,mint);r(533,178,7,1,gold);r(528,181,12,1,mint);r(528,184,7,1,sky);
    box(519,194,30,8,'#c6b690',ink,paper);
    for(let i=0;i<8;i++)r(522+i*3,197,2,2,ink);
    FarmWeBooks.draw(p,562,196,'sudocode');
    e(611,193,8,8,ink);e(611,193,7,7,teal);e(610,192,5,4,sky);
    f([[613,192],[623,186],[617,196]],teal);r(606,185,11,2,ink);r(609,183,5,3,honey);
    for(const u of [600,620])box(u-3,195,7,6,milk,ink,gold);
    doorway(a,style,colors);
  }
  function mat(a,x,y,w,h,color){
    const {r,box,f}=a,l=x-w/2;
    for(let i=0;i<w;i+=3)r(l+i,y-2,1,h+4,paper);
    box(l,y,w,h,color,ink,honey);box(l+4,y+4,w-8,h-8,color,honey);
    for(const s of [-1,1])for(let i=0;i<10;i++){
      const u=x+s*(w/2-10),v=y+9+i*12;
      f([[u-4,v],[u,v-4],[u+4,v],[u,v+4]],gold);r(u-1,v-1,2,2,clay);
    }
    for(const j of [25,21,16,11]){
      const b=y+52;
      f([[x-j,b],[x,b-j],[x+j,b],[x,b+j]],j===25?gold:j===16?honey:color);
    }
  }
  function sun(a,x,y,colors){
    const {e,r,line}=a,[base,,,trim,tile]=colors;
    for(const [rad,c] of [[38,ink],[36,honey],[33,base],[31,ink],[29,trim]])e(x,y,rad,rad,c);
    for(let i=0;i<20;i++){
      const s=Math.sin(i*.31416),c=Math.cos(i*.31416);
      line(x+c*16,y+s*16,x+c*29,y+s*29,ink);
      const u=x+Math.cos((i+.5)*.31416)*24,v=y+Math.sin((i+.5)*.31416)*24;
      e(u,v,3,3,i%2?tile:gold);r(x+c*34,y+s*34,2,2,paper);
    }
    e(x,y,19,19,ink);e(x,y,17,17,paper);
    FarmWeMarks.we(FarmArt.brush(a.d),x-14,y-14,28,ink);
    // Incised cattle head, eye, reed, water and the raised arms of a
    // human figure. The Wadi motifs are pictures, not a transcription.
    const pict=[
      [[0,0],[2,3],[7,3],[9,0],[7,3],[4,9],[2,3]],
      [[0,5],[4,2],[9,5],[4,8],[0,5],[4,2],[4,7]],
      [[5,9],[5,1],[2,0],[5,4],[8,1],[5,5],[2,4],[5,7]],
      [[0,3],[2,7],[4,3],[6,7],[8,3]],
      [[1,9],[4,6],[8,9],[4,6],[4,2],[3,0],[5,0],[4,3],[1,3],[0,0],[1,3],[7,3],[8,0]]
    ];
    for(const side of [-1,1])for(let i=0;i<5;i++){
      const ox=x+side*46-4,oy=27+i*12,path=pict[side===1?4-i:i];
      for(let j=1;j<path.length;j++)for(const d of [1,0])
        line(ox+path[j-1][0],oy+path[j-1][1]+d,ox+path[j][0],oy+path[j][1]+d,d?gold:ink);
    }
  }
  function lantern(a,x,y){
    const {e,r,box}=a;
    e(x,y-3,11,12,'#ffda6544');box(x-4,y-10,9,14,gold,ink,paper);
    r(x-2,y-7,5,9,milk);r(x-5,y-10,11,2,bark);r(x-1,y-13,3,3,ink);
  }
  function pot(a,x,y){
    const {r,e,line,box}=a;
    for(let i=-2;i<=2;i++){
      const u=x+i*3,v=y-23+Math.abs(i)*4;
      line(x,y-7,u,v,'#1c5040',2);e(u,v,3,5,i%2?'#3e8549':'#76ac4e');r(u,v-4,1,4,'#b1ce5d');
    }
    box(x-6,y-10,13,11,clay,ink,honey);r(x-7,y-10,15,3,honey);r(x-2,y-6,4,3,paper);
  }
  function shelf(a,x,y,w){
    a.box(x-(w>>1),y-33,w,33,ink,bark,honey);
    for(const v of [y-17,y-2]){
      a.books(x-17,v-1,9);a.box(x-(w>>1),v-1,w,4,oak,bark,honey);
    }
  }
  function archedWindow(a,x,y,night,trim,lit){
    const {e,line,box,r}=a;
    e(x,y-3,19,19,bark);e(x,y-3,17,17,lit);e(x,y-3,15,15,trim);e(x,y-3,13,13,night?lapis:sky);
    box(x-17,y-4,35,33,night?lapis:sky,bark,paper);
    for(let j=0;j<4;j++)e(x-10+j*7,y+10-j*2,5,6,night?'#37526a':j%2?'#699852':'#89c457');
    for(const s of [-1,1])line(x,y-4,x+s*11,y-13,bark,2);
    if(night)r(x+5,y-7,2,2,paper);else line(x-13,y+7,x-8,y,ink+'42',2);
    r(x-1,y-18,2,44,bark);r(x-16,y+11,33,2,bark);box(x-20,y+24,41,5,oak,bark,paper);
  }
  function roundWindow(a,x,y,sewer,trim){
    for(const [radius,c] of [[20,ink],[19,honey],[16,bark],[14,sewer?lapis:trim]])a.e(x,y,radius,radius,c);
    for(let i=0;i<8;i++)a.r(x+Math.cos(i*.785)*17-1,y+Math.sin(i*.785)*17-1,2,2,ink);
    a.line(x-10,y,x+1,y-10,sky,2);a.line(x-7,y+3,x+2,y-6,sky);
    if(sewer)for(let j=-1;j<2;j++)a.r(x+j*7,y-12,2,25,ink);
  }
  function doorway(a,style,colors){
    const {r,e,box,line,text,f}=a;
    box(C-28,250,57,36,ink,bark,honey);
    if(style==='sewer'){
      e(C,266,24,13,sky);e(C,266,21,11,ink);e(C,266,19,9,dark);
      for(let i=-2;i<=2;i++)r(C+i*7,260,2,13,teal);
    }else{
      for(let j=0;j<4;j++)box(C-23+j*2,255+j*6,47-j*4,6,style==='attic'?oak:colors[0],ink,colors[2]);
      if(style==='cellar')for(const s of [-1,1])line(C+s*24,266,C+s*15,245,honey,2);
      if(style==='shed')for(const j of [-1,1])pot(a,C+j*27,273);
    }
    box(C-14,246,29,12,teal,ink,honey);text(C,250,'OUT',paper);
    f([[C-5,262],[C+6,262],[C,267]],gold);
  }
  function alive(p,n){
    const r=p.rect,e=p.ellipse,state=work();
    for(let j=0;j<3;j++){
      const u=n*(.6+j*.4)+j*2,rad=j===2?12:19;
      e(169+Math.cos(u)*rad,175+Math.sin(u)*(rad>>1),2,2,[mint,paper,sky][j]);
      const v=(n*6+j*4)%15;
      r(616+Math.sin(v*.52)*2,181-v,2,2,'#fffbdba3');
    }
    for(let i=0;i<3;i++){
      const x=108+i*216;
      for(const u of [x-26,x+26])e(u,85,8+Math.floor(Math.sin(n*3+u)),10,'#ffe66928');
      // Paper scraps caught in a high draft.
      for(let j=0;j<9;j++){
        const v=(n*(4+j%3)+j*23)%60;
        r(x+(j*43%164)-80+Math.sin(v*.1)*4,82+v,1,2,'#fffbd89c');
      }
    }
    if(n%1<.6)r(537,183,2,2,mint);
    if(state.square)for(let j=0;j<state.square;j++)for(let i=0;i<state.square;i++)
      r(101+i*3,177+j*3,2,2,dyes[Math.max(i,j)]);
    if(state.song){
      for(let i=0;i<3;i++)r(510+i*7,69,6*(1+i%2),3,[gold,sky,mint][i]);
      for(let i=0;i<3;i++)bird(p,564+i*7,143+2*Math.sin(n+i*3),dyes[i]);
    }
    if(state.stamp)FarmWeMarks.we(p,381,174,13,paper);
    const wings=state.wing&&state.square===5&&state.song?3:1;
    for(let i=0;i<wings;i++){
      const u=(n/10+i*.05)%1,x=245+165*u,y=186-59*Math.sin(Math.PI*u)+5*Math.sin(13*u)+i*6;
      if(!n||u<.97)bird(p,x,y,dyes[(i+(state.wing||1)-1)%5]);
    }
  }
  const done=['Step away',()=>closeModal(),'done'];
  const {show,text,canvas,scene}=FarmPage;
  function glider(w=0){
    const hints=['The smallest kid puts a square of paper in your hand. “Hold it like a diamond. We’ll make it fly.”',
      '“Bring the left point to the right. Pinch the fold. Open it back up so you can see the crease.”',
      '“Two corners to the crease. Looks like a kite, right? Fold the kite in half and bend the wings down.”',
      '“Throw it straight. The warm air from the kettle does the rest.”'];
    const root=show('The folding table',canvas(160,62,'The folds of a paper glider')+text(hints[w]),[
      w<3?[['Start folding','Crease the middle','Fold the wings'][w],()=>glider(w+1),'fold']:false,
      ...(w===3?['Vermilion','Turquoise','Sunflower'].map((name,i)=>['Fly it in '+name.toLowerCase(),()=>{
        keep({wing:i+1});closeModal();
      },'fly-'+i]):[]),done]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.plank(0,0,160,68);
    if(w===3)bird(FarmArt.brush(a.d),78,30,sky,6);
    else{
      a.f([[80,4],[109,31],[80,58],[51,31]],w===2?gold:paper);
      if(w===2){
        a.f([[80,4],[64,44],[80,52]],paper);a.f([[80,4],[96,44],[80,52]],milk);
      }
      if(w)for(let i=5;i<58;i+=3)a.r(80,i,1,2,clay);
    }
  }
  function tiles(n=work().square||1){
    const hint=n<5?'“I’ve got '+(2*n+1)+' tiles. Can you give me a bigger square without moving a single one of yours?”':
      'Five odd numbers make a square. The first grader tucks the last green corner into the floor.';
    const root=show('The tile cutters',canvas(160,74,'Successive L-shaped borders forming a square')+text(hint),[
      n<5?['Lay '+(n*2+1)+' tiles along two edges',()=>{if(n>=work().square)keep({square:n+1});tiles(n+1);},'lay']:
        ['Show me from the beginning',()=>tiles(1),'restart'],done]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.box(0,0,160,74,'#17433e',ink,teal);
    for(let x=0;x<n;x++)for(let y=0;y<n;y++)a.box(9+x*12,7+y*12,12,12,dyes[Math.max(x,y)],ink,milk);
    for(let j=0;j<n;j++){
      const v=9+j*9;
      a.text(86,v,''+(2*j+1),dyes[j]);
      for(let k=0;k<j*2+1;k++)a.r(96+k*6,v,5,5,dyes[j]);
    }
    a.text(102,57,n+' X '+n,milk);
    a.r(117,58,5,1,gold);a.r(117,60,5,1,gold);a.text(134,57,''+(n*n),milk);
  }
  function song(pipes=[]){
    // The five slips are the entire computer. No strings from a player
    // are ever evaluated or sent to a shell.
    const slips=['finch','lark','finch','wren','lark'];
    let rows=slips;
    for(const op of pipes){
      if(op==='sort')rows=[...rows].sort();
      else{
        const runs=[];
        for(const name of rows){
          const last=runs[runs.length-1];
          if(last?.name===name)last.n++;
          else runs.push({name,n:1});
        }
        rows=runs.map(row=>row.n+' '+row.name);
      }
    }
    const counted=pipes.includes('uniq -c'),won=counted&&rows.length===3;
    if(won)keep({song:true});
    const hint=won?'“Two finches, two larks, one wren. I’ll put the results on the wall.”':
      counted?'“Two lines for finch? Oh. It only counts neighbors. Can we get the twins together first?”':
      pipes.length?'“Look, the twins are together. Now we can count them.”':'“I wrote down every bird that landed on our windowsill. Can you give me a count for each kind?”';
    const cmd=['cat birds',...pipes].join(' | ');
    const root=show('The bird terminal',canvas(180,74,cmd+' · '+rows.join(', '))+text(hint),[
      !pipes.length&&['| sort',()=>song(['sort']),'sort'],
      !counted&&['| uniq -c',()=>song([...pipes,'uniq -c']),'count'],
      pipes.length&&['Start again',()=>song(),'retry'],['Open Sudocode',()=>FarmWeBooks.open('sudocode'),'open-sudocode'],done]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.box(0,0,180,74,dark,teal,mint);
    a.line(6,8,9,10,mint);a.line(9,10,6,12,mint);
    let x=15;
    for(const arg of ['cat birds',...pipes]){
      const w=arg.length*4-1;
      if(x>15){a.r(x,7,1,8,gold);x+=6;}
      a.text(x+(w>>1),8,arg.toUpperCase(),mint);x+=w+6;
    }
    rows.forEach((line,i)=>{
      const y=22+i*10;
      a.text(42,y,line.toUpperCase(),milk);
      bird(FarmArt.brush(a.d),83,y+2,dyes[slips.indexOf(line.split(' ').pop())]);
      if(line[0]==='2')bird(FarmArt.brush(a.d),101,y+2,mint);
    });
  }
  function press(city){
    const stamped=work().stamp;
    const root=show('A clay impression',canvas(160,63,'The We seal in clay')+
      text(stamped?'The older kid holds the seal up to the window. “It’s backwards on my stamp. Now look at the paper.”':
        'Someone has cut the mark from the round window into a rubber eraser. A small hand pushes the ink pad your way.'),[
      !stamped&&['Press it into clay',()=>{keep({stamp:true});press(city);},'press'],
      ['Read the loose page',()=>FarmWeNotices.leaf(city),'read-leaf'],done]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.plank(0,0,160,70);a.box(40,7,80,48,clay,bark,honey);
    for(let j=0;j<12;j++){
      const x=47+j*6;
      for(const y of [12,51]){a.r(x,y,3,2,bark);a.r(x,y+2,3,1,honey);}
    }
    if(stamped)FarmWeMarks.we(FarmArt.brush(a.d),63,14,34,bark);
    else{
      a.box(15,18,40,34,bark,ink,honey);a.box(17,20,36,30,paper,ink,honey);
      FarmWeMarks.we(FarmArt.brush(a.d),22,22,26,bark);
      a.box(114,13,31,39,teal,ink,gold);a.box(117,17,25,31,dark,ink,sky);
    }
  }
  function meet(person,t){
    const {city,seat}=person,[names,greeting]=chapters[city]||chapters.austin;
    const kids=names.split(' '),s=work();
    const lines=[
      '“I’m in twelfth grade. My job is to teach '+kids[1]+' how to fold this. Last week I taught it upside down. Guess whose flew farther?”',
      s.wing?'“There goes yours! You can tell because the left wing sticks up a bit.”':'“I can do the wings by myself. You can do the throwing.”',
      '“The first time I printed my name I spelled it right, so the paper got it wrong.”',
      greeting,
      '“Here’s the one trick I wish I’d learned in kindergarten. Give every odd number a corner.”',
      s.square===5?'“Twenty-five! I only had to count the last nine.”':'“She said I can keep all the tiles I can turn into a square.”',
      '“I made that model when I was fifteen. The sun is a doorknob. I still have to open that cupboard with a spoon.”',
      '“I’m learning the command line from somebody who still has to kneel on a chair to reach it.”',
      s.song?'“The wrens are hopelessly outnumbered. It helps to be loud.”':'“I told him how to count the birds. I didn’t tell him he has to sort them first.”',
      '“We tested the printer for three days. It’s fine. The page you want is in the output tray under a sandwich.”',
      '“I invented a rocket. It landed in the tea. We’re going to do it again.”'
    ];
    const project=[glider,glider,()=>press(city),()=>FarmWeBooks.open('genesis'),tiles,tiles,null,song,song,()=>FarmWeBooks.open('sudocode'),glider][seat];
    scene(person.name,lines[seat],[
      project&&[['Try a fold','Fold one together','Try the stamp','Look at the lectern','Join the tile cutters','Make a square','','Try the terminal','Count birds together','Read Sudocode','Make a rocket'][seat],()=>project(),'join'],done]);
  }
  function use(o,t){
    if(Object.hasOwn(titles,o.id))return FarmWeBooks.open(o.id);
    if(o.id==='desk-copy')return FarmWeBooks.open('sudocode');
    if(o.id==='leaf')return FarmWeNotices.leaf(o.city);
    if(o.id==='press')return press(o.city);
    if(o.id==='glider')return glider();
    if(o.id==='square')return tiles();
    if(o.id==='song')return song();
    if(o.id==='orbit')return scene('Under the planets','The little brass earth spins around a doorknob. A strip of masking tape reads “Distances wildly dishonest. Please do not navigate.”',[
      ['Look at Burn Math Class',()=>FarmWeBooks.open('math'),'open-math'],done]);
    if(o.id==='kettle')return scene('Tea urn','A pencilled notice reads “Tea is free. Biscuits are tax exempt until someone tells us otherwise.”',[
      ['Pour a cup',()=>scene('A chipped mug','Someone slides two biscuits your way. You can hear the children laughing all the way across the hall.',[done]),'tea'],done]);
  }
  return {make,locals,meet,use};
})();
