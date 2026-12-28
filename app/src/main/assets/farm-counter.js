/* The extra place. Anyone can order a meal. The hour and the people
   on duty decide who sits there. An apple travels with the player. */
'use strict';
window.FarmCounter=(()=>{
  const L=FarmLoop,A=FarmLoopArt;
  const {ink,pitch,slate,plum,berry,red,pink,rose,peach,gold,sun,cream,white,sage,green,pine,foam,sea,lake,dusk,purple,brown,wood,cedar,flax}=A.colors;
  const {read,write,book,save,mark,panel,story,back,bye,go,route,name,day,here,place}=L;
  const {open,turn,scene,text}=FarmPage;
  const counter=()=>book('lunch');
  const keep=values=>save('lunch',values);
  const cast={
    hayley:[['Can I just get what you always get?','They’re both my favorite. But at different times.','I told her it was for me. There’s no way she would’ve put this much in otherwise.'],
      'What should we get?',()=>menu(),'Have an apple',()=>apples(),['You started something. I went in to order this morning and the cook asked me for my favorite.']],
    michelle:[['Anybody sitting here?','Do you want to eat together or would you like me to keep the chair free?',
      'It’s funny, I’ve seen all these people eat lunch and I’ve never seen any of them sit down.'],
      'Sit here for a little while',()=>chair(),'Why do you keep moving the furniture?',()=>room(),['We’re short a chair. This one’s mine. Slide over a little.']],
    emily:[['Guess who just made it to class with seven entire minutes to spare.','I missed lunch trying to decide where to go for lunch.',
      'You should know I’m answering the first paragraph. I’m still waiting for the rest to load.'],
      'Did you finish your reply?',()=>longNote(),'Something good to eat',()=>takeaway(),['The cook got to page three. She wants to know what happens to the scallions.']],
    rae:[['It was nine in the morning. He offered me half his sandwich. I’d never seen him in my life.',
      'You didn’t happen to see which way the turtle went, did you?','I’ve been appointed keeper of the little green toothpicks. There’s a ceremony.'],
      'Wait. The turtle?',()=>sandwich(),'How’s the morning going?',()=>omen(),['My day off! I came here anyway. I wanted to see if he’d come back.']],
    serina:[['You can have the coffee if I get to keep the biscuit shaped like a bear.',
      'It’s a very late show. It starts at seven.','I love a good monster. If I have to stay up past ten to see it, I love sleep more.'],
      'What’s moving in the leaves?',()=>tracks(),'Stay for a little movie',()=>movie(),['Someone came by this morning and asked if the big one had got home all right. I said of course she had.']]
  };
  const dishes={
    hayley:['An apple pancake with the edges just beginning to burn.',0],
    emily:['Rice, cucumber, tofu and a little mountain of fried scallions.',1],
    michelle:['Two small rolls and a bowl of tomato soup with a handle.',1],
    rae:['A cucumber sandwich cut into two enormous triangles.',0],
    serina:['A garden of pea shoots next to a family of bear-shaped biscuits.',2],
    madeleine:['A huge egg on a very small piece of toast.',1],
    jocelyn:['A grilled cheese wrapped in a square of paper. Her name is on it.',0],
    marjorie:['A bag of warm rolls. They come with a paper map.',1],
    kara:['A salad of cold noodles and cucumber ribbons.',2],
    rachel:['A sheet of seaweed folded around rice like a little envelope.',1],
    michael:['A thin, hot sandwich with three different names.',0],
    nazanin:['A bowl of herbs. A good deal more bread than you expected.',2]
  };
  function cook(){
    const shift=here('counter');
    const fallback=here('market');
    return shift[0]||fallback[0]||'';
  }
  function table(a,n,serving=0,chair=0){
    const {r,e,box}=a;
    r(0,0,192,100,pine);
    for(let i=0;i<3;i++){
      const x=7+64*i;
      box(x,5,51,51,sea,ink,sun);r(x+3,8,45,27,foam);
      r(x+24,7,2,48,ink);r(x+1,30,49,2,ink);
      r(x+10,13,2,13,white);r(x+14,12,2,8,white);
    }
    A.vines(a,161,49,6,true);
    r(0,54,192,46,wood);
    for(let i=0;i<9;i++)r(0,56+i*5,192,1,brown);
    A.seat(a,37,68,slate);A.seat(a,144+chair*13,67,berry);
    e(87,74,82,24,brown);e(87,68,82,24,peach);
    for(let i=0;i<13;i++)r(20+i*11,62,5,2,flax);
    A.cup(a,37,69,pine);A.plate(a,83,69,serving);
    if(chair===-1)A.plate(a,131,74,1);else A.cup(a,142,64,cream);
    for(let i=0;i<9;i++)r(37+2*Math.sin(n/3+i*.5),55-i*2,2,2,'#fff9de90');
  }
  function menu(){
    const worker=cook(),who=worker?name(worker):'the night cook';
    panel('The extra place','A window seat, two mugs and a plate.',[
      ['hayley','I don’t have to know what everything on the menu is. I only have to know one person.'],
      'Today it’s '+who+' behind the counter.'
    ],[
      ['Ask for '+who+'’s favorite',()=>serve(worker),'favorite'],
      ['Let Hayley order',()=>serve('hayley'),'apple'],
      ['See what other people have tried',list,'list'],['Is that seat taken?',chair,'chair'],back
    ],(a,n)=>table(a,n),140);
  }
  function serve(k){
    const [dish,j]=k?dishes[k]:['A midnight plate of spinach in garlic and a heel of good bread.',2];
    const first=!(counter().tasted||[]).includes(k||'late');
    const guest=k?name(k):'The night cook';
    keep({tasted:Array.from(new Set([...(counter().tasted||[]),k||'late'])),dish,server:k,plate:j});
    mark('hayley','We ordered the cook’s favorite.');
    panel(guest+'’s favorite','The cook’s own lunch comes out on a little blue plate.',[
      dish,first?'“Did you know you’re the first person who’s ever asked me that?”':'It comes out of the kitchen before you ask.',
      ['hayley','I’m absolutely getting that next time. Who’s working tomorrow?']
    ],[
      ['Save half for somebody',()=>{keep({half:dish});chair();},'half'],
      ['Pick an apple to take along',()=>apples(),'fruit'],
      ['The pencil list',list,'list'],['Stay for coffee',()=>longNote(),'coffee'],bye
    ],(a,n)=>table(a,n,j,-1),135);
  }
  function list(){
    const all=counter().tasted||[];
    const card=k=>k==='late'?'Night cook · Garlicky greens':name(k)+' · '+dishes[k][0];
    scene('On the back of the menu',all.length?all.map(card):['Hayley’s pencil is tucked inside. Someone has sharpened it with a bread knife.'],[
      ['Try the special',menu,'menu'],['A place to sit',chair,'chair'],back]);
  }
  function apples(){
    panel('Two apples','A red apple and a green one with leaves on the stems.',[
      ['hayley','The green one tastes like the first day of school. The red one tastes like you got away with something.'],
      counter().apple?'There’s a '+counter().apple+' apple in your pocket.':'A pair of leaves are still holding on.'
    ],[['Take the green one',()=>carry('green'),'green'],['Take the red one',()=>carry('red'),'red'],
      ['Split them both',()=>carry('two-color'),'both'],back],(a,n)=>{
      a.r(0,0,192,100,pine);a.box(9,9,174,82,cream,ink,flax);
      A.apple(a,54,77,true,3.1);A.apple(a,138,77,false,3.1);
      a.r(93,21,3,63,wood);a.r(96,25,2,58,flax);
    });
  }
  function carry(color){
    keep({apple:color});
    story('An apple in your pocket',[
      ['hayley',color==='two-color'?'You get the left sides. Oh. The left sides have all the stems.':'Keep it till you get to the water.']
    ],[['Take the tram to the quay',()=>FarmTram.ride('market',1,-1),'quay'],['Finish lunch',menu,'lunch'],bye]);
  }
  function chair(){
    const s=counter();
    panel('Somebody’s chair','The chair on the other side is just a little too far from the table.',[
      'Michelle puts a hand on the empty chair. “Anybody sitting here?”',
      s.half?'Under the paper, half of what you ordered.':'There’s a second cup at your table.'
    ],[
      ['Pull it out for her',()=>seat('company'),'pull'],
      ['Keep the other place free',()=>seat('alone'),'free'],
      s.half&&['Open the paper',()=>seat('half'),'share'],['Look out the window',room,'window'],back
    ],(a,n)=>table(a,n,s.plate||0,1),150);
  }
  function seat(choice){
    const s=counter(),alone=choice==='alone',share=choice==='half';
    keep({choice,half:share?null:s.half});
    mark('michelle',alone?'She found a way to leave me the window.':share?'We ate two halves of the same thing.':'We had a cup of coffee.');
    panel('The other side of the table','A chair is moved.',alone?
      [['michelle','Good. I’ll put my coat there then.'], 'It’s a busy hour. Three people walk past with trays. They see the coat and you get to finish your book.']:
      share?['You discover you have both been saving the bigger half for each other.',
        ['michelle','Wait. Let’s do this again. I don’t think either of us knows how big half is.']]:
      ['She sits down with a newspaper and opens it flat on the table. After a minute you turn it so the two of you can read it at the same time.',
        ['michelle','Tell me when you get to the bottom. I’m a slow reader.']],[
        ['Come back another day',tomorrow,'tomorrow','The same table · Tomorrow at noon · Visit in time'],
        ['Move the chairs with her',room,'room'],bye
      ],(a,n)=>table(a,n,s.plate||0,alone?1:-1),118);
  }
  function tomorrow(){
    const s=counter();
    {if(!FarmDay.waitUntil((day()+1)*1440+723))return;}
    open('loop-counter');
    panel('Your table','A coat hangs from the chair you used yesterday.',[
      s.choice==='alone'?'Michelle’s coat is already there, holding the room still for you.':
        s.choice==='half'?'There are two plates. On each is a much bigger half.':
        'Someone has folded yesterday’s newspaper open to the paragraph you were reading when you left.',
      ['michelle','I didn’t know if you were coming.']
    ],[['Sit down',chair,'chair'],['Return to the present',FarmDay.present,'present'],bye],(a,n)=>table(a,n,1),250);
  }
  function room(){
    const old=counter().arrange;
    panel('Dining room','Twelve tables make a little town. One can turn them to face the windows or each other.',[
      ['michelle','I was trying to work out which seat you’d like if you came in on your own.'],
      old===1?'You can see everyone from the end of the long table.':old===2?'You can see a lot of trees.':
        old===3?'One little table looks at the other tables. The other tables leave it alone.':'The chairs are all up on the tables.'
    ],[
      ...['Make one long table','Face the window','Turn just one'].map((s,i)=>[s,()=>{keep({arrange:i+1});room();},'layout'+i]),
      ['Try it',chair,'try'],bye
    ],a=>{
      a.r(0,0,192,100,wood);a.r(9,5,174,12,sea);
      for(let i=0;i<12;i++){
        const x=old===1?37+24*(i%6):30+43*(i%4),y=old===1?44+18*(i>=6?1:0):27+25*Math.floor(i/4);
        a.box(x-13,y-7,26,14,flax,ink,cream);
        const u=old===1&&i<6?-10:old===3&&i===0?-10:old?10:0;
        a.box(x-6,y+u-4,12,7,i===0?red:pine,ink,foam);
      }
    });
  }
  // A single lunch invitation. Emily tries to get it out the door before
  // the nice person on the other end has finished writing it.
  const parts=[
    ['Do you want to','In light of recent developments, I have been wondering whether you would like to'],
    ['get lunch','go to this very small place that does a thing with scallions for lunch'],
    ['with me?','with me, assuming it’s still lunch when I finish typing this?']
  ];
  function longNote(bits=[1,1,1]){
    const msg=parts.map((a,i)=>a[bits[i]]).join(' '),n=bits.reduce((a,b)=>a+b,0);
    panel('While it still counts as lunch','An unfurling slip of paper reaches the kitchen.',[
      ['emily','I could have told people you wrote me a whole novel. But you went and wrote an actual book.'],
      msg
    ],[
      ...['The first part','The bit about lunch','The question'].map((s,i)=>[s+' · '+(bits[i]?'shorter':'longer'),()=>{
        const b=[...bits];b[i]=1-b[i];longNote(b);
      },'part'+i]),
      ['Slide it through the kitchen hatch',()=>hatch(msg,n),'send'],back
    ],a=>{
      a.r(0,0,192,100,slate);a.box(112,12,68,55,wood,ink,gold);
      a.box(116,16,60,47,berry,ink);a.r(124,38,44,7,pitch);A.plate(a,144,82,1);
      a.r(135-n*30,40,25+n*30,4,cream);a.box(103-n*28,29,34,53,cream,ink);
      for(let j=0;j<3;j++){
        a.r(107-n*28,35+j*12,bits[j]?26:10,2,slate);
        if(bits[j])a.r(107-n*28,39+j*12,19,2,brown);
      }
    });
  }
  function hatch(msg,n){
    mark('emily',n>1?'Two portions of rice and a very long note.':'Our invitation got there before lunch ended.');
    save('emily',{msg});
    story('An answer',[
      'A hand sticks out of the hatch and gives you a high five. Nobody was ready. The hand waits.',
      ['emily',n===3?'I got hungry halfway through and went to get us something.':n===0?'Yes.':
        'Okay, that sounded like you. I was starting to worry.']
    ],[['High five',()=>takeaway(true),'five'],['Write a different one',()=>longNote(),'rewrite'],bye]);
  }
  function takeaway(hand=false){
    panel('Two paper bowls','Lunch for two, with scallions.',[
      ['emily',hand?'Excellent. I’ve been high-fiving myself for ten minutes.':'The cook thinks if I don’t want meat I have to like mushrooms. Why?'],
      'One bowl has twice the scallions of the other. She gives you the choice.'
    ],[
      ['More scallions',()=>bowls(true),'more'],['Fewer scallions',()=>bowls(false),'less'],['Ask for the menu',menu,'menu'],bye
    ],(a,n)=>table(a,n,1,-1),180);
  }
  function bowls(more){
    save('emily',{onions:more});
    story('Between classes',[
      ['emily',more?'Those were mine. It’s okay. I have a plan.':'Perfect. I’ve saved enough for both of us.'],
      'There’s a packet of spare scallions tucked inside her sleeve.',
      ['emily','Are you free next week? Just say yes or no, I have class in a minute.']
    ],[['Yes',()=>seat('company'),'yes'],['It’s a long story',()=>longNote(),'long'],bye]);
  }
  function sandwich(){
    const s=book('rae');
    panel('Nine in the morning','A sandwich and a turtle at a miniature street corner.',[
      ['rae','He had this enormous thing on his back. Like a green suitcase with little windows drawn on it.'],
      s.omen?'The other half has gone missing. There’s a trail of breadcrumbs headed for the tram.':
        'She folds the sandwich paper into a turtle, then bends the corners until it stands up.',
      ['rae','Anyway. We split one of these. I walked the whole way to work and the place was closed.']
    ],[
      ['Fold another turtle',()=>paper([],0),'paper'],
      ['Does it work twice?',omen,'omen'],
      ['Try the wash house','row-wash','debbie'],back
    ],(a,n)=>{
      a.r(0,0,192,100,pine);a.box(5,6,182,86,flax,ink,sun);
      A.plate(a,51,56,0);
      shell(a,96+Math.min(56,n/2),63,3);
    },112);
  }
  function shell(a,x,y,n){
    const {f,r}=a;
    f([[x-24,y],[x+17,y],[x+29,y-21],[x+7,y-16],[x-26,y-18]],green);
    if(n>0)f([[x-24,y],[x-12,y-27],[x+5,y-6]],foam);
    if(n>1)f([[x+14,y-12],[x+26,y-37],[x+35,y-27]],sage);
    if(n>2){
      r(x+26,y-32,2,2,ink);
      for(const q of [-1,1])f([[x+8*q,y-4],[x+18*q,y+7],[x+19*q,y-12]],foam);
    }
  }
  function paper(folds,n){
    if(n===3){
      save('rae',{omen:folds.join('')});
      mark('rae','A tiny turtle made from sandwich paper.');
      return omen();
    }
    const q=['A square of paper. Where do you want the dark stripe?','Which corner is the head?','How will he stand?'];
    panel('A portable good omen','A green piece of paper takes shape between the cups.',[
      q[n],['rae',n===0?'I’ve only done this once.':n===1?'The head’s up to you.':'Of course he needs legs. Look where we’ve put him.']
    ],[
      ...[['Inside the fold','On his back'],['The pointy end','The other pointy end'],['Four short legs','Two wheels']][n]
        .map((s,i)=>[s,()=>paper([...folds,i],n+1),'fold'+i]),
      n&&['Unfold one side',()=>paper(folds.slice(0,-1),n-1),'undo'],back
    ],a=>{
      a.r(0,0,192,100,wood);A.cup(a,27,42);A.cup(a,165,76);
      shell(a,94,61,n);
      if(folds[0])a.r(76,49,31,3,pine);
      if(folds[1])a.e(66,46,9,6,sage);
    });
  }
  function omen(){
    const q=book('rae'),k=q.omen;
    if(!k)return story('A day off',[['rae','I don’t know yet. We’d have to try it on a day we really needed off.']],
      [['Let’s make one',()=>paper([],0),'paper'],bye]);
    const wheels=k.endsWith('1');
    panel('The short way to work','A tiny turtle and a large sign in a closed shop window.',[
      wheels?'He has a very nice pair of wheels.':'His four legs don’t quite touch the ground at once.',
      ['rae','Great. Now let’s see what happens if we leave him outside the place where I work.'],
      'A sign on the door reads “BACK IN FIVE MINUTES.” The word MINUTES has been crossed out. In the space above it, “DAYS.”'
    ],[['Ride over to see Debbie','row-wash','book'],['How did we get here?',sandwich,'story'],bye],a=>{
      a.r(0,0,192,100,sea);a.r(0,75,192,25,slate);A.sign(a,84,19,'BACK IN FIVE DAYS',berry);
      shell(a,92,80,3);
      if(wheels)for(const q of [-1,1])A.ring(a,92+14*q,83,6,6,slate);
    });
  }
  function tracks(path=[]){
    const steps=[0,2,2,1,0,1],i=path.length;
    if(i===steps.length)return found();
    const names=['Under the bench','Behind the ferns','By the little pond'];
    const choose=j=>{
      if(j===steps[i])return tracks([...path,j]);
      story('The other trail',[
        ['serina',['A tiny paw print. Three toes, though. There should be four.','I’ve been here already. That’s my foot.','That one stops at the water. We want the one that comes out again.'][j]],
        'A loud chirp comes from '+names[steps[i]].toLowerCase()+'.'
      ],[['Listen again',()=>tracks(path),'again'],['Look where she’s pointing',()=>tracks([...path,steps[i]]),'there'],back]);
    };
    panel('Follow the small one','Three lanes in the garden. A new track has four little toes.',[
      ['serina',i===0?'She’s stopping to wait for us. Look. Four toes, like a little hand.':'You have to go slowly or she’ll think you’re chasing her.'],
      'Which print has four toes?'
    ],[
      ...names.map((x,j)=>[x,()=>choose(j),'foot'+j]),
      ['Ask Serina to point it out',()=>tracks([...path,steps[i]]),'look',names[steps[i]]],back
    ],(a,n)=>{
      a.r(0,0,192,100,pine);
      for(let j=0;j<3;j++){
        const x=34+j*62;
        a.box(x-28,10,56,76,j===0?flax:j===1?sage:foam,ink,cream);
        const count=j===steps[i]?4:j===((steps[i]+1)%3)?3:5;
        a.e(x,58,16,13,wood);
        for(let v=0;v<count;v++){
          const u=(v-(count-1)*.5)*10;
          a.e(x+u,34+u*u*.022,4,6,wood);
        }
        a.text(x,91,['BENCH','FERNS','POND'][j],cream);
      }
    });
  }
  function dinosaur(a,x,y,size,t=0){
    const {e,r,line}=a,s=size;
    e(x,y,11*s,7*s,green);e(x+5*s,y+2*s,6*s,4*s,sage);
    line(x+4*s,y-4*s,x+7*s,y-16*s,green,5*s);
    e(x+12*s,y-15*s,6*s,4*s,green);e(x+12*s,y-16*s,1*s,1*s,ink);
    for(const q of [-1,1])r(x+5*s*q,y+3*s,4*s,(7+q*t)*s,green);
    a.f([[x-6*s,y+2*s],[x-22*s,y-6*s],[x-7*s,y-5*s]],green);
  }
  function found(){
    mark('serina','The dinosaur came back for the small one.');
    panel('Just before the lights go out','The large silhouette bends down to the small one.',[
      'At the end of the path, a tiny paper dinosaur. A much bigger one is waiting beside the screen.',
      ['serina','You see why I won’t let them turn the lights on? When you can see the strings it’s just me and two pieces of card.']
    ],[['Wait for the show',()=>movie(),'show'],['Follow the tracks again',()=>tracks(),'again'],bye],
      (a,n)=>shadow(a,n,2),128,'paperback');
  }
  function shadow(a,n,act){
    const {r,e}=a;
    r(0,0,192,100,ink);
    a.box(14,10,164,77,cream,wood,flax);e(140,31,13,13,peach);
    for(let j=0;j<4;j++)e(20+j*46,79,47,12,sage);
    if(act>0)dinosaur(a,135+Math.min(n/2,8),58,1.5,Math.round(Math.sin(n)));
    dinosaur(a,41+Math.min(43,n*.84),70,.8,Math.round(Math.cos(n)));
    r(3,86,186,14,brown);A.cup(a,165,90);
  }
  function movie(act=0){
    panel(['The night show','Two enormous footsteps','Before ten'][act],'The paper dinosaur crosses a garden in a pool of warm light.',[
      ['serina',['There’s a blanket under the seat if you want it.','I always think she isn’t going to come back. I’m the one pulling the string and I still think that.',
        'Should we see it again? It’s only nine.'][act]],
      ['The first half of the movie is a very long walk.','The screen shakes twice. The little one stands up straight.',
        'A small head comes to rest against a much larger one. Somebody in the front row is snoring.'][act]
    ],[act<2?['Turn the crank',()=>movie(act+1),'crank']:['Watch it again',()=>movie(0),'again'],
      ['Find the tracks',()=>tracks(),'tracks'],['The Interval','row-cinema','interval'],bye
    ],(a,n)=>shadow(a,n,act),112,'paperback');
  }
  function pair(k,id,who){
    const together=(u,v)=>k===u&&who.includes(v)||k===v&&who.includes(u);
    if(together('hayley','michelle'))return ['The extra chair',()=>story('Do you mind?',[
      ['hayley','Is anybody using this?'],['michelle','I am. Sorry.'],['hayley','The salt.'],['michelle','Oh!'],
      'They both put a hand on the chair as Hayley leans across the table for the salt.'
    ],[['Have lunch',menu,'lunch'],bye])];
    if(together('hayley','emily'))return ['The order',()=>story('The usual',[
      ['hayley','Tell me what you’re getting.'],['emily','I was going to have what you were having.'],
      ['hayley','Well. We could be here a while.']
    ],[['Try the cook’s favorite',menu,'lunch'],bye])];
    if(together('rae','serina'))return ['A very small audition',()=>story('The walk-on',[
      ['rae','I’ve got somebody to play the new baby.'],['serina','How’s his walk?'],
      ['rae',book('rae').omen?.endsWith('1')?'He’s got wheels.':'He does a little dance. He’s doing it right now.']
    ],[['Meet the new baby',sandwich,'paper'],bye])];
    if(together('michelle','emily'))return ['Read over her shoulder',()=>story('Line breaks',[
      ['michelle','It would be easier to read if you put some space between the paragraphs.'],
      ['emily','That’s just the subject line.']
    ],[['Read the message',()=>longNote(),'letter'],bye])];
  }
  function spoons(){
    story('A bottle full of spoons',[
      ['serina','If you’re the last person making tea, don’t put the spoons back in the drawer.'],
      'She draws one across the other. Behind a row of stones a tiny head rises.'
    ],[['Look for tracks',()=>tracks(),'tracks'],['See the show',()=>movie(),'movie'],back]);
  }
  function basket(){
    story('A folding basket',[
      'Two angles of wire will make a handle for whatever you’ve brought. Someone has been carrying soup.',
      counter().apple?'Your apple rolls to the low corner.':'An old leaf is stuck to the bottom.'
    ],[['Put something in',apples,'apple'],['Take it to the quay',go('steps'),'quay'],back]);
  }
  function object(id,j){
    const opts=id==='counter'?[menu,apples,chair,()=>longNote(),sandwich]:
      [spoons,()=>tracks(),()=>movie(),basket,()=>movie(1)];
    opts[j]();
  }
  const echo=k=>({
    hayley:'On a row of carts along the platform everything is marked TODAY’S FAVORITE.',
    michelle:'A coat on the seat by the window. The man across the aisle is reading his book in peace.',
    emily:'Two paper bowls and a handwritten novel go by on the luggage rack.',
    rae:'On a windowsill at the junction a very small paper turtle is having a very good day.',
    serina:'A small head comes to rest on a much larger shoulder when the light goes out.'
  })[k];
  return {cast,pair,object,echo,menu,chair,apples,sandwich,tracks,movie};
})();
