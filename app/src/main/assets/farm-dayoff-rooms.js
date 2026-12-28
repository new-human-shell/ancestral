/* The way in and the way out are always available. A later chapter can
   be taken early without changing the day for anyone in the household. */
'use strict';
window.FarmDayOffRooms=H=>{
  const {D,A,lead,where,q,edit,remember,write,plan,book,guide,go,pause,page,say,fine,text,bench,paint,press,notes}=H;
  const {circle,friends,actor,name,seven,stops}=D;
  const roomFor=k=>circle[k];
  const side=k=>book(k)?.i||0;
  const branch=k=>circle[k].branches[side(k)];
  const reveal=k=>friends[k].answers[side(k)][3];
  const partner=k=>book(k)?.guest;
  const state=k=>plan(k)?.extra?plan(k):null;
  const back=k=>['Back to '+name(k),()=>intro(k),'intro'];
  function accept(k){
    if(!book(k))return H.call(k);
    if(state(k))return H.resume(k);
    if(plan(k))return H.guide(k);
    if(!edit(k,{extra:true,stage:'return',start:H.day(),little:null},true))return;
    go('extra');
    FarmGame.note(name(k)+' · '+circle[k].title+'. Come over to the yellow cord or open the phone.',8);
  }
  function doors(){
    const open=seven.filter(book);
    const waiting=seven.filter(k=>!book(k));
    page('The side doors',text('There are rooms behind some of the places we went to. Your friends will show you how to get in.')+
      fine('It’s always all right to ask for another day.'),[
      ...open.map(k=>[name(k),()=>intro(k),'door-'+k,circle[k].title]),
      waiting.length&&['Meet someone on Station Row',()=>H.directory('row'),'others',waiting.map(name).join(' · ')]
    ],{alt:'The side entrance to the hall.',draw:A.preview('hall',open[0]||'erin')});
  }
  function intro(k){
    if(state(k))return H.resume(k);
    if(!book(k))return H.ask(k);
    const b=book(k),p=roomFor(k);
    if(!b.after)return H.week(k);
    page(p.title,text(b.after.line)+say(k,b.after.echo),[
      ['Visit again',()=>H.week(k),'week'],
      ['A look around',()=>beside(k),'beside'],
      ['Back on the lawn',()=>H.picnic.neighbor(k),'lawn'],
      ['Other doors',doors,'doors']
    ],{alt:p.title,draw:A.preview('extra',k)});
  }
  function beside(k){
    const p=roomFor(k),b=book(k);
    if(!b)return H.ask(k);
    page(p.title,text(p.beside)+(b.after?text(b.after.program):''),[
      state(k)&&['Back to the table',()=>show(k),'guide'],
      partner(k)&&['Where’s '+name(partner(k))+'?',()=>guest(k,partner(k)),'guest'],
      !state(k)&&back(k),
      ['Walk around',()=>go('extra'),'walk'],
      ['Other doors',doors,'doors']
    ],{alt:p.title,draw:A.preview('extra',k)});
  }
  function guest(k,j){
    if(!book(k)||!partner(k)||j!==partner(k))return intro(k);
    const p=roomFor(k);
    page('Also here',text(p.guest)+say(k,friends[k].guest[3]),[
      state(k)&&['Give it a go',()=>play(k),'play'],['Later with '+name(j),()=>H.ask(j),'friend'],back(k)
    ],{alt:name(k)+' and '+name(j),draw:A.together(actor(k),actor(j))});
  }
  function show(k){
    const s=state(k),item=branch(k),room=roomFor(k);
    if(!s)return intro(k);
    if(s.stage==='return-answer')return answer(k);
    const b=book(k);
    page(room.title,fine('Two weeks on · '+H.detail(k))+text(reveal(k))+say(k,item.request),[
      [s.little?'Carry on with '+name(k):'Try it together',()=>play(k),'play',item.object],
      ['Take a look around',()=>beside(k),'beside'],
      !!partner(k)&&['A word with '+name(partner(k)),()=>guest(k,partner(k)),'guest'],
      ['Walk into the room',()=>go('extra'),'walk'],pause(k)
    ],{alt:item.object,draw:A.preview('extra',k)});
  }
  function done(k,detail){
    if(!state(k)||!edit(k,{stage:'return-answer',detail,little:null}))return;
    notes([0,5,7,12]);answer(k);
  }
  function answer(k){
    const s=state(k),b=branch(k);
    if(!s)return intro(k);
    page(b.object,(s.detail?fine(s.detail):'')+text(b.settled)+say(k,b.pivot),[
      ...b.options.map(([choice],i)=>[choice,()=>settle(k,i),'outcome'+i]),
      ['Have another go',()=>{if(edit(k,{little:null,stage:'return'}))play(k);},'play'],pause(k)
    ],{alt:b.object,draw:A.preview('extra',k)});
  }
  function settle(k,i){
    const s=state(k),b=branch(k);
    if(!s||s.stage!=='return-answer')return intro(k);
    const [choice,line,echo,program]=b.options[i];
    const after={day:H.day(),choice,i,line,echo,program,detail:s.detail};
    if(!remember(k,{after,heard:false},true))return;
    write({room:k});H.recast();
    H.journal(k+'-side',name(k)+' · '+b.object+'. '+s.detail);
    page(circle[k].title,text(line),[
      ['Another few weeks on',()=>H.picnic.neighbor(k),'next','What happens after you go home'],
      ['Go on sitting here',()=>beside(k),'beside'],
      ['Meet on the upper lawn',()=>go('garden'),'lawn'],
      ['Through the other doors',doors,'doors']
    ],{alt:b.object,draw:A.preview('extra',k)});
  }

  // Tiny self-contained games, with their state copied on a deliberate
  // move. Leaving the room, even in the middle of a turn, costs nothing.
  function begin(k,alt,instruction,initial){
    const saved=state(k)?.little;
    const s=JSON.parse(JSON.stringify(saved||initial));
    const b=branch(k);
    const panel=bench(b.object,alt,say(k,b.request)+fine(instruction),[
      ['A look around',()=>beside(k),'beside'],['Back to '+name(k),()=>show(k),'guide'],pause(k)]);
    let previous=JSON.stringify(s);
    function update(msg,top,lower=[],columns=3,marked=[]){
      const now=JSON.stringify(s);
      if(previous!==now&&state(k)&&edit(k,{little:JSON.parse(now)}))previous=now;
      panel.update(msg,top,lower,columns,marked);
    }
    const finish=(label,detail)=>[label,()=>done(k,detail),'finish'];
    return {s,update,finish,root:panel.root,status:panel.status};
  }
  const context={...H,begin,branch,side,done};
  const games={...FarmDayOffClub(context),...FarmDayOffGarden(context),...FarmDayOffPool(context)};
  function play(k){
    if(!state(k))return intro(k);
    if(state(k).stage==='return-answer')return answer(k);
    games[k][side(k)](k);
  }
  return {accept,guide:show,play,doors,intro,beside,guest};
};
