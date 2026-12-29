/* On three. An imagined move. The little numbers around the gate
   belong to the freight lift. Nothing sets the family year or clock. */
'use strict';
window.FarmLift=(()=>{
  const D=()=>FarmLiftLandings,P=()=>FarmLiftPassengers,A=()=>FarmLiftArt;
  const F=()=>FarmLiftFloor,W=()=>FarmLiftWinch,H=()=>FarmLiftRoom;
  const {get,set,show,canvas,text,fine,animate,event}=FarmPage;
  const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const read=()=>get('upstairsPiano',{});
  const write=next=>set('upstairsPiano',{...read(),...next});
  const copy=(key,i,v)=>({...read()[key],[i]:v});
  const patch=(key,i,v)=>write({[key]:copy(key,i,v)});
  const lit=(v,i)=>!!(v&(1<<i));
  const total=v=>Object.keys(v||{}).length;
  const count=v=>((v||0)>>>0).toString(2).split('1').length-1;
  const current=()=>FarmGame.inspect().area;
  const room=i=>'lift-'+i;
  const returnTo=()=>['At the lift gate',home,'home'];
  const close=['Step away',()=>closeModal(),'leave'];
  const info=i=>D().floors[i>>1][i%2?'b':'a'];
  const name=i=>info(i)[1];
  const iso=f=>room('seam'+f);
  const stage=()=>read().floor||0;
  const step=()=>read().step||0;
  const active=i=>i<16&&read().begun&&step()===i&&stage()===(i>>1);
  const offhand=f=>1+Number(read().gear?.[f]!==undefined)+Number(read().hand?.[f]!==undefined);
  const track=f=>read().riders?.[f]??read().hand?.[f]??2*f;
  function recast(){if(has(current()))FarmGame.recast();}
  function go(id,target){
    if(current()!==id)FarmGame.visitPlace(id);
    else closeModal();
    if(target)FarmGame.walkTo({kind:'look',id:target});
  }
  function page(title,pic,lines=[],options=[],note='',score='upright',frame=0){
    const prior=document.activeElement;
    const id=prior?.closest?.('.little-life')?.dataset?.lfTitle===title&&prior?.matches?.(':focus-visible')?
      prior.dataset?.choice:null;
    const root=show(title,'<div class="lf" data-score="'+score+'">'+
      (pic?'<div class="lf-card">'+canvas(pic.width||248,pic.height||116,pic.label)+'</div>':'')+
      lines.filter(Boolean).map(text).join('')+(note?fine(note):'')+'</div>',options,'on-three');
    if(root.dataset)root.dataset.lfTitle=title;
    if(pic?.width>=248||pic?.height>=145)root.classList.add('lf-board');
    if(id){
      const buttons=Array.from(root.querySelectorAll('.life-option'));
      (buttons.find(b=>b.dataset.choice===id)||buttons[0])?.focus?.();
    }
    if(pic)animate(root,(_,n,d)=>pic.paint(FarmPlacesArt.kit(d.canvas),n),quiet()?0:frame);
    return root;
  }
  const card=(kind,p={},height=116)=>({height,label:A().label(kind,p),paint:(a,n)=>A().card(a,n,kind,p)});
  function touch(root,action){
    const c=root.querySelector('.life-pixel');c.classList.add('lf-touch');
    c.addEventListener('click',e=>{
      const box=c.getBoundingClientRect();
      action((e.clientX-box.left)*c.width/box.width,(e.clientY-box.top)*c.height/box.height);
    });
  }
  function summary(){
    const s=read();
    return {started:!!s.begun,floor:stage(),step:step(),moved:!!s.moved,finished:!!s.after,
      minutes:total(s.minutes),visitors:total(s.riders),between:total(s.seams),
      pennies:count(s.coins),rides:total(s.runs),played:!!s.phrase};
  }
  function hook(s){
    if(s.after)return 'There’s still room on the bench. Try the keys or take the lift down.';
    if(s.moved)return 'The piano is inside. Luna has something to ask you.';
    if(s.floor===8)return 'Luna’s apartment · Find a place for the piano.';
    const f=s.floor||0,j=s.step||0;
    if(j>f*2+1)return f===7?'The last little wheel is over the sill.':'Call the lift. You have a minute to take someone along.';
    if(!s.begun)return 'Luna asked for help moving an upright.';
    const q=s.rolls?.['s'+j];
    return D().floors[f].name+' · '+D().board(j).title+(q?.line?' · Both ends are where you put them.':'.');
  }
  function home(){
    const s=read(),f=stage(),next=s.begun?f===8?s.after?'Back to the apartment':'Go through the door':
      step()>f*2+1?f===7?'Over the sill':'Call the lift':'Take your end':'Help Luna move';
    const line=!s.begun?'“I can pay the man twenty dollars more to get it upstairs. I thought maybe you could come over and do it with me.”':
      s.after?'When the lift comes down again it has a little patch of sunlight in it.':hook(s);
    page('On three',card('cover',{},137),[line],[
      [next,resume,'move',!s.begun?'One possible Saturday · Luna at 28':f<8?'Landing '+(f+1)+' of 8':'Number three'],
      ['A freight pass',directory,'pass','Visit any floor, puzzle or lift ride on its own'],
      ['Walk to the truck',()=>go(room('yard')),'yard'],
      s.begun&&['Step into the lift',()=>go(room('car')),'car'],
      (s.begun||s.best)&&['Marks in the gate',ledger,'ledger',count(s.coins)+' pennies · '+total(s.minutes)+' visits'],
      s.floor>=7&&['Music for putting out chairs',()=>FarmLiftChairs.hall(),'chairs','One crank in two rooms'],
      ['How the wheels turn',()=>F().manual(),'manual'],close
    ],'The lift keeps your place. The rest of the town keeps its own time.','upright',176);
  }
  function opening(){
    page('Eleven on Saturday',card('call'),[
      'At the bottom of the page in the local paper, a piano. Secondhand. A little rough on the left. The person who circled it has drawn a line from the price to the words I KNOW.',
      '“I moved last week,” Luna says. “It’s the place over the old music room. I measured it. I probably did.”',
      'She asks you to bring one thing on your way over.'
    ],[
      ['The screwdriver from the kitchen',()=>van(0),'bring0'],['Something for lunch',()=>van(1),'bring1'],
      returnTo(),close
    ],'An imagined Saturday. No need to change the year.','upright',168);
  }
  function van(gift){
    page('The little truck',card('van',{gift}),[
      gift?'Luna looks in the bag. “Good. I brought lunch too. We’ll be here till dinner.”':
        'Luna takes the screwdriver, looks at the handle and gives it back. “You should see the two I brought.”',
      'The driver’s name is Orla. She’s built a little railway under the piano. Two handles come out of it at waist height.',
      '“One for each of you. I’ll do the lifting. You tell the wheels where to go.”'
    ],[
      ['Take the red handle',()=>{
        if(!read().begun){
          write({begun:true,floor:0,step:0,gift});
          event('lift-start','On three. Luna asked me to come and help get a piano upstairs.');
        }
        go(room('yard'),'handles');
      },'red','The blue handle goes to Luna'],
      ['Ask about the wheels',()=>F().manual(()=>van(gift)),'help'],returnTo(),close
    ],'Orla’s freight lift','upright',158);
  }
  function resume(){
    const s=read(),f=stage();
    if(!s.begun)return opening();
    if(f>=8)return H().arrive();
    if(step()>=2*f+2)return boarding(f);
    return threshold(f);
  }
  function threshold(f){
    if(f!==stage()||!read().begun)return visit(f);
    const s=read(),d=D().floors[f],i=step();
    if(i>=2*f+2)return boarding(f);
    const old=s.rolls?.['s'+i],other=s.hand?.[f]??2*f;
    const title=D().board(i).title;
    const lines=i%2?[d.turn,d.away]:d.intro;
    page(d.name,card('threshold',{f,i},132),[
      ...lines,old?.line?'The wheels are just where you left them.':''
    ],[
      [old?.line?'Pick up here':'Put your hands on',()=>F().open(i,false),'roll',title],
      ['Walk onto the landing',()=>go(room(other)),'walk',info(other)[0]],
      ['Look through the two doors',()=>visit(f),'doors',name(2*f)+' · '+name(2*f+1)],
      f===7&&['The second crank',()=>FarmLiftChairs.hall(),'chairs','An extra rail in two rooms'],
      ['Check the moving pads',()=>pads(f),'pads',offhand(f)+' helping hands available'],
      returnTo(),close
    ],'Landing '+(f+1)+' · '+(i%2?'The far side':'The near side'),'upright',172);
  }
  function directory(){
    const s=read(),f=stage(),next=s.begun?f:0;
    const root=page('The freight pass',card('cross',{f:next},170),[
      'Orla lends you a brass pass. You can open any door. There’s a practice rail on each landing, separate from the move.'
    ],[
      ...D().floors.map((d,i)=>[(i+1)+' · '+d.name,()=>visit(i),'floor'+i,
        i===next&&s.begun?'The piano is here':name(i*2)+' · '+name(i*2+1)]),
      ['Number three',()=>go(room('flat')),'flat','The apartment and a practice piano'],
      ['A run up the well',()=>W().list(),'winch'],['All the turns',()=>rack(),'rack'],
      ['Music for putting out chairs',()=>FarmLiftChairs.hall(),'chairs','One crank in two rooms'],
      ['Walk into the lift',()=>go(room('car')),'car'],returnTo(),close
    ],'A visit won’t skip any of your own move.','hoist',144);
    touch(root,(x,y)=>{
      const i=A().pickFloor(x,y);
      if(i===8)return go(room('flat'));if(i!==null)visit(i);
    });
  }
  function visit(f){
    const s=read(),d=D().floors[f],same=s.begun&&stage()===f;
    const samePerson=name(2*f)===name(2*f+1);
    const who=i=>name(i)+(samePerson?' at '+info(i)[2]:'');
    page(d.name,card('pair',{f},128),[
      same?hook(s):'Both doors are open on this landing. You can go back and forth between the two minutes.'
    ],[
      same&&['Pick up the move',resume,'move'],
      FarmPage.group('Explore this landing',[
        ...[0,1].map(v=>{const i=2*f+v,q=info(i);return [q[0],()=>go(room(i)),'side'+v,q[1]+' · '+q[4]];}),
        ['A gap between the doors',()=>go(iso(f)),'between',d.room],
        ['All the doors',directory,'pass']
      ],info(2*f)[0]+' · '+info(2*f+1)[0]),
      FarmPage.group('Stop for a chat',[0,1].map(v=>{
        const i=2*f+v;return ['A minute with '+who(i),()=>talk(i),'meet'+v,info(i)[4]];
      }),who(2*f)+' · '+who(2*f+1)),
      FarmPage.group('Practice the move',[
        ['Practice the turns',()=>rack(f),'rail'],['Try the lift',()=>W().start(f,true),'winch'],
        f===7&&['The crank at the gym door',()=>FarmLiftChairs.hall(),'chairs','Two rails at once'],
        ['Look in the drawer',()=>pads(f),'pads',d.item]
      ]),close
    ],'Landing '+(f+1)+' · On three','upright',162);
  }
  function rack(f=0){
    const s=read(),title=i=>D().board(i).title;
    page('The spare rail',card('threshold',{f,i:2*f}),[
      'On the service side of the gate, Orla keeps a little model of the rails. Try a difficult corner or take the long way for a penny.'
    ],[
      ...[2*f,2*f+1,16+f].map(i=>[title(i),()=>F().open(i,true),'test'+i,
        (s.best?.[i]?'Best · '+s.best[i]+' moves':i>=16?'An extra delivery':'Give it a try')+(lit(s.coins,i)?' · penny':'')]),
      f>0&&['Previous landing',()=>rack(f-1),'prev'],f<7&&['Next landing',()=>rack(f+1),'next'],
      ['Out to the landing',()=>visit(f),'doors'],['How to move',()=>F().manual(()=>rack(f)),'help'],returnTo(),close
    ],(f+1)+' · '+D().floors[f].name,'castors');
  }
  function reward(i,practice,job,q){
    const f=D().floor(i),s=read(),g=D().board(i),m=FarmLiftMoves;
    if(!q||!m.won(g,q))return F().open(i,practice);
    const penny=m.hasPenny(g,q),first=penny&&!lit(s.coins,i),id=(practice?'p':'s')+i;
    const mine=!practice&&active(i),rolls={...s.rolls};delete rolls[id];
    const score=job.line.length;
    const best=copy('best',i,Math.min(s.best?.[i]||Infinity,score));
    write({rolls,best,coins:(s.coins||0)|(penny?1<<i:0),
      ...(mine?{step:i+1}:{}),...(i>=16?{extras:(s.extras||0)|(1<<f)}:{})});
    recast();H().fx('wheel',i%8);
    if(mine){
      if(i%2===0)return threshold(f);
      return boarding(f);
    }
    const d=D().floors[f];
    page(i>=16?d.room:'Over the line',card('finish',{f,i}),[
      i>=16?'The little return gate opens. On the other side there’s room for both people.':'The model comes to rest. Orla takes her hand off the catch.',
      first?'There’s a penny under the wheel. Somebody has pressed the shape of a piano key into it.':''
    ],[
      i>=16&&['Hold the return gate',()=>meetBoth(f),'both'],
      ['Run it again',()=>F().open(i,true),'again'],
      ['Other turns here',()=>rack(f),'rail'],['Look around',()=>visit(f),'doors'],returnTo(),close
    ],score+' movements · '+(penny?'Penny found':'The penny can wait'),'castors',172);
  }

  function talk(i){
    const s=read(),f=i>>1,line=P().minutes[i],who=info(i),past=s.minutes?.[i];
    const title=i===14?'Luna at fifteen':i===15?'Luna at twenty-eight':name(i);
    const start=past===undefined;
    page(title,card('friend',{i,late:!start},125),start?[line[1],line[2]]:[
      line[past+3][1],s.hand?.[f]===i?'There’s a hand on the little rail by the gate.':''
    ],[
      ...(start?[0,1].map(n=>[line[3+n][0],()=>{
        const chosen=read().hand?.[f];
        write({minutes:copy('minutes',i,n),hand:copy('hand',f,chosen??i)});
        H().fx('tap',i%8);recast();talk(i);
      },'minute'+n]):[
        s.hand?.[f]!==i&&['Ask '+name(i)+' to take the signal',()=>{patch('hand',f,i);recast();talk(i);},'signal',
          'At the floor switch · A spare hand on either rail'],
        ['Spend a minute at the other door',()=>talk(i^1),'other',name(i^1)+' · '+info(i^1)[4]],
        ['What happens in the lift?',()=>rideTalk(i,true),'ride']
      ]),
      stage()===f&&s.begun&&['Resume the move',resume,'move'],
      ['Walk through this door',()=>go(room(i)),'walk'],['The whole landing',()=>visit(f),'doors'],close
    ],who[0]+' · '+who[4],'upright',155);
  }
  function pads(f){
    const s=read(),m=P().inventory(f),parts=[...m,P().borrowed(f)];
    const which=s.gear?.[f],prop=P().prop(f,which);
    page('The drawer in the lift',card('drawer',{f,bits:m.map(o=>o.id),which}),[
      which!==undefined?prop.line:'Orla keeps things under the seat to put between the piano and the wall. There’s a little strap on the back, for the person who’s helping.',
      m.length?'You recognize '+(m.length===1?'one thing':'a few things')+' in the drawer. The originals are right where you left them.':
        '“You can borrow mine.” She pulls a moving pad out from under the seat.'
    ],[
      ...parts.map(p=>[p.name,()=>{
        patch('gear',f,p.id);H().fx('tap',p.id+f);pads(f);
      },'pad'+p.id,which===p.id?'On the rail':p.id===4?'Orla’s spare':'A familiar thing']),
      stage()===f&&s.begun&&['Take your end',resume,'move'],
      ['Out to the landing',()=>visit(f),'doors'],['To the spare rail',()=>rack(f),'rail'],close
    ],offhand(f)+' helping hands on this landing · Choose any pad for one extra hand.','upright',0);
  }
  function between(f){
    const s=read();
    if(lit(s.extras,f))return meetBoth(f);
    const d=D().floors[f];
    page(d.room,card('seam',{f}),[
      'There’s a room in the gap between the lift doors. You can see the shape of it for the length of time it takes the gates to slide past one another.',
      '“Take this one round the back,” says Orla. “I’ll hold it open for you.”'
    ],[
      ['Take the service rail',()=>F().open(16+f,true),'rail',D().board(16+f).title],
      ['Watch Orla do it',()=>F().showMe(16+f,true),'orla'],
      ['Back to the landing',()=>visit(f),'doors'],close
    ],'An extra delivery · Your own move will wait.','hoist',167);
  }
  function meetBoth(f){
    const s=read(),q=P().inBetween[f],n=s.seams?.[f];
    if(!lit(s.extras,f))return between(f);
    page(q[0],card('both',{f},128),n===undefined?[q[1],q[2]]:[q[3+n][1]],[
      ...(n===undefined?[0,1].map(j=>[q[3+j][0],()=>{
        patch('seams',f,j);H().fx('key',4+f%4);recast();meetBoth(f);
      },'stay'+j]):[
        ['Walk around the room',()=>go(iso(f)),'room'],['Try the service rail again',()=>F().open(16+f,true),'rail']
      ]),
      stage()===f&&s.begun&&['Back to Luna',resume,'move'],['The whole landing',()=>visit(f),'doors'],close
    ],'Between the doors · '+(f+1),'fourhands',159);
  }
  function boarding(f){
    const s=read(),d=D().floors[f],have=s.waiting;
    if(!s.begun||stage()!==f||step()!==f*2+2)return visit(f);
    if(Number.isInteger(have)&&(have>>1)===f)return rideTalk(have,false);
    page(f===7?'Through the door':'One minute',card('pair',{f},133),[
      [
        'A sandwich slides off the folded blanket. The gate catches it.',
        'At the bottom of the lift, a loose end of thread is slowly disappearing into a hole in the floor.',
        'Jing puts one finger against the glass at exactly the place where Mika’s mitten meets it.',
        'A tram driver puts out a hand to stop the gate. She holds it for a whole family getting off the bus.',
        'On a piling at the edge of the wharf there’s a blue ribbon with another one tied over it.',
        'The cord of the balloon goes on rising for quite some time.',
        'The bicycle gets as far as the gate before the picture runs out.',
        'Across the strip of blue tape, a fresh set of tracks.'
      ][f],
      f===7?'There’s time to say one thing before you go in. Two doors, with the same name on both.':
        'The gate will stay open for one stop. Orla tips the bench up to make room. “Who’s coming as far as the next landing?”'
    ],[
      ...[2*f,2*f+1].map(i=>[name(i)+' · '+info(i)[0],()=>{
        write({waiting:i});rideTalk(i,false);
      },'ride'+i,info(i)[4]]),
      ['Look around first',()=>visit(f),'doors'],returnTo(),close
    ],'You can come back for the other minute.','hoist',154);
  }
  function rideTalk(i,visitOnly=false){
    const f=i>>1,s=read(),q=P().minutes[i],d=D().floors[f],role=s.minutes?.[i];
    page(name(i),card('aboard',{i},125),[
      role!==undefined?q[role+3][2]+'.':'',q[5],visitOnly?'':d.close
    ],[
      ...(!visitOnly?[
        f!==7&&['Take the brake',()=>W().start(f,false),'winch','Steer the lift · optional'],
        [f===7?'Go in together':'Ask Orla to run it',()=>arrived(f),'arrive',f===7?'Number three':'Up one landing'],
        ['Look through the gates again',()=>{write({waiting:null});boarding(f);},'back']
      ]:[
        ['Try a ride',()=>W().start(f,true),'winch'],
        ['A minute at the other door',()=>rideTalk(i^1,true),'other',info(i^1)[0]]
      ]),
      ['Their side of the landing',()=>go(room(i)),'walk'],returnTo(),close
    ],info(i)[4]+' · '+d.name,'hoist',160);
  }
  function arrived(f){
    const s=read();
    if(stage()!==f||step()!==f*2+2)return visit(f);
    const i=Number.isInteger(s.waiting)?s.waiting:track(f);
    write({riders:copy('riders',f,i),floor:f+1,waiting:null});
    H().fx('bell',f);
    if(f===7){
      event('lift-wheel','The piano went in at number three.');
      go(room('flat'),'piano');return;
    }
    go(room(2*(f+1)),'load');
  }
  function ledger(){
    const s=read(),r=summary();
    page('Marks in the gate',card('ledger',{bits:s.coins||0}),[
      'Every time the lift stops, Orla puts a little pencil mark against the floor number. When she gets to the eighth one she goes back to the bottom.',
      'Minutes · '+r.minutes+' of 16. Rooms between doors · '+r.between+' of 8.',
      'Pennies · '+r.pennies+' of 24. There’s one just off the short way on every rail.'
    ],[
      ...D().floors.map((d,f)=>{
        const m=[2*f,2*f+1].filter(i=>s.minutes?.[i]!==undefined).map(i=>name(i));
        return [d.name,()=>log(f),'log'+f,m.join(' · ')||'A clean page'];
      }),
      r.pennies&&['Hear the pennies',()=>H().pennies(),'ring',H().caption()],
      ['The freight pass',directory,'pass'],returnTo(),close
    ],'Each meeting and each rail can be visited on its own.','upright',138);
  }
  function log(f){
    const s=read(),d=D().floors[f],n=s.seams?.[f],u=s.riders?.[f],p=s.gear?.[f];
    const lines=[2*f,2*f+1].map(i=>{
      const which=s.minutes?.[i];if(which===undefined)return '';
      return name(i)+' · '+P().minutes[i][3+which][1];
    });
    page(d.name,card('pair',{f}),[
      ...lines,u!==undefined?P().minutes[u][5]:'',n!==undefined?P().inBetween[f][3+n][1]:'',
      p!==undefined?P().prop(f,p).line:'',!lines.some(Boolean)&&u===undefined?'Two doors, two little stretches of time.':''
    ],[
      ['Go to the landing',()=>visit(f),'doors'],
      ['The door in between',()=>between(f),'both'],
      ['The three rails',()=>rack(f),'rail'],['All the marks',ledger,'ledger'],close
    ],'Landing '+(f+1),'upright',169);
  }

  function has(id){
    return typeof id==='string'&&/^lift-(yard|car|flat|[0-9]|1[0-5]|seam[0-7])$/.test(id);
  }
  const levels=Array.from({length:9},(_,i)=>1352-i*153);
  const title=k=>k==='yard'?'The little truck':k==='flat'?'Number three':
    k==='car'?'The freight lift':k.startsWith('seam')?D().floors[Number(k.slice(4))].room:info(Number(k))[0];
  const cut=k=>Number(k.slice(4));
  function cast(k){
    if(k==='car')return [];
    if(k==='yard')return ['driver','luna'];
    if(k==='flat')return ['luna'];
    if(k.startsWith('seam')){
      const f=cut(k);
      if(!lit(read().extras,f))return ['driver'];
      return [info(2*f)[3],info(2*f+1)[3]];
    }
    const i=Number(k);
    return [info(i)[3],...(({1:['small'],2:['five'],6:['eight'],9:['moss'],13:['campbell']})[i]||[])];
  }
  const locals=id=>cast(id.slice(5)).map(P().actor);
  function make(id,t){
    const k=id.slice(5),car=k==='car',yard=k==='yard',flat=k==='flat',seam=k.startsWith('seam');
    const w=436,h=car?1476:282,targets=[],blocks=[],seats=[];
    function portal(id,to,label,x,y,dir,ax,ay,x0,y0,u,v){
      targets.push({kind:'portal',id,to,label,x,y,dir,arrival:{x:ax,y:ay},hitbox:{x:x0,y:y0,w:u,h:v}});
    }
    function look(id,label,x,y,u,v,depth=0){
      const left=x-u/2;
      targets.push({kind:'look',id,liftPort:k,x,y,label,hitbox:{x:left,y:y-v-6,w:u,h:v+4}});
      if(depth)blocks.push({key:id,x:left,y:y-depth-8,w:u,h:depth});
    }
    function bottom(to,label){
      portal('exit',to,label,218,h-14,'down',218,h-37,183,h-22,70,22);
    }
    function fixed(x,y,face='down'){seats.push({x,y,face,fixed:true});}
    if(car){
      bottom(room('yard'),'The truck');
      for(const [f,y] of levels.entries()){
        for(let j=0;j<2;j++){
          const x=j?346:90,i=2*f+j;
          if(i===17)look('top','An open skylight',x,y,104,68,20);
          else portal('landing'+i,room(i===16?'flat':i),i===16?'Number three':info(i)[0],
            x,y,'up',x,y+25,x-57,y-88,114,83);
          blocks.push({key:'platform'+i,x:j?263:8,y:y-102,w:165,h:93});
        }
        look('floor'+f,f===8?'The last stop':D().floors[f].name,252,y+4,27,51,0);
      }
      look('board','Choose a landing',159,1430,67,47,18);
      look('winch','The brake lever',312,1430,65,47,18);
    }else if(yard){
      bottom('neighbor-music','The music room');
      portal('shaft',room('car'),'Walk up the well',414,165,'right',389,165,392,120,44,50);
      look('handles','The moving rail',214,140,118,97,28);
      look('guide','Orla’s day book',67,135,78,64,22);
      look('pads','An open drawer',353,134,73,57,22);
      look('radio','Try a few keys',73,231,88,48,17);
      look('pass','A freight pass',344,230,87,56,18);
      fixed(146,170,'right');fixed(276,158,'left');
    }else if(flat){
      bottom(room('car'),'Out to the lift');
      const x=H().position();
      look('piano','The upright',x,140,96,79,22);
      look('table','Something for lunch',80,225,93,52,18);
      look('bench','The piano bench',348,226,91,56,19);
      look('door','Stay a little longer',217,224,72,41,16);
      look('view','The open window',x>218?88:348,137,86,92,18);
      fixed(x+62,164,'left');
    }else if(seam){
      const f=cut(k);
      bottom(room(2*f),info(2*f)[0]);
      portal('other',room(2*f+1),info(2*f+1)[0],414,165,'right',389,165,392,120,44,50);
      look('rail','The return rail',218,138,115,91,24);
      look('previous',name(2*f),80,136,90,80,24);
      look('later',name(2*f+1),349,136,90,80,24);
      look('guide','Marks in the gate',95,233,90,48,18);
      look('pass','Landing guide',336,233,86,46,18);
      fixed(154,171,'right');fixed(279,171,'left');
    }else{
      const i=Number(k),f=i>>1;
      bottom(room('car'),'Out to the lift');
      portal('other',room(i^1),info(i^1)[0],414,165,'right',389,165,391,123,45,49);
      portal('seam',iso(f),D().floors[f].room,22,165,'left',47,165,0,123,45,49);
      look('load',stage()===f&&read().begun?'Take your end':'The spare rail',218,140,96,89,25);
      look('pads',D().floors[f].item,76,132,86,78,20);
      look('minute',P().minutes[i][0],348,134,86,83,19);
      look('winch','The brake lever',83,233,83,47,18);
      look('pass','The two doors',351,232,83,56,17);
      if(f===7)look('chairs','The crank at the gym door',168,230,68,51,18);
      fixed(156,163,'right');fixed(280,163,'left');
    }
    const nameOf=title(k);
    const c=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const map={name:nameOf,w,h,targets,blocks,seats,spots:{},
      bounds:{x:10,y:car?87:99,w:w-20,h:h-(car?93:105)},spawn:targets[0].arrival,
      roomAt:(x,y)=>car?'The well · '+(y>1400?'Street':1+Math.min(8,Math.max(0,Math.round((1352-y)/153)))):nameOf};
    map.paint=A().room(c,k);
    // In this imagined visit the player always has the other end.
    // Avoid meeting another copy of the same profile in a small room.
    if(FarmYears.future()||FarmLife.role==='luna'||cast(k).includes(FarmLife.role)){
      map.drawSelf=(d,p,actor)=>{A().mover(FarmPlacesArt.kit(d.canvas),actor);return true;};
    }
    return map;
  }
  function orla(){
    page('Orla',card('friend',{i:-1}),[
      '“People ask all the time what they ought to have done before moving day. Generally speaking it’s buy a smaller piano.”',
      'She tests the gate with one hand. A spare key swings on each wrist. “Somebody’s always late with the key. Take the freight pass up and down as often as you like. Your end will stay put.”'
    ],[
      [read().begun?'Take your end':'Meet Luna',resume,'move'],['Show me how',()=>F().manual(),'help'],
      ['Try the lift',()=>W().list(),'winch'],['Open a door',directory,'pass'],returnTo(),close
    ],'At the service lift','upright',165);
  }
  function meet(person){
    const k=current()?.slice(5);
    if(person.liftPort==='driver')return orla();
    if(k==='flat')return H().arrive();
    if(k==='yard')return home();
    if(k?.startsWith('seam'))return between(cut(k));
    if(['small','five','eight','moss','campbell'].includes(person.liftPort)){
      const key=person.liftPort,i=Number(k);
      const lines={
        small:'“I can go under it.” She demonstrates on the piano bench. “There’s some more room in here.”',
        five:'“I can put my whole arm in there.” Mei has stopped sewing to see how far she can get it.',
        eight:'Luna’s been trying to say the name of the station a little ahead of Breezy. “I can do it with the short ones.”',
        moss:'“She was just going to show me how you get back. Can you wait till we get back?”',
        campbell:'“It makes that sound every time you get home, too. But by then you’re thinking about putting the bike away.”'
      };
      return page(person.name,card('companion',{key}),[lines[key]],[
        [name(i),()=>talk(i),'who'],['The two doors',()=>visit(i>>1),'doors'],close
      ],info(i)[0],'upright',145);
    }
    return talk(Number(k));
  }
  function use(t){
    const k=t.liftPort,id=t.id;
    if(k==='car'){
      if(id==='winch')return W().list();
      if(id==='top'||id==='floor8')return H().windowSeat();
      if(id.startsWith('floor'))return visit(Number(id.slice(5)));
      return directory();
    }
    if(k==='flat')return H().use(id);
    if(k==='yard'){
      if(id==='handles')return resume();
      if(id==='guide')return orla();
      if(id==='pads')return pads(Math.min(7,stage()));
      if(id==='radio')return H().keys();
      return directory();
    }
    if(k.startsWith('seam')){
      const f=cut(k);
      if(id==='rail')return between(f);
      if(id==='guide')return ledger();
      if(id==='pass')return visit(f);
      return talk(2*f+Number(id==='later'));
    }
    const i=Number(k),f=i>>1;
    if(id==='load')return stage()===f&&read().begun?resume():rack(f);
    if(id==='minute')return talk(i);
    if(id==='chairs')return FarmLiftChairs.hall();
    if(id==='pads')return pads(f);
    if(id==='winch')return W().start(f,true);
    return visit(f);
  }
  window.FarmOverworld?.register('freight',()=>{
    const places=[
      {id:'on-three',label:'On three',title:'On three',icon:'music',terms:'luna piano apartment move',visit:home},
      {id:'lift-yard',label:'Truck',title:'The little truck',icon:'barn',terms:'freight piano orla truck',visit:()=>go('lift-yard')},
      {id:'freight-pass',label:'Pass',title:'A brass freight pass',icon:'station',terms:'two doors lift eight floors',visit:directory},
      {id:'lift-rails',label:'Upright',title:'The moving rail',icon:'music',terms:'puzzle piano pennies',visit:()=>rack()},
      {id:'lift-rides',label:'Rides',title:'The service lift',icon:'tower',terms:'winch cable rides',visit:()=>W().list()}
    ];
    return {sheet:'years',style:'dusk',icon:'music',label:'On three',title:'On three',places,terms:'music room piano secondhand lift'};
  },16);
  FarmLife.register({'on-three':home,'freight-pass':directory,'lift-rails':()=>rack(),
    'lift-music':()=>H().keys(),'lift-rides':()=>W().list(),'lift-marks':ledger});
  window.FarmBowl?.register?.({key:'upstairsPiano',id:'on-three',icon:'record',name:'A brass freight pass',
    title:'On three',place:'The service lift',district:'court',read:s=>s.begun?{
      what:s.moved?'Luna has the piano.':'A secondhand upright on the way up.',
      hint:hook(s),action:'Find your end',route:'on-three',finished:!!s.after}:null});
  return {has,make,locals,use,meet,home,resume,summary,visit,directory,info,name,card,page,touch,read,write,copy,patch,
    close,returnTo,quiet,lit,track,go,room,stage,offhand,active,reward,rack,between,arrived,recast,boarding,ledger};
})();
