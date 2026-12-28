/* The people who stayed with their furniture, and the animals who
   stayed with them. All eight visits can be made in any order. */
'use strict';
window.FarmSkySeaCabins=(()=>{
  const G=()=>FarmSkySea,A=()=>FarmSkySeaArt;
  const room=i=>G().name(i),done=()=>G().done,back=()=>G().chartRow;
  const edge=(k,i)=>()=>G().course(G().point(k,i));
  const portrait=(k,i,caption)=>({label:caption,paint:(a,n)=>A().portrait(a,k,i,n,G().state())});
  const panel=(...args)=>G().panel(...args);
  const shores=[
    'The laundry has gone up before the people. A pair of trousers is standing by itself at the end of the pier.',
    'The bell rings once for the boat. It rings again for every person aboard. It seems to count an extra one.',
    'Sunlight passes through the water. A little film plays across the rolled-up sleeves of your coat.',
    'Every pane of glass has a bead of sky in one corner. When you land they all run together.',
    'Children are out with long sticks knocking clouds out of the trees. “Watch out for the hard ones.”',
    'There’s an enormous bow tied around this harbor. The tail is still being wound in from somewhere on the ground.',
    'The librarian puts a finger to her lips and then, very quietly, two fingers in her mouth. A piercing whistle splits the sky.',
    'At low tide you can see a hundred roofs in the water. They’re farther away than anything you’ve ever seen.'
  ];
  const letters=[
    'We had to move the lamps first. The dark got into everything.',
    'Next we brought the kettle. At that height the steam fell straight down.',
    'Then came the seats, one for each person and one for the visitor.',
    'It took all morning to carry the garden.',
    'We packed the whole school in a desk.',
    'We were going to leave the string but it was attached to everything else.',
    'By the time the books came we had a town.',
    'Nobody thought to bring the street. We had to make it out of people going to see each other.'
  ];
  const houses=[
    {name:'A wardrobe with a view',who:'Pella',hint:'A pair of tiny curtains hangs inside a walnut wardrobe.',
      ask:'I can tell when my sister gets up. The two socks at the ends of the line light up like windows. Could you turn the others off?',
      after:'Pella opens both doors. Her sister waves from the house inside the coat.',
      send:'Take this little window to the garden. For the plants that are still awake.',
      received:'Pella pulls the string through a buttonhole. A whole row of coats flaps like flags.',
      dream:'Somebody in the other house has got up to put the kettle on.'},
    {name:'The steam kitchen',who:'Mott',hint:'A whistle in the shape of a cottage. It pours tea out of one wall.',
      ask:'Every time the bell rings I make four cups. I’ve got a pot that holds five and one that holds three. They’ve taken the marks off.',
      after:'Mott takes a fourth cup up a ladder to the woman who strikes the bell.',
      send:'That smaller bell is for the school. Tell them it’s the one for going home.',
      received:'Mott opens the book at the recipe for tea. Someone’s written simply “Together.”',
      dream:'The table is laid for four again. Somebody’s already eaten the sugar.'},
    {name:'The chair that rocked',who:'Otti',hint:'A red rocking chair projects a film whenever a wave runs under it.',
      ask:'It’s about a balloon. We lost the ending when the tide turned. Could you wind it so I get to keep the sky?',
      after:'Otti rocks once. Somewhere underneath the seat a very small audience claps.',
      send:'Take the ticket. Anyone with a kite comes in free.',
      received:'The little star goes on the back of the ticket taker’s jacket.',
      dream:'In the second showing the balloon has a passenger.'},
    {name:'The piano garden',who:'Fern',hint:'Daisies have come up between the black keys of an old piano.',
      ask:'They face the sun even when it’s over the other side of the house. I’ve put up these three mirrors. Could you get the light to the flowerpot?',
      after:'Fern plays one white note at a time. The daisies turn to watch her fingers.',
      send:'This seed gets along beautifully with paper. I’d start it in a dictionary.',
      received:'Fern plants the little window in a bed of forget-me-nots. In the dark it stays lit.',
      dream:'A single white flower has come in through the window to listen.'},
    {name:'The school in the drawer',who:'Lio',hint:'Every drawer in the teacher’s desk is a classroom. One is full of chalk dust.',
      ask:'I’ve got a little adding machine. The children want me to make nineteen in exactly four taps. I’ve been here since lunch.',
      after:'Lio asks for another number. A hundred hands go up. Someone in the bottom drawer shouts “Lunch!”',
      send:'A pencil that writes on water. I think somebody in a bathtub could use one.',
      received:'Lio rings the bell for home. All the children run around to the back and come straight in again.',
      dream:'You can hear a child at the back asking who invented nineteen.'},
    {name:'The spool with a mast',who:'Venn',hint:'A spool the size of a house is winding the sky into neat little rows.',
      ask:'I want the red thread to come out where the stars are. I keep ending up with a perfectly good sky, but it’s on the wrong side.',
      after:'Venn hangs a square of sky out over the sea. A much smaller kite flies up to investigate.',
      send:'Give the rest of the string to the woman with all the coats. She’s forever losing buttons.',
      received:'Venn slides the ticket onto the line. By the time it comes back down it has a hole in it.',
      dream:'The string goes on unspooling in the dark. Something is pulling gently at the other end.'},
    {name:'The book barge',who:'Rill',hint:'A stack of books is keeping one end of a floating shelf above water.',
      ask:'If all three books got across to the right, the last shelf would sit just above the spray. No big ones on top of little ones, please.',
      after:'Rill brings a chair out onto the right-hand shelf. The water comes exactly up to his toes.',
      send:'A book for the kitchen. It’s missing the page about how long to boil an egg.',
      received:'Rill puts the seed under S. In the morning the first green shoot comes out at the beginning of Spring.',
      dream:'The orchard in the dictionary is getting bigger every time somebody reads it.'},
    {name:'The bathtub at the top',who:'Umi',hint:'A porcelain tub floats above everything. Someone has pulled the plug.',
      ask:'I’m trying to lower it onto the water. Can you get the brass float in the middle without sinking either end?',
      after:'Umi steps across the rim of the tub and into the sky. For an instant the two surfaces are perfectly level.',
      send:'Here. One of the little stars from the bottom. Take it to the pictures.',
      received:'Umi writes the word “door” on the water, opens it a crack and peeps through.',
      dream:'On this side of the door the water has a gentle slope.'}
  ];
  const animals=[
    {name:'The window whale',small:'whale',stars:'The light downstairs',hint:'Look for the whale with four yellow windows.',
      line:'There’s a room inside the whale. Somebody is tapping out a tune on the windowsill.',
      after:'One by one all four windows light up. A much smaller whale comes out of the chimney.',
      call:[0,2,4,2],rule:'Tap the call straight back.',answer:[0,2,4,2]},
    {name:'The bell jelly',small:'jelly',stars:'The ringing cup',hint:'A cloud of bells is swimming without making a sound.',
      line:'A note for every tentacle. The little bell in the middle only rings when the others stop.',
      after:'The middle bell rings once, and for a second the whole jelly turns inside out.',
      call:[1,1,3,3,0],rule:'Play each repeated note just once.',answer:[1,3,0]},
    {name:'The velvet ray',small:'ray',stars:'The open curtain',hint:'The shadow of a wing is going the wrong way across the light.',
      line:'The film runs backwards under its wings. The last note’s come out at the beginning.',
      after:'A little girl in the film waves at the ray. The end of one wing waves back.',
      call:[4,0,2,1],rule:'Start at the right and work back.',answer:[1,2,0,4]},
    {name:'The walking garden',small:'turtle',stars:'The first green leaf',hint:'Three flowers growing on a moving island.',
      line:'There’s a fresh blossom on every other beat. The turtle is trying to show you which ones.',
      after:'The whole garden comes over to smell you.',
      call:[2,3,1,0,4],rule:'Play the first, third and fifth notes.',answer:[2,1,4]},
    {name:'The school bell fish',small:'fish',stars:'The golden pencil',hint:'The last fish in the school has been promoted to bell.',
      line:'It’s swimming up one step at a time. When it stops the whole school bumps into the back of it.',
      after:'The bell fish makes it over the last step. All the others do it at once.',
      call:[0,2,1,3],rule:'Move each note one step higher.',answer:[1,3,2,4]},
    {name:'The string dragon',small:'dragon',stars:'The tail of a kite',hint:'A pair of bright whiskers is feeling its way through the clouds.',
      line:'The kite string knots itself into pairs. You can see what the dragon wants to do to them.',
      after:'A knot comes undone. The last three inches of the dragon take off on their own.',
      call:[1,3,0,2],rule:'Swap the two notes in each pair.',answer:[3,1,2,0]},
    {name:'The owl in the margin',small:'owl',stars:'The reader',hint:'Two lights blink on and off above an immense book.',
      line:'A wingtip draws a line through the middle of the call. The ends are still there.',
      after:'The owl closes its eyes. There’s a second pair of lights on the inside of the lids.',
      call:[4,2,1,2,3],rule:'Play just the first and the last notes, twice.',answer:[4,3,4,3]},
    {name:'The whale that carries evening',small:'moon',stars:'The new moon',hint:'Something is keeping the moon above water.',
      line:'The whale makes a very small sound. It goes all the way down to the wash house and comes back up on the next floor.',
      after:'A star falls off the moon. The whale catches it, very delicately, in the corner of its mouth.',
      call:[0,3,1,2],rule:'Play backwards, one step higher.',answer:[3,2,4,1]}
  ];
  function house(i){
    const g=G(),q=houses[i],ready=g.have('houses',i),sender=(i+5)%8,recipient=(i+3)%8;
    const cargo=g.have('houses',sender)&&!g.have('sent',sender),received=g.have('sent',sender);
    const carrying=ready&&!g.have('sent',i),available=recipient<=g.limit();
    panel(q.name,portrait('boat',i,q.hint),[
      received?q.received:'',ready?q.after:q.hint,'“'+(ready?(carrying?q.send:q.dream):q.ask)+'”'
    ],[
      cargo&&['Give '+q.who+' the present',()=>{g.claim('sent',sender);house(i);},'give',g.words[sender]+' from '+houses[sender].who],
      [ready?'Try the little machine again':games[i].name,()=>play(i),'help'],
      carrying&&available&&['Find '+houses[recipient].who,edge('boat',recipient),'carry',room(recipient)],
      ready&&['See the light underneath',edge(g.deep()?'memory':'shell',i),'under'],
      ['Open the notebook',g.book,'book'],back(),done()
    ],q.who+' · '+room(i)+(carrying&&!available?' · The present can wait for '+room(recipient)+'.':''),
    'starfish',158);
  }
  function letter(i){
    const g=G(),s=g.state();
    if(!g.have('letters',i))return panel('A bottle in the rain',portrait('bottle',i,'A small letter in green glass.'),[
      'You shake the bottle. A little piece of folded paper pushes back. There’s a number in the corner. '+(i+1)+'.'
    ],[['Dry it on the umbrella',()=>{g.claim('letters',i);letter(i);},'open'],done()],'','starfish',110);
    const full=s.letters===255;
    panel('Moving day · '+(i+1),portrait('bottle',i,'A little green bottle.'),[
      letters[i],full?'The fold at the bottom fits inside the fold at the top. It makes a whole street.':'The fold on the left seems to go into another piece.'
    ],[['Lay the pieces together',pages,'pages'],['Find the writer',edge('boat',i),'boat'],back(),done()]);
  }
  function pages(){
    const g=G(),s=g.state(),full=s.letters===255;
    panel('Moving day',{label:'An illuminated little street.',paint:(a,n)=>A().street(a,n,s)},[
      ...letters.map((l,j)=>g.have('letters',j)?l:''),full?'A last instruction in pencil. “When you get to the top, leave a space between the houses.”':''
    ],[full&&['What we brought upstairs',g.book,'book'],back(),done()],'The letter in eight pieces.','starfish',175);
  }
  const pitch=['1','2','3','4','5'],tones=xs=>xs.map(k=>pitch[k]).join('  ·  ');
  const hear=row=>()=>{
    FarmScore.listenHere();FarmScore.phrase(row.slice(0,4),false);
    // The score takes four notes at a time. Let the last, longer
    // call finish only if its page is still on the player's screen.
    if(row.length>4){
      const page=document.querySelector('dialog[open] .ss');
      setTimeout(()=>{if(page?.isConnected&&page.closest('dialog')?.open)FarmScore.phrase(row.slice(4),false);},1290);
    }
  };
  function animal(i){
    const g=G(),q=animals[i],met=g.have('animals',i),friend=g.state().friend===i;
    panel(q.name,portrait('animal',i,q.hint),[
      met?q.after:q.line,met?'On the underside of the ocean there’s a pattern of stars just this shape.':''
    ],[
      !met&&['Answer the call',()=>echo(i),'answer'],
      met&&!friend&&['Bring the little '+q.small+' along',()=>{g.write({friend:i});animal(i);},'friend'],
      friend&&['Let it swim home',()=>{g.write({friend:null});animal(i);},'free'],
      met&&['Find the stars underneath',edge('shell',i),'dive'],
      met&&['Listen to the answer',hear(q.answer),'listen'],
      met&&['Sing it again',()=>echo(i),'again'],back(),done()
    ],room(i),'starfish',135);
  }
  function echo(i,row=[],hint=false,bad=false){
    const g=G(),q=animals[i],doneNow=row.length===q.answer.length;
    const tap=k=>{
      FarmScore.phrase([k],false);
      if(k!==q.answer[row.length])return echo(i,row,true,true);
      if(row.length+1===q.answer.length)g.claim('animals',i,true);
      echo(i,[...row,k],hint);
    };
    const label='Call '+tones(q.call)+'. Answer '+tones(row);
    panel(q.name,{label,paint:(a,n)=>A().echo(a,i,q.call,row,n)},[
      doneNow?q.after:q.rule,'Call · '+tones(q.call),'You · '+(row.length?tones(row):'—'),
      bad?'The note comes back in a spray of water. Try that one again.':''
    ],doneNow?[
      ['Keep the little one company',()=>{g.write({friend:i});animal(i);},'friend'],
      ['Go down to the shell',edge('shell',i),'dive'],['Listen',hear(row),'play'],done()
    ]:[
      ...pitch.map((p,k)=>[p,()=>tap(k),'pitch'+k]),
      !hint&&['Give me a note',()=>echo(i,row,true),'hint'],
      ['Hear the call',hear(q.call),'call'],
      ['Start over',()=>echo(i),'reset'],done()
    ],hint&&!doneNow?'Next · '+pitch[q.answer[row.length]]:'Tap the numbered notes. Sound is optional.','starfish',153);
  }

  // The little machines all run on discrete moves, so the optional hint
  // can come from the player's actual board. It never changes that board.
  const swap=(q,i,j)=>q.map((v,n)=>n===i?q[j]:n===j?q[i]:v);
  const peg=(q,i)=>q.map((v,n)=>n===i||n===i+1?1-v:v);
  const jug=(q,j)=>{
    const [a,b]=q,m=Math.min(a,5-b),n=Math.min(b,3-a);
    return [[3,b],[a,5],[a-m,b+m],[a+n,b-n],[0,b],[a,0]][j];
  };
  const mirrors=(q,j)=>q.map((v,i)=>(v+(i===j||i===j+1?1:0))%4);
  const compass=['north','east','south','west'];
  const shafts=['left','middle','right'];
  const names=['Cloud','Knot','Balloon','Hand'];
  const games=[
    {name:'Hang out the lights',start:[1,1,1,1,1,1],win:q=>q.join('')==='100001',
      rule:'Each peg flips the two lights beside it. Leave only the two end lights on.',
      read:q=>q.map(v=>v?'On':'off').join(' · '),
      moves:q=>[0,1,2,3,4].map(j=>['Peg '+(j+1),'peg'+j,peg(q,j)])},
    {name:'Four cups of tea',start:[0,0],win:q=>q[1]===4,
      rule:'Pour until the first pot is empty or the next one is full. Leave exactly four cups in the large pot.',
      read:q=>'Small · '+q[0]+' of 3. Large · '+q[1]+' of 5.',
      moves:q=>['Fill small','Fill large','Small into large','Large into small','Empty small','Empty large']
        .map((v,j)=>[v,'jug'+j,jug(q,j)]).filter(v=>v[2].join('')!==q.join(''))},
    {name:'Wind the film',start:[0,3,1,2],win:q=>q.join('')==='3120',
      rule:'Swap neighboring frames. Start with a hand tying a knot. End with a balloon disappearing into a cloud.',
      read:q=>q.map(j=>names[j]).join(' · '),
      moves:q=>[0,1,2].map(j=>['Swap '+(j+1)+' and '+(j+2),'cut'+j,swap(q,j,j+1)])},
    {name:'Turn the light',start:[0,0,0],win:q=>q.join('')==='123',
      rule:'The three beams need to point east, south, west. A mirror turns a quarter turn and takes the next one with it.',
      read:q=>q.map(j=>compass[j]).join(' · '),
      moves:q=>shafts.map((v,j)=>['Turn '+v,'turn'+j,mirrors(q,j)])},
    {name:'The little adding machine',start:[1,0],win:([n,i])=>n===19&&i===4,
      rule:'Start at 1. Make 19 in exactly four taps.',
      read:([n,i])=>n+' on the board. '+(4-i)+' taps left.',
      moves:([n,i])=>i===4?[]:[['Add three','add',[n+3,i+1]],['Double','double',[n*2,i+1]],['Take one away','take',[n-1,i+1]]]},
    {name:'Weave a night sky',start:[],win:q=>q.join('')==='1011001',
      rule:'Weave over each star and under the dark spaces. Stars are in places 1, 3, 4 and 7.',
      read:q=>q.length?'From the left · '+q.map(j=>j?'over':'under').join(', '):'Start with the left edge.',
      moves:q=>q.length===7?[]:[['Over','over',[...q,1]],['Under','under',[...q,0]]]},
    {name:'Move the books',start:[0,0,0],win:q=>q.join('')==='222',
      rule:'Move all three to the right shelf. Take only the top book. It must be smaller than the book you put it on.',
      read:q=>shafts.map((v,j)=>v+' · '+(q.map((p,i)=>p===j?['small','medium','large'][i]:'').filter(Boolean).join(', ')||'empty')).join('. '),
      moves:q=>{
        const rows=[];
        for(let j=0;j<3;j++){
          const disk=q.indexOf(j);
          if(disk===-1)continue;
          for(let z=0;z<3;z++)if(j!==z&&(q.indexOf(z)===-1||q.indexOf(z)>disk)){
            rows.push([shafts[j]+' → '+shafts[z],'move'+j+z,q.map((p,i)=>i===disk?z:p)]);
          }
        }
        return rows;
      }},
    {name:'Trim the bath',start:[0,3],win:([a,b])=>a===3&&b===3,
      rule:'Leave both floats at 3. They must stay between 0 and 6. Filling one side lifts it two spaces and lowers the other by one.',
      read:([a,b])=>'Left · '+a+'. Right · '+b+'.',
      moves:([a,b])=>[['Fill left','left',[a+2,b-1]],['Fill right','right',[a-1,b+2]],['Switch sides','swap',[b,a]]]
        .filter(r=>r[2].every(v=>v>=0&&v<=6))}
  ];
  function next(i,q){
    const seen=new Set(),queue=[[q,'']],g=games[i];
    for(let j=0;j<queue.length;j++){
      const [board,first]=queue[j],k=board.join(',');
      if(seen.has(k))continue;
      if(g.win(board))return first;
      seen.add(k);
      for(const [label,key,to] of g.moves(board))queue.push([to,first||key]);
    }
    return '';
  }
  function play(i,steps=[],help=false){
    const g=G(),p=games[i],q=steps.at(-1)||p.start,completed=p.win(q),moves=p.moves(q);
    const h=help&&!completed&&next(i,q),hint=moves.find(v=>v[1]===h);
    let prefix=steps.length;
    if(!completed&&help&&!hint){
      while(prefix&&!next(i,steps[prefix-1]))prefix--;
    }
    if(completed)g.claim('houses',i,true);
    panel(p.name,{label:p.read(q),paint:a=>A().repair(a,i,q)},[
      completed?houses[i].after:p.rule,p.read(q),
      !completed&&(!moves.length||help&&!hint)?'The machine gives a little click. Try taking one step back.':''
    ],completed?[
      ['Talk to '+houses[i].who,()=>house(i),'thanks'],['Try it again',()=>play(i),'reset'],done()
    ]:[
      ...moves.map(([title,key,to])=>[title,()=>play(i,[...steps.slice(-48),to],help),key]),
      steps.length&&['Undo',()=>play(i,steps.slice(0,-1),help),'undo'],
      prefix>0&&prefix<steps.length-1&&['Go back to the last good move',()=>play(i,steps.slice(0,prefix),true),'recover'],
      steps.length&&['Start over',()=>play(i,[],help),'reset'],
      [help?'Put the hint away':'Show the next move',()=>play(i,steps,!help),'hint'],done()
    ],hint?'Next · '+hint[0]:houses[i].name,'starfish');
  }

  // One unbroken piece of thread. Lines are undirected, and any trail
  // that uses them all is a solution, including the reverse drawing.
  const patterns=[
    [0,1,2,3,4,0,2,4],[1,0,5,4,3,2,1,5,3],
    [0,1,4,5,0,2,3,1],[2,3,0,1,2,4,5,1,3],
    [0,2,4,1,3,5,0,1,2],[0,1,2,3,0,4,2,5,3],
    [5,4,3,2,1,0,5,2,0,4],[1,2,3,0,4,2,5,1,4,5,3]
  ];
  const trace=path=>path.slice(1).map((v,i)=>[path[i],v]);
  const same=(a,b,c,d)=>a===c&&b===d||a===d&&b===c;
  function rest(i,path){
    const done=trace(path);
    return trace(patterns[i]).filter(([a,b])=>!done.some(([c,d])=>same(a,b,c,d)));
  }
  function suggestions(edges,path){
    const n=path.at(-1);
    return [...new Set(edges.flatMap(([a,b])=>n===undefined?[a,b]:n===a?[b]:n===b?[a]:[]))];
  }
  function guide(i,path){
    const edges=rest(i,path);
    if(!edges.length)return -1;
    for(const v of suggestions(edges,path)){
      if(guide(i,[...path,v])!==null)return v;
    }
    return null;
  }
  function stars(i,path=[],help=false,miss=false){
    const g=G(),p=animals[i],left=rest(i,path),options=suggestions(left,path);
    const s=g.state();
    if(!left.length){
      g.claim('stars',i,true);
      return sky(i);
    }
    const tip=help?guide(i,path):null;
    const tap=k=>{
      if(!options.includes(k))return stars(i,path,true,true);
      stars(i,[...path,k],help);
    };
    let prefix=path.length;
    if(help&&tip===null)while(prefix&&guide(i,path.slice(0,prefix))===null)prefix--;
    const hint=tip===null?'Take one step back or start again.':'Next star · '+(tip+1);
    const neighbors=options.map(k=>k+1).sort((a,b)=>a-b).join(', ');
    const label=(path.length?'At '+(path.at(-1)+1)+'. ':'')+'Available stars · '+(neighbors||'none')+'.';
    const root=panel(p.stars,{label,paint:a=>A().drawing(a,i,path,options)},[
      !path.length?'Draw along each pale line once. You may visit a star more than once.':'',
      miss?'No unused line goes there. Your thread stays where it was.':'',
      label+' Lines left · '+left.length+'.',help&&hint
    ],[
      ...options.sort((a,b)=>a-b).map(j=>['Star '+(j+1),()=>tap(j),'star'+j]),
      path.length&&['Undo',()=>stars(i,path.slice(0,-1),help),'undo'],
      prefix>0&&prefix<path.length-1&&['Lift the thread back to star '+(path[prefix-1]+1),()=>stars(i,path.slice(0,prefix),true),'recover'],
      path.length&&['Start again',()=>stars(i,[],help),'reset'],
      [help?'Put away the guide':'Show the next star',()=>stars(i,path,!help),'hint'],
      s.stars&(1<<i)&&['See it lit',()=>sky(i),'lit'],done()
    ],path.length?'Your thread · '+path.map(j=>j+1).join(' → '):'Tap a star to start.','columns');
    const image=root.querySelector('.life-pixel');image.classList.add('ss-touch');
    image.addEventListener('click',e=>{
      const r=image.getBoundingClientRect(),x=(e.clientX-r.left)*224/r.width,y=(e.clientY-r.top)*108/r.height;
      const points=A().points(i);
      for(let j=0;j<points.length;j++)if(Math.hypot(x-points[j][0],y-points[j][1])<16){tap(j);return;}
    });
  }
  function sky(i){
    const g=G(),s=g.state(),p=animals[i];
    panel(p.stars,portrait('star',i,'The stars are shining through '+p.name.toLowerCase()+'.'),[
      'There was an animal here the whole time. For a moment you can see straight through it to the light in somebody’s kitchen.',
      g.have('animals',i)?'You can hear its answer coming through the glass.':'You can feel the glass vibrating under your hand.',
      g.summary().stars+' skies are lit.'
    ],[
      s.stars===255&&['At the top of the ocean',edge('street',7),'street'],
      ['Visit the kitchen underneath',edge('memory',i),'window'],['Hear its call',hear(p.answer),'hear'],
      ['Draw again',()=>stars(i),'draw'],['Surface here',()=>g.flip(),'rise'],back(),done()
    ],room(i),'columns',145);
  }
  function memory(i){
    const g=G(),s=g.state(),q=houses[i],heard=g.have('windows',i),lit=g.have('stars',i),ready=g.have('houses',i);
    panel(q.who+'’s window',portrait('memory',i,'A shadow of the little house overhead.'),[
      !lit?'You can feel a cold stream running down the pane. The sky closest to the window is still dark.':
        !ready?'A little light comes through the crack, but the room above is empty.':'There’s a square of warm water just outside the window.',
      heard?q.dream:'',heard&&s.lamps?.[i]===1?'The light is reflected in the windows of the next house.':''
    ],[
      !lit&&['Light the sky',edge('star',i),'stars'],
      !ready&&['Go up to see '+q.who,()=>g.travel('boat',i,true),'above'],
      ready&&lit&&['Leave a lamp',()=>{g.claim('windows',i);g.write({lamps:{...s.lamps,[i]:1}});memory(i);},'lamp'],
      ready&&lit&&['Leave a flower',()=>{g.claim('windows',i);g.write({lamps:{...s.lamps,[i]:2}});memory(i);},'flower'],
      heard&&['A street of windows',pages,'street'],['Come up for air',()=>g.flip(),'up'],back(),done()
    ],'Behind the glass','columns',174);
  }
  function ending(change=false){
    const g=G(),s=g.state(),p=g.summary();
    if(p.homes<8||p.stars<8)return panel('The ninth landing',
      {label:'A flight of steps between the roofs.',paint:(a,n)=>A().street(a,n,s)},[
        'A whole street has floated up without any houses. There are eight little doorsteps and a place at the end to sit down.',
        'Upstairs, people are trying to make their houses ready. Down here, stars are waiting for them.',
        p.homes+' of 8 homes ready. '+p.stars+' of 8 skies lit.'
      ],[['Look at the notebook',g.book,'book'],back(),done()],'The high water mark','columns',187);
    if(s.ending&&!change)return arrival(s.ending);
    panel('Leave a space',{label:'An empty street in the sky.',paint:(a,n)=>A().street(a,n,s)},[
      'Pella and her sister come out first, carrying the wardrobe between them. Mott has brought four cups.',
      'Each house has a place on the street. Halfway along, there’s a gap just wide enough to see the town below.',
      '“What would you like to put here?”'
    ],['A landing for the whales','A bench with a view','Leave it open'].map((v,k)=>[v,()=>finish(k+1),'end'+k]).concat([done()]),
    'You can visit this place again.','columns',163);
  }
  function finish(k){
    const g=G();
    g.write({ending:k});
    g.claim('skyline',7,true);
    FarmPage.event('sea-landing','We left a space between the houses. The tide went up and a street came down.');
    arrival(k);
  }
  function arrival(k){
    const g=G(),s=g.state(),p=g.summary();
    panel('The street above the town',{label:'Lights come on above the wash house.',paint:(a,n)=>A().street(a,n,s)},[
      ['The whale turns its head sideways and looks in. Four little windows on one side of the street. Four little windows looking back.',
        'You sit on the bench. The woman with the bell sits down beside you, a cup in each hand. “Don’t get up,” she says. “I’ll just have to follow you.”',
        'Nothing goes in the gap. Somebody walks through it. Somebody else walks back. After a while they’re carrying things.'][k-1],
      p.sent===8?'On every sill there’s something from one of the other houses.':'',
      p.windows===8?'From underneath, the eight windows look like a constellation of their own.':'',
      'Below you the wash house lights come on. A little square of red opens in the rain.'
    ],[['Walk down the street',()=>FarmSkyStreet.open(),'walk','Eight neighbors and one little stage'],['Sail under the lights',g.lights,'lights'],['Put something else there',()=>ending(true),'change'],
      ['Read the letter',pages,'pages'],['Come home',()=>FarmSky.home(),'home'],done()],
      'The ninth landing','columns',132);
  }
  return {shores,animals,houses,letters,patterns,house,letter,animal,stars,sky,memory,ending};
})();
/* At the lookout a half-exposed plate can hold two different skies.
   What the crew asks to put in the same picture belongs to that crew
   member. Reprinting a plate only replaces their own old impression. */
window.FarmSkyGlass=(()=>{
  const G=()=>FarmSkySea,S=()=>FarmSky,H=()=>FarmSkyHands,A=()=>FarmSkySeaArt;
  const title=k=>S().name(k);
  const faces=['roof','whale','bell','clock','daisy','book','kite','chair','moon','cup','cloud','door'];
  const tools={
    hold:'Hold the glass steady',call:'Call the first one closer',draw:'Trace it in the margin',
    turn:'Turn the lens',splice:'Wind back half a frame',patch:'Shade the glass',flash:'Catch a glint',sail:'Trim the little sail'
  };
  // Top pane, bottom pane, observation, first exposure, later exposure.
  const views={
    debbie:[0,1,'I think that whale would let us build a house right on her back. Could we try just the roof?',
      'We can worry about the walls on the way home.','I had a very small house once. Very slow. Always moving.'],
    breezy:[2,0,'What would it sound like to put one big bell on the roof of the station?',
      'I can hear it from here. It’s telling everybody the train will wait.','The funny thing is the littlest bell carries the furthest.'],
    erin:[1,9,'There’s only a cupful of sea left. Just enough to float a whale on top.',
      'See the bit that ran down the side? That’s where I used to live.','I’ve got room in my pocket for a little more.'],
    sakura:[8,9,'See if you can get the moon to balance on the rim of that cup.',
      'Good. I’ve been trying to order that all evening.','They’ve packed the rest up for us. Mind the lid.'],
    avery:[10,3,'I’d like a cloud just over the clock. I want to see if it makes it run any slower.',
      'I think it did. Do we have to give the time back?','There’s a lovely long stretch of absolutely nothing in the middle.'],
    leda:[3,5,'If you put the clock above the book I can mark out how many pages we have left.',
      'I’ve got a line for the parts where you go back and read it again, too.','Look at the two curves. Turns out we fall asleep on the same page.'],
    isha:[4,11,'Could we hang a daisy up above the door? So you know it’s all right to come in.',
      'Somebody’s already come all the way up the stairs to see it.','The light on the landing is green again.'],
    hayley:[6,4,'I’d like that kite to land right on top of a flower. Very gently.',
      'There’s a bee on the other end of the line. Oh, that explains a lot.','Here, tie it on with this. We can eat the weights.'],
    emily:[9,5,'The way I do it is the cup goes on top of the book. Then you have to be done for a while.',
      'Now we’ve got all the way until the coffee’s gone.','I took out the little piece of paper that says how long I get.'],
    michelle:[7,10,'Let’s put a chair on that cloud. It’s the only level thing up here.',
      'It wobbles. We’ve found the one uneven spot in the sky.','Hang on, I know just what that needs.'],
    rae:[8,3,'I’d like one of those clocks with the moon that comes up over the top.',
      'It’s completely wrong about what time it is. I love it.','For once I’m early. By several hours, actually.'],
    madeleine:[2,1,'If that whale had her own bell on top, would anybody ever get to sleep?',
      'Oh. She only rings it when she comes up for air.','The one I’ve got can make the whole town go quiet.'],
    jocelyn:[6,0,'A kite tied to a roof. High enough I can see it from the bottom of the hill.',
      'There. I can find my way home with my head tipped all the way back.','That little click is gone. Want to race the kite?'],
    marjorie:[3,11,'Get the clock right over the door. I want to know how long it takes people to come out.',
      'It’s about two seconds. The trick is they hear you coming.','We can fix the hands if they stick again.'],
    kara:[7,0,'There should be a chair right up on the roof. For the person who has to stay behind.',
      'Whoever’s sitting there can see both ends of our street.','I tried the seat. I didn’t fall through this time.'],
    rachel:[0,10,'Can you catch that roof just as it comes up over the cloud?',
      'I’ve been trying to get that picture for years. I always end up with the cloud.','There’s enough room next to the last one. Look.'],
    serina:[4,7,'One daisy on a chair. That’s how you save a place for somebody who can’t read.',
      'He’ll sit on the flower. That’s okay. He’ll know it’s his chair.','I saved him something else too. It’s got ears.'],
    michael:[11,5,'Put a door at the top of the book. That’s the closest I can get to the word I’m after.',
      'It’s the little pause just before you open it.','I looked on the next page. They’d left me a space.'],
    nazanin:[8,0,'I’d settle for a moon over a roof. Can we have the whole roof to ourselves?',
      'There’s a little ledge we can rest our elbows on.','I can see my balcony. I think we’ve left a light on.'],
    tadeg:[2,3,'The bell ought to sit right on top of the clock. You can tell at a glance if it’s about to go.',
      'I’ll give it one more second.','There it is. I can feel that tiny jump now.'],
    joel:[9,7,'One cup sitting on an empty chair. That’s my signal I can sit down for a minute.',
      'Somebody put a card under the saucer.','It’s got my name on it. The chair, too.'],
    jami:[6,11,'Could you fly a kite over the front door? If I miss it from here I’ll never find it on foot.',
      'The tail goes all the way down to the letterbox.','I know for sure which door it is now.'],
    danielle:[2,5,'I want a bell above the book that goes off only on the last page.',
      'That little sound gets me every time.','Listen a bit longer. There’s somebody turning another page.'],
    vanessa:[5,7,'Put a book on that chair. I’ll teach one more class if there’s a place to sit.',
      'It’s a terrible chair. I’m going to miss it.','Somebody has scratched my initials into the corner of a desk.'],
    tamsin:[4,5,'A daisy on top of an open book. We’ll close it later, when nobody’s looking.',
      'We could press a whole spring between two pages.','I left a mark so we’d know where to look next year.'],
    chris:[10,0,'Get the cloud over the roof. Look carefully at what happens to the chimney.',
      'The chimney is drawing the whole thing in.','You can draw it, too, if you use the side of the chalk.'],
    jaimie:[5,9,'Put a book on top of this cup. Just for a moment. I have to find the other saucer.',
      'Perfect. The tea’s got a table of contents.','I think it needs exactly one correction.'],
    daniel:[1,5,'That whale looks like she could sit on the book and still leave me a little room to read.',
      'She’s reading faster than I am.','Let’s turn back. There’s somebody new at the beginning.'],
    janelle:[3,7,'I’m going to leave a clock on that chair and come back for it tomorrow.',
      'There’s a tiny indentation where the hands go.','It’s still running a minute behind. On purpose.'],
    andy:[9,0,'There’s somebody on the roof. Could you put a cup up there? It’s cold.',
      'A little steam comes out of the picture when you rub it.','I can hold the handle again. Give it here.'],
    amelie:[0,8,'I think we’ve got the world upside down. Try a roof above the moon.',
      'That’s the view from my end of the roof.','I can see you all the way across.'],
    charles:[10,11,'I want the cloud right above that door. Like you could go through and get on board.',
      'I’ve been waiting to hear them call our row.','After you. I’m in the window seat.'],
    max:[5,5,'I want the book stacked on top of itself. Can you do that with two exposures?',
      'Now they both get to be the first volume.','I’ll put the covers on. You can read either way in.'],
    tracy:[8,7,'Hang the moon right above that chair. Then leave the chair empty.',
      'I like thinking about all the people who could sit there.','I’ve got a whole hour to try it out.'],
    eva:[7,5,'Could you put a chair right on top of a book? I’m trying to keep it open.',
      'A very serious reader has just sat down on page four.','They can take it home with them now. Even the chair.'],
    kira:[11,10,'Let’s put a door on top of a cloud and see how far you’d have to climb.',
      'Oh, that’s a very short way up.','Three steps. I counted twice.'],
    linn:[6,5,'Would you fly a kite above a book? I want to see what shape the string makes.',
      'There’s a question all the way down the page.','This time it even has the dot underneath.'],
    kathy:[9,10,'A cup on top of a cloud would be the easiest way to get everybody to come over.',
      'They’ve brought all their own chairs.','Lift your end a little. The tea’s about to go.'],
    diana:[8,5,'Put the moon above the book right where the last line stops.',
      'That’s a good place to leave it.','There’s room for exactly one more sentence.'],
    jenni:[4,9,'Could you stand a daisy in a cup? Nobody ever remembers the flowers.',
      'There’s a little bit of cake left on the saucer.','I’m pretty sure I know who was here. Look at the crumbs.']
  };

  function visitor(i){
    return {label:'A brass glass pointed at two different skies.',paint:(a,n)=>A().portrait(a,'watch',i,n,G().state())};
  }
  function spot(i){
    const g=G(),crew=S().crew().slice(0,3),s=g.state();
    const top=s.views?.[s.mounted?.[i]];
    const rows=crew.filter(k=>views[k]).map(k=>[title(k),()=>meet(i,k),'crew-'+k,
      s.views?.[k]!==undefined?'A plate in the notebook':H().trick(k)?.[0]||'On watch']);
    g.panel('The first watch',visitor(i),[
      'Two exposures on the same piece of glass. Line up one thing above another and the two pictures will stay together.',
      'Who’s up?'
    ],[
      ...rows,top!==undefined&&['The picture in the glass',()=>view(s.mounted[i]),'current'],
      Object.keys(s.views||{}).length&&['The other log',()=>gallery(i),'gallery'],
      ['Change the crew',()=>S().pick(),'crew'],g.chartRow,g.done
    ],g.name(i)+' · The lookout','starfish',166);
  }
  function meet(i,k){
    const g=G(),[, ,line]=views[k];
    g.panel(title(k),{label:'On watch with '+title(k)+'.',paint:(a,n)=>A().watch(a,i,k,n)},[
      '“'+line+'”'
    ],[['Look through the brass glass',()=>lens(i,k),'lens'],
      g.state().views?.[k]!==undefined&&['Our last picture',()=>view(k),'last'],
      ['Another lookout',()=>spot(i),'watch'],g.done],g.name(i),'starfish',155);
  }
  function lens(i,k,first=null,lit=false){
    const g=G(),v=views[k],want=v[Number(first!==null)],job=H().job(k);
    const offset=(H().keys.indexOf(k)*7+i)%12;
    const items=Array.from({length:12},(_,j)=>(j*5+offset)%12);
    const choose=a=>first===null?lens(i,k,a):develop(i,k,first,a,0);
    const task=first===null?'Choose the upper picture.':'Above · '+faces[first]+'. Now choose the lower picture.';
    const label='The glass. '+items.map(j=>faces[j]).join(', ')+'.';
    const root=g.panel(title(k)+' · '+(first===null?'First exposure':'Second exposure'),
      {label,height:144,paint:(a,n)=>A().lens(a,n,items,lit?want:-1)},[
        '“'+v[2]+'”',task,lit?'A glint on the '+faces[want]+'.':''
      ],[
        !lit&&[tools[job]||'Ask for a clue',()=>lens(i,k,first,true),'hint'],
        first!==null&&['Start over',()=>lens(i,k),'reset'],
        ...items.map(j=>[faces[j],()=>choose(j),'glass'+j]),g.done
      ],'Tap a shape or choose its name.','starfish',0);
    const image=root.querySelector('.life-pixel');
    image.classList.add('ss-touch');
    image.addEventListener('click',e=>{
      const r=image.getBoundingClientRect();
      const x=Math.floor(4*(e.clientX-r.left)/r.width),y=Math.floor(3*(e.clientY-r.top)/r.height);
      if(x>=0&&x<4&&y>=0&&y<3)choose(items[x+4*y]);
    });
  }
  const encode=(i,a,b,tone)=>((i*2+tone)*12+a)*12+b;
  const decode=n=>({i:Math.floor(n/288),tone:Math.floor(n/144)%2,a:Math.floor(n/12)%12,b:n%12});
  const matches=(k,a,b)=>views[k][0]===a&&views[k][1]===b;
  const plate=(i,a,b,tone)=>({label:faces[a]+' above '+faces[b],paint:(art,n)=>A().plate(art,n,i,a,b,tone)});
  function develop(i,k,a,b,tone){
    const g=G(),good=matches(k,a,b),reverse=matches(k,b,a);
    g.panel('Two skies',plate(i,a,b,tone),[good?'“'+views[k][3]+'”':reverse?
      '“I think you’re holding it upside down.”':'“That’s a new one. Let’s see it against the light.”',
      !good?'The request · '+views[k][2]:''
    ],[
      [good?'Put it in the lookout’s glass':'Keep this one instead',()=>{
        const s=g.state(),mounted={...s.mounted};
        for(const j of Object.keys(mounted))if(mounted[j]===k)delete mounted[j];
        mounted[i]=k;
        g.write({views:{...s.views,[k]:encode(i,a,b,tone)},mounted});
        if(good)g.claim('glasses',i,true);
        view(k);
      },'save',g.state().views?.[k]!==undefined?'Replace '+title(k)+'’s plate':'In '+g.name(i)],
      [tone?'Try daylight':'Try starlight',()=>develop(i,k,a,b,1-tone),'tone'],
      a!==b&&['Trade places',()=>develop(i,k,b,a,tone),'swap'],
      ['Try two more',()=>lens(i,k),'again'],g.done
    ],'With '+title(k),'starfish',152);
  }

  function nearby(i){
    const here=FarmGame.inspect(),q=G().point('watch',i);
    return here.area==='sky-sea'&&!G().deep()&&Math.hypot(q.x-here.player.x,q.y-here.player.y)<=18;
  }
  function visit(i){
    if(nearby(i))return spot(i);
    G().course(G().point('watch',i));
  }
  function shelf(){
    const s=G().state();
    return H().keys.map(k=>{
      const v=s.views?.[k];
      if(v===undefined)return null;
      const p=decode(v);
      return {...p,correct:matches(k,p.a,p.b)};
    });
  }
  function print(i){
    const g=G(),s=g.state();
    if(!s.proof){
      if(!shelf().every(p=>p?.correct))return sheet(i);
      g.write({proof:true});
      FarmPage.event('sky-print','Forty exposures lay over the wash house like little pieces of sky.');
    }
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    g.panel('What was underneath',{
      label:'Forty windows come on around the wash house. The shadow of a whale passes over the moon.',
      height:144,paint:(a,n)=>A().proof(a,n,still?1:Math.min(1,n/20))
    },[
      'You keep the glass between two fingers. One little bit of light from each picture. Forty windows coming on.',
      'Somebody’s left a red umbrella on the pavement. It’s the right way up again.',
      'In the last square there’s a hand reaching for it.'
    ],[
      ['Hold it to the light again',()=>print(i),'again'],
      ['All the plates',()=>sheet(i),'sheet'],['Go to the wash house',()=>S().home(),'home'],g.done
    ],'The last exposure','starfish',108);
  }
  function sheet(i,section=0){
    const g=G(),s=g.state(),rows=shelf(),keys=H().keys;
    const count=rows.filter(p=>p?.correct).length,strip=keys.slice(section*5,section*5+5);
    const ready=s.proof||count===keys.length;
    const command=j=>{
      const k=keys[j];
      if(rows[j])return view(k);
      if(S().crew().includes(k))return nearby(i)?meet(i,k):visit(i);
      sheet(i,Math.floor(j/5));
    };
    const root=g.panel('All the plates',{
      height:144,label:'Forty places in the album. '+count+' requests filled.',
      paint:(a,n)=>A().contacts(a,n,rows,section)
    },[
      ready?'The negatives line up. A little light is coming through the whole stack.':
        'Pick a strip to find someone’s photograph. A star means we took the picture they asked for.'
    ],[
      ready&&['Hold the stack up to the light',()=>print(i),'proof'],
      ...strip.map((k,m)=>{
        const j=section*5+m,p=rows[j];
        if(!p&&!S().crew().includes(k))return false;
        return [title(k),()=>command(j),'negative'+j,p?faces[p.a]+' and '+faces[p.b]+' · '+g.name(p.i):'On board · no picture yet'];
      }),
      ...Array.from({length:8},(_,j)=>['Strip '+(j+1),()=>sheet(i,j),'strip'+j,
        rows.slice(j*5,j*5+5).filter(Boolean).length+' of 5']),
      ['Return to the lookout',()=>visit(i),'watch'],['Back to the log',()=>gallery(i),'gallery'],g.done
    ],'Strip '+(section+1)+' · '+count+' requests filled','starfish');
    const image=root.querySelector('.life-pixel');image.classList.add('ss-touch');
    image.addEventListener('click',e=>{
      const r=image.getBoundingClientRect();
      const x=(e.clientX-r.left)*224/r.width,y=(e.clientY-r.top)*144/r.height;
      const j=Math.max(0,Math.min(7,Math.round((x-17)/27)));
      if(y>133)return sheet(i,j);
      command(j*5+Math.min(4,Math.max(0,Math.round((y-14)/27))));
    });
  }
  function view(k){
    const g=G(),s=g.state(),{i,a,b,tone}=decode(s.views[k]),v=views[k],asked=matches(k,a,b);
    const extra=asked&&S().found(k);
    g.panel(title(k)+' · '+g.name(i),plate(i,a,b,tone),[
      asked?'“'+v[3]+'”':'The glass holds two new neighbors. A '+faces[a]+' and a '+faces[b]+'.',
      extra?'“'+v[4]+'”':''
    ],[
      ['The other log',()=>gallery(i),'gallery'],
      ['All the plates',()=>sheet(i,Math.floor(H().keys.indexOf(k)/5)),'sheet'],
      nearby(i)&&S().crew().includes(k)&&['Take another picture',()=>meet(i,k),'again'],
      s.mounted?.[i]!==k&&['Hang in the glass',()=>{g.write({mounted:{...s.mounted,[i]:k}});view(k);},'hang'],
      ['Return to the lookout',()=>visit(i),'watch'],g.chartRow,g.done
    ],tone?'Printed in starlight':'Printed in the morning','starfish',154);
  }
  function gallery(i,index=0){
    const g=G(),s=g.state();
    const pages=H().keys.filter(k=>s.views?.[k]!==undefined);
    if(!pages.length)return visit(i);
    const j=Math.min(index,pages.length-1),k=pages[j],q=decode(s.views[k]);
    const n=pages.filter(k=>{const {a,b}=decode(s.views[k]);return matches(k,a,b);}).length;
    const crew=S().crew().filter(k=>views[k]&&s.views?.[k]===undefined);
    g.panel('The other log',plate(q.i,q.a,q.b,q.tone),[
      n===H().keys.length?'By the time everyone’s had a turn, the lookout’s glass is full. When you hold all the plates together you can see the street below. There’s a spot on the pavement just the size of an umbrella.':
        'One place on the shelf for each person who comes up the ladder.'
    ],[
      ['Read '+title(k)+'’s page',()=>view(k),'read'],
      ['All the plates',()=>sheet(i,Math.floor(H().keys.indexOf(k)/5)),'sheet'],
      (s.proof||n===H().keys.length)&&['Hold the stack up to the light',()=>print(i),'proof'],
      pages.length>1&&['Next glass',()=>gallery(i,(j+1)%pages.length),'next'],
      pages.length>1&&['Previous glass',()=>gallery(i,(j+pages.length-1)%pages.length),'previous'],
      ...(nearby(i)?crew.map(k=>['Invite '+title(k),()=>meet(i,k),'invite-'+k]):[['Find the lookout',()=>visit(i),'watch']]),
      ['Choose a crew',()=>S().pick(),'crew'],g.chartRow,g.done
    ],(j+1)+' of '+pages.length+' · '+n+' requests filled','starfish',172);
  }
  return {spot,decode,gallery};
})();

// Once the street has landed the gap in it becomes a stage. The band is
// built out of visits to neighbors, in any order. A wrong guess can be
// a perfectly good song. Only the four current and last players persist.
window.FarmSkyStreet=(()=>{
  const G=()=>FarmSkySea,C=()=>FarmSkySeaCabins;
  const notes=[0,1,2,3,4,3,2,1];
  const parts=[
    ['a coat button','“I was going to bring a comb. I’ve got a whole pocket of these instead.”'],
    ['a teaspoon','Mott does a little run along the cups. “We should have taken the rest of the table.”'],
    ['the film reel','“The trick is to put a playing card in the spokes. I’ll get one of the ones with the sky on it.”'],
    ['a piano key','Fern shows you a key on a string around her neck. “I knew I’d be needing this.”'],
    ['the school bell','Lio comes out ringing two bells. “They’re pulling the other one back in.”'],
    ['one long thread','“Go ahead. I’ll tie my end here.” By the time you turn round Venn is twenty feet away, playing the air.'],
    ['a page','Rill tries three different pages. “This one’s got a nice rustle. There’s a whole wood in it.”'],
    ['a drop of water','“Ready.” Umi holds up the drop. There’s still a little bit of the tub in it.']
  ];
  const index=j=>j===4?-1:j<4?j:j-1;
  const who=i=>C().houses[i].who;
  const place=j=>j===4?'The gap':who(index(j));
  const atDoor=j=>j===4?'Back to the stage':place(j)+' · '+(notes[index(j)]+1);
  const line=band=>band.map(i=>notes[i]+1).join('  ·  ');
  const listen=band=>{FarmScore.listenHere();FarmScore.phrase(band.map(i=>notes[i]),false);};
  const call=[0,2,4,6];
  function music(){
    const s=G().state();
    if(s.streetSong?.length===4)listen(s.streetSong);
  }
  function picture(at,from,s,band,playing=false,matched=false){
    const moving=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {height:144,label:(playing?'The street band at the landing.':'The little street. '+place(at)+'.')+
      (band.length?' With '+band.map(who).join(', ')+'.':''),
      paint:(a,n)=>FarmSkySeaArt.boardwalk(a,n,s,at,from,band,notes,playing,matched,moving)};
  }
  function map(at){
    const g=G(),s=g.state(),band=s.band||[];
    g.panel('One street',{label:'Four houses on either side of the stage.',paint:(a,n)=>FarmSkySeaArt.street(a,n,s)},[
      'Walk up to a house to hear its note. Take four neighbors to the gap and try playing together.',
      s.whales?'The whales are here. You can try other arrangements now.':'The tune of the first whale goes 1, 3, 5, 3. Two different people have a 3.',
      band.length?'Along for the walk · '+band.map(who).join(', '):''
    ],[
      ...Array.from({length:9},(_,j)=>{
        const i=index(j);
        return [atDoor(j),()=>walk(j,at),'door'+j,j===4?'The stage':
          (band.includes(i)?'With us · ':'')+parts[i][0]];
      }),
      ['Hear the window whale',()=>listen(call),'hear'],['Where we were',()=>walk(at),'resume'],g.done
    ],'The west end is on the left.','starfish',178);
  }
  function open(){
    const g=G(),s=g.state();
    if(!s.ending)return C().ending();
    walk(s.streetSpot??4);
  }
  function walk(at,from=at,aside=''){
    const g=G();
    if((g.state().streetSpot??4)!==at)g.write({streetSpot:at});
    const s=g.state(),band=s.band||[],i=index(at),stage=at===4,whole=band.length===4;
    const invited=band.includes(i),free=!stage&&!invited&&!whole;
    const step=n=>{if(at+n>=0&&at+n<=8)walk(at+n,at);};
    const invite=()=>{
      FarmScore.phrase([notes[i]],false);g.write({band:[...band,i]});walk(at,at,parts[i][1]);
    };
    const release=j=>{
      g.write({band:band.filter(k=>k!==j)});walk(at,at,who(j)+' hurries back to the house.');
    };
    const center=()=>whole?play(band):map(at);
    const arrive=()=>stage?center():free?invite():listen([i]);
    const lead=stage?
      whole?'All four of them are watching you.':'Bring four neighbors here to play a tune. The numbers over the doors are their notes.':
      invited?who(i)+' is coming along with '+parts[i][0]+'.':
      who(i)+' has '+parts[i][0]+'. Note '+(notes[i]+1)+'.';
    const request=!s.whales?'The whale at the wash house used to sing 1, 3, 5, 3.':'The biggest listener is underneath the stage.';
    const root=g.panel(stage?'The gap in the street':place(at)+'’s house',picture(at,from,s,band),[
      aside||lead,stage?request:'',band.length?'In order · '+line(band)+'  ('+band.map(who).join(', ')+')':''
    ],[
      stage&&whole&&['Play for the street',center,'play'],
      free&&['Invite '+who(i),invite,'invite','Note '+(notes[i]+1)],
      at>0&&['West · '+atDoor(at-1),()=>step(-1),'west'],
      at<8&&['East · '+atDoor(at+1),()=>step(1),'east'],
      !stage&&['Return to the stage',()=>walk(4,at),'gap'],
      ['All nine stops',()=>map(at),'stops'],
      !stage&&['Hear this note',()=>listen([i]),'hear'],
      stage&&['Hear the whale’s tune',()=>listen(call),'hear'],
      band.length&&['Hear our part',()=>listen(band),'tune'],
      invited&&['Let '+who(i)+' go home',()=>release(i),'drop'],
      band.length&&!invited&&['Let '+who(band.at(-1))+' go home',()=>release(band.at(-1)),'drop'],
      band.length>1&&['Start another band',()=>{g.write({band:[]});walk(at);},'clear'],
      stage&&s.streetSong?.length===4&&['Our last concert',()=>play(s.streetSong,true),'last'],
      ['To the landing',()=>C().ending(),'landing'],g.done
    ],'Tap a number above the street, the house or either side to walk.','starfish',82);
    const image=root.querySelector('.life-pixel');
    image.classList.add('ss-touch');
    image.addEventListener('click',e=>{
      const r=image.getBoundingClientRect();
      const x=(e.clientX-r.left)*224/r.width,y=(e.clientY-r.top)*144/r.height;
      if(y<23)return walk(Math.max(0,Math.min(8,Math.round((x-20)/23))),at);
      if(x<58)return step(-1);
      if(x>166)return step(1);
      arrive();
    });
    root.tabIndex=-1;root.focus?.({preventScroll:true});
    root.addEventListener('keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();step(e.key==='ArrowLeft'?-1:1);
      }else if(e.key==='Enter'&&e.target===root){e.preventDefault();arrive();}
    });
  }
  function play(band,again=false){
    const g=G(),matched=band.every((v,j)=>notes[v]===notes[call[j]]),first=matched&&!g.state().whales;
    if(!again)g.write({streetSong:band});
    if(first){
      g.claim('whales',7,true);
      FarmPage.event('sky-concert','Four sounds on a little street. A very large audience below.');
    }
    const s=g.state();
    g.panel(matched?'The other audience':'The first four bars',picture(4,4,s,band,true,matched),[
      band.map(who).join(', ')+' · '+line(band),
      matched?'The boards rise a few inches. On either side of the street a huge eye opens. Someone at the back says “Down in front.”':
        'For a moment every little door is open. Even the house inside the coat. Then all the people on both sides come out to dance.',
      matched?'One, three, five, three. In the room inside the whale somebody picks it up on a piano. The whole street can feel the keys.':
        !s.whales?'Something very large taps 1, 3, 5, 3 against the underside of the street.':'A little whale swims from one end of the street to the other carrying the tune.',
      first?'The little ones will follow you out to sea.':''
    ],[
      ['Once more',()=>listen(band),'encore'],
      ['Back among the houses',()=>walk(4),'walk'],
      ['Try a different group',()=>{g.write({band:[]});walk(4);},'clear'],
      ['To the landing',()=>C().ending(),'landing'],g.chartRow,g.done
    ],'The last group stays in the notebook.','starfish',91);
    FarmScore.phrase(band.map(i=>notes[i]),false);
  }
  return {open,music};
})();
