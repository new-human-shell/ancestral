/* One Saturday. Any amount of real time can pass between work and the
   evening bell. The preview accounts for all stocks and every last coin. */
'use strict';
window.FarmLotDay=(()=>{
  const G=FarmLotGoods,B=FarmLotBuild,T=FarmLotTown,H=FarmLotFolk,M=FarmLotMarket,A=FarmLotArt,U=FarmLotPlan,F=FarmLotBank;
  const {text,canvas,fine}=FarmPage;
  const park=['The other bank',()=>FarmLotFair.park(),'park','A footbridge, a ferry and four more public works'];
  const fair=['Down at the fair',()=>FarmLotFair.start(),'fair','Six small games'];
  const evening=['Lights on the water',()=>FarmLotNight.start(),'lights','Stay for the evening train'];
  const renameRow=['Name the lot',()=>rename(),'name'];
  function rename(){
    const q=B.state();
    const root=U.panel('The sign at the gate',text('Breezy is on the ladder with a can of paint.')+
      '<label>Up to 32 letters<input id="lot-name" type="text" autocomplete="off" value="'+escAttr(q.title)+'"></label>'+
      fine('A name for this lot in your own game. You can change it whenever you like.'),[
      ['Paint the sign',()=>{const el=root.querySelector('input');if(B.rename(el.value)){B.refresh();home();}else el.focus();},'paint'],
      ['Keep this one',home,'cancel'],B.back
    ]);
  }
  function home(){
    if(!B.started())return U.start();
    const q=B.state(),issue=T.issue(q.day),m=q.day%12,s=H.shift(q.day);
    const root=U.panel(q.title,U.account(q)+canvas(A.w,A.h,q.title)+
      '<div class="lot-tools">'+U.tool('plan','Plan')+U.tool('walk','Walk')+U.tool('sell','Trade')+U.tool('bell','Bell')+'</div>'+
      '<div class="lot-card"><b>'+issue[0]+'</b><small>'+issue[5]+' · '+B.count(q)+' stalls · '+q.arrivals+' visits</small></div>'+
      fine('Here this month · '+s.map(H.name).join(', ')),[
      U.paper,!B.granted(m,q)&&[issue[6]+' · '+T.plan(m)[0],()=>FarmLotLetters.project(m),'project',G.words(T.plan(m)[1])],
      U.order,U.board,U.shop,U.bell,U.outside,
      ['The ticket office',()=>U.walk(G.areas[1]),'ticket',B.amount()+' of 40 little things kept'],
      ['The river landing',()=>U.walk(G.areas[2]),'landing'],park,fair,evening,FarmLotLetters.projectRow,
      ['Switch to '+(dark(q)?'day':'night'),toggle,'switch','Changes only the light on the lot.'],
      renameRow,U.guideRow(),B.onLot()&&B.close,['Station Row',()=>FarmGame.visitPlace('row-square'),'street'],B.back
    ]);
    U.bind(root,{plan:()=>U.plan(),walk:()=>U.walk(),sell:()=>FarmLotTrade.stock(),bell:forecast});
    U.thumb(q,root,dark(q));root.querySelector('canvas').onclick=()=>U.plan();
  }
  function dark(q){return q.dusk??FarmDay.time().night;}
  function toggle(){
    const q=B.state();
    if(B.save(q,{dusk:!dark(q)})){B.refresh();home();}
  }
  function forecast(){
    const q=B.state();
    if(!q.started)return U.start();
    const r=M.run(q),issue=T.issue(q.day);
    const warning=r.bottlenecks.length?'<div class="lot-card">'+r.bottlenecks.length+' short of supplies'+
      r.bottlenecks.map(b=>'<small>'+G.ground(b.i)+' · '+G.name(b.type)+' needs '+G.words(b.needs)+'</small>').join('')+'</div>':'';
    U.panel('This Saturday',U.account(q)+text(issue[5]+' · '+issue[0])+
      '<div class="lot-card"><b>'+r.people+' visitors · +'+r.income+' coins</b><span>At closing · '+r.coins+' coins</span>'+
      '<small>'+r.connections+' neighbor bonuses</small></div>'+text('Made · '+(G.words(r.made)||'Nothing')+'\nUsed · '+(G.words(r.used)||'Nothing'))+
      warning+fine('When you close this Saturday, the next market is '+G.label(q.day+1)+'. Every unfinished request will still be here.'),[
      ['Open the gates',()=>{if(M.advance(q.day))report(r);},'open','Work the stalls and close this month'],
      ['Look at the ledger',FarmLotTrade.ledger,'ledger'],U.board,U.shop,U.office,B.back
    ]);
  }
  function report(r){
    const q=B.state(),f={...q,day:r.day},old=q.nights[0],early=old.day===0;
    const root=U.panel('The evening bell',canvas(A.w,A.h,'The market at dusk')+
      text(old.people+' visitors · '+r.income+' coins')+
      (early?text('Debbie sits down on the curb to count it twice. “I thought it was going to be us and that one dog.”'):text(r.day%12===11?
        'The last passenger has gone home. Somebody has taken the little cards off the fence so they won’t get wet.':'“See you next month.” The same five people say it from five different directions.'))+
      fine('Up next · '+G.label(q.day)+' · '+T.issue(q.day)[0]),[
        q.day%12===0&&['Wait for the train',()=>FarmLotNight.end(),'year'],
        ['Read next month’s paper',FarmLotPaper.read,'paper'],U.office,U.board,U.bell,evening,q.day===3&&park,B.onLot()&&B.close,B.back
      ],'turnstile');
    U.thumb(f,root,true);FarmScore.phrase([0,2,4,1],true);
  }
  return {home,forecast,report,rename,toggle,dark,park,fair,evening,renameRow};
})();
