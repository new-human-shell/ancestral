/* Escondido. The floor plan is a playable imagining, the marks and
   objects belong to this save. Both sides of a move remain accessible. */
'use strict';
window.FarmEscondido=(()=>{
  const {get,set,event,open,text,fine,say,show,canvas,animate,actions,today}=FarmPage;
  const art=FarmEscondidoArt;
  const house='escondido-house',low='escondido-low',old='escondido';
  const has=id=>id===house||id===low;
  const state=()=>get('westRooms',{});
  const save=patch=>set('westRooms',{...state(),...patch});
  const future=()=>FarmYears.age()===28;
  const play=notes=>FarmDevices.sound(notes);
  const count=x=>Object.keys(x||{}).length;
  const mark=(key,i,value=true)=>save({[key]:{...state()[key],[i]:value}});
  const folds=[0,1,2,3],areas=['Kitchen','Workroom','Nursery','Living room'];
  const things=['The kitchen table','A bookcase','The toy chest','An armchair'];
  const companions=['Blue teapot','Folded page','Teddy','Yellow cushion'];
  const places=[[133,169],[62,321],[653,121],[291,401]];
  const labelsHome=[
    ['rabbit',111,171,'By the kitchen table'],
    ['rabbit',355,269,'At the end of the library shelves'],
    ['upstairs',134,121,'Upstairs · by the toy basket'],
    ['rabbit',319,314,'At the end of the couch']
  ];
  const corners=[
    [[0,0],[3,0],[3,2],[0,2],[1,1]],
    [[0,0],[4,0],[4,1],[1,1]],
    [[0,0],[2,0],[3,1],[3,2],[0,2]],
    [[0,0],[2,0],[2,2],[1,3],[0,2]]
  ];
  const fit=[[2,2,1],[2,2,2],[3,1,3],[1,2,1]];
  const home=['Back to the present',()=>FarmDay.present(),'present'];
  const leave=['Stay here',()=>closeModal(),'stay'];
  const atlas=['The sketch of the house',()=>guide(),'plan'];
  const msg='<div data-west-note></div>',use='<div class="west-use"></div>';
  const artboard=alt=>canvas(158,95,alt);
  function page(title,html,rows,plan=true){
    return show(title,html,[...rows,plan&&atlas,home],'west');
  }
  function draw(root,fn,ms=110){return animate(root,(p,n,d)=>fn(FarmPlacesArt.kit(d.canvas),n),ms);}
  function choose(root,selector,options){
    const area=root.querySelector(selector);area.replaceChildren();actions(options,area);
  }
  function hint(root,html){root.querySelector('[data-west-note]').innerHTML=html;}
  function touch(el,fn){
    el.onclick=ev=>{
      const b=el.getBoundingClientRect();
      fn(Math.floor(el.width*(ev.clientX-b.left)/b.width),Math.floor(el.height*(ev.clientY-b.top)/b.height));
    };
  }
  function mapTarget(id,label,x,y,w,h,dx=0,dy=-6){
    return {id,label,kind:'look',x,y,escondidoPort:true,hitbox:{x:x+dx-(w>>1),y:y+dy-h,w,h}};
  }
  function portal(id,to,label,x,y,up=false){
    return {id,to,label,x,y,kind:'portal',dir:up?'up':'down',arrival:{x,y:y+(up?20:-22)},
      hitbox:{x:x-27,y:up?y-37:y-19,w:54,h:up?40:26}};
  }
  function make(id,t){
    const isLow=id===low,targets=[],blocks=[],seats=[];
    const block=(key,x,y,w,h)=>blocks.push({key,x,y,w,h});
    function object(id,label,x,y,w,h,depth=0,dx=0,dy=-6){
      if(depth)block(id,x-(w>>1),y-depth-6,w,depth);
      targets.push(mapTarget(id,label,x,y,w,h,dx,dy));
    }
    if(isLow){
      targets.push(portal('exit',house,'Back to full size',311,335));
      for(const [x,y] of [[45,105],[579,105],[138,276],[489,276]])block('table-leg',x-21,y-29,43,30);
      object('orange-slice','A piece of the sun',136,116,90,70,36);
      object('spoon','An upside-down face',475,132,80,68,43);
      object('tin','The tin that rattles',61,270,42,47,29);
      object('stitch','The blue end',556,270,42,47,29);
      object('arch','Behind the curtain',311,128,113,74,63);
      object('map','What can I reach?',311,288,144,77,51);
    }else{
      targets.push(portal('exit',old,'The room with the boxes',365,444),portal('under',low,'At her height',366,151,true));
      for(const x of [242,484]){
        block('wall',x,8,10,120);block('wall',x,184,10,160);block('wall',x,400,10,56);
      }
      for(const [x,w] of [[11,91],[146,196],[388,196],[627,98]])block('wall',x,222,w,70);
      block('counter',17,75,212,29);
      object('oranges','A bowl of oranges',191,111,54,62,0,0,-8);
      object('plates','The good dishes',45,111,54,63);
      object('picture','In the last photograph',298,89,58,65,24);
      object('label','One label over another',445,105,56,54,27);
      object('crib','A crib in the sun',535,110,65,74,43);
      object('alphabet','In a different order',612,188,60,31);
      object('keyboard','The older computer',190,344,72,78,45);
      object('box','A box still open',65,443,68,45,29);
      object('print','Something on the shelf',427,334,64,49,21);
      object('plan','Pencil sketch',422,458-20,35,29,23);
      object('branch','The orange tree',666,372,84,106,20);
      object('bench','Just outside',564,444,79,36,27);
      for(const [i,[x,y]] of places.entries()){
        const s=state().rooms?.[i],w=[74,64,68,50][i];
        object('floor-'+i,s?things[i]:'Scuffs · '+areas[i],x,y+7,w,s?[38,62,39,44][i]:31,s?[24,18,23,28][i]:0);
      }
      seats.push({x:557,y:152,path:[{x:557,y:152},{x:581,y:176},{x:647,y:176},{x:586,y:162}]},
        {x:446,y:156,path:[{x:446,y:156},{x:326,y:155},{x:278,y:146}]},
        {x:208,y:377,path:[{x:208,y:377},{x:123,y:372},{x:147,y:352}]});
    }
    const w=isLow?622:736,h=isLow?360:478;
    return {name:isLow?'Under the table':'Escondido · the last afternoon',w,h,blocks,targets,
      bounds:isLow?{x:12,y:56,w:598,h:292}:{x:14,y:67,w:708,h:382},seats,spots:{},spawn:targets[0].arrival,
      paint:art.make(isLow,t,places,state)};
  }
  function small(){
    return {id:'past:little-feet',age:1,name:'Luna',sex:'Female',appearance:{...AvatarMaker.namedPreset('luna','Female'),visualAge:1,shirtColor:'#de766b'}};
  }
  function locals(id,t,local){
    if(id===low)return [];
    return [
      {...local('west-luna','Luna',1,'Female','luna',{shirtColor:'#de766b'}),escondidoPort:'luna'},
      {...local('west-mei','Mei',30,'Female','mei',{shirtColor:'#ab5354'}),escondidoPort:'mei'},
      {...local('west-jason','Jason',38,'Male','jason',{shirtColor:'#487882'}),escondidoPort:'jason'}
    ];
  }
  function meet(person){
    const k=person.escondidoPort,s=state();
    if(k==='luna')return page('Both hands',text(s.lowBook?'She gets down very suddenly and touches the floor in the place where the ribbon was.':
      'She can walk a little if somebody holds both her hands. From here the gap between the bookcase and the wall is one tiny step.'),[
      ['How far was it for her?',()=>open(low),'small'],['Stack the blocks',alphabet,'blocks'],leave]);
    if(k==='mei')return page('A pot of tea',say('mei',s.sent?.[0]?'You packed the teapot. Now I understand why it took forever to find on the other end.':
      'I’ve been looking everywhere for something I just put in a box. If I told you what it was I wouldn’t need to keep looking.'),[
      ['The scratches in the kitchen',()=>walk('floor-0'),'table'],['Last orange of the day',()=>walk('branch'),'tree'],leave]);
    page('The last printout',say('jason',s.computer?'I keep that machine because something I need might still be on it. And I keep this one because it has a cable that fits the other one.':
      'I just carried a whole box of books to the door, put them down and started reading one.'),[
      ['The box that never closed',()=>walk('box'),'box'],['His desk',()=>walk('keyboard'),'desk'],leave]);
  }
  function walk(id,kind='look'){
    if(modal.open)closeModal();
    if(FarmGame.inspect().area!==house)FarmGame.visitPlace(house);
    FarmGame.walkTo({id,kind});
  }
  function guide(){
    const s=state(),n=count(s.rooms),m=count(s.sent);
    const root=page('A sketch from memory',canvas(300,194,'Floor plan. Tap a room to go there.')+
      fine('An imagined Escondido · Tap a room to walk there.')+
      text(n===4?'We’ve put it all back the way we remember it. On the back of each label is one thing to look for at the other end.':
        'Every piece of furniture left a pattern in the floor. Find the pale outlines, turn the paper and see what fits.')+
      fine(n+' / 4 in place · '+m+' / 4 labels for Texas'),[
      ['Luna’s view from down there',()=>walk('under','portal'),'under','In the middle of the hall.'],
      ...areas.map((name,i)=>[(i+1)+' · '+name,()=>walk('floor-'+i),'room'+i,s.sent?.[i]?'A moving label':s.rooms?.[i]?things[i]:'Marks on the floor']),
      ['A photograph of this room',photograph,'photo'],m&&['Where things ended up',arrivals,'texas'],
      ['The workroom',()=>walk('keyboard'),'computer'],['Step out into the garden',()=>walk('branch'),'tree'],leave],false);
    const c=draw(root,art.plan(places,s,FarmDay.time()));
    touch(c,(x,y)=>{
      const id=['floor-0','under','floor-2','floor-1','floor-3','branch'][Math.floor(x/100)+(y>=94?3:0)];
      if(id)walk(id,id==='under'?'portal':'look');
    });
  }
  function turn(points,rotation=1){
    let q=points;
    for(let i=0;i<rotation;i++){
      const h=Math.max(...q.map(v=>v[1]));
      q=q.map(([u,v])=>[h-v,u]);
    }
    return q;
  }
  function pattern(i,x,y,rotation){
    return turn(corners[i],rotation).map(([a,b])=>[a+x,b+y]);
  }
  function scuffs(i){
    let x=0,y=0,direction=0,held,hit=0;
    const target=pattern(i,...fit[i]);
    const root=page(areas[i],canvas(158,102,'Line up the feet on the gold scuffs. Tap the floor to slide the outline.')+
      '<div class="west-pad"></div>'+msg+use,[]);
    const pad=root.querySelector('.west-pad');
    const moves=[[0,-1],[-1,0],[0,0],[1,0],[0,1]];
    function move(j){
      if(j===2)direction=(direction+1)%4;
      x+=moves[j][0];y+=moves[j][1];update();
    }
    choose(root,'.west-pad',['Up','Left','Turn','Right','Down'].map((name,j)=>[name,()=>move(j),'step'+j]));
    pad.addEventListener('keydown',ev=>{
      const j=['ArrowUp','ArrowLeft','r','ArrowRight','ArrowDown'].indexOf(ev.key);
      if(j<0||ev.ctrlKey||ev.metaKey||ev.altKey)return;
      ev.preventDefault();move(j);
    });
    function update(){
      const shape=turn(corners[i],direction);
      x=Math.max(0,Math.min(8-Math.max(...shape.map(q=>q[0])),x));
      y=Math.max(0,Math.min(6-Math.max(...shape.map(q=>q[1])),y));
      held=pattern(i,x,y,direction);
      hit=held.filter(([a,b])=>target.some(([u,v])=>u===a&&v===b)).length;
      const ok=hit===held.length;
      hint(root,fine(hit+' / '+held.length+' marks · '+(direction*90)+'°')+
        text(ok?'All the marks fit. The room looks smaller already.':'Slide the paper over the floor. Rotate until every mark lands on a gold dent.'));
      choose(root,'.west-use',[
        ok&&['Put it back',()=>{
          mark('rooms',i);event('west-place-'+i,'We found the space where '+things[i].toLowerCase()+' used to be.');
          if(FarmGame.inspect().area===house)FarmGame.recast();
          play([0,5,7,12]);furnished(i);
        },'put'],
        !ok&&['Line up the top left corner',()=>{x=fit[i][0];y=fit[i][1];update();},'corner'],
        ['Reset the paper',()=>{x=y=direction=0;update();},'reset']
      ]);
    }
    update();
    const c=draw(root,(a,n)=>art.footprint(a,n,target,held,i,hit));
    touch(c,(u,v)=>{if(u<115){x=Math.round((u-12)/12);y=Math.round((v-14)/12);update();}else move(2);});
  }
  const leftHere=[
    'A white circle that reappears every time somebody wipes the table. It’s just the size of the blue teapot.',
    'One shelf is an inch lower. Behind it I find the end of a folded page he kept using as a bookmark.',
    'An oblong patch of dust is missing. A smaller patch on each side where a bear sat with his feet sticking out.',
    'A single yellow thread under the arm. Somebody put a cushion against the corner so she wouldn’t bump her head on it.'
  ];
  const carried=[
    'There’s a dot of blue paint on the table leg. We put the matching dot on the teapot carton.',
    'The page stays folded. The bottom half had a drawing on it nobody noticed until we unpacked.',
    'Teddy rides up front. The lid of the chest stays open until the very last second.',
    'We leave the chair. It won’t go round the corner at the foot of the stairs. We find room for the cushion.'
  ];
  function furnished(i){
    const s=state(),done=s.sent?.[i];
    const root=page(things[i],artboard('The piece of furniture and its moving label')+text(done?carried[i]:leftHere[i])+
      (done?fine('Texas · '+labelsHome[i][3]):fine('Which thing shares this label?'))+msg+use,[
      done&&['Where it ended up',()=>arrivals(i),'texas'],
      i===0&&['Get down to her height',()=>open(low),'small'],
      (done&&count(s.sent)<4)&&['Find the next empty place',()=>walk('floor-'+folds.find(k=>!s.sent?.[k])),'next'],
      done&&count(s.sent)===4&&['See the last photograph',photograph,'photo'],
      leave]);
    if(!done)choose(root,'.west-use',companions.map((name,j)=>[name,()=>{
      if(i!==j)return hint(root,fine('That belongs in the '+areas[j].toLowerCase()+'. Look at the mark again.'));
      mark('sent',i,today());event('west-packed-'+i,carried[i]);
      if(count(state().sent)===4)event('west-move','Four labels tied to the things we took to Texas.');
      play([4,7,9]);furnished(i);
    },'item'+j]));
    draw(root,(a,n)=>art.detail(a,n,i,done?1:0));
  }
  // None of these words has a name yet. In the lower map we can try
  // them before anybody has taught us how to call for them.
  const senses=['Sharp and sweet','A face in the spoon','Something inside','The end of the ribbon'];
  const remembered=[
    ['I remember a little piece of sunshine.','It was an orange. I thought I could hear the sun coming out of it.'],
    ['Someone is upside down, looking right at me.','I know exactly when I learned that I could make that face laugh.'],
    ['There’s a little thing knocking at the sides of the tin.','I found out a noise would wait quietly for me to come back.'],
    ['Where the red ribbon turned blue.','The first road I knew how to follow kept going under the furniture.']
  ];
  const senseIds=['orange-slice','spoon','tin','stitch'];
  const baby=['At her height',()=>open(low),'low'];
  function lowPlan(){
    const s=state(),n=count(s.senses);
    const root=page('What can I reach?',artboard('An orange, a spoon, a tin and a ribbon')+
      fine('A possible view from a year old · '+n+' / 4')+
      text(n===4?'The place where the four things meet looks like an enormous open door.':
        'A handful of steps in any direction. The light goes on forever. The table is as high as a house.'),[
      ...senses.map((title,i)=>[title,()=>{closeModal();FarmGame.walkTo({id:senseIds[i],kind:'look'});},'sense'+i,
        s.senses?.[i]?remembered[i][0]:['Upper left','Upper right','Lower left','Lower right'][i]]),
      n===4&&['The doorway',()=>{closeModal();FarmGame.walkTo({id:'arch',kind:'look'});},'arch'],
      ['Back to grown-up size',()=>open(house),'big'],leave],false);
    draw(root,(a,n)=>art.boxes(a,n,s.senses,false));
  }
  function lowPage(i,explanation){
    return page(senses[i],artboard('Something she noticed before she could say it')+text(explanation)+
      '<div class="west-buttons"></div>'+msg+use,[['Look at the floor map',lowPlan,'map'],leave],false);
  }
  function sunlight(){
    const root=lowPage(0,'There’s a little white spot hiding in one slice. Follow it from the top round to the right, like a clock.');
    let step=0,choice=-1;
    const path=[0,2,5],labels=['Top','Upper right','Lower right','Bottom','Lower left','Upper left'];
    function point(i){
      choice=i;
      if(i===path[step]){
        play([[0],[4],[7,12]][step]);step++;
        if(step===3)return sense(0);
      }
      hint(root,fine((choice===path[step]?'There! ':'')+'Look for the white mark · '+step+' / 3'));
    }
    choose(root,'.west-buttons',labels.map((s,i)=>[s,()=>point(i),'wedge'+i]));
    const c=draw(root,(a,n)=>art.senses(a,n,0,-1,path[step]));
    touch(c,(x,y)=>point((6+Math.round(3*Math.atan2(x-79,44-y)/Math.PI))%6));
  }
  function mirror(){
    const root=lowPage(1,'Turn the spoon. Make the face do something no other person can do at exactly the same instant.');
    let choice=0,turned=false,laughed=false;
    function select(i){
      choice=i;turned||=i===1;laughed||=i===2;
      hint(root,text(['There she is, looking right at you.','Oh! Her hair is at the bottom now.','She’s opened her mouth exactly as wide as yours.'][i]));
      if(turned&&laughed)choose(root,'.west-use',[['Smile at each other',()=>sense(1),'smile']]);
    }
    choose(root,'.west-buttons',[['Turn it over',()=>select(choice===1?0:1),'turn'],['Make an O',()=>select(2),'o']]);
    const c=draw(root,(a,n)=>art.senses(a,n,1,choice));
    touch(c,()=>select((choice+1)%3));
  }
  function inside(){
    const root=lowPage(2,'Tap the four tins. One is empty. You can tell by the sound, or by the little stars over the lid.');
    const clicks=[0,7,null,5];
    let choice=-1;
    function select(i){
      choice=i;
      if(i===2){
        hint(root,text('Nothing. You hold it to your ear. There’s a faint noise from somewhere else.'));
        choose(root,'.west-use',[['Put the smallest tin inside',()=>sense(2),'put']]);
      }else{
        play([clicks[i],clicks[i]-4]);hint(root,fine('Something is moving inside this one.'));choose(root,'.west-use',[]);
      }
    }
    choose(root,'.west-buttons',['Green','Blue','Pink','Pale'].map((s,i)=>[s,()=>select(i),'tin'+i]));
    const c=draw(root,(a,n)=>art.senses(a,n,2,choice===2?-1:choice));
    touch(c,x=>select(Math.min(3,Math.floor(x/40))));
  }
  function hem(){
    const root=lowPage(3,'Four pictures sewn onto a ribbon. Pull them in the order they touch the floor.');
    const order=[2,0,3,1];
    let j=0,choice=-1;
    function press(i){
      choice=i;
      if(i===order[j]){play([4+j*2]);j++;}
      if(j===4)return sense(3);
      hint(root,fine('The next stitch · '+companions[order[j]]));
    }
    hint(root,fine('Teddy first. The rest of the ribbon is under his foot.'));
    choose(root,'.west-buttons',companions.map((s,i)=>[s,()=>press(i),'patch'+i]));
    const c=draw(root,(a,n)=>art.senses(a,n,3,choice,j));
    touch(c,x=>press(Math.min(3,Math.floor(x/40))));
  }
  function sense(i){
    mark('senses',i);
    const n=count(state().senses);
    event('west-baby-'+i,remembered[i][0]);
    const root=page(senses[i],artboard('A bright memory')+text(remembered[i][0])+
      (future()?text(remembered[i][1]):fine('A moment at one · '+n+' / 4')),[
      n===4&&['Where they all meet',()=>{closeModal();FarmGame.walkTo({id:'arch',kind:'look'});},'arch'],
      ['At my feet',lowPlan,'map'],leave],false);
    draw(root,(a,n)=>art.senses(a,n,i,i===2?0:2,4));
  }
  function arch(){
    if(count(state().senses)<4)return lowPlan();
    const root=page('The biggest door',artboard('The edge of an enormous piece of paper')+
      text('You can see three pairs of legs. You can see half an orange. You can hear somebody laughing. When you move your hand along the paper, the whole house moves with you.')+
      fine('Which part comes back to you first?'),[
      ...senses.map((label,i)=>[label,()=>{
        save({lowBook:{i,day:today()}});
        event('west-under','The house looked entirely different from a foot above the floor.');
        const next=page('Up!',artboard('From here the table is only a table')+
          text('Mei lifts you up. The whole enormous room fits under the table.')+
          text(remembered[i][1]),[['See how small it is',()=>open(house),'big'],['Back to the floor',lowPlan,'map']]);
        draw(next,(a,n)=>art.detail(a,n,0));
      },'keep'+i]),leave],false);
    draw(root,(a,n)=>art.boxes(a,n,state().senses,true));
  }
  function trace(id){
    const old=get('traces2017',[]);
    if(!old.includes(id))set('traces2017',[...old,id]);
  }
  function keyboard(){
    const root=page('On the desk',artboard('A monitor with an uneven green line through the middle')+
      text('The fan is louder than it needs to be. A dark stripe runs through the middle of the list.')+msg+use,[
      ['Leave it running',closeModal,'stay']]);
    let on=false;
    choose(root,'.west-use',[
      ['Move the cable a little',()=>{
        on=true;save({computer:true});trace('old-keyboard');
        hint(root,fine('2017 · a folder with no icon')+text('A file called “untitled” and then seven files called “untitled” with different numbers. The last one is zero bytes.'));
        choose(root,'.west-use',[
          ['A loose page under the keyboard',()=>page('Three holes in one edge',text('Half a sentence at the top of a clean sheet. Another version of the same sentence below it, crossed out. The rest of the page is covered with the teeth marks of a binder clip.'),[
            ['Set it down',closeModal,'stay'],['See the office it came from',()=>open('santabarbara'),'office']]),'paper'],
          ['Put the cable back',keyboard,'reset']]);
      },'cable'],['An earlier draft',box,'box']
    ]);
    draw(root,(a,n)=>art.detail(a,n,4,on));
  }
  function mail(){
    const root=page('A little loose corner',artboard('One shipping label over the top of another')+
      text('There are three different colors of paper here. The edges line up so well that I almost miss the bottom one.')+msg+use,[leave]);
    let torn=false;
    choose(root,'.west-use',[['Lift the corner',()=>{
      torn=true;trace('mail-label');save({label:true});
      hint(root,text('The bottom label has a forwarding sticker. The address has come off on the back of the next piece of paper. The year is still there.'));
      choose(root,'.west-use',[['Smooth it down again',mail,'reset'],['The last box in the workroom',()=>walk('box'),'box']]);
    },'lift']]);
    draw(root,(a,n)=>art.detail(a,n,5,torn));
  }
  function box(){
    const root=page('The last box',artboard('Thin pages, a clip, a shipping label')+
      text('A stack of things that are too small to have a box of their own. A page torn out of a notebook. An envelope that had something in it once.')+
      (state().computer&&state().label?fine('When the page lies flat the two faint holes in the margin line up with the ones on the other sheet.'):''),[
      ['Leave this one open',closeModal,'stay'],['Find the other page',()=>walk('keyboard'),'page'],['Look at the outer label',()=>walk('label'),'label']]);
    draw(root,(a,n)=>art.detail(a,n,5,state().label));
  }
  function print(){
    const q=state();
    const root=page('The table by the window',artboard('A photograph of four rooms')+
      text('One afternoon she set the camera on a stack of books, with the timer on. Most of the picture is a table leg. At the very bottom somebody is looking right into the lens.')+
      (q.lowBook?text(remembered[q.lowBook.i][1]):''),[baby,['The room from here',photograph,'photo'],leave]);
    draw(root,(a,n)=>art.detail(a,n,0,q.rooms?.[0]));
  }
  function garden(outside=true){
    const s=state();
    const root=page(outside?'The orange tree':'The last orange',artboard('An orange on the patio under a tree')+
      text(outside?'Most of the fruit has been picked. There’s one left at exactly the height of a little girl being carried.':
        s.picked?'Every other bowl went in a box. One stayed behind for the peel.':'The strongest smell in the room. Out on the patio an orange tree is leaning over the wall.'),[
      outside&&!s.picked&&['Let her pick it',()=>{
        save({picked:true});event('west-fruit','Her fingers were yellow all the way to her wrists.');garden(false);
      },'pick'],
      !outside&&['Go out to the tree',()=>walk('branch'),'out'],
      s.picked&&['At her height',()=>open(low),'small'],
      ['Sit on the warm step',bench,'bench'],leave]);
    draw(root,(a,n)=>art.detail(a,n,6,s.picked));
  }
  function bench(){
    const s=state();
    const root=page('The step is warm',artboard('A strip of sun on the patio')+
      text(s.picked?'When I lift my hand it smells like I’ve brought the whole tree inside.':'You can see a little of every room from here. The house sounds very different when the windows are open.')+
      (count(s.sent)===4?text('In the open door there’s an armchair on its side. Nobody can figure out how we got it in.'):''),[
      ['Save this view',()=>{save({patio:today()});photograph();},'photo'],['One more orange',()=>garden(),'tree'],leave]);
    draw(root,(a,n)=>art.detail(a,n,6,s.picked));
  }
  function alphabet(){
    const root=page('ANUL',artboard('Teddy on the edge of a painted chest')+
      text('She’s standing on the other side. From here the letters in her name are in the wrong order. From there she’s got them exactly right.'),[
      ['Go round to her side',()=>open(low),'other'],['Put it on the chest',()=>walk('floor-2'),'chest'],leave]);
    draw(root,(a,n)=>art.detail(a,n,2));
  }
  function dishes(){
    page('The good dishes',text('We left four out. I don’t know why four. I remember washing one and holding it under the faucet for a very long time.'),[
      ['See the other side of the kitchen',()=>walk('floor-0'),'kitchen'],['About the oranges',()=>garden(false),'orange'],leave]);
  }
  function crib(){
    page('I remember that tune',text('It takes a long time for the mobile to come all the way round. She used to lie there with her hand out and wait for the same little shape to come back.'),[
      ['Listen',()=>{play([0,4,7,null,5,2,4,null,0]);save({tune:true});},'listen'],
      ['Reach for it',()=>open(low),'low'],leave]);
  }
  function photograph(){
    const s=state(),done=count(s.sent)===4;
    const root=page('A little space left',canvas(300,194,'The rooms you have put back together')+
      text(s.patio?'The last photograph is taken from the step outside the door. A little corner of the photographer’s hand is on the right.':'The windows are so bright that the rooms in the photograph seem to be lit from inside the walls.')+
      (s.lowBook?text(remembered[s.lowBook.i][1]):'')+
      (done?text('I remember the chair. But I’m almost sure the chair I remember was somewhere else.'):fine(count(s.rooms)+' rooms furnished · '+count(s.sent)+' things for Texas')),[
      done&&['Go to the other end',()=>arrivals(),'texas'],['At her height',()=>open(low),'low'],leave]);
    draw(root,art.plan(places,s,FarmDay.time(),true));
  }
  // Tags are separate walk targets. The original table, bookcase, toy
  // basket and couch retain all of the ordinary interactions.
  function labels(area,map){
    if(!FarmLife.household||!['rabbit','upstairs'].includes(area))return;
    for(const [i,[room,x,y]] of labelsHome.entries())if(area===room&&state().sent?.[i]){
      const t=mapTarget('west-tag-'+i,companions[i]+' · Escondido',x,y,17,17,0,-7);
      delete t.escondidoPort;map.targets.push(t);
    }
  }
  function showTags(area,p,clock,sprites){
    if(!FarmLife.household||!['rabbit','upstairs'].includes(area))return;
    const s=state();
    for(const [i,[room,x,y]] of labelsHome.entries())if(area===room&&s.sent?.[i]){
      sprites.push({y:y-4,draw:()=>art.label({r:p.rect,e:p.ellipse},x,y-9,i,Math.floor(clock*7))});
    }
  }
  function openTag(t){
    if(!/^west-tag-[0-3]$/.test(t.id)||!FarmLife.household)return false;
    const i=Number(t.id.slice(-1));
    if(!state().sent?.[i])return false;
    remember(i);return true;
  }
  function arrivals(index){
    const s=state(),wanted=index??folds.find(i=>s.sent?.[i]&&!s.seen?.[i])??0;
    const root=page('Texas, at the other end',artboard('The same four labels in a different order')+
      text('Each label has a match. Look for the small cream tickets tied to the furniture at home. The little colored stripe tells you which room it used to be.')+
      fine(count(s.seen)+' / 4 seen in Texas'),[
      ...folds.map(i=>s.sent?.[i]&&[companions[i],()=>route(i),'home'+i,labelsHome[i][3]]),
      s.sent?.[wanted]&&FarmLife.household&&['At twenty-eight',()=>route(wanted,true),'older','Walk home as Luna.'],
      count(s.seen)===4&&['The room that came with us',recall,'end'],leave]);
    draw(root,(a,n)=>art.boxes(a,n,s.sent,true));
  }
  function route(i,older=false){
    if(!FarmLife.household)return remember(i,true);
    if(older&&FarmYears.age()!==28)return FarmVoid.ticket(28,()=>route(i));
    if(modal.open)closeModal();
    const [where,,,caption]=labelsHome[i];
    if(FarmGame.inspect().area!==where&&FarmGame.inspect().area!=='rabbit')FarmGame.goHome();
    if(where==='upstairs'&&FarmGame.inspect().area!=='upstairs'){
      FarmGame.note('Find the tag beside Teddy upstairs.',7);
      return FarmGame.walkTo({kind:'portal',id:'stairs'});
    }
    FarmGame.note(caption,6);
    FarmGame.walkTo({id:'west-tag-'+i,kind:'look'});
  }
  const arrivalsText=[
    ['The blue paint is still there. I don’t remember making it. I remember asking over and over what the little dot was for.',
      'You turn the teapot to face the kitchen window. The blue dot on the handle lines up with the mark on the table.'],
    ['I recognize the bottom of that drawing. I’ve seen the top of it in another book. The person in the middle must have been enormous.',
      'Open the folded page. A giraffe’s four feet are planted carefully on the bottom margin. The rest of him has run out of room.'],
    ['He used to cover my whole face. I hold him up and I can see past both his ears.',
      '“No. His head goes the other way. He has to see the door.” You turn him round.'],
    ['There never was an armchair here. The way I remember it, the old chair had become part of this couch.',
      'Nobody remembers which end of the couch the cushion went on. Everybody agrees that it came all this way.']
  ];
  function remember(i,photoOnly=false){
    const s=state(),later=future();
    if(!photoOnly){
      mark('seen',i);
      if(later)mark('older',i);
    }
    const root=page(companions[i],artboard('The room that matches this label')+fine(photoOnly?'In a photograph':later?'Luna at twenty-eight':'A little moving tag')+
      text(arrivalsText[i][later?0:1])+(s.lowBook?.i===i?text(remembered[i][1]):'')+
      (i===1&&get('kidPins',{}).page?fine('I find one more drawing in the same book.'):''),
      [
        count(state().seen)===4&&['The room that came with us',recall,'end'],
        ['See the other labels',()=>arrivals(i),'labels'],
        !later&&FarmLife.household&&['How Luna remembers it',()=>route(i,true),'older'],
        i===3&&later&&window.FarmLater&&['A room made of folded paper','four-lights','lights'],
        ['Go back before we packed',()=>walk('floor-'+i),'before'],leave]);
    draw(root,(a,n)=>art.detail(a,n,i,n%44>21));
  }
  function recall(){
    const s=state();
    event('west-room','The cushion came with us. For years I thought the chair had, too.');
    const root=page('An extra room',artboard('The four things that made an extra room')+
      text('There’s no place in this house where you can see the table, the toy chest, the chair and the bookcase at the same time.')+
      text(s.lowBook?'I close my eyes. For a second I can tell you exactly where the sunlight is going to fall.':'I try looking again from a little lower down.')+
      (s.patio?text('At the edge of the picture, behind all of it, one orange.'):''),[
      ['Begin again at one',()=>open(low),'low'],
      !future()&&FarmLife.household&&['Remember as Luna',()=>route(3,true),'future'],
      future()&&['The other lights','four-lights','lights'],leave]);
    draw(root,(a,n)=>art.boxes(a,n,state().seen,true));
  }
  function useTarget(t){
    const id=t.id;
    if(id.startsWith('floor-')){
      const i=Number(id.slice(-1));
      return state().rooms?.[i]?furnished(i):scuffs(i);
    }
    const actions={
      plan:guide,picture:photograph,branch:()=>garden(),bench,oranges:()=>garden(false),plates:dishes,
      print,crib,alphabet,label:mail,box,keyboard,map:lowPlan,arch,'orange-slice':sunlight,spoon:mirror,tin:inside,stitch:hem
    };
    actions[id]?.();
  }
  return {has,locals,make,meet,use:useTarget,labels,showTags,openTag,small};
})();
