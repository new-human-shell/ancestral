/* A Sunday trip between market Saturdays. Every move, including an
   undo, goes on the same household save as the market itself. */
'use strict';
window.FarmLotFair=(()=>{
  const B=FarmLotBuild,U=FarmLotPlan,K=FarmLotBank,G=FarmLotGames,D=FarmLotDay,H=FarmLotBooths;
  const {text,fine,canvas,animate}=FarmPage;
  const hours=['Morning','Noon','After dark'];
  const ticket=['All six games',()=>start(),'fair'];
  const landing=['Walk down to the river',()=>U.walk('lot-pier'),'river'];
  const night=(title,html,options,q=B.state())=>{
    const root=U.panel(title,canvas(K.W,160,'The park on the far bank')+html,options,'turnstile');
    const c=document.createElement('canvas');c.width=K.W;c.height=160;
    K.skyline(FarmPlacesArt.kit(c),q,true);
    animate(root,(_,t,d)=>{
      d.drawImage(c,0,0);K.current(FarmPlacesArt.kit(d.canvas),q,t,true);
    },FarmSkyArt.motion()?90:0);
  };
  function park(){
    if(!B.started())return U.start();
    const q=B.state(),ready=K.available(q);
    night('The other bank',U.account(q)+fine(ready?'Pick a plan to try it out in the landscape. The town keeps every addition.':
      'After three Saturdays the station lends us the whole riverbank. You can look at the plans now.'),[
      ...K.works.map(([title,price],i)=>[(K.made(i,q)?'✓ ':'')+title,()=>view(i),'work'+i,K.names[i]+' · '+(K.made(i,q)?'Open':price+' coins')]),
      ticket,D.evening,landing,U.office,B.back
    ]);
  }
  function view(i){
    const q=B.state(),done=K.made(i,q),[title,price,idea,after]=K.works[i],open=K.available(q),enough=q.coins>=price;
    night(title,U.account(q)+text(done?after:idea)+fine(done?'Open every Saturday':
      !open?'The bank opens in '+(3-q.day)+' Saturdays.':!enough?'Save another '+(price-q.coins)+' coins to build this.':'Preview · '+price+' coins'),[
        !done&&open&&enough&&['Build for '+price+' coins',()=>{if(K.invest(i))view(i);},'invest','This becomes a permanent part of the park.'],
        D.park,['Play '+G.titles[i],()=>booth(i),'booth'],U.bell,U.office,B.back
    ],{...q,bank:(q.bank||0)|(1<<i)});
  }
  const moves=n=>n+(n===1?' move':' moves');
  const mark=(n,l,q)=>G.kept(n,l,q)?moves(G.kept(n,l,q)):q.fair?.[n*3+l]?.length?'In progress':'+'+5*(l+1)+' coins';
  function start(){
    if(!B.started())return U.start();
    const q=B.state();
    night('Down at the fair',U.account(q)+fine(G.total(q)+' of 18 ribbons · Play for free, any time. Each ribbon pays once.'),[
      ...G.titles.map((s,n)=>[s,()=>booth(n),'game'+n,K.works[n][0]+' · '+hours.filter((_,l)=>G.kept(n,l,q)).length+' of 3']),
      D.park,D.evening,landing,U.office,B.back
    ]);
  }
  function booth(n){
    const q=B.state(),root=U.panel(G.titles[n],canvas(208,108,G.titles[n])+text(G.rules[n]),[
      ...hours.map((s,l)=>[s,()=>play(n,l),'round'+l,mark(n,l,q)]),
      ['At the park',()=>view(n),'work',K.works[n][0]],ticket,U.office,B.back
    ],'bankholiday');
    H.paint(FarmPlacesArt.kit(root.querySelector('canvas')),G.game(n,0));
  }
  const last=[
    'On the far bank all eight of them turn around and look across to see who went last.',
    'The boatman admires the unbroken food chain and takes a sandwich out of his pocket.',
    'For half a minute all five clocks agree. Erin takes a picture.',
    'Once it’s level the wheel goes so quietly you can hear the second verse of a song being sung in the top car.',
    'A train you can’t see yet answers from the next town.',
    'A little girl traces her own constellation on the glass. She calls it the shopping cart.'
  ];
  function play(n,l,turns,hint=false,prize=0){
    if(!B.started())return U.start();
    const q=B.state(),g=G.game(n,l,turns??q.fair?.[n*3+l]??[]),steps=g.path.length;
    let pending=false;
    const change=path=>{
      if(pending)return;
      const next=G.game(n,l,path);
      if(!G.save(next))return;
      pending=true;
      if(next.end)FarmScore.phrase([3,1,4,5],true);
      play(n,l,next.path,false,next.end&&!G.kept(n,l,q)?5*(l+1):0);
    };
    const move=u=>{if(steps<200&&!g.end&&g.moves.some(v=>v.u===u))change(g.path.concat(u));};
    const help=hint?G.route(n,l,g.a):null;
    const suggestion=hint?(help?'Try “'+g.moves.find(m=>m.u===help[0])?.title+'”. There’s a route home in '+moves(help.length)+'.':
      'This position has no way through. Try taking a step back.'):!g.moves.length?'There’s no move left. Undo a step.':'';
    const bar='<div class="lot-strip"><b>'+hours[l]+'</b><span>'+moves(steps)+'</span></div>';
    const picture=canvas(208,108,G.titles[n]);
    const choose='<div class="lot-turns">'+g.moves.map(m=>U.tool('m'+m.u,m.title)).join('')+'</div>';
    const undo=['Undo',()=>change(g.path.slice(0,-1)),'undo'];
    const root=U.panel(G.titles[n],bar+picture+(g.end?
      text((prize?'Ribbon · +'+prize+' coins':'Best · '+moves(G.kept(n,l)))+'\n'+(l===2?last[n]:'The bell goes twice.'))+fine(G.total()+' of 18 ribbons'):
      (steps>=200?text('The ticket is full. Undo a step or begin again.'):choose)+
      (suggestion?text(suggestion):'')+(n===1?text(G.animals[l].join(' → ')+' · room for '+(l?2:1)):'')+fine(G.rules[n])),[
        !g.end&&steps>0&&undo,
        !g.end&&steps<200&&['A hint',()=>play(n,l,g.path,true),'hint'],
        g.end&&l<2&&['Next · '+hours[l+1],()=>play(n,l+1),'next'],
        g.end&&l===2&&['Next · '+G.titles[(n+1)%6],()=>booth((n+1)%6),'another'],
        steps>0&&[g.end?'Play again':'Begin again',()=>change([]),'restart'],
        ['Change the time',()=>booth(n),'hours'],ticket,U.office,B.back
      ],'bankholiday');
    const c=root.querySelector('canvas');H.paint(FarmPlacesArt.kit(c),g);
    H.bind(c,g,move);
    if(help?.length)root.querySelector('[data-lot="m'+help[0]+'"]').classList.add('lot-hint');
    if(!g.end&&steps<200)U.bind(root,Object.fromEntries(g.moves.map(m=>['m'+m.u,()=>move(m.u)])));
  }
  return {start,booth,play,park,view,night,landing};
})();
