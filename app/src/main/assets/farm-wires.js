/* Still up? Arrive by phone, by name, or by walking up to a camera. */
'use strict';
window.FarmWires=(()=>{
  const L=FarmWireLife,F=FarmWireFilm,T=FarmWireTalk,C=FarmWireCrowd;
  const {ink,pearl,plum,silver,red,white,gold,sky,mint,shadow}=FarmSkyArt.C;
  const {fine,show,group}=FarmPage;
  const unread=()=>L.unread()+(C.ready()&&!L.get().call?1:0);
  const about=()=>L.started()?(unread()?unread()+' new · ':'')+L.amount()+' of ten pictures':'A night with Debbie, Breezy and the rest of town';
  const entry=()=>L.own()&&['Still up?',home,'still-up',about()];
  const album=()=>L.own()&&L.extent()&&['Still up? · The album',F.album,'still-album',L.extent()+' pictures'];
  function offer(k){
    const n=L.where(k);
    if(!L.own()||!L.is(n))return;
    return ['Still up? · '+L.title(n),()=>T.show(n),'wire',L.nights[n].time+' · '+L.who(n)];
  }
  function labels(n){
    const ns=L.nights[n],i=L.chosen(n);
    if(L.done(n)){
      if(L.age()&&!(L.row(n).ages&(1<<L.age())))return 'New · '+FarmWireAfter.label();
      return ns.angles[i];
    }
    if(L.choice(n)!=null)return 'Bring a camera · '+ns.spot;
    return ns.first[0][1];
  }
  function directory(box){
    // File both inbox and album by the streets where the pictures are taken.
    const areas={row:'Station Row',loop:'Green Line',noon:'West arcade and the bindery',bindery:'West arcade and the bindery'};
    const routes=new Map();
    Array.from(box.children).forEach((b,i)=>{
      const ns=L.nights[i],area=areas[ns.street.split('-')[0]]||ns.spot;
      if(!routes.has(area))routes.set(area,[]);
      routes.get(area).push({button:b,n:i});
    });
    const album=box.classList.contains('wire-grid');
    FarmPage.arrange(box,Array.from(routes,([title,stops])=>{
      const first=L.nights[stops[0].n],last=L.nights[stops.at(-1).n];
      const count=stops.filter(({n})=>album?L.done(n):!L.row(n).opened).length;
      const badge=album?count+' / '+stops.length+' views':count?count+' new':'';
      return group(title,stops.map(s=>s.button),first.time+' – '+last.time+(badge?' · '+badge:''));
    }));
  }
  function home(){
    if(!L.own())return;
    const ns=L.nights,next=L.next(),chosen=L.get().last,saved=L.extent();
    const list=ns.map((q,n)=>{
      const badge=L.done(n)?'✓':L.row(n).opened?'·':'●';
      return '<button type="button" class="wire-thread" data-conversation="'+n+'">'+
        '<span class="wire-stamp"><canvas data-portrait="'+q.cast[0]+'" width="24" height="24"></canvas>'+
        '<small>'+badge+'</small></span><span><b>'+esc(q.title)+'</b><small>'+esc(L.who(n))+'</small>'+
        '<span class="wire-excerpt">'+esc(labels(n))+'</span></span><span class="wire-hour">'+esc(q.time)+'</span></button>';
    }).join('');
    const head=[
      C.open()&&[L.get().end?'The second one':'Everybody’s on the steps',C.start,'final'],
      C.invite(),C.ready()&&L.get().call&&['Breezy · A small favor',C.call,'favor'],
      group('Photographs',[
        saved&&['The album',F.album,'album',saved+' / 30'],
        L.rare()===10&&['In the margins',C.margins,'edges']
      ])
    ].filter(Boolean);
    const root=show('Still up?',F.wrap(T.clock('One night',L.amount()+' / 10')+
      '<div class="wire-head"></div><div class="wire-chats">'+list+'</div>')+
      fine('One night inside the game. None of these messages or pictures leave this phone.'),[
        L.is(chosen)&&['Where I was',()=>T.show(chosen),'resume',L.title(chosen)],
        next>=0&&['Next conversation',()=>T.show(next),'next',L.title(next)],
        group('Leave the messages',[['People','people','people'],L.back])
      ],'wire');
    FarmPage.actions(head,root.querySelector('.wire-head'));
    T.faces(root);
    root.querySelectorAll('[data-conversation]').forEach(b=>b.onclick=()=>T.show(+b.dataset.conversation));
    directory(root.querySelector('.wire-chats'));
  }
  function place(area,map){
    const n=L.at(area);
    if(!L.own()||!L.is(n)||!map||map.targets.some(t=>t.fromWires))return;
    const pt=FarmSkyTown.locate(map);if(!pt)return;
    const {x,y,hitbox}=pt;
    map.targets.push({kind:'look',fromWires:area,x,y,hitbox,id:'still-camera',label:'Still up? · '+L.title(n)});
    const base=map.paint,quiet=!FarmSkyArt.motion();
    let a;
    map.paint=function(d,p,clock,time,sprites,player){
      base.call(this,d,p,clock,time,sprites,player);
      a??=FarmPlacesArt.kit(d.canvas);
      sprites.push({y:y-1,draw:()=>{
        const {r,e,line}=a;
        e(x,y,12,3,shadow);
        for(const u of [-8,0,8]){
          line(x,y-18,x+u,y,ink,2);line(x,y-18,x+u,y,silver);
        }
        FarmWireFigures.camera(a,x,y-20,plum);
        if(quiet||Math.floor(clock*2)%3)r(x+6,y-24,3,2,red);
        if(L.done(n)){
          a.box(x-14,y-15,10,11,white,ink);r(x-12,y-13,6,5,sky);
          e(x-8,y-12,1,1,L.frames(n)[2]?gold:mint);
        }
      }});
    };
  }
  function use(t,area){
    const n=L.at(area);
    if(!L.own()||!L.is(n)||t?.fromWires!==area)return false;
    if(L.choice(n)==null)T.show(n);
    else if(!L.done(n))FarmWireCamera.camera(n);
    else{
      const ns=L.nights[n];
      const root=show(ns.spot,F.wrap(F.canvas(ns.view)+FarmPage.text(ns.trace)),[
        ['Look through the camera',()=>FarmWireCamera.camera(n),'camera'],
        ['In the album',()=>FarmWirePhotos.stack(n),'album'],
        group('The group picture',[n===0&&C.open()&&['On the steps',C.start,'final'],C.invite()]),
        group('Put the camera down',[F.chat(n),F.inbox,L.back])
      ],'wire');
      F.still(root.querySelector('canvas'),n,L.photo(n));
    }
    return true;
  }
  function map(){
    if(!L.own())return;
    const places=[{id:'still-up',label:'Still up?',title:'Still up?',icon:'lamp',visit:home,terms:'texts phone late camera party'}];
    L.nights.forEach((ns,n)=>places.push({id:'wire-'+ns.id,label:ns.time,title:ns.spot,note:ns.title,icon:'lamp',
      terms:[ns.spot,ns.title,L.who(n),'camera still up'].join(' '),visit:()=>FarmGame.visitPlace(ns.street)}));
    return {sheet:'town',style:'night',icon:'lamp',label:'One night',title:'Still up?',places,terms:'pictures texts camera roll'};
  }
  function install(){
    window.FarmOverworld?.register('stillup',map,14);
    window.FarmBowl?.register({id:'stillup',key:'stillUp',name:'A roll of film',icon:'lamp',district:'stillup',
      place:'The wash house',title:'Still up?',read:q=>q.on&&{
        what:about(),hint:L.amount()===10?'Everyone is on the steps.':L.next()>=0?L.nights[L.next()].spot+' · '+L.title(L.next()):'The wash house',
        action:'Read the messages',route:'still-up',finished:!!q.end
      }});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
  FarmLife.register({'still-up':home,'wire-album':F.album,'wire-text':T.show});
  return {home,unread,entry,album,offer,place,use,map,directory};
})();
