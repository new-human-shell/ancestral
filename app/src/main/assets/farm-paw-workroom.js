/* A workshop where the rules of the second room can be changed.
   The draft is distinct from the set on the projector. A saved film
   survives every experiment until a new set is put on the projector. */
'use strict';
window.FarmPawWorkroom=(()=>{
  const S=FarmPawState,M=FarmPawModel,U=FarmPawStudio,H=FarmPawHand;
  const B=FarmPawBoards,V=FarmPawTokens,P=FarmPawProjection,J=FarmPawSound;
  const {open,page,label,text,fine,slip,grid,slot,status,get,tell,buttons,put,chunk}=H;
  const ready=s=>S.marked(s).length>=2;
  const slotName=n=>'Box '+(n+1);
  const commission=n=>U.commissions[n-U.count];
  const sequence=()=>S.count(U.commissions.length).map(k=>k+U.count);
  const mine=()=>S.count(U.count);
  const draft=(s,n)=>s.pawDrafts?.[n];
  const empty=s=>mine().find(n=>!s.studio[n]&&!draft(s,n));
  const sets=['My sets',shelf,'sets'];
  const orders=['The borrowed rooms',list,'orders'];
  const box=n=>['Back to the box',()=>room(n),'box'];
  const finished=(s,n,m)=>!!U.film(s,n,m).best;
  function table(){
    const s=S.read(),n=s.slot;
    if(!ready(s))return page('Two orange cats',H.read('jing','I put a mirror down in front of him. Just as I was trying to work out which side was which, in came another cat.')+
      text('Leave two invitations to open the spare projector.'),[H.street,H.room],'cats');
    const first=sequence().find(n=>!U.complete(s,n));
    return page('Two orange cats',
      label('The spare projector',U.dual(s).length+' of '+U.commissions.length+' rooms paired')+
      text('Solomon is wearing a blue neckerchief. Doctor has the gold collar. They’re both quite sure the other one is a reflection.')+
      fine('Move two cats with one set of paws. Walk them into the right beds in two different versions of a room. You can make your own rooms here too.'),[
        n!=null&&U.source(s,n)&&['Continue · '+U.source(s,n).title,()=>room(n),'continue'],
        first!=null&&['Next · '+commission(first).title,()=>room(first),'next',commission(first).person],
        first==null&&['The thirteenth room',thirteenth,'thirteen'],
        orders,sets,empty(s)!=null&&['Build a room',()=>edit(empty(s)),'new'],
        ['How do two cats fit?',lesson,'lesson'],house(),H.room
      ],'cats');
  }
  // Solomon's floor-level game can lend this projector a room. The
  // arrangement is read once into a fresh draft, with no link back into
  // the other game's save. Flips preserve the two solvable paths.
  const cushions=[
    {c:6,x:4,bed:19,nest:15,law:0,gaps:[1,9,14],stairs:[0,4,5,8,11]},
    {c:3,x:0,bed:18,nest:19,law:1,gaps:[17],stairs:[0,1,3,4,5,8,11]},
    {c:1,x:3,bed:19,nest:20,law:2,gaps:[11,15],stairs:[1,2,10,12]},
    {c:1,x:3,bed:16,nest:19,law:0,gaps:[0,10],stairs:[4,5,6,7,9,12]},
    {c:4,x:3,bed:19,nest:14,law:1,gaps:[0,16],stairs:[1,2,8,11,12,13]}
  ];
  function floorPlan(q,older){
    const visitors=Math.min(4,Object.values(q.marks||{}).filter(i=>i!=null).length);
    const look=((q.flutter||0)+Object.keys(q.moves||{}).length)%4;
    const title=['Room for one','On your lap','The two corners','Holding it up','A square of afternoon'][visitors];
    const c=cushions[visitors];
    function place(p){
      const x=p%7,y=Math.floor(p/7);
      return (q.click?2-y:y)*7+(older?6-x:x);
    }
    const set={...c,title,look};
    for(const k of U.fields)set[k]=place(c[k]);
    set.gaps=c.gaps.map(place);
    set.stairs=c.stairs.map(p=>Math.min(place(p),place(p+7)));
    return U.tidy(set);
  }
  function cobble(){
    const s=S.read(),older=window.FarmYears?.future?.()||false;
    if(!ready(s)||!FarmLife.household)return table();
    const q=FarmLife.get(older?'paws-film':'paws',{}),set=floorPlan(q,older);
    const line=older?'We’ve turned Mei’s little film over. Now Doctor can look in from the other side.':
      'Solomon’s brought a plan of your house. It’s on a piece of folded paper. I don’t think you’d recognise it if I hadn’t told you.';
    function copy(){
      const t=S.read(),n=empty(t);
      if(n==null)return shelf();
      (t.pawDrafts??={})[n]=set;
      S.write(t);edit(n);
    }
    const root=page('From the other end of the house',
      label(set.title,U.looks[set.look])+
      H.canvasAt('plan',224,112,'A floor plan based on Solomon’s travels.',true)+
      H.read('jing',line)+
      (q.click?text('On one side of the wall, a clock goes tick. On this side, every ladder turns upside down.'):'')+
      (q.ending!=null?H.read('mei','I found the crease he made going under the paper. If you hold it this way up you can see where the light comes in. A house with room for an afternoon.'):'')+
      fine('Each person Solomon stays with changes the plan. Each object he moves or flutter he follows changes the paint. Copy this version into a fresh box to play it.'),[
        empty(s)!=null&&['Start a draft here',copy,'borrow','Keep this plan'],
        window.FarmPaws?.entry?.(),sets,H.studio,H.room
      ]);
    preview(root,'plan',()=>set,()=>0);
  }
  function house(){
    if(!window.FarmPaws||!FarmLife.household)return null;
    return ['Solomon’s floor plan',cobble,'borrowed','A room made from his travels at home'];
  }
  function lesson(){
    page('What Solomon sees',H.read('jing','I know which one is my cat. I’m trying to work out how he knows.')+
      slip('A · Two cats','Both follow your arrows. One can go on when the other comes to the end of a plank.')+
      slip('B · One of them might be in the glass','In each room there is a rule for Solomon. Sometimes he goes left when you go right. Sometimes he climbs up when you come down.')+
      text('Doctor likes the striped gold rug. Solomon wants the dotted blue rug. When both are home press Paw to tuck them in.')+
      fine('A gap or a missing ladder is a way to let one cat wait for the other. The two can stand in the same place. No cats fall through holes in this film.'),[
        ['The first room',()=>room(U.count),'first'],orders,sets,H.studio
      ],'cats');
  }
  function list(){
    const s=S.read();
    if(!ready(s))return table();
    page('The borrowed rooms',
      text('Each of these twelve people came in with a sketch of a room. Put both cats to bed in two versions of it to hear from the person who drew it.'),[
        U.dual(s).length===U.commissions.length&&['The thirteenth room',thirteenth,'thirteen'],
        ...sequence().map((n,j)=>{
          const c=commission(n),tag=S.count(3).filter(m=>finished(s,n,m)).map(m=>m===2?'Both':S.cuts[m]).join(' · ');
          return [c.title,()=>room(n),'order-'+j,c.person+(tag?' · '+tag:'')];
        }),sets,H.studio,H.room
      ],'cats');
  }
  function shelf(){
    const s=S.read();
    if(!ready(s))return table();
    const available=empty(s);
    page('My sets',label('Private to this reader',mine().filter(n=>s.studio[n]||draft(s,n)).length+' of '+U.count)+
      text('Work in the draft until you want to try the room. Your last finished set stays in its box while you build.'),[
        available!=null&&['New set',()=>edit(available),'new'],
        ...mine().map(n=>{
          const saved=s.studio[n],working=draft(s,n);
          if(!saved&&!working)return null;
          return [slotName(n)+' · '+(working?.title||saved.set.title),()=>saved?room(n):edit(n),'slot-'+n,
            working?'Draft ready':U.complete(s,n)?'Both cats asleep':'On the projector'];
        }),
        orders,H.studio,H.room
      ],'desk');
  }
  function add(n){
    const s=S.read(),slot=empty(s),source=U.source(s,n);
    if(slot==null||!source)return shelf();
    const group=s.pawDrafts??={};
    group[slot]=U.tidy({...source,title:'My '+source.title});
    S.write(s);
    edit(slot);
  }
  function preview(root,k,set,m,options={}){
    const canvas=get(root,k),base=FarmPlacesArt.kit(canvas);
    let frame=0;
    const draw=()=>{
      const g=U.spec(set(),m());
      V.draw(base,g,M.initial(g),frame,options);
    };
    FarmPage.animate(root,(_,n)=>{frame=n;draw();},H.quiet()?0:182);
    return {draw,canvas};
  }
  function restore(n){
    const s=S.read(),past=s.pawPast?.[n];
    if(!past)return shelf();
    const q=previous(s,n);
    s.studio[n]={set:past.set};
    for(let m=0;m<3;m++)s.lists['s'+n+S.cuts[m]]=past.films[m];
    s.pawPast[n]=q;
    S.write(s);
    room(n);
  }
  function previous(s,n){
    return {set:U.source(s,n),films:S.count(3).map(m=>U.film(s,n,m))};
  }
  function room(n){
    const s=S.read(),set=U.source(s,n),job=commission(n);
    if(!ready(s)||!set)return table();
    if(!job&&!s.studio[n])return edit(n);
    const done=U.complete(s,n);
    const opts=S.count(3).map(m=>{
      if(m===2&&!done)return null;
      const record=U.film(s,n,m),name=m===0?'A · Side by side':m===1?'B · '+U.laws[set.law]:'A + B · Four cats';
      return [name,()=>P.play(8,m,n),'cut-'+m,record.best?'Finished · open strip':record.film?'Resume':
        m===2?'Both rooms at once':m===0?'Move both alike':U.rules[set.law+1]];
    });
    const root=page(set.title,label(job?'For '+job.person:slotName(n),U.looks[set.look])+
      H.canvasAt('room',224,112,'Two cats and two tiny rugs in a cutaway room.',true)+
      (job?text('“'+job.question+'”'):'')+fine('Gold collar to the striped gold rug. Blue to the dotted blue rug. Both can share a plank.')+
      (done?slip(job?.person||'The projector',job?.reply||'Both mornings fit the room. What will you change next?'):''),
      [
        ...opts,
        !job&&[draft(s,n)?'Open the draft':'Edit this set',()=>edit(n),'edit'],
        empty(s)!=null&&['Copy this room',()=>add(n),'copy','Start a different draft'],
        !job&&s.pawPast?.[n]&&['Swap with previous set',()=>restore(n),'previous',s.pawPast[n].set.title],
        ['How two cats move',lesson,'lesson'],job?orders:sets,H.studio
      ]);
    const q=preview(root,'room',()=>set,()=>0,{plain:true});
    return q;
  }
  function cut(n,m){
    const s=S.read(),job=commission(n),record=U.film(s,n,m);
    if(!record.best)return room(n);
    const done=U.complete(s,n),all=U.dual(s).length===U.commissions.length;
    if(all)S.event('twelve','Twelve people borrowed Jing’s projector. Doctor and Solomon slept in every room.');
    const next=sequence().find(k=>!U.complete(s,k));
    return page(m===2?'Four sleeping cats':'A warm place to sleep',
      label(U.source(s,n).title,S.cuts[m])+text(done&&job?'“'+job.reply+'”':done?'There’s a little dent in the middle of each rug.':
        'A little orange hair finds its way into the other projector.')+
      (done&&job?fine('— '+job.person):'')+H.filmstrip(record.print.slice(-26)),[
        !done&&['The other room',()=>P.play(8,1-m,n),'other'],
        done&&m!==2&&!finished(s,n,2)&&['Try both at once',()=>P.play(8,2,n),'pair'],
        done&&job&&next!=null&&['Next · '+commission(next).title,()=>room(next),'next'],
        done&&job&&all&&['The thirteenth room',thirteenth,'thirteen'],
        ['See them settle in',()=>P.watch(8,m,n,{strip:record.print}),'print'],
        box(n),job?orders:sets
      ],'cats');
  }
  function thirteenth(){
    page('The thirteenth room',text('Mira looks over the edge of the desk. There are twelve sheets of paper on it, and something like a plan of a house scratched into the wood beneath.')+
      H.read('mira','I was going to tell you they’d been in here before. I thought you must have seen the floor.')+
      text('From the doorway the pattern in the floorboards is clearer. A set of ladders, two small rugs with curled corners and a line of muddy prints going up the wall.')+
      H.read('jing','I shall have to start looking on the ceiling when I come home.'),[
        empty(S.read())!=null&&['Make it yourself',()=>edit(empty(S.read())),'build'],
        sets,H.studio,H.room
      ],'cats');
  }

  function edit(n){
    const data=S.read();
    if(!ready(data)||!U.house(data,n))return table();
    let set=U.tidy(draft(data,n)||U.source(data,n)),stamp='stair',cursor=10,past=[],result=null;
    const saved=data.studio[n]?.set;
    const root=page(slotName(n)+' · Draft',H.input('title','Name the room',set.title)+
      H.canvasAt('board',224,112,'A set you can edit, with a gold frame around the selected bay.',true)+
      status('notice')+grid('stamps',4,'dp-stamps')+grid('store')+
      chunk('Move the stamp without tapping the picture',slot('where')+grid('cursor',4,'dp-pad')+grid('place',1))+
      label('What does Solomon do in B?')+grid('law',3)+label('Set dressing')+grid('paint')+
      slot('check')+grid('test')+
      fine('Pick a stamp and tap the picture. A ladder starts on the plank you tap. Tap it again to lift it. Swapping the cats or the two rugs is allowed. Your draft stays here when you leave.')+
      fine('Keyboard · arrows to move, P to stamp, Z to undo. No cats can fall off the set.'),[
        saved&&['Back to the box',()=>room(n),'box'],sets,H.studio
      ],'','editor');
    const input=get(root,'title');
    input.value=set.title;
    const opts={cursor,plain:true};
    const {canvas,draw}=preview(root,'board',()=>set,()=>1,opts);
    function save(){
      const s=S.read();
      (s.pawDrafts??={})[n]=set;
      S.write(s);
    }
    function name(){return input.value.trim().slice(0,42)||'A small house';}
    function apply(next,forget=true){
      past.push(set);if(past.length>28)past.shift();
      set=U.tidy({...next,title:name()});
      if(forget)result=null;
      save();J.cue('p',-2);refresh();
    }
    function change(c){
      cursor=c;
      const v=U.stamp(set,stamp,c);
      if(v.error){refresh(v.error);return;}
      apply(v.s);
    }
    function undo(){
      if(!past.length)return;
      set=past.pop();set.title=name();result=null;save();J.cue('undo');refresh();
    }
    function move(k){
      const next=cursor+M.delta[k];
      if(next<0||next>=21||Math.abs(next%7-cursor%7)>1)return;
      cursor=next;refresh();
    }
    function check(){
      result=U.test(set);refresh();
      get(root,'check').scrollIntoView?.({block:'nearest'});
    }
    function commit(){
      if(!result?.every(Boolean))return check();
      const s=S.read();
      if(saved)(s.pawPast??={})[n]=previous(s,n);
      if(s.pawDrafts)delete s.pawDrafts[n];
      U.place(s,n,{...set,title:name()});
      J.cue('win');room(n);
    }
    function refresh(message=''){
      opts.cursor=cursor;draw();
      const here=M.place(cursor);
      const playable=result?.every(Boolean);
      tell(root,'notice',message||U.stamps[stamp]+' · '+here);
      tell(root,'where','Selected · '+here);
      buttons(root,'stamps',Object.entries(U.stamps).map(([k,v])=>[v,()=>{stamp=k;refresh();},'stamp-'+k,null,k===stamp]));
      buttons(root,'cursor',Array.from('ludr',k=>[M.icons[k],()=>move(k),'cursor-'+k,M.names[k]]));
      buttons(root,'place',[['Stamp here',()=>change(cursor),'stamp','Use '+U.stamps[stamp]]]);
      buttons(root,'store',[
        ['Undo',undo,'undo',null,null,!past.length],
        [playable?'Put in the box':'Test both rooms',playable?commit:check,'check',null,null,false,'go']
      ]);
      buttons(root,'law',U.laws.map((title,j)=>[title,()=>apply({...set,law:j}),'law-'+j,U.rules[j+1],set.law===j]));
      buttons(root,'paint',U.looks.map((title,j)=>[title,()=>apply({...set,look:j},false),'paint-'+j,null,set.look===j]));
      put(root,'check',result?slip(playable?'Both rooms work':'The cats need a way through',
        result.map((path,j)=>S.cuts[j]+' · '+(path?'Both rugs reachable':'No route to both rugs')).join('\n'))+
        fine(playable?'Once it’s in the box, play it yourself or let someone try. The previous set can be restored with its strips.':
          'The draft is safe. Try adding a ladder, removing a gap or moving one of the rugs.'):'');
      buttons(root,'test',[
        [playable?'Put in the box':'Test the set',playable?commit:check,'store',playable?'Then play':'Try every path'],
        ['Start with four walls',()=>apply({...U.defaultSet,look:set.look,law:set.law,gaps:[],stairs:[0,6,7,13]}),'plain'],
        saved&&['Copy previous layout',()=>apply(saved),'old'],
        ['Discard this draft',()=>discard(n),'discard']
      ]);
    }
    function makeStamp(x,y){change(B.cell(x,y));}
    H.touch(canvas,makeStamp);
    input.oninput=()=>{set.title=name();save();};
    H.keys(root,(k,e)=>{
      const what=H.keymap[k];
      if(what&&M.ways.includes(what))move(what);
      else if(e.repeat)return false;
      else if(what==='p')change(cursor);
      else if(what==='undo')undo();
      else return false;
      return true;
    });
    save();refresh();return root;
  }
  function discard(n){
    page('Put the draft away?',text('This removes the draft in '+slotName(n)+'. A room already on the projector stays there with its films.'),[
      ['Keep working',()=>edit(n),'keep'],
      ['Remove this draft',()=>{
        const s=S.read();
        if(s.pawDrafts)delete s.pawDrafts[n];
        S.write(s);shelf();
      },'discard']
    ]);
  }
  FarmLife.register({'paw-studio':table});
  return {ready,slotName,house,floorPlan,cobble,commission,empty,table,lesson,list,shelf,add,preview,restore,room,cut,edit};
})();
