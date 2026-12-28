/* A Day Off. A request stop is a promise the passengers make to each
   other. Say yes, leave it for another day or get off at a different stop. */
'use strict';
window.FarmDayOff=(()=>{
  const D=FarmDayOffData,A=FarmDayOffPaint;
  const {friends,seven,keys,name,groups,stops,features,actor,road,mod,area,has}=D;
  const own=()=>!!FarmLife.household;
  const q=()=>own()?FarmLife.get('dayOff',{}):{};
  const day=()=>FarmCallClock.day(FarmDay.time());
  const where=()=>{const id=FarmGame.inspect().area;return has(id)?id.slice(7):'';};
  const write=part=>own()&&FarmLife.merge({dayOff:{...q(),...part}});
  const journal=(k,line)=>FarmLife.event('dayoff-'+k,line);
  const lead=()=>q().lead||'';
  const plan=(k=lead())=>q().plans?.[k]||null;
  const book=k=>q().book?.[k]||null;
  const seen=()=>keys.filter(book);
  const visits=k=>book(k)?.visits||0;
  const known=k=>own()&&Object.hasOwn(friends,k);
  const detail=k=>book(k)?friends[k].answers[book(k).i][4]:'';
  const due=k=>book(k)&&!book(k).after&&day()-book(k).day>=14;
  const again=k=>book(k)?.after&&!book(k).heard&&day()-book(k).day>=42;
  const companion=k=>plan(k)?.guest?friends[k]?.guest?.[0]:'';
  const H={D,A,own,q,day,where,write,journal,lead,plan,book,seen,known,detail,due,again,companion};
  Object.assign(H,FarmDayOffPage(H));
  const {say,page,paint,press,text,fine,bench,notes}=H;
  function go(stop){
    if(!own()||!stops[stop])return;
    if(where()===stop){closeModal();FarmGame.recast();return;}
    FarmGame.visitPlace(area(stop));
  }
  function recast(){if(where())FarmGame.recast();}
  function edit(k,fields,front=false){
    if(!known(k))return false;
    const plans={...q().plans};
    if(fields===null)delete plans[k];
    else plans[k]={...plans[k],...fields};
    return write({plans,...(front?{lead:k}:fields===null&&lead()===k?{lead:''}:{})});
  }
  function remember(k,part,finish=false){
    if(!known(k))return false;
    const files={...q().book,[k]:{...book(k),...part}};
    const plans={...q().plans};
    if(finish)delete plans[k];
    return write({book:files,plans,last:k,...(finish&&lead()===k?{lead:''}:{})});
  }
  function park(k){
    if(!write({lead:'',paused:k}))return;
    recast();
    page('Leave it here',say(k,'That’s fine. I’ll hold on to our place.')+
      fine('Your day with '+name(k)+' is saved on the little phone. You can make other plans.'),
      [['Another time',phone,'calls'],['Carry on together',()=>resume(k),'resume']],{road:true});
  }
  const pause=k=>['Save this outing for later',()=>park(k),'pause'];
  function resume(k){
    if(!plan(k))return call(k);
    if(!write({lead:k}))return;
    recast();guide(k);
  }
  function later(k){
    const deferred=[...(q().deferred||[]).filter(id=>id!==k),k].slice(-8);
    if(!write({deferred,cursor:(q().cursor||0)+1}))return;
    const lines=['No hurry. I’ll tell you when we go.','Another day would be lovely.','That’s all right. I’ll keep the seat free.',
      'I’m going to go have a look anyway. We can do it again.','Of course. Now I can finish this tea.'];
    page('Another day',say(k,lines[D.index(k)%lines.length])+fine('There’s no deadline. Find '+name(k)+' under '+groups[friends[k].group][0]+'.'),
      [['Who else is around?',phone,'calls'],['Actually, I can come',()=>call(k),'call']],{road:true});
  }
  function accept(k,guest=false){
    if(!known(k))return;
    const state={stage:'ready',guest:!!(guest&&friends[k].guest),start:day(),sight:'',extra:false};
    if(!write({lead:k,plans:{...q().plans,[k]:state},deferred:(q().deferred||[]).filter(x=>x!==k)}))return;
    recast();guide(k);
  }
  function call(k,again=false){
    if(!known(k))return;
    if(plan(k)&&!again)return lead()===k?guide(k):resume(k);
    if(book(k)&&!again)return memory(k);
    const p=friends[k],old=lead(),guest=p.guest?.[0];
    const body=say(k,p.call)+(guest?say(k,p.guest[1]):'')+
      fine((old&&old!==k?'Your day with '+name(old)+' will wait. ':'')+
        'A day out in the story. Come and go whenever you like.');
    page(name(k)+' calling',body,[
      [guest?'Just the two of us':'I’m in',()=>accept(k),'yes',stops[p.where][0]],
      guest&&['Bring '+name(guest)+' too',()=>accept(k,true),'guest'],
      ['Another day',()=>later(k),'later'],['Who else is around?',directory,'contacts']
    ],{alt:'A bus ticket for '+stops[p.where][0]+'. '+p.title+'.',road:true,
      draw:A.ticket(k,actor(k),p.where)});
  }
  function intro(k,why){
    const p=friends[k],to=stops[p.where][0],others=companion(k);
    return say(k,'Would you pull the cord if you see '+features[p.feature]+'?')+
      text((others?name(others)+' saves you a seat. ':'')+'Number Zero stops anywhere along the road to '+to+'.')+
      fine(why||'Choose the depot to walk over, the window to ride together, or meet there directly.');
  }
  function guide(k=lead()){
    if(!plan(k))return phone();
    const state=plan(k),p=friends[k],stop=where();
    if(state.extra)return H.rooms.guide(k);
    if(state.follow)return H.picnic.guide(k);
    if(state.stage==='answer')return success(k);
    const there=state.stage==='there';
    if(there)return page(p.title,text(p.arrive)+say(k,p.play)+fine(stops[p.where][0]+' · '+p.prop),[
      ['Try it together',()=>play(k),'play'],
      [stop===p.where?'Walk around here':'Go to '+stops[p.where][0],()=>go(p.where),'walk'],
      companion(k)&&['What does '+name(companion(k))+' think?',()=>among(k),'among'],
      ['Ride another block',()=>H.ride(k),'ride'],pause(k)
    ],{alt:p.prop,draw:A.preview(p.where,k)});
    page(p.title,intro(k),[
      ['Take the window seat',()=>H.ride(k),'ride'],
      ['Meet at the end of the line',()=>go('yard'),'yard'],
      ['On the lower deck',()=>go('bus'),'bus'],
      ['Meet there directly',()=>arrive(k),'direct',toLabel(k)],
      pause(k)
    ],{road:true,alt:'The lawn on the roof of Number Zero.',draw:A.preview('bus',k)});
  }
  const toLabel=k=>stops[friends[k].where][0];
  function arrive(k,sight=''){
    if(!plan(k))return call(k);
    const p=friends[k];
    if(!edit(k,{stage:'there',sight:sight||plan(k).sight},true))return;
    go(p.where);
    FarmGame.note(name(k)+' · '+p.prop+'. Look for the little yellow cord, or open the phone.',7);
  }
  function among(k){
    const g=friends[k].guest;
    if(!g||!companion(k))return guide(k);
    page('The third seat',say(g[0],g[2])+say(k,g[3]),[
      ['Go on together',()=>guide(k),'guide'],['Try it together',()=>play(k),'play'],pause(k)
    ],{alt:'Two friends at the bus stop.',draw:A.together(actor(k),actor(g[0]))});
  }
  function play(k){
    if(!plan(k))return call(k);
    if(plan(k).extra)return H.rooms.play(k);
    if(plan(k).follow)return H.picnic.guide(k);
    if(plan(k).stage==='ready')return guide(k);
    const p=friends[k];H.games[p.game](k,p);
  }
  function table(k,alt,guideText){
    const p=friends[k];
    return bench(p.title,alt,say(k,p.play)+fine(guideText),[
      companion(k)&&['A word with '+name(companion(k)),()=>among(k),'among'],
      ['Back to the street',()=>guide(k),'guide'],pause(k)
    ]);
  }
  function won(k,detail,extra={}){
    if(!plan(k)||!edit(k,{stage:'answer',outcome:detail,...extra}))return;
    notes([2,7,9,11,14]);success(k);
  }
  function success(k){
    const p=friends[k],v=plan(k);
    if(!v)return memory(k);
    const guest=companion(k);
    const lines=guest?say(guest,p.guest[2])+say(k,p.guest[3]):'';
    page(p.title,(v.outcome?fine(v.outcome):'')+lines+text(p.trust),[
      ...p.answers.map(([label],i)=>[label,()=>reply(k,i),'answer'+i]),
      ['Have another go',()=>play(k),'play'],pause(k)
    ],{alt:p.prop,draw:guest?A.together(actor(k),actor(guest)):A.preview(p.where,k)});
  }
  function reply(k,i){
    const v=plan(k),p=friends[k];
    if(!v||v.stage!=='answer')return;
    const first=book(k)?.first,now={i,day:day(),sight:v.sight||'',guest:companion(k)||'',outcome:v.outcome||'',doodle:v.doodle||null};
    if(!remember(k,{...now,first:first||now,visits:visits(k)+1,after:null,heard:false},true))return;
    journal(k,name(k)+' · '+p.title+'. '+detail(k)+'.');recast();
    page(p.title,text(p.answers[i][1])+fine('The next time you hear from '+name(k)+', this afternoon will matter.'),[
      ['Two weeks later',()=>week(k),'week','Play that scene now. The household calendar stays put.'],
      ['The long way home',()=>H.ride.home(k),'long-way'],['Sit on the upper lawn',()=>go('garden'),'garden'],
      ['Return to the street',()=>go(p.where),'street'],['Check the little phone',phone,'calls']
    ],{draw:A.preview('garden',k),alt:'A pair of seats on the grass.'});
  }
  function week(k){
    if(!book(k))return call(k);
    const p=friends[k],b=book(k),row=p.answers[b.i];
    if(plan(k))return resume(k);
    page(name(k)+' on the line',fine((due(k)?'A few weeks later':'Two weeks later in this story')+' · '+row[4])+say(k,row[2]),[
      [seven.includes(k)?'I’ll be there':'I’d like that',()=>seven.includes(k)?H.rooms.accept(k):H.picnic.second(k),'yes'],
      ['When I have a little more time',phone,'later'],
      ['The day we went out',()=>memory(k),'memory']
    ],{alt:'A call from '+name(k)+' about '+row[4].toLowerCase()+'.',road:true,draw:A.ticket(k,actor(k),p.where)});
  }
  function memory(k){
    if(!book(k))return call(k);
    const b=book(k),p=friends[k],a=p.answers[b.i];
    const line=b.after?b.after.line:a[1];
    const same=b.first.i===b.i;
    page(name(k),fine(p.title+' · '+detail(k))+text(line)+
      (!same?fine('The first time · '+p.answers[b.first.i][4]):'')+
      (b.sight?text(b.sight===p.feature?p.windowLine:'You stopped beside '+features[b.sight]+'.'):'')+
      (b.guest?fine(name(b.guest)+' came along too.'):''),
      [plan(k)&&['Our plans',()=>resume(k),'resume'],
       b.after&&['How things turned out',()=>H.picnic.neighbor(k),'next',b.after.echo],
       b.after&&seven.includes(k)&&['The room '+name(k)+' showed me',()=>H.rooms.intro(k),'door'],
       [b.after?'Visit that later day again':due(k)?name(k)+' has a question':'Two weeks later',()=>week(k),'week',a[2]],
       !plan(k)&&['Have another day out',()=>call(k,true),'again'],
       ['Up to the lawn',()=>go('garden'),'garden'],
       ['The long way home',()=>H.ride.home(k),'long-way'],
       ['Where to find '+name(k),()=>FarmLife.open(({row:'row-person',line:'green-stop',noon:'noon-find',paper:'bindery-person'})[p.group],k),'find']
      ],{draw:b.doodle?FarmDayOffViews.sketch(b.doodle):A.preview(p.where,k),alt:b.doodle?'The chalk drawing you left together.':p.prop});
  }
  function ask(k){
    if(!known(k))return;
    if(plan(k))return resume(k);
    if(due(k))return week(k);
    if(again(k))return H.picnic.neighbor(k);
    if(book(k))return memory(k);
    call(k);
  }
  function nominee(){
    const later=q().deferred||[],free=keys.filter(k=>!plan(k)&&!later.includes(k));
    const old=free.find(due)||free.find(again),left=free.filter(k=>!book(k));
    if(old)return old;
    const pool=left.length?left:free.length?free:keys;
    if(!seen().length&&!q().cursor&&pool.includes('debbie'))return 'debbie';
    return pool[mod(day()+7*(q().cursor||0),pool.length)];
  }
  function line(k){
    const p=friends[k];
    return plan(k)?plan(k).extra?D.circle[k].title:plan(k).follow?D.tables[k].ask:p.title:
      due(k)?p.answers[book(k).i][2]:again(k)?book(k).after.echo:book(k)?detail(k):p.call;
  }
  function invite(k){
    if(!known(k))return;
    return [plan(k)?'Our plans for a day off':due(k)||again(k)?'A few weeks later':book(k)?'Our day together':'An invitation from '+name(k),
      ()=>ask(k),'dayoff',line(k)];
  }
  function entry(id){
    if(!own()||id&&id!==FarmLife.role)return;
    const k=lead()||nominee();
    return [plan(k)?'A day off with '+name(k):book(k)&&!due(k)&&!again(k)?'Number Zero · '+name(k):name(k)+' on the line',
      phone,'dayoff',line(k)];
  }
  function directory(group='',start=0){
    if(!own())return;
    const pending=keys.filter(plan),past=seen(),all=group==='saved'?pending:group==='past'?past:keys.filter(k=>friends[k].group===group);
    if(!group||!all.length){
      page('The little phone',text('Nobody minds if you can’t make it. The bus will still be there when you can.')+
        fine('Calls, visits and later days belong to this story.'),
        [pending.length&&['Days I’ve promised',()=>directory('saved'),'saved',pending.map(name).join(' · ')],
         ...Object.entries(groups).map(([id,[title]])=>[title,()=>directory(id),id,keys.filter(k=>friends[k].group===id).map(name).join(' · ')]),
         past.length&&['Days we’ve had',()=>directory('past'),'past'],
         ['Find the bus',()=>go('yard'),'yard']
        ],{road:true,alt:'Passengers getting on at the end of the line.',draw:A.preview('yard')});
      return;
    }
    const picks=all.slice(start,start+6);
    const title=group==='saved'?'Our plans':group==='past'?'Other days':groups[group][0];
    const sheet=page(title,fine('Pick up a call · '+(start+1)+'–'+(start+picks.length)+' of '+all.length),
      [...picks.map(k=>[name(k)+(plan(k)?' · saved':due(k)||again(k)?' · calling':''),()=>ask(k),'call-'+k,line(k)]),
        start+6<all.length&&['Next six',()=>directory(group,start+6),'more'],
        start>0&&['Back six',()=>directory(group,start-6),'prev'],
        ['Other neighborhoods',()=>directory(),'all']],
      {road:true,alt:picks.map(name).join(', ')});
    const c=paint(sheet,A.riders(picks.map(actor),picks.map(k=>plan(k)?2:due(k)?1:0)));
    press(c,(x,y)=>{
      const i=Math.floor(x*3/A.w)+Math.floor(y*2/A.h)*3;
      if(picks[i])ask(picks[i]);
    });
  }
  function phone(){
    if(!own())return;
    const k=lead(),stop=where(),next=nominee(),pending=keys.filter(id=>id!==k&&plan(id));
    const who=k||next,p=friends[who];
    const now=plan(k),v=now?.extra?D.circle[k]:p;
    const welcome=now?now.extra?v.ask:now.follow?D.tables[who].ask:now.stage==='ready'?p.call:p.play:
      !book(who)||due(who)?line(who):again(who)&&seven.includes(who)?book(who).after.echo:D.tables[who].ask;
    const body=fine(now?'Out with '+name(k)+' · '+v.title:book(who)&&!due(who)&&!again(who)?'A day you had with '+name(who):
      'Would you pick up? · '+groups[p.group][0])+say(who,welcome);
    page('A day off',body,[
      [now?'Carry on with '+name(who):'Hello, '+name(who),()=>ask(who),'answer',v.title],
      now&&pause(k),
      stop==='garden'&&['Who’s up here?',H.picnic.lawn,'lawn'],
      pending.length>0&&['Our other plans',()=>directory('saved'),'saved',pending.map(name).join(' · ')],
      ['Who else is around?',()=>directory(),'contacts','Station Row · Green Line · Five to twelve · Bindery'],
      ['Number Zero',()=>go('yard'),'yard','A bus with a lawn on the roof'],
      ['Up to the lawn',()=>go('garden'),'garden'],
      seen().length&&['The long way home',()=>H.ride.home(),'long-way','Wave to your friends in the evening light'],
      seen().length&&['People I’ve gone out with',()=>directory('past'),'past'],
      !now&&['Some other time',()=>later(who),'later']
    ],{front:true,road:true,alt:'A ticket from '+name(who),draw:A.ticket(who,actor(who),p.where)});
  }
  Object.assign(H,{go,recast,edit,remember,park,pause,resume,later,accept,call,guide,arrive,among,play,table,won,success,
    reply,week,memory,ask,nominee,invite,entry,line,directory,phone});
  H.ride=FarmDayOffWindow(H);
  H.games={...FarmDayOffField(H),...FarmDayOffHands(H),...FarmDayOffSound(H)};
  H.rooms=FarmDayOffRooms(H);
  H.picnic=FarmDayOffPicnic(H);
  const {make,use,meet,locals,place}=FarmDayOffRoad(H);
  FarmLife.register({'day-off':phone,'dayoff-friends':directory,'dayoff-call':ask,'dayoff-roof':H.picnic.lawn});
  return {has,make,locals,meet,use,place,phone,entry,invite,detail,seen};
})();
