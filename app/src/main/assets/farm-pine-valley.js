/* Pine Valley Library, Wilmington. The back wall looks out over the wetland.
   The low shelves and the quiet table both use the player's usual bookmarks. */
'use strict';
window.FarmPineValley=(()=>{
  const {canvas,show,text}=FarmPage;
  const ink='#26354a',pine='#155854',jade='#388377',ice='#a1e6db',wood='#aa5938',
    honey='#e49b52',sun='#ffd372',paper='#fff9dc',coral='#d85643';
  const has=id=>id==='food-pine-valley';
  const leave=['Put it down',()=>closeModal(),'leave'];
  const read=()=>FarmBooks.open('library');

  function pond(a,night){
    const {w,r,e,f,line}=a;
    a.horizon(44,night);
    for(let x=4;x<w;x+=14){
      const h=21+FarmArt.noise(x,21)%22;
      r(x-1,45-h,3,h,wood);
      for(let j=0;j<3;j++){
        const y=41-h+6*j,side=7+j*3;
        f([[x-side,y+16],[x,y],[x+side,y+16]],night?ink:[jade,pine,'#25675a'][j]);
      }
      e(x,45,16,6,night?pine:'#84b755');
    }
    r(0,49,w,34,night?'#315579':'#51acb0');
    for(let i=0;i<w;i+=4)r(i,49+FarmArt.noise(i,20)%31,3+i%6,1,i%3?ice+'77':pine+'55');
    for(let x=2;x<w;x+=23){
      const y=52+x%4;
      for(let i=-2;i<=2;i++)line(x,y,x+i*3,y-10+Math.abs(i)*3,pine,2);
      r(x,y-14,2,7,wood);
    }
  }
  function egret({e,r,line,f},x,y,both){
    e(x,y,16,2,pine);e(x,y-1,12,1,ice);
    line(x,y-17,x-2,y-1,ink,2);
    if(both)line(x+4,y-17,x+9,y-1,ink,2);
    f([[x-9,y-19],[x+18,y-15],[x+2,y-24]],paper);
    e(x,y-19,11,6,paper);e(x+3,y-20,8,4,'#cce3de');
    line(x-10,y-20,x-4,y-29,paper,4);line(x-4,y-29,x-11,y-36,paper,4);
    e(x-10,y-35,5,4,paper);r(x-13,y-36,2,2,ink);
    f([[x-15,y-36],[x-26,y-34],[x-14,y-33]],sun);
  }
  const red='#ca3346',blue='#96badd',ivory='#fff5e3',shadow='#37273c47';
  function windows(a,t){
    const {r,e,line,box,w,f}=a;
    pond(a,t.night);
    for(let x=165;x<w;x+=10){
      const y=35+FarmArt.noise(x,17)%20;
      r(x,y,2,61-y,'#283f5366');
      e(x+1,y,6,11,t.night?'#314d58':'#699880');
      for(let k=0;k<11;k++)r(x-4+FarmArt.noise(k,x)%10,y-10+FarmArt.noise(x,k)%17,2,1,'#d5efad55');
    }
    for(let x=166;x<w;x+=38){
      r(x,23,3,68,ink);r(x+2,23,1,68,'#6d707c');
      f([[x+3,36],[x+13,36],[x+37,70],[x+37,83]],'#e6ffff38');
      e(x+21,32,8,1,'#fff2bfbb');
    }
    r(166,36,w-166,3,ink);r(166,37,w-166,1,'#8b7666');
    for(const x of [218,237]){
      const iron='#4c4042';
      for(const u of [x,x+18])r(u,38,3,51,iron);
      r(x,83,19,6,iron);r(x,68,19,3,iron);r(x+2,68,17,1,honey);
      r(x,39,19,4,iron);r(x+4,40,10,1,'#ae9981');
    }
    box(227,27,23,9,'#214444',ink);a.text(238,29,'EXIT','#69efae');
    // Cut paper on the panes, with the trees showing through the letters.
    r(169,41,34,30,'#fffae380');
    for(const [y,str] of [[45,'I LOVE'],[53,'MY'],[61,'LIBRARY']])a.text(186,y,str,'#2a2632');
    for(const x of [174,193]){r(x,53,5,2,red);r(x+1,55,3,1,red);r(x+2,56,1,1,red);r(x+2,53,1,1,ivory);}
    for(const [x,c] of [[204,sun],[209,'#8ec340']]){
      line(x-3,77,x+3,67,ink,4);line(x-3,77,x+3,67,c,3);line(x-3,74,x+1,76,ink);
    }
    if(t.month===11||t.month<2){
      for(const [x,y] of [[226,49],[231,58],[245,61],[250,47],[265,55],[272,45],[293,51],[300,42],[301,64]]){
        for(const k of [-1,1])line(x-2,y+2*k,x+2,y-2*k,ivory);
        r(x-3,y,7,1,ivory);r(x,y-3,1,7,ivory);
      }
      for(const k of [-1,1])line(282,69,282+12*k,62,wood);
      for(const [y,radius] of [[78,10],[68,8],[58,6]]){
        e(282,y,radius,radius,'#afcfdf');e(281,y-1,radius-1,radius-1,'#fffcf1');
      }
      for(const y of [66,70])r(281,y,2,2,ink);
      for(const x of [279,284])r(x,55,1,2,ink);
      r(281,58,5,1,'#f47c28');r(280,60,3,1,ink);
      r(277,47,10,6,'#255384');r(277,51,10,2,red);r(275,52,14,2,ink);
    }
  }
  function ceiling(a){
    const {r,line,w,e}=a;
    r(0,0,w,26,'#776e72');
    for(let x=0;x<w;x+=6)r(x,0,4,25,'#91898a');
    for(let x=-10;x<w;x+=28){
      line(x,1,x+14,20,'#d4cac0',2);line(x+14,20,x+28,1,'#c4bcb9',2);
      r(x,1,2,20,'#b3aba8');
    }
    for(const y of [2,18]){r(0,y,w,3,'#61585e');r(0,y,w,2,'#d4ccc5');}
    for(const [y,h,c] of [[6,11,'#665d65'],[6,9,'#aea8a6'],[7,3,'#e2dad0'],[13,2,'#968e8d']])r(0,y,153,h,c);
    for(let x=19;x<154;x+=33)r(x,6,2,9,'#867f7d');
    e(151,10,10,6,'#9f9998');r(147,7,12,10,'#cbc5bf');
    for(let i=0;i<2;i++){
      const x=299+45*i,y=17-5*i;
      for(const [dy,size,c] of [[0,10,'#958e89'],[-1,8,'#d6cdc4'],[-1,3,'#f1e8dd']]){
        r(x,y+dy,22,size,c);line(x+20,y+dy,x+35,y+dy-11,c,size);
      }
      r(x+10,y-1,1,9,'#9b9290');
    }
    for(const [x,y,len] of [[8,20,87],[111,19,59],[184,8,79],[277,8,84],[180,21,108],[302,21,54]]){
      for(const u of [x+4,x+len-6])r(u,1,1,y-1,'#595461');
      r(x-2,y-1,len+4,6,'#fff2d355');r(x,y,len,3,'#e4d7b8');r(x,y,len,2,'#fffef0');
    }
  }
  function shelf(a,x,y,width,col,rows=2){
    const {r,box,e}=a;
    e(x+width/2,y+2,width/2+3,4,shadow);
    for(const u of [x+3,x+width-6])box(u,y-2,4,5,'#8c8b90');
    const top=y-14*rows-5;
    box(x,top,width,y-top,col,ink,ivory);
    for(let k=0;k<rows;k++){
      const v=y-3-14*k;
      r(x+3,v-12,width-6,12,'#474153');
      for(let i=0;i<Math.floor((width-6)/4);i++){
        const u=x+3+i*4,h=7+FarmArt.noise(u,v)%6;
        r(u,v-h,3,h,[ice,honey,coral,ivory,blue,jade,'#d994a9'][FarmArt.noise(i,v)%7]);
        r(u,v-3,3,2,ivory);r(u+1,v-h+1,1,2,ink);
      }
      r(x+3,v,width-6,2,'#ccced1');
    }
    box(x-1,top-2,width+2,6,col,ink,ivory);
  }
  function computerRow(a){
    const {box,r,e,f,line}=a;
    // Through the glass behind the red reservation counter, the adult stacks.
    box(305,26,71,61,'#1f3745',ink,'#455a66');
    a.text(340,31,'ADULT',ivory);
    for(const x of [307,324,341,358]){
      r(x,41,15,27,'#90b3bb');r(x,43,14,19,'#d2d7c0');
      r(x,56,15,9,'#685761');
      for(let i=0;i<5;i++)r(x+3*i,55+i%3,2,8-i%3,[red,wood,jade,honey,ivory][i]);
      f([[x,42],[x+6,42],[x+15,53],[x+15,62]],'#e9ffff66');
      e(x+6,42,4,1,ivory);
    }
    r(305,64,71,4,ivory);r(306,68,69,5,'#845159');
    for(let i=0;i<9;i++)box(307+7*i,66,7,6,'#b64e45','#653040',ivory);
    box(305,71,70,28,'#9f2d29',ink,coral);
    r(306,73,68,11,'#e7492f');r(306,84,68,6,'#e7d5bc');r(306,84,68,1,ivory);
    for(const x of [308,339,370])r(x,90,3,9,coral);
    for(const x of [322,356]){
      e(x,101,10,2,shadow);r(x-2,80,4,6,ink);
      box(x-11,69,23,14,ink,ink,'#626475');r(x-10,71,21,10,'#40c2ec');
      box(x-5,72,10,8,ivory,blue);r(x-3,75,6,1,coral);r(x-3,77,6,1,'#597588');
      r(x-8,86,16,2,ink);e(x+11,87,2,1,ink);
      for(const k of [-1,1]){
        line(x+5*k,94,x+7*k,101,'#c1c5bf',2);r(x+7*k,100,3,2,ink);
      }
      box(x-7,87,15,10,'#32313b',ink,'#5c5b66');r(x-5,95,11,1,'#6a6972');
    }
  }
  function foosball(a){
    const {r,e,line,box}=a;
    e(35,208,23,6,shadow);
    for(const x of [18,43]){
      line(x,191,x-3,210,ink,4);line(x+4,190,x+8,211,ink,4);
      line(x+5,191,x+8,209,'#735045',2);
    }
    box(17,193,36,13,'#754d49',ink,honey);r(19,201,32,2,'#432e3a');
    box(14,173,42,26,'#b8b3be',ink,ivory);box(16,175,38,20,'#468660',ink);
    r(18,177,34,1,ice);r(18,192,34,1,ice);r(34,176,1,18,ivory);
    e(35,185,4,4,ivory);e(35,185,3,3,'#468660');
    for(const [x,left,n] of [[19,true,1],[23,true,2],[27,false,3],[32,true,5],[37,false,5],[42,true,3],[46,false,2],[50,false,1]]){
      r(x,170,1,28,'#cccfd3');r(x,170,1,3,ink);
      r(x-1,left?167:195,3,6,wood);r(x,left?168:196,2,4,sun);
      for(let i=0;i<n;i++){
        const y=176+Math.round(16*(i+.5)/n);
        r(x-1,y-1,3,3,ink);r(x-1,y-1,2,2,left?'#ff5448':'#6457bc');
      }
    }
    r(31,194,8,3,ink);r(39,181,2,2,ivory);
    e(15,213,6,3,ink);e(15,211,6,3,red);r(12,205,6,6,red);e(15,205,6,2,ink);
  }
  function room(a,t){
    const {w,h,r,e,f,box,sign,line}=a;
    windows(a,t);ceiling(a);
    r(0,26,167,62,'#f3eada');r(4,42,81,45,'#d1c8b9');r(85,42,44,45,'#e3ef3c');
    r(0,41,167,2,'#ab9a89');r(0,43,167,1,'#fffada');
    a.text(43,31,'LARGE PRINT',ink);a.text(107,31,'HOLDS',ink);
    for(const x of [130,148]){
      box(x,43,18,45,honey,wood,sun);box(x+2,46,14,35,'#7197a1',wood);
      f([[x+3,47],[x+8,47],[x+15,56],[x+15,64]],'#efffff66');r(x+11,65,2,7,paper);
    }
    e(85,53,6,6,ink);e(85,53,5,5,ivory);r(85,49,1,5,ink);r(83,53,3,1,ink);
    for(const [x,label] of [[182,'CHILDREN'],[282,'COMPUTERS']]){
      for(const u of [x-12,x+12])r(u,23,1,6,ink);
      sign(x,27,label,'#334963');
    }
    r(0,87,w,h-87,ink);r(4,90,w-8,h-94,'#c9bfb3');
    for(let y=91;y<h-6;y+=2)for(let x=5;x<w-7;x+=3){
      const n=FarmArt.noise(x,y),patch=FarmArt.noise(x>>3,y>>3);
      r(x+n%2,y+(n>>3)%2,2+n%3,1+n%2,patch%4?'#ffeed654':'#70586948');
      if(n%4===1)r(x,y,2,1,'#695d6248');
    }
    if(!t.night)for(let x=169;x<w-38;x+=38)
      f([[x,90],[x+34,90],[x+12,147],[x-24,147]],'#fff8cf40');
    shelf(a,10,95,69,ivory);shelf(a,93,95,31,ivory);shelf(a,175,96,41,red,1);
    computerRow(a);
    box(130,84,39,16,pine,ink,ice);box(128,80,43,8,honey,wood,sun);a.text(149,90,'ASK ME',paper);
    for(let i=0;i<3;i++)box(149+i,82-4*i,16,5,paper,[jade,coral,wood][i]);
    // Reading nook with a pair of upholstered chairs.
    for(const x of [14,55]){
      e(x+10,154,13,4,shadow);
      for(const u of [x+2,x+16])r(u,149,3,6,wood);
      box(x,130,21,22,pine,ink,ice);box(x+3,140,15,9,jade,ink,ice);
    }
    a.table(45,156,15);
    foosball(a);
    // The white leaflet spinner and the two-sided rolling shelves.
    box(100,135,17,27,ivory,ink,paper);r(107,161,3,5,ink);r(102,166,13,2,ink);
    for(const x of [102,109])for(let y=138;y<162;y+=8){
      box(x,y,6,7,y%3?[coral,blue][x%2]:pine,ink,ivory);r(x+2,y+4,3,1,paper);
    }
    shelf(a,63,218,68,blue);shelf(a,300,218,60,blue);
    shelf(a,218,226,60,red,1);
    for(const [x,c] of [[223,jade],[240,honey],[258,blue]]){
      box(x,214,14,9,c,ink,ivory);r(x+4,217,6,3,paper);
    }
    sign(248,196,'PUZZLE SWAP',ink);
    e(248,152,33,20,wood);e(248,150,33,20,honey);e(248,150,29,17,jade);e(248,150,24,13,pine);
    for(const [x,y,c] of [[227,148,ice],[238,160,sun],[259,161,coral],[267,147,ice]]){
      e(x,y,6,5,ink);e(x,y-2,6,5,c);e(x,y-4,3,1,paper);
    }
    sign(248,127,'THE NEST',pine);
    a.table(334,158,51);sign(334,118,'SANDPIPER',pine);
    for(const x of [311,350]){box(x-6,151,13,14,pine,ink,ice);box(x-6,158,13,6,jade,ink,ice);}
    for(const [x,y] of [[248,152],[333,142]]){
      box(x-8,y-6,17,10,coral,ink);
      for(const u of [x-7,x+1]){
        r(u,y-7,7,9,paper);for(let i=0;i<3;i++)r(u+1,y-5+2*i,5,1,jade);
      }
    }
    a.rug(151,234,78,24,[pine,jade,ice]);sign(190,237,'FOOD ROW',ink);
    f([[185,252],[195,252],[190,257]],paper);
  }
  function sand(a,mode){
    const {box,r,e,line,f}=a;
    e(34,38,34,5,shadow);
    box(1,6,66,34,wood,ink,honey);box(1,4,66,32,honey,wood,ivory);
    box(5,7,58,26,'#f7ce81',wood,'#d79e4b');
    for(let i=0;i<80;i++)r(7+FarmArt.noise(55,i)%53,10+FarmArt.noise(8,i)%21,2,1,i%3?'#ffeb9e':'#dc9f56');
    for(const x of [2,60])for(const y of [4,30])box(x,y,6,6,jade,ink,ice);
    // Beach bucket with the handle up.
    e(52,25,6,2,shadow);e(52,18,4,5,ivory);e(52,19,3,4,sun);
    box(48,18,9,8,red,ink,paper);r(47,18,11,2,coral);r(50,21,1,3,paper);
    if(mode==='road'){
      for(let x=8;x<59;x++){
        const y=16+Math.round(5*Math.sin(x/6));
        r(x,y-3,1,9,'#bd743b');r(x,y-2,1,6,'#da9d57');if(x%6<3)r(x,y,1,1,ivory);
      }
      for(const x of [17,32]){
        const y=16+Math.round(5*Math.sin(x/6));
        box(x-4,y-4,10,5,x===17?red:blue,ink);r(x-2,y-5,5,2,ivory);
        for(const u of [x-3,x+3])r(u,y,2,2,ink);
      }
    }else{
      const turret=(x,y)=>{
        box(x-5,y,11,10,'#e7a349','#a65e37',ivory);
        for(let i=-5;i<=4;i+=4)box(x+i,y-3,3,4,sun,wood,ivory);
        r(x-1,y+3,3,3,wood);r(x-3,y+1,1,7,sun);
      };
      e(26,25,18,3,shadow);turret(26,12);
      if(mode==='castle'){
        box(16,16,21,10,'#e8a452',wood,sun);turret(15,17);turret(37,17);
        e(26,23,3,3,wood);r(23,23,7,3,wood);
        r(26,1,1,9,ink);f([[27,1],[36,3],[27,6]],red);
      }
    }
  }
  function sandbox(){
    const mode=FarmLife.get('pineSand','start');
    const change=value=>()=>{FarmLife.set('pineSand',value);sandbox();};
    const root=show('Sandbox',canvas(68,44,'Sand, a red bucket and a '+(mode==='road'?'toy road':'sandcastle'))+
      text(mode==='castle'?'Three towers and a flag. A tiny door just big enough for a crab.':
        mode==='road'?'Two little cars follow the tire tracks all the way to the bucket.':'Someone has started a tower. There’s room for two more.'),[
        ['Build a castle',change('castle'),'castle'],['Dig a road',change('road'),'road'],
        mode!=='start'&&['Smooth the sand',change('start'),'reset'],['Keep walking',closeModal,'leave']]);
    sand(FarmPlacesArt.kit(root.querySelector('canvas')),mode);
  }
  const loop=(...stops)=>{
    const path=stops.map(([x,y])=>({x,y}));
    return {...path[0],face:'up',path};
  };
  function bookInHand(d,person,c){
    const x=Math.round(person.x)+(person.face==='left'?-9:2),y=Math.round(person.y)-(person.child?8:13);
    const {rect:r}=FarmArt.brush(d);
    r(x,y,8,8,ink);r(x+1,y+1,6,6,c);r(x+2,y+1,1,6,honey);r(x+2,y+5,5,1,ivory);
  }
  function make(id,t){
    const w=380,h=266,spawn={x:190,y:221};
    const seats=[{x:144,y:111,face:'down',fixed:true},
      loop([124,147],[123,120],[52,120],[86,121],[87,173],[127,173]),
      loop([267,147],[284,116],[257,115],[219,145],[253,166]),
      loop([206,191],[140,190],[144,229],[204,230]),
      loop([292,188],[292,129],[244,129],[226,173],[252,188]),
      loop([73,171],[54,164],[23,164],[53,164],[96,176])];
    const spots={
      luna:{x:176,y:178,face:'up',fixed:true},
      susie:loop([23,104],[54,104],[75,108],[56,114],[27,114]),
      mark:loop([106,106],[89,109],[95,116],[112,114]),
      mei:loop([198,106],[181,109],[194,117],[205,116]),
      ramya:loop([75,225],[118,225],[121,235],[84,236]),
      jason:loop([307,226],[342,226],[353,234],[330,240],[309,238])
    };
    const art=(width,height,draw)=>{
      const image=Object.assign(document.createElement('canvas'),{width,height});
      draw(FarmPlacesArt.kit(image));return image;
    };
    const floor=art(w,h,a=>room(a,t));
    const birds=[false,true].map(both=>art(48,46,a=>egret(a,26,41,both)));
    const sandboxes=Object.fromEntries(['start','castle','road'].map(key=>[key,art(68,44,a=>sand(a,key))]));
    const targets=[{kind:'portal',id:'exit',to:'food-row',dir:'down',label:'Food Row',x:190,y:249,
      arrival:spawn,hitbox:{x:149,y:234,w:82,h:29}},
      {kind:'portal',id:'glass-doors',to:'food-row',dir:'up',label:'Food Row',x:238,y:97,
        arrival:{x:238,y:114},hitbox:{x:218,y:27,w:40,h:65}}];
    for(const [key,label,x,y,u,v,width,height] of [
      ['shelf','Large print · Reading room',43,108,9,44,71,54],
      ['holds','Holds',106,107,89,44,36,54],
      ['desk','Information desk',158,111,128,74,43,29],
      ['shelf-east','Children’s books',194,110,174,70,44,30],
      ['adult','Adult · Reading room',317,110,305,26,70,40],
      ['computers','Computers',348,110,305,66,70,37],
      ['spinner','Book selections',107,177,99,132,20,36],
      ['foosball','Play foosball',36,220,11,166,47,48],
      ['sandbox','Play in the sandbox',197,184,145,134,68,41],
      ['nest','The Nest · Family storytime',248,166,216,126,65,47],
      ['quiet','Sandpiper · Quiet reading',334,175,304,118,61,48],
      ['shelf-west','Pick up a book',98,233,61,181,71,40],
      ['puzzles','Puzzle Swap',248,238,217,194,62,35],
      ['shelf-south','Pick up a book',331,232,299,181,62,40]
    ])targets.push({id:key,label,kind:'look',pineValley:true,x,y,hitbox:{x:u,y:v,w:width,h:height}});
    const blocks=[[9,90,208,10],[305,90,67,9],[14,132,62,24],[99,137,18,30],
      [146,140,66,34],[305,135,58,30],[15,177,40,34],[63,191,68,29],[218,207,60,21],[300,191,60,29]]
      .map(([x,y,w,h])=>({x,y,w,h}));
    return {name:'Pine Valley Library',w,h,blocks,seats,targets,spawn,spots,
      bounds:{x:9,y:90,w:w-18,h:h-99},
      stepActor(a){
        if(a.person.libraryChild)a.speed=34+a.seat*3;
        if(a.anchor===spots[a.role]&&a.anchor.path){
          // Pause to read before moving along the shelf.
          a.speed=10;
          if(a.rest>0&&!a.browsing){a.face='up';a.rest+=2.8;a.browsing=true;}
          if(a.rest<=0)a.browsing=false;
        }
        return false;
      },
      accessories(d,a,clock){
        if(a.anchor!==spots[a.role])return;
        if(a.role!=='luna')return bookInHand(d,a,red);
        const {rect:r}=FarmArt.brush(d);
        const x=Math.round(a.x)+5,y=Math.round(a.y)-8+Math.round(3*Math.sin(clock*4));
        r(x,y,2,6,ink);r(x-1,y+4,5,3,'#138faf');r(x,y+7,3,1,ice);
        if(Math.sin(clock*4)<-.4)for(let i=0;i<3;i++)r(x+5+i*2,y+5+i*i,2,1,sun);
      },
      paint(d,p,clock,time,sprites,player){
        d.drawImage(floor,0,0);
        d.drawImage(birds[FarmLife.get('pineEgret')?1:0],255,60,23,22);
        d.drawImage(sandboxes[FarmLife.get('pineSand')]||sandboxes.start,145,134);
        if(player&&FarmPineBooks.carrying())sprites.push({y:player.y+.1,draw:()=>bookInHand(d,player,'#8b3e67')});
      }};
  }
  function story(page=0){
    const lines=[
      '“That bird has one leg,” said the little girl. “I checked.”',
      '“We’ll wait,” said Dad. They waited so long the little girl sat down. So did Dad.',
      'Just then the egret put down her other foot. “Two!” said the little girl. The whole library whispered, “Two.”'
    ];
    if(page===2)FarmLife.set('pineEgret',true);
    const root=show('The Nest · One leg',canvas(152,82,page===2?'An egret setting down its second foot':'An egret standing on one leg')+text(lines[page]),[
      page<2?['Turn the page',()=>story(page+1),'next']:['Read it again',()=>story(),'again'],leave]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    pond(a,false);egret(a,76,68,page===2);
  }
  const children=[
    ['Tess',5,'Female',3,coral,'Come see what we made in the sand!'],
    ['Arlo',6,'Male',7,pine,'Is the bird still out there?'],
    ['Mina',4,'Female',8,'#775399','I made a tunnel. It fell down. I’m making another one.'],
    ['Wes',7,'Male',4,'#3575af','I can read this one upside down.'],
    ['Jo',5,'Female',6,'#cb7624','We’re racing to the blue shelf. Quietly.']
  ];
  function locals(id,t,local){
    return [{...local('pine-librarian','Louisa',46,'Female',4,{glasses:1,hair:8,shirtColor:pine}),pineValley:true},
      ...children.map(([name,age,sex,look,shirtColor,line],i)=>({
        ...local('pine-kid-'+i,name,age,sex,look,{shirtColor,facial:0}),pineValley:true,libraryChild:true,line}))];
  }
  function meet(person){
    if(person?.libraryChild)return show(person.name,text('“'+person.line+'”'),[
      ['Play in the sandbox',sandbox,'sandbox'],['Pick out a book',FarmPineBooks.open,'books']]);
    return show('Louisa',text('“The little ones like the book about the egret. Halfway through I have to stop and let everybody run to the window.”'),
      [['Family storytime',()=>story(),'story'],['Children’s books',FarmPineBooks.open,'kids'],['Browse books',read,'books']]);
  }
  const done=['Leave',()=>closeModal(),'leave'];
  function puzzles(){
    const titles=['The egret in the reeds','A ferry full of bicycles','A moonlit carousel'];
    const i=FarmLife.get('pinePuzzle',0);
    return show('Puzzle Swap',text(titles[i]+' · '+[48,100,250][i]+' pieces. A tiny piece of tape holds the box shut.'),[
      ['Swap puzzles',()=>{FarmLife.set('pinePuzzle',(i+1)%titles.length);puzzles();},'swap'],done]);
  }
  function use(target){
    if(target.id==='desk')return meet();
    if(target.id==='nest')return story();
    if(target.id==='sandbox')return sandbox();
    if(target.id==='foosball')return FarmFoosball.table();
    if(target.id==='puzzles')return puzzles();
    if(target.id==='shelf'||target.id==='adult')return read();
    if(target.id==='quiet')return show('Sandpiper',text('A table by the window. All you can hear is somebody turning a very thin page.'),
      [['Choose a book',read,'books'],done]);
    if(target.id==='holds'||target.id==='computers'){
      const holds=target.id==='holds';
      return show(target.label,text(holds?'Each book has a strip of paper poking out of the top.':'A little green cursor blinks in the library catalog.'),
        [['Search the low shelves',FarmPineBooks.open,'kids'],['Reading room',read,'books'],done]);
    }
    return FarmPineBooks.open();
  }
  return {has,make,locals,use,meet};
})();
