/* The last local. The first time the twelve-month train comes in, a
   contact print of the lot stays in the ticket office. The market can
   keep changing after that. */
'use strict';
window.FarmLotNight=(()=>{
  const B=FarmLotBuild,U=FarmLotPlan,H=FarmLotFolk,G=FarmLotGoods,A=FarmLotArt,K=FarmLotBank;
  const W=FarmLotGarden,R=FarmLotGames,L=FarmLotLetters,V=FarmWireFigures;
  const {ink,wood,red,cream,sand,gold,teal,mint,white,grape,plum,pearl,pink}=A.C;
  const {text,fine,canvas,animate}=FarmPage;
  const age=()=>FarmYears.age();
  const years={
    3:['Can I punch it?','It takes both of Luna’s hands and one of yours. A perfect little moon drops out of the ticket. She puts the moon in her pocket and gives the ticket back.'],
    5:['How do the lights know?','You show her the switch. She squats next to it until it’s time to go. When Mei says “one, two, three,” she makes it daytime on the river.'],
    8:['Daddy, could you stand over there?','She goes all the way to the far end of the platform to buy a ticket by herself. Halfway back she breaks into a run. She’s got two.'],
    15:['I’ll get the next one.','You let the train go. She wants to finish telling you something about school. You miss the next two trains for the same reason.'],
    28:['I used to think you liked the train.','“I do.”\n“I mean, the year I made us sit here for hours. I thought that was why you stayed.”\nShe picks a little circle of paper out of the table with the nail of her thumb. “I get it now.”']
  };
  const complete=(q=B.state())=>q.day>=12&&B.amount(q)===40&&B.works(q)===12&&K.count(q)===6&&R.total(q)===18;
  const status=q=>[B.amount(q)+'/40 requests',B.works(q)+'/12 projects',K.count(q)+'/6 works',R.total(q)+'/18 ribbons'].join(' · ');
  const rideRow=q=>complete(q)&&['Every stop on the line',()=>ride(),'ride','One car, all forty neighbors'];
  const ticketPhoto=()=>['The first print',()=>print(true),'print'];
  function start(){
    if(!B.started())return U.start();
    const q=B.state();
    FarmLotFair.night('Lights on the water',text('Breezy has taken all the little paper cones off the Christmas lights. She tosses one into the river. It floats away, right side up.')+
      fine(q.day>=12?'The anniversary train runs whenever somebody wants to see it.':'A special train after twelve Saturdays · '+(12-q.day)+' to go')+
      fine('For a ride through every stop · '+status(q)),[
        q.day>=12&&['The last local',end,'year','Luna · '+age()+(q.ages?.[age()]?' · again':'')],
        rideRow(q),['Leave the gate open',()=>choose(),'choose',q.who?'Waiting for '+H.name(q.who):'One more person'],
        q.photo&&ticketPhoto(),FarmLotDay.park,FarmLotDay.fair,L.projectRow,U.order,U.bell,U.office,B.back
      ]);
  }
  function choose(){
    const q=B.state();
    U.panel('Who’s still coming?',text('You can hear them running from the station. The bell rope is in your hand.'),[
      ...H.keys.map(k=>[H.name(k),()=>gate(k),'guest-'+k,B.has(k,q)?H.people[k][5]:H.ticket(k)]),
      FarmLotDay.evening,U.office,B.back
    ],'turnstile');
  }
  function gate(k){
    if(!H.has(k))return;
    const q=B.state(),seen=B.has(k,q);
    if(!B.save(q,{who:k}))return;
    const root=U.panel('One more person',canvas(208,112,'The last person at the gate')+
      text(H.name(k)+' arrives, out of breath. You pull the rope. Behind you the whole place comes on at once.')+
      text(seen?'For tonight the sign over the ticket window has been changed. It reads “'+H.people[k][5]+'.”':H.people[k][3]),[
        [seen?'See the little thing':'About that request',()=>L.ask(k),'ask'],q.day>=12&&['Catch the train',end,'year'],
        ['Someone else',choose,'choose'],FarmLotDay.evening,U.office,B.back
      ],'turnstile');
    const layout=W.build(q,true);
    animate(root,(_,t,d)=>{
      const a=FarmPlacesArt.kit(d.canvas),move=FarmSkyArt.motion(),u=move?Math.min(t,36):36;
      d.drawImage(layout.c,191,354,208,112,0,0,208,112);
      for(let p of layout.stamps)if(p.y>=350)d.drawImage(p.image,p.x-236,p.y-430);
      A.pennants(a,2,6,205,6,u>=30);
      for(let x of [22,186])A.lamp(a,x,77,u>=30);
      V.actor(a,k,26+u*2,77,u<36?'right':'down',u<36?1+(t%2):0,1.94,true,age());
      if(seen&&u===36)L.souvenir(a,128,63,k);
    },FarmSkyArt.motion()?72:0);
    FarmScore.phrase([0,4,2,5],true);
  }
  function end(){
    const q=B.state();if(q.day<12)return start();
    const previous=q.ages?.[age()],done=q.photo;
    const photo=done||{day:11,title:q.title,sites:q.sites,projects:q.projects,help:q.help,arrivals:q.arrivals};
    if(!B.save(q,{photo,ages:{...q.ages,[age()]:true}}))return;
    if(!previous)B.stamp('train-'+age(),'On the platform · Luna at '+age());
    const root=U.panel('The last local',canvas(288,132,'Two friends under the station clock')+
      text('“Hey,” says Debbie. “When the guy gave us the key he said to get it back to him by the end of the year.”')+
      text('Breezy takes it from her. She walks round the ticket office, comes in by the other door and puts it back in Debbie’s hand.')+
      fine(photo.title+' · '+q.arrivals+' visits in '+q.day+' Saturdays'),[
        ['Luna tugs at your sleeve',platform,'luna','At '+age()],ticketPhoto(),rideRow(q),FarmLotDay.renameRow,FarmLotDay.evening,U.office,B.back
      ],'moontide');
    drawTrain(root,q);
  }
  function drawTrain(root,q){
    const active=FarmSkyArt.motion();
    animate(root,(_,i,d)=>{
      const a=FarmPlacesArt.kit(d.canvas),t=active?i:78;
      const {r,e,line,box}=a;
      a.fade(0,86,[ink,grape,plum,pink]);
      for(let j=0;j<35;j++)r(A.noise(2,j)%288,A.noise(6,j)%60,1,1,j%2?white:gold);
      e(203,40,16,16,pearl);e(208,34,14,14,grape);
      for(let j=0;j<23;j++){
        const y=54+A.noise(j,89)%27;
        box(j*13-4,y,14,81-y,plum,ink,mint);
        for(let m=0;m<2;m++)r(j*13+m*6-2,y+3,3,4,(j+m)%3?gold:teal);
      }
      r(0,79,288,8,ink);r(0,81,288,1,sand);r(0,84,288,1,wood);
      K.train(a,Math.round(449-496*Math.pow(Math.max(0,1-t/195),2)),81,true);
      r(0,87,288,45,wood);r(0,87,288,4,cream);
      for(let j=0;j<5;j++)r(0,93+j*9,288,1,plum);
      for(let x of [16,262]){a.box(x,0,9,112,red,ink,gold);box(x-4,98,17,15,teal,ink,mint);}
      r(0,0,288,12,ink);r(0,11,288,3,wood);A.pennants(a,25,15,262,15,true);
      line(44,8,44,23,ink,3);e(44,30,13,13,ink);e(44,30,11,11,gold);e(44,30,9,9,cream);
      line(44,30,43,23,plum,2);line(44,30,50,26,plum);
      V.actor(a,'debbie',123,115,'right',0,1.68,true,age());
      V.actor(a,'breezy',154,115,'left',0,1.68,true,age());
      if(q.who&&!['debbie','breezy'].includes(q.who))V.actor(a,q.who,222,104,'up',0,1.25,true,age());
      e(139,93,3,3,gold);r(138,94,2,7,gold);r(139,99,4,2,gold);
      FarmSkyArt.sparkle(a,137,93,t,white);
    },active?92:0);
  }
  function platform(){
    const q=B.state(),[title,body]=years[age()]||years[3];
    FarmLotFair.night('Luna · '+age(),text('“'+title+'”')+text(body)+fine('On the platform · '+Object.keys(q.ages).join(' · ')),[
      ticketPhoto(),rideRow(q),['The train goes by',end,'year'],U.office,B.back
    ],{...q,bank:(q.bank||0)|16});
  }
  function print(first){
    const q=B.state(),shot=first?q.photo:q;
    if(!shot)return start();
    const root=U.panel(first?'The first print':'This Saturday',canvas(A.w,A.h,shot.title)+
      text(shot.title+' · '+B.count(shot)+' stalls · '+shot.arrivals+' visits')+
      fine('Debbie marked the date in pencil on the back. “The year they let us keep the key.”'),[
        [first?'Look at the market now':'The December print',()=>print(!first),'swap'],rideRow(q),FarmLotDay.evening,U.office,B.back
      ],'moontide');
    U.thumb(shot,root,true);
  }
  function ride(stop=B.state().lastStop??0){
    const q=B.state();
    if(!complete(q))return start();
    stop=(stop+20)%20;
    if(!B.save(q,{lastStop:stop,rode:(q.rode||0)|(1<<stop)}))return;
    const all=(1<<20)-1;
    if(q.rode!==all&&B.state().rode===all)B.stamp('every','The conductor punched every square on the card.');
    const k=H.keys[stop],j=H.keys[stop+20],b=q.sites[stop];
    const root=U.panel(G.ground(stop)+' · '+(b?G.name(b.type):'The grass lot'),
      canvas(208,130,'The station lot from the local')+
      '<div class="lot-tools">'+U.tool('prev','‹ Back')+U.tool('go',stop<19?'Next ›':'First ›')+'</div>'+
      text(H.name(k)+' and '+H.name(j)+' are waiting on the platform.')+
      fine('Ticket · '+B.state().rode.toString(2).replaceAll('0','').length+' of 20 marks'),[
        B.state().rode===all&&['The other side of the ticket',reverse,'other'],
        ...[k,j].map(key=>[H.name(key),()=>L.ask(key),'ask-'+key,H.people[key][5]]),
        FarmLotDay.evening,U.office,B.back
      ],'moontide');
    U.bind(root,{prev:()=>ride(stop-1),go:()=>ride(stop+1)});
    const layout=W.build(q,true),{x,y}=A.xy(stop),motion=FarmSkyArt.motion();
    animate(root,(_,t,d)=>{
      const u=motion?Math.max(0,18-t):0;
      const shift=Math.floor(u*u*.36);
      const a=FarmPlacesArt.kit(d.canvas),{r,box,e}=a;
      r(0,0,208,130,ink);
      const px=104-x+shift,py=84-y;
      d.drawImage(layout.c,px,py);
      for(let v of layout.stamps)d.drawImage(v.image,px+v.x-45,py+v.y-76);
      r(0,85,208,25,wood);r(0,85,208,2,sand);
      A.pennants(a,0,4,208,4,true);
      V.actor(a,k,62+shift,101,'down',0,1.49,true,age());
      V.actor(a,j,140+shift,101,'down',0,1.49,true,age());
      L.souvenir(a,80+shift,96,k);L.souvenir(a,124+shift,96,j);
      for(let x of [0,198])box(x,-3,10,117,red,ink,sand);
      box(-1,109,211,23,red,ink,gold);r(0,111,208,5,plum);
      box(85,108,38,16,teal,ink,mint);a.text(104,113,G.ground(stop),white);
      if(!u)FarmSkyArt.sparkle(a,110,54,t,white);
    },motion?62:0);
  }
  function reverse(){
    U.panel('A round trip',text('On the other side is a drawing of the lot as it was before the first Saturday. Four dandelions, a broken chair, a dog halfway under a fence.')+
      text('You hold it up to the light. Every hole the conductor punched is a little window. The windows make a town.')+
      canvas(210,118,'A ticket held up to the light'),[
        ['Another trip',()=>ride(0),'ride'],ticketPhoto(),FarmLotDay.evening,U.office,B.back
      ],'moontide');
    const a=FarmPlacesArt.kit(modal.querySelector('.lot-page canvas')),{box,e,r,line}=a;
    a.fade(0,118,[grape,pink,gold]);box(9,9,192,100,sand,ink,cream);
    for(let j=0;j<4;j++){
      for(let i=0;i<5;i++){
        const x=27+38*i,y=23+22*j;
        box(x-11,y-5,23,14,wood,plum,gold);
        a.f([[x-13,y-5],[x,y-12],[x+13,y-5]],teal);
        e(x,y+1,10,10,'#ffe3925e');e(x,y+1,5,5,gold);e(x,y+1,3,3,white);
      }
      line(13,32+22*j,196,32+22*j,plum);
    }
  }
  return {start,choose,gate,end,platform,print,ride,reverse,complete,status,drawTrain};
})();
