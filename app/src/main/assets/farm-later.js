/* An imagined evening and four of the hours that made it possible.
   The bound copy and the copy downstairs are independent of later edits.
   The only envelopes here are in this player's own FarmLife save. */
'use strict';
window.FarmLater=(()=>{
  const {get,set,event,today,open,show,say,text,fine,actions,animate,canvas}=FarmPage;
  const art=FarmLaterArt;
  const family=()=>FarmLife.household&&!FarmLife.visiting;
  const age=()=>FarmYears.age(),play=notes=>FarmDevices.sound(notes);
  const state=()=>get('fourLights',{});
  const save=changes=>set('fourLights',{...state(),...changes});
  const faces=()=>state().faces||{};
  const ready=()=>Object.keys(faces()).length===4;
  const indices=[0,1,2,3];
  const ages=[3,5,8,15,28];
  const names=['Mei','Ramya','Jason','Luna'];
  const stamps=['Note','Book','Square','Cat'];
  const chapter=['The other voice','The last word','Things that go around','Half a song','Four lights'];
  const footprints=[
    [55,66,'Kitchen · by the kettle'],
    [343,71,'Bedroom · on the right nightstand'],
    [265,272,'Library · the left edge of the shelves'],
    [163,175,'In the hall · beside the telephone'],
    [156,295,'Front hall · the yellow light']
  ];
  const here=()=>ages.indexOf(age());
  const present=['Return to the present',()=>FarmDay.present(),'later-present'];
  const back=['Four lights',()=>desk(),'later-back'];
  const blank='<div data-later-copy></div>',hands='<div class="later-hands"></div>',tabs='<div class="later-folds"></div>';
  const picture=alt=>canvas(164,86,alt);
  const post=body=>'<div class="later-post">'+body+'</div>';
  const pair=(left,right)=>'<div class="later-pair">'+text(left)+text(right)+'</div>';
  function buttons(root,cls,rows,pressed=-1){
    const group=root.querySelector(cls);
    group.replaceChildren();actions(rows,group);
    if(pressed>=0)for(const [i,btn] of [...group.children].entries())btn.setAttribute('aria-pressed',String(i===pressed));
  }
  const copy=(root,body)=>root.querySelector('[data-later-copy]').innerHTML=body;
  function page(title,html,list=[],home=true){
    if(!family())return;
    return show(title,html,[...list,home&&back,present],'later');
  }
  function touch(el,fn){
    el.onclick=ev=>{
      const b=el.getBoundingClientRect();
      fn(Math.floor(164*(ev.clientX-b.left)/b.width),Math.floor(86*(ev.clientY-b.top)/b.height));
    };
  }
  function lampLocation(index){return footprints[index].slice(0,2);}
  const hasReply=()=>state().sent||get('fourLetters',[]).some(l=>l.answer);
  function targets(){
    const i=here(),rows=[['lamp',...lampLocation(i),chapter[i]]];
    if(i===0&&hasReply())rows.push(['reply',40,278,'Something under the workbench']);
    return rows;
  }
  function prepare({area,map}){
    window.FarmEscondido?.labels?.(area,map);
    if(!family())return;
    if(area==='town'&&age()===28)map.targets.push({id:'four-arcade',kind:'look',label:'The station arcade',x:309,y:151,hitbox:{x:295,y:120,w:28,h:24}});
    if(area!=='rabbit')return;
    for(const [id,x,y,label] of targets()){
      map.targets.push({id:'four-'+id,kind:'look',x,y,label,hitbox:{x:x-10,y:y-28,w:21,h:24}});
    }
  }
  function paint({area,p,clock,sprites}){
    window.FarmEscondido?.showTags?.(area,p,clock,sprites);
    if(family()&&area==='town'&&age()===28)sprites.push({y:145,draw:()=>art.sign(p,Math.floor(clock*6),309,144)});
    if(family()&&['rabbit','upstairs'].includes(area)){
      const letters=get('letters',[]);
      if(letters.length)for(const [loc,x,y] of area==='rabbit'?[['book',294,251],['fridge',25,54]]:[['shelf',114,58],['car',784,91]]){
        const seal=folds().find(q=>!q.opened&&letters[q.index-1]?.location===loc&&letters[q.index-1].to<=age());
        if(seal)sprites.push({y,draw:()=>art.mailSlot(p,Math.floor(clock*7),x,y,seal.stamp)});
      }
    }
    if(!family()||area!=='rabbit')return;
    const i=here(),n=Math.floor(clock*8);
    for(const [id,x,y] of targets())sprites.push({y:y-3,draw:()=>{
      if(id==='lamp')art.lamp(p,n,x,y-8,i%4,i===4||!(i in faces())||n%30>=5);
      else art.mailSlot(p,n,x,y-9,state().sent?.order[0]??3);
    }});
  }
  function look(t){
    if(!family())return false;
    if(t.id==='four-arcade'){arcade();return true;}
    if(t.id==='four-lamp'){here()===4?desk():intro(here());return true;}
    if(t.id==='four-reply'&&age()===3&&hasReply()){underneath();return true;}
    return false;
  }
  function entry(){
    if(!family())return;
    if(age()===3&&hasReply()&&!state().openedDownstairs)return ['Something under the workbench',()=>underneath(),'four-lights','A page of tomorrow'];
    return ['Four lights',()=>desk(),'four-lights',age()===28?'My book for the night train':'Four people awake in the same house'];
  }
  function relic(id){
    if(!family())return;
    if(id==='car'&&get('casebook',[]).length)return ['Officer Lulu’s reports','little-cases','cases'];
    if(['library','ideas','baby-monitor','toy'].includes(id))return entry();
  }
  function ask(key){
    const i=['mei','ramya','jason'].indexOf(key);
    if(!family()||i<0)return;
    return [faces()[i]?'Ask about “'+chapter[i]+'”':'When did you get time to yourself?',()=>faces()[i]?interview(i):fromAge(i),'ask-light'];
  }
  function locate(n,id='lamp'){
    // Use the same public year controls and return path as the clock.
    if(n!==age())return FarmVoid.ticket(n,()=>locate(n,id));
    if(n===3)FarmDay.present();
    if(modal.open)closeModal();
    if(FarmGame.inspect().area!=='rabbit')FarmGame.goHome();
    const target=FarmGame.inspect().targets.find(t=>t.kind==='look'&&t.id==='four-'+id);
    if(!target){
      if(id==='reply')return underneath();
      return n===28?desk():intro(ages.indexOf(n));
    }
    FarmGame.note(id==='reply'?'By the workbench, under the rug.':footprints[ages.indexOf(n)][2],5);
    FarmGame.walkTo(target);
  }
  function fromAge(i){
    const q=faces()[i];
    const root=page(chapter[i],picture(footprints[i][2])+fine('Luna at '+ages[i]+' · '+footprints[i][2])+
      text([
        'In the drawer under the spoons there was a red cassette. I assumed it was the one I was on.',
        'The second light was the little blinking light on Ramya’s computer. Even in the dark she could type as fast as people talk.',
        'Dad used to write a sentence on a piece of paper and then cut off the rest. He said you could think better if nothing underneath was waiting to be written.',
        'That was my light. I stuck a towel under the door so nobody could tell I was still awake.'
      ][i]),[
      ['Walk to that light at '+ages[i],()=>locate(ages[i]),'walk'],
      ['Open the page here',()=>intro(i),'open'],
      q&&['What I kept',()=>interview(i),'memory']]);
    animate(root,(p,n,d)=>art.scene(p,n,d,i));
  }
  function desk(){
    if(!family())return;
    const s=state(),f=faces(),lights=indices.map(i=>!!f[i]),count=lights.filter(Boolean).length;
    const atHome=age()===28;
    const root=page('Four lights',picture('Four windows in a rainy street. Touch a window to revisit its hour.')+
      fine('One possible visit · Luna at twenty-eight')+
      text(atHome?(s.openedDownstairs?'A small thumbprint of yellow paint. I know whose it is.':
        s.views?.length?'For the back of my book I drew our house. I’d forgotten how many people used to be awake at night in there.':
        'On the way home I took the slow train. Tomorrow a friend and I are trading little books. You fold one sheet like an accordion. No words on the front, anything you like on the back.'):
        'Luna has an hour to herself before she comes home. The train takes its time.' )+
      (count?fine(count+' / 4 pages · Tap a window or choose a light.'):''),
      [
        !atHome&&['Walk as Luna at twenty-eight',()=>locate(28),'future'],
        [s.views?.length?'Ride the train again':'A seat by the window',()=>ride(),'ride',s.views?.length?'My side of the book · '+s.views.length+' pictures':'Luna’s side of the book'],
        atHome&&['One free hour',arcade,'arcade','A game with a friend under the station clock'],
        ready()&&s.views?.length&&['Fold a book',()=>bind(),'fold'],
        s.edition&&['Open my finished copy',()=>showBook(s.edition),'edition'],
        s.sent&&['Find the other copy at three',()=>locate(3,'reply'),'downstairs'],
        ...indices.map(i=>[(lights[i]?'★  ':'')+chapter[i],()=>fromAge(i),'side'+i,names[i]+' · '+footprints[i][2]]),
        ['An envelope in the house','capsule','letters'],
        ['The pencil marks','years','years']
      ],false);
    const c=animate(root,(p,n,d)=>art.windows(p,n,d,lights),115);
    touch(c,(x,y)=>{const i=Math.floor((x-18)/32);if(i>=0&&i<4&&y>=28&&y<70)fromAge(i);});
  }

  // Luna's book has two sides. The first is an evening she had to herself.
  const places=['The bakery','The last swimmer','The laundry','The concert hall'];
  const lenses=['The sound','The light','Who’s still there?'];
  const observations=[
    ['The baker taps each tray on the counter twice. In my head I get to do it on the table at the same time.',
      'When he opens the oven door, a yellow rectangle gets out and crosses the street in front of the train.',
      'The baker doesn’t eat a roll. He cuts one in half and waits. A woman comes running in with two coffees.'],
    ['At the turn there’s a second while all the splashing stops and you have to imagine somebody’s feet pushing off.',
      'A blue ceiling with a person swimming across it upside down. I turn my head over to get a better look.',
      'A woman is doing a very slow backstroke down the middle. She has the whole place to herself. I think I’d use all the lanes.'],
    ['The dryer counts to seven with a button. Every eighth time the button lands on something soft.',
      'One red sock goes round a white circle. When I blink it’s the white circle going round the blue afterimage of the sock.',
      'A man is reading with his back against the warmest machine. I’ve been choosing my seats all wrong.'],
    ['The last note takes a while to get out of that room. The train takes it the rest of the way.',
      'The lights go off one by one in the order an invisible person would have to walk to turn them off.',
      'A cat is sitting in the empty concert hall. It has moved down from the balcony to the most expensive seat.']
  ];
  function ride(){
    let station=0,x=0,lens=0,flash=0,selected=[...(state().views||[])],caption;
    const root=page('The slow train',picture('Four stops. Choose a view and hold it for the book.')+
      '<div class="later-hands"></div>'+blank+'<div class="later-lens"></div><div class="later-keep"></div>',[]);
    function move(delta){
      station=(station+delta+4)%4;caption=null;
      if(station===0&&x>200)x-=320;
      if(station===3&&x<80)x+=320;
      render();
    }
    function take(i){
      const view={station,lens:i};
      selected=[...selected.filter(a=>a.station!==station),view].slice(-3);
      save({views:selected});caption=observations[station][i];flash=2;
      play([[0,0,5],[4,8,7],[4,2,0],[11,7,4]][station]);render();
    }
    function render(){
      buttons(root,'.later-hands',[['‹ One stop',()=>move(-1),'left'],['One stop ›',()=>move(1),'right']]);
      copy(root,fine(places[station]+' · '+(station+1)+' / 4')+text(caption||'What will I take with me? Choose what to notice. The last three stops go on the page.'));
      buttons(root,'.later-lens',lenses.map((label,i)=>[label,()=>take(i),'view'+i]),selected.find(a=>a.station===station)?.lens??-1);
      buttons(root,'.later-keep',[selected.length&&['Put it on paper · '+selected.length+' / 3',()=>contactSheet(selected),'keep']]);
    }
    render();
    const c=animate(root,(p,n,d)=>{
      const dx=station*80-x;x+=Math.sign(dx)*Math.min(10,Math.abs(dx));
      art.street(p,n,d,x,selected.map(a=>a.station),flash>0);
      if(flash>0)flash--;
    },75);
    touch(c,(u,v)=>u<40?move(-1):u>124?move(1):take(lens++%3));
  }
  function contactSheet(views){
    event('slow-train','Luna brought back a piece of an evening she had to herself.');
    const friend=get('littleClass',{}).Miko?.friend?'Miko':'my friend';
    const root=page('The outside of the book',picture('The stops in Luna’s own order')+
      post(views.map(v=>fine(places[v.station])+text(observations[v.station][v.lens])).join(''))+
      text('I said to '+friend+', “This is what I was doing on the train.” A reply comes in before I’ve got to my stop. “Do the way BACK.”'),[
      ['The lights at home',()=>age()===28?desk():locate(28),'home'],
      ['Take another look',ride,'again'],age()===28&&['Stop at the station arcade',arcade,'arcade']],false);
    animate(root,(p,n,d)=>art.street(p,n,d,views[Math.floor(n/35)%views.length].station*80,views.map(v=>v.station)),100);
  }
  const introLines=[
    'Somewhere on the tape there’s a clatter of spoons. Then there are two Meis. One is singing. The other interrupts her in the middle of a note to get the kettle off.',
    'Ramya has left two little windows open side by side. She’s built herself a way to read two versions of the same story without having to say which one is right.',
    'There’s a stack of little paper corners in a book. Under them, in the margin, “I managed to explain it so well that nobody got a chance to think.”',
    'I remember this notebook. There are things in here I didn’t want other people reading. Fifteen-year-old me didn’t know yet that one of the other people would be me.'
  ];
  const tasks=['Fit the two voices together','Line up the two copies','Build it out of corners','Play the cover'];
  function intro(i){
    const trace=[
      get('waterTune')?'I know those four notes. We played them on water glasses.':null,
      get('bunnyCount')?'A little rabbit is holding the mouse pointer in both paws.':null,
      get('firstCopy')?'It’s tucked inside the very first copy he got in the mail.':null,
      get('theater')?'The stars on the cover are cut out of the same paper as my theater.':null
    ][i];
    const root=page(chapter[i],picture('A late lamp by the '+['cassette','computer','pile of pages','closed notebook'][i])+
      fine('Luna remembers · '+ages[i])+text(introLines[i])+(trace?fine(trace):''),[
      [tasks[i],()=>[duet,compare,corners,cover][i](),'play'],
      i===3&&['Leave the notebook shut',()=>takePage(3,0,{notes:[2,0,1,2],closed:true}),'private'],
      faces()[i]&&['The page I kept',()=>interview(i),'memory']
    ]);
    animate(root,(p,n,d)=>art.scene(p,n,d,i));
  }
  // Tape one never moves. The second strip wraps round to the beginning.
  // Every answer is both audible and marked on the two printed tracks.
  const arrangements=[
    {melody:[4,7,0,0,5,0,4,0],answer:[0,0,3,6,0,3,0,6],offset:2},
    {melody:[0,6,0,3,6,7,0,0],answer:[3,0,5,0,0,0,2,1],offset:5}
  ];
  function duet(round=0){
    const q=arrangements[round];
    let shift=q.offset,beat=-1;
    const root=page('Side B',picture('Two strips of eight beats. A gold dot marks each clear beat.')+hands+blank+'<div class="later-move"></div>');
    const lower=()=>q.answer.map((_,i)=>q.answer[(i+8-shift)%8]);
    function move(amount){shift=(shift+amount+8)%8;beat=-1;refresh();}
    function listen(){
      const track=lower();play(q.melody.map((note,i)=>note||track[i]-5));beat=0;
    }
    function refresh(){
      const misses=lower().filter((v,i)=>v&&q.melody[i]).length;
      buttons(root,'.later-hands',[['‹ Slide back',()=>move(-1),'left'],['Slide ahead ›',()=>move(1),'right']]);
      copy(root,fine('Take '+(round+1)+' / 2 · '+(8-2*misses)+' clear beats out of eight')+
        text(misses?'Slide the green strip. Fill every pause in the top voice. A red dash means they sing over one another.':
          round?'I can hear her laugh and then rewind the tape to sing it again.':'When she runs out of breath the other Mei is right there.'));
      buttons(root,'.later-move',[['Listen',listen,'listen'],!misses&&[round?'Find the date on the tape':'The other take',()=>round?after(0,{notes:q.melody.map((v,i)=>v||lower()[i]-5)}):duet(1),'next']]);
    }
    refresh();
    const c=animate(root,(p,n,d)=>{
      art.bars(p,n,d,q.melody,lower(),beat<0?-1:Math.floor(beat/2));
      if(beat>=0&&++beat>=16)beat=-1;
    },90);
    touch(c,x=>move(x<82?-1:1));
  }

  // Each row keeps the full text of both sources. The disagreement isn't
  // lost when the two scraps are in the same order.
  const tale=[
    ['At night a woman heard tapping at the gate.','At midnight a woman heard a knock.'],
    ['There was a fox, wet to the ears.','There was a fox, wet to the whiskers.'],
    ['“May I come in?” he said.','“May I come in?” she said.'],
    ['She opened the gate.','He opened the gate.']
  ];
  function compare(){
    const a=[2,0,3,1];
    let first=-1,current=0;
    const root=page('Two copies',picture('Pair the symbols in both margins. Choose two rows on the right to swap them.')+tabs+blank+
      '<div class="later-move"></div>');
    function choose(i){
      current=i;
      if(first<0)first=i;
      else{[a[first],a[i]]=[a[i],a[first]];first=-1;}
      update();
    }
    function update(){
      const ok=a.every((v,i)=>v===i);
      buttons(root,'.later-folds',a.map((_,i)=>['Row '+(i+1),()=>choose(i),'row'+i]),first);
      copy(root,fine(ok?'A little green thread joins each pair.':first<0?'Swap two right-hand rows. Match the seals in the margin.':'Which row will trade places with row '+(first+1)+'?')+
        pair(tale[current][0],tale[a[current]][1]));
      buttons(root,'.later-move',[ok&&['Read them side by side',()=>readCopies(),'read']]);
    }
    update();
    const c=animate(root,(p,n,d)=>art.papers(p,n,d,indices,a,first));
    touch(c,(x,y)=>{const i=Math.floor((y-12)/16);if(i>=0&&i<4)choose(i);});
  }
  function readCopies(){
    page('Who was inside?',fine('Two copies of a little story Ramya made up')+tale.map(q=>pair(...q)).join('')+
      text('At the bottom she wrote, “Check the pronouns before you decide what a house is.”'),[
      ['The woman lives here',()=>fox(0),'woman'],
      ['The fox lives here',()=>fox(1),'fox'],
      ['Read it twice, once each way',()=>fox(2),'both']]);
  }
  function fox(i){
    const thoughts=[
      'At the end of the first story I can smell wet fur on a rug. There’s a pair of shoes on the step.',
      'At the end of the second, she has to get down on her hands and knees to get through the little door.',
      'The two doors open at the same time. The fox and the woman stand aside for each other, and nobody gets anywhere.'
    ];
    page('In the margin',text(thoughts[i])+post(fine('Ramya · a note to herself')+
      text('I spent half an hour trying to get this program to tell me which word was a mistake. Spent the next three getting it to shut up.')),[
      ['Keep my reading',()=>after(1,{reading:i,notes:[[3,7,2,0],[2,0,3,7],[3,2,7,0]][i]}),'keep'],
      ['Try the other door',readCopies,'again']]);
  }

  // Add two fresh edges to the square, shifting the old pieces if we
  // grow to the left or above it. No fixed arrangement is required.
  function nest(directions){
    const pieces=[[[0,0]]];
    for(const i of directions){
      const left=i%2===0,top=i<2,k=pieces.length;
      for(const old of pieces)for(const point of old){if(left)point[0]++;if(top)point[1]++;}
      const corner=[];
      for(let j=0;j<=k;j++)corner.push([j,top?0:k]);
      for(let j=0;j<k;j++)corner.push([left?0:k,j+Number(top)]);
      pieces.push(corner);
    }
    return pieces;
  }
  function corners(){
    const directions=[];
    let pieces=nest(directions);
    const root=page('A square of odd numbers',picture('Place a corner above, below, to the left or to the right of your paper. Keep the dark center square in the middle.')+
      hands+blank+'<div class="later-move"></div>');
    function put(i){
      if(directions.length>=4)return;
      directions.push(i);update();
    }
    function update(){
      pieces=nest(directions);
      const full=pieces.length===5,[x,y]=pieces[0][0],win=full&&x===2&&y===2;
      const explain=win?'One, three, five, seven, nine. Twenty-five little squares. The piece I started with is right in the middle.':
        full?'Five by five, but the dark square is off center. Add as much paper on each side of it.':
        'Wrap the next L around these two edges. Keep adding corners until you have a five by five with the first dark square in the center.';
      const size=pieces.length;
      buttons(root,'.later-hands',full?[]:['Top left','Top right','Lower left','Lower right'].map((s,i)=>[s,()=>put(i),'add'+i]));
      copy(root,fine('Width '+size+' · '+(full?'25 squares':'Next corner '+(size*2+1))+' · '+x+' left of the first square, '+y+' above')+text(explain));
      buttons(root,'.later-move',[
        win&&['What did the children ask?',()=>after(2,{directions:[...directions],notes:directions.map(i=>[0,3,5,8][i])}),'keep'],
        directions.length&&['Peel a corner off',()=>{directions.pop();update();},'undo'],
        directions.length&&['Start with one',()=>{directions.length=0;update();},'reset']
      ]);
    }
    update();
    const c=animate(root,(p,n,d)=>art.square(p,n,d,pieces.length,pieces,pieces.length-1),135);
    touch(c,(x,y)=>{if(x<87)put(Number(x>=46)+2*Number(y>=41));});
  }
  const sounds=['Kettle','Latch','Steps','Train'],scale=[9,4,0,7];
  function cover(notes=[]){
    let beat=-1;
    const root=page('The cardboard cover',picture('Four buttons to sample sounds and eight spaces for a tune')+tabs+blank+'<div class="later-move"></div>');
    function hit(i){if(notes.length<8){beat=-1;notes.push(i);play([scale[i]]);update();}}
    function update(){
      buttons(root,'.later-folds',sounds.map((s,i)=>[s,()=>hit(i),'hit'+i]));
      copy(root,fine((notes.map(i=>sounds[i]).join(' · ')||'Four to eight sounds')+'  /  '+notes.length)+
        text('There’s a little keyboard in the cover. I spent a summer going around the house collecting the sounds it made when it thought nobody was listening.'));
      buttons(root,'.later-move',[
        notes.length>=4&&['Keep this side',()=>after(3,{notes:notes.map(i=>scale[i])}),'keep'],
        notes.length&&['Listen',()=>{beat=0;play(notes.map(i=>scale[i]));},'play'],
        notes.length&&['Rub out a sound',()=>{beat=-1;notes.pop();update();},'undo'],
        ['Borrow an old rhythm',()=>cover([...(get('ringFromThree')||[0,0,3,1,3])].slice(0,8).map(i=>i%4)),'borrow']
      ]);
    }
    update();
    const c=animate(root,(p,n,d)=>{
      art.sampler(p,n,d,notes,beat<0?-1:Math.floor(beat/2));
      if(beat>=0&&++beat>=2*notes.length)beat=-1;
    },90);
    touch(c,(x,y)=>{const i=Math.floor((x-8)/37);if(i>=0&&i<4&&y<42)hit(i);});
  }
  const crossroads=[
    ['The tape is a rehearsal for a part Mei wanted. I thought she wanted to be the girl who got to sing the lullaby. Her part is the conductor on the train.',
      ['Listen for the high note','Listen to the count-in']],
    ['She had drawn a little fox in each margin. One has her glasses. One has her robe. All this time I thought the rabbit was the only animal she knew how to draw.',
      ['Keep her typed footnote','Keep her doodle']],
    ['A child asked him if all the numbers were on one big sheet of paper and we were just picking different places to stop cutting. He put the scissors down.',
      ['Keep his first attempt','Keep the empty space']],
    ['A sticker on the cover. “If you’re going to play it for someone, play them the bit where you can hear me deciding.” I can still hear myself breathing between the notes.',
      ['Leave it for me','Let a friend hear it']]
  ];
  function after(i,data){
    const [line,options]=crossroads[i];
    const root=page(chapter[i],picture('A small discovery under the lamp')+text(line),[
      ...options.map((label,j)=>[label,()=>takePage(i,j,data),'choice'+j]),
      ['Hear this page',()=>play(data.notes),'listen']
    ]);
    animate(root,(p,n,d)=>art.scene(p,n,d,i,1));
  }
  function takePage(i,j,data){
    const q={...data,choice:j,date:today()};
    if(i===3&&data.closed)q.notes=[];
    save({faces:{...faces(),[i]:q}});
    event('four-'+i,['Mei took the train song out of the drawer.','Two doors in the margin of Ramya’s story.','Jason put down the scissors.','Luna kept a part of the evening for herself.'][i]);
    interview(i);
  }
  const recollections=[
    [
      ['Did you get the part?','Yes! Two lines. One was “Tickets.” The other one was “Tickets, please.” I had to sing the second one a lot higher.',
        'I thought that was a song you made up to get me to go to sleep.',
        'It worked on you. It did absolutely nothing for me. I was wide awake.'],
      ['Why do you say “three, four” in English on one take and Chinese on the other?',
        'To see where I’d start singing. I got my answer. Then I kept doing it because I liked how it sounded.',
        'Will you teach me the part I don’t know?',
        'Come on then. Stand on my left. You have to be able to see my hand.']
    ],
    [
      ['I love that you wrote an entire program to compare two paragraphs.',
        'That would have been very efficient of me. I wrote three.',
        'Three?',
        'One to compare them, one to compare the comparisons, one to get the footnotes back where I’d left them.'],
      ['Is the fox you?',
        'I was hoping you’d ask me whether the woman was me.',
        'Is she?',
        'That’s a much better question. No.']
    ],
    [
      ['Did it bother you that they worked it out a completely different way?',
        'Only because I’d been very proud of a sentence that no longer had any reason to exist.',
        'What did you do with it?',
        'I kept opening the file just to make sure it was as good as I thought. It was.'],
      ['There’s a whole blank page after that question.',
        'I know. That page took me all day.',
        'You didn’t write anything.',
        'I know how to keep talking, Lulu. Getting out of the way took a few tries.']
    ],
    [
      ['I nearly opened it.','Then I remembered how carefully I used to listen on the stairs before I wrote anything down.',
        'I put the elastic back on the cover.','I’m glad there’s at least one story I don’t have to tell.'],
      ['I let a friend hear the bit with the footsteps.','“Do it again.” I asked which part.',
        '“The bit between them.”','We stood by a busy crossing and tried to find the same pause in the sound of people walking.']
    ]
  ];
  function interview(i,part=0){
    const q=faces()[i];
    if(!q)return fromAge(i);
    const k=['mei','ramya','jason','luna'][i],lines=recollections[i][q.choice],u=part*2;
    const vignette=i===3?text(lines[u])+text(lines[u+1]):text('“'+lines[u]+'”')+say(k,lines[u+1]);
    const s=state(),known=!!s.talked?.[i],marks=i===1?['I tried the door from the woman’s side.','I took the door that belonged to the fox.','I came in from both sides.'][q.reading]:null;
    const root=page(chapter[i],picture('The same light twenty-five years later')+fine((i===3?'A page of my own':'Talking to '+names[i])+' · Imagine twenty-eight')+vignette+
      (part&&marks?fine(marks):'')+(part&&known?post(text(again(i))):''),[
      !part&&['Stay a little longer',()=>{
        interview(i,1);
        save({talked:{...state().talked,[i]:true}});
      },'more'],
      part&&q.notes.length&&['Play the notes I kept',()=>play(q.notes),'listen'],
      part&&ready()&&s.views?.length&&['Fold all four pages',bind,'fold'],
      part&&ready()&&!s.views?.length&&['Finish my side on the train',ride,'ride'],
      part&&!ready()&&['Find the next light',()=>fromAge(indices.find(j=>!faces()[j])),'next'],
      ['Revisit '+ages[i],()=>fromAge(i),'again']
    ]);
    animate(root,(p,n,d)=>art.scene(p,n,d,i,part));
  }
  function again(i){
    const s=state();
    const replies=[
      'The next morning I catch her humming my harmony in the kitchen.',
      'There’s a tiny extra fox in the file. It’s carrying a third copy.',
      'By the time I leave, he’s filled the back of my train ticket with two new questions.',
      'I hear the rhythm on the walk home. I try slowing down just enough to catch the part in between.'
    ];
    if(s.echo?.[i])return reactions[i][s.echo[i]-1][1];
    return replies[i];
  }

  function bind(){
    const s=state();
    if(!ready())return desk();
    if(!s.views?.length)return ride();
    let selected=[];
    const root=page('The inside of the book',picture('An accordion of four thin pages. Choose the folding order.')+tabs+blank+'<div class="later-move"></div>');
    function add(i){
      if(selected.includes(i))return;
      selected.push(i);play(faces()[i].notes.slice(0,3));update();
    }
    function update(){
      const done=selected.length===4;
      buttons(root,'.later-folds',indices.map(i=>[selected.includes(i)?'✓ '+names[i]:names[i],()=>add(i),'fold'+i]));
      copy(root,fine(selected.length?selected.map(i=>names[i]).join(' · '):'Four folds')+
        text(done?'Fold the two ends toward each other. Those are the two people who’ll share the first little room.':
          'Choose the order of the pages. You’ll hear the music in that order too. The outside is mine.'));
      buttons(root,'.later-move',[
        done&&['Bring the ends together',()=>bindCover([...selected]),'close'],
        selected.length&&['Undo the last fold',()=>{selected.pop();update();},'undo']]);
    }
    update();
    animate(root,(p,n,d)=>art.accordion(p,n,d,selected,shared(faces()),.96));
  }
  function shared(f){
    return [true,true,true,f[3]?.choice===1];
  }
  function score(q){
    const notes=[];
    for(const i of q.order){
      if(!shared(q.faces)[i]){notes.push(null,null,null,null);continue;}
      const a=q.faces[i].notes;
      notes.push(...Array.from({length:4},(_,j)=>a[j%a.length]));
    }
    return notes;
  }
  const cornersMeet={
    '01':['Mei looks over the footnotes.', '“You have to sing the word ‘fox’ very fast to fit it in there.” Ramya hands her a second verse.'],
    '02':['Mei puts a finger on the square.','“Are we dancing round the edges or across the middle?” Dad gets up to find more paper for the floor.'],
    '03':['Mei and I try singing on the same breath.','It takes us three goes before one of us quits laughing long enough to get a note out.'],
    '12':['Dad notices the extra door in Ramya’s story.','“Does that make it the same room?” They’re still talking about it when the tea goes cold.'],
    '13':['Ramya reads me both versions over the phone.','Halfway through she pauses to let me do the fox. I do an extremely good fox.'],
    '23':['Dad asks me how you’d cut a corner out of a sound.','I play him the kitchen door, right up to the instant before it closes. “Oh,” he says. “Oh!”']
  };
  function finishLine(q){
    const outer=[q.order[0],q.order[3]].sort().join('');
    if(!shared(q.faces)[3]&&outer.includes('3')){
      return ['There’s a blank panel where my music would have gone.',names[Number(outer[0])]+' turns it toward the window. A little square of streetlight comes through.'];
    }
    return cornersMeet[outer];
  }
  function bindCover(order){
    const s=state();
    const q={order,views:s.views,faces:faces(),date:today()};
    const root=page('A book small enough to carry',picture('The two outside pages meet')+
      post(finishLine(q).map(text).join(''))+fine(s.edition?'A new folding replaces my copy. The one downstairs stays where it is.':'Make a copy for myself and decide later whether to leave another one.'),[
      ['Keep this folding',()=>{
        save({edition:q});
        event('four-book','Luna put four lights on one side and the slow train on the other.');
        showBook(q);
      },'bind'],['Change the order',bind,'change']]);
    animate(root,(p,n,d)=>art.accordion(p,n,d,order,shared(q.faces),Math.max(0,1-n*.045)),75);
  }
  function showBook(q,down=false,outside=false){
    let beat=-1,frame=0;
    const s=state();
    const root=page(outside?'Out the window':'Four lights',picture('A hand-folded book in four colors')+
      fine((down?'The copy downstairs':'My copy')+' · '+q.order.map(i=>names[i]).join(' · '))+
      (outside?post(q.views.map(v=>text(observations[v.station][v.lens])).join('')):
        text(down?'The paper is still warm. As you open it, a little of the color comes off on your thumb.':
          shared(q.faces)[3]?'I flip through it fast, like the windows going by on the way home.':'I put a rest in the music. It lasts just as long as the song I kept for myself.')),[
      ['Play all four pages',()=>{play(score(q));beat=0;frame=0;},'play'],
      [outside?'Turn toward the house':'Turn toward the train',()=>showBook(q,down,!outside),'turn'],
      down&&['Hang it under the table',()=>sharing(q),'hang'],
      !down&&['Leave a copy for the little girl',()=>send(q),'send',s.sent?'Choose whether to replace the earlier copy.':'Something for the present.'],
      !down&&s.sent&&['Find it under the workbench',()=>locate(3,'reply'),'find'],
      !down&&s.echo&&['What came back?',echoes,'echo'],
      !down&&age()===28&&['Take my book to the arcade',arcade,'arcade'],
      !down&&['Try a different order',bind,'again']]);
    animate(root,(p,n,d)=>{
      if(outside)art.street(p,n,d,q.views[Math.floor(n/34)%q.views.length].station*80,q.views.map(a=>a.station));
      else art.accordion(p,n,d,q.order,shared(q.faces),Math.min(1,frame/13),beat<0?-1:Math.floor(beat/8),1);
      frame++;if(beat>=0&&++beat>=32)beat=-1;
    },90);
  }
  function send(q){
    const root=page('If I could send it back',picture('A folded envelope with a seal')+
      text('When I was three, if I left something under that rug before I went to sleep it would be exactly where I’d put it when I woke up. This feels like a reasonable way to get a piece of paper through twenty-five years.')+
      fine('An imagined delivery inside this save only. '+(state().sent?'This will replace the copy under the workbench.':'')),[
      ['Slip it under the rug',()=>{
        save({sent:q,openedDownstairs:false});
        event('four-away','A second copy of the little book is waiting under the rug.');
        locate(3,'reply');
      },'post'],['Keep it here',()=>showBook(q),'keep']]);
    animate(root,(p,n,d)=>art.letter(p,n,d,q.order[0]));
  }
  function underneath(){
    const q=state().sent,letters=get('fourLetters',[]).filter(a=>a.answer);
    if(!q&&letters.length&&!state().openedDownstairs)save({openedDownstairs:true});
    const root=page('Under the workbench',picture('An impossibly small envelope on the floor')+
      text('The corner of the rug is turned up. There’s something underneath it with a stamp you’ve never seen.')+
      (q?say('luna','It says my name. I know because I wrote it. Can you read the rest?'):''),
      [q&&['A long folded sheet',()=>{save({openedDownstairs:true});showBook(q,true);},'sheet'],
        ...letters.map(l=>['A reply to '+l.author,()=>readReply(l,true),'reply'+l.index])]);
    animate(root,(p,n,d)=>art.letter(p,n,d,q?.order[0]??letters[0]?.stamp??3));
  }
  const reactions=[
    [
      ['Mei sings the high note very softly and Lulu rests her forehead on the floorboards to hear where it went.','I can still find the exact spot on the kitchen floor where the wood hummed back.'],
      ['“一，二，three, four!” She starts us off. Lulu always comes in early. “She’s supposed to,” Mei says. “She’s the train.”','Mei starts counting in two languages. I come in before she gets to four. We’ve been doing it for years.']
    ],
    [
      ['Ramya turns a corner of the paper into a tiny door. There’s a note behind it, in even smaller writing.','There’s a fold in every book Ramya ever gave me, a little beyond halfway through. I know where to look for the note.'],
      ['Ramya’s fox runs off the paper and across the back of Lulu’s hand. “That part tickles. Go back.”','A face with two ears in the margin still makes the back of my hand tickle.']
    ],
    [
      ['Daddy finds a piece of paper and starts cutting corners. Lulu makes them into stairs for a family of spoons.','I learned to make a staircase for a teaspoon long before I knew how to add.'],
      ['Daddy leaves a square empty for Lulu. She sits in it. “Did you know that’s what it was for?”','I remember trying very hard to sit inside a square I could have held in one hand.']
    ],
    [
      ['Lulu puts a finger on the blank page. “That one is mine.” Everybody waits until she turns it over.','I don’t know which of the three of you had the idea to wait for me. Thank you.'],
      ['She drums on the underside of the table. The grown-ups learn to play her song with their knees.','At dinner my knee hits the table. Without looking up, three people tap the next beat.']
    ]
  ];
  function sharing(q){
    const root=page('A little room of light',picture('Four lights under the kitchen table')+
      text('We drape a tablecloth over two chairs. The book stands up in the middle. Who gets to go in first?')+
      '<div class="later-hands"></div>',[['Turn the pages',()=>showBook(q,true),'again']]);
    buttons(root,'.later-hands',indices.map(i=>[names[i],()=>inTent(i,q),'invite'+i]));
    animate(root,(p,n,d)=>art.accordion(p,n,d,q.order,shared(q.faces),.8+Math.sin(n*.14)*.15));
  }
  function inTent(i,q){
    const j=q.faces[i].choice;
    save({echo:{...state().echo,[i]:j+1}});
    event('four-home-'+i,'We let '+names[i]+' into the little room under the table.');
    const root=page(names[i],picture('The small room in the paper house glows')+text(reactions[i][j][0]),[
      ['Bring someone else in',()=>sharing(q),'again'],
      ['Meet me at the diner',()=>FarmVoid.ticket(28,echoes),'future'],
      ['Stay under the table',closeModal,'stay']]);
    play(shared(q.faces)[i]?q.faces[i].notes:[null,0,null,0]);
    animate(root,(p,n,d)=>art.windows(p,n,d,indices.map(j=>j===i)));
  }
  function echoes(){
    const s=state(),lights=indices.map(i=>!!s.echo?.[i]);
    const root=page('What came back',picture('The windows you have lit')+
      text('I must have opened this book a hundred times. I don’t remember this part being in it.')+
      post(indices.filter(i=>lights[i]).map(i=>fine(names[i])+text(again(i))).join('')),[
      lights.every(Boolean)&&['One more stop',lastStop,'last'],
      ['Go back under the table',()=>locate(3,'reply'),'downstairs']]);
    animate(root,(p,n,d)=>art.windows(p,n,d,lights));
  }
  function lastStop(){
    const s=state(),q=s.sent||s.edition;
    if(!q)return desk();
    const v=q.views[q.views.length-1];
    const root=page('The way back',picture('The same street on the other side of the train')+
      text((s.lastTour?.key||'My friend')+' unfolds a book. All the places I drew from the train, from the other side of the street.')+
      text(['There’s the other half of the roll.','All the lanes of the pool, seen from below.','Someone is reading with his feet up on a basket of blue socks.','The one seat in the house where I could have seen the cat.'][v.station])+
      post(text('In the last window I’m looking out. I have a book in my lap and my mouth is wide open.'))+text('“Was I singing?” I ask.'),[
      ['Turn over the last page',()=>{
        event('four-return','On the way home, she found herself in the last window.');
        const panel=page('On the back',picture('The lights in the window go by one at a time')+text('“I don’t know. I was on the other side of the glass.”')+
          text('We miss the first train. There’s a bakery across the street that’s still open, and I know exactly what I want.'),[
          ['Take another ride',ride,'ride'],['Home for tonight',()=>locate(28),'home']]);
        animate(panel,(p,n,d)=>art.street(p,n,d,0,[0]),100);play(score(q));
      },'turn']]);
    animate(root,(p,n,d)=>art.street(p,n,d,v.station*80,[v.station]));
  }
  // The arcade runs on the four quarter-hours printed on a ticket. Its
  // clock is local to this game. No route waits on the device clock.
  const clocks=['8:00','8:15','8:30','8:45'];
  const moments=[
    [0,'On the hour, draw something so hot its breath crosses the sign.','A little steam over the bakery.','The steam will have to go on the clear bit of the page.'],
    [3,'A quarter to nine, find a small brass bell over the blue.','They ring it to ask the last swimmer to get out.','I sketch a few drops of water falling UP to show where the sound went.'],
    [2,'Half past eight. A red note above three circles.','The laundry posted a picture of the missing sock.','It’s a flyer for the owner’s band. I make a copy of their one red note.'],
    [1,'Quarter past. A lantern for the only one who got a ticket.','A paper lamp comes on over the cat in the concert hall.','In my picture the cat takes up all the space where the orchestra would go.']
  ];
  const companions={
    Nia:{id:12,sex:'Female',meet:3,hello:'I met Nia in the ticket line. We’ve been drawing each other little treasure maps ever since.',
      lines:['Nia hands me a ticket with three holes in it. “Hold it over your drawings.”','The steam and the blue water go together. A note comes out where the little bell was. I’ve made a picture of a whistle.','I whistle it. The cat opens one eye.']},
    Pip:{id:7,sex:'Male',meet:0,hello:'Pip gives me the directions in finger widths. I put mine next to his. “We’re going to end up in different places.”',
      lines:['Pip holds a little brown sack out to me. “Guess what they made today.”','Six rolls in the shape of a trestle. Each one pulls off in a different direction. He wants to see if it still stands after we eat the middle two.','We eat the middle two. I catch him supporting one end with his little finger.']},
    Daisy:{id:13,sex:'Female',meet:1,hello:'Daisy is looking for a particular blue. “I’ll know it when you show it to me.”',
      lines:['All my pictures are in pencil. Daisy puts the paper down flat by the side of the pool.','For a little while everything on it shimmers. The baker, the red note, the whole concert hall.','“That’s the one.” I draw a little arrow pointing out of the picture, at the water.']},
    Miko:{id:6,sex:'Female',meet:2,hello:'I find a rhythm coming up through my feet. Miko is tapping on the rail on the other side of the platform.',
      lines:['We have to wait until all three machines are going at once. Then Miko stands on a bench and lifts a finger.','“At the end of this measure, the one on the left is going to go THUNK.”','It does. A man with an armful of towels applauds.']}
  };
  const tourKeys=()=>Object.keys(companions).filter(k=>k==='Nia'||get('littleClass',{})[k]?.friend);
  function arcade(){
    if(age()!==28)return desk();
    const keys=tourKeys(),done=state().arcade||{};
    const root=page('One free hour',picture('A little street under the train tracks')+
      fine('Luna at twenty-eight · A possible evening after the train')+
      text('My favorite part of the day. An extra hour between trains. We take turns hiding somewhere on the arcade and leaving clues for each other.'),[
        ...keys.map(k=>[k,()=>walk(k),'friend-'+k,done[k]?'We found each other. Play again.':companions[k].hello]),
        ...Object.entries(done).map(([k,q])=>['Our ticket · '+k,()=>replayTour(q),'album-'+k]),
        keys.length<4&&['Somebody I knew at preschool','little-preschool','class','When we play together at three, they can come here too.']
      ]);
    animate(root,(p,n,d)=>art.street(p,n,d,Math.abs(n%480-240),[]),65);
  }
  function walk(key){
    const q=companions[key],clues=indices.filter(i=>i!==q.meet);
    const woman=FarmYears.player(FarmLife.profile);
    const luna=FarmSprites.create(woman.appearance,0,28,false);
    const friend=FarmSprites.create(AvatarMaker.preset(q.id,q.sex,ageStage({age:28})),q.id,28,false);
    const partial=state().walk||{};
    const marked=partial.key===key?[...partial.marked]:[];
    let station=partial.key===key?partial.station:0,time=partial.key===key?partial.time:0;
    let x=52+88*station,face='down',tip='',flash=0;
    const goal=()=>clues.find(i=>!marked.includes(i));
    const root=page('The station arcade',picture('Walk in either direction. Turn the station clock by a quarter-hour.')+
      '<div class="later-arcade"></div>'+blank+hands+'<div class="later-walk"></div>',[['Meet somebody else',arcade,'friends']]);
    function record(){save({walk:{key,marked:[...marked],station,time}});}
    function move(k){
      station=(station+k+4)%4;tip='';
      if(station===0&&x>260)x=-30;
      if(station===3&&x<105)x=398;
      record();update();
    }
    function wait(k){time=(time+k+4)%4;tip='';record();update();}
    function take(){
      const rightTime=moments[station][0]===time;
      if(station===q.meet&&marked.length===3&&rightTime){
        return finishTour(key,marked);
      }
      if(marked.includes(station))tip='This one is on the ticket already.';
      else if(station===q.meet)tip=marked.length===3?'The right place. Turn the clock to the missing quarter-hour.':'I can come back here when I’ve filled the other three spaces.';
      else if(!rightTime)tip='Right window. Try a different quarter-hour.';
      else{
        marked.push(station);flash=3;
        tip=moments[station][2];
        play([[0,5],[4,9],[0,3],[7,12]][station]);record();
      }
      update();
    }
    function update(){
      const last=goal()===undefined,ready=last&&station===q.meet&&time===moments[q.meet][0];
      const clue=last?'“Find me at the place and time you haven’t drawn.”':moments[goal()][1];
      const track=marked.map(i=>clocks[moments[i][0]]+' · '+['Bakery','Pool','Laundry','Hall'][i]).join('  /  ');
      copy(root,fine(clocks[time]+' · '+places[station]+' · '+marked.length+' / 3')+
        text(tip||clue)+(tip?fine(clue):'')+(last?fine(track):''));
      buttons(root,'.later-arcade',[['Quarter-hour earlier',()=>wait(-1),'earlier'],['Later ›',()=>wait(1),'later']]);
      buttons(root,'.later-hands',[['‹ Walk left',()=>move(-1),'left'],['Walk right ›',()=>move(1),'right']]);
      buttons(root,'.later-walk',[
        [ready?'Found you, '+key:'Sketch what I see',take,'take'],
        ['A hint from '+key,()=>{
          const k=last?q.meet:goal();
          tip=places[k]+' · '+clocks[moments[k][0]]+'. The station clock goes both ways.';update();
        },'hint']
      ]);
    }
    update();
    const c=animate(root,(p,n,d)=>{
      const dx=52+88*station-x;
      if(dx){face=dx<0?'left':'right';x+=Math.sign(dx)*Math.min(7,Math.abs(dx));}
      else face=station===q.meet&&marked.length===3?(station===3?'left':'right'):'up';
      const meet=marked.length===3&&time===moments[q.meet][0]?q.meet:-1;
      art.walk(p,n,d,{x,time,step:!!dx,face,luna,friend,marked,meet,flash});
      if(flash>0)flash--;
    },65);
    touch(c,(u,v)=>{
      if(u<30&&v<30)return wait(1);
      const dest=Math.max(0,Math.min(3,Math.round((u+Math.max(0,Math.min(204,x-82))-52)/88)));
      if(dest===station)take();else move(dest-station);
    });
  }
  function finishTour(key,marked){
    const q={key,marked:[...marked],date:today()};
    save({walk:null,lastTour:q,arcade:{...state().arcade,[key]:q}});
    event('four-arcade-'+key,'Luna found '+key+' under the tracks, in the missing quarter-hour.');
    replayTour(q);
  }
  function replayTour(q){
    if(!q)return arcade();
    const who=companions[q.key],u=who.meet;
    const program=q.key==='Nia'&&get('loomRoom',{}).orders?.[3];
    const root=page('The fourth drawing',picture('An hour with '+q.key)+fine(q.key+' · '+q.date)+
      who.lines.map(text).join(''),[
      program&&['The cloth program in Nia’s bag',()=>{
        const r=page('A little cloth program',picture('The musical note Mei designed')+
          text('“I was going to sing this one for you.” There’s a name in the last row of the weaving. I have to hold it up to the light to read it. Mei.')+
          text('I’ve been playing this game with Nia for two years. How did I never ask her what she was in that first ticket line for?'),[
          program.show&&['Sing it together',()=>FarmOptimal.perform(program.show,()=>replayTour(q)),'sing',program.show.title],
          ['Back to our drawings',()=>replayTour(q),'drawings']]);
        event('op-program','Nia had a program from Mei’s last matinee in the bottom of her bag.');
        animate(r,({rect})=>FarmOptimalArt.cloth(rect,program.cloth,0,0,164,86,5),0);
      },'program'],
      ['The drawings',()=>{
        const r=page('My side of the ticket',picture('Three pictures from our hour')+
          q.marked.map(i=>fine(clocks[moments[i][0]]+' · '+places[i])+text(moments[i][3])).join(''),[
            ['Bring the three pictures home',()=>{
              save({views:q.marked.map(station=>({station,lens:2}))});
              contactSheet(state().views);
            },'take'],['Another evening',arcade,'new']]);
        animate(r,(p,n,d)=>art.street(p,n,d,80*q.marked[Math.floor(n/25)%3],q.marked));
      },'drawings'],['Another evening',arcade,'new']
    ]);
    animate(root,(p,n,d)=>art.street(p,n,d,80*u,[u]));
    play(q.marked.map(i=>[3,7,4,0][i]));
  }

  // Optional paper seals on the existing letters. Store only the index
  // and stamp here. The letter itself stays on its original shelf.
  function folds(){return get('fourLetters',[]);}
  function put(row){
    return set('fourLetters',[...folds().filter(f=>f.index!==row.index),row]);
  }
  function foldChoice(l,index){
    if(!family())return;
    return ['Choose a seal before I leave it',()=>fold(l,index),'stamp'];
  }
  function fold(l,index){
    let mark=0;
    const root=page('A little wax',picture('Press a stamp into the wax')+tabs+blank+fine('A paper seal inside the game. Anyone using this save can open it in the year you chose.'),[
      ['Seal the letter',()=>{
        const letters=get('letters',[]);
        if(index!==letters.length+1)return open('capsule',l.location);
        const saved=FarmLife.merge({letters:[...letters,l],fourLetters:[...folds(),{index,author:l.author,stamp:mark}]});
        if(!saved)return;
        event('letter-written','While she slept, you left a letter in the house.');
        page('For Luna at '+l.to,text('The '+stamps[mark].toLowerCase()+' just fits on the back. You put the room back together around the envelope.'),[
          ['Show the waitress the envelope',()=>FarmVoid.ticket(l.to),'visit'],
          ['Look where you left it',()=>open('capsule',l.location),'here'],['Leave it there',closeModal,'done']]);
      },'seal'],
      ['Change the letter',()=>open('write-letter',l.location,l.body,l.to),'edit']
    ]);
    function choose(i){
      mark=i;buttons(root,'.later-folds',stamps.map((s,j)=>[s,()=>choose(j),'stamp'+j]),mark);
      copy(root,fine(stamps[mark]+' · For Luna at '+l.to));
    }
    choose(0);
    animate(root,(p,n,d)=>art.letter(p,n,d,mark));
  }
  function sealed(index,letter,read){
    const q=folds().find(f=>f.index===index);
    if(!family()||!q||q.opened)return false;
    const root=page('A '+stamps[q.stamp].toLowerCase()+' in the wax',picture('An unbroken seal')+
      fine(letter.date+' · From '+letter.author+' · For Luna at '+letter.to)+
      text('It’s a little crooked where somebody pressed it down with a thumb.'),[
      ['Open it carefully',()=>{
        if(!put({...q,opened:true}))return;
        const r=page('The fold comes apart',picture('A page slips out of its envelope')+
          text('A very thin line of red on the back of the paper.'),[['Read it',read,'read']]);
        animate(r,(p,n,d)=>art.letter(p,n,d,q.stamp,true),65);
      },'unseal'],['Leave it like this',closeModal,'stay']]);
    animate(root,(p,n,d)=>art.letter(p,n,d,q.stamp));
    return true;
  }
  function answerChoice(index,l){
    if(!family()||age()!==28)return;
    const q=folds().find(f=>f.index===index)||{index,author:l.author,stamp:3,opened:true};
    return [q.answer?'The page I put with it':'Slip a page of my own inside',()=>q.answer?readReply(q):reply(q),'respond'];
  }
  function reply(q,draft='',stamp=q.stamp){
    const root=page('The other side',picture('A letter folded the other way')+
      fine('An imagined reply from Luna at twenty-eight. It will appear under the workbench at three. Nothing is sent outside this save.')+
      '<textarea rows="4" maxlength="1400" aria-label="A page for the envelope" placeholder="What would I want them to know?">'+esc(draft)+'</textarea>'+tabs,[
      ['Read it before I fold it',()=>{
        const body=root.querySelector('textarea').value.trim();
        if(!body)return toast('There’s still an empty page.');
        const row={...q,stamp,answer:body};
        page('My side of the paper',post(text(body))+fine('A reply to '+q.author+' · Under the workbench at three'),[
          ['Slip it under the rug',()=>{
            if(!put(row))return;
            event('four-letter','A page in another hand on the other side of the paper.');
            locate(3,'reply');
          },'save'],['Change the words',()=>reply(q,body,stamp),'edit']]);
      },'fold'],['Leave the page blank',closeModal,'leave']
    ]);
    function choose(i){
      stamp=i;buttons(root,'.later-folds',stamps.map((s,j)=>[s,()=>choose(j),'stamp'+j]),stamp);
    }
    choose(stamp);animate(root,(p,n,d)=>art.letter(p,n,d,stamp,true),120);
  }
  function readReply(q,down=false){
    const root=page('For '+q.author,picture('The paper seal faces the other way')+
      fine(down?'From the other side of the book · Luna at twenty-eight':'What I sent to the little house')+
      post(text(q.answer)),[
      down&&['Put it back under the rug',underneath,'put'],
      !down&&['Go to the little house',()=>locate(3,'reply'),'find'],
      ['Take the page to the diner',()=>FarmVoid.ticket(28,()=>open('capsule')),'letters']
    ]);
    animate(root,(p,n,d)=>art.letter(p,n,d,q.stamp,true),115);
  }
  FarmLife.register({'four-lights':desk});
  return {entry,ask,relic,prepare,paint,look,foldChoice,sealed,answerChoice};
})();
