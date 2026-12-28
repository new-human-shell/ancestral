/* Tomorrow's headlines are always printed after the bell. Looking back
   at a saved clipping never simulates another Saturday. */
'use strict';
window.FarmLotPaper=(()=>{
  const G=FarmLotGoods,B=FarmLotBuild,M=FarmLotMarket,H=FarmLotFolk,A=FarmLotArt,U=FarmLotPlan,T=FarmLotTown;
  const {fine,text,canvas}=FarmPage;
  function read(){
    const q=B.state();if(!q.started)return U.start();
    const [event,headline,article,product,favorite,weather,host]=T.issue(q.day);
    const previous=q.nights[0],lead=H.shift(q.day).find(k=>!B.has(k,q))||H.shift(q.day)[0];
    const front='<article class="lot-press"><div class="lot-edition"><span>'+esc(G.label(q.day))+'</span><span>'+weather+'</span></div>'+
      '<div>The Early Edition</div><small>'+esc(q.title)+' · No. '+(q.day+1)+'</small><h3>'+headline+'</h3>'+
      canvas(188,83,host+' · '+event)+text(article)+
      '<div class="lot-folio"><b>Market prices</b>'+text(G.title(product)+' up two coins. A full house expected at '+G.name(favorite)+'.')+
      '<b>At the gate</b>'+text(previous?previous.people+' visitors last month. '+previous.stalls+' places on the lot. '+q.arrivals+' visits to date.':'First Saturday. Free admission to anyone holding this newspaper.')+'</div></article>';
    const root=U.panel(event,front,[
      [host+' · '+T.plan(q.day)[0],()=>FarmLotLetters.project(),'project','From the editor’s desk'],
      [H.name(lead)+' · '+H.ticket(lead),()=>FarmLotLetters.ask(lead),'classified','In the classifieds'],
      ['What’s on the other side?',()=>comic(q.day),'comic','A three-panel strip drawn on the train'],
      previous&&['Saved clippings',()=>clippings(),'history'],U.bell,U.office,B.onLot()&&B.close,B.back
    ]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    A.grass(a,188,83,A.theme(q));A.path(a,0,58,188,25,A.theme(q));A.fence(a,0,45,188);
    const site=q.sites.find(b=>b?.type===favorite)||{type:favorite,level:1,color:q.day%6};
    FarmLotShops.house(a,134,70,site,q,false);
    FarmWireFigures.actor(a,lead,34,71,'right',0,1.66,true,FarmYears.age());
    FarmLotGarden.monument(a,66,65,q.day%12,q.projects[q.day%12]||0);
    A.pennants(a,0,5,100,7);
  }
  const cartoons=[
    ['What’s he waiting for?','The train.','He lives here.'],
    ['It’s running late.','Should I tell him?','He thinks it’s early.'],
    ['He brought you a stick.','That’s the same stick.','He’s on a return ticket.'],
    ['I think it’s going to rain.','He brought an umbrella.','That was my umbrella.'],
    ['Is he allowed on board?','He has a pass.','He ate half of it.'],
    ['Everybody moves over.','He takes the window.','It’s a tunnel.'],
    ['Which stop is his?','All of them.','He knows somebody at each one.'],
    ['Do you know the conductor?','I do.','She smells like ham.'],
    ['Tickets, please.','He gave you that already.','He gave me a leaf.'],
    ['Next station, home.','Is that ours?','Depends which window you look out of.'],
    ['Thank you for the ride.','See you tomorrow.','He’s staying for dinner.'],
    ['He’s here again.','What’s he waiting for?','You.']
  ];
  function dog(a,x,y,s,t){
    const {r,e,line}=a,c=A.C;
    e(x,y,13,3,c.shadow);r(x-8,y-8,16,8,c.white);e(x+7,y-10,6,6,c.pearl);
    e(x+3,y-11,3,5,c.wood);r(x+8,y-12,2,2,c.ink);r(x+12,y-10,3,2,c.ink);
    r(x+1,y-7,7,2,c.red);line(x-8,y-6,x-12,y-11+(t%4),c.white,2);
    if(s===1)r(x-10,y-9,5,4,c.wood);
  }
  function comic(day){
    const n=day%12,comic=cartoons[n];
    const html='<div class="lot-comic">'+comic.map((v,i)=>'<div>'+canvas(100,46,'Platform dog · '+(i+1))+text(v)+'</div>').join('')+'</div>';
    const root=U.panel('Platform dog',html+fine('Number '+(n+1)+' · '+G.months[n]),[
      day>0&&['One earlier',()=>FarmLotPaper.comic(day-1),'prev'],day<B.state().day&&['Next',()=>FarmLotPaper.comic(day+1),'next'],
      U.paper,U.office,B.back
    ]);
    root.querySelectorAll('canvas').forEach((c,i)=>{
      const a=FarmPlacesArt.kit(c),z=A.C;
      a.r(0,0,100,46,z.paper);a.r(0,26,100,20,z.sand);a.r(0,32,100,1,z.edge);
      if(n>=4&&n<10||i===1)FarmLotBank.train(a,89,26,false);
      if(n===3)for(let j=0;j<23;j++)a.line(A.noise(j,42)%100,j*2,A.noise(j,42)%100+2,j*2+4,z.sky);
      if(n===11||i===0)FarmWireFigures.actor(a,H.shift(day)[0],20,40,'right',0,1.13);
      dog(a,42+i*17,40,i,n);
      if(n===2||n===8)a.line(49+i*17,34,61+i*17,30,n===2?z.wood:z.leaf,3);
      if(n===3){a.e(49+i*17,18,12,5,z.red);a.line(49+i*17,18,51+i*17,32,z.ink);}
    });
  }
  function clippings(){
    const q=B.state();
    U.panel('The clippings',text('The last twelve market days.'),[
      ...q.nights.map(r=>[G.label(r.day),()=>report(r),'month'+r.day,r.people+' visitors · '+r.income+' coins']),
      q.record&&['Biggest day',()=>report(q.record),'record',G.label(q.record.day)],U.paper,U.office,B.back
    ]);
  }
  function report(r){
    U.panel(G.label(r.day),text(T.issue(r.day)[1])+text(T.issue(r.day)[2])+
      text(r.people+' visitors · '+r.income+' coins\n'+r.stalls+' stalls · '+r.connections+' neighbor bonuses')+
      fine(['Into storage · '+(G.words(r.gain)||'Nothing'),'Used from storage · '+(G.words(r.loss)||'Nothing')].join('\n')),[
      ['Platform dog',()=>comic(r.day),'comic'],['More clippings',clippings,'history'],U.office,B.back
    ]);
  }
  return {read,comic,clippings,report,dog};
})();
