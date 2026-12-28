/* The drawing board is a second view of the actual market. There is
   no parallel model for the cutaway, phone and station clock. */
'use strict';
window.FarmLotPlan=(()=>{
  const G=FarmLotGoods,B=FarmLotBuild,H=FarmLotFolk,T=FarmLotTown,M=FarmLotMarket,A=FarmLotArt,Garden=FarmLotGarden;
  const {show,text,fine,canvas}=FarmPage;
  const {back,close}=B;
  const home=()=>FarmLotDay.home();
  const office=['At the ticket office',home,'lot-home'];
  const board=['Plan the market',()=>plan(),'plan'];
  const shop=['Buy and sell',()=>FarmLotTrade.stock(),'store'];
  const paper=['The Early Edition',()=>FarmLotPaper.read(),'paper'];
  const order=['The want ads',()=>FarmLotLetters.ads(),'ads'];
  const bell=['Ring the bell',()=>FarmLotDay.forecast(),'bell','See what will happen this Saturday'];
  const walk=(id='lot-market')=>{if(B.started())FarmGame.visitPlace(id);else start();};
  const outside=['Walk around',()=>walk(),'walk'];
  const account=(q=B.state())=>'<div class="lot-strip"><span>'+esc(G.label(q.day))+'</span><b>'+q.coins+' coins</b></div>';
  const tool=(id,label,name=label)=>'<button type="button" data-lot="'+id+'" aria-label="'+escAttr(name)+'">'+esc(label)+'</button>';
  const bind=(root,handlers)=>{for(let [key,fn] of Object.entries(handlers)){
    const b=root.querySelector('[data-lot="'+key+'"]');if(b)b.onclick=fn;
  }};
  function panel(title,html,choices=[],music='yardbell'){
    return show(title,'<div class="lot-page" data-score="'+music+'">'+html+'</div>',choices,'market');
  }
  const mini=(key,w=44,h=35)=>'<canvas width="'+w+'" height="'+h+'" data-lot-art="'+key+'" aria-hidden="true"></canvas>';
  function preview(c,b,q,dark=false){
    const a=FarmPlacesArt.kit(c),w=c.width,h=c.height;
    A.grass(a,w,h,A.theme(q));A.path(a,0,h-9,w,9,A.theme(q));
    if(b)FarmLotShops.house(a,w/2,h-11,b,q,dark);
  }
  function samples(root,q){
    for(const c of root.querySelectorAll('[data-lot-art]')){
      let t=c.dataset.lotArt;
      if(G.valid(t)&&c.width>60)preview(c,{type:t,level:1,color:G.idx(t)%6},q);
      else if(G.goods.includes(t))FarmLotShops.token(FarmPlacesArt.kit(c),t,Math.floor(c.width/2),c.height-5);
    }
  }
  function start(){
    if(!B.own())return;
    if(B.started())return home();
    const q=B.blank();
    const offers=G.keys.slice(0,4).map((type,i)=>'<button type="button" data-begin="'+i+'">'+
      mini(type,90,82)+'<span><b>'+esc(G.name(type))+'</b><small>With a '+esc(G.name(G.next(type)).toLowerCase())+
      (i===2?' and a paper mill':'')+'</small><strong>'+(q.coins-(i===2?8:0))+' coins left</strong></span></button>').join('');
    const root=panel('The lot behind the station',text('“I asked how much to rent the lot for a day,” Debbie says. “He gave me a key and asked if we could do a whole year.”')+
      '<div class="lot-begin">'+offers+'</div>'+fine('Pick the first two stalls. The kite maker gets a paper mill for 8 coins too. Everything can be moved or returned for its full price.'),
      [['How Saturdays work',guide,'guide'],back]);
    samples(root,q);
    for(const b of root.querySelectorAll('[data-begin]'))b.onclick=()=>{
      if(B.start(+b.dataset.begin)){
        B.refresh();FarmScore.chime();plan(7);
      }
    };
  }
  function guide(){
    panel('A year of Saturdays',text('The lot opens one Saturday a month. Only the bell advances this calendar. You can put it down at any time.')+
      text('In the morning the orchard, salvage yard, loom and paper mill make supplies. At noon the pie window, chair shop, kite maker and book wagon turn them into goods. At dusk people spend coins in the tea garden, on the carousel, at flying school and in the reading room.')+
      text('A useful neighbor one square up, down, left or right earns a bonus. Tap any stall for its favorite. If two want the last pear, the earlier row gets it. Everybody gets one turn before a second batch starts.')+
      text('A stall with no supplies takes the day off. You keep the change at the gate even on an empty lot. Move a building or return it for all its coins whenever you like.')+
      fine('The phone, clock and calendar in the rest of town keep their own time. The lot has its own stock and coins.'),
      [B.started()?office:['Choose a pair',start,'start'],B.started()&&board,B.started()&&bell,back]);
  }
  function grid(q,active,showLinks=false){
    let html='<div class="lot-board">'+canvas(A.w,A.h,q.title)+'<div class="lot-plots">';
    q.sites.forEach((b,i)=>{
      const name=b?G.name(b.type):'Build here';
      const tag=(b&&b.closed?'Ⅱ ':showLinks&&M.linked(q,i)?'★ ':'')+G.ground(i);
      html+='<button type="button" data-plot="'+i+'"'+
        ' class="'+(active===i?'lot-active':'')+(b?.closed?' lot-shut':'')+'" aria-label="'+escAttr(G.ground(i)+' · '+name)+'" aria-pressed="'+(i===active)+'"><span>'+tag+'</span></button>';
    });
    return html+'</div></div>';
  }
  function thumb(q,root,dark=false){
    const c=root.querySelector('canvas.life-pixel');Garden.render(FarmPlacesArt.kit(c),q,4,dark);
  }
  function plan(i=B.state().chosen??7,moving=false,dark=false){
    if(!B.started())return start();
    const q=B.state();
    if(!G.inside(i))i=7;
    const b=q.sites[i],r=M.run(q),info=r.rows[i],ns=G.ground(i);
    const title=ns+' · '+(b?G.name(b.type)+' '+['','I','II','III'][b.level]:'Open ground');
    let html=account(q)+grid(q,i,true)+
      '<div class="lot-tools">'+tool('light',dark?'Day':'Night')+tool('trade','Trade')+tool('bell','Bell +'+r.income)+'</div>'+
      '<div class="lot-card"><b>'+esc(title)+'</b>'+
      '<span>'+esc(moving?'Choose a new square. Occupied buildings swap places.':M.sentence(info))+'</span>'+
      (b&&!moving?'<small>'+esc(info.near?'★ Next door to '+G.name(G.partner(b.type))+' · bonus active':
        'Likes being next to '+G.name(G.partner(b.type)))+'</small>':'')+'</div>';
    const cancel=()=>plan(i,false,dark);
    const root=panel(q.title,html,moving?[['Never mind',cancel,'cancel'],back]:[
      b?['Tend the stall',()=>manage(i),'manage',b.level===3?'Paint · Move · Take a day off':'Upgrade · Paint · Move']:
        ['Build here',()=>catalog(i),'build','Choose from twelve stalls'],
      b&&['Move or swap',()=>plan(i,true,dark),'move'],
      outside,bell,office,guideRow(),back
    ]);
    thumb(q,root,dark);
    bind(root,{light:()=>plan(i,moving,!dark),trade:()=>FarmLotTrade.stock(),bell:()=>FarmLotDay.forecast()});
    const move=j=>{if(j!==i&&B.move(i,j)){FarmScore.chime(3);plan(j,false,dark);}else cancel();};
    const controls=root.querySelectorAll('[data-plot]');
    for(let button of controls){
      const j=+button.dataset.plot;
      button.onclick=()=>{
        if(moving)return move(j);
        if(i===j)return b?manage(i):catalog(i);
        plan(j,false,dark);
      };
      if(j!==i||!b||moving)continue;
      // Drag the selected stall or tap Move and choose a destination.
      let from=null;
      button.onpointerdown=e=>{
        if(e.button!==0)return;
        from={x:e.clientX,y:e.clientY};button.setPointerCapture(e.pointerId);
      };
      button.onpointerup=e=>{
        if(!from)return;
        let d=Math.hypot(from.x-e.clientX,from.y-e.clientY);from=null;
        if(d<7)return;
        const to=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-plot]');
        if(to&&root.contains(to)&&+to.dataset.plot!==i)move(+to.dataset.plot);
      };
      button.onpointercancel=()=>{from=null;};
    }
  }
  const guideRow=()=>['How Saturdays work',guide,'guide'];
  const draw=(i)=>['See the whole plan',()=>plan(i),'plan'];
  function recipe(k){
    const price=G.need(k),out=G.output(k);
    const label=out?G.batch(k)+' '+G.title(out).toLowerCase():G.batch(k)+' coins';
    return (G.sum(price)?G.words(price)+' → ':'Makes ')+label;
  }
  function catalog(i){
    const q=B.state();
    if(!q.started||!G.inside(i)||q.sites[i])return plan(i);
    const list=G.keys.map((k,n)=>(n%4?'':'<strong class="lot-hour">'+['Morning · supplies','Noon · makers','Evening · places to go'][n/4]+'</strong>')+
      '<button class="lot-sample" type="button" data-site="'+k+'">'+mini(k,88,84)+
      '<span><b>'+esc(G.name(k))+'</b><small>'+esc(recipe(k))+'</small><strong>'+G.price(k)+' coins</strong></span></button>').join('');
    const root=panel('Build at '+G.ground(i),account(q)+'<div class="lot-catalog">'+list+'</div>',[draw(i),shop,back]);
    samples(root,q);
    for(const b of root.querySelectorAll('[data-site]'))b.onclick=()=>permit(i,b.dataset.site);
  }
  function permit(i,k){
    const q=B.state(),cost=G.price(k);
    const sites=q.sites.slice(),trial=sites[i]={type:k,level:1,color:(G.idx(k)+i)%6};
    const r=M.run({...q,sites}).rows[i];
    const root=panel(G.name(k),account(q)+canvas(164,91,G.name(k))+text(G.def(k)[8])+text(recipe(k))+
      fine('This Saturday · '+M.sentence(r))+fine((r.near?'★ ':'Likes being beside ')+G.name(G.partner(k))),[
      q.coins>=cost?['Build for '+cost+' coins',()=>{if(B.build(i,k)){FarmScore.chime(1);plan(i);}},'confirm']:
        ['Need '+(cost-q.coins)+' more coins',()=>FarmLotTrade.stock(),'trade'],
      ['Other buildings',()=>catalog(i),'catalog'],draw(i),back
    ]);
    preview(root.querySelector('canvas'),trial,q);
  }
  function manage(i){
    const q=B.state(),b=q.sites[i];
    if(!b)return plan(i);
    const {type:k,level}=b,cost=level<3?G.price(k,level+1):0,r=M.run(q).rows[i];
    const guest=H.shift(q.day).find(k=>H.job(k)===b.type)||H.keys.find(k=>H.job(k)===b.type&&!B.has(k,q));
    const detail=['Level '+level+' · Up to '+level+' '+(level===1?'batch':'batches'),recipe(k),'This Saturday · '+M.sentence(r)];
    const more=[r.near?'★ Good neighbors':'Next to '+G.name(G.partner(k))+' for a bonus',
      r.guest?'A regular comes to help':null,r.sun?'Perfect weather today':null].filter(Boolean);
    const root=panel(G.name(k),account(q)+canvas(164,91,G.name(k))+text(detail.join('\n'))+fine(more.join(' · '))+
      '<div class="lot-tools lot-colors">'+G.colors.map((v,j)=>'<button title="'+v+'" aria-label="'+v+'" aria-pressed="'+
        (b.color===j)+'" type="button" data-color="'+j+'">'+(b.color===j?'✓':'')+'</button>').join('')+'</div>',[
        cost>0&&(q.coins>=cost?['Upgrade for '+cost+' coins',()=>{if(B.up(i)){FarmScore.chime();manage(i);}},'upgrade','Make one more batch per Saturday.']:
          ['Upgrade needs '+(cost-q.coins)+' more coins',()=>FarmLotTrade.stock(),'trade']),
        ['Move or swap',()=>plan(i,true),'move'],
        [b.closed?'Open for business':'Take a day off',()=>{if(B.alter(i,'closed',!b.closed))manage(i);},'pause',b.closed?'Turn production on':'Pause until you reopen.'],
        guest&&[H.name(guest)+' · '+H.ticket(guest),()=>FarmLotLetters.ask(guest),'guest'],
        ['Return for '+G.value(b)+' coins',()=>giveBack(i),'pack'],draw(i),outside,office,B.onLot()&&close,back
      ]);
    preview(root.querySelector('canvas'),b,q);
    root.querySelectorAll('[data-color]').forEach(c=>c.onclick=()=>{if(B.alter(i,'color',+c.dataset.color))manage(i);});
  }
  function giveBack(i){
    const q=B.state(),b=q.sites[i];if(!b)return plan(i);
    panel('Return the keys?',text('You’ll get all '+G.value(b)+' coins back for '+G.name(b.type)+'. Anything you’ve made is yours to keep.'),[
      ['Keep it here',()=>manage(i),'keep'],['Pack it away',()=>{if(B.remove(i))plan(i);},'return'],back
    ]);
  }
  return {home,office,board,shop,paper,order,bell,walk,outside,account,tool,bind,panel,mini,preview,samples,start,guide,grid,thumb,plan,guideRow,draw,recipe,catalog,permit,manage};
})();
