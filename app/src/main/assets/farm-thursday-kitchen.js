/* A cold paperback and a two-person piece of furniture. */
'use strict';
window.FarmThursdayKitchen=(()=>{
  const T=FarmThursday,A=FarmThursdayArt;
  const {update,state,mark,page,talk,faces,exit,nextYear}=T;
  const {paper,ink,red,cream,coffee,honey,dark,blue,tint,duck,wood,light,lime,peach,pine,sand,shade,steel,pink}=A.C;
  const play=k=>k==='breezy'?carry():ice();
  const other=k=>['Look for '+FarmRow.name(k),()=>talk(k),'friend'];
  const clues=()=>state().found||[];
  function tree(a,x,y,c,size=1){
    const {r,line}=a;
    const px=(u,v)=>[x+u*size,y+v*size];
    r(...px(-4,-2),9*size,size,c);r(...px(0,-5),size,11*size,c);
    for(let dir of [-1,1])line(...px(0,-1),...px(dir*5,4),c,size);
  }
  function inside(a,n,focus){
    const {r,e,box,line}=a;
    r(0,0,202,106,coffee);box(6,-1,120,111,duck,ink,cream);box(15,1,100,99,blue,ink,tint);
    for(let v of [15,51,87]){r(16,v-1,98,4,cream);r(16,v+2,98,2,steel);}
    for(let x of [19,39,83,97])box(x,0,13,14,pine,ink,lime);
    box(26,25,41,26,coffee,ink,wood);
    for(let u of [28,47]){
      r(u,24,17,23,cream);r(u+2,26,12,1,coffee);
      for(let i=0;i<5;i++)r(u+2,29+i*3,10+(i%2)*3,1,sand);
    }
    r(38,21,4,21,red);r(59,34,5,5,peach);
    A.apple(a,96,45,red);tree(a,96,44,coffee);
    box(31,66,62,20,light,coffee);r(37,69,48,13,paper);
    for(let j=0;j<3;j++){
      const x=43+j*17;
      box(x-6,67,15,15,pink,coffee,peach);tree(a,x,74,coffee);r(x+1,71,3,j+2,pink);
    }
    box(121,4,75,102,tint,ink,paper);box(127,9,63,81,duck,ink);
    for(let j=0;j<3;j++)r(129,18+j*33,59,4,cream);
    for(let x of [136,151,168]){box(x,31,13,20,wood,ink);box(x,29,13,4,honey,coffee);r(x+2,36,9,8,paper);}
    r(138,72,40,12,light);r(139,72,28,3,cream);
    const p={apple:[96,45],paper:[60,75],book:[46,38],butter:[159,77]}[focus];
    if(p)for(let i of [-1,1]){
      const x=p[0]+i*16;
      r(x,p[1]-6,2,13,honey);r(x-(i>0?5:0),p[1]-7,7,2,honey);r(x-(i>0?5:0),p[1]+6,7,2,honey);
    }
    if(n%21>15)e(64,6,18,9,'#ffdb7c1f');
  }
  const evidence={
    book:['A cold paperback','There’s a chapter on the evolution of the eye, open to a page about scallops. The bottom corner is red.',
      '“See that? Somebody propped it open with the apple.”'],
    apple:['An apple with writing on it','Somebody wrote 木 on the apple. The little tree disappears into a wet, red blur at the bottom.',
      '“We’ve got fruit in a refrigerator. Don’t say we’re getting nowhere.”'],
    paper:['Three bits of red paper','Three attempts at writing the same little tree. The last one comes out pretty good.',
      '“Look at all the work somebody put into learning that. Now look at where they decided to try it out.”'],
    butter:['A perfectly respectable stick of butter','On the wrapper somebody has drawn a tiny face.',
      '“That was me,” says Breezy. “The butter is a separate matter.”']
  };
  function ice(focus){
    if(focus)update({found:[...new Set([...clues(),focus])]});
    const old=clues(),ready=['book','paper','apple'].every(k=>old.includes(k));
    page(focus?evidence[focus][0]:'Debbie’s investigation',focus?evidence[focus].slice(1):[
      'Debbie hands you the end of a very long scarf. She ties the other end to the door of the refrigerator.',
      '“In case you’re thinking about running off while I’m doing this.”','“Is anybody going to feed us?” says Breezy.'
    ],[
      ready&&['I think I know what happened',theory,'theory'],
      ...Object.entries(evidence).filter(([k])=>focus!==k).map(([k,q])=>[q[0],()=>ice(k),k,old.includes(k)?'Look again':'']),
      ['Close the door',()=>faces('debbie',['“I know what was in there a second ago,” says Debbie. “But that was before you shut it.”',
        '“It’s dark now,” says Breezy.'],[['Open it again',()=>ice(),'open'],exit]),'shut'],exit
    ],(a,n)=>inside(a,n,focus),'A book, an apple, three paper squares and a packet of butter.');
  }
  function theory(){
    faces('debbie',['“Okay. Book. Apple. Pieces of paper. I want a complete reconstruction.”',
      'Breezy climbs up on the counter so she can see.'],[
      ['Somebody was learning to write.',()=>verdict(0),'write'],['Somebody got hungry while reading.',()=>verdict(1),'eat'],
      ['Somebody needed a bookmark.',()=>verdict(2),'mark'],['Get Breezy to tell it',()=>verdict(3),'ask'],
      ['One more look',ice,'again'],exit
    ]);
  }
  function verdict(v){
    const outcomes=[
      ['“Sure. We’ve all written on the occasional apple.”','“Speak for yourself,” says Breezy. “Mine go straight on the bananas.”'],
      ['“And got as far as actually opening the fridge. I’ve done that.”','“The other day I found my keys in there,” says Breezy.'],
      ['“And then thought, oh my god, my bookmark’s going to go bad.”','Breezy is making a noise into her sleeve.'],
      ['“I did it.”','Breezy puts her hands up. “Well, I didn’t do the apple.”']
    ];
    faces('debbie',[...outcomes[v],'“Wait a minute. You know?”','Breezy hops down. “Go on. Pick it up.”'],[
      ['Pick up the book',()=>under(0),'book'],['Pick up the apple',()=>under(1),'apple'],exit]);
  }
  function under(i){
    page('Two trees',[
      i?'A little red tree, backwards, is drying on the page.':'The apple rolls an inch. A little red tree comes out from under it.',
      '“She wanted to show him how she did it when he got back,” says Breezy. “I didn’t know how long he’d be.”',
      '“You could have taken a picture.”','“She wanted to show him how she DID it.”',
      'From under the table, very quietly, “Daddy. Are you back?”'
    ],[
      ['Sit down with her',()=>repeat(0),'sit'],['Ask for a second apple',()=>repeat(1),'two'],exit
    ],(a,n)=>{
      const {r,e}=a;r(0,0,202,106,wood);
      for(let j=0;j<5;j++)r(0,10+j*22,202,2,coffee);
      for(let j=0;j<2;j++){r(11+j*55,14,54,80,sand);r(11+j*55,11,52,80,cream);}
      for(let j=0;j<7;j++)r(21,20+9*j,29+j%2*6,2,sand);
      tree(a,92,56,red,3);
      const x=126+Math.min(33,n*2);
      e(x,71,29,8,shade);e(x-10,51,21,24,red);e(x+8,52,20,23,red);
      r(x,17,3,18,coffee);e(x+11,22,10,3,lime);tree(a,x,51,coffee,3);
    },'An apple moves away from an open book. A small tree appears on the page.');
  }
  function repeat(v){
    mark('debbie',v);
    faces('debbie',[
      v?'You make two prints, side by side. She teaches you that this is 林.':'She fits your thumb against the soft place in the apple and rolls your hand over.',
      'You do it again. And again. All the way down the page.',
      '“We have to keep the apple, too,” says Debbie.',
      '“Oh my god,” says Breezy. “Where do you suggest I put it?”'
    ],[other('breezy'),['Have supper',T.supper,'eat'],['Try the other way',()=>under(0),'again'],nextYear(),exit]);
  }
  // Both ends, including the corner swept by a swinging leg, need room.
  const layouts=[
    ['.......','..#....','.......','...#...','.#..#..'],
    ['..##...','....#..','..#.#.#','....#..','.#.....'],
    ['#......','....#..','.#.#.#.','...#...','...##..']
  ];
  const starts=[[[0,4],[0,3]],[[0,1],[1,1]],[[0,1],[0,2]]];
  const goals=[[[6,1],[6,0]],[[5,0],[6,0]],[[5,3],[6,3]]];
  const same=(p,q)=>p[0]===q[0]&&p[1]===q[1];
  const plus=([x,y],[u,v])=>[x+u,y+v];
  const delta=(p,q)=>[p[0]-q[0],p[1]-q[1]];
  const spin=([x,y],i)=>[-y*i,x*i];
  function moves(j,pair){
    const [a,b]=pair,free=([x,y])=>layouts[j][y]?.[x]==='.',out=[];
    for(let [key,label,d] of [['left','← Left',[-1,0]],['up','↑ Forward',[0,-1]],['down','↓ Back',[0,1]],['right','→ Right',[1,0]]]){
      const q=[plus(a,d),plus(b,d)];
      if(q.every(free))out.push([key,label,q]);
    }
    for(let pivot=0;pivot<2;pivot++){
      const p=pair[pivot],o=pair[1-pivot];
      for(let s of [-1,1]){
        const d=spin(delta(o,p),s);
        if(!free(plus(o,d))||!free(plus(p,d)))continue;
        const q=pair.slice();q[1-pivot]=plus(p,d);
        out.push(['turn'+pivot+(s>0?'r':'l'),(pivot?'Breezy':'You')+' hold · '+(s>0?'↷ clockwise':'↶ counterclockwise'),q]);
      }
    }
    return out;
  }
  const won=(j,pair)=>goals[j].every(p=>pair.some(q=>same(p,q)));
  function plan(j,pair){
    const table=[[pair,[]]],seen=new Set();
    for(const [p,route] of table){
      const id=p.flat().join();
      if(seen.has(id))continue;
      if(won(j,p))return route;
      seen.add(id);
      for(let [key,label,next] of moves(j,p))table.push([next,[...route,{key,label,next}]]);
    }
    return [];
  }
  function grid(a,n,j,pair){
    const {r,e,box,text}=a;
    r(0,0,202,106,dark);
    for(let y=0;y<5;y++)for(let x=0;x<7;x++){
      const u=27+x*21,v=4+y*20;
      const goal=goals[j].some(g=>same(g,[x,y]));
      r(u,v,20,19,goal?lime:(x+y)%2?wood:sand);r(u,v+7,18,1,goal?pine:coffee);
      if(goal){r(u+2,v+1,16,17,duck);r(u+3,v+2,14,15,lime);text(u+10,v+7,'X',pine);}
      if(layouts[j][y][x]==='#'){
        box(u+1,v+2,19,17,steel,ink,tint);box(u+2,v,17,15,blue,ink,tint);
        r(u+5,v+5,11,4,ink);r(u+6,v+5,9,2,tint);
      }
    }
    const pos=([x,y])=>[37+x*21,13+y*20];
    const [h,i]=pos(pair[0]),[b,c]=pos(pair[1]);
    box(Math.min(h,b)-8,Math.min(i,c)-8,17+Math.abs(b-h),16+Math.abs(c-i),red,ink,peach);
    for(let [p,q,col] of [[h,i,tint],[b,c,honey]]){
      e(p,q,6,6,coffee);e(p,q-1,6,6,col);text(p,q-3,p===h&&q===i?'Y':'B',ink);
    }
    text(13,46,'YOU',tint);text(187,46,'B',honey);
  }
  const title=['Past the icebox','Through the ticket office','Down to the pier'];
  function carry(){
    const game=state().move;
    if(game)return move(game);
    faces('breezy',[
      '“God, no. I don’t need you to help me think. I need you to physically help me.”',
      'There’s a red bench wedged between the wall and the icebox. A hand appears at the far end.',
      '“That’s my end. You’re going to want to pick yours up, too.”'
    ],[
      ...title.map((v,j)=>[v,()=>start(j),'room'+j,['The first corner','A tight squeeze','The scenic route'][j]]),
      other('debbie'),exit
    ]);
  }
  function start(j){move({j,pair:starts[j],steps:[]});}
  function move(job,hint=false){
    const {j,pair,steps}=job;
    if(won(j,pair))return landed(j,pair);
    update({move:job});
    const options=moves(j,pair);
    const lead=steps.length===0?'“Okay. Aim for the two green Xs. I’ve got the end with the B.”':
      steps.length===3?'“On three. Oh. You’ve already moved it.”':
      steps.length===9?'Debbie walks by eating an apple. “How many of these did you get?”':null;
    const help=hint&&plan(j,pair)[0];
    const forward=(next,lead=false)=>move({j,pair:next,steps:[...steps.slice(-63),pair]},lead);
    page(title[j],[
      lead,!steps.length&&'Take a step together, or hold one end still and swing the other one around. Only moves with enough room are shown.',
      hint&&(help?'Breezy points. “'+help.label+'.”':'“Okay. We’re wedged. Let’s go back.”')
    ],[
      ...options.map(([key,label,next])=>[(help?.key===key?'➜ ':'')+label,()=>forward(next),key]),
      steps.length&&['Step back',()=>move({j,pair:steps.at(-1),steps:steps.slice(0,-1)}),'undo'],
      help?['Let Breezy lead',()=>forward(help.next,true),'lead']:['Which way?',()=>move(job,true),'hint'],
      ['Start over here',()=>start(j),'reset'],['Put it down',()=>{update({move:null});carry();},'out'],exit
    ],(a,n)=>grid(a,n,j,pair),'A bench, two hands marked Y and B, blue obstacles and two green squares.',null,0);
  }
  function landed(j,pair){
    const answer=pair[0][j===0?1:0]<pair[1][j===0?1:0]?0:1;
    mark('breezy',answer);
    update({move:null,moved:[...new Set([...(state().moved||[]),j])]});
    const lines=[
      ['“Sit. The thing I needed physical help with was sitting down.”','Debbie comes around the corner with three plates. She sets them on your knees before she sits.'],
      ['“Does anybody know where they want it?”','Debbie leans out of the ticket window. “I’m going to need two tickets if you want to take that thing on the train.”'],
      ['Breezy waves to Debbie at the far end of the pier. Debbie goes inside and comes back with the cushions.',
        '“This is what I was trying to tell you,” says Breezy. “If you go all the way around the building, the sun keeps setting.”']
    ];
    faces('breezy',[...lines[j],answer?'Debbie paints a yellow arrow on your end. “For next time.”':
      'Breezy tears a strip of green tape off her sleeve and presses it over a scratch in the wood.'],[
      j<2&&[title[j+1],()=>start(j+1),'nextroom'],j===2&&['Stay for sunset',T.land,'sun'],
      ['Have supper',T.supper,'eat'],other('debbie'),nextYear(),exit
    ]);
  }
  return {play,moves,plan,starts,goals,won};
})();
