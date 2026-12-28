/* The Long Receiver. A field at the end of the red string.
   Nothing here reads a real photo, dials a number or writes to a contact. */
'use strict';
window.FarmCord=(()=>{
  const {get,open,event,show,text,fine,actions,canvas,animate}=FarmPage;
  const A=FarmCordArt;
  const names={office:'The exchange',moon:'The tide clocks',cup:'The porcelain line',
    cat:'The roof patrol',house:'The crayon house',field:'The fence committee',
    paper:'The loose pages',stairs:'The double stair',far:'Across the hall'};
  const icons=['moon','cup','cat','house'];
  const codes=icons.map(k=>k[0].toUpperCase()+k.slice(1));
  const play=notes=>FarmDevices.sound(notes);
  const note=i=>[0,2,4,7][i];
  const ring=keys=>play(keys.map(note));
  const room=k=>'cord-'+k;
  const has=id=>typeof id==='string'&&id.startsWith('cord-')&&Object.hasOwn(names,id.slice(5));
  const own=()=>!!FarmLife.household;
  const s=()=>own()?get('longReceiver',{}):{};
  const write=part=>own()&&FarmLife.merge({longReceiver:{...s(),...part}});
  const heard=i=>s().marks?.includes(i);
  const enabled=()=>own()&&(s().started||get('phoneKnows')||get('rangLater'));
  const age=()=>FarmYears.age(),current=()=>FarmGame.inspect().area;
  const where=()=>has(current())?current().slice(5):'office';
  const stay=['Keep walking',()=>closeModal(),'stay'];
  const out=['Return to the present',()=>FarmDay.present(),'present','Your own time · your own house'];
  const book=['The handset',()=>phone(),'handset'];
  const folded=()=>!!s().folded;
  const available=k=>k==='far'?s().paired:k==='stairs'?s().dialed:true;
  function page(title,alt,html='',buttons=[],nav=true){
    const root=show(title,'<span data-score="receiver"></span>'+canvas(A.w,A.h,alt)+html+
      '<div class="cord-copy" aria-live="polite"></div><div class="cord-keys"></div><div class="cord-actions"></div>',
      [...buttons,nav&&book,nav&&stay,out],'cord');
    return root;
  }
  function refresh(root,body,keys=[],cols=2,picks=[],pressed=[]){
    const one=root.querySelector('.cord-keys'),two=root.querySelector('.cord-actions');
    const selected=root.contains(document.activeElement)?document.activeElement.dataset.choice:null;
    const msg=root.querySelector('.cord-copy');
    if(body!==null)msg.innerHTML=body;
    one.replaceChildren();two.replaceChildren();one.style.setProperty('--cord',cols);
    actions(keys,one);actions(picks,two);
    for(const b of [...one.children,...two.children]){
      if(pressed.length)b.setAttribute('aria-pressed',String(pressed.includes(b.dataset.choice)));
      if(b.dataset.choice===selected)b.focus({preventScroll:true});
    }
  }
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paint(root,render,ms=110){
    let a;
    const reduced=still();
    return animate(root,(p,n,d)=>{a??=FarmPlacesArt.kit(d.canvas);render(a,reduced?0:n,d);},ms);
  }
  function tap(el,method){
    el.classList.add('cord-touch');
    el.onclick=e=>{
      const b=el.getBoundingClientRect();
      method(A.w*(e.clientX-b.left)/b.width,A.h*(e.clientY-b.top)/b.height);
    };
  }
  function info(title,line,rows=[],picture=where(),nav=true){
    const root=page(title,title,(Array.isArray(line)?line:[line]).filter(Boolean).map(text).join(''),rows,nav);
    paint(root,typeof picture==='function'?picture:(a,n)=>A.section(a,n,picture));return root;
  }
  function go(k){
    if(!enabled())return;
    if(!available(k))return k==='far'?S.stairs():P.dial();
    FarmGame.visitPlace(room(k));
  }
  function route(k,label,id=k,caption=''){return [label,()=>go(k),id,caption];}
  function choice(k){
    const i=icons.indexOf(k);
    return i!==-1?[codes[i]+(heard(i)?'  ✓':''),()=>go(k),'go-'+k,names[k]]:
      [names[k],()=>go(k),'go-'+k,available(k)?'':'Listen at the door.'];
  }
  const H={A,s,age,own,write,heard,play,ring,note,icons,codes,names,where,page,refresh,tap,paint,still,text,fine,info,
    route,go,phone,lead,stay,out,book,folded,mark,guide,choice,ask,pad,has};
  const P=FarmCordPuzzles(H),S=FarmCordSides(H);
  function entry(){
    if(!enabled())return;
    return [s().answered&&age()===28?'The other end of the cord':s().started?'Follow the red string again':'The string goes under the wall',
      start,'cord',s().started?guide():'Somebody has tied it back together.'];
  }
  function start(){
    if(!enabled())return;
    const q=s(),first=!q.started,late=age()===28;
    const root=page('The Long Receiver','A red string and something the size of a paper crane',
      text(first?'The cord used to end two inches short of the first wheel. Now it reaches all the way across the floor. A fold of white paper is walking along it.':
        late&&q.answered?'I remember a little world under the baseboard. I didn’t remember how many pairs of footsteps there were.':
        'The paper turns round at the end of the string. It waits there, exactly as long as you need.')+
      fine(first?'An optional night walk. Y opens a map. Present takes you home.':guide()),[
        [first?'Follow the string':'Back to the exchange',enter,'follow'],
        q.started&&q.paired&&route('far','Where I left the receiver','end'),
        q.started&&['Open the map',phone,'map'],['Set the toy down',closeModal,'leave']
      ],false);
    paint(root,(a,n)=>A.landing(a,n,!!q.started));
  }
  function enter(){
    if(!enabled())return;
    if(!s().started){
      const t=get('ringFromThree');
      const phrase=Array.isArray(t)&&t.length===4&&t.every(i=>Number.isInteger(i)&&i>=0&&i<4)?[...t]:[3,2,0,2];
      const found=get('drawings',[]).find(p=>typeof p?.cells==='string'&&/^[0-7]{1536}$/.test(p.cells));
      const word=[...get('words',[])].reverse().find(w=>typeof w==='string'&&w.trim()&&w.length<=30);
      if(!write({started:true,phrase,marks:[],word:word||'Biao!',cells:found?.cells||'',
        drawing:found?.caption?.slice?.(0,60)||'Three houses and a very yellow moon'}))return;
      event('receiver-start','The toy telephone had grown a few hundred yards of red string.');
      play([0,7,2,11,4]);
    }
    go('office');
  }
  function guide(k=where()){
    const q=s();
    if(k==='field'&&!q.wire)return 'Two loops of fence and two dogs on the run. Their diagram is on the table.';
    if(k==='paper'&&!q.ink)return 'Some folded pages have come apart. Try piecing the drawing together.';
    if(q.paired){
      if(age()===28&&!q.later)return 'There is a window in the room across the hall. Return to the far end.';
      if(!q.answered)return 'Take the stairs to the far end. A phone is ringing on the sill.';
      if(q.ink&&q.wire&&!q.fifth)return 'An extra key has appeared in the exchange. It’s under the ledger.';
      return 'The string still feels a little warm.';
    }
    if(q.dialed)return 'The double stair. Leave one walker on a mark and find its partner across the water.';
    if(q.marks?.length===4)return 'Walk to the dial in the exchange. Put through the number from the toy.';
    if(k==='moon'&&!heard(0))return 'At the tide clocks, turn the west bridge to the stars and the east bridge to the water. Then visit the moon.';
    if(k==='cup'&&!heard(1))return 'In the porcelain line, find the six bends on the middle table. Send a sound between two cups.';
    if(k==='cat'&&!heard(2))return 'Find the orange cat with the glass bell. Look at the chimneys in the middle.';
    if(k==='house'&&!heard(3))return 'Give each of the four rooms a light in the crayon house. Try the little house at the top.';
    return 'Four keys on the toy. Four places to visit, in any order. '+(q.marks?.length||0)+' of 4 have rung.';
  }
  function phone(){
    if(!enabled())return;
    const q=s(),k=where();
    if(!q.started)return start();
    const root=page('The handset','Four keys around the exchange and two islands farther out',text(guide(k))+
      fine('Touch the diagram or pick a place. The cord leads both ways.'),[
        q.marks?.length===4&&!q.dialed&&['Look at the dial',P.dial,'dial'],
        q.dialed&&choice(q.paired?'far':'stairs'),
        ['Who walks in front?',lead,'paper-lead',folded()?'The fold of paper is leading.':'I’m holding the red string.'],
        current()!==room('office')&&choice('office'),...icons.map(choice),choice('field'),choice('paper'),
        q.paired&&choice('stairs'),['Listen to our number',()=>ring(q.phrase),'play',q.phrase.map(i=>codes[i]).join(' · ')],stay
      ],false);
    const c=paint(root,(a,n)=>A.chart(a,n,k,q));
    tap(c,(x,y)=>{
      const [place,dist]=Object.entries(A.points).map(([name,[u,v]])=>[name,Math.hypot(x-u,y-v)]).sort((a,b)=>a[1]-b[1])[0];
      if(dist<16)go(place);
    });
  }
  function lead(){
    if(s().held!=null)return info('Someone is waiting','The walker at the other end is holding one side still. You can finish the span, or call them back.',[
      route('stairs','Back to the double stair'),['Call them back',()=>{write({held:null,folded:!!s().beforeFold});phone();},'release']]);
    info('A coat made of paper',folded()?
      'Everything smells a little like the inside of a library book. There’s a line on the floor where the page turns.':
      'The little shape is made from a single sheet. On the inside I can just see the pressure of somebody’s pencil.',[
        [folded()?'Take my own steps again':'Let the paper walk ahead',()=>{if(write({folded:!folded()}))closeModal();},'change']
      ],(a,n)=>{A.sky(a,A.w,A.h);A.fold(a,89,92,'right',n,true,3);});
  }
  function mark(i,message,extra={}){
    const q=s(),marks=[...new Set([...(q.marks||[]),i])];
    if(!write({...extra,marks}))return;
    play([note(i),note(i)+7,null,note(i)+12]);
    event('receiver-'+icons[i],message);
    if(has(current()))FarmGame.recast();
    info('The '+codes[i].toLowerCase()+' key',message,[
      marks.length===4?['The number on the dial',P.dial,'dial']:['The other keys',phone,'keys'],
      route('office','Back to the exchange')
    ],(a,n)=>{A.landing(a,n,true);A.key(a,29+i*38,29+A.wave(i*1.1,6),i,true,n);});
  }
  function ask(k,id){
    if(!enabled())return;
    if(id==='guide')return k==='stairs'?S.stairs():phone();
    if(k==='office'){
      if(id==='dial')return P.dial();
      if(id==='ledger')return S.ledger();
      if(id==='stairs')return P.dial();
    }
    if(k==='stairs'&&id==='far')return S.stairs();
    if(icons.includes(k))return P.use(k,id);
    return S.use(k,id);
  }
  function pad(i,j){return {x:i?384:80,y:107+j*64};}
  function locals(id,t,local,dog){
    if(!own())return [];
    const k=id.slice(5),pup=key=>({...dog(key),id:'past:cord-'+key,cordPort:key});
    if(k==='field')return [pup('roxy'),pup('petie')];
    if(k==='cat')return [
      {id:'past:cord-doctor',name:'Doctor',cordPort:'doctor',pet:{species:'cat',breed:'orange-tabby'}},
      {id:'past:cord-solomon',name:'Solomon',cordPort:'solomon',pet:{species:'cat',breed:'orange-tabby'}}];
    if(k==='office')return [pup('whiskers')];
    return [];
  }
  function meet(p){
    if(!enabled())return;
    if(['solomon','doctor'].includes(p.cordPort))return P.pet(p.cordPort);
    S.pet(p.cordPort);
  }
  function use(t){if(enabled()&&where()===t.cordPort)ask(t.cordPort,t.id);}

  function make(id,t){
    const k=id.slice(5),q=s(),targets=[],seats=[],blocks=[],rivers=[];
    const bounds={x:7,y:81,w:450,h:207};
    function gate(to,dir,x,y,flag,id=to,icon){
      const vert=['up','down'].includes(dir);
      const hitbox=vert?(dir==='up'?{x:x-29,y:y-70,w:58,h:76}:{x:x-33,y:y-13,w:66,h:25}):
        {x:dir==='left'?0:x-40,y:y-35,w:58,h:48};
      const arrival={x:x+(dir==='left'?32:dir==='right'?-32:0),y:y+(dir==='up'?25:dir==='down'?-26:0)};
      const locked=id!=='exit'&&!available(to);
      const label=to==='town'?'Main Street':names[to];
      targets.push(locked?{id,kind:'look',label,cordPort:k,x,y,dir,flag,icon,locked:true,hitbox}:
        {id,kind:'portal',label,to:to==='town'?to:room(to),x,y,dir,arrival,flag,icon,hitbox});
    }
    function fixture(id,label,pic,x,y,flag,w=57,h=46,more={}){
      if(pic!=='pad')blocks.push({key:id,x:x-(w>>1),y:y-20,w,h:15});
      targets.push({id,label,x,y,pic,flag,kind:'look',cordPort:k,
        hitbox:{x:x-(w>>1),y:y-h,w,h:h+(pic==='pad'?11:0)},...more});
    }
    function bridge(x,level){
      const w=26,gate=[116,181,247][level];
      rivers.push({x,w,gate});
      blocks.push({key:'water',x,y:80,w,h:gate-98},{key:'water',x,y:gate+18,w,h:285-gate});
    }
    const perch=(x,y,u,v)=>seats.push({x,y,path:[{x,y},{x:u,y:v}]});
    const guide=()=>fixture('guide','The handset','phone',232,225,'MAP',70,54);
    const west=(to,flag)=>gate(to,'left',16,181,flag);
    const east=(to,flag)=>gate(to,'right',448,181,flag);
    const b=i=>({icon:i,on:q=>q.marks?.includes(i)});
    const C=A.palette;
    gate(k==='office'?'town':k==='far'?'stairs':'office','down',232,278,
      k==='office'?'TOWN':k==='far'?'STEPS':'WIRE','exit');
    if(own())switch(k){
      case 'office':
        west('moon','MOON');east('cup','CUP');
        gate('cat','up',81,99,'CAT','cat',2);gate('house','up',383,99,'HOUSE','house',3);
        gate('stairs','up',232,99,'STEPS');
        fixture('dial','The rotary dial','dial',232,225,'DIAL',60,59);
        fixture('guide','The handset','phone',86,227,'MAP',70,56);
        fixture('ledger','The book of wrong numbers','ledger',380,227,'BOOK',52,49,{on:q=>q.ink&&q.wire});
        perch(159,164,284,183);break;
      case 'moon':
        west('field','FIELD');east('cup','CUP');
        bridge(139,q.tides?.[0]??1);bridge(299,q.tides?.[1]??1);
        fixture('west','The west tide clock','wheel',78,109,'WEST',48,47,
          {palette:C.gold,turn:q=>q.tides?.[0]??1,on:q=>q.tides?.[0]===0});
        fixture('east','The east tide clock','wheel',386,109,'EAST',48,47,
          {palette:C.ice,turn:q=>q.tides?.[1]??1,on:q=>q.tides?.[1]===2});
        fixture('moon','Hold up the moon','tide',232,106,'MOON',54,54,b(0));
        fixture('pool','Stars reflected in a puddle','basket',81,246,'STARS');
        fixture('tin','A tin model of the sea','cup',386,245,'SEA',67,66);guide();break;
      case 'cup':
        west('moon','MOON');east('paper','PAPER');
        fixture('left','The cup with a chip','cup',80,108,'IN',68,62);
        fixture('right','A saucer with two handles','cup',384,108,'OUT',68,62);
        fixture('bend','Six silver spoons','spool',232,110,'STRING',56,49,b(1));
        fixture('cook','A little hatch','door',100,233,'SPOON',74,72,{palette:C.rust});
        fixture('echo','Three echoes waiting for a word','ledger',364,234,'WORD');
        guide();break;
      case 'cat':
        west('field','FIELD');east('house','HOUSE');
        fixture('bell','A small glass bell','lamp',75,104,'BELL',50,61);
        fixture('chimney','Two orange tails','door',232,106,'ROOFS',76,74,{...b(2),palette:C.indigo});
        fixture('gate','A blue upstairs window','lights',384,107,'JING',61,46);
        fixture('steps','Paw prints in red paint','basket',100,239,'PAWS');
        fixture('wool','A ball of red wool','spool',365,240,'WOOL');
        perch(121,137,199,155);perch(336,141,265,155);guide();break;
      case 'house':
        west('cat','CAT');east('paper','PAPER');
        fixture('bed','The view from under the pillow','ledger',77,108,'PILLOW');
        fixture('front','The crayon house','door',232,106,'LAMP',76,74,{...b(3),palette:C.red});
        fixture('window','Somebody’s drawing','paper',372,115,'FRAME',108,86);
        fixture('yard','A tree growing upside down','tree',95,241,'TREE',64,70);
        fixture('ticket','Little pencil marks on the wall','lights',369,241,'MARKS');guide();break;
      case 'field':
        west('cat','CAT');east('moon','MOON');
        fixture('gate','Roxy’s gate','booth',81,103,'LATCH',54,80,{palette:C.fern});
        fixture('bar','The surveyor’s table','stool',232,109,'RACE',63,53,{on:q=>q.wire});
        fixture('barn','A low door in a barn','door',385,104,'BARN',70,71,{palette:C.red});
        fixture('mail','A tube sock blowing in the wind','basket',97,231,'SOCK');
        fixture('print','The diplomatic record','ledger',374,230,'FILE');
        perch(63,167,144,197);perch(382,152,302,165);guide();break;
      case 'paper':
        west('cup','CUP');east('house','HOUSE');
        fixture('rack','The latest drawing','paper',89,115,'PRINT',108,90);
        fixture('glass','The folding table','ledger',232,108,'FOLD',61,53,{on:q=>q.ink});
        fixture('stack','A stack of paper','spool',380,108,'PASTE');
        fixture('mail','A message in pencil','booth',96,239,'MAIL',54,83);
        fixture('rules','The rules for turning into paper','lights',368,239,'RULES');guide();break;
      case 'stairs':{
        const grips=q.grips||[];
        bridge(139,grips.length%3);bridge(299,2-grips.length%3);
        gate('far','up',232,99,'END');
        for(let i=0;i<2;i++)for(let j=0;j<3;j++){
          const {x,y}=pad(i,j),icon=i?[3,0,1][j]:[0,1,3][j];
          fixture('grip'+(i*3+j),codes[icon]+' on the '+(i?'right':'left'),'pad',x,y,'',39,18,
            {icon,on:q=>q.grips?.includes(icon)});
        }
        fixture('guide','The stair rail','phone',232,224,'HOLD',72,54);break;
      }
      case 'far':
        west('office','WIRE');
        fixture('glass','The last window','lights',80,111,'WINDOW',59,53);
        fixture('end','The receiver','phone',232,108,'ANSWER',76,60,{on:q=>q.answered});
        fixture('part','The end of the thread','spool',385,110,'KNOT');
        fixture('seat','A seat by the water','basket',98,228,'STAY');guide();
        fixture('pocket','Inside the paper coat','ledger',371,227,'KEEP');break;
    }
    const art=A.scenery(k,targets,rivers,s,S.leader,()=>!enabled());
    return {...art,name:names[k],w:A.W,h:A.H,bounds,blocks,targets,spots:{},seats,spawn:targets[0].arrival};
  }
  FarmLife.register({'long-receiver':start});
  return {has,make,use,meet,locals,entry,phone,echo:S.echo};
})();
