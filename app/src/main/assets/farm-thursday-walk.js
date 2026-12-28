/* Waiting for people at two different ends of a walk. */
'use strict';
window.FarmThursdayWalk=(()=>{
  const T=FarmThursday,A=FarmThursdayArt,R=FarmRow;
  const {page,state,update,mark,nextYear,others,exit,faces}=T;
  const {paper,ink,red,cream,coffee,honey,dark,blue,tint,duck,wood,light,sand,steel}=A.C;
  function play(k){if(k==='sakura')return bridge();leave();}
  const other=k=>[R.name(k)+' is still here',()=>T.talk(k),'other'];
  const trips=[
    [2,2,0,'“We’re both doing two boards a minute. How does that feel? Slow? It’s a game. Walk very slowly.”'],
    [3,1,0,'“I’m behind the little girl with the pie plate. We’re doing one board a minute. You can do three.”'],
    [2,1,3,'“I’m walking from this end already. Take three minutes to find your shoes. You do two, I can do one.”']
  ];
  function bridge(){
    faces('sakura',[
      '“I said I’d meet him halfway but when I got there he was already waiting. So I kept walking.”',
      'Twelve planks from one end of the eyebrow bridge to the other. Sakura has a piece of white chalk.',
      '“I want to draw a line where neither of us has to wait.”'
    ],[
      ['Walk toward each other',()=>choose(0,6),'one'],['Walk with Luna',()=>choose(1,6),'two'],
      ['First find your shoes',()=>choose(2,6),'three'],['Sit on the bench',seat,'bench'],exit
    ]);
  }
  function time(i,k){
    const [a,b,start]=trips[i];return [k/a+start,(12-k)/b];
  }
  function picture(a,t,k,i,run){
    const {r,e,line,box,text}=a;
    A.hills(a,5,50);r(0,50,202,56,blue);
    for(let j=0;j<50;j++)r((FarmArt.noise(34,j)+t)%202,51+FarmArt.noise(j,17)%55,4,1,j%4?duck:tint);
    const pos=x=>17+x*14,height=x=>82-Math.round(9*Math.sin(x*Math.PI/12));
    for(let j=0;j<=12;j++){
      const u=pos(j),v=height(j);
      if(j%4===0){r(u-3,v-24,6,47,ink);r(u-2,v-21,2,42,wood);}
      if(j<12){line(u,v-18,u+14,height(j+1)-18,ink,2);box(u,v-6,15,9,wood,coffee,honey);}
      r(u,v-6,1,8,coffee);text(u,v+5,String(j),cream);
    }
    const x=pos(k),y=height(k);
    r(x-1,y-8,3,14,paper);r(x-10,97,21,2,honey);r(x-4,94,9,2,honey);
    const [p,q,start]=trips[i],mins=run?t/6:0;
    const m=Math.min(k,Math.max(0,mins-start)*p),z=Math.max(k,12-q*mins);
    const step=Math.floor(t/2)%2+1;
    A.person(a,'jason',pos(m)-6,height(m)-4,'right',m<k&&m>0?step:0);
    A.person(a,'sakura',pos(z)+5,height(z)-5,'left',z>k&&run?step:0);
    if(i===1)A.person(a,'luna',pos(z)+13,height(z)-1,'left',z>k&&run?step:0,.88);
  }
  function format(n){
    const min=Math.floor(n),s=Math.round((n-min)*60);
    return ((min?min+' min ':'')+(s?s+' sec':'')).trim();
  }
  function choose(i,k){
    const [u,v]=time(i,k);
    const step=d=>()=>choose(i,k+d);
    page('Draw a line',[
      trips[i][3],'You start at 0. Sakura starts at 12. The chalk is at '+k+'.',
      'Time to the line · You '+format(u)+' · Sakura '+format(v)
    ],[
      k>1&&['← One board toward you',step(-1),'left'],k<11&&['One board toward her →',step(1),'right'],
      ['Try it here',()=>walk(i,k),'go'],['Change walks',bridge,'back'],exit
    ],(a,n)=>picture(a,n,k,i,false),'A bowed bridge with twelve numbered planks. Two friends stand at opposite ends.',null,0);
  }
  function walk(i,k){
    const [u,v]=time(i,k),ok=u===v;
    if(ok){
      update({bridges:[...new Set([...(state().bridges||[]),i])]});mark('sakura',k===6?0:1);
    }
    const line=!ok?
      u<v?'You get to the line. Sakura crouches down and pretends to be tying her shoe. “Now you’re waiting for me.”':
      'Sakura reaches the line first. “Now I’m waiting for you.” She steps over it and walks right up to you.':
      ['You meet on the line. She takes your elbow and turns you around so now you’re both walking in the same direction.',
        'You get there at exactly the same time. Luna, who’s been walking with one foot on each plank, keeps going.',
        '“Look at that. Six minutes.” She’s brought your shoes with her.'][i];
    page(ok?'Right on the line':'One of you got there early',[
      line,ok?(i===2?'“I thought I’d be nice and save you the trouble.”':
        '“Now we need another word. For the part of the walk we get to do together.”'):'The difference is '+format(Math.abs(u-v))+'.'
    ],[
      ok&&i<2&&['Try the next walk',()=>choose(i+1,6),'nextwalk'],
      [ok?'Move the line':'Take the chalk',()=>choose(i,k),'retry'],
      ['Walk on together',()=>together(k),'on'],other('erin'),exit
    ],(a,n)=>picture(a,matchMedia('(prefers-reduced-motion: reduce)').matches?120:n,k,i,true),
      'Two people walk toward the chalk mark, each at their own pace.',null,72);
  }
  function together(k){
    mark('sakura',k===6?0:1);
    faces('sakura',[
      '“Can you walk me to my end? That way we get to finish what you were saying.”',
      'You walk her to the end. She walks you back to yours.','On your fourth crossing she asks whether you’ve eaten yet.'
    ],[['What’s for dinner?',T.supper,'dinner'],nextYear(),others,exit]);
  }
  const places=['counter','far end','steps','little gate'];
  const scripts=[
    ['breezy','You going? Can you help me with just this one thing first?','She hugs Erin with both arms, stands back and says “That was it.”'],
    ['debbie','Oh hold on, I almost forgot. You like the green ones right?','An apple goes in the bag. She rearranges the contents of the bag so the apple won’t get bruised.'],
    ['avery','Okay. Bye. I’m going in so you don’t have to watch me watching you leave.','She takes three exaggerated steps toward the car. Neither of them can keep a straight face.'],
    ['sakura','You’re walking, right?','“As far as I have to.” They take the first two steps together.']
  ];
  function leave(){
    const s=state().goodbye;
    if(s)return round(s,!!s.reply);
    faces('erin',[
      '“I’ve said my goodbyes. I was on my way down the steps and I thought, did I need to say goodbye to you in particular?”','“Well. Here I am.”',
      'There are four minutes before her ride. Four stops between the table and the gate.'
    ],[
      ['Walk her out',()=>round({i:0,time:4,stops:[],wave:[]}), 'go'],
      ['You can always just go',()=>end({i:4,time:4,stops:[],wave:[]}), 'skip'],other('sakura'),exit
    ]);
  }
  function atGate(a,t,q){
    const {r,e,box}=a;
    A.hills(a,5,47);r(0,47,202,58,wood);r(0,90,202,16,steel);
    for(let i=0;i<6;i++)r(0,47+7*i,202,1,coffee);
    for(let i=0;i<4;i++){
      A.person(a,scripts[i][0],22+42*i,61,q.stops.includes(i)?'right':'down');
      if(q.wave.includes(i))e(23+42*i,25,3,3,honey);
      if(q.stops.includes(i))e(34+i*42,63,5,2,cream);
    }
    const x=22+Math.min(152,q.i*42);
    A.person(a,'erin',x,80,q.i<4?'up':'right');A.prop(a,x+14,94,'erin',5);
    box(182,30,5,50,duck,ink,tint);box(176,23,19,17,honey,ink,cream);
    a.text(185,29,'14',ink);
    for(let i=0;i<q.time;i++)r(4+i*8,5,6,4,honey);
  }
  function round(q,reply=false){
    update({goodbye:{...q,reply}});
    if(q.i>=4&&!reply)return end(q);
    const j=reply?q.i-1:q.i,[k,line,action]=scripts[j];
    const more=(wait,wave=false)=>{
      const next={...q,time:Math.max(0,q.time-wait),i:q.i+1};
      if(wait>0)next.stops=[...q.stops,j];
      if(wave)next.wave=[...q.wave,j];
      round(next,wait>0);
    };
    page('By the '+places[j],[
      R.name(k)+' · “'+line+'”',reply?action:null,
      q.time>0?'Her ride comes in '+q.time+(q.time===1?' minute.':' minutes.'):'A horn sounds outside. The driver opens his door.'
    ],reply?[['Go on',()=>round(q),'next'],exit]:[
      ['Stop and talk · 2 min',()=>more(2),'stop'],['Wave',()=>more(0,true),'wave'],
      ['Keep going',()=>more(0),'past'],['Head straight for the gate',()=>end(q),'gate'],exit
    ],(a,n)=>atGate(a,n,q),'Four people on the way out. Erin’s red case rolls behind her.',null,0);
  }
  function end(q){
    update({goodbye:null,lastWave:q.wave,lastGoodbye:q.stops});
    mark('erin',q.stops.length>1?1:0);
    faces('erin',[
      q.stops.length>=2?'The driver is talking to somebody at the gate. For a moment he doesn’t see Erin. She waits by the case.':
        'There’s no one at the gate yet. Erin leans down to straighten a sticker on the case.',
      '“I just remembered what I wanted to say to you.”',
      q.stops.includes(1)?'She puts the apple in your hand.':'She takes the handle in the other hand.','“Bye.”'
    ],[
      ['Bye, Erin.',()=>last(0),'bye'],['Wait with her',()=>last(1),'wait'],['See you Thursday',()=>last(2),'again'],others,exit
    ]);
  }
  function last(v){
    update({bye:v});
    faces('erin',[
      ['She nods. You’re halfway up the steps when you hear her call out, “That’s really all it was!”',
        'You wait. She gets in. Through the glass you can see her pretending to be very busy getting the bag arranged.',
        '“Yes. Probably Thursday.” She waves and gets in.'][v],
      v===1?'She looks up. You’re still there.':'After a minute the hand comes out of the window again.',
      'The driver is still at the gate saying goodbye to somebody of his own.'
    ],[other('sakura'),['Another way out',leave,'again'],nextYear(),others,exit]);
  }
  function seat(){
    const old=state();
    page('Two ends of a bench',[
      T.age()===3?'They’ve cut a notch in each end of the seat so that it fits between the posts.':'Someone has lined the old notch with a little strip of felt.',
      T.age()>=5&&old.bye===1?'There’s a red case at your feet. “I haven’t left yet,” says Erin.':
        'From here the river is so bright the man on the other side seems to be walking a little way above it.'
    ],[T.option('erin'),T.option('sakura'),others,exit],(a,n)=>{
      const {r}=a;A.hills(a,T.age(),55);r(0,55,202,51,blue);
      for(let i=0;i<12;i++)r((n*2+i*19)%202,59+(i*7)%35,9,1,honey);
      r(0,91,202,15,coffee);A.bench(a,102,94);if(T.age()>=5&&old.bye===1)A.prop(a,137,98,'erin',5);
    },'The river beyond a small wooden bench.');
  }
  return {play,seat,time};
})();
