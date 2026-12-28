/* A fictional tabletop experiment. A frame records the boat’s position and
   which of two windows are open. Nothing about a real class is simulated. */
'use strict';
window.FarmSeminar=(()=>{
  const {get,set,event,open,show,scene,say,text,fine,canvas,animate}=FarmPage;
  const moorings=['the pier','the lighthouse','the cove'];
  const windows=['blue','gold'];
  const strips=[
    {title:'Two windows',by:'Leda · a paper model',who:0,frames:[[0,3],[1,2],[2,2]],
      lead:'Two children in a model town. One lives behind the blue shutters. The other lives behind the gold ones. When the shutters close, the sea goes quiet.',
      note:'The blue shutters were closed when the boat left. I can move it all the way across the ocean without moving it an inch in somebody else’s head.'},
    {title:'The return trip',by:'John · the same paper, turned over',who:1,frames:[[0,1],[2,3],[1,1],[0,2],[2,0]],
      lead:'John has put a second handle on the back of the model. Now either child can open a window without the other one knowing.',
      note:'I lost track of the boat. I did remember the last place we’d seen it together. That’s a different question.'},
    {title:'The afternoon nap',by:'Mei · the kitchen table',who:0,frames:[[2,2],[0,0],[2,2],[1,2]],
      lead:'Mei puts a piece of tape across one of the handles. She wants to see what happens if I have to make a prediction anyway.',
      note:'Mei peels the tape off. “You gave her three places to choose from. Where’s the button for I was asleep?”'},
    {title:'When both of us were there',by:'Ramya · pencil on the box',who:2,frames:[[1,3],[0,1],[1,2],[2,3],[0,2],[1,1]],
      lead:'Ramya cuts a tiny telephone out of red paper. She puts it in the blue house. Someone in the gold house calls to ask, “Remember when we saw that boat?”',
      note:'A bit of red thread runs between the houses. We could have done the whole experiment with two people and one telephone.'}
  ];
  const saved=()=>get('reels',[]);
  const garden=()=>FarmElsewhere.ui.get('gardenVisits',[]);
  const back=['‹ The projector case',home,'case'];
  const which=i=>i===2?'the two children together':'the child at the '+windows[i]+' window';
  const seen=(mask,who)=>who===2?mask===3:!!(mask&(1<<who));
  function last(strip){
    for(let i=strip.frames.length-1;i>=0;i--)if(seen(strip.frames[i][1],strip.who))return i;
    return -1;
  }
  function label([place,mask]){
    return 'The boat is at '+moorings[place]+'. '+['Both windows are shut.','Only blue is open.','Only gold is open.','Both windows are open.'][mask];
  }
  function home(){
    const older=FarmYears.future(),reels=saved(),done=get('reelsDone',[]);
    const front=older?'There’s a child’s fingerprint in the glue where the two walls meet. I put my finger over it.':
      'In the case with the projector there’s a whole little harbor. A question in my handwriting. How do you find out what somebody else has seen?';
    const root=show('The projector case',canvas(160,78,'Two shuttered windows overlooking a paper harbor')+
      fine('Santa Barbara · an imagined seminar with Leda and John')+text(front)+
      (garden().length?fine('The '+garden().at(-1).kind+' has left a little color on the page opposite.'):''),
      [...strips.map((s,i)=>[s.title+(done.includes(i)?'  ✓':''),()=>watch(s), 'strip'+i,s.by]),
       ...reels.map((s,i)=>[s.title,()=>watch(s),'own'+i,s.by]),
       ['Make a film for someone else',()=>edit([],[0,3]),'make','On this phone · or for another year'],
       done.length===strips.length&&['Look underneath the model',under,'under'],
       ['The path by the ocean','garden','garden'],
       FarmLife.household&&!older&&['Back to People','people','people'],['Put the lid back on',closeModal]]);
    animate(root,(p,n)=>paint(p,[0,3],n,-1,0),150);
  }
  function watch(strip,i=0,view=-1){
    const frame=strip.frames[i],end=i===strip.frames.length-1;
    const visible=view<0||seen(frame[1],view);
    const line=visible?label(frame):'The shutters hide the harbor.';
    const n=i+1;
    const root=show(strip.title,canvas(160,78,line)+
      fine('Frame '+n+' / '+strip.frames.length+' · '+(view===-1?'From above':'Through '+(view===2?'both windows':windows[view]+' shutters')))+
      (i===0?text(strip.lead||'A film someone saved for you. Watch '+which(strip.who)+'.'):'')+text(line)+fine('Remember the last thing '+which(strip.who)+' saw.'),[
      end?['Make a guess',()=>guess(strip),'guess']:['Next slide',()=>watch(strip,i+1,view),'next'],
      i>0&&['Previous slide',()=>watch(strip,i-1,view),'prev'],
      [view<0?'See only what '+which(strip.who)+' saw':'Look from above',()=>watch(strip,i,view<0?strip.who:-1),'view'],
      !i&&['Which window am I watching?',()=>scene('The question','Where did '+which(strip.who)+' last see the boat?',[
        ['Start the projector',()=>watch(strip,0,view),'start'],back]),'rule'],
      back]);
    const prior=i&&visible&&(view<0||seen(strip.frames[i-1][1],view))?strip.frames[i-1][0]:frame[0];
    animate(root,(p,n)=>paint(p,frame,n,view,prior),85);
  }
  function guess(strip){
    scene('After the lights go up','Where did '+which(strip.who)+' last see the boat?',[
      ...['At the pier','At the lighthouse','At the cove','There was no such moment'].map((x,i)=>[x,()=>answer(strip,i),'pick'+i]),
      ['Run it again',()=>watch(strip),'replay'],back]);
  }
  function answer(strip,guess){
    const frame=last(strip),place=frame<0?3:strip.frames[frame][0],correct=guess===place;
    const index=strips.indexOf(strip);
    if(correct&&index>=0){
      set('reelsDone',[...new Set([...get('reelsDone',[]),index])]);
      event('shutters'+index,strip.note);
    }
    const explain=frame<0?(strip.who===2?'The shutters never opened together.':'That window never opened.'):'Frame '+(frame+1)+' was the last time. The boat was at '+moorings[place]+'.';
    const after=correct?(strip.note||'Someone moved the boat on another table. You watched it from here.'):'Try the view through the shutters. You can wind the film back one slide at a time.';
    scene(correct?'Lights up':'Look again',[explain,after],[
      correct&&index>=0&&index<strips.length-1&&['Next film',()=>watch(strips[index+1]),'another'],
      correct&&get('reelsDone',[]).length===strips.length&&['Look underneath the model',under,'under'],
      ['See the film through the windows',()=>watch(strip,0,strip.who),'witness'],back]);
  }
  function under(){
    const adult=FarmYears.future();
    event('model-bottom','We found the third window.');
    const root=show('One more window',canvas(160,78,'The light from the projector falls on the wall behind the two houses')+
      text(adult?'I can fit my eye to the little hole now if I get down on my knees. It faces out the back of the model.':'There’s a hole at the back of the model. It’s at exactly the height of a three-year-old at the kitchen table.')+
      (adult?text('Oh. I remember this game. I had to wait for the first person to come around the side, and then I’d say BOO.'):
        say('luna','I can see you!')+text('She’s been watching the three of us take turns looking at the boat.')),
      [adult&&['Hear my little voice again','recording','voice'],[adult?'Make a film of my own':'Make her a film',()=>edit([],[2,3]),'make'],['Walk down to the garden','garden','garden'],back]);
    animate(root,({rect:r,ellipse:e,poly:f},n)=>{
      r(0,0,160,78,'#251c38');e(80,39,61,34,'#503855');e(80,39,58,32,'#d89c70');
      for(let j=0;j<7;j++)r(35+j*14,24,1,37,'#ac7163');
      f([[34,46],[95,16],[95,65]],'#ffdf8b');r(30,39,13,11,'#543951');
      for(const x of [33,42]){e(x,35,5,5,'#342c4a');e(x,35,3,3,'#9d7676');e(x+Math.round(2*Math.cos(n*.2)),35+Math.round(2*Math.sin(n*.2)),1,1,'#ffea9b');}
      for(const [x,y,h] of [[59,45,9],[73,48,12],[88,47,8],[107,50,10]]){
        const o='#49334b';e(x,y-h,5,h,o);r(x-6,y,14,10,o);r(x+6,y-3,7,3,o);
      }
      e(80,68,40,5,'#533650');r(25,56,110,6,'#50344c');r(30,55,100,2,'#f9c67e');
      for(let i=0;i<11;i++)r(45+(i*29+n/5)%45,37+Math.sin(n*.08+i)*6,1,1,'#ffffdd');
    },140);
  }
  // Draw one to eight frames, then pass the phone. The sequence, not a
  // rendered image or a person's answer, is what stays in the projector case.
  function edit(frames,current){
    const [place,mask]=current;
    const move=p=>edit(frames,[p,mask]);
    const root=show('Make a film',canvas(160,78,label(current))+fine('Slide '+(frames.length+1)+' / 8 · '+label(current))+
      '<div class="life-line" data-row="boat"></div><div class="life-line" style="margin-top:6px" data-row="shutters"></div>',[
      ['Keep this slide',()=>frames.length===7?finish([...frames,current]):edit([...frames,current],current),'keep'],
      frames.length>0&&['Finish with this slide',()=>finish([...frames,current]),'finish'],
      frames.length>0&&['Undo one slide',()=>edit(frames.slice(0,-1),frames.at(-1)),'undo'],back]);
    FarmPage.actions(['Pier','Light','Cove'].map((t,i)=>[(i===place?'• ':'')+t,()=>move(i),'place'+i]),root.querySelector('[data-row="boat"]'));
    FarmPage.actions(windows.map((t,i)=>[(mask&(1<<i)?'Shut ':'Open ')+t,()=>edit(frames,[place,mask^(1<<i)]),'shutter'+i]),root.querySelector('[data-row="shutters"]'));
    animate(root,(p,n)=>paint(p,current,n,-1,place),120);
  }
  function finish(frames){
    const root=show('Writing on the box',text('Whose view will the next person have to remember?')+
      '<input type="text" aria-label="Film title" maxlength="55" placeholder="Give the film a name">'+fine(frames.length+' slides · local to this game'),[
      ...['Blue','Gold','Both together'].map((s,i)=>[s,()=>{
        const title=root.querySelector('input').value.trim()||'The boat · '+(saved().length+1);
        const roll={title,who:i,frames,lead:'Someone cut each of these pictures out by hand. Watch '+which(i)+'.',
          by:(FarmYears.future()?'Luna':FarmLife.names[FarmLife.role]||'Visitor')+' · Luna at '+FarmYears.age(),
          note:'One person moved the boat. Someone else got to see it move.'};
        const keep=()=>{if(!FarmLife.merge({reels:[...saved(),roll]}))return;
          event('made-a-reel','Another film in the projector case.');
          scene('Ready to show',title,[['Pass the phone and play',()=>watch(roll),'pass'],back]);};
        if(saved().length>=12)return scene('The case is full','There’s room for twelve films. You can still play this one.',[
          ['Play it once',()=>watch(roll),'pass'],['Replace the oldest film · '+saved()[0].title,()=>{
            if(FarmLife.merge({reels:[...saved().slice(1),roll]}))watch(roll);
          },'replace'],back]);
        keep();
      },'ask'+i]),
      ['Trim the last slide',()=>edit(frames.slice(0,-1),frames.at(-1)),'trim'],back]);
  }
  function paint({rect:r,ellipse:e,poly:f},[place,mask],n,view,prior){
    const pine='#244958',ink='#3a2b46',milk='#ffe9b2',night=FarmDay.time().night;
    const sea=night?'#254364':'#488e9f',sky=night?'#383959':'#ffb27e';
    r(0,0,160,78,sky);r(0,16,160,18,night?'#705377':'#ffc58c');
    e(51,18,9,9,night?'#fff2d5':'#ffe59d');
    for(let j=0;j<11;j++)r(31+(j*31)%96,(j*11)%16,1,1,'#ffedd1');
    for(let j=0;j<6;j++)f([[20+j*21,30],[32+j*21,16+j%3*3],[53+j*21,32]],j%2?'#977083':'#725879');
    r(0,29,160,49,sea);
    for(let j=0;j<36;j++)r(30+(j*27+n*.3)%95,31+(j*11)%42,3+j%5,1,j%5?night?'#426689':'#77b6b3':milk);
    r(26,34,29,3,ink);for(const x of [30,38,50])r(x,37,2,6,'#674f52');
    r(29,33,26,1,'#e7a654');r(36,28,2,6,ink);r(36,27,2,2,milk);
    e(80,36,14,3,pine);f([[74,34],[77,17],[83,17],[86,34]],milk);
    r(76,22,9,4,'#bc4c3f');r(75,14,10,4,ink);r(77,15,6,2,'#ffed7a');
    r(78,30,4,5,ink);f([[73,14],[80,8],[87,14]],'#be5046');
    e(125,32,19,12,pine);e(126,37,14,7,'#efbf78');e(117,40,13,6,sea);
    for(let j=0;j<3;j++)f([[108+j*7,32],[113+j*7,19-j*3],[118+j*7,32]],'#347061');
    const x=43+37*(prior+(place-prior)*Math.min(1,n/6)),y=54+Math.round(Math.sin(n*.33));
    e(x,y+3,12,1,'#24445c');r(x-10,y-1,21,2,milk);r(x-8,y+1,17,2,'#a73d3b');
    r(x,y-16,1,16,ink);f([[x-1,y-16],[x-1,y-3],[x-10,y-3]],'#fff2ce');
    f([[x+2,y-13],[x+2,y-3],[x+10,y-3]],'#ed6042');
    if(view>=0&&!seen(mask,view)){
      r(23,0,114,78,ink);
      for(let y=0;y<78;y+=6)r(23,y,114,5,'#674452');
      r(78,0,4,78,ink);
    }
    for(const i of [0,1]){
      const x=i?133:0,c=i?'#ce7a38':'#46699a',light=i?'#ffce54':'#8dc7e0';
      r(x,0,27,78,ink);r(x+1,1,25,76,c);r(x+3,6,21,60,ink);
      if(mask&(1<<i)){
        r(x+5,8,17,56,'#403751');r(x+8,11,11,51,'#322b49');
        e(x+13,39,7,5,milk);e(x+13,39,4,4,pine);e(x+13,39,2,3,ink);r(x+14,37,1,1,'#fff');
      }else for(let y=8;y<64;y+=6){r(x+5,y,17,5,c);r(x+5,y,17,1,light);}
      r(x+2,66,23,2,light);
    }
  }
  FarmLife.register({seminar:home});
})();
