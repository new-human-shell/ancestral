/* Two campuses on opposite ends of an old notebook. Experiments use
   fictional data. The office can be left at any time, thesis still open. */
'use strict';
window.FarmCampus=(()=>{
  const {get,set,event,open,show,scene,text,fine,canvas,animate,actions}=FarmPage;
  const A=FarmCampusArt,P=FarmCampusPhysics;
  const read=()=>get('campus',{});
  const write=patch=>set('campus',{...read(),...patch});
  const day=()=>{const t=FarmDay.time();return Date.UTC(t.year,t.month,t.day)/86400000;};
  const to=k=>'campus-'+k;
  const enter=k=>()=>open(to(k));
  const exit=['Step away',()=>closeModal(),'back'];
  const mark=(key,line)=>event('campus-'+key,line);
  const drawing=(root,fn,rate=0)=>animate(root,(_,n,d)=>fn(FarmPlacesArt.kit(d.canvas),n),
    matchMedia('(prefers-reduced-motion: reduce)').matches?0:rate);
  const has=id=>typeof id==='string'&&id.startsWith('campus-')&&Object.hasOwn(rooms,id.slice(7));
  const warm=s=>s.bent&&s.straight&&s.glance;
  const coast=s=>s.discussion&&s.taught&&s.layers===3;
  const list={
    north:['Jason · winter term',22,'Male','jason',{hair:3,facial:0,shirtColor:'#38678b'}],
    south:['Jason · graduate student',28,'Male','jason',{facial:8,shirtColor:'#4d505e'}],
    lee:['Lee',22,'Female',7],library:['Dave',52,'Male',12],
    pip:['Nora',19,'Female',2],wind:['Sangin',30,'Male',8],
    boots:['Mika',24,'Female',9],bench:['Charles',21,'Male',5]
  };
  // [printed name, exit, person, fixtures in reading order, upper doors]
  const rooms={
    courtyard:['The courtyard · California','santabarbara','wind',[
      ['wayfinder','A salt-stained map'],['notices','The notice board']],['office','class','meeting','tide']],
    office:['Office hours','courtyard','south',[
      ['drawer','Unfinished work'],['schedule','On the door'],['pigeon','The pigeonholes'],
      ['copier','Copy room'],['glass-pane','A window facing out']]],
    class:['Writing by the sea','courtyard','pip',[
      ['board','A free blackboard'],['plan','At the lectern'],['trap','Loose floorboards'],
      ['rub','A folded rubbing'],['papers','Papers to return']]],
    dig:['Under the classroom','class','pip',[
      ['drawer-label','The first labels'],['brush','Brush off the layers'],['dry','A drying rack'],
      ['postcard','In the old desk'],['lesson','A new syllabus']]],
    meeting:['A research meeting','courtyard','boots',[
      ['join','The four ledges'],['report','The meeting table'],['whiteboard','The whiteboard'],
      ['agenda','The agenda'],['tidemap','A map of the shore']]],
    tide:['The long walk at low tide','courtyard','boots',[
      ['pool-0','High ledge · shade'],['pool-1','High ledge · sun'],['pool-2','Low ledge · shade'],
      ['pool-3','Low ledge · sun'],['sit','Listen to the water']]],
    snow:['Edmonton · across the snow','edmonton','north',[
      ['shortcut','Two different paths'],['frost','A frosted pane']],['rink','shelves','glass']],
    rink:['After hours · air table','snow','lee',[
      ['pucks','Two smooth pucks'],['rink-board','The big blackboard'],['prints','Strobe photographs'],
      ['chalk','Box of colored chalk'],['notes','A library card']]],
    shelves:['The last lit window','snow','library',[
      ['index','The card catalogue'],['books','Three open books'],['glass-pane','Between two panes'],
      ['tea','The bottle of tea'],['notes','Leave the notebook']]],
    glass:['Optics · the dark room','snow','north',[
      ['shortcut','Reconstruct the path'],['glass-board','The optical bench'],['light','The old telescope'],
      ['index','A book on light'],['notes','Experiment book']]],
    window:['Between the panes','shelves','bench',[
      ['cold','A light on the ice'],['both','Write through glass'],['sea','Outside the office'],
      ['notes','The notebook'],['slip','A letter to the next reader']]]
  };
  function roster(place,t){
    if(place==='office'&&t.minutes>=840&&t.minutes<960)return ['south','pip'];
    if(place==='meeting'&&read().discussion)return ['boots','wind'];
    if(place==='courtyard'&&t.night)return [];
    return [rooms[place][2]];
  }
  function locals(id,t,local){
    const place=id.slice(7);
    return roster(place,t).map(code=>{
      const p=local('campus-'+code,...list[code]);
      if(code==='wind')p.appearance=FarmCEPPeople.actor('sangin',2016).appearance;
      p.campus=place;p.campusKey=code;return p;
    });
  }
  function make(id,t){
    const place=id.slice(7),[name,back,,things,doors]=rooms[place];
    const beach=place==='tide',w=beach?568:doors?doors.length*112+16:332,h=258;
    const blocks=[],targets=[],points=[];
    function door(key,toId,title,x,y,up=false){
      targets.push({kind:'portal',id:key,to:toId,label:title,x,y,dir:up?'up':'down',
        arrival:{x,y:y+(up?20:-24)},hitbox:up?{x:x-43,y:18,w:86,h:97}:{x:x-27,y:y-10,w:54,h:22}});
    }
    const dest=place==='window'&&read().entered==='office'?'office':back;
    door('exit',Object.hasOwn(rooms,dest)?to(dest):dest,rooms[dest]?.[0]||(dest==='edmonton'?'The fountain':'Main campus'),w/2,h-22);
    if(doors)doors.forEach((key,i)=>{
      const x=64+i*112;
      blocks.push({key,x:x-45,y:85,w:90,h:27});door(key,to(key),rooms[key][0],x,120,true);
    });
    const positions=beach?[[60,137],[171,125],[385,130],[504,143],[430,220]]:
      doors?[[62,213],[w-62,213]]:[[55,110],[166,110],[277,110],[57,219],[w-57,219]];
    things.forEach(([key,label],i)=>{
      const [x,y]=positions[i],width=beach?82:78,tall=beach||i>2||doors?46:78;
      points.push({key,x,y});blocks.push({key,x:x-width/2,y:y-22,w:width,h:22});
      targets.push({kind:'look',id:key,label,campus:true,x,y:y+7,hitbox:{x:x-width/2,y:y-tall,w:width,h:tall}});
    });
    const seats=[{x:beach?250:100,y:159,path:[{x:beach?250:100,y:159},{x:beach?312:135,y:161}]},
      {x:232,y:163,face:'left',fixed:true}].slice(0,roster(place,t).length);
    if(place==='class'||place==='shelves'){
      for(const x of [8,w-137])blocks.push({key:'front-'+x,x,y:236,w:129,h:19});
    }
    return {name,w,h,blocks,targets,seats,spots:{},bounds:{x:10,y:90,w:w-20,h:h-98},
      spawn:targets[0].arrival,paint:A.make(place,w,h,t,points,read)};
  }
  function meet(p){
    const s=read(),k=p.campusKey;
    const lines={
      north:s.stars?.length===3?'I have to get somebody to cover the lab. I’ve been offered a room in California. Do you think I’ll like it there?':
        warm(s)?'I stayed to see the lights through the library window. There’s a second window behind it.':
        s.bent?'How did our shortcut end up in a book about light? I’m taking my mittens to the optics lab.':
        'Take either route tomorrow morning and tell me which way you get there faster. I’ve worn a little trench in the snow.',
      south:s.marginDay?'I’d recognize that handwriting anywhere. What does the rest of the sentence say?':
        'I told the people in my office hours to come back any time. Now I do all my work in other people’s offices.',
      lee:s.glance?'The two pucks made the same angle coming in. Look at the two angles going out. That’s better than the picture in the book.':
        'Put the second one on the red ring. You only have to get it there once. Well. Once for each puck.',
      wind:s.discussion?'Mika left the table on my desk. I keep turning it first one way and then the other.':
        'If the door is open, he’s holding office hours. If it’s shut he’s at the beach. He thinks nobody knows.',
      library:warm(s)?'You’re the one looking for a warm seat? I’d sit in the space between the windows if I could fit.':
        'Last call for the books on light. Or I could leave them out and you could stay till morning.',
      pip:s.returned&&day()>s.returned?'I brought my paper back. It’s twice as long. I crossed out everything except the bit you asked me about and started again.':
        s.taught?'You know the person in the back who asked you to start over? I wrote down what you said.':
        'We turned in six pages each. Something got under the floor. I think it might be part of the instructions.',
      boots:s.discussion?'You should see the new chart. We’ve still got four numbers. I’ve put them back where we found them.':
        'I’m counting hermit crabs for a methods class. The empty shells are the ones that make it hard.',
      bench:s.bridge?'I read it. You didn’t say where you were when you wrote it. I was going to ask if you’d ever seen the ocean.':
        'Somebody left me a notebook full of answers. I can’t work out what I’m supposed to be asking.'
    };
    const path={north:['Try the shortcut',P.snow],south:['What’s on your desk?',()=>thesis()],lee:['Try it',P.pucks],
      wind:['Take the long way',enter('tide')],library:['A book on light',()=>index(0)],pip:['Stay after class',hours],
      boots:['Take a look',report],bench:['A note in the glass',letter]};
    scene(p.name,'“'+lines[k]+'”',[[...path[k],'follow'],k==='boots'&&['A question from Jing',studyGroup,'jing'],
      k==='north'&&['Look through the telescope',stars,'stars'],
      ['Share the notebook',notebook,'notebook'],exit]);
  }
  function notebook(){
    const s=read(),sheets=[];
    if(s.equal)sheets.push(['A glancing impact · equal masses',s.equal.angle+'° between the outgoing tracks.']);
    if(s.heavy)sheets.push(['A glancing impact · twice the target mass',s.heavy.angle+'° between the tracks. Same offset.']);
    if(s.bent)sheets.push(['Between two surfaces',(s.bent-20)+' m from the first flag. The path bends at the change of speed.']);
    if(s.straight)sheets.push(['Fresh snow',(s.straight-20)+' m from the flag. A straight line from one door to the other.']);
    if(s.stars?.length)sheets.push(['Photographs · six months apart',s.stars.length+' / 3 pairs aligned. The nearer stars seem to move farther across the sky when you change where you stand.']);
    if(s.layers)sheets.push(['Under the classroom',s.layers+' versions of one set of instructions, lying on top of one another.']);
    if(s.lesson)sheets.push(['For the next class',s.lesson]);
    if(s.samples)sheets.push(['At the ledges',pools.filter((_,i)=>s.samples[i]).map(r=>r[0]+' · '+r[1]+' of '+r[2]).join('\n')]);
    if(s.discussion)sheets.push(['After the meeting','Together, more of the sunny shells were occupied. On either ledge the shaded shells came out ahead. Daniel has penciled in a question. “How do we know which shells were available?”']);
    const paper=sheets.map(([title,line])=>'<article class="life-paper">'+fine(title)+text(line)+'</article>').join('');
    show('The same small notebook',paper||text('I keep writing my name in the book, forgetting and writing it in again.'),
      [warm(s)&&['Between the library windows',()=>pane('shelves'),'winter'],
      coast(s)&&['Two windows in the office',()=>pane('office'),'summer'],
      ['The room with the pucks',enter('rink'),'rink'],['The shortcut',P.snow,'path'],['The old telescope',stars,'stars'],
      ['The room under the classroom',enter('dig'),'dig'],['The four ledges',enter('tide'),'shore'],exit],'campus');
  }
  const catalogue=[
    ['About light','A book lies open to a drawing of light leaving a slab of glass. Someone has crossed out “glass” and written “snow.”',
      'If you could slide the crossing point a little to the left or right, which ray gets to the other end first?','See the diagram',()=>P.slate('glass')],
    ['Two traces in chalk','Nearly all the examples have just one moving puck. Near the back, two scratches leave the same spot at a right angle.',
      'If both tracks belong to equally heavy pucks, one starts at rest and no kinetic energy goes missing, the two outgoing velocity vectors make a right angle whenever both pucks move.',
      'Look at the tracings',()=>P.slate('rink')],
    ['A reference in the margin','A damp slip is stuck in the binding. “If you take a sample from the pool, write down the pool.”',
      'The previous borrower has put a grain of sand in here for a bookmark. It’s the first yellow thing I’ve seen all winter.','Follow the sand',enter('tide')]
  ];
  function index(i=0){
    const [title,first,last,link,fn]=catalogue[i];
    const root=show(title,canvas(170,63,'A book under a green lamp in a library after dark')+text(first)+
      (read().borrowed?.includes(i)?text(last):''),[
      !read().borrowed?.includes(i)&&['Open to the bookmark',()=>{write({borrowed:[...(read().borrowed||[]),i]});index(i);},'borrow'],
      [link,fn,'go'],i===0&&['Look at the photographic plates',stars,'stars'],
      ['Next book',()=>index((i+1)%catalogue.length),'next'],['Where the two windows meet',()=>pane('shelves'),'pane'],exit],'campus');
    drawing(root,(a,n)=>A.desk(a,'library',n),240);
  }
  function stars(){
    const seen=read().stars||[],i=[0,1,2].find(j=>!seen.includes(j));
    P.plates(i??0);
  }
  function pane(place){
    const s=read(),winter=place==='shelves',seen=warm(s)||coast(s);
    const problem=winter?!s.glance?'The mark looks like two puck trails. There are two different angles in the glass.':
      !s.bent?'A bent line goes from the window to the far door. The snow has been cleared on one side.':
      'A second line runs over the deep snow. This one is straight.':
      !s.discussion?'A row of four little bowls. They’re arranged just like the tide pools.':
      s.layers!==3?'Three sheets of paper. The corner of the oldest is still in the dirt.':'At the bottom of the paper, a space for tomorrow’s lesson.';
    const root=show('A double window',canvas(170,68,'Snow and ocean reflected in a double pane of glass')+
      text(seen?'When I put my hand on the glass it keeps going. There’s a room in between.':problem),[
      seen&&['Push the inner pane',()=>{write({entered:place});open(to('window'));},'open'],
      !seen&&[winter?'To the quad':'Back to the courtyard',enter(winter?'snow':'courtyard'),'walk'],
      ['The notebook',notebook,'notes'],exit],'campus');
    drawing(root,(a,n)=>A.panes(a,n,seen),180);
  }
  function letter(){
    const w=read();
    const root=show('For the next reader',canvas(170,68,'A warm library and the sea on opposite sides of one window')+
      text(w.bridge?'Someone has written “I know the place you mean” below your note.':'There is a gap between the panes just wide enough for a small piece of paper.')+
      '<textarea aria-label="A question for later" rows="3" maxlength="300" placeholder="Something worth looking into…"></textarea>'+
      fine('Kept inside this notebook.'),[
      ['Fold it into the gap',()=>{
        const v=field.value.trim();if(!v){field.focus();return;}
        write({bridge:v});mark('glass-letter','I put a question between two panes. On the other side of the window, a different winter.');
        scene('In the other light',['There’s a spot I can’t see no matter which side I stand on. Someone is holding the other end of my piece of paper.',v],
          [['Step out into snow',enter('snow'),'snow'],['Walk out by the water',enter('tide'),'sea'],exit]);
      },'leave'],exit],'campus');
    const field=root.querySelector('textarea');field.value=w.bridge||'';
    drawing(root,(a,n)=>A.panes(a,n,true),180);
  }
  function postcard(){
    const s=read();
    const root=show('A card from the north',canvas(170,63,'A library in winter, a mug beside an open book')+
      text('There’s a list of things to see in California on the back. The first, in the same handwriting as the thesis, is a tide pool.')+
      text(s.stars?.length===3?'For a moment I have the odd sensation of holding both halves of the card.':'At the bottom a smudged photograph of the stars.'),[
      ['The telescope in Edmonton',enter('glass'),'glass'],['Walk down to the pools',enter('tide'),'coast'],
      (warm(s)||coast(s))&&['A glint in the office window',()=>pane('office'),'lit'],exit],'campus');
    drawing(root,(a,n)=>A.desk(a,'library',n),260);
  }

  // Pages are kept in the order they came out of the drawer. Marginalia
  // belong to the existing dissertation, and can never replace the text.
  const leaves=[
    ['Title page','A model of the decisions people make in groups\n\nA dissertation submitted in partial','“Partial” is underlined twice.'],
    ['A list of people','Ask L. about the example with the chairs. Ask J. for another hour. Thank whoever opened the room on Sunday.','There’s a little star by the word “thank.”'],
    ['Chapter 2','Suppose the only record is the time at which each member of a group begins to laugh.','In the margin someone has drawn eight circles. Four of them are filled in.'],
    ['A page of obligations','Return the keys. Correct the handout. Call the copy shop. Send the chapter to the committee. Go to the office to get the form before going there with the form.','One item is crossed out. It says “buy a pen.”'],
    ['Chapter 4','It would be enough, at this point, to show that','There’s a ring on the page where the coffee sat.'],
    ['On the back','If a different set of rules generated the very same observations, what would I see?','There is room here for a drawing.']
  ];
  function thesis(i=0,saved=false){
    const [name,line,comment]=leaves[i],s=read();
    const extra=i===1&&get('elsewhere',{}).copier?.stack===200?'A receipt for two hundred exams.':
      i===2&&get('desk',{}).drawer?.published?'A napkin is clipped in here. “The restaurant declined to comment.”':
      i===5&&s.discussion?'A sentence in blue. “On which ledge?”':'';
    const page='<article class="cpus-sheet">'+fine(name+' · '+(i+1)+' / '+leaves.length)+text(line)+
      '<aside>'+esc(comment)+'</aside>'+(extra?fine(extra):'')+'</article>';
    const root=show('Unfinished dissertation',page+
      '<div class="cpus-row" data-turn></div><textarea rows="3" maxlength="720" aria-label="Thought in the margin" placeholder="A thought in the margin…"></textarea>'+
      fine(saved?'Tucked in with the old pages.':'The same margin as the chapter upstairs.'),[
      ['Keep the note',()=>{remember();write({marginDay:day()});thesis(i,true);},'save'],
      i===2&&['The napkin with the circles','five-chairs','chairs'],
      i===3&&['The copy room',()=>FarmLessons.use('copier',FarmDay.time()),'copy'],
      i===3&&['On the back of the list',()=>FarmFolds.project(),'list'],
      i===5&&['Look in the lab book',notebook,'notes'],
      ['Close it and walk outside',()=>{
        remember();mark('walk','I closed the dissertation. I could hear the ocean all the way down the stairs.');open(to('tide'));
      },'leave'],exit],'campus');
    const field=root.querySelector('textarea');field.value=get('elsewhere',{}).margin||'';
    function remember(){if((get('elsewhere',{}).margin||'')!==field.value)FarmElsewhere.ui.put('margin',field.value);}
    field.oninput=remember;
    const change=k=>{remember();thesis((i+k+leaves.length)%leaves.length);};
    actions([['‹ Earlier',()=>change(-1),'prev'],['Chapter 4',()=>thesis(4),'four'],['Next ›',()=>change(1),'next']],root.querySelector('[data-turn]'));
  }
  function hours(){
    const s=read();
    scene('Office hours',s.returned&&day()>s.returned?
      'Nora brought her paper back. A whole page on the one damp footprint she saw on the stairs. The last line is a question about the other foot.':
      'Nora has a page that begins “In this essay I will demonstrate.” The rest is blank. The back is covered with pencil marks and little pictures of the stairs.',[
      ['Ask about the back',()=>scene('On the steps','“I was trying to work out which way a person was going on the stairs. They’d left one wet footprint. You need two, don’t you?”',[
        ['Return the page back side up',()=>{write({returned:day()});mark('stairs','A paper came in blank on the front. All the writing had gone on the back.');
          scene('Office hours','“You want this? I thought this was just me thinking.” She takes the page away with both hands.',[exit]);},'hand'],
        ['The old instructions',enter('dig'),'dig']]),'backside'],
      ['Read the other papers',papers,'papers'],exit]);
  }
  function papers(){
    const s=read();
    const stack=[
      ['On crowds','All the people I asked agreed the lecture should end earlier. I asked them on the way out.','Who was still inside?','A second survey is stapled to the first. This one is from the ones who stayed.'],
      ['On water','I need to know whether a shell is occupied. Sometimes I have to wait.','How long did you give an empty shell to move?','The word “empty” has been replaced by “still for one minute.”'],
      ['On language','My father finishes my sentences for me. Sometimes I stop halfway just to hear what I was about to say.','What did he say the last time?','There are two answers in different handwriting. Neither sentence is finished.']
    ];
    const i=(s.paper||0)%stack.length,[title,line,reply,second]=stack[i],touched=s.returnDates?.[i];
    const body='<article class="cpus-sheet">'+fine(title+' · '+(i+1)+' / 3')+text(line)+
      (touched?'<aside>'+esc(reply)+'</aside>':'')+'</article>';
    show('Ungraded papers',body+(touched&&day()>touched?text(second):''),[
      !touched&&[reply,()=>{write({returnDates:{...s.returnDates,[i]:day()}});papers();},'ask'],
      ['Next paper',()=>{write({paper:(i+1)%stack.length});papers();},'next'],['A student is waiting',hours,'hours'],exit],'campus');
  }

  // The topmost syllabus is the newest. The ears and perforations at the
  // surface give away the four squares hiding a sheet in each layer.
  const layers=[
    [[1,2,6,7],'The last copy','Leave one sentence for the next person. Tell them where, in all that writing, you got stuck.','This hand is different. The letters run right across the old staple holes.'],
    [[13,14,18,19],'A carbon copy','Please turn the paper over. On the back, write the question you were asking before you had to come up with an answer.','The class has voted to dispense with margins. Most of the votes are written in the margins.'],
    [[10,11,15,16],'First draft','Fifteen pages. Double spaced. One inch on all sides. Reading list to follow.','They wrote their names beside the numbers. A thumbprint the color of the sea covers the word “follow.”']
  ];
  function dig(){
    const s=read(),i=s.layers||0;
    if(i===3)return rack();
    const [squares,title,line,remark]=layers[i],seen=s.sand||[];
    const clear=squares.every(n=>seen.includes(n));
    const root=show('Under the floor',fine(['By the loose board','Under a row of desks','At the original floor'][i])+
      (clear?'<article class="cpus-sheet">'+fine(title)+text(line)+'</article>'+text(remark):
        '<div class="cpus-grid" data-field></div>'+text('Brush the sandy squares. The pale corners are paper. Find all four parts of the same sheet.')),[
        clear&&[i===2?'Take the stack upstairs':'Lift the sheet',()=>{
          write({layers:i+1,sand:[]});if(i===2)mark('excavate','We brushed the same syllabus out of the ground three times. Every year somebody had written over a little more of it.');
          dig();
        },'lift'],
        i>0&&['The pages so far',rack,'rack'],exit],'campus');
    const field=root.querySelector('[data-field]');
    if(clear)return;
    const tiles=Array.from({length:20},(_,k)=>{
      const b=document.createElement('button');b.type='button';b.dataset.square=k;
      b.innerHTML='<canvas width="28" height="26" aria-hidden="true"></canvas>';
      b.onclick=()=>brush(k);
      field.append(b);return b;
    });
    function paint(k){
      const found=squares.includes(k),dug=seen.includes(k);
      A.tile(FarmPlacesArt.kit(tiles[k].querySelector('canvas')),k,squares.indexOf(k),dug,i);
      tiles[k].setAttribute('aria-label','Square '+(k+1)+(dug?found?' · paper':' · sand':found?' · pale corner':''));
      tiles[k].setAttribute('aria-pressed',String(dug));
    }
    function brush(k){
      if(seen.includes(k))return;
      seen.push(k);paint(k);write({sand:seen});
      if(squares.every(n=>seen.includes(n)))dig();
    }
    tiles.forEach((_,k)=>paint(k));
    let pointer;
    field.onpointerdown=e=>{pointer=e.pointerId;field.setPointerCapture(pointer);sweep(e);};
    function sweep(e){
      if(e.pointerId!==pointer)return;
      const tile=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-square]');
      if(tile&&field.contains(tile))brush(Number(tile.dataset.square));
    }
    field.onpointermove=sweep;field.onlostpointercapture=()=>{pointer=null;};
  }
  function rack(){
    const n=read().layers||0;
    const pages=layers.slice(0,n).reverse().map(([,name,line])=>'<article class="cpus-sheet">'+fine(name)+text(line)+'</article>').join('');
    show('Instructions for writing',pages||text('There are four clothespins on the line. Three have sand on them.'),[
      n<3&&['Back to the sand',dig,'brush'],
      n===3&&['The empty clothespin',syllabus,'next'],['To class',enter('class'),'class'],exit],'campus');
  }
  function syllabus(){
    const s=read();
    const root=show('On a fourth page',text('There are students sitting over the hole in the floor. You’ve got about a minute before one of them asks for the next draft.')+
      '<textarea aria-label="Your next instruction" rows="4" maxlength="420" placeholder="One instruction for the next class…"></textarea>',[
      ['Leave it on the lectern',()=>{
        const v=field.value.trim();if(!v){field.focus();return;}
        write({lesson:v,taught:0});enter('class')();
      },'write'],['Borrow Nora’s line',()=>{field.value='Turn your paper over. Start with the part nobody else was supposed to see.';field.focus();},'borrow'],
      ['Compare the old copies',rack,'stack'],exit],'campus');
    const field=root.querySelector('textarea');field.value=s.lesson||'';
  }
  function teach(){
    const s=read(),line=s.lesson||'Apply the formula. Show your work.';
    const opening=s.taught&&day()>s.taught?
      'Yesterday’s question is still on the board. Somebody who arrived early wrote another one underneath.':
      'The writing class is borrowing the room from statistics. The previous group has left two numbers on the board.';
    show('At the lectern',text(opening)+'<article class="cpus-sheet">'+fine('Today’s plan')+text(line)+'</article>',[
      ['Read it aloud',()=>{
        write({recited:true});scene('A minute in silence',s.lesson?'Nora turns her page over. Someone else asks if it matters which side was the front.':
          'A student has copied “Show your work” in the space where the work should be.',
          [['Take a question',aside,'aside'],['Rewrite the syllabus',syllabus,'change'],exit]);
      },'read'],
      ['Ask about the two numbers',aside,'aside'],
      ['The old syllabus',enter('dig'),'dig'],['Try out a different beginning',syllabus,'draft'],exit],'campus');
  }
  function aside(){
    write({taught:day()});mark('question','We went down to the water in the middle of a writing class.');
    scene('From the back',['“Seven out of fifteen. Ten out of seventeen. What are we counting?”',
      'There are tiny pictures of shells under the chalk tray. We put the syllabus face down.'],[
      ['Walk to the sea',enter('tide'),'tide'],['Use the blackboard',()=>P.slate('class'),'slate'],
      ['Were there any drawings?',rubbing,'rub'],exit]);
  }
  function rubbing(){
    const p=read().rubbing;
    if(!p)return scene('Under the chalk tray','A pencil, rubbed almost flat on one side. You could take a copy of something on a board.',[
      ['Take the chalk',()=>P.slate('class'),'chalk'],['The winter lab',enter('rink'),'north'],exit]);
    const root=show('The rubbing',canvas(184,108,'A tracing from your earlier blackboard')+
      text(p.id==='class'?'A page the size of the board, folded five times.':p.id==='meeting'?'All four ledges. The paper is nearly transparent.':'Traces from a university a long way north. The paper is very cold.'),[
      ['Look again at the board',()=>P.slate(p.id),'chalk'],['Start the class',teach,'teach'],exit],'campus');
    P.board(FarmPlacesArt.kit(root.querySelector('canvas')),p.id,p.marks,p.guides,p.data);
  }

  // A deliberately small, invented census with a reversal after pooling.
  // Never identify a crab solely by an animation or color cue.
  const pools=[['High ledge · shade',3,10],['High ledge · sun',1,5],['Low ledge · shade',4,5],['Low ledge · sun',9,12]];
  function pool(i){
    const s=read(),[name,count,total]=pools[i],seen=s.examined?.[i]||[],done=seen.length===total,copied=s.samples?.[i];
    const order=Array.from({length:total},(_,j)=>j).sort((x,y)=>FarmArt.noise(x,i+7)-FarmArt.noise(y,i+7));
    const occupied=k=>order.indexOf(k)<count;
    const next=pools.findIndex((_,j)=>!s.samples?.[j]);
    const root=show(name,canvas(166,50,'A tide pool beneath a rocky ledge')+
      (copied?text(count+' of '+total+' shells were occupied here. Mika’s pencil has almost gone through the paper.'):
        '<div class="cpus-grid cpus-shells" data-pool></div><p role="status"></p>'),[
      done&&!copied&&['Copy the count',()=>{
        write({samples:{...s.samples,[i]:true}});pool(i);
      },'copy'],
      copied&&next>=0&&['Look for '+pools[next][0].toLowerCase(),()=>{closeModal();FarmGame.walkTo({kind:'look',id:'pool-'+next});},'another'],
      copied&&next<0&&['Take the clipboard upstairs',enter('meeting'),'meeting'],
      ['Check the clipboard',()=>report(),'report'],exit],'campus');
    drawing(root,(a,n)=>A.shore(a,n,i%2===0),220);
    if(copied)return;
    const field=root.querySelector('[data-pool]'),note=root.querySelector('[role=status]');
    const label=()=>{note.textContent=seen.length?seen.filter(occupied).length+' crabs in '+seen.length+' shells checked. '+(total-seen.length)+' unchecked.':
      'Touch a shell to look underneath. Count the empty ones too.';};
    const buttons=Array.from({length:total},(_,j)=>{
      const b=document.createElement('button');b.type='button';b.dataset.shell=j;
      b.innerHTML='<canvas width="28" height="26" aria-hidden="true"></canvas>';
      b.onclick=()=>{
        if(seen.includes(j))return;
        seen.push(j);write({examined:{...s.examined,[i]:seen}});paint(j);label();
        if(seen.length===total)pool(i);
      };
      field.append(b);return b;
    });
    function paint(j){
      const checked=seen.includes(j),b=buttons[j];
      b.setAttribute('aria-label','Shell '+(j+1)+(checked?(occupied(j)?' · crab':' · empty'):' · unchecked'));
      b.setAttribute('aria-pressed',String(checked));
      A.shell(FarmPlacesArt.kit(b.querySelector('canvas')),j,checked,occupied(j));
    }
    buttons.forEach((_,j)=>paint(j));label();
  }
  function studyGroup(){
    write({jingQuestion:true});
    show('The study group',text('Mika says, “The whole hour I thought Jing was trying to get that old ThinkPad to work. Then I heard that little jingle and she was standing by the board.”')+
      '<article class="cpus-sheet">'+fine('Jing Lin · 林静 · philosophy')+
      text('Which of the crabs could have chosen either shell?')+
      '<aside>In pencil, at the bottom of the page, a very small Doctor.</aside></article>'+
      text('“We had an answer ready for everything except that.”'),[
      ['Go see Jing','jing-landing','jing'],['Back to the counts',()=>report(true),'counts'],exit],'campus');
  }
  function report(split=false,reply=''){
    const s=read(),all=pools.every((_,i)=>s.samples?.[i]);
    if(!all){
      const rows=pools.map(([name,v,n],i)=>[name,enter('tide'),'sample-'+i,s.samples?.[i]?v+' of '+n+' occupied':'Walk down to the ledge']);
      return show('Mika’s clipboard',text('Four little pools. At each height one gets the sun and the other stays in shadow.'),[...rows,exit],'campus');
    }
    function row(name,p,q){
      return '<div class="cpus-data"><small>'+name+'</small>'+[p,q].map(([k,n])=>
        '<span>'+k+' / '+n+'<i style="width:'+Math.round(100*k/n)+'%"></i></span>').join('')+'</div>';
    }
    const header='<div class="cpus-data"><small>Occupied</small><b>Shade</b><b>Sun</b></div>';
    const ledges=split?row('High',[3,10],[1,5])+row('Low',[4,5],[9,12]):row('Both',[7,15],[10,17]);
    const guess=(which)=>{
      if(!split)return report(true,'“That’s what we thought. Look at the same four pools, one ledge at a time.”');
      if(which===2){
        write({discussion:true});mark('tide','On each ledge more shells were occupied in the shade. Together the numbers went the other way.');
        return report(true);
      }
      report(true,which===1?'“At the high ledge, is one fifth more than three tenths?”':'“Yes. How many sunny shells came from the busy low ledge? Can we say why the crabs were there?”');
    };
    const answer=s.discussion?'Twelve of the seventeen sunny shells came from the busier low ledge. Ten of fifteen shaded shells were up high. Pooling flipped the comparison. We don’t know what the crabs prefer.':
      reply||'“What do we tell the class? Do the crabs prefer the sun or the shade?”';
    show('Four different pools',header+ledges+text(answer),[
      [split?'Combine the ledges':'Separate the ledges',()=>report(!split),'split'],
      !s.discussion&&['They prefer the shade',()=>guess(0),'shade'],!s.discussion&&['They prefer the sun',()=>guess(1),'sun'],
      !s.discussion&&['We can’t tell from these counts',()=>guess(2),'neither'],
      ['A question from Jing',studyGroup,'jing'],s.discussion&&['The note under the thesis',()=>thesis(5),'thesis'],
      ['Take the question to class',enter('class'),'class'],exit],'campus');
  }
  function sit(){
    const s=read();
    const root=show('At the water',canvas(166,77,'A line of light on the far side of the water')+
      text(s.marginDay?'I left a pencil on the page to keep my place. The window is open. I wonder if that was heavy enough.':
        'The water comes all the way up to the last set of footprints and stops there.'),[
      [s.blue?'Wait for the first light':'Watch it get dark',()=>{
        write({blue:!s.blue});sit();
      },'dark'],['Walk back upstairs',enter('office'),'office'],exit],'campus');
    drawing(root,(a,n)=>A.shore(a,n,false,s.blue),160);
  }
  function use(target){
    const k=typeof target==='string'?target:target.id,area=FarmGame.inspect().area?.slice(7);
    if(k.startsWith('pool-'))return pool(Number(k.at(-1)));
    const old=id=>()=>FarmLessons.use(id,FarmDay.time());
    const go={wayfinder:notebook,notices:()=>scene('Office hours','The room at the west end of the courtyard. If the chairs are all gone, come to the water.',[
      ['Go up to the office',enter('office'),'office'],['The long walk',enter('tide'),'shore'],
      ['Five to twelve','noon-arcade','west','Lunch is somewhere under the arches.'],['Office hours','noon-people','people'],exit]),
      drawer:()=>thesis(),schedule:hours,pigeon:papers,copier:old('copier'),'glass-pane':()=>pane(area),
      board:()=>P.slate('class'),plan:teach,trap:enter('dig'),rub:rubbing,papers,'drawer-label':rack,brush:dig,dry:rack,postcard,lesson:syllabus,
      join:()=>report(true),report,whiteboard:()=>P.slate('meeting'),agenda:()=>scene('An hour on the calendar','“Ten minutes on methods. Fifty minutes arguing about whether to leave the ledges in.”',[
        ['Put the cups on the table',()=>report(),'report'],['Leda and John','seminar','seminar'],exit]),tidemap:enter('tide'),sit,
      shortcut:P.snow,frost:()=>pane('shelves'),pucks:P.pucks,'rink-board':()=>P.slate('rink'),prints:()=>index(1),chalk:()=>P.slate('rink'),notes:notebook,
      index:()=>index(),books:()=>index(2),tea:()=>scene('Cold tea','The books are still warm under the lamp. The cup has gone cold. A thin skin of ice has formed along the inside of the glass.',[
        ['Look through the window',()=>pane('shelves'),'look'],['Open the notebook',notebook,'book'],exit]),
      'glass-board':()=>P.slate('glass'),light:stars,cold:enter('snow'),sea:enter('tide'),both:letter,slip:letter};
    go[k]?.();
  }
  FarmLife.register({'campus-notebook':notebook});
  return {has,locals,make,meet,use,read,write,notebook};
})();
