/* The Bookbindery, a walk from Black Kite Quay. A printed edition stays
   as it was on press day. The people and all their letters are fictional. */
'use strict';
window.FarmBindery=(()=>{
  const {get,set,open,text,fine,event,show,animate,actions,canvas}=FarmPage;
  const art=FarmBinderyArt,cast=FarmBinderyCast,ed=FarmBinderyEditions,stories=FarmBinderyStories;
  const maps={
    yard:{title:'The Bookbindery',sign:'BINDERY',back:'loop-quay',west:'letter',east:'dinner',
      objects:[['guide','The day board'],['shelf','A barrow of finished books']]},
    edit:{title:'The cutting room',sign:'EDIT',back:'yard',west:'press',east:'wire',
      objects:[['cuts','A pair of red scissors'],['cabinet','Choose a manuscript'],['scale','The editorial scales'],
        ['break','A pencil tucked in a book'],['lunch','Food for an absent author']]},
    wire:{title:'The listening gallery',sign:'FLIGHTS',back:'edit',west:'garden',east:'letter',
      objects:[['speaker','Calls from the departure lounge'],['flights','The destination board'],['booth','A second receiver'],
        ['case','Left luggage'],['carbon','A carbon copy']]},
    press:{title:'The press hall',sign:'PRESS',back:'yard',west:'edit',east:'stacks',
      objects:[['ink','Mix the colors'],['machine','Run the press'],['lift','Climb to the sewing loft','loft'],
        ['impose','Where the pages go'],['break','The hour Tracy lost']]},
    loft:{title:'The sewing loft',sign:'SEW',back:'press',west:'garden',east:'stage',
      objects:[['sew','A book on the frame'],['cover','A drawer of cloth'],['gold','Title and signature'],
        ['copy','A copy for another reader'],['shelf','The first editions']]},
    stacks:{title:'The lending library',sign:'LEND',back:'yard',west:'press',east:'garden',
      objects:[['shelf','What we printed here'],['loan','Eva’s lending desk'],['mirror','The dictionary upstairs','loop-book'],
        ['ticket','The bookmark drawer'],['past','A book left open']]},
    garden:{title:'The paper garden',sign:'GARDEN',back:'stacks',west:'loft',east:'wire',
      objects:[['past','What stood here before the trees?'],['letter','To the letter walk','letter'],['sundial','The former clock'],
        ['memory','A book in the grass'],['graft','A little paper orchard']]},
    letter:{title:'The letter walk',sign:'LETTERS',back:'yard',west:'garden',east:'wire',
      objects:[['post','Diana’s walking letters'],['mail','Returned copies'],['bridge','The bridge keeper’s list'],
        ['stamp','Marks on the stone'],['paper','A sheet of blue paper']]},
    stage:{title:'The Hollow Days theatre',sign:'THEATRE',back:'loft',east:'dinner',
      objects:[['shadows','A paper theatre'],['letters','Hollow Days'],['seats','Nine reserved seats'],
        ['light','The lamp behind the paper'],['playbill','Program for tonight']]},
    dinner:{title:'A table for twelve',sign:'SUPPER',back:'yard',west:'stage',
      objects:[['lunch','Have you eaten?'],['poem','A poem on six plates'],['soup','A place for the soup'],
        ['sign','A book that wants a signature'],['bells','The last course']]}
  };
  const keys=Object.keys(maps),room=k=>k.startsWith('loop-')?k:'bindery-'+k;
  const has=id=>typeof id==='string'&&id.startsWith('bindery-')&&Object.hasOwn(maps,id.slice(8));
  const label=k=>maps[k]?.title||({'loop-quay':'Black Kite Quay','loop-book':'The open dictionary'})[k];
  const read=()=>get('bookbindery',{});
  const write=change=>set('bookbindery',{...read(),...change});
  const part=key=>read()[key]||{};
  const save=(key,patch)=>write({[key]:{...part(key),...patch}});
  const mark=(key,caption)=>event('binding-'+key,caption);
  const clock=FarmCallClock,now=()=>FarmDay.time(),day=t=>clock.day(t||now()),minute=()=>clock.number(now());
  const name=k=>cast.people[k].name;
  const go=k=>()=>open(room(k));
  const close=['Leave it here',()=>closeModal(),'close'];
  const back=['The day board',()=>guide(),'guide'];
  const present=()=>now().preview&&['Return to the present',FarmDay.present,'present'];
  const date=n=>clock.date(n)+' · '+clock.display(n);
  const span=(title,content)=>'<div class="bd-slip"><b>'+esc(title)+'</b>'+text(content)+'</div>';
  const little=(caption,detail='')=>'<div class="bd-count"><b>'+esc(caption)+'</b><span>'+esc(detail)+'</span></div>';
  const dateLine=()=>fine(date(minute())+'   ·   The Bookbindery');
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function say(k,line){
    const p=k==='michael'?FarmLoop.actor(k):cast.actor(k);
    return '<div class="life-speaker bd-person">'+avatar(p,'life-portrait')+
      '<div><b>'+esc(p.name)+'</b>'+text('“'+line+'”')+'</div></div>';
  }
  function page(title,body,options=[],pic=null){
    const block=pic?canvas(184,92,pic.alt||title):'';
    const score=['house','curtain','play'].includes(pic?.kind)?'paperback':
      ['press','cut','sew','ink','fold'].includes(pic?.kind)?'imprint':now().night?'edges':'';
    const music=score?'<span data-score="'+score+'"></span>':'';
    const root=show(title,'<div class="bd">'+music+block+body+'</div>',options,'bindery');
    if(pic){
      const holder=FarmPlacesArt.kit(root.querySelector('.life-pixel'));
      if(still())root.redraw=()=>art.picture(holder,pic,0);
      animate(root,(_,n)=>art.picture(holder,pic,n),root.redraw?0:138);
    }
    return root;
  }
  function field(id,name,limit,value=''){
    return '<input type="text" data-bd="'+id+'" aria-label="'+esc(name)+'" placeholder="'+esc(name)+'" maxlength="'+limit+'" value="'+esc(value)+'">';
  }
  const group=(id,cols=2)=>'<div class="bd-grid bd-'+cols+'" data-grid="'+id+'"></div>';
  function row(root,key,items){
    const node=root.querySelector('[data-grid="'+key+'"]');
    const active=node.contains(document.activeElement)?document.activeElement.dataset.choice:null;
    node.replaceChildren();actions(items,node);
    items.filter(Boolean).forEach((item,i)=>{
      if(item[4]!=null)node.children[i].setAttribute('aria-pressed',String(!!item[4]));
      if(item[2]===active)node.children[i].focus({preventScroll:true});
    });
    root.redraw?.();
    return node;
  }
  const region=(id,cls='')=>'<div data-line="'+id+'" class="'+cls+'"></div>';
  function put(root,id,html){root.querySelector('[data-line="'+id+'"]').innerHTML=html;}
  function guide(){
    const s=read(),phase=ed.progress(s),ready=ed.returns().length;
    const note=cast.gather(now());
    page('The Bookbindery',dateLine()+little(ed.count(s)+' books',cast.total(s)+' / 9 favors')+
      text(note)+span(phase.title,phase.tip),[
      [phase.action,phase.run,'current'],
      ['Who’s here?',()=>cast.directory(),'people','Nine people on the harbor clock.'],
      ['Walk the district',streets,'walk'],
      ['The press ledger',()=>ed.shelf(),'books','Read every edition, both ways.'],
      ['The letters',()=>ed.inbox(),'mail',ready?ready+' ready to read':'Copies out with their readers.'],
      ['The little errands',()=>cast.tasks(),'tasks'],
      ['Things to do after work',()=>stories.almanac(),'almanac','A letter walk, a garden, a theatre and a dinner.'],
      ['The Green Line','green-line','tram'],present(),close
    ],{kind:'harbor',count:ed.count(s)});
  }
  function streets(){
    const t=now();
    page('The harbor steps',dateLine()+text('From the quay, the three big doors lead into the cutting room, the press hall and the library.'),[
      ...keys.map(k=>[label(k),go(k),'visit-'+k,cast.here(k,t).map(name).join(' · ')||cast.roomTone[k]]),
      ['Black Kite Quay','loop-quay','quay'],back,close
    ],{kind:'plan'});
  }
  function summary(){
    const s=read();
    return {books:ed.count(s),cast:cast.total(s),latest:s.books?.at(-1)?.title||'',letters:Object.keys(s.letters||{}).length,
      supper:!!s.poem?.done,play:!!s.theatre?.done};
  }
  function make(area,t){
    const k=area.slice(8),info=maps[k],yard=k==='yard',w=yard?536:396,h=yard?326:286;
    const targets=[],blocks=[],seats=[],fixtures=[];
    function door(id,to,x,y,dir,hitbox,caption=label(to)){
      const a=dir==='left'?24:dir==='right'?-24:0,b=dir==='up'?17:dir==='down'?-24:0;
      targets.push({kind:'portal',id,to:room(to),label:caption,x,y,dir,arrival:{x:x+a,y:y+b},hitbox});
    }
    function object(data,x,y,width,height,depth=19){
      const [key,title,to]=data,left=x-width/2,hitbox={x:left,y:y-height,w:width,h:height};
      fixtures.push({key,x,y,width,height,to});
      blocks.push({key,x:left,y:y-depth,w:width,h:depth});
      if(to)return door(key,to,x,y+7,'up',hitbox,title);
      targets.push({kind:'look',id:key,label:title,x,y:y+7,bindery:k,hitbox});
    }
    const mid=yard?196:173;
    door('exit',info.back,w/2,h-12,'down',{x:w/2-28,y:h-29,w:56,h:29});
    if(info.west)door(info.west,info.west,16,mid,'left',{x:0,y:mid-25,w:31,h:52});
    if(info.east)door(info.east,info.east,w-16,mid,'right',{x:w-31,y:mid-25,w:31,h:52});
    if(yard){
      ['edit','press','stacks'].forEach((id,i)=>object([id,label(id),id],86+182*i,144,146,120,24));
      object(info.objects[0],106,272,92,65);
      targets.at(-1).hitbox.w+=57;
      object(info.objects[1],430,272,110,62);
      targets.at(-1).hitbox.x-=57;targets.at(-1).hitbox.w+=57;
    }else{
      [[64,122,96,95],[198,122,118,102],[332,122,96,95],[79,239,108,60],[317,239,108,60]]
        .forEach(([x,y,wd,ht],i)=>object(info.objects[i],x,y,wd,ht));
    }
    const benches=yard?[[0,27],[-63,-9],[65,-9],[-147,5],[148,7],[-105,33],[101,34],[-58,48],[59,49]]:
      [[-46,-15],[44,-15],[-121,9],[119,9],[0,20],[-61,26],[67,26],[-29,53],[27,53]];
    cast.here(k,t).forEach((id,i)=>{
      const [dx,dy]=benches[i],x=w/2+dx,y=mid+dy;
      const j=dx<0?1:-1;
      seats.push({x,y,face:j===1?'right':'left',path:[
        {x,y},{x:x+j*11,y:y+4},{x:x+j*21,y:y-4},{x:x+j*13,y:y-9}
      ]});
    });
    const c=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const floor=art.floor(c,k,t,fixtures,info);
    return {name:info.title,w,h,targets,blocks,spots:{},seats,spawn:targets[0].arrival,
      bounds:{x:7,y:yard?121:102,w:w-14,h:h-(yard?125:106)},paint:floor};
  }
  const locals=(area,t)=>cast.here(area.slice(8),t).map(cast.actor);
  const meet=person=>cast.meet(person.bindery);
  function use(t){
    const key=t.id;
    if(key==='guide')return guide();
    if(ed.uses.includes(key))return ed.use(key);
    return stories.use(key,t.bindery);
  }
  FarmLife.register({'bindery-guide':guide,'bindery-people':()=>cast.directory(),
    'bindery-person':k=>cast.route(k),'bindery-books':()=>ed.shelf(),'bindery-order':()=>ed.work()});
  return {has,maps,room,label,go,locals,meet,make,use,summary,guide,streets,read,write,part,save,mark,
      minute,day,clock,now,name,close,back,present,date,span,little,dateLine,say,page,field,group,row,region,put};
})();
