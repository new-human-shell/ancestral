/* Walking the seven centuries. No wages or school grades gate a puzzle.
   You can ask for one mark at a time, preserve the finished page, and
   return later to play through it with the marks you have today. */
'use strict';
window.FarmHillCourse=(()=>{
  const S=FarmHill,G=FarmHillSigns,C=S.city;
  const {read,write,roots,letters}=S;
  const stories=[
    ['The gate without a keeper','Move a stone for each sheep or basket that crosses. The count will stand in for someone who went home.','Count the flock','stone'],
    ['A receipt in the rain','Twenty-three years later, someone remembers exactly how many but has forgotten how many of what.','Press a receipt','east'],
    ['Two bells and a boy','A child at the crossing asks for a stranger by name. The warehouse sends back an armful of things.','Find the names','school'],
    ['The sound nobody owned','A new voice needs two sounds in a combination nobody has ever drawn. Cut the names into smaller pieces.','Separate the sounds','west'],
    ['In the mirror shop','Print a message before the next party leaves the pass. Metal remembers the back of the page.','Set the type','shop'],
    ['The light that got lost','Across two ridges and a switchboard, send a name to a person who will never see your page.','Raise four lights','lamp'],
    ['A road made out of words','An apprentice put your signs under the keys of a machine. Teach two travelers to meet on the pass.','Open the glass','lamp']
  ];
  const turn=['Look first','The gate’s little account','Borrow a name','A sharper pencil','Read the other side','The four lamps','Two travelers'];
  const old=['The new house on the bridge still has a hole where somebody put a bell.',
    'A person wearing the expression of a child you knew is struggling with a ledger. Behind that person there’s another child.',
    'A century of people went through the gate. One left the rope going the other way round the wheel.',
    'The child at the crossing is grown. You can tell by the careful way every little name has been written twice.',
    'The upper room has taken in a press. A sharp smell of ink is coming out through the old holes for the bell.',
    'Metal wires travel from house to house. A girl puts her ear to a post to see if anybody wants her.',
    'Somebody has drawn a tiny picture of the whole village and got it to light up. The first figure on the bridge has just moved.'
  ];
  const lead=[
    'The shepherd has a new baby at home. He has gone back for a blanket, leaving the west bank and a handful of stones in your care.',
    'The little clerk pulls a string of counters out of the wall. “Three came across the bridge. We need to send three back.” The first porter brings over three roofs.',
    'A family has come up from the river. They would like someone to meet them. How do you send for a person if you can only write down things?',
    'The new apprentice’s name begins like the boat and ends like the lamp. There’s no picture that says the whole thing.',
    'Under the press a scrap of white paper is being pushed against the faces of twelve little metal letters. The page comes out perfectly backwards.'
  ];
  const echoes=[
    ['A small hand has put one extra woolly stone at the end of the rope. It has a loop around its neck like the bell at the top of the road.',
      'A little girl on the eastern side makes her own string. When the keeper comes home he finds out how many sheep he sent and how many came. They agree.'],
    ['The keeper writes the name of the goods right on the gate. Every time a child says it, a cart rattles through.',
      'There’s an empty patch beside each price now. By morning the little clerk has drawn exactly who ate the last apple.'],
    ['A mouth at the beginning of a row tells the doorkeeper that someone is about to arrive.',
      'People get to the end of the parcel and laugh. They have to read the whole thing again. Someone has come for supper.'],
    ['A new little letter goes into the book. The shadows on the facing page lean toward the morning.',
      'At the end of the row the sun slips into the fold of the paper. By the time the little apprentice is grown all the pages turn this way.'],
    ['After the ink dries, even the smallest vowel has its own square of paper. In a hundred years someone will be able to hear a name the way it sounded today.',
      'The vowels stay in a box under the press. A small boy takes one home at the end of the day and puts it beside his ear.'],
    ['The ridge is bright. People coming home after dark say the keeper’s lamp looks like the sun seen from the bottom of the sea.',
      'A child answers from one house, a woman from the other. After all these years the hill has learned to call back.'],
    ['Through the window someone turns a page toward you.','For a long time nobody moves. Then somebody on the other side picks up a pencil.']
  ];
  const count=n=>[1,2,3,3,3,3,3][n];
  const done=(s,n)=>Number(s.wins[n]||0)>=count(n);
  const verdict=(s,n)=>S.stakes(s,n);
  function nextTask(s){
    if(!s.letter.sent)return {name:'A name for each bank',line:'Two bells are waiting at the bridge. Choose the sounds they ring.',label:'Go to the bridge'};
    if(s.scroll[6])return {name:'The folded page',line:s.final?.note?'Somebody has copied your answer. The pass is still open.':'A little lamp under a roof. The writing underneath looks familiar.',label:'Lift the page'};
    const i=s.age;
    if(done(s,i))return {name:S.names[i],line:'What will survive into the next printing?',label:'Choose the next impression'};
    const [name,line,label,k]=stories[i];
    return {name,line:line+'   ·   '+S.where(k),label};
  }
  function next(){
    const s=read();
    if(!s.letter.sent)return G.naming();
    if(S.past(s))return C().visit(S.now(s));
    if(s.scroll[6])return FarmHillEnding.index();
    if(done(s,s.age))return closing();
    return start(s.age,s.wins[s.age]||0);
  }
  function intro(n){
    const s=read(),c=C(),[name,line,label,k]=stories[n];
    c.page(name,c.date(s)+c.text(old[n])+c.slip('The next errand',line)+
      (n===1&&s.trace.river?c.fine('From the Lower River, a copy of “'+s.trace.river+'” wrapped in dyed thread.'):''),[
        [label,next,'next'],['Visit '+S.village(s,k),c.go(k),'go'],['The people here',FarmHillLives.directory,'people'],
        c.mapLink,c.menuLink,c.close
      ],{kind:'year',age:n});
  }
  function lessons(){
    const s=read(),c=C();
    if(!s.letter.sent)return G.naming();
    c.page('What the bridge taught us',c.text('You can try an old errand with the marks you’ve cut since then. The original printing stays in its year.'),[
      ...S.names.slice(0,s.age+1).map((title,n)=>[title,()=>study(n),'era-'+n,S.materials[n]+'   ·   '+(s.wins[n]||0)+' / '+count(n)]),
      ['The eight pictures',G.dictionary,'words'],c.taskLink,c.menuLink,c.close
    ],'school');
  }
  function study(n){
    const c=C(),s=read();
    if(!s.letter.sent)return G.naming();
    if(!S.has(s,n))return locked(n);
    c.page(S.names[n],c.ribbon('Year '+S.years[n],S.materials[n])+c.text(stories[n][1]),[
      ...Array.from({length:Math.min(count(n),(s.wins[n]||0)+1)},(_,j)=>[(j+1)+' · '+chapter(n,j),()=>start(n,j),'trial-'+j,
        j<(s.wins[n]||0)?'Another try':'In progress']),
      ['All errands',lessons,'study'],c.taskLink,c.menuLink,c.close
    ],{kind:'year',age:n});
  }
  function locked(n){
    const c=C(),s=read();
    c.page('A little farther up the hill',c.text('Someone has marked this place on a map of the future. The date is '+S.years[n]+'.')+
      c.slip('Where I am now',nextTask(s).line),[c.taskLink,c.mapLink,c.menuLink,c.close],{kind:'year',age:n});
  }
  function start(n,j){
    if(n===0)return countGate();
    if(n===1)return receipt(j);
    if(n===2)return rebus(j);
    if(n===3)return alphabet(j);
    if(n===4)return press(j);
    if(n===5)return FarmHillWire.job(j);
    if(n===6)return FarmHillEngine.classroom(j);
  }
  function chapter(n,j){
    return [
      ['The absent shepherd'],['A dry receipt','The last boat'],
      ['Three pictures','At the gate','A name from the river'],
      ['At the knife','At the woodblock','At the foot of the pass'],
      ['The first ink','The brass box','An edition of one'],
      ['A call over the water','The weather vane','An answer in the dark'],
      ['A lamp at the bend','The disappearing stair','Two keepers']
    ][n][j];
  }
  // Finish only a forward step. Replaying old readers never rewrites
  // the ledger, and never awards another advance for the same puzzle.
  function win(n,j,ids,story){
    const s=read(),c=C(),copy=S.past(s)||n!==s.age||j!==(s.wins[n]||0);
    if(!copy){
      s.wins[n]=j+1;
      s.saved[n]={ids:ids.slice(),print:G.pictures(s,ids),story};
      S.reward(s,'errand-'+n+'-'+j,3,(n+j)%2);
      S.remember(s,story);S.step(s);
    }
    delete s.sketch[n+'-'+j];
    write(s);
    c.page(chapter(n,j),c.ribbon(copy?'A second impression':'Three copper',S.materials[n])+
      c.text(story)+c.fine(copy?'Your first impression remains in the book.':
        done(s,n)?'The next printing will carry your choice forward.':'The page is still damp. The next little errand is ready.'),[
        !copy&&[done(s,n)?'Make the next impression':'The next errand',next,'next'],
        copy&&['The other games',lessons,'study'],['See the hill',c.go(stories[n][3]),'go'],
        n===6&&window.FarmSpoolCore&&['Make a Spool postcard',()=>FarmHillEngine.postcard(j),'spool'],
        n===6&&['The machine',FarmHillEngine.index,'glass'],c.menuLink,c.close
      ],{kind:'packet',ids,stamp:G.glyph(s,27)});
  }
  function closing(){
    const s=read(),n=s.age,c=C();
    if(!done(s,n)||S.past(s))return next();
    const page=s.saved[n],v=verdict(s,n),advance=n<6;
    c.page('What we leave behind',c.date(s)+c.text(page.story)+
      c.fine(advance?'The next page is dated '+S.years[n+1]+'. You can walk back into this year whenever you like.':
        'Choose how to leave the last page for the reader who found it.'),[
        [v[0],()=>preview(0),'way-0',v[1]],[v[2],()=>preview(1),'way-1',v[3]],
        ['Stay in this year',c.go(stories[n][3]),'wait'],c.menuLink,c.close
      ],{kind:'packet',ids:page.print,stamp:G.glyph(s,27)});
  }
  function preview(law){
    const c=C(),s=read(),n=s.age,page=s.saved[n],v=verdict(s,n);
    const title=v[law*2],line=v[law*2+1],after=echoes[n][law];
    c.page(title,c.slip('In the next printing',line)+c.text(after)+
      c.fine(n<6?'Turn to year '+S.years[n+1]+'. A copy of the old printing will stay on the shelf.':'A small folded page has come loose from the spine.'),[
        [n<6?'Let '+(S.years[n+1]-S.years[n])+' years pass':'Leave the book here',()=>{
          if(s.scroll[n])return next();
          s.scroll.push({...page,law,title,line,after,step:s.step,seal:G.glyph(s,27)});
          s.age=Math.min(6,n+1);delete s.view;
          s.meters[law]+=2;
          S.award('year-'+n,'In year '+S.years[n]+' the hill learned a new way to keep a word.');
          S.remember(s,'A new printing   ·   '+title);
          S.step(s,4-S.slot(s)+(s.age===6?3:0));
          if(n===6)return FarmHillEnding.index();
          intro(s.age);
        },'turn'],['Read the other one',closing,'back'],c.menuLink,c.close
      ],{kind:'year',age:Math.min(6,n+1),law});
  }
  const need=(s,n,j)=>s.sketch[n+'-'+j]??={};
  function countGate(){
    const c=C(),s=read(),q=need(s,0,0);
    const wanted=[[0,3],[1,1],[0,2],[1,2],[0,-2],[1,-1],[1,1]];
    q.tally??=[0,0];q.index??=0;
    const target=[0,0];
    for(const [kind,n] of wanted.slice(0,q.index+1))target[kind]+=n;
    const [kind,n]=wanted[q.index],pic={kind:'sheep',tally:q.tally,k:kind,n,index:q.index};
    const line=(k,n)=>(n>0?'Coming into the pen   ·   ':'Leaving the pen   ·   ')+Math.abs(n)+' '+(k?'basket'+(Math.abs(n)>1?'s':''):'sheep');
    const root=c.page(chapter(0,0),c.ribbon('Crossing '+(q.index+1),'Of '+wanted.length)+
      (q.index===0?c.text(lead[0]):'')+c.slip('On the bridge',line(kind,n))+c.grid('count',2)+c.status('clue')+
      c.fine('Keep one stone for each thing still in the pen. Count the new arrivals and take away the ones that left.'),[
        [q.index===wanted.length-1?'Call the keeper':'The next party',check,'check'],
        ['Help with this crossing',()=>{q.tally=[...target];pic.tally=q.tally;update('Look at the two rows of stones.');},'hint'],
        ['Go back to dawn',()=>{delete s.sketch['0-0'];write(s);countGate();},'reset'],c.menuLink,c.close
      ],pic);
    function check(){
      if(q.tally.some((n,i)=>n!==target[i]))return update('Look for the change in the '+(kind?'baskets':'sheep')+'. '+line(kind,n)+'.');
      if(q.index+1===wanted.length)return win(0,0,[S.amount(target[0]),S.amount(target[1])],
        'Three stones in one hand and three in the other. The keeper comes home with the baby. The baby takes a stone out of each hand.');
      q.index++;write(s);countGate();
    }
    function update(msg=''){
      c.buttons(root,'count',[0,1].flatMap(k=>[1,-1].map(a=>[
        (a===1?'＋ ':'− ')+(k?'Baskets':'Sheep')+' · '+q.tally[k],
        ()=>{q.tally[k]=Math.max(0,Math.min(9,q.tally[k]+a));update();},(k?'grain':'sheep')+(a===1?'-up':'-down')
      ])));
      c.put(root,'clue',c.fine(msg));write(s);root.redraw();
    }
    update();
  }
  // A press of pictures is also a line of sounds. The same eight
  // buttons appear on both desks. A mouth changes what the listener does.
  function strip(n,j,setup){
    const c=C(),s=read(),q=need(s,n,j);
    q.line??=[];
    const {goal,narrative,ask,options,comment,success}=setup;
    const pic={kind:'strip',goal,items:q.line,n,j,id:setup.face,alt:ask};
    const root=c.page(chapter(n,j),c.ribbon(S.materials[n],(j+1)+' / '+count(n))+
      c.text(narrative)+c.slip('From the doorway',ask)+c.grid('keyboard',n===1?4:5)+
      c.status('attempt')+c.grid('edit',2)+c.fine(setup.tip+' '+(j===0?'The top line shows how it goes.':'The top line shows the signs you have right.')),[
        ['Let someone read it',submit,'check'],['Help with one mark',hint,'hint'],
        ['All the signs',()=>G.gallery(n===3?1:0),'marks'],c.menuLink,c.close
      ],pic);
    function put(k){
      if(q.line.length>=goal.length+1)return draw('No more room. Lift a sign first.');
      q.line.push(k);G.ring(k);draw();
    }
    const wrong=()=>goal.findIndex((v,i)=>q.line[i]!==v);
    function hint(){
      const k=wrong();
      if(k<0){q.line.length=goal.length;return draw('The line is ready.');}
      q.line.splice(k,q.line.length-k,goal[k]);
      draw('At place '+(k+1)+'   ·   '+G.title(goal[k])+'   ·   '+G.hint(goal[k])+'.');
    }
    function submit(){
      if(wrong()===-1&&q.line.length===goal.length)return win(n,j,goal,success);
      draw(comment(q.line,wrong()));
    }
    function draw(msg){
      if(j>0)pic.goal=goal.map((id,i)=>q.line[i]===id?id:null);
      const heard=q.line.map(k=>G.short(k).toUpperCase()).join(' · ')||'A blank line';
      c.put(root,'attempt',c.ribbon(heard,q.line.length+' / '+goal.length)+(msg?c.fine(msg):''));
      c.buttons(root,'edit',[
        ['Lift one',()=>{q.line.pop();draw();},'undo'],['Start again',()=>{q.line.length=0;draw();},'reset']
      ]);
      write(s);root.redraw();
    }
    c.buttons(root,'keyboard',G.options(options,put,'key-',null,n===1));draw();
  }
  function receipt(j){
    const s=read(),order=S.law(s,0)===1;
    const pair=(id,number)=>order?[id,S.amount(number)]:[S.amount(number),id];
    const goal=j?[...pair(2,2),...pair(7,1),...pair(4,3)]:[...pair(0,3),...pair(1,3)];
    const tip=order?'This clerk writes the picture first. Put each tally just after the thing it counts.':
      'This clerk starts with the number of stones. Put the tally before the thing it counts.';
    strip(1,j,{goal,options:[0,1,2,3,4,5,6,7,21,22,23,24],
      narrative:j?'A boatman is trying to draw a lamp in the wet clay with the end of his rope. He could do with a hand.':lead[1],
      ask:j?'Two lamps, one reed and three boats. In that order.':'Three sheep followed by three baskets of grain.',
      tip,comment:(line,k)=>k<0?'The last picture has wandered into the next order.':
        !line.length?tip:line[k]==null?'There’s room for another mark. '+tip:
        (goal[k]<8)!==(line[k]<8)?tip:'At place '+(k+1)+' the clerk read “'+G.title(line[k])+'”. Try the other order from the doorway.',
      success:j?'Three boats set out. One of them comes back to pick up the man with the reed. He is writing the story of the first two.':
        'The clerk takes a basket from the last sheep. Under the barley there’s a little end of wool. The first picture receipt is pinned to the door.'});
  }
  function rebus(j){
    const s=read(),tail=S.law(s,1)===1;
    const sound=j===0?[2,0]:j===1?s.coast[0]:[4,5,1];
    const goal=tail?[...sound,25]:[25,...sound],name=S.sounds(sound).toUpperCase();
    const tip=tail?'A mouth at the end says to read everything before it aloud.':'Put a mouth at the start to say you’re about to write a sound.';
    strip(2,j,{goal,options:[0,1,2,3,4,5,6,7,25,26],face:j,
      narrative:j===0?lead[2]:j===1?'The gatekeeper has a visitor who wants to go home. The sign over the road is missing.':
        'A traveler from the Lower River brought a copy of '+(s.trace.river?'“'+s.trace.river+'”':'a lost account')+'. Someone heard her name as three things.',
      ask:j===0?'Call for LUMA. A lamp and a sheep, if you say them quickly.':j===1?'Call the western village by its name. '+name+'.':'Call for TASORI. No one wants a boat.',
      tip:tip+' An eye asks for the things themselves.',
      comment:(line,k)=>{
        if(line.includes(26))return 'A porter arrives carrying '+(line.filter(i=>i<8).map(G.title).join(', ')||'an empty basket')+'. He thought you were ordering things.';
        if(!line.includes(25)||line[tail?line.length-1:0]!==25)return tip;
        return 'The clerk heard “'+S.sounds(line.filter(i=>i<8)).toUpperCase()+'”. Try calling '+name+' slowly.';
      },
      success:j===0?'A little girl in the doorway lifts her head. The lamp and the sheep both stay where they are.':
        j===1?'A voice calls back from the west. At the sound of their own name the people in the gatehouse have all come out on the roof.':
        'Tasori waves from halfway down the road. “I was wondering where I’d gone. You’ve got me in the palm of your hand.”'});
  }
  function alphabet(j){
    const sets=[['tu','The first sound in TA and the last sound in LU.'],
      ['kemi','KI begins it. Give it the voice of PE. Then MA, with the voice of RI.'],
      ['nelu','A traveler says NELU, a sister of the little girl who used to look after the lamp.']];
    const [name,clue]=sets[j],goal=Array.from(name,S.letter);
    strip(3,j,{goal,options:Array.from(letters,S.letter),
      narrative:j===0?lead[3]:j===1?'This name has two little pieces in it and neither of them comes from the picture box.':
        'The reader has cut thirteen marks from eight pictures. She can write down a word as soon as she hears it.',
      ask:clue+'   ·   '+name.toUpperCase(),
      tip:'The first eight signs start a syllable. The last five are the vowels you hear when you hold it.',
      comment:(line,k)=>k<0?'One extra sound.':G.hint(goal[k])+'. Say it slowly.',
      success:j===0?'TU. The boat and the lamp can have a child without bringing either of them into the room.':
        j===1?'Kemi touches her own name and promptly rearranges it to make one for her brother.':
        'Nelu says she’ll take the little knife home. She’d like to divide the river into the sound it makes at each door.'});
  }
  // The type you see in the tray is face up. Each line of metal is
  // reversed and reflected when it meets the paper, in either direction.
  const words=['ripe','moko','sali'];
  function pressPlan(s,j){
    const word=words[j],letters=Array.from(word,S.letter),line=S.readAcross(s,letters),target=line.slice().reverse();
    const order=j===2?[3,1,0,2]:j===1?[1,2,3,0]:[0,1,2,3];
    const cells=order.map((v,i)=>({id:target[v],flip:(i+j)%3===0}));
    return {word,line,target,cells};
  }
  const print=(s,slots)=>slots.slice().reverse().map(v=>{
    const bits=G.glyph(s,v.id);
    return v.flip?bits:G.mirror(bits);
  });
  function press(j){
    const c=C(),s=read(),q=need(s,4,j),plan=pressPlan(s,j);
    q.slots??=plan.cells;q.at??=0;
    const pic={kind:'press',q,j,goal:plan.line,output:print(s,q.slots),alt:'Top strip is the order. Middle strip is the metal. Bottom strip is the trial printing.'};
    const dir=S.direction(s)?'right to left':'left to right';
    const root=c.page(chapter(4,j),c.ribbon(plan.word.toUpperCase(),dir)+c.text(j===0?lead[4]:
      j===1?'Moko wants a copy to take home. There are two O blocks. One of them has been kept next to the stove.':
      'A girl asks for a page with her own name and space for twenty others. She intends to start a school.')+
      c.grid('row',4)+c.grid('tools',3)+c.status('status')+
      c.fine('Top, the order. Middle, the metal. Bottom, your print. Choose a block and slide or turn it. The paper reverses all four positions and mirrors the faces.'),[
        ['Pull a print',commit,'check'],['Help with one block',hint,'hint'],
        ['Start again',()=>{delete s.sketch['4-'+j];write(s);press(j);},'reset'],c.menuLink,c.close
      ],pic);
    function swap(n){
      const i=q.at,k=(i+n+4)%4;
      [q.slots[i],q.slots[k]]=[q.slots[k],q.slots[i]];q.at=k;draw();
    }
    function mismatch(){
      const ask=G.pictures(s,plan.line);
      const out=print(s,q.slots);
      return q.slots.findIndex((v,k)=>v.id!==plan.target[k]||out[3-k]!==ask[3-k]);
    }
    function hint(){
      const k=mismatch();
      if(k<0)return draw('The print matches the order. Pull the handle.');
      const i=q.slots.findIndex((v,j)=>j>=k&&v.id===plan.target[k]);
      q.at=k;
      if(i!==k){
        [q.slots[i],q.slots[k]]=[q.slots[k],q.slots[i]];
        draw('Block '+(k+1)+' reaches the paper at position '+(4-k)+'.');
      }else{q.slots[k].flip=true;draw('Turn the face to put it the right way on paper.');}
    }
    function commit(){
      const k=mismatch();
      if(k>=0)return draw(q.slots[k].id===plan.target[k]?'The outline at '+(4-k)+' on the paper is back to front.':
        'Block '+(k+1)+' will print at position '+(4-k)+'.');
      win(4,j,plan.line,['The first name comes off the press. Ripe holds it up to her own face and asks if the letters look like her.',
        'Moko carries away a round letter in each pocket and a sheet of paper he insists on holding by the dry edges.',
        'Sali sets the first copy at the foot of the stairs. By the second morning every line is full.'][j]);
    }
    function draw(msg=''){
      pic.output=print(s,q.slots);
      c.buttons(root,'row',q.slots.map((v,i)=>[G.title(v.id),()=>{q.at=i;draw();},'block-'+i,v.flip?'Turned':'Upright',q.at===i]));
      c.buttons(root,'tools',[
        ['← Slide',()=>swap(-1),'left'],['Turn',()=>{q.slots[q.at].flip=!q.slots[q.at].flip;draw();},'flip'],
        ['Slide →',()=>swap(1),'right']
      ]);
      c.put(root,'status',c.fine(msg||'Reading the paper   ·   '+S.readAcross(s,q.slots.map(x=>x.id).reverse()).map(G.title).join(' ')));
      write(s);root.redraw();
    }
    draw();
  }
  return {stories,count,done,nextTask,next,intro,lessons,study,locked,start,chapter,win,closing,preview,countGate,
    receipt,rebus,alphabet,press,pressPlan,print};
})();


