/* Two porters on the pavement. The passengers appear only in still scenes. */
'use strict';
window.FarmLondonVisitors=(()=>{
  const {show,text,fine}=FarmPage;
  const rank=t=>{
    if(t.year<2000)return;
    for(const [start,stop] of [[480,'moorgate'],[720,'bank'],[1020,'city']])
      if(t.minutes>=start&&t.minutes<start+90)return stop;
  };
  const uniforms=[
    ['blue','Porter in blue',13,'#4779af'],
    ['gold','Porter in gold',2,'#d19b34']
  ];
  function porters(t,local){
    if(!rank(t))return [];
    return uniforms.map(([key,name,hat,color],i)=>({
      ...local('rank-'+key,name,26+i*4,i?'Male':'Female',i+5,{hat,hatColor:color,shirtColor:color}),
      londonWalk:true,cabRank:key
    }));
  }
  function routes(t){
    const stop=rank(t);
    if(!stop)return [];
    const {x,y}=FarmLondon.nodes.find(s=>s.id===stop);
    // Two separate loops parallel to the kerb, clear of doors and Tube signs.
    return uniforms.map((_,i)=>{
      const along=i?-1:1;
      const path=[[-34,0],[43,1],[83,6],[35,8],[-74,6],[-82,1]]
        .map(([u,v])=>({x:x+along*u,y:y+14+i*19+v}));
      return {...path[0],path};
    });
  }
  const leave=['Step away',()=>closeModal(),'leave'];
  const key='square-mile-vacation',email='jtwvacation@gmail';
  const owns=c=>c.key===key;
  function nearby(){
    const {area,near}=FarmGame.inspect();
    return area==='london-city'&&near?.kind==='person'&&near.id==='past:rank-blue';
  }
  const face=(gold=false)=>'<span class="rank-photo'+(gold?' rank-gold':'')+'" aria-hidden="true"></span>';
  function pane(gold,words,choices,body=''){
    show(gold?'Ghislaine':'Jeff','<div class="rank-letter">'+face(gold)+
      '<div>'+text('“'+words+'”')+'</div></div>'+body+fine('City of London · A fictional encounter'),choices,'rank');
  }
  function card(save=false){
    if(FarmLife.visiting)return;
    const rows=FarmLife.get('exchanges',[]);
    if(save&&!rows.some(owns)){
      const row={key,name:'Jeff',email,place:'City of London',year:FarmDay.time().year,date:FarmPocket.date()};
      if(!FarmLife.merge({exchanges:[row,...rows]}))return;
    }
    // This incomplete address is printed on a game card. It has no dial,
    // mail or real-address-book action.
    pane(false,'I don’t like giving out my fake name or my real name anymore. I’m still in the vacation business, though.',[
      ['Contacts',()=>FarmCards.book('game'),'contacts'],leave
    ],'<div class="rank-card"><small>JEFF · VACATIONS</small><strong>'+email+'</strong></div>');
  }
  function talk(color,topic='hello'){
    const ask=(label,next)=>[label,()=>talk(color,next),'rank-'+next];
    if(color==='gold'){
      const answers={
        hello:'The porter says you wanted a word. You’ve got until the meter ticks over.',
        name:'You can pronounce it either way. I won’t turn round.',
        cab:'There’s nobody in that cab. And if he asks, you haven’t seen me.',
        island:'I only booked the return tickets. Nobody ever asks about the return tickets.',
        return:'You’re very good at asking the wrong questions in the right order.',
        card:'A card? Of course. Here’s one for a very good dry cleaner.'
      };
      return pane(true,answers[topic],[
        topic==='name'?ask('Can I get your number?','card'):ask('Is your name Ghislaine?','name'),
        ask('Who’s in the other cab?','cab'),
        topic==='island'?ask('Who’s coming back?','return'):ask('What about the island?','island'),leave
      ]);
    }
    const answers={
      hello:'Tell the porter he can leave the meter running. I’m just here to visit some friends I work for.',
      name:'Jeff will do. If the driver asks, the booking’s under the name of the hotel.',
      friends:'Well, that depends. Are you asking who I work for or who my friends are?',
      both:'That’s two questions. I said I had time for one.',
      home:'I have an island. The postman hates me.',
      island:'Which island? You know, that’s exactly what the postman keeps asking.'
    };
    pane(false,answers[topic],[
      topic==='name'?ask('Who do you work for?','friends'):topic==='friends'?ask('Both.','both'):ask('Jeff who?','name'),
      topic==='home'?ask('Which island?','island'):ask('Where do you live?','home'),
      !FarmLife.visiting&&['Can I have your card?',()=>card(true),'rank-card'],leave
    ]);
  }
  function exchange(color){return color==='blue'?card(true):talk(color,'card');}
  return {porters,routes,talk,nearby,exchange,card,owns,face};
})();
