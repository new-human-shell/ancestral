/* First-person entries for the two sides of one week. An afternoon
   can be finished alone. Neither story waits for the other player. */
'use strict';
window.FarmHoursDays=H=>{
  const {s,mine,write,save,focus,active,other,who,day,dates,go,current,names,play,card,base,keys,tools,
    draw,copy,touch,fill,leave,present,note,phone,switcher,shelf}=H;
  const {event,get,set,fine,text}=FarmPage;
  const art=FarmHoursArt;
  const ramya=(key=focus())=>key==='ramya';
  const r=()=>mine('ramya'),m=()=>mine('mei');
  const formats=['Read the first printing','Read the note in the margin','Read them both'];
  const titles=['The bus came back for her.','She came back for the bus.','For a moment both of them waited.'];
  const phrases=[['等我！','Děng wǒ!','Wait for me!'],['等一下！','Děng yíxià!','Wait a second!'],['给你！','Gěi nǐ!','This is for you!']];
  const cast={jo:'Jo',bea:'Bea',cal:'Cal',tess:'Tess',june:'June',olive:'Olive',lin:'Lin',sid:'Sid',kit:'Kit',mara:'Mara'};
  const to=(k,label='Walk to '+names[k],id='to-'+k,caption)=>[label,go(k),id,caption];
  const again=['Return to the tin',shelf,'tin'];
  const heard=()=>Object.keys(m().sound||{}).length;
  const handoff=(k=focus())=>mine(other(k)).notes||[];
  const pick=(rows,k)=>rows[day(k)];
  function start(k){
    const q=mine(k);
    if(q.done)return ramya(k)?'The first time I watch my own subtitles I’m watching for mistakes. This time I’d like to watch the picture.':
      'Somewhere in town a woman is singing the first part of my tune. If I pass her again I’m going to sing the other part.';
    return pick(ramya(k)?[
      'I’d set Tuesday aside to read. At seven June slipped a strip of film under the door. A girl in an enormous coat waits on the curb. I keep thinking about the space beside her.',
      'Cal says there’s a button for subtitles. He hasn’t found the button for putting them in the right place. I’ll stop by the reading room.',
      'They’ve put chairs under the pear trees. There’s something lovely about the few minutes when the sky is just dark enough and the screen is still blue.'
    ]:[
      'Somebody called “等等我！” at the bus stop. I’ve spent the whole morning singing it. If I walk into town with my little recorder I can probably work out where I got the other three notes.',
      'I sang the first bit into a paper cup. The bottom fell out. I think it’s time to visit the little room behind the music shop.',
      'I saw a line of moths going to the movies. There’s a light at every tree and a little white square at the end. I wonder how much of it they can hear.'
    ],k);
  }
  function guide(k=focus()){
    const q=mine(k),which=day(k),R=ramya(k);
    const task=(place,title,hint,id)=>({place,title,hint,id});
    if(q.done)return task('home','Sit beside the tin','The little red tin between the two cups. It opens from either side.','shelf');
    if(which===2)return task('garden',R?'Pick the audience':'Listen under the trees',
      'Walk east past IHOP, between the pear trees. The white screen is right in the middle. I can keep my part for just one person if I want.','screen');
    if(R){
      if(!q.print)return task('panera','Find the first printing','Bea saved the newspaper for me. It’s on the counter by the bread at Panera.','bread');
      if(q.title==null)return task('reading','Read the margin','The reading room is on the south side of Main Street. I want to hold the two copies up to the light at the margins desk.','margins');
      if(which===1&&!q.patched)return task('reading','Repair the captions','Cal brought his little Linux box. The captions machine is at the right of the reading room.','machine');
      if(which===1&&q.cut==null)return task('reading','Choose the final line','At the proof table by the door I can decide who says the last line.','proof');
    }else{
      if(!q.sound?.bus)return task('town','Record the bell','The bus is outside the preschool. I can record its little two-note bell while the doors are still open.','bus');
      if(heard()<2)return task('panera','Catch another sound','Jo’s coffee cups at Panera. Or Lin’s register at H-E-B. Or the short order bell at IHOP. One more sound will do.','coffee');
      if(q.call==null)return task('sound','Ask Olive about the call','I can ask Olive on Main Street, or listen to her message at the sound studio. It’s the poster on the left by the door.','poster');
      if(which===1&&!q.tune)return task('sound','Finish the eight beats','I kept a seat in the sound studio. The keyboard is between the two windows.','duet');
      if(which===1&&q.take==null)return task('sound','Who gets the second voice?','The headphones are at the front of the studio. The old tape and my new tune fit on two tracks.','bench');
    }
    return task('home','See what she left me','On my way home I can stop for groceries, visit friends or steal a little time in a booth. The kettle in my kitchen will wait.','kettle');
  }
  const doneToday=()=>guide().id==='kettle';
  function label(id){
    return ({work:ramya()?'The empty place beside me':'A spare five minutes',bread:ramya()?'A paper by the bread':'Jo’s bread',coffee:'Cups and spoons',
      clock:'Clock and directions',bus:ramya()?'The same yellow bus':'The sound of the door',art:'A listening game',toys:'Paper mittens',
      groceries:'A small errand',checkout:'Lin’s register',bbq:'Behind the swinging door',pharmacy:'A row of paper bags',
      order:'The little bell',booth:'An hour to myself',ketchup:'An empty seat'})[id];
  }
  function details(title,line,choices=[],paint){
    const root=card(title,'An open page in my notebook',text(line),choices);
    draw(root,paint||((a,n)=>art.notes(a,n,focus())));
  }
  function cue(){return to(guide().place,guide().title,'next',guide().hint);}
  function advice(){details('Where I was going',guide().hint,[cue(),['All my plans',phone,'phone']]);}
  function latest(){
    const q=handoff().at(-1);
    if(q)return who[other()]+' · '+q;
    return ramya()?'June · Have you got a minute?':'Jo · The tall cup is back.';
  }
  function inbox(){
    const q=mine(),R=ramya(),lines=handoff();
    const notes=R?[
      ['June','Have you got a minute? The school found a film with no sound and a caption with no film.'],
      ['Bea',q.print?'Did I tell you who wrote the note in the margin? I should have. I think it was me.':'I’ve got the early edition. Meet you where they sell the bread.'],
      ['Cal',q.patched?'The caption waits for the glove now. Don’t move the mouse. The bunny will come back.':'You’re still on Linux? Wonderful. I have a surprise for you.']
    ]:[
      ['Jo',q.sound?.cups?'I’ve kept that cup out. I want it to meet the one I have at home.':'The tall cup is back. It makes a noise when I stack it.'],
      ['Olive',q.call!=null?'If you need me to sing it twice you’re out of luck. I sing it differently every time.':'Are you looking for me? I left a note behind the poster in the recording booth.'],
      ['Kit','I can see all the way down the street from this seat. Let me know when to pull the cord.']
    ];
    const root=card('In my pocket','A little letter with the date on top',fine('Messages in this story')+
      [...notes,...lines.map(line=>[who[other()],line])].map(([name,line])=>fine(name)+text(line)).join(''),[cue()]);
    draw(root,(a,n)=>art.notes(a,n,focus(),'LETTERS'));
  }
  function bag(){
    const q=mine(),list=[];
    if(q.print)list.push('The early newspaper, folded to page nine.');
    if(q.title!=null)list.push('The first caption · '+titles[q.title]);
    if(q.patched)list.push('A printout from the time I fixed a film with the help of a rabbit.');
    if(q.sound)list.push('Tape · '+Object.keys(q.sound).map(k=>sources[k].name).join(', '));
    if(q.call!=null)list.push(phrases[q.call].join(' · '));
    if(q.tune)list.push('A tune with room for a second voice.');
    if(q.invite)list.push('A place for '+cast[q.invite]+' if there’s a show.');
    if(q.goods)list.push(q.goods.map(i=>groceries[i]).join(' · '));
    if(q.break!=null)list.push(breaks[focus()][q.break][2]);
    const root=card('Before I forget','The shopping bag and the things in it',list.length?list.map(text).join(''):text('I turned out both pockets. A key, a pen and a very small sock.'),[
      cue(),to('heb','Pick something up','shop'),to('ihop','An hour to myself','break')]);
    draw(root,(a,n)=>art.bag(a,n,q.goods||[]));
  }
  function kettle(){
    const q=mine(),R=ramya(),lines=handoff();
    const ready=doneToday(),k=day();
    const root=card('Two cups, one key','My place in the kitchen this morning',
      text(q.done?'The kettle has gone quiet. There’s a ring on the table where somebody set down the hot end of the reel.':
        ready?R?'I could leave the paper flat, the way she likes it. I want to write something to her in the margin.':
          'I wish I knew how to leave somebody a tune on a piece of paper. Oh. Right. I’ll sing it into the answering machine.':
        start(focus()))+(lines.length?fine('From '+who[other()])+text(lines.at(-1)):'')+
      (!ready?fine(guide().hint):''),[
        ready&&['Leave a note for '+who[other()],handover,'note'],
        !ready&&cue(),q.done&&['The tin between the cups',shelf,'tin'],
        to('town','Down the lane','street'),['Ask her about her day',switcher,'switch']]);
    draw(root,(a,n,d)=>art.kettle(a,n,d,s()));
  }
  function handover(){
    if(!doneToday())return kettle();
    const k=focus(),q=mine(),i=day();
    const options=ramya()?[
      ['She’s holding something red. Could you listen for the word “mitten”?','I can’t tell which one of them waited. Can you?'],
      ['Will you sit next to me when they turn the lights out?','If you want to watch it here instead I’ll tell them we’ve got plans.']
    ]:[
      ['I never noticed how much of a song is the wait before it starts. Leave me a gap?','The bell is a lot quieter than you remember. I kept a cup too.'],
      ['I left the second earphone on your pillow.','I’ll save a place under the pear tree. Bring both sweaters.']
    ];
    function send(choice){
      if(!doneToday()||!write({day:i+1,notes:[...(q.notes||[]),options[i][choice]],replies:[...(q.replies||[]),choice]}))return;
      event('hours-note-'+k+i,who[k]+' had left a note for '+who[other()]+' on the way out.');
      go('home')();
      const root=card('On the other side of the page','One page folded over the next',text(options[i][choice])+fine('It will be here when '+who[other()]+' walks in.'),[
        ['See the morning as '+who[other()],switcher,'switch'],
        ['My next page · '+dates[i+1],kettle,'next'],['Stop here for now',()=>closeModal(),'pause']
      ],false);
      draw(root,(a,n)=>art.notes(a,n,k,i?'SATURDAY':'THURSDAY'));
    }
    const root=card('Leave it where she’ll look','The little folded note',text('From '+who[k]+' · '+dates[i]),options[i].map((line,j)=>[line,()=>send(j),'note'+j]));
    draw(root,(a,n)=>art.notes(a,n,k,'TO '+who[other()].toUpperCase()));
  }


  // Ramya. The two reports are in the same hand, twenty years apart.
  function newspaper(){
    const root=card('Page nine','A rolled edition, a bus timetable and one glove',
      text(r().print?'Bea kept this one in the boot of her car. The corner is a road map of coffee shops.':
        'Bea rummages with one hand while she holds her place in today’s crossword with the other. “Seven down. A film, four letters.”')+
      text('“Reel?” She hands it to me. “Well, that was a coincidence.”')+
      fine('BEA · School news · THE BUS CAME BACK FOR HER.'),[
        !r().print&&['Accept the early edition',()=>{
          write({print:true});event('hours-news','Bea had saved a film from the school bus stop.');
          details('Pencil marks','There’s something else written up the side. I always take my glasses off for this part. It makes me feel like a proper scholar.',[to('reading','The margins desk','next')]);
        },'take'],r().print&&to('reading','The margins desk','next'),['Ask Bea to come on Saturday',()=>invite('bea'),'invite']
      ]);
    draw(root,(a,n)=>art.notes(a,n,'ramya','PAGE 9'));
  }
  function margins(){
    if(!ramya())return details('An old paper','The girl at the bus stop is holding her breath. I discover I’ve been holding mine too.',[['Turn the film by hand',viewer,'film']]);
    if(!r().print)return details('The light table','The note fits exactly along one side of an early edition. Bea said to meet her at Panera.',[to('panera')]);
    if(r().aligned)return readings();
    const goal=[2,5,3],offset=[4,2,5];let selected=0;
    const root=card('Three folds','Turn the sheets over the lamp. Line up the red bars with their green marks.',keys+base+tools);
    function turn(by){offset[selected]=(offset[selected]+by+8)%8;refresh();}
    function refresh(){
      const ok=goal.every((x,i)=>x===offset[i]);
      fill(root,['Left','Middle','Right'].map((name,i)=>[name,()=>{selected=i;refresh();},'col'+i]),'.hours-keys',['col'+selected]);
      copy(root,fine('Red line '+(offset[selected]+1)+' · Green mark '+(goal[selected]+1))+
        text(ok?'The folds have disappeared. There’s a sentence running all the way across the cuts.':
          'I want to read the marginal note against the print. Slide each red line between its two green marks.'));
      fill(root,[['Slide up',()=>turn(-1),'up'],['Slide down',()=>turn(1),'down'],
        ok&&['Read across the cuts',()=>{write({aligned:true});readings();},'read']]);
    }
    refresh();
    const c=draw(root,(a,n)=>art.fold(a,n,offset,goal,selected));
    touch(c,(x,y)=>{selected=Math.max(0,Math.min(2,Math.floor((x-18)/44)));offset[selected]=Math.max(0,Math.min(7,Math.floor((y-14)/8)));refresh();});
  }
  function readings(){
    const q=r(),root=card('One word in pencil','The print and the margin side by side',
      fine('Printed in the morning edition')+text('The bus came back for her.')+
      fine('Added later, in pencil')+text('She came back for the bus.')+
      text('I’ve spent whole evenings on the opening of Genesis, writing another very small “or” in the margin. I wonder how often I’ve counted two copies of the same mistake as witnesses.')+
      (q.title!=null?fine('On my proof · '+titles[q.title]):''),[
        ['Look inside the film',viewer,'film'],
        ...formats.map((v,i)=>q.title==null&&[v,()=>{
          write({title:i});event('hours-margin','Ramya kept a tiny “or” in the margin of the morning edition.');
          details('Until Thursday',i===2?'The last line is something neither version says. It fits entirely inside the space they leave each other.':
            'I’ve copied the other sentence on the back of the card. If I change my mind I can turn the card over.',[cue(),to('heb','Something for the projector','shop')]);
        },'caption'+i,titles[i]]),q.title!=null&&cue()
      ]);
    draw(root,(a,n)=>art.fold(a,n,[2,5,3],[2,5,3],1));
  }
  const frames=[
    'A child in a very long coat. She has one mitten on.',
    'The bus approaches. She steps off the curb before it stops.',
    'It opens its door. Nobody steps down.',
    'Two red thumbs, each pointing the other way. There’s somebody inside the bus.',
    'The doors close again. The child is on the same side of the road.',
    'She waves, and the bus goes on without her.'
  ];
  function viewer(){
    let pos=0,running=false;
    const root=card('The hand crank','Six shots from a short silent film. Turn the crank either way.',
      keys+base+tools,[ramya()&&r().aligned&&['To the margin',readings,'margin']]);
    function move(j){running=false;pos=(Math.floor(pos/12)+j+6)%6*12+5;refresh();}
    function refresh(){
      const i=Math.floor(pos/12);
      fill(root,[['‹ Back',()=>move(-1),'prev'],[running?'Pause':'Play',()=>{running=!running;refresh();},'run'],['Ahead ›',()=>move(1),'next']],'.hours-keys');
      copy(root,fine('Shot '+(i+1)+' / 6')+text(frames[i]));
      fill(root,[i===3&&!mine().mitten&&['Hold the picture still',()=>{
        running=false;write({mitten:true});event('hours-gloves','Two left hands were reaching in opposite directions.');
        details('The fourth picture','I keep expecting one hand to draw away empty. Watch those thumbs. Somebody is giving something back.',[
          ['Wind it again',viewer,'again'],cue()]);
      },'hold'],mine().mitten&&['A note on the two mittens',()=>details('On the back of the ticket',
        '“We thought it was the same mitten going back and forth.” I leave a little drawing of two thumbs, facing away from each other.',[cue()]),'mittens']]);
    }
    refresh();const c=draw(root,(a,n)=>{
      art.film(a,n,pos);
      if(running&&(pos=(pos+1)%72)%12===0)refresh();
    },75);
    touch(c,x=>move(x<84?-1:1));
  }
  function machine(){
    if(!ramya())return details('A new use for the space bar','It starts the film and pauses my recording. I make a label for the bar. BOTH.',[['Turn the crank',viewer,'film']]);
    const q=r();
    if(!day())return details('Tomorrow’s surprise','Cal put a piece of paper over the screen. “Don’t turn this on till I’m here. It ran away last time.”',[cue()]);
    if(q.patched)return proof();
    const root=card('A problem with time','Cal’s subtitle system under Linux',fine('Linux · Willow Street · 7:10')+
      text('The picture stays put. The subtitles move a little farther to the right each time. Cal has helpfully left me a note saying THIS DID NOT HAPPEN YESTERDAY.')+
      text('I press a key. A rabbit walks across all three lines at once. Oh. My screen saver.'),[
        ['Slide the three captions',sync,'sync'],
        ['Let the rabbit finish',()=>{
          write({bunny:true});
          details('Give him a minute','He stops at the end of the sentence. He’s washing his face with both hands. This took me a whole Sunday to get right.',[['Now line up the words',sync,'sync']],(a,n)=>art.rabbit(a,n));
        },'bunny']
      ]);
    draw(root,(a,n)=>art.captions(a,n,[3,7,4],[1,4,7],0));
  }
  function sync(){
    const goals=m().replies?.[0]===0?[1,5,8]:[1,4,7],values=[3,7,4];
    const assisted=r().goods?.includes(1);
    let i=0;
    if(assisted)values[0]=goals[0];
    const root=card('A word at the right time','A track for each subtitle. Slide the red bars into the empty rectangles.',keys+base+tools);
    function change(by){values[i]=(values[i]+by+9)%9;refresh();}
    function refresh(){
      const ok=goals.every((v,j)=>v===values[j]);
      fill(root,['Bus','Hands','Wave'].map((v,j)=>[v,()=>{i=j;refresh();},'row'+j]),'.hours-keys',['row'+i]);
      copy(root,fine('Caption '+(values[i]+1)+' · Picture '+(goals[i]+1))+
        text(ok?'The mitten meets the word “mitten” on the same frame.':m().replies?.[0]===0?
          'I left Mei a little silence at the beginning of the second line. Slide each caption until the word lands in its box.':
          'Select a line. Slide the red caption into the box that marks its picture.')+
        (assisted?fine('The tape from Lin holds the first line up to the light.'):''));
      fill(root,[['Earlier',()=>change(-1),'early'],['Later',()=>change(1),'late'],
        ok&&['Print a proof',()=>{
          write({patched:[...values]});play([0,4,9]);event('hours-captions','Ramya moved one line. The next mitten arrived on time.');proof();
        },'ok']]);
    }
    refresh();const c=draw(root,(a,n)=>art.captions(a,n,values,goals,i));
    touch(c,(x,y)=>{
      if(y<20||y>76)return;i=Math.min(2,Math.floor((y-20)/17));
      values[i]=Math.max(0,Math.min(8,Math.round((x-30)/13)));refresh();
    });
  }
  const endings=['“I waited for her.”','“I was on my way back.”','[A glove changes hands.]'];
  function proof(){
    if(!ramya())return viewer();
    const q=r();
    if(!q.patched)return machine();
    const root=card('Who’s speaking?','The mitten in the fourth shot',fine('My first line')+text(titles[q.title])+
      (q.cut!=null?text(endings[q.cut]):text('I had a whole monologue ready for her. It turns out she’s on the screen for just long enough to get out five words.'))+
      (q.mitten?fine('The left thumb belongs to the hand inside the bus.'):'')+
      (m().call!=null?fine('From Mei · '+phrases[m().call].join(' ')):''),[
        ...['The driver','The child','Let us see the gesture'].map((v,i)=>q.cut==null&&[v,()=>{
          write({cut:i});details('A line in the dark','I’ve tucked a beetle-sized “or” in among the names at the end, in case anybody wants to ask.',[cue(),to('ihop','Read for pleasure','break')]);
        },'cut'+i,endings[i]]),
        q.cut!=null&&cue(),['One more look',viewer,'film']
      ]);
    draw(root,(a,n)=>art.film(a,n,39));
  }


  // Mei. First take the town apart by ear, then put the parts together
  // in a different order. All the recordings are little generated motifs.
  const sources={
    bus:{name:'Bus bell',place:'town',pair:[2,1],notes:[0,7,4,null],line:'I ask Kit if I can hear the door once without the engine. He closes it before he remembers I’m still outside.'},
    cups:{name:'Two cups',place:'panera',pair:[1,3],notes:[9,7,null,9],line:'Jo has set two cups aside. Apparently the chipped one is in tune with something. We try a spoon and then a whole drawer of lids.'},
    register:{name:'Lin’s register',place:'heb',pair:[3,2],notes:[7,null,7,9],line:'Lin rings up an apple, puts it back and pretends to be a customer who only wants to know what time they close.'},
    bell:{name:'Order up',place:'ihop',pair:[1,1],notes:[12,4,0,null],line:'Mara lets me sit by the little silver bell. We take a picture of her finger an inch above it. I call it a rest.'}
  };
  function tuneSource(id){
    const q=sources[id];
    if(ramya())return details(q.name,({
      bus:'From here it looks smaller than it did on the film. I walk around to the other side and look at it through the windows.',
      cups:'Two cups with a space between them. Mei spent ten minutes explaining to me why this was funny. I kept asking her to start over.',
      register:'The register is keeping better time than the film. I write down the little error message on the receipt.',
      bell:'A bell goes off before I can tell Mara I’m still deciding. She waits anyway.'
    })[id],[[id==='bus'?'Watch the old film':'What was I doing?',id==='bus'?viewer:phone,'again']]);
    let tuning=[0,0],help=false;
    const same=()=>q.pair.every((v,i)=>v===tuning[i]);
    if(m().sound?.[id])return details(q.name,q.line,[['Hear it again',()=>play(q.notes),'play'],cue()],(a,n)=>art.signal(a,n,q.pair,q.pair));
    const root=card(q.name,'A pocket recorder with two frequency dials',base+keys+tools);
    function dial(i){tuning[i]=(tuning[i]+1)%4;refresh();}
    function refresh(){
      copy(root,fine('Gold '+q.pair.map(v=>v+1).join(' · ')+'   /   Green '+tuning.map(v=>v+1).join(' · '))+
        text(same()?'One line. I hold my breath while I press the little red button.':
          help?'Turn each dial until its number matches the one above it in gold. Each dial has four positions.':
          'I can hear a lower sound and a higher one. Turn the two dials to fit the green wave over the gold one.'));
      fill(root,[['Low · '+(tuning[0]+1),()=>dial(0),'low'],['High · '+(tuning[1]+1),()=>dial(1),'high']],'.hours-keys');
      fill(root,[same()&&['Keep the sound',()=>{
        write({sound:{...m().sound,[id]:true}});play(q.notes);event('hours-sound-'+id,'Mei kept a few seconds of '+q.name.toLowerCase()+'.');
        details(q.name,q.line,[['Play it back',()=>play(q.notes),'again'],cue(),to('sound','Open my tape box','box')],(a,n)=>art.signal(a,n,q.pair,q.pair));
      },'record'],!same()&&['Listen',()=>{play(q.notes);help=true;refresh();},'listen']]);
    }
    refresh();const c=draw(root,(a,n)=>art.signal(a,n,q.pair,tuning));
    touch(c,(x,y)=>{if(y>46)dial(x<84?0:1);});
  }
  function tapeBox(){
    if(ramya())return details('On the other side of the glass','Mei’s handwriting on a piece of tape. She’s drawn two little circles on it in case anyone forgets which way up it goes.',[cue()]);
    const heard=m().sound||{};
    const root=card('Down the street by ear','The four sounds and their places',text('If I close my eyes I can hear which door I just came in through.'),[
      ...Object.entries(sources).map(([id,q])=>heard[id]?['▶ '+q.name,()=>play(q.notes),id]:to(q.place,'Record · '+q.name,id)),
      m().tune&&['The eight beats',bench,'bench'],cue()]);
    draw(root,(a,n)=>art.map(a,n,current().slice(6),guide().place));
  }
  const pulses=[0,2,4,7,9];
  const notes=q=>q.map(x=>x==null?null:pulses[x]);
  const interval=[2,0,4,0,2,1,4,1];
  function listening(){
    const k=focus();
    let face='bus',signal=0,rows=[];
    const root=card('Eyes open, eyes shut','A bus and a cup. Only the picture changes.',
      text(ramya()?'Tess asks me if it’s possible to hear a picture. I hand her my glasses.':
        'I ask Pip and Daisy to guess what they’re hearing. What if I hold up a different picture and play them the same three notes?')+keys+base+tools);
    function tryIt(){
      play(sources[signal===0?'bus':'cups'].notes);
      rows.push({face,signal,pip:face,daisy:signal===0?'bus':'cups'});rows=rows.slice(-5);refresh();
    }
    function refresh(){
      const useful=rows.some(a=>rows.some(b=>a.signal===b.signal&&a.face!==b.face));
      fill(root,[[face==='bus'?'Show cups':'Show bus',()=>{face=face==='bus'?'cups':'bus';refresh();},'picture'],
        [signal?'Play bell':'Play cups',()=>{signal^=1;refresh();},'sound']],'.hours-keys');
      copy(root,fine('Picture · '+face+'     Tape · '+(signal?'cups':'bell'))+
        rows.map(o=>text((o.signal?'Cups':'Bell')+' with '+o.face+' · Pip says '+o.pip+', Daisy says '+o.daisy+'.')).join(''));
      fill(root,[['Ask them',tryIt,'test'],useful&&['Compare the same sound',()=>{
        write({study:rows});event('hours-listen-'+k,who[k]+' played the same three notes to two children.');
        details('The important question','Pip was following the picture. Daisy was following the sound. “Well,” says Pip, “you didn’t say which game we were playing.”',[
          cue(),to('garden','See the projection screen','garden')]);
      },'compare']]);
    }
    refresh();draw(root,(a,n,d)=>{
      if(face==='bus')art.film(a,n,17);else art.kettle(a,n,d,{});
    });
  }
  function call(){
    if(ramya())return viewer();
    if(!m().sound?.bus||heard()<2)return details('On the back of the poster','Olive wants a bell and one other sound to sing over. I can borrow one almost anywhere in town.',[cue()]);
    if(m().call!=null)return details(phrases[m().call][0],phrases[m().call].slice(1).join(' · '),[cue(),['The other sounds',tapeBox,'box']]);
    const root=card('Just as the doors were closing','The child and the bus window',text('Olive calls it out once and immediately sings it a different way. “It might’ve been all three. By the end of the route I was singing with her.”')+
      text('I want to sing one of these in Chinese first. Which line fits this picture?')+
      (r().title!=null?fine('On Ramya’s paper · '+titles[r().title]):''),phrases.map((line,i)=>[line[0]+'   '+line[2],()=>{
        write({call:i});play([[4,0,7],[0,7,9],[4,7,0]][i]);event('hours-call','Mei gave the first line to Olive. She sang it right back.');
        details(line[0],line[1]+' · '+line[2]+'   I have it now. As soon as I press stop, Olive gives me the best take of the day.',[cue(),to('school','Try it with the children','test')]);
      },'call'+i,line[1]]));
    draw(root,(a,n)=>art.film(a,n,30+Math.floor(n/8)%14));
  }
  function compose(){
    if(ramya())return details('A song on a scrap of paper','I only recognize the little line where she’s told me to come in. I start too early and we both have to stop.',[cue()]);
    if(m().call==null||!day())return details('Thursday morning','I’ll need the little line from Olive to get started. And a clear morning with room to try it out.',[cue()]);
    if(m().take!=null)return bench();
    const values=m().tune?.slice()||[...interval];
    if(!m().tune&&r().replies?.[0]===0)values[2]=null;
    const root=card('Eight little boxes','Eight notes on a stave. Tap a column to cycle from low to high and through a rest.',keys+base+tools);
    let at=-1,step=0;
    function change(i){
      at=-1;const v=values[i];values[i]=v==null?0:v===4?null:v+1;
      if(values[i]!=null)play([pulses[values[i]]]);refresh();
    }
    function listen(){play(notes(values));at=0;step=0;}
    function refresh(){
      fill(root,values.map((v,i)=>[(i+1)+' · '+(v==null?'–':['Do','Re','Mi','Sol','La'][v]),()=>change(i),'tone'+i]),'.hours-keys');
      copy(root,fine(phrases[m().call].join(' · '))+
        text('Each box is one beat. Tap to change its note. A line is a rest.')+
        (r().replies?.[0]===0?fine('A space for the red mitten, just where Ramya asked for it.'):''));
      fill(root,[['Hear it',listen,'play'],['Turn it around',()=>{values.reverse();refresh();listen();},'flip'],
        ['Keep this take',()=>{
          if(values.every(x=>x==null))return copy(root,text('That’s exactly the sound of the studio when I leave. One note at least?'));
          write({tune:[...values]});event('hours-score','Eight beats of Mei’s own music, saved in her little tape box.');bench();
        },'keep']]);
    }
    refresh();const c=draw(root,(a,n)=>{
      art.melody(a,n,values,at);
      if(at>=0&&++step%3===0&&++at===8)at=-1;
    },60);
    touch(c,x=>change(Math.max(0,Math.min(7,Math.floor((x-8)/19)))));
  }
  function bench(){
    if(ramya())return intermission();
    const q=m();
    if(!q.tune)return compose();
    const root=card('Two tracks','Mei’s melody on an eight-beat stave',text(q.take==null?
      'Jo offered to sing harmony. She’d like to keep that recording just for the two of us. I have everything I need to make another one on my own for Saturday.':
      q.take===0?'The second part is a cup. The part I sing has to dodge it.':'Jo has her own copy. We’ll keep that little third above the tune for ourselves.'),[
        ['My part',()=>play(notes(q.tune)),'play'],
        q.take!==0&&['Jo and me · just here',()=>play(q.tune.flatMap(v=>v==null?[null,null]:[pulses[v],pulses[v]+3])),'jo'],
        q.take==null&&['Keep the cup duet',()=>{write({take:0});bench();},'cup'],
        q.take==null&&['A private duet with Jo',()=>{write({take:1});bench();},'private'],
        q.take==null&&['Change my part',compose,'edit'],q.take!=null&&cue()
      ]);
    draw(root,(a,n)=>art.melody(a,n,q.tune,Math.floor(n/2)%8),90);
  }


  // A few things to do for no reason at all. The object comes home, or
  // into the project, only if somebody chose it in that person's day.
  const groceries=['Two mandarins','Paper tape','A bag of rice','A purple doughnut','Postcards','One red mitten'];
  function market(){
    const q=mine(),R=ramya();
    if(q.goods)return bag();
    let goods=[...(q.pick||[])];
    const root=card('Room for three things','A wooden crate. Choose the things that should come home.',keys+base+tools);
    function add(i){
      const had=goods.indexOf(i);
      if(had!==-1)goods.splice(had,1);else if(goods.length<3)goods.push(i);
      write({pick:goods.slice()});refresh();
    }
    function refresh(){
      fill(root,groceries.map((name,i)=>[name,()=>add(i),'item'+i]),'.hours-keys',goods.map(i=>'item'+i));
      copy(root,fine('In the bag · '+goods.length+' / 3')+text(R?
        'Cal needs paper tape. The other things are up to me. Lin has set one red mitten out in the fruit aisle.':
        'Rice in a little tin makes a fine drum. I have a good reason to get everything else too. I’ll think of it in a minute.')+
        (goods.includes(5)?fine('“Lost and found,” says Lin. “Found just now, by you.”'):''));
      fill(root,[goods.length&&['Take the bag home later',()=>{
        write({goods:goods.slice(),pick:[]});event('hours-bag-'+focus(),who[focus()]+' set three places on the counter and left the bag on the floor.');
        details('The weight of it',goods.includes(0)?'I put a mandarin in each pocket. I can tell how fast I’m walking by the sound they make against my keys.':
          'Lin tears off the receipt very slowly. “See? This little picture is your bag.” It looks like a map.',[cue(),['See what I’m carrying',bag,'bag']]);
      },'take']]);
    }
    refresh();draw(root,(a,n)=>art.bag(a,n,goods));
  }
  const breaks={
    ramya:[
      ['Read another chapter','The chapter is all footnotes. The smallest one says “for a fuller account see above.” I look up. Mara has brought me pancakes.','A folded corner at a very good sentence.'],
      ['Put on the director’s commentary','The director spends fourteen minutes talking about the window behind the main character. At last. Somebody has asked him about the window.','A drawing of a window in Mara’s handwriting.'],
      ['Watch my screen saver','I gave him a friend on Tuesday. They’ve already eaten every icon on my desktop except the trash.','Two very round rabbits.']
    ],
    mei:[
      ['Sing the part nobody hears','There’s a woman who sings one note in the back of the chorus. I wait all the way through the second act to sing it with her.','One very long note.'],
      ['Watch a video in Chinese','I send the cat part to Jo. She sends it back with a circle around the other cat. I have to start over from the beginning.','The name of the cat behind the cat.'],
      ['Order exactly what I want','Nothing on the side. No second fork. A hot plate the size of an umbrella. I’m still here when Mara comes back from her break.','Mara’s little drawing of an umbrella.']
    ]
  };
  function intermission(){
    const k=focus(),root=card('An entire booth','The book I brought and the cup I ordered',text(ramya()?
      'Mara has put a menu on the opposite seat. No one will ask if it’s taken. I like her very much.':
      'I had time on my hands and no reason to be early. I’ve forgotten how nice it is to arrive somewhere by myself.'),
      breaks[k].map(([title,line],i)=>[title,()=>{
        write({break:i});event('hours-break-'+k,who[k]+' kept the ordinary part of the morning to herself.');
        if(k==='mei'&&i===0)play([null,null,null,null,12]);
        details(title,line,[['A little longer',intermission,'again'],cue()],k==='ramya'&&i===2?(a,n)=>art.rabbit(a,n):undefined);
      },'rest'+i]));
    draw(root,(a,n)=>art.notes(a,n,k,'IHOP'));
  }
  function coats(){
    const k=focus(),root=card('In front of the hooks','A different outfit for every part of the day',
      text(ramya()?'I once wore the jacket over these pajamas all day. The only person to ask about it was three years old.':'I can tell what I was doing the last time I wore each one by what I find in the pockets.'),
      (ramya()?['Bunny pajamas','The navy jacket','The red sweater']:['My old T-shirt','The green coat','A little purple']).map((name,i)=>[name,()=>{
        write({outfit:i});closeModal();FarmGame.recast();
      },'wear'+i]));
    draw(root,(a,n,d)=>art.intro(a,n,d,k,day()));
  }
  function invite(k){
    if(mine().done)return details(cast[k],'“I put the ticket in my book. I always know where to find it.”',[cue()]);
    write({invite:k});
    details('The chair on the end',k==='bea'?'“Don’t save me the front row. Too near the screen. Save me the aisle that goes past the coffee.”':
      k==='sid'?'“I can stay until my first sentence is finished. That gives us a couple of weeks.”':
      '“I’ll bring the children’s questions.” Tess has already got one. “What do people do when we stop watching them?”',[cue()]);
  }
  const hellos={
    june:['I put the film under your door because I was sure you’d look at both sides. You’ve written more on the back than there was on the front.',
      'The picture has no sound at all. I tried shaking the tin. Just in case.'],
    jo:['Bea bought a second paper and folded them round each other. I only charged her for one breakfast.',
      'I can give you a spoon in B flat. I think it’s B flat. The sugar makes a difference.'],
    bea:['We had a rule at the paper. Never lose a name in a fold. People used to cut us out and send us places.',
      'I was going to say the first bus never made a sound. You’re going to play me a sound now, aren’t you?'],
    tess:['Ask the two kids in the play corner. They’ve got a way of making every test harder on the person who invented it.',
      'I want to do this with my class. Can you leave in the part where I got the answer wrong?'],
    lin:['There’s that tape your friend wanted. I put the end of the roll on a little tab so you can find it.',
      'I can turn the register down. You and I may be the only people ever to have asked for it louder.'],
    cal:['I made it read the time off the film and the words off your laptop. Halfway through they start to run away from each other.',
      'For the first minute I thought the printer had a bad bearing. Turns out it was you singing. Could you do it once more?'],
    kit:['Every morning Olive counts the people who get on and the people who get off. She’s looking for someone who stayed on overnight.',
      'If I pull the cord twice it sounds like a question. Is that what you were singing?'],
    olive:['You can put me in the paper so long as you mention that I drove that bus backward once. There was a goose in the way.',
      'In the morning someone would always yell “Wait!” I was perfectly happy to wait. I liked hearing who came next.'],
    sid:['I’ve got a whole book without a name. You’ve got two names for a very short picture. Do you see where I’m going with this?',
      'You can’t hear the spoon until you stop hearing the room around it. I write at the table next to the coffee grinder.'],
    pip:['She’s waving with her OTHER hand.','If you play that again I’m going to put my hands over my eyes. Then I’ll get it.'],
    daisy:['We made a copy of the mitten. Except it’s purple. And it’s a hand.','Do the one where they open the doors and it goes UP.'],
    mara:['I’ll keep the hot pot on your side. Go on, finish the page.','I tried to tell the cook you wanted the bell. He made you a waffle.'],
    luna:['Wamya! I put a book in your bag. It’s a very big book. You might need a bigger bag.','妈妈，等我！ Wait for me! You do the bus and I’ll do the girl.'],
    jason:['I looked everywhere for my laptop. I was reading on it at the time.','Before you go. The last note. Could you hum it again?'],
    ramya:['','I’ve been sitting in this chair for ten minutes wondering how to ask you something. Would you sing that again?'],
    mei:['Move a little closer. I can’t read your backwards handwriting from here. Oh. I’m on the wrong side of the glass.','']
  };
  function meet(k,p){
    const visits=mine().met||{},again=visits[k],R=ramya(),line=hellos[k]?.[R?0:1]||'Pull up a chair.';
    write({met:{...visits,[k]:(again||0)+1}});
    const extra={
      jo:()=>R?newspaper():tuneSource('cups'),bea:()=>R?newspaper():tapeBox(),tess:listening,cal:machine,kit:()=>tuneSource('bus'),
      olive:()=>R?viewer():call(),june:()=>day()===2?screen():viewer(),sid:()=>R?viewer():compose(),lin:market,
      pip:listening,daisy:viewer,mara:intermission,luna:viewer,jason:()=>kettle(),mei:switcher,ramya:switcher
    };
    const friend=cast[k]&&mine().invite===k;
    const reply=friend?'“You saved my seat.”':k===other()&&handoff().length?'“'+handoff().at(-1)+'”':null;
    const root=card(p.name,'A conversation with '+p.name,text(line)+(reply?fine(reply):'')+(again&&!reply?fine(follow(k,again)):''),
      [[k===other()?'See her side of it':({
        jo:R?'The paper':'The cups',bea:R?'Today’s edition':'My recordings',kit:'The bell',mara:'A place to myself',
        tess:'Try it',lin:'The shopping bag',june:day()===2?'Tonight':'The little film',olive:R?'The bus':'The call',
        sid:R?'The film':'The tune',cal:'The subtitle program',pip:'Ask him to listen',daisy:'The film',luna:'Play the bus',jason:'The kettle'
      })[k],extra[k],'join'],
      ['bea','tess','sid'].includes(k)&&!mine().done&&!friend&&['Save a chair for '+p.name,()=>invite(k),'seat'],
      ['Ask about somebody else',()=>gossip(k,p),'more']]);
    draw(root,(a,n,d)=>art.visitor(a,n,d,p,focus()));
  }
  function follow(k,n){
    return ({
      bea:'She’s moved on to the Sunday puzzle. It’s still in the Tuesday paper.',
      kit:'He’s got two new tickets and nowhere to go.',olive:'She holds a hand to her ear. “Wrong end of the bus.”',
      mara:'She’s moved the menu a little closer to the edge of the seat.',cal:'There’s a tiny rabbit in the corner of his screen.',
      jo:'There’s another spoon on the counter.',sid:'Only the title has changed.',tess:'The page is nearly full.',
      luna:'This time she has a pillowcase. For the books.',lin:'She’s making a remarkably good paper swan out of my receipt.'
    })[k]||(n%2?'We walk a little way together.':'We’ve managed to meet at the same corner again.');
  }
  function gossip(k,p){
    const bits={
      jo:'Bea used to leave a cup on the ledge for Olive. Olive couldn’t stop long enough to get out.',
      bea:'Cal drew the first rabbit in the paper. His mother kept it on the fridge so long it went yellow.',
      olive:'Kit thinks I’m counting people. I’m counting the mittens. I have a personal interest in the matter.',
      kit:'I’ve seen Jo cross the entire street with a cup in each hand without looking down.',
      lin:'Ask Mara why there’s a bell on both sides of her counter. See if you get the same answer twice.',
      cal:'I’ve got a window for Bea’s newspaper. She wanted it to make a noise when you turned the page.',
      tess:'Daisy finished drawing the picture and then asked what part Pip should draw. She took him another sheet.',
      sid:'June’s got a whole box of film with somebody’s thumb in every corner. I want to see that one, too.',
      june:'Olive knew what time it was by which shadow fell on the hood of her bus.',
      mara:'That second bell is for the people who used to work here. None of them can resist it.'
    };
    const q=mine().friends||[];
    if(!q.includes(k))write({friends:[...q,k]});
    details(p.name,bits[k]||'“Put the picture back to the beginning. Who was waiting there before it started?”',[cue()]);
  }


  function screen(){
    const q=mine(),k=focus(),R=ramya(),guest=q.invite&&cast[q.invite];
    if(day()!==2)return details('Saturday evening','There’s a square of clean sheet between two pear trees. Somebody is testing whether the pears will show up as shadows. They do.',[cue()],(a,n)=>art.pears(a,n));
    const otherPlan=mine(other()).audience;
    const root=card('Just before it gets dark','A small screen in the pear garden',
      text(q.done?'On the grass there are little squares the color of butter where the chair legs were.':
        R?'June has left me a copy of the film without words. She’ll put on whichever one I hand her.':
        'I try it without the second part. I’d be quite happy for everybody to hear this version. I’d also be quite happy to keep it.')+
      (guest?fine(guest+' left a sweater on the end seat.'):'')+
      (otherPlan?fine(who[other()]+' chose '+(otherPlan==='garden'?'the garden.':'a quieter evening.')):'')+
      (q.take===1?text('The track with Jo’s voice stays on the headphones in the studio.'):''),
      q.done?[
        ['Play my copy',()=>playback('mine'),'mine'],['What I brought home',()=>after(k),'after'],
        ['See her evening',switcher,'switch']
      ]:[
        [R?'Put my words on the screen':'Play my arrangement',()=>finish('garden'),'public','In the pear garden, then in the tin.'],
        [R?'Read it to Bea at the table':'Listen with Jo in the booth',()=>finish('table'),'private','Leave the original film for the garden. Keep my version here.'],
        ['Sit with the light for a minute',lights,'light']
      ]);
    draw(root,(a,n)=>art.pears(a,n,false));
  }
  function finish(audience){
    const k=active(),q=mine();
    if(!k||q.done||day()!==2)return;
    if(!write({done:true,audience}))return;
    const publicShow=audience==='garden';
    event('hours-end-'+k,who[k]+(publicShow?' put a little of her week up on the sheet between the pear trees.':' found the right audience for her work. There were two chairs.'));
    if(mine(other()).done)event('hours-two','The little red tin had something tucked in under the paper.');
    if(mine('mei').done&&k==='mei'&&m().call!=null&&publicShow)FarmLulu.learn(phrases[m().call][0]);
    const line=publicShow?(ramya()?'June leans over. “When a caption is right I forget how much arguing it took to get it there.”':
      'I keep hearing the tiniest high harmony next to me. It’s Olive. She’s making up a fourth ending.'):
      ramya()?'Bea reads my line out loud and then takes my pencil. In her own handwriting there are now three versions of the same story. She hums for a while before she hands it back.':
      'I put one earpiece over Jo’s ear and keep the other one. When she gets to her own part, she sings the harmony to her harmony.';
    const root=card(publicShow?'Under the trees':'The smaller audience','Two people at a table',text(line),[
      ['Play it here',()=>playback('mine'),'play'],
      ['See the other evening',switcher,'switch'],['Look in the tin',shelf,'tin']]);
    draw(root,(a,n,d)=>publicShow?art.pears(a,n,false):art.intro(a,n,d,k,2));
  }
  function lights(){
    let lamps=0;
    const root=card('The pear trees','Moths drifting between the lights',base+tools);
    function refresh(){
      copy(root,text([
        'The light has gone off over the back row. I can hear somebody try the cord twice.',
        'I turn the nearest bulb in its socket. All the pears on the little tree come into view.',
        'June turns the second one. There’s a folding chair wedged between two branches.',
        'On the chair is a small cardboard sign. “SAVED.” I leave it where it is.'
      ][lamps]));
      fill(root,[lamps<3&&['One more light',()=>{lamps++;play([4+lamps]);if(lamps===3)write({lights:true});refresh();},'light'],
        ['Under the screen',screen,'show']]);
    }
    refresh();draw(root,(a,n)=>{
      art.pears(a,n,false);
      for(let j=0;j<lamps;j++)art.lamp(a,j);
    });
  }
  function filmCredits(R,M){
    const q=r(),u=m();
    return [
      R?titles[q.title]:'A morning on Willow Street.',
      M?phrases[u.call][0]+'   '+phrases[u.call][2]:'[The bus slows down.]',
      R&&q.mitten?'[One red thumb, facing left.]':'[The doors open.]',
      R?endings[q.cut]:'[Two red mittens.]',
      M&&u.study?'Pip sees the hand. Daisy hears the bell.':'[The doors close.]',
      R&&M?'Words by Ramya · Music by Mei':R?'Words by Ramya':M?'Music by Mei':'Willow Street · A silent film'
    ];
  }
  function playback(scope){
    const mineOnly=scope==='mine'&&active();
    const audible=k=>mine(k).done&&(mine(k).audience==='garden'||mineOnly===k);
    const R=audible('ramya'),M=audible('mei'),captions=filmCredits(R,M);
    const q=m(),score=M?notes(q.tune):[];
    const root=card('The 7:10','A six-shot film with the captions and music you kept',base+keys+tools+
      fine('The tin holds the original and the parts chosen for the garden. The two private copies stay with their makers.'),[
        again,active()&&['Back to the garden',go('garden'),'garden'],['Stop here',closeModal,'stay'],!active()&&FarmYears.age()!==3&&present
      ],false);
    let pos=0,running=true,commentary=false;
    const extras=[
      'I held the camera still for eighty seconds before the bus came. Nobody ever sees those eighty seconds.',
      'This is the same hill Jo used to walk up carrying two cups.',
      'The door opened so slowly the first time I thought the film had caught.',
      'There. Follow the thumb on the left. Is the child taking the glove or giving it away?',
      'At school Pip wrote “and then something happened.” Daisy put it in the credits.',
      'Everybody in this picture is off to have an afternoon I don’t know anything about.'
    ];
    function refresh(){
      const j=Math.min(5,Math.floor(pos/12));
      copy(root,fine('Willow Street · '+(j+1)+' / 6')+text(commentary?extras[j]:captions[j]));
      fill(root,[[running?'Pause':pos>=72?'Again':'Play',()=>{
        if(pos>=72)pos=0;running=!running;refresh();
      },'toggle'],['One shot back',()=>{pos=Math.max(0,pos-(pos%12)-12);running=false;refresh();},'rewind']],'.hours-keys');
      fill(root,[[commentary?'Back to the film':'June’s commentary',()=>{commentary=!commentary;refresh();},'read'],
        pos>=72&&['The audience',()=>crowd(scope),'audience']]);
    }
    refresh();draw(root,(a,n)=>{
      art.film(a,n,Math.min(pos,71));
      if(!running)return;
      if(M&&pos%2===0){
        const i=(pos/2)%8,v=score[i];
        if(v!=null)play([v]);
        if(i===0&&q.take===0)play(q.sound.cups?sources.cups.notes:[9,null,7]);
        if(q.goods?.includes(2)&&i%4===3)play([-12]);
      }
      if(++pos===72)running=false;
      if(pos%12===0)refresh();
    },90);
  }
  function crowd(scope){
    const guest=mine().invite;
    const response=guest==='bea'?'Bea folds the program with the missing name on the outside.':
      guest==='tess'?'Tess holds a page up to the screen. Pip has already drawn the return trip.':
      'The book on Sid’s lap was open to a blank page. Now the page has the first line on it.';
    const intimate=scope==='mine'&&mine().audience==='table';
    const root=card(intimate?'The private showing':'The pear garden','The cinema after the lights go out',
      text(intimate?'I couldn’t have got that little laugh out of a whole theater.':response)+
      fine('The sheet comes down. The pears are still there.'),[again,['Sit a little longer',closeModal,'stay'],!active()&&FarmYears.age()!==3&&present],false);
    draw(root,(a,n)=>art.pears(a,n,false));
  }
  function after(k){
    if(!FarmLife.household)return;
    const q=mine(k);
    const kept=q.done&&q.audience!=='garden';
    const root=card(who[k]+'’s side','A short note on an object in the tin',text(kept?
      'No reel on this side. There’s a pencil drawing of two chairs at a little table. A tiny heart in the gap between them.':
      ramya(k)?'Inside a roll of newspaper there’s a note in blue. “I changed my mind here.” An arrow points at a blank space.':
      'A bus ticket with eight squares on the back. The holes are at different heights, like the teeth on a tiny comb.')+
      (q.break!=null?text(breaks[k][q.break][2]):'')+(q.lights?text('The back of the card says SAVED. I recognize the handwriting now.'):'')+
      (q.goods?.length?fine('In the other pocket · '+q.goods.map(i=>groceries[i]).join(', ')):''),
      [q.done&&!kept&&['The garden copy',()=>playback('home'),'watch'],again,['Put it away',closeModal,'stay'],!active()&&FarmYears.age()!==3&&present],false);
    draw(root,(a,n)=>art.notes(a,n,k,kept?'TWO CHAIRS':'SATURDAY'));
  }
  function postscript(){
    let line=0;
    const older=FarmYears.age()===28;
    const lines=[
      older?'I turn the reel over. Two names. This part of the film is folded into itself.':'The bit after the end of the film. Someone forgot to turn the camera off.',
      'The kitchen. Two empty cups.',
      'A hand in a red sleeve puts something down beside the first cup. Another hand puts something down beside the second.',
      'Two little keys.',
      '“I thought you had the only one.”   “I did. I made you one.”',
      'Both of them start laughing at the same time.',
      older?'For years I thought the keys were mine. Each of them had gone into town to get one cut for the other.':'There’s a hook beside the kettle. Four copies of the same little key.'
    ];
    const root=card('Another minute','Two cups. The bit of film after the end.',base+tools,[again,['Let it run',closeModal,'stay'],!active()&&older&&present],false);
    function next(){
      copy(root,text(lines[line]));
      fill(root,[line<6&&['Turn it a little further',()=>{line++;if(line===6)event('hours-keys','They both had the same idea on the way home.');next();},'turn']]);
    }
    next();draw(root,(a,n,d)=>{
      art.kettle(a,n,d,s());
      for(let i=0;i<(line<2?0:line===2?1:2);i++){
        art.key(a,i?114:44);
      }
    });
  }
  function use(id,area){
    const actions={
      kettle,shelf,coats,wallet:bag,window:inbox,margins,viewer,machine,'reading-chair':intermission,proof,
      spools:tapeBox,duet:compose,listen:listening,poster:call,bench,screen,mix:()=>day()===2?screen():viewer,
      snacks:()=>details('Paper cups',mine().goods?.includes(0)?'Half a mandarin in every cup. The very last piece is for me.':'June has put a different question in the bottom of every cup. Mine says “When did you know?”',[cue()]),
      lights,swing:intermission,clock:phone,bus:()=>tuneSource('bus'),work:intermission,
      art:listening,toys:viewer,bread:()=>ramya()?newspaper():tuneSource('cups'),coffee:()=>tuneSource('cups'),
      groceries:market,checkout:()=>tuneSource('register'),pharmacy:market,bbq:intermission,order:()=>tuneSource('bell'),
      booth:intermission,ketchup:()=>details('The empty seat','I ask for a second cup and turn it upside down. When Mara comes off shift she can find me by the two cups.',[cue()])
    };
    (actions[id]||advice)();
  }
  return {start,guide,label,inbox,latest,bag,use,meet,after,playback,postscript};
};
