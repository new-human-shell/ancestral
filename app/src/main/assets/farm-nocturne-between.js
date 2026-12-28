/* Two streets sometimes turn out to be opposite ends of one conversation.
   A quiet answer can wait for the kitchen, no clock or deadline attached. */
'use strict';
window.FarmNocturneBetween=H=>{
  const {A,S,q,write,access,found,stars,here,home,note,audio,travel,paint,pointer,page,bench}=H;
  const {rooms,names,roles}=S;
  const {fine,text,say,today}=FarmPage;
  const {w,h,wave,pi}=A;
  const {black,ink,dark,deep,blue,water,violet,lilac,pink,rose,wine,red,tomato,peach,amber,gold,
    light,cream,snow,ice,sky,cloud,lily,foam,teal,pine,leaf,mint,wood,bark,oak,green,sand}=A.colors;
  const requests={
    parked:{
      path:['frame','road'],title:'Still in the driveway',who:'mei',mark:'KEY',
      ask:'Could I have the car for another minute?',
      stop:'The wheels have stopped. Through the kitchen window you can see Ramya standing on a chair taking down a very big bowl.',
      next:'Sometimes when I get back I sit here for a few minutes before I go in.',
      more:'There’s a Chinese word she’s trying to get into the last line of a song. She can hear the note perfectly well. The word is being difficult.',
      now:'I’d like to finish this bit of the song. I just need the stretch of time between the car stopping and the door opening.',
      morning:'You know what I never do? Finish listening to something once we get home. The last part’s still in the car.',
      begin:'Go sit in the car',
      later:['I brought you the other key. You get to have a few minutes in the driveway too.',
        'I finished the line. You know that bit the weather gets wrong every day? It rhymes with the last word of that.'],
      text:['I’m home. I’m going to stay out here for the last verse.','Could you get in on the other side? I saved your station.'],
      day:['The keys are on a little hook a whole arm’s length from the door. Nobody has to ask who’s coming in next.',
        'A number in pencil on the handle. It’s a place on the radio where two songs used to come in at once.']
    },
    booklight:{
      path:['glass','breath'],title:'Half a page of light',who:'ramya',mark:'PAGE',
      ask:'Does this light bother you?',
      stop:'The lamp goes out. The pillow turns over. After three breaths the lamp comes on again.',
      next:'What I meant to ask was whether you’d mind having the lamp on for another ten minutes.',
      more:'She’s reading two accounts of the same walk. In one, two people come round the bend. In the other there’s only one.',
      now:'I like reading here. When the rest of you go to sleep I’d like to stay where I am.',
      morning:'When I moved to the sofa last night I realized that I’d rather read beside somebody who’s asleep.',
      begin:'Find a shade for the lamp',
      later:['I found the other person. She’s the one telling the story.',
        'I went back and counted. There’s a whole third person I didn’t see until we read it out loud.'],
      text:['I’m going to bed. I mean I’m getting in it. I’ve got quite a lot left to read.','I put my finger on the bit I wanted to read you. Please come before my arm goes numb.'],
      day:['There’s a little crease in one corner. It keeps a rectangle of light on the book when everyone else is asleep.',
        'A line of pencil under four words. Above them a second line, in a different hand.']
    },
    bags:{
      path:['scale','patch'],title:'Could you remind me?',who:'ramya',mark:'BAG',
      ask:'Do you know what I’m going to ask when I say “Have we got any milk?”',
      stop:'There are two grocery bags in the hall. Ramya is checking her phone. Someone has left the fridge door open.',
      next:'Tonight I’d like one of you to know whether we need any. Without me asking.',
      more:'Mei sits down on the bottom step. “I was going to say, just make me a list.” She looks at the phone. “That’s the thing you wanted us to do.”',
      now:'I like the part where we go to the store. What I’d like to be done with tonight is the part where I try to remember everything.',
      morning:'We’re out of something. Can one of you go look? I’ve been thinking about it since before I got up.',
      begin:'Take both bags',
      later:['I got to the door of the store before I remembered I was only there because I wanted to come along.',
        'We bought four different kinds of bread. She had a very persuasive argument for each of them.'],
      text:['The shopping list is finished. I’m going to bring a book.','Apparently this is toast week.'],
      day:['A list in three hands with the last line crossed out twice. It’s the line about checking what’s left.',
        'There are crumbs on the little stand. Someone is still conducting a very thorough comparison of breads.']
    }
  };
  const list=Object.keys(requests);
  const which=k=>list.find(id=>requests[id].path.includes(k));
  const ready=id=>!!id&&requests[id].path.some(k=>stars(k)>0);
  const read=id=>q().visits?.[id]||{};
  const save=(id,part)=>write({visits:{...q().visits,[id]:{...read(id),...part}}});
  const opposite=(id,k)=>requests[id].path.find(j=>j!==k);
  const place=(id,k)=>({x:requests[id].path[0]===k?150:A.W-150,y:284});
  function target(k){
    const id=which(k),{x,y}=place(id,k);
    return {kind:'look',id:'bench',pic:'bench',nocturnePort:k,label:'A pause · '+requests[id].title,
      x,y,hitbox:{x:x-24,y:y-42,w:48,h:45}};
  }
  function seat(a,k,n,sprites){
    const id=which(k),{x,y}=place(id,k),state=read(id),readyNow=ready(id),dim=!!state.reply;
    const {e,r,box,sign,line}=a;
    sprites.push({y:y-3,draw:()=>{
      e(x,y,20,3,'#100a237a');
      box(x-17,y-23,35,12,oak,ink,sand);
      for(const u of [x-14,x+12])r(u,y-21,3,22,bark);
      box(x-20,y-10,41,5,wood,ink,sand);
      r(x+9,y-31,2,21,bark);line(x+3,y-31,x+11,y-31,bark,2);
      if(readyNow)A.bloom(a,x+5,y-25,6,dim?foam:gold);
      A.globe(a,x+5,y-25,.7,readyNow?dim?foam:light:blue);
      if(readyNow){
        sign(x,y-3,requests[id].mark,dim?teal:wine);
        if(!dim)A.spark(a,x-9,y-23+wave(.23*n,3),2,light);
      }
    }});
  }
  function offer(k){
    const id=which(k);
    if(!access()||!ready(id))return;
    const row=requests[id],state=read(id);
    return [state.reply?'That pause on the bench':'A pause in the conversation',()=>open(k),'between',row.title];
  }
  function entry(who){
    if(!access()||FarmYears.future())return;
    const id=list.find(id=>read(id).mode==='morning'&&!read(id).reply&&requests[id].who===who);
    if(id)return ['What you were going to ask me',()=>answer(id),'nocturne-reply',requests[id].title];
  }
  function trail(k){
    const id=which(k),row=requests[id],state=read(id);
    return state.reply?row.day[state.reply-1]:'';
  }
  function mail(key){
    if(!access()||FarmYears.future())return [];
    return list.filter(id=>read(id).reply&&read(id).day===key).map(id=>{
      const row=requests[id],state=read(id);
      return {who:row.who,at:state.at,body:row.text[state.reply-1]};
    });
  }
  function open(k){
    if(!access()||!which(k))return;
    const id=which(k),row=requests[id],state=read(id),to=opposite(id,k);
    if(state.reply)return afterward(id);
    if(state.mode)return answer(id);
    if(!ready(id)){
      const role=H.focus(k);
      return page('Before anybody sat down',k,
        text('An empty bench with a little dent in the cushion. Leave a light on in this room or in '+rooms[to][0]+'.'),[
        ['The question here',()=>H.question(k,role),'here'],
        ['See the other bench',()=>travel(to),'there']
      ]);
    }
    const spoken=()=>page(row.title,k,text(row.stop)+say(row.who,row.next)+text(row.more),[
      ['Tell me now',()=>pick('now'),'now'],
      ['Will you tell me in the kitchen?',()=>pick('morning'),'morning']
    ]);
    const pick=mode=>{
      if(save(id,{k,to,mode}))answer(id);
    };
    page(row.title,k,say(row.who,row.ask)+text('She turns the little light on the bench down until it’s just a bright thread.'),[
      ['Wait for the rest of it',spoken,'listen'],
      ['Let it wait until the kitchen',()=>pick('morning'),'morning']
    ]);
  }
  function answer(id){
    const state=read(id),row=requests[id];
    const later=state.mode==='morning';
    if(state.reply)return afterward(id);
    const at=state.to===here();
    const where=later?'In the kitchen, when there’s time.':'At the other end of the street.';
    const go=()=>({parked,booklight,bags})[id](id);
    page(row.title,state.to,fine(where)+say(row.who,row[state.mode])+
      (later?text(row.more):''),[
      !at&&['Walk to the other bench',()=>travel(state.to),'walk',rooms[state.to][0]+' · '+row.mark],
      [row.begin,go,'play'],
      later&&['Leave it until I see her',H.returnHome,'later','Look for '+names[row.who]+' downstairs or touch the toy.']
    ],{home:later});
  }
  function reply(id,i,part={}){
    const t=FarmDay.time(),at=t.minutes<389?t.minutes+1440:t.minutes;
    if(!save(id,{reply:i+1,...part,day:today(),at}))return;
    const row=requests[id];
    note('between-'+id,row.title+' · '+row.day[i]);
    afterward(id);
  }
  function afterward(id){
    const row=requests[id],state=read(id),i=state.reply-1;
    const k=row.path.find(k=>stars(k));
    if(!k)return;
    const run=()=>({parked,booklight,bags})[id](id);
    page(row.title,k,text(row.day[i])+say(row.who,row.later[i])+
      (id==='parked'&&state.station?fine('That dial is still at '+state.station+'.'):'')+
      (id==='bags'&&state.bag?fine('The first bag · '+state.bag.join(', ')):''),
      [['See what changed',()=>home.visit(k),'toy'],['Try it another way',run,'again']],{home:true});
  }
  const stations=[
    ['A quiet spot','The fan comes on and then goes off again. Nothing on the radio.',[]],
    ['88.9','Half a baseball game. Mei tries to get the tune to fit the rhythm of the announcer.',[2,4,7,4,7]],
    ['91.1','The word lands in the gap between a weather forecast and a very old love song.',[2,7,11,9,2]],
    ['95.3','Two stations at once. There’s a little stretch where the choruses fit exactly.',[4,7,11,14,11,7]],
    ['101.7','A man is taking calls about everybody’s lemon trees. Mei is listening very closely.',[5,9,12,7,5]],
    ['106.5','A woman is whistling the last eight bars. Someone in the car is whistling with her.',[4,7,9,11,12,9,7,4]]
  ];
  function parked(id){
    const play=bench('The length of a song','road','The radio of a parked car. Turn the tuning wheel or choose quiet.',
      say('mei','You can stay. I’m going to sit right here until the end of the song.')+
      fine('Try a spot on the dial. Any one will do, even the quiet one.'));
    let i=0;
    function tune(j){
      i=(j+stations.length)%stations.length;
      if(i)audio(stations[i][2]);update();
    }
    function update(){
      play.show(stations[i][0]+' · '+stations[i][1],
        [['Lower',()=>tune(i-1),'left'],['Quiet',()=>tune(0),'still'],['Higher',()=>tune(i+1),'right']],
        [['Let her finish alone',()=>reply(id,0,{station:stations[i][0]}),'alone'],
          ['Stay in the other seat',()=>reply(id,1,{station:stations[i][0]}),'stay']]);
    }
    update();
    const c=paint(play.root,(a,n)=>{
      const {e,r,box,f,line}=a;
      A.skyway(a,w,79,'road');r(0,66,w,68,ink);
      box(78,37,72,40,bark,black,wood);f([[62,39],[111,13],[164,39]],ink);
      A.windowpane(a,86,46,24,16,light,true);A.windowpane(a,118,46,24,16,sky);
      for(let j=0;j<2;j++){
        const x=98+25*j+wave(.17*n+j,4);
        e(x,54,3,3,bark);r(x-3,57,6,6,bark);
      }
      r(0,73,w,8,wood);
      for(const dir of [-1,1]){
        const x=104+dir*103;
        line(x,12,x-19*dir,71,ink,9);line(x,12,x-19*dir,71,blue,2);
      }
      box(24,83,160,38,deep,black,cloud);box(50,88,108,27,teal,black,foam);
      for(let j=0;j<6;j++){
        const x=59+j*18;
        r(x,91,1,8,j===i?gold:ice);
        for(let u=1;u<4;u++)r(x+4*u,91,1,4,foam);
      }
      a.text(104,104,i?stations[i][0].replace('.',' '):'QUIET',light);
      if(i)r(i<4?106:108,108,1,1,light);
      r(58+i*18,88,3,14,peach);
      for(let j=0;j<2;j++){
        const x=37+j*133,y=100,t=-pi/2+.8*i;
        e(x,y,10,10,black);e(x,y,8,8,blue);
        line(x,y,x+7*Math.cos(t),y+7*Math.sin(t),gold,2);
      }
      if(i)for(let j=0;j<9;j++)r(69+8*j,113,4,Math.abs(wave(n*.27+j,6)),mint);
    });
    pointer(c,(x,y)=>{if(y>74)tune(Math.min(5,Math.max(0,Math.round((x-59)/18))));});
  }
  function booklight(id){
    let i=1,j=2;
    const play=bench('A patch of light','breath','The book is on the right. Aim the beam at the open pages. Keep it off the sleepers.',
      say('ramya','Could you just cup your hand around it for a second? There.')+
      fine('Move the bright part onto the book. Change the width until the pages are lit and both faces are in the dark.'));
    const center=()=>66+18*i,radius=()=>[11,21,38][j],slope=.74;
    function assess(){
      const left=center()-radius(),right=center()+radius();
      const near=110+(left-110)*slope;
      return near<103?'A little light is still on the pillows.':
        right<176?'The last word on the right is in the dark.':
        left>141?'The beginning of each line is in the dark.':'';
    }
    function shift(x,y=j){
      i=Math.max(0,Math.min(7,x));j=y;
      audio([i+2,j+7]);update();
    }
    function update(){
      const problem=assess();
      play.show(problem||'Two bright pages. Two dark pillows.',
        [['Left',()=>shift(i-1),'left'],['Width',()=>shift(i,(j+1)%3),'width',['Narrow','Hand','Wide'][j]],['Right',()=>shift(i+1),'right']],
        problem?[['Help with the shade',()=>shift(5,1),'assist']]:
          [['Keep the page lit',()=>reply(id,0,{beam:[i,j]}),'light'],['Will you read me a little?',()=>reply(id,1,{beam:[i,j]}),'read']]);
    }
    update();
    const c=paint(play.root,(a,n)=>{
      const {r,e,line,f,box}=a,x=center(),d=radius();
      A.skyway(a,w,h,'breath');r(0,51,w,83,deep);
      box(2,54,109,84,blue,ink,violet);
      for(let z=0;z<2;z++){
        const x=32+48*z,y=75+wave(.12*n+z);
        box(x-23,61,45,44,sky,ink,cream);
        e(x,y,17,16,ink);e(x+2,y+3,13,12,sand);e(x-6,y-7,10,7,ink);
        for(const j of [-1,1])r(x+6*j,y+3,5,1,bark);
        r(x-1,y+9,5,1,wood);
        box(x-26,86+wave(.25*n+z,1),53,52,violet,deep,lilac);
        for(let j=0;j<3;j++)r(x-21,93+j*13,48,4,blue);
      }
      e(156,131,49,50,water);
      for(let q=0;q<2;q++){
        const X=137+21*q;
        box(X,94,22,28,cloud,bark,ice);
        for(let j=0;j<5;j++)r(X+3,99+4*j,12+A.n(j,q)%4,1,blue);
      }
      r(109,0,2,22,ink);
      f([[110,20],[x-d,94],[x+d,94]],'#fff69484');
      r(x-d,94,d*2,28,'#fff69477');
      r(x-d,121,d*2,1,cream);
      A.globe(a,110,20,1.5,light);
      const dir=wave(n*.1);
      line(83+5*j,28,110,12,bark,4);line(110,12,136-5*j,28,bark,4);
      if(!assess())A.spark(a,162,105+dir,3,light);
    });
    pointer(c,(x,y)=>{if(y<48)shift(i,(j+1)%3);else shift(Math.round((x-66)/18));});
  }
  const items=[
    ['Milk',4,ice],['Pumpkin',3,peach],['Apples',2,red],['Bread',1,gold],['Crackers',1,teal],['Eggs',1,cream]
  ];
  function bags(id){
    const play=bench('Both hands free','scale','A milk bottle, pumpkin, apples, bread, crackers and eggs. Sort them into two bags of equal weight.',
      say('mei','I’ll take the one with the eggs. Will you check the fridge when we get home?')+
      fine('Find a way to give each person six pounds. Tap an item or press its name to put it in the other bag.'));
    let left=[0,1,2,3,4,5];
    function move(i){
      left=left.includes(i)?left.filter(j=>j!==i):[...left,i];
      audio([items[i][1]+3]);update();
    }
    const load=()=>left.reduce((a,i)=>a+items[i][1],0);
    const take=i=>reply(id,i,{bag:left.map(j=>items[j][0])});
    function update(){
      const x=load();
      play.show('Left · '+x+' lb   Right · '+(12-x)+' lb   '+(x===6?'Just right.':x<6?'Move something left.':'Move something right.'),
        items.map(([name,weight],i)=>[name,()=>move(i),'bag'+i,(left.includes(i)?'Left':'Right')+' · '+weight+' lb']),
        x===6?[['Take care of the list',()=>take(0),'list'],['Ask Lulu to check the bread',()=>take(1),'bread']]:
          [['Try milk and apples',()=>{left=[0,2];update();},'assist']],3,left);
    }
    update();
    const c=paint(play.root,(a,n)=>{
      const {r,e,line,box}=a;
      A.skyway(a,w,101,'scale');r(0,94,w,40,wood);r(0,95,w,3,sand);
      for(let j=0;j<2;j++){
        const u=52+104*j,total=j?12-load():load(),v=86+(total-6)*2;
        for(const i of [-1,1])line(u,11,u+i*33,v-5,cream,2);
        box(u-41,v-37,82,44,oak,ink,sand);
        r(u-39,v-34,78,39,bark);
        const basket=items.map((_,i)=>i).filter(i=>left.includes(i)===(j===0));
        basket.forEach((i,t)=>{
          const [name,weight,col]=items[i];
          const x=u-25+25*(t%3),y=v-27+Math.floor(t/3)*17;
          if(i===1)A.pumpkin(a,x,y,8,n);
          else if(i===0){
            box(x-6,y-6,12,14,ice,ink,snow);box(x-4,y-10,8,6,water,ink,teal);
            r(x-4,y+1,8,3,snow);
          }else{
            e(x,y,9,6,ink);e(x,y-1,8,5,col);
            if(i===2)r(x,y-9,3,4,green);
            if(i===3)for(let j=0;j<3;j++)line(x-4+4*j,y-4,x-6+4*j,y+1,oak,2);
            if(i===5)for(let j=0;j<3;j++)e(x-6+6*j,y,2,3,cream);
          }
        });
        a.text(u,113,(j?'RIGHT ':'LEFT ')+total,cream);
      }
      line(104,0,104,20,ink,5);
      if(load()===6)A.spark(a,104,50+wave(.24*n,3),4,light);
    });
    pointer(c,(x,y)=>{
      const j=x<104?0:1,total=j?12-load():load(),v=86+(total-6)*2;
      const ix=Math.round((x-27-104*j)/25),iy=Math.round((y-v+27)/17);
      const i=items.map((_,i)=>i).filter(i=>left.includes(i)===(j===0))[ix+iy*3];
      if(ix>=0&&ix<3&&iy>=0&&iy<2&&i!==undefined)move(i);
    });
  }
  function homeArt(a,k,x,y,n){
    const id=which(k),state=read(id);
    if(!id||!state.reply)return;
    const {r,e,line,f}=a,u=x-13,v=y+2;
    if(id==='parked'){
      if(state.reply===1){
        e(u,v,2,2,ink);e(u,v,1,1,cream);line(u,v+2,u+4,v+6,gold,2);r(u+4,v+4,2,2,cream);
      }else{
        const b=v-Math.floor(n*.25)%7;
        line(u,b,u,b-6,cream);line(u,b-6,u+4,b-4,gold);e(u-1,b,2,1,peach);
      }
    }
    if(id==='booklight'){
      if(state.reply===1)f([[x,y+6],[x+17,y+16],[x+6,y+16]],'#fff8898a');
      else{r(u,v,7,4,cream);r(u+3,v,1,4,bark);}
    }
    if(id==='bags'){
      if(state.reply===1){
        r(u-2,v,5,7,cream);
        for(let j=0;j<2;j++)r(u-1,v+2+j*2,3,1,wood);
      }else for(let j=0;j<4;j++)r(u+3*j,v+5+j%2*2,2,2,gold);
    }
  }
  return {target,seat,open,offer,trail,mail,entry,homeArt};
};
