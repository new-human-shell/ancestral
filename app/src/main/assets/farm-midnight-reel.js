/* Could you hold that a minute? Eight tiny motion studies for the wall
   behind Halfway Grocery. Only drawn hands and props. No camera, media
   library, network, microphone or saved images. Four bits per exposure. */
'use strict';
window.FarmMidnightReel=(()=>{
  const G=()=>FarmMidnight,A=()=>FarmMidnightArt,D=()=>FarmMidnightNights,B=()=>FarmMidnightAlley;
  // These are invitations from the makers, not photographs of passersby.
  const studies=[
    ['Jing Lin','Part','“Here, catch my hand. The curtain’s going to stick. If it opens all the way I’ve done it wrong.”',
      ['She puts a thumb in the fold.','The curtain catches.','There’s just room for a paper ear.'],
      ['“Oh, I know where I can use this piece.” Jing takes the smallest of the scraps.','“I’ll put it at the beginning. You can see him thinking about it.”'],
      '#efb38a','#8f71a7'],
    ['Breezy','Strike','“The little bit where it leaves my finger. You’ll have to look fast. Or take forty feet of film, I suppose.”',
      ['A finger holds the clapper still.','It crosses a very small space.','The bell is still going.'],
      ['Breezy takes off the headphones. “I keep thinking somebody’s there.”','There’s a new mark on the weather map. BELL, 7 TO 9.'],
      '#b76a49','#c65556'],
    ['Susie','Pin','“You can have the right hand. I’ve got the spare pins in the other one.” When she gets to the line she’s got one in her mouth too.',
      ['Her thumb opens the jaws.','The paper turns in the wind.','One corner gets caught.'],
      ['“See the tree?” she says. “I must have taken two hundred pictures of that tree, trying to get it out of the way.”','Susie takes the print down again. Somebody on a bike is waiting to see the back.'],
      '#efb18e','#b34c56'],
    ['Ruth','Hang','Ruth has a little umbrella of her own. “It fits either way, but there’s a way I like it.”',
      ['She lifts it clear of the rack.','The handle goes around the peg.','A thread of water comes off the point.'],
      ['The next umbrella goes in facing exactly the same way.','Ruth takes it right back out. “That’s my bus.”'],
      '#cf9667','#6a677d'],
    ['Eli','Turn','“Jing was going to ask the class how long you had to stand here before you counted as in. It’s been three years.”',
      ['The card says COME IN.','For an instant you can only see the edge.','The card says BACK IN FIVE.'],
      ['“Somebody’s going to have to turn the little tree around too.”','On the other side of the reading room somebody holds up the other side of the card.'],
      '#8c5138','#46689a'],
    ['Mark','Coast','Mark gets a hand under the wheel. “There’s a point where you can’t tell whether I’m making it turn or it’s doing that to me.”',
      ['He gets the wheel spinning.','His finger and the wheel go the same way.','The wheel carries on alone.'],
      ['For the next take he holds down one note on the piano until the wheel stops.','He brings a sleeve down off the shelf. “I’ve got something that goes at this speed.”'],
      '#df9f79','#46887d'],
    ['Avery','Keep','“Don’t tell me which half you’re going to keep.” Avery makes the tiniest nick between the two stubs.',
      ['The two numbers match.','The last piece of paper stretches.','The stubs slide apart.'],
      ['From the back row you can still read the number on the ticket.','The little white bits show up beautifully on the screen.'],
      '#ffd0b4','#355d6c'],
    ['Mavis','Point','“I always say I’ll put some tape over this light. It shines in the driver’s eyes if you hold it up too high.” She holds it up.',
      ['The light falls on the pavement.','It comes level with the bottom row.','The first bus out is under her thumb.'],
      ['“I never knew they printed the Sundays underneath.”','Somebody’s drawn an arrow pointing to where the bus actually stops.'],
      '#cf9667','#c78141']
  ];
  const read=()=>G().read().film||{frames:{},order:[]};
  const put=delta=>G().write({film:{...read(),...delta}});
  const own=i=>G().read().done?.[i]!==undefined;
  const visible=()=>studies.map((_,i)=>i).filter(own);
  const line=(i,n)=>studies[i][3][n<2?0:n<5?1:2];
  const number=i=>D().parcels[i][3];
  const count=()=>read().order.length;
  const ready=()=>count()===8;
  const still=(i,v)=>({height:123,label:studies[i][1]+'. '+line(i,v),paint:a=>frame(a,i,v)});
  function peg(i){
    if(!own(i))return null;
    return [read().frames[i]===undefined?'Hold it a minute':'Look through the camera',()=>visit(i),'camera',
      'A tiny film · '+studies[i][0]];
  }
  function invite(){
    if(!visible().length)return null;
    return [count()?'The cutting table':'A film for the wall',desk,'reel',count()?count()+' of 8 pieces':'Susie has a box camera'];
  }
  function arrive(i){
    const area=FarmGame.inspect().area,destination=D().parcels[i][0];
    if(area===destination)return visit(i);
    G().go(destination,'halfway-'+i);
  }
  function desk(){
    const g=G(),s=read(),n=s.order.length,opportunities=visible().filter(i=>s.frames[i]===undefined);
    const where=s.order[0]??opportunities[0]??0;
    g.panel('Hold it a minute',n?strip():still(where,2),[
      !n?'Susie hands you a box with a crank. “It does about seven seconds if I thread it. Ten if you let Jing do it.”':
        n<8?'Jing clips the lengths together in the order you bring them in. The part you chose stays on the screen just a little longer.':
        'Eight lengths of film. Jing holds one end while you wind the other.',
      n<8?'The people at the green pegs will show you what they’d like you to film when you bring them a parcel.':
        s.on?'You can see it from the folding chair out back.':'There’s a white wall on the loading bay.'
    ],[
      n&&['Thread the projector',()=>watch(0),'project',n===8?'One minute':n+' short scenes'],
      ready()&&[s.on?'Turn off the lamp':'Leave it running on the wall',()=>{put({on:!s.on});desk();},'wall'],
      ready()&&s.on&&['Take the folding chair',()=>g.go('midnight-porch','chair'),'chair'],
      ...opportunities.map(i=>[number(i),()=>arrive(i),'take'+i,'Make a picture with '+studies[i][0]]),
      ...s.order.map((i,k)=>[(k+1)+' · '+studies[i][1],()=>splice(i),'cut'+i,studies[i][0]]),
      ['The return shelf',g.shelf,'shelf'],['Back to the book',g.guide,'guide'],g.exit
    ],n+' of 8 · Halfway Grocery','till',0);
  }
  function visit(i){
    const g=G(),s=read();
    if(!own(i))return desk();
    const [name,title,request]=studies[i];
    g.panel(name,still(i,s.frames[i]??0),[request,
      'You can turn the crank both ways. Pick one moment to hold a little longer.'
    ],[
      ['Take up the slack',()=>choose(i,s.frames[i]??0),'crank'],
      s.frames[i]!==undefined&&['The print you made',()=>splice(i),'keep'],
      ['The cutting table',desk,'desk'],g.exit
    ],title+' · '+number(i),'porchlight');
  }
  function choose(i,v){
    const g=G(),s=read(),old=s.frames[i];
    const save=()=>{
      put({frames:{...s.frames,[i]:v},order:old===undefined?[...s.order,i]:s.order});
      B().sound('click');
      g.panel(studies[i][1],still(i,v),[studies[i][4][g.read().done[i]]],[
        count()===8&&['Turn out the lights',()=>watch(0),'project'],
        ['Take it to Jing',desk,'desk'],['Shoot it again',()=>choose(i,v),'again'],
        ['Back to the return shelf',g.shelf,'shelf'],g.exit
      ],count()+' lengths of film · '+studies[i][0],'porchlight');
    };
    const move=delta=>{B().sound('paper',i,.45);choose(i,(v+delta+7)%7);};
    const root=g.panel('At the crank',still(i,v),[line(i,v)],[
      ['Turn back',()=>move(-1),'clip-prev'],['Turn forward',()=>move(1),'clip-next'],
      [old===undefined?'Hold this moment':'Replace the old take',save,'hold'],
      ['Put it down',desk,'desk'],g.exit
    ],(v+1)+' of 7 · '+studies[i][0]+' · '+studies[i][1],'porchlight');
    g.touch(root,x=>move(x<112?-1:1));
  }
  function splice(i){
    const g=G(),s=read(),pos=s.order.indexOf(i),v=s.frames[i],n=s.order.length;
    if(pos<0)return desk();
    const move=delta=>{
      const order=[...s.order];order.splice(pos,1);order.splice(pos+delta,0,i);
      B().sound('paper',i);put({order});splice(i);
    };
    g.panel(studies[i][1],still(i,v),[line(i,v),
      pos>0?'After '+studies[s.order[pos-1]][0]+'.':'This is what you see when the light comes on.',
      pos<n-1?'Before '+studies[s.order[pos+1]][0]+'.':'This is what you see just before the light goes out.'
    ],[
      pos>0&&['One place earlier',()=>move(-1),'clip-left'],
      pos<n-1&&['One place later',()=>move(1),'clip-right'],
      pos>1&&['Put this first',()=>move(-pos),'front'],
      ['Choose a different moment',()=>choose(i,v),'trim'],
      ['Run it from here',()=>watch(pos),'project'],['The cutting table',desk,'desk'],g.exit
    ],(pos+1)+' of '+n+' · '+number(i),'till');
  }

  const ink='#21192f',wine='#582938',blue='#334771',sea='#2e7b78',dark='#123f4c',mint='#a1e0bc',
    cream='#ffefb2',snow='#fff8dc',gold='#ffcc4f',rose='#cf4542',red='#a02f3c',tea='#b8764c',plum='#482744',peach='#ffac73';
  const noise=(i,v)=>FarmArt.noise(i,v)>>>0;
  const colors=['#584468','#8c424f','#52695b','#355977','#995655','#682948','#744662','#3c4668'];
  function fingertip(a,id,x,y,hand=1,reach=0,thumb=0){
    const {box:b,line}=a,skin=studies[id][5],cuff=studies[id][6];
    // Anchor on the pad of the index finger. Flip coordinates only,
    // never the brush, so the light stays on the upper edge.
    const rect=(u,v,w,h,c)=>a.r(x+(hand>0?u:-u-w),y+v,w,h,c);
    const oval=(u,v,w,h,c)=>a.e(x+hand*u,y+v,w,h,c);
    const shape=(dx,dy,c)=>{
      rect(24+dx,2+dy,37,29,c);rect(35+dx,0+dy,27,33,c);
      oval(59+dx,16+dy,14,15,c);rect(59+dx,6+dy,19,21,c);
      rect(5+dx,dy,44+reach,9,c);oval(5,4+dy,5,4,c);
      rect(23+dx,10+dy,22,9,c);oval(24,14+dy,5,4,c);
      rect(26+dx,18+dy,22,8,c);oval(27,22+dy,5,4,c);
      rect(31+dx,25+dy,22,8,c);oval(32,29+dy,4,4,c);
    };
    shape(0,1,ink);shape(0,0,skin);
    rect(26,18,11,1,'#48152e92');rect(32,25,12,1,'#48152e92');
    rect(9,8,21,1,'#58222b88');rect(41,30,18,2,'#703b3b4d');
    rect(3,2,7,3,'#ffdeae94');rect(21,3,2,4,'#45143026');
    line(x+hand*46,y+18,x+hand*35,y+12+thumb,'#401b2b35',2);

    // The thumb bends at the base and sits in front of the curled fingers.
    const u=12+Math.round(thumb/2),v=13+thumb;
    const triangle=(points,color)=>a.f(points.map(([px,py])=>[x+hand*px,y+py]),color);
    const edge=[[u,v-4],[21,v-5],[35,5],[44,7],[47,13],[35,14],[22,v+4],[u,v+4]];
    triangle(edge.map(([x,y])=>[x,y+1]),wine);
    oval(u,v,6,5,wine);oval(u,v,6,4,skin);
    triangle(edge,skin);
    rect(u-3,v-3,7,4,'#ffdeb175');rect(u-2,v-3,5,1,'#ffe6ab99');
    rect(u+8,v-3,1,5,'#45143039');rect(45,22,10,1,'#4514302d');
    if(id===2){
      rect(54,0,4,33,red);oval(56,14,7,7,ink);oval(56,14,6,6,gold);oval(56,14,5,5,cream);
      rect(56,10,1,4,plum);rect(54,14,3,1,plum);
    }
    rect(63,-1,105,36,ink);rect(64,0,105,34,cuff);
    rect(65,1,90,3,'#ffebac40');rect(66,30,86,4,'#17122e48');
    rect(62,2,11,30,cream);rect(65,3,2,29,tea);rect(75,1,1,33,ink);
    oval(69,26,2,2,ink);oval(69,25,1,1,gold);
  }
  function curtain(a,x,w,edge){
    const {e,f,r}=a;
    for(let j=0;j<Math.ceil(w/12);j++){
      const left=x+j*12,h=68+j%2*4;r(left,16,13,h,red);r(left+2,16,8,h,rose);
      r(left+3,17,3,h-3,'#ef7257');e(left+5,16+h,6,4,red);
    }
    r(edge,21,3,66,gold);r(edge-1,24,1,62,cream);e(edge+1,90,3,3,gold);
  }
  function scene(a,i,n,answer){
    const {r,e,box:b,f,line,text:t}=a;
    r(0,0,224,123,colors[i]);
    for(let j=0;j<32;j++){
      const x=noise(j,i)%224,y=noise(i,j)%112;
      r(x,y,8+noise(74,j)%12,1,'#ffcf971b');
    }
    switch(i){
      case 0:{
        b(16,6,192,106,ink,plum,tea);b(23,16,178,90,blue,wine,mint);
        for(let j=0;j<24;j++)r(54+noise(j,34)%113,17+noise(51,j)%46,1,1,cream);
        e(111,98,26,12,red);
        const y=80-Math.max(0,n-2)*7;
        e(108,y+20,26,16,peach);f([[106,y+10],[118,y-11],[124,y+11]],peach);f([[111,y+7],[117,y-4],[120,y+10]],rose);
        if(answer)e(112,y+13,3,2,ink);
        for(let j=0;j<4;j++)r(95+j*5,y+7,2,9,red);
        const x=112+[0,0,3,10,16,16,19][n];
        curtain(a,23,84,105);curtain(a,x,196-x,x);
        b(14,13,196,9,tea,ink,gold);r(15,98,193,12,tea);r(15,99,193,2,gold);
        fingertip(a,0,x-2+(n===0?10:0),47,1,0,n<2?3:0);break;
      }
      case 1:{
        b(5,10,214,101,wine,ink,tea);b(9,14,206,93,plum,red,peach);
        for(let j=0;j<13;j++)r(20+j*16,18,5,80,'#7c3944');
        b(149,30,54,25,red,ink,snow);t(176,39,answer?'CLOUDS':'AIR',cream);
        r(97,9,5,21,ink);e(100,28,8,8,tea);e(100,28,4,4,plum);
        const u=[95,95,96,105,111,98,92][n];
        line(100,38,u,86,ink,4);line(101,39,u+1,84,gold,2);
        e(u,85,7,7,ink);e(u,84,6,6,tea);e(u-1,82,4,3,gold);
        e(100,59,24,27,gold);f([[75,52],[125,52],[136,76],[64,76]],gold);
        f([[80,39],[90,35],[86,66],[70,72]],cream);
        b(63,70,74,10,tea,ink,cream);r(69,76,61,2,peach);
        fingertip(a,1,86-Math.max(0,n-2)*8,79,-1,0,1);
        break;
      }
      case 2:{
        for(let j=0;j<24;j++)e(noise(j,8)%224,noise(j,9)%106,6+noise(5,j)%11,9,[dark,sea,'#75a775','#a9b95c'][j%4]);
        const y=answer?42:32,x=83+[0,-5,-3,2,-4,1,0][n];r(0,y,224,3,wine);r(0,y,224,1,gold);
        b(x,y+3,59,59,cream,plum,snow);r(x+5,y+8,49,43,blue);
        r(x+14,y+27,29,22,tea);r(x+11,y+20,35,9,red);r(x+13,y+22,31,5,cream);
        r(x+24,y+33,8,14,dark);r(x+16,y+33,5,9,gold);r(x+33,y+33,6,9,gold);
        const u=107,v=y-[26,23,20,16,12,12,12][n];
        b(u,v,11,26,tea,plum,gold);line(u+2,v,u+1,v+22,cream,2);
        e(u+6,v+11,3,3,ink);e(u+6,v+11,2,2,mint);
        fingertip(a,2,u+2+Math.max(0,n-4)*11,v-2,1,0,n<4?-4:0);break;
      }
      case 3:{
        for(let j=0;j<4;j++)b(33+j*45,28,34,74,blue,ink,'#7084a0');
        b(0,37,224,23,tea,wine,peach);for(let j=0;j<5;j++){r(8,39+j*4,209,1,'#f1b4755f');}
        const x=76+[0,8,15,25,32,33,34][n],y=[48,37,30,32,38,43,45][n];
        e(109,49,9,9,wine);e(109,47,8,7,gold);
        for(let j=0;j<42;j++){
          const rad=j*.1-1.58,u=x+Math.sin(rad)*10,v=y-Math.cos(rad)*11;e(u,v,4,4,cream);
        }
        r(x+6,y-2,8,57,cream);b(x+3,y+13,14,35,rose,plum,peach);
        f([[x+3,y+16],[x-2,y+46],[x+22,y+46],[x+16,y+16]],red);
        r(x+8,y+23,3,21,rose);
        if(n>4)e(x+10,y+53+(n-4)*5,2,3,mint);
        fingertip(a,3,x+8+Math.max(0,n-4)*10,y-14,1);break;
      }
      case 4:{
        b(5,9,214,102,dark,ink,mint);
        for(let j=0;j<22;j++){const w=8+noise(j,i)%5;r(7+9*j,18,w-1,89,[plum,sea,red,blue,tea][j%5]);r(8+j*9,36,5,3,cream);}
        const w=[102,96,46,4,46,97,102][n];b(112-w/2,31,w,59,cream,plum,gold);
        if(w>=90){
          const k=n<=2;
          t(112,48,k?'COME IN':'BACK IN',plum,2);
          if(!k)t(112,64,'FIVE',red,2);
          const x=answer?151:74;
          r(x,65,3,16,tea);e(x+1,64,6,7,sea);
        }
        fingertip(a,4,115-w/2,68,-1,0,n===3?2:0);break;
      }
      case 5:{
        A().wood(a,0,123);
        if(!answer){
          for(let j=0;j<11;j++){b(j*21,87,21,24,cream,ink,snow);if(j%7!==2)b(j*21+14,87,8,14,ink,wine);}
        }else{b(23,25,68,64,cream,plum,snow);e(58,58,26,26,ink);e(58,58,9,9,rose);}
        e(110,57,44,44,dark);e(110,57,41,41,sea);e(110,57,35,35,ink);
        e(110,57,28,28,blue);e(110,57,24,24,plum);e(110,57,8,8,tea);e(110,57,3,3,ink);
        const theta=[-.8,-.45,-.08,.28,.58,.86,1.1][n];
        for(let j=0;j<5;j++){
          const q=theta+j*Math.PI*.4;
          line(109+7*Math.cos(q),56+7*Math.sin(q),109+24*Math.cos(q),56+24*Math.sin(q),'#b3cbd2',3);
        }
        fingertip(a,5,108+Math.round(34*Math.cos(theta))+Math.max(0,n-4)*15,53+Math.round(34*Math.sin(theta)),1);break;
      }
      case 6:{
        for(let j=0;j<6;j++){b(j*39-5,32,34,51,red,ink,rose);r(j*39-3,59,31,5,wine);}
        const x=112-Math.max(0,n-3)*9;
        b(x-54,37,54,41,rose,wine,peach);b(x-51,41,48,33,cream,wine,snow);
        b(112,37,54,41,rose,wine,peach);b(115,41,48,33,cream,wine,snow);
        t(x-26,49,'0017',red);t(140,49,'0017',red);
        for(let j=0;j<13;j++)if(j%3!==0){r(x-46+j*3,60,2,8,plum);r(122+j*3,60,2,8,plum);}
        for(let j=0;j<6;j++){if(j>n)r(110,40+j*7,4,3,snow);else r(108-j-n,41+j*7,2,3,cream);}
        fingertip(a,6,x-46,55,-1);fingertip(a,6,159,49,1);break;
      }
      case 7:{
        b(47,13,124,87,dark,ink,mint);b(53,19,112,75,cream,ink,gold);
        t(109,28,'OUTBOUND',plum);
        for(let j=0;j<4;j++){
          r(57,37+j*12,100,1,tea);t(72,40+j*12,['615','730','850','945'][j],plum);
          t(124,40+j*12,['STATION','RIVER','PARK','STATION'][j],blue);
        }
        r(0,9,224,104,'#1a1d415c');
        const y=104-8*n;
        f([[171,y],[168,y+18],[44,y+4],[48,y-29]],'#fff2ab88');
        b(156,y-2,42,18,plum,ink,blue);b(151,y-5,12,24,tea,ink,cream);
        A().warm(a,154,y+6,13);fingertip(a,7,151,y-5,1);
      }
    }
    r(0,0,224,10,ink);r(0,112,224,11,ink);
    for(let j=0;j<16;j++){r(j*14+2,3,9,4,cream);r(j*14+2,115,9,4,cream);}
  }
  const prints=new Map();
  function print(i,v){
    const answer=G().read().done?.[i]??0,id=[i,v,answer].join(':');
    if(!prints.has(id)){
      const c=Object.assign(document.createElement('canvas'),{width:224,height:123});
      scene(FarmPlacesArt.kit(c),i,v,answer);
      if(prints.size>63)prints.clear();
      prints.set(id,c);
    }
    return prints.get(id);
  }
  function frame(a,i,v){
    a.d.drawImage(print(i,v),0,0);
  }
  function strip(){
    const {frames,order}=read();
    return {height:92,label:'The cuts, in order. '+order.map(i=>studies[i][1]).join(', '),paint:a=>{
      A().wood(a,0,92);
      for(let j=0;j<8;j++){
        const i=order[j],x=4+54*(j%4),y=5+43*(j>>2);
        a.box(x,y,54,36,plum,ink);
        if(i!==undefined){
          a.d.drawImage(print(i,frames[i]),x+1,y+2,52,29);
          a.r(x+2,y+32,50,2,colors[i]);a.box(x+19,y+27,16,12,cream,wine,gold);a.text(x+27,y+31,String(j+1),plum);
        }else a.r(x+16,y+17,22,1,tea);
      }
    }};
  }

  const mark=(i,h)=>h<=i?h:h<=i+5?i:h-5;
  function sound(i,v,h,first){
    const s=G().read(),p=s.path||{course:0,lane:'10123212'},b=B();
    const tap=FarmLife.get('record',null)?.pattern||'10010100';
    const pitch=b.tones(p.course,p.lane)[i];
    if(h===0)b.sound(first?'door':'click',pitch,.61);
    if(h===v+1)b.sound('wheel',pitch,.86);
    if(h===v+3)b.sound(['paper','door','click','coin','paper','dial','bag','tap'][i],i,.68);
    if(h>1&&h<10&&tap[h-2]==='1')b.sound('tap',(pitch+[0,2,3,2,4,2,3,1][h-2])%8,.53);
  }
  function watch(pos=0){
    const g=G(),s=read(),i=s.order[pos],v=s.frames[i];
    if(i===undefined)return desk();
    const n=s.order.length,last=pos===n-1;
    const part=[studies[i][0]+' · '+(pos+1)+' of '+n,line(i,v)];
    g.panel('Hold it a minute',still(i,v),part,[
      ['Run the projector',()=>run(pos,false),'run','Quiet · pause whenever you like'],
      ['With the wheels and Mark’s part',()=>run(pos,true),'play',B().caption()],
      last?['Let the film run out',after,'end']:['Next piece',()=>watch(pos+1),'next',studies[s.order[pos+1]][0]],
      pos>0&&['Back one piece',()=>watch(pos-1),'prev'],
      ['Change this cut',()=>splice(i),'splice'],
      ready()&&['Look up at the wall',after,'wall'],
      ['The cutting table',desk,'desk'],g.exit
    ],studies[i][1]+' · '+number(i),'till');
  }
  function run(start,score){
    const g=G(),s=read(),n=s.order.length;
    const stillOnly=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pos=start,last=-1,step=start*12,hold=false;
    const first=s.order[start],picture=still(first,s.frames[first]);
    const pause=()=>{hold=true;watch(pos);};
    const root=g.panel('Hold it a minute',picture,[
      line(first,s.frames[first])
    ],[
      ['Pause here',pause,'pause'],
      ['Stop the projector',()=>{hold=true;after();},'end'],
      g.exit
    ],studies[first][0],'till');
    if(score)FarmScore.listenHere();
    const image=root.querySelector('.life-pixel'),note=root.querySelector('.life-note');
    const words=root.querySelector('.md-page p');
    note.setAttribute('role','status');note.setAttribute('aria-live','polite');
    const open=()=>!hold&&image.isConnected&&root.closest('dialog')?.open;
    function show(){
      if(!open())return;
      if(document.hidden){setTimeout(show,350);return;}
      if(step===n*12){after();return;}
      pos=Math.floor(step/12);
      const i=s.order[pos],h=step%12,v=s.frames[i],moment=stillOnly?v:mark(v,h);
      if(last!==pos*8+moment){
        frame(FarmPlacesArt.kit(image),i,moment);
        words.textContent=line(i,moment);
        note.textContent=studies[i][0]+' · '+(pos+1)+' of '+n;
        image.setAttribute('aria-label',line(i,moment));last=pos*8+moment;
      }
      if(score)sound(i,v,h,step===start*12);
      step++;setTimeout(show,625);
    }
    g.touch(root,pause);show();
  }
  function puppet(a,x,y,k,m){
    const {r,e,f,line}=a;const c='#352942';
    if(k===0){
      e(x,y,15,17,c);e(x-14,y+2,7,7,c);e(x+3,y-4,2,2,cream);
      for(let i=0;i<3;i++)e(x+8+i*2,y-19-i*5,6,8,c);
      for(let i=0;i<3;i++)e(x-6-i*(2+m),y-19-i*5,6,8,c);
      e(x-13,y+8,2,2,cream);line(x-1,y+4,x+12,y+22,c,7);
    }else if(k===1){
      e(x,y-3,14,12,c);f([[x-6,y-7],[x-34,y-2],[x-4,y+1]],c);
      f([[x-6,y-1],[x-29,y+1+4*m],[x-2,y+8]],c);
      e(x-4,y-6,2,2,cream);line(x+3,y+3,x+6,y+27,c,11);
    }else{
      e(x,y-3,20,17,c);f([[x-17,y-7],[x-17,y-29],[x-2,y-12]],c);
      f([[x+17,y-7],[x+14,y-31],[x+1,y-12]],c);
      e(x-7,y-5,2,3,cream);e(x+5,y-5,2,3,cream);
      for(let j=-1;j<2;j++){
        line(x-7,y+2,x-30,y+3+j*7,c);line(x+7,y+2,x+29,y+1+j*7,c);
      }
      line(x-6,y+3,x+3,y+26,c,11);
    }
  }
  function shadow(a,k,n){
    const {r,e,box:b,line}=a;
    r(0,0,224,114,ink);b(21,5,182,95,cream,plum,peach);
    for(let i=0;i<19;i++)r(24,12+4*i,175,1,'#da976727');
    if(k!==null){
      puppet(a,132,56,k,Math.floor(n/3)%2);line(141,72,164,96,'#352942',12);
      line(136,72,149,96,'#352942',8);
    }
    const u=k===1?52:62;
    line(53,108,u+10,55,dark,14);e(u+18,50,14,14,dark);
    for(let j=0;j<4;j++)line(u+6+j*6,50,u+2+j*9,29+Math.abs(j-2)*4,dark,5);
    if(k!==null){r(38,92,48,9,ink);r(53,97,146,13,ink);}
    r(0,99,224,12,ink);
  }
  function after(k=null){
    const g=G(),s=read(),n=s.order.length;
    if(n<8){
      g.panel('A white wall',strip(),[
        'The square of light is still there. “Have we got another few feet?” asks Jing.',
        'There’s a bag at the shop for each person who said they’d sit for a picture.'
      ],[['Back at the table',desk,'desk'],['The return shelf',g.shelf,'shelf'],g.exit],n+' of 8','porchlight');
      return;
    }
    const active=k!==null;
    if(active){
      put({shadow:k});FarmPage.event('md-film','The projector was running with nothing left in it. Rafi put a hand up.');
    }
    const picture={height:110,label:!active?'Rafi holds one hand in the beam of the projector.':
      'On the wall · a shadow '+['rabbit','duck','cat'][k]+'.',paint:(a,n)=>shadow(a,k,n)};
    const first=s.order[0],end=s.order[7];
    g.panel('After the pictures',picture,!active?[
      studies[end][0]+'’s hand goes out of the picture. Rafi comes up to change the reel.',
      '“Is that it?” He holds a hand up in the light and looks back at the projector.',
      'There’s room on the wall for another hand.'
    ]:[
      ['One ear is longer than the other. Rafi turns his spare hand sideways and lends you a better ear.',
        'Rafi ducks. The duck follows him all the way to the stockroom.',
        'A hand appears from somewhere behind you and scratches the cat very deliberately under the chin.'][k],
      'Somebody stands back, waiting to get by with a load of bread.',
      '“Go ahead,” you say. For about four seconds the whole side of the building is full of bread.'
    ],[
      ...['Make a rabbit','Make a duck','Make a cat'].map((title,i)=>i!==k&&[title,()=>after(i),'shadow'+i]),
      ['Leave the light on',()=>{put({on:true});g.go('midnight-porch');},'alley'],
      ['Run it again',()=>watch(0),'first',studies[first][0]],['The cutting table',desk,'desk'],g.exit
    ],'The loading bay','porchlight',184);
  }
  function wall(a,clock){
    const s=read();if(!s.on||s.order.length!==8)return;
    const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const n=calm?0:Math.floor(clock*1.6)%104;
    a.box(236,12,125,67,cream,ink,gold);
    if(n>=96&&s.shadow!==undefined){
      puppet(a,300,48,s.shadow,n%2);
    }else{
      const i=s.order[Math.min(7,Math.floor(n/12))],v=s.frames[i];
      a.d.drawImage(print(i,calm?v:mark(v,n%12)),0,10,224,102,238,14,121,63);
    }
    a.f([[237,78],[360,78],[289,185]],'#fff0a821');
  }
  return {invite,desk,watch,wall,peg,count};
})();
