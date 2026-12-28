/* The toys are ordinary look targets with clear approaches. The drawing
   follows their current owner without replacing the house or its actors. */
'use strict';
window.FarmNocturneHome=H=>{
  const {A,S,q,write,token,access,area,observer,awake,found,other,question,audio,note,page,
    paint,pointer,bench,returnHome}=H;
  const {roles,names,scenes,paths}=S;
  const {get,today,text,say,fine}=FarmPage;
  const {settings,effects,crossed,grown,posts}=FarmNocturneMorning;
  const stage=FarmNocturneCurtain(H);
  const {display,sequence}=stage;
  const ready=(k,role=display(k))=>access()&&paths.includes(k)&&role&&!!found(k,role);
  const pair=k=>roles.every(role=>ready(k,role));
  const id=k=>'nocturne-object-'+k;
  const directions=k=>ready(k)?scenes[k][display(k)].prop+' · '+settings[k][7]+'.':'Follow the strip of light under the bedroom door.';
  const position=k=>({x:settings[k][2],y:settings[k][3]});
  const ages=[3,5,8,15,28];
  const ownAge=()=>Math.max(0,ages.indexOf(FarmYears.age()));
  let active=null;
  function refresh(){
    if(!active||!access())return;
    const {targets}=active;
    const projector=targets.findIndex(t=>t.nocturneHome==='film');
    if(projector!==-1)targets.splice(projector,1);
    const film=H.lamp.target();
    if(film)targets.push(film);
    for(const k of awake()){
      const label=scenes[k][display(k)].prop,here=targets.find(t=>t.id===id(k));
      if(here){here.label=label;continue;}
      const [x,y,,,w,h]=settings[k];
      targets.push({kind:'look',id:id(k),nocturneHome:k,label,...position(k),
        hitbox:{x:x-Math.floor(w/2),y:y-Math.floor(h/2),w,h}});
    }
  }
  function place(area,map){
    active=null;
    if(area!=='rabbit'||!map||!access())return;
    active=map;refresh();
    const old=map.paint,still=A.even();
    let a;
    map.paint=(d,p,clock,t,sprites,player)=>{
      old(d,p,clock,t,sprites,player);
      if(!access()||!q().last)return;
      const z=still?0:Math.floor(clock*8);
      a??=FarmPlacesArt.kit(d.canvas);
      for(const k of awake())stage.placeArt(a,k,z,player,t);
      H.lamp?.homeArt(a,z,t,player);
    };
  }
  function seek(k){
    if(!ready(k))return;
    if(area()!=='rabbit')returnHome();else closeModal();
    const room=FarmGame.inspect();
    if(room.area!=='rabbit')return;
    if(room.sitting)return FarmGame.note(directions(k),6);
    const target=room.targets.find(t=>t.id===id(k));
    if(target)FarmGame.walkTo(target);
  }
  function useHome(t){
    if(!access()||!t.nocturneHome||area()!=='rabbit')return false;
    if(t.nocturneHome==='film'){H.lamp.watch();return true;}
    if(!ready(t.nocturneHome))return false;
    visit(t.nocturneHome);return true;
  }
  function mailbox(k,role){
    if(!ready(k,role)||FarmYears.future())return;
    const t=FarmDay.time(),date=today(t);
    const rows=(q().letters||[]).filter(row=>row.day===date&&row.k!==k);
    rows.push({k,role,day:date,at:t.minutes<389?t.minutes+1440:t.minutes});
    write({letters:rows.slice(-3)});
  }
  function messages(date){
    if(!access()||FarmYears.future())return [];
    const rows=(q().letters||[]).filter(r=>r.day===date&&ready(r.k,r.role)).map(r=>({
      who:r.role,at:r.at,body:posts[r.k][roles.indexOf(r.role)]
    }));
    return [...rows,...H.between.mail(date)];
  }
  function picked(role){
    const all=paths.filter(k=>ready(k,role));
    const saved=q().asked?.[role];
    if(all.includes(saved))return saved;
    if(all.includes(q().last))return q().last;
    return all.at(-1);
  }
  function plan(key,t,phase){
    if(!access()||!roles.includes(key)||FarmYears.future()||t.bedtime||t.breakfast||t.outing||t.ihopBreakfast||phase%6!==2)return;
    const k=picked(key);
    if(!k||display(k)!==key)return;
    const sc=scenes[k][key];
    return {site:settings[k][6],...position(k),title:sc.activity,line:sc.morning,prop:'night-toy',
      label:'Can I try?',action:'nocturne-'+key,pair:false,shimmer:k};
  }
  function gesture(p,a,clock){
    if(!a.task?.shimmer||!access())return;
    const n=A.even()?1:Math.floor(clock*5),j=Math.floor(n/4)%2?1:-1;
    const x=Math.round(a.x)+j*7,y=Math.round(a.y)-12+A.wave(n*.4,2);
    p.ellipse(x,y,2,2,'#efb98d');p.rect(x+j*2,y-1,2,3,A.tone(a.role));
    const u=x+j*2,v=y-5-n%5;
    p.rect(u-1,v,3,1,'#fff0b4');p.rect(u,v-1,1,3,'#fff0b4');
  }
  function entry(role){
    if(!access()||FarmYears.future())return;
    const asked=H.between.entry(role);if(asked)return asked;
    const child=role==='luna',k=child?q().last:picked(role);
    if(!k)return;
    const who=child?display(k):role;
    return [child?'How does this work?':'Can you show me how it works?',()=>child?lulu(k,who):join(role,k),
      'nocturne-reply',scenes[k][who].prop];
  }
  function showToy(k,role,title,body,list,seq=sequence(k,role)){
    const root=page(title,k,body,list,{home:true,custom:true,alt:effects[k][role][found(k,role).i]});
    const c=paint(root,(a,n)=>stage.stage(a,k,role,n,seq));
    pointer(c,()=>teach(k,role));
  }
  function join(role,k=picked(role)){
    if(!ready(k,role))return;
    const sc=scenes[k][role],up=observer();
    const together=()=>{
      if(!write({asked:{...q().asked,[role]:k}}))return;
      mailbox(k,role);note('beside-'+token(k,role),names[role]+' · '+sc.activity+'.');
      showToy(k,role,sc.activity,(up?fine('In the story Jason and '+names[role]+' try it together.'):'')+text(sc.together),[
        ['Show Lulu the trick',()=>teach(k,role),'teach'],
        pair(k)&&['Give them both a turn',()=>duet(k,role),'duet'],
        ['Back to the toy',()=>visit(k,role),'visit']
      ]);
    };
    showToy(k,role,sc.prop,say(role,sc.morning)+
      (get('unfinished.'+role)?fine('The sentence she left unfinished is still waiting for you when you talk in the morning.'):''),
      [['Move over a little',together,'join'],['I wanted to see the toy',()=>visit(k,role),'visit']]);
  }
  function duet(k,role){
    if(!pair(k))return;
    const [start,mei,ramya,end]=crossed[k];
    const finish=as=>{
      if(!write({woven:{...q().woven,[k]:as},display:{...q().display,[k]:as}}))return;
      refresh();mailbox(k,as);
      note('together-'+k,'Two different answers on the same little stand. '+end);
      showToy(k,as,'Side by side',text(end)+fine('Both colors are on the base now.'),[
        ['Lulu’s turn',()=>teach(k,as),'teach'],['Turn it over',()=>visit(k,other(as)),'other'],
        ['Back to the house',()=>seek(k),'seek']
      ]);
    };
    showToy(k,role,'Can she borrow it?',text(start)+say('mei',mei)+say('ramya',ramya),
      roles.map(who=>['Leave '+names[who]+'’s side up',()=>finish(who),who,scenes[k][who].prop]));
  }
  function lulu(k,role){
    if(!ready(k,role))return;
    const age=ownAge(),sc=scenes[k][role],older=age===4,last=q().child?.[k];
    showToy(k,role,older?'The marks underneath':'One more turn',
      (age===0?say('luna',sc.lulu):text(grown[k][age-1]))+
      (older?say('luna',sc.later):'')+
      (last?fine((older?'My':'Her')+' first version · age '+last.age+' · '+last.keys.map(i=>settings[k][8][i]).join(' · ')):''),
      [['Try a new version',()=>teach(k,role),'teach'],!older&&['A table at the diner','years','years'],
        older&&window.FarmLater&&['Four lights, years later','four-lights','later'],['Back to the toy',()=>visit(k,role),'visit']]);
  }
  function teach(k,role){
    if(!ready(k,role))return;
    const buttons=settings[k][8],sc=scenes[k][role],old=sequence(k,role),age=ownAge();
    const tuned=q().songs?.[token(k,role)];
    const play=bench(age===4?'My old trick':'A game of three sounds',k,buttons.join(', ')+'. Make a short pattern.'+
      ' It can play in the house.',fine('Try three to six moves. Change them as often as you like. Only the toy in this little world remembers.'),
      [['Leave it as it was',()=>visit(k,role),'visit']],true);
    let keys=[],press=null;
    const sound=i=>[0,4,7][i]+[0,5,2,7,0,9][paths.indexOf(k)]+(role==='ramya'?5:0);
    const run=list=>{press=null;audio(list.map(sound));};
    function change(i){
      if(keys.length>=6)keys=[];
      keys.push(i);press=i;audio([sound(i)]);update();
    }
    function save(){
      if(keys.length<3)return;
      const first=!q().child?.[k],id=token(k,role);
      const reply=age>1?[...keys.slice(1),keys[0]]:[...keys].reverse();
      const child=first?{...q().child,[k]:{role,age:FarmYears.age(),keys:reply}}:q().child;
      if(!write({songs:{...q().songs,[id]:keys},child,last:k,display:{...q().display,[k]:role}}))return;
      refresh();mailbox(k,role);
      note('trick-'+k,'A new tune for '+sc.prop.toLowerCase()+'.');
      const copy=()=>{
        if(!write({songs:{...q().songs,[id]:reply}}))return;
        run(reply);visit(k,role);
      };
      run(reply);
      showToy(k,role,'A slight improvement',
        (age===0?say('luna',sc.lulu):text(grown[k][age-1]))+
        fine((age===4?'I play it this way':'She plays it back')+' · '+reply.map(i=>buttons[i]).join(' · ')),
        [['Leave this version playing',copy,'reply'],['Keep the one I made',()=>visit(k,role),'keep'],
          ['Try a different one',()=>teach(k,role),'again']],reply);
    }
    function update(){
      play.show(keys.length?keys.map(i=>buttons[i]).join(' · '):'Tap the little stage or one of the keys below.',
        buttons.map((label,i)=>[label,()=>change(i),'note'+i]),[
          keys.length>=3&&['Play it for '+(age===4?'myself':'Lulu'),save,'save'],
          keys.length>0&&['Listen',()=>run(keys),'hear'],
          keys.length>0&&['Undo',()=>{keys.pop();press=keys.at(-1)??null;update();},'undo'],
          !keys.length&&old.length&&[tuned?'Use the old tune':'Use the path we walked',()=>{keys=[...old];run(keys);update();},'old']
        ],3,[press]);
    }
    update();
    const c=paint(play.root,(a,n)=>stage.stage(a,k,role,n,keys,press));
    pointer(c,(x,y)=>{if(y>=0&&y<119)change(Math.max(0,Math.min(2,Math.floor(x*3/A.w))));});
  }
  function displayOn(k,role){
    if(!ready(k,role))return;
    if(!write({display:{...q().display,[k]:role},last:k}))return;
    refresh();visit(k,role);
  }
  const trails={
    frame:['A strip of film','recording'],glass:['The third window','third-window'],scale:['Set up a trial','research'],
    patch:['Say it down the string','long-receiver'],road:['The last bend in the road','california'],
    breath:['Before the birds wake up','dawnwatch']
  };
  function visit(k,role=display(k)){
    if(!ready(k,role))return;
    const sc=scenes[k][role],otherSide=other(role),flipped=display(k)!==role,age=ownAge();
    const speed=q().speed?.[k]??1;
    const words=age===4?sc.later:effects[k][role][found(k,role).i];
    const change=()=>{
      if(write({speed:{...q().speed,[k]:(speed+1)%3}}))visit(k,role);
    };
    const bridge=!FarmYears.future()&&(
      k==='patch'?get('longReceiver',{}).started:k==='breath'?get('dawnwatch',{}).started:
      k==='glass'?get('thirdWindow'):true);
    showToy(k,role,sc.prop,
      fine((flipped?'Turned over · ':'')+names[role]+' · '+settings[k][7])+text(words)+
      (q().songs?.[token(k,role)]?fine('The little tune · '+sequence(k,role).map(i=>settings[k][8][i]).join(' · ')):'')+
      (q().woven?.[k]?text(crossed[k][3]):'')+
      (H.between.trail(k)?fine(H.between.trail(k)):''),[
      flipped&&['Put this side up',()=>displayOn(k,role),'flip'],
      ['Play with it',()=>teach(k,role),'teach'],
      H.between.offer(k),
      age!==4&&['What was '+names[role]+' doing?',()=>join(role,k),'talk'],
      [age===4?'What I left here':'What Lulu added',()=>lulu(k,role),'lulu'],
      pair(k)&&['When they both need it',()=>duet(k,role),'duet'],
      pair(k)?['Turn it over',()=>visit(k,otherSide),'other',scenes[k][otherSide].prop]:
        ['A light on the other side',()=>question(k,otherSide),'other',scenes[k][otherSide].title],
      [[ 'Start it again','Wind it faster','Let it rest'][speed],change,'speed','In the house'],
      !flipped&&['Walk over to it',()=>seek(k),'seek',settings[k][7]],
      bridge&&[...trails[k],'trail'],
      ['The night we found it',()=>question(k,role),'again'],
      ['The things we brought home',shelf,'shelf']
    ]);
  }
  function shelf(){
    if(!access())return;
    const all=awake();
    if(!all.length)return H.begin();
    const music=all.filter(k=>q().child?.[k]).length;
    const root=page('What we left downstairs','landing',
      text('Someone has been around the house winding things up.')+
      (music?fine('The little pink sparks are Lulu’s. She’s played with '+music+' of these.'):'')+
      fine('Tap a toy, or find it in the house.'),[
      ...all.map(k=>[scenes[k][display(k)].prop,()=>visit(k),k,settings[k][7]]),
      all.length===6&&['What the ceiling looks like now',H.eaves,'eaves'],
      H.nextWindow()
    ],{custom:true,home:true,alt:'The little toys in the downstairs rooms.'});
    const boxes=[[147,24],[60,24],[60,66],[60,108],[104,87],[182,24]];
    const c=paint(root,(a,n)=>{
      a.r(0,0,A.w,A.h,A.colors.ink);
      const {ink,wood,bark,teal,gold,foam,cream,oak,sand,rose}=A.colors;
      a.box(10,4,188,125,bark,ink,wood);
      for(let j=0;j<3;j++){
        const y=j*42+5;
        a.box(13,y,69,39,oak,wood,sand);
        a.box(86,y,36,39,oak,wood,sand);
        a.r(99,y-1,10,2,oak);
        a.text(24,y+16,String(j+1),cream);
        a.e(104,y+5,1,1,cream);
      }
      a.box(127,5,68,39,oak,wood,sand);
      for(let i=0;i<3;i++)a.r(132,37+i*2,58,1,i%2?teal:foam);
      for(const x of [130,180])for(let i=0;i<4;i++)a.box(x+3*i,58,4,14, i%2?rose:teal,ink,cream);
      a.box(129,71,65,5,oak,ink,sand);
      a.box(129,80,65,42,wood,bark,sand);a.box(135,85,53,31,teal,bark,gold);
      a.box(143,87,38,20,rose,wood,cream);
      for(let j=0;j<3;j++)a.r(143,90+j*5,36,1,sand);
      for(const [x,y] of boxes){a.e(x,y+3,14,11,bark);a.e(x,y+2,13,11,ink);}
      for(const k of paths){
        const j=paths.indexOf(k),[x,y]=boxes[j],who=display(k);
        a.e(x,y+8,12,3,A.colors.wood);
        if(!who){a.text(x,y-3,'?',A.colors.cream);continue;}
        const seq=sequence(k,who);
        A.bloom(a,x,y,5,A.tone(who));
        stage.toy(a,k,who,x,y,n,1,seq[Math.floor(n/4)%seq.length]??1);
        if(q().child?.[k])A.spark(a,x-12,y-7+A.wave(n*.1),2,A.colors.pink);
      }
    });
    pointer(c,(x,y)=>{
      const k=paths[boxes.findIndex(([u,v])=>Math.abs(x-u)<16&&Math.abs(y-v)<17)];
      if(k&&display(k))visit(k);
    });
  }
  return {display,sequence,toy:stage.toy,directions,visit,shelf,join,entry,plan,gesture,place,refresh,useHome,messages};
};
