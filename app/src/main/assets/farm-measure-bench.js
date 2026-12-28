/* Each experiment keeps its own motions, gesture history, and notebook.
   Desk numbers 0–2 are the first discovery and the two town repairs.
   3 is one's own design, 4 a fresh order, 5 a borrowed or filed sheet,
   and 6 the disposable copy behind the wall of good mistakes. */
'use strict';
window.FarmMeasureBench=(()=>{
  const S=FarmMeasureState,H=FarmMeasureHand,M=FarmMeasureMachines,A=FarmMeasureArt,D=FarmMeasureSound;
  const P=FarmMeasurePaper,C=FarmMeasureCast,J=FarmMeasureCases,L=FarmMeasureLab;
  const {page,text,fine,slip,speak,ribbon,status,grid,buttons,put}=H;
  const bank=i=>i<3?FarmMeasureLanes:i===3||i===6?FarmMeasureStrings:FarmMeasureWater;
  const recipe=['Walk both pairs to the lamp.','Land the stripe at the doorstep.','Leave a free edge for each napkin.',
    'Pluck the two pale notes.','Let the two paths touch.','Match the rain in each tray.','Turn each painted arrow.'];
  const tryIt=['Compare footprints','Check the stops','Hang the cloth','Compare the calls',
    'Keep the handoff','Pour the water','Set it turning'];
  const cells=['terrace','wheel','drying rack','harp','lift','tray','belt'];
  function desk(i){
    if(!S.tools[i])return rooms();
    const s=S.read(),t=S.tools[i],learned=s.learn[i],data=P.lesson(i),two=S.complete(s,i);
    page(t.title,ribbon(learned?learned.word:'In the margin',two+' of 2 repairs')+
      (learned?text(data[3]):slip('Author',data[1]))+
      (two===2?slip('The two tickets',t.pair.map(k=>C.name(k)+'   ·   '+s.jobs[k].receipt).join('\n')):''),
      [
        [learned?'Try the first experiment':data[0],()=>begin(i,0),'study',s.sheets[i+'-0']?'A sheet on the desk':'The little machine'],
        learned&&['See the recipe',()=>P.rule(i),'rule'],
        ...t.pair.map((k,p)=>[(s.jobs[k]?'✓ ':'')+C.name(k),()=>J.visit(i,p+1),'job-'+(p+1),J.at(i,p+1).name]),
        ['Design a '+cells[i]+' experiment',()=>L.design(i),'invent'],
        ['Try to break the rule',()=>P.objection(i),'fault',P.challenge(i)[0]],
        ['Look around here',H.walk(t.k),'go'],H.rooms,H.lab,H.guide,H.back
      ],{kind:'bench',i,alt:'The '+cells[i]+' on its bench.'});
  }
  function rooms(){
    const s=S.read();
    page('Seven little workshops',H.date(s)+ribbon(S.known(s)+' instruments',S.lampsOn(s)+' of 7 lamps')+
      text('Choose any workshop. First play with the machine. When it does what you want, keep the idea and take it to town.'),[
        ...S.tools.map(({i,title,lesson})=>[(S.complete(s,i)?'✦ ':'')+title,()=>desk(i),'bench-'+i,
          s.learn[i]?S.tool(s,i)+'   ·   '+S.complete(s,i)+' of 2 jobs':lesson]),
        H.next(s),H.map,H.people,H.lab,H.guide,H.back
      ],{kind:'map',k:H.place(),h:128});
  }
  function sheet(s,i,j,reset=false,id=null){
    const key=i+'-'+j+(j===5?'-'+id:'');
    const custom=j===3?s.boards[i]?.d:j===5?s.papers.find(v=>v.id===id)?.d:null;
    const lot=j===4?L.current(s).seed:0;
    let card=s.sheets[key];
    if(reset||!card||card.lot!==lot){
      const setup=custom||M.layout(i,j===6?P.wrongJob[i]:j,lot);
      card={...M.start(i,setup),j,key,id,lot,undo:[]};
      s.sheets[key]=card;
    }
    return card;
  }
  function objective(card,raw=false){
    const {i,j,d}=card;
    if(raw)return recipe[i];
    if(j===6)return P.challenge(i)[2];
    if(j===1||j===2)return J.at(i,j).task;
    return [
      ()=>d.back?'Meet on stone '+d.g+' from the west. Blue starts at 24 and walks west.':'Reach paving stone '+d.g+' from the same door.',
      ()=>'Calibrate and leave parcels at '+d.marks.map(M.show).join(' · ')+' slats.',
      ()=>'Place '+d.need+' joined tables. Leave '+d.edge+' free edges.',
      ()=>d.open===24?'Play the pale pattern at the written lengths.':'Play the pale pattern. Multiply each length by '+d.open+' ÷ 24 to keep the ratios in a new key.',
      ()=>'Match the lift at beat '+d.t+'. Height = '+M.show(d.a)+' × t² '+M.signed(d.b)+' × t.',
      ()=>'Catch the flow of four minutes in trays. Each covers only one straight slope.',
      ()=>'Match the arrows on the axles. A brass rivet means you can’t change that belt.'
    ][i]();
  }
  function begin(i,j=0,reset=false,id=null){
    const s=S.read(),t=S.tools[i];
    if(!s.on)return FarmMeasure.arrive();
    if(!t)return rooms();
    if((j===1||j===2)&&!s.learn[i])return J.visit(i,j);
    const paper=j===5?s.papers.find(k=>k.id===id):null;
    if(j===5&&!paper)return L.shelf();
    const card=sheet(s,i,j,reset,id),raw=j===0&&!s.learn[i],data=P.lesson(i);
    const deskModel=bank(i),actTitle=paper?.name||[t.lesson,J.at(i,1).name,J.at(i,2).name,
      'My '+cells[i],'Night order   ·   '+t.short,'',P.challenge(i)[0]][j];
    const X={i,j,s,card,raw,q:card.q,d:card.d,v:M.inspect(i,card.d,card.q),
      msg:'',guide:false,quiet:H.quiet(),go,refresh,notice,check};
    const request=objective(card,raw);
    const pic=X.pic={i,kind:'experiment',h:116,alt:request,rate:111,
      custom:(a,s,p,n)=>{X.n=n;deskModel.draw(a,X,n);}};
    const back=j===3?['Change the experiment',()=>L.design(i),'change']:
      j===4?H.night:j===5?['The notebook',()=>L.paper(id),'paper']:j===6?H.wall:H.desk(i);
    const body=status('line')+deskModel.body(i)+status('notice')+grid('keys',2)+
      (raw?slip('Reader',data[2]):fine(request))+
      (j===6?slip('Author',P.challenge(i)[1]):'');
    const root=X.root=page(actTitle,body,[
      ['What am I looking at?',()=>instructions(card),'help'],
      j===3&&['Keep the experiment',()=>L.file(card),'file'],
      j===5&&['Make my own version',()=>L.fork(paper),'copy'],
      back,s.learn[i]&&['My recipe',()=>P.rule(i),'rule'],H.guide,H.back
    ],pic);
    const again=()=>begin(i,j,false,id);
    H.touch(root,(x,y)=>deskModel.tap(X,x,y));
    X.again=again;
    function notice(msg){
      X.msg=msg;
      put(root,'notice',msg?fine(msg):'');
    }
    function go(cmd,n=0,help=false){
      if(!cmd)return;
      const pre=M.copy(card.q);
      X.v=M.move(card,cmd,n);
      if(JSON.stringify(card.q)!==JSON.stringify(pre)){
        card.undo.push(pre);if(card.undo.length>48)card.undo.shift();
      }
      X.last={pre,cmd,n,frame:X.n||0};
      X.objection=P.caught(card,X.v,cmd,help);
      if(j===6&&X.objection)card.found=true;
      X.guide=help;
      const feedback=deskModel.effect(X,cmd,n);
      const ready=X.v.done&&j!==6;
      refresh(card.found?'Try the sentence now.':X.objection?'A useful objection. A slip has gone up on the wall.':
        ready?'That fits. Keep the result below.':feedback||(help?X.v.note:''));
    }
    function undo(){
      if(!card.undo.length)return;
      X.q=card.q=card.undo.pop();card.steps=Math.max(0,card.steps-1);
      X.last=null;X.guide=false;X.objection=false;delete card.found;
      refresh();
    }
    function assist(){
      if(j===6)return showMistake();
      if(X.v.done)return notice('This one works. Keep the result.');
      const a=M.hint(card);
      if(!a)return fail();
      go(a[0],a[1],true);
    }
    function showMistake(){
      const tests=[
        [['walk',0],['walk',1],['walk',0],['walk',1]],
        [['spin',4]],
        [7,6,5,10,15,16].slice(1).map(k=>['place',k]),
        [['length',24],['pluck',0]],
        [['set',3],['launch',0]],
        [['left',0]],
        [['test',0]]
      ];
      X.q=card.q=M.start(i,card.d).q;card.undo=[];card.steps=0;delete card.found;
      for(const [cmd,n] of tests[i])go(cmd,n??0);
    }
    function fail(){
      page('It might be the request',text(request)+slip('Reader',M.why(i,card.d))+
        fine('A construction with no solution can be kept as a question. Try changing just one part.'),[
          j===3&&['Keep the question',()=>L.file(card),'file'],
          j===5&&['Make my own version',()=>L.fork(paper),'copy'],
          ['Look again',again,'again'],back,H.guide,H.back
        ],{kind:'note',i});
    }
    function check(){
      if(j===6){
        if(card.found)return P.objection(i);
        return notice(P.challenge(i)[2]);
      }
      if(!X.v.done){
        if((j===3||j===5)&&!M.solve(i,card.d))return fail();
        return notice(X.v.note);
      }
      const old=s.records.find(v=>v.key===card.key);
      if(!old){
        s.records.unshift({key:card.key,i,j,time:s.clock,answer:X.v.answer});
        if(s.records.length>32)s.records.pop();
      }
      S.write(s);D.call(i);
      if(j===0)return s.learn[i]?P.rule(i):P.sign(i);
      if(j===1||j===2)return J.finish(card,X.v);
      return L.result(card,X.v);
    }
    function refresh(msg=''){
      X.v=M.inspect(i,card.d,card.q);
      deskModel.controls(X);
      const done=j===6?card.found:X.v.done;
      buttons(root,'keys',[
        [j===6?'Try the sentence':done?'Keep the result':tryIt[i],check,'try',done?'It fits':''],
        [j===6?'Show one way':'Help with one move',assist,'hint'],
        ['Undo',undo,'undo','',null,!card.undo.length],
        ['Begin again',()=>begin(i,j,true,id),'reset']
      ]);
      notice(msg);S.write(s);root.redraw();
    }
    refresh();
  }
  const notes=[
    'Red and Blue leave the door one footprint at a time. Tap a path or use the two walk buttons. Back up to pick up a footprint. A short heel changes every step by one stone.',
    'Try a turn on chalk. Each white spoke can touch down between visits from the striped one. Change the reading for a whole turn to match the chalk mark. Roll forward or back. Leave one parcel at every house in order.',
    'Tap a plank space. Tap it again to pack the table away. Use the little frame and the Put or lift button if you prefer. The brass table stays where it is. Touching at a corner leaves two separate groups.',
    'Move the nail left or right or tap the string. A short string gives a high note. The pale combs show the original tune. Shorten all its lengths by the same factor when the first note changes. You can read all the notes with the sound off.',
    'Time goes to the right. Height goes up the page. Try shorter intervals on both sides of the handoff. Change the speed of the straight blue shelf until the two slopes match at the bell. Then hand over the sheet.',
    'Each little roof on the graph is a straight segment of the flow over time. Tap the blue graph to place a tray or choose the next one. Use Half to divide a minute at a bend. Set each height at the middle of a straight slope.',
    'Follow the line from the top, which always turns clockwise. Tap a belt or choose its brass letter. A little diagonal cross reverses the next wheel. Match all the arrows and get the first direction back at the end.'
  ];
  function instructions(card){
    const {i,j,id}=card,data=P.lesson(i);
    page(data[0],slip('Author',data[1])+slip('At this desk',notes[i])+slip('On this sheet',objective(card))+
      fine('Every move stays at this desk. Try another desk, take a walk, or have someone show you one move.'),[
        ['To the sheet',()=>begin(i,j,false,id),'sheet'],FarmMeasureLantern.slot(i),
        H.sound(()=>instructions(card)),H.tools,H.guide,H.back
      ],{kind:'bench',i});
  }
  FarmLife.register({'measure-rooms':rooms,'measure-bench':i=>desk(+i)});
  return {bank,recipe,tryIt,cells,desk,rooms,sheet,objective,begin};
})();
