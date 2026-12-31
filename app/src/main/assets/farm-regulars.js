/* Walk-in IDs survive changes to the names we remember.
   Small favors belong to the current game, never to a contact or mailbox. */
'use strict';
window.FarmRegulars=(()=>{
  const people={
    Bea:['Bea',14,'Female',71,'Here, share my paper. Give me another sip of coffee before you look at what I put for six down.'],
    Cal:['Cal',10,'Male',32,'Did it work this time? I’m debugging the coffee timer. Yesterday it told me the pot was three years old.'],
    Tess:['Tess',2,'Female',21,'Will you be my class for a minute? I’m trying to teach this with a pen and one napkin.'],
    Sid:['Sid',8,'Male',49,'I saved you a seat. Maybe you can get me past the first line of this novel.'],
    Mara:['Mara',13,'Female',41,'The door sticks. Here, let me get it for you.'],
    Window:['Window seat',14,'Male',73,'You can have the outside.'],
    Meeting:['Headset',3,'Female',40,'Is everybody here?'],
    Tuesday:['Tuesday regular',5,'Female',54,'Hi! Could you help me save this chair for a few minutes?']
  };
  function locals(area,t){
    if(area!=='panera'&&area!=='ihop')return [];
    const m=t.minutes;
    // A regular can never be in both restaurants during the same shift.
    const [cafe,diner]=m<360?[[],['Mara']]:
      m<720?[['Bea',t.dayOfWeek===2&&m>=540?'Tuesday':m<490?'Window':m>=615?'Meeting':'Tess'],['Cal']]:
      m<900?[['Cal','Tess'],['Bea']]:m<1080?[[t.dayOfWeek===3?'Meeting':'Cal','Sid'],['Tess']]:
      m<1260?[[m<1200?'Meeting':'Tess','Sid'],[m>=1200?'Mara':'Cal']]:
      [[],[m<1320||m>=1380?'Mara':'Sid']];
    return (area==='panera'?cafe:diner).map(k=>people[k]);
  }
  const talkers={
    panera:['Jo'],ihop:['Chef'],town:['June','Kit','Olive','Finn'],school:['Ms. Rose','Pip','Daisy']
  };
  function meet(actor,area,t){
    const p=actor.person,name=p.counterName||p.name;
    if(area==='panera'&&p.mission==='panera'){
      FarmMissionaries.talk(p,t);return true;
    }
    const local=s=>area==='panera'||area==='ihop'||area==='town'?FarmCoffee.local(s):s;
    // An actual resident with the same name keeps the normal family actions.
    if(actor.id!=='walk:'+name||!talkers[area])return false;
    if(!talkers[area].includes(name)&&!locals(area,t).some(x=>x[0]===name))return false;
    const {get,set,show,scene,fine,text,event,open}=FarmPage;
    const s=get('regulars',{visits:{}}),familiar=FarmLife.household;
    const n=s.visits[name]||0;
    s.visits[name]=n+1;
    const day=Date.UTC(t.year,t.month,t.day)/86400000,shift=day*48+Math.floor(t.minutes/30);
    const turn=lines=>lines[n%lines.length];
    const greeting=name==='Jo'&&FarmCoffee.named()?'“Mei! Your usual?”':n?'':'“'+p.line+'”';
    const homeOnly=key=>familiar&&get('discoveries',[]).includes(key);
    const finish=['See you around',closeModal,'bye'];
    function reply(line,choices=[]){
      scene(p.name,Array.isArray(line)?line.map(local):local(line),[...choices,area==='school'&&window.FarmChildWorld?.schoolInvite?.(name,t),finish],'neighbor');
    }
    function choice(key,title,doIt){
      return [title,()=>{doIt();set('regulars',s);},key];
    }
    function note(id,caption){event('neighbor-'+id,caption);}
    function talk(line,choices=[],aside=''){
      const speech='<div class="life-speaker">'+avatar(p,'life-portrait')+
        '<div>'+(greeting?text(local(greeting)):'')+(line?text(local(line)):'')+'</div></div>';
      show(p.name,(aside?fine(local(aside)):'')+speech,[name==='Jo'&&['Check in for coffee',FarmCoffee.checkIn,'sip-club','Coffee'],window.FarmSupper?.neighbor?.(name),...choices,area==='school'&&window.FarmChildWorld?.schoolInvite?.(name,t),area==='panera'&&window.FarmBackroad?.offer?.(name),finish],'neighbor');
    }
    function table(){
      const guests=FarmDay.locals(area,t).slice(1).filter(q=>!q.counterRole&&!q.mission);
      return guests.length&&['See who’s at the corner table',()=>{
        const lines=guests.map(q=>({
          Bea:'Bea is folding the newspaper back to the comics.',
          Cal:'Cal has turned his screen sideways to fit more code.',
          Tess:'Tess is studying. She’s underlined almost the whole page.',
          Sid:'Sid is holding a page of his novel up to the light.',
          Mara:'Hayley rolls up her sleeves.',
          'Window seat':'Randy peeks over the newspaper.',
          Headset:'Rachel mutes the meeting long enough to take a bite of her lunch.',
          'Tuesday regular':'Isha has a blue folder open beside her cup.'
        })[q.counterName||q.name]);
        const meetOne=q=>['Sit with '+q.name,
          ()=>meet({id:q.id,person:q},area,t),'sit-'+q.avatar];
        scene('Corner table',lines.map(local),[...guests.map(meetOne),
          guests.length===2&&['Listen for a minute',()=>listen(s,t,guests),'listen'],finish],'neighbor');
      },'table'];
    }
    set('regulars',s);
    switch(name){
      case 'Window seat':case 'Headset':FarmNeighbors.customer(name,t);break;
      case 'Mara':FarmNeighbors.waitress(t);break;
      case 'Jo':{
        const brewing=s.coffee==='chalk'||s.coffee==='clock';
        const line=brewing?(s.coffee==='chalk'?'Cal left me a piece of chalk and a little slate. See? I just write the time I made the last pot.':
          'See the little number by the register? That’s how many minutes the coffee’s been sitting there. I can read it from all the way back by the ovens.'):
          s.coffee==='asked'?'Tell Cal I want to know how old the coffee is. One more thing that beeps and I’m walking out.':
          t.dayOfWeek===2&&t.minutes>=540&&t.minutes<720?'Isha’s here with her blue folder. Same two chairs every Tuesday.':
          n?turn(['You can leave your things. I’ll watch them.','You’re early. I haven’t had my own coffee yet.','I saved you the end piece. It’s mostly crust.']):'';
        talk(get('sideStreet',{}).seedGift?'“If you’re looking for your flowers I’ve put them in the window. Turn right at the pot of coffee.”':line,[s.coffee==='idea'&&choice('pots','What would help with the pots?',()=>{
          s.coffee='asked';reply('“Tell Cal I need to see how old the coffee is from the ovens. Here, try reading that little clock with a hot tray in each hand.”');
        }),table(),['Read the paper by the sugar','street-paper','news'],
        !s.tuesday&&n>0&&['Is that chair taken?',()=>reply('“I save it for Isha on Tuesdays from nine till lunch.”'),'chair']]);
        break;
      }
      case 'Chef':
        talk(n?turn([s.five?'He has his hand up before you get to the counter.':'Coffee’s fresh.',
          t.ihopWork?'“Doing a night shift too? I’ll put you by the outlet.”':'“The little one likes the smiley face. I remember.”',
          '“We’re open twenty-four hours. I still go home sometimes.”']):'',
          [choice('five',s.five?'High five again':'High five',()=>{
            s.five=(s.five||0)+1;
            reply(s.five===1?'He dries his hand on his apron first. Smack.':s.five%2?
              'He catches your hand on the way past. He’s carrying four plates on the other arm.':'He switches hands at the last second. You both miss.');
          }),!FarmLife.visiting&&['Order the usual',()=>FarmOutings.look('ihop',{id:'order'},t),'order'],
          (t.ihopWork||t.minutes<360)&&['Say hi to Hayley',()=>FarmNeighbors.waitress(t),'mara'],table(),window.FarmExchange?.receiptOption()]);
        break;
      case 'Bea':
        talk(s.hung?'“The children sent me a picture of my old newspaper '+(s.fold==='boat'?'sailing across a blue rug.':'on a little boy’s head.')+' My first front page on the fridge.”':
          s.fold?'“Did the class like the '+s.fold+'? There’s a whole Sunday section left if they want it.”':
          n?turn(['“I skip straight to the corrections. Force of habit.”','“The photograph is upside down. There’s the swimming pool in the sky.”']):'“Do you suppose they’d have a use for yesterday’s paper at the preschool?”',
          [['Read this morning’s paper','street-paper','paper'],...(!s.fold?['boat','hat'].map(k=>choice(k,'Fold a paper '+k,()=>{
            s.fold=k;reply('Bea flattens the last crease with her thumbnail. “Will you take it to Ms. Rose at the preschool? I want to know what the children do with it.”');
          })):[['Read together',()=>reply('For about ten minutes there’s just the sound of the paper. She slides half of it across to you.'),'read']])],
          area==='ihop'?'Lunch break · the crossword is almost finished.':'Sunday section · same seat by the wall.');
        break;
      case 'Cal':{
        const done=['clock','chalk'].includes(s.coffee);
        const pick=(k,label)=>choice(k,label,()=>{
          s.coffee=k;note('coffee',k==='chalk'?'The coffee timer turned into a piece of chalk.':'The coffee timer lost its last beep.');
          reply(k==='chalk'?'He shuts the laptop. “You know, I’ve got a little blackboard in the trunk.”':
            'He puts two big digits on the screen. “I can see that from the other end of the room.”');
        });
        talk(done?s.coffee==='chalk'?'“I wrote twelve hundred lines for that. Jo says the chalk works great.”':
          '“Jo uses the timer every day. I took the sound out.”':s.coffee==='asked'?'“Right. One glance from across the room. What would you do?”':
          s.coffee==='idea'?'“Jo’s at Panera. She always remembers who likes what. I never thought to ask her.”':
          n?'“I’ve got five different sounds for when the coffee gets cold. Want to hear them?”':'',[
            !s.coffee&&choice('ask','Has Jasmine said what she needs?',()=>{s.coffee='idea';reply('He closes the laptop. “I’ve spent all morning picking a noise. Would you ask Jo at the Panera counter what she actually needs?”');}),
            s.coffee==='asked'&&pick('clock','Show the minutes in big numbers'),
            s.coffee==='asked'&&pick('chalk','Write the time on a slate'),
            done&&['What else are you building?',()=>reply('“A program that remembers where I left off. I’m trying to remember where I left off.”',[familiar&&['Where can I plug in?',()=>reply('“The booths at Panera and both work tables at True Texas BBQ. Look for the yellow sockets.”'),'outlets']]),'next']
          ],area==='ihop'?'Breakfast for dinner · the computer is still open.':'Hudson slides the laptop over so you can see the code.');
        break;
      }
      case 'Tess':{
        const later=s.lesson&&shift>s.lessonAt;
        const lesson=(key,label)=>choice(key,label,()=>{
          s.lesson=key;s.lessonAt=shift;
          reply(key==='dots'?'Tess draws a square with four dots and grows it to nine. “I’ll let them do the next one.”':
            'She pulls a chair around to your side. “From here I can see the back of my head would cover up the whole board.”');
        });
        talk(later?s.lesson==='dots'?'“They got to a hundred. Kit’s still got the napkin we used.”':
          '“I sat down with them like you showed me. A kid at the back came up to teach the last bit.”':
          s.lesson?'She’s practicing on the person across from her. You can see where she crossed out the first line.':
          n?'“How would you start a lesson on squares?”':'“Any idea how I explain square numbers?”',[
            !s.lesson&&lesson('dots','Add a row and a column of dots'),
            !s.lesson&&lesson('seat','Sit where a student would sit'),
            later&&['See the book she brought','math','book']
          ],'A lesson plan under the coffee cup.');
        break;
      }
      case 'Sid':{
        const pages=(key,title)=>choice(key,title,()=>{
          s.novel=key;
          reply('He writes until the coffee gets cold. “I’ll be at IHOP between ten and eleven tonight. Come read the first page and see if I got it right.”');
        });
        const draft=s.novel==='cake'?'The driver tilted the mirror to watch the candles. The lady with the cake had been on his route for eleven years. It was the first time he knew when her birthday was.':
          'She got off one stop early. By the time the bus arrived at her house she was already there, pulling the gate closed behind her.';
        talk(s.published?'“Olive’s got a copy. I printed six and left them at bus stops. I wonder who got the other five.”':
          s.novel?area==='ihop'?'“I changed the first page a little. Want to see?”':'“It’s coming along. I’ll be at the pancake place after nine.”':
          '“A woman gets on a bus. I keep stopping there.”',[
            !s.novel&&pages('cake','She’s carrying a birthday cake.'),
            !s.novel&&pages('stop','She gets off a stop early.'),
            area==='panera'&&choice('screenplay','What’s on the yellow page?',()=>{
              s.screenplay=true;
              reply(['A screenplay. The first page says “INT. BUS. MORNING.” There are nine more pages. Each one says “LATER.”',
                get('sideStreet',{}).shows?.length?'“You got a whole film out of a hat. How hard can a bus be?”':
                '“I need a place to show the thing. I hear there’s a projectionist living three doors down.”'],[['Tell him about Susie','susie','show']]);
            }),
            s.novel&&(area==='ihop'||s.published)&&choice('page','Read the first page',()=>{
              s.published=true;note('page','I read the first paragraph of a novel at the pancake counter.');
              reply([draft,'“Olive’s always got her nose in a book. I’ll leave her a copy at the bus stop. Ask her what she thinks.”']);
            })
          ],area==='ihop'?'A plate full of crumbs. The top sheet is covered in writing.':'A novelist sharpening a pencil with a pocketknife.');
        break;
      }
      case 'Tuesday regular':{
        const after=s.tuesday&&day>s.tuesday;
        talk(after?'There’s a half-finished cup across from her. She catches you looking. “Thank you for saving it.”':
          s.tuesday?'She leans forward when the door opens. Then she goes back to the page.':
          'There are two cups in front of her. She keeps taking a sip from the same one.',[
            !s.tuesday&&choice('save','Move your things off the spare chair',()=>{
              s.tuesday=day;reply('“Thank you. I’ve already had to defend it from three backpacks. Come back next Tuesday morning. I’d like you to meet somebody.”');
            }),
            after&&choice('wait','Sit nearby for a while',()=>{
              s.twoCups=true;note('chair','Someone had finally drunk from the second cup.');
              reply('A hand reaches past her for the sugar. She holds the packet steady while he tears it open. They pick up their conversation in the middle.');
            }),
            ['What’s in the blue folder?',()=>reply('“An algorithm for sharing the last pastry. My coin lands on heads a little too often. How do we give each other a fair chance?”',[
              ['Try two flips',()=>reply('“Heads then tails, you win. Tails then heads, I win. If they match, try again. We each need one of each, so the order is the only thing that matters.”'),'flips']
            ]),'folder']
          ],'Tuesday morning · a blue folder, closed.');
        break;
      }
      default:neighbors();
    }
    return true;

    function neighbors(){
      const picture=familiar&&get('drawings',[])[0];
      const word=familiar&&get('words',[]).slice().reverse().find(w=>typeof w==='string'&&w.trim()&&w.length<30);
      const caption=picture&&typeof picture.caption==='string'?picture.caption:'the picture';
      const same=picture&&s.wall===(picture.cells||caption);
      if(name==='Ms. Rose'){
        const details=homeOnly('seed')?'“We turned our jar over, too. The little root made a U.”':
          homeOnly('light')?'“We had to find a box for the sun today. We lost it under the clouds.”':
          n?turn(['“It’s a good day for finger painting.”','“Quiet time ended early. Somebody had a very good question.”','“All the people in today’s pictures have very long arms.”']):'';
        talk(same?'“Daisy asked me to lower the picture. She wants to see it from the floor.”':
          picture?'“Could I hang a copy of ‘'+caption+'’ down here? At their eye level.”':details,[
            s.fold&&!s.hung&&choice('paper','Give her the paper '+s.fold,()=>{
              s.hung=true;note('paper','Yesterday’s news made its way into a preschool classroom.');
              reply(s.fold==='boat'?'“Daisy’s putting the boat on the blue rug. I’ll send Helen a picture.”':
                '“Pip has been asking for a hat since Monday. I’ll send Helen a picture.”');
            }),
            picture&&!same&&choice('hang','Make a copy for the wall',()=>{
              s.wall=picture.cells||caption;s.wallCaption=caption;s.pinned=(s.pinned||0)+1;
              note('wall','Our drawing went on the classroom wall, two feet off the ground.');
              reply('Ms. Rose puts a dot of tape on each corner. Pip moves a chair so everyone can get close.');
            }),
            word&&['Did she say “'+word+'” here too?',()=>reply('“Several times. She taught it to the rest of us before lunch.”'),'word'],
            familiar&&[picture?'Look at the drawings':'Get out two crayons',picture?'gallery':'draw','draw']
          ]);
        return;
      }
      if(name==='Pip'){
        const build=s.pinned&&s.pipPage!==s.pinned?'“I made the frame around ‘'+s.wallCaption+'’ out of blocks. Don’t touch the blue ones.”':
          word&&s.pipWord!==word?'“Lulu said ‘'+word+'’ so I had to say it too.”':
          s.hung&&s.fold==='hat'?'“Look! All the letters are upside down on my hat. Can YOU read them?”':
          homeOnly('bridge')?'“A book can be a bridge. Did you know? I need another one to get BACK.”':
          s.passenger?'“Daisy got a ticket for a giraffe. I might have to make the tunnel taller.”':
          s.train?'“I made a station at the other end. Daisy says I have to wait for the passengers.”':
          n?'“It fell over. Come see how tall it was.”':'';
        if(s.pipPage!==s.pinned)s.pipPage=s.pinned;else if(word)s.pipWord=word;
        set('regulars',s);
        talk(build,[!s.train&&choice('train','Leave a gap for the train',()=>{
          s.train=true;reply('He takes one block off the bottom very, very carefully. The whole tower stands. “Go tell Daisy!”');
        }),s.train&&choice('ride','Push the train through',()=>{
          s.ride=true;note('train','The train fit under Pip’s tower without losing its chimney.');
          reply('It clears the tower by the height of one finger. Pip looks at his finger for a long time.');
        }),familiar&&['Try a bridge at home','bridge','bridge']]);
        return;
      }
      if(name==='Daisy'){
        const here=s.pinned&&s.daisyPage!==s.pinned?'“I can see ‘'+s.wallCaption+'’ from here. See? This is how tall I am when I sit down.”':
          word&&s.daisyWord!==word?'“Do you know how to say ‘'+word+'’? I do.”':
          s.hung&&s.fold==='boat'?'“We need more blue. This boat goes all the way to the ocean.”':
          homeOnly('magnet')?'“The train rolled away before I touched it. I’m going to do it again.”':
          n?'“I put the crayons in the order I like them. You can have this half.”':'';
        if(s.daisyPage!==s.pinned)s.daisyPage=s.pinned;else if(word)s.daisyWord=word;
        set('regulars',s);
        talk(here,[s.train&&!s.passenger&&choice('ticket','Pip made a place for the train.',()=>{
          s.passenger=true;reply('She makes two tickets. A small one for herself and a long one for a giraffe.');
        }),familiar&&['Take a crayon','draw','draw'],familiar&&word&&['Look up the word','words','words']]);
        return;
      }
      if(name==='June'){
        talk(s.hung?'“Bea showed me that picture on her fridge. Imagine saving a whole newspaper for that little '+s.fold+'.”':
          s.twoCups?'“I think Isha’s going to need a bigger table next Tuesday.”':
          s.corner?'“Jo’s started moving the chairs out a little. More room at the table.”':
          n?turn(['“Tuesdays at nine, watch the door at Panera.”','“The first person at the bakery is usually Bea. I think she flags down the paper truck.”']):'',
          [['Where do people work around here?',()=>reply('“Panera, if it’s light out. When it’s late they carry everything over to IHOP. I don’t know when Sid sleeps.”'),'work']]);
      }else if(name==='Kit'){
        talk(s.lesson&&shift>s.lessonAt?s.lesson==='dots'?'“Tess showed me a trick. You can add all the odd numbers up to nineteen on a napkin without doing any arithmetic.”':
          '“Tess sat at my desk. I got to teach the last part of her lesson.”':
          n?'“My friend Tess studies at Panera. After three she goes to the pancake place.”':'',[
            s.lesson&&['Teach me what Angela taught you.',()=>reply('He draws ten rows of ten dots on a scrap of paper, then draws a single stair around the outside. “What comes next?”',[
              ['Twenty more dots?',()=>reply('“That’s ten down this side and ten along the bottom.” Kit folds the napkin over. “See that little hole at the corner?”'),'twenty'],
              ['Twenty-one, counting the corner.',()=>reply('He fills in the corner. “Now it’s eleven by eleven. You didn’t even have to count the first hundred.”'),'corner'],
              ['Open the math book','math']
            ]),'teach'],
            !s.lesson&&['Who drew on the napkin?',()=>reply('“Tess. She’s trying to show me why a square grows by an odd number. If you see her at Panera before lunch, ask her to draw it for you.”'),'napkin']
          ]);
      }else if(name==='Olive'){
        talk(s.published?s.novel==='cake'?'“I know that bus driver. He used to wait for me if he saw me running. How did Sid know about the cake?”':
          '“There’s no way she walks faster than the bus. I’ve been thinking all day about how she got there.”':
          s.novel?'“Sid’s been carrying a yellow pad to IHOP at night. I think he’s got past the first sentence.”':
          n?'“I always bring two books. If you’ve got just one you can finish it before you get to your stop.”':'',[
            s.published&&!s.reader&&choice('share','Leave the story for the next rider',()=>{
              s.reader=true;note('bus','We put the first page back where the next rider would find it.');
              reply('Olive slips the page into a clear sandwich bag before she tucks it behind the timetable.');
            }),['What are you reading?','library','reading']
          ]);
      }else if(name==='Finn'){
        talk(s.coffee==='chalk'?'“Jo’s got a board with one number on it. I’ve never had to ask about the coffee since.”':
          s.coffee==='clock'?'“The counter says five. I can tell how fresh the coffee is from out here.”':
          s.five?'“The guy at IHOP’s got everybody doing that now. Even the delivery people.”':
          n?'“I’ve seen Cal testing an alarm. I think the whole street has heard it.”':'',
          [!s.reader&&['Where’s the fresh coffee?',()=>reply(s.coffee==='chalk'||s.coffee==='clock'?
            '“At Panera. I check the time by the register before I decide whether to cross the street.”':
            '“Look for Cal’s laptop at IHOP before noon, or Panera just after. He’s trying to solve that very problem.”'),'coffee'],
            s.reader&&['Did you find the story by the bus stop?',()=>reply('“The story? I got to the second paragraph before the bus came. I’ll get the rest tomorrow.”'),'bus']]);
      }
    }
  }
  function listen(s,t,guests){
    const {show,text,fine,canvas,animate,event,set}=FarmPage;
    const names=guests.map(q=>q.name).join(' and ');
    const thought=guests.some(q=>(q.counterName||q.name)==='Tuesday regular')?'Jo takes the question to the other end of the table. Isha has a finger in her book.':
      guests.some(q=>(q.counterName||q.name)==='Tess')?'Tess asks whether you can write on a paper napkin in pencil. Someone gets out a pen.':
      guests.map(q=>q.name).join(' and ')+' are trying to remember whose turn it is to get the coffee. Both get up.';
    function sit(five){
      if(five){s.corner=true;set('regulars',s);event('neighbor-table','Someone pulled up a chair at Panera. We nearly missed half the story.');}
      const root=show('At the corner table',canvas(126,54,'Cups around a table')+
        fine('You, Jasmine, '+names+(five?' and the person in the next booth':''))+
        text(five?'You’re still talking about it. When you turn around, the people on the other side are already talking about something else.':FarmCoffee.local(thought)),
        [!five&&['Pull up a chair for the next table',()=>sit(true),'seat'],
         five&&['Turn around',()=>FarmPage.scene('The other conversation','“I said I could get you a piano. I didn’t say I could get it upstairs.”',
           [['Where did it end up?','neighbor-music','music'],['Read about the five chairs','five-chairs','paper']]),'hear'],
         ['Go back to work',closeModal,'bye']],'neighbor');
      animate(root,({rect:r,ellipse:e},n)=>{
        r(0,0,126,54,'#995338');for(let j=1;j<54;j+=7)r(0,j,126,1,'#c07740');
        for(let i=0;i<(five?5:4);i++){
          const [x,y]=[[27,14],[28,39],[88,13],[87,39],[108,26]][i];
          const color=five&&i>1?'#a4dfbc':'#ffdc96';
          e(x+6,y,4,4,color);e(x+6,y,2,2,'#794830');e(x,y+2,8,8,'#683b30');e(x,y,8,8,color);e(x,y,6,6,'#482b32');
          if(!t.night)r(x-4,y-3,2,1,'#b4755f');
          for(let j=0;j<5;j++)r(x+Math.round(Math.sin((n+i)/4+j)) ,y-4-j*2,1,1,'#fff5b880');
        }
        r(48,14,22,23,'#fff0ca');for(let j=0;j<4;j++)r(51,18+3*j,13-j%2*4,1,'#8d7770');
        r(52,33,20,2,'#da8044');r(70,33,3,2,'#f5788a');
      },200);
    }
    sit(false);
  }
  return {locals,meet};
})();
