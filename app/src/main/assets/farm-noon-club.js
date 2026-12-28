/* On good days, editing a journal, taking sides in a duel, and trying
   to find out how many sides something has can all happen over tea. */
'use strict';
window.FarmNoonClub=(()=>{
  const N=FarmNoon,A=FarmLoopArt,B=FarmNoonArt;
  const {book,keep,finish,find,day,go,back,bye,panel}=N;
  const {ink,pitch,slate,plum,berry,red,pink,rose,peach,gold,sun,cream,white,sage,green,pine,foam,sea,lake,dusk,purple,brown,wood,cedar,flax}=A.colors;
  const people={
    jaimie:[['Hi hi. Do you have the one I sent you, or do you have the one I thought I sent you?',
      'You can tell where I got hungry because every example after that is about food.',
      'I know we’re cutting it. Can I just keep the sentence until I get back from lunch?'],
      'Let me read it with you',()=>review(),'What did the second reader say?',reader,
      'They left it in. I had to go back and read it again because I was so sure they’d take it out.'],
    daniel:[['I’m in the middle of writing you a very short answer. Give me a couple of days.',
      ()=>{
        const year=FarmDay.time().year;
        if(year===2026)return 'My eight-year-old asked which kid was my favorite. The five-year-old leaned in and said, “Take your time. This counts.”';
        if(year>=2024)return 'I asked my kids if I was the funniest person they knew. They asked if I meant on this side of the street.';
        return 'Do you happen to have a book you’d recommend to somebody who hasn’t quite been born yet?';
      },
      'If you’re about to say exactly what I’m thinking, would you mind waiting until I figure out what it is?'],
      'Who’s “we”?',()=>pronouns(),'A book for somebody very new',baby,
      'I used our word in a sentence. The other person was so relieved I was including him that he came to lunch twice.'],
    janelle:[['Happy birth—hang on. It’s still yesterday where you are.',
      'This one ought to have a name. If I wait long enough you’ll do it for me.',
      'Have you got an ending you’re not using? It’s for a friend.'],
      'Put two words together',()=>trim(),'Finish wishing me a happy birthday',birthday,
      'I heard somebody use it at the counter like it was a regular word. I kept a perfectly straight face.'],
    andy:[['Sir. I am going to give you exactly one opportunity to withdraw that compliment.',
      'Outrageous. You’re here before me and I’m already here.',
      'I brought my own pen. In case anybody gives me cause to object.'],
      'I demand satisfaction',()=>duel(),'What’s in the envelope?',precise,
      'Your apology has been accepted. Please convey my sincerest indignation to the rest of the table.'],
    amelie:[['Do you know if these two things are connected? “I don’t know” is great. That’s where I am.',
      'I liked the first page. You’d got halfway through explaining it the normal way, then you just said what you meant.',
      'I’m trying to draw the other side and I keep ending up over here.'],
      'Follow the edge',()=>strip(),'Hold this for a second',wind,
      'I went all the way around a second time to check something and did it again just because I liked it.']
  };
  const proof=[
    ['Five people were observed eating.','Five people sat down.','I couldn’t see over the end of the table. I can swear to the sitting down.'],
    ['One found the thing so funny she had to put her bread down.','There was a measurable pause.','The first one made me put my bread down.'],
    ['This proves nobody minds eating alone.','We didn’t ask the person at the other table.','I went back on Thursday to ask her. She’d been waiting for the rest of us to go home.']
  ];
  function review(q=[],aside=''){
    if(q.length===proof.length){
      const line=q.map((j,i)=>proof[i][j]).join(' ');
      keep('jaimie',{q,line});
      finish('jaimie',q[1]?'The paragraph was only three sentences long.':'The bread stayed in the paper.');
      return panel('The fair copy',[line,
        ['jaimie',q[1]?'Can we save the bread for the acknowledgments?':'Oh good. We kept the bread.'],
        'The first reader has written “Fine.” The second has sent an envelope of exactly the same thickness as the paper.'
      ],[['Open it',reader,'open'],['One more pass',()=>review(),'again'],['The paper on the desk','five-chairs','paper'],bye],
      a=>leaves(a,q),'A half-typed paper with pencil marks.');
    }
    const i=q.length;
    panel('A very short paper',[
      ['jaimie',aside||'Keep the sentence you want me to send. I can change all three if I have to.'],
      ...q.map((j,k)=>proof[k][j]),'Page '+(i+1)+' of three.'
    ],[
      ...proof[i].slice(0,2).map((line,j)=>[line,()=>review([...q,j],proof[i][2]),'line'+j]),
      i&&['One page back',()=>review(q.slice(0,-1)),'undo'],back
    ],a=>leaves(a,q),'The three sheets as Jaimie fills them in.');
  }
  function leaves(a,q){
    a.r(0,0,192,100,wood);
    for(let i=0;i<3;i++){
      const x=42+56*i,y=6+(i%2)*7;
      B.paper(a,x,y,50,74,'PAGE '+(i+1));
      if(i<q.length){
        a.r(x-23,y+27+q[i]*16,43,3,'#fbb33794');
        a.line(x-12,y+50,x-3,y+57,red,2);a.line(x-3,y+57,x+11,y+42,red,2);
      }
    }
  }
  function reader(){
    const first=book('jaimie').line;
    panel('Reviewer two',[
      '“The authors are of course welcome to disagree. If I had any idea who they were, I would invite them to eat with me and show them why.”',
      ['jaimie','He’s drawn a map.'],
      'There’s a little rectangle for a door and six little circles round a square. An arrow points to the empty one.',
      first?['jaimie','Do you want to sit next to me? I’m going.']:'There’s no paper in the other envelope yet.'
    ],[[first?'Meet at the table':'Start the paper',first?FarmNoonBell.start:()=>review(),'go'],
      ['The original idea','five-chairs','chairs'],bye]);
  }
  const grammar=[
    ['I was at the table. You were there too. Everybody else was outside.','mi',2],
    ['I’m telling you what I did with the other three while you were away.','mo',4],
    ['I want to ask if you’ll have lunch with me. I’ve already picked out a table for two.','mi',2],
    ['You and I and every person in this room are about to eat.','ma',6]
  ];
  const lex=[['mi','you and me'],['mo','me and others, without you'],['ma','you, me and others']];
  function pronouns(i=0,tryWord=''){
    const [s,word,size]=grammar[i];
    const right=tryWord===word;
    function say(k){
      if(k===word&&i===grammar.length-1){
        finish('daniel','We made three words out of “we.”');
        keep('daniel',{we:k});
        return panel('Ma',[
          ['daniel','I have a problem with this language.'],
          'He pulls his chair up to the table and says “Ma.” Everyone at the next table gets up and pulls theirs over too.',
          ['daniel','I suppose I’ll have to make a fourth one.']
        ],[['An invitation to everyone',FarmNoonBell.start,'lunch'],['What will a baby make of this?',baby,'child'],bye]);
      }
      pronouns(i,k);
    }
    panel('Who’s in the word?',[
      ['daniel',tryWord&&!right?'Okay. Now count the people who are going to turn up if you say that.':
        right?['Exactly. Two people can say the same word to each other.','Thank you for not inviting me to something that’s already over.','Careful, now we have plans.',''][i]:
        '“We” is doing a lot of work for one syllable. Let’s give it some help.'],
      s,'At the table · '+size,
      tryWord&&!right?'You picked '+tryWord+' · '+lex.find(r=>r[0]===tryWord)[1]+'.':''
    ],[
      ...(right?[['Next sentence',()=>pronouns(i+1),'next']]:
        lex.map(([v,h])=>[v,()=>say(v),v,h])),['Books in a box',baby,'book'],back
    ],a=>{
      const {r,e,box}=a;
      r(0,0,192,100,pine);e(96,50,61,30,brown);e(96,47,61,30,flax);
      for(let j=0;j<6;j++){
        const u=96+Math.round(65*Math.cos(j*Math.PI/3)),v=48+Math.round(37*Math.sin(j*Math.PI/3));
        const present=j===0||j===3&&word!=='mo'||word==='mo'&&j!==3&&j<5||word==='ma';
        A.ring(a,u,v,10,10,present?j===3?red:cream:green);
        if(j===0||j===3)a.text(u,v-2,j?'YOU':'ME',present&&j===0?ink:cream);
      }
      a.text(96,44,(tryWord||'WE').toUpperCase(),berry,2);
    },'A dinner table with the speaker on the right and you on the left.');
  }
  function baby(){
    const choices=['Something she’ll pull apart','Something to read aloud','A book of blank pages','Three books too hard for either of us'];
    const pick=i=>{
      keep('daniel',{shelf:i});
      panel('The inscription',[
        ['daniel',['Very good. Her first experiment with binding.','I hope you plan to be there. I have no idea how to do the different voices.','Would you mind writing something on the first page? Otherwise how’s she to know it’s hers?',
          'We’ll take it in turns asking her about the parts we don’t understand.'][i]],
        'Inside the cover he writes “You’re going to have to tell me what you thought of this. I’ll wait.”'
      ],[['Pick one for her now','library','books'],['Go to lunch',FarmNoonBell.start,'lunch'],bye]);
    };
    panel('A book long before a birthday',[
      'Daniel is wrapping a little box. He hasn’t decided what to put inside yet.',
      ['daniel','I want to give her something before I have any idea what sort of person she is. Do you think she’ll mind?'],
      Number.isInteger(book('daniel').shelf)?'Earlier you suggested · '+choices[book('daniel').shelf]:''
    ],[...choices.map((s,i)=>[s,()=>pick(i),'page'+i]),bye]);
  }
  const starts=['after','almost','else'],ends=['noon','birthday','where'];
  const meanings=[
    'The five minutes after nobody gets back to work.',
    'The day you find the card on the floor of your car and open it again.',
    'The place you thought would still be there when you came back.',
    'The time it always is when the person who invited you is running late.',
    'The last twelve seconds before the next day where the other person is.',
    'The corner of a page you meant to fold and missed.',
    'Twelve o’clock in a room where all the watches have stopped.',
    'The one next door, where they’ve put the extra cake.',
    'A chair on the other side of the table you can move into whenever you get tired of the view.'
  ];
  function trim(left=0,right=0){
    const word=starts[left]+ends[right],id=3*left+right;
    panel('In the paper cutter',[
      ['janelle','Keep the part you like. Hand me the rest.'],word+' · '+meanings[id],
      book('janelle').word?'Already in the dictionary · '+book('janelle').word:''
    ],[
      ['A new beginning',()=>trim((left+1)%3,right),'left'],['A different ending',()=>trim(left,(right+1)%3),'right'],
      ['Put it in the dictionary',()=>{
        keep('janelle',{word,id});
        finish('janelle','We put “'+word+'” in the dictionary.');
        panel('An entry in pencil',[
          ['janelle',id===0?'Afternoon. I knew that was going to happen. Are you sure I didn’t invent it the first time?':
            id===8?'Elsewhere! I keep inventing this one.':'I want you to use it in conversation before you forget what it means.'],
          'She tucks the word between two blank slips for Michael.'
        ],[['Go to the open dictionary','loop-book','read'],['Find another',()=>trim(),'again'],bye]);
      },'keep'],back
    ],a=>{
      a.r(0,0,192,100,slate);
      for(let j=0;j<3;j++){
        const y=9+28*j;
        a.box(8,y,74,23,j===left?sun:cream,brown,white);
        a.box(85,y,99,23,j===right?sun:cream,brown,white);
        a.text(45,y+7,starts[j].toUpperCase(),ink,2);a.text(134,y+7,ends[j].toUpperCase(),ink,2);
      }
    },'Two strips of words with one pair highlighted.');
  }
  function birthday(){
    const word=book('janelle').word;
    panel('On a birthday',[
      ['janelle','Happy birth—'],
      'She checks the clock. You can practically see her doing the subtraction. She turns her watch upside down.',
      ['janelle',word?'Happy '+word+'!':'Day. Happy day. We can do the other half tomorrow.']
    ],[['Try a different ending',()=>trim(1,1),'try'],bye]);
  }
  function duel(i=0,q=[]){
    const prompts=[
      ['What you have done, sir, is unforgivable.','You were there first.','I yield the matter of the chair.'],
      ['You got up when I needed somewhere to sit. In full view of the entire room.','I have nothing to say in my defense.','You’ve been standing since nine.'],
      ['And if I hadn’t noticed?','Nobody would have known.','In that case I would have remained, as ever, your most obedient servant.']
    ];
    if(i===3){
      keep('andy',{q});finish('andy','We settled a matter of honor on the roof.');
      return panel('Yours, in some haste',[
        'Andy folds your letter. He produces another chair from behind the chimney.',
        ['andy',q[2]?'I shall have your reply framed. It shall go in the bathroom.':'Would you mind sitting down? It’s getting a little ridiculous with both of us up here on our feet.'],
        'He stays with you until the patch of sun you’re sitting in slips over the edge of the roof.'
      ],[['Take out the first letter',precise,'letter'],['Watch the kite',wind,'kite'],bye]);
    }
    panel('This means war',[
      i?'He breaks the seal, reads your answer, turns it over, and writes.':'Andy drags a small desk over to the wall. He sits on one side of it. You get the other.',
      ['andy',prompts[i][0]]
    ],[
      ...[0,1].map(j=>[prompts[i][j+1],()=>duel(i+1,[...q,j]),'say'+j]),bye
    ],a=>{
      a.r(0,0,192,100,plum);B.paper(a,96,6,112,84,'DEAR SIR');
      A.ring(a,136,75,10,10,red,brown);a.text(136,73,'A',cream);
    },'A letter finished with a large red seal.');
  }
  function precise(){
    panel('An objection',[
      '“I strenuously object to the length of time it has been since I saw you last.”',
      'On the other side · “Are you free on Thursday?”'
    ],[['Write back',()=>duel(),'write'],['I’m free now',FarmNoonBell.start,'walk'],bye]);
  }
  // The two long edges are projected from a ribbon in 3D. A marked
  // point follows one continuous edge, including across the join.
  function ribbon(a,turns,n,offset){
    const {f,line,r,e}=a;
    r(0,0,192,100,slate);
    function point(i,edge){
      const u=i*Math.PI/32,v=turns*u/2,w=15*edge;
      const radial=51+w*Math.cos(v);
      const x=96+radial*Math.cos(u),z=radial*Math.sin(u),y=50+z*.49+w*Math.sin(v)*.86;
      return [x,y,z];
    }
    const quads=[];
    for(let i=0;i<64;i++){
      const p=[point(i,-1),point(i+1,-1),point(i+1,1),point(i,1)];
      const flip=(p[1][0]-p[0][0])*(p[3][1]-p[0][1])<(p[1][1]-p[0][1])*(p[3][0]-p[0][0]);
      quads.push({p,flip,z:p[0][2]});
    }
    for(const strip of quads.sort((u,v)=>u.z-v.z)){
      const {p,flip}=strip;
      f(p,flip?peach:cream);
      for(const j of [0,2]){
        const k=(j+3)%4;
        line(p[j][0],p[j][1],p[k][0],p[k][1],flip?peach:cream);
      }
      for(const j of [0,2])line(p[j][0],p[j][1],p[j+1][0],p[j+1][1],flip?wood:berry);
    }
    const steps=n*8;
    for(let i=1;i<=steps;i++){
      const u=point(i-1,1),v=point(i,1);
      line(u[0],u[1],v[0],v[1],green,2);
    }
    const [x,y]=point(steps,1),[ox,oy]=point(0,1);
    A.ring(a,ox,oy,4,4,red);A.ring(a,x,y,4+Math.sin(offset/4),4+Math.sin(offset/4),sun);
    a.text(96,45,'STEP '+n,cream);a.text(96,52,'8 PER TURN',sun);
  }
  function strip(turns=1,n=0){
    const finishAt=turns%2?16:8,done=n===finishAt;
    if(done){
      const tried=Array.from(new Set([...(book('amelie').loops||[]),turns]));
      keep('amelie',{loops:tried});
      if(turns===1)finish('amelie','Her finger got home on the second trip around the paper.');
    }
    panel('The edge of the page',[
      ['amelie',done?turns===1?'All the way around both edges without lifting the pencil. So I suppose I can’t say “both” anymore.':
        'You met your own line after one trip. What if I give it a half turn?':
        n===8?'This is where we started. But look where the red dot is. Can you reach it?':
        'I’m making a loop of paper. Keep the tip of the pencil on the edge until you get back to the red mark.'],
      ['No twist','A half turn','A whole turn'][turns]+' · '+n+' steps',
      n===8&&!done?'The pencil is at the join on the other side.':''
    ],[
      !done&&['Take one step',()=>strip(turns,n+1),'one'],
      !done&&['Trace to the join',()=>strip(turns,n<8?8:16),'turn'],
      ...[0,1,2].map((j)=>[j===0?'No twist':j===1?'Half turn':'Whole turn',()=>strip(j,0),'wrap'+j]),
      done&&['Take the kite up',wind,'kite'],bye
    ],(a,t)=>ribbon(a,turns,n,t),'A strip of paper seen from above, with a line traced along its rim.',160);
  }
  function wind(){
    panel('Higher',[
      'Amelie has made two loops of paper for the tail. You hold the line while she goes downstairs.',
      'A minute later you can see the kite reflected in the window below you. Somebody in the room points at it.',
      ['amelie','Just stay there. I want to see what happens when somebody looks up.']
    ],[['Look through the window',tree,'tree'],['Try a different tail',()=>strip(),'tail'],bye],
    (a,n)=>{
      a.horizon(81);a.r(0,81,192,20,lake);
      for(let i=0;i<13;i++)a.r((31*i+n)%192,81+i,13,1,foam);
      const x=80+Math.sin(n/12)*21,y=37+Math.sin(n/7)*9;
      a.line(172,100,x,y,wood);B.kite(a,x,y,1);
      a.box(0,67,47,36,peach,brown);a.box(6,74,23,21,sea,ink,foam);
    },'A kite on a long string hangs above the water.',70);
  }
  function tree(){
    const s=book('janelle');
    panel('Underneath the jacaranda',[
      'The bricks are almost the color of the sky by the time the flowers come down.',
      s.word?'A slip of paper under the tree reads “'+s.word+'.” Beneath it, in another hand, “'+meanings[s.id]+'”':
      'A few pages of a journal have worked their way into the branches.',
      'Somewhere above you someone is laughing and trying to get a chair down.'
    ],[['Go up to the roof',go('roof'),'roof'],['The word in the journal',()=>trim(),'word'],
      ['Wait on the steps',FarmNoonBell.start,'walk'],back],(a,n)=>{
      a.horizon(69);a.r(0,69,192,32,flax);B.tree(a,94,88,.81);
      for(let j=0;j<11;j++)a.r(42+FarmArt.noise(j,55)%101,28+(j*11+n)%68,2,2,j%2?purple:cream);
    },'A jacaranda tree shedding its flowers.',120);
  }
  function pair(k,crew){
    if(crew.includes('jaimie')&&crew.includes('daniel'))return ['One more editor',()=>panel('In the margin',[
      ['jaimie','You’re writing a footnote to a footnote.'],
      ['daniel','Where would you put a footnote to a footnote?'],
      ['jaimie','You can have the other side of the bread.']
    ],[['The napkin','five-chairs','napkin'],bye])];
    if(crew.includes('amelie')&&crew.includes('andy'))return ['The other side',()=>panel('A strongly worded reply',[
      ['andy','This is an extremely private letter. Do not, under any circumstances, read what’s on the other side.'],
      'Amelie makes a half twist in the paper and glues the ends together.'
    ],[['Follow the edge',()=>strip(),'edge'],bye])];
    if(crew.includes('janelle')&&crew.includes('daniel'))return ['A much shorter answer',()=>panel('The envelope',[
      ['daniel','I am still trying to think of a word for this.'],
      ['janelle',book('janelle').word||'Almostnoon.'],
      'He crosses out the first six lines.'
    ],[['Make another word',()=>trim(),'word'],bye])];
  }
  function object(id,j){
    (id==='club'?[()=>pronouns(),()=>review(),()=>trim(),birthday,reader]:
      [()=>strip(),wind,wind,()=>duel(),tree])[j]();
  }
  return {object,people,pair,tree,wind,trim,review,pronouns,strip};
})();
