/* On the roof. Give a friend the good seat or draw everyone into a
   circle. Nobody needs an introduction twice. The blanket stays put. */
'use strict';
window.FarmDayOffPicnic=H=>{
  const {D,A,q,where,plan,edit,remember,book,lead,go,write,page,paint,press,bench,pause,ask,seen,say,text,fine}=H;
  const {keys,name,friends,actor,mod,stops,seven}=D;
  const V=FarmDayOffViews,S=FarmDayOffStreet;
  const {w,h,wave,pi,fit,rnd}=A;
  const {ink,black,navy,denim,blue,lake,sea,cyan,sky,iris,mist,ice,cream,white,lemon,sun,honey,rust,orange,red,
    coral,rose,pink,shell,violet,blush,bark,wood,clay,sand,beige,pine,deep,teal,grass,green,bud,lime}=A.C;
  const pair=k=>D.tables[k];
  const interval=k=>Math.max(0,H.day()-book(k).day);
  const colors=[rose,teal,blue,orange];
  const sites=['by the windscreen','in the sun','behind the little rail','on the shady side','facing the road','under the parasol'];
  const point=i=>[57+i%3*58,86+Math.floor(i/3)*40];
  const annual=(friend,companion='')=>({a:friend,b:companion,spots:companion?[0,2,1]:[0,1],color:D.index(friend)%4});
  const laid=k=>q().picnic?.a===k?q().picnic:book(k)?.spot||annual(k);
  function vignette(a,raw,pic,sel=-1){
    const {r,line,box,e,text}=a,n=A.frame(raw);
    const {a:k,b,spots,color}=pic;
    A.scale(a,0,-12,.6,()=>S.street(a,2*n,n,396));
    V.grassFloor(a,0,48,w,h-48);
    V.rail(a,0,57,w);
    V.rug(a,24,61,185,76,colors[color]);
    const people=b?[actor(k),actor(b),null]:[actor(k),null];
    const draw=Array.from({length:6},(_,i)=>[i,...point(i)]);
    for(const [i,x,y] of draw){
      const j=spots.indexOf(i),p=people[j];
      if(j<0){
        e(x,y,14,5,'#5a21386b');
        if(sel>=0){e(x,y-2,11,5,'#fff4c7ab');a.text(x,y-4,String(i+1),ink);}
        continue;
      }
      if(p){
        A.shadow(a,x,y,14,4);
        const dir=x<110?'right':x>125?'left':n%60<43?'down':'right';
        A.sprite(a,p,x,y+wave(.12*n+j),dir,0,1.27);
      }else {
        box(x-15,y-18,33,18,clay,ink,sand);
        for(let j=0;j<4;j++)r(x-11+j*7,y-16,3,15,beige);
        r(x-16,y-17,36,4,cream);
        e(x-9,y-19,6,5,coral);e(x+4,y-18,7,4,lemon);
        e(x+3,y-22,5,2,bud);
        FarmDayOffInteriors.tea(a,x+17,y+6);
      }
      if(sel===j){
        r(x-15,y+2,30,3,lemon);A.sparkle(a,x-12,y-28+wave(n*.3),3,lemon);
      }
    }
    A.parasol(a,208,119,teal);
    S.pigeon(a,13+wave(n*.08,10),130,n);
    if(pic.speaker){
      box(8,5,66,14,pine,ink,lemon);text(41,10,name(pic.speaker).toUpperCase(),white);
    }
  }
  const art=pic=>(a,n)=>vignette(a,n,pic);
  function second(k){
    if(!book(k))return H.ask(k);
    if(plan(k))return H.resume(k);
    if(!edit(k,{stage:'lunch',extra:false,follow:true,start:H.day(),setup:null},true))return;
    H.recast();guide(k);
  }
  function guide(k){
    if(!book(k)||!plan(k)?.follow)return ask(k);
    const v=plan(k),p=friends[k],c=pair(k),b=book(k),a=p.answers[b.i];
    if(v.setup)return arrange(k,!!v.setup.b,true);
    const body=fine('Two weeks on · '+a[4])+text(a[3])+text('Later, up on the little lawn…')+say(k,c.ask);
    page('The next seat',body,[
      ['Bring '+name(c.who)+' over',()=>arrange(k,true,true),'shared'],
      ['Let’s sit by ourselves',()=>arrange(k,false,true),'quiet'],
      ['Walk up to the lawn',()=>go('garden'),'walk'],pause(k)
    ],{alt:name(k)+' waits by the rail.',draw:A.preview('garden',k)});
  }
  function arrange(k,bring,continued=false){
    if(!book(k))return ask(k);
    const c=pair(k),other=bring?c.who:'';
    const old=continued?plan(k)?.setup:book(k)?.spot;
    const pic=JSON.parse(JSON.stringify(old&&old.b===other?old:annual(k,other)));
    const names=other?[name(k),name(other),'Basket']:[name(k),'Basket'];
    const intro=bring?say(other,c.answer):text(name(k)+' spreads the cloth out on the grass and smooths the wrinkles with both hands.');
    const board=bench('Room on the blanket','Arrange the people and the basket in six spots on a moving lawn.',
      intro+fine('Pick who to move. Tap another spot or ask them to move along. Everybody’s happy to sit where you choose.'),[
      ['Change the company',()=>arrange(k,!bring,continued),'company'],
      continued&&pause(k),!continued&&['On the upper lawn',lawn,'lawn']
    ]);
    let selected=0;
    function move(pos){
      const from=pic.spots[selected],to=pic.spots.indexOf(pos);
      if(to>=0)pic.spots[to]=from;
      pic.spots[selected]=pos;sync();
    }
    function sync(){
      if(continued&&plan(k)?.follow)edit(k,{setup:JSON.parse(JSON.stringify(pic))});
      const i=pic.spots[selected];
      board.update(names[selected]+' · '+sites[i]+'.',
        names.map((title,j)=>[title,()=>{selected=j;sync();},'seat'+j,sites[pic.spots[j]]]),
        [['‹ Along',()=>move(mod(i-1,6)),'prev'],['Next spot ›',()=>move(mod(i+1,6)),'next'],
         ['Change the cloth',()=>{pic.color=mod(pic.color+1,colors.length);sync();},'color'],
         [bring?'Make room for three':'Leave it for the two of us',()=>welcome(pic,continued),'settle']],names.length,[selected]);
    }
    sync();
    const pane=paint(board.root,(a,n)=>vignette(a,n,pic,selected));
    press(pane,(x,y)=>{
      const i=fit(Math.round((x-57)/58),0,2)+(y>92?3:0);
      const j=pic.spots.indexOf(i);
      if(j>=0&&j!==selected){selected=j;sync();}
      else move(i);
    });
  }
  function welcome(pic,continued){
    const {a:k,b:other}=pic,p=pair(k),old=book(k),line=other?p.shared:p.quiet;
    if(!old)return ask(k);
    const after=continued?{day:H.day(),choice:other?'The three of us':'Just us',i:other?0:1,line,
      echo:p.echo,program:friends[k].answers[old.i][3]}:old.after;
    const part={spot:pic,...(continued?{after,heard:false}:{})};
    if(!remember(k,part,continued))return;
    write({picnic:pic});H.recast();
    H.journal(k+'-lawn',name(k)+' · '+(other?'Room for '+name(other):'A seat for two')+' '+sites[pic.spots[0]]+'.');
    page('A place '+sites[pic.spots[0]],text(line)+
      (old.doodle?fine('Your chalk drawing is still there on the lawn.'):''),
      [continued&&['A few weeks on',()=>neighbor(k),'next'],
       ['Walk around the roof',()=>go('garden'),'garden'],
       other&&['Spend a day with '+name(other),()=>ask(other),'visit'],
       ['Stay for another stop',lawn,'lawn'],['Your day with '+name(k),()=>H.memory(k),'memory']
      ],{alt:'A picnic on the moving lawn.',draw:art(pic)});
  }
  function neighbor(k){
    if(!book(k))return ask(k);
    const b=book(k),after=b.after,c=pair(k),pic=laid(k);
    if(!after)return H.memory(k);
    if(!b.heard)remember(k,{heard:true});
    const label=seven.includes(k)?say(k,after.echo)+text(after.program):text(after.echo)+fine('You remember · '+after.choice+' · '+H.detail(k));
    page('Other afternoons',fine((interval(k)>=42?'A few weeks later':'Later in the story')+' · '+name(k))+label+
      (b.spot?fine('The cloth is still '+sites[b.spot.spots[0]]+'.'):'')+say(k,c.ask),[
      ['Bring '+name(c.who)+' up',()=>arrange(k,true),'shared'],
      ['Just for us today',()=>arrange(k,false),'quiet'],
      ['Our earlier days',()=>H.memory(k),'memory'],
      !plan(k)&&['Out together again',()=>H.call(k,true),'again'],
      ['Climb up to the lawn',()=>go('garden'),'garden']
    ],{alt:'A seat for '+name(k)+' on top of Number Zero.',draw:art({...pic,speaker:k})});
  }

  const notices={
    court:['A little girl sets a folding chair outside every door. At the last house she sets down two.',
      'A man comes up the stairs to water the plants. He’s carrying a colander full of lettuce instead of the watering can.',
      'Somebody by the rail is cutting a cucumber into four equal pieces. A little face peers down to check on the measurements.'],
    parade:['The market umbrellas are coming down, all but the one somebody’s hung a doll’s washing under.',
      'A gentleman buys one secondhand mitten. A little dog gets his whole head into it on the way home.',
      'There’s a queue outside the ice cream place. A person with two enormous cones comes back and joins it again.'],
    hall:['The person sweeping the hall finds a shirt button and gives it its own little chair.',
      'There’s an outbreak of applause behind the curtain. When it opens, six people are drying the dishes.',
      'The last warm bit of floor has become a very informal meeting place. Three pairs of socks are coming toward it.'],
    fields:['A dog runs out onto the field with a ball that belongs to an entirely different game.',
      'Seven people politely move to the left while a man with a mower goes through. Then all the way back to the right.',
      'A girl lying on the grass is making a face at the sky. She’s trying to get a little cloud exactly right.'],
    cut:['A man leans on the gate to let a duck through. There’s at least ten feet of open water beside it.',
      'The two ends of a conversation are walking up opposite banks. They stop together at each bend.',
      'Somebody has written an extremely small name on the side of a boat. You can just make out the first letter as it slides past.'],
    arches:['A cup rings as it comes out of the kiln. A second one answers almost a minute later.',
      'A trumpet player comes down the road and everybody looks up for the same reason. He’s carrying an enormous bunch of flowers.',
      'At the end of the row a curtain goes up in one of the workshop doors. Behind it a big empty room and an extraordinarily happy person.'],
    lido:['Seven people on the same side of the pool turn the page at once.',
      'A little boy takes the first step into the water. Very quietly, just behind him, a much older person does the same.',
      'A swimmer with a bright red cap is making slow headway toward the end of the lane with the custard tarts.']
  };
  function nearby(k,people){
    const id=people[mod(H.day()||0,people.length)];
    if(!id||!notices[k])return lawn();
    const f=friends[id],b=book(id);
    const row=notices[k][mod(H.day()+(q().looks||0),3)];
    page(stops[k][0],text(row)+(b?.after?text(b.after.program):b?text(f.answers[b.i][1]):say(id,f.call)),[
      [b?'Sit with '+name(id):'Yes, '+name(id)+'? ',()=>ask(id),'hello'],
      people.length>1&&['Stay a while',()=>{if(write({looks:mod((q().looks||0)+1,6)}))nearby(k,[...people.slice(1),people[0]]);},'wait'],
      ['Go up to the lawn',()=>go('garden'),'garden']
    ],{draw:A.preview(k,id),alt:stops[k][2]});
  }
  function lawn(){
    const visits=seen(),k=lead();
    if(k&&plan(k)?.follow)return guide(k);
    const invited=q().picnic?.a,first=visits.length?visits[mod(H.day()+(q().looks||0),visits.length)]:H.nominee();
    const pic=invited?laid(invited):annual(first);
    const who=pic.a,b=book(first),c=pair(first);
    const body=text(stops.garden[2])+
      (invited?text(pic.b?pair(who).shared:pair(who).quiet):'')+
      (b?say(first,c.ask):say(first,friends[first].call));
    page('The upper lawn',body,[
      [b?'Sit with '+name(first):'Go with '+name(first),()=>b?.after?neighbor(first):ask(first),'answer'],
      b&&['Ask '+name(c.who)+' over',()=>arrange(first,true),'shared'],
      b&&['Have a quiet lunch',()=>arrange(first,false),'quiet'],
      invited&&invited!==first&&['Find '+name(invited),()=>ask(invited),'find'],
      visits.length>1&&['The next stop',()=>{if(write({looks:(q().looks||0)+1}))lawn();},'wait'],
      visits.length&&['Other afternoons',()=>H.directory('past'),'past'],
      ['Walk around the lawn',()=>go('garden'),'walk'],['The lower deck',()=>go('bus'),'bus']
    ],{alt:'A lawn, two seats and a cloth in the sunshine.',draw:art(pic)});
  }
  return {lawn,second,guide,neighbor,nearby,arrange};
};
