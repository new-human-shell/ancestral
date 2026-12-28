/* Conversations, favors, books and return visits in a town under a table.
   The copies that leave the house stay in the current player's notebook. */
'use strict';
window.FarmReachTown=(()=>{
  const R=()=>FarmReach,A=()=>FarmReachArt,L=()=>FarmReachLabs;
  const {text,fine,show,canvas,event,get,set,scene,actions,open}=FarmPage;
  const view=(title,html,list)=>R().showPage(title,html,[...list,R().back]);
  const read=()=>R().read(),write=v=>R().write(v),b=k=>R().branches[k],update=(g,k,v)=>R().update(g,k,v);
  const visit=k=>R().go(k),exists=k=>R().hasHome(k),late=()=>R().later();
  const count=()=>read().homes?.length||0;
  const old=k=>!!read().returned?.[k];
  const history=k=>get('chalkQuestions',[]).filter(q=>q.with===b(k).child).at(-1);
  const card=line=>'<article class="rc-slip">'+esc(line)+'</article>';
  const paper=(root,fn,t=0)=>R().draw(root,fn,t);
  const entry=(k,label=b(k).name)=>[label,visit(k),'visit-'+k];
  const guide=()=>['Look at the map',map,'map'];
  const onMap=(room)=>FarmGame.inspect().area==='reach-'+room;
  const heading=()=>late()?'Twelve years on':'The first year';
  const first={
    dock:'Nellie has written her times tables on the crates. “Two on that side. Three on mine. Why am I the one up in the air?”',
    press:'“I did put the words the right way round. That’s why it came out wrong.” Lin turns the sheet over. “How do you say welcome from behind?”',
    tram:'“I tried it a hundred times with my fingers. Watch.” Pip runs two fingers along the single track. “Oh. I let one jump.”',
    loft:'Ada smooths out a drawing of tomorrow’s lantern. “I got to the last seam and it was all the way across the room. Can you put it in my picture?”',
    song:'“You watch that string. I’ll watch this one. Say now when it gets back.” You and Ari say it together. The next time you don’t.'
  };
  const grown={
    dock:'Moss has tied his pencil to the ruler. “I only wanted to ask Nellie one more question. How many marks can you put between two marks?”',
    press:'Penny has left the cover blank. “Title’s inside. I want you to open it when I’ve got this little space exactly right.”',
    tram:'Bo keeps two watches. “One tells me when the train goes. This one tells me when I thought it went. I think we should let the driver know.”',
    loft:'Sage draws one stitch on each page. “Go slowly. I got from here to here. Now how do I get to that wing without tying another knot?”',
    song:'“I’d like a concert small enough to fit in here.” Wren cups her hands round the strings. “When those two meet, is there room for one more?”'
  };
  const next={
    dock:'At the top of the page Nellie has written “One mark.” Under it Moss has written “According to whom?” Half the people in town have put their rulers in a bucket outside the workshop.',
    press:'On the first copy Penny has printed NOW HERE IS HOME. The second reads NOWHERE IS HOME. Lin sits down next to her. “Where’s that piece of type? I want to buy it.”',
    tram:'A driver came in asking why nobody was at the stop. Bo had taken the children inside to stay warm. He can see the second light through the window.',
    loft:'The wing gets all the way around the frame and joins itself at the doorway. The next time Ada catches somebody there, Sage is teaching them how to do it in reverse.',
    song:'Mark leans down to listen, then turns off the amplifier. The third string is moving even when Wren isn’t touching it.'
  };
  const built={
    dock:'The boat heads for the far bank with all five crates and a passenger. A little voice out on the water is practicing the sevens.',
    press:'Lin has set WELCOME facing the water. From inside the shop you can read it perfectly in the kettle.',
    tram:'Pip puts one hand in his pocket. The car goes by empty and comes back with two people who thought they were walking home.',
    loft:'Ada takes one last stitch standing on a chair. “I left the chair out of the picture. I thought I’d be taller by now.”',
    song:'Ari carried the strings to the bandstand. Two voices call out “Now!” A man who went to the pier for lunch is still there after dark.'
  };
  const lessons={
    dock:['Jason','“How many ways can you make eight? I can put two crates four marks out or four crates two marks out. One of those boats can carry more people.”',
      '“If you put a moon twice as far away, which of your measurements would change? I’d start by making another moon.”','A classroom by the water','campus-class'],
    press:['Mei','“Have her show you where the word begins. Now give her a second copy with all the spaces taken out.”',
      '“One book can be two different books to two people who know exactly the same words.”','The history of writing','writing'],
    tram:['Ramya','“I can write the whole program on four scraps of paper. For every possible pair of requests, I’ll tell you whether to go.”',
      '“The second lamp has its own little memory. A driver wanting to go and a passenger waiting to leave are asking two different questions.”','Under the computer lid','insides'],
    loft:['Mei','“Every time you go into a corner, you have to come out. Which holes can be exceptions?”',
      '“Before you start sewing, let Sage count. She’s figured out something about all the paths, even the ones we haven’t tried.”','The weaving room','workshop'],
    song:['Mark','“I can raise a note by tightening the string. But if I’m only allowed to make it shorter I can actually see the numbers.”',
      '“Try fifteen marks, then twelve. How long does the third one have to be for all three to come home at once?”','Two tracks in the workshop','duet-table']
  };
  function map(){
    const s=read();
    const rows=R().keys.map(k=>[b(k).name,()=>plan(k),k,!exists(k)?b(k).hint:
      old(k)?b(k).grown+' is teaching now.':late()?b(k).child+' has a new pupil.':b(k).designs[s.paint[k]]]);
    const root=view('Reach',canvas(180,90,'The five workbenches on a long pier, a far bank and a hill')+
      fine(heading()+' · '+count()+' of five buildings open')+
      text(!count()?'Ari holds up the cloth. There are people living under the long table. “Pick a workshop. We want to do everything ourselves.”':
        count()<5?'The model grows every time you help somebody put a discovery to work.':
        s.festival?'From up here the houses look like notes on a scale.':'The observatory at the east end is lit.'),[
        ...rows,['The long room',visit('hall'),'hall'],['Among Luna’s drawings',visit('orchard'),'orchard'],
        exists('dock')&&['The far bank',visit('isle'),'isle'],
        ['The observatory',tower,'summit'],['Move the little clock',clock,'clock'],['To the square',visit('square'),'square']]);
    paper(root,(a,n)=>A().map(a,n,s,late()),230);
  }
  function plan(k){
    const d=b(k),open=exists(k),built=read().work?.[k];
    view(d.name,text(open?(old(k)?next[k]:late()?grown[k]:d.designs[read().paint[k]]+' · '+d.child):d.hint),[
      entry(k,'Walk there'),!open&&built&&['Help finish the building',()=>raise(k),'raise'],
      open&&['At the counter',()=>give(k),'counter'],guide()]);
  }
  function clock(){
    const present=FarmGame.inspect().area,next=FarmReach.has(present)?present:'reach-square';
    const root=view('A clock with two hands',canvas(158,62,'Two faces of the little brass clock')+
      text(late()?'The first children are old enough to teach here. A second set of coats hangs by the door.':
        'One dial says “When we started.” The other says “Twelve years on.” The hands only move inside the model.'),[
      [late()?'Back to the first year':'Twelve years on',()=>{
        write({later:!late()});open(next);
      },'turn'],read().later!==undefined&&['Follow the family calendar',()=>{write({later:undefined});open(next);},'sync'],
      ['Meet the people here',post,'people'],guide()]);
    paper(root,(a,n)=>A().clock(a,n,late()),180);
  }
  function raise(k){
    const d=b(k),s=read();
    if(!s.work?.[k])return L().start(k,false);
    const root=view(d.child+'’s building',canvas(165,89,'A small waterfront building coming together')+
      text('“I know what it needs. '+d.thing[0].toUpperCase()+d.thing.slice(1)+'.” '+d.child+' puts the last piece on. “What should it look like?”'),[
      ...d.designs.map((label,i)=>[label,()=>{
        const again=exists(k);
        write({homes:[...new Set([...(read().homes||[]),k])],paint:{...read().paint,[k]:i}});
        if(!again){
          event('reach-built-'+k,d.child+' built '+d.name.toLowerCase()+' under the table.');
          FarmLulu.learn(d.learn);
        }
        const root=view(d.name,canvas(165,89,d.designs[i])+text(built[k])+
          (count()===5?fine('Across the water, somebody has taken the cover off the telescope.'):''),
          [['See it from the square',visit('square'),'square'],['Visit the counter',()=>give(k),'give'],
          late()?['Meet the new pupil',()=>L().start(k,true),'next']:['Turn the little clock',clock,'clock']]);
        paper(root,(a,n)=>A().raise(a,k,n,i,true),170);
      },'design-'+i])]);
    paper(root,(a,n)=>A().raise(a,k,n,Math.floor(n/8)%2,false),170);
  }
  function returning(k){
    const d=b(k),q=history(k);
    const root=view(d.grown+'’s class',canvas(166,72,d.child+' sitting beside '+d.grown)+
      (q?fine('The question kept from the first year')+card(q.line):'')+text(next[k])+
      (k==='dock'&&window.FarmBottlePost?.summary?.().taught?text('A little sea chart is hanging over Moss’s chair. It’s been folded around the ruler.'):''),
      [['The next class',()=>talk(d.grown,k),'child'],['See the town',visit('square'),'square'],
      count()===5&&['Up the hill',tower,'summit'],['A question for someone else','questions','question']]);
    paper(root,(a,n)=>A().classroom(a,n,k,true),210);
  }
  function teacher(k){
    const [name,first,next,label,link]=lessons[k],s=read(),seen=!!s.lessons?.[k];
    if(!seen)update('lessons',k,true);
    const root=view(name+' · '+b(k).name,canvas(166,72,'At the bench with '+b(k).child)+text(seen||late()?next:first),[
      ['Have a go',()=>L().start(k),'lab'],[label,link,'away'],
      seen&&['What did you say the first time?',()=>scene(name,first,[['Back',()=>teacher(k),'again']]),'first'],guide()]);
    paper(root,(a,n)=>A().classroom(a,n,k,false),240);
  }

  // A delivery is in the world until the recipient takes it. Any other
  // side trip, even turning the little clock, keeps the parcel in hand.
  const deliveries={
    dock:['song','a pair of empty packing cases','“I’m looking for something that will make a low sound without rattling.”',
      'Ari lands both feet on the lid. The other case gives a little jump. “Will you go tell Nellie I want four more?”'],
    song:['tram','a brass spring','“I need to ring the station bell from all the way down here.”',
      'Pip slips it under the platform. Somebody steps onto the car and the station gives a quiet ting.'],
    tram:['press','a punched ticket','“A blank, please. One with just the holes.”',
      'Lin holds it to the window. There’s a set of tiny stars on the wall. One is just above my eye.'],
    press:['loft','a roll of tissue paper','“Something thin enough for the light to come through.”',
      'Ada makes five colored lights in a row. The middle one has the word TIDE printed across it.'],
    loft:['dock','a bundle of signal flags','“I need to measure the wind without taking my hands off the tiller.”',
      'Nellie ties the scraps up along the rail. The one nearest the wheel points in the opposite direction.']
  };
  const source=k=>R().keys.find(j=>deliveries[j][0]===k);
  function request(k){
    const from=source(k),[,,line]=deliveries[from];
    update('asked',from,true);
    view(b(k).child,text(line)+text(b(from).child+' has what we need at '+b(from).name.toLowerCase()+'.'),[
      entry(from,'Go and ask'),guide()]);
  }
  function hand(k){
    const s=read(),from=s.parcel;
    if(!from||deliveries[from][0]!==k)return give(k);
    const line=deliveries[from][3];
    update('delivered',from,true);write({parcel:null});
    event('reach-parcel-'+from,b(from).child+' sent '+deliveries[from][1]+' to '+b(k).child+'.');
    view(b(k).child,text(line)+fine('This will still be here when you come back.'),[
      ['At the counter',()=>give(k),'counter'],['See what else people need',post,'post']]);
  }
  function current(k){
    const parcel=read().parcel;
    if(!parcel)return null;
    const [to,thing]=deliveries[parcel];
    return k===to?['Hand over '+thing,()=>hand(k),'hand']:
      ['Find '+b(to).child,visit(to),'route','You’re carrying '+thing+'.'];
  }
  function give(k){
    const d=b(k),s=read(),[to,thing]=deliveries[k],shipped=s.delivered?.[k];
    const bottle=window.FarmBottlePost?.summary?.();
    const sourceKey=source(k),item=s.delivered?.[sourceKey];
    const guest=k==='loft'&&window.FarmOptimal;
    const root=view(d.name,canvas(165,89,d.name+' by the water')+
      text(!exists(k)?first[k]:shipped?'“Did you see what '+b(to).child+' did with the last thing I sent over?”':
        '“If you’re going past '+b(to).name.toLowerCase()+', could you bring '+b(to).child+' '+thing+'?”')+
      (item?card(deliveries[sourceKey][3]):'')+
      (k==='dock'&&bottle?.islands?fine(bottle.returned?'Moss has a pupil of their own on the chart boat.':
        'A chart came in with the tide · '+bottle.latest):''),[
      current(k),!exists(k)&&s.work?.[k]&&['Put the last piece on',()=>raise(k),'raise'],
      exists(k)&&!shipped&&!s.parcel&&['Take '+thing,()=>{
        write({parcel:k});view('By the door',text('There’s a name on the parcel. '+b(to).child+'.'),[current(k),guide()]);
      },'take'],s.parcel===k&&['Put it back for now',()=>{write({parcel:null});give(k);},'put'],
      !item&&!s.parcel&&['What do you need?',()=>request(k),'wish'],
      [d.activity,()=>L().start(k),'lab'],
      k==='dock'&&bottle&&['The chart boat','bottle-post','boat'],
      k==='dock'&&exists(k)&&['The far bank',visit('isle'),'isle'],
      guest&&['Visit Mei at Optimal','optimal-studio','optimal'],
      k==='loft'&&['Choose which cloth to use',materials,'cloth'],
      k==='song'&&['Write a tune',band,'band'],
      k==='press'&&['Borrow a book',()=>shelf(k),'books'],
      exists(k)&&['Change the colors',()=>raise(k),'paint'],guide()]);
    paper(root,(a,n)=>A().raise(a,k,n,s.paint?.[k]||0,exists(k)),180);
  }
  function post(){
    const s=read();
    view('The letter rack',text(s.parcel?'There is an empty peg where your parcel was.':
      'An amazing number of people have put “somebody walking in the right direction” in the space for the address.'),[
      current('post'),...R().keys.map(k=>{
        const [to,thing]=deliveries[k],done=s.delivered?.[k];
        return [b(k).child+' to '+b(to).child,()=>done?give(to):s.parcel===k?visit(to)():visit(k)(),'parcel-'+k,
          done?'Arrived · '+thing:exists(k)?thing:b(k).name+' is still under construction.'];
      }),['The lending desk',()=>shelf(),'shelf'],guide()]);
  }
  const visits={
    dock:['Nellie is on her stomach with her face an inch above the water. “I lost my other oar.”',
      ['Watch the current','We watched the oar go around the entire town. She reached out and took it when it got back.'],
      ['Give her a hand','The two of us rowed with a single paddle. It took a good long while to work out who sat where.'],
      ['“The first trip every morning, I go all the way around. In case anyone else lost something.”',
        'There’s a second seat in the boat. Underneath, two crossed-out drawings of us facing the wrong way.']],
    press:['Lin is cutting a hole in the newspaper. “I’m taking out my name. It was my first story.”',
      ['Keep the clipping','We put it in a box considerably bigger than the clipping.'],
      ['Keep the paper','“Just in case I ever need to know what went on outside my story.” We saved the whole thing.'],
      ['The box is full now. All first stories. Lin asks whether I want my own empty box.',
        '“You have to keep the old advertisements too.” There’s one in here for an oar.']],
    tram:['Pip is sitting in the last seat on the empty car. He’s checking his watch.',
      ['Ride with him','We waited forty seconds to get going. It took eleven seconds to get there.'],
      ['Wait on the platform','Pip rides by with a window open, waving something white. It’s the new timetable.'],
      ['“I moved the chairs outside. The ride is nice. The wait is most of it.”',
        'The timetable on the platform gives the exact moment to get your handkerchief out.']],
    loft:['Ada took all the red thread outside to find out which one looked best in the rain.',
      ['Hold the umbrella','A bright line of red has come down the sleeve of my jacket.'],
      ['Let it rain','The red threads got so heavy we had to put the two of us at one end of the clothesline.'],
      ['Ada has embroidered a single line down each sleeve. She says she saw the design on a friend.',
        'Two little poles are leaning toward each other. There’s a note asking if I’ve gotten any heavier.']],
    song:['Ari has been trying to play the chord the door makes. She wants me to open it very slowly.',
      ['Open the door','She makes a mark for the sound. “Can you make it take twice as long?”'],
      ['Close it slowly','On the way back the note goes up instead of down. “I’m going to need more paper.”'],
      ['Ari has written a piece for seventeen doors. Mine is the slowest.',
        '“You can go in as many times as you like. Please remember to go out or it ruins the ending.”']]
  };
  function stay(k){
    const v=visits[k],d=b(k),name=d.child,kept=read().visits?.[k];
    if(kept){
      const changed=old(k)||read().delivered?.[source(k)]||kept.day<R().day()||late()!==kept.later;
      const root=view(name,text(changed?v[3][kept.option]:v[kept.option+1][1])+
        (changed?fine('From the day we met')+card(v[kept.option+1][1]):''),[
        ['Back to the counter',()=>give(k),'counter'],['The letter rack',post,'post'],guide()]);
      if(changed)event('reach-sit-'+k,v[3][kept.option]);
      return root;
    }
    view(name,text(v[0]),v.slice(1,3).map(([label],option)=>[label,()=>{
      update('visits',k,{option,day:R().day(),later:late()});stay(k);
    },'stay-'+option]));
  }
  function talk(name,room){
    const k=R().keyFor(name),s=read();
    if(!k){
      const t=R().keys.find(j=>b(j).mentor===name&&(room===j||room==='summit'||room==='orchard'));
      if(t&&room!=='summit'&&room!=='orchard')return teacher(t);
      const row={
        Aster:['“I met my oldest friend in the used books. We each put a finger on the same title. I still buy two copies when I can.”','The lending desk',()=>shelf()],
        Sol:['“I teach repairs on the days I get called out to fix something. I do it once. Then I break it again so the children can have a turn.”','The water wheel',exists('dock')?waterworks:()=>plan('dock')],
        June:['“I write the names on the envelopes. I get so excited about the answers I’ve started putting stamps on the backs as well.”','The letter rack',post],
        Luna:[s.fridge?'“I know that one. The tall one is the chair.”':'“Bring the whole garden home. I have room.”','What’s growing?',tree],
        Mei:['“We hung the first drawing on a tree. Now the children insist it’s the original leaf.”','A row of pictures',gallery],
        Jason:['“How many things can you tell about a place from its lights? I can tell you who’s still awake.”','Look down the hill',tower]
      }[name];
      return view(name,text(row[0]),[[row[1],row[2],'task'],current(''),guide()]);
    }
    const d=b(k),pupil=d.grown===name,q=history(k);
    const line=old(k)&&late()?next[k]:late()&&exists(k)?grown[k]:exists(k)?built[k]:first[k];
    const own=s.readers?.[k]?.at(-1);
    const root=view(name+(late()&&!pupil?' · back to teach':''),canvas(166,72,'An afternoon with '+name)+text(line)+
      (q?card(q.line):'')+(own?fine('On the shelf · '+titles[own.index][0]):''),[
      current(k),s.loan!==undefined&&['Let '+name+' borrow it',()=>returnBook(k,name),'read'],
      !pupil&&['Stay awhile',()=>stay(k),'stay'],[d.activity,()=>L().start(k),'lab'],
      ['What can I take across town?',()=>give(k),'give'],
      q&&['Visit the old notebook',()=>{set('chalkSelected',q.id);open('questions');},'question'],guide()]);
    paper(root,(a,n)=>A().classroom(a,n,k,late()),190);
  }
  function questions(){
    const leaf=get('chalkQuestions',[]).at(-1);
    view('Someone left a question',leaf?fine(leaf.who)+card(leaf.line)+(leaf.after?text(leaf.after):''):
      text('A page is wedged under one leg of the table. If you have a question, leave it for one of the children.'),[
      ['Read or write a question','questions','write'],['Look through the letter rack',post,'post'],
      ['The first classroom','school','class'],guide()]);
  }
  // Fictional school volumes share a shelf with the books upstairs.
  const titles=[
    ['How far is half?','Nellie and Moss','A crate fell off the end of a ruler.','Moss cut the ruler in half. Nellie objected that the crate still had the same weight.','dock'],
    ['The map of rain','Ada','A shirt dried with one sleeve still wet.','The line of trees on this map was drawn using nothing but damp pieces of cloth.','loft'],
    ['The first passenger','Pip','A train had gone somewhere without anybody in it.','A note from the other end says the train was full by the time it got back.','tram'],
    ['Music for an empty house','Ari','The door squeaked in two directions.','Inside the front cover a warning asks anyone who oils the hinges to leave the room.','song'],
    ['The first edition','Lin','The printer wanted to keep a little room between the words.','A small square of blank paper has been pasted over the author’s name.','press'],
    ['Burn Math Class','Jason','Where did those rules come from?','A student has written “why?” in the middle of a perfectly good answer.','math'],
    ['Sudocode','Jason','What has to exist before the first program runs?','One of the pages is a carefully labeled part of a machine. It fits.','sudo'],
    ['We · The Nameless','Jason','Two accounts of a flood disagree.','A passenger on the ferry has counted the wet days in two different inks.','we'],
    ['Radicalize','Jason','Two people wait for a sunrise.','On the table under the book there’s a faint ring of tea.','radical']
  ];
  const annotations={
    dock:['Nellie put a bit of string between two lines in the book. “I wanted to know if there was room to turn around.”','Moss found a shorter route across the page.'],
    loft:['Ada held the book to a lamp. “Look what’s on the other side of that word.”','Sage made the page into a pair of wings, then flattened it very carefully.'],
    song:['Ari hummed the longest sentence until she ran out of breath. Now it has three commas.','Wren asked if the title could be played at two different speeds.'],
    press:['Lin has made a new cover. The name of every single person who touched the book is on it.','Penny has left room for the person who brings it back.'],
    tram:['Pip tried to read it with both hands in his pockets. A wooden page turner is clipped to the spine.','Bo has numbered all the pages from zero.']
  };
  function shelf(k,i=0){
    const [title,author,question,reply,to]=titles[i],s=read(),visits=(s.loans||[]).filter(v=>v.index===i);
    const root=view(title,canvas(166,68,'A book spread open beside a copper desk lamp')+
      fine(author+' · '+(i+1)+' / '+titles.length)+text(question)+card(reply)+
      visits.slice(-3).map(v=>fine(v.who+' · '+v.date)+text(v.note)).join('')+
      (s.loan!==undefined?fine('In hand · '+titles[s.loan][0]):''),[
      s.loan===undefined&&['Take this one',()=>{write({loan:i});shelf(k,i);},'take'],
      s.loan!==undefined&&['Lend it to someone',()=>lend(k),'lend'],
      s.loan!==undefined&&['Return the book',()=>{write({loan:undefined});shelf(k,i);},'return'],
      ['Follow it home',i<5?visit(to):to,'open'],
      i===0&&[get('oneRoom',{}).lamp?'The paper lamp':'In the gap between books','one-room','thin'],
      ['Next book',()=>shelf(k,(i+1)%titles.length),'next'],['Previous book',()=>shelf(k,(i+titles.length-1)%titles.length),'prev'],
      ['The lending library upstairs','lending','lending']]);
    paper(root,(a,n)=>A().book(a,n,i),180);
  }
  function lend(k){
    const index=read().loan;
    if(index===undefined)return shelf(k);
    view(titles[index][0],text('The borrowers live all over the little town. Take the book to their bench or find them on the pier.'),[
      k&&['Leave it for '+b(k).child,()=>returnBook(k,b(k).child),'leave'],
      ...R().keys.map(j=>[b(j).child,visit(j),'read-'+j,b(j).name]),guide()]);
  }
  function returnBook(k,who){
    const s=read(),index=s.loan;if(index===undefined)return shelf(k);
    const old=s.readers?.[k]||[],previous=(s.loans||[]).filter(q=>q.index===index).at(-1);
    const note=annotations[k][who===b(k).grown?1:0];
    const row={who,index,note,date:heading()};
    write({loans:[...(s.loans||[]),row].slice(-72),loan:undefined,readers:{...s.readers,[k]:[...old,row].slice(-9)}});
    event('reach-reader-'+k,who+' brought '+titles[index][0]+' back with an extra page.');
    view(titles[index][0],(previous?fine('Before · '+previous.who)+card(previous.note):'')+fine(who)+text(note),[
      ['The card in the pocket',()=>shelf(k,index),'card'],['Stay a little longer',()=>stay(k),'visit'],guide()]);
  }

  function sendArt(page){
    if(!page?.cells||page.cells.length!==1536)return;
    write({fridge:{caption:page.caption,age:page.age,cells:page.cells}});
    event('reach-picture','A copy of a picture from the refrigerator went up among the trees in Reach.');
    return gallery();
  }
  function gallery(){
    const page=read().fridge,pages=get('drawings',[]);
    const root=view('The leaves',page?canvas(48,32,'The drawing tied to the branches')+fine('Luna at '+page.age)+text(page.caption):
      text('A line of little wooden clips between two stems. When there’s a picture on the fridge, we can hang a copy here.'),[
      pages.length>0&&['Hang the latest drawing',()=>sendArt(pages[0]),'latest'],
      pages.length>0&&['Another picture from home','gallery','more'],
      ['Get the crayons','draw','draw'],page&&['Make a swatch from the drawing',()=>{
        write({cloth:'fridge'});materials();
      },'cloth'],['To the orchard',visit('orchard'),'orchard']]);
    if(page)paper(root,a=>FarmLulu.picture(a.r,page.cells));
  }
  const defaultCloth={title:'Ada’s check',design:'1001011001101001'.repeat(4),colors:['#385070','#ffe28c']};
  function choices(){
    const s=read(),off=get('optimalOffcut'),wrap=get('wrapPattern'),items={check:defaultCloth};
    if(off?.design?.length===64&&off.colors)items.optimal={title:off.title||'A scrap from Optimal',design:off.design,colors:off.colors};
    if(wrap?.design?.length===64&&wrap.colors)items.wrap={title:'The family wrap',design:wrap.design,colors:wrap.colors};
    if(s.fridge?.cells){
      let design='';
      for(let y=0;y<8;y++)for(let x=0;x<8;x++){
        let dark=0;
        for(let i=0;i<6;i++)for(let j=0;j<4;j++)if(+s.fridge.cells[48*(y*4+j)+x*6+i])dark++;
        design+=dark>0?'1':'0';
      }
      items.fridge={title:'Luna’s drawing · '+s.fridge.caption,design,colors:['#f7c58f','#a7395d']};
    }
    return items;
  }
  function swatch(){
    const options=choices();return options[read().cloth]||options.optimal||options.wrap||options.check;
  }
  function materials(){
    const q=swatch(),items=choices();
    const root=view('The scrap basket',canvas(132,56,'A woven sample of the chosen cloth')+text(q.title)+
      fine('The next piece will use this cloth. Finished lanterns keep their old colors.'),[
      ...Object.entries(items).map(([k,s])=>[s.title,()=>{write({cloth:k});materials();},'source-'+k]),
      ['Stitch the frame',()=>L().start('loft'),'sew'],['Draw something for Ada',gallery,'art'],
      window.FarmOptimal&&['Visit Optimal','optimal-studio','studio']]);
    paper(root,(a,n)=>A().fabric(a,n,q));
  }
  function tree(){
    const s=read(),water=s.sluice?3:s.water||0;
    const root=view('A seed the size of the house',canvas(164,94,'A bean growing up to the underside of the table')+
      text(water>=3?'The top leaf touches the underside of the table. Someone’s carved a name into the wood up there.':
        water?'The pale line along one side has turned green. A tiny water droplet is bigger than both my hands.':
        '“The top is the top and the bottom is the bottom.” Luna turns the seed over to see if it knows.'),[
      water<3&&['Water it',()=>{
        write({water:water+1});
        if(water===2){FarmLulu.learn('叶子');event('reach-bean','A bean from the house reached the underside of the table.');}
        tree();
      },'water'],water===3&&['Climb the stem',letter,'climb'],['See the bean at home','seed','jar'],['What did she call it?',words,'words']]);
    paper(root,(a,n)=>A().tree(a,n,water),220);
  }
  function words(){
    const word=get('words',[]).at(-1)||'Biao!',kept=get('keptWords',[]),known=kept.includes(word);
    view('A word pinned to a leaf',card(word)+text(late()?'“I taught someone that word last week. For a minute I was very small.”':
      '“Say it again.” Then she waits. Apparently it’s my turn.'),[
      !known&&['Keep this word',()=>{set('keptWords',[word,...kept].slice(0,100));words();},'keep'],
      ['Luna’s words','words','words'],['Into the trees',gallery,'gallery']]);
  }
  function waterworks(){
    let n=read().teeth||12,frame;
    const root=view('The wheel house',canvas(172,83,'Three touching gears. The left paddle turns the pump on the right.')+
      text('The paddle has twelve teeth. It should turn twice while the pump turns once in the same direction. Sol offers three pump wheels.')+
      '<div class="rc-row" style="--across:3" data-teeth></div><p role="status" class="rc-note"></p>',[
      ['Open the sluice',test,'run'],['Why the middle wheel?',()=>scene('Sol','“Take it out. What happens to the direction? Now put a much bigger one in. Does it matter how big?”',[
        ['Back to the wheels',waterworks,'again']]),'why'],guide()]);
    const a=R().kit(root.querySelector('canvas')),note=root.querySelector('[role=status]'),group=root.querySelector('[data-teeth]');
    function draw(turns){
      A().gears(a,n,turns);
      note.textContent='Paddle · '+turns.toFixed(2)+' turns. Pump · '+(turns*12/n).toFixed(2)+' turns.';
    }
    function test(){
      cancelAnimationFrame(frame);
      const t=performance.now();
      function tick(now){
        if(!root.isConnected||!modal.open)return;
        const q=R().moving()?Math.min(2,(now-t)/1200):2;draw(q);
        if(q<2){frame=requestAnimationFrame(tick);return;}
        if(n!==24){note.textContent+=' The pump ran too fast.';return;}
        write({sluice:true,teeth:n,water:3});FarmLulu.learn('叶子');
        event('reach-sluice','A third wheel brought water to the garden under the table.');
        note.textContent+=' Water is flowing to the orchard.';
      }
      tick(t);
    }
    function change(v){
      cancelAnimationFrame(frame);n=v;R().check(group.children,[12,18,24].indexOf(v));draw(0);
    }
    actions([12,18,24].map(v=>[v+' teeth',()=>change(v),'gear-'+v]),group);change(n);
  }
  const scale=[0,2,4,7,9,12,null],pitch=['C','D','E','G','A','C↑','·'];
  function melody(s){
    const paper=get('bellSong');
    return s.tune||Array.from({length:8},(_,j)=>paper&&paper[j]==='0'?6:[0,1,2,4,3,2,1,5][j]);
  }
  function band(){
    const s=read(),tune=melody(s).slice();
    const root=view('Eight notes on the water',canvas(168,64,'A score for the little town')+
      '<div class="rc-ledger" data-scoreline></div>'+fine('Tap to change a note. The dot leaves a rest.')+
      '<div class="rc-row" data-run></div><p class="rc-note" role="status"></p>',[
      ['Leave this by the bandstand',()=>{
        write({tune:tune.slice()});event('reach-music','The band under the table learned a new piece.');
        view('Ari',text('“I’ll get them to play it when the lamps come on.”'),[['Up the hill',tower,'tower'],entry('song'),guide()]);
      },'save'],['The first school bell','music-box','bell']]);
    const board=root.querySelector('[data-scoreline]'),a=R().kit(root.querySelector('canvas'));
    let timer;
    const buttons=tune.map((v,i)=>{
      const b=document.createElement('button');b.dataset.beat=i;b.type='button';
      b.onclick=()=>{tune[i]=(tune[i]+1)%pitch.length;render(-1);FarmDevices.sound([scale[tune[i]]]);};
      board.append(b);return b;
    });
    function render(j){
      A().notes(a,tune,j);
      buttons.forEach((b,i)=>{
        b.textContent=pitch[tune[i]];b.setAttribute('aria-label','Beat '+(i+1)+' · '+(tune[i]===6?'rest':b.textContent));
        b.setAttribute('aria-current',String(i===j));
      });
    }
    function play(echo){
      clearTimeout(timer);
      const tail=echo?3:0;
      let j=0;
      function step(){
        if(!root.isConnected||!modal.open)return;
        if(j>=8+tail){render(-1);return;}
        const note=j<8?tune[j]:6,other=echo&&j>=3?tune[j-3]:6;
        const notes=[note!==6?scale[note]:null,other!==6?scale[other]-12:null];
        L().play(notes.filter(h=>h!==null).map(h=>293.66*2**(h/12)));
        root.querySelector('[role=status]').textContent=(j<8?'Ari · '+pitch[note]:'')+(echo&&j>=3?'   Wren · '+pitch[other]:'');
        render(j++);timer=setTimeout(step,410);
      }
      step();
    }
    R().row(root,'run',[['Play',()=>play(false),'play'],['Three beats later',()=>play(true),'echo']]);render(-1);
  }
  function tower(){
    const s=read(),left=R().keys.filter(k=>!exists(k));
    if(left.length)return view('A telescope under a sheet',text('“We’re waiting for a light in every building.” Someone has left a list on the door.'),[
      ...left.map(k=>entry(k)),guide()]);
    if(!onMap('summit'))return view('A light on the hill',text('The last roof went on this afternoon. From the square I can see somebody up there trying to turn the telescope around.'),[
      ['Climb the hill',visit('summit'),'go'],guide()]);
    if(s.festival)return celebration();
    const helped=R().keys.filter(old);
    if(!helped.length)return view('The eyepiece is too low',text('“We made it for the next class,” says Ari. “If one of them would come show us how to use it.”'),[
      !late()&&['Turn the little clock',clock,'clock'],...R().keys.map(k=>entry(k,'Visit '+b(k).child)),guide()]);
    return windowSeat();
  }
  function windowSeat(){
    if(count()<5||!R().keys.some(old))return tower();
    const stars=read().stars||[];
    let at=3;
    const root=view('Through the wrong end',canvas(180,106,'Turn the eyepiece left and right to find the town’s five lights.')+
      '<div class="rc-row" data-slide></div><p class="rc-note" role="status"></p>',[
      ['Call down to them',()=>{
        if(!positions.includes(at)){note.textContent='Nobody hears. Try turning the wheel until a light lines up.';return;}
        const i=positions.indexOf(at);
        if(!stars.includes(i)){stars.push(i);write({stars:stars.slice()});FarmDevices.sound([scale[i]]);}
        if(stars.length===5){
          write({festival:true});event('reach-fair','Through the telescope the town looked like a handful of stars. Then five of them answered us.');celebration();
        }else paint('“'+b(R().keys[i]).child+' here!”');
      },'call'],['The tune for tonight',band,'band'],guide()]);
    const a=R().kit(root.querySelector('canvas')),note=root.querySelector('[role=status]'),positions=[1,5,8,12,15];
    function paint(line=''){
      A().telescope(a,at,positions,stars);
      const i=positions.indexOf(at);
      note.textContent=(line||(i<0?'A strip of dark water.':b(R().keys[i]).name+(stars.includes(i)?' · They answered.':' · A light.')))+
        ' Mark '+at+' of 16 · '+stars.length+' voices.';
    }
    function move(d){at=(at+d+16)%16;paint();}
    R().row(root,'slide',[['‹ Left',()=>move(-1),'left'],['Right ›',()=>move(1),'right']]);
    root.querySelector('canvas').onclick=e=>{
      const r=e.currentTarget.getBoundingClientRect();move(Math.round(((e.clientX-r.left)/r.width-.5)*8));
    };
    paint('The lights in the water are moving.');
  }
  function celebration(){
    const s=read(),n=R().keys.filter(old).length;
    const root=view('The first lantern night',canvas(180,105,'Five lit buildings, with lanterns floating across the narrow water')+
      text('Jason has drawn a star beside every light he can see. Wren turns the page upside down. “It’s a picture of our street.”')+
      text(n===5?'For once there isn’t a single grown-up teaching in the school. The last of them has gone to find a chair.':
        'All the way back to the pier you can hear people counting. Every number they get to is another house.'),[
      ['Play what they learned',()=>FarmDevices.sound(melody(s).map(j=>scale[j])),'play'],
      ['Change the music',band,'music'],['Look again',windowSeat,'lens'],['One message in the wood',letter,'letter'],
      ['Go out among the lights',visit('square'),'square']]);
    paper(root,(a,n)=>A().festival(a,n,s),135);
  }
  function letter(){
    const s=read(),q=get('chalkQuestions',[]).find(q=>q.after);
    const root=view('Under the long table',text('Somebody wrote their name in the wood. Twelve years later the handwriting is different but the name is the same.')+
      (q?card(q.line):'')+(s.carved?text(s.carved):'')+
      '<textarea aria-label="A line for the next class" maxlength="340" placeholder="Leave a line of your own…"></textarea>'+
      fine('Kept in this model.'),[
        ['Leave it here',()=>{
          const note=field.value.trim();if(!note){field.focus();return;}
          write({carved:note});view('One line in pencil',text('When I crawl out from under the table, a child is waiting to get in.')+card(note),[
            ['Upstairs to the classroom','annex','annex'],['Stay awhile',visit('square'),'stay']]);
        },'leave'],guide()]);
    const field=root.querySelector('textarea');field.value=s.carved||'';
  }
  return {talk,teacher,give,shelf,post,map,clock,questions,plan,tower,gallery,sendArt,tree,words,waterworks,
    band,letter,window:windowSeat,swatch,raise,returning};
})();
