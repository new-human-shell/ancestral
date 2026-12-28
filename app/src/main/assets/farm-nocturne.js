/* Two people, six windows, a sentence that can turn into a street.
   All progress belongs to the current little-world profile. */
'use strict';
window.FarmNocturne=(()=>{
  const {get,open,event,today,say,text,fine,canvas,show,animate,actions}=FarmPage;
  const A=FarmNocturneArt,S=FarmNocturneStories;
  const {roles,names,rooms,paths,scenes}=S;
  const {ink,black,deep,blue,water,teal,ice,foam,peach,gold,light:star,cream,pink,wine}=A.colors;
  const access=()=>!!FarmLife.household;
  const q=()=>access()?get('nocturne',{}):{};
  const write=part=>access()&&FarmLife.merge({nocturne:{...q(),...part}});
  const has=id=>typeof id==='string'&&id.startsWith('nocturne-')&&Object.hasOwn(rooms,id.slice(9));
  const area=()=>FarmGame.inspect().area;
  const here=()=>{const id=area();return has(id)?id.slice(9):'';};
  const observer=()=>FarmYears.future()||FarmLife.role!=='jason';
  const focus=k=>roles.includes(q().sides?.[k])?q().sides[k]:q().prefer||'mei';
  const token=(k,role=focus(k))=>k+'-'+role;
  const track=(k,role=focus(k))=>q().paths?.[token(k,role)]||{keys:[],pts:[]};
  const lit=k=>track(k).keys.length===3;
  const found=(k,role=focus(k))=>q().found?.[token(k,role)]||null;
  const memo=(k,role)=>q().memo?.[token(k,role)]||{};
  const keep=(k,role,part)=>write({memo:{...q().memo,[token(k,role)]:{...memo(k,role),...part}}});
  const stars=k=>roles.filter(role=>found(k,role)).length;
  const awake=()=>paths.filter(k=>stars(k));
  const complete=()=>paths.every(k=>stars(k)===2);
  const other=role=>role==='mei'?'ramya':'mei';
  const audio=notes=>{if(access())window.FarmDevices?.sound?.(notes);};
  const note=(id,s)=>{if(access())event('nocturne-'+id,s);};
  const present=['Return to the present',()=>FarmDay.present(),'present'];
  const close=['Keep walking',()=>closeModal(),'leave'];
  const book=['Open the night map',board,'book'];
  function returnHome(){
    if(!access())return;
    closeModal();FarmGame.returnHomeNow();
    const last=q().last;
    if(last&&area()==='rabbit')FarmGame.note(home.directions(last),6);
  }
  const door=['Step back into the house',returnHome,'home'];
  function paint(root,draw,rate=100){
    let a;
    const still=A.even();
    return animate(root,(_,n,d)=>{
      a??=FarmPlacesArt.kit(d.canvas);
      draw(a,still?0:n,d);
    },rate);
  }
  function pointer(c,fn,drag=false){
    const at=e=>{
      const r=c.getBoundingClientRect();
      if(r.width&&r.height)fn((e.clientX-r.left)*A.w/r.width,(e.clientY-r.top)*A.h/r.height,e);
    };
    c.classList.add('nc-touch');
    if(!drag){c.onclick=at;return;}
    c.style.touchAction='none';
    let held=null;
    c.onpointerdown=e=>{
      if(held!==null)return;
      held=e.pointerId;c.setPointerCapture(e.pointerId);at(e);
    };
    c.onpointermove=e=>{if(e.pointerId===held)at(e);};
    c.onlostpointercapture=c.onpointercancel=c.onpointerup=e=>{if(held===e.pointerId)held=null;};
  }
  function page(title,k,body,list,settings={}){
    if(!access())return;
    const where=here(),score=settings.home||!where&&k==='landing'?'windowlight':'sleepwalker';
    const bottom=[
      !settings.map&&book,where&&door,where?close:['Stay here',()=>closeModal(),'leave'],present
    ];
    const reader=observer()&&!settings.home&&!settings.lab&&paths.includes(k)?
      fine('From a story Jason tells about the house at night.'):'';
    const root=show(title,'<span data-score="'+score+'"></span>'+canvas(A.w,A.h,settings.alt||rooms[k][2])+reader+body,
      [...list,...bottom],settings.lab?'nc-work':'nc');
    root.classList.add('nc-page');
    if(!settings.custom)paint(root,(a,n)=>A.idle(a,k,A.w,A.h,n));
    return root;
  }
  function bench(title,k,alt,body,links=[],atHome=false){
    const root=page(title,k,
      '<div class="nc-status" role="status"></div><div class="nc-keys"></div><div class="nc-lower"></div>'+body,
      links,{lab:true,custom:true,alt,home:atHome});
    const status=root.querySelector('.nc-status'),keys=root.querySelector('.nc-keys'),lower=root.querySelector('.nc-lower');
    const update=(msg,buttons,more=[],cols=3,selected=[])=>{
      const old=document.activeElement,choice=old?.dataset?.choice;
      const active=choice&&(keys.contains(old)||lower.contains(old));
      status.textContent=msg;
      keys.replaceChildren();lower.replaceChildren();
      keys.style.setProperty('--nc-cols',cols);
      actions(buttons,keys);actions(more,lower);
      if(selected.length)Array.from(keys.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(selected.includes(i))));
      if(active){
        const options=[...keys.children,...lower.children];
        (options.find(b=>b.dataset.choice===choice)||options[0])?.focus({preventScroll:true});
      }
    };
    return {root,status,show:update};
  }
  function lab(k,role,alt){
    const sc=scenes[k][role];
    return bench(sc.title,k,alt,say(role,sc.play),[
      ['Hear the question again',()=>question(k,role),'again'],
      ['Walk here again',()=>restart(k,role),'restart']
    ]);
  }
  function restart(k,role){
    const sc=scenes[k][role];
    return page('Walk it another way',k,text('Start these three footsteps and '+names[role]+'’s experiment over? Anything you’ve taken home stays there.'),[
      ['Start at the first light',()=>{if(walk.reset(k))question(k,role);},'reset'],
      ['Keep this walk',()=>question(k,role),'keep',sc.title]
    ]);
  }
  function travel(k){
    if(!access()||!Object.hasOwn(rooms,k))return;
    if(!q().started&&!write({started:true}))return;
    if(here()===k){closeModal();return;}
    FarmGame.visitPlace('nocturne-'+k);
  }
  function take(k,role){
    if(!access()||!paths.includes(k)||!roles.includes(role))return false;
    return write({started:true,prefer:role,sides:{...q().sides,[k]:role}});
  }
  function doorTo(k,role){
    if(!take(k,role))return;
    travel(k);
    FarmGame.note(lit(k)?'The workbench is lit. Walk up to it or open the night map.':
      'Cross the three pools of light. '+names[role]+' will follow.',5);
  }
  function question(k,role){
    if(!take(k,role))return;
    const who=names[role],sc=scenes[k][role],seen=track(k).keys,done=lit(k),saved=found(k,role);
    const w=here()===k,j=other(role);
    const mark=i=>{
      walk.mark(k,i,true);
      question(k,role);
    };
    page(sc.title,k,say(role,sc.question)+text(sc.arrive)+
      (done?fine('Three lights. Your footsteps lead right up to the workbench.'):
        fine('Step through the light in any order, or take a step below. '+seen.length+' of 3.'))+
      (seen.length?text(S.clues[k][seen.at(-1)]):''),[
      done&&['At the workbench',()=>game(k),'play',sc.play],
      !done&&[w?'Walk across the floor':'Go to '+rooms[k][0],()=>doorTo(k,role),'walk',rooms[k][2]],
      ...rooms[k][3].map((label,i)=>!seen.includes(i)&&['Step '+(i+1)+' · '+label,()=>mark(i),'step'+i]),
      saved&&['Look at '+sc.prop.toLowerCase(),()=>home.visit(k,role),'see'],
      H.between.offer(k),
      done&&[w?'Watch her follow you':'Watch your footsteps',()=>doorTo(k,role),'walk'],
      [names[j]+'’s window',()=>question(k,j),'other',scenes[k][j].title],
      seen.length>0&&['Start these footsteps over',()=>restart(k,role),'restart']
    ]);
  }
  function game(k){
    if(!access()||!paths.includes(k))return;
    if(!lit(k))return question(k,focus(k));
    games[k](k,focus(k));
  }
  function resolve(k,role){
    if(!access()||!paths.includes(k)||focus(k)!==role||!lit(k))return;
    const sc=scenes[k][role];
    const choose=i=>{
      const id=token(k,role);
      const founds={...q().found,[id]:{i,day:today(),age:FarmYears.age()}};
      if(!write({found:founds,last:k,display:{...q().display,[k]:role}}))return;
      note('answer-'+id,names[role]+' · '+sc.title+'. '+sc.prop+' came home.');
      audio([2,4,role==='mei'?7:9,11,14]);
      if(area()==='rabbit')home.refresh();
      const six=awake().length===6,j=other(role);
      page(sc.title,k,text(sc.choices[i][1])+fine(home.directions(k)),[
        ['See it at home',()=>home.visit(k,role),'see',sc.prop],
        H.between.offer(k),
        six&&[complete()?'The thirteenth window':'A light under the eaves',eaves,'eaves'],
        ['The other side of this room',()=>question(k,j),'other',scenes[k][j].title],
        nextWindow(role),!here()&&['Back to the house',returnHome,'back-home']
      ]);
    };
    page('Before the light changes',k,text(sc.finish),
      sc.choices.map(([label],i)=>[label,()=>choose(i),'answer'+i]));
  }
  function nextWindow(role=q().prefer||'mei'){
    const k=paths.find(k=>!stars(k))||paths.find(k=>!found(k,role))||paths.find(k=>stars(k)===1);
    if(!k)return;
    const who=found(k,role)?other(role):role;
    return ['The next dark window',()=>question(k,who),'next',names[who]+' · '+scenes[k][who].title];
  }
  function mapPicture(root,side){
    const layout=[[38,43],[104,37],[170,43],[38,94],[104,88],[170,94]];
    const spots=paths.map(k=>roles.map(role=>!!found(k,role)));
    const holder=light(),mine=here();
    const c=paint(root,(a,n)=>{
      const {r,e,line,f,box,text}=a;
      A.skyway(a,A.w,89,'eaves');
      A.pool(a,0,87,A.w,47,ice);
      for(let i=0;i<6;i++){
        const k=paths[i],[x,y]=layout[i];
        r(x-23,y-16,47,43,black);
        f([[x-28,y-17],[x,y-30],[x+28,y-17]],i%2?wine:teal);
        line(x-28,y-17,x,y-30,ice);
        line(x,y-30,x+28,y-17,pink);
        r(x-25,y-17,51,3,ink);
        for(let j=0;j<2;j++){
          const on=spots[i][j],who=roles[j],u=x-19+20*j;
          const color=A.tone(who);
          if(on)A.bloom(a,u+9,y-3,5,color);
          box(u,y-10,18,19,on?color:deep,blue,on?cream:water);
          r(u+8,y-9,1,17,ink);r(u+1,y-1,16,1,ink);
          if(!on&&(!side||side===who))A.spark(a,u+5,y-4+A.wave(.16*n+i,2),1,color);
          if(on)e(u+11,y-5,1,1,cream);
          if(side===who)r(u,y+10,17,2,color);
        }
        text(x,y+17,rooms[k][1],mine===k?gold:cream);
        if(mine===k||k===q().last){
          const u=x+24,v=y-18+A.wave(.18*n,2);
          A.bloom(a,u,v,3,gold);A.spark(a,u,v,3,star);
        }
      }
      if(holder)A.globe(a,103,121+A.wave(.1*n),1,gold);
    });
    pointer(c,(x,y)=>{
      const i=layout.findIndex(([u,v])=>Math.abs(x-u)<=29&&Math.abs(y-v)<=23);
      if(i<0)return;
      question(paths[i],side||roles[x>=layout[i][0]?1:0]);
    });
  }
  function choose(role){
    if(!access()||!roles.includes(role))return;
    const root=page(names[role]+'’s windows','landing',
      fine('Tap a pair of windows, or choose a question below.'),[
      ...paths.map(k=>[scenes[k][role].title,()=>question(k,role),k,
        found(k,role)?'At home · '+scenes[k][role].prop:scenes[k][role].question]),
      ['Other side · '+names[other(role)],()=>choose(other(role)),'other']
    ],{custom:true});
    mapPicture(root,role);
  }
  function board(){
    if(!access())return;
    const k=here(),count=awake().length,ready=paths.includes(k),current=ready&&focus(k);
    const root=page('The night map','landing',
      fine('Left pane · Mei. Right pane · Ramya. Tap either side of a window.')+
      text(count===6?(complete()?'All twelve panes are bright. What’s lighting up the wall between them?':
        'Six different lights. Follow the little staircase at the last house.'):
        count?'A light in '+count+' of six rooms. Take something from each up to the roof.':
        'There’s a room on the other side of each question. Visit an unlit one and the door will open.'),[
      ready&&['Here · '+rooms[k][0],()=>question(k,current),'here',scenes[k][current].title],
      ready&&lit(k)&&['Keep working',()=>game(k),'play'],
      ready&&H.between.offer(k),
      count===6&&['Between the eaves',eaves,'eaves'],
      nextWindow(),
      ['Mei’s side',()=>choose('mei'),'mei'],['Ramya’s side',()=>choose('ramya'),'ramya'],
      ['The notebook at 12:47',paper,'paper',light()?'There’s a light following you.':'Bring a little light.'],
      count&&['The things we brought home',()=>home.shelf(),'shelf',home.directions(q().last)],
      ...paths.map(k=>[rooms[k][0],()=>doorTo(k,focus(k)),k,
        stars(k)?roles.filter(role=>found(k,role)).map(role=>names[role]).join(' & '):rooms[k][2]]),
      ['The door at the foot of the stairs',()=>travel('landing'),'landing']
    ],{custom:true,map:true,alt:'Six pairs of little windows. The gold panes are Mei’s and the blue ones are Ramya’s.'});
    mapPicture(root);
  }
  function begin(){
    if(!access())return;
    const sleeping=roles.find(role=>get('unfinished.'+role));
    const k=sleeping&&paths[Math.max(0,get('turn.'+sleeping+'.afterdark',1)-1)%6];
    page('The strip under the door','landing',
      text('A little light comes in under the door. When someone on the other side walks past, a pair of shadows cuts right across the ceiling.')+
      (observer()?text('In the story Jason lies between Mei and Ramya. He’s trying to decide whether anybody else is still awake. Follow the sentence he heard in the dark.'):
        say('ramya','Are you listening? I can’t tell if I’m still talking.'))+
      text('Nobody has to get up. Put a foot down on the light and see how far it goes.'),[
      sleeping&&['Where '+names[sleeping]+' fell asleep',()=>question(k,sleeping),'sleepy'],
      !here()&&['Stand in the light',()=>travel('landing'),'walk'],
      ['Follow Mei’s voice',()=>choose('mei'),'mei'],['Follow Ramya’s voice',()=>choose('ramya'),'ramya'],
      ['Take a late idea with you',paper,'paper'],
      awake().length&&['At home this morning',()=>home.shelf(),'shelf']
    ]);
  }
  function start(){
    if(!access())return;
    if(q().started)board();else begin();
  }
  function pillow(key,page,sleepy){
    if(!access()||!roles.includes(key))return;
    const k=paths[page%6];
    return [sleepy?'Follow the unfinished sentence':'Follow that thought into the dark',
      ()=>question(k,key),'nocturne',rooms[k][0]];
  }
  function entry(){
    if(!access())return;
    const k=q().last;
    return [k?'A little light left on':'A strip of light under the door','nocturne','nocturne',
      k?home.directions(k):'A walk from the bedroom. Any time of day.'];
  }
  function ideasEntry(){
    if(access())return ['A light for the night walk',paper,'nocturne'];
  }
  function light(){return lamp.light();}
  function paper(){if(access())return lamp.paper();}
  function eaves(){if(access())return lamp.eaves();}
  const H={S,A,q,write,access,has,area,here,observer,focus,token,track,lit,found,memo,keep,stars,awake,
    complete,other,audio,note,returnHome,paint,pointer,page,bench,lab,travel,question,game,resolve,choose,board,
    nextWindow,begin,light,paper,eaves};
  const walk=FarmNocturneWalk(H);
  const games={...FarmNocturneAtelier(H),...FarmNocturneCrossing(H)};
  const home=FarmNocturneHome(H);
  H.home=home;
  const lamp=FarmNocturneLight(H);
  H.lamp=lamp;
  H.between=FarmNocturneBetween(H);
  const {make,locals,use,meet,step}=walk;
  const {place,useHome,entry:hello,plan,gesture,messages}=home;
  FarmLife.register({nocturne:start,'nocturne-book':board,'nocturne-light':paper,'nocturne-home':home.shelf,
    'nocturne-mei':()=>home.join('mei'),'nocturne-ramya':()=>home.join('ramya'),'nocturne-eaves':eaves});
  return {has,make,locals,use,meet,step,phone:board,pillow,entry,ideasEntry,place,useHome,hello,plan,gesture,messages};
})();
