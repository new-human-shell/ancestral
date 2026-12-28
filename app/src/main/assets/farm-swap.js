/* The family swap meet. There is no timer. Goods travel one at a time
   inside the book. A household can keep the cloth folded between visits. */
'use strict';
window.FarmSwap=(()=>{
  const {get,open,show,text,fine,actions,canvas,animate,event}=FarmPage;
  const B=FarmSwapBook,A=FarmSwapArt,{links,stories,stations,names,origins}=B;
  const spots={...B.spots,...FarmSwapCrossings.places};
  const access=()=>!!FarmLife.household;
  const q=()=>access()?get('familySwap',{}):{};
  const write=part=>access()&&FarmLife.merge({familySwap:{...q(),...part}});
  const note=(id,line)=>event('swap-'+id,line);
  const age=()=>FarmYears.age();
  const audio=notes=>FarmDevices.sound(notes);
  const where=()=>FarmGame.inspect().area;
  const here=()=>{const area=where();return Object.keys(spots).find(id=>spots[id].area===area&&(!spots[id].side||done(spots[id].from)));};
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const back=['The route book',book,'book'];
  const exit=['Keep walking',()=>closeModal(),'walk'];
  const out=['Return to the present',()=>FarmDay.present(),'present','Home · back to today'];
  const length=obj=>Object.keys(obj||{}).length;
  const seen=key=>!!q().sent?.[key];
  const done=id=>spots[id]?.side?!!q().mended?.[spots[id].from]:id==='home'?origins.every(key=>q().traced?.[key]):!!q().done?.[id];
  const have=key=>origins.includes(key)?!!q().traced?.[key]:done(links[key][0]);
  const carry=key=>have(key)&&!seen(key);
  const bag=()=>Object.keys(links).filter(carry);
  const ready=id=>spots[id]?.side||id==='home'?!done(id):!done(id)&&
    (spots[id].need.every(seen)||spots[id].need.some(carry));
  const readyToPlay=id=>spots[id].need.every(seen);
  const Q={done,ready,seen,have,carry,bag};
  const alias=id=>names[id]||'Someone';
  const homeLabels={sock:'the basket',truck:'the basket',cup:'the kitchen counter'};
  const positions=()=>({...homeLabels,...get('objects',{})});
  const path=()=>get('thingPath',[]);
  const person=k=>k==='solomon'?'Solomon':k===FarmLife.role?'You':FarmLife.names[k]||'Somebody';
  const hereNow=id=>where()===spots[id].area&&FarmGame.inspect().actors.some(a=>a.label===spots[id].name);
  function page(title,alt,body='',buttons=[],nav=true){
    return show(title,'<span data-score="swaptable"></span>'+canvas(A.w,A.h,alt)+body,[...buttons,nav&&back,exit,out],'swap');
  }
  function paint(root,draw,rate=110){
    let a;const freeze=reduced();
    return animate(root,(p,n,d)=>{a??=FarmPlacesArt.kit(d.canvas);draw(a,freeze?0:n,d);},rate);
  }
  function panel(title,lines,buttons,draw,nav=true){
    const root=page(title,title,lines.filter(Boolean).map(text).join(''),buttons,nav);
    paint(root,draw);return root;
  }
  function pointer(c,fn){
    c.classList.add('swap-touch');
    c.onclick=e=>{
      const b=c.getBoundingClientRect();
      fn((e.clientX-b.left)*A.w/b.width,(e.clientY-b.top)*A.h/b.height);
    };
  }
  const H={A,B,Q,q,write,note,age,audio,access,here,where,paint,panel,page,pointer,finish,station,book,route,back,out,exit,reduced,handover,mail,hunt};
  const work=FarmSwapWork(H),end=FarmSwapFair(H),roads=FarmSwapCross(H);
  function entry(k){
    if(!access())return;
    if(k&&(!origins.includes(k)||!q().started))return;
    if(k&&q().end&&q().stamp===k)return ['A ticket from another year',end.memory,'swap',links[k][2]+' · left by Luna'];
    if(k&&roads.kept(links[k][1]))return ['A well-used thing',()=>roads.memory(links[k][1]),'swap',links[k][2]];
    if(k)return [seen(k)?'Who got the tracing?':'Make a tracing',()=>seen(k)?listing(links[k][1]):hunt(k),'swap',
      links[k][2]+' · for '+names[links[k][1]]];
    return ['Family swap meet',start,'swap',q().end?'A Saturday of our own':q().started?tip():'A sock, a mug, a little red truck'];
  }
  function start(){
    if(!access())return;
    if(q().started)return book();
    panel('Family swap meet',[
      'Someone has put the good tablecloth on the floor. On it, in a row, are three slips of paper.',
      '“You don’t need to give me your things,” says Lulu. “I want to take the parts of them that you can have twice.”',
      'She has a little wedge of crayon. The entire house is open for business.'
    ],[['Help her open up',()=>{
      if(!write({started:true}))return;
      note('first','Three small tracings on the good tablecloth.');
      if(here())FarmGame.recast();
      hunt('sock');
    },'start'],['Look around the house','papers','papers']],(a,n)=>{
      A.pattern(a,n,true);A.bunting(a,n);
      A.cloth(a,4,66,A.w-8,82,A.paint.red,A.paint.peach);
      origins.forEach((key,i)=>{
        a.box(16+i*62,79,54,52,A.paint.white,A.paint.bark);
        A.icon(a,key,43+i*62,103+A.wave(n*.22+i,2),2,n);
      });
    },false);
  }
  function tip(){
    if(q().end)return age()===28?'Luna can read the other side of the sign.':'The garden is open. There’s a place for you.';
    const inHand=bag()[0];
    if(inHand)return links[inHand][2]+' for '+names[links[inHand][1]]+'.';
    const waiting=stations.find(id=>!done(id)&&readyToPlay(id));
    if(waiting)return names[waiting]+' has everything to begin.';
    const loose=origins.find(k=>!have(k));
    return loose?'Look for '+links[loose][3].toLowerCase()+' in the cutaway.':'A new note in the route book.';
  }
  function whereNow(key){
    const latest=path().find(p=>p.id===key),owner=latest?.who||get('movedBy',{})[key];
    const pos=positions()[key];
    if(pos==='your pocket')return 'You have it in your pocket.';
    if(owner)return person(owner)+' left it by '+pos+'.';
    return 'Try '+pos+'.';
  }
  function hunt(id){
    if(!access())return;
    if(!origins.includes(id))id=origins.find(k=>!have(k))||'sock';
    let point=null,selected=null;
    const root=page(links[id][3],'Cutaway of nine places in the house and the contents of a pocket.',
      '<div class="swap-reading" aria-live="polite"></div><div class="swap-find"></div><div class="swap-lower"></div>'+
      fine(links[id][4]),[
        ...origins.filter(k=>k!==id).map(k=>[links[k][3],()=>hunt(k),'hunt-'+k,have(k)?'Already traced':'For '+names[links[k][1]]]),
        ['Who put that there?',()=>trail(id),'trail'],['Pick it up in the house',()=>open('papers',null,id),'papers']
      ]);
    const msg=root.querySelector('.swap-reading'),lower=root.querySelector('.swap-lower');
    function choose(k){
      if(!k)return;
      point=k;const items=positions();selected=items[id]===k?k:null;
      const pile=Object.keys(items).filter(i=>items[i]===k);
      if(selected)audio([4,9]);
      msg.textContent=selected?'There it is. Hold the paper very still.':
        (pile.length?'Something else was left here. ':'Nothing here. ')+whereNow(id);
      lower.replaceChildren();
      actions([selected&&[have(id)?'See the tracing':'Make a tracing',()=>trace(id,selected),'trace']],lower);
    }
    msg.textContent=whereNow(id)+' Tap the room, or choose it below.';
    actions(A.shelves.map(k=>[A.shelf[k],()=>choose(k),'shelf'+A.shelves.indexOf(k)]),root.querySelector('.swap-find'));
    const c=paint(root,(a,n)=>A.house(a,n,positions(),id,point));
    pointer(c,(x,y)=>choose(A.housePick(x,y)));
  }
  function trail(key){
    const records=path().filter(row=>row.id===key).slice(0,4);
    panel('The last few places',[whereNow(key),...records.map(row=>person(row.who)+' took it from '+row.from+' to '+row.place+'.'),
      !records.length&&'Nobody remembers setting it down.'],[
      ['Find it',()=>hunt(key),'find'],['Put it somewhere new',()=>open('papers',null,key),'move']
    ],(a,n)=>A.house(a,n,positions(),key,positions()[key]));
  }
  function trace(id,pos){
    if(positions()[id]!==pos)return hunt(id);
    const stage=links[id][1],old=have(id);
    if(!old){
      if(!write({traced:{...q().traced,[id]:{place:pos,age:age(),by:get('movedBy',{})[id]||''}}}))return;
      note('trace-'+id,'One for the book. One for '+names[stage]+'.');
    }
    const next=origins.find(k=>!have(k));
    panel(links[id][2],[
      id==='cup'?'You draw around the rim. She draws around the handle. Neither of you wants to connect the ends.':
        id==='sock'?'She rubs the crayon flat against the heel. Five white dots appear, then five more, then half a thumb.':
          'The paper jumps under the wheel once every turn. A long red line of bumps unspools across the floor.',
      'The original stays right where you found it. The tracing fits in the basket.'
    ],[route(stage,'Find '+names[stage]),
      next&&['Look for '+links[next][3].toLowerCase(),()=>hunt(next),'next'],['Follow the paper',()=>listing(stage),'card']
    ],(a,n)=>{
      A.pattern(a,n);
      A.icon(a,id,63,74,3,n);a.box(105,26,80,98,A.paint.white,A.paint.bark);
      for(let i=0;i<26;i++)a.r(110+A.rand(7,i)%31,33+i*3,30,1,'#cdbba277');
      a.d.save();a.d.globalAlpha=.72;A.icon(a,id,145,74,2.6,n);a.d.restore();
      a.line(166,55+A.wave(n*.28,12),181,34+A.wave(n*.28,12),A.paint.red,6);
    });
  }
  function book(){
    if(!access())return;
    if(!q().started)return start();
    const routeButtons=stations.slice().sort((x,y)=>Number(ready(y))-Number(ready(x)));
    const root=page('The route book','Three threads cross the town. Tap a name to follow a tracing or parcel.',
      fine(length(q().done)+' of 10 tables · '+bag().length+' in the basket')+text(tip())+
      fine('Tap a name or follow a parcel below. When you arrive, look for a striped stall marked SWAP.'),[
        q().end&&['The other side of the sign',end.memory,'memory'],
        here()&&['At the stall here',()=>station(here()),'here',spots[here()].name],
        roads.option(),
        ...bag().map(key=>route(links[key][1],'Carry '+links[key][2].toLowerCase(),'carry-'+key,names[links[key][1]]+' · '+spots[links[key][1]].where)),
        ['The house in cross section',()=>hunt(),'home',done('home')?'Who moved what?':'Find the three objects'],
        ...routeButtons.map(id=>[names[id]+' · '+spots[id].where,()=>listing(id),'card-'+id,
          done(id)?after(id)?'A note came back':'A place to revisit':readyToPlay(id)?'Ready to begin':spots[id].need.map(k=>(seen(k)?'✓ ':'')+links[k][2]).join(' · ')]),
        ['Unfold the whole story',journal,'history'],
        stations.some(after)&&['Letters back',mail,'mail',length(q().read)+' of 9'],
        ['The tablecloth',options,'settings']
      ],false);
    const c=paint(root,(a,n)=>A.routes(a,n,B,Q));
    pointer(c,(x,y)=>{const k=A.routePick(x,y);if(k)k==='home'?hunt():listing(k);});
  }
  function options(){
    panel('The tablecloth',['A striped stall marks each stop while you’re playing. You can fold them all away and get them back here any time.',
      'The stall takes deliveries when its owner is away. There’s always a note under the cloth.'],[
      [q().fold?'Unfold the stalls':'Fold up the stalls',()=>{
        if(write({fold:!q().fold})){if(here())FarmGame.recast();book();}
      },'fold']
    ],(a,n)=>A.stand(a,n,spots.yard,bag().slice(0,4)));
  }
  function journal(){
    const order=q().order||[];
    const lines=order.filter(k=>stories[k]).map(k=>names[k]+' · '+stories[k].home);
    panel('A Saturday in receipts',[
      ...origins.filter(have).map(k=>links[k][3]+' · '+q().traced[k].place+' · Luna at '+q().traced[k].age),
      ...lines,q().end&&'Susie · The seats all went. I saved the edge of the table for you.',!lines.length&&tip()
    ],[q().end&&['On the back',end.memory,'memory']],(a,n)=>A.routes(a,n,B,Q));
  }
  function route(id,label='Go there',key='go-'+id,sub){
    const spot=spots[id];
    return [label,()=>{
      if(!access())return;
      if(q().fold&&!write({fold:false}))return;
      if(where()!==spot.area)FarmGame.visitPlace(spot.area);
      else FarmGame.recast();
      if(where()!==spot.area)return spot.side?roads.menu():listing(id);
      if(!FarmGame.inspect().targets.some(t=>t.id==='family-swap'))return station(id);
      if(modal.open)closeModal();
      FarmGame.note(spot.name+' · the striped SWAP stall',5);
    },key,sub||spot.where+' · '+spot.town];
  }
  function listing(id){
    const spot=spots[id];
    if(!access()||!spot)return;
    const root=page(spot.title,spot.name+' · '+spot.where,
      fine(spot.name+' · '+spot.where+' · '+spot.town)+
      text(id==='yard'?'“Are we expecting a lot of people? I’d better get another chair.”':stories[id].first)+
      spot.need.map(k=>fine((seen(k)?'Delivered':carry(k)?'In the basket':'From '+alias(links[k][0]))+' · '+links[k][2])).join(''),[
      route(id,'Find '+spot.name),
      ...spot.need.filter(k=>!have(k)).map(k=>links[k][0]==='home'?['Find '+links[k][3].toLowerCase(),()=>hunt(k),'hunt-'+k]:
        ['Ask '+names[links[k][0]],()=>listing(links[k][0]),'from-'+k,links[k][2]]),
      ...spot.give.map(k=>['For '+names[links[k][1]],()=>listing(links[k][1]),'next-'+k,links[k][2]])
    ]);
    paint(root,(a,n)=>A.stand(a,n,spot,spot.need));
  }
  const after=id=>done(id)&&B.returns[id]&&done(B.returns[id][0]);
  function station(id){
    if(!access()||!q().started||!spots[id])return;
    if(spots[id].side)return here()===id?roads.at(id):roads.menu();
    if(id!==here())return listing(id);
    if(id==='yard')return end.yard();
    const spot=spots[id],story=stories[id],sent=spot.need.filter(seen),there=hereNow(id);
    const title=there?spot.name+' · '+spot.title:'Under the cloth · '+spot.name;
    const root=page(title,spot.where+' · '+spot.title,
      fine(spot.where+' · '+(there?'At the table':'A note and an empty place'))+
      text(done(id)?after(id)?story.reply:story.home:readyToPlay(id)?story.arrived:sent.length?story.halves[spot.need.indexOf(sent[0])]:story.first)+
      (!done(id)&&!readyToPlay(id)?fine(story.need):'')+
      spot.need.map(k=>done(id)?'':fine((seen(k)?'Here':carry(k)?'You have it':'From '+alias(links[k][0]))+' · '+links[k][2])).join(''),[
      ...spot.need.filter(carry).map(k=>['Hand over '+links[k][2].toLowerCase(),()=>deliver(id,k),'give-'+k,links[k][3]]),
      readyToPlay(id)&&!done(id)&&['Try it',()=>work.open(id),'try',story.do],
      done(id)&&after(id)&&['Something came back',()=>letter(id),'reply'],
      roads.option(id),
      done(id)&&['Where did they go?',()=>receipt(id),'receipt'],
      ...spot.need.filter(k=>!have(k)).map(k=>origins.includes(k)?
        ['Find '+links[k][3].toLowerCase(),()=>hunt(k),'hunt-'+k]:
        route(links[k][0],'Go to '+names[links[k][0]],'from-'+k,links[k][2])),
      ...spot.give.filter(carry).map(k=>route(links[k][1],'Take it to '+names[links[k][1]],'carry-'+k,links[k][2])),
      done(id)&&['Try the work again',()=>work.open(id,true),'replay'],
      ['The route card',()=>listing(id),'card']
    ]);
    paint(root,(a,n)=>A.stand(a,n,spot,done(id)?spot.give:sent.length?sent:spot.need,null,!there));
  }
  function handover(id,key){
    if(!access()||!q().started||!carry(key)||links[key][1]!==id||id!==here())return false;
    const log=[...(q().log||[]),{key,age:age()}];
    if(!write({sent:{...q().sent,[key]:true},first:{...q().first,[id]:q().first?.[id]||key},log}))return false;
    audio([4,7,11]);return true;
  }
  function deliver(id,key){
    const spot=spots[id],story=stories[id];
    if(!handover(id,key))return station(id);
    const missing=spot.need.find(k=>!seen(k));
    const line=missing?story.halves[spot.need.indexOf(key)]:story.arrived;
    panel(links[key][2],[line,missing&&!have(missing)&&names[links[missing][0]]+' has the other half.'],[
      !missing&&['Try it',()=>work.open(id),'try',story.do],
      missing&&carry(missing)&&['Give the second parcel',()=>deliver(id,missing),'give-'+missing,links[missing][2]],
      missing&&!have(missing)&&route(links[missing][0],'Look for '+names[links[missing][0]],'other',links[missing][2]),
      ['At the stall',()=>station(id),'stall']
    ],(a,n)=>A.stand(a,n,spot,[],key));
  }
  function finish(id){
    if(id!==here()||!readyToPlay(id)||done(id))return;
    if(!write({done:{...q().done,[id]:true},order:[...q().order||[],id]}))return;
    note('done-'+id,stories[id].home);receipt(id);
  }
  function receipt(id){
    const spot=spots[id];
    if(!done(id))return station(id);
    const first=q().first?.[id];
    const lines=[stories[id].done,...spot.give.map(k=>(seen(k)?'Delivered to ':'For ')+names[links[k][1]]+' · '+links[k][2]+'. '+links[k][3])];
    if(first&&spot.level)lines.unshift(stories[id].halves[spot.need.indexOf(first)]);
    panel(spot.title,lines,[
      roads.option(id),
      ...spot.give.map(k=>route(links[k][1],(seen(k)?'Visit ':'Take it to ')+names[links[k][1]],'carry-'+k,links[k][2])),
      ...bag().filter(k=>!spot.give.includes(k)).slice(0,2).map(k=>route(links[k][1],'On the way · '+names[links[k][1]],'carry-'+k,links[k][2])),
      ...origins.filter(k=>!have(k)).map(k=>['Look for '+links[k][3].toLowerCase(),()=>hunt(k),'hunt-'+k]),
      ['At the stall',()=>station(id),'stall']
    ],(a,n)=>A.stand(a,n,spot,spot.give));
  }
  function letter(id){
    if(!after(id))return station(id);
    const [other,line]=B.returns[id];
    if(!q().read?.[id]){
      if(!write({read:{...q().read,[id]:true}}))return;
      note('letter-'+id,line);
    }
    const all=length(q().read)===9;
    panel('From '+names[other],[line,stories[id].home,
      all?'Nine replies. There’s a second stamp under the first on every one of them. Hold them up to the light in the garden.':
        'On the back · '+length(q().read)+' of 9 return stamps.'],[
      all&&route('yard','Take the nine stamps to Susie'),
      ['The other letters',mail,'mail'],(!all||other!=='yard')&&route(other,'Find '+names[other]),['At the stall',()=>station(id),'stall']
    ],(a,n)=>A.stand(a,n,spots[id],spots[other].need,null,true));
  }
  function mail(){
    const keys=stations.filter(k=>B.returns[k]);
    panel('Something came back',['As you finish a trade, look for letters on the tables that helped make it possible.',
      length(q().read)+' of 9 stamps'],[
      ...keys.map(k=>route(k,names[k]+' · '+(q().read?.[k]?'Read again':after(k)?'A letter':'Waiting'), 'letter-'+k,
        'From '+names[B.returns[k][0]]))
    ],(a,n)=>A.routes(a,n,B,Q));
  }

  // Find an unclaimed square near the arrival mat. A cloth is passable, like
  // the other rugs. The game keeps all existing doors, collision and aisles.
  function locate(m){
    const s=m.spawn,b=m.bounds;
    function clear(x,y){
      return x>=b.x+6&&y>=b.y+4&&x<=b.x+b.w-6&&y<=b.y+b.h-4&&
        !m.blocks.some(t=>x+6>t.x&&x-6<t.x+t.w&&y+4>t.y&&y-4<t.y+t.h);
    }
    function possible(x,y){
      if(x<b.x+20||x>b.x+b.w-20||y<b.y+20)return;
      for(let j=0;j<=16;j++)if(!clear(s.x+(x-s.x)*j/16,s.y+(y-s.y)*j/16))return;
      const hitbox={x:x-18,y:y-39,w:36,h:42};
      for(const t of m.targets){
        if(Math.hypot(t.x-x,t.y-y)<32)return;
        const box=t.hitbox;
        if(box&&hitbox.x+hitbox.w>box.x&&hitbox.x<box.x+box.w&&hitbox.y+hitbox.h>box.y&&hitbox.y<box.y+box.h)return;
      }
      for(const seat of m.seats)if(Math.hypot(seat.x-x,seat.y-y)<20)return;
      return {x,y,hitbox};
    }
    for(const dy of [0,-16,16,-32,-48,24])for(const dx of [57,-57,81,-81,103,-103,41,-41]){
      const p=possible(s.x+dx,s.y+dy);if(p)return p;
    }
  }
  function place(area,map){
    if(!access()||!q().started||q().fold)return;
    const spot=Object.values(spots).find(s=>s.area===area);
    if(!spot||(spot.side&&!done(spot.from))||map.targets.some(t=>t.familySwap))return;
    const p=locate(map);if(!p)return;
    const {id}=spot;
    map.targets.push({...p,kind:'look',id:'family-swap',label:spot.name+' · Family swap meet',familySwap:id});
    const base=map.paint,freeze=reduced();
    let a;
    map.paint=function(d,brush,clock,time,sprites,player){
      base.call(this,d,brush,clock,time,sprites,player);
      if(!access()||q().fold)return;
      a??=FarmPlacesArt.kit(d.canvas);
      const n=freeze?0:clock*4;
      sprites.push({y:p.y-5,draw:()=>A.stall(a,n,p.x,p.y,spot,ready(id),done(id),after(id)&&!q().read?.[id])});
      if(id==='yard'&&q().end)end.garden(a,n,p.x,p.y);
    };
  }
  function use(t){
    if(!t?.familySwap||t.familySwap!==here()||!access()||!q().started||q().fold)return false;
    station(t.familySwap);return true;
  }
  function badge(p,id,x,y,clock){
    if(!origins.includes(id)||(!q().end&&!roads.kept(links[id][1])))return;
    const mark=q().stamp===id,col=mark?A.paint.light:A.paint.mint;
    p.rect(x+1,y-6,4,4,A.paint.ink);p.rect(x+2,y-5,2,2,col);
    if(mark&&(reduced()||clock%3<.6)){
      p.rect(x+2,y-11,1,5,col);p.rect(x,y-9,5,1,col);p.rect(x+2,y-9,1,1,A.paint.white);
    }
  }
  FarmLife.register({swap:start,'swap-route':book});
  return {entry,place,use,badge};
})();
