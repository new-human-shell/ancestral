/* The Keyhole. Two projectors, one narrow observation. Each print
   comes from the player's actual film run under both assumptions.
   No stored answer key. Two identical results can be useful evidence. */
'use strict';
window.FarmPawTrials=(()=>{
  const S=FarmPawState,M=FarmPawModel,T=FarmPawStages,R=FarmPawReels,H=FarmPawHand;
  const A=FarmPawPaint,C=FarmPawCards,J=FarmPawSound;
  const {open,page,label,text,fine,read,grid,slot,get,put,tell,status,buttons}=H;
  const {night,black,wine,brick,red,vermilion,blush,ink,navy,slate,lavender,silk,mauve,plum,rain,sea,sky,pale,glass,
    teal,pool,fir,leaf,jade,mint,lime,aqua,wood,cocoa,oak,clay,honey,rust,amber,peach,gold,lemon,butter,milk,white}=A.p;
  const lenses=[
    {
      tests:[
        ['One cold handle','In his mouth','On the board',(g,s)=>s.taken],
        ['The middle shelf','A cat','No cat',(g,s)=>s.c===10],
        ['The cloth','A spare cup','Bare cloth',(g,s)=>s.done]
      ],
      ask:'What if we can see only the handle? How much of a visit would fit into that picture?',
      proof:'That tells me which cup was cold. It doesn’t tell me where Mira is. I’ve just made a list of four more places she could have gone.',
      blur:'A handle photographed in the same place at two different times could have been round the room in the interval.'
    },
    {
      tests:[
        ['The brass mat','Occupied','Empty',(g,s)=>s.latched],
        ['Eli’s shoes','On the left','Not on the left',(g,s)=>s.x<3],
        ['The bell cord','Pulled','Loose',(g,s)=>s.done]
      ],
      ask:'If I could see the soles of Eli’s shoes, would I need to open up the wall?',
      proof:'I can tell how the tubes go. I still have absolutely nothing on the subject of buttons in bells.',
      blur:'If you sing straight down the middle it doesn’t matter which end of the building is which.'
    },
    {
      tests:[
        ['The middle stop','Bus outside','No bus',(g,s)=>s.x===3],
        ['The left hatch','Bus under it','Empty road',(g,s)=>s.x===1],
        ['The seat','Book aboard','Empty seat',(g,s)=>s.loaded&&!s.done]
      ],
      ask:'Could you decide which way a bus went without ever seeing it move?',
      proof:'You had to tell me when you looked. A photograph and a watch are a perfectly good little movie.',
      blur:'Every seventh stop they go past the same bench. If I only ever sit on that bench, both timetables suit me.'
    },
    {
      tests:[
        ['The viewer','Lit','Dark',(g,s)=>s.done],
        ['Glass on the left','Light on it','Dark glass',(g,s)=>g.beam(s).some(p=>p.pos===8)],
        ['The centre glass','Bright','In shadow',(g,s)=>g.beam(s).some(p=>p.pos===10)]
      ],
      ask:'Eva has covered up both ends of the room. Can you tell where the light begins?',
      proof:'It’s rather lovely to be able to go looking for a lamp in the middle of a piece of glass.',
      blur:'It was a very good reflection. For a minute I was prepared to go downstairs and turn it off.'
    },
    {
      tests:[
        ['The passenger','Aboard','On a landing',(g,s)=>g.aboard(s)],
        ['The left ladder','Car here','Empty rail',(g,s)=>g.platform(s)===1],
        ['The red lantern','Picked up','On its hook',(g,s)=>s.lamp]
      ],
      ask:'If I look out just once and the car is in the middle of the track, which end of it is the front?',
      proof:'Next time I’ll get off at the station instead of trying to decide whether it’s coming to me.',
      blur:'I might have to leave the shutter open long enough for a person to get on board.'
    },
    {
      tests:[
        ['The cushion','Occupied','Empty',(g,s)=>s.c===0],
        ['The left curtain','In the light','In shadow',(g,s)=>g.spot(s)<3],
        ['The little shade','Down','Up',(g,s)=>s.done]
      ],
      ask:'Can we tell which way the usher set out before the handsome gentleman in orange distracts him?',
      proof:'I wonder if this would work with the sound turned off. Doctor wouldn’t like that condition at all.',
      blur:'Both ushers carry him home exactly the same way. He makes himself very easy to carry.'
    },
    {
      tests:[
        ['The spring','Open','Shut',(g,s)=>s.x===g.mark],
        ['Left of the aisle','A chair','No chair',(g,s)=>s.x<3],
        ['The blind','Pulled','Closed',(g,s)=>s.done]
      ],
      ask:'If we’ve only got a picture of the chair, how could we see where the old door used to be?',
      proof:'We’ve found the catch in the floor. The owner of the hat has got away.',
      blur:'Suppose someone had walked into our discussion just as we pushed the chair to one side. They’d have thought we were trying to make room.'
    },
    {
      tests:[
        ['Left of the glass','An echo','No echo',(g,s)=>s.ghost>=7&&s.ghost<10],
        ['Both pedals','Down','Released',(g,s)=>s.lit],
        ['The camera','Exposed','Waiting',(g,s)=>s.done]
      ],
      ask:'How long would a cat have to stand still for his shadow to catch him?',
      proof:'I can tell you what kind of glass I used. You’ll still have to ask me who was behind the camera.',
      blur:'For a little while there’s only the cat. It would be easy to write a whole theory of shadows while waiting for one to turn up.'
    }
  ];
  function shoot(i,commands){
    const specs=M.group(i,2),frames=[specs.map(M.initial)];
    let film='';
    for(const k of M.clean(commands)){
      const last=frames[frames.length-1],v=M.shoot(specs,last,k);
      const next=v||M.shoot(specs,last,'w');
      if(!next)break;
      frames.push(next);film+=v?k:'w';
    }
    return {i,specs,frames,film};
  }
  function sample(seq,j,at){
    const [name,on,off,probe]=lenses[seq.i].tests[j];
    const value=seq.frames[at].map((b,k)=>!!probe(seq.specs[k],b));
    return {name,value,labels:value.map(v=>v?on:off),diff:value[0]!==value[1]};
  }
  function match(seq,different=true){
    for(let at=1;at<seq.frames.length;at++){
      for(let j=0;j<3;j++)if(sample(seq,j,at).diff===different)return {at,j};
    }
    return null;
  }
  function example(i){
    const specs=M.group(i,2),start=specs.map(M.initial);
    const query=b=>lenses[i].tests.some(([,y,n,test])=>!!test(specs[0],b[0])!==!!test(specs[1],b[1]));
    const path=M.search(specs,start,query,7000).path;
    return path?shoot(i,path):null;
  }
  const records=s=>s.tests||{};
  const inked=(s,b='diff')=>S.count(8).filter(i=>records(s)[i]?.[b]);
  const ready=s=>inked(s).length===8&&inked(s,'same').length===8;
  const back=['The Keyhole','paw-trials','trials'];
  const save=(seq,j,at)=>{
    const s=S.read(),i=seq.i,card=sample(seq,j,at);
    const tests=s.tests??={};
    const paper=tests[i]??={};
    const k=card.diff?'diff':'same';
    paper[k]={j,film:seq.film.slice(0,at)};
    S.write(s);
    if(ready(s))S.event('apart','Jing and I found eight ways to tell two mornings apart and eight ways to mistake one for the other.');
  };
  function plates(a,i,seq,j,at){
    const {r,e,f,box,line,film,text,cat,star,ring,glow,pages,cup,lamp,chair}=a;
    const edge=[gold,pale],card=sample(seq,j,at);
    r(0,0,224,96,night);
    for(let b=0;b<2;b++){
      const x=58+b*108,z=card.value[b],u=edge[b];
      box(x-51,6,101,61,wine,black,clay);
      box(x-47,10,93,52,z?teal:ink,black,slate);
      box(x-40,13,79,45,z?pool:navy,black,night);
      text(x-34,16,b?'B':'A',u);
      for(const q of [-1,1])for(const h of [-1,1]){
        line(x+31*q,35+h*17,x+25*q,35+h*17,lavender);
        line(x+31*q,35+h*17,x+31*q,35+h*12,lavender);
      }
      if(z){
        glow(x,36,u,21);
        a.local(x,48,2,false,()=>{
          if(i===0)cup(0,0,glass);
          else if(i===1)ring(0,-2);
          else if(i===2){pages(-8,0,16,red);pages(-6,-5,13,leaf);}
          else if(i===3||i===5)star(0,-6,lemon,5);
          else if(i===4)lamp(0,-6);
          else if(i===6)chair(0,2,red);
          else{e(0,-6,8,8,night);e(0,-6,6,6,slate);e(0,-6,5,5,sea);star(-1,-7,glass,2);}
        });
      }else{
        e(x,35,10,10,slate);e(x,35,7,7,ink);r(x-5,35,11,1,lavender);
      }
      for(let q=0;q<3;q++)r(x-49,23+q*9,3,5,honey);
      e(x+43,31,2,2,z?lemon:wood);
    }
    const low=Math.max(0,Math.min(at-12,seq.frames.length-25)),high=Math.min(seq.frames.length,low+25);
    r(8,68,208,22,black);
    for(let index=low;index<high;index++){
      const x=16+(index-low)*8,v=sample(seq,j,index);
      if(index===at)box(x-1,69,7,20,ink,butter);
      for(let b=0;b<2;b++)r(x,(b===0?78:86)-(v.value[b]?5:0),5,2,edge[b]);
    }
    C.border(a);
  }

  function board(i,source=0,opening=null){
    const s=S.read();
    if(!S.seen(s,i))return table();
    const defaultCut=[0,1,2].find(k=>S.finished(s,i,k));
    const m=S.finished(s,i,source)?source:defaultCut;
    const variant=!!opening?.custom;
    const strip=opening?.film??S.clip(s,i,m).print;
    const seq=shoot(i,strip||S.clip(s,i,m).best);
    const total=seq.film.length;
    let focus=opening?.j??0,at=Math.max(0,Math.min(total,opening?.at??0));
    const topic=lenses[i];
    const root=page(T.titles[i],
      label(variant?'Test strip':'From your cut '+S.cuts[m],'The Keyhole')+
      H.canvasAt('viewer',224,96,'Two little projectors and two traces.')+slot('observation','dp-pair')+
      status('say')+grid('play',3)+grid('instruments',3)+grid('keep')+
      text(topic.ask)+fine('The same moves run through both versions. Choose one tiny part of the scene to observe. A high mark means yes, a low one means no. Pin a pair that match and a pair that differ.')+
      grid('choose')+slot('action','dp-timeline'),[
        ['The whole reel',()=>FarmPaw.reel(i),'reel'],back,H.room
      ]);
    const canvas=get(root,'viewer'),layer=A.kit(FarmPlacesArt.kit(canvas));
    function find(){
      const place=match(seq);
      if(place){at=place.at;focus=place.j;refresh('The two marks are different here.');return;}
      const alt=example(i);
      if(!alt)return tell(root,'say','Try the other strip.');
      const spot=match(alt);
      if(!spot)return;
      board(i,m,{film:alt.film,custom:true,...spot});
    }
    function refresh(note=''){
      plates(A.kit(layer),i,seq,focus,at);
      const card=sample(seq,focus,at),same=!card.diff;
      canvas.setAttribute('aria-label',card.name+'. A · '+card.labels[0]+'. B · '+card.labels[1]);
      put(root,'observation',card.labels.map((x,j)=>H.cycle(x,S.cuts[j])).join(''));
      const action=M.names[seq.film[at-1]]||'Hold';
      tell(root,'say',note||'Frame '+at+' / '+total+' · '+action+' · '+(same?'Same result':'Different results'));
      buttons(root,'play',[
        ['‹ Back',()=>go(at-1),'prev',null,null,!at],
        ['Pin pair',()=>{save(seq,focus,at);J.cue(same?'p':'secret');findings(i,m,{film:seq.film,j:focus,at,custom:variant});},'pin',null,null,!at,'go'],
        ['Next ›',()=>go(at+1),'next',null,null,at>=total]
      ]);
      buttons(root,'instruments',topic.tests.map(([title],j)=>[title,()=>{focus=j;refresh();},'view-'+j,null,j===focus]));
      buttons(root,'keep',[
        ['Find a difference',find,'clue'],[at===total?'First frame':'Last frame',()=>go(at===total?0:total),'end']
      ]);
      buttons(root,'choose',[
        ...S.count(3).filter(j=>S.finished(s,i,j)&&(j!==m||variant)).map(j=>['Use strip '+S.cuts[j],()=>board(i,j),'source-'+j]),
        ...['same','diff'].map((k,j)=>{
          const f=records(s)[i]?.[k];
          return f&&['Pinned · '+(j?'different':'same'),()=>board(i,m,{...f,at:f.film.length,custom:true}),'kept-'+k];
        })
      ]);
      put(root,'action',H.filmstrip(seq.film.slice(Math.max(0,at-15),at)));
    }
    function go(position){at=Math.min(total,Math.max(0,position));refresh();}
    H.touch(canvas,(x,y)=>{
      if(y<65){go(at+(x<112?-1:1));return;}
      const first=Math.max(0,Math.min(at-12,seq.frames.length-25));
      go(first+Math.round((x-18)/8));
    });
    H.keys(root,key=>{
      if(key==='ArrowLeft')go(at-1);
      else if(key==='ArrowRight')go(at+1);
      else return false;
      return true;
    });
    refresh();
  }
  function findings(i,m,opening){
    const seq=shoot(i,opening.film),card=sample(seq,opening.j,opening.at),record=records(S.read())[i];
    const topic=lenses[i];
    return page(card.diff?'We could tell':'It could be either',
      label(card.name,'Frame '+opening.at)+text('A · '+card.labels[0]+'    B · '+card.labels[1])+
      read('jing',card.diff?topic.proof:topic.blur)+
      fine(record.diff&&record.same?'Both pairs are pinned.':'Leave a space for a pair that '+(card.diff?'agree.':'disagree.')),[
        ['Go back to the viewer',()=>board(i,m,opening),'again'],back,
        ready(S.read())&&['The paper screen',paper,'paper'],
        ['Back to the reel',()=>FarmPaw.reel(i),'reel']
      ],{kind:'booth',people:['jing',R[i].people[0]],item:true});
  }
  function table(){
    const s=S.read(),row=S.watched(s);
    return page('The Keyhole',label('In agreement · '+inked(s,'same').length,'Apart · '+inked(s).length)+
      read('jing','I made an expensive mistake with the lens. We’re going to have to look at one small thing at a time. Shall we see if that’s enough?')+
      text(row.length?'Put one of your films through both projectors. Look for a moment when the same thing happens in both strips and a moment when the difference matters.':
        'There’s a space on the table for your first film.'),[
        ready(s)&&['The paper screen',paper,'paper'],
        ...row.map(i=>[T.titles[i],()=>board(i),'test-'+i,
          [records(s)[i]?.same?'Same':'',records(s)[i]?.diff?'Different':''].filter(Boolean).join(' · ')||'Choose a detail']),
        H.street,H.room
      ],'desk');
  }
  function paper(){
    if(!ready(S.read()))return table();
    page('The paper screen',text('Eli hangs the pages in two long rows and opens the windows. All afternoon the pages at the back pass in front of the ones at the front.')+
      read('jing','I put fifteen hours into a talk once, and just before I started a girl came up and asked if I’d mind letting her know at the end if I’d changed my mind.')+
      text('Jing folds back one corner of the screen so that you can see her.')+
      read('jing','I think I can do that now.'),[
        ['What made a difference?',()=>catalog('diff'),'diff'],['What stayed the same?',()=>catalog('same'),'same'],back,H.room
      ],{kind:'booth',people:['jing','eli']});
  }
  function catalog(k){
    const s=S.read();
    if(!ready(s))return table();
    const cells=S.count(8).map(i=>{
      const data=records(s)[i][k],seq=shoot(i,data.film),card=sample(seq,data.j,data.film.length);
      return H.slip(T.titles[i]+' · '+card.name,'A · '+card.labels[0]+'    B · '+card.labels[1]);
    });
    page(k==='diff'?'What changed':'What held',cells.join(''),[
      ['The paper screen',paper,'paper'],back,H.room
    ]);
  }
  FarmLife.register({'paw-trials':table});
  return {lenses,shoot,sample,match,example,records,inked,ready,plates,board,table,paper};
})();
