/* Small jobs around the quay. The lights in the little paper theatre
   correspond to things people have actually done in this save. */
'use strict';
window.FarmBinderyStories=(()=>{
  const {text,fine,open}=FarmPage;
  const B=()=>FarmBindery,E=()=>FarmBinderyEditions;
  const close=['Step away',()=>closeModal(),'close'];
  const index=['After work',()=>almanac(),'almanac'];
  const page=(...a)=>B().page(...a);
  const say=(...a)=>B().say(...a);
  const catalog=[
    ['Three interrupted calls','charles',s=>s.calls?.done,'Wire the airport recorder back together.'],
    ['The second front','max',s=>s.books?.some(v=>v.other),'Give a book two beginnings.'],
    ['An hour for Tracy','tracy',s=>s.timeOff?.done,'Fit three jobs around a whole hour of reading.'],
    ['A little heavier','eva',s=>Object.keys(s.letters||{}).length,'Get a book back from one reader.'],
    ['The first stone','kira',s=>s.past?.done,'Try fitting the captions to the photographs.'],
    ['Hollow Days','linn',s=>s.theatre?.done,'Put on a play in the middle of a word.'],
    ['The poem you can eat','kathy',s=>s.poem?.done,'Pass a poem all the way around the table.'],
    ['Through the post','diana',s=>s.walk?.done,'Walk a letter from the library to the quay.'],
    ['A signature after lunch','jenni',s=>s.books?.some(v=>v.stamp),'Eat something. Then sign a copy for Jenni.']
  ];
  function completion(s){return catalog.filter(([,k,test])=>test(s)).length;}
  function almanac(){
    const b=B(),s=b.read(),n=completion(s);
    page('After work',b.dateLine()+b.little(n+' / 9 lamps',n===9?'The curtain is up':'The Hollow Days theatre')+
      text('Each person has a place in the audience. Their little lamp comes on as you make something together. The rooms stay open after they leave.'),[
      n===9&&['An evening in two directions',showtime,'evening'],
      ...catalog.map(([name,k,test,detail])=>[(test(s)?'✓ ':'')+name,()=>visit(k),'story-'+k,b.name(k)+'   ·   '+detail]),
      ['People on the quay',()=>FarmBinderyCast.directory(),'people'],b.back,b.close
    ],{kind:'house',count:n});
  }
  function visit(k){
    return ({charles:terminal,max:publisher,tracy:hours,eva:()=>E().lend(),kira:history,linn:hollows,
      kathy:dinner,diana:walk,jenni:lunch})[k]();
  }
  const calls=[
    ['MOTH   07',['On the moving pavement','I walked backward for eleven minutes','so I could stay beside the window.'],
      'A plane crosses the window near the end. The microphone picks up the sound of someone getting back onto the moving pavement.'],
    ['FINCH   12',['After the last plane went out','a little luggage cart followed it','as far as the edge of the sea.'],
      '“No, leave in the sound of the wheels. They tell you when it stopped following.”'],
    ['WREN   31',['If you do see the pilot','please give her the sentence she left here','and tell her I found somewhere to put the sky.'],
      'There’s a short silence, then a second voice. “That’s the one. I left it in the front pocket.”']
  ];
  function terminal(){
    const b=B(),v=b.part('calls'),n=v.done?Math.min(2,v.review||0):v.index||0,[flight,parts,note]=calls[n];
    if(v.done)return page('The departure board',b.little(flight,'A clear signal')+
      b.span('Charles',parts.join(' '))+text(note),[
        ['Another message',()=>{b.save('calls',{review:(n+1)%3});terminal();},'next'],
        ['Find a manuscript',()=>E().cabinet(),'cabinet'],index,b.back,close
      ],{kind:'flight',i:n});
    const path=v.path||[],order=[[2,0,1],[1,2,0],[0,2,1]][n];
    const full=path.length===3,right=path.join('')==='012';
    const copy=path.length?path.map(j=>parts[j]).join(' '):'A little hiss. Someone is running.';
    page('The listening gallery',b.little(flight,'Call '+(n+1)+' / 3')+
      (!n&&!path.length?say('charles','Can you hear me? I’m at the gate. No, wait. I’m at the other end of the tape.'):
        fine('Put the three pieces of the sentence back in the order you hear them.'))+
      b.span('Your tape',copy)+(full?text(right?note:'There’s a bump where the pieces should join. Try shifting a phrase.'):''),[
      ...order.filter(j=>!path.includes(j)).map(j=>[parts[j],()=>{b.save('calls',{path:[...path,j]});terminal();},'part-'+j]),
      right&&[n===2?'File the three messages':'Listen for another flight',()=>{
        if(n===2)b.mark('airport','Three calls from Charles reached the right side of the tape.');
        b.save('calls',n===2?{done:true,path:[],review:2}:{index:n+1,path:[]});terminal();
      },'next'],
      !!path.length&&['Take one off',()=>{b.save('calls',{path:path.slice(0,-1)});terminal();},'undo'],
      ['The manuscript cupboard',()=>E().cabinet(),'cabinet'],index,b.back,close
    ],{kind:'flight',i:n});
  }
  function publisher(){
    const b=B(),s=b.read(),seen=s.publisher||0,all=E().all(),single=all.find(v=>!v.other),both=all.find(v=>v.other);
    const place=window.FarmLoop?.place('michael',b.now()),together=place==='book'&&FarmBinderyCast.place('max',b.now())==='stacks';
    const stamp=window.FarmLoop?.book('michael')?.piece;
    const lines=[
      [say('max','Michael says hello.')+say('michael','Hello.')+say('max','He’s sitting right next to me. I thought I’d pass it along.')],
      [say('max','How on earth could a publisher take on a book like this? There’s another book almost exactly as long on the floor.')+
        say('michael','What happens if you cut the floor out?')],
      [say('max','I came here to say no. Then I had to explain the book to Michael. I got halfway through and went looking for the rest of it.')+
        say('michael','He was gone an awfully long time.')]
    ];
    page('A difficulty with the spine',fine(together?'Across the open doorway to the dictionary.':'A saved call from the table by the dictionary.')+
      lines[seen%3][0]+(stamp?b.span('A note from the dictionary',stamp):'')+
      (both?text('Max has set “'+both.title+'” on its edge. Michael starts at the other end and they read toward one another.'):''),[
      ['Listen a little longer',()=>{b.write({publisher:seen+1});publisher();},'more'],
      single&&['Bind what you left out',()=>E().choose(single.ms,single.id),'reverse',single.title],
      both&&['Read from Michael’s end',()=>E().bookPage(both.id,true),'read'],
      ['Begin an edition',()=>E().work(),'current'],
      window.FarmLoop&&['Find Michael',()=>FarmLoop.route('michael'),'michael'],
      index,b.back,close
    ],{kind:'phone'});
  }

  // Eight twenty-minute slots. Every job owns its whole interval. Moving
  // one appointment is legal even if it temporarily overlaps another.
  const jobs=[['Load paper',2,0,3],['Sign for ink',1,0,7],['Stack copies',2,3,6]];
  const times=['10:00','10:20','10:40','11:00','11:20','11:40','12:00','12:20'];
  function calendar(starts){
    const slots=Array.from({length:8},()=>[]);
    for(let i=0;i<3;i++)for(let k=0;k<jobs[i][1];k++)slots[starts[i]+k].push(i);
    let free=-1;
    for(let i=0;i<6;i++)if(slots.slice(i,i+3).every(x=>!x.length)){free=i;break;}
    return {slots,free,conflict:slots.findIndex(x=>x.length>1)};
  }
  function hours(){
    const b=B(),v=b.part('timeOff');
    if(v.done)return page('An hour with a book',b.little(times[v.first],'Tracy’s own hour')+
      say('tracy','Do you know what I like best about this one? I’ve been holding it all morning without once having to lift the rest of the pile.')+
      b.span(v.title,v.line),[
        v.id!=null&&['Read with her',()=>E().bookPage(v.id),'book'],
        ['Find an hour tomorrow too',()=>timetable(true),'again'],
        index,b.back,close
      ],{kind:'person',person:'tracy'});
    timetable(false);
  }
  function timetable(again){
    const b=B(),key=again?'tomorrow':'timeOff',v=b.part(key);
    const starts=v.starts||[0,3,5],sel=v.sel||0,[label,len,left,right]=jobs[sel];
    const {slots,free,conflict}=calendar(starts),success=free>=0&&conflict===-1;
    const status=conflict>=0?'Two jobs at '+times[conflict]+'. Move one of them.':
      free<0?'There are three little breaks. Bring them together.':'One whole hour starting at '+times[free]+'.';
    const picture={kind:'break',slots,sel,free};
    const root=page('Tracy’s morning',text('Give Tracy three empty spaces in a row. Each space is twenty minutes. Tap a job, then choose its start.')+
      b.group('jobs',3)+b.little(label,len*20+' minutes')+b.group('time',4)+b.span('The desk',status),[
        success&&['Put up the sign',()=>chooseBook(free),'read'],
        ['Mark a possible hour',()=>{b.save(key,{starts:[0,7,5]});timetable(again);},'hint'],
        ['Clear my changes',()=>{b.save(key,{starts:[0,3,5],sel:0});timetable(again);},'reset'],
        index,b.back,close
      ],picture);
    b.row(root,'jobs',jobs.map(([name],i)=>[name,()=>{b.save(key,{sel:i});timetable(again);},'job-'+i,times[starts[i]],sel===i]));
    b.row(root,'time',times.map((time,i)=>[time,()=>{
      if(i<left||i>right)return;
      starts[sel]=i;b.save(key,{starts});timetable(again);
    },'time-'+i,slots[i].length?slots[i].map(v=>['Paper','Ink','Books'][v]).join(' + '):'Free',starts[sel]===i]))
      .querySelectorAll('button').forEach((button,i)=>{button.disabled=i<left||i>right;});
  }
  function chooseBook(first){
    const b=B(),books=E().all();
    const pick=(title,line,id=null)=>{
      b.save('timeOff',{done:true,first,title,line,id});
      b.mark('hour','We found an hour when Tracy could read one of the books she’d made.');
      hours();
    };
    page('Which book?',say('tracy','I’ve got an entire hour, but it’s going to take most of it to pick something. What have you got there?'),[
      ...books.map(v=>[v.title,()=>pick(v.title,E().manuscripts[v.ms].pages[0][v.cuts[0]],v.id),'read-'+v.id]),
      ['The book already on her desk',()=>pick('The book with no jacket','The bridge keeper’s daughter had been told she could turn the bridge once a year. At a quarter to twelve on the last day of December she looked up at the empty road.'),'spare'],
      index,close
    ],{kind:'book',ink:2,ms:4});
  }
  const cases=[
    ['The mayor laid the last stone before the first tree went in.',
      'A small tree in a wire cage. Three steps. The bottom stone is still on the cart.',
      'Four steps and a tree. The top of the cage has lifted an inch off the ground.',
      ['The cart came after the steps','The tree was there first','There was never a cage'],1,
      'The child leaning on the cart is holding a watering can. On the back, in a different hand, someone has written “My first paid job.”'],
    ['People always came by the upper road.',
      'Two people and a donkey. A rope disappearing into the river. No road up the hill.',
      'The new road passes right over the place where the donkey is standing. The rope is still there.',
      ['They crossed by ferry','They swam down the road','Nobody kept donkeys'],0,
      'There’s an old ferry token pinned to the corner of the sheet. The donkey rode free.'],
    ['The garden clock was never moved.',
      'At noon on the first day of spring the tip of the long hand just touches the library roof in the picture.',
      'A second picture from the same window. Same date, a year later. The clock base now covers the steps. The library is to its left.',
      ['A different season','The clock ran slow','They put it on the steps'],2,
      'Under the last picture is a bill for moving one clock, less the cost of mending a step.']
  ];
  function history(){
    const b=B(),v=b.part('past'),i=v.i||0,k=v.photo||0,c=cases[i],right=v.pick===c[4];
    const position=v.done?'Read again':'Study '+(i+1)+' of 3';
    const caption=right?c[5]:v.pick==null?'What did the caption leave out?':'The other picture tells a different story. Try comparing them.';
    const r=page('The paper garden',b.little(position,'Kira’s file')+b.span('The typed caption',c[0])+
      b.group('photos')+text(c[1+k])+b.span('Kira',caption),[
        ...(!right?c[3].map((label,j)=>[label,()=>{b.save('past',{pick:j});history();},'answer-'+j]):[]),
        right&&[i===2?'Put the pictures back':'Try one more',()=>{
          if(i===2){
            b.save('past',{done:true,i:0,pick:null,photo:0});b.mark('garden','Kira took us back to the street before the road.');
            return page('Outside the folder',say('kira','That was fun. You know what I’d like to do now? Go outside and find that step.')+
              text('The sun is already on it. The middle has been worn down just enough to make a good place to sit.'),[
              ['The garden',b.go('garden'),'garden'],index,b.back,close
            ],{kind:'past',i:2,photo:1});
          }
          b.save('past',{i:i+1,pick:null,photo:0});history();
        },'next'],
        ['I’d like to stop',()=>page('Her own afternoon',say('kira','So would I. I promised to read as long as I liked it. I’m getting rather fond of that agreement.')+
          text('Kira keeps the file open with a smooth stone. You can both come back.'),[index,b.back,close],{kind:'person',person:'kira'}),'stop'],index,b.close
      ],{kind:'past',i,photo:k});
    b.row(r,'photos',['First view','Second view'].map((label,j)=>[label,()=>{b.save('past',{photo:j});history();},'view-'+j,'',k===j]));
  }

  const doors=[
    ['LIGHT',['elm','air','ago','the','ate'],'A small circle of light falls on the stage. It takes a bow.'],
    ['SHEET',['use','the','bed','tea','ate'],'A sheet gets up off an empty bed and takes the light for a walk.'],
    ['STAGE',['ash','ate','cat','egg','tea'],'The light comes back carrying a sheet. It’s folded into the shape of the house we’re sitting in.']
  ];
  const spare=['oak','dog','pen','ash','two','all','sun','ago','hat','pin','cup','try','bed','net','ivy'];
  function holes(i,j){
    const want=doors[i][1][j],offset=i*5+j,clear=spare.filter(v=>v[1]!==want[1]);
    const choices=[clear[offset%clear.length],clear[(offset+3)%clear.length]];
    choices.splice((j+i)%3,0,want);return choices;
  }
  function hollows(){
    const b=B(),v=b.part('theatre'),i=v.i||0,j=v.j||0,[title,words,body]=doors[i];
    if(v.done)return page('Hollow Days',say('linn','I meant to put Halloween on the poster. Then I got to the middle of the word and started to wonder what was in there.')+
      text(body)+fine('Act '+(i+1)+' of 3   ·   '+title),[
        ['Turn the little handle',()=>{b.save('theatre',{i:(i+1)%3});hollows();},'next'],
        ['The evening bill',showtime,'playbill'],index,b.back,close
      ],{kind:'play',i,lit:true});
    const picks=v.picks||Array(5).fill(null),row=picks.map(x=>x?x[1].toUpperCase():'·').join('');
    const match=row===title;
    const root=page('Hollow Days',fine('Act '+(i+1)+' of 3   ·   Linn’s paper theatre')+
      text('Take the middle letter of each word. Light all five little windows to spell '+title+'.')+
      b.group('windows',5)+b.group('words',3)+b.little(title,row)+
      (match?text(body):fine('Pick a window above the words to change an earlier letter.')),[
      match&&[i===2?'Light the marquee':'Open the next curtain',()=>{
        if(i===2)b.mark('hollow','Linn let the light out of the middle of a word.');
        b.save('theatre',{i:i===2?0:i+1,done:i===2,picks:null,j:0});hollows();
      },'next'],index,b.back,close
    ],{kind:'play',i,lit:match,row});
    b.row(root,'windows',picks.map((w,k)=>[row[k],()=>{b.save('theatre',{j:k});hollows();},'window-'+k,w||'—',j===k]));
    b.row(root,'words',holes(i,j).map((word,k)=>[word.toUpperCase(),()=>{
      picks[j]=word;
      const bad=picks.findIndex((v,n)=>v!==words[n]);
      b.save('theatre',{picks,j:bad<0?j:bad});hollows();
    },'word-'+k,'',picks[j]===word]));
  }
  const dishes=[
    ['Bread','The last of the bread went around the table.','Butter'],
    ['Butter','A little boat of butter went out in the spoon.','Soup'],
    ['Soup','In the soup a yellow window opened.','Lemon'],
    ['Lemon','I put a slice of sunlight in your glass.','Water'],
    ['Water','You passed the glass to someone I had never met.','Salt'],
    ['Salt','She knew exactly where I kept the salt.','Bread']
  ];
  function dinner(){
    const b=B(),v=b.part('poem'),path=v.path||[],beat=path.length,order=[4,2,5,1,0,3];
    if(v.done){
      const j=v.verse||0;
      return page('Pass it on',b.little('Place '+(j+1),'The good plates')+
        b.span(dishes[j][0],dishes[j][1])+
        (j===5?say('kathy','You see why I couldn’t paste it into a letter? Who’d reach over and take the glass from me?'):
        fine('Read this line aloud to the person on your left, then pass them the plate.')),[
          ['Pass the '+dishes[j][2].toLowerCase(),()=>{b.save('poem',{verse:(j+1)%6});dinner();},'pass'],
          ['The evening bill',showtime,'playbill'],index,b.back,close
        ],{kind:'dinner',path:[0,1,2,3,4,5],mark:j});
    }
    const r=page('A poem for six',say('kathy','I’ve tried copying this poem into a letter. It keeps coming out with the guests missing.')+
      text('Begin with bread. Bring the next dish on the card. The lines are on the plates.')+
      b.group('places',3)+b.region('next'),[
        ['Read around the table',()=>{
          if(beat!==6)return b.put(r,'next',b.span('Still to pass',dishes[beat][0]));
          b.save('poem',{done:true,verse:0});b.mark('poem','Six dishes made a poem when we passed them in the right order.');dinner();
        },'read'],
        beat&&['Put one back',()=>{b.save('poem',{path:path.slice(0,-1)});dinner();},'undo'],index,b.back,close
      ],{kind:'dinner',path});
    function choose(i){
      if(i!==beat)return b.put(r,'next',b.span('Kathy',beat===6?'All six plates are here.':i<beat?'That one’s just gone by.':'Could I have the '+dishes[beat][0].toLowerCase()+' first?'));
      b.save('poem',{path:[...path,i]});dinner();
    }
    b.row(r,'places',order.map(i=>[dishes[i][0],()=>choose(i),'dish-'+i,path.includes(i)?'Passed':'',path.includes(i)]));
    b.put(r,'next',beat?b.span(beat===6?'Read from the beginning':'Pass '+dishes[beat-1][2].toLowerCase(),dishes[beat-1][1]):b.little('First course','Bread'));
  }

  // The letter follows a physical path through three rooms. The slips
  // themselves are also shortcuts for readers who prefer the directory.
  const walks=[
    ['stacks','The bookmark drawer','I took a book out of the library today.','I took a map out of a book today.','ticket'],
    ['garden','The book in the grass','A little of the garden was sticking out between the pages.','A whole tree had been folded along the crease.','memory'],
    ['letter','Marks on the stone','I sat down on the step where we used to leave our shoes.','I found another set of initials beside ours.','stamp'],
    ['letter','The postbox','For a minute I could almost see you coming around the corner.','I left a place beside me in case you came by.','post']
  ];
  function walk(){
    const b=B(),v=b.part('walk'),parts=v.parts||[],i=parts.length,room=walks[i],here=FarmGame.inspect().area;
    if(v.done)return page('A blue envelope',b.span('Diana’s letter',parts.join(' '))+
      (v.note?b.span('A line in your hand',v.note):'')+
      b.span('On the other side','I did come. You’d gone into the library to return the book. Shall we walk a little more slowly tomorrow?'),[
        ['Where the walk began',b.go('stacks'),'stacks'],index,b.back,close
      ],{kind:'mail',closed:false});
    if(!room){
      const root=page('The other side of the envelope',b.span('Four stops',parts.join(' '))+
        b.field('extra','A line of your own, if you like',110,v.note||'')+
        fine('Diana folds the page along an old crease.'),[
        ['Post it on the quay',()=>{
          b.save('walk',{done:true,note:root.querySelector('input').value.trim()});
          b.mark('walk','Diana wrote a letter that took exactly one walk.');walk();
        },'post'],index,b.back,close
      ],{kind:'mail',closed:true});
      root.querySelector('input').oninput=e=>b.save('walk',{note:e.target.value});return;
    }
    const [place,label,a,c,obj]=room,arrived=here===b.room(place);
    page('Diana’s walking letter',b.little((i+1)+' / 4',b.label(place))+
      (i?b.span('In her pocket',parts.at(-1)):say('diana','Would you come along? I have a letter to write and I’m much better at it when my feet are going.'))+
      text(arrived?'Here at '+label.toLowerCase()+', which sentence should go on the paper?':'The next stop is '+label.toLowerCase()+'.'),[
      ...(arrived?[a,c].map((line,j)=>[line,()=>{b.save('walk',{parts:[...parts,line]});walk();},'line-'+j]):[
        ['Walk to the next stop',()=>{open(b.room(place));FarmGame.walkTo({kind:'look',id:obj});},'go']]),
      i>0&&['Lift the last sentence',()=>{b.save('walk',{parts:parts.slice(0,-1)});walk();},'undo'],index,b.back,close
    ],{kind:'walk',i});
  }
  const bites=['A pear','A warm sandwich','A bowl of soup'];
  function lunch(){
    const b=B(),s=b.read(),v=s.lunch,today=v?.day===b.day(),books=E().all();
    page('Beside the signature',say('jenni',today?'There. You can go back to work now if you like. I’ve been waiting for a chance to ask you about the book.':
      'When was the last time you ate something? I’m going to put my hand on the paper until you can tell me.')+
      (today?b.span('In the lunch basket',bites[v.food]+'   ·   '+b.date(v.minute)):text('It smells very good, whatever it is.')),[
        ...(!today?bites.map((food,i)=>[food,()=>{b.write({lunch:{day:b.day(),minute:b.minute(),food:i}});lunch();},'food-'+i]):[]),
        ...books.slice().reverse().map(v=>[v.stamp?'Read the inscription':'Sign “'+v.title+'”',()=>autograph(v.id),'book-'+v.id,v.stamp?v.title:null]),
        !books.length&&['Make a copy for Jenni',()=>E().work(),'current'],index,b.back,close
      ],{kind:'basket',food:today?v.food:-1});
  }
  function autograph(id){
    const b=B(),s=b.read(),v=E().volume(id);
    if(v.stamp)return page(v.title,b.span('By the crumb on the page',v.stamp)+
      say('jenni','If it’s all right with you I’ll keep it open at this end.'),[
        ['Open that copy',()=>E().bookPage(id),'open'],index,b.back,close
      ],{kind:'book',ink:v.ink,ms:v.ms});
    if(s.lunch?.day!==b.day())return lunch();
    const food=bites[s.lunch.food].toLowerCase();
    const root=page('A copy for Jenni',text('She’s placed a pencil on the title page of “'+v.title+'”. There’s room for a line beside the mark left by your lunch.')+
      b.field('name','A line for Jenni',110,'For Jenni, who brought me '+food+'.'),[
        ['Sign the copy',()=>{
          const stamp=root.querySelector('input').value.trim()||'For Jenni, after lunch.';
          E().update(id,{stamp});b.mark('jenni','Jenni’s edition has a signature and a small reminder that we ate lunch.');autograph(id);
        },'sign'],index,b.back,close
      ],{kind:'book',ink:v.ink,ms:v.ms});
  }

  function showtime(){
    const b=B(),s=b.read(),n=completion(s),ready=n===9,books=E().all().filter(v=>v.other);
    if(!ready)return page('Seats in a paper house',b.little(n+' / 9','Lit windows')+
      say('linn','A play needs a book, a thread to turn the page, lights behind the paper and people to open the doors. We’re still getting ready.')+
      text('The next lamp belongs to '+b.name(catalog.find(([,k,test])=>!test(s))[1])+'.'),[
        ['See what’s left',almanac,'list'],['Make a little play',hollows,'hollows'],b.back,close
      ],{kind:'house',count:n});
    page('An evening in two directions',b.little(n+' lamps','The Hollow Days theatre')+
      say('linn','There’s a person behind each window, ready to read their line. You give the signal. One lamp or two?')+
      (s.show?.parts?.length?text('A program from the last performance is pinned to the door.'):''),[
        ...books.map(v=>[v.title,()=>perform(v.id,[]),'play-'+v.id,'The other side   ·   '+v.other.title]),
        s.show?.parts&&['Read the program',()=>curtain(s.show.id,s.show.parts),'program'],
        index,b.back,close
      ],{kind:'house',count:9});
  }
  function perform(id,parts){
    const b=B(),v=E().volume(id),m=E().manuscripts[v.ms],n=parts.length;
    if(n===5){
      b.write({show:{id,parts}});b.mark('show','The nine lamps of the paper house came on, one at a time.');
      return curtain(id,parts);
    }
    const aloud=parts.length?parts[n-1]:0,left=m.pages[n][v.cuts[n]],right=m.pages[n][v.other.cuts[n]];
    const last=n>0?spoken(v,n-1,aloud):'The only sound in the room is someone trying to unfold the program quietly.';
    const c=FarmBinderyCast.identifiers,actors=[c[(2*n)%9],c[(2*n+1)%9]];
    page(v.title,b.little('Scene '+(n+1),'Which window opens?')+text(last)+
      fine('Choose a window to let that voice tell the next part.'),[
      [b.name(actors[0]),()=>perform(id,[...parts,0]),'left',left],
      [b.name(actors[1]),()=>perform(id,[...parts,1]),'right',right],
      ['Let both of them speak',()=>perform(id,[...parts,2]),'both'],
      n>0&&['Rehearse the last scene',()=>perform(id,parts.slice(0,-1)),'undo'],index,close
    ],{kind:'curtain',i:n,actors,ink:v.ink,other:v.other.ink});
  }
  function spoken(v,i,side){
    const pair=E().manuscripts[v.ms].pages[i];
    return side===2?[pair[v.cuts[i]],pair[v.other.cuts[i]]].join('\n\n'):pair[side?v.other.cuts[i]:v.cuts[i]];
  }
  function curtain(id,parts){
    const b=B(),v=E().volume(id),twice=parts.filter(v=>v===2).length,extra=FarmBinderyCast.total(b.read())===9;
    const thanks=twice===5?'At the end, the person beside you has been listening to a different story the whole time. On the way out you tell each other what happened.':
      twice?'Two of the voices fall into step on the way out. For an instant you can hear exactly which page they were on.':
      'In the dark the people behind the closed windows start reading their pages to one another. It’s quite a long time before anybody leaves.';
    page('House lights',text(thanks)+
      (extra?say('jenni','Look closely at the moon. It’s the spoon you brought Kathy. I’ve saved you a seat underneath it.'):say('tracy','I read the whole thing. Then I went back to the beginning to see what I’d missed.'))+
      '<details class="bd-reading"><summary>The program · '+esc(v.title)+'</summary>'+
      parts.map((side,i)=>text(spoken(v,i,side))).join('')+'</details>',[
        ['Choose another version',showtime,'again'],['Walk down to the water',b.go('letter'),'walk'],
        !extra&&['Nine little errands',()=>FarmBinderyCast.tasks(),'tasks'],b.back,close
      ],{kind:'house',count:9,extra});
  }
  const stopData={
    case:['A place to leave a thing','Under the bench is a loose paperback with the title rubbed off. Its owner has left a message on page 37. “If you know how this ends, could you write it down and leave it under the other bench?”','charles'],
    carbon:['The carbon sheet','Someone has written “Michael says hello” with enough force to make three copies. The carbon at the bottom has a drawing of a small waving hand.','max'],
    sundial:['Noon, plus a little','Somebody’s been moving the shadow on the sundial. Today it has reached the point marked ONE MORE PAGE.','tracy'],
    graft:['The paper orchard','There are tiny waistbands of printed paper around the branches. Kira has been marking where the new growth begins.','kira'],
    bridge:['The bridge keeper’s list','Today three people crossed carrying a book. Four came back carrying two. The keeper has put a very small question mark at the bottom of the page.','eva'],
    light:['An inch of daylight','Linn has put a postcard in front of the light. A pinhole in the corner makes a bright spot on the opposite wall. You can put your hand in the sun.','linn'],
    soup:['The deep saucepan','A ladle slowly turns in a small sea of orange. From this close you can see that the letters floating on top are in alphabetical order.','kathy']
  };
  function use(key,id){
    const act={
      break:hours,lunch,sign:lunch,speaker:terminal,flights:terminal,booth:publisher,ticket:walk,
      past:history,memory:walk,post:walk,stamp:walk,paper:walk,letters:hollows,shadows:hollows,
      seats:showtime,playbill:showtime,bells:showtime,poem:dinner
    }[key];
    if(act)return act();
    const [name,line,k]=stopData[key];
    const b=B();
    page(name,text(line)+fine(FarmBinderyCast.roomTone[id]),[
      [FarmBinderyCast.people[k].work,()=>visit(k),'work'],
      ['Find '+b.name(k),()=>FarmBinderyCast.route(k),'find'],index,b.back,close
    ],{kind:'person',person:k,key:id});
  }
  return {use,visit,almanac,autograph,calendar,holes,doors,catalog,completion,showtime};
})();
