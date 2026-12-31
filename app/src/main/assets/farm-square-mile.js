/* Follow the little brass door plates. Everything here belongs to the
   player's own story. Even the most persuasive pub landlord takes game coins. */
'use strict';
window.FarmSquareMile=(()=>{
  const {scene,show,canvas,text,fine,get,set,event,turn}=FarmPage;
  const ink='#241f35',walnut='#522939',oak='#9e5037',amber='#d68345',tan='#e9ae65',paper='#fff2cd',
    brass='#f5bd4e',cream='#ffda88',red='#bf3b42',wine='#71293b',green='#1d5b52',jade='#43877b',
    blue='#345074',sky='#7dbece',plum='#624863',iron='#54536c',steel='#858ca2',slate='#383c57';
  const names={
    ankles:'Shakespeare’s Ankles',arms:'The Queen’s Arms',pub:'The Cock and Gobbler',city:'St Paul’s · The choir',
    host:'The hostel · Bunk room',jewry:'Old Jewry · L’chaim',lane:'New Court · Dispatches',
    moorgate:'WeWork · Moorgate',eat:'EAT · The grill',tower:'The Tower · Raven keeper',
    bridge:'Tower Bridge · Engine room',wick:'Wickersham’s Clocks'
  };
  const ids=Object.keys(names),key=id=>id.slice('london-room-'.length);
  const has=id=>typeof id==='string'&&id.startsWith('london-room-')&&Object.hasOwn(names,key(id));
  const done=['Step away',()=>closeModal(),'done'];
  const play=notes=>FarmDevices.sound(notes);
  const cast={
    ankles:[
      ['Nell Wickersham',54,'Female',6,200,91,red,'down'],
      ['Len Twickenham',74,'Male',4,52,156,blue,'right'],
      ['Dot Deckless',69,'Female',8,115,156,green,'left'],
      ['Nat Bank',81,'Male',7,226,155,plum,'left']
    ],
    arms:[['Sid',68,'Male',4,90,156,red,'left']],
    pub:[['Mabs',61,'Female',10,185,145,green,'right']],
    host:[['Jo',27,'Female',8,190,110,jade]],
    city:[['Choirmaster',48,'Male',6,197,94,plum]],
    jewry:[['Esther',72,'Female',3,64,110,jade],['Ezra',74,'Male',7,99,142,plum],
      ['Ruth',77,'Female',1,128,121,wine],['Lev',68,'Male',11,165,139,green],
      ['Miriam',69,'Female',2,196,119,blue],['Yuri',52,'Male',8,232,86,'#6b7181','left']],
    moorgate:[['Glen',28,'Male',7,193,139,blue]],
    lane:[['Ruth',42,'Female',5,82,146,wine]],
    eat:[['Ben',24,'Male',9,202,101,red]],
    tower:[['Raven keeper',55,'Female',3,89,151,red]],
    bridge:[['Ed',63,'Male',6,189,122,blue]],
    wick:[['Alf Wickersham',76,'Male',7,94,134,green]]
  };
  function locals(id,local){
    const k=key(id);
    return cast[k].map(([name,age,sex,style,x,y,shirtColor],i)=>({
      ...local('mile-'+k+'-'+i,name,age,sex,style,{shirtColor,
        ...(age>62?{hairColor:age>72?'#e7d2b4':'#9e93a0'}:{}),
        ...(k==='ankles'&&i===1?{hat:2,hatColor:'#67493b',facial:3}:{}),
        ...(k==='ankles'&&i===2||k==='wick'?{glasses:8}:{}),
        ...(k==='jewry'&&i===1?{hat:2,hatColor:walnut,facial:3}:{}),
        ...(k==='jewry'&&i===3?{glasses:2,facial:1,hat:3,hatColor:ink}:{}),
        ...(k==='jewry'&&i===5?{hat:5,hatColor:'#727581'}:{}),
        ...(k==='tower'?{hat:5,hatColor:ink}:{})}),
      londonWalk:true,squareMile:k,patron:i
    }));
  }
  function dial(a,x,y,size,hour,minute=0){
    const {e,line,r}=a;
    e(x,y,size+2,size+2,ink);e(x,y,size+1,size+1,brass);e(x,y,size,size,paper);
    for(let i=0;i<12;i++){
      const u=i*Math.PI/6;
      r(x+Math.sin(u)*(size-1),y-Math.cos(u)*(size-1),1,1,walnut);
    }
    for(const [angle,len] of [[(hour+minute/60)*Math.PI/6,size*.5],[minute*Math.PI/30,size*.8]])
      line(x,y,x+Math.sin(angle)*len,y-Math.cos(angle)*len,ink);
    e(x,y,1,1,red);
  }
  // The terrace between the Cock and Old Jewry now has a working shop door.
  function shop(a,x,y){
    const {r,box,f,line}=a;
    box(x-56,y-84,112,83,oak,ink,tan);
    for(let j=0;j<10;j++)r(x-55,y-80+j*4,110,1,'#71373b');
    for(const dx of [-43,34])box(x+dx,y-106,9,21,oak,ink,amber);
    f([[x-63,y-82],[x-46,y-103],[x+46,y-103],[x+63,y-82]],slate);
    for(let i=0;i<4;i++)r(x-47-i*4,y-101+i*5,94+8*i,2,iron);
    for(const dx of [-40,-23,23,40])a.window(x+dx-6,y-77,12,22,true);
    box(x-59,y-45,118,45,green,ink,brass);
    box(x-11,y-33,23,31,oak,ink,tan);box(x-8,y-30,17,13,sky);
    r(x+6,y-15,2,2,cream);
    for(const dx of [-35,35]){
      box(x+dx-17,y-33,35,26,amber,walnut,brass);
      for(let i=-1;i<=1;i++)dial(a,x+dx+10*i,y-20,4,i+5,12);
    }
    dial(a,x,y-74,17,8,17);
    a.sign(x,y-50,'CLOCK REPAIRS',green);
    for(let i=0;i<3;i++)line(x-14-i,y-5+i,x+14+i,y-5+i,i===1?tan:walnut);
  }
  const pub=k=>['ankles','arms','pub'].includes(k);
  function make(id,t){
    const k=key(id),w=280,h=218,blocks=[],targets=[],motion=[],spawn={x:140,y:181};
    const floor=document.createElement('canvas');floor.width=w;floor.height=h;
    const a=FarmPlacesArt.kit(floor),{r,box,e,f,line,sign,table,books,rug}=a;
    const seats=cast[k].map(([,,,,x,y,,face])=>({x,y,face:face||'down',fixed:true}));
    if(k==='jewry'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      // Two beats in, two back, with a little turn on the offbeat.
      for(const [i,seat] of seats.entries()){
        if(!i||i===5)continue;
        const {x,y}=seat,d=i%2?1:-1;
        seat.fixed=false;
        seat.path=[{x,y},{x:x+9*d,y:y+3},{x:x+14*d,y:y-4},{x:x+3*d,y:y-5}];
      }
    }
    const block=(name,x,y,width,height)=>blocks.push({key:name,x,y,w:width,h:height});
    function stop(code,label,x,y,left,top,width,height){
      targets.push({kind:'look',id:code,label,x,y,londonWalk:true,squareMile:k,hitbox:{x:left,y:top,w:width,h:height}});
    }
    function desk(x,y,width){
      e(x,y,width/2+3,5,'#210e2666');
      table(x,y,width);block('counter',x-width/2,y-23,width,23);
    }
    const dark=pub(k)||['wick','tower','bridge'].includes(k);
    const colour={ankles:wine,arms:green,pub:'#684367',city:blue,host:jade,jewry:'#7d5348',moorgate:blue,
      lane:wine,eat:'#be5133',tower:slate,bridge:green,wick:'#464459'}[k];
    a.room(colour,'#ffdd9d22',0,62);
    a.plank(10,62,260,148,dark?['#572d39','#814039','#9a553b']:['#b76f4e','#da975d','#f1bc73']);
    if(['city','eat','bridge','tower'].includes(k)){
      const pal={city:['#ecce9e','#b38471','#7c6673'],eat:['#ffe4b6','#edb67a','#b77659'],
        tower:['#877e83','#807784','#484456'],bridge:['#446064','#394f5a','#273446']}[k];
      r(10,62,260,147,pal[2]);
      for(let j=0;j<13;j++)for(let i=0;i<16;i++)r(12+i*16,64+j*11,15,10,pal[(i+(k==='tower'?i%3:j))%2]);
    }
    for(const x of [9,264])box(x,9,7,199,dark?walnut:oak,ink,brass);
    for(const x of [20,259]){
      box(x-7,8,14,5,amber,ink,cream);box(x-5,12,10,48,oak,walnut,tan);r(x-3,13,2,45,amber);
    }
    function pane(x,width=35){
      box(x-3,13,width+6,41,walnut,ink,tan);box(x,15,width,36,t.night?slate:blue,ink,sky);
      for(let i=0;i<width-6;i+=7){
        const y=29+FarmArt.noise(x,i)%9;
        r(x+i+1,y,6,49-y,slate);r(x+i+2,y+2,2,3,cream);r(x+i+2,y+8,2,2,amber);
      }
      for(let i=0;i<3;i++)line(x+3+i*8,28,x+11+i*8,19,'#b3ede55c',2);
      r(x+1,32,width-2,2,walnut);r(x+Math.floor(width/2),16,2,34,walnut);
      box(x-5,50,width+10,5,oak,walnut,tan);
      motion.push((b,n)=>{
        for(let j=0;j<10;j++){
          const yy=17+(Math.floor(n*29)+FarmArt.noise(1,j))%29,xx=x+2+FarmArt.noise(x,j)%(width-4);
          if(yy<29||yy>33)b.line(xx,yy,xx-1,yy+3,'#d8f4ff91');
        }
      });
    }
    function lamp(x,y){
      r(x,4,1,y-4,ink);e(x,y+5,17,14,'#ffb34d25');e(x,y+4,10,9,'#ffd06138');
      box(x-4,y,9,10,brass,walnut,paper);r(x-2,y+2,4,6,paper);
      f([[x-8,y+1],[x,y-6],[x+8,y+1]],ink);r(x-6,y,13,1,amber);
      e(x,y+10,2,1,ink);
    }
    function glow(x,y){
      for(let i=5;i>0;i--)e(x,y,11*i,6*i,'#ffb34112');
    }
    function shelves(x,y,width,bottles){
      box(x,y,width,43,walnut,ink,amber);
      for(const v of [y+18,y+37]){
        if(bottles){
          for(let i=0;i<width-9;i+=7){
            const col=[jade,'#be5e34',red,'#aa9837',sky][FarmArt.noise(i,v)%5],u=x+3+i;
            const top=v-7-FarmArt.noise(v,i)%5;
            box(u,top,6,v-top,col);r(u+2,top-4,2,5,col);r(u+2,top-4,2,1,brass);
            r(u+1,top+3,4,3,paper);r(u+1,top+3,2,1,red);
          }
        }else books(x+3,v,Math.floor((width-5)/4));
        box(x+1,v,width-2,4,amber,ink,tan);
      }
    }
    function fire(x,y){
      box(x-20,y-44,41,45,oak,ink,amber);
      for(let i=0;i<9;i++){
        r(x-19,y-42+5*i,39,1,walnut);
        for(let j=0;j<3;j++)r(x-15+j*12+i%2*6,y-41+5*i,1,4,walnut);
      }
      box(x-24,y-47,49,6,walnut,ink,tan);box(x-15,y-26,31,27,ink,amber);
      r(x-21,y,43,3,ink);r(x-21,y,43,1,tan);
      motion.push((b,n)=>{
        b.e(x,y-5,26,16,'#ff783523');b.e(x,y-2,17,10,'#ff7d2842');
        for(let j=0;j<6;j++){
          const u=x-10+4*j,tip=y-10-Math.round(4*Math.sin(n*9+j))-j%2*6;
          b.f([[u-4,y-3],[u+1,tip],[u+4,y-3]],j%2?brass:'#ed6731');b.r(u,y-7,2,4,cream);
        }
        b.r(x-12,y-3,24,2,walnut);
      });
    }
    function pint(x,y,c){
      box(x+2,y-8,6,6,amber,cream);box(x-4,y-10,9,11,c,ink,cream);
      r(x-3,y-10,7,3,paper);r(x-2,y-7,1,5,tan);
    }
    function writing(x,y){
      box(x-10,y-30,21,10,paper,walnut,cream);
      for(let i=0;i<3;i++)r(x-8,y-27+i*2,9+i%2*5,1,steel);
      line(x+6,y-24,x+12,y-34,ink);line(x+9,y-29,x+13,y-35,red,2);
    }
    function machine(x,y){
      box(x-12,y-40,25,17,slate,ink,steel);r(x-10,y-38,21,12,blue);
      for(let i=0;i<4;i++)r(x-8,y-36+i*2,5+i%3*4,1,i%2?sky:cream);
      box(x-13,y-24,27,7,steel,ink,paper);for(let i=0;i<10;i++)r(x-9+i*2,y-21,1,2,ink);
    }
    function ledgerDesk(x,y,code,title,object){
      desk(x,y,60);object(x,y);stop(code,title,x,y+8,x-30,y-40,60,42);
    }
    if(pub(k)){
      const label={ankles:'SHAKESPEARES ANKLES',arms:'THE QUEENS ARMS',pub:'COCK AND GOBBLER'}[k];
      r(15,62,248,146,'#220f2c51');
      glow(58,106);glow(138,95);
      for(const x of [82,194]){
        glow(x,144);
        f([[x-10,62],[x+10,62],[x+39,153],[x-34,153]],'#ffe46c0d');
      }
      for(let i=0;i<2;i++)pane(34+i*178);
      shelves(82,12,115,true);
      if(k==='arms'){
        for(const x of [101,178]){
          f([[x-9,18],[x-9,9],[x-4,14],[x,7],[x+4,14],[x+9,9],[x+9,18]],brass);
          box(x-9,17,19,4,brass,walnut,cream);e(x,15,2,2,red);
        }
      }else if(k==='pub'){
        for(let i=0;i<18;i++){
          const x=35+12*i,y=6+Math.floor(Math.sin(i*Math.PI/17)*6);
          r(x,y,12,1,ink);
          f([[x+1,y+1],[x+10,y+1],[x+6,y+9]],i%3===0?red:i%3===1?cream:blue);
        }
      }
      for(const x of [74,204])lamp(x,25);
      sign(140,4,label,colour);
      for(const x of [28,249]){r(x,11,3,47,walnut);r(x+1,12,1,43,amber);}
      box(80,64,112,29,walnut,ink,tan);
      for(let x=83;x<189;x+=18){
        box(x,75,16,15,oak,walnut,amber);box(x+2,77,12,11,walnut,oak,amber);
        e(x+8,82,2,2,brass);r(x+8,81,1,1,paper);
        r(x+4,89,2,5,amber);
      }
      box(77,59,118,15,amber,ink,cream);r(79,70,113,2,oak);
      box(81,91,109,4,brass,walnut,cream);
      for(const x of [101,114,127]){
        box(x-3,51,6,15,brass,ink,cream);e(x,51,4,4,ink);e(x,51,3,3,red);r(x+2,55,5,2,tan);
      }
      pint(150,68,oak);pint(172,68,brass);
      block('bar',79,62,114,31);stop('bar','Order at the bar',139,101,77,48,117,46);
      rug(87,106,110,22,k==='arms'?[green,jade,brass]:k==='pub'?[slate,blue,sky]:[wine,red,brass]);
      for(const x of k==='ankles'?[83,194]:[58,215]){
        desk(x,158,48);pint(x-10,140,amber);pint(x+7,138,oak);
        r(x-22,143,43,1,tan);
        r(x-3,138,7,4,paper);
        for(const u of [x-18,x+8]){
          e(u+5,171,7,3,ink);box(u+2,164,6,7,oak);
          e(u+5,164,8,5,ink);e(u+5,163,7,4,colour);e(u+4,162,5,2,red);
        }
      }
      fire(50,101);block('hearth',29,81,42,21);
      if(k==='ankles'){
        stop('snug','Under the snug table',83,167,60,131,46,31);
        stop('book','The pub book',194,167,171,131,46,31);
        box(185,137,16,9,walnut,ink,tan);box(186,138,14,7,paper,amber);r(193,138,1,7,walnut);
        for(let i=0;i<3;i++)for(const x of [188,195])r(x,139+i*2,4,1,oak);
        motion.push((b,n)=>{
          if(get('maryshamFound'))b.dog('new-pub-dog',83,178,'right',Math.floor(n*2)%4);
          else{b.e(82,155,8,3,tan);b.e(89,155,4,4,paper);b.r(87,153,2,3,oak);b.r(91,155,2,1,ink);b.r(93,155,2,2,ink);}
        });
      }else if(k==='arms'){
        box(211,59,39,33,walnut,ink,tan);box(214,62,33,27,paper,ink);
        for(let y=66;y<=82;y+=4)line(216,y,244,y-1,amber);
        line(217,73,236,81,sky,3);
        line(225,64,225,73,red,2);line(225,73,237,84,red,2);
        for(const [x,y] of [[225,65],[225,73],[237,84]]){e(x,y,2,2,ink);e(x,y,1,1,paper);}
        stop('bus','The City bus map',230,100,211,59,39,33);
        box(204,127,19,10,paper,walnut);
        line(205,132,220,131,red);line(212,128,216,135,blue);
      }else{
        stop('darts','Darts · Double twelve',230,100,214,59,38,35);
        for(const [size,c] of [[16,ink],[14,paper],[12,red],[10,ink],[7,jade],[5,paper],[3,green],[1,red]])e(232,76,size,size,c);
        for(let i=0;i<12;i++)line(232,76,232+Math.cos(i*Math.PI/6)*13,76+Math.sin(i*Math.PI/6)*13,walnut);
      }
    }else if(k==='city'){
      for(const x of [39,82,198,241]){
        e(x,28,16,17,ink);box(x-16,26,33,29,ink);
        for(let i=-2;i<=2;i++){
          const v=16+i*i*2;
          r(x+i*6-2,v,5,52-v,[blue,red,brass,jade,blue][i+2]);
          for(let j=0;j<3;j++)r(x+i*6-2,v+5+7*j,5,2,cream);
        }
        f([[x-10,57],[x+10,57],[x+30,119],[x+10,119]],'#ffd86c44');
      }
      box(103,11,74,70,walnut,ink,tan);
      for(let i=-6;i<=6;i++){
        const x=138+i*5,y=20+Math.floor(Math.abs(Math.sin(i*.47))*16);
        box(x,y,5,61-y,brass,walnut,paper);r(x+1,y+2,1,57-y,paper);r(x+1,54,3,3,ink);
      }
      for(let i=0;i<18;i++){r(112+3*i,64,2,7,paper);if(i%4)r(113+3*i,64,2,3,ink);}
      block('organ',103,54,74,27);stop('organ','Play the organ',140,91,104,18,72,64);
      for(let y=103;y<=170;y+=28)for(const x of [32,177]){
        box(x,y-12,71,16,oak,walnut,tan);r(x+3,y-8,65,2,amber);r(x+3,y,65,2,walnut);
        block('pew',x,y-9,71,14);
      }
      for(const x of [113,163])r(x,92,4,95,brass);
      r(117,92,46,95,wine);
      for(let i=0;i<10;i++)e(140,98+9*i,2,2,brass);
    }else if(k==='host'){
      pane(124);lamp(90,29);lamp(187,29);sign(140,43,'BUNKS',green);
      for(const x of [34,200])for(const y of [90,158]){
        for(let j=0;j<2;j++){
          const u=y-54+28*j;
          box(x,u,46,22,j?jade:blue,ink,sky);
          box(x+3,u+4,10,12,paper,ink,cream);
          for(let a=0;a<4;a++)r(x+18+6*a,u+2,2,18,'#ffffff36');
        }
        for(const i of [0,43,31])box(x+i,y-56,4,57,oak,ink,tan);
        for(let j=0;j<6;j++)r(x+34,y-44+7*j,10,2,tan);
        block('bunk',x,y-34,47,35);
      }
      ledgerDesk(140,105,'register','Hostel register',writing);
      box(113,145,53,18,walnut,ink,amber);r(115,147,49,12,'#cb714a');a.text(140,150,'OUT AT 8',paper);
    }else if(k==='moorgate'||k==='jewry'||k==='lane'||k==='eat'){
      if(k==='moorgate'||k==='eat'){
        for(const x of [34,87,140,193])pane(x,46);
        sign(140,9,k==='eat'?'EAT':'120 MOORGATE',colour);
      }else{
        shelves(29,12,82);pane(123);shelves(170,12,82);
      }
      if(k==='eat'){
        box(43,60,151,36,iron,ink,paper);box(45,63,147,19,sky,ink,paper);
        for(let i=0;i<7;i++){
          const x=51+i*20;
          f([[x,77],[x+12,67],[x+12,77]],paper);r(x+1,75,12,2,green);r(x+1,78,12,2,amber);
        }
        block('counter',43,62,151,34);
        stop('grill','Order a panini',113,105,44,61,150,35);
        for(const x of [60,212]){desk(x,159,58);pint(x-9,139,red);r(x+3,133,16,9,paper);r(x+5,136,11,2,green);}
        stop('press','Turn the sandwich',213,168,185,130,54,29);
      }else if(k==='moorgate'){
        for(const [x,y] of [[48,102],[132,106],[236,102],[57,165],[222,167]])desk(x,y,51);
        for(const x of [48,236])machine(x,102);
        machine(132,106);stop('desk','Use a hot desk',132,114,107,66,51,40);
        books(38,146,9);stop('book','Sudocode',57,173,29,128,57,37);
        writing(222,167);stop('meeting','Conference room booking',222,175,195,131,57,36);
      }else if(k==='jewry'){
        // Brass lamps, a carved aleph, and an open Torah on the reading desk.
        box(111,9,58,50,walnut,ink,brass);box(114,12,52,44,blue,walnut,cream);
        box(117,15,46,38,'#243053',ink,brass);
        const letter=floor.getContext('2d');
        letter.save();
        letter.fillStyle=cream;letter.font='bold 39px serif';letter.textAlign='center';
        letter.direction='rtl';letter.fillText('א',140,46);
        letter.restore();
        for(const x of [98,182])lamp(x,19);
        const navy='#304470';
        box(76,110,134,64,wine,ink,cream);box(79,113,128,58,navy,brass);
        for(let i=0;i<12;i++)for(const y of [116,166])r(82+i*11,y,4,2,cream);
        for(const n of [14,22,31]){
          line(143-n,143,143,143-n/2,brass);line(143,143-n/2,143+n,143,brass);
          line(143-n,143,143,143+n/2,brass);line(143,143+n/2,143+n,143,brass);
        }
        desk(140,88,69);r(111,68,58,20,navy);r(112,86,56,2,brass);
        box(118,61,45,21,paper,walnut,cream);
        for(const x of [119,161]){
          box(x-2,55,5,33,amber,walnut,tan);e(x,54,3,3,brass);e(x,87,3,2,brass);
          r(x-2,60,5,23,cream);r(x,60,2,23,paper);
        }
        for(let j=0;j<7;j++)for(const x of [124,136,148]){
          r(x,64+2*j,9-j%3,1,walnut);r(x+3+j%4,64+2*j,1,1,paper);
        }
        stop('torah','Read the Torah scroll',140,98,108,53,64,36);
        desk(47,163,49);box(28,138,38,19,paper,walnut);
        line(30,143,62,153,blue,2);line(40,140,43,156,red);
        stop('chart','Print a street map',47,173,22,128,50,35);
        motion.push((b,n)=>{
          const pulse=Math.floor(n*282/120);
          for(const x of [90,190]){
            const v=(pulse+(x===90?0:4))%8,u=x+v;
            b.e(u,92-v,2,1,ink);b.r(u+1,86-v,1,7,ink);b.r(u+2,86-v,3,1,ink);
          }
          if(pulse%12<6)b.sign(142,157,'L CHAIM',wine);
        });
      }else{
        ledgerDesk(140,109,'post','Sort the post',writing);
        for(const x of [39,199]){
          for(let j=0;j<5;j++)for(let i=0;i<4;i++){
            box(x+12*i,57+8*j,12,8,walnut,ink,amber);r(x+3+12*i,61+8*j,7,2,paper);
          }
          block('boxes',x,61,49,37);
        }
        for(const x of [42,198]){a.crate(x,139,'POST');block('chest',x,146,34,19);}
      }
    }else if(k==='tower'){
      pane(48);pane(193);
      for(const x of [79,133,187]){box(x-12,10,24,42,walnut,ink,amber);r(x-1,16,3,26,steel);r(x-7,35,15,3,brass);r(x,38,1,8,paper);}
      sign(140,49,'THE KEYS',wine);
      for(const x of [48,225]){
        if(window.FarmMaterials?.prop('limestone',x,162,{block:'stone',w:30,h:97,size:2,label:'Pillar'})===false)continue;
        box(x-15,65,30,96,iron,ink,steel);
        for(let y=71;y<160;y+=9)r(x-14,y,28,2,slate);
        block('stone',x-15,72,30,90);
      }
      desk(140,119,66);stop('raven','A pocket full of keys',140,129,107,74,66,45);
      motion.push((b,n)=>{
        const x=137+Math.round(Math.sin(n)*9);
        b.e(x,91,9,6,ink);b.e(x+5,84,5,5,ink);b.r(x+6,83,1,1,paper);b.r(x+9,85,4,1,ink);
        b.line(x-5,92,x-13,88,slate,3);b.r(x+7,89,1,6,brass);b.r(x+8,93,3,2,brass);
      });
    }else if(k==='bridge'){
      pane(123);sign(140,52,'ENGINE ROOM',green);
      for(const x of [58,220]){
        box(x-24,11,47,103,green,ink,jade);
        for(let y=21;y<113;y+=23)box(x-25,y,49,6,brass,ink,cream);
        dial(a,x,34,12,2,31);block('boiler',x-25,61,49,53);
        motion.push((b,n)=>{
          for(let i=0;i<4;i++){
            const angle=n+i*Math.PI/2;b.line(x,85,x+Math.cos(angle)*17,85+Math.sin(angle)*17,brass,2);
          }
          b.e(x,85,4,4,red);
        });
      }
      desk(140,143,65);box(119,110,43,15,iron,ink,steel);
      for(const x of [126,140,154]){line(x,121,x+3,106,paper,2);e(x+3,105,4,4,red);}
      stop('lever','Work the bridge',140,152,108,98,63,45);
    }else if(k==='wick'){
      for(let i=0;i<6;i++)dial(a,41+39*i,32,13,1+2*i,i*7);
      for(const x of [44,224]){
        box(x-17,63,34,93,walnut,ink,tan);box(x-10,95,20,49,ink,oak,tan);
        dial(a,x,78,11,8,17);block('clock',x-17,66,34,89);
        motion.push((b,n)=>{const u=x+Math.sin(4*n)*5;b.line(x,98,u,135,brass);b.e(u,135,4,5,brass);});
      }
      desk(140,113,69);stop('clock','Mend the hall clock',140,122,105,66,69,47);
      motion.push(b=>dial(b,140,87,14,8,get('wickFixed')?17:12));
    }
    box(113,192,54,19,oak,walnut,tan);sign(140,195,'OUT',green);
    targets.push({kind:'portal',id:'exit',to:'london-city',dir:'down',label:'Back to the pavement',
      x:140,y:201,arrival:spawn,hitbox:{x:113,y:192,w:54,h:23}});
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {name:names[k],w,h,bounds:{x:17,y:63,w:246,h:141},spawn,seats,targets,blocks,spots:{},
      paint(d,p,n){
        d.drawImage(floor,0,0);
        const b=FarmPlacesArt.kit(d.canvas);
        for(const draw of motion)draw(b,still?0:n);
      }};
  }

  // The bar, the table and the three regulars all know a different bit of
  // the same piece of local geography. A round is optional. So is paying.
  const lines=[
    [],
    [
      '“Oi! Mind me titfer, sunshine. That’s a perfectly good hat you’re proposing to park your Westminster Abbey on.”',
      '“I took the missus up the West End for our ruby wedding. Coming back she says, ‘Len, it’s been forty years. You can take your hand off the bell cord.’”',
      '“What d’you mean, am I local? I helped dig the diversion they put in while they was thinking about doing the roadworks.”'
    ],
    [
      '“Well, strike a light. In you come, bold as the brass monkeys on the Mansion House, and straight in my draught. Shift your elbow, there’s a dear.”',
      '“I said to him, ‘You can stick your bleedin’ contactless up your Elephant and Castle.’ I was tapping out, wasn’t I? The man was an estate agent.”',
      '“I gave my Bert a proper East End send-off. Three black cabs, a lock-in and a row about the route. Lovely. He rang from Clacton to say he’d arrived.”'
    ],
    [
      '“You can always tell a visitor. Stops halfway down the apples and pears to decide whether he’s going up ’em or coming down ’em.”',
      '“Popped into the City for a quiet half. Still here, ain’t I? Decimalisation’s been and gone and I’ve still got the other half to go.”',
      '“Stood outside Fenchurch Street for two hours in me best whistle waiting for a black cab. Feller finally draws up. ‘Where to?’ ‘Somewhere dry, you magnificent bastard.’”'
    ]
  ];
  const clue=[
    '',
    '“Twickenham? That’s me. Len Twickenham. Used to drive the 15. Had to pack it in when I started turning round to see who was calling me.”',
    '“Old Jury. With a U, love. Twelve good men and true, and every last one of ’em wrong. They’ve sent me the summons five times. Five!”',
    '“Bank. Nat Bank. Middle name’s West. Dad went down the register office after a very long lunch and Mum never spoke to him again.”'
  ];
  const toastLines=[
    '',
    '“To the dear departed!” Len lifts his glass. “The 8.17 out of Liverpool Street. She’s only just gone.”',
    '“Here’s to the Wickershams and the Decklesses. First lot pull the pints, second lot pull the other one.” Dot clinks your glass twice, once for Bert.',
    '“To the Bank of England!” Nat takes a thoughtful sip. “And may they never find out what happened to the pen.”'
  ];
  function drinkMenu(){
    const drinks=[['Ginger beer',3,amber],['Lime and soda',2,jade],['Tap water',0,sky]];
    if(FarmLife.role!=='luna'&&!FarmLife.visiting&&FarmLife.profile?.age!==0&&
       (Number(FarmLife.profile?.age)>=18||['jason','ramya','mei','mark','susie'].includes(FarmLife.role)&&FarmLife.profile?.age==null))
      drinks.unshift(['A pint of Old Blank Verse',4,oak]);
    const page=show('Nell Wickersham',text('“Keep your hair on. It’s only last orders for the previous evening.”')+
      fine('Drink here · £'+(state.farm?.coins??1000)+' in game'),drinks.map(([name,price,col],i)=>[
        name+(price?' · £'+price:' · Free'),()=>{
          if(!page.isConnected)return;
          if((state.farm?.coins??1000)<price)return toast('“I’ll do you a water, love.”');
          if(price&&!FarmOutings.persist(f=>{f.coins=(f.coins??1000)-price;}))return;
          set('anklesGlass',name);
          const root=show('A place in the snug',canvas(164,54,'Four glasses meet on the oak table')+
            text('“Move your great flamin’ overcoat, Len. We’ve company.” Nell slides you a glass. Who gets the first cheers?'),
            cast.ankles.slice(1).map(([full],j)=>[full,()=>cheers(j+1),'cheers-'+(j+1)]).concat([done]));
          FarmPage.animate(root,(p,i,d)=>{
            const a=FarmPlacesArt.kit(d.canvas);
            a.plank(0,0,164,54,[walnut,oak,amber]);
            const shift=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.max(0,7-i);
            for(let j=0;j<4;j++){
              const x=82+Math.round((j-1.5)*(17+shift*3)),y=11+(j%2)*7;
              a.e(x+3,y+25,13,3,'#421e2e7f');a.box(x+5,y+5,9,14,oak,paper);
              a.box(x-8,y,17,25,[col,brass,red,oak][j],ink,paper);a.r(x-5,y+3,2,19,cream);
              a.r(x-7,y-2,15,6,paper);a.e(x+1,y-2,5,3,paper);
            }
            if(!shift)for(let j=-1;j<=1;j++)a.line(82+j*3,8,82+j*6,3,cream);
          },110);
          play([7,12]);
        },'pour-'+i
      ]));
  }
  function cheers(i){
    if(!get('anklesGlass'))return drinkMenu();
    set('anklesGlass',null);
    scene(cast.ankles[i][0],toastLines[i],[['Stay for a natter',()=>regular(i),'natter'],done]);
  }
  function regular(i){
    const name=cast.ankles[i][0];
    scene(name,turn('ankles'+i,lines[i]),[
      ['Which way to Marysham?',()=>{
        const bits=(Number(get('anklesClues',0))|1<<(i-1))&7;
        set('anklesClues',bits);
        scene(name,[clue[i],bits===7?'All three of them look down. Something thumps twice against the underside of the left table.':'Nell calls from the bar. “Between Twickenham and Old Jewry! Bank’s just to the right!”'],
          [['What about the spelling?',()=>scene(name,[
            '“Spell it? I can hardly pronounce it and I’ve been there since opening time.”',
            '“You heard the woman. Old Jury. None of your Poultry or Cheapside in here. Unless you count Len.”',
            '“It’s Marysham. All one word. Except when she won’t come, then it’s two, and the first one’s usually bloody.”'
          ][i-1],[done]),'spell'],done]);
      },'marysham'],
      get('anklesGlass')?['Raise your glass',()=>cheers(i),'toast']:['Get a drink with the regulars',drinkMenu,'round'],
      ['Give as good as you get',()=>scene(name,[
        ['“Shift your syrup, Len. I can’t see the darts.”','“Syrup of figs! Wig! Cheeky little sod. That’s all my own.” He tips it forward to prove it. It stays on the table.'],
        ['“Blimey, Dot. Does your tongue come with a day return?”','“No, pet. Single to Barking. Been there since Michaelmas.” She moves her handbag so you can sit.'],
        ['“You’re having a giraffe, Nat.”','“I was. Went up to five quid a pint. I’m on the rhinoceros now.”']
      ][i-1],[['Another one',()=>regular(i),'again'],done]),'backchat'],done
    ]);
  }
  function snug(){
    if(get('maryshamFound'))return scene('Marysham',turn('ankles-dog',[
      'Marysham rests her chin on your shoe. The rest of the pub can shout as much as it likes.',
      'Len bends down. “All right, Duchess?” She gives him exactly one ear.'
    ]),[['Scratch behind that ear',()=>scene('Marysham','The furious little tail knocks a spoon off the next table. “Order!” bellows Dot.',[done]),'pat'],done]);
    const bits=Number(get('anklesClues',0))&7;
    if(bits!==7)return scene('Under the table','Something warm has settled on your foot. Ask '+cast.ankles.slice(1)
      .filter((_,j)=>!(bits&(1<<j))).map(([n])=>n.split(' ')[0]).join(', ')+' for directions to Marysham.',[done]);
    scene('Mind the gap','Between Len Twickenham and Dot “Old Jury” Deckless, with Nat Bank just to the right, a wet black nose is sticking out of a scarf.',[
      ['“Oi! Marysham!”',()=>{
        set('maryshamFound',true);
        event('ankles-marysham','I found Marysham between Twickenham and Old Jury. She sat on my foot.');
        play([2,7,9,14]);
        scene('Marysham · Entirely within Zone One',['A terrier comes clattering out. Half the pub says “There she is!” and the other half says “Shut that bloody door!”',
          'Nell gets a towel. “Named after my mum. She used to sit there too.”'],[done]);
      },'call'],done
    ]);
  }
  function bar(k){
    if(k==='ankles')return scene('Nell Wickersham',get('maryshamFound')?
      '“There you are, love. Keep your feet still. Her ladyship’s had a long walk.”':
      '“Oi! Shut the bleedin’ weather, will you? If you’re after Marysham, she’s between Twickenham and Old Jewry. Bank’s just to the right. Clear as mud?”',
      [['Have a drink with the regulars',drinkMenu,'round'],FarmLondon.snackOption(k),['Read the slate',()=>use({squareMile:k,id:'book'}),'slate'],done]);
    if(k==='arms')return scene('Sid · Off duty','“Bus replacement service? I’m the original bus, mate. You’ll have to replace me first.”',[
      ['Look at the beer mat',()=>use({squareMile:k,id:'bus'}),'bus'],FarmLondon.snackOption(k),done]);
    scene('Mabs','“Crisps are in! Four hundred and ninety-odd years late. Had to give the driver directions from the Great Fire.”',[
      ['Throw a dart',()=>dart(),'darts'],FarmLondon.snackOption(k),done]);
  }
  function dart(left=24){
    const results=[['Single 8',8],['Double 12',24],['Double 8',16]];
    const root=show('Mabs · Darts',canvas(160,50,'The dartboard and chalk score')+
      text(left===24?'“Two darts. Exactly twenty-four. Finish on a double. If you hit the dog, you’re barred.”':'“One dart. '+left+' left. Don’t lean.”'),
      results.map(([label,value],i)=>[label,()=>{
        if(value===left&&i>0){
          event('mile-darts','I checked out at the Cock and Gobbler.');
          play([0,5,7,12]);scene('Game shot','“Beginner’s luck.” Mabs wipes your score off. Underneath is a much older score. It’s hers. It’s a seven.',[done]);
        }else if(left===24&&left>value)dart(left-value);
        else scene('Bust','Mabs marks the wall beside the board. “That’s where you’d have hit if you’d missed.”',[['Again',()=>dart(),'retry'],done]);
      },'dart-'+i]).concat([done]));
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.r(0,0,160,50,green);
    for(const [sz,c] of [[23,ink],[21,paper],[19,red],[17,ink],[11,jade],[9,paper],[4,red],[2,green]])a.e(40,25,sz,sz,c);
    for(let j=0;j<16;j++)a.line(40,25,40+Math.sin(j*Math.PI/8)*19,25+Math.cos(j*Math.PI/8)*19,walnut);
    a.text(111,8,'LEFT',paper);a.text(111,22,String(left),paper,3);
  }
  function organ(sequence=''){
    const bells=['Low C','G','High C'],melody=[0,7,12];
    if(sequence==='0121'){
      event('mile-choir','I played the choir’s answer under the dome.');
      play([0,7,12,7,null,5,9,12,7]);return scene('Under the dome','From a long way overhead, a child’s voice sings back a different answer. The choirmaster grins.',[done]);
    }
    if(sequence.length>=4)return scene('The last note hangs in the air','“Different hymn, I think.”',[['Start over',()=>organ(),'again'],done]);
    scene('St Paul’s · Organ',['Play low C, G, high C, then G again.',sequence?sequence.split('').map(i=>bells[+i]).join(' · '):'Four empty bars.'],
      bells.map((name,i)=>[name,()=>{play([melody[i]]);organ(sequence+i);},'key-'+i]).concat([done]));
  }
  function bridge(step=0){
    const lines=['A mast approaches. Shut the roadway, raise the leaves, then let the barge through.',
      'The last black cab rattles across. The gates click shut.','Water drains from the ironwork. The mast clears the opening.',
      'The barge is through. Lower the bridge and open the gates.','Two long blasts from the tug. Traffic starts to move.'];
    const next=['Close the gates','Raise the bridge','Signal the tug','Lower and reopen'];
    const root=show('Tower Bridge',canvas(184,73,'The bascules and a tug passing through')+text(lines[step]),[
      step<4&&[next[step],()=>{play(step===2?[0,null,0]:[4,2]);bridge(step+1);},'next'],
      step<2&&['Sound the horn',()=>{play([-7,-7]);toast('A gull answers.');},'horn'],
      step===4&&['Again',()=>bridge(),'again'],done
    ]);
    if(step===4)event('mile-bridge','I raised Tower Bridge for a red tug.');
    FarmPage.animate(root,(_,i,d)=>{
      const a=FarmPlacesArt.kit(d.canvas),{r,e,line,box}=a;
      const u=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,i/15);
      const lift=step<2?0:step===2?u:step===3?1:1-u;
      r(0,0,184,73,sky);r(0,54,184,20,blue);
      for(let j=0;j<14;j++)r(j*13,56+(j*7)%15,8,1,sky);
      r(0,44,185,6,slate);r(55,44,74,9,sky);
      for(const x of [49,135]){
        box(x-9,13,19,45,tan,ink,paper);a.f([[x-10,14],[x,0],[x+10,14]],ink);
        for(const y of [18,29,40])box(x-4,y,9,8,blue);
        const sign=x<92?1:-1;
        line(x+7*sign,47,x+7*sign+Math.cos(lift*1.18)*34*sign,47-Math.sin(lift*1.18)*34,slate,4);
      }
      r(55,17,74,5,blue);r(55,18,74,2,paper);
      const x=step<3?79:step===3?79+u*31:110;
      r(x,33,2,25,ink);r(x+2,34,7,4,red);box(x-6,48,13,9,paper);box(x-10,55,21,6,red);
      e(x,61,12,1,sky);
      if(step===1||step===2||step===3)for(const x of [28,153])r(x,36,2,8,red);
    },90);
  }
  function clock(n=12){
    const solved=n===17;
    if(solved){set('wickFixed',true);event('mile-clock','Wickersham’s hall clock struck the right minute.');play([0,4,7,12]);}
    const root=show('Alf Wickersham',canvas(161,51,'A brass clock at eight '+n)+
      text(solved?'“Eight seventeen. Spot on. Bus is late, naturally.”':'“Set it to 8.17. The big ratchet moves three minutes forward. The little one goes back one.”'),
      solved?[done]:[['Wind +3',()=>clock((n+3)%60),'wind'],['Ease back −1',()=>clock((n+59)%60),'reverse'],done]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.plank(0,0,161,51,[walnut,oak,amber]);dial(a,41,25,21,8,n);
    a.sign(115,18,'8 '+String(n).padStart(2,'0'),green);
  }
  const odds={
    bus:['The Queen’s Arms','“I start at Bank and go straight up the map. Where am I, clever clogs?”','Moorgate','Tower Hill',
      '“Right. Pop that beer mat in your pocket. That’s your season ticket.”','“East, that is. I said up. You’ve got your pint on the compass.”'],
    post:['New Court · Dispatch desk','A runner wants the parcel for the clockmaker. Which pigeonhole?','The Wickershams','The Decklesses',
      'The wax is still warm. The runner has already gone.','Dot returns it marked “Haven’t got the time.”'],
    raven:['The Tower · Lost property','The raven has stolen the keeper’s keys. He drops a button to show you how trading works.','Offer a brass button','Ask very politely',
      'The ring lands in your palm. He keeps both buttons.','“Very politely!” says the raven, considerably less politely.'],
    press:['The sandwich press','The top is done. The bottom is a matter for a different department.','Turn it over','Apply for a permit',
      'Two golden stripes. Ben tears up the form and shakes your hand.','A fresh form slides out. Application for Permission to Apply.'],
    meeting:['Room 12 · All hands','The agenda has one entry. “Can we do this by email?”','Cancel the meeting','Book a follow-up',
      'The room is suddenly free. Somebody starts playing the piano on a laptop.','You now have two meetings about having fewer meetings.']
  };
  function use(o){
    const k=o.squareMile,code=o.id;
    if(code==='bar')return bar(k);
    if(code==='snug')return snug();
    if(code==='book')return k==='moorgate'?FarmWeBooks.open('sudocode'):
      scene('The pub book',['TO BE, OR TWO FOR THE PRICE OF ONE?','A paw print in gravy. Beneath it somebody has written, “If lost, ask Twickenham, Old Jury and Bank.”'],[FarmLondon.snackOption(k),done]);
    if(code==='darts')return dart();
    if(code==='organ')return organ();
    if(code==='register')return FarmLondon.use({id:'host',inside:true},FarmDay.time());
    if(code==='desk')return FarmLife.open('laptop');
    if(code==='grill')return scene('EAT · Hot off the press','“Did you want the other side done as well?”',[FarmLondon.snackOption(k),done]);
    if(code==='torah')return scene('The Torah scroll',[
      'בְּרֵאשִׁית בָּרָא אֱלֹהִים',
      'Esther follows the first words with a silver pointer. “We finish the last line each year. Then we start again with this one.”'
    ],[['Read Genesis',()=>FarmWeBooks.open('genesis'),'genesis'],['Why an aleph?',()=>scene('א · Aleph',
      '“First letter of the alphabet,” Esther says. “But look. The Torah begins with the second one, bet.”',[done]),'aleph'],done]);
    if(code==='chart')return scene('Old Jewry · The print room','Esther inks the Thames in blue and presses the sheet into your hand.',[
      ['Unfold the map',()=>FarmLondon.map(),'map'],['Old Jewry',()=>scene('A street name','The street remembers the Jewish community who lived here in medieval London.',[done]),'street'],done]);
    if(code==='lever')return bridge();
    if(code==='clock')return clock(get('wickFixed')?17:12);
    const [title,line,yes,no,good,bad]=odds[code];
    scene(title,line,[[yes,()=>{event('mile-'+code,good);play([7,12]);scene(title,good,[done]);},'yes'],
      [no,()=>scene(title,bad,[['Try again',()=>use(o),'again'],done]),'no'],done]);
  }
  function meet(p){
    const k=p.squareMile;
    if(k==='jewry'){
      const lines=[
        '“L’chaim! To life! My sister promised she’d only dance for one song. So we keep changing the tune without stopping.”',
        '“My daughter has chosen somebody. I promised not to interfere. How many questions can a father ask before it becomes interfering?”',
        '“He’s already asked me twelve questions. I’m the one who introduced them.”',
        '“Step in, step out, turn. If your left foot is busy, borrow somebody else’s.”',
        '“We were one chair short. I put the chairs away. Now we have a dance.”',
        '«Что-то я в них не уверен…»'
      ];
      const toast=()=>{FarmScore.listenHere();FarmScore.repeat('lchaim');scene('L’chaim!',[
        '“To life!” The clarinet holds a note. Everyone waits. Even the man in gray lifts a heel.'
      ],[done]);};
      return scene(p.name,lines[p.patron],[
        p.patron===1&&['Ask what she said',()=>scene('Ezra','“She asked me if I liked him. I do. Now what am I supposed to worry about?”',[done]),'daughter'],
        p.patron===5?['Ask him to dance',()=>scene(p.name,'«Ладно. Только один танец.»  Just one dance, he says.',[done]),'dance']:
          ['L’chaim! · Join the dance',toast,'toast'],done]);
    }
    if(k==='ankles'&&p.patron)return regular(p.patron);
    const id={ankles:'bar',arms:'bar',pub:'bar',host:'register',eat:'grill',jewry:'chart',moorgate:'meeting',
      city:'organ',lane:'post',tower:'raven',bridge:'lever',wick:'clock'}[k];
    return use({squareMile:k,id});
  }
  return {ids,has,key,make,locals,shop,use,meet};
})();
